// Tiny WebAudio synthesiser — every sound is generated in code, no assets.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  ensure() {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch (err) {
      return null;
    }
  }

  tone(freq, dur, opts = {}) {
    const ctx = this.ensure();
    if (!ctx) return;
    const {
      type = 'sine',
      gain = 0.15,
      delay = 0,
      slideTo = null,
      attack = 0.008,
      release = null,
    } = opts;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (release || dur));
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, opts = {}) {
    const ctx = this.ensure();
    if (!ctx) return;
    const { gain = 0.06, delay = 0, freq = 1800, q = 0.8 } = opts;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 1337;
    for (let i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 1073741823.5 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = freq;
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.master);
    src.start(t0);
  }

  click() {
    this.tone(520, 0.055, { type: 'triangle', gain: 0.12, slideTo: 340 });
    this.noise(0.035, { gain: 0.025, freq: 2400 });
  }

  digit() {
    this.tone(660, 0.07, { type: 'square', gain: 0.055, slideTo: 620 });
    this.tone(1320, 0.04, { type: 'sine', gain: 0.035, delay: 0.01 });
  }

  dial() {
    this.tone(300, 0.09, { type: 'triangle', gain: 0.11, slideTo: 420 });
    this.noise(0.05, { gain: 0.035, freq: 1200 });
  }

  error() {
    this.tone(170, 0.22, { type: 'sawtooth', gain: 0.085, slideTo: 105 });
    this.tone(128, 0.28, { type: 'square', gain: 0.04, delay: 0.05, slideTo: 90 });
  }

  unlock() {
    this.tone(523.25, 0.16, { type: 'triangle', gain: 0.11 });
    this.tone(783.99, 0.2, { type: 'triangle', gain: 0.1, delay: 0.1 });
    this.noise(0.18, { gain: 0.045, freq: 900, delay: 0.02 });
    this.tone(92, 0.3, { type: 'sine', gain: 0.13, slideTo: 60, delay: 0.03 });
  }

  celebrate() {
    const notes = [659.25, 830.61, 987.77, 1318.51];
    notes.forEach((f, i) => {
      this.tone(f, 0.3, { type: 'triangle', gain: 0.095, delay: i * 0.075 });
      this.tone(f * 2, 0.2, { type: 'sine', gain: 0.03, delay: i * 0.075 + 0.015 });
    });
    this.noise(0.28, { gain: 0.03, freq: 3600, delay: 0.04 });
    this.tone(92, 0.32, { type: 'sine', gain: 0.11, slideTo: 62, delay: 0.02 });
  }

  door() {
    const ctx = this.ensure();
    if (!ctx) return;
    this.noise(1.15, { gain: 0.05, freq: 320, q: 0.5 });
    this.tone(68, 1.0, { type: 'sawtooth', gain: 0.05, slideTo: 46 });
    this.tone(392, 1.2, { type: 'sine', gain: 0.03, slideTo: 783.99, delay: 0.35 });
  }

  success() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.tone(f, 0.42, { type: 'triangle', gain: 0.105, delay: i * 0.105 });
      this.tone(f / 2, 0.36, { type: 'sine', gain: 0.05, delay: i * 0.105 });
    });
    this.noise(0.5, { gain: 0.02, freq: 5200, delay: 0.1 });
  }

  start() {
    this.tone(261.63, 0.28, { type: 'triangle', gain: 0.1 });
    this.tone(392, 0.32, { type: 'triangle', gain: 0.09, delay: 0.09 });
    this.tone(523.25, 0.5, { type: 'sine', gain: 0.08, delay: 0.18 });
  }

  play(name) {
    if (typeof this[name] === 'function') this[name]();
  }
}
