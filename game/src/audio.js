// audio.js — procedural WebAudio: splashes, reel clicks, chimes and a soft water ambience.
export class SoundEngine {
  constructor() { this.ctx = null; this.muted = false; this.ambientNodes = null; }
  ensure() {
    if (this.ctx || typeof window === 'undefined' || !window.AudioContext) return;
    this.ctx = new window.AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }
  toggleMute() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : 0.5; return this.muted; }
  tone(freq, dur = 0.15, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  noise(dur = 0.3, vol = 0.25, lowpass = 900, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpass;
    const gain = this.ctx.createGain(); gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }
  click() { this.tone(660, 0.06, 'triangle', 0.12); }
  castWhoosh() { this.noise(0.35, 0.18, 1600); this.tone(300, 0.3, 'sine', 0.05, 720); }
  splash(big = false) { this.noise(big ? 0.55 : 0.3, big ? 0.4 : 0.22, 700); this.tone(180, 0.25, 'sine', 0.12, 70); }
  bitePlip() { this.tone(880, 0.09, 'sine', 0.2, 520); this.tone(1174, 0.12, 'sine', 0.16, 700, 0.09); }
  reelClick() { this.tone(1400 + Math.random() * 300, 0.03, 'square', 0.04); }
  lineStrain() { this.tone(220, 0.18, 'sawtooth', 0.05, 340); }
  snap() { this.noise(0.12, 0.35, 3000); this.tone(1200, 0.2, 'square', 0.1, 200); }
  catchFanfare(rarity) {
    const base = rarity === 'legendary' ? 523 : rarity === 'epic' ? 466 : 392;
    [0, 4, 7, 12].forEach((semi, i) => this.tone(base * Math.pow(2, semi / 12), 0.35, 'triangle', 0.2, null, i * 0.11));
    if (rarity === 'legendary' || rarity === 'epic') this.tone(base * 2, 0.7, 'sine', 0.18, null, 0.5);
  }
  buyChime() { this.tone(988, 0.12, 'triangle', 0.18); this.tone(1319, 0.2, 'triangle', 0.18, null, 0.1); }
  questChime() { [659, 784, 988].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.16, null, i * 0.1)); }
  gullCry() { this.tone(1250, 0.22, 'sine', 0.05, 830); this.tone(1180, 0.18, 'sine', 0.04, 790, 0.26); }
  startAmbience() {
    if (!this.ctx || this.ambientNodes) return;
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = last * 0.98 + (Math.random() * 2 - 1) * 0.02; data[i] = last * 3; }
    const src = this.ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    const gain = this.ctx.createGain(); gain.gain.value = 0.12;
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.13;
    const lfoGain = this.ctx.createGain(); lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(); lfo.start();
    this.ambientNodes = { src, lfo, gain };
  }
}
