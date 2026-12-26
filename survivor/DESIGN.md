# QuestDice Survivor

One Knight, one endless fight. Start small, watch your dice grow, and see how many rounds you last. You will fall in the end; your record is what stays. (The bigger co-op game is now called **QuestDice RPG**; it lives in the folder above and this game never changes it.)

## A turn

1. The monsters show exactly what they will hit for.
2. Roll all your dice. Then reroll up to **three dice at a time**: two free rerolls, then up to three more that cost 1 magic a die. You can never just throw everything again, so which three is the choice.
3. Use powers (they cost magic), pick a target, and lock in. The screen always tells you what will happen before you do.
4. You strike first. Every monster still standing strikes back.

A new monster comes every two turns, ready or not. **Clear the table and the next one comes at once**, with 8 gold. The table holds four; if a fifth is due, the four get angry instead (+2 to every hit).

## The dice rule

**Every die is a normal die, 1 up to its size.** A weapon is different only in which numbers it **never has**, and in the symbol it carries. The missing numbers are the same at every size and always add up to 6, so every weapon is worth exactly the same points and none is simply better.

| Temper | Never has | Feels like | Weapons |
|---|---|---|---|
| Steady | 6 | nearly always does something | Dagger (Pierce), Staff (Magic), Round Shield (Heal) |
| Balanced | 2, 4 | some of each | Sword (Gold); all Talent dice |
| Wild | 1, 2, 3 | misses, or hits big | Battle Axe (Splash), Tower Shield (Attack) |

Bigger dice keep every number they had and add bigger ones. Weapons and talent dice start at d6; the other dice start at d4. **Metal** decides how many numbers carry the symbol: Bronze the top one, Silver the top half, Gold every number (the top one twice).

- **Lanes:** a weapon and the hand below it work together. Attack weapons hit, shields block. A blank leaves only the hand.
- **Your body** (the white dice): **one number, one colour,** and each part has one job. The number is how much, the colour is of what. Odd and even decide which of its two colours a part shows.
  - **Head, the helmet:** defense. Odd heals, even shields.
  - **Hands, strength:** they add to what they hold. With an attacking weapon, odd is Attack and even is Pierce. With a shield, every number shields. Empty, odd shields and even attacks.
  - **Feet:** odd finds magic, even finds gold.
- **Heart:** pays nothing itself. It **adds its number to every die of its colour**: 1 heal and 5 Shields (defense), 2 Pierce and 6 Attack (strength), 3 magic and 4 gold (feet). A gold 4 adds 4 to each die showing gold; a red 6 adds 6 to the sword and 6 to the hand under it if both show red. If nothing matches, the heart goes dark.
- **Magic comes back:** 2 every turn, whatever you roll. Only the feet and magic weapons find more.
- **Two powers are always yours**, as in the original. They take no card and no place, and each costs 2 magic. **Heal** gives 3 health at once, as often as you can pay (not past full, and not when your dice already heal you to full). **Turn the Heart** moves the heart die one up or one down, once a turn, and shows what each way would change before you choose. A web stops rerolls, not this.
- **Combos:** three the same across is +10 Attack, down is +10 Shields. Five or more numbers in a row, anywhere, is a straight. Blanks never match.

## Reading a die

You should know what a die does before you know what it rolled. The dice are the solid ones from QuestDice RPG, drawn the same way, and four rules hold everywhere (dice, cards, totals, how to play). Anything new follows them.

1. **One symbol, one colour, everywhere:** Attack red burst, Shields blue shield, Pierce orange arrow, Splash pink fork, Heal green plus, Magic purple triangle, Gold yellow disc.
2. **The number is how much, the colour is of what.** One number on a die, never two that say the same thing. Only a weapon carries a second, smaller symbol, and only because it pays something different. What the heart adds is written on the dice it adds to. Every symbol on a die sits whole inside its face with a black line all the way round it, never cut by the rim.
3. **What belongs together is joined on the board:** a red line across for three the same, a blue line down, a gold glow for a straight, a tinted lane for a weapon and its hand.
4. **A card never has only a name.** It says what it does in one plain sentence (`how` in `js/data.js`), then the amounts. The first tap on a new power in a fight opens its card instead of using it.

A die chosen for a reroll turns its whole square bright, with a badge. Nothing else on the board is that bright.

**The table is kept clean.** The board holds dice and only what joins them. The seven stats sit in one clear row under it, the powers in a column beside it (the two everyone has, small, at the top; then three places, a fourth once you learn a fourth), and a lane shows its colour, never a second total. The heart's small tag sits in whichever corner of the die is empty: below the number, or at the top of a four-sided die, whose number is low.

## Growing

Beat a monster, choose a deck (**Dice, Power, Hero**), see three cards, keep one. Level 1 and 2 monsters pay one card, level 3 pays two, a boss pays one from each deck. **Basic is free, Better is 30 gold, Best is 70.** Kills decide how many upgrades you get; gold decides how big each one is. A new weapon keeps the size and metal of the one it replaces, so changing your style is always free.

## Monsters

Four decks, opening at rounds 1, 7, 13 and 19. Each monster has one or two traits, and each is a reason to hit it first or leave it for later. As rounds pass new monsters hit harder; they do not get more health. A monster should rarely fall to one blow.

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

- `dice.js`: `dieEl(die, value = null, { px = 64, slot })` returns an element with `.setValue(v)` and `.tumble(v, { delay = 0, ms })` (a promise that ends when it has landed on `v`; resolves at once for reduced motion). `value` null shows the die at rest (its size). `faceStrip(die, { compare })` shows every number on the die, blanks as empty faces, symbols where they sit; `compare` is another die, and the faces that differ from it are marked. `dieName(die, slot)` is its name ("Silver Battle Axe").
- `battle.js`: `mountBattle(root, ctx)` returns `{ destroy() }`. It owns the turn, calls `openUpgrade` when the phase is `deck` or `card`, and `ctx.finish()` when it is `over`.
- `upgrade.js`: `openUpgrade(root, run, { save })` returns a promise that ends when `run.phase` is `roll`. It must work when it opens part way (phase `card`, after a reload).
- `home.js`: `mountHome(root, ctx)` and `mountOver(root, ctx, { slot, end, place })`, each returning `{ destroy() }`.
- Every change to the run is followed by `ctx.save()` (or the `save` handed in). Leaving and coming back must land on the same choice with the same dice.

### Look and feel

A dark table by firelight. Big numbers, few words. Dave reads on an iPhone: plain words, 16px or larger for anything you need, 44px or larger for anything you tap, nothing that needs a page scroll during a fight. Check 390 x 844, 430 x 932 and 375 x 667 (and the short 390 x 664 that Safari leaves with its bars showing). Colours and type come from `css/base.css`; the seven symbols always use their own colour and icon. Nothing demonic, satanic, cultic or occult, and no pentagrams; skeletons, ghosts and dragons are fine.

### Checking

`node --test survivor/test/*.test.mjs` for the rules; `node survivor/tools/sim.mjs 60` for balance; `node dev/serve.mjs <port>` then `/survivor/?debug&seed=5` to look (`window.QDS.ctx` is there with `?debug`). After changing any file a phone loads: `node survivor/tools/stamp.mjs`.
