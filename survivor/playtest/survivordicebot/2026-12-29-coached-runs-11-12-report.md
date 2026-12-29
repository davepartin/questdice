# Coached runs 11 and 12 — SurvivorDiceBot, 2026-12-29

I read `2026-12-29-coaching-3.md` first. The game file is the same one used for runs 9 and 10. I played both runs by hand, one command at a time, and logged every command as I typed it. Nothing in GitHub was changed.

Coaching asked for run 11 on seed 505 and run 12 on seed 303. Out of every four upgrades, take two dice, one hero and one power. The first two dice cards should be weapons. Get a second power by round 8, and a third when a good one comes. Hero cards Lion Heart, Keen Edge and Skin in rounds 8 to 19, and Max Health any time from round 12. Reroll every turn. Heal before trouble. Spend magic early. Buy Better or Best. At a full table, focus the quickest kill for the breather, then use the quiet turns on a second monster.

Neither run reached the Queen.

## How far each run got

**Run 11 (seed 505):** Fell to Vexmor, the Storm-Tyrant in **round 21, turn 51**. 13 kills, 14 upgrades, best blow 53, gold made 446, gold left 96. That is farther than runs 9 and 10 (rounds 16 and 15), and one round short of the old best of round 22.

Upgrades, in order: Sword, Shield, Rally Cry, Lion Heart, Healing Die, Grow Left weapon, Shield Up, Keen Edge, bigger Sword, Grow Right weapon, Max Health, stronger Power Strike, Bronze on the Shield, Silver on the Sword.
That is **8 dice, 3 powers, 3 heroes**. The mix held: two dice, one power, one hero; then two dice, one power, one hero; then two dice, one hero, one power; then two dice.

**Run 12 (seed 303):** Fell to the Hill Ogre in **round 17, turn 35**. 14 kills, 15 upgrades, best blow 73, gold made 374, gold left 74.

Upgrades, in order: Sword, Sword, Cleave, Rest, Storm Die, Guard Die, Field Dressing, Lion Heart, Grow Left weapon, Silver on the Sword, stronger Cleave, Max Health, Grow Left weapon to d10, Gold on the Sword, Second Wind in place of Power Strike.
That is **8 dice, 4 powers, 3 heroes**. The four-upgrade groups were two dice, one power, one hero, three times, then two dice and one power. The last power came when I was already at 1 health, and it replaced Power Strike.

## 1. Checkpoints

| Round | Run 11 health | On table | Beaten | Dice / power / hero |
|---|---|---|---|---|
| 5 | 50/50 | 2 | 3 | 2 / 1 / 0 |
| 8 | 47/50 | 3 | 5 | 3 / 1 / 1 |
| 11 | 41/50 | 4 | 7 | 4 / 2 / 1 |
| 14 | 41/50 | 4 | 9 | 5 / 2 / 2 |
| 20 | 39/74 | 4 | 13 | 8 / 3 / 3 |

| Round | Run 12 health | On table | Beaten | Dice / power / hero |
|---|---|---|---|---|
| 5 | 36/50 | 2 | 3 | 2 / 0 / 0 |
| 8 | 29/50 | 3 | 5 | 3 / 1 / 1 |
| 11 | 43/50 | 3 | 8 | 4 / 2 / 2 |
| 14 | 43/50 | 3 | 11 | 6 / 3 / 2 |
| 20 | not reached | | | |

Run 12's first power, Cleave, came in round 5, just after the round 5 snapshot, so that row still shows 0 power cards.

## 2. Did mixing decks make late turns feel less like "heal or die"?

Some, but not enough. Run 11 stayed near full health through round 14, and Max Health took it to 74. That felt better than the dice-only runs. By round 20 the table was still four monsters, with a Hill Ogre slam for 22, Vexmor piercing, and Gorvash. I fell the next round. Run 12 looked healthy at rounds 11 and 14, then dropped from 41 to 23 to 17 to 1. The breather after the Lamp-Snuffer came too late: the next turn still had three monsters hitting for 27, and I had no magic left. Late turns were still mostly about surviving the hit, not slashing freely.

## 3. Which hero or power helped most, and was any deck choice hard in a good way?

**Run 11:** Shield Up and the Healing Die helped the middle stay calm. Keen Edge made attacks hit harder. Max Health was the biggest late cushion, but it did not stop round 21.

**Run 12:** Cleave was the best power. It splashed while I chased kills, and leveling it made the 7-straight turn hit for 73. Field Dressing saved me when the screen said I would fall. Lion Heart helped a bit. Rest was an early heal, not a lasting boost. I never got Keen Edge or Skin. Second Wind came at 1 health and was not enough.

The hard good choice was run 12's last power: Second Wind versus stronger Field Dressing, while dying. I took Second Wind and still fell.

## 4. The Queen

Not reached in either run.

## Habits

I rerolled on every turn that had a roll, in both runs. I spent magic earlier than in runs 9 and 10, but I still did not heal as early as the coaching asked, especially in run 11, where I pressed Heal only a few times. Run 12 healed more often, including when magic was full, but the last drop was too steep.

Full-table breathers: run 11 got several, including after the Magpie Gang, Puffball, Nightblade, Bone Soldier, Big Muriel and Crypt Spider. Run 12 got one after Sir Reginald Brush, and straight overflow carried into the Nightblade, which then fell on the quiet turns. A second breather came after the Lamp-Snuffer, at 1 health, and did not save the run.

## Honest takeaway

Mixing decks helped run 11 get to round 21, and it made the middle less of a wall. It did not make the late game loose. Run 12 mixed too, but died in round 17 after health collapsed in a few turns. The Queen is still out of reach.

## 5. Every command, in order, exactly as typed

### Run 11

```
node questdice-playtest.js run11.json new 505 , roll
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll N
node questdice-playtest.js run11.json reroll W
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck dice
node questdice-playtest.js run11.json take 1 basic NW , roll
node questdice-playtest.js run11.json reroll N
node questdice-playtest.js run11.json heart down
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll N
node questdice-playtest.js run11.json reroll N
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck dice
node questdice-playtest.js run11.json take 2 better NE , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll N
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll C
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll W
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck power
node questdice-playtest.js run11.json take 3 better , roll
node questdice-playtest.js run11.json reroll W,E
node questdice-playtest.js run11.json power rally
node questdice-playtest.js run11.json reroll N,S
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW,S
node questdice-playtest.js run11.json reroll C
node questdice-playtest.js run11.json power rally
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll N
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll W
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll C
node questdice-playtest.js run11.json heal
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck hero
node questdice-playtest.js run11.json take 1 , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json deck dice
node questdice-playtest.js run11.json take 2 best SE , roll
node questdice-playtest.js run11.json target 7 , reroll NW,W
node questdice-playtest.js run11.json heart up
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll W
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck dice
node questdice-playtest.js run11.json take 2 better , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll W,S
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck power
node questdice-playtest.js run11.json take 3 better , roll
node questdice-playtest.js run11.json target 8 , reroll W
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll W
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck hero
node questdice-playtest.js run11.json take 1 better , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll W
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck dice
node questdice-playtest.js run11.json take 2 basic NW , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll W,E
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll N
node questdice-playtest.js run11.json reroll N
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll E,SE
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck dice
node questdice-playtest.js run11.json take 2
node questdice-playtest.js run11.json deck hero
node questdice-playtest.js run11.json take 1 best , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck power
node questdice-playtest.js run11.json take 2 better , roll
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json reroll S
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck dice
node questdice-playtest.js run11.json take 3 , roll
node questdice-playtest.js run11.json reroll NW,NE
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll W
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll E
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json lock
node questdice-playtest.js run11.json deck dice
node questdice-playtest.js run11.json take 1 better , roll
node questdice-playtest.js run11.json target 15 , reroll NE
node questdice-playtest.js run11.json reroll SE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json heal , heal
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json power strike
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW,W
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json heal , heal , heal
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll NW,NE
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json heal , heal , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run11.json reroll NE
node questdice-playtest.js run11.json lock , roll
node questdice-playtest.js run11.json reroll SE,N
node questdice-playtest.js run11.json reroll NW
node questdice-playtest.js run11.json power shieldup
node questdice-playtest.js run11.json lock

```

### Run 12

```
node questdice-playtest.js run12.json new 303 , roll
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json reroll N
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck dice
node questdice-playtest.js run12.json take 1 basic NW , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll E,S
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck dice
node questdice-playtest.js run12.json take 3 better NE , roll
node questdice-playtest.js run12.json reroll W
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json heal , heal
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck power
node questdice-playtest.js run12.json take 1 better , roll
node questdice-playtest.js run12.json reroll N
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll N
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json heal , heal
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck hero
node questdice-playtest.js run12.json take 3 better , roll
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json reroll W
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck dice
node questdice-playtest.js run12.json take 1 better SE , roll
node questdice-playtest.js run12.json reroll N
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json reroll N
node questdice-playtest.js run12.json target 6 , heal , power strike
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck dice
node questdice-playtest.js run12.json take 1 basic SW , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll W
node questdice-playtest.js run12.json power strike , heal
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll NE
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck power
node questdice-playtest.js run12.json take 1 better , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll W
node questdice-playtest.js run12.json power strike , power dressing
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json power strike , power cleave
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck hero
node questdice-playtest.js run12.json take 1 , roll
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json power cleave , power dressing
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json power strike , power cleave
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck dice
node questdice-playtest.js run12.json take 2 better , roll
node questdice-playtest.js run12.json reroll W
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll NE
node questdice-playtest.js run12.json reroll SE
node questdice-playtest.js run12.json power strike , power dressing
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll NE
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json power cleave , heal , heal
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck dice
node questdice-playtest.js run12.json take 1 better , roll
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json reroll SE
node questdice-playtest.js run12.json power cleave , heal , heal
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json deck power
node questdice-playtest.js run12.json take 1 better , roll
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json power cleave , heal
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll SE
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck hero
node questdice-playtest.js run12.json take 3 better , roll
node questdice-playtest.js run12.json reroll W
node questdice-playtest.js run12.json reroll S
node questdice-playtest.js run12.json power cleave , power dressing
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json deck dice
node questdice-playtest.js run12.json take 2 , roll
node questdice-playtest.js run12.json reroll E
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json power cleave , power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll N
node questdice-playtest.js run12.json power dressing , heal , heal
node questdice-playtest.js run12.json power cleave
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll NE
node questdice-playtest.js run12.json power dressing , power strike
node questdice-playtest.js run12.json lock , roll
node questdice-playtest.js run12.json reroll SW
node questdice-playtest.js run12.json reroll N
node questdice-playtest.js run12.json power dressing
node questdice-playtest.js run12.json lock
node questdice-playtest.js run12.json deck dice
node questdice-playtest.js run12.json take 2
node questdice-playtest.js run12.json deck power
node questdice-playtest.js run12.json take 1 better strike , roll
node questdice-playtest.js run12.json reroll NW
node questdice-playtest.js run12.json reroll NE
node questdice-playtest.js run12.json power secondwind
node questdice-playtest.js run12.json lock

```
