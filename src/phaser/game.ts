import Phaser from "phaser";
import { ROOM_HEIGHT, ROOM_WIDTH } from "../sim/constants";
import { BootScene } from "./scenes/BootScene";
import { GameScene } from "./scenes/GameScene";
import { PreloadScene } from "./scenes/PreloadScene";
import { UiScene } from "./scenes/UiScene";

export function createGameConfig(): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.CANVAS,
    width: ROOM_WIDTH,
    height: ROOM_HEIGHT,
    parent: "game",
    backgroundColor: "#101820",
    banner: false,
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    scale: {
      mode: Phaser.Scale.NONE,
      width: ROOM_WIDTH,
      height: ROOM_HEIGHT,
    },
    render: {
      antialias: false,
      pixelArt: true,
      roundPixels: true,
    },
    fps: {
      target: 60,
      forceSetTimeOut: false,
    },
    scene: [BootScene, PreloadScene, GameScene, UiScene],
  };
}
