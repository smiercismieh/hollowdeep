// =====================================================================================
// §4 AUDIO — synthesized, starts after the first click
// =====================================================================================
const Sfx = {
  ctx: null, master: null, muted: false, noise: null, last: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.muted = opt('muted');
      this.master.gain.value = this.muted ? 0 : CONFIG.audio.master * opt('volume');
      this.master.connect(this.ctx.destination);
      const n = this.ctx.sampleRate;
      const b = this.ctx.createBuffer(1, n, n); const d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.noise = b;
    } catch (err) { this.ctx = null; }
  },
  setMuted(m) { setOpt('muted', m); },
  applyGain() {
    this.muted = opt('muted');
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : CONFIG.audio.master * opt('volume'), this.ctx.currentTime, 0.02);
  },
  tone(f, f2, dur, type, vol, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  },
  hiss(dur, f, f2, q, vol, ftype = 'bandpass', delay = 0) {
    const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const fl = c.createBiquadFilter(); fl.type = ftype; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.master);
    s.start(t, Math.random() * 0.4); s.stop(t + dur + 0.05);
  },
  play(name) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (this.last[name] !== undefined && now - this.last[name] < 0.035) return;
    this.last[name] = now;
    try {
      switch (name) {
        case 'swing': this.hiss(0.11, 2200, 700, 0.9, 0.16); break;
        case 'swingHeavy': this.hiss(0.18, 1500, 300, 0.8, 0.26); this.tone(150, 60, 0.14, 'sine', 0.16); break;
        case 'hit': this.tone(230, 90, 0.08, 'square', 0.09); this.hiss(0.06, 2600, 900, 1.2, 0.22); break;
        case 'crit': this.tone(260, 80, 0.1, 'square', 0.11); this.hiss(0.08, 3200, 900, 1.2, 0.26); this.tone(1400, 2100, 0.09, 'triangle', 0.07); break;
        case 'kill': this.tone(320, 55, 0.26, 'sawtooth', 0.1); this.hiss(0.22, 900, 180, 0.6, 0.24, 'lowpass'); break;
        case 'dash': this.hiss(0.16, 500, 3200, 0.9, 0.2); break;
        case 'hurt': this.tone(190, 70, 0.24, 'sawtooth', 0.2); this.hiss(0.16, 700, 200, 0.5, 0.3, 'lowpass'); break;
        case 'shoot': this.tone(980, 380, 0.12, 'triangle', 0.07); break;
        case 'aim': this.tone(320, 640, 0.42, 'sine', 0.035); break;
        case 'windup': this.tone(105, 170, 0.32, 'sawtooth', 0.045); break;
        case 'special': this.hiss(0.3, 350, 2400, 0.7, 0.26); this.tone(95, 40, 0.32, 'sine', 0.3); break;
        case 'spawn': this.tone(190, 420, 0.32, 'sine', 0.035); break;
        case 'block': this.tone(700, 240, 0.05, 'triangle', 0.035); break;
        case 'recharge': this.tone(1250, 1600, 0.05, 'sine', 0.035); break;
        case 'ui': this.tone(620, 900, 0.06, 'triangle', 0.08); break;
        case 'clear': [523, 659, 784].forEach((f, i) => this.tone(f, f * 1.01, 0.22, 'triangle', 0.08, i * 0.09)); break;
        case 'slam': this.tone(70, 30, 0.35, 'sine', 0.35); this.hiss(0.3, 400, 80, 0.6, 0.3, 'lowpass'); break;
        case 'bruteWindup': this.tone(60, 110, 0.75, 'sawtooth', 0.06); break;
        case 'pounce': this.hiss(0.08, 3000, 1500, 1, 0.08); break;
        case 'hexCast': this.tone(500, 900, 0.25, 'sine', 0.05); this.tone(750, 1350, 0.25, 'sine', 0.03, 0.05); break;
        case 'hazard': this.hiss(0.25, 1200, 200, 0.7, 0.22); this.tone(160, 60, 0.25, 'square', 0.06); break;
        case 'summon': this.tone(220, 110, 0.8, 'triangle', 0.06); this.tone(330, 165, 0.8, 'triangle', 0.04); break;
        case 'pickup': this.tone(660, 990, 0.12, 'triangle', 0.08); this.tone(990, 1320, 0.12, 'triangle', 0.06, 0.06); break;
        case 'ember': this.tone(1500 + Math.random() * 300, 2200, 0.05, 'sine', 0.025); break;
        case 'heal': this.tone(440, 660, 0.3, 'sine', 0.07); this.tone(660, 880, 0.3, 'sine', 0.05, 0.08); break;
        case 'boonOpen': [392, 494, 587, 784].forEach((f, i) => this.tone(f, f, 0.3, 'triangle', 0.05, i * 0.06)); break;
        case 'boon': [523, 784, 1046].forEach((f, i) => this.tone(f, f * 1.01, 0.35, 'triangle', 0.07, i * 0.05)); this.hiss(0.4, 2000, 6000, 0.5, 0.06); break;
        case 'door': this.hiss(0.35, 300, 1200, 0.6, 0.15); break;
        case 'doorsOpen': this.tone(110, 82, 0.6, 'sawtooth', 0.07); this.hiss(0.5, 200, 600, 0.5, 0.15, 'lowpass'); break;
        case 'chain': this.hiss(0.12, 5000, 2500, 2, 0.12); this.tone(1800, 600, 0.08, 'square', 0.04); break;
        case 'flare': this.hiss(0.22, 1800, 350, 0.8, 0.16); this.tone(210, 80, 0.2, 'sawtooth', 0.05); break;
        case 'nova': this.hiss(0.3, 4000, 1500, 1.5, 0.12); this.tone(1200, 800, 0.25, 'sine', 0.05); break;
        case 'hammer': this.hiss(0.3, 900, 200, 0.7, 0.32); this.tone(110, 45, 0.3, 'sine', 0.3); break;
        case 'charge': this.hiss(0.6, 200, 900, 0.5, 0.25); this.tone(70, 110, 0.6, 'sawtooth', 0.08); break;
        case 'wallHit': this.tone(60, 25, 0.6, 'sine', 0.45); this.hiss(0.5, 700, 90, 0.5, 0.4, 'lowpass'); break;
        case 'leap': this.hiss(0.5, 300, 2000, 0.6, 0.18); break;
        case 'land': this.tone(55, 22, 0.7, 'sine', 0.5); this.hiss(0.6, 600, 70, 0.5, 0.42, 'lowpass'); break;
        case 'burst': this.tone(420, 160, 0.3, 'square', 0.07); this.hiss(0.25, 2500, 600, 0.8, 0.15); break;
        case 'bossGrowl': this.tone(65, 50, 0.6, 'sawtooth', 0.12); this.tone(98, 70, 0.6, 'sawtooth', 0.06); break;
        case 'bossRoar': this.tone(80, 40, 1.4, 'sawtooth', 0.22); this.tone(120, 60, 1.4, 'sawtooth', 0.12); this.hiss(1.2, 400, 120, 0.4, 0.22, 'lowpass'); break;
        case 'victory': [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.6, 'triangle', 0.08, i * 0.12)); break;
        case 'beam': this.hiss(1.4, 280, 900, 0.6, 0.2); this.tone(70, 95, 1.4, 'sawtooth', 0.07); break;
        case 'boom': this.tone(95, 32, 0.42, 'sine', 0.3); this.hiss(0.35, 1300, 160, 0.7, 0.28, 'lowpass'); break;
        case 'lob': this.hiss(0.22, 500, 1800, 0.8, 0.12); this.tone(240, 420, 0.18, 'triangle', 0.04); break;
        case 'clang': this.tone(1300, 900, 0.12, 'square', 0.05); this.tone(2600, 1900, 0.1, 'triangle', 0.04); this.hiss(0.08, 4200, 2600, 1.5, 0.08); break;
        case 'guardBreak': this.tone(300, 90, 0.35, 'sawtooth', 0.12); this.hiss(0.3, 2500, 400, 0.8, 0.2); break;
        case 'bowShot': this.hiss(0.08, 3500, 1500, 1.2, 0.12); this.tone(700, 300, 0.07, 'triangle', 0.05); break;
        case 'bowCharged': this.hiss(0.14, 4200, 1200, 1.2, 0.2); this.tone(500, 150, 0.15, 'square', 0.07); break;
        case 'bowReady': this.tone(1400, 1800, 0.08, 'sine', 0.05); break;
        case 'bowFan': this.hiss(0.12, 3000, 1000, 1, 0.18); this.tone(600, 250, 0.1, 'triangle', 0.06); break;
        case 'staffBolt': this.tone(1100, 520, 0.07, 'sine', 0.04); this.hiss(0.05, 5200, 2600, 1.6, 0.05); break;
        case 'runeCast': this.tone(380, 760, 0.22, 'sine', 0.06); this.tone(570, 1140, 0.22, 'sine', 0.035, 0.04); break;
        case 'runeBlast': this.tone(140, 50, 0.3, 'sine', 0.24); this.hiss(0.26, 2200, 400, 0.8, 0.2); break;
        case 'buy': [660, 880, 1320].forEach((f, i) => this.tone(f, f, 0.18, 'triangle', 0.07, i * 0.05)); break;
        case 'revive': [330, 440, 660, 880].forEach((f, i) => this.tone(f, f * 1.01, 0.4, 'sine', 0.08, i * 0.07)); this.hiss(0.6, 800, 4000, 0.5, 0.1); break;
        case 'death': this.tone(220, 38, 1.1, 'sawtooth', 0.18); this.hiss(0.9, 600, 80, 0.5, 0.25, 'lowpass'); break;
      }
    } catch (err) { /* audio must never break the game */ }
  },
};

