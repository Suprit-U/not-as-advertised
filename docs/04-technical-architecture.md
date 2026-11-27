# Not As Advertised — Technical Architecture

**Phase 4 of 6.** Architecture for the game defined in `docs/02-game-concept.md` and planned in `docs/03-development-roadmap.md`. The constraints that decide everything: a 480×270 single-screen platformer, two swappable tile layers, data-authored traps, deterministic instant retry, a browser build that loads fast, and one developer.

---

## Part A — Engine comparison

### Criteria and weights

Scores are 1–5 (5 best). Weights sum to 100 and reflect this game, not general engine quality.

| Criterion | Weight | Why |
|---|---:|---|
| Time to first playable | 10 | Test the loop before content. |
| Pixel-perfect single-screen fit | 12 | 16 px tiles, integer scale, AABB. |
| Bundle size / web load | 15 | A 5 MB game cannot ship a 30 MB runtime. |
| Instant retry + determinism | 12 | Under 400 ms; tick-exact replays. |
| Level authoring speed | 10 | 90 rooms, two layers, JSON traps. |
| Iteration speed | 10 | Hot reload and live tuning. |
| Desktop packaging | 6 | Steam without a second codebase. |
| Asset pipeline | 6 | Pixel atlas, OGG, bitmap fonts. |
| Long-term maintenance | 7 | One developer, few dependencies. |
| Community help | 7 | Answers when it breaks. |
| Solo TCO | 5 | Licences and tooling time. |

### Scores

| Criterion | Weight | Vanilla TS + Canvas | Phaser 3.90 | Godot 4 | Unity |
|---|---:|---:|---:|---:|---:|
| Time to first playable | 10 | 2 | 5 | 4 | 3 |
| Pixel-perfect single-screen fit | 12 | 5 | 4 | 5 | 3 |
| Bundle size / web load | 15 | 5 | 4 | 1 | 1 |
| Instant retry + determinism | 12 | 5 | 4 | 4 | 3 |
| Level authoring speed | 10 | 2 | 4 | 4 | 3 |
| Iteration speed | 10 | 3 | 5 | 4 | 3 |
| Desktop packaging | 6 | 4 | 5 | 5 | 4 |
| Asset pipeline | 6 | 2 | 4 | 4 | 5 |
| Long-term maintenance | 7 | 3 | 4 | 4 | 3 |
| Hiring/community help | 7 | 3 | 5 | 4 | 5 |
| Solo TCO | 5 | 4 | 4 | 4 | 2 |
| **Weighted total / 500** | **100** | **363 (72.6)** | **433 (86.6)** | **373 (74.6)** | **297 (59.4)** |

### Recommendation

**Phaser 3.90.0 + Vite 8.4.0 + TypeScript 7.0.2, with the simulation written as engine-agnostic TypeScript and Phaser used only as the render/input/audio shell. Desktop ships through Tauri 2.12.6.**

Phaser removes the expensive plumbing — scenes, asset loading, input, audio, tweens, particles, atlases — without owning the parts that must be exact. The controller, collision, trap runtime, meter, and death/respawn are plain TypeScript with no Phaser imports, so the deterministic core runs in Node and the engine stays replaceable. Phaser 3.90 is mature; 4.2.1 is current but newer.

**Why not vanilla Canvas.** Smallest bundle and total control, and the fallback if Phaser's payload hurts. But it costs weeks rebuilding tile rendering, scenes, loading, input, audio pooling, particles, and UI. The 70-point gap is mostly time-to-playable and authoring.

**Why not Godot 4.** Excellent editor and desktop export, but the web build is a 20–40 MB WebAssembly payload before assets — a 4–8× runtime tax on a 5 MB game and a slow cold start.

**Why not Unity.** Same payload problem, heavier editor, longer builds, licensing uncertainty, and a 3D-first ecosystem.

**Honest trade-off.** Phaser's full build is 1.196 MB minified, 316.7 KB gzip (measured from `phaser@3.90.0`). A custom build excluding unused physics and plugins targets 200–230 KB gzip; app and first-zone assets add ~150 KB. Budget: 450 KB.

---

## Part B — Architecture of the chosen stack

### Stack

| Layer | Choice | Version |
|---|---|---|
| Language | TypeScript, strict | 7.0.2 |
| Build/dev server | Vite | 8.4.0 |
| Engine | Phaser, Canvas renderer | 3.90.0 |
| Schema validation | Zod | 4.6.7 |
| Unit tests | Vitest | 5.1.2 |
| Browser tests | Playwright | 1.65.1 |
| Desktop shell | Tauri | 2.12.6 |
| Package manager | pnpm | 10.x |

### Directory structure

```text
not-as-advertised/
├─ index.html                  # Canvas mount; no game logic
├─ package.json / vite.config.ts / tsconfig.json  # Scripts, build, strict TS
├─ public/
│  ├─ atlas/game.png|json      # Packed tiles, sprites, UI icons
│  └─ audio/sfx.ogg|json       # Audio sprite; music/*.ogg per zone
├─ content/
│  ├─ levels/manifest.json     # Ordered ids, paths, unlock groups
│  └─ levels/arrival/01/       # One folder per floor; JSON rooms
├─ src/
│  ├─ main.ts                  # Entry: save, mount Phaser, Boot
│  ├─ app/                     # bootstrap.ts, config.ts, routes.ts
│  ├─ sim/                     # Engine-agnostic; no Phaser imports
│  │  ├─ world.ts              # Tick step, entities, tiles, layer state
│  │  ├─ player.ts             # Intent -> velocity -> collision
│  │  ├─ physics.ts            # Gravity, carry, integration
│  │  ├─ collision.ts          # AABB, one-way, substepping
│  │  ├─ layers.ts             # REAL/PRINT, meter, transitions
│  │  ├─ traps/runtime.ts      # Trigger + step execution
│  │  ├─ traps/ops.ts          # Seven deterministic ops
│  │  ├─ entities.ts           # Entity factory and props
│  │  └─ snapshot.ts           # Reset and state hash
│  ├─ level/                   # schema.ts, loader.ts, validator.ts, manifest.ts
│  ├─ replay/                  # recorder.ts, player.ts, hash.ts
│  ├─ save/                    # schema.ts, migrate.ts, storage.ts
│  ├─ telemetry/devLog.ts      # Dev-only event buffer
│  ├─ debug/tools.ts           # Hitboxes, trap state, frame graph
│  ├─ phaser/
│  │  ├─ game.ts               # Phaser.Game config, CANVAS renderer
│  │  ├─ scenes/               # Boot, Preload, Game, Ui
│  │  ├─ render/               # tileRenderer, entityRenderer, vfx
│  │  ├─ input/actionMap.ts    # Keyboard/gamepad -> intent
│  │  └─ audio/audio.ts        # Unlock, pools, ducking, crossfade
│  └─ ui/                      # screens.ts, strings.ts
├─ tools/                      # validate-levels.ts, replay-check.ts
├─ tests/                      # physics.test.ts, traps.test.ts, replays/
└─ src-tauri/                  # Tauri 2 shell, icons, capabilities
```

### Module responsibilities

| Module | Responsibility |
|---|---|
| `app/bootstrap` | Construct sim, renderer, audio, save, scenes; own lifecycle. |
| `phaser/input` | Map devices to six intents; edge/held state per tick. |
| `sim/physics` + `collision` | Gravity/carry; AABB vs tiles and solids; one-way and corner correction. |
| `sim/world` | Tiles, entities, traps, meter, tick; step one tick. No rendering or storage. |
| `sim/entities` | Entity factory and per-type props; not an ECS. |
| `level/loader` | Parse JSON, build World, bind tile chars and entities. |
| `sim/layers` | REAL/PRINT, raise/lower, meter; collision swaps at transition start. |
| `sim/traps/runtime` | Triggers, tick-offset steps, reset. No timers or RNG. |
| `phaser/render` | Draw the snapshot at interpolation alpha; snap pixels. |
| `phaser/audio` | Unlock, pool voices, duck music, persist mute. |
| `ui` | Screens, HUD, death card, settings, focus, copy. |
| `save` | Persistence, migration, corruption fallback. No mid-level state. |
| `telemetry/devLog` | Dev-only ring buffer; no server. |
| `debug/tools` | Overlay: hitboxes, trap state, layer alpha, frame graph. |

### Game loop

Fixed 60 Hz simulation with an accumulator; rendering interpolates between ticks. Gameplay never uses delta time.

```ts
const STEP = 1 / 60;
const MAX_STEPS = 5;
let acc = 0, last = performance.now();

function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  if (!paused) {
    acc += dt;
    let n = 0;
    while (acc >= STEP && n++ < MAX_STEPS) {
      sim.step(STEP, input.sampleTick());
      acc -= STEP;
    }
    if (n === MAX_STEPS) acc = 0; // drop the backlog, never spiral
  }
  render(sim.previous, sim.current, acc / STEP);
  requestAnimationFrame(frame);
}
```

- **Pause** stops the accumulator and meter; UI still renders.
- **Tab blur** pauses after 100 ms; the first frame back resets `last` and clears the accumulator.
- **Determinism:** integer tick counters, fixed step, seeded RNG only in the daily audit, input sampled once per tick. No `Math.random`, `Date.now`, or delta inside `sim`.
- **Replays** store `{levelId, seed, inputs: [{tick, intent}]}`; the same binary must hash identically at tick N.

### Level representation

`src/level/schema.ts` (Zod) is the source of truth; JSON Schema is generated for editors. A level is one 30×17 grid, two tile layers, entities, and traps.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["schemaVersion", "id", "title", "zone", "floor", "par", "grid", "layers", "entities", "traps", "meta"],
  "properties": {
    "schemaVersion": { "const": 1 },
    "id": { "type": "string", "pattern": "^[a-z0-9]+(-[a-z0-9]+)*$" },
    "title": { "type": "string", "maxLength": 40 },
    "zone": { "enum": ["arrival", "pool", "buffet", "spa", "penthouse", "roof"] },
    "floor": { "type": "integer", "minimum": 1, "maximum": 3 },
    "par": { "type": "number", "exclusiveMinimum": 0 },
    "grid": {
      "type": "object", "required": ["w", "h", "tile"],
      "properties": { "w": { "const": 30 }, "h": { "const": 17 }, "tile": { "const": 16 } }
    },
    "layers": {
      "type": "object", "required": ["real", "print"],
      "properties": { "real": { "$ref": "#/$defs/rows" }, "print": { "$ref": "#/$defs/rows" } }
    },
    "entities": { "type": "array", "items": { "$ref": "#/$defs/entity" } },
    "traps": { "type": "array", "items": { "$ref": "#/$defs/trap" } },
    "meta": {
      "type": "object", "required": ["music", "evidence"],
      "properties": {
        "music": { "enum": ["lobby", "pool", "buffet", "spa", "penthouse", "manager"] },
        "evidence": { "type": "boolean" },
        "hint": { "type": "string" },
        "printBudget": { "type": "number", "minimum": 0 }
      }
    }
  },
  "$defs": {
    "rows": { "type": "array", "minItems": 17, "maxItems": 17, "items": { "type": "string", "minLength": 30, "maxLength": 30 } },
    "entity": {
      "type": "object", "required": ["id", "type", "x", "y", "layer"],
      "properties": {
        "id": { "type": "string" },
        "type": { "enum": ["spawn", "exit", "platform", "hazard", "mover", "pickup", "decor"] },
        "x": { "type": "integer" }, "y": { "type": "integer" },
        "layer": { "enum": ["real", "print", "both"] },
        "props": { "type": "object" }
      }
    },
    "trap": {
      "type": "object", "required": ["id", "layer", "trigger", "steps"],
      "properties": {
        "id": { "type": "string" },
        "layer": { "enum": ["real", "print", "both"] },
        "trigger": { "$ref": "#/$defs/trigger" },
        "steps": { "type": "array", "minItems": 1, "items": { "$ref": "#/$defs/step" } },
        "reset": { "const": "level" }
      }
    },
    "trigger": {
      "type": "object", "required": ["shape", "on"],
      "properties": {
        "shape": { "type": "array", "items": { "type": "integer" }, "minItems": 4, "maxItems": 4 },
        "on": { "enum": ["enter", "exit", "stay"] },
        "once": { "type": "boolean" },
        "layer": { "enum": ["real", "print", "both"] }
      }
    },
    "step": {
      "type": "object", "required": ["op", "at"],
      "properties": {
        "op": { "enum": ["setSolid", "setActive", "moveBy", "spawn", "signal", "sfx", "shake"] },
        "target": { "type": "string" }, "value": {}, "at": { "type": "integer", "minimum": 0 }
      }
    }
  }
}
```

**Tiny example.** The print layer adds a six-tile bridge over a spike pit. Entering the middle hides the bridge 150 ms later, so the player can just make the jump if they react. The exit is real-only.

```json
{
  "schemaVersion": 1,
  "id": "arrival-01-01",
  "title": "Poolside",
  "zone": "arrival",
  "floor": 1,
  "par": 25,
  "grid": { "w": 30, "h": 17, "tile": 16 },
  "layers": {
    "real": [
      "##############################",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "############^^^^^^############",
      "##############################"
    ],
    "print": [
      "##############################",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "############......############",
      "##############################"
    ]
  },
  "entities": [
    { "id": "spawn", "type": "spawn", "x": 2, "y": 14, "layer": "real", "props": {} },
    { "id": "exit", "type": "exit", "x": 27, "y": 14, "layer": "real", "props": {} },
    { "id": "bridge", "type": "platform", "x": 12, "y": 15, "layer": "print", "props": { "w": 6, "h": 1, "solidIn": "print" } }
  ],
  "traps": [
    {
      "id": "pool-lie",
      "layer": "both",
      "trigger": { "shape": [10, 12, 4, 3], "on": "enter", "once": true },
      "steps": [
        { "op": "sfx", "value": "page-rip", "at": 0 },
        { "op": "setSolid", "target": "bridge", "value": false, "at": 150 },
        { "op": "shake", "value": 2, "at": 150 }
      ],
      "reset": "level"
    }
  ],
  "meta": { "music": "pool", "evidence": true, "hint": "The gloss seam is the tell.", "printBudget": 1 }
}
```

### Trap implementation

A trap is a trigger plus ordered steps. Steps run on tick offsets, never timers; one runtime serves every trap.

```ts
function stepTrap(trap: Trap, world: World, tick: number) {
  if (!trap.fired && overlaps(world.player, trap.trigger, trap.layer)) {
    trap.fired = true;
    trap.startTick = tick;
  }
  if (!trap.fired) return;
  for (const step of trap.steps) {
    if (step.done || tick - trap.startTick < step.at) continue;
    step.done = true;
    switch (step.op) {
      case "setSolid": world.entity(step.target).solid = step.value; break;
      case "setActive": world.entity(step.target).active = step.value; break;
      case "moveBy": world.entity(step.target).body.offset(step.value); break;
      case "spawn": world.spawn(step.target, step.value); break;
      case "signal": world.emit(step.target); break;
      case "sfx": world.audio(step.value); break;
      case "shake": world.fx.shake(step.value); break;
    }
  }
}
```

A death restores the pre-level snapshot: `fired`, `done`, positions, solids, active flags, projectiles, meter. `step.done` is part of that snapshot, so retry is byte-identical to a fresh load. No `setTimeout`, `Math.random`, or `Date.now`.

**Same primitives, eight-plus families.** No family gets engine code.

| Family | Primitives | Data that changes |
|---|---|---|
| Photo Floor | SolidToggle + Trigger | Bridge solid only in print; trigger hides it. |
| Infinity Pool | Hazard + SolidToggle | Print water is calm; real water is acid. |
| Complimentary Breakfast | Spawner + Timer + Hazard | Dish drops; tongs fire on a fixed beat. |
| Five-Star Door | SolidToggle + Trigger | Fake door becomes wall; real exit has a sign. |
| Spa Day | Hazard + Timer + Mover | Towel blades pulse; steam crusher descends. |
| Shuttle Service | Mover + Trigger + Timer | Platform leaves without you or drops mid-ride. |
| Fine Print | SolidToggle + Timer | Print platform expires after N ticks. |
| Renovation | Sequencer + SolidToggle + Timer | Reprint swaps which layer is safe. |

Ocean View, Concierge, and Room Service are the same primitives with different targets and timing. Adding a trap means adding JSON steps and art; only a new *op* (for example `setGravity`) changes engine code.

### Adding a level

1. Copy `content/levels/_template.json` to `content/levels/<zone>/<floor>/<id>.json`.
2. Register it in `content/levels/manifest.json`: `{ "id": "arrival-01-06", "path": "arrival/01/arrival-01-06.json", "unlock": "arrival-01-05" }`.
3. Run `pnpm validate:levels -- --id arrival-01-06`.
4. Run `pnpm dev -- --level arrival-01-06`; the flag boots directly into the room.
5. Playtest, set `par` from three clean runs plus 20%, lock and commit.

The validator checks: Zod schema/version; 17 rows of 30 characters; one spawn and one real exit, in bounds and not in solids; exit reachable by the base move set (BFS over standable tiles, print platforms within meter budget); trap targets exist; unique ids; `par` 5–90; no print-only exit; every print-only solid has a real counterpart or `lie` flag; known tile/music ids; no entity outside the grid; no one-way route without a return or restart.

### Physics and collision

AABB, 12×22 px, against a 30×17 tile grid. No slopes, rotation, or physics bodies.

- **Integration:** gravity, clamp to 430 px/s, move X, resolve, move Y, resolve. X-first prevents corner snagging.
- **Tunnelling:** terminal fall is 7.2 px/tick, above a 4 px threshold, so Y splits into `ceil(abs(dy) / 4)` substeps.
- **One-way:** collide only when `vy >= 0` and the previous bottom was at or above the tile top plus 1 px. No drop-through in MVP.
- **Moving platforms:** resolve as solids after their move; carry the player by the delta; add 50% of horizontal velocity on jump.
- **Corner correction:** a ceiling hit within 3 px of a corner nudges horizontally instead of stopping the jump.
- **Order:** intent → accel/decel → gravity → platforms → X sweep → Y sweep → one-way → triggers → hazard → exit.
- **Determinism:** px and seconds, fixed step, no engine physics. Replays are per-build hashes.

### Rendering

Phaser `CANVAS` at 480×270, integer-scaled and letterboxed to 16:9. No camera movement.

- **Layers:** background, real tile `RenderTexture`, print tile `RenderTexture`, entities, FX, UI scene. Tile layers crossfade by alpha during RAISE/LOWER.
- **Static batching:** each tile layer renders once into a 480×270 `RenderTexture`; only Renovation re-renders. Draw calls stay under 40.
- **Atlas:** one 1024×1024 atlas per zone for tiles, Mara, props, UI.
- **Pixel snapping:** `Math.round` sprite positions; `roundPixels: true`; physics may keep fractions.
- **Why not WebGL:** under 100 sprites, two static textures, no shaders. Canvas avoids context loss and shader issues on old laptops. Switching to `Phaser.WEBGL` is a config change if profiling demands it.

### Audio

Phaser WebAudio, unlocked on first `pointerdown` or `keydown`. If suspended, show "click to enable sound"; never fail silently.

- **SFX:** one OGG audio sprite, 24 clips, 8 voices; steal oldest. P0 events get a reserved voice.
- **Music:** one 60–90 s loop per zone, 400 ms crossfade, duck −6 dB for 300 ms on death and boss stamps.
- **Persistence:** mute and volumes live in settings, applied before the first sound.
- **Fallback:** if WebAudio is unavailable, HTMLAudio for music and muted SFX; the game stays playable.

### Save, settings, and errors

`localStorage["naa.save.v1"]` stores `{version, unlocks, best, evidence, endings, seenHints}`. `naa.settings.v1` stores volumes, shake, reduced motion, colourblind mode, hold/toggle, bindings. No mid-level state; the level is the checkpoint.

Writes go to `naa.save.bak`, then the primary key. Load parses with Zod; on failure, try the backup; then start fresh and show "We restored your stay from the lobby". Migrations are pure `v1 -> v2` functions tested with fixture saves.

An error boundary stops the sim and shows a "Check Out" screen with reload. Dev builds log the stack and last 300 sim events; production logs nothing to a server.

### Performance targets and budget

Target: 60 fps on a 2019 mid-range laptop (Intel UHD 620) and a mid-range Android phone (Snapdragon 665, 4 GB), in Chrome and Safari.

| Budget | Target |
|---|---|
| Frame | 16.6 ms; sim ≤2 ms, render ≤6 ms, audio ≤1 ms, GC ≤1 ms |
| Entities | 128 active; 32 traps; 16 projectiles |
| Particles / voices | 64 alive, 24 per burst; 8 SFX + 1 music |
| Draw calls / memory | <40; <80 MB after 30 minutes |
| Initial payload | <450 KB gzip; first playable <2 s at 2 Mbps |
| Full download | <5 MB, lazy per zone |
| Load to title | <1 s desktop, <2.5 s mobile |

Profiling: Chrome at 4× CPU throttle; `actualFps`, frame graph, sim/render marks, heap snapshots, Android debugging, 100-death soak; ticket any frame over 20 ms.

### Desktop packaging

| Option | Installer size | Effort | Verdict |
|---|---:|---:|---|
| **Tauri 2.12.6** | ~6–12 MB | 2–3 days | **Chosen.** Small, uses system WebView, Rust toolchain. |
| Electron | ~90–150 MB | 1 day | Fallback if WebView parity breaks. Too heavy for a 5 MB game. |
| PWA only | 0 MB | 0 days | Demo only; no Steam, no offline installer. |

Tauri wraps the same Vite build. Test WebView2 (Windows 10/11), WKWebView (macOS), WebKitGTK (Linux); Canvas, WebAudio, and localStorage are supported. Budget one week for signing, auto-update, and Steam depot wiring after the slice.

### Testing strategy

- **Unit (Vitest):** jump height 42 px ±1, coyote 100 ms, buffer 120 ms, one-way behaviour, substep tunnelling, meter drain/refill, every trap op, snapshot reset, save migration.
- **Headless validator:** `pnpm validate:levels` over all JSON; fails CI on schema, reachability, duplicate ids, missing targets.
- **Golden replays:** 20 recorded runs with fixed seed and input log; assert state hash at every 60 ticks. A physics or trap change that alters a run must update the hash intentionally.
- **Browser smoke (Playwright):** load, start, toggle, die, retry under 400 ms, complete a room, reload and confirm save.
- **Manual QA:** Chrome/Firefox/Safari, keyboard/gamepad, 1×/2×/4×, tab blur, audio blocked, corrupted save, reduced motion, colourblind mode, 30-minute soak.

---

## Part C — Build vs buy

| Need | Decision | Library / version | Cost | Reason |
|---|---|---|---:|---|
| Input | Buy + adapter | Phaser input 3.90 | 0 | Devices solved; action map ours. |
| Audio | Buy | Phaser WebAudio 3.90 | 0 | Unlock/decode; pooling ~200 LOC. |
| Tweening | Buy, visual only | Phaser Tweens 3.90 | 0 | Never tween gameplay. |
| Particles | Buy | Phaser Particles 3.90 | 0 | Confetti/dust only. |
| UI | Buy + custom | Phaser Scenes + bitmap font | 0 | One visual language; hidden DOM mirror. |
| Physics | **Build** | Custom AABB, ~400 LOC | ~8 KB | Arcade is not tick-exact. |
| Level validation | Buy + custom | Zod 4.6.7 | ~14 KB | Schema/types; reachability custom. |
| Save | **Build** | localStorage wrapper, ~120 LOC | ~2 KB | Tiny schema. |
| Telemetry | **Build** | Dev-only ring buffer | dev | No server or SDK. |
| Desktop | Buy | Tauri 2.12.6 | 0 web | Single-digit MB; Electron 10× larger. |
| Testing | Buy | Vitest 5.1.2, Playwright 1.65.1 | dev | Standard, CI-friendly. |


