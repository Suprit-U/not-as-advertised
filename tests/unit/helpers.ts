import { GRID_HEIGHT, GRID_WIDTH, PLAYER_HEIGHT, ROOM_HEIGHT, ROOM_WIDTH, TILE_SIZE } from "../../src/sim/constants";
import { World } from "../../src/sim/world";
import type { LevelGeometry, TileKind, TickInput, Vec2 } from "../../src/sim/types";

export function makeGeometry(): LevelGeometry {
  return {
    width: ROOM_WIDTH,
    height: ROOM_HEIGHT,
    tileSize: TILE_SIZE,
    tiles: Array.from({ length: GRID_HEIGHT }, () =>
      Array.from({ length: GRID_WIDTH }, (): TileKind => "empty"),
    ),
  };
}

export function setTile(
  geometry: LevelGeometry,
  tx: number,
  ty: number,
  kind: TileKind,
): void {
  geometry.tiles[ty][tx] = kind;
}

export function fillRow(
  geometry: LevelGeometry,
  ty: number,
  from: number,
  to: number,
  kind: TileKind,
): void {
  for (let tx = from; tx <= to; tx += 1) {
    geometry.tiles[ty][tx] = kind;
  }
}

export function makeFloorWorld(spawn: Vec2 = { x: 48, y: 218 }): World {
  const geometry = makeGeometry();
  fillRow(geometry, 15, 0, GRID_WIDTH - 1, "solid");
  fillRow(geometry, 16, 0, GRID_WIDTH - 1, "solid");
  return new World({
    geometry,
    spawn,
    exit: { x: 432, y: 224 },
  });
}

export function stepN(world: World, count: number, input: TickInput): void {
  for (let i = 0; i < count; i += 1) {
    world.step(input);
  }
}

export function spawnTopLeft(tx: number, floorRow = 15): Vec2 {
  return { x: tx * TILE_SIZE, y: floorRow * TILE_SIZE - PLAYER_HEIGHT };
}
