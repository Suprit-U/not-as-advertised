import Phaser from "phaser";
import { SLICE_MANIFEST } from "../../../content/levels/manifest";
import { publishDebugState } from "../../app/debug";
import { loadSliceRoom } from "../../level/rooms";
import { FixedStepClock } from "../../sim/clock";
import {
  METER_MAX,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  ROOM_HEIGHT,
  ROOM_WIDTH,
  TILE_SIZE,
} from "../../sim/constants";
import { GameFlow } from "../../sim/flow";
import { loadSettings, saveSettings } from "../../sim/settings";
import { World } from "../../sim/world";
import type { DebugState, TickInput } from "../../sim/types";
import { ActionMap } from "../input/ActionMap";
import { paletteFor, type Palette } from "../render/palette";

export class GameScene extends Phaser.Scene {
  private flow!: GameFlow;
  private world!: World;
  private graphics!: Phaser.GameObjects.Graphics;
  private actionMap!: ActionMap;
  private readonly clock = new FixedStepClock();
  private loadedRoomIndex = -1;
  private loadedResetToken = -1;
  private lastPaused = false;
  private lastSettingsRevision = 0;
  private lastDeaths = 0;
  private lastDenied = false;

  constructor() {
    super("Game");
  }

  create(): void {
    this.flow = new GameFlow([...SLICE_MANIFEST], loadSettings());
    this.lastSettingsRevision = this.flow.settingsRevision;
    this.loadWorld();
    this.actionMap = new ActionMap(this);
    this.graphics = this.add.graphics();
    this.cameras.main.setBackgroundColor("#101820");

    window.addEventListener("blur", this.handleBlur);
    document.addEventListener("visibilitychange", this.handleVisibility);
    this.events.on("menu-activate", this.handleMenuActivate);
    this.events.on("menu-focus", this.handleMenuFocus);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown);

    this.registerDebugApi();
    this.scene.launch("Ui");
    this.render();
    this.publish();
  }

  update(_time: number, delta: number): void {
    const input = this.actionMap.consumeTick();

    if (this.flow.handleInput(input)) {
      this.afterMenuInput();
      return;
    }

    const steps = this.clock.advance(delta / 1000);
    let stepInput: TickInput = input;
    for (let step = 0; step < steps; step += 1) {
      if (this.flow.shouldStepWorld) this.world.step(stepInput);
      this.flow.step(stepInput, this.world);
      this.applySettingsIfChanged();

      if (this.needsReload()) {
        this.loadWorld();
        break;
      }

      // Edge presses belong to the first fixed step of a frame only.
      stepInput = {
        ...stepInput,
        upPressed: false,
        downPressed: false,
        leftPressed: false,
        rightPressed: false,
        jumpPressed: false,
        confirmPressed: false,
        brochurePressed: false,
        pausePressed: false,
        cancelPressed: false,
        restartPressed: false,
      };
    }

    this.syncPause();
    this.maybeShake();
    this.render();
    this.publish();
  }

  getDebugState(): DebugState {
    return {
      ready: true,
      paused: this.flow.paused,
      ...this.world.snapshot(),
      flow: this.flow.snapshot(),
    };
  }

  private loadWorld(): void {
    const snapshot = this.flow.snapshot();
    this.world = new World(loadSliceRoom(snapshot.roomIndex));
    this.world.brochureMode = this.flow.settings.brochureMode;
    this.loadedRoomIndex = snapshot.roomIndex;
    this.loadedResetToken = snapshot.resetToken;
    this.lastPaused = this.flow.paused;
    this.lastDeaths = 0;
    this.lastDenied = false;
    this.world.setPaused(this.flow.paused);
    this.clock.reset();
    this.clock.setPaused(this.flow.paused);
  }

  private needsReload(): boolean {
    return (
      this.flow.roomIndex !== this.loadedRoomIndex ||
      this.flow.resetToken !== this.loadedResetToken
    );
  }

  private syncPause(): void {
    const paused = this.flow.paused;
    if (paused === this.lastPaused) return;
    this.lastPaused = paused;
    this.world.setPaused(paused);
    this.clock.setPaused(paused);
    if (!paused) this.clock.reset();
  }

  private applySettingsIfChanged(): void {
    if (this.flow.settingsRevision === this.lastSettingsRevision) return;
    this.lastSettingsRevision = this.flow.settingsRevision;
    saveSettings(this.flow.settings);
    this.world.brochureMode = this.flow.settings.brochureMode;
    if (this.flow.settings.reducedMotion) this.cameras.main.resetFX();
  }

  private afterMenuInput(): void {
    this.applySettingsIfChanged();
    this.syncPause();
    this.maybeShake();
    this.render();
    this.publish();
  }

  private maybeShake(): void {
    const deathRose = this.world.deaths > this.lastDeaths;
    const deniedRose = this.world.brochure.denied && !this.lastDenied;
    this.lastDeaths = this.world.deaths;
    this.lastDenied = this.world.brochure.denied;

    const settings = this.flow.settings;
    if (settings.reducedMotion || settings.shake <= 0) return;
    const scale = settings.shake / 100;
    if (deathRose) {
      this.cameras.main.shake(140, 0.012 * scale);
    } else if (deniedRose) {
      this.cameras.main.shake(70, 0.004 * scale);
    }
  }

  private debugWarp(x: number, y: number): void {
    const player = this.world.player;
    player.x = x;
    player.y = y;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    this.render();
    this.publish();
  }

  private registerDebugApi(): void {
    if (!import.meta.env.DEV) return;
    const api = window.__NAA__;
    if (!api) return;
    api.debugWarp = (x, y) => this.debugWarp(x, y);
    api.debugState = () => this.getDebugState();
    api.debugInput = (action, down) => this.actionMap.setDebugAction(action, down);
  }

  private publish(): void {
    publishDebugState(this.getDebugState());
  }

  private render(): void {
    const graphics = this.graphics;
    const palette = paletteFor(this.flow.settings.colourblind);
    const reducedMotion = this.flow.settings.reducedMotion;
    const { tiles } = this.world.geometry;
    const print = this.world.brochure.layer === "print";
    graphics.clear();
    graphics.fillStyle(print ? palette.paper : palette.ink, 1);
    graphics.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);

    for (let ty = 0; ty < tiles.length; ty += 1) {
      for (let tx = 0; tx < tiles[ty].length; tx += 1) {
        const kind = tiles[ty][tx];
        const x = tx * TILE_SIZE;
        const y = ty * TILE_SIZE;

        if (kind === "solid") {
          graphics.fillStyle(print ? palette.sky : palette.reality, 1);
          graphics.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          graphics.fillStyle(print ? palette.paper : 0x6e7d85, print ? 0.85 : 0.45);
          graphics.fillRect(x, y, TILE_SIZE, 2);
          graphics.lineStyle(1, palette.shadow, print ? 0.35 : 0.7);
          graphics.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
        } else if (kind === "oneway") {
          graphics.fillStyle(print ? palette.sun : palette.sky, 1);
          graphics.fillRect(x, y, TILE_SIZE, 5);
          graphics.fillStyle(palette.paper, print ? 0.9 : 0.55);
          graphics.fillRect(x, y, TILE_SIZE, 1);
        } else if (kind === "spike") {
          graphics.fillStyle(palette.hazard, 1);
          for (let spike = 0; spike < 3; spike += 1) {
            const left = x + spike * 5.33;
            graphics.fillTriangle(
              left,
              y + TILE_SIZE,
              left + 2.66,
              y + 3,
              left + 5.33,
              y + TILE_SIZE,
            );
          }
          if (this.flow.settings.colourblind) {
            graphics.lineStyle(1, palette.paper, 0.9);
            graphics.lineBetween(x + 3, y + 5, x + TILE_SIZE - 3, y + TILE_SIZE - 3);
            graphics.lineBetween(x + TILE_SIZE - 3, y + 5, x + 3, y + TILE_SIZE - 3);
          }
        }
      }
    }

    this.drawTrapEntities(graphics, palette);
    this.drawExit(graphics, palette);
    this.drawPlayer(graphics, palette);

    if (!reducedMotion && this.world.flashTicks > 0) {
      graphics.fillStyle(palette.hazard, 0.22);
      graphics.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
    }

    this.drawMeter(graphics, palette);
  }

  private drawMeter(graphics: Phaser.GameObjects.Graphics, palette: Palette): void {
    const value = Math.max(0, Math.min(METER_MAX, this.world.meter.value));
    const baseX = 14;
    const baseY = ROOM_HEIGHT - 13;
    const draining =
      this.world.brochure.state === "up" || this.world.brochure.state === "raising";
    const flutter = draining && !this.flow.settings.reducedMotion;

    graphics.fillStyle(palette.ink, 0.72);
    graphics.fillRect(4, ROOM_HEIGHT - 24, 64, 20);
    graphics.lineStyle(1, palette.meter, 0.65);
    graphics.strokeRect(4.5, ROOM_HEIGHT - 23.5, 63, 19);

    for (let star = 0; star < 3; star += 1) {
      const fraction = Math.max(0, Math.min(1, value - star));
      const cx = baseX + star * 18;
      const wobble = flutter ? Math.sin(this.world.tick * 0.45 + star * 1.7) * 1.4 : 0;
      const flutterAlpha = flutter
        ? 0.8 + Math.sin(this.world.tick * 0.3 + star * 1.3) * 0.2
        : 1;
      const cy = baseY + wobble;
      this.drawStar(graphics, cx, cy, 6.5, 2.8, palette.shadow, 0.55);
      if (fraction > 0) {
        this.drawStar(graphics, cx, cy, 6.5, 2.8, palette.meter, (0.25 + fraction * 0.75) * flutterAlpha);
      }
    }
  }

  private drawStar(
    graphics: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    outer: number,
    inner: number,
    color: number,
    alpha: number,
  ): void {
    const points: Array<{ x: number; y: number }> = [];
    for (let point = 0; point < 10; point += 1) {
      const radius = point % 2 === 0 ? outer : inner;
      const angle = -Math.PI / 2 + (point * Math.PI) / 5;
      points.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius });
    }
    graphics.fillStyle(color, alpha);
    graphics.fillPoints(points, true);
  }

  private drawTrapEntities(graphics: Phaser.GameObjects.Graphics, palette: Palette): void {
    const print = this.world.brochure.layer === "print";
    for (const entity of this.world.traps.getRenderables(this.world.brochure.layer)) {
      if (entity.type === "spawn" || entity.type === "exit") continue;
      const x = entity.x;
      const y = entity.y;
      const w = entity.w;
      const h = entity.h;

      if (entity.hazard) {
        graphics.fillStyle(palette.hazard, 0.9);
        graphics.fillRect(x, y, w, h);
        graphics.fillStyle(palette.paper, 0.8);
        for (let spike = 0; spike < Math.floor(w / 8); spike += 1) {
          graphics.fillTriangle(
            x + spike * 8,
            y + h,
            x + spike * 8 + 4,
            y + 3,
            x + spike * 8 + 8,
            y + h,
          );
        }
        if (this.flow.settings.colourblind) {
          graphics.lineStyle(1, palette.paper, 0.9);
          graphics.lineBetween(x + 2, y + 2, x + w - 2, y + h - 2);
          graphics.lineBetween(x + w - 2, y + 2, x + 2, y + h - 2);
        }
      } else if (entity.type === "decor") {
        graphics.fillStyle(palette.sun, entity.id.includes("service") ? 1 : 0.85);
        graphics.fillRect(x, y, w, h);
        graphics.fillStyle(palette.ink, 1);
        graphics.fillRect(x + 3, y + 5, Math.max(2, w - 6), Math.max(2, h - 8));
      } else {
        graphics.fillStyle(print ? palette.sky : palette.reality, 1);
        graphics.fillRect(x, y, w, h);
        graphics.fillStyle(print ? palette.paper : 0x6e7d85, print ? 0.85 : 0.45);
        graphics.fillRect(x, y, w, 2);
        graphics.lineStyle(1, palette.shadow, 0.55);
        graphics.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      }
    }
  }

  private drawExit(graphics: Phaser.GameObjects.Graphics, palette: Palette): void {
    const { x, y } = this.world.exit;
    graphics.fillStyle(palette.sun, 1);
    graphics.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    graphics.fillStyle(palette.ink, 1);
    graphics.fillRect(x + 3, y + 4, TILE_SIZE - 6, TILE_SIZE - 4);
    graphics.fillStyle(palette.paper, 0.85);
    graphics.fillRect(x + 6, y + 7, 4, 2);
    if (this.flow.settings.colourblind) {
      graphics.lineStyle(2, palette.paper, 0.9);
      graphics.strokeRect(x - 1, y - 1, TILE_SIZE + 2, TILE_SIZE + 2);
    }
  }

  private drawPlayer(graphics: Phaser.GameObjects.Graphics, palette: Palette): void {
    const player = this.world.player;
    const x = Math.round(player.x);
    const y = Math.round(player.y);

    graphics.fillStyle(palette.paper, 1);
    graphics.fillRect(x, y + 4, PLAYER_WIDTH, PLAYER_HEIGHT - 4);
    graphics.fillStyle(palette.sun, 1);
    graphics.fillRect(x - 1, y, PLAYER_WIDTH + 2, 5);
    graphics.fillStyle(palette.hazard, 1);
    graphics.fillRect(x + 2, y + 8, PLAYER_WIDTH - 4, 2);
    graphics.fillStyle(palette.ink, 1);
    graphics.fillRect(x + 3, y + 6, 2, 1);
    graphics.fillRect(x + 7, y + 6, 2, 1);
  }

  private readonly handleMenuActivate = (index: number, delta = 1): void => {
    this.flow.activateMenuIndex(index, delta);
    this.afterMenuInput();
  };

  private readonly handleMenuFocus = (index: number): void => {
    this.flow.focusMenuIndex(index);
    this.render();
    this.publish();
  };

  private readonly handleBlur = (): void => {
    this.flow.setPaused(true);
    this.syncPause();
  };

  private readonly handleVisibility = (): void => {
    if (document.visibilityState === "hidden") {
      this.flow.setPaused(true);
      this.syncPause();
    }
  };

  private readonly handleShutdown = (): void => {
    window.removeEventListener("blur", this.handleBlur);
    document.removeEventListener("visibilitychange", this.handleVisibility);
    this.events.off("menu-activate", this.handleMenuActivate);
    this.events.off("menu-focus", this.handleMenuFocus);
    if (import.meta.env.DEV && window.__NAA__) {
      delete window.__NAA__.debugWarp;
      delete window.__NAA__.debugState;
      delete window.__NAA__.debugInput;
    }
  };
}
