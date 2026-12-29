# Coached runs, 2026-12-29

Played by hand from a fresh copy of the playtest file, following Claude's coaching. Nothing in GitHub was changed. Neither run reached the Ember Queen.

## The two runs

- **Run 7 (starting number 505):** Fell in **round 19, turn 39**, to Gravelhide, the Dire Bear. Gold made **343**. 12 kills, 13 upgrades, best blow 58, 5 straights. Build: Sword left, Sword right grown to d10, Battle Die and Magic Die in the talent corners, Magic Spring, Second Wind, Thick Skin, Rest, Power Strike level 2.
- **Run 8 (starting number 303):** Fell in **round 14, turn 28**, to The Lamp-Snuffer. Gold made **248**. 10 kills, 10 upgrades, best blow 49, 10 straights. Build: Sword left grown to d10, Shield right, Battle Die and Storm Die in the talent corners, Rest, Max Health, Power Strike level 2.

## What the coaching asked

### 1. Where each run stood

| Reaching round | Run 7 health | Run 7 monsters up | Run 7 beaten | Run 8 health | Run 8 monsters up | Run 8 beaten | Strong-run guide |
|---|---|---|---|---|---|---|---|
| 5 | 43/50 | 2 | 3 | 46/50 | 2 | 3 | 49 health, 1 or 2 up, 3 or 4 beaten |
| 8 | 38/50 | 3 | 5 | 29/50 | 3 | 5 | 49 health, 2 up, 6 or 7 beaten |
| 11 | 25/50 | 4 | 7 | 19/50 | 4 | 7 | 45 health, 2 or 3 up, 9 beaten |
| 14 | 24/50 | 4 | 9 | 21/50 | 4 | 10 | 48 health, 2 up, 12 beaten |
| 20 | did not reach | | | did not reach | | | 47 of 66, 3 up, 17 beaten |

Both runs were close to the guide at round 5, then fell behind on health and kills by round 8, and the table was full by round 11.

### 2. Which habits helped, and which felt wrong

**Helped most:**
- **Rerolling most turns.** I used free rerolls far more than in the earlier six runs. It found straights and turned weak swords into real hits.
- **Spending magic on Power Strike** early, and later on Heal when the preview said I would drop hard.
- **Buying Better** when I had 30 gold, and putting a talent die in both bottom corners.
- **Straight overflow.** Run 7, turn 23: a 6-straight killed the Nightblade and carried 32 damage into the Cinderling. Run 7, turn 28: a 7-straight killed the Wraith and carried 52 into Sir Reginald Brush. Run 8 did this too, with 10 straights.
- **Finishing the weakest monster** when I could choose, such as the Wisp at 9 health.

**Felt wrong or no fun:**
- Twice in run 7 I rotated the Heart onto the missing number, but the Heart itself was the 5 the straight needed. The straight broke. That is my mistake, not the game's. After that I only rotated the Heart when another die still showed its old number.
- Chasing one more number for a straight sometimes spent rerolls that could have been saved, and paid rerolls often missed.
- Late turns became "heal or die," which is not the loose slashing feel.

### 3. If the table filled up, was there any way back?

Only for a turn or two. Straight overflow and splash from the Storm Die in run 8 chipped neighbors, and Rest or Max Health bought a little time. It did not clear the table. Once four monsters were up and angry, incoming hits of 25 to 43 beat dice Shields, and healing only delayed the fall. Run 7 got out of one hole with Rest at 6 health, then fell four turns later. So the pile-up still looks like a real balance problem, not only a play mistake. The early gap is smaller than in the old runs, but it is still there: by round 8 both runs had 3 monsters up and only 5 beaten.

### 4. Did you reach the Queen?

No. Run 7 stopped in round 19. Run 8 stopped in round 14. I cannot say how the Queen fight felt.

## Rest of the report

**Best moments.** Run 7, turn 23, rotating the Heart from 5 to 6 while the Battle Die still showed 5, making a 6-straight and overflow. Run 7, turn 28, the 7-straight overflow into Sir Reginald. Run 8, turn 21, a straight finishing the Bone Soldier and carrying into Sir Reginald.

**Dull or unfair.** Rounds 13 to 19 in run 7, and rounds 12 to 14 in run 8, were survival turns. Big Muriel in run 7 forced me to hit her while three others kept swinging. Run 8's right-hand Shield made some rolls all Shields and no Attack.

**Choices that mattered:** rerolls, which monster to finish, Better upgrades, talent dice, and spending magic on Strike or Heal. **Mattered less:** paid rerolls that missed.

**Small ideas.**
1. Keep easing a full, angry table after round 14, because even coached play could not clear it. Risk: the road to round 30 gets too easy.
2. No new button. Risk of changing Rotate: none needed.

**Quirk.** On run 7's last turn, a `heal` failed because only 1 magic was left, so the later steps on that same line, including `lock`, did not happen. I locked with the next command. Those failed steps are in the list because I typed them.

## Commands, run 7, in order

```
node questdice-playtest.js run7.json new 505 , roll
node questdice-playtest.js run7.json reroll N
node questdice-playtest.js run7.json reroll E
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll W
node questdice-playtest.js run7.json reroll E
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json lock
node questdice-playtest.js run7.json deck dice
node questdice-playtest.js run7.json take 1 basic NW , roll
node questdice-playtest.js run7.json reroll E
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll C
node questdice-playtest.js run7.json reroll C
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json reroll C
node questdice-playtest.js run7.json lock
node questdice-playtest.js run7.json deck dice
node questdice-playtest.js run7.json take 1 better NE , roll
node questdice-playtest.js run7.json heart up
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll W,S
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json lock
node questdice-playtest.js run7.json deck dice
node questdice-playtest.js run7.json take 3 better NE , roll
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json heart up
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll S,N
node questdice-playtest.js run7.json reroll S
node questdice-playtest.js run7.json reroll N
node questdice-playtest.js run7.json reroll N
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll N
node questdice-playtest.js run7.json reroll S
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json reroll E
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll NW,NE
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json heal , heal , heal
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json lock
node questdice-playtest.js run7.json deck dice
node questdice-playtest.js run7.json take 1 better SW , roll
node questdice-playtest.js run7.json lock
node questdice-playtest.js run7.json deck dice
node questdice-playtest.js run7.json take 3 better , roll
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json heal , heal , lock , roll
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json reroll SW
node questdice-playtest.js run7.json power strike , lock , roll
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json reroll W
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json heal , heal , lock
node questdice-playtest.js run7.json deck dice
node questdice-playtest.js run7.json take 1 better SE , roll
node questdice-playtest.js run7.json reroll SE
node questdice-playtest.js run7.json reroll SE
node questdice-playtest.js run7.json power strike , lock , roll
node questdice-playtest.js run7.json reroll NE,NW
node questdice-playtest.js run7.json reroll SW
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json heal , heal , heal , lock , roll
node questdice-playtest.js run7.json lock
node questdice-playtest.js run7.json deck hero
node questdice-playtest.js run7.json take 3 basic , roll
node questdice-playtest.js run7.json reroll SE
node questdice-playtest.js run7.json reroll SE
node questdice-playtest.js run7.json power strike , lock , roll
node questdice-playtest.js run7.json reroll E,NW
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json heal , heal , heal , heal , heal , heal , heal , heal , lock , roll
node questdice-playtest.js run7.json reroll W
node questdice-playtest.js run7.json heart up
node questdice-playtest.js run7.json reroll E
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json heal , heal , heal , heal , lock
node questdice-playtest.js run7.json deck dice
node questdice-playtest.js run7.json take 3 better , roll
node questdice-playtest.js run7.json reroll SW
node questdice-playtest.js run7.json reroll SW
node questdice-playtest.js run7.json power strike , heal , heal , heal , heal , lock , roll
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json heal , heal , heal , lock
node questdice-playtest.js run7.json deck power
node questdice-playtest.js run7.json take 1 better , roll
node questdice-playtest.js run7.json reroll NW,NE
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json power secondwind , power strike , heal , lock , roll
node questdice-playtest.js run7.json reroll SW,NE
node questdice-playtest.js run7.json reroll NE,SW
node questdice-playtest.js run7.json power strike , power secondwind
node questdice-playtest.js run7.json heal , heal , lock , roll
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json reroll SE
node questdice-playtest.js run7.json power strike
node questdice-playtest.js run7.json lock
node questdice-playtest.js run7.json deck hero
node questdice-playtest.js run7.json take 3 basic , roll
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json power strike , power secondwind , lock , roll
node questdice-playtest.js run7.json reroll NW,NE
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json power strike , power secondwind , heal , heal , heal , lock , roll
node questdice-playtest.js run7.json reroll NW,SW
node questdice-playtest.js run7.json reroll NW
node questdice-playtest.js run7.json power strike , lock , roll
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power strike , power secondwind , heal , heal , lock , roll
node questdice-playtest.js run7.json reroll NW,NE,SW
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power secondwind , power strike , heal , heal , heal
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll NW,E
node questdice-playtest.js run7.json power secondwind , heal , heal , heal , heal
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll NW,NE
node questdice-playtest.js run7.json reroll NW,NE,SW
node questdice-playtest.js run7.json reroll NW,NE
node questdice-playtest.js run7.json power secondwind , heal , heal , lock
node questdice-playtest.js run7.json deck hero
node questdice-playtest.js run7.json take 3 better
node questdice-playtest.js run7.json deck hero
node questdice-playtest.js run7.json take 1 basic , roll
node questdice-playtest.js run7.json reroll SE,W
node questdice-playtest.js run7.json power secondwind , heal , heal , lock
node questdice-playtest.js run7.json deck power
node questdice-playtest.js run7.json take 1 basic , roll
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power strike , lock , roll
node questdice-playtest.js run7.json reroll NW,NE
node questdice-playtest.js run7.json reroll NW,NE
node questdice-playtest.js run7.json power secondwind , heal , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run7.json lock , roll
node questdice-playtest.js run7.json reroll NE,SW
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json reroll NE,E
node questdice-playtest.js run7.json reroll NE,SW
node questdice-playtest.js run7.json reroll NE
node questdice-playtest.js run7.json power secondwind , power strike , heal , heal , heal , lock
node questdice-playtest.js run7.json lock
```

## Commands, run 8, in order

```
node questdice-playtest.js run8.json new 303 , roll
node questdice-playtest.js run8.json reroll C
node questdice-playtest.js run8.json reroll C
node questdice-playtest.js run8.json lock , roll
node questdice-playtest.js run8.json reroll S
node questdice-playtest.js run8.json reroll S
node questdice-playtest.js run8.json power strike , lock
node questdice-playtest.js run8.json deck dice
node questdice-playtest.js run8.json take 1 basic NW , roll
node questdice-playtest.js run8.json reroll E,S
node questdice-playtest.js run8.json reroll E,NW
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json reroll NW
node questdice-playtest.js run8.json power strike , lock
node questdice-playtest.js run8.json deck dice
node questdice-playtest.js run8.json take 1 better NE , roll
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json reroll E
node questdice-playtest.js run8.json reroll C
node questdice-playtest.js run8.json power strike , lock
node questdice-playtest.js run8.json deck dice
node questdice-playtest.js run8.json take 1 better NW , roll
node questdice-playtest.js run8.json reroll NW,NE
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json reroll NW,NE
node questdice-playtest.js run8.json reroll NE
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json reroll NW,NE
node questdice-playtest.js run8.json reroll NW,NE
node questdice-playtest.js run8.json power strike , lock
node questdice-playtest.js run8.json deck dice
node questdice-playtest.js run8.json take 2 basic , roll
node questdice-playtest.js run8.json reroll E
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json reroll W,E
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json lock
node questdice-playtest.js run8.json deck dice
node questdice-playtest.js run8.json take 1 better SW , roll
node questdice-playtest.js run8.json reroll E,S
node questdice-playtest.js run8.json reroll S
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json reroll NW,W
node questdice-playtest.js run8.json reroll NW
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json target 6 , reroll W,NE
node questdice-playtest.js run8.json power strike , heal , heal , lock
node questdice-playtest.js run8.json deck dice
node questdice-playtest.js run8.json take 3 better SE , roll
node questdice-playtest.js run8.json reroll NW,SW
node questdice-playtest.js run8.json reroll NW,SW
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json lock
node questdice-playtest.js run8.json deck dice
node questdice-playtest.js run8.json take 2 better , roll
node questdice-playtest.js run8.json reroll E,NW
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json power strike
node questdice-playtest.js run8.json heal , heal , lock , roll
node questdice-playtest.js run8.json lock
node questdice-playtest.js run8.json deck hero
node questdice-playtest.js run8.json take 3 better , roll
node questdice-playtest.js run8.json reroll NW,SW
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json reroll E
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json lock
node questdice-playtest.js run8.json deck power
node questdice-playtest.js run8.json take 3 basic , roll
node questdice-playtest.js run8.json reroll NW,NE
node questdice-playtest.js run8.json reroll W,SE
node questdice-playtest.js run8.json power strike , heal , heal , heal , lock , roll
node questdice-playtest.js run8.json reroll NE
node questdice-playtest.js run8.json power strike , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run8.json lock
node questdice-playtest.js run8.json deck hero
node questdice-playtest.js run8.json take 3 better , roll
node questdice-playtest.js run8.json power strike , lock , roll
node questdice-playtest.js run8.json reroll NE,NW
node questdice-playtest.js run8.json reroll NE,NW
node questdice-playtest.js run8.json reroll NE,NW
node questdice-playtest.js run8.json reroll NE
node questdice-playtest.js run8.json lock
```
