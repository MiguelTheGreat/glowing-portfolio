/**
 * Opt-in Layered Anime Soundscape:
 * - Procedural rain ambience (intensifies dynamically on the bridge downpour)
 * - Rhythmic boot footsteps synced to the Noir Wanderer's real stride phase
 * - Subtle brass lantern clink & warm sunrise pentatonic swells
 * Strictly silent until the user explicitly toggles Sound On.
 */
class AnimeSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private lastChimeAt = 0;

  isEnabled(): boolean {
    return this.enabled;
  }

  toggle(): boolean {
    if (!this.enabled) {
      if (typeof window === 'undefined') return false;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.setupRainLoop(this.ctx);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.enabled = true;
      this.playActChime(329.63);
      return true;
    }

    this.enabled = false;
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    }
    return false;
  }

  private setupRainLoop(ctx: AudioContext): void {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.018) * 0.45;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.rainFilter = filter;
    this.rainGain = gain;
  }

  public setRainLevel(intensity: number): void {
    if (!this.enabled || !this.ctx || !this.rainGain || !this.rainFilter || document.hidden) return;
    const clamped = Math.max(0, Math.min(1, intensity));
    const targetGain = 0.002 + clamped * 0.045;
    this.rainGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.15);
    this.rainFilter.frequency.setTargetAtTime(850 + clamped * 1100, this.ctx.currentTime, 0.2);
  }

  public playFootstep(isWet: boolean): void {
    if (!this.enabled || !this.ctx || document.hidden) return;
    const now = this.ctx.currentTime;

    // Low boot heel thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isWet ? 125 : 98, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);

    // Subtle brass hip-lantern clink on every few steps
    if (Math.random() < 0.35) {
      const clink = this.ctx.createOscillator();
      const clinkGain = this.ctx.createGain();
      clink.type = 'sine';
      clink.frequency.setValueAtTime(2480 + Math.random() * 240, now);
      clinkGain.gain.setValueAtTime(0.0001, now);
      clinkGain.gain.exponentialRampToValueAtTime(0.005, now + 0.005);
      clinkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      clink.connect(clinkGain);
      clinkGain.connect(this.ctx.destination);
      clink.start(now);
      clink.stop(now + 0.07);
    }
  }

  public playActChime(freq: number): void {
    if (!this.enabled || !this.ctx || document.hidden) return;
    const nowMs = performance.now();
    if (nowMs - this.lastChimeAt < 400) return;
    this.lastChimeAt = nowMs;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.028, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.9);
  }

  public playTick(): void {
    if (!this.enabled || !this.ctx || document.hidden) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.016, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}

export const glassAudio = new AnimeSoundscapeEngine();
