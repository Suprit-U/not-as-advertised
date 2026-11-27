import { GRID_HEIGHT, GRID_WIDTH, PLAYER_HEIGHT, ROOM_HEIGHT, ROOM_WIDTH, TILE_SIZE } from "../sim/constants";
import type { Layer, LevelGeometry, TileKind, Vec2 } from "../sim/types";
import { levelSchema, type LevelData, type LevelEntity, type LevelLayer } from "./schema";

export interface LoadedLevel {
  data: LevelData;
  geometry: LevelGeometry;
  printGeometry: LevelGeometry;
  spawn: Vec2;
  exit: Vec2;
  layerEntities: {
    real: LevelEntity[];
    print: LevelEntity[];
  };
  brochureAllowed: boolean;
}

function layerTiles(layer: LevelLayer): string[] {
  return Array.isArray(layer) ? layer : layer.tiles;
}

function layerEntities(layer: LevelLayer): LevelEntity[] {
  return Array.isArray(layer) ? [] : layer.entities;
}

function parseRows(rows: string[], layer: Layer): TileKind[][] {
  return rows.map((row) =>
    [...row].map((char): TileKind => {
      switch (char) {
        case "#":
          return "solid";
        case "=":
          return "oneway";
        case "^":
          return layer === "real" ? "spike" : "empty";
        case "~":
          return layer === "print" ? "solid" : "empty";
        case "x":
          return layer === "real" ? "spike" : "empty";
        default:
          return "empty";
      }
    }),
  );
}

function geometryFrom(rows: string[], layer: Layer): LevelGeometry {
  return {
    width: ROOM_WIDTH,
    height: ROOM_HEIGHT,
    tileSize: TILE_SIZE,
    tiles: parseRows(rows, layer),
  };
}

export function parseLevel(raw: unknown): LoadedLevel {
  const data = levelSchema.parse(raw);

  if (data.grid.w !== GRID_WIDTH || data.grid.h !== GRID_HEIGHT || data.grid.tile !== TILE_SIZE) {
    throw new Error("Level grid does not match the 30x17 / 16 px room contract.");
  }

  const realRows = layerTiles(data.layers.real);
  const printRows = layerTiles(data.layers.print);
  const realEntities = layerEntities(data.layers.real);
  const printEntities = layerEntities(data.layers.print);

  if (printRows.some((row) => /[\^x]/.test(row))) {
    throw new Error("Print layer cannot contain hazards; hazards are real-only.");
  }

  for (const entity of printEntities) {
    if (entity.type === "exit") {
      throw new Error("Exit must be real in both layers; print-only exit is invalid.");
    }
    if (entity.type === "hazard") {
      throw new Error("Print layer cannot contain hazards; hazards are real-only.");
    }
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
  if (exitEntity.layer === "print") {
    throw new Error("Exit must be real in both layers; print-only exit is invalid.");
  }

  const spawn: Vec2 = {
    x: spawnEntity.x * TILE_SIZE,
    y: spawnEntity.y * TILE_SIZE - PLAYER_HEIGHT,
  };
  const exit: Vec2 = {
    x: exitEntity.x * TILE_SIZE,
    y: exitEntity.y * TILE_SIZE,
  };

  return {
    data,
    geometry: geometryFrom(realRows, "real"),
    printGeometry: geometryFrom(printRows, "print"),
    spawn,
    exit,
    layerEntities: {
      real: realEntities,
      print: printEntities,
    },
    brochureAllowed: data.meta.brochureAllowed,
  };
}
