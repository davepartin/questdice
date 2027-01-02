// QuestDice Survivor: the rules. Plain functions over one plain object, so a run can be saved after every tap, replayed and simulated.
// No DOM, no clock, no Math.random: every die comes from the run's own seed (s.rng), so leaving and coming back never changes a roll.
//
//   const s = newRun({ name, look, seed })
//   s.phase: 'roll' -> roll(s) -> 'shape' -> reroll / usePower / setTarget -> lockIn(s) -> 'deck' (an upgrade is waiting) or 'roll' -> ... -> 'over'
//   'over': s.won says which way. The Ember Queen comes in round s.finish, nobody comes after her, and when she falls the run is won.
//   All through her battle her eggs hatch (s.egg says what comes next). Her last third is her last stand (her f.part goes from 1 to 3): she draws a breath of fire
//   (f.breathIn) and every die on your grid strikes too. s.met: the monsters this run has met, which is what her eggs are made of.
//   s.mate: the second of a pair (RUN.pairs), on its way. Two that met carry each other's number (f.mate).
//   s.score is the gold in the purse: every upgrade you pay for comes out of it. s.sealed: the Ember Queen has landed, and no more gold is added.
//   'deck' -> chooseDeck(s, 'dice'|'power'|'hero') -> 'card' -> takeCard(s, i, step, side) -> 'deck' or 'roll'
import { SLOTS, SLOT_NAME, ROLE, LANES, SIZES, SIDES, FIRST, WEAPONS, TALENTS, BASIC, WHITE, whiteSym, strengthOf, sideOf, evenly, heartAdds, HEART_SYM, TRIPLE, STRAIGHT, HERO, ROLLS, POWER_MAX, POWERS, BASICS, BOONS, DECKS, PRICE, OFFER, RUN, MONSTERS, TRAITS, METALS, powerName } from './data.js';

export const VERSION = 1;

// ------------------------------------------------------------------ chance
export function rand(s) { s.rng = (s.rng + 0x6d2b79f5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const die = (s, n) => 1 + Math.floor(rand(s) * n);
function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ------------------------------------------------------------------ a new run
export function newRun({ name = 'Knight', look = 'knight-blue', seed = Math.floor(Math.random() * 2 ** 31) } = {}) {
  const s = {
    v: VERSION, id: `${seed.toString(36)}-${Date.now().toString(36)}`, name, look, seed, rng: seed | 0, phase: 'roll',
    turn: 1, round: 0, clock: null, hp: HERO.hp, maxHp: HERO.hp, magic: HERO.magic, maxMagic: HERO.maxMagic, magicBase: HERO.maxMagic, gold: HERO.gold, score: 0, finish: RUN.finish, won: false,
    // the dice on your body; a slot that is not here is still empty. basics: which of the two powers everyone gets have opened
    dice: { N: { size: 4 }, W: { size: 4 }, C: { size: 6 }, E: { size: 4 }, S: { size: 4 } },
    heart: 1, powers: HERO.powers.map((id) => ({ id, lv: 0 })), basics: Object.keys(BASICS).filter((k) => RUN.opens[k] <= 1), boons: {}, edge: 0, skin: 0, spring: 0, purse: 0, quick: 0,
    seen: {}, board: null, freeLeft: 0, paidLeft: 0, used: [], mods: {}, target: null, webbed: null,
    foes: [], uid: 0, decks: [[], [], [], []], next: null, met: [], egg: null, picks: [], offer: null, killer: null,
    stats: { kills: 0, byLevel: [0, 0, 0, 0], dealt: 0, taken: 0, blocked: 0, healed: 0, goldEarned: 0, triples: 0, straights: 0, multis: 0, clears: 0, best: 0, upgrades: 0, by: {}, low: null }, taken: [],
  };
  s.round = 1; s.foes.push(makeFoe(s, RUN.first)); s.next = drawFoe(s, 2); // no clock: you have all the time you need for the first one
  startTurn(s);
  return s;
}
// A run saved under earlier rules of this version carries on. It started with everything in hand; cards dealt in an old shape are dealt again.
export function carryOn(s) {
  if (!s.basics) { s.basics = Object.keys(BASICS); s.dice.NE ||= { size: 4, weapon: 'shield', metal: BASIC }; if (s.phase === 'card') { s.phase = 'deck'; s.offer = null; } }
  for (const [k, at] of Object.entries(RUN.opens)) if (s.round >= at && !s.basics.includes(k)) s.basics.push(k); // one that opens sooner than it did when this run began
  if (!s.finish) { // begun when a run had no end: it ends in the same round as everyone's
    s.finish = Math.max(RUN.finish, s.round + 1); s.won = false; s.decks = s.decks.map((d) => d.filter((k) => k !== RUN.boss)); if (s.next === RUN.boss || s.round + 1 === s.finish) s.next = drawFoe(s, s.round + 1);
  }
  s.seen ||= {}; s.met ||= s.foes.filter((f) => !f.helper).map((f) => f.id); s.stats.by ||= {}; if (s.finish > RUN.finish && !bossOf(s)) { s.finish = Math.max(RUN.finish, s.round + 1); lastCall(s); } // she used to come later than she does now
  for (const f of s.foes) { // no monster takes your gold any more, or hits harder for it. What one was holding comes back
    delete f.traits.thief; delete f.traits.greed; if (f.carried) s.gold += f.carried; delete f.carried; const most = MONSTERS[f.id]?.traits.armour; if (f.traits.armour > most) f.traits.armour = most;
  }
  for (const f of s.foes) { const M = MONSTERS[f.id]; if (f.traits.armour && !f.helper && f.maxHp > M.hp) { f.hp = Math.max(1, Math.round(f.hp * M.hp / f.maxHp)); f.maxHp = M.hp; } } // those with Shields had more health
  if (s.next && s.next !== RUN.boss && notNow(s, s.next, s.round + 1)) { delete s.plated?.[levelOf(s.round + 1)]; s.next = drawFoe(s, s.round + 1); } // Shellback used to come sooner, and two with Shields could stand together
  s.score = s.gold; // the score was once points, and then all the gold ever made
  const base = s.magicBase || 10; if (base !== HERO.maxMagic) { s.maxMagic += HERO.maxMagic - base; s.magicBase = HERO.maxMagic; } // room for more magic reaches a run that has already begun
  return s;
}

// ------------------------------------------------------------------ gold, and the score
// Your score is the gold you bring home (Dave: "you are spending your score to beat the game"). What you carry when the Queen lands is what you fight her for:
// from then on the dice, her little ones and she herself pay nothing. Beat her and it is yours; fall, here or anywhere, and it is gone.
const earn = (s, n) => { if (s.sealed) return; s.gold += n; s.stats.goldEarned += n; };

// ------------------------------------------------------------------ monsters
export const actName = (round) => (round >= RUN.finish ? 'Finale' : `Act ${levelOf(round)}`); // only a name for the deck the monsters come from: it changes no rule
export const levelOf = (round) => { let l = 0; RUN.levelAt.forEach((at, i) => { if (round >= at) l = i; }); return l + 1; };
export const hitPlus = (id, round) => Math.max(0, MONSTERS[id].hit - (RUN.mild[MONSTERS[id].lv] || 0) - (RUN.ease[round] || 0) + (round >= RUN.firm.from && round <= RUN.firm.to ? RUN.firm.hit : 0) + meanerBy(round)); // what a monster that comes in this round adds to its die
export const breathes = (s) => s.round < RUN.breather; // is beating one at a full table still worth a breather?
export const unitedOn = (s, gone) => (s.united && !bossOf(s) && s.foes.filter((f) => f.hp > 0 && !gone?.has(f)).length >= RUN.cap ? RUN.unite * s.united : 0); // what each of four hits harder for standing together. Beat one and it is gone, this very turn
export const meanerBy = (round) => Math.max(0, Math.floor((round - RUN.meaner.from) / RUN.meaner.every)) + Math.max(0, round - RUN.meaner.late);
export const bossOf = (s) => s.foes.find((f) => f.last); // the one that ends it, once she is here
// Is it time for a pair (RUN.pairs)? Once in each stretch of rounds, at a random one, and only two that are not here yet. -> the first of them, and s.mate is the other
function drawPair(s, round) {
  const i = RUN.pairs.findIndex((w) => round >= w.from && round <= w.to); if (i < 0 || s.paired?.[i]) return null; const w = RUN.pairs[i]; if (rand(s) * (w.to - round + 1) >= 1) return null;
  const king = s.foes.some((f) => f.lv === 4); const can = w.of.filter(({ ids }) => !ids.some((id) => s.foes.some((f) => f.id === id && !f.helper) || (MONSTERS[id].traits.armour && wallUp(s)) || (king && MONSTERS[id].lv === 4))); if (!can.length) return null;
  const was = Object.values(s.paired || {}).flat(); const fresh = can.filter(({ ids }) => !ids.some((id) => was.includes(id) || (MONSTERS[id].traits.armour && s.met.includes(id)))); const from = fresh.length ? fresh : can; // two you have not had as a pair in this run, if there are any
  const { ids: [a, b] } = from[Math.floor(rand(s) * from.length)]; s.paired = { ...s.paired, [i]: [a, b] }; s.mate = { id: b, of: a }; if ([a, b].some((id) => MONSTERS[id].traits.armour)) s.plated = { ...s.plated, [levelOf(round)]: 1 }; for (const d of s.decks) for (const id of [a, b]) if (d.includes(id)) d.splice(d.indexOf(id), 1); return a;
}
export const pairSays = (a, b) => RUN.pairs.flatMap((w) => w.of).find(({ ids }) => ids.includes(a) && ids.includes(b))?.say || '';
// One with Shields comes in every act, whatever the deck holds, so Pierce is always worth having (RUN.plated)
function drawPlated(s, round) {
  const act = levelOf(round); const w = RUN.plated[act - 1]; if (!w || s.plated?.[act] || wallUp(s) || round < w.from || rand(s) * (w.to - round + 1) >= 1) return null; // after `to` it is simply the next one: a pair may have had its place
  const king = s.foes.filter((f) => f.lv === 4).length >= RUN.kings; const can = w.of.filter((id) => !s.foes.some((f) => f.id === id && !f.helper) && !(king && MONSTERS[id].lv === 4)); const fresh = can.filter((id) => !s.met.includes(id)); const from = fresh.length ? fresh : can; if (!from.length) return null;
  const id = from[Math.floor(rand(s) * from.length)]; for (const d of s.decks) if (d.includes(id)) d.splice(d.indexOf(id), 1); return id;
}
function drawFoe(s, round) { const id = pickFoe(s, round); if (id && id !== RUN.boss && MONSTERS[id].traits.armour) s.plated = { ...s.plated, [levelOf(round)]: 1 }; return id; }
function pickFoe(s, round) {
  if (round >= s.finish) return round === s.finish ? RUN.boss : null;
  if (s.mate && s.mate.uid && round < s.finish) return s.mate.id; const wall = drawPlated(s, round); if (wall) return wall; const two = drawPair(s, round); if (two) return two;
  let lv = levelOf(round); if (lv === 4 && s.foes.filter((f) => f.lv === 4).length >= RUN.kings) lv = 3; // never a table of nothing but bosses
  const deck = s.decks[lv - 1];
  if (!deck.some((k) => !notNow(s, k, round))) deck.unshift(...shuffle(s, Object.keys(MONSTERS).filter((k) => MONSTERS[k].lv === lv && !MONSTERS[k].solo && !deck.includes(k) && !s.foes.some((f) => f.id === k && !f.helper)))); // nobody left in it who may come now
  if (round === 2) { const i = deck.findIndex((k) => RUN.gentle.includes(k)); if (i >= 0) return deck.splice(i, 1)[0]; }
  let i = deck.length - 1; while (i > 0 && notNow(s, deck[i], round)) i -= 1; return deck.splice(i, 1)[0];
}
const wallUp = (s) => s.foes.some((f) => f.traits.armour && !f.helper && f.hp > 0); // one with Shields at a time (Dave's friends: two together was too much)
const notNow = (s, id, round) => tooSoon(id, round) || (MONSTERS[id].traits.armour && wallUp(s));
const tooSoon = (id, round) => { const w = RUN.plated[levelOf(round) - 1]; return !!w && round < w.from && w.of.includes(id); }; // one with Shields, before you can have an answer to it
export const healthOf = (id, round) => Math.round(MONSTERS[id].hp * (MONSTERS[id].solo ? 1 : RUN.young[round] || 1)); // the first few come young
function makeFoe(s, id, { helper = false, young = false } = {}) { // young: one of the Queen's, small whatever it copies
  const M = MONSTERS[id]; const T = M.traits; const hp = T.flee ? M.hp : young ? Math.ceil(M.hp * RUN.brood.size) : helper ? Math.ceil(M.hp * 0.6) : healthOf(id, s.round);
  return { uid: ++s.uid, id, name: M.name, lv: M.lv, hp, maxHp: hp, die: M.die, bonus: T.flee ? 0 : young ? RUN.brood.hit : hitPlus(id, s.round), traits: { ...T, ...(T.armour && helper ? { armour: Math.ceil(T.armour / 2) } : {}), ...(T.fuse ? { fuse: T.fuse + (young ? RUN.brood.fuse : 2 * meanerBy(s.round)) } : {}) }, helper, ...(young ? { young } : {}), gold: helper ? 0 : M.gold,
    roll: 0, age: 0, swings: 0, slamIn: T.slam ? 3 : 0, callIn: T.call ? 3 : 0, faded: false, bountyLeft: T.bounty ? 2 : 0, ...(T.fuse ? { fuseIn: 3 } : {}), ...(T.flee ? { fleeIn: 2 } : {}), ...(T.web ? { webs: [] } : {}), ...(id === RUN.boss ? { last: true, part: 1 } : {}) };
}
// the last round is always hers: whoever was still waiting for room at a full table gives up the place
const lastCall = (s) => { if (s.round + 1 >= s.finish && !bossOf(s)) s.next = RUN.boss; };
function arrive(s, ev) {
  lastCall(s); const id = s.next; if (!id) return; const last = id === RUN.boss; s.round = Math.min(s.round + 1, Math.max(s.finish, s.round)); s.clock = last ? null : RUN.clock;
  for (const [k, at] of Object.entries(RUN.opens)) if (s.round >= at && !s.basics.includes(k)) { s.basics.push(k); ev.push({ t: 'open', id: k }); }
  const flat = last ? s.foes.map((f) => f.uid) : []; if (last) { for (let i = ev.length - 1; i >= 0; i--) if (ev[i].t === 'call') ev.splice(i, 1); s.foes = []; s.mate = null; s.hp = s.maxHp; s.magic = s.maxMagic; s.egg = null; s.brood = []; s.sealed = true; } // she lands on whoever is still there, a minion spawned this very turn too (nobody ever sees that one, so it is not told), and then it is only you and her. They pay nothing. A new battle, so you meet her fresh: what counts is the hero you made (Dave)
  if (s.foes.length >= RUN.cap) { lastCall(s); ev.push({ t: 'full' }); return; } // the card waits; the table is full
  const f = makeFoe(s, id); s.foes.push(f); if (!s.met.includes(id)) s.met.push(id); const m = s.mate; const met = m?.uid && m.id === id && s.foes.find((x) => x.uid === m.uid); if (m?.of === id && !m.uid) m.uid = f.uid; else if (m?.uid) s.mate = null;
  s.next = drawFoe(s, s.round + 1); ev.push({ t: 'arrive', uid: f.uid, id, ...(last ? { flat } : {}) }); if (met) { met.mate = f.uid; f.mate = met.uid; ev.push({ t: 'pair', uids: [met.uid, f.uid], ids: [met.id, id] }); }
}
export const howlOn = (s, f) => s.foes.reduce((a, x) => a + (x !== f && x.hp > 0 ? x.traits.howl || 0 : 0), 0);
// Exactly what this monster will hit for this turn, as things stand. (Beat the wolf and everyone else's number drops.)
export const snuffed = (s) => !!s.foes?.some((f) => f.hp > 0 && f.traits.snuff); // the Lamp-Snuffer is here: the heart is out, and boosts nothing
export const isRock = (f) => !!(f.faded && f.traits.stone); // solid stone this turn: nothing hurts it, and it hurts nobody
export const slamOf = (f) => (f.slamIn === 1 ? (f.traits.slam > 1 ? f.traits.slam : 2) : 1); // its big turn. (1 is from a run saved when a slam was only double)
export const hitOf = (s, f) => (isRock(f) ? 0 : (f.roll + f.bonus + howlOn(s, f) + unitedOn(s)) * slamOf(f) + (f.fuseIn === 1 ? f.traits.fuse : 0) + (f.breathIn === 1 ? f.traits.breath : 0));
export const lastStand = (s) => !!s.foes?.some((f) => f.part === 3); // the Queen's last third: every die on the grid strikes
// What her next egg holds: a little one like a monster this run has met, never the same one twice until all have come
const eggOf = (s) => { const can = s.met.filter((id) => { const M = MONSTERS[id]; const t = Object.keys(M.traits); return M.lv <= 2 && !M.solo && t.length && !t.some((x) => ['bounty', 'fade'].includes(x)); }); const left = can.filter((id) => !s.brood.includes(id)); const from = left.length ? left : can.length ? can : ['cinderling']; return from[Math.floor(rand(s) * from.length)]; };
export const mustHit = (s) => s.foes.filter((f) => f.hp > 0 && f.traits.taunt);
const nextAim = (s) => { const g = mustHit(s); return [...(g.length ? g : s.foes.filter((f) => f.hp > 0))].sort((a, b) => (a.faded || a.traits.armour ? 1 : 0) - (b.faded || b.traits.armour ? 1 : 0) || (a.helper ? 1 : 0) - (b.helper ? 1 : 0) || a.hp - b.hp)[0] || null; };
function pickTarget(s) { const g = mustHit(s); const pool = g.length ? g : s.foes.filter((f) => f.hp > 0); const now = pool.find((f) => f.uid === s.target); if (!now || (now.faded && pool.some((f) => !f.faded))) s.target = nextAim(s)?.uid ?? null; } // never left on one that attack passes through this turn, if there is another; and never started on a helper, which pays nothing, while a real one stands
export function setTarget(s, uid) { const f = s.foes.find((x) => x.uid === uid && x.hp > 0); const g = mustHit(s); if (!f || (g.length && !g.includes(f))) return false; s.target = uid; return true; }

export const springOf = (s) => HERO.spring + s.spring; // magic that comes back every turn
function startTurn(s) {
  s.board = null; s.used = []; s.mods = {}; s.freeLeft = ROLLS.free + s.quick; s.paidLeft = ROLLS.paid;
  for (const f of s.foes) f.roll = die(s, f.die);
  for (const f of s.foes) if (f.traits.web) { f.webs ||= []; const free = slotsOn(s).filter((k) => !s.foes.some((x) => x.webs?.includes(k))); if (f.webs.length < RUN.webs && free.length) f.webs.push(free[Math.floor(rand(s) * free.length)]); } // one more die every turn, and they stay stuck until it falls (Dave)
  const stuck = s.foes.flatMap((f) => f.webs || []); s.webbed = stuck.length ? stuck : null;
  if (s.turn > 1) s.magic = Math.min(s.maxMagic, s.magic + springOf(s));
  pickTarget(s);
}

// ------------------------------------------------------------------ dice
export const slotsOn = (s) => SLOTS.filter((k) => s.dice[k]);
// Every face of a die, 1 to its size: { n, side, sym, count, pays } (side: a weapon side's colour. sym: its bonus icon, how many, and what they pay)
const FACES = new Map(); // the same die always has the same faces, so each is worked out once
export function facesOf(d) { const id = d.weapon || d.talent || 'body'; let row = FACES.get(id); if (!row) FACES.set(id, row = []); const i = d.size * 4 + (d.metal || 0); return row[i] || (row[i] = makeFaces(d)); }
function makeFaces(d) {
  const faces = Array.from({ length: d.size }, (_, i) => ({ n: i + 1 })); if (d.talent) for (const f of faces) f.sym = TALENTS[d.talent].sym;
  if (d.weapon) {
    const W = WEAPONS[d.weapon]; const metal = d.metal || 0; for (const f of faces) f.side = sideOf(d.weapon, f.n, metal);
    const n = metal >= 2 ? d.size : metal === 1 ? d.size / 2 : 1;
    if (evenly(d.weapon, metal)) for (const f of faces) Object.assign(f, { sym: W.sym, count: 1, pays: d.size + 1 - f.n });
    else if (metal >= 0) faces.slice(-n).forEach((f, i, a) => { f.sym = W.sym; f.count = metal >= 2 && i === a.length - 1 ? 2 : 1; f.pays = f.count * W.per; });
  }
  return faces;
}
export const faceAt = (d, v) => facesOf(d)[v - 1];
export function roll(s) {
  if (s.phase !== 'roll') return false;
  s.board = {}; for (const k of slotsOn(s)) s.board[k] = die(s, s.dice[k].size);
  s.phase = 'shape'; return true;
}
export const isWebbed = (s, k) => !!s.webbed?.includes(k);
export function rerollInfo(s) { return s.phase !== 'shape' ? { kind: 'none' } : s.freeLeft > 0 ? { kind: 'free', left: s.freeLeft, perDie: 0 } : s.paidLeft > 0 && s.magic > 0 ? { kind: 'paid', left: s.paidLeft, perDie: 1, most: s.magic } : { kind: 'none' }; }
export function canReroll(s, slots) { const i = rerollInfo(s); return i.kind !== 'none' && slots.length > 0 && slots.length <= ROLLS.most && slots.every((k) => s.board[k] && !isWebbed(s, k)) && (i.kind === 'free' || slots.length <= s.magic); }
export function reroll(s, slots) {
  if (!canReroll(s, slots)) return false;
  if (s.freeLeft > 0) s.freeLeft -= 1; else { s.paidLeft -= 1; s.magic -= slots.length; }
  for (const k of SLOTS) if (slots.includes(k)) s.board[k] = die(s, s.dice[k].size);
  return true;
}

// ------------------------------------------------------------------ reading the board
const LINES = [[[['NW', 'N', 'NE'], ['W', 'C', 'E'], ['SW', 'S', 'SE']], 'atk'], [[['NW', 'W', 'SW'], ['N', 'C', 'S'], ['NE', 'E', 'SE']], 'block']]; // rows hit, columns shield
const ZERO = () => ({ atk: 0, block: 0, pierce: 0, magic: 0, heal: 0, gold: 0, splash: 0 });
const longest = (list) => { let best = []; let run = []; for (let v = 1; v <= 10; v++) { if (list.includes(v)) { run.push(v); if (run.length > best.length) best = [...run]; } else run = []; } return best; }; // the longest run of numbers
// What the board pays: totals, each lane, combos, and where every point came from ({ slot, sym, n, why }).
export function tally(s, board = s.board, { mods = s.mods, trace = true } = {}) {
  const T = ZERO(); const from = []; const lanes = []; const combos = [];
  const add = (sym, n, slot, why) => { if (!n || (sym === 'gold' && s.sealed)) return; T[sym] += n; if (trace) from.push({ slot, sym, n, why }); };
  if (!board) return { ...T, all: 0, from, lanes, combos };
  const num = (k) => { const d = s.dice[k]; const v = board[k]; return d && v ? v : 0; };
  const shown = {}; const show = (sym, slot) => (shown[sym] ||= []).push(slot); // which dice show which colour: what the heart can add to
  for (const k of WHITE) if (board[k]) { const sym = whiteSym(board[k]); show(sym, k); add(sym, board[k], k, 'number'); } // every white die pays what it shows, wherever it sits
  for (const L of LANES) {
    const hand = board[L.hand]; if (!hand) continue; const d = s.dice[L.weapon]; const job = strengthOf(s.dice, L, board[L.weapon]); add(job, hand, L.hand, 'strength');
    const f = d && board[L.weapon] ? faceAt(d, board[L.weapon]) : null; lanes.push({ key: L.key, job, hand, bare: !d }); if (!f) continue; // a bare hand punches, but it is not an attack die: the heart's 6 does nothing for it
    add(job, f.n, L.weapon, 'weapon'); show(job, L.weapon); if (f.sym) { add(f.sym, f.pays, L.weapon, 'symbol'); if (f.sym !== job) show(f.sym, L.weapon); } // one die, one boost
  }
  for (const k of ['SW', 'SE']) { const d = s.dice[k]; if (d && num(k)) { add(TALENTS[d.talent].sym, num(k), k, 'talent'); show(TALENTS[d.talent].sym, k); } }
  if (board.C && !snuffed(s)) { const sym = HEART_SYM[board.C]; for (const k of shown[sym] || []) add(sym, heartAdds(s.heart, board.C), k, 'heart'); }
  if (lastStand(s)) for (const k of SLOTS) add('atk', num(k), k, 'last'); // her last stand: whatever a die shows, it strikes as well
  if (s.edge) add('atk', s.edge, null, 'Keen Edge'); if (s.skin) add('block', s.skin, null, 'Thick Skin');
  for (const [set, sym] of LINES) for (const l of set) { const a = l.map(num); if (a[0] && a[0] === a[1] && a[1] === a[2]) { combos.push({ kind: 'triple', sym, n: TRIPLE, slots: l, of: a[0] }); add(sym, TRIPLE, null, 'triple'); } }
  const seen = new Map(); for (const k of SLOTS) { const v = num(k); if (v && !seen.has(v)) seen.set(v, k); }
  const best = longest([...seen.keys()]);
  if (STRAIGHT[best.length]) { combos.push({ kind: 'straight', sym: 'atk', n: STRAIGHT[best.length], slots: best.map((v) => seen.get(v)), length: best.length }); add('atk', STRAIGHT[best.length], null, 'straight'); }
  let all = 0; for (const [sym, n] of Object.entries(mods || {})) { if (sym === 'all') all += n; else if (sym in T) add(sym, n, null, 'power'); }
  return { ...T, all, from, lanes, combos };
}

// One number short of a straight, or of a longer one: { length, needs: [numbers], has }. null when nothing you could still do this turn would land it.
export function shortOf(s) {
  if (s.phase !== 'shape') return null; const now = {}; for (const k of slotsOn(s)) now[k] = s.board[k]; const had = longest(Object.values(now)).length; let best = { length: Math.max(had, Math.min(...Object.keys(STRAIGHT)) - 1), needs: [] };
  const can = rerollInfo(s).kind !== 'none'; const turn = basicInfo(s, 'heart').ok ? [heartTo(s, 1), heartTo(s, -1)] : [];
  for (const k of slotsOn(s)) for (let v = 1; v <= s.dice[k].size; v++) {
    if (v === now[k] || !((can && !isWebbed(s, k)) || (k === 'C' && turn.includes(v)))) continue; const { length } = longest(Object.values({ ...now, [k]: v }));
    if (length > best.length) best = { length, needs: [v] }; else if (length === best.length && best.needs.length && !best.needs.includes(v)) best.needs.push(v);
  }
  return best.needs.length ? { length: best.length, needs: best.needs.sort((a, b) => a - b), has: had } : null;
}

// ------------------------------------------------------------------ powers
export function powerInfo(s, id) { const p = s.powers.find((x) => x.id === id); if (!p) return null; const P = POWERS[id]; const cost = P.cost[p.lv]; const why = s.phase !== 'shape' ? 'Roll first' : s.used.includes(id) ? 'Used this turn' : s.magic < cost ? `Need ${cost - s.magic} more magic` : ''; const shut = !why && Object.keys(P.pay[p.lv]).every((k) => k === 'atk') && !!s.foes.find((f) => f.uid === s.target)?.traits.armour; return { id, lv: p.lv, name: powerName(id, p.lv), cost, pay: P.pay[p.lv], counter: !!P.counter, ok: !why && !shut, shut, why: shut ? 'Its Shields stop this. Aim at another, or use Pierce' : why }; } // shut: all Attack, and the one you aim at has Shields, so the magic would be wasted
export function usePower(s, id) {
  const i = powerInfo(s, id); if (!i?.ok) return false;
  s.magic -= i.cost; s.used.push(id);
  for (const [k, n] of Object.entries(i.pay)) { if (k === 'reroll') s.freeLeft += n; else s.mods[k] = (s.mods[k] || 0) + n; }
  if (i.counter) s.mods.counter = 1;
  return true;
}

// The two everyone gets. heartTo: what the heart would show one up (dir 1) or one down (dir -1), or null at the end of the die.
export const heartTo = (s, dir) => { const v = (s.board?.C || 0) + dir; return s.board?.C && v >= 1 && v <= s.dice.C.size ? v : null; };
export function basicInfo(s, id) {
  const { name, cost } = BASICS[id]; let why = !s.basics.includes(id) ? `Opens in round ${RUN.opens[id]}` : s.phase !== 'shape' ? 'Roll first' : id === 'heart' && s.used.includes('heart') ? 'Used this turn' : id === 'mend' && s.hp >= s.maxHp ? 'Your health is full' : '';
  if (!why && s.magic < cost) why = `Need ${cost - s.magic} more magic`; if (!why && id === 'mend' && s.hp + tally(s).heal >= s.maxHp) why = 'What you have already heals you to full';
  return { id, name, cost, ok: !why, why };
}
export function mend(s) { if (!basicInfo(s, 'mend').ok) return 0; const n = Math.min(BASICS.mend.heal, s.maxHp - s.hp); s.magic -= BASICS.mend.cost; s.hp += n; s.stats.healed += n; return n; }
export function turnHeart(s, dir) { const v = heartTo(s, dir); if (v == null || !basicInfo(s, 'heart').ok) return false; s.magic -= BASICS.heart.cost; s.used.push('heart'); s.board.C = v; return true; }

// ------------------------------------------------------------------ locking in
// Your blow lands first, then every monster still standing hits back. Nothing here is random, so preview() can say exactly what will happen.
function clash(s, ev) {
  const T = tally(s); const tgt = s.foes.find((f) => f.uid === s.target); let thorn = 0; let spill = null;
  const wall = (f, n, fromPower = 0) => (f.traits.armour ? Math.min(n, f.traits.armour + fromPower) : 0); // what its Shields stop: that much of what the dice throw, and everything a power added (Dave: a power that hurt Shellback stopped working on the bigger ones). Only Pierce goes by
  const might = s.mods.atk || 0; const wide = s.mods.splash || 0;
  const twice = (f) => (f.cracked ? 2 : 1); // fresh out of the rock, everything hurts it double
  const hurt = (f, n, how) => { const d = Math.min(f.hp, Math.max(0, n) * twice(f)); f.hp -= d; s.stats.dealt += d; ev.push({ t: how, uid: f.uid, n: d, left: f.hp }); return d; };
  if (tgt && T.atk + T.pierce > 0) {
    const stop = tgt.faded ? T.atk : wall(tgt, T.atk, might); tgt.swings += 1; // its Shields block your Attack every turn, as yours block theirs; Pierce goes through both
    if (stop) ev.push({ t: 'stopped', uid: tgt.uid, n: stop, why: isRock(tgt) ? 'stone' : tgt.faded ? 'faded' : 'armour' });
    const through = isRock(tgt) ? 0 : T.pierce; const d = hurt(tgt, T.atk - stop + through, 'hit');
    if (tgt.traits.thorns && d > 0) { thorn = tgt.traits.thorns; ev.push({ t: 'thorns', uid: tgt.uid, n: thorn }); }
    // What the target did not need is lost: that is the choice. But a straight carries it on, all of it, to the one monster you would aim at next, and there it stops (Dave)
    const over = T.atk - stop + through - Math.ceil(d / twice(tgt)); const next = tgt.hp <= 0 && over > 0 && T.combos.some((c) => c.kind === 'straight') ? nextAim(s) : null;
    if (next && !next.faded) { const n = hurt(next, over - wall(next, over, might), 'spill'); if (n) { spill = { uid: next.uid, from: tgt.uid, n }; Object.assign(ev[ev.length - 1], { from: tgt.uid }); } else ev.pop(); }
    s.stats.best = Math.max(s.stats.best, d + (spill?.n || 0));
  }
  for (const f of s.foes) {
    if (f.hp <= 0) continue; const sp = f === tgt || f.faded ? 0 : T.splash - wall(f, T.splash, wide); const all = f.faded ? 0 : Math.max(0, T.all - (f.traits.armour || 0));
    if (sp + all > 0) hurt(f, sp + all, 'splash');
  }
  let shields = T.block; let taken = 0;
  const heal = Math.min(T.heal, s.maxHp - s.hp); s.hp += heal; s.stats.healed += heal; if (heal) ev.push({ t: 'heal', n: heal });
  s.magic = Math.min(s.maxMagic, s.magic + T.magic); earn(s, T.gold);
  if (bossOf(s)?.hp <= 0) return { T, taken: 0, spare: shields, spill, wins: true }; // the Queen is down, and it is over
  // your shields meet the drainers first, then the hardest hitter: the same damage in all, spent where it saves you most
  let worst = null; const got = []; const sly = (f) => (f.traits.drain ? 1 : 0);
  for (const f of s.foes.filter((x) => x.hp > 0).sort((a, b) => sly(b) - sly(a) || hitOf(s, b) - hitOf(s, a))) {
    const n = hitOf(s, f); const stop = f.traits.pierce ? 0 : Math.min(shields, n); shields -= stop; const net = n - stop; taken += net; s.stats.blocked += stop; if (net > 0) (s.stats.by ||= {})[f.id] = (s.stats.by[f.id] || 0) + net; if (isRock(f)) continue;
    if (net > 0 && (!worst || net > worst.net)) worst = { net, uid: f.uid, id: f.id, name: f.name };
    if (net > 0) got.push(f); ev.push({ t: 'foe', uid: f.uid, n, blocked: stop, hurt: net, slam: f.slamIn === 1, ...(f.fuseIn === 1 ? { burst: 1 } : {}), ...(f.breathIn === 1 ? { fire: 1 } : {}) });
  }
  for (const f of got) {
    if (f.traits.drain) { const g = Math.min(s.magic, f.traits.drain); s.magic -= g; if (g) ev.push({ t: 'drain', uid: f.uid, n: g }); }
  }
  if (s.mods.counter && shields > 0) { const f = tgt?.hp > 0 ? tgt : s.foes.find((x) => x.hp > 0); if (f && !f.faded) hurt(f, Math.max(0, shields - (f.traits.armour || 0)), 'counter'); }
  s.hp = Math.max(0, s.hp - taken - thorn); s.stats.taken += taken + thorn;
  if (s.hp <= 0) s.killer = worst || (tgt && { uid: tgt.uid, id: tgt.id, name: tgt.name });
  const fell = s.foes.filter((f) => f.hp <= 0).length; if (fell > 1 && s.hp > 0) { const n = s.maxMagic - s.magic; s.magic = s.maxMagic; ev.push({ t: 'multi', count: fell, n }); } // a double kill: go for them both, and the magic you did not roll for comes anyway
  return { T, taken: taken + thorn, spare: shields, spill };
}
// What locking in now would do: { T, taken, hp, dies, falls: [uid], foes: { uid: hp left }, magic, gold }
export function preview(s) {
  if (s.phase !== 'shape') return null; const c = structuredClone(s); const r = clash(c, []);
  return { T: r.T, taken: r.taken, spare: r.spare, spill: r.spill, hp: c.hp, wins: c.hp > 0 && bossOf(c)?.hp <= 0, dies: c.hp <= 0, falls: c.foes.filter((f) => f.hp <= 0).map((f) => f.uid), foes: Object.fromEntries(c.foes.map((f) => [f.uid, f.hp])), magic: c.magic, gold: c.gold };
}
// Lock in the turn. Returns the events in the order they happened, for the screen to play.
export function lockIn(s) { const ev = turn(s); s.score = s.gold; return ev; }
function turn(s) {
  if (s.phase !== 'shape') return null;
  const ev = []; const { T } = clash(s, ev);
  for (const c of T.combos) { s.stats[c.kind === 'triple' ? 'triples' : 'straights'] += 1; }
  if (s.hp <= 0) { s.phase = 'over'; ev.push({ t: 'over', killer: s.killer }); return ev; }
  if (s.hp < s.maxHp / 2 && (!s.stats.low || s.hp < s.stats.low.hp)) s.stats.low = { hp: s.hp, round: s.round };
  const many = ev.find((e) => e.t === 'multi'); if (many) { s.stats.multis = (s.stats.multis || 0) + 1; }
  for (const f of s.foes.filter((x) => x.hp <= 0)) {
    const bounty = f.bountyLeft > 0 ? f.traits.bounty : 0; const g = s.sealed ? 0 : f.helper ? f.traits.flee || 0 : f.gold + bounty + s.purse; earn(s, g);
    if (!f.helper) { s.stats.kills += 1; s.stats.byLevel[f.lv - 1] += 1; const n = RUN.picks[f.lv - 1]; for (let i = 0; i < n; i++) s.picks.push({ from: f.uid, foe: f.id, each: f.lv === 4, ...(f.id === RUN.first ? { first: true } : {}) }); }
    const other = f.mate && s.foes.find((x) => x.uid === f.mate); const both = !!f.alone; if (other) other.alone = true; if (both) s.picks.push({ from: f.uid, foe: f.id, each: false, pair: true }); // the second of a pair to fall: one more upgrade
    ev.push({ t: 'fall', uid: f.uid, id: f.id, gold: g, bounty, picks: f.helper ? 0 : RUN.picks[f.lv - 1] }); if (both) ev.push({ t: 'both', uid: f.uid });
  }
  const fell = s.foes.filter((f) => f.hp <= 0).length; if (fell) for (const f of s.foes) if (f.hp > 0 && f.traits.hungry) { const n = f.traits.hungry * fell; f.bonus += n; f.fed = (f.fed || 0) + fell; ev.push({ t: 'feed', uid: f.uid, n }); } // every one that falls in front of it makes it stronger
  const won = bossOf(s)?.hp <= 0; const room = s.foes.length >= RUN.cap; s.foes = s.foes.filter((f) => f.hp > 0); const rest = room && s.foes.length > 0 && s.foes.length < RUN.cap && s.clock != null && breathes(s);
  if (won) { const row = T.combos.find((c) => c.kind === 'straight'); s.stats.last = { n: T.atk + T.pierce + T.all, row: row?.length || 0 }; s.won = true; s.phase = 'over'; s.picks = []; ev.push({ t: 'won', id: RUN.boss }); return ev; }
  s.united = s.foes.length >= RUN.cap && !bossOf(s) ? (s.united || 0) + 1 : 0; // another turn together, or broken up
  // the monsters' own upkeep
  for (const f of [...s.foes]) {
    f.age += 1; if (f.bountyLeft) f.bountyLeft -= 1;
    if (f.traits.rage) f.bonus += f.traits.rage;
    if (f.traits.regrow && f.hp < f.maxHp) { const n = Math.min(f.traits.regrow, f.maxHp - f.hp); f.hp += n; ev.push({ t: 'regrow', uid: f.uid, n, left: f.hp }); }
    if (f.traits.fade || f.traits.stone) f.faded = !f.faded; if (f.traits.stone) f.cracked = !f.faded;
    if (f.fuseIn) { f.fuseIn -= 1; if (!f.fuseIn) { s.foes.splice(s.foes.indexOf(f), 1); ev.push({ t: 'gone', uid: f.uid, id: f.id, why: 'burst' }); continue; } }
    if (f.fleeIn) { f.fleeIn -= 1; if (!f.fleeIn) { s.foes.splice(s.foes.indexOf(f), 1); ev.push({ t: 'gone', uid: f.uid, id: f.id, why: 'flee' }); continue; } }
    if (f.slamIn) f.slamIn = f.slamIn === 1 ? 3 : f.slamIn - 1;
    if (f.callIn) { f.callIn -= 1; if (!f.callIn) { f.callIn = 3; if (s.foes.length < RUN.cap) { const h = makeFoe(s, MONSTERS[f.id].helper, { helper: true }); s.foes.push(h); ev.push({ t: 'call', uid: f.uid, helper: h.uid, id: h.id }); } } }
  }
  for (const f of s.foes) if (f.traits.tend) for (const x of s.foes) if (x !== f && x.hp < x.maxHp) { const n = Math.min(f.traits.tend, x.maxHp - x.hp); x.hp += n; ev.push({ t: 'regrow', uid: x.uid, n, left: x.hp, by: f.uid }); }
  const q = bossOf(s); if (q?.part) {
    const part = q.hp > q.maxHp / 3 ? 1 : 3;
    if (part > q.part) { q.part = part; q.breathIn = RUN.fire; ev.push({ t: 'part', uid: q.uid, n: part }); } else if (q.breathIn) q.breathIn = q.breathIn === 1 ? RUN.fire : q.breathIn - 1;
    if (!s.egg) { s.egg = { id: eggOf(s), in: 1 }; if (!s.brood.length) ev.push({ t: 'nest', uid: q.uid }); } else if (--s.egg.in <= 0) { // the first one shows a turn ahead, like every one after it
      if (s.foes.length < RUN.cap) { const h = makeFoe(s, s.egg.id, { helper: true, young: true }); s.foes.push(h); s.brood.push(s.egg.id); ev.push({ t: 'hatch', uid: q.uid, helper: h.uid, id: h.id }); } s.egg = { id: eggOf(s), in: RUN.brood.every }; }
  }
  s.turn += 1; if (rest) { s.clock = RUN.clock; ev.push({ t: 'breather', turns: s.clock }); } else if (s.clock != null) s.clock -= 1;
  // clear the table and the next comes at once, two of them from round 8 on; but never one that comes only for the Queen to land on
  if (!s.foes.length) { const mine = ev.some((e) => e.t === 'fall'); if (mine) { earn(s, RUN.clearGold); s.stats.clears += 1; } const two = s.round + 1 >= RUN.pair && s.round + 2 < s.finish; ev.push({ t: 'clear', gold: mine ? RUN.clearGold : 0, two }); arrive(s, ev); if (two) arrive(s, ev); } else if (s.clock != null && s.clock <= 0) arrive(s, ev);
  startTurn(s);
  if (s.foes.length >= RUN.cap && !bossOf(s)) { const all = (u) => s.foes.reduce((a, f) => a + hitOf({ ...s, united: u }, f), 0); ev.push(s.united ? { t: 'unite', n: all(s.united) - all(0) } : { t: 'four' }); }
  s.phase = s.picks.length ? 'deck' : 'roll'; if (s.phase === 'deck') skipIfEmpty(s);
  return ev;
}

// ------------------------------------------------------------------ upgrades
// Beat a monster, choose a deck, see three cards, keep one. The first step is free; gold buys a second or a third step on the same card.
const bigger = (size, n) => SIZES[Math.min(SIZES.length - 1, SIZES.indexOf(size) + n)];
const WHITES = ['N', 'W', 'E', 'S'];
// Every card a deck could deal this hero right now: { key, kind, id, slot, steps: [..up to 3 previews], w }
export function cardPool(s, deck) {
  const out = []; const grow = (places) => { for (const k of places) { const d = s.dice[k]; if (!d) continue; const room = SIZES.length - 1 - SIZES.indexOf(d.size); if (room > 0) out.push({ key: `grow:${k}`, kind: 'grow', slot: k, w: 1, steps: Array.from({ length: Math.min(3, room) }, (_, i) => ({ size: bigger(d.size, i + 1) })) }); } };
  if (deck === 'dice') {
    grow([...SIDES.weapon, ...SIDES.talent]);
    // a new weapon or a new talent: you say left or right, and it fills an empty place or takes the place of what is there
    const deal = (kind, id, w) => { const c = { key: `${kind}:${id}`, kind, id, w, needsSide: true, steps: [{}, {}, {}] }; if (SIDES[kind].some((k) => dieAfter(s, c, 0, k))) out.push(c); };
    const held = (id) => SIDES.weapon.filter((k) => s.dice[k]?.weapon === id).length; const room = SIDES.weapon.some((k) => !s.dice[k]); const late = s.round >= RUN.specialAt;
    deal('weapon', 'sword', room ? 1.8 : 1.2); if (!held('shield')) deal('weapon', 'shield', room ? 1.8 : 1.2);
    if (late) for (const id of Object.keys(WEAPONS)) if (!FIRST.includes(id) && !held(id)) deal('weapon', id, room ? 1.2 : 0.8);
    if (late) for (const k of SIDES.weapon) { const d = s.dice[k]; const m0 = d?.metal ?? 0; if (d && m0 < 2) out.push({ key: `metal:${k}`, kind: 'metal', id: d.weapon, slot: k, w: 1, steps: METALS.slice(m0 + 1).map((_, i) => ({ metal: m0 + 1 + i })) }); }
    const corner = SIDES.talent.some((k) => !s.dice[k]); for (const id of Object.keys(TALENTS)) if (!SIDES.talent.some((k) => s.dice[k]?.talent === id)) deal('talent', id, corner ? 0.8 : 0.35);
  }
  if (deck === 'power') for (const id of Object.keys(POWERS)) {
    const p = s.powers.find((x) => x.id === id); const full = s.powers.length >= POWER_MAX;
    if (p) { const more = POWERS[id].cost.map((_, lv) => ({ lv })).slice(p.lv + 1, p.lv + 4); if (more.length) out.push({ key: `level:${id}`, kind: 'level', id, w: 1.3, steps: more }); }
    else if (!POWERS[id].starter) out.push({ key: `learn:${id}`, kind: 'learn', id, w: 1, ...(full ? { swap: true, steps: [{}, {}, {}] } : { steps: [0, 1, 2].map((lv) => ({ lv })) }) }); // no room: you say which one it takes the place of
  }
  if (deck === 'hero') grow(WHITES); // the four white dice are the hero's own body (Dave), so they come with health and magic and not among the weapons
  if (deck === 'hero') for (const [id, B] of Object.entries(BOONS)) { if ((s.boons[id] || 0) >= (B.max ?? 99) || (B.hurtOnly && s.hp >= s.maxHp)) continue; out.push({ key: `boon:${id}`, kind: 'boon', id, w: 1, steps: B.steps.map((n) => ({ n })) }); }
  return out;
}
const twins = (s, a, b) => a.kind === 'weapon' && b.kind === 'grow' && s.dice[b.slot]?.weapon === a.id; // a Sword card on your Sword makes it one bigger, and so does its own card: never both in one deal
export const decksOpen = (s) => { const p = s.picks[0]; if (p?.first) return ['dice']; const gone = p?.each ? p.gone || [] : []; const open = Object.keys(DECKS).filter((d) => cardPool(s, d).length); const left = open.filter((d) => !gone.includes(d)); return left.length ? left : open; };
export const isThin = (s) => s.maxHp <= HERO.hp && s.round >= RUN.levelAt[1]; // past act one, and still with the health you began with: nobody has beaten the Queen that way
const skipIfEmpty = (s) => { if (!decksOpen(s).length) { s.picks = []; s.phase = 'roll'; } };
export function chooseDeck(s, deck) {
  if (s.phase !== 'deck' || !decksOpen(s).includes(deck)) return false;
  const pool = cardPool(s, deck); const cards = [];
  if (s.picks[0].first) { s.offer = { deck, cards: FIRST.map((id) => pool.find((c) => c.key === `weapon:${id}`)) }; s.phase = 'card'; return s.offer; } // your first card is a weapon
  // A shuffled deck (Dave): what you have been shown goes to the bottom, so nothing comes again until the rest has had its turn. s.seen: what has gone by in each deck.
  const seen = ((s.seen ||= {})[deck] ||= []); const fresh = (all) => { const from = all.filter((c) => !seen.includes(c.key)); if (from.length) return from; const back = all.map((c) => c.key); seen.splice(0, seen.length, ...seen.filter((k) => !back.includes(k))); return all; };
  const draw = (all) => { const from = fresh(all); let r = rand(s) * from.reduce((a, c) => a + c.w, 0); let i = 0; while (i < from.length - 1 && (r -= from[i].w) > 0) i++; const c = pool.splice(pool.indexOf(from[i]), 1)[0]; cards.push(c); seen.push(c.key); for (const x of pool.filter((y) => twins(s, c, y) || twins(s, y, c))) pool.splice(pool.indexOf(x), 1); };
  if (deck === 'dice' && SIDES.weapon.some((k) => !s.dice[k])) draw(pool.filter((c) => c.kind === 'weapon')); // while a hand is bare, one of the three is always a weapon
  if (deck === 'dice' && SIDES.talent.some((k) => !s.dice[k]) && pool.some((c) => c.kind === 'talent')) draw(pool.filter((c) => c.kind === 'talent')); // and while there is an empty place for a talent, one of them is always that
  if (deck === 'dice' && SIDES.weapon.every((k) => s.dice[k])) { const mine = pool.filter((c) => (c.kind === 'grow' || c.kind === 'metal') && SIDES.weapon.includes(c.slot)); if (mine.length) draw(mine); } // both hands full: one of the three is always for a weapon you hold, so there is hope in this deck
  if (deck === 'hero' && isThin(s)) draw(pool.filter((c) => c.id === 'health')); // and while you have only the health you began with, one of them raises it
  if (deck === 'power' && pool.some((c) => c.swap)) { draw(pool.filter((c) => c.swap)); while (cards.length < OFFER && pool.some((c) => !c.swap)) draw(pool.filter((c) => !c.swap)); } // three in hand: one new power, and the rest make yours stronger
  while (cards.length < OFFER && pool.length) draw(pool);
  if (cards.every((c) => c.swap || (c.needsSide && SIDES[c.kind].every((k) => s.dice[k] && s.dice[k][c.kind] !== c.id)))) { if (cards.length >= OFFER) cards.pop(); cards.push({ key: 'keep', kind: 'keep', w: 0, steps: [{ gold: RUN.keep }] }); } // every card would trade something away: one becomes no, thank you
  shuffle(s, cards);
  s.offer = { deck, cards }; s.phase = 'card'; return s.offer;
}
// The die you would hold after taking a new weapon or talent at this step on this side. In an empty place it is a d4 (then d6, d8); a shield starts one size bigger. In place of
// another it keeps that one's size and metal and goes one bigger (then two, three), and a second Sword on a Sword does the same: you always choose the hand (Dave).
// null: this step adds nothing.
export function dieAfter(s, c, step, side) {
  const old = s.dice[side]; if (!SIDES[c.kind]?.includes(side)) return null; const at = Math.max(old ? SIZES.indexOf(old.size) + 1 : 0, WEAPONS[c.id]?.big || 0) + step; const top = SIZES.length - 1;
  if (at > top && (step || old?.[c.kind] === c.id)) return null; const size = SIZES[Math.min(top, at)]; if (c.kind === 'talent') return { size, talent: c.id };
  return { size, weapon: c.id, metal: Math.max(FIRST.includes(c.id) ? BASIC : 0, old?.metal ?? (old ? 0 : BASIC)) }; // a special weapon is never plainer than Bronze
}
// The power you would hold after giving up `out` for this one. It comes in at the same level (then one, two higher). null: there is no such level.
export function powerAfter(s, c, step, out) { const old = c.swap && s.powers.find((p) => p.id === out); return old && old.lv + step < POWERS[c.id].cost.length ? { id: c.id, lv: old.lv + step } : null; }
export const sidesFor = (s, c) => (c.needsSide ? SIDES[c.kind].filter((k) => dieAfter(s, c, 0, k)) : c.swap ? s.powers.map((p) => p.id) : []); // where this card can go: a side of the board, or the place of one of your powers
export const priceOf = (step) => PRICE[step];
export function canTake(s, i, step, side) { const c = s.offer?.cards[i]; return s.phase === 'card' && !!c?.steps[step] && s.gold >= PRICE[step] && (!c.needsSide || !!dieAfter(s, c, step, side)) && (!c.swap || !!powerAfter(s, c, step, side)); }
export function takeCard(s, i, step = 0, side = null) {
  if (!canTake(s, i, step, side)) return false;
  const c = s.offer.cards[i]; const S = c.steps[step]; s.gold -= PRICE[step];
  if (c.kind === 'grow') s.dice[c.slot].size = S.size;
  if (c.kind === 'metal') s.dice[c.slot].metal = S.metal;
  if (c.needsSide) s.dice[side] = dieAfter(s, c, step, side);
  if (c.swap) s.powers = s.powers.map((p) => (p.id === side ? powerAfter(s, c, step, side) : p)); else if (c.kind === 'learn') s.powers.push({ id: c.id, lv: S.lv });
  if (c.kind === 'level') s.powers.find((p) => p.id === c.id).lv = S.lv;
  if (c.kind === 'keep') { s.gold += S.gold; s.stats.goldEarned += S.gold; } // a card won on the way to her still pays, though she has just landed
  if (c.kind === 'boon') {
    s.boons[c.id] = (s.boons[c.id] || 0) + 1; const n = S.n;
    if (c.id === 'health') { s.maxHp += n; s.hp += n; } if (c.id === 'rest') s.hp = Math.min(s.maxHp, s.hp + n);
    if (c.id === 'well') { s.maxMagic += n; s.magic += n; } if (c.id === 'heart') s.heart = Math.min(3, s.heart + 1);
    if (['spring', 'edge', 'skin', 'purse', 'quick'].includes(c.id)) s[c.id] += n; if (c.id === 'quick') s.freeLeft += n; if (c.id === 'spring') s.magic = Math.min(s.maxMagic, s.magic + n); // 'every turn' begins with this one
  }
  s.score = s.gold;
  const p = s.picks.shift(); if (p.each) for (const q of s.picks) if (q.from === p.from) q.gone = [...(q.gone || p.gone || []), s.offer.deck];
  s.taken.push({ round: s.round, key: c.key, step }); s.stats.upgrades += 1; s.offer = null;
  s.phase = s.picks.length ? 'deck' : 'roll'; if (s.phase === 'deck') skipIfEmpty(s);
  return true;
}

// what a monster's traits are doing right now, in words, for the card that opens when you touch it: only the traits it really has
export function foeNow(f, s) {
  const turns = (n) => `${n} ${n === 1 ? 'turn' : 'turns'}`; const helper = MONSTERS[MONSTERS[f.id].helper]?.name;
  const say = {
    slam: () => (f.slamIn === 1 ? 'Slams this turn.' : `Next slam in ${turns(f.slamIn - 1)}.`),
    call: () => (f.callIn === 1 ? `A ${helper} this turn.` : `A ${helper} in ${turns(f.callIn - 1)}.`),
    bounty: () => (f.bountyLeft ? `${turns(f.bountyLeft)} left.` : 'Too late now.'),
    fade: () => (f.faded ? 'Faded this turn.' : 'Fades next turn.'),
    stone: () => (f.faded ? 'Rock this turn.' : f.cracked ? 'Cracked now!' : 'Rock next turn.'),
    fuse: () => (f.fuseIn === 1 ? 'Bursts this turn!' : f.fuseIn ? (f.fuseIn === 2 ? 'Bursts next turn.' : `Bursts in ${turns(f.fuseIn - 1)}.`) : ''),
    flee: () => (f.fleeIn === 1 ? 'Last chance!' : f.fleeIn ? `${turns(f.fleeIn)} left.` : ''),
    hungry: () => (f.fed ? `Fed ${f.fed === 1 ? 'once' : f.fed === 2 ? 'twice' : `${f.fed} times`}.` : ''),
    web: () => (f.webs?.length ? `${f.webs.length} stuck now.` : ''),
    brood: () => (s?.egg ? `Next egg: ${MONSTERS[s.egg.id].name}, in ${turns(s.egg.in)}.` : ''),
    breath: () => (f.breathIn === 1 ? 'Fire this turn!' : f.breathIn ? 'Fire next turn.' : ''),
  };
  return Object.fromEntries(Object.keys(f.traits).filter((t) => say[t]).map((t) => [t, say[t]()]));
}

// ------------------------------------------------------------------ the end
// One thing to try next time, out of this very run: the first of these that fits. Worked out from the run as it ended; nothing is saved or sent for it.
const DECK_OF = { weapon: 'dice', grow: 'dice', metal: 'dice', talent: 'dice', learn: 'power', level: 'power', boon: 'hero' };
export function tipFor(s) {
  if (s.phase !== 'over' || s.won) return '';
  if (isThin(s) && s.round >= 10) return `Take a Max Health card. You still had only ${HERO.hp}.`;
  const kinds = (s.taken || []).map((t) => String(t.key).split(':')[0]).filter((k) => k !== 'keep'); const n = { dice: 0, power: 0, hero: 0 }; for (const t of s.taken || []) { const [k, at] = String(t.key).split(':'); const d = k === 'grow' && WHITES.includes(at) ? 'hero' : DECK_OF[k]; if (d) n[d] += 1; }
  if (kinds.length >= 5 && n.dice + n.power + n.hero === kinds.length) {
    if (n.dice === kinds.length) return 'Mix in Hero and Power cards. You took only Dice cards.';
    if (!n.hero) return 'Take some Hero cards. You had none.';
    if (!n.power) return 'Take some Power cards. You had none.';
    if (n.dice * 4 < kinds.length) return 'Take more Dice cards. They do most of the work.';
  }
  const weak = s.foes.length > 2 && s.foes.filter((f) => f.hp > 0 && !f.last && !f.helper && f.hp <= f.maxHp / 3).sort((a, b) => a.hp - b.hp)[0]; if (weak) return `Finish the weak ones. ${weak.name.split(',')[0]} had only ${weak.hp} health left.`;
  if (!s.sealed && s.gold >= PRICE[2]) return `Spend some gold. You had ${s.gold} left.`;
  if (s.magic - (s.board ? tally(s).magic : 0) >= BASICS.mend.cost * 2) return `Use your magic. Every ${BASICS.mend.cost} heals ${BASICS.mend.heal}.`;
  if (s.freeLeft > 1) return `Use your rerolls. You had ${s.freeLeft} left.`;
  if (s.foes.length >= RUN.cap && breathes(s)) return 'Table full? Beat one, and the next comes later.';
  if (s.killer?.id === RUN.boss) return s.foes.some((f) => f.part === 3) ? 'So close! Save Shields for the fire.' : s.gold >= PRICE[2] * 3 ? `Spend more before her. You carried ${s.gold}.` : 'Clear her little ones with Splash.';
  const trait = Object.keys(MONSTERS[s.killer?.id]?.traits || {})[0]; return trait && trait !== 'bounty' ? TRAITS[trait].aim : 'Finish one if you can.';
}
export const endOf = (s) => ({ id: s.id, name: s.name, look: s.look, round: s.round, won: !!s.won, score: s.won ? s.gold : 0, made: s.won ? s.gold : 0, home: s.won ? s.gold : 0, lost: s.won ? 0 : s.gold, // home: this run was scored by what it brought home. Older ones have no such thing, and are listed by themselves
  kills: s.stats.kills, turns: s.turn, killer: s.killer?.name || null, killerId: s.killer?.id || null, met: [...(s.met || [])], brood: [...(s.brood || [])], dice: structuredClone(s.dice), powers: structuredClone(s.powers), stats: { ...s.stats }, seed: s.seed });
export { SLOT_NAME, ROLE };
