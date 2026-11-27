# Not As Advertised — Feature Breakdown

**Phase 6B.** The buildable list behind docs/05 and docs/06. It keeps the **43-dev-day MVP**; doc 03's 68-day plan assumed 24 rooms, a boss, and evidence, so 43 supersedes 68. No design is reopened.

## 1. How to read this

**P0** blocks ship and cannot depend on P1; cut the dependency or move the feature. **P1** is v1.0: 90 rooms, six zones, bosses, meta, Steam, editor, localization. **P2** is post-launch or never.

A **dev-day** is 6.5 focused hours for one developer with placeholder art/audio. Risk is **L/M/H** for schedule; acceptance is binary.

## 2. Master feature table

P0 rows sum to **43.0 days**.

| System | ID | Feature | P | Depends | Days | Acceptance | Risk |
|---|---|---|---|---:|---|---|---|
| Core | C1 | Fixed-step loop | P0 | — | 1.5 | 60 Hz; replay identical | M |
| Core | C2 | Room flow, restart, next | P0 | C1, L1 | 0.5 | Title→8→review | L |
| Core | C3 | Input action map | P0 | — | 0.5 | Six actions; one tick | L |
| Player | P1 | Run, jump, gravity, cut | P0 | C1, C3 | 1.5 | 42 px; 57 px | M |
| Player | P2 | AABB, one-way, carry | P0 | C1 | 1.0 | No tunnel at 430 px/s | H |
| Player | P3 | Coyote, buffer, corner | P0 | P1, P2 | 0.5 | 100/120 ms; 3 px | L |
| Brochure | B1 | Layer state machine | P0 | P1, P2 | 2.0 | 100 ms; no overlap | H |
| Brochure | B2 | Meter economy | P0 | B1 | 1.0 | Exact drain/refill/lock | M |
| Brochure | B3 | Two-layer tiles/palette | P0 | B1, R1 | 0.5 | Print solid only raised | M |
| Traps | T1 | Eight primitives | P0 | C1, L1 | 1.5 | Six traps data-only | H |
| Traps | T2 | Photo Floor | P0 | T1 | 0.5 | Bridge vanishes | L |
| Traps | T3 | Infinity Pool | P0 | T1 | 0.5 | Print safe; real kills | L |
| Traps | T4 | Five-Star Door | P0 | T1 | 0.5 | Poster fake; service real | L |
| Traps | T5 | Breakfast | P0 | T1 | 0.5 | Fixed beat; named cause | L |
| Traps | T6 | Fine Print | P0 | T1 | 0.5 | Expires on lower | L |
| Traps | T7 | Unphotographed | P0 | T1, B1 | 0.5 | Brochure denied | L |
| Traps | T8 | Renovation reprint | P0 | T1, B1 | 1.0 | Two-second preview | H |
| Levels | L1 | JSON loader, hot reload | P0 | C1 | 1.0 | 8 rooms, no code | M |
| Levels | L2 | Validator, ten checks | P0 | L1 | 1.5 | Rejects ten fixtures | M |
| Levels | L3 | Eight MVP rooms | P0 | L1, L2, T2–T8 | 4.5 | 1–5 deaths each | H |
| Levels | L4 | Manifest, order, par | P0 | L1 | 0.5 | Correct order/par | L |
| Camera | R1 | Fixed renderer, integer scale | P0 | — | 0.5 | No blur or crop | L |
| Camera | R2 | Pixel snap, tiles, atlas | P0 | R1 | 0.5 | No seams at 1× | L |
| Camera | R3 | Shake, hit-stop, FX | P0 | R1 | 1.0 | Budgets; reduced motion | L |
| Death | D1 | Causes and exact reset | P0 | T1, P1 | 0.5 | Every cause named | H |
| Death | D2 | Respawn timing | P0 | D1 | 0.5 | Control ≤400 ms | M |
| Death | D3 | Death card | P0 | D1, U1 | 1.0 | Cause plus line | L |
| UI | U1 | Menus and next flow | P0 | C2, S1 | 2.0 | All screens, all inputs | M |
| UI | U2 | HUD meter/title/prompt | P0 | B2 | 0.5 | Exactly three elements | L |
| UI | U3 | Settings and persistence | P0 | S1 | 0.5 | Volume, shake, a11y persist | L |
| Audio | A1 | P0 SFX, three loops | P0 | R3 | 1.5 | Every P0 event audible | M |
| Audio | A2 | Unlock, mixer, duck | P0 | A1 | 0.5 | No clipping; starts on input | L |
| Save | S1 | Save v1, backup, fallback | P0 | C2 | 1.5 | Reload; corrupt fallback | M |
| Input | I1 | Keyboard and gamepad | P0 | C3 | 1.0 | Both finish level 1 | M |
| Input | I2 | Touch | P0 | C3 | 0.5 | Finishes level 1 | H |
| Platform | X1 | Web build and itch | P0 | all P0 | 0.5 | Under 5 MB; under 3 s | M |
| Platform | X2 | Tauri Windows | P0 | all P0 | 0.5 | Installer; save works | M |
| Tools | TL1 | Hot reload, dev overlay | P0 | L1 | 0.5 | Reload under 2 s | L |
| Telemetry | M1 | Local metrics | P0 | C1, D1 | 0.5 | Six numbers logged | L |
| A11y | AC1 | Shake, motion, colourblind | P0 | R3, U3 | 1.0 | Toggles work live | L |
| A11y | AC2 | Menu input parity | P0 | U1, I1, I2 | 0.5 | All screens, all devices | L |
| Meta | MT1 | Review card, wishlist | P0 | C2, U1 | 1.0 | Appears after room 8 | L |
| Meta | MT2 | Credits and controls | P0 | U1 | 0.5 | Reachable from title/pause | L |
| Meta | Q1 | Balance, playtest, RC | P0 | all P0 | 4.0 | Five testers; no P0/P1 | H |

P1/P2 features, grouped so the table stays readable. Days are estimates, not part of the 43.

| System | P1 features (days) | P2 features |
|---|---|---|
| Core | Directory 3, speedrun 1 | — |
| Player | — | Slopes, ice, wind, dash: never |
| Brochure | General reprint 2 | — |
| Traps | Ocean View .5, Concierge 3, Spa Day .5, Shuttle 1 | — |
| Levels | 90 rooms 60, 3 bosses 15, evidence/grades 5 | — |
| Camera | Zone art kits 20 | — |
| Death | Boss retry .5 | — |
| UI | Localization 5, achievements UI 3 | — |
| Audio | Six-zone soundtrack 10 | — |
| Save | Cloud 5, achievements 4 | — |
| Input | Remap 3 | — |
| Platform | Steam Win/mac/Linux 8 | Mobile stores 15 |
| Tools | Editor 15 | — |
| Telemetry | Daily audit/ghost 10 | — |
| A11y | Advanced a11y 3 | — |
| Meta | Ten keys/true ending 5 | 2P 30, cosmetics 10, combat 0, cutscenes 0, procedural 20 |

## 3. P0 scope

**C1 — Fixed-step loop.** 60 Hz accumulator, five catch-up steps; pause/blur stop. Not rollback/netcode. Failure: frame-rate physics.

**C2 — Room flow.** Title→room→death→complete→next→review, current room and attempts. Not level select/save. Failure: wrong room or stale traps.

**C3 — Input map.** Six actions for keyboard/gamepad. Not remap/chords. Failure: device fight or menu leak.

**P1 — Movement.** Acceleration, one jump, variable cut, terminal velocity. Not double jump/dash/slopes. Failure: floaty or unusable hop.

**P2 — Collision.** 12×22 AABB, X-then-Y, one-way, moving carry, fall substeps. Not slopes/physics engine. Failure: tunnel/snag/jitter.

**P3 — Forgiveness.** Coyote, buffer, 3 px corner as timers. Not extra leniency. Failure: controller blamed.

**B1 — Brochure state machine.** Four states, 100 ms, collision at start, one queued toggle, crossfade. Not free camera/partial layers. Failure: floor moves or light/dark read.

**B2 — Meter.** 3.0 stars, 0.9/0.35/0.4/0.6, death reset, pause freeze. Not upgrades/pickups. Failure: nuisance timer.

**B3 — Layers.** Two property sets, palettes, print solids, real hazards, one exit. Not separate geometry. Failure: layers play the same.

**T1 — Trap runtime.** Eight primitives, data triggers/steps/reset, snapshot. Not scripting/RNG/per-trap code. Failure: special cases collapse data.

**T2 — Photo Floor.** Built from primitives; telegraph and cause. Not other families. Failure: invisible gotcha.

**T3 — Infinity Pool.** Print safe, real kills. Failure: unclear tell.

**T4 — Five-Star Door.** Poster fake, service real. Failure: exit unreadable.

**T5 — Breakfast.** Fixed beat, named cause. Failure: timing unreadable.

**T6 — Fine Print.** Expires on lower. Failure: no cue.

**T7 — Unphotographed.** Brochure denied, real route. Failure: dead end.

**T8 — Renovation.** Reprint swaps properties after 2 s wet-paint/chime preview. Not general authoring. Failure: uncued safe-route change.

**L1 — JSON loader.** Schema v1, 30×17 rows, entities, triggers, hot reload. Not editor/scripting. Failure: programmer needed.

**L2 — Validator.** Ten checks incl reachability, bounds, IDs, print exit. Not visual editor. Failure: broken rooms reach playtest.

**L3 — Eight rooms.** Eight doc-05 rooms in order with deaths/par. Not 90 rooms/bosses/evidence. Failure: content becomes schedule.

**L4 — Manifest.** Ordered ID/title/zone/par/music. Not branching/map. Failure: order drifts.

**R1 — Renderer.** Phaser 480×270, integer scale, 16:9 letterbox, resize debounce. Not WebGL/camera follow. Failure: blur/crop.

**R2 — Pixels.** Snapping, tile layers, one atlas. Not skeletal/shaders. Failure: seams/unreadable.

**R3 — FX.** 2 px shake, hit-stop, flash, dust, confetti, flutter. Not bloom/long death. Failure: juice hides read.

**D1 — Death/reset.** Hazard/crusher/projectile/pit death; name cause; reset player/meter/traps/timers. Not lives/checkpoints. Failure: retry differs.

**D2 — Respawn.** 300 ms respawn, 350 ms control, 200 ms fade. Not long animation. Failure: punitive loop.

**D3 — Death card.** Cause+line card, 120 ms fade, jump dismiss. Not modal retry. Failure: joke after retry.

**U1 — Menus.** Title, pause, settings, complete/next, review, credits; focus/all inputs. Not directory/localization. Failure: input trap.

**U2 — HUD.** Meter, transient title, one prompt. Nothing else. Failure: extra HUD dilutes.

**U3 — Settings.** Volume, mute, shake, motion, colourblind, hold/toggle; persist. Not remap. Failure: reset/dead toggle.

**A1 — Audio.** Six SFX, three loops, one stinger, all hooks. Not final soundtrack/voice. Failure: silent traps.

**A2 — Mixer.** WebAudio unlock, buses, ducking, no clipping. Not dynamic layers. Failure: muted web.

**S1 — Save.** `naa.save.v1` unlocks/bests/settings/endings, backup, corrupt fallback. Not cloud/profiles. Failure: save bricks demo.

**I1 — Keyboard/gamepad.** Both finish level 1, hot-swap, glyphs. Not remap. Failure: deadzone/focus.

**I2 — Touch.** Left/right zones, jump/page, pause; no hidden gestures. Not store wrappers. Failure: thumbs cover room.

**X1 — Web.** Vite production, itch package, size/load budget. Not PWA. Failure: over 5 MB or slow.

**X2 — Tauri.** Windows installer, save path, audio/fullscreen smoke. Not signing/auto-update. Failure: no save.

**TL1 — Tools.** Hot reload, overlay for collision/state/meter/IDs. Not editor. Failure: rebuild every change.

**M1 — Metrics.** Attempts, deaths by cause, time, toggles, print time, quit; JSON export. Not server. Failure: opinion tuning.

**AC1 — Accessibility.** Shake 0–100%, reduced motion, colourblind shapes, hold/toggle. Not text scale. Failure: colour-only tell.

**AC2 — Menu parity.** Every screen by keyboard/gamepad/touch. Failure: touch stuck in settings.

**MT1 — Review card.** One-star review, advertised-vs-actual, wishlist, ending. Not evidence/grades. Failure: ends on menu.

**MT2 — Credits.** Credits and controls from title/pause. Failure: controls unfound.

**Q1 — Release candidate.** Five testers, balance, bugfix, performance/size, final build. Not new systems. Failure: stable but unfun.

## 4. Dependency graph and longest chains

```
C1 fixed loop
├── C2 room flow ── S1 save ── U1 menus ── D3 card
├── P1 movement ── P3 forgiveness
│   └── B1 brochure ── B2 meter ── U2 HUD
│       └── T8 renovation ── L3 rooms
├── P2 collision ── B1
├── L1 loader ── L2 validator
│   └── T1 trap runtime ── T2–T8 ── L3
└── R1 renderer ── R2 pixels ── R3 FX ── A1 audio ── A2 mixer
```

1. C1→P1→P2→B1→T8→L3→Q1: **15.5 days** (critical path).
2. C1→P1→B1→T8→L3→Q1: **14.5 days**.
3. C1→L1→T1→T2→L3→Q1: **13.0 days**.
4. C1→L1→L2→L3→Q1: **12.5 days**.
5. C1→T1→T8→L3→Q1: **12.5 days**.

Brochure, traps, and rooms are the schedule; the rest is short.

## 5. Thin vertical slice

Week-2 build, partial versions: **C1, C3, P1, P2, B1, B2, T1, T2, T3, L1, D1, D2, R1, R2, U2**. About **9 dev-days** if C1, P1, P2, B1, B2, T1, L1 are first-pass.

Playable: three greybox rooms, raise/lower, meter, Photo Floor, Infinity Pool, death/respawn, meter HUD. Not in slice: menus, save, gamepad, touch, final art, rooms 4–8. Pass: a stranger finishes room 1 and explains the rule.

## 6. Build vs buy

| Item | Decision | Hours |
|---|---|---:|
| Phaser 3.90 | Buy | 16 |
| Vite + TypeScript | Buy | 6 |
| Zod | Buy | 6 |
| Tauri | Buy | 12 |
| Vitest / Playwright | Buy | 16 |
| Phaser audio | Buy | 6 |
| Pixel font | Buy/free | 2 |
| AABB and carry | Write | 16 |
| Trap runtime | Write | 24 |
| Validator | Write | 12 |
| Save/migration | Write | 8 |
| Local telemetry | Write | 6 |
| Menus/focus | Write | 16 |

Buying the shell saves three weeks; custom simulation protects determinism.

## 7. Feature risk register

| Feature | Early warning | Fallback |
|---|---|---|
| B1 state machine | Toggle moves position or needs a special case. | Freeze collision; cut mid-air toggle. |
| T1 runtime | A second trap needs new code. | Four primitives; six data variants. |
| L3 rooms | A room takes over 45 minutes after room 4. | Seven rooms; merge 7–8. |
| I2 touch | Cannot finish level 1 in three tries. | Cut touch to v1.0. |
| X2 Tauri | Installer cannot write save. | Ship web-only MVP. |
| Q1 balance | Under five testers or median deaths over 6. | Tune rooms 1–3. |

## 8. “Not a feature” list

1. **More levels** — content; v1.0.
2. **Harder mode** — tuning; after balance.
3. **Skins** — art; P2.
4. **A boss** — content; v1.0.
5. **More story** — copy; cards/signage.
6. **Daily challenge** — P1 meta.
7. **Local 2P** — P2; doubles validation.
8. **Level editor** — P1 tool.
9. **Achievements** — P1 platform.
10. **Localization** — P1 text.

If it changes what the player can do, it is a feature. If it changes how much, how hard, or how it looks, it is content or tuning.
