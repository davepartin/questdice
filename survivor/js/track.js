// What a playtester did, written down while they play. The screens use this in place of engine.js: the same rules, and after every real move one short line in run.log.moves.
// With the seed, the lines are the whole run: replay() plays it again, move for move (tools/replay.mjs). Only the run being played is written down, never the copies the screen uses to look ahead.
//   R roll    XNW,W reroll    P<power>    M heal    H+ H- turn the heart    T<uid> aim    L<what the turn did> lock in    D<deck>:<cards seen>    C<card>.<size>.<side>:<card taken>
//   S<round> a run that began before anything was written down    B came back to it    Z put it away          each ends in ~ and how long they took, in tenths of a second
export * from './engine.js';
import * as E from './engine.js'; import { SLOTS, SEASON } from './data.js';
let live = null; let last = 0;
const note = (s, line) => { if (s !== live || !s.log) return; const t = Date.now(); s.log.moves.push(`${line}~${Math.max(0, Math.min(99999, Math.round((t - last) / 100)))}`); last = t; };
// Begin writing down a new run, or carry on with one that was saved.
export function begin(run, nth = 1) { run.log = { at: Date.now(), nth, season: SEASON.id, moves: [] }; live = run; last = Date.now(); }
export function follow(run, nth = 1) { live = run; last = Date.now(); if (!run.log) { run.log = { at: Date.now(), nth, moves: [] }; note(run, `S${run.round}`); } note(run, 'B'); }
export function putAway(run) { note(run, 'Z'); if (live === run) live = null; }

export function roll(s) { const ok = E.roll(s); if (ok) note(s, 'R'); return ok; }
export function reroll(s, slots) { const ok = E.reroll(s, slots); if (ok) note(s, `X${slots.join(',')}`); return ok; }
export function usePower(s, id) { const ok = E.usePower(s, id); if (ok) note(s, `P${id}`); return ok; }
export function mend(s) { const n = E.mend(s); if (n) note(s, 'M'); return n; }
export function turnHeart(s, dir) { const ok = E.turnHeart(s, dir); if (ok) note(s, dir > 0 ? 'H+' : 'H-'); return ok; }
export function setTarget(s, uid) { const was = s.target; const ok = E.setTarget(s, uid); if (ok && was !== uid) note(s, `T${uid}`); return ok; }
export function lockIn(s) {
  if (s !== live || !s.log) return E.lockIn(s); if (s.phase !== 'shape') return null;
  const was = { round: s.round, hp: s.hp, dealt: s.stats.dealt, foes: s.foes.length, free: s.freeLeft, board: SLOTS.map((k) => (s.board[k] || 0).toString(36)).join('') }; const row = E.tally(s).combos.find((x) => x.kind === 'straight')?.length || 0; const ev = E.lockIn(s); if (!ev) return ev;
  const hurt = ev.reduce((a, e) => a + (e.t === 'foe' ? e.hurt : e.t === 'thorns' ? e.n : 0), 0); const fell = ev.filter((e) => e.t === 'fall').length || (s.phase === 'over' ? s.foes.filter((f) => f.hp <= 0).length : 0);
  note(s, `L${[was.round, was.hp, s.hp, s.stats.dealt - was.dealt, hurt, fell, row, s.magic, was.foes, was.free, was.board].join(',')}`); return ev;
}
export function chooseDeck(s, deck) { const o = E.chooseDeck(s, deck); if (o) note(s, `D${deck}:${o.cards.map((c) => c.key.replace(':', '=')).join(',')}`); return o; }
export function takeCard(s, i, step = 0, side = null) { const key = s.offer?.cards[i]?.key.replace(':', '='); const ok = E.takeCard(s, i, step, side); if (ok) note(s, `C${i}.${step}.${side || '-'}:${key}`); return ok; }

// ------------------------------------------------------------------ reading it back
export const read = (moves) => (Array.isArray(moves) ? moves : String(moves || '').split('|')).filter(Boolean).map((m) => { const at = m.lastIndexOf('~'); return { code: m[0], rest: m.slice(1, at < 0 ? undefined : at), wait: at < 0 ? 0 : Number(m.slice(at + 1)) / 10 }; });
// The same run again from its seed. Stops, and says where, if a move no longer fits (the rules have changed since: use the files of that version).
export function replay({ seed, name, look, moves }, each) {
  const s = E.newRun({ seed, name, look }); let n = 0;
  for (const { code, rest, wait } of read(moves)) {
    let ok = true; const [a, b] = rest.split(':');
    if (code === 'S') return { s, n, broke: 'began before it was written down' };
    if (code === 'R') ok = E.roll(s); else if (code === 'X') ok = E.reroll(s, rest.split(',')); else if (code === 'P') ok = E.usePower(s, rest); else if (code === 'M') ok = !!E.mend(s); else if (code === 'H') ok = E.turnHeart(s, rest === '+' ? 1 : -1);
    else if (code === 'T') ok = E.setTarget(s, Number(rest)); else if (code === 'L') { ok = !!E.lockIn(s); if (ok && s.hp !== Number(rest.split(',')[2])) ok = false; } else if (code === 'D') { const o = E.chooseDeck(s, a); ok = !!o && o.cards.map((c) => c.key.replace(':', '=')).join(',') === b; }
    else if (code === 'C') { const [i, step, side] = a.split('.'); ok = E.takeCard(s, Number(i), Number(step), side === '-' ? null : side); }
    if (!ok) return { s, n, broke: `${code}${rest}` }; n += 1; each?.(s, code, rest, wait);
  }
  return { s, n, broke: null };
}
// Turn by turn, for a person to read: { round, hp, left, dealt, hurt, fell, row, magic, foes, free, board, rolls, powers, heals, heart, aims, secs, cards: [{ deck, seen, took, step, side, secs }] }
export function turnsOf(moves) {
  const out = []; let t = null; const fresh = () => ({ rolls: 0, powers: [], heals: 0, heart: 0, aims: 0, secs: 0, cards: [], away: false }); t = fresh(); let deck = null;
  for (const { code, rest, wait } of read(moves)) {
    if (code === 'B' || code === 'Z') { t.away = true; continue; } if (code === 'D') { const [d, seen] = rest.split(':'); deck = { deck: d, seen: (seen || '').split(','), secs: wait }; continue; }
    if (code === 'C') { const [a, took] = rest.split(':'); const [, step, side] = a.split('.'); out.at(-1)?.cards.push({ ...deck, took, step: Number(step), side: side === '-' ? null : side, secs: (deck?.secs || 0) + wait }); deck = null; continue; }
    t.secs += wait; if (code === 'X') t.rolls += 1; if (code === 'P') t.powers.push(rest); if (code === 'M') t.heals += 1; if (code === 'H') t.heart = rest === '+' ? 1 : -1; if (code === 'T') t.aims += 1;
    if (code === 'L') { const [round, hp, left, dealt, hurt, fell, row, magic, foes, free] = rest.split(',').map(Number); out.push({ ...t, round, hp, left, dealt, hurt, fell, row, magic, foes, free, board: rest.split(',')[10] }); t = fresh(); }
  }
  return out;
}
// Time really spent playing: a long pause (the phone was put down) counts as two minutes at most
export const secondsOf = (moves) => Math.round(read(moves).reduce((a, m) => a + (m.code === 'B' ? 0 : Math.min(120, m.wait)), 0));
