/* ============================================================================
   Dynamo Quadrupole — Physics & Collision Helpers
   Phase 2/20: AABB resolution, gravity helper, and strict 4-wall boundary clamp
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.Physics = {
  /**
   * Checks overlap between two axis-aligned rectangles.
   */
  aabbOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  },

  /**
   * Applies gravity with subtle apex hang-time and heavier descending arc.
   */
  applyGravity(entity, dt, config) {
    let mult = 1.0;
    if (Math.abs(entity.vy) < config.APEX_SPEED_THRESHOLD && !entity.grounded) {
      mult = config.APEX_GRAVITY_MULT;
    } else if (entity.vy > 0) {
      mult = config.FALL_GRAVITY_MULT;
    }

    entity.vy += config.GRAVITY * mult * dt;
    if (entity.vy > config.MAX_FALL_SPEED) {
      entity.vy = config.MAX_FALL_SPEED;
    }
    return config.GRAVITY * mult;
  },

  /**
   * Strictly clamps an entity inside all 4 sides of the playable world bounds.
   */
  clampToBounds(entity, worldBounds) {
    const clamped = {
      hitLeft: false,
      hitRight: false,
      hitCeiling: false,
      hitFloor: false
    };
    if (!worldBounds) return clamped;

    if (entity.x < worldBounds.left) {
      entity.x = worldBounds.left;
      if (entity.vx < 0) entity.vx = 0;
      clamped.hitLeft = true;
    }
    if (entity.x + entity.w > worldBounds.right) {
      entity.x = worldBounds.right - entity.w;
      if (entity.vx > 0) entity.vx = 0;
      clamped.hitRight = true;
    }
    if (entity.y < worldBounds.top) {
      entity.y = worldBounds.top;
      if (entity.vy < 0) entity.vy = 0;
      clamped.hitCeiling = true;
    }
    if (entity.y + entity.h > worldBounds.bottom) {
      entity.y = worldBounds.bottom - entity.h;
      if (entity.vy > 0) entity.vy = 0;
      clamped.hitFloor = true;
    }

    return clamped;
  },

  /**
   * Moves an entity by its velocity and resolves solid platform collisions
   * cleanly along X then Y axes to prevent corner snagging.
   */
  moveAndCollide(entity, solids, dt, worldBounds) {
    const result = {
      hitLeft: false,
      hitRight: false,
      hitCeiling: false,
      hitFloor: false,
      hitWorldBottom: false,
      landedPlatform: null
    };

    // --- Horizontal pass ---
    entity.x += entity.vx * dt;
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (!s.solid) continue;
      if (this.aabbOverlap(entity, s)) {
        if (entity.vx > 0) {
          entity.x = s.x - entity.w;
          entity.vx = 0;
          result.hitRight = true;
        } else if (entity.vx < 0) {
          entity.x = s.x + s.w;
          entity.vx = 0;
          result.hitLeft = true;
        }
      }
    }

    // --- Vertical pass ---
    entity.y += entity.vy * dt;
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (!s.solid) continue;
      if (this.aabbOverlap(entity, s)) {
        if (entity.vy >= 0) {
          entity.y = s.y - entity.h;
          entity.vy = 0;
          result.hitFloor = true;
          result.landedPlatform = s;
        } else if (entity.vy < 0) {
          entity.y = s.y + s.h;
          entity.vy = 0;
          result.hitCeiling = true;
        }
      }
    }

    // --- Strict 4-wall world boundary clamping ---
    const b = this.clampToBounds(entity, worldBounds);
    result.hitLeft = result.hitLeft || b.hitLeft;
    result.hitRight = result.hitRight || b.hitRight;
    result.hitCeiling = result.hitCeiling || b.hitCeiling;
    if (b.hitFloor) {
      result.hitFloor = true;
      result.hitWorldBottom = true;
    }

    return result;
  }
};
