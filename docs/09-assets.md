# Not As Advertised — Asset List

**Phase 6C.** The production inventory for the eight-room MVP in `docs/05-mvp-scope.md` and the design rules in `docs/06-gdd.md`. It keeps the 480×270 screen, eight-hex palette, 26-frame Mara, six P0 SFX, three loops, and 43-dev-day plan in `docs/07-feature-breakdown.md`. No new mechanics.

---

## 1. Asset policy

**Placeholders first.** Grey boxes, one-frame Mara, block colours, and synth SFX carry M0–M4. No final asset is allowed to block a playable build. A missing asset becomes a magenta box and a logged placeholder, never a cancelled task.

**Justify the screen.** Every asset must read at 480×270 and at 1× scale. If a prop does not help the player read the lie, the exit, or the joke, cut it. Decoration that hides a tell is a bug.

**Colour limit.** One sprite uses at most 16 colours, drawn from the eight-role palette in §15 of the GDD plus tints. No gradients, bloom, or soft shadows. Print and real share geometry; they do not get separate art.

**No asset adds a mechanic.** Art, audio, and UI follow the simulation. A new animation cannot grant a move, a new sound cannot warn of a hazard the room does not have, and a card cannot introduce a rule.

**Priority.** P0 ships in the MVP. P1 is v1.0. P2 is post-launch or never. The P0 asset count is **45 distinct files/sheets**, not frames; frames are listed separately.

---

## 2. Art inventory

| Category | Item | Count | Size (px) | Frames | Format | P | Make/Buy | Hours |
|---|---|---:|---|---:|---|---|---|---:|
| Mara | Core sheet: idle 2, walk 4, jump 1, fall 1, raise/lower 2, death 2, publish/stamp 2 | 1 | 16×24 | 14 | PNG | P0 | Make | 18 |
| Mara | Situational sheet: blink, skid, look-up, shrug, card-read, stamp, etc. | 1 | 16×24 | 12 | PNG | P0 | Make | 8 |
| NPC | Manager: float, stamp, reprint, phase change | 1 | 32×32 | 6 | PNG | P1 | Make | 8 |
| NPC | Concierge: idle, bow, lunge, recover | 1 | 16×24 | 4 | PNG | P1 | Make | 6 |
| Traps | Photo Floor, Infinity Pool, Five-Star Door, Breakfast, Fine Print, Unphotographed props | 6 | 16–48 | 2–4 each | PNG | P0 | Make | 12 |
| Exits | Real exit, gold fake door, service door, print-door photo | 4 | 16×24 | 2–4 each | PNG | P0 | Make | 6 |
| Tiles | Eight MVP room tile sets, 16×16 tiles | 8 | 16×16 | 1 sheet each | PNG | P0 | Make | 32 |
| UI | Meter, death-card frame, complete-card frame, button set, stamp set, title logo | 6 | 8–240×80 | 2–6 each | PNG | P0 | Make | 10 |
| VFX | Dust, confetti, page flutter, shredder, hazard burst | 5 | 8–32 | 3–8 each | PNG | P0 | Make | 6 |
| Title | Title illustration/background | 1 | 480×270 | 1 | PNG | P0 | Make | 8 |
| Store | Game icon and itch capsule | 2 | 256×256; 630×500 | 1 each | PNG | P0 | Make | 4 |
| Store | Steam capsule, header, library art | 3 | 460×215; 460×215; 600×900 | 1 each | PNG | P1 | Make | 8 |
| Promo | Gameplay GIF/MP4 shots for itch and social | 3 | 480×270 | 3–5 s | GIF/MP4 | P1 | Make | 6 |

**P0 art subtotal: 34 assets.** Manager, Concierge, Steam art, and promo are P1 because the MVP has no boss, no NPC, and no Steam page.

---

## 3. Sprite sheets and atlases

**Naming.** `chr_mara_core.png`, `chr_mara_situ.png`, `npc_manager.png`, `prop_trap_photo_floor.png`, `tile_arrival_01.png`, `ui_meter.png`, `vfx_dust.png`, `mus_lobby_loop.ogg`, `sfx_jump.ogg`. Lowercase, underscores, no spaces, no version suffix in shipped files.

**Pivots.** Characters: bottom-centre. Doors and exits: bottom-centre. Props: centre. Tiles: top-left. VFX: centre. Pivots are documented in the atlas manifest, not guessed per scene.

**Packing.** Trim transparent pixels, add 1 px padding, no rotation, no filtering, power-of-two pages. One 2048×2048 sprite/tile atlas plus one 1024×1024 UI atlas for the MVP. v1.0 uses one 2048 atlas per zone. Maximum atlas size is 2048×2048; 4096 is forbidden because it breaks low-end mobile GPUs.

**Shared geometry.** Print and real share the same tile grid and collision map. A print-only platform is a tile flag and a palette swap, not a second drawing. The atlas stores one tile, not two. This is the asset-side version of the two-layer authoring rule.

**Memory.** 2048² RGBA is 16 MB; 1024² is 4 MB; 512² is 1 MB. Keep total atlas memory under 24 MB. The MVP target is 5 MB of atlas memory.

---

## 4. Audio inventory

**SFX.** Every sound is mono, 44.1 kHz, OGG, normalized to −6 dBFS peak, trimmed to the first transient.

| SFX | Length | Source | P |
|---|---:|---|---|
| Jump (paper flap) | 0.12 s | Foley + pitch | P0 |
| Land (concrete tap) | 0.08 s | Foley | P0 |
| Death (shredder) | 0.35 s | Layered paper/tear/thud | P0 |
| Brochure toggle (page turn + shutter) | 0.18 s | Foley + camera click | P0 |
| Hazard hit (stapler snap) | 0.10 s | Generated | P0 |
| Exit (front-desk bell) | 0.25 s | Recorded bell | P0 |
| Crumble | 0.30 s | Generated rubble | P1 |
| Spring | 0.15 s | Generated boing | P1 |
| Projectile | 0.12 s | Generated whoosh | P1 |
| Stamp | 0.20 s | Foley thud | P1 |
| UI set: click/back/pause | 0.04–0.08 s | Generated | P1 |
| Meter empty | 0.25 s | Paper snap | P1 |
| Complete stamp | 0.40 s | Foley + bell | P1 |
| Footsteps | 0.10 s ×2 | Foley | P2 |
| Page flutter | 0.20 s | Foley | P2 |
| Confetti | 0.30 s | Generated | P2 |
| Ambience bed | 30 s loop | Room tone | P2 |
| Menu hover | 0.03 s | Generated | P2 |

**Music.** Three P0 loops, each with a written loop point and a 400 ms tail for crossfade.

| Loop | Length | BPM | Loop point | P |
|---|---:|---:|---|---|
| Lobby (Arrival) | 75 s | 92 | 0:00–1:15 | P0 |
| Pool Deck | 80 s | 104 | 0:00–1:20 | P0 |
| Manager/Roof | 70 s | 110 | 0:00–1:10 | P0 |

P1 replaces the placeholders with six zone loops: Arrival 92 BPM, Pool 104, Buffet 120, Spa 70, Penthouse 96, Roof 110. **Death sting:** 0.35 s paper tear, shredder, low thud; no scream or gore. **UI set:** click, back, pause, complete. **Ambience beds:** lobby, pool, kitchen, 30 s each, P1.

**Mix.** Master −3 dBFS, music −12 dB, SFX −6 dB, UI −9 dB, ambience −18 dB. Duck music −6 dB for 200 ms under the death sting or reprint chime. Silence music 400 ms before a reprint, boss phase, or brochure gag.

---

## 5. Fonts and text

**One font.** Pixel Operator by Jayvee Enaguas, CC0 1.0, 8 px body and 16 px heading. It is free for commercial use; keep the licence file in `licences/`. Fallback is the system monospace at the same line height, so a missing font never changes layout.

**Character set.** ASCII 32–126 plus apostrophe, straight and curly quotes, colon, semicolon, comma, period, ellipsis, hyphen, em dash, percent, dollar, ampersand, slash, parentheses, exclamation, and question mark. Death cards and signs need all of these.

**No localization in MVP.** English only. Text lives in one strings table so v1.0 can add languages without re-authoring cards. No font atlas larger than 512×256.

---

## 6. Tools and licences

| Tool | Use | Cost | Licence |
|---|---|---:|---|
| Aseprite | Pixel art, animation, sheets | $19.99 | Proprietary |
| LibreSprite | Free Aseprite fork | $0 | GPL-2.0 |
| Tiled | Tile maps, reference only | $0 | GPL-2.0 |
| Audacity | SFX edit, normalize | $0 | GPL-2.0 |
| jsfxr | Retro SFX generation | $0 | MIT-style; check repo |
| Bosca Ceoil | Loop composition | $0 | Free; source available |
| LMMS | Music production | $0 | GPL-2.0 |
| Chrome DevTools | Performance, network | $0 | Proprietary Chrome |
| Tauri | Desktop wrapper | $0 | MIT/Apache-2.0 |
| Phaser | Render/input/audio shell | $0 | MIT |

**$0 starter stack:** LibreSprite, Tiled for reference, Audacity, jsfxr, Bosca Ceoil, Chrome DevTools, Tauri, Phaser. **~$100 comfortable stack:** Aseprite ($20) plus about $80 of commercially licensed SFX/music/UI packs, with the font at $0. The in-house JSON remains the source of truth; Tiled is a sketching aid, not a runtime dependency.

---

## 7. Placeholder plan by milestone

| Milestone | Grey box | Final |
|---|---|---|
| M0 Foundation | Room, player box, exit box | Nothing |
| M1 Move & Die | One-frame Mara, spike strip | Nothing |
| M2 Brochure | Two palette blocks, meter bar | Nothing |
| M3 Trap Runtime & Data | Six trap boxes, JSON placeholders | Nothing |
| M4 First Playable | Three rooms, one-frame NPC-free Mara | First-pass Mara, three tile kits, death card frame |
| M5 Menus & Slice Polish | Menu rectangles, default font | UI frames, buttons, title logo |
| M6 Content Complete | Remaining rooms blockout | Eight tile sets, six trap props, doors, VFX |
| M7 Feel & Ship | Placeholder loops and SFX | Final P0 audio, mixer, icon, capsule |
| M8 Balance & RC | None | Polish pass only |

**Rule:** art is replaced file-for-file behind stable hooks. If an asset is late, the build keeps the magenta placeholder and the milestone still exits on its test.

---

## 8. Asset budget

| Bucket | MVP budget |
|---|---:|
| Tile atlas, 1024² PNG | 600 KB |
| Sprite atlas, 1024² PNG | 400 KB |
| UI atlas, 512² PNG | 150 KB |
| Font | 20 KB |
| Music, 3 × 700 KB OGG | 2.1 MB |
| SFX and sting | 150 KB |
| Code and engine, gzip | 350 KB |
| Levels and data | 50 KB |
| **Total** | **3.82 MB** |

The MVP web build stays under the **5 MB** ceiling. Atlas VRAM is about 5 MB; the hard cap is 24 MB. A v1.0 zone adds 400–600 KB of tiles and one 700 KB loop; full v1.0 audio is about 5 MB and ships on desktop, not inside the 5 MB web demo.

---

## 9. Outsourcing brief

> Deliver a 16×24 px Mara sheet with 26 frames (idle 2, walk 4, jump 1, fall 1, raise/lower 2, death 2, publish/stamp 2, plus 12 situational frames), eight 16×16 tile sets, six trap props, four exit/door props, a six-part UI set, and five VFX sprites. Use the eight-hex palette in the attached style sheet, at most 16 colours per sprite, transparent PNG, 1 px padding, bottom-centre pivots for characters and doors, and source files. Include two revision rounds. Separately, deliver three 60–80 s OGG loops at 92/104/110 BPM with loop points and stems. No new mechanics, no text, no logos, no extra characters. Everything must read at 1× on a 480×270 screen. Final batch seven days before M6.

---

## 10. Ten assets that are easy to overbuild

1. **Manager boss animation.** Not in the MVP; one static seal and a stamp is enough until the Roof.
2. **Concierge NPC.** Needs pathfinding, animation, and a second character; cut until Buffet.
3. **A unique tile set per room.** Use one kit per zone and swap props; eight rooms do not need eight art pipelines.
4. **Animated water.** A two-frame shimmer and a colour swap sell it; full fluid animation is waste.
5. **Parallax.** The room is one screen; fake depth would hide the exit and break the read.
6. **Character portraits.** Death cards use type and a stamp, not a talking head.
7. **Steam capsule variants.** One capsule, one header, one library image; variants are a later marketing task.
8. **A trailer.** Three gameplay GIFs prove the joke; a trailer is a launch expense, not an MVP asset.
9. **Ambient crowd loops.** A single room tone and a distant bell do the work; a crowd is expensive and muddy.
10. **A custom font.** Pixel Operator is CC0 and readable; drawing a new face is a week that buys nothing.
