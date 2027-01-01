// The leaderboard everyone can see: one line a player, their best run of the season. Only ranked quests count (they choose ranked or practice before the first roll), and it shows only the name they typed, how far they got and the gold they brought home.
// One line is one document, svBoard/{season}/scores/{guest}. `rank` puts it in order: 1000 and the gold for whoever beat the Queen, the round for anyone else.
// firestore.rules lets a phone write only its own line, only from a run it really sent, and only if it is better. Any line can be played again to check it: tools/leaders.mjs.
//   joined() -> their name there, or ''     join(name): a run from before there was a choice, or a new name for the one that is up     leave()     post() -> 'ok', 'none', 'wait' or 'off'     table() -> { all, me, state }     takeDown(line)  putBack(id)  takenDown()  (Dave only)
import { SEASON } from './data.js'; import { call, guest, unpack, sending, arrived } from './send.js'; import { loadPrefs, savePrefs, loadRecords } from './store.js';
const LIST = `svBoard/${SEASON.id}/scores`; const MOST = 200; const WON = 1000; const NAMELESS = 'Knight'; export const NAME_MOST = 14;
const ok = (r) => { if (!r.ok) throw Object.assign(new Error('no'), { status: r.status }); return r; };

export const joined = () => String(loadPrefs().board || '');
export const nameOf = (s) => Array.from(String(s || '').replace(/[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, ' ').replace(/\s+/g, ' ').trim()).slice(0, NAME_MOST).join('').trim();
const nameFor = (r) => { const { boardAs: as, board } = loadPrefs(); return as?.run === r.id ? as.name : nameOf(r.name) && r.name !== NAMELESS ? nameOf(r.name) : String(board || ''); }; // the name that run was played under, unless they changed it afterwards
export const rankOf = (r) => (r.won ? WON + r.home : r.round);
export const myBest = () => loadRecords().find((r) => r.home != null && r.ranked !== false && (r.season || 'pre') === SEASON.id) || null; // they come best first. A practice quest never counts. Runs from before the score was the gold you bring home do not count

// Sends this phone's best run, if that is not what the board already has. 'wait': no signal, or the run itself has not arrived yet; it goes next time. 'off': Dave took this line down.
let line = Promise.resolve(); export const post = () => (line = line.then(send, send));
async function send() {
  const r = myBest(); if (!sending || !joined() || !r) return 'none'; const name = nameFor(r);
  const mark = [SEASON.id, name, r.id, rankOf(r)].join('|'); if (loadPrefs().boardSent === mark) return 'ok';
  try {
    if (!(await arrived(r.id))) return 'wait';
    const { uid } = await guest(); const g = await call(`${LIST}/${uid}`, { method: 'PATCH', body: { name, look: r.look || '', run: r.id, round: r.round, won: r.won, gold: r.won ? r.home : 0, rank: rankOf(r), at: r.at } });
    if (g.ok) { savePrefs({ boardSent: mark }); return 'ok'; }
    return g.status === 403 && (await call(`svOff/${uid}`)).ok ? 'off' : 'wait';
  } catch { return 'wait'; }
}
export function join(name) { const r = myBest(); savePrefs({ board: nameOf(name), boardAs: r && { run: r.id, name: nameOf(name) }, boardSent: '' }); return post(); }
export async function leave() { const { uid } = await guest(); ok(await call(`${LIST}/${uid}`, { method: 'DELETE' })); savePrefs({ board: '', boardSent: '' }); }

// The whole board, best first. Equal runs share a place, and the earlier one is listed first.
async function lines() { return ((await ok(await call(`${LIST}?pageSize=${MOST}&orderBy=${encodeURIComponent('rank desc')}`)).json()).documents || []).map(unpack); }
export async function table() {
  if (!sending) throw Object.assign(new Error('no'), { status: 403 });
  let state = await post(); let all = await lines(); const { uid } = await guest(); const here = () => all.some((x) => x.id === uid);
  if (state === 'ok' && !here() && all.length < MOST) { savePrefs({ boardSent: '' }); state = await post(); if (state === 'ok') all = await lines(); } // it was there once: taken down, or lost
  all.sort((a, b) => b.rank - a.rank || a.at - b.at); for (const x of all) { x.place = 1 + all.filter((y) => y.rank > x.rank).length; x.me = x.id === uid; }
  return { all, me: all.find((x) => x.me) || null, state };
}

// Dave's page (friends.js): a name or a score that should not be there. It stays down until he puts it back.
export async function takeDown(x) { ok(await call(`svOff/${x.id}`, { method: 'PATCH', body: { name: x.name, at: Date.now() } })); ok(await call(`${LIST}/${x.id}`, { method: 'DELETE' })); }
export async function putBack(id) { ok(await call(`svOff/${id}`, { method: 'DELETE' })); }
export async function takenDown() { return ((await ok(await call('svOff?pageSize=100')).json()).documents || []).map(unpack); }
