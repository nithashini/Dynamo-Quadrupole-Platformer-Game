/* ============================================================================
   Dynamo Quadrupole — Configuration & Constants
   Phase 1/20: Virtual world dimensions, physics tuning, industrial palette
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.CONFIG = {
  GAME_TITLE: "Dynamo Quadrupole",
  CURRENT_PHASE: 14,
  TOTAL_PHASES: 20,
  CURRENT_LEVEL: 1,
  CURRENT_LEVEL_PHASE: 14,

  // Logical coordinate system (scaled crisply to fit any viewport)
  WORLD_WIDTH: 1280,
  WORLD_HEIGHT: 720,

  // Playable interior boundary walls (keeps player inside rendered steel pillars & above tailrace)
  WORLD_BOUNDS: {
    left: 14,
    right: 1266,
    top: 12,
    bottom: 674
  },

  // Fixed timestep simulation (60 Hz)
  FIXED_DT: 1 / 60,
  MAX_FRAME_DT: 0.05,

  // Player physics tuning
  PLAYER: {
    WIDTH: 36,
    HEIGHT: 56,
    MOVE_SPEED: 325,
    GROUND_ACCEL: 2600,
    GROUND_DECEL: 2800,
    TURN_ACCEL: 4200,
    AIR_ACCEL: 1650,
    AIR_DECEL: 440,
    GRAVITY: 1480,
    APEX_GRAVITY_MULT: 0.72,
    APEX_SPEED_THRESHOLD: 85,
    FALL_GRAVITY_MULT: 1.28,
    MAX_FALL_SPEED: 840,
    JUMP_VELOCITY: -615,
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
