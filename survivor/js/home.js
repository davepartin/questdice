import { h } from './ui.js';
export function mountHome(root, ctx) { root.append(h('div.screen', h('button.btn.main', { onclick: () => ctx.start(0, { name: 'Knight', look: 'knight-blue' }) }, 'New run'))); return { destroy() {} }; }
export function mountOver(root, ctx, { end, place }) { root.append(h('div.screen', `You fell in round ${end.round}`, h('button.btn', { onclick: () => ctx.home() }, 'Home'))); return { destroy() {} }; }
