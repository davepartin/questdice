// QuestDice Survivor: every number in the game. No DOM. The rules that read these are in engine.js.
//
// THE DICE RULE (Dave): every die is a normal die, 1 up to its size. A weapon is different only in which numbers it NEVER has, at any
// size, and in the symbol it carries. The missing numbers always add up to 6 (6, or 2+4, or 1+2+3), so at any size every weapon is worth
// exactly the same points and none is simply better: steady ones miss once, wild ones miss often and hit big. Because the missing
// numbers never change, a bigger die keeps every number it had and adds bigger ones. (Weapons and talent dice start at d6.)

export const SLOTS = ['NW', 'N', 'NE', 'W', 'C', 'E', 'SW', 'S', 'SE'];
export const SLOT_NAME = { NW: 'Left weapon', N: 'Head', NE: 'Right weapon', W: 'Left hand', C: 'Heart', E: 'Right hand', SW: 'Left talent', S: 'Feet', SE: 'Right talent' };
export const ROLE = { NW: 'weapon', NE: 'weapon', N: 'body', S: 'body', W: 'hand', E: 'hand', C: 'heart', SW: 'talent', SE: 'talent' };
export const LANES = [{ key: 'L', weapon: 'NW', hand: 'W' }, { key: 'R', weapon: 'NE', hand: 'E' }];
export const SIZES = [4, 6, 8, 10];

// Which numbers are blank, by temper, at every size.
export const BLANKS = { steady: [6], balanced: [2, 4], wild: [1, 2, 3] };
export const WEAPON_SIZE = 6; // the size of a new weapon in an empty hand
export const TEMPER_NAME = { steady: 'Steady', balanced: 'Balanced', wild: 'Wild' };
export const TEMPER_TEXT = { steady: 'Never a 6. It nearly always does something.', balanced: 'Never a 2 or a 4. Some of each.', wild: 'Never a 1, 2 or 3. It misses, or it hits big.' };

// The symbols, in one place. Everything a die or a card can pay is one of these.
export const SYMS = {
  atk: { name: 'Attack', color: '#ff5d5d' }, block: { name: 'Shields', color: '#5da9ff' }, pierce: { name: 'Pierce', color: '#ff9f45' },
  magic: { name: 'Magic', color: '#b98cff' }, heal: { name: 'Heal', color: '#5fe08f' }, gold: { name: 'Gold', color: '#ffd45e' }, splash: { name: 'Splash', color: '#ff86c8' },
};

// Weapons. job: what the lane does (atk or block). A weapon's symbol sits on its top number (Bronze), its top half (Silver), or every
// number it has, with the top one counting double (Gold). `per` is what one symbol pays.
export const METALS = ['Bronze', 'Silver', 'Gold'];
export const WEAPONS = {
  sword: { name: 'Sword', job: 'atk', temper: 'balanced', sym: 'gold', per: 3, art: 'sword', line: 'A bit of everything, and it pays.' },
  dagger: { name: 'Dagger', job: 'atk', temper: 'steady', sym: 'pierce', per: 2, art: 'dagger', line: 'Small and sure. Slips past armour.' },
  axe: { name: 'Battle Axe', job: 'atk', temper: 'wild', sym: 'splash', per: 3, art: 'axe', line: 'Miss, or hit like a falling tree.' },
  staff: { name: 'Staff', job: 'atk', temper: 'steady', sym: 'magic', per: 2, art: 'staff', line: 'Feeds your powers.' },
  shield: { name: 'Round Shield', job: 'block', temper: 'steady', sym: 'heal', per: 2, art: 'shield', line: 'Holds the line and patches you up.' },
  tower: { name: 'Tower Shield', job: 'block', temper: 'wild', sym: 'atk', per: 3, art: 'tower', line: 'A wall, or nothing. Bashes back.' },
};

// Talent dice (the bottom corners): a normal die that pays its number in one symbol. Balanced blanks. Basic, Better and Best give these sizes.
export const TALENT_TEMPER = 'balanced';
export const TALENT_SIZE = [6, 8, 10];
export const TALENTS = {
  magic: { name: 'Magic Die', sym: 'magic' }, gold: { name: 'Gold Die', sym: 'gold' }, heal: { name: 'Healing Die', sym: 'heal' },
  atk: { name: 'Battle Die', sym: 'atk' }, block: { name: 'Guard Die', sym: 'block' }, splash: { name: 'Storm Die', sym: 'splash' },
};

// What a number pays on the head, hands and feet. The heart backs the same four symbols, then 5 is Shields and 6 is Attack.
export const FACE_PAY = [null, { heal: 2 }, { pierce: 2 }, { magic: 2 }, { gold: 3 }, { heal: 3 }, { pierce: 3 }, { magic: 3 }, { gold: 5 }, { heal: 3, pierce: 3 }, { magic: 3, gold: 5 }];
export const HEART = [null, { amp: 2, big: 4 }, { amp: 3, big: 6 }, { amp: 4, big: 8 }]; // by heart level: each matching die, and the 5 / 6
export const HEART_SYM = [null, 'heal', 'pierce', 'magic', 'gold', 'block', 'atk'];

export const TRIPLE = 10; // three the same: across = Attack, down = Shields
export const STRAIGHT = { 5: 8, 6: 15, 7: 25, 8: 40, 9: 60 }; // that many numbers in a row, anywhere: Attack

export const HERO = { hp: 40, magic: 3, maxMagic: 10, gold: 0, weapon: 'sword', power: 'cleave' };
export const ROLLS = { free: 2, paid: 3 }; // rerolls after the first throw, any dice you like; a paid one costs 1 magic a die

// Powers cost magic, once each a turn, after you roll. Three sizes: Basic, Better, Best.
export const POWER_MAX = 4;
export const POWERS = {
  cleave: { name: 'Cleave', cost: [3, 3, 3], pay: [{ atk: 5, splash: 3 }, { atk: 8, splash: 5 }, { atk: 12, splash: 8 }], art: 'knight-cleave' },
  press: { name: 'Press the Attack', cost: [1, 1, 1], pay: [{ atk: 3 }, { atk: 5 }, { atk: 8 }], art: 'ranger-quickdraw' },
  shieldup: { name: 'Shield Up', cost: [2, 2, 2], pay: [{ block: 6 }, { block: 9 }, { block: 13 }], art: 'dwarf-brace' },
  counter: { name: 'Counterstrike', cost: [2, 2, 2], pay: [{ block: 4 }, { block: 7 }, { block: 10 }], counter: true, art: 'knight-riposte' },
  pinpoint: { name: 'Find the Gap', cost: [2, 2, 2], pay: [{ pierce: 5 }, { pierce: 8 }, { pierce: 12 }], art: 'ranger-aimed' },
  secondwind: { name: 'Second Wind', cost: [3, 3, 3], pay: [{ heal: 7 }, { heal: 11 }, { heal: 16 }], art: 'wizard-light' },
  dressing: { name: 'Field Dressing', cost: [2, 2, 2], pay: [{ heal: 3, block: 3 }, { heal: 5, block: 5 }, { heal: 7, block: 7 }], art: 'bard-mending' },
  judgment: { name: 'Judgment', cost: [6, 6, 6], pay: [{ all: 10 }, { all: 15 }, { all: 22 }], art: 'wizard-meteor' },
  rally: { name: 'Rally Cry', cost: [3, 2, 1], pay: [{ reroll: 1 }, { reroll: 1 }, { reroll: 1 }], art: 'knight-rally' },
  showboat: { name: 'Showboat', cost: [2, 2, 2], pay: [{ gold: 8 }, { gold: 13 }, { gold: 20 }], art: 'bard-goldhymn' },
};

// The Hero deck. steps: what Basic, Better and Best give. A card with one step is one size, always free. max: how many times it can be taken.
export const BOONS = {
  health: { name: 'Max Health', steps: [8, 14, 22], text: (n) => `+${n} max health, and heal ${n}` },
  rest: { name: 'Rest', steps: [14, 24, 999], text: (n) => (n >= 999 ? 'Heal to full' : `Heal ${n}`), hurtOnly: true },
  well: { name: 'Deep Well', steps: [2, 4, 6], text: (n) => `+${n} max magic, and gain ${n}` },
  spring: { name: 'Magic Spring', steps: [1, 2, 3], text: (n) => `+${n} magic every turn`, max: 2 },
  edge: { name: 'Keen Edge', steps: [1, 2, 3], text: (n) => `+${n} attack every turn`, max: 4 },
  skin: { name: 'Thick Skin', steps: [1, 2, 3], text: (n) => `+${n} shields every turn`, max: 4 },
  purse: { name: 'Fortune', steps: [4, 7, 11], text: (n) => `+${n} gold for every monster you beat`, max: 2 },
  heart: { name: 'Lion Heart', steps: [1], text: () => 'Your heart die pays more', max: 2 },
  quick: { name: 'Quick Hands', steps: [1], text: () => 'One more free reroll every turn', max: 1 },
};

export const DECKS = { dice: { name: 'Dice', text: 'A new die, a bigger die, or a weapon' }, power: { name: 'Power', text: 'A new power, or a stronger one' }, hero: { name: 'Hero', text: 'Health, magic, and what you are made of' } };
export const STEP_NAME = ['Basic', 'Better', 'Best'];
export const PRICE = [0, 30, 70];
export const OFFER = 3; // cards dealt from the deck you choose

// The run. A round is a new monster; a turn is one throw of your dice.
export const RUN = {
  opening: 1,        // monsters on the table at the start
  clock: 2,          // a new monster every this many turns, ready or not
  cap: 4,            // the most the table holds; when it is full, everyone gets angry instead
  angry: 2,
  clearGold: 10,     // clear the table: this much gold, and the next monster comes at once
  levelAt: [1, 6, 13, 21], // the round each monster deck opens
  meaner: { from: 4, every: 4, late: 24 }, // new monsters hit 1 harder for each `every` rounds past `from`, and 1 more every round past `late`: meaner, not thicker
  picks: [1, 1, 2, 3], // upgrades for beating a monster of each level
};
export const SCORE = { round: 50, kill: [20, 40, 80, 200], clear: 25, triple: 10, straight: 15 };

// Traits: one sentence each, and each one a reason to hit (or leave) that monster.
export const TRAITS = {
  thief: { name: 'Thief', text: (n) => `When it hurts you, it steals ${n} gold. Beat it to get it back.` },
  howl: { name: 'Howl', text: (n) => `Every other monster hits ${n} harder.` },
  pierce: { name: 'Piercing', text: () => 'Your shields do not stop it.' },
  armour: { name: 'Armour', text: (n) => `Stops ${n} of your attack. Pierce gets through.` },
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
  m('goblin', 'Goblin Skulker', 1, 38, 4, 0, 8, { thief: 5 }),
  m('wolf', 'Dire Wolf', 1, 38, 4, 0, 8, { howl: 2 }),
  m('cultist', 'Ember Mage', 1, 34, 4, 0, 9, { pierce: 1 }),
  m('shieldbearer', 'Shieldbearer', 1, 46, 4, 0, 9, { taunt: 1 }),
  m('hedgeboar', 'Razorback', 1, 42, 4, 0, 8, { rage: 1 }),
  m('magpies', 'Magpie Gang', 1, 38, 6, 0, 6, { bounty: 15 }),
  m('wisp', 'Will-o’-the-Wisp', 1, 30, 6, 0, 9, { fade: 1 }),
  m('puffball', 'Puffball', 1, 38, 4, 0, 8, { regrow: 4 }),

  m('skeleton', 'Bone Soldier', 2, 59, 6, 1, 12, { armour: 4 }),
  m('spider', 'Crypt Spider', 2, 63, 6, 1, 12, { web: 1 }),
  m('wraith', 'Wraith', 2, 56, 6, 1, 13, { drain: 3 }),
  m('gloomstalker', 'Gloom Stalker', 2, 63, 6, 1, 13, { slam: 1 }),
  m('chainbinder', 'Gold-Chain Jailer', 2, 67, 6, 1, 12, { thief: 10 }),
  m('dirgesinger', 'Dirge Singer', 2, 59, 6, 0, 13, { howl: 3 }),
  m('cinderling', 'Cinderling', 2, 63, 6, 1, 13, { thorns: 3 }),
  m('nightblade', 'The Nightblade', 2, 56, 6, 0, 14, { pierce: 1 }),
  m('foxrogue', 'Sir Reginald Brush', 2, 63, 8, 0, 8, { bounty: 25 }),
  m('hivedrone', 'Glass-Hive Stinger', 2, 59, 6, 0, 13, { rage: 2 }),

  m('ogre', 'Hill Ogre', 3, 110, 10, 1, 22, { slam: 1 }),
  m('treant', 'The Wrath-Oak', 3, 105, 8, 2, 22, { regrow: 8 }),
  m('ironwarden', 'Ironclad Warden', 3, 95, 8, 2, 22, { armour: 9 }),
  m('direbear', 'Gravelhide, the Dire Bear', 3, 110, 8, 1, 22, { rage: 3 }),
  m('yeti', 'Big Muriel', 3, 120, 8, 2, 22, { taunt: 1 }),
  m('bonewarden', 'Bone Warden', 3, 100, 8, 1, 24, { call: 1 }, 'skeleton'),
  m('stormtyrant', 'Vexmor, the Storm-Tyrant', 3, 100, 8, 0, 24, { pierce: 1 }),
  m('lampsnuffer', 'The Lamp-Snuffer', 3, 110, 8, 2, 22, { drain: 5 }),

  m('goblinking', 'The Goblin King', 4, 190, 10, 3, 45, { call: 1, thief: 15 }, 'goblin'),
  m('magpieking', 'The Magpie King', 4, 180, 10, 2, 45, { howl: 4, thief: 20 }),
  m('fallenchampion', 'The Fallen Champion', 4, 190, 10, 3, 45, { armour: 10, slam: 1 }),
  m('silkwood', 'The Grave-Silk Matriarch', 4, 200, 10, 3, 45, { web: 1, regrow: 12 }),
  m('hivequeen', 'The Glass-Hive Queen', 4, 190, 10, 2, 45, { call: 1, rage: 2 }, 'hivedrone'),
  m('vharaxis', 'Vharaxis, the Ember Queen', 4, 210, 10, 2, 50, { pierce: 1, thorns: 5 }),
  m('tuskwarlord', 'Gorvash, Warlord of the Ash-Tusks', 4, 190, 10, 2, 45, { howl: 4, rage: 2 }),
  m('lich', 'The Hollow Lich', 4, 200, 10, 3, 45, { drain: 6, fade: 1 }),
].map((x) => [x.id, x]));
