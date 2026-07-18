/* =========================================================================
 * Jumper — Audio manager (WebAudio, zero assets)
 * Synthesises short sound effects with the WebAudio API so the game ships
 * with no audio files. All playback is gated by the `enabled` flag (sound
 * setting) and the AudioContext is created lazily on first user gesture to
 * satisfy browser autoplay policies.
 * ========================================================================= */

export class AudioManager {
  constructor(enabled = true) {
    this.enabled = enabled;
    this.ctx = null;
    this.master = null;
  }

  /** Lazily create the context (must follow a user gesture). */
  _ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  /** Call from a user gesture to unlock audio on mobile/Safari. */
  resume() {
    this._ensure();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setEnabled(v) {
    this.enabled = v;
    if (v) this.resume();
  }

  _tone({ freq = 440, type = 'sine', dur = 0.12, gain = 0.3, slideTo = null, delay = 0 }) {
    if (!this.enabled) return;
    this._ensure();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise({ dur = 0.18, gain = 0.25 }) {
    if (!this.enabled) return;
    this._ensure();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    g.connect(this.master);
    src.start(t0);
  }

  jump()    { this._tone({ freq: 420, slideTo: 720, type: 'square', dur: 0.12, gain: 0.22 }); }
  flip()    { this._tone({ freq: 300, slideTo: 520, type: 'triangle', dur: 0.1, gain: 0.22 }); }
  orb()     { this._tone({ freq: 660, slideTo: 990, type: 'sine', dur: 0.14, gain: 0.25 }); }
  boost()   { this._tone({ freq: 520, slideTo: 1040, type: 'sawtooth', dur: 0.18, gain: 0.22 }); }
  click()   { this._tone({ freq: 540, type: 'square', dur: 0.05, gain: 0.15 }); }
  level()   { this._tone({ freq: 523, type: 'sine', dur: 0.16, gain: 0.25 }); this._tone({ freq: 784, type: 'sine', dur: 0.22, gain: 0.22, delay: 0.12 }); }
  win()     { [523, 659, 784, 1046].forEach((f, i) => this._tone({ freq: f, type: 'triangle', dur: 0.2, gain: 0.22, delay: i * 0.1 })); }
  die()     { this._noise({ dur: 0.22, gain: 0.3 }); this._tone({ freq: 320, slideTo: 90, type: 'sawtooth', dur: 0.3, gain: 0.22 }); }
}
