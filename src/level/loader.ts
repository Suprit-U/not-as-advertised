import { GRID_HEIGHT, GRID_WIDTH, PLAYER_HEIGHT, ROOM_HEIGHT, ROOM_WIDTH, TILE_SIZE } from "../sim/constants";
import type { LevelGeometry, TileKind, Vec2 } from "../sim/types";
import { levelSchema, type LevelData } from "./schema";

export interface LoadedLevel {
  data: LevelData;
  geometry: LevelGeometry;
  spawn: Vec2;
  exit: Vec2;
}

function parseRows(rows: string[], printLayer: boolean): TileKind[][] {
  return rows.map((row) =>
    [...row].map((char): TileKind => {
      switch (char) {
        case "#":
          return "solid";
        case "=":
          return "oneway";
        case "^":
          return "spike";
        case "~":
          return printLayer ? "solid" : "empty";
        case "x":
          return printLayer ? "spike" : "empty";
        default:
          return "empty";
      }
    }),
  );
}

export function parseLevel(raw: unknown): LoadedLevel {
  const data = levelSchema.parse(raw);

  if (data.grid.w !== GRID_WIDTH || data.grid.h !== GRID_HEIGHT || data.grid.tile !== TILE_SIZE) {
    throw new Error("Level grid does not match the 30x17 / 16 px room contract.");
  }

  const spawnEntities = data.entities.filter((entity) => entity.type === "spawn");
  const exitEntities = data.entities.filter((entity) => entity.type === "exit");
  if (spawnEntities.length !== 1) {
    throw new Error(`Expected exactly one spawn, found ${spawnEntities.length}.`);
  }
  if (exitEntities.length !== 1) {
    throw new Error(`Expected exactly one exit, found ${exitEntities.length}.`);
  }

  const spawnEntity = spawnEntities[0];
  const exitEntity = exitEntities[0];
  if (!spawnEntity || !exitEntity) {
    throw new Error("Spawn or exit missing.");
  }

  const spawn: Vec2 = {
    x: spawnEntity.x * TILE_SIZE,
    y: spawnEntity.y * TILE_SIZE - PLAYER_HEIGHT,
  };
  const exit: Vec2 = {
    x: exitEntity.x * TILE_SIZE,
    y: exitEntity.y * TILE_SIZE,
  };

  const geometry: LevelGeometry = {
    width: ROOM_WIDTH,
    height: ROOM_HEIGHT,
    tileSize: TILE_SIZE,
    tiles: parseRows(data.layers.real, false),
  };

  return { data, geometry, spawn, exit };
}
