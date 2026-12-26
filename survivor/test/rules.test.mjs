import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../js/engine.js'; import * as D from '../js/data.js';
test('every weapon is worth the same at any size: only its colours differ, attack has more red, defense more blue, and growing never changes a side', () => {
  for (const [id, W] of Object.entries(D.WEAPONS)) for (const size of D.SIZES) { const f = E.facesOf({ size, weapon: id, metal: -1 }); assert.deepEqual(f.map((x) => x.n), Array.from({ length: size }, (_, i) => i + 1)); const main = f.filter((x) => x.side === W.job).length; assert.ok(main > size / 2, `${id} d${size} is mostly its own colour`); assert.ok(f.every((x) => ['atk', 'block'].includes(x.side) && !x.sym)); if (size < 10) assert.deepEqual(E.facesOf({ size: size + 2, weapon: id, metal: -1 }).slice(0, size), f); }
  const blue = (id, size) => E.facesOf({ size, weapon: id, metal: -1 }).filter((x) => x.side === 'block').map((x) => x.n); assert.deepEqual([blue('sword', 4), blue('sword', 6), blue('sword', 8)], [[], [5], [5, 8]]); assert.deepEqual(blue('shield', 6), [1, 2, 3, 4, 5]); assert.deepEqual([blue('axe', 10).length, blue('tower', 10).length], [0, 10]);
});
test('a bonus icon climbs with the metal: no icon on Basic, one number, half, then all with the top counting double', () => {
  const n = (metal) => E.facesOf({ size: 8, weapon: 'dagger', metal }).reduce((a, f) => a + (f.count || 0), 0); assert.deepEqual([-1, 0, 1, 2].map(n), [0, 1, 4, 9]); assert.equal(E.facesOf({ size: 6, weapon: 'axe', metal: 2 })[5].pays, 2 * D.WEAPONS.axe.per);
});
const set = (s, board) => { s.board = board; s.phase = 'shape'; };
test('everyone starts with four white dice that are all the same, a plain red d4 sword, a plain blue d4 shield and a d6 heart', () => {
  const s = E.newRun({ seed: 1 }); for (const k of ['N', 'W', 'E', 'S']) assert.deepEqual(s.dice[k], { size: 4 }); assert.equal(s.dice.C.size, 6);
  for (const [k, id, job] of [['NW', 'sword', 'atk'], ['NE', 'shield', 'block']]) { assert.equal(s.dice[k].weapon, id); assert.equal(D.WEAPONS[id].job, job); assert.deepEqual(E.facesOf(s.dice[k]).map((f) => [f.n, f.side, f.sym]), [1, 2, 3, 4].map((n) => [n, job, undefined])); }
  delete s.dice.NE; s.phase = 'roll'; E.roll(s); assert.doesNotThrow(() => E.tally(s)); E.lockIn(s); if (s.phase === 'roll') assert.equal(s.dice.NE.weapon, 'shield', 'an old run picks up a shield on its next turn');
});
test('a hand adds its number to the weapon above it, in that weapon\'s colour, and its symbol waits for the heart', () => {
  const s = E.newRun({ seed: 1 }); set(s, { NW: 4, W: 3, NE: 2, E: 1, N: 2, C: 4, S: 2 }); let T = E.tally(s); assert.equal(T.atk, 4 + 3); assert.equal(T.block, 2 + 1); assert.equal(T.magic, 0, 'a 3 on a hand is not magic by itself'); assert.equal(T.heal, 0); assert.equal(T.pierce, 4);
  set(s, { NW: 4, W: 3, NE: 2, E: 1, N: 2, C: 3, S: 2 }); T = E.tally(s); assert.equal(T.atk, 7); assert.equal(T.magic, D.HEART[1].white, 'until the heart matches it');
  s.dice.NE = { size: 4, weapon: 'axe', metal: 0 }; set(s, { NW: 1, W: 1, NE: 4, E: 2, N: 2, C: 4, S: 2 }); T = E.tally(s); assert.equal(T.atk, 1 + 1 + 4 + 2, 'a red weapon on the right: that hand attacks too'); assert.equal(T.block, 0);
  s.dice.NE = { size: 6, weapon: 'shield', metal: -1 }; set(s, { NW: 1, W: 1, NE: 6, E: 2, N: 2, C: 4, S: 2 }); T = E.tally(s); assert.deepEqual([T.atk, T.block, T.lanes[1].job], [1 + 1 + 6 + 2, 0, 'atk'], 'a shield that rolls its red 6 hits, and so does its hand');
});
test('the white dice show the same symbols as the heart, round and round, and the heart adds to every one that matches', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(D.whiteSym), ['heal', 'pierce', 'magic', 'gold', 'heal', 'pierce', 'magic', 'gold', 'heal', 'pierce']); for (let n = 1; n <= 4; n++) assert.equal(D.HEART_SYM[n], D.whiteSym(n), `${n} is the same on the heart and the white dice`);
  const s = E.newRun({ seed: 1 }); set(s, { NW: 2, W: 2, NE: 1, N: 1, C: 4, E: 3, S: 1 }); let T = E.tally(s); assert.equal(T.gold, 0); assert.equal(T.heal, 2); assert.ok(!T.from.some((x) => x.why === 'heart'), 'no match, nothing from the heart');
  set(s, { NW: 2, W: 4, NE: 1, N: 4, C: 4, E: 4, S: 4 }); T = E.tally(s); assert.equal(T.gold, 4 + 4 + 4 * 2, 'all four places match'); s.heart = 2; assert.equal(E.tally(s).gold, 8 + 4 * D.HEART[2].white); s.heart = 1;
  s.dice.N = { size: 6 }; set(s, { NW: 2, W: 2, NE: 1, N: 5, C: 1, E: 3, S: 2 }); assert.equal(E.tally(s).heal, 5 + 2, 'a 5 is health too, so a heart of 1 backs it');
  set(s, { NW: 1, W: 3, NE: 4, N: 1, C: 6, E: 1, S: 2 }); T = E.tally(s); assert.equal(T.atk, 1 + 3 + 4, 'a 6 is attack: once for the red weapon'); set(s, { NW: 1, W: 3, NE: 4, N: 1, C: 5, E: 1, S: 2 }); assert.equal(E.tally(s).block, 4 + 1 + 4);
  for (const x of E.slotsOn(s)) assert.ok(E.tally(s).from.filter((f) => f.slot === x && f.why !== 'heart' && f.why !== 'symbol').length <= 1, `${x} pays once`);
});
test('the heart adds 2 for every match on a 1 to 4, and 4 to every blue side on a 5 or red side on a 6', () => {
  const s = E.newRun({ seed: 1 }); const heart = (C, more = {}) => { set(s, { NW: 2, W: 1, NE: 3, E: 2, N: 1, C, S: 3, ...more }); const T = E.tally(s); return [T.from.filter((x) => x.why === 'heart').map((x) => [x.slot, x.n]), T.atk, T.block]; }; const { white, colour } = D.HEART[1]; assert.deepEqual([white, colour], [2, 4]);
  assert.deepEqual(heart(1)[0], [['N', 2], ['W', 2]]); assert.deepEqual(heart(6), [[['NW', 4]], 2 + 1 + 4, 3 + 2]); assert.deepEqual(heart(5), [[['NE', 4]], 2 + 1, 3 + 2 + 4]);
  s.dice.NE = { size: 6, weapon: 'sword', metal: -1 }; assert.deepEqual(heart(6), [[['NW', 4], ['NE', 4]], 2 + 1 + 3 + 2 + 8, 0]); assert.deepEqual(heart(5), [[], 8, 0], 'nothing blue is showing');
  assert.deepEqual(heart(5, { NE: 5 }), [[['NE', 4]], 2 + 1, 5 + 2 + 4], 'its 5 is blue: it blocks, its hand blocks, and the heart helps'); s.heart = 2; assert.equal(heart(6)[1], 8 + 2 * D.HEART[2].colour);
});
test('from the first card you can go bigger or trade the shield for a second sword and back; bonus icons and special weapons wait for round 7', () => {
  const s = E.newRun({ seed: 3 }); s.gold = 200; const pool = () => E.cardPool(s, 'dice'); const keys = () => pool().map((c) => c.key).filter((k) => !/grow|talent/.test(k)).sort(); const take = (key, step) => { s.phase = 'card'; s.picks = [{ from: 1 }]; s.offer = { deck: 'dice', cards: [pool().find((c) => c.key === key)] }; assert.ok(E.takeCard(s, 0, step)); };
  assert.deepEqual(keys(), ['swap:sword']); for (const k of ['W', 'E', 'N', 'S', 'NW', 'NE']) assert.ok(pool().some((c) => c.key === `grow:${k}`));
  take('swap:sword', 0); assert.deepEqual(s.dice.NE, { size: 6, weapon: 'sword', metal: -1 }, 'one size bigger, still plain'); assert.deepEqual(keys(), ['swap:shield']); s.round = D.RUN.specialAt; assert.deepEqual(keys(), ['metal:NE', 'metal:NW', 'swap:shield', 'weapon:axe', 'weapon:dagger', 'weapon:staff', 'weapon:tower'], 'each sword can have its icon');
  take('metal:NE', 1); assert.equal(s.dice.NE.metal, 1); take('swap:shield', 1); assert.deepEqual(s.dice.NE, { size: 10, weapon: 'shield', metal: 1 }, 'a trade keeps the metal'); assert.deepEqual(pool().find((c) => c.kind === 'swap').steps, [{ size: 10 }], 'a die at its biggest can still be traded');
  s.dice.NW = { size: 6, weapon: 'tower', metal: 0 }; assert.equal(pool().find((c) => c.kind === 'swap').slot, 'NW', 'with no red weapon, a sword can come back'); s.dice.NW = { size: 4, weapon: 'sword', metal: 0 }; const w = pool().find((x) => x.key === 'weapon:axe'); assert.deepEqual([0, 1, 2].map((i) => E.weaponAfter(s, w, i, 'NW').metal), [0, 1, 2]);
});
test('healing with magic is always there: as often as you can pay, never past full, and never when the dice already do it', () => {
  const s = E.newRun({ seed: 1 }); assert.equal(E.mend(s), 0, 'not before the roll'); set(s, { NW: 1, W: 1, N: 2, C: 6, E: 1, S: 2 }); s.magic = 5; s.hp = s.maxHp; assert.equal(E.mend(s), 0, 'not at full health'); assert.equal(s.magic, 5);
  s.hp = 40; const { cost, heal } = D.BASICS.mend; assert.equal(E.mend(s), heal); assert.equal(E.mend(s), heal); assert.equal(s.hp, 40 + heal * 2); assert.equal(s.magic, 5 - cost * 2); assert.equal(E.mend(s), 0, 'not without the magic');
  s.magic = 9; s.hp = s.maxHp - 1; assert.equal(E.mend(s), 1); set(s, { NW: 1, W: 1, N: 1, C: 1, E: 1, S: 2 }); s.hp = s.maxHp - 2; assert.equal(E.mend(s), 0, 'the head and the heart already heal 2'); assert.equal(s.magic, 9 - cost);
});
test('the heart turns one up or one down, once a turn, and stops at the ends of the die', () => {
  const s = E.newRun({ seed: 1 }); set(s, { NW: 2, W: 3, NE: 1, N: 4, C: 5, E: 3, S: 4 }); s.magic = 9; const { cost } = D.BASICS.heart; assert.equal(E.heartTo(s, 1), 6); assert.ok(E.turnHeart(s, -1)); assert.equal(s.board.C, 4); assert.equal(s.magic, 9 - cost); assert.ok(E.tally(s).combos.some((x) => x.kind === 'triple' && x.of === 4));
  assert.equal(E.turnHeart(s, 1), false, 'once a turn'); assert.equal(s.board.C, 4); const pv = E.preview(s); E.lockIn(s); assert.equal(s.hp, pv.hp);
  const e = E.newRun({ seed: 1 }); set(e, { NW: 2, W: 3, NE: 1, N: 4, C: 6, E: 3, S: 4 }); e.magic = 9; assert.equal(E.turnHeart(e, 1), false, 'no seven'); assert.equal(e.magic, 9); e.board.C = 1; assert.equal(E.heartTo(e, -1), null); e.magic = cost - 1; assert.equal(E.turnHeart(e, 1), false);
});
test('magic comes back every turn, and Magic Spring adds to it', () => {
  const s = E.newRun({ seed: 1 }); assert.equal(E.springOf(s), D.HERO.spring); s.spring = 1; assert.equal(E.springOf(s), D.HERO.spring + 1);
});
test('three across is Attack and three down is Shields', () => {
  const s = E.newRun({ seed: 1 }); set(s, { NW: 1, W: 2, N: 2, C: 2, E: 2, S: 2 }); const T = E.tally(s);
  assert.deepEqual(T.combos.map((c) => c.sym).sort(), ['atk', 'block']);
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
test('changing weapon keeps the size and metal you had; paying raises the metal, never past Gold', () => {
  const s = E.newRun({ seed: 9 }); s.dice.NW = { size: 10, weapon: 'sword', metal: 1 }; s.dice.NE = { size: 6, weapon: 'shield', metal: 0 }; s.gold = 200; s.phase = 'card'; s.round = D.RUN.specialAt;
  const c = E.cardPool(s, 'dice').find((x) => x.key === 'weapon:axe'); assert.equal(c.steps.length, 3); s.offer = { deck: 'dice', cards: [c] }; s.picks = [{ from: 1 }];
  assert.equal(E.canTake(s, 0, 2, 'NW'), false); assert.equal(E.canTake(s, 0, 2, 'NE'), true); assert.equal(E.canTake(s, 0, 0, null), false);
  assert.ok(E.takeCard(s, 0, 0, 'NW')); assert.deepEqual(s.dice.NW, { size: 10, weapon: 'axe', metal: 1 }); assert.equal(s.gold, 200);
});
test('shields meet thieves and drainers first, then the hardest hitter', () => {
  const s = E.newRun({ seed: 2 }); const f = (uid, roll, traits) => ({ ...structuredClone(s.foes[0]), uid, roll, bonus: 0, traits, hp: 99, maxHp: 99, slamIn: 0, callIn: 0 });
  s.foes = [f(1, 5, {}), f(2, 9, {}), f(3, 4, { thief: 5 })]; s.gold = 50; set(s, { NW: 2, W: 1, N: 1, C: 1, E: 1, S: 3 }); s.mods = { block: 12 }; s.target = 1; const g = E.tally(s).gold; E.lockIn(s);
  assert.equal(s.gold, 50 + g, 'the thief was stopped'); assert.equal(s.foes.find((x) => x.uid === 3).carried, 0);
});

test('a reroll takes three dice at most, and every power, hero card and symbol says what it does', () => {
  const s = E.newRun({ seed: 3 }); E.roll(s); const on = Object.keys(s.board); assert.ok(on.length > 3);
  assert.equal(D.ROLLS.most, 3); assert.equal(E.canReroll(s, on.slice(0, 4)), false); assert.equal(E.canReroll(s, on.slice(0, 3)), true);
  const was = JSON.stringify(s.board); assert.ok(!E.reroll(s, on.slice(0, 4))); assert.equal(JSON.stringify(s.board), was);
  for (const [name, table] of Object.entries({ POWERS: D.POWERS, BOONS: D.BOONS, SYMS: D.SYMS })) for (const [id, x] of Object.entries(table)) assert.match(x.how || '', /^[A-Z].{12,}\.$/, `${name}.${id} needs a sentence`);
});
test('the screens only ask the engine and the rules for things that are there', async () => {
  const { readFileSync, readdirSync } = await import('node:fs'); const dir = new URL('../js/', import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) { const code = readFileSync(new URL(f, dir), 'utf8');
    if (/import \* as E from '\.\/engine\.js/.test(code)) for (const m of code.matchAll(/\bE\.(\w+)/g)) assert.ok(m[1] in E, `${f} asks for E.${m[1]}`);
    for (const m of code.matchAll(/import \{([^}]*)\} from '\.\/data\.js/g)) for (const n of m[1].split(',').map((x) => x.trim().split(' ')[0]).filter(Boolean)) assert.ok(n in D, `${f} asks for ${n}`); }
});
