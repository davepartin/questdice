// Small shared pieces for every Survivor screen: making elements, icons, pictures, sheets and sounds. No rules in here.
import { sfx, music, isMuted, setMuted } from '../../js/audio.js';
import { SYMS, WEAPONS, TALENTS, POWERS, METALS, metalName, ROLE } from './data.js';

// h('button.btn.main', { onclick, disabled }, 'Fight', icon('atk'))
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'); const el = document.createElement(name || 'div'); if (cls.length) el.className = cls.join(' ');
  if (props && (props instanceof Node || typeof props !== 'object' || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'class') el.classList.add(...String(v).split(' ').filter(Boolean)); else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) a.startsWith('--') ? el.style.setProperty(a, b) : (el.style[a] = b); else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(9)) if (c != null && c !== false) el.append(c); return el;
}
// Plain, bold icon shapes on a 24 x 24 grid. The seven symbols are the ones on the dice in the original QuestDice (js/gfx/dice/faces.js):
// one shape and one colour for each meaning, the same on a die, a card, a total and a sentence.
export const ICON = {
  atk: 'M12 0.48L14.21 6.67L20.14 3.86L17.33 9.79L23.52 12L17.33 14.21L20.14 20.14L14.21 17.33L12 23.52L9.79 17.33L3.86 20.14L6.67 14.21L0.48 12L6.67 9.79L3.86 3.86L9.79 6.67Z',
  block: 'M0.96 0.96L12 3.6L23.04 0.96V11.04C23.04 17.76 17.76 21.6 12 23.52C6.24 21.6 0.96 17.76 0.96 11.04Z',
  pierce: 'M12 0.72L22.56 11.04H16.03V23.28H7.97V11.04H1.44Z',
  magic: 'M12 1.44L23.04 21.6H0.96Z',
  heal: 'M8.26 1.92H15.74V8.26H22.08V15.74H15.74V22.08H8.26V15.74H1.92V8.26H8.26Z',
  gold: 'M12 1.4a10.6 10.6 0 1 0 0 21.2 10.6 10.6 0 0 0 0-21.2z',
  splash: 'M10.87 22.49L4.94 14.93L3.26 16.25L2.83 9.86L8.93 11.81L7.22 13.15L13.13 20.71ZM10.56 21.6L10.56 12L8.4 12L12 6.72L15.6 12L13.44 12L13.44 21.6ZM10.87 20.71L16.78 13.15L15.07 11.81L21.17 9.86L20.74 16.25L19.06 14.93L13.13 22.49ZM14.16 21.6A2.16 2.16 0 1 1 14.16 21.58Z',
  reroll: 'M12 4a8 8 0 0 1 7.400 5H16v3h8V4h-3v2.700A11 11 0 0 0 1 12h3a8 8 0 0 1 8-8zm8 8a8 8 0 0 1-15.400 3H8v-3H0v8h3v-2.700A11 11 0 0 0 23 12z',
  skull: 'M12 1.500C6.500 1.500 2.500 5.400 2.500 10.500c0 3.300 1.600 5.700 4 7.200V21a1.500 1.500 0 0 0 1.500 1.500h8a1.500 1.500 0 0 0 1.500-1.500v-3.300c2.400-1.500 4-3.900 4-7.200 0-5.100-4-9-9.500-9zM8.300 13.500a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600zm7.400 0a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600z',
  heart: 'M12 21.500C5 16 1.500 12.200 1.500 8A5.500 5.500 0 0 1 12 5.600 5.500 5.500 0 0 1 22.500 8C22.500 12.200 19 16 12 21.500Z',
  star: 'M12 .6 15 9 23.4 12 15 15 12 23.4 9 15 .6 12 9 9Z',
  close: 'M5 3 3 5l7 7-7 7 2 2 7-7 7 7 2-2-7-7 7-7-2-2-7 7z',
};
export function icon(name, cls = '') { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', `ico${SYMS[name] ? ` s-${name}` : ''}${cls ? ` ${cls}` : ''}`); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path fill-rule="evenodd" d="${ICON[name] || ''}"/>`; return s; }
// "7 [sword]" as one tight group, coloured
export const amount = (sym, n) => h('span', { class: `amt s-${sym}` }, String(n), icon(sym));

const A = new URL('../../assets/', import.meta.url).href; // found from this file, so the same screens work from the main address and from survivor/
export const foeArt = (id) => `${A}miniatures/${id}.webp`;
export const heroArt = (look = 'knight-blue') => `${A}miniatures/${look}.webp`;
export const HERO_LOOKS = ['knight-blue', 'knight-crimson', 'knight-green', 'knight'];
export const weaponArt = (id, metal = 0) => (id === 'staff' ? `${A}cards/weapons/staff-wide.webp` : `${A}cards/weapons/${WEAPONS[id].art}-${METALS[Math.max(0, metal)].toLowerCase()}-512.webp`); // the staff picture is wide (960 x 420) with its own dark background
// ... so on the dice grid, where it is thumbnail size, the staff is drawn
const STAFF = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 93 58 41" stroke="#2a1a10" stroke-width="11"/><path d="M14 93 58 41" stroke="#9b7450" stroke-width="7"/><path d="M58 41C48 30 52 12 68 7M58 41c13 8 30 2 34-14" stroke="#2a1a10" stroke-width="10"/><path d="M58 41C48 30 52 12 68 7M58 41c13 8 30 2 34-14" stroke="#9b7450" stroke-width="6"/><path d="M33 64l9 7M38 58l9 7" stroke="#2a1a10" stroke-width="3"/></g><path d="M82 9 86 24 73 36 63 28 68 15z" fill="#8fd0ff" stroke="#10233c" stroke-width="3" stroke-linejoin="round"/><path d="M82 9 73 23 63 28M73 23 86 24M73 23v13" fill="none" stroke="#eaf7ff" stroke-width="2"/></svg>')}`;
export const powerArt = (id) => `${A}cards/magic/${POWERS[id].art}.webp`;
export const bgArt = (name) => `${A}bg/${name}.webp`;

// The playmat of the dice grid (Dave): what each of the nine places is, in a picture and a word. You see it before you throw, the dice land on it, and
// it is the same picture on the screen that explains the grid. d: the die that belongs there, if you have one yet; without one the place is faint.
// It is quiet on purpose (Dave): the dice are what should catch the eye, and the heart looks like the other eight.
const PART = { N: ['head', 'Head'], W: ['left-hand', 'Hand'], E: ['right-hand', 'Hand'], S: ['feet', 'Feet'] };
const art = (src) => h('img', { src, alt: '', draggable: 'false' }); const short = { tower: 'Tower', axe: 'Axe' };
export function matEl(slot, d) {
  const role = ROLE[slot]; const weapon = role === 'weapon' && (d?.weapon || (slot === 'NW' ? 'sword' : 'shield'));
  const [pic, word] = weapon ? [art(weapon === 'staff' ? STAFF : weaponArt(weapon, d?.metal ?? 0)), d ? short[weapon] || WEAPONS[weapon].name : 'Weapon'] : role === 'talent' ? [icon(d ? TALENTS[d.talent].sym : 'star'), d ? TALENTS[d.talent].name.replace(' Die', '') : 'Talent'] : role === 'heart' ? [icon('heart'), 'Heart'] : [art(`${A}dice/mat/${PART[slot][0]}.webp`), PART[slot][1]];
  return h('span', { class: `mat ${role}${d ? '' : ' empty'}` }, pic, h('small', word), d && role !== 'heart' && (d.size > 4 || d.metal >= 0) ? h('i.sz', d.metal >= 0 ? [h('b', { class: `m${d.metal}` }, metalName(d.metal)), ' '] : null, `d${d.size}`) : null);
}

// sheet(root, content | (close) => content) -> close(). Slides up; tapping outside closes it.
// Only a touch that began on the dark part closes a card, not the finger that held a monster to open it
export function sheet(root, make, { onclose } = {}) { let began = false; const back = h('div.sheet-back', { onpointerdown: (e) => { began = e.target === back; }, onclick: (e) => { if (e.target === back && began) close(); } }); const close = () => { if (!back.isConnected) return; back.remove(); onclose?.(); }; back.append(h('div.sheet', typeof make === 'function' ? make(close) : make)); root.append(back); return close; }
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// The game's own synthesised sounds: play('dieHit', ...). Names are the keys of sfx in js/audio.js; an unknown name is simply silent.
export const play = (name, ...args) => { try { sfx[name]?.(...args); } catch { /* sound never stops the game */ } };
export { music, isMuted, setMuted };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
