# Not As Advertised — Technical Challenges

**Phase 6D.** Eighteen problems that break the build. Each block: symptom, root cause, solution, test, fallback. Numbers come from docs 03 and 04.

---

## 1. Fixed 60 Hz simulation with render interpolation

**Symptom.** Jump height changes on a 144 Hz monitor; traps fire late after a stall.

**Root cause.** Gameplay reads delta, or the accumulator runs unbounded after a tab stall.

**Solution.** Simulate at 1/60 s, cap at five steps, drop the backlog, sample input once per tick, and interpolate rendering. Pause and blur stop the accumulator.

**Test.** The same jump peaks at 42 px on 30, 60, and 144 Hz; a 250 ms stall causes no teleport or extra death; the same input log hashes identically at tick 600.

**Fallback.** Cap three steps and clamp delta to 50 ms. If stutter remains, lock rendering to 60 Hz rather than vary physics.

---

## 2. AABB tunnelling at high fall speed

**Symptom.** Mara falls through a 16 px floor at terminal velocity.

**Root cause.** Terminal fall is 430 px/s, or 7.2 px per tick; one vertical sweep can skip a thin floor.

**Solution.** Move X, resolve, move Y in `ceil(abs(dy) / 4)` substeps. Keep the 12×22 box and 16 px grid; no slopes.

**Test.** One hundred drops from the top of a room onto a one-tile floor: zero tunnels. A 1 px gap does not snap sideways; a 3 px lip clears without teleport.

**Fallback.** Use a swept AABB against the tile row, or cap fall at 360 px/s. Do not ship a known tunnel.

---

## 3. One-way platforms, ledge snag, and corner correction

**Symptom.** Mara lands on a platform from below, snags on a ledge, or falls through one she was standing on.

**Root cause.** Collision ignores previous position and direction; corner correction shoves her into the next tile.

**Solution.** One-way tiles collide only when `vy >= 0` and the previous bottom was at or above the tile top plus 1 px. No drop-through in the MVP. Nudge a rising jump within 3 px of a ceiling corner.

**Test.** A scripted jump passes up through a one-way platform, lands, and walks off. A 3 px lip clears; 100 runs never leave Mara inside a tile.

**Fallback.** Remove one-way platforms from rooms 1–3 and use solids; disable corner correction if it moves Mara through a wall.

---

## 4. Moving-platform carry and relative velocity

**Symptom.** Mara drifts on a moving platform, loses its speed on jump, or jitters.

**Root cause.** The platform moves after the player is resolved, or is parented without a carry order.

**Solution.** Move platforms first, resolve as solids, carry the player by their per-tick delta. Add 50% of horizontal platform velocity on jump. Never snap unless already overlapping.

**Test.** Stand on horizontal and vertical platforms for ten seconds with no drift. Jump from a moving platform and land on the expected tile; the replay stays identical.

**Fallback.** Parent Mara while grounded with an explicit release on jump. If jitter remains, make the platform static in the MVP.

---

## 5. Brochure swap mid-air

**Symptom.** Mara clips into a print solid, the floor changes underfoot, or a double-tap queues two swaps.

**Root cause.** Collision swaps after the visual transition, or the queue is unbounded.

**Solution.** Four states: REAL, PRINT, RAISE, LOWER. Transitions take 100 ms; collision commits at the start; queue one request. Refuse a swap into a print solid with a two-frame bounce and no meter cost. Crossfade six frames.

**Test.** Swap over a vanishing print bridge: she falls with current velocity, no snap. Swap inside a print wall: refused. Double-tap: one toggle. One hundred swaps produce no invalid state.

**Fallback.** Extend to 150 ms, or force REAL on an invalid swap. Never eject or crush the player to resolve an overlap.

---

## 6. Two-layer level authoring complexity

**Symptom.** A room takes 90 minutes, the validator rejects layer pairs, and print becomes a second level.

**Root cause.** The team authors two geometries instead of one geometry with two property sets.

**Solution.** Design reality first: spawn, exit, route, hazards. Derive print as the advert. Every print-only solid needs a real counterpart or `lie` flag; cap two per room; target 45 minutes after room 4.

**Test.** Eight rooms take under 45 minutes each after room 4. Fewer than 20% of validator runs fail on layer pairs; a stranger explains each lie in one sentence.

**Fallback.** Merge rooms 7–8 and ship seven. If authoring still runs long, cut v1.0 to 45 rooms and three zones.

---

## 7. Determinism and golden-replay hashes

**Symptom.** A replay diverges, a trap fires on a different tick, and a bug cannot be reproduced.

**Root cause.** Float drift, input ordering, hidden RNG, `Date.now`, or a variable step.

**Solution.** Integer tick; fixed order: intent → acceleration → gravity → platforms → X → Y → one-way → triggers → hazard → exit. No `Math.random` or `Date.now` in sim. Seed only the daily audit; hash every 60 ticks.

**Test.** Twenty recorded runs replay with identical hashes at every checkpoint on the same build. Two runs with the same inputs are byte-identical at tick 600.

**Fallback.** Quantise positions to 1/16 px or use fixed-point. If divergence remains, support replays only on the same browser build.

---

## 8. Death-to-control under 400 ms

**Symptom.** Retry feels slow on Safari or a low-end laptop; the card still fades when the player wants to move.

**Root cause.** Multiple waits, a blocking card, or a reflow on respawn.

**Solution.** Detection at tick 0; 4-frame hit-stop (67 ms); 6-frame shredder (100 ms); respawn 300 ms; control 350 ms. Card fades 120 ms and never blocks input. No camera cut.

**Test.** Twenty deaths each in Chrome, Firefox, and Safari; p95 death-to-control under 400 ms; no jump pressed during the card is lost.

**Fallback.** Remove the card fade, respawn at 250 ms, skip shake. Never go below 250 ms; the player must register the cause.

---

## 9. Audio unlock, latency, and pooled SFX on mobile Safari

**Symptom.** No sound on iPhone until a second tap; SFX arrive late; the eighth death sound is silent.

**Root cause.** A suspended `AudioContext`, decode latency, and unbounded voices.

**Solution.** Unlock on first pointer or key. One OGG audio sprite, 24 clips, 8 voices; steal oldest but reserve a P0 voice. Crossfade music 400 ms; duck −6 dB for 300 ms on death.

**Test.** First tap on iOS Safari produces sound; eight simultaneous SFX play without dropping the death sound; backgrounding and returning leaves no stuck loop.

**Fallback.** Use HTMLAudio for music and mute SFX, with a visible sound prompt. The game must remain playable silent.

---

## 10. Pixel-perfect integer scaling on odd DPI and ultrawide

**Symptom.** Pixels blur, the room is cropped, or the letterbox is uneven at 125% scaling.

**Root cause.** Fractional scale, CSS scaling, or a resize handler firing mid-layout.

**Solution.** Render at 480×270. Scale by the largest integer (2×–4×) that fits, centre, letterbox to 16:9. Snap sprites; keep physics subpixel. Debounce resize 100 ms; nearest-neighbour sampling.

**Test.** 1366×768, 1920×1080, 2560×1080 ultrawide, and 125%/150% DPI show the full 30×17 room with no blur or crop; a 1 px line stays 1 px.

**Fallback.** Fix the CSS scale at 2× with a 1 px border and accept larger bars. Never use a fractional scale.

---

## 11. Touch controls versus precision platforming

**Symptom.** Missed jumps, a thumb covers the hazard, or the brochure fires while jumping.

**Root cause.** Small targets, no padding, controls over the playfield.

**Solution.** Fixed bottom controls: left, right, jump, brochure. 32 px targets with 8 px padding, no hidden gestures, room kept clear. Test on a real phone.

**Test.** Five phone users finish level 1; at least four do so without a control complaint; no accidental pause or brochure toggle in ten minutes.

**Fallback.** Cut touch entirely, the second cut in `docs/05-mvp-scope.md`; ship keyboard and gamepad, move touch to v1.0.

---

## 12. Save corruption and versioning

**Symptom.** Progress disappears, an old save crashes boot, or a full quota fails silently.

**Root cause.** One key, no schema, no backup, migrations after ship.

**Solution.** `naa.save.v1` and `naa.settings.v1`; write backup first, then primary. Parse with Zod; run pure migrations in order. On failure, try backup, then start fresh with a visible “We restored your stay from the lobby” notice. No mid-level state.

**Test.** Truncated JSON, a future version, a v1 fixture, and a quota-exceeded write all boot without a crash; the fallback notice appears.

**Fallback.** Start fresh with a notice and load unknown future versions read-only. Never brick the title screen.

---

## 13. Bundle size and first load

**Symptom.** The web demo takes six seconds to show a title, or the build passes 5 MB.

**Root cause.** Full Phaser, all zones upfront, uncompressed audio.

**Solution.** Custom Phaser build 200–230 KB gzip; initial payload under 450 KB; lazy zones and music; OGG; one 2048 atlas per zone; code-split menus. Full game under 5 MB.

**Test.** Gzip measurement in CI; first playable under 3 s on 10 Mbps; full download under 5 MB; Lighthouse checked on the demo.

**Fallback.** Drop to the vanilla Canvas renderer, or cut unused Phaser plugins and lazy-load every zone.

---

## 14. Validator false positives and unreachable-exit detection

**Symptom.** A good room is rejected, or a bad room ships with an unreachable exit.

**Root cause.** The search is coarse, ignores print platforms or meter budget, or treats decor as solid.

**Solution.** BFS over standable tiles, print platforms within meter budget. Exit real-only. Run good and bad fixtures. Manual override only with a review note.

**Test.** Twenty known-good and twenty known-bad fixtures produce the expected result; all eight rooms pass; one hundred runs find no softlock or unreachable exit.

**Fallback.** Manual override plus a runtime “Check Out” restart. Never disable the validator to make a room pass.

---

## 15. 60 fps on a 2019 laptop and mid-range Android, including a 100-death soak

**Symptom.** Frame spikes on death, particles accumulate, and the heap grows over a session.

**Root cause.** Too many draw calls, per-death allocations, unbounded particles or voices.

**Solution.** Render static tiles into a RenderTexture; draw calls under 40. Pool entities, projectiles, particles. Cap 64 live particles, 24 per burst, 8 SFX voices. Sim ≤2 ms, render ≤6 ms.

**Test.** Three minutes and 100 deaths on the target laptop and Android phone; no frame over 20 ms; 60 fps; heap under 80 MB after 30 minutes.

**Fallback.** Cut particles, shake, and ambience; lower the entity cap; disable the print crossfade on low-end devices. If Android still fails, ship desktop-first.

---

## 16. Gamepad mapping variance across browsers and OS

**Symptom.** Face buttons are swapped, the stick drifts, or reconnecting a controller does nothing.

**Root cause.** The Gamepad API exposes different mappings and axes per browser and OS.

**Solution.** Use standard mapping; 0.25 deadzone; analog past 0.4 is digital; hot-swap on connect/disconnect; show last-used glyphs.

**Test.** Xbox, DualShock, and Switch Pro each finish level 1 in Chrome and Firefox; reconnect works; no drift at rest.

**Fallback.** Ship keyboard-only, the third cut in doc 05; gamepad moves to v1.0.

---

## 17. Tab blur, pause, visibility change, and timer drift

**Symptom.** The player alt-tabs for 30 seconds and returns dead, or the meter has drained.

**Root cause.** `requestAnimationFrame` pauses while wall-clock time advances, or gameplay uses `setTimeout`.

**Solution.** Pause after 100 ms of blur or `visibilitychange`. Clear the accumulator and last timestamp on return. Freeze meter, traps, audio. No timers outside the fixed tick.

**Test.** Alt-tab for 30 seconds; no death, no meter change, no trap advance; resume is immediate. Repeat with the browser minimized.

**Fallback.** Auto-pause on blur with a three-second resume countdown. Never lose a run to the operating system.

---

## 18. Colourblind readability of two layers

**Symptom.** A player cannot tell print from real, or cannot see a hazard that is red on a warm background.

**Root cause.** Layers differ only by hue; hazards rely on colour alone.

**Solution.** Print has a paper edge and no contact shadow; real has weight, dust, shadow. Hazards keep the same shape; only visibility or active state changes. Add pattern to every hazard; offer high contrast.

**Test.** Deuteranopia and protanopia simulations at 1× still distinguish the layers and every hazard. Five users identify the safe layer and hazard without colour cues.

**Fallback.** Add text labels and a high-contrast palette. Never ship a colour-only tell.

---

## Triage

| # | Challenge | Likely? | Cost if ignored | Fix by |
|---|---|---|---|---|
| 1 | Fixed step + interpolation | High | Different feel per monitor; broken replays | M0 |
| 2 | AABB tunnelling | High | Random deaths; speedrun exploit | M1 |
| 3 | One-way / corner correction | Medium | Snags and unfair deaths | M1 |
| 4 | Moving-platform carry | Medium | Drift and lost jumps | M2 |
| 5 | Mid-air brochure swap | High | Clipping; the core verb breaks | M2 |
| 6 | Two-layer authoring | High | 90 rooms becomes 180 passes | M3 |
| 7 | Determinism / replay hashes | High | Unreproducible bugs; no regression net | M1 |
| 8 | Death-to-control <400 ms | High | The retry loop feels punitive | M2 |
| 9 | Mobile audio unlock | Medium | Silent demo on iPhone | M5 |
| 10 | Integer scaling / DPI | Medium | Blurry pixels; cropped rooms | M2 |
| 11 | Touch precision | High | Phone demo unplayable | M7 |
| 12 | Save corruption | Medium | Lost progress; boot crash | M7 |
| 13 | Bundle / first load | Medium | Slow demo; misses 5 MB promise | M4 |
| 14 | Validator false positives | Medium | Bad rooms ship or good rooms blocked | M3 |
| 15 | 60 fps / 100-death soak | High | Stutter at the moment of comedy | M7 |
| 16 | Gamepad variance | Medium | Controller demo fails | M7 |
| 17 | Tab blur / timer drift | Low | Death after alt-tab | M1 |
| 18 | Colourblind layers | Medium | A room becomes unreadable | M6 |

**Rule.** Fix High first. A Medium may ship only with a documented fallback; a Low may wait for v1.0.
