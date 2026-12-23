/**
 * Opt-in procedural Web Audio "Glass Resonance" engine.
 * Never auto-plays: AudioContext is created strictly after an explicit user toggle.
 */
class GlassAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastPlayedAt = 0;

  isEnabled(): boolean {
    return this.enabled;
  }

  toggle(): boolean {
    if (!this.enabled) {
      if (typeof window === 'undefined') return false;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.enabled = true;
      this.playTone(523.25, 0.24, 0.045); // Gentle C5 confirmation chime
      return true;
    }

    this.enabled = false;
    return false;
  }

  playLensChime(frequencyHz: number): void {
    if (!this.enabled || !this.ctx || document.hidden) return;
    const now = performance.now();
    if (now - this.lastPlayedAt < 260) return;
    this.lastPlayedAt = now;
    this.playTone(frequencyHz, 0.32, 0.038);
  }

  playTick(): void {
    if (!this.enabled || !this.ctx || document.hidden) return;
    this.playTone(880, 0.08, 0.02);
  }

  private playTone(freq: number, durationSec: number, peakGain: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const oscFundamental = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const harmonicGain = this.ctx.createGain();

    oscFundamental.type = 'sine';
    oscFundamental.frequency.setValueAtTime(freq, now);

    // Subtle glass-like crystalline overtone
    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.setValueAtTime(freq * 2.003, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    harmonicGain.gain.setValueAtTime(0.0001, now);
    harmonicGain.gain.exponentialRampToValueAtTime(peakGain * 0.22, now + 0.012);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.65);

    oscFundamental.connect(gain);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.ctx.destination);

    oscFundamental.start(now);
    oscHarmonic.start(now);
    oscFundamental.stop(now + durationSec + 0.02);
    oscHarmonic.stop(now + durationSec + 0.02);
  }
}

export const glassAudio = new GlassAudioEngine();
