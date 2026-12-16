import { resolveAudioSrc, type AudioSlotKey } from './assetStore';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private tryPlayCustomAudio(slot: AudioSlotKey): boolean {
    if (this.muted) return true;
    const src = resolveAudioSrc(slot);
    if (!src) return false;
    try {
      const audio = new Audio(src);
      audio.volume = 0.75;
      void audio.play();
      return true;
    } catch {
      return false;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playDrawStart() {
    this.playTone(440, 0.07, 'sine', 0.04, 0, 560);
  }

  public playCorrectCast(comboCount: number) {
    if (this.tryPlayCustomAudio('sfx_correct')) return;
    const scale = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33];
    const idx = Math.min(scale.length - 1, Math.max(0, comboCount));
    this.playTone(scale[idx], 0.22, 'triangle', 0.12);
    if (comboCount >= 2) {
      this.playTone(scale[Math.min(scale.length - 1, idx + 1)], 0.28, 'sine', 0.1, 0.05);
    }
    if (comboCount >= 3) {
      this.playTone(783.99, 0.35, 'triangle', 0.11, 0.1);
    }
  }

  public playNoTargetCast() {
    this.playTone(330, 0.12, 'sine', 0.05, 0, 290);
  }

  public playWrongGesture() {
    if (this.tryPlayCustomAudio('sfx_wrong')) return;
    this.playTone(170, 0.14, 'sawtooth', 0.05, 0, 125);
  }

  public playDrumHit() {
    if (this.tryPlayCustomAudio('sfx_drumHit')) return;
    this.playTone(115, 0.35, 'sine', 0.22, 0, 48);
    this.playTone(82, 0.28, 'triangle', 0.14, 0.02, 42);
  }

  public playFeverReady() {
    this.playTone(523.25, 0.18, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.22, 'triangle', 0.11, 0.07);
    this.playTone(783.99, 0.32, 'sine', 0.12, 0.14);
  }

  public playItemActivate() {
    if (this.tryPlayCustomAudio('sfx_item')) return;
    this.playTone(392, 0.15, 'triangle', 0.12, 0);
    this.playTone(587.33, 0.32, 'sine', 0.14, 0.06);
  }

  public playBossTelegraph() {
    if (this.tryPlayCustomAudio('sfx_telegraph')) return;
    this.playTone(150, 0.3, 'sawtooth', 0.09, 0, 195);
    this.playTone(146, 0.3, 'triangle', 0.1, 0.22, 210);
  }

  public playInterruptSuccess() {
    this.playTone(440, 0.15, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.22, 'triangle', 0.14, 0.06);
    this.playTone(880, 0.34, 'sine', 0.14, 0.12);
  }

  public playTileRotate() {
    this.playTone(480, 0.08, 'sine', 0.06, 0, 620);
  }

  public playTutorialCue() {
    this.playTone(523.25, 0.16, 'sine', 0.065, 0);
    this.playTone(659.25, 0.24, 'sine', 0.07, 0.08);
  }

  public playVictory() {
    if (this.tryPlayCustomAudio('sfx_victory')) return;
    const notes = [293.66, 392.0, 440.0, 587.33];
    notes.forEach((n, i) => this.playTone(n, 0.32, 'triangle', 0.12, i * 0.09));
  }

  public playDefeat() {
    if (this.tryPlayCustomAudio('sfx_defeat')) return;
    const notes = [293.66, 261.63, 220.0, 174.61];
    notes.forEach((n, i) => this.playTone(n, 0.35, 'sine', 0.11, i * 0.12));
  }
}

export const audioManager = new AudioEngine();
