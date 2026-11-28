# Level Devil Blueprint — *Not As Advertised*

A research, design, and technical-planning workspace for an original single-screen trap platformer informed by the design grammar of *Level Devil* (Unept, 2025). It is not a clone: no *Level Devil* character, palette, door metaphor, level layouts, audio, or code is used. M0–M8 deliver a playable eight-room web release candidate plus a Tauri 2 desktop scaffold.

## The game

*Not As Advertised* is a 480×270 comedy puzzle-platformer. **Mara Quill**, a deadpan travel critic, reviews the **Vista Meridian**, a five-star resort that edits itself to match its brochure. One button raises the brochure: the advertised room appears, print-only platforms become solid, and real hazards hide behind clean paper. The exit is always real. A three-star “benefit of the doubt” meter limits how long she can look.

The MVP is eight rooms, six traps, one zone, and 43 developer-days: **week 10 full-time**, **week 21 part-time**. The paid v1.0 is 90 rooms, six zones, and three bosses: **week 26 full-time**, **week 56 part-time**. Price target **$7–10**.

## Status

**M0–M8 delivered — release candidate.** M0 Foundation, M1 Move & Die, M2 Brochure/Layers/Meter, M3 Trap Runtime, M4 First Playable, M5 Menus & Slice Polish, M6 Content Complete, M7 audio/VFX/save/touch/packaging, and M8 balance/release-candidate hardening are implemented: fixed 60 Hz simulation, AABB movement, one-way platforms, coyote/buffer, variable jump, spikes, death/respawn, a Zod-validated two-layer room format, the four-state brochure, the three-star meter, a deterministic trap runtime with nine primitives, seven family recipes, eight JSON rooms, print-palette rendering, the Phaser Canvas shell, and a title → intro → play → death → complete → review flow with pause. BUILD-5 adds menus, keyboard/gamepad/pointer focus, persisted settings under `naa.settings.v1`, live shake/reduced-motion/colourblind/brochure-mode options, and the three-element HUD. BUILD-6 adds the five remaining rooms, the exact eight-room manifest, the Management Reprint layer-swap preview, safe dev warping, and a campaign e2e. BUILD-7A adds asset-free WebAudio P0 SFX and six GDD-tempo zone beds, first-input unlock, mixer and ducking, the VFX layer (death flash, ≤2 px shake, squash/stretch, page flutter, ≤64 particles), and a Zod v1 save with backup/fallback, Continue, and best-run grades. The campaign runs Welcome Amenities → Poolside → Infinity Pool → Room with a View → Complimentary Breakfast → The Fine Print → Do Not Disturb → The Renovation. BUILD-7B adds the touch overlay, the Tauri 2 desktop scaffold, Phaser/zod vendor chunk splitting, and a DEV-only FPS overlay. BUILD-8 adds the eight-room balance contract, a 100-death death-to-control soak, the release checklist, and this final status. The documentation set is 12 design documents plus `docs/13-build-log.md` and `docs/14-release-checklist.md`. The web release candidate is validated; physical gamepad QA, native packaging on a Rust host, and final art/audio remain next.

## Documents

| # | File | Words | Contents |
|---|---|---:|---|
| 01 | `docs/01-research-level-devil.md` | 3,500 | Sourced *Level Devil* research, trap taxonomy, and IP boundaries. |
| 02 | `docs/02-game-concept.md` | 2,798 | Original premise, Mara, brochure mechanic, trap families, differentiation. |
| 03 | `docs/03-development-roadmap.md` | 3,500 | Ten systems with data, tuning, dependencies, and acceptance criteria. |
| 04 | `docs/04-technical-architecture.md` | 3,499 | Engine comparison, Phaser stack, schema, collision, rendering, packaging. |
| 05 | `docs/05-mvp-scope.md` | 2,498 | Eight rooms, six traps, 43 days, DoD, cut lines, playtest gate. |
| 06 | `docs/06-gdd.md` | 5,016 | Design source of truth: pillars, rules, content, UI, art, audio, narrative. |
| 07 | `docs/07-feature-breakdown.md` | 2,493 | 44 P0 features, dependencies, estimates, build-vs-buy, feature risks. |
| 08 | `docs/08-milestone-roadmap.md` | 2,028 | M0–M8, full/part-time calendars, Gantt, schedule risks, kill criteria. |
| 09 | `docs/09-assets.md` | 2,141 | 45 P0 assets, atlases, audio, tools, licences, 3.82 MB budget. |
| 10 | `docs/10-level-design-strategy.md` | 2,598 | Room grammar, lie budget, 90-room slate, authoring workflow. |
| 11 | `docs/11-technical-challenges.md` | 2,400 | 18 technical failure modes with tests and fallbacks. |
| 12 | `docs/12-final-recommendation.md` | 2,001 | Stack decision, scope, money, thresholds, IP, next actions. |
| 13 | `docs/13-build-log.md` | 7,028 | BUILD-1–8 command log, decisions, known issues, and next phase. |
| 14 | `docs/14-release-checklist.md` | 1,655 | M8 pre-ship gates: tests, bundle, licences, accessibility, save fallback, Tauri, P0s, playtest, kill criteria. |

## Key decisions

| Decision | Choice |
|---|---|
| Stack | Phaser 3.90.0, Vite 8.4.0, TypeScript 7.0.2, Canvas, Tauri 2.12.6 |
| Architecture | Simulation is engine-agnostic TypeScript; Phaser is render/input/audio only |
| Resolution | 480×270, 16 px tiles, 30×17 grid, one static screen |
| Signature verb | Raise/lower a physical brochure to swap advert and reality |
| Meter | 3.0 stars; drain 0.9/s raised; refill 0.35/s after 0.4 s; 0.6 s empty lock |
| MVP | 8 rooms, 6 traps, one zone, 43 dev-days, free demo |
| v1.0 | 90 rooms, 6 zones, 3 bosses, two endings, $7–10 |
| Timeline | Week 10 full-time / week 21 part-time (MVP); week 26 / week 56 (v1.0) |
| Budget | $0 starter stack; ~$100 comfortable; 3.82 MB MVP build |
| First gate | 3-room slice: 3/5 finish and explain the brochure, or redesign |

## Repo map

| Path | Contents |
|---|---|
| `docs/` | The 12 phase documents, build log, and release checklist. |
| `src/sim/` | Engine-agnostic simulation: clock, collision, player, brochure, meter, world, flow, settings, deterministic trap runtime, constants, types. |
| `src/level/` | Zod level schema, JSON loader with real/print layers, manifest validation, and the eight-room campaign order. |
| `src/audio/` | Asset-free WebAudio engine: P0 SFX, six GDD-tempo beds, mixer, unlock, and ducking. |
| `src/save/` | Zod v1 save schema, localStorage persistence, backup, corrupt-file fallback, and best-run records. |
| `src/phaser/` | Phaser scenes, the menu-aware input map, the colourblind palette, and the VFX layer. |
| `content/levels/` | Data-authored rooms: `greybox-01` plus the eight campaign rooms from `arrival-01-01` to `roof-01-01`. |
| `tests/unit/` | Vitest simulation, flow, settings, save, audio, VFX, trap, schema, and balance tests (14 files, 116 tests). |
| `tests/e2e/` | Playwright browser tests (6 tests: campaign/review, opening mechanics, menus/settings, save/continue, touch overlay, 100-death soak). |
| `src-tauri/` | Tauri 2 desktop scaffold: config, Cargo manifest, capabilities, and entry point. |
| `research/` | Source notes, URLs, and the Phase 2 name check. |
| `design/` | Empty; future working notes after the GDD. |
| `tech/` | Empty; future implementation notes. |

## Next action

The M8 release candidate is complete. Next: run the external five-tester playtest against the thresholds in `docs/14-release-checklist.md`, validate native packaging on a machine with Rust/cargo and app icons, complete physical gamepad QA, then replace temporary art and synthesized audio. Do not add content before the playtest gate is measured. The full plan is in `docs/08-milestone-roadmap.md`; the design rules are in `docs/06-gdd.md`; the gate record is in `docs/14-release-checklist.md`.
