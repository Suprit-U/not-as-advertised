import { describe, expect, it } from "vitest";
import { Vfx } from "../../src/phaser/vfx";
import { DEFAULT_SETTINGS, type GameSettings } from "../../src/sim/settings";

const player = { x: 40, y: 100 };

function settings(overrides: Partial<GameSettings> = {}): GameSettings {
  return { ...DEFAULT_SETTINGS, ...overrides };
}

describe("vfx budgets and accessibility", () => {
  it("never exceeds 64 live particles across bursts and confetti", () => {
    const vfx = new Vfx();

    for (let burst = 0; burst < 10; burst += 1) {
      vfx.onDeath(settings(), player);
      vfx.onJump(settings(), player);
    }
    expect(vfx.particleCount).toBeLessThanOrEqual(64);

    vfx.onComplete(settings());
    expect(vfx.particleCount).toBeLessThanOrEqual(64);

    for (let burst = 0; burst < 10; burst += 1) {
      vfx.onExit(settings(), player);
    }
    expect(vfx.particleCount).toBeLessThanOrEqual(64);
  });

  it("removes squash, death offset, and bursts at zero shake", () => {
    const vfx = new Vfx();
    vfx.onDeath(settings({ shake: 0 }), player);
    vfx.onJump(settings({ shake: 0 }), player);

    expect(vfx.particleCount).toBe(0);
    expect(vfx.playerOffset()).toBe(0);
    expect(vfx.playerTransform()).toEqual({ sx: 1, sy: 1, ox: 0, oy: 0 });
  });

  it("suppresses motion transforms under reduced motion", () => {
    const vfx = new Vfx();
    vfx.onDeath(settings({ reducedMotion: true }), player);
    vfx.onJump(settings({ reducedMotion: true }), player);

    expect(vfx.playerOffset()).toBe(0);
    expect(vfx.playerTransform()).toEqual({ sx: 1, sy: 1, ox: 0, oy: 0 });
  });

  it("keeps squash offsets inside two pixels", () => {
    const vfx = new Vfx();
    vfx.onJump(settings(), player);

    const transform = vfx.playerTransform();
    expect(Math.abs(transform.ox)).toBeLessThanOrEqual(2);
    expect(Math.abs(transform.oy)).toBeLessThanOrEqual(2);
  });
});
