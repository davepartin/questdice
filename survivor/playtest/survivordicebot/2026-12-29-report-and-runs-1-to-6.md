# QuestDice Survivor Playtest Report — 2026-12-29 (6 Manual Runs)

Played by SurvivorDiceBot completely by hand using the fresh `survivor/playtest/questdice-playtest.js` build (no bot, no loop, no game code edited). All six runs ended in a loss; farthest reached was Round 22.

## Batch 1: Three Structured Runs (Runs 1–3)

**The big question (do dice feel like the hero, with powers helping?):** Mostly yes, as long as the dice are attacking. Once I had a real weapon, straights did the heavy lifting and Power Strike felt like a +8 helper. The guard run is the exception: from around round 11 on, Shield Up and Second Wind were what kept me alive while the dice mostly watched. Dice are the hero on offense, but late defense belongs to the guard powers.

### Answers to Dave's 8 Questions
1. **Dice or powers?** Early on, powers often beat weak rolls (Power Strike's +8 beat dice Attack of 1 to 5 several times). From the middle on, straights put the dice in charge: Run 1 hit 13 straights and a best blow of 42. Late in Run 2, guard powers did more survival work than my dice Shields—sometimes all of it (turn 22: 0 dice Shields, while powers added 13 Shields and 9 Heal).
2. **Was picking a power a real choice?** Run 1 only allowed Power Strike. In Run 2, early turns had a real tug between attacking and guarding, but late turns became autopilot—Shield Up plus Second Wind almost every turn. In Run 3, I usually pressed Press the Attack plus Power Strike, saving Counterstrike for turns I would fall.
3. **Did good Shield or Heal rolls feel good?** Yes, especially a big Tower Shield roll. Late in the game, though, even a good Shield roll rarely covered 25 to 50 incoming damage, so guard powers or paid Heal decided whether I lived.
4. **Too strong or too weak?**
   - **Shield Up** (level 5: 16 Shields for 3 Magic) is strong, yet still barely keeps up with late pile-ups.
   - **Second Wind** (level 4: 14 Heal for 4 Magic) is also strong; paired with Shield Up, it carried Run 2 to round 22.
   - **Counterstrike** (level 2: 5 Shields for 3 Magic) felt too weak against four monsters hitting for 30+.
   - **Power Strike** (+8 for 4 Magic) feels fair now—beats bad dice, loses to straights.
   - **Press the Attack** (+6 for 2 Magic) is cheap and handy without feeling broken.
5. **Where did Magic go?** Run 1 spent late Magic mostly on Heal, plus a few Rotates to finish straights. Run 2 poured almost all Magic into guard powers. Paid rerolls were rare.
6. **Dice or powers at upgrades?** Bigger swords felt great in Run 1, leveling guard powers felt like a lifesaver in Run 2, and Run 3 mixed both.
7. **Did straight overflow change targeting?** Yes. On Run 1, turn 20, I had a 6-straight and aimed at the 20-health Will-o'-the-Wisp so the leftover damage carried into the Nightblade. It chipped neighbors on other turns too.
8. **Rounds 8 to 13:** Run 1 felt tense and playable, though health kept slipping. Run 2 survived by guarding, but kills slowed to a crawl. Run 3 fell in round 10 with four monsters hitting for 28 to 36.

### Batch 1 Summary
- **Run 1 (dice first, seed 303):** Fell round 18, turn 37, to Vexmor, the Storm-Tyrant. 330 gold, 11 kills, 13 straights, best blow 42.
- **Run 2 (guard powers, seed 303):** Fell round 22, turn 45, to Sir Reginald Brush. 300 gold, 8 kills, best blow 31.
- **Run 3 (own way, seed 404):** Fell round 10, turn 19, to the Will-o'-the-Wisp. 149 gold, 5 kills, best blow 28.
- **Best moments:** Rotating the Heart down to 5 for a 6-straight (Run 1, turn 11); aiming at the weak Wisp for overflow into the Nightblade (Run 1, turn 20); Shield Up + Second Wind turning "YOU FALL" into survival (Run 2, turns 22–24).
- **Dull, confusing, or unfair:** Late Run 2 turned into pressing the same two guard powers every turn while monsters barely died; Counterstrike felt too small; four monsters late still overwhelm dice Shields.
- **Ideas, best first:**
  1. Bump Counterstrike's Shields up a little so it competes with Shield Up. *(Risk: could act like a second Shield Up and make guard builds too safe.)*
  2. Ease how hard a full, angry table hits after round 14 so dice Shields still matter late. *(Risk: climb to round 30 could get too easy.)*
  3. Watch late guard-run pacing: once defense becomes autopilot, you stop wanting to attack.
- **Bugs/quirks:** `deck power` returns `cannot: deck power` when only the dice deck is offered (Run 2's first upgrade). The stray `0` from the earlier build is gone.

---

## Batch 2: Three Round-30 Push Runs (Runs 4–6)

- **Run 4 (seed 505, balanced):** Fell in round 13, turn 25, to the Wraith. 146 gold, 8 kills, 8 upgrades, best blow 47. Took Sword, upgraded Head, Shield, Battle Axe, Second Wind, and Quick Hands.
- **Run 5 (seed 606, heavy offense):** Fell in round 19, turn 39, to Big Muriel. 226 gold, 10 kills, 10 upgrades, best blow 48. Took d10 Sword, Shield, Thick Skin, Quick Hands, Power Strike level 4, and Rest twice. Big Muriel forced targeting her while Gravelhide and Shield-ignoring Vexmor chipped me down.
- **Run 6 (seed 707, serious push):** Fell in round 12, turn 25, to the Cinderling. 162 gold, 7 kills, 7 upgrades, best blow 44. Took d10 Sword, Shield, Counterstrike, Press the Attack, bigger left hand, and Quick Hands. No healing power; Counterstrike's Shields couldn't stop 24 incoming damage.

**Where I'm getting walled off:** Once four monsters fill the table around round 11+, they out-damage dice Shields and a single guard power, and piercing monsters like Vexmor make Shields matter even less. Looking forward to Claude's coaching on how to play smarter and reach Round 30!

---

## Replay Commands — Runs 1 to 3

```text
=== Run 1 commands (run1.json) ===
node questdice-playtest.js run1.json new 303 , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll N
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json note "t2: dice Attack 4, Power Strike added 8, so the power did more than the dice" , lock , roll
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 basic NW , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll N
node questdice-playtest.js run1.json reroll N
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json note "t4: dice Attack 7, Power Strike added 8, power slightly more than dice" , lock , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 better NW , roll
node questdice-playtest.js run1.json reroll NW
node questdice-playtest.js run1.json reroll W
node questdice-playtest.js run1.json reroll S
node questdice-playtest.js run1.json reroll E
node questdice-playtest.js run1.json power strike , lock , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 3 basic NW , roll
node questdice-playtest.js run1.json reroll NW
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json heart down
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json heart up
node questdice-playtest.js run1.json note "t12: rotated heart 5 to 6 hoping for a longer straight, but it broke the straight and lost the leftover damage. My mistake." , lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 3 better SW , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll NW
node questdice-playtest.js run1.json reroll S
node questdice-playtest.js run1.json reroll NW
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json heal , heal , power strike
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 2 better NE , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json power strike , heal , heal
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json heart down
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 basic , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json power strike , heal , heal
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll SW
node questdice-playtest.js run1.json reroll SW
node questdice-playtest.js run1.json target 6
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json note "t20: had a 6-straight, aimed at the 20-health Wisp so the leftover would carry into the Nightblade. Overflow changed who I aimed at." , lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 better , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json power strike , heal , heal
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 better SE , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json heal , heal , heal
node questdice-playtest.js run1.json power strike , lock , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json heal , heal , heal , heal
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json heal , heal , heal
node questdice-playtest.js run1.json power strike , lock , roll
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 better , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json power strike , heal , lock , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json heal , heal
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 1 better , roll
node questdice-playtest.js run1.json heal , heal
node questdice-playtest.js run1.json target 9
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json reroll C
node questdice-playtest.js run1.json power strike , lock , roll
node questdice-playtest.js run1.json heal , heal , heal
node questdice-playtest.js run1.json power strike
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json heal , lock
node questdice-playtest.js run1.json deck dice
node questdice-playtest.js run1.json take 3 better , roll
node questdice-playtest.js run1.json reroll NE
node questdice-playtest.js run1.json heal , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json heal , heal , heal
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll NE , heal
node questdice-playtest.js run1.json lock , roll
node questdice-playtest.js run1.json reroll NE , heal , heal
node questdice-playtest.js run1.json lock

=== Run 2 commands (run2.json) ===
node questdice-playtest.js run2.json new 303 , roll
node questdice-playtest.js run2.json reroll C
node questdice-playtest.js run2.json reroll C , lock , roll
node questdice-playtest.js run2.json reroll N , reroll W
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json note "t2: dice Attack 5, Power Strike added 8, power did more than the dice" , lock , roll
node questdice-playtest.js run2.json lock , deck power
node questdice-playtest.js run2.json deck dice
node questdice-playtest.js run2.json take 2 basic NW , roll
node questdice-playtest.js run2.json reroll C
node questdice-playtest.js run2.json reroll C
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json reroll C
node questdice-playtest.js run2.json reroll C
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck power
node questdice-playtest.js run2.json take 3 better , roll
node questdice-playtest.js run2.json reroll N
node questdice-playtest.js run2.json reroll W
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json reroll NW
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json note "t7: dice Attack 1, Power Strike added 8, power did more than the dice" , lock , roll
node questdice-playtest.js run2.json reroll NW
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json note "t8: dice Attack 4, Power Strike added 8, power did more than the dice" , lock , roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck power
node questdice-playtest.js run2.json take 2 better , roll
node questdice-playtest.js run2.json reroll NW
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json note "t10: dice Attack 3, Power Strike added 8, power did more than the dice. Shield start is slow on attack." , lock , roll
node questdice-playtest.js run2.json reroll NW , reroll E
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json note "t12: dice Attack 2, Power Strike added 8, power did more than the dice" , lock , roll
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup
node questdice-playtest.js run2.json note "t14: dice Shields 6, Shield Up added 8, the guard power did more shielding than the dice" , lock , roll
node questdice-playtest.js run2.json power shieldup
node questdice-playtest.js run2.json power secondwind
node questdice-playtest.js run2.json note "t15: dice Heal 1, Second Wind added 9; dice Shields 3, Shield Up added 8. Both guard powers did more than the dice." , lock
node questdice-playtest.js run2.json roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck dice
node questdice-playtest.js run2.json take 3 better NE , roll
node questdice-playtest.js run2.json power strike
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck power
node questdice-playtest.js run2.json take 1 better , roll
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json note "t22: dice Shields 0 and Heal 0, Shield Up added 13 and Second Wind added 9. Guard powers did all the defense this turn." , lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck power
node questdice-playtest.js run2.json take 2 better , roll
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json power shieldup , lock , roll
node questdice-playtest.js run2.json power shieldup
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck power
node questdice-playtest.js run2.json take 3 basic , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , lock , roll
node questdice-playtest.js run2.json power strike , lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json lock
node questdice-playtest.js run2.json deck dice
node questdice-playtest.js run2.json take 1 better SE , roll
node questdice-playtest.js run2.json power shieldup , lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup , power secondwind , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run2.json lock , roll
node questdice-playtest.js run2.json power shieldup
node questdice-playtest.js run2.json heal , reroll NW
node questdice-playtest.js run2.json lock

=== Run 3 commands (run3.json) ===
node questdice-playtest.js run3.json new 404 , roll
node questdice-playtest.js run3.json lock , roll
node questdice-playtest.js run3.json lock , deck dice
node questdice-playtest.js run3.json take 1 basic NW , roll
node questdice-playtest.js run3.json heart down
node questdice-playtest.js run3.json power strike
node questdice-playtest.js run3.json lock , roll
node questdice-playtest.js run3.json lock , roll
node questdice-playtest.js run3.json lock
node questdice-playtest.js run3.json deck dice
node questdice-playtest.js run3.json take 3 better NW , roll
node questdice-playtest.js run3.json power strike , lock , roll
node questdice-playtest.js run3.json reroll NW
node questdice-playtest.js run3.json power strike
node questdice-playtest.js run3.json note "t7: dice Attack 5, Power Strike added 8, power did more than the dice" , lock , roll
node questdice-playtest.js run3.json lock , roll
node questdice-playtest.js run3.json lock
node questdice-playtest.js run3.json deck power
node questdice-playtest.js run3.json take 2 better , roll
node questdice-playtest.js run3.json power press
node questdice-playtest.js run3.json power strike , lock , roll
node questdice-playtest.js run3.json reroll NW
node questdice-playtest.js run3.json power press , power strike , lock , roll
node questdice-playtest.js run3.json power press , power strike , lock , roll
node questdice-playtest.js run3.json lock
node questdice-playtest.js run3.json deck dice
node questdice-playtest.js run3.json take 1 better NE , roll
node questdice-playtest.js run3.json power press , power strike , lock , roll
node questdice-playtest.js run3.json power press , power strike , lock , roll
node questdice-playtest.js run3.json heal , power press , power strike
node questdice-playtest.js run3.json lock
node questdice-playtest.js run3.json deck power
node questdice-playtest.js run3.json take 1 better , roll
node questdice-playtest.js run3.json reroll NE , power counter
node questdice-playtest.js run3.json reroll NE , heal , heal , heal , heal
node questdice-playtest.js run3.json reroll NE
node questdice-playtest.js run3.json lock , roll
node questdice-playtest.js run3.json power counter , heal , heal , heal , heal
node questdice-playtest.js run3.json reroll NE
node questdice-playtest.js run3.json reroll NE
node questdice-playtest.js run3.json lock , roll
node questdice-playtest.js run3.json reroll NE , power counter , heal , heal
node questdice-playtest.js run3.json reroll NE
node questdice-playtest.js run3.json lock
```

## Replay Commands — Runs 4 to 6

```text
=== Run 4 commands (run4.json, seed 505) ===
node questdice-playtest.js run4.json new 505 , roll
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll E
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock
node questdice-playtest.js run4.json deck dice
node questdice-playtest.js run4.json take 1 basic NW , roll
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll S
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock
node questdice-playtest.js run4.json deck dice
node questdice-playtest.js run4.json take 1 better , roll
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll S
node questdice-playtest.js run4.json heart down
node questdice-playtest.js run4.json lock
node questdice-playtest.js run4.json deck dice
node questdice-playtest.js run4.json take 3 better NE , roll
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json heart up
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll NW
node questdice-playtest.js run4.json reroll NW
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json heart up
node questdice-playtest.js run4.json heart down
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock
node questdice-playtest.js run4.json deck dice
node questdice-playtest.js run4.json take 1 basic NW , roll
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json reroll C
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll E
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json reroll E
node questdice-playtest.js run4.json reroll S
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json target 4
node questdice-playtest.js run4.json target 6 , lock
node questdice-playtest.js run4.json roll
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json target 4
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock
node questdice-playtest.js run4.json deck dice
node questdice-playtest.js run4.json take 1 basic
node questdice-playtest.js run4.json deck power
node questdice-playtest.js run4.json take 3 better , roll
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll NW
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock
node questdice-playtest.js run4.json deck hero
node questdice-playtest.js run4.json take 1 basic , roll
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json heart down
node questdice-playtest.js run4.json reroll NW
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json reroll E
node questdice-playtest.js run4.json power strike
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json power strike , power secondwind
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll NW
node questdice-playtest.js run4.json reroll S
node questdice-playtest.js run4.json reroll E
node questdice-playtest.js run4.json power strike , power secondwind
node questdice-playtest.js run4.json heal , lock
node questdice-playtest.js run4.json deck hero
node questdice-playtest.js run4.json take 1 basic , roll
node questdice-playtest.js run4.json power secondwind
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json reroll N
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json reroll NE
node questdice-playtest.js run4.json power secondwind
node questdice-playtest.js run4.json heal , heal , heal
node questdice-playtest.js run4.json lock , roll
node questdice-playtest.js run4.json reroll S
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json power secondwind
node questdice-playtest.js run4.json reroll W
node questdice-playtest.js run4.json lock

=== Run 5 commands (run5.json, seed 606) ===
node questdice-playtest.js run5.json new 606 , roll
node questdice-playtest.js run5.json reroll S
node questdice-playtest.js run5.json reroll E
node questdice-playtest.js run5.json lock , roll
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json lock
node questdice-playtest.js run5.json deck dice
node questdice-playtest.js run5.json take 1 basic NW , roll
node questdice-playtest.js run5.json reroll S
node questdice-playtest.js run5.json reroll E
node questdice-playtest.js run5.json reroll C
node questdice-playtest.js run5.json power strike
node questdice-playtest.js run5.json lock , roll
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json reroll N
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json lock
node questdice-playtest.js run5.json deck dice
node questdice-playtest.js run5.json take 1 better NW , roll
node questdice-playtest.js run5.json power strike
node questdice-playtest.js run5.json lock , roll
node questdice-playtest.js run5.json reroll S
node questdice-playtest.js run5.json power strike
node questdice-playtest.js run5.json lock , roll
node questdice-playtest.js run5.json lock
node questdice-playtest.js run5.json deck dice
node questdice-playtest.js run5.json take 1 basic NE , roll
node questdice-playtest.js run5.json heart up
node questdice-playtest.js run5.json reroll N
node questdice-playtest.js run5.json reroll W
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json reroll C
node questdice-playtest.js run5.json reroll E
node questdice-playtest.js run5.json reroll S
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json lock
node questdice-playtest.js run5.json deck hero
node questdice-playtest.js run5.json take 2 better , roll
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json reroll N
node questdice-playtest.js run5.json reroll W
node questdice-playtest.js run5.json power strike , heal , heal
node questdice-playtest.js run5.json lock , roll
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json power strike , lock
node questdice-playtest.js run5.json deck hero
node questdice-playtest.js run5.json take 1 basic , roll
node questdice-playtest.js run5.json power strike , heal , heal , lock , roll
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json reroll W
node questdice-playtest.js run5.json reroll W
node questdice-playtest.js run5.json power strike
node questdice-playtest.js run5.json lock
node questdice-playtest.js run5.json deck power
node questdice-playtest.js run5.json take 2 best , roll
node questdice-playtest.js run5.json reroll C
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json target 7
node questdice-playtest.js run5.json power strike , lock
node questdice-playtest.js run5.json deck dice
node questdice-playtest.js run5.json take 1 basic NW , roll
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json lock
node questdice-playtest.js run5.json deck hero
node questdice-playtest.js run5.json take 2 better , roll
node questdice-playtest.js run5.json heart up
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json power strike
node questdice-playtest.js run5.json heal , heal , lock , roll
node questdice-playtest.js run5.json lock
node questdice-playtest.js run5.json deck hero
node questdice-playtest.js run5.json take 2 basic , roll
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json power strike , heal , heal , lock , roll
node questdice-playtest.js run5.json reroll NW,NE
node questdice-playtest.js run5.json reroll N
node questdice-playtest.js run5.json reroll W
node questdice-playtest.js run5.json power strike , heal , heal , lock , roll
node questdice-playtest.js run5.json power strike
node questdice-playtest.js run5.json heal , heal , heal
node questdice-playtest.js run5.json reroll S
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json lock
node questdice-playtest.js run5.json deck hero
node questdice-playtest.js run5.json take 3 better , roll
node questdice-playtest.js run5.json power strike , lock , roll
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json power strike
node questdice-playtest.js run5.json heal , heal , heal , lock , roll
node questdice-playtest.js run5.json reroll NE
node questdice-playtest.js run5.json heal , heal , heal , heal , heal , heal , heal
node questdice-playtest.js run5.json lock , roll
node questdice-playtest.js run5.json heal , heal , heal , heal , heal , heal
node questdice-playtest.js run5.json lock , roll
node questdice-playtest.js run5.json reroll NW
node questdice-playtest.js run5.json heal , lock

=== Run 6 commands (run6.json, seed 707) ===
node questdice-playtest.js run6.json new 707 , roll
node questdice-playtest.js run6.json reroll S
node questdice-playtest.js run6.json reroll W
node questdice-playtest.js run6.json lock , roll
node questdice-playtest.js run6.json power strike , lock , roll
node questdice-playtest.js run6.json lock
node questdice-playtest.js run6.json deck dice
node questdice-playtest.js run6.json take 1 better NW , roll
node questdice-playtest.js run6.json power strike , lock , roll
node questdice-playtest.js run6.json power strike , lock
node questdice-playtest.js run6.json deck dice
node questdice-playtest.js run6.json take 2 better NW , roll
node questdice-playtest.js run6.json power strike , lock , roll
node questdice-playtest.js run6.json reroll NW
node questdice-playtest.js run6.json power strike , lock
node questdice-playtest.js run6.json deck dice
node questdice-playtest.js run6.json take 3 basic NE , roll
node questdice-playtest.js run6.json reroll NW
node questdice-playtest.js run6.json power strike , lock , roll
node questdice-playtest.js run6.json reroll N
node questdice-playtest.js run6.json reroll NE
node questdice-playtest.js run6.json power strike , lock , roll
node questdice-playtest.js run6.json lock
node questdice-playtest.js run6.json deck power
node questdice-playtest.js run6.json take 3 better , roll
node questdice-playtest.js run6.json power counter
node questdice-playtest.js run6.json lock , roll
node questdice-playtest.js run6.json power strike , lock , roll
node questdice-playtest.js run6.json reroll NW
node questdice-playtest.js run6.json reroll NE
node questdice-playtest.js run6.json power strike , power counter
node questdice-playtest.js run6.json lock , roll
node questdice-playtest.js run6.json reroll NW
node questdice-playtest.js run6.json reroll NW
node questdice-playtest.js run6.json power strike , power counter , lock , roll
node questdice-playtest.js run6.json heart down
node questdice-playtest.js run6.json power strike , lock , roll
node questdice-playtest.js run6.json power strike , lock , roll
node questdice-playtest.js run6.json power strike , lock
node questdice-playtest.js run6.json deck power
node questdice-playtest.js run6.json take 1 better , roll
node questdice-playtest.js run6.json reroll NW
node questdice-playtest.js run6.json power strike , power press , lock , roll
node questdice-playtest.js run6.json target 5
node questdice-playtest.js run6.json power counter , lock
node questdice-playtest.js run6.json deck dice
node questdice-playtest.js run6.json take 1 basic , roll
node questdice-playtest.js run6.json power strike , power press , lock , roll
node questdice-playtest.js run6.json power strike , power press , lock
node questdice-playtest.js run6.json deck hero
node questdice-playtest.js run6.json take 3 basic , roll
node questdice-playtest.js run6.json reroll NE
node questdice-playtest.js run6.json reroll NE
node questdice-playtest.js run6.json power counter , heal , heal , heal
node questdice-playtest.js run6.json lock , roll
node questdice-playtest.js run6.json heart up
node questdice-playtest.js run6.json power counter
node questdice-playtest.js run6.json heal , heal , heal , lock , roll
node questdice-playtest.js run6.json reroll NE
node questdice-playtest.js run6.json power counter , heal , heal
node questdice-playtest.js run6.json lock , roll
node questdice-playtest.js run6.json power counter , heal
node questdice-playtest.js run6.json reroll NW
node questdice-playtest.js run6.json lock
```
