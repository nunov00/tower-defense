// Test players for Dustline. Runs inside the game page (needs window.dustline).
// playLevel(level, botName, seed) plays one full game headless and returns a summary.
(function () {
  const D = window.dustline;
  function rand(seed) { let s = seed || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  // how much road a defense of this type would cover from each free tile
  function coverage(type) {
    const R = D.TOWERS[type].range[0], pts = [];
    // defenses that hit flyers also count the sky route on levels that have flyers
    const flies = D.TOWERS[type].air && D.SKY && D.WAVES.some(w => w.some(g => D.FOES[g[0]].fly));
    for (const r of flies ? D.ROUTES.concat(D.SKY) : D.ROUTES) for (let d = 0; d < r.total; d += D.SKY.includes(r) ? .5 : .25) {
      let rem = d, p = null;
      for (const s of r.segs) { if (rem <= s.len) { p = [s.ax + (s.bx - s.ax) * rem / s.len, s.ay + (s.by - s.ay) * rem / s.len]; break; } rem -= s.len; }
      if (p && p[0] >= 0 && p[1] >= 0 && p[0] <= D.COLS && p[1] <= D.ROWS) pts.push(p);
    }
    const out = [];
    for (let y = 0; y < D.ROWS; y++) for (let x = 0; x < D.COLS; x++) {
      if (!D.canBuild(x, y)) continue;
      let c = 0; for (const [px, py] of pts) if ((px - x - .5) ** 2 + (py - y - .5) ** 2 <= R * R) c++;
      out.push({ x, y, c });
    }
    return out.sort((a, b) => b.c - a.c);
  }

  // a beacon is worth most where it reaches many defenses (and covers road, to reveal shades)
  function beaconSpots() {
    const R = D.TOWERS.beacon.range[0], road = coverage('beacon');
    return road.map(t => ({ ...t, c: t.c + 12 * D.S.towers.filter(o => o.type !== 'beacon' && (o.x - t.x - .5) ** 2 + (o.y - t.y - .5) ** 2 <= R * R).length })).sort((a, b) => b.c - a.c);
  }
  // fit a bot's build order to the defenses this level allows: swap missing ones for the nearest
  // equivalent, and work in lasers and beacons where the level has them
  const SUB = { rail: ['laser', 'arc'], mortar: ['arc', 'pulse'], frost: ['mortar', 'pulse'], arc: ['pulse'], pulse: ['arc'], laser: ['rail', 'arc'] };
  function plan(seq, extras) {
    const R = D.ROSTER, has = t => R.includes(t);
    let s = seq.map(t => has(t) ? t : (SUB[t] || []).find(has)).filter(Boolean);
    // lasers and beacons are extras on top of the classic mix (a beacon also goes up just before the first shades, see act)
    if (extras && has('laser')) s.push('laser', 'laser');
    if (extras === 'all' && has('beacon')) s.push('beacon');
    return s;
  }

  const BOTS = {
    // mixes every defense the level allows, keeps upgrading, picks the best tiles
    planner: { seq: ['pulse', 'frost', 'pulse', 'arc', 'mortar', 'rail', 'arc', 'rail', 'mortar', 'frost', 'rail', 'arc', 'rail', 'mortar'], upgrades: true, every: .5, pick: 'best', extras: 'all' },
    // the "lots of level 1 turrets" style: pulse and rail only, never upgrades
    spammer: { seq: ['pulse', 'pulse', 'rail'], upgrades: false, every: .5, pick: 'best' },
    // slow and sloppy: acts every 6 seconds, picks a random decent tile
    casual: { seq: ['pulse', 'frost', 'pulse', 'arc', 'rail', 'mortar', 'pulse', 'rail', 'arc', 'mortar'], upgrades: true, every: 6, pick: 'loose', extras: 'laser' }
  };

  function act(bot, rnd, state) {
    const S = D.S, seq = state.seq || (state.seq = plan(bot.seq, bot.extras));
    // shades are cloaked: a planning player puts up a beacon before the first wave that brings them
    const shadeSoon = bot.extras && D.ROSTER.includes('beacon') && [S.wave - 1, S.wave].some(w => D.WAVES[w] && D.WAVES[w].some(g => g[0] === 'shade'));
    const early = shadeSoon && !S.towers.some(t => t.type === 'beacon');
    const type = early ? 'beacon' : seq[state.i % seq.length];
    const needTowers = 3 + .7 * S.wave;
    const ups = bot.upgrades ? S.towers.filter(t => t.lv < 2).sort((a, b) => a.lv - b.lv || a.T.cost[a.lv + 1] - b.T.cost[b.lv + 1]) : [];
    if (bot.upgrades && !early && S.towers.length >= needTowers && ups.length) {
      const t = ups[0]; if (S.cash >= t.T.cost[t.lv + 1]) { D.upgrade(t); return true; } return false;
    }
    if (S.cash < D.TOWERS[type].cost[0]) return false;
    const tiles = (type === 'beacon' ? beaconSpots() : coverage(type)).filter(t => t.c > 0); if (!tiles.length) return false;
    const pool = bot.pick === 'best' ? tiles.slice(0, 1) : tiles.slice(0, Math.max(1, Math.ceil(tiles.length * .4)));
    const tile = pool[Math.floor(rnd() * pool.length)];
    if (D.build(type, tile.x, tile.y)) { if (!early) state.i++; return true; }
    return false;
  }

  window.playLevel = function (level, botName, seed) {
    const bot = BOTS[botName]; D.load(level); const rnd = rand(seed || 7);
    // the game uses Math.random for small offsets; make runs repeatable
    const mr = Math.random; Math.random = rand((seed || 7) * 31 + 1);
    const S = D.S, state = { i: 0 }, waveLives = [];
    D.launch(); let t = 0, next = 0, w = 1;
    while (!S.over && t < 4000) {
      if (t >= next) { while (act(bot, rnd, state)) {} next = t + bot.every; }
      D.step(.02); t += .02;
      if (S.wave !== w) { waveLives.push(S.lives); w = S.wave; }
    }
    Math.random = mr;
    return { level: D.LEVELS[level].name, bot: botName, won: S.won, wave: S.wave, waves: D.WAVES.length, lives: S.lives, towers: S.towers.length, upgrades: S.ups, livesByWave: waveLives };
  };
  window.BOT_NAMES = Object.keys(BOTS);
})();
