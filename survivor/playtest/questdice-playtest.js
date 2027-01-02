/*
QUESTDICE SURVIVOR: play it with code, no browser needed

You are a playtester. This one file is the whole game: the same rules, dice, monsters and numbers as the phone game,
without the pictures. It needs only Node (18 or newer), nothing to install and no internet.

  node questdice-playtest.js run1.json new 5 , roll
  node questdice-playtest.js run1.json reroll N,W , lock , roll

The run is saved in run1.json, so you play it a few steps at a time. Put a comma with a space on each side between steps.
  new <number>                 start a run. The same number and the same choices always give the same run
  roll                         throw all your dice
  reroll NW,W                  throw up to three dice again: 2 times free, then up to 3 times for 1 magic a die
  target 3                     aim at monster #3
  power strike                 use a power you have, once a turn. You begin with Power Strike: 3 magic for 8 Attack
  heal                         2 magic for 3 health, as often as you can pay
  heart up | heart down        3 magic: Rotate the Heart, the heart die goes one up or down, once a turn (opens in round 2)
  lock                         strike. You hit first, then every monster still standing hits you
  deck dice | power | hero     after you beat a monster: pick a deck, see three cards. Opening it is the choice: you cannot look in another
                               dice: weapons, talents, and bigger ones. power: powers. hero: health, magic, and bigger white dice (head, hands, feet)
                               each deck is shuffled: a card you have seen does not come again until the rest have had their turn
  take 1 | take 1 1x NW        keep a card: its number, its size (1x is free, 2x is 30 gold, 3x is 90), then its side if it needs one,
                               or the power it takes the place of: take 2 2x cleave
                               a Sword on a Sword makes that Sword bigger
  show                         look again
  note <words>                 write down a thought (kept in run1.json.notes)

THE RULES
You throw your dice onto the dice grid, 3 by 3:  NW weapon, N head, NE weapon / W left hand, C heart, E right hand / SW talent, S feet, SE talent.
You start with four white dice (N, W, E, S) and the heart. Cards fill the empty places.
- White dice pay their number: 1 and 5 heal, 2 and 6 Pierce (it goes through a monster's Shields), 3 and 7 magic, 4 and 8 gold.
- A hand also adds its number to the weapon above it, or punches if there is none.
- Weapon sides are red (Attack) or blue (Shields).
- The heart is in the center. It boosts: it has no power of its own, but every die showing its symbol pays more. A 5 boosts blue sides, a 6 red sides.
- You start with no magic and build it up: 3 comes every turn, and more from your dice. You can save 20.
- Three the same across is +10 Attack, three down is +10 Shields.
- Numbers in a row, anywhere: 5 is +8 Attack, 6 is +15, 7 is +25, 8 is +40, 9 is +60.
- Damage left over when your target falls is lost. That is on purpose: who to hit is the choice. Only a straight carries it on, all of it, to the one monster you would aim at next. There it stops.
- Splash hits every monster but your target. Beat two or more in one turn and your magic fills to the top.
- A new monster comes every 2 turns. Clear the table and the next comes at once; from round 8 on, two come.
- The table holds four. If it is full the next monster waits outside. Four together unite: after one turn of warning each of them hits 1 harder, then 2, then 3, until one falls. Then it is over at once, that very turn.
- Before round 19, beat a monster at a full table and you get a breather: the next one is two whole turns away.
- Your dice do most of the work and powers help. They cost enough that you will press one or two a turn, not all three.
- The run has four acts of six rounds: 1 to 6, 7 to 12, 13 to 18 and 19 to 24. Each one brings tougher monsters. Act three starts gently: new monsters hit a little softer in rounds 13 to 16.
- Powers start cheap and cost more as they grow: 1 magic less than their full price at levels 1 and 2, 1 more at level 5.
- Every monster has its own trick, and who to hit first is the puzzle. A few to know: the Crypt Spider webs one more die every turn (three at most) until it falls. The Vault Sentinel is solid rock every other turn. Wildfire bursts on its third turn. The Moon-Jelly mends all the others. Big Mungo is only a huge heap of health.
- Round 25 is the last. The Ember Queen lands on every other monster (they pay nothing), and you meet her with full health and magic. Her battle has three parts. First it is only you and her. Below two thirds of her health an egg hatches every other turn, a small copy of a monster you met this run, and it is shown ahead of time. In her last third she breathes fire every second turn, but every die on your grid strikes for its number too. When she falls you have beaten the game.
- The story: the Queen cannot make anything of her own. She puts an ember in good creatures and twists them. When she falls every ember goes out, and they are free.
- Your score is the gold you bring home: what is in your purse when the Queen lands, if you beat her. Every upgrade you pay for comes out of it, so you spend your score to stay alive. When she lands it is sealed: no more gold is added, and you fight her for what you carry. Fall, to her or to anyone, and it is all lost; then all that counts is how far you got.

PART 1: REALLY PLAY (this matters most)
Play at least two runs to the end, making every choice yourself by reading the board. No loop or bot for this part.
Use "note" when something feels good, dull, confusing or unfair.

PART 2: ONLY IF YOU LIKE (say clearly that these are computer runs, not your own play)
Write a small bot and see how far different styles get:
  const { E, D } = require('./questdice-playtest.js');
  const s = E.newRun({ seed: 1 });   // s.phase is 'roll', 'shape', 'deck', 'card' or 'over'
  E.roll(s); E.tally(s); E.preview(s); E.rerollInfo(s); E.reroll(s, ['N', 'W']); E.setTarget(s, uid); E.lockIn(s);
  E.usePower(s, id); E.mend(s); E.turnHeart(s, 1); E.decksOpen(s); E.chooseDeck(s, 'dice'); E.canTake(s, i, step, side); E.takeCard(s, i, step, side);
Use 100 runs or more before you believe a difference. Changing the numbers in D is a fine way to test an idea.

WHAT THE MAKER WANTS
Fast, cool and loose, with the freedom to slash away without overthinking. Not too many decisions, but the ones you make should matter.
Favorite parts: straights, talent dice, picking upgrades, levelling up powers.

ALREADY DECIDED OR TRIED (please do not suggest these again)
Straights are always Attack. You hold three powers at most, and each stops at level 5. With three, a new one takes the place of one of yours, at that one's level. Knight only and solo only for now.
Nothing demonic, satanic or occult. Tried and left out: monsters that sometimes hit double, blocked damage striking back,
every blow's leftover damage carrying on (it makes all the monsters one big pile of health; only straights do it).

YOUR REPORT, in plain words (the maker is not a programmer), 450 words at most
1. How far each run you played yourself got, what beat you (or if you won), and the gold you brought home or lost. If you could not run this file, say so and stop: do not make up a run.
2. Your best two or three moments, with the turn or round, and why they felt good.
3. Where it was dull, confusing, unfair or on autopilot, and in which rounds.
4. Which choices mattered and which did not.
5. Your three best ideas, best first. Keep each small and add no new button or decision. Say what could go wrong with each.
Be honest. A hard truth helps more than a compliment.
*/
'use strict';
const { readFileSync, writeFileSync, existsSync, appendFileSync } = require('node:fs');

// ==================== the numbers: dice, weapons, talents, powers, monsters ====================
const D = (() => {
// QuestDice Survivor: every number in the game. No DOM. The rules that read these are in engine.js.
//
// THE DICE RULE (Dave): every die is a normal die, 1 up to its size, and every new one starts as a d4. You begin with your bare self: four white
// dice that are all the same (hands, head, feet) and the heart. Cards fill the four corners: a weapon on the left and the right, a talent on the left
// and the right. A weapon's sides are red (Attack) or blue (Shields). A weapon for attack always has more red than blue, a shield more blue than
// red, and at any size every weapon is worth exactly the same points: only the colours differ.

const SLOTS = ['NW', 'N', 'NE', 'W', 'C', 'E', 'SW', 'S', 'SE'];
const SLOT_NAME = { NW: 'Left weapon', N: 'Head', NE: 'Right weapon', W: 'Left hand', C: 'Heart', E: 'Right hand', SW: 'Left talent', S: 'Feet', SE: 'Right talent' };
const ROLE = { NW: 'weapon', NE: 'weapon', N: 'body', S: 'body', W: 'hand', E: 'hand', C: 'heart', SW: 'talent', SE: 'talent' };
const LANES = [{ key: 'L', weapon: 'NW', hand: 'W' }, { key: 'R', weapon: 'NE', hand: 'E' }];
const SIZES = [4, 6, 8, 10];
const SIDES = { weapon: ['NW', 'NE'], talent: ['SW', 'SE'] }; // where a card of each kind can go


// The symbols, in one place, in the original game's colours (css/base.css has the same seven). Everything a die or a card can pay is one of these.
const SYMS = {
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
const METALS = ['Bronze', 'Silver', 'Gold'];
const BASIC = -1;
const metalName = (m = 0) => (m < 0 ? 'Basic' : METALS[m]);
// Gold comes from the Gold Die, not from a weapon (Dave): a Sword that paid gold made you rich and hit as hard as ever. So the Sword parries.
// `even` (Dave): a Gold Sword is all red, and every side also blocks for what it does not hit. On a d10 the 10 blocks 1 and the 1 blocks 10: a low roll is a wall and a high one a blow, never both.
// `big: 1` starts one size bigger. Blue is wasted once every hit is stopped and red never is, so a shield needs the size to be worth as much as a sword.
const WEAPONS = {
  sword: { name: 'Sword', job: 'atk', turns: [5, 8], sym: 'block', per: 4, even: true, art: 'sword', line: 'Mostly red, with a little blue as it grows.' },
  dagger: { name: 'Dagger', job: 'atk', turns: [2, 5, 8], sym: 'pierce', per: 4, art: 'dagger', line: 'Red and blue, and its bonus is Pierce.' },
  axe: { name: 'Battle Axe', job: 'atk', turns: [], sym: 'splash', per: 7, art: 'axe', line: 'All red. It never blocks.' },
  staff: { name: 'Staff', job: 'atk', turns: [3, 6, 9], sym: 'magic', per: 4, art: 'staff', line: 'Red and blue, and it feeds your powers.' },
  shield: { name: 'Shield', job: 'block', big: 1, turns: [6, 8], sym: 'heal', per: 4, art: 'shield', line: 'Mostly blue, with a little red as it grows.' },
  tower: { name: 'Tower Shield', job: 'block', big: 1, turns: [], sym: 'atk', per: 3, art: 'tower', line: 'All blue. A wall.' },
};

// Talent dice (the bottom corners): a normal die that pays its number in one symbol.
const TALENTS = {
  magic: { name: 'Magic Die', sym: 'magic' }, gold: { name: 'Gold Die', sym: 'gold' }, heal: { name: 'Healing Die', sym: 'heal' },
  atk: { name: 'Battle Die', sym: 'atk' }, block: { name: 'Guard Die', sym: 'block' }, splash: { name: 'Storm Die', sym: 'splash' },
};

// The white dice (Dave's rule): the same die in all four places. Its symbols go round and round: 1 health, 2 pierce, 3 magic, 4 gold, 5 health,
// 6 pierce, 7 magic, 8 gold... Every one of them pays its number in its symbol, wherever it sits.
//   Hands also add their number to the weapon above them. A bare hand punches: its number is Attack.
const CYCLE = ['heal', 'pierce', 'magic', 'gold'];
const whiteSym = (n) => CYCLE[(n - 1) % CYCLE.length];
const WHITE = ['N', 'W', 'E', 'S'];
const evenly = (weapon, metal) => !!WEAPONS[weapon].even && metal >= 2; // is this the Gold weapon that trades one for the other?
const sideOf = (weapon, n, metal = BASIC) => { const W = WEAPONS[weapon]; return W.turns.includes(n) && !evenly(weapon, metal) ? (W.job === 'atk' ? 'block' : 'atk') : W.job; }; // the colour of one side
const strengthOf = (dice, L, v) => { const d = dice[L.weapon]; return !d ? 'atk' : v ? sideOf(d.weapon, v, d.metal) : WEAPONS[d.weapon].job; }; // what a hand adds to: the colour its weapon rolled. With no weapon it punches
const PAYS = 'Pays its number in its symbol, and helps line up three the same.'; const ADDS = 'Pays its number in its symbol, and adds it to the weapon above. A bare hand punches.';
const BODY_HOW = { N: PAYS, W: ADDS, E: ADDS, S: PAYS };
// The heart pays nothing itself: it boosts (Dave). Its 1, 2, 3 and 4 are the same symbols as the white dice and add `white` to every die that shows one. Its 5 is
// defense and adds `colour` to every blue side showing; its 6 is attack and adds it to every red side showing. A bare hand is not an attack die, so a 6 does nothing for it (Dave). By heart level.
const HEART = [null, { white: 2, colour: 4 }, { white: 4, colour: 8 }, { white: 6, colour: 12 }];
const heartAdds = (level, v) => HEART[level][v > 4 ? 'colour' : 'white'];
const HEART_SYM = [null, 'heal', 'pierce', 'magic', 'gold', 'block', 'atk'];

const TRIPLE = 10; // three the same: across = Attack, down = Shields
const STRAIGHT = { 5: 8, 6: 15, 7: 25, 8: 40, 9: 60 }; // that many numbers in a row, anywhere: Attack

// You start with no magic and build it up (Dave). spring: magic that comes back every turn after the first, whatever you roll. powers: what you begin with
const HERO = { hp: 50, magic: 0, maxMagic: 20, spring: 3, gold: 0, powers: ['strike'] };
const FIRST = ['sword', 'shield']; // the first card anyone takes is one of these, on the left or on the right
const ROLLS = { free: 2, paid: 3, most: 3 }; // rerolls after the first throw, at most three dice each time (Dave: you have to be smart about which); a paid one costs 1 magic a die

// Powers cost magic, once each a turn, after you roll. Five levels, and the level is part of its name: Cleave 1, Cleave 2, up to Cleave 5.
// how: what it does for you, in one plain sentence.
const POWER_MAX = 3; // how many you can hold. With all three places full a new one takes the place of one of them, at its level
const powerName = (id, lv) => `${POWERS[id].name} ${lv + 1}`;
// Two powers every hero gets (RUN.opens says when): they take no card and never change. Healing is as often as you can pay; the heart turns once a turn.
// word: what stands right above its button in the fight
const BASICS = {
  mend: { name: 'Heal', word: 'Heal', how: 'Turn magic into health, right now. Use it as often as you can pay.', cost: 2, heal: 3 },
  heart: { name: 'Rotate the Heart', word: 'Rotate', how: 'Move your heart die up one or down one, and it boosts different dice.', cost: 3 },
};
// No power may be one you must have. Held alone, each takes the computer Knight about as far as any other (tools/powers.mjs measures it; docs/PLAYTEST.md has the figures).
// The dice do most of the work and a power helps (Dave: never one press that is worth more than the whole board). One good die's worth at the most, and dear enough that you press one or two a turn, not all three.
// starter: every Knight begins with it (HERO.powers), so no card brings it. It grows and can be traded like the others.
const POWERS = {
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
const BOONS = {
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

const DECKS = { dice: { name: 'Dice', text: 'A weapon, a talent, or a bigger one' }, power: { name: 'Power', text: 'A new power, or a stronger one' }, hero: { name: 'Hero', text: 'Health, magic, or a bigger white die: head, hands, feet' } };
const STEP_NAME = ['1x', '2x', '3x']; // how many times the card is upgraded at once (Dave: plainer than Basic, Better and Best)
const PRICE = [0, 30, 90]; // 3x costs three times 2x (Dave): it skips a step, and saves you the turns it would have taken
const OFFER = 3; // cards dealt from the deck you choose

// The run. A round is a new monster; a turn is one throw of your dice.
// The leaderboard's season. Scores on one board must come from the same game: a big change to the rules starts a new one ('s1', then 's2'), and a run counts in the season it began in.
const SEASON = { id: 'pre', name: 'Preseason' };
const RUN = {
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
const TRAITS = {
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
const MONSTERS = Object.fromEntries([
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
const AT_THE_TABLE = {
  goblin: 'has given back the spoons. Most of them.', wolf: 'is asleep on your feet.', cultist: 'lights the candles, very carefully.', shieldbearer: 'holds the door for everyone.', hedgeboar: 'is on a fourth bowl of apples.', magpies: 'has decorated the whole table.', wisp: 'is the best lantern in town.', puffball: 'has been hugged by every child here.', bonfire: 'is cooking the supper.', shellback: 'is giving rides around the square.',
  skeleton: 'keeps losing a hand in the pudding.', tuskraider: 'brought back everything, and a cake.', spider: 'has knitted you a scarf.', wraith: 'came for the soup, and stayed for the songs.', gloomstalker: 'saved you the good chair.', chainbinder: 'has counted the gold back, twice.', dirgesinger: 'finally knows a happy song.', cinderling: 'is keeping the bread warm.', nightblade: 'is slicing the pie. Very thin. Very fast.', foxrogue: 'is telling your story better than you do.', hivedrone: 'brought the honey.', gargoyle: 'sits very still, every other song.', moonjelly: 'has mended every broken plate.', mungo: 'needed three chairs.',
  ogre: 'is carrying the children around on one arm.', treant: 'gives the whole square its shade.', ironwarden: 'has taken the helmet off at last. Nice smile.', slagcolossus: 'is letting the children toast bread on one knee.', direbear: 'is letting the little ones comb his fur.', yeti: 'made the ice cream.', bonewarden: 'is waiting on tables, eight plates at a time.', stormtyrant: 'promised good weather for the harvest.', lampsnuffer: 'went round and lit every lamp.',
  goblinking: 'wears a paper crown, and loves it.', magpieking: 'has given back the town bell.', fallenchampion: 'stood up again when you came in.', silkwood: 'made all the tablecloths.', hivequeen: 'sent forty jars of honey.', tuskwarlord: 'lost at arm-wrestling to your grandmother.', lich: 'remembers everybody’s name.', 'training-dummy': 'got a new bag of straw.',
};

return { SLOTS, SLOT_NAME, ROLE, LANES, SIZES, SIDES, SYMS, METALS, BASIC, metalName, WEAPONS, TALENTS, CYCLE, whiteSym, WHITE, evenly, sideOf, strengthOf, BODY_HOW, HEART, heartAdds, HEART_SYM, TRIPLE, STRAIGHT, HERO, FIRST, ROLLS, POWER_MAX, powerName, BASICS, POWERS, BOONS, DECKS, STEP_NAME, PRICE, OFFER, SEASON, RUN, TRAITS, MONSTERS, AT_THE_TABLE };
})();

// ==================== the rules: pure functions on one run ====================
const E = (() => {
const { SLOTS, SLOT_NAME, ROLE, LANES, SIZES, SIDES, SYMS, METALS, BASIC, metalName, WEAPONS, TALENTS, CYCLE, whiteSym, WHITE, evenly, sideOf, strengthOf, BODY_HOW, HEART, heartAdds, HEART_SYM, TRIPLE, STRAIGHT, HERO, FIRST, ROLLS, POWER_MAX, powerName, BASICS, POWERS, BOONS, DECKS, STEP_NAME, PRICE, OFFER, SEASON, RUN, TRAITS, MONSTERS, AT_THE_TABLE } = D;
// QuestDice Survivor: the rules. Plain functions over one plain object, so a run can be saved after every tap, replayed and simulated.
// No DOM, no clock, no Math.random: every die comes from the run's own seed (s.rng), so leaving and coming back never changes a roll.
//
//   const s = newRun({ name, look, seed })
//   s.phase: 'roll' -> roll(s) -> 'shape' -> reroll / usePower / setTarget -> lockIn(s) -> 'deck' (an upgrade is waiting) or 'roll' -> ... -> 'over'
//   'over': s.won says which way. The Ember Queen comes in round s.finish, nobody comes after her, and when she falls the run is won.
//   All through her battle her eggs hatch (s.egg says what comes next). Her last third is her last stand (her f.part goes from 1 to 3): she draws a breath of fire
//   (f.breathIn) and every die on your grid strikes too. s.met: the monsters this run has met, which is what her eggs are made of.
//   s.mate: the second of a pair (RUN.pairs), on its way. Two that met carry each other's number (f.mate).
//   s.score is the gold in the purse: every upgrade you pay for comes out of it. s.sealed: the Ember Queen has landed, and no more gold is added.
//   'deck' -> chooseDeck(s, 'dice'|'power'|'hero') -> 'card' -> takeCard(s, i, step, side) -> 'deck' or 'roll'


const VERSION = 1;

// ------------------------------------------------------------------ chance
function rand(s) { s.rng = (s.rng + 0x6d2b79f5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const die = (s, n) => 1 + Math.floor(rand(s) * n);
function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ------------------------------------------------------------------ a new run
function newRun({ name = 'Knight', look = 'knight-blue', seed = Math.floor(Math.random() * 2 ** 31) } = {}) {
  const s = {
    v: VERSION, id: `${seed.toString(36)}-${Date.now().toString(36)}`, name, look, seed, rng: seed | 0, phase: 'roll',
    turn: 1, round: 0, clock: null, hp: HERO.hp, maxHp: HERO.hp, magic: HERO.magic, maxMagic: HERO.maxMagic, magicBase: HERO.maxMagic, gold: HERO.gold, score: 0, finish: RUN.finish, won: false,
    // the dice on your body; a slot that is not here is still empty. basics: which of the two powers everyone gets have opened
    dice: { N: { size: 4 }, W: { size: 4 }, C: { size: 6 }, E: { size: 4 }, S: { size: 4 } },
    heart: 1, powers: HERO.powers.map((id) => ({ id, lv: 0 })), basics: Object.keys(BASICS).filter((k) => RUN.opens[k] <= 1), boons: {}, edge: 0, skin: 0, spring: 0, purse: 0, quick: 0,
    seen: {}, board: null, freeLeft: 0, paidLeft: 0, used: [], mods: {}, target: null, webbed: null,
    foes: [], uid: 0, decks: [[], [], [], []], next: null, met: [], egg: null, picks: [], offer: null, killer: null,
    stats: { kills: 0, byLevel: [0, 0, 0, 0], dealt: 0, taken: 0, blocked: 0, healed: 0, goldEarned: 0, triples: 0, straights: 0, multis: 0, clears: 0, best: 0, upgrades: 0, by: {}, low: null }, taken: [],
  };
  s.round = 1; s.foes.push(makeFoe(s, RUN.first)); s.next = drawFoe(s, 2); // no clock: you have all the time you need for the first one
  startTurn(s);
  return s;
}
// A run saved under earlier rules of this version carries on. It started with everything in hand; cards dealt in an old shape are dealt again.
function carryOn(s) {
  if (!s.basics) { s.basics = Object.keys(BASICS); s.dice.NE ||= { size: 4, weapon: 'shield', metal: BASIC }; if (s.phase === 'card') { s.phase = 'deck'; s.offer = null; } }
  for (const [k, at] of Object.entries(RUN.opens)) if (s.round >= at && !s.basics.includes(k)) s.basics.push(k); // one that opens sooner than it did when this run began
  if (!s.finish) { // begun when a run had no end: it ends in the same round as everyone's
    s.finish = Math.max(RUN.finish, s.round + 1); s.won = false; s.decks = s.decks.map((d) => d.filter((k) => k !== RUN.boss)); if (s.next === RUN.boss || s.round + 1 === s.finish) s.next = drawFoe(s, s.round + 1);
  }
  s.seen ||= {}; s.met ||= s.foes.filter((f) => !f.helper).map((f) => f.id); s.stats.by ||= {}; if (s.finish > RUN.finish && !bossOf(s)) { s.finish = Math.max(RUN.finish, s.round + 1); lastCall(s); } // she used to come later than she does now
  for (const f of s.foes) { // no monster takes your gold any more, or hits harder for it. What one was holding comes back
    delete f.traits.thief; delete f.traits.greed; if (f.carried) s.gold += f.carried; delete f.carried; const most = MONSTERS[f.id]?.traits.armour; if (f.traits.armour > most) f.traits.armour = most;
  }
  for (const f of s.foes) { const M = MONSTERS[f.id]; if (f.traits.armour && !f.helper && f.maxHp > M.hp) { f.hp = Math.max(1, Math.round(f.hp * M.hp / f.maxHp)); f.maxHp = M.hp; } } // those with Shields had more health
  if (s.next && s.next !== RUN.boss && notNow(s, s.next, s.round + 1)) { delete s.plated?.[levelOf(s.round + 1)]; s.next = drawFoe(s, s.round + 1); } // Shellback used to come sooner, and two with Shields could stand together
  s.score = s.gold; // the score was once points, and then all the gold ever made
  const base = s.magicBase || 10; if (base !== HERO.maxMagic) { s.maxMagic += HERO.maxMagic - base; s.magicBase = HERO.maxMagic; } // room for more magic reaches a run that has already begun
  return s;
}

// ------------------------------------------------------------------ gold, and the score
// Your score is the gold you bring home (Dave: "you are spending your score to beat the game"). What you carry when the Queen lands is what you fight her for:
// from then on the dice, her little ones and she herself pay nothing. Beat her and it is yours; fall, here or anywhere, and it is gone.
const earn = (s, n) => { if (s.sealed) return; s.gold += n; s.stats.goldEarned += n; };

// ------------------------------------------------------------------ monsters
const actName = (round) => (round >= RUN.finish ? 'Finale' : `Act ${levelOf(round)}`); // only a name for the deck the monsters come from: it changes no rule
const levelOf = (round) => { let l = 0; RUN.levelAt.forEach((at, i) => { if (round >= at) l = i; }); return l + 1; };
const hitPlus = (id, round) => Math.max(0, MONSTERS[id].hit - (RUN.mild[MONSTERS[id].lv] || 0) - (RUN.ease[round] || 0) + (round >= RUN.firm.from && round <= RUN.firm.to ? RUN.firm.hit : 0) + meanerBy(round)); // what a monster that comes in this round adds to its die
const breathes = (s) => s.round < RUN.breather; // is beating one at a full table still worth a breather?
const unitedOn = (s, gone) => (s.united && !bossOf(s) && s.foes.filter((f) => f.hp > 0 && !gone?.has(f)).length >= RUN.cap ? RUN.unite * s.united : 0); // what each of four hits harder for standing together. Beat one and it is gone, this very turn
const meanerBy = (round) => Math.max(0, Math.floor((round - RUN.meaner.from) / RUN.meaner.every)) + Math.max(0, round - RUN.meaner.late);
const bossOf = (s) => s.foes.find((f) => f.last); // the one that ends it, once she is here
// Is it time for a pair (RUN.pairs)? Once in each stretch of rounds, at a random one, and only two that are not here yet. -> the first of them, and s.mate is the other
function drawPair(s, round) {
  const i = RUN.pairs.findIndex((w) => round >= w.from && round <= w.to); if (i < 0 || s.paired?.[i]) return null; const w = RUN.pairs[i]; if (rand(s) * (w.to - round + 1) >= 1) return null;
  const king = s.foes.some((f) => f.lv === 4); const can = w.of.filter(({ ids }) => !ids.some((id) => s.foes.some((f) => f.id === id && !f.helper) || (MONSTERS[id].traits.armour && wallUp(s)) || (king && MONSTERS[id].lv === 4))); if (!can.length) return null;
  const was = Object.values(s.paired || {}).flat(); const fresh = can.filter(({ ids }) => !ids.some((id) => was.includes(id) || (MONSTERS[id].traits.armour && s.met.includes(id)))); const from = fresh.length ? fresh : can; // two you have not had as a pair in this run, if there are any
  const { ids: [a, b] } = from[Math.floor(rand(s) * from.length)]; s.paired = { ...s.paired, [i]: [a, b] }; s.mate = { id: b, of: a }; if ([a, b].some((id) => MONSTERS[id].traits.armour)) s.plated = { ...s.plated, [levelOf(round)]: 1 }; for (const d of s.decks) for (const id of [a, b]) if (d.includes(id)) d.splice(d.indexOf(id), 1); return a;
}
const pairSays = (a, b) => RUN.pairs.flatMap((w) => w.of).find(({ ids }) => ids.includes(a) && ids.includes(b))?.say || '';
// One with Shields comes in every act, whatever the deck holds, so Pierce is always worth having (RUN.plated)
function drawPlated(s, round) {
  const act = levelOf(round); const w = RUN.plated[act - 1]; if (!w || s.plated?.[act] || wallUp(s) || round < w.from || rand(s) * (w.to - round + 1) >= 1) return null; // after `to` it is simply the next one: a pair may have had its place
  const king = s.foes.filter((f) => f.lv === 4).length >= RUN.kings; const can = w.of.filter((id) => !s.foes.some((f) => f.id === id && !f.helper) && !(king && MONSTERS[id].lv === 4)); const fresh = can.filter((id) => !s.met.includes(id)); const from = fresh.length ? fresh : can; if (!from.length) return null;
  const id = from[Math.floor(rand(s) * from.length)]; for (const d of s.decks) if (d.includes(id)) d.splice(d.indexOf(id), 1); return id;
}
function drawFoe(s, round) { const id = pickFoe(s, round); if (id && id !== RUN.boss && MONSTERS[id].traits.armour) s.plated = { ...s.plated, [levelOf(round)]: 1 }; return id; }
function pickFoe(s, round) {
  if (round >= s.finish) return round === s.finish ? RUN.boss : null;
  if (s.mate && s.mate.uid && round < s.finish) return s.mate.id; const wall = drawPlated(s, round); if (wall) return wall; const two = drawPair(s, round); if (two) return two;
  let lv = levelOf(round); if (lv === 4 && s.foes.filter((f) => f.lv === 4).length >= RUN.kings) lv = 3; // never a table of nothing but bosses
  const deck = s.decks[lv - 1];
  if (!deck.some((k) => !notNow(s, k, round))) deck.unshift(...shuffle(s, Object.keys(MONSTERS).filter((k) => MONSTERS[k].lv === lv && !MONSTERS[k].solo && !deck.includes(k) && !s.foes.some((f) => f.id === k && !f.helper)))); // nobody left in it who may come now
  if (round === 2) { const i = deck.findIndex((k) => RUN.gentle.includes(k)); if (i >= 0) return deck.splice(i, 1)[0]; }
  let i = deck.length - 1; while (i > 0 && notNow(s, deck[i], round)) i -= 1; return deck.splice(i, 1)[0];
}
const wallUp = (s) => s.foes.some((f) => f.traits.armour && !f.helper && f.hp > 0); // one with Shields at a time (Dave's friends: two together was too much)
const notNow = (s, id, round) => tooSoon(id, round) || (MONSTERS[id].traits.armour && wallUp(s));
const tooSoon = (id, round) => { const w = RUN.plated[levelOf(round) - 1]; return !!w && round < w.from && w.of.includes(id); }; // one with Shields, before you can have an answer to it
const healthOf = (id, round) => Math.round(MONSTERS[id].hp * (MONSTERS[id].solo ? 1 : RUN.young[round] || 1)); // the first few come young
function makeFoe(s, id, { helper = false, young = false } = {}) { // young: one of the Queen's, small whatever it copies
  const M = MONSTERS[id]; const T = M.traits; const hp = T.flee ? M.hp : young ? Math.ceil(M.hp * RUN.brood.size) : helper ? Math.ceil(M.hp * 0.6) : healthOf(id, s.round);
  return { uid: ++s.uid, id, name: M.name, lv: M.lv, hp, maxHp: hp, die: M.die, bonus: T.flee ? 0 : young ? RUN.brood.hit : hitPlus(id, s.round), traits: { ...T, ...(T.armour && helper ? { armour: Math.ceil(T.armour / 2) } : {}), ...(T.fuse ? { fuse: T.fuse + (young ? RUN.brood.fuse : 2 * meanerBy(s.round)) } : {}) }, helper, ...(young ? { young } : {}), gold: helper ? 0 : M.gold,
    roll: 0, age: 0, swings: 0, slamIn: T.slam ? 3 : 0, callIn: T.call ? 3 : 0, faded: false, bountyLeft: T.bounty ? 2 : 0, ...(T.fuse ? { fuseIn: 3 } : {}), ...(T.flee ? { fleeIn: 2 } : {}), ...(T.web ? { webs: [] } : {}), ...(id === RUN.boss ? { last: true, part: 1 } : {}) };
}
// the last round is always hers: whoever was still waiting for room at a full table gives up the place
const lastCall = (s) => { if (s.round + 1 >= s.finish && !bossOf(s)) s.next = RUN.boss; };
function arrive(s, ev) {
  lastCall(s); const id = s.next; if (!id) return; const last = id === RUN.boss; s.round = Math.min(s.round + 1, Math.max(s.finish, s.round)); s.clock = last ? null : RUN.clock;
  for (const [k, at] of Object.entries(RUN.opens)) if (s.round >= at && !s.basics.includes(k)) { s.basics.push(k); ev.push({ t: 'open', id: k }); }
  const flat = last ? s.foes.map((f) => f.uid) : []; if (last) { for (let i = ev.length - 1; i >= 0; i--) if (ev[i].t === 'call') ev.splice(i, 1); s.foes = []; s.mate = null; s.hp = s.maxHp; s.magic = s.maxMagic; s.egg = null; s.brood = []; s.sealed = true; } // she lands on whoever is still there, a minion spawned this very turn too (nobody ever sees that one, so it is not told), and then it is only you and her. They pay nothing. A new battle, so you meet her fresh: what counts is the hero you made (Dave)
  if (s.foes.length >= RUN.cap) { lastCall(s); ev.push({ t: 'full' }); return; } // the card waits; the table is full
  const f = makeFoe(s, id); s.foes.push(f); if (!s.met.includes(id)) s.met.push(id); const m = s.mate; const met = m?.uid && m.id === id && s.foes.find((x) => x.uid === m.uid); if (m?.of === id && !m.uid) m.uid = f.uid; else if (m?.uid) s.mate = null;
  s.next = drawFoe(s, s.round + 1); ev.push({ t: 'arrive', uid: f.uid, id, ...(last ? { flat } : {}) }); if (met) { met.mate = f.uid; f.mate = met.uid; ev.push({ t: 'pair', uids: [met.uid, f.uid], ids: [met.id, id] }); }
}
const howlOn = (s, f) => s.foes.reduce((a, x) => a + (x !== f && x.hp > 0 ? x.traits.howl || 0 : 0), 0);
// Exactly what this monster will hit for this turn, as things stand. (Beat the wolf and everyone else's number drops.)
const snuffed = (s) => !!s.foes?.some((f) => f.hp > 0 && f.traits.snuff); // the Lamp-Snuffer is here: the heart is out, and boosts nothing
const isRock = (f) => !!(f.faded && f.traits.stone); // solid stone this turn: nothing hurts it, and it hurts nobody
const slamOf = (f) => (f.slamIn === 1 ? (f.traits.slam > 1 ? f.traits.slam : 2) : 1); // its big turn. (1 is from a run saved when a slam was only double)
const hitOf = (s, f) => (isRock(f) ? 0 : (f.roll + f.bonus + howlOn(s, f) + unitedOn(s)) * slamOf(f) + (f.fuseIn === 1 ? f.traits.fuse : 0) + (f.breathIn === 1 ? f.traits.breath : 0));
const lastStand = (s) => !!s.foes?.some((f) => f.part === 3); // the Queen's last third: every die on the grid strikes
// What her next egg holds: a little one like a monster this run has met, never the same one twice until all have come
const eggOf = (s) => { const can = s.met.filter((id) => { const M = MONSTERS[id]; const t = Object.keys(M.traits); return M.lv <= 2 && !M.solo && t.length && !t.some((x) => ['bounty', 'fade'].includes(x)); }); const left = can.filter((id) => !s.brood.includes(id)); const from = left.length ? left : can.length ? can : ['cinderling']; return from[Math.floor(rand(s) * from.length)]; };
const mustHit = (s) => s.foes.filter((f) => f.hp > 0 && f.traits.taunt);
const nextAim = (s) => { const g = mustHit(s); return [...(g.length ? g : s.foes.filter((f) => f.hp > 0))].sort((a, b) => (a.faded || a.traits.armour ? 1 : 0) - (b.faded || b.traits.armour ? 1 : 0) || (a.helper ? 1 : 0) - (b.helper ? 1 : 0) || a.hp - b.hp)[0] || null; };
function pickTarget(s) { const g = mustHit(s); const pool = g.length ? g : s.foes.filter((f) => f.hp > 0); const now = pool.find((f) => f.uid === s.target); if (!now || (now.faded && pool.some((f) => !f.faded))) s.target = nextAim(s)?.uid ?? null; } // never left on one that attack passes through this turn, if there is another; and never started on a helper, which pays nothing, while a real one stands
function setTarget(s, uid) { const f = s.foes.find((x) => x.uid === uid && x.hp > 0); const g = mustHit(s); if (!f || (g.length && !g.includes(f))) return false; s.target = uid; return true; }

const springOf = (s) => HERO.spring + s.spring; // magic that comes back every turn
function startTurn(s) {
  s.board = null; s.used = []; s.mods = {}; s.freeLeft = ROLLS.free + s.quick; s.paidLeft = ROLLS.paid;
  for (const f of s.foes) f.roll = die(s, f.die);
  for (const f of s.foes) if (f.traits.web) { f.webs ||= []; const free = slotsOn(s).filter((k) => !s.foes.some((x) => x.webs?.includes(k))); if (f.webs.length < RUN.webs && free.length) f.webs.push(free[Math.floor(rand(s) * free.length)]); } // one more die every turn, and they stay stuck until it falls (Dave)
  const stuck = s.foes.flatMap((f) => f.webs || []); s.webbed = stuck.length ? stuck : null;
  if (s.turn > 1) s.magic = Math.min(s.maxMagic, s.magic + springOf(s));
  pickTarget(s);
}

// ------------------------------------------------------------------ dice
const slotsOn = (s) => SLOTS.filter((k) => s.dice[k]);
// Every face of a die, 1 to its size: { n, side, sym, count, pays } (side: a weapon side's colour. sym: its bonus icon, how many, and what they pay)
const FACES = new Map(); // the same die always has the same faces, so each is worked out once
function facesOf(d) { const id = d.weapon || d.talent || 'body'; let row = FACES.get(id); if (!row) FACES.set(id, row = []); const i = d.size * 4 + (d.metal || 0); return row[i] || (row[i] = makeFaces(d)); }
function makeFaces(d) {
  const faces = Array.from({ length: d.size }, (_, i) => ({ n: i + 1 })); if (d.talent) for (const f of faces) f.sym = TALENTS[d.talent].sym;
  if (d.weapon) {
    const W = WEAPONS[d.weapon]; const metal = d.metal || 0; for (const f of faces) f.side = sideOf(d.weapon, f.n, metal);
    const n = metal >= 2 ? d.size : metal === 1 ? d.size / 2 : 1;
    if (evenly(d.weapon, metal)) for (const f of faces) Object.assign(f, { sym: W.sym, count: 1, pays: d.size + 1 - f.n });
    else if (metal >= 0) faces.slice(-n).forEach((f, i, a) => { f.sym = W.sym; f.count = metal >= 2 && i === a.length - 1 ? 2 : 1; f.pays = f.count * W.per; });
  }
  return faces;
}
const faceAt = (d, v) => facesOf(d)[v - 1];
function roll(s) {
  if (s.phase !== 'roll') return false;
  s.board = {}; for (const k of slotsOn(s)) s.board[k] = die(s, s.dice[k].size);
  s.phase = 'shape'; return true;
}
const isWebbed = (s, k) => !!s.webbed?.includes(k);
function rerollInfo(s) { return s.phase !== 'shape' ? { kind: 'none' } : s.freeLeft > 0 ? { kind: 'free', left: s.freeLeft, perDie: 0 } : s.paidLeft > 0 && s.magic > 0 ? { kind: 'paid', left: s.paidLeft, perDie: 1, most: s.magic } : { kind: 'none' }; }
function canReroll(s, slots) { const i = rerollInfo(s); return i.kind !== 'none' && slots.length > 0 && slots.length <= ROLLS.most && slots.every((k) => s.board[k] && !isWebbed(s, k)) && (i.kind === 'free' || slots.length <= s.magic); }
function reroll(s, slots) {
  if (!canReroll(s, slots)) return false;
  if (s.freeLeft > 0) s.freeLeft -= 1; else { s.paidLeft -= 1; s.magic -= slots.length; }
  for (const k of SLOTS) if (slots.includes(k)) s.board[k] = die(s, s.dice[k].size);
  return true;
}

// ------------------------------------------------------------------ reading the board
const LINES = [[[['NW', 'N', 'NE'], ['W', 'C', 'E'], ['SW', 'S', 'SE']], 'atk'], [[['NW', 'W', 'SW'], ['N', 'C', 'S'], ['NE', 'E', 'SE']], 'block']]; // rows hit, columns shield
const ZERO = () => ({ atk: 0, block: 0, pierce: 0, magic: 0, heal: 0, gold: 0, splash: 0 });
const longest = (list) => { let best = []; let run = []; for (let v = 1; v <= 10; v++) { if (list.includes(v)) { run.push(v); if (run.length > best.length) best = [...run]; } else run = []; } return best; }; // the longest run of numbers
// What the board pays: totals, each lane, combos, and where every point came from ({ slot, sym, n, why }).
function tally(s, board = s.board, { mods = s.mods, trace = true } = {}) {
  const T = ZERO(); const from = []; const lanes = []; const combos = [];
  const add = (sym, n, slot, why) => { if (!n || (sym === 'gold' && s.sealed)) return; T[sym] += n; if (trace) from.push({ slot, sym, n, why }); };
  if (!board) return { ...T, all: 0, from, lanes, combos };
  const num = (k) => { const d = s.dice[k]; const v = board[k]; return d && v ? v : 0; };
  const shown = {}; const show = (sym, slot) => (shown[sym] ||= []).push(slot); // which dice show which colour: what the heart can add to
  for (const k of WHITE) if (board[k]) { const sym = whiteSym(board[k]); show(sym, k); add(sym, board[k], k, 'number'); } // every white die pays what it shows, wherever it sits
  for (const L of LANES) {
    const hand = board[L.hand]; if (!hand) continue; const d = s.dice[L.weapon]; const job = strengthOf(s.dice, L, board[L.weapon]); add(job, hand, L.hand, 'strength');
    const f = d && board[L.weapon] ? faceAt(d, board[L.weapon]) : null; lanes.push({ key: L.key, job, hand, bare: !d }); if (!f) continue; // a bare hand punches, but it is not an attack die: the heart's 6 does nothing for it
    add(job, f.n, L.weapon, 'weapon'); show(job, L.weapon); if (f.sym) { add(f.sym, f.pays, L.weapon, 'symbol'); if (f.sym !== job) show(f.sym, L.weapon); } // one die, one boost
  }
  for (const k of ['SW', 'SE']) { const d = s.dice[k]; if (d && num(k)) { add(TALENTS[d.talent].sym, num(k), k, 'talent'); show(TALENTS[d.talent].sym, k); } }
  if (board.C && !snuffed(s)) { const sym = HEART_SYM[board.C]; for (const k of shown[sym] || []) add(sym, heartAdds(s.heart, board.C), k, 'heart'); }
  if (lastStand(s)) for (const k of SLOTS) add('atk', num(k), k, 'last'); // her last stand: whatever a die shows, it strikes as well
  if (s.edge) add('atk', s.edge, null, 'Keen Edge'); if (s.skin) add('block', s.skin, null, 'Thick Skin');
  for (const [set, sym] of LINES) for (const l of set) { const a = l.map(num); if (a[0] && a[0] === a[1] && a[1] === a[2]) { combos.push({ kind: 'triple', sym, n: TRIPLE, slots: l, of: a[0] }); add(sym, TRIPLE, null, 'triple'); } }
  const seen = new Map(); for (const k of SLOTS) { const v = num(k); if (v && !seen.has(v)) seen.set(v, k); }
  const best = longest([...seen.keys()]);
  if (STRAIGHT[best.length]) { combos.push({ kind: 'straight', sym: 'atk', n: STRAIGHT[best.length], slots: best.map((v) => seen.get(v)), length: best.length }); add('atk', STRAIGHT[best.length], null, 'straight'); }
  let all = 0; for (const [sym, n] of Object.entries(mods || {})) { if (sym === 'all') all += n; else if (sym in T) add(sym, n, null, 'power'); }
  return { ...T, all, from, lanes, combos };
}

// One number short of a straight, or of a longer one: { length, needs: [numbers], has }. null when nothing you could still do this turn would land it.
function shortOf(s) {
  if (s.phase !== 'shape') return null; const now = {}; for (const k of slotsOn(s)) now[k] = s.board[k]; const had = longest(Object.values(now)).length; let best = { length: Math.max(had, Math.min(...Object.keys(STRAIGHT)) - 1), needs: [] };
  const can = rerollInfo(s).kind !== 'none'; const turn = basicInfo(s, 'heart').ok ? [heartTo(s, 1), heartTo(s, -1)] : [];
  for (const k of slotsOn(s)) for (let v = 1; v <= s.dice[k].size; v++) {
    if (v === now[k] || !((can && !isWebbed(s, k)) || (k === 'C' && turn.includes(v)))) continue; const { length } = longest(Object.values({ ...now, [k]: v }));
    if (length > best.length) best = { length, needs: [v] }; else if (length === best.length && best.needs.length && !best.needs.includes(v)) best.needs.push(v);
  }
  return best.needs.length ? { length: best.length, needs: best.needs.sort((a, b) => a - b), has: had } : null;
}

// ------------------------------------------------------------------ powers
function powerInfo(s, id) { const p = s.powers.find((x) => x.id === id); if (!p) return null; const P = POWERS[id]; const cost = P.cost[p.lv]; const why = s.phase !== 'shape' ? 'Roll first' : s.used.includes(id) ? 'Used this turn' : s.magic < cost ? `Need ${cost - s.magic} more magic` : ''; const shut = !why && Object.keys(P.pay[p.lv]).every((k) => k === 'atk') && !!s.foes.find((f) => f.uid === s.target)?.traits.armour; return { id, lv: p.lv, name: powerName(id, p.lv), cost, pay: P.pay[p.lv], counter: !!P.counter, ok: !why && !shut, shut, why: shut ? 'Its Shields stop this. Aim at another, or use Pierce' : why }; } // shut: all Attack, and the one you aim at has Shields, so the magic would be wasted
function usePower(s, id) {
  const i = powerInfo(s, id); if (!i?.ok) return false;
  s.magic -= i.cost; s.used.push(id);
  for (const [k, n] of Object.entries(i.pay)) { if (k === 'reroll') s.freeLeft += n; else s.mods[k] = (s.mods[k] || 0) + n; }
  if (i.counter) s.mods.counter = 1;
  return true;
}

// The two everyone gets. heartTo: what the heart would show one up (dir 1) or one down (dir -1), or null at the end of the die.
const heartTo = (s, dir) => { const v = (s.board?.C || 0) + dir; return s.board?.C && v >= 1 && v <= s.dice.C.size ? v : null; };
function basicInfo(s, id) {
  const { name, cost } = BASICS[id]; let why = !s.basics.includes(id) ? `Opens in round ${RUN.opens[id]}` : s.phase !== 'shape' ? 'Roll first' : id === 'heart' && s.used.includes('heart') ? 'Used this turn' : id === 'mend' && s.hp >= s.maxHp ? 'Your health is full' : '';
  if (!why && s.magic < cost) why = `Need ${cost - s.magic} more magic`; if (!why && id === 'mend' && s.hp + tally(s).heal >= s.maxHp) why = 'What you have already heals you to full';
  return { id, name, cost, ok: !why, why };
}
function mend(s) { if (!basicInfo(s, 'mend').ok) return 0; const n = Math.min(BASICS.mend.heal, s.maxHp - s.hp); s.magic -= BASICS.mend.cost; s.hp += n; s.stats.healed += n; return n; }
function turnHeart(s, dir) { const v = heartTo(s, dir); if (v == null || !basicInfo(s, 'heart').ok) return false; s.magic -= BASICS.heart.cost; s.used.push('heart'); s.board.C = v; return true; }

// ------------------------------------------------------------------ locking in
// Your blow lands first, then every monster still standing hits back. Nothing here is random, so preview() can say exactly what will happen.
function clash(s, ev) {
  const T = tally(s); const tgt = s.foes.find((f) => f.uid === s.target); let thorn = 0; let spill = null;
  const wall = (f, n, fromPower = 0) => (f.traits.armour ? Math.min(n, f.traits.armour + fromPower) : 0); // what its Shields stop: that much of what the dice throw, and everything a power added (Dave: a power that hurt Shellback stopped working on the bigger ones). Only Pierce goes by
  const might = s.mods.atk || 0; const wide = s.mods.splash || 0;
  const twice = (f) => (f.cracked ? 2 : 1); // fresh out of the rock, everything hurts it double
  const hurt = (f, n, how) => { const d = Math.min(f.hp, Math.max(0, n) * twice(f)); f.hp -= d; s.stats.dealt += d; ev.push({ t: how, uid: f.uid, n: d, left: f.hp }); return d; };
  if (tgt && T.atk + T.pierce > 0) {
    const stop = tgt.faded ? T.atk : wall(tgt, T.atk, might); tgt.swings += 1; // its Shields block your Attack every turn, as yours block theirs; Pierce goes through both
    if (stop) ev.push({ t: 'stopped', uid: tgt.uid, n: stop, why: isRock(tgt) ? 'stone' : tgt.faded ? 'faded' : 'armour' });
    const through = isRock(tgt) ? 0 : T.pierce; const d = hurt(tgt, T.atk - stop + through, 'hit');
    if (tgt.traits.thorns && d > 0) { thorn = tgt.traits.thorns; ev.push({ t: 'thorns', uid: tgt.uid, n: thorn }); }
    // What the target did not need is lost: that is the choice. But a straight carries it on, all of it, to the one monster you would aim at next, and there it stops (Dave)
    const over = T.atk - stop + through - Math.ceil(d / twice(tgt)); const next = tgt.hp <= 0 && over > 0 && T.combos.some((c) => c.kind === 'straight') ? nextAim(s) : null;
    if (next && !next.faded) { const n = hurt(next, over - wall(next, over, might), 'spill'); if (n) { spill = { uid: next.uid, from: tgt.uid, n }; Object.assign(ev[ev.length - 1], { from: tgt.uid }); } else ev.pop(); }
    s.stats.best = Math.max(s.stats.best, d + (spill?.n || 0));
  }
  for (const f of s.foes) {
    if (f.hp <= 0) continue; const sp = f === tgt || f.faded ? 0 : T.splash - wall(f, T.splash, wide); const all = f.faded ? 0 : Math.max(0, T.all - (f.traits.armour || 0));
    if (sp + all > 0) hurt(f, sp + all, 'splash');
  }
  let shields = T.block; let taken = 0;
  const heal = Math.min(T.heal, s.maxHp - s.hp); s.hp += heal; s.stats.healed += heal; if (heal) ev.push({ t: 'heal', n: heal });
  s.magic = Math.min(s.maxMagic, s.magic + T.magic); earn(s, T.gold);
  if (bossOf(s)?.hp <= 0) return { T, taken: 0, spare: shields, spill, wins: true }; // the Queen is down, and it is over
  // your shields meet the drainers first, then the hardest hitter: the same damage in all, spent where it saves you most
  let worst = null; const got = []; const sly = (f) => (f.traits.drain ? 1 : 0);
  for (const f of s.foes.filter((x) => x.hp > 0).sort((a, b) => sly(b) - sly(a) || hitOf(s, b) - hitOf(s, a))) {
    const n = hitOf(s, f); const stop = f.traits.pierce ? 0 : Math.min(shields, n); shields -= stop; const net = n - stop; taken += net; s.stats.blocked += stop; if (net > 0) (s.stats.by ||= {})[f.id] = (s.stats.by[f.id] || 0) + net; if (isRock(f)) continue;
    if (net > 0 && (!worst || net > worst.net)) worst = { net, uid: f.uid, id: f.id, name: f.name };
    if (net > 0) got.push(f); ev.push({ t: 'foe', uid: f.uid, n, blocked: stop, hurt: net, slam: f.slamIn === 1, ...(f.fuseIn === 1 ? { burst: 1 } : {}), ...(f.breathIn === 1 ? { fire: 1 } : {}) });
  }
  for (const f of got) {
    if (f.traits.drain) { const g = Math.min(s.magic, f.traits.drain); s.magic -= g; if (g) ev.push({ t: 'drain', uid: f.uid, n: g }); }
  }
  if (s.mods.counter && shields > 0) { const f = tgt?.hp > 0 ? tgt : s.foes.find((x) => x.hp > 0); if (f && !f.faded) hurt(f, Math.max(0, shields - (f.traits.armour || 0)), 'counter'); }
  s.hp = Math.max(0, s.hp - taken - thorn); s.stats.taken += taken + thorn;
  if (s.hp <= 0) s.killer = worst || (tgt && { uid: tgt.uid, id: tgt.id, name: tgt.name });
  const fell = s.foes.filter((f) => f.hp <= 0).length; if (fell > 1 && s.hp > 0) { const n = s.maxMagic - s.magic; s.magic = s.maxMagic; ev.push({ t: 'multi', count: fell, n }); } // a double kill: go for them both, and the magic you did not roll for comes anyway
  return { T, taken: taken + thorn, spare: shields, spill };
}
// What locking in now would do: { T, taken, hp, dies, falls: [uid], foes: { uid: hp left }, magic, gold }
function preview(s) {
  if (s.phase !== 'shape') return null; const c = structuredClone(s); const r = clash(c, []);
  return { T: r.T, taken: r.taken, spare: r.spare, spill: r.spill, hp: c.hp, wins: c.hp > 0 && bossOf(c)?.hp <= 0, dies: c.hp <= 0, falls: c.foes.filter((f) => f.hp <= 0).map((f) => f.uid), foes: Object.fromEntries(c.foes.map((f) => [f.uid, f.hp])), magic: c.magic, gold: c.gold };
}
// Lock in the turn. Returns the events in the order they happened, for the screen to play.
function lockIn(s) { const ev = turn(s); s.score = s.gold; return ev; }
function turn(s) {
  if (s.phase !== 'shape') return null;
  const ev = []; const { T } = clash(s, ev);
  for (const c of T.combos) { s.stats[c.kind === 'triple' ? 'triples' : 'straights'] += 1; }
  if (s.hp <= 0) { s.phase = 'over'; ev.push({ t: 'over', killer: s.killer }); return ev; }
  if (s.hp < s.maxHp / 2 && (!s.stats.low || s.hp < s.stats.low.hp)) s.stats.low = { hp: s.hp, round: s.round };
  const many = ev.find((e) => e.t === 'multi'); if (many) { s.stats.multis = (s.stats.multis || 0) + 1; }
  for (const f of s.foes.filter((x) => x.hp <= 0)) {
    const bounty = f.bountyLeft > 0 ? f.traits.bounty : 0; const g = s.sealed ? 0 : f.helper ? f.traits.flee || 0 : f.gold + bounty + s.purse; earn(s, g);
    if (!f.helper) { s.stats.kills += 1; s.stats.byLevel[f.lv - 1] += 1; const n = RUN.picks[f.lv - 1]; for (let i = 0; i < n; i++) s.picks.push({ from: f.uid, foe: f.id, each: f.lv === 4, ...(f.id === RUN.first ? { first: true } : {}) }); }
    const other = f.mate && s.foes.find((x) => x.uid === f.mate); const both = !!f.alone; if (other) other.alone = true; if (both) s.picks.push({ from: f.uid, foe: f.id, each: false, pair: true }); // the second of a pair to fall: one more upgrade
    ev.push({ t: 'fall', uid: f.uid, id: f.id, gold: g, bounty, picks: f.helper ? 0 : RUN.picks[f.lv - 1] }); if (both) ev.push({ t: 'both', uid: f.uid });
  }
  const fell = s.foes.filter((f) => f.hp <= 0).length; if (fell) for (const f of s.foes) if (f.hp > 0 && f.traits.hungry) { const n = f.traits.hungry * fell; f.bonus += n; f.fed = (f.fed || 0) + fell; ev.push({ t: 'feed', uid: f.uid, n }); } // every one that falls in front of it makes it stronger
  const won = bossOf(s)?.hp <= 0; const room = s.foes.length >= RUN.cap; s.foes = s.foes.filter((f) => f.hp > 0); const rest = room && s.foes.length > 0 && s.foes.length < RUN.cap && s.clock != null && breathes(s);
  if (won) { const row = T.combos.find((c) => c.kind === 'straight'); s.stats.last = { n: T.atk + T.pierce + T.all, row: row?.length || 0 }; s.won = true; s.phase = 'over'; s.picks = []; ev.push({ t: 'won', id: RUN.boss }); return ev; }
  s.united = s.foes.length >= RUN.cap && !bossOf(s) ? (s.united || 0) + 1 : 0; // another turn together, or broken up
  // the monsters' own upkeep
  for (const f of [...s.foes]) {
    f.age += 1; if (f.bountyLeft) f.bountyLeft -= 1;
    if (f.traits.rage) f.bonus += f.traits.rage;
    if (f.traits.regrow && f.hp < f.maxHp) { const n = Math.min(f.traits.regrow, f.maxHp - f.hp); f.hp += n; ev.push({ t: 'regrow', uid: f.uid, n, left: f.hp }); }
    if (f.traits.fade || f.traits.stone) f.faded = !f.faded; if (f.traits.stone) f.cracked = !f.faded;
    if (f.fuseIn) { f.fuseIn -= 1; if (!f.fuseIn) { s.foes.splice(s.foes.indexOf(f), 1); ev.push({ t: 'gone', uid: f.uid, id: f.id, why: 'burst' }); continue; } }
    if (f.fleeIn) { f.fleeIn -= 1; if (!f.fleeIn) { s.foes.splice(s.foes.indexOf(f), 1); ev.push({ t: 'gone', uid: f.uid, id: f.id, why: 'flee' }); continue; } }
    if (f.slamIn) f.slamIn = f.slamIn === 1 ? 3 : f.slamIn - 1;
    if (f.callIn) { f.callIn -= 1; if (!f.callIn) { f.callIn = 3; if (s.foes.length < RUN.cap) { const h = makeFoe(s, MONSTERS[f.id].helper, { helper: true }); s.foes.push(h); ev.push({ t: 'call', uid: f.uid, helper: h.uid, id: h.id }); } } }
  }
  for (const f of s.foes) if (f.traits.tend) for (const x of s.foes) if (x !== f && x.hp < x.maxHp) { const n = Math.min(f.traits.tend, x.maxHp - x.hp); x.hp += n; ev.push({ t: 'regrow', uid: x.uid, n, left: x.hp, by: f.uid }); }
  const q = bossOf(s); if (q?.part) {
    const part = q.hp > q.maxHp / 3 ? 1 : 3;
    if (part > q.part) { q.part = part; q.breathIn = RUN.fire; ev.push({ t: 'part', uid: q.uid, n: part }); } else if (q.breathIn) q.breathIn = q.breathIn === 1 ? RUN.fire : q.breathIn - 1;
    if (!s.egg) { s.egg = { id: eggOf(s), in: 1 }; if (!s.brood.length) ev.push({ t: 'nest', uid: q.uid }); } else if (--s.egg.in <= 0) { // the first one shows a turn ahead, like every one after it
      if (s.foes.length < RUN.cap) { const h = makeFoe(s, s.egg.id, { helper: true, young: true }); s.foes.push(h); s.brood.push(s.egg.id); ev.push({ t: 'hatch', uid: q.uid, helper: h.uid, id: h.id }); } s.egg = { id: eggOf(s), in: RUN.brood.every }; }
  }
  s.turn += 1; if (rest) { s.clock = RUN.clock; ev.push({ t: 'breather', turns: s.clock }); } else if (s.clock != null) s.clock -= 1;
  // clear the table and the next comes at once, two of them from round 8 on; but never one that comes only for the Queen to land on
  if (!s.foes.length) { const mine = ev.some((e) => e.t === 'fall'); if (mine) { earn(s, RUN.clearGold); s.stats.clears += 1; } const two = s.round + 1 >= RUN.pair && s.round + 2 < s.finish; ev.push({ t: 'clear', gold: mine ? RUN.clearGold : 0, two }); arrive(s, ev); if (two) arrive(s, ev); } else if (s.clock != null && s.clock <= 0) arrive(s, ev);
  startTurn(s);
  if (s.foes.length >= RUN.cap && !bossOf(s)) { const all = (u) => s.foes.reduce((a, f) => a + hitOf({ ...s, united: u }, f), 0); ev.push(s.united ? { t: 'unite', n: all(s.united) - all(0) } : { t: 'four' }); }
  s.phase = s.picks.length ? 'deck' : 'roll'; if (s.phase === 'deck') skipIfEmpty(s);
  return ev;
}

// ------------------------------------------------------------------ upgrades
// Beat a monster, choose a deck, see three cards, keep one. The first step is free; gold buys a second or a third step on the same card.
const bigger = (size, n) => SIZES[Math.min(SIZES.length - 1, SIZES.indexOf(size) + n)];
const WHITES = ['N', 'W', 'E', 'S'];
// Every card a deck could deal this hero right now: { key, kind, id, slot, steps: [..up to 3 previews], w }
function cardPool(s, deck) {
  const out = []; const grow = (places) => { for (const k of places) { const d = s.dice[k]; if (!d) continue; const room = SIZES.length - 1 - SIZES.indexOf(d.size); if (room > 0) out.push({ key: `grow:${k}`, kind: 'grow', slot: k, w: 1, steps: Array.from({ length: Math.min(3, room) }, (_, i) => ({ size: bigger(d.size, i + 1) })) }); } };
  if (deck === 'dice') {
    grow([...SIDES.weapon, ...SIDES.talent]);
    // a new weapon or a new talent: you say left or right, and it fills an empty place or takes the place of what is there
    const deal = (kind, id, w) => { const c = { key: `${kind}:${id}`, kind, id, w, needsSide: true, steps: [{}, {}, {}] }; if (SIDES[kind].some((k) => dieAfter(s, c, 0, k))) out.push(c); };
    const held = (id) => SIDES.weapon.filter((k) => s.dice[k]?.weapon === id).length; const room = SIDES.weapon.some((k) => !s.dice[k]); const late = s.round >= RUN.specialAt;
    deal('weapon', 'sword', room ? 1.8 : 1.2); if (!held('shield')) deal('weapon', 'shield', room ? 1.8 : 1.2);
    if (late) for (const id of Object.keys(WEAPONS)) if (!FIRST.includes(id) && !held(id)) deal('weapon', id, room ? 1.2 : 0.8);
    if (late) for (const k of SIDES.weapon) { const d = s.dice[k]; const m0 = d?.metal ?? 0; if (d && m0 < 2) out.push({ key: `metal:${k}`, kind: 'metal', id: d.weapon, slot: k, w: 1, steps: METALS.slice(m0 + 1).map((_, i) => ({ metal: m0 + 1 + i })) }); }
    const corner = SIDES.talent.some((k) => !s.dice[k]); for (const id of Object.keys(TALENTS)) if (!SIDES.talent.some((k) => s.dice[k]?.talent === id)) deal('talent', id, corner ? 0.8 : 0.35);
  }
  if (deck === 'power') for (const id of Object.keys(POWERS)) {
    const p = s.powers.find((x) => x.id === id); const full = s.powers.length >= POWER_MAX;
    if (p) { const more = POWERS[id].cost.map((_, lv) => ({ lv })).slice(p.lv + 1, p.lv + 4); if (more.length) out.push({ key: `level:${id}`, kind: 'level', id, w: 1.3, steps: more }); }
    else if (!POWERS[id].starter) out.push({ key: `learn:${id}`, kind: 'learn', id, w: 1, ...(full ? { swap: true, steps: [{}, {}, {}] } : { steps: [0, 1, 2].map((lv) => ({ lv })) }) }); // no room: you say which one it takes the place of
  }
  if (deck === 'hero') grow(WHITES); // the four white dice are the hero's own body (Dave), so they come with health and magic and not among the weapons
  if (deck === 'hero') for (const [id, B] of Object.entries(BOONS)) { if ((s.boons[id] || 0) >= (B.max ?? 99) || (B.hurtOnly && s.hp >= s.maxHp)) continue; out.push({ key: `boon:${id}`, kind: 'boon', id, w: 1, steps: B.steps.map((n) => ({ n })) }); }
  return out;
}
const twins = (s, a, b) => a.kind === 'weapon' && b.kind === 'grow' && s.dice[b.slot]?.weapon === a.id; // a Sword card on your Sword makes it one bigger, and so does its own card: never both in one deal
const decksOpen = (s) => { const p = s.picks[0]; if (p?.first) return ['dice']; const gone = p?.each ? p.gone || [] : []; const open = Object.keys(DECKS).filter((d) => cardPool(s, d).length); const left = open.filter((d) => !gone.includes(d)); return left.length ? left : open; };
const isThin = (s) => s.maxHp <= HERO.hp && s.round >= RUN.levelAt[1]; // past act one, and still with the health you began with: nobody has beaten the Queen that way
const skipIfEmpty = (s) => { if (!decksOpen(s).length) { s.picks = []; s.phase = 'roll'; } };
function chooseDeck(s, deck) {
  if (s.phase !== 'deck' || !decksOpen(s).includes(deck)) return false;
  const pool = cardPool(s, deck); const cards = [];
  if (s.picks[0].first) { s.offer = { deck, cards: FIRST.map((id) => pool.find((c) => c.key === `weapon:${id}`)) }; s.phase = 'card'; return s.offer; } // your first card is a weapon
  // A shuffled deck (Dave): what you have been shown goes to the bottom, so nothing comes again until the rest has had its turn. s.seen: what has gone by in each deck.
  const seen = ((s.seen ||= {})[deck] ||= []); const fresh = (all) => { const from = all.filter((c) => !seen.includes(c.key)); if (from.length) return from; const back = all.map((c) => c.key); seen.splice(0, seen.length, ...seen.filter((k) => !back.includes(k))); return all; };
  const draw = (all) => { const from = fresh(all); let r = rand(s) * from.reduce((a, c) => a + c.w, 0); let i = 0; while (i < from.length - 1 && (r -= from[i].w) > 0) i++; const c = pool.splice(pool.indexOf(from[i]), 1)[0]; cards.push(c); seen.push(c.key); for (const x of pool.filter((y) => twins(s, c, y) || twins(s, y, c))) pool.splice(pool.indexOf(x), 1); };
  if (deck === 'dice' && SIDES.weapon.some((k) => !s.dice[k])) draw(pool.filter((c) => c.kind === 'weapon')); // while a hand is bare, one of the three is always a weapon
  if (deck === 'dice' && SIDES.talent.some((k) => !s.dice[k]) && pool.some((c) => c.kind === 'talent')) draw(pool.filter((c) => c.kind === 'talent')); // and while there is an empty place for a talent, one of them is always that
  if (deck === 'dice' && SIDES.weapon.every((k) => s.dice[k])) { const mine = pool.filter((c) => (c.kind === 'grow' || c.kind === 'metal') && SIDES.weapon.includes(c.slot)); if (mine.length) draw(mine); } // both hands full: one of the three is always for a weapon you hold, so there is hope in this deck
  if (deck === 'hero' && isThin(s)) draw(pool.filter((c) => c.id === 'health')); // and while you have only the health you began with, one of them raises it
  if (deck === 'power' && pool.some((c) => c.swap)) { draw(pool.filter((c) => c.swap)); while (cards.length < OFFER && pool.some((c) => !c.swap)) draw(pool.filter((c) => !c.swap)); } // three in hand: one new power, and the rest make yours stronger
  while (cards.length < OFFER && pool.length) draw(pool);
  if (cards.every((c) => c.swap || (c.needsSide && SIDES[c.kind].every((k) => s.dice[k] && s.dice[k][c.kind] !== c.id)))) { if (cards.length >= OFFER) cards.pop(); cards.push({ key: 'keep', kind: 'keep', w: 0, steps: [{ gold: RUN.keep }] }); } // every card would trade something away: one becomes no, thank you
  shuffle(s, cards);
  s.offer = { deck, cards }; s.phase = 'card'; return s.offer;
}
// The die you would hold after taking a new weapon or talent at this step on this side. In an empty place it is a d4 (then d6, d8); a shield starts one size bigger. In place of
// another it keeps that one's size and metal and goes one bigger (then two, three), and a second Sword on a Sword does the same: you always choose the hand (Dave).
// null: this step adds nothing.
function dieAfter(s, c, step, side) {
  const old = s.dice[side]; if (!SIDES[c.kind]?.includes(side)) return null; const at = Math.max(old ? SIZES.indexOf(old.size) + 1 : 0, WEAPONS[c.id]?.big || 0) + step; const top = SIZES.length - 1;
  if (at > top && (step || old?.[c.kind] === c.id)) return null; const size = SIZES[Math.min(top, at)]; if (c.kind === 'talent') return { size, talent: c.id };
  return { size, weapon: c.id, metal: Math.max(FIRST.includes(c.id) ? BASIC : 0, old?.metal ?? (old ? 0 : BASIC)) }; // a special weapon is never plainer than Bronze
}
// The power you would hold after giving up `out` for this one. It comes in at the same level (then one, two higher). null: there is no such level.
function powerAfter(s, c, step, out) { const old = c.swap && s.powers.find((p) => p.id === out); return old && old.lv + step < POWERS[c.id].cost.length ? { id: c.id, lv: old.lv + step } : null; }
const sidesFor = (s, c) => (c.needsSide ? SIDES[c.kind].filter((k) => dieAfter(s, c, 0, k)) : c.swap ? s.powers.map((p) => p.id) : []); // where this card can go: a side of the board, or the place of one of your powers
const priceOf = (step) => PRICE[step];
function canTake(s, i, step, side) { const c = s.offer?.cards[i]; return s.phase === 'card' && !!c?.steps[step] && s.gold >= PRICE[step] && (!c.needsSide || !!dieAfter(s, c, step, side)) && (!c.swap || !!powerAfter(s, c, step, side)); }
function takeCard(s, i, step = 0, side = null) {
  if (!canTake(s, i, step, side)) return false;
  const c = s.offer.cards[i]; const S = c.steps[step]; s.gold -= PRICE[step];
  if (c.kind === 'grow') s.dice[c.slot].size = S.size;
  if (c.kind === 'metal') s.dice[c.slot].metal = S.metal;
  if (c.needsSide) s.dice[side] = dieAfter(s, c, step, side);
  if (c.swap) s.powers = s.powers.map((p) => (p.id === side ? powerAfter(s, c, step, side) : p)); else if (c.kind === 'learn') s.powers.push({ id: c.id, lv: S.lv });
  if (c.kind === 'level') s.powers.find((p) => p.id === c.id).lv = S.lv;
  if (c.kind === 'keep') { s.gold += S.gold; s.stats.goldEarned += S.gold; } // a card won on the way to her still pays, though she has just landed
  if (c.kind === 'boon') {
    s.boons[c.id] = (s.boons[c.id] || 0) + 1; const n = S.n;
    if (c.id === 'health') { s.maxHp += n; s.hp += n; } if (c.id === 'rest') s.hp = Math.min(s.maxHp, s.hp + n);
    if (c.id === 'well') { s.maxMagic += n; s.magic += n; } if (c.id === 'heart') s.heart = Math.min(3, s.heart + 1);
    if (['spring', 'edge', 'skin', 'purse', 'quick'].includes(c.id)) s[c.id] += n; if (c.id === 'quick') s.freeLeft += n; if (c.id === 'spring') s.magic = Math.min(s.maxMagic, s.magic + n); // 'every turn' begins with this one
  }
  s.score = s.gold;
  const p = s.picks.shift(); if (p.each) for (const q of s.picks) if (q.from === p.from) q.gone = [...(q.gone || p.gone || []), s.offer.deck];
  s.taken.push({ round: s.round, key: c.key, step }); s.stats.upgrades += 1; s.offer = null;
  s.phase = s.picks.length ? 'deck' : 'roll'; if (s.phase === 'deck') skipIfEmpty(s);
  return true;
}

// what a monster's traits are doing right now, in words, for the card that opens when you touch it: only the traits it really has
function foeNow(f, s) {
  const turns = (n) => `${n} ${n === 1 ? 'turn' : 'turns'}`; const helper = MONSTERS[MONSTERS[f.id].helper]?.name;
  const say = {
    slam: () => (f.slamIn === 1 ? 'Slams this turn.' : `Next slam in ${turns(f.slamIn - 1)}.`),
    call: () => (f.callIn === 1 ? `A ${helper} this turn.` : `A ${helper} in ${turns(f.callIn - 1)}.`),
    bounty: () => (f.bountyLeft ? `${turns(f.bountyLeft)} left.` : 'Too late now.'),
    fade: () => (f.faded ? 'Faded this turn.' : 'Fades next turn.'),
    stone: () => (f.faded ? 'Rock this turn.' : f.cracked ? 'Cracked now!' : 'Rock next turn.'),
    fuse: () => (f.fuseIn === 1 ? 'Bursts this turn!' : f.fuseIn ? (f.fuseIn === 2 ? 'Bursts next turn.' : `Bursts in ${turns(f.fuseIn - 1)}.`) : ''),
    flee: () => (f.fleeIn === 1 ? 'Last chance!' : f.fleeIn ? `${turns(f.fleeIn)} left.` : ''),
    hungry: () => (f.fed ? `Fed ${f.fed === 1 ? 'once' : f.fed === 2 ? 'twice' : `${f.fed} times`}.` : ''),
    web: () => (f.webs?.length ? `${f.webs.length} stuck now.` : ''),
    brood: () => (s?.egg ? `Next egg: ${MONSTERS[s.egg.id].name}, in ${turns(s.egg.in)}.` : ''),
    breath: () => (f.breathIn === 1 ? 'Fire this turn!' : f.breathIn ? 'Fire next turn.' : ''),
  };
  return Object.fromEntries(Object.keys(f.traits).filter((t) => say[t]).map((t) => [t, say[t]()]));
}

// ------------------------------------------------------------------ the end
// One thing to try next time, out of this very run: the first of these that fits. Worked out from the run as it ended; nothing is saved or sent for it.
const DECK_OF = { weapon: 'dice', grow: 'dice', metal: 'dice', talent: 'dice', learn: 'power', level: 'power', boon: 'hero' };
function tipFor(s) {
  if (s.phase !== 'over' || s.won) return '';
  if (isThin(s) && s.round >= 10) return `Take a Max Health card. You still had only ${HERO.hp}.`;
  const kinds = (s.taken || []).map((t) => String(t.key).split(':')[0]).filter((k) => k !== 'keep'); const n = { dice: 0, power: 0, hero: 0 }; for (const t of s.taken || []) { const [k, at] = String(t.key).split(':'); const d = k === 'grow' && WHITES.includes(at) ? 'hero' : DECK_OF[k]; if (d) n[d] += 1; }
  if (kinds.length >= 5 && n.dice + n.power + n.hero === kinds.length) {
    if (n.dice === kinds.length) return 'Mix in Hero and Power cards. You took only Dice cards.';
    if (!n.hero) return 'Take some Hero cards. You had none.';
    if (!n.power) return 'Take some Power cards. You had none.';
    if (n.dice * 4 < kinds.length) return 'Take more Dice cards. They do most of the work.';
  }
  const weak = s.foes.length > 2 && s.foes.filter((f) => f.hp > 0 && !f.last && !f.helper && f.hp <= f.maxHp / 3).sort((a, b) => a.hp - b.hp)[0]; if (weak) return `Finish the weak ones. ${weak.name.split(',')[0]} had only ${weak.hp} health left.`;
  if (!s.sealed && s.gold >= PRICE[2]) return `Spend some gold. You had ${s.gold} left.`;
  if (s.magic - (s.board ? tally(s).magic : 0) >= BASICS.mend.cost * 2) return `Use your magic. Every ${BASICS.mend.cost} heals ${BASICS.mend.heal}.`;
  if (s.freeLeft > 1) return `Use your rerolls. You had ${s.freeLeft} left.`;
  if (s.foes.length >= RUN.cap && breathes(s)) return 'Table full? Beat one, and the next comes later.';
  if (s.killer?.id === RUN.boss) return s.foes.some((f) => f.part === 3) ? 'So close! Save Shields for the fire.' : s.gold >= PRICE[2] * 3 ? `Spend more before her. You carried ${s.gold}.` : 'Clear her little ones with Splash.';
  const trait = Object.keys(MONSTERS[s.killer?.id]?.traits || {})[0]; return trait && trait !== 'bounty' ? TRAITS[trait].aim : 'Finish one if you can.';
}
const endOf = (s) => ({ id: s.id, name: s.name, look: s.look, round: s.round, won: !!s.won, score: s.won ? s.gold : 0, made: s.won ? s.gold : 0, home: s.won ? s.gold : 0, lost: s.won ? 0 : s.gold, // home: this run was scored by what it brought home. Older ones have no such thing, and are listed by themselves
  kills: s.stats.kills, turns: s.turn, killer: s.killer?.name || null, killerId: s.killer?.id || null, met: [...(s.met || [])], brood: [...(s.brood || [])], dice: structuredClone(s.dice), powers: structuredClone(s.powers), stats: { ...s.stats }, seed: s.seed });


return { SLOT_NAME, ROLE, VERSION, rand, newRun, carryOn, actName, levelOf, hitPlus, breathes, unitedOn, meanerBy, bossOf, pairSays, healthOf, howlOn, snuffed, isRock, slamOf, hitOf, lastStand, mustHit, setTarget, springOf, slotsOn, facesOf, faceAt, roll, isWebbed, rerollInfo, canReroll, reroll, tally, shortOf, powerInfo, usePower, heartTo, basicInfo, mend, turnHeart, preview, lockIn, cardPool, decksOpen, isThin, chooseDeck, dieAfter, powerAfter, sidesFor, priceOf, canTake, takeCard, foeNow, tipFor, endOf };
})();

// ==================== playing by hand ====================
function play() {
const [file, ...words] = process.argv.slice(2); if (!file || !words.length) { console.log('node questdice-playtest.js <file> new 5 | show | roll | reroll NW,W | power cleave | heal | heart up | target 3 | lock | deck dice | take 1 2x NE'); process.exit(1); }
let s = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null; const say = (...a) => console.log(...a);
const extra = (id) => (D.POWERS[id].counter ? ', and any Shields left over strike your target' : ''); // the part of a power that is not a number
const pay = (p) => Object.entries(p).map(([k, n]) => (k === 'all' ? `${n} to every monster` : k === 'reroll' ? `${n} more free reroll${n > 1 ? 's' : ''}` : `${n} ${D.SYMS[k].name}`)).join(' + ');
const dieText = (d, k) => { const name = d.weapon ? `${D.metalName(d.metal)} ${D.WEAPONS[d.weapon].name}` : d.talent ? D.TALENTS[d.talent].name : D.SLOT_NAME[k]; const faces = d.weapon || d.talent ? ` [${E.facesOf(d).map((f) => `${f.n}${f.side ? (f.side === 'atk' ? 'r' : 'b') : ''}${'*'.repeat(f.count || 0)}`).join(' ')}]` : ''; return `${name} d${d.size}${faces}${d.weapon ? ` *=${D.WEAPONS[d.weapon].per} ${D.SYMS[D.WEAPONS[d.weapon].sym].name}` : ''}`; };
function foes() {
  for (const f of s.foes) {
    const tr = Object.entries(f.traits).map(([k, n]) => `${D.TRAITS[k].name}: ${D.TRAITS[k].text(n)}`).join(' '); const now = [E.isRock(f) ? 'SOLID ROCK NOW' : f.faded ? 'FADED NOW' : '', ...Object.entries(E.foeNow(f, s)).filter(([k, t]) => t && !['slam', 'call', 'bounty', 'fade', 'stone'].includes(k)).map(([, t]) => t.replace(/[.]$/, '')), f.slamIn === 1 ? 'SLAMS THIS TURN' : f.slamIn ? `slam in ${f.slamIn - 1}` : '', f.callIn ? `spawns a minion in ${f.callIn}` : '', f.bountyLeft ? `bounty for ${f.bountyLeft} more turns` : '', f.helper && !f.traits.flee ? (f.young ? 'little one: no gold, no upgrade' : 'minion') : ''].filter(Boolean).join(', ');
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
    say(`  IF YOU LOCK: health ${s.hp} -> ${p.hp}${p.wins ? ' YOU BEAT THE GAME' : p.dies ? ' YOU FALL' : ''} (hurt ${p.taken}, spare shields ${p.spare}); ${s.foes.map((f) => `#${f.uid} ${f.hp}->${p.foes[f.uid]}${p.falls.includes(f.uid) ? ' FALLS' : ''}`).join(', ')}; magic ${p.magic}; gold ${p.gold}`);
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
const WORDS = { four: () => 'FOUR stand together: beat one next turn, or they unite', unite: (e) => `THEY UNITE: together they hit ${e.n} harder than alone, and ${D.RUN.cap * D.RUN.unite} more every turn, until one falls`, breather: (e) => `a breather: the table was full, so the next one is ${e.turns} turns away`, hit: (e) => `${who(e)} takes ${e.n}`, spill: (e) => `the straight carries on: ${who(e)} takes ${e.n}`, splash: (e) => `${who(e)} splashed ${e.n}`, counter: (e) => `${who(e)} countered ${e.n}`, stopped: (e) => `${who(e)} stops ${e.n} (${e.why})`, thorns: (e) => `thorns hurt you ${e.n}`, heal: (e) => `you heal ${e.n}`, foe: (e) => `${who(e)} hits ${e.n}, blocked ${e.blocked}, hurts ${e.hurt}${e.slam ? ' SLAM' : ''}${e.burst ? ' IT BURSTS' : ''}${e.fire ? ' FIRE' : ''}`, feed: (e) => `${who(e)} is fed: it hits ${e.n} harder from now on`, bare: (e) => `three of a kind knocks the armor off ${e.uids.map((uid) => who({ uid })).join(' and ')}, for good`, drain: (e) => `${who(e)} drains ${e.n} magic`, fall: (e) => `${who(e)} FALLS, +${e.gold} gold${e.bounty ? ' with bounty' : ''}`, regrow: (e) => (e.by ? `#${e.by} mends ${who(e)} ${e.n}` : `${who(e)} regrows ${e.n}`), gone: (e) => (e.why === 'burst' ? `${who(e)} is gone: it burst, and pays nothing` : `${who(e)} flies off with its gold`), nest: () => 'HER EGGS ARE HATCHING, one every third turn until she falls: little copies of the ones you met, each shown a turn ahead', part: () => 'YOUR LAST STAND: every die strikes now. She breathes in: one turn before the fire, then every second turn', pair: (e) => `A PAIR: ${e.uids.map((uid) => who({ uid })).join(' and ')}. ${E.pairSays(...e.ids)} Beat both for one extra upgrade`, both: () => 'you beat both of the pair: one extra upgrade', hatch: (e) => `an egg hatches: ${e.id === 'goldbelly' ? 'Little Goldbelly' : `little ${D.MONSTERS[e.id].name}`}`, call: (e) => `${who(e)} spawns a minion: ${D.MONSTERS[e.id].name}`, multi: (e) => `*** ${e.count === 2 ? 'DOUBLE' : 'MULTI'} KILL, magic fills to the top ***`, clear: (e) => `TABLE CLEAR, +${e.gold} gold${e.two ? ', and TWO come' : ''}`, arrive: (e) => `${D.MONSTERS[e.id].name} ARRIVES${e.flat ? ', and crushes everyone else. You have full health and magic. "You have beaten my children. Now face their mother."' : ''}`, over: () => 'YOU FALL' };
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

}
if (require.main === module) play(); else module.exports = { E, D };
