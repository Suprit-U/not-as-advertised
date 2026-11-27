import { GRID_HEIGHT, GRID_WIDTH, PLAYER_HEIGHT, ROOM_HEIGHT, ROOM_WIDTH, TILE_SIZE } from "../sim/constants";
import type { TrapAction, TrapDefinition, TrapEntity } from "../sim/trap";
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
  entities: TrapEntity[];
  traps: TrapDefinition[];
  brochureAllowed: boolean;
}

export interface ManifestRoom {
  id: string;
  title: string;
  par: number;
}

export function validateManifest(manifest: readonly ManifestRoom[], availableIds: readonly string[]): void {
  const available = new Set(availableIds);
  const seen = new Set<string>();
  for (const room of manifest) {
    if (!room.id || seen.has(room.id)) {
      throw new Error(`Manifest room id is missing or duplicated: ${room.id}`);
    }
    if (!available.has(room.id)) {
      throw new Error(`Manifest room does not exist: ${room.id}`);
    }
    if (!(room.par > 0)) {
      throw new Error(`Manifest room par must be positive: ${room.id}`);
    }
    seen.add(room.id);
  }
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

function normalizeEntity(entity: LevelEntity): TrapEntity {
  const solid = entity.type === "platform" || entity.type === "mover";
  return {
    id: entity.id,
    type: entity.type,
    x: entity.x * TILE_SIZE,
    y: entity.y * TILE_SIZE,
    w: entity.w * TILE_SIZE,
    h: entity.h * TILE_SIZE,
    layer: entity.layer,
    active: entity.active,
    solid,
    hazard: entity.type === "hazard",
  };
}

function walkActions(actions: TrapAction[], visit: (action: TrapAction) => void): void {
  for (const action of actions) {
    visit(action);
    if (action.type === "sequence") {
      walkActions(action.steps, visit);
    } else if (action.type === "condition") {
      walkActions(action.then, visit);
      if (action.else) walkActions(action.else, visit);
    }
  }
}

function validateTrap(
  trap: TrapDefinition,
  entityById: Map<string, TrapEntity>,
): void {
  walkActions(trap.primitives, (action) => {
    if (action.type === "trigger") {
      const [x, y, w, h] = action.shape;
      if (x + w > GRID_WIDTH || y + h > GRID_HEIGHT) {
        throw new Error(`Trap ${trap.id} trigger is outside the room.`);
      }
      if (action.layer && trap.layer !== "both" && action.layer !== "both" && action.layer !== trap.layer) {
        throw new Error(`Trap ${trap.id} trigger layer does not match its binding.`);
      }
    }

    if (action.type === "spawner" && action.layer && trap.layer !== "both" && action.layer !== "both" && action.layer !== trap.layer) {
      throw new Error(`Trap ${trap.id} spawner layer does not match its binding.`);
    }

    if (action.type !== "mover" && action.type !== "toggle") return;
    if (action.target === "brochure") return;

    const target = entityById.get(action.target);
    if (!target) {
      throw new Error(`Trap ${trap.id} targets missing entity ${action.target}.`);
    }
    if (trap.layer !== "both" && target.layer !== "both" && target.layer !== trap.layer) {
      throw new Error(`Trap ${trap.id} cannot target ${action.target} on the missing layer.`);
    }
  });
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

  const allEntities = [...data.entities, ...realEntities, ...printEntities];
  const entityById = new Map<string, TrapEntity>();
  for (const entity of allEntities) {
    if (entityById.has(entity.id)) {
      throw new Error(`Duplicate entity id ${entity.id}.`);
    }
    entityById.set(entity.id, normalizeEntity(entity));
  }

  const trapIds = new Set<string>();
  const traps: TrapDefinition[] = data.traps;
  for (const trap of traps) {
    if (trapIds.has(trap.id)) {
      throw new Error(`Duplicate trap id ${trap.id}.`);
    }
    trapIds.add(trap.id);
    validateTrap(trap, entityById);
  }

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
    entities: [...entityById.values()],
    traps,
    brochureAllowed: data.meta.brochureAllowed,
  };
}
