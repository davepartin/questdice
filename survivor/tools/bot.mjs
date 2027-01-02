// A computer Knight for QuestDice Survivor. It plays the real rules (js/engine.js) and only knows what a player can see.
// Three ways to play (how.play): 'careless' rerolls once and grabs any card; 'ordinary' weighs each reroll and picks sensible cards;
// 'careful' also chases three-of-a-kinds and straights over several rerolls, and chooses its deck by what it needs.
import * as E from '../js/engine.js'; import { SLOTS, SIDES, PRICE, POWERS, BASICS, MONSTERS, HERO, LANES, WHITE, whiteSym, strengthOf, heartAdds, HEART_SYM, TALENTS, TRIPLE, STRAIGHT, ROLLS, SIZES, WEAPONS, BASIC, RUN } from '../js/data.js';
let seed = 1; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const seedBot = (n) => { seed = n | 0; };
export const PLAY = { careless: { look: 1, throws: 1, deck: 'random' }, ordinary: { look: 5 }, careful: { look: 10, plans: true, deck: 'smart' },
  real: { look: 2, throws: 2, aim: 'weakest', forget: 0.4 } }; // plays like Dave and his friend: usually round 20 or 21 of the game as it was on 2026-12-29, nearly always aims at the weakest, and forgets a power now and then

// The same totals as engine tally(), only faster: what each die pays by itself is worked out once for a set of dice (`table`), and only the
// heart, the threes and the straights are left to do on every throw. test/balance.test.mjs checks that the two always agree.
const LINES = [['NW', 'N', 'NE'], ['W', 'C', 'E'], ['SW', 'S', 'SE'], ['NW', 'W', 'SW'], ['N', 'C', 'S'], ['NE', 'E', 'SE']];
const RUNS = Array.from({ length: 1 << 11 }, (_, m) => { let best = 0; let now = 0; for (let v = 1; v <= 10; v++) { now = m >> v & 1 ? now + 1 : 0; if (now > best) best = now; } return best; });
const SYM = ['atk', 'block', 'pierce', 'magic', 'heal', 'gold', 'splash']; const AT = Object.fromEntries(SYM.map((x, i) => [x, i]));
export function table(s) {
  const on = E.slotsOn(s); const t = { on, pay: {}, num: {}, has: {}, lines: LINES.map((l, i) => [l, i < 3 ? 0 : 1]).filter(([l]) => l.every((k) => s.dice[k])), heart: s.heart, sealed: !!s.sealed, out: E.snuffed(s), lanes: LANES.filter((L) => s.dice[L.hand]).map((L) => ({ w: L.weapon, h: L.hand, red: [strengthOf(s.dice, L) === 'atk', ...Array.from({ length: s.dice[L.weapon]?.size || 0 }, (_, i) => strengthOf(s.dice, L, i + 1) === 'atk')] })), last: E.lastStand(s), edge: s.edge, skin: s.skin };
  for (const k of on) { const d = s.dice[k]; t.pay[k] = [null]; t.num[k] = [0]; t.has[k] = [0];
    for (let v = 1; v <= d.size; v++) {
      const a = [0, 0, 0, 0, 0, 0, 0]; const f = E.faceAt(d, v); t.num[k][v] = v; t.pay[k][v] = a; let has = 0; const show = (x) => { has |= 1 << AT[x]; };
      if (WHITE.includes(k)) { const x = whiteSym(v); show(x); a[AT[x]] += v; } // what a hand adds to its weapon depends on what the weapon rolled: see count
      if (d.weapon) { a[AT[f.side]] += v; show(f.side); if (f.sym) { a[AT[f.sym]] += f.pays; show(f.sym); } }
      if (d.talent) { a[AT[TALENTS[d.talent].sym]] += v; show(TALENTS[d.talent].sym); }
      t.has[k][v] = has;
    } }
  return t;
}
export function count(t, b) {
  let atk = t.edge; let block = t.skin; let pierce = 0; let magic = 0; let heal = 0; let gold = 0; let splash = 0; let mask = 0;
  for (const k of t.on) { const v = b[k]; const a = t.pay[k][v]; atk += a[0]; block += a[1]; pierce += a[2]; magic += a[3]; heal += a[4]; gold += a[5]; splash += a[6]; const n = t.num[k][v]; if (n) mask |= 1 << n; if (t.last) atk += n; }
  for (const L of t.lanes) if (L.red[b[L.w] || 0]) atk += b[L.h]; else block += b[L.h];
  const T = { atk, block, pierce, magic, heal, gold, splash, all: 0 }; const h = b.C;
  if (h && !t.out) { const x = HEART_SYM[h]; const bit = 1 << AT[x]; let n = 0; for (const k of t.on) if (t.has[k][b[k]] & bit) n += 1; T[x] += n * heartAdds(t.heart, h); }
  for (const [l, down] of t.lines) { const n = t.num[l[0]][b[l[0]]]; if (n && n === t.num[l[1]][b[l[1]]] && n === t.num[l[2]][b[l[2]]]) { T.three = 1; if (down) T.block += TRIPLE; else T.atk += TRIPLE; } }
  T.row = STRAIGHT[RUNS[mask]] || 0; T.atk += T.row; if (t.sealed) T.gold = 0; return T;
}

// How good locking in with these totals would be (the same sums as the rules, without copying the run). Returns { v, target }.
export function judge(s, T, magicWorth = 1) {
  const live = s.foes.filter((f) => f.hp > 0); const guards = live.filter((f) => f.traits.taunt); const pool = guards.length ? guards : live; let best = { v: -1e9, target: s.target }; const arm = (f) => (f.traits.armour ? f.traits.armour + (T.might || 0) : 0); const armWide = (f) => (f.traits.armour ? f.traits.armour + (T.wide || 0) : 0); const armAll = (f) => f.traits.armour || 0; const x2 = (f) => (f.cracked ? 2 : 1);
  const need = s.maxHp - s.hp; const danger = s.hp < s.maxHp * 0.5 ? 1.5 : 1.1;
  for (const tgt of pool) {
    let v = 0; const dead = new Set(); let thorn = 0; const left = new Map(); const tend = live.reduce((a, f) => a + (f.traits.tend || 0), 0);
    for (const f of live) {
      let d = 0; if (E.isRock(f)) d = 0; else if (f === tgt) d = Math.max(0, T.atk - (f.faded ? T.atk : arm(f))) + T.pierce; else if (!f.faded) d = Math.max(0, T.splash - armWide(f));
      if (!f.faded) d += Math.max(0, (T.all || 0) - armAll(f)); d *= x2(f); if (f === tgt && d > 0) thorn = f.traits.thorns || 0; const hit = Math.min(d, f.hp); left.set(f, f.hp - hit);
      v += hit * 0.8; if (d >= f.hp) { dead.add(f); v += worthOf(s, f); } else { if (f.traits.regrow) v -= Math.min(hit, f.traits.regrow) * 0.8; if (tend && !f.traits.tend) v -= Math.min(hit, tend) * 0.8; }
    }
    if (T.row && dead.has(tgt)) { // a straight carries what is left over on to the next one
      const over = T.atk - (tgt.faded ? T.atk : Math.min(T.atk, arm(tgt))) + T.pierce - Math.ceil(tgt.hp / x2(tgt)); const rest = live.filter((f) => f !== tgt); const g = rest.filter((f) => f.traits.taunt); const nx = [...(g.length ? g : rest)].sort((a, b) => (a.faded || arm(a) ? 1 : 0) - (b.faded || arm(b) ? 1 : 0) || (a.helper ? 1 : 0) - (b.helper ? 1 : 0) || a.hp - b.hp)[0];
      if (nx && !nx.faded && !dead.has(nx)) { const d = Math.min(left.get(nx), Math.max(0, over - arm(nx)) * x2(nx)); v += d * 0.8; left.set(nx, left.get(nx) - d); if (d && !left.get(nx)) { dead.add(nx); v += worthOf(s, nx); } }
    }
    let sh = T.block; let taken = thorn; const howl = (f) => live.reduce((a, x) => a + (x !== f && !dead.has(x) ? x.traits.howl || 0 : 0), 0);
    for (const f of live) { if (dead.has(f)) continue; if (E.isRock(f)) continue; const n = (f.roll + f.bonus + howl(f) + E.unitedOn(s, dead)) * E.slamOf(f) + (f.fuseIn === 1 ? f.traits.fuse : 0) + (f.breathIn === 1 ? f.traits.breath || 0 : 0); const stop = f.traits.pierce ? 0 : Math.min(sh, n); sh -= stop; const net = n - stop; taken += net; if (net) v -= (f.traits.drain ? Math.min(f.traits.drain, s.magic + T.magic, s.maxMagic) * magicWorth : 0); }
    if (T.counter && sh > 0) { const f = dead.has(tgt) ? live.find((x) => !dead.has(x)) : tgt; if (f && !f.faded) { const d = Math.min(left.get(f), Math.max(0, sh - armAll(f)) * x2(f)); v += d * 0.8; if (d && d >= left.get(f)) v += worthOf(s, f); } }
    const heal = Math.min(T.heal, need); const hp = s.hp + heal - taken;
    v += (heal - taken) * danger - (hp <= 0 ? 500 : hp < 8 ? (8 - hp) * 3 : 0) + (dead.size > 1 ? s.maxMagic - s.magic : Math.min(T.magic, s.maxMagic - s.magic)) * magicWorth + T.gold * 0.3;
    if (v > best.v) best = { v, target: tgt.uid, taken, hp };
  }
  return best;
}
const worthOf = (s, f) => 5 + E.hitOf(s, f) * 1.2 + (f.traits.howl ? 5 : 0) + (f.traits.rage ? 6 : 0) + (f.helper ? 0 : 6) + (f.fuseIn > 1 ? f.traits.fuse / f.fuseIn : 0) + (f.traits.tend || 0) * (s.foes.length - 1) * 0.5 + (f.traits.web ? 6 : 0) + (f.traits.snuff ? 5 : 0) + (f.fleeIn ? 9 : 0);
const add = (T, ...more) => { for (const m of more) { for (const k in m) if (k !== 'might' && k !== 'wide') T[k] = (T[k] || 0) + m[k]; if (m.atk) T.might = (T.might || 0) + m.atk; if (m.splash) T.wide = (T.wide || 0) + m.splash; } return T; }; // might, wide: how much of it came from powers, which Shields stop
const payOf = (i) => ({ ...i.pay, ...(i.counter ? { counter: 1 } : {}) });
// The powers worth using on this board, best first, without using them: { ids, mods, cost, v }. 'mend' is the healing everyone has, and may come more than once.
function planPowers(s, board = s.board, spent = 0, basics = true) {
  const T = add(count(table(s), board), s.mods); const got = { ids: [], mods: {}, cost: spent, v: 0 }; const left = s.powers.map((p) => E.powerInfo(s, p.id)).filter((i) => (i.ok || i.shut) && Object.keys(i.pay).some((k) => k !== 'reroll'));
  if (basics && s.basics.includes('mend')) left.push({ id: 'mend', cost: BASICS.mend.cost, pay: { heal: BASICS.mend.heal } });
  const all = s.powers.reduce((a, p) => a + POWERS[p.id].cost[p.lv], 0); let base = judge(s, T).v;
  for (;;) {
    let pick = null; let gain = 0; const magic = s.magic - got.cost; got.v = base;
    for (const i of left) { if (i.cost > magic) continue; if (i.id === 'mend' && s.hp + T.heal >= s.maxHp) continue; const g = judge(s, add({ ...T }, payOf(i))).v - base; const spare = magic - i.cost + T.magic + E.springOf(s) >= Math.min(all, s.maxMagic) ? 0.3 : 0.75; const n = g - i.cost * spare; if (n > gain) { gain = n; pick = i; } }
    if (!pick) { got.v -= got.cost * 0.5; return got; } if (pick.id !== 'mend') left.splice(left.indexOf(pick), 1); got.ids.push(pick.id); got.cost += pick.cost; add(got.mods, payOf(pick)); add(T, payOf(pick)); base = judge(s, T).v;
  }
}
// Is it worth turning the heart up or down one, for what it then lets every power do? 0 for no.
function planHeart(s) {
  if (!E.basicInfo(s, 'heart').ok) return 0; let best = 0; let bestV = planPowers(s).v + 0.5;
  for (const dir of [1, -1]) { const v = E.heartTo(s, dir); if (v == null) continue; const p = planPowers(s, { ...s.board, C: v }, BASICS.heart.cost).v; if (p > bestV) { bestV = p; best = dir; } } return best;
}
// ----- rerolls
const shows = (s, k, v) => v;
const canShow = (s, k, v) => v <= s.dice[k].size;
// Goals worth chasing from this board: each is a map of slot -> number wanted, the likeliest few first.
function goals(s, tries) {
  const on = E.slotsOn(s); const got = (k, v) => shows(s, k, s.board[k]) === v; const p1 = (k) => 1 - (1 - 1 / s.dice[k].size) ** tries; const out = [];
  LINES.forEach((l, i) => { if (!l.every((k) => on.includes(k))) return; for (let v = 1; v <= 10; v++) { if (!l.every((k) => canShow(s, k, v))) continue; const miss = l.filter((k) => !got(k, v)); if (!miss.length || miss.some((k) => E.isWebbed(s, k))) continue; out.push({ want: Object.fromEntries(l.map((k) => [k, v])), p: miss.reduce((a, k) => a * p1(k), 1) * (i < 3 ? TRIPLE : TRIPLE * 0.7) }); } });
  for (let n = 5; n <= Math.min(9, on.length); n++) for (let lo = 1; lo + n - 1 <= 10; lo++) {
    const want = {}; const used = new Set(); let p = 1; const nums = Array.from({ length: n }, (_, i) => lo + i);
    for (const v of nums) { const k = on.filter((x) => !used.has(x) && got(x, v)).sort((a, b) => s.dice[a].size - s.dice[b].size)[0]; if (k) { want[k] = v; used.add(k); } }
    for (const v of nums.filter((x) => !Object.values(want).includes(x)).sort((a, b) => b - a)) { const k = on.filter((x) => !used.has(x) && !E.isWebbed(s, x) && canShow(s, x, v)).sort((a, b) => s.dice[a].size - s.dice[b].size)[0]; if (!k) { p = 0; break; } want[k] = v; used.add(k); p *= p1(k); }
    if (p && Object.keys(want).some((k) => !got(k, want[k]))) out.push({ want, p: p * STRAIGHT[n] });
  }
  return out.sort((a, b) => b.p - a.p).slice(0, 7);
}
function pickReroll(s, how, mods, rally = false) { // rally: as if one more free reroll were already in hand
  const look = how.look; const tb = table(s); const worth = (b) => judge(s, add(count(tb, b), s.mods, mods)).v;
  // A throw is worth what it pays, or what it would pay with the heart turned one up or down, less the magic
  const turn = how.basics !== false && s.basics.includes('heart') && !s.used.includes('heart') && s.magic >= BASICS.heart.cost; const val = (b) => { const v = worth(b); if (!turn) return v; let top = v; const c = b.C; for (const d of [1, -1]) { if (c + d < 1 || c + d > s.dice.C.size) continue; b.C = c + d; top = Math.max(top, worth(b) - BASICS.heart.cost * 0.9); } b.C = c; return top; };
  const now = val(s.board); const can = E.slotsOn(s).filter((k) => !E.isWebbed(s, k)); const info = rally ? { kind: 'free' } : E.rerollInfo(s); if (info.kind === 'none' || (info.kind === 'paid' && how.paid === false)) return null;
  const flood = s.magic + 2 > s.maxMagic - E.springOf(s); const each = info.kind === 'paid' ? (flood ? 0.4 : 1.1) : 0; const most = info.kind === 'paid' ? Math.min(ROLLS.most, info.most) : ROLLS.most; const edge = info.kind === 'paid' ? 1 : 0.3;
  const throwIt = (b, slots) => { for (const k of slots) b[k] = 1 + Math.floor(rnd() * s.dice[k].size); }; let set = []; let bestV = now + edge; let best = null;
  const est = (slots) => { let t = 0; const b = { ...s.board }; for (let i = 0; i < look; i++) { throwIt(b, slots); t += val(b); } return t / look - each * slots.length; };
  while (set.length < most) { let pick = null; let pickV = -1e9; for (const k of can) if (!set.includes(k)) { const v = est([...set, k]); if (v > pickV) { pickV = v; pick = k; } } if (!pick) break; set = [...set, pick]; if (pickV > bestV) { bestV = pickV; best = set; } else if (pickV < bestV - 6) break; }
  if (how.plans) {
    const free = Math.max(1, s.freeLeft); const tries = info.kind === 'free' ? free + (flood ? s.paidLeft : 0) : s.paidLeft;
    for (const g of goals(s, tries)) {
      const open = can.filter((k) => !(k in g.want) || shows(s, k, s.board[k]) !== g.want[k]); const miss = Object.keys(g.want).filter((k) => shows(s, k, s.board[k]) !== g.want[k]); const loose = (best || []).filter((k) => !(k in g.want)); const first = [...new Set([...miss, ...loose])].slice(0, most); if (!first.length || first.some((k) => !open.includes(k))) continue;
      let t = 0; const reach = info.kind === 'free' ? free : Math.min(s.paidLeft, Math.floor(s.magic / Math.max(1, miss.length)));
      for (let i = 0; i < look * 2; i++) { const b = { ...s.board }; let paid = 0; for (let r = 0; r < Math.max(1, reach); r++) { const go = r ? miss.filter((k) => shows(s, k, b[k]) !== g.want[k]) : first; if (!go.length) break; go.length = Math.min(go.length, ROLLS.most); throwIt(b, go); paid += each * go.length; } t += val(b) - paid; }
      if (t / look / 2 > bestV + 0.5) { bestV = t / look / 2; best = first; }
    }
  }
  return best && Object.assign(best, { gain: bestV - now });
}
// ----- upgrades: how much a hero is worth a turn, in points of attack. Dice thrown (best of three throws, for rerolls), then magic turned into powers.
const THROWS = Array.from({ length: 28 }, () => Array.from({ length: 3 }, () => Object.fromEntries(SLOTS.map((k) => [k, rnd()])))); // the same throws for every card, so two cards are compared fairly
const LV = [1, 2, 3, 4].map((l) => { const a = Object.values(MONSTERS).filter((m) => m.lv === l); return a.reduce((t, m) => t + Math.max(0, m.hit - (RUN.mild[l] || 0)) + (m.die + 1) / 2, 0) / a.length; });
const PTS = { atk: 1, pierce: 1.1, splash: 0.5, all: 1.6, gold: 0.15, reroll: 4 };
const points = (T, need, counter) => { let v = 0; for (const k in PTS) v += (T[k] || 0) * PTS[k]; const guard = (T.block || 0) + (T.heal || 0) * 0.7; return v + Math.min(guard, need) * 0.95 + Math.max(0, guard - need) * (counter ? 0.8 : 0.12); };
export function kit(s) {
  const need = (LV[E.levelOf(s.round + 3) - 1] + E.meanerBy(s.round + 3)) * 1.5; const sum = {}; let base = 0; const b = {}; const tb = table(s);
  for (const set of THROWS) { let top = null; let topV = -1; for (const row of set) { for (const k of tb.on) b[k] = 1 + Math.floor(row[k] * s.dice[k].size); const T = count(tb, b); const v = points(T, need) + T.magic * 1.5; if (v > topV) { topV = v; top = T; } } add(sum, top); }
  for (const k in sum) sum[k] /= THROWS.length; const T = { ...sum }; base = points(T, need); let magic = sum.magic + E.springOf(s); const max = magic; let counter = false;
  const list = s.powers.map((p) => ({ P: POWERS[p.id], cost: POWERS[p.id].cost[p.lv], pay: POWERS[p.id].pay[p.lv] })); let v = base;
  while (list.length && magic > 0) { let pick = null; let top = 0; for (const p of list) { const t = add({ ...T }, p.pay); const g = (points(t, need, counter || p.P.counter) - v) / Math.max(0.5, p.cost); if (g > top) { top = g; pick = p; } } if (!pick || top < 0.8) break; const part = Math.min(1, magic / Math.max(0.5, pick.cost)); magic -= pick.cost * part; for (const k in pick.pay) T[k] = (T[k] || 0) + pick.pay[k] * part; counter ||= pick.P.counter && part > 0.5; v = points(T, need, counter); list.splice(list.indexOf(pick), 1); }
  return v + Math.min(magic, 4) * 0.8 + Math.min(4, Math.max(0, s.maxMagic - HERO.maxMagic)) * 0.12 * Math.min(1, max / 6) + s.quick * 3.5;
}
export function cardValue(s, c, step, side, from = kit(s)) {
  const S = c.steps[step]; if (c.kind === 'keep') return S.gold * goldWorth(s); const t = { ...s, dice: structuredClone(s.dice), powers: structuredClone(s.powers) }; const hurt = 1 - s.hp / s.maxHp; const n = S.n;
  if (c.kind === 'boon') { if (c.id === 'health') return n * (0.13 + hurt * 0.2); if (c.id === 'rest') return Math.min(n, s.maxHp - s.hp) * (0.05 + hurt * 0.2); if (c.id === 'purse') return n * (s.round < 14 ? 0.13 : 0.05); if (c.id === 'well') t.maxMagic += n; else if (c.id === 'heart') t.heart = Math.min(3, t.heart + 1); else t[c.id] += n; }
  if (c.kind === 'grow') t.dice[c.slot].size = S.size; if (c.kind === 'metal') t.dice[c.slot].metal = S.metal; if (c.needsSide) t.dice[side] = E.dieAfter(s, c, step, side);
  if (c.swap) t.powers = t.powers.map((p) => (p.id === side ? E.powerAfter(s, c, step, side) : p)); else if (c.kind === 'learn') t.powers.push({ id: c.id, lv: S.lv }); if (c.kind === 'level') t.powers.find((p) => p.id === c.id).lv = S.lv;
  return kit(t) - from;
}
const placesFor = (s, c) => (c.needsSide ? SIDES[c.kind] : c.swap ? s.powers.map((p) => p.id) : [null]);
const goldWorth = (s) => (s.gold > 140 ? 0.012 : s.round < 6 ? 0.045 : 0.03); // points a turn that one gold is worth keeping for
function bestStep(s, c, from, spend) { let best = null; c.steps.forEach((_, step) => { if (s.gold < PRICE[step] || (spend === 'basic' && step)) return; for (const side of placesFor(s, c)) { if (c.swap && !E.powerAfter(s, c, step, side)) continue; if (c.needsSide && (!E.dieAfter(s, c, step, side) || (s.dice[side] && SIDES[c.kind].some((k) => !s.dice[k] && E.dieAfter(s, c, step, k))))) continue; // an empty place is filled first, as a person would and as the card suggests
     const v = cardValue(s, c, step, side, from) - PRICE[step] * goldWorth(s); if (!best || v > best.v) best = { v, step, side }; } }); return best; }
function smartDeck(s, open, spend) {
  const from = kit(s); let top = null;
  for (const d of open) { const vals = E.cardPool(s, d).map((c) => ({ v: bestStep(s, c, from, spend).v, w: c.w })); let t = 0; for (let i = 0; i < 16; i++) { const pool = [...vals]; let m = -9; for (let j = 0; j < 3 && pool.length; j++) { let r = rnd() * pool.reduce((a, c) => a + c.w, 0); let x = 0; while (x < pool.length - 1 && (r -= pool[x].w) > 0) x++; m = Math.max(m, pool.splice(x, 1)[0].v); } t += m; } if (!top || t > top.t) top = { d, t }; }
  return top.d;
}
export function takeUpgrade(s, { deck = 'mix', spend = 'best', pick = 'best', first = null } = {}) {
  if (first && s.picks[0].first) { const o = E.chooseDeck(s, 'dice'); const card = o.cards[0]; const offered = [...o.cards]; E.takeCard(s, 0, 0, 'NW'); s.dice.NW = { size: SIZES[WEAPONS[first].big || 0], weapon: first, metal: BASIC }; return { deck: 'dice', card, step: 0, offered, gold: s.gold }; } // for comparing weapons: this one, whatever the card said
  const open = E.decksOpen(s); let d = open.includes(deck) ? deck : null;
  if (!d && deck === 'smart') d = smartDeck(s, open, spend);
  if (!d && deck === 'mix') { const hurt = s.hp < s.maxHp * 0.45; const want = hurt ? ['hero', 'dice', 'power'] : !s.dice.NW || !s.dice.NE ? ['dice', 'power', 'hero'] : s.powers.length < 2 && s.round > 3 ? ['power', 'dice', 'hero'] : rnd() < 0.5 ? ['dice', 'hero', 'power'] : rnd() < 0.5 ? ['hero', 'dice', 'power'] : ['power', 'dice', 'hero']; d = want.find((x) => open.includes(x)); }
  d ||= open[Math.floor(rnd() * open.length)]; const o = E.chooseDeck(s, d); let best = null; const from = kit(s); const offered = [...o.cards]; const gold = s.gold;
  if (deck === 'random' || pick === 'random') { // any card, then any size and side the rules allow and the purse can pay
    const i = Math.floor(rnd() * o.cards.length); const c = o.cards[i]; const can = c.steps.flatMap((_, step) => placesFor(s, c).map((side) => ({ i, step, side }))).filter((x) => E.canTake(s, i, x.step, x.side) && !((spend === 'basic' || deck === 'random') && x.step));
    const steps = [...new Set(can.map((x) => x.step))]; const step = steps[Math.floor(rnd() * steps.length)]; const opts = can.filter((x) => x.step === step); best = opts[Math.floor(rnd() * opts.length)]; }
  else o.cards.forEach((c, i) => { const b = bestStep(s, c, from, spend); if (!best || b.v > best.v) best = { ...b, i }; });
  const card = o.cards[best.i]; E.takeCard(s, best.i, best.step, best.side); return { deck: d, card, step: best.step, offered, gold };
}
// Simple habits, to see what choosing a target is worth: the weakest, the hardest hitter, or the one whose trait costs most if it stays
const GRIEF = { howl: 5, rage: 5, hungry: 4, regrow: 4, drain: 4, snuff: 4, call: 4, web: 3, pierce: 3, bounty: 3, slam: 2, thorns: -2, armour: -1 };
// what a monster costs you each turn it lives: its own hits, what it adds to the others', and what grows, heals or is stolen
const trouble = (s, f) => { const t = f.traits; const others = s.foes.filter((x) => x !== f && x.hp > 0).length; return (1 + f.die) / 2 + f.bonus + (t.slam ? ((1 + f.die) / 2 + f.bonus) * ((t.slam > 1 ? t.slam : 2) - 1) / 3 : 0) + (t.howl || 0) * others + (t.rage || 0) * 3 + (t.hungry || 0) * 1.5 + (t.drain ? 3 : 0) + (t.snuff ? 4 : 0) + (t.pierce ? 3 : 0) + (t.web ? 5 : 0) + (f.fuseIn ? t.fuse / f.fuseIn : 0) + (t.tend || 0) * others * 0.7 + (f.fleeIn ? 6 : 0) + (t.call ? 4 : 0) + (t.regrow || 0) * 0.3; };
const shut = (s, f) => { if (E.isRock(f)) return true; if (!f.traits.armour) return false; const T = E.tally(s); const d = Math.max(0, T.atk - (s.mods.atk || 0) - f.traits.armour) + T.pierce; return d < f.hp && d < (T.atk + T.pierce) * 0.5; }; // its Shields would eat most of this blow
const AIM = { weakest: (s, f) => -f.hp - (shut(s, f) ? 1e4 : 0), // the one real players use nearly every turn
  healthiest: (s, f) => f.hp, hardest: (s, f) => E.hitOf(s, f), trait: (s, f) => Math.max(0, ...Object.keys(f.traits).map((t) => GRIEF[t] || 0)) * 100 - f.hp, clever: (s, f) => trouble(s, f) / Math.max(6, f.hp) * (E.isRock(f) ? 0 : f.faded ? 0.1 : f.cracked ? 2 : 1),
  // someone who reads the table: finish the one that matters most if you can, or else wear down the one that costs you most for its health
  reads: (s, f) => { if (!E.setTarget(s, f.uid)) return -1; const pv = E.preview(s); return s.foes.reduce((a, x) => { const left = Math.max(0, pv.foes[x.uid] ?? x.hp); const T = trouble(s, x) + (x.last ? 1 : 0); return a + (left <= 0 ? T * (x.last ? 99 : 1) : T * 0.45 * ((x.hp - left) / x.hp)); }, 0); } };
export function playTurn(s, how = {}) {
  const { reroll = true, powers = true, throws = 9 } = how; const H = { look: 5, ...how }; E.roll(s);
  if (reroll) for (let g = 0; g < throws; g++) {
    const plan = powers ? planPowers(s, s.board, 0, how.basics !== false) : { mods: {}, cost: 0 }; const cry = powers && !s.freeLeft && s.powers.some((p) => p.id === 'rally') ? E.powerInfo(s, 'rally') : null;
    if (cry?.ok && plan.ids.includes('rally') && E.usePower(s, 'rally')) continue; // worth it for the blow alone, so shout first and then use the reroll
    if (cry?.ok) { const set = pickReroll(s, H, plan.mods, true); const short = Math.max(0, plan.cost + cry.cost - s.magic); if (set && set.gain > cry.cost * 0.6 + short * 2 && E.usePower(s, 'rally')) { E.reroll(s, set); continue; } }
    const set = pickReroll(s, H, plan.mods); if (!set) break; E.reroll(s, set);
  }
  if (powers) {
    if (how.basics !== false) { const dir = planHeart(s); if (dir && E.turnHeart(s, dir) && how.use) how.use.heart += 1; }
    const plan = planPowers(s, s.board, 0, how.basics !== false); if (how.forget) plan.ids = plan.ids.filter(() => rnd() >= how.forget); if (plan.ids.length) E.setTarget(s, judge(s, add(count(table(s), s.board), s.mods, plan.mods)).target); for (const id of plan.ids) if (id !== 'mend') E.usePower(s, id); for (const id of plan.ids) if (id === 'mend' && E.mend(s) && how.use) how.use.mend += 1;
  }
  how.peek?.(s); // for looking at a turn just before it is locked in
  if (!how.aim) E.setTarget(s, judge(s, add(count(table(s), s.board), s.mods)).target); else if (how.aim !== 'never') { const top = [...s.foes].sort((a, b) => AIM[how.aim](s, b) - AIM[how.aim](s, a)); for (const f of top) if (E.setTarget(s, f.uid)) break; }
  return E.lockIn(s);
}
export function playRun(n, how = {}, each) {
  const H = { ...PLAY[how.play || 'ordinary'], ...how }; seedBot(n * 7919 + 13); const s = E.newRun({ seed: n }); let guard = 0;
  while (s.phase !== 'over' && s.turn < (H.turns || 200) && guard++ < 6000) { if (s.phase === 'deck') { const u = takeUpgrade(s, H); each?.({ kind: 'upgrade', s, ...u }); } else { const before = { foes: s.foes.map((f) => ({ uid: f.uid, id: f.id, helper: f.helper, left: f.hp / f.maxHp })), hp: s.hp, round: s.round, gold: s.gold, magic: s.magic }; const ev = playTurn(s, H); each?.({ kind: 'turn', s, ev, before }); } }
  return s;
}
