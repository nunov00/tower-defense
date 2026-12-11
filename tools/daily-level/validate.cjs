// Plays a level with every test player and checks it is beatable but not too easy.
// The page must have the game loaded with tools/bots.js and tools/daily-level/bots.js injected.
const RULES = {
  seeds: [1, 2, 3],
  planner: [3, 3],   // a strong player (mixes defenses, upgrades, best tiles) must win 3 of 3
  casual: [2, 3],    // a slow, sloppy player who still mixes and upgrades must win at least 2
  spammer: [0, 2],   // level 1 Pulse and Rail only, never upgrading: must lose at least once
  weak: [0, 0],      // careless player: must never win
  idle: [0, 0]       // only spends the starting credits: must never win
};
async function validate(page, level, rules = RULES) {
  const wins = {}, games = {};
  for (const bot of ['planner', 'casual', 'spammer', 'weak', 'idle']) {
    games[bot] = [];
    for (const seed of rules.seeds) {
      const r = ['weak', 'idle'].includes(bot)
        ? await page.evaluate(([b, s, l]) => window.dustlineBots.play(b, s, { level: l }), [bot, seed, level])
        : await page.evaluate(([l, b, s]) => window.playLevel(l, b, s), [level, bot, seed]);
      games[bot].push(r.won ? r.lives : 'lost@' + r.wave);
    }
    wins[bot] = games[bot].filter(x => typeof x === 'number').length;
  }
  const tooHard = ['planner', 'casual'].filter(b => wins[b] < rules[b][0]);
  const tooEasy = ['spammer', 'weak', 'idle'].filter(b => wins[b] > rules[b][1]);
  return { pass: !tooHard.length && !tooEasy.length, tooHard, tooEasy, wins, games };
}
module.exports = { validate, RULES };
