// Lightweight Web Audio API festive synthesizer — muted by default until user enables music/SFX.

class FestiveAudioEngine {
  private ctx: AudioContext | null = null;
  private isEnabled = false;
  private loopTimer: number | null = null;
  private noteIndex = 0;

  // Cheerful music-box holiday melody (frequencies in Hz)
  private readonly melody: Array<{ freq: number; dur: number }> = [
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 659.25, dur: 0.45 }, // E5
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 659.25, dur: 0.45 }, // E5
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 783.99, dur: 0.25 }, // G5
    { freq: 523.25, dur: 0.35 }, // C5
    { freq: 587.33, dur: 0.20 }, // D5
    { freq: 659.25, dur: 0.65 }, // E5
    { freq: 698.46, dur: 0.25 }, // F5
    { freq: 698.46, dur: 0.25 }, // F5
    { freq: 698.46, dur: 0.35 }, // F5
    { freq: 698.46, dur: 0.20 }, // F5
    { freq: 698.46, dur: 0.25 }, // F5
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 659.25, dur: 0.20 }, // E5
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 587.33, dur: 0.25 }, // D5
    { freq: 587.33, dur: 0.25 }, // D5
    { freq: 659.25, dur: 0.25 }, // E5
    { freq: 587.33, dur: 0.40 }, // D5
    { freq: 783.99, dur: 0.55 }, // G5
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean): boolean {
    this.isEnabled = enabled;
    if (enabled) {
      this.ensureContext();
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
    return this.isEnabled;
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.05,
    slideToFreq?: number
  ) {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private startMusicLoop() {
    if (this.loopTimer !== null) return;
    const scheduleNext = () => {
      if (!this.isEnabled) return;
      const step = this.melody[this.noteIndex % this.melody.length];
      this.playTone(step.freq, step.dur * 0.9, 'sine', 0.032);
      this.noteIndex = (this.noteIndex + 1) % this.melody.length;
      this.loopTimer = window.setTimeout(scheduleNext, step.dur * 1000);
    };
    scheduleNext();
  }

  private stopMusicLoop() {
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private songTimer: number | null = null;
  private activeSongId: string | null = null;

  public playSong(
    notes: Array<{ freq: number; dur: number }>,
    songId: string,
    onEnded?: () => void
  ) {
    this.stopSong();
    const ctx = this.ensureContext();
    if (!ctx || notes.length === 0) return;

    this.activeSongId = songId;
    let idx = 0;

    const playNext = () => {
      if (this.activeSongId !== songId) return;
      if (idx >= notes.length) {
        idx = 0;
      }
      const step = notes[idx++];
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(step.freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.065, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + step.dur * 0.92);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + step.dur + 0.03);

      if (idx === notes.length && onEnded) {
        onEnded();
      }
      this.songTimer = window.setTimeout(playNext, step.dur * 1000);
    };

    playNext();
  }

  public stopSong() {
    this.activeSongId = null;
    if (this.songTimer !== null) {
      window.clearTimeout(this.songTimer);
      this.songTimer = null;
    }
  }

  public playJump() {
    this.playTone(340, 0.14, 'triangle', 0.06, 620);
  }

  public playCoin() {
    this.playTone(880, 0.09, 'sine', 0.06, 1320);
  }

  public playStar() {
    this.playTone(784, 0.11, 'triangle', 0.07, 1175);
  }

  public playPowerUp() {
    if (!this.isEnabled) return;
    this.playTone(523.25, 0.1, 'triangle', 0.06);
    window.setTimeout(() => this.playTone(659.25, 0.1, 'triangle', 0.06), 70);
    window.setTimeout(() => this.playTone(783.99, 0.16, 'triangle', 0.07), 140);
  }

  public playHit() {
    this.playTone(220, 0.22, 'sawtooth', 0.045, 110);
  }

  public playGiftOpen() {
    if (!this.isEnabled) return;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      window.setTimeout(() => this.playTone(f, 0.28, 'sine', 0.055), idx * 75);
    });
  }
}

export const festiveAudio = new FestiveAudioEngine();
