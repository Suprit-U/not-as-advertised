# Not As Advertised — Game Design Document

**Phase 6A of 6.** The design source of truth for *Not As Advertised*. It follows `docs/02-game-concept.md`, `docs/03-development-roadmap.md`, and `docs/05-mvp-scope.md`; it does not reopen their decisions.

## 1. Document control

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Design locked for MVP; content plan open for playtest |
| Date | 27 November 2026 |
| Owner | Design |
| Authority | Design wins here; `docs/04-technical-architecture.md` wins on implementation; `docs/05-mvp-scope.md` wins on MVP scope. |

**Change rule.** A change must name the player-facing problem, the affected room or system, and the test that proves it; otherwise it is a note.

## 2. High concept

**One sentence.** A deadpan travel critic reviews a five-star resort that edits itself to match its brochure, switching between the advert and the building to reach the exit and publish the truth.

**Elevator pitch, 40 words.** Mara Quill, a deadpan travel critic, reviews a five-star resort that edits itself to match its brochure. Raise the brochure to see the advert, lower it to survive the real room, and reach the exit before her doubt runs out.

| Field | Answer |
|---|---|
| Genre | Single-screen comedy puzzle-platformer |
| Platform | Browser and Windows at MVP; Steam for v1.0 |
| Audience | Players who like short precision rooms, observational puzzles, and deadpan comedy; streamers who perform failure |
| Session | 15–25 minutes; one zone is 20–30 minutes |
| Price | $7–10 |
| Comparables | *Level Devil* (trap comedy), *Papers, Please* (bureaucratic tone), *Untitled Goose Game* (straight-faced mischief) |

## 3. Design pillars

Exactly four. Every feature must pass all four or be cut.

| Pillar | What it means | What it forbids | Test question |
|---|---|---|---|
| **Two truths, one room** | The brochure/reality comparison is the verb, not a filter; every room changes a decision when the page rises. | Decoration-only layers; a generic light/dark world; a second room behind the first. | Does raising the brochure change what I do within three seconds? |
| **Cheap death, expensive lie** | Failure costs under a second; the lie costs a belief, not progress. | Long death animations; lost lives; walk-backs; unnameable deaths. | Can I name why I died and try the new idea immediately? |
| **Hospitality as hostility** | The resort attacks through service language, not random pranks. | Troll-game cruelty; meme humour; jokes at the player's intelligence. | Would a hotel say this line while trying to kill me? |
| **Small screen, sharp silhouette** | One 480×270 room, readable at 1×, with shape-first art. | Scrolling; clutter; colour-only tells; camera moves that hide the read. | Can a stranger see route, hazard, and exit in two seconds? |

## 4. Player fantasy and tone

**Mara Quill** is a freelance travel critic in her late thirties, good coat, bad posture, one assignment from irrelevance. Her magazine is one issue from closing. The Vista Meridian could save her career or end it, but she cannot leave without filing. She keeps going because the review is her exit and she cannot let a false claim stand.

**The register** is deadpan corporate hospitality against slapstick death. The resort speaks in brochure copy and service announcements. Mara speaks in review copy: measured, petty, precise. A collapsing floor gets reviewed for firmness and value. Death is fast, embarrassing, and bloodless; the joke is the gap between the claim and the bill, not gore.

**Five lines in voice.**

- “Cause: unadvertised pool. Would not swim again.”
- “We hope you enjoyed your stay. You did not stay.”
- “Complimentary breakfast is served 7–10. The ceiling is served 7–10.”
- “Your feedback matters. Please stop screaming it.”
- “The view is spectacular. The window is painted on.”

**Never joke about:** real-world protected characteristics, guests' trauma, self-harm, sexual violence, real disasters, dead staff, or the player being stupid. Punch at the resort's marketing, never down at the guest.

## 5. Core loop

**30-second cycle.**

| # | Action | Emotional beat |
|---|---|---|
| 1 | Read the real room. | Orientation; curiosity. |
| 2 | Raise the brochure. | Hope. |
| 3 | Compare layers. | Suspicion. |
| 4 | Commit. | Confidence. |
| 5 | Jump or drop. | Tension. |
| 6 | Manage the meter. | Pressure. |
| 7 | Exit or die. | Relief or a laugh. |
| 8 | Read the cause; retry. | Understanding. |

**5-minute cycle.** 1) Enter a floor of five rooms. 2) Learn one lie family in a safe room. 3) Meet its twist under pressure. 4) Combine it with an earlier lie. 5) Clear the master suite or evidence room and get the floor's review card. The beat is from competence to overconfidence to a sharper competence.

**Session cycle.** 1) Title, one zone selected. 2) Three floors, 15 rooms. 3) A boss or master suite closes the zone. 4) The zone review card names what the resort did and what Mara can prove. 5) Return to the directory with a new floor unlocked. The beat is a completed assignment, not a completed game.

## 6. Controls and input

| Action | Keyboard | Gamepad | Touch | In menus |
|---|---|---|---|---|
| Move left | A / Left | Left stick / D-pad | Left third | Change tab |
| Move right | D / Right | Left stick / D-pad | Right third | Change tab |
| Jump | Space / W / Up | A / Cross | Jump, bottom-right | Confirm |
| Brochure | E / Shift | X / Square / RT | Page, bottom-left | — |
| Restart room | R | Y / Triangle | Pause menu | — |
| Pause | Esc | Start / Options | Pause icon | Open/close |
| Confirm | Enter | A / Cross | Tap | Confirm |
| Back | Esc | B / Circle | Pause icon | Back |
| Menu navigate | Arrows/WASD | D-pad / stick | Tap | Navigate |

**Buffer and coyote.** Jump buffers 120 ms (7.2 frames); coyote is 100 ms (6 frames). Both are timers. The brochure buffers one request during its 100 ms transition; a second press is discarded. Analog past 0.25 counts; past 0.4 is digital in menus.

**Remap policy.** MVP ships fixed defaults plus hold/toggle. Keyboard/gamepad remap is v1.0: one action per input, no chords, reset available. Touch is fixed; no hidden gestures.

## 7. Movement spec

Mara has one jump, no double jump, no dash, crouch, or attack. The feel is precise and low-inertia so trap timing stays legible.

| Parameter | Value at 60 Hz | Notes |
|---|---|---|
| Internal resolution | 480×270, 16 px tiles | 30×17 grid |
| Collision box | 12×22 px | Inside a 16×24 px sprite |
| Run speed | 105 px/s | ~6.6 tiles/s; screen in 4.5 s |
| Ground acceleration | 900 px/s² | Responsive, not instant |
| Ground deceleration | 1400 px/s² | Stops within ~4 px |
| Air acceleration | 650 px/s² | Steering, not full ground control |
| Gravity | 1150 px/s² | Constant; no low-gravity zones |
| Jump impulse | −310 px/s | Peak ~42 px, ~2.6 tiles |
| Jump distance | ~57 px at full speed | Two-tile gap |
| Variable jump cut | ×0.45 on release while rising | Short hop; no second jump |
| Apex hang | 0 frames | Deliberate; no float |
| Fall multiplier | 1.0× | Constant until terminal |
| Terminal velocity | 430 px/s | Fast but readable |
| Coyote time | 100 ms | 6 frames |
| Jump buffer | 120 ms | 7.2 frames |
| Corner correction | 3 px | Ceiling lips only |
| World collision | Tiles only | No slopes; one-way from above; moving platforms carry and add 50% horizontal on jump |

**Feel rules.** No momentum puzzles, ice, wind, or air-control inversions. No frame-perfect release, input-eating landing recovery, or invisible ceiling snag. Lose to a lie, not the controller.

**Acceptance tests.** 1) Full jump peaks 42 px ±1, lands 57 px ±2. 2) Coyote and buffer pass at 6 and 7 frames; a jump one frame before landing fires. 3) A 3 px lip clears without teleport; a 430 px/s fall never tunnels a 16 px floor.

## 8. The brochure system

**Two layers, one geometry.** Real is the building: concrete, hazards, the exit, muted colour. Print is the advert: warm paper, clean lines, some platforms only there, some hazards hidden. The exit is always real; a print door is a photograph.

| Layer | Contains | Never contains |
|---|---|---|
| Real | Floor, hazards, exit, dust, staff | The advertised version of a lie |
| Print | Photo platforms, clean surfaces, copy, still water, fake doors | The real exit trigger; a second spawn |

**Swap.** One button toggles. States are REAL, PRINT, RAISE, LOWER. Transitions are 100 ms; collision commits at the start, so the floor never changes under a jump. The crossfade is six frames. Mid-air toggling is allowed. Hold or toggle in settings.

**Meter.** 3.0 stars. Raised drains 0.9/s (3.3 s of uptime); lowered refills 0.35/s after a 0.4 s grace (8.6 s to full). Empty snaps shut, locks 0.6 s, and plays a page-flutter sting. Death resets; pause freezes; it is the only timer.

**The swap can change:** authored collision; hazard state; palette, backdrop, lighting; props and signage; ambience; platform look; legible copy.

**The swap cannot change:** Mara's position, velocity, box, or physics; the real exit; room bounds; controls; camera; resolved trap state; unauthored geometry; the brochure button, except Unphotographed.

**Readability rules.** 1) Print platforms have a paper edge and no contact shadow; real platforms have weight, dust, and shadow. 2) Print is warm and still; real is cool and moving. 3) A hazard keeps its shape; only visibility or active state changes. Red means danger in both.

**Edge cases.**

| Case | Rule |
|---|---|
| Swap mid-air | Allowed. Collision commits at transition start; if the platform vanishes, she falls. No snap. |
| Swap inside geometry | Refused with a two-frame page bounce, no meter cost. Never ejected or crushed. |
| Swap on a moving platform | Inherits the platform's delta. A print-only platform drops her with current horizontal velocity. |
| Swap during death | Input ignored; layer locks until respawn. Respawn in REAL with 3.0 stars. |

## 9. Trap design grammar

Every trap is a lie about terrain, hazard, exit, or rule. The brochure makes the lie legible; the room makes it survivable after the first read.

| Trap | Lie | Trigger | Telegraph | Counter-play | Fair-death test | Debut |
|---|---|---|---|---|---|---|
| **Photo Floor** | Floor is solid. | Enter bridge. | Gloss seam; no shadow. | Cross fast or jump early. | Seam visible. | Arrival |
| **Infinity Pool** | Water is safe. | Touch pool edge. | No splash; still print water. | Stay on real ledge; raise to read. | Missing splash. | Pool Deck |
| **Ocean View** | Window opens. | Enter balcony. | Frame misses floor; curtain moves only in real. | Use service door. | Painted frame. | Pool Deck |
| **Complimentary Breakfast** | Buffet is reward. | Step under dish. | Steam, teeth tongs, fixed beat. | Cross on beat; skip pastry. | Beat audible. | Buffet |
| **Concierge** | Staff help. | Enter bow radius. | Blank tag, wrong shadow, held smile. | Bait bow, move on lunge, side route. | Blank tag. | Buffet |
| **Five-Star Door** | Gold door is exit. | Enter alcove. | No push bar or lit sign. | Find service door. | Missing bar. | Penthouse |
| **Spa Day** | Towels are rest. | Touch towels or steam room. | Sharp folds; fixed steam pulse. | Cross between pulses; real bench. | Folds and pulse. | Spa |
| **Shuttle Service** | Shuttle is transport. | Board. | Exhaust, route sign, bell; no wheels in print. | Ride real cart; jump before drop. | Missing wheels. | Spa |
| **Fine Print** | Platform solid in both. | Land on print platform. | Dotted outline and asterisk. | Keep raised or cross first. | Asterisk readable. | Spa |
| **Unphotographed** | Brochure explains room. | Enter room. | Black page; no photo icon. | Reality-only route. | Black page seen. | Penthouse |

**Six second-order rules.** 1) Punish a learned response after the first-order trap appears twice, never a first read. 2) Preview it in the same room: reprint chime, wet-paint sign, bell, shadow. 3) The safe response uses a taught verb, not a new input. 4) Change the decision, not the timing window. 5) One second-order idea per floor; none in a room before the master suite. 6) Death restores the pre-trap state; the card names both lies.

**Named second-order traps.** **The Renovation** punishes “always check the brochure”: a reprint makes the safe print route the trap and the ugly real route safe, previewed by a wet-paint sign and chime. **Room Service** punishes “reality is always truthful”: a cart appears only in reality and pushes Mara into a hazard; the bell rings first and the path is deterministic.

**Five forbidden trap patterns.** 1) Invisible instant kill with no sound, dust, outline, shadow, or brochure absence. 2) Input-reading: a trap that fires because the player is about to jump. 3) RNG hazard timing. 4) A softlock or unreachable exit. 5) Fake difficulty: obscured camera, colour-only cue, blind jump, or shake that moves the read.

## 10. Level structure and pacing

**Room spec.** 480×270 logical pixels, 16:9, 16 px tiles, 30×17 grid, one static screen, no scroll. Spawn is usually left, exit right, but master suites may invert or centre the route. The room must read at 1×.

**Five-beat template.**

| Beat | Time | Purpose | Failure mode |
|---|---|---|---|
| Read | 1–3 s | See exit, gap, hazard, brochure cue. | Exit unclear. |
| Commit | 2–5 s | Step onto the first platform or raise the page. | Blind kill. |
| Twist | 2–6 s | The lie fires; the room changes meaning. | Unnameable. |
| Recover | 1–4 s | Land, lower, refill, re-read. | No safe pixel. |
| Exit | 1–3 s | Reach the real door. | No real door. |

**Pacing.** Rooms run 15–40 s, average 25. Par: 20 s teach, 25–30 twist, 30–35 test, 35–45 master suite; bosses 60–90. A first-timer dies 2–4 times: 0–1 teach, 2–3 twist, 3–4 test, 4–5 master. No room exceeds 6 median deaths.

**Cadence.** Each floor is teach → twist → test → combine → master suite or evidence. Each zone adds one brochure behaviour and one trap family; the third floor combines them. Raise one lever at a time: meter drain, hazard speed, route length, simultaneous lies, second-order traps, or print help.

**How a zone ends.** The master suite combines the zone's lies under meter pressure, then the real exit opens onto a review card: advertised, actual, provable. The next zone unlocks. Boss zones end on a hazard-pattern boss with no health bar; survive in the layer it is not editing and reach Publish.

## 11. Content plan

Six zones, 15 rooms each (three floors of five), 90 rooms at v1.0. Each zone adds one brochure behaviour, one trap family, a master suite, and a signature room.

| Zone | Rooms | Theme and mechanic focus | Debut trap | Master-suite finale |
|---|---:|---|---|---|
| **Arrival** | 15 | Compare layers; photo floors; brochure looks honest. | Photo Floor | **The Grand Opening** — half construction, half advert. |
| **Pool Deck** | 15 | Water, edges, views; retouching as service. | Infinity Pool, Ocean View | **The Infinity Suite** — pool, balcony, fake exit. |
| **Buffet** | 15 | Appetite, crowds, staff; hazards behind hospitality. | Breakfast, Concierge | **The Grand Buffet** — timed crossing, moving kitchen. |
| **Spa** | 15 | Rules, fine print, decay; the building stops pretending. | Fine Print, Spa Day, Shuttle | **The Full Treatment** — steam, towels, dropping shuttle. |
| **Penthouse** | 15 | Luxury, fake exits, denial; brochure runs out. | Five-Star Door, Unphotographed | **The Presidential Suite** — every door a poster; one black page. |
| **Roof** | 15 | Management, reprints, finale; all lies combine. | None; Renovation, Room Service | **The Final Audit** — Manager's three-phase pattern. |

**Signature rooms, three lines each.**

- **Arrival — “Late Check-In.”** The brochure shows a lit lobby; reality is half-built. A photo mezzanine is the only bridge; the real desk sinks as Mara lands. The exit is the service corridor, not the gold door.
- **Pool Deck — “The Shallow End.”** Print pool calm and walkable; real pool drained to spikes. Raise to cross, lower to drop through a photo edge. The cabana door is a poster; the pump room is real.
- **Buffet — “The Omelette Station.”** Print buffet is safe trays; real is a crusher on a fixed beat. The concierge bows, then lunges; its tag is blank. Cross on the beat, take the toast, leave the pastry.
- **Spa — “The Steam Room.”** Print towels are soft; real towels are blades. Steam pulses; a fine-print platform vanishes when lowered. The shuttle bell rings before the floor drops.
- **Penthouse — “The Brochure Suite.”** Every surface is a photograph; the bedroom page is black. The gold door is a poster; the service door has a lit sign. The keycard is behind the only real object.
- **Roof — “The Reprint.”** Management reprints mid-room; the safe print route becomes the trap. A wet-paint sign and chime preview the new page. The exit is the publish button, not the helicopter.

**Ten keycards, one true ending.** Hotel keycards, not coins or another game's keys. Each hides behind a layer mismatch; none needs a new verb.

| # | Zone | Keycard | Where it is |
|---:|---|---|---|
| 1 | Arrival | Welcome Mat | Photo mat over a slot; lower. |
| 2 | Arrival | Luggage Tag | Behind the cart; jump from the real suitcase. |
| 3 | Pool Deck | Drain Card | Drop into the drained pool. |
| 4 | Pool Deck | Cabana Book | Behind the fake cabana poster. |
| 5 | Buffet | Chafing Dish | Between crusher beats. |
| 6 | Buffet | Concierge Pocket | Bait the bow, then grab. |
| 7 | Spa | Steam Vent | Ride the fine-print platform. |
| 8 | Spa | Lost and Found | Ride the dropping shuttle. |
| 9 | Penthouse | Black-Page Safe | Unphotographed room; open the real object. |
| 10 | Roof | Manager's Stamp | Survive the Final Audit. |

**True ending.** All ten unlock “Publish everything,” opening **The Guest Book**. Otherwise, publish the truth (one star) or take the deal. The true ending is a truth variant, not a fourth story.

## 12. Progression and meta

**Unlock flow.** MVP is sequential: clear one, load the next. v1.0 adds a hotel directory (zones → floors → rooms) with locks visible. A floor unlocks after five rooms; a zone after its master suite.

**Grades.** No star rating, to avoid meter confusion. Each room earns **Verified Stay** (cleared), **Clean Stay** (zero deaths), or **Perfect Stay** (zero deaths, under par): a review stamp, not a multiplier.

**Evidence.** Three per zone, hidden in a layer mismatch. Optional, survives death, appears on the review card as a publishable line. It never gates progress.

**Carries.** Room and zone unlocks, best time and deaths, evidence, grades, settings, endings seen, and seen hints. **Does not:** mid-level position, meter, trap state, or current attempt.

**No currency, no shop, no inventory, no upgrades.** The only progression is knowledge, access, and the review.

## 13. Death, retry, and the death card

**Timing.** Detection tick 0; 4-frame hit-stop (67 ms); 6-frame shredder/flash (100 ms); respawn 300 ms; control 350 ms; total under 400. Card fades in 120 ms, dismisses with jump, never blocks input. No camera cut; 2 px shake, two-frame flash; 200 ms respawn fade.

**Card grammar.** “Cause: [the lie]. [one deadpan review line].” The cause is always specific; “you died” is forbidden.

**Six examples.**

- “Cause: unadvertised pool. Would not swim again.”
- “Cause: complimentary breakfast. The ceiling was included.”
- “Cause: five-star door. The door was a poster.”
- “Cause: fine print. Valid while supplies last. Supplies were you.”
- “Cause: concierge. Service was prompt.”
- “Cause: management. Thank you for your feedback.”

**Skipping.** Jump dismisses it. Holding a direction at respawn slides it out without taking input. It auto-dismisses after 2.5 s only if idle; never requires a click.

**No punishment.** No lives, currency, ads, or walk-back. Death count is for the grade and telemetry only. Traps reset to their snapshot, the meter resets to 3.0, and the room is the checkpoint. Boss rooms retry whole.

## 14. UI/UX spec

| Screen | Contents |
|---|---|
| Boot | Logo, 1 second, any input. |
| Title | 1 Player, Settings, Credits; Mara silhouette and one spike. |
| Zone map / directory | Zones, floors, rooms, locks, best time, deaths, evidence; brochure-style tabs. |
| Level intro | Brochure headline and room number; 1.5 seconds; skippable. |
| HUD | Three-star meter, transient room title, first-room prompt. |
| Pause | Resume, Restart, Settings, Quit; folded-map background. |
| Settings | Master/music/SFX volume, shake 0–100%, reduced motion, colourblind (shape + palette), hold/toggle brochure, remap (v1.0). |
| Death | Named cause card and one review line. |
| Complete | Time, deaths, “Advertised vs Actual,” Next, Replay. |
| Review card | Zone summary, evidence, grade, next zone. |
| Credits | One scroll, no minigame. |

**HUD, exactly three elements.** 1) Three-star meter, bottom-left, page icon flutters as it drains. 2) Room title, top-centre, first three seconds. 3) One-time input prompt in room one. No health, lives, coins, score, or default timer.

**Type.** At 480×270: 8 px body, 12 px subhead, 16 px heading. At 1080p (4×): 32 px body, 48 px subhead, 64 px heading. One pixel font, 1 px ink shadow, no anti-aliasing.

**Focus order.** Title: Play → Settings → Credits. Pause: Resume → Restart → Settings → Quit. Complete: Next → Replay. Settings: audio → display → accessibility → back. Every screen is reachable by keyboard, gamepad, and touch.

**Accessibility.** Shake 0–100%, reduced motion removes shake and halves particles, colourblind mode adds shape and pattern to every hazard, hold/toggle brochure, pause freezes traps and meter, 1× readable, no colour-only tells, no timed text.

## 15. Art direction

**Palette, eight roles.**

| Hex | Role |
|---|---|
| `#101820` | Ink: outlines, text, coat. |
| `#2E3A42` | Shadow: depth. |
| `#55636B` | Reality: concrete, service. |
| `#F4EBDD` | Paper: print platforms, cards. |
| `#7FC8D8` | Sky, water. |
| `#F2C14E` | Sun, caution, gold. |
| `#D1495B` | Hazard: spikes, acid. |
| `#8E7DBE` | Meter, rare accent. |

**Mara's silhouette.** 16×24 px, tall and rumpled: wide bucket hat, long coat, red lanyard, rectangular brochure held like a shield. Three values at 1×; readable in one colour. No stick figure, no arched tombstone door, no black-on-mustard palette.

**Frame counts.** Idle 2, walk 4, jump 1, fall 1, raise/lower 2, death 2, publish/stamp 2: 14 core frames. The Manager adds 6, the Concierge 4, props and doors 2–4; MVP total is about 26.

**Advert vs real, three rules.** 1) Print is warm, flat, shadowless, and still; real is cool, textured, dusty, and moving. 2) Print platforms have a paper edge and no contact shadow; real platforms have weight, shadow, and landing dust. 3) Hazards keep their shape; only activation and visibility change; red is always danger.

**VFX budget.** At most 64 particles alive, 24 confetti, two shake sources, four hit-stop frames, a two-frame flash, and a six-frame page flutter. Squash/stretch is 2–3 frames. No effect may move the player's read more than 2 px.

**Five anti-patterns.** 1) Bloom or glow that softens pixel edges. 2) Colour-only danger cues. 3) Prop clutter that hides the exit. 4) Fake parallax or camera drift on a one-screen room. 5) A long death animation that delays the retry.

## 16. Audio direction

| Zone | Mood | Tempo | Instrumentation |
|---|---|---:|---|
| Arrival | Lobby lounge, polite unease | 92 BPM | Bass, brushes, typewriter. |
| Pool Deck | Detuned resort muzak | 104 BPM | Steel drum, marimba, vinyl hiss. |
| Buffet | Swing cafeteria | 120 BPM | Brass, cutlery, steam. |
| Spa | Ambient wellness | 70 BPM | Pads, water, bowl, one wrong note. |
| Penthouse | Elevator jazz, expensive | 96 BPM | Sax, harp, tape wow. |
| Roof | Industrial copier | 110 BPM | Fax modem, stamps, low strings. |

**SFX tiers.** P0: jump (paper flap), land (concrete tap), death (shredder), brochure raise/lower (page turn + shutter), hazard hit, exit (front-desk bell). P1: crumble, spring, projectile, stamp, UI click, meter empty, level-complete stamp. P2: footsteps, page flutter, confetti, ambience, menu hover.

**Silence before the punchline.** Cut music 400 ms before a reprint, boss phase, or brochure gag; let SFX carry the joke. Never cut it during the death card; the card needs a dry beat.

**Mix.** Master −3 dBFS, music −12 dB, SFX −6 dB, UI −9 dB, ambience −18 dB. Duck music −6 dB for 200 ms under a death sting or reprint chime.

**Death sting.** 350 ms: paper tear, shredder, low thud. No jumpscare, scream, or gore; a receipt being rejected.

## 17. Narrative delivery

**No cutscenes, voice, or dialogue tree.** Story arrives through signage, brochure copy, death cards, review cards, and environmental jokes. Mara moves from “this saves my career” to “the truth is worth filing”; the resort moves from service to desperation.

| Beat | Zone | Story turn | How it is told |
|---|---|---|---|
| 1 | Arrival | “The brochure is perfect.” | Pristine lobby copy; first photo floor; front desk welcomes her by name. |
| 2 | Pool Deck | “The brochure is wrong.” | Retouched water; a guest book with every page blank; first evidence. |
| 3 | Buffet | “The staff know.” | Concierge mimic; underpaid staff rehearsing lines; a break-room complaint. |
| 4 | Spa | “The building is tired.” | Peeling paper, fine print, a shuttle that no longer runs; the resort stops cleaning. |
| 5 | Penthouse | “The manager is the brochure.” | Gold doors that are posters; a black page; the five-star seal speaks. |
| 6 | Roof | “Publish or accept.” | The Manager's offer; the review card; the truth, the deal, or The Guest Book. |

## 18. Balance and telemetry

**Eight numbers to log in dev builds.**

| # | Metric | Target |
|---:|---|---|
| 1 | Attempts per room | 2–4; teach 1–2, master 4–6. |
| 2 | Deaths by cause | No single cause above 40% of a room's deaths. |
| 3 | Clear time vs par | 0.8–1.3× par for a first clear. |
| 4 | Toggles per attempt | 2–6; above 10 suggests the room is opaque. |
| 5 | Time in print | 20–40% of a clear. |
| 6 | Death-to-control | ≤400 ms, 20 measurements. |
| 7 | Quit point | Under 10% quit before room 4. |
| 8 | Replay rate | At least 30% of rooms replayed once. |

**Tuning order when a room is too hard.** 1) Sharpen the telegraph. 2) Raise refill or lower drain. 3) Slow the hazard. 4) Shorten the route. 5) Raise par. 6) Remove the second-order trap. Never lower death cost or remove the lie first.

## 19. Risks to the design

| Risk | Early warning | Design fix |
|---|---|---|
| The brochure reads as a generic light/dark world. | A playtester says “light world” or “shadow realm.” | Physical brochure, meter, reprint, hotel copy, no fantasy framing. |
| Comparison becomes a chore. | Players toggle every step or optimise the fun out. | Meter pressure, viable real route, print not always safe, second-order traps. |
| The comedy turns smug. | Testers call Mara whiny or the game cruel. | Self-deprecation, let the resort win sometimes, cut text, punch at marketing. |
| Two-layer rooms are unreadable at 1×. | Players miss the exit or a hazard in the first three seconds. | Three-value silhouettes, shape-coded hazards, fewer props, simpler print page. |
| Deaths feel unfair. | Players cannot name the cause without the card. | Telegraph, preview, named card, remove invisible hazards, test with five strangers. |

## 20. Out of scope

`docs/05-mvp-scope.md` is the shipping boundary. The MVP is eight rooms, six traps, one zone, no boss, no editor, no 2P, no meta campaign. The three features most likely to creep in:

| Creep feature | Why it tempts | Rule that kills it |
|---|---|---|
| Level editor / Workshop | JSON makes it look cheap. | No editor until 90 rooms and a locked format; then a separate product. |
| Local 2P / online | Trap grammar looks competitive. | Never in MVP; only after 90 rooms and both public endings. |
| Daily audit / procedural rooms / ghost replay | Sounds like infinite content. | No generator/server until 90 hand-authored rooms lock; post-launch at earliest. |

The design is done when a stranger can build a room, a death, and a joke from this document without asking what the brochure is for.
