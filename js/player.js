/* ============================================================================
   Dynamo Quadrupole — Player Entity (Hydro-Magnetic Engineer)
   Phase 1/20: Movement, jump physics, coyote time, animation & dust particles
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.Player = class Player {
  constructor(spawnX, spawnY) {
    const cfg = DQ.CONFIG.PLAYER;
    this.spawnX = spawnX;
    this.spawnY = spawnY;

    this.x = spawnX;
    this.y = spawnY;
    this.w = cfg.WIDTH;
    this.h = cfg.HEIGHT;

    this.vx = 0;
    this.vy = 0;

    this.facing = 1; // 1 = right, -1 = left
    this.grounded = false;
    this.coyoteTimer = 0;
    this.health = cfg.MAX_HEALTH;
    this.maxHealth = cfg.MAX_HEALTH;

    // Animation state
    this.animTime = 0;
    this.runCycle = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.dust = [];
  }

  reset(spawnX = this.spawnX, spawnY = this.spawnY) {
    this.spawnX = spawnX;
    this.spawnY = spawnY;
    this.x = spawnX;
    this.y = spawnY;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.health = this.maxHealth;
    this.scaleX = 1;
    this.scaleY = 1;
    this.dust = [];
  }

  _spawnDust(count, spreadX, upSpeed) {
    for (let i = 0; i < count; i++) {
      this.dust.push({
        x: this.x + this.w * 0.5 + (Math.random() - 0.5) * this.w * 0.8,
        y: this.y + this.h - 2,
        vx: (Math.random() - 0.5) * spreadX,
        vy: -Math.random() * upSpeed - 18,
        life: 0.3 + Math.random() * 0.25,
        maxLife: 0.55,
        size: 2.5 + Math.random() * 3.5
      });
    }
  }

  update(dt, input, solids, worldBounds) {
    const cfg = DQ.CONFIG.PLAYER;
    this.animTime += dt;

    // --- Horizontal Movement ---
    const moveAxis = input.getMoveAxis();
    if (moveAxis !== 0) {
      this.facing = moveAxis;
      const accel = this.grounded ? cfg.GROUND_ACCEL : cfg.AIR_ACCEL;
      this.vx += moveAxis * accel * dt;
      const maxVx = cfg.MOVE_SPEED;
      if (this.vx > maxVx) this.vx = maxVx;
      if (this.vx < -maxVx) this.vx = -maxVx;
    } else {
      const decel = this.grounded ? cfg.GROUND_DECEL : cfg.AIR_DECEL;
      if (Math.abs(this.vx) <= decel * dt) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decel * dt;
      }
    }

    // --- Coyote Time & Jump Execution ---
    if (this.grounded) {
      this.coyoteTimer = cfg.COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.coyoteTimer > 0 && input.consumeJumpBuffer()) {
      this.vy = cfg.JUMP_VELOCITY;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.scaleX = 0.82;
      this.scaleY = 1.18;
      this._spawnDust(7, 90, 55);
    }

    // Variable jump height (short hop on quick release)
    if (this.vy < -120 && !input.isJumpHeld()) {
      this.vy *= Math.pow(cfg.JUMP_CUT_MULT, dt * 14);
    }

    // --- Gravity ---
    const gravMult = this.vy > 0 ? cfg.FALL_GRAVITY_MULT : 1.0;
    this.vy += cfg.GRAVITY * gravMult * dt;
    if (this.vy > cfg.MAX_FALL_SPEED) {
      this.vy = cfg.MAX_FALL_SPEED;
    }

    // --- Move & Collide ---
    const wasGrounded = this.grounded;
    const prevVy = this.vy;
    const col = DQ.Physics.moveAndCollide(this, solids, dt, worldBounds);
    this.grounded = col.hitFloor;

    // Landing feedback
    if (!wasGrounded && this.grounded && prevVy > 150) {
      const impact = Math.min(1, prevVy / 720);
      this.scaleX = 1 + 0.24 * impact;
      this.scaleY = 1 - 0.22 * impact;
      this._spawnDust(Math.floor(5 + 6 * impact), 130, 70);
    }

    // Safety respawn if player ever falls below tailrace floor
    if (worldBounds && this.y > worldBounds.bottom + 140) {
      this.reset();
    }

    // --- Animation Smoothing ---
    this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 14);
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 14);

    if (this.grounded && Math.abs(this.vx) > 20) {
      this.runCycle += dt * (Math.abs(this.vx) / 38);
      if (Math.random() < dt * 8) {
        this._spawnDust(1, 35, 22);
      }
    } else if (this.grounded) {
      this.runCycle = 0;
    }

    // Update dust particles
    for (let i = this.dust.length - 1; i >= 0; i--) {
      const p = this.dust[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.dust.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy += 45 * dt;
    }
  }

  draw(ctx) {
    // Draw footstep/landing dust behind character
    for (let i = 0; i < this.dust.length; i++) {
      const p = this.dust[i];
      const alpha = Math.max(0, p.life / p.maxLife) * 0.45;
      ctx.fillStyle = `rgba(186, 214, 232, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.6 + 0.6 * (1 - p.life / p.maxLife)), 0, Math.PI * 2);
      ctx.fill();
    }

    const cx = this.x + this.w * 0.5;
    const bottomY = this.y + this.h;

    ctx.save();

    // Soft grounded shadow directly on platform
    if (this.grounded) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
      ctx.beginPath();
      ctx.ellipse(cx, bottomY, 16, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, bottomY);
    ctx.scale(this.facing * this.scaleX, this.scaleY);

    const isMoving = this.grounded && Math.abs(this.vx) > 20;
    const bob = isMoving
      ? Math.abs(Math.sin(this.runCycle * 2)) * 2.5
      : Math.sin(this.animTime * 3.2) * 1.1;
    const legSwing = isMoving
      ? Math.sin(this.runCycle * 2) * 6.5
      : this.grounded
        ? 0
        : -4;
    const armSwing = isMoving ? -Math.sin(this.runCycle * 2) * 5 : 0;

    // --- Magnetic Coil Backpack ---
    ctx.fillStyle = "#1d2c3a";
    ctx.strokeStyle = "#4f6d88";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-16, -37 - bob, 10, 21, 3);
    ctx.fill();
    ctx.stroke();

    // Copper coil bands on backpack
    ctx.fillStyle = "#d9822b";
    ctx.fillRect(-15, -33 - bob, 8, 3);
    ctx.fillRect(-15, -26 - bob, 8, 3);

    // Pulsing cyan power LED on backpack
    const pulse = 0.65 + 0.35 * Math.sin(this.animTime * 6);
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(-11, -39 - bob, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // --- Back Leg & Boot ---
    ctx.fillStyle = "#263848";
    ctx.beginPath();
    ctx.roundRect(-4 - legSwing * 0.7, -17, 7, 13, 3);
    ctx.fill();
    ctx.fillStyle = "#0f1720";
    ctx.beginPath();
    ctx.roundRect(-5 - legSwing * 0.7, -6, 10, 6, 2);
    ctx.fill();

    // --- Front Leg & Boot ---
    ctx.fillStyle = "#354d63";
    ctx.beginPath();
    ctx.roundRect(-1 + legSwing * 0.7, -17, 7.5, 13, 3);
    ctx.fill();
    ctx.fillStyle = "#111b24";
    ctx.beginPath();
    ctx.roundRect(-2 + legSwing * 0.7, -6, 11, 6, 2);
    ctx.fill();

    // --- Torso (Industrial Insulated Suit) ---
    const torsoGrad = ctx.createLinearGradient(-10, -39, 10, -16);
    torsoGrad.addColorStop(0, "#3b5670");
    torsoGrad.addColorStop(1, "#223445");
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = "#62819e";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-9, -37 - bob, 19, 22, 5);
    ctx.fill();
    ctx.stroke();

    // High-vis copper chest harness strap
    ctx.fillStyle = "#e29137";
    ctx.fillRect(-9, -24 - bob, 19, 3.5);
    ctx.fillRect(1, -37 - bob, 3.5, 15);

    // Front arm
    ctx.save();
    ctx.translate(4, -33 - bob);
    ctx.rotate((armSwing * Math.PI) / 48);
    ctx.fillStyle = "#2f465c";
    ctx.beginPath();
    ctx.roundRect(-3, 0, 6.5, 13, 3);
    ctx.fill();
    // Insulated glove
    ctx.fillStyle = "#d9822b";
    ctx.beginPath();
    ctx.roundRect(-3.5, 10, 7.5, 5, 2);
    ctx.fill();
    ctx.restore();

    // --- Head / Helmet ---
    ctx.fillStyle = "#182430";
    ctx.beginPath();
    ctx.arc(1, -42 - bob, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Copper industrial hard-hat dome
    const hatGrad = ctx.createLinearGradient(-8, -54 - bob, 10, -40 - bob);
    hatGrad.addColorStop(0, "#fbbf67");
    hatGrad.addColorStop(0.55, "#d9822b");
    hatGrad.addColorStop(1, "#9a5417");
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.arc(1, -43.5 - bob, 10.5, Math.PI, Math.PI * 2);
    ctx.lineTo(13, -42 - bob);
    ctx.lineTo(-10, -42 - bob);
    ctx.closePath();
    ctx.fill();

    // Glowing cyan visor goggles
    ctx.fillStyle = "#082f49";
    ctx.beginPath();
    ctx.roundRect(1, -44 - bob, 10.5, 6, 2.5);
    ctx.fill();

    ctx.fillStyle = "#38bdf8";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.roundRect(2.5, -42.6 - bob, 7.5, 3.3, 1.5);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Specular glint on visor
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.fillRect(6, -42.2 - bob, 2.5, 1.2);

    ctx.restore();
  }
};
