// QuestDice Survivor: every number in the game. No DOM. The rules that read these are in engine.js.
//
// THE DICE RULE (Dave): every die is a normal die, 1 up to its size, and every new one starts as a d4. You begin with your bare self: four white
// dice that are all the same (hands, head, feet) and the heart. Cards fill the four corners: a weapon on the left and the right, a talent on the left
// and the right. A weapon's sides are red (Attack) or blue (Shields). A weapon for attack always has more red than blue, a shield more blue than
// red, and at any size every weapon is worth exactly the same points: only the colours differ.

export const SLOTS = ['NW', 'N', 'NE', 'W', 'C', 'E', 'SW', 'S', 'SE'];
export const SLOT_NAME = { NW: 'Left weapon', N: 'Head', NE: 'Right weapon', W: 'Left hand', C: 'Heart', E: 'Right hand', SW: 'Left talent', S: 'Feet', SE: 'Right talent' };
export const ROLE = { NW: 'weapon', NE: 'weapon', N: 'body', S: 'body', W: 'hand', E: 'hand', C: 'heart', SW: 'talent', SE: 'talent' };
export const LANES = [{ key: 'L', weapon: 'NW', hand: 'W' }, { key: 'R', weapon: 'NE', hand: 'E' }];
export const SIZES = [4, 6, 8, 10];
export const SIDES = { weapon: ['NW', 'NE'], talent: ['SW', 'SE'] }; // where a card of each kind can go


// The symbols, in one place, in the original game's colours (css/base.css has the same seven). Everything a die or a card can pay is one of these.
export const SYMS = {
  atk: { name: 'Attack', color: '#ff4a4a', how: 'Hurts the monster you are aiming at.' },
  block: { name: 'Shields', color: '#3aa4ff', how: 'Stops damage when they hit back.' },
  pierce: { name: 'Pierce', color: '#ff8a1a', how: 'Hits like Attack, and goes through Shields.' },
  magic: { name: 'Magic', color: '#b46cff', how: 'Pays for your powers.' },
  heal: { name: 'Heal', color: '#38e87a', how: 'Health back, before they hit you.' },
  gold: { name: 'Gold', color: '#ffd21a', how: 'Buys bigger upgrades. What you keep is your score.' },
  splash: { name: 'Splash', color: '#ff4fb8', how: 'Hurts every other monster.' },
};

// Weapons. job: its main colour (atk is red, block is blue). turns: the numbers that wear the other colour, the same at every size, so a growing
// weapon keeps every side it had. A d4 is all one colour for a Sword; the first mixed side comes with the d6.
// Later in a run a weapon can carry a bonus icon: on its top number (Bronze), its top half (Silver), or every number, the top one counting
// double (Gold; `even` weapons are different, see the Sword). `per` is what one icon pays. Basic (metal -1) has none.
export const METALS = ['Bronze', 'Silver', 'Gold'];
export const BASIC = -1;
export const metalName = (m = 0) => (m < 0 ? 'Basic' : METALS[m]);
// Gold comes from the Gold Die, not from a weapon (Dave): a Sword that paid gold made you rich and hit as hard as ever. So the Sword parries.
// `even` (Dave): a Gold Sword is all red, and every side also blocks for what it does not hit. On a d10 the 10 blocks 1 and the 1 blocks 10: a low roll is a wall and a high one a blow, never both.
// `big: 1` starts one size bigger. Blue is wasted once every hit is stopped and red never is, so a shield needs the size to be worth as much as a sword.
export const WEAPONS = {
  sword: { name: 'Sword', job: 'atk', turns: [5, 8], sym: 'block', per: 4, even: true, art: 'sword', line: 'Mostly red, with a little blue as it grows.' },
  dagger: { name: 'Dagger', job: 'atk', turns: [2, 5, 8], sym: 'pierce', per: 4, art: 'dagger', line: 'Red and blue, and its bonus is Pierce.' },
  axe: { name: 'Battle Axe', job: 'atk', turns: [], sym: 'splash', per: 7, art: 'axe', line: 'All red. It never blocks.' },
  staff: { name: 'Staff', job: 'atk', turns: [3, 6, 9], sym: 'magic', per: 4, art: 'staff', line: 'Red and blue, and it feeds your powers.' },
  shield: { name: 'Shield', job: 'block', big: 1, turns: [6, 8], sym: 'heal', per: 4, art: 'shield', line: 'Mostly blue, with a little red as it grows.' },
  tower: { name: 'Tower Shield', job: 'block', big: 1, turns: [], sym: 'atk', per: 3, art: 'tower', line: 'All blue. A wall.' },
};

// Talent dice (the bottom corners): a normal die that pays its number in one symbol.
export const TALENTS = {
  magic: { name: 'Magic Die', sym: 'magic' }, gold: { name: 'Gold Die', sym: 'gold' }, heal: { name: 'Healing Die', sym: 'heal' },
  atk: { name: 'Battle Die', sym: 'atk' }, block: { name: 'Guard Die', sym: 'block' }, splash: { name: 'Storm Die', sym: 'splash' },
};

// The white dice (Dave's rule): the same die in all four places. Its symbols go round and round: 1 health, 2 pierce, 3 magic, 4 gold, 5 health,
// 6 pierce, 7 magic, 8 gold... Every one of them pays its number in its symbol, wherever it sits.
//   Hands also add their number to the weapon above them. A bare hand punches: its number is Attack.
export const CYCLE = ['heal', 'pierce', 'magic', 'gold'];
export const whiteSym = (n) => CYCLE[(n - 1) % CYCLE.length];
export const WHITE = ['N', 'W', 'E', 'S'];
export const evenly = (weapon, metal) => !!WEAPONS[weapon].even && metal >= 2; // is this the Gold weapon that trades one for the other?
export const sideOf = (weapon, n, metal = BASIC) => { const W = WEAPONS[weapon]; return W.turns.includes(n) && !evenly(weapon, metal) ? (W.job === 'atk' ? 'block' : 'atk') : W.job; }; // the colour of one side
export const strengthOf = (dice, L, v) => { const d = dice[L.weapon]; return !d ? 'atk' : v ? sideOf(d.weapon, v, d.metal) : WEAPONS[d.weapon].job; }; // what a hand adds to: the colour its weapon rolled. With no weapon it punches
const PAYS = 'Pays its number in its symbol, and helps line up three the same.'; const ADDS = 'Pays its number in its symbol, and adds it to the weapon above. A bare hand punches.';
export const BODY_HOW = { N: PAYS, W: ADDS, E: ADDS, S: PAYS };
// The heart pays nothing itself: it boosts (Dave). Its 1, 2, 3 and 4 are the same symbols as the white dice and add `white` to every die that shows one. Its 5 is
// defense and adds `colour` to every blue side showing; its 6 is attack and adds it to every red side showing. A bare hand is not an attack die, so a 6 does nothing for it (Dave). By heart level.
export const HEART = [null, { white: 2, colour: 4 }, { white: 4, colour: 8 }, { white: 6, colour: 12 }];
export const heartAdds = (level, v) => HEART[level][v > 4 ? 'colour' : 'white'];
export const HEART_SYM = [null, 'heal', 'pierce', 'magic', 'gold', 'block', 'atk'];

export const TRIPLE = 10; // three the same: across = Attack, down = Shields
export const STRAIGHT = { 5: 8, 6: 15, 7: 25, 8: 40, 9: 60 }; // that many numbers in a row, anywhere: Attack

// You start with no magic and build it up (Dave). spring: magic that comes back every turn after the first, whatever you roll. powers: what you begin with
export const HERO = { hp: 50, magic: 0, maxMagic: 20, spring: 3, gold: 0, powers: ['strike'] };
export const FIRST = ['sword', 'shield']; // the first card anyone takes is one of these, on the left or on the right
export const ROLLS = { free: 2, paid: 3, most: 3 }; // rerolls after the first throw, at most three dice each time (Dave: you have to be smart about which); a paid one costs 1 magic a die

// Powers cost magic, once each a turn, after you roll. Five levels, and the level is part of its name: Cleave 1, Cleave 2, up to Cleave 5.
// how: what it does for you, in one plain sentence.
export const POWER_MAX = 3; // how many you can hold. With all three places full a new one takes the place of one of them, at its level
export const powerName = (id, lv) => `${POWERS[id].name} ${lv + 1}`;
// Two powers every hero gets (RUN.opens says when): they take no card and never change. Healing is as often as you can pay; the heart turns once a turn.
// word: what stands right above its button in the fight
export const BASICS = {
  mend: { name: 'Heal', word: 'Heal', how: 'Turn magic into health, right now. Use it as often as you can pay.', cost: 2, heal: 3 },
  heart: { name: 'Rotate the Heart', word: 'Rotate', how: 'Move your heart die up one or down one, and it boosts different dice.', cost: 3 },
};
// No power may be one you must have. Held alone, each takes the computer Knight about as far as any other (tools/powers.mjs measures it; docs/PLAYTEST.md has the figures).
// The dice do most of the work and a power helps (Dave: never one press that is worth more than the whole board). One good die's worth at the most, and dear enough that you press one or two a turn, not all three.
// starter: every Knight begins with it (HERO.powers), so no card brings it. It grows and can be traded like the others.
export const POWERS = {
  strike: { name: 'Power Strike', how: 'One mighty blow on your target. Save up for it.', cost: [3, 3, 4, 4, 5], pay: [{ atk: 8 }, { atk: 11 }, { atk: 14 }, { atk: 17 }, { atk: 20 }], art: 'knight-strike', starter: true },
  cleave: { name: 'Cleave', how: 'A wide swing. It hits your target, and the splash hurts every other monster.', cost: [3, 3, 4, 4, 5], pay: [{ atk: 4, splash: 3 }, { atk: 5, splash: 4 }, { atk: 6, splash: 5 }, { atk: 8, splash: 6 }, { atk: 10, splash: 7 }], art: 'knight-cleave' },
  press: { name: 'Press the Attack', how: 'One more blow on your target. Cheap, so you can use it often.', cost: [1, 1, 2, 2, 3], pay: [{ atk: 4 }, { atk: 6 }, { atk: 8 }, { atk: 10 }, { atk: 12 }], art: 'ranger-quickdraw' },
  shieldup: { name: 'Shield Up', how: 'Stops that much damage when the monsters hit back.', cost: [2, 2, 3, 3, 4], pay: [{ block: 6 }, { block: 8 }, { block: 10 }, { block: 13 }, { block: 16 }], art: 'dwarf-brace' },
  counter: { name: 'Counterstrike', how: 'Blocks damage, and any Shields left over strike your target.', cost: [2, 2, 3, 3, 4], pay: [{ block: 4 }, { block: 5 }, { block: 7 }, { block: 9 }, { block: 11 }], counter: true, art: 'knight-riposte' },
  pinpoint: { name: 'Find the Gap', how: 'Adds Pierce to your blow. It goes through Shields.', cost: [2, 2, 3, 3, 4], pay: [{ pierce: 5 }, { pierce: 7 }, { pierce: 9 }, { pierce: 11 }, { pierce: 14 }], art: 'ranger-aimed' },
  secondwind: { name: 'Second Wind', how: 'You heal before the monsters hit back.', cost: [3, 3, 4, 4, 5], pay: [{ heal: 7 }, { heal: 9 }, { heal: 11 }, { heal: 14 }, { heal: 17 }], art: 'wizard-light' },
  dressing: { name: 'Field Dressing', how: 'Heals you and blocks damage, both at once.', cost: [2, 2, 3, 3, 4], pay: [{ heal: 3, block: 3 }, { heal: 4, block: 4 }, { heal: 5, block: 5 }, { heal: 7, block: 7 }, { heal: 9, block: 9 }], art: 'bard-mending' },
  judgment: { name: 'Judgment', how: 'Hits every monster on the table. Shields block it.', cost: [5, 5, 6, 6, 7], pay: [{ all: 5 }, { all: 7 }, { all: 9 }, { all: 11 }, { all: 13 }], art: 'wizard-meteor' },
  rally: { name: 'Rally Cry', how: 'Adds to your blow, and gives you another chance to reroll.', cost: [3, 3, 3, 4, 4], pay: [{ atk: 3, reroll: 1 }, { atk: 4, reroll: 1 }, { atk: 5, reroll: 1 }, { atk: 7, reroll: 2 }, { atk: 9, reroll: 2 }], art: 'knight-rally' },
  showboat: { name: 'Showboat', how: 'A flashy blow that earns you gold.', cost: [2, 2, 3, 3, 4], pay: [{ atk: 4, gold: 2 }, { atk: 6, gold: 3 }, { atk: 8, gold: 4 }, { atk: 10, gold: 5 }, { atk: 13, gold: 6 }], art: 'bard-goldhymn' },
};

// The Hero deck. steps: what 1x, 2x and 3x give. A card with one step is one size, always free. max: how many times it can be taken.
export const BOONS = {
  health: { name: 'Max Health', how: 'How much harm you can take before you fall.', steps: [10, 16, 24], text: (n) => `+${n} max health, and heal ${n}`, max: 5 },
  rest: { name: 'Rest', how: 'Health back, right now.', steps: [20, 34, 999], text: (n) => (n >= 999 ? 'Heal to full' : `Heal ${n}`), hurtOnly: true },
  well: { name: 'Deep Well', how: 'Powers cost magic. Now you can save up more of it.', steps: [3, 5, 8], text: (n) => `+${n} max magic, and gain ${n}` },
  spring: { name: 'Magic Spring', how: 'Magic pays for your powers. This comes whatever you roll.', steps: [1, 2, 3], text: (n) => `+${n} magic every turn`, max: 2 },
  edge: { name: 'Keen Edge', how: 'Added to your blow, whatever you roll.', steps: [2, 4, 6], text: (n) => `+${n} attack every turn`, max: 3 },
  skin: { name: 'Thick Skin', how: 'Damage stopped every turn, whatever you roll.', steps: [2, 4, 6], text: (n) => `+${n} shields every turn`, max: 3 },
  purse: { name: 'Fortune', how: 'Gold buys the 2x and 3x upgrades.', steps: [8, 13, 18], text: (n) => `+${n} gold for each monster`, max: 2 },
  heart: { name: 'Lion Heart', how: 'Your heart gives a bigger boost to every die that matches it.', steps: [1], text: () => '2 more on a heart 1 to 4, 4 more on a 5 or 6', max: 2 },
  quick: { name: 'Quick Hands', how: 'One more chance to fix a bad throw, up to three dice.', steps: [1], text: () => 'One more free reroll every turn', max: 1 },
};

export const DECKS = { dice: { name: 'Dice', text: 'A weapon, a talent, or a bigger one' }, power: { name: 'Power', text: 'A new power, or a stronger one' }, hero: { name: 'Hero', text: 'Health, magic, or a bigger white die: head, hands, feet' } };
export const STEP_NAME = ['1x', '2x', '3x']; // how many times the card is upgraded at once (Dave: plainer than Basic, Better and Best)
export const PRICE = [0, 30, 90]; // 3x costs three times 2x (Dave): it skips a step, and saves you the turns it would have taken
export const OFFER = 3; // cards dealt from the deck you choose

// The run. A round is a new monster; a turn is one throw of your dice.
// The leaderboard's season. Scores on one board must come from the same game: a big change to the rules starts a new one ('s1', then 's2'), and a run counts in the season it began in.
export const SEASON = { id: 'pre', name: 'Preseason' };
export const RUN = {
  first: 'training-dummy',    // you learn to punch on this one. Nothing else comes until it falls
  gentle: ['goblin', 'wolf', 'puffball'], // the second monster is one of these
  young: { 2: 0.55, 3: 0.7, 4: 0.85 }, // the share of its health a monster has when it comes this early
  opens: { mend: 1, heart: 2 }, // the round each of the two powers everyone gets turns up
  clock: 2,          // a new monster every this many turns, ready or not
  cap: 4,            // the most the table holds; when it is full, the next one waits outside
  unite: 1,          // four at once unite: after a turn of warning each of them hits this much harder, and this much again every turn, until one falls. Then it is over at once. It keeps anyone from sitting at a full table to gather gold (Dave: "the monsters unite to attack for 4")
  breather: 19,      // before this round, beat a monster at a full table and the next one is a whole `clock` away, or the empty place was filled before you had gained any ground
  mild: { 2: 3, 3: 2 }, // monsters of this level hit this much softer than their own number, though never softer than their bare die. What they do to you is meant to come from their tricks
  ease: { 13: 3, 14: 3, 15: 2, 16: 1 }, // and the ones that come in these rounds hit this much softer, so act three starts as a hill and not a step
  firm: { from: 15, to: 21, hit: 1 }, // and the ones that come in these rounds hit this much harder: acts three and four climb all the way to the hard rounds at the end, with no flat road before them (Dave: "a little harder")
  clearGold: 8,      // clear the table: this much gold, and the next monster comes at once
  pair: 8,           // clear it from this round on, and two come
  levelAt: [1, 7, 13, 19], // four acts of six rounds, and then the Queen (Dave and a friend): the round each monster deck opens, and with it an act (ACTS)
  meaner: { from: 6, every: 4, late: 21 }, // new monsters hit 1 harder for each `every` rounds past `from`, and 1 more every round past `late`: meaner, not thicker
  specialAt: 7,      // bonus icons and special weapons turn up from this round on
  picks: [1, 1, 2, 3], // upgrades for beating a monster of each level
  finish: 25,        // the last round. The Ember Queen comes, nobody comes after her, and when she falls you have won (Dave: beat the game, then see who made the most gold)
  boss: 'vharaxis',  // seen nowhere before then. She lands on every other monster still standing, and then it is only you and her (Dave: "she squishes the other monsters")
  webs: 3,           // the most dice one spider can hold
  brood: { size: 0.42, hit: 2, fuse: 10, every: 3 }, // the Queen's little ones: their share of the health of the monster they copy, what they add to their die, what a little Wildfire's burst adds, and the turns between eggs, from the moment she lands until she falls
  fire: 2,           // in her last stand, the Queen's breath of fire comes every this many turns
  // Two that belong together, once in act three and once in act four: the second comes right after the first, at the normal clock, and each makes the other a different problem
  // (Dave: contrast pairs). of: who may come (the one you could leave, and then the one that changes your mind), and what to say when they meet. Beat both, if they met, for one more upgrade
  pairs: [
    { from: 14, to: 17, of: [{ ids: ['treant', 'direbear'], say: 'One heals. One gets angrier.' }, { ids: ['ironwarden', 'direbear'], say: 'One has Shields. One gets angrier.' }, { ids: ['treant', 'dirgesinger'], say: 'One heals. One makes it hit harder.' }] },
    { from: 20, to: 22, of: [{ ids: ['mungo', 'direbear'], say: 'One gets hungrier. One gets angrier.' }, { ids: ['mungo', 'stormtyrant'], say: 'One gets hungrier. One goes past your Shields.' }, { ids: ['foxrogue', 'direbear'], say: 'One carries gold. One gets angrier.' }, { ids: ['silkwood', 'dirgesinger'], say: 'One webs your dice. One makes it hit harder.' }] },
  ],
  // one with Shields comes in each act, by the last of these rounds, if the deck has not brought one sooner: you always know Pierce will be wanted. None of these comes before the first of its rounds: in round 3 you have nothing to answer Shields with (Dave's friends). They end early enough to leave room for the pairs
  plated: [{ from: 5, to: 6, of: ['shellback'] }, { from: 8, to: 11, of: ['skeleton', 'tuskraider'] }, { from: 13, to: 16, of: ['ironwarden', 'slagcolossus'] }, { from: 20, to: 21, of: ['ironwarden', 'slagcolossus', 'fallenchampion'] }],
  kings: 1,          // bosses standing at once. While that many stand, the next monster is a level 3 one
  keep: 15,          // gold for keeping your dice, when every dice card would trade one away
};
// The score is the gold you bring home: what is in your purse when the Queen lands, if you beat her (engine: earn, sealed).

// Traits: one sentence each, and each one a reason to hit (or leave) that monster. No monster touches your gold, or uses it against you (Dave: "Don't take gold from people. That is odd").
// text: what it does. aim: why that matters when you choose who to hit.
export const TRAITS = {
  howl: { name: 'Howl', aim: 'Beat it first.', text: (n) => `The others hit ${n} harder.` },
  pierce: { name: 'Piercing', aim: 'Beat it soon.', text: () => 'Your Shields do not stop it.' },
  armour: { name: 'Shields', aim: 'Pierce goes through. White 2s and 6s are Pierce.', text: (n) => (n ? `Block ${n} of your Attack every turn, and all Attack from powers.` : 'All gone.') }, // the same rule as your own, the other way round (Dave). High enough that an ordinary blow bounces off, so Pierce is needed
  rage: { name: 'Rage', aim: 'Beat it early.', text: (n) => `Hits ${n} harder every turn.` },
  drain: { name: 'Drain', aim: 'Block it, or beat it soon.', text: (n) => (n >= 99 ? 'Takes all your magic when it hurts you.' : `Takes ${n} magic when it hurts you.`) },
  web: { name: 'Web', aim: 'Beat it to free them.', text: () => 'Sticks one more die every turn, up to 3.' },
  regrow: { name: 'Regrow', aim: 'Stay on it until it falls.', text: (n) => `Heals ${n} every turn.` },
  fade: { name: 'Fade', aim: 'Hit someone else then.', text: () => 'Every other turn, only Pierce hurts it.' },
  slam: { name: 'Slam', aim: 'Save Shields for it.', text: (n) => `Hits ${n > 1 ? 'triple' : 'double'} every third turn.` },
  call: { name: 'Spawn', aim: 'Beat it soon.', text: () => 'Spawns a minion every third turn. Minions pay nothing.' },
  stone: { name: 'Stone', aim: 'Then it cracks: your hits do double.', text: () => 'Solid rock every other turn.' },
  snuff: { name: 'Snuff', aim: 'Beat it to light it again.', text: () => 'Puts out your heart. It boosts nothing.' },
  fuse: { name: 'Fuse', aim: 'Beat it in time, or raise Shields.', text: (n) => `Bursts on its third turn: ${n} more damage, and it pays nothing.` },
  tend: { name: 'Mender', aim: 'Beat it, or nobody falls.', text: (n) => `Heals all the others ${n} every turn.` },
  hungry: { name: 'Hungry', aim: 'Beat it before you feed it.', text: (n) => `Hits ${n} harder each time another monster falls.` },
  lump: { name: 'Big Lump', aim: 'Hit the dangerous ones first.', text: () => 'Lots of health. No tricks.' }, // nobody has this now: for a Mungo already standing in a saved run
  flee: { name: 'Flies Off', aim: 'Chase it, or stay on the Queen?', text: (n) => `${n} gold if you beat it in 2 turns.` },
  brood: { name: 'The Nest', aim: 'Clear the little ones, or race her?', text: () => 'An egg hatches every third turn.' },
  breath: { name: 'Last Stand', aim: 'Every die you have strikes now.', text: (n) => `Fire every second turn: ${n} more damage.` },
  bounty: { name: 'Bounty', aim: 'Go now, or let it go.', text: (n) => `${n} extra gold if you beat it in 2 turns.` },
  thorns: { name: 'Thorns', aim: 'Hit it hard, not often.', text: (n) => `Hurts you ${n} every time you attack it.` },
  taunt: { name: 'Guard', aim: 'Splash still reaches the others.', text: () => 'You must attack it first.' },
};

// Monsters: hp, the die they roll (a normal die, thrown where you can see it) plus `hit`, gold, and their traits.
const m = (id, name, lv, hp, die, hit, gold, traits, helper) => ({ id, name, lv, hp, die, hit, gold, traits, helper });
export const MONSTERS = Object.fromEntries([
  { ...m('training-dummy', 'Training Dummy', 1, 25, 4, 0, 6, {}), solo: true }, // only ever the first (RUN.first)

  m('goblin', 'Goblin Skulker', 1, 74, 4, 1, 7, { slam: 3 }),
  m('wolf', 'Dire Wolf', 1, 84, 4, 1, 7, { howl: 4 }),
  m('cultist', 'Ember Mage', 1, 68, 4, 0, 8, { pierce: 1 }),
  m('shieldbearer', 'Shieldbearer', 1, 86, 4, 1, 8, { taunt: 1 }),
  m('hedgeboar', 'Razorback', 1, 84, 4, 0, 7, { rage: 2 }),
  m('magpies', 'Magpie Gang', 1, 66, 4, 0, 5, { bounty: 15 }),
  m('wisp', 'Will-o’-the-Wisp', 1, 57, 4, 0, 8, { fade: 1 }),
  m('shellback', 'Shellback', 1, 14, 4, 1, 8, { armour: 15 }), // the one who teaches it: comes in act one of every run (RUN.plated)
  m('puffball', 'Puffball', 1, 56, 4, 0, 7, { regrow: 7 }),
  m('bonfire', 'Wildfire', 1, 68, 4, 0, 9, { fuse: 20 }),

  m('skeleton', 'Bone Soldier', 2, 20, 6, 3, 10, { armour: 30 }),
  m('tuskraider', 'Tusk Raider', 2, 20, 6, 3, 12, { armour: 30 }),
  m('spider', 'Crypt Spider', 2, 108, 6, 1, 10, { web: 1 }),
  m('wraith', 'Wraith', 2, 90, 6, 2, 11, { drain: 99 }),
  m('gloomstalker', 'Gloom Stalker', 2, 92, 6, 2, 11, { slam: 3 }),
  m('chainbinder', 'Gold-Chain Jailer', 2, 108, 6, 1, 10, { taunt: 1 }),
  m('dirgesinger', 'Dirge Singer', 2, 100, 6, 1, 11, { howl: 7 }),
  m('cinderling', 'Cinderling', 2, 90, 6, 1, 11, { thorns: 2 }),
  m('nightblade', 'The Nightblade', 2, 88, 6, 0, 12, { pierce: 1 }),
  m('foxrogue', 'Sir Reginald Brush', 2, 80, 4, 0, 7, { bounty: 25 }),
  m('hivedrone', 'Glass-Hive Stinger', 2, 96, 6, 0, 11, { rage: 2 }),
  m('gargoyle', 'Vault Sentinel', 2, 104, 10, 4, 12, { stone: 1 }),
  m('moonjelly', 'Peepers, the Moon-Jelly', 2, 92, 4, 0, 12, { tend: 18 }),
  m('mungo', 'Big Mungo', 2, 112, 4, 0, 14, { hungry: 2 }), // he used to just stand there with 185 health, hitting for 4: a friend, holding a place something meaner would have had (Dave)

  m('ogre', 'Hill Ogre', 3, 130, 10, 2, 18, { slam: 3 }),
  m('treant', 'The Wrath-Oak', 3, 112, 6, 0, 18, { regrow: 14 }),
  m('ironwarden', 'Ironclad Warden', 3, 30, 8, 1, 18, { armour: 30 }),
  m('slagcolossus', 'Slag Colossus', 3, 30, 8, 1, 18, { armour: 30, thorns: 4 }),
  m('direbear', 'Gravelhide, the Dire Bear', 3, 122, 8, 0, 18, { rage: 3 }),
  m('yeti', 'Big Muriel', 3, 151, 8, 3, 18, { taunt: 1 }),
  m('bonewarden', 'Bone Warden', 3, 136, 8, 2, 20, { call: 1 }, 'skeleton'),
  m('stormtyrant', 'Vexmor, the Storm-Tyrant', 3, 123, 8, 0, 20, { pierce: 1 }),
  m('lampsnuffer', 'The Lamp-Snuffer', 3, 108, 8, 4, 18, { snuff: 1 }),

  m('goblinking', 'The Goblin King', 4, 250, 10, 4, 36, { call: 1 }, 'goblin'),
  m('magpieking', 'The Magpie King', 4, 250, 10, 4, 36, { howl: 6 }),
  m('fallenchampion', 'The Fallen Champion', 4, 55, 8, 2, 36, { armour: 50, slam: 3 }),
  m('silkwood', 'The Grave-Silk Matriarch', 4, 259, 10, 3, 36, { web: 1, regrow: 12 }),
  m('hivequeen', 'The Glass-Hive Queen', 4, 231, 10, 1, 36, { call: 1, rage: 2 }, 'hivedrone'),
  { ...m('vharaxis', 'The Ember Queen', 4, 550, 10, 7, 100, { rage: 2, brood: 1, breath: 75 }), solo: true }, // only ever the last (RUN.boss). Rage, so nobody waits her out for gold. 550 health (Dave), with little ones hatching all through the fight: more to choose between, and no longer. At 850 a low-damage hero had no chance at all ("too hard and too long")
  { ...m('goldbelly', 'Little Goldbelly', 1, 70, 4, 0, 0, { flee: 40 }), solo: true }, // hatched once in her battle, when gold still counted there. Only in a battle that was saved then
  m('tuskwarlord', 'Gorvash, Warlord of the Ash-Tusks', 4, 262, 10, 2, 36, { howl: 5, rage: 2 }),
  m('lich', 'The Hollow Lich', 4, 268, 10, 6, 36, { drain: 6, fade: 1 }),
].map((x) => [x.id, x]));

// The homecoming. Each creature carried one of the Queen's embers; now it is out, and they are all at your table. What each one does there
export const AT_THE_TABLE = {
  goblin: 'has given back the spoons. Most of them.', wolf: 'is asleep on your feet.', cultist: 'lights the candles, very carefully.', shieldbearer: 'holds the door for everyone.', hedgeboar: 'is on a fourth bowl of apples.', magpies: 'has decorated the whole table.', wisp: 'is the best lantern in town.', puffball: 'has been hugged by every child here.', bonfire: 'is cooking the supper.', shellback: 'is giving rides around the square.',
  skeleton: 'keeps losing a hand in the pudding.', tuskraider: 'brought back everything, and a cake.', spider: 'has knitted you a scarf.', wraith: 'came for the soup, and stayed for the songs.', gloomstalker: 'saved you the good chair.', chainbinder: 'has counted the gold back, twice.', dirgesinger: 'finally knows a happy song.', cinderling: 'is keeping the bread warm.', nightblade: 'is slicing the pie. Very thin. Very fast.', foxrogue: 'is telling your story better than you do.', hivedrone: 'brought the honey.', gargoyle: 'sits very still, every other song.', moonjelly: 'has mended every broken plate.', mungo: 'needed three chairs.',
  ogre: 'is carrying the children around on one arm.', treant: 'gives the whole square its shade.', ironwarden: 'has taken the helmet off at last. Nice smile.', slagcolossus: 'is letting the children toast bread on one knee.', direbear: 'is letting the little ones comb his fur.', yeti: 'made the ice cream.', bonewarden: 'is waiting on tables, eight plates at a time.', stormtyrant: 'promised good weather for the harvest.', lampsnuffer: 'went round and lit every lamp.',
  goblinking: 'wears a paper crown, and loves it.', magpieking: 'has given back the town bell.', fallenchampion: 'stood up again when you came in.', silkwood: 'made all the tablecloths.', hivequeen: 'sent forty jars of honey.', tuskwarlord: 'lost at arm-wrestling to your grandmother.', lich: 'remembers everybody’s name.', 'training-dummy': 'got a new bag of straw.',
};
