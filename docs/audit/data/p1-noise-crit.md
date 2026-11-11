# P1 noise of bot batches (computed by `tools/audit/p1_noise.py` from `data/p1-noise-crit.json`)

Runs: 720 (page errors: 0), args: `--personas [{"name":"expert"},{"name":"m05","miss":0.05}] --weapons blade,bow,staff --seeds 301-360 --cfgs [{"name":"base"},{"name":"crit15","cfg":{"player":{"critChance":0.15}}}] --jobs 4 --compact --out C:/Users/Runpecik/AppData/Local/Temp/claude/e9ad0ca5281dfaf0/4cb64c9b-c8e4-466f-8900-1555f7bc5a5f/scratchpad/p1-noise-crit.raw.json`

## 1. Spread over seeds (base game, Pact 0, full runs)

| persona | weapon | n | wins | win % [Wilson 95%] | score mean (SD) | dmg / room mean (SD) | clear s mean (SD) | s per boss killed mean (SD) | CV score / dmg / clear / boss |
|---|---|---|---|---|---|---|---|---|---|
| expert | blade | 60 | 55 | 92 [82-96] | 5.43 (0.69) | 3.0 (1.6) | 20.0 (1.3) | 92.9 (20.3) | 13% / 54% / 7% / 22% |
| expert | bow | 60 | 13 | 22 [13-34] | 3.40 (1.17) | 4.1 (2.5) | 29.3 (5.0) | 105.0 (23.0) | 34% / 60% / 17% / 22% |
| expert | staff | 60 | 20 | 33 [23-46] | 3.80 (1.42) | 1.7 (1.2) | 21.7 (2.0) | 75.6 (14.5) | 37% / 72% / 9% / 19% |
| m05 | blade | 60 | 41 | 68 [56-79] | 4.48 (1.44) | 7.4 (2.0) | 19.2 (1.4) | 80.7 (18.1) | 32% / 28% / 7% / 22% |
| m05 | bow | 60 | 10 | 17 [9-28] | 2.70 (1.42) | 5.9 (3.4) | 27.4 (3.4) | 97.4 (22.3) | 53% / 58% / 13% / 23% |
| m05 | staff | 60 | 19 | 32 [21-44] | 3.71 (1.41) | 2.6 (1.5) | 21.7 (2.2) | 74.9 (10.9) | 38% / 58% / 10% / 15% |

## 2. Smallest difference two batches can show (two-sided 5%, power 80%; unpaired, n runs per side)

Share of the mean, from the SDs of table 1: (t 0.975 + t 0.80, at 2n - 2 df) x SD x sqrt(2 / n). A true difference of that size is found in 80% of attempts, one of 0.7 of it in about half. The SDs come from this batch alone (60 runs a cell) and move by a fifth between batches. Win rate: normal approximation, not valid at n = 3 (3 of 3 against 0 of 3 has p = 0.10: nothing can be shown) and rough at n = 5.

| persona | weapon | metric | n = 3 | n = 5 | n = 10 | n = 20 | n = 60 | n = 200 |
|---|---|---|---|---|---|---|---|---|
| expert | blade | score | 39% | 26% | 17% | 12% | 7% | 4% |
| expert | blade | dmg | 164% | 109% | 72% | 49% | 28% | 15% |
| expert | blade | clear | 20% | 13% | 9% | 6% | 3% | 2% |
| expert | blade | boss | 66% | 44% | 29% | 20% | 11% | 6% |
| expert | blade | win rate (pp) | none | 49 pp | 35 pp | 24 pp | 14 pp | 8 pp |
| expert | bow | score | 104% | 70% | 46% | 31% | 18% | 10% |
| expert | bow | dmg | 184% | 122% | 80% | 55% | 31% | 17% |
| expert | bow | clear | 52% | 34% | 23% | 16% | 9% | 5% |
| expert | bow | boss | 66% | 44% | 29% | 20% | 11% | 6% |
| expert | bow | win rate (pp) | none | 73 pp | 52 pp | 36 pp | 21 pp | 12 pp |
| expert | staff | score | 114% | 76% | 50% | 34% | 19% | 11% |
| expert | staff | dmg | 219% | 145% | 95% | 65% | 37% | 20% |
| expert | staff | clear | 27% | 18% | 12% | 8% | 5% | 3% |
| expert | staff | boss | 58% | 39% | 25% | 17% | 10% | 5% |
| expert | staff | win rate (pp) | none | 83 pp | 59 pp | 42 pp | 24 pp | 13 pp |
| m05 | blade | score | 98% | 65% | 43% | 29% | 17% | 9% |
| m05 | blade | dmg | 84% | 56% | 36% | 25% | 14% | 8% |
| m05 | blade | clear | 22% | 14% | 9% | 6% | 4% | 2% |
| m05 | blade | boss | 68% | 45% | 30% | 20% | 12% | 6% |
| m05 | blade | win rate (pp) | none | 82 pp | 58 pp | 41 pp | 24 pp | 13 pp |
| m05 | bow | score | 159% | 106% | 70% | 48% | 27% | 15% |
| m05 | bow | dmg | 177% | 118% | 77% | 53% | 30% | 16% |
| m05 | bow | clear | 38% | 25% | 17% | 11% | 6% | 4% |
| m05 | bow | boss | 69% | 46% | 30% | 21% | 12% | 6% |
| m05 | bow | win rate (pp) | none | 66 pp | 47 pp | 33 pp | 19 pp | 10 pp |
| m05 | staff | score | 115% | 77% | 50% | 35% | 20% | 11% |
| m05 | staff | dmg | 175% | 117% | 76% | 52% | 30% | 16% |
| m05 | staff | clear | 31% | 20% | 13% | 9% | 5% | 3% |
| m05 | staff | boss | 44% | 29% | 19% | 13% | 8% | 4% |
| m05 | staff | win rate (pp) | none | 82 pp | 58 pp | 41 pp | 24 pp | 13 pp |

## 3. Three seeds of the same game

Binomial with the win rate of table 1. "Differ by >= 2" = two batches of 3 runs of the SAME game differ by two or three wins.

| persona | weapon | win rate | 0 / 3 | 1 / 3 | 2 / 3 | 3 / 3 | two batches differ by >= 1 win | by >= 2 wins |
|---|---|---|---|---|---|---|---|---|
| expert | blade | 92% | 0% | 2% | 21% | 77% | 36% | 3% |
| expert | bow | 22% | 48% | 40% | 11% | 1% | 60% | 12% |
| expert | staff | 33% | 30% | 44% | 22% | 4% | 66% | 19% |
| m05 | blade | 68% | 3% | 21% | 44% | 32% | 66% | 18% |
| m05 | bow | 17% | 58% | 35% | 7% | 0% | 54% | 9% |
| m05 | staff | 32% | 32% | 44% | 21% | 3% | 66% | 18% |

## 4. What-if rows against base, paired by seed

r = correlation of the two runs of one seed (1 = the seed fixes the run, 0 = the seed tells nothing once anything changes). "flipped" = seeds whose result changed (win <-> not a win).

| cfg | persona | weapon | n | flipped | win pp [95%] | score diff [95%] | r score | dmg diff [95%] | r dmg | clear diff [95%] | r clear | boss s diff [95%] | r boss |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| crit15 | expert | blade | 60 | 6 (10%) | +7 [-1, +15] | +0.18 [-0.03, +0.38] | -0.11 | -0.0 [-0.6, +0.5] | -0.09 | -0.7 [-1.1, -0.3] | 0.07 | -7.8 [-13.6, -2.0] | 0.08 |
| crit15 | expert | bow | 60 | 27 (45%) | +25 [+9, +41] | +0.65 [+0.17, +1.12] | 0.07 | -0.5 [-1.2, +0.3] | 0.23 | -1.5 [-2.9, -0.1] | 0.18 | -1.8 [-10.2, +6.6] | 0.06 |
| crit15 | expert | staff | 60 | 22 (37%) | +17 [+2, +32] | +0.52 [+0.07, +0.97] | 0.28 | -0.3 [-0.7, +0.1] | 0.20 | -1.2 [-1.8, -0.5] | 0.07 | -3.4 [-8.1, +1.3] | 0.12 |
| crit15 | m05 | blade | 60 | 21 (35%) | +5 [-10, +20] | +0.36 [-0.01, +0.74] | 0.36 | -0.1 [-0.8, +0.7] | 0.08 | +0.1 [-0.3, +0.5] | 0.10 | -2.7 [-7.2, +1.8] | 0.49 |
| crit15 | m05 | bow | 60 | 22 (37%) | +17 [+2, +32] | +0.64 [+0.09, +1.19] | 0.00 | -0.2 [-1.2, +0.7] | 0.45 | -0.9 [-2.0, +0.3] | 0.11 | -5.1 [-14.4, +4.2] | 0.01 |
| crit15 | m05 | staff | 60 | 27 (45%) | +12 [-5, +29] | +0.30 [-0.20, +0.80] | 0.07 | +0.1 [-0.5, +0.6] | 0.06 | -1.2 [-1.9, -0.6] | 0.10 | -6.4 [-11.1, -1.8] | -0.12 |

## 5. Would a small paired batch have shown the change? (score, paired by seed)

Random subsets of k seeds (4000 draws, seed 1): share whose paired 95% t interval of the score difference lies above 0 ("found"), below 0 ("wrong sign"), and share whose mean difference is simply positive.

| cfg | persona | weapon | k = 3: found / wrong / mean > 0 | k = 5 | k = 10 | k = 20 |
|---|---|---|---|---|---|---|
| crit15 | expert | blade | 2% / 1% / 63% | 2% / 1% / 69% | 2% / 0% / 76% | 6% / 0% / 89% |
| crit15 | expert | bow | 4% / 0% / 72% | 5% / 0% / 79% | 14% / 0% / 89% | 26% / 0% / 97% |
| crit15 | expert | staff | 2% / 0% / 71% | 2% / 0% / 76% | 11% / 0% / 84% | 18% / 0% / 95% |
| crit15 | m05 | blade | 2% / 1% / 64% | 1% / 0% / 70% | 5% / 0% / 78% | 9% / 0% / 91% |
| crit15 | m05 | bow | 3% / 0% / 71% | 4% / 0% / 75% | 10% / 0% / 84% | 19% / 0% / 95% |
| crit15 | m05 | staff | 4% / 1% / 62% | 3% / 1% / 64% | 6% / 0% / 69% | 6% / 0% / 78% |

# complete
