// A quick guard on the balance: a computer Knight plays a few fixed games and this fails if the game has drifted badly.
// The limits are wide on purpose. For real figures run tools/sim.mjs with 200 runs or more; for what they should be, see docs/PLAYTEST.md.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../js/engine.js'; import { WEAPONS, MONSTERS } from '../js/data.js'; import { count, table, playRun } from '../tools/bot.mjs'; import { measure, summary } from '../tools/sim.mjs';
const between = (n, lo, hi, what) => assert.ok(n >= lo && n <= hi, `${what} is ${typeof n === 'number' ? +n.toFixed(2) : n}; it should be between ${lo} and ${hi}. See docs/PLAYTEST.md`);

test('the computer Knight adds up a board exactly as the rules do', () => {
  let boards = 0; let x = 7; const next = () => (x = (x * 48271) % 2147483647) / 2147483647;
  playRun(3, { look: 1 }, ({ s }) => { if (s.phase === 'over') return; const t = table(s); for (let i = 0; i < 12; i++) { const b = Object.fromEntries(E.slotsOn(s).map((k) => [k, 1 + Math.floor(next() * s.dice[k].size)])); const a = E.tally(s, b, { mods: {}, trace: false }); const c = count(t, b); boards += 1; for (const k of ['atk', 'block', 'pierce', 'magic', 'heal', 'gold', 'splash']) assert.equal(c[k], a[k], `${k} on ${JSON.stringify(b)}`); } });
  assert.ok(boards > 100);
});

test('an ordinary run is about the right length, the start is kind, and monsters rarely fall in one turn', async () => {
  const S = summary(await measure(48, { play: 'ordinary', seed: 900 }));
  between(S.round[1], 14, 26, 'the round a middle run reaches'); // 23 or 24 in big samples
  between(S.turns, 26, 52, 'the turns a middle run takes'); // about 45 in big samples; 48 games can land 6 either side by luck
  const wall = (x) => !!MONSTERS[x.id].traits.armour; const plain = S.fell.filter((x) => !wall(x)); const walls = S.fell.filter(wall); // this player is stronger than any real one
  between(S.one(plain) / plain.length, 0, 0.12, 'the share of monsters that fall from full health in one turn'); between(S.one(walls) / walls.length, 0, 0.9, 'the same for those with Shields (about 0.68 in big samples for this player, who is far stronger than people: theirs was 4 in 22), which are not worn down by what they block: one great blow over the top is a fair answer'); between(S.by5, 0, 0.09, 'the share of runs over by round 5');
});

test('no first weapon is far stronger than the others', async () => {
  const ids = Object.keys(WEAPONS); const all = []; for (const first of ids) all.push(summary(await measure(48, { look: 1, seed: 1900, first })).mean); const seen = JSON.stringify(Object.fromEntries(ids.map((id, i) => [id, +all[i].toFixed(1)])));
  const red = all.filter((_, i) => WEAPONS[ids[i]].job === 'atk'); between(Math.max(...red) - Math.min(...red), 0, 3.5, `the gap in rounds between red first weapons (${seen})`); between(Math.max(...all) - Math.min(...all), 0, 5, `the gap between any two first weapons (${seen})`);
  // any Knight can find any weapon later on, so one that is far too strong lifts every start together: watch how far they get as well (21 to 22.5 in big samples since Shellback waits for round 5, give or take 1.5 in 48 games; the last round is 25)
  for (const [i, n] of all.entries()) between(n, 8, 24, `the round a hasty Knight reaches starting with ${ids[i]} (${seen})`);
});

test('the game can be beaten, and a win takes a good deal of gold, most of it spent on the way', () => {
  const s = Array.from({ length: 14 }, (_, i) => i + 1).map((n) => playRun(n, { look: 3 })).find((x) => x.won); assert.ok(s, 'none of fourteen runs won (about one in five does)'); assert.equal(s.round, E.newRun({}).finish); assert.ok(s.hp > 0); between(s.stats.goldEarned, 400, 1800, 'the gold a winner gathers'); assert.ok(s.score > 0 && s.score < s.stats.goldEarned / 2, `brought home ${s.score}`);
});

test('care pays, and every run ends', async () => {
  const good = summary(await measure(12, { play: 'careful', look: 3, turns: 400, seed: 2900 })); const poor = summary(await measure(36, { play: 'careless', turns: 400, seed: 2900 }));
  assert.equal(good.unfinished + poor.unfinished, 0, 'a run was still going after 400 turns'); assert.ok(good.mean > poor.mean + 5, `careful play reached round ${good.mean.toFixed(1)} and careless ${poor.mean.toFixed(1)}: too close`);
});
