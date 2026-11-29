// Generative pad + soft chime, WebAudio only. Nothing sounds until the
// player's first gesture, and the mute button silences the master gain.

export class PadAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.level = 1;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      filter.connect(this.master);
      this.master.connect(this.ctx.destination);
      const freqs = [110, 164.81, 220, 277.18];
      freqs.forEach((f, i) => {
        const o = this.ctx.createOscillator();
        o.type = i % 2 ? 'sine' : 'triangle';
        o.frequency.value = f;
        const g = this.ctx.createGain();
        g.gain.value = i === 0 ? 0.05 : 0.026;
        o.connect(g);
        g.connect(filter);
        o.start();
      });
      this.master.gain.linearRampToValueAtTime(
        0.5 * this.level,
        this.ctx.currentTime + 2,
      );
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setLevel(v) {
    // Called every frame: only schedule a new ramp when the level really
    // moved, so ramp events do not pile up on the gain node.
    if (Math.abs(v - this.level) < 0.01) return;
    this.level = v;
    if (this.master && this.ctx && !this.muted) {
      this.master.gain.linearRampToValueAtTime(
        0.5 * v,
        this.ctx.currentTime + 0.8,
      );
    }
  }

  chime() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = 740;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + 2);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.value = this.muted ? 0 : 0.5 * this.level;
    }
    return this.muted;
  }
}
