/* ============================================================================
   Dynamo Quadrupole — Player Entity (Sci-Fi Hydro-Magnetic Exosuit)
   Phase 2/20: Full movement, gravity/apex/fall physics, 4-wall boundary clamp,
               idle/walk/jump/fall animations, jet flares & impact FX
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.Player = class Player {
  constructor(spawnX, spawnY) {
    const cfg = DQ.CONFIG.PLAYER;
    this.spawnX = spawnX;
    this.spawnY = spawnY;

    this.x = spawnX;
    this.y = spawnY;
    this.w = cfg.WIDTH;
    this.h = cfg.HEIGHT;

    this.vx = 0;
    this.vy = 0;
    this.lastGravity = cfg.GRAVITY;

    this.facing = 1; // 1 = right, -1 = left
    this.grounded = false;
    this.onWaterBarrier = false;
    this.coyoteTimer = 0;
    this.health = cfg.MAX_HEALTH;
    this.maxHealth = cfg.MAX_HEALTH;
    this.invulnTimer = 0;

    // Explicit animation state machine
    this.animState = "idle"; // "idle" | "walk" | "jump" | "fall"
    this.animTime = 0;
    this.runCycle = 0;
    this.leanAngle = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.jetIntensity = 0;

    // Particle FX pools
    this.particles = [];
    this.rings = [];
    this.lastCollision = {
      hitLeft: false,
      hitRight: false,
      hitCeiling: false,
      hitFloor: false,
      hitWorldBottom: false
    };
  }

  reset(spawnX = this.spawnX, spawnY = this.spawnY) {
    this.spawnX = spawnX;
    this.spawnY = spawnY;
    this.x = spawnX;
    this.y = spawnY;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = false;
    this.onWaterBarrier = false;
    this.coyoteTimer = 0;
    this.health = this.maxHealth;
    this.invulnTimer = 0;
    this.animState = "idle";
    this.runCycle = 0;
    this.leanAngle = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.jetIntensity = 0;
    this.particles = [];
    this.rings = [];
  }

  /**
   * Returns a lightweight snapshot for the Phase 2 physics telemetry HUD.
   */
  getTelemetry() {
    return {
      x: Math.round(this.x),
      y: Math.round(this.y),
      vx: Math.round(this.vx),
      vy: Math.round(this.vy),
      gravity: Math.round(this.lastGravity),
      grounded: this.grounded,
      state: this.animState.toUpperCase()
    };
  }

  _spawnBurst(count, x, y, options = {}) {
    const {
      spreadX = 95,
      upSpeed = 60,
      color = "rgba(186, 214, 232, 0.7)",
      sizeMin = 2.2,
      sizeMax = 4.8,
      lifeMin = 0.24,
      lifeMax = 0.5,
      gravity = 55
    } = options;

    for (let i = 0; i < count; i++) {
      const life = lifeMin + Math.random() * (lifeMax - lifeMin);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y,
        vx: (Math.random() - 0.5) * spreadX,
        vy: -Math.random() * upSpeed - 12,
        life,
        maxLife: life,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color,
        gravity
      });
    }
  }

  _spawnLandingRing(cx, bottomY, color = "56, 189, 248") {
    this.rings.push({
      x: cx,
      y: bottomY - 2,
      rx: 8,
      ry: 2.5,
      life: 0.28,
      maxLife: 0.28,
      color
    });
  }

  takeDamage(amount) {
    if (this.invulnTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 1.2;
    this.vy = -340;
    return true;
  }

  update(dt, input, solids, worldBounds) {
    const cfg = DQ.CONFIG.PLAYER;
    this.animTime += dt;
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    // --- 1. Horizontal Movement (Arrow Keys + A/D) ---
    const moveAxis = input.getMoveAxis();
    if (moveAxis !== 0) {
      const reversing = Math.sign(this.vx) !== 0 && Math.sign(this.vx) !== moveAxis;
      this.facing = moveAxis;

      const accel = this.grounded
        ? reversing
          ? cfg.TURN_ACCEL
          : cfg.GROUND_ACCEL
        : cfg.AIR_ACCEL;

      this.vx += moveAxis * accel * dt;
      if (this.vx > cfg.MOVE_SPEED) this.vx = cfg.MOVE_SPEED;
      if (this.vx < -cfg.MOVE_SPEED) this.vx = -cfg.MOVE_SPEED;
    } else {
      const decel = this.grounded ? cfg.GROUND_DECEL : cfg.AIR_DECEL;
      if (Math.abs(this.vx) <= decel * dt) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decel * dt;
      }
    }

    // --- 2. Coyote Time & Jump Execution (Space / W / Up) ---
    if (this.grounded) {
      this.coyoteTimer = cfg.COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    let jumpedThisFrame = false;
    if (this.coyoteTimer > 0 && input.consumeJumpBuffer()) {
      this.vy = cfg.JUMP_VELOCITY;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.scaleX = 0.78;
      this.scaleY = 1.22;
      this.jetIntensity = 1.0;
      jumpedThisFrame = true;

      const cx = this.x + this.w * 0.5;
      const bottomY = this.y + this.h;
      this._spawnBurst(8, cx, bottomY - 2, {
        spreadX: 120,
        upSpeed: 40,
        color: "rgba(56, 189, 248, 0.85)",
        sizeMin: 2,
        sizeMax: 4.5,
        gravity: -40
      });
      this._spawnLandingRing(cx, bottomY, "56, 189, 248");
    }

    // Variable jump height (short hop when Space released early)
    if (this.vy < -120 && !input.isJumpHeld()) {
      this.vy *= Math.pow(cfg.JUMP_CUT_MULT, dt * 14);
    }

    // --- 3. Gravity with apex hang-time & realistic heavier fall ---
    this.lastGravity = DQ.Physics.applyGravity(this, dt, cfg);

    // --- 4. Move, Platform Collisions & Strict 4-Wall Bounds ---
    const wasGrounded = this.grounded;
    const prevVy = this.vy;
    const col = DQ.Physics.moveAndCollide(this, solids, dt, worldBounds);
    this.lastCollision = col;
    this.grounded = col.hitFloor;
    this.onWaterBarrier = col.hitWorldBottom;

    // Waterline bounce-splash feedback if player hits the lower tailrace boundary
    if (col.hitWorldBottom && prevVy > 100) {
      this._spawnBurst(10, this.x + this.w * 0.5, this.y + this.h, {
        spreadX: 170,
        upSpeed: 120,
        color: "rgba(125, 211, 252, 0.85)",
        sizeMin: 2.2,
        sizeMax: 5,
        gravity: 220
      });
      this._spawnLandingRing(this.x + this.w * 0.5, this.y + this.h, "125, 211, 252");
    }

    // Landing squash-and-stretch + impact ring
    if (!wasGrounded && this.grounded && prevVy > 140) {
      const impact = Math.min(1, prevVy / 740);
      this.scaleX = 1 + 0.26 * impact;
      this.scaleY = 1 - 0.22 * impact;
      const cx = this.x + this.w * 0.5;
      const bottomY = this.y + this.h;
      this._spawnBurst(Math.floor(5 + 7 * impact), cx, bottomY - 2, {
        spreadX: 150,
        upSpeed: 65,
        color: col.hitWorldBottom
          ? "rgba(56, 189, 248, 0.78)"
          : "rgba(186, 214, 232, 0.65)",
        gravity: 95
      });
      this._spawnLandingRing(cx, bottomY, "56, 189, 248");
    }

    // Gentle upward arc trail when rising swiftly
    if (!this.grounded && this.vy < -150 && Math.random() < dt * 26) {
      this.particles.push({
        x: this.x + this.w * 0.5 + (Math.random() - 0.5) * 14,
        y: this.y + this.h - 2,
        vx: (Math.random() - 0.5) * 28,
        vy: 50 + Math.random() * 55,
        life: 0.22,
        maxLife: 0.22,
        size: 2.2 + Math.random() * 2.2,
        color: "rgba(56, 189, 248, 0.72)",
        gravity: 0
      });
    }

    // --- 5. Update Animation State Machine ---
    if (!this.grounded) {
      this.animState = this.vy < 0 ? "jump" : "fall";
    } else if (Math.abs(this.vx) > 18) {
      this.animState = "walk";
    } else {
      this.animState = "idle";
    }

    // Smoothly return squash/stretch to neutral
    this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 15);
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 15);

    // Dynamic lean angle into horizontal motion
    const targetLean =
      this.animState === "walk"
        ? (this.vx / cfg.MOVE_SPEED) * 0.14
        : this.animState === "jump" || this.animState === "fall"
          ? (this.vx / cfg.MOVE_SPEED) * 0.1
          : 0;
    this.leanAngle += (targetLean - this.leanAngle) * Math.min(1, dt * 12);

    // Boot jet intensity
    const targetJet = jumpedThisFrame
      ? 1.0
      : this.animState === "jump"
        ? 0.85
        : this.animState === "fall"
          ? 0.28
          : 0;
    this.jetIntensity += (targetJet - this.jetIntensity) * Math.min(1, dt * 14);

    // Stride cycle & footstep sparks
    if (this.animState === "walk") {
      this.runCycle += dt * (Math.abs(this.vx) / 36);
      if (Math.random() < dt * 10) {
        this._spawnBurst(1, this.x + this.w * 0.5, this.y + this.h - 2, {
          spreadX: 45,
          upSpeed: 24,
          color: "rgba(186, 214, 232, 0.45)",
          sizeMin: 1.8,
          sizeMax: 3.2,
          lifeMin: 0.18,
          lifeMax: 0.32
        });
      }
    } else if (this.animState === "idle") {
      this.runCycle = 0;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy += p.gravity * dt;
    }

    // Update landing shock rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      r.rx += 95 * dt;
      r.ry += 16 * dt;
    }
  }

  draw(ctx) {
    // 1. Expanding shock rings
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      const a = Math.max(0, r.life / r.maxLife) * 0.55;
      ctx.strokeStyle = `rgba(${r.color}, ${a.toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Particle trails & dust/splash sparks
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.45 + 0.55 * a), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const cx = this.x + this.w * 0.5;
    const bottomY = this.y + this.h;

    ctx.save();

    // Soft grounded shadow directly on platform
    if (this.grounded) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(cx, bottomY, 17, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, bottomY);
    // Flip toward facing direction while keeping lean oriented with movement
    ctx.rotate(this.leanAngle);
    ctx.scale(this.facing * this.scaleX, this.scaleY);

    // --- Compute pose from animation state ---
    let bob = 0;
    let backLegA = 0;
    let frontLegA = 0;
    let backKneeBend = 0;
    let frontKneeBend = 0;
    let frontArmA = 0;
    let backArmA = 0;
    let headBob = 0;

    if (this.animState === "idle") {
      bob = Math.sin(this.animTime * 3.1) * 1.4;
      headBob = Math.sin(this.animTime * 3.1 - 0.5) * 0.8;
      frontArmA = 0.08 + Math.sin(this.animTime * 2.2) * 0.04;
      backArmA = -0.06 - Math.sin(this.animTime * 2.2) * 0.04;
    } else if (this.animState === "walk") {
      const s = Math.sin(this.runCycle * 2.1);
      const c = Math.cos(this.runCycle * 2.1);
      bob = Math.abs(s) * 2.8;
      headBob = Math.abs(c) * 1.1;
      frontLegA = s * 0.58;
      backLegA = -s * 0.58;
      frontKneeBend = Math.max(0, -c) * 0.45;
      backKneeBend = Math.max(0, c) * 0.45;
      frontArmA = -s * 0.52;
      backArmA = s * 0.52;
    } else if (this.animState === "jump") {
      bob = 2;
      frontLegA = -0.34;
      frontKneeBend = 0.58;
      backLegA = 0.28;
      backKneeBend = 0.35;
      frontArmA = -0.75;
      backArmA = 0.48;
    } else {
      // fall
      bob = -1;
      frontLegA = 0.24;
      frontKneeBend = 0.28;
      backLegA = -0.28;
      backKneeBend = 0.42;
      frontArmA = -1.15;
      backArmA = -0.95;
    }

    const corePulse = 0.72 + 0.28 * Math.sin(this.animTime * (this.animState === "idle" ? 4.2 : 9.5));

    // --- Back Arm ---
    this._drawArm(ctx, -4, -36 - bob, backArmA, true);

    // --- Twin Flywheel-Coil Sci-Fi Backpack ---
    ctx.fillStyle = "#14212e";
    ctx.strokeStyle = "#486a87";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-18, -40 - bob, 11, 24, 4);
    ctx.fill();
    ctx.stroke();

    // Mini glowing coil ring on pack
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 + corePulse * 0.45).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-12.5, -31 - bob, 4.2, 0, Math.PI * 2);
    ctx.stroke();

    // Stabilizer fin on top of backpack
    ctx.fillStyle = "#d9822b";
    ctx.beginPath();
    ctx.moveTo(-17, -40 - bob);
    ctx.lineTo(-22, -46 - bob);
    ctx.lineTo(-11, -42 - bob);
    ctx.closePath();
    ctx.fill();

    // Backpack power conduit light
    ctx.fillStyle = "#38bdf8";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(-12.5, -31 - bob, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // --- Back Leg & Thruster Boot ---
    this._drawLeg(ctx, -3, -19 - bob * 0.5, backLegA, backKneeBend, true, this.jetIntensity);

    // --- Front Leg & Thruster Boot ---
    this._drawLeg(ctx, 2, -19 - bob * 0.5, frontLegA, frontKneeBend, false, this.jetIntensity);

    // --- Armored Exosuit Torso ---
    const torsoGrad = ctx.createLinearGradient(-10, -40 - bob, 11, -16 - bob);
    torsoGrad.addColorStop(0, "#4c6d8a");
    torsoGrad.addColorStop(0.5, "#2b4257");
    torsoGrad.addColorStop(1, "#182836");
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = "#76a2c4";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-10, -39 - bob);
    ctx.lineTo(10, -39 - bob);
    ctx.lineTo(8.5, -18 - bob);
    ctx.lineTo(-7.5, -18 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // High-contrast copper utility belt
    ctx.fillStyle = "#d9822b";
    ctx.fillRect(-8, -21 - bob, 17, 4);
    ctx.fillStyle = "#0e1720";
    ctx.fillRect(-2, -21 - bob, 5, 4);

    // Mini glowing chest arc-core
    ctx.fillStyle = "#0a1f30";
    ctx.beginPath();
    ctx.arc(3.5, -30.5 - bob, 4.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(56, 189, 248, ${corePulse.toFixed(2)})`;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(3.5, -30.5 - bob, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Tiny white core hot-spot
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.arc(3.5, -30.5 - bob, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // --- Front Arm & Shoulder Pauldron ---
    this._drawArm(ctx, 4, -36 - bob, frontArmA, false);

    // --- Sci-Fi Aerodynamic Helmet ---
    ctx.save();
    ctx.translate(1, -46.5 - bob - headBob);

    // Rear helmet sensor fin
    ctx.fillStyle = "#334d64";
    ctx.beginPath();
    ctx.moveTo(-7, -3);
    ctx.lineTo(-14, -10);
    ctx.lineTo(-4, -9);
    ctx.closePath();
    ctx.fill();

    // Outer composite shell
    const helmGrad = ctx.createLinearGradient(-10, -10, 12, 8);
    helmGrad.addColorStop(0, "#e2edf7");
    helmGrad.addColorStop(0.32, "#7fa2be");
    helmGrad.addColorStop(0.75, "#2b4257");
    helmGrad.addColorStop(1, "#162432");
    ctx.fillStyle = helmGrad;
    ctx.strokeStyle = "#93b7d4";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 10.6, Math.PI * 0.65, Math.PI * 2.15);
    ctx.lineTo(12, 3);
    ctx.quadraticCurveTo(6, 9, -6, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Copper side crest stripe
    ctx.fillStyle = "#e29137";
    ctx.beginPath();
    ctx.roundRect(-8, -8.8, 12, 3, 1.5);
    ctx.fill();

    // Panoramic dark visor housing
    ctx.fillStyle = "#061b29";
    ctx.beginPath();
    ctx.roundRect(-1.5, -4.5, 13.5, 8.8, 3.6);
    ctx.fill();

    // Glowing cyan visor glass
    const visorGrad = ctx.createLinearGradient(-1, -3, 11, 3);
    visorGrad.addColorStop(0, "#0284c7");
    visorGrad.addColorStop(0.5, "#38bdf8");
    visorGrad.addColorStop(1, "#a5f3fc");
    ctx.fillStyle = visorGrad;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 11;
    ctx.beginPath();
    ctx.roundRect(0.2, -3, 10.4, 5.6, 2.5);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Animated visor scanline shimmer
    const scanX = ((this.animTime * 22) % 10) - 1;
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.fillRect(Math.max(0.5, Math.min(8.5, scanX)), -2.6, 2.2, 4.8);

    // Helmet ear beacon node
    ctx.fillStyle = "#f5a64a";
    ctx.beginPath();
    ctx.arc(-5, 1, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  _drawLeg(ctx, hipX, hipY, hipAngle, kneeBend, isBack, jetIntensity) {
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(hipAngle);

    // Thigh segment
    ctx.fillStyle = isBack ? "#1e2e3d" : "#2e465b";
    ctx.beginPath();
    ctx.roundRect(-3.6, 0, 7.2, 10.5, 3);
    ctx.fill();

    // Shin + magnetic boot articulated from knee
    ctx.translate(0, 8.5);
    ctx.rotate(kneeBend);

    ctx.fillStyle = isBack ? "#263b4e" : "#3a5772";
    ctx.beginPath();
    ctx.roundRect(-3.2, 0, 6.6, 9, 2.5);
    ctx.fill();

    // Glowing knee strip
    if (!isBack) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-1.5, 0.5, 4, 1.8);
    }

    // Armored magnetic boot
    ctx.fillStyle = isBack ? "#101b24" : "#182734";
    ctx.strokeStyle = isBack ? "#344c61" : "#6286a6";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-4.2, 6.5, 11.2, 6, 2);
    ctx.fill();
    ctx.stroke();

    // Copper boot toe accent
    ctx.fillStyle = "#d9822b";
    ctx.fillRect(3.2, 8.2, 3.6, 2.6);

    // Thruster flame cone when jumping / falling
    if (jetIntensity > 0.08) {
      const flicker = 0.78 + Math.random() * 0.45;
      const len = (8 + 14 * jetIntensity) * flicker;
      const jetGrad = ctx.createLinearGradient(0, 12, 0, 12 + len);
      jetGrad.addColorStop(0, "rgba(224, 242, 254, 0.95)");
      jetGrad.addColorStop(0.35, "rgba(56, 189, 248, 0.85)");
      jetGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
      ctx.fillStyle = jetGrad;
      ctx.beginPath();
      ctx.moveTo(-3.2, 12.2);
      ctx.lineTo(3.8, 12.2);
      ctx.lineTo(0.4, 12.2 + len);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  _drawArm(ctx, shoulderX, shoulderY, angle, isBack) {
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(angle);

    // Shoulder pauldron
    ctx.fillStyle = isBack ? "#243748" : "#44647f";
    ctx.strokeStyle = isBack ? "#3c5870" : "#7fa5c7";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Forearm sleeve
    ctx.fillStyle = isBack ? "#1d2f3f" : "#304a61";
    ctx.beginPath();
    ctx.roundRect(-2.8, 1, 5.8, 12, 2.6);
    ctx.fill();

    // Wrist magnetic band
    if (!isBack) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-2.8, 9.5, 5.8, 2);
    }

    // Insulated gauntlet glove
    ctx.fillStyle = "#d9822b";
    ctx.beginPath();
    ctx.roundRect(-3.1, 11.2, 6.4, 4.6, 2);
    ctx.fill();

    ctx.restore();
  }
};
