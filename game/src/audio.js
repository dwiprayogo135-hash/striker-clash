// Striker Clash — tiny WebAudio bleeps: kick thump, keeper save, goal jingle, whistle.
"use strict";
const Sound = {
  ctx: null,
  beep(freq, dur, type, vol, delay) {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const t0 = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.type = type || "square"; osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol || 0.05, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(t0); osc.stop(t0 + dur);
    } catch (e) { /* audio is decoration; the game runs silent if blocked */ }
  },
  kick() { this.beep(180, 0.07, "square", 0.07); },
  pass() { this.beep(300, 0.06, "square", 0.05); },
  save() { this.beep(240, 0.08, "square", 0.06); },
  whistle(times) { for (let i = 0; i < (times || 1); i++) this.beep(2100, 0.14, "sawtooth", 0.03, i * 0.2); },
  goalJingle() {
    this.beep(523, 0.12, "square", 0.07);
    this.beep(659, 0.12, "square", 0.07, 0.11);
    this.beep(784, 0.28, "square", 0.07, 0.22);
  },
};
