# Brief 031 (prepared): the riposte levers, for after the run list (decision 027 Q15, Q16, Q20)

Night 2026-11-18b, exploratory item (a). Maciej's answer to Q15 (2026-11-18): **measure first** (the riposte rows of 0.97.91 and the King drill of
`docs/RUN_LIST.md` item 4), then pick a lever. This file prepares the menu so a decision can follow his runs at once. **Nothing is decided or built.**
Every number is read from the code (`code`) or computed from it (`computed`); reaction times are `guessed` (audit P2 3.1 gives the references).

## 1. How the riposte works today (`code`)

| | King (`CONFIG.king.guard`, `src/16r_boss_king.js`) | Oathknight (`CONFIG.enemies.oathknight`) | Champion (`CONFIG.enemies.champion`) |
|---|---|---|---|
| When it guards | you press him within 200 px (+60), its cooldown is over, then a roll: 45 / 55 / 65% by phase (`:61-67`) | roll 55%, cooldown 3.2 s | roll 60%, cooldown 3.0 s |
| Raise (blows still land) | **0.2 s** | 0.18 s | 0.18 s |
| Parry window (front only) | 1.1 / 1.2 / 1.4 s by phase, ±80°, turning 6 rad/s | 1.0 s, ±75°, 5 rad/s | 1.3 s, ±80°, 6 rad/s |
| What it parries | your attack or Special (not the rune); the Blade's Special and a full Bow draw **break** the guard instead (`:281-293`) | the same rule (`src/11e_enemies_court.js`) | the same |
| Riposte, if you are close | within 280 px: wind-up **0.3 s (0.25 in phase 3**: x1/1.2, `bossT`), turning toward you until 0.1 s before the strike; a thrust of 170 px in 0.14 s, **26 damage**; recovery 0.75 s | within 230 px: 0.34 s, 120 px, 20 damage, 0.6 s | within 260 px: 0.3 s, 150 px, 24 damage, 0.7 s |
| Counts against the court's two-attacker cap | - | **no**: a parry starts the riposte without `courtTurnFree` (`src/11e_enemies_court.js:56`), while its states count against the others (`:11`) | the same |

The player (`code`): an attack click up to **0.2 s** early is queued (`CONFIG.blade.inputBuffer`); a held LMB chains swings; a Blade hit lands **0.06 s**
after its swing starts for hits 1-2 and **0.10 s** for hit 3 (`CONFIG.blade.combo` wind-ups, scaled by attack speed, e.g. Gale Force); the dash is
untouchable for 0.18 s (2 charges, 1.2 s each to refill, a 0.12 s buffer).

**The problem audit P2 named (a hypothesis until the rows come in):** a swing that starts before the player can have seen the guard (reaction ~0.2-0.25 s,
`guessed`) still lands inside the parry window if it started at or after `raise - windup`: 0.2 - 0.06 = 0.14 s for hits 1-2, 0.2 - 0.10 = 0.10 s for hit 3. So swings
started between then and the reaction time are parried although they were decided before the guard was visible: a window of **about 0.06-0.11 s for hits
1-2 and 0.10-0.15 s for hit 3** (`computed`); a held string or a buffered click does that by itself. (The Oathknight and the Champion raise for 0.18 s:
0.02 s less.)

## 2. What the rows will show (0.97.91 `rp` rows; `python tools/logsum.py` RIPOSTES; `python tools/runlist.py` item 4)

Each row: who (K / O / C), phase, the guard's age at the parry, the last press against the guard start, held string or not, the swing start, kind,
whether the riposte hit, whether you dashed, the wind-up. Limit (#187): "the last press" may not be the press of the parried blow.

## 3. The levers

| # | Lever | What changes (`computed` where a number is given) | Plain game | Cost | Undo |
|---|---|---|---|---|---|
| L1 | **Only blows started after the guard was readable are parried** (e.g. a swing that started at least 0.2 s after the guard began, `guessed`); earlier blows are blocked without a riposte (L1a) or land as hits (L1b) | removes exactly the committed-and-parried window (0.06-0.15 s above); the King still parries every deliberate blow | moves `PACT0_BASE` (the King and the court appear at Pact 0) | S-M (the blocks() of the King and the court read the swing's start time) | a CONFIG switch |
| L2 | **A longer raise:** King 0.2 -> 0.3 s, knights 0.18 -> 0.28 s | the committed-and-parried window shrinks to ~0-0.01 s for hits 1-2 and ~0-0.05 s for hit 3 (`computed`, same reaction guess); blows in the extra 0.1 s land: about 7 Blade damage more per guard (the Blade's paper 73 DPS x 0.1 s, a continuous string assumed) | moves `PACT0_BASE` | S (two numbers) | the numbers |
| L3 | **No phase-3 speed-up of the King's riposte wind-up** (0.25 -> 0.30 s in phase 3) | +0.05 s to answer in phase 3 only | moves `PACT0_BASE` | S (`bossT` exception for one state) | one line |
| L4 | **A wind-up sound of its own** (audit P6 B); today 'block' on the parry, 'pounce' on the strike | no timing changes; an audible cue 0.3 s (0.25) before the strike | **unchanged** (sounds use `Math.random`, not `G.rng`) | S (one sound) | remove the sound |
| L5 | **Court ripostes count against the two-attacker cap** (Q16) | with two knights already attacking, a third knight's parry blocks without a riposte (or waits) | moves `PACT0_BASE` | S | one call |
| L6 | **Stop tracking earlier:** 0.1 -> 0.15 s before the strike | a sidestep becomes an answer, not only a timed dash | moves `PACT0_BASE` | S | one number |
| L7 | **Less riposte damage** (King 26 -> 20) | the punish hurts less; does nothing about commitment | moves `PACT0_BASE` | S | one number |

## 4. Which pattern in the rows points at which lever (written before the runs)

| If the rows show | Reading | Levers |
|---|---|---|
| most parried blows pressed 0.35 s or more after the guard began, few held strings | greed: the player saw the guard and swung anyway | none needed; L4 as polish |
| many pressed before the guard or in its first 0.2 s, or in a held string | commitment (audit P2's hypothesis) | **L1** (direct) or **L2** (cheapest); L1 is the more precise |
| ripostes that hit although you dashed (`dashed` 1, `hit` 1) | the dash timing is too tight | L3, L6 |
| ripostes that hit with no dash attempt, late in the fight | not read in time | L4, then L3 |
| court ripostes with overlapping telegraphs (`ov` >= 2 on their rows) | the cap hole matters | L5 |

Several patterns at once: the levers combine (L1 + L4 is one build; L4 moves nothing). Every lever except L4 moves `PACT0_BASE` and the Weekly ruleset:
batch them, and Q26's biome-1 change if he takes it, into one build.

## 5. What his runs must deliver for this to work

About 30 rows (RUN_LIST item 4: five King fights in the Lab drill; court ripostes in full runs add to it). Fewer than 15 rows: report the pattern as
a hint only and pick L4 (the one lever that cannot move the plain game) or nothing.

## Spot-check

A `spot-check` agent (Sonnet, read-only) checked sections 1 and 3 against the code (night 2026-11-18b, after midnight UTC): 14 numbers of the King, the
Oathknight, the Champion, `bossT`, the player and the sound held. Fixed after it: the Blade's hit timing (0.06 s for hits 1-2, 0.10 s for hit 3, not
0.10-0.12 s) and with it the windows (0.06-0.15 s today, 0-0.05 s with lever L2). Not checked: the riposte's tracking until 0.1 s before the strike, the
held-string chaining; the reaction time is a guess.

