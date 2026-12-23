/**
 * Opt-in procedural Web Audio "Lantern & Rain" harmonic soundscape.
 * Stays completely silent until the visitor explicitly clicks Sound On.
 */
class LanternAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastPlayedAt = 0;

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
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.enabled = true;
      this.playWarmChord(293.66); // Soft D4 pentatonic welcome
      return true;
    }

    this.enabled = false;
    return false;
  }

  playActChime(frequencyHz: number): void {
    if (!this.enabled || !this.ctx || document.hidden) return;
    const now = performance.now();
    if (now - this.lastPlayedAt < 420) return;
    this.lastPlayedAt = now;
    this.playWarmChord(frequencyHz);
  }

  playTick(): void {
    if (!this.enabled || !this.ctx || document.hidden) return;
    this.playNote(587.33, 0.14, 0.018);
  }

  private playWarmChord(rootHz: number): void {
    // Gentle Ghibli-like pentatonic fifth bloom
    this.playNote(rootHz, 0.9, 0.032);
    window.setTimeout(() => {
      if (this.enabled) this.playNote(rootHz * 1.498, 0.75, 0.02);
    }, 95);
  }

  private playNote(freq: number, durationSec: number, peakGain: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(peakGain * 0.18, now + 0.03);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.6);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.05);
    overtone.stop(now + durationSec + 0.05);
  }
}

export const glassAudio = new LanternAudioEngine();
