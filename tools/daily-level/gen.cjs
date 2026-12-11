// Generates a candidate Dustline level from a seed. Pure data, no game code.
// gen(seed, { cols, rows, k, theme, taken }) -> a LEVELS entry (see index.html LEVELS:BEGIN)
function rng(seed) { let s = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ (seed >>> 13)) >>> 0 || 7; for (let i = 0; i < 4; i++) s = (s * 1664525 + 1013904223) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const pick = (r, a) => a[Math.floor(r() * a.length)];

const ADJ = ['Cinder', 'Rust', 'Hollow', 'Ashen', 'Glass', 'Shale', 'Ember', 'Pale', 'Iron', 'Silent', 'Copper', 'Saffron', 'Ochre', 'Basalt', 'Cobalt', 'Sulfur', 'Dune', 'Crater', 'Static', 'Amber'];
const NOUN = ['Switchback', 'Gulch', 'Spiral', 'Causeway', 'Ridge', 'Trench', 'Basin', 'Crossing', 'Run', 'Hollows', 'Mesa', 'Fault', 'Rim', 'Pass', 'Flats', 'Coil', 'Ravine', 'Spur', 'Terrace', 'Drift'];

// A snaking road from the top edge to the dome at the bottom, on tile centres.
function makePath(r, cols, rows) {
  for (let tries = 0; tries < 200; tries++) {
    let x = 1 + Math.floor(r() * (cols - 2)), y = -0.8;
    const pts = [[x + .5, y]]; let row = 1 + Math.floor(r() * 2);
    let turns = 0;
    while (row < rows - 3) {
      pts.push([x + .5, row + .5]);
      let nx; do { nx = 1 + Math.floor(r() * (cols - 2)); } while (Math.abs(nx - x) < 3);
      pts.push([nx + .5, row + .5]); x = nx; turns++;
      row += 2 + Math.floor(r() * 3);
    }
    const end = Math.floor(cols / 2);
    pts.push([x + .5, rows - 1.5]);
    if (x !== end) pts.push([end + .5, rows - 1.5]);
    pts.push([end + .5, rows - .6]);
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
    if (turns >= 3 && len >= rows * 2.2) return pts;
  }
  throw new Error('no path');
}

// Threat of one alien, roughly how much defense it takes to stop it.
const THREAT = { drone: 1, skitter: .55, brute: 4, splitter: 3, wraith: 1.8, queen: 22 };
const UNLOCK = { drone: 1, skitter: 2, brute: 3, splitter: 5, wraith: 6, queen: 10 };
const GAP = { drone: 1.1, skitter: .45, brute: 2, splitter: 1.5, wraith: 1, queen: 12 };
const THEMES = {
  swarm: { skitter: 3, splitter: 2, drone: 1, brute: .5, wraith: .5, queen: .5, blurb: 'Swarms of skitters and splitters. Arc coils and mortars shine here.' },
  armored: { brute: 3, drone: 1, skitter: 1, splitter: 1, wraith: .5, queen: 1, blurb: 'Armored brutes in force. Bring rail lances and frost.' },
  phantom: { wraith: 3, drone: 1, skitter: 1, brute: 1, splitter: .5, queen: .5, blurb: 'Wraiths fade in and out. Frost spires and mortars still hit them.' },
  hive: { queen: 2, skitter: 2, splitter: 1, drone: 1, brute: 1, wraith: 1, blurb: 'The hive stirs. Expect more than one queen.' },
  mixed: { drone: 1, skitter: 1, brute: 1, splitter: 1, wraith: 1, queen: 1, blurb: 'A bit of everything. Keep a balanced defense.' }
};
// ground and road colours, picked per level
const PALETTES = [
  { ground: ['#2c1020', '#3d1a1c'], road: ['#8f5b45', '#a8705a', '#7d4a39'] },
  { ground: ['#14202a', '#1a2c36'], road: ['#5f7c8a', '#7896a4', '#4a6370'] },
  { ground: ['#1e2410', '#2a3214'], road: ['#7f8a4e', '#98a463', '#66703c'] },
  { ground: ['#2a1a10', '#3a2414'], road: ['#9a6a3e', '#b4824f', '#80562f'] },
  { ground: ['#1c0f26', '#2a1236'], road: ['#7d5a8a', '#9a74a8', '#634370'] },
  { ground: ['#26101a', '#361624'], road: ['#9a4f6a', '#b46a84', '#7a3a52'] },
  { ground: ['#0f2422', '#14322e'], road: ['#4e8a80', '#63a498', '#3c7068'] }
];
// Total threat per wave for level 1, used as the baseline curve.
const BASE = [6, 8.4, 17, 13.7, 23, 24.6, 33.4, 50, 58, 33, 67, 80];

function makeWaves(r, theme, k) {
  const W = THEMES[theme], waves = [];
  for (let w = 1; w <= 12; w++) {
    let budget = BASE[w - 1] * k;
    const pool = Object.keys(THREAT).filter(t => UNLOCK[t] <= w && (t !== 'queen' || w >= 10));
    const groups = []; const n = w < 3 ? 1 : w < 7 ? 2 : 3;
    // finale and wave 10 always bring a queen
    if (w === 10 || w === 12) { const q = w === 12 && theme === 'hive' ? 2 : 1; groups.push(['queen', q, GAP.queen, 0]); budget -= THREAT.queen * q; }
    const chosen = [];
    while (chosen.length < n) {
      const opts = pool.filter(t => t !== 'queen' && !chosen.includes(t)); if (!opts.length) break;
      let tot = opts.reduce((a, t) => a + W[t], 0), x = r() * tot;
      for (const t of opts) { x -= W[t]; if (x <= 0) { chosen.push(t); break; } }
    }
    let delay = groups.length ? 4 : 0;
    chosen.forEach((t, i) => {
      const share = Math.max(0, budget) / chosen.length;
      const count = Math.max(t === 'brute' ? 1 : 3, Math.round(share / THREAT[t]));
      groups.push([t, count, +(GAP[t] * (.8 + r() * .4)).toFixed(2), +delay.toFixed(1)]);
      delay += 2 + r() * 5;
    });
    waves.push(groups);
  }
  return waves;
}

function gen(seed, o = {}) {
  const cols = o.cols || 9, rows = o.rows || 12, r = rng(seed);
  const theme = o.theme || pick(r, Object.keys(THEMES));
  let name; const taken = new Set(o.taken || []);
  for (let i = 0; i < 100; i++) { name = pick(r, ADJ) + ' ' + pick(r, NOUN); if (!taken.has(name)) break; }
  const path = makePath(r, cols, rows);
  const waves = makeWaves(rng(seed * 31 + 7), theme, o.k || 1);
  const id = name.toLowerCase().replace(/[^a-z]+/g, '-');
  return { id, name, blurb: THEMES[theme].blurb, cols, rows, cash: 340, lives: 20, hp: o.hp || 1.6, theme: pick(r, PALETTES), paths: [path], waves };
}
module.exports = { gen, THEMES };
if (require.main === module) console.log(JSON.stringify(gen(+(process.argv[2] || 1), { k: +(process.argv[3] || 1) }), null, 1));
