// A recorded run must play back to exactly the same end, and writing it down must never change the game.  node --test survivor/test/track.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import * as T from '../js/track.js'; import * as E from '../js/engine.js'; import { SIDES, POWERS } from '../js/data.js'; import { cardSaid } from '../js/tally.js';

// Taps about at random, the way a hurried friend might. `R` is the set of rules to play through: the recorder or the bare engine.
function play(R, seed, most = 2000) {
  let k = seed * 7919; const rnd = () => { k = (k * 1103515245 + 12345) & 0x7fffffff; return k / 0x7fffffff; }; const one = (a) => a[Math.floor(rnd() * a.length)];
  const s = E.newRun({ name: 'Test', seed }); if (R === T) T.begin(s);
  for (let i = 0; i < most && s.phase !== 'over'; i++) {
    if (s.phase === 'roll') R.roll(s);
    else if (s.phase === 'deck') R.chooseDeck(s, one(E.decksOpen(s)));
    else if (s.phase === 'card') { const c = Math.floor(rnd() * s.offer.cards.length); const kind = s.offer.cards[c].kind; if (!R.takeCard(s, c, 0, s.offer.cards[c].needsSide ? one(SIDES[kind]) : s.offer.cards[c].swap ? one(s.powers).id : null)) R.takeCard(s, 0, 0, s.offer.cards[0].swap ? s.powers[0].id : SIDES.weapon[0]); }
    else { const x = rnd(); if (x < 0.3) R.reroll(s, E.slotsOn(s).filter(() => rnd() < 0.4)); else if (x < 0.4) R.turnHeart(s, rnd() < 0.5 ? 1 : -1); else if (x < 0.5) R.mend(s); else if (x < 0.6 && s.powers.length) R.usePower(s, one(s.powers).id); else if (x < 0.75) R.setTarget(s, one(s.foes).uid); else R.lockIn(s); }
  }
  return s;
}
const bare = (s) => { const { log, id, ...rest } = structuredClone(s); return rest; };

test('writing a run down changes nothing in it, and it plays back to the same end', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const s = play(T, seed); assert.deepEqual(bare(s), bare(play(E, seed)), 'the same run with and without the recorder'); assert.equal(s.phase, 'over');
    const back = T.replay({ seed, name: 'Test', look: s.look, moves: s.log.moves.join('|') }); assert.equal(back.broke, null, `seed ${seed}`); assert.deepEqual(bare(back.s), bare(s));
  }
});
test('a power traded for another is written down, plays back, and reads in plain words', () => {
  const s = E.newRun({ seed: 5 }); T.begin(s); s.powers = [{ id: 'press', lv: 1 }, { id: 'counter', lv: 0 }, { id: 'cleave', lv: 2 }]; s.phase = 'deck'; s.picks = [{ from: 1 }]; const o = T.chooseDeck(s, 'power'); const i = o.cards.findIndex((c) => c.swap); const id = o.cards[i].id; assert.ok(T.takeCard(s, i, 0, 'cleave')); assert.match(s.log.moves.at(-1), new RegExp(`^C${i}\\.0\\.cleave:learn=${id}~`));
  assert.equal(cardSaid({ took: `learn=${id}`, step: 0, side: 'cleave' }), `${POWERS[id].name}, in place of Cleave (Basic)`); assert.equal(cardSaid({ took: 'weapon=sword', step: 1, side: 'NW' }), 'Sword, left (Better)');
});
test('looking ahead on a copy is never written down', () => {
  const s = E.newRun({ seed: 3 }); T.begin(s); T.roll(s); const n = s.log.moves.length; const c = structuredClone(s); T.lockIn(c); assert.equal(s.log.moves.length, n); assert.equal(c.log.moves.length, n);
});
test('a move the rules refuse is not written down', () => {
  const s = E.newRun({ seed: 3 }); T.begin(s); assert.equal(T.lockIn(s), null); assert.ok(!T.reroll(s, [])); assert.ok(!T.usePower(s, 'none')); assert.deepEqual(s.log.moves, []);
});
test('a run put down and picked up on another day still plays back; one begun before the recorder says so', () => {
  let s = E.newRun({ seed: 9 }); T.begin(s); T.roll(s); T.putAway(s); s = E.carryOn(JSON.parse(JSON.stringify(s))); T.follow(s); T.lockIn(s); const b = T.replay({ seed: 9, moves: s.log.moves }); assert.equal(b.broke, null); assert.equal(b.s.hp, s.hp);
  const old = E.newRun({ seed: 9 }); E.roll(old); E.lockIn(old); T.follow(old); assert.match(old.log.moves[0], /^S\d+~/); assert.match(T.replay({ seed: 9, moves: old.log.moves }).broke, /before/);
});
test('turn by turn it reads true: health, damage, hits taken and cards', () => {
  const s = play(T, 4); const turns = T.turnsOf(s.log.moves); assert.equal(turns.length, s.turn); assert.equal(turns.at(-1).left, 0); assert.equal(turns.reduce((a, t) => a + t.dealt, 0), s.stats.dealt); assert.equal(turns.reduce((a, t) => a + t.fell, 0), s.stats.kills);
  for (let i = 1; i < turns.length; i++) if (!turns[i].heals && !turns[i - 1].cards.length) assert.equal(turns[i].hp <= s.maxHp, true); assert.equal(turns.flatMap((t) => t.cards).length, s.stats.upgrades); assert.ok(turns.every((t) => t.board.length === 9));
  assert.ok(s.log.moves.join('|').length < 60000);
});
