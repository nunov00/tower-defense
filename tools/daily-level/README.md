# Daily levels

A scheduled task adds one new level to Dustline every day. Each level is played by
computer players before it ships, and only ships if it passes.

Run it by hand with:

    node tools/daily-level/daily.cjs [YYYYMMDD] [--dry]

It generates a map and waves from the date (gen.cjs): half the days a two-road "pincer" on an
11x15 board (roads from the top and bottom edges curl into a dome in the middle), otherwise one
long road on 9x12 or 11x15. Waves use every alien, including flying Skyrays, and on two-road maps
groups are sent down a chosen road. Menders, aegis and shades join from waves 5, 6 and 7. Each level
also gets its own set of defenses: pulse and arc always, a beacon whenever shades come, and up to two
of the others left out. It then raises the aliens' toughness step by step until the
level fails as too hard, keeps the hardest version that passed with a margin (every casual win
keeps at least 5 lives), and appends it to the
LEVELS list in index.html (between the LEVELS:BEGIN and LEVELS:END markers). With --dry it
only prints the result. If no candidate passes, it changes nothing and exits with an error.

## Checks

Beatable:
- planner (tools/bots.js: mixes the level's defenses, upgrades, best tiles) wins 3 of 3 games
- casual (tools/bots.js: slow and sloppy, but mixes and upgrades) wins at least 2 of 3

Not too easy:
- spammer (tools/bots.js: level 1 Pulse and Rail only, never upgrades) loses at least 1 of 3
- weak (bots.js here: Pulse only, careless tiles, keeps half its money) never wins
- idle (bots.js here: spends only the starting credits) never wins
