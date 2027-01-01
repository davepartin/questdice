// Dave's page: how his playtesters are doing (friends/index.html). Reading the runs takes the password; the rules in firestore.rules check it, not this page.
import { h, icon } from './ui.js'; import { actName } from './engine.js'; import { call, guest, unpack } from './send.js'; import { savePrefs } from './store.js'; import { table, takeDown, putBack, takenDown } from './leaders.js'; import { SEASON } from './data.js';
import { people, together, howEnded, scoreWord, stateOf, time, turnsOf, turnSaid, cardSaid, cardName } from './tally.js';
const app = document.getElementById('app'); const put = (...kids) => app.replaceChildren(...h('div', kids).childNodes); const LIGHT = ['uid', 'name', 'v', 'secs', 'round', 'score', 'turn', 'hp', 'max', 'end', 'killer', 'phone', 'own', 'nth', 'started', 'updated', 'best', 'stuck', 'again', 'seed', 'look'];
let runs = []; let me = ''; let top = null; /* the leaderboard, and who was taken off it */ const open = new Set();
const n0 = (n) => Math.round(n || 0).toLocaleString('en-US'); const some = (n, one, many = `${one}s`) => `${n0(n)} ${n === 1 ? one : many}`;
const ago = (at) => { const m = Math.max(0, Math.round((Date.now() - at) / 60000)); return m < 2 ? 'just now' : m < 60 ? `${m} minutes ago` : m < 1440 ? some(Math.round(m / 60), 'hour') + ' ago' : m < 2880 ? 'yesterday' : new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const fact = (n, label) => h('div.fact', h('b', String(n)), h('span', label)); const mine = (r) => r.own || r.uid === me || myOthers().includes(r.uid);

async function fetchRuns() { // everything but the moves, newest first; the moves come when a run is opened
  const out = []; let next = '';
  do { const r = await call(`svRuns?pageSize=300&orderBy=${encodeURIComponent('updated desc')}${LIGHT.map((k) => `&mask.fieldPaths=${k}`).join('')}${next ? `&pageToken=${encodeURIComponent(next)}` : ''}`); if (!r.ok) throw Object.assign(new Error('no'), { status: r.status }); const j = await r.json(); out.push(...(j.documents || []).map(unpack)); next = j.nextPageToken || ''; } while (next && out.length < 3000);
  return out;
}
async function load() { me = (await guest()).uid; runs = await fetchRuns(); savePrefs({ own: true }); top = await readBoard(); draw(); } // whoever can read the runs is Dave: this phone's own runs are kept apart from his friends'

function gate(say = '') {
  const word = h('input', { type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', 'aria-label': 'Password', placeholder: 'Password' }); const note = h('p.note', { role: 'status' }, say); const go = h('button.btn.main', 'Open');
  put(h('form.gate', { onsubmit: async (e) => {
    e.preventDefault(); const pass = word.value.trim().toLowerCase(); if (!pass) return; go.disabled = true; note.textContent = 'Opening…';
    try { const t = await guest(); const r = await call(`svKeys/${t.uid}`, { method: 'PATCH', body: { pass } }); if (!r.ok) throw Object.assign(new Error('rules'), { status: 'rules' }); await load(); } catch (x) { go.disabled = false; note.textContent = x.status === 'rules' ? 'The database is not ready yet. Its new rules still need to be pasted in and published.' : x.status === 403 ? 'That password did not open it. Check the spelling and try again.' : 'Could not reach the database. Check your signal and try again.'; }
  } }, h('h1', 'Your playtesters'), h('p', 'This page is just for you. Type the password once and this phone will remember.'), word, go, note)); word.focus();
}

function draw() {
  const theirs = runs.filter((r) => !mine(r)); const own = runs.filter(mine); const t = together(theirs); const asked = t.again.Yes + t.again.Maybe + t.again.No;
  put(h('header', h('h1', 'Your playtesters'), h('button.btn.small', { onclick: async (e) => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Looking…'; try { await load(); } catch { b.disabled = false; b.textContent = 'Try again'; } } }, 'Refresh')),
    theirs.length ? [h('div.facts', fact(t.people, t.people === 1 ? 'player' : 'players'), fact(n0(t.runs), t.runs === 1 ? 'run' : 'runs'), fact(t.finished ? t.middle : '–', 'usual last round'), fact(time(t.secs), 'played in all')),
      h('p.line', `${t.back} of ${some(t.people, 'player')} came back for another run.${t.won ? ` ${some(t.won, 'run')} beat the game.` : ''}${t.stopped ? ` ${some(t.stopped, 'run was', 'runs were')} put down and not finished.` : ''}`),
      asked > 0 && h('p.line', 'Play again? ', h('b', `${t.again.Yes} yes`), `, ${t.again.Maybe} maybe, ${t.again.No} no.`),
      t.killers.length > 0 && h('p.line', 'Most often felled by ', t.killers.slice(0, 3).map(([k, n], i) => [i ? ', ' : '', h('b', k), ` (${n})`]), '.'),
      t.said.length > 0 && [h('h2', 'What they said'), t.said.slice(0, 40).map((r) => h('button.said', { onclick: () => show(r) }, r.best && h('p', h('i', 'Best moment: '), r.best), r.stuck && h('p', h('i', 'Confused or bored: '), r.stuck), h('small', `${r.name}, round ${r.round}, ${ago(r.updated)}`)))],
      h('h2', 'Who played'), people(theirs).map(person)] : h('p.none', 'No friends have played yet. Their runs will show up here as they play.'),
    top && boardPart(),
    own.length > 0 && [h('h2', 'Your own runs'), h('p.line', 'Kept apart, and not counted above.'), people(own).map(person)],
    h('p.foot', 'Want a closer look? Ask Claude, “How are my playtesters doing?”'));
}
// The leaderboard: the names everyone sees. A name or a score that should not be there comes down here, and stays down until he puts it back.
const readBoard = async () => { try { const [t, down] = await Promise.all([table(), takenDown()]); return { all: t.all, down }; } catch { return null; } }; // not open yet, or no signal: the rest of the page does not need it
function boardPart() {
  const again = async () => { const y = scrollY; top = await readBoard() || top; draw(); scrollTo(0, y); };
  const line = (x) => h('div.seat', h('b', String(x.place)), h('span', h('b', { dir: 'auto' }, x.name), h('small', x.won ? `${n0(x.gold)} gold brought home` : `Round ${x.round}`)), twice('Take down', 'Tap again to take it down', () => takeDown(x).then(again)));
  return [h('h2', `The leaderboard (${SEASON.name})`), h('p.line', top.all.length ? 'Everyone who plays can see this. Only you can take a line down.' : 'No one has joined yet.'), top.all.length > 0 && h('section.person.seats', top.all.map(line)),
    top.down.length > 0 && [h('p.line', 'Taken down:'), h('section.person.seats', top.down.map((x) => h('div.seat', h('b', '–'), h('span', h('b', { dir: 'auto' }, x.name)), twice('Put back', 'Tap again to put back', () => putBack(x.id).then(again)))))]];
}
function twice(say, sure, go) { // nothing here happens on one stray tap
  let ready = false; const b = h('button.btn.small', { onclick: async () => { if (!ready) { ready = true; b.textContent = sure; setTimeout(() => { if (b.isConnected && !b.disabled) { ready = false; b.textContent = say; } }, 5000); return; } b.disabled = true; b.textContent = 'One moment…'; try { await go(); } catch { b.disabled = false; ready = false; b.textContent = 'Try again'; } } }, say); return b;
}
function person(p) {
  const el = h('section.person'); const paint = () => el.replaceChildren(h('button.top', { 'aria-expanded': String(open.has(p.uid)), onclick: () => { if (open.has(p.uid)) open.delete(p.uid); else open.add(p.uid); paint(); } }, h('div', h('b', p.name), h('small', `${some(p.runs.length, 'run')}, ${time(p.secs)}, ${ago(p.last)}`)), h('div.far', h('b', `Round ${p.best}`), h('small', p.runs.length > 1 ? 'their best' : p.phone.split(' ')[0]))),
    ...(open.has(p.uid) ? p.runs.map((r) => h('button.run', { onclick: () => show(r) }, h('span', h('b', `${actName(r.round)}, round ${r.round}`), h('small', `${howEnded(r)}. ${time(r.secs)}, ${ago(r.updated)}`)), h('em', { class: stateOf(r) }, r.again ? `Again: ${r.again}` : 'See it'))) : []), ...(open.has(p.uid) && p.uid !== me && !p.runs.some((r) => r.own) ? [itsMe(p)] : [])); paint(); return el;
}
// A playtester may ask for a run to be taken out. It asks once more, because it cannot be undone.
function takeOut(r, back) {
  let sure = false; const b = h('button.btn.small', { onclick: async () => { if (!sure) { sure = true; b.textContent = 'Tap again to take it out for good'; setTimeout(() => { if (b.isConnected && !b.disabled) { sure = false; b.textContent = 'Take this run out'; } }, 5000); return; } b.disabled = true; b.textContent = 'Taking it out…';
    try { const g = await call(`svRuns/${r.id}`, { method: 'DELETE' }); if (!g.ok) throw new Error('no'); runs = runs.filter((x) => x !== r); back(); } catch { b.disabled = false; sure = false; b.textContent = 'That did not work. Try again'; } } }, 'Take this run out'); return b;
}
// His own runs are known by the phone that opened this page; played from a home-screen icon or another phone they look like a friend's until he says so.
const MINE = 'qdsurvivor.mine'; const myOthers = () => { try { return JSON.parse(localStorage.getItem(MINE)) || []; } catch { return []; } };
function itsMe(p) { const was = myOthers().includes(p.uid); return h('button.me', { onclick: () => { const list = myOthers().filter((x) => x !== p.uid); if (!was) list.push(p.uid); try { localStorage.setItem(MINE, JSON.stringify(list)); } catch { /* only for now, then */ } const y = scrollY; draw(); scrollTo(0, y); } }, was ? 'This is not me' : 'This is me'); }
async function show(r) { // one run, turn by turn
  const y = scrollY; const back = () => { draw(); scrollTo(0, y); }; const body = h('div', h('p.line', 'Getting the turns…'));
  put(h('header', h('button.btn.small', { onclick: back }, 'Back'), h('h1', r.name)), h('div.facts', fact(r.round, 'last round'), fact(r.turn, 'turns'), fact(time(r.secs), 'played'), fact(n0(r.score), scoreWord(r))), h('p.line', `${howEnded(r)}. ${r.nth > 1 ? `Run ${r.nth} on this phone` : 'The first run on this phone'}, ${ago(r.updated)}. ${r.phone.replace(/ .*/, '')}.`),
    r.again && h('p.line', 'Play again? ', h('b', r.again)), r.best && h('p.line', h('i', 'Best moment: '), r.best), r.stuck && h('p.line', h('i', 'Confused or bored: '), r.stuck), h('h2', 'Turn by turn'), body, h('div.out', takeOut(r, back))); scrollTo(0, 0);
  try {
    if (!r.moves) { const g = await call(`svRuns/${r.id}`); if (!g.ok) throw new Error('no'); r.moves = unpack(await g.json()).moves; } const turns = turnsOf(r.moves); if (!turns.length) { body.replaceChildren(h('p.line', 'They left before finishing a turn.')); return; }
    body.replaceChildren(...turns.map((t, i) => h('div', { class: `turn${t.secs >= 45 ? ' slow' : ''}` }, h('div.when', h('b', `Round ${t.round}`), h('small', t.secs >= 45 && !t.away ? `${time(Math.round(t.secs))}, a long think` : t.away ? 'came back to it' : time(Math.max(1, Math.round(t.secs))))),
      h('div.what', h('p', h('span.s-atk', `${t.dealt} `, icon('atk')), t.fell > 0 && h('b', t.fell === 1 ? ' felled one' : ` felled ${t.fell}`), t.hurt > 0 && ` took ${t.hurt}`), turnSaid(t) && h('small', turnSaid(t)), t.cards.map((c) => h('small.card', { title: c.seen.map(cardName).join(', ') }, `Chose ${cardSaid(c)}`))),
      h('div.hp', { 'aria-label': `Health ${t.left}` }, h('i', { style: { width: `${Math.max(0, Math.min(100, (t.left / Math.max(r.max, 1)) * 100))}%` } }), h('b', String(Math.max(0, t.left)))))));
  } catch { body.replaceChildren(h('p.line', 'Could not get the turns. Check your signal, go back and try again.')); }
}
put(h('p.none', 'Looking…')); load().catch((x) => gate(x.status === 403 ? '' : 'Could not reach the database. Check your signal and try again.'));
