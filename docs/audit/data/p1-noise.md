# P1 noise of bot batches (computed by `tools/audit/p1_noise.py` from `data/p1-noise-full.json`)

Runs: 1080 (page errors: 0), args: `--personas [{"name":"expert"},{"name":"m05","miss":0.05}] --weapons blade,bow,staff --seeds 301-360 --cfgs [{"name":"base"},{"name":"spd261","cfg":{"player":{"speed":261}}},{"name":"hp110","cfg":{"player":{"maxHp":110}}}] --jobs 4 --compact --out docs/audit/data/p1-noise-full.json`

## 1. Spread over seeds (base game, Pact 0, full runs)

| persona | weapon | n | wins | win % [Wilson 95%] | score mean (SD) | dmg / room mean (SD) | clear s mean (SD) | CV score / dmg / clear |
|---|---|---|---|---|---|---|---|---|
| expert | blade | 60 | 55 | 92 [82-96] | 5.43 (0.69) | 3.0 (1.6) | 20.0 (1.3) | 13% / 54% / 7% |
| expert | bow | 60 | 13 | 22 [13-34] | 3.40 (1.17) | 4.1 (2.5) | 29.3 (5.0) | 34% / 60% / 17% |
| expert | staff | 60 | 20 | 33 [23-46] | 3.80 (1.42) | 1.7 (1.2) | 21.7 (2.0) | 37% / 72% / 9% |
| m05 | blade | 60 | 41 | 68 [56-79] | 4.48 (1.44) | 7.4 (2.0) | 19.2 (1.4) | 32% / 28% / 7% |
| m05 | bow | 60 | 10 | 17 [9-28] | 2.70 (1.42) | 5.9 (3.4) | 27.4 (3.4) | 53% / 58% / 13% |
| m05 | staff | 60 | 19 | 32 [21-44] | 3.71 (1.41) | 2.6 (1.5) | 21.7 (2.2) | 38% / 58% / 10% |

## 2. Smallest difference two batches can show (two-sided 5%, power 80%; unpaired, n runs per side)

Share of the mean, from the SDs of table 1: 2.8 x SD x sqrt(2 / n). A real difference below the number is more likely missed than found.

| persona | weapon | metric | n = 3 | n = 5 | n = 10 | n = 20 | n = 60 | n = 200 |
|---|---|---|---|---|---|---|---|---|
| expert | blade | score | 29% | 23% | 16% | 11% | 7% | 4% |
| expert | blade | dmg | 124% | 96% | 68% | 48% | 28% | 15% |
| expert | blade | clear | 15% | 12% | 8% | 6% | 3% | 2% |
| expert | blade | win rate (pp) | 63 pp | 49 pp | 35 pp | 24 pp | 14 pp | 8 pp |
| expert | bow | score | 79% | 61% | 43% | 30% | 18% | 10% |
| expert | bow | dmg | 138% | 107% | 76% | 54% | 31% | 17% |
| expert | bow | clear | 39% | 30% | 21% | 15% | 9% | 5% |
| expert | bow | win rate (pp) | 94 pp | 73 pp | 52 pp | 36 pp | 21 pp | 12 pp |
| expert | staff | score | 86% | 66% | 47% | 33% | 19% | 10% |
| expert | staff | dmg | 165% | 128% | 90% | 64% | 37% | 20% |
| expert | staff | clear | 21% | 16% | 11% | 8% | 5% | 3% |
| expert | staff | win rate (pp) | 108 pp | 83 pp | 59 pp | 42 pp | 24 pp | 13 pp |
| m05 | blade | score | 74% | 57% | 40% | 29% | 16% | 9% |
| m05 | blade | dmg | 63% | 49% | 34% | 24% | 14% | 8% |
| m05 | blade | clear | 16% | 13% | 9% | 6% | 4% | 2% |
| m05 | blade | win rate (pp) | 106 pp | 82 pp | 58 pp | 41 pp | 24 pp | 13 pp |
| m05 | bow | score | 120% | 93% | 66% | 47% | 27% | 15% |
| m05 | bow | dmg | 133% | 103% | 73% | 52% | 30% | 16% |
| m05 | bow | clear | 29% | 22% | 16% | 11% | 6% | 4% |
| m05 | bow | win rate (pp) | 85 pp | 66 pp | 47 pp | 33 pp | 19 pp | 10 pp |
| m05 | staff | score | 87% | 67% | 48% | 34% | 19% | 11% |
| m05 | staff | dmg | 132% | 102% | 72% | 51% | 29% | 16% |
| m05 | staff | clear | 23% | 18% | 13% | 9% | 5% | 3% |
| m05 | staff | win rate (pp) | 106 pp | 82 pp | 58 pp | 41 pp | 24 pp | 13 pp |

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

| cfg | persona | weapon | n | flipped | win pp [95%] | score diff [95%] | r score | dmg diff [95%] | r dmg | clear diff [95%] | r clear |
|---|---|---|---|---|---|---|---|---|---|---|---|
| hp110 | expert | blade | 60 | 2 (3%) | +3 [-1, +8] | +0.11 [-0.02, +0.23] | 0.68 | +0.0 [-0.2, +0.2] | 0.87 | +0.0 [-0.1, +0.1] | 0.96 |
| hp110 | expert | bow | 60 | 4 (7%) | +3 [-3, +10] | +0.14 [-0.02, +0.29] | 0.87 | -0.0 [-0.3, +0.2] | 0.92 | -0.2 [-0.5, +0.1] | 0.98 |
| hp110 | expert | staff | 60 | 6 (10%) | +3 [-5, +11] | +0.12 [-0.12, +0.35] | 0.79 | -0.1 [-0.2, +0.0] | 0.94 | -0.1 [-0.1, +0.0] | 0.99 |
| hp110 | m05 | blade | 60 | 9 (15%) | +2 [-8, +12] | +0.09 [-0.14, +0.32] | 0.80 | -0.0 [-0.3, +0.3] | 0.82 | +0.1 [-0.2, +0.3] | 0.75 |
| hp110 | m05 | bow | 60 | 5 (8%) | -2 [-9, +6] | +0.19 [-0.06, +0.44] | 0.74 | +0.4 [-0.0, +0.7] | 0.90 | +0.8 [+0.1, +1.6] | 0.71 |
| hp110 | m05 | staff | 60 | 8 (13%) | +10 [+1, +19] | +0.21 [-0.01, +0.44] | 0.80 | +0.1 [-0.1, +0.3] | 0.91 | -0.1 [-0.2, -0.0] | 0.99 |
| spd261 | expert | blade | 60 | 10 (17%) | +0 [-10, +10] | -0.02 [-0.27, +0.23] | -0.13 | +0.2 [-0.3, +0.7] | 0.23 | -0.1 [-0.5, +0.3] | 0.20 |
| spd261 | expert | bow | 60 | 21 (35%) | +15 [+0, +30] | +0.38 [-0.04, +0.79] | 0.23 | -0.3 [-1.1, +0.6] | 0.01 | -0.2 [-1.7, +1.3] | 0.00 |
| spd261 | expert | staff | 60 | 22 (37%) | +20 [+5, +35] | +0.63 [+0.21, +1.06] | 0.34 | -0.1 [-0.6, +0.3] | 0.11 | -0.2 [-0.8, +0.5] | -0.03 |
| spd261 | m05 | blade | 60 | 30 (50%) | -3 [-21, +15] | -0.01 [-0.51, +0.49] | 0.03 | +0.2 [-0.6, +1.0] | -0.03 | +0.1 [-0.4, +0.7] | -0.12 |
| spd261 | m05 | bow | 60 | 15 (25%) | -2 [-14, +11] | +0.23 [-0.25, +0.72] | 0.01 | -0.1 [-1.1, +0.8] | 0.30 | +1.2 [-0.0, +2.5] | 0.01 |
| spd261 | m05 | staff | 60 | 28 (47%) | +17 [-0, +34] | +0.49 [-0.03, +1.01] | 0.05 | +0.3 [-0.3, +1.0] | -0.11 | -0.2 [-0.9, +0.5] | 0.08 |

## 5. Would a small paired batch have shown the change? (score, paired by seed)

Random subsets of k seeds (4000 draws, seed 1): share whose paired 95% t interval of the score difference lies above 0 ("found"), below 0 ("wrong sign"), and share whose mean difference is simply positive.

| cfg | persona | weapon | k = 3: found / wrong / mean > 0 | k = 5 | k = 10 | k = 20 |
|---|---|---|---|---|---|---|
| hp110 | expert | blade | 5% / 0% / 78% | 10% / 0% / 76% | 11% / 0% / 79% | 6% / 0% / 92% |
| hp110 | expert | bow | 1% / 0% / 77% | 2% / 0% / 76% | 4% / 0% / 78% | 3% / 0% / 89% |
| hp110 | expert | staff | 1% / 0% / 71% | 1% / 0% / 72% | 3% / 0% / 72% | 2% / 0% / 76% |
| hp110 | m05 | blade | 5% / 0% / 69% | 3% / 0% / 65% | 4% / 0% / 62% | 3% / 0% / 70% |
| hp110 | m05 | bow | 1% / 0% / 73% | 1% / 0% / 74% | 2% / 0% / 74% | 6% / 0% / 85% |
| hp110 | m05 | staff | 1% / 0% / 72% | 2% / 0% / 72% | 2% / 0% / 78% | 6% / 0% / 89% |
| spd261 | expert | blade | 1% / 3% / 46% | 1% / 2% / 46% | 0% / 2% / 46% | 0% / 1% / 47% |
| spd261 | expert | bow | 2% / 1% / 64% | 2% / 0% / 70% | 7% / 0% / 78% | 11% / 0% / 90% |
| spd261 | expert | staff | 2% / 0% / 74% | 3% / 0% / 83% | 16% / 0% / 91% | 32% / 0% / 98% |
| spd261 | m05 | blade | 1% / 1% / 51% | 1% / 1% / 49% | 1% / 2% / 49% | 1% / 1% / 48% |
| spd261 | m05 | bow | 2% / 0% / 60% | 2% / 0% / 62% | 4% / 0% / 67% | 4% / 0% / 74% |
| spd261 | m05 | staff | 3% / 1% / 66% | 2% / 0% / 71% | 8% / 0% / 78% | 12% / 0% / 90% |

# complete
