export const STEP_SECONDS = 1 / 60;
export const MAX_CATCHUP_STEPS = 5;

export const TILE_SIZE = 16;
export const ROOM_WIDTH = 480;
export const ROOM_HEIGHT = 270;
export const GRID_WIDTH = 30;
export const GRID_HEIGHT = 17;

export const PLAYER_WIDTH = 12;
export const PLAYER_HEIGHT = 22;

export const RUN_SPEED = 105;
export const GROUND_ACCEL = 900;
export const GROUND_DECEL = 1400;
export const AIR_ACCEL = 650;
export const GRAVITY = 1150;
export const JUMP_VELOCITY = -310;
export const JUMP_CUT = 0.45;
export const TERMINAL_VELOCITY = 430;
export const MAX_FALL_STEP = 4;
export const CORNER_CORRECTION = 3;

export const COYOTE_TICKS = 6;
export const JUMP_BUFFER_TICKS = 8;

export const DEATH_HITSTOP_TICKS = 4;
export const DEATH_FLASH_TICKS = 6;
export const RESPAWN_TICKS = 18;
export const CONTROL_TICKS = 21;

export const BROCHURE_TRANSITION_TICKS = 6;
export const BROCHURE_DENIED_TICKS = 6;

export const METER_MAX = 3.0;
export const METER_DRAIN_PER_SECOND = 0.9;
export const METER_REFILL_PER_SECOND = 0.35;
export const METER_REFILL_DELAY_TICKS = 24;
export const METER_EMPTY_LOCK_TICKS = 36;
export const METER_DRAIN_PER_TICK = METER_DRAIN_PER_SECOND / 60;
export const METER_REFILL_PER_TICK = METER_REFILL_PER_SECOND / 60;


export const COLORS = {
  ink: 0x101820,
  shadow: 0x2e3a42,
  reality: 0x55636b,
  paper: 0xf4ebdd,
  sky: 0x7fc8d8,
  sun: 0xf2c14e,
  hazard: 0xd1495b,
  meter: 0x8e7dbe,
} as const;
