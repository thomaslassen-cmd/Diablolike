# RETRO//FUTURE — ARPG Prototype

A Diablo-like isometric action RPG prototype built with Phaser.js (HTML5).
All art is programmatically drawn — retro-futurist placeholder aesthetic
(oxidized teals, rust oranges, gunmetal, amber energy seams).

## Run

Open `index.html` in any modern browser. No build step, no server required.
Phaser loads from CDN.

## Controls

| Input | Action |
|-------|--------|
| `W` `A` `S` `D` / Arrow keys | Move (isometric) |
| Click / `Space` | Attack nearest enemy in range |
| Walk over gold canisters | Collect loot |

## Features

- **Procedural dungeon** — room & corridor generation, fully connected, re-randomized each run
- **Isometric rendering** — 2:1 diamond tiles with depth-sorted entities
- **Combat** — click-to-attack with cooldown, damage numbers, hit flashes, death particles
- **Enemies** — aggro radius, chase AI, melee attacks, health bars
- **Loot system** — enemies drop gold canisters, walk over to collect
- **HUD** — HP / level / gold readout
- **Death & restart** — click to reboot after death

## Project structure

```
index.html      — entry point, HUD, loads Phaser from CDN
js/art.js       — procedural sprite generation (all placeholder art)
js/dungeon.js   — isometric grid + room/corridor procgen
js/entities.js  — Player, Enemy, LootDrop classes
js/main.js      — Phaser scenes, camera, input, game loop
```

## Next steps

- Replace placeholder art with real sprites (see `Art.createTextures`)
- Add more enemy types, bosses, elemental resistances
- Loot rarity tiers, equipment/inventory
- Skill tree, character stats
- Multiple dungeon biomes / floors
- Sound effects and music
