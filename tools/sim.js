// Balance check: plays every level (or one) with each test player and prints the results.
// Usage: node tools/sim.js [levelIndex] [runsPerBot]
// Needs Playwright with Chromium (require('playwright')).
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const only = process.argv[2] != null && process.argv[2] !== 'all' ? +process.argv[2] : null;
  const runs = +(process.argv[3] || 3);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await p.addScriptTag({ path: path.resolve(__dirname, 'bots.js') });
  const n = await p.evaluate(() => window.dustline.LEVELS.length);
  const out = [];
  for (let lv = 0; lv < n; lv++) {
    if (only != null && lv !== only) continue;
    for (const bot of await p.evaluate(() => window.BOT_NAMES)) {
      const rs = [];
      for (let r = 0; r < runs; r++) rs.push(await p.evaluate(([lv, bot, seed]) => window.playLevel(lv, bot, seed), [lv, bot, r + 1]));
      const wins = rs.filter(r => r.won).length;
      const line = { level: rs[0].level, bot, wins: `${wins}/${runs}`, lives: rs.map(r => r.won ? r.lives : 'lost@' + r.wave).join(' ') };
      out.push({ ...line, runs: rs });
      console.log(`${line.level.padEnd(14)} ${bot.padEnd(8)} won ${line.wins}  ${line.lives}`);
    }
  }
  if (process.env.JSON) console.log(JSON.stringify(out));
  await b.close();
})();
