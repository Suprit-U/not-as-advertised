# not-as-advertised

![Not As Advertised — hero banner](docs/assets/hero-banner.svg)

A fun little trial build I put together just for fun: a single-screen puzzle-platformer about a five-star resort that quietly edits itself to match its brochure. It started as an experiment in "can I make a room lie to the player?" and grew into eight rooms, six traps, and a very tired travel critic.

## What it is

You play **Mara Quill**, a deadpan travel critic reviewing the **Vista Meridian**. The brochure promises an infinity pool, complimentary breakfast, and a room with a view. The reality is spikes, vanishing floors, and doors that move when you look away.

The hook is one button: **raise the brochure** and the advertised version of the room appears — print-only platforms become solid, hazards hide behind clean paper, and the geometry rearranges. Lower it and the real room snaps back. The exit is always real. A three-star "benefit of the doubt" meter limits how long you can keep believing the advert.

![Trap anatomy — fake floors, one-way ledges and print-only platforms](docs/assets/trap-anatomy.svg)

## Features

![Feature strip — eight rooms, one button, six trap families, 60 Hz sim, three input methods](docs/assets/feature-strip.svg)

- **Eight hand-built rooms** across one continuous resort: Welcome Amenities, Poolside, Infinity Pool, Room with a View, Complimentary Breakfast, The Fine Print, Do Not Disturb, and The Renovation.
- **One-button brochure mechanic** that swaps between the advert layer and the real layer, with a draining three-star meter as the clock.
- **Six trap families** built from nine deterministic primitives: fake floors, one-way ledges, moving doors, reprint swaps, and more.
- **Tight platforming feel** — fixed 60 Hz simulation, AABB collision, coyote time, jump buffering, and variable jump height.
- **Full game flow** — title, intro cards, play, death and respawn, room complete, and a final review screen with grades.
- **Plays anywhere** — keyboard, gamepad, and an on-screen touch overlay, with reduced-motion, colourblind, and screen-shake options.
- **Asset-free audio** — synthesized WebAudio SFX and six zone beds, no downloads required.
- **Saves locally** — a versioned save with best runs, continue, and a corrupt-file fallback.

## Screenshots

Real 960×540 captures from the running build.

| Title | The real room | Brochure raised |
|---|---|---|
| ![Title screen](docs/assets/screenshot-title.png) | ![Infinity Pool, real layer](docs/assets/screenshot-room.png) | ![Infinity Pool, print layer](docs/assets/screenshot-gameplay.png) |

## Run it

Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Then open <http://localhost:5173>.

Other useful commands:

```bash
npm test          # unit tests (Vitest)
npm run test:e2e  # browser tests (Playwright)
npm run build     # typecheck + production build
npm run tauri:dev # desktop shell (needs Rust + Tauri)
```

## Controls

| Action | Keyboard | Gamepad |
|---|---|---|
| Move | `A` / `D` or `←` / `→` | D-pad / left stick |
| Jump | `Space`, `W`, or `↑` | A |
| Raise / lower brochure | `X` or `Shift` | Y |
| Pause | `Esc` or `P` | Start |
| Restart room | `R` | Back |
| Confirm / select | `Enter` | A |

Touch controls appear automatically on touch devices.

## Credits

- **Design, code, and build** — Suprit U.
- **Engine** — [Phaser 3](https://phaser.io/), [Vite](https://vite.dev/), [TypeScript](https://www.typescriptlang.org/), [Zod](https://zod.dev/).
- **Desktop shell** — [Tauri 2](https://tauri.app/).
- **Design inspiration** — the trap grammar of *Level Devil* (Unept, 2025). This is an original work: no *Level Devil* characters, palettes, layouts, audio, or code are used.
- **Art and audio** — placeholder art drawn in code, with synthesized WebAudio. No third-party assets.

The deeper design work — research, GDD, roadmap, technical architecture, and build log — lives in [`docs/`](docs/). Start with [`docs/06-gdd.md`](docs/06-gdd.md) for the design rules or [`docs/13-build-log.md`](docs/13-build-log.md) for how it was built.
