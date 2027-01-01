// What the playtest runs say when they are put side by side. No DOM and no web: used by Dave's page (friends.js) and by tools/friends.mjs.
//   A run here is one svRuns document (send.js): { id, uid, name, v, secs, round, score, turn, end, killer, updated, own, nth, moves, best, stuck, again, ... }
import { WEAPONS, TALENTS, POWERS, BOONS, SLOT_NAME, STEP_NAME, METALS } from './data.js'; import { turnsOf } from './track.js';
export const middle = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
const LIVE = 15 * 60 * 1000;
const GOLD_FROM = '20261228d'; const HOME_FROM = '20270102d'; export const scoreWord = (r) => (r.v === 'dev' || r.v >= HOME_FROM ? (r.end === 'won' ? 'gold brought home' : 'gold carried') : r.v >= GOLD_FROM ? 'gold made' : 'points'); // the score was points, then all the gold ever made, and now what you bring home
export const stateOf = (r, now = Date.now()) => (r.end === 'won' ? 'won' : r.end === 'fell' ? 'fell' : r.end === 'retired' ? 'retired' : now - r.updated < LIVE ? 'playing' : 'stopped');
export const howEnded = (r, now) => ({ won: 'Beat the game', fell: r.killer ? `Fell to ${/^(The |Sir |Big )|,/.test(r.killer) ? r.killer : `the ${r.killer}`}` : 'Fell', retired: 'Retired', playing: 'Playing now', stopped: 'Put it down, not finished' })[stateOf(r, now)];
export const time = (secs) => (secs < 60 ? `${secs} sec` : secs < 5400 ? `${Math.round(secs / 60)} min` : `${(secs / 3600).toFixed(1)} hours`);
const most = (list) => { const m = new Map(); for (const x of list) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
// One card is one phone. The name is the last one typed on it.
export function people(runs) {
  const by = new Map(); for (const r of runs) (by.get(r.uid) || by.set(r.uid, []).get(r.uid)).push(r);
  return [...by.values()].map((list) => { list.sort((a, b) => b.started - a.started); return { uid: list[0].uid, name: list[0].name, phone: list[0].phone, runs: list, best: Math.max(...list.map((r) => r.round)), secs: list.reduce((a, r) => a + r.secs, 0), last: Math.max(...list.map((r) => r.updated)) }; }).sort((a, b) => b.last - a.last);
}
export function together(runs, now) {
  const done = runs.filter((r) => r.end === 'fell' || r.end === 'won'); const folk = people(runs); const answered = new Map(); for (const p of folk) { const a = p.runs.find((r) => r.again); if (a) answered.set(p.uid, a.again); } // the latest answer each phone gave
  const again = { Yes: 0, Maybe: 0, No: 0 }; for (const a of answered.values()) if (a in again) again[a] += 1;
  return { people: folk.length, runs: runs.length, finished: done.length, won: done.filter((r) => r.end === 'won').length, stopped: runs.filter((r) => stateOf(r, now) === 'stopped').length, middle: middle(done.map((r) => r.round)), secs: runs.reduce((a, r) => a + r.secs, 0), back: folk.filter((p) => p.runs.length > 1).length, again, killers: most(done.map((r) => r.killer).filter(Boolean)), said: runs.filter((r) => r.best || r.stuck).sort((a, b) => b.updated - a.updated) };
}
// "weapon=axe" -> "Battle Axe"
export function cardName(key) {
  const [kind, id] = String(key).split('='); const place = SLOT_NAME[id] || id;
  return ({ weapon: WEAPONS[id]?.name, talent: TALENTS[id]?.name, grow: `Bigger ${place}`, metal: `Better metal, ${place}`, learn: POWERS[id]?.name, level: POWERS[id] && `${POWERS[id].name}, stronger`, boon: BOONS[id]?.name, keep: 'Kept what they had' })[kind] || String(key);
}
export const cardSaid = (c) => { const kind = c.took.split('=')[0]; const only = kind === 'keep' || (kind === 'boon' && BOONS[c.took.split('=')[1]]?.steps.length === 1); return `${cardName(c.took)}${POWERS[c.side] ? `, in place of ${POWERS[c.side].name}` : c.side ? `, ${SLOT_NAME[c.side].split(' ')[0].toLowerCase()}` : ''}${only ? '' : ` (${kind === 'metal' ? METALS[Math.min(2, c.step + 1)] : STEP_NAME[c.step]})`}`; };
// One turn in plain words
export function turnSaid(t) {
  const out = []; if (t.row) out.push(`straight of ${t.row}`); if (t.rolls) out.push(t.rolls === 1 ? 'rolled again' : `rolled again ${t.rolls} times`); if (t.heart) out.push(`turned the heart ${t.heart > 0 ? 'up' : 'down'}`); if (t.heals) out.push(t.heals === 1 ? 'healed' : `healed ${t.heals} times`);
  for (const [p, n] of most(t.powers)) out.push(`${POWERS[p]?.name || p}${n > 1 ? ` ×${n}` : ''}`); return out.join(', ');
}
export { turnsOf };
