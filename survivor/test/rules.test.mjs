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
// A Knight a little further on: a plain sword, a plain shield, and both of the powers everyone gets
const armed = (seed) => { const s = E.newRun({ seed }); s.dice.NW = { size: 4, weapon: 'sword', metal: -1 }; s.dice.NE = { size: 4, weapon: 'shield', metal: -1 }; s.basics = Object.keys(D.BASICS); return s; };
const deal = (s, deck, key) => { s.phase = 'card'; s.picks = [{ from: 1 }]; const c = E.cardPool(s, deck).find((x) => x.key === key); assert.ok(c, `there is a ${key}`); s.offer = { deck, cards: [c] }; return c; };
test('everyone starts with four white dice that are all the same, a d6 heart, Power Strike and healing, and bare hands punch', () => {
  const s = E.newRun({ seed: 1 }); assert.deepEqual(s.dice, { N: { size: 4 }, W: { size: 4 }, C: { size: 6 }, E: { size: 4 }, S: { size: 4 } }); assert.deepEqual([s.powers, s.basics], [[{ id: 'strike', lv: 0 }], ['mend']]);
  set(s, { W: 3, E: 2, N: 2, C: 4, S: 2 }); let T = E.tally(s); assert.deepEqual([T.atk, T.block, T.pierce, T.magic], [3 + 2, 0, 2 + 2 + 2, 3], 'both hands hit, and pay their symbols as well');
  set(s, { W: 3, E: 2, N: 2, C: 6, S: 1 }); T = E.tally(s); assert.equal(T.atk, 5, 'a 6 is for attack dice: it does nothing for a bare hand'); set(s, { W: 3, E: 2, N: 2, C: 5, S: 1 }); T = E.tally(s); assert.deepEqual([T.atk, T.block], [5, 0], 'a 5 has nothing blue to help yet');
  set(s, { W: 3, E: 2, N: 4, C: 3, S: 1 }); T = E.tally(s); assert.deepEqual(T.from.filter((x) => x.why === 'heart').map((x) => [x.slot, x.sym, x.n]), [['W', 'magic', D.HEART[1].white]], 'the board lights up exactly the dice the heart helps');
  for (const [id, W] of [['sword', 'atk'], ['shield', 'block']]) { const d = E.dieAfter(s, { kind: 'weapon', id }, 0, 'NW'); assert.deepEqual(E.facesOf(d).slice(0, 4).map((f) => [f.n, f.side, f.sym]), [1, 2, 3, 4].map((n) => [n, W, undefined])); }
});
test('the first one waits for you: a dummy with no clock, then a sword or a shield, on the left or on the right', () => {
  for (const [id, side] of [['sword', 'NW'], ['shield', 'NE'], ['sword', 'NE'], ['shield', 'NW']]) {
    const s = E.newRun({ seed: 8 }); assert.deepEqual([s.foes.map((f) => f.id), s.clock], [[D.RUN.first], null]); for (let i = 0; i < 6; i++) { E.roll(s); s.hp = s.maxHp; s.foes[0].hp = 999; E.lockIn(s); } assert.equal(s.foes.length, 1, 'nobody comes, however long you take');
    s.foes[0].hp = 1; E.roll(s); const ev = E.lockIn(s); assert.ok(ev.some((e) => e.t === 'clear')); assert.equal(s.round, 2); assert.equal(typeof s.clock, 'number'); assert.ok(D.RUN.gentle.includes(s.foes[0].id)); assert.ok(s.foes[0].maxHp < D.MONSTERS[s.foes[0].id].hp, 'the first few come young');
    assert.deepEqual(E.decksOpen(s), ['dice']); assert.deepEqual(E.chooseDeck(s, 'dice').cards.map((c) => c.id), D.FIRST); const i = D.FIRST.indexOf(id); assert.equal(E.canTake(s, i, 0, null), false, 'say left or right'); assert.ok(E.takeCard(s, i, 0, side)); assert.deepEqual(s.dice[side], { size: id === 'shield' ? 6 : 4, weapon: id, metal: -1 }, 'a shield starts one size bigger');
  }
  assert.deepEqual(Object.keys(D.MONSTERS).filter((k) => D.MONSTERS[k].solo).sort(), ['goldbelly', D.RUN.first, D.RUN.boss].sort()); for (let seed = 1; seed < 40; seed++) { const s = E.newRun({ seed }); for (let r = 2; r < 9; r++) { assert.notEqual(s.next, D.RUN.first, 'the dummy never comes back'); s.foes = [{ ...s.foes[0], hp: 1, traits: {} }]; s.hp = s.maxHp; s.phase = 'roll'; s.picks = []; E.roll(s); s.mods.all = 999; E.lockIn(s); } }
});
test('magic starts at nothing and is built up: what you roll, and three more every turn after the first', () => {
  const s = E.newRun({ seed: 3 }); assert.equal(s.magic, 0); assert.equal(E.springOf(s), 3); s.foes[0].hp = 999; set(s, { W: 3, E: 1, N: 1, C: 2, S: 1 }); E.lockIn(s); assert.equal(s.magic, 3 + 3); assert.equal(D.HERO.magic, 0);
  const g = E.newRun({ seed: 3 }); for (const [k, want] of [['strike', false], ['press', true]]) { g.powers = []; assert.equal(E.cardPool(g, 'power').some((c) => c.id === k), want, 'you begin with Power Strike, so no card brings it'); } g.powers = [{ id: 'strike', lv: 0 }]; assert.ok(E.cardPool(g, 'power').some((c) => c.key === 'level:strike'), 'but cards make it stronger');
  assert.equal(D.BASICS.heart.cost, 3, 'what comes back every turn pays for it'); g.magic = 4; g.phase = 'roll'; E.roll(g); const was = E.tally(g).atk; assert.ok(E.usePower(g, 'strike')); assert.deepEqual([g.magic, E.tally(g).atk], [4 - D.POWERS.strike.cost[0], was + 8]); g.magic = 0; assert.equal(E.usePower(g, 'strike'), false);
});
test('healing is there from the start and turning the heart opens next, and it says so once', () => {
  const s = E.newRun({ seed: 6 }); s.maxHp = s.hp = 9999; s.magic = 9; set(s, { W: 1, E: 1, N: 1, C: 2, S: 1 }); assert.equal(E.turnHeart(s, 1), false); assert.match(E.basicInfo(s, 'heart').why, /round 2/); s.hp = 20; assert.equal(E.mend(s), 3); s.hp = 9999; const seen = [];
  for (let i = 0; i < 40 && s.round < 6; i++) { s.phase = 'roll'; s.picks = []; for (const f of s.foes) { f.hp = 1; f.traits = {}; } E.roll(s); s.mods.all = 999; for (const e of E.lockIn(s)) if (e.t === 'open') seen.push([e.id, s.round]); }
  assert.deepEqual(seen, [['heart', D.RUN.opens.heart]]); assert.deepEqual(s.basics, ['mend', 'heart']); const old = E.newRun({ seed: 6 }); old.basics = []; assert.deepEqual(E.carryOn(old).basics, ['mend'], 'a run begun when healing opened later has it at once');
});
test('a run saved before all this carries on with everything it had', () => {
  const old = armed(5); delete old.basics; delete old.dice.NE; old.round = 9; old.clock = 1; old.phase = 'card'; old.picks = [{ from: 1 }]; old.offer = { deck: 'dice', cards: [{ key: 'swap:sword', kind: 'swap', slot: 'NE', id: 'sword', steps: [{ size: 6 }] }] };
  const s = E.carryOn(JSON.parse(JSON.stringify(old))); assert.deepEqual([...s.basics].sort(), ['heart', 'mend']); assert.equal(s.dice.NE.weapon, 'shield'); assert.deepEqual([s.phase, s.offer], ['deck', null]); assert.ok(E.chooseDeck(s, 'dice').cards.every((c) => c.kind !== 'swap')); const now = armed(5); assert.deepEqual(E.carryOn(structuredClone(now)), now, 'a new save is left alone');
});
test('a hand pays its symbol, and adds its number to the weapon above it in that weapon\'s colour', () => {
  const s = armed(1); set(s, { NW: 4, W: 3, NE: 2, E: 1, N: 2, C: 4, S: 2 }); let T = E.tally(s); assert.equal(T.atk, 4 + 3); assert.equal(T.block, 2 + 1); assert.equal(T.magic, 3, 'a 3 on a hand is 3 magic too'); assert.equal(T.heal, 1); assert.equal(T.pierce, 4);
  set(s, { NW: 4, W: 3, NE: 2, E: 1, N: 2, C: 3, S: 2 }); T = E.tally(s); assert.equal(T.atk, 7); assert.equal(T.magic, 3 + D.HEART[1].white, 'and more when the heart matches it');
  s.dice.NE = { size: 4, weapon: 'axe', metal: 0 }; set(s, { NW: 1, W: 1, NE: 4, E: 2, N: 2, C: 4, S: 2 }); T = E.tally(s); assert.equal(T.atk, 1 + 1 + 4 + 2, 'a red weapon on the right: that hand attacks too'); assert.equal(T.block, 0);
  s.dice.NE = { size: 6, weapon: 'shield', metal: -1 }; set(s, { NW: 1, W: 1, NE: 6, E: 2, N: 2, C: 4, S: 2 }); T = E.tally(s); assert.deepEqual([T.atk, T.block, T.lanes[1].job], [1 + 1 + 6 + 2, 0, 'atk'], 'a shield that rolls its red 6 hits, and so does its hand');
});
test('the white dice show the same symbols as the heart, round and round, and the heart adds to every one that matches', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(D.whiteSym), ['heal', 'pierce', 'magic', 'gold', 'heal', 'pierce', 'magic', 'gold', 'heal', 'pierce']); for (let n = 1; n <= 4; n++) assert.equal(D.HEART_SYM[n], D.whiteSym(n), `${n} is the same on the heart and the white dice`);
  const s = armed(1); set(s, { NW: 2, W: 2, NE: 1, N: 1, C: 4, E: 3, S: 1 }); let T = E.tally(s); assert.deepEqual([T.heal, T.pierce, T.magic, T.gold], [1 + 1, 2, 3, 0], 'every place pays its number in its symbol'); assert.ok(!T.from.some((x) => x.why === 'heart'), 'no match, nothing from the heart');
  set(s, { NW: 2, W: 4, NE: 1, N: 4, C: 4, E: 4, S: 4 }); T = E.tally(s); assert.equal(T.gold, 4 * 4 + 4 * D.HEART[1].white, 'all four places match'); s.heart = 2; assert.equal(E.tally(s).gold, 16 + 4 * D.HEART[2].white); s.heart = 1;
  s.dice.N = { size: 6 }; set(s, { NW: 2, W: 2, NE: 1, N: 5, C: 1, E: 3, S: 2 }); assert.equal(E.tally(s).heal, 5 + 2, 'a 5 is health too, so a heart of 1 backs it');
  set(s, { NW: 1, W: 3, NE: 4, N: 1, C: 6, E: 1, S: 2 }); T = E.tally(s); assert.equal(T.atk, 1 + 3 + 4, 'a 6 is attack: once for the red weapon'); set(s, { NW: 1, W: 3, NE: 4, N: 1, C: 5, E: 1, S: 2 }); assert.equal(E.tally(s).block, 4 + 1 + 4);
  for (const x of E.slotsOn(s)) assert.equal(E.tally(s).from.filter((f) => f.slot === x && f.why === 'number' && f.sym === D.whiteSym(s.board[x])).length, D.WHITE.includes(x) ? 1 : 0, `${x} pays its symbol once`);
});
test('no weapon pays gold: the Sword parries, a side is boosted once, and 3x costs three times 2x', () => {
  assert.ok(Object.values(D.WEAPONS).every((W) => W.sym !== 'gold')); assert.deepEqual(D.PRICE, [0, 30, 90]);
  const s = armed(1); delete s.dice.NE; s.dice.NW = { size: 6, weapon: 'sword', metal: 1 }; const per = D.WEAPONS.sword.per; const roll = (NW, C) => { set(s, { NW, W: 1, N: 2, E: 2, S: 1, C }); return E.tally(s); };
  let T = roll(4, 1); assert.deepEqual([T.atk, T.block, T.gold], [4 + 1 + 2, per, 0], 'a red side hits and parries');
  T = roll(5, 5); assert.equal(T.block, 5 + 1 + per + D.HEART[1].colour, 'a blue side with a shield on it is one die, so the heart helps it once'); T = roll(4, 5); assert.equal(T.block, per + D.HEART[1].colour);
});
test('the heart adds 2 for every match on a 1 to 4, and 4 to every blue side on a 5 or red side on a 6', () => {
  const s = armed(1); const heart = (C, more = {}) => { set(s, { NW: 2, W: 1, NE: 3, E: 2, N: 1, C, S: 3, ...more }); const T = E.tally(s); return [T.from.filter((x) => x.why === 'heart').map((x) => [x.slot, x.n]), T.atk, T.block]; }; const { white, colour } = D.HEART[1]; assert.deepEqual([white, colour], [2, 4]);
  assert.deepEqual(heart(1)[0], [['N', 2], ['W', 2]]); assert.deepEqual(heart(6), [[['NW', 4]], 2 + 1 + 4, 3 + 2]); assert.deepEqual(heart(5), [[['NE', 4]], 2 + 1, 3 + 2 + 4]);
  s.dice.NE = { size: 6, weapon: 'sword', metal: -1 }; assert.deepEqual(heart(6), [[['NW', 4], ['NE', 4]], 2 + 1 + 3 + 2 + 8, 0]); assert.deepEqual(heart(5), [[], 8, 0], 'nothing blue is showing');
  assert.deepEqual(heart(5, { NE: 5 }), [[['NE', 4]], 2 + 1, 5 + 2 + 4], 'its 5 is blue: it blocks, its hand blocks, and the heart helps'); s.heart = 2; assert.equal(heart(6)[1], 8 + 2 * D.HEART[2].colour);
});
test('weapons and talents go left or right: an empty place takes a d4, a full one trades its die and the new one keeps its size and metal and grows', () => {
  const s = E.newRun({ seed: 3 }); s.gold = 900; const keys = (re) => E.cardPool(s, 'dice').map((c) => c.key).filter((k) => re.test(k)).sort(); const take = (key, step, side) => { deal(s, 'dice', key); assert.ok(E.takeCard(s, 0, step, side), `${key} ${side}`); };
  assert.deepEqual(keys(/weapon|metal/), ['weapon:shield', 'weapon:sword']); assert.deepEqual(keys(/grow/), [], 'no weapon or talent to make bigger yet'); assert.deepEqual(E.cardPool(s, 'hero').filter((c) => c.kind === 'grow').map((c) => c.key), ['grow:N', 'grow:W', 'grow:E', 'grow:S'], 'the white dice are in the Hero deck'); const c = deal(s, 'dice', 'weapon:sword'); assert.deepEqual([0, 1, 2].map((i) => E.dieAfter(s, c, i, 'NW').size), [4, 6, 8]); assert.equal(E.dieAfter(s, c, 0, 'SW'), null, 'a sword never goes in a talent corner'); const sh = deal(s, 'dice', 'weapon:shield'); assert.deepEqual([0, 1, 2].map((i) => E.dieAfter(s, sh, i, 'NW').size), [6, 8, 10]);
  take('weapon:sword', 1, 'NW'); assert.deepEqual(s.dice.NW, { size: 6, weapon: 'sword', metal: -1 }); const two = deal(s, 'dice', 'weapon:sword'); assert.deepEqual(E.sidesFor(s, two), ['NW', 'NE'], 'you always choose the hand'); assert.deepEqual([0, 1, 2].map((i) => E.dieAfter(s, two, i, 'NW')), [{ size: 8, weapon: 'sword', metal: -1 }, { size: 10, weapon: 'sword', metal: -1 }, null], 'a sword on a sword grows it'); take('weapon:shield', 0, 'NW'); assert.deepEqual(s.dice.NW, { size: 8, weapon: 'shield', metal: -1 }, 'traded: one bigger');
  take('weapon:sword', 0, 'NE'); assert.deepEqual(s.dice.NE, { size: 4, weapon: 'sword', metal: -1 }); assert.deepEqual(keys(/weapon|metal/), ['weapon:sword'], 'one shield at most, and special weapons wait'); s.round = D.RUN.specialAt; assert.deepEqual(keys(/weapon|metal/), ['metal:NE', 'metal:NW', 'weapon:axe', 'weapon:dagger', 'weapon:staff', 'weapon:sword', 'weapon:tower']);
  take('metal:NE', 1); assert.equal(s.dice.NE.metal, 1); take('weapon:sword', 0, 'NE'); assert.deepEqual(s.dice.NE, { size: 6, weapon: 'sword', metal: 1 }); s.dice.NE.size = 4; take('weapon:axe', 0, 'NE'); assert.deepEqual(s.dice.NE, { size: 6, weapon: 'axe', metal: 1 }, 'its metal stays'); take('weapon:dagger', 0, 'NW'); assert.deepEqual(s.dice.NW, { size: 10, weapon: 'dagger', metal: 0 }, 'a special weapon is never plainer than Bronze');
  const d = deal(s, 'dice', 'weapon:tower'); assert.deepEqual([0, 1, 2].map((i) => E.dieAfter(s, d, i, 'NW')?.size), [10, undefined, undefined], 'a die at its biggest can still be traded, and never for gold'); assert.equal(E.canTake(s, 0, 1, 'NW'), false); assert.equal(E.canTake(s, 0, 1, 'NE'), true);
  take('talent:magic', 0, 'SE'); take('talent:heal', 0, 'SW'); assert.deepEqual([s.dice.SE, s.dice.SW], [{ size: 4, talent: 'magic' }, { size: 4, talent: 'heal' }]); assert.deepEqual(keys(/talent:(magic|heal)/), [], 'each talent once'); take('talent:gold', 0, 'SE'); assert.deepEqual(s.dice.SE, { size: 6, talent: 'gold' });
});
test('while a hand is bare, one of the three dice cards is always a weapon', () => {
  for (let seed = 1; seed < 80; seed++) { const s = E.newRun({ seed }); s.dice.NW = { size: 4, weapon: 'sword', metal: -1 }; s.phase = 'deck'; s.round = 3; s.picks = [{ from: 1 }]; assert.ok(E.chooseDeck(s, 'dice').cards.some((c) => c.kind === 'weapon')); }
});
test('ten powers from cards and one to begin with, each with five levels, named by number, each one better than the last; three in hand at most', () => {
  const worth = { magic: 1.6, all: 2.2 }; for (const [id, P] of Object.entries(D.POWERS)) { assert.deepEqual([P.cost.length, P.pay.length], [5, 5], id); for (let lv = 1; lv < 5; lv++) { const v = (l) => Object.entries(P.pay[l]).reduce((a, [k, n]) => a + n * (worth[k] || 1), 0) - P.cost[l]; assert.ok(P.cost[lv] >= P.cost[lv - 1] && v(lv) > v(lv - 1), `${id} ${lv + 1} beats ${id} ${lv}`); } assert.ok(P.cost[0] < P.cost[4], `${id} starts cheaper and costs more as it grows`); }
  assert.equal(Object.keys(D.POWERS).length, 11); assert.deepEqual(Object.keys(D.POWERS).filter((k) => D.POWERS[k].starter), D.HERO.powers); assert.deepEqual([0, 4].map((lv) => D.powerName('cleave', lv)), ['Cleave 1', 'Cleave 5']);
  const s = armed(4); s.gold = 900; s.powers = []; const ids = Object.keys(D.POWERS).filter((k) => !D.POWERS[k].starter).slice(0, D.POWER_MAX); assert.equal(D.POWER_MAX, 3); for (const id of ids) { const c = deal(s, 'power', `learn:${id}`); assert.ok(!c.swap, 'there is room'); assert.ok(E.takeCard(s, 0, 0, null)); } assert.deepEqual(E.cardPool(s, 'power').filter((c) => !c.swap).map((c) => c.key).sort(), ids.map((id) => `level:${id}`).sort());
  deal(s, 'power', `level:${ids[0]}`); assert.ok(E.takeCard(s, 0, 1, null)); assert.equal(E.powerInfo(s, ids[0]).name, D.powerName(ids[0], 2)); deal(s, 'power', `level:${ids[0]}`); assert.ok(E.takeCard(s, 0, 1, null)); assert.equal(E.powerInfo(s, ids[0]).name, D.powerName(ids[0], 4)); assert.equal(E.cardPool(s, 'power').some((c) => c.id === ids[0]), false, 'level 5 is the last');
});
test('with three powers in hand a new one takes the place of the one you say, at its level, and gold raises it from there', () => {
  const hand = () => { const s = armed(4); s.gold = 100; s.powers = [{ id: 'press', lv: 2 }, { id: 'counter', lv: 0 }, { id: 'dressing', lv: 4 }]; return s; };
  let s = hand(); deal(s, 'power', 'learn:judgment'); assert.deepEqual(E.sidesFor(s, s.offer.cards[0]), ['press', 'counter', 'dressing']); for (const no of [null, 'judgment', 'cleave', 'NW']) assert.equal(E.canTake(s, 0, 0, no), false, `not in place of ${no}`);
  assert.equal(E.takeCard(s, 0, 0, null), false, 'never without saying which'); assert.ok(E.takeCard(s, 0, 0, 'press')); assert.deepEqual(s.powers, [{ id: 'judgment', lv: 2 }, { id: 'counter', lv: 0 }, { id: 'dressing', lv: 4 }]); assert.equal(s.gold, 100);
  s = hand(); deal(s, 'power', 'learn:judgment'); assert.ok(E.takeCard(s, 0, 2, 'counter')); assert.deepEqual(s.powers[1], { id: 'judgment', lv: 2 }); assert.equal(s.gold, 100 - D.PRICE[2]);
  s = hand(); deal(s, 'power', 'learn:judgment'); assert.equal(E.canTake(s, 0, 1, 'dressing'), false, 'nothing past level 5'); assert.ok(E.canTake(s, 0, 0, 'dressing')); assert.ok(E.cardPool(s, 'power').some((c) => c.key === 'level:counter'));
});
test('three powers in hand: one card is a new one and the rest make yours stronger; when nothing can grow, you may keep what you have', () => {
  for (let seed = 1; seed < 60; seed++) {
    const s = armed(seed); s.gold = 5; s.powers = [{ id: 'press', lv: 2 }, { id: 'counter', lv: 0 }, { id: 'cleave', lv: 1 }]; s.phase = 'deck'; s.picks = [{ from: 1 }]; assert.deepEqual(E.chooseDeck(s, 'power').cards.map((c) => c.kind).sort(), ['learn', 'level', 'level']);
    s.phase = 'deck'; s.offer = null; s.powers.forEach((p) => { p.lv = 4; }); assert.ok(E.decksOpen(s).includes('power'), 'the deck never runs dry'); const o = E.chooseDeck(s, 'power'); assert.deepEqual(o.cards.map((c) => c.kind).sort(), ['keep', 'learn', 'learn']); const was = structuredClone(s.powers); assert.ok(E.takeCard(s, o.cards.findIndex((c) => c.kind === 'keep'))); assert.deepEqual(s.powers, was); assert.equal(s.gold, 5 + D.RUN.keep);
  }
});
test('a run put down with four powers, or with an old card on the table, carries on', () => {
  const s = armed(8); s.round = 15; s.powers = ['cleave', 'press', 'counter', 'judgment'].map((id) => ({ id, lv: 3 })); s.phase = 'card'; s.picks = [{ from: 1 }]; s.offer = { deck: 'power', cards: [{ key: 'level:press', kind: 'level', id: 'press', w: 1.3, steps: [{ lv: 3 }] }] }; const back = E.carryOn(JSON.parse(JSON.stringify(s))); assert.equal(back.powers.length, 4); assert.ok(E.takeCard(back, 0, 0)); E.roll(back); back.magic = 20; for (const p of back.powers) assert.ok(E.usePower(back, p.id));
  back.phase = 'deck'; back.picks = [{ from: 1 }]; const o = E.chooseDeck(back, 'power'); const i = o.cards.findIndex((c) => c.swap); assert.ok(E.takeCard(back, i, 0, 'press')); assert.equal(back.powers.length, 4); assert.ok(!back.powers.some((p) => p.id === 'press'));
});
test('healing with magic, once it opens: as often as you can pay, never past full, and never when the dice already do it', () => {
  const s = armed(1); assert.equal(E.mend(s), 0, 'not before the roll'); set(s, { NW: 1, W: 2, N: 2, C: 6, E: 2, S: 2 }); s.magic = 5; s.hp = s.maxHp; assert.equal(E.mend(s), 0, 'not at full health'); assert.equal(s.magic, 5);
  s.hp = 40; const { cost, heal } = D.BASICS.mend; assert.equal(E.mend(s), heal); assert.equal(E.mend(s), heal); assert.equal(s.hp, 40 + heal * 2); assert.equal(s.magic, 5 - cost * 2); assert.equal(E.mend(s), 0, 'not without the magic');
  s.magic = 9; s.hp = s.maxHp - 1; assert.equal(E.mend(s), 1); set(s, { NW: 1, W: 1, N: 1, C: 6, E: 2, S: 2 }); s.hp = s.maxHp - 2; assert.equal(E.mend(s), 0, 'the head and a hand already heal 2'); assert.equal(s.magic, 9 - cost);
});
test('the heart turns one up or one down, once a turn, and stops at the ends of the die', () => {
  const s = armed(1); set(s, { NW: 2, W: 3, NE: 1, N: 4, C: 5, E: 3, S: 4 }); s.magic = 9; const { cost } = D.BASICS.heart; assert.equal(E.heartTo(s, 1), 6); assert.ok(E.turnHeart(s, -1)); assert.equal(s.board.C, 4); assert.equal(s.magic, 9 - cost); assert.ok(E.tally(s).combos.some((x) => x.kind === 'triple' && x.of === 4));
  assert.equal(E.turnHeart(s, 1), false, 'once a turn'); assert.equal(s.board.C, 4); const pv = E.preview(s); E.lockIn(s); assert.equal(s.hp, pv.hp);
  const e = armed(1); set(e, { NW: 2, W: 3, NE: 1, N: 4, C: 6, E: 3, S: 4 }); e.magic = 9; assert.equal(E.turnHeart(e, 1), false, 'no seven'); assert.equal(e.magic, 9); e.board.C = 1; assert.equal(E.heartTo(e, -1), null); e.magic = cost - 1; assert.equal(E.turnHeart(e, 1), false);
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
    if (s.phase === 'deck') { const o = E.chooseDeck(s, E.decksOpen(s)[seed % E.decksOpen(s).length]); assert.ok(E.takeCard(s, 0, 0, E.sidesFor(s, o.cards[0]).at(-1))); t--; continue; }
    E.roll(s); if (s.powers.length) E.usePower(s, s.powers[0].id); const p = E.preview(s); const before = s.stats.taken; const ev = E.lockIn(s);
    assert.equal(s.hp, p.hp); assert.equal(s.stats.taken - before, p.taken); assert.deepEqual(ev.filter((e) => e.t === 'fall').map((e) => e.uid), p.dies ? [] : p.falls); } }
});
test('the same seed and the same taps make the same run, through a save', () => {
  const play = (save) => { let s = E.newRun({ seed: 77 }); for (let i = 0; i < 60 && s.phase !== 'over'; i++) { if (save) s = JSON.parse(JSON.stringify(s)); if (s.phase === 'deck') { const o = E.chooseDeck(s, E.decksOpen(s)[0]); assert.ok(E.takeCard(s, 0, 0, E.sidesFor(s, o.cards[0])[0])); } else if (s.phase === 'roll') E.roll(s); else E.lockIn(s); } return [s.round, s.hp, s.score, s.gold, s.dice]; };
  assert.deepEqual(play(true), play(false));
});
test('clearing the table brings the next monster at once; a full table makes the next one wait', () => {
  const s = E.newRun({ seed: 3 }); for (const f of s.foes) { f.hp = 1; f.traits = {}; } E.roll(s); s.mods.all = 99; const r = s.round; const ev = E.lockIn(s);
  assert.ok(ev.some((e) => e.t === 'clear')); assert.equal(s.foes.length, 1); assert.equal(s.round, r + 1); assert.equal(s.phase, 'deck');
  for (const round of [8, 12, 20]) { const q = four(round); q.clock = 1; E.roll(q); const e2 = E.lockIn(q); assert.ok(e2.some((e) => e.t === 'full')); assert.equal(q.foes.length, 4); assert.equal(q.round, round + 1); }
});
const four = (round, at = {}) => { const q = E.newRun({ seed: 4 }); q.round = round; q.clock = 2; q.hp = q.maxHp = 9999; while (q.foes.length < 4) q.foes.push({ ...structuredClone(q.foes[0]), uid: 100 + q.foes.length }); for (const f of q.foes) { f.hp = f.maxHp = 9999; f.traits = {}; f.bonus = 2; } return Object.assign(q, at); };
test('four together unite: a turn of warning, then 4 harder, then 8, then 12, and it is over the very turn one falls', () => {
  const sum = (s) => s.foes.reduce((a, f) => a + E.hitOf(s, f), 0); const bare = (s) => s.foes.reduce((a, f) => a + f.roll + 2, 0);
  for (const round of [4, 15, 21]) { const q = four(round); assert.equal(sum(q), 4 * (q.foes[0].bonus) + q.foes.reduce((a, f) => a + f.roll, 0), 'nothing on the turn the fourth one shows up');
    for (const n of [4, 8, 12]) { E.roll(q); const ev = E.lockIn(q); assert.deepEqual(ev.filter((e) => e.t === 'unite'), [{ t: 'unite', n }]); assert.equal(sum(q) - bare(q), n); assert.ok(q.foes.every((f) => f.bonus === 2), 'it is not theirs to keep'); }
    const weak = q.foes[0]; weak.hp = 1; E.setTarget(q, weak.uid); E.roll(q); q.mods.block = 0; const ev = E.lockIn(q); const hits = ev.filter((e) => e.t === 'foe'); assert.equal(hits.length, 3); assert.ok(hits.every((e) => e.n <= D.MONSTERS[D.RUN.first].die + 2 + 0), 'the three left hit alone again'); assert.equal(q.united, 0); assert.ok(!ev.some((e) => e.t === 'unite')); }
  const three = four(9); three.foes.pop(); three.clock = 1; E.roll(three); const ev = E.lockIn(three); assert.deepEqual([three.foes.length, ev.filter((e) => e.t === 'four').length, ev.filter((e) => e.t === 'unite').length], [4, 1, 0], 'the fourth one comes: a warning first');
  const queen = four(25, { united: 3 }); queen.foes[0].last = true; assert.equal(E.unitedOn(queen), 0, 'the Queen needs nobody'); const old = four(15); delete old.united; assert.equal(E.unitedOn(old), 0, 'a run saved before this rule');
});
test('new monsters hit harder act by act, and act three starts as a hill and not a step', () => {
  const hit = (round) => { const a = Object.entries(D.MONSTERS).filter(([, m]) => m.lv === E.levelOf(round) && !m.solo).map(([id, m]) => (m.die + 1) / 2 + E.hitPlus(id, round)); return a.reduce((x, y) => x + y, 0) / a.length; };
  for (let r = 8; r <= 18; r++) { const up = hit(r) - hit(r - 1); assert.ok(up >= 0 && up < 2, `round ${r}: ${up}`); } assert.deepEqual(D.RUN.ease, { 13: 3, 14: 3, 15: 2, 16: 1 });
});
test('a fall leaves one thing to try next time, out of that very run, and a win leaves none', () => {
  const over = (keys, more = {}) => { const s = E.newRun({ seed: 9 }); Object.assign(s, { phase: 'over', round: 15, maxHp: 60, taken: keys.map((key) => ({ round: 3, key, step: 0 })), gold: 0, magic: 0, freeLeft: 0, board: null, killer: { id: 'ogre', name: 'Hill Ogre' } }, more); return E.tipFor(s); };
  const dice = ['weapon:sword', 'talent:atk', 'grow:NW', 'metal:NW', 'grow:SW']; assert.match(over([...dice, 'grow:N']), /Power cards/, 'a bigger head is a Hero card'); const mixed = [...dice, 'boon:edge', 'learn:cleave'];
  assert.match(over(dice), /Mix in Hero and Power cards/); assert.match(over([...dice, 'keep']), /Mix in/); assert.match(over([...dice, 'learn:cleave']), /Hero cards/); assert.match(over([...dice, 'boon:edge']), /Power cards/); assert.match(over(['weapon:sword', 'boon:edge', 'boon:skin', 'boon:heart', 'level:strike', 'learn:rally']), /more Dice cards/);
  assert.match(over(mixed, { gold: 100 }), /You had 100 left/); assert.match(over(mixed, { magic: 4 }), /Use your magic/); assert.match(over(mixed, { freeLeft: 2 }), /You had 2 left/);
  assert.equal(over(mixed), D.TRAITS.slam.aim); assert.match(over(mixed, { killer: { id: D.RUN.boss } }), /Clear her little ones/); assert.match(over(dice, { maxHp: 50 }), /Max Health card.*only 50/, 'the health you began with comes before anything else'); assert.doesNotMatch(over(dice, { maxHp: 50, round: 5 }), /Max Health/, 'but not so early that nobody has more'); assert.match(over(mixed, { killer: null }), /Finish one/); assert.equal(over(['weapon:sword', 'an old card', ...dice]), D.TRAITS.slam.aim, 'cards it does not know are not counted');
  const s = E.newRun({ seed: 9 }); while (s.foes.length < 4) s.foes.push({ ...structuredClone(s.foes[0]), uid: 90 + s.foes.length }); const left = structuredClone(s.foes); Object.assign(left[1], { name: 'Big Mungo', maxHp: 185, hp: 16 }); assert.match(over(mixed, { foes: left, gold: 300 }), /weak ones. Big Mungo had only 16 health left/); assert.match(over(mixed, { foes: s.foes }), /Table full/); assert.doesNotMatch(over(mixed, { foes: s.foes, round: 21 }), /Table full/);
  assert.equal(over(dice, { won: true }), ''); assert.equal(over(dice, { phase: 'roll' }), ''); assert.ok(!('tip' in E.endOf(s)));
});
test('beat one at a full table and the next is two whole turns away, until the last act', () => {
  const at = (round, up, clock, falls = 1) => { const q = E.newRun({ seed: 4 }); q.round = round; q.hp = q.maxHp = 9999; while (q.foes.length < up) q.foes.push({ ...structuredClone(q.foes[0]), uid: 100 + q.foes.length }); q.foes.forEach((f, i) => { f.hp = f.maxHp = i < falls ? 1 : 9999; f.traits = {}; }); q.clock = clock; q.next = 'ogre'; E.roll(q); q.mods.all = 5; return [q, E.lockIn(q)]; };
  for (const round of [8, 14, 18]) for (const clock of [1, 2]) { const [q, ev] = at(round, 4, clock); assert.deepEqual(ev.filter((e) => e.t === 'breather'), [{ t: 'breather', turns: D.RUN.clock }]); assert.deepEqual([q.foes.length, q.clock, q.round], [3, D.RUN.clock, round]); assert.ok(!ev.some((e) => ['arrive', 'unite', 'full'].includes(e.t))); }
  for (const [round, up, falls, why] of [[19, 4, 1, 'the last act stays hard'], [12, 3, 1, 'the table was not full'], [12, 4, 0, 'nobody fell'], [12, 4, 4, 'the table is clear, so they come at once']]) { const [q, ev] = at(round, up, 1, falls); assert.ok(!ev.some((e) => e.t === 'breather'), why); assert.equal(q.round > round, true, why); }
});
test('gold buys a bigger step, never a second card; a boss pays one card from each deck', () => {
  const s = E.newRun({ seed: 5 }); s.phase = 'deck'; s.gold = 200; s.picks = [1, 2, 3].map(() => ({ from: 9, each: true })); const got = [];
  while (s.phase === 'deck') { const open = E.decksOpen(s); got.push(open.length); const o = E.chooseDeck(s, open[0]); const g = s.gold; const i = o.cards.findIndex((c) => c.steps[1]); assert.ok(E.takeCard(s, Math.max(0, i), i < 0 ? 0 : 1, E.sidesFor(s, o.cards[Math.max(0, i)])[0])); assert.equal(g - s.gold, i < 0 ? 0 : 30); }
  assert.deepEqual(got, [3, 2, 1]); assert.equal(s.phase, 'roll');
});
test('every monster has art, a trait with words, and a level', () => { for (const m of Object.values(D.MONSTERS)) { if (m.id !== D.RUN.first) assert.ok(D.TRAITS[Object.keys(m.traits)[0]]); assert.ok(m.lv >= 1 && m.lv <= 4); if (m.traits.call) assert.ok(D.MONSTERS[m.helper]); } });
test('shields meet the drainers first, then the hardest hitter', () => {
  const s = armed(2); const f = (uid, roll, traits) => ({ ...structuredClone(s.foes[0]), uid, roll, bonus: 0, traits, hp: 99, maxHp: 99, slamIn: 0, callIn: 0 });
  s.foes = [f(1, 5, {}), f(2, 9, {}), f(3, 4, { drain: 99 })]; s.magic = 9; set(s, { NW: 2, W: 1, N: 1, C: 1, E: 1, S: 3 }); s.mods = { block: 12 }; s.target = 1; const ev = E.lockIn(s);
  assert.ok(s.magic >= 9 && !ev.some((e) => e.t === 'drain'), 'the drainer was stopped');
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
test('magic saves up to 20, and a run begun when it was 10 gets the room when it carries on', () => {
  const s = armed(3); assert.deepEqual([D.HERO.maxMagic, s.maxMagic], [20, 20]); const board = { NW: 1, W: 3, N: 3, C: 6, E: 3, S: 3 }; set(s, board); s.hp = s.maxHp = 9999; s.magic = 15; E.lockIn(s); assert.equal(s.magic, 20, 'never past the limit');
  for (const extra of [0, 5]) { const old = armed(3); delete old.magicBase; old.maxMagic = 10 + extra; old.magic = 7; const now = E.carryOn(JSON.parse(JSON.stringify(old))); assert.deepEqual([now.maxMagic, now.magic], [20 + extra, 7]); assert.equal(E.carryOn(now).maxMagic, 20 + extra, 'only once'); }
});
test('Big Mungo is hungry: every other monster that falls makes him hit harder, and he says so', () => {
  const s = armed(6); const f = s.foes[0]; const mk = (uid, id, hp, more) => ({ ...structuredClone(f), uid, id, name: D.MONSTERS[id].name, hp, maxHp: 200, traits: { ...D.MONSTERS[id].traits }, faded: false, roll: 1, bonus: 0, slamIn: 0, ...more }); s.hp = s.maxHp = 999; s.clock = 2;
  const board = { NW: 3, NE: 2, W: 2, E: 4, N: 1, S: 1, C: 1 }; s.foes = [mk(1, 'mungo', 200), mk(2, 'puffball', 1)]; set(s, board); assert.ok(E.setTarget(s, 2)); let ev = E.lockIn(s); const m = () => s.foes.find((x) => x.uid === 1); const n = D.MONSTERS.mungo.traits.hungry;
  assert.deepEqual([m().bonus, m().fed], [n, 1]); assert.deepEqual(ev.filter((e) => e.t === 'feed').map((e) => [e.uid, e.n]), [[1, n]]); assert.match(E.foeNow(m(), s).hungry, /once/);
  s.phase = 'shape'; s.picks = []; s.foes = [m(), mk(3, 'puffball', 150)]; set(s, board); E.setTarget(s, 3); ev = E.lockIn(s); assert.equal(m().bonus, n, 'nobody fell, so he goes without'); assert.ok(!ev.some((e) => e.t === 'feed'));
  const old = JSON.parse(JSON.stringify(s)); old.foes[0].traits = { lump: 1 }; assert.ok(D.TRAITS[Object.keys(E.carryOn(old).foes[0].traits)[0]], 'one already standing in a saved run still has words');
});
test('every trait says what it does and why it matters when you choose who to hit', () => {
  for (const [id, t] of Object.entries(D.TRAITS)) { assert.ok(t.name && t.text(3), id); assert.ok(typeof t.aim === 'string' && t.aim.length > 12 && t.aim.length < 62, `${id}: a short reason`); }
  for (const k of Object.values(D.SYMS)) assert.equal(k.aim, undefined); for (const M of Object.values(D.MONSTERS)) for (const id of Object.keys(M.traits)) assert.ok(D.TRAITS[id], `${M.name}: ${id}`);
});
test('a monster you finish does not hit back that turn', () => {
  const s = armed(4); set(s, { NW: 4, W: 4, N: 1, C: 5, E: 1, S: 1, NE: 1 }); s.foes[0].hp = 1; s.foes[0].traits = {}; const hp = s.hp = 30; E.setTarget(s, s.foes[0].uid); const P = E.preview(s); assert.equal(P.taken, 0); E.lockIn(s); assert.ok(s.hp >= hp);
});
test('a heart of 6 helps attack dice only: red weapon sides and the Battle Die, never a hand', () => {
  const s = armed(5); const up = D.HEART[1].colour; const base = { NW: 4, W: 2, NE: 2, E: 1, N: 1, S: 1 }; set(s, { ...base, C: 6 }); let T = E.tally(s); assert.equal(T.atk, 4 + 2 + up); assert.deepEqual(T.from.filter((x) => x.why === 'heart').map((x) => x.slot), ['NW']);
  s.dice.SW = { size: 4, talent: 'atk' }; set(s, { ...base, C: 6, SW: 3 }); T = E.tally(s); assert.equal(T.atk, 4 + 2 + 3 + up * 2); delete s.dice.NW; delete s.dice.SW; set(s, { W: 2, NE: 2, E: 1, N: 1, S: 1, C: 6 }); T = E.tally(s); assert.equal(T.atk, 2, 'a bare hand still punches'); assert.ok(!T.from.some((x) => x.why === 'heart'));
});
test('a straight names its dice from the lowest number up, for the screen to light in order', () => {
  const s = armed(6); set(s, { NW: 3, W: 1, N: 2, C: 5, E: 4, S: 4, NE: 1 }); const r = E.tally(s).combos.find((c) => c.kind === 'straight'); assert.deepEqual([r.length, r.n, r.slots.map((k) => s.board[k])], [5, D.STRAIGHT[5], [1, 2, 3, 4, 5]]); assert.equal(new Set(r.slots).size, 5);
});
test('a double kill fills your magic, and shows before you lock in; one kill does not', () => {
  const two = (b) => { const s = armed(5); s.magic = 3; const f = s.foes[0]; Object.assign(f, { hp: 5, maxHp: 60, traits: {}, roll: 1, bonus: 0 }); s.foes.push({ ...structuredClone(f), uid: 900, hp: b }); s.target = f.uid; s.dice.SW = { size: 4, talent: 'splash' }; set(s, { NW: 4, W: 2, NE: 2, E: 1, N: 1, S: 1, C: 1, SW: 4 }); return s; };
  let s = two(4); let p = E.preview(s); assert.equal(p.falls.length, 2); assert.equal(p.magic, s.maxMagic); let ev = E.lockIn(s); const m = ev.find((e) => e.t === 'multi'); assert.equal(m.count, 2); assert.equal(s.magic, s.maxMagic); assert.equal(s.stats.multis, 1);
  assert.ok(ev.findIndex((e) => e.t === 'multi') < ev.findIndex((e) => e.t === 'fall'), 'the cheer comes before the gold'); s = two(40); p = E.preview(s); assert.equal(p.falls.length, 1); assert.ok(p.magic < s.maxMagic); ev = E.lockIn(s); assert.ok(!ev.some((e) => e.t === 'multi'));
});
test('when your target falls the game aims at a real monster, not at a helper that pays nothing', () => {
  const s = armed(6); const f = s.foes[0]; const mk = (uid, hp, more) => ({ ...structuredClone(f), uid, hp, maxHp: 200, traits: {}, faded: false, roll: 1, bonus: 0, slamIn: 0, callIn: 0, helper: false, ...more }); s.foes = [mk(1, 1), mk(2, 40, { helper: true }), mk(3, 142), mk(4, 170)]; s.target = 1; s.clock = 9; s.hp = 50;
  set(s, { NW: 2, W: 2, N: 1, C: 1, E: 1, S: 4 }); E.lockIn(s); assert.equal(s.foes.some((x) => x.uid === 1), false); assert.equal(s.target, 3); assert.equal(E.setTarget(s, 2), true, 'you may still choose it');
  s.foes = s.foes.filter((x) => x.helper); s.phase = 'roll'; E.roll(s); assert.equal(s.target, 2, 'unless it is all there is');
});
test('only a straight carries leftover damage on, to the one monster the game would aim at next', () => {
  const make = (board, foes) => { const s = armed(6); const f = s.foes[0]; s.foes = foes.map((x, i) => ({ ...structuredClone(f), uid: i + 1, maxHp: 200, traits: {}, faded: false, roll: 1, bonus: 0, slamIn: 0, callIn: 0, helper: false, ...x })); s.target = 1; s.clock = 9; s.hp = 50; s.mods = {}; s.dice.NW = { size: 8, weapon: 'sword', metal: D.BASIC }; s.dice.NE = { size: 8, weapon: 'sword', metal: D.BASIC }; for (const k of ['N', 'W', 'E', 'S']) s.dice[k] = { size: 6 }; for (const k of ['SW', 'SE']) delete s.dice[k]; set(s, board); return s; };
  const run = { NW: 6, W: 1, N: 2, C: 3, E: 4, S: 1, NE: 5 }; const dull = { NW: 6, W: 1, N: 2, C: 3, E: 1, S: 1, NE: 6 }; const foes = [{ hp: 3 }, { hp: 90 }, { hp: 60 }, { hp: 20, helper: true }]; const hp = (s, uid) => s.foes.find((f) => f.uid === uid)?.hp;
  const s = make(run, foes); const T = E.tally(s); assert.equal(T.combos.find((c) => c.kind === 'straight').length, 6); const over = T.atk + T.pierce - 3; const pv = E.preview(s); assert.deepEqual(pv.spill, { uid: 3, from: 1, n: over }); const ev = E.lockIn(s); assert.deepEqual(ev.filter((e) => e.t === 'spill').map((e) => [e.uid, e.from, e.n]), [[3, 1, over]]); assert.deepEqual([hp(s, 1), hp(s, 2), hp(s, 3), hp(s, 4)], [undefined, 90, 60 - over, 20]);
  const d = make(dull, foes); assert.ok(!E.tally(d).combos.some((c) => c.kind === 'straight')); assert.equal(E.preview(d).spill, null); E.lockIn(d); assert.deepEqual([hp(d, 2), hp(d, 3), hp(d, 4)], [90, 60, 20], 'any other blow loses it');
  const a = make(run, [{ hp: 3 }, { hp: 60, traits: { armour: 8 } }]); assert.equal(E.preview(a).spill.n, over - 8, 'its Shields still count'); const past = make(run, [{ hp: 3 }, { hp: 20, traits: { armour: 8 } }, { hp: 60 }]); assert.equal(E.preview(past).spill.uid, 3, 'so it goes on to one it can hurt'); const two = make(run, [{ hp: 3 }, { hp: 2 }, { hp: 60 }]); two.magic = 0; const e2 = E.lockIn(two); assert.ok(e2.some((e) => e.t === 'multi'), 'two in one turn is a double kill'); assert.equal(hp(two, 3), 60, 'and there it stops');
  const last = make(run, [{ hp: 200 }, { hp: 60 }]); assert.equal(E.preview(last).spill, null, 'nothing is left over until the target falls'); const faint = make(run, [{ hp: 3 }, { hp: 60, faded: true, traits: { fade: 1 } }]); assert.equal(E.preview(faint).spill, null);
});
test('no press of a power is worth more than a good board, and none is so cheap that all three go every turn', () => {
  for (const [id, P] of Object.entries(D.POWERS)) { assert.ok(P.cost.every((c, lv) => c >= (id === 'press' && lv < 2 ? 1 : 2)), `${P.name} is too cheap`); for (const p of P.pay) assert.ok((p.atk || 0) + (p.pierce || 0) + (p.block || 0) + (p.heal || 0) <= 20, `${P.name} is too strong`); }
});
test('a run saved before double kills were counted can still have one', () => { const s = armed(5); delete s.stats.multis; const f = s.foes[0]; Object.assign(f, { hp: 1, traits: {}, roll: 1 }); s.foes.push({ ...structuredClone(f), uid: 901 }); s.target = f.uid; s.mods = {}; set(s, { NW: 4, W: 2, NE: 2, E: 1, N: 1, S: 1, C: 1 }); s.mods = { splash: 5 }; E.lockIn(s); assert.equal(s.stats.multis, 1); });
test('the one-file game for playtesters is up to date (if not: node survivor/tools/pack.mjs)', async () => { const { readFileSync } = await import('node:fs'); const { pack } = await import('../tools/pack.mjs'); assert.ok(readFileSync(new URL('../playtest/questdice-playtest.js', import.meta.url), 'utf8') === pack()); });
test('a card that says every turn begins with the turn you take it', () => {
  for (const [id, seen] of [['quick', (s) => s.freeLeft], ['spring', (s) => s.magic]]) { const s = armed(9); s.magic = 5; s.phase = 'card'; s.picks = [{ from: 0, foe: 'wolf', each: false }]; const c = E.cardPool(s, 'hero').find((x) => x.id === id); s.offer = { deck: 'hero', cards: [c] }; const was = seen(s); assert.ok(E.takeCard(s, 0, 0)); assert.equal(seen(s), was + c.steps[0].n, id); }
});
test('the game does not aim for you at a monster that attack passes through', () => {
  const s = armed(4); const f = s.foes[0]; Object.assign(f, { hp: 60, maxHp: 60, traits: { fade: 1 }, faded: false }); s.foes.push({ ...structuredClone(f), uid: 950, traits: {}, hp: 90, maxHp: 90 }); s.target = f.uid; s.clock = 9; set(s, { NW: 1, W: 1, NE: 1, E: 1, N: 1, S: 1, C: 1 }); E.lockIn(s); assert.ok(s.foes.find((x) => x.uid === f.uid).faded); assert.equal(s.target, 950); assert.ok(E.setTarget(s, f.uid), 'you may still choose it');
});
// Monsters side by side with nothing special about them, unless you say so
const line = (s, ...list) => { const f = s.foes[0]; s.foes = list.map((x, i) => ({ ...structuredClone(f), uid: 700 + i, traits: {}, faded: false, slamIn: 0, callIn: 0, maxHp: 99, ...x })); s.target = 700; s.clock = 9; s.phase = 'shape'; };
test('what a blow did not need is lost: only splash and powers reach the others', () => {
  const s = armed(4); set(s, { NW: 1, W: 1, NE: 1, E: 1, N: 1, S: 1, C: 1 }); s.mods = {}; const base = E.tally(s); assert.equal(base.splash, 0); s.mods = { atk: 40 - base.atk - base.pierce };
  line(s, { hp: 10 }, { hp: 60 }, { hp: 20 }); const p = E.preview(s); assert.deepEqual(s.foes.map((f) => p.foes[f.uid]), [0, 60, 20]); const ev = E.lockIn(s); assert.deepEqual(ev.filter((e) => 'left' in e).map((e) => [e.t, e.uid, e.n]), [['hit', 700, 10]]); assert.equal(s.stats.best, 10);
});
test('clear the table from round 8 on, and two come', () => {
  for (const [round, come] of [[D.RUN.pair - 2, 1], [D.RUN.pair - 1, 2], [D.RUN.pair + 4, 2]]) { const s = armed(6); s.round = round; line(s, { hp: 1 }); s.phase = 'roll'; E.roll(s); s.mods = { all: 50 }; const ev = E.lockIn(s); assert.equal(ev.filter((e) => e.t === 'arrive').length, come, `round ${round}`); assert.equal(s.foes.length, come); assert.equal(s.round, round + come); assert.equal(!!ev.find((e) => e.t === 'clear').two, come === 2); }
});
test('no power is simply a better copy of another at any level', () => {
  for (const [a, A] of Object.entries(D.POWERS)) for (const [b, B] of Object.entries(D.POWERS)) if (a !== b) for (let lv = 0; lv < 5; lv += 1) { // pierce is attack that armor cannot stop
    const worth = (P) => { const { pierce = 0, atk = 0, ...rest } = P.pay[lv]; return { hit: atk + pierce, pierce, ...rest, ...(P.counter ? { counter: 1 } : {}) }; }; const x = worth(A); const y = worth(B);
    assert.ok(A.cost[lv] > B.cost[lv] || Object.entries(y).some(([k, n]) => n > (x[k] || 0)), `${a} does everything ${b} does at level ${lv + 1}, for no more magic`); }
});

// ------------------------------------------------------------------ beating the game
test('four acts, one for each monster deck, and the last round is the finale', () => {
  assert.equal(D.RUN.levelAt.length, 4); assert.deepEqual([1, 6, 7, 12, 13, 18, 19, 24, 25].map(E.actName), ['Act 1', 'Act 1', 'Act 2', 'Act 2', 'Act 3', 'Act 3', 'Act 4', 'Act 4', 'Finale']);
  for (let r = 1; r < D.RUN.finish; r += 1) assert.equal(E.actName(r), `Act ${E.levelOf(r)}`);
});
const at = (round, ...foes) => { const s = armed(6); s.round = round; s.hp = s.maxHp = 500; line(s, ...foes); s.phase = 'roll'; return s; };
test('the Ember Queen comes in the last round and lands on everyone else: only you and her, and nobody after', () => {
  assert.ok(D.MONSTERS[D.RUN.boss].solo, 'and she is seen nowhere before'); for (const n of [1, 2, 4]) {
    const s = at(D.RUN.finish - 1, ...Array.from({ length: n }, (_, i) => ({ hp: 900 + i }))); s.next = D.RUN.boss; s.clock = 1; const all = s.foes.map((f) => f.uid); E.roll(s); s.mods = {}; const { gold, score } = s; const T = E.tally(s); const ev = E.lockIn(s);
    assert.equal(s.round, D.RUN.finish); assert.equal(E.bossOf(s).id, D.RUN.boss); assert.deepEqual([s.next, s.clock], [null, null]); assert.equal(s.foes.length, 1); assert.equal(s.target, s.foes[0].uid); assert.deepEqual([s.gold, s.score, s.picks.length], [gold + T.gold, score + T.gold, 0], 'they pay nothing'); assert.ok(!ev.some((e) => e.t === 'unite'));
    assert.deepEqual(ev.find((e) => e.t === 'arrive').flat, all); for (let i = 0; i < 6; i++) { s.hp = 500; s.foes.forEach((f) => { f.hp = 9999; }); E.roll(s); s.mods = {}; E.lockIn(s); } assert.equal(s.round, D.RUN.finish); assert.equal(s.foes.filter((f) => !f.young).length, 1, 'nobody but her own little ones');
  }
  const s = at(D.RUN.finish - 1, { hp: 1 }); s.next = D.RUN.boss; E.roll(s); s.mods = { all: 50 }; const ev = E.lockIn(s); assert.equal(ev.filter((e) => e.t === 'arrive').length, 1); assert.equal(!!ev.find((e) => e.t === 'clear').two, false, 'clear the table before her and she comes at once');
  const q = at(D.RUN.finish - 2, { hp: 1 }); q.next = 'ogre'; E.roll(q); q.mods = { all: 50 }; E.lockIn(q); assert.deepEqual([q.round, q.foes.map((f) => f.id), q.next], [D.RUN.finish - 1, ['ogre'], D.RUN.boss], 'never two at once here: the Queen would land on the first of them');
});
test('when the Queen falls you have won, at once, and it shows before you lock in', () => {
  const s = at(D.RUN.finish, { hp: 5 }, { hp: 400 }); s.foes[0].last = true; s.foes[1].bonus = 900; s.next = null; s.clock = null; s.hp = 3; E.roll(s); s.mods = { atk: 50 }; const made = s.gold; const p = E.preview(s); assert.deepEqual([p.wins, p.dies, p.taken], [true, false, 0]); const T = E.tally(s); const ev = E.lockIn(s);
  assert.deepEqual([s.phase, s.won, s.picks.length, ev.at(-1).t], ['over', true, 0, 'won']); assert.ok(!ev.some((e) => e.t === 'foe')); assert.ok(s.hp >= 3); assert.equal(s.score, made + T.gold + ev.find((e) => e.t === 'fall').gold); const end = E.endOf(s); assert.deepEqual([end.won, end.home, end.killer], [true, s.gold, null]);
  const q = at(D.RUN.finish, { hp: 400 }, { hp: 5 }); q.foes[0].last = true; q.next = null; q.clock = null; E.roll(q); q.mods = { all: 50 }; assert.equal(E.preview(q).wins, false); E.lockIn(q); assert.notEqual(q.phase, 'over', 'only she ends it');
});
test('your score is the gold you have: dice and monsters fill the purse, every upgrade you pay for comes out of it', () => {
  const s = at(12, { hp: 900 }); E.roll(s); s.mods = { gold: 38 }; const T = E.tally(s); let gold = s.gold; E.lockIn(s); assert.deepEqual([s.gold, s.score], [gold + T.gold, gold + T.gold]);
  const f = s.foes[0]; s.foes = [f, { ...structuredClone(f), uid: 880, hp: 900 }]; Object.assign(f, { hp: 1, traits: {}, bonus: 0 }); s.target = f.uid; s.phase = 'roll'; E.roll(s); s.mods = { atk: 9 }; const G = E.tally(s).gold; gold = s.gold; const fell = E.lockIn(s).find((e) => e.t === 'fall'); assert.equal(fell.gold, f.gold); assert.deepEqual([s.gold, s.score], [gold + G + fell.gold, gold + G + fell.gold]);
  s.phase = 'deck'; s.picks = [{ from: 1 }]; s.gold = 100; E.chooseDeck(s, 'hero'); const i = s.offer.cards.findIndex((c) => c.steps[1]); assert.ok(i >= 0); assert.ok(E.takeCard(s, i, 1)); assert.deepEqual([s.gold, s.score], [70, 70]);
});
test('once the Queen has landed no more gold is added: you fight her for what you carry, and a fall loses it', () => {
  const s = queen(); assert.ok(s.sealed); s.gold = s.score = 321; s.purse = 18; s.picks = []; let rolled = 0;
  for (let i = 0; i < 12; i++) { s.phase = 'roll'; s.picks = []; E.roll(s); s.board.N = 4; s.board.C = 4; s.mods = { gold: 6, all: i % 3 ? 0 : 60 }; E.bossOf(s).hp = 500; rolled++; const T = E.tally(s); assert.equal(T.gold, 0); assert.ok(!T.from.some((x) => x.sym === 'gold')); const ev = E.lockIn(s); assert.ok(ev.filter((e) => e.t === 'fall').every((e) => e.gold === 0)); assert.deepEqual([s.gold, s.score], [321, 321]); } assert.equal(rolled, 12); assert.ok(!s.brood.includes('goldbelly'), 'no golden egg: gold is worth nothing here');
  const w = structuredClone(s); w.phase = 'roll'; E.roll(w); E.bossOf(w).hp = 1; E.setTarget(w, E.bossOf(w).uid); w.mods = { all: 50 }; E.lockIn(w); assert.ok(w.won); const won = E.endOf(w); assert.deepEqual([w.gold, won.score, won.made, won.home, won.lost], [321, 321, 321, 321, 0]);
  const l = structuredClone(s); l.phase = 'roll'; l.hp = 1; E.roll(l); E.bossOf(l).bonus = 900; l.mods = {}; E.lockIn(l); assert.equal(l.phase, 'over'); const fell = E.endOf(l); assert.deepEqual([fell.won, fell.score, fell.home, fell.lost], [false, 0, 0, 321]);
  const c = queen(); c.gold = 200; c.phase = 'deck'; c.picks = [{ from: 1 }]; E.chooseDeck(c, 'hero'); const i = c.offer.cards.findIndex((x) => x.steps[1]); assert.ok(E.takeCard(c, i, 1)); assert.equal(c.score, 170, 'a card won on the way to her can still be paid for');
  const old = queen(); delete old.sealed; old.phase = 'roll'; old.picks = []; E.roll(old); old.board.N = 4; old.mods = {}; assert.ok(E.tally(old).gold > 0, 'a battle with her that was saved before this rule ends the way it began');
});
test('in the last act the next monster is a boss only when there is room for one more boss', () => {
  for (const [round, up, boss] of [[19, 0, true], [19, 1, false], [22, 1, false], [24, 0, true], [24, 1, false]]) { const s = at(round - 2, ...Array.from({ length: up + 1 }, () => ({ hp: 900 }))); s.foes.forEach((f, i) => { f.lv = i < up ? 4 : 3; f.id = 'x'; }); s.next = 'ogre'; s.plated = { 4: 1 }; s.clock = 1; E.roll(s); s.mods = {}; E.lockIn(s); assert.equal(s.round, round - 1); assert.equal(D.MONSTERS[s.next].lv === 4, boss, `round ${round} with ${up} standing`); }
});
test('a run begun before the game had an end gets one, and its score becomes the gold it has', () => {
  const old = at(22, { hp: 90 }); for (const k of ['finish', 'won']) delete old[k]; old.score = 4100; old.stats.goldEarned = 512; old.gold = 77; old.next = D.RUN.boss; old.decks[3] = [D.RUN.boss, 'lich']; const s = E.carryOn(JSON.parse(JSON.stringify(old))); assert.deepEqual([s.finish, s.score, s.won], [D.RUN.finish, 77, false]); assert.ok(s.next && s.next !== D.RUN.boss); assert.ok(!s.decks[3].includes(D.RUN.boss));
  const late = at(33, { hp: 90 }); delete late.finish; late.next = 'lich'; const l = E.carryOn(late); assert.deepEqual([l.finish, l.next], [34, D.RUN.boss], 'already past it: she comes next');
});
test('when every dice card would trade a die away, one of them keeps what you have', () => {
  let seen = 0;
  for (let seed = 1; seed < 300; seed++) {
    const s = armed(seed); for (const k of D.SLOTS) s.dice[k] = { ...(s.dice[k] || {}), size: 10 }; s.dice.C = { size: 6 }; Object.assign(s.dice, { NW: { size: 10, weapon: 'sword', metal: 2 }, NE: { size: 10, weapon: 'shield', metal: 2 }, SW: { size: 10, talent: 'magic' }, SE: { size: 10, talent: 'heal' } }); if (seed % 2) s.dice.N.size = 8;
    s.round = 22; s.phase = 'deck'; s.gold = 5; s.picks = [{ from: 1 }]; const { cards } = E.chooseDeck(s, 'dice'); const trades = cards.filter((c) => c.needsSide && c.id !== 'sword').length; const i = cards.findIndex((c) => c.kind === 'keep'); assert.equal(i >= 0, trades === cards.length - (i >= 0 ? 1 : 0), 'only when all of them trade'); assert.ok(cards.length <= D.OFFER);
    if (i < 0) continue; seen += 1; const was = structuredClone(s.dice); assert.ok(E.takeCard(s, i, 0)); assert.deepEqual(s.dice, was); assert.equal(s.gold, 5 + D.RUN.keep); assert.equal(s.phase, 'roll');
  }
  assert.ok(seen > 50, `${seen}`);
  const young = armed(3); young.phase = 'deck'; young.picks = [{ from: 1 }]; assert.ok(!E.chooseDeck(young, 'dice').cards.some((c) => c.kind === 'keep'), 'never while there is something to gain');
});
test('one number short of a straight: it says the number, and only while you could still land it', () => {
  const s = armed(5); for (const k of ['N', 'W', 'E', 'S', 'NW', 'NE']) s.dice[k].size = 8; for (const k of ['SW', 'SE']) delete s.dice[k]; s.webbed = null; s.basics = []; s.magic = 0; s.phase = 'shape'; const at = (b, more = {}) => { set(s, b); s.phase = 'shape'; Object.assign(s, { freeLeft: 1, paidLeft: 0, magic: 0, webbed: null, basics: [], used: [] }, more); return E.shortOf(s); };
  assert.deepEqual(at({ NW: 1, N: 2, NE: 3, W: 5, C: 6, E: 6, S: 6 }), { length: 6, needs: [4], has: 3 });
  assert.deepEqual(at({ NW: 2, N: 3, NE: 4, W: 5, C: 6, E: 6, S: 6 }), { length: 6, needs: [1, 7], has: 5 }, 'either end will do');
  assert.equal(at({ NW: 1, N: 1, NE: 1, W: 1, C: 1, E: 1, S: 2 }), null, 'too far to say');
  assert.equal(at({ NW: 1, N: 2, NE: 3, W: 4, C: 5, E: 6, S: 7 })?.length, undefined, 'every die is in it already');
  assert.equal(at({ NW: 1, N: 2, NE: 3, W: 5, C: 6, E: 6, S: 6 }, { freeLeft: 0 }), null, 'no rerolls, no hope');
  assert.deepEqual(at({ NW: 1, N: 2, NE: 3, W: 4, C: 6, E: 1, S: 1 }, { freeLeft: 0, basics: ['heart'], magic: 4 }), { length: 5, needs: [5], has: 4 }, 'turning the heart could still do it');
});
test('while there is an empty place for a talent, one of the three dice cards is always a talent', () => {
  for (let seed = 1; seed < 120; seed++) for (const hand of [false, true]) { const s = E.newRun({ seed }); s.dice.NW = { size: 4, weapon: 'sword', metal: -1 }; if (hand) s.dice.NE = { size: 6, weapon: 'shield', metal: -1 }; s.phase = 'deck'; s.round = 3; s.picks = [{ from: 1 }]; const { cards } = E.chooseDeck(s, 'dice'); assert.equal(cards.length, D.OFFER); assert.ok(cards.some((c) => c.kind === 'talent')); if (!hand) assert.ok(cards.some((c) => c.kind === 'weapon')); }
  let without = 0; for (let seed = 1; seed < 120; seed++) { const s = armed(seed); s.dice.SW = { size: 4, talent: 'magic' }; delete s.dice.SE; s.phase = 'deck'; s.picks = [{ from: 1 }]; assert.ok(E.chooseDeck(s, 'dice').cards.some((c) => c.kind === 'talent'), 'one place is still empty'); s.dice.SE = { size: 4, talent: 'gold' }; s.phase = 'deck'; if (!E.chooseDeck(s, 'dice').cards.some((c) => c.kind === 'talent')) without += 1; } assert.ok(without > 10, 'with both full it is luck again');
});
test('touching any monster in the game has something true to say, whatever its traits are doing', () => {
  for (const id of Object.keys(D.MONSTERS)) for (const n of [1, 2, 3]) { const s = E.newRun({ seed: 9 }); const M = D.MONSTERS[id]; const T = M.traits; const f = { ...s.foes[0], id, name: M.name, traits: T, slamIn: T.slam ? n : 0, callIn: T.call ? n : 0, bountyLeft: T.bounty ? n - 1 : 0, faded: n === 1, ...(T.fuse ? { fuseIn: n } : {}), ...(T.flee ? { fleeIn: n } : {}), ...(T.breath ? { breathIn: n - 1 } : {}), ...(T.web ? { webs: ['N', 'W'].slice(0, n - 1) } : {}) }; s.egg = n > 1 ? { id: 'wolf', in: n - 1 } : null;
    const now = E.foeNow(f, s); for (const [t, words] of Object.entries(now)) { assert.ok(t in T, `${id}: ${t}`); assert.equal(typeof words, 'string'); assert.doesNotMatch(words, /undefined|NaN/, `${id}: ${words}`); }
    if (T.call) assert.match(now.call, new RegExp(D.MONSTERS[M.helper].name)); if (T.slam) assert.match(now.slam, n === 1 ? /this turn/ : /Next slam in/); }
});
test('the Queen always comes in the last round, even when the table was full just before it', () => {
  for (const back of [1, 2, 3]) { const s = armed(5); s.round = s.finish - 1 - back; s.hp = s.maxHp = 9999; s.uid = 90; s.clock = 1; s.next = 'lampsnuffer'; s.target = 50;
    s.foes = ['ogre', 'treant', 'yeti', 'direbear'].map((id, k) => ({ ...structuredClone(s.foes[0]), uid: 50 + k, id, lv: 3, hp: 900, maxHp: 900, traits: {}, helper: false })); let g = 0;
    while (!s.foes.some((f) => f.last) && g++ < 14) { s.picks = []; s.phase = 'roll'; E.roll(s); E.lockIn(s); if (s.round === s.finish - 1) assert.equal(s.next, D.RUN.boss, 'the next box promises her'); }
    assert.equal(s.round, s.finish); assert.deepEqual(s.foes.map((f) => f.id), [D.RUN.boss]); }
  const stuck = armed(5); stuck.round = stuck.finish; stuck.next = null; stuck.foes = []; stuck.clock = 0; stuck.phase = 'roll'; E.roll(stuck); E.lockIn(stuck); assert.deepEqual([stuck.round, stuck.foes.map((f) => f.id)], [stuck.finish, [D.RUN.boss]]); // a run saved while it was stuck gets her too
});
// ---------------------------------------------------------------- monsters with a trick of their own, and the Queen's battle
// one monster of this kind, just as it arrives in this round, with plenty of health on both sides
const meetOne = (id, more = {}, round = 9) => { const s = E.newRun({ seed: 21 }); Object.assign(s, { round, hp: 999, maxHp: 999, clock: 9, next: id }); s.foes = []; s.clock = 0; s.phase = 'roll'; E.roll(s); s.foes = [{ ...structuredClone(E.newRun({ seed: 2 }).foes[0]), uid: 80, hp: 500, maxHp: 500, traits: {}, bonus: 0 }]; s.target = 80; s.clock = 1; E.lockIn(s); const f = s.foes.find((x) => x.id === id); Object.assign(f, { hp: 5000, maxHp: 5000 }, more); s.clock = 99; s.picks = []; s.phase = 'roll'; return [s, f.uid]; };
const pass = (s, mods = {}) => { s.phase = 'roll'; s.picks = []; s.clock = s.clock == null ? null : 99; E.roll(s); Object.assign(s.mods, mods); return E.lockIn(s); };
test('the spider webs one more die every turn, three at most, and they come free only when it falls', () => {
  const [s, uid] = meetOne('spider'); const seen = []; let before = []; for (let i = 0; i < 5; i++) { s.phase = 'roll'; s.picks = []; s.clock = 99; E.roll(s); seen.push(s.webbed.length); assert.ok(before.every((k) => s.webbed.includes(k)), 'the ones it has stay stuck'); before = [...s.webbed]; assert.ok(!E.canReroll(s, [s.webbed[0]])); if (i < 4) E.lockIn(s); }
  assert.deepEqual(seen, [1, 2, 3, 3, 3]); s.foes.find((f) => f.uid === uid).hp = 1; E.setTarget(s, uid); s.mods.all = 5; E.lockIn(s); s.phase = 'roll'; s.picks = []; E.roll(s); assert.equal(s.webbed, null);
});
test('the Vault Sentinel is solid rock every other turn: nothing hurts it, not even pierce, and it hurts nobody', () => {
  const [s, uid] = meetOne('gargoyle'); const f = () => s.foes.find((x) => x.uid === uid); const hurt = []; for (let i = 0; i < 4; i++) { s.phase = 'roll'; s.picks = []; s.clock = 99; E.roll(s); E.setTarget(s, uid); Object.assign(s.mods, { atk: 20, pierce: 30, all: 10 }); const rock = E.isRock(f()); const was = f().hp; const hits = E.hitOf(s, f()); assert.equal(hits === 0, rock); E.lockIn(s); hurt.push([rock, was - f().hp > 0]); }
  assert.deepEqual(hurt, [[false, true], [true, false], [false, true], [true, false]]);
});
test('fresh out of the rock the Sentinel is cracked, and everything hurts it double until it is rock again', () => {
  const [s, uid] = meetOne('gargoyle', { hp: 900, maxHp: 900 }); const f = () => s.foes.find((x) => x.uid === uid); const seen = []; for (let i = 0; i < 5; i++) { s.phase = 'roll'; s.picks = []; s.clock = 99; s.hp = s.maxHp; E.roll(s); E.setTarget(s, uid); const T = E.tally(s); const was = f().hp; const pv = E.preview(s).foes[uid]; E.lockIn(s); seen.push((was - f().hp) / (T.atk + T.pierce)); assert.equal(pv, f().hp, 'and you are told before you lock in'); }
  assert.deepEqual(seen, [1, 0, 2, 0, 2]);
});
const walled = (traits = { armour: 8 }) => { const s = armed(5); const base = { ...structuredClone(s.foes[0]), hp: 200, maxHp: 200, bonus: 0, roll: 1 }; s.foes = [{ ...base, uid: 50, traits: { ...traits } }, { ...structuredClone(base), uid: 51, traits: { armour: 6 } }]; s.target = 50; s.clock = 99; s.hp = s.maxHp = 999; s.phase = 'shape'; s.picks = []; s.mods = {}; for (const k of ['W', 'C', 'E', 'N', 'S']) s.dice[k] ||= { size: 4 }; return s; };
const face = (s, more) => { s.phase = 'shape'; s.picks = []; s.mods = {}; s.board = { ...Object.fromEntries(E.slotsOn(s).map((k) => [k, 1])), ...more }; return E.tally(s); };
test('a monster\'s Shields are yours the other way round: they block your Attack every turn, and Pierce goes through', () => {
  const s = walled({ armour: 50 }); s.foes[0].hp = s.foes[0].maxHp = 30; let T = face(s, { W: 1, E: 1, N: 3, S: 3, C: 4 }); assert.equal(T.pierce, 0); assert.ok(T.atk > 0); assert.equal(E.preview(s).foes[50], 30); let ev = E.lockIn(s); assert.deepEqual(ev.find((e) => e.t === 'stopped'), { t: 'stopped', uid: 50, n: T.atk, why: 'armour' }); assert.equal(s.foes[0].hp, 30, '30 health and 50 Shields: an ordinary blow does nothing');
  for (const left of [26, 22, 18]) { T = face(s, { W: 2, E: 3, N: 2, S: 1, C: 4 }); assert.equal(T.pierce, 4); assert.equal(E.preview(s).foes[50], left, 'you are told first'); E.lockIn(s); assert.equal(s.foes[0].hp, left, 'only Pierce, a little every turn'); assert.equal(s.foes[0].traits.armour, 50, 'and the Shields never wear down'); }
  const low = walled({ armour: 5 }); T = face(low, { W: 2, E: 3, N: 2, S: 1, C: 4 }); low.edge = 9; T = E.tally(low); ev = E.lockIn(low); assert.equal(ev.find((e) => e.t === 'stopped').n, 5); assert.equal(low.foes[0].hp, 200 - (T.atk - 5) - T.pierce, 'a big enough blow still gets some over the top');
});
test('Shields block splash, Judgment and a counter too, and a three of a kind does not take them away', () => {
  const s = walled({ armour: 20 }); const T = face(s, { W: 1, E: 1, C: 1, N: 3, S: 3 }); assert.ok(T.combos.some((c) => c.kind === 'triple')); assert.equal(T.pierce, 0); s.dice.NE = { size: 4, weapon: 'axe', metal: 2 }; face(s, { NE: 1, W: 1, E: 1, C: 1, N: 3, S: 3 }); const was = Math.max(0, E.tally(s).atk - 20); assert.equal(E.tally(s).splash, D.WEAPONS.axe.per); E.lockIn(s); assert.deepEqual(s.foes.map((f) => f.hp), [200 - was, 200 - (D.WEAPONS.axe.per - 6)], 'the one beside it has 6'); assert.deepEqual(s.foes.map((f) => f.traits.armour), [20, 6]);
  const j = walled({ armour: 20 }); face(j, { N: 3 }); j.mods = { all: 7 }; E.lockIn(j); assert.deepEqual(j.foes.map((f) => f.hp), [200, 199]);
});
// Shellback, the one who teaches it, is a little kinder (Dave: 15)
test('an ordinary blow bounces off: their Shields are about as high as a usual blow of their act or higher, and their health is low', () => {
  const usual = [16, 24, 30, 38]; // act three is Dave's number: of 202 real turns there, the dice got past 30 in 14 of a hundred, and past 40 in 4
  for (const [id, M] of Object.entries(D.MONSTERS)) if (M.traits.armour) { assert.ok(M.traits.armour >= usual[M.lv - 1] - (id === 'shellback' ? 1 : 0), id); assert.ok(M.hp <= 80, id); }
});
test('the game never starts you on one with Shields, if there is another; a minion has half', () => {
  const s = walled(); s.foes[1].traits = {}; s.foes[1].hp = 190; s.foes[0].hp = 20; s.target = null; face(s, {}); E.lockIn(s); assert.equal(s.target, 51); assert.ok(E.setTarget(s, 50), 'you may still choose it'); const M = D.MONSTERS.skeleton.traits.armour; const b = E.newRun({ seed: 5 }); b.foes = [{ ...structuredClone(b.foes[0]), id: 'bonewarden', uid: 90, traits: D.MONSTERS.bonewarden.traits, hp: 400, maxHp: 400, callIn: 1, bonus: 0 }]; b.clock = 99; b.hp = b.maxHp = 999; E.roll(b); E.lockIn(b); assert.equal(b.foes.find((f) => f.helper).traits.armour, Math.ceil(M / 2));
});
test('no monster touches your gold or hits harder for it, and a run saved while one did gets back what it was holding', () => {
  for (const M of Object.values(D.MONSTERS)) for (const k of Object.keys(M.traits)) { assert.ok(D.TRAITS[k], `${M.id}: ${k}`); assert.ok(!['thief', 'greed'].includes(k), M.id); assert.doesNotMatch(D.TRAITS[k].text(M.traits[k]), /steal|carry/i); }
  for (let seed = 1; seed < 25; seed++) { const s = E.newRun({ seed }); for (let g = 0; g < 50 && s.round < D.RUN.finish; g++) { s.hp = s.maxHp; s.phase = 'roll'; s.picks = []; E.roll(s); if (g % 3) s.mods.all = 999; const gold = s.gold, T = E.tally(s); E.lockIn(s); assert.ok(s.sealed || s.gold >= gold + T.gold, `seed ${seed}`); } }
  const old = walled({}); old.gold = 40; old.foes.length = 2; Object.assign(old.foes[0], { carried: 20, traits: { greed: 10, call: 1 } }); Object.assign(old.foes[1], { carried: 6, traits: { thief: 6 } }); const s = E.carryOn(JSON.parse(JSON.stringify(old))); assert.deepEqual([s.gold, s.score], [66, 66]); assert.deepEqual(s.foes.map((f) => f.traits), [{ call: 1 }, {}]); assert.equal(E.carryOn(s).gold, 66, 'only once'); E.hitOf(s, s.foes[0]);
});
test('a Gold Sword is all red, and every side blocks for what it does not hit; the other metals are as they were', () => {
  for (const size of D.SIZES) { const f = E.facesOf({ size, weapon: 'sword', metal: 2 }); assert.deepEqual(f.map((x) => [x.n, x.side, x.sym, x.pays]), Array.from({ length: size }, (_, i) => [i + 1, 'atk', 'block', size - i])); }
  const sides = (d) => E.facesOf(d).map((x) => `${x.side}${x.pays || ''}`).join(' '); assert.equal(sides({ size: 10, weapon: 'sword', metal: 1 }), 'atk atk atk atk block atk4 atk4 block4 atk4 atk4'); assert.equal(E.facesOf({ size: 10, weapon: 'dagger', metal: 2 })[9].pays, 2 * D.WEAPONS.dagger.per); assert.equal(E.facesOf({ size: 10, weapon: 'dagger', metal: 2 })[4].side, 'block');
  const s = armed(1); delete s.dice.NE; s.dice.NW = { size: 10, weapon: 'sword', metal: 2 }; const roll = (NW, C = 1) => { set(s, { NW, W: 1, N: 2, E: 2, S: 1, C }); const T = E.tally(s); return [T.atk, T.block]; };
  assert.deepEqual(roll(10), [10 + 1 + 2, 1]); assert.deepEqual(roll(1), [1 + 1 + 2, 10]); assert.deepEqual(roll(5), [5 + 1 + 2, 6], 'the 5 used to be blue: the hand below still adds to the hit'); const up = D.HEART[1].colour; assert.deepEqual(roll(10, 5), [13, 1 + up], 'a 5 on the heart helps its Shields'); assert.deepEqual(roll(10, 6), [13 + up, 1], 'and a 6 its Attack');
});
test('the Wraith takes all your magic when it hurts you, and nothing when you stop it', () => {
  for (const [block, left] of [[0, 0], [30, null]]) { const s = walled({}); s.foes.length = 1; Object.assign(s.foes[0], { traits: { ...D.MONSTERS.wraith.traits }, roll: 4, bonus: 2 }); s.magic = 12; const T = face(s, { N: 3, W: 1, E: 1, S: 4, C: 1 }); s.mods = { block }; const ev = E.lockIn(s); if (left === 0) { assert.equal(s.magic - E.springOf(s), 0); assert.equal(ev.find((e) => e.t === 'drain').n, Math.min(s.maxMagic, 12 + T.magic)); } else assert.ok(s.magic >= 12 && !ev.some((e) => e.t === 'drain')); }
});
test('a slam hits triple, and a run saved when it was double keeps its double', () => {
  const s = walled({}); const f = s.foes[0]; Object.assign(f, { roll: 4, bonus: 2, slamIn: 1 }); f.traits = { slam: 3 }; assert.equal(E.hitOf(s, f), 18); f.traits = { slam: 1 }; assert.equal(E.hitOf(s, f), 12); f.slamIn = 2; assert.equal(E.hitOf(s, f), 6); for (const M of Object.values(D.MONSTERS)) if (M.traits.slam) assert.equal(M.traits.slam, 3, M.id); assert.match(D.TRAITS.slam.text(3), /triple/);
});
test('one with Shields comes in every act, and the first is always the one who teaches it', () => {
  for (let seed = 1; seed < 60; seed++) { const s = E.newRun({ seed }); const seen = [0, 0, 0, 0]; let first = null; for (let g = 0; g < 60 && s.round < D.RUN.finish; g++) { s.hp = s.maxHp; s.phase = 'roll'; s.picks = []; E.roll(s); s.mods.all = 999; let at = s.round; for (const e of E.lockIn(s)) if (e.t === 'arrive') { at += 1; if (D.MONSTERS[e.id].traits.armour) { const w = D.RUN.plated[E.levelOf(at) - 1]; assert.ok(at >= w.from || !w.of.includes(e.id), `seed ${seed}: ${e.id} in round ${at}`); if (e.id === 'shellback') assert.ok(at === 5 || at === 6, `seed ${seed}: Shellback in round ${at}`); seen[E.levelOf(at) - 1] += 1; first ||= e.id; } } }
    assert.equal(first, 'shellback', `seed ${seed}`); assert.ok(seen.every((n) => n >= 1 && n <= 4), `seed ${seed}: ${seen}`); }
});
test('Shellback has 15 Shields and waits for round 5: one on its way sooner in a saved run gives up its place, and one already there is eased', () => {
  assert.equal(D.MONSTERS.shellback.traits.armour, 15); const s = E.newRun({ seed: 4 }); s.round = 2; s.next = 'shellback'; s.plated = { 1: 1 }; const n = E.carryOn(JSON.parse(JSON.stringify(s))); assert.ok(n.next && n.next !== 'shellback'); assert.ok(!n.plated?.[1], 'it still comes later'); s.round = 4; assert.equal(E.carryOn(structuredClone(s)).next, 'shellback');
  const t = walled({}); t.foes.length = 1; Object.assign(t.foes[0], { id: 'shellback', traits: { armour: 20 } }); assert.equal(E.carryOn(structuredClone(t)).foes[0].traits.armour, 15); t.foes[0].traits.armour = 8; assert.equal(E.carryOn(structuredClone(t)).foes[0].traits.armour, 8);
});
test('Attack from a power never gets past Shields, whoever has them; Pierce from a power does, and a power that could do nothing is not wasted', () => {
  const on = (armour, mods, dice = {}) => { const s = walled({}); s.foes.length = 1; Object.assign(s.foes[0], { id: 'shellback', hp: 300, maxHp: 300, traits: armour ? { armour } : {} }); s.target = s.foes[0].uid; face(s, { N: 1, W: 1, E: 4, S: 4, C: 3, ...dice }); s.mods = { ...mods }; const T = E.tally(s); const pv = E.preview(s); E.lockIn(s); const d = 300 - (s.foes[0]?.hp ?? 0); assert.equal(pv.foes[s.foes[0].uid], s.foes[0].hp, 'you are told first'); return [d, T]; };
  const [bare, T0] = on(0, {}); assert.equal(bare, T0.atk + T0.pierce); const [plain, T1] = on(3, {}); assert.equal(plain, Math.max(0, T1.atk - 3) + T1.pierce);
  for (const atk of [4, 13, 60]) { assert.equal(on(3, { atk })[0], plain, `${atk} Attack from a power adds nothing against Shields`); assert.equal(on(0, { atk })[0], bare + atk, 'and all of it against anyone else'); } assert.equal(on(3, { pierce: 9 })[0], plain + 9);
  const s = walled({}); s.foes.length = 2; s.foes[0].traits = { armour: 15 }; s.foes[1].traits = {}; s.foes.forEach((f) => { f.hp = f.maxHp = 90; }); face(s, {}); s.magic = 20; s.powers = ['strike', 'press', 'cleave', 'pinpoint'].map((id) => ({ id, lv: 0 })); const ok = () => s.powers.map((p) => E.powerInfo(s, p.id).ok);
  s.target = s.foes[0].uid; assert.deepEqual(ok(), [false, false, true, true], 'all Attack: not at this one'); assert.match(E.powerInfo(s, 'strike').why, /Shields stop this/); assert.equal(E.usePower(s, 'strike'), false); assert.equal(s.magic, 20, 'no magic lost'); s.target = s.foes[1].uid; assert.deepEqual(ok(), [true, true, true, true]);
  s.foes[1].traits = { armour: 9 }; s.target = s.foes[0].uid; s.mods = { splash: 30 }; const hp = s.foes[1].hp; const sp = E.tally(s).splash - 30; E.lockIn(s); assert.equal(hp - s.foes[1].hp, Math.max(0, sp - 9), 'nor does the splash of a power');
});
test('never two with Shields at once, and a saved run that had two on the way, or stronger ones, is eased', () => {
  for (let seed = 1; seed < 60; seed++) { const s = E.newRun({ seed }); for (let g = 0; g < 90 && s.round < D.RUN.finish; g++) { s.hp = s.maxHp; s.phase = 'roll'; s.picks = []; E.roll(s); const wall = s.foes.find((f) => f.traits.armour && !f.helper); if (g % 2) { s.foes.forEach((f) => { if (f !== wall || g % 7 === 0) f.hp = 1; }); s.mods.all = 20; if (g % 7 === 0) s.foes.forEach((f) => { f.traits = { ...f.traits, armour: 0 }; }); } E.lockIn(s); assert.ok(s.foes.filter((f) => f.traits.armour && !f.helper).length <= 1, `seed ${seed}, round ${s.round}`); } }
  const s = walled({}); s.round = 15; s.foes.length = 1; Object.assign(s.foes[0], { id: 'ironwarden', hp: 20, maxHp: 40, traits: { armour: 40 } }); s.next = 'slagcolossus'; s.plated = { 3: 1 }; const n = E.carryOn(JSON.parse(JSON.stringify(s))); assert.deepEqual([n.foes[0].hp, n.foes[0].maxHp, n.foes[0].traits.armour], [15, 30, 30]); assert.ok(n.next && !D.MONSTERS[n.next].traits.armour); assert.deepEqual(E.carryOn(structuredClone(n)).foes, n.foes, 'only once');
});
test('a Sword card and the card that makes your Sword bigger never come in the same deal: they are the same thing', () => {
  let swords = 0, grows = 0; for (let seed = 1; seed < 400; seed++) { const s = armed(seed); s.dice.NW = { size: 6, weapon: 'sword', metal: 2 }; s.dice.NE = { size: 6, weapon: 'dagger', metal: 1 }; s.round = 9; s.phase = 'deck'; s.picks = [{ from: 1 }]; const { cards } = E.chooseDeck(s, 'dice'); assert.equal(cards.length, D.OFFER); const a = cards.some((c) => c.key === 'weapon:sword'), b = cards.some((c) => c.key === 'grow:NW'); assert.ok(!(a && b), `seed ${seed}`); swords += a; grows += b; } assert.ok(swords > 10 && grows > 10, `${swords} and ${grows}: both still come`);
});
test('the Lamp-Snuffer puts your heart out: it boosts nothing until he falls, and it still counts for a straight', () => {
  const [s, uid] = meetOne('lampsnuffer'); s.phase = 'shape'; s.picks = []; s.board = Object.fromEntries(E.slotsOn(s).map((k) => [k, 1])); const hearts = () => E.tally(s).from.filter((x) => x.why === 'heart').length; assert.ok(E.snuffed(s)); assert.equal(hearts(), 0); const f = s.foes.find((x) => x.uid === uid); f.hp = 0; assert.ok(!E.snuffed(s)); assert.ok(hearts() > 0);
});
test('Wildfire bursts on its third turn and pays nothing; beat it in time and it pays like the rest', () => {
  const [s, uid] = meetOne('bonfire', {}, 3); const n = s.foes.find((f) => f.uid === uid).traits.fuse; pass(s); pass(s); s.phase = 'roll'; s.picks = []; s.clock = 99; E.roll(s); const f = s.foes.find((x) => x.uid === uid); assert.equal(f.fuseIn, 1); assert.equal(E.hitOf(s, f), f.roll + f.bonus + n); const kills = s.stats.kills; const ev = E.lockIn(s);
  assert.ok(ev.some((e) => e.t === 'foe' && e.burst)); assert.ok(ev.some((e) => e.t === 'gone' && e.why === 'burst')); assert.ok(!s.foes.some((x) => x.uid === uid)); assert.equal(s.stats.kills, kills);
  const [q, u2] = meetOne('bonfire', { hp: 1 }, 3); const e2 = pass(q, { all: 3 }); assert.ok(e2.some((e) => e.t === 'fall' && e.uid === u2 && e.gold > 0));
});
test('the Moon-Jelly mends every other monster at the end of the turn, and never itself', () => {
  const [s, uid] = meetOne('moonjelly'); s.foes.find((f) => f.uid === 80).hp = 300; s.foes.find((f) => f.uid === uid).hp = 4000; s.phase = 'roll'; E.roll(s); E.setTarget(s, uid); s.board = null; s.phase = 'roll'; E.roll(s); E.setTarget(s, uid); const p = E.preview(s); const ev = E.lockIn(s); const n = D.MONSTERS.moonjelly.traits.tend;
  assert.equal(s.foes.find((f) => f.uid === 80).hp, p.foes[80] + n); assert.equal(s.foes.find((f) => f.uid === uid).hp, p.foes[uid]); assert.deepEqual(ev.filter((e) => e.by).map((e) => [e.uid, e.by]), [[80, uid]]);
});
const queen = (seed = 6, met = ['wolf', 'spider', 'goblin', 'direbear']) => { const s = armed(seed); Object.assign(s, { round: s.finish - 1, hp: 30, magic: 0, clock: 1, next: D.RUN.boss, met: [...met] }); s.phase = 'roll'; E.roll(s); s.foes[0].hp = s.foes[0].maxHp = 9999; s.foes[0].traits = {}; s.foes[0].roll = 1; s.foes[0].bonus = 0; E.lockIn(s); s.maxHp = s.hp = 9999; return s; };
test('she lands, and you meet her with full health and magic', () => {
  const s = armed(6); Object.assign(s, { round: s.finish - 1, hp: 40, clock: 1, next: D.RUN.boss }); s.phase = 'roll'; E.roll(s); s.magic = 0; Object.assign(s.foes[0], { hp: 9999, maxHp: 9999, traits: {}, roll: 1, bonus: 0 }); E.lockIn(s); assert.equal(s.hp, s.maxHp); assert.equal(s.magic, s.maxMagic); assert.deepEqual(s.foes.map((f) => [f.id, f.part]), [[D.RUN.boss, 1]]); assert.equal(s.egg, null);
});
test('a minion spawned on the very turn she lands is squished before anyone hears of it (the screen used to stand still, looking for it)', () => {
  for (const id of ['goblinking', 'bonewarden', 'hivequeen']) { const [s] = meetOne(id, {}, 23); const f = s.foes.find((x) => x.id === id); f.callIn = 1; Object.assign(s, { round: s.finish - 1, clock: 1, next: D.RUN.boss }); E.roll(s); const ev = E.lockIn(s); assert.ok(ev.some((e) => e.t === 'arrive' && e.flat)); assert.deepEqual(ev.filter((e) => e.t === 'call'), [], id); assert.equal(s.foes.length, 1); }
  const [s] = meetOne('bonewarden'); s.foes.find((x) => x.id === 'bonewarden').callIn = 1; E.roll(s); const ev = E.lockIn(s); assert.ok(s.foes.some((f) => f.uid === ev.find((e) => e.t === 'call').helper), 'on any other turn it is there');
});
test('her eggs hatch every third turn from the moment she lands until she falls, and in her last third every die strikes', () => {
  const s = queen(); const q = () => E.bossOf(s); assert.equal(q().maxHp, 550); let ev = pass(s); assert.equal(s.foes.length, 1, 'she lands alone'); assert.ok(ev.some((e) => e.t === 'nest')); assert.ok(s.egg, 'the egg is shown a turn ahead'); const first = s.egg.id; assert.ok(['wolf', 'spider', 'goblin'].includes(first), 'a small copy of one you met; never a big one'); assert.ok(!E.lastStand(s)); const plain = () => { s.phase = 'roll'; s.picks = []; E.roll(s); return E.tally(s); };
  ev = pass(s); const h = ev.find((e) => e.t === 'hatch'); assert.equal(h.id, first); const little = s.foes.find((f) => f.uid === h.helper); assert.equal(little.maxHp, Math.ceil(D.MONSTERS[first].hp * D.RUN.brood.size)); assert.ok(little.helper && little.young); assert.equal(s.egg.in, D.RUN.brood.every); const second = s.egg.id; assert.notEqual(second, first, 'not the same one twice');
  for (let i = 1; i <= D.RUN.brood.every; i++) { ev = pass(s); assert.equal(ev.some((e) => e.t === 'hatch'), i === D.RUN.brood.every); assert.ok(!ev.some((e) => e.t === 'nest')); } assert.ok(s.foes.some((f) => f.young && f.id === second));
  q().hp = Math.floor(q().maxHp * 0.5); ev = pass(s); assert.ok(!ev.some((e) => e.t === 'part'), 'nothing new at half'); q().hp = Math.floor(q().maxHp * 0.3); ev = pass(s); assert.ok(ev.some((e) => e.t === 'part' && e.n === 3)); assert.ok(s.egg, 'and her eggs go on'); assert.ok(E.lastStand(s)); const T = plain(); const all = D.SLOTS.filter((k) => s.dice[k]).reduce((a, k) => a + s.board[k], 0); assert.equal(T.from.filter((x) => x.why === 'last').reduce((a, x) => a + x.n, 0), all, 'every die strikes for its number');
  const fires = []; for (let i = 0; i < 6; i++) { if (i) { s.phase = 'roll'; s.picks = []; E.roll(s); } q().hp = Math.floor(q().maxHp * 0.3); fires.push(E.hitOf(s, q()) >= q().traits.breath); E.lockIn(s); } assert.equal(fires.filter(Boolean).length, 3, 'fire every second turn'); assert.ok(!fires[0], 'and one turn to get ready');
  const old = queen(); Object.assign(E.bossOf(old), { part: 2, hp: 100, maxHp: 600 }); old.egg = { id: 'wolf', in: 1 }; old.brood = ['spider']; assert.ok(pass(old).some((e) => e.t === 'part' && e.n === 3), 'a battle that was saved half way under the old rules carries on');
});
test('a pair: one in act three and one in act four, the second right after the first, and beating both pays one more upgrade', () => {
  for (const w of D.RUN.pairs) { assert.ok(w.to < D.RUN.finish - 2, 'both come before the Queen'); for (const { ids, say } of w.of) { assert.equal(ids.length, 2); for (const id of ids) assert.ok(D.MONSTERS[id] && !D.MONSTERS[id].solo, id); assert.match(say, /^One .+[.] One .+[.]$/); assert.equal(E.pairSays(...ids), say); } }
  let met = 0; let paid = 0; for (let seed = 1; seed < 60; seed++) {
    const s = E.newRun({ seed }); Object.assign(s, { round: 12, hp: 1e6, maxHp: 1e6 }); s.foes = []; s.clock = 0; const pairs = []; let first = null;
    for (let t = 0; t < 40 && s.round < D.RUN.finish - 1; t++) { s.phase = 'roll'; s.picks = []; const due = s.mate?.uid && s.next === s.mate.id; E.roll(s); s.clock = 1; for (const f of s.foes) { f.traits = {}; f.hp = 1e5; } if (s.foes.length > 2) s.foes.shift(); const ev = E.lockIn(s); const came = ev.filter((e) => e.t === 'arrive'); const two = ev.find((e) => e.t === 'pair'); if (two) { pairs.push(s.round); assert.ok(due, 'the second was the next one on the corner'); assert.equal(came.at(-1).id, two.ids[1]); const [a, b] = two.uids.map((u) => s.foes.find((f) => f.uid === u)); assert.deepEqual([a.mate, b.mate], [b.uid, a.uid]); first ||= [a, b]; } }
    assert.ok(pairs.length <= 2); for (const r of pairs) assert.ok((r >= 15 && r <= 18) || (r >= 21 && r <= 23), `round ${r}`); met += pairs.length; if (!first) continue;
    for (const order of [[0, 1], [1, 0], null]) { const c = E.newRun({ seed }); c.round = 16; c.clock = 9; c.hp = c.maxHp = 1e6; c.foes = structuredClone(first).map((f) => ({ ...f, alone: undefined, hp: 1e5, traits: {} })); const beat = (ks) => { c.phase = 'roll'; c.picks = []; c.clock = 9; E.roll(c); c.mods = { all: 2 }; for (const f of c.foes) f.hp = ks.includes(f.uid) ? 1 : 1e5; c.foes.push({ ...structuredClone(c.foes[0]), uid: 900 + c.turn, mate: undefined, alone: undefined, hp: 1e5 }); const ev = E.lockIn(c); return [ev.filter((e) => e.t === 'both').length, c.picks.filter((p) => p.pair).length]; }; const u = first.map((f) => f.uid); if (order) { assert.deepEqual(beat([u[order[0]]]), [0, 0]); assert.deepEqual(beat([u[order[1]]]), [1, 1]); } else assert.deepEqual(beat(u), [1, 1], 'both in one turn pays once'); paid++; }
  } assert.ok(met > 60, `pairs met: ${met}`); assert.ok(paid > 60);
});
test('there is hope in the deck you pick: a card for a weapon you hold, and health while you have only what you began with', () => {
  for (let seed = 1; seed < 150; seed++) {
    const s = armed(seed); Object.assign(s, { round: 16, phase: 'deck', picks: [{ from: 1 }] }); Object.assign(s.dice, { SW: { size: 4, talent: 'atk' }, SE: { size: 4, talent: 'gold' } }); assert.ok(E.chooseDeck(s, 'dice').cards.some((c) => ['grow', 'metal'].includes(c.kind) && D.SIDES.weapon.includes(c.slot)), 'both hands full');
    const h = armed(seed); Object.assign(h, { round: 7, phase: 'deck', picks: [{ from: 1 }] }); assert.ok(E.isThin(h)); assert.ok(E.chooseDeck(h, 'hero').cards.some((c) => c.id === 'health'));
  }
  let without = 0; for (let seed = 1; seed < 150; seed++) { const s = armed(seed); Object.assign(s, { round: 7, maxHp: 60, phase: 'deck', picks: [{ from: 1 }] }); assert.ok(!E.isThin(s)); if (!E.chooseDeck(s, 'hero').cards.some((c) => c.id === 'health')) without++; } assert.ok(without > 40, 'once you have some, it is up to chance again'); assert.ok(!E.isThin(Object.assign(armed(1), { round: 6 })), 'not in act one');
});
test('when she falls everyone you met has a place at the table, and the story is out of that very run', () => {
  for (const [id, m] of Object.entries(D.MONSTERS)) if (id !== D.RUN.boss && id !== 'goldbelly') assert.match(D.AT_THE_TABLE[id] || '', /^[a-z].{8,60}[.]$/, m.name);
  const s = queen(); E.bossOf(s).hp = 3; pass(s, { all: 50 }); assert.ok(s.won); const end = E.endOf(s); assert.ok(end.met.includes('wolf')); assert.ok(end.stats.last.n > 0); assert.equal(typeof end.stats.by, 'object');
});

test('the metal belongs to the side: a weapon put where a Gold one was is Gold, and on the other side it is not', () => {
  const s = E.newRun({ seed: 5 }); s.dice.NW = { size: 6, weapon: 'sword', metal: 2 }; s.dice.NE = { size: 6, weapon: 'shield', metal: -1 }; const axe = { kind: 'weapon', id: 'axe', needsSide: true, steps: [{}, {}, {}] };
  assert.deepEqual(E.dieAfter(s, axe, 0, 'NW'), { size: 8, weapon: 'axe', metal: 2 });
  assert.deepEqual(E.dieAfter(s, axe, 0, 'NE'), { size: 8, weapon: 'axe', metal: 0 });
});

test('the decks are shuffled: nothing comes again until the rest has had its turn, and a save remembers it', () => {
  const look = (s, deck) => { s.phase = 'deck'; s.offer = null; s.picks = [{ from: 1 }]; return E.chooseDeck(s, deck).cards.map((c) => c.key); };
  for (let seed = 1; seed < 60; seed++) {
    let s = armed(seed); s.maxHp = 60; s.hp = 30; const all = E.cardPool(s, 'hero').map((c) => c.key); assert.equal(all.length, 13); const got = [];
    for (let i = 0; i < 4; i++) { const three = look(s, 'hero'); assert.equal(new Set(three).size, 3); got.push(...three); s = E.carryOn(JSON.parse(JSON.stringify(s))); }
    assert.equal(new Set(got).size, 12, 'four looks, twelve different cards'); got.push(...look(s, 'hero')); assert.deepEqual([...new Set(got)].sort(), [...all].sort(), 'the fifth shows the last one, and then it starts over');
    const p = armed(seed); const powers = []; for (let i = 0; i < 4; i++) powers.push(...look(p, 'power')); assert.equal(new Set(powers).size, E.cardPool(p, 'power').length, 'every power in four looks');
  }
  const old = armed(4); delete old.seen; assert.deepEqual(E.carryOn(old).seen, {}, 'a run from before begins with full decks');
});
