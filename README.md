# make-fun-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/shu808x/make-fun-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/shu808x/make-fun-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Last Hour** is a small, self-contained escape room drawn entirely on an HTML canvas. A clockmaker has vanished at dusk, leaving you trapped in a workshop full of brass, gears, and half-finished timepieces. There are no external assets or network requests: the room, animations, sound effects, and interface are all generated in the browser.

## The puzzle chain

The workshop door is held by three locks, and the clues form one chained sequence:

1. **Workbench drawer → brass key.** Search the workbench drawer to find the small brass key.
2. **Bookshelf → magnifying glass.** Use the brass key on the locked bookshelf compartment to release the brass magnifying glass.
3. **Framed painting → inscription.** Inspect the painting with the magnifying glass to read the tiny inscription beneath the tower clock, completing the keypad clue alongside the wall clock.
4. **Door keypad → safe power.** Enter the correct four-digit code at the door keypad. The bolt releases, and the keypad's cable wakes the dial safe.
5. **Dial safe → master cog.** The colored gears on the bench and numbered books on the shelf reveal the dial's color order. Opening the safe releases the clockmaker's master cog.
6. **Gear socket → cog alignment.** Fit the master cog to the door socket and turn its drive pin until it meets the notch at the stopped hour. Release the brass deadbolt with the key, then open the door.

## Collectibles and feedback

A **Clockmaker's Note** rests on the workbench; opening it reveals the clockmaker's last entry and adds the lore note to your four-slot inventory. The room also responds to your actions with hover glows, click ripples, inventory pickup animations, lock-open light bursts and chimes, a flickering desk lamp, drifting dust, a swinging pendulum, and a creaking, animated door.

## Hints

Press `H` at any time. Before 45 seconds have passed without progress, the hint button only encourages you to keep looking. After a 45-second stall, real hints unlock in three escalating levels for the current puzzle stage; making progress resets the timer and hint level. Using a level-3 hint is recorded on the win screen.

## How to play

Click or tap objects in the room to inspect them. Hovering highlights hotspots, and panels open as close-ups; press `Esc` or click the `×` button to close a panel. Use the on-screen number pad or your keyboard's number keys while the door keypad is open, with `Backspace`, `Enter`, and `C`/`Delete` to edit or confirm the code. While aligning the master cog, click the cog or press the `←`/`→` arrow keys (or `A`/`D`) to turn it. Press `H` for a hint, `R` or `Enter` to restart after winning, or use the `RESTART` button at any time. When all three locks are open, open the door and step out to see your escape time, move count, and hints used.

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
