// Plays a candidate level with the computer players and checks it is beatable but not trivial.
// validate(page, level) -> { pass, reasons, results, need }
// `page` must already have the game with the candidate loaded and bots.js injected,
// and expose window.dustlineBots.play.
const RULES = {
  seeds: [1, 2, 3],
  smartWins: 3,          // a sensible player wins every time
  casualWins: 2,         // the person's own style (level 1 Pulse + Rail, no upgrades) wins at least 2 of 3
  weakWins: 0,           // a careless player never wins
  idleWins: 0,           // spending only the starting credits never wins
  needMin: 18,           // casual player needs at least this many defenses (level 1 needs 16)
  needMax: 30            // ...but no more than this
};
async function validate(page, rules = RULES) {
  const play = (k, s, o) => page.evaluate(([k, s, o]) => window.dustlineBots.play(k, s, o), [k, s, o || {}]);
  const results = {}, wins = {};
  for (const k of ['smart', 'casual', 'weak', 'idle']) {
    results[k] = []; for (const s of rules.seeds) results[k].push(await play(k, s));
    wins[k] = results[k].filter(r => r.won).length;
  }
  // fewest defenses the casual player needs to win (seed 1)
  let need = null;
  if (results.casual[0].won) for (let m = 8; m <= 40; m += 2) { if ((await play('casual', 1, { maxTowers: m })).won) { need = m; break; } }
  const reasons = [];
  if (wins.smart < rules.smartWins) reasons.push(`smart player won ${wins.smart}/3`);
  if (wins.casual < rules.casualWins) reasons.push(`casual player won ${wins.casual}/3`);
  if (wins.weak > rules.weakWins) reasons.push(`careless player won ${wins.weak}/3`);
  if (wins.idle > rules.idleWins) reasons.push(`idle player won ${wins.idle}/3`);
  if (need != null && need < rules.needMin) reasons.push(`too easy: casual needs only ${need} defenses`);
  if (need != null && need > rules.needMax) reasons.push(`too hard: casual needs ${need} defenses`);
  return { pass: reasons.length === 0, reasons, wins, need, results };
}
module.exports = { validate, RULES };
