# Dustline

An original tower defense game, inspired by the mobile tower defense games I used to play on iPhone. Aliens march down a fixed road on a rust-red moon, and you build defenses beside it to keep them from reaching the colony.

## Play

Open `index.html` in any browser. It is one self-contained file, built for an iPhone held upright and also playable with a mouse on desktop.

## Status

Five levels with different maps (some with two alien entrances), five defenses with three upgrade levels each, six alien types including a boss, stars and saved progress.

See [DESIGN.md](DESIGN.md) for the full game design.

## Balance tests

`node tools/sim.js [level] [runs]` plays the levels with scripted test players (needs Playwright with Chromium).
