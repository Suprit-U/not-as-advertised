import type { TickInput } from "./types";

export const NO_INPUT: TickInput = {
  left: false,
  right: false,
  jumpPressed: false,
  jumpHeld: false,
  brochurePressed: false,
  pausePressed: false,
  restartPressed: false,
};

export function makeInput(partial: Partial<TickInput> = {}): TickInput {
  return { ...NO_INPUT, ...partial };
}
