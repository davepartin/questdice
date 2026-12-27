// Give every file Survivor loads a version in its address, so a phone never mixes an old file with a new one:  node survivor/tools/stamp.mjs [version]
// Writes the game's page twice, from the one in survivor/: the main address (../index.html) and survivor/ (links sent before the move). Also Dave's page (../friends/), ../sw.js and ../version.json.
import fs from 'node:fs'; import path from 'node:path';
const here = path.resolve(import.meta.dirname, '..'); const root = path.resolve(here, '..'); const v = (process.argv[2] || Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '');
const imports = { three: '../vendor/three/build/three.module.js' }; // the same copy of three.js the original game uses
for (const f of ['../js/audio.js', ...['gfx/env.js', 'gfx/noise.js', 'gfx/dice/poly.js', 'gfx/dice/faces.js', 'gfx/dice/roll.js'].map((x) => `../js/${x}`)]) imports[f] = `${f}?v=${v}`; // borrowed from the original, never changed here
for (const f of fs.readdirSync(path.join(here, 'js')).sort()) if (f.endsWith('.js')) imports[`./js/${f}`] = `./js/${f}?v=${v}`;
const mapOf = (move) => `<script type="importmap">${JSON.stringify({ imports: Object.fromEntries(Object.entries(imports).map(([k, x]) => [k === 'three' ? k : move(k), move(x)])) })}</script>`;
const mark = (html, move) => html.replace(/<script type="importmap">[\s\S]*?<\/script>/, () => mapOf(move)).replace(/\?v=[A-Za-z0-9]+(?=")/g, `?v=${v}`);
const page = path.join(here, 'index.html'); const html = mark(fs.readFileSync(page, 'utf8'), (x) => x); fs.writeFileSync(page, html);
const toRoot = (x) => (x.startsWith('../') ? `./${x.slice(3)}` : x.replace(/^\.\//, './survivor/')); // from the main address, ../x is ./x and ./js/x is ./survivor/js/x
fs.writeFileSync(path.join(root, 'index.html'), mark(html, toRoot).replace(/(href|src)="(?!https?:)([^"]+)"/g, (_, a, x) => `${a}="${x.startsWith('../') ? x.slice(3) : `survivor/${x}`}"`));
const F = path.join(root, 'friends', 'index.html'); fs.writeFileSync(F, mark(fs.readFileSync(F, 'utf8'), (x) => (x.startsWith('../') ? x : x.replace(/^\.\//, '../survivor/'))));
const W = path.join(root, 'sw.js'); fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/const BUILD = '[^']*';/, `const BUILD = '${v}';`)); fs.writeFileSync(path.join(root, 'version.json'), JSON.stringify({ build: v }));
console.log(`Survivor stamped v=${v} (${Object.keys(imports).length} scripts)`);
