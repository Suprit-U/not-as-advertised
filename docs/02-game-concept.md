# Not As Advertised — Game Concept

**Phase 2 of 6.** A new single-screen trap platformer. *Level Devil* is used only as a comparative lens; no character, palette, door metaphor, level name, or layout is reused.

---

## 1. Pitch and name

**One-line pitch.** A deadpan travel critic checks into a five-star resort that keeps editing itself to match its brochure, and must switch between the advertisement and the building to reach the exit and publish the truth.

**Candidate names.**

| Name | Verdict |
|---|---|
| **Not As Advertised** | **Chosen.** States mechanic, comedy, and verdict in three words. |
| *Terms of Stay* | Strong backup; more contractual, less immediately funny. |
| *Would Not Recommend* | A punchline, not a title; weaker storefront search. |

A web search found no game titled *Not As Advertised* — only a *Skylanders* chapter and generic usage. This is not trademark clearance. *Inspection Day*, *Late Checkout*, and *One Star* were rejected because existing games use them.

---

## 2. Fantasy and comedic premise

**Mara Quill** is a freelance travel critic for a magazine one issue from closing. She is reviewing the **Vista Meridian**, a resort with a perfect brochure, a five-star seal, and no guest who has ever left a review. She wants the story that saves her career; the resort wants five stars and will renovate reality to get them.

**Goal:** reach each room's exit, collect evidence, and get off the property alive. The business depends on the brochure being true; a truthful review would ruin it. Management "corrects" each room — adding a promised balcony, hiding a hazard behind a printed palm. The staff are underpaid, the concierge is a mimic, and the manager is a floating five-star seal treating attempted murder as service recovery.

**The attitude is the comedy.** Mara is not a screaming mascot and this is not a prank show. She is professional, petty, and precise, reviewing a collapsing floor like a mattress: firmness, value, would not return. The resort is not trolling her; it is **serving** her, aggressively, in the language of hospitality. The horror is corporate: the gap between the brochure and the bill.

---

## 3. Signature mechanic

**Options considered.**

| Option | Depth | Build cost | Readability | Verdict |
|---|---|---|---|---|
| **A. Raise the brochure** — toggle between the advertised and real room; the brochure is safe but incomplete and runs on a limited "benefit of the doubt" meter. | High | Medium: one tilemap, two property sets, palette swap | High: two clear visual states | **Chosen** |
| **B. Tear a page** — place brochure pages as temporary platforms that behave like the photo (pool = fall, balcony = solid). | High | Medium-high: placed objects, per-page rules | Medium: needs icon language | One verb too many for MVP |
| **C. Object** — freeze one hazard by citing a clause, limited uses. | Low-medium | Low | High | A get-out-of-jail card, not a level grammar |

**The mechanic.** Mara holds a physical brochure; one button raises it. The room becomes the advertisement: cleaner, brighter, simpler. Some platforms exist only in the brochure, some hazards only in reality. She moves and jumps in either layer, but the exit is always a real door — a brochure door is a photograph. A three-star **benefit of the doubt** meter drains while raised; at zero it snaps shut.

**Why it is ours, not a generic light/dark world.** The brochure is not a metaphysical parallel world. It is a **sales document with a budget**: only what the resort photographed, black pages where it did not, reprintable mid-level, finite. It is a liar with a printing deadline. One button, two truths per room, and a small-engine build: one geometry, two tile-property sets, two palettes.

**Rules.**
- Tap or hold to raise; release to lower.
- Brochure platforms are solid only while raised.
- The meter drains only in the brochure, refills slowly in reality, and resets on death.
- The real exit has a physical exit sign; brochure exits are flat images.
- Mara can fall through a picture-floor, but a reality hazard she is not touching cannot kill her.
- The brochure never lies about controls or interface, only the building.

---

## 4. Core loop and retry cost

**Second to second:** read the real room → raise the brochure → compare → choose a layer → jump → lower before the meter empties → reach the door.

**Level:** one room, 15–40 seconds, usually three to five attempts. The player leaves with one piece of evidence: the room's lie.

**Session:** five rooms per floor, three floors per zone, 20–30 minutes; ends with a review card and a new floor.

**Meta:** evidence, published review, next zone, better verdict.

**The 3-second rule.** Death to control is under 1.5 seconds; respawn is under 0.5. The death card is a one-star review dismissed with the jump button. No unskippable animation, ad, or walk back. Total retry stays under three seconds, because the joke only works if the player can test the new idea immediately.

---

## 5. Trap vocabulary

The four lies — terrain, hazard, exit, rule — classify, not template. Every trap is native to the brochure/reality split.

| Trap | Player expects | What actually happens | Fairness | Lie |
|---|---|---|---|---|
| **Photo Floor** | A solid floor. | A printed photograph; step through it. | Gloss seam at the edge; the real floor is absent. | Terrain |
| **Infinity Pool** | Water is safe. | An acid pit or spike bed; the brochure retouched the colour. | No splash or reflection; brochure water is unnaturally still. | Hazard |
| **Ocean View** | A window or balcony opens. | A wall, drop, or painted panel; the view is a poster. | Frame misses the floor; the curtain moves only in reality. | Exit / terrain |
| **Complimentary Breakfast** | A buffet is a reward. | Chafing dishes crush; pastries are caltrops; coffee is lava. | Steam, teeth-like tongs, "wait to be seated"; fixed timing. | Hazard |
| **Concierge** | Staff help. | A mimic lunges, or teleports Mara into a hazard. | No name tag, wrong shadow, held smile; it bows before moving. | Rule |
| **Five-Star Door** | The gold door is the exit. | A poster, a wall, or a door onto brick. | The real exit has a lit sign and push bar; the fake has a handle only. | Exit |
| **Spa Day** | Towels and loungers are rest. | Towels are blade stacks; the steam room is a crusher. | Fold lines too sharp; steam pulses on a fixed rhythm. | Hazard |
| **Shuttle Service** | The shuttle is transport. | A moving crusher or a platform that drops mid-ride. | Exhaust, route sign, bell; the brochure shuttle has no wheels. | Rule |
| **Fine Print** | A platform is solid in both layers. | It vanishes when the brochure lowers; the asterisk warned. | Dotted outline and a readable asterisk. | Rule |
| **Unphotographed Room** | The brochure explains the room. | The page is black; the brochure cannot be raised. | Blank page before entry; teaches a reality-only route. | Terrain / rule |

**Second-order traps** punish the learned response.

| Trap | Learned response it punishes | What happens | Fairness |
|---|---|---|---|
| **The Renovation** | "Always check the brochure." | A reprint makes the safe brochure route the trap and the ugly real route safe. | Wet-paint sign and reprint chime; the new brochure is visible for two seconds before it becomes solid. |
| **Room Service** | "Reality is always truthful." | A cart appears only in reality and pushes Mara into a hazard; the brochure shows a harmless cart. | The bell rings first; the path is a straight, deterministic line. |

---

## 6. Deception and fairness contract

The game is cruel about the resort, never about the interface.

**We will never:**
- **Lie about controls.** Inputs, collision, and the brochure button behave identically everywhere.
- **Kill without a visible cause.** First-attempt deaths are allowed, but the death card names the cause ("Cause: unadvertised pool") and the room shows it in retrospect.
- **Use an invisible hazard without a tell:** sound, dust, outline, shadow, or a conspicuous brochure absence.
- **Use RNG.** Rooms and hazard timing are deterministic; the daily audit uses a fixed seed.
- **Read the player's input.** Traps react to position, contact, and world state, never the button about to be pressed.
- **Softlock.** "Check Out" restarts the room; the meter resets on death; no key can be permanently wasted.
- **Hide a mandatory mechanic.** Every new verb is taught in a safe room.
- **Use fake difficulty:** no obscured camera, blur, colour-only cue, or read-moving shake.
- **Punish pausing or reading.** Pause freezes the room and meter.
- **Add ads, lives, or a timer beyond the visible brochure meter.**

**The fairness promise.** The brochure may be wrong, but consistently and learnably. A mid-level change needs a cue — reprint chime, wet-paint sign, manager's shadow. The player should lose to a lie they can name, not a rule they were never shown. The comedy is on the resort's marketing, not the player's intelligence.

---

## 7. Level structure and progression

**Screen.** 480×270 logical pixels, 16:9, 16-pixel tiles, a 30×17 grid. One static screen, no scroll: readable at small size, cheap to build.

**Length.** 15–40 seconds per room; average 25. Boss rooms 60–90 seconds.

**Structure.** Five rooms per floor, three floors per zone. Each zone introduces one brochure behaviour, then twists it; the final floor is a **master suite** combining the zone's lies.

| Zone | Brochure behaviour | Trap focus |
|---|---|---|
| **Arrival** | Adds a safe path over a gap. | Compare; photo floors. |
| **Pool Deck** | Retouches water and edges. | Infinity pools, ocean views. |
| **Buffet** | Hides hazards behind food and crowds. | Breakfast, concierge. |
| **Spa** | Changes the room's rules, not just geometry. | Fine print, spa, shuttle. |
| **Penthouse** | Fakes exits and luxury. | Five-star doors, photo op. |
| **Roof** | Management reprints in real time. | Master suites, finale. |

**Counts.** MVP: 24 rooms (four floors) plus one boss, covering Arrival and part of Pool Deck. 1.0: 90 rooms, six zones, three bosses. No procedural campaign.

**Teaching then twisting.** Room 1's brochure platform is genuinely safe. Room 2 makes it a photograph, with a visible seam. Room 3 pairs a real hazard with a fake safe path. Room 4 adds meter pressure. Room 5 is a master suite: combinations only.

**Boss: The Manager.** A floating five-star seal with a desk body. Three phases: **Reprint** (deletes platforms), **Room Service** (pushes carts), **Final Audit** (stamps a moving pattern). Mara cannot fight; she stands in the layer it is not editing and reaches **Publish**. It is a hazard pattern, not a health bar.

**Finale.** On the roof the Manager offers five stars for silence. Publish the truth (one-star ending) or take the deal (five-star). One button, no dialogue tree.

---

## 8. Art direction, audio, and UI

**Palette.** Away from *Level Devil*'s mustard and maroon.

| Role | Hex |
|---|---|
| Ink / outline | `#101820` |
| Reality shadow | `#2E3A42` |
| Reality tile | `#55636B` |
| Brochure paper | `#F4EBDD` |
| Brochure sky | `#7FC8D8` |
| Brochure sun | `#F2C14E` |
| Palm / safe accent | `#4F9D69` |
| Hazard | `#D1495B` |
| Benefit of the doubt | `#8E7DBE` |
| Highlight | `#F6F7EB` |

**Character silhouette.** Mara is tall and rumpled: a wide bucket hat, long coat, red lanyard, and rectangular brochure held like a shield. The hat brim and brochure read at 16×24 even in one colour. She is not a stick figure and never carries an arched tombstone door.

**Animation list (cheap).** Idle 2 frames; walk 4; jump 1; fall 1; brochure raise/lower 2; death 2; publish/stamp 2. The Manager: float 2, stamp 2, reprint 2. The Concierge: idle 2, lunge 2. About 26 frames at MVP.

**Camera and screen feel.** Fixed camera. One-pixel shake on collapse; two-frame hit-stop on death; four-frame freeze on toggle; paper confetti on publish; dust on landing; page-flutter layer transition. No screen flip, bloom, or long death; shake and flash have accessibility toggles.

**Audio.** Short, dry, diegetic. SFX: jump (paper flap), land (concrete tap), toggle (page turn + shutter), brochure platform (paper crinkle), death (shredder), stamp (thud), door (front-desk bell), spike (stapler snap), manager (foghorn), secret (chime). Music: three 60–90-second loops — "Lobby" (lounge, typewriter percussion), "Pool" (detuned resort muzak), "Manager" (industrial copier). No voice; text cards only.

**UI/HUD.** A three-star benefit-of-the-doubt meter, nothing else in play. Level titles are brochure headlines; pause is a folded map; death is a one-star review card with a named cause; level select is a hotel directory. No health, lives, coins, or default timer.

---

## 9. Why it is fun, funny, shareable, and replayable

**Fun.** Comparing two truths is a detective verb. Every room is a small mystery with a physical answer; mastery is knowing which layer to trust and when to stop checking. The meter makes knowledge a resource: you can look, but not forever.

**Funny.** Hostile hospitality is a renewable joke. Brochure copy grows desperate as the resort degrades; the Manager speaks in corporate euphemisms; Mara reviews a death trap with the same tone she uses for thread count. Deadpan, not random.

**Shareable.** The premise is a screenshot: a glossy pool in the brochure, a spike pit in reality. Death cards read like one-star reviews. Streamers react to the advert-versus-room gap without the game begging them to scream.

**Replayable.** Each zone hides three pieces of **evidence** in a brochure/reality mismatch. A **daily audit** generates one seeded room; a **ghost replay** shows the best run; a **Perfect Stay** grade rewards no deaths and minimal toggles. Two endings give the last room a second reading.

**Price and scope.** $7–10, 90 rooms, two to three hours, one developer, palette-swapped tiles. Honest content-to-price, deliberately small art budget.

---

## 10. Differentiation

| Axis | *Level Devil* | *Not As Advertised* |
|---|---|---|
| **Premise** | Escape a hell that lies. | Review a resort that edits itself to match its advert. |
| **Verb** | Move and jump. | Move, jump, and raise the brochure to compare. |
| **Signature** | Trapception: traps that punish your reaction to traps. | Two-truth rooms and a limited "benefit of the doubt" layer. |
| **Trap source** | Genre affordances: floors, doors, coins, spikes. | Hospitality marketing vs. building reality: photo floors, pools, views, breakfast. |
| **Art** | Black stick figure, mustard/maroon, arched doors. | Rumpled critic, teal/paper/concrete/red, hotel signage, no arches. |
| **Humour** | "Troll game" sadism. | Deadpan professional criticism and hostile hospitality. |
| **Meta** | Keys, true ending, 2P, speedrun. | Evidence, review grade, daily audit, ghost replay, two endings. |

---

## 11. Scope guardrails

**We will not build:** local or online 2P; a level editor or Workshop; a server-backed daily mode (local seed only); a procedural campaign; combat or boss health bars; inventory, skill trees, upgrades, or currencies; multiple playable characters; 3D; physics objects beyond tiles; voice acting, cutscenes, long dialogue, or a lore codex; mobile ads or IAP; 200+ rooms at launch; localization at MVP; "troll" marketing, fake crashes, fourth-wall pranks, or any reuse of *Level Devil*'s brand, character, palette, door metaphor, level names, or layouts.

**MVP stop line.** 24 rooms, one boss, one zone, three trap families, the full meter, a publish button. If that is not funny, more rooms will not save it.

---

## Risks to the concept

| Risk | Mitigation |
|---|---|
| **The layer toggle reads as a generic light/dark world.** | A physical, budgeted sales document that can be reprinted and run out; satire and hotel art carry the identity. No fantasy dual-world framing. |
| **The brochure trivialises traps.** | Meter limits uptime; exit is reality-only; reprints; unphotographed rooms; second-order traps punish over-reliance. |
| **Two-layer level design doubles the work.** | One geometry, two property sets, palette swap. Design reality first, derive the brochure as an idealised variant. Cap at 90. |
| **The comedy becomes smug or repetitive.** | Mara is self-deprecating; the resort sometimes wins; text is short; each zone escalates the brochure's desperation. |
| **Small-size readability.** | Three-colour silhouettes, shape-coded hazards, no colour-only tells, 16-pixel tiles. |
| **Scope creep.** | MVP stop line above; no editor, 2P, or online at launch. |
| **Name collision.** | No game found; formal trademark clearance still required. Backup: *Terms of Stay*. |
