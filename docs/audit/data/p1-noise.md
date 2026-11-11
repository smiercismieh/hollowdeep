# P1 noise of bot batches (computed by `tools/audit/p1_noise.py` from `data/p1-noise-full.json`)

Runs: 1080 (page errors: 0), args: `--personas [{"name":"expert"},{"name":"m05","miss":0.05}] --weapons blade,bow,staff --seeds 301-360 --cfgs [{"name":"base"},{"name":"spd261","cfg":{"player":{"speed":261}}},{"name":"hp110","cfg":{"player":{"maxHp":110}}}] --jobs 4 --compact --out docs/audit/data/p1-noise-full.json`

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
| hp110 | expert | blade | 60 | 2 (3%) | +3 [-1, +8] | +0.11 [-0.02, +0.23] | 0.68 | +0.0 [-0.2, +0.2] | 0.87 | +0.0 [-0.1, +0.1] | 0.96 | +0.5 [-1.1, +2.0] | 0.95 |
| hp110 | expert | bow | 60 | 4 (7%) | +3 [-3, +10] | +0.14 [-0.02, +0.29] | 0.87 | -0.0 [-0.3, +0.2] | 0.92 | -0.2 [-0.5, +0.1] | 0.98 | +2.1 [-0.2, +4.5] | 0.91 |
| hp110 | expert | staff | 60 | 6 (10%) | +3 [-5, +11] | +0.12 [-0.12, +0.35] | 0.79 | -0.1 [-0.2, +0.0] | 0.94 | -0.1 [-0.1, +0.0] | 0.99 | +1.2 [-0.8, +3.3] | 0.85 |
| hp110 | m05 | blade | 60 | 9 (15%) | +2 [-8, +12] | +0.09 [-0.14, +0.32] | 0.80 | -0.0 [-0.3, +0.3] | 0.82 | +0.1 [-0.2, +0.3] | 0.75 | -1.4 [-4.0, +1.2] | 0.84 |
| hp110 | m05 | bow | 60 | 5 (8%) | -2 [-9, +6] | +0.19 [-0.06, +0.44] | 0.74 | +0.4 [-0.0, +0.7] | 0.90 | +0.8 [+0.1, +1.6] | 0.71 | +3.0 [-0.6, +6.5] | 0.87 |
| hp110 | m05 | staff | 60 | 8 (13%) | +10 [+1, +19] | +0.21 [-0.01, +0.44] | 0.80 | +0.1 [-0.1, +0.3] | 0.91 | -0.1 [-0.2, -0.0] | 0.99 | +2.0 [-0.0, +4.0] | 0.79 |
| spd261 | expert | blade | 60 | 10 (17%) | +0 [-10, +10] | -0.02 [-0.27, +0.23] | -0.13 | +0.2 [-0.3, +0.7] | 0.23 | -0.1 [-0.5, +0.3] | 0.20 | -0.5 [-6.5, +5.5] | 0.12 |
| spd261 | expert | bow | 60 | 21 (35%) | +15 [+0, +30] | +0.38 [-0.04, +0.79] | 0.23 | -0.3 [-1.1, +0.6] | 0.01 | -0.2 [-1.7, +1.3] | 0.00 | +4.4 [-3.4, +12.2] | 0.04 |
| spd261 | expert | staff | 60 | 22 (37%) | +20 [+5, +35] | +0.63 [+0.21, +1.06] | 0.34 | -0.1 [-0.6, +0.3] | 0.11 | -0.2 [-0.8, +0.5] | -0.03 | +3.7 [-0.9, +8.3] | 0.21 |
| spd261 | m05 | blade | 60 | 30 (50%) | -3 [-21, +15] | -0.01 [-0.51, +0.49] | 0.03 | +0.2 [-0.6, +1.0] | -0.03 | +0.1 [-0.4, +0.7] | -0.12 | +1.2 [-4.7, +7.1] | 0.07 |
| spd261 | m05 | bow | 60 | 15 (25%) | -2 [-14, +11] | +0.23 [-0.25, +0.72] | 0.01 | -0.1 [-1.1, +0.8] | 0.30 | +1.2 [-0.0, +2.5] | 0.01 | -2.8 [-9.9, +4.2] | 0.41 |
| spd261 | m05 | staff | 60 | 28 (47%) | +17 [-0, +34] | +0.49 [-0.03, +1.01] | 0.05 | +0.3 [-0.3, +1.0] | -0.11 | -0.2 [-0.9, +0.5] | 0.08 | +0.7 [-4.1, +5.5] | -0.10 |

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
