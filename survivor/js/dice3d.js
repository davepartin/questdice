// The real dice. The same solid shapes, digits and rolling as the original QuestDice (js/gfx/dice, which this only borrows from and never
// changes), wearing Survivor's own faces. dice.js loads this file and falls back to its flat drawings if a phone cannot run it.
//
//   await boot()                             get ready (fonts, and a first try at the graphics). Throws if the phone cannot
//   picture(spec, v, px) -> canvas           one die lying still, for cards and sheets
//   createTray(canvas, { onLand })           the nine dice of the fight, that lie on the board and roll
//     .layout({ w, h, pitch, at: { NW: [x, y] } })   sizes in screen pixels, places inside the canvas
//     .put(slot, spec | null, v)  .show(slot, v)  .lift(slot, on)  .hop(slot)  .dim(on)
//     .light(slot, symbol | null)   a white die the heart is helping takes on that colour
//     .roll({ NW: 3, ... }, { toss }) -> a promise that ends when all have settled        .hurry()  .destroy()
//
// A spec says what is on a die: { size, mat, metal, tint, faces: [{ n, blank, big, side, bits: [[symbol, amount]] }] }
//   mat   'atk' | 'block' | 'talent' | 'heart' | 'ivory' | 'foe'       big: the symbol the number stands on       bits: what else it pays
// One rule everywhere: a number inside a symbol is how much of that you get.
// A white die is quiet: its symbols are soft. When the heart helps it, the whole die turns the heart's colour (spec.lit, or .light).
import * as THREE from 'three';
import { makePoly, roundedGeometry, restQuat, leanQuat, d4Lift } from '../../js/gfx/dice/poly.js';
import { drawNumeral } from '../../js/gfx/dice/faces.js';
import { planRoll, samplePlan, ROLL } from '../../js/gfx/dice/roll.js';
import { makeEnvironment } from '../../js/gfx/env.js';
import { ICON } from './ui.js';
import { SYMS } from './data.js';

const PITCH = 1.25; const GROW = { 4: 1.5, 6: 1.44, 8: 1.62, 10: 1.6 }; // metres from die to die; how much bigger a die is drawn than the body that rolls, so each fills its square
const TILT = 65 * Math.PI / 180; const FOV = 22; // how steeply we look down on the board
const HAND = 5.2; // where your hand is: this far in front of the middle of the table
const PACE = 0.85; // how fast a roll plays: 1 is true to life, the original plays at 0.5
const ROUND = { 4: 0.036, 6: 0.05, 8: 0.037, 10: 0.035 };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------ painting the faces
const INK = '#0b0709'; const paths = new Map(); const pathOf = (sym) => { if (!paths.has(sym)) paths.set(sym, new Path2D(ICON[sym])); return paths.get(sym); };
const TRIM = { 0: ['#ffd2a8', '#c97f45', '#6e3a17'], 1: ['#ffffff', '#c3cedf', '#5f6b84'], 2: ['#fff3b0', '#f5bd35', '#8a5806'] }; // bronze, silver, gold
const PLAIN = { atk: ['#ffa49c', '#d92f3c', '#6b0f19'], block: ['#a9d2ff', '#3f86e6', '#143a75'] }; // a Basic weapon is one colour all over
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => { const x = parseInt(a.slice(i, i + 2), 16); return Math.round(x + (parseInt(b.slice(i, i + 2), 16) - x) * t).toString(16).padStart(2, '0'); }).join('')}`;
function lookOf(spec) {
  if (spec.lit) { const c = SYMS[spec.lit].color; const deep = spec.lit === 'gold' ? 0.2 : 0.1; return { core: mix(c, '#000000', deep), mid: mix(c, '#000000', deep + 0.16), edge: mix(c, '#000000', 0.62), trim: ['#ffffff', mix(c, '#ffffff', 0.55), mix(c, '#000000', 0.3)] }; }
  if (spec.mat === 'atk') return { core: '#9a1a25', mid: '#7a111b', edge: '#3a070c', trim: TRIM[spec.metal || 0] || PLAIN.atk, off: ['#2b1518', '#1d0e11'], mark: '#5d2a30' };
  if (spec.mat === 'block') return { core: '#1f52a3', mid: '#173f80', edge: '#0a1d40', trim: TRIM[spec.metal || 0] || PLAIN.block, off: ['#161f30', '#0e1522'], mark: '#33496e' };
  if (spec.mat === 'heart') return { core: '#1b1d27', mid: '#0f1118', edge: '#05060a', trim: ['#fff0b8', '#efb93f', '#8a5a10'] };
  if (spec.mat === 'talent') { const c = SYMS[spec.tint].color; const k = spec.tint === 'gold' ? 0.62 : 0.54; return { core: mix(c, '#0a0610', k), mid: mix(c, '#0a0610', k + 0.12), edge: mix(c, '#000000', 0.88), trim: [mix(c, '#ffffff', 0.8), mix(c, '#ffffff', 0.32), mix(c, '#000000', 0.5)], off: [mix(c, '#07060b', 0.84), mix(c, '#07060b', 0.9)], mark: mix(c, '#07060b', 0.62) }; }
  if (spec.mat === 'foe') return { core: '#6d7690', mid: '#555d76', edge: '#262b3c', trim: ['#e3e8f2', '#97a1b8', '#3f465b'] };
  return { core: '#fffdf7', mid: '#f3ecdc', edge: '#cbbd98', trim: ['#fff4d2', '#cdb47a', '#77602f'], ink: true };
}
function symbol(g, sym, x, y, size, { edge = 0, fill = SYMS[sym].color, line = '#0a0508' } = {}) {
  g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 24, size / 24); const p = pathOf(sym); g.lineJoin = 'round';
  if (edge) { g.lineWidth = edge * 48 / size; g.strokeStyle = line; g.stroke(p); } g.fillStyle = fill; g.fill(p, 'evenodd'); g.restore();
}
function digits(g, txt, x, y, high, { ink = false, edge = 0, fill = ink ? INK : '#ffffff' } = {}) {
  if (!ink) { g.strokeStyle = g.fillStyle = '#07060a'; drawNumeral(g, txt, x, y, high, { grow: edge * 2, cap: 'round', under: false }); }
  g.strokeStyle = g.fillStyle = fill; drawNumeral(g, txt, x, y, high, { cap: ink ? 'butt' : 'round', under: false });
}
// Where the middle of a number looks right inside each symbol, down from the symbol's own middle, as a share of its size
const SEAT = { magic: 0.13, pierce: 0.05, block: -0.03, splash: 0.02 };
// The places on each shape, in radii of the circle that fits inside the face: [across, down, size]
const PLACE = {
  4: { big: [0, 1.6], num: 0.84, numUp: [0, -0.32, 0.86], bit: [0.4, 0.72], ink: [0, -0.56, 1], pay: [0.4, 0.76] },
  6: { big: [0, 1.6], num: 1.02, numUp: [0, -0.27, 0.98], bit: [0.5, 0.68], ink: [0, -0.4, 0.88], pay: [0.47, 0.78] },
  8: { big: [0, 1.7], num: 0.9, numUp: [0, -0.32, 0.9], bit: [0.44, 0.78], ink: [0, -0.57, 1], pay: [0.4, 0.8] },
  10: { big: [0, 1.72], num: 0.98, numUp: [0, -0.3, 0.96], bit: [0.5, 0.78], ink: [0, -0.57, 0.98], pay: [0.4, 0.8] },
};
// Where the big symbol stands: [down, size], in the same measure. Each is as large as it can be with its black line whole, clear of the metal rim.
const LINE = 0.085; const FIT = {
  4: { atk: [-0.04, 1.56], block: [0.1, 1.26], pierce: [-0.08, 1.64], magic: [-0.2, 1.96], splash: [-0.14, 1.72] },
  6: { block: [-0.02, 1.58], magic: [-0.05, 1.62], splash: [-0.1, 1.65] },
  8: { atk: [-0.03, 1.7], block: [0.1, 1.38], pierce: [-0.08, 1.76], magic: [-0.22, 2.05], splash: [-0.12, 1.8] },
  10: { block: [0.17, 1.42], pierce: [-0.08, 1.76], magic: [-0.24, 1.95], splash: [-0.08, 1.85] },
};
function paint(g, spec, f, R, pts) { // one face, its middle at 0, 0 and R the radius of its inner circle
  const L = lookOf(f.side ? { ...spec, mat: f.side } : spec); const at = PLACE[spec.size]; const px = (a) => a.map((n) => n * R);
  const shape = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  let far = 0; for (const [x, y] of pts) far = Math.max(far, Math.hypot(x, y));
  const shade = g.createRadialGradient(0, -R * 0.15, 0, 0, 0, far * 1.02); const [a, b] = f.blank ? L.off || [L.mid, L.edge] : [L.core, L.mid]; shade.addColorStop(0, a); shade.addColorStop(0.78, b); shade.addColorStop(1, f.blank ? '#060508' : L.edge);
  g.fillStyle = shade; shape(); g.fill(); g.save(); shape(); g.clip(); g.lineWidth = R * 0.1; g.strokeStyle = 'rgba(0,0,0,.2)'; shape(); g.stroke(); g.restore();
  if (f.blank) { // nothing here: only the ghost of its symbol, struck through
    const s = f.big || 'atk'; const [y, k] = px(at.big); const x = 0; g.save(); g.translate(x - k * 0.36, y - k * 0.36); g.scale(k * 0.72 / 24, k * 0.72 / 24); g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = L.mark; g.stroke(pathOf(s)); g.restore();
    g.lineCap = 'round'; g.lineWidth = R * 0.1; g.strokeStyle = L.mark; g.beginPath(); g.moveTo(-k * 0.3, y + k * 0.3); g.lineTo(k * 0.3, y - k * 0.3); g.stroke(); return;
  }
  const edge = Math.max(2, R * 0.045); const bits = f.bits || []; const txt = f.n == null ? '' : String(f.n);
  const badge = (sym, n, x, y, k, small) => { // a symbol with its amount inside
    symbol(g, sym, x, y, k, { edge: edge * 1.15, line: sym === 'splash' ? '#ffffff' : '#0a0508' }); if (n == null) return;
    digits(g, String(n), x, y + k * (SEAT[sym] || 0), k * (small || (String(n).length > 1 ? 0.5 : 0.56)), { edge: edge * 0.95 });
  };
  if (f.big) {
    const [y, k] = px(FIT[spec.size][f.big] || at.big); symbol(g, f.big, 0, y, k, { edge: Math.max(2, R * LINE) });
    const [nx, ny, nh] = bits.length ? px(at.numUp) : [0, y + k * (SEAT[f.big] || 0) * 0.85, at.num * R]; digits(g, txt, nx, ny, txt.length > 1 ? nh * 0.86 : nh, { edge });
    bits.forEach(([sym, n], i) => { const [by, bk] = px(at.bit); badge(sym, n, (i - (bits.length - 1) / 2) * bk * 1.1, by, bk); });
  } else if (spec.mat === 'foe') { digits(g, txt, 0, 0, at.num * R, { edge }); } else {
    const [x, y, k] = px(at.ink); digits(g, txt, x, bits.length ? y : y * 0.2, (bits.length ? k : k * 1.3) * (txt.length > 1 ? 0.92 : 1), spec.lit ? { edge: edge * 1.1 } : { ink: true });
    if (bits.length) { const [by, bk] = px(at.pay); const [sym] = bits[0]; const c = SYMS[sym].color; const line = Math.max(2, R * LINE) * 0.8; symbol(g, sym, 0, by, bk, spec.lit === sym ? { edge: line, fill: mix(c, '#ffffff', 0.8) } : spec.lit ? { fill: 'rgba(20,4,8,.32)' } : { edge: line * 0.6, fill: mix(c, '#d8cfbc', 0.28), line: '#5b5346' }); }
  }
}

// Every face of a die on one picture, wrapped round its solid shape.
const keyOf = (spec) => JSON.stringify(spec); const FLAT = 4; // the second picture holds two flat colours, so it can be this many times smaller
function body(spec) {
  const poly = makePoly(spec.size); const n = poly.faces.length; const cols = n <= 8 ? 3 : 4; const rows = Math.ceil((n + 1) / cols); const S = spec.size > 6 ? 272 : 320; const W = cols * S; const H = rows * S;
  let half = 0; for (const f of poly.faces) for (const p of f.local) half = Math.max(half, Math.abs(p[0]), Math.abs(p[1])); half *= 1.1; const k = S / 2 / half;
  const mid = (i) => [(i % cols + 0.5) * S, (Math.floor(i / cols) + 0.5) * S]; const sheet = (fill, small = 1) => { const c = document.createElement('canvas'); c.width = W / small; c.height = H / small; const g = c.getContext('2d'); g.scale(1 / small, 1 / small); g.fillStyle = fill; g.fillRect(0, 0, W, H); return [c, g]; };
  const [art, g] = sheet('#000'); const [stuff, m] = sheet('rgb(0,150,0)', FLAT); const L = lookOf(spec); // stuff: how rough (green) and how metal (blue)
  poly.faces.forEach((f, i) => {
    const [x, y] = mid(i); g.save(); g.beginPath(); g.rect(x - S / 2, y - S / 2, S, S); g.clip(); g.translate(x, y); g.fillStyle = L.edge; g.fillRect(-S / 2, -S / 2, S, S);
    paint(g, spec, spec.faces[poly.faceLabel[i] - 1], f.inR2 * k, f.local.map((p) => [p[0] * k, -p[1] * k])); g.restore();
  });
  const [tx, ty] = mid(n); const run = g.createLinearGradient(tx - S / 2, ty - S / 2, tx + S / 2, ty + S / 2); L.trim.forEach((c, i) => run.addColorStop(i / 2, c)); g.fillStyle = run; g.fillRect(tx - S / 2, ty - S / 2, S, S); m.fillStyle = 'rgb(0,74,190)'; m.fillRect(tx - S / 2, ty - S / 2, S, S);
  const wrap = (c, colour) => { const t = new THREE.CanvasTexture(c); t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; };
  const geo = roundedGeometry(poly, { r: ROUND[spec.size], seg: 3, trimUV: [tx / W, 1 - ty / H], uvOf: (fi, x, y) => { const [cx, cy] = mid(fi); return [(cx + x * k) / W, 1 - (cy - y * k) / H]; } });
  return { poly, geo, map: wrap(art, true), stuff: wrap(stuff, false), inR: poly.inR, radius: ROUND[spec.size], sides: spec.size, physVerts: poly.verts.map((v) => v.clone().multiplyScalar((poly.inR - ROUND[spec.size]) / poly.inR)) };
}
// The bodies one stage has in hand. Each is several megabytes, and a phone that is asked to hold too much shuts the page, in the middle of a battle.
// So a body nobody uses is let go: picture, shape and all, but for the last few, because the heart lights the same dice again and again.
const SPARE = 4;
function shelf(spare = SPARE) {
  const all = new Map(); const drop = (key, e) => { all.delete(key); e.b.geo.dispose(); for (const t of [e.b.map, e.b.stuff]) { t.dispose(); t.image.width = t.image.height = 0; } }; // an iPhone keeps a canvas's memory until its size is nothing
  return {
    take(spec) { const key = keyOf(spec); const e = all.get(key) || { b: body(spec), users: 0 }; all.delete(key); all.set(key, e); e.users++; return e.b; }, // the newest last
    give(b) { for (const e of all.values()) if (e.b === b) e.users--; let idle = [...all].filter(([, e]) => !e.users); for (const [key, e] of idle.slice(0, Math.max(0, idle.length - spare))) drop(key, e); },
    clear() { for (const [key, e] of [...all]) drop(key, e); },
    get size() { return all.size; }, bytes() { let n = 0; for (const { b } of all.values()) for (const t of [b.map, b.stuff]) n += t.image.width * t.image.height * 4; return n; },
  };
}
// The face you read stays bright and the others fall into shade, so a die says one number at a glance (but still looks solid).
function skin(b) {
  const m = new THREE.MeshStandardMaterial({ map: b.map, emissiveMap: b.map, emissive: 0xffffff, emissiveIntensity: 0.42, roughnessMap: b.stuff, metalnessMap: b.stuff, roughness: 1, metalness: 1, envMapIntensity: 0.3 });
  const u = m.userData.u = { uSide: { value: 1 }, uLook: { value: new THREE.Vector3(0, 1, 0) }, uRange: { value: new THREE.Vector2(0.5, 0.82) }, uDim: { value: 0 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldN;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWorldN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldN; uniform float uSide, uDim; uniform vec3 uLook; uniform vec2 uRange;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat qLit = mix(uSide, 1.0, smoothstep(uRange.x, uRange.y, dot(normalize(vWorldN), uLook))) * (1.0 - uDim * 0.62);\ndiffuseColor.rgb *= qLit;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= qLit;');
  };
  m.customProgramCacheKey = () => 'survivor-die'; return m;
}

// ------------------------------------------------------------------ light, table and camera, the same for the fight and for a picture
const shadowMap = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(0.45, 'rgba(0,0,0,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
function stageFor(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); R.setClearColor(0, 0); R.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(); scene.environment = makeEnvironment(R, { top: 0x5a6890, horizon: 0xffd9a8, ground: 0x2a2230, lights: [{ color: 0xfff2dc, intensity: 9, pos: [-5, 6, 1], size: 4 }, { color: 0xbcd2ff, intensity: 4, pos: [6, 5, 3], size: 4 }] });
  const sun = new THREE.DirectionalLight(0xffffff, 0.52); sun.position.set(-3, 7, 3.4); scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x4a4250, 0.3));
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.5, 60); const bodies = shelf(); const shadow = shadowMap(); return { R, scene, cam, bodies, shadow, close() { bodies.clear(); shadow.dispose(); scene.environment?.dispose(); R.dispose(); R.forceContextLoss(); } }; // each stage has its own of everything, so that nothing is left of it when it closes
}
// Look at the middle of the board from the front and above, so that `high` metres fill the picture from top to bottom.
function aim(cam, wide, high) { const d = high / 2 / Math.tan(FOV * Math.PI / 360); cam.aspect = wide / high; cam.position.set(0, Math.sin(TILT) * d, Math.cos(TILT) * d); cam.lookAt(0, 0, 0); cam.near = d * 0.3; cam.far = d * 2.5; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
const seatY = (b) => b.inR + d4Lift(b.poly); // the height of a die's middle when it lies still
const toward = new THREE.Vector3(0, Math.sin(TILT), Math.cos(TILT));
function pose(b, v, turn = 0, out = new THREE.Quaternion()) { return leanQuat(b.poly, restQuat(b.poly, v, 0, -1, turn), v, out); }
const topFace = (spec) => spec.faces.reduce((a, f, i) => (f.blank ? a : i + 1), 1); // a die that has not been rolled shows its best number

function dress(spec, { bodies, shadow }) {
  const b = bodies.take(spec); const mat = skin(b); const mesh = new THREE.Mesh(b.geo, mat); mesh.scale.setScalar(GROW[spec.size]); const u = mat.userData.u;
  if (spec.size === 4) { u.uLook.value.copy(toward); u.uRange.value.set(0.55, 0.8); }
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.renderOrder = -1;
  return { b, spec, grow: GROW[spec.size], mesh, shade, u, rest: { 4: 0.3, 6: 0.32, 8: 0.24, 10: 0.24 }[spec.size], free() { mat.dispose(); shade.material.dispose(); shade.geometry.dispose(); bodies.give(b); if (this.glow) bodies.give(this.glow); this.glow = null; } }; // glow: the same die in the heart's colours, while it wears them
}
function settle(d, x, z, y, lift = 0) { d.mesh.position.set(x, y * d.grow + lift, z); const up = Math.max(0, (y - seatY(d.b)) * d.grow + lift); d.shade.position.set(x + up * 0.1, 0.004, z + 0.05 + up * 0.12); d.shade.scale.setScalar(1.36 + up * 0.55); d.shade.material.opacity = Math.max(0.14, 0.95 - up * 0.42); d.mesh.scale.setScalar(d.grow * (1 - lift * 0.4)); } // a die you pick up draws in a little, so its bright square shows all round

// ------------------------------------------------------------------ one die, lying still
const VIEW = 1.62; let studio = null; // how many metres a picture shows: any die, with its shadow, fits
let closing = 0; const shots = new Map();
export function picture(spec, v, px) {
  const size = Math.round(px * Math.min(3, window.devicePixelRatio || 1)); const key = `${keyOf(spec)}|${v}|${size}`; let shot = shots.get(key);
  if (!shot) {
    clearTimeout(closing); studio ||= stageFor(document.createElement('canvas')); closing = setTimeout(() => { studio?.close(); studio = null; }, 5000);
    const { R, scene, cam } = studio; R.setPixelRatio(1); R.setSize(size, size, false); aim(cam, VIEW, VIEW); const d = dress(spec, studio); const val = v || topFace(spec);
    pose(d.b, val, -0.1, d.mesh.quaternion); settle(d, 0, 0, seatY(d.b)); d.u.uSide.value = d.rest;
    const mid = new THREE.Vector3(0, seatY(d.b) * d.grow, 0); const off = mid.clone().sub(toward.clone().multiplyScalar(mid.dot(toward))); cam.position.add(off); cam.updateMatrixWorld(true); // its middle in the middle
    scene.add(d.shade, d.mesh); R.render(scene, cam); scene.remove(d.shade, d.mesh); d.free();
    shot = document.createElement('canvas'); shot.width = shot.height = size; shot.getContext('2d').drawImage(R.domElement, 0, 0); if (shots.size > 160) shots.clear(); shots.set(key, shot);
  }
  const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(shot, 0, 0); return c;
}
export async function boot() {
  await Promise.race([document.fonts?.load('900 108px "Archivo Black"') ?? 0, wait(1500)]); // the digit 4 is a letter from this font
  const test = document.createElement('canvas'); if (!test.getContext('webgl2')) throw new Error('no 3D on this phone');
  test.getContext('webgl2').getExtension('WEBGL_lose_context')?.loseContext();
}

// ------------------------------------------------------------------ the nine dice of the fight
export function createTray(canvas, { onLand } = {}) {
  const stage = stageFor(canvas); const { R, scene, cam, bodies } = stage; const dice = {}; let place = null; let frame = 0; let last = 0; let roll = null; let dimTo = 0; let awayTo = 0; let dead = false; let rate = 1;
  const ray = new THREE.Raycaster(); const flat = new THREE.Plane(new THREE.Vector3(0, 1, 0)); const spot = new THREE.Vector3(); const pos = new THREE.Vector3(); const quat = new THREE.Quaternion();
  const wake = () => { if (!frame && !dead) { last ||= performance.now(); frame = requestAnimationFrame(tick); } };
  function home(d) { // where on the table this die must lie for its middle to sit in the middle of its square on the screen
    const [x, y] = place.at[d.slot] || [0, 0]; flat.constant = -seatY(d.b) * d.grow; ray.setFromCamera(new THREE.Vector2(x / place.w * 2 - 1, 1 - y / place.h * 2), cam); ray.ray.intersectPlane(flat, spot); d.x = spot.x; d.z = spot.z;
  }
  function lie(d) { if (!place) return; home(d); if (d.q) d.mesh.quaternion.copy(d.q); else pose(d.b, d.v || topFace(d.spec), d.turn, d.mesh.quaternion); d.u.uSide.value = d.rest; settle(d, d.x, d.z, seatY(d.b), d.up); part(d); } // q: just as it landed
  const UP = new THREE.Vector3(0, 1, 0); const twist = new THREE.Quaternion();
  function fly(d, dt) { // up, once or twice round, and down on the same number; brighter at the top
    const L = d.leap; L.t += dt; const u = Math.min(1, L.t / L.long); const top = Math.sin(Math.PI * u); d.mesh.quaternion.copy(twist.setFromAxisAngle(UP, (u * u * (3 - 2 * u)) * Math.PI * 2 * L.spin)).multiply(L.q);
    settle(d, d.x, d.z, seatY(d.b), L.high * 4 * u * (1 - u)); d.mesh.scale.setScalar(d.grow * (1 + 0.2 * top)); d.u.uDim.value = 0; d.mesh.material.emissiveIntensity = (d.lit ? 0.58 : 0.42) * (1 + 0.8 * top); if (u >= 1) land(d);
  }
  function land(d) { if (!d.leap) return; d.leap = null; d.up = 0; d.mesh.material.emissiveIntensity = d.lit ? 0.58 : 0.42; lie(d); }
  // Between turns the dice are off the table (d.gone 1), so the mat under them can be read. They shrink up into your hand, and the next throw brings them back
  function part(d) { if (!d.gone) { d.mesh.visible = d.shade.visible = true; return; } d.mesh.visible = d.shade.visible = d.gone < 1; d.mesh.position.y += d.gone * 0.9; d.mesh.scale.multiplyScalar(1 - d.gone * 0.7); d.shade.material.opacity *= 1 - d.gone; }
  function tick(now) {
    frame = 0; if (dead) return; const dt = Math.min(0.12, Math.max(0, now - last) / 1000); last = now; let more = false;
    if (roll) {
      roll.t += dt * PACE * rate; let all = true;
      for (const d of roll.dice) {
        const p = d.plan; const t = roll.t - p.delay; samplePlan(p, t, pos, quat); d.mesh.quaternion.copy(quat); settle(d, pos.x, pos.z, pos.y + ROLL.dishDepth * Math.min(1, t / p.T));
        const k = Math.max(0, Math.min(1, (t - p.T * 0.66) / (p.T * 0.3))); d.u.uSide.value = 1 - (1 - d.rest) * k; d.u.uDim.value = 0; d.up = 0;
        while (d.hits.length && d.hits[0].t <= t) { const e = d.hits.shift(); if (e.kind !== 'settle') onLand?.({ slot: d.slot, hard: Math.min(1, e.speed / 9) }); }
        if (t < p.T) all = false;
      }
      if (all) finish(); more = true;
    }
    for (const d of Object.values(dice)) {
      if (roll?.dice.includes(d)) continue; if (d.leap) { fly(d, dt); more = true; continue; } const goal = d.lifted ? 0.3 : 0; const going = d.gone !== awayTo; if (going) d.gone = awayTo ? Math.min(1, d.gone + dt * 5.5) : Math.max(0, d.gone - dt * 5.5); const near = Math.abs(goal - d.up) < 0.004; const dim = d.u.uDim.value; const to = Math.max(dimTo, d.idle ? 0.62 : 0); const calmDim = Math.abs(to - dim) < 0.01;
      if (!going && near && calmDim && d.up === goal && dim === to) continue; d.up = near ? goal : d.up + (goal - d.up) * Math.min(1, dt * 16); d.u.uDim.value = calmDim ? to : dim + (to - dim) * Math.min(1, dt * 9); if (place) { settle(d, d.x, d.z, seatY(d.b), d.up); part(d); } more = true;
    }
    if (place) R.render(scene, cam); if (more) wake(); else last = 0;
  }
  function finish() { const r = roll; roll = null; for (const d of r?.dice || []) { d.q = d.plan.qFinal.clone(); d.u.uDim.value = 0; lie(d); } r?.done(); }
  const lost = (e) => { e.preventDefault(); }; const back = () => { for (const d of Object.values(dice)) lie(d); wake(); }; canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', back);
  const seen = () => { if (!document.hidden) wake(); }; document.addEventListener('visibilitychange', seen); // a phone may drop the picture while you are away
  const T = {
    layout(p) { place = p; R.setPixelRatio(Math.min(2.5, window.devicePixelRatio || 1)); R.setSize(p.w, p.h, false); canvas.style.width = `${p.w}px`; canvas.style.height = `${p.h}px`; const u = PITCH / p.pitch; aim(cam, p.w * u, p.h * u); if (!roll) for (const d of Object.values(dice)) lie(d); wake(); },
    put(slot, spec, v) { const old = dice[slot]; if (old) { scene.remove(old.mesh, old.shade); old.free(); delete dice[slot]; } if (spec) { const d = dice[slot] = Object.assign(dress(spec, stage), { slot, v, turn: (Math.random() - 0.5) * 0.3, up: 0, lifted: false, gone: awayTo }); d.u.uDim.value = dimTo; scene.add(d.shade, d.mesh); lie(d); } wake(); },
    show(slot, v) { const d = dice[slot]; if (!d || roll?.dice.includes(d) || !v || d.v === v) return; land(d); d.v = v; d.q = null; lie(d); wake(); },
    lift(slot, on) { const d = dice[slot]; if (d && d.lifted !== on) { d.lifted = on; wake(); } },
    leap(slot, { high = 0.8, spin = 1, ms = 420 } = {}) { const d = dice[slot]; if (!d || !place || roll?.dice.includes(d)) return; land(d); lie(d); d.leap = { t: 0, high, spin, long: ms / 1000, q: d.mesh.quaternion.clone() }; wake(); }, // a die that is part of a straight
    hop(slot) { T.lift(slot, true); setTimeout(() => T.lift(slot, false), 130); },
    light(slot, sym) { const d = dice[slot]; if (!d || (d.lit || null) === (sym || null)) return; d.lit = sym || null; const was = d.glow; d.glow = sym ? bodies.take({ ...d.spec, lit: sym }) : null; const b = d.glow || d.b; const m = d.mesh.material; m.map = m.emissiveMap = b.map; if (was) bodies.give(was); m.emissiveIntensity = sym ? 0.58 : 0.42; wake(); }, // the same shape in other colours
    idle(slot, on) { const d = dice[slot]; if (d && !!d.idle !== on) { d.idle = on; wake(); } }, // it pays nothing as things stand
    away(on, now = false) { const to = on ? 1 : 0; if (now) for (const d of Object.values(dice)) { d.gone = to; lie(d); } if (awayTo !== to || now) { awayTo = to; wake(); } }, // off the table, or back on it
    dim(on) { const to = on ? 1 : 0; if (dimTo !== to) { dimTo = to; wake(); } },
    roll(to, { toss = false } = {}) {
      if (!place) return Promise.resolve(); if (roll) finish(); const list = Object.keys(to).map((k) => dice[k]).filter(Boolean); if (!list.length) return Promise.resolve(); rate = 1;
      for (const d of list) { land(d); d.v = to[d.slot]; d.lifted = d.idle = false; home(d); if (d.gone) d.mesh.position.set(d.x * 0.7, 2.6, HAND); d.gone = 0; part(d); } // from your hand, at the front of the table
      const still = Object.values(dice).filter((d) => !list.includes(d)).map((d) => ({ x: d.x, y: d.b.inR, z: d.z, r: (d.b.poly.inR + d.b.poly.outR) * 0.47 }));
      const plans = planRoll(list.map((d) => ({ slot: d.slot, die: d.b, start: { pos: new THREE.Vector3(d.x, d.mesh.position.y / d.grow, d.z), quat: d.mesh.quaternion.clone() }, sock: new THREE.Vector3(d.x, 0, d.z), label: d.v, away: [0, -1] })), still, { seed: Math.floor(Math.random() * 1e9), mode: toss ? 'toss' : 'throw', maxAttempts: 16 });
      for (const d of list) { d.plan = plans[d.slot]; d.hits = [...d.plan.events]; }
      return new Promise((done) => { roll = { t: 0, dice: list, done }; wake(); });
    },
    hurry() { if (roll) rate = 4; },
    destroy() { dead = true; cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', seen); canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', back); const r = roll; roll = null; r?.done(); for (const d of Object.values(dice)) d.free(); stage.close(); },
    get holding() { return { pictures: bodies.size, bytes: bodies.bytes() }; },
  };
  return T;
}
