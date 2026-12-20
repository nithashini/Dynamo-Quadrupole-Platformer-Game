/* ============================================================================
   Dynamo Quadrupole — Application Bootstrap
   Phase 1/20: DOM wiring, resize listener, game initialization
   ============================================================================ */

(function () {
  function init() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) return;

    const ui = {
      hud: document.getElementById("hud"),
      hudLevel: document.getElementById("hud-level"),
      hudZone: document.getElementById("hud-zone"),
      hudHealthBar: document.getElementById("hud-health-bar"),
      hudHealthText: document.getElementById("hud-health-text"),
      hudScore: document.getElementById("hud-score"),
      hudTimer: document.getElementById("hud-timer"),
      hudCoil: document.getElementById("hud-coil"),
      hudPolarity: document.getElementById("hud-polarity"),
      hudIons: document.getElementById("hud-ions"),
      hudTokens: document.getElementById("hud-tokens"),
      titleScreen: document.getElementById("title-screen"),
      tutorialBanner: document.getElementById("tutorial-banner"),
      windWarning: document.getElementById("wind-warning"),
      winScreen: document.getElementById("win-screen"),
      winScore: document.getElementById("win-score"),
      winTime: document.getElementById("win-time"),
      winIons: document.getElementById("win-ions"),
      btnRestart: document.getElementById("btn-restart"),
      btnNextLevel: document.getElementById("btn-next-level"),
      nextLevelNote: document.getElementById("next-level-note"),
      gameplayHint: document.getElementById("gameplay-hint"),
      telemetryPanel: document.getElementById("telemetry-panel"),
      telState: document.getElementById("tel-state"),
      telPos: document.getElementById("tel-pos"),
      telVel: document.getElementById("tel-vel"),
      telGrav: document.getElementById("tel-grav"),
      telGround: document.getElementById("tel-ground"),
      btnPlay: document.getElementById("btn-play"),
      btnMenu: document.getElementById("btn-menu")
    };

    const game = new DQ.Game(canvas, ui);
    window.DQ.instance = game;

    ui.btnPlay.addEventListener("click", () => {
      game.enterPlay();
      canvas.focus?.();
    });

    ui.btnMenu.addEventListener("click", () => {
      game.returnToMenu();
    });

    ui.btnRestart.addEventListener("click", () => {
      game.enterPlay();
      canvas.focus?.();
    });

    ui.btnNextLevel.addEventListener("click", () => {
      if (ui.nextLevelNote) {
        ui.nextLevelNote.classList.remove("hidden");
      }
    });

    window.addEventListener("resize", () => {
      game.handleResize();
    });

    game.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
