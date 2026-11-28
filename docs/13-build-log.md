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

---

## BUILD-4 — M4 First Playable Slice

**Date:** 27 November 2026

**Scope.** Add the first-playable loop: title, intro card, play, named death card, room-complete card, end-of-slice review, and pause overlay. Ship a three-room vertical slice in a fixed order, add the middle Poolside room, expose DEV-only debug helpers, and prove the whole loop in unit and browser tests.

**Decisions.**

- **Flow is simulation, not scene state.** `GameFlow` in `src/sim/flow.ts` owns `title`, `intro`, `playing`, `dead`, `complete`, and `review`, plus pause. The Phaser scene only renders and routes input, so transitions stay deterministic and unit-testable without Phaser.
- **The room is the checkpoint.** Death does not consume a life. The death card names the cause, waits for the world's respawn window, then returns control. Only a completed room advances the slice.
- **Grades are computed once per room.** `Verified Stay` means the room was cleared. `Clean Stay` adds zero deaths. `Perfect Stay` adds a finish under par, measured as `par * 60` ticks. Results are stored in order for the review card.
- **The slice is explicit.** `content/levels/manifest.ts` fixes the order: Welcome Amenities, Poolside, Room with a View. `validateManifest` rejects unknown ids, duplicate ids, and non-positive par values at module load.
- **Intro is short and skippable.** The intro card lasts 90 ticks (1.5 s) and Space or Jump skips it. The room title fades after 180 ticks; the controls prompt shows once for 240 ticks in the first room only.
- **HUD is minimal.** During play the screen shows the three-star meter plus the transient room title and one-time prompt. Title, intro, death, complete, review, and pause replace the HUD with a card.
- **Pause freezes everything.** `GameFlow.setPaused` is mirrored into `World.setPaused` and the fixed-step clock, so traps, the meter, and the flow timers stop. Blur and hidden-tab events force pause.
- **Debug helpers are DEV-only.** `window.__NAA__` gains `debugWarp(x, y)`, `debugState()`, and `debugInput(action, down)` only under `import.meta.env.DEV`. Production builds keep the read-only `getState` used by tests. `debugInput` merges injected held state with keyboard and gamepad input while preserving edge presses.
- **The Poolside room reuses the trap grammar.** Its real floor has a pit, the print layer has a photo bridge, and the Photo Floor trap removes the bridge on entry. The room is authored as data, not code.

**Files added.**

- `src/sim/flow.ts`.
- `content/levels/arrival-01-02.json`, `content/levels/manifest.ts`.
- `tests/unit/flow.test.ts`.

**Files changed.**

- `src/sim/world.ts`, `src/sim/types.ts`.
- `src/level/loader.ts`, `src/level/rooms.ts`.
- `src/app/debug.ts`, `src/app/bootstrap.ts`.
- `src/phaser/input/ActionMap.ts`.
- `src/phaser/scenes/GameScene.ts`, `src/phaser/scenes/UiScene.ts`.
- `tests/unit/level.test.ts`, `tests/e2e/game.spec.ts`.
- `README.md`, this log.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean across sim, flow, level loader, Phaser shell, and tests. |
| `npm test` | PASS | 9 files, 71 tests: flow 15, level 10, traps 12, world 8, player 6, collision 7, clock 5, brochure 5, meter 3. |
| `npm run test:e2e` | PASS | 1 Playwright test, 3.7 s: title → intro → play → pause/resume → move → die → respawn → complete → Poolside → Room with a View → review. Run twice for stability. |
| `npm run build` | PASS | 127 modules; JS 1,332.62 kB min / 357.10 kB gzip; CSS 0.21 kB; HTML 0.41 kB. Vite warns the chunk exceeds 500 kB minified. |

**Failures and fixes.** The first browser run lost an immediate Space press sent right after the canvas click; the test now waits 300 ms after focusing the canvas. A later run showed the player at x≈114 instead of spawn after respawn: the test held a movement key while polling for death, so the key remained held through the respawn window. The test now warps the player into the pit with `debugWarp` for the death case, removing the held input and making respawn deterministic. The unit test initially read the private `grade` field; it now reads `flow.snapshot().grade`. No command failed in the final pass.

**Known issues.**

- Bundle is 357.10 kB gzip, inside the 450 kB initial budget but above Vite's warning threshold; the custom Phaser build remains deferred to M7.
- The slice is three rooms, not the full eight-room MVP. Poolside and Room with a View are proven by the flow test, but only the slice order and completion are browser-tested end to end.
- The review card is read-only. Save, settings, audio, touch, Tauri packaging, and final art are not implemented.
- `debugWarp` moves the player without collision resolution; it is a test helper, not a gameplay teleport.
- Gamepad mapping is still untested on physical hardware; e2e is Chromium-only.

**Next phase.** BUILD-5 / M5: menus and slice polish — settings, input remapping, juice, and the remaining presentation pass. Do not start BUILD-5 in this increment.

---

## BUILD-5 — M5 Menus and Slice Polish

**Date:** 27 November 2026

**Scope.** Turn the three-room slice into a demo that survives a stranger: title, pause, settings, and credits menus; persisted settings; keyboard, gamepad, and pointer activation; live shake, reduced-motion, colourblind, and brochure-mode options; and a tighter HUD pass. Keep the BUILD-4 flow and the three-room order green.

**Decisions.**

- **Menus live in the simulation flow.** `GameFlow` now owns `title`, `intro`, `playing`, `dead`, `complete`, `review`, `settings`, and `credits`, plus the current menu, focus index, and return state. Phaser only renders the snapshot and forwards pointer intents. The return state restores the exact parent and selection, so Settings and Credits opened from Pause return to Pause, not to the title.
- **Pause and menu input run once per frame, outside the fixed step.** The clock is frozen while paused, so pause and menu handling cannot live inside `flow.step`; `handleInput` consumes menu edges every rendered frame while the world stays tick-frozen. Gameplay still steps only through the fixed 60 Hz clock.
- **Settings are a small pure module.** `src/sim/settings.ts` defines the seven persisted values, a defaults object, clamping/sanitising, and a storage adapter. The key is `naa.settings.v1`. Corrupt JSON, partial objects, wrong types, NaN, and out-of-range values fall back field by field. The module has no Phaser dependency and is tested with an in-memory storage double.
- **Settings changes are revisioned.** Every accepted change increments `settingsRevision`. `GameScene` watches the revision, writes the whole sanitised object to `localStorage`, and applies the live effects: camera shake scale, reduced-motion suppression, the colourblind palette and shape tells, and brochure hold-vs-toggle.
- **Colourblind mode changes shape as well as hue.** The alternate palette uses Okabe–Ito-inspired blue/orange/green, spikes and hazard entities get a white cross, and the exit gets an extra outline. The three-star meter and the brochure layers remain readable without red/green separation.
- **Brochure mode is a real control change.** Toggle keeps the M3 press-to-raise/press-to-lower behaviour. Hold raises only from the down state while the button is held and force-lowers on release, including during the six-tick transition.
- **Menus are data, not scene-specific branches.** Title, pause, settings, and credits item lists live in `flow.ts`. The UI renders rows from the current snapshot, draws a focus ring around `menuIndex`, and makes every row a pointer/touch zone. Pointer hover moves focus; pointer click activates. The Pause menu includes Credits in addition to the required Resume/Restart/Settings/Quit so Credits is reachable from both parents.
- **Input stays unified.** `ActionMap` now exposes up/down/left/right edges, confirm (Enter/Space/A), cancel (Esc/B), pause (Esc/P/Start), and held brochure input. Keyboard, gamepad, and the DEV-only debug injector feed the same edges. D-pad, A, B, and Start cover the gamepad path.
- **The HUD stays three elements.** Bottom-left is still the three-star meter, now with a small vertical page flutter while the brochure is draining; top-centre is the room title for 180 ticks (three seconds); room 1 gets the one-time input prompt. Reduced motion removes the flutter and the death flash. No health, lives, coins, score, or default timer was added.
- **The M4 loop is unchanged.** Intro timing and skip, named death card, complete card, next/replay, end-of-slice review, and the manifest order still drive the slice. Menus are additive.

**Files added.**

- `src/sim/settings.ts`.
- `src/phaser/render/palette.ts`.
- `tests/unit/settings.test.ts`.
- `tests/e2e/menus.spec.ts`.

**Files changed.**

- `src/sim/flow.ts`, `src/sim/types.ts`, `src/sim/input.ts`, `src/sim/world.ts`.
- `src/phaser/input/ActionMap.ts`.
- `src/phaser/scenes/GameScene.ts`, `src/phaser/scenes/UiScene.ts`.
- `tests/unit/flow.test.ts`, `tests/unit/world.test.ts`.
- `README.md`, this log.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean across the flow, settings, palette, scenes, input map, and tests. |
| `npm test` | PASS | 10 files, 86 tests: flow 22, level 10, traps 12, world 9, player 6, collision 7, clock 5, brochure 5, settings 7, meter 3. |
| `npm run test:e2e` | PASS | 2 Playwright tests, 10.8 s: the full slice, plus title → settings → back → start → pause → settings → resume → restart → credits → quit → reload with persisted settings. |
| `npm run build` | PASS | 129 modules; JS 1,343.36 kB min / 360.12 kB gzip; CSS 0.21 kB; HTML 0.41 kB. Vite still warns the chunk exceeds 500 kB minified. |

**Failures and fixes.** The first pause pass handled Escape before `clock.advance`, which meant paused frames never reached `flow.step` and menu input had no path. Pause and menu edges now run through `handleInput` once per rendered frame, while the world and clock stay frozen. The first hold-mode draft could force a lower on any frame without a held brochure, including debug-injected edge frames; it now raises only from the down state and lowers only when the state is not down. The e2e navigation initially raced the focus index after fast key presses; it now polls `menuIndex` and state after each transition. No command failed in the final pass.

**Known issues.**

- Bundle is 360.12 kB gzip, inside the 450 kB initial budget but above Vite's warning threshold; the custom Phaser build remains deferred to M7.
- Audio is still out of scope, so master/music/SFX values persist and display but do not drive a mixer yet.
- The slice is still three rooms. M6 must add rooms 4–8 and the remaining traps, then prove the eight-room manifest.
- Settings are the only persisted state. Save, progression, settings backup, touch-specific controls, Tauri packaging, and final art are not implemented.
- Gamepad mapping is implemented but still untested on physical hardware; pointer/touch activation is implemented but only exercised manually; e2e is Chromium-only.
- Credits is reachable from both title and pause; the pause menu therefore has five rows rather than the four named in the brief.

**Next phase.** BUILD-6 / M6: content complete — add rooms 4–8, the remaining trap recipes, the eight-room manifest, and the review pass. Keep the BUILD-5 menus, settings, and three-room slice green. Do not start BUILD-6 in this increment.

---

## BUILD-6 — M6 Content Complete

**Date:** 27 November 2026

**Scope.** Complete the eight-room MVP campaign: five new 30×17 JSON rooms, the exact manifest order, a timed layer-swap primitive for the finale, safer dev-only warping, a room-listing debug helper, and an end-to-end campaign walk. Keep the BUILD-5 menus, settings, and flow green.

**Decisions.**

- **Rooms stay data.** `pool-01-01`, `buffet-01-01`, `spa-01-01`, `penthouse-01-01`, and `roof-01-01` follow the existing schema. Each has one real exit, one spawn, a real and print layer, visible hazards, and a trap recipe drawn from the six MVP families.
- **Manifest is the campaign.** `SLICE_MANIFEST` now lists the exact eight-room order: Welcome Amenities, Poolside, Infinity Pool, Room with a View, Complimentary Breakfast, The Fine Print, Do Not Disturb, The Renovation. `validateManifest` still rejects missing, duplicate, and non-positive entries; the loader still rejects print-only exits and print-layer hazards.
- **Infinity Pool uses layer contrast.** The real pool floor is a gap over a visible acid hazard; the print layer is a solid floor. Real one-way ledges give the lower-brochure route.
- **Breakfast is a fixed beat.** A looping sequence toggles a buffet crusher hazard on and off; real tong spikes sit on the floor. No RNG.
- **Fine Print is a live condition.** A print-only bridge is toggled active only while the brochure layer is `print`; lowering the brochure removes it. Real one-way steps keep the room crossable without it.
- **Do Not Disturb denies the brochure.** `meta.brochureAllowed` is false and the Unphotographed trap also forces denial. The real route is the only route.
- **The Renovation adds a generic `reprint` primitive.** `{ type: "reprint", layer, delay }` previews for `delay` ticks through `onReprintPreview`, then calls `onReprint`; `World` forces the brochure to the target layer. The finale previews the swap for 120 ticks (two seconds) with a pulsing WET PAINT sign, then forces reality under a print-layer bridge over acid. The primitive is in the sim, schema-validated, and unit-tested; audio is deferred, so the chime is a visual pulse.
- **Debug helpers are DEV-only.** `debugWarp` now calls `World.warpToSafe`, which restarts the room, snaps to the nearest collision-free point, and resets traps, meter, and brochure. `debugRooms` returns the manifest id, title, par, and trap ids for every room. Both are registered only under `import.meta.env.DEV` and removed on shutdown.
- **E2E splits mechanics from campaign.** The opening-room test keeps pause, movement, death/respawn, completion, and next-room coverage. A new campaign test checks `debugRooms`, then warps through all eight rooms, verifies each room title/HUD snapshot, exercises the Roof reprint preview, and reaches the final review.

**Files added.**

- `content/levels/pool-01-01.json`, `buffet-01-01.json`, `spa-01-01.json`, `penthouse-01-01.json`, `roof-01-01.json`.
- `tests/e2e/campaign.spec.ts`.

**Files changed.**

- `content/levels/manifest.ts`, `src/level/rooms.ts`, `src/level/schema.ts`.
- `src/sim/trap.ts`, `src/sim/traps/families.ts`, `src/sim/world.ts`, `src/sim/brochure.ts`, `src/sim/types.ts`.
- `src/app/debug.ts`, `src/app/bootstrap.ts`.
- `src/phaser/scenes/GameScene.ts`, `src/phaser/scenes/UiScene.ts`.
- `tests/unit/level.test.ts`, `tests/unit/traps.test.ts`, `tests/unit/world.test.ts`.
- `tests/e2e/game.spec.ts`.
- `README.md`, this log.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean across the new rooms, reprint action, world warp, debug API, and tests. |
| `npm test` | PASS | 10 files, 89 tests: flow 22, traps 13, level 11, world 10, player 6, collision 7, settings 7, clock 5, meter 3, brochure 5. |
| `npm run test:e2e` | PASS | 3 Playwright tests, 15.9 s: eight-room campaign/review, opening-room mechanics, and menus/settings persistence. |
| `npm run build` | PASS | 134 modules; JS 1,356.70 kB min / 361.79 kB gzip; CSS 0.21 kB; HTML 0.41 kB. Vite still warns the chunk exceeds 500 kB minified. |

**Failures and fixes.** The manifest test still asserted three rooms; it now asserts the exact eight-room order and that every MVP trap id appears at least once. The first Roof layout put the real bridge at row 11, which is unreachable from the floor with a 41.8 px jump; row-13 stepping stones now lead up to it. The old death e2e warped into the floor, which the new safe-warp helper correctly refuses; it now warps above the opening pit and lets gravity do the killing. The initial `debugWarp` also left traps and meter untouched; `warpToSafe` restarts and resets them. No command failed in the final pass.

**Known issues.**

- Bundle is 361.79 kB gzip, inside the 450 kB budget but above Vite's warning threshold; the custom Phaser build remains deferred.
- Audio is still absent, so the reprint chime is a visual pulse and the persisted volume settings do not drive a mixer.
- Only settings persist. Save, progression, settings backup, touch-specific controls, Tauri packaging, and final art are not implemented.
- Gamepad and pointer/touch paths are implemented but not tested on physical hardware; e2e is Chromium-only.
- The campaign e2e warps between rooms; it proves loading, titles, trap ids, reprint, and review, not frame-by-frame traversal of every route.
- Rooms are hand-authored JSON. M7 should add route and feel passes before treating the eight-room set as final.

**Next phase.** BUILD-7 / M7: feel, audio, save, gamepad, touch, and Tauri. Keep the eight-room campaign and BUILD-5 menus green. Do not start BUILD-7 in this increment.

---

## BUILD-7A — M7 Audio, VFX, and Save

**Date:** 28 November 2026

**Scope.** Finish the M7 audio, VFX, and save slice without starting touch controls, Tauri packaging, or performance tuning. Add asset-free WebAudio P0 SFX and three GDD-tempo music beds, a first-input unlock and mixer, death/reprint ducking, the existing deterministic VFX layer wired into play, a Zod-validated v1 save with backup and corrupt-file fallback, Continue after reload, and grade records in the review card. Prove the work with unit and browser tests.

**Decisions.**

- **One audio engine, created in bootstrap.** `src/app/bootstrap.ts` constructs `AudioEngine` before Phaser and passes it to `BootScene`, `GameScene`, and `UiScene`. No scene creates its own context, so the first pointer/key/touch/gamepad input unlocks one graph and every bus shares the same settings. `BootScene` applies persisted settings before the first frame.
- **Synthesis, not files.** P0 cues are short oscillator/noise envelopes: jump, land, death, brochure raise/lower, hazard, and exit, plus reprint, complete, and UI. There are no external audio assets and no network fetches.
- **Six GDD zone beds.** Arrival is 92 BPM, Pool Deck 104, Buffet 120, Spa 70, Penthouse 96, and Roof 110, scheduled from the current zone. The one-to-one mapping is explicit and unit-tested.
- **Mixer and ducking.** Master −3 dB, music −12 dB, SFX −6 dB, UI −9 dB, and ambience −18 dB match the GDD. User master/music/SFX values are squared and clamped; mute forces every bus to zero. Death and reprint duck music by −6 dB for 200 ms.
- **VFX stay visual-only.** `src/phaser/vfx.ts` handles death flash, page flutter, squash/stretch, and particle bursts. Camera shake is capped at two pixels, the total live particle count is capped at 64 across bursts and confetti, and reduced motion removes flutter, flash, squash, and death offset. The shake slider scales particle counts and motion; colourblind mode adds square/circle/triangle particle tells.
- **Save is small and defensive.** `naa.save.v1` stores version, unlocked rooms, best runs, seen hints, endings, last room, and update time. The previous valid primary is copied to `naa.save.v1.bak` before a write. Corrupt JSON, wrong versions, bad grades, negative times, or quota failures never throw; loading falls back primary → backup → empty.
- **Continue is progress-driven.** The title menu grows a Continue row when `hasProgress` is true and resumes `lastRoomId`; New Stay starts at room one. Completing a room records time, deaths, and grade, unlocks the next room, persists through the flow callback, and exposes best runs to the review card.
- **Review shows the record.** Each result line keeps its run data and appends the saved best grade for that room, so a replay can be compared without adding another screen.

**Files added.**

- `src/audio/AudioEngine.ts`.
- `src/phaser/vfx.ts`.
- `src/save/schema.ts`, `src/save/save.ts`.
- `src/app/settings.ts` (app-facing settings re-export).
- `tests/unit/audio.test.ts`, `tests/unit/save.test.ts`, `tests/unit/vfx.test.ts`.
- `tests/e2e/save.spec.ts`.

**Files changed.**

- `src/app/bootstrap.ts`, `src/phaser/game.ts`.
- `src/phaser/scenes/BootScene.ts`, `GameScene.ts`, `UiScene.ts`.
- `src/sim/flow.ts`, `src/sim/settings.ts`, `src/sim/world.ts`.
- `content/levels/manifest.ts`.
- `tests/unit/flow.test.ts`, `tests/unit/settings.test.ts`.
- `README.md`, this log.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean across audio, VFX, save, flow, scenes, and tests. |
| `npm test` | PASS | 13 files, 113 tests: flow 26, traps 13, level 11, save 12, world 10, settings 7, collision 7, player 6, brochure 5, clock 5, audio 4, vfx 4, meter 3. |
| `npm run test:e2e` | PASS | 4 Playwright tests, 18.5 s: eight-room campaign, opening mechanics, menus/settings persistence, and Continue after reload. |
| `npm run build` | PASS | 139 modules; JS 1,371.84 kB min / 366.42 kB gzip; CSS 0.21 kB / 0.16 kB gzip; HTML 0.41 kB / 0.29 kB gzip. Vite still warns the chunk exceeds 500 kB minified. |

**Failures and fixes.** The first typecheck and test run failed because the partial settings work added `mute` without updating the existing settings round-trip and repair expectations; both tests now include `mute`. The new flow save test expected `timeMs: 0`, but the completion tick had already advanced once, so the recorded run is 17 ms; the assertion now matches the actual one-tick run. The VFX zero-shake test exposed that squash/stretch was gated only by reduced motion; it is now also gated by the shake slider. No command failed in the final pass.

**Known issues.**

- Bundle is 366.42 kB gzip, inside the 450 kB budget but above Vite's warning threshold; the custom Phaser build remains deferred.
- Three beds cover six zones by reuse. Spa, Penthouse, and Roof have no bespoke music yet.
- Audio is synthesized, not final-composed; there is no dynamic layer, ambience bed, or 400 ms pre-reprint silence yet.
- The save stores campaign progress and best runs only. Settings still use the separate `naa.settings.v1` key; there is no settings backup or cloud sync.
- Touch controls, physical gamepad QA, Tauri packaging, performance tuning, and final art remain BUILD-7B.
- E2E is Chromium-only and uses the DEV warp helper to reach exits; it proves save/continue and presentation wiring, not frame-by-frame traversal.

**Next phase.** BUILD-7B / M7: touch controls, physical gamepad pass, Tauri packaging, performance and bundle checks, and release-candidate hardening. Keep the audio, VFX, save, eight-room campaign, and BUILD-5 menus green.

---

## BUILD-7A — Save v1 Contract Follow-up

**Date:** 28 November 2026

**Scope.** Align the M7 save with the agreed v1 contract, keep Continue gated on real progress, and prove the audio/VFX/save slice end to end without starting BUILD-7B.

**Save contract.** `naa.save.v1` now stores exactly `{ version, unlockedRoom, grades, settingsRevision }`. `grades` is a per-room record of `{ deaths, timeMs, grade }`; `unlockedRoom` is the next room to resume. The previous valid primary is still copied to `naa.save.v1.bak` before each write. Corrupt JSON, schema mismatches, wrong versions, negative times, bad grades, missing storage, and quota failures all fall back or return `false` without throwing.

**Flow wiring.** `GameFlow` reads `unlockedRoom` for Continue, records completed runs into `grades`, persists `settingsRevision` with the save, and exposes `grades` to the review card as `bestRuns`. The title menu shows Continue only when `hasProgress` is true.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean. |
| `npm test` | PASS | 13 files, 113 tests. Save suite covers round-trip, backup fallback, corrupt slots, missing storage, failed writes, best-run retention, and Continue gating. |
| `npm run test:e2e` | PASS | 4 tests, 17.7 s, including Continue after reload with the new `unlockedRoom`/`grades` fields. |
| `npm run build` | PASS | 139 modules; JS 1,372.75 kB min / 366.63 kB gzip; CSS 0.16 kB gzip; HTML 0.29 kB gzip. Vite still warns the chunk exceeds 500 kB. |

**Failures and fixes.** The first unit pass failed only the old audio test that expected three reused beds; it now asserts all six zone BPMs and one-to-one zone mapping. No typecheck, e2e, or build failures remained.

**Known limits.** Settings still persist separately under `naa.settings.v1`; the save only stores `settingsRevision`. The save has no migration from the earlier draft shape. Touch controls, physical gamepad QA, Tauri packaging, performance tuning, and final art remain BUILD-7B. E2E is Chromium-only and uses the DEV warp helper.

**Next phase.** BUILD-7B / M7 touch + Tauri + performance.

---

## BUILD-7B — Touch, Tauri 2, and Performance

**Date:** 28 November 2026

**Scope.** Finish M7: verify the uncommitted touch overlay, add the Tauri 2 desktop scaffold, split the vendor bundle, add a DEV-only FPS readout, and prove the full command suite green.

**Touch controls.** The working-tree touch slice mounts a DOM pad only on touch-primary devices (`pointer: coarse` or `maxTouchPoints > 0`). LEFT, RIGHT, JUMP, BROCHURE, and PAUSE dispatch `naa:touch`; `GameScene` feeds them through `ActionMap.setVirtual`, the same held/edge path as keyboard and gamepad. Buttons are 56 px with a 44 px minimum and sit in translucent bottom corners. The overlay root is inert outside its buttons, so menus keep their pointer targets.

**Tauri 2 scaffold.** Added `src-tauri/tauri.conf.json` (identifier `com.naa.game`, title *Not As Advertised*, 960×540 default window, 480×270 minimum, `frontendDist: ../dist`, `beforeDevCommand: npm run dev`, `beforeBuildCommand: npm run build`), `src-tauri/Cargo.toml` (Tauri 2 + `serde_json`), `src-tauri/build.rs`, `src-tauri/src/main.rs` (`tauri::Builder::default().run(tauri::generate_context!())`), and `src-tauri/capabilities/default.json` (`core:default`). `package.json` now exposes `tauri:dev` and `tauri:build`.

**Performance.** `vite.config.ts` now emits `phaser` and `zod` vendor chunks via `manualChunks`. The Phaser chunk is intentionally ~1.2 MB minified, so `chunkSizeWarningLimit` is raised to 1300 kB; first-party app code stays in an 84 kB chunk. `src/app/debug.ts` adds `mountFpsOverlay`, which reads `game.loop.actualFps` on `postrender` and only mounts under `import.meta.env.DEV`. Canvas fitting still uses integer scaling at 480×270.

**Files added.**

- `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `src-tauri/build.rs`.
- `src-tauri/src/main.rs`, `src-tauri/capabilities/default.json`.
- `tests/e2e/touch.spec.ts`.
- `src/app/touch.ts` (carried from the uncommitted slice).

**Files changed.**

- `src/app/bootstrap.ts`, `src/app/debug.ts`, `src/style.css`.
- `src/phaser/input/ActionMap.ts`, `src/phaser/scenes/GameScene.ts`.
- `vite.config.ts`, `package.json`.
- `README.md`, `docs/project-state.md`, this log.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean after the debug overlay and touch typings. |
| `npm test` | PASS | 13 files, 113 tests. |
| `npm run test:e2e` | PASS | 5 Playwright tests, 19.6 s. New touch test uses `hasTouch: true`, `isMobile: true`, viewport 390×844, checks the canvas and LEFT/RIGHT/JUMP/BROCHURE buttons, then holds RIGHT via CDP touch and asserts `__NAA__.getState().player.x` increases. |
| `npm run build` | PASS | 140 modules. `index` 84.25 kB / 22.39 kB gzip, `zod` 95.69 / 26.93, `phaser` 1,194.29 / 318.37, runtime 0.59 / 0.35, CSS 1.22 / 0.55, HTML 0.65 / 0.35. Total ≈ 1,376.69 kB min / 368.94 kB gzip. No >500 kB warning. |
| `cargo --version` | NOT FOUND | Rust/cargo is absent on this machine, so `tauri dev` and `tauri build` were not validated here. The scaffold follows the Tauri 2 config shape but native packaging remains unproven. |

**Failures and fixes.** The first touch e2e timed out because the 480 px canvas is wider than the 390 px viewport and `canvas.tap({ x: 20 })` landed offscreen. Tapping the canvas centre then hit the title-screen Settings menu, leaving the flow in `settings`. The test now taps page coordinates `(20, 20)` to unlock input, presses Space twice, waits for `flow.state === "playing"`, and holds RIGHT with `Input.dispatchTouchEvent` so the button is held across real simulation ticks.

**Known limits.**

- Tauri CLI is not installed as a dev dependency, and no app icons or platform bundle metadata exist; native packaging was not validated because cargo is unavailable.
- Physical gamepad QA, final art, and final composed audio remain open.
- The Phaser vendor chunk is 318.37 kB gzip; total JS is 368.94 kB gzip, inside the 450 kB budget.
- E2E remains Chromium-only and uses the DEV warp helper.
- The FPS overlay is DEV-only and intentionally absent from production builds.

**Next phase.** BUILD-8 / M8: release-candidate hardening, gamepad hardware QA, Tauri packaging on a Rust-enabled machine, and final art/audio replacement.

---

## BUILD-8 — M8 Balance and Release Candidate

**Date:** 28 November 2026

**Scope.** Close M8 without reopening earlier work: add a data-level balance contract for all eight rooms, add a 100-death soak plus full-campaign browser walk, write the release checklist, and make the README the final MVP status. No gameplay tuning, art, audio, or Tauri packaging work was started.

**Decisions.**

- **Balance is a data test, not a spreadsheet.** `tests/unit/balance.test.ts` reads the real `SLICE_MANIFEST` and the real loader. It asserts eight unique ids, a valid zone, par 20–45, 30×17 real and print grids, a real exit, at least one trap, manifest validation, and byte-identical parsed JSON on a second load. A future room edit that breaks the contract fails before it reaches the game.
- **The soak uses a DEV-only forced death.** `World.debugKill()` calls the same `kill()` path as a hazard, so respawn timing, meter reset, trap reset, flow death card, audio, and VFX all run. The bridge is registered only under `import.meta.env.DEV` and deleted on scene shutdown. It is not in a production build's debug surface.
- **Death-to-control is measured in the page.** The soak calls `debugKill` 100 times and samples `performance.now()` until `controlEnabled` returns, using `requestAnimationFrame` between samples. The 400 ms budget comes from the M8 success criteria and the 21-tick respawn contract (350 ms at 60 Hz plus frame observation).
- **The campaign walk stays independent of the soak.** After the 100 deaths, the same test warps to each room's real exit in manifest order and asserts the final review snapshot: eight room results, `completedRooms === 8`, and zero console or page errors.
- **The release checklist is a gate document.** Automated checks stay in npm scripts; the checklist records the manual gates that cannot be proved by a unit test: licences, accessibility, corrupt-save recovery, Tauri configuration, P0 triage, playtest thresholds, and kill criteria.
- **“Six traps” means six authored families.** The eight rooms use `photo-floor`, `infinity-pool`, `five-star-door`, `breakfast`, `fine-print`, and `unphotographed`; `management-reprint` is the finale's seventh authored recipe. The README keeps the MVP promise of six trap families rather than counting the reprint modifier as a seventh family.
- **The gzip budget is measured, not enforced in CI.** The final JS total is 368.06 kB gzip, below the 400 kB M8 gate. The Phaser vendor chunk is 318.37 kB of that total, so the checklist treats any first-party growth above roughly 80 kB gzip as a regression to review.

**Files added.**

- `tests/unit/balance.test.ts` (3 tests).
- `tests/e2e/soak.spec.ts` (1 test, 120 s timeout).
- `docs/14-release-checklist.md`.

**Files changed.**

- `src/app/debug.ts`, `src/sim/world.ts`, `src/phaser/scenes/GameScene.ts` (DEV `debugKill` bridge).
- `README.md`, this log.

**Commands run.**

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | PASS | Clean after the debug bridge and the two new test files. |
| `npm test` | PASS | 14 files, 116 tests: balance 3, flow 26, traps 13, level 11, save 12, world 10, settings 7, collision 7, player 6, brochure 5, clock 5, audio 4, vfx 4, meter 3. |
| `npm run test:e2e` | PASS | 6 Playwright tests, 1.1 min: campaign 7.7 s, opening mechanics 3.1 s, menus 5.2 s, save 3.1 s, soak 42.5 s, touch 2.0 s. |
| `npm run build` | PASS | 140 modules. `index` 84.29 kB / 22.41 kB gzip, `zod` 95.69 / 26.93, `phaser` 1,194.29 / 318.37, runtime 0.59 / 0.35, CSS 1.22 / 0.55, HTML 0.65 / 0.35. Total JS 1,374.86 kB min / 368.06 kB gzip. |

**Failures and fixes.** The soak passed on its first run, and the final full suite passed without a retry. No test was skipped, weakened, or deleted to get green.

**Known limits.**

- Tauri native packaging is still unproven: cargo is absent on this machine, and there are no app icons or platform bundle metadata. The web build is the validated artifact.
- Physical gamepad QA, final art, final composed audio, and target Android/iOS performance remain open.
- The soak forces deaths through the debug bridge; it proves the death/respawn budget and campaign wiring, not frame-by-frame traversal of every hazard.
- E2E is Chromium-only. The 100-death sample is a headless desktop measurement, not a mid-range phone measurement.
- The gzip budget is checked by the build log and release checklist, not by a failing CI threshold.
- Settings still persist under the separate `naa.settings.v1` key; the save has no cross-device sync.

**Next phase.** v1.0 planning after the M8 gates: external five-tester playtest, native packaging on a Rust host, physical gamepad pass, final art/audio replacement, and the 90-room / six-zone / three-boss content plan. Do not add content before the playtest gate is measured.
