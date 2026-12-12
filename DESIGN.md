# Dustline: game design

An original tower defense game. Aliens pour out of a rift and march down a dusty road toward the last human colony on a rust-red moon. You build defenses beside the road. Each defense has its own range, power and special trick. Survive every wave and the colony lives.

Plays in the browser, built first for an iPhone held upright, and works just as well with a mouse on desktop.

## Core loop

1. Credits in hand, tap a defense in the dock, then tap an empty tile beside the road to build it.
2. Launch a wave. Aliens spawn at the rift and follow the fixed road to the colony dome.
3. Defenses fire automatically. Every alien destroyed pays a bounty.
4. Any alien that reaches the dome costs lives. Hit zero and the colony falls.
5. Spend bounties on more defenses or upgrades. Call the next wave early for bonus credits.
6. Clear all 12 waves to win.

## Levels

Seven campaign levels, unlocked one after another (daily levels are added after them). Each has its own map, colours and waves, and every level opens gently: its extra toughness phases in over the first six waves. Finishing a level earns 1 to 3 stars (3 stars for keeping at least 90% of lives, 2 for at least half). Progress is saved in the browser.

| # | Level | Map | Waves | Start credits | Extra toughness |
|---|---|---|---|---|---|
| 1 | Rust Flats | One long zig-zag road | 12 | 300 | none |
| 2 | Crater Spiral | Road spirals into a crater; inner towers cover several rings | 12 | 300 | 2.0x |
| 3 | Twin Canyons | Two rifts whose roads meet halfway | 13 | 340 | 1.6x |
| 4 | Ember Narrows | Short road, aliens arrive fast | 14 | 380 | 2.0x |
| 5 | Hive Gate | Aliens enter from both sides at once | 15 | 400 | 1.5x |
| 6 | Dust Sea | Big 13x18 plain with one very long road; made for zooming | 14 | 360 | 1.5x |
| 7 | Shattered Basin | Big 14x18 basin, two long roads that meet near the dome | 15 | 420 | 1.5x |

The toughness numbers are not comparable across levels on their own, because map shape matters a lot: the spiral lets towers hit the road many times, so it needs tougher aliens to stay a step up from level 1.

Level data lives in one `LEVELS` list in `index.html`, between `/* LEVELS:BEGIN */` and `/* LEVELS:END */`, so new levels can be appended without touching other code.

## The first map: Rust Flats

A 9 by 14 tile board in portrait. The road enters at the top left, zig-zags across the board four times, and ends at the dome at the bottom. The long switchbacks leave two-tile strips between lanes, so a well placed defense can cover two lanes at once. Every tile that is not road can hold one defense.

## Defenses

Each defense has three levels. Upgrades raise damage and range. Selling refunds 70% of everything spent on it.

| Defense | Cost (L1 / up to L2 / up to L3) | Role | Special |
|---|---|---|---|
| Pulse turret | 50 / 45 / 85 | Cheap all-rounder | Fast single shots |
| Frost spire | 70 / 60 / 100 | Support | Pulses a chill that hits and slows everything around it (35% / 45% / 55%) |
| Arc coil | 120 / 100 / 150 | Crowd control | Lightning that jumps between 3 / 4 / 6 aliens, weaker on each hop |
| Nova mortar | 130 / 110 / 170 | Area damage | Slow arcing shells that blast groups; fast aliens can dodge them |
| Rail lance | 150 / 120 / 190 | Heavy hitter | Very long range, huge hits that ignore armor |
| Laser prism | 140 / 110 / 170 | Tank melter | A steady beam that locks on to one alien. Its damage climbs from 1x to 3x / 3.5x / 4x over 2.5 seconds while it holds the same target, then resets when it switches. Ignores armor, hits flyers |
| Beacon | 100 / 90 / 140 | Support | No attack. Defenses in its range deal +25% / +35% / +50% damage (boosts don't stack: a defense takes the strongest beacon near it) and cloaked Shades in its range become visible |

**Defenses per level:** each level can list the defenses it allows (`towers` in its LEVELS entry); the dock shows only those. Levels without a list get the classic five (pulse, frost, arc, mortar, rail). Rust Flats and Crater Spiral keep the classic five. The laser arrives in Twin Canyons, the beacon in Dust Sea. Some levels leave one or two defenses out to make the map its own puzzle (Glass Run has no rail or beacon, Ochre Drift no laser). The level list says what is new on a level and what it leaves out, and the first time a player meets a new defense the hint line introduces it.

**Flyers:** pulse turrets, arc coils and rail lances can hit flying aliens (marked with a small ✈ on their dock card and a "Flyers: Yes" stat). Frost spires and mortars are ground only.

Each attacking defense can be set to aim at the **first** alien on the road, the **strongest**, or the **last**.

## Aliens

| Alien | Health | Speed | Trait | Bounty | Lives lost |
|---|---|---|---|---|---|
| Skitter | very low | very fast | Comes in swarms | 3 | 1 |
| Drone | low | medium | The basic walker | 5 | 1 |
| Brute | high | slow | Armor: every hit loses 6 damage (never less than a quarter of the hit) | 14 | 2 |
| Splitter | medium | medium-slow | Bursts into 3 skitters when it dies | 8 | 2 |
| Wraith | low-medium | fast | Phases out for a moment every few seconds and cannot be targeted, though splash and frost still touch it | 9 | 1 |
| Skyray | low (40 base) | slow | Flies: skips the road and glides along its own dotted sky route from the rift straight to the dome. Only pulse, arc and rail can hit it | 6 | 1 |
| Hive queen | huge (1500 base) | very slow | Armored boss that keeps birthing skitters as she walks | 150 | 10 |
| Mender | medium (110) | medium-slow | Every 2.5 s heals the aliens around it (and itself) by 5% of their health; one alien takes at most one heal every 2 s, so menders don't stack | 9 | 1 |
| Aegis | medium (100) plus a 120 shield | slow | The blue shield bubble soaks up every hit before health. One arc coil zap pops the whole shield | 12 | 2 |
| Shade | low (75) | fast | Cloaked: defenses can't aim at it unless a beacon is in range. Frost auras and mortar blasts still hit it, like a phased wraith | 8 | 1 |

New aliens come in gradually: menders from Twin Canyons, aegis from Ember Narrows, shades from Dust Sea (where the beacon arrives). Rust Flats and Crater Spiral have none of them.

Health grows slowly in the first waves and faster later on: a wave 4 alien has about 1.3x its base health, wave 8 about 1.8x and wave 12 about 2.5x. The opening is meant to be forgiving and the finale tough.

Skyrays first show up in the late waves of Rust Flats (a small group in wave 8 and wave 11) and from mid waves on in the other maps. The sky route is a gentle curve from each rift to the dome, drawn as a faint dotted line with drifting chevrons on maps that have flyers, so players can plan air cover along it. The wave banner says "Flyers incoming" when a wave brings them.

## Waves

| Wave | What comes |
|---|---|
| 1 | A few slow drones |
| 2 | Skitter swarm, then drones |
| 3 | Drones with the first brutes |
| 4 | A skitter rush |
| 5 | Splitters |
| 6 | Wraiths and brutes |
| 7 | Huge skitter rush with splitters |
| 8 | Brutes and wraiths together |
| 9 | Everything at once |
| 10 | The first hive queen |
| 11 | Mixed assault: brutes, wraiths and a skitter rush |
| 12 | A hive queen with escorts, then a second queen at the end |

## Economy

- Start with 300 credits and 20 lives.
- A supply drop arrives with every wave after the first: 15 credits plus 3 per wave reached.
- Bounties for every kill.
- Waves never pile up: the next wave only starts counting down (15 seconds) once every alien from the last one is gone. Starting it early pays a bonus of up to 15 credits, and confident players can send the next wave while aliens are still on the road for the full 15.
- The map ends after wave 12 with a victory screen. A banner announces each wave ("Wave 3 of 12") and each clear, and the header shows wave progress.
- Selling refunds 70%.

## Controls

- Tap a defense in the dock, then tap a tile to build. Tap the same defense again to cancel.
- Defenses you can afford light up green in the dock. The ones you cannot are greyed out, with a gold bar showing how close you are. A green arrow over a built defense means you can afford its next upgrade.
- Tap a built defense to see its range, upgrade it, sell it, or change its aim.
- Upgrading is easy to spot: every defense wears a level badge (1, 2 or 3), level 2 gets a coloured trim and level 3 a gold ring. A pulsing green ring and arrow mark any defense whose next upgrade you can afford. Until a player has upgraded once, a "Tap to upgrade" bubble points at an upgradable defense and the Upgrade button glows; the start screen also says it plainly.
- Zoom and move: pinch with two fingers to zoom in (up to about 64 px per tile) and drag with one or two fingers to move the map. A drag only starts after the finger moves 10 px, so taps still build and upgrade (taps act when the finger lifts). Double-tap empty ground or press "Zoom out" to go back to the whole board. A mouse wheel zooms on desktop. While zoomed in, glowing arrows on the edge of the view point at aliens that are off screen. Each new map starts zoomed out.
- The speed button (fast-forward icon plus 1x, 2x or 3x) cycles between normal, double and triple speed and glows when the game is sped up. Until a player has used it once, it pulses during a wave with a "Tap to speed up" bubble. Pause anytime.
- Hints and tips sit at the bottom of the board, close with a tap (or their ✕), and hide on their own after 6 seconds. A tip that has been seen once is not shown again. The pause menu has a "Show tips" switch; turning it back on brings the tips back. Build-mode hints (cost, "Need N more credits") still show with tips off.
- Progress (stars) is kept per browser: Safari, the home-screen app and each device have their own copy, and deleting the home-screen app deletes its copy. "Transfer progress" (in Settings, the gear at the top of the level screen) shows a DUST- code (stars, skipped-ahead levels, learned flags) that can be copied and loaded elsewhere; loading merges and keeps the best stars. Locked levels can be tapped to skip ahead.
- Desktop shortcuts: keys 1 to 7 pick a defense (in dock order), Space launches the next wave, U upgrades, Esc cancels, P pauses.

## Sound and music

All audio is synthesised in the browser, with no sound files. There are original effects for every defense's shot, hits, alien deaths (a bigger splat for big aliens), building, upgrading, aliens reaching the dome, wave start, the hive queen's arrival, and winning or losing. A looping soundtrack in A minor adds drums while aliens are on the road and gets quieter when the game is paused. Sound effects and music have separate on/off switches on the start screen and in the pause menu, remembered on the device. On iPhone the game uses the ambient audio session, so the silent switch mutes it. Every sound also has a visual cue (banners, flashes, rings, splats), so the game plays fully with sound off.

## Layout on phones

The board takes the full width of the phone. The defense info panel and the hint line float over the board instead of pushing it smaller, and the dock is just the wave button and the five defenses. The pause button opens a menu with resume, restart, all levels and sound.

## Look and feel

Night on a rust moon. Deep maroon ground with dust and craters, a pale dusty road, a swirling green rift at the top and a glowing glass dome at the bottom. Defenses are cool steel with coloured cores (cyan, ice blue, yellow, orange, pink). Aliens are drawn in code in a glossy cartoon style, each with its own silhouette and animation: a scuttling bug with feelers, a one-eyed floating jelly, a horned armored beetle, a translucent egg sac with babies wriggling inside, a hooded ghost that trails wisps, and a crowned, winged hive queen. Everything stays original and the game is one small file. Aliens face their direction of travel and turn down or up on vertical stretches (floating aliens only tilt). The ground has lit crater rims, shaded rocks, glowing crystal clusters in each level's accent colour, wheel ruts along the road, drifting dust and a vignette. Defenses recoil when firing, pulse shots leave trails, rail hits flash, mortar shells trail smoke, and dead aliens leave fading goo splats; the hive queen goes out with shockwaves and a flash. The canvas renders at no more than 2x pixel density to keep phones smooth. The start screen shows the full alien lineup, and between waves the hint line says what the next wave brings.

## Later ideas

- More maps, including ones with two entrances
- Endless mode after wave 12, and a best-score board
- Saved progress and star ratings per map

## Run history

Every attempt is saved in the player's browser: when it started, whether it was won, lost or left unfinished, the wave reached, lives left, kills, time played, which defenses were built and upgraded, and how many lives each alien type took. "Your runs" on the start and end screens lists them with a summary, and "Copy all runs" copies the full data as JSON so it can be shared to help tune the balance. Each record carries a balance tag (currently `b6`) so data from different tunings can be told apart.

## Counter tips

Between waves the hint line names what is coming and gives one tip for the toughest alien in it: rail lances for armored brutes and the queen, frost and mortars for wraiths (they still hit phased wraiths), arc coils and mortars for skitter swarms and splitters, aim: strong for menders, arc coils for aegis shields and beacons for shades. If a player has six or more defenses and has never upgraded, the tip points out that an upgrade roughly doubles a defense's power for less than a new one.

## Balance testing

`tools/sim.js` plays every level with three test players and prints the results (`node tools/sim.js [level] [runs]`, needs Playwright). The players live in `tools/bots.js`: a planner that mixes every defense the level allows and upgrades, a spammer that only builds level 1 pulse turrets and rail lances, and a slow, sloppy casual player. On levels that leave a defense out, the bots swap it for the closest one allowed (rail → laser, mortar → arc and so on). The planner and casual player add lasers after their classic mix, the planner also adds a beacon, and both put up a beacon just before the first wave with shades. Targets: everyone wins level 1; difficulty then rises so the spammer stops winning from level 3, and the casual player usually loses the last level while the planner still wins it.
