import Phaser from "phaser";
import { loadSettings } from "../../app/settings";
import type { AudioEngine } from "../../audio/AudioEngine";

export class BootScene extends Phaser.Scene {
  constructor(private readonly audio: AudioEngine) {
    super("Boot");
  }

  create(): void {
    // Apply persisted mixer values before any scene can make a sound.
    this.audio.applySettings(loadSettings());
    this.scene.start("Preload");
  }
}
