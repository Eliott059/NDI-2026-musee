/**
 * Procedural Web Audio API synthesizer + Web Speech API audioguide.
 * Zero external audio files needed — instant feedback & 100% browser-native.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    slideTo?: number,
    delay = 0
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public paddleHit() {
    this.playTone(320, 0.08, 'triangle', 0.14, 480);
  }

  public wallHit() {
    this.playTone(210, 0.05, 'sine', 0.08, 170);
  }

  public brickHit(combo = 1, destroyed = true) {
    const base = 360 + Math.min(combo, 12) * 45;
    if (destroyed) {
      this.playTone(base, 0.11, 'square', 0.09, base * 1.35);
      this.playTone(base * 1.5, 0.09, 'triangle', 0.07, base * 1.9, 0.03);
    } else {
      this.playTone(base * 0.75, 0.07, 'sawtooth', 0.07, base * 0.6);
    }
  }

  public domSmash(combo = 1) {
    const base = 180 + Math.min(combo, 10) * 30;
    this.playTone(base, 0.16, 'sawtooth', 0.12, 70);
    this.playTone(base * 2.1, 0.12, 'square', 0.08, base * 2.8, 0.02);
  }

  public powerup() {
    this.playTone(523, 0.09, 'triangle', 0.12);
    this.playTone(659, 0.09, 'triangle', 0.12, undefined, 0.07);
    this.playTone(784, 0.14, 'triangle', 0.14, undefined, 0.14);
  }

  public loseLife() {
    this.playTone(280, 0.18, 'sawtooth', 0.11, 140);
    this.playTone(170, 0.28, 'sawtooth', 0.11, 80, 0.14);
  }

  public victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'triangle', 0.13, undefined, i * 0.09);
    });
  }

  public repair() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      this.playTone(n, 0.16, 'sine', 0.11, undefined, i * 0.06);
    });
  }

  public step() {
    this.playTone(110 + Math.random() * 25, 0.03, 'sine', 0.035, 80);
  }

  public click() {
    this.playTone(460, 0.05, 'triangle', 0.08, 560);
  }

  public speak(text: string): boolean {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'fr-FR';
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
    return true;
  }

  public stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const sound = new SoundEngine();
