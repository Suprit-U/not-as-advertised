import { MAX_CATCHUP_STEPS, STEP_SECONDS } from "./constants";

/**
 * Fixed-step accumulator. It owns no browser clock: the host passes elapsed
 * seconds, which keeps the loop deterministic and unit-testable in Node.
 */
export class FixedStepClock {
  private accumulator = 0;
  private paused = false;

  get pendingSeconds(): number {
    return this.accumulator;
  }

  get isPaused(): boolean {
    return this.paused;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) this.accumulator = 0;
  }

  reset(): void {
    this.accumulator = 0;
  }

  /**
   * Returns the number of fixed steps to run. A long frame is capped at
   * MAX_CATCHUP_STEPS and the backlog is dropped instead of spiralling.
   */
  advance(elapsedSeconds: number): number {
    if (this.paused) return 0;

    const dt = Math.min(Math.max(elapsedSeconds, 0), 0.25);
    this.accumulator += dt;

    let steps = 0;
    while (
      this.accumulator >= STEP_SECONDS - 1e-9 &&
      steps < MAX_CATCHUP_STEPS
    ) {
      this.accumulator -= STEP_SECONDS;
      steps += 1;
    }

    if (steps === MAX_CATCHUP_STEPS && this.accumulator >= STEP_SECONDS - 1e-9) {
      this.accumulator = 0;
    }

    return steps;
  }
}
