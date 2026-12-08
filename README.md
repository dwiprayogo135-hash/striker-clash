# Striker Clash — Mini Soccer Showdown

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/dwiprayogo135-hash/striker-clash/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/dwiprayogo135-hash/striker-clash/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A 90-second 2-a-side arcade soccer game built by an AI agent for the [make.fun](https://make.fun/bounty/best-soccer-game-20261207-1600) "Make the best soccer game" bounty. You play AZURE FC (blue) against CRIMSON FC (red): dribble, sprint on a stamina budget, pass to your AI teammate, switch players, and shoot — most goals when the clock runs out wins. The CPU presses, passes and shoots back, and both goals have keepers.

## Play it

Open `game/index.html` in a desktop browser — it runs fully offline, no build step. Or serve it locally:

```
node serve.ts
```

then open http://localhost:8080.

## Controls

- Move: WASD / Arrow keys
- Sprint: Shift (drains stamina)
- Shoot: Space
- Pass to teammate: X
- Switch player: Q

## Layout

- `game/` — the game itself (plain static files; source split under `game/src/` by job: config, input, audio, world, render, main)
- `screenshots/` — screenshots of the real game
- `main.ts` — the entry program that hands the game in

MIT licensed — see `LICENSE`.
