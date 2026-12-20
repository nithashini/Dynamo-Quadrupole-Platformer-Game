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
      torqueWarning: document.getElementById("torque-warning"),
      winScreen: document.getElementById("win-screen"),
      winScore: document.getElementById("win-score"),
      winTime: document.getElementById("win-time"),
      winIons: document.getElementById("win-ions"),
      btnRestart: document.getElementById("btn-restart"),
      btnNextLevel: document.getElementById("btn-next-level"),
      nextLevelNote: document.getElementById("next-level-note"),
      loseScreen: document.getElementById("lose-screen"),
      loseReason: document.getElementById("lose-reason"),
      btnLoseRestart: document.getElementById("btn-lose-restart"),
      btnLoseMenu: document.getElementById("btn-lose-menu"),
      btnLvl1: document.getElementById("btn-lvl-1"),
      btnLvl2: document.getElementById("btn-lvl-2"),
      btnLvl3: document.getElementById("btn-lvl-3"),
      btnLvl4: document.getElementById("btn-lvl-4"),
      btnLvl5: document.getElementById("btn-lvl-5"),
      gameplayHint: document.getElementById("gameplay-hint"),
      telemetryPanel: document.getElementById("telemetry-panel"),
      telState: document.getElementById("tel-state"),
      telPos: document.getElementById("tel-pos"),
      telVel: document.getElementById("tel-vel"),
      telGrav: document.getElementById("tel-grav"),
      telGround: document.getElementById("tel-ground"),
      btnPlay: document.getElementById("btn-play"),
      btnPause: document.getElementById("btn-pause"),
      btnMenu: document.getElementById("btn-menu"),
      pauseScreen: document.getElementById("pause-screen"),
      optMusic: document.getElementById("opt-music"),
      optSfx: document.getElementById("opt-sfx"),
      btnResume: document.getElementById("btn-resume"),
      btnPauseRestart: document.getElementById("btn-pause-restart"),
      btnPauseMenu: document.getElementById("btn-pause-menu")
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

    const refreshLevelButtons = () => {
      const buttons = [ui.btnLvl1, ui.btnLvl2, ui.btnLvl3, ui.btnLvl4, ui.btnLvl5];
      buttons.forEach((btn, idx) => {
        if (!btn) return;
        const lvl = idx + 1;
        const unlocked = lvl <= game.unlockedLevel && Boolean(DQ.LEVELS[lvl]);
        btn.classList.toggle("active", game.currentLevelId === lvl);
        if (lvl === 3) {
          btn.disabled = game.unlockedLevel < 3;
          btn.classList.toggle("locked", game.unlockedLevel < 3);
          btn.textContent = game.unlockedLevel >= 3
            ? "L3 · Quadrupole Network"
            : "L3 · Quadrupole Network 🔒";
        } else if (lvl === 4) {
          btn.disabled = game.unlockedLevel < 4;
          btn.classList.toggle("locked", game.unlockedLevel < 4);
          btn.textContent = game.unlockedLevel >= 4
            ? "L4 · Backspin Crisis"
            : "L4 · Backspin Crisis 🔒";
        } else if (lvl === 5) {
          btn.disabled = game.unlockedLevel < 5;
          btn.classList.toggle("locked", game.unlockedLevel < 5);
          btn.textContent = game.unlockedLevel >= 5
            ? "L5 · Dynamo Mastery"
            : "L5 · Dynamo Mastery 🔒";
        } else if (unlocked || lvl <= 2) {
          btn.disabled = false;
          btn.classList.remove("locked");
        }
      });
    };

    if (ui.btnLvl1) {
      ui.btnLvl1.addEventListener("click", () => {
        game.selectLevel(1);
        if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
      });
    }
    if (ui.btnLvl2) {
      ui.btnLvl2.addEventListener("click", () => {
        game.selectLevel(2);
        if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
      });
    }
    if (ui.btnLvl3) {
      ui.btnLvl3.addEventListener("click", () => {
        if (game.unlockedLevel >= 3) {
          game.selectLevel(3);
          if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
        }
      });
    }
    if (ui.btnLvl4) {
      ui.btnLvl4.addEventListener("click", () => {
        if (game.unlockedLevel >= 4) {
          game.selectLevel(4);
          if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
        }
      });
    }
    if (ui.btnLvl5) {
      ui.btnLvl5.addEventListener("click", () => {
        if (game.unlockedLevel >= 5) {
          game.selectLevel(5);
          if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
        }
      });
    }

    ui.btnNextLevel.addEventListener("click", () => {
      if (game.currentLevelId === 1) {
        game.enterPlay(2);
        if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
      } else if (game.currentLevelId === 2) {
        game.enterPlay(3);
        if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
      } else if (game.currentLevelId === 3) {
        game.enterPlay(4);
        if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
      } else if (game.currentLevelId === 4) {
        game.enterPlay(5);
        if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
      } else if (ui.nextLevelNote) {
        ui.nextLevelNote.classList.remove("hidden");
        if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
      }
    });

    if (ui.btnLoseRestart) {
      ui.btnLoseRestart.addEventListener("click", () => {
        game.enterPlay(game.currentLevelId);
      });
    }
    if (ui.btnLoseMenu) {
      ui.btnLoseMenu.addEventListener("click", () => {
        game.returnToMenu();
        if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();
      });
    }

    if (ui.btnPause) {
      ui.btnPause.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnResume) {
      ui.btnResume.addEventListener("click", () => game.togglePause());
    }
    if (ui.btnPauseRestart) {
      ui.btnPauseRestart.addEventListener("click", () => game.enterPlay(game.currentLevelId));
    }
    if (ui.btnPauseMenu) {
      ui.btnPauseMenu.addEventListener("click", () => {
        game.returnToMenu();
        refreshLevelButtons();
      });
    }
    if (ui.optMusic) {
      ui.optMusic.addEventListener("input", (e) => {
        game.audio?.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    if (ui.optSfx) {
      ui.optSfx.addEventListener("input", (e) => {
        game.audio?.setSfxVolume(Number(e.target.value) / 100);
      });
    }

    refreshLevelButtons();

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
