// The title with its three heroes, how to play, the records and the ending. No rules here: every number shown comes from data.js or the run.
import { h, icon, amount, matEl, sheet, play, music, isMuted, setMuted, calm, heroArt, foeArt, bgArt, HERO_LOOKS } from './ui.js';
import { SEASON, BASICS, POWERS, POWER_MAX, SLOTS, SIZES, SYMS, WEAPONS, HEART, HERO, ROLLS, BASIC, FIRST, TRIPLE, STRAIGHT, RUN, PRICE, STEP_NAME, OFFER, MONSTERS, AT_THE_TABLE, whiteSym } from './data.js';
import { VERSION, actName, endOf, facesOf, levelOf } from './engine.js';
import { dieEl, faceStrip } from './dice.js'; import { sending, atOnce, answer } from './send.js';
import * as leaders from './leaders.js';
import { SLOTS_MAX, loadSlots, clearSlot, loadRecords, addRecord, storeHealth, loadPrefs, savePrefs } from './store.js';

// ------------------------------------------------------------------ small pieces
const NAME_MAX = 14; const NAMELESS = 'Knight';
const LOOK_NAME = { 'knight-blue': 'Blue', 'knight-crimson': 'Crimson', 'knight-green': 'Green', knight: 'Gold' };
const GLYPH = {
  cup: 'M6 2h12v2h4v4a5 5 0 0 1-4.600 5A6.500 6.500 0 0 1 13.500 16v2.500H17V22H7v-3.500h3.500V16a6.500 6.500 0 0 1-3.900-3A5 5 0 0 1 2 8V4h4zm0 4H4v2a3 3 0 0 0 2 2.800zm12 0v4.800A3 3 0 0 0 20 8V6z',
  book: 'M2 4.500C5 3 8.500 3 11 4.700V21c-2.500-1.600-6-1.600-9-.3zm20 0C19 3 15.500 3 13 4.700V21c2.500-1.600 6-1.600 9-.3z',
  loud: 'M3 9v6h4l6 5V4L7 9zm12.500-1.500v9a5 5 0 0 0 0-9zm0-4.500v2.200a7 7 0 0 1 0 13.600V21a9.200 9.200 0 0 0 0-18z',
  hush: 'M3 9v6h4l6 5V4L7 9zm18.500.500L20 8l-2 2.300L16 8l-1.500 1.500 2.100 2.500-2.100 2.500L16 16l2-2.300 2 2.300 1.500-1.500-2.100-2.500z',
  plus: 'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z', send: 'M12 1.500 6.500 7l1.800 1.800L10.700 6.400V15h2.600V6.400l2.400 2.400L17.500 7zM4 11v11h16V11h-4v2.500h1.500v6h-11v-6H8V11z', heart: 'M12 22C5 16.500 1.500 12.900 1.500 8.300 1.500 5 4 2.500 7.200 2.500c1.900 0 3.700.9 4.800 2.400 1.100-1.500 2.900-2.400 4.800-2.400C20 2.500 22.500 5 22.500 8.300c0 4.600-3.500 8.200-10.500 13.700z',
};
const glyph = (k) => h('span.gl', { 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24"><path d="${GLYPH[k]}"/></svg>` });
const n0 = (n) => Math.round(n || 0).toLocaleString('en-US'); const nth = (n) => `${n}${(n % 100 > 10 && n % 100 < 14) ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'}`;
const pic = (src, cls, alt = '') => h(`img.${cls}`, { src, alt, draggable: 'false', onerror: (e) => { e.target.style.visibility = 'hidden'; } });
const looks = (look) => (HERO_LOOKS.includes(look) ? look : HERO_LOOKS[0]);
const tidy = (s) => Array.from(String(s || '').replace(/\s+/g, ' ').trim()).slice(0, NAME_MAX).join('') || NAMELESS;
const callHim = (name) => (name === NAMELESS ? 'Your Knight' : name);
// "the Hill Ogre", "The Wrath-Oak", "Big Muriel": names that are already a person's take no "the"
const theFoe = (name, start = false) => (/^The /.test(name) ? (start ? name : `the ${name.slice(4)}`) : /^(Sir|Big|Little) |,/.test(name) ? name : `${start ? 'The' : 'the'} ${name}`);
const when = (at) => { if (!at) return ''; const d = new Date(at); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) }); };
const tap = (fn, sound = 'click') => (e) => { play(sound); fn(e); };
const fit = (name) => ({ '--len': Math.max(8, Array.from(name).length) });

// The nine places with the dice that stood in them. A die from older rules that no longer exists is simply left out.
function board(dice, px) { return h('div.hm-board', { style: { '--px': `${px}px` } }, SLOTS.map((k) => { let el = null; try { if (dice?.[k]) el = dieEl(dice[k], null, { px, slot: k }); } catch { /* an old die */ } return h('div', { class: `cell${el ? '' : ' none'}` }, el); })); }
const fact = (n, label, cls = '') => h('div', { class: `fact ${cls}` }, h('b', n), h('span', label));

// A whole-screen page over the title: a heading, a close button and whatever goes under them.
function page(root, title, cls, make, onclose) {
  const close = () => { if (!el.isConnected) return; el.remove(); onclose?.(); };
  const el = h('section', { class: `hm-page ${cls}`, role: 'dialog', 'aria-label': title }, h('header', h('h2', title), h('button.hm-x', { 'aria-label': 'Close', onclick: tap(close, 'uiClose') }, icon('close')))); el.append(...[make(close)].flat());
  root.append(el); return close;
}

// ------------------------------------------------------------------ sharing
const pageUrl = () => (location.hostname === 'davepartin.github.io' ? new URL('../../', import.meta.url).href : location.origin + location.pathname); // always the short address
const shareText = (r) => r.won ? `${r.name === NAMELESS ? 'My Knight' : r.name} beat the Ember Queen in QuestDice Survivor and ${r.home == null ? `made ${n0(r.made)}` : `brought home ${n0(r.made)}`} gold! Can you bring home more?` : `${r.name === NAMELESS ? 'My Knight' : r.name} reached ${actWord(r)} in QuestDice Survivor${r.home == null ? ` and made ${n0(r.made)} gold` : ''}.${r.killer ? ` Felled by ${theFoe(r.killer)}.` : ''}`;
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* the older way */ }
  const t = h('textarea', { class: 'hm-copy', readonly: true }); t.value = text; document.body.append(t); t.select(); t.setSelectionRange(0, text.length); let ok = false; try { ok = document.execCommand('copy'); } catch { /* not allowed */ } t.remove(); return ok;
}
function shareBtn(r) {
  const label = h('span', 'Share'); let back;
  return h('button.btn', { onclick: async () => {
    play('click'); const text = `${shareText(r)}\n${pageUrl()}`; let said = '';
    if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
    said = (await copy(text)) ? 'Copied' : 'Could not copy'; label.textContent = said; clearTimeout(back); back = setTimeout(() => { label.textContent = 'Share'; }, 2200);
  } }, glyph('send'), label);
}

// ------------------------------------------------------------------ the test version: what is kept, and three small questions when a run ends (js/send.js sends it)
const openTest = (root) => sheet(root, (shut) => h('div.hm-ask.hm-told', h('h2', 'You are a playtester'),
  h('p', 'Thank you! Dave is still shaping this game, and seeing real runs is how it gets better.'),
  h('p', 'The game saves the name you type, your kind of phone, the choices you make, and what you say when a run ends. Only Dave and the AI helping him build the game see it. Any name will do, and Dave can take your runs out if you ask.'),
  h('p', 'In a ranked quest, everyone who plays can see the name you typed, your best round and the gold you brought home. A practice quest stays off the leaderboard.'),
  h('button.btn.main', { onclick: tap(shut, 'uiClose') }, 'Got it')));
function askHow(root) {
  const say = { again: '', best: '', stuck: '' }; let told = ''; const tell = () => { const now = JSON.stringify(say); if (now === told || now === '{"again":"","best":"","stuck":""}') return; told = now; answer({ ...say }); };
  const again = h('div.hm-again', { role: 'radiogroup', 'aria-label': 'Would you play again?' }, ['Yes', 'Maybe', 'No'].map((w) => h('button.btn', { type: 'button', role: 'radio', 'aria-checked': 'false', onclick: tap(() => { say.again = w; for (const b of again.children) b.setAttribute('aria-checked', String(b.textContent === w)); tell(); }, 'select') }, w)));
  const box = (k, ask) => { const t = h('textarea', { maxlength: 500, rows: 2, 'aria-label': ask, oninput: () => { say[k] = t.value.trim(); }, onblur: tell }); return h('label', h('span', ask), t); };
  let quiet; const close = sheet(root, (shut) => h('form.hm-tell', { onsubmit: (e) => { e.preventDefault(); play('uiClose'); shut(); } }, h('h2', 'How was that run?'), h('div.q', h('span', 'Would you play again?'), again), box('best', 'What was the best moment?'), box('stuck', 'Were you ever confused or bored?'),
    h('div.pair', h('button.btn', { type: 'button', onclick: tap(shut, 'uiClose') }, 'Skip'), h('button.btn.main', 'Send to Dave'))), { onclose: () => { quiet(); tell(); scrollTo(0, 0); } });
  quiet = typing(root.lastElementChild); return close;
}
// The keyboard takes half the screen: what is being written moves to the top half and stays in sight
function typing(back) {
  const vv = globalThis.visualViewport; const room = () => { if (back.isConnected) back.style.setProperty('--room', `${Math.round(vv?.height || innerHeight)}px`); }; vv?.addEventListener('resize', room); room(); const writes = (x) => /^(TEXTAREA|INPUT)$/.test(x?.tagName);
  back.addEventListener('focusin', (e) => { if (!writes(e.target)) return; back.classList.add('typing'); setTimeout(() => e.target.closest('label').scrollIntoView({ block: 'nearest' }), 350); });
  back.addEventListener('focusout', () => setTimeout(() => { if (!back.contains(document.activeElement) || !writes(document.activeElement)) { back.classList.remove('typing'); scrollTo(0, 0); } }, 120));
  return () => vv?.removeEventListener('resize', room);
}

// ------------------------------------------------------------------ the dice grid: the nine places you throw your dice onto, in the same pictures and words as the playmat in the fight (Dave: clear and simple, what are they rolling?)
// Once, before the first fight on a phone, and the first page of How to play.
function meet(look) {
  const has = ['N', 'W', 'C', 'E', 'S'];
  return [h('p.hm-lead', h('img', { src: heroArt(looks(look)), alt: '' }), h('span', h('em', 'The dice grid'), ' is your Knight, head to feet.')),
    h('div.hm-grid', SLOTS.map((k) => h('div', { class: `cell p-${k}` }, matEl(k, has.includes(k) ? demo(SIZES[0]) : null)))),
    h('ul.hm-parts', [['Head and feet', 'pay what you roll.'], ['Hands', 'pay, and hit.'], ['Heart', 'boosts dice that match.'], ['Weapons and talents', 'come as you win.']].map(([b, t]) => h('li', h('b', b), ` ${t}`)))];
}

// ------------------------------------------------------------------ the title
export function mountHome(root, ctx) {
  const el = h('div.screen.hm'); root.append(el);
  const firstTap = () => { if (!isMuted() && !music.playing) music.start('title'); };
  el.addEventListener('click', firstTap, { capture: true, once: true }); if (music.playing) music.setMood('title');
  draw(); return { destroy() { el.remove(); } };

  function draw() {
    const slots = loadSlots(); const live = slots.filter(Boolean).length; const health = storeHealth();
    el.className = `screen hm live${live}`;
    el.replaceChildren(...[
      scenery(),
      h('h1.hm-title', { 'aria-label': 'QuestDice Survivor' }, h('span.a', 'QuestDice'), h('span.b', 'Survivor')),
      health !== 'ok' && h('p.hm-warn', { role: 'status' }, h('b', 'This phone is not saving'), health === 'full' ? 'It is out of room. Keep this page open.' : 'Turn off Private Browsing, or keep this page open.'),
      h('div.hm-duel', { 'aria-hidden': 'true' }, pic(foeArt(RUN.boss), 'queen'), pic(heroArt(looks(slots.find(Boolean)?.look || loadPrefs().look)), 'you')),
      h('div.hm-call', h('p', `${SEASON.id === 'pre' ? 'The ' : ''}${SEASON.name} has begun`), h('h2', 'Bring the gold home'), h('p.how', 'Beat the Ember Queen. Most gold wins.')), // Dave: new and clean, one thing to read and one thing to do
      h('main.hm-heroes', live ? [slots.map((r, i) => r && heroRow(r, i)), live < SLOTS_MAX && h('div.hm-open', slots.map((r, i) => !r && emptyPlace(i)))]
        : [h('button.btn.main.hm-first', { onclick: tap(() => openNew(0), 'uiOpen') }, 'Play')]),
      h('nav.hm-nav', h('button', { onclick: tap(() => { const free = slots.findIndex((x) => !x); openRecords(el, false, null, free >= 0 && (() => nameHim(free, true))); }, 'uiOpen') }, glyph('cup'), sending ? 'Leaderboard' : 'Records'), h('button', { onclick: tap(() => openHow(el), 'uiOpen') }, glyph('book'), 'How to play'), soundBtn()),
      sending && h('button.hm-test', { onclick: tap(() => openTest(el), 'uiOpen') }, h('u', 'Dave can see how your runs go')),
    ].filter(Boolean));
  }
  function soundBtn() {
    const b = h('button', { onclick: () => { setMuted(!isMuted()); if (!isMuted()) { play('click'); music.start('title'); } paint(); } });
    const paint = () => { b.replaceChildren(glyph(isMuted() ? 'hush' : 'loud')); b.setAttribute('aria-label', isMuted() ? 'Sound off' : 'Sound on'); b.setAttribute('aria-pressed', String(!isMuted())); }; paint(); return b;
  }
  function heroRow(r, i) {
    const old = r.v !== VERSION; const name = tidy(r.name); const hurt = !old && r.hp / r.maxHp <= 0.35;
    const ask = (e) => { e.stopPropagation(); askRetire(r, i, name, old); }; const main = old ? tap(ask, 'uiOpen') : tap(() => { if (!ctx.resume(i)) draw(); }, 'lockIn');
    return h('article', { class: `hm-hero${old ? ' old' : ''}`, onclick: main }, // the whole card is the button
      h('div.figure', pic(heroArt(looks(r.look)), 'stand')),
      h('div.who', h('h3', { style: fit(name) }, name), h('strong', `Round ${r.round}`),
        old ? h('small', 'From older rules') : h('div', { class: `hp${hurt ? ' low' : ''}`, 'aria-label': `Health ${r.hp} of ${r.maxHp}` }, h('i', { style: { width: `${Math.max(3, Math.min(100, (r.hp / r.maxHp) * 100))}%` } }), h('b', glyph('heart'), `${r.hp} / ${r.maxHp}`)),
        !old && h('small', `${actName(r.round)}, ${n0(r.gold)} gold`)),
      h('button.retire', { 'aria-label': `Retire ${name}`, onclick: tap(ask, 'uiOpen') }, icon('close')),
      old ? h('button.btn.go', 'Retire') : h('button.btn.main.go', { 'aria-label': `Continue ${name}` }, 'Continue'));
  }
  function emptyPlace(i) { return h('button.hm-new', { onclick: tap(() => openNew(i), 'uiOpen') }, pic(heroArt(HERO_LOOKS[i % HERO_LOOKS.length]), 'stand'), h('span', glyph('plus'), 'New Knight')); }

  // Retiring asks once. How far they got still counts.
  function askRetire(r, i, name, old) {
    const counts = r.round > 1 || r.stats?.kills > 0;
    const close = sheet(el, (shut) => h('div.hm-ask', pic(heroArt(looks(r.look)), 'stand'), h('h2', `Retire ${name}?`),
      h('p', old ? 'The rules have changed. ' : '', counts ? `Round ${r.round} goes into your records.` : old ? '' : 'This hero is gone for good.'),
      h('div.pair', h('button.btn', { onclick: tap(shut, 'uiClose') }, old ? 'Not yet' : 'Keep fighting'), h('button.btn.danger', { onclick: tap(() => { if (counts) { let end; try { end = { ...endOf(r), season: r.log?.season || 'pre', ranked: r.log?.ranked ?? null }; } catch { end = { id: r.id, name, look: r.look, round: r.round, score: 0, made: 0, home: 0, lost: r.gold }; } addRecord({ ...end, name, retired: true, killer: null, killerId: null }); } if (!old) atOnce(r, { end: 'retired' }); clearSlot(i); shut(); draw(); }, 'deathEmber') }, 'Retire'))));
    return close;
  }

  // A new Knight: a name, a look, and into the fight. While typing, the name moves up out of the keyboard's way.
  function openNew(slot) { if (sending) askKind(el, (ranked) => nameHim(slot, ranked)); else nameHim(slot, null); }
  function nameHim(slot, ranked) {
    const called = (s) => (tidy(s) === NAMELESS ? '' : tidy(s));
    const prefs = loadPrefs(); let look = looks(prefs.look); let going = false;
    const figure = pic(heroArt(look), 'stand'); const name = h('input', { type: 'text', maxlength: NAME_MAX, value: called(prefs.name), placeholder: 'Type your name', 'aria-label': 'Your name', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done' });
    name.addEventListener('focus', () => { name.closest('.hm-page').classList.add('typing'); const was = name.value; name.select(); setTimeout(() => { try { if (name.value === was) name.setSelectionRange(0, 99); } catch { /* fine */ } }, 30); }); name.addEventListener('blur', () => { name.value = called(name.value); scrollTo(0, 0); setTimeout(() => name.closest('.hm-page')?.classList.remove('typing'), 200); }); name.addEventListener('keydown', (e) => { if (e.key === 'Enter') name.blur(); });
    const row = h('div.looks', { role: 'radiogroup', 'aria-label': 'Look' }, HERO_LOOKS.map((k) => h('button', { role: 'radio', 'aria-label': LOOK_NAME[k] || k, 'data-look': k, onclick: tap(() => { look = k; figure.src = heroArt(k); figure.classList.remove('hop'); void figure.offsetWidth; figure.classList.add('hop'); mark(); }, 'select') }, pic(heroArt(k), 'stand'))));
    const mark = () => { for (const b of row.children) b.setAttribute('aria-checked', String(b.dataset.look === look)); }; mark();
    const fight = () => { if (going) return; going = true; const who = { name: tidy(name.value), look }; savePrefs({ ...who, met: true, ...(ranked ? { board: who.name } : {}) }); ctx.start(slot, who, ranked); }; const met = !!loadPrefs().met;
    const begin = () => { if (met) fight(); else page(el, 'The Dice Grid', 'hm-meet', () => [...meet(look), h('button.btn.main.big', { onclick: () => { play('lockIn'); fight(); } }, 'Into the fight')]); };
    page(el, ranked == null ? 'New Knight' : ranked ? 'Ranked quest' : 'Practice quest', 'hm-make', () => [h('div.stage', h('div.light'), figure), h('label.plaque', name, ranked && h('span', 'This name goes on the leaderboard')), row,
      h('button.btn.main.big', { onclick: () => { if (ranked && !called(name.value)) { play('error'); name.focus(); return; } play(met ? 'lockIn' : 'uiOpen'); begin(); } }, met ? 'Into the fight' : 'Next')]);
  }
}

// Before the first roll (Dave: "I should be asked that before I ever start playing"). Only the best ranked quest counts, so a bad one never hurts.
function askKind(root, then) {
  const kind = (ranked, name, say) => h(`button.btn.hm-kind${ranked ? '.main' : ''}`, { onclick: () => { play('select'); shut(); then(ranked); } }, h('b', name), h('small', say));
  const shut = sheet(root, () => h('div.hm-ask', h('h2', 'Ranked or practice?'), kind(true, 'Ranked quest', 'Your name and best run go on the leaderboard.'), kind(false, 'Practice quest', 'Just for fun. Stays off the leaderboard.')));
}

// Her throne on the town's gold: the picture, the fire's own light, and a few sparks going up.
function scenery() {
  const sparks = calm() ? null : h('div.sparks', Array.from({ length: 12 }, (_, i) => h('i', { style: { '--x': `${Math.round((Math.random() - 0.5) * 90)}px`, '--d': `${(i * 0.45 + Math.random() * 0.4).toFixed(2)}s`, '--t': `${(3.6 + Math.random() * 2.6).toFixed(2)}s`, '--s': `${(2 + Math.random() * 2.5).toFixed(1)}px` } })));
  return h('div.hm-camp', { 'aria-hidden': 'true' }, pic(bgArt('the-ember-throne'), 'sky'), h('div.fire'), sparks);
}

// ------------------------------------------------------------------ how to play
const demo = (size, weapon, metal = BASIC) => ({ size, ...(weapon ? { weapon, metal } : {}) });
let U = 1; const px = (n) => Math.round(n * U); // tall phones get bigger dice
const sum = (weapon, v, hand) => h('div.sum', weapon ? [dieEl(demo(SIZES[WEAPONS[weapon].big || 0], weapon), v, { px: px(58), slot: 'NW' }), h('b', '+')] : null, dieEl(demo(SIZES[0]), hand, { px: px(58), slot: 'W' }), h('b', '='), amount(weapon ? WEAPONS[weapon].job : 'atk', (weapon ? v : 0) + hand), amount(whiteSym(hand), hand));
const three = (n, cls) => h('div', { class: `three ${cls}` }, ['W', 'N', 'E'].map((slot) => dieEl(demo(SIZES[1]), n, { px: px(37), slot })));
const SYM_LINE = { atk: 'Hurts your target', block: 'Stops their hits', pierce: 'Goes through Shields', magic: 'Pays for powers', heal: 'Gives back health', gold: 'Buys upgrades. Keep some: it is your score', splash: 'Hurts all the others' };
const HOW = [
  () => ['The Dice Grid', ...meet(loadPrefs().look)],
  () => ['How you win', h('div.pack.queen', pic(foeArt(RUN.boss), 'stand')), h('p.big', h('em', 'Win back the town’s gold'), ' from the Ember Queen!'), h('p.big', 'Spend it wisely to upgrade your hero. You’re competing to ', h('em', 'bring the most home.')), h('p.fine', `She comes in round ${RUN.finish}. Fall, and you lose it all.`)],
  () => ['Your turn', h('ol.steps', h('li', h('b', 'Roll'), 'all your dice'), h('li', h('b', 'Reroll'), `up to ${ROLLS.most} dice, ${ROLLS.free === 2 ? 'twice' : `${ROLLS.free} times`}`), h('li', h('b', 'Strike'), 'then they hit back')),
    h('div.sums', sum(null, 0, 3), sum(FIRST[0], 4, 3), sum(FIRST[1], 3, 2)), h('p.big', 'A weapon and its hand ', h('em', 'add up.'))],
  () => ['White dice', h('p.big', 'Each pays ', h('em', 'the number it shows.')), faceStrip(demo(SIZES[2]), { slot: 'N' }),
    h('div.reads', [[['N', 3], 'All four', ['This pays ', amount('magic', 3), '.']], [['W', 2], 'Hands hit too', ['Add to a weapon, or punch.']],
      [['C', 3], 'The heart boosts', ['Dice that match get ', amount('magic', `+${HEART[1].white}`), ' each.']], [['N', 3, 'magic'], 'A boosted die', [h('b.in.s-block', '5'), ` boosts blue sides, `, h('b.in.s-atk', '6'), ` boosts red: +${HEART[1].colour}.`]]].map(([[slot, v, lit], name, text]) => h('div', dieEl(demo(SIZES[slot === 'C' ? 1 : 0]), v, { px: px(44), slot, lit }), h('p', h('b', name), text))))],
  () => ['Weapons', h('p.big', h('em', 'Red hits.'), ' ', h('em', 'Blue blocks.'), ' The hand below joins in.'), FIRST.map((id) => h('div.temper', h('h4', WEAPONS[id].name, h('span', WEAPONS[id].job === 'atk' ? 'More red, to hit' : 'More blue, to block')), faceStrip(demo(SIZES[2], id)))),
    h('div.reads.tight', [[[demo(SIZES[1], FIRST[0]), 5], 'Rolled blue', 'So you and that hand both block.'], [[{ size: SIZES[0], talent: 'magic' }, 3], 'Talents', 'Two more, in the bottom corners.'], [[demo(SIZES[0], 'staff', 0), 4], 'Bonus icons', `They turn up from round ${RUN.specialAt}.`]].map(([[die, v], name, text]) => h('div', dieEl(die, v, { px: px(44), slot: 'NW' }), h('p', h('b', name), text))))],
  () => ['Seven symbols', h('ul.syms', Object.keys(SYMS).map((k) => h('li', icon(k), h('b', { class: `s-${k}` }, SYMS[k].name), SYM_LINE[k])))],
  () => ['Magic', h('p.big', 'Magic pays for powers. You get ', h('em', `${HERO.spring} every turn`), ', and more from dice.'), h('div.reads', [[h('span.hm-base.strike', `+${POWERS.strike.pay[0].atk}`, icon('atk')), POWERS.strike.name, 'Once a turn.', POWERS.strike.cost[0]], [h('span.hm-base.mend', `+${BASICS.mend.heal}`, icon('heal')), BASICS.mend.name, 'As often as you can pay.', BASICS.mend.cost], [h('span.hm-base.heart', icon('heart'), '±1'), BASICS.heart.name, 'One up or one down.', BASICS.heart.cost]].map(([pic, name, text, cost]) => h('div', pic, h('p', h('b', name, ' ', amount('magic', cost)), text)))), h('p.big', 'You can hold ', h('em', `${['', 'one', 'two', 'three', 'four'][POWER_MAX]} powers.`))],
  () => { const steps = Object.keys(STRAIGHT).map(Number); const n = steps[0];
    return ['Combos', h('div.combo', h('div.pair', h('div', three(4, 'across'), h('p', 'Three across'), h('strong', '+', amount('atk', TRIPLE))), h('div', three(4, 'down'), h('p', 'Three down'), h('strong', '+', amount('block', TRIPLE))))),
      h('div.row5', Array.from({ length: n }, (_, i) => dieEl(demo(SIZES[1]), i + 1, { px: px(46), slot: 'C' }))), h('p.big', h('em', 'A straight:'), ' numbers in a row, anywhere.'), h('div.ladder', steps.map((k) => h('div', h('span', String(k)), h('b', `+${STRAIGHT[k]}`)))), h('p.big', h('em', 'Extra damage'), ' hits the next monster.')]; },
  () => ['They keep coming', h('div.pack', ['goblin', 'wolf', 'ogre'].filter((k) => MONSTERS[k]).map((k) => pic(foeArt(k), 'stand'))), h('p.big', 'A new monster ', h('em', RUN.clock === 1 ? 'every turn' : `every ${RUN.clock} turns`), '.'),
    h('p.big', 'Clear the table: ', h('em', `+${RUN.clearGold} gold.`)), h('p.big', 'Beat two in one turn: ', h('em', 'full magic.')), h('p.big', `Let ${RUN.cap} pile up: `, h('em', 'they unite and hit harder each turn.'))],
  () => ['Who to hit first', h('p.big', h('em', 'Finish one if you can.'), ' Then it cannot hit you.'), h('div.reads', [['wolf', 'Others hit harder.', 'Beat it first.'], ['gargoyle', 'Rock, then it cracks.', 'Strike then: double.'], ['moonjelly', 'Heals the others.', 'Beat it, or nobody falls.']].map(([id, text, aim]) => h('div', h('img.foe', { src: foeArt(id), alt: '' }), h('p', h('b', MONSTERS[id].name.split(',')[0]), `${text} `, h('b.in', aim))))), h('p.big', h('em', 'Hold a monster'), ' to read its card.')],
  () => ['Grow', h('p.big', 'Beat a monster, ', h('em', 'keep a card.')), h('p.big', 'Gold makes it ', h('em', 'bigger.')),
    h('div.sizes', STEP_NAME.map((name, i) => h('div', dieEl(demo(SIZES[i + 1]), null, { px: px(48 + i * 9), slot: 'W' }), h('b', name), h('small', 'upgrade'), PRICE[i] ? amount('gold', PRICE[i]) : h('span.amt.free', 'Free'))))],
];
function openHow(root, then) {
  savePrefs({ seen: true }); let at = 0; U = Math.max(1, Math.min(1.3, root.clientHeight / 680));
  page(root, 'How to play', 'hm-how', (close) => {
    const panels = HOW.map((make) => { const [title, ...body] = make(); return h('article', h('div.panel', h('h3', title), body)); }); const track = h('div.track', { style: { '--u': U } }, panels);
    const dots = h('div.dots', { 'aria-hidden': 'true' }, HOW.map(() => h('i'))); const next = h('button.btn.main.big', { onclick: () => { play('click'); if (at >= HOW.length - 1) close(); else go(at + 1); } });
    const go = (i) => track.scrollTo({ left: i * track.clientWidth, behavior: calm() ? 'auto' : 'smooth' });
    const mark = () => { at = Math.max(0, Math.min(HOW.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1)))); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === at)); next.textContent = at < HOW.length - 1 ? 'Next' : then ? 'Into the fight' : 'Got it'; };
    track.addEventListener('scroll', mark, { passive: true }); mark(); return [track, h('footer', dots, next)];
  }, then);
}

// ------------------------------------------------------------------ the leaderboard, and this phone's own runs beside it
const actWord = (r) => (r.round >= RUN.finish ? 'the Ember Queen' : `${actName(r.round)}, round ${r.round},`);
const fate = (r) => (r.won ? 'Beat the Ember Queen' : r.killer ? `Fell to ${theFoe(r.killer)}` : r.retired ? 'Retired, still standing' : '');
function openRecords(root, own = false, then, go) { // own: open on this phone's runs. go: begins a new quest
  if (!sending) { page(root, 'Records', 'hm-records', myRuns, then); return; } // a copy on someone's computer has no leaderboard
  const body = h('div.hm-side', { role: 'tabpanel' }); const tabs = h('div.hm-tabs', { role: 'tablist' }, ['Everyone', 'My runs'].map((t, i) => h('button', { role: 'tab', onclick: tap(() => pick(i)) }, t)));
  const pick = (i) => { [...tabs.children].forEach((b, k) => b.setAttribute('aria-selected', String(k === i))); if (i) body.replaceChildren(...myRuns()); else everyone(body, root, go && (() => { close(); go(); })); };
  const close = page(root, 'Leaderboard', 'hm-records', () => [tabs, body], then); pick(own ? 1 : 0);
}
// Whoever brought gold home stands first, most gold at the top; then everyone still trying, farthest round at the top.
async function everyone(body, root, go) {
  const put = (...x) => body.replaceChildren(...x.flat().filter(Boolean)); const mark = h('div.none', h('p', 'Looking…')); put(mark); let t;
  try { t = await leaders.table(); } catch (e) { if (mark.isConnected) put(h('div.none', pic(foeArt(RUN.boss), 'stand'), h('h3', e.status === 403 ? 'Opening soon' : 'No signal'), h('p', e.status === 403 ? 'The leaderboard is almost ready.' : 'The leaderboard could not be reached.'), h('button.btn', { onclick: tap(() => everyone(body, root, go)) }, 'Try again'))); return; }
  if (!mark.isConnected) return; // he has gone on to his own runs
  const row = (x) => { const name = leaders.nameOf(x.name) || NAMELESS; return h('li', { class: `${x.won && x.place <= 3 ? `top t${x.place}` : ''}${x.me ? ' me' : ''}` }, h('div.line', h('span.rank', String(x.place)), pic(heroArt(looks(x.look)), 'face'), h('span.who', h('b', { style: fit(name), dir: 'auto' }, name), x.me && h('small', 'You')), h('span.far', x.won ? h('b', n0(x.gold), icon('gold')) : h('b', `Round ${x.round}`)))); };
  const home = t.all.filter((x) => x.won); const road = t.all.filter((x) => !x.won); const best = leaders.myBest(); const name = leaders.joined() && (t.me?.name || leaders.joined()); const again = () => everyone(body, root, go);
  const list = h('ol.list', h('li.before.season', h('b', SEASON.name), SEASON.id === 'pre' ? 'Your best run counts. It starts fresh for Season 1.' : 'Your best run counts.'), home.length > 0 && [h('li.before', h('b', 'Home with the gold')), home.map(row)], road.length > 0 && [h('li.before', h('b', 'Still on the road')), road.map(row)], !t.all.length && h('li.before.empty', 'No one is on it yet. Be the first!'));
  const say = !best ? 'Your first ranked quest goes up by itself.' : t.state === 'off' ? 'Your line was taken down. Ask Dave about it.' : !t.me ? 'Your best run goes up as soon as it can be sent.' : null;
  put(list, name ? h('p.kept', say && [say, h('br')], 'You are ', h('b', name), ' here. ', h('button.hm-link', { onclick: tap(() => openJoin(root, again), 'uiOpen') }, 'Change')) : best ? h('div.hm-join', h('button.btn.main', { onclick: tap(() => openJoin(root, again), 'uiOpen') }, `Put my ${best.won ? `${n0(best.home)} gold` : `round ${best.round}`} on it`)) : go && h('div.hm-join', h('button.btn.main', { onclick: tap(go, 'uiOpen') }, 'Play a ranked quest')));
  list.querySelector('.me')?.scrollIntoView({ block: 'nearest' });
}
// For a run from before there was a choice, or one played without a name: the name, and a plain word about who sees it. The same sheet changes the name, or leaves.
function openJoin(root, then) {
  const was = leaders.joined(); const prefs = loadPrefs(); const mine = leaders.nameOf(prefs.name); let quiet; let busy = false;
  const name = h('input', { type: 'text', maxlength: leaders.NAME_MOST, value: was || (mine === NAMELESS ? '' : mine), placeholder: 'Your name', 'aria-label': 'Your name on the leaderboard', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done' }); const note = h('p.note', { role: 'status' });
  const close = sheet(root, (shut) => h('form.hm-tell.hm-name', { onsubmit: async (e) => { e.preventDefault(); if (busy) return; if (!leaders.nameOf(name.value)) { play('error'); note.textContent = 'Type a name first.'; name.focus(); return; } busy = true; play('lockIn'); name.blur(); note.textContent = 'One moment…'; await leaders.join(name.value); shut(); then?.(); } },
    h('h2', was ? 'Your board name' : 'The leaderboard'), h('label', h('span', 'What should we call you?'), name), h('p', 'Everyone who plays can see this name, your best round and your gold. Nothing else. A nickname is fine.'), note,
    h('div.pair', was ? h('button.btn', { type: 'button', onclick: async () => { if (busy) return; busy = true; play('click'); note.textContent = 'One moment…'; try { await leaders.leave(); shut(); then?.(); } catch { busy = false; note.textContent = 'That did not go through. Try again with a signal.'; } } }, 'Leave') : h('button.btn', { type: 'button', onclick: tap(shut, 'uiClose') }, 'Not now'), h('button.btn.main', was ? 'Save' : 'Add me'))), { onclose: () => { quiet(); scrollTo(0, 0); } });
  quiet = typing(root.lastElementChild); return close;
}
function myRuns() {
  const all = loadRecords(); const now = all.filter((r) => r.home != null).length;
  return [all.length ? h('ol.list', all.map((r, n) => { const i = r.home == null ? n - now : n;
    const more = h('div.more'); const name = tidy(r.name);
    const head = h('button', { 'aria-expanded': 'false', onclick: () => { const open = head.getAttribute('aria-expanded') !== 'true'; play('click'); head.setAttribute('aria-expanded', String(open)); more.replaceChildren(...(open ? [h('div.last', board(r.dice, 44), h('div.facts', fact(n0(r.kills), 'Kills'), fact(n0(r.stats?.best), 'Best blow'), fact(n0(r.turns), 'Turns'), fact(n0(r.stats?.upgrades), 'Upgrades'))), shareBtn({ ...r, name })] : [])); if (open) li.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); } },
      h('span.rank', String(i + 1)), h('span.who', h('b', { style: fit(name) }, name), h('small', fate(r)), h('small.date', `${when(r.at)}${r.ranked === false ? ', practice' : ''}`)), h('span.far', h('b', r.won ? 'Won!' : `Round ${r.round}`), h('small', r.won || r.home == null ? `${r.won ? '' : `${actName(r.round)}, `}${n0(r.made)} gold` : actName(r.round))));
    const li = h('li', { class: i < 3 ? `top t${i + 1}` : '' }, head, more); return r.home == null && !i ? [h('li.before', h('b', 'Older runs'), 'Scored by all the gold you gathered'), li] : li;
  })) : h('div.none', pic(heroArt(looks(loadPrefs().look)), 'stand'), h('h3', 'No records yet'), h('p', 'Your first Knight sets the mark to beat.')), h('p.kept', 'Kept on this phone only.')];
}

// ------------------------------------------------------------------ the homecoming
// The Queen's embers are out, and everyone she sent is free. The town lays one long table, and the creatures you met this run sit down at it with you.
const HOMES = '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice"><g fill="#2b2338" stroke="#4a3b52" stroke-width="1.500"><path d="M-4 150V88l34-30 34 30v62zM58 150V74l26-34 26 34v76zM106 150V96l30-24 30 24v54zM232 150V92l32-26 32 26v58zM290 150V70l28-36 28 36v80zM340 150V90l34-28 34 28v60z"/><path d="M44 62h9v20h-9zM326 40h9v24h-9z"/></g><g fill="#ffc861"><path d="M16 100h11v14H16zM36 100h11v14H36zM76 82h15v18H76zM76 114h15v16H76zM120 106h11v13h-11zM140 106h11v13h-11zM248 104h11v14h-11zM268 104h11v14h-11zM310 80h15v18h-15zM310 112h15v16h-15zM358 102h11v14h-11zM378 102h11v14h-11z"/></g></svg>';
const LAMPS = '<svg viewBox="0 26 400 42"><path d="M-4 34Q48 62 100 36T200 34T300 36T404 32" fill="none" stroke="#3b2c22" stroke-width="2.500"/><g class="lamps">' + [[22, 46], [58, 48], [96, 38], [128, 40], [164, 44], [200, 34], [236, 26], [270, 28], [304, 37], [338, 46], [376, 44]].map(([x, y], i) => `<circle cx="${x}" cy="${y + 6}" r="6.500" fill="${['#ffd35c', '#ff8b4d', '#8fd3ff', '#b7f07a'][i % 4]}"/>`).join('') + '</g></svg>';
const SPREAD = '<svg viewBox="0 0 400 96" preserveAspectRatio="none"><path d="M0 26h400v70H0z" fill="#5a2c14"/><path d="M0 26h400v8H0z" fill="#8a4a22"/><path d="M0 34h400l-14 26-22-18-26 22-28-22-28 24-28-24-28 22-26-20-26 20-28-22-28 24-28-24-28 22-26-22-22 18z" fill="#f3e6cc"/></svg>';
const TREATS = '<svg viewBox="0 0 400 60" preserveAspectRatio="xMidYMax meet"><g stroke="#2a1408" stroke-width="2.200" stroke-linejoin="round"><path d="M22 54c-6-22 48-24 46 0z" fill="#d98b3f"/><path d="M33 43l5 6M44 40l5 7" fill="none"/><path d="M84 28h20v26H84zM104 34c10-2 10 14 0 13" fill="#b9753a"/><path d="M82 30c0-9 24-9 24 0z" fill="#fff6e0"/><path d="M126 54c0-16 34-16 34 0z" fill="#c0392b"/><path d="M143 38l3-7" fill="none"/><path d="M246 54c0-20 40-20 40 0z" fill="#b5612c"/><path d="M284 48l16-8" fill="none" stroke-width="5"/><path d="M308 28h20v26h-20zM328 34c10-2 10 14 0 13" fill="#b9753a"/><path d="M306 30c0-9 24-9 24 0z" fill="#fff6e0"/><path d="M342 54c-4-22 42-22 38 0z" fill="#8e5bbf"/></g><g fill="#ffcf3f" stroke="#7a4a05" stroke-width="1.800"><ellipse cx="176" cy="51" rx="11" ry="5"/><ellipse cx="198" cy="51" rx="11" ry="5"/><ellipse cx="220" cy="51" rx="11" ry="5"/><ellipse cx="186" cy="43" rx="11" ry="5"/><ellipse cx="209" cy="43" rx="11" ry="5"/><ellipse cx="198" cy="35" rx="11" ry="5"/><ellipse cx="198" cy="28" rx="10" ry="4.500"/></g></svg>';
const svg = (cls, code) => { const el = h(`div.${cls}`); el.innerHTML = code; return el; };
const worst = (end) => Object.entries(end.stats?.by || {}).filter(([id]) => id !== RUN.boss && AT_THE_TABLE[id]).sort((a, b) => b[1] - a[1])[0] || null;
function guests(end) { // the one that gave you the most trouble sits next to you, then the biggest and the strangest
  const first = worst(end)?.[0]; const met = [...new Set(end.met || [])].filter((id) => AT_THE_TABLE[id] && id !== first && id !== RUN.first); const fun = ['mungo', 'spider', 'moonjelly', 'gargoyle', 'bonfire', 'wolf', 'foxrogue', 'yeti'];
  met.sort((a, b) => (fun.includes(b) ? 5 : MONSTERS[b].lv) - (fun.includes(a) ? 5 : MONSTERS[a].lv)); return [first, ...met].filter(Boolean).slice(0, 4);
}
function feast(end, look) {
  const [a, b, c, d] = guests(end); const seat = (id, cls = '') => (id ? h(`i.${cls || 'foe'}`, pic(cls === 'folk' ? heroArt(id) : foeArt(id), 'stand')) : null);
  return h('div.ho-feast', { 'aria-hidden': 'true' }, svg('homes', HOMES), svg('string', LAMPS), h('div.row', seat(c), seat('bard', 'folk'), seat(a), h('i.you', pic(heroArt(look), 'stand')), seat(b), seat('dwarf-green', 'folk'), seat(d)), svg('spread', SPREAD), svg('treats', TREATS));
}
// The story you tell at the table, out of what really happened: who gave you the most trouble, and what they are doing now
function tale(end) {
  const w = worst(end); const id = w?.[0] || guests(end)[0]; if (!id) return null; const { name } = MONSTERS[id]; const who = name.includes(',') ? name.split(',')[0] : theFoe(name, true);
  return h('p.ho-tale', w ? [h('span', h('b', who), ' hurt you the most.'), h('span', `Tonight it ${AT_THE_TABLE[id]}`)] : h('span', h('b', who), ` ${AT_THE_TABLE[id]}`));
}
// How far you got: one mark a round, act by act, and the Queen at the end of the road
const road = (round) => h('div.ho-road', { role: 'img', 'aria-label': `Round ${round} of ${RUN.finish}` }, Array.from({ length: RUN.finish - 1 }, (_, i) => h('i', { class: `${i < round ? 'on' : ''}${i + 1 === round ? ' here' : ''}${i && levelOf(i + 1) !== levelOf(i) ? ' act' : ''}` })), h('span', { class: round >= RUN.finish ? 'on' : '' }, pic(foeArt(RUN.boss), '')));

// ------------------------------------------------------------------ the ending
export function mountOver(root, ctx, { slot, end, place, tip }) {
  const all = loadRecords().filter((r) => r.home != null); const best = all[0]; const name = tidy(end.name); const look = looks(end.look); const top = place === 0; let gone = false;
  const rank = top ? 'Your best yet!' : place > 0 && place < 10 ? `Your ${nth(place + 1)} best run` : best ? (best.won ? `Your best: ${n0(best.made)} gold brought home` : `Your best is round ${best.round}`) : '';
  const leave = (fn) => () => { if (gone) return; gone = true; fn(); };
  const go = (who, ranked) => leave(() => { play('lockIn'); if (ranked) savePrefs({ board: who }); ctx.start(slot, { name: who, look }, ranked); })();
  const again = () => { // a ranked quest is followed by another; after anything else, ask
    clearTimeout(ask); if (!sending || end.ranked) { go(name, sending ? true : null); return; }
    askKind(el, (ranked) => { if (!ranked || name !== NAMELESS) go(name, ranked); else openJoin(el, () => go(leaders.joined(), true)); });
  };
  const practice = end.ranked === false; const badge = practice ? h('div.ho-rank.go') : h('button.ho-rank.go', { onclick: tap(() => { clearTimeout(ask); if (leaders.joined()) openRecords(el, false, stand); else openJoin(el, stand); }, 'uiOpen') });
  const say = (text) => badge.replaceChildren(...[rank && h('small', rank), h('b', !practice && glyph('cup'), text)].filter(Boolean));
  const stand = () => { if (practice) { say('Practice quest'); return; } if (!leaders.joined()) { say('Put it on the leaderboard'); return; } say('See the leaderboard'); leaders.table().then((t) => { if (t.me) say(`${nth(t.me.place)} on the leaderboard`); }, () => { /* no signal: it goes up next time */ }); }; stand();
  const el = h('div', { class: `screen ho${top ? ' top' : ''}${end.won ? ' won' : ''}` },
    h('div.ho-sky', { 'aria-hidden': 'true' }, pic(bgArt(end.won ? 'camp' : 'the-glass-fields'), 'sky')),
    h('div.ho-head', h('p', { style: fit(callHim(name) + (!end.won && end.round >= RUN.finish ? '1234' : '')) }, `${callHim(name)} ${end.won ? 'is home' : end.round >= RUN.finish ? 'reached the Queen' : `reached ${actName(end.round)}`}`), h('h1', end.won ? 'Victory!' : `Round ${end.round}`), sending ? badge : rank && h('div.ho-rank', top && glyph('cup'), rank)),
    end.won ? feast(end, look) : h('div.ho-scene', { 'aria-hidden': 'true' }, pic(heroArt(look), 'stand'), end.killerId && pic(foeArt(end.killerId), 'foe')),
    end.won ? [h('div.ho-score', h('b', icon('gold'), n0(end.made)), h('span', top || !best?.won ? 'You brought it home. Can you bring more?' : `You brought it home. The most is ${n0(best.made)}.`)), tale(end)] // a player: "What's the goal with more gold at the end?"
      : [road(end.round), h('p.ho-fell', end.killer ? ['Felled by ', h('b', { style: { '--n': theFoe(end.killer).length } }, theFoe(end.killer))] : 'You gave it everything')], tip && h('p.ho-tip', h('b', 'Next time: '), tip),
    end.won ? h('div.facts.four', fact(n0(end.kills), 'Kills'), fact(n0(end.stats?.best), 'Best blow'), fact(n0(end.turns), 'Turns'), fact(n0(end.stats?.low?.hp ?? end.stats?.upgrades), end.stats?.low ? 'Low health' : 'Upgrades'))
      : h('div.ho-last', board(end.dice, innerHeight < 660 ? 39 : 46), h('div.facts', fact(n0(end.lost), end.killerId === RUN.boss ? 'Gold she kept' : 'Gold lost', 'wide'), fact(n0(end.kills), 'Kills'), fact(n0(end.stats?.best), 'Best blow'), fact(n0(end.turns), 'Turns'), fact(n0(end.stats?.upgrades), 'Upgrades'))),
    h('div.ho-btns', h('button.btn.main.big', { onclick: again }, end.won ? 'Play again' : 'Try again'), h('div', { class: sending ? 'trio' : 'pair' }, shareBtn({ ...end, name }), sending && h('button.btn', { onclick: tap(() => { clearTimeout(ask); askHow(el); }, 'uiOpen') }, 'Tell Dave'), h('button.btn', { onclick: leave(() => { play('click'); ctx.home(); }) }, 'Home'))));
  root.append(el); if (!isMuted()) music.start(end.won ? 'victory' : 'camp'); const cheer = top && setTimeout(() => play('level'), 900);
  const runs = loadPrefs().runs || 1; const ask = sending && (runs === 1 || runs % 3 === 0) ? setTimeout(() => askHow(el), 2600) : 0; // comes up by itself after the first run and every third; the button is always there
  return { destroy() { clearTimeout(cheer); clearTimeout(ask); el.remove(); } };
}
