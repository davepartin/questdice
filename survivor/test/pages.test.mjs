// The pages a phone opens: the main address, the older survivor/ link and Dave's page must all load the same files, all stamped, all there.  node --test survivor/test/pages.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..'); const read = (f) => fs.readFileSync(path.join(root, f), 'utf8'); const PAGES = ['index.html', 'survivor/index.html', 'friends/index.html'];
const filesOf = (page) => { const html = read(page); const dir = path.dirname(page); const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports; const at = (u) => path.normalize(path.join(dir, u.split('?')[0])); return { html, map, at, links: [...html.matchAll(/(?:href|src)="(?!https?:)([^"]+)"/g)].map((m) => m[1]) }; };
test('every file each page names is there, and every script and style carries the same stamp', () => {
  const v = JSON.parse(read('version.json')).build; assert.equal(read('sw.js').match(/const BUILD = '([^']*)'/)[1], v);
  for (const page of PAGES) { const { map, at, links } = filesOf(page); for (const [k, u] of Object.entries(map)) { assert.ok(fs.existsSync(path.join(root, at(u))), `${page}: ${u}`); if (k !== 'three') { assert.equal(at(k), at(u)); assert.ok(u.endsWith(`?v=${v}`), `${page}: run node survivor/tools/stamp.mjs`); } } for (const u of links) { assert.ok(fs.existsSync(path.join(root, at(u))), `${page}: ${u}`); if (/\.(js|css)/.test(u)) assert.ok(u.endsWith(`?v=${v}`), `${page}: ${u}`); } }
});
test('all three pages give every module of the game a stamped address, so none is ever loaded twice or stale', () => {
  const own = fs.readdirSync(path.join(root, 'survivor/js')).filter((f) => f.endsWith('.js')).map((f) => `survivor/js/${f}`); const lists = PAGES.map((p) => { const { map, at } = filesOf(p); return Object.values(map).map(at).sort(); }); for (const l of lists) { assert.deepEqual(l, lists[0]); for (const f of own) assert.ok(l.includes(f), f); }
});
test('a texted link shows the game: its name, its picture, the short address', () => { const h = read('index.html'); assert.match(h, /og:url" content="https:\/\/davepartin\.github\.io\/questdice\/"/); assert.match(h, /og:image" content="https:\/\/davepartin\.github\.io\/questdice\/assets\/brand\/survivor\.jpg"/); assert.ok(fs.statSync(path.join(root, 'assets/brand/survivor.jpg')).size < 300000); assert.equal(JSON.parse(read('manifest.webmanifest')).name, 'QuestDice Survivor'); assert.match(read('friends/index.html'), /noindex/); });
test('the phone writes exactly the fields the database rules allow', async () => {
  const S = await import('../js/send.js'); const T = await import('../js/track.js'); globalThis.innerWidth ??= 375; globalThis.innerHeight ??= 636; const s = T.newRun({ seed: 3 }); T.begin(s); T.roll(s); T.lockIn(s); const d = S.sheetOf(s); const rules = read('firestore.rules'); const list = rules.match(/function goodRun\(\)[\s\S]*?hasOnly\(\[([^\]]+)\]/)[1].match(/\w+/g);
  assert.deepEqual(Object.keys(d).sort(), [...list].sort()); assert.ok(rules.includes(`keys().size() == ${list.length}`)); for (const [k, v] of Object.entries(d)) { if (new RegExp(`count\\('${k}'\\)`).test(rules)) assert.ok(typeof v === 'number' && v >= 0, k); if (new RegExp(`text\\('${k}'`).test(rules)) assert.equal(typeof v, 'string', k); } assert.match(s.id, /^[a-z0-9-]{3,40}$/); assert.equal(S.sending, false, 'nothing is ever sent from a test');
});
test('an old page finds the newer game, loads it once, and leaves things alone when it is not all there', async () => {
  const was = { fetch: globalThis.fetch, location: globalThis.location, sessionStorage: globalThis.sessionStorage }; const kept = new Map(); let loads = 0; let build = 'new1'; let html = 'x.js?v=old1'; const put = (k, value) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  try {
    put('sessionStorage', { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) }); put('location', { href: 'https://x.test/questdice/#a', reload: () => { loads += 1; } });
    put('fetch', async (u) => ({ ok: true, json: async () => ({ build }), text: async () => html })); const F = await import('../js/fresh.js?v=old1');
    assert.equal(F.reload(), false, 'nothing to load yet'); assert.equal(await F.look(), false, 'the number is new but the page is still the old one'); build = 'old1'; assert.equal(await F.look(), false, 'the same game');
    build = 'new1'; html = 'x.js?v=new1'; assert.equal(await F.look(), true); assert.equal(F.reload({ resume: 2 }), true); assert.equal(loads, 1); assert.equal(F.reload(), false, 'only once: never round and round'); assert.equal(loads, 1); assert.deepEqual(F.takeUp(), { resume: 2 }); assert.equal(F.takeUp(), null, 'once');
    put('fetch', async () => { throw new Error('no signal'); }); const G = await import('../js/fresh.js?v=old2'); assert.equal(await G.look(), false);
  } finally { for (const [k, v] of Object.entries(was)) put(k, v); }
});
test('a die nobody uses is let go, so a long run cannot fill the phone', () => {
  const src = read('survivor/js/dice3d.js'); const at = src.indexOf('const SPARE ='); const code = src.slice(at, src.indexOf('\n}\n', at) + 3); let gone = 0; let made = 0;
  const pic = () => ({ image: { width: 100, height: 100 }, dispose() { gone++; } }); const body = (spec) => { made++; return { spec, geo: { dispose() {} }, map: pic(), stuff: pic() }; };
  const { shelf, SPARE } = new Function('body', 'keyOf', `${code}; return { shelf, SPARE };`)(body, JSON.stringify); const S = shelf(); const held = [1, 2, 3].map((n) => S.take({ n }));
  assert.equal(S.take({ n: 1 }), held[0], 'the same die is painted once'); S.give(held[0]);
  for (let n = 10; n < 60; n++) S.give(S.take({ n })); assert.equal(S.size, 3 + SPARE); assert.equal(gone, 2 * (50 - SPARE)); assert.ok(held.every((b) => b.map.image.width === 100), 'what is in use is never touched');
  const lately = S.take({ n: 59 }); assert.equal(made, 53, 'one used a moment ago is still there'); S.give(lately); S.clear(); assert.equal(S.size, 0); assert.equal(S.bytes(), 0); assert.equal(held[0].map.image.width, 0);
  assert.doesNotMatch(src, /^const made = new Map/m); // no list of dice that outlives the stage they lie on
});
