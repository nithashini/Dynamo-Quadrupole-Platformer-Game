/* ============================================================================
   Dynamo Quadrupole — Backspin Torque Spike System
   Phase 14/20: Periodic torque spikes, pre-spike warnings, flywheel reversal,
                coil control resistance, token jolts, and Web Audio cues
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.TorqueSystem = class TorqueSystem {
  constructor() {
    this.enabled = false;
    this.state = "normal"; // "normal" | "warning" | "spike"
    this.timer = 5.5;
    this.intensity = 0; // 0..1
    this.time = 0;
    this._audioCtx = null;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    this.reset();
  }

  reset() {
    this.state = "normal";
    this.timer = 5.5;
    this.intensity = 0;
  }

  _playTone(freq, duration, type = "sawtooth", gainVal = 0.08) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this._audioCtx) this._audioCtx = new AudioCtx();
      if (this._audioCtx.state === "suspended") {
        this._audioCtx.resume().catch(() => {});
      }
      const osc = this._audioCtx.createOscillator();
      const gain = this._audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this._audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, this._audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this._audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this._audioCtx.destination);
      osc.start();
      osc.stop(this._audioCtx.currentTime + duration);
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }

  update(dt, quadrupole, wind) {
    if (!this.enabled) {
      this.intensity = 0;
      return;
    }

    this.time += dt;
    this.timer -= dt;

    if (this.state === "normal" && this.timer <= 0) {
      this.state = "warning";
      this.timer = 2.0; // Fair 2.0s warning to reposition
      this._playTone(520, 0.22, "triangle", 0.06);
    } else if (this.state === "warning" && this.timer <= 0) {
      this.state = "spike";
      this.timer = 3.2;
      this._playTone(110, 0.45, "sawtooth", 0.09);
    } else if (this.state === "spike" && this.timer <= 0) {
      this.state = "normal";
      this.timer = 5.5 + Math.random() * 2.5; // Recovery period
    }

    const target = this.state === "spike" ? 1.0 : 0.0;
    this.intensity += (target - this.intensity) * Math.min(1, dt * 6);

    // Apply backspin torque to quadrupole nodes & lightweight tokens
    if (quadrupole) {
      quadrupole.torqueActive = this.state === "spike";
      quadrupole.torqueIntensity = this.intensity;
    }

    if (this.state === "spike" && wind && wind.tokens) {
      const jolt = Math.sin(this.time * 14) * 185 * dt;
      for (let i = 0; i < wind.tokens.length; i++) {
        const tok = wind.tokens[i];
        if (!tok.collected) {
          tok.vx += jolt;
        }
      }
    }
  }

  draw(ctx, worldW, worldH) {
    if (!this.enabled || this.intensity < 0.04) return;
    ctx.save();
    ctx.strokeStyle = `rgba(239, 68, 68, ${(this.intensity * 0.45).toFixed(3)})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, worldW - 32, worldH - 32);
    ctx.restore();
  }
};
