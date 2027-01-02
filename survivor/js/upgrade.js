// The reward: beat a monster, pick a deck, see three cards, keep one. Gold buys the same card in a bigger size.
//   openUpgrade(root, run, { save }) -> a promise that ends when run.phase is 'roll'. It can open part way (phase 'card' after a reload).
// Nothing is decided here: the engine deals, prices and gives the cards. This file only shows them and passes on the taps.
import { h, icon, amount, foeArt, heroArt, weaponArt, powerArt, bgArt, sheet, sleep, play, calm } from './ui.js';
import { BASICS, SLOTS, SLOT_NAME, ROLE, SIDES, LANES, SYMS, METALS, metalName, WEAPONS, evenly, TALENTS, HERO, BODY_HOW, HEART, HEART_SYM, POWERS, BOONS, DECKS, STEP_NAME, TRAITS, powerName } from './data.js';
import * as E from './track.js'; import { loadPrefs } from './store.js';
import { dieEl, faceStrip, dieName } from './dice.js';

const waiting = (run) => run.phase === 'deck' || run.phase === 'card';
const img = (src, cls = '') => h('img', { src, alt: '', draggable: 'false', class: cls });
const how = (text) => h('p.up-how', text); // what it does for you, in one plain sentence
const paySyms = (pay) => Object.entries(pay).filter(([k]) => SYMS[k]).map(([k, n]) => amount(k, n));
const andList = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : String(a[0]));
const live = (d) => E.facesOf(d).map((f) => f.n);
const move = (el, frames, opts) => (calm() ? null : el.animate(frames, { easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards', ...opts }));

// ------------------------------------------------------------------ what a card says
// What a power does, in symbols: the same words wherever a power is shown.
function powerDoes(id, lv, words = true) {
  const pay = POWERS[id].pay[lv]; const out = Object.entries(pay).filter(([k]) => SYMS[k]).map(([k, n]) => h('span.up-amt', amount(k, n), words ? h('small', { class: `s-${k}` }, SYMS[k].name) : null));
  if (pay.all) out.push(h('span.amt.s-atk', String(pay.all), icon('atk'), h('small', 'to every monster')));
  if (pay.reroll) out.push(h('span.amt.up-plain', `+${pay.reroll}`, icon('reroll'), h('small', pay.reroll > 1 ? 'free rerolls' : 'free reroll')));
  return out;
}
// how many red sides and how many blue
const mixOf = (d) => { const n = (c) => E.facesOf(d).filter((f) => f.side === c).length; const [red, blue] = [n('atk'), n('block')]; return h('p.up-mix', ...[red ? h('b.s-atk', `${blue ? red : 'All'} red`) : null, blue ? h('b.s-block', `${red ? blue : 'All'} blue`) : null].filter(Boolean)); };
const heartDie = (n) => h('b', { class: `s-${HEART_SYM[n]}` }, String(n));
const bonusLine = (id, metal) => { const W = WEAPONS[id]; return evenly(id, metal) ? h('p', h('span', { class: `up-word s-${W.sym}` }, SYMS[W.sym].name, icon(W.sym)), ' on every side') : h('p', amount(W.sym, W.per), ` ${symbolOn(metal)}`); };
const bonusHow = (id, metal) => how(evenly(id, metal) ? 'The harder it hits, the less it blocks.' : SYMS[WEAPONS[id].sym].how);
const symbolOn = (metal) => ['on its top number', 'on its top half', 'on every number'][metal];
const dieLine = (d) => (d.weapon ? [icon(WEAPONS[d.weapon].job), ` d${d.size}`] : [`d${d.size}`]);

// The die a card would leave you with, and the one it changes. (null, null) for cards that are not dice.
function diceOf(run, c, step, side) {
  const S = c.steps[step]; const now = c.slot ? run.dice[c.slot] : null;
  if (c.kind === 'grow') return { before: now, after: { ...now, size: S.size } };
  if (c.kind === 'metal') return { before: now, after: { ...now, metal: S.metal } };
  if (c.needsSide) { const k = side || likely(run, c, step); return { before: run.dice[k], after: side ? E.dieAfter(run, c, step, k) : humble(run, c, step), slot: k }; } // after is null when that side has no room for this size
  return {};
}
// A new power when all three places are full: it comes in at the level of the one it takes the place of. Before he says which, the lowest it could be.
const lvOf = (run, c, step, side) => { if (!c.swap) return c.steps[step].lv; const at = (side ? [side] : run.powers.map((p) => p.id)).map((k) => E.powerAfter(run, c, step, k)).filter(Boolean).map((p) => p.lv); return at.length ? Math.min(...at) : null; };
const fits = (run, c, step, side) => !!(c.swap ? E.powerAfter(run, c, step, side) : E.dieAfter(run, c, step, side));
// Before he says which side, show the humbler of the two he could end with: never promise too much.
const humble = (run, c, step) => { const two = E.sidesFor(run, c).map((k) => E.dieAfter(run, c, step, k)).filter(Boolean); return two.length < 2 ? two[0] || null : { ...two[0], size: Math.min(...two.map((d) => d.size)), ...(c.kind === 'weapon' ? { metal: Math.min(...two.map((d) => d.metal)) } : {}) }; };
// The metal belongs to the side, not to the weapon (Dave found out by surprise), so it is always said with the side it is on.
const LR = (k) => (k.endsWith('W') ? 'left' : 'right'); const metalWord = (m) => h('b', { class: `m${m}` }, metalName(m));
const metalsOf = (run, c) => (c.kind === 'weapon' ? SIDES.weapon.map((k) => [k, E.dieAfter(run, c, 0, k)?.metal]).filter(([, m]) => m != null) : []);
const bySide = (run, c) => { const two = metalsOf(run, c); return two.length > 1 && two[0][1] !== two[1][1] ? h('p.up-sides', metalWord(two[0][1]), ' left, ', metalWord(two[1][1]), ' right') : null; };
const likely = (run, c, step) => E.sidesFor(run, c).filter((k) => E.dieAfter(run, c, step, k)).sort((a, b) => E.dieAfter(run, c, step, a).size - E.dieAfter(run, c, step, b).size)[0];
const emptySide = (run, c) => (c.swap ? null : E.sidesFor(run, c).find((k) => !run.dice[k]) || null);
// The side a card starts on: an empty place, or the only one it could go to. With two full places he has to say.
const firstSide = (run, c) => (c.needsSide || c.swap ? emptySide(run, c) || (E.sidesFor(run, c).length === 1 ? E.sidesFor(run, c)[0] : null) : null);
// The sizes of a card that can really be had: a die that is already a d10 has only the free one.
const stepsOf = (run, c, side) => c.steps.map((_, k) => k).filter((k) => !(c.needsSide || c.swap) || (side ? fits(run, c, k, side) : E.sidesFor(run, c).some((x) => fits(run, c, k, x))));
const SHORT = { tower: 'Tower', axe: 'Axe' }; const sizeOf = (d) => (d.metal >= 0 ? `${metalName(d.metal)} d${d.size}` : `d${d.size}`);

const keepWhat = (run) => (run.offer.deck === 'power' ? 'Keep my powers' : 'Keep my dice');
// { art: [key, make], kick, name, lines, base }: the parts of a card at one size
function say(run, c, step, side) {
  const S = c.steps[step]; const { before, after, slot } = diceOf(run, c, step, side); const strip = () => h('div.up-strip', faceStrip(after, { compare: c.needsSide ? null : before, slot: c.slot }), h('b', `d${after.size}`));
  if (c.kind === 'keep') return { art: ['keep', () => { const pic = img(bgArt('hoardfall-mine')); pic.style.objectPosition = '82% 40%'; return h('div.up-pic', pic, h('span.up-badge', icon('gold'))); }], kick: 'No trade', name: keepWhat(run), lines: [how('Change nothing. Take the gold.')], base: h('div.up-big', `+${S.gold} gold`) };
  if (c.kind === 'grow') {
    const was = live(before); const more = live(after).filter((n) => !was.includes(n)); const role = ROLE[c.slot]; // a bigger die never loses a number
    return {
      art: [`g${after.size}`, () => h('div.up-grow', dieEl(before, null, { px: 38, slot: c.slot }), h('i', '›'), dieEl(after, null, { px: 62, slot: c.slot }))],
      kick: role === 'weapon' || role === 'talent' ? 'Bigger die' : 'Bigger white die', name: role === 'weapon' || role === 'talent' ? dieName(before, c.slot) : SLOT_NAME[c.slot],
      lines: [h('p.up-change', h('b', `d${before.size}`), ' › ', h('b.new', `d${after.size}`), h('span', ` adds ${more.length > 3 && more.at(-1) - more[0] === more.length - 1 ? `${more[0]} to ${more.at(-1)}` : andList(more)}`)),
        role === 'weapon' ? mixOf(after) : BODY_HOW[c.slot] ? how(BODY_HOW[c.slot]) : null],
      base: strip(),
    };
  }
  if (c.kind === 'metal') {
    const W = WEAPONS[c.id];
    return { art: [`w${c.id}${S.metal}`, () => weaponPic(c.id, S.metal)], kick: SLOT_NAME[c.slot], name: W.name,
      lines: [h('p.up-change', h('b', metalName(before.metal)), ' › ', h('b.new', metalName(S.metal))), bonusLine(c.id, S.metal), bonusHow(c.id, S.metal), h('p.up-how.up-stay', `Any weapon you put on the ${LR(c.slot)} is ${metalName(S.metal)} now.`)], base: strip() };
  }
  if (c.needsSide) { // a new weapon or talent, in an empty place or in place of another
    const same = before?.[c.kind] === c.id; const kick = same ? `Bigger ${WEAPONS[c.id].name}` : before ? `Trade your ${before.weapon ? WEAPONS[before.weapon].name : TALENTS[before.talent].name}` : c.kind === 'talent' ? 'New talent' : c.id === 'shield' || c.id === 'tower' ? 'New shield' : 'New weapon'; const grew = before ? h('p.up-change', h('b', `d${before.size}`), ' › ', h('b.new', `d${after.size}`)) : null;
    if (c.kind === 'talent') { const T = TALENTS[c.id]; return { art: [`t${c.id}${after.size}`, () => h('div.up-grow', dieEl(after, null, { px: 72, slot }))], kick, name: T.name, lines: [grew, h('p', 'Pays its number in ', h('span', { class: `up-word s-${T.sym}` }, SYMS[T.sym].name, icon(T.sym))), how(SYMS[T.sym].how)], base: strip() }; }
    if (!side && bySide(run, c)) { const W = WEAPONS[c.id]; return { art: [`w${c.id}${after.metal}`, () => weaponPic(c.id, after.metal)], kick: 'Choose a side', name: W.name, lines: [bySide(run, c), mixOf(after), after.metal >= 0 ? bonusLine(c.id, after.metal) : null], base: strip() }; }
    const W = WEAPONS[c.id]; const other = run.dice[SIDES.weapon.find((k) => k !== slot)]; const two = other && WEAPONS[other.weapon].job === W.job;
    return { art: [`w${c.id}${after.metal}`, () => weaponPic(c.id, after.metal)], kick, name: same ? dieName(before, slot) : side && after.metal >= 0 ? dieName(after, slot) : other?.weapon === c.id ? `Second ${W.name}` : W.name,
      lines: same ? [grew, mixOf(after)] : [grew, mixOf(after), after.metal >= 0 ? bonusLine(c.id, after.metal) : before ? null : how(W.job === 'atk' ? 'Roll red to hit.' : 'Roll blue to block.'), after.metal >= 0 && (!before || evenly(c.id, after.metal)) ? bonusHow(c.id, after.metal) : two ? h('p.up-how', 'A heart ', heartDie(W.job === 'atk' ? 6 : 5), ' can help both.') : null], base: strip() };
  }
  if (c.kind === 'learn' || c.kind === 'level') {
    const P = POWERS[c.id]; const old = c.kind === 'level' ? E_lv(run, c.id) : null; const lv = lvOf(run, c, step, side); const cost = P.cost[lv]; const gone = c.swap && side ? powerName(side, E_lv(run, side)) : null;
    return { art: [`p${c.id}`, () => h('div.up-pic', img(powerArt(c.id)))], kick: old != null ? `Up from ${powerName(c.id, old)}` : gone ? `Trade ${gone}` : c.swap ? 'Trade one of yours' : 'New power', name: vague(run, c, side) ? P.name : powerName(c.id, lv),
      lines: [old != null && P.cost[old] !== cost ? h('p.up-change', 'Costs ', h('b', String(P.cost[old])), ' › ', h('b.new', String(cost)), ' ', icon('magic')) : h('p', 'Costs ', amount('magic', cost), ' each time'), how(P.how)],
      base: h('div.up-does', old != null && JSON.stringify(P.pay[old]) !== JSON.stringify(P.pay[lv]) ? [h('span.up-old', powerDoes(c.id, old)), h('i', '›')] : null, h('span.up-now', powerDoes(c.id, lv, old == null || Object.keys(P.pay[lv]).length < 2))) };
  }
  const B = BOONS[c.id];
  return { art: [`b${c.id}`, () => boonPic(run, c.id)], kick: 'For your hero', name: B.name, lines: boonNow(run, c.id, S.n).map(([label, from, to]) => h('p.up-change', label, ' ', h('b', String(from)), ' › ', h('b.new', String(to)))).concat(how(B.how)), base: h('div.up-big', B.text(S.n)) };
}
const E_lv = (run, id) => run.powers.find((p) => p.id === id).lv;
const weaponPic = (id, metal) => (id === 'staff' ? h('div.up-pic.staff', img(weaponArt(id, metal))) : h('div.up-weapon', img(weaponArt(id, metal))));
// A picture for each boon, and the symbol it feeds: [picture, where to look in it, symbol]
const CARDS = new URL('../../assets/cards/', import.meta.url).href;
const BOON_PIC = {
  health: [`${CARDS}utilities/potion-belt.webp`, '42% 50%', 'heal'], rest: [bgArt('practice-camp'), '62% 60%', 'heal'], well: [bgArt('magic-vellum'), '50% 8%', 'magic'], spring: [`${CARDS}utilities/heal.webp`, '34% 50%', 'magic'],
  edge: [`${CARDS}scene-forge.webp`, '30% 60%', 'atk'], skin: [`${CARDS}magic/dwarf-stonehide.webp`, '50% 30%', 'block'], purse: [bgArt('hoardfall-mine'), '82% 40%', 'gold'], quick: [`${CARDS}magic/bard-luckyverse.webp`, '82% 0', 'reroll'],
};
function boonPic(run, id) {
  if (id === 'heart') return h('div.up-grow', dieEl(run.dice.C, null, { px: 76, slot: 'C' }));
  const [src, at, sym] = BOON_PIC[id]; const pic = img(src); pic.style.objectPosition = at;
  return h('div.up-pic', pic, id === 'edge' ? h('div.up-weapon', img(weaponArt('sword', 1))) : null, h('span', { class: id === 'well' ? 'up-star' : 'up-badge' }, icon(sym)));
}
// What it changes: [what, now, then]
function boonNow(run, id, n) {
  if (id === 'health') return [['Max health', run.maxHp, run.maxHp + n]];
  if (id === 'rest') return [['Health', run.hp, Math.min(run.maxHp, run.hp + n)]];
  if (id === 'well') return [['Max magic', run.maxMagic, run.maxMagic + n]];
  if (id === 'heart') return []; // its sentence says it all
  return [[{ spring: 'Magic a turn', edge: 'Attack a turn', skin: 'Shields a turn', purse: 'Gold a monster', quick: 'Extra rerolls' }[id], ...[0, n].map((x) => run[id] + x + (id === 'spring' ? HERO.spring : 0))]];
}
// Two different sizes (or levels) in hand, and he has not said which one goes: only "how much bigger" is true yet
const vague = (run, c, side) => !side && (c.swap ? new Set(run.powers.map((p) => p.lv)).size > 1 : c.needsSide && new Set(E.sidesFor(run, c).map((k) => run.dice[k]?.size)).size > 1);
// What one size gives, short enough for a button
function gives(run, c, step, side) {
  const S = c.steps[step]; const lv = lvOf(run, c, step, side);
  if (c.swap && vague(run, c, side)) return h('i.up-vague', ['Same level', '1 level up', '2 levels up'][step]);
  if (c.needsSide) return vague(run, c, side) ? h('i.up-vague', ['1 size up', '2 sizes up', '3 sizes up'][step]) : `d${diceOf(run, c, step, side).after.size}`;
  if (S.size) return `d${S.size}`; if (S.metal != null) return METALS[S.metal];
  if (lv != null) { const pay = POWERS[c.id].pay[lv]; return pay.all ? [String(pay.all), ' to all'] : [...paySyms(pay), ...(pay.reroll ? [h('span.amt', `+${pay.reroll}`, icon('reroll'))] : [])]; }
  return c.id === 'rest' && S.n >= run.maxHp ? 'Full' : c.id === 'heart' || c.id === 'quick' ? '+1' : `+${S.n}`;
}
// A metal is only a word until you see it: how many of its numbers will carry the symbol
// A power whose cost changes with its size says so too (always, when the cost is the only thing that changes)
const costLine = (run, c, step, side) => { const P = POWERS[c.id]; const lv = lvOf(run, c, step, side); const at = stepsOf(run, c, side).map((k) => lvOf(run, c, k, side)); if (new Set(at.map((x) => P.cost[x])).size < 2) return null; const same = !c.swap && new Set(at.map((x) => JSON.stringify(P.pay[x]))).size < at.length; return h(same ? 'small.up-gain.up-stay' : 'small.up-gain', 'costs ', amount('magic', P.cost[lv])); };
const gain = (run, c, step, side) => { if (c.swap && vague(run, c, side)) return null; if (lvOf(run, c, step, side) != null) return costLine(run, c, step, side); const d = c.kind === 'metal' ? diceOf(run, c, step, side).after : null; if (!d) return null; const f = E.facesOf(d); const n = f.filter((x) => x.sym).length; return h('small.up-gain', icon(WEAPONS[d.weapon].sym), n === f.length ? 'on all' : `on ${n}`); };
// The look of the frame: 1x is bronze, 2x silver, 3x gold. A bonus icon wears its own metal, a power the metal of its level.
const frameOf = (run, c, step, side) => { const lv = lvOf(run, c, step, side); return c.kind === 'metal' ? c.steps[step].metal : lv != null ? Math.min(2, lv) : step; };
const stepName = (step) => `${STEP_NAME[step]} upgrade`; // the same three words on every card

// ------------------------------------------------------------------ the screen
export function openUpgrade(root, run, { save } = {}) {
  if (!waiting(run)) return Promise.resolve();
  return new Promise((done) => {
    let busy = false; let had = {}; let pick = null; // { i, step, side }
    const hud = h('div.up-hud'); const foes = h('button.up-foes', { onclick: showFoes }); const title = h('div.up-title'); const stage = h('div.up-stage'); const foot = h('div.up-foot');
    const el = h('div.screen.upgrade', { style: { '--bg-art': `url(${new URL(bgArt('ashfall-camp'), document.baseURI)})` } }, hud, foes, title, stage, foot);
    root.append(el);
    const kept = () => { save?.(); };

    function drawHud(pop) {
      const now = { heal: `${run.hp}/${run.maxHp}`, magic: `${run.magic}/${run.maxMagic}`, gold: String(run.gold) };
      hud.replaceChildren(...Object.entries(now).map(([sym, txt]) => h('span', { class: `up-stat s-${sym}${pop && had[sym] !== txt ? ' pop' : ''}` }, icon(sym), h('b', txt))),
        h('button.up-peek', { onclick: showDice }, h('span.up-nine', Array.from({ length: 9 }, () => h('i'))), 'My dice'));
      const grew = pop && (+now.gold > +had.gold ? 'gold' : ['heal', 'magic'].find((k) => had[k] !== now[k])); had = now;
      foes.hidden = !run.foes.length; const sum = run.foes.reduce((a, f) => a + E.hitOf(run, f), 0);
      foes.replaceChildren(h('span.up-wait', 'Next hits'), ...run.foes.map((f) => h('span.up-foe', img(foeArt(f.id)), h('b', String(E.hitOf(run, f))))), run.foes.length > 1 ? h('span.up-sum', `= ${sum}`) : '');
      foes.setAttribute('aria-label', `The monsters still standing will hit you for ${sum}. Tap to see them.`);
      return hud.querySelector(grew ? `.up-stat.s-${grew}` : '.up-peek'); // where a card you take flies to
    }
    const count = () => h('div.up-side', run.picks.length > 1 && !run.picks[0].each ? h('span.up-count', `${run.picks.length} left`) : null);
    const where = () => h('div.up-round', h('b', 'Round ', String(run.round), h('small', `/${run.finish}`)), h('span', E.actName(run.round))); // so nobody has to remember it (Dave)

    // ---- step one: three decks, face down
    function decks() {
      pick = null; drawHud(); const p = run.picks[0]; const open = E.decksOpen(run); const gone = p.gone || [];
      title.replaceChildren(where(), h('h2', { class: p.each ? 'long' : '' }, p.each ? 'One from each deck' : 'Pick a deck'), count());
      const act = E.levelOf(run.round); const thin = E.isThin(run) && open.includes('hero') && !loadPrefs().tipsOff && run.nudge !== act; // once an act, and never in the way
      foot.replaceChildren(thin ? h('p.up-hint.thin', icon('heal'), h('span', `Only ${run.maxHp} health. `, h('b', 'Hero cards can raise it.'))) : h('p.up-hint', 'You see three cards. Keep one.')); if (thin) { run.nudge = act; kept(); }
      stage.className = 'up-stage decks';
      stage.replaceChildren(...Object.keys(DECKS).map((id, i) => {
        const on = open.includes(id); const b = h('button.up-deck', { class: `${id}${on ? '' : ' spent'}`, disabled: !on, onclick: () => choose(id, b) }, back(id, true), on ? null : h('span.up-spent', gone.includes(id) ? 'Taken' : 'You have it all'));
        move(b, [{ transform: `translateY(${60 + i * 20}px) scale(.96)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: i * 50 });
        return b;
      }));
    }
    // The back of a card. A deck wears its name; a dealt card only its picture.
    const back = (id, named) => h('div', { class: `up-back ${id}` }, h('div.up-scene', id === 'power' ? img(powerArt('judgment')) : img(id === 'dice' ? `${CARDS}scene-forge.webp` : bgArt('practice-camp'))),
      id === 'dice' ? h('div.up-fan', img(weaponArt('axe', 0)), img(weaponArt('sword', 2)), img(weaponArt('shield', 1))) : id === 'hero' ? h('div.up-fan', img(heroArt(run.look))) : null,
      named ? h('div.up-label', h('h3', DECKS[id].name), h('p', DECKS[id].text)) : h('div.up-label', h('h3', DECKS[id].name)));

    function choose(id, from) {
      if (busy || !E.chooseDeck(run, id)) return; kept(); play('card'); cards(from.getBoundingClientRect());
    }

    // ---- step two: three cards, face up
    let made = [];
    function cards(from = null) {
      const { deck, cards: list } = run.offer; pick = null; drawHud();
      title.replaceChildren(where(), h('h2', { class: run.picks[0].first ? 'long' : '' }, run.picks[0].first ? 'Your first weapon' : 'Keep one'), count());
      stage.className = `up-stage cards ${deck} n${list.length}`;
      made = list.map((c, i) => {
        const parts = { art: h('div.up-art'), say: h('div.up-say'), base: h('div.up-base'), more: h('div.up-more') };
        const front = h('div.up-front', parts.art, parts.say, parts.base, parts.more); const turn = h('div.up-turn', front);
        const card = h('div.up-card', { role: 'button', tabindex: '0', 'data-kind': c.kind, onclick: () => bring(i), onkeydown: (e) => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bring(i); } } }, turn);
        return { c, card, turn, front, parts, key: null };
      });
      stage.replaceChildren(...made.map((m) => m.card)); refresh();
      if (calm()) return;
      made.forEach((m, i) => { // out of the deck you tapped, over, and into place
        const to = m.card.getBoundingClientRect(); const b = back(deck, false); b.classList.add('turned'); m.turn.append(b); m.turn.classList.add('flipping');
        const dy = from ? from.top + from.height / 2 - to.top - to.height / 2 : 40; const delay = i * 90;
        m.card.animate([{ transform: `translateY(${dy}px) scale(.94)`, opacity: from ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
        m.turn.animate([{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(-8deg)', offset: 0.8 }, { transform: 'none' }], { duration: 340, delay: delay + 80, easing: 'ease-out', fill: 'backwards' });
        if (i) setTimeout(() => play('card'), delay + 60);
        setTimeout(() => { b.remove(); m.turn.classList.remove('flipping'); }, delay + 440);
      });
    }
    // Change something, and let the cards slide to where they now belong
    function glide(change) {
      const was = made.map((m) => m.card.getBoundingClientRect().top); change(); refresh();
      made.forEach((m, k) => { const dy = was[k] - m.card.getBoundingClientRect().top; if (Math.abs(dy) > 1) move(m.card, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 200 }); });
    }
    function bring(i) {
      if (busy || pick?.i === i) return; play('select');
      glide(() => { pick = { i, step: 0, side: firstSide(run, run.offer.cards[i]) }; }); // every card opens at its free size
      move(made[i].parts.more, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: 40 });
    }
    function size(step) { if (busy || !pick || pick.step === step) return; play('click'); glide(() => { pick.step = step; }); const m = made[pick.i]; move(m.parts.base, [{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 }); m.front.classList.remove('shine'); void m.front.offsetWidth; m.front.classList.add('shine'); }
    function hand(k) { // if the hand he picks is too fine for the size he had, he is back at the free one
      if (busy || !pick || pick.side === k) return; play('click'); glide(() => { pick.side = k; if (!stepsOf(run, run.offer.cards[pick.i], k).includes(pick.step)) pick.step = 0; });
    }

    function refresh() {
      made.forEach((m, i) => {
        const on = pick?.i === i; const step = on ? pick.step : 0; const side = on ? pick.side : null; const S = say(run, m.c, step, side); const p = m.parts;
        m.card.className = `up-card f${frameOf(run, m.c, step, side)}${on ? ' on' : pick ? ' off' : ''}${asks(m.c) ? ' swap' : ''}`; m.card.setAttribute('aria-pressed', String(on));
        if (m.key !== S.art[0]) { m.key = S.art[0]; p.art.replaceChildren(S.art[1]()); }
        p.say.replaceChildren(h('span.up-kick', S.kick), h('h3', S.name), ...S.lines.filter(Boolean)); p.base.replaceChildren(S.base);
        p.more.replaceChildren(...(on && m.c.kind !== 'keep' ? [asks(m.c) ? hands(m.c) : null, sizes(m.c)].filter(Boolean) : []));
      });
      drawFoot();
    }
    const asks = (c) => !!c.needsSide || (!!c.swap && E.sidesFor(run, c).length > 1); // a weapon or a talent always shows both sides, so you see where it goes
    function sizes(c) {
      const { step, side } = pick; const list = stepsOf(run, c, side);
      if (list.length < 2) return h('p.up-onesize', c.kind === 'level' ? 'The last level. Free.' : 'One upgrade, always free');
      return h('div.up-sizes', list.map((k) => {
        const price = E.priceOf(k); const can = run.gold >= price;
        return h('button.up-size', { class: `f${vague(run, c, side) ? 'x' : frameOf(run, c, k, side)}${step === k ? ' on' : ''}${can ? '' : ' poor'}`, 'aria-pressed': String(step === k), onclick: (e) => { e.stopPropagation(); size(k); } }, h('span', stepName(k)), h('b', gives(run, c, k, side)), gain(run, c, k, side), h('span.up-price', price ? [String(price), icon('gold')] : 'Free'));
      }));
    }
    // Where it goes: left or right, just as on the board. An empty place is waiting; a full one trades its die, and the new one keeps its size and metal and grows.
    // A power says which of your three it takes the place of.
    function hands(c) {
      const { step, side } = pick; if (c.swap) return h('div.up-hands.powers', run.powers.map((p) => h('button.up-hand', { class: side === p.id ? 'on' : '', 'aria-pressed': String(side === p.id), onclick: (e) => { e.stopPropagation(); hand(p.id); } }, h('i.up-pow', { style: { backgroundImage: `url(${powerArt(p.id)})` } }), h('span.up-goes', h('small', side === p.id ? 'Goes' : 'Trade'), h('b', { class: / /.test(POWERS[p.id].name) ? '' : 'long' }, powerName(p.id, p.lv).replace(/ (\S+) (\d)$/, ' $1\u00a0$2')))))); const then = (k) => E.dieAfter(run, c, step, k) || E.dieAfter(run, c, 0, k);
      return h('div.up-hands', { class: bySide(run, c) ? 'told' : '' }, bySide(run, c) ? h('p.up-rule', 'Metal stays on its side when you trade.') : null, SIDES[c.kind].map((k) => { const d = run.dice[k]; const room = !!E.dieAfter(run, c, 0, k); const was = d && (d.weapon ? WEAPONS[d.weapon].name : TALENTS[d.talent].name.replace(' Die', ''));
        return h('button.up-hand', { class: `${side === k ? 'on' : ''}${d && d[c.kind] !== c.id ? '' : ' free'}${room ? '' : ' full'}`, disabled: !room, 'aria-pressed': String(side === k), onclick: (e) => { e.stopPropagation(); hand(k); } }, h('span.up-mini', SLOTS.map((x) => h('i', { class: x === k ? `here${c.kind === 'weapon' && room ? ` m${then(k).metal}` : ''}` : run.dice[x] ? 'on' : '' }))),
          h('span.up-goes', h('b', k.endsWith('W') ? 'Left' : 'Right'), h('small', !room ? 'Biggest already' : d ? `${d[c.kind] === c.id ? 'Grow' : 'Trade'} ${was.replace(/(?<=\S) Shield$/, '')}` : 'Empty'), c.kind === 'weapon' && room ? h('span.up-gets', then(k).metal >= 0 ? [metalWord(then(k).metal), ' '] : null, `${SHORT[c.id] || WEAPONS[c.id].name} `, h('b.new', `d${then(k).size}`)) : h('span', d ? [sizeOf(d), ' '] : null, room && h('b.new', `› ${sizeOf(then(k))}`)))); }));
    }

    function drawFoot() {
      if (!pick) { foot.replaceChildren(h('p.up-hint', run.picks[0].first ? 'Tap one, then choose its side.' : 'Tap a card. 1x is free. Gold you keep is your score.')); return; }
      const { i, step, side } = pick; const c = run.offer.cards[i]; const price = E.priceOf(step); const short = price - run.gold; const ok = E.canTake(run, i, step, side);
      foot.replaceChildren(h('button.btn.main.up-take', { disabled: !ok, onclick: take }, c.kind === 'keep' ? keepWhat(run) : short > 0 ? ['You need ', String(short), ' more ', icon('gold')] : (c.needsSide || c.swap) && !side ? (c.swap ? 'Pick the power to trade' : 'Pick left or right') : [`Take ${lvOf(run, c, step, side) != null ? powerName(c.id, lvOf(run, c, step, side)) : price ? stepName(step) : 'it'}`, ...(price ? [` for ${price} `, icon('gold')] : [' (free)'])]));
    }

    async function take() {
      if (busy || !pick) return; const { i, step, side } = pick; const deck = run.offer.deck; const m = made[i]; const gold = run.gold;
      if (!E.takeCard(run, i, step, side)) { play('error'); return; }
      busy = true; kept(); play(step === 2 ? 'crit' : deck === 'hero' ? 'heal' : 'magic'); if (run.gold < gold) play('coins');
      const goal = drawHud(true); el.classList.add('taking'); foot.replaceChildren();
      if (calm()) await sleep(200);
      else {
        made.forEach((x) => { if (x !== m) move(x.card, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], { duration: 160, fill: 'forwards' }); });
        const r = m.card.getBoundingClientRect(); const t = goal.getBoundingClientRect(); m.card.classList.add('won');
        m.card.animate([{ transform: 'none' }, { transform: 'scale(1.05)', offset: 0.28 }, { transform: 'scale(1.03)', offset: 0.55, opacity: 1 }, { transform: `translate(${t.left + t.width / 2 - r.left - r.width / 2}px, ${t.top + t.height / 2 - r.top - r.height / 2}px) scale(.12)`, opacity: 0.2 }], { duration: 620, easing: 'ease-in-out', fill: 'forwards' });
        await sleep(590); goal.classList.remove('pop'); void goal.offsetWidth; goal.classList.add('pop'); await sleep(110);
      }
      busy = false; el.classList.remove('taking'); next();
    }
    function next() {
      if (run.phase === 'deck' && run.picks[0].first && E.chooseDeck(run, 'dice')) { kept(); play('card'); cards(); } // the first card is a weapon: no deck to pick
      else if (run.phase === 'deck') decks(); else if (run.phase === 'card') cards();
      else { el.remove(); done(); }
    }

    // ---- looking without choosing
    function open(name, make) { if (busy) return; play('uiOpen'); sheet(el, (close) => { const shut = h('button.up-shut', { onclick: close, 'aria-label': 'Close' }, icon('close')); return [h('div.up-sheet-top', h('h2', name), shut), ...make()]; }, { onclose: () => play('uiClose') }); }
    function showDice() {
      const on = SLOTS.filter((k) => run.dice[k]); const job = (k) => { const L = LANES.find((x) => x.hand === k); return !L ? 'pays its symbol' : (run.dice[L.weapon] ? `pays, and adds to your ${WEAPONS[run.dice[L.weapon].weapon].name}` : 'pays, and punches'); }; const H = HEART[run.heart];
      const row = (name, side, ...rest) => h('div.up-row', h('p', h('b', name), h('span', side)), ...rest); const strip = (k) => h('div.up-strip', faceStrip(run.dice[k], { slot: k }));
      open('My dice', () => [
        h('div.up-board', SLOTS.map((k) => (run.dice[k] ? dieEl(run.dice[k], null, { px: 50, slot: k }) : h('span.up-empty', 'empty')))),
        ...on.filter((k) => !BODY_HOW[k] && k !== 'C').map((k) => row(dieName(run.dice[k], k), dieLine(run.dice[k]), strip(k))),
        on.some((k) => run.dice[k].weapon && run.dice[k].metal >= 0) ? h('p.up-how.up-keeps', 'Metal stays on its side when you trade.') : '',
        row(SLOT_NAME.C, `+${H.white}, or +${H.colour} on a 5 or 6`, strip('C')),
        h('h3.up-sub', 'White dice'), h('p.up-how', 'The same die in all four places.'), ...['W', 'E', 'N', 'S'].map((k) => row(SLOT_NAME[k], job(k), strip(k))),
        ...(run.basics.length ? [h('h3.up-sub', 'Always yours')] : []), run.basics.includes('mend') ? h('div.up-power', h('b', BASICS.mend.name), h('span', amount('magic', BASICS.mend.cost)), h('span.up-now', amount('heal', `+${BASICS.mend.heal}`)), how(BASICS.mend.how)) : '', run.basics.includes('heart') ? h('div.up-power', h('b', BASICS.heart.name), h('span', amount('magic', BASICS.heart.cost)), h('span.up-now', '±1'), how('One up or one down, once a turn.')) : '',
        ...(run.powers.length ? [h('h3.up-sub', 'My powers')] : []), ...run.powers.map((p) => h('div.up-power', h('b', powerName(p.id, p.lv)), h('span', amount('magic', POWERS[p.id].cost[p.lv])), h('span.up-now', powerDoes(p.id, p.lv)), how(POWERS[p.id].how))),
        ...['edge', 'skin', 'spring', 'purse', 'quick'].filter((id) => run[id]).map((id) => h('div.up-power', h('b', BOONS[id].name), h('span.up-boon', BOONS[id].text(run[id])))),
      ]);
    }
    function showFoes() {
      open('Still standing', () => run.foes.map((f) => h('div.up-foerow', img(foeArt(f.id)), h('div', h('b', f.name), h('p', `${f.hp} of ${f.maxHp} health. Hits for ${E.hitOf(run, f)} next.`), Object.entries(f.traits).map(([t, n]) => h('p.up-trait', h('b', TRAITS[t].name), ` ${TRAITS[t].text(n)}`))))));
    }
    next();
  });
}
