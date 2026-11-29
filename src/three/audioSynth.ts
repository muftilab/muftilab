// Procedural Web Audio API synthesizer + Adaptive Interactive Music Engine

export type MusicMood = 'ambient' | 'explore' | 'mission';

interface MoodConfig {
  stepMs: number;
  bassNotes: number[];
  padChords: number[][];
  arpNotes: number[];
  arpWave: OscillatorType;
  filterCutoff: number;
}

const MOOD_CONFIGS: Record<MusicMood, MoodConfig> = {
  ambient: {
    stepMs: 340,
    bassNotes: [130.81, 110.0, 87.31, 98.0], // C3, A2, F2, G2
    padChords: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
    ],
    arpNotes: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 493.88],
    arpWave: 'sine',
    filterCutoff: 1500,
  },
  explore: {
    stepMs: 285,
    bassNotes: [146.83, 110.0, 130.81, 98.0], // D3, A2, C3, G2
    padChords: [
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [261.63, 329.63, 392.0, 440.0], // C6
      [196.0, 246.94, 293.66, 349.23], // G7
    ],
    arpNotes: [587.33, 698.46, 880.0, 783.99, 659.25, 523.25, 659.25, 783.99],
    arpWave: 'triangle',
    filterCutoff: 1950,
  },
  mission: {
    stepMs: 245,
    bassNotes: [164.81, 130.81, 146.83, 123.47], // E3, C3, D3, B2
    padChords: [
      [329.63, 392.0, 493.88, 587.33], // Em7
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [293.66, 369.99, 440.0, 523.25], // D7
      [246.94, 293.66, 369.99, 440.0], // Bm7
    ],
    arpNotes: [659.25, 783.99, 987.77, 783.99, 880.0, 659.25, 587.33, 739.99],
    arpWave: 'triangle',
    filterCutoff: 2300,
  },
};

class AudioSynth {
  private ctx: AudioContext | null = null;
  private muted = false; // Master SFX mute
  private musicEnabled = true;
  private musicPlaying = false;
  private musicMood: MusicMood = 'ambient';

  private musicMasterGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private schedulerTimer: number | null = null;
  private stepIndex = 0;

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
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureMusicBus(ctx: AudioContext): { gain: GainNode; filter: BiquadFilterNode } {
    if (!this.musicMasterGain || !this.musicFilter) {
      this.musicFilter = ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = MOOD_CONFIGS[this.musicMood].filterCutoff;
      this.musicFilter.Q.value = 0.8;

      this.musicMasterGain = ctx.createGain();
      this.musicMasterGain.gain.value = 0.0001;

      this.musicFilter.connect(this.musicMasterGain);
      this.musicMasterGain.connect(ctx.destination);
    }
    return { gain: this.musicMasterGain, filter: this.musicFilter };
  }

  public startMusicIfEnabled() {
    if (!this.musicEnabled || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const { gain } = this.ensureMusicBus(ctx);
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0.16, ctx.currentTime, 0.35);

    if (!this.musicPlaying) {
      this.musicPlaying = true;
      this.scheduleNextBeat();
    }
  }

  private stopMusicLoop(fadeSec = 0.25) {
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.musicPlaying = false;
    if (this.ctx && this.musicMasterGain) {
      this.musicMasterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicMasterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, fadeSec);
    }
  }

  private scheduleNextBeat = () => {
    if (!this.musicPlaying || !this.musicEnabled || this.muted) return;
    const ctx = this.ctx;
    if (!ctx) return;

    const cfg = MOOD_CONFIGS[this.musicMood];
    const { filter } = this.ensureMusicBus(ctx);
    filter.frequency.setTargetAtTime(cfg.filterCutoff, ctx.currentTime, 0.25);

    const now = ctx.currentTime;
    const step = this.stepIndex;
    const barIdx = Math.floor(step / 8) % cfg.padChords.length;
    const beatInBar = step % 8;

    // 1. Warm atmospheric pad on downbeat of every 8-step bar
    if (beatInBar === 0) {
      const chord = cfg.padChords[barIdx];
      const padDuration = (cfg.stepMs * 8) / 1000;
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.045, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.0008, now + padDuration);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        osc.stop(now + padDuration + 0.05);
      });
    }

    // 2. Soft rhythmic sub-bass pulse on steps 0, 3, 4, 6
    if (beatInBar === 0 || beatInBar === 3 || beatInBar === 4 || beatInBar === 6) {
      const bassFreq = cfg.bassNotes[barIdx];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassFreq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    // 3. Crystalline interactive arpeggio melody
    if (beatInBar % 2 === 0 || this.musicMood !== 'ambient' || beatInBar === 5) {
      const noteFreq = cfg.arpNotes[beatInBar % cfg.arpNotes.length];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = cfg.arpWave;
      osc.frequency.setValueAtTime(noteFreq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    // 4. Subtle hi-hat / tick shimmer in mission & explore modes
    if (this.musicMood !== 'ambient' && beatInBar % 2 === 1) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.03);
      g.gain.setValueAtTime(0.018, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.035);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + 0.04);
    }

    this.stepIndex = (this.stepIndex + 1) % 32;
    this.schedulerTimer = window.setTimeout(this.scheduleNextBeat, cfg.stepMs);
  };

  public setMusicMood(mood: MusicMood) {
    this.musicMood = mood;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled && !this.muted) {
      this.startMusicIfEnabled();
    } else {
      this.stopMusicLoop();
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusicLoop(0.12);
    } else if (this.musicEnabled) {
      this.startMusicIfEnabled();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playSelect3D() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playDataChime(mode: 'typing' | 'audio' | 'saving') {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs =
      mode === 'typing'
        ? [523.25, 659.25]
        : mode === 'audio'
          ? [587.33, 880.0]
          : [440.0, 523.25, 659.25];
    freqs.forEach((f, idx) => {
      const now = ctx.currentTime + idx * 0.06;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }

  public playSuccess() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    });
  }

  public playError() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(160, now + 0.16);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playMissionClear() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    });
  }
}

export const audioSynth = new AudioSynth();
