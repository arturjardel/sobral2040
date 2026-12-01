class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
    const audio = this.getCtx();
    if (!audio) return;
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  meetingStart() {
    this.tone(540, 0.14, 'triangle', 0.1, 0);
    this.tone(420, 0.18, 'triangle', 0.1, 0.15);
    this.tone(540, 0.24, 'triangle', 0.11, 0.34);
  }

  tick() {
    this.tone(760, 0.05, 'sine', 0.05, 0);
  }

  timeUp() {
    this.tone(480, 0.15, 'triangle', 0.12, 0);
    this.tone(480, 0.15, 'triangle', 0.12, 0.2);
    this.tone(680, 0.3, 'triangle', 0.13, 0.4);
  }

  veto() {
    this.tone(160, 0.32, 'sawtooth', 0.14, 0);
    this.tone(125, 0.45, 'sawtooth', 0.15, 0.24);
  }

  positive() {
    this.tone(440, 0.16, 'sine', 0.09, 0);
    this.tone(554.37, 0.18, 'sine', 0.09, 0.11);
    this.tone(659.25, 0.28, 'sine', 0.1, 0.22);
  }

  negative() {
    this.tone(290, 0.2, 'triangle', 0.1, 0);
    this.tone(220, 0.32, 'triangle', 0.11, 0.16);
  }
}

export const soundEngine = new SoundEngine();
