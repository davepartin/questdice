// The test runs go to Dave's own database (Firestore), so he can see how his playtesters do. What is sent: the name they typed, the kind of phone, their choices and their answers. Nothing else.
// The home screen says so. The game never waits for any of this and plays the same without it: what cannot be sent is kept on the phone and tried again later.
// One run is one document, svRuns/{run.id}, written again as the run goes on. Each phone signs in as a nameless guest and can only write its own runs; only the page in friends/ can read them (firestore.rules).
import { loadPrefs, savePrefs } from './store.js'; import { secondsOf } from './track.js';
const PROJECT = 'questdice-eef50'; const KEY = 'AIzaSyBAY7ni6NguA032aEheGbbhAcVdZ4RP7UM'; // public identifiers, not secrets: firestore.rules is what protects the runs
const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`; const GUEST = 'qdsurvivor.guest'; const UNSENT = 'qdsurvivor.unsent'; const KEEP = 6; const GAP = 20000;
const loc = globalThis.location; export const sending = !!loc && (loc.hostname === 'davepartin.github.io' || new URLSearchParams(loc.search).has('watch')); // never from a copy on someone's computer
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }; const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full: this one is lost, and the game goes on */ } };
const BUILD = new URL(import.meta.url).searchParams.get('v') || 'dev';

// ------------------------------------------------------------------ the guest, and the plain web calls
let token = null; let good = 0; let asking = null;
const post = async (url, body, form) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(body) : JSON.stringify(body) }); if (!r.ok) throw Object.assign(new Error(`${r.status}`), { status: r.status }); return r.json(); };
export async function guest() {
  if (token && Date.now() < good) return token; if (asking) return asking;
  asking = (async () => {
    const was = load(GUEST);
    if (was.refresh) try { const r = await post(`https://securetoken.googleapis.com/v1/token?key=${KEY}`, { grant_type: 'refresh_token', refresh_token: was.refresh }, true); keep(GUEST, { uid: r.user_id, refresh: r.refresh_token }); good = Date.now() + (Number(r.expires_in) - 120) * 1000; return (token = { id: r.id_token, uid: r.user_id }); } catch (e) { if (e.status !== 400) throw e; } // the guest is gone: be a new one
    const r = await post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`, { returnSecureToken: true }); keep(GUEST, { uid: r.localId, refresh: r.refreshToken }); good = Date.now() + (Number(r.expiresIn) - 120) * 1000; return (token = { id: r.idToken, uid: r.localId });
  })().finally(() => { asking = null; }); return asking;
}
const pack = (d) => ({ fields: Object.fromEntries(Object.entries(d).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(Math.round(v)) } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v ?? '') }])) });
export const unpack = (d) => ({ id: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, 'integerValue' in v ? Number(v.integerValue) : 'booleanValue' in v ? v.booleanValue : v.stringValue ?? ''])) });
export async function call(path, { method = 'GET', body, last = false } = {}) { const t = await guest(); return fetch(`${DOCS}/${path}`, { method, keepalive: last, headers: { Authorization: `Bearer ${t.id}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(pack({ ...body, ...(body.uid === '' ? { uid: t.uid } : {}) })) }); }

// ------------------------------------------------------------------ one run, as it is sent
const phone = () => { const ua = navigator.userAgent; return `${/iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : 'Computer'} ${innerWidth}x${innerHeight}`; };
export function sheetOf(run, more = {}) {
  const moves = run.log?.moves || []; const p = loadPrefs();
  return { uid: '', name: run.name, look: run.look || '', v: BUILD, seed: run.seed || 0, started: run.log?.at || Date.now(), updated: Date.now(), secs: secondsOf(moves), round: run.round, score: run.score, turn: run.turn, hp: run.hp, max: run.maxHp, end: '', killer: '',
    phone: phone(), own: !!p.own || navigator.webdriver === true, tips: !p.tipsOff, nth: run.log?.nth || 1, moves: moves.join('|').slice(0, 60000), best: '', stuck: '', again: '', ...more };
}

// ------------------------------------------------------------------ sending: now and then during a run, and at once when it matters
let timer = null; let sent = 0; let shut = 0; let final = null; let busy = false;
const put = (id, doc) => { const all = load(UNSENT); all[id] = doc; for (const k of Object.keys(all).slice(0, -KEEP)) delete all[k]; keep(UNSENT, all); };
async function flush(last = false) {
  if (!sending || (busy && !last) || Date.now() < shut) return; busy = true; sent = Date.now();
  try {
    for (const [id, doc] of Object.entries(load(UNSENT))) {
      const r = await call(`svRuns/${id}`, { method: 'PATCH', body: doc, last }); if (!r.ok) { shut = Date.now() + 120000; break; } // not let in yet, or the line is down: wait a while
      const all = load(UNSENT); if (all[id]?.updated === doc.updated) { delete all[id]; keep(UNSENT, all); }
    }
  } catch { shut = Date.now() + 30000; } finally { busy = false; }
}
export const wake = () => { if (sending) flush(); };
export function soon(run) { if (!sending || !run?.log || !run.log.moves.length || timer) return; timer = setTimeout(() => { timer = null; if (final?.id !== run.id) { put(run.id, sheetOf(run)); flush(); } }, Math.max(1500, sent + GAP - Date.now())); }
export function atOnce(run, more, last = false) { if (!sending || !run?.log || !run.log.moves.length) return; clearTimeout(timer); timer = null; const doc = sheetOf(run, more); if (more?.end) final = { id: run.id, doc }; put(run.id, doc); flush(last); }
export function answer(say) { if (!sending || !final) return; Object.assign(final.doc, say, { updated: Date.now() }); put(final.id, final.doc); shut = 0; flush(); }
// Has this run reached the database? If not, it goes now. Its line on the leaderboard has to wait for it.
export async function arrived(id) { for (let i = 0; i < 15 && busy; i++) await new Promise((r) => setTimeout(r, 400)); if (load(UNSENT)[id]) { shut = 0; await flush(); } return !load(UNSENT)[id]; }
export const nextRun = () => { const n = (loadPrefs().runs || 0) + 1; savePrefs({ runs: n }); return n; };
