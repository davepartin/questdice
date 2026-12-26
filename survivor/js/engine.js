// QuestDice Survivor: the rules. Plain functions over one plain object, so a run can be saved after every tap, replayed and simulated.
// No DOM, no clock, no Math.random: every die comes from the run's own seed (s.rng), so leaving and coming back never changes a roll.
//
//   const s = newRun({ name, look, seed })
//   s.phase: 'roll' -> roll(s) -> 'shape' -> reroll / usePower / setTarget -> lockIn(s) -> 'deck' (an upgrade is waiting) or 'roll' -> ... -> 'over'
//   'deck' -> chooseDeck(s, 'dice'|'power'|'hero') -> 'card' -> takeCard(s, i, step, side) -> 'deck' or 'roll'
import { SLOTS, SLOT_NAME, ROLE, LANES, SIZES, BLANKS, WEAPONS, TALENTS, TALENT_TEMPER, TALENT_SIZE, WEAPON_SIZE, BASIC, WHITE, BODY, whiteSym, strengthOf, HEART, HEART_SYM, TRIPLE, STRAIGHT, HERO, ROLLS, POWER_MAX, POWERS, BASICS, BOONS, DECKS, PRICE, OFFER, RUN, SCORE, MONSTERS, METALS } from './data.js';

export const VERSION = 1;

// ------------------------------------------------------------------ chance
export function rand(s) { s.rng = (s.rng + 0x6d2b79f5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const die = (s, n) => 1 + Math.floor(rand(s) * n);
function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ------------------------------------------------------------------ a new run
const basicWeapon = (k) => ({ size: WEAPON_SIZE, weapon: HERO.weapons[k], metal: BASIC });
export function newRun({ name = 'Knight', look = 'knight-blue', seed = Math.floor(Math.random() * 2 ** 31) } = {}) {
  const s = {
    v: VERSION, id: `${seed.toString(36)}-${Date.now().toString(36)}`, name, look, seed, rng: seed | 0, phase: 'roll',
    turn: 1, round: 0, clock: RUN.clock, hp: HERO.hp, maxHp: HERO.hp, magic: HERO.magic, maxMagic: HERO.maxMagic, gold: HERO.gold, score: 0,
    // the dice on your body; a slot that is not here is still empty
    dice: { N: { size: 4 }, W: { size: 4 }, C: { size: 6 }, E: { size: 4 }, S: { size: 4 }, NW: basicWeapon('NW'), NE: basicWeapon('NE') },
    heart: 1, powers: [{ id: HERO.power, lv: 0 }], boons: {}, edge: 0, skin: 0, spring: 0, purse: 0, quick: 0,
    board: null, freeLeft: 0, paidLeft: 0, used: [], mods: {}, target: null, webbed: null,
    foes: [], uid: 0, decks: [[], [], [], []], next: null, picks: [], offer: null, killer: null,
    stats: { kills: 0, byLevel: [0, 0, 0, 0], dealt: 0, taken: 0, blocked: 0, healed: 0, goldEarned: 0, triples: 0, straights: 0, clears: 0, best: 0, upgrades: 0 }, taken: [],
  };
  s.next = drawFoe(s, 1);
  for (let i = 0; i < RUN.opening; i++) arrive(s, []);
  s.round = 1; s.next = drawFoe(s, 2);
  startTurn(s);
  return s;
}

// ------------------------------------------------------------------ monsters
export const levelOf = (round) => { let l = 0; RUN.levelAt.forEach((at, i) => { if (round >= at) l = i; }); return l + 1; };
export const meanerBy = (round) => Math.max(0, Math.floor((round - RUN.meaner.from) / RUN.meaner.every)) + Math.max(0, round - RUN.meaner.late);
function drawFoe(s, round) {
  const lv = levelOf(round); const deck = s.decks[lv - 1];
  if (!deck.length) deck.push(...shuffle(s, Object.keys(MONSTERS).filter((k) => MONSTERS[k].lv === lv && !s.foes.some((f) => f.id === k && !f.helper))));
  return deck.pop();
}
function makeFoe(s, id, { helper = false } = {}) {
  const M = MONSTERS[id]; const T = M.traits;
  return { uid: ++s.uid, id, name: M.name, lv: M.lv, hp: helper ? Math.ceil(M.hp * 0.6) : M.hp, maxHp: helper ? Math.ceil(M.hp * 0.6) : M.hp, die: M.die, bonus: M.hit + meanerBy(s.round), traits: { ...T }, helper, gold: helper ? 0 : M.gold,
    roll: 0, age: 0, swings: 0, carried: 0, slamIn: T.slam ? 3 : 0, callIn: T.call ? 3 : 0, faded: false, bountyLeft: T.bounty ? 2 : 0 };
}
function arrive(s, ev) {
  const id = s.next; s.round += 1; s.clock = RUN.clock; s.score += SCORE.round;
  if (s.foes.length >= RUN.cap) { for (const f of s.foes) f.bonus += RUN.angry; ev.push({ t: 'angry', n: RUN.angry }); return; } // the card waits; the table is full
  const f = makeFoe(s, id); s.foes.push(f); s.next = drawFoe(s, s.round + 1); ev.push({ t: 'arrive', uid: f.uid, id });
}
export const howlOn = (s, f) => s.foes.reduce((a, x) => a + (x !== f && x.hp > 0 ? x.traits.howl || 0 : 0), 0);
// Exactly what this monster will hit for this turn, as things stand. (Beat the wolf and everyone else's number drops.)
export const hitOf = (s, f) => (f.roll + f.bonus + howlOn(s, f)) * (f.slamIn === 1 ? 2 : 1);
export const mustHit = (s) => s.foes.filter((f) => f.hp > 0 && f.traits.taunt);
function pickTarget(s) { const g = mustHit(s); const pool = g.length ? g : s.foes.filter((f) => f.hp > 0); if (!pool.some((f) => f.uid === s.target)) s.target = pool.length ? [...pool].sort((a, b) => a.hp - b.hp)[0].uid : null; }
export function setTarget(s, uid) { const f = s.foes.find((x) => x.uid === uid && x.hp > 0); const g = mustHit(s); if (!f || (g.length && !g.includes(f))) return false; s.target = uid; return true; }

export const springOf = (s) => HERO.spring + s.spring; // magic that comes back every turn
function startTurn(s) {
  s.dice.NE ||= basicWeapon('NE'); // a run saved before everyone started with a shield picks one up here
  s.board = null; s.used = []; s.mods = {}; s.freeLeft = ROLLS.free + s.quick; s.paidLeft = ROLLS.paid;
  for (const f of s.foes) f.roll = die(s, f.die);
  const webs = s.foes.filter((f) => f.traits.web).length; const slots = shuffle(s, slotsOn(s)); s.webbed = webs ? slots.slice(0, webs) : null;
  s.magic = Math.min(s.maxMagic, s.magic + springOf(s));
  pickTarget(s);
}

// ------------------------------------------------------------------ dice
export const slotsOn = (s) => SLOTS.filter((k) => s.dice[k]);
export const temperOf = (d) => (d.weapon ? WEAPONS[d.weapon].temper : d.talent ? TALENT_TEMPER : null);
// Every face of a die, 1 to its size: { n, blank, sym, count } (count: how many of the weapon's symbol sit on that number)
const FACES = new Map(); // the same die always has the same faces, so each is worked out once
export function facesOf(d) { const id = d.weapon || d.talent || 'body'; let row = FACES.get(id); if (!row) FACES.set(id, row = []); const i = d.size * 4 + (d.metal || 0); return row[i] || (row[i] = makeFaces(d)); }
function makeFaces(d) {
  const temper = temperOf(d); const blanks = temper ? BLANKS[temper] : [];
  const faces = Array.from({ length: d.size }, (_, i) => ({ n: i + 1, blank: blanks.includes(i + 1) }));
  if (d.talent) for (const f of faces) if (!f.blank) f.sym = TALENTS[d.talent].sym;
  if (d.weapon) {
    const live = faces.filter((f) => !f.blank); const metal = d.metal || 0;
    const n = metal >= 2 ? live.length : metal === 1 ? Math.ceil(live.length / 2) : 1;
    if (metal >= 0) live.slice(-n).forEach((f, i, a) => { f.sym = WEAPONS[d.weapon].sym; f.count = metal >= 2 && i === a.length - 1 && WEAPONS[d.weapon].per ? 2 : 1; f.pays = f.count * (WEAPONS[d.weapon].per || f.n); });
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
// What the board pays: totals, each lane, combos, and where every point came from ({ slot, sym, n, why }).
export function tally(s, board = s.board, { mods = s.mods, trace = true } = {}) {
  const T = ZERO(); const from = []; const lanes = []; const combos = [];
  const add = (sym, n, slot, why) => { if (!n) return; T[sym] += n; if (trace) from.push({ slot, sym, n, why }); };
  if (!board) return { ...T, all: 0, from, lanes, combos };
  const num = (k) => { const d = s.dice[k]; const v = board[k]; return !d || !v || ((d.weapon || d.talent) && facesOf(d)[v - 1].blank) ? 0 : v; }; // a blank is not a number
  const shown = {}; const show = (sym, slot) => (shown[sym] ||= []).push(slot); // which dice show which colour: what the heart can add to
  for (const k of WHITE) if (board[k]) { const sym = whiteSym(board[k]); show(sym, k); if (BODY.includes(k)) add(sym, board[k], k, 'number'); }
  for (const L of LANES) {
    const hand = board[L.hand]; if (!hand) continue; const d = s.dice[L.weapon]; const job = strengthOf(s.dice, L); add(job, hand, L.hand, 'strength');
    const f = d && board[L.weapon] ? faceAt(d, board[L.weapon]) : null; lanes.push({ key: L.key, job, hand, bare: !d, blank: !!f?.blank }); if (!f || f.blank) continue;
    add(job, f.n, L.weapon, 'weapon'); show(job, L.weapon); if (f.sym) { add(f.sym, f.pays, L.weapon, 'symbol'); show(f.sym, L.weapon); }
  }
  for (const k of ['SW', 'SE']) { const d = s.dice[k]; if (d && num(k)) { add(TALENTS[d.talent].sym, num(k), k, 'talent'); show(TALENTS[d.talent].sym, k); } }
  if (board.C) { const sym = HEART_SYM[board.C]; for (const k of shown[sym] || []) add(sym, board.C + HEART[s.heart].plus, k, 'heart'); }
  if (s.edge) add('atk', s.edge, null, 'Keen Edge'); if (s.skin) add('block', s.skin, null, 'Thick Skin');
  for (const [set, sym] of LINES) for (const l of set) { const a = l.map(num); if (a[0] && a[0] === a[1] && a[1] === a[2]) { combos.push({ kind: 'triple', sym, n: TRIPLE, slots: l, of: a[0] }); add(sym, TRIPLE, null, 'triple'); } }
  const seen = new Map(); for (const k of SLOTS) { const v = num(k); if (v && !seen.has(v)) seen.set(v, k); }
  let best = []; let runNow = []; for (let v = 1; v <= 10; v++) { if (seen.has(v)) { runNow.push(v); if (runNow.length > best.length) best = [...runNow]; } else runNow = []; }
  if (STRAIGHT[best.length]) { combos.push({ kind: 'straight', sym: 'atk', n: STRAIGHT[best.length], slots: best.map((v) => seen.get(v)), length: best.length }); add('atk', STRAIGHT[best.length], null, 'straight'); }
  let all = 0; for (const [sym, n] of Object.entries(mods || {})) { if (sym === 'all') all += n; else if (sym in T) add(sym, n, null, 'power'); }
  return { ...T, all, from, lanes, combos };
}

// ------------------------------------------------------------------ powers
export function powerInfo(s, id) { const p = s.powers.find((x) => x.id === id); if (!p) return null; const P = POWERS[id]; const cost = P.cost[p.lv]; const why = s.phase !== 'shape' ? 'Roll first' : s.used.includes(id) ? 'Used this turn' : s.magic < cost ? `Need ${cost - s.magic} more magic` : ''; return { id, lv: p.lv, name: P.name, cost, pay: P.pay[p.lv], counter: !!P.counter, ok: !why, why }; }
export function usePower(s, id) {
  const i = powerInfo(s, id); if (!i?.ok) return false;
  s.magic -= i.cost; s.used.push(id);
  for (const [k, n] of Object.entries(i.pay)) { if (k === 'reroll') s.freeLeft += n; else s.mods[k] = (s.mods[k] || 0) + n; }
  if (i.counter) s.mods.counter = 1;
  return true;
}

// The two you always have. heartTo: what the heart would show one up (dir 1) or one down (dir -1), or null at the end of the die.
export const heartTo = (s, dir) => { const v = (s.board?.C || 0) + dir; return s.board?.C && v >= 1 && v <= s.dice.C.size ? v : null; };
export function basicInfo(s, id) {
  const { name, cost } = BASICS[id]; let why = s.phase !== 'shape' ? 'Roll first' : id === 'heart' && s.used.includes('heart') ? 'Used this turn' : id === 'mend' && s.hp >= s.maxHp ? 'Your health is full' : '';
  if (!why && s.magic < cost) why = `Need ${cost - s.magic} more magic`; if (!why && id === 'mend' && s.hp + tally(s).heal >= s.maxHp) why = 'What you have already heals you to full';
  return { id, name, cost, ok: !why, why };
}
export function mend(s) { if (!basicInfo(s, 'mend').ok) return 0; const n = Math.min(BASICS.mend.heal, s.maxHp - s.hp); s.magic -= BASICS.mend.cost; s.hp += n; s.stats.healed += n; return n; }
export function turnHeart(s, dir) { const v = heartTo(s, dir); if (v == null || !basicInfo(s, 'heart').ok) return false; s.magic -= BASICS.heart.cost; s.used.push('heart'); s.board.C = v; return true; }

// ------------------------------------------------------------------ locking in
// Your blow lands first, then every monster still standing hits back. Nothing here is random, so preview() can say exactly what will happen.
function clash(s, ev) {
  const T = tally(s); const tgt = s.foes.find((f) => f.uid === s.target); let thorn = 0;
  const hurt = (f, n, how) => { const d = Math.min(f.hp, Math.max(0, n)); f.hp -= d; s.stats.dealt += d; ev.push({ t: how, uid: f.uid, n: d, left: f.hp }); return d; };
  if (tgt && T.atk + T.pierce > 0) {
    const stop = tgt.faded ? T.atk : Math.min(T.atk, tgt.traits.armour || 0); tgt.swings += 1;
    if (stop) ev.push({ t: 'stopped', uid: tgt.uid, n: stop, why: tgt.faded ? 'faded' : 'armour' });
    const d = hurt(tgt, T.atk - stop + T.pierce, 'hit'); s.stats.best = Math.max(s.stats.best, d);
    if (tgt.traits.thorns && d > 0) { thorn = tgt.traits.thorns; ev.push({ t: 'thorns', uid: tgt.uid, n: thorn }); }
  }
  for (const f of s.foes) {
    if (f.hp <= 0) continue; const sp = f === tgt || f.faded ? 0 : Math.max(0, T.splash - (f.traits.armour || 0)); const all = f.faded ? 0 : T.all;
    if (sp + all > 0) hurt(f, sp + all, 'splash');
  }
  let shields = T.block; let taken = 0;
  const heal = Math.min(T.heal, s.maxHp - s.hp); s.hp += heal; s.stats.healed += heal; if (heal) ev.push({ t: 'heal', n: heal });
  s.magic = Math.min(s.maxMagic, s.magic + T.magic); s.gold += T.gold; s.stats.goldEarned += T.gold;
  // your shields meet the thieves and the drainers first, then the hardest hitter: the same damage in all, spent where it saves you most
  let worst = null; const steal = []; const sly = (f) => (f.traits.thief || f.traits.drain ? 1 : 0);
  for (const f of s.foes.filter((x) => x.hp > 0).sort((a, b) => sly(b) - sly(a) || hitOf(s, b) - hitOf(s, a))) {
    const n = hitOf(s, f); const stop = f.traits.pierce ? 0 : Math.min(shields, n); shields -= stop; const net = n - stop; taken += net; s.stats.blocked += stop;
    if (net > 0 && (!worst || net > worst.net)) worst = { net, uid: f.uid, id: f.id, name: f.name };
    if (net > 0) steal.push(f); ev.push({ t: 'foe', uid: f.uid, n, blocked: stop, hurt: net, slam: f.slamIn === 1 });
  }
  for (const f of steal) {
    if (f.traits.thief) { const g = Math.min(s.gold, f.traits.thief); s.gold -= g; f.carried += g; if (g) ev.push({ t: 'steal', uid: f.uid, n: g }); }
    if (f.traits.drain) { const g = Math.min(s.magic, f.traits.drain); s.magic -= g; if (g) ev.push({ t: 'drain', uid: f.uid, n: g }); }
  }
  if (s.mods.counter && shields > 0) { const f = tgt?.hp > 0 ? tgt : s.foes.find((x) => x.hp > 0); if (f && !f.faded) hurt(f, Math.max(0, shields - (f.traits.armour || 0)), 'counter'); }
  s.hp = Math.max(0, s.hp - taken - thorn); s.stats.taken += taken + thorn;
  if (s.hp <= 0) s.killer = worst || (tgt && { uid: tgt.uid, id: tgt.id, name: tgt.name });
  return { T, taken: taken + thorn, spare: shields };
}
// What locking in now would do: { T, taken, hp, dies, falls: [uid], foes: { uid: hp left }, magic, gold }
export function preview(s) {
  if (s.phase !== 'shape') return null; const c = structuredClone(s); const r = clash(c, []);
  return { T: r.T, taken: r.taken, spare: r.spare, hp: c.hp, dies: c.hp <= 0, falls: c.foes.filter((f) => f.hp <= 0).map((f) => f.uid), foes: Object.fromEntries(c.foes.map((f) => [f.uid, f.hp])), magic: c.magic, gold: c.gold };
}
// Lock in the turn. Returns the events in the order they happened, for the screen to play.
export function lockIn(s) {
  if (s.phase !== 'shape') return null;
  const ev = []; const { T } = clash(s, ev);
  for (const c of T.combos) { s.stats[c.kind === 'triple' ? 'triples' : 'straights'] += 1; s.score += SCORE[c.kind]; }
  if (s.hp <= 0) { s.phase = 'over'; ev.push({ t: 'over', killer: s.killer }); return ev; }
  for (const f of s.foes.filter((x) => x.hp <= 0)) {
    const bounty = f.bountyLeft > 0 ? f.traits.bounty : 0; const g = f.helper ? f.carried : f.gold + f.carried + bounty + s.purse; s.gold += g; s.stats.goldEarned += g;
    if (!f.helper) { s.stats.kills += 1; s.stats.byLevel[f.lv - 1] += 1; s.score += SCORE.kill[f.lv - 1]; const n = RUN.picks[f.lv - 1]; for (let i = 0; i < n; i++) s.picks.push({ from: f.uid, foe: f.id, each: f.lv === 4 }); }
    ev.push({ t: 'fall', uid: f.uid, id: f.id, gold: g, bounty, picks: f.helper ? 0 : RUN.picks[f.lv - 1] });
  }
  s.foes = s.foes.filter((f) => f.hp > 0);
  // the monsters' own upkeep
  for (const f of [...s.foes]) {
    f.age += 1; if (f.bountyLeft) f.bountyLeft -= 1;
    if (f.traits.rage) f.bonus += f.traits.rage;
    if (f.traits.regrow && f.hp < f.maxHp) { const n = Math.min(f.traits.regrow, f.maxHp - f.hp); f.hp += n; ev.push({ t: 'regrow', uid: f.uid, n, left: f.hp }); }
    if (f.traits.fade) f.faded = !f.faded;
    if (f.slamIn) f.slamIn = f.slamIn === 1 ? 3 : f.slamIn - 1;
    if (f.callIn) { f.callIn -= 1; if (!f.callIn) { f.callIn = 3; if (s.foes.length < RUN.cap) { const h = makeFoe(s, MONSTERS[f.id].helper, { helper: true }); s.foes.push(h); ev.push({ t: 'call', uid: f.uid, helper: h.uid, id: h.id }); } } }
  }
  s.turn += 1; s.clock -= 1;
  if (!s.foes.length) { s.gold += RUN.clearGold; s.stats.goldEarned += RUN.clearGold; s.stats.clears += 1; s.score += SCORE.clear; ev.push({ t: 'clear', gold: RUN.clearGold }); arrive(s, ev); } else if (s.clock <= 0) arrive(s, ev);
  startTurn(s);
  s.phase = s.picks.length ? 'deck' : 'roll'; if (s.phase === 'deck') skipIfEmpty(s);
  return ev;
}

// ------------------------------------------------------------------ upgrades
// Beat a monster, choose a deck, see three cards, keep one. The first step is free; gold buys a second or a third step on the same card.
const bigger = (size, n) => SIZES[Math.min(SIZES.length - 1, SIZES.indexOf(size) + n)];
// Every card a deck could deal this hero right now: { key, kind, id, slot, steps: [..up to 3 previews], w }
export function cardPool(s, deck) {
  const out = [];
  if (deck === 'dice') {
    for (const k of SLOTS) { const d = s.dice[k]; if (!d || k === 'C') continue; const room = SIZES.length - 1 - SIZES.indexOf(d.size); if (room > 0) out.push({ key: `grow:${k}`, kind: 'grow', slot: k, w: 1, steps: Array.from({ length: Math.min(3, room) }, (_, i) => ({ size: bigger(d.size, i + 1) })) }); }
    const free = ['NW', 'NE'].filter((k) => !s.dice[k]); const metalAt = (k) => Math.max(0, s.dice[k].metal || 0); // a special weapon is never plainer than Bronze
    // trading colours: with a red and a blue weapon, the blue one can become a sword; with none of a colour, that colour can come back
    const side = (job) => ['NW', 'NE'].filter((k) => s.dice[k] && WEAPONS[s.dice[k].weapon].job === job); const red = side('atk'); const blue = side('block');
    if (!free.length) { const id = blue.length ? 'sword' : 'shield'; const k = !red.length ? 'NW' : blue[0] || 'NE'; const at = s.dice[k].size; const room = SIZES.length - 1 - SIZES.indexOf(at); out.push({ key: `swap:${id}`, kind: 'swap', id, slot: k, w: 1.2, steps: room ? Array.from({ length: Math.min(3, room) }, (_, i) => ({ size: bigger(at, i + 1) })) : [{ size: at }] }); }
    for (const id of Object.keys(WEAPONS)) {
      const held = ['NW', 'NE'].filter((k) => s.dice[k]?.weapon === id); const plain = WEAPONS[id].temper === 'plain'; if (!held.length && (plain || (s.round < RUN.specialAt && !free.length))) continue;
      if (held.length) { for (const k of held) { const m0 = s.dice[k].metal ?? 0; if (m0 < 2) out.push({ key: `metal:${k}`, kind: 'metal', id, slot: k, w: 1, steps: METALS.slice(m0 + 1).map((_, i) => ({ metal: m0 + 1 + i })) }); } }
      else { const from = free.length ? 0 : Math.min(...['NW', 'NE'].map(metalAt)); out.push({ key: `weapon:${id}`, kind: 'weapon', id, w: free.length ? 1.2 : 0.8, needsSide: !free.length, slot: free[0] || null, steps: METALS.slice(from).map((_, i) => ({ metal: from + i })) }); }
    }
    const corner = ['SW', 'SE'].find((k) => !s.dice[k]);
    if (corner) for (const id of Object.keys(TALENTS)) if (!['SW', 'SE'].some((k) => s.dice[k]?.talent === id)) out.push({ key: `talent:${id}`, kind: 'talent', id, slot: corner, w: 0.8, steps: TALENT_SIZE.map((size) => ({ size })) });
  }
  if (deck === 'power') for (const id of Object.keys(POWERS)) {
    const p = s.powers.find((x) => x.id === id);
    if (p) { if (p.lv < 2) out.push({ key: `level:${id}`, kind: 'level', id, w: 1.3, steps: [0, 1, 2].slice(p.lv + 1).map((lv) => ({ lv })) }); }
    else if (s.powers.length < POWER_MAX) out.push({ key: `learn:${id}`, kind: 'learn', id, w: 1, steps: [0, 1, 2].map((lv) => ({ lv })) });
  }
  if (deck === 'hero') for (const [id, B] of Object.entries(BOONS)) { if ((s.boons[id] || 0) >= (B.max ?? 99) || (B.hurtOnly && s.hp >= s.maxHp)) continue; out.push({ key: `boon:${id}`, kind: 'boon', id, w: 1, steps: B.steps.map((n) => ({ n })) }); }
  return out;
}
export const decksOpen = (s) => { const p = s.picks[0]; const gone = p?.each ? p.gone || [] : []; const open = Object.keys(DECKS).filter((d) => cardPool(s, d).length); const left = open.filter((d) => !gone.includes(d)); return left.length ? left : open; };
const skipIfEmpty = (s) => { if (!decksOpen(s).length) { s.picks = []; s.phase = 'roll'; } };
export function chooseDeck(s, deck) {
  if (s.phase !== 'deck' || !decksOpen(s).includes(deck)) return false;
  const pool = cardPool(s, deck); const cards = [];
  while (cards.length < OFFER && pool.length) { let r = rand(s) * pool.reduce((a, c) => a + c.w, 0); let i = 0; while (i < pool.length - 1 && (r -= pool[i].w) > 0) i++; cards.push(pool.splice(i, 1)[0]); }
  s.offer = { deck, cards }; s.phase = 'card'; return s.offer;
}
export const weaponSize = (s, side) => s.dice[side]?.size || WEAPON_SIZE; // the size a new weapon will have on that side
// The weapon you would hold after taking weapon card `c` at this step on this side. A new weapon keeps the size and the metal of the one it
// replaces, so changing your style costs nothing; Better and Best raise the metal one or two. null: that side is already too fine for this step.
export function weaponAfter(s, c, step, side) { const k = c.needsSide ? side : c.slot; const metal = Math.max(0, s.dice[k]?.metal || 0) + step; return metal < METALS.length ? { size: weaponSize(s, k), weapon: c.id, metal } : null; }
export const swapAfter = (s, c, step) => ({ size: c.steps[step].size, weapon: c.id, metal: s.dice[c.slot].metal ?? 0 }); // a trade keeps the metal
export const priceOf = (step) => PRICE[step];
export function canTake(s, i, step, side) { const c = s.offer?.cards[i]; return s.phase === 'card' && !!c?.steps[step] && s.gold >= PRICE[step] && (!c.needsSide || ['NW', 'NE'].includes(side)) && (c.kind !== 'weapon' || !!weaponAfter(s, c, step, side)); }
export function takeCard(s, i, step = 0, side = null) {
  if (!canTake(s, i, step, side)) return false;
  const c = s.offer.cards[i]; const S = c.steps[step]; s.gold -= PRICE[step];
  if (c.kind === 'grow') s.dice[c.slot].size = S.size;
  if (c.kind === 'metal') s.dice[c.slot].metal = S.metal;
  if (c.kind === 'swap') s.dice[c.slot] = swapAfter(s, c, step);
  if (c.kind === 'weapon') { const k = c.needsSide ? side : c.slot; s.dice[k] = weaponAfter(s, c, step, side); }
  if (c.kind === 'talent') s.dice[c.slot] = { size: S.size, talent: c.id };
  if (c.kind === 'learn') s.powers.push({ id: c.id, lv: S.lv });
  if (c.kind === 'level') s.powers.find((p) => p.id === c.id).lv = S.lv;
  if (c.kind === 'boon') {
    s.boons[c.id] = (s.boons[c.id] || 0) + 1; const n = S.n;
    if (c.id === 'health') { s.maxHp += n; s.hp += n; } if (c.id === 'rest') s.hp = Math.min(s.maxHp, s.hp + n);
    if (c.id === 'well') { s.maxMagic += n; s.magic += n; } if (c.id === 'heart') s.heart = Math.min(3, s.heart + 1);
    if (['spring', 'edge', 'skin', 'purse', 'quick'].includes(c.id)) s[c.id] += n;
  }
  const p = s.picks.shift(); if (p.each) for (const q of s.picks) if (q.from === p.from) q.gone = [...(q.gone || p.gone || []), s.offer.deck];
  s.taken.push({ round: s.round, key: c.key, step }); s.stats.upgrades += 1; s.offer = null;
  s.phase = s.picks.length ? 'deck' : 'roll'; if (s.phase === 'deck') skipIfEmpty(s);
  return true;
}

// ------------------------------------------------------------------ the end
export const endOf = (s) => ({ id: s.id, name: s.name, look: s.look, round: s.round, score: s.score, kills: s.stats.kills, turns: s.turn, killer: s.killer?.name || null, killerId: s.killer?.id || null, dice: structuredClone(s.dice), powers: structuredClone(s.powers), stats: { ...s.stats }, seed: s.seed });
export { SLOT_NAME, ROLE };
