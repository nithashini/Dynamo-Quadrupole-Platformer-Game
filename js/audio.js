/* ============================================================================
   Dynamo Quadrupole — Web Audio SFX & Ambient Hydroelectric Music
   Phase 19/20: Magnetic coil SFX, ion/token chimes, ambient drone, volume controls
   ============================================================================ */

window.DQ = window.DQ || {};

DQ.AudioManager = class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicOsc1 = null;
    this.musicOsc2 = null;
    this.musicPlaying = false;

    this.musicVolume = 0.25;
    this.sfxVolume = 0.45;
    this.muted = false;
  }

  _ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    this.ctx = new AudioCtx();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.musicGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
    this._applyVolumes();
    return true;
  }

  _applyVolumes() {
    if (!this.ctx) return;
    const m = this.muted ? 0 : this.musicVolume;
    const s = this.muted ? 0 : this.sfxVolume;
    if (this.musicGain) this.musicGain.gain.setValueAtTime(m * 0.18, this.ctx.currentTime);
    if (this.sfxGain) this.sfxGain.gain.setValueAtTime(s, this.ctx.currentTime);
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    this._applyVolumes();
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    this._applyVolumes();
  }

  startMusic() {
    if (this.musicPlaying || !this._ensureContext()) return;
    try {
      this.musicOsc1 = this.ctx.createOscillator();
      this.musicOsc2 = this.ctx.createOscillator();
      this.musicOsc1.type = "sine";
      this.musicOsc2.type = "triangle";
      this.musicOsc1.frequency.setValueAtTime(55, this.ctx.currentTime);
      this.musicOsc2.frequency.setValueAtTime(82.41, this.ctx.currentTime);
      this.musicOsc1.connect(this.musicGain);
      this.musicOsc2.connect(this.musicGain);
      this.musicOsc1.start();
      this.musicOsc2.start();
      this.musicPlaying = true;
      this._applyVolumes();
    } catch {
      // Ignore autoplay blocks
    }
  }

  _tone(freq, dur, type = "sine", vol = 0.2) {
    if (this.muted || !this._ensureContext()) return;
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      g.gain.setValueAtTime(vol, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start();
      osc.stop(this.ctx.currentTime + dur);
    } catch {
      // Ignore audio errors
    }
  }

  playCoilToggle(on) {
    this._tone(on ? 440 : 220, 0.14, "sine", 0.22);
  }

  playPolarityFlip() {
    this._tone(587.33, 0.1, "triangle", 0.18);
  }

  playIonCollect() {
    this._tone(659.25, 0.12, "sine", 0.2);
  }

  playTokenCollect() {
    this._tone(783.99, 0.15, "triangle", 0.22);
  }

  playDamage() {
    this._tone(130, 0.25, "sawtooth", 0.24);
  }
};
