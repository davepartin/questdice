// Saves and records must survive anything a phone does to them.  node --test survivor/test/store.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { newRun, endOf, VERSION } from '../js/engine.js';

class Fake {
  constructor(init = {}) { this.m = new Map(Object.entries(init)); this.fail = null; this.writes = []; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { if (this.fail) { const e = this.fail(k, String(v)); if (e) throw e; } this.writes.push(k); this.m.set(k, String(v)); }
  removeItem(k) { this.writes.push(k); this.m.delete(k); }
}
const quota = () => Object.assign(new Error('The quota has been exceeded.'), { name: 'QuotaExceededError', code: 22 });
let n = 0; const place = (box) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...(typeof box === 'function' ? { get: box } : { value: box, writable: true }) });
async function fresh(box) { place(box); return import(`../js/store.js?n=${++n}`); } // a new copy each time, as after a reload
const run = (over = {}) => ({ ...newRun({ name: 'Dave', seed: 5 }), ...over });
const end = (id, round, score = 0, over = {}) => ({ ...endOf(run()), id, round, score, made: score, home: score, ...over });
const K = 'qdsurvivor.slots'; const R = 'qdsurvivor.records';

test('three heroes save, load and clear on their own', async () => {
  const box = new Fake(); let s = await fresh(box);
  assert.deepEqual(s.loadSlots(), [null, null, null]);
  const a = run(); const b = run({ name: 'Ann' });
  assert.equal(s.saveSlot(0, a), true); assert.equal(s.saveSlot(2, b), true);
  s = await fresh(box); assert.deepEqual(s.loadSlots(), [JSON.parse(JSON.stringify(a)), null, JSON.parse(JSON.stringify(b))]);
  assert.equal(s.clearSlot(0), true); assert.equal(s.loadSlots()[0], null); assert.equal(s.loadSlots()[2].name, 'Ann');
  for (const bad of [-1, 3, null, undefined, '1', NaN]) assert.equal(s.saveSlot(bad, a), false);
});

test('a hero from other rules is shown, not deleted and not playable', async () => {
  const old = { ...run(), v: VERSION + 1, round: 9, score: 700 }; const box = new Fake({ [K]: JSON.stringify([old, null, null]) }); const s = await fresh(box);
  const got = s.loadSlots()[0]; assert.notEqual(got.v, VERSION); assert.equal(got.name, 'Dave'); assert.equal(got.round, 9);
  s.saveSlot(1, run()); assert.deepEqual(JSON.parse(box.getItem(K))[0], JSON.parse(JSON.stringify(old))); // saving a neighbour leaves it exactly as it was
  s.clearSlot(0); assert.equal(s.loadSlots()[0], null);
});

test('a broken hero never looks playable and never crashes', async () => {
  for (const bad of [{ v: VERSION }, { v: VERSION, name: 7, dice: null }, 'hello', 12, [], { ...run(), hp: 'lots' }, { ...run(), foes: null }]) {
    const s = await fresh(new Fake({ [K]: JSON.stringify([bad, null, null]) })); const got = s.loadSlots()[0];
    assert.notEqual(got.v, VERSION); assert.equal(typeof got.name, 'string'); assert.ok(Number.isFinite(got.round)); assert.ok(Number.isFinite(got.score));
  }
});

test('unreadable storage gives empty places and keeps a copy of what was there', async () => {
  for (const raw of ['{oops', 'null', '7', '"x"', '{"0":1}', '']) {
    const box = new Fake({ [K]: raw, [R]: raw, 'qdsurvivor.prefs': raw }); const s = await fresh(box);
    assert.deepEqual(s.loadSlots(), [null, null, null]); assert.deepEqual(s.loadRecords(), []); assert.equal(typeof s.loadPrefs(), 'object');
    assert.equal(s.saveSlot(1, run()), true); assert.equal(s.addRecord(end('a', 3)), 0); assert.equal(s.loadRecords().length, 1);
  }
  const box = new Fake({ [R]: '{oops' }); const s = await fresh(box); s.addRecord(end('a', 3)); assert.equal(box.getItem(`${R}.bad`), '{oops');
});

test('records are ranked by round, then gold made, and an equal run keeps its earlier place', async () => {
  const s = await fresh(new Fake());
  assert.equal(s.addRecord(end('a', 5, 100)), 0); assert.equal(s.addRecord(end('b', 9, 50)), 0); assert.equal(s.addRecord(end('c', 5, 300)), 1);
  assert.equal(s.addRecord(end('d', 5, 100)), 3); assert.deepEqual(s.loadRecords().map((r) => r.id), ['b', 'c', 'a', 'd']);
  assert.ok(s.loadRecords().every((r) => r.at > 0));
});

test('whoever beat the game stands first, by gold brought home; the runs from before that score come after, in their own order', async () => {
  const s = await fresh(new Fake({ [R]: JSON.stringify([{ id: 'old', round: 24, score: 4000, stats: { goldEarned: 600 } }, { id: 'was', round: 25, made: 1870, won: true }]) })); const put = (id, round, made, won) => s.addRecord({ ...end(id, round), made, won }); assert.equal(put('far', 24, 610, false), 0); assert.equal(put('won', 30, 900, true), 0); assert.equal(put('close', 30, 1400, false), 1); assert.equal(put('rich', 30, 1200, true), 0);
  assert.deepEqual(s.loadRecords().map((r) => [r.id, r.made]), [['rich', 1200], ['won', 900], ['close', 1400], ['far', 610], ['was', 1870], ['old', 600]]);
});
test('the same run is only ever written once', async () => {
  const box = new Fake(); let s = await fresh(box); s.addRecord(end('a', 9)); s.addRecord(end('b', 4));
  s = await fresh(box); assert.equal(s.addRecord(end('b', 4)), 1); assert.equal(s.addRecord(end('a', 9)), 0); assert.equal(s.loadRecords().length, 2);
  s.addRecord({ ...end('x', 2), id: undefined }); s.addRecord({ ...end('x', 2), id: undefined }); // no id: each is its own run
  const ids = s.loadRecords().map((r) => r.id); assert.equal(ids.length, 4); assert.equal(new Set(ids).size, 4);
});

test('records survive a rules change, doubles and rubbish', async () => {
  const s = await fresh(new Fake({ [R]: JSON.stringify([{ id: 'old', round: 12, score: 900, v: 0, extra: 'kept' }, { id: 'old', round: 12, score: 900 }, null, 'x', { id: 'no-round' }, { round: 3 }, end('new', 14)]) }));
  const a = s.loadRecords(); assert.deepEqual(a.map((r) => r.round), [14, 12, 3]); assert.equal(a[1].extra, 'kept'); assert.equal(a[2].name, 'Knight'); assert.equal(a[2].score, 0); assert.equal(s.addRecord(null), -1);
});

test('only the best hundred are kept', async () => {
  const s = await fresh(new Fake()); for (let i = 0; i < s.RECORDS_MAX; i++) s.addRecord(end(`r${i}`, 10 + i));
  assert.equal(s.addRecord(end('low', 1)), -1); assert.equal(s.loadRecords().length, s.RECORDS_MAX); assert.equal(s.addRecord(end('high', 999)), 0);
});

test('a blocked phone still plays, and says so', async () => {
  const boxes = [undefined, null, () => { throw new Error('SecurityError'); }, Object.assign(new Fake(), { fail: () => new Error('denied') })];
  for (const b of boxes) {
    const s = await fresh(b); assert.equal(s.storeHealth(), 'blocked'); assert.deepEqual(s.loadSlots(), [null, null, null]);
    assert.equal(s.saveSlot(0, run()), false); assert.equal(s.loadSlots()[0].name, 'Dave'); // kept until the page closes
    assert.equal(s.addRecord(end('a', 7)), 0); assert.equal(s.loadRecords().length, 1); assert.equal(s.savePrefs({ name: 'Ann' }), false); assert.equal(s.loadPrefs().name, 'Ann');
    assert.equal(s.clearSlot(0), false); assert.equal(s.loadSlots()[0], null);
  }
});

test('a full phone says so, keeps the best records it can, and catches up when there is room', async () => {
  const box = new Fake(); const s = await fresh(box); assert.equal(s.storeHealth(), 'ok');
  for (let i = 0; i < 60; i++) s.addRecord(end(`r${i}`, i + 1));
  const most = box.getItem(R).length * 0.8; box.fail = (k, v) => (v.length > most ? quota() : null);
  s.addRecord(end('top', 500)); assert.equal(JSON.parse(box.getItem(R)).length, 40); assert.equal(s.loadRecords()[0].id, 'top'); assert.equal(s.storeHealth(), 'ok');
  box.fail = () => quota(); assert.equal(s.saveSlot(0, run()), false); assert.equal(s.storeHealth(), 'full'); assert.equal(s.loadSlots()[0].name, 'Dave');
  box.fail = null; assert.equal(s.storeHealth(), 'ok'); assert.equal(JSON.parse(box.getItem(K))[0].name, 'Dave');
});

test('nothing outside our own keys is ever written', async () => {
  const theirs = { 'questdice.saves': '{"hero":1}', 'questdice.mute': '1', other: 'x' }; const box = new Fake({ ...theirs, [K]: '{bad', [R]: '{bad' }); const s = await fresh(box);
  s.storeHealth(); s.loadSlots(); s.saveSlot(0, run()); s.clearSlot(0); s.loadRecords(); s.addRecord(end('a', 2)); s.savePrefs({ seen: true });
  assert.ok(box.writes.length > 4); assert.ok(box.writes.every((k) => k.startsWith('qdsurvivor.')), box.writes.join()); for (const [k, v] of Object.entries(theirs)) assert.equal(box.getItem(k), v);
});
