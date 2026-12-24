// How a die looks. (A first plain version so the other screens have something to stand on.)
import { h, icon } from './ui.js'; import { WEAPONS, TALENTS, METALS, SLOT_NAME } from './data.js'; import { facesOf } from './engine.js';
export const dieName = (die, slot) => (die.weapon ? `${METALS[die.metal || 0]} ${WEAPONS[die.weapon].name}` : die.talent ? TALENTS[die.talent].name : SLOT_NAME[slot] || 'Die');
export function dieEl(die, value = null, { px = 64, slot = null } = {}) {
  const el = h('div.die', { style: { width: `${px}px`, height: `${px}px` } });
  el.setValue = (v) => { const f = v ? facesOf(die)[v - 1] : null; el.replaceChildren(f ? (f.blank ? '' : h('b', String(f.n), f.sym ? icon(f.sym) : null)) : `d${die.size}`); };
  el.tumble = async (v) => { el.setValue(v); }; el.setValue(value); return el;
}
export const faceStrip = (die) => h('div.faces', facesOf(die).map((f) => h('i', f.blank ? '·' : String(f.n), f.sym ? icon(f.sym) : null)));
