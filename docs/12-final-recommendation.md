# Not As Advertised — Final Recommendation

**Phase 6D.** The design is ready to build; the build has not started. This document is the decision record: the stack, the one architectural rule, the scope, the money, the thresholds that justify continuing, and the ones that justify stopping. Read it once, then start the three-room slice.

---

## 1. One-page answer

Build *Not As Advertised* as a 480×270 single-screen comedy puzzle-platformer in **Phaser 3.90 + Vite + TypeScript**, with the simulation written as engine-agnostic TypeScript and Phaser used only as the render, input, and audio shell. Ship the MVP on the web and Windows through Tauri.

The MVP is **8 rooms, 6 traps, one zone, 43 developer-days**. Full-time, that is **week 10**; part-time at 15 hours a week, **week 21**. The paid v1.0 is **90 rooms, six zones, three bosses**, at **week 26 full-time / week 56 part-time**, with buffer to week 28/58. Price the paid v1.0 at **$7–10**; the MVP is a free demo.

The first action is not more design. It is the **three-room vertical slice** — Welcome Amenities, Poolside, Infinity Pool — with two traps, the brochure, the meter, death, and instant retry. Put five strangers in front of it. If fewer than three finish or explain the brochure, fix the teaching before authoring room four.

---

## 2. Final stack

| Layer | Choice | Version | Why |
|---|---|---|---|
| Language | TypeScript, strict | 7.0.2 | Catches state and schema errors before playtest. |
| Build/dev | Vite | 8.4.0 | Fast HMR; simple static build for web and Tauri. |
| Engine | Phaser, Canvas renderer | 3.90.0 | Scenes, input, audio, tweens, particles; mature and documented. |
| Desktop | Tauri | 2.12.6 | 6–12 MB installer, system WebView, same Vite build. |
| Schema | Zod | 4.6.7 | Runtime validation for levels and saves; TypeScript types from one source. |
| Unit tests | Vitest | 5.1.2 | Fast tests for physics, traps, meter, save migration. |
| Browser tests | Playwright | 1.65.1 | Boot, toggle, die, retry, complete, reload. |
| Package manager | pnpm | 10.x | Fast, strict, reproducible lockfile. |

No physics engine, ECS, state library, UI framework, or analytics SDK. The game is small enough that every added dependency is a liability.

---

## 3. Why Phaser wins

The weighted comparison in `docs/04-technical-architecture.md` scored four options out of 500:

| Option | Score | Verdict |
|---|---:|---|
| **Phaser 3.90** | **433 (86.6)** | **Chosen.** Best balance of time-to-playable, iteration, and web payload. |
| Godot 4 | 373 (74.6) | Excellent editor; 20–40 MB web runtime is fatal for a 5 MB game. |
| Vanilla TS + Canvas | 363 (72.6) | Smallest and most controllable; weeks of plumbing before the first trap. |
| Unity | 297 (59.4) | Heaviest editor, largest web payload, licensing uncertainty. |

Phaser wins on time to first playable, iteration speed, authoring, and community help. It loses one point to Canvas on pixel-perfect fit and one on bundle size, which is the honest trade-off: **payload, not performance**. The full Phaser build is 1.196 MB minified / 316.7 KB gzip; a custom build targets 200–230 KB gzip, leaving a 450 KB initial budget. If that budget breaks, the fallback is the vanilla Canvas renderer, not a heavier engine.

---

## 4. The one architectural rule

**The simulation is engine-agnostic TypeScript. Phaser is only the render, input, and audio shell.**

`src/sim` contains the world, player, physics, collision, layers, trap runtime, and snapshot. It imports nothing from Phaser. It runs at a fixed 60 Hz, samples one intent per tick, and can execute in Node for tests and replays. `src/phaser` owns scenes, tile rendering, input mapping, audio unlock, and VFX. `src/level` parses JSON with Zod and builds the world.

The consequence is testability: jump height, coyote, buffer, trap resets, and meter economy are unit tests, not manual checks. A replay is an input log plus a seed, hashed every 60 ticks. If a feature needs Phaser inside the simulation, reject it or put an adapter at the boundary. This rule is what keeps the game portable and the bugs reproducible.

---

## 5. Scope and timeline

| | MVP | v1.0 |
|---|---|---|
| Content | 8 rooms, one zone, six traps | 90 rooms, six zones, three bosses, two endings |
| Systems | Brochure, meter, death, save, menus, keyboard/gamepad/touch | Plus evidence, grades, daily audit, ghost replay, Perfect Stay |
| Dev-days | **43** | 43 + ~60 content + ~17 extras |
| Full-time | **week 10** (43 ÷ 5 = 8.6, plus buffer) | **week 26** (buffer week 28) |
| Part-time 15 h/wk | **week 21** (43 ÷ 2.31 = 18.6, plus buffer) | **week 56** (buffer week 58) |
| Price | Free demo | **$7–10** |

The 43 days supersede the older 68-day, 24-room plan in `docs/03-development-roadmap.md` because the MVP dropped the boss, evidence, and sixteen rooms. The schedule assumes one developer, placeholder art and audio, and no contractor waiting time. A two-week buffer is included; it is not a second feature budget. Content throughput after tools is **1.5 rooms/day nominal**; at 1.0/day, v1.0 slips to week 32, which is the pessimistic case the schedule risk table already carries.

---

## 6. Money and asset budget

The starter stack is **$0**: Phaser, Vite, TypeScript, Tauri, Zod, Vitest, Playwright, Pixel Operator (CC0), LibreSprite, Tiled, Audacity, jsfxr, Bosca Ceoil, and LMMS. A comfortable solo budget is **~$100**: Aseprite at $19.99 plus roughly $80 in tile, SFX, or music packs.

The MVP needs **45 distinct P0 assets** — 34 art, one font, ten audio — with 26 Mara frames counted separately. The build budget is **3.82 MB**, under the 5 MB web ceiling. Store fees, trademark counsel, and any outsourced art are separate. At 43 dev-days, the real cost is opportunity cost, not licences.

---

## 7. Success and kill criteria

**Success for the MVP.** At least 3/5 testers finish the three-room slice within five attempts each and explain the brochure rule; at least 4/5 want ten more rooms; median deaths are 2–4; death-to-control is under 400 ms; 60 fps on the target laptop and mid-range Android; web build under 5 MB; no softlock in 100 runs.

| Gate | Kill or cut |
|---|---|
| **M4 slice** | Under 3/5 finish or explain: stop content, redesign rooms 1–3. Two more weeks without a fix: free three-room demo, no paid MVP. |
| **M6 content** | Over 45 minutes per room or over 20% validation failures: cut v1.0 to 45 rooms / three zones at $5. |
| **M7 ship** | Web under 50 fps on Android or Tauri cannot save: ship web-only. Both fail: free browser demo. |
| **M8 RC** | Under 4/5 want ten more, or median deaths over 6: delay two weeks, then free demo. |
| **v1.0** | Under 1.0 room/day after two zones: ship 45 rooms, not 90. |

The project stops when the comedy or the retry loop fails, not when the art is unfinished. These gates are binary on purpose; "almost" is a fail.

---

## 8. IP and legal

Do not copy from *Level Devil*: the name or logo, the black stick figure, the mustard/maroon palette, the arched tombstone door, level names or layouts, music or SFX, code or assets, the marketing copy, or the five-level-door map expression. Genre mechanics and tropes — falling floors, spikes, reverse controls — are not protectable, but the specific expression, art, level design, and branding are.

*Not As Advertised* was searched on 27 November 2026 and no existing game was found. That is not trademark clearance. The phrase is common and therefore weak as a mark; get a formal search and counsel before the store page. The backup name is **Terms of Stay**. Keep *Level Devil* out of the branding; a factual “inspired by” mention is not a licence.

---

## 9. What is still unknown

- Exact *Level Devil* frame data, coyote time, and sales are not public; this design uses its own numbers.
- No external playtest has happened. Every threshold here is a design target, not a measured result.
- Free-tier model and tool limits could change the 43-day estimate.
- *Not As Advertised* has not had a trademark search.
- The custom Phaser build has not been measured at 200–230 KB gzip.
- Tauri WebView parity, iOS Safari audio, and touch precision are untested on target hardware.
- The 45-asset count may grow once animation is in engine.
- 90-room authoring throughput is unproven until two zones ship.

---

## 10. Consistency reconciliation

The documents were written in sequence, so older scope statements lose to newer ones. These are the rulings:

| Mismatch | Ruling |
|---|---|
| Doc 02/03 plan 24 rooms, a boss, 68 days; doc 05 plans 8 rooms, no boss, 43 days. | **Doc 05 wins.** The MVP was deliberately cut; 43 days is the number. |
| Doc 05 debuts Five-Star Door in Pool Deck (`pool-01-02`, “Room with a View”); doc 06 lists Penthouse. | **Doc 05 wins for the MVP.** The playable order puts it in Pool Deck; Penthouse is its v1.0 home. Doc 10 records this. |
| Doc 04 says a 1024 atlas per zone; doc 09 says 2048 sprite/tile plus 1024 UI. | **Doc 09 wins.** The larger atlas is the current asset plan. |
| Doc 03 says mobile is out of scope; doc 05 includes touch in the MVP. | **Doc 05 wins.** Touch is in, with a 4–5 day cut line if it fails. |
| Doc 06 lists ten trap families; doc 05 ships six. | **Six in the MVP, ten in v1.0.** Not a conflict; the other four are backlog. |
| Doc 03’s build order is ten packages / 68 days; doc 05 is nine steps / 43 days. | **Doc 05 wins.** Doc 07 reconciles the feature days to 43. |

No other contradictions were found in the set. Where a document describes pre-MVP scope, the MVP documents supersede it.

---

## 11. If I were you

1. **Build the three-room slice** — Welcome Amenities, Poolside, Infinity Pool — greybox, two traps, brochure, meter, death, retry. Nine dev-days.
2. **Run five strangers.** Do not explain the brochure. Measure finish rate, explanation, deaths, and whether they ask for the next room.
3. **Pass the M4 gate before room four.** If it fails, redesign the teaching, not the content count.
4. **Lock the JSON format and validator.** Author the remaining five rooms at 45 minutes each; stop at 90 minutes.
5. **Add menus, save, and all three inputs.** Web first, then Tauri. Measure death-to-control and the 5 MB ceiling.
6. **Run the M8 gate.** Only a clear “yes, ten more” earns the 90-room v1.0. Otherwise ship the eight-room demo free and stop.

---

## 12. Deliverables index

| # | Document | What it answers |
|---|---|---|
| 01 | `docs/01-research-level-devil.md` | What *Level Devil* actually does, sourced and labelled. |
| 02 | `docs/02-game-concept.md` | The original game, premise, mechanic, and trap families. |
| 03 | `docs/03-development-roadmap.md` | The ten systems and their tuning, data, and acceptance criteria. |
| 04 | `docs/04-technical-architecture.md` | Engine comparison, stack, schema, collision, rendering, packaging. |
| 05 | `docs/05-mvp-scope.md` | The eight rooms, six traps, 43 days, and cut lines. |
| 06 | `docs/06-gdd.md` | The design source of truth: rules, content, UI, art, audio. |
| 07 | `docs/07-feature-breakdown.md` | Every feature, dependency, estimate, and risk. |
| 08 | `docs/08-milestone-roadmap.md` | M0–M8, calendars, Gantt, schedule risks, kill criteria. |
| 09 | `docs/09-assets.md` | The 45 P0 assets, atlases, audio, tools, and budget. |
| 10 | `docs/10-level-design-strategy.md` | Room grammar, lie budget, 90-room slate, authoring workflow. |
| 11 | `docs/11-technical-challenges.md` | The 18 failures to fix, with tests and fallbacks. |
| 12 | `docs/12-final-recommendation.md` | This decision record. |
