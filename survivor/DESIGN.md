# QuestDice Survivor

One Knight against everything that comes. Start small, watch your dice grow, hold out to round 25 and beat the Ember Queen. Your score is the gold you bring home. (The bigger co-op game is now called **QuestDice RPG**; it lives in the folder above and this game never changes it.)

## A turn

1. The monsters show exactly what they will hit for.
2. Roll all your dice. Then reroll up to **three dice at a time**: two free rerolls, then up to three more that cost 1 magic a die. You can never just throw everything again, so which three is the choice.
3. Use powers (they cost magic), pick a target, and lock in. The screen always tells you what will happen before you do.
4. You strike first. Every monster still standing strikes back.

A new monster comes every two turns, ready or not. **Clear the table and the next one comes at once**, with 8 gold; from round 8 on, two come, so doing well is never followed by a quiet stretch. **Damage left over when your target falls is lost, on purpose.** Dave: "you have to choose which monster to attack, and it's not one giant hit point pile." **Only a straight carries it on** (Dave, later): all that is left over hits the one monster the game would aim at next, armor still counts, and there it stops. If that one falls too it is a double kill. You see it on the second monster's bar before you lock in. **When your target falls, the game aims at the real monster with the least health, never at a minion while a real one stands** (in Dave's round 28 run it kept aiming him at minions, nine turns in all, and they give no gold and no upgrade, or beating them over and over would pay for ever). A monster that spawns wears the word ("Spawn in 2", then "Spawn!"), what it brings wears "Minion", and a minion that falls says "No upgrade". Spending a big blow on the last five health to get one off the table is a real choice; letting every blow carry on took that choice away (built, played, and taken out). **Beat two or more in one turn and it is a double kill: your magic fills to the top** (Dave: "yes I need some magic, but maybe I will kill them"). It shows on the magic bar before you lock in, and asks nothing new of you. The table holds four; if a fifth is due it waits outside. **Four together unite** (`unitedOn`, `RUN.unite`): one turn of warning, then they hit 4 harder in all, then 8, then 12, until one falls, and then it is over that very turn. It is there so nobody sits at a full table blocking, healing and rolling gold, and it is a question of its own: break them up now, or not? (Dave: "the monsters unite to attack for 4". It took the place of a full table getting angry from round 13 on.) Not in the Queen's battle. Act two's monsters hit 3 softer and act three's 2 (`RUN.mild`) for the same reason, and act three starts as a hill and not a step (`RUN.ease`: 3, 3, 2 and 1 softer in rounds 13 to 16; before that a new monster went from about 4 a hit to almost 9 in one round). **When a run ends in a fall, one line says what to try next time**, out of that very run (`tipFor` in engine.js): only dice cards taken, gold or magic or rerolls left over, a full table, or how to beat the one that got you. It asks nothing of the player and nothing is saved or sent for it. **Beat one at a full table and you get a breather:** the next is two whole turns away (`RUN.breather`, until round 19, so the last act stays as hard as it was). Without it the empty place was often filled before you had gained any ground, and nobody, however good, climbed back from four monsters.

## Beating the game

Dave: "maybe the game should max out at a level and then you beat the game and get a score based on total gold made in all the fighting. But you have to use gold clearly in the game to just try and win."

**Round 25 is the last** (`RUN.finish`). It was 30; Dave and a friend, both good players, kept falling around 21: "We need to tune the game where we can get there." The Ember Queen, seen nowhere before then, drops out of the sky onto every monster still standing. Dave: "when the queen comes in she squishes the other monsters and then you are just fighting the boss." Squished monsters pay nothing, so there is a reason to finish them first, and clearing the table in round 23 brings one monster, not two, so none comes only to be landed on.

**It is a new battle, and you meet her with full health and magic.** Dave: "you have to use what ever hero that you have made." So what counts is the hero, not how battered they arrived. About eight turns in all:

1. **Her claws.** Shields stop them. She hits 2 harder every turn, so nobody waits her out for gold.
2. **Her eggs, from the moment she lands until she falls** (`RUN.brood.every`). Every third turn one hatches a small copy of a monster this run has met (`eggOf`), shown a turn ahead in the "next" box. The second is always **Little Goldbelly**: 40 gold if you catch it in two turns, and then it flies off. More gold, or stay on her? Always hitting the smallest one is a trap here, because she never stops laying. Clear them with splash (two at once still fills your magic), or race her. They used to hatch only in the middle third, every other turn, and the first people to beat her met one or two in the whole battle: the best part of her story hardly showed.
3. **Your last stand**, in her last third. She breathes fire every second turn (75 more damage; you get one turn to get ready), and **every die on your grid strikes for its number**, whatever it shows. All the dice you built, at once. It is not told anywhere before it happens.

**When she falls you have won, at once**, and the line above the buttons says so before you lock in.

**The story.** Dave: "all these things you have been fighting have come from this queen." She took the town's gold. She cannot make anything of her own: she puts one of her embers in a good creature and twists it. When she falls every ember goes out and **they are all set free**. Then you go home, and the end of a won run is a long table in the town square with the gold on it, townspeople, and the very monsters you fought that run sitting next to you (`feast` in `js/home.js`; what each one does there is `AT_THE_TABLE` in `js/data.js`). Under it, your story to brag with, out of what really happened: who gave you the most trouble, how close you came to falling, and the last blow.

**The score is the gold you bring home** (`s.gold`; `s.score` is the same number). Dave: "You need to spend some gold to win but you keep some gold too. So you are spending your score to beat the game." So every 2x and 3x upgrade asks whether you need it that badly. It took the place of "all the gold you ever make", which spending never lowered.

**The Queen's battle is a fight for that gold.** When she lands the purse is sealed (`s.sealed`): the dice, her little ones and she herself pay nothing from then on, because gold cannot be spent there and a long battle would be the best way to score. Once the last cards won on the way are taken, she says it herself (`dare` in `js/battle.js`): "You took my children's gold. Now fight me for it!", with the number, and it waits for a tap. Beat her and you bring it home. Fall, to her or to anyone before her, and it is gone; such a run is remembered by its round. Little Goldbelly no longer hatches, because its 40 gold would be worth nothing. Showboat's gold counts now, so it pays half of what it did. A run from before this (no `home` in its record) is listed by itself, under "Older runs".

In the records, whoever beat the game stands above whoever did not, then the most gold; everyone else by round, then gold.

Dave on two friends who have both beaten it: "a clean I won and you won, but I won better." A win always beats a loss, however much gold the loser made, and between two wins the gold decides.

**Two that belong together** (`RUN.pairs`). Once in act three and once in act four, two monsters come one right after the other at the normal clock, and each makes the other a different problem: one gets hungrier and one gets angrier; one heals and one makes it hit harder. Dave: "contrast pairs." The title says what the contrast is when they meet, the first is the one you could leave, and the second is the one that changes your mind. Beat both, if they met, for one more upgrade. None in acts one and two: that is where people were falling already. Every pair here was played on both ways, the one first and then the other first, and it matters which (docs/PLAYTEST.md). Keep a pair out if the better choice goes against the hint on its own card: late in a run Peepers and the Crypt Spider did that.

**The road climbs all the way.** Monsters that come in rounds 15 to 21 hit 1 harder (`RUN.firm`). Before that, acts three and four began with a flat stretch and then a wall at 22.

**The decks are shuffled** (Dave: "like a shuffled deck, and then you draw off the top, and it goes through all the options"). The three cards you are shown go to the bottom, and none comes again until the rest of that deck has had its turn (`s.seen`). Before, every deal was drawn from everything, and 7 of 28 long runs never saw a Lion Heart. **Dice** is weapons, talents and bigger ones of either: about 9 cards early and 15 later. **Power** is 11. **Hero** is 13: health, magic, and the four white dice, which are the hero's own head, hands and feet.

**Hope in the deck you pick.** With both hands full, one of the three Dice cards is always for a weapon you hold. While a place for a talent is empty, one is always a talent. While you have only the health you began with, from act two on, one of the three Hero cards always raises it, and once an act the line under the decks says so. They are cards to choose, never a choice made for you.

**Four acts of six rounds.** Rounds 1, 7, 13 and 19 open a harder monster deck, and each is called an act, in the place it already had: Wolfwood Edge, The Burnt Orchard, The Drowned Crypt, Oathbreak Keep. Round 25 is the finale. **An act is only a name.** Dave liked the way the monsters build ("I liked the monster intensity that you built so far, I just had an idea how to organize them"), so it changes no rule, and no reward comes with it: extra cards would soften the climb. A title shows as each act opens, the act is by the round number, and records say how far you got.

**The climb in the last act is gentler.** One boss stands at a time until the Queen (`RUN.kings`; a second used to come from round 25, and Dave met them both at once); while the table has its share, the next monster is a level 3 one. Dave: "4 characters of 200 plus health made it like 4 bosses came in at once."

A run saved before any of this carries on: it gets the same last round, and its score becomes the gold it has.

## The dice rule

**The nine places are the dice grid** (Dave's name for it; use it everywhere). **Every die is a normal die, 1 up to its size, and everyone starts with almost nothing.** Four white dice (d4) for your head, hands and feet, and the heart (d6) in the center. No weapon, no talent, and one plain power, Power Strike. Bare hands punch: a hand with no weapon above it is Attack.

**A weapon's sides are red (Attack) or blue (Shields).** A weapon for attack always has more red, a shield always has more blue. Every weapon of the same size is worth exactly the same points; only the mix differs, and a growing weapon keeps every side it had.

| Weapon | Other colour on | d4 | d6 | d8 | d10 | Bonus icon |
|---|---|---|---|---|---|---|
| Sword | 5, 8 | 4 red | 5 red, 1 blue | 6 red, 2 blue | 8 red, 2 blue | Shields |
| Dagger | 2, 5, 8 | 3 red, 1 blue | 4 red, 2 blue | 5 red, 3 blue | 7 red, 3 blue | Pierce |
| Staff | 3, 6, 9 | 3 red, 1 blue | 4 red, 2 blue | 6 red, 2 blue | 7 red, 3 blue | Magic |
| Battle Axe | none | all red | all red | all red | all red | Splash |
| Shield | 6, 8 | 4 blue | 5 blue, 1 red | 6 blue, 2 red | 8 blue, 2 red | Heal |
| Tower Shield | none | all blue | all blue | all blue | all blue | Attack |

**No weapon pays gold.** The Sword used to, and it was the one way to get rich without giving anything up. Now gold has one home, the Gold Die, and taking it means a Healing Die or a Storm Die you do not have (Dave: "choosing the gold die is exactly the kind of choice"). The Tower Shield's Attack is small (3) because it was in every one of the strongest builds.

**The game builds as you play it.**

1. **Round 1** is a Training Dummy. It has no clock, so you can take all the time you like, and it never comes back (`RUN.first`).
2. **Your first card** is always a weapon: a Sword (d4) or a Shield (d6), on the left or on the right. A shield starts a size bigger because blue is wasted once every hit is stopped, and red never is. Measured, that makes the two worth the same. **You always choose the hand** (Dave, stuck with a small left sword): a weapon card can go left or right, and a Sword on a Sword makes that one bigger. Until you hold a talent, one of the three dice cards is always a talent. When every dice card would trade away a die you hold, one of them is **Keep my dice**: change nothing, and take 15 gold.
3. **Heal and Power Strike are there from the start, and Rotate the Heart opens in round 2** (`RUN.opens`, `HERO.powers`). The first few monsters come young, with less health (`RUN.young`).
4. **The four corners fill as you choose:** weapons at the top, talents at the bottom, and you say left or right. While a hand is bare, one of every three Dice cards is a weapon. Once a corner is full, a new card there takes its place: it keeps the size and metal and grows a size. Any die can also grow by itself.
5. **From round 7** (`RUN.specialAt`) there are bonus icons and special weapons.

- **The white dice are the same die in all four places.** A big number with its symbol under it, round and round as the die grows: 1 health, 2 pierce, 3 magic, 4 gold, 5 health, 6 pierce, 7 magic, 8 gold, 9 health, 10 pierce. **Every one pays its number in its symbol, wherever it sits.** Then:
  - **A hand adds its number to the weapon above it, in the colour that weapon rolled.** The whole side of the board turns that colour. With no weapon there, its number is Attack. That is on top of its symbol: a 2 under a sword is 2 Attack and 2 Pierce.
  - Head and feet only pay their symbol, and are what lines up three the same.
- **Heart:** it **boosts**. That is the word for it (Dave: "It boosts. It does not have power on its own"). It pays nothing itself, and every die it boosts wears a small tag that says by how much. On a **1 to 4 it adds 2 to every die showing that symbol**, hands included. On a **5 it adds 4 to every blue side showing (defense), on a 6 it adds 4 to every red side showing (attack)**. Those are attack dice: weapons and the Battle Die. A bare hand punches, but a 6 does nothing for it and it stays white (Dave). Two swords can both be helped by a 6, and by a 5 only when one rolls blue. Lion Heart adds the same again each time.
- **The metal belongs to the side, not to the weapon.** A plain Axe put where your Gold Sword was is a Gold Axe; on the other side it is whatever that side is. Dave found this out by surprise, so it is said everywhere with the side it is on: the card reads "Gold left, Bronze right" until you choose, each button names what you would get ("Gold Axe d8"), the grid frames and names each side's metal before a roll, and a metal card says any weapon you put on that side has it. A card never shows one side's metal as if it were the weapon's own.
- **Bonus icons** come with the metal: Bronze on the top number, Silver on the top half, Gold on every number (the top one twice).
- **The Gold Sword is its own thing** (Dave): all red, and each side blocks for what it does not hit. On a d10 the 10 blocks 1, the 9 blocks 2, and so on down to the 1, which blocks 10. Use it for attacking and you are not shielding much; use it for shielding and you are not attacking much. A low roll is no longer a wasted one. (`even` in `WEAPONS`: another weapon could have it too.)

- **Magic starts at nothing and you build it up** (Dave): 3 comes every turn after the first, whatever you roll. White 3s and 7s and magic weapons find more. You can save up 20. There is a limit because without one an ordinary run goes on for 72 rounds: magic is health, and a full purse of it would never run out.
- **The dice do most of the work and powers help.** Dave: "I don't want the game to be where the dice are doing half the damage and a few little buttons on the right side ... doing all the damage." In his round 28 run his dice stopped 5 a turn in act four and his powers 33, and he pressed the same three nearly every turn. So a power at its best is worth about one great die, and you press one or two a turn, not all three. **They start cheap and cost more as they grow** (Dave): 1 magic less at levels 1 and 2, 1 more at level 5. Rally Cry stays at 3 until level 4, because at 2 it was a must-have. Aim: powers do a quarter to a third of the hitting, and no press is worth more than the board.
- **Everyone begins with Power Strike**, a plain blow: 3 magic for 8 Attack, once a turn. It sits in the first of the three places, grows with Power cards like the others, and can be traded away. No card brings it back. Turning the heart costs 3, what comes back every turn, so early on you turn it or you save for the strike.
- **Two more powers belong to everyone.** They take no card and no place, and each has its word right above its box, "Heal" and "Rotate" (Dave). **Heal** costs 2 and gives 3 health at once, as often as you can pay (not past full, and not when your dice already heal you to full). **Rotate the Heart** costs 3 and moves the heart die one up or one down, once a turn, and shows what each way would change before you choose. A web stops rerolls, not this.
- **Combos:** three the same across is +10 Attack, down is +10 Shields. Five or more numbers in a row, anywhere, is a straight: 5 is +8 Attack, 6 is +15, 7 is +25, 8 is +40, 9 is +60. The label under the board also says what one more would pay, and a tap on it shows the whole ladder. **A straight is the best moment on the board** (`parade` in `js/battle.js`, `js/chime.js`): its dice leap one after another from the lowest up, each a note higher in the scale (eight is the whole octave), joined by a line of gold light, then all leap together with a chord. Each die past five adds sparks, height and size; seven shakes the screen, eight flashes, nine goes round twice. It plays when a throw or a turn of the heart makes a straight that is new or longer, and again quickly as you strike. It never makes you wait: roll, tap or lock in and it stops. Tips wait until it is over.

## Reading a die

You should know what a die does before you know what it rolled. The dice are the solid ones from QuestDice RPG, drawn the same way, and four rules hold everywhere (dice, cards, totals, how to play). Anything new follows them.

1. **One symbol, one colour, everywhere:** Attack red burst, Shields blue shield, Pierce orange arrow, Splash pink fork, Heal green plus, Magic purple triangle, Gold yellow disc.
2. **The number is how much, the colour is of what.** One number on a die, never two that say the same thing. A weapon with a bonus icon carries a second, smaller symbol, only because it pays something different. **A white die's symbol is soft, because it always pays; when the heart matches it the whole die takes that symbol's colour, and pays more**, with a white number, and the heart and every die it helps glow the same. No tags, no sums on the board. Every symbol on a die sits whole inside its face with a black line all the way round it, never cut by the rim.
3. **What belongs together is joined on the board:** a red line across for three the same, a blue line down, a gold glow for a straight, a tinted lane for a weapon and its hand.
4. **A card never has only a name.** It says what it does in one plain sentence (`how` in `js/data.js`), then the amounts. The first tap on a new power in a fight opens its card instead of using it (not with tips off). **A power's name carries its level: Cleave 1, 2, up to 5.** **No power may be one you must have:** held alone, each takes the computer Knight about as far as any other (`tools/powers.mjs`), and each is best at one thing, Judgment against a crowd, Press the Attack against one big one. There are ten, and you hold **three at most** (Dave). With three in hand, a Power deck deals one new power and makes yours stronger with the rest. A new one takes the place of whichever you say and comes in at that one's level, so trading costs you a level you could have gained, never the ones you have. When all three are at the top, one card is "Keep my powers" for a little gold.
5. **The top is theirs, the bottom is yours.** Beside a monster you see only what it will do: a red star for what it always hits for, and its own little red die for what it rolled. Your Shields, and what you will lose, are shown at the bottom and nowhere else.

5. **Every monster gives a reason to hit it first, or to leave it.** Each trait has one line for what it does (`text`) and one for why that matters when you choose (`aim`, both in `TRAITS`). The first time there are two on the table a tip shows the ones that are really there with their reasons, and each new trait is introduced once. The best reason comes first: a monster you finish never hits back.
6. **Teach one small thing, when it first happens.** A tip lights up the dice it is about and says one or two sentences in the player's own numbers: bare hands, the first dice the heart lights up, two the same in a line, each new power as it opens. Never two in a turn, each only once (`prefs.tips`). "Turn off tips" is on every tip and in the menu. How a hand adds to its weapon has no tip: the coloured side shows it.

A die chosen for a reroll turns its whole square bright, with a badge. Nothing else on the board is that bright.

**One number short.** When a single number would make a straight, or a longer one, the label under the board names it: "a 5 makes 7". It never says which die to roll, and it goes away once nothing you could still do would land it.

**Yellow buttons speak in one face:** Passion One, which Dave chose, on every yellow button and on both buttons under the board (`--btn`). Titles stay Cinzel, reading stays Inter. Its letters sit a little high in their line, so each button gives .06em back on top: the words are in the true middle.

**The table is kept clean.** The board holds dice and only what joins them. The seven stats sit in one clear row under it, the powers in a column beside it (the two everyone has, small, at the top; then your three places), and a lane shows its colour, never a second total. An empty place shows what could go there.

## Growing

Beat a monster, choose a deck (**Dice, Power, Hero**), see three cards, keep one. Level 1 and 2 monsters pay one card, level 3 pays two, a boss pays one from each deck. **A 1x upgrade is free, 2x is 30 gold, 3x is 90** (Dave's words for it, plainer than the Basic, Better and Best they used to be). 3x costs three times 2x on purpose (Dave): it skips a step and saves you the turns, so it has to be a real choice. Kills decide how many upgrades you get; gold decides how big each one is. A new weapon or talent keeps the size and metal of the one it replaces and grows a size, so changing your style is always free.

## Monsters

**Each one is a character, and who to hit first is the puzzle.** Dave: "you start learning who to attack when." You see a monster and know what it is: **Big Mungo** is hungry: he starts out soft, and every other monster that falls in front of him makes him hit 2 harder. (He used to be a heap of health with no tricks. People left him standing for half the game, because he held a place something meaner would have had.) The **Vault Sentinel** is solid rock every other turn; nothing hurts it then, and it hurts nobody. The **Crypt Spider** webs one more die every turn, three at most, and they stay stuck until it falls. **Wildfire** bursts on its third turn and takes its gold with it. **Peepers, the Moon-Jelly** looks harmless and mends everyone else every turn. The **Dire Wolf** and the **Dirge Singer** make all the others hit harder.

**The weakest is not the one to hit.** That was the best habit in the game, and it made the choice an easy one. So small ones are mostly harmless (Puffball, Bone Soldier, Magpies) and the troublemakers have more health (wolf, stinger, bear). A test player who always hits the weakest reaches the Queen in 1 run of 3 and wins 1 in 17; the same player reading the table reaches her in 3 of 5 and wins 1 in 6. Keep that gap when you change a number.

Four decks, opening at rounds 1, 8, 14 and 20. Each monster has one or two traits, and each is a reason to hit it first or leave it for later. As rounds pass new monsters hit harder; they do not get more health. A monster should rarely fall to one blow.

## How the code is laid out

Plain ES modules, no build step. Everything Survivor owns is in `survivor/`; it reads the art, fonts and sounds of the game above and changes nothing there.

| File | What | Owner while building |
|---|---|---|
| `js/data.js` | every number | Balance |
| `js/engine.js` | the rules, pure functions over one plain object | Director (frozen; report a bug, do not edit) |
| `js/ui.js`, `js/main.js`, `css/base.css` | shared pieces, which screen shows, saving | Director (frozen; ask) |
| `js/dice.js`, `css/dice.css` | how a die looks: the flat faces, the strips, the names | Dice |
| `js/dice3d.js` | the solid dice: pictures of them for cards, and the tray they roll in during a fight. If a phone cannot draw them, `dice.js` shows flat ones instead | Dice |
| `js/battle.js`, `css/battle.css` | the fight | Battle |
| `js/upgrade.js`, `css/upgrade.css` | choosing a deck and a card | Upgrades |
| `js/home.js`, `js/store.js`, `css/home.css` | title, three heroes, how to play, the end, records | Home |
| `tools/`, `docs/` | computer Knight, measuring, playtests | Balance |

### What each part promises the others

- `dice.js`: `dieEl(die, value = null, { px = 64, slot })` returns an element with `.setValue(v)` and `.tumble(v, { delay = 0, ms })` (a promise that ends when it has landed on `v`; resolves at once for reduced motion). `value` null shows the die at rest (its size). `faceStrip(die, { compare })` shows every number on the die in its own colour, symbols where they sit; `compare` is another die, and the faces that differ from it are marked. `dieName(die, slot)` is its name ("Silver Battle Axe").
- `battle.js`: `mountBattle(root, ctx)` returns `{ destroy() }`. It owns the turn, calls `openUpgrade` when the phase is `deck` or `card`, and `ctx.finish()` when it is `over`.
- `upgrade.js`: `openUpgrade(root, run, { save })` returns a promise that ends when `run.phase` is `roll`. It must work when it opens part way (phase `card`, after a reload).
- `home.js`: `mountHome(root, ctx)` and `mountOver(root, ctx, { slot, end, place })`, each returning `{ destroy() }`.
- Every change to the run is followed by `ctx.save()` (or the `save` handed in). Leaving and coming back must land on the same choice with the same dice.

### Look and feel

A dark table by firelight. Big numbers, few words. Dave reads on an iPhone: plain words, 16px or larger for anything you need, 44px or larger for anything you tap, nothing that needs a page scroll during a fight. Check 390 x 844, 430 x 932 and 375 x 667 (and the short 390 x 664 that Safari leaves with its bars showing). Colours and type come from `css/base.css`; the seven symbols always use their own colour and icon. Nothing demonic, satanic, cultic or occult, and no pentagrams; skeletons, ghosts and dragons are fine.

### The dice grid and its playmat

Dave: "The intro screen needs to be more clearer. And simple of what people are rolling on these 9 dice grid", and "Have a playmat on the roll areas that has the heart and hands and feet and weapons and talent icon and words. Then the dice are thrown on those locations."

- **The playmat** (`matEl` in `ui.js`): a picture and a word for each of the nine places. It is quiet on purpose, so the dice stand out: Dave asked for subtle pictures and for a heart that is not bright and does not say "boosts" on the mat (the tips and the Dice Grid screen still teach that it boosts). A place you have no die for is fainter still. A weapon or talent shows itself, and a die that has grown says its size (d6 and up).
- **Between turns the dice are off the table** (`away` in `dice3d.js`) and the mat can be read. Roll throws them in from the front, onto their places, and then they cover it.
- **The first screen** shows that same grid, with one line at the top and four short lines under it. Once, before the first fight on a phone, and as the first page of How to play. The tips in the fight teach the rest, one at a time.

### Where it lives, and who is watching

Since 27 December 2026 this is the game at the main address, https://davepartin.github.io/questdice/. Dave: "I don't need the old game... This is the game we're gonna move forward with." `tools/stamp.mjs` writes that page from `survivor/index.html`; the `/survivor/` link still opens the same game with the same saves, for friends who already have it. Pictures are found from the scripts' own place (`ui.js`, `upgrade.js`), never from the page's.

Dave wanted to "keep track of all the activity of the game" for his playtesters. The screens call `track.js`, which passes every move on to `engine.js` and writes one short line about it; `send.js` sends the run to the database now and then. Because every die comes from the run's seed, seed and moves are the whole run, and it can be played again exactly. The rules (`engine.js`) know nothing about any of this. The first screen tells people. See `docs/PLAYTESTERS.md`.

### Checking

`node --test survivor/test/*.test.mjs` for the rules; `node survivor/tools/sim.mjs 60` for balance; `node dev/serve.mjs <port>` then `/?debug&seed=5` to look (`window.QDS.ctx` is there with `?debug`). After changing any file a phone loads: `node survivor/tools/stamp.mjs`.

## A run must never be cut short

A phone shuts a page that holds too much, in the middle of a battle: the screen goes black, the game starts again, and the run waits on the title screen. Every solid die is a picture of about 3 MB, and as many again on the graphics chip. So each stage in `dice3d.js` (the tray, and the one that makes pictures for cards) has its own `shelf`: a die nobody uses is let go, but for the last few, and when a stage closes nothing of it is left. Never keep dice in a list that outlives its stage.

A restart shows in a recorded run as a `B` with no `Z` before it (`track.js`). It is not always the phone: see where in the run it happened first. Two that looked like the same fault were the screen standing still at the very turn the Queen landed, and the player loading the page again.

**The screen never stands still.** A turn is worked out and saved before any of it is shown, so if showing it ever goes wrong, `doLock` shows how things stand and the battle goes on. And the rules never tell of a monster that is already gone.

## Four monsters with a better reason

From 52 real games: ragers struck the last blow in 16 of the 34 falls before the Queen; the Vault Sentinel was aimed at 9% of the time, and stood at more falls than any other; the Lamp-Snuffer hurt a third as much as the Razorback two acts earlier, with the Wraith's trick.

- **Every monster should change what you want to roll, in one short sentence** (Dave: "make sure other monsters are clever, and you have to be smart when you play this game"). In 33 real runs people hit whoever had the least health 66% of the time. The ones that changed that were the Guards, Web, Fuse, Stone, Fade and the Dire Bear. The thieves, the Wraith and the slammers changed nothing, so each got teeth, and no new button, number to track or step:
  - **No monster touches your gold, or uses it against you.** The thieves stole a little and nobody noticed; for one day three of them hit harder the more gold you carried, and Dave took that out ("Don't take gold from people. That is odd"). So the Goblin Skulker slams (the first lesson in saving blue for the right turn), the Gold-Chain Jailer stands guard (act two had no guard), the Tusk Raider has only his Shields, and the two kings spawn and howl.
  - **The Wraith takes all your magic** when it hurts you, not 5. Hitting harder by the magic you hold was offered and turned down: one more number to watch.
  - **A slam hits triple**, not double. You see it two turns ahead: that is the turn for blue.
- **Attack from a power never gets past Shields, on any monster** (Dave: a power that hurt Shellback stopped working on the bigger ones). What the dice throw over the top of them still does, and so does Pierce from anywhere. A power that is all Attack goes dim while you aim at one with Shields, so the magic is never wasted.
- **One with Shields at a time.** Two together made a wall nobody could work through (Dave's friends).
- **The same upgrade is never dealt twice.** A Sword card on your Sword and the card that makes your Sword bigger are one thing, so only one of them comes.
- **Monsters have Shields, and they work like yours** (Dave: "already in the game. Monster to hero, blue blocks attacks"). A monster's Shields block that much of your blow every turn, never wear down, and Pierce goes through, just as a piercing monster goes through yours. They block Splash, Counterstrike and Judgment too. There is no second way to take them off: a three of a kind used to, by accident in 53 of 72 real meetings, and that is a good part of why playtesters said Pierce was never needed. A version where Pierce broke them for good was built and dropped: one more rule to learn.
- **High Shields, low health.** Shields are 15, 30, 30 and 50 by level (health 14, 20, 30 and 55), a little above an ordinary blow of that act (16, 24, 33, 38 in 80 real runs), so an ordinary swing bounces off. Pierce walks through, about 6 a turn from round one if you go for it, 8 to 12 later. A great straight still gets some over the top. Half of the harm done to them is Pierce.
- **One with Shields comes in every act** (`RUN.plated`), so Pierce is a plan worth making. **Shellback** teaches it, by round 5 of every run. Then the Bone Soldier and the **Tusk Raider** (he steals), the Ironclad Warden and the **Slag Colossus** (it pricks you), and the Fallen Champion. Four to six of the 24 monsters in a whole run. The game never starts you on one if there is another. A minion, or one of the Queen's little ones, has half.
- **Ragers grow.** `--grow` in `battle.css`: small when it arrives, a third bigger after six turns. No rule, no words.
- **The Vault Sentinel cracks.** The turn after the rock everything hurts it double (`cracked`).
- **The Lamp-Snuffer puts out the heart** (`snuff`, `snuffed`): it boosts nothing while he stands, and still counts for a straight.

## Say less

If a picture or a number already shows it, the words go. A tip is two short lines at most, a monster's card has no full explanation (its health, its hit, its trick, what it pays), and the ending leads with the score. The one rule worth a tip of its own is that a straight's extra damage hits the next monster: it shows the first time it happens (`spill` in `battle.js`), pointing at the monster it reaches.

## Everyone on the newest game

A page left open on a phone keeps running the game it was opened with; a friend was still playing one three days old. So whenever no battle is on the screen (`js/fresh.js`), the game asks which version is the newest and loads itself again if it is behind. On the bare title screen that happens by itself. If the player is typing a name or looking at how a run ended, it waits for the button that begins the next battle and then goes straight into it. Never in a battle, no button, no question. Heroes and records are untouched.

## The leaderboard

Dave (January 1, 2027): "Is there a reason to not go ahead and move this from playtest to actual game that has a leaderboard everyone can see." It is built as a **preseason**, because nobody had yet finished a run scored by the gold they bring home, and a price changed next week would make this week's scores unfair. After about fifteen finished runs with a few wins among them, the rules are left alone, the board is cleared and **Season 1** begins; any big change after that starts a new season. Then the "test version" line comes off.

It took no new button: "Records" on the title became "Leaderboard", with this phone's own runs beside it, and the gold badge on the ending now says where you stand and takes you there. Sound is the same button with only its picture. One line a player, their best run. "Home with the gold" comes first, most gold at the top, then "Still on the road" by the farthest round, so someone new has a place on it from the first day. Joining is a choice, with a plain word about who sees the name. How it works, and how to start a season: `docs/PLAYTESTERS.md`.

**The first page (Dave, January 1, 2027): "Can we somehow go with something new and clean for the first page, like the preseason has begun? return the gold home or something like that."** His friends would have been told to tap Leaderboard on a page that already held an old score, a paragraph, three buttons and a note. Now it is one picture (her on the town's gold, and your Knight walking in), one message ("The Preseason has begun. Bring the gold home."), and one button, Play. His own sentence about spending the gold wisely stays on "How you win". The old best moved to Leaderboard, My runs. The name comes first: Play opens the Knight's page with an empty name plate.

**Ranked or practice (Dave, the same day).** The first try put a small switch under the name, "Put me on the leaderboard". He played straight past it, then asked: "Why did I have to join the leaderboard? I should be asked that before I ever start playing. Can that be a pop up? Like would you like this to be ranked or practice quest?" So Play asks exactly that, in two big buttons, and nothing has to be joined. A ranked quest needs a name and goes up by itself under the name it was played with; only the best one counts, so a bad one never hurts. A practice quest never goes up, however good, and says so on its ending. "Try again" after a ranked quest is ranked; after practice it asks again. A run from before there was a choice can still be put up by hand, from the leaderboard or its ending.
