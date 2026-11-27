# Not As Advertised — Milestone Roadmap

**Phase 6B of 6.** The schedule behind `docs/07-feature-breakdown.md`, using the **43-dev-day MVP** from `docs/05-mvp-scope.md`. A dev-day is 6.5 focused hours for one developer with placeholder art/audio. Every milestone ends in something a stranger can play.

## 1. Milestone philosophy

No milestone is “systems done.” Each ends with a build, a demo artifact, and a binary exit test. If the test fails, the next milestone does not start. Content is not allowed to hide a feel problem, and tooling is not allowed to become the product. The vertical slice is a gate, not a trophy.

## 2. M0–M8

| Milestone | Week (FT) | Days | Playable at end | Exit criteria | Demo artifact | Deferred |
|---|---|---:|---|---|---|---|
| **M0 Foundation** | 1 | 2 | Grey room, fixed loop, move box | 60 Hz; input one tick; no crash | Grey room | Art, audio |
| **M1 Move & Die** | 1 | 2 | Jump, collide, die, respawn | 42 px; death-to-control ≤400 ms | One-room loop | Brochure |
| **M2 Brochure** | 2 | 5 | Raise/lower, meter, two layers | 100 ms; exact meter; no overlap | Two-layer room | Traps |
| **M3 Trap Runtime & Data** | 3 | 4 | Two traps from JSON | Data-only traps; validator rejects bad room | Two trap rooms | Menus |
| **M4 First Playable** | 4 | 4 | Three rooms, death card, title/pause | 5 testers finish 3 rooms; 3/5 explain rule | Slice build | Save, audio |
| **M5 Menus & Slice Polish** | 5 | 4 | Complete/next, settings, partial juice | Title→3 rooms→complete, all inputs | Polished slice | Remaining traps |
| **M6 Content Complete** | 6–7 | 9 | Eight rooms, six traps, reprint, review | 8 rooms in order; 1–5 deaths each | MVP campaign | Final polish |
| **M7 Feel & Ship** | 8–9 | 8 | Audio, VFX, a11y, save, gamepad, touch, web, Tauri | All inputs; save; both builds | Release candidate | Balance |
| **M8 Balance & RC** | 10 | 5 | Tuned eight-room MVP | 15 DoD items; 5 testers; no P0/P1 | Shippable MVP | v1.0 |

**Total: 43 dev-days.** 43 ÷ 5 = 8.6 weeks; the table uses 10 weeks, leaving about 7 buffer days.

## 3. Milestones in detail

Each milestone is judged on a recording and a build, not a slide. The order is deliberate: feel before content, data before volume, ship before polish. If a milestone slips, cut scope from the right side of the table, never from the exit test.

### M0 — Foundation (2 days)

**Goal:** one grey room that runs at a fixed tick. **Tasks:** repo, Vite/Phaser/TypeScript, 480×270 renderer, 60 Hz accumulator, six-action input map, a box that moves. **Exit:** the box moves one tick after input; the loop survives tab blur; no console errors. **Question:** can the simulation run without the renderer? **Trap:** building menus or art before the loop is deterministic. **Carry-forward:** every later system runs on this tick; a variable timestep is a regression.

### M1 — Move & Die (2 days)

**Goal:** the platforming feel. **Tasks:** acceleration, jump, variable cut, 12×22 AABB, one-way platforms, coyote, buffer, corner correction, spikes, respawn. **Exit:** jump peaks 42 px ±1; death-to-control ≤400 ms; no tunnel at 430 px/s. **Question:** does moving feel precise without being twitchy? **Trap:** tuning by feel alone without the scripted jump and fall tests. **Carry-forward:** no trap may require a new move; if it does, the trap is wrong.

### M2 — Brochure (5 days)

**Goal:** the signature verb. **Tasks:** REAL/PRINT/RAISE/LOWER, 100 ms transitions, collision at start, one queued toggle, meter, two palettes, print-only solids, real-only hazards. **Exit:** toggle never puts Mara in geometry; meter values exact; a screenshot shows two different rooms. **Question:** is the brochure a decision or a filter? **Trap:** making the print layer a cosmetic overlay instead of a second set of rules. **Carry-forward:** every later room must read as one room, not two maps.

### M3 — Trap Runtime & Data (4 days)

**Goal:** traps authored as data. **Tasks:** eight primitives, snapshot/reset, Photo Floor, Infinity Pool, JSON schema, loader, ten-check validator, hot reload. **Exit:** two traps work from JSON with no code change; the validator rejects ten bad fixtures. **Question:** can a designer add a trap without a programmer? **Trap:** building a general framework before the first two traps prove the shape. **Carry-forward:** if a later trap needs code, the primitive set is incomplete.

### M4 — First Playable (4 days)

**Goal:** the three-room slice. **Tasks:** Welcome Amenities, Poolside, Infinity Pool, death card, title, pause, minimal complete card, placeholder audio. **Exit:** five fresh testers; 3/5 finish all three rooms in five attempts; 3/5 explain the brochure rule. **Question:** is the joke legible without explanation? **Trap:** adding rooms 4–8 before the first three are understood. **Carry-forward:** the slice is the demo; do not let it rot.

### M5 — Menus & Slice Polish (4 days)

**Goal:** a demo that survives a stranger. **Tasks:** complete/next, settings, credits, pause freeze, page-turn/shutter, shake, hit-stop, meter flutter, confetti. **Exit:** title→three rooms→complete→title with keyboard, gamepad, and touch; settings persist in session. **Question:** does the loop feel finished enough to show? **Trap:** polishing menus while the retry still feels slow. **Carry-forward:** every later screen uses the same focus model.

### M6 — Content Complete (9 days)

**Goal:** all eight MVP rooms and six traps. **Tasks:** Five-Star Door, Breakfast, Fine Print, Unphotographed, Renovation reprint, rooms 4–8, manifest, review card. **Exit:** a tester starts room 1 and reaches room 8 unaided; deaths stay 1–5 per room; no softlock in 100 automated runs. **Question:** does the grammar escalate without new verbs? **Trap:** letting room 8’s reprint become a special-case boss. **Carry-forward:** room 8 proves reprint; v1.0 adds content, not a new engine.

### M7 — Feel & Ship (8 days)

**Goal:** release candidate. **Tasks:** P0 SFX and three loops, mixer, a11y toggles, save/backup/fallback, gamepad hot-swap, touch, web build, Tauri installer, performance and size checks. **Exit:** every input finishes level 1; reload restores progress; web under 5 MB; 60 fps on the target laptop and mid-range Android. **Question:** does it survive real devices? **Trap:** treating packaging as a one-day afterthought. **Carry-forward:** shipping is a feature; a build that cannot save is not done.

### M8 — Balance & RC (5 days)

**Goal:** a shippable eight-room MVP. **Tasks:** five-tester playtest, death/par tuning, bugfix, fairness audit, final build. **Exit:** all 15 DoD items pass; median deaths 2–4; 4/5 would play ten more rooms; no P0/P1 bugs. **Question:** is this worth $7–10, or only free? **Trap:** tuning difficulty upward to make the demo feel bigger. **Carry-forward:** the gate numbers become the v1.0 baseline.

## 4. Two timelines

| | Full-time solo | Part-time solo |
|---|---|---|
| Hours | 6–7 h/day, 5 days/week | 15 h/week |
| Dev-days/week | 5.0 | 15 ÷ 6.5 = **2.31** |
| MVP arithmetic | 43 ÷ 5 = **8.6 weeks** | 43 ÷ 2.31 = **18.6 weeks** |
| MVP schedule | **Week 10** (7 buffer days) | **Week 21** (2.4 buffer weeks) |
| v1.0 content | 90 rooms ÷ 1.5/day = 60 days = 12 weeks | 60 ÷ 2.31 = 26 weeks |
| v1.0 extras | 4 weeks bosses/meta/Steam | 9 weeks |
| v1.0 arithmetic | 10 + 16 = **week 26** | 21 + 35 = **week 56** |
| v1.0 with buffer | **week 28** | **week 58** |

Full-time is a six-month MVP and a six-month v1.0. Part-time is a five-month MVP and a year-long v1.0. The difference is calendar, not scope. Buffer is counted, not hoped for: the full-time plan carries seven spare days inside ten weeks, and the part-time plan carries about two and a half weeks inside twenty-one. If a milestone consumes its buffer, the next scope cut is content, not the exit test.

## 5. 90-room content plan

After M6, the tools exist. Nominal throughput is **1.5 rooms/day**, or 7.5 rooms/week full-time. Pessimistic is **1.0/day** (5/week); optimistic is **2.0/day** (10/week). A 15-room zone takes two nominal weeks.

| Weeks (FT) | Zone | Rooms | Boss/milestone |
|---|---|---:|---|
| 11–12 | Arrival | 15 | — |
| 13–14 | Pool Deck | 15 | Boss 1 |
| 15–16 | Buffet | 15 | — |
| 17–18 | Spa | 15 | Boss 2 |
| 19–20 | Penthouse | 15 | — |
| 21–22 | Roof | 15 | Boss 3, endings |
| 23–26 | Meta, art, audio, Steam | — | v1.0 |

Pessimistic 1.0/day adds six weeks: v1.0 week 32. Optimistic 2.0/day saves three: week 23. Part-time at 1.5/day is 3.5 rooms/week, so a zone takes 4.3 weeks and 90 rooms take 26 weeks; with 9 weeks of extras, v1.0 lands week 56. Boss weeks are inside the zone blocks, not extra: each boss is a master-suite room with a 60–90 second retry, not a new campaign.

## 6. Gantt

```
Week   01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26
M0     #
M1     #
M2      #
M3       #
M4        #
M5         #
M6          ##
M7            ##
M8              #
v1.0              ################
```

One character is one week. M0 and M1 share week 1; M6 takes weeks 6–7; M7 weeks 8–9; v1.0 starts week 11 after a one-week buffer.

## 7. Schedule risks

| Risk | Prob. | Impact | Trigger | Mitigation |
|---|---|---|---|---|
| Free-tier/model limits | H | 1–2 wks | Rate limits or quality drop for a week | Cache specs locally; batch tasks; manual fallback; no dependency on one model. |
| Content takes 2× | H | 4–8 wks | A room takes >45 min after room 4 | Reuse kits; merge rooms; cut 90 to 60; ship 45 at $5. |
| Two-layer authoring | H | 3–6 wks | >20% validator failures | Reality-first template; one geometry; author in pairs; cap lies per room. |
| Touch/audio/browser | M | 2–3 wks | <50 fps Android or audio fails two browsers | Cut touch; web-only; Phaser audio fallback. |
| Tauri packaging | M | 1–2 wks | Installer cannot write save | Ship web MVP; Tauri at v1.0. |
| Playtest recruitment | M | 1–2 wks | <5 testers by M8 | Remote async tests; 3 testers minimum; record sessions. |

## 8. Kill criteria

**M4 gate.** If fewer than 3/5 testers finish three rooms in five attempts, or fewer than 3/5 explain the brochure rule, stop content and redesign rooms 1–3. If two more weeks do not fix it, cut to a free three-room demo and do not sell an MVP.

**M6 gate.** If authoring stays above 45 minutes per room, or validation failures stay above 20%, cut v1.0 from 90 to 45 rooms and three zones. Ship a smaller paid game at $5 rather than a 90-room game at $7–10.

**M7 gate.** If web cannot hold 50 fps on mid-range Android, or Tauri cannot save, ship web-only and delay Windows. If both fail, stop and ship the browser demo free.

**M8 gate.** If fewer than 4/5 testers want ten more rooms, or median deaths exceed 6, delay two weeks. If the gate still fails, release the eight-room demo free and stop the paid plan.

**v1.0 gate.** If throughput is below 1.0 room/day after two zones, ship 45 rooms. Do not spend a year proving a content model that is not working.

## 9. First 10 working days

1. Repo, Vite/Phaser/TypeScript, 480×270 renderer, fixed 60 Hz loop.
2. Six-action input map; move box; one-tick latency check.
3. AABB, one-way platforms, jump tuning to 42 px.
4. Death/respawn, spikes, 400 ms measurement, fixed camera.
5. Brochure state machine, 100 ms transition, collision commit.
6. Meter economy, two palettes, print-only solids.
7. Trap primitives: trigger, timer, solid toggle, hazard.
8. Photo Floor and Infinity Pool; snapshot/reset.
9. JSON schema, loader, validator; author room 1.
10. Author rooms 2–3; run the three-room slice test.
