# Not As Advertised — Development Roadmap

**Phase 3 of 6.** A build plan for the game defined in `docs/02-game-concept.md`. Engine-agnostic: numbers assume a 60 Hz fixed tick, pixels as world units, and seconds as time units. No tech-stack comparison here.

**Plan principles.** Build the ten-second loop before content. Make systems data-driven enough to author rooms without code. Ship the slice before the campaign. Keep toggle, death, and retry faster than the player's patience.

---

## 1. Concept and core mechanics

**What it does.** The ten-second experience is: spawn, see the exit, notice the room disagrees with its advert, raise, compare, commit, jump, lower before empty, reach the door. If that is not readable and slightly funny, no content saves it.

**Brochure-swap state machine.** Four states: `REAL`, `PRINT`, `RAISE`, `LOWER`. `REAL` and `PRINT` are stable; `RAISE`/`LOWER` are 100 ms transitions. Input is buffered during transitions; the layer commits at the start, so collision never changes underfoot. The visual crossfade is six frames; collision swaps in one. Toggling during a transition queues one request, not a stack.

**Shared vs. different.** Shared: player position, velocity, input, collision box, real exit trigger, bounds, timer, base geometry. Different: tile collision flags, hazard activation, palette, backdrop, ambience, meter drain. It changes one room's properties, not adds a second room.

**Meter economy.** Three stars, `3.0` units. Drain `0.9/s` while raised; refill `0.35/s` in reality after a `0.4 s` grace; empty triggers a snap-shut, `0.6 s` lockout, and a page-flutter sting. Death resets to `3.0`. The meter is the only timer. Core decision: look longer or move now.

**Data.** `layer: real|print`, `meter: {max:3.0, drain:0.9, refill:0.35, grace:0.4, emptyLock:0.6}`, `transitionMs:100`. Each level stores `printBudget`, whether the brochure can be raised.

**Tuning knobs.** Drain, refill, grace, lockout, transition, crossfade, and whether refill pauses while standing still. Start here; tune after ten external players try three rooms.

**Done when.** A new player toggles within two seconds; layers differ in a screenshot; no toggle puts the player in geometry; the meter reads at 1×; retry preserves the lesson.

**Depends on.** Player controller, level loader, input map.

---

## 2. Player controller and physics

**What it does.** Gives Mara a precise, low-inertia platforming feel that makes trap timing legible. The controller is deliberately small: move, jump, raise/lower brochure, pause. No dash, attack, crouch, or double jump.

**How it works.** A 12×22 px collision box inside a 16×24 px sprite. Horizontal velocity accelerates toward a target speed and decelerates faster on the ground than in the air. Jump is a single impulse; releasing jump early cuts upward velocity once. Coyote time and jump buffering are explicit timers, not frame accidents. Corner correction nudges the player around ceiling lips by up to 3 px. One-way platforms are solid from above and pass-through from below. No slopes. Moving platforms carry the player by their per-tick delta; jumping adds 50% of the platform's horizontal velocity.

**Tuning table (start values).**

| Parameter | Value | Why |
|---|---|---|
| Internal resolution | 480×270, 16 px tiles | 30×17 grid; readable at 2×–4× |
| Run speed | 105 px/s | ~6.6 tiles/s; crosses the screen in ~4.5 s |
| Ground acceleration | 900 px/s² | Responsive but not instant |
| Ground deceleration | 1400 px/s² | Stops within ~4 px |
| Air acceleration | 650 px/s² | Enough steering, not full ground control |
| Gravity | 1150 px/s² | Snappy fall |
| Jump impulse | −310 px/s | ~42 px peak, ~2.6 tiles |
| Variable jump cut | ×0.45 on release while rising | Short-hop without a second jump |
| Terminal velocity | 430 px/s | Fast but readable |
| Coyote time | 100 ms | Forgiving ledge exits |
| Jump buffer | 120 ms | Forgiving early presses |
| Corner correction | 3 px | Prevents invisible ceiling snags |
| Input deadzone | 0.25 | Gamepad stick tolerance |

**Why these numbers.** The jump peaks at ~42 px and lands ~57 px at full speed: enough for a two-tile gap and a body-height ledge, not a designed wall. Coyote and buffer remove “I pressed it” frustration without adding a mechanic.

**Data and tuning.** One `PlayerTuning` struct, the action map, and the collision box; hot-reload in dev. Tune run speed, jump, gravity, jump cut, coyote, buffer, corner correction, air acceleration, then platform inheritance.

**Input handling.** One action map (`left`, `right`, `jump`, `brochure`, `pause`, `restart`) for keyboard and gamepad; rebinding ships in settings, not MVP. Analog past `0.4` counts as digital. Last-used device controls glyphs. Mobile is out of scope.

**Done when.** Jump height is 42 px ±1; coyote and buffer pass scripted tests; a 3 px corner correction clears a ceiling lip without teleporting; moving platforms carry without jitter; 60 Hz input-to-motion latency is one tick.

**Depends on.** Collision/tilemap, input map, fixed tick.

---

## 3. Camera

**Recommendation: fixed single-screen camera.** The room is the puzzle, trap timing is spatial, and the player must read the whole screen. Follow would hide the exit or tell, add motion sickness, and break the one-room joke.

**How it works.** World coordinates equal screen coordinates at 480×270. Render at integer scale (2×–4×), letterbox to 16:9, centre, never scale fractionally. Browser resize debounces 100 ms, then picks the largest integer scale. Sprites snap to integer pixels; physics may use subpixels.

**Screen-feel budget.**

| Effect | Budget | Use |
|---|---|---|
| Shake | ≤2 px, ≤80 ms | Collapse, death, boss stamp |
| Hit-stop | 2 frames toggle, 4 frames death | Impact, not delay |
| Freeze | 4 frames on brochure toggle | Layer commit |
| Flash | 2 frames, max 1 per 500 ms | Hazard hit only |
| Confetti | ≤24 particles, 600 ms | Publish/level complete |

No screen flip, bloom, chromatic aberration, or long death animation. Shake and flash have accessibility toggles; reduced motion removes shake and halves particles.

**Data and tuning.** `{internal:480×270, scale:int, shake:{amp:2,dur:80}, hitstop:{toggle:2,death:4}}`. Tune shake, hit-stop, and crossfade; every value clamps to zero.

**Done when.** The full 30×17 room is visible at 1×; resize never blurs or crops; shake never moves the player's read more than 2 px; toggling is visually obvious with sound off.

**Depends on.** Renderer, resolution policy, accessibility settings.

---

## 4. Trap and obstacle system

**What it does.** Composes traps from deterministic behaviours so designers author rooms in data, not code.

**Eight primitives.**

| Primitive | Job |
|---|---|
| **Trigger** | Fires when the player enters/exits/stays in a volume, optionally layer-filtered, once or repeating. |
| **Timer** | Delays or repeats a signal at a fixed tick count. |
| **Mover** | Moves a solid along a path (linear/ping-pong), with optional player carry. |
| **SolidToggle** | Turns collision on/off for a tile group or entity, per layer. |
| **Hazard** | Activates a damage volume for a window; contact kills. |
| **Spawner** | Emits a projectile or hazard with direction, speed, gravity, lifetime. |
| **Sequencer** | Runs ordered steps (wait, move, toggle, spawn, signal) as a state machine. |
| **Relay** | Connects buttons, plates, counters, and remote traps. |

Every trap is a `Sequencer` with primitives attached, or one primitive with a trigger. The Renovation swaps tile properties after a two-second preview; Room Service is a spawner + mover on the real layer.

**Data shape.** `{id, type, layer: real|print|both, trigger: {shape, on, once}, steps: [{op, target, value, delay}], reset: "level"}`. Triggers are rectangles or tile masks. No per-trap scripts.

**Tuning knobs.** Trigger size, delay, move speed, hazard window, projectile speed/lifetime, preview duration. Expose per entity, not as global multipliers.

**Reset and determinism.** At level start, snapshot every trap. On death, restore the snapshot, clear projectiles, reset timers, meter, and player. Simulate on a fixed 60 Hz tick with integer counters; no randomness except the seeded daily audit. Traps react to position, contact, and world state only — never the intended input.

**Softlock prevention.** The real exit must be reachable from spawn with the base move set. One-way gates need a return path or restart. No consumable keys. “Check Out” always restarts. Validation checks reachability.

**Done when.** Six trap families are built from the eight primitives; replaying identical inputs produces identical outcomes; death restores the room exactly; no authored level softlocks in a 100-run automated pass.

**Depends on.** Player, tilemap, level loader, fixed tick.

---

## 5. Level design system

**What it does.** Stores one room as data: two tile layers, entities, triggers, metadata. Hand-authorable before an editor.

**JSON sketch.**

```json
{
  "schema": 1,
  "id": "arrival-01",
  "title": "Welcome Amenities",
  "zone": "arrival",
  "par": 25,
  "grid": { "w": 30, "h": 17, "tile": 16 },
  "layers": {
    "real": ["##############################", "..."],
    "print": ["..............................", "..."]
  },
  "entities": [
    { "id": "door", "type": "exit", "x": 27, "y": 13 },
    { "id": "floor-lie", "type": "photo_floor", "x": 12, "y": 14, "layer": "print" }
  ],
  "triggers": [
    { "id": "t1", "shape": [10, 12, 4, 2], "on": "enter", "target": "floor-lie" }
  ],
  "meta": { "evidence": false, "music": "lobby" }
}
```

Tile rows are 30 characters × 17 rows. Characters map to tile types (`#` solid, `.` empty, `^` hazard, `=` one-way, `~` print-only solid, `x` print-only hazard). Entities carry type, position, layer, and per-type props.

**Two-layer authoring rule.** Design the real room first: spawn, exit, route, hazards. Then derive the print layer as an idealised sales version. Every print-only platform is a deliberate lie or a real platform the brochure cleaned up. The exit is never print-only. If it cannot be explained in one sentence (“the pool is acid”), it is too complicated.

**Workflow.** Paper sketch → JSON in `content/levels/<zone>/<floor>/<room>.json` → validate → playtest → lock. Naming: `arrival-01-01_v01.json`; bump only after a layout change. The optional editor comes after the format is stable; it writes the same JSON.

**Validation checks.** Schema version; 30×17 dimensions; exactly one spawn and one real exit; spawn/exit in bounds; exit reachable; no entity outside bounds; trigger targets exist; no duplicate IDs; par > 0; print layer has no exit trigger; every print-only solid has a real-layer counterpart or a `lie` flag.

**Tuning knobs.** Par, lie count, print-only platform count, evidence placement. Keep par honest: 25 s is a target, not a punishment.

**Done when.** Three rooms load from JSON with zero code changes; the validator catches all ten checks; a designer can author a room in under 30 minutes after one example.

**Depends on.** Trap system, tilemap, asset map.

---

## 6. Death, respawn, checkpoints

**What it does.** Makes failure cheap, clear, and funny without letting the player skip the lesson.

**Death causes.** Hazard contact, crusher, projectile, pit/out-of-bounds, scripted collapse, and boss stamp. Each cause maps to a named death card: “Cause: unadvertised pool”, “Cause: complimentary breakfast”, “Cause: management”.

**Timing.** Detection at tick 0; 4-frame hit-stop (67 ms); 6-frame shredder/flash (100 ms); respawn at 300 ms; control at 350 ms. Target is under 400 ms total. The death card fades in over the respawn, is dismissed with jump, and never blocks input after control returns. No unskippable animation or walk-back.

**What resets.** Player transform/velocity, meter, traps, projectiles, platforms, timers, one-shot triggers, shake. Persists: death count, attempt time, collected evidence, settings. The level is the checkpoint; no mid-level checkpoints, including bosses. A 60–90-second boss retries whole.

**Camera on death.** No cut, no zoom. A 2 px shake and a red flash (or a shape-coded burst in reduced motion). Respawn at the spawn point with a 200 ms fade-in.

**Data and tuning.** `deathCause`, `respawnMs:350`, `hitstop:4`, card text; counters per attempt. Tune respawn, hit-stop, and fade, but never below 250 ms — the player must register the cause.

**Done when.** Death-to-control is ≤400 ms on the target machine; every death names a cause; traps reset exactly; the death counter increments once per death; no checkpoint state exists in the save file.

**Depends on.** Trap reset, level loader, UI death card.

---

## 7. UI and menus

**What it does.** Keeps the player in the joke and out of menus.

**Screens.** Title (1 Player / Settings / Credits), hotel-directory level select (zones → floors → rooms, locked/unlocked, best time, deaths), pause (Resume / Restart / Settings / Quit), settings, level-complete card, ending card.

**In-game HUD.** Only the three-star benefit-of-the-doubt meter, bottom-left, with a page icon that flutters as it drains. No health, lives, coins, score, or default timer. Optional speedrun timer is off by default.

**Level-complete card.** Time, deaths, “Advertised vs. Actual” one-liner, next/retry. The gag comes from the room's lie. Example: “Advertised: infinity pool. Actual: infinity stitches.”

**Settings.** Master/music/SFX volume, screen shake (0–100%), reduced motion, colourblind mode (shape + palette), hold/toggle brochure, remap keys/gamepad, language placeholder. Settings apply live and persist.

**Accessibility basics.** No colour-only tells; all hazards have shape or motion; subtitles for stingers not needed (no voice); pause freezes meter and traps; reduced motion removes shake/flash; 1× scale readable; gamepad-only navigation.

**Data and tuning.** A `settings` object, a `screenStack`, and `completionCard {time,deaths,line}`. Tune card duration, meter placement, and text size at 1× and 2×.

**Done when.** Keyboard and gamepad can reach every screen; settings persist across reload; the HUD is readable at 1×; no menu blocks input after resume; the level-complete card appears within 200 ms of the door.

**Depends on.** Save system, input map, level flow.

---

## 8. Sound and VFX

**What it does.** Sells the brochure/reality contrast and the comedy without expensive art.

**SFX priority tiers.**

| Tier | Sounds |
|---|---|
| **P0** | Jump (paper flap), land (concrete tap), death (shredder), brochure raise/lower (page turn + shutter), hazard hit, exit (front-desk bell). |
| **P1** | Crumble, spring, projectile, stamp, UI click, meter empty, level-complete stamp. |
| **P2** | Footsteps, page flutter, confetti, ambience, menu hover. |

**Music.** One 60–90-second loop per zone (six), plus a 10-second boss stinger and a 5-second ending sting. MVP uses three placeholders: Lobby, Pool, Manager. Placeholder-first: synth loops and free SFX are fine until the slice is fun.

**Juice checklist.**

| Effect | Budget | Where |
|---|---|---|
| Squash/stretch | 2–3 frames | Jump, land |
| Dust | 6 particles, 300 ms | Land, skid |
| Paper confetti | 24 particles, 600 ms | Publish, secret |
| Screen shake | 2 px, 80 ms | Collapse, death |
| Hit-stop | 2–4 frames | Toggle, death |
| Flash | 2 frames | Hazard hit |
| Page flutter | 6 frames | Layer transition |

**Placeholder-first rule.** Every event gets a placeholder sound and visual in the first playable. Final assets replace files, not hooks. No event is silent or invisible.

**Data and tuning.** `sfxEvent → clip`, `musicZone → loop`, `vfxEvent → prefab`. Tune volume curves, particles, shake, and freeze frames; all respect reduced motion.

**Done when.** Every P0 event has audio and a visual; the toggle is identifiable with eyes closed; reduced motion removes shake/flash; no effect exceeds its frame budget.

**Depends on.** Event bus, asset pipeline, settings.

---

## 9. Progression and balance

**What it does.** Turns 90 rooms into a curve rather than a pile.

**Chapter curve.** Six zones, 15 rooms each (three floors of five), three bosses. Each floor follows teach → twist → test → reward: room 1 teaches safely, 2–3 twist, 4 tests under pressure, 5 is a master suite or evidence reward. Each zone adds one brochure behaviour and one trap family; the final floor combines them.

**Difficulty levers.** Meter drain, hazard speed, route length, number of simultaneous lies, number of second-order traps, and how much the print layer helps. Increase one lever per room, never all at once.

**Targets.** 15–40 seconds per room (average 25); 2–4 deaths per room for a first-timer; 60–90 seconds per boss; 20–30 minutes per zone; 2–3 hours for 1.0. Over 6 deaths or 60 seconds before first clear means too hard or opaque.

**Metrics to log.** Attempts, deaths by cause, clear time, toggles per attempt, time spent in print, quit point, and whether the player re-enters a completed room. Log locally; no telemetry server.

**Data and tuning.** `levelMeta {zone,floor,index,par,teach,twist,test}` and `metrics {attempts,deaths,time,toggles}`. Tune death target, par, and lever strength; reorder by floor after each five-room block.

**Reorder after testing.** Playtest the 24-room MVP in blocks of five. If a teach room has >30% failure, move it earlier or add a demo. If a twist room has <2 deaths, it is not teaching. Reorder floors, not rooms, to preserve the rhythm.

**Done when.** The 24-room MVP has a measured death curve with no room above 6 median deaths; every zone's first room is the lowest-death room in its floor; the final floor is the highest without exceeding the target.

**Depends on.** Level format, metrics, playtest build.

---

## 10. Save system and completion

**What it does.** Persists progress, bests, and settings with a fallback that never bricks the game.

**Storage.** `localStorage["naa.save.v1"]`, JSON, written on level complete, setting change, and ending. Schema: `{version:1, unlocks:{zones:[], rooms:[]}, best:{roomId:{time,deaths}}, evidence:{zoneId:[]}, settings:{...}, endings:[], seenHints:[]}`. Timestamps are ISO strings.

**Versioning.** `version` is an integer. On load, run migrations in order (`v1→v2`); unknown future versions load read-only and prompt to update. Keep the last known-good save in `naa.save.bak`; if parse fails, try backup, then start fresh with a visible notice.

**What persists.** Zone/room unlocks, best time and deaths per room, evidence per zone, endings seen, settings, and seen hints. What does not: current room state, meter, trap state, or mid-level position. The level is the checkpoint.

**Completion trigger.** After the Roof boss, the ending choice writes `endings: ["truth"]` or `["deal"]` and unlocks the opposite choice on a second run. Completion percent = rooms cleared + evidence + endings, displayed on the directory.

**Tuning knobs.** Autosave frequency, backup count, and completion weights. Keep writes under 5 ms; never block the death loop.

**Done when.** A full run survives reload; corrupt JSON falls back without a crash; a v1 save migrates; the ending writes exactly once; settings persist independently of progress.

**Depends on.** Level flow, UI, settings.

---

## 11. Build order

Dependency-ordered packages. Day estimates assume one developer and placeholder art/audio.

| # | Package | Days | Playable after |
|---|---|---|---|
| 1 | Core loop: player, one room, death/respawn, fixed tick | 5 | Move, jump, die, retry |
| 2 | Brochure swap: states, collision swap, meter, palettes | 6 | Toggle two layers and finish a room |
| 3 | Trap primitives: trigger, timer, mover, hazard, sequencer | 6 | Author and survive six trap types |
| 4 | Level format + loader + validator | 5 | Three data-driven rooms |
| 5 | Juice + placeholder audio: shake, hit-stop, particles, P0 SFX | 4 | The loop feels like a game |
| 6 | UI flow: title, directory, pause, settings, complete card | 5 | Full menu loop |
| 7 | Vertical slice: 3 rooms, 2 traps, polish | 8 | The fun test |
| 8 | Save/progression: unlocks, bests, settings, migration | 4 | Progress survives reload |
| 9 | Content: 24 rooms + boss + evidence | 15 | MVP campaign |
| 10 | Balance/playtest/accessibility/polish | 10 | Release candidate |

**Total:** ~68 developer-days to MVP, excluding final art/audio. Packages 1–7 (~39 days) are the go/no-go gate.

---

## 12. Vertical slice definition

**Smallest fun build:** three Arrival rooms, two trap families, full meter, death/respawn, one complete card, placeholder juice.

- **Room 1 — “Welcome Amenities.”** A genuinely safe brochure platform; teaches raise, cross, lower.
- **Room 2 — “Poolside.”** A photo floor with a visible seam; the first lie is survivable.
- **Room 3 — “Infinity Pool.”** Acid in reality, calm in print; combines both traps under meter pressure.

**Traps:** Photo Floor and Infinity Pool. **Juice:** page-turn/shutter, 4-frame freeze, 2 px shake, shredder death, meter flutter, confetti on exit.

**Pass condition:** five new players: 4/5 finish all three rooms within five attempts each; 4/5 explain the brochure rule after room 1; 3/5 replay for a better time; nobody calls it “a light/dark world.”

---

## 13. Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Toggle is confusing or reads as generic dual world. | High | High | One-button rule, palette/audio/shape contrast, safe room 1, five-player test. |
| Two-layer authoring doubles cost. | High | High | One geometry, two property sets; reality first; cap 90; reuse tile kits. |
| Platforming feels floaty. | Medium | High | Values above, coyote/buffer/corner correction, tune after slice. |
| Determinism or softlocks slip. | Medium | High | Fixed tick, snapshot reset, reachability validator, 100-run replay. |
| Scope creep adds 2P/editor/online. | High | Medium | MVP stop line, no editor before format lock, cut features before extending. |

---

## 14. Definition of done

Done when all ten systems state purpose, approach, data, tuning, acceptance, dependency; build order has 8–12 estimated packages with playable markers; slice names three rooms, two traps, and proof juice; risk register has five ranked risks; document is committed.

The next gate is the vertical slice, not the campaign.
