# P1: pooled figures (computed by `tools/audit/p1_pooled.py`)

## A. Ranges of `p1-noise.md` table 2 over its six cells

| metric | n = 3 | n = 5 | n = 10 | n = 20 | n = 60 | n = 200 |
|---|---|---|---|---|---|---|
| clear | 20-52% | 13-34% | 9-23% | 6-16% | 3-9% | 2-5% |
| boss | 44-69% | 29-46% | 19-30% | 13-21% | 8-12% | 4-6% |
| score | 39-159% | 26-106% | 17-70% | 12-48% | 7-27% | 4-15% |
| dmg | 84-219% | 56-145% | 36-95% | 25-65% | 14-37% | 8-20% |
| win rate (pp) | none | 49-83 pp | 35-59 pp | 24-42 pp | 14-24 pp | 8-13 pp |

## B. Placebo rows against base, expert Bow + Staff (wins)

| batches | base | placebo rows | difference | z |
|---|---|---|---|---|
| 1 + 2 (seeds 301-420) | 70 / 240 = 29.2% | 193 / 480 = 40.2% | +11.0 pp | 2.90 |
| 3 (seeds 421-540) | 101 / 240 = 42.1% | 282 / 720 = 39.2% | -2.9 pp | -0.80 |
| all | 171 / 480 = 35.6% | 475 / 1200 = 39.6% | +4.0 pp | 1.51 |

## C. Max HP 110 against 100, all six cells pooled (paired by seed)

- score: 360 pairs, mean difference +0.143 [+0.058, +0.228]
- win: 360 pairs, mean difference +3.333 [+0.173, +6.494] pp

## D. Expert base rows of all three batches, and base + placebo rows pooled

| weapon | rows | runs | wins | deaths | deaths at the Thornmother (`3:boss`) | other deaths | timeouts |
|---|---|---|---|---|---|---|---|
| blade | base | 60 | 55 (92%) | 5 | 1 | 4:boss 4 | 0 |
| blade | base + placebo | 120 | 110 (92%) | 10 | 2 | 4:boss 8 | 0 |
| bow | base | 240 | 68 (28%) | 168 | 149 | 1:boss 8, 2:boss 3, 4:boss 8 | 4 |
| bow | base + placebo | 840 | 270 (32%) | 552 | 486 | 1:boss 35, 2:boss 11, 2:combat3 1, 2:combat4 1, 2:combat6 2, 3:combat6 1, 4:boss 15 | 18 |
| staff | base | 240 | 103 (43%) | 137 | 137 | - | 0 |
| staff | base + placebo | 840 | 376 (45%) | 464 | 454 | 1:boss 8, 4:boss 2 | 0 |

## E. Win rate per block of 60 seeds, expert, base and placebo rows together

| weapon | cells of 60 runs | overall | lowest - highest cell | chi-square | df |
|---|---|---|---|---|---|
| bow | 14 | 270 / 840 = 32.1% | 22% - 42% | 12.1 | 13 |
| staff | 14 | 376 / 840 = 44.8% | 33% - 57% | 18.0 | 13 |

## F. Total run time of the expert Blade's wins (base, seeds 301-360)

- n 55, mean 961 s (16.0 min), SD 102 s, min-max 704-1216 s

# complete
