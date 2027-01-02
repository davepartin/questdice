// Play one run by hand in a terminal, seeing only what a player sees.   node survivor/tools/play.mjs <file> <what> [, <what> ...]
//   new 5 | show | roll | reroll NW,W | power cleave | heal | heart up | target 3 | lock | deck dice | take 1 2x NE | note any words
// The run is kept in <file>, so you can stop and come back. Several steps can go in one call, with commas standing alone between them:
//   node survivor/tools/play.mjs /tmp/run.json target 2 , lock , roll
import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs';
import * as E from '../js/engine.js'; import * as D from '../js/data.js';
const [file, ...words] = process.argv.slice(2); if (!file || !words.length) { console.log('node survivor/tools/play.mjs <file> new 5 | show | roll | reroll NW,W | power cleave | heal | heart up | target 3 | lock | deck dice | take 1 2x NE'); process.exit(1); }
let s = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null; const say = (...a) => console.log(...a);
const extra = (id) => (D.POWERS[id].counter ? ', and any Shields left over strike your target' : ''); // the part of a power that is not a number
const pay = (p) => Object.entries(p).map(([k, n]) => (k === 'all' ? `${n} to every monster` : k === 'reroll' ? `${n} more free reroll${n > 1 ? 's' : ''}` : `${n} ${D.SYMS[k].name}`)).join(' + ');
const dieText = (d, k) => { const name = d.weapon ? `${D.metalName(d.metal)} ${D.WEAPONS[d.weapon].name}` : d.talent ? D.TALENTS[d.talent].name : D.SLOT_NAME[k]; const faces = d.weapon || d.talent ? ` [${E.facesOf(d).map((f) => `${f.n}${f.side ? (f.side === 'atk' ? 'r' : 'b') : ''}${'*'.repeat(f.count || 0)}`).join(' ')}]` : ''; return `${name} d${d.size}${faces}${d.weapon ? ` *=${D.WEAPONS[d.weapon].per} ${D.SYMS[D.WEAPONS[d.weapon].sym].name}` : ''}`; };
function foes() {
  for (const f of s.foes) {
    const tr = Object.entries(f.traits).map(([k, n]) => `${D.TRAITS[k].name}: ${D.TRAITS[k].text(n)}`).join(' '); const now = [E.isRock(f) ? 'SOLID ROCK NOW' : f.faded ? 'FADED NOW' : '', ...Object.entries(E.foeNow(f, s)).filter(([k, t]) => t && !['slam', 'call', 'bounty', 'fade', 'stone', 'thief'].includes(k)).map(([, t]) => t.replace(/[.]$/, '')), f.slamIn === 1 ? 'SLAMS THIS TURN' : f.slamIn ? `slam in ${f.slamIn - 1}` : '', f.callIn ? `spawns a minion in ${f.callIn}` : '', f.bountyLeft ? `bounty for ${f.bountyLeft} more turns` : '', f.carried ? `holds ${f.carried} of your gold` : '', f.helper && !f.traits.flee ? (f.young ? 'little one: no gold, no upgrade' : 'minion') : ''].filter(Boolean).join(', ');
    say(` ${f.uid === s.target ? '>' : ' '}#${f.uid} ${f.name} L${f.lv}  health ${f.hp}/${f.maxHp}  WILL HIT ${E.hitOf(s, f)}  | ${tr}${now ? ` (${now})` : ''}`);
  }
}
function show() {
  const total = s.foes.reduce((a, f) => a + E.hitOf(s, f), 0);
  say(`--- turn ${s.turn}  round ${s.round}  health ${s.hp}/${s.maxHp}  magic ${s.magic}/${s.maxMagic}  gold ${s.gold} (your score${s.sealed ? ', at stake: no more is added' : ' if you bring it home'})  [${s.phase}]`);
  if (s.won) { say(`YOU BEAT THE GAME: the Ember Queen fell on turn ${s.turn}, every ember went out, and her creatures are free. Your score is ${s.gold}, the gold you bring home; ${s.stats.kills} kills, ${s.stats.upgrades} upgrades, best blow ${s.stats.best}`); return; }
  if (s.phase === 'over') { say(`FELL to ${s.killer?.name} in round ${s.round}, turn ${s.turn}; ${s.stats.kills} kills, ${s.stats.upgrades} upgrades, best blow ${s.stats.best}; the ${s.gold} gold you carried is lost`); say(`  next time: ${E.tipFor(s)}`); return; }
  foes(); say(!s.next ? `  the last round: just you and her. Beat the Ember Queen and you win${E.lastStand(s) ? '. YOUR LAST STAND: every die on the grid also strikes for its number' : ''}   (all hits together ${total})` : `  ${s.clock == null ? 'next, as soon as you beat this one' : `coming in ${s.clock} turn${s.clock > 1 ? 's' : ''}`}: ${D.MONSTERS[s.next].name} L${D.MONSTERS[s.next].lv}${s.mate?.id === s.next && s.foes.some((f) => f.uid === s.mate.uid) ? `, a pair with #${s.mate.uid}: if they meet, beat both for an extra upgrade` : ''}   (all hits together ${total})`);
  if (s.phase === 'deck') { say(`CHOOSE A DECK (${s.picks.length} waiting): ${E.decksOpen(s).join(', ')}`); body(); return; }
  if (s.phase === 'card') { say(`${s.offer.deck} deck, keep one:`); s.offer.cards.forEach((c, i) => say(`  ${i + 1}. ${cardText(c)}`)); body(); return; }
  body();
  if (s.phase === 'shape') {
    const T = E.tally(s); const p = E.preview(s); const r = E.rerollInfo(s);
    say(`  TOTAL  Attack ${T.atk}  Shields ${T.block}  Pierce ${T.pierce}  Magic ${T.magic}  Heal ${T.heal}  Gold ${T.gold}  Splash ${T.splash}${T.all ? `  All ${T.all}` : ''}${T.combos.map((c) => `  ** ${c.kind} ${c.slots.join('-')} +${c.n} ${D.SYMS[c.sym].name}`).join('')}`);
    const miss = E.shortOf(s); if (miss) say(`  one number short: a ${miss.needs.join(' or ')} makes ${miss.length} in a row (+${D.STRAIGHT[miss.length]} Attack)`);
    say(`  IF YOU LOCK: health ${s.hp} -> ${p.hp}${p.wins ? ' YOU BEAT THE GAME' : p.dies ? ' YOU FALL' : ''} (hurt ${p.taken}, spare shields ${p.spare}); ${s.foes.map((f) => `#${f.uid} ${f.hp}->${p.foes[f.uid]}${f.traits.armour ? ` (armor ${f.traits.armour}->${p.armour[f.uid]})` : ''}${p.falls.includes(f.uid) ? ' FALLS' : ''}`).join(', ')}; magic ${p.magic}; gold ${p.gold}`);
    say(`  rerolls: ${r.kind === 'free' ? `${r.left} free` : r.kind === 'paid' ? `${r.left} left at 1 magic a die` : 'none'}`);
  }
}
function body() {
  const T = s.board ? E.tally(s) : null;
  for (const row of [['NW', 'N', 'NE'], ['W', 'C', 'E'], ['SW', 'S', 'SE']]) say('  ' + row.map((k) => { const d = s.dice[k]; if (!d) return `${k}: empty`; const v = s.board?.[k]; const f = v ? E.faceAt(d, v) : null; const got = T ? T.from.filter((x) => x.slot === k).map((x) => `${x.n} ${D.SYMS[x.sym].name}`).join(', ') : ''; return `${k}: ${dieText(d, k)}${v ? ` = ${v}${got ? ` (${got})` : ''}` : ''}${s.webbed?.includes(k) ? ' WEBBED' : ''}`; }).join('  |  '));
  say(`  powers: ${s.powers.map((p) => { const P = D.POWERS[p.id]; return `${D.powerName(p.id, p.lv)} [${p.id}] (${P.cost[p.lv]} magic: ${pay(P.pay[p.lv])}${extra(p.id)})${s.used.includes(p.id) ? ' USED' : ''}`; }).join('; ')}`);
  const every = [s.edge && `+${s.edge} Attack`, s.skin && `+${s.skin} Shields`, `+${E.springOf(s)} Magic`, s.quick && '1 more reroll', s.purse && `+${s.purse} gold a monster`].filter(Boolean); say(`  heart level ${s.heart}${every.length ? `; every turn ${every.join(', ')}` : ''}`);
}
function cardText(c) {
  if (c.kind === 'keep') return `Keep my ${s.offer.deck === 'power' ? 'powers' : 'dice'}: change nothing, and take ${c.steps[0].gold} gold`;
  const step = (S, i) => (c.kind === 'grow' ? `d${S.size}` : c.kind === 'metal' ? D.METALS[S.metal] : c.needsSide ? E.sidesFor(s, c).map((k) => { const w = E.dieAfter(s, c, i, k); return `${k}: ${w ? `${w.weapon ? `${D.metalName(w.metal)} ` : ''}d${w.size}` : 'no'}`; }).join(', ') : c.swap ? s.powers.map((p) => { const a = E.powerAfter(s, c, i, p.id); return `for ${p.id}: ${a ? `${D.powerName(a.id, a.lv)}, ${D.POWERS[a.id].cost[a.lv]} magic, ${pay(D.POWERS[a.id].pay[a.lv])}${extra(a.id)}` : 'no'}`; }).join('; ') : c.kind === 'boon' ? D.BOONS[c.id].text(S.n) : `${D.POWERS[c.id].cost[S.lv]} magic: ${pay(D.POWERS[c.id].pay[S.lv])}${extra(c.id)}`);
  const name = { grow: () => `Grow ${D.SLOT_NAME[c.slot]} (${c.slot}) from d${s.dice[c.slot]?.size}`, metal: () => `Better metal for your ${D.WEAPONS[c.id].name} (${c.slot})`, weapon: () => `${D.WEAPONS[c.id].name}: ${D.WEAPONS[c.id].line} Choose a side: ${E.sidesFor(s, c).join(' or ')}`, talent: () => `${D.TALENTS[c.id].name}. Choose a side: ${E.sidesFor(s, c).join(' or ')}`, learn: () => `Learn ${D.POWERS[c.id].name}${c.swap ? ` in place of one you have. Say which: ${E.sidesFor(s, c).join(' or ')}` : ''}`, level: () => `Stronger ${D.POWERS[c.id].name}`, boon: () => D.BOONS[c.id].name }[c.kind]();
  return `${name} | ${c.steps.map((S, i) => `${D.STEP_NAME[i]} upgrade, ${D.PRICE[i] ? `${D.PRICE[i]} gold` : 'free'}: ${step(S, i)}`).join(' | ')}`;
}
const WORDS = { four: () => 'FOUR stand together: beat one next turn, or they unite', unite: (e) => `THEY UNITE: together they hit ${e.n} harder than alone, and ${D.RUN.cap * D.RUN.unite} more every turn, until one falls`, breather: (e) => `a breather: the table was full, so the next one is ${e.turns} turns away`, hit: (e) => `${who(e)} takes ${e.n}`, spill: (e) => `the straight carries on: ${who(e)} takes ${e.n}`, splash: (e) => `${who(e)} splashed ${e.n}`, counter: (e) => `${who(e)} countered ${e.n}`, stopped: (e) => `${who(e)} stops ${e.n} (${e.why})`, thorns: (e) => `thorns hurt you ${e.n}`, heal: (e) => `you heal ${e.n}`, foe: (e) => `${who(e)} hits ${e.n}, blocked ${e.blocked}, hurts ${e.hurt}${e.slam ? ' SLAM' : ''}${e.burst ? ' IT BURSTS' : ''}${e.fire ? ' FIRE' : ''}`, feed: (e) => `${who(e)} is fed: it hits ${e.n} harder from now on`, steal: (e) => `${who(e)} steals ${e.n} gold`, crack: (e) => `your Pierce takes ${e.n} off the armor of ${who(e)}: ${e.left ? `${e.left} left` : 'BROKEN, for good'}`, drain: (e) => `${who(e)} drains ${e.n} magic`, fall: (e) => `${who(e)} FALLS, +${e.gold} gold${e.bounty ? ' with bounty' : ''}`, regrow: (e) => (e.by ? `#${e.by} mends ${who(e)} ${e.n}` : `${who(e)} regrows ${e.n}`), gone: (e) => (e.why === 'burst' ? `${who(e)} is gone: it burst, and pays nothing` : `${who(e)} flies off with its gold`), nest: () => 'HER EGGS ARE HATCHING, one every third turn until she falls: little copies of the ones you met, each shown a turn ahead', part: () => 'YOUR LAST STAND: every die strikes now. She breathes in: one turn before the fire, then every second turn', pair: (e) => `A PAIR: ${e.uids.map((uid) => who({ uid })).join(' and ')}. ${E.pairSays(...e.ids)} Beat both for one extra upgrade`, both: () => 'you beat both of the pair: one extra upgrade', hatch: (e) => `an egg hatches: ${e.id === 'goldbelly' ? 'Little Goldbelly' : `little ${D.MONSTERS[e.id].name}`}`, call: (e) => `${who(e)} spawns a minion: ${D.MONSTERS[e.id].name}`, multi: (e) => `*** ${e.count === 2 ? 'DOUBLE' : 'MULTI'} KILL, magic fills to the top ***`, clear: (e) => `TABLE CLEAR, +${e.gold} gold${e.two ? ', and TWO come' : ''}`, arrive: (e) => `${D.MONSTERS[e.id].name} ARRIVES${e.flat ? ', and crushes everyone else. You have full health and magic. "You have beaten my children. Now face their mother."' : ''}`, over: () => 'YOU FALL' };
const names = {}; const who = (e) => names[e.uid] || `#${e.uid}`; const name = () => { for (const f of s.foes) names[f.uid] = `${f.name}#${f.uid}`; };
const steps = []; let cur = []; for (const w of words) if (w === ',') { steps.push(cur); cur = []; } else cur.push(w); steps.push(cur);
for (const [cmd, ...a] of steps) {
  let ok = true; if (cmd !== 'new' && !s) { say('no run in that file yet: new 5'); process.exit(1); }
  if (cmd === 'new') s = E.newRun({ seed: Number(a[0] || 1), name: a[1] || 'Knight' });
  else if (cmd === 'show') ok = true;
  else if (cmd === 'roll') ok = E.roll(s);
  else if (cmd === 'reroll') ok = E.reroll(s, a.join(',').toUpperCase().split(',').filter(Boolean));
  else if (cmd === 'power') ok = E.usePower(s, a[0]);
  else if (cmd === 'heal') ok = !!E.mend(s);
  else if (cmd === 'heart') ok = E.turnHeart(s, a[0] === 'down' ? -1 : 1);
  else if (cmd === 'target') ok = E.setTarget(s, Number(String(a[0]).replace('#', '')));
  else if (cmd === 'deck') ok = !!E.chooseDeck(s, a[0]);
  else if (cmd === 'take') { const size = [D.STEP_NAME, ['basic', 'better', 'best']].map((l) => l.indexOf(a[1]?.toLowerCase())).find((n) => n >= 0) ?? -1; /* the old names still work */ const side = size < 0 ? a[1] : a[2]; ok = E.takeCard(s, Number(a[0]) - 1, Math.max(0, size), D.POWERS[side?.toLowerCase()] ? side.toLowerCase() : side?.toUpperCase() || null); }
  else if (cmd === 'lock') { name(); const ev = E.lockIn(s); ok = !!ev; if (ev) { name(); say(`LOCK: ${ev.map((e) => WORDS[e.t]?.(e)).filter(Boolean).join('; ')}`); } }
  else if (cmd === 'note') appendFileSync(`${file}.notes`, `t${s.turn} r${s.round} hp${s.hp}: ${a.join(' ')}\n`);
  else { say(`? ${cmd}`); break; }
  if (!ok) { say(`cannot: ${cmd} ${a.join(' ')}${cmd === 'deck' && s.phase === 'card' ? '. You have opened a deck, and that is your choice for this upgrade: take one of its three cards' : ''}${cmd === 'take' && s.phase === 'card' ? '. Say the card, its size and its side or the power it replaces, like: take 1 basic NW. A bigger size needs the gold for it' : ''}`); break; }
}
writeFileSync(file, JSON.stringify(s)); show();
