/* ============================================================================
   Dynamo Quadrupole — Physics & Collision Helpers
   Phase 1/20: Axis-aligned bounding box (AABB) resolution and world bounds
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
   * Moves an entity by its velocity and resolves solid platform collisions
   * cleanly along X then Y axes to prevent corner snagging.
   */
  moveAndCollide(entity, solids, dt, worldBounds) {
    const result = {
      hitLeft: false,
      hitRight: false,
      hitCeiling: false,
      hitFloor: false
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

    // Clamp horizontally to world walls
    if (worldBounds) {
      if (entity.x < worldBounds.left) {
        entity.x = worldBounds.left;
        entity.vx = Math.max(0, entity.vx);
        result.hitLeft = true;
      }
      if (entity.x + entity.w > worldBounds.right) {
        entity.x = worldBounds.right - entity.w;
        entity.vx = Math.min(0, entity.vx);
        result.hitRight = true;
      }
    }

    // --- Vertical pass ---
    entity.y += entity.vy * dt;
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (!s.solid) continue;
      if (this.aabbOverlap(entity, s)) {
        if (entity.vy > 0) {
          entity.y = s.y - entity.h;
          entity.vy = 0;
          result.hitFloor = true;
        } else if (entity.vy < 0) {
          entity.y = s.y + s.h;
          entity.vy = 0;
          result.hitCeiling = true;
        }
      }
    }

    // Clamp ceiling
    if (worldBounds && entity.y < worldBounds.top) {
      entity.y = worldBounds.top;
      entity.vy = Math.max(0, entity.vy);
      result.hitCeiling = true;
    }

    return result;
  }
};
