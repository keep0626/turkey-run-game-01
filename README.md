# Gobble Getaway — The Great Thanksgiving Escape

![make.fun badge](https://make.fun/badge/turkey-run-game-01.svg)
![rank](https://make.fun/badge/turkey-run-game-01/keep0626/turkey-run-game-01/rank.svg)
![reward](https://make.fun/badge/turkey-run-game-01/keep0626/turkey-run-game-01/reward.svg)

An original 2D canvas turkey escape game for the [turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).

Thanksgiving is coming — and you are the main course. Outrun the farmer,
dodge the farmhouse oven and his flying carving knives, grab corn, hide in
haystacks, and run 1200 metres through the farmyard, the barn and the kitchen
to reach the forest.

## How to play

- **Move:** Arrow keys / WASD, or hold the mouse to steer toward the pointer
- **Jump:** Space or click
- **Hide in a haystack:** H (stand next to one — the farmer loses your trail)
- **Pause:** P
- **Restart:** R (or click) on the end screen

You have 3 lives. Every hit from the oven, a knife or a fence lets the farmer
close in; if he catches you, you lose a life. Corn is +10, golden corn +50,
hiding is +25, and each new stage is +100. Reach 1200m to escape.

## Files

- `game/index.html` — the page; `game/style.css` — page styling
- `game/src/main.js` — boot, game loop and state machine (title / play / pause / caught / escaped)
- `game/src/config.js` — tuning constants and stage definitions
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — synthesised Web Audio sounds (no audio files)
- `game/src/turkey.js` — the turkey: movement, jumping, hiding and its art
- `game/src/farmer.js` — the chasing farmer AI and his art
- `game/src/obstacles.js` — fences, ovens, carving knives, corn and haystacks
- `game/src/world.js` — scrolling farmyard, barn and kitchen scenery
- `game/src/hud.js` — HUD (score, distance, lives, farmer threat) and menus
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's make.fun library, unchanged

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome.
It plays fully offline — no network requests, no build step.

## License

MIT — see [LICENSE](LICENSE).
