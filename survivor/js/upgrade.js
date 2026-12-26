// The reward: beat a monster, pick a deck, see three cards, keep one. Gold buys the same card in a bigger size.
//   openUpgrade(root, run, { save }) -> a promise that ends when run.phase is 'roll'. It can open part way (phase 'card' after a reload).
// Nothing is decided here: the engine deals, prices and gives the cards. This file only shows them and passes on the taps.
import { h, icon, amount, foeArt, heroArt, weaponArt, powerArt, bgArt, sheet, sleep, play, calm } from './ui.js';
import { BASICS, SLOTS, SLOT_NAME, ROLE, LANES, SYMS, TEMPER_NAME, TEMPER_TEXT, METALS, metalName, WEAPONS, TALENTS, HERO, BODY_HOW, HEART, HEART_SYM, POWERS, BOONS, DECKS, STEP_NAME, TRAITS } from './data.js';
import * as E from './engine.js';
import { dieEl, faceStrip, dieName } from './dice.js';

const HANDS = ['NW', 'NE'];
const waiting = (run) => run.phase === 'deck' || run.phase === 'card';
const img = (src, cls = '') => h('img', { src, alt: '', draggable: 'false', class: cls });
const how = (text) => h('p.up-how', text); // what it does for you, in one plain sentence
const paySyms = (pay) => Object.entries(pay).filter(([k]) => SYMS[k]).map(([k, n]) => amount(k, n));
const andList = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : String(a[0]));
const live = (d) => E.facesOf(d).filter((f) => !f.blank).map((f) => f.n);
const move = (el, frames, opts) => (calm() ? null : el.animate(frames, { easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards', ...opts }));

// ------------------------------------------------------------------ what a card says
// What a power does, in symbols: the same words wherever a power is shown.
function powerDoes(id, lv) {
  const pay = POWERS[id].pay[lv]; const out = Object.entries(pay).filter(([k]) => SYMS[k]).map(([k, n]) => h('span.up-amt', amount(k, n), h('small', { class: `s-${k}` }, SYMS[k].name)));
  if (pay.all) out.push(h('span.amt.s-atk', String(pay.all), icon('atk'), h('small', 'to every monster')));
  if (pay.reroll) out.push(h('span.amt.up-plain', `+${pay.reroll}`, icon('reroll'), h('small', pay.reroll > 1 ? 'free rerolls' : 'free reroll')));
  return out;
}
const heartDie = (n) => h('b', { class: `s-${HEART_SYM[n]}` }, String(n));
const symbolOn = (metal) => ['on its top number', 'on its top half', 'on every number'][metal];
const dieLine = (d) => (d.weapon ? [icon(WEAPONS[d.weapon].job), ` ${WEAPONS[d.weapon].temper === 'plain' ? '' : `${TEMPER_NAME[WEAPONS[d.weapon].temper]} `}d${d.size}`] : [`d${d.size}`]);

// The die a card would leave you with, and the one it changes. (null, null) for cards that are not dice.
function diceOf(run, c, step, side) {
  const S = c.steps[step]; const now = c.slot ? run.dice[c.slot] : null;
  if (c.kind === 'grow') return { before: now, after: { ...now, size: S.size } };
  if (c.kind === 'metal') return { before: now, after: { ...now, metal: S.metal } };
  if (c.kind === 'swap') return { before: now, after: E.swapAfter(run, c, step) };
  if (c.kind === 'talent') return { after: { size: S.size, talent: c.id } };
  if (c.kind === 'weapon') return { after: E.weaponAfter(run, c, step, c.needsSide ? side || likely(run, c, step) : null) }; // null: that hand is already too fine for this size
  return {};
}
// Before he says which weapon goes, show the humbler of the two he could end with (smaller, then plainer): never promise too much.
const likely = (run, c, step) => HANDS.filter((k) => E.weaponAfter(run, c, step, k)).sort((a, b) => run.dice[a].size - run.dice[b].size || (run.dice[a].metal || 0) - (run.dice[b].metal || 0))[0];
const metalsDiffer = (run) => Math.max(0, run.dice.NW.metal || 0) !== Math.max(0, run.dice.NE.metal || 0); // a Basic weapon gives way to a Bronze one, just as Bronze does
// The sizes of a card that can really be had: a hand that is already Gold has only the free one.
const stepsOf = (run, c, side) => c.steps.map((_, k) => k).filter((k) => c.kind !== 'weapon' || !!diceOf(run, c, k, side).after);
const metalSize = (d) => `${metalName(d.metal)} d${d.size}`;

// { art: [key, make], kick, name, lines, base }: the parts of a card at one size
function say(run, c, step, side) {
  const S = c.steps[step]; const { before, after } = diceOf(run, c, step, side); const strip = () => h('div.up-strip', faceStrip(after, { compare: before, slot: c.slot }), h('b', c.needsSide && !side && !metalsDiffer(run) && run.dice.NW.size !== run.dice.NE.size ? HANDS.map((k) => `d${run.dice[k].size}`).join(' or ') : `d${after.size}`));
  if (c.kind === 'grow') {
    const was = live(before); const more = live(after).filter((n) => !was.includes(n)); const role = ROLE[c.slot]; // a bigger die never loses a number
    return {
      art: [`g${after.size}`, () => h('div.up-grow', dieEl(before, null, { px: 38, slot: c.slot }), h('i', '›'), dieEl(after, null, { px: 62, slot: c.slot }))],
      kick: 'Bigger die', name: role === 'weapon' || role === 'talent' ? dieName(before, c.slot) : SLOT_NAME[c.slot],
      lines: [h('p.up-change', h('b', `d${before.size}`), ' › ', h('b.new', `d${after.size}`), h('span', ` adds ${more.length > 3 && more.at(-1) - more[0] === more.length - 1 ? `${more[0]} to ${more.at(-1)}` : andList(more)}`)),
        BODY_HOW[c.slot] ? how(BODY_HOW[c.slot]) : null],
      base: strip(),
    };
  }
  if (c.kind === 'swap') {
    const W = WEAPONS[c.id]; const other = run.dice[HANDS.find((k) => k !== c.slot)]; const two = WEAPONS[other.weapon].job === W.job;
    return { art: [`s${c.id}${after.size}`, () => h('div.up-grow', dieEl(before, null, { px: 38, slot: c.slot }), h('i', '›'), dieEl(after, null, { px: 62, slot: c.slot }))], kick: `Trade your ${WEAPONS[before.weapon].name}`, name: two && other.weapon === c.id ? `Second ${W.name}` : W.name,
      lines: [h('p.up-change', h('b', icon(WEAPONS[before.weapon].job), ` d${before.size}`), ' › ', h('b.new', icon(W.job), ` d${after.size}`)), h('p', ['A heart ', heartDie(W.job === 'atk' ? 6 : 5), two ? ' helps both.' : ' helps it.'])],
      base: h('div.up-strip', faceStrip(after, { slot: c.slot }), h('b', `d${after.size}`)) };
  }
  if (c.kind === 'metal' && !WEAPONS[c.id].per) { // a side that does both
    const W = WEAPONS[c.id]; const F = E.facesOf(after); const on = F.filter((f) => f.sym).map((f) => f.n); const top = on.at(-1);
    return { art: [`w${c.id}${S.metal}`, () => weaponPic(c.id, S.metal)], kick: W.sym === 'block' ? 'A side that blocks too' : 'A side that hits too', name: W.name,
      lines: [h('p.up-change', h('b', metalName(before.metal)), ' › ', h('b.new', metalName(S.metal))), h('p', on.length === 1 ? [`Its ${top} pays `, amount(W.job, top), ' and ', amount(W.sym, top)] : on.length < F.length ? `${andList(on)} pay both` : 'Every side pays both'), how(`A heart ${W.sym === 'block' ? 5 : 6} helps it too.`)], base: strip() };
  }
  if (c.kind === 'metal') {
    const W = WEAPONS[c.id];
    return { art: [`w${c.id}${S.metal}`, () => weaponPic(c.id, S.metal)], kick: 'Enchant', name: W.name,
      lines: [h('p.up-change', h('b', metalName(before.metal)), ' › ', h('b.new', metalName(S.metal))), h('p', amount(W.sym, W.per), ` ${symbolOn(S.metal)}`), how(SYMS[W.sym].how)], base: strip() };
  }
  if (c.kind === 'weapon') {
    const W = WEAPONS[c.id]; const [never, ...rest] = TEMPER_TEXT[W.temper].split(/(?<=\.) /); // what it never rolls is the whole character of a weapon, so it leads
    return { art: [`w${c.id}${after.metal}`, () => weaponPic(c.id, after.metal)], kick: `New ${W.temper === 'plain' ? '' : `${TEMPER_NAME[W.temper].toLowerCase()} `}${W.job === 'block' ? 'shield' : 'weapon'}`, name: W.name,
      lines: [h('p', h('b.up-temper', { class: W.temper }, never), h('span.up-tt', ` ${rest.join(' ')}`)), h('p', amount(W.sym, W.per), ` ${symbolOn(after.metal)}`), how(SYMS[W.sym].how)], base: strip() };
  }
  if (c.kind === 'talent') {
    const T = TALENTS[c.id];
    return { art: [`t${after.size}`, () => h('div.up-grow', dieEl(after, null, { px: 72, slot: c.slot }))], kick: 'New die', name: T.name, lines: [h('p', 'Pays its number in ', h('span', { class: `up-word s-${T.sym}` }, SYMS[T.sym].name, icon(T.sym))), how(SYMS[T.sym].how)], base: strip() };
  }
  if (c.kind === 'learn' || c.kind === 'level') {
    const P = POWERS[c.id]; const old = c.kind === 'level' ? E_lv(run, c.id) : null; const cost = P.cost[S.lv];
    return { art: [`p${c.id}`, () => h('div.up-pic', img(powerArt(c.id)))], kick: c.kind === 'level' ? 'Stronger power' : 'New power', name: P.name,
      lines: [old != null && P.cost[old] !== cost ? h('p.up-change', 'Costs ', h('b', String(P.cost[old])), ' › ', h('b.new', String(cost)), ' ', icon('magic')) : h('p', 'Costs ', amount('magic', cost), ' each time'), how(P.how)],
      base: h('div.up-does', old != null && JSON.stringify(P.pay[old]) !== JSON.stringify(P.pay[S.lv]) ? [h('span.up-old', powerDoes(c.id, old)), h('i', '›')] : null, h('span.up-now', powerDoes(c.id, S.lv))) };
  }
  const B = BOONS[c.id];
  return { art: [`b${c.id}`, () => boonPic(run, c.id)], kick: 'For your hero', name: B.name, lines: boonNow(run, c.id, S.n).map(([label, from, to]) => h('p.up-change', label, ' ', h('b', String(from)), ' › ', h('b.new', String(to)))).concat(how(B.how)), base: h('div.up-big', B.text(S.n)) };
}
const E_lv = (run, id) => run.powers.find((p) => p.id === id).lv;
const weaponPic = (id, metal) => (id === 'staff' ? h('div.up-pic.staff', img(weaponArt(id, metal))) : h('div.up-weapon', img(weaponArt(id, metal))));
// A picture for each boon, and the symbol it feeds: [picture, where to look in it, symbol]
const CARDS = '../assets/cards/';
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
// Two different metals in hand, and he has not said which one goes: only "how much finer" is true yet
const vague = (run, c, side) => c.needsSide && !side && metalsDiffer(run);
// What one size gives, short enough for a button
function gives(run, c, step, side) {
  const S = c.steps[step];
  if (c.kind === 'weapon') return vague(run, c, side) ? h('i.up-vague', ['Same metal', '1 metal up', '2 metals up'][step]) : METALS[diceOf(run, c, step, side).after.metal];
  if (S.size) return `d${S.size}`; if (S.metal != null) return METALS[S.metal];
  if (S.lv != null) { const pay = POWERS[c.id].pay[S.lv]; return pay.all ? [String(pay.all), ' to all'] : pay.reroll ? [`+${pay.reroll} `, icon('reroll')] : paySyms(pay); }
  return c.id === 'rest' && S.n >= run.maxHp ? 'Full' : c.id === 'heart' || c.id === 'quick' ? '+1' : `+${S.n}`;
}
// A metal is only a word until you see it: how many of its numbers will carry the symbol
// A power whose cost changes with its size says so too (always, when the cost is the only thing that changes)
const costLine = (c, step) => { const P = POWERS[c.id]; const lv = c.steps[step].lv; const at = c.steps.map((x) => x.lv); if (new Set(at.map((x) => P.cost[x])).size < 2) return null; const same = new Set(at.map((x) => JSON.stringify(P.pay[x]))).size < at.length; return h(same ? 'small.up-gain.up-stay' : 'small.up-gain', 'costs ', amount('magic', P.cost[lv])); };
const gain = (run, c, step, side) => { if (c.steps[step].lv != null) return costLine(c, step); const d = (c.kind === 'weapon' || c.kind === 'metal') && !vague(run, c, side) ? diceOf(run, c, step, side).after : null; if (!d) return null; const f = E.facesOf(d).filter((x) => !x.blank); const n = f.filter((x) => x.sym).length; return h('small.up-gain', icon(WEAPONS[d.weapon].sym), n === f.length ? 'on all' : `on ${n}`); };
// The look of the frame: Basic is bronze, Better silver, Best gold. A weapon always wears its own metal.
const frameOf = (run, c, step, side) => (c.kind === 'metal' ? c.steps[step].metal : c.kind === 'weapon' ? diceOf(run, c, step, side).after.metal : step);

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
      const grew = pop && ['heal', 'magic'].find((k) => had[k] !== now[k]); had = now;
      foes.hidden = !run.foes.length; const sum = run.foes.reduce((a, f) => a + E.hitOf(run, f), 0);
      foes.replaceChildren(h('span.up-wait', 'Next hits'), ...run.foes.map((f) => h('span.up-foe', img(foeArt(f.id)), h('b', String(E.hitOf(run, f))))), run.foes.length > 1 ? h('span.up-sum', `= ${sum}`) : '');
      foes.setAttribute('aria-label', `The monsters still standing will hit you for ${sum}. Tap to see them.`);
      return hud.querySelector(grew ? `.up-stat.s-${grew}` : '.up-peek'); // where a card you take flies to
    }
    const count = () => (run.picks.length > 1 ? h('span.up-count', `${run.picks.length} upgrades`) : null);

    // ---- step one: three decks, face down
    function decks() {
      pick = null; drawHud(); const p = run.picks[0]; const open = E.decksOpen(run); const gone = p.gone || [];
      title.replaceChildren(h('h2', { class: p.each ? 'long' : '' }, p.each ? 'One from each deck' : 'Pick a deck'), count() || '');
      foot.replaceChildren(h('p.up-hint', 'You see three cards. Keep one.'));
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
      title.replaceChildren(h('h2', 'Keep one'), count() || '');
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
      glide(() => { pick = { i, step: 0, side: null }; }); // every card opens at its free size
      move(made[i].parts.more, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: 40 });
    }
    function size(step) { if (busy || !pick || pick.step === step) return; play('click'); glide(() => { pick.step = step; }); const m = made[pick.i]; move(m.parts.base, [{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 }); m.front.classList.remove('shine'); void m.front.offsetWidth; m.front.classList.add('shine'); }
    function hand(k) { // if the hand he picks is too fine for the size he had, he is back at the free one
      if (busy || !pick || pick.side === k) return; play('click'); glide(() => { pick.side = k; if (!stepsOf(run, run.offer.cards[pick.i], k).includes(pick.step)) pick.step = 0; });
    }

    function refresh() {
      made.forEach((m, i) => {
        const on = pick?.i === i; const step = on ? pick.step : 0; const side = on ? pick.side : null; const S = say(run, m.c, step, side); const p = m.parts;
        m.card.className = `up-card f${frameOf(run, m.c, step, side)}${on ? ' on' : pick ? ' off' : ''}${m.c.needsSide ? ' swap' : ''}`; m.card.setAttribute('aria-pressed', String(on));
        if (m.key !== S.art[0]) { m.key = S.art[0]; p.art.replaceChildren(S.art[1]()); }
        p.say.replaceChildren(h('span.up-kick', S.kick), h('h3', S.name), ...S.lines.filter(Boolean)); p.base.replaceChildren(S.base);
        p.more.replaceChildren(...(on ? [m.c.needsSide ? hands(m.c) : null, sizes(m.c)].filter(Boolean) : []));
      });
      el.classList.toggle('swapping', !!pick && !!run.offer.cards[pick.i].needsSide); drawFoot();
    }
    function sizes(c) {
      const { step, side } = pick; const list = side || !c.needsSide ? stepsOf(run, c, side) : c.steps.map((_, k) => k);
      if (list.length < 2) return h('p.up-onesize', c.kind === 'weapon' ? 'It is already Gold. Always free.' : 'One size, always free');
      return h('div.up-sizes', list.map((k) => {
        const price = E.priceOf(k); const can = run.gold >= price;
        return h('button.up-size', { class: `f${vague(run, c, side) ? 'x' : frameOf(run, c, k, side)}${step === k ? ' on' : ''}${can ? '' : ' poor'}`, 'aria-pressed': String(step === k), onclick: (e) => { e.stopPropagation(); size(k); } }, h('span', STEP_NAME[k]), h('b', gives(run, c, k, side)), gain(run, c, k, side), h('span.up-price', price ? [String(price), icon('gold')] : 'Free'));
      }));
    }
    // Which weapon goes. The new one keeps its size and metal, so each hand says what he would hold after.
    function hands(c) {
      const { step, side } = pick; const then = (k) => E.weaponAfter(run, c, step, k) || E.weaponAfter(run, c, 0, k); const now = side && metalSize(run.dice[side]); const next = side && metalSize(then(side));
      return h('div.up-hands', side ? h('p', h('b', now), now === next ? ' stays ' : ' becomes ', h('b.new', next)) : h('p', 'Give up which? Its size and metal stay.'),
        HANDS.map((k) => { const d = run.dice[k]; return h('button.up-hand', { class: side === k ? 'on' : '', 'aria-pressed': String(side === k), onclick: (e) => { e.stopPropagation(); hand(k); } }, h('span.up-mini', img(weaponArt(d.weapon, d.metal || 0))), h('span', h('span.up-goes', h('b', dieName(d, k)), h('b.new', `› ${metalSize(then(k))}`)), h('div.up-strip', faceStrip(d, { slot: k })))); }));
    }

    function drawFoot() {
      if (!pick) { foot.replaceChildren(h('p.up-hint', 'Tap a card. The first size is free.')); return; }
      const { i, step, side } = pick; const c = run.offer.cards[i]; const price = E.priceOf(step); const short = price - run.gold; const ok = E.canTake(run, i, step, side);
      foot.replaceChildren(h('button.btn.main.up-take', { disabled: !ok, onclick: take }, short > 0 ? ['You need ', String(short), ' more ', icon('gold')] : c.needsSide && !side ? 'Pick the weapon to give up' : price ? `Take ${STEP_NAME[step]} for ${price} gold` : 'Take it (free)'));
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
      if (run.phase === 'deck') decks(); else if (run.phase === 'card') cards();
      else { el.remove(); done(); }
    }

    // ---- looking without choosing
    function open(name, make) { if (busy) return; play('uiOpen'); sheet(el, (close) => { const shut = h('button.up-shut', { onclick: close, 'aria-label': 'Close' }, icon('close')); return [h('div.up-sheet-top', h('h2', name), shut), ...make()]; }, { onclose: () => play('uiClose') }); }
    function showDice() {
      const on = SLOTS.filter((k) => run.dice[k]); const job = (k) => { const L = LANES.find((x) => x.hand === k); return !L ? 'pays its symbol' : `adds to your ${run.dice[L.weapon] ? WEAPONS[run.dice[L.weapon].weapon].name : 'next weapon'}`; }; const H = HEART[run.heart];
      const row = (name, side, ...rest) => h('div.up-row', h('p', h('b', name), h('span', side)), ...rest); const strip = (k) => h('div.up-strip', faceStrip(run.dice[k], { slot: k }));
      open('My dice', () => [
        h('div.up-board', SLOTS.map((k) => (run.dice[k] ? dieEl(run.dice[k], null, { px: 50, slot: k }) : h('span.up-empty', 'empty')))),
        ...on.filter((k) => !BODY_HOW[k] && k !== 'C').map((k) => row(dieName(run.dice[k], k), dieLine(run.dice[k]), strip(k))),
        row(SLOT_NAME.C, `adds its number${H.plus ? ` +${H.plus}` : ''}`, strip('C')),
        h('h3.up-sub', 'White dice'), h('p.up-how', 'The same die in all four places. Where it sits decides what it does.'), ...['W', 'E', 'N', 'S'].map((k) => row(SLOT_NAME[k], job(k), strip(k))),
        h('h3.up-sub', 'Always yours'), h('div.up-power', h('b', BASICS.mend.name), h('span', amount('magic', BASICS.mend.cost)), h('span.up-now', amount('heal', `+${BASICS.mend.heal}`)), how(BASICS.mend.how)), h('div.up-power', h('b', BASICS.heart.name), h('span', amount('magic', BASICS.heart.cost)), h('span.up-now', '±1'), how('One up or one down, once a turn.')),
        h('h3.up-sub', 'My powers'), ...run.powers.map((p) => h('div.up-power', h('b', POWERS[p.id].name), h('span', amount('magic', POWERS[p.id].cost[p.lv])), h('span.up-now', powerDoes(p.id, p.lv)), how(POWERS[p.id].how))),
        ...['edge', 'skin', 'spring', 'purse', 'quick'].filter((id) => run[id]).map((id) => h('div.up-power', h('b', BOONS[id].name), h('span.up-boon', BOONS[id].text(run[id])))),
      ]);
    }
    function showFoes() {
      open('Still standing', () => run.foes.map((f) => h('div.up-foerow', img(foeArt(f.id)), h('div', h('b', f.name), h('p', `${f.hp} of ${f.maxHp} health. Hits for ${E.hitOf(run, f)} next.`), Object.entries(f.traits).map(([t, n]) => h('p.up-trait', h('b', TRAITS[t].name), ` ${TRAITS[t].text(n)}`))))));
    }
    next();
  });
}
