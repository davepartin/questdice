// The leaderboard: who is on it, what is sent, and in what order it stands.  node --test survivor/test/leaders.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
const box = new Map(); globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, String(v)), removeItem: (k) => box.delete(k) }; globalThis.location = { hostname: 'davepartin.github.io', search: '' }; globalThis.innerWidth = 375; globalThis.innerHeight = 636;
const db = new Map(); const sent = []; let line = 'up'; const answer = (status, body = {}) => ({ ok: status < 300, status, json: async () => body }); const DOC = '/documents/';
globalThis.fetch = async (url, o = {}) => {
  if (line === 'down') throw new TypeError('no signal'); if (/identitytoolkit/.test(url)) return answer(200, { localId: 'me', idToken: 't', refreshToken: 'r', expiresIn: '3600' });
  const path = decodeURIComponent(url.slice(url.indexOf(DOC) + DOC.length).split('?')[0]); const name = `x${DOC}${path}`; sent.push(`${o.method} ${path}`);
  if (o.method === 'PATCH') { if (/^svBoard/.test(path)) { const run = JSON.parse(o.body).fields.run.stringValue; if (!db.has(`svRuns/${run}`) || db.has('svOff/me')) return answer(403); } db.set(path, { name, ...JSON.parse(o.body) }); return answer(200); } if (o.method === 'DELETE') { db.delete(path); return answer(200); }
  if (db.has(path)) return answer(200, db.get(path)); if (/scores$/.test(path)) return answer(200, { documents: [...db].filter(([k]) => k.startsWith(`${path}/`)).map(([, d]) => d) }); return answer(404);
};
const L = await import('../js/leaders.js'); const S = await import('../js/store.js'); const { SEASON } = await import('../js/data.js'); const ME = `svBoard/${SEASON.id}/scores/me`; const arrive = (id) => db.set(`svRuns/${id}`, {}); const shown = () => Object.fromEntries(Object.entries(db.get(ME)?.fields || {}).map(([k, v]) => [k, Object.values(v)[0]]));
const other = (id, rank, at) => db.set(`svBoard/${SEASON.id}/scores/${id}`, { name: `x/${id}`, fields: { name: { stringValue: id }, won: { booleanValue: rank > 999 }, round: { integerValue: '20' }, gold: { integerValue: String(Math.max(0, rank - 1000)) }, rank: { integerValue: String(rank) }, at: { integerValue: String(at) } } });

test('nobody is on it who did not join, and a run scored the old way never counts', async () => {
  S.addRecord({ id: 'old', round: 25, won: true, made: 1870, score: 1870 }); assert.equal(L.myBest(), null); S.addRecord({ id: 'a', round: 19, won: false, made: 0, home: 0, score: 0, season: SEASON.id, look: 'knight-blue' }); arrive('a');
  assert.equal(await L.post(), 'none'); assert.equal(sent.length, 0); assert.equal(await L.join('  Dave \n  P  '), 'ok'); assert.deepEqual([shown().name, shown().round, shown().won, shown().gold, shown().rank], ['Dave P', '19', false, '0', '19']);
});
test('a better run takes its place, a worse one does not, and nothing is sent when nothing changed', async () => {
  const n = sent.length; assert.equal(await L.post(), 'ok'); S.addRecord({ id: 'b', round: 12, won: false, made: 0, home: 0, season: SEASON.id }); arrive('b'); assert.equal(await L.post(), 'ok'); assert.equal(sent.length, n);
  S.addRecord({ id: 'c', round: 25, won: true, made: 160, home: 160, season: SEASON.id }); arrive('c'); assert.equal(await L.post(), 'ok'); assert.deepEqual([shown().run, shown().gold, shown().rank], ['c', '160', '1160']); S.addRecord({ id: 'z', round: 25, won: true, made: 900, home: 900, season: 'another' }); assert.equal(L.myBest().id, 'c');
});
test('a practice quest never counts, however good; a ranked one goes up under the name it was played with', async () => {
  S.addRecord({ id: 'p', name: 'Dave', round: 25, won: true, made: 800, home: 800, season: SEASON.id, ranked: false }); arrive('p'); assert.equal(L.myBest().id, 'c'); assert.equal(await L.post(), 'ok'); assert.equal(shown().gold, '160');
  S.addRecord({ id: 'q', name: 'Sir Davey', round: 25, won: true, made: 170, home: 170, season: SEASON.id, ranked: true }); arrive('q'); assert.equal(await L.post(), 'ok'); assert.deepEqual([shown().run, shown().name], ['q', 'Sir Davey']); assert.equal(await L.join('Dave P'), 'ok'); assert.equal(shown().name, 'Dave P');
});
test('with no signal it waits, and goes up the next time', async () => {
  S.addRecord({ id: 'd', round: 25, won: true, made: 212, home: 212, season: SEASON.id }); arrive('d'); line = 'down'; assert.equal(await L.post(), 'wait'); assert.equal(shown().gold, '170'); line = 'up'; assert.equal(await L.post(), 'ok'); assert.equal(shown().gold, '212');
});
test('most gold first, then the farthest round; equal runs share a place', async () => {
  other('ann', 1212, 1); other('bob', 1300, 2); other('cat', 21, 3); other('dan', 21, 4); other('eve', 14, 5); const t = await L.table(); assert.deepEqual(t.all.map((x) => [x.place, x.id]), [[1, 'bob'], [2, 'ann'], [2, 'me'], [4, 'cat'], [4, 'dan'], [6, 'eve']]); assert.equal(t.me.place, 2);
});
test('a line Dave took down stays down, comes back when he says so, and a player can leave', async () => {
  db.delete(ME); db.set('svOff/me', {}); let t = await L.table(); assert.equal(t.me, null); assert.equal(t.state, 'off'); db.delete('svOff/me'); t = await L.table(); assert.equal(t.me.id, 'me'); await L.leave(); assert.ok(!db.has(ME)); assert.equal(L.joined(), ''); assert.equal(await L.post(), 'none');
});
test('a name is short, on one line, and plain', () => { assert.equal(L.nameOf('  a\u202Eb\n\tc  '), 'a b c'); assert.equal(Array.from(L.nameOf('😀'.repeat(40))).length, L.NAME_MOST); assert.equal(L.nameOf('   '), ''); });
