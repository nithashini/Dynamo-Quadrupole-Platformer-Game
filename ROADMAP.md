# Dynamo Quadrupole — 20-Phase Development Roadmap

Structure: **5 playable levels × 4 development phases = 20 total phases**.

## Level 1: Magnetic Awakening
- [x] **Phase 1 (Complete):** Project structure, main game screen, player entity, keyboard movement, physics foundation, and basic hydroelectric turbine environment.
- [x] **Phase 2 (Complete):** Player movement and physics — sci-fi exosuit character, idle/walk/jump/fall animations, thruster FX, apex/fall gravity, platform collision detection, strict 4-wall boundary clamp, and live physics telemetry.
- [x] **Phase 3 (Complete):** Flywheel-coil quadrupole magnetic mechanics — 4-pole N/S assembly (red/blue), mouse activation, alternating field polarity, winding S-curve ion tube, drifting ions & HUD coil status.
- [x] **Phase 4 (Complete):** Complete Level 1 (Magnetic Awakening) — tutorial guidance banner, destination `RECEIVER` with radial charge ring, ion target (`5/5`), score bonus, level completion screen, instant restart, and Proceed to Level 2 button.

## Level 2: Wind Turbine Crossing
- [ ] **Phase 5:** Level 2 layout, elevated turbine bays & level selection screen foundation.
- [x] **Phase 6 (Complete):** Wind gust physics — periodic gusts (`BREEZE` / `GALE` / `TURBINE SURGE`), pre-gust warning banner, wind streak particles, sheltered safe zones, player wind push, and lightweight wind-affected tokens.
- [x] **Phase 7 (Complete):** Lightweight tokens & ion challenges — ledge-falling wind tokens (`+30` pts), multi-location ion spawns, dielectric baffle obstacles near tube bends, and HUD `TOKENS` + `IONS` counters.
- [x] **Phase 8 (Complete):** Complete Level 2 (Wind Turbine Crossing) — combined movement + coil + wind gust + token (`3`) + ion (`6`) objective, `90s` countdown timer, win & lose screens, instant restart, and `localStorage` progress saving unlocking Level 3.

## Level 3: Quadrupole Network
- [x] **Phase 9 (Complete):** Multiple magnetic nodes — 3-node Quadrupole Network (`NODE A`, `NODE B`, `NODE C`) in Level 3 with independent mouse activation/polarity, inter-node ion focusing, interconnected platforms, and HUD active-node counter.
- [x] **Phase 10 (Complete):** Advanced alternating magnetic fields — independent node polarity & strength tiers (`LOW`/`MED`/`HIGH` via `F`), polarity mismatch warning feedback, directional field flow, and soft ion containment corridor.
- [x] **Phase 11 (Complete):** Advanced ion routing — multi-port ion spawns, `CP1`/`CP2` routing checkpoints along the winding tube, and sequence bonus (`+40` pts) when ions clear all checkpoints into the receiver.
- [x] **Phase 12 (Complete):** Complete Level 3 (Quadrupole Network) — 3-node magnetic network, `CP1`/`CP2` ion routing, `8` ion + `3` token objective, `110s` timer, win/lose screens, and Level 4 unlock saved to `localStorage`.

## Level 4: Backspin Crisis
- [x] **Phase 13 (Complete):** Backspin Crisis environment — Level 4 crimson/amber emergency chamber, larger high-speed flywheels, pulsing warning beacons, deep water pits, and moving horizontal/vertical industrial platforms.
- [x] **Phase 14 (Complete):** Backspin torque mechanics — periodic torque spikes with `2.0s` warning, flywheel reversal, coil field wobble, token jolts, Web Audio cues, and recovery periods.
- [x] **Phase 15 (Complete):** Combined advanced hazards — wind gusts + backspin torque + moving platforms + `TURBINE ARC` hazard zones, player hull damage/invulnerability (`1.2s`), and respawn checkpoints.
- [x] **Phase 16 (Complete):** Complete Level 4 (Backspin Crisis) — all combined hazards, `8` ion + `3` token objective, `120s` timer, win/lose conditions, and Level 5 unlock saved to `localStorage`.

## Level 5: Dynamo Mastery
- [x] **Phase 17 (Complete):** Final Dynamo Core Arena — Level 5 (`Dynamo Mastery`) with large glowing `DYNAMO CORE`, 3-node quadrupole network, winding tube, moving platforms, turbine arc hazards, and deep indigo-cyan atmosphere.
- [x] **Phase 18 (Complete):** Complete mechanical integration — multi-stage Dynamo Core charge (`STAGE 1 · IGNITION` → `STAGE 2 · RESONANCE` → `STAGE 3 · OVERDRIVE`) uniting all magnetic, wind, torque, platform, and hazard systems.
- [x] **Phase 19 (Complete):** Final game polish — Web Audio SFX (`js/audio.js`) & ambient hydroelectric music, Pause/Resume (`P`), Settings modal with Music & SFX volume sliders, and responsive HUD.
- [x] **Phase 20 (Complete):** Final completion & quality testing — Level 5 campaign ending sequence, 5 playable levels, full static audit of all 13 JS modules, DOM bindings, and `localStorage` progression.
