/* ============================================================================
   Dynamo Quadrupole — Wind Gust Physics System
   Phase 6/20: Periodic wind gusts, pre-gust warnings, variable wind strengths,
               sheltered safe zones, wind particles, and lightweight tokens
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.WindSystem = class WindSystem {
  constructor(worldWidth, worldHeight) {
    this.w = worldWidth;
    this.h = worldHeight;

    // State machine: "calm" | "warning" | "gust"
    this.state = "calm";
    this.timer = 2.6; // First warning arrives fairly soon
    this.direction = 1; // 1 = blowing right, -1 = blowing left
    this.strengthLevel = "BREEZE"; // "BREEZE" | "GALE" | "TURBINE SURGE"
    this.targetForce = 0;
    this.currentForce = 0;
    this.time = 0;

    // Sheltered safe zones (protected from wind)
    this.safeZones = [
      { x: 64, y: 268, w: 210, h: 100, label: "SHELTER" },   // Upper-left balcony alcove
      { x: 515, y: 332, w: 250, h: 88, label: "SHELTER" },   // Mid-center deck shelter
      { x: 994, y: 268, w: 250, h: 100, label: "SHELTER" }   // Upper-right exit alcove
    ];

    // Lightweight tokens affected by wind gusts
    this.tokens = [];
    this._spawnInitialTokens();

    // Visual wind streak particles
    this.streaks = [];
    for (let i = 0; i < 42; i++) {
      this.streaks.push(this._makeStreak(true));
    }
  }

  reset() {
    this.state = "calm";
    this.timer = 2.6;
    this.direction = 1;
    this.strengthLevel = "BREEZE";
    this.targetForce = 0;
    this.currentForce = 0;
    this._spawnInitialTokens();
  }

  _spawnInitialTokens() {
    this.tokensCollected = 0;
    this.tokens = [
      { x: 300, y: 448, spawnX: 300, spawnY: 448, vx: 0, vy: 0, w: 20, h: 20, r: 10, collected: false, bob: 0.4 },
      { x: 630, y: 580, spawnX: 630, spawnY: 580, vx: 0, vy: 0, w: 20, h: 20, r: 10, collected: false, bob: 1.7 },
      { x: 910, y: 448, spawnX: 910, spawnY: 448, vx: 0, vy: 0, w: 20, h: 20, r: 10, collected: false, bob: 2.9 },
      { x: 160, y: 344, spawnX: 160, spawnY: 344, vx: 0, vy: 0, w: 20, h: 20, r: 10, collected: false, bob: 4.1 }
    ];
  }

  _makeStreak(randomX = false) {
    return {
      x: randomX ? Math.random() * this.w : this.direction > 0 ? -60 : this.w + 60,
      y: 70 + Math.random() * (this.h - 140),
      len: 28 + Math.random() * 64,
      speedMult: 0.75 + Math.random() * 0.65,
      alpha: 0.14 + Math.random() * 0.28
    };
  }

  _pickNextGust() {
    const roll = Math.random();
    if (roll < 0.36) {
      this.strengthLevel = "BREEZE";
      this.targetForce = 125;
    } else if (roll < 0.76) {
      this.strengthLevel = "GALE";
      this.targetForce = 210;
    } else {
      this.strengthLevel = "TURBINE SURGE";
      this.targetForce = 300;
    }
    this.direction = Math.random() < 0.5 ? 1 : -1;
  }

  isEntitySheltered(entity) {
    const cx = entity.x + (entity.w || 0) * 0.5;
    const cy = entity.y + (entity.h || 0) * 0.5;
    for (let i = 0; i < this.safeZones.length; i++) {
      const z = this.safeZones[i];
      if (cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h) {
        return true;
      }
    }
    return false;
  }

  update(dt, player, solids, worldBounds, onTokenCollected) {
    this.time += dt;
    this.timer -= dt;

    // 1. State machine transitions (calm -> warning -> gust -> calm)
    if (this.state === "calm" && this.timer <= 0) {
      this._pickNextGust();
      this.state = "warning";
      this.timer = 1.8; // Fair 1.8s warning before gust hits
    } else if (this.state === "warning" && this.timer <= 0) {
      this.state = "gust";
      this.timer = 3.2 + Math.random() * 1.6;
    } else if (this.state === "gust" && this.timer <= 0) {
      this.state = "calm";
      this.timer = 3.6 + Math.random() * 2.4;
    }

    // Smoothly ramp wind force
    const desired = this.state === "gust" ? this.direction * this.targetForce : 0;
    this.currentForce += (desired - this.currentForce) * Math.min(1, dt * 4.2);

    // 2. Apply wind force to player if exposed (not in a safe zone)
    const sheltered = player ? this.isEntitySheltered(player) : false;
    if (player && !sheltered && Math.abs(this.currentForce) > 4) {
      const airFactor = player.grounded ? 0.72 : 1.05;
      player.vx += this.currentForce * airFactor * dt;
    }

    // 3. Update lightweight tokens affected by wind, gravity & ledge-falling
    for (let i = 0; i < this.tokens.length; i++) {
      const tok = this.tokens[i];
      if (tok.collected) continue;

      // Strong wind pushes lightweight tokens; gentle friction on calm
      if (Math.abs(this.currentForce) > 95) {
        tok.vx += this.currentForce * 1.45 * dt;
      }
      tok.vx *= 0.965;

      // Apply gravity so tokens fall off unguarded ledges
      tok.vy = Math.min(520, tok.vy + 980 * dt);

      const col = DQ.Physics.moveAndCollide(tok, solids || [], dt, worldBounds);
      if (col.hitWorldBottom) {
        // Token fell into the tailrace water -> respawn at its ledge
        tok.x = tok.spawnX;
        tok.y = tok.spawnY;
        tok.vx = 0;
        tok.vy = 0;
      }

      // Player collection check
      if (player) {
        const px = player.x + player.w * 0.5;
        const py = player.y + player.h * 0.5;
        const tx = tok.x + tok.r;
        const ty = tok.y + tok.r;
        if (Math.hypot(px - tx, py - ty) <= tok.r + 24) {
          tok.collected = true;
          this.tokensCollected += 1;
          if (typeof onTokenCollected === "function") {
            onTokenCollected(tok);
          }
        }
      }
    }

    // 4. Update wind streak particles
    const baseSpeed =
      this.state === "gust"
        ? Math.abs(this.currentForce) * 2.4 + 140
        : this.state === "warning"
          ? 120
          : 38;
    const dir = this.state === "calm" ? 1 : this.direction;

    for (let i = 0; i < this.streaks.length; i++) {
      const s = this.streaks[i];
      s.x += dir * baseSpeed * s.speedMult * dt;
      if ((dir > 0 && s.x - s.len > this.w + 40) || (dir < 0 && s.x + s.len < -40)) {
        this.streaks[i] = this._makeStreak(false);
        this.streaks[i].x = dir > 0 ? -40 : this.w + 40;
      }
    }
  }

  getStatus(player) {
    return {
      state: this.state,
      direction: this.direction,
      strengthLevel: this.strengthLevel,
      sheltered: player ? this.isEntitySheltered(player) : false,
      tokensCollected: this.tokensCollected,
      totalTokens: this.tokens.length
    };
  }

  draw(ctx) {
    // 1. Draw sheltered safe zones
    for (let i = 0; i < this.safeZones.length; i++) {
      const z = this.safeZones[i];
      ctx.save();
      ctx.fillStyle = "rgba(52, 211, 153, 0.05)";
      ctx.fillRect(z.x, z.y, z.w, z.h);
      ctx.strokeStyle = "rgba(52, 211, 153, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(z.x, z.y, z.w, z.h);
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(110, 231, 183, 0.65)";
      ctx.font = '700 9px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "left";
      ctx.fillText(z.label, z.x + 8, z.y + 14);
      ctx.restore();
    }

    // 2. Draw lightweight wind-affected tokens
    for (let i = 0; i < this.tokens.length; i++) {
      const tok = this.tokens[i];
      if (tok.collected) continue;
      const cx = tok.x + tok.r;
      const by = tok.y + tok.r + Math.sin(this.time * 3.2 + tok.bob) * 3;

      ctx.save();
      ctx.fillStyle = "rgba(245, 166, 74, 0.25)";
      ctx.beginPath();
      ctx.arc(cx, by, tok.r + 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f5a64a";
      ctx.strokeStyle = "#fef3c7";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, by, tok.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0b1117";
      ctx.font = '800 9px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("W", cx, by + 0.5);
      ctx.restore();
    }

    // 3. Draw wind streak particles
    const streakAlphaMult =
      this.state === "gust" ? 1.0 : this.state === "warning" ? 0.45 : 0.16;
    const dir = this.state === "calm" ? 1 : this.direction;

    ctx.save();
    ctx.lineCap = "round";
    for (let i = 0; i < this.streaks.length; i++) {
      const s = this.streaks[i];
      ctx.strokeStyle = `rgba(186, 230, 253, ${(s.alpha * streakAlphaMult).toFixed(3)})`;
      ctx.lineWidth = this.state === "gust" ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - dir * s.len, s.y);
      ctx.stroke();
    }
    ctx.restore();
  }
};
