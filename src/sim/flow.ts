import type { TickInput } from "./types";
import type { World } from "./world";

export interface FlowRoom {
  id: string;
  title: string;
  par: number;
}

export type FlowState = "title" | "intro" | "playing" | "dead" | "complete" | "review";
export type StayGrade = "Verified Stay" | "Clean Stay" | "Perfect Stay";

export interface RoomResult {
  roomId: string;
  title: string;
  timeTicks: number;
  deaths: number;
  par: number;
  grade: StayGrade;
}

export interface FlowSnapshot {
  state: FlowState;
  paused: boolean;
  roomIndex: number;
  roomId: string;
  title: string;
  par: number;
  elapsedTicks: number;
  deaths: number;
  grade: StayGrade | null;
  results: RoomResult[];
  resetToken: number;
  introTicks: number;
  titleTicks: number;
  promptTicks: number;
  deathCardTicks: number;
  deathCause: string;
  completedRooms: number;
  roomCount: number;
}

export const INTRO_TICKS = 90;
export const DEATH_CARD_TICKS = 150;
export const TITLE_TICKS = 180;
export const PROMPT_TICKS = 240;

export function gradeFor(deaths: number, timeTicks: number, par: number): StayGrade {
  if (deaths === 0 && timeTicks < par * 60) return "Perfect Stay";
  if (deaths === 0) return "Clean Stay";
  return "Verified Stay";
}

export class GameFlow {
  readonly rooms: FlowRoom[];
  state: FlowState = "title";
  paused = false;
  roomIndex = 0;
  elapsedTicks = 0;
  introTicks = INTRO_TICKS;
  titleTicks = TITLE_TICKS;
  promptTicks = 0;
  deathCardTicks = 0;
  deathCause = "";
  results: RoomResult[] = [];
  resetToken = 0;

  private seenDeaths = 0;
  private currentDeaths = 0;
  private grade: StayGrade | null = null;

  constructor(rooms: FlowRoom[]) {
    if (rooms.length === 0) throw new Error("GameFlow needs at least one room.");
    this.rooms = rooms;
  }

  get room(): FlowRoom {
    return this.rooms[this.roomIndex] ?? this.rooms[0];
  }

  get shouldStepWorld(): boolean {
    return !this.paused && (this.state === "playing" || this.state === "dead");
  }

  start(): void {
    if (this.state !== "title") return;
    this.state = "intro";
    this.introTicks = INTRO_TICKS;
    this.titleTicks = TITLE_TICKS;
    this.promptTicks = this.roomIndex === 0 ? PROMPT_TICKS : 0;
  }

  togglePause(): void {
    if (this.state === "title" || this.state === "review") return;
    this.setPaused(!this.paused);
  }

  setPaused(paused: boolean): void {
    if (this.state === "title" || this.state === "review") return;
    this.paused = paused;
  }

  step(input: TickInput, world: World): void {
    if (this.paused) return;

    if (this.state === "title") {
      if (input.jumpPressed) this.start();
      return;
    }

    if (this.state === "intro") {
      this.introTicks = Math.max(0, this.introTicks - 1);
      if (input.jumpPressed || this.introTicks === 0) {
        this.state = "playing";
        this.elapsedTicks = 0;
        this.titleTicks = TITLE_TICKS;
        this.promptTicks = this.roomIndex === 0 ? PROMPT_TICKS : 0;
      }
      return;
    }

    if (this.state === "playing") {
      this.elapsedTicks += 1;
      this.titleTicks = Math.max(0, this.titleTicks - 1);
      this.promptTicks = Math.max(0, this.promptTicks - 1);
      this.deathCardTicks = Math.max(0, this.deathCardTicks - 1);
      this.currentDeaths = world.deaths;

      if (world.completed) {
        this.finishRoom();
        return;
      }

      if (world.deaths > this.seenDeaths) {
        this.seenDeaths = world.deaths;
        this.deathCause = world.lastDeathCause || "unadvertised hazard";
        this.deathCardTicks = DEATH_CARD_TICKS;
        this.state = "dead";
      }
      return;
    }

    if (this.state === "dead") {
      this.deathCardTicks = Math.max(0, this.deathCardTicks - 1);
      this.currentDeaths = world.deaths;
      if (world.controlEnabled) {
        this.state = "playing";
        this.deathCardTicks = Math.max(this.deathCardTicks, DEATH_CARD_TICKS);
      }
      return;
    }

    if (this.state === "complete") {
      if (input.restartPressed) {
        this.replay();
      } else if (input.jumpPressed) {
        this.next();
      }
      return;
    }

    if (this.state === "review" && (input.jumpPressed || input.restartPressed)) {
      this.restartSlice();
    }
  }

  next(): void {
    if (this.state !== "complete") return;
    if (this.roomIndex < this.rooms.length - 1) {
      this.roomIndex += 1;
      this.beginRoom();
      return;
    }
    this.state = "review";
  }

  replay(): void {
    if (this.state !== "complete") return;
    this.beginRoom();
  }

  restartSlice(): void {
    this.roomIndex = 0;
    this.results = [];
    this.beginRoom();
  }

  private beginRoom(): void {
    this.state = "intro";
    this.introTicks = INTRO_TICKS;
    this.elapsedTicks = 0;
    this.titleTicks = TITLE_TICKS;
    this.promptTicks = this.roomIndex === 0 ? PROMPT_TICKS : 0;
    this.deathCardTicks = 0;
    this.deathCause = "";
    this.grade = null;
    this.seenDeaths = 0;
    this.currentDeaths = 0;
    this.resetToken += 1;
  }

  private finishRoom(): void {
    const grade = gradeFor(this.currentDeaths, this.elapsedTicks, this.room.par);
    this.grade = grade;
    this.results.push({
      roomId: this.room.id,
      title: this.room.title,
      timeTicks: this.elapsedTicks,
      deaths: this.currentDeaths,
      par: this.room.par,
      grade,
    });
    this.state = "complete";
  }

  snapshot(): FlowSnapshot {
    return {
      state: this.state,
      paused: this.paused,
      roomIndex: this.roomIndex,
      roomId: this.room.id,
      title: this.room.title,
      par: this.room.par,
      elapsedTicks: this.elapsedTicks,
      deaths: this.currentDeaths,
      grade: this.grade,
      results: this.results.map((result) => ({ ...result })),
      resetToken: this.resetToken,
      introTicks: this.introTicks,
      titleTicks: this.titleTicks,
      promptTicks: this.promptTicks,
      deathCardTicks: this.deathCardTicks,
      deathCause: this.deathCause,
      completedRooms: this.results.length,
      roomCount: this.rooms.length,
    };
  }
}
