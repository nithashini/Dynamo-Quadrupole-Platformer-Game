/* ============================================================================
   Dynamo Quadrupole — Hydroelectric Turbine Environment
   Phase 1/20: Layered industrial dam hall, spinning turbines, tailrace water,
               overhead gantry lamps, riveted penstock pipes, and ambient steam
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.Environment = class Environment {
  constructor(worldWidth, worldHeight) {
    this.w = worldWidth;
    this.h = worldHeight;
    this.time = 0;

    // Ambient steam wisps rising from the tailrace channel
    this.steam = [];
    for (let i = 0; i < 22; i++) {
      this.steam.push(this._makeSteam(true));
    }

    // Subtle ambient electrical/dust motes floating in lamp beams
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random() * worldWidth,
        y: Math.random() * (worldHeight - 100),
        vx: 8 + Math.random() * 14,
        vy: -5 + Math.random() * 10,
        r: 1 + Math.random() * 1.8,
        alpha: 0.12 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  _makeSteam(randomY) {
    return {
      x: Math.random() * this.w,
      y: randomY ? 420 + Math.random() * 290 : this.h - 45 + Math.random() * 20,
      vx: 14 + Math.random() * 22,
      vy: -(16 + Math.random() * 24),
      r: 22 + Math.random() * 38,
      life: Math.random() * 4.5,
      maxLife: 4.5 + Math.random() * 2.5
    };
  }

  update(dt) {
    this.time += dt;

    for (let i = 0; i < this.steam.length; i++) {
      const s = this.steam[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life >= s.maxLife || s.x > this.w + 80 || s.y < 240) {
        this.steam[i] = this._makeSteam(false);
        this.steam[i].life = 0;
      }
    }

    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(this.time * 1.5 + m.phase) * 6) * dt;
      if (m.x > this.w + 10) m.x = -10;
      if (m.y < 20) m.y = this.h - 110;
      if (m.y > this.h - 100) m.y = 30;
    }
  }

  draw(ctx, parallaxOffsetX = 0, theme = "normal") {
    const W = this.w;
    const H = this.h;
    const P = DQ.CONFIG.PALETTE;
    const isCrisis = theme === "crisis";
    const isDynamo = theme === "dynamo";

    // 1. Deep dam hall backdrop gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, isCrisis ? "#160a0e" : isDynamo ? "#0a0e1f" : "#091119");
    bg.addColorStop(0.55, isCrisis ? "#231219" : isDynamo ? "#131b36" : "#11212f");
    bg.addColorStop(1, isCrisis ? "#111b26" : isDynamo ? "#0b2239" : "#0b2435");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Distant concrete buttresses & arched turbine bays (subtle parallax)
    ctx.save();
    ctx.translate(parallaxOffsetX * 0.2, 0);
    for (let x = -40; x < W + 160; x += 220) {
      ctx.fillStyle = "#121f2b";
      ctx.fillRect(x, 0, 56, H);

      // Subtle vertical concrete seam lines
      ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
      ctx.fillRect(x + 2, 0, 2, H);
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.fillRect(x + 52, 0, 4, H);

      // Upper arch cutout recess
      ctx.strokeStyle = "#1d3142";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(x + 138, 220, 82, Math.PI, 0);
      ctx.stroke();

      // Industrial frosted skylight glass slits inside each bay
      const slitGrad = ctx.createLinearGradient(x + 100, 120, x + 100, 320);
      slitGrad.addColorStop(0, "rgba(56, 189, 248, 0.14)");
      slitGrad.addColorStop(1, "rgba(14, 116, 144, 0.02)");
      ctx.fillStyle = slitGrad;
      ctx.fillRect(x + 92, 165, 24, 150);
      ctx.fillRect(x + 126, 150, 24, 165);
      ctx.fillRect(x + 160, 165, 24, 150);
    }
    ctx.restore();

    // 3. Giant background hydroelectric turbine runners (faster & larger in crisis mode)
    ctx.save();
    ctx.translate(parallaxOffsetX * 0.32, 0);
    const spinMult = isCrisis ? 1.85 : 1.0;
    this._drawTurbineRunner(ctx, 290, 445, isCrisis ? 185 : 165, this.time * 0.48 * spinMult, 12);
    this._drawTurbineRunner(ctx, 980, 445, isCrisis ? 185 : 165, -this.time * 0.42 * spinMult, 12);
    ctx.restore();

    // 4. Vertical penstock pressure pipes & flange collars
    ctx.save();
    ctx.translate(parallaxOffsetX * 0.4, 0);
    this._drawPenstockPipe(ctx, 92, 0, 42, H - 80);
    this._drawPenstockPipe(ctx, W - 134, 0, 42, H - 80);
    this._drawHorizontalPipe(ctx, 0, 128, W, 20);
    ctx.restore();

    // 5. Overhead steel gantry crane truss
    this._drawGantryTruss(ctx, 0, 56, W, 32);

    // 6. Hanging sodium-vapor industrial lamps with warm light cones
    const lampPositions = [220, 640, 1060];
    for (let i = 0; i < lampPositions.length; i++) {
      this._drawHangingLamp(ctx, lampPositions[i], 88, 62 + (i === 1 ? 10 : 0));
    }

    // 6.5 Crisis warning beacons along overhead gantry
    if (isCrisis) {
      const beaconPulse = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 4.5));
      const beacons = [140, 440, 840, 1140];
      for (let i = 0; i < beacons.length; i++) {
        ctx.save();
        ctx.fillStyle = `rgba(239, 68, 68, ${beaconPulse.toFixed(2)})`;
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(beacons[i], 86, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 7. Ambient floating motes
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      ctx.fillStyle = `rgba(200, 232, 255, ${m.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Rising tailrace steam wisps
    for (let i = 0; i < this.steam.length; i++) {
      const s = this.steam[i];
      const progress = s.life / s.maxLife;
      const alpha = Math.sin(progress * Math.PI) * 0.08;
      if (alpha <= 0.002) continue;
      const grad = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.r);
      grad.addColorStop(0, `rgba(180, 222, 245, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, "rgba(180, 222, 245, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Lower tailrace water channel (animated shimmering surface)
    this._drawTailraceWater(ctx, P);
  }

  _drawTurbineRunner(ctx, cx, cy, radius, angle, bladeCount) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer recessed concrete housing ring
    ctx.fillStyle = "#0e1a24";
    ctx.beginPath();
    ctx.arc(0, 0, radius + 24, 0, Math.PI * 2);
    ctx.fill();

    // Copper stator winding ring
    ctx.strokeStyle = "rgba(217, 130, 43, 0.34)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 11, 0, Math.PI * 2);
    ctx.stroke();

    // Soft cyan hydro glow behind blades
    const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, radius);
    glow.addColorStop(0, "rgba(56, 189, 248, 0.16)");
    glow.addColorStop(0.6, "rgba(14, 116, 144, 0.09)");
    glow.addColorStop(1, "rgba(10, 22, 32, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Rotating turbine blades
    ctx.save();
    ctx.rotate(angle);
    for (let i = 0; i < bladeCount; i++) {
      const a = (i / bladeCount) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = "#1f3242";
      ctx.strokeStyle = "#355168";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(22, -10);
      ctx.quadraticCurveTo(radius * 0.55, -24, radius - 6, -7);
      ctx.lineTo(radius - 6, 9);
      ctx.quadraticCurveTo(radius * 0.52, -2, 22, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Inner flywheel spokes
    ctx.strokeStyle = "#2d465c";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Outer steel bezel with bolt dots
    ctx.strokeStyle = "#2b4154";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 24, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.fillStyle = "#48657e";
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (radius + 24), Math.sin(a) * (radius + 24), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center turbine hub
    ctx.fillStyle = "#223444";
    ctx.strokeStyle = "#d9822b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(this.time * 3);
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  _drawPenstockPipe(ctx, x, y, w, h) {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, "#111c26");
    grad.addColorStop(0.32, "#2f4659");
    grad.addColorStop(0.62, "#1f3140");
    grad.addColorStop(1, "#0e1720");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Flange rings
    for (let fy = 96; fy < h; fy += 135) {
      ctx.fillStyle = "#273b4c";
      ctx.fillRect(x - 6, fy, w + 12, 12);
      ctx.fillStyle = "#52708a";
      ctx.fillRect(x - 6, fy, w + 12, 2);
      ctx.fillStyle = "#0b1218";
      ctx.fillRect(x - 6, fy + 10, w + 12, 2);
    }
  }

  _drawHorizontalPipe(ctx, x, y, w, h) {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, "#3a556c");
    grad.addColorStop(0.45, "#233646");
    grad.addColorStop(1, "#0f1922");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Copper accent stripe along upper bus conduit
    ctx.fillStyle = "rgba(217, 130, 43, 0.55)";
    ctx.fillRect(x, y + h - 5, w, 3);
  }

  _drawGantryTruss(ctx, x, y, w, h) {
    ctx.fillStyle = "#162431";
    ctx.fillRect(x, y, w, 7);
    ctx.fillRect(x, y + h - 7, w, 7);

    ctx.strokeStyle = "#263b4d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    const step = 48;
    for (let px = x; px < x + w; px += step) {
      ctx.moveTo(px, y + 5);
      ctx.lineTo(px + step * 0.5, y + h - 5);
      ctx.lineTo(px + step, y + 5);
    }
    ctx.stroke();

    // Subtle yellow gantry rail strip
    ctx.fillStyle = "rgba(234, 179, 8, 0.35)";
    ctx.fillRect(x, y + h - 2, w, 2);
  }

  _drawHangingLamp(ctx, x, topY, cordLen) {
    const lampY = topY + cordLen;

    // Volumetric warm light cone
    const cone = ctx.createLinearGradient(x, lampY, x, lampY + 340);
    cone.addColorStop(0, "rgba(245, 166, 74, 0.17)");
    cone.addColorStop(0.55, "rgba(245, 166, 74, 0.045)");
    cone.addColorStop(1, "rgba(245, 166, 74, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(x - 16, lampY + 4);
    ctx.lineTo(x + 16, lampY + 4);
    ctx.lineTo(x + 185, lampY + 340);
    ctx.lineTo(x - 185, lampY + 340);
    ctx.closePath();
    ctx.fill();

    // Cable
    ctx.strokeStyle = "#1e2e3d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x, lampY - 8);
    ctx.stroke();

    // Hood shade
    ctx.fillStyle = "#2b3e50";
    ctx.beginPath();
    ctx.moveTo(x - 20, lampY + 4);
    ctx.lineTo(x - 10, lampY - 10);
    ctx.lineTo(x + 10, lampY - 10);
    ctx.lineTo(x + 20, lampY + 4);
    ctx.closePath();
    ctx.fill();

    // Glowing bulb
    ctx.fillStyle = "#fde68a";
    ctx.shadowColor = "#f59e0b";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.ellipse(x, lampY + 5, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  _drawTailraceWater(ctx, P) {
    const waterTop = this.h - 46;
    const wGrad = ctx.createLinearGradient(0, waterTop, 0, this.h);
    wGrad.addColorStop(0, "rgba(14, 116, 144, 0.55)");
    wGrad.addColorStop(0.4, "rgba(10, 62, 88, 0.72)");
    wGrad.addColorStop(1, "rgba(6, 26, 40, 0.92)");
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, waterTop, this.w, this.h - waterTop);

    // Animated wave crest line
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= this.w; x += 24) {
      const y =
        waterTop +
        Math.sin(x * 0.022 + this.time * 2.6) * 3.2 +
        Math.cos(x * 0.045 - this.time * 1.8) * 1.6;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Subtle specular horizontal ripples
    ctx.fillStyle = "rgba(125, 211, 252, 0.12)";
    for (let i = 0; i < 12; i++) {
      const rx = ((i * 130 + this.time * 36) % (this.w + 140)) - 70;
      const ry = waterTop + 12 + (i % 3) * 10;
      ctx.fillRect(rx, ry, 54 + (i % 2) * 26, 2.5);
    }
  }
};
