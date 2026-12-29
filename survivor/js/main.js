// QuestDice Survivor: which screen is showing, and saving the run after every tap.
//   ctx.run, ctx.slot        the run being played (engine state) and which of the three places it lives in
//   ctx.save()               call after every change to ctx.run
//   ctx.start(slot, {name, look})  ctx.resume(slot)  ctx.home()  ctx.finish()  (finish: the run is over; records it and frees its place)
import { newRun, carryOn, endOf, tipFor, VERSION } from './engine.js'; import { loadSlots, saveSlot, clearSlot, addRecord, loadPrefs } from './store.js';
import * as track from './track.js'; import * as send from './send.js';
import { readyDice } from './dice.js'; import { mountHome, mountOver } from './home.js'; import { mountBattle } from './battle.js';
const app = document.getElementById('app'); let now = null;
function show(mount, ...args) { now?.destroy?.(); app.replaceChildren(); now = mount(app, ctx, ...args); }
const ctx = {
  run: null, slot: null,
  save() { if (ctx.run && ctx.slot != null) { saveSlot(ctx.slot, ctx.run); send.soon(ctx.run); } },
  start(slot, who) { ctx.slot = slot; ctx.run = newRun({ ...who, seed: ctx.seed ?? undefined }); track.begin(ctx.run, send.nextRun()); ctx.save(); show(mountBattle); },
  resume(slot) { const r = loadSlots()[slot]; if (!r || r.v !== VERSION) return false; ctx.slot = slot; ctx.run = carryOn(r); track.follow(ctx.run, loadPrefs().runs || 1); if (r.phase === 'over') ctx.finish(); else show(mountBattle); return true; },
  home() { if (ctx.run) { track.putAway(ctx.run); send.atOnce(ctx.run); } ctx.save(); ctx.run = null; ctx.slot = null; show(mountHome); },
  finish() { const end = endOf(ctx.run); send.atOnce(ctx.run, { end: end.won ? 'won' : 'fell', killer: end.killer || '' }); const place = addRecord(end); const last = { slot: ctx.slot, end, place, tip: tipFor(ctx.run) }; clearSlot(ctx.slot); ctx.run = null; ctx.slot = null; show(mountOver, last); },
};
const q = new URLSearchParams(location.search); if (q.has('seed')) ctx.seed = Number(q.get('seed'));
document.addEventListener('gesturestart', (e) => e.preventDefault()); // no pinch zoom on iPhone
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send.atOnce(ctx.run, {}, true); else send.wake(); }); addEventListener('online', send.wake); send.wake(); // the phone is put down or picked up
await Promise.race([readyDice(), new Promise((r) => setTimeout(r, 6000))]); // the solid dice; on a very slow line the flat ones do until they come
if (q.has('debug')) window.QDS = { ctx, show };
show(mountHome);
