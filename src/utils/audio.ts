class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playEat(comboLevel = 1): void {
    const base = 420 + Math.min(comboLevel - 1, 4) * 55;
    this.playTone(base, base * 1.35, 0.09, 'sine', 0.12);
  }

  public playGoldenEat(): void {
    this.playTone(587.33, 659.25, 0.09, 'triangle', 0.14, 0);
    this.playTone(880, 1046.5, 0.14, 'triangle', 0.14, 0.07);
  }

  public playPowerUp(): void {
    this.playTone(392, 523.25, 0.1, 'sine', 0.12, 0);
    this.playTone(523.25, 783.99, 0.15, 'sine', 0.12, 0.08);
  }

  public playTurn(): void {
    this.playTone(220, 190, 0.025, 'triangle', 0.03);
  }

  public playClick(): void {
    this.playTone(520, 440, 0.04, 'sine', 0.06);
  }

  public playGameOver(): void {
    this.playTone(260, 140, 0.16, 'sawtooth', 0.1, 0);
    this.playTone(170, 75, 0.28, 'triangle', 0.12, 0.12);
  }

  public playTimeUp(): void {
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.12, 0);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.12, 0.14);
    this.playTone(783.99, 1046.5, 0.24, 'triangle', 0.14, 0.28);
  }
}

export const soundEngine = new SoundEngine();
