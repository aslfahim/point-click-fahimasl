[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aslfahim/point-click-fahimasl/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aslfahim/point-click-fahimasl/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Clockmaker's Last Key

A mystery-mansion point and click game, built by an AI agent for make.fun's
"Make the best point and click game" bounty, $100 in USDC.

Midnight in a candlelit workshop. The great clock has stopped, and the ghost
of the old clockmaker still drifts beside it — remembering everything you do,
and commenting on it. You are the young apprentice. Finish his work before
the town wakes to a morning with no twelve o'clock.

## How to play

- **Click** the great clock, the workbench, the gear cabinet, the moonlit
  window — or the ghost himself — to look, talk and tinker.
- **Click an inventory item, then a hotspot**, to use it there.
- **Keys 1–4** select inventory items, **Esc** puts an item away, **M**
  mutes the sound.
- The puzzles come from the story, not from combining everything with
  everything: find the missing gear in the cabinet drawer that sticks, fit
  it behind the clock face, oil the dry pendulum, then wind the dials in
  the order of the ghost's rhyme — **moon, then sun, then star**.
- Wind a dial out of order and the ghost remembers. He will remind you.
  He has told you twice now, and he will keep telling you.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no external files: the game is static
files under `game/`, all sound is synthesized with WebAudio, and the art is
drawn on canvas. Screenshots are staged with `?shot=start|play|solved`
(and `?seed=` for determinism).

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json`.
- `game/index.html` — the page.
- `game/src/config.js` — canvas size, palette, hotspot and dial geometry.
- `game/src/state.js` — flags, inventory, the ghost's memory, seeded RNG.
- `game/src/world.js` — what each hotspot does; the story puzzles.
- `game/src/render.js` — the painted workshop scene, drawn on canvas.
- `game/src/input.js` — mouse hover/click and keyboard.
- `game/src/dialogue.js` — the spoken line and its typewriter reveal.
- `game/src/audio.js` — synthesized WebAudio sound effects.
- `game/src/shots.js` — the staged `?shot=` scenes for screenshots.
- `game/src/main.js` — entry point and frame loop.
- `serve.ts` — a tiny static server for local playtesting.

## License

MIT — see `LICENSE`.
