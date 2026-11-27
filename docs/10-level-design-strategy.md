# Not As Advertised — Level Design Strategy

**Phase 6C.** How to author, test, and reject rooms for the eight-room MVP and the 90-room v1.0. It follows `docs/05-mvp-scope.md`, `docs/06-gdd.md`, and `docs/07-feature-breakdown.md`. The room is the unit of design, production, testing, and comedy.

---

## 1. The room as the unit

Every room is **30×17 tiles at 16 px**, rendered at **480×270**, one static screen. Nothing scrolls, zooms, or cuts away. The player sees the whole joke before she commits to it.

A room contains **one idea**, runs **20–45 seconds** (target 25), and costs a first-timer **2–4 deaths**. Five rooms make a floor, three floors make a zone, fifteen rooms make a zone, six zones make 90. The room is also the save, retry, and death-card unit: clear it, leave it, never resume inside it.

A room that needs a second screen, a cutscene, or a new verb is not a room. Cut or split it.

---

## 2. The five-beat room template

| Beat | Time | Job | Failure |
|---|---:|---|---|
| **Arrive/read** | 2–5 s | Show spawn, exit, and the advertised version. Let the player form a promise. | Exit hidden; room reads as decoration. |
| **First lie** | 5–10 s | Break the promise once, with a tell before commitment. | Gotcha with no tell; death before movement. |
| **Counter-play** | 8–15 s | Give one clean answer using move, jump, or brochure. | Answer needs a new verb or pixel-perfect input. |
| **Second-order beat** | 5–10 s | Punish the obvious answer once, or combine one known lie. | Trap on a trap on a trap; exhaustion. |
| **Exit** | 2–5 s | Make the real door visible, reachable, and slightly disappointing. | Fake exit without a real sign; walk-back. |

The beats are a rhythm, not five mandatory set pieces. A teach room can spend 20 seconds on the first three; a master suite uses all five. The second-order beat is optional in teach rooms, mandatory from the twist rooms on.

---

## 3. The lie budget

**Exactly one new lie per room.** A lie is a promise the room breaks: solid floor, safe water, real door, fixed rule. A new arrangement of an old lie is a callback. **At most two known lies combine** in one room; three is a master suite or a mistake.

| Zone | MVP debut | Later families | Debut room |
|---|---|---|---|
| Arrival | Photo Floor | — | Poolside (room 2) |
| Pool Deck | Infinity Pool | Ocean View | Infinity Pool (room 3) |
| Pool Deck / Penthouse | Five-Star Door | — | Room with a View (room 4) |
| Buffet | Breakfast | Concierge | Complimentary Breakfast (room 5) |
| Spa | Fine Print | Spa Day, Shuttle Service | The Fine Print (room 6) |
| Penthouse | Unphotographed | — | Do Not Disturb (room 7) |
| Roof | Renovation, Room Service | — | The Renovation (room 8) |

**Placement note.** Doc 05 plays Five-Star Door in Pool Deck; doc 06 lists Penthouse as its zone home. The playable MVP order wins. Penthouse is the family's v1.0 master-suite home, not a second debut.

The MVP six are Photo Floor, Infinity Pool, Five-Star Door, Breakfast, Fine Print, and Unphotographed. Renovation and Room Service are second-order rules, not new families. Every later family is still one promise, one betrayal, one tell, one counter.

---

## 4. Layer-pairing rules

**May differ between print and real:** whether a surface exists; whether it is solid; whether a hazard is active; a moving platform's position; whether a prop is visible. **May never differ:** the real exit's existence or trigger; controls; physics constants; Mara's hitbox; room bounds; the brochure button, except in an Unphotographed room.

Every pair passes six checks:

1. Both layers share the same 30×17 bounds and spawn.
2. The real exit is reachable from spawn with move and jump alone.
3. No exit trigger exists in the print layer; print doors are photographs.
4. Every print-only solid has a real-layer counterpart or an explicit `lie` flag.
5. Hazard shapes match; only activation and visibility change.
6. Both layers are readable at 1×, and neither creates a softlock.

Fail check 2 and the room is broken, not hard. Fail check 5 and it is a new hazard disguised as a layer change.

---

## 5. Telegraphs and fairness

**Three tells.** Every lie announces itself through at least two of:

- **Shape:** a seam, missing shadow, wrong frame, dotted outline, blank tag.
- **Motion:** a twitch, a drip, a repeated beat, a page flutter.
- **Sound:** a hum, a click, a bell, a change in the music bed.

**The 0.4 s preview rule.** Any mid-room reprint or collision change gives **400 ms** of wet-paint sign, page flutter, and chime before the new state commits. The player may lose; she may not lose to an unannounced edit.

**Safe-zone betrayal, with a limit.** The last three tiles before the exit, the door itself, and the post-boss corridor may lie. The limit: **one betrayal per room**, never at spawn, never without a tell, and never a second betrayal on the retry path. The joke may be cruel once; it may not be a maze.

**Fairness contract, eight testable lines:**

1. No invisible hazard without a shape, motion, or sound tell.
2. No RNG in the campaign; daily audits use a fixed seed.
3. No trap reads the intended button; traps react to position, contact, and world state.
4. No softlock; Check Out restarts, and the exit is always reachable.
5. Every death names its cause on the card.
6. Death-to-control is under 400 ms.
7. Controls, collision, and the brochure button never lie.
8. The first death may be surprise; the second must be learnable.

---

## 6. Difficulty curve

**Per room:** teach 0–1 deaths, twist 2–3, test 3–4, master 4–5, hard ceiling 6 median. Par is 20 s for a teach room, 25–30 for twist, 30–35 for test, 35–45 for master.

**Per floor:** five rooms follow teach → twist → twist → test → master. The floor opens with the lowest-death room and ends with the highest. The floor should tighten, not spike.

**Per zone:** three floors make a sawtooth. Floor 1 teaches the new family; floor 2 twists it and combines one old lie; floor 3 tests it under pressure and ends in the master suite. The zone valley is the first room of the next floor, not a difficulty reset.

**Per campaign:** six peaks, one per master suite, with the Roof as the highest. The campaign average stays 2–4 deaths. A room above 6 median deaths is too opaque, not too hard.

**Callback vs retire.** Repeat a lie after two or three rooms as a callback with a new context; retire it after its master suite, or when more than half of testers clear it first try. A retired lie can return once in the Roof finale as a victory lap, not as a new lesson.

---

## 7. The 90-room slate

Each zone is **3 teach + 6 twist + 4 test + 1 signature + 1 master = 15**.

| Zone | Teach (3) | Twist (6) | Test (4) | Signature | Master |
|---|---|---|---|---|---|
| Arrival | Raise, cross, meter | Photo surfaces, props, triggers | Timed and vertical photo floors | Late Check-In | The Grand Opening |
| Pool Deck | Water, edge, view | Depth, drains, retouched exits | Rising water, fake cabana | The Shallow End | The Infinity Suite |
| Buffet | Timing, crowd, staff | Trays, trolleys, mimic | Beat crossings, moving kitchen | The Omelette Station | The Grand Buffet |
| Spa | Fine print, steam, towels | Expiry, blades, shuttle | Dropping floors, steam cycles | The Steam Room | The Full Treatment |
| Penthouse | Gold doors, black pages | Posters, denial, keycards | Every door fake, one real | The Brochure Suite | The Presidential Suite |
| Roof | Reprint, carts, stamps | Management edits, room service | All lies, three phases | The Reprint | The Final Audit |

**Arrival, 15 rooms.**

| # | Title | Bucket | Lie | New thing |
|---:|---|---|---|---|
| 1 | Welcome Amenities | Teach | The brochure platform is safe. | Raise, cross, lower. |
| 2 | Poolside | Teach | The photo bridge is a photo. | Photo floor vanishes mid-step. |
| 3 | The Front Desk | Teach | The meter is the only timer. | Raise too long; the page snaps shut. |
| 4 | Early Check-In | Twist | The photo mezzanine moves. | Moving photo floor. |
| 5 | Baggage Claim | Twist | The luggage ramp is print. | One-way photo platform. |
| 6 | Housekeeping | Twist | The cart hides the seam. | Prop obscures the tell. |
| 7 | The Ice Machine | Twist | The dry floor is print. | False safe zone. |
| 8 | Do Not Disturb | Twist | The sign flips the surface. | Trigger swaps tile state. |
| 9 | The Balcony | Twist | The railing is a photo. | Vertical photo surface. |
| 10 | The Elevator | Test | The floor is a photo; the shaft is real. | Timed photo floor. |
| 11 | The Mezzanine | Test | The photo stairs loop. | Photo stair loop. |
| 12 | The Suite | Test | The bed is print; the floor is real. | Photo bed. |
| 13 | The Conference Room | Test | The table is a photo. | Photo table. |
| 14 | Late Check-In | Signature | The lit lobby is half-built. | Photo mezzanine, sinking desk, service exit. |
| 15 | The Grand Opening | Master | Half construction, half advert. | All photo variants under meter pressure. |

The signature room is the zone's thesis; the master is its exam. Neither adds a family. The master may combine all known lies, but still uses one exit and one screen.

---

## 8. Authoring workflow

1. **Paper sketch.** Draw spawn, exit, route, lie, tell, and counter on one index card.
2. **Blockout in JSON.** Use the real layer first; derive print from it. No decoration.
3. **Validate.** Run the ten-check validator; fix reachability before art.
4. **Self-play five times.** Count deaths, toggles, and seconds. If you cannot finish, the room is wrong.
5. **Telegraph pass.** Add shape, motion, and sound to the lie; remove anything that hides them.
6. **Name the death.** Write the card line before the art. If it is not funny or clear, the lie is not clear.
7. **Time the par.** Set par from three clean runs, not from the first panic.
8. **Second-player test.** Watch one fresh player; do not explain. Note the first wrong assumption.
9. **Freeze.** Lock the JSON, record the version, and move on.

**45-minute target** for a blockout after the first floor. At **90 minutes**, cut a beat, split the room, or move the lie to a later room. Do not add a mechanic to save a layout.

---

## 9. Room review checklist

A room is done only when all twelve are **yes**:

1. Is the exit visible within 3 seconds?
2. Can a stranger name the lie after one death?
3. Is there a tell before the first commitment?
4. Is the first attempt survivable without foreknowledge?
5. Does the counter use only move, jump, or brochure?
6. Is there no pixel-perfect or frame-perfect requirement?
7. Does every death have a named cause?
8. Is par between 20 and 45 seconds?
9. Is the median death count between 2 and 4?
10. Are both layers readable at 1×?
11. Is there no softlock or unreachable exit?
12. Is the second-order beat optional or clearly telegraphed?

If any answer is no, the room is not done. "It is funny" is not a substitute for question 2.

---

## 10. How to invent a new trap

**Six steps:**

1. **Pick a promise.** What does the hotel advertise here: rest, refreshment, privacy, service?
2. **Pick the betrayal.** What does the building actually do: fold, fire, lock, drop, charge?
3. **Pick the tell.** What shape, motion, or sound survives at 1×?
4. **Pick the counter.** What can Mara do with move, jump, or brochure?
5. **Pick the second-order beat.** What happens when she does the obvious thing?
6. **Name the death.** Write the card line; if it is not dry and specific, rename the trap.

**Five generated traps, not in the MVP six:**

- **The Turndown Service.** Promise: a made bed. Betrayal: the mattress folds into a pit. Tell: mint on the pillow, no shadow. Counter: do not step on the mint. Second-order: the pillow launches. Death: “Cause: turndown service.”
- **The Minibar.** Promise: refreshment. Betrayal: bottles fire when the door opens. Tell: fridge hum, no prices. Counter: close it and jump. Second-order: the ice bucket rolls. Death: “Cause: minibar.”
- **The Wake-Up Call.** Promise: a wake-up call. Betrayal: the cord trips and the clock counts down. Tell: ringing, flashing 6:00. Counter: jump the cord. Second-order: snooze resets the beat. Death: “Cause: wake-up call.”
- **Do Not Disturb.** Promise: privacy. Betrayal: the sign locks the room and rotates the floor. Tell: the sign spins. Counter: leave before the flip. Second-order: the peephole opens. Death: “Cause: do not disturb.”
- **The Luggage Cart.** Promise: a ride. Betrayal: the cart rolls into the shaft. Tell: wobbly wheel, no bellhop. Counter: ride the edge. Second-order: the suitcase opens. Death: “Cause: luggage cart.”

Each passes the fairness contract: one promise, one betrayal, two tells, one counter, one named death.

---

## 11. Playtest protocol

**Five testers**, none who have seen the game. Sit behind them; do not explain the brochure. Ask them to think aloud. Record deaths, toggles, clear time, quit point, laughs, and the first wrong assumption.

**After each room, four questions:**

1. What was the lie?
2. What did you do about it?
3. Was that death fair?
4. Do you want the next room?

**Pass/fail thresholds from doc 05:** 4/5 finish the three-room slice within five attempts per room; 3/5 explain the brochure rule after room 1; median deaths 2–4; no more than one “unfair” death per tester; 4/5 would play ten more rooms. If it fails, fix rooms 1–3 before room 4.

---

## 12. Level design anti-patterns

1. **Blind leap.** A drop with no landing read. Fix: show the landing or make the fall survivable.
2. **Pixel-perfect.** A gap that needs a exact pixel. Fix: widen it or move the tell.
3. **Gotcha without tell.** A death with no shape, motion, or sound. Fix: add a tell or cut the trap.
4. **Toggle spam.** Raising and lowering every two steps. Fix: one decisive swap per beat.
5. **Same-lie repetition.** Three rooms of the same photo floor. Fix: change the context, not the lie count.
6. **Exit ambiguity.** Two doors, no lit sign. Fix: one real exit with a physical sign.
7. **Death without a name.** “You died.” Fix: name the lie on the card.
8. **Puzzle that needs a walkthrough.** A solution only the designer knows. Fix: teach it in a safe room or cut it.

A room is done when a stranger can name the lie, the tell, and the way out — and still wants the next one.
