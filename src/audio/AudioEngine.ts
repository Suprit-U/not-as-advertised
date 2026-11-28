import { loadSettings, type GameSettings } from "../app/settings";

export type MusicZone = "arrival" | "pool" | "buffet" | "spa" | "penthouse" | "roof";
export type SfxCue =
  | "jump"
  | "land"
  | "death"
  | "brochureRaise"
  | "brochureLower"
  | "hazard"
  | "exit"
  | "reprint"
  | "complete"
  | "ui";

export interface MusicBed {
  bpm: number;
  root: number;
  notes: number[];
  wave: OscillatorType;
  level: number;
}

const BASE_DB = {
  master: -3,
  music: -12,
  sfx: -6,
  ui: -9,
  ambience: -18,
} as const;

/**
 * Six asset-free beds, one per zone. BPMs come straight from the GDD:
 * Arrival 92, Pool 104, Buffet 120, Spa 70, Penthouse 96, Roof 110.
 */
export const MUSIC_BEDS: Record<MusicZone, MusicBed> = {
  arrival: {
    bpm: 92,
    root: 220,
    notes: [0, 4, 7, 12, 7, 4, 2, 7],
    wave: "triangle",
    level: 0.12,
  },
  pool: {
    bpm: 104,
    root: 246.94,
    notes: [0, 7, 12, 7, 3, 10, 7, 3],
    wave: "sine",
    level: 0.11,
  },
  buffet: {
    bpm: 120,
    root: 261.63,
    notes: [0, 4, 7, 4, 12, 7, 4, 2],
    wave: "triangle",
    level: 0.1,
  },
  spa: {
    bpm: 70,
    root: 196,
    notes: [0, 3, 7, 10, 7, 3, 5, 10],
    wave: "sine",
    level: 0.1,
  },
  penthouse: {
    bpm: 96,
    root: 233.08,
    notes: [0, 5, 9, 12, 9, 5, 7, 12],
    wave: "triangle",
    level: 0.11,
  },
  roof: {
    bpm: 110,
    root: 293.66,
    notes: [0, 4, 7, 11, 7, 4, 2, 9],
    wave: "sawtooth",
    level: 0.08,
  },
};

export function dbToGain(db: number): number {
  return 10 ** (db / 20);
}

export function volumeToGain(value: number): number {
  const clamped = Math.min(100, Math.max(0, value));
  return (clamped / 100) ** 2;
}

export function musicBedForZone(zone: MusicZone): MusicBed {
  return MUSIC_BEDS[zone];
}

/**
 * Tiny WebAudio score. It is deliberately asset-free and no-ops outside a
 * browser so unit tests and SSR never need an AudioContext.
 */
export class AudioEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private music: GainNode | null = null;
  private sfx: GainNode | null = null;
  private ui: GainNode | null = null;
  private ambience: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private settings: GameSettings;
  private zone: MusicZone = "arrival";
  private paused = false;
  private disposed = false;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private duckTimer: ReturnType<typeof setTimeout> | null = null;
  private musicDuck = 1;
  private nextNoteTime = 0;
  private noteIndex = 0;

  private readonly unlockHandler = (): void => {
    this.ensureUnlocked();
  };

  constructor(settings: GameSettings = loadSettings()) {
    this.settings = { ...settings };
    if (typeof window !== "undefined") {
      window.addEventListener("pointerdown", this.unlockHandler, { passive: true });
      window.addEventListener("keydown", this.unlockHandler);
      window.addEventListener("touchstart", this.unlockHandler, { passive: true });
      window.addEventListener("gamepadconnected", this.unlockHandler);
    }
  }

  get available(): boolean {
    return this.context !== null;
  }

  get currentZone(): MusicZone {
    return this.zone;
  }

  get muted(): boolean {
    return this.settings.mute;
  }

  setMuted(muted: boolean): void {
    this.applySettings({ ...this.settings, mute: muted });
  }

  /** Called from the first real input so browsers allow audio playback. */
  ensureUnlocked(): void {
    if (this.disposed) return;
    if (!this.context) {
      const Ctor = typeof AudioContext !== "undefined" ? AudioContext : undefined;
      if (!Ctor) return;
      try {
        this.context = new Ctor();
      } catch {
        return;
      }
      this.buildGraph();
    }

    if (this.context.state === "suspended") {
      void this.context.resume();
    }
    this.applyGains();
    if (!this.paused) this.startMusic();
  }

  applySettings(settings: GameSettings): void {
    this.settings = { ...settings };
    this.applyGains();
  }

  setPaused(paused: boolean): void {
    if (this.paused === paused) return;
    this.paused = paused;
    if (paused) this.stopMusic();
    else if (this.context) this.startMusic();
  }

  setZone(zone: MusicZone): void {
    if (this.zone === zone) return;
    this.zone = zone;
    if (this.context && !this.paused) {
      this.stopMusic();
      this.startMusic();
    }
  }

  play(cue: SfxCue): void {
    if (this.disposed || !this.context || this.settings.mute) return;
    const ctx = this.context;
    const now = ctx.currentTime;

    switch (cue) {
      case "jump":
        this.playNoise(this.sfx, now, 0.07, 0.18, "bandpass", 1100);
        this.playTone(this.sfx, 430, now, 0.06, "triangle", 0.05);
        break;
      case "land":
        this.playNoise(this.sfx, now, 0.055, 0.2, "lowpass", 260);
        this.playTone(this.sfx, 92, now, 0.07, "sine", 0.12);
        break;
      case "death":
        this.playNoise(this.sfx, now, 0.35, 0.34, "highpass", 1400);
        this.playNoise(this.sfx, now + 0.03, 0.28, 0.18, "bandpass", 700);
        this.playTone(this.sfx, 68, now, 0.32, "sine", 0.3);
        this.duckMusic(200);
        break;
      case "brochureRaise":
        this.playNoise(this.ui, now, 0.09, 0.12, "bandpass", 1800);
        this.playTone(this.ui, 320, now, 0.06, "square", 0.035);
        break;
      case "brochureLower":
        this.playNoise(this.ui, now, 0.08, 0.1, "lowpass", 900);
        this.playTone(this.ui, 210, now, 0.06, "square", 0.03);
        break;
      case "hazard":
        this.playNoise(this.sfx, now, 0.12, 0.24, "highpass", 2200);
        this.playTone(this.sfx, 110, now, 0.1, "square", 0.08);
        break;
      case "exit":
        this.playTone(this.ui, 880, now, 0.18, "sine", 0.18);
        this.playTone(this.ui, 1320, now + 0.12, 0.22, "sine", 0.16);
        break;
      case "reprint":
        this.playTone(this.ui, 660, now, 0.16, "triangle", 0.12);
        this.playTone(this.ui, 990, now + 0.12, 0.2, "triangle", 0.1);
        this.duckMusic(200);
        break;
      case "complete":
        this.playTone(this.ui, 523.25, now, 0.16, "triangle", 0.14);
        this.playTone(this.ui, 659.25, now + 0.12, 0.16, "triangle", 0.13);
        this.playTone(this.ui, 783.99, now + 0.24, 0.28, "triangle", 0.12);
        break;
      case "ui":
        this.playTone(this.ui, 1200, now, 0.035, "square", 0.035);
        break;
    }
  }

  /** Small public surface used by scenes and the bootstrap singleton. */
  unlock(): void {
    this.ensureUnlocked();
  }

  setSettings(settings: GameSettings): void {
    this.applySettings(settings);
  }

  playSfx(name: SfxCue | "brochure"): void {
    this.play(name === "brochure" ? "brochureRaise" : name);
  }

  startBed(zone: MusicZone): void {
    this.setPaused(false);
    this.setZone(zone);
  }

  stopBed(): void {
    this.setPaused(true);
  }

  duck(milliseconds: number): void {
    this.duckMusic(milliseconds);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopMusic();
    if (this.duckTimer) {
      clearTimeout(this.duckTimer);
      this.duckTimer = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pointerdown", this.unlockHandler);
      window.removeEventListener("keydown", this.unlockHandler);
      window.removeEventListener("touchstart", this.unlockHandler);
      window.removeEventListener("gamepadconnected", this.unlockHandler);
    }
    const ctx = this.context;
    this.context = null;
    this.master = null;
    this.music = null;
    this.sfx = null;
    this.ui = null;
    this.ambience = null;
    this.noise = null;
    if (ctx) void ctx.close().catch(() => undefined);
  }

  private buildGraph(): void {
    const ctx = this.context;
    if (!ctx) return;

    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    this.music = ctx.createGain();
    this.music.connect(this.master);
    this.sfx = ctx.createGain();
    this.sfx.connect(this.master);
    this.ui = ctx.createGain();
    this.ui.connect(this.master);
    this.ambience = ctx.createGain();
    this.ambience.connect(this.master);
    this.noise = this.createNoise(ctx);
  }

  private createNoise(ctx: AudioContext): AudioBuffer {
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 0x9e3779b9;
    for (let index = 0; index < data.length; index += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[index] = (seed / 0xffffffff) * 2 - 1;
    }
    return buffer;
  }

  private applyGains(): void {
    const ctx = this.context;
    if (!ctx) return;
    const now = ctx.currentTime;
    const muted = this.settings.mute;

    const set = (node: GainNode | null, db: number, value: number, duck = 1): void => {
      if (!node) return;
      const target = muted ? 0 : dbToGain(db) * volumeToGain(value) * duck;
      node.gain.setTargetAtTime(target, now, 0.02);
    };

    set(this.master, BASE_DB.master, this.settings.master);
    set(this.music, BASE_DB.music, this.settings.music, this.musicDuck);
    set(this.sfx, BASE_DB.sfx, this.settings.sfx);
    set(this.ui, BASE_DB.ui, this.settings.sfx);
    set(this.ambience, BASE_DB.ambience, this.settings.music);
  }

  private duckMusic(milliseconds: number): void {
    if (!this.context || !this.music) return;
    this.musicDuck = dbToGain(-6);
    this.applyGains();
    if (this.duckTimer) clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => {
      this.musicDuck = 1;
      this.applyGains();
    }, milliseconds);
  }

  private startMusic(): void {
    const ctx = this.context;
    if (!ctx || this.musicTimer !== null || this.paused) return;
    const bed = musicBedForZone(this.zone);
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.noteIndex = 0;
    this.scheduleMusic();
    this.musicTimer = setInterval(() => this.scheduleMusic(), 100);
  }

  private stopMusic(): void {
    if (this.musicTimer === null) return;
    clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  private scheduleMusic(): void {
    const ctx = this.context;
    if (!ctx || this.paused) return;
    const bed = musicBedForZone(this.zone);
    const beat = 60 / bed.bpm;

    while (this.nextNoteTime < ctx.currentTime + 0.2) {
      const semitone = bed.notes[this.noteIndex % bed.notes.length] ?? 0;
      const frequency = bed.root * 2 ** (semitone / 12);
      this.playTone(this.music, frequency, this.nextNoteTime, beat * 0.8, bed.wave, bed.level);
      this.nextNoteTime += beat;
      this.noteIndex += 1;
    }
  }

  private playTone(
    destination: GainNode | null,
    frequency: number,
    start: number,
    duration: number,
    wave: OscillatorType,
    level: number,
  ): void {
    const ctx = this.context;
    if (!ctx || !destination) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  private playNoise(
    destination: GainNode | null,
    start: number,
    duration: number,
    level: number,
    filterType: BiquadFilterType,
    frequency: number,
  ): void {
    const ctx = this.context;
    if (!ctx || !destination || !this.noise) return;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(frequency, start);
    filter.Q.setValueAtTime(0.8, start);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start(start);
    source.stop(start + duration + 0.01);
  }
}

export const audio = new AudioEngine();
