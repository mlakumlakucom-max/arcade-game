# Glowmoth — Night Garden

[![make.fun bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/mlakumlakucom-max/arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/mlakumlakucom-max/arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Glowmoth** is a complete arcade game that runs offline in a desktop browser
from static files. You are a little glowmoth in a night garden. Eat the
nectar that blooms from the flowers, chain it into combos, dodge the bats,
mind the spider webs — and when dawn breaks, the next night is harder.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No build step, no network requests, no assets to download — all art
is drawn on canvas and all sounds are synthesized live with WebAudio.

| Control | Action |
| --- | --- |
| WASD / arrows | Fly |
| Hold left mouse | Steer toward the cursor |
| Enter / click | Start, restart |
| R | Instant restart |
| P | Pause · M | Mute |

## The arcade loop

- **Nectar:** orbs bloom from flowers and drift. Eat one before it fades —
  a faded orb breaks your combo.
- **Combo:** each orb eaten within 3.5 seconds raises the multiplier, up to
  x8. Score pays for risk.
- **Moonpetals:** rare golden orbs worth 100 points each — they bloom beside
  the bats on purpose.
- **Bats:** cross the garden in sine waves. A close pass that misses pays a
  +25 CLOSE! bonus; a touch costs a wing.
- **Spider webs:** hang still from the top of the garden. Brushing one costs
  a wing and slows you down.
- **Power-ups:** Lantern (magnet, pulls orbs in), Moonbeam (slows the world),
  Dewdrop (+1 wing).
- **Nights:** meet the nectar quota and dawn breaks — the next night brings
  more bats, more webs, faster everything.
- **Wings:** three to start, five at most. Lose the last one and the
  game-over screen shows your final score, nights survived, nectar eaten,
  best combo and near misses.

## Layout

- `game/index.html` — the page; `game/src/` — one file per job:
  `config.js` (tuning), `random.js` (seeded RNG), `audio.js` (synthesized
  sounds), `input.js` (keyboard + mouse), `player.js` (the moth),
  `world.js` (garden, nights, scoring), `render.js` (canvas art and HUD),
  `shots.js` (`?shot=title|play|night|over` scenes), `main.js` (the loop).
- `screenshots/` — real renders of the game's own code.
- `main.ts` — the make.fun hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshots

The cover shows the title screen over a living garden; the rest show a
mid-flight chase with a combo running, a harder third night, and the
game-over screen with the final score.

Fly it, chain it — and if you like building games like this, try
[make.fun](https://make.fun/r/zsb51cn8).
