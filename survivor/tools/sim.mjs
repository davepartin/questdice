// Measure the game with a computer Knight:  node survivor/tools/sim.mjs [runs] [json: how to play] [json: changes to data.js]
//   node survivor/tools/sim.mjs 200 '{"play":"careful"}'                       how: play careless | ordinary | careful, seed (first run), turns (limit), jobs (default 3)
//   node survivor/tools/sim.mjs 200 '{"deck":"dice"}' '{"RUN":{"clock":2}}'    deck: dice | power | hero | mix | smart | random;  spend: basic | best
//   node survivor/tools/sim.mjs 300 '{"cards":true,"deck":"any","pick":"random"}'  what each card is worth, decks and cards picked blind; leave out deck and pick to see how often each is wanted
//   node survivor/tools/sim.mjs 300 '{"monsters":true}'                        what each monster does, against the others of its level
// In the changes, "hp" and "hit" are four numbers, one a level: times this much health, plus this much on every hit.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import * as D from '../js/data.js'; import * as E from '../js/engine.js'; import { playRun } from './bot.mjs';
const merge = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) merge(a[k], b[k]); else a[k] = b[k]; };
export function applyChange(change) {
  for (const k in change) if (k !== 'hp' && k !== 'hit') merge(D[k], change[k]);
  if (change.hp) for (const m of Object.values(D.MONSTERS)) m.hp = Math.round(m.hp * change.hp[m.lv - 1]); if (change.hit) for (const m of Object.values(D.MONSTERS)) m.hit = Math.max(0, m.hit + change.hit[m.lv - 1]);
}
const nameOf = (c) => (c.kind === 'grow' ? `grow ${{ weapon: 'weapon', hand: 'hand', body: 'body', talent: 'talent' }[D.ROLE[c.slot]]}` : `${c.kind} ${c.id}`);
// Play one run and write down everything the reports need.
export function record(n, how) {
  const r = { first: null, fell: [], steps: [0, 0, 0], cards: [], offers: [], foes: {}, band: {}, spent: 0, alone: 0, mop: 0, turnsSeen: 0 }; const swings = {}; const ids = {};
  const foe = (id) => (r.foes[id] ||= { seen: 0, turns: 0, hurt: 0, beat: 0, killer: 0 }); const bandAt = (round) => (r.band[Math.min(7, Math.floor((round - 1) / 5))] ||= { turns: 0, dealt: 0, taken: 0, gold: 0, magic: 0, foes: 0, hp: 0 });
  const use = { mend: 0, heart: 0 }; const s = playRun(n, { ...how, use }, (e) => {
    if (e.kind === 'upgrade') { r.steps[e.step] += 1; r.spent += D.PRICE[e.step]; r.cards.push({ at: e.s.round, name: nameOf(e.card), step: e.step, deck: e.deck }); r.offers.push(...e.offered.map(nameOf)); return; }
    const b = bandAt(e.before.round); b.turns += 1; b.gold += e.before.gold; b.magic += e.before.magic; b.foes += e.before.foes.length; b.hp += e.before.hp / e.s.maxHp; r.turnsSeen += 1; if (e.before.foes.length === 1) { r.alone += 1; if (e.before.foes[0].left < 1 / 3) r.mop += 1; }
    for (const f of e.before.foes) { ids[f.uid] = { ...f, first: (ids[f.uid]?.first ?? e.s.turn) }; if (!f.helper) { const m = foe(f.id); m.turns += 1; if (!swings[f.uid]) { swings[f.uid] = { n: 0 }; m.seen += 1; } } }
    for (const x of e.ev) {
      if (['hit', 'splash', 'counter'].includes(x.t)) b.dealt += x.n; if (x.t === 'hit' && swings[x.uid]) swings[x.uid].n += 1;
      if (x.t === 'foe') { b.taken += x.hurt; if (ids[x.uid]) foe(ids[x.uid].id).hurt += x.hurt; }
      if (x.t === 'fall' && x.picks) { r.first ??= e.s.turn - 1; foe(x.id).beat += 1; r.fell.push({ id: x.id, lv: D.MONSTERS[x.id].lv, round: e.before.round, blows: Math.max(1, swings[x.uid]?.n || 0), full: ids[x.uid]?.left === 1, turns: e.s.turn - (ids[x.uid]?.first ?? e.s.turn) + 1 }); }
    }
  });
  if (s.killer) foe(s.killer.id).killer += 1;
  return { ...r, use, round: s.round, turn: s.turn, kills: s.stats.kills, ups: s.stats.upgrades, gold: s.stats.goldEarned, left: s.gold, combos: s.stats.triples + s.stats.straights, killer: s.killer?.id, over: s.phase === 'over' };
}
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; }; const sum = (a) => a.reduce((x, y) => x + y, 0); const avg = (a) => sum(a) / (a.length || 1); const pc = (a, b) => `${Math.round(100 * a / (b || 1))}%`;
export async function measure(N, how = {}, change = {}) {
  const jobs = Math.min(how.jobs || 3, N); const ns = Array.from({ length: N }, (_, i) => i + 1 + (how.seed || 0));
  const parts = await Promise.all(Array.from({ length: jobs }, (_, j) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { ns: ns.filter((_, i) => i % jobs === j), how, change } }); w.once('message', ok); w.once('error', no); })));
  return parts.flat();
}
export function summary(R) {
  const rounds = R.map((r) => r.round); const fell = R.flatMap((r) => r.fell); const one = (a) => a.filter((f) => f.full).length; const swing = fell.filter((f) => f.blows <= 1).length / (fell.length || 1); const by5 = R.filter((r) => r.over && r.round <= 5).length;
  return { round: [0.1, 0.5, 0.9].map((p) => q(rounds, p)), mean: avg(rounds), best: Math.max(...rounds), turns: q(R.map((r) => r.turn), 0.5), longest: Math.max(...R.map((r) => r.turn)), kills: avg(R.map((r) => r.kills)), ups: avg(R.map((r) => r.ups)), oneBlow: one(fell) / (fell.length || 1), by5: by5 / R.length, swing, unfinished: R.filter((r) => !r.over).length, fell, one };
}
export function report(R, how, change) {
  const S = summary(R); const N = R.length; console.log(`${JSON.stringify(how)} ${Object.keys(change).length ? JSON.stringify(change) : ''}`);
  console.log(`round ${S.round.join('/')}/${S.best} (early 10%, middle, late 10%, best; average ${S.mean.toFixed(1)})  turns ${S.turns} (longest ${S.longest})  kills ${S.kills.toFixed(1)}  upgrades ${S.ups.toFixed(1)}  gone by round 5: ${(100 * S.by5).toFixed(1)}%${S.unfinished ? `  STILL STANDING at the turn limit: ${S.unfinished}` : ''}`);
  console.log(`fell from full health in one turn ${pc(S.oneBlow, 1)} (needed only one swing, counting ones already worn down: ${pc(S.swing, 1)}); by rounds ${[1, 6, 11, 16, 21, 26].map((a) => { const f = S.fell.filter((x) => x.round >= a && x.round < a + 5); return f.length ? `${a}-${a + 4}: ${pc(S.one(f), f.length)}` : ''; }).filter(Boolean).join('  ')}; by level ${[1, 2, 3, 4].map((l) => { const f = S.fell.filter((x) => x.lv === l); return `${pc(S.one(f), f.length)} (${avg(f.map((x) => x.turns)).toFixed(1)} turns)`; }).join(' ')}`);
  console.log(`gold earned ${avg(R.map((r) => r.gold)).toFixed(0)}, left at the end ${avg(R.map((r) => r.left)).toFixed(0)}  sizes ${[0, 1, 2].map((i) => pc(sum(R.map((r) => r.steps[i])), sum(R.map((r) => r.ups)))).join('/')}  combos a turn ${(sum(R.map((r) => r.combos)) / sum(R.map((r) => r.turn))).toFixed(2)}  a turn: healed with magic ${(sum(R.map((r) => r.use.mend)) / sum(R.map((r) => r.turn))).toFixed(2)}, heart turned ${(sum(R.map((r) => r.use.heart)) / sum(R.map((r) => r.turn))).toFixed(2)}  turns with one monster ${pc(sum(R.map((r) => r.alone)), sum(R.map((r) => r.turnsSeen)))}, mopping up (one monster, under a third left) ${pc(sum(R.map((r) => r.mop)), sum(R.map((r) => r.turnsSeen)))}`);
  if (!how.brief) for (let b = 0; b < 8; b++) { const x = R.map((r) => r.band[b]).filter(Boolean); if (!x.length) continue; const t = sum(x.map((y) => y.turns)); const a = (k) => (sum(x.map((y) => y[k])) / t).toFixed(1); console.log(`  rounds ${b * 5 + 1}-${b < 7 ? b * 5 + 5 : 'on'}: damage a turn ${a('dealt')}, health lost ${a('taken')}, health ${pc(sum(x.map((y) => y.hp)), t)}, monsters ${a('foes')}, magic ${a('magic')}, gold in hand ${a('gold')} (${x.length} runs)`); }
  if (how.monsters) monsters(R); if (how.cards) cards(R, how);
}
function monsters(R) {
  for (const lv of [1, 2, 3, 4]) {
    const list = Object.values(D.MONSTERS).filter((m) => m.lv === lv).map((m) => { const f = R.map((r) => r.foes[m.id]).filter(Boolean); const t = (k) => sum(f.map((x) => x[k])); return { m, seen: t('seen'), turns: t('turns') / t('seen'), hurt: t('hurt') / t('seen'), killer: t('killer') }; }); const seen = sum(list.map((x) => x.seen)); const kills = sum(list.map((x) => x.killer));
    console.log(`level ${lv}: average ${(sum(list.map((x) => x.turns * x.seen)) / seen).toFixed(1)} turns on the table, ${(sum(list.map((x) => x.hurt * x.seen)) / seen).toFixed(1)} damage each, ${kills} knights beaten`);
    for (const x of list.sort((a, b) => b.hurt - a.hurt)) console.log(`   ${x.m.name.padEnd(34)} seen ${String(x.seen).padStart(4)}  turns ${x.turns.toFixed(1)}  damage ${x.hurt.toFixed(1).padStart(5)}  knights beaten ${String(x.killer).padStart(3)} (${(x.killer / (kills || 1) / (x.seen / seen)).toFixed(2)} of a fair share)`);
  }
}
function cards(R, how) {
  const band = (at) => Math.min(9, Math.floor((at - 1) / 3)); const base = {}; const all = {}; const takes = R.flatMap((r) => r.cards.map((c) => ({ ...c, after: r.round - c.at })));
  for (const t of takes) (base[band(t.at)] ||= []).push(t.after); for (const b in base) base[b] = avg(base[b]);
  for (const t of takes) { const c = (all[t.name] ||= { took: 0, gain: [], steps: [0, 0, 0] }); c.took += 1; c.steps[t.step] += 1; c.gain.push(t.after - base[band(t.at)]); }
  const seen = {}; for (const r of R) for (const k of r.offers) seen[k] = (seen[k] || 0) + 1;
  console.log(`cards: taken when offered, and how many rounds longer those runs went than others at the same point${how.pick === 'random' ? ' (cards picked blind, so this is what the card itself is worth)' : ' (cards picked on purpose, so read it as a hint only)'}`);
  for (const [k, c] of Object.entries(all).sort((a, b) => avg(b[1].gain) - avg(a[1].gain))) { const g = avg(c.gain); const sd = Math.sqrt(avg(c.gain.map((x) => (x - g) ** 2)) / c.took); console.log(`   ${k.padEnd(18)} offered ${String(seen[k] || 0).padStart(5)}  taken ${pc(c.took, seen[k]).padStart(4)}  rounds ${g >= 0 ? '+' : ''}${g.toFixed(1)} (give or take ${(2 * sd).toFixed(1)})  sizes ${c.steps.join('/')}`); }
}
const main = process.argv[1]?.endsWith('sim.mjs');
if (!isMainThread && workerData?.ns) { applyChange(workerData.change); parentPort.postMessage(workerData.ns.map((n) => record(n, workerData.how))); }
else if (main) { const N = Number(process.argv[2] || 100); const how = JSON.parse(process.argv[3] || '{}'); const change = JSON.parse(process.argv[4] || '{}'); const R = await measure(N, how, change); applyChange(change); report(R, how, change); }
