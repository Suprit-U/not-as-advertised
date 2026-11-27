# Level Devil Blueprint — *Not As Advertised*

A research, design, and technical-planning workspace for an original single-screen trap platformer informed by the design grammar of *Level Devil* (Unept, 2025). It is not a clone: no *Level Devil* character, palette, door metaphor, level layouts, audio, or code is used. BUILD-3 adds a playable two-layer foundation, a data-driven trap runtime, and the first three rooms.

## The game

*Not As Advertised* is a 480×270 comedy puzzle-platformer. **Mara Quill**, a deadpan travel critic, reviews the **Vista Meridian**, a five-star resort that edits itself to match its brochure. One button raises the brochure: the advertised room appears, print-only platforms become solid, and real hazards hide behind clean paper. The exit is always real. A three-star “benefit of the doubt” meter limits how long she can look.

The MVP is eight rooms, six traps, one zone, and 43 developer-days: **week 10 full-time**, **week 21 part-time**. The paid v1.0 is 90 rooms, six zones, and three bosses: **week 26 full-time**, **week 56 part-time**. Price target **$7–10**.

## Status

**BUILD-3 complete.** M0 Foundation, M1 Move & Die, M2 Brochure/Layers/Meter, and M3 Trap Runtime are implemented: fixed 60 Hz simulation, AABB movement, one-way platforms, coyote/buffer, variable jump, spikes, death/respawn, a Zod-validated two-layer room format, the four-state brochure, the three-star meter, a deterministic trap runtime with eight primitives, six family recipes, three JSON rooms, print-palette rendering, and the Phaser Canvas shell. The first-playable menu loop is next (M4).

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
| 13 | `docs/13-build-log.md` | 1,899 | BUILD-1/2/3 command log, decisions, known issues, and next phase. |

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
| `docs/` | The phase documents plus the build log. |
| `src/sim/` | Engine-agnostic simulation: clock, collision, player, brochure, meter, world, deterministic trap runtime, constants, types. |
| `src/level/` | Zod level schema, JSON loader with real/print layers, and the three-room manifest. |
| `src/phaser/` | Phaser scenes and the six-action input map. |
| `content/levels/` | Data-authored rooms: `greybox-01`, `arrival-01-01`, and `pool-01-02`. |
| `tests/unit/` | Vitest simulation and schema tests (8 files, 53 tests). |
| `tests/e2e/` | Playwright browser tests (2 tests). |
| `research/` | Source notes, URLs, and the Phase 2 name check. |
| `design/` | Empty; future working notes after the GDD. |
| `tech/` | Empty; future implementation notes. |

## Next action

BUILD-4 / M4: first playable. Add the title, pause, settings, death card, complete/next flow, and the eight-room loop while keeping the BUILD-3 simulation and trap loop green. The full plan is in `docs/08-milestone-roadmap.md`; the design rules are in `docs/06-gdd.md`.
