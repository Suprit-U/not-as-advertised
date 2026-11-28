import Phaser from "phaser";
import type { TickInput } from "../../sim/types";

export type Action =
  | "left"
  | "right"
  | "up"
  | "down"
  | "jump"
  | "confirm"
  | "brochure"
  | "pause"
  | "cancel"
  | "restart";

const KEY_MAP: Record<Action, string[]> = {
  left: ["A", "LEFT"],
  right: ["D", "RIGHT"],
  up: ["W", "UP"],
  down: ["S", "DOWN"],
  jump: ["W", "UP", "SPACE"],
  confirm: ["ENTER"],
  brochure: ["X", "SHIFT"],
  pause: ["ESC", "P"],
  cancel: ["ESC"],
  restart: ["R"],
};

const PAD_BUTTON: Record<Action, number> = {
  left: 14,
  right: 15,
  up: 12,
  down: 13,
  jump: 0,
  confirm: 0,
  brochure: 3,
  pause: 9,
  cancel: 1,
  restart: 8,
};

const ACTIONS = Object.keys(KEY_MAP) as Action[];

/**
 * Maps keyboard and gamepad into simulation actions. Edge presses are queued
 * and consumed once per tick; held state is sampled at consume time. Menu
 * actions share the same edges so keyboard, pad, and debug input stay aligned.
 */
export class ActionMap {
  private readonly scene: Phaser.Scene;
  private readonly keys = new Map<Action, Phaser.Input.Keyboard.Key[]>();
  private readonly pressed = new Set<Action>();
  private readonly debugHeld = new Set<Action>();
  private readonly virtualHeld = new Set<Action>();
  private previous: Record<Action, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    confirm: false,
    brochure: false,
    pause: false,
    cancel: false,
    restart: false,
  };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const keyboard = scene.input.keyboard;
    if (!keyboard) return;

    for (const action of ACTIONS) {
      const keys = KEY_MAP[action].map((code) => {
        const key = keyboard.addKey(code, true, false);
        key.on("down", () => this.pressed.add(action));
        return key;
      });
      this.keys.set(action, keys);
    }
  }

  setDebugAction(action: Action, down: boolean): void {
    if (down) {
      if (!this.debugHeld.has(action)) this.pressed.add(action);
      this.debugHeld.add(action);
    } else {
      this.debugHeld.delete(action);
    }
  }

  /** Touch buttons use the same held/edge path as keyboard and gamepad. */
  setVirtual(action: Action, down: boolean): void {
    if (down) {
      if (!this.virtualHeld.has(action)) this.pressed.add(action);
      this.virtualHeld.add(action);
    } else {
      this.virtualHeld.delete(action);
    }
  }

  isDown(action: Action): boolean {
    return this.virtualHeld.has(action) || this.isKeyDown(action);
  }

  consumeTick(): TickInput {
    const pad = this.scene.input.gamepad?.getPad(0) ?? null;
    const stickX = pad?.leftStick?.x ?? 0;

    const held: Record<Action, boolean> = {
      left: this.isDown("left") || this.debugHeld.has("left") || Boolean(pad?.left) || stickX < -0.4,
      right:
        this.isDown("right") || this.debugHeld.has("right") || Boolean(pad?.right) || stickX > 0.4,
      up: this.isDown("up") || this.debugHeld.has("up") || Boolean(pad?.up),
      down: this.isDown("down") || this.debugHeld.has("down") || Boolean(pad?.down),
      jump:
        this.isDown("jump") ||
        this.debugHeld.has("jump") ||
        Boolean(pad?.buttons[PAD_BUTTON.jump]?.pressed),
      confirm:
        this.isDown("confirm") ||
        this.debugHeld.has("confirm") ||
        Boolean(pad?.buttons[PAD_BUTTON.confirm]?.pressed),
      brochure:
        this.isDown("brochure") ||
        this.debugHeld.has("brochure") ||
        Boolean(pad?.buttons[PAD_BUTTON.brochure]?.pressed),
      pause:
        this.isDown("pause") ||
        this.debugHeld.has("pause") ||
        Boolean(pad?.buttons[PAD_BUTTON.pause]?.pressed),
      cancel:
        this.isDown("cancel") ||
        this.debugHeld.has("cancel") ||
        Boolean(pad?.buttons[PAD_BUTTON.cancel]?.pressed),
      restart:
        this.isDown("restart") ||
        this.debugHeld.has("restart") ||
        Boolean(pad?.buttons[PAD_BUTTON.restart]?.pressed),
    };

    for (const action of ACTIONS) {
      if (held[action] && !this.previous[action]) {
        this.pressed.add(action);
      }
    }

    const edges = new Set(this.pressed);
    this.previous = held;

    return {
      left: held.left,
      right: held.right,
      upPressed: edges.has("up"),
      downPressed: edges.has("down"),
      leftPressed: edges.has("left"),
      rightPressed: edges.has("right"),
      jumpPressed: edges.has("jump"),
      jumpHeld: held.jump,
      confirmPressed: edges.has("confirm") || edges.has("jump"),
      brochurePressed: edges.has("brochure"),
      brochureHeld: held.brochure,
      pausePressed: edges.has("pause"),
      cancelPressed: edges.has("cancel"),
      restartPressed: edges.has("restart"),
    };
  }

  /**
   * Clears queued edges after they have been delivered to a fixed step or a
   * menu. Frames with no fixed step keep their edges for the next frame.
   */
  commitTick(): void {
    this.pressed.clear();
  }

  private isKeyDown(action: Action): boolean {
    return (this.keys.get(action) ?? []).some((key) => key.isDown);
  }
}
