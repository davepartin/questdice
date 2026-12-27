// Pack the whole game, without its pictures, into one file that anyone (or any AI) can play in a terminal:  node survivor/tools/pack.mjs
// It joins js/data.js, js/engine.js and tools/play.mjs, with playtest/notes.txt on top, into playtest/questdice-playtest.js.
// Run it again after the rules change; test/rules.test.mjs fails if the packed file has fallen behind.
import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
function wrap(file, given = '') { // a module becomes a function that hands back what it exported
  const names = new Set(); let t = read(file).replace(/^export \{([^}]*)\};?$/gm, (_, l) => { l.split(',').forEach((x) => names.add(x.trim())); return ''; }).replace(/^import [^;]*;$/gm, '').replace(/^export (const|let|function) ([A-Za-z0-9_$]+)/gm, (_, k, n) => { names.add(n); return `${k} ${n}`; });
  if (/^\s*(import|export) /m.test(t)) throw Error(`pack.mjs: an import or export was left over in ${file}`); return { names: [...names], text: `${given}${t}\nreturn { ${[...names].join(', ')} };` };
}
export function pack() {
  const data = wrap('js/data.js'); const engine = wrap('js/engine.js', `const { ${data.names.join(', ')} } = D;\n`);
  let play = read('tools/play.mjs').replace(/^\/\/.*\n/gm, '').replace(/^import [^;]*;(?: import [^;]*;)*\n/gm, '').replaceAll('node survivor/tools/play.mjs', 'node questdice-playtest.js'); if (/\bimport\b/.test(play)) throw Error('pack.mjs: an import was left over in play.mjs');
  return `/*\n${read('playtest/notes.txt').trim()}\n*/\n'use strict';\nconst { readFileSync, writeFileSync, existsSync, appendFileSync } = require('node:fs');\n\n// ==================== the numbers: dice, weapons, talents, powers, monsters ====================\nconst D = (() => {\n${data.text}\n})();\n\n// ==================== the rules: pure functions on one run ====================\nconst E = (() => {\n${engine.text}\n})();\n\n// ==================== playing by hand ====================\nfunction play() {\n${play}\n}\nif (require.main === module) play(); else module.exports = { E, D };\n`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(new URL('../playtest/questdice-playtest.js', import.meta.url), pack()); console.log('packed playtest/questdice-playtest.js'); }
