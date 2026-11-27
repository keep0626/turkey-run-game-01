// Synthesised sound for Gobble Getaway. Every sound is built with the
// Web Audio API at run time; the game ships no audio files at all.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.alarmTimer = 0;
  }

  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + dur);
  }

  gobble() {
    if (!this.ctx || this.muted) return;
    [520, 430, 380, 460].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.09, 'square', 0.07, f * 0.7), i * 85);
    });
  }

  jump() { this.tone(280, 0.16, 'sine', 0.12, 620); }
  pickup() { this.tone(880, 0.1, 'triangle', 0.12); setTimeout(() => this.tone(1320, 0.14, 'triangle', 0.1), 70); }
  golden() { [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => this.tone(f, 0.12, 'triangle', 0.1), i * 60)); }
  hurt() { this.tone(220, 0.3, 'sawtooth', 0.14, 70); }
  hide() { this.tone(500, 0.2, 'sine', 0.08, 900); }
  click() { this.tone(700, 0.06, 'square', 0.06); }
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.12), i * 130)); }
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'sawtooth', 0.08), i * 160)); }

  // A short two-note alarm while the farmer is closing in.
  alarm(dt) {
    this.alarmTimer -= dt;
    if (this.alarmTimer <= 0) {
      this.alarmTimer = 0.55;
      this.tone(740, 0.1, 'square', 0.05);
      setTimeout(() => this.tone(560, 0.1, 'square', 0.05), 120);
    }
  }
}
