// Give every file Survivor loads a version in its address, so a phone never mixes an old file with a new one:  node survivor/tools/stamp.mjs [version]
import fs from 'node:fs'; import path from 'node:path';
const here = path.resolve(import.meta.dirname, '..'); const v = (process.argv[2] || Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '');
const imports = { '../js/audio.js': `../js/audio.js?v=${v}` }; for (const f of fs.readdirSync(path.join(here, 'js')).sort()) if (f.endsWith('.js')) imports[`./js/${f}`] = `./js/${f}?v=${v}`;
const p = path.join(here, 'index.html'); let html = fs.readFileSync(p, 'utf8');
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, `<script type="importmap">${JSON.stringify({ imports })}</script>`).replace(/\?v=[A-Za-z0-9]+(?=")/g, `?v=${v}`);
fs.writeFileSync(p, html); console.log(`Survivor stamped v=${v} (${Object.keys(imports).length} scripts)`);
