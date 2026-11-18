# The short fixed run list (HD-091)

Maciej's answer to decision 027 Q9 / Q13 (2026-11-18): yes, he plays a short fixed list when a decision needs it. This is that list for the balance
phase: the three places where the human record already disagrees with a target (audit P1 5.J) and the King's riposte (audit P2 5.A / 5.E, HD-089).
About 7-9 runs and 5 Lab fights. Build 0.97.91 or later (the riposte rows exist from 0.97.91).

Summary of what the export covers, item by item: `python tools/runlist.py <export>.json [<lab export>.json]`.

## Before you start

- Play as you normally do: no special caution, no special greed. The list measures the game, not a test performance.
- Talents: leave them as they are, but say in the report which variant had which talents on (the log keeps them; this is for the reading).
- After the last run: hub > **Export log**. If you played the Lab drill, also the Lab's export. Send both files.

## The list

| # | What | Runs | Setup | Why (the record that disagrees) |
|---|---|---|---|---|
| 1 | **Thornmother time** | 3 fights | Your usual class and Pact (0-2). Full runs; a fight counts even if you die there. A Lab stage at the Thornmother counts too (`?lab=1`, biome 3 boss). | #44: your fights were 41 / 39 s against a 51-62 s target; the boss-time curve Warden < Kiln < Thornmother < King does not hold for you. Bot numbers say nothing here. |
| 2 | **Pact 8 with Glyphs** | 2 runs | Occultist, Glyphs, Pact ranks adding up to 8 (any mix; write it down). Needs Glyphs open (a Staff win). | #104: Michał's only Pact 8 run won on the first try, faster than at Pact 0. Either the ladder is soft for ranged builds or he is an outlier. |
| 3 | **The base Staff** | 2 runs | Occultist, no variant, Pact 0, no talents. | The only human signal is 8 wins of 8; the Staff's numbers are set from calculation and a 3-seed bot. |
| 4 | **The King's riposte drill** | 5 King fights | Lab (`?lab=1`), play from a stage: biome 4, boss. A melee class (Duelist, any variant). Fight normally: hit him when he guards if that is what you would do. | The audit's one fairness finding: a blow may be committed before the guard is readable (0.2 s raise = 0.2 s input buffer, held LMB chains swings). The log now records the press time of every parried blow. How many ripostes a fight gives is guessed (about 6), so 5 fights for about 30 rows; `runlist.py` says when 30 are reached. |

Court ripostes (Oathknight, Champion) are logged in every full run that reaches biome 4; they add to item 4 for free.

## What each result would mean (written before the runs)

1. Thornmother fights again under 45 s: her HP or her open windows are low for human play; the boss-time curve needs her moved, not the bot.
   51-62 s: #44 was a two-fight outlier.
2. Both runs won with little damage: Pact 8 is soft for the Occultist (a ladder question, HD-006 / HD-010). Both lost: #104 was Michał.
3. Two easy wins (little damage per chamber): the base Staff is strong, the 8 / 8 holds. A loss: the 8 / 8 was the players, not the weapon.
4. Most parried blows pressed 0.35 s or more after the guard started: greed, the riposte is fair. Many pressed before the guard or within its first
   0.2 s, or a held string: the commitment problem is real, and decision 027 Q15's levers (riposte answers only blows clicked after the guard,
   a longer raise, no phase-3 speed-up) come back to you. A riposte you escaped often (dashed, not hit) also says it is readable.

None of these is decided by this list alone: n is 2-5 per item. The list turns guesses into one human data point each; the decision stays yours.
