import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('manifest is installable: name, standalone, start URL and icons that exist', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.display, 'standalone'); assert.ok(m.name && m.start_url && m.scope);
  const sizes = m.icons.map((i) => i.sizes); assert.ok(sizes.includes('192x192') && sizes.includes('512x512'));
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(root, i.src)), i.src);
  assert.match(read('index.html'), /<link rel="manifest" href="manifest\.webmanifest">/);
});
test('graphics settings: saved on the device, the address wins, saver forces Low, Auto avoids High on phones', async () => {
  const mem = new Map(); globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  globalThis.location = { search: '' }; Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-A135F) Mobile', hardwareConcurrency: 8, deviceMemory: 4 }, configurable: true });
  const S = await import('../js/gfx/settings.js');
  assert.deepEqual(S.getGfx(), { q: 'auto', saver: false });
  assert.equal(S.chosenQuality(), 'low', 'an 8-core Android with 4 GB starts on Low');
  navigator.hardwareConcurrency = 8; navigator.deviceMemory = 8; assert.equal(S.autoQuality(), 'med');
  S.setGfx({ q: 'high' }); assert.equal(S.chosenQuality(), 'high'); assert.equal(S.getGfx().q, 'high');
  S.setGfx({ saver: true }); assert.equal(S.batterySaver(), true); assert.equal(S.chosenQuality(), 'low', 'Battery saver means Low');
  location.search = '?q=med'; assert.equal(S.chosenQuality(), 'med', 'the address wins'); location.search = '?saver=0'; assert.equal(S.batterySaver(), false);
  mem.set('qd.gfx', '{bad json'); location.search = ''; assert.deepEqual(S.getGfx(), { q: 'auto', saver: false }, 'a damaged setting falls back to Auto');
  navigator.userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile'; navigator.hardwareConcurrency = 6; assert.equal(S.autoQuality(), 'med');
  navigator.userAgent = 'Mozilla/5.0 (Windows NT 10.0) Chrome'; assert.equal(S.autoQuality(), 'high');
});
