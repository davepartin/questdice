import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../js/engine.js'; import * as D from '../js/data.js';
const near = { 4: 7, 6: 15, 8: 26, 10: 40 };
test('every weapon is a normal die with blanks, worth the same points within 1', () => {
  for (const t of Object.keys(D.BLANKS)) for (const size of D.SIZES) { const b = D.BLANKS[t][size]; assert.ok(b.every((n) => n >= 1 && n <= size)); const left = size * (size + 1) / 2 - b.reduce((a, x) => a + x, 0); assert.ok(Math.abs(left - near[size]) <= 1, `${t} d${size}: ${left}`); assert.ok(!b.includes(size), 'the top number always stays'); }
  for (const size of D.SIZES) { assert.ok(D.BLANKS.wild[size].length > D.BLANKS.steady[size].length); }
});
test('symbols climb with the metal: one number, half, then all with the top counting double', () => {
  const n = (metal) => E.facesOf({ size: 8, weapon: 'dagger', metal }).reduce((a, f) => a + (f.count || 0), 0);
  assert.equal(n(0), 1); assert.equal(n(1), 3); assert.equal(n(2), 7);
  assert.ok(E.facesOf({ size: 10, weapon: 'axe', metal: 2 }).every((f) => !f.blank || !f.sym), 'a blank never carries a symbol');
});
const set = (s, board) => { s.board = board; s.phase = 'shape'; };
test('a lane is weapon plus hand; a blank leaves only the hand; a bare hand hits on even and shields on odd', () => {
  const s = E.newRun({ seed: 1 }); set(s, { NW: 4, W: 2, N: 1, C: 3, E: 3, S: 2 }); let T = E.tally(s);
  assert.equal(T.atk, 6); assert.equal(T.block, 3); assert.equal(T.gold, D.WEAPONS.sword.per);
  set(s, { NW: 3, W: 2, N: 4, C: 6, E: 4, S: 3 }); T = E.tally(s); assert.equal(T.lanes[0].blank, true); assert.equal(T.atk, 2 + 4 + D.HEART[1].big);
});
test('three across is Attack, three down is Shields, and a blank never matches', () => {
  const s = E.newRun({ seed: 1 }); set(s, { NW: 1, W: 2, N: 2, C: 2, E: 2, S: 2 }); const T = E.tally(s);
  assert.deepEqual(T.combos.map((c) => c.sym).sort(), ['atk', 'block']);
  s.dice.NE = { size: 4, weapon: 'dagger', metal: 0 }; s.dice.NW = { size: 4, weapon: 'dagger', metal: 0 }; set(s, { NW: 2, N: 2, NE: 2, W: 1, C: 4, E: 3, S: 1 }); assert.equal(E.tally(s).combos.length, 0);
});
test('preview is exactly what happens', () => {
  for (let seed = 1; seed < 60; seed++) { const s = E.newRun({ seed }); for (let t = 0; t < 25 && s.phase !== 'over'; t++) {
    if (s.phase === 'deck') { E.chooseDeck(s, E.decksOpen(s)[seed % E.decksOpen(s).length]); assert.ok(E.takeCard(s, 0, 0, 'NE')); t--; continue; }
    E.roll(s); if (s.powers.length) E.usePower(s, s.powers[0].id); const p = E.preview(s); const before = s.stats.taken; const ev = E.lockIn(s);
    assert.equal(s.hp, p.hp); assert.equal(s.stats.taken - before, p.taken); assert.deepEqual(ev.filter((e) => e.t === 'fall').map((e) => e.uid), p.dies ? [] : p.falls); } }
});
test('the same seed and the same taps make the same run, through a save', () => {
  const play = (save) => { let s = E.newRun({ seed: 77 }); for (let i = 0; i < 60 && s.phase !== 'over'; i++) { if (save) s = JSON.parse(JSON.stringify(s)); if (s.phase === 'deck') { E.chooseDeck(s, E.decksOpen(s)[0]); E.takeCard(s, 0, 0, 'NE'); } else if (s.phase === 'roll') E.roll(s); else E.lockIn(s); } return [s.round, s.hp, s.score, s.gold]; };
  assert.deepEqual(play(true), play(false));
});
test('clearing the table brings the next monster at once; a full table gets angry instead', () => {
  const s = E.newRun({ seed: 3 }); for (const f of s.foes) { f.hp = 1; f.traits = {}; } E.roll(s); s.mods.all = 99; const r = s.round; const ev = E.lockIn(s);
  assert.ok(ev.some((e) => e.t === 'clear')); assert.equal(s.foes.length, 1); assert.equal(s.round, r + 1); assert.equal(s.phase, 'deck');
  const q = E.newRun({ seed: 4 }); q.hp = q.maxHp = 9999; while (q.foes.length < 4) q.foes.push({ ...structuredClone(q.foes[0]), uid: 100 + q.foes.length }); for (const f of q.foes) { f.hp = f.maxHp = 9999; f.traits = {}; } q.clock = 1; const b0 = q.foes[0].bonus; E.roll(q); const e2 = E.lockIn(q);
  assert.ok(e2.some((e) => e.t === 'angry')); assert.equal(q.foes.length, 4); assert.equal(q.foes[0].bonus, b0 + D.RUN.angry);
});
test('gold buys a bigger step, never a second card; a boss pays one card from each deck', () => {
  const s = E.newRun({ seed: 5 }); s.phase = 'deck'; s.gold = 200; s.picks = [1, 2, 3].map(() => ({ from: 9, each: true })); const got = [];
  while (s.phase === 'deck') { const open = E.decksOpen(s); got.push(open.length); const o = E.chooseDeck(s, open[0]); const g = s.gold; const i = o.cards.findIndex((c) => c.steps[1]); assert.ok(E.takeCard(s, Math.max(0, i), i < 0 ? 0 : 1, 'NW')); assert.equal(g - s.gold, i < 0 ? 0 : 30); }
  assert.deepEqual(got, [3, 2, 1]); assert.equal(s.phase, 'roll');
});
test('every monster has art, a trait with words, and a level', () => { for (const m of Object.values(D.MONSTERS)) { assert.ok(D.TRAITS[Object.keys(m.traits)[0]]); assert.ok(m.lv >= 1 && m.lv <= 4); if (m.traits.call) assert.ok(D.MONSTERS[m.helper]); } });
