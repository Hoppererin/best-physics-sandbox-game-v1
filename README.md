[![make.fun · best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/Hoppererin/best-physics-sandbox-game-v1/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/Hoppererin/best-physics-sandbox-game-v1/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

# TOPPLEWORKS — a physics sandbox game

A 2D physics sandbox that runs completely offline in a desktop browser.
Drag the slingshot's wrecking ball, let go, and bring every golden star crate
down. Then build your own chaos in the free Sandbox mode.

## How to play

- **Challenge** — 6 levels. You have a limited number of wrecking balls.
  Knock every golden star crate off its perch and onto the ground to clear
  the level. Run out of balls with stars still standing and it's
  OUT OF BALLS — retry the level.
- **Sandbox** — free build with 7 parts: Wood Box, Steel Box, Plank, Ball,
  TNT, Balloon, Star Crate. Click a part in the toolbar (or keys 1–7), then
  click the yard to place it. Drag any body to move it. Click TNT to
  detonate it (blasts chain to nearby TNT). Click a balloon to pop it.
- **Controls** — mouse / touch to drag and place, `R` restart, `M` menu,
  `1–7` pick a part in Sandbox. Sound is synthesized live with WebAudio;
  the speaker button (or the sound toggle in the HUD) mutes it.

## What's inside

- `game/` — the playable game as static files (`index.html` + ES modules
  under `game/src/`, matter.js 0.20.0 vendored as `game/vendor/matter.min.js`).
  No network request, no build step.
- `game/src/` — one job per file: `config.js` (constants),
  `levels.js` (the 6 challenge layouts + sandbox starter),
  `physics.js` (engine, slingshot, TNT blasts, balloons, star detection),
  `render.js` (all canvas drawing), `input.js` (mouse/touch/keyboard),
  `audio.js` (WebAudio synth sounds), `shots.js` (deterministic screenshot
  scenes), `main.js` (state machine and game loop).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.
- `screenshots/` — real renders of the game's own code: title, aiming the
  slingshot, a tower mid-collapse, and the win screen.

## Run it locally

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

## Hand it in (what the grader does)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

All names, art and sounds are original. Built for the make.fun bounty
`best-physics-sandbox-game-20261129-0300`.
