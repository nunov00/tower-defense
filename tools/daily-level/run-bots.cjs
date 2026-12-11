// Usage: node run-bots.cjs <path/to/index.html> [seeds]
const { chromium } = require('playwright');
const { readFileSync } = require('fs');
const { resolve } = require('path');
(async () => {
  const file = resolve(process.argv[2] || resolve(__dirname, '../../index.html'));
  const seeds = +(process.argv[3] || 3);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto('file://' + file);
  await page.addScriptTag({ content: readFileSync(resolve(__dirname, 'bots.js'), 'utf8') });
  const out = [];
  for (const kind of ['smart', 'casual', 'weak', 'idle'])
    for (let s = 1; s <= seeds; s++) out.push(await page.evaluate(([k, s]) => window.dustlineBots.play(k, s), [kind, s]));
  console.log(JSON.stringify(out));
  await browser.close();
})();
