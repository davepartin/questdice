# Playtest notes

Dave, here is what it is like to play, what I changed, and what I could not settle without you.

Two kinds of playing went into this. I played three runs by hand, thinking about every turn. Then a computer Knight played thousands of runs to check the numbers. The computer can say whether a game is even. It cannot say whether it is fun, so the first part matters most.

## The three runs I played

**Run one, on the old dice.** I played to round 23 and let the computer finish; it fell a few rounds later. The start was tense: three monsters and 18 health left by turn 5. Beating Sir Reginald on my very last magic die was wonderful. Then it went flat. From round 4 to round 17 there was never a second monster on the table. I had one good turn, then one dull turn to finish it off, over and over. Bigger dice even felt like a step backwards.

**Run two, on the new dice, before I changed any numbers.** I played to round 20 and let the computer finish. The new dice are much better. Growing feels good, because big dice make long runs of numbers. I got 1 to 9 on my last reroll and it was the best moment so far. But it was too easy. I was never in danger, monsters fell in one blow, and I reached round 20 with full health.

**Run three, on the new numbers, played by hand to the end.** I fell in round 22, on turn 44. This was the best of the three by a long way.

- There were usually two to four monsters, so *who do I hit?* was a real question nearly every turn.
- The Wisp, which only some numbers can hurt on some turns, made me play those turns completely differently.
- Once I left a monster on 1 health. Agony. Then Cleave's splash finished it the next turn.
- Once I needed only a 5 to make a huge run. Five tries, and it never came. That was gripping too.
- The last six turns were the best of all: block, or finish the small one, or hit the boss?
- Nothing felt unfair. Only a handful of turns played themselves.

Two honest notes. I made one slip near the end and rolled away a good set of threes, which may have cost me a turn. And I made a few small changes after this run (weapon symbols, and one monster made gentler), so nobody has played the very final numbers by hand.

## What I changed

- **Monsters have more health,** so they rarely fall in one turn, and there is usually company on the table.
- **Tougher monsters come at rounds 7, 13 and 19,** and the bosses are much tougher.
- **You start stronger,** with 50 health and 5 magic, so the first rounds teach you instead of beating you.
- **Bigger numbers on your body dice pay better.** An 8 is now 10 gold, and it feels like a jackpot.
- **Powers get cheaper as they improve,** so choosing powers first is now a fair way to play.
- **Keen Edge and Thick Skin** give 2, 4 or 6. At 1 they felt like nothing.
- **Weapon symbols are worth more,** so better metal is worth wanting.
- **Max Health can be taken five times.** Without a limit, one computer Knight reached 916 health and would not fall.

## How it plays now

| | Before | Now |
|---|---|---|
| Rounds in a middle run | 24 | 19 |
| Turns in a middle run | 45 | 38 |
| Monsters beaten from full health in one turn | 15 in 100 | 4 in 100 |
| Monsters beaten with a single attack, even if already hurt | 22 in 100 | 16 in 100 |
| Turns with only one monster on the table | 58 in 100 | 36 in 100 |
| Average round: careless, ordinary, careful | 9, 23, 32 | 8, 19, 24 |
| Average round: only Dice, only Power, only Hero cards | 19, 13, 14 | 16, 15, 14 |
| Average round: starting with Sword, Dagger, Axe, Staff | 23, 22, 23, 23 | 19, 18, 18, 18 |

Good play matters, a mix of cards beats any one kind, and no weapon is the right answer. Every run ended. The longest was 105 turns.

## What needs you

1. **Is it too hard or too easy for a real person?** This is my biggest doubt. The game is steep. If monsters had a fifth less health, the average run would be about 10 rounds longer; a fifth more, and it would be about 6 rounds shorter (200 runs each). A person who plays better or worse than my computer Knight will feel that. Please play three runs and tell me the rounds. All the monster health can be moved together.
2. **Are rounds 6 to 14 tense enough?** With good shields I was comfortable for a long stretch.
3. **Do the bosses arrive too suddenly?** Three turns after I first felt worried, I was gone.
4. **What should gold do at the end?** I fell with over 100 gold and nothing to spend it on. Very long runs pile up hundreds.
5. **Are the gold cards worth taking?** Fortune and the Gold Die are the weakest cards for the computer. It may just be bad at spending.

## Appendix: settings and sample sizes

- "Now" figures: 1,000 ordinary runs, 500 careless, and 400 for each other kind, starting at seed 710000. None of these seeds were used for tuning.
- "Before" figures: 400 runs each (200 careful), starting at seed 500000, with the same computer Knight and the earlier numbers.
- An average here can be off by about half a round either way, so the four starting weapons cannot be told apart. The monster shares can be off by a point or so.
- Careless: rerolls once and takes random cards. Ordinary: thinks a little and takes a mix of cards. Careful: thinks twice as long and plans its powers.
- Two figures miss their goals. Careless Knights are gone by round 5 in 8 runs of 100 (the goal was under 5; for ordinary Knights it is fewer than 1 in 100). And 16 in 100 monsters fall to a single attack when you count ones already hurt (the goal was 15).
- "With a single attack, even if already hurt" was the first way of counting. I added the full health count later, because the first one includes monsters already worn down by splash.
- Which monsters beat the Knight: most are between half and double a fair share for their level. The Wolf and the Dirge Singer are lower because they make the *others* hit harder. The first monsters beat so few Knights (20 in 1,000 runs) that their shares mean little.
- To repeat it: `node survivor/tools/sim.mjs 400 '{"play":"ordinary","seed":710000,"turns":3000}'`. To play by hand in the command line: `node survivor/tools/play.mjs`.
- `survivor/test/balance.test.mjs` is a quick alarm for big drifts. It will not notice small ones, such as a starting weapon 2 rounds too strong.

## Three dice to a reroll

Dave asked for the limit from the original game: a reroll takes three dice at most. At the same time a heart that lands on 5 or 6 began to pay its own number (it used to pay 4 for both), so that the number inside the symbol is always the truth. The same 150 runs, before and after, played by the ordinary computer Knight:

| | Early 10% | Middle | Late 10% | Average round | Turns |
|---|---|---|---|---|---|
| Before | 12 | 20 | 24 | 18.8 | 38 |
| After | 14 | 21 | 25 | 19.8 | 40 |

The two changes balance each other, so monster health stays as it was.

## One number, one colour

Dave, on his own phone: "why do we need two numbers on the dice?" Most faces said the same number twice. Now a white die pays its number in its colour, and the heart only adds its number to what shares its colour. The same 150 ordinary runs and 60 careful ones:

| | Early 10% | Middle | Late 10% | Average round |
|---|---|---|---|---|
| Ordinary, before | 14 | 21 | 25 | 19.8 |
| Ordinary, after | 11 | 20 | 24 | 18.9 |
| Careful, before | 21 | 25 | 34 | 25.0 |
| Careful, after | 14 | 24 | 31 | 24.4 |

Runs are about a round shorter for both, which is close to the noise in this many games. The clearer change is at the bottom: the unluckiest runs end sooner (round 14 to 11 ordinary, 21 to 14 careful, the careful figure from only 60 games). Nothing was retuned for it. Dave's phone gives the game 375 by 636 points, shorter than anything tested before; the fight, the cards, the how-to and the hold-down pages were checked at that size.

## Each part of the body has one job

Dave: "The head needs to be focused on defense. Like a helmet. The feet are magic and gold. The hands are for adding to weapons and strength." Before this all four body dice showed the same mix, and a hand paid twice: its number went to the weapon, and again in its own colour. Now each part has its own two colours and every die pays once.

Paying once made the Knight weaker (an ordinary run fell from about 19 rounds to 13), so two things changed with it. Magic comes back by 2 every turn, because only the feet find it now. Monster health moved by level: level 1 up 5%, level 2 down 2%, level 3 down 5%, level 4 down 3%. The same 150 ordinary and 60 careful runs:

| | Early 10% | Middle | Late 10% | Average round | Felled from full health in one turn |
|---|---|---|---|---|---|
| Ordinary, before | 11 | 20 | 24 | 18.9 | 8% |
| Ordinary, after | 13 | 20 | 25 | 19.3 | 6% |
| Careful, before | 14 | 24 | 31 | 24.4 | 10% |
| Careful, after | 20 | 24 | 31 | 24.5 | 8% |

A second set of fresh games agreed (ordinary 11, 20, 24, average 18.9; careful 16, 24, 37, average 25.4). Careless Knights last 8 rounds on average, and 9 in 100 are gone by round 5 (8 rounds and 11 in 100 before).

## Two powers that are always there

Dave: "We also need 2 always available powers to turn magic to health and also heart change center dice up one or down one." The original game has both: 2 magic for 3 health, as often as you like, and 3 magic to turn the heart once a round.

Healing kept its price. Turning the heart did not. After the rerolls one step of the heart helps on only 12 turns in 100, because it usually breaks a colour you already match. The computer Knight had to be taught to plan for it, the way a person would ("if I get two 4s I can step the heart to 4"). Then, over 100 runs each:

| Price of turning the heart | Used | Average round |
|---|---|---|
| 3 magic | 1 turn in 6 | 19.4 |
| 2 magic | 1 turn in 4 | 20.3 |
| 1 magic | 1 turn in 3 | 21.9 |

It costs 2: a real choice, and the same as healing. Both powers made the Knight stronger and one-turn kills more common (10%), so monster health went up 5% for levels 1 and 2 and 2% for level 4, and down 1% for level 3.

| | Early 10% | Middle | Late 10% | Average round | Felled from full health in one turn | Gone by round 5 |
|---|---|---|---|---|---|---|
| Ordinary, before | 13 | 20 | 25 | 19.3 | 6% | 0.7% |
| Ordinary, after | 14 | 21 | 25 | 19.6 | 7% | 0% |
| Careful, before | 20 | 24 | 31 | 24.5 | 8% | 0% |
| Careful, after | 13 | 26 | 42 | 26.5 | 7% | 0% |
| Careless, before | 6 | 8 | 11 | 8.1 | 0% | 9.3% |
| Careless, after | 7 | 9 | 12 | 9.1 | 0% | 1.3% |

A second set of ordinary games came out at 12, 20, 24, average 18.8. Beginners gain the most, because healing gives them something to lean on. Careful players range wider: planning pays off more, and the unluckiest of their 60 runs ended sooner.

## Matching symbols, and hands that are only strength

Dave: "The power of the hands is only the power of strength of that weapon... if there is no weapon, it is just the default blue for the right side and default red for the left side... the threes are magic, the twos are pierce, the one is health... it keeps rotating through those levels." Before this the head only healed or shielded, the feet only found magic or gold, and a hand holding a sword paid Pierce on its even numbers.

Now a hand's number always goes to its weapon in the weapon's colour, and the head and feet carry the heart's own first four symbols, round and round as the die grows. He says the head and feet are "just" for lining up threes and matching the heart. They still pay their own number too, as they do in the original game.

Two things moved to keep the runs the same length. The feet find magic about half as often, so 3 magic comes back a turn, not 2. Hands hit harder, so monster health went up: levels 1 to 4 by 10, 9, 3 and 2 in a hundred.

| | Before | Now |
|---|---|---|
| Ordinary (early, middle, late, average) | 14 / 21 / 25, 19.6 | 10 / 20 / 24, 18.2 (300 runs) |
| Careful | 13 / 26 / 42, 26.5 | 13 / 26 / 43, 27.2 |
| Careless | 7 / 9 / 12, 9.1 | 7 / 9 / 11, 9.0 |
| Monsters felled from full health in one turn | 7% | 6 to 7% |

## One white die, and a plain start

Dave: "The white dice should be the same in all 4 locations. But they do different things... The hands add to the weapons. You should start with a basic sword in top left and basic shield in top right... Help player understand hands and dice." Before this the hands wore red or blue numbers with no symbol, the sword never rolled a 2 or a 4, and the Knight had no shield at the start.

Now one white die sits in all four places, the sword and shield are plain four-sided dice, and extras wait until round 7. Because a hand keeps its symbol, the heart can match it too. Everyone rolls three the same or a long run more often, about once a turn (it was two turns in three).

Smaller weapons make the Knight weaker at first and the shield makes the start safer, so monster health came down by 9 in a hundred, on all of them:

| | Before | Now |
|---|---|---|
| Ordinary (early, middle, late, average) | 10 / 20 / 24, 18.2 | 12 / 21 / 26, 19.8 (130 runs) |
| Careful | 13 / 26 / 43, 27.2 | 17 / 26 / 45, 28.5 (45 runs) |
| Careless | 7 / 9 / 11, 9.0 | 8 / 11 / 14, 11.3 (120 runs) |
| Monsters felled from full health in one turn | 6 to 7% | 2% |
| Careless Knights gone by round 5 | 1.3% | 0% |

The start is gentler on a new player, a monster hardly ever falls to one blow, and good play still goes much further.

## Heart 5 is defense, heart 6 is attack

Dave: "Heart 5 helps defense dice and heart 6 helps attack dice. Work this out. Clean and fun. You can upgrade size of hands or dice or switch to 2 swords or we can make one side a defense on a dice."

The colour of the die decides: a 5 adds to every blue die, a 6 to every red one. White hands are left out on purpose. With four white dice, a 1, 2, 3 or 4 on the heart matches one of them on average, so each is worth about its own number, and a 5 or 6 that helps one weapon is worth exactly its own number. Counting the hands too would have made 5 and 6 worth twice as much as anything else on the die.

Three directions come with it, from the first Dice card: bigger, a trade for a second sword (and back), or a side that does both. The old gold on the sword and healing on the shield made way for that side, so there is no extra thing to learn; the Tower Shield heals instead of hitting.

| Computer Knight | Before | Now |
|---|---|---|
| Ordinary (early, middle, late, average) | 12 / 21 / 26, 19.8 (130 runs) | 12 / 22 / 27, 20.9 and 11 / 21 / 27, 20.0 (130 runs each) |
| Ordinary, starting with two swords | | 17 / 22 / 28, 22.7 (130 runs) |
| Careful | 17 / 26 / 45, 28.5 (45 runs) | 17 / 25 / 52, 29.3 (50 runs) |
| Careless | 8 / 11 / 14, 11.3 (120 runs) | 8 / 11 / 14, 11.1 (120 runs) |
| Monsters felled from full health in one turn | 2% | 2 to 3%, with two swords 5% |

Two swords come out about two rounds ahead for this player when it has them from the start. Taken blind as a card, the trade is worth about one round less than the average card (give or take 0.8). So it is a style, not the answer. The longest ordinary run was 69 rounds; every run ended. The careless figure was measured just before Gold's top number stopped counting twice, which moved the ordinary average by half a round.

## Red sides and blue sides

Dave: "The balance is heart die +2 for heart roll 1-4. Heart 5-6 is +4 to defense and attacks. A weapon can have blue and red sides but offense has more red sides than blue. You can make the weapons balanced and make sense. Colors and sizes. And even add bonus icons as the game builds."

Every side of every weapon counts now; the numbers a special weapon could never roll are gone, and its mix of colours is its character instead. The side that did both (red and blue at once) is gone too. A flat +2 or +4 made the Knight weaker and the extra sides made it stronger, and the two cancelled out: monsters are unchanged.

| Ordinary Knight, starting with | Average round |
|---|---|
| Sword and Shield | 20.6 (130 runs) |
| Dagger and Shield | 20.5 (90 runs) |
| Battle Axe and Shield | 20.7 (90 runs) |
| Staff and Shield | 20.7 (90 runs) |
| Sword and Tower Shield | 22.2 (90 runs) |
| Two Swords | 23.0 (90 runs, other seeds) |

These started without icons. Careful Knights averaged 32.3 (50 runs; the best games run past 55 rounds) and careless ones 11.1 (120 runs). About 2 monsters in 100 fall from full health in one turn. Taken blind (260 runs), no Dice card is worth more than about a round either way. After that the Tower Shield's icon went from 6 to 5 and the Sword's gold from 7 to 8.

## Starting with nothing

Dave: "What if when you start brand new you don't start with anything, you just start with your hands, your head, and your feet, and the heart... you don't need to show another small little pop-up explainer... we should call it Cleave 1, Cleave 2, Cleave 3, Cleave 4."

The first opponent is a Training Dummy with 25 health and no clock. An ordinary Knight knocks it down in about two turns, a careless one in three. Then comes a weapon, left or right. The next few monsters have less health (55, 70 and 85 in a hundred), and the tougher decks open one round later, because everyone starts with less.

**One thing had to be fixed.** With a four-sided shield, choosing the Shield first cost about two and a half rounds, and eight for a careful Knight. Part of the first reading (four rounds) was the computer's own mistake: it threw the shield away for a bigger sword and left a hand bare. It now fills an empty hand first, as a person would. The rest was real, because Shields are wasted once every hit is stopped. So a shield starts as a d6:

| First weapon | Ordinary (220 runs each) | Careful (36 runs each) | Careless (150 runs each) |
|---|---|---|---|
| Sword | 21.7 | 31.6 | 10.3 |
| Shield | 22.5 | 31.1 | 10.3 |

A run is about as long as before (ordinary was 20 to 21, careful 32, careless 11), and nobody was gone by round 5. About 4 monsters in 100 fall from full health in one turn. Careful figures come from few games and can be off by three rounds or so.

## Every white die pays, and who to hit first

Dave, after a whole run: "the number two should give you two pierce, the number three should give you three magic... the heart dice is what does the multiplier." And: "the magic max can be higher... maybe make it like 20." And: "Is there a reason in the game to choose which enemy to attack?"

**White dice.** Hands now pay their symbol as well as adding to the weapon. That made the Knight a good deal stronger (an ordinary run went from about 21 rounds to 31), so the monsters grew with it.

**Magic.** The same Knight, before the monsters grew, with a different limit on magic (60 runs each):

| Most magic you can hold | Ordinary run, average round |
|---|---|
| 10 | 30.7 |
| 15 | 46.9 |
| 20 | 54.7 |
| No limit | 72.4 |

So the limit stays, at 20. A run that began with 10 gets the extra room when it carries on.

**Monsters.** Health is up by about a quarter (23, 26, 25 and 20 in a hundred, by level). They start to hit harder from round 6 instead of 7, every 3 rounds instead of 4, and every round from 21 instead of 23. Where that landed:

| | Average round | |
|---|---|---|
| Ordinary | 21.8 to 22.1 | 150 runs |
| Careful | about 29 | 33 runs, can be off by three rounds |
| Careless | 10.6 | 100 runs |
| Sword first, Shield first | 20.8, 21.9 | 50 runs each |

Nobody was gone by round 5, and 1 or 2 monsters in 100 fall from full health in one turn. A player who never rerolls and never heals reaches round 6, as before.

**Who to hit.** The same Knight with the same cards, choosing in different ways (90 runs each):

| How it chooses | Average round |
|---|---|
| Thinks about each monster | 21.8 |
| Leaves it to the game (starts on the weakest, stays on it) | 20.3 |
| Always the biggest hitter | 17.8 |
| Always the most health | 14.4 |

So it matters, mostly because a monster you finish never hits back, and the game's own first choice is a good one. Making the traits stronger was tried and did not make choosing matter more. Letting the monster you attack hit back half as hard was tried as well: thinking was then worth about three rounds instead of two. That is not in the game.

## A 6 is for attack dice

Dave: "making the fist dice red with a 6 is odd, I think it would only be for attack dice." A 6 no longer helps a bare hand. An ordinary run is as long as before (22.7 rounds against 22.8, 50 runs each). The Training Dummy more often takes a third turn (34 runs in 100 instead of 12), and a Knight has just as much health at round 6 (300 runs each).

Two limits in `test/balance.test.mjs` were set closer to the true figure than 48 games can measure, and this change tipped them over. Bigger samples, before and after: ordinary 22.3 and 22.9 rounds on one set of 90 games, 21.9 and 21.2 on another; a hasty Knight with the Sword 16.2 and 17.0 on one set of 200, 15.5 and 16.0 on another. The game had not drifted, so the limits were widened (turns 46 to 52, hasty rounds 17 to 19).

## Trying out a big boss (not in the game yet)

Dave: "Maybe the monsters stop getting too hard and if you make it to the big boss or something at some level." Tried in a copy: at a set round the Ember Queen comes with extra health and harder hits, and nobody else comes until one of you falls.

| Boss | Player | Met it | Beat it | Turns in the boss fight |
|---|---|---|---|---|
| Round 20, 1.5 times the health | Ordinary | 70% | 63% | 4 |
| Round 20, 3 times | Ordinary | 70% | 30% | 7 |
| Round 20, 3 times | Careful (12 runs) | 92% | 50% | 7 |
| Round 25, 1.5 times, monsters level off after 21 | Ordinary | 38% | 20% | 4 |
| Round 25, 1.5 times, monsters level off after 21 | Careful (12 runs) | 58% | 50% | 4 |

40 runs each unless it says otherwise. A careless player never met the boss at round 20 (80 runs). A whole win takes about 47 turns at round 20 and 55 at round 25.

## What the choices are worth

Dave: "if you never reroll and just take the first roll, see how far you last?" Average round reached:

| Player | Round | Runs |
|---|---|---|
| First roll, lock in, no heart, healing, powers or aiming | 6.6 (best 9) | 400 |
| First roll, but uses heart and powers and picks a target | 12.1 | 300 |
| One reroll a turn | 18.1 | 100 |
| Both free rerolls, never a paid one | 23.2 | 70 |
| Ordinary | 22.5 | 120 |

And "do I roll for defense this turn or for attack?" Only the choice of rerolls changes (60 to 80 runs each):

| Rolls for | Round |
|---|---|
| Defense, always | 11.8 |
| A coin flip each turn | 19.5 |
| Attack, always | 20.4 |
| Defense when the hits coming are a quarter of your health, otherwise attack | 21.8 |
| A little of both | 22.5 |

## A big hit you can see coming (tried, not in the game)

Dave: "knowing the monsters were going to attack hard, then defense this round is a good decision." Tried in a copy: a monster that rolls the top number on its die hits double. That is about one turn in four. On those turns defense was clearly the better roll 19 to 27 times in 100, against about 9 on other turns, so single turns got closer. Whole runs did not: a player who covers the big hits first got no further than one who always attacks, and an ordinary run was up to 3 rounds shorter.

| Version | Always attack | Cover the big hits, then attack |
|---|---|---|
| Double, everything else 1 softer | 20.6 | 20.6 |
| The same, and stopping it completely makes the monster miss its next turn | 20.5 | 21.1 |
| Double, and stopping it completely makes your next attack on that monster double | 19.9 and 20.3 | 19.4 and 20.2 |

80 runs each, give or take 0.6. Triple hits were no better. A turn of attack brings the next upgrade closer, and that is worth more than the health a turn of defense saves. Two other ideas: a straight that can count as shields (Dave: straights always attack), and blocked hits striking back every time (some runs went past round 70).

## Double kills

Less than one a run (14 in 45 runs), with magic a little over half full at the time. Filling it makes an ordinary run a little longer: 22.9 before and 23.9 after on one set of 90 games, 22.9 and 23.1 on another. The limit on a middle run in `test/balance.test.mjs` was 23, which is where a middle run is, so it is now 26.

## Four players, two runs each

Four computer testers played by hand: a first-timer, a game designer, a puzzle lover and one on the real phone screen. They fell in rounds 14 and 23, or stopped still standing (rounds 13, 14, 25, 30, 30 and 40).

**All or most of them said:** the joy is in straights, turning the heart one step, and turns where you must block or kill. Rounds 10 to 20 have a sleepy stretch, one monster at a time. Magic is nearly always full early, so rerolls need no thought. From about round 20 the cards go stale: 56% of dice cards then swap out something you have, and in 22% of those picks all three do (45 runs), with no way to say no.

**Repaired:** a monster's card closed as the finger that opened it lifted; Lock in shrank and slid away after the last reroll; the game aimed for you at a monster attack passes through; "×2" beside a slam that was already doubled; the first straight's tip came late and covered the cheer; the web hid the number under it; "My dice" broke onto two lines; Quick Hands and Magic Spring, which say every turn, began a turn late.

**Tried in a copy, not in the game** (60 to 65 runs each, give or take 0.5 to 0.8, or 1.1 for the gold; sleepy = one monster and over 70% health, rounds 10 to 19):

| Change | Round | Turns | Sleepy turns |
|---|---|---|---|
| As it is | 22.7 and 22.4 | 45 | 42% and 36% |
| Half of leftover damage hits the next monster | 23.2 and 24.3 | 46 to 48 | 48% and 42% |
| All of it does | 24.8 | 49 | 50% |
| Clear the table from round 8 on, and two come | 20.4 | 38 | 11% |
| Two come, and all leftover damage carries over | 21.8 and 21.2 | 40 | 14% and 11% |
| Magic past the top becomes gold | 26.8, with some very long runs | 53 | 49% |
| 1 magic back each turn, not 3 (full in rounds 1 to 5: 32%, not 54%) | 18.1 | | |

**Then built** (Dave: "Do these"): two monsters come when you clear the table from round 8 on, all leftover damage carries on, the label names the number you are missing, and a "Keep my dice" card when all three would trade.

| Player | Round before | Round now | Turns | Sleepy turns |
|---|---|---|---|---|
| Ordinary (65 and 60 runs, then 60 and 60) | 22.7 and 22.4 | 22.1 and 21.6 | 45, now 41 | 42% and 36%, now 16% and 11% |
| Careful (20 and 22 runs, give or take 2.4) | 32.6 | 27.1 | 64, now 49 | 69%, now 19% |
| Hasty (120 and 120 runs) | 10.3 | 10.5 | 21, now 22 | 0% |

Damage carries on about 7 times a run, and through a second monster about once in seven runs. Two monsters from round 6 or 11 instead made little difference (21.9 and 22.9). No computer player reads the missing number, so what that label is worth is not measured.

## Grok's playtest (the version before those three)

Two runs by hand: fell in round 11 and in round 6. Best moments: three in a line that stopped a hit, a first straight, a last reroll. His three ideas, tried in a copy:

| Idea | Measured | In the game? |
|---|---|---|
| A talent die offered early (the game designer asked for it too) | One of the three dice cards is a talent until you hold one: first offered in round 3.2, not 4.3, and always by round 5 (it was 3 runs in 4). Runs last about as long: 22.1 and 21.6; for a player who takes the first one, 21.1 and 20.4, then 20.1 and 21.4 | Yes |
| Gentler anger when the table is full | 1 harder each time, not 2. Ordinary 22.1 and 21.9, then 21.7 and 21.7; hasty 10.6, then 11.7 (150 and 100 runs, give or take 0.2) | Yes |
| A Shieldbearer with less health | It already falls in 3 turns, like the rest of its level, and ends 3% of the hasty runs' meetings with it (the Razorback 30%). With 74 health, not 86: hasty 10.7 | No |

## Leftover damage, taken out again

Dave, after playing it: "part of the fun of the game is that you need to choose when to spend all of the damage ... even there's only five hit points left, I wanna go ahead and kill this monster to get him off the monster row ... it's not one giant hit point pile." The game designer among the four testers had said the same: leave wasted damage alone, it makes choices.

It cost nothing to remove (60 runs each, give or take 0.6): ordinary 21.3 and 21.2 with it, 21.0 and 21.4 without; hasty 11.8 and 11.6. Two monsters on a cleared table stands without it: sleepy turns 11% and 11%, against 46% and 41% when only ever one comes (rounds 23.0 and 23.8). Beginning at round 11 instead: 21.0 and 21.9, sleepy 17% and 16%.

## Round 30, and gold as the score

In the game now, with the gentler climb measured further down. The Ember Queen lands on everyone else, has 600 health, pierces, and hits 2 harder every turn. (135 runs for ordinary, 150 hasty, 8 careful.)

| Who plays | Round | Reach the Queen | Win |
|---|---|---|---|
| Hasty | 11.9 | 0% | 0% |
| Ordinary | 23.2 | 28% | 19% |
| Careful | 28.1 | 75% | 75% |

| The last fight | Win | Turns against her |
|---|---|---|
| Her and whoever is left, 465 health (120 runs) | 19% | 5 |
| Only her, 465 health | 23% | 4 |
| **Only her, 600 health** | **19%** | **5** |

Winners take about 55 turns, five of them against the Queen, and make about 850 to 1,300 gold (middle about 1,050). A few who fell made about 1,000, which is why a win ranks first whatever the gold. Finishing at round 35 instead was won 9% of the time in an earlier trial. The computer player does not go after gold; a person who does will make more.

## Magic you build up

Dave: "what if magic started at 0 and then you built it up. And then you got cards to use it", with 3 health for 2 magic, a heart turn at 4, and "a starter magic power that costs something worth using and standard". In the friends' first runs magic sat full at the end of 64 turns in 100 in rounds 1 to 9: they had plenty and nothing to spend it on.

Measured in a copy first, 300 ordinary runs each and 240 hasty ones, right to about 0.3 of a round:

| Rule | Ordinary | Hasty, gone by round 9 | Magic full in rounds 1 to 9 |
|---|---|---|---|
| Before: start with 8, heart turn 2, no power | round 23.7, 17% win | 14% | 39% |
| Start with 0, heart turn 4, still no power | round 22.7, 12% win | | 30% |
| The same, but only 2 magic a turn, with Power Strike | round 21.1, 5% win | | 13% |
| Nothing comes back at all, no power (90 runs) | round 16.0, 1% win | | 10% |
| **Start with 0, 3 a turn, heart turn 4, Power Strike 4 for 10** | **round 23.8, 17% win** | **2%** | **21%** |

So the climb is as hard as it was for someone who plays well, magic is spent instead of sitting there, and far fewer newer players fall at the wall in rounds 6 to 9. A careful player may win a little more (80% of 45 runs, it was 71%). The 3 magic that comes every turn has to stay: without it the game is eight rounds harder.

Every other power still earns its place beside Power Strike (90 runs each, that one and Power Strike only, right to about 0.6): Judgment 26.3, Rally Cry 26.2, Find the Gap 25.7, Press the Attack 25.3, Showboat 25.3, Cleave 25.0, Shield Up 24.4, Counterstrike 24.1, Field Dressing 23.8, Second Wind 22.7, and Power Strike alone 20.4. With every power but Judgment in the game an ordinary Knight gets as far as with it (24.3 both ways).

## No power you must have

Dave, on Judgment and Second Wind: "Those were essential for both of us. We need to make sure the magic powers are somewhat balanced. Not like you have to have this one or you die 6 rounds sooner." He was right. The two longest real runs both had Judgment, and in the real runs each use did about 45 damage, against 15 for Cleave, 8 for Find the Gap and 6 for Press the Attack.

An ordinary computer Knight with only one power in the game (90 runs each, give or take 0.4), measured with `tools/powers.mjs`:

| Only this power | Round before | Round now |
|---|---|---|
| Judgment | 24.8 | 20.8 |
| Cleave | 21.5 | 20.9 |
| Field Dressing (not changed) | 20.6 | 20.6 |
| Counterstrike (not changed) | 20.3 | 20.3 |
| Find the Gap | 18.7 | 20.6 |
| Shield Up | 18.5 | 20.4 |
| Second Wind | 18.5 | 19.2 |
| Press the Attack | 17.6 | 21.8 |
| Rally Cry | 16.6 | 20.1 |
| Showboat | 13.8 | 20.3 |
| No powers at all | 16.9 | 16.9 |

| Second Wind, and | Before | Now |
|---|---|---|
| Judgment | 25.8 | 22.5 |
| Cleave | 23.2 | 21.7 |
| Find the Gap | 18.8 | 21.9 |
| Press the Attack | 17.4 | 21.7 |

| The whole game | Before | Now |
|---|---|---|
| Ordinary (180 runs) | round 23.5, 23% win | round 23.2, 20% win |
| Ordinary, never offered Judgment (90 runs) | round 21.0, 8% win | round 23.2, 13% win |
| Hasty (220 runs) | round 11.6 | round 11.8 |
| Careful (18 runs) | round 27.7, 78% win | round 28.1, 67% win at 700 health for the Queen |

So the climb is as hard as it was, and what changed is that no one card decides it. Rally Cry and Showboat now hit as well, because rerolls alone or gold alone did not keep a Knight alive. Second Wind is the lowest on purpose: two people called it essential, and the computer may not feel what healing is worth. **The strongest pair found is still Judgment with Rally Cry (26.7) or Showboat (26.1); Cleave with Rally Cry is 24.9.** Watch what the friends pick.

## The first friends, and three powers with a swap

Dave (round 24, 49 turns) and a friend (rounds 12 and 23) both fell to the Grave-Silk Matriarch, three or four rounds after the bosses begin. Another friend stopped in round 7 with 1 health and 20 magic never spent. Dave: "At the end it seemed impossible. Ramped up too fast. 4 characters of 200 plus health made it like 4 bosses came in at once ... should limit to 3 at a time and if you don't like one the replacing a slot is possible." Then: "8-10 basic ... magic types per class. Each one has 4-5 levels. But then you can replace."

There were already ten powers. Now three in hand, not four, five levels each, and a new one can take the place of one of yours at that one's level (40 runs each, give or take 0.6):

| Rule | Round | Levels held at the end |
|---|---|---|
| Four powers, four levels (before) | 21.4 | 12.5 |
| Three powers, four levels, swapping | 20.7 | 10.3 |
| **Three powers, five levels, swapping** | **21.5** | 11.9 |

With four levels, all three powers were at the top in 16 runs of 30; with five, in 11 of 30. A chance to swap comes about four times a run and the computer player takes about one in seven.

**The wall after round 20, measured in a copy first; the bold row is in the game now.** Of the runs that reach round 20, about half to three quarters are over by round 24. (80 runs each on the same seeds, unless it says 36.)

| Rule | Round | Longest | Gone by 24, of those who reach 20 |
|---|---|---|---|
| As it is | 21.0 and 22.5 | 49 | 58% and 48% |
| Never more than one boss (36 runs) | 34.4 | 73 | 27%, but far too long |
| **One boss at a time from round 20, a second from 25, a third from 30** | 25.5 and 26.1 | 63 | 27% and 26% |
| The same, a second from 24, a third from 28 | 25.1 and 26.0 | 52 | 27% and 26% |

## The dice lead and the powers help

Dave, after round 28: "some of the magical powers were one touch ... equaled all the work of rolling these dice." His run, replayed: in act four his dice stopped 5 damage a turn and his powers 33, and he pressed the same three powers in 15 turns of 17, with magic to spare. The computer Knight's powers did about half the hitting.

**Dice alone** (no powers, no Heal, no Rotate): round 13 or 14 for a strong player and 8 for an average one, and nobody wins. With monsters far easier (15 to 40% less health in the later acts, and no late climb) the strong one wins about a quarter of the time on dice alone. The game now sits between the two: powers about half as big at the top and two or three times the price, monsters a little easier. (180 strong runs and 120 average ones after; 150 and 90 before.)

| | Before | After |
|---|---|---|
| Powers' share of the hitting, act two | 50% strong, 57% average | 31%, 36% |
| Powers' share of the hitting, act four | 42%, 59% | 23%, 31% |
| Average player: round, and out in rounds 8 to 13 | 17.0, 23% | 17.8, 13% |
| Strong player: round, wins | 23.9, 15% | 24.0, 22% |

In the same change: only a straight carries leftover damage on; Rotate costs 3; act two's monsters hit 2 softer; a full table is angry only from round 14; one boss at a time (the biggest help to winning of them all); new monsters climb faster from round 18, not 21, to pay for it. Making the straights smaller made no difference that could be measured.

**One power at a time** (40 to 80 runs each, give or take 0.7): Rally Cry at 2 magic was a must-have (26 to 27 rounds, 43 to 58% wins), so it costs 3: 24.5 and 20%. The rest go from 21.7 (Second Wind) to 25.3 (Showboat). The guarding three are lowest, but the computer rarely uses them and people lean on them: watch the real runs.

## 2026-12-29: the full table, and the breather

SurvivorDiceBot played eight runs by hand: six on its own (rounds 10 to 22) and two with coaching (19 and 14). Coached, it left 31% of its free rerolls unused, not 62%, and had both talent dice, and the table still filled by rounds 10 and 11. We had called the first six mostly play mistakes. That was too quick: a strong computer player, handed all eight runs once the table was full, got back down to two monsters 13% of the time and never won.

Tried, one at a time, in a copy (50 to 110 strong runs, 60 to 160 average ones, and 64 or more started from SurvivorDiceBot's full tables):

| | Stuck runs that dig out | Average player: round | Strong player: wins |
|---|---|---|---|
| As it was | 13% | 18.0 | 35% |
| Never angry | 16% | 18.6 | 36% |
| Beating one heals 8 | 22% | 17.9 | 38% |
| A full table hits 2 softer | 17% | 19.1 | 42% |
| A breather to the very end | 64% | 19.1 | 51% |
| **A breather until round 20** | **64%** | **19.6** | **36%** (the same 116 seeds without it: 34%) |

Softer hits only made being stuck last longer. What was missing was time: the next monster often stepped into the empty place at once. Stopping at round 20 keeps the ending as hard as it was for strong players.

## 2026-12-29: the step into act three

SurvivorDiceBot's runs 9 and 10 took only dice cards (24 of 24) and fell in rounds 16 and 15. Runs 11 and 12 mixed the decks two dice, one hero, one power, used every free reroll, and fell in rounds 21 and 17. Run 12 had 43 of 50 health and three monsters up in round 14, and a strong computer player still never won from there in 18 tries. A new monster hit for about 4 through all of act two and 8.6 from round 14, with half again the health.

| (224 strong runs and 160 average ones each) | As it was | 3, 2, 1 softer in rounds 14, 15, 16 |
|---|---|---|
| Average player falls in rounds 14 to 17 | 42% | 24% |
| Average player: round | 18.4 | 19.5 |
| Strong player: wins | 39% | 48% |
| Hasty player (first idea he sees, 120 runs): round | 17.6 | 19.3 |

The first 80 strong runs said 49% and 46%, no change. The bigger sample says the hill helps strong players a little too. If real people beat the game too often, the Queen is the place to look: a strong player who reaches her loses only one time in twenty.

Tried and left out: thinner monsters in those rounds as well (average 20.5), a rest of 25 health and 10 more max health as acts three and four begin (20.0), both the hill and the rest (21.0). The strong player's wins looked higher with each, on 40 to 80 runs. **None of them made a fall less sudden:** a healthy Knight goes down in two or three turns in every version, because late in a run the table hits for half his health. Worth another look if real players say so. Dice cards only: a strong player reaches 20.9 and never wins; mixed, 25.8 and 43% (28 runs each).

## 2026-12-30: the monster card, and which monster to attack
**A bug.** Dave played to round 19 and said touching or holding a monster did nothing. He was right. The words "Spawn" and "Minion" (2026-12-29) looked up the name of a monster's minion even for monsters that have none, and that stopped the card from opening: 64 of 70 holds failed, and only the spawners worked. The words now come from `foeNow` in `js/engine.js`, which speaks only for the traits a monster really has, and a test asks it about every monster in the game. After the fix, 70 of 70 open at 375x636 and at 411x748.

**Which monster to attack?** Dave always goes for the lowest health and wondered whether it matters. The computer player played the same runs, aimed different ways:

| Aim at | Round (49 runs) | Wins (49 runs) | Round (64 more) | Wins (64 more) |
| --- | --- | --- | --- | --- |
| whatever looks best this turn | 26.3 | 41% | 27.6 | 47% |
| always the lowest health | 27.2 | 57% | 27.1 | 42% |
| most trouble for its health | 26.3 | 51% | | |
| the worst trait first | | | 26.0 | 36% |
| the hardest hitter | 20.9 | 10% | | |
| the most health | 15.6 | 0% | | |

So "always the lowest" is as good as anything we know how to do, and that is the trouble with it as a decision: one answer is nearly always right. The howls, rage and spawns do not yet cost enough to pull you off the weakest one.

## 2026-12-30: the Queen who did not come, and an idea for a boss at 25
**A bug.** If the table was full when the next-to-last round came, the monster waiting for room took the last round and the Ember Queen never arrived: an empty table and a run nobody could win. No real player has got that far. Now the last round is always hers (`lastCall` in `js/engine.js`), a run saved while stuck gets her too, and a test covers it.

**The idea (Dave and a friend, not built yet).** Four acts of six rounds, the boss in round 25, a new battle with her young, then home with the gold. The friend's round 21 run: 47 turns, 11 kills, about 26 damage a turn from round 14 on against 32 coming in. All guard, and no red weapon at the end; Judgment bought at level 3 and used once, because Power Strike and Showboat kept the magic near 0.

Measured in a copy. "People" is a computer player that lands where real people do in today's game; "strong" weighs everything.

| | People: reach the boss, win | Strong: reach, win |
|---|---|---|
| Today, boss at 30 | 3%, 1% | 45%, 42% |
| Boss at 25, acts of six, nothing else changed (cheap-start magic) | 7%, 3% | |
| **And a gentler climb, a fresh hero, a 750-health Queen with young** (195 runs) | **47%, 15%** | **96%, 54%** |
| The same with today's magic prices (136 runs) | 47%, 11% | 96%, 65% |

The gentler climb: `levelAt [1,7,13,19]`, `angryFrom 13`, `breather 19`, `meaner.late 21`, `ease {13:4,14:3,15:3,16:2,17:1}`, `mild {2:2,3:1}`, health of levels 2 to 4 times 0.92, 0.86, 0.85. The Queen: full health and magic for the hero when she lands, a Cinderling at the end of her first turn and every second turn after, each hitting for a d6 and about 2. She lasts 7 or 8 turns. Magic: every power starts 1 cheaper, costs today's price from level 3 and 1 more at level 5 (Rally Cry stays at 3 until level 4, because at 2 it was a must-have). With those prices strong runs with Judgment win 54% and without it 55%.

## 2026-12-30: round 25, monsters to read, and the Queen in three parts
Built. Tuned to real people and not to the strongest computer player: `PLAY.real` in `tools/bot.mjs` lands where Dave and his friend do in the old game (17, 19 and 22 for a quarter, half and three quarters of its runs; theirs were 10, 19, 21, 21, 23). It looks briefly, throws twice, forgets a power now and then, and always hits the weakest. The others differ in one thing at a time. About 400 to 600 runs each, 60 for the strongest.

| Who plays | Middle run | Reach the Queen | Beat her if they do | Win |
|---|---|---|---|---|
| As people play today | round 21 | 35% | 16% | 6% |
| The same, but **reads the table** | round 25 | 59% | 26% | 15% |
| Reads it, throws three times, never forgets a power | round 25 | 89% | 78% | 69% |
| Weighs everything (nobody plays like this) | round 25 | 98% | 92% | 91% |

People as they play today fall in acts two, three and four 18%, 19% and 28% of the time. Her battle takes 11 turns for them and 8 or 9 for the strong. The bear, the stinger and the boar are what catch those who always hit the weakest.

**It took two tries to make reading worth it.** With louder tricks alone, reading the table reached her more often (46% against 38%) and won no more (10% and 10%), because the weakest was nearly always a fair one to hit. Making the small ones harmless and the troublemakers healthier did it. A first version went too far (always hitting the weakest: 22% and 3%).

**No hero is shut out.** Of those who reach her, every weapon and talent wins between 27% and 43%, but for the starting shield (15%) and the gold talent (16%); every power between 31% and 45%. Judgment 40%, Power Strike 39%.

If people beat it too often, look at the Queen first: 950 health took the strongest from 94% to 77% and people from 9% to 6%.

## A shorter, fairer Queen (2026-12-31)

A real player reached her for the first time, with 102 health, and fell on the 16th turn of the battle with 175 of her 850 left: "It was too hard and too long." The replay shows why. That hero did about 50 a turn. She hits 2 harder every turn, so 21 became 53, and from her second third an egg came nearly every turn, so the last ten turns went to staying alive. Set back at her door, that hero won **none of 196 battles**. A run could carry you to her with no chance of beating her.

She now has **600 health** (it was 850) and lays an egg **every other turn** (it was every turn). Her claws, her rage, her fire and your last stand are as they were. The same heroes, set at her door again and again:

| Who | Beat her before | Beat her now | Turns before | Turns now |
| --- | --- | --- | --- | --- |
| That player's own hero | 0% | 38% | 13 | 12 |
| As people play today | 16% | 80 to 86% | 11 | 8 |
| Weighs everything | 91% | 100% | 8 | 6 |

Whole runs: as people play today they still meet her in only 35% of 813 runs, and now win 28% of them (it was 6%). Reading the table: 55% and 47%. So the road is as hard as it was, and it is her door that opened.

Halving her rage alone (that hero 1%, people 33%) or fewer eggs alone (0% and 39%) was not enough; her health is what makes it long. The same hero with a d8 head, hand and feet in place of d4s beats her 77% of the time, so the small white dice were half of the trouble.

If people beat her too often, give her back some health: at 650 that hero won 19% and people 78%, at 700, 7% and 66%.

## The black screen (2026-12-31)

A winning run went black and started again the moment a Staff was taken, on an iPhone. The record shows it: a `B` with no `Z` before it, right after the card. Looking back, nine of the runs on record had one or more of these restarts, and eight of the nine were on iPhones (some may only be a phone that was put down).

The cause was the solid dice. Every new die, and every white die in each colour the heart can give it, was painted once and then kept for as long as the page was open, even from one run to the next. Measured with the dice of two real runs played one after the other on one open page:

| | before | after |
|---|---|---|
| the end of the first run | 243 MB | 54 MB |
| the moment the Staff was taken | 274 MB | 46 MB |
| the end of the second run | 358 MB | 66 MB |

The dice look the same, to the pixel. The second picture each die carries (how rough, how metal) is two flat colours, so it is now a sixteenth of the size.

The restart also loaded newer rules into that run: the old page's addresses now held the new files. Pages from 20261231c on look for a newer game themselves and take all of it at once.

## The frozen landing (2026-12-31)

Two more restarts came after that fix, both on one iPhone, and both at the very turn the Queen landed. It was not memory. If a monster that spawns (the Goblin King, the Bone Warden, the Glass-Hive Queen) brought out a minion on the same turn she landed, the screen went looking for a minion she had already squished, stopped there, and never came back; the player had to load the page again. Played again from the two recorded runs it happened every time, and now it does not. The rules no longer tell of that minion, and a turn that cannot be shown can no longer stop the battle (tried by putting the old fault back on purpose).

## Nine people, 45 runs, and a climb with no flat road (2026-12-31)

All on the 600 health Queen. She was beaten in 8 of 13 battles, by six different people.

| where they fell | rounds 6 to 9 | 10 to 13 | 14 to 19 | 20 to 22 | 23 and 24 | the Queen |
|---|---|---|---|---|---|---|
| of 36 falls | 7 | 12 | 3 | 2 | 7 | 5 |

- **Health.** Four heroes met her with the 50 health they began with, and all four fell. Everyone who beat her had 60 or more. They had opened the Hero deck on 13% of their cards; the others, on 35%. (Two phones, so a strong hint and not a proof.)
- **Leftovers.** In all nine late falls before her, something on the table was down to about a third of its health or less.
- Pressing powers early went with long runs among the first 18 runs, and not at all among the next 26.
- One winner made 1870 gold: a Gold d10 from round 14, the top size on most cards, and still more than the cards could use. Gold is the score, so that is a fair way to win better, and the end of a won run now says so.

**What changed:** the Queen has 550 health and an egg every third turn all through; pairs in acts three and four; monsters of rounds 15 to 21 hit 1 harder; Showboat pays a third less gold; one Dice card for a weapon you hold; a Hero card for health while you have only 50; better advice after a fall.

The chance of falling in each round, for the computer player that plays like most people (about 1,050 runs each):

| | 1 to 6 | 7 to 9 | 10 to 13 | 14 to 18 | 19 to 21 | 22 to 24 | beaten by her | won |
|---|---|---|---|---|---|---|---|---|
| before | 0% | 2.3% | 4.6% | 3.6% | 7.1% | 11.5% | 18% | 29% |
| everything but the harder hits | 0% | 1.8% | 5.1% | 4.5% | 6.7% | 10.3% | 36% | 23% |
| **now** | 0% | 1.8% | 5.1% | 5.3% | 10% | 12.9% | 29% | 20% |
| 2 harder and not 1 | 0% | 1.8% | 5.1% | 5.7% | 12.9% | 10.5% | 33% | 18% |

One that reads the table goes from 51% to 44%. A newcomer sees no difference in the first two acts.

**The heroes real people brought to her door**, each played on again and again: against the old Queen they win 53% (people: 8 of 13), against the new one 44%, in the same 8 turns, and meet 2.8 little ones and not 1.6. More health alone (700) made her harder and only longer.

**Pairs: who to hit first.** The same meeting played on for seven turns both ways; the health you have left:

| act four | the first one first | the second one first |
|---|---|---|
| Big Mungo, then Gravelhide | 51% | 65% |
| Big Mungo, then Vexmor | 64% | 71% |
| Sir Reginald Brush, then Gravelhide | 51% | 59% |
| The Grave-Silk Matriarch, then the Dirge Singer | 49% | 75% |

(About 50 to 110 meetings each; ten for the last, because a boss is usually on the table already.) Left out because it hardly mattered: Ironclad Warden with a Stinger, Vault Sentinel with Gravelhide. Left out because the better choice went against the hint on the card: Lamp-Snuffer with Crypt Spider, Hill Ogre with Peepers.

**Showboat**, given in round 4 to a player who forgets few powers: it won 85% before, and 66% now; Judgment 61% and no extra power 39%, measured the same way.

## Four monster ideas (2027-01-01)

Measured against the live game, the same computer players on the same seeds:

| | live | new |
|---|---|---|
| plays like most people (about 1,600 runs each) | won 19% | won 19% |
| reads the table (about 1,100 runs each) | won 45% | won 45% |

Does the better choice pay? The same meeting, seven turns on, by what you do with it (health left):

| | leave it till last | go for it | strike only when cracked |
|---|---|---|---|
| Vault Sentinel, live | 66% | 61% | 60% |
| Vault Sentinel, new | 62% | 66% | 70% |
| Lamp-Snuffer, live | 51% | 55% | |
| Lamp-Snuffer, new, 140 health | 48% | 47% | |
| Lamp-Snuffer, new, 108 health (kept) | 46% | 55% | |

With armor at 8 the game got easier (23% and 51%), because three of a kind comes on about one turn in four; 14, a little more health, and a Sentinel of 104 put it back.

## Gold has one home (2027-01-01)

One of the playtesters won twice by going for gold, and said he did not have to think very hard once it was flowing. So: is there one path that beats all the others?

**No path dominates.** About 40 of them, one at a time, each by the same computer player (reads the table, looks no further ahead than most people): with no plan it won about 45%, and nearly every weapon, bottom die, power and hero card landed between 40% and 54%. The eight real wins so far came from eight different builds. Two things leaned: the Tower Shield was in every one of the strongest builds (won 63%), and the Sword paid gold while hitting as hard as ever, so gold cost nothing.

**What changed.** The Sword's bonus is 4 Shields (it was 8 gold), so gold comes from the Gold Die, the white dice and the monsters. The Tower Shield's bonus Attack is 3 (it was 5). Best costs 90 (it was 70), three times Better: it skips a step and saves the turns.

| same seeds | live | new |
|---|---|---|
| plays like most people (about 800 runs each) | won 21% | won 22% |
| reads the table (about 490 runs each) | won 45% | won 49% |
| sharp, goes all in on gold (about 175 runs each) | won 62%, 1,377 gold | won 73%, 1,049 gold |
| sharp, no Gold Die, new rules | | won 91%, 765 gold |

So gold is a real choice now: about a third more of it, for a good deal more risk. By weapon (about 360 runs each, ±2.6): Tower Shield 56%, Staff 52%, Sword 47%, Battle Axe 46%, Dagger 44%.

**Why gold helps at all:** everyone gets about the same number of upgrades, and gold decides how big each one is. Four free gold a turn, and nothing else, took the same player from 48% to 69%; past sixteen a turn more gold stopped helping.

**Tried and left out:** the Gold Die's number coming off your Attack (Dave did not like it), and the Sword's gold sides looting instead of hitting (all-in gold won 12%).

**A trap in the testing:** a computer player told to want a Sword took every Sword it saw and ended with two and no shield, which made gold look twice as costly as it is. Tell it to want one, and keep it.

## Big Mungo gets hungry (2027-01-01)

Dave: "He just holds a spot and is helpful sometimes." In 18 real meetings he stood a middle 26 turns, was the target on 6% of them, and hit for 4.5 where the monsters beside him hit for 6.6. Played on both ways for 14 turns, leaving him till last kept 66% health and going for him first 44%: he was on your side.

Now every other monster that falls makes him hit 2 harder, and he has 112 health (was 185). Left till last 52%, gone for first 54%: about even, where it was 66 and 44.

| same seeds | as he was | hungry |
|---|---|---|
| always hits the weakest (about 1,900 runs each) | won 20% | won 17% |
| reads the table (about 670 runs each) | won 50% | won 47% |

Tried: 1 harder every turn (the same as Rage, and much harder on everyone), 1 harder every other turn (still best left alone), and hungry with 130 or more health (typical players fell to 14%).

## Four together unite (2027-01-01)

Dave asked whether there is any price for blocking, healing and gathering gold with four monsters on the table. There was very little: from round 13 on, everyone got 1 harder every second turn. So we took 153 real full tables (nobody raging, half health or more) and let a test player sit there on purpose, never trying to beat anyone.

| A full table | Turns they could sit (acts 1 and 2, act 3, act 4) | Gold from it |
|---|---|---|
| As it was | 15, 12, 5 | 116, 103, 54 |
| Always 4 harder, and no more than that | 25, 16, 4 | 170, 135, 53 |
| 4 harder, then 8, then 12, at once | 6, 7, 4 | 50, 63, 49 |
| **The same after one turn of warning** | **7, 8, 4** | **58, 76, 49** |

Steady is worse than what was there. Growing is what makes sitting cost something. The turn of warning keeps the game as hard as it was: a typical player wins 14 to 18%, a good one 42 to 44%, with or without it.

Tried and left out: the new one smashes the weakest and takes its place. Without a warning good players fell from 46% to 34%, because a monster they had nearly beaten was taken away with its upgrade. With a fair warning it came once in three to ten runs.

An act's name now waits for a tap. A tap in its first half second does not count, because that one was meant to hurry the fight along.

## Your score is the gold you bring home (2027-01-01)

Dave: "What if your score is your unspent gold", and then "the boss battle is fighting for the gold that you've acquired". A good test player who takes only free upgrades from some round on, 570 to 720 runs each:

| Stops paying | Wins | Gold when she lands, of those who win |
|---|---|---|
| never | 44% | 39 |
| from round 22 | 42% | 149 |
| from round 19 | 35 to 39% | 209 to 224 |
| from round 16 | 28% | 311 |

So there is a real choice, and no plan is best at both. With a Gold Die: 277 gold and 26% from round 19, 391 and 16% from round 16. More to bring home, and a smaller chance to do it.

- **Why it is sealed when she lands.** Counted to the end, about 170 to 210 gold was rolled in her battle alone, where it cannot be spent. Real gold winners rolled 454 to 509 there.
- **Showboat** at its old pay (4 to 12 gold) brought 274 home from round 19 against 224 without it, at no cost in wins. At half pay it is 233 against 209.
- **Real winners**, none of whom was trying to save, had 551, 212, 152, 138, 121, 68, 65, 51, 30 and 28 gold when she landed.
- The Queen is beaten about as often as before without Goldbelly.
- **Making 2x and 3x exact** on the four hero cards where they are not (Max Health 10/16/24, Rest 20/34/full, Deep Well 3/5/8, Fortune 8/13/18) would lift a good player from 45 to 49%, and from 37 to 42% when saving from round 19. Not done.

## Shields on monsters, and Pierce goes through

Playtesters: "we have this whole Pierce system in the game, but we never need it." Measured in 80 real runs, they were right:

- Pierce was 12% of the damage in act one and 6% against the Queen.
- Only three monsters had armor (8 to 14), none of them in act one. 4 runs in 10 never met one.
- A three of a kind knocked it off in 53 of 72 meetings, so it was mostly solved by accident.

Now the rule is the hero's own, the other way round: Shields block that much every turn, and Pierce goes through. At least one monster with Shields comes in every act, Shellback by round 5. Practice players, two batches of 500 to 700 runs each (about 215 for the strongest):

| wins | before | now |
| --- | --- | --- |
| average | 16%, 16% | 23%, 25% |
| good | 46%, 47% | 42%, 45% |
| strongest, better than any real player | 84% | 92% |

Pierce is half of the harm done to monsters with Shields (46 to 51% for all three players). The other half is a blow big enough to go over the top.

| Shields, health | good wins | average wins | |
| --- | --- | --- | --- |
| 20/30/30/40/40/45, 20/26/26/36/32/60 | 54% | 33% | too easy |
| 30/50/50/70/70/90, 24/30/30/38/36/70 | 26% | 14% | too hard, and Shellback stood 10 turns |
| 20/30/30/40/40/50, 34/46/46/60/56/110, soft hits | 41% | 21% | the Bone Soldier stood 20 turns |
| **20/30/30/40/40/50, 24/30/30/40/38/75** | 42%, 45% | 23%, 25% | chosen |

(In the order Shellback, Bone Soldier, Tusk Raider, Ironclad Warden, Slag Colossus, Fallen Champion.)

**One-turn falls.** What is blocked does not wear them down, so one great blow over the top can take a monster with Shields from full health: 1 time in 4 for the good player, half the time for the strongest. All monsters together it is 7% and 16% (1% and 6% before). The balance test now judges the two kinds apart.

**Is a Pierce card now a must-have? No.** A good player wins 44% taking what comes, 45% set on Find the Gap, and 42% with the Dagger and Find the Gap both refused. The Dagger is the strongest weapon at 49%, against 45% for the sword; it was 49% before the change too.

**Judgment is blocked by Shields.** When it went through them it won 55% against 46% for the same player with no plan. Blocked it is 38 to 39% on the final numbers, level with Cleave (39%). It was 44% in the game before this.

400 runs begun under the old rules were carried over part way, 89 of them with armor on the table, and all went on.

## Greedy, the Wraith and the slam

A playtester won with 329 gold and said he could stop buying early and still beat act four and the Queen. Replayed, he bought his last big upgrade in round 19 and lost about 1% of his health a turn in act four. The one boss he had there stood for 12 turns doing nearly nothing while he won 389 gold.

Good practice player, 400 to 600 runs each (about 200 for the strongest):

| wins | with Shields only | with these three |
| --- | --- | --- |
| good, spends as it goes | 42%, 45% | 45%, 39% |
| average, spends as it goes | 23%, 25% | 22% |
| strongest, spends as it goes | 91% | 92% |
| **good, stops buying at round 19** | 35% | **22%** |
| **strongest, stops buying at round 17** | 87% | **70%** |
| good, set on a Gold Die | 41% | 31% |

So it does nothing to those who spend, and makes saving a true gamble. It still pays when it works: about 300 gold at her door for the strongest player, against 55 for spending it all.

- First numbers for the kings (d10 + 6, and greed on top) took the good player from 42 to 26%. They now have d8 + 1 and 240 health.
- The Wraith gets at your magic 1.2 times a meeting instead of 2.6, because it is now worth stopping, and takes 10 instead of 5.
- A slam lands for about 17 instead of 13, and two in three of them still hurt.
- 400 runs begun under the live rules were carried over part way, and all went on.

## Gold left alone, a kinder Shellback, and the Gold Sword

Dave did not like monsters that use your gold against you, so Greedy came out the day after it went in, and stealing with it. Friends met Shellback in rounds 3 and 4 with nothing to answer it; one of them hit it for ten turns. It now has 15 Shields (20) and comes in round 5 or 6, never sooner.

| wins | Shields version | Greedy version | now |
| --- | --- | --- | --- |
| good player | 42%, 45% | 45%, 39% | 42%, 42% |
| average player | 23%, 25% | 22% | 23%, 24% |
| good, stops buying at round 19 | 35% | 22% | 33% |
| strongest, stops buying at round 17 | 87% | 70% | 78% |

The kings have 250 health and hit for d10 + 4 (259 and + 6), which makes up for the harder slams.

**The Gold Sword.** A good player who goes for a Sword and is handed the metal at round 10, about 550 runs each: Silver 53%, Gold under the old rule (4 Shields on every side, 8 on the top) 61%, Gold now 62%, a Gold Dagger 58%. So it is worth the same as before, and plays differently.

A hasty Knight gets about a round further than before (21.8 on average against 20.6, 500 runs each) and wins as often (47% and 46%): fewer fall early to Shellback. The limit in `test/balance.test.mjs` was 22, right on the true figure for a Sword, so it is 24 now.

## Less health behind the Shields, one at a time, and powers stay out

From 16 real runs on the two newest versions. People throw 2 Pierce in a usual turn in every act (the middle of all turns), and about 4, 7 and 12 when they aim at one with Shields in acts one, two and three. So 30 and 40 health took longer than anybody stayed: the Tusk Raider stood 10 turns and cost 33 health, the Ironclad Warden and the Slag Colossus 6 to 7 turns, and two together stood for as long as 11 turns in one run.

| | health before | now | hit |
| --- | --- | --- | --- |
| Shellback | 24 | 14 | d4 + 1 (was + 2) |
| Bone Soldier, Tusk Raider | 30 | 20 | d6 + 3 (was + 4) |
| Ironclad Warden | 40 | 28 | same |
| Slag Colossus | 38 | 26 | same |
| The Fallen Champion | 75 | 55 | same |

Their Shields are as they were. Attack from powers no longer counts against Shields. With the old health that alone took the good practice player from 42 to 30%, and Shellback ended 7% of runs, which is why his health came down so far.

With all of it, 530 to 690 runs each on two sets of seeds: good 46 and 47% (42 and 42), average 25 and 27% (23 and 24). Shellback stands 3.9 turns and ends 1.5% of runs.

Pierce being worth more, the Dagger went to 60% against 48 to 52% for the Sword, the Battle Axe and the Staff. Its icon pays 4 Pierce now, not 5: 55%. Find the Gap makes no difference (50% with it and without).

Do they fall in one blow now? Of the 22 first blows real people threw at one with full health, 4 would have felled it under these numbers. The strongest practice player fells 68% of them in one turn (63% before), so the limit in `test/balance.test.mjs`, which plays only a few runs, is 0.9 and not 0.7.

## Shuffled decks, the white dice among the Hero cards, and 30 Shields in act three

From 46 real runs, 558 cards chosen.

- **Luck had no memory.** In one long run the Hero deck was opened five times: Keen Edge came all five times and Lion Heart never. Of 28 runs that reached round 12, 7 never saw a Lion Heart.
- **Bigger white dice were passed over.** They were offered 147 times and taken 15% of the time, and made up 4 of the 13 to 19 Dice cards.
- **Taken most:** the Gold Die (76%), better metal on the right (66%), a stronger Power Strike (65%), Lion Heart (56%). **Hardly ever:** Rally Cry (1 of 30), the Guard Die (2 of 34), bigger feet (3 of 33), Counterstrike (3 of 32), the Tower Shield (2 of 20), Shield Up (3 of 29), Rest (5 of 50). Nearly all of those only defend.
- **The Ironclad Warden and the Slag Colossus** have 30 Shields and 30 health now (Dave), and had 40 and 40. In 202 real act three turns the dice threw more than 40 Attack in 4% and more than 30 in 14%, so a great throw can pay. An average turn fells one in 5.2 turns (8.1 before).

How long until a certain card comes, in deals of its deck (half the time, and at the very worst of 4,000 tries):

| | before | now |
| --- | --- | --- |
| Lion Heart | 3, 24 | 4, 6 |
| the Gold Die, while one talent place is empty | 7, over 40 | 2, 5 |

Tried and left out: both hands on one card, and head and feet on another. The good player went to 65%.

With all of it, about 500 runs each on two sets of seeds: good 44 and 46%, average 26 and 29% (live before: 42 and 42, 23 and 24).

Is anything a must-have now? About 450 runs each: a good player with no plan 47 and 42%, always going for the Sword 47%, the Dagger 48%, never taking the Gold Die 47%. Lion Heart is the strongest Hero card: 52% when always taken, 35 and 38% when never. That is worth knowing, and not so much that a run without it is lost. It was luck before whether you saw it; now everybody does.
