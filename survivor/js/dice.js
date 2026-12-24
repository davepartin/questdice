// How a die looks, and how it rolls. Flat-shaded SVG shapes coloured by css/dice.css; the rolling moves only transform and opacity.
//
//   dieEl(die, value = null, { px = 64, slot, pay = true })   -> element.  value null: at rest, showing its size ("d8")
//     .setValue(v)                    show v at once (stops any roll that is going)
//     .tumble(v, { delay = 0, ms })   roll and land on v; a promise that ends when it has settled. It always ends, and always on v.
//     A 'die-land' event bubbles from the die the moment it touches down, a little before the promise: { v, blank }. Good for sounds.
//     Pass the slot: it makes C the ruby heart, puts what each number pays on the head, hands and feet, and names the die for VoiceOver.
//     slot 'foe' is a monster's die (weathered stone). pay: false leaves the small symbols off a body die.
//   faceStrip(die, { compare, slot })  -> every number on the die in small squares (one row; a d10 is 1-5 over 6-10). It fills the width it is given.
//                                        What differs from the die `compare` is marked: + green for better or new, struck out red for lost
//   dieName(die, slot)                 -> "Silver Battle Axe"
//
// STATES: classes any screen may add to a .die (they mix)
//   .held     kept: sits low and still with a quiet ivory rim
//   .picked   chosen to reroll: lifted, with a bright rim and a small reroll badge
//   .webbed   cannot be rerolled: a web across the corner
//   .glow     part of a combo: a pulsing halo. Set --glow for its colour (gold if not set; try var(--atk), var(--block))
//   .dim      not in play just now
// Also there to style by: [data-blank] when a blank is showing, [data-rolling] while it rolls, [data-mat], [data-metal], [data-size].
import { h, ICON, calm } from './ui.js';
import { WEAPONS, TALENTS, METALS, SLOT_NAME, SYMS, FACE_PAY, HEART_SYM, ROLE } from './data.js';
import { facesOf } from './engine.js';

export const dieName = (die, slot) => (die.weapon ? `${METALS[die.metal || 0]} ${WEAPONS[die.weapon].name}` : die.talent ? TALENTS[die.talent].name : SLOT_NAME[slot] || 'Die');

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
const HEARTPATH = 'M50 82C27 66 16 54 16 38 16 26 25 18 35 18c6 0 12 3 15 8 3-5 9-8 15-8 10 0 19 8 19 20 0 16-11 28-34 44z';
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
function tintOf(die) { // a talent die is a gem in its symbol's own colour
  if (!die.talent) return null; const c = SYMS[TALENTS[die.talent].sym].color; const night = die.talent === 'gold' ? '#5e2600' : '#000000';
  return { '--f-a': mix(c, '#ffffff', 0.34), '--f-b': c, '--f-hi': mix(c, '#ffffff', 0.72), '--f-lt': mix(c, '#ffffff', 0.12), '--f-md': mix(c, night, 0.36), '--f-dk': mix(c, night, 0.62), '--f-edge': mix(c, '#05060c', 0.74), '--ink': mix(c, '#08060f', 0.88), '--ink-sh': 'rgba(255,255,255,.35)' };
}
// The symbols that sit on face v: [name, name]
function symsOn(die, slot, v, pay = true) {
  const f = facesOf(die)[v - 1]; if (f.blank) return [];
  if (f.sym) return Array(f.count || 1).fill(f.sym);
  if (slot === 'C') return HEART_SYM[v] ? [HEART_SYM[v]] : [];
  return pay && ['body', 'hand'].includes(ROLE[slot]) && !die.weapon ? Object.keys(FACE_PAY[v] || {}) : [];
}
const glyph = (sym, x, y, k) => `<path class="g-${sym}" transform="translate(${(x - k / 2).toFixed(2)} ${(y - k / 2).toFixed(2)}) scale(${(k / 24).toFixed(3)})" d="${ICON[sym]}"/>`;
function symRow(syms, x, y, k) { // small symbols in a dark socket, so each keeps its own colour on any die
  if (!syms.length) return ''; const gap = k * 1.12; const w = gap * (syms.length - 1) + k + 9; const x0 = x - gap * (syms.length - 1) / 2;
  return `<rect class="q-socket" x="${(x - w / 2).toFixed(2)}" y="${(y - k / 2 - 4).toFixed(2)}" width="${w.toFixed(2)}" height="${k + 8}" rx="${k / 2 + 4}"/>` + syms.map((s, i) => glyph(s, x0 + i * gap, y, k)).join('');
}
const num = (txt, [x, y], size, cls = '') => `<g class="q-num${cls}" font-size="${size}"><text class="q-sh" x="${x}" y="${(y + size * 0.345 + 1.8).toFixed(2)}">${txt}</text><text x="${x}" y="${(y + size * 0.345).toFixed(2)}">${txt}</text></g>`;
function faceArt(die, slot, v, pay) {
  const s = SHAPE[die.size] || SHAPE[6];
  if (!v) return num(`d${die.size}`, s.mid, s.font * (die.size === 10 ? 0.62 : 0.7), ' q-rest');
  if (facesOf(die)[v - 1].blank) return `<path class="q-scar q-lo" d="${s.mark}" transform="translate(0 1.6)"/><path class="q-scar" d="${s.mark}"/>`;
  const syms = symsOn(die, slot, v, pay); return num(v, [s.mid[0], s.mid[1] - (syms.length ? s.lift : 0)], v > 9 ? s.wide : s.font) + symRow(syms, 50, s.sym, slot === 'C' ? 23 : 19);
}
const SYM_WORD = (syms) => { const n = {}; for (const s of syms) n[s] = (n[s] || 0) + 1; return Object.entries(n).map(([s, c]) => (c > 1 ? `${c} ${SYMS[s].name}` : SYMS[s].name)); };
function label(die, slot, v, pay) {
  const name = dieName(die, slot); const where = SLOT_NAME[slot] || (slot === 'foe' ? 'Monster' : null);
  return [where, name !== where ? name : null, !v ? `d${die.size}` : facesOf(die)[v - 1].blank ? 'blank' : [v, ...SYM_WORD(symsOn(die, slot, v, pay))].join(', ')].filter(Boolean).join(', ');
}

// ------------------------------------------------------------------ a die
let uid = 0;
const rolling = new Set(); // dice in the air: if the page is hidden they all land at once
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const end of [...rolling]) end(); });

export function dieEl(die, value = null, { px = 64, slot = null, pay = true } = {}) {
  const s = SHAPE[die.size] || SHAPE[6]; const id = `qd${++uid}`; const mat = matOf(die, slot); const art = []; // each face is drawn once
  const el = h('div.die', { role: 'img', 'data-mat': mat, 'data-size': die.size, 'data-metal': die.weapon ? die.metal || 0 : null, style: { width: `${px}px`, height: `${px}px`, ...tintOf(die) } });
  el.innerHTML = `<i class="die-halo"></i><i class="die-shade"></i><i class="die-body"><svg viewBox="-4 -4 108 108" aria-hidden="true"><defs><linearGradient id="${id}g" x1=".25" y1="0" x2=".7" y2="1"><stop class="g0" offset="0"/><stop class="g1" offset="1"/></linearGradient><clipPath id="${id}c"><path d="${s.edge}"/></clipPath></defs>`
    + `<path class="q-ring" d="${s.edge}"/><path class="q-edge" d="${s.edge}"/><g clip-path="url(#${id}c)">${s.sides}<path class="q-lip" d="${s.edge}"/></g><path class="q-front" d="${s.front}" fill="url(#${id}g)"/>${mat === 'heart' ? `<path class="q-lion" d="${HEARTPATH}"/>` : ''}<g class="q-what"></g><g class="q-web">${WEB}</g></svg></i><b class="die-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.reroll}"/></svg></b>`;
  const body = el.querySelector('.die-body'); const shadow = el.querySelector('.die-shade'); const what = el.querySelector('.q-what');
  let shown = null; let land = null; // land(true): end the roll that is going, now and without a word, because something newer takes its place
  const show = (v) => { const k = v || 0; if (k === shown) return; shown = k; what.innerHTML = art[k] ??= faceArt(die, slot, v, pay); el.toggleAttribute('data-blank', !!v && !!facesOf(die)[v - 1].blank); };
  const say = (v) => el.setAttribute('aria-label', label(die, slot, v, pay));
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
    const syms = symsOn(die, slot, v, false); 
    const inside = f.blank ? `<path class="q-scar" d="M14 11.500h12q2.500 0 2.500 2.500v12q0 2.500-2.500 2.500H14q-2.500 0-2.500-2.500V14q0-2.500 2.500-2.500z"/>${mark === 'down' ? `<g class="q-num q-ghost" font-size="19"><text x="20" y="26.600">${v}</text></g><path class="q-strike" d="M9 31 31 9"/>` : ''}` : num(v, [20, syms.length ? 17 : 20], 25) + symRow(syms, 20, 38, 12);
    const badge = mark === 'up' ? '<g class="q-plus"><circle cx="35.500" cy="4.500" r="6.500"/><path d="M35.500 1.200v6.600M32.200 4.500h6.600"/></g>' : '';
    return `<svg class="q-face${f.blank ? ' q-blank' : ''}${mark ? ` q-${mark}` : ''}" viewBox="-2 -3 44 51"><rect class="q-tile" x="1" y="1" width="38" height="38" rx="8"/><rect class="q-shine" x="2.600" y="2.600" width="34.800" height="34.800" rx="6.600"/>${inside}${badge}</svg>`;
  });
  const lost = facesOf(die).filter((f) => f.blank).map((f) => f.n);
  return h('div.faces', { role: 'img', 'data-mat': mat, 'data-metal': die.weapon ? die.metal || 0 : null, 'data-size': die.size, style: { '--n': die.size > 8 ? 5 : die.size, ...tintOf(die) }, html: tiles.join(''),
    'aria-label': `${dieName(die, slot)}, numbers 1 to ${die.size}. ${lost.length ? `Blank: ${lost.join(', ')}.` : 'No blanks.'}${notes.length ? ` ${notes.join(', ')}.` : ''}` });
}
