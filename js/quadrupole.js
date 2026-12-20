/* ============================================================================
   Dynamo Quadrupole — Flywheel-Coil Quadrupole & Ion Tube System
   Phase 3/20: Four-pole magnetic coil assembly, red/blue polarity alternation,
               mouse activation, winding ion conduit tube, and drifting ions
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.QuadrupoleSystem = class QuadrupoleSystem {
  constructor(config = {}) {
    const rawNodes =
      Array.isArray(config.nodes) && config.nodes.length > 0
        ? config.nodes
        : [
            {
              id: "A",
              label: "COIL",
              x: config.x ?? 640,
              y: config.y ?? 266,
              radius: config.radius ?? 76
            }
          ];

    this.nodes = rawNodes.map((n, idx) => ({
      id: n.id || String.fromCharCode(65 + idx),
      label: n.label || `NODE ${String.fromCharCode(65 + idx)}`,
      x: n.x,
      y: n.y,
      radius: n.radius ?? 68,
      hitRadius: (n.radius ?? 68) + 34,
      active: false,
      latched: false,
      hovered: false,
      polarity: 1,
      strengthTier: 2, // 1=LOW (0.65x), 2=MED (1.0x), 3=HIGH (1.45x)
      fieldStrength: 0,
      polarityFlash: 0,
      wrongPolarityFlash: 0,
      flywheelAngle: 0,
      flywheelSpeed: 0.55
    }));

    // Convenience aliases for primary node
    this.cx = this.nodes[0].x;
    this.cy = this.nodes[0].y;
    this.radius = this.nodes[0].radius;
    this.time = 0;

    // Winding S-curve ion tube spanning through the quadrupole hub(s)
    this.tubePoints = config.tubePoints || [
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

    // Ion routing checkpoints along the winding tube (Phase 11)
    const cp1 = this.samples[Math.floor(this.samples.length * 0.32)];
    const cp2 = this.samples[Math.floor(this.samples.length * 0.68)];
    this.checkpoints = [
      { x: cp1.x, y: cp1.y, r: 22, label: "CP1", pulse: 0 },
      { x: cp2.x, y: cp2.y, r: 22, label: "CP2", pulse: 0 }
    ];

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
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      n.active = false;
      n.latched = false;
      n.hovered = false;
      n.polarity = 1;
      n.strengthTier = 2;
      n.fieldStrength = 0;
      n.polarityFlash = 0;
      n.wrongPolarityFlash = 0;
      n.flywheelAngle = 0;
      n.flywheelSpeed = 0.55;
    }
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

  cycleStrength(node = this.nodes[0]) {
    node.strengthTier = (node.strengthTier % 3) + 1;
    this.pulses.push({
      x: node.x,
      y: node.y,
      r: 18,
      maxR: node.radius + 45 + node.strengthTier * 14,
      life: 0.36,
      maxLife: 0.36,
      color: "245, 166, 74"
    });
  }

  togglePolarity(node = this.nodes[0]) {
    node.polarity *= -1;
    node.polarityFlash = 1.0;
    this.pulses.push({
      x: node.x,
      y: node.y,
      r: 20,
      maxR: node.radius + 72,
      life: 0.45,
      maxLife: 0.45,
      color: node.polarity > 0 ? "248, 113, 113" : "56, 189, 248"
    });
  }

  toggleActive(node = this.nodes[0]) {
    node.latched = !node.latched;
    this.pulses.push({
      x: node.x,
      y: node.y,
      r: 18,
      maxR: node.radius + 54,
      life: 0.4,
      maxLife: 0.4,
      color: node.latched ? "56, 189, 248" : "148, 163, 184"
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
      checkpointsHit: 0,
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

  _nearestNode(px, py) {
    let best = this.nodes[0];
    let bestDist = Infinity;
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      const d = Math.hypot(px - n.x, py - n.y);
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return { node: best, dist: bestDist };
  }

  update(dt, input, onIonCollected) {
    this.time += dt;

    // 1. Mouse hover & independent node activation/polarity
    let hoveredNode = null;
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      const d = Math.hypot(input.mouse.worldX - n.x, input.mouse.worldY - n.y);
      n.hovered = d <= n.hitRadius;
      if (n.hovered) hoveredNode = n;
    }

    if (hoveredNode && input.consumeMouseClick && input.consumeMouseClick(0)) {
      this.toggleActive(hoveredNode);
    }

    const rightClicked =
      hoveredNode && input.consumeMouseClick && input.consumeMouseClick(2);
    if (rightClicked) {
      this.togglePolarity(hoveredNode);
    } else if (input.wasPressed("KeyE") || input.wasPressed("KeyQ")) {
      if (hoveredNode) {
        this.togglePolarity(hoveredNode);
      } else {
        for (let i = 0; i < this.nodes.length; i++) {
          this.togglePolarity(this.nodes[i]);
        }
      }
    }

    if (input.wasPressed("KeyF")) {
      if (hoveredNode) {
        this.cycleStrength(hoveredNode);
      } else {
        for (let i = 0; i < this.nodes.length; i++) {
          this.cycleStrength(this.nodes[i]);
        }
      }
    }

    let anyActive = false;
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      n.active = n.latched || (n.hovered && input.mouse.down);
      if (n.active) anyActive = true;

      const strengthMult = n.strengthTier === 1 ? 0.65 : n.strengthTier === 3 ? 1.45 : 1.0;
      const torqueWobble = this.torqueActive ? 0.75 + 0.25 * Math.sin(this.time * 16 + i) : 1.0;
      const targetField = n.active ? strengthMult * torqueWobble : 0.0;
      n.fieldStrength += (targetField - n.fieldStrength) * Math.min(1, dt * 7);
      n.polarityFlash = Math.max(0, n.polarityFlash - dt * 2.8);
      n.wrongPolarityFlash = Math.max(0, n.wrongPolarityFlash - dt * 2.2);

      const torqueSpin = this.torqueActive ? -2.2 : 1.0;
      const targetSpeed = (n.active ? 3.2 * strengthMult * n.polarity : 0.55 * n.polarity) * torqueSpin;
      n.flywheelSpeed += (targetSpeed - n.flywheelSpeed) * Math.min(1, dt * 4.5);
      n.flywheelAngle += n.flywheelSpeed * dt;
    }

    // 2. Spawn drifting ions from left emitter port
    this.spawnTimer += dt;
    const spawnInterval = anyActive ? 0.58 : 0.92;
    if (this.spawnTimer >= spawnInterval && this.ions.length < 24) {
      this.spawnTimer = 0;
      this._spawnIon();
    }

    // 3. Update ions with nearest-node magnetic field forces & tube focusing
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
      const { node, dist: nodeDist } = this._nearestNode(ion.x, ion.y);

      if (node.fieldStrength > 0.05) {
        // Focusing force pulls ions toward the winding tube centerline
        const fx = nearest.x - ion.x;
        const fy = nearest.y - ion.y;
        const polarityMatch = ion.charge * node.polarity > 0;
        if (!polarityMatch && nodeDist < node.radius + 20) {
          node.wrongPolarityFlash = Math.min(1, node.wrongPolarityFlash + dt * 3.5);
        }
        const matchBonus = polarityMatch ? 1.3 : 0.68;
        const focusGain = 8.4 * node.fieldStrength * matchBonus;

        ion.vx += (fx * focusGain + nearest.tx * 92 * node.fieldStrength * (polarityMatch ? 1 : 0.45)) * dt;
        ion.vy += (fy * focusGain + nearest.ty * 92 * node.fieldStrength * (polarityMatch ? 1 : 0.45)) * dt;

        // Subtle quadrupole swirl around nearest active node hub
        const rx = ion.x - node.x;
        const ry = ion.y - node.y;
        if (nodeDist < node.radius + 52 && nodeDist > 8) {
          const swirl = (38 * node.fieldStrength * node.polarity * ion.charge) / (nodeDist * 0.12 + 4);
          ion.vx += (-ry / nodeDist) * swirl * dt;
          ion.vy += (rx / nodeDist) * swirl * dt;
        }

        ion.vx *= 0.965;
        ion.vy *= 0.965;
      } else {
        // Dormant node sector: ions drift gently
        ion.vx += (28 - ion.vx) * dt * 0.5;
        ion.vy += Math.sin(this.time * 2.2 + i) * 24 * dt;
        ion.vx *= 0.992;
        ion.vy *= 0.992;
      }

      // Soft magnetic containment corridor prevents uncontrolled ion drift
      if (nearest.dist > 58) {
        ion.vx += ((nearest.x - ion.x) / nearest.dist) * 140 * dt;
        ion.vy += ((nearest.y - ion.y) / nearest.dist) * 140 * dt;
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

      // Checkpoint progress check along the winding tube
      for (let c = 0; c < this.checkpoints.length; c++) {
        const cp = this.checkpoints[c];
        if (ion.checkpointsHit === c && Math.hypot(ion.x - cp.x, ion.y - cp.y) <= cp.r) {
          ion.checkpointsHit += 1;
          cp.pulse = 1.0;
          this._spawnSparks(cp.x, cp.y, "#34d399", 5);
        }
      }

      // Collector hit check at right end of winding tube
      if (Math.hypot(ion.x - endPt.x, ion.y - endPt.y) <= 22) {
        this.ionsCollected += 1;
        const seqBonus = ion.checkpointsHit >= this.checkpoints.length;
        this._spawnSparks(
          endPt.x,
          endPt.y,
          seqBonus ? "#34d399" : ion.charge > 0 ? "#f87171" : "#38bdf8",
          seqBonus ? 14 : 10
        );
        this.ions.splice(i, 1);
        if (typeof onIonCollected === "function") {
          onIonCollected(ion, seqBonus);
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
    let activeCount = 0;
    for (let i = 0; i < this.nodes.length; i++) {
      if (this.nodes[i].active) activeCount += 1;
    }
    const primary = this.nodes[0];
    return {
      active: activeCount > 0,
      activeCount,
      totalNodes: this.nodes.length,
      polarity: primary.polarity,
      polarityLabel: primary.polarity > 0 ? "N·S / S·N" : "S·N / N·S",
      ionsCollected: this.ionsCollected,
      ionTarget: this.ionTarget,
      goalReached: this.ionsCollected >= this.ionTarget
    };
  }

  draw(ctx) {
    // Layer 1: Winding glass/copper ion conduit tube
    this._drawWindingTube(ctx);

    // Layer 1.2: Ion routing checkpoints
    for (let i = 0; i < this.checkpoints.length; i++) {
      const cp = this.checkpoints[i];
      cp.pulse = Math.max(0, cp.pulse - 0.03);
      ctx.save();
      ctx.strokeStyle = cp.pulse > 0.05 ? "#34d399" : "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2 + cp.pulse * 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(186, 230, 253, 0.75)";
      ctx.font = '700 8px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.fillText(cp.label, cp.x, cp.y - cp.r - 4);
      ctx.restore();
    }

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

    // Layer 2 & 3: Each quadrupole node's field effects & assembly
    for (let i = 0; i < this.nodes.length; i++) {
      this._drawFieldEffects(ctx, this.nodes[i]);
      this._drawQuadrupoleAssembly(ctx, this.nodes[i]);
    }

    // Layer 4: Drifting ions inside/around the tube
    this._drawIons(ctx);

    // Layer 5: Pulses & collector sparks
    for (let i = 0; i < this.pulses.length; i++) {
      const p = this.pulses[i];
      const a = Math.max(0, p.life / p.maxLife) * 0.6;
      ctx.strokeStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x ?? this.cx, p.y ?? this.cy, p.r, 0, Math.PI * 2);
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

  _drawFieldEffects(ctx, node) {
    if (node.fieldStrength < 0.03 && !node.hovered) return;

    ctx.save();
    ctx.translate(node.x, node.y);

    // Soft radial energy aura
    const auraR = node.radius + 50;
    const aura = ctx.createRadialGradient(0, 0, 14, 0, 0, auraR);
    const primaryRgb = node.polarity > 0 ? "248, 113, 113" : "56, 189, 248";
    const alpha = Math.max(node.fieldStrength * 0.28, node.hovered ? 0.1 : 0);
    aura.addColorStop(0, `rgba(${primaryRgb}, ${alpha.toFixed(3)})`);
    aura.addColorStop(1, `rgba(${primaryRgb}, 0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Animated quadrupole hyperbolic field arcs connecting adjacent N <-> S poles
    if (node.fieldStrength > 0.05) {
      const fAlpha = (0.18 + node.fieldStrength * 0.48 + node.polarityFlash * 0.25).toFixed(3);
      ctx.strokeStyle =
        node.polarity > 0
          ? `rgba(248, 113, 113, ${fAlpha})`
          : `rgba(56, 189, 248, ${fAlpha})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -node.radius * 0.85);
        ctx.quadraticCurveTo(
          14 + Math.sin(this.time * 7 + i) * 5,
          -14 - Math.sin(this.time * 7 + i) * 5,
          node.radius * 0.85,
          0
        );
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  _drawQuadrupoleAssembly(ctx, node) {
    ctx.save();
    ctx.translate(node.x, node.y);

    // Structural hanger struts to overhead gantry
    ctx.strokeStyle = "#334b60";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-36, -node.radius + 10);
    ctx.lineTo(-36, -node.y + 82);
    ctx.moveTo(36, -node.radius + 10);
    ctx.lineTo(36, -node.y + 82);
    ctx.stroke();

    // Hover / Active targeting ring
    if (node.hovered || node.active) {
      ctx.strokeStyle = node.active
        ? node.polarity > 0
          ? "rgba(248, 113, 113, 0.72)"
          : "rgba(56, 189, 248, 0.72)"
        : "rgba(226, 232, 240, 0.45)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, node.radius + 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Outer steel stator housing ring
    ctx.strokeStyle = "#2b4154";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, node.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#d9822b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, node.radius + 5, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating internal flywheel & spokes
    ctx.save();
    ctx.rotate(node.flywheelAngle);
    ctx.strokeStyle = "#48657e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, node.radius - 16, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.strokeStyle = node.active ? "#7fa9c9" : "#385269";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (node.radius - 16), Math.sin(a) * (node.radius - 16));
      ctx.stroke();
    }

    // Center hub core
    ctx.fillStyle = "#162432";
    ctx.strokeStyle = node.active
      ? node.polarity > 0
        ? "#f87171"
        : "#38bdf8"
      : "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Four magnetic poles around the flywheel (N=red, S=blue, alternating!)
    const poles = [
      { angle: -Math.PI / 2, isNorth: node.polarity > 0 }, // Top
      { angle: 0, isNorth: node.polarity < 0 },            // Right
      { angle: Math.PI / 2, isNorth: node.polarity > 0 },  // Bottom
      { angle: Math.PI, isNorth: node.polarity < 0 }       // Left
    ];

    for (let i = 0; i < poles.length; i++) {
      const pole = poles[i];
      const px = Math.cos(pole.angle) * node.radius;
      const py = Math.sin(pole.angle) * node.radius;

      const fill = pole.isNorth ? "#ef4444" : "#0ea5e9";
      const glow = pole.isNorth ? "#f87171" : "#38bdf8";

      ctx.fillStyle = "#9a5417";
      ctx.beginPath();
      ctx.arc(px, py, 19, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = fill;
      if (node.active) {
        ctx.shadowColor = glow;
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.arc(px, py, 14.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = "#08121b";
      ctx.font = '800 12px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pole.isNorth ? "N" : "S", px, py + 0.5);
    }

    // Node label, strength tier & active/inactive indicator
    const tierLabel = node.strengthTier === 1 ? "LOW" : node.strengthTier === 3 ? "HIGH" : "MED";
    ctx.fillStyle = node.active ? "#34d399" : "rgba(186, 214, 232, 0.72)";
    ctx.font = '700 10px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.fillText(
      `${node.label} · ${node.active ? "ON" : "OFF"} · ${tierLabel}`,
      0,
      node.radius + 32
    );

    // Wrong polarity mismatch warning
    if (node.wrongPolarityFlash > 0.15) {
      ctx.fillStyle = `rgba(251, 191, 36, ${Math.min(1, node.wrongPolarityFlash).toFixed(2)})`;
      ctx.font = '800 10px "Cascadia Code", Consolas, monospace';
      ctx.fillText("⚠ POLARITY MISMATCH", 0, -node.radius - 26);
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
