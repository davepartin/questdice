// Small shared pieces for every Survivor screen: making elements, icons, pictures, sheets and sounds. No rules in here.
import { sfx, music, isMuted, setMuted } from '../../js/audio.js';
import { SYMS, WEAPONS, POWERS, METALS } from './data.js';

// h('button.btn.main', { onclick, disabled }, 'Fight', icon('atk'))
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'); const el = document.createElement(name || 'div'); if (cls.length) el.className = cls.join(' ');
  if (props && (props instanceof Node || typeof props !== 'object' || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'class') el.classList.add(...String(v).split(' ').filter(Boolean)); else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) a.startsWith('--') ? el.style.setProperty(a, b) : (el.style[a] = b); else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(9)) if (c != null && c !== false) el.append(c); return el;
}
// Plain, bold icon shapes on a 24 x 24 grid.
export const ICON = {
  atk: 'M20.5 2 9 12.2l2.8 2.8L22 3.5V2zM7.6 13.6 5 16.2l-1.4-1.4-1.4 1.4 2.3 2.3L2 21l1 1 2.5-2.5 2.3 2.3 1.4-1.4L7.8 19l2.6-2.6z',
  block: 'M12 1.5 3 5v6.5c0 5.3 3.8 9.3 9 11 5.2-1.7 9-5.7 9-11V5z',
  pierce: 'M12 1 7.5 9.5H10V23h4V9.5h2.5z',
  magic: 'M12 1c.9 6.4 4.6 10.1 11 11-6.4.9-10.1 4.6-11 11-.9-6.4-4.6-10.1-11-11C7.400 11.100 11.100 7.400 12 1z',
  heal: 'M12 22C5 16.500 1.500 12.900 1.500 8.300 1.500 5 4 2.500 7.200 2.500c1.900 0 3.700.9 4.800 2.400 1.100-1.500 2.900-2.400 4.800-2.400C20 2.500 22.500 5 22.500 8.300c0 4.600-3.500 8.200-10.500 13.700z',
  gold: 'M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM12 4.700a7.300 7.300 0 1 1 0 14.600 7.300 7.300 0 0 1 0-14.600zM12 6.700a5.300 5.300 0 1 0 0 10.600 5.300 5.300 0 0 0 0-10.600z', // a plain coin
  splash: 'M12 1.500 14.300 8 21 5.500 17.300 11.500 23 15.300 16.200 15.600 16.500 22.500 12 17.300 7.500 22.500 7.800 15.600 1 15.300 6.700 11.500 3 5.500 9.700 8z',
  reroll: 'M12 4a8 8 0 0 1 7.400 5H16v3h8V4h-3v2.700A11 11 0 0 0 1 12h3a8 8 0 0 1 8-8zm8 8a8 8 0 0 1-15.400 3H8v-3H0v8h3v-2.700A11 11 0 0 0 23 12z',
  skull: 'M12 1.500C6.500 1.500 2.500 5.400 2.500 10.500c0 3.300 1.600 5.700 4 7.200V21a1.500 1.500 0 0 0 1.500 1.500h8a1.500 1.500 0 0 0 1.500-1.500v-3.300c2.400-1.500 4-3.900 4-7.200 0-5.100-4-9-9.500-9zM8.300 13.500a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600zm7.400 0a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600z',
  close: 'M5 3 3 5l7 7-7 7 2 2 7-7 7 7 2-2-7-7 7-7-2-2-7 7z',
};
export function icon(name, cls = '') { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', `ico${SYMS[name] ? ` s-${name}` : ''}${cls ? ` ${cls}` : ''}`); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path fill-rule="evenodd" d="${ICON[name] || ''}"/>`; return s; }
// "7 [sword]" as one tight group, coloured
export const amount = (sym, n) => h('span', { class: `amt s-${sym}` }, String(n), icon(sym));

const A = '../assets/';
export const foeArt = (id) => `${A}miniatures/${id}.webp`;
export const heroArt = (look = 'knight-blue') => `${A}miniatures/${look}.webp`;
export const HERO_LOOKS = ['knight-blue', 'knight-crimson', 'knight-green', 'knight'];
export const weaponArt = (id, metal = 0) => (id === 'staff' ? `${A}cards/weapons/staff-wide.webp` : `${A}cards/weapons/${WEAPONS[id].art}-${METALS[metal].toLowerCase()}-512.webp`); // the staff picture is wide (960 x 420) with its own dark background
export const powerArt = (id) => `${A}cards/magic/${POWERS[id].art}.webp`;
export const bgArt = (name) => `${A}bg/${name}.webp`;

// sheet(root, content | (close) => content) -> close(). Slides up; tapping outside closes it.
export function sheet(root, make, { onclose } = {}) { const back = h('div.sheet-back', { onclick: (e) => { if (e.target === back) close(); } }); const close = () => { if (!back.isConnected) return; back.remove(); onclose?.(); }; back.append(h('div.sheet', typeof make === 'function' ? make(close) : make)); root.append(back); return close; }
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// The game's own synthesised sounds: play('dieHit', ...). Names are the keys of sfx in js/audio.js; an unknown name is simply silent.
export const play = (name, ...args) => { try { sfx[name]?.(...args); } catch { /* sound never stops the game */ } };
export { music, isMuted, setMuted };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
