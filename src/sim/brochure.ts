import { BROCHURE_DENIED_TICKS, BROCHURE_TRANSITION_TICKS } from "./constants";
import type { BrochureState, Layer } from "./types";

/**
 * Four-state brochure. The collision layer commits on the first tick of a
 * transition, not when the animation ends. Only one toggle can be queued.
 */
export class Brochure {
  state: BrochureState = "down";
  layer: Layer = "real";
  transitionTicks = 0;
  queuedToggle = false;
  denied = false;
  deniedTicks = 0;

  get transitioning(): boolean {
    return this.state === "raising" || this.state === "lowering";
  }

  toggle(allowed: boolean): boolean {
    if (!allowed) {
      this.denied = true;
      this.deniedTicks = BROCHURE_DENIED_TICKS;
      return false;
    }

    if (this.transitioning) {
      if (!this.queuedToggle) this.queuedToggle = true;
      return false;
    }

    if (this.state === "down") {
      this.beginRaise();
      return true;
    }

    this.beginLower();
    return true;
  }

  step(): void {
    if (this.deniedTicks > 0) this.deniedTicks -= 1;
    if (this.transitionTicks > 0) {
      this.transitionTicks -= 1;
      if (this.transitionTicks === 0) {
        this.state = this.state === "raising" ? "up" : "down";
        if (this.queuedToggle) {
          this.queuedToggle = false;
          if (this.state === "up") this.beginLower();
          else this.beginRaise();
        }
      }
    }
  }

  forceLower(): void {
    if (this.state === "down" || this.state === "lowering") return;
    this.state = "lowering";
    this.layer = "real";
    this.transitionTicks = BROCHURE_TRANSITION_TICKS;
    this.queuedToggle = false;
  }

  forceLayer(layer: Layer): void {
    if (layer === "real") {
      this.forceLower();
      return;
    }
    if (this.state === "up" || this.state === "raising") return;
    this.state = "raising";
    this.layer = "print";
    this.transitionTicks = BROCHURE_TRANSITION_TICKS;
    this.queuedToggle = false;
  }

  reset(): void {
    this.state = "down";
    this.layer = "real";
    this.transitionTicks = 0;
    this.queuedToggle = false;
    this.denied = false;
    this.deniedTicks = 0;
  }

  private beginRaise(): void {
    this.state = "raising";
    this.layer = "print";
    this.transitionTicks = BROCHURE_TRANSITION_TICKS;
  }

  private beginLower(): void {
    this.state = "lowering";
    this.layer = "real";
    this.transitionTicks = BROCHURE_TRANSITION_TICKS;
  }
}
