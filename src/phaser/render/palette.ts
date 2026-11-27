import { COLORS } from "../../sim/constants";

export interface Palette {
  ink: number;
  shadow: number;
  reality: number;
  paper: number;
  sky: number;
  sun: number;
  hazard: number;
  meter: number;
}

export const DEFAULT_PALETTE: Palette = { ...COLORS };

/** Okabe–Ito-inspired hues plus shape tells keep traps readable without red/green. */
export const COLOURBLIND_PALETTE: Palette = {
  ...COLORS,
  reality: 0x5a5a5a,
  sky: 0x56b4e9,
  sun: 0x0072b2,
  hazard: 0xd55e00,
  meter: 0x009e73,
};

export function paletteFor(colourblind: boolean): Palette {
  return colourblind ? COLOURBLIND_PALETTE : DEFAULT_PALETTE;
}
