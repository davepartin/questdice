// QuestDice Survivor: every number in the game. No DOM. The rules that read these are in engine.js.
//
// THE DICE RULE (Dave): every die is a normal die, 1 up to its size, and every new one starts as a d4. You begin with four white dice that are
// all the same, a red sword, a blue shield and the heart. Later in a run weapons can be enchanted (a symbol on some of their numbers), and
// special weapons turn up: each has numbers it NEVER rolls, at any size, always adding up to 6, and a stronger symbol to make up for it.

export const SLOTS = ['NW', 'N', 'NE', 'W', 'C', 'E', 'SW', 'S', 'SE'];
export const SLOT_NAME = { NW: 'Left weapon', N: 'Head', NE: 'Right weapon', W: 'Left hand', C: 'Heart', E: 'Right hand', SW: 'Left talent', S: 'Feet', SE: 'Right talent' };
export const ROLE = { NW: 'weapon', NE: 'weapon', N: 'body', S: 'body', W: 'hand', E: 'hand', C: 'heart', SW: 'talent', SE: 'talent' };
export const LANES = [{ key: 'L', weapon: 'NW', hand: 'W' }, { key: 'R', weapon: 'NE', hand: 'E' }];
export const SIZES = [4, 6, 8, 10];

// Which numbers are blank, by temper, at every size. Plain dice have none.
export const BLANKS = { plain: [], steady: [6], balanced: [2, 4], wild: [1, 2, 3] };
export const WEAPON_SIZE = 4; // the size of a new weapon in an empty hand
export const TEMPER_NAME = { plain: 'Plain', steady: 'Steady', balanced: 'Balanced', wild: 'Wild' };
export const TEMPER_TEXT = { plain: 'Every number counts.', steady: 'Never a 6. It nearly always does something.', balanced: 'Never a 2 or a 4. Some of each.', wild: 'Never a 1, 2 or 3. It misses, or it hits big.' };

// The symbols, in one place, in the original game's colours (css/base.css has the same seven). Everything a die or a card can pay is one of these.
export const SYMS = {
  atk: { name: 'Attack', color: '#ff4a4a', how: 'Hurts the monster you are aiming at.' },
  block: { name: 'Shields', color: '#3aa4ff', how: 'Stops damage when they hit back.' },
  pierce: { name: 'Pierce', color: '#ff8a1a', how: 'Goes straight through armor.' },
  magic: { name: 'Magic', color: '#b46cff', how: 'Pays for your powers.' },
  heal: { name: 'Heal', color: '#38e87a', how: 'Health back, before they hit you.' },
  gold: { name: 'Gold', color: '#ffd21a', how: 'Buys bigger upgrades.' },
  splash: { name: 'Splash', color: '#ff4fb8', how: 'Hurts every other monster.' },
};

// Weapons. job: what the lane does (atk or block). A Basic weapon (metal -1) is only a red or a blue die. Better metal puts its symbol on its
// top number (Bronze), its top half (Silver), or every number it has, the top one counting double (Gold). `per` is what one symbol pays.
// per 0 is a side that does both, for the number on it: the Sword's side also blocks, the Shield's side also hits. Gold is every side, once each.
export const METALS = ['Bronze', 'Silver', 'Gold'];
export const BASIC = -1;
export const metalName = (m = 0) => (m < 0 ? 'Basic' : METALS[m]);
export const WEAPONS = {
  sword: { name: 'Sword', job: 'atk', temper: 'plain', sym: 'block', per: 0, art: 'sword', line: 'A plain red die. Every number is Attack.' },
  dagger: { name: 'Dagger', job: 'atk', temper: 'steady', sym: 'pierce', per: 5, art: 'dagger', line: 'Small and sure. Slips past armor.' },
  axe: { name: 'Battle Axe', job: 'atk', temper: 'wild', sym: 'splash', per: 9, art: 'axe', line: 'Miss, or hit like a falling tree.' },
  staff: { name: 'Staff', job: 'atk', temper: 'steady', sym: 'magic', per: 4, art: 'staff', line: 'Feeds your powers.' },
  shield: { name: 'Shield', job: 'block', temper: 'plain', sym: 'atk', per: 0, art: 'shield', line: 'A plain blue die. Every number is Shields.' },
  tower: { name: 'Tower Shield', job: 'block', temper: 'wild', sym: 'heal', per: 6, art: 'tower', line: 'A wall, or nothing. You catch your breath behind it.' },
};

// Talent dice (the bottom corners): a normal die that pays its number in one symbol. Basic, Better and Best give these sizes.
export const TALENT_TEMPER = 'plain';
export const TALENT_SIZE = [4, 6, 8];
export const TALENTS = {
  magic: { name: 'Magic Die', sym: 'magic' }, gold: { name: 'Gold Die', sym: 'gold' }, heal: { name: 'Healing Die', sym: 'heal' },
  atk: { name: 'Battle Die', sym: 'atk' }, block: { name: 'Guard Die', sym: 'block' }, splash: { name: 'Storm Die', sym: 'splash' },
};

// The white dice (Dave's rule): the same die in all four places. Its symbols go round and round: 1 health, 2 pierce, 3 magic, 4 gold, 5 health,
// 6 pierce, 7 magic, 8 gold... Only the place changes what it does.
//   Head and feet pay their number in its symbol.
//   Hands add their number to the weapon above them. Their symbol waits for the heart.
export const CYCLE = ['heal', 'pierce', 'magic', 'gold'];
export const whiteSym = (n) => CYCLE[(n - 1) % CYCLE.length];
export const WHITE = ['N', 'W', 'E', 'S']; export const BODY = ['N', 'S'];
export const EMPTY_HAND = { W: 'atk', E: 'block' }; // only in runs saved before everyone started with a shield
export const strengthOf = (dice, L) => (dice[L.weapon] ? WEAPONS[dice[L.weapon].weapon].job : EMPTY_HAND[L.hand]); // what a hand adds to
const ADDS = 'A hand adds its number to the weapon above it.'; const PAYS = 'Pays its number in its symbol, and helps line up three the same.';
export const BODY_HOW = { N: PAYS, W: ADDS, E: ADDS, S: PAYS };
// The heart pays nothing itself. Its 1, 2, 3 and 4 are the same symbols as the white dice, and it adds its number to every one that matches,
// in all four places. Its 5 is blue: it adds to every blue die, and to a red die showing a blue side. Its 6 is red: every red die. Two swords
// make a 6 worth twice as much, and leave a 5 with nothing to do until something is blue again. By heart level, `plus` more each time.
export const HEART = [null, { plus: 0 }, { plus: 2 }, { plus: 4 }];
export const HEART_SYM = [null, 'heal', 'pierce', 'magic', 'gold', 'block', 'atk'];

export const TRIPLE = 10; // three the same: across = Attack, down = Shields
export const STRAIGHT = { 5: 8, 6: 15, 7: 25, 8: 40, 9: 60 }; // that many numbers in a row, anywhere: Attack

// spring: magic that comes back every turn, whatever you roll
export const HERO = { hp: 50, magic: 5, maxMagic: 10, spring: 3, gold: 0, weapons: { NW: 'sword', NE: 'shield' }, power: 'cleave' };
export const ROLLS = { free: 2, paid: 3, most: 3 }; // rerolls after the first throw, at most three dice each time (Dave: you have to be smart about which); a paid one costs 1 magic a die

// Powers cost magic, once each a turn, after you roll. Three sizes: Basic, Better, Best. how: what it does for you, in one plain sentence.
export const POWER_MAX = 4;
// Two powers every hero always has, as in the original game: they take no card and never change. Healing is as often as you can pay; the heart turns once a turn.
export const BASICS = {
  mend: { name: 'Heal', how: 'Turn magic into health, right now. Use it as often as you can pay.', cost: 2, heal: 3 },
  heart: { name: 'Turn the Heart', how: 'Move your heart die up one or down one. Its color changes with its number.', cost: 2 },
};
export const POWERS = {
  cleave: { name: 'Cleave', how: 'A wide swing. It hits your target, and the splash hurts every other monster.', cost: [3, 2, 2], pay: [{ atk: 5, splash: 3 }, { atk: 8, splash: 5 }, { atk: 12, splash: 8 }], art: 'knight-cleave' },
  press: { name: 'Press the Attack', how: 'One more blow on your target. Cheap, so you can use it often.', cost: [1, 1, 1], pay: [{ atk: 4 }, { atk: 6 }, { atk: 9 }], art: 'ranger-quickdraw' },
  shieldup: { name: 'Shield Up', how: 'Stops that much damage when the monsters hit back.', cost: [2, 2, 1], pay: [{ block: 6 }, { block: 9 }, { block: 13 }], art: 'dwarf-brace' },
  counter: { name: 'Counterstrike', how: 'Blocks damage, and any Shields left over strike your target.', cost: [2, 2, 1], pay: [{ block: 4 }, { block: 7 }, { block: 10 }], counter: true, art: 'knight-riposte' },
  pinpoint: { name: 'Find the Gap', how: 'Adds to your blow, and goes straight through armor.', cost: [2, 2, 1], pay: [{ pierce: 6 }, { pierce: 9 }, { pierce: 12 }], art: 'ranger-aimed' },
  secondwind: { name: 'Second Wind', how: 'You heal before the monsters hit back.', cost: [3, 2, 2], pay: [{ heal: 9 }, { heal: 14 }, { heal: 20 }], art: 'wizard-light' },
  dressing: { name: 'Field Dressing', how: 'Heals you and blocks damage, both at once.', cost: [2, 2, 1], pay: [{ heal: 4, block: 4 }, { heal: 6, block: 6 }, { heal: 8, block: 8 }], art: 'bard-mending' },
  judgment: { name: 'Judgment', how: 'Hits every monster on the table. Armor cannot stop it.', cost: [6, 5, 4], pay: [{ all: 10 }, { all: 15 }, { all: 22 }], art: 'wizard-meteor' },
  rally: { name: 'Rally Cry', how: 'Another chance to reroll this turn, up to three dice each time.', cost: [2, 2, 1], pay: [{ reroll: 1 }, { reroll: 2 }, { reroll: 2 }], art: 'knight-rally' },
  showboat: { name: 'Showboat', how: 'Gold now, to buy a bigger size on your next card.', cost: [2, 2, 2], pay: [{ gold: 12 }, { gold: 18 }, { gold: 24 }], art: 'bard-goldhymn' },
};

// The Hero deck. steps: what Basic, Better and Best give. A card with one step is one size, always free. max: how many times it can be taken.
export const BOONS = {
  health: { name: 'Max Health', how: 'How much harm you can take before you fall.', steps: [10, 16, 24], text: (n) => `+${n} max health, and heal ${n}`, max: 5 },
  rest: { name: 'Rest', how: 'Health back, right now.', steps: [20, 34, 999], text: (n) => (n >= 999 ? 'Heal to full' : `Heal ${n}`), hurtOnly: true },
  well: { name: 'Deep Well', how: 'Powers cost magic. Now you can save up more of it.', steps: [3, 5, 8], text: (n) => `+${n} max magic, and gain ${n}` },
  spring: { name: 'Magic Spring', how: 'Magic pays for your powers. This comes whatever you roll.', steps: [1, 2, 3], text: (n) => `+${n} magic every turn`, max: 2 },
  edge: { name: 'Keen Edge', how: 'Added to your blow, whatever you roll.', steps: [2, 4, 6], text: (n) => `+${n} attack every turn`, max: 3 },
  skin: { name: 'Thick Skin', how: 'Damage stopped every turn, whatever you roll.', steps: [2, 4, 6], text: (n) => `+${n} shields every turn`, max: 3 },
  purse: { name: 'Fortune', how: 'Gold buys the Better and Best sizes.', steps: [8, 13, 18], text: (n) => `+${n} gold for each monster`, max: 2 },
  heart: { name: 'Lion Heart', how: 'The heart adds its number to every die that matches it. Now it adds 2 more.', steps: [1], text: () => '+2 to all your heart adds', max: 2 },
  quick: { name: 'Quick Hands', how: 'One more chance to fix a bad throw, up to three dice.', steps: [1], text: () => 'One more free reroll every turn', max: 1 },
};

export const DECKS = { dice: { name: 'Dice', text: 'A bigger die, a new die, or a better weapon' }, power: { name: 'Power', text: 'A new power, or a stronger one' }, hero: { name: 'Hero', text: 'Health, magic, and what you are made of' } };
export const STEP_NAME = ['Basic', 'Better', 'Best'];
export const PRICE = [0, 30, 70];
export const OFFER = 3; // cards dealt from the deck you choose

// The run. A round is a new monster; a turn is one throw of your dice.
export const RUN = {
  opening: 1,        // monsters on the table at the start
  clock: 2,          // a new monster every this many turns, ready or not
  cap: 4,            // the most the table holds; when it is full, everyone gets angry instead
  angry: 2,
  clearGold: 8,      // clear the table: this much gold, and the next monster comes at once
  levelAt: [1, 7, 13, 19], // the round each monster deck opens
  meaner: { from: 6, every: 4, late: 22 }, // new monsters hit 1 harder for each `every` rounds past `from`, and 1 more every round past `late`: meaner, not thicker
  specialAt: 7,      // special weapons turn up from this round on
  picks: [1, 1, 2, 3], // upgrades for beating a monster of each level
};
export const SCORE = { round: 50, kill: [20, 40, 80, 200], clear: 25, triple: 10, straight: 15 };

// Traits: one sentence each, and each one a reason to hit (or leave) that monster.
export const TRAITS = {
  thief: { name: 'Thief', text: (n) => `When it hurts you, it steals ${n} gold. Beat it to get it back.` },
  howl: { name: 'Howl', text: (n) => `Every other monster hits ${n} harder.` },
  pierce: { name: 'Piercing', text: () => 'Your shields do not stop it.' },
  armour: { name: 'Armor', text: (n) => `Stops ${n} of your attack. Pierce gets through.` },
  rage: { name: 'Rage', text: (n) => `Hits ${n} harder every turn it lives.` },
  drain: { name: 'Drain', text: (n) => `When it hurts you, you lose ${n} magic.` },
  web: { name: 'Web', text: () => 'One of your dice cannot be rerolled each turn.' },
  regrow: { name: 'Regrow', text: (n) => `Heals ${n} at the end of every turn.` },
  fade: { name: 'Fade', text: () => 'Every other turn, only pierce can hurt it.' },
  slam: { name: 'Slam', text: () => 'Every third turn it hits double.' },
  call: { name: 'Call', text: () => 'Every third turn it calls a helper. Helpers pay nothing.' },
  bounty: { name: 'Bounty', text: (n) => `Beat it within 2 turns for ${n} extra gold.` },
  thorns: { name: 'Thorns', text: (n) => `Hurts you ${n} whenever you attack it.` },
  taunt: { name: 'Guard', text: () => 'You must attack it first. Splash still gets past.' },
};

// Monsters: hp, the die they roll (a normal die, thrown where you can see it) plus `hit`, gold, and their traits.
const m = (id, name, lv, hp, die, hit, gold, traits, helper) => ({ id, name, lv, hp, die, hit, gold, traits, helper });
export const MONSTERS = Object.fromEntries([
  m('goblin', 'Goblin Skulker', 1, 60, 4, 1, 7, { thief: 6 }),
  m('wolf', 'Dire Wolf', 1, 60, 4, 0, 7, { howl: 2 }),
  m('cultist', 'Ember Mage', 1, 51, 4, 0, 8, { pierce: 1 }),
  m('shieldbearer', 'Shieldbearer', 1, 70, 4, 1, 8, { taunt: 1 }),
  m('hedgeboar', 'Razorback', 1, 62, 4, 0, 7, { rage: 1 }),
  m('magpies', 'Magpie Gang', 1, 60, 6, 0, 5, { bounty: 15 }),
  m('wisp', 'Will-o’-the-Wisp', 1, 46, 6, 0, 8, { fade: 1 }),
  m('puffball', 'Puffball', 1, 56, 4, 0, 7, { regrow: 4 }),

  m('skeleton', 'Bone Soldier', 2, 76, 6, 1, 10, { armour: 4 }),
  m('spider', 'Crypt Spider', 2, 97, 6, 1, 10, { web: 1 }),
  m('wraith', 'Wraith', 2, 89, 6, 2, 11, { drain: 3 }),
  m('gloomstalker', 'Gloom Stalker', 2, 95, 6, 1, 11, { slam: 1 }),
  m('chainbinder', 'Gold-Chain Jailer', 2, 100, 6, 3, 10, { thief: 10 }),
  m('dirgesinger', 'Dirge Singer', 2, 89, 6, 1, 11, { howl: 4 }),
  m('cinderling', 'Cinderling', 2, 89, 6, 1, 11, { thorns: 2 }),
  m('nightblade', 'The Nightblade', 2, 86, 6, 0, 12, { pierce: 1 }),
  m('foxrogue', 'Sir Reginald Brush', 2, 96, 8, 0, 7, { bounty: 25 }),
  m('hivedrone', 'Glass-Hive Stinger', 2, 79, 6, 1, 11, { rage: 1 }),

  m('ogre', 'Hill Ogre', 3, 141, 10, 1, 18, { slam: 1 }),
  m('treant', 'The Wrath-Oak', 3, 137, 8, 2, 18, { regrow: 8 }),
  m('ironwarden', 'Ironclad Warden', 3, 119, 8, 2, 18, { armour: 8 }),
  m('direbear', 'Gravelhide, the Dire Bear', 3, 128, 8, 2, 18, { rage: 2 }),
  m('yeti', 'Big Muriel', 3, 158, 8, 3, 18, { taunt: 1 }),
  m('bonewarden', 'Bone Warden', 3, 133, 8, 2, 20, { call: 1 }, 'skeleton'),
  m('stormtyrant', 'Vexmor, the Storm-Tyrant', 3, 128, 8, 0, 20, { pierce: 1 }),
  m('lampsnuffer', 'The Lamp-Snuffer', 3, 146, 8, 4, 18, { drain: 5 }),

  m('goblinking', 'The Goblin King', 4, 267, 10, 6, 36, { call: 1, thief: 20 }, 'goblin'),
  m('magpieking', 'The Magpie King', 4, 267, 10, 6, 36, { howl: 6, thief: 20 }),
  m('fallenchampion', 'The Fallen Champion', 4, 234, 10, 1, 36, { armour: 8, slam: 1 }),
  m('silkwood', 'The Grave-Silk Matriarch', 4, 267, 10, 3, 36, { web: 1, regrow: 12 }),
  m('hivequeen', 'The Glass-Hive Queen', 4, 238, 10, 1, 36, { call: 1, rage: 2 }, 'hivedrone'),
  m('vharaxis', 'Vharaxis, the Ember Queen', 4, 258, 10, 1, 40, { pierce: 1, thorns: 3 }),
  m('tuskwarlord', 'Gorvash, Warlord of the Ash-Tusks', 4, 258, 10, 2, 36, { howl: 4, rage: 2 }),
  m('lich', 'The Hollow Lich', 4, 276, 10, 6, 36, { drain: 6, fade: 1 }),
].map((x) => [x.id, x]));
