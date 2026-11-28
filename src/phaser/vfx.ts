import type Phaser from "phaser";
import { PLAYER_HEIGHT, PLAYER_WIDTH, ROOM_HEIGHT, ROOM_WIDTH } from "../sim/constants";
import type { GameSettings } from "../sim/settings";
import { DEFAULT_PALETTE, type Palette } from "./render/palette";

type Shape = "square" | "circle" | "triangle";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  shape: Shape;
}

interface Point {
  x: number;
  y: number;
}

const MAX_PARTICLES = 64;
const MAX_CONFETTI = 24;

/**
 * Small, deterministic Phaser-layer effects. Nothing here can move the player:
 * squash and death offsets are clamped to two pixels.
 */
export class Vfx {
  private particles: Particle[] = [];
  private confetti: Particle[] = [];
  private palette: Palette = DEFAULT_PALETTE;
  private reducedMotion = false;
  private colourblind = false;
  private shake = 100;
  private flutterTicks = 0;
  private deathFlashTicks = 0;
  private squashTicks = 0;
  private squashKind: "jump" | "land" = "jump";
  private seed = 0x12345678;

  configure(settings: GameSettings): void {
    this.reducedMotion = settings.reducedMotion;
    this.colourblind = settings.colourblind;
    this.shake = Math.min(100, Math.max(0, settings.shake));
  }

  onJump(settings: GameSettings, player: Point): void {
    this.configure(settings);
    this.squashTicks = 3;
    this.squashKind = "jump";
    this.burst(
      this.palette.paper,
      this.effectCount(this.reducedMotion ? 2 : 4),
      player.x + PLAYER_WIDTH / 2,
      player.y + PLAYER_HEIGHT,
      0.9,
    );
  }

  onLand(settings: GameSettings, player: Point): void {
    this.configure(settings);
    this.squashTicks = 3;
    this.squashKind = "land";
    this.burst(
      this.palette.shadow,
      this.effectCount(this.reducedMotion ? 2 : 4),
      player.x + PLAYER_WIDTH / 2,
      player.y + PLAYER_HEIGHT - 2,
      0.55,
    );
  }

  onBrochure(settings: GameSettings): void {
    this.configure(settings);
    this.flutterTicks = 6;
  }

  onDeath(settings: GameSettings, player: Point): void {
    this.configure(settings);
    this.deathFlashTicks = 2;
    this.burst(
      this.palette.hazard,
      this.effectCount(this.reducedMotion ? 8 : 16),
      player.x + PLAYER_WIDTH / 2,
      player.y + PLAYER_HEIGHT / 2,
      1.6,
    );
  }

  onReprint(settings: GameSettings): void {
    this.configure(settings);
    this.flutterTicks = 6;
  }

  onExit(settings: GameSettings, player: Point): void {
    this.configure(settings);
    this.burst(
      this.palette.sun,
      this.effectCount(this.reducedMotion ? 4 : 8),
      player.x + PLAYER_WIDTH / 2,
      player.y + PLAYER_HEIGHT / 2,
      1.1,
    );
  }

  onComplete(settings: GameSettings): void {
    this.configure(settings);
    const room = MAX_PARTICLES - this.particles.length - this.confetti.length;
    const requested = this.effectCount(this.reducedMotion ? 12 : MAX_CONFETTI);
    const count = Math.min(requested, Math.max(0, room));
    for (let index = 0; index < count; index += 1) {
      this.confetti.push({
        x: 40 + this.rng() * (ROOM_WIDTH - 80),
        y: -8 - this.rng() * 40,
        vx: (this.rng() - 0.5) * 0.7,
        vy: 0.35 + this.rng() * 0.6,
        gravity: 0.015,
        life: 90 + Math.floor(this.rng() * 50),
        maxLife: 140,
        size: 2 + Math.floor(this.rng() * 3),
        color: [this.palette.sun, this.palette.paper, this.palette.hazard, this.palette.sky][
          Math.floor(this.rng() * 4)
        ] ?? this.palette.sun,
        shape: this.shape(),
      });
    }
  }

  step(settings: GameSettings): void {
    this.configure(settings);
    if (this.flutterTicks > 0) this.flutterTicks -= 1;
    if (this.deathFlashTicks > 0) this.deathFlashTicks -= 1;
    if (this.squashTicks > 0) this.squashTicks -= 1;
    this.updateParticles(this.particles);
    this.updateParticles(this.confetti);
  }

  /** Visual-only squash/stretch. Offsets stay below two pixels. */
  playerTransform(): { sx: number; sy: number; ox: number; oy: number } {
    if (this.reducedMotion || this.shake <= 0 || this.squashTicks <= 0) {
      return { sx: 1, sy: 1, ox: 0, oy: 0 };
    }
    const amount = 0.07 * (this.squashTicks / 3);
    if (this.squashKind === "jump") {
      return {
        sx: 1 - amount,
        sy: 1 + amount,
        ox: (PLAYER_WIDTH * amount) / 2,
        oy: -PLAYER_HEIGHT * amount,
      };
    }
    return {
      sx: 1 + amount,
      sy: 1 - amount,
      ox: -(PLAYER_WIDTH * amount) / 2,
      oy: PLAYER_HEIGHT * amount,
    };
  }

  playerOffset(): number {
    if (this.reducedMotion || this.shake <= 0 || this.deathFlashTicks <= 0) return 0;
    return this.deathFlashTicks % 2 === 0 ? 2 : -2;
  }

  /** Total live particles, used by tests to prove the 64-particle cap. */
  get particleCount(): number {
    return this.particles.length + this.confetti.length;
  }

  draw(
    graphics: Phaser.GameObjects.Graphics,
    palette: Palette,
    player: Point,
  ): void {
    this.palette = palette;

    for (const particle of this.particles) {
      this.drawParticle(graphics, particle);
    }
    for (const particle of this.confetti) {
      this.drawParticle(graphics, particle);
    }

    if (this.flutterTicks > 0 && !this.reducedMotion) {
      const progress = 6 - this.flutterTicks;
      for (let index = 0; index < 6; index += 1) {
        const drift = Math.sin(progress * 0.9 + index * 0.8) * 2;
        const x = player.x + 2 + (index % 3) * 4 + drift;
        const y = player.y - 2 + Math.floor(index / 3) * 5 - progress * 0.8;
        graphics.fillStyle(palette.paper, 0.55 - index * 0.04);
        graphics.fillRect(x, y, 4, 5);
        graphics.lineStyle(1, palette.shadow, 0.25);
        graphics.strokeRect(x + 0.5, y + 0.5, 3, 4);
      }
    }

    if (this.deathFlashTicks > 0 && !this.reducedMotion) {
      graphics.fillStyle(palette.paper, 0.22);
      graphics.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
    }
  }

  private updateParticles(list: Particle[]): void {
    for (let index = list.length - 1; index >= 0; index -= 1) {
      const particle = list[index];
      if (!particle) continue;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += particle.gravity;
      particle.life -= 1;
      if (particle.life <= 0) list.splice(index, 1);
    }
  }

  private drawParticle(graphics: Phaser.GameObjects.Graphics, particle: Particle): void {
    const alpha = Math.max(0, Math.min(1, particle.life / particle.maxLife));
    graphics.fillStyle(particle.color, alpha);
    if (particle.shape === "circle") {
      graphics.fillCircle(particle.x, particle.y, particle.size);
    } else if (particle.shape === "triangle") {
      graphics.fillTriangle(
        particle.x,
        particle.y - particle.size,
        particle.x - particle.size,
        particle.y + particle.size,
        particle.x + particle.size,
        particle.y + particle.size,
      );
    } else {
      graphics.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
  }

  private effectCount(base: number): number {
    return Math.round(base * (this.shake / 100));
  }

  private burst(color: number, count: number, x: number, y: number, speed: number): void {
    const room = MAX_PARTICLES - this.particles.length - this.confetti.length;
    const total = Math.min(count, Math.max(0, room));
    for (let index = 0; index < total; index += 1) {
      const angle = this.rng() * Math.PI * 2;
      const velocity = (0.4 + this.rng()) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 0.4,
        gravity: 0.045,
        life: 18 + Math.floor(this.rng() * 18),
        maxLife: 36,
        size: 1 + Math.floor(this.rng() * 2),
        color,
        shape: this.shape(),
      });
    }
  }

  private shape(): Shape {
    if (!this.colourblind) return this.rng() > 0.35 ? "square" : "circle";
    const roll = this.rng();
    if (roll < 0.34) return "square";
    if (roll < 0.67) return "circle";
    return "triangle";
  }

  private rng(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 0xffffffff;
  }
}
