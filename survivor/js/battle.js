// QuestDice Survivor: the fight. One phone screen: the crowd above, your nine dice below, two big buttons under your thumb.
// The rules live in engine.js. This file only shows them, passes on taps, and plays back what lockIn() says happened.
import { h, icon, amount, matEl, foeArt, heroArt, weaponArt, powerArt, bgArt, sheet, play, music, isMuted, setMuted, calm } from './ui.js';
import * as E from './track.js';
import { BASICS, SLOTS, SLOT_NAME, ROLE, LANES, SYMS, BODY_HOW, TRAITS, MONSTERS, POWERS, WEAPONS, TALENTS, HEART, HEART_SYM, heartAdds, WHITE, whiteSym, strengthOf, TRIPLE, STRAIGHT, RUN, ROLLS } from './data.js';
import * as chime from './chime.js';
import { dieEl, dieName, dieLabel, faceStrip, solidDice, specOf } from './dice.js';
import { openUpgrade } from './upgrade.js';
import { loadPrefs, savePrefs } from './store.js';

// what each trait looks like when there is only room for a mark
const MARK = {
  cup: '<path d="M6 2h12v2h4v4a5 5 0 0 1-4.600 5A6.500 6.500 0 0 1 13.500 16v2.500H17V22H7v-3.500h3.500V16a6.500 6.500 0 0 1-3.900-3A5 5 0 0 1 2 8V4h4zm0 4H4v2a3 3 0 0 0 2 2.800zm12 0v4.800A3 3 0 0 0 20 8V6z"/>',
  thief: '<path d="M8.500 2h7l-2 4.500h-3zM9.500 8h5c3.800 2.300 6.500 5.500 6.500 9 0 3.500-3 5-9 5s-9-1.500-9-5c0-3.500 2.700-6.700 6.500-9z"/>',
  howl: '<path fill-rule="evenodd" d="M3 1.500 8.500 6.500h7L21 1.500l1 10-3.500 4.500-3 5.500L12 23l-3.500-1.500-3-5.500L2 11.500zM6.500 10.500l1 2.700 3.300.6zM17.500 10.500l-1 2.700-3.300.6zM10 18l2 2 2-2z"/>',
  pierce: '<path d="M12 1 7.500 9.500H10V23h4V9.500h2.500z"/>',
  armour: '<path d="M12 1.500 3 5v6.500c0 5.300 3.800 9.300 9 11 5.200-1.700 9-5.700 9-11V5z"/>',
  rage: '<path d="M13 1c1 4.500 6.500 6.800 6.500 13.200a7.500 7.500 0 0 1-15 0c0-3.200 1.600-5.400 3.300-6.900 0 2 .8 3.400 2.200 3.700C9.300 7.500 10.300 3.800 13 1z"/>',
  drain: '<path d="M9 1c.7 5 3 7.300 8 8-5 .7-7.300 3-8 8-.7-5-3-7.300-8-8 5-.7 7.300-3 8-8z"/><path d="M16.500 12.500h3.600v5H23L18.300 23l-4.700-5.500h2.900z"/>',
  snuff: '<path d="M12 1.500c.8 4 5.800 6.200 5.800 12.200a5.800 5.800 0 0 1-11.600 0c0-3 1.400-4.800 2.700-6 .1 1.700.6 2.800 1.500 3.100C9.800 7.300 10.500 4 12 1.500z" opacity=".55"/><path class="ln" d="M3 21.500 21 4"/>',
  web: '<path class="ln" d="M12 1.500v21M1.500 12h21M4.500 4.500l15 15M19.500 4.500l-15 15M12 6q-2 3-6 6 4 3 6 6 2-3 6-6-4-3-6-6z"/>',
  regrow: '<path d="M10.700 22.500v-7C5 15.500 2 11.500 2 5.500c5.300 0 8.700 2 9.900 6C12.800 6 16 2.500 22 2.500c0 7.500-3 11.600-8.700 12v8z"/>',
  fade: '<path fill-rule="evenodd" d="M12 1.500A8.500 8.500 0 0 0 3.500 10v12.500l3-2 2.700 2 2.800-2 2.800 2 2.700-2 3 2V10A8.500 8.500 0 0 0 12 1.500zM9 9a1.700 1.700 0 1 1 0 3.400A1.700 1.700 0 0 1 9 9zm6 0a1.700 1.700 0 1 1 0 3.400A1.700 1.700 0 0 1 15 9z"/>',
  slam: '<path d="M3 2.500h15l3 2.500v4l-3 1H3zM9 11.500h4.500V23H9z"/>',
  call: '<path d="M1.500 13.500C8.500 13.500 14 11 17.500 4L23 15c-5.500-.8-9.500.2-13 4.500l-3-1.500 1.200-2.500H2z"/>',
  bounty: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3.200 2 4.400 4.800.5-3.600 3.200 1 4.700L12 15.600 7.800 18l1-4.700-3.600-3.200 4.800-.5z"/>',
  thorns: '<path d="M1.500 21 5 6l3.500 7.500L12 1.500l3.500 12L19 6l3.500 15z"/>',
  taunt: '<path fill-rule="evenodd" d="M12 1.500 3 5v6.500c0 5.300 3.800 9.300 9 11 5.200-1.700 9-5.700 9-11V5zM10.500 6h3v7h-3zm0 8.700h3v3h-3z"/>',
  stone: '<path fill-rule="evenodd" d="M7 3.500 15 2l6 5.500 1.500 8L18 21.500H6L1.500 15l1-7zM14.500 5l-4 5 3.500 3-3 5.500 5.500-6-3.500-2.500z"/>',
  fuse: '<path d="M10 8.500a7 7 0 1 0 .01 0zM13.500 6.500l3-3.500 2.500 2-3 3.500zM19 1l.8 2 2.200.6-1.900 1.200.1 2.200-1.700-1.400-2.100.7.8-2.100-1.300-1.800 2.200.1z"/>',
  tend: '<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
  hungry: '<path d="M5 2h1.500v6h1.300V2h1.500v6h1.300V2h1.500v7.500a3.400 3.400 0 0 1-2.400 3.200V22H7.400v-9.300A3.400 3.400 0 0 1 5 9.500zM16.500 2c2.300 1.200 3.400 4 3.400 7.500 0 2.400-.6 4-1.500 4.800V22h-2.500V2z"/>',
  lump: '<path fill-rule="evenodd" d="M1.500 21C1.500 11 5 4 12 4s10.500 7 10.500 17zM8.500 11a1.500 1.500 0 1 0 .01 0zm7 0a1.500 1.500 0 1 0 .01 0zM9 16.500h6V18H9z"/>',
  flee: '<path d="M1.500 5C9 4.500 14 7 16 11.500c2.500-1.200 5-.5 6.500 1.500-2 .2-3 1-4 2.700-3 4.300-8.500 5-12 3 2-.2 3.200-1 4-2.200-3.500 0-6-1.700-7-4.300 1.700.3 3 .1 4.200-.6C4.500 10.500 2 8.500 1.500 5z"/>',
  brood: '<path d="M12 1.500c4.500 0 8 7 8 12.500a8 8 0 0 1-16 0C4 8.500 7.500 1.500 12 1.500z"/>',
  breath: '<path d="M1 12.500c6.500-1 8.500-7 15.500-11-1.500 3.500-.8 5.500 1.500 6.200 1.500-1 3-1.200 5-1-2 1.500-3 3.300-3 5.800s1 4 3 5.500c-2 .2-3.500 0-5-1-2.300.7-3 2.500-1.500 5.500C9.500 19 7.500 13.500 1 12.500z"/>',
  counter: '<path d="M9 2v5c8 0 12 4 12 13-2-5-6-6.500-12-6.500V19L1 10.500z"/>',
};
const mark = (id) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = MARK[id] || ''; return s; };

// A monster's hit is what it rolled and what it always adds, so that is what you see: the attack star, and beside it its own little red die in its true shape. The top of the screen is what they will do and the bottom is what you have, so nothing of yours is ever drawn beside a monster (Dave: a blue shield there "made the user think that the monster is shielding up")
const PIP = { 4: ['M16 2.500 30.500 28.500H1.500z', 'M16 2.500 21 28.500', 23.5], 6: ['M6 2.500h20a3.500 3.500 0 0 1 3.500 3.500v20a3.500 3.500 0 0 1-3.500 3.500H6A3.500 3.500 0 0 1 2.500 26V6A3.500 3.500 0 0 1 6 2.500z', '', 21.8], 8: ['M16 1 31 16 16 31 1 16z', 'M1 16 16 21.500 31 16', 21.3], 10: ['M16 1 30.500 12.500 28.500 20 16 31 3.500 20 1.500 12.500z', 'M1.500 12.500 7.500 21 16 31 24.500 21 30.500 12.500', 20.6] };
const STAR = 'M16 .5l3.400 7.300 7.600-2.800-2.800 7.600L31.500 16l-7.300 3.400 2.800 7.600-7.600-2.800L16 31.500l-3.400-7.300-7.600 2.800 2.800-7.600L.5 16l7.300-3.400L5 5l7.600 2.800z';
const chip = (cls, art, n, y) => { const el = h(`i.pip.${cls}`); el.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${art}<text x="16" y="${y}" class="${String(n).length > 2 ? 'long' : ''}">${n}</text></svg>`; el.set = (v) => { const t = el.querySelector('text'); t.textContent = v; t.setAttribute('class', String(v).length > 2 ? 'long' : ''); }; return el; };
const redDie = (size, n) => { const [edge, line, y] = PIP[size] || PIP[6]; return chip(`die.d${size}`, `<path class="edge" d="${edge}"/><path class="line" d="${line}"/>`, n, y); };
const redStar = (n) => chip('star', `<path class="edge" d="${STAR}"/>`, n, 21);
const always = (f, n) => n / (f.slamIn === 1 ? 2 : 1) - f.roll; // everything in this hit that is not the die

const MANY = [null, null, 'Double kill!', 'Triple kill!', 'Quadruple kill!'];
const TOTALS = ['atk', 'pierce', 'splash', 'block', 'heal', 'magic', 'gold']; // hurt them, keep yourself, get richer
const PLACES = ['wolfwood-edge', 'burnt-orchard', 'the-drowned-crypt', 'oathbreak-keep', 'the-ember-throne']; // one for each monster deck, and one for the end
const ACTS = [['Wolfwood Edge', 'Win back the town’s gold!'], ['The Burnt Orchard', 'The embers burn hotter here'], ['The Drowned Crypt', 'Her big ones are awake'], ['Oathbreak Keep', 'Her giants guard the road']]; // what the title says as each act opens
const placeFor = (round) => PLACES[round >= RUN.finish ? 4 : E.levelOf(round) - 1];
const isFull = (s) => s.foes.length >= RUN.cap && !!s.next && s.next !== RUN.boss; // the Queen always finds room
const shortName = (name) => name.split(',')[0];
const OWN_NAME = new Set(['yeti', 'foxrogue', 'mungo', 'goldbelly']); // called by name, so no "the"
const theName = (f) => (f.name.includes(',') || OWN_NAME.has(f.id) ? shortName(f.name) : `the ${shortName(f.name).replace(/^The /, '')}`);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const emptyWord = (k) => `Empty. Dice cards bring ${ROLE[k] === 'talent' ? 'talents' : 'weapons'}.`; // a player: "How to get bottom right dice"
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function mountBattle(root, ctx) {
  const run = ctx.run;
  let V = run;            // what the screen shows: the run itself, or while a turn plays back, a copy of how things stood
  let plan = null;        // what locking in now would do
  let busy = false; let dead = false; let armedAt = 0; let sure = false; let px = 0; let size = '';
  const picks = new Set(); const cards = new Map(); const cells = {}; const waits = new Set(); const moving = new Set(); const timers = new Set();
  let speed = 1; let heard = false; let place = '';

  // ---------------------------------------------------------------- the frame
  const bg = h('div.bt-bg'); const stage = h('div.bt-foes'); const fx = h('div.bt-fx'); const hurtGlow = h('div.bt-hurt'); const fireGlow = h('div.bt-hurt.fire');
  const catcher = h('div.bt-catch', { onpointerdown: () => { hurry(); tray?.hurry(); } });
  const roundB = h('b'); const scoreB = h('span'); const goldB = h('b'); const goldS = h('small');
  const nextImg = h('img', { alt: '' }); const nextWhen = h('b'); const nextWho = h('span');
  const nextBtn = h('button.bt-next', { type: 'button', onclick: () => nextSheet() }, h('i', nextImg), h('span', nextWhen, nextWho));
  const top = h('header.bt-top', h('div.bt-round', roundB, scoreB), h('div.bt-gold', icon('gold'), h('span', goldB, goldS)), nextBtn, h('button.bt-menu', { type: 'button', 'aria-label': 'Menu', onclick: () => menuSheet() }, h('i'), h('i'), h('i')));
  const lanes = Object.fromEntries(LANES.map((L) => { return [L.key, h('div.bt-lane')]; }));
  const grid = h('div.bt-grid'); const marks = h('div.bt-marks'); const combos = h('div.bt-combos'); const felt = solidDice() ? h('canvas.bt-felt', { 'aria-hidden': 'true' }) : null; // the solid dice are drawn on one clear sheet laid over the board
  const wires = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wires.setAttribute('class', 'bt-wires'); wires.setAttribute('aria-hidden', 'true');
  const chain = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); chain.setAttribute('class', 'bt-chain'); chain.setAttribute('aria-hidden', 'true'); const halo = h('div.bt-halo'); const sparks = h('div.bt-sparks');
  const board = h('div.bt-board', lanes.L, lanes.R, grid, felt && chain, felt && halo, felt, wires, sparks, marks, combos); if (!felt) grid.append(chain, halo); // the light runs under the dice, so their numbers stay clear
  const tot = Object.fromEntries(TOTALS.map((k) => { const b = h('b', '0'); return [k, { el: h('div.bt-tot', { class: `s-${k}` }, icon(k), b, h('small', SYMS[k].name)), b, n: 0 }]; }));
  const totals = h('button.bt-totals', { type: 'button', 'aria-label': 'What your dice pay', onclick: () => totalsSheet() }, TOTALS.map((k) => tot[k].el));
  const bar = (cls, sym) => { const now = h('b'); const then = h('em'); const fill = h('i.fill'); const diff = h('i.diff'); return { el: h(`div.bt-bar.${cls}`, fill, diff, h('span', icon(sym), now, then)), now, then, fill, diff }; };
  const hpBar = bar('health', 'heal'); const mpBar = bar('mana', 'magic');
  const hero = h('div.bt-hero', h('div.bt-face', h('img', { src: heroArt(run.look), alt: run.name })), hpBar.el, mpBar.el);
  const powers = h('div.bt-powers'); const say = h('p.bt-say'); const acts = h('div.bt-acts');
  const rollBtn = h('button.btn.main.bt-roll', { type: 'button', onclick: doRoll }, 'Roll');
  const reBig = h('b'); const reSmall = h('span'); const reBtn = h('button.btn.bt-re', { type: 'button', onclick: doReroll }, reBig, reSmall);
  const lkBig = h('b'); const lkSmall = h('span'); const lockBtn = h('button.btn.bt-lock', { type: 'button', onclick: doLock }, lkBig, lkSmall);
  acts.append(rollBtn, reBtn, lockBtn);
  const screen = h('div.screen.bt', bg, hurtGlow, fireGlow, top, stage, h('div.bt-table', board, powers), totals, hero, say, acts, fx, catcher);
  root.append(screen);
  screen.addEventListener('contextmenu', (e) => e.preventDefault()); grid.addEventListener('die-land', (e) => { if (!dead) play('dieHit', e.detail.blank ? 0.35 : 0.8); });
  const tray = felt && solidDice().createTray(felt, { onLand: ({ hard }) => { if (!dead) play('dieHit', 0.25 + hard * 0.75); } }); if (tray) { screen.classList.add('solid'); tray.away(run.phase !== 'shape', true); }
  const firstTap = () => { if (heard) return; heard = true; mood(); }; screen.addEventListener('pointerup', firstTap); screen.addEventListener('pointerup', chime.wake); screen.addEventListener('click', firstTap);
  const ro = new ResizeObserver(() => fitScreen()); ro.observe(screen);

  // ---------------------------------------------------------------- time: every wait can be hurried, and stops when the screen goes
  function wait(ms) { return new Promise((res) => { if (dead) return; const w = { end: performance.now() + ms / speed, res }; w.id = setTimeout(() => { waits.delete(w); res(); }, ms / speed); waits.add(w); }); }
  function hurry() { if (!busy || speed > 1) return; speed = 5; const now = performance.now(); for (const w of waits) { clearTimeout(w.id); w.id = setTimeout(() => { waits.delete(w); w.res(); }, Math.max(0, w.end - now) / speed); } for (const a of moving) a.playbackRate = speed; }
  function later(ms, fn) { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; }
  function move(el, frames, opts) { if (!el || dead || calm()) return null; const a = el.animate(frames, { easing: 'ease-out', ...opts }); a.playbackRate = speed; moving.add(a); const off = () => moving.delete(a); a.finished.then(off, off); return a; }
  const box = (el) => { const a = el.getBoundingClientRect(); const b = screen.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height, top: a.top - b.top, left: a.left - b.left }; };
  function float(at, kids, cls = '', { dy = -46, ms = 900, scale = 1 } = {}) {
    const el = h(`span.bt-float${cls ? `.${cls}` : ''}`, { style: { left: `${Math.max(34, Math.min(screen.clientWidth - 34, at.x))}px`, top: `${at.y}px` } }, kids); fx.append(el);
    if (calm()) { later(ms, () => el.remove()); return el; }
    const a = move(el, [{ transform: `translate(-50%,-50%) scale(${0.5 * scale})`, opacity: 0 }, { transform: `translate(-50%,-70%) scale(${1.25 * scale})`, opacity: 1, offset: 0.16 }, { transform: `translate(-50%,-60%) scale(${scale})`, opacity: 1, offset: 0.3 }, { transform: `translate(-50%, calc(-50% + ${dy * 0.7}px)) scale(${scale})`, opacity: 1, offset: 0.75 }, { transform: `translate(-50%, calc(-50% + ${dy}px)) scale(${scale})`, opacity: 0 }], { duration: ms, easing: 'linear' });
    a?.finished.then(() => el.remove(), () => el.remove()); return el;
  }
  async function fly(from, to, kids, cls, ms = 240) {
    if (calm()) return; const el = h(`span.bt-float.${cls}`, { style: { left: `${from.x}px`, top: `${from.y}px` } }, kids); fx.append(el); const x = to.x - from.x; const y = to.y - from.y;
    move(el, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0.2 }, { transform: 'translate(-50%,-90%) scale(1.25)', opacity: 1, offset: 0.35 }, { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(.9)`, opacity: 1 }], { duration: ms, easing: 'ease-in' }); await wait(ms); el.remove();
  }
  let bannerEl = null; function banner(text, sub, cls = '', ms = 1100) { bannerEl?.remove(); const el = bannerEl = h(`div.bt-banner${cls ? `.${cls}` : ''}`, h('b', text), sub ? h('span', sub) : null); fx.append(el); const s = box(stage); el.style.top = `${s.top + s.h * 0.42}px`; move(el, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.16 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.8 }, { opacity: 0, transform: 'translate(-50%,-70%) scale(1)' }], { duration: ms }); later(ms / (calm() ? 1 : speed), () => el.remove()); }
  let toastEl = null; function toast(text) { toastEl?.remove(); const el = toastEl = h('div.bt-toast', text); screen.append(el); later(1900, () => el.remove()); }
  const pop = (el, big = 1.35) => move(el, [{ transform: 'scale(1)' }, { transform: `scale(${big})`, offset: 0.35 }, { transform: 'scale(1)' }], { duration: 260 });

  // a tap does one thing, a press-and-hold does another
  function press(el, tap, hold) {
    let id = 0; let held = false; let x = 0; let y = 0; const stop = () => { clearTimeout(id); timers.delete(id); id = 0; };
    el.addEventListener('pointerdown', (e) => { held = false; x = e.clientX; y = e.clientY; stop(); if (hold) id = later(430, () => { id = 0; held = true; hold(); }); });
    el.addEventListener('pointermove', (e) => { if (id && Math.hypot(e.clientX - x, e.clientY - y) > 12) stop(); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, stop);
    el.addEventListener('click', () => { stop(); if (held) { held = false; return; } tap(); });
  }

  // ---------------------------------------------------------------- the monsters
  const footing = { 1: 0.86, 2: 0.92, 3: 1, 4: 1.1 }; // bigger monsters stand bigger
  function makeCard(f) {
    const c = { uid: f.uid, id: f.id, die: redDie(f.die, f.roll), star: redStar(0), twice: h('b.twice', '×2'), fill: h('i.fill'), loss: h('i.loss'), hp: h('b'), marks: h('span.marks'), name: h('span.nm'), img: h('img', { src: foeArt(f.id), alt: '', draggable: 'false' }) };
    c.badge = h('span.hit', c.star, c.die, c.twice); c.stand = h('span.stand', { style: { '--big': (footing[f.lv] || 1) * (f.helper ? 0.8 : 1) } }, h('i.spot'), c.img); c.life = h('span.life', c.fill, c.loss, c.hp);
    c.el = h(`button.bt-foe${f.last ? '.last' : ''}`, { type: 'button' }, c.badge, c.stand, c.marks, c.life, c.name); press(c.el, () => tapFoe(f.uid), () => !busy && foeSheet(f.uid)); return c;
  }
  function syncFoes(list, { stride = null } = {}) {
    const was = new Map([...cards].map(([uid, c]) => [uid, box(c.el).x]));
    for (const [uid, c] of cards) if (!list.some((f) => f.uid === uid)) { c.el.remove(); cards.delete(uid); }
    for (const f of list) if (!cards.has(f.uid)) { const c = makeCard(f); cards.set(f.uid, c); stage.append(c.el); }
    stage.dataset.n = list.length; stage.style.setProperty('--n', list.length);
    for (const [uid, c] of cards) { if (was.has(uid)) { const dx = was.get(uid) - box(c.el).x; if (Math.abs(dx) > 2) move(c.el, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 300 }); } else if (uid === stride) move(c.el, [{ transform: 'translateX(110%)', opacity: 0 }, { transform: 'translateX(60%) translateY(-7px) rotate(2deg)', opacity: 1, offset: 0.35 }, { transform: 'translateX(24%) rotate(-2deg)', offset: 0.65 }, { transform: 'translateX(5%) translateY(-4px)', offset: 0.85 }, { transform: 'none' }], { duration: 460 }); }
  }
  function rethrow(c) { // a new turn: it rolls again
    pop(c.badge, 1.15); if (calm()) return; const f = V.foes.find((x) => x.uid === c.uid); if (!f || c.badge.classList.contains('rock')) return; const end = f.roll; [70, 150, 240].forEach((t, i) => later(t, () => { if (c.rolled === end) c.die.set(1 + ((end + 1 + i * 2) % f.die)); })); later(340, () => { if (c.rolled === end) c.die.set(end); });
    move(c.die, [{ transform: 'rotate(-300deg) scale(.6)' }, { transform: 'rotate(-60deg) translateY(-7px) scale(1.25)', offset: 0.6 }, { transform: 'none' }], { duration: 400, easing: 'ease-out' });
  }
  function markList(f) {
    const T = f.traits; const out = []; const room = V.foes.length < 4 && Object.keys(T).length + (f.helper ? 1 : 0) < 2; const say = (long, short) => (room ? long : short); const add = (id, text, hot) => out.push({ id, text, hot }); if (f.helper && !T.flee) add('minion', f.young ? 'Little' : 'Minion'); // on its badge, because the names are hidden on a small phone with a full table
    for (const id of Object.keys(T)) {
      if (id === 'slam') add(id, f.slamIn === 1 ? 'Slam!' : `in ${f.slamIn - 1}`, f.slamIn === 1); else if (id === 'call') add(id, f.callIn === 1 ? 'Spawn!' : `Spawn in ${f.callIn - 1}`, f.callIn === 1); // the word, not only its picture (Dave)
      else if (id === 'bounty') { if (f.bountyLeft > 0) add(id, `${f.bountyLeft} left`, f.bountyLeft === 1); } else if (id === 'fade') add(id, f.faded ? 'Faded!' : say('fades next', ''), f.faded); else if (id === 'stone') add(id, f.faded ? 'Rock!' : f.cracked ? say('Cracked: ×2', '×2') : 'Rock next', f.faded || f.cracked); else if (id === 'snuff') add(id, say('heart is out', ''));
      else if (id === 'fuse') add(id, f.fuseIn === 1 ? 'Bursts!' : `in ${f.fuseIn - 1}`, f.fuseIn === 1); else if (id === 'flee') add(id, f.fleeIn === 1 ? 'Last chance' : `${f.fleeIn} turns`, f.fleeIn === 1); else if (id === 'breath') { if (f.breathIn) add(id, f.breathIn === 1 ? 'Fire!' : 'Fire next', f.breathIn === 1); }
      else if (id === 'brood') { if (f.part === 2) add(id, ''); } else if (id === 'web') add(id, f.webs?.length ? say(`${f.webs.length} stuck`, String(f.webs.length)) : say('webs your dice', '')); else if (id === 'tend') add(id, say(`heals others ${T[id]}`, `+${T[id]}`));
      else if (id === 'howl') add(id, say(`others +${T[id]}`, `+${T[id]}`)); else if (id === 'rage') add(id, say(`+${T[id]} each turn`, `+${T[id]}`)); else if (id === 'regrow') add(id, say(`heals ${T[id]}`, `+${T[id]}`));
      else if (id === 'thief') add(id, say(`steals ${T[id]}`, `−${T[id]}`)); else if (id === 'drain') add(id, say(`drains ${T[id]}`, `−${T[id]}`)); else if (id === 'armour') { const left = plan?.pv.armour?.[f.uid] ?? T[id]; if (T[id]) add(id, !left ? 'Breaks!' : left < T[id] ? `${T[id]}→${left}` : say(`Armor ${T[id]}`, String(T[id])), !left); } else if (id === 'thorns') add(id, say(`pricks ${T[id]}`, String(T[id]))); else if (id === 'pierce') add(id, say('beats Shields', '')); else if (id === 'taunt') add(id, say('hit it first', '')); else if (id === 'hungry') add(id, say(`+${T[id]} each fall`, `+${T[id]}`)); else if (id === 'lump') add(id, say('just big', '')); else add(id, '');
    }
    return out;
  }
  function paintFoes() {
    const must = E.mustHit(V); const falls = plan?.pv.falls || [];
    for (const f of V.foes) {
      const c = cards.get(f.uid); if (!c) continue; const left = plan ? plan.pv.foes[f.uid] : f.hp; const blow = plan?.blows.get(f.uid); const falling = falls.includes(f.uid); const rock = E.isRock(f); const big = f.slamIn === 1 || f.fuseIn === 1 || f.breathIn === 1;
      const n = blow ? blow.n : E.hitOf(V, f); const plus = rock ? 0 : always(f, n);
      if (c.rolled !== f.roll) { c.rolled = f.roll; c.die.set(f.roll); } if (c.plus !== plus) { if (c.plus != null && plus > c.plus && !c.badge.classList.contains('spent')) pop(c.star); c.plus = plus; c.star.set(plus); c.star.classList.toggle('big', plus >= 15); }
      c.star.hidden = !plus; c.twice.hidden = f.slamIn !== 1;
      c.badge.className = `hit${big && !falling ? ' slam' : ''}${rock ? ' rock' : ''}${f.traits.pierce ? ' prc' : ''}${falling && !blow ? ' off' : ''}${c.badge.classList.contains('spent') ? ' spent' : ''}${c.el.classList.contains('down') ? ' gone' : ''}`;
      const pc = (v) => `${Math.max(0, Math.min(100, (v / f.maxHp) * 100))}%`; c.fill.style.width = pc(left); c.loss.style.left = pc(left); c.loss.style.width = pc(f.hp - left);
      c.hp.replaceChildren(...(falling ? [icon('skull'), ' Falls'] : left !== f.hp ? [`${f.hp}`, h('s', '→'), h('em', `${left}`)] : [`${f.hp}`]));
      const key = JSON.stringify(markList(f)); if (c.key !== key) { c.key = key; c.marks.replaceChildren(...markList(f).map((m) => h(`span.mk${m.hot ? '.hot' : ''}${m.id === 'minion' ? '.minion' : m.id === 'armour' ? '.plate' : ''}`, ['call', 'minion'].includes(m.id) ? null : mark(m.id), m.text ? h('b', m.text) : null))); }
      c.name.textContent = shortName(f.name).replace(/^The /, '');
      c.el.classList.toggle('target', V.target === f.uid && V.foes.length > 0); c.el.classList.toggle('falling', falling); c.el.classList.toggle('faded', !!f.faded && !rock); c.el.classList.toggle('plated', !!f.traits.armour && plan?.pv.armour?.[f.uid] !== 0); c.el.classList.toggle('stone', rock); c.el.classList.toggle('cracked', !!f.cracked); if (f.traits.rage && !f.last) c.el.style.setProperty('--grow', Math.min(1.3, 0.88 + 0.07 * f.age).toFixed(2)); else if (f.traits.hungry) c.el.style.setProperty('--grow', Math.min(1.3, 0.9 + 0.06 * (f.fed || 0)).toFixed(2)); // the longer it lives, the bigger it stands c.el.classList.toggle('little', !!f.young); c.el.classList.toggle('shut', must.length > 0 && !must.includes(f)); c.el.classList.toggle('boss', f.lv === 4);
      c.el.setAttribute('aria-label', `${f.young ? 'Little ' : ''}${f.name}${f.helper && !f.young ? ', a minion' : ''}, ${f.hp} health, ${f.traits.armour ? `armor ${f.traits.armour}, ` : ''}${rock ? 'solid rock this turn' : `hits for ${n}`}${falling ? ', will fall' : ''}`);
    }
  }
  function tapFoe(uid) {
    if (busy) return; if (run.target === uid) { foeSheet(uid); return; }
    if (E.setTarget(run, uid)) { ctx.save(); play('select'); pop(cards.get(uid)?.stand, 1.06); refresh(); } else { play('error'); shake(cards.get(uid)?.el, 5); const g = E.mustHit(run)[0]; if (g) { toast(`${cap(theName(g))} is on guard. Attack it first.`); pop(cards.get(g.uid)?.stand, 1.08); } }
  }

  // ---------------------------------------------------------------- the dice
  const dieKey = (d) => (d ? `${d.size}|${d.weapon || ''}|${d.talent || ''}|${d.metal || 0}` : '');
  const badge = () => h('b.bt-again', icon('reroll')); const WEBBED = '<path d="M100 2C78 6 66 12 58 28M100 34C88 34 78 32 58 28M66 2C66 14 64 20 58 28M100 2 44 58M100 2 34 24M100 2 78 66M34 24Q46 40 44 58M44 58Q60 56 78 66M34 24 20 6M78 66 98 82"/>';
  function buildBoard() {
    for (const k of SLOTS) {
      const d = run.dice[k]; let c = cells[k]; if (!c) { c = cells[k] = { el: h('button.bt-cell', { type: 'button' }), top: h('span.bt-mark', badge(), h('i.web', { html: `<svg viewBox="0 0 100 100">${WEBBED}</svg>` }), h('b.boost')) }; c.el.dataset.slot = k; c.top.classList.add(k); press(c.el, () => tapDie(k), () => !busy && dieSheet(k)); grid.append(c.el); marks.append(c.top); }
      const key = tray ? dieKey(d) : `${dieKey(d)}|${px}`; if (c.key === key) continue; const grew = c.key && c.px === px; c.key = key; c.px = px; const v = V.board?.[k] ?? c.val ?? null; c.val = v;
      c.help = null; if (tray) { const spec = d ? specOf(d, k) : null; const show = d && v <= d.size ? v : null; tray.put(k, spec, show); c.die = d ? { setValue: (n) => n && tray.show(k, n) } : null; } else c.die = d ? dieEl(d, V.board?.[k] ?? null, { px, slot: k }) : null;
      c.el.replaceChildren(matEl(k, d), ...(d && !tray ? [c.die] : []));
      c.el.classList.toggle('empty', !d); if (grew && d) { pop(c.el, 1.2); tray?.hop(k); }
    }
  }
  function layTray() { // tell the solid dice where the squares are
    if (!tray || !px) return; const gap = parseFloat(getComputedStyle(grid).columnGap) || 7; const X = 54; const Y = Math.round(px * 1.15); const wide = px * 3 + gap * 2; const at = {};
    SLOTS.forEach((k, i) => { at[k] = [X + (i % 3) * (px + gap) + px / 2, Y + Math.floor(i / 3) * (px + gap) + px / 2]; }); felt.style.left = `${grid.offsetLeft - X}px`; felt.style.top = `${grid.offsetTop - Y}px`; tray.layout({ w: wide + X * 2, h: wide + Y * 2, pitch: px + gap, at });
  }
  // A straight is the best moment on the board. Its dice leap one after another, lowest first, each a note higher and joined by a line of light,
  // and every die past five makes it bigger. It never holds you up: roll, tap or lock in and it stops.
  let show = 0; let rowWas = 0; let festive = false; const rowOf = () => plan?.T.combos.find((x) => x.kind === 'straight') || null; const rest = (ms) => new Promise((r) => later(ms, r));
  const middle = (k) => { const i = SLOTS.indexOf(k); const gap = parseFloat(getComputedStyle(grid).columnGap) || 7; return [(i % 3) * (px + gap) + px / 2, Math.floor(i / 3) * (px + gap) + px / 2]; };
  function endShow() { show += 1; chain.replaceChildren(); halo.replaceChildren(); sparks.replaceChildren(); screen.classList.remove('parade'); for (const k of SLOTS) cells[k]?.el.classList.remove('hold'); }
  const leap = (k, high, spin, ms) => { if (tray) tray.leap(k, { high, spin, ms }); else move(cells[k].die, [{ transform: 'none' }, { transform: `translateY(${-high * 26}px) scale(${1.1 + high * 0.1}) rotate(${spin * 8}deg)`, offset: 0.45 }, { transform: 'none' }], { duration: ms }); };
  function burst(k, n, far) { // a ring of light from under the die, and sparks for the longer ones
    const [x, y] = middle(k); const ring = h('i.ring', { style: { left: `${x}px`, top: `${y}px`, width: `${px}px`, height: `${px}px` } }); halo.append(ring); move(ring, [{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${1.25 + far * 0.1})`, opacity: 0 }], { duration: 420, fill: 'forwards' });
    for (let i = 0; i < n; i++) { const a = ((i + Math.random() * 0.7) / n) * Math.PI * 2; const r = px * (0.55 + Math.random() * 0.35 + far * 0.13); const s = h('i.spark', { style: { left: `${x}px`, top: `${y}px`, '--s': `${4 + Math.random() * (3 + far)}px` } }); sparks.append(s); move(s, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(1)`, opacity: 1, offset: 0.55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.25}px), calc(-50% + ${Math.sin(a) * r * 1.25 + 14}px)) scale(.2)`, opacity: 0 }], { duration: 480 + Math.random() * 260, fill: 'forwards' }); }
  }
  async function parade(row) {
    endShow(); const id = show; const n = row.length; const more = n - 5; const gone = () => dead || id !== show; if (calm()) { chime.chord(n); return true; }
    screen.classList.add('parade'); for (const k of row.slots) cells[k].el.classList.add('hold'); const gap = parseFloat(getComputedStyle(grid).columnGap) || 7; const size = px * 3 + gap * 2; chain.setAttribute('viewBox', `0 0 ${size} ${size}`); const step = 125 - more * 8;
    for (let i = 0; i < n; i++) {
      const k = row.slots[i]; cells[k].el.classList.remove('hold'); leap(k, 0.75 + i * 0.05, 1, 430); burst(k, more > 0 ? 3 + more : 0, 0); chime.note(i);
      if (i) { const [a, b] = middle(row.slots[i - 1]); const [c, d] = middle(k); const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = ['glow', 'link', 'shine'].map((x) => `<path class="${x}" pathLength="1" d="M${a} ${b}L${c} ${d}"/>`).join(''); chain.append(g); }
      await rest(step); if (gone()) return false;
    }
    await rest(170); if (gone()) return false;
    // the finish
    screen.classList.remove('parade'); chime.chord(n); for (const k of row.slots) { leap(k, 0.6 + more * 0.22, more > 2 ? 2 : 1, 460 + more * 60); burst(k, 4 + more * 2, 1 + more); } for (const el of combos.children) pop(el, 1.3 + more * 0.1); move(chain, [{ opacity: 1, filter: 'brightness(1.8)' }, { opacity: 0, filter: 'brightness(1)' }], { duration: 520, fill: 'forwards' });
    banner(n === 9 ? 'All nine!' : `${n} in a row!`, `+${row.n} Attack`, `row r${n}`, 1000 + more * 200); const goal = box(tot.atk.el); fly({ x: box(board).x, y: box(board).y }, { x: Math.max(58, goal.x), y: goal.y }, amount('atk', `+${row.n}`), 'blow', 420).then(() => { if (!dead) pop(tot.atk.el, 1.25); });
    if (more > 1) { play(more > 3 ? 'level' : 'crit'); shake(screen, 3 + more * 2, 260 + more * 60); } if (more > 2) { const f = h('i.bt-flash'); fx.append(f); const a = move(f, [{ opacity: 0.5 + more * 0.08 }, { opacity: 0 }], { duration: 420 + more * 60 }); a?.finished.then(() => f.remove(), () => f.remove()); }
    if (more > 3) { await rest(520); if (gone()) return false; play('coins'); for (const k of row.slots) { leap(k, 1.1, 2, 700); burst(k, 9, 4); } }
    await rest(560 + more * 60); if (gone()) return false; chain.replaceChildren(); chain.getAnimations().forEach((a) => a.cancel()); halo.replaceChildren(); sparks.replaceChildren(); return true;
  }
  // after a throw, or a turn of the heart: is there a straight that was not there before, or a longer one?
  function cheer(then) { const row = rowOf(); const was = rowWas; rowWas = row?.length || 0; festive = false; if (row && row.length > was) parade(row).then((ok) => { const id = show; if (ok && !dead && then) later(520, () => { if (id === show) then(); }); }); else then?.(); }
  // The lines of a three-of-a-kind, across or down, straight through its dice: the original's, so you can see what belongs together
  function drawWires(list) {
    const key = `${px}|${list.map((x) => x.sym + x.slots.join('')).join()}`; if (wires.dataset.is === key) return; wires.dataset.is = key; const gap = parseFloat(getComputedStyle(grid).columnGap) || 7; const size = px * 3 + gap * 2; wires.setAttribute('viewBox', `0 0 ${size} ${size}`);
    const mid = (k) => { const i = SLOTS.indexOf(k); return [(i % 3) * (px + gap) + px / 2, Math.floor(i / 3) * (px + gap) + px / 2]; };
    // one bright line from edge to edge that turns to glass over each number, so the line never hides what you rolled
    const soft = SLOTS.map(mid).map(([x, y]) => `<circle cx="${x}" cy="${y - px * 0.06}" r="${px * 0.36}" fill="url(#w-see)"/>`).join('');
    wires.innerHTML = `<defs><radialGradient id="w-see"><stop offset=".45" stop-opacity=".78"/><stop offset="1" stop-opacity="0"/></radialGradient><mask id="w-mask" maskUnits="userSpaceOnUse" x="-40" y="-40" width="${size + 80}" height="${size + 80}"><rect x="-40" y="-40" width="${size + 80}" height="${size + 80}" fill="#fff"/>${soft}</mask></defs>` + list.map((x) => {
      const [a, , b] = x.slots.map(mid); const o = px * 0.5; const across = a[1] === b[1]; const d = across ? `M${a[0] - o} ${a[1]}H${b[0] + o}` : `M${a[0]} ${a[1] - o}V${b[1] + o}`; const ends = across ? [[a[0] - o, a[1]], [b[0] + o, a[1]]] : [[a[0], a[1] - o], [a[0], b[1] + o]];
      return `<g class="w-${x.sym}"><g mask="url(#w-mask)">${['glow', 'link', 'shine'].map((c) => `<path class="${c}" pathLength="1" d="${d}"/>`).join('')}</g>${ends.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="6.5"/>`).join('')}</g>`;
    }).join('');
  }
  function paintBoard() {
    const T = plan?.T; const inShape = run.phase === 'shape' && !busy; const bare = V.phase !== 'shape' && !busy; tray?.away(bare, calm()); screen.classList.toggle('bare', bare); screen.classList.toggle('laststand', E.lastStand(V)); // before a throw the dice are in your hand, and the mat says what each place is
    const boosts = new Map((T?.from || []).filter((x) => x.why === 'heart').map((x) => [x.slot, x.n]));
    const helped = new Map((T?.from || []).filter((x) => x.why === 'heart').map((x) => [x.slot, x.sym])); if (helped.size) helped.set('C', HEART_SYM[V.board.C]); // the heart and every die it is helping share one colour
    for (const k of SLOTS) {
      const c = cells[k]; const v = V.board?.[k] ?? null; if (c.die && c.val !== v && !c.rolling && (v || !tray)) { c.val = v; c.die.setValue(v); }
      const lit = T?.combos.filter((x) => x.slots.includes(k)) || []; const on = picks.has(k); const web = E.isWebbed(V, k) && !!c.die; const C = c.el.classList; const M = c.top.classList;
      C.toggle('live', inShape && !!c.die); C.toggle('pick', on); C.toggle('lit', lit.length > 0); c.el.style.setProperty('--glow', lit.length ? `var(--${(lit.find((x) => x.kind === 'triple') || {}).sym || 'gold'})` : 'transparent'); M.toggle('d4', V.dice[k]?.size === 4); M.toggle('pick', on); M.toggle('webbed', web); C.toggle('webbed', web); if (k === 'C') { const out = E.snuffed(V) && !!c.die; M.toggle('out', out); C.toggle('out', out); }
      const help = helped.get(k) || null; const up = boosts.get(k) || 0; M.toggle('up', !!up); if (up && c.top.lastChild.textContent !== `+${up}`) c.top.lastChild.textContent = `+${up}`; c.top.style.setProperty('--help', help ? `var(--${help === 'gold' ? 'coin' : help})` : 'transparent'); C.toggle('helped', !!help && !lit.length); c.el.style.setProperty('--help', help ? `var(--${help === 'gold' ? 'coin' : help})` : 'transparent');
      if (WHITE.includes(k) && c.help !== help) { c.help = help; tray ? tray.light(k, help) : c.die?.light(help); if (help && !busy) { tray ? tray.hop(k) : pop(c.el, 1.12); } }
      const idle = k === 'C' && !!plan && !lit.length && !helped.size; C.toggle('idle', idle); if (tray) tray.idle(k, idle);
      if (tray) tray.lift(k, on); else if (c.die) { c.die.classList.toggle('picked', on); c.die.classList.toggle('glow', lit.length > 0); c.die.style.setProperty('--glow', lit.length ? `var(--${lit[0].sym})` : 'transparent'); }
      c.el.setAttribute('aria-pressed', String(on)); c.el.setAttribute('aria-label', V.dice[k] ? `${dieLabel(V.dice[k], k, v)}${on ? ', chosen to reroll' : web ? ', webbed' : ''}` : `${SLOT_NAME[k]}: empty`);
    }
    drawWires((T?.combos || []).filter((x) => x.kind === 'triple'));
    for (const L of LANES) { const x = T?.lanes.find((y) => y.key === L.key); lanes[L.key].className = `bt-lane ${L.key}${x ? ` on ${x.job}${x.bare ? ' bare' : ''}` : ''}`; } // a weapon and its hand are one colour; a bare hand has its own
    const all = T?.combos || []; const short = T ? E.shortOf(run) : null; const real = all.map((x) => `${x.kind}${x.sym}${x.of || x.length}`).join(); const row = all.find((x) => x.kind === 'straight'); const hint = short && all.length < 2 ? `${row ? 'a' : 'A'}${short.needs[0] === 8 ? 'n' : ''} ${short.needs.join(' or ')} makes ${short.length}` : ''; // the number to hope for, never which die to roll
    if (combos.dataset.is !== real + hint) {
      const news = real && combos.dataset.real !== real; Object.assign(combos.dataset, { is: real + hint, real }); const many = all.length + (hint && !row ? 1 : 0); combos.className = `bt-combos${many > 1 ? ' many' : ''}${many > 2 ? ' lots' : ''}${hint && row ? ' wide' : ''}`; const chip = (c, ...say) => h('button', { type: 'button', class: c, onclick: () => { if (!busy) comboSheet(); } }, ...say);
      combos.replaceChildren(...all.map((x) => chip(`c-${x.sym}`, x.kind === 'triple' ? `Three ${x.of}s` : `${x.length} in a row`, h('b', ` +${x.n}`), icon(x.sym), x === row && hint ? h('i', hint) : null)), ...(hint && !row ? [chip('c-atk short', all.length ? hint : `${hint} in a row`, h('b', ` +${STRAIGHT[short.length]}`), icon('atk'))] : []));
      if (news && !(festive && (row?.length || 0) > rowWas)) { play('synergy'); for (const el of combos.children) pop(el, 1.2); }
    }
    screen.classList.toggle('picking', picks.size > 0);
    for (const k of TOTALS) { const t = tot[k]; const n = T ? T[k] : 0; if (t.n !== n) { t.n = n; t.b.textContent = n; t.el.classList.toggle('long', n > 99); if (T) pop(t.b, 1.4); } t.el.classList.toggle('none', !n); } tot.atk.el.classList.toggle('shut', !!plan?.ev.some((e) => e.t === 'stopped' && e.n)); // crossed out while it would bounce off
  }
  function tapDie(k) {
    if (busy) return;
    if (!run.dice[k]) { play('click'); toast(emptyWord(k)); return; }
    if (run.phase !== 'shape') { dieSheet(k); return; }
    if (E.isWebbed(run, k)) { play('error'); shake(cells[k].el, 4); toast('Webbed. This die cannot be rerolled.'); return; }
    if (E.rerollInfo(run).kind === 'none') { play('error'); toast(run.paidLeft > 0 ? 'No magic left for a reroll.' : 'No rerolls left this turn.'); return; }
    if (picks.has(k)) picks.delete(k); else if (picks.size >= ROLLS.most) { play('error'); shake(reBtn, 4); toast(`Only ${ROLLS.most} dice. Tap a bright one to keep it.`); return; } else picks.add(k); play('select'); sure = false; paintBoard(); paintActs();
  }
  async function tumble(slots, again = false) {
    endShow(); if (!again) rowWas = 0; busy = true; speed = 1; plan = null; play('diceRoll', slots.length); screen.classList.add('rolling');
    const land = Object.fromEntries(slots.map((k) => [k, run.board[k]])); for (const k of slots) cells[k].val = run.board[k]; tray?.dim(false); paintBoard();
    const flat = (k, i) => { const c = cells[k]; c.rolling = true; return Promise.resolve(c.die.tumble(run.board[k], { delay: calm() ? 0 : i * 38, ms: calm() ? 0 : 440 })).then(() => { c.rolling = false; }); };
    const all = !tray ? slots.map(flat) : calm() ? slots.map((k) => tray.show(k, land[k])) : [tray.roll(land, { toss: again })];
    paintActs(); await Promise.race([Promise.all(all), new Promise((r) => later(3200, r))]); if (dead) return; play('dieSettle'); busy = false; screen.classList.remove('rolling'); armedAt = performance.now() + 260; festive = true; refresh(); cheer(tips);
  }
  function doRoll() { if (busy || !E.roll(run)) return; ctx.save(); picks.clear(); sure = false; screen.classList.add('shape'); tumble(E.slotsOn(run)); }
  function doReroll() {
    if (busy) return; const list = SLOTS.filter((k) => picks.has(k)); const info = E.rerollInfo(run);
    if (!list.length) { play('click'); if (info.kind !== 'none') { toast(`Tap up to ${ROLLS.most} dice to roll again.`); for (const k of E.slotsOn(run)) if (!E.isWebbed(run, k)) { pop(cells[k].el, 1.05); tray?.hop(k); } } return; }
    if (!E.canReroll(run, list)) { play('error'); shake(reBtn, 5); toast(`Each die costs 1 magic. You have ${run.magic}.`); return; }
    E.reroll(run, list); ctx.save(); picks.clear(); sure = false; if (info.kind === 'paid') { play('magic'); float(box(mpBar.el), amount('magic', `−${list.length}`)); } paintHero(); tumble(list, true);
  }

  // ---------------------------------------------------------------- you
  function paintHero() {
    const pv = plan?.pv; const set = (b, now, then, max) => { const lo = Math.min(now, then); b.now.replaceChildren(`${now}`, h('small', `/${max}`)); b.then.textContent = then !== now ? `→ ${then}` : ''; b.fill.style.width = `${(lo / max) * 100}%`; b.diff.style.left = `${(lo / max) * 100}%`; b.diff.style.width = `${(Math.abs(then - now) / max) * 100}%`; b.el.classList.toggle('down', then < now); b.el.classList.toggle('up', then > now); };
    set(hpBar, V.hp, pv ? pv.hp : V.hp, V.maxHp); set(mpBar, V.magic, pv ? pv.magic : V.magic, V.maxMagic); screen.classList.toggle('weak', V.hp <= V.maxHp * 0.3);
  }
  const payEls = (i, words) => [...Object.entries(i.pay).map(([k, n]) => { const el = k === 'reroll' ? h('span.amt.s-reroll', `+${n}`, icon('reroll')) : k === 'all' ? h('span.amt.s-atk', `${n}`, icon('atk'), h('small', 'to all')) : amount(k, n); return words ? h('span', { class: `word s-${k === 'all' ? 'atk' : k}` }, el, k === 'reroll' ? (n > 1 ? 'free rerolls' : 'free reroll') : k === 'all' ? '' : SYMS[k].name) : el; }), i.counter && !words ? h('span.amt.s-block', mark('counter')) : null];
  function paintPowers() {
    const room = Math.max(3, V.powers.length); powers.dataset.n = room; // an empty place looks like an empty square on the board
    powers.replaceChildren(h('div.bt-basics', ['mend', 'heart'].map((id) => h('div', { class: `bt-one ${id}` }, V.basics.includes(id) ? basicEl(id) : [h('small'), h('span.bt-base.none')]))), ...V.powers.map((p) => {
      const i = E.powerInfo(run, p.id); const used = V.used.includes(p.id); const short = i.cost - V.magic; const off = busy || !i.ok;
      const el = h('button.bt-power', { type: 'button', class: `${used ? 'used' : off ? 'off' : ''} lv${p.lv}`, 'aria-disabled': off ? 'true' : null, 'aria-label': `${i.name}, ${i.cost} magic. ${i.why}` }, h('i.art', { style: { backgroundImage: `url(${powerArt(p.id)})` } }), h('span.face', h('b.nm', i.name.replace(/ (\d)$/, '\u00a0$1')), h(`span.does${Object.keys(i.pay || {}).length > 1 ? '.wide' : ''}`, payEls(i)), h(`span.cost${!used && V.phase === 'shape' && short > 0 ? '.short' : ''}`, used ? 'Used' : [String(i.cost), icon('magic')])));
      press(el, () => tapPower(p.id, el), () => !busy && powerSheet(p.id)); return el;
    }), ...Array.from({ length: room - V.powers.length }, () => h('button.bt-power.empty', { type: 'button', 'aria-label': 'Room for a power', onclick: () => { if (!busy) { play('click'); toast('Room for a power. Power cards fill it.'); } } }, icon('magic'), h('small', 'Power'))));
  }
  // The two everyone gets early on: small, at the top of the column, the same place in every fight
  function basicEl(id) {
    const i = E.basicInfo(run, id); const used = id === 'heart' && V.used.includes('heart'); const short = V.phase === 'shape' && !used && i.cost > V.magic; const off = busy || !i.ok;
    const el = h('button.bt-base', { type: 'button', class: `${id}${used ? ' used' : off ? ' off' : ''}`, 'aria-disabled': off ? 'true' : null, 'aria-label': `${i.name}, ${i.cost} magic. ${i.why}` }, h('b', id === 'mend' ? [`+${BASICS.mend.heal}`, icon('heal')] : [icon('heart'), '±1']), h(`span.cost${short ? '.short' : ''}`, used ? 'Used' : [String(i.cost), icon('magic')]));
    press(el, () => (id === 'mend' ? tapMend(el) : tapHeart(el)), () => !busy && (id === 'mend' ? mendSheet() : heartSheet())); return [h('small', { 'aria-hidden': 'true', onclick: () => el.click() }, BASICS[id].word), el]; // Dave: the word right by the box
  }
  const noBasic = (el, i) => { play('error'); shake(el, 4); toast(i.why === 'Roll first' ? 'Roll your dice first.' : `${i.name}: ${i.why[0].toLowerCase()}${i.why.slice(1)}.`); };
  const knows = (id) => { const p = loadPrefs(); return !!p.tipsOff || (p.knows || []).includes(id); }; const learned = (id) => { const list = loadPrefs().knows || []; if (!list.includes(id)) savePrefs({ knows: [...list, id] }); };
  function tapMend(el, sure = false) {
    if (busy) return; const i = E.basicInfo(run, 'mend'); if (!i.ok) { noBasic(el, i); return; } if (!sure && !knows('mend')) { mendSheet(); return; }
    learned('mend'); const n = E.mend(run); if (!n) return; ctx.save(); play('heal'); float(box(mpBar.el), amount('magic', `−${i.cost}`)); float(box(hpBar.el), amount('heal', `+${n}`), 'gain'); refresh();
  }
  function tapHeart(el) { if (busy) return; const i = E.basicInfo(run, 'heart'); if (!i.ok) { noBasic(el, i); return; } heartSheet(); }
  function turn(dir) {
    if (busy || !E.turnHeart(run, dir)) return; ctx.save(); sure = false; play('magic'); float(box(mpBar.el), amount('magic', `−${BASICS.heart.cost}`)); festive = true; refresh(); tray?.hop('C'); pop(cells.C.el, 1.15); cheer();
  }
  // The first time you reach for a power, or when you cannot use it yet, its card opens and says what it does. After that, one tap uses it.
  function tapPower(id, el, sure = false) {
    if (busy) return; const i = E.powerInfo(run, id); if (!sure && i.ok && !knows(id)) { powerSheet(id); return; }
    if (!i.ok) { if (run.used.includes(id)) { play('error'); shake(el, 4); toast(`${i.name}: ${i.why.toLowerCase()}.`); } else powerSheet(id); return; }
    learned(id);
    const at = box(el); E.usePower(run, id); ctx.save(); sure = false; play(i.pay.heal ? 'heal' : i.pay.block ? 'shieldHit' : i.pay.gold ? 'coin' : 'magic'); for (const [k, n] of Object.entries(i.pay)) fly(at, box(tot[k]?.el || (k === 'reroll' ? reBtn : stage)), k === 'reroll' ? [`+${n}`, icon('reroll')] : k === 'all' ? `${n} to all` : amount(k, `+${n}`), 'gain', 300); refresh();
  }
  function paintTop() {
    roundB.replaceChildren(`Round ${V.round}`, h('small', `/${run.finish}`)); scoreB.textContent = E.actName(V.round); goldS.textContent = V.sealed ? 'At stake' : 'Score'; goldB.closest('.bt-gold')?.classList.toggle('stake', !!V.sealed); tot.gold.el.lastChild.textContent = V.sealed ? 'Locked' : SYMS.gold.name; if (goldB.textContent !== String(V.gold)) { if (goldB.textContent) pop(goldB, 1.3); goldB.textContent = V.gold; }
    const end = !V.next; const egg = end ? V.egg : null; const full = isFull(V); const M = MONSTERS[egg?.id || V.next || RUN.boss]; const q = end && E.bossOf(V); nextBtn.classList.toggle('egg', !!egg); nextBtn.classList.toggle('full', full); nextBtn.classList.toggle('final', M.id === RUN.boss); nextBtn.classList.toggle('soon', egg ? egg.in <= 1 : !full && V.clock != null && V.clock <= 1); const src = foeArt(M.id); if (nextImg.getAttribute('src') !== src) nextImg.setAttribute('src', src);
    nextWhen.textContent = egg ? (egg.in <= 1 ? 'Next egg' : `Egg in ${egg.in}`) : end ? (q?.part === 3 ? 'Last stand' : 'Last one') : V.clock == null ? 'Next' : full ? (V.united ? `United: +${E.unitedOn(V) * V.foes.length}` : 'Unite next turn') : V.clock <= 1 ? 'Next turn' : `In ${V.clock} turns`; nextWho.textContent = egg ? shortName(M.name).replace(/^(The|Little) /, '') : end ? 'Beat her!' : full ? 'The table is full' : shortName(M.name).replace(/^The /, '');
    const where = placeFor(V.round); if (place !== where) { const first = !place; place = where; const img = h('i', { style: { backgroundImage: `url(${bgArt(where)})` } }); if (!first) img.classList.add('in'); bg.append(img); later(first ? 0 : 1300, () => { while (bg.children.length > 1) bg.firstChild.remove(); }); }
    screen.style.setProperty('--dread', Math.min(1, V.round / RUN.finish).toFixed(2));
  }

  // ---------------------------------------------------------------- one plain sentence, and the buttons
  function sentence(brief) {
    if (run.phase === 'roll') { const n = run.foes.reduce((a, f) => a + E.hitOf(run, f), 0); return ['They will hit you for ', h('b.bad', String(n)), run.foes.length > 1 ? ' in all.' : '.'].map((x, i) => (i === 0 && run.foes.length === 1 ? `${cap(theName(run.foes[0]))} will hit you for ` : x)); }
    if (!plan) return ['']; const { pv, T, ev } = plan; const net = run.hp - pv.hp; const out = [];
    const fallen = run.foes.filter((f) => pv.falls.includes(f.uid)); const tgt = run.foes.find((f) => f.uid === run.target); const hurtTgt = tgt ? tgt.hp - pv.foes[tgt.uid] : 0; const hitAny = run.foes.some((f) => pv.foes[f.uid] < f.hp);
    if (pv.wins) return [h('b.good', 'You beat the Ember Queen'), ' and win!'];
    if (pv.dies) return [h('b.bad', 'You fall. '), `You have ${run.hp} health and take ${pv.taken}.`];
    if (fallen.length > 1) return [h('b.good', MANY[Math.min(4, fallen.length)]), brief ? ' You ' : ' Magic fills up. You ', net < 0 ? 'gain ' : 'lose ', net ? h(net > 0 ? 'b.bad' : 'b.good', `${Math.abs(net)} health`) : 'nothing', '.'];
    if (fallen.length && fallen.length === run.foes.length) out.push('You ', h('b.good', 'clear the table')); else if (fallen.length === 1) out.push('You ', h('b.good', 'beat '), brief ? 'it' : theName(fallen[0])); else if (hurtTgt && tgt.traits.armour) out.push('You ', h('b.good', brief ? 'break it' : 'break its armor'), ', hit for ', h('b', String(hurtTgt))); else if (tgt?.traits.armour && pv.armour[tgt.uid] < tgt.traits.armour) out.push('You ', h('b.good', 'pierce'), brief ? ' it to ' : ' its armor to ', h('b', String(pv.armour[tgt.uid]))); else if (hurtTgt) out.push('You hit ', brief ? 'it' : theName(tgt), ' for ', h('b', String(hurtTgt)));
    const did = out.length > 0; if (!did) out.push(ev.some((e) => e.t === 'stopped') ? (E.isRock(tgt) ? 'It is solid rock this turn.' : tgt.faded ? 'Attack passes through it now.' : brief ? 'Only Pierce works.' : 'Only Pierce breaks its armor.') : hitAny ? 'Only your splash hits.' : 'You do no harm.');
    out.push(did ? ' and ' : ' You ', net < 0 ? 'gain ' : 'lose ', net ? h(net > 0 ? 'b.bad' : 'b.good', `${Math.abs(net)} health`) : 'nothing', '.'); return out;
  }
  function paintSay() { // as big as it fits on one line; a long name gives way to "it" before the words get small
    for (const brief of [false, true]) { say.replaceChildren(...sentence(brief)); for (const size of [17, 16, 15, 14.5]) { say.style.fontSize = `${size}px`; if (say.scrollWidth <= say.clientWidth) return; } }
  }
  function paintActs() {
    const rolling = run.phase !== 'shape' && !(busy && V.phase === 'shape'); screen.classList.toggle('shape', !rolling); rollBtn.disabled = busy; const info = E.rerollInfo(run); const n = picks.size; const none = info.kind === 'none';
    if (n) { const pay = info.kind === 'paid'; const over = pay && n > run.magic; reBig.replaceChildren(icon('reroll'), ` Reroll ${n} of ${ROLLS.most}`); reSmall.replaceChildren(...(over ? [`Costs ${n}`, icon('magic', 's-magic'), ` you have ${run.magic}`] : pay ? [`for ${n}`, icon('magic', 's-magic'), ` ${info.left} left`] : [`Free, ${info.left} left`])); reBtn.classList.toggle('over', over); }
    else { reBig.textContent = none ? 'No rerolls' : `Tap up to ${ROLLS.most} dice`; reSmall.replaceChildren(...(none ? [run.paidLeft > 0 ? 'No magic left' : 'All used'] : info.kind === 'free' ? [`${plural(info.left, 'free reroll')} left`] : ['1', icon('magic', 's-magic'), ` each die, ${info.left} left`])); reBtn.classList.remove('over'); }
    reBtn.className = `btn bt-re${n ? ' main' : ' idle'}${none ? ' none' : ''}${reBtn.classList.contains('over') ? ' over' : ''}`; reBtn.disabled = busy; acts.classList.toggle('last', none);
    const dies = !!plan?.pv.dies; lkBig.textContent = dies ? (sure ? 'Tap again to fall' : 'You will fall!') : 'Lock in'; lkSmall.textContent = dies ? (sure ? '' : 'Lock in anyway') : ''; lkSmall.hidden = !lkSmall.textContent; lockBtn.className = `btn bt-lock${dies ? ' death' : n ? '' : ' main'}`; lockBtn.disabled = busy;
  }

  // ---------------------------------------------------------------- draw everything as it stands
  function think() { if (run.phase !== 'shape' || busy) { plan = null; return; } const c = structuredClone(run); const ev = E.lockIn(c); plan = { pv: E.preview(run), T: E.tally(run), ev, blows: new Map(ev.filter((e) => e.t === 'foe').map((e) => [e.uid, e])) }; }
  function refresh() { if (dead) return; think(); if (!busy) { V = run; for (const c of cards.values()) c.badge.classList.remove('spent'); } buildBoard(); syncFoes(V.foes); paintTop(); paintFoes(); paintBoard(); paintHero(); paintPowers(); paintSay(); paintActs(); screen.classList.toggle('playing', busy && V !== run); }
  function fitScreen() {
    const W = screen.clientWidth; const H = screen.clientHeight; if (!W || `${W}x${H}` === size) return; size = `${W}x${H}`; screen.classList.toggle('short', H < 720); screen.classList.toggle('tall', H >= 760);
    const cs = getComputedStyle(screen); const inner = H - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); const rest = [top, totals, hero, say, acts].reduce((a, el) => a + el.offsetHeight, 0) + (H < 720 ? 28 : 36);
    const byW = (W - 16 - 100 - 8 - 14 - 16) / 3; const byH = ((inner - rest) * (H < 720 ? 0.63 : 0.565) - 14 - 16) / 3; px = Math.floor(Math.max(54, Math.min(104, byW, byH))); screen.style.setProperty('--px', `${px}px`); buildBoard(); layTray(); wires.dataset.is = ''; if (plan) paintBoard(); paintSay();
  }
  function mood() { if (!heard || dead || isMuted()) return; const want = run.foes.some((f) => f.lv === 4) ? 'boss' : 'battle'; if (!music.playing) music.start(want); else if (music.mood !== want) music.setMood(want); }
  function shake(el, amp = 8, ms = 260) { move(el, [0, -1, 0.8, -0.6, 0.4, -0.2, 0].map((k) => ({ transform: `translateX(${k * amp}px)` })), { duration: ms }); }

  // ---------------------------------------------------------------- locking in, and playing back what happened
  async function doLock() {
    if (busy || run.phase !== 'shape' || performance.now() < armedAt) return;
    if (plan?.pv.dies && !sure) { sure = true; play('error'); shake(lockBtn, 6); paintActs(); later(3200, () => { if (sure) { sure = false; paintActs(); } }); return; }
    endShow(); const was = structuredClone(run); const T = E.tally(was); sure = false; picks.clear(); busy = true; speed = 1; plan = null; const ev = E.lockIn(run); ctx.save(); V = was;
    screen.classList.add('playing'); play('lockIn'); paintActs(); paintPowers(); paintHero(); try { await replay(T, ev); } catch (err) { console.error(err); fx.replaceChildren(); } if (dead) return; // the turn is already done and saved: if showing it ever goes wrong, show how things stand and carry on. Never a frozen screen
    await settle();
  }
  async function settle() { // after a turn, or after coming back: whatever the run is waiting for
    const had = V.magic; const back = () => { const n = Math.min(E.springOf(run), run.magic - had); if (n > 0) float(box(mpBar.el), amount('magic', `+${n}`), 'gain'); }; // the magic that comes back every turn is seen coming back
    if (run.phase === 'over') { await (run.won ? triumph() : fall()); return; }
    if (run.phase === 'deck' || run.phase === 'card') { V = run; syncFoes(V.foes); paintTop(); paintFoes(); paintHero(); await wait(calm() ? 200 : 260); if (dead) return; screen.classList.remove('playing'); await openUpgrade(root, run, { save: ctx.save }); if (dead) return; }
    busy = false; screen.classList.remove('playing'); V = run; const fresh = [...cards.values()].filter((c) => c.badge.classList.contains('spent')); refresh(); for (const c of fresh) rethrow(c); back(); mood(); dare();
  }
  async function replay(T, ev) {
    const foe = (uid) => V.foes.find((f) => f.uid === uid); const heroAt = () => { const b = box(hpBar.el); return { x: b.x, y: b.top }; }; const boardAt = () => { const b = box(board); return { x: b.x, y: b.top + b.h * 0.4 }; }; const crowd = V.foes.length;
    let shields = T.block; let cracked = 0; let thrown = false; let gained = false; let blows = 0; let whole = 0; let stopped = 0; const down = new Set();
    say.replaceChildren(h('span.hush', 'Tap to hurry')); for (const k of TOTALS) tot[k].el.classList.toggle('none', !T[k]);
    const row = T.combos.find((x) => x.kind === 'straight'); if (row && !calm()) { for (const [i, k] of row.slots.entries()) { leap(k, 0.55, 1, 300); burst(k, 0, 0); chime.note(i); await wait(46); if (dead) return; } halo.replaceChildren(); sparks.replaceChildren(); }
    for (const x of T.from) if (x.slot && (x.sym === 'atk' || x.sym === 'pierce') && !x.done && !row?.slots.includes(x.slot)) { x.done = true; tray ? tray.hop(x.slot) : move(cells[x.slot].el, [{ transform: 'none' }, { transform: 'translateY(-7px) scale(1.06)' }, { transform: 'none' }], { duration: 240 }); }
    const throwBlow = async (uid) => { if (thrown) return; thrown = true; const c = cards.get(uid); play('slash'); await fly(boardAt(), box(c.stand), [h('span.amt.s-atk', String(T.atk + T.pierce - cracked), icon(T.pierce - cracked > T.atk ? 'pierce' : 'atk'))], row ? `blow.big` : 'blow', 230); };
    const topple = (uid) => { if (down.has(uid)) return; down.add(uid); const c = cards.get(uid); const f = foe(uid); if (!c || !f) return; play(f.lv === 4 ? 'bossFall' : 'kill'); c.el.classList.add('down'); if (f.lv === 4) shake(stage, 12, 420); const a = move(c.img, [{ transform: 'none', opacity: 1, filter: 'brightness(2.2)' }, { transform: 'rotate(10deg) translateY(4px)', opacity: 1, filter: 'brightness(1)', offset: 0.35 }, { transform: 'rotate(78deg) translate(20%, 10%)', opacity: 0, filter: 'brightness(.4)' }], { duration: 420, fill: 'forwards', easing: 'ease-in' }); if (!a) c.img.style.opacity = 0; paintFoes(); };
    const struck = (e, how) => {
      const c = cards.get(e.uid); const f = foe(e.uid); if (!c || !f) return 0; f.hp = e.left; const n = Math.max(e.n, whole); whole = 0; const power = Math.max(0.22, Math.min(1, (n / f.maxHp) * 2)); const b = box(c.stand); const main = how === 'hit';
      if (main && !calm()) { const s = h('i.bt-slash', { style: { left: `${b.x}px`, top: `${b.y}px`, width: `${Math.min(170, 70 + 110 * power)}px` } }); fx.append(s); const a = move(s, [{ transform: 'translate(-50%,-50%) rotate(-38deg) scaleX(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) rotate(-38deg) scaleX(1)', opacity: 1, offset: 0.4 }, { transform: 'translate(-50%,-50%) rotate(-38deg) scaleX(1.1) scaleY(.1)', opacity: 0 }], { duration: 260 }); a?.finished.then(() => s.remove(), () => s.remove()); }
      if (n) { float({ x: b.x, y: b.y - b.h * 0.12 }, String(n), how === 'splash' ? 'spl' : 'dmg', { scale: 0.8 + power * 0.9 }); move(c.img, [{ transform: 'none', filter: 'brightness(2.6)' }, ...[-1, 0.8, -0.5, 0.3].map((k) => ({ transform: `translate(${k * (4 + 16 * power)}px, ${-Math.abs(k) * 5 * power}px) rotate(${k * 5 * power}deg)`, filter: 'brightness(1.1)' })), { transform: 'none', filter: 'none' }], { duration: 220 + 160 * power }); }
      play(!main ? 'fireball' : power > 0.8 ? 'crit' : 'hit'); if (main && power > 0.62) shake(screen, 4 + 5 * power, 260); paintFoes(); return power;
    };
    const gains = async () => { // magic and gold go from the totals to where they are kept
      if (gained) return; gained = true; const m = Math.min(V.maxMagic, V.magic + T.magic) - V.magic; if (!m && !T.gold) return;
      await Promise.all([m ? fly(box(tot.magic.el), box(mpBar.el), amount('magic', `+${m}`), 'gain', 220) : 0, T.gold ? fly(box(tot.gold.el), box(goldB), amount('gold', `+${T.gold}`), 'gain', 260) : 0]); if (dead) return;
      V.magic += m; V.gold += T.gold; play(T.gold ? 'coin' : 'magic'); paintTop(); paintHero();
    };
    const lose = (n) => { V.hp = Math.max(run.phase === 'over' ? 0 : 1, V.hp - n); paintHero(); const p = Math.min(1, (n / V.maxHp) * 4); float({ x: heroAt().x + [-34, 6, 44][blows++ % 3], y: heroAt().y }, `−${n}`, 'ow', { scale: 0.85 + p * 0.7, dy: -38 }); play('hurt'); shake(hero, 5 + p * 10, 240); move(hurtGlow, [{ opacity: 0.35 + p * 0.65 }, { opacity: 0 }], { duration: 420 }); if (p > 0.7) shake(screen, 6, 260); };
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i]; if (dead) return; const group = [e]; if (['splash', 'fall', 'regrow'].includes(e.t)) while (ev[i + 1]?.t === e.t) group.push(ev[++i]);
      if (!['crack', 'stopped', 'hit', 'thorns', 'spill', 'splash'].includes(e.t)) await gains();
      if (e.t === 'crack') { const f = foe(e.uid); const c = cards.get(e.uid); cracked = e.n; if (!f || !c) continue; await fly(boardAt(), box(c.stand), amount('pierce', String(e.n)), 'blow', 230); if (dead) return; f.traits.armour = e.left; play(e.left ? 'pierce' : 'shieldHit'); paintFoes(); const b = box(c.stand); shake(c.stand, e.left ? 5 : 9, 300); float({ x: b.x, y: b.top + b.h * (e.left ? 0.9 : 1.05) }, e.left ? `Armor ${e.left}` : 'Armor broken!', 'stop', { dy: -8, ms: 1000 }); await wait(e.left ? 260 : 420); continue; }
      if (e.t === 'stopped') { stopped = e.why === 'stone' ? T.atk + T.pierce : e.n; if (e.n) await throwBlow(e.uid); const b = box(cards.get(e.uid).stand); play('shieldHit'); float({ x: b.x, y: b.top + b.h * 0.2 }, e.why === 'stone' ? 'Solid rock!' : [String(e.n), e.why === 'faded' ? ' passes through' : ' stopped'], 'stop', { dy: -20, ms: 1000 }); await wait(130); }
      else if (e.t === 'hit') { await throwBlow(e.uid); if (T.pierce) play('pierce'); whole = T.atk + T.pierce - stopped - cracked; if (!e.n && whole <= 0) continue; const p = struck(e, 'hit'); await wait(170 + 130 * p); if (e.left <= 0) { topple(e.uid); await wait(130); } }
      else if (e.t === 'thorns') { lose(e.n); await wait(170); }
      else if (e.t === 'spill') { const a = cards.get(e.from); const c = cards.get(e.uid); play('slash'); if (a && c) await fly(box(a.stand), box(c.stand), [h('span.amt.s-atk', String(e.n), icon('atk'))], 'blow.big', 230); if (dead) return; const p = struck(e, 'hit'); await wait(170 + 130 * p); if (e.left <= 0) { topple(e.uid); await wait(130); } } // a straight carries on to the next one
      else if (e.t === 'splash') { for (const x of group) struck(x, 'splash'); await wait(230); for (const x of group) if (x.left <= 0) topple(x.uid); if (group.some((x) => x.left <= 0)) await wait(120); }
      else if (e.t === 'heal') { await fly(box(tot.heal.el), box(hpBar.el), amount('heal', `+${e.n}`), 'gain', 220); V.hp += e.n; paintHero(); pop(hpBar.el, 1.04); play('heal'); await wait(60); }
      else if (e.t === 'foe') {
        const c = cards.get(e.uid); c.el.style.zIndex = 5; move(c.stand, [{ transform: 'none' }, { transform: 'translateY(-10px) scale(.97)', offset: 0.25 }, { transform: `translateY(${e.slam || e.fire ? 44 : 30}px) scale(${e.slam || e.fire ? 1.25 : 1.14})`, offset: 0.55, easing: 'ease-out' }, { transform: 'none' }], { duration: e.slam ? 420 : 320, easing: 'ease-in' }); await wait(e.slam ? 210 : crowd > 2 ? 130 : 165);
        if (e.blocked) { shields -= e.blocked; tot.block.b.textContent = Math.max(0, shields); tot.block.n = -1; pop(tot.block.b, 1.4); const b = box(mpBar.el); float({ x: b.x, y: b.top }, [icon('block'), ` ${e.blocked} blocked`], 'held', { dy: -30, ms: 750 }); if (!e.hurt) play('block'); }
        if (e.fire || e.burst) { play('fireball'); shake(screen, 9, 380); move(fireGlow, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 }); } if (e.hurt) lose(e.hurt); c.badge.classList.add('spent'); await wait(crowd > 2 ? 75 : 140); later(300, () => { c.el.style.zIndex = ''; });
      } else if (e.t === 'steal' || e.t === 'drain') { const gold = e.t === 'steal'; const c = cards.get(e.uid); if (gold) V.gold -= e.n; else V.magic -= e.n; paintTop(); paintHero(); play(gold ? 'coin' : 'magic'); await fly(box(gold ? goldB : mpBar.el), box(c.stand), amount(gold ? 'gold' : 'magic', `−${e.n}`), 'take', 260); }
      else if (e.t === 'counter') { const c = cards.get(e.uid); play('slash'); await fly(box(hero), box(c.stand), amount('block', String(e.n)), 'blow', 210); struck(e, 'hit'); await wait(210); if (e.left <= 0) { topple(e.uid); await wait(130); } }
      else if (e.t === 'fall') { let sum = 0; const purse = []; for (const x of group) { topple(x.uid); const c = cards.get(x.uid); if (c && !x.picks) { const b = box(c.stand); float({ x: b.x, y: b.top + 20 }, 'No upgrade', 'stop'); } if (c && x.gold) purse.push(fly(box(c.stand), box(goldB), amount('gold', `+${x.gold}`), 'coin', 360)); if (x.bounty && c) banner('Bounty!', `${x.bounty} extra gold`, 'gold', 900); sum += x.gold; } await (purse.length ? Promise.all(purse) : wait(160)); if (dead) return; if (sum) { play('coins'); V.gold += sum; } paintTop(); V.foes = V.foes.filter((f) => !group.some((x) => x.uid === f.uid)); syncFoes(V.foes); paintFoes(); if (V.foes.length) await wait(130); }
      else if (e.t === 'gone') { // it was not beaten: it burst, or it flew off with its gold
        const c = cards.get(e.uid); const b = c && box(c.stand); const burst = e.why === 'burst'; if (c) { c.el.classList.add('down'); float({ x: b.x, y: b.top + 24 }, burst ? 'Burst!' : 'It got away!', 'stop', { ms: 1000 }); play(burst ? 'fireball' : 'select'); const a = move(c.img, burst ? [{ transform: 'none', opacity: 1, filter: 'brightness(1)' }, { transform: 'scale(1.5)', opacity: 0, filter: 'brightness(4)' }] : [{ transform: 'none', opacity: 1 }, { transform: 'translateY(8px) scale(1.06, .92)', offset: 0.2 }, { transform: 'translate(70%, -190%) rotate(14deg)', opacity: 0.2 }], { duration: burst ? 340 : 620, fill: 'forwards', easing: burst ? 'ease-out' : 'ease-in' }); if (!a) c.img.style.opacity = 0; paintFoes(); await wait(burst ? 380 : 600); if (dead) return; } V.foes = V.foes.filter((f) => f.uid !== e.uid); syncFoes(V.foes); paintFoes(); }
      else if (e.t === 'part') { const q = foe(e.uid); const now = run.foes.find((x) => x.uid === e.uid); if (q && now) { q.part = now.part; q.breathIn = now.breathIn; } V.egg = run.egg && structuredClone(run.egg); paintTop(); paintFoes(); const c = cards.get(e.uid); play('roar'); shake(stage, 10, 460); if (c) pop(c.stand, 1.12);
        { screen.classList.add('laststand'); if (tray) for (const k of E.slotsOn(V)) tray.hop(k); banner('Your last stand!', ['Every die strikes now!', h('small', 'Fire in one turn')], 'gold queen', 2700); chime.chord(8); await wait(calm() ? 700 : 1500); } }
      else if (e.t === 'nest') { V.egg = run.egg && structuredClone(run.egg); paintTop(); const c = cards.get(e.uid); play('growl', RUN.boss); if (c) pop(c.stand, 1.08); banner('Her eggs are hatching!', 'Small copies of those you fought', 'bad queen', 2100); await wait(calm() ? 500 : 1000); }
      else if (e.t === 'hatch') { const f = structuredClone(run.foes.find((x) => x.uid === e.helper)); if (!f) continue; const gold = !!f.traits.flee; V.foes = [...V.foes, f]; V.egg = run.egg && structuredClone(run.egg); const from = box(cards.get(e.uid).stand); syncFoes(V.foes); const c = cards.get(e.helper); c.badge.classList.add('spent'); paintFoes(); paintTop(); const to = box(c.stand); c.stand.style.opacity = 0; await fly({ x: from.x, y: from.y + from.h * 0.2 }, { x: to.x, y: to.top + to.h * 0.7 }, [h('i.bt-egg', { class: gold ? 'gold' : '' })], 'egg', 300); if (dead) return; c.stand.style.opacity = ''; play(gold ? 'coins' : 'summon'); move(c.stand, [{ transform: 'scale(.2)' }, { transform: 'scale(1.18)', offset: 0.6 }, { transform: 'none' }], { duration: 340 }); if (gold) banner(f.name, `${f.traits.flee} gold, if you catch it!`, 'gold', 1500); else float({ x: to.x, y: to.top + 16 }, 'Hatched!', 'stop'); await wait(gold ? 700 : 380); }
      else if (e.t === 'feed') { const f = foe(e.uid); const c = cards.get(e.uid); if (f && c) { f.bonus += e.n; f.fed = (f.fed || 0) + e.n / f.traits.hungry; const b = box(c.stand); float({ x: b.x, y: b.top + b.h * 0.25 }, `Fed! +${e.n}`, 'stop', { dy: -22, ms: 1000 }); paintFoes(); pop(c.stand, 1.12); await wait(260); } }
      else if (e.t === 'regrow') { const mender = group.find((x) => x.by); if (mender && cards.get(mender.by)) { const m = box(cards.get(mender.by).stand); await Promise.all(group.filter((x) => x.by && cards.get(x.uid)).map((x) => fly(m, box(cards.get(x.uid).stand), amount('heal', `+${x.n}`), 'gain', 230))); if (dead) return; } for (const x of group) { const f = foe(x.uid); if (!f) continue; f.hp = x.left; const b = box(cards.get(x.uid).stand); float({ x: b.x, y: b.y }, amount('heal', `+${x.n}`)); } play('heal'); paintFoes(); await wait(200); }
      else if (e.t === 'call') { const f = structuredClone(run.foes.find((x) => x.uid === e.helper)); if (!f) continue; V.foes = [...V.foes, f]; const b = box(cards.get(e.uid).stand); float({ x: b.x, y: b.top + 20 }, 'Spawn!', 'stop'); play('summon'); syncFoes(V.foes, { stride: e.helper }); paintFoes(); cards.get(e.helper).badge.classList.add('spent'); await wait(400); }
      else if (e.t === 'pair') { for (const uid of e.uids) pop(cards.get(uid)?.stand, 1.14); banner('A pair!', [E.pairSays(...e.ids), h('small', 'Beat both for an extra upgrade')], 'duo', 2600); play('summon'); await wait(calm() ? 700 : 1500); }
      else if (e.t === 'both') { banner('Both of them!', 'One extra upgrade', 'gold', 1500); play('level'); await wait(620); }
      else if (e.t === 'open') { V.basics = [...V.basics, e.id]; paintPowers(); const b = powers.querySelector(`.bt-base.${e.id}`); play('level'); pop(b, 1.5); if (loadPrefs().tipsOff) toast(`New: ${BASICS[e.id].name}`); await wait(300); }
      else if (e.t === 'multi') { V.magic = V.maxMagic; paintHero(); banner(MANY[Math.min(4, e.count)], 'Your magic fills up', `row multi r${Math.min(9, 5 + e.count)}`, 1300); chime.chord(5 + e.count); play('level'); shake(screen, 4 + e.count * 2, 320); pop(mpBar.el, 1.08); if (e.n) float(box(mpBar.el), amount('magic', `+${e.n}`), 'gain'); await wait(680); }
      else if (e.t === 'won') await wait(160);
      else if (e.t === 'clear') { V.gold += e.gold; if (e.gold) { banner('Table clear!', `+${e.gold} gold${e.two ? '. Two are coming!' : ''}`, 'gold', e.two ? 1200 : undefined); play('coins'); } paintTop(); await wait(420); }
      else if (e.t === 'full') { V.round = run.round; V.clock = run.clock; paintTop(); paintFoes(); pop(nextBtn, 1.12); await wait(200); }
      else if (e.t === 'breather') { V.clock = run.clock; paintTop(); paintFoes(); pop(nextBtn, 1.12); toast(`A breather! Next in ${plural(e.turns, 'turn')}.`); await wait(260); }
      else if (e.t === 'four') toast('Four! Beat one, or they unite.');
      else if (e.t === 'unite') { V.united = run.united; for (const c of cards.values()) { c.badge.classList.remove('spent'); pop(c.stand, 1.1); } banner('They unite!', [amount('atk', `+${e.n}`), ' until one falls'], 'bad', 1400); play('roar'); paintTop(); paintFoes(); await wait(560); }
      else if (e.t === 'arrive' && e.flat) { await landing(e); if (dead) return; }
      else if (e.t === 'arrive') {
        const f = structuredClone(run.foes.find((x) => x.uid === e.uid)); const act = E.levelOf(run.round) > E.levelOf(V.round); V.foes = [...V.foes, f]; V.united = 0; V.round = run.round; V.next = run.next; V.clock = run.clock; syncFoes(V.foes, { stride: e.uid }); cards.get(e.uid).badge.classList.add('spent'); paintTop(); paintFoes(); mood();
        if (act) { play('growl', f.id); shake(stage, 5, 320); await actTitle(); if (dead) return; }
        if (f.lv === 4) { banner(shortName(f.name), 'A boss joins the fight', 'bad', 1500); play('roar'); shake(stage, 9, 420); await wait(520); } else if (!act) { play('growl', f.id); await wait(310); }
      }
    }
    await gains(); await wait(60);
  }
  // Something that stays until you touch it (Dave). A tap in its first moment does not count: that one was meant to hurry the fight along
  function hold(cls, top, ...kids) {
    const from = performance.now(); bannerEl?.remove(); toastEl?.remove();
    return new Promise((res) => { const el = h(`button.bt-act${cls}`, { type: 'button', onclick: () => { if (performance.now() - from < 500) return; play('click'); el.remove(); res(); } }, h('span.bt-banner.act', ...kids)); screen.append(el); el.firstChild.style.top = `${top}px`; el.style.setProperty('--at', `${top}px`); el.focus({ preventScroll: true }); });
  }
  function actTitle() { const [where, what] = ACTS[E.levelOf(run.round) - 1]; const s = box(stage); return hold('', s.top + s.h * 0.42, h('b', E.actName(run.round)), h('span', where, h('small', what)), h('i', 'Tap to begin')); }
  // Her dare: the whole journey's gold is what you fight her for (Dave: "the boss battle is a fight for the gold"). It comes once you have taken the last cards you won on the way, so the number is the real one
  async function dare() {
    if (dead || !run.sealed || run.dared || run.phase !== 'roll' || !E.bossOf(run)) return; const s = box(stage); const g = run.gold; play('growl', RUN.boss);
    await hold('.dare', s.top + s.h, h('q', g ? 'You took my children\u2019s gold. Now fight me for it!' : 'You bring no gold? Then you came to fight!'), g ? h('strong', icon('gold'), g.toLocaleString('en-US')) : null,
      h('span', 'Beat her, and ', h('em', g ? 'you bring it home.' : 'you win.')), g ? h('span', 'Fall, and she keeps it all.') : null, h('small', 'No more gold will be added to your score.'), h('i', 'Tap to fight'));
    run.dared = true; ctx.save();
  }
  // The last round. She drops out of the sky onto whoever is still standing there: a shadow, a thud, and it is only you and her
  async function landing(e) {
    const rested = () => { if (V.hp === run.maxHp && V.magic === run.maxMagic) return; V.hp = run.maxHp; V.magic = run.maxMagic; paintHero(); play('heal'); pop(hpBar.el, 1.05); pop(mpBar.el, 1.08); float({ x: box(hero).x, y: box(hero).top }, 'Full health and magic!', 'gain', { dy: -34, ms: 1300 }); }; // you meet her fresh
    const under = e.flat.map((uid) => cards.get(uid)).filter(Boolean).map((c) => { const b = box(c.img); const g = h('img.bt-flat', { src: c.img.src, alt: '', style: { left: `${b.x - b.w / 2}px`, top: `${b.top}px`, width: `${b.w}px`, height: `${b.h}px` } }); return { g, x: b.x }; });
    const f = structuredClone(run.foes.find((x) => x.uid === e.uid)); V.foes = [f]; V.round = run.round; V.next = run.next; V.clock = run.clock; V.sealed = true; syncFoes(V.foes); const c = cards.get(e.uid); c.badge.classList.add('spent'); paintTop(); paintFoes(); mood(); fx.append(...under.map((u) => u.g));
    if (calm()) { for (const u of under) u.g.remove(); banner(f.name, ['You have beaten my children.', h('small', 'Now face their mother!')], 'bad queen', 2600); play('roar'); rested(); await wait(700); return; }
    const parts = [c.badge, c.marks, c.life, c.name]; for (const p of parts) p.style.opacity = 0; const drop = box(c.stand); play('growl', f.id); move(c.stand, [{ transform: `translateY(${-(drop.top + drop.h + 40)}px)`, easing: 'cubic-bezier(.6, 0, 1, .6)' }, { transform: 'none' }], { duration: 520 }); move(c.stand.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 520 }); await wait(505); if (dead) return;
    play('bossFall'); shake(screen, 12, 520); shake(stage, 9, 420); move(c.img, [{ transform: 'scale(1.12, .82)' }, { transform: 'scale(.97, 1.05)', offset: 0.5 }, { transform: 'none' }], { duration: 380 });
    for (const { g, x } of under) { const a = move(g, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.35, .07)', opacity: 1, offset: 0.16 }, { transform: 'scale(1.4, .06)', opacity: 1, offset: 0.7 }, { transform: 'scale(1.5, .03)', opacity: 0 }], { duration: 900, fill: 'forwards', easing: 'ease-out' }); (a ? a.finished : Promise.resolve()).then(() => g.remove(), () => g.remove()); }
    if (under.length) float({ x: drop.x, y: drop.top + drop.h + 16 }, 'Squish!', 'dmg', { scale: 1.1, dy: -10 }); await wait(620); if (dead) return;
    for (const p of parts) { p.style.opacity = ''; pop(p, 1.2); } play('roar'); banner(f.name, ['You have beaten my children.', h('small', 'Now face their mother!')], 'bad queen', 2600); await wait(900); if (dead) return; rested(); await wait(500);
  }
  // The Queen is down. The same few seconds as a fall, only this time they are yours: light, coins, and what you made
  async function triumph() {
    busy = true; music.stop?.(); play('win'); screen.classList.add('fallen'); if (!calm()) move(hero.firstChild, [{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.12)' }, { transform: 'none' }], { duration: 520, iterations: 2, easing: 'ease-out' });
    const rain = calm() ? null : h('div.rain', { 'aria-hidden': 'true' }, Array.from({ length: 26 }, (_, i) => h('i', { style: { left: `${(i * 37 + 11) % 100}%`, '--d': `${((i * 13) % 20) / 14}s`, '--t': `${1.5 + ((i * 7) % 10) / 9}s` } }, icon('gold'))));
    fx.append(h('div.bt-end.win', rain, h('h1', 'You win!'), h('p.free', run.gold ? 'You bring the gold home.' : 'The Ember Queen falls.'), run.gold ? h('p.made', icon('gold'), run.gold.toLocaleString('en-US')) : null)); speed = 1; const t0 = performance.now(); while (!dead && speed === 1 && performance.now() - t0 < 3200) await wait(100); if (dead) return; later(0, () => ctx.finish());
  }
  async function fall() { // you were always going to fall; make it land
    busy = true; play('lose'); music.stop?.(); screen.classList.add('fallen'); move(hero.firstChild, [{ transform: 'none' }, { transform: 'rotate(80deg) translateX(10px)', filter: 'grayscale(1)' }], { duration: 500, fill: 'forwards', easing: 'ease-in' });
    fx.append(h('div.bt-end', h('h1', 'You fall'), h('p', `Round ${run.round} of ${run.finish}`), run.gold ? h('p.lost', run.sealed ? 'The Queen keeps your ' : 'You lose your ', amount('gold', run.gold)) : null)); speed = 1; const t0 = performance.now(); while (!dead && speed === 1 && performance.now() - t0 < 1700) await wait(100); if (dead) return; later(0, () => ctx.finish());
  }

  // ---------------------------------------------------------------- sheets: the words behind the marks
  const open = (make) => { play('uiOpen'); return sheet(screen, (close) => h('div.bt-sheet', make(() => { play('uiClose'); close(); }))); };
  const traitRows = (traits, extra = {}, part = 1) => Object.entries(traits).filter(([id]) => (id === 'breath' ? part === 3 : true)).map(([id, n]) => h('li', h('i', mark(id)), h('div', h('b', TRAITS[id].name), h('p', TRAITS[id].text(n)), id === 'armour' && !n ? null : h('p.why', traits.brood && id === 'rage' ? 'Be quick.' : TRAITS[id].aim), extra[id] ? h('p.hot', extra[id]) : null)));
  // A monster's card. Two big numbers (what it has, what it will do to you), its tricks in a few words, and what it pays. No sentence for what a picture already shows
  const tile = (cls, n, label, more) => h(`div.tile.${cls}`, h('b', n), h('span', label), more);
  const beast = (close, { id, name, pays, health, hits, traits, notes = [], btn }) => [h('div.head', h('img', { src: foeArt(id), alt: '' }), h('div', h('h2', name), h('div.pays', pays))), h('div.tiles', health, hits), h('ul.traits', traits), ...notes.filter(Boolean), btn || h('button.btn', { type: 'button', onclick: close }, 'Back')];
  const reward = (gold, ups) => [h('span.chip', amount('gold', gold)), ups ? h('span.chip', plural(ups, 'upgrade')) : h('span.chip.none', 'No upgrade')];
  const comes = (M, hp, plus, traits, name = M.name) => ({ id: M.id, name, health: tile('has', [icon('heal'), String(hp)], 'Health'), hits: tile('hit', `${1 + plus} to ${M.die + plus}`, 'Hits you'), traits: traitRows(traits) }); // one that is still on its way
  function foeSheet(uid) {
    const f = run.foes.find((x) => x.uid === uid); if (!f) return; const howl = E.howlOn(run, f); const n = E.hitOf(run, f); const allowed = !E.mustHit(run).length || E.mustHit(run).includes(f); const rock = E.isRock(f);
    const extra = E.foeNow(f, run); const grew = Math.min(f.bonus, (f.traits.rage || 0) * f.age); const mate = f.mate && run.foes.find((x) => x.uid === f.mate);
    const why = [E.unitedOn(run) ? `United +${E.unitedOn(run)}` : '', howl ? `Howl +${howl}` : '', grew ? `Rage +${grew}` : '', f.fed ? `Fed +${f.traits.hungry * f.fed}` : '', f.fuseIn === 1 ? `Burst +${f.traits.fuse}` : '', f.breathIn === 1 ? `Fire +${f.traits.breath}` : '', f.slamIn === 1 ? 'Slam ×2' : ''].filter(Boolean);
    const adds = rock ? null : h('p.hits', { class: f.traits.pierce ? 'prc' : '' }, always(f, n) ? [redStar(always(f, n)), h('b', '+')] : null, redDie(f.die, f.roll), f.slamIn === 1 ? h('b', '×2') : null);
    open((close) => beast(close, { id: f.id, name: `${f.young && !f.traits.flee ? 'Little ' : ''}${f.name.replace(/^The /, f.young ? '' : 'The ')}`, pays: f.last ? h('span.chip', run.sealed && run.gold ? ['Beat her and keep ', amount('gold', run.gold)] : 'Beat her and you win!') : f.traits.flee ? reward(f.traits.flee, 0) : f.helper ? h('span.chip.none', 'No gold, no upgrade') : reward(f.gold + f.carried + run.purse + (f.bountyLeft ? f.traits.bounty || 0 : 0), RUN.picks[f.lv - 1]),
      health: tile('has', [icon('heal'), String(f.hp)], `of ${f.maxHp} health`), hits: tile('hit', rock ? '0' : String(n), rock ? 'Solid rock this turn' : 'Hits you this turn', adds), traits: traitRows(f.traits, extra, f.part),
      notes: [why.length ? h('p.adds', why.map((t) => h('span.chip', t))) : null, mate ? h('p.mates', `A pair with ${theName(mate)}. Beat both for an extra upgrade.`) : f.alone ? h('p.mates', 'Its partner has fallen. Beat this one for an extra upgrade.') : null],
      btn: run.target !== uid && allowed ? h('button.btn.main', { type: 'button', onclick: () => { close(); tapFoe(uid); } }, 'Attack this one') : null }));
  }
  const ladder = (now) => h('div.bt-ladder', Object.entries(STRAIGHT).map(([k, n]) => h('div', { class: +k === now ? 'on' : '' }, h('span', k), h('b', `+${n}`))));
  function comboSheet() { const now = plan?.T.combos.find((x) => x.kind === 'straight'); open((close) => [h('h2', 'Combos'), h('p.way2', 'Three the same across', amount('atk', `+${TRIPLE}`)), h('p.way2', 'Three the same down', amount('block', `+${TRIPLE}`)), h('p.way2', 'Numbers in a row, anywhere on the dice grid', icon('atk')), ladder(now?.length), h('button.btn', { type: 'button', onclick: close }, 'Back')]); }
  function eggSheet() { const M = MONSTERS[run.egg.id]; const gold = !!M.traits.flee; const hp = gold ? M.hp : Math.ceil(M.hp * RUN.brood.size); const traits = gold ? M.traits : { ...M.traits, ...(M.traits.fuse ? { fuse: M.traits.fuse + RUN.brood.fuse } : {}) };
    open((close) => beast(close, { ...comes(M, hp, gold ? 0 : RUN.brood.hit, traits, gold ? M.name : `Little ${M.name.replace(/^The /, '')}`), pays: [h('span.chip.when', run.egg.in <= 1 ? 'Hatches next turn' : `Hatches in ${run.egg.in} turns`), gold ? h('span.chip', amount('gold', M.traits.flee)) : null] })); }
  const mateOf = (s) => (s.mate?.uid && s.mate.id === s.next ? s.foes.find((f) => f.uid === s.mate.uid) : null); // the one on the table that the next one belongs with
  function nextSheet() {
    if (busy) return; if (!run.next && run.egg) { eggSheet(); return; } if (!run.next) { const q = E.bossOf(run); if (q) foeSheet(q.uid); return; } const M = MONSTERS[run.next]; const full = isFull(run); const last = M.id === RUN.boss; const when = plural(run.clock, 'turn'); const mate = mateOf(run);
    open((close) => beast(close, { ...comes(M, E.healthOf(M.id, run.round + 1), E.hitPlus(M.id, run.round + 1), M.traits), pays: h('span.chip.when', full ? 'Waiting for room' : run.clock == null ? 'Comes when this one falls' : `Comes in ${when}`), notes: [
      mate ? h('p.mates', `A pair with ${theName(mate)}. Beat both for an extra upgrade.`) : null, last ? h('p.mates', `${run.foes.length ? 'She squishes everyone left. ' : ''}Then you fight her for the gold you carry.`) : E.levelOf(run.round + 1) > E.levelOf(run.round) ? h('p.mates', `${E.actName(run.round + 1)}: tougher monsters.`) : null,
      !full ? null : h('p.warn', `The table is full. They hit ${RUN.cap * RUN.unite} harder each turn until one falls.`)] }));
  }
  function dieSheet(k) {
    const d = run.dice[k]; if (!d) { toast(emptyWord(k)); return; } let text = '';
    const H = HEART[run.heart]; const L = LANES.find((x) => x.hand === k);
    if (d.weapon) { const W = WEAPONS[d.weapon]; text = `${W.line} Roll red and it hits. Roll blue and it blocks. The hand below follows it.${d.metal >= 0 ? ` Its small icon pays ${W.per} ${SYMS[W.sym].name}.` : ''}`; } else if (d.talent) text = `Pays its number in ${SYMS[TALENTS[d.talent].sym].name}.`; else if (k === 'C') text = `The heart has no power of its own. It boosts your other dice. A 1, 2, 3 or 4 boosts every die showing that symbol: +${H.white} each. A 5 boosts every blue side you roll, and a 6 every red side: +${H.colour} each.`;
    else if (L) { const w = run.dice[L.weapon]; const v = run.phase === 'shape' && run.board?.[k]; const does = strengthOf(run.dice, L, v && run.board[L.weapon]) === 'atk' ? 'Attack' : 'Shields'; text = `${w ? `Adds its number to the weapon above it, your ${WEAPONS[w.weapon].name}. ${v ? `This ${v} is +${v} ${does}.` : 'Red adds Attack, blue adds Shields.'}` : `No weapon above it, so it punches. ${v ? `This ${v} is ${v} Attack.` : 'Its number is Attack.'}`} It pays its symbol too${v ? `: ${v} ${SYMS[whiteSym(v)].name}` : ''}. When the heart shows that symbol, it boosts this die by ${H.white}.`; } else text = `Pays its number in its symbol. When the heart shows the same symbol, it boosts this die by ${H.white}.`;
    open((close) => [h('h2', dieName(d, k)), h('p.sum', `${dieName(d, k) === SLOT_NAME[k] ? (k === 'C' ? 'A' : 'A white') : `${SLOT_NAME[k]}, a`} d${d.size}.${ROLE[k] === 'body' || ROLE[k] === 'hand' ? ' The same die in all four places.' : ''}`), h('div.strip', faceStrip(d, { slot: k })), h('p', text), h('button.btn', { type: 'button', onclick: close }, 'Back')]);
  }
  function mendSheet() { const i = E.basicInfo(run, 'mend'); open((close) => [h('h2', i.name), h('p.does', h('span.word.s-magic', amount('magic', i.cost), 'Magic'), h('span.word.s-heal', amount('heal', `+${BASICS.mend.heal}`), 'health')), h('p', BASICS.mend.how), i.ok ? h('button.btn.main', { type: 'button', onclick: () => { close(); tapMend(powers.querySelector('.bt-base.mend'), true); } }, 'Heal') : h('p.warn', `${i.why}.`), h('button.btn', { type: 'button', onclick: close }, 'Back')]); }
  // Down on the left, up on the right, and under each what it would change
  function heartSheet() {
    const i = E.basicInfo(run, 'heart'); const now = run.board?.C; const T = now ? E.tally(run) : null; const die = run.dice['C'];
    const way = (dir, close) => {
      const v = E.heartTo(run, dir); const word = dir > 0 ? 'Up' : 'Down'; if (v == null) return h('div.way.none', h('b', word), h('p', now ? `${now} is the ${dir > 0 ? 'top' : 'lowest'}` : ''));
      const N = E.tally(run, { ...run.board, C: v }); const diff = TOTALS.map((k) => [k, N[k] - T[k]]).filter(([, n]) => n);
      return h('button.way', { type: 'button', disabled: !i.ok, 'aria-label': `${word} to ${v}`, onclick: () => { close(); turn(dir); } }, h('b', `${word} to ${v}`), dieEl(die, v, { px: 66, slot: 'C' }), h('span.diff', diff.length ? diff.map(([k, n]) => amount(k, n > 0 ? `+${n}` : `−${-n}`)) : h('small', 'No change')));
    };
    open((close) => [h('h2', i.name), h('p', `Costs ${i.cost} magic, once a turn.`), i.ok ? null : h('p.warn', `${i.why}.`), now ? h('div.ways', way(-1, close), way(1, close)) : h('div.strip', faceStrip(die, { slot: 'C' })), h('button.btn', { type: 'button', onclick: close }, 'Back')]);
  }
  function powerSheet(id) { const i = E.powerInfo(run, id); open((close) => [h('div.head', h('i.art', { style: { backgroundImage: `url(${powerArt(id)})` } }), h('div', h('h2', i.name.replace(/ (\d)$/, '\u00a0$1')), h('p.sum', `Costs ${i.cost} magic, once a turn.`))), h('p.does', payEls(i, true)), h('p', POWERS[id].how), i.ok ? h('button.btn.main', { type: 'button', onclick: () => { close(); tapPower(id, powers.querySelectorAll('.bt-power')[run.powers.findIndex((p) => p.id === id)], true); } }, 'Use it') : h('p.warn', `${i.why}.`), h('button.btn', { type: 'button', onclick: close }, 'Back')]); }
  const WHY = { triple: 'Three the same', straight: 'Straight', power: 'Powers', heart: 'Heart' };
  function totalsSheet() {
    if (busy || !plan) return; const T = plan.T; const rows = TOTALS.filter((k) => T[k]).map((k) => { const by = new Map(); for (const x of T.from) if (x.sym === k) { const w = x.why === 'heart' ? 'Heart' : x.why === 'last' ? 'Every die strikes' : x.slot ? (ROLE[x.slot] === 'weapon' || ROLE[x.slot] === 'talent' ? dieName(run.dice[x.slot], x.slot) : SLOT_NAME[x.slot]) : WHY[x.why] || x.why; by.set(w, (by.get(w) || 0) + x.n); } return h('li', h('i', amount(k, T[k])), h('div', h('b', SYMS[k].name), h('p', [...by].map(([w, n]) => `${w} ${n}`).join(', ')))); });
    open((close) => [h('h2', 'What your dice pay'), h('ul.traits.wide', rows), h('button.btn', { type: 'button', onclick: close }, 'Back')]);
  }
  function diceSheet() { open((close) => [h('h2', 'My dice'), h('div.mine', E.slotsOn(run).map((k) => { const d = run.dice[k]; const n = dieName(d, k); return h('div', h('p', h('b', n), h('small', `${n === SLOT_NAME[k] ? '' : `${SLOT_NAME[k]}, `}d${d.size}`)), faceStrip(d, { slot: k })); })), h('button.btn', { type: 'button', onclick: close }, 'Back')]); }
  function menuSheet() {
    if (busy) return; const label = () => (isMuted() ? 'Sound is off' : 'Sound is on'); const snd = h('button.btn', { type: 'button', onclick: () => { setMuted(!isMuted()); snd.textContent = label(); play('click'); mood(); } }, label());
    const tipWord = () => (loadPrefs().tipsOff ? 'Tips are off' : 'Tips are on'); const tip = h('button.btn', { type: 'button', onclick: () => { savePrefs(loadPrefs().tipsOff ? { tipsOff: false, tips: [] } : { tipsOff: true }); tip.textContent = tipWord(); play('click'); } }, tipWord()); // turned on again, they start from the first
    open((close) => [h('h2', 'Pause'), snd, h('button.btn', { type: 'button', onclick: () => { close(); diceSheet(); } }, 'My dice'), tip, h('button.btn', { type: 'button', onclick: () => { play('click'); ctx.home(); } }, 'Save and leave'), h('button.btn.main', { type: 'button', onclick: close }, 'Back to the fight')]);
  }

  // ---------------------------------------------------------------- tips: one small thing, the first time it happens to you, in your own numbers
  // Never two in one turn, each only once, and they can be turned off on the tip itself or in the menu.
  let tipTurn = 0;
  function tips() {
    if (busy || dead || !plan || run.phase !== 'shape' || tipTurn === run.turn || screen.querySelector('.bt-guide')) return; const prefs = loadPrefs(); if (prefs.tipsOff) return;
    const B = run.board; const T = plan.T; const lit = T.from.filter((x) => x.why === 'heart').map((x) => x.slot); const hs = HEART_SYM[B.C]; const adds = heartAdds(run.heart, B.C); const base = (id) => powers.querySelector(`.bt-base.${id}`); const strike = run.powers[0]?.id === 'strike' ? E.powerInfo(run, 'strike') : null;
    const line = [['NW', 'N', 'NE'], ['W', 'C', 'E'], ['SW', 'S', 'SE'], ['NW', 'W', 'SW'], ['N', 'C', 'S'], ['NE', 'E', 'SE']].map((l, i) => ({ l, across: i < 3 })).find(({ l }) => { if (!l.every((k) => run.dice[k])) return false; const odd = l.find((k) => l.filter((x) => B[x] === B[k]).length === 1); const v = B[l.find((k) => k !== odd)]; return new Set(l.map((k) => B[k])).size === 2 && run.dice[odd].size >= v && !E.isWebbed(run, odd); }); const twin = line && line.l.map((k) => B[k]).sort((a, b) => a - b)[1];
    const seen = prefs.tips || []; const wide = [...new Set(T.from.filter((x) => x.sym === 'splash' && x.slot).map((x) => x.slot))]; const row = T.combos.find((x) => x.kind === 'straight'); const same = T.combos.find((x) => x.kind === 'triple'); const total = (sym) => WHITE.reduce((a, k) => a + (whiteSym(B[k]) === sym ? B[k] : 0), 0);
    const about = (f) => Object.keys(f.traits).find((id) => !seen.includes(`foe-${id}`) && !(id === 'breath' && f.part !== 3)); const crowd = [...new Map(run.foes.map((f) => [f.id, f])).values()].slice(0, 3); const fresh = run.foes.find(about); const news = fresh && about(fresh);
    const hitter = run.foes.filter((f) => f.bonus > 0 && !E.isRock(f)).map((f) => cards.get(f.uid)).find((c) => c && !c.badge.classList.contains('off')); // one that will really hit you
    const why = (f) => { const [id, n] = Object.entries(f.traits)[0] || []; return id ? [`${TRAITS[id].text(n)} `, h('em', TRAITS[id].aim)] : 'No tricks.'; };
    const wall = run.foes.find((f) => f.traits.armour && !f.helper);
    const tip = [ // a few words each: nobody reads more in the middle of a fight (Dave: "say less")
      { id: 'spill', when: !!plan.pv.spill, at: [cards.get(plan.pv.spill?.uid)?.el], name: 'Your straight carries over!', say: ['The extra ', amount('atk', plan.pv.spill?.n || 0), ' hits the next monster. ', h('em', 'Only a straight does that.')] },
      { id: `run${row?.length}`, when: !!row, at: row?.slots, name: `${row?.length} in a row!`, say: seen.includes('spill') ? [`A straight is bonus Attack.`] : ['A straight is bonus Attack. ', h('em', 'Extra damage hits the next monster.')], more: () => ladder(row.length) },
      { id: 'goal', when: run.turn > 1, at: [roundB.parentNode], name: 'Beat the Ember Queen', say: [`She comes in round ${run.finish}. Spend gold to get stronger. `, h('em', 'What you bring home is your score.')] },
      { id: 'hits', when: !!hitter, at: [hitter?.badge], name: 'How hard it hits', say: ['Add the star and the die. ', h('em', 'Shields stop it.')] },
      { id: 'fists', when: !run.dice.NW && !run.dice.NE, at: ['W', 'E'], name: 'Your hands punch', say: [h('b', `${B.W}\u00a0+\u00a0${B.E}`), '\u00a0is\u00a0', amount('atk', B.W + B.E), `. Want more? Tap up to ${ROLLS.most} dice to reroll.`] },
      { id: 'same', when: !!same, at: same?.slots, name: `Three ${same?.of}s!`, say: ['Across: ', amount('atk', `+${TRIPLE}`), '. Down: ', amount('block', `+${TRIPLE}`), '.'] },
      { id: 'light', when: lit.length && B.C <= 4, at: ['C', ...lit], name: 'Your heart boosts', say: [`Dice that match it get `, amount(hs, `+${adds}`), ' each.'] },
      { id: 'strike', when: !!strike?.ok, at: [powers.querySelector('.bt-power')], name: `${POWERS.strike.name} is ready`, say: [amount('magic', strike?.cost), ' buys ', amount('atk', `+${strike?.pay.atk}`), '. Tap it, or save up.'] },
      { id: 'white', when: true, at: WHITE, name: 'Every white die pays', say: ['This roll: ', ['heal', 'pierce', 'magic', 'gold'].filter(total).map((sym, i) => [i ? ', ' : '', amount(sym, total(sym))]), '.'] },
      { id: 'turn', when: run.basics.includes('heart'), at: [base('heart'), 'C'], name: `New: ${BASICS.heart.name}`, say: [amount('magic', BASICS.heart.cost), ' moves it up or down one, to boost other dice.'] },
      { id: 'mend', when: E.basicInfo(run, 'mend').ok && run.hp < run.maxHp * 0.85, at: [base('mend')], name: 'You can heal', say: [amount('magic', BASICS.mend.cost), ' buys ', amount('heal', `+${BASICS.mend.heal}`), '.'] },
      { id: 'plate', when: !!wall, at: [cards.get(wall?.uid)?.el], name: 'Only Pierce breaks armor', say: ['Attack does nothing until you do. ', amount('pierce', wall?.traits.armour || 0), ' breaks it for good. ', h('em', 'White 2s and 6s are Pierce.')], also: ['foe-armour'] },
      { id: 'aim', when: run.foes.length > 1 && !E.mustHit(run).length, at: [stage], name: 'Who do you hit first?', say: ['Tap one to aim at it.'], more: () => h('ul.who', crowd.map((f) => h('li', h('img', { src: foeArt(f.id), alt: '' }), h('p', h('b', shortName(f.name)), why(f))))), also: crowd.map((f) => `foe-${Object.keys(f.traits)[0]}`) },
      { id: 'double', when: run.foes.length > 1 && wide.length, at: wide, name: 'Splash hits the rest', say: [amount('splash', T.splash), ' to everyone but your target. ', h('em', 'Beat two at once and your magic fills up.')] },
      { id: 'strong', when: lit.length && B.C > 4, at: ['C', ...lit], name: hs === 'atk' ? 'A 6 boosts attack' : 'A 5 boosts defense', say: [`Every ${hs === 'atk' ? 'red' : 'blue'} side gets `, amount(hs, `+${adds}`), '.'] },
      { id: `foe-${news}`, when: !!news, at: fresh ? [cards.get(fresh.uid).el] : [], name: fresh && shortName(fresh.name), say: news ? [`${TRAITS[news].text(fresh.traits[news])} `, h('em', TRAITS[news].aim)] : '' },
      { id: 'three', when: !!line && run.freeLeft > 0, at: line?.l, name: 'So close', say: [`One more ${twin} makes three: `, amount(line?.across ? 'atk' : 'block', `+${TRIPLE}`), '.'] },
    ].find((t) => t.when && !seen.includes(t.id)); if (!tip) return; tipTurn = run.turn; const top = typeof tip.at[0] !== 'string' && stage.contains(tip.at[0]); // about the monsters: the words go just under them, over the dice
    const S = screen.getBoundingClientRect(); const rect = (k) => { const el = typeof k === 'string' ? cells[k].el : k; const all = [el, el.querySelector?.('.hit')].filter(Boolean).map((x) => x.getBoundingClientRect()); const m = (how, side) => Math[how](...all.map((x) => x[side])); return [m('min', 'left') - S.left, m('min', 'top') - S.top, m('max', 'right') - S.left, m('max', 'bottom') - S.top]; }; const o = 4; const r = 14; const low = top ? rect(stage)[3] : Math.max(...SLOTS.map((k) => rect(k)[3])); const high = rect('N')[1];
    const holes = tip.at.map(rect).map(([x, y, x2, y2]) => `M${x - o + r} ${y - o}H${x2 + o - r}q${r} 0 ${r} ${r}V${y2 + o - r}q0 ${r} ${-r} ${r}H${x - o + r}q${-r} 0 ${-r} ${-r}V${y - o + r}q0 ${-r} ${r} ${-r}z`);
    const dark = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); dark.setAttribute('aria-hidden', 'true');
    dark.innerHTML = `<mask id="g-see" maskUnits="userSpaceOnUse" x="0" y="0" width="${S.width}" height="${S.height}"><rect width="100%" height="100%" fill="#fff"/><path d="${holes.join('')}"/></mask><rect width="100%" height="100%" fill="rgba(5,3,10,.72)" mask="url(#g-see)"/>${holes.map((d) => `<path class="ring" d="${d}"/>`).join('')}`;
    const done = (more) => { savePrefs({ tips: [...(loadPrefs().tips || []), tip.id, ...(tip.also || [])], ...more }); play('click'); el.remove(); };
    const card = h('div.card', { class: high > S.height - low && !top ? 'up' : '' }, h('h3', tip.name), h('p', tip.say), tip.more?.() || null, h('div.go', h('button.skip', { type: 'button', onclick: () => done({ tipsOff: true }) }, 'Turn off tips'), h('button.btn.main', { type: 'button', onclick: () => done() }, 'Got it')));
    const el = h('div.bt-guide', { role: 'dialog', 'aria-label': tip.name, style: { '--low': `${low + 12}px`, '--high': `${high - 12}px` } }, dark, card); screen.append(el); const spill = card.getBoundingClientRect().bottom - S.bottom + 6; if (spill > 0) card.style.top = `calc(var(--low) - ${Math.ceil(spill)}px)`; // never off the bottom
  }

  // ---------------------------------------------------------------- begin, or carry on
  fitScreen(); refresh(); for (const id of [run.next, RUN.boss, ...run.foes.map((f) => MONSTERS[f.id].helper)]) if (id) new Image().src = foeArt(id);
  if (run.round === 1 && run.turn <= 1 && run.phase === 'roll') later(350, actTitle); else later(350, dare);
  if (run.phase === 'over' || run.phase === 'deck' || run.phase === 'card') { busy = true; later(0, settle); }
  return { destroy() { dead = true; ro.disconnect(); tray?.destroy(); for (const w of waits) clearTimeout(w.id); for (const id of timers) clearTimeout(id); for (const a of moving) a.cancel(); waits.clear(); timers.clear(); moving.clear(); screen.remove(); } };
}
