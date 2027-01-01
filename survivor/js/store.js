// Saves and records, on this phone only. No DOM. Everything lives under "qdsurvivor."; the bigger game's saves sit beside ours and are never touched.
//   loadSlots() -> three places, each null or a run. A run from other rules, or a broken one, comes back with a different `v`: show it, retire it, never play it.
//   saveSlot(i, run)  clearSlot(i) -> true if the phone kept it     addRecord(end) -> its place (0 is the best) or -1     loadRecords() -> best first
//   storeHealth() -> 'ok', 'full' or 'blocked'     loadPrefs() / savePrefs({ name, look, seen })
import { VERSION } from './engine.js';
const K = 'qdsurvivor.slots'; const R = 'qdsurvivor.records'; const P = 'qdsurvivor.prefs'; const PROBE = 'qdsurvivor.probe';
export const SLOTS_MAX = 3; export const RECORDS_MAX = 100;
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x, d = 0) => (Number.isFinite(x) ? x : d);
const box = () => { try { return globalThis.localStorage || null; } catch { return null; } }; // some phones throw just for asking
const isFull = (e) => /quota/i.test(`${e?.name} ${e?.message}`) || e?.code === 22 || e?.code === 1014;

// What could not be written is remembered here until the page closes, so a phone that will not save can still play.
const kept = new Map(); let trouble = '';
function read(k, d) {
  let raw = null; if (kept.has(k)) raw = kept.get(k); else try { raw = box()?.getItem(k) ?? null; } catch { return d; }
  if (raw == null) return d;
  try { return JSON.parse(raw) ?? d; } catch { if (!kept.has(k)) try { const b = box(); if (b.getItem(`${k}.bad`) == null) b.setItem(`${k}.bad`, raw); } catch { /* nothing more to do */ } return d; } // unreadable: keep a copy before it is written over
}
function write(k, v) {
  const raw = JSON.stringify(v); const b = box();
  try { if (!b) throw new Error('blocked'); b.setItem(k, raw); kept.delete(k); if (!kept.size) trouble = ''; return true; } catch (e) { kept.set(k, raw); trouble = b && isFull(e) ? 'full' : 'blocked'; return false; }
}
export function storeHealth() {
  if (trouble) { for (const [k, raw] of [...kept]) try { box().setItem(k, raw); kept.delete(k); } catch { return trouble; } trouble = ''; } // room again? then catch up
  const b = box(); if (!b) return 'blocked';
  try { b.setItem(PROBE, '1'); const ok = b.getItem(PROBE) === '1'; b.removeItem(PROBE); return ok ? 'ok' : 'blocked'; } catch (e) { return isFull(e) ? 'full' : 'blocked'; }
}

// ------------------------------------------------------------------ three heroes
const rawSlots = () => { const a = read(K, []); return Array.from({ length: SLOTS_MAX }, (_, i) => (Array.isArray(a) && a[i]) || null); };
const whole = (r) => isObj(r.dice) && Array.isArray(r.foes) && Array.isArray(r.powers) && Array.isArray(r.decks) && isObj(r.stats) && typeof r.phase === 'string' && ['hp', 'maxHp', 'magic', 'round', 'score', 'turn', 'rng'].every((k) => Number.isFinite(r[k]));
function slotOf(r) {
  if (r == null) return null;
  if (isObj(r) && r.v === VERSION && whole(r)) return r;
  if (!isObj(r)) r = {};
  return { ...r, v: r.v === VERSION || r.v == null ? 'broken' : r.v, name: String(r.name || 'Knight'), round: num(r.round), score: num(r.score) };
}
export const loadSlots = () => rawSlots().map(slotOf);
export function saveSlot(i, run) { if (!Number.isInteger(i) || i < 0 || i >= SLOTS_MAX) return false; const a = rawSlots(); a[i] = run ?? null; return write(K, a); }
export const clearSlot = (i) => saveSlot(i, null);

// ------------------------------------------------------------------ records: they outlive every change to the rules
// Whoever beat the game stands first, by gold made; then everyone else, by how far they got and then by gold. An equal run keeps its earlier place.
// made: the gold it is ranked by. home: it was scored by what it brought home; the older runs, scored by all they ever gathered, come after those and are listed by themselves.
const byBest = (x, y) => (y.home != null) - (x.home != null) || !!y.won - !!x.won || (x.won ? 0 : y.round - x.round) || y.made - x.made;
export function loadRecords() {
  const a = read(R, []); const seen = new Set(); const out = [];
  for (const r of Array.isArray(a) ? a : []) {
    if (!isObj(r) || !Number.isFinite(r.round)) continue;
    const id = String(r.id ?? `old-${r.round}-${num(r.score)}-${num(r.at)}`); if (seen.has(id)) continue; seen.add(id);
    out.push({ ...r, id, name: String(r.name || 'Knight'), score: num(r.score), made: num(r.made ?? r.stats?.goldEarned), won: !!r.won, kills: num(r.kills), turns: num(r.turns), at: num(r.at) });
  }
  return out.sort(byBest);
}
export function addRecord(end) {
  const a = loadRecords(); if (!isObj(end)) return -1;
  const id = String(end.id ?? `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  if (!a.some((r) => r.id === id)) a.push({ ...end, id, round: num(end.round), score: num(end.score), made: num(end.made), won: !!end.won, rules: VERSION, at: Date.now() }); // the same run is only ever written once
  a.sort(byBest); for (const n of [RECORDS_MAX, 40, 15]) if (write(R, a.slice(0, n)) || trouble !== 'full') break; // a full phone keeps the best ones
  const at = a.findIndex((r) => r.id === id); return at < RECORDS_MAX ? at : -1;
}

// ------------------------------------------------------------------ small things to remember
export const loadPrefs = () => { const p = read(P, {}); return isObj(p) ? p : {}; };
export const savePrefs = (more) => write(P, { ...loadPrefs(), ...more });
