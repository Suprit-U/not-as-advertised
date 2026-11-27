# Build Log

**Status:** living document. One section per build increment.

---

## BUILD-1 — M0 Foundation + M1 Move & Die

**Date:** 27 November 2026

**Scope.** Scaffold the Vite/TypeScript/Phaser app; build the engine-agnostic fixed-step simulation; add the player AABB, one-way platforms, coyote/buffer, jump and death/respawn; validate one greybox room from JSON; render it with Phaser Canvas at integer scale; prove the loop with unit and browser tests.

**Decisions.**

- **npm, not pnpm.** `pnpm` is not installed on this machine. The project uses npm 11.19.1 and commits `package-lock.json`; the scripts are package-manager neutral.
- **Phaser as a shell.** `src/sim` imports no Phaser. The scene owns input, the fixed clock, and drawing; `World` owns gameplay state.
- **Canvas, not WebGL.** `Phaser.CANVAS` at 480×270, integer CSS scale, pixel snapping. This matches the 2D art plan and avoids shader work.
- **Room is the checkpoint.** Death resets the room; no lives, no mid-level state.
- **Jump launch correction.** Applying gravity normally on the launch tick produced a 39.2 px peak from the documented −310 px/s impulse. The launch tick now uses half gravity, placing the impulse at the tick midpoint and producing a 41.8 px peak. The tuning table's impulse and gravity are unchanged.
- **Debug API for tests.** `window.__NAA__.getState()` exposes a read-only snapshot so Playwright can assert position, ground state, deaths, and control without inspecting pixels.

**Files added.**

- Root: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `index.html`.
- `src/main.ts`, `src/style.css`.
- `src/app/bootstrap.ts`, `src/app/debug.ts`.
- `src/phaser/game.ts`, `src/phaser/scenes/{Boot,Preload,Game,Ui}Scene.ts`, `src/phaser/input/ActionMap.ts`.
- `src/sim/{constants,types,input,clock,collision,player,world}.ts`.
- `src/level/{schema,loader}.ts`.
- `content/levels/greybox-01.json`.
- `tests/unit/{helpers,clock,collision,player,world,level}.test.ts`.
- `tests/e2e/game.spec.ts`.
- `.gitignore` additions for build and test output.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm install` | PASS | 43 packages, 0 vulnerabilities. |
| `npx playwright install chromium` | PASS | Chromium, headless shell, FFmpeg installed. |
| `npm run typecheck` | FAIL then PASS | First run: `PlayerState` lacked `w`/`h` for `CollisionBody`. Fixed with an explicit collision-body adapter in `stepPlayer`. |
| `npm test` | FAIL then PASS | First run: 24/25 passed; a corner-correction assertion compared a float exactly. Changed to `toBeCloseTo`. Final: 5 files, 25 tests passed. |
| `npm run test:e2e` | PASS | 1 Playwright test: canvas visible, no console/page errors, right movement, jump, spike death, respawn at spawn. |
| `npm run build` | PASS | 117 modules; JS 1,302.40 kB min / 349.75 kB gzip. Vite warns the chunk exceeds 500 kB minified. |

**Known issues.**

- The production bundle is 349.75 kB gzip, inside the 450 kB initial budget but above Vite's default warning threshold. Code-splitting is deferred until the Phaser custom build in M7.
- Only the greybox room exists. No brochure, meter, trap runtime, menus, save, audio, gamepad hardware test, touch, Tauri package, or final art yet.
- Gamepad mapping is implemented but has not been tested on physical hardware.
- The one-way and corner-correction paths are unit-tested; moving platforms are not implemented yet.
- The e2e suite runs Chromium only.

**Next phase.** BUILD-2 / M2: brochure state machine, print layer, three-star meter, and the first two-layer room. Do not start BUILD-2 in this increment.

---

## BUILD-2 — M2 Brochure, Layers, and Meter

**Date:** 27 November 2026

**Scope.** Add the brochure four-state machine, real/print collision layers, the three-star benefit-of-the-doubt meter, layer-aware level data and validation, the X/Shift/Y brochure input, print-palette rendering, and a three-star HUD. Keep the BUILD-1 movement, death, and retry loop green.

**Decisions.**

- **Collision commits at the start of a transition.** Raising sets `layer = print` on the first tick, then spends six ticks in `raising`; lowering sets `layer = real` immediately. The player never stands on a layer that changes underfoot at the end of a crossfade.
- **One queued toggle.** Presses during a transition queue at most one reversal. A second press is ignored. The queued reversal starts on the tick the first transition completes.
- **Meter is tick-based.** 3.0 stars, drain 0.015/tick (0.9/s) only in `up`, refill 0.005833/tick (0.35/s) after 24 ticks (0.4 s) in `down`, and 36-tick (0.6 s) lockout on empty. Empty forces a lower even if the target layer would overlap geometry.
- **Pause freezes the world, not just the renderer.** `World.setPaused(true)` makes `step()` a no-op, so meter, brochure, traps, and timers cannot advance on pause or document blur.
- **Denied is an Unphotographed hook, not a collision block.** A room with `meta.brochureAllowed: false` denies the raise and latches the `denied` state. A blocked swap due to overlapping target geometry is ignored without pretending the page was denied.
- **Layer data accepts two shapes.** A layer may stay a plain 17-row tile array (the BUILD-1 greybox) or become `{ tiles, entities }`. This adds layer-specific entities without breaking existing rooms.
- **Hazards are real-only.** `^` and `x` are spikes in the real layer and empty in print. `~` is a print-only solid. The validator rejects print tiles or print entities containing hazards.
- **Exit is real in both layers.** The top-level exit may be `real` or `both`; a `print` exit, or an exit entity inside the print layer, is rejected.
- **Greybox now proves the layer.** The real floor has a three-tile pit at x8–10; the print layer has a `~` bridge over it. The e2e test raises the brochure, crosses the bridge, lowers, then dies on the real spikes.

**Files added.**

- `src/sim/brochure.ts`, `src/sim/meter.ts`.
- `tests/unit/brochure.test.ts`, `tests/unit/meter.test.ts`.

**Files changed.**

- `src/sim/constants.ts`, `src/sim/types.ts`, `src/sim/world.ts`.
- `src/level/schema.ts`, `src/level/loader.ts`.
- `content/levels/greybox-01.json`.
- `src/phaser/scenes/GameScene.ts`, `src/phaser/scenes/UiScene.ts`, `src/phaser/input/ActionMap.ts`.
- `src/app/bootstrap.ts`.
- `tests/unit/world.test.ts`, `tests/unit/level.test.ts`, `tests/e2e/game.spec.ts`.
- `README.md`, this log.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean TypeScript across sim, Phaser shell, and tests. |
| `npm test` | PASS | 7 files, 41 tests. Covers brochure timings/queue/denial, meter drain/refill/delay/lockout/reset, pause, death reset, print bridge, schema layer pairs, print-only exit, print hazards, and all BUILD-1 tests. |
| `npm run test:e2e` | PASS | 1 Playwright test: canvas visible, zero console/page errors, move, jump, raise brochure, meter drains, cross print-only bridge, lower, die on spikes, respawn at spawn with meter reset. |
| `npm run build` | PASS | 119 modules; JS 1,307.05 kB min / 351.09 kB gzip. Vite warns the chunk exceeds 500 kB minified. |

**Failures and fixes.** No command failed in the final pass. Before running, the meter lockout test assumed the lockout re-armed while already empty; the meter now arms only when crossing from positive to zero. The vacuous meter pause test was replaced with a real `World.setPaused` test. The world denied test was added after separating Unphotographed denial from geometry-blocked swaps.

**Known issues.**

- Bundle is 351.09 kB gzip, still inside the 450 kB initial budget but above Vite's warning threshold; custom Phaser build is deferred to M7.
- Only one greybox room exists. Print-layer entities are schema/loader data, not a runtime entity system yet.
- No trap runtime, menus, save, audio, touch, Tauri package, moving platforms, or final art yet.
- Gamepad mapping is implemented but untested on physical hardware; e2e is Chromium-only.
- `denied` latches until room reset, which is intended for Unphotographed but has no dedicated visual yet.

**Next phase.** BUILD-3 / M3: trap runtime primitives, the first two authored traps, and the level manifest. Keep the BUILD-2 loop green. Do not start BUILD-3 in this increment.

---

## BUILD-3 — M3 Trap Runtime and Data Traps

**Date:** 27 November 2026

**Scope.** Add a deterministic, data-driven trap runtime with eight composable primitives; validate traps in the level schema and loader; implement six MVP family recipes; integrate trap solids, hazards, resets, and brochure denial into the world; author the first two trap rooms; and prove activation and reset in unit and browser tests.

**Decisions.**

- **Traps are data, not per-level code.** A trap is `{ id, family, layer, primitives }`. The runtime walks the primitive list in order. Families are recipes over the same primitives, so adding a room is a JSON change.
- **Eight primitives.** Trigger, timer, mover, spawner, toggle, sequence, condition, and reset. The runtime also supports wait steps inside sequences. Target `brochure` is a special handle for Unphotographed denial.
- **Trigger index starts at zero.** The first implementation skipped a leading trigger by starting non-triggered traps at primitive index 1. Starting every trap at index 0 fixed enter/exit activation without changing recipes.
- **Dynamic solids live beside tiles.** `collision.ts` accepts `SolidRect[]`; `player.ts` passes them through. Mover carry is applied by the runtime only when the player is grounded on the moving target, so ordinary platforms still behave like tiles.
- **World order is explicit.** Brochure and meter, then player movement against current trap solids, then trap step, then hazard/death. This lets a trap activate on contact and kill on the same tick without a one-frame lag.
- **Death resets the trap snapshot.** `World.kill()` and `restart()` reset brochure, meter, traps, and the room's initial `brochureAllowed`. No trap state survives respawn; the room is the checkpoint.
- **Layer compatibility is validated.** A print trap cannot target a real-only entity, a real trap cannot target a print-only entity, print tiles and entities cannot contain hazards, and a print-only exit is rejected.
- **Rooms are selected by manifest.** `src/level/rooms.ts` imports the three rooms and `loadRoom(id)` falls back to greybox. `GameScene` reads `?level=` so the same build can exercise any room.
- **Trap state is observable.** `World.snapshot()` includes `traps: [{ id, triggered, done }]`; Playwright uses it instead of pixel inspection.

**Files added.**

- `src/sim/trap.ts`, `src/sim/traps/families.ts`, `src/sim/traps/recipes.ts`.
- `src/level/rooms.ts`.
- `content/levels/arrival-01-01.json`, `content/levels/pool-01-02.json`.
- `tests/unit/traps.test.ts`.

**Files changed.**

- `src/level/schema.ts`, `src/level/loader.ts`.
- `src/sim/collision.ts`, `src/sim/player.ts`, `src/sim/world.ts`, `src/sim/types.ts`.
- `src/app/bootstrap.ts`.
- `src/phaser/scenes/GameScene.ts`.
- `tests/e2e/game.spec.ts`.
- `README.md`, this log.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean across sim, schema, loader, Phaser shell, and tests. |
| `npm test` | PASS | 8 files, 53 tests: traps 12, level 7, world 8, player 6, collision 7, clock 5, brochure 5, meter 3. |
| `npm run test:e2e` | PASS | 2 Playwright tests, 9.0 s: greybox movement/brochure/spike loop; arrival Photo Floor activation, fall death, respawn, and trap reset. |
| `npm run build` | PASS | 124 modules; JS 1,322.04 kB min / 354.77 kB gzip; CSS 0.21 kB; HTML 0.41 kB. Vite warns the chunk exceeds 500 kB minified. |

**Failures and fixes.** The first `npm test` run had two failures in the new trap tests because a leading trigger was skipped; `createStates` now starts at primitive index 0. The world also reset `brochureAllowed` to its initial value on respawn so an Unphotographed denial cannot leak across attempts. After those fixes, all four commands passed on the final run.

**Known issues.**

- Bundle is 354.77 kB gzip, inside the 450 kB initial budget but above Vite's warning threshold; custom Phaser build remains deferred to M7.
- Three rooms exist: greybox, Welcome Amenities, and Room with a View. The pool room is loaded by the manifest but not exercised by e2e yet.
- Trap runtime is MVP-complete for the six recipes but not general: `once: false` does not re-arm, nested mover/spawner/sequence actions are skipped, and condition branches only execute toggle/reset actions.
- No menus, save, audio, touch, Tauri package, or final art yet. Gamepad mapping is untested on physical hardware; e2e is Chromium-only.

**Next phase.** BUILD-4 / M4: first playable — menus, death card, complete/next flow, and the eight-room loop. Keep the BUILD-3 trap loop green. Do not start BUILD-4 in this increment.
