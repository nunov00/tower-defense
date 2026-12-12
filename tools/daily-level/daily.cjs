// Makes today's level: generates candidates, calibrates difficulty with the test players,
// and appends the first one that passes to the LEVELS list in index.html.
// Usage: node tools/daily-level/daily.cjs [YYYYMMDD] [--dry]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { gen } = require('./gen.cjs'); const { validate } = require('./validate.cjs');
const ROOT = path.resolve(__dirname, '../..'), GAME = path.join(ROOT, 'index.html');
const today = process.argv[2] && /^\d{8}$/.test(process.argv[2]) ? +process.argv[2] : +new Date().toISOString().slice(0, 10).replace(/-/g, '');
const dry = process.argv.includes('--dry');
const END = /\n\];\n\/\* LEVELS:END \*\//;

const src = fs.readFileSync(GAME, 'utf8');
if (!END.test(src)) throw new Error('LEVELS:END marker not found');
const js = v => JSON.stringify(v).replace(/"/g, "'").replace(/,/g, ', ').replace(/'(\w+)':/g, '$1: ');
const fmt = L => `  {
    id: '${L.id}', name: '${L.name}', blurb: ${JSON.stringify(L.blurb).replace(/"/g, "'")}, daily: '${L.daily}',
    cols: ${L.cols}, rows: ${L.rows}, cash: ${L.cash}, lives: ${L.lives}, hp: ${L.hp},
    towers: ${js(L.towers)},
    theme: ${js(L.theme)},
    paths: ${js(L.paths)},
    waves: [
${L.waves.map(w => '      ' + js(w)).join(',\n')}
    ]
  }`;
function insert(L) { return src.replace(END, m => ',\n' + fmt(L) + m); }

(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  const tmp = path.join(require('os').tmpdir(), 'dustline-candidate.html');
  const taken = await (async () => { await p.goto('file://' + GAME); return p.evaluate(() => window.dustline.LEVELS.map(l => l.name)); })();
  async function check(html) {
    fs.writeFileSync(tmp, html); await p.goto('file://' + tmp);
    await p.addScriptTag({ path: path.join(ROOT, 'tools/bots.js') });
    await p.addScriptTag({ path: path.join(__dirname, 'bots.js') });
    await p.evaluate(() => window.dustline.setDifficulty && window.dustline.setDifficulty('normal')); // levels are judged on Normal
    const n = await p.evaluate(() => window.dustline.LEVELS.length);
    return validate(p, n - 1);
  }
  // Raise toughness step by step until the level fails as too hard, and keep the hardest one
  // that still passed with a margin: every casual win keeps at least 5 lives. This lands levels
  // near the top of the allowed range (around Tidal Lock) instead of at the easy end.
  const comfy = v => v.games.casual.every(x => typeof x !== 'number' || x >= 5);
  let chosen = null;
  for (let attempt = 0; attempt < 6 && !chosen; attempt++) {
    const seed = today * 10 + attempt; let last = null;
    // if even the gentlest toughness is too hard, retry the same map with fewer aliens
    for (const k of [1.2, 1, .8]) {
    let first = true;
    for (let hp = 1.2; hp <= 3.61; hp += .15) {
      const L = gen(seed, { k, hp: +hp.toFixed(2), taken });
      L.daily = String(today).replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3');
      const v = await check(insert(L));
      console.log(`${L.name} ${L.cols}x${L.rows} roads=${L.paths.length} aliens=${k} toughness=${L.hp} ${v.pass ? 'PASS' : 'fail'} ${JSON.stringify(v.games)}`);
      if (v.pass && comfy(v)) last = { L, v };
      if (v.tooHard.length) break;
      first = false;
    }
    if (last || !first) break;
    }
    chosen = last;
  }
  if (!chosen) { console.log('RESULT FAIL no candidate passed'); process.exitCode = 1; await b.close(); return; }
  // final check on the real file
  const final = insert(chosen.L);
  const v = await check(final);
  if (!v.pass || errors.length) { console.log('RESULT FAIL final check', JSON.stringify(v), errors); process.exitCode = 1; await b.close(); return; }
  if (!dry) fs.writeFileSync(GAME, final);
  console.log('RESULT PASS ' + JSON.stringify({ name: chosen.L.name, id: chosen.L.id, blurb: chosen.L.blurb, toughness: chosen.L.hp, games: v.games }));
  await b.close();
})();
