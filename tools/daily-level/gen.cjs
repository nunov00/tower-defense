// Generates a candidate Dustline level from a seed. Pure data, no game code.
// gen(seed, { cols, rows, k, theme, taken }) -> a LEVELS entry (see index.html LEVELS:BEGIN)
function rng(seed) { let s = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ (seed >>> 13)) >>> 0 || 7; for (let i = 0; i < 4; i++) s = (s * 1664525 + 1013904223) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const pick = (r, a) => a[Math.floor(r() * a.length)];

const ADJ = ['Cinder', 'Rust', 'Hollow', 'Ashen', 'Glass', 'Shale', 'Ember', 'Pale', 'Iron', 'Silent', 'Copper', 'Saffron', 'Ochre', 'Basalt', 'Cobalt', 'Sulfur', 'Dune', 'Crater', 'Static', 'Amber'];
const NOUN = ['Switchback', 'Gulch', 'Spiral', 'Causeway', 'Ridge', 'Trench', 'Basin', 'Crossing', 'Run', 'Hollows', 'Mesa', 'Fault', 'Rim', 'Pass', 'Flats', 'Coil', 'Ravine', 'Spur', 'Terrace', 'Drift'];

// "Pincer": two roads from the top and bottom edges curl into a dome in the middle of the board.
// The top half is a random snake, the bottom half is the same road turned 180 degrees,
// so the two roads never share a stretch. Needs odd cols and rows.
function makePincer(r, cols, rows) {
  const cx = (cols - 1) / 2, mid = (rows - 1) / 2;
  for (let tries = 0; tries < 300; tries++) {
    let x = 1 + Math.floor(r() * (cols - 2));
    const pts = [[x + .5, -0.8]]; let row = 1 + Math.floor(r() * 2), turns = 0;
    while (row <= mid - 2) {
      pts.push([x + .5, row + .5]);
      let nx; do { nx = Math.floor(r() * cols); } while (Math.abs(nx - x) < 3 || nx < 1 || nx > cols - 2);
      pts.push([nx + .5, row + .5]); x = nx; turns++;
      row += 2 + Math.floor(r() * 2);
    }
    if (Math.abs(x - cx) < 2) continue;              // the last leg must come in from one side
    pts.push([x + .5, mid + .5], [cx + .5, mid + .5]);
    if (turns < 2) continue;
    const other = pts.map(([px, py]) => [+(cols - px).toFixed(1), +(rows - py).toFixed(1)]);
    return [pts, other];
  }
  throw new Error('no pincer layout');
}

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
const THREAT = { drone: 1, skitter: .55, brute: 4, splitter: 3, wraith: 1.8, skyray: 1, queen: 22, mender: 2.2, aegis: 2.6, shade: 1.5 };
const UNLOCK = { drone: 1, skitter: 2, brute: 3, splitter: 5, skyray: 4, wraith: 6, queen: 10, mender: 5, aegis: 6, shade: 7 };
const GAP = { drone: 1.1, skitter: .45, brute: 2, splitter: 1.5, wraith: 1, skyray: 1.3, queen: 12, mender: 1.8, aegis: 2, shade: 1.1 };
const THEMES = {
  swarm: { skyray: 1, skitter: 3, splitter: 2, drone: 1, brute: .5, wraith: .5, queen: .5, mender: .5, aegis: .3, shade: .3, blurb: 'Swarms of skitters and splitters. Arc coils and mortars shine here.' },
  armored: { skyray: .5, brute: 3, drone: 1, skitter: 1, splitter: 1, wraith: .5, queen: 1, mender: 1, aegis: 2, shade: .3, blurb: 'Armored brutes in force. Bring rail lances and frost.' },
  phantom: { skyray: 1.5, wraith: 3, drone: 1, skitter: 1, brute: 1, splitter: .5, queen: .5, mender: .5, aegis: .5, shade: 2.5, blurb: 'Wraiths and cloaked shades. Beacons reveal shades; frost and mortars hit them anyway.' },
  hive: { skyray: 1, queen: 2, skitter: 2, splitter: 1, drone: 1, brute: 1, wraith: 1, mender: 1, aegis: .5, shade: .5, blurb: 'The hive stirs. Expect more than one queen.' },
  mixed: { skyray: 1, drone: 1, skitter: 1, brute: 1, splitter: 1, wraith: 1, queen: 1, mender: 1, aegis: 1, shade: 1, blurb: 'A bit of everything. Keep a balanced defense.' }
};
// ground and road colours, picked per level
const PALETTES = [
  { crystal: '#7dfff0', ground: ['#2c1020', '#3d1a1c'], road: ['#8f5b45', '#a8705a', '#7d4a39'] },
  { crystal: '#5fe1ff', ground: ['#14202a', '#1a2c36'], road: ['#5f7c8a', '#7896a4', '#4a6370'] },
  { crystal: '#b6ff3b', ground: ['#1e2410', '#2a3214'], road: ['#7f8a4e', '#98a463', '#66703c'] },
  { crystal: '#ffd166', ground: ['#2a1a10', '#3a2414'], road: ['#9a6a3e', '#b4824f', '#80562f'] },
  { crystal: '#c69bff', ground: ['#1c0f26', '#2a1236'], road: ['#7d5a8a', '#9a74a8', '#634370'] },
  { crystal: '#ff7ad9', ground: ['#26101a', '#361624'], road: ['#9a4f6a', '#b46a84', '#7a3a52'] },
  { crystal: '#45edff', ground: ['#0f2422', '#14322e'], road: ['#4e8a80', '#63a498', '#3c7068'] }
];
// Total threat per wave for level 1, used as the baseline curve.
const BASE = [6, 8.4, 17, 13.7, 23, 24.6, 33.4, 50, 58, 33, 67, 80, 88, 96];

// roads: how many roads the level has. With two, each group is sent down one road, or both when
// the road index is left out, and the queens of the last wave come one per road.
function makeWaves(r, theme, k, roads = 1, nWaves = 12) {
  const W = THEMES[theme], waves = [];
  const road = g => { if (roads > 1 && r() < .65) g.push(Math.floor(r() * roads)); return g; };
  for (let w = 1; w <= nWaves; w++) {
    let budget = BASE[w - 1] * k;
    const pool = Object.keys(THREAT).filter(t => UNLOCK[t] <= w && (t !== 'queen' || w >= 10));
    const groups = []; const n = w < 3 ? 1 : w < 7 ? 2 : 3;
    // finale and wave 10 always bring a queen
    if (w === 10 || w === nWaves) {
      const q = w === nWaves && (theme === 'hive' || roads > 1) ? 2 : 1;
      if (roads > 1 && q === 2) groups.push(['queen', 1, 1, 0, 0], ['queen', 1, 1, 5, 1]);
      else groups.push(road(['queen', q, GAP.queen, 0]));
      budget -= THREAT.queen * q;
    }
    const chosen = [];
    while (chosen.length < n) {
      const opts = pool.filter(t => t !== 'queen' && !chosen.includes(t)); if (!opts.length) break;
      let tot = opts.reduce((a, t) => a + W[t], 0), x = r() * tot;
      for (const t of opts) { x -= W[t]; if (x <= 0) { chosen.push(t); break; } }
    }
    let delay = groups.length ? 4 : 0;
    chosen.forEach((t, i) => {
      const share = Math.max(0, budget) / chosen.length;
      const count = Math.min(t === 'skyray' ? 14 : 60, Math.max(t === 'brute' ? 1 : 3, Math.round(share / THREAT[t])));
      groups.push(road([t, count, +(GAP[t] * (.8 + r() * .4)).toFixed(2), +delay.toFixed(1)]));
      delay += 2 + r() * 5;
    });
    waves.push(groups);
  }
  return waves;
}

// Which defenses the level allows. Pulse and arc always stay (the weak test players need pulse,
// and arc is the answer to aegis shields); a beacon stays whenever shades come, since it reveals them.
// Up to two of the others are left out, so each day asks for a slightly different defense.
const ALL_TOWERS = ['pulse', 'frost', 'arc', 'mortar', 'rail', 'laser', 'beacon'];
function makeRoster(r, waves) {
  const shades = waves.some(w => w.some(g => g[0] === 'shade'));
  const optional = ['frost', 'mortar', 'rail', 'laser'].concat(shades ? [] : ['beacon']);
  const drop = new Set(); const n = Math.floor(r() * 3);
  while (drop.size < n) drop.add(pick(r, optional));
  return ALL_TOWERS.filter(t => !drop.has(t));
}

function gen(seed, o = {}) {
  const cols = o.cols || 9, rows = o.rows || 12, r = rng(seed);
  const theme = o.theme || pick(r, Object.keys(THEMES));
  let name; const taken = new Set(o.taken || []);
  for (let i = 0; i < 100; i++) { name = pick(r, ADJ) + ' ' + pick(r, NOUN); if (!taken.has(name)) break; }
  // layout: half the days a two-road pincer on a big board, otherwise one long road
  const layout = o.layout || (r() < .5 ? 'pincer' : r() < .5 ? 'snake' : 'bigsnake');
  const big = layout !== 'snake', C = o.cols || (big ? 11 : cols), R = o.rows || (big ? 15 : rows);
  const paths = layout === 'pincer' ? makePincer(r, C, R) : [makePath(r, C, R)];
  const nWaves = big ? 14 : 12;
  const waves = makeWaves(rng(seed * 31 + 7), theme, o.k || 1, paths.length, nWaves);
  const id = name.toLowerCase().replace(/[^a-z]+/g, '-');
  const pal = pick(r, PALETTES);
  const towers = o.towers || makeRoster(rng(seed * 17 + 3), waves);
  const blurb = (layout === 'pincer' ? 'Two roads curl in from opposite edges to a dome in the middle. ' : '') + THEMES[theme].blurb;
  return { id, name, blurb, cols: C, rows: R, cash: big ? 460 : 340, lives: 20, hp: o.hp || 1.6, towers,
    theme: { crystal: pal.crystal, ground: pal.ground, road: pal.road }, paths, waves };
}
module.exports = { gen, THEMES };
if (require.main === module) console.log(JSON.stringify(gen(+(process.argv[2] || 1), { k: +(process.argv[3] || 1) }), null, 1));
