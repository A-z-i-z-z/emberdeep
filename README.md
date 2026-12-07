<div align="center">

# EMBERDEEP — The Last Light

**A complete 9-floor 2D roguelike dungeon descent in a single self-contained 156 KB HTML file — zero assets, zero dependencies, procedural pixel art & WebAudio.**

[![Play Live on GitHub Pages](https://img.shields.io/badge/PLAY_LIVE-a--z--i--z--z.github.io%2Femberdeep-C8552E?style=for-the-badge)](https://a-z-i-z-z.github.io/emberdeep/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2A7B5F?style=for-the-badge)](LICENSE)
[![Built With: Qwen4 Strata Studio](https://img.shields.io/badge/Built_With-Qwen4_Strata_Studio-2D5B7C?style=for-the-badge)](https://github.com/A-z-i-z-z/qwen4-strata-studio)

[Play Now](https://a-z-i-z-z.github.io/emberdeep/) · [Built Locally with Qwen4 Strata Studio](#built-100-locally-with-qwen4-strata-studio) · [Screenshots](#screenshots) · [Features](#features) · [Controls](#controls)

</div>

<br />

<p align="center">
  <img src="media/emberdeep-preview.gif" alt="Emberdeep live gameplay preview" width="760" />
</p>

> **Full HD Gameplay Video (1280×720, 30 fps):** [`media/emberdeep-gameplay.mp4`](media/emberdeep-gameplay.mp4)

---

## Built 100% Locally with [Qwen4 Strata Studio](https://github.com/A-z-i-z-z/qwen4-strata-studio)

Every line of Emberdeep — all 10 JavaScript modules, CSS styling, procedural pixel sprites, WebAudio sound/music synthesis, 27 lore stones, 16 enemies, 7 bosses, dialogue engine, and 3 endings — was built and verified **completely offline on a single 8 GB VRAM desktop** using my open-source local AI workbench:

### ⚡ [github.com/A-z-i-z-z/qwen4-strata-studio](https://github.com/A-z-i-z-z/qwen4-strata-studio)

| Build Metric (Measured) | Value |
|---|---|
| **Total Build Time** | **28 minutes** |
| **Total Tokens Generated** | **~170,000 tokens** |
| **Decode Speed (Dec 7 MTP)** | **85 – 105 tok/s** (**91 tok/s average**) |
| **Hardware** | **RTX 4060 8 GB VRAM** · Ryzen 5 5600X · 32 GB RAM |
| **Local Model & Engine** | `Qwen4-35B-A3B` (`GSQ-RCO IQ3_XXS` + `Q8_0 Engram` + `Dec 7 MTP` + `0-VRAM CPU Vision`) on **Strata** |
| **Agentic Verification** | Built, syntax-checked (`verify_code`), and visually inspected frame-by-frame (`inspect_visual`) inside **Pi Agent Studio WebUI v3.0** |
| **Cloud API Cost** | **\$0** (100% local, zero cloud calls) |

Want to run the exact same local 35B coding + vision agent on your own 8 GB+ GPU? Check out **[Qwen4 Strata Studio](https://github.com/A-z-i-z-z/qwen4-strata-studio)** (MIT open source).

---

## Screenshots

| Title Screen | Class & Difficulty Selection |
|---|---|
| ![Title Screen](media/01-title.png) | ![Class Selection](media/02-class-select.png) |
| **Atmospheric Dialogue & Torchlight** | **Dungeon Exploration, HUD & Minimap** |
| ![Dialogue](media/03-dialogue-explore.png) | ![Gameplay HUD](media/04-combat-action.png) |

---

## Features

Nine procedurally-shaped floors below the fallen kingdom of Vareth. The Great Ember has gone out; the dead keep their appointments. You are the last lamplighter. Descend, recover 27 lore stones that reveal what actually happened, face 16 enemy types and 7 bosses, and decide at the bottom what the light is for — **three endings**, including a hidden ending behind a secret room and a queen's song.

- **3 Playable Classes:** *Warrior of the Pale Guard*, *Thousand-Eye (Rogue)*, and *Ashwyrd of the Ninth Tower (Mage)* — each with 3 distinct abilities, cooldowns, and Focus costs.
- **Tactile Turn-Based Combat:** Smooth movement interpolation, attack lunges, hit flashes, particle bursts, floating damage numbers, and optional screen shake.
- **Dynamic Lighting & Exploration:** Flickering wall torches, lava glow, real-time fog of war + explored memory map, and live minimap.
- **RPG Economy & World Props:** Weapons, armor, rings, consumables, scrolls, keys, two merchants, locked chests, breakable crates, gamble shrines, fountains, braziers, and secret walls.
- **Narrative & Persistent Codex:** Portrait dialogue with branching choices, ambient narration (*The Keeper*), a knight's quest, persistent bestiary + 27-stone lore codex across runs.
- **3 Difficulties & Local Save/Load:** *Storyteller*, *Standard*, and *Nightmarish* with auto-save on every floor (`localStorage`).
- **100% Procedural Audio:** Synthesized WebAudio SFX and per-floor ambient drones — zero external `.mp3`/`.wav` files.

---

## Controls

| Key | Action |
|---|---|
| `W A S D` / Arrow Keys | Move (bump enemies to attack, bump walls/props to interact) |
| `Space` | Wait a turn · advance dialogue |
| `E` | Interact with adjacent object/stairs |
| `1` / `2` / `3` | Cast class abilities |
| `I` / `C` | Open Inventory / Codex |
| `Esc` | Pause menu / close panel |

---

## Run Locally or Rebuild from Source

- **Play online instantly:** https://a-z-i-z-z.github.io/emberdeep/
- **Play offline:** Download `index.html` and open it directly in any modern browser (no server required).
- **Modify & rebuild:** Edit any module under `src/`, then run:
  ```bash
  python build.py
  ```

### Project Layout

```text
emberdeep/
├── index.html             # Self-contained playable game (built artifact, ~156 KB)
├── build.py               # Bundles src/style.css + src/*.js into index.html
├── src/
│   ├── style.css          # Complete UI styling
│   ├── 00_utils.js        # Constants, RNG, WebAudio synthesis, persistence, state
│   ├── 01_spr_tiles.js    # Procedural tile sprites & item icons
│   ├── 02_spr_chars.js    # Class, enemy, boss sprites & dialogue portraits
│   ├── 03_data_combat.js  # Classes, abilities, enemies, loot tables
│   ├── 04_data_story.js   # 9 floors, palettes, 27 lore stones, dialogue, 3 endings
│   ├── 05_world.js        # Procedural dungeon generation & field of view
│   ├── 06_combat.js       # Turn engine, AI, damage, inventory, save/load
│   ├── 07_ui.js           # HUD, dialogue engine, shop, codex, modals
│   ├── 08_render.js       # Canvas renderer, dynamic lighting, particles
│   └── 09_boot.js         # Input handler, main loop, boot
└── media/                 # Screenshots, HD MP4 gameplay video & animated GIF
```

---

## License

Released under the **[MIT License](LICENSE)**.
