import {
  CORNER_CORRECTION,
  MAX_FALL_STEP,
  TILE_SIZE,
} from "./constants";
import type { LevelGeometry, TileKind } from "./types";

export interface CollisionBody {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  grounded: boolean;
}

export interface SolidRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function tileAt(
  geometry: LevelGeometry,
  tx: number,
  ty: number,
): TileKind {
  if (tx < 0 || ty < 0 || tx >= geometry.tiles[0].length || ty >= geometry.tiles.length) {
    return "empty";
  }
  return geometry.tiles[ty][tx];
}

export function overlaps(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function overlapsSolid(
  geometry: LevelGeometry,
  x: number,
  y: number,
  w: number,
  h: number,
  solids: SolidRect[] = [],
): boolean {
  const tile = geometry.tileSize;
  const minTx = Math.floor(x / tile);
  const maxTx = Math.floor((x + w - 0.001) / tile);
  const minTy = Math.floor(y / tile);
  const maxTy = Math.floor((y + h - 0.001) / tile);

  for (let ty = minTy; ty <= maxTy; ty += 1) {
    for (let tx = minTx; tx <= maxTx; tx += 1) {
      if (tileAt(geometry, tx, ty) !== "solid") continue;
      if (overlaps(x, y, w, h, tx * tile, ty * tile, tile, tile)) {
        return true;
      }
    }
  }

  for (const solid of solids) {
    if (overlaps(x, y, w, h, solid.x, solid.y, solid.w, solid.h)) {
      return true;
    }
  }
  return false;
}

/**
 * X first, then Y. Horizontal movement ignores one-way platforms.
 */
export function moveX(
  geometry: LevelGeometry,
  body: CollisionBody,
  dx: number,
  solids: SolidRect[] = [],
): boolean {
  if (dx === 0) return false;

  const tile = geometry.tileSize;
  body.x += dx;

  const minTx = Math.floor(body.x / tile);
  const maxTx = Math.floor((body.x + body.w - 0.001) / tile);
  const minTy = Math.floor(body.y / tile);
  const maxTy = Math.floor((body.y + body.h - 0.001) / tile);

  let hit = false;
  for (let ty = minTy; ty <= maxTy && !hit; ty += 1) {
    for (let tx = minTx; tx <= maxTx; tx += 1) {
      if (tileAt(geometry, tx, ty) !== "solid") continue;
      if (!overlaps(body.x, body.y, body.w, body.h, tx * tile, ty * tile, tile, tile)) {
        continue;
      }

      if (dx > 0) {
        body.x = tx * tile - body.w;
      } else {
        body.x = (tx + 1) * tile;
      }
      body.vx = 0;
      hit = true;
      break;
    }
  }

  for (let pass = 0; pass < 4; pass += 1) {
    let resolved = false;
    for (const solid of solids) {
      if (!overlaps(body.x, body.y, body.w, body.h, solid.x, solid.y, solid.w, solid.h)) {
        continue;
      }
      body.x = dx > 0 ? solid.x - body.w : solid.x + solid.w;
      body.vx = 0;
      hit = true;
      resolved = true;
    }
    if (!resolved) break;
  }

  body.x = Math.max(0, Math.min(body.x, geometry.width - body.w));
  return hit;
}

/**
 * Vertical movement is split so a terminal-velocity fall cannot tunnel a
 * 16 px floor. One-way platforms only stop downward movement from above.
 */
export function moveY(
  geometry: LevelGeometry,
  body: CollisionBody,
  dy: number,
  solids: SolidRect[] = [],
): boolean {
  const tile = geometry.tileSize;
  const steps = Math.max(1, Math.ceil(Math.abs(dy) / MAX_FALL_STEP));
  const stepDy = dy / steps;
  let grounded = false;
  let hitCeiling = false;

  outer: for (let step = 0; step < steps; step += 1) {
    const previousBottom = body.y + body.h;
    body.y += stepDy;

    const minTx = Math.floor(body.x / tile);
    const maxTx = Math.floor((body.x + body.w - 0.001) / tile);
    const minTy = Math.floor(body.y / tile);
    const maxTy = Math.floor((body.y + body.h - 0.001) / tile);

    if (stepDy > 0) {
      for (let ty = minTy; ty <= maxTy; ty += 1) {
        for (let tx = minTx; tx <= maxTx; tx += 1) {
          const kind = tileAt(geometry, tx, ty);
          if (kind !== "solid" && kind !== "oneway") continue;
          if (!overlaps(body.x, body.y, body.w, body.h, tx * tile, ty * tile, tile, tile)) {
            continue;
          }
          if (kind === "oneway" && previousBottom > ty * tile + 0.01) {
            continue;
          }

          body.y = ty * tile - body.h;
          body.vy = 0;
          grounded = true;
          break outer;
        }
      }

      for (const solid of solids) {
        if (!overlaps(body.x, body.y, body.w, body.h, solid.x, solid.y, solid.w, solid.h)) {
          continue;
        }
        if (previousBottom > solid.y + 0.01) continue;
        body.y = solid.y - body.h;
        body.vy = 0;
        grounded = true;
        break outer;
      }
    } else if (stepDy < 0) {
      for (let ty = maxTy; ty >= minTy; ty -= 1) {
        for (let tx = minTx; tx <= maxTx; tx += 1) {
          if (tileAt(geometry, tx, ty) !== "solid") continue;
          if (!overlaps(body.x, body.y, body.w, body.h, tx * tile, ty * tile, tile, tile)) {
            continue;
          }

          if (tryCornerCorrection(geometry, body, solids)) {
            break;
          }

          body.y = (ty + 1) * tile;
          body.vy = 0;
          hitCeiling = true;
          break outer;
        }
      }

      for (const solid of solids) {
        if (!overlaps(body.x, body.y, body.w, body.h, solid.x, solid.y, solid.w, solid.h)) {
          continue;
        }
        if (tryCornerCorrection(geometry, body, solids)) {
          break;
        }
        body.y = solid.y + solid.h;
        body.vy = 0;
        hitCeiling = true;
        break outer;
      }
    }
  }

  body.grounded = grounded;
  return hitCeiling;
}

function tryCornerCorrection(
  geometry: LevelGeometry,
  body: CollisionBody,
  solids: SolidRect[] = [],
): boolean {
  for (let distance = 1; distance <= CORNER_CORRECTION; distance += 1) {
    for (const direction of [-1, 1] as const) {
      const x = body.x + direction * distance;
      if (x < 0 || x + body.w > geometry.width) continue;
      if (!overlapsSolid(geometry, x, body.y, body.w, body.h, solids)) {
        body.x = x;
        return true;
      }
    }
  }
  return false;
}
