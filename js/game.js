/* ============================================================================
   Dynamo Quadrupole — Core Game Controller
   Phase 1/20: Fixed-timestep loop, menu/playing states, HUD synchronization
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.Game = class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ui = ui;

    this.input = new DQ.Input(canvas);
    this.renderer = new DQ.Renderer(canvas);
    this.environment = new DQ.Environment(
      DQ.CONFIG.WORLD_WIDTH,
      DQ.CONFIG.WORLD_HEIGHT
    );
    this.level = new DQ.Level(DQ.CONFIG.CURRENT_LEVEL);
    this.player = new DQ.Player(
      this.level.data.spawn.x,
      this.level.data.spawn.y
    );

    this.state = "menu"; // "menu" | "playing"
    this.elapsedTime = 0;
    this.runTimer = 0;
    this.score = 0;

    this._rafId = null;
    this._lastTimestamp = 0;
    this._accumulator = 0;
    this._hudSyncTimer = 0;

    this._loop = this._loop.bind(this);
    this._syncHud();
  }

  start() {
    if (this._rafId !== null) return;
    this._lastTimestamp = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  enterPlay() {
    this.state = "playing";
    this.runTimer = 0;
    this.score = 0;
    this.player.reset(this.level.data.spawn.x, this.level.data.spawn.y);

    this.ui.titleScreen.classList.add("hidden");
    this.ui.hud.classList.remove("hidden");
    this.ui.gameplayHint.classList.remove("hidden");

    this.renderer.resize();
    this._syncHud();
  }

  returnToMenu() {
    this.state = "menu";
    this.ui.titleScreen.classList.remove("hidden");
    this.ui.hud.classList.add("hidden");
    this.ui.gameplayHint.classList.add("hidden");
    this.renderer.resize();
  }

  handleResize() {
    this.renderer.resize();
  }

  _loop(timestamp) {
    const rawDt = (timestamp - this._lastTimestamp) / 1000;
    this._lastTimestamp = timestamp;

    const frameDt = Math.min(rawDt, DQ.CONFIG.MAX_FRAME_DT);
    this._accumulator += frameDt;

    const fixedDt = DQ.CONFIG.FIXED_DT;
    while (this._accumulator >= fixedDt) {
      this._fixedUpdate(fixedDt);
      this._accumulator -= fixedDt;
    }

    this.renderer.render(this);
    this.input.endFrame();

    this._rafId = requestAnimationFrame(this._loop);
  }

  _fixedUpdate(dt) {
    this.elapsedTime += dt;

    // Keep mouse world coordinates updated for Phase 2+ coil interaction
    const worldPos = this.renderer.screenToWorld(
      this.input.mouse.screenX,
      this.input.mouse.screenY
    );
    this.input.mouse.worldX = worldPos.x;
    this.input.mouse.worldY = worldPos.y;

    this.input.update(dt);
    this.environment.update(dt);

    if (this.state === "menu") {
      // Allow Enter or Space on title screen to jump right in
      if (this.input.wasPressed("Enter")) {
        this.enterPlay();
      }
      return;
    }

    if (this.state === "playing") {
      if (this.input.wasPressed("Escape")) {
        this.returnToMenu();
        return;
      }

      this.runTimer += dt;
      this.player.update(dt, this.input, this.level.platforms, this.level.worldBounds);

      this._hudSyncTimer += dt;
      if (this._hudSyncTimer >= 0.1) {
        this._hudSyncTimer = 0;
        this._syncHud();
      }
    }
  }

  _syncHud() {
    this.ui.hudLevel.textContent = this.level.data.phaseLabel;
    this.ui.hudZone.textContent = this.level.data.name;
    this.ui.hudScore.textContent = String(this.score).padStart(4, "0");

    const mins = Math.floor(this.runTimer / 60);
    const secs = Math.floor(this.runTimer % 60);
    this.ui.hudTimer.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    const pct = Math.max(0, Math.min(100, (this.player.health / this.player.maxHealth) * 100));
    this.ui.hudHealthBar.style.width = `${pct}%`;
    this.ui.hudHealthText.textContent = String(Math.round(this.player.health));
  }
};
