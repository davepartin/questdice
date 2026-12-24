import { h } from './ui.js'; import * as E from './engine.js';
export async function openUpgrade(root, run, { save } = {}) { while (run.phase === 'deck' || run.phase === 'card') { if (run.phase === 'deck') E.chooseDeck(run, E.decksOpen(run)[0]); E.takeCard(run, 0, 0, 'NE'); save?.(); } root.append(h('div')); }
