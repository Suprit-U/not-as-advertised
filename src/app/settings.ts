/**
 * App-facing settings entry point. The simulation owns the persisted shape;
 * this module keeps browser/audio code from importing the sim package directly.
 */
export {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  defaultSettingsStorage,
  loadSettings,
  saveSettings,
  sanitizeSettings,
} from "../sim/settings";
export type { BrochureMode, GameSettings, SettingsStorage } from "../sim/settings";
