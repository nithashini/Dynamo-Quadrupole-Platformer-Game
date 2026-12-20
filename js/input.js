/* ============================================================================
   Dynamo Quadrupole — Input Manager
   Phase 1/20: Keyboard movement & jump buffering (mouse hook ready for Phase 2)
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.Input = class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.justPressed = new Set();
    this.jumpBufferTimer = 0;

    // Mouse state for magnetic coil activation (Phase 3+)
    this.mouse = {
      screenX: 0,
      screenY: 0,
      worldX: 0,
      worldY: 0,
      down: false,
      rightDown: false,
      clickedLeft: false,
      clickedRight: false
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);
    this._onMouseMove = this._handleMouseMove.bind(this);
    this._onMouseDown = this._handleMouseDown.bind(this);
    this._onMouseUp = this._handleMouseUp.bind(this);
    this._onContextMenu = (e) => e.preventDefault();

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);

    if (canvas) {
      canvas.addEventListener("mousemove", this._onMouseMove);
      canvas.addEventListener("mousedown", this._onMouseDown);
      canvas.addEventListener("contextmenu", this._onContextMenu);
      window.addEventListener("mouseup", this._onMouseUp);
    }
  }

  _handleKeyDown(event) {
    const code = event.code;
    const preventKeys = [
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Space",
      "Tab"
    ];
    if (preventKeys.includes(code)) {
      event.preventDefault();
    }

    if (!this.keys.has(code)) {
      this.justPressed.add(code);
      if (this._isJumpCode(code)) {
        this.jumpBufferTimer = DQ.CONFIG.PLAYER.JUMP_BUFFER_TIME;
      }
    }
    this.keys.add(code);
  }

  _handleKeyUp(event) {
    this.keys.delete(event.code);
  }

  _handleBlur() {
    this.keys.clear();
    this.justPressed.clear();
    this.jumpBufferTimer = 0;
    this.mouse.down = false;
    this.mouse.rightDown = false;
  }

  _handleMouseMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.screenX = event.clientX - rect.left;
    this.mouse.screenY = event.clientY - rect.top;
  }

  _handleMouseDown(event) {
    if (event.button === 0) {
      this.mouse.down = true;
      this.mouse.clickedLeft = true;
    }
    if (event.button === 2) {
      this.mouse.rightDown = true;
      this.mouse.clickedRight = true;
    }
  }

  consumeMouseClick(button = 0) {
    if (button === 0 && this.mouse.clickedLeft) {
      this.mouse.clickedLeft = false;
      return true;
    }
    if (button === 2 && this.mouse.clickedRight) {
      this.mouse.clickedRight = false;
      return true;
    }
    return false;
  }

  _handleMouseUp(event) {
    if (event.button === 0) this.mouse.down = false;
    if (event.button === 2) this.mouse.rightDown = false;
  }

  _isJumpCode(code) {
    return code === "Space" || code === "KeyW" || code === "ArrowUp";
  }

  getMoveAxis() {
    const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft") ? 1 : 0;
    const right = this.keys.has("KeyD") || this.keys.has("ArrowRight") ? 1 : 0;
    return right - left;
  }

  isJumpHeld() {
    return (
      this.keys.has("Space") ||
      this.keys.has("KeyW") ||
      this.keys.has("ArrowUp")
    );
  }

  consumeJumpBuffer() {
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = 0;
      return true;
    }
    return false;
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  update(dt) {
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }
  }

  endFrame() {
    this.justPressed.clear();
    this.mouse.clickedLeft = false;
    this.mouse.clickedRight = false;
  }

  destroy() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onBlur);
    if (this.canvas) {
      this.canvas.removeEventListener("mousemove", this._onMouseMove);
      this.canvas.removeEventListener("mousedown", this._onMouseDown);
      window.removeEventListener("mouseup", this._onMouseUp);
    }
  }
};
