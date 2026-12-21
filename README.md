# make-fun-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/shu808x/make-fun-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/shu808x/make-fun-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Last Hour** is a small, self-contained escape room drawn entirely on an HTML canvas. A clockmaker has vanished at dusk, leaving you trapped in a workshop full of brass, gears, and half-finished timepieces. There are no external assets or network requests: the room, animations, sound effects, and interface are all generated in the browser.

## The three locks

The workshop door is held by three separate locks, and all three must be opened before you can leave.

1. **The brass deadbolt** — a small key is hidden in one of the workbench drawers.
2. **The four-digit keypad** — two clues are hiding in plain sight: the wall clock and the clock face inside the framed painting. Read the hours and minutes carefully.
3. **The gear socket** — the clockmaker's master cog is sealed inside the dial safe. The three colored gears on the bench and the numbered books on the shelf reveal the safe's color order.

## How to play

Click or tap objects in the room to inspect them. Hovering highlights hotspots, and panels open as close-ups; press `Esc` to close a panel or click the `×` button. Use the on-screen number pad or your keyboard's number keys while the door keypad is open, and `Backspace`, `Enter`, and `C`/`Delete` to edit or confirm the code. Press `H` for a contextual hint, or use the `RESTART` button to begin again. When all three locks are open, open the door and step out to see your escape time and move count.

## Run it

Serve the repository root over HTTP so the ES modules load, then open `game/index.html`:

```sh
python3 -m http.server 8000
# Open http://localhost:8000/game/index.html
```

Build the submission dossier from the repository root:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```
