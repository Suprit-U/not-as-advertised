import type { TickInput } from "./types";

export const NO_INPUT: TickInput = {
  left: false,
  right: false,
  upPressed: false,
  downPressed: false,
  leftPressed: false,
  rightPressed: false,
  jumpPressed: false,
  jumpHeld: false,
  confirmPressed: false,
  brochurePressed: false,
  brochureHeld: false,
  pausePressed: false,
  cancelPressed: false,
  restartPressed: false,
};

export function makeInput(partial: Partial<TickInput> = {}): TickInput {
  return { ...NO_INPUT, ...partial };
}
