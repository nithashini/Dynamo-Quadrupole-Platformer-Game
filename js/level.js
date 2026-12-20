/* ============================================================================
   Dynamo Quadrupole — Level Data & Platform Renderer
   Phase 1/20: Level 1 ("Magnetic Awakening") foundation layout
   Future phases will add magnetic coils, ion tubes, wind gusts, hazards & 5 levels
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.LEVELS = {
  1: {
    id: 1,
    name: "Magnetic Awakening",
    phaseLabel: "L1 · P4",
    ionTarget: 5,
    spawn: { x: 112, y: 524 },
    exit: { x: 1122, y: 272, w: 66, h: 96 },
    // Placeholder coordinates for upcoming quadrupole flywheel-coil mount
    coilMountPreview: { x: 640, y: 266, radius: 74 },
    platforms: [
      // Left concrete turbine base deck
      { x: 0, y: 580, w: 410, h: 140, style: "concrete", solid: true },
      // Right concrete turbine base deck
      { x: 870, y: 580, w: 410, h: 140, style: "concrete", solid: true },

      // Center lower bridge catwalk spanning over the tailrace water
      { x: 470, y: 604, w: 340, h: 26, style: "catwalk", solid: true, hazardTrim: true },

      // Left ascending steel catwalk step
      { x: 250, y: 472, w: 190, h: 24, style: "catwalk", solid: true },

      // Mid-center observation platform (directly beneath the future quadrupole coil)
      { x: 515, y: 420, w: 250, h: 26, style: "steel", solid: true, hazardTrim: true },

      // Right mid catwalk
      { x: 830, y: 472, w: 200, h: 24, style: "catwalk", solid: true },

      // Upper-left maintenance balcony
      { x: 64, y: 368, w: 210, h: 24, style: "steel", solid: true },

      // Upper-right turbine exit deck
      { x: 994, y: 368, w: 250, h: 28, style: "steel", solid: true, hazardTrim: true }
    ]
  },

  2: {
    id: 2,
    name: "Wind Turbine Crossing",
    phaseLabel: "L2 · P8",
    ionTarget: 6,
    tokenTarget: 3,
    timeLimit: 90,
    spawn: { x: 90, y: 524 },
    exit: { x: 1122, y: 272, w: 66, h: 96 },
    coilMountPreview: { x: 640, y: 248, radius: 76 },
    platforms: [
      // Left & right concrete decks
      { x: 0, y: 580, w: 320, h: 140, style: "concrete", solid: true },
      { x: 960, y: 580, w: 320, h: 140, style: "concrete", solid: true },

      // Lower-mid turbine crossing catwalk
      { x: 430, y: 560, w: 420, h: 24, style: "catwalk", solid: true, hazardTrim: true },

      // Left & right mid-level wind-swept ledges
      { x: 210, y: 452, w: 190, h: 24, style: "catwalk", solid: true },
      { x: 880, y: 452, w: 190, h: 24, style: "catwalk", solid: true },

      // Center observation deck
      { x: 515, y: 392, w: 250, h: 26, style: "steel", solid: true, hazardTrim: true },

      // Upper-left & upper-right balconies
      { x: 64, y: 344, w: 200, h: 24, style: "steel", solid: true },
      { x: 994, y: 368, w: 250, h: 28, style: "steel", solid: true, hazardTrim: true }
    ]
  },

  3: {
    id: 3,
    name: "Quadrupole Network",
    phaseLabel: "L3 · P12",
    ionTarget: 8,
    tokenTarget: 3,
    timeLimit: 110,
    spawn: { x: 84, y: 524 },
    exit: { x: 1122, y: 272, w: 66, h: 96 },
    coilNodes: [
      { id: "A", label: "NODE A", x: 405, y: 270, radius: 64 },
      { id: "B", label: "NODE B", x: 640, y: 206, radius: 64 },
      { id: "C", label: "NODE C", x: 875, y: 276, radius: 64 }
    ],
    tubePoints: [
      { x: 250, y: 250 },
      { x: 330, y: 224 },
      { x: 405, y: 270 },
      { x: 522, y: 250 },
      { x: 640, y: 206 },
      { x: 758, y: 248 },
      { x: 875, y: 276 },
      { x: 960, y: 238 },
      { x: 1030, y: 274 }
    ],
    platforms: [
      // Left & right concrete decks
      { x: 0, y: 580, w: 290, h: 140, style: "concrete", solid: true },
      { x: 990, y: 580, w: 290, h: 140, style: "concrete", solid: true },

      // Interconnected lower & mid catwalks
      { x: 340, y: 560, w: 240, h: 24, style: "catwalk", solid: true },
      { x: 700, y: 560, w: 240, h: 24, style: "catwalk", solid: true },

      // Node A, B, C access platforms
      { x: 290, y: 446, w: 210, h: 24, style: "steel", solid: true, hazardTrim: true },
      { x: 535, y: 382, w: 210, h: 24, style: "steel", solid: true, hazardTrim: true },
      { x: 780, y: 446, w: 210, h: 24, style: "steel", solid: true, hazardTrim: true },

      // Upper-left & upper-right balconies
      { x: 64, y: 352, w: 180, h: 24, style: "steel", solid: true },
      { x: 1010, y: 368, w: 234, h: 28, style: "steel", solid: true, hazardTrim: true }
    ]
  },

  4: {
    id: 4,
    name: "Backspin Crisis",
    phaseLabel: "L4 · P16",
    theme: "crisis",
    enableTorque: true,
    hazardZones: [
      { x: 240, y: 626, w: 140, h: 48, label: "TURBINE ARC" },
      { x: 900, y: 626, w: 140, h: 48, label: "TURBINE ARC" }
    ],
    checkpoints: [
      { x: 585, y: 340, w: 48, h: 52, spawnX: 592, spawnY: 326 }
    ],
    ionTarget: 8,
    tokenTarget: 3,
    timeLimit: 120,
    spawn: { x: 76, y: 524 },
    exit: { x: 1122, y: 272, w: 66, h: 96 },
    coilNodes: [
      { id: "A", label: "NODE A", x: 450, y: 235, radius: 66 },
      { id: "B", label: "NODE B", x: 830, y: 235, radius: 66 }
    ],
    tubePoints: [
      { x: 260, y: 250 },
      { x: 355, y: 215 },
      { x: 450, y: 235 },
      { x: 640, y: 285 },
      { x: 830, y: 235 },
      { x: 930, y: 215 },
      { x: 1020, y: 270 }
    ],
    platforms: [
      // Left & right concrete piers separated by deep water pits
      { x: 0, y: 580, w: 230, h: 140, style: "concrete", solid: true },
      { x: 1050, y: 580, w: 230, h: 140, style: "concrete", solid: true },

      // Moving horizontal shuttle catwalk over left water pit
      { x: 310, y: 540, w: 150, h: 22, style: "catwalk", solid: true, hazardTrim: true, moving: true, moveAxis: "x", moveRange: 85, moveSpeed: 1.4 },

      // Moving vertical elevator platform in center shaft
      { x: 585, y: 470, w: 110, h: 22, style: "steel", solid: true, hazardTrim: true, moving: true, moveAxis: "y", moveRange: 75, moveSpeed: 1.6 },

      // Moving horizontal shuttle catwalk over right water pit
      { x: 820, y: 540, w: 150, h: 22, style: "catwalk", solid: true, hazardTrim: true, moving: true, moveAxis: "x", moveRange: 85, moveSpeed: -1.4 },

      // High-altitude steel decks
      { x: 190, y: 410, w: 170, h: 22, style: "steel", solid: true },
      { x: 920, y: 410, w: 170, h: 22, style: "steel", solid: true },

      // Upper-left & upper-right exit decks
      { x: 48, y: 318, w: 150, h: 22, style: "steel", solid: true },
      { x: 1010, y: 368, w: 234, h: 28, style: "steel", solid: true, hazardTrim: true }
    ]
  },

  5: {
    id: 5,
    name: "Dynamo Mastery",
    phaseLabel: "L5 · P18",
    theme: "dynamo",
    enableTorque: true,
    ionTarget: 10,
    tokenTarget: 4,
    timeLimit: 140,
    spawn: { x: 74, y: 524 },
    exit: { x: 1122, y: 272, w: 66, h: 96 },
    dynamoCore: { x: 640, y: 238, r: 42 },
    coilNodes: [
      { id: "A", label: "NODE A", x: 380, y: 265, radius: 62 },
      { id: "B", label: "NODE B", x: 640, y: 170, radius: 62 },
      { id: "C", label: "NODE C", x: 900, y: 265, radius: 62 }
    ],
    tubePoints: [
      { x: 240, y: 250 },
      { x: 315, y: 220 },
      { x: 380, y: 265 },
      { x: 510, y: 220 },
      { x: 640, y: 170 },
      { x: 770, y: 220 },
      { x: 900, y: 265 },
      { x: 975, y: 230 },
      { x: 1045, y: 270 }
    ],
    hazardZones: [
      { x: 230, y: 626, w: 145, h: 48, label: "TURBINE ARC" },
      { x: 905, y: 626, w: 145, h: 48, label: "TURBINE ARC" }
    ],
    checkpoints: [
      { x: 616, y: 340, w: 48, h: 52, spawnX: 622, spawnY: 326 }
    ],
    platforms: [
      { x: 0, y: 580, w: 220, h: 140, style: "concrete", solid: true },
      { x: 1060, y: 580, w: 220, h: 140, style: "concrete", solid: true },
      { x: 295, y: 540, w: 150, h: 22, style: "catwalk", solid: true, hazardTrim: true, moving: true, moveAxis: "x", moveRange: 80, moveSpeed: 1.5 },
      { x: 585, y: 470, w: 110, h: 22, style: "steel", solid: true, hazardTrim: true, moving: true, moveAxis: "y", moveRange: 72, moveSpeed: 1.7 },
      { x: 835, y: 540, w: 150, h: 22, style: "catwalk", solid: true, hazardTrim: true, moving: true, moveAxis: "x", moveRange: 80, moveSpeed: -1.5 },
      { x: 195, y: 410, w: 165, h: 22, style: "steel", solid: true },
      { x: 920, y: 410, w: 165, h: 22, style: "steel", solid: true },
      { x: 525, y: 392, w: 230, h: 24, style: "steel", solid: true, hazardTrim: true },
      { x: 1010, y: 368, w: 234, h: 28, style: "steel", solid: true, hazardTrim: true }
    ]
  }
};

DQ.Level = class Level {
  constructor(levelId = 1) {
    this.data = DQ.LEVELS[levelId];
    this.platforms = this.data.platforms.map((p) => ({
      ...p,
      baseX: p.x,
      baseY: p.y,
      dx: 0,
      dy: 0
    }));
    this.time = 0;
    this.hazardZones = (this.data.hazardZones || []).map((h) => ({ ...h }));
    this.checkpoints = (this.data.checkpoints || []).map((c) => ({ ...c, active: false }));
    this.worldBounds = { ...DQ.CONFIG.WORLD_BOUNDS };
  }

  update(dt, player) {
    this.time += dt;
    for (let i = 0; i < this.platforms.length; i++) {
      const p = this.platforms[i];
      if (!p.moving) continue;
      const prevX = p.x;
      const prevY = p.y;
      const offset = Math.sin(this.time * (p.moveSpeed || 1.2)) * (p.moveRange || 60);
      if (p.moveAxis === "y") {
        p.y = p.baseY + offset;
      } else {
        p.x = p.baseX + offset;
      }
      p.dx = p.x - prevX;
      p.dy = p.y - prevY;

      // Carry player smoothly if standing on this moving platform
      if (
        player &&
        player.grounded &&
        player.x + player.w > p.x &&
        player.x < p.x + p.w &&
        Math.abs(player.y + player.h - prevY) <= 4
      ) {
        player.x += p.dx;
        player.y += p.dy;
      }
    }
  }

  draw(ctx, time, ionProgress = 0) {
    // Exit bay door landmark
    if (this.data.exit) {
      this._drawExitBay(ctx, this.data.exit, time);
    }

    // Large glowing Dynamo Core (Level 5)
    if (this.data.dynamoCore) {
      this._drawDynamoCore(ctx, this.data.dynamoCore, time, ionProgress);
    }

    // Platforms
    for (let i = 0; i < this.platforms.length; i++) {
      this._drawPlatform(ctx, this.platforms[i]);
    }

    // Dangerous turbine hazard zones (Phase 15)
    for (let i = 0; i < this.hazardZones.length; i++) {
      const hz = this.hazardZones[i];
      const pulse = 0.35 + 0.3 * Math.sin(time * 8 + i);
      ctx.save();
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse.toFixed(2)})`;
      ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2;
      ctx.strokeRect(hz.x, hz.y, hz.w, hz.h);
      ctx.fillStyle = "#fee2e2";
      ctx.font = '800 9px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.fillText(`⚡ ${hz.label}`, hz.x + hz.w * 0.5, hz.y + 16);
      ctx.restore();
    }

    // Player respawn checkpoints (Phase 15)
    for (let i = 0; i < this.checkpoints.length; i++) {
      const cp = this.checkpoints[i];
      ctx.save();
      ctx.fillStyle = cp.active ? "rgba(52, 211, 153, 0.25)" : "rgba(56, 189, 248, 0.14)";
      ctx.strokeStyle = cp.active ? "#34d399" : "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cp.x, cp.y, cp.w, cp.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = cp.active ? "#6ee7b7" : "#bae6fd";
      ctx.font = '700 9px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.fillText(cp.active ? "SAVED" : "CHECK", cp.x + cp.w * 0.5, cp.y + cp.h * 0.5 + 3);
      ctx.restore();
    }

    // Left/right industrial steel edge pillars
    ctx.fillStyle = "#182430";
    ctx.fillRect(0, 0, 14, DQ.CONFIG.WORLD_HEIGHT);
    ctx.fillRect(DQ.CONFIG.WORLD_WIDTH - 14, 0, 14, DQ.CONFIG.WORLD_HEIGHT);
    ctx.fillStyle = "#3a546b";
    ctx.fillRect(12, 0, 2, DQ.CONFIG.WORLD_HEIGHT);
    ctx.fillRect(DQ.CONFIG.WORLD_WIDTH - 14, 0, 2, DQ.CONFIG.WORLD_HEIGHT);

    // Subtle hydro-magnetic safety barrier line at bottom playable boundary
    const barrierY = this.worldBounds.bottom;
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.32)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(this.worldBounds.left, barrierY);
    ctx.lineTo(this.worldBounds.right, barrierY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  _drawDynamoCore(ctx, core, time, ionProgress = 0) {
    ctx.save();
    ctx.translate(core.x, core.y);

    const stage = ionProgress >= 0.7 ? "STAGE 3 · OVERDRIVE" : ionProgress >= 0.35 ? "STAGE 2 · RESONANCE" : "STAGE 1 · IGNITION";

    const pulse = 0.7 + 0.3 * Math.sin(time * 4.2);
    const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, core.r * 2.2);
    aura.addColorStop(0, `rgba(56, 189, 248, ${(0.48 * pulse).toFixed(2)})`);
    aura.addColorStop(0.5, `rgba(245, 166, 74, ${(0.22 * pulse).toFixed(2)})`);
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, core.r * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Rotating outer energy rings
    ctx.save();
    ctx.rotate(time * 1.4);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, core.r + 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-time * 2.1);
    ctx.strokeStyle = "#f5a64a";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, core.r + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner glowing core sphere
    const coreGrad = ctx.createRadialGradient(-8, -8, 4, 0, 0, core.r - 6);
    coreGrad.addColorStop(0, "#ffffff");
    coreGrad.addColorStop(0.45, "#38bdf8");
    coreGrad.addColorStop(1, "#0284c7");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, core.r - 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e0f2fe";
    ctx.font = '800 10px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.fillText("DYNAMO CORE", 0, core.r + 24);
    ctx.fillStyle = "#34d399";
    ctx.font = '700 9px "Cascadia Code", Consolas, monospace';
    ctx.fillText(stage, 0, core.r + 36);
    ctx.restore();
  }

  _drawCoilMountPreview(ctx, mount, time) {
    const { x, y, radius } = mount;
    ctx.save();
    ctx.translate(x, y);

    // Subtle mounting bracket struts going up to the gantry truss
    ctx.strokeStyle = "rgba(72, 98, 122, 0.45)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-42, -radius + 14);
    ctx.lineTo(-42, -200);
    ctx.moveTo(42, -radius + 14);
    ctx.lineTo(42, -200);
    ctx.stroke();

    // Dashed dormant mounting ring
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Four unpowered pole sockets (N/S/E/W)
    const dirs = [
      { dx: 0, dy: -radius },
      { dx: 0, dy: radius },
      { dx: radius, dy: 0 },
      { dx: -radius, dy: 0 }
    ];
    for (let i = 0; i < dirs.length; i++) {
      ctx.fillStyle = "#162330";
      ctx.strokeStyle = "#48657e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dirs[i].dx, dirs[i].dy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Center dormant hub indicator
    const blink = 0.22 + 0.14 * Math.sin(time * 2.2);
    ctx.fillStyle = `rgba(217, 130, 43, ${blink.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 10px "Cascadia Code", Consolas, monospace';
    ctx.fillStyle = "rgba(142, 163, 183, 0.55)";
    ctx.textAlign = "center";
    ctx.fillText("COIL BAY · LOCKED", 0, 4);

    ctx.restore();
  }

  _drawExitBay(ctx, exit, time) {
    ctx.save();
    // Arch frame
    ctx.fillStyle = "#1b2a38";
    ctx.strokeStyle = "#4a6782";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(exit.x - 10, exit.y - 10, exit.w + 20, exit.h + 10, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Inner recessed door glow (standby amber/cyan)
    const pulse = 0.18 + 0.1 * Math.sin(time * 2.6);
    const doorGrad = ctx.createLinearGradient(0, exit.y, 0, exit.y + exit.h);
    doorGrad.addColorStop(0, `rgba(56, 189, 248, ${(pulse + 0.12).toFixed(3)})`);
    doorGrad.addColorStop(1, "rgba(12, 32, 48, 0.85)");
    ctx.fillStyle = doorGrad;
    ctx.fillRect(exit.x, exit.y, exit.w, exit.h);

    // Subtle shutter lines
    ctx.strokeStyle = "rgba(148, 184, 212, 0.18)";
    ctx.lineWidth = 1;
    for (let y = exit.y + 14; y < exit.y + exit.h; y += 14) {
      ctx.beginPath();
      ctx.moveTo(exit.x + 2, y);
      ctx.lineTo(exit.x + exit.w - 2, y);
      ctx.stroke();
    }

    // Header label plaque
    ctx.fillStyle = "#0e1720";
    ctx.strokeStyle = "#d9822b";
    ctx.lineWidth = 1.5;
    ctx.fillRect(exit.x - 4, exit.y - 28, exit.w + 8, 18);
    ctx.strokeRect(exit.x - 4, exit.y - 28, exit.w + 8, 18);
    ctx.fillStyle = "#f5a64a";
    ctx.font = '700 10px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.fillText("OUTLET", exit.x + exit.w * 0.5, exit.y - 16);

    ctx.restore();
  }

  _drawPlatform(ctx, p) {
    ctx.save();

    if (p.style === "concrete") {
      // Main concrete deck mass
      const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
      grad.addColorStop(0, "#334759");
      grad.addColorStop(0.18, "#243342");
      grad.addColorStop(1, "#131d27");
      ctx.fillStyle = grad;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Subtle concrete expansion joints
      ctx.strokeStyle = "rgba(10, 16, 22, 0.45)";
      ctx.lineWidth = 2;
      for (let jx = p.x + 82; jx < p.x + p.w - 20; jx += 82) {
        ctx.beginPath();
        ctx.moveTo(jx, p.y + 12);
        ctx.lineTo(jx, p.y + p.h);
        ctx.stroke();
      }

      // Steel top lip & hazard cap
      ctx.fillStyle = "#52708a";
      ctx.fillRect(p.x, p.y, p.w, 6);
      ctx.fillStyle = "#eab308";
      ctx.fillRect(p.x, p.y + 6, p.w, 4);
      this._drawHazardStripes(ctx, p.x, p.y + 6, p.w, 4);

      // Brass/copper edge trim bevel
      ctx.fillStyle = "#182430";
      ctx.fillRect(p.x, p.y + 10, p.w, 3);
    } else if (p.style === "catwalk") {
      // Steel grating beam
      const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
      grad.addColorStop(0, "#4e6b85");
      grad.addColorStop(0.35, "#2b3f52");
      grad.addColorStop(1, "#182532");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 3);
      ctx.fill();

      // Diagonal truss webbing inside catwalk
      ctx.strokeStyle = "rgba(15, 24, 33, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let tx = p.x + 10; tx < p.x + p.w - 18; tx += 22) {
        ctx.moveTo(tx, p.y + 6);
        ctx.lineTo(tx + 11, p.y + p.h - 4);
        ctx.lineTo(tx + 22, p.y + 6);
      }
      ctx.stroke();

      // Top highlight strip
      ctx.fillStyle = "#7a9cb8";
      ctx.fillRect(p.x + 2, p.y, p.w - 4, 3);

      // Optional hazard edge trim
      if (p.hazardTrim) {
        this._drawHazardStripes(ctx, p.x + 4, p.y + p.h - 5, p.w - 8, 4);
      }

      // Corner rivets
      this._drawRivets(ctx, p.x + 8, p.y + p.h * 0.5, p.x + p.w - 8, p.y + p.h * 0.5);
    } else {
      // Heavy steel deck platform
      const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
      grad.addColorStop(0, "#456078");
      grad.addColorStop(0.28, "#293d4f");
      grad.addColorStop(1, "#15202b");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 4);
      ctx.fill();

      // Border stroke
      ctx.strokeStyle = "#5b7a96";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Top copper-trimmed rail strip
      ctx.fillStyle = "#87a9c4";
      ctx.fillRect(p.x + 2, p.y + 1, p.w - 4, 3);

      if (p.hazardTrim) {
        this._drawHazardStripes(ctx, p.x + 6, p.y + p.h - 6, p.w - 12, 4);
      } else {
        ctx.fillStyle = "rgba(217, 130, 43, 0.5)";
        ctx.fillRect(p.x + 6, p.y + p.h - 5, p.w - 12, 3);
      }

      // Repeating steel plate rivets
      for (let rx = p.x + 14; rx < p.x + p.w - 10; rx += 56) {
        this._drawRivet(ctx, rx, p.y + p.h * 0.5);
      }
    }

    ctx.restore();
  }

  _drawHazardStripes(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.fillStyle = "#eab308";
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = "#16202a";
    for (let sx = x - h; sx < x + w + h; sx += 16) {
      ctx.beginPath();
      ctx.moveTo(sx, y + h);
      ctx.lineTo(sx + 6, y);
      ctx.lineTo(sx + 13, y);
      ctx.lineTo(sx + 7, y + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawRivets(ctx, x1, y1, x2, y2) {
    this._drawRivet(ctx, x1, y1);
    this._drawRivet(ctx, x2, y2);
  }

  _drawRivet(ctx, x, y) {
    ctx.fillStyle = "#0e1720";
    ctx.beginPath();
    ctx.arc(x, y + 1, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#7a98b3";
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
};
