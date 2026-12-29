// Is any power one you must have? The computer Knight plays with only one power in the game, or with all but one, and this says how far it gets.
// Power Strike is always there, because everyone begins with it: "ban strike" takes it away.
//   node tools/powers.mjs only judgment 45        only that one (or a pair: judgment+secondwind)
//   node tools/powers.mjs ban judgment 45         everything but that one
//   node tools/powers.mjs all - 45 [seed]         everything, as in the game        node tools/powers.mjs none - 45
// 45 runs take about a minute and are right to about 0.7 of a round. Run several at once, with seeds 0, 3000, 6000 and so on, for a better answer.
import { POWERS, HERO } from '../js/data.js'; import { playRun } from './bot.mjs';
const [,, mode = 'all', id = '-', n = 45, seed = 0] = process.argv; const ids = id.split('+');
if (mode === 'ban' && ids.includes('strike')) HERO.powers = [];
for (const k of Object.keys(POWERS)) if (POWERS[k].starter && HERO.powers.includes(k)) continue; else if (mode === 'none' || (mode === 'only' && !ids.includes(k)) || (mode === 'ban' && ids.includes(k))) delete POWERS[k];
const runs = Array.from({ length: +n }, (_, i) => playRun(+seed + i + 1)); const avg = (f) => runs.reduce((a, s) => a + f(s), 0) / runs.length;
console.log(`${mode} ${id}: round ${avg((s) => s.round).toFixed(1)}, reached act 4 ${Math.round(100 * avg((s) => +(s.round >= 20)))}%, won ${Math.round(100 * avg((s) => +!!s.won))}%, ${Math.round(avg((s) => s.score))} gold (${n} runs)`);
