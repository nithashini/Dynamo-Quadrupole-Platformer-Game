/* ============================================================================
   Dynamo Quadrupole — Configuration & Constants
   Phase 1/20: Virtual world dimensions, physics tuning, industrial palette
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.CONFIG = {
  GAME_TITLE: "Dynamo Quadrupole",
  CURRENT_PHASE: 1,
  TOTAL_PHASES: 20,
  CURRENT_LEVEL: 1,
  CURRENT_LEVEL_PHASE: 1,

  // Logical coordinate system (scaled crisply to fit any viewport)
  WORLD_WIDTH: 1280,
  WORLD_HEIGHT: 720,

  // Fixed timestep simulation (60 Hz)
  FIXED_DT: 1 / 60,
  MAX_FRAME_DT: 0.05,

  // Player physics tuning
  PLAYER: {
    WIDTH: 34,
    HEIGHT: 52,
    MOVE_SPEED: 310,
    GROUND_ACCEL: 2400,
    GROUND_DECEL: 2600,
    AIR_ACCEL: 1550,
    AIR_DECEL: 420,
    GRAVITY: 1480,
    FALL_GRAVITY_MULT: 1.25,
    MAX_FALL_SPEED: 820,
    JUMP_VELOCITY: -610,
    JUMP_CUT_MULT: 0.48,
    COYOTE_TIME: 0.11,
    JUMP_BUFFER_TIME: 0.12,
    MAX_HEALTH: 100
  },

  // Industrial hydroelectric color palette
  PALETTE: {
    skyTop: "#0a131c",
    skyBottom: "#142736",
    concreteDark: "#1a2530",
    concreteMid: "#243342",
    concreteLight: "#334759",
    steelDark: "#1f2e3b",
    steelMid: "#314658",
    steelBright: "#516e87",
    rivet: "#6e8ca6",
    copperDark: "#8a4a16",
    copper: "#d9822b",
    copperBright: "#f5a64a",
    waterDeep: "#0a2f44",
    waterMid: "#0e5a78",
    waterGlow: "#38bdf8",
    hazardYellow: "#eab308",
    hazardBlack: "#111820",
    steam: "rgba(210, 232, 248, 0.16)",
    spark: "#fde047"
  }
};
