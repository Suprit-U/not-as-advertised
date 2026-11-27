import {
  METER_DRAIN_PER_TICK,
  METER_EMPTY_LOCK_TICKS,
  METER_MAX,
  METER_REFILL_DELAY_TICKS,
  METER_REFILL_PER_TICK,
} from "./constants";
import type { BrochureState } from "./types";

/**
 * Benefit-of-the-doubt meter. Tick-driven so pause and fixed-step simulation
 * freeze it exactly. The only resource in the MVP.
 */
export class Meter {
  value = METER_MAX;
  lockoutTicks = 0;
  refillDelayTicks = 0;
  lastState: BrochureState = "down";

  get locked(): boolean {
    return this.lockoutTicks > 0;
  }

  get empty(): boolean {
    return this.value <= 0;
  }

  step(state: BrochureState): void {
    if (this.lockoutTicks > 0) this.lockoutTicks -= 1;

    if (state === "up") {
      const before = this.value;
      this.value = Math.max(0, this.value - METER_DRAIN_PER_TICK);
      this.refillDelayTicks = METER_REFILL_DELAY_TICKS;
      if (before > 0 && this.value <= 0 && this.lockoutTicks === 0) {
        this.value = 0;
        this.lockoutTicks = METER_EMPTY_LOCK_TICKS;
      }
    } else if (state === "down") {
      if (this.lastState !== "down") {
        this.refillDelayTicks = METER_REFILL_DELAY_TICKS;
      }
      if (this.refillDelayTicks > 0) {
        this.refillDelayTicks -= 1;
      } else {
        this.value = Math.min(METER_MAX, this.value + METER_REFILL_PER_TICK);
      }
    }

    this.lastState = state;
  }

  reset(): void {
    this.value = METER_MAX;
    this.lockoutTicks = 0;
    this.refillDelayTicks = 0;
    this.lastState = "down";
  }
}
