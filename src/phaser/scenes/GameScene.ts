import Phaser from "phaser";
import greyboxLevel from "../../../content/levels/greybox-01.json";
import { publishDebugState } from "../../app/debug";
import { FixedStepClock } from "../../sim/clock";
import { COLORS, PLAYER_HEIGHT, PLAYER_WIDTH, ROOM_HEIGHT, ROOM_WIDTH, TILE_SIZE } from "../../sim/constants";
import { parseLevel } from "../../level/loader";
import { World } from "../../sim/world";
import type { DebugState } from "../../sim/types";
import { ActionMap } from "../input/ActionMap";

export class GameScene extends Phaser.Scene {
  private world!: World;
  private graphics!: Phaser.GameObjects.Graphics;
  private actionMap!: ActionMap;
  private readonly clock = new FixedStepClock();
  private paused = false;

  constructor() {
    super("Game");
  }

  create(): void {
    this.world = new World(parseLevel(greyboxLevel));
    this.actionMap = new ActionMap(this);
    this.graphics = this.add.graphics();
    this.cameras.main.setBackgroundColor("#101820");

    window.addEventListener("blur", this.handleBlur);
    document.addEventListener("visibilitychange", this.handleVisibility);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown);

    this.scene.launch("Ui");
    this.render();
    this.publish();
  }

  update(_time: number, delta: number): void {
    const input = this.actionMap.consumeTick();

    if (input.pausePressed) {
      this.setPaused(!this.paused);
      this.render();
      this.publish();
      return;
    }

    if (!this.paused) {
      const steps = this.clock.advance(delta / 1000);
      for (let step = 0; step < steps; step += 1) {
        this.world.step(input);
      }
    }

    this.render();
    this.publish();
  }

  getDebugState(): DebugState {
    return {
      ready: true,
      paused: this.paused,
      ...this.world.snapshot(),
    };
  }

  private setPaused(paused: boolean): void {
    this.paused = paused;
    this.clock.setPaused(paused);
    if (!paused) this.clock.reset();
  }

  private publish(): void {
    publishDebugState(this.getDebugState());
  }

  private render(): void {
    const graphics = this.graphics;
    const { tiles } = this.world.geometry;
    graphics.clear();
    graphics.fillStyle(COLORS.ink, 1);
    graphics.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);

    for (let ty = 0; ty < tiles.length; ty += 1) {
      for (let tx = 0; tx < tiles[ty].length; tx += 1) {
        const kind = tiles[ty][tx];
        const x = tx * TILE_SIZE;
        const y = ty * TILE_SIZE;

        if (kind === "solid") {
          graphics.fillStyle(COLORS.reality, 1);
          graphics.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          graphics.fillStyle(0x6e7d85, 0.45);
          graphics.fillRect(x, y, TILE_SIZE, 2);
          graphics.lineStyle(1, COLORS.shadow, 0.7);
          graphics.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
        } else if (kind === "oneway") {
          graphics.fillStyle(COLORS.sky, 1);
          graphics.fillRect(x, y, TILE_SIZE, 5);
          graphics.fillStyle(COLORS.paper, 0.55);
          graphics.fillRect(x, y, TILE_SIZE, 1);
        } else if (kind === "spike") {
          graphics.fillStyle(COLORS.hazard, 1);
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
        }
      }
    }

    this.drawExit(graphics);
    this.drawPlayer(graphics);

    if (this.world.flashTicks > 0) {
      graphics.fillStyle(COLORS.hazard, 0.22);
      graphics.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
    }
  }

  private drawExit(graphics: Phaser.GameObjects.Graphics): void {
    const { x, y } = this.world.exit;
    graphics.fillStyle(COLORS.sun, 1);
    graphics.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    graphics.fillStyle(COLORS.ink, 1);
    graphics.fillRect(x + 3, y + 4, TILE_SIZE - 6, TILE_SIZE - 4);
    graphics.fillStyle(COLORS.paper, 0.85);
    graphics.fillRect(x + 6, y + 7, 4, 2);
  }

  private drawPlayer(graphics: Phaser.GameObjects.Graphics): void {
    const player = this.world.player;
    const x = Math.round(player.x);
    const y = Math.round(player.y);

    graphics.fillStyle(COLORS.paper, 1);
    graphics.fillRect(x, y + 4, PLAYER_WIDTH, PLAYER_HEIGHT - 4);
    graphics.fillStyle(COLORS.sun, 1);
    graphics.fillRect(x - 1, y, PLAYER_WIDTH + 2, 5);
    graphics.fillStyle(COLORS.hazard, 1);
    graphics.fillRect(x + 2, y + 8, PLAYER_WIDTH - 4, 2);
    graphics.fillStyle(COLORS.ink, 1);
    graphics.fillRect(x + 3, y + 6, 2, 1);
    graphics.fillRect(x + 7, y + 6, 2, 1);
  }

  private readonly handleBlur = (): void => {
    this.setPaused(true);
  };

  private readonly handleVisibility = (): void => {
    if (document.visibilityState === "hidden") this.setPaused(true);
  };

  private readonly handleShutdown = (): void => {
    window.removeEventListener("blur", this.handleBlur);
    document.removeEventListener("visibilitychange", this.handleVisibility);
  };
}
