import Phaser from "phaser";
import type { TickInput } from "../../sim/types";

export type Action = "left" | "right" | "jump" | "brochure" | "pause" | "restart";

const KEY_MAP: Record<Action, string[]> = {
  left: ["A", "LEFT"],
  right: ["D", "RIGHT"],
  jump: ["W", "UP", "SPACE"],
  brochure: ["X", "SHIFT"],
  pause: ["ESC", "P"],
  restart: ["R"],
};

const PAD_BUTTON: Record<Action, number> = {
  left: 14,
  right: 15,
  jump: 0,
  brochure: 3,
  pause: 9,
  restart: 8,
};

/**
 * Maps keyboard and gamepad into the six simulation actions. Edge presses are
 * queued and consumed once per tick; held state is sampled at consume time.
 */
export class ActionMap {
  private readonly scene: Phaser.Scene;
  private readonly keys = new Map<Action, Phaser.Input.Keyboard.Key[]>();
  private readonly pressed = new Set<Action>();
  private readonly debugHeld = new Set<Action>();
  private previous: Record<Action, boolean> = {
    left: false,
    right: false,
    jump: false,
    brochure: false,
    pause: false,
    restart: false,
  };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const keyboard = scene.input.keyboard;
    if (!keyboard) return;

    for (const action of Object.keys(KEY_MAP) as Action[]) {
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

  consumeTick(): TickInput {
    const pad = this.scene.input.gamepad?.getPad(0) ?? null;
    const stickX = pad?.leftStick?.x ?? 0;

    const held: Record<Action, boolean> = {
      left: this.isKeyDown("left") || this.debugHeld.has("left") || Boolean(pad?.left) || stickX < -0.4,
      right: this.isKeyDown("right") || this.debugHeld.has("right") || Boolean(pad?.right) || stickX > 0.4,
      jump:
        this.isKeyDown("jump") ||
        this.debugHeld.has("jump") ||
        Boolean(pad?.buttons[PAD_BUTTON.jump]?.pressed),
      brochure:
        this.isKeyDown("brochure") ||
        this.debugHeld.has("brochure") ||
        Boolean(pad?.buttons[PAD_BUTTON.brochure]?.pressed),
      pause:
        this.isKeyDown("pause") ||
        this.debugHeld.has("pause") ||
        Boolean(pad?.buttons[PAD_BUTTON.pause]?.pressed),
      restart:
        this.isKeyDown("restart") ||
        this.debugHeld.has("restart") ||
        Boolean(pad?.buttons[PAD_BUTTON.restart]?.pressed),
    };

    for (const action of Object.keys(held) as Action[]) {
      if (held[action] && !this.previous[action]) {
        this.pressed.add(action);
      }
    }

    const edges = new Set(this.pressed);
    this.pressed.clear();
    this.previous = held;

    return {
      left: held.left,
      right: held.right,
      jumpPressed: edges.has("jump"),
      jumpHeld: held.jump,
      brochurePressed: edges.has("brochure"),
      pausePressed: edges.has("pause"),
      restartPressed: edges.has("restart"),
    };
  }

  private isKeyDown(action: Action): boolean {
    return (this.keys.get(action) ?? []).some((key) => key.isDown);
  }
}
