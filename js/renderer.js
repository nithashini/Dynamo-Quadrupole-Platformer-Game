/* ============================================================================
   Dynamo Quadrupole — Layered Canvas Renderer
   Phase 1/20: DPR-aware responsive scaling, subtle camera parallax, vignette
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.Renderer = class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.worldW = DQ.CONFIG.WORLD_WIDTH;
    this.worldH = DQ.CONFIG.WORLD_HEIGHT;

    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dpr = 1;

    this.resize();
  }

  resize() {
    const parent = this.canvas.parentElement;
    const cssW = parent ? parent.clientWidth : window.innerWidth;
    const cssH = parent ? parent.clientHeight : window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.max(1, Math.floor(cssW * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(cssH * this.dpr));

    // Fit entire logical world neatly while preserving aspect ratio
    const scaleX = cssW / this.worldW;
    const scaleY = cssH / this.worldH;
    this.scale = Math.min(scaleX, scaleY);
    this.offsetX = (cssW - this.worldW * this.scale) * 0.5;
    this.offsetY = (cssH - this.worldH * this.scale) * 0.5;
  }

  /**
   * Maps canvas-relative CSS mouse coordinates to logical world coordinates.
   * Used by upcoming quadrupole coil mouse controls in Phase 2+.
   */
  screenToWorld(sx, sy) {
    return {
      x: (sx - this.offsetX) / this.scale,
      y: (sy - this.offsetY) / this.scale
    };
  }

  render(game) {
    const ctx = this.ctx;
    const cssW = this.canvas.width / this.dpr;
    const cssH = this.canvas.height / this.dpr;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Outer letterbox background (deep industrial slate)
    ctx.fillStyle = "#070c12";
    ctx.fillRect(0, 0, cssW, cssH);

    // Transform into logical 1280×720 game space
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // Clip to logical world bounds
    ctx.beginPath();
    ctx.rect(0, 0, this.worldW, this.worldH);
    ctx.clip();

    // Subtle parallax shift linked to player horizontal position
    const playerCenterX = game.player.x + game.player.w * 0.5;
    const parallaxOffsetX = (this.worldW * 0.5 - playerCenterX) * 0.08;

    // Layer 1: Hydroelectric turbine hall backdrop
    game.environment.draw(ctx, parallaxOffsetX, game.level.data.theme || "normal");

    // Layer 2: Level geometry & exit landmark
    const qs = game.quadrupole ? game.quadrupole.getStatus() : null;
    const ionProgress = qs ? qs.ionsCollected / Math.max(1, qs.ionTarget) : 0;
    game.level.draw(ctx, game.elapsedTime, ionProgress);

    // Layer 2.5: Quadrupole flywheel-coil assembly, winding tube & ions (Phase 3)
    if (game.quadrupole) {
      game.quadrupole.draw(ctx);
    }

    // Layer 2.8: Wind safe zones, lightweight tokens & wind streaks (Phase 6)
    if (game.wind) {
      game.wind.draw(ctx);
    }

    // Layer 3: Player engineer
    game.player.draw(ctx);

    // Layer 3.5: Backspin torque border pulse (Phase 14)
    if (game.torque) {
      game.torque.draw(ctx, this.worldW, this.worldH);
    }

    // Layer 4: Subtle cinematic edge vignette for industrial depth
    const vig = ctx.createRadialGradient(
      this.worldW * 0.5,
      this.worldH * 0.48,
      this.worldW * 0.34,
      this.worldW * 0.5,
      this.worldH * 0.5,
      this.worldW * 0.64
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(4, 8, 12, 0.48)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.worldW, this.worldH);

    // Thin inner world frame border
    ctx.strokeStyle = "rgba(72, 98, 122, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, this.worldW - 2, this.worldH - 2);

    ctx.restore();
  }
};
