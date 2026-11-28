# Project State

**Updated:** 28 November 2026

## Current status

The eight-room MVP campaign, menus, audio, VFX, save/Continue slice, touch controls, Tauri 2 scaffold, and bundle split are implemented. BUILD-7B is verified and ready to commit.

Latest committed work: `97c1f1a build: M7 audio vfx and save`; BUILD-7B adds touch, Tauri, and performance work on top.

## Completed

- **Campaign:** Welcome Amenities → Poolside → Infinity Pool → Room with a View → Complimentary Breakfast → The Fine Print → Do Not Disturb → The Renovation, with title, intro, play, death, complete, review, and pause flow.
- **Simulation:** fixed 60 Hz step, AABB movement, coyote/buffer jumps, one-way platforms, traps, brochure layers, meter, reprint, and deterministic respawn.
- **Presentation:** Phaser canvas shell, print-palette rendering, HUD, menus, settings, and review cards.
- **Audio:** asset-free WebAudio P0 SFX and six zone beds — Arrival 92 BPM, Pool 104, Buffet 120, Spa 70, Penthouse 96, Roof 110. First-input unlock, master/music/SFX/UI buses, mute, and death/reprint ducking.
- **VFX:** death flash, ≤2 px camera shake, squash/stretch, page flutter, and ≤64 particles. Reduced motion, shake amount, and colourblind shape tells are respected.
- **Save:** Zod-validated `naa.save.v1` with `naa.save.v1.bak`; shape is `{ version, unlockedRoom, grades, settingsRevision }`. Corrupt primary falls back to backup, then empty. Continue is gated by real progress; completed runs record time, deaths, grade, and next room.
- **Touch controls:** DOM overlay with LEFT, RIGHT, JUMP, BROCHURE, and PAUSE. Only mounts on touch-primary devices, uses 44 px targets in translucent bottom corners, and dispatches virtual actions through `ActionMap`.
- **Desktop scaffold:** Tauri 2 config, Cargo manifest, build script, entry point, and `core:default` capability. `tauri:dev` and `tauri:build` scripts are wired but native packaging is unvalidated because cargo is absent.
- **Performance:** Phaser and Zod are separate vendor chunks, the >500 kB warning is gone, and a DEV-only FPS overlay reads Phaser's own loop.

## Architectural decisions

- The simulation is framework-free and advanced by `GameFlow`; Phaser scenes render and translate input only.
- `ActionMap` is the single input path for keyboard, gamepad, debug input, and now virtual touch input. Touch events are DOM `naa:touch` events handled by `GameScene` and applied with `ActionMap.setVirtual`.
- One `AudioEngine` singleton is created before Phaser and shared by all scenes. Audio is synthesized; no external sound files.
- Save and settings are separate keys. The save stores campaign progress; settings remain under `naa.settings.v1`.
- The save is defensive: schema mismatch, corrupt JSON, missing storage, and quota failures never throw.
- VFX is deterministic and capped so presentation cannot grow unbounded or bypass accessibility settings.

## Verification

`npm run typecheck`, `npm test` (13 files, 113 tests), `npm run test:e2e` (5 tests), and `npm run build` all pass. The build produces 368.94 kB gzip JS across app, Zod, and Phaser chunks with no >500 kB warning. Touch is covered by a 390×844 `hasTouch`/`isMobile` Playwright test that holds RIGHT via CDP touch events.

## Immediate next steps

1. Validate `tauri dev` and `tauri build` on a host with Rust/cargo, then add app icons and platform bundle metadata.
2. Run physical gamepad QA and a real touch-device pass for multi-touch, pointercancel, and menu non-blocking behavior.
3. Replace synthesized audio and temporary art once packaging and interaction QA are stable.
4. Harden the release candidate for BUILD-8 / M8.

## Known limits

- Tauri packaging is unvalidated here; cargo is not installed and no app icons exist.
- Physical gamepad hardware QA and real touch-device QA remain open.
- Settings have no backup or cloud sync.
- No migration from earlier draft save shapes.
- E2E is Chromium-only and uses the DEV warp helper.
- The Phaser vendor chunk is intentionally large (318.37 kB gzip); total JS is 368.94 kB gzip.
- Final audio and art replacement remain open.
