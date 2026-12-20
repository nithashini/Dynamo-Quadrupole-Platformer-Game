/* ============================================================================
   Dynamo Quadrupole — Core Game Controller
   Phase 2/20: Fixed-timestep loop, menu/playing states, HUD & physics telemetry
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
    this.currentLevelId = DQ.CONFIG.CURRENT_LEVEL;
    this.unlockedLevel = this._loadUnlockedLevel();
    this.level = new DQ.Level(this.currentLevelId);
    this.quadrupole = new DQ.QuadrupoleSystem({
      ...(this.level.data.coilMountPreview || {}),
      nodes: this.level.data.coilNodes,
      tubePoints: this.level.data.tubePoints,
      ionTarget: this.level.data.ionTarget
    });
    this.wind = new DQ.WindSystem(
      DQ.CONFIG.WORLD_WIDTH,
      DQ.CONFIG.WORLD_HEIGHT
    );
    this.torque = new DQ.TorqueSystem();
    this.torque.setEnabled(Boolean(this.level.data.enableTorque));
    this.audio = new DQ.AudioManager();
    this.player = new DQ.Player(
      this.level.data.spawn.x,
      this.level.data.spawn.y
    );

    this.state = "menu"; // "menu" | "playing" | "won" | "lost"
    this.showTelemetry = true;
    this.elapsedTime = 0;
    this.runTimer = 0;
    this.score = 0;

    this._rafId = null;
    this._lastTimestamp = 0;
    this._accumulator = 0;
    this._hudSyncTimer = 0;

    this._loop = this._loop.bind(this);
    this._syncHud();
    this._syncTelemetry();
  }

  _loadUnlockedLevel() {
    try {
      const saved = parseInt(localStorage.getItem("dq_unlocked_level"), 10);
      return Number.isFinite(saved) && saved >= 1 ? saved : 1;
    } catch {
      return 1;
    }
  }

  _saveUnlockedLevel(levelNum) {
    this.unlockedLevel = Math.max(this.unlockedLevel, levelNum);
    try {
      localStorage.setItem("dq_unlocked_level", String(this.unlockedLevel));
    } catch {
      // Ignore storage restrictions
    }
  }

  selectLevel(levelId) {
    if (!DQ.LEVELS[levelId]) return;
    this.currentLevelId = levelId;
    this.level = new DQ.Level(levelId);
    this.quadrupole = new DQ.QuadrupoleSystem({
      ...(this.level.data.coilMountPreview || {}),
      nodes: this.level.data.coilNodes,
      tubePoints: this.level.data.tubePoints,
      ionTarget: this.level.data.ionTarget
    });
    if (this.torque) this.torque.setEnabled(Boolean(this.level.data.enableTorque));
    this.player.reset(this.level.data.spawn.x, this.level.data.spawn.y);
    this._syncHud();
  }

  start() {
    if (this._rafId !== null) return;
    this._lastTimestamp = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  enterPlay(levelId = this.currentLevelId) {
    if (levelId !== this.currentLevelId) {
      this.selectLevel(levelId);
    }
    this.state = "playing";
    this.runTimer = 0;
    this.score = 0;
    this.quadrupole.reset();
    if (this.wind) this.wind.reset();
    if (this.torque) this.torque.reset();
    this.player.reset(this.level.data.spawn.x, this.level.data.spawn.y);

    this.ui.titleScreen.classList.add("hidden");
    if (this.ui.winScreen) this.ui.winScreen.classList.add("hidden");
    if (this.ui.loseScreen) this.ui.loseScreen.classList.add("hidden");
    if (this.ui.pauseScreen) this.ui.pauseScreen.classList.add("hidden");
    if (this.ui.pauseScreen) this.ui.pauseScreen.classList.add("hidden");
    if (this.ui.nextLevelNote) this.ui.nextLevelNote.classList.add("hidden");
    this.ui.hud.classList.remove("hidden");
    this.ui.gameplayHint.classList.remove("hidden");
    if (this.audio) this.audio.startMusic();
    if (this.ui.tutorialBanner) {
      this.ui.tutorialBanner.classList.toggle("hidden", this.currentLevelId !== 1);
    }
    this._updateTelemetryVisibility();

    this.renderer.resize();
    this._syncHud();
    this._syncTelemetry();
  }

  returnToMenu() {
    this.state = "menu";
    this.ui.titleScreen.classList.remove("hidden");
    if (this.ui.winScreen) this.ui.winScreen.classList.add("hidden");
    if (this.ui.loseScreen) this.ui.loseScreen.classList.add("hidden");
    if (this.ui.pauseScreen) this.ui.pauseScreen.classList.add("hidden");
    this.ui.hud.classList.add("hidden");
    this.ui.gameplayHint.classList.add("hidden");
    if (this.ui.tutorialBanner) this.ui.tutorialBanner.classList.add("hidden");
    if (this.ui.windWarning) this.ui.windWarning.classList.add("hidden");
    if (this.ui.telemetryPanel) {
      this.ui.telemetryPanel.classList.add("hidden");
    }
    this.renderer.resize();
  }

  togglePause() {
    if (this.state === "playing") {
      this.state = "paused";
      if (this.ui.pauseScreen) this.ui.pauseScreen.classList.remove("hidden");
    } else if (this.state === "paused") {
      this.state = "playing";
      if (this.ui.pauseScreen) this.ui.pauseScreen.classList.add("hidden");
    }
  }

  _checkLevelGoal() {
    if (this.state !== "playing") return;
    const qs = this.quadrupole.getStatus();
    const tokenTarget = this.level.data.tokenTarget || 0;
    const ws = this.wind ? this.wind.getStatus(this.player) : { tokensCollected: 0 };
    if (qs.goalReached && ws.tokensCollected >= tokenTarget) {
      this._completeLevel();
    }
  }

  _completeLevel() {
    this.state = "won";
    this.score += 250; // Level completion bonus
    this._saveUnlockedLevel(this.currentLevelId + 1);
    this._syncHud();
    if (this.ui.tutorialBanner) this.ui.tutorialBanner.classList.add("hidden");
    if (this.ui.windWarning) this.ui.windWarning.classList.add("hidden");
    if (this.ui.gameplayHint) this.ui.gameplayHint.classList.add("hidden");
    if (this.ui.winScreen) {
      this.ui.winScore.textContent = String(this.score).padStart(4, "0");
      this.ui.winTime.textContent = this.ui.hudTimer.textContent;
      const qs = this.quadrupole.getStatus();
      this.ui.winIons.textContent = `${qs.ionsCollected} / ${qs.ionTarget}`;
      if (this.ui.btnNextLevel) {
        if (this.currentLevelId >= 5) {
          this.ui.btnNextLevel.textContent = "CAMPAIGN COMPLETE · MAIN MENU";
        } else {
          this.ui.btnNextLevel.textContent =
            this.currentLevelId === 1
              ? "PROCEED TO LEVEL 2"
              : this.currentLevelId === 2
                ? "PROCEED TO LEVEL 3"
                : this.currentLevelId === 3
                  ? "PROCEED TO LEVEL 4"
                  : "PROCEED TO LEVEL 5";
        }
      }
      this.ui.winScreen.classList.remove("hidden");
    }
  }

  _failLevel(reason) {
    this.state = "lost";
    if (this.ui.tutorialBanner) this.ui.tutorialBanner.classList.add("hidden");
    if (this.ui.windWarning) this.ui.windWarning.classList.add("hidden");
    if (this.ui.gameplayHint) this.ui.gameplayHint.classList.add("hidden");
    if (this.ui.loseReason && reason) {
      this.ui.loseReason.textContent = reason;
    }
    if (this.ui.loseScreen) {
      this.ui.loseScreen.classList.remove("hidden");
    }
  }

  _updateTelemetryVisibility() {
    if (!this.ui.telemetryPanel) return;
    if (this.state === "playing" && this.showTelemetry) {
      this.ui.telemetryPanel.classList.remove("hidden");
    } else {
      this.ui.telemetryPanel.classList.add("hidden");
    }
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

    // Keep mouse world coordinates updated for upcoming coil interaction
    const worldPos = this.renderer.screenToWorld(
      this.input.mouse.screenX,
      this.input.mouse.screenY
    );
    this.input.mouse.worldX = worldPos.x;
    this.input.mouse.worldY = worldPos.y;

    this.input.update(dt);
    this.environment.update(dt);

    if (this.state === "menu") {
      // Allow Enter on title screen to jump right in
      if (this.input.wasPressed("Enter")) {
        this.enterPlay();
      }
      return;
    }

    if (this.state === "paused") {
      if (this.input.wasPressed("KeyP") || this.input.wasPressed("Escape")) {
        this.togglePause();
      }
      return;
    }

    if (this.state === "playing") {
      if (this.input.wasPressed("KeyP")) {
        this.togglePause();
        return;
      }
      if (this.input.wasPressed("Escape")) {
        this.returnToMenu();
        return;
      }

      if (this.input.wasPressed("KeyR")) {
        this.enterPlay();
        return;
      }

      if (this.input.wasPressed("Tab")) {
        this.showTelemetry = !this.showTelemetry;
        this._updateTelemetryVisibility();
      }

      this.runTimer += dt;
      this.level.update(dt, this.player);
      if (this.level.data.timeLimit && this.runTimer >= this.level.data.timeLimit) {
        this._failLevel("Time expired before all ions and wind tokens were secured.");
        return;
      }

      this.quadrupole.update(dt, this.input, (ion, seqBonus) => {
        this.score += seqBonus ? 40 : 25;
        if (this.audio) this.audio.playIonCollect();
        this._syncHud();
        this._checkLevelGoal();
      });
      if (this.wind) {
        this.wind.update(dt, this.player, this.level.platforms, this.level.worldBounds, () => {
          this.score += 30;
          if (this.audio) this.audio.playTokenCollect();
          this._syncHud();
          this._checkLevelGoal();
        });
      }
      if (this.torque) {
        this.torque.update(dt, this.quadrupole, this.wind);
      }
      this.player.update(dt, this.input, this.level.platforms, this.level.worldBounds);

      // Checkpoints & dangerous turbine hazard zones (Phase 15)
      for (let i = 0; i < this.level.checkpoints.length; i++) {
        const cp = this.level.checkpoints[i];
        if (!cp.active && DQ.Physics.aabbOverlap(this.player, cp)) {
          cp.active = true;
          this.player.spawnX = cp.spawnX;
          this.player.spawnY = cp.spawnY;
        }
      }
      for (let i = 0; i < this.level.hazardZones.length; i++) {
        const hz = this.level.hazardZones[i];
        if (DQ.Physics.aabbOverlap(this.player, hz)) {
          if (this.player.takeDamage(25)) {
            if (this.audio) this.audio.playDamage();
            this._syncHud();
            if (this.player.health <= 0) {
              this._failLevel("Hull integrity depleted by turbine arc hazards.");
              return;
            }
          }
        }
      }

      this._hudSyncTimer += dt;
      if (this._hudSyncTimer >= 0.05) {
        this._hudSyncTimer = 0;
        this._syncHud();
        this._syncTelemetry();
      }
    }
  }

  _syncHud() {
    this.ui.hudLevel.textContent = this.level.data.phaseLabel;
    this.ui.hudZone.textContent = this.level.data.name;
    this.ui.hudScore.textContent = String(this.score).padStart(4, "0");

    const displayTime = this.level.data.timeLimit
      ? Math.max(0, this.level.data.timeLimit - this.runTimer)
      : this.runTimer;
    const mins = Math.floor(displayTime / 60);
    const secs = Math.floor(displayTime % 60);
    this.ui.hudTimer.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    const pct = Math.max(0, Math.min(100, (this.player.health / this.player.maxHealth) * 100));
    this.ui.hudHealthBar.style.width = `${pct}%`;
    this.ui.hudHealthText.textContent = String(Math.round(this.player.health));

    if (this.ui.hudCoil && this.quadrupole) {
      const qs = this.quadrupole.getStatus();
      this.ui.hudCoil.textContent =
        qs.totalNodes > 1
          ? `${qs.activeCount}/${qs.totalNodes} ON`
          : qs.active
            ? "ACTIVE"
            : "STANDBY";
      this.ui.hudCoil.className = `hud-value mono coil-badge ${qs.active ? (qs.polarity > 0 ? "pole-red" : "pole-blue") : "idle"}`;
      this.ui.hudPolarity.textContent = qs.polarityLabel;
      this.ui.hudIons.textContent = `${qs.ionsCollected}/${qs.ionTarget}`;
    }

    if (this.ui.hudTokens && this.wind) {
      const wsTok = this.wind.getStatus(this.player);
      this.ui.hudTokens.textContent = `${wsTok.tokensCollected}/${wsTok.totalTokens}`;
    }

    if (this.ui.windWarning && this.wind && this.state === "playing") {
      const ws = this.wind.getStatus(this.player);
      const arrow = ws.direction > 0 ? "→" : "←";
      if (ws.state === "warning") {
        this.ui.windWarning.textContent = `⚠ WIND WARNING ${arrow} ${ws.strengthLevel}`;
        this.ui.windWarning.className = "wind-warning warning";
      } else if (ws.state === "gust") {
        this.ui.windWarning.textContent = ws.sheltered
          ? `SHELTERED (${ws.strengthLevel} ${arrow})`
          : `WIND GUST ${arrow} ${ws.strengthLevel}`;
        this.ui.windWarning.className = `wind-warning ${ws.sheltered ? "sheltered" : "gust"}`;
      } else {
        this.ui.windWarning.className = "wind-warning hidden";
      }
    }

    if (this.ui.torqueWarning && this.torque && this.state === "playing") {
      if (!this.torque.enabled || this.torque.state === "normal") {
        this.ui.torqueWarning.className = "torque-warning hidden";
      } else if (this.torque.state === "warning") {
        this.ui.torqueWarning.textContent = "⚠ BACKSPIN TORQUE INCOMING";
        this.ui.torqueWarning.className = "torque-warning warning";
      } else {
        this.ui.torqueWarning.textContent = "⚡ BACKSPIN TORQUE ACTIVE · FLYWHEELS REVERSED";
        this.ui.torqueWarning.className = "torque-warning spike";
      }
    }
  }

  _syncTelemetry() {
    if (!this.ui.telemetryPanel || !this.showTelemetry) return;
    const t = this.player.getTelemetry();
    this.ui.telState.textContent = t.state;
    this.ui.telState.classList.toggle("air", !t.grounded);
    this.ui.telPos.textContent = `${t.x}, ${t.y}`;
    this.ui.telVel.textContent = `${t.vx}, ${t.vy}`;
    this.ui.telGrav.textContent = `${t.gravity} px/s²`;
    this.ui.telGround.textContent = this.player.onWaterBarrier
      ? "BARRIER"
      : t.grounded
        ? "GROUND"
        : "AIR";
  }
};
