// Lightweight Web Audio API arcade sound synthesizer (zero external audio files)

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Fail silently if browser blocks audio
    }
  }

  playSelect() {
    this.tone(520, 0.07, 'square', 0.04, 0, 680);
  }

  playConfirm() {
    this.tone(440, 0.08, 'triangle', 0.07, 0);
    this.tone(660, 0.12, 'triangle', 0.07, 0.06);
  }

  playGuard() {
    this.tone(240, 0.11, 'sine', 0.08, 0, 190);
    this.tone(360, 0.08, 'triangle', 0.05, 0.04);
  }

  playHit() {
    this.tone(160, 0.14, 'sawtooth', 0.09, 0, 55);
  }

  playSweep() {
    this.tone(310, 0.12, 'triangle', 0.08, 0, 580);
    this.tone(580, 0.14, 'sine', 0.06, 0.09, 760);
  }

  playSubmission() {
    this.tone(220, 0.14, 'sawtooth', 0.07, 0, 330);
    this.tone(330, 0.16, 'sawtooth', 0.07, 0.1, 495);
    this.tone(495, 0.22, 'triangle', 0.08, 0.22, 660);
  }

  playVictory() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      this.tone(n, 0.22, 'triangle', 0.08, idx * 0.09);
    });
  }

  playDefeat() {
    this.tone(280, 0.22, 'sawtooth', 0.06, 0, 210);
    this.tone(190, 0.32, 'sawtooth', 0.06, 0.18, 110);
  }
}

export const soundFx = new SoundEngine();
