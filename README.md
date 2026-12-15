# The Clockmaker's Double

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/viseweb3/twin-clockwork-makefun-20261215/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/viseweb3/twin-clockwork-makefun-20261215/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Every picture was painted twice. One of them is lying.

**The Clockmaker's Double** is a complete spot-the-difference game in the
browser: four hand-painted scenes, each shown as two near-identical pictures
side by side — the original and its double. Click a difference in either
picture to ring it in green on both. A counter tracks how many are still
hidden, the sand is always running, wrong clicks melt five seconds, and a
hint lens glows around one hiding place when your eyes give up.

![The Clockmaker's Workshop, four differences found](screenshots/1-workshop.jpg)

## The four paintings

1. **The Clockmaker's Workshop** — 10 differences. The great clock tells
   another time, a brass gear turns blue, the cat gains a red bow, and the
   tea stops steaming.
2. **Greenhouse at Dusk** — 9 differences. The sun becomes a crescent moon,
   a tomato is still green, the watering can turns red, and the sign loses
   two letters.
3. **Harbour Bakery, First Light** — 9 differences. Awning stripes swap,
   the lighthouse lamp goes out, the big sail turns blue, and the harbour
   cat gets a collar.
4. **Stargazer Hill Observatory** — 9 differences. The moon changes phase,
   the ringed planet turns pink, the comet vanishes, and the owl falls
   asleep.

37 differences in all, every one drawn in code — no images, no assets, no
network. All sound is synthesized WebAudio.

## How to play

- **Click / tap** either picture where it differs from its twin. Found
  differences get a green ring and a tick on both pictures.
- **Score** grows with streaks: 100 points, then +25 for each unbroken find.
  Finishing banks a time bonus of 10 points per second left.
- **Wrong clicks** cost 5 seconds and break your streak.
- **Hint lens** (3 per scene, −50 points) pulses around one hiding place.
- **Keyboard:** arrow keys move a golden lens, `Tab` swaps pictures,
  `Enter` marks, `H` hint, `P` pause, `M` mute.

## Run it

Static files, no build step:

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

or open `game/index.html` from any static server. Screenshot scenes are
built in: `?shot=workshop|greenhouse|harbour|observatory`.

## Layout

- `game/index.html` — page, HUD and overlays.
- `game/src/scenes.js` — the four painters and their difference hotspots.
- `game/src/art.js` — shared canvas painting helpers.
- `game/src/main.js` — state, timer, input, markers, hint lens.
- `game/src/audio.js` — synthesized sound effects.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game; the first is the cover.

## License

MIT — see [LICENSE](LICENSE).
