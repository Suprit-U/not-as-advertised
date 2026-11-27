# Level Devil — Phase 1 Research Dossier

**Subject:** *Level Devil* (Unept, 2025) — original single-screen trap platformer.
**Prepared:** 27 November 2026.
**Purpose:** build an evidence base for an original game informed by *Level Devil*'s design grammar, not a clone.

**Method.** Store, API, review, wiki, guide, and screenshot sources were read directly where possible; blocked pages were read through search snippets and are marked in `research/sources.md`. Claims are labelled **[VERIFIED]** (official or corroborated), **[REPORTED]** (single reputable source), or **[INFERRED]** (analysis). No sales figures, frame data, or quotes are invented.

---

## 1. Verified facts summary

| # | Claim | Source | Confidence |
|---|---|---|---|
| 1 | *Level Devil* is developed and published by Unept and released on Steam on 25 March 2025. | https://store.steampowered.com/app/3242750/Level_Devil/ ; https://store.steampowered.com/api/appdetails?appids=3242750 | High |
| 2 | Steam price is $6.99 USD; the build is Windows-only, about 100 MB, with a 1 GHz CPU / 40 MB RAM minimum. | https://store.steampowered.com/api/appdetails?appids=3242750 | High |
| 3 | Steam standing: 91% positive from 1,365 user reviews ("Very Positive"). | https://store.steampowered.com/app/3242750/Level_Devil/ | High |
| 4 | The game is a one-screen 2D platformer: move left/right, jump, reach the exit door. No combat, health, or lives. | https://toucharcade.com/2024/02/16/toucharcade-game-of-the-week-level-devil/ ; https://poki.com/en/g/level-devil | High |
| 5 | Steam version advertises "nearly 240 uniquely inventive levels"; Poki advertises 200+ across three worlds. | https://store.steampowered.com/app/3242750/Level_Devil/ ; https://poki.com/en/g/level-devil | High |
| 6 | Death and retry are instant; there are no lives and no mid-level checkpoints. | https://toucharcade.com/2024/02/16/toucharcade-game-of-the-week-level-devil/ ; https://www.pocketgamer.com/level-devil/review/ | High |
| 7 | There is no true double jump; holding jump does not repeat it. Pressing multiple jump inputs at once produces a slightly higher jump as an engine quirk. | https://www.speedrun.com/Level_Devil/guides/lw0yf ; https://onlinepuzzle.cc/level-devil/guide/ | Medium |
| 8 | Local 2P is a best-of-five race: same traps, first to the door wins the round, one mistake loses it. | https://poki.com/en/g/level-devil ; https://store.steampowered.com/app/3242750/Level_Devil/ | High |
| 9 | Metacritic: 83 from six critic reviews; user score 7.3 from 16 ratings. | https://www.metacritic.com/game/level-devil/ | High |
| 10 | The original was built in Stencyl by solo developer Adam "Unept" Corey; the Steam port is reported to use Defold. | https://www.geeksvsgeeks.com/2025/03/level-devil-review-platformer-that.html ; https://steamdb.info/app/3242750/info/ | Medium |
| 11 | Mobile is free with ads; $1 removes them. Ads can interrupt after deaths and sometimes auto-skip a level. | https://toucharcade.com/2024/02/16/toucharcade-game-of-the-week-level-devil/ ; https://www.pocketgamer.com/level-devil/review/ | High |

**In one paragraph.** *Level Devil* is a cheap, deliberately hostile comedy platformer. A black stick figure crosses one screen to a door while the level lies: floors vanish, spikes sprout, doors move, controls invert, gravity flips, the exit becomes bait. One touch kills; respawn is instant. About 240 levels sit in three worlds of five-level "doors," plus local 2P, ten keys, a true ending, speedruns, and an editor. Critics read it as a refined sadistic joke. [VERIFIED for scope; REPORTED for critical framing]

---

## 2. Core gameplay loop and objective

The objective never changes: **get the character to the door** [VERIFIED]. A level is one static screen with no scroll, collectible requirement, or combat verb; the player reads it, moves, jumps, triggers something, and reaches the exit or dies [VERIFIED].

The loop is short:

```text
see door → move → trigger → die → instant respawn → re-read → solve → door → next level
```

A typical level lasts seconds; the five-stage door is the real unit of progress [VERIFIED/INFERRED]. Nothing carries between levels except the world map, key count, and unlocked modes [VERIFIED].

Failure is the content. Retry is free, so a level can spend its budget on one joke and discard it; that is why the vocabulary escalates without costing hours [INFERRED].

---

## 3. Player movement

**Input verbs.** Move left, move right, jump. Keyboard: A/D or left/right, with W, Space, or Up to jump; mobile uses touch; controller support is partial [VERIFIED/REPORTED]. There is no run, crouch, dash, attack, grab, or double jump [VERIFIED].

| Property | Finding | Label |
|---|---|---|
| Walk feel | Brisk, low-inertia horizontal movement with near-instant direction changes; precision comes from timing, not momentum. | [REPORTED/INFERRED] |
| Jump | Single fixed impulse, parabolic arc; clears short gaps and roughly body-height obstacles. Exact tiles/frames are unpublished. | [REPORTED/INFERRED] |
| Double jump | None. Holding jump does not repeat or extend into a second jump. | [REPORTED] |
| Jump-stacking quirk | Pressing two or more jump inputs almost simultaneously yields a slightly higher jump; used in speedruns. | [REPORTED] |
| Air control | Horizontal steering is available in the air; guides rely on holding a direction through the arc and adjusting mid-flight. | [REPORTED] |
| Coyote time | No published value or test; treat as unknown. | Gap |
| Fall/death | Spikes, saws, crushers, projectiles, or a pit kill instantly; falling off-screen kills. | [VERIFIED] |
| Respawn | At the level start, with no life count or penalty beyond replaying seconds. | [VERIFIED] |

The feel is deliberately plain: a readable silhouette and a legible jump, so the game can punish trust in them [INFERRED]. Optional tech — mini-steps for pixel positioning, a frame-perfect "super jump" that skips triggers — is speedrunner depth, not the intended path [REPORTED]. Because there is no double jump or dash, every trap is solvable with a walk and one jump; rule changes alter jump strength, gravity, direction, or friction rather than adding a verb [INFERRED].

---

## 4. Level design and progression

**Count and evolution.** The count grew from 80 in the early-2024 mobile version to about 200 at the Steam launch/demo and nearly 240 on the current Steam page, with mobile updates adding 35–65 levels at a time [VERIFIED/REPORTED]. Use "~240 on Steam, 200+ across platforms."

**Unit of design.** A door holds five short stages on one theme (spikes, coins, movement tricks); clear all five to advance. Each world's final door is a longer master level combining mechanics [VERIFIED].

| World | Theme | Representative mechanics | Label |
|---|---|---|---|
| *Level Devil* | Basics and first betrayals | Pits, spikes, push blocks, coins, control flips, platforms, springs, warps, scale changes | [VERIFIED] |
| *Level Devil-er* | Harder, more aggressive tricks | 16 doors; chasing bullets, sideways bombs, jetpacks that fail, crates, levers, Sokoban-style movement, rhythm, one-way platforms | [VERIFIED/REPORTED] |
| *Level Devil-est* | Multiplicity and glitch logic | Multiple clones at once, enemies, glitch effects, grow/shrink/teleport, "become the door" | [VERIFIED] |

**Duration and gating.** Levels run from seconds to about a minute; master levels run longer. The campaign is a few hours (30–60 minutes on mobile, 2–17 hours on Steam depending on skill) [REPORTED]. Gating is linear: clear five stages, unlock the next door; clear the world, unlock the next. Keys only gate the secret ending [VERIFIED].

**Finale.** Each world ends with a master level. The third adds two bosses (reported as Demon King and Great Demon King) and an escape sequence: walking into the bright outside slows the player to a stop and returns them to the cave unless they hold the keys [REPORTED]. With all ten, a purple door opens the hidden final stage/true ending [REPORTED].

**Secrets as level design.** The ten keys hide in specific levels and often demand counter-intuitive play: jumping into a pit, walking back through the exit, riding a spring the "wrong" way, or deliberately failing [REPORTED]. It is the game's main long-tail idea: teach that the exit is not always the end, then hide content behind that lesson [INFERRED].

---

## 5. Trap taxonomy

The catalogue groups corroborated trap families. Trigger, telegraph, and counter-play are design descriptions; [REPORTED] marks a single-source trap.

### A. Terrain betrayal

| Trap | Trigger | Telegraph | Counter-play | Evidence |
|---|---|---|---|---|
| Pit opens or moves | Reaching a tile, often near the exit; or a timer | None; floor looks solid | Memorize; jump early; keep moving | [VERIFIED] |
| Vanishing, collapsing, or invisible floor | Step, delay, or committed jump | Sometimes a crumble; often none | Cross before it falls; test-hop; memorize | [VERIFIED] |
| Ceiling/floor collapse | Proximity or landing | None, or a brief shake | Move immediately | [REPORTED] |
| Wall rises, seals, or pushes | Approach | None | Jump over, retreat, or use the push | [VERIFIED] |

### B. Spikes, saws, crushers

| Trap | Trigger | Telegraph | Counter-play | Evidence |
|---|---|---|---|---|
| Floor/ceiling/wall spikes | Proximity, jump, or trigger | None; spikes appear where safe | Stop, wait, or jump; remember the tile | [VERIFIED] |
| Moving spikes | Periodic or trigger | Visible once active | Time the gap; bait the movement | [VERIFIED] |
| Buzzsaws | Static, patrol, or spawn near exit | Usually visible; sometimes none | Jump/time; expect one at the door | [VERIFIED] |
| Crushers / closing ceiling | Trigger or timer | Visible gap | Move through before it closes | [REPORTED] |

### C. Exit betrayal

| Trap | Trigger | Telegraph | Counter-play | Evidence |
|---|---|---|---|---|
| Door moves or vanishes | Approach | Visible only after it moves | Chase it; re-read the room | [VERIFIED] |
| Wall seals the exit | Approach | None | Jump the wall or find an alternate; sometimes intentionally unavoidable | [VERIFIED] |
| Fake door / invisible warp | Enter | Looks exactly like the real exit | Memorize; keys reveal the true exit | [REPORTED] |

### D. Rule changes

| Trap | Trigger | Telegraph | Counter-play | Evidence |
|---|---|---|---|---|
| Left/right inversion | Zone or trigger | Subtle or none | Reverse input deliberately | [VERIFIED] |
| Gravity reversal | Trigger or button | Visual flip; character reorients | Relearn "floor" and jump direction | [VERIFIED] |
| Jump strength change / auto-jump | Level theme or trigger | Title hint or visible cue | Re-time jumps; tap rhythm | [REPORTED] |
| Scale up/down | Button or pickup | Visible size change | Recalculate gaps and ceilings | [REPORTED] |
| Rhythm/beat timing | Level theme | Music and visual pulse | Move on the beat | [REPORTED] |

### E. Moving parts, projectiles, bait

| Trap | Trigger | Telegraph | Counter-play | Evidence |
|---|---|---|---|---|
| Spring/trampoline into spikes | Step | Visible spring | Steer mid-air; avoid the launch | [VERIFIED] |
| Push blocks, crates, levers | Player push/interact | Visible | Use as steps, shields, or switches | [VERIFIED] |
| Sideways/falling bombs; chasing bullets | Spawn, timer, or line of sight | Visible | Dodge; stand on duds; break line of sight | [REPORTED] |
| Jetpack that fails | Use | None | Do not rely on it | [REPORTED] |
| Coins as bait | Collect | Visible reward | Avoid, or use the explosion/platform | [VERIFIED] |
| Teleporter to a fatal spot | Enter | Portal is visible | Memorize the destination | [REPORTED] |
| Clones / enemies | Level start | Visible | Control all; dodge or use terrain | [REPORTED] |
| Screen-edge wraparound / glitch effects | Crossing an edge; level theme | Visible seam or corruption | Reposition; memorize real geometry | [REPORTED] |

**Trap grammar.** Four families cover almost everything: **terrain lies**, **hazard lies**, **exit lies**, and **rule lies**. Every trap violates an expectation; every counter-play is memory or re-reading the room [INFERRED].

---

## 6. Deception and surprise design

**The marketing is the first trap.** The Steam subtitle is "NOT A Troll Game"; the copy promises a "nice and relaxing" game with "fair" levels and "NICE buzzsaws" [VERIFIED]. Mobile copy promised "no surprises" and "guaranteed good feelings" [REPORTED]. The joke starts before the first keypress.

**The first attempt is the tutorial.** A level looks ordinary, the player walks toward the door, and the floor opens. On the retry the player anticipates the pit — and a wall rises on the far side. On the third attempt the game anticipates the wall. TouchArcade named this "trapception": the game sets a trap, anticipates your reaction, then traps the reaction [REPORTED].

**Safe-zone betrayal.** The last tiles before the door, the door itself, the post-boss escape corridor, and the "freedom" outside are all bait [REPORTED]. Relief is a resource; the game strikes in the exhale.

**Affordance subversion.** The game attacks the genre's contract one affordance at a time:

| Convention | Subversion |
|---|---|
| Floor is safe | Floor opens, collapses, or moves |
| Door is the goal | Door moves, fakes, or seals |
| Coins are rewards | Coins explode, or become platforms over pits |
| Spikes are static | Spikes sprout, retract, or track |
| Gravity/controls are fixed | Gravity reverses; left/right invert |
| Level title is flavor | Title is a genuine hint ("Flappy") |

[VERIFIED/REPORTED]

**Why it still feels fair.** Fairness is procedural, not generous. Layouts are deterministic; levels are short; retry is instant; the average level is tuned to two or three attempts; hazards are usually visible once triggered; the title often hints at the rule; secrets are optional; and there are no lives [VERIFIED/REPORTED]. Critics call it "sadistic but refined" [REPORTED]. The first attempt is *meant* to be unknowable; the contract is that it costs seconds, not progress [INFERRED].

**The comedy contract.** Surprise plus low cost plus agency equals a joke the player can retell. The game never lectures or punishes with a long walk back, so failure stays shareable [INFERRED].

---

## 7. Difficulty progression and pacing

**Teaching unit.** Each door introduces a mechanic and varies it across five stages; the world's final door combines mechanics in a longer master level [VERIFIED]. The curve is sawtooth: a new idea resets the player to novice, then four stages ramp it back up [INFERRED].

**Escalation levers.** The game combines known traps, shortens reaction windows, adds pursuit, adds misinformation (fake safe zones, fake exits), and adds second-order traps that punish the learned response [VERIFIED/INFERRED]. It rarely escalates through raw execution; the challenge is reading, not reflexes [INFERRED].

**Checkpoints and death.** There are no mid-level checkpoints and no lives [VERIFIED]. A death costs the current level, usually seconds. Average deaths are two to three per level, with later levels and bosses taking more [REPORTED]. The campaign is a few hours; it is designed to be finished, not mastered for 40 hours [VERIFIED/REPORTED].

**Pacing problems.** Novelty decays once the vocabulary is known; some middle levels feel tedious; veterans find the challenge low; mobile ads can interrupt deaths or auto-skip content [REPORTED]. The answer is breadth, secrets, 2P, speedruns, and updates, not depth [INFERRED].

---

## 8. Art style, animation, SFX, music, UI/HUD

**Look.** Flat, chunky, low-resolution pixel art with a limited palette: mustard/orange cave platforms on a dark maroon void, a black stick-figure protagonist with tiny limbs, and small arched tombstone doors [VERIFIED via screenshots]. Reviewers compare it to the Atari 2600; the store page boasts "60+ actual colors" [REPORTED]. The map is an orange landmass on maroon with dotted paths, a red block-letter logo, a skull counter, and editor/2P buttons [VERIFIED via screenshots].

**Animation.** Minimal: a simple run cycle, one jump pose, a quick death/respawn pop. The silhouette carries it; there is no elaborate squash-and-stretch or cutscene direction [INFERRED]. Screen shake and particles are unconfirmed.

**Sound and music.** Brad Erkkila is credited for eight tracks (about 14 minutes) with world and boss themes in an energetic chiptune style [REPORTED]. SFX are short arcade stingers for jump, death, and trap triggers; reviewers call the audio complementary but do not catalogue effects [REPORTED/INFERRED].

**UI/HUD.** Title screen with 1 Player / 2 Player cards; a door-and-dotted-path map; level title cards; pause/settings; speedrun buttons; editor beta; achievements; ten languages [VERIFIED]. In-level HUD is effectively absent: no health, lives, or default timer [VERIFIED/INFERRED].

**Narrative.** There is no dialogue and almost no story text; the humor is environmental and mechanical [VERIFIED/REPORTED].

---

## 9. Why it is fun, addictive, and replayable

**The three-second loop.** Surprise → death → instant retry → mastery. Failure is so cheap that curiosity beats frustration [INFERRED, supported by reviews]. It is the compulsion loop of a gag cartoon: setup, punchline, next setup.

**Trial-and-error comedy.** The player's confidence is the punchline. Deterministic levels make the joke repeatable; short levels let it be retold in a sentence [INFERRED].

**Streamability.** Reaction content is built in. The Poki trailer reportedly drew 3.6M views, with 50M+ more from streamers; Poki shows 3M+ upvotes and 3.7M likes [REPORTED]. These are engagement signals, not sales [INFERRED].

**Speedrun potential.** Full-game and level runs exist; Steam is preferred because the web build lags; runners use the multi-input high jump, mini-steps, and a wall-jump bug to skip triggers [REPORTED]. Speedrun buttons and a secret level were added post-launch [REPORTED].

**Replayability.** Ten keys and a true ending, local 2P, Infinite Mode, a level editor (Steam), achievements, and updates [VERIFIED/REPORTED]. The campaign is finite, but the game keeps adding reasons to return.

**Price and scope.** $6.99, ~100 MB, solo-developed, ~240 levels [VERIFIED]. The content-to-price ratio is the pitch: cheap enough to impulse-buy, long enough to justify the joke.

**The caveat.** Once the traps are memorized, the surprise is gone. Secrets, 2P, speedrunning, and the editor mitigate the reveal but do not cure it [REPORTED/INFERRED].

---

## 10. Essential vs optional features

| Feature | Classification | Reason |
|---|---|---|
| One-screen levels with a fixed exit | Essential | The joke needs a readable, bounded stage |
| Run left/right + single jump | Essential | Constraint makes traps legible |
| Instant death + instant retry | Essential | Failure must cost seconds, not progress |
| Deterministic trap layouts | Essential | Fairness and mastery need repeatability |
| Escalating trap vocabulary | Essential | Novelty is the content |
| Five-level themed doors + world map | Essential | Gives shape to a bag of gags |
| Short levels, no lives, no mid-level checkpoints | Essential | Keeps the loop cheap and the pace high |
| Minimalist, high-contrast art | Essential | Readability is a gameplay requirement |
| Deception and second-order traps | Essential | The differentiator |
| Low price / small download | Essential | Matches the scope and impulse-buy model |
| Local 2P race mode | Optional | Strong value, not required for the loop |
| Secret keys + true ending | Optional | Long-tail exploration |
| Boss/master levels | Optional | Payoff and variety |
| Speedrun mode, editor, achievements, cloud, localization | Optional | Extends life and reach |
| Mobile ads / ad-removal IAP | Optional (avoid) | Monetization can break the retry rhythm |

---

## 11. What not to copy (IP risk)

**Do not reuse the brand.** "Level Devil," the "NOT A Troll Game" subtitle, the red logo, and the store copy's jokes are identifying marks [VERIFIED]. A different title and comedic voice are mandatory.

**Do not reuse the character or art direction.** The black stick figure, arched tombstone doors, mustard/maroon palette, and orange-landmass map are expressive choices, not genre requirements [VERIFIED via screenshots]. A new silhouette, door metaphor, palette, and map geometry are needed.

**Do not reuse level expression.** Exact level names, themes, sequences, trap placements, boss designs, key locations, and the dotted-path door map are protected expression even if the mechanics are not [INFERRED, legal-adjacent]. Build new rooms and progression.

**Do not reuse audio or code.** The Brad Erkkila soundtrack, SFX, Stencyl/Defold project, and extracted assets are off-limits [VERIFIED/REPORTED].

**What is safe to learn from.** Genre tropes — falling floors, spikes, reverse controls, fake exits, instant retry, short one-screen levels — are not protectable. The *grammar* (expectation → betrayal → cheap retry → mastery) can inform an original game if the *expression* is new [INFERRED].

---

## 12. Gaps / could not verify

- **Frame data and coyote time.** No published jump height, run speed, gravity, air-control acceleration, coyote time, or jump-buffering values; guides are qualitative. Do not state numbers as fact.
- **Sales, revenue, unique players.** Not public. Steam reviews (1,365), Poki likes (3.7M), upvotes (3M+), and views (3.6M / 50M+) are engagement metrics, not sales or users.
- **Exact level count.** Varies by platform and patch: 80 early mobile, ~200 at Steam launch, ~240 current Steam, plus mobile updates. Use ranges.
- **Presentation details.** Screen shake, particles, exact death animation, and the full SFX catalogue are not confirmed in text; only inferred.
- **Checkpoints and Mac.** No evidence of mid-level checkpoints, assumed none; the press kit mentioned Windows/Mac while the Steam API reports Windows only.
- **Community sources.** NamuWiki and Speedrun.com are player-maintained; boss names, key locations, and patch dates are medium/low confidence.
- **Blocked pages.** GameSpot returned 403; the Notion press kit returned an empty shell; Speedrun.com returned 403. Those claims rely on search snippets and are marked accordingly.
- **Review quotes.** Only quotes visible in fetched pages or the Steam page are used; none were reconstructed.
