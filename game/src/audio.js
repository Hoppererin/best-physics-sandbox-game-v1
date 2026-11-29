// TOPPLEWORKS — all sound is synthesized with WebAudio: no audio files, no network.
// The context is created lazily on the first user gesture; every call is guarded so
// a suspended or missing context can never break the game.

function toppleCreateSound() {
  const sound = {
    ctx: null,
    enabled: true,
    master: null,
    noiseBuf: null,

    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
        const len = this.ctx.sampleRate * 0.5;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      } catch (e) {
        this.ctx = null;
      }
      return this.ctx;
    },

    tone(freq, dur, type, vol, slideTo) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      try {
        const t0 = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
        g.gain.setValueAtTime(vol || 0.2, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      } catch (e) { /* sound must never break play */ }
    },

    noise(dur, vol, filterFreq) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.noiseBuf) return;
      try {
        const t0 = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = filterFreq || 800;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol || 0.3, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        src.connect(filter);
        filter.connect(g);
        g.connect(this.master);
        src.start(t0);
        src.stop(t0 + dur + 0.02);
      } catch (e) { /* sound must never break play */ }
    },

    click() { this.tone(660, 0.06, 'square', 0.08); },
    stretch() { this.tone(180, 0.12, 'sine', 0.1, 320); },
    release() { this.noise(0.18, 0.25, 2400); this.tone(220, 0.1, 'triangle', 0.12, 90); },
    thud(strength) {
      const v = Math.min(0.5, 0.08 + strength * 0.03);
      this.noise(0.12, v, 500);
      this.tone(90, 0.12, 'sine', v, 45);
    },
    pop() { this.tone(520, 0.09, 'sine', 0.22, 980); this.noise(0.08, 0.15, 3000); },
    boom() {
      this.noise(0.7, 0.6, 300);
      this.tone(70, 0.6, 'sine', 0.5, 28);
      this.tone(140, 0.25, 'square', 0.12, 40);
    },
    star() { this.tone(880, 0.12, 'sine', 0.16); this.tone(1318, 0.18, 'sine', 0.14); },
    win() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((f, i) => {
        setTimeout(() => this.tone(f, 0.35, 'triangle', 0.2), i * 110);
      });
    },
    lose() {
      const notes = [392, 330, 262, 196];
      notes.forEach((f, i) => {
        setTimeout(() => this.tone(f, 0.3, 'sawtooth', 0.08), i * 140);
      });
    },
  };
  return sound;
}
