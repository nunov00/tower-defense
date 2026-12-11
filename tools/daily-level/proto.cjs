// Prototype: inject a generated level into the single-level game by replacing PATH/WAVES.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { gen } = require('./gen.cjs'); const { validate } = require('./validate.cjs');
(async () => {
  const src = fs.readFileSync(path.resolve(process.argv[2]), 'utf8'), seed = +(process.argv[3] || 1);
  const b = await chromium.launch(), p = await b.newPage();
  const tmp = '/tmp/dl-proto.html';
  async function tryK(k) {
    const L = gen(seed, { k });
    const html = src.replace(/const PATH = \[.*\];/, 'const PATH = ' + JSON.stringify(L.path) + ';')
      .replace(/const WAVES = \[[\s\S]*?\n\];/, 'const WAVES = ' + JSON.stringify(L.waves) + ';');
    fs.writeFileSync(tmp, html); await p.goto('file://' + tmp);
    await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'bots.js'), 'utf8') });
    const v = await validate(p); console.log(L.name, L.theme, 'k=' + k, v.pass ? 'PASS' : 'FAIL', JSON.stringify(v.wins), 'need', v.need, v.reasons.join('; '));
    return v;
  }
  for (const k of [1, 1.3, 1.6, 2]) await tryK(k);
  await b.close();
})();
