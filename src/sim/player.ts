import {
  AIR_ACCEL,
  COYOTE_TICKS,
  GRAVITY,
  GROUND_ACCEL,
  GROUND_DECEL,
  JUMP_BUFFER_TICKS,
  JUMP_CUT,
  JUMP_VELOCITY,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  RUN_SPEED,
  STEP_SECONDS,
  TERMINAL_VELOCITY,
} from "./constants";
import { moveX, moveY, type CollisionBody, type SolidRect } from "./collision";
import type { LevelGeometry, PlayerState, TickInput, Vec2 } from "./types";

export function createPlayer(spawn: Vec2): PlayerState {
  return {
    x: spawn.x,
    y: spawn.y,
    vx: 0,
    vy: 0,
    grounded: false,
    facing: 1,
    coyoteTicks: 0,
    bufferTicks: 0,
    jumpCutApplied: false,
  };
}

export function resetPlayer(player: PlayerState, spawn: Vec2): void {
  player.x = spawn.x;
  player.y = spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  player.facing = 1;
  player.coyoteTicks = 0;
  player.bufferTicks = 0;
  player.jumpCutApplied = false;
}

function approach(current: number, target: number, delta: number): number {
  if (current < target) return Math.min(current + delta, target);
  if (current > target) return Math.max(current - delta, target);
  return target;
}

/**
 * One deterministic player tick. No browser time, no Phaser, no RNG.
 */
export function stepPlayer(
  player: PlayerState,
  geometry: LevelGeometry,
  input: TickInput,
  solids: SolidRect[] = [],
): void {
  const wasGrounded = player.grounded;
  let jumpedThisTick = false;

  if (input.jumpPressed) {
    player.bufferTicks = JUMP_BUFFER_TICKS;
  } else if (player.bufferTicks > 0) {
    player.bufferTicks -= 1;
  }

  if (wasGrounded) {
    player.coyoteTicks = COYOTE_TICKS;
  } else if (player.coyoteTicks > 0) {
    player.coyoteTicks -= 1;
  }

  const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const targetSpeed = direction * RUN_SPEED;
  if (direction !== 0) {
    player.facing = direction > 0 ? 1 : -1;
    player.vx = approach(
      player.vx,
      targetSpeed,
      (wasGrounded ? GROUND_ACCEL : AIR_ACCEL) * STEP_SECONDS,
    );
  } else {
    player.vx = approach(
      player.vx,
      0,
      (wasGrounded ? GROUND_DECEL : AIR_ACCEL) * STEP_SECONDS,
    );
  }

  if (player.bufferTicks > 0 && player.coyoteTicks > 0) {
    player.vy = JUMP_VELOCITY;
    player.grounded = false;
    player.coyoteTicks = 0;
    player.bufferTicks = 0;
    player.jumpCutApplied = false;
    jumpedThisTick = true;
  }

  if (!input.jumpHeld && player.vy < 0 && !player.jumpCutApplied) {
    player.vy *= JUMP_CUT;
    player.jumpCutApplied = true;
  }

  // Half gravity on the launch tick places the impulse at the tick midpoint.
  // With -310 px/s and 1150 px/s² this yields the documented ~42 px peak.
  player.vy = Math.min(
    player.vy + (jumpedThisTick ? GRAVITY * 0.5 : GRAVITY) * STEP_SECONDS,
    TERMINAL_VELOCITY,
  );

  const body: CollisionBody = {
    x: player.x,
    y: player.y,
    w: PLAYER_WIDTH,
    h: PLAYER_HEIGHT,
    vx: player.vx,
    vy: player.vy,
    grounded: player.grounded,
  };

  moveX(geometry, body, player.vx * STEP_SECONDS, solids);
  moveY(geometry, body, player.vy * STEP_SECONDS, solids);

  player.x = body.x;
  player.y = body.y;
  player.vx = body.vx;
  player.vy = body.vy;
  player.grounded = body.grounded;

  if (player.grounded) {
    player.coyoteTicks = COYOTE_TICKS;
  }

  player.x = Math.max(0, Math.min(player.x, geometry.width - PLAYER_WIDTH));
  player.y = Math.max(0, player.y);
}
