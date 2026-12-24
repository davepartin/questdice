// Measure the game with a computer Knight:  node survivor/tools/sim.mjs [runs] [json: how to play] [json: changes to data.js]
//   node survivor/tools/sim.mjs 200 '{"deck":"dice"}' '{"RUN":{"clock":2}}'
import * as D from '../js/data.js'; import { playRun } from './bot.mjs';
const N = Number(process.argv[2] || 100); const how = JSON.parse(process.argv[3] || '{}'); const change = JSON.parse(process.argv[4] || '{}');
const merge = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) merge(a[k], b[k]); else a[k] = b[k]; }; for (const k in change) if (k !== 'hp' && k !== 'hit') merge(D[k], change[k]);
if (change.hp) for (const m of Object.values(D.MONSTERS)) m.hp = Math.round(m.hp * change.hp[m.lv - 1]); if (change.hit) for (const m of Object.values(D.MONSTERS)) m.hit += change.hit[m.lv - 1];
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; }; const avg = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const rounds = []; const turns = []; const kills = []; const ups = []; const first = []; const table = [0, 0, 0, 0, 0]; const swings = {}; const steps = [0, 0, 0]; const killers = {}; const band = {}; const goldSeen = []; let combos = 0; let blanks = 0; let T = 0; const seen = {}; const fell = {};
for (let i = 1; i <= N; i++) {
  let f1 = null; const age = {};
  const s = playRun(i + (how.seed || 0), how, (e) => {
    if (e.kind === 'upgrade') { steps[e.step] += 1; return; }
    T += 1; table[Math.min(4, e.before.foes)] += 1; const b = Math.min(5, Math.floor((e.before.round - 1) / 5)); band[b] ||= { dealt: [], taken: [], first: 0, fell: 0, sw: [] };
    let dealt = 0; let taken = 0; for (const x of e.ev) { if (['hit', 'splash', 'counter'].includes(x.t)) dealt += x.n; if (x.t === 'foe') taken += x.hurt; if (x.t === 'hit') age[x.uid] = (age[x.uid] || 0) + 1; if (x.t === 'fall' && x.picks) { f1 ??= e.s.turn - 1; const n = age[x.uid] || 0; band[b].fell += 1; band[b].sw.push(n); if (n <= 1) band[b].first += 1; fell[x.id] = (fell[x.id] || 0) + 1; } if (x.t === 'arrive') seen[x.id] = (seen[x.id] || 0) + 1; }
    band[b].dealt.push(dealt); band[b].taken.push(taken);
  });
  rounds.push(s.round); turns.push(s.turn); kills.push(s.stats.kills); ups.push(s.stats.upgrades); if (f1) first.push(f1); combos += s.stats.triples + s.stats.straights; goldSeen.push(s.stats.goldEarned); if (s.killer) killers[s.killer.id] = (killers[s.killer.id] || 0) + 1;
}
console.log(`${process.argv[3] || '{}'} ${process.argv[4] || ''}`);
console.log(`round ${q(rounds, 0.1)}/${q(rounds, 0.5)}/${q(rounds, 0.9)}/${Math.max(...rounds)} (early 10%, middle, late 10%, best)  turns ${q(turns, 0.5)}  kills ${avg(kills).toFixed(1)}  upgrades ${avg(ups).toFixed(1)}  first kill turn ${q(first, 0.5)} (late ${q(first, 0.9)})  gold ${avg(goldSeen).toFixed(0)}  combos/turn ${(combos / T).toFixed(2)}`);
console.log(`on the table: ${table.map((n, i) => `${i}: ${Math.round(100 * n / T)}%`).slice(1).join('  ')}   sizes taken Basic/Better/Best ${steps.map((n) => Math.round(100 * n / (avg(ups) * N))).join('/')}%`);
if (!how.brief) for (const [b, x] of Object.entries(band)) console.log(`  rounds ${b * 5 + 1}-${b * 5 + 5}: damage a turn ${avg(x.dealt).toFixed(1)}, health lost a turn ${avg(x.taken).toFixed(1)}, fell to one blow ${Math.round(100 * x.first / (x.fell || 1))}%, blows to beat ${avg(x.sw).toFixed(1)}, turns ${x.dealt.length}`);
if (how.killers) console.log(Object.entries(killers).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));
