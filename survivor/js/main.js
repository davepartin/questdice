// QuestDice Survivor: which screen is showing, and saving the run after every tap.
//   ctx.run, ctx.slot        the run being played (engine state) and which of the three places it lives in
//   ctx.save()               call after every change to ctx.run
//   ctx.start(slot, {name, look}, ranked)  ctx.resume(slot)  ctx.home()  ctx.finish()  (finish: the run is over; records it and frees its place)
import { newRun, carryOn, endOf, tipFor, VERSION } from './engine.js'; import { loadSlots, saveSlot, clearSlot, addRecord, loadPrefs } from './store.js';
import * as track from './track.js'; import * as send from './send.js'; import * as fresh from './fresh.js'; import { post } from './leaders.js';
import { readyDice } from './dice.js'; import { mountHome, mountOver } from './home.js'; import { mountBattle } from './battle.js';
const app = document.getElementById('app'); let now = null;
function show(mount, ...args) { now?.destroy?.(); app.replaceChildren(); now = mount(app, ctx, ...args); }
const ctx = {
  run: null, slot: null,
  save() { if (ctx.run && ctx.slot != null) { saveSlot(ctx.slot, ctx.run); send.soon(ctx.run); } },
  start(slot, who, ranked = null) { if (fresh.reload({ start: [slot, who, ranked] })) return; ctx.slot = slot; ctx.run = newRun({ ...who, seed: ctx.seed ?? undefined }); track.begin(ctx.run, send.nextRun()); ctx.run.log.ranked = ranked; ctx.save(); show(mountBattle); },
  resume(slot) { const r = loadSlots()[slot]; if (!r || r.v !== VERSION) return false; if (fresh.reload({ resume: slot })) return true; ctx.slot = slot; ctx.run = carryOn(r); track.follow(ctx.run, loadPrefs().runs || 1); if (r.phase === 'over') ctx.finish(); else show(mountBattle); return true; },
  home() { if (ctx.run) { track.putAway(ctx.run); send.atOnce(ctx.run); } ctx.save(); ctx.run = null; ctx.slot = null; show(mountHome); between(); },
  finish() { const end = { ...endOf(ctx.run), season: ctx.run.log?.season || 'pre', ranked: ctx.run.log?.ranked ?? null }; send.atOnce(ctx.run, { end: end.won ? 'won' : 'fell', killer: end.killer || '' }); const place = addRecord(end); const last = { slot: ctx.slot, end, place, tip: tipFor(ctx.run) }; clearSlot(ctx.slot); ctx.run = null; ctx.slot = null; show(mountOver, last); fresh.look(); },
};
// A newer game loads by itself while the title screen is all there is. With a page of it open, or at the end of a run, it waits for the button that begins the next battle
const between = () => fresh.look().then((yes) => { if (yes && !ctx.run && document.visibilityState === 'visible' && app.children.length === 1 && app.firstElementChild.matches('.hm') && !app.querySelector('.sheet, .hm-page')) fresh.reload(); });
const q = new URLSearchParams(location.search); if (q.has('seed')) ctx.seed = Number(q.get('seed'));
document.addEventListener('gesturestart', (e) => e.preventDefault()); // no pinch zoom on iPhone
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send.atOnce(ctx.run, {}, true); else { send.wake(); post(); if (!ctx.run) between(); } }); addEventListener('online', () => { send.wake(); post(); }); send.wake(); post(); // the phone is put down or picked up
await Promise.race([readyDice(), new Promise((r) => setTimeout(r, 6000))]); // the solid dice; on a very slow line the flat ones do until they come
if (q.has('debug')) window.QDS = { ctx, show };
const then = fresh.takeUp(); if (then?.start) ctx.start(...then.start); else if (!then || !ctx.resume(then.resume)) ctx.home();
