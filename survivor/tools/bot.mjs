// A computer Knight for QuestDice Survivor. It plays the real rules (js/engine.js) and only knows what a player can see.
// It is a decent player, not a perfect one: it weighs what each reroll is likely to do, picks its target and its powers, then locks in.
import * as E from '../js/engine.js'; import { SLOTS, PRICE, RUN, POWERS } from '../js/data.js';
let seed = 1; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const seedBot = (n) => { seed = n | 0; };

// How good locking in with these totals would be (the same sums as the rules, without copying the run). Returns { v, target }.
export function judge(s, T) {
  const live = s.foes.filter((f) => f.hp > 0); const guards = live.filter((f) => f.traits.taunt); const pool = guards.length ? guards : live; let best = { v: -1e9, target: s.target };
  const need = s.maxHp - s.hp; const danger = s.hp < s.maxHp * 0.5 ? 1.5 : 1.1;
  for (const tgt of pool) {
    let v = 0; const dead = new Set(); let thorn = 0;
    for (const f of live) {
      let d = 0; if (f === tgt) d = Math.max(0, T.atk - (f.faded ? T.atk : f.traits.armour || 0)) + T.pierce; else if (!f.faded) d = Math.max(0, T.splash - (f.traits.armour || 0));
      if (!f.faded) d += T.all || 0; if (f === tgt && d > 0) thorn = f.traits.thorns || 0; const hit = Math.min(d, f.hp);
      v += hit * 0.8; if (d >= f.hp) { dead.add(f); v += 5 + E.hitOf(s, f) * 1.2 + (f.traits.howl ? 5 : 0) + (f.traits.rage ? 6 : 0) + (f.helper ? 0 : 6); } else if (f.traits.regrow) v -= Math.min(hit, f.traits.regrow) * 0.8;
    }
    let sh = T.block; let taken = thorn; const howl = (f) => live.reduce((a, x) => a + (x !== f && !dead.has(x) ? x.traits.howl || 0 : 0), 0);
    for (const f of live) { if (dead.has(f)) continue; const n = (f.roll + f.bonus + howl(f)) * (f.slamIn === 1 ? 2 : 1); const stop = f.traits.pierce ? 0 : Math.min(sh, n); sh -= stop; const net = n - stop; taken += net; if (net) v -= (f.traits.thief ? 2 : 0) + (f.traits.drain ? 2 : 0); }
    const heal = Math.min(T.heal, need); const hp = s.hp + heal - taken;
    if (T.counter && sh > 0) v += sh * 0.8;
    v += (heal - taken) * danger - (hp <= 0 ? 500 : hp < 8 ? (8 - hp) * 3 : 0) + Math.min(T.magic, s.maxMagic - s.magic) * 0.8 + T.gold * 0.3;
    if (v > best.v) best = { v, target: tgt.uid, taken, hp };
  }
  return best;
}
const withMods = (s, extra) => { const T = E.tally(s, s.board, { mods: {}, trace: false }); for (const src of [s.mods, extra]) for (const [k, n] of Object.entries(src || {})) T[k] = (T[k] || 0) + n; return T; };
const value = (s, board) => judge(s, E.tally(s, board, { trace: false })).v;
function pickReroll(s, look) {
  const now = value(s, s.board); const can = E.slotsOn(s).filter((k) => !E.isWebbed(s, k)); const info = E.rerollInfo(s); if (info.kind === 'none') return null;
  const cost = info.kind === 'paid' ? 1.1 : 0; let set = []; let bestV = now + (info.kind === 'paid' ? 1.5 : 0.3); let best = null;
  const est = (slots) => { let t = 0; const b = { ...s.board }; for (let i = 0; i < look; i++) { for (const k of slots) b[k] = 1 + Math.floor(rnd() * s.dice[k].size); t += value(s, b); } return t / look - cost * slots.length; };
  const most = info.kind === 'paid' ? Math.min(3, info.most) : can.length;
  while (set.length < most) { let add = null; let addV = -1e9; for (const k of can) if (!set.includes(k)) { const v = est([...set, k]); if (v > addV) { addV = v; add = k; } } if (!add) break; set = [...set, add]; if (addV > bestV) { bestV = addV; best = set; } else if (addV < bestV - 6) break; }
  return best;
}
function usePowers(s) {
  for (let guard = 0; guard < 4; guard++) {
    const base = judge(s, withMods(s)).v; let pick = null; let gain = 0;
    for (const p of s.powers) { const i = E.powerInfo(s, p.id); if (!i.ok || i.pay.reroll) continue; const g = judge(s, withMods(s, { ...i.pay, ...(i.counter ? { counter: 1 } : {}) })).v - base; const spare = s.maxMagic - s.magic < 3 ? 0.35 : 0.75; const n = g - i.cost * spare; if (n > gain) { gain = n; pick = p.id; } }
    if (!pick) return; E.usePower(s, pick);
  }
}
// ----- upgrades. How strong a set of dice is, thrown and not rerolled, in points.
const WORTH = { atk: 1, pierce: 1.1, block: 0.85, heal: 0.8, magic: 0.7, gold: 0.22, splash: 0.8 };
const THROWS = Array.from({ length: 48 }, () => Object.fromEntries(SLOTS.map((k) => [k, rnd()]))); // the same 48 throws for every card, so two cards are compared fairly
export function strength(s, n = THROWS.length) { let t = 0; const b = {}; const on = E.slotsOn(s); for (let i = 0; i < n; i++) { for (const k of on) b[k] = 1 + Math.floor(THROWS[i][k] * s.dice[k].size); const T = E.tally(s, b, { mods: {}, trace: false }); for (const k in WORTH) t += T[k] * WORTH[k]; } return t / n; }
const BOON = { health: (s, n) => n * 0.3 + (s.hp < s.maxHp * 0.5 ? n * 0.3 : 0), rest: (s, n) => Math.min(n, s.maxHp - s.hp) * (s.hp < s.maxHp * 0.4 ? 0.7 : 0.3), well: (s, n) => n * 0.35, spring: (s, n) => n * 1.6, edge: (s, n) => n * 1.15, skin: (s, n) => n * 1.1, purse: (s, n) => n * 0.15, heart: () => 2.2, quick: () => 4 };
function cardValue(s, c, step, side) {
  const S = c.steps[step]; if (c.kind === 'boon') return BOON[c.id](s, S.n);
  if (c.kind === 'learn' || c.kind === 'level') { const pts = (id, lv) => Object.entries(POWERS[id].pay[lv]).reduce((a, [k, n]) => a + n * (k === 'all' ? 2 : k === 'reroll' ? 4 : k === 'gold' ? 0.25 : 1), 0) - POWERS[id].cost[lv] * 0.8; return c.kind === 'learn' ? pts(c.id, S.lv) * (s.powers.length < 3 ? 0.55 : 0.35) : (pts(c.id, S.lv) - pts(c.id, S.lv - 1 - step)) * 0.7; }
  const t = { ...s, dice: structuredClone(s.dice) }; if (c.kind === 'grow') t.dice[c.slot].size = S.size; if (c.kind === 'metal') t.dice[c.slot].metal = S.metal; if (c.kind === 'talent') t.dice[c.slot] = { size: S.size, talent: c.id };
  if (c.kind === 'weapon') { const k = c.needsSide ? side : c.slot; t.dice[k] = { size: s.dice[k]?.size || 4, weapon: c.id, metal: S.metal }; }
  return strength(t) - strength(s);
}
export function takeUpgrade(s, { deck = 'mix', spend = 'best' } = {}) {
  const open = E.decksOpen(s); let d = open.includes(deck) ? deck : null;
  if (!d && deck === 'mix') { const hurt = s.hp < s.maxHp * 0.45; const want = hurt ? ['hero', 'dice', 'power'] : s.powers.length < 2 && s.round > 3 ? ['power', 'dice', 'hero'] : rnd() < 0.6 ? ['dice', 'hero', 'power'] : rnd() < 0.55 ? ['hero', 'dice', 'power'] : ['power', 'dice', 'hero']; d = want.find((x) => open.includes(x)); }
  d ||= open[Math.floor(rnd() * open.length)]; const o = E.chooseDeck(s, d); let best = null;
  o.cards.forEach((c, i) => c.steps.forEach((_, step) => { if (s.gold < PRICE[step] || (spend === 'basic' && step)) return; for (const side of c.needsSide ? ['NW', 'NE'] : [null]) { const v = cardValue(s, c, step, side) - PRICE[step] * 0.012; if (!best || v > best.v) best = { v, i, step, side }; } }));
  if (deck === 'random') best = { i: Math.floor(rnd() * o.cards.length), step: 0, side: 'NE' };
  E.takeCard(s, best.i, best.step, best.side); return { deck: d, card: o.cards[best.i], step: best.step };
}
export function playTurn(s, { look = 5, reroll = true, powers = true } = {}) {
  E.roll(s);
  if (reroll) for (let g = 0; g < 8; g++) { const set = pickReroll(s, look); if (!set) break; E.reroll(s, set); }
  if (powers) usePowers(s);
  if (powers && s.powers.some((p) => p.id === 'rally')) { const set = E.powerInfo(s, 'rally').ok && value(s, s.board) < 10 ? (E.usePower(s, 'rally'), pickReroll(s, look)) : null; if (set) E.reroll(s, set); }
  E.setTarget(s, judge(s, withMods(s)).target); return E.lockIn(s);
}
export function playRun(n, how = {}, each) {
  seedBot(n * 7919 + 13); const s = E.newRun({ seed: n }); let guard = 0;
  while (s.phase !== 'over' && s.turn < (how.turns || 120) && guard++ < 4000) { if (s.phase === 'deck') { const u = takeUpgrade(s, how); each?.({ kind: 'upgrade', s, ...u }); } else { const before = { foes: s.foes.length, hp: s.hp, round: s.round }; const ev = playTurn(s, how); each?.({ kind: 'turn', s, ev, before }); } }
  return s;
}
