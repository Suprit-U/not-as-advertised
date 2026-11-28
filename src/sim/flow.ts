import { emptySave, type BestRun, type SaveData } from "../save/schema";
import { hasProgress as hasSavedProgress, recordRun } from "../save/save";
import { DEFAULT_SETTINGS, type GameSettings, type BrochureMode } from "./settings";
import type { TickInput } from "./types";
import type { World } from "./world";

export interface FlowRoom {
  id: string;
  title: string;
  par: number;
  zone?: string;
}

export type FlowState =
  | "title"
  | "intro"
  | "playing"
  | "dead"
  | "complete"
  | "review"
  | "settings"
  | "credits";

export type MenuScreen = "title" | "pause" | "settings" | "credits";
export type StayGrade = "Verified Stay" | "Clean Stay" | "Perfect Stay";
export type SettingsKey =
  | "master"
  | "music"
  | "sfx"
  | "shake"
  | "reducedMotion"
  | "colourblind"
  | "brochureMode"
  | "mute";
export type MenuItemKind = "action" | "slider" | "toggle" | "choice";

export interface MenuItem {
  id: string;
  label: string;
  kind: MenuItemKind;
  key?: SettingsKey;
}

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
  menu: MenuScreen | null;
  menuIndex: number;
  settings: GameSettings;
  settingsRevision: number;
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
  hasProgress: boolean;
  bestRuns: Record<string, BestRun>;
  saveRevision: number;
}

export const INTRO_TICKS = 90;
export const DEATH_CARD_TICKS = 150;
export const TITLE_TICKS = 180;
export const PROMPT_TICKS = 240;

export const TITLE_MENU: readonly MenuItem[] = [
  { id: "start", label: "1 Player", kind: "action" },
  { id: "settings", label: "Settings", kind: "action" },
  { id: "credits", label: "Credits", kind: "action" },
];

const CONTINUE_TITLE_MENU: readonly MenuItem[] = [
  { id: "continue", label: "Continue", kind: "action" },
  { id: "new", label: "New Stay", kind: "action" },
  { id: "settings", label: "Settings", kind: "action" },
  { id: "credits", label: "Credits", kind: "action" },
];

export function titleMenu(hasProgress: boolean): readonly MenuItem[] {
  return hasProgress ? CONTINUE_TITLE_MENU : TITLE_MENU;
}

export const PAUSE_MENU: readonly MenuItem[] = [
  { id: "resume", label: "Resume", kind: "action" },
  { id: "restart", label: "Restart", kind: "action" },
  { id: "settings", label: "Settings", kind: "action" },
  { id: "credits", label: "Credits", kind: "action" },
  { id: "quit", label: "Quit to Title", kind: "action" },
];

export const SETTINGS_MENU: readonly MenuItem[] = [
  { id: "master", label: "Master volume", kind: "slider", key: "master" },
  { id: "music", label: "Music volume", kind: "slider", key: "music" },
  { id: "sfx", label: "SFX volume", kind: "slider", key: "sfx" },
  { id: "shake", label: "Screen shake", kind: "slider", key: "shake" },
  { id: "reduced-motion", label: "Reduced motion", kind: "toggle", key: "reducedMotion" },
  { id: "colourblind", label: "Colourblind mode", kind: "toggle", key: "colourblind" },
  { id: "brochure-mode", label: "Brochure", kind: "choice", key: "brochureMode" },
  { id: "mute", label: "Mute all", kind: "toggle", key: "mute" },
  { id: "back", label: "Back", kind: "action" },
];

export const CREDITS_MENU: readonly MenuItem[] = [{ id: "back", label: "Back", kind: "action" }];

export function menuItemsFor(menu: MenuScreen, hasProgress = false): readonly MenuItem[] {
  switch (menu) {
    case "title":
      return titleMenu(hasProgress);
    case "pause":
      return PAUSE_MENU;
    case "settings":
      return SETTINGS_MENU;
    case "credits":
      return CREDITS_MENU;
  }
}

export function gradeFor(deaths: number, timeTicks: number, par: number): StayGrade {
  if (deaths === 0 && timeTicks < par * 60) return "Perfect Stay";
  if (deaths === 0) return "Clean Stay";
  return "Verified Stay";
}

export class GameFlow {
  readonly rooms: FlowRoom[];
  settings: GameSettings;
  settingsRevision = 0;
  save: SaveData;
  saveRevision = 0;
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
  private readonly menuIndices: Record<MenuScreen, number> = {
    title: 0,
    pause: 0,
    settings: 0,
    credits: 0,
  };
  private returnState: FlowState = "title";
  private returnMenu: MenuScreen = "title";
  private returnIndex = 0;
  private readonly onSave?: (save: SaveData) => void;

  constructor(
    rooms: FlowRoom[],
    settings: GameSettings = DEFAULT_SETTINGS,
    save: SaveData = emptySave(),
    onSave?: (save: SaveData) => void,
  ) {
    if (rooms.length === 0) throw new Error("GameFlow needs at least one room.");
    this.rooms = rooms;
    this.settings = { ...settings };
    this.save = save;
    this.onSave = onSave;
  }

  get room(): FlowRoom {
    return this.rooms[this.roomIndex] ?? this.rooms[0];
  }

  get hasProgress(): boolean {
    return hasSavedProgress(this.save);
  }

  get menu(): MenuScreen | null {
    if (this.state === "settings") return "settings";
    if (this.state === "credits") return "credits";
    if (this.state === "title") return "title";
    if (this.paused) return "pause";
    return null;
  }

  get menuIndex(): number {
    const menu = this.menu;
    return menu ? this.menuIndices[menu] : 0;
  }

  get shouldStepWorld(): boolean {
    return !this.paused && (this.state === "playing" || this.state === "dead");
  }

  start(continueSave = false): void {
    if (this.state !== "title") return;
    this.results = [];
    if (continueSave && this.hasProgress) {
      const index = this.rooms.findIndex((room) => room.id === this.save.unlockedRoom);
      this.roomIndex = index >= 0 ? index : 0;
    } else {
      this.roomIndex = 0;
    }
    this.seenDeaths = 0;
    this.currentDeaths = 0;
    this.grade = null;
    this.state = "intro";
    this.introTicks = INTRO_TICKS;
    this.titleTicks = TITLE_TICKS;
    this.promptTicks = this.roomIndex === 0 ? PROMPT_TICKS : 0;
    this.resetToken += 1;
  }

  togglePause(): void {
    if (this.state === "title" || this.state === "review") return;
    if (this.state === "settings" || this.state === "credits") return;
    this.setPaused(!this.paused);
  }

  setPaused(paused: boolean): void {
    if (
      this.state === "title" ||
      this.state === "review" ||
      this.state === "settings" ||
      this.state === "credits"
    ) {
      return;
    }
    if (paused && !this.paused) this.menuIndices.pause = 0;
    this.paused = paused;
  }

  /**
   * Menu and pause input runs once per rendered frame, not inside the fixed
   * step. Returns true when the frame was consumed by a menu.
   */
  handleInput(input: TickInput): boolean {
    const menu = this.menu;

    if (menu) {
      if (input.pausePressed || input.cancelPressed) {
        if (menu === "settings" || menu === "credits") {
          this.back();
          return true;
        }
        if (menu === "pause") {
          this.setPaused(false);
          return true;
        }
        return false;
      }

      if (input.upPressed) {
        this.moveSelection(-1);
        return true;
      }
      if (input.downPressed) {
        this.moveSelection(1);
        return true;
      }

      if (menu === "settings") {
        if (input.leftPressed) {
          this.adjustSelection(-1);
          return true;
        }
        if (input.rightPressed) {
          this.adjustSelection(1);
          return true;
        }
      }

      if (input.confirmPressed) {
        this.confirmSelection();
        return true;
      }

      return false;
    }

    if (input.pausePressed) {
      if (this.state === "review") return false;
      this.setPaused(true);
      return true;
    }

    return false;
  }

  step(input: TickInput, world: World): void {
    if (this.paused) return;

    if (this.state === "title") {
      if (input.jumpPressed || input.confirmPressed) this.confirmSelection();
      return;
    }

    if (this.state === "settings" || this.state === "credits") return;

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

  restartRoom(): void {
    if (this.state === "title" || this.state === "review") return;
    this.paused = false;
    this.beginRoom();
  }

  quitToTitle(): void {
    this.state = "title";
    this.paused = false;
    this.roomIndex = 0;
    this.results = [];
    this.elapsedTicks = 0;
    this.introTicks = INTRO_TICKS;
    this.titleTicks = TITLE_TICKS;
    this.promptTicks = 0;
    this.deathCardTicks = 0;
    this.deathCause = "";
    this.grade = null;
    this.seenDeaths = 0;
    this.currentDeaths = 0;
    this.menuIndices.title = 0;
    this.menuIndices.pause = 0;
    this.menuIndices.settings = 0;
    this.menuIndices.credits = 0;
    this.resetToken += 1;
  }

  focusMenuIndex(index: number): void {
    const menu = this.menu;
    if (!menu) return;
    const items = menuItemsFor(menu, this.hasProgress);
    if (index < 0 || index >= items.length) return;
    this.menuIndices[menu] = index;
  }

  activateMenuIndex(index: number, delta = 1): void {
    const menu = this.menu;
    if (!menu) return;
    const items = menuItemsFor(menu, this.hasProgress);
    if (index < 0 || index >= items.length) return;
    this.menuIndices[menu] = index;
    this.confirmSelection(delta);
  }

  private moveSelection(delta: number): void {
    const menu = this.menu;
    if (!menu) return;
    const items = menuItemsFor(menu, this.hasProgress);
    const current = this.menuIndices[menu];
    this.menuIndices[menu] = (current + delta + items.length) % items.length;
  }

  private confirmSelection(delta = 1): void {
    const menu = this.menu;
    if (!menu) return;
    const index = this.menuIndices[menu];

    switch (menu) {
      case "title":
        if (this.hasProgress) {
          if (index === 0) this.start(true);
          else if (index === 1) this.start(false);
          else if (index === 2) this.openSubmenu("settings");
          else if (index === 3) this.openSubmenu("credits");
        } else if (index === 0) {
          this.start(false);
        } else if (index === 1) {
          this.openSubmenu("settings");
        } else if (index === 2) {
          this.openSubmenu("credits");
        }
        break;
      case "pause":
        if (index === 0) this.setPaused(false);
        else if (index === 1) this.restartRoom();
        else if (index === 2) this.openSubmenu("settings");
        else if (index === 3) this.openSubmenu("credits");
        else if (index === 4) this.quitToTitle();
        break;
      case "settings": {
        const item = SETTINGS_MENU[index];
        if (!item) break;
        if (item.kind === "action") {
          this.back();
        } else if (item.key) {
          this.adjustSetting(item.key, delta);
        }
        break;
      }
      case "credits":
        this.back();
        break;
    }
  }

  private openSubmenu(target: "settings" | "credits"): void {
    const parent = this.menu;
    if (parent !== "title" && parent !== "pause") return;
    this.returnState = this.state;
    this.returnMenu = parent;
    this.returnIndex = this.menuIndices[parent];
    this.state = target;
    this.menuIndices[target] = 0;
  }

  private back(): void {
    if (this.state !== "settings" && this.state !== "credits") return;
    this.state = this.returnState;
    this.menuIndices[this.returnMenu] = this.returnIndex;
  }

  private adjustSelection(delta: number): void {
    if (this.state !== "settings") return;
    const item = SETTINGS_MENU[this.menuIndices.settings];
    if (!item?.key) return;
    this.adjustSetting(item.key, delta);
  }

  private adjustSetting(key: SettingsKey, delta: number): void {
    const current = this.settings;

    switch (key) {
      case "master":
      case "music":
      case "sfx":
        this.updateNumber(key, current[key] + delta * 5);
        return;
      case "shake":
        this.updateNumber(key, current.shake + delta * 10);
        return;
      case "reducedMotion":
        this.settings = { ...current, reducedMotion: !current.reducedMotion };
        this.settingsRevision += 1;
        return;
      case "colourblind":
        this.settings = { ...current, colourblind: !current.colourblind };
        this.settingsRevision += 1;
        return;
      case "brochureMode": {
        const next: BrochureMode = current.brochureMode === "hold" ? "toggle" : "hold";
        this.settings = { ...current, brochureMode: next };
        this.settingsRevision += 1;
        return;
      }
      case "mute":
        this.settings = { ...current, mute: !current.mute };
        this.settingsRevision += 1;
        return;
    }
  }

  private updateNumber(key: "master" | "music" | "sfx" | "shake", value: number): void {
    const next = Math.round(Math.min(100, Math.max(0, value)));
    if (next === this.settings[key]) return;
    this.settings = { ...this.settings, [key]: next };
    this.settingsRevision += 1;
  }

  private beginRoom(): void {
    this.paused = false;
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
    const result = {
      roomId: this.room.id,
      title: this.room.title,
      timeTicks: this.elapsedTicks,
      deaths: this.currentDeaths,
      par: this.room.par,
      grade,
    };
    // Replaying a completed room replaces its earlier result instead of
    // adding a duplicate entry to the final review.
    const existing = this.results.findIndex((entry) => entry.roomId === this.room.id);
    if (existing >= 0) this.results[existing] = result;
    else this.results.push(result);
    const nextRoom = this.rooms[this.roomIndex + 1];
    this.save = {
      ...recordRun(
        this.save,
        this.room.id,
        {
          timeMs: Math.round((this.elapsedTicks / 60) * 1000),
          deaths: this.currentDeaths,
          grade,
        },
        nextRoom?.id,
      ),
      settingsRevision: this.settingsRevision,
    };
    this.saveRevision += 1;
    this.onSave?.(this.save);
    this.state = "complete";
  }

  snapshot(): FlowSnapshot {
    return {
      state: this.state,
      paused: this.paused,
      menu: this.menu,
      menuIndex: this.menuIndex,
      settings: { ...this.settings },
      settingsRevision: this.settingsRevision,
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
      hasProgress: this.hasProgress,
      bestRuns: { ...this.save.grades },
      saveRevision: this.saveRevision,
    };
  }
}
