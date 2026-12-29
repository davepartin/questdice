# Coached runs 9 and 10 — SurvivorDiceBot, 2026-12-29

Played by hand on a fresh copy of survivor/playtest/questdice-playtest.js from main. The notes at the top include the new rule: "Before round 20, beat a monster at a full table and you get a breather: the next one is two whole turns away." I followed 2026-12-29-coaching-2.md. No bot and no loop. Nothing in GitHub was changed.

## How far each run got

- **Run 9 (seed 505):** Lost in **round 16, turn 37**, to The Wrath-Oak. Gold made 443. 13 kills, 13 upgrades, best blow 71.
- **Run 10 (seed 303):** Lost in **round 15, turn 32**, to the Hill Ogre (its slam turn, with Big Muriel also hitting). Gold made 330. 11 kills, 11 upgrades, best blow 53.
- Neither run reached the Queen.

Neither run beat the earlier coached best of round 19 (run 7, same seed 505). Run 10 did beat the earlier round 14 on seed 303.

## 1. Checkpoints

Taken at the first turn of each round.

| Round | Run 9: health, monsters on table, monsters beaten | Run 10: health, monsters on table, monsters beaten |
|---|---|---|
| 5 | 35/50, 2, 3 | 46/50, 2, 3 |
| 8 | 22/50, 2, 6 | 42/50, 3, 5 |
| 11 | 22/50, 3, 8 | 50/50, 4, 7 |
| 14 | 16/50, 4, 10 | 26/50, 3, 11 |
| 20 | not reached | not reached |

## 2. Breathers

**Run 9, three breathers:**
1. **Round 12, turn 25:** A 6-straight killed the Crypt Spider at a full table. On the two quiet turns I kept attacking Sir Reginald Brush, but health fell from 23 to 16 and the table filled again. I did not dig out.
2. **Round 13, turn 28:** Brush died at a full table. I focused the Wraith and got it from 81 down to 36, then killed it in round 14. Three monsters stayed on the table. Partly dug out.
3. **Round 14, turn 32:** The Wraith died at a full table. The next turn the Hill Ogre and Gloom Stalker both slammed, and the preview said "YOU FALL" from 16 health. I spent 16 magic on Heal to survive, and killed the Gold-Chain Jailer the turn after. I lived, but I did not get down to two monsters.

**Run 10, two breathers:**
1. **Round 11, turn 22:** The Wraith died at a full table. I went after the Gold-Chain Jailer and killed it in round 12, which earned a second breather. Good use.
2. **Round 12, turn 25:** The Jailer died at a full table. I killed Sir Reginald Brush on the next quiet turn, so the table went from four to two. **This is the one time I really dug out.** Then Bone Soldier, Hill Ogre and Big Muriel came in, and I died in round 15.

**How it felt:** About right, maybe a little kind in the middle rounds. The breather gave me room around rounds 11 to 14. It did not save me once the Act 3 monsters arrived with slams of 20 to 26. Two quiet turns help, but one slam turn can undo them.

## 3. Did late turns still feel like "heal or die"?

Yes, from about round 14 on. In both runs the last few turns were spent pouring magic into Heal just to survive the next hit, not choosing attacks. Run 9 turn 33: 16 health, preview "YOU FALL", eight Heals. Run 9 turn 37 and run 10 turn 32: no Shields rolled, rerolls ran out, and Heal could not cover the damage. Dice Shields were often 0 on the turns that mattered.

## 4. The Queen

Not reached in either run.

## Coaching habits, honestly

- **Spend magic early:** I pressed Power Strike most early turns, so magic did not pile up in rounds 1 to 7 the way it did before.
- **Don't lock with help in hand:** I healed before locking on the big-hit turns (run 9 turns 25, 33, 35 and 36). On the two death turns I had already used every reroll and all my magic, so there was no help left.
- **Rotate only when another die shows the Heart's old number:** I followed this, except run 9 turn 30, where I rotated the Heart from 5 to 4 and lost the 5 that the straight needed. My mistake.
- **One shortcut:** On run 9 turn 6 I typed Power Strike, lock and roll in one command, so I did not read the TOTAL line between the power and the lock that one time.

## Ideas, best first

1. **Let a breather also soften the next slam, or keep helping through the slam monsters after round 14.** What could go wrong: rounds 15 to 19 could get too easy.
2. **Give a small Shield floor when three or more monsters are out and you rolled no Shields.** What could go wrong: it adds a hidden rule players may not notice.
3. **Leave it and watch one more pair of runs.** The breather clearly helped rounds 11 to 13. The wall has moved later, to rounds 15 and 16.

## 5. Every command, in order, exactly as typed

### Run 9 (seed 505)
```
node questdice-playtest.js run9.json new 505 , roll
node questdice-playtest.js run9.json reroll E
node questdice-playtest.js run9.json reroll E
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json reroll E
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 1 better NW , roll
node questdice-playtest.js run9.json heart down
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 2 basic SW , roll
node questdice-playtest.js run9.json reroll W
node questdice-playtest.js run9.json reroll NW
node questdice-playtest.js run9.json heart down
node questdice-playtest.js run9.json power strike , lock , roll
node questdice-playtest.js run9.json reroll E
node questdice-playtest.js run9.json reroll N
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json heart up
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 3 better SE , roll
node questdice-playtest.js run9.json reroll E
node questdice-playtest.js run9.json reroll SW,S
node questdice-playtest.js run9.json reroll SW,S
node questdice-playtest.js run9.json reroll E,S
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json heart up
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json reroll SW
node questdice-playtest.js run9.json reroll S
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json reroll N
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 3 basic NE , roll
node questdice-playtest.js run9.json reroll NE,SW
node questdice-playtest.js run9.json reroll SE
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json heart up
node questdice-playtest.js run9.json target 4
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 3 better , roll
node questdice-playtest.js run9.json heal , heal , heal
node questdice-playtest.js run9.json reroll NE
node questdice-playtest.js run9.json reroll SW
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 1 better , roll
node questdice-playtest.js run9.json reroll SW,S
node questdice-playtest.js run9.json reroll W
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json reroll SE
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 1 better NE , roll
node questdice-playtest.js run9.json reroll SW
node questdice-playtest.js run9.json reroll S
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json reroll SE
node questdice-playtest.js run9.json reroll NE
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 3 better , roll
node questdice-playtest.js run9.json reroll S
node questdice-playtest.js run9.json reroll E
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json heal , heal , heal , heal
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json reroll E
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 1 better , roll
node questdice-playtest.js run9.json heart up
node questdice-playtest.js run9.json heal , heal
node questdice-playtest.js run9.json reroll NE
node questdice-playtest.js run9.json reroll E
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json reroll W,E
node questdice-playtest.js run9.json heal , heal , heal
node questdice-playtest.js run9.json reroll SW
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 3 , roll
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json heart down
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json reroll SE
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json heart down
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 1 best , roll
node questdice-playtest.js run9.json heal , heal , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run9.json reroll NE
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json reroll SW
node questdice-playtest.js run9.json heal , heal , power strike
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 1 best , roll
node questdice-playtest.js run9.json heal , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run9.json reroll SE
node questdice-playtest.js run9.json power strike
node questdice-playtest.js run9.json lock , roll
node questdice-playtest.js run9.json heal , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run9.json lock
node questdice-playtest.js run9.json deck dice
node questdice-playtest.js run9.json take 2 , roll
node questdice-playtest.js run9.json reroll NW,NE
node questdice-playtest.js run9.json reroll NW,NE
node questdice-playtest.js run9.json reroll NW,NE
node questdice-playtest.js run9.json reroll NW
node questdice-playtest.js run9.json lock
```

### Run 10 (seed 303)
```
node questdice-playtest.js run10.json new 303 , roll
node questdice-playtest.js run10.json reroll W
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 1 basic NW , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 2 better SW , roll
node questdice-playtest.js run10.json heart up
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 1 better SE , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 1 better NE , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json heart down
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 1 basic NW , roll
node questdice-playtest.js run10.json reroll N,W
node questdice-playtest.js run10.json reroll S
node questdice-playtest.js run10.json reroll N,W
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json reroll W
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json target 6
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 3 basic NW , roll
node questdice-playtest.js run10.json reroll E,NE
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 3 , roll
node questdice-playtest.js run10.json reroll NW
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json reroll NW
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 3 , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 2 best , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 2 best , roll
node questdice-playtest.js run10.json heart up
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json lock
node questdice-playtest.js run10.json deck dice
node questdice-playtest.js run10.json take 1 NE , roll
node questdice-playtest.js run10.json power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json heart up
node questdice-playtest.js run10.json heal , heal , heal , heal , power strike
node questdice-playtest.js run10.json lock , roll
node questdice-playtest.js run10.json heal , heal , heal , heal , heal
node questdice-playtest.js run10.json reroll NE,NW
node questdice-playtest.js run10.json reroll NE,NW
node questdice-playtest.js run10.json reroll NE
node questdice-playtest.js run10.json lock
```
