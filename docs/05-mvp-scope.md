# Not As Advertised — MVP Scope

**Phase 5 of 6.** The smallest version of *Not As Advertised* that proves the brochure swap, the comedy, and the retry loop. It follows `docs/02-game-concept.md`, `docs/03-development-roadmap.md`, and `docs/04-technical-architecture.md`. No new systems, no campaign, no Phase 6 work.

---

## 1. MVP statement

A player starts at the Vista Meridian's front desk, plays eight single-screen rooms as Mara Quill, learns to raise the brochure to compare the advert with reality, survives six hotel lies, and reaches the rooftop exit. Clean run: 8–12 minutes; with deaths: 20–30. It ends on a one-star review card and a wishlist link — no boss, cutscene, or content treadmill.

---

## 2. Three-tier scope

| | VERTICAL SLICE — proof of feel | MVP — public demo | v1.0 — paid/complete |
|---|---|---|---|
| **Content** | One zone fragment; one joke. | One character, one zone, eight rooms, one ending card. | Six zones, 90 rooms, three bosses, two endings. |
| **Levels** | 3: Welcome Amenities, Poolside, Infinity Pool. | 8: levels 1–8 below. | 90, six zones, master suites. |
| **Traps** | 2: Photo Floor, Infinity Pool. | 6: Photo Floor, Infinity Pool, Five-Star Door, Breakfast, Fine Print, Unphotographed. | 10+ families, Renovation and Room Service. |
| **Systems** | Walk, jump, swap, meter, death, respawn. | Plus level flow, save, settings, touch. | Plus evidence, daily audit, ghost replay, Perfect Stay. |
| **Art** | Greybox, one palette, placeholder Mara. | Final palette, Mara 16×24, tiles, props, icons; ~26 frames. | Full zone kits, bosses, endings, cosmetics. |
| **Audio** | 3 SFX, one loop. | 6 P0 SFX, 3 loops, one stinger. | Full SFX, six loops, boss music. |
| **UI** | Title, death card, complete card. | Title, pause, settings, death card, complete/next, controls. | Hotel directory, evidence, grades, a11y. |
| **Save** | Session only. | Local: unlocked level, best time, deaths, settings. | Cloud save, achievements, profiles. |
| **Platforms** | Browser dev build. | Web (itch.io) + Windows Tauri. | Steam (Windows/macOS/Linux), web demo. |

**MVP:** one character; walk and jump; eight levels; six traps; death and instant respawn; three-star meter; title/pause/settings/complete menus; level completion and next; local save; keyboard, gamepad, touch; 60 fps; web build under 5 MB.

---

## 3. Must-have list

Each line is testable by a stranger with a stopwatch.

| Must-have | Acceptance criterion |
|---|---|
| Controller feel | Jump peaks 42 px ±1; coyote 100 ms and buffer 120 ms pass; a tester clears the first gap in 1–2 tries without saying "floaty". |
| Brochure swap | Toggles in 100 ms; print platforms solid only while raised; no toggle puts Mara in geometry. |
| Meter | 3.0 stars; drains 0.9/s raised, refills 0.35/s after 0.4 s; empty locks 0.6 s; death resets. |
| Six traps | All six are JSON-authored, appear in levels 2–7, with a telegraph and death cause. |
| Eight levels | A tester starts level 1 and reaches level 8's exit unaided. |
| Instant retry | Death-to-control ≤400 ms, 20 measurements on target laptop. |
| Death card | Every death names a cause; jump dismisses it; input returns immediately. |
| Complete + next | Complete card within 200 ms; Next loads in under 1 s. |
| Menus | Keyboard, gamepad, and touch reach title, pause, settings, complete; pause freezes meter and traps. |
| Settings | Volume, mute, shake, reduced motion, colourblind, hold/toggle persist. |
| Save | Reload restores level, best time/deaths, settings; corrupt save falls back without a crash. |
| Inputs | Keyboard, gamepad, touch each finish level 1; gamepad hot-swaps; no hidden touch buttons. |
| Performance | 60 fps on a 2019 laptop and mid-range Android; no frame over 20 ms in three minutes. |
| Web size | Build under 5 MB; first playable under 3 s on 10 Mbps. |
| Fairness | No invisible hazard without a tell; no RNG; Check Out restarts; no softlock. |

---

## 4. The eight MVP levels

All rooms are 30×17, 480×270, one static screen. Target deaths are for a first-timer, not a speedrunner.

| # | Level id | Working title | New thing taught | Trap(s) | Twist | Deaths | Par | Joke / beat |
|---|---|---|---|---|---|---|---|---|
| 1 | `arrival-01-01` | **Welcome Amenities** | Raise, cross, lower. | Photo Floor tease. | The brochure platform is safe. | 1 | 20 s | "The only honest room here." |
| 2 | `arrival-01-02` | **Poolside** | The brochure can lie. | Photo Floor | The print bridge is a photo; it vanishes mid-step. | 3 | 25 s | "Lovely pool, if you ignore the seam." |
| 3 | `pool-01-01` | **Infinity Pool** | Water is not safety. | Infinity Pool | Print water is calm; real water is acid. | 3 | 30 s | "Infinite stays, zero exits." |
| 4 | `pool-01-02` | **Room with a View** | The exit can lie. | Five-Star Door | The gold door is a poster; the exit is a service door. | 3 | 30 s | "Ocean view, brick finish." |
| 5 | `buffet-01-01` | **Complimentary Breakfast** | Hazard timing. | Breakfast | The buffet is a crusher on a fixed beat; tongs are caltrops. | 4 | 35 s | "Breakfast is included. So is the ceiling." |
| 6 | `spa-01-01` | **The Fine Print** | A platform can expire. | Fine Print | The print platform vanishes when the brochure lowers. | 4 | 30 s | "Valid while supplies last. Supplies are you." |
| 7 | `penthouse-01-01` | **Do Not Disturb** | The brochure can be denied. | Unphotographed | The page is black; the brochure cannot be raised. | 4 | 35 s | "Never photographed. Wonder why." |
| 8 | `roof-01-01` | **The Renovation** | The brochure can change mid-room. | All six + reprint | Management reprints: the safe layer becomes the trap, with a two-second preview. | 5 | 45 s | "Management updated the brochure. Update your expectations." |

**Progression.** Level 1 teaches the verb honestly. Level 2 makes the brochure lie. Level 3 moves the lie to hazard; level 4 to the exit; level 5 adds timing; level 6 a rule; level 7 removes the brochure. Level 8 reprints mid-room — the only level where the brochure changes while Mara stands in it. That is the finale and the proof the mechanic has a second act.

---

## 5. The six MVP traps

| Trap | Lie | Trigger | Telegraph | Counter-play | Level |
|---|---|---|---|---|---|
| **Photo Floor** | A floor is solid. | Enter the bridge volume. | Gloss seam; no shadow under the print. | Cross without lingering, or jump before it fades. | 2 |
| **Infinity Pool** | Water is safe. | Touch the pool edge. | No splash; print water is unnaturally still. | Stay on the real ledge; raise only to read. | 3 |
| **Five-Star Door** | The gold door is the exit. | Enter the alcove. | Handle without a push bar; no lit sign. | Find the service door with the lit sign. | 4 |
| **Breakfast** | The buffet is a reward. | Step under the dish. | Steam, teeth-like tongs, fixed cloche rhythm. | Cross on the beat; skip the pastry. | 5 |
| **Fine Print** | A platform is solid in both layers. | Land on the print platform. | Dotted outline and readable asterisk. | Keep the brochure raised, or cross first. | 6 |
| **Unphotographed** | The brochure explains the room. | Enter the room. | Black page before entry; no photo icon. | Play reality-only; use the visible route. | 7 |

**Why these six.** They cover terrain, hazard, exit, rule, timing, and denial. Photo Floor and Infinity Pool teach the two comparisons. Five-Star Door proves the exit is real. Breakfast adds timed danger without a new verb. Fine Print punishes lowering at the wrong moment. Unphotographed proves the brochure is finite.

**Why not the other four.** Ocean View duplicates the fake exit. Concierge needs an NPC, pathfinding, and animation. Spa Day duplicates Breakfast's timed hazard. Shuttle Service duplicates Fine Print's vanishing platform. They are v1.0.

---

## 6. Out of scope

| Item | Decision | Reason |
|---|---|---|
| Secret keys / true ending | Later | Ten keys and a second finale. |
| Local 2P | Never for MVP | Doubles validation and input work. |
| Level editor | Later | Only after JSON survives eight rooms. |
| Speedrun timer | Later | The meter is the only timer. |
| Achievements | Later | Platform plumbing, no core effect. |
| Localization | Later | English MVP; text is short. |
| Cloud save | Later | Enough for eight rooms. |
| Level select map | Later | Linear next-level flow is clearer. |
| Boss | Later | Level 8 is a reprint finale, not a boss. |
| Story cutscenes | Never | Rooms and cards deliver the premise. |
| Cosmetics | Never | No currency, shop, or wardrobe. |
| Mobile stores | Later | Web/touch first; certification is v1.0. |
| Daily audit / ghost replay | Later | Needs save meta and a seeded generator. |
| Evidence meta / grades | Later | The demo ends on a review card. |
| Extra zones | Later | One zone proves the grammar. |
| Multiple characters / combat | Never | Mara is the only body; no fight. |

---

## 7. Build order inside the MVP

| # | Step | Demoable outcome | Days |
|---|---|---|---:|
| 1 | **Walk, jump, die, respawn in one grey room.** | Mara moves, jumps 42 px, dies on spikes, retries under 400 ms. | 4 |
| 2 | Brochure swap + meter. | One button toggles palettes and collision; meter drains and refills. | 5 |
| 3 | Trap runtime + first two traps. | Photo Floor and Infinity Pool are JSON-authored and kill correctly. | 4 |
| 4 | Level JSON + validator + three rooms. | Three rooms load; validator rejects a broken level. | 4 |
| 5 | Death card, title, pause, settings, complete/next. | Full menu loop from title to level 3 and back. | 4 |
| 6 | Remaining four traps + eight rooms. | All eight levels playable in order with target deaths. | 9 |
| 7 | Audio, VFX, juice, accessibility. | Toggle, death, exit, and meter read with sound off; reduced motion works. | 4 |
| 8 | Save, gamepad, touch, web/Tauri build. | Reload restores progress; all inputs finish level 1; build under 5 MB. | 4 |
| 9 | Playtest, balance, bugfix, release candidate. | Five testers; gate metrics met; no P0/P1 bugs. | 5 |

**Total:** ~43 developer-days. Step 1 is the first commit that can be shown to a stranger; nothing after it is allowed to break it.

---

## 8. Definition of Done

- [ ] Eight levels load from JSON in order.
- [ ] Six traps appear; each has a named death cause.
- [ ] Brochure toggles in 100 ms; meter drains, refills, locks, resets exactly.
- [ ] Death-to-control ≤400 ms on the target laptop, measured 20 times.
- [ ] Every death shows a cause card; jump dismisses; input returns.
- [ ] Complete card within 200 ms; Next loads under 1 s.
- [ ] Title, pause, settings, complete work with keyboard, gamepad, and touch.
- [ ] Settings persist; pause freezes meter and traps.
- [ ] Save restores unlocked level, best time/deaths, settings.
- [ ] Corrupt save falls back without a crash.
- [ ] 60 fps on 2019 laptop and mid-range Android; no frame over 20 ms.
- [ ] Web build under 5 MB compressed; first playable under 3 s on 10 Mbps.
- [ ] No invisible hazard, RNG, or input-reading; Check Out restarts every room.
- [ ] 100 automated runs: no softlock, no unreachable exit.
- [ ] Five testers meet the gate; no P0/P1 bugs; controls and credits in build.

---

## 9. Cut lines

**First cut — polish.** Drop per-level music, extra particles, idle animation, and non-essential settings. Keep one loop, P0 SFX, and the six reads. Buys 3–4 days.

**Second cut — touch.** Ship web and Windows with keyboard/gamepad; touch moves to v1.0. Buys 4–5 days.

**Third cut — gamepad.** Ship keyboard-only on web; gamepad moves to v1.0. Buys 2–3 days. The last cut before it stops being an MVP.

**Never cut:** controller feel, brochure swap and meter, all eight levels and six traps, the fairness contract, the named death card, instant retry, and save.

---

## 10. Playtest plan

**Five testers**, none who have seen the game. Sit behind them; do not explain the brochure. Record 10 minutes: deaths, toggles, laughs, and when they stop checking.

**Observe:** time to first toggle/death; death-card reading; re-raise after death; finish level 3; ask for next; quit point.

**Ask six questions:**
1. What do you think the brochure does?
2. Which death felt unfair, and why?
3. Which room would you replay?
4. When did you stop checking the brochure?
5. Would you play ten more rooms?
6. How would you describe the game to a friend?

**Failure:** under 3/5 finish level 3 within five attempts; over 2/5 cannot explain the meter; median deaths above 6 in levels 1–2; more than one unfair death; anyone quits before level 4.

**Decision metric:** at least 4/5 would play ten more rooms, with median deaths 2–4 per level. If "ten more" fails, the concept is not ready for content. If deaths fall outside 2–4, tune before room nine.

---

## 11. Three schedule risks

| Risk | Why it threatens the MVP | Trigger for a cut |
|---|---|---|
| Two-layer authoring runs long. | Eight rooms become sixteen passes; levels 6–8 are expensive. | After level 4, a room takes over 45 minutes or validation fails over 20%: merge levels 7–8 and ship seven. |
| The toggle reads as a light/dark world. | If "brochure" fails, the joke and meter fail together. | Over 2/5 cannot explain the brochure after level 2: stop content, redesign rooms 1–2 before level 5. |
| Touch, audio, or browser performance breaks. | The public demo must work on a phone and a locked browser. | Under 50 fps on target Android or audio fails in two browsers: cut touch, ship keyboard/gamepad. |

The schedule is 43 days. If two triggers fire in one week, cut in the order above and protect the feel, the fairness contract, and the death card.
