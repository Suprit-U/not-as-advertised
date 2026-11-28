# Release Checklist — M8 Release Candidate

**Status:** release-candidate gate for the eight-room MVP.

**Rule:** a gate is binary. Do not ship because a check is “probably fine”; record the evidence and pass it, or keep the build in RC.

**Current evidence:** 28 November 2026, commit `build: M8 balance and release candidate`. The web artifact is validated; the Tauri scaffold is present but native packaging is not validated on this machine.

---

## 1. Commands and test gates

| Gate | Command | Pass condition | Current evidence | Status |
|---|---|---|---|---|
| Types | `npm run typecheck` | Zero errors | Clean | PASS |
| Unit | `npm test` | All files, all tests | 14 files, 116 tests | PASS |
| Browser | `npm run test:e2e` | All tests, zero console/page errors | 6 tests, 1.1 min | PASS |
| Production build | `npm run build` | Build exits 0 | 140 modules | PASS |
| Soak | included in `test:e2e` | 100 deaths, death-to-control ≤400 ms | 42.5 s soak test | PASS |

**Re-run rule.** Run all four commands on the exact commit that is tagged or uploaded. Do not ship a tree that has only been typechecked.

- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run test:e2e`
- [ ] `npm run build`
- [ ] Confirm the built `dist/` was produced by the same commit.

---

## 2. Bundle budget

**Gate:** total JavaScript gzip **< 400 kB**. The M8 build is **368.06 kB gzip**.

| Artifact | Minified | Gzip |
|---|---:|---:|
| `phaser` vendor | 1,194.29 kB | 318.37 kB |
| `zod` vendor | 95.69 kB | 26.93 kB |
| app `index` | 84.29 kB | 22.41 kB |
| runtime | 0.59 kB | 0.35 kB |
| **JS total** | **1,374.86 kB** | **368.06 kB** |
| CSS | 1.22 kB | 0.55 kB |
| HTML | 0.65 kB | 0.35 kB |

- [ ] Total JS gzip is under 400 kB.
- [ ] The Phaser chunk has not grown beyond the intentional vendor split.
- [ ] First-party app JS has not grown by more than roughly 80 kB gzip without review.
- [ ] No source map, test fixture, or DEV-only debug helper is in the production bundle.
- [ ] Web build total (JS + CSS + HTML + assets) is under the 5 MB web ceiling.

---

## 3. Fonts, audio, and dependency licences

**Gate:** every shipped font, sound, image, and dependency has a recorded licence that permits commercial distribution.

- [ ] UI uses the system monospace stack; no unlicensed font file is bundled.
- [ ] If a custom font is added later, its web/desktop embedding licence is recorded in `docs/09-assets.md`.
- [ ] All current audio is synthesized at runtime by `AudioEngine`; no sample, loop, or recording is shipped.
- [ ] If composed music or samples replace synthesis, the composer/performer grant and the master-use terms are recorded.
- [ ] Placeholder/procedural art is original or licensed; no *Level Devil* asset, palette, character, or code is present.
- [ ] Dependency licences are compatible with distribution: Phaser (MIT), zod (MIT), Vite, TypeScript, Vitest, and Playwright.
- [ ] `package-lock.json` is committed and `npm audit` has no unresolved critical/high issue.
- [ ] The trademark/name check for *Not As Advertised* is complete before paid release.

---

## 4. Accessibility and input

**Gate:** the game is playable without colour, without motion, and without a mouse.

- [ ] Colourblind palette is available and hazards do not rely on colour alone (spike shapes and cross-hatching remain).
- [ ] Reduced-motion setting disables shake, flashes, and non-essential VFX.
- [ ] Shake slider reaches zero and the zero setting is honoured.
- [ ] Text meets readable contrast on the ink/paper palettes at 480×270 and at integer-scaled sizes.
- [ ] Every menu is reachable by keyboard, gamepad, and pointer.
- [ ] Pause is available at any time during play; blur and tab-hide pause the simulation.
- [ ] Touch targets are at least 44 px and the overlay does not block menu pointer targets.
- [ ] The game does not require audio: all critical state is visible in the HUD and cards.
- [ ] A one-handed / no-jump-mashing path through the first room is possible.
- [ ] Physical gamepad QA is recorded before release (currently open).

---

## 5. Save corruption and fallback

**Gate:** corrupt or unavailable storage never blocks play and never throws.

- [ ] Primary key `naa.save.v1` is schema-validated before use.
- [ ] Corrupt JSON falls back to `naa.save.v1.bak`.
- [ ] Corrupt primary and backup fall back to an empty save and the title screen.
- [ ] Wrong version, negative times, bad grades, and unknown rooms are rejected without a crash.
- [ ] Quota/write failure returns cleanly; the session continues without saving.
- [ ] Continue appears only when real progress exists.
- [ ] Settings key `naa.settings.v1` has the same corrupt-value fallback.
- [ ] Manual test: write invalid JSON into both save keys, reload, and confirm a playable title screen.
- [ ] Manual test: complete room 1, reload, and confirm Continue resumes the correct room.
- [ ] The save remains local-only; no personal data leaves the device.

---

## 6. Tauri configuration

**Gate:** the desktop scaffold is internally consistent and can be packaged on a Rust-enabled machine.

- [ ] `src-tauri/tauri.conf.json` identifier is `com.naa.game`.
- [ ] Product name is *Not As Advertised*; window default is 960×540 with a 480×270 minimum.
- [ ] `frontendDist` points at `../dist` and `beforeBuildCommand` is `npm run build`.
- [ ] `beforeDevCommand` is `npm run dev`.
- [ ] Capabilities contain only `core:default` unless a feature needs more.
- [ ] `Cargo.toml`, `build.rs`, and `src/main.rs` match Tauri 2.
- [ ] App icons and platform bundle metadata exist before packaging.
- [ ] `npm run tauri:build` succeeds on a machine with Rust/cargo and the platform toolchain.
- [ ] A packaged build launches, saves, and reloads on Windows.
- [ ] If native packaging cannot be validated, ship the web build only and say so.

---

## 7. P0 bug gate

**P0 definition:** crash, softlock, lost save, unplayable room, or a trap that cannot be escaped.

- [ ] No known P0 bugs.
- [ ] No known P1 bugs that block the eight-room campaign.
- [ ] The 100-death soak has zero console errors.
- [ ] All eight rooms can be completed from a fresh save.
- [ ] The final review card appears after room 8 and shows eight results.
- [ ] Death, respawn, pause, and room restart never leave the player outside geometry.
- [ ] No room can be completed without the intended exit.
- [ ] Known non-P0 limits are listed in `docs/13-build-log.md`.

---

## 8. Playtest thresholds

These are the M8 gates from `docs/08-milestone-roadmap.md` and `docs/12-final-recommendation.md`. They are design targets until measured with five fresh testers.

| Metric | Pass threshold | Current evidence |
|---|---|---|
| Three-room slice completion | ≥3/5 finish within five attempts | Not yet measured externally |
| Brochure rule | ≥3/5 explain it unaided | Not yet measured externally |
| Eight-room desire | ≥4/5 want ten more rooms | Not yet measured externally |
| Median deaths, rooms 1–2 | 2–4 | Not yet measured externally |
| Median deaths, full MVP | ≤6 | Not yet measured externally |
| Death-to-control | <400 ms | Passed in the 100-death soak |
| Frame rate | 60 fps on target laptop and mid-range Android | Laptop/headless only |
| Softlocks | Zero in 100 runs | 100-death soak passed; full traversal still manual |
| Web build size | <5 MB | 368.06 kB JS gzip |

- [ ] Five fresh testers recruited and sessions recorded.
- [ ] Completion, explanation, desire, deaths, and unfair-death notes entered in a results table.
- [ ] Any “unfair death” is reviewed against the room's telegraphing.
- [ ] Thresholds are measured, not inferred from the developer's own play.

---

## 9. Kill criteria

Stop or cut scope when a gate fails; do not tune difficulty upward to hide a content problem.

| Gate | Kill / cut action |
|---|---|
| **M4 slice** | Under 3/5 finish or explain the brochure: stop content, redesign rooms 1–3. Two more weeks without a fix: free three-room demo, no paid MVP. |
| **M6 content** | Over 45 minutes per room or over 20% validator failures: cut v1.0 to 45 rooms / three zones at $5. |
| **M7 ship** | Web under 50 fps on Android or Tauri cannot save: ship web-only. Both fail: free browser demo. |
| **M8 RC** | Under 4/5 want ten more rooms, or median deaths over 6: delay two weeks, then free demo. |
| **v1.0** | Under 1.0 room/day after two zones: ship 45 rooms, not 90. |

- [ ] The relevant gate has been measured before the decision.
- [ ] A failed gate triggers the written cut, not an unrecorded scope increase.
- [ ] The project stops when the comedy or retry loop fails, not when the art is unfinished.

---

## 10. Ship record

| Field | Value |
|---|---|
| Version | `0.1.0` |
| Commit | M8 commit hash recorded after `git commit` |
| Build artifact | `dist/` |
| Validated platform | Web, Chromium |
| Native package | Not validated (no cargo/icons on this machine) |
| Test totals | 14 unit files / 116 tests; 6 e2e tests |
| JS gzip | 368.06 kB |
| Known P0 | None |
| Sign-off | Release candidate; external playtest and native packaging remain open |
