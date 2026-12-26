// How a die looks, and how it rolls. The real thing is the solid 3D die of dice3d.js; a phone that cannot draw those gets the flat ones made
// here in SVG (coloured by css/dice.css), which say exactly the same.
//
//   await readyDice()                                          -> true when the solid dice are ready. Ask once, at the start
//   specOf(die, slot)                                          -> what is painted on a die, for dice3d.js
//   dieEl(die, value = null, { px = 64, slot, pay = true })    -> element.  value null: a solid die shows its best number, a flat one its size ("d8")
//     .setValue(v)                    show v at once (stops any roll that is going)
//     .tumble(v, { delay = 0, ms })   roll and land on v; a promise that ends when it has settled. It always ends, and always on v.
//     A 'die-land' event bubbles from the die the moment it touches down, a little before the promise: { v, blank }. Good for sounds.
//     Pass the slot: it makes C the heart, puts what each number pays on the head, hands and feet, and names the die for VoiceOver.
//     slot 'foe' is a monster's die (weathered stone). pay: false leaves the symbols off a body die. lit: a symbol; the heart is helping this die.
//     .light(symbol | null)           the same, on a die that is already there
//   faceStrip(die, { compare, slot })  -> every number on the die in small squares (one row; a d10 is 1-5 over 6-10). It fills the width it is given.
//                                        What differs from the die `compare` is marked: + green for better or new, struck out red for lost
//   dieName(die, slot)                 -> "Silver Battle Axe"
//
// THE RULE OF THE FACES: a number inside a symbol is how much of that you get. A red burst attacks, a blue shield blocks, and so on.
// The white dice wear their number large, with its symbol under it. They are the same die in all four places.
//
// STATES of a flat die (they mix): .held kept, .picked chosen to reroll, .webbed cannot be rerolled, .glow part of a combo (colour: --glow), .dim not in play
// Also there to style by: [data-blank] when a blank is showing, [data-rolling] while it rolls, [data-mat], [data-metal], [data-size].
import { h, ICON, calm } from './ui.js';
import { WEAPONS, TALENTS, metalName, SLOT_NAME, SYMS, whiteSym, HEART_SYM, WHITE } from './data.js';
import { facesOf } from './engine.js';

let solid = null;
export async function readyDice() { if (!solid) try { const m = await import('./dice3d.js'); await m.boot(); solid = m; } catch (e) { console.warn('Flat dice on this phone:', e?.message || e); } return !!solid; }
export const solidDice = () => solid;

export const dieName = (die, slot) => (die.weapon ? `${metalName(die.metal)} ${WEAPONS[die.weapon].name}` : die.talent ? TALENTS[die.talent].name : SLOT_NAME[slot] || 'Die');

// ------------------------------------------------------------------ shapes, on a 100 x 100 square
const P = (pts) => `M${pts.map((p) => p.map((n) => +n.toFixed(2)).join(' ')).join('L')}Z`;
const toward = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; };
const rounded = (pts, r) => pts.map((p, i) => { const a = toward(p, pts.at(i - 1), r); const b = toward(p, pts[(i + 1) % pts.length], r); return `${i ? 'L' : 'M'}${a.map((n) => n.toFixed(2)).join(' ')}Q${p.join(' ')} ${b.map((n) => n.toFixed(2)).join(' ')}`; }).join('') + 'Z';
const grow = (pts, k, [cx, cy]) => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
// The light is above and to the left; a side is as bright as it faces that way.
const shade = ([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const lit = -0.5 * (b[1] - a[1]) / l + 0.86 * (b[0] - a[0]) / l; return lit > 0.6 ? 'hi' : lit > 0.05 ? 'lt' : lit > -0.6 ? 'md' : 'dk'; };
// out: silhouette, clockwise. face: the front face. mid: middle of the number. font: its size (wide: for "10"). sym: middle of the symbols. lift: how far the number moves up to make room for them.
const SHAPE = {
  4: { out: [[50, -4], [106, 94], [-6, 94]], face: [[50, 14], [89.5, 84.5], [10.5, 84.5]], r: 10, fr: 6, mid: [50, 62], font: 50, sym: 89, lift: 8 },
  6: { out: [[5, 4], [95, 4], [95, 95], [5, 95]], face: [[14.5, 13], [85.5, 13], [85.5, 84], [14.5, 84]], r: 17, fr: 10, mid: [50, 48.5], font: 60, sym: 85, lift: 4 },
  8: { out: [[50, -3], [102, 49], [50, 101], [-2, 49]], face: [[50, 9.5], [88, 47.5], [50, 85.5], [12, 47.5]], r: 9, fr: 7, mid: [50, 47.5], font: 57, sym: 85, lift: 3 },
  10: { out: [[50, -3], [101, 35], [101, 56], [50, 101], [-1, 56], [-1, 35]], face: [[50, 4], [90, 55], [50, 84], [10, 55]], r: 7, fr: 5, mid: [50, 50.5], font: 53, wide: 46, sym: 87, lift: 3 },
};
for (const [size, s] of Object.entries(SHAPE)) {
  const { out } = s; const n = out.length; const face = grow(s.face, 0.8, s.mid); // the sides run on under the front, so its round corners leave no gaps
  const sides = size === '10'
    ? [[[out[5], out[0], face[0], face[3], out[4]], 'hi'], [[out[0], out[1], out[2], face[1], face[0]], 'lt'], [[out[2], out[3], face[2], face[1]], 'dk'], [[out[3], out[4], face[3], face[2]], 'md']]
    : out.map((p, i) => [[p, out[(i + 1) % n], face[(i + 1) % n], face[i]], shade([p, out[(i + 1) % n]])]);
  s.edge = rounded(out, s.r); s.front = rounded(s.face, s.fr); s.mark = rounded(grow(s.face, 0.56, s.mid), s.fr * 0.7);
  s.sides = sides.map(([pts, tone]) => `<path class="f-${tone}" d="${P(pts)}"/>`).join('');
}
const WEB = (() => { // spun from the top right corner: five threads, and three sagging rings between them
  const at = (deg, r) => [104 - Math.sin(deg * Math.PI / 180) * r, -4 + Math.cos(deg * Math.PI / 180) * r].map((n) => n.toFixed(1)).join(' ');
  const turns = [-4, 21, 45, 69, 94]; const ring = (r) => `M${at(turns[0], r)}` + turns.slice(1).map((t, i) => `Q${at((t + turns[i]) / 2, r * 0.82)} ${at(t, r)}`).join('');
  const d = turns.map((t, i) => `M104-4L${at(t, [72, 70, 50, 72, 70][i])}`).join('') + [22, 36, 50].map(ring).join('');
  return `<path class="q-under" d="${d}"/><path d="${d}"/>`;
})();

// ------------------------------------------------------------------ what is on each face
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const [x, y] = [hex(a), hex(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
const matOf = (die, slot) => (die.weapon ? WEAPONS[die.weapon].job : die.talent ? 'talent' : slot === 'C' ? 'heart' : slot === 'foe' ? 'foe' : 'ivory');
function tintOf(die) { // a talent die is a deep shade of its symbol's own colour, so the symbol shines on it
  if (!die.talent) return null; const c = SYMS[TALENTS[die.talent].sym].color; const night = '#0a0610';
  return { '--f-a': mix(c, night, 0.58), '--f-b': mix(c, night, 0.74), '--f-hi': mix(c, '#ffffff', 0.72), '--f-lt': mix(c, '#ffffff', 0.12), '--f-md': mix(c, night, 0.36), '--f-dk': mix(c, night, 0.62), '--f-edge': mix(c, '#05060c', 0.84), '--ink': '#ffffff', '--ink-sh': 'rgba(0,0,0,.6)' };
}
// A white die the heart is helping takes on the heart's colour, all over.
const litOf = (sym) => { const c = SYMS[sym].color; const n = '#000000'; const w = '#ffffff'; return { '--f-a': mix(c, n, 0.06), '--f-b': mix(c, n, 0.26), '--f-hi': mix(c, w, 0.75), '--f-lt': mix(c, w, 0.3), '--f-md': mix(c, n, 0.3), '--f-dk': mix(c, n, 0.5), '--f-edge': mix(c, n, 0.8), '--ink': w, '--ink-sh': 'transparent' }; };
// One face: { n, blank, big, bits }. big: the symbol its number stands on (so the number is how much). bits: what else it pays, [[symbol, amount]];
// no amount means the number itself. side: a weapon side's own colour, atk (red) or block (blue).
function faceOf(die, slot, v, pay = true) {
  const f = facesOf(die)[v - 1];
  if (die.weapon) return { n: v, big: f.side, side: f.side, bits: f.sym ? [[f.sym, f.pays]] : [] };
  if (die.talent) return { n: v, big: TALENTS[die.talent].sym, bits: [] };
  if (slot === 'C') return { n: v, big: HEART_SYM[v], bits: [] };
  return { n: v, big: null, bits: pay && WHITE.includes(slot) ? [[whiteSym(v), null]] : [] };
}
export const specOf = (die, slot, pay = true, lit = null) => ({ ...(lit ? { lit } : {}), size: die.size, mat: matOf(die, slot), metal: die.metal || 0, tint: die.talent ? TALENTS[die.talent].sym : null, faces: facesOf(die).map((f) => faceOf(die, slot, f.n, pay)) });

const glyph = (sym, x, y, k, cls = '') => `<path class="g-${sym}${cls}" transform="translate(${(x - k / 2).toFixed(2)} ${(y - k / 2).toFixed(2)}) scale(${(k / 24).toFixed(3)})" d="${ICON[sym]}"/>`;
const SEAT = { magic: 0.13, pierce: 0.05, block: -0.03 }; // where a number sits right in a symbol, down from its middle
const num = (txt, [x, y], size, cls = '') => `<g class="q-num${cls}" font-size="${size}"><text class="q-sh" x="${x}" y="${(y + size * 0.345 + 1.8).toFixed(2)}">${txt}</text><text x="${x}" y="${(y + size * 0.345).toFixed(2)}">${txt}</text></g>`;
const inside = (txt, x, y, size) => `<text class="q-in" font-size="${size.toFixed(1)}" stroke-width="${(size * 0.2).toFixed(1)}" x="${x.toFixed(1)}" y="${(y + size * 0.345).toFixed(2)}">${txt}</text>`;
const badge = (sym, n, x, y, k) => glyph(sym, x, y, k, ' q-badge') + (n == null ? '' : inside(n, x, y + k * (SEAT[sym] || 0), k * (String(n).length > 1 ? 0.52 : 0.6))); // a symbol with its amount in it
const badges = (bits, x, y, k) => bits.map(([sym, n], i) => badge(sym, n, x + (i - (bits.length - 1) / 2) * k * 1.12, y, k)).join('');
function faceArt(die, slot, v, pay) {
  const s = SHAPE[die.size] || SHAPE[6];
  if (!v) return num(`d${die.size}`, s.mid, s.font * (die.size === 10 ? 0.62 : 0.7), ' q-rest');
  const f = faceOf(die, slot, v, pay); if (f.blank) return `<path class="q-scar q-lo" d="${s.mark}" transform="translate(0 1.6)"/><path class="q-scar" d="${s.mark}"/>`;
  const [x, y] = s.mid; if (f.big) { const k = s.font * 1.06; const up = f.bits.length ? 6 : 0; return glyph(f.big, x, y, k, ' q-big') + inside(v, x, y - up + k * (SEAT[f.big] || 0) * 0.8, s.font * (v > 9 ? 0.6 : 0.7)) + badges(f.bits, x, s.sym - 6, 27); }
  return num(v, [x, y - (f.bits.length ? s.lift + 7 : 0)], (v > 9 ? s.wide || s.font : s.font) * (f.bits.length ? 0.86 : 1)) + badges(f.bits, x, s.sym - 9, f.bits.length > 1 ? 26 : 31);
}
const SYM_WORD = (f) => [f.big && SYMS[f.big].name, ...f.bits.map(([sym, n]) => (n == null ? SYMS[sym].name : `${n} ${SYMS[sym].name}`))].filter(Boolean);
export function dieLabel(die, slot, v, pay = true) {
  const name = dieName(die, slot); const where = SLOT_NAME[slot] || (slot === 'foe' ? 'Monster' : null); const f = v ? faceOf(die, slot, v, pay) : null;
  return [where, name !== where ? name : null, !v ? `d${die.size}` : f.blank ? 'blank' : [v, ...SYM_WORD(f)].join(', ')].filter(Boolean).join(', ');
}

// ------------------------------------------------------------------ a die
function solidEl(die, value, { px, slot, pay, lit }) { // a picture of the solid die. Rolling is left to the tray in the fight (dice3d.js), so here it only changes
  const spec = specOf(die, slot, pay, lit); const el = h('div.die.solid', { role: 'img', 'data-mat': spec.mat, 'data-size': die.size, style: { width: `${px}px`, height: `${px}px` } });
  el.setValue = (v) => { el.replaceChildren(solid.picture(spec, v, px * 1.34)); el.toggleAttribute('data-blank', !!v && !!spec.faces[v - 1].blank); el.setAttribute('aria-label', dieLabel(die, slot, v, pay)); };
  el.tumble = (v) => { el.setValue(v); el.dispatchEvent(new CustomEvent('die-land', { bubbles: true, detail: { v, blank: !!spec.faces[v - 1].blank } })); return Promise.resolve(); };
  el.setValue(value); return el;
}
let uid = 0;
const rolling = new Set(); // dice in the air: if the page is hidden they all land at once
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const end of [...rolling]) end(); });

export function dieEl(die, value = null, { px = 64, slot = null, pay = true, lit = null } = {}) {
  if (solid) return solidEl(die, value, { px, slot, pay, lit });
  const s = SHAPE[die.size] || SHAPE[6]; const id = `qd${++uid}`; const mat = matOf(die, slot); const art = []; // each face is drawn once
  const el = h('div.die', { role: 'img', 'data-mat': mat, 'data-size': die.size, 'data-metal': die.weapon ? die.metal || 0 : null, style: { width: `${px}px`, height: `${px}px`, ...tintOf(die) } });
  el.innerHTML = `<i class="die-halo"></i><i class="die-shade"></i><i class="die-body"><svg viewBox="-4 -4 108 108" aria-hidden="true"><defs><linearGradient id="${id}g" x1=".25" y1="0" x2=".7" y2="1"><stop class="g0" offset="0"/><stop class="g1" offset="1"/></linearGradient><clipPath id="${id}c"><path d="${s.edge}"/></clipPath></defs>`
    + `<path class="q-ring" d="${s.edge}"/><path class="q-edge" d="${s.edge}"/><g clip-path="url(#${id}c)">${s.sides}<path class="q-lip" d="${s.edge}"/></g><path class="q-front" d="${s.front}" fill="url(#${id}g)"/><g class="q-what"></g><g class="q-web">${WEB}</g></svg></i><b class="die-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.reroll}"/></svg></b>`;
  const body = el.querySelector('.die-body'); const shadow = el.querySelector('.die-shade'); const what = el.querySelector('.q-what');
  let shown = null; let land = null; // land(true): end the roll that is going, now and without a word, because something newer takes its place
  const show = (v) => { const k = v || 0; if (k === shown) return; shown = k; what.innerHTML = art[k] ??= faceArt(die, slot, v, pay); if (die.weapon) el.setAttribute('data-side', (v && facesOf(die)[v - 1].side) || WEAPONS[die.weapon].job); el.toggleAttribute('data-blank', !!v && !!facesOf(die)[v - 1].blank); };
  const say = (v) => el.setAttribute('aria-label', dieLabel(die, slot, v, pay));
  el.light = (sym) => { if ((el.dataset.lit || null) === (sym || null)) return; for (const k of Object.keys(litOf('atk'))) el.style.removeProperty(k); if (sym) { el.dataset.lit = sym; for (const [k, v] of Object.entries(litOf(sym))) el.style.setProperty(k, v); } else delete el.dataset.lit; }; if (lit) el.light(lit);
  el.setValue = (v) => { land?.(true); show(v); say(v); };
  el.tumble = (v, { delay = 0, ms = 620 } = {}) => {
    land?.(true); const blank = !!facesOf(die)[v - 1].blank; const tell = () => el.dispatchEvent(new CustomEvent('die-land', { bubbles: true, detail: { v, blank } }));
    if (calm() || document.hidden || !body.animate) { show(v); say(v); tell(); return Promise.resolve(); }
    return new Promise((done) => {
      const timers = []; const moves = []; const at = (t, f) => timers.push(setTimeout(f, t)); let down = false;
      const touch = () => { if (down) return; down = true; show(v); say(v); tell(); };
      const end = () => land?.();
      land = (quiet) => { land = null; rolling.delete(end); timers.forEach(clearTimeout); moves.forEach((m) => m.cancel()); el.removeAttribute('data-rolling'); if (!quiet) touch(); done(); };
      rolling.add(end);
      at(delay, () => {
        el.setAttribute('data-rolling', '');
        const { frames, shade: sh } = path(blank); const opt = { duration: ms, fill: 'both' };
        moves.push(body.animate(frames, opt), shadow.animate(sh, opt));
      });
      // The numbers fly past quickly, then slower, never the same one twice running, and the true one is up as it touches down.
      let last = shown; for (let t = 30, gap = 42; t < ms * TOUCH - 30; t += gap, gap *= 1.22) at(delay + t, () => { let n; do n = 1 + Math.floor(Math.random() * die.size); while (n === last); last = n; show(n); });
      at(delay + ms * TOUCH, touch); at(delay + ms + 20, end); // timers, not animation events: they fire even if the die has left the page
    });
  };
  el.setValue(value); return el;
}
// One throw: up and round, down hard at TOUCH, a squash, a small hop, still. A blank does not hop: it drops flat, sags and shivers.
const TOUCH = 0.62;
const ease = { up: 'cubic-bezier(.2,.7,.4,1)', down: 'cubic-bezier(.5,0,.9,.6)', soft: 'ease-out' };
function path(blank) {
  const dir = Math.random() < 0.5 ? -1 : 1; const x = dir * (6 + Math.random() * 12); const turn = -dir * (300 + Math.random() * 60); const high = 34 + Math.random() * 14;
  const f = (offset, tx, ty, r, sx, sy = sx, easing = ease.soft) => ({ offset, transform: `translate(${tx.toFixed(1)}%,${ty.toFixed(1)}%) rotate(${r.toFixed(1)}deg) scale(${sx},${sy})`, easing });
  const start = [f(0, 0, 0, 0, 1), f(0.07, 0, 3, -dir * 6, 1.05, 0.93, ease.up), f(0.32, x, -high, turn * 0.58, 1.1, 1.1, ease.down)];
  const over = Math.sign(turn) * 360; // it lands upright, a whole turn from where it began
  const rest = blank
    ? [f(TOUCH, 0, 4, over, 1.07, 0.88), f(0.72, -2.5, 2, over - 5, 0.98, 0.98), f(0.81, 2, 1, over + 3, 1), f(0.9, -1, 0, over - 1.5, 1), f(1, 0, 0, over, 1)]
    : [f(TOUCH, 0, 4, over + dir * 5, 1.13, 0.84), f(0.75, 0, -8, over - dir * 4, 0.97, 1.05, ease.down), f(0.88, 0, 1.5, over, 1.04, 0.96), f(1, 0, 0, over, 1)];
  const s = (offset, o, k) => ({ offset, opacity: o, transform: `scale(${k})` });
  return { frames: [...start, ...rest], shade: [s(0, 1, 1), s(0.32, 0.35, 0.62), s(TOUCH, 1, 1.12), s(0.75, 0.8, 0.94), s(1, 1, 1)] };
}

// ------------------------------------------------------------------ every number on a die, side by side
// Marks against `compare`: up (green, +) a number that was blank or not there, or more symbols; down (red, struck out) a number it loses;
// other (ivory rim) the same number with a different symbol.
export function faceStrip(die, { compare = null, slot = null } = {}) {
  const old = compare ? facesOf(compare) : null; const mat = matOf(die, slot); const notes = [];
  const tiles = facesOf(die).map((f, i) => {
    const o = old?.[i]; const v = f.n; let mark = '';
    if (old) {
      if (!f.blank && (!o || o.blank)) { mark = 'up'; notes.push(`${v} is new`); } else if (f.blank && o && !o.blank) { mark = 'down'; notes.push(`${v} is lost`); } else if (!f.blank && o && ((f.sym || '') !== (o.sym || '') || (f.count || 0) !== (o.count || 0))) {
        const more = f.sym && (!o.sym || (f.sym === o.sym && (f.count || 0) > (o.count || 0))); mark = more ? 'up' : 'other'; notes.push(more ? `more ${SYMS[f.sym].name} on ${v}` : `${v} changes`);
      }
    }
    const F = faceOf(die, slot, v); const lift = F.bits.length ? 3 : 0;
    const art = f.blank ? `<path class="q-scar" d="M14 11.500h12q2.500 0 2.500 2.500v12q0 2.500-2.500 2.500H14q-2.500 0-2.500-2.500V14q0-2.500 2.500-2.500z"/>${mark === 'down' ? `<g class="q-num q-ghost" font-size="19"><text x="20" y="26.600">${v}</text></g><path class="q-strike" d="M9 31 31 9"/>` : ''}`
      : F.big ? glyph(F.big, 20, 20 - lift, 31, ' q-big') + inside(v, 20, 20 - lift + 33 * (SEAT[F.big] || 0) * 0.8, v > 9 ? 17 : 21) + badges(F.bits, 20, 37, 20) : num(v, [20, F.bits.length ? 12.5 : 20], F.bits.length ? 22 : 27) + badges(F.bits, 20, 33, F.bits.length > 1 ? 19 : 22);
    const plus = mark === 'up' ? '<g class="q-plus"><circle cx="35.500" cy="4.500" r="6.500"/><path d="M35.500 1.200v6.600M32.200 4.500h6.600"/></g>' : '';
    return `<svg class="q-face${f.blank ? ' q-blank' : ''}${F.side ? ` is-${F.side}` : ''}${mark ? ` q-${mark}` : ''}" viewBox="-2 -3 44 51"><rect class="q-tile" x="1" y="1" width="38" height="38" rx="8"/><rect class="q-shine" x="2.600" y="2.600" width="34.800" height="34.800" rx="6.600"/>${art}${plus}</svg>`;
  });
  const mix = die.weapon ? ['atk', 'block'].map((c) => [facesOf(die).filter((f) => f.side === c).length, c === 'atk' ? 'red' : 'blue']).filter(([n]) => n).map(([n, c]) => `${n} ${c}`).join(', ') : '';
  return h('div.faces', { role: 'img', 'data-mat': mat, 'data-metal': die.weapon ? die.metal || 0 : null, 'data-size': die.size, style: { '--n': die.size > 8 ? 5 : die.size, ...tintOf(die) }, html: tiles.join(''),
    'aria-label': `${dieName(die, slot)}, numbers 1 to ${die.size}.${mix ? ` ${mix}.` : ''}${notes.length ? ` ${notes.join(', ')}.` : ''}` });
}
