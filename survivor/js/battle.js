import { h } from './ui.js';
export function mountBattle(root, ctx) { root.append(h('div.screen', 'battle')); return { destroy() {} }; }
