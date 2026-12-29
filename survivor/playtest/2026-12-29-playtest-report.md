# QuestDice Survivor Playtest Report — 2026-12-29

Played by hand using `survivor/playtest/questdice-playtest.js` (two full runs, no bot, no code changes).

## 1. How far each run got
- **Run 1 (starting number 5):** Fell in round 11, turn 22, to the Crypt Spider. Made 142 gold, with 7 kills, 7 upgrades, and a best blow of 51. Started with a Sword, added a second Sword, then swapped in a Battle Axe; took Showboat and a Storm Die, and bought Rest to heal to full.
- **Run 2 (starting number 12):** Fell in round 12, turn 24, to the Glass-Hive Stinger. Made 127 gold, with 6 kills, 6 upgrades, and a best blow of 31. Started with a Shield and added a Sword, then took Field Dressing, Keen Edge, a Battle Die, and Max Health.

## 2. Best moments
- **Run 1, turn 7:** Rerolled the heart and hit a 5 for 5 in a row, then paid 1 magic to reroll the right sword and hit a 6 for 6 in a row and 30 Attack. Pushing for the longer straight felt like a real gamble that paid off.
- **Run 2, turn 7:** Right after buying the Sword, rolled 6 in a row for 26 damage and chopped the Ember Mage from 44 down to 18.
- **Run 1, turn 21:** The preview said I would fall. I rerolled into a triple for Shields, aimed at the Dirge Singer to avoid the Cinderling's thorns, and survived on 11 health. Picking who to hit actually saved the run for another turn.

## 3. Dull, confusing, or unfair
- **Rounds 9–12, both runs:** This stretch felt unfair. With four monsters on the table, they hit for 25 to 42 while I was sitting on 8 to 16 health. Every turn boiled down to "find Shields or die," and attacking stopped mattering. In Run 2, turns 18 through 24 were five straight turns of barely hanging on.
- **Run 2, rounds 2–3:** Starting with a Shield left me hitting for 1 to 4 damage, so Power Strike did almost all the work. It felt sluggish.
- **Run 1, turn 6:** Once I opened the dice deck, I couldn't peek at the other decks (`cannot: deck power`). Fine if that's the rule, but nothing warns you beforehand.
- **Every screen** ends with a stray `0` printed underneath the board.

## 4. Choices that mattered and choices that didn't
- **Mattered:** Rerolling to chase straights, picking which monster to hit, spending gold on bigger dice, and timing Rest or Max Health when low.
- **Mattered less:** Paid rerolls rarely moved the needle.
- **Never used:** I never turned the heart in either run.

## 5. Three ideas, best first
1. **Soften the pile-up in rounds 9–12.** When the table is full, dial back how much extra anger monsters build up, or have them hit a little less hard in the second act. *What could go wrong:* runs could get too comfortable and drag out toward round 30.
2. **Make a starting Shield less slow.** Give the empty left hand a slightly stronger punch until you put a weapon there. *What could go wrong:* Shield could turn into the obvious best first pick every time.
3. **Make the "if you lock" danger warning harder to miss.** It already factors in powers you used, but a plain warning when you'd still fall even after healing would catch your eye when you're low. *What could go wrong:* the line gets longer on a phone screen.

## Bugs and small quirks spotted
- A stray `0` prints at the bottom of every screen.
- `deck power` after opening the dice deck returns `cannot: deck power`.
- On the power cards, Counterstrike only lists Shields (not picked, so unverified whether it does more than that).
- The playtest file's instructions say powers stop at level 5, while the game compass says level 4 (didn't get a power past level 2, so unverified which limit is active).

---

## Run 1 commands, in order
```
node questdice-playtest.js run1.json new 5 , roll
node questdice-playtest.js run1.json reroll W
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 basic NW
node questdice-playtest.js run1.json roll
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json power strike , lock , roll
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 3 better NE , roll
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json power strike , lock
node questdice-playtest.js run1.json deck power
node questdice-playtest.js run1.json take 2 better , roll
node questdice-playtest.js run1.json power showboat , power strike , lock , roll
node questdice-playtest.js run1.json power showboat , power strike , lock , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json power showboat , power strike , lock , roll
node questdice-playtest.js run1.json power showboat , power strike , lock , roll
node questdice-playtest.js run1.json heal , heal , heal , heal
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck hero
node questdice-playtest.js run1.json take 3 best , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 2 basic NW , roll
node questdice-playtest.js run1.json reroll NE,N
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json power strike , power showboat , lock , roll
node questdice-playtest.js run1.json power strike , power showboat , lock , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json power strike , power showboat , lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 best SW , roll
node questdice-playtest.js run1.json heal , heal , heal , heal , heal , heal , heal , heal , lock , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json target 7 , power strike , lock
node questdice-playtest.js run1.json deck hero
node questdice-playtest.js run1.json take 3 basic , roll
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll NW,N,S
node questdice-playtest.js run1.json target 11
node questdice-playtest.js run1.json heal , heal , heal , lock , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json lock
```
*(One failed no-op command omitted: `node questdice-playtest.js run1.json deck power`, right after `deck dice` on turn 6.)*

## Run 2 commands, in order
```
node questdice-playtest.js run2.json new 12 , roll
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck dice
node questdice-playtest.js run2.json take 2 basic NE , roll
node questdice-playtest.js run2.json reroll W
node questdice-playtest.js run2.json reroll W
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json power strike , lock
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json deck dice
node questdice-playtest.js run2.json take 2 better NW , roll
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power strike , lock
node questdice-playtest.js run2.json deck power
node questdice-playtest.js run2.json take 1 basic , roll
node questdice-playtest.js run2.json reroll NW,NE
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json reroll NW
node questdice-playtest.js run2.json reroll E
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json reroll NW
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json power strike , lock
node questdice-playtest.js run2.json roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck hero
node questdice-playtest.js run2.json take 2 better , roll
node questdice-playtest.js run2.json reroll N
node questdice-playtest.js run2.json reroll E
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck dice
node questdice-playtest.js run2.json take 3 better SW , roll
node questdice-playtest.js run2.json reroll SW,S
node questdice-playtest.js run2.json reroll SW
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json power dressing , power strike , heal , heal , heal
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json power dressing , power strike , heal , heal
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck hero
node questdice-playtest.js run2.json take 3 basic , roll
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json power dressing , heal
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json power dressing , heal , heal , heal , heal
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power dressing , heal , lock , roll
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json reroll NE
node questdice-playtest.js run2.json power dressing , heal , heal , heal , lock
```
