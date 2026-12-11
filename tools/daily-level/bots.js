// Computer players for Dustline. Injected into the game page; uses window.dustline.
// Each bot plays one full game headlessly and returns a summary.
window.dustlineBots = (() => {
  const H = () => window.dustline;
  function seeded(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // how many road tiles a defense at (x,y) covers with the given range
  function cover(x, y, range) {
    let n = 0;
    for (const k of H().ROAD) { const [rx, ry] = k.split(',').map(Number); if (Math.hypot(rx - x, ry - y) <= range) n++; }
    return n;
  }
  // sloppy = 0 picks the best tile; higher values pick at random among weaker tiles too
  function bestTile(type, sloppy) {
    const D = H(), r = D.TOWERS[type].range[0], opts = [];
    for (let x = 0; x < D.COLS; x++) for (let y = 0; y < D.ROWS; y++) {
      if (D.ROAD.has(x + ',' + y) || D.S.grid.has(x + ',' + y)) continue;
      const s = cover(x, y, r); if (s > 0) opts.push([s, x, y]);
    }
    if (!opts.length) return null;
    const top = Math.max(...opts.map(o => o[0])), ok = opts.filter(o => o[0] >= top * (1 - sloppy));
    const o = sloppy ? ok[Math.floor(Math.random() * ok.length)] : ok.find(o => o[0] === top);
    return [o[1], o[2]];
  }

  const KINDS = {
    // the person's own style: lots of level 1 Pulse and Rail, never upgrades
    casual: { plan: ['pulse', 'pulse', 'rail'], upgrade: false, reserve: 0, sloppy: .4 },
    // a sensible player: mixed defenses and upgrades
    smart: { plan: ['pulse', 'pulse', 'rail', 'frost', 'mortar', 'arc', 'rail', 'pulse', 'mortar', 'rail'], upgrade: true, reserve: 0, sloppy: 0 },
    // a careless player: only Pulse, at most 8, placed carelessly, keeps half its money unspent, never upgrades
    weak: { plan: ['pulse'], upgrade: false, reserve: .5, sloppy: 1, maxTowers: 8 },
    // only spends the starting credits, then just watches
    idle: { plan: ['pulse'], upgrade: false, reserve: 0, sloppy: 0, maxTowers: 6 }
  };

  function play(kind, seed, opts = {}) {
    const maxMinutes = opts.maxMinutes || 40, K = Object.assign({}, KINDS[kind], opts.maxTowers ? { maxTowers: opts.maxTowers } : {}), D = H(), realRandom = Math.random;
    Math.random = seeded(seed);
    try {
      D.newGame(); const S = () => D.S; let i = 0, spentLimitBase = 0;
      const act = () => {
        for (let guard = 0; guard < 30; guard++) {
          const s = S(), want = K.plan[i % K.plan.length];
          const budget = s.cash * (1 - K.reserve);
          if (K.upgrade && s.towers.length >= 6 && i % 2 === 1) {
            const t = s.towers.filter(t => t.lv < 2).sort((a, b) => a.lv - b.lv || cover(b.gx, b.gy, b.T.range[0]) - cover(a.gx, a.gy, a.T.range[0]))[0];
            if (t && budget >= t.T.cost[t.lv + 1]) { D.upgrade(t); i++; continue; }
            if (t) return;
          }
          if (K.maxTowers && s.towers.length >= K.maxTowers) return;
          if (budget < D.TOWERS[want].cost[0]) return;
          const tile = bestTile(want, K.sloppy); if (!tile) return;
          if (!D.build(want, tile[0], tile[1])) return; i++;
        }
      };
      act(); D.launch();
      const dt = .02; let t = 0, next = 0;
      while (!S().over && t < maxMinutes * 60) {
        D.step(dt); t += dt;
        if (t >= next) { next = t + .5; act(); }
      }
      const s = S();
      return { kind, seed, won: !!s.won, wave: s.wave, lives: s.lives, towers: s.towers.length, upgrades: s.ups };
    } finally { Math.random = realRandom; }
  }
  return { play, KINDS };
})();
