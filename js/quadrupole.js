/* ============================================================================
   Dynamo Quadrupole — Flywheel-Coil Quadrupole & Ion Tube System
   Phase 3/20: Four-pole magnetic coil assembly, red/blue polarity alternation,
               mouse activation, winding ion conduit tube, and drifting ions
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.QuadrupoleSystem = class QuadrupoleSystem {
  constructor(config = {}) {
    this.cx = config.x ?? 640;
    this.cy = config.y ?? 266;
    this.radius = config.radius ?? 76;
    this.hitRadius = this.radius + 36;

    // Magnetic state
    this.active = false;       // energized while mouse holds/toggles on coil
    this.latched = false;      // left-click toggles latched ON/OFF for effortless play
    this.hovered = false;
    this.polarity = 1;         // 1 = N-top/bottom, S-left/right | -1 = S-top/bottom, N-left/right
    this.fieldStrength = 0;    // smoothly animated 0..1
    this.polarityFlash = 0;    // brief pulse on polarity flip
    this.flywheelAngle = 0;
    this.flywheelSpeed = 0.55; // rad/s idle
    this.time = 0;

    // Winding S-curve ion tube spanning through the quadrupole hub
    this.tubePoints = [
      { x: 350, y: 242 },
      { x: 430, y: 214 },
      { x: 525, y: 298 },
      { x: 640, y: 266 },
      { x: 755, y: 234 },
      { x: 850, y: 312 },
      { x: 930, y: 274 }
    ];
    this.tubeRadius = 24;

    // Precompute sampled centerline for fast distance/tangent lookup
    this.samples = this._sampleTube(72);

    // Dielectric baffle obstacles near tube bends (Phase 7 ion routing challenge)
    this.obstacles = [
      { x: 472, y: 244, r: 13 },
      { x: 792, y: 274, r: 13 }
    ];

    // Ion particles
    this.ions = [];
    this.spawnTimer = 0;
    this.ionsCollected = 0;
    this.ionTarget = config.ionTarget ?? 5;
    this.sparks = [];
    this.pulses = [];
  }

  reset() {
    this.active = false;
    this.latched = false;
    this.polarity = 1;
    this.fieldStrength = 0;
    this.polarityFlash = 0;
    this.flywheelAngle = 0;
    this.flywheelSpeed = 0.55;
    this.ions = [];
    this.spawnTimer = 0;
    this.ionsCollected = 0;
    this.sparks = [];
    this.pulses = [];
  }

  /**
   * Samples the winding tube polyline smoothly using Catmull-Rom interpolation.
   */
  _sampleTube(steps) {
    const pts = this.tubePoints;
    const out = [];
    const n = pts.length;
    for (let i = 0; i <= steps; i++) {
      const tGlobal = (i / steps) * (n - 1);
      const seg = Math.min(n - 2, Math.floor(tGlobal));
      const t = tGlobal - seg;

      const p0 = pts[Math.max(0, seg - 1)];
      const p1 = pts[seg];
      const p2 = pts[seg + 1];
      const p3 = pts[Math.min(n - 1, seg + 2)];

      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      out.push({ x, y });
    }
    return out;
  }

  /**
   * Returns the nearest point and forward tangent along the winding tube.
   */
  _nearestTubeSample(px, py) {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < this.samples.length; i++) {
      const s = this.samples[i];
      const dx = s.x - px;
      const dy = s.y - py;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }
    const curr = this.samples[bestIdx];
    const next = this.samples[Math.min(this.samples.length - 1, bestIdx + 1)];
    const tx = next.x - curr.x;
    const ty = next.y - curr.y;
    const len = Math.hypot(tx, ty) || 1;
    return {
      index: bestIdx,
      x: curr.x,
      y: curr.y,
      tx: tx / len,
      ty: ty / len,
      dist: Math.sqrt(bestDistSq)
    };
  }

  togglePolarity() {
    this.polarity *= -1;
    this.polarityFlash = 1.0;
    this.pulses.push({
      r: 20,
      maxR: this.radius + 78,
      life: 0.45,
      maxLife: 0.45,
      color: this.polarity > 0 ? "248, 113, 113" : "56, 189, 248"
    });
  }

  toggleActive() {
    this.latched = !this.latched;
    this.pulses.push({
      r: 18,
      maxR: this.radius + 58,
      life: 0.4,
      maxLife: 0.4,
      color: this.latched ? "56, 189, 248" : "148, 163, 184"
    });
  }

  _spawnIon() {
    // Alternate between primary left emitter and upper-mid drift port
    const useAltPort = Math.random() < 0.35;
    const start = useAltPort ? { x: 470, y: 205 } : this.samples[0];
    const charge = Math.random() < 0.5 ? 1 : -1;
    this.ions.push({
      x: start.x + (Math.random() - 0.5) * 8,
      y: start.y + (Math.random() - 0.5) * 18,
      vx: 38 + Math.random() * 18,
      vy: (Math.random() - 0.5) * 28,
      charge, // +1 (red-tinted cation) or -1 (blue-tinted anion)
      r: 4.5 + Math.random() * 1.8,
      life: 9.5,
      trail: []
    });
  }

  _spawnSparks(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 95;
      const life = 0.25 + Math.random() * 0.25;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life,
        maxLife: life,
        color
      });
    }
  }

  update(dt, input, onIonCollected) {
    this.time += dt;

    // 1. Mouse hover detection
    const dxm = input.mouse.worldX - this.cx;
    const dym = input.mouse.worldY - this.cy;
    this.hovered = Math.hypot(dxm, dym) <= this.hitRadius;

    // Left-click on coil assembly toggles latched activation
    if (this.hovered && input.consumeMouseClick && input.consumeMouseClick(0)) {
      this.toggleActive();
    }

    // Right-click on coil OR pressing E alternates magnetic polarity
    const rightClickedCoil =
      this.hovered && input.consumeMouseClick && input.consumeMouseClick(2);
    if (rightClickedCoil || input.wasPressed("KeyE") || input.wasPressed("KeyQ")) {
      this.togglePolarity();
    }

    // Coil is energized if latched ON OR held with left mouse button anywhere on coil
    this.active = this.latched || (this.hovered && input.mouse.down);

    // Smooth field ramp & flywheel rotation
    const targetField = this.active ? 1.0 : 0.0;
    this.fieldStrength += (targetField - this.fieldStrength) * Math.min(1, dt * 7);
    this.polarityFlash = Math.max(0, this.polarityFlash - dt * 2.8);

    const targetSpeed = this.active ? 3.2 * this.polarity : 0.55 * this.polarity;
    this.flywheelSpeed += (targetSpeed - this.flywheelSpeed) * Math.min(1, dt * 4.5);
    this.flywheelAngle += this.flywheelSpeed * dt;

    // 2. Spawn drifting ions from left emitter port
    this.spawnTimer += dt;
    const spawnInterval = this.active ? 0.58 : 0.92;
    if (this.spawnTimer >= spawnInterval && this.ions.length < 22) {
      this.spawnTimer = 0;
      this._spawnIon();
    }

    // 3. Update ions with magnetic field forces & tube focusing
    const endPt = this.samples[this.samples.length - 1];
    for (let i = this.ions.length - 1; i >= 0; i--) {
      const ion = this.ions[i];
      ion.life -= dt;
      if (ion.life <= 0 || ion.x > endPt.x + 28 || ion.x < this.samples[0].x - 36 || ion.y < 40 || ion.y > 660) {
        this.ions.splice(i, 1);
        continue;
      }

      // Record glow trail
      ion.trail.push({ x: ion.x, y: ion.y });
      if (ion.trail.length > 9) ion.trail.shift();

      const nearest = this._nearestTubeSample(ion.x, ion.y);

      if (this.fieldStrength > 0.05) {
        // Focusing force pulls ions toward the winding tube centerline
        const fx = nearest.x - ion.x;
        const fy = nearest.y - ion.y;
        const matchBonus = ion.charge * this.polarity > 0 ? 1.25 : 0.85;
        const focusGain = 8.4 * this.fieldStrength * matchBonus;

        ion.vx += (fx * focusGain + nearest.tx * 92 * this.fieldStrength) * dt;
        ion.vy += (fy * focusGain + nearest.ty * 92 * this.fieldStrength) * dt;

        // Subtle quadrupole swirl around center hub for visual realism
        const rx = ion.x - this.cx;
        const ry = ion.y - this.cy;
        const rDist = Math.hypot(rx, ry);
        if (rDist < this.radius + 52 && rDist > 8) {
          const swirl = (38 * this.fieldStrength * this.polarity * ion.charge) / (rDist * 0.12 + 4);
          ion.vx += (-ry / rDist) * swirl * dt;
          ion.vy += (rx / rDist) * swirl * dt;
        }

        // Mild damping keeps guided flow smooth inside the winding glass conduit
        ion.vx *= 0.965;
        ion.vy *= 0.965;
      } else {
        // Dormant state: ions drift gently and wander outward slightly
        ion.vx += (28 - ion.vx) * dt * 0.5;
        ion.vy += Math.sin(this.time * 2.2 + i) * 24 * dt;
        ion.vx *= 0.992;
        ion.vy *= 0.992;
      }

      // Clamp ion speed
      const spd = Math.hypot(ion.vx, ion.vy);
      if (spd > 210) {
        ion.vx = (ion.vx / spd) * 210;
        ion.vy = (ion.vy / spd) * 210;
      }

      ion.x += ion.vx * dt;
      ion.y += ion.vy * dt;

      // Deflect off dielectric baffle obstacles
      for (let o = 0; o < this.obstacles.length; o++) {
        const obs = this.obstacles[o];
        const dxo = ion.x - obs.x;
        const dyo = ion.y - obs.y;
        const dist = Math.hypot(dxo, dyo);
        const minDist = obs.r + ion.r;
        if (dist < minDist && dist > 0.01) {
          const nx = dxo / dist;
          const ny = dyo / dist;
          ion.x = obs.x + nx * minDist;
          ion.y = obs.y + ny * minDist;
          const dot = ion.vx * nx + ion.vy * ny;
          if (dot < 0) {
            ion.vx = (ion.vx - 1.7 * dot * nx) * 0.85;
            ion.vy = (ion.vy - 1.7 * dot * ny) * 0.85;
          }
        }
      }

      // Collector hit check at right end of winding tube
      if (Math.hypot(ion.x - endPt.x, ion.y - endPt.y) <= 22) {
        this.ionsCollected += 1;
        this._spawnSparks(
          endPt.x,
          endPt.y,
          ion.charge > 0 ? "#f87171" : "#38bdf8",
          10
        );
        this.ions.splice(i, 1);
        if (typeof onIonCollected === "function") {
          onIonCollected(ion);
        }
      }
    }

    // 4. Update expanding field pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.pulses.splice(i, 1);
        continue;
      }
      const prog = 1 - p.life / p.maxLife;
      p.r = 20 + (p.maxR - 20) * prog;
    }

    // 5. Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.92;
      s.vy *= 0.92;
    }
  }

  getStatus() {
    return {
      active: this.active,
      polarity: this.polarity,
      polarityLabel: this.polarity > 0 ? "N·S / S·N" : "S·N / N·S",
      ionsCollected: this.ionsCollected,
      ionTarget: this.ionTarget,
      goalReached: this.ionsCollected >= this.ionTarget
    };
  }

  draw(ctx) {
    // Layer 1: Winding glass/copper ion conduit tube
    this._drawWindingTube(ctx);

    // Layer 1.5: Dielectric baffle obstacles
    for (let i = 0; i < this.obstacles.length; i++) {
      const obs = this.obstacles[i];
      ctx.save();
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Layer 2: Magnetic field activation aura & streamlines
    this._drawFieldEffects(ctx);

    // Layer 3: Four-pole flywheel-coil assembly
    this._drawQuadrupoleAssembly(ctx);

    // Layer 4: Drifting ions inside/around the tube
    this._drawIons(ctx);

    // Layer 5: Pulses & collector sparks
    for (let i = 0; i < this.pulses.length; i++) {
      const p = this.pulses[i];
      const a = Math.max(0, p.life / p.maxLife) * 0.6;
      ctx.strokeStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, p.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      const a = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.4 * a + 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _drawWindingTube(ctx) {
    if (this.samples.length < 2) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const tracePath = () => {
      ctx.beginPath();
      ctx.moveTo(this.samples[0].x, this.samples[0].y);
      for (let i = 1; i < this.samples.length; i++) {
        ctx.lineTo(this.samples[i].x, this.samples[i].y);
      }
    };

    // Outer steel conduit casing
    tracePath();
    ctx.strokeStyle = "#162432";
    ctx.lineWidth = this.tubeRadius * 2 + 10;
    ctx.stroke();

    // Inner glass tube chamber
    tracePath();
    ctx.strokeStyle = this.active
      ? "rgba(22, 62, 92, 0.78)"
      : "rgba(18, 38, 54, 0.68)";
    ctx.lineWidth = this.tubeRadius * 2;
    ctx.stroke();

    // Animated directional flow dashes inside the tube
    tracePath();
    ctx.strokeStyle = this.active
      ? this.polarity > 0
        ? "rgba(248, 113, 113, 0.35)"
        : "rgba(56, 189, 248, 0.42)"
      : "rgba(148, 184, 212, 0.14)";
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 16]);
    ctx.lineDashOffset = -this.time * (this.active ? 95 : 22);
    ctx.stroke();
    ctx.setLineDash([]);

    // Top specular glass highlight
    tracePath();
    ctx.strokeStyle = "rgba(186, 230, 253, 0.22)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Emitter port (left)
    const start = this.samples[0];
    ctx.fillStyle = "#223445";
    ctx.strokeStyle = "#d9822b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(start.x - 16, start.y - 26, 26, 52, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f5a64a";
    ctx.font = '700 9px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.fillText("ION", start.x - 3, start.y - 31);

    // Destination Receiver port (right) with live charge progress ring
    const end = this.samples[this.samples.length - 1];
    const progress = Math.min(1, this.ionsCollected / Math.max(1, this.ionTarget));
    const glowA = 0.35 + 0.25 * Math.sin(this.time * 4.5);
    ctx.fillStyle = `rgba(52, 211, 153, ${(glowA + progress * 0.25).toFixed(2)})`;
    ctx.shadowColor = "#34d399";
    ctx.shadowBlur = 16 + progress * 14;
    ctx.beginPath();
    ctx.arc(end.x + 2, end.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#182936";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(end.x - 6, end.y - 26, 28, 52, 6);
    ctx.fill();
    ctx.stroke();

    // Radial progress ring around receiver
    ctx.strokeStyle = "rgba(15, 23, 42, 0.7)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(end.x + 8, end.y, 12, 0, Math.PI * 2);
    ctx.stroke();

    if (progress > 0) {
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(end.x + 8, end.y, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.stroke();
    }

    ctx.fillStyle = "#e2fdf4";
    ctx.font = '800 9px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.fillText(`${Math.min(this.ionsCollected, this.ionTarget)}/${this.ionTarget}`, end.x + 8, end.y + 3);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = '700 9px "Cascadia Code", Consolas, monospace';
    ctx.fillText("RECEIVER", end.x + 8, end.y - 32);

    ctx.restore();
  }

  _drawFieldEffects(ctx) {
    if (this.fieldStrength < 0.03 && !this.hovered) return;

    ctx.save();
    ctx.translate(this.cx, this.cy);

    // Soft radial energy aura
    const auraR = this.radius + 54;
    const aura = ctx.createRadialGradient(0, 0, 14, 0, 0, auraR);
    const primaryRgb = this.polarity > 0 ? "248, 113, 113" : "56, 189, 248";
    const alpha = Math.max(this.fieldStrength * 0.28, this.hovered ? 0.1 : 0);
    aura.addColorStop(0, `rgba(${primaryRgb}, ${alpha.toFixed(3)})`);
    aura.addColorStop(1, `rgba(${primaryRgb}, 0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Animated quadrupole hyperbolic field arcs connecting adjacent N <-> S poles
    if (this.fieldStrength > 0.05) {
      const fAlpha = (0.18 + this.fieldStrength * 0.48 + this.polarityFlash * 0.25).toFixed(3);
      ctx.strokeStyle =
        this.polarity > 0
          ? `rgba(248, 113, 113, ${fAlpha})`
          : `rgba(56, 189, 248, ${fAlpha})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -this.radius * 0.85);
        ctx.quadraticCurveTo(
          14 + Math.sin(this.time * 7 + i) * 5,
          -14 - Math.sin(this.time * 7 + i) * 5,
          this.radius * 0.85,
          0
        );
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  _drawQuadrupoleAssembly(ctx) {
    ctx.save();
    ctx.translate(this.cx, this.cy);

    // Structural hanger struts to overhead gantry
    ctx.strokeStyle = "#334b60";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-42, -this.radius + 10);
    ctx.lineTo(-42, -196);
    ctx.moveTo(42, -this.radius + 10);
    ctx.lineTo(42, -196);
    ctx.stroke();

    // Hover / Active targeting ring
    if (this.hovered || this.active) {
      ctx.strokeStyle = this.active
        ? this.polarity > 0
          ? "rgba(248, 113, 113, 0.72)"
          : "rgba(56, 189, 248, 0.72)"
        : "rgba(226, 232, 240, 0.45)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Outer steel stator housing ring
    ctx.strokeStyle = "#2b4154";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#d9822b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating internal flywheel & spokes
    ctx.save();
    ctx.rotate(this.flywheelAngle);
    ctx.strokeStyle = "#48657e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius - 16, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.strokeStyle = this.active ? "#7fa9c9" : "#385269";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (this.radius - 16), Math.sin(a) * (this.radius - 16));
      ctx.stroke();
    }

    // Center hub core
    ctx.fillStyle = "#162432";
    ctx.strokeStyle = this.active
      ? this.polarity > 0
        ? "#f87171"
        : "#38bdf8"
      : "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Four magnetic poles around the flywheel (N=red, S=blue, alternating!)
    const poles = [
      { angle: -Math.PI / 2, isNorth: this.polarity > 0 }, // Top
      { angle: 0, isNorth: this.polarity < 0 },            // Right
      { angle: Math.PI / 2, isNorth: this.polarity > 0 },  // Bottom
      { angle: Math.PI, isNorth: this.polarity < 0 }       // Left
    ];

    for (let i = 0; i < poles.length; i++) {
      const pole = poles[i];
      const px = Math.cos(pole.angle) * this.radius;
      const py = Math.sin(pole.angle) * this.radius;

      const fill = pole.isNorth ? "#ef4444" : "#0ea5e9";
      const glow = pole.isNorth ? "#f87171" : "#38bdf8";

      // Copper coil collar around each pole
      ctx.fillStyle = "#9a5417";
      ctx.beginPath();
      ctx.arc(px, py, 20, 0, Math.PI * 2);
      ctx.fill();

      // Glowing magnetic pole cap
      ctx.fillStyle = fill;
      if (this.active) {
        ctx.shadowColor = glow;
        ctx.shadowBlur = 18;
      }
      ctx.beginPath();
      ctx.arc(px, py, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Pole polarity letter
      ctx.fillStyle = "#08121b";
      ctx.font = '800 13px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pole.isNorth ? "N" : "S", px, py + 0.5);
    }

    // Small status prompt beneath coil when dormant
    if (!this.active) {
      ctx.fillStyle = "rgba(186, 214, 232, 0.78)";
      ctx.font = '700 10px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.fillText("CLICK COIL TO ACTIVATE · E TO FLIP", 0, this.radius + 36);
    }

    ctx.restore();
  }

  _drawIons(ctx) {
    for (let i = 0; i < this.ions.length; i++) {
      const ion = this.ions[i];
      const color = ion.charge > 0 ? "#f87171" : "#38bdf8";
      const rgb = ion.charge > 0 ? "248, 113, 113" : "56, 189, 248";

      // Soft ion trail
      for (let t = 0; t < ion.trail.length; t++) {
        const pt = ion.trail[t];
        const a = (t / ion.trail.length) * 0.45;
        ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ion.r * (t / ion.trail.length) * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing ion body
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 11;
      ctx.beginPath();
      ctx.arc(ion.x, ion.y, ion.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Tiny bright core
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(ion.x, ion.y, ion.r * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};
