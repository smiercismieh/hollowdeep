# P1 noise of bot batches (computed by `tools/audit/p1_noise.py` from `data/p1-noise-placebo.json`)

Runs: 480 (page errors: 0), args: `--personas [{"name":"expert"}] --weapons bow,staff --seeds 361-420 --cfgs [{"name":"base"},{"name":"spd259","cfg":{"player":{"speed":259}}},{"name":"spd261","cfg":{"player":{"speed":261}}},{"name":"acc241","cfg":{"player":{"accel":24.1}}}] --jobs 4 --compact --out docs/audit/data/p1-noise-placebo.json`

## 1. Spread over seeds (base game, Pact 0, full runs)

| persona | weapon | n | wins | win % [Wilson 95%] | score mean (SD) | dmg / room mean (SD) | clear s mean (SD) | s per boss killed mean (SD) | CV score / dmg / clear / boss |
|---|---|---|---|---|---|---|---|---|---|
| expert | bow | 60 | 16 | 27 [17-39] | 3.53 (1.39) | 4.2 (2.5) | 29.2 (3.9) | 105.5 (28.7) | 39% / 59% / 13% / 27% |
| expert | staff | 60 | 21 | 35 [24-48] | 3.86 (1.44) | 1.6 (1.5) | 21.9 (2.1) | 75.9 (14.3) | 37% / 91% / 10% / 19% |

## 2. Smallest difference two batches can show (two-sided 5%, power 80%; unpaired, n runs per side)

Share of the mean, from the SDs of table 1: (t 0.975 + t 0.80, at 2n - 2 df) x SD x sqrt(2 / n). A true difference of that size is found in 80% of attempts, one of 0.7 of it in about half. The SDs come from this batch alone (60 runs a cell) and move by a fifth between batches. Win rate: normal approximation, not valid at n = 3 (3 of 3 against 0 of 3 has p = 0.10: nothing can be shown) and rough at n = 5.

| persona | weapon | metric | n = 3 | n = 5 | n = 10 | n = 20 | n = 60 | n = 200 |
|---|---|---|---|---|---|---|---|---|
| expert | bow | score | 119% | 79% | 52% | 36% | 20% | 11% |
| expert | bow | dmg | 180% | 120% | 79% | 54% | 31% | 17% |
| expert | bow | clear | 41% | 27% | 18% | 12% | 7% | 4% |
| expert | bow | boss | 82% | 55% | 36% | 25% | 14% | 8% |
| expert | bow | win rate (pp) | none | 78 pp | 55 pp | 39 pp | 23 pp | 12 pp |
| expert | staff | score | 113% | 75% | 49% | 34% | 19% | 10% |
| expert | staff | dmg | 275% | 183% | 120% | 82% | 47% | 25% |
| expert | staff | clear | 30% | 20% | 13% | 9% | 5% | 3% |
| expert | staff | boss | 57% | 38% | 25% | 17% | 10% | 5% |
| expert | staff | win rate (pp) | none | 84 pp | 60 pp | 42 pp | 24 pp | 13 pp |

## 3. Three seeds of the same game

Binomial with the win rate of table 1. "Differ by >= 2" = two batches of 3 runs of the SAME game differ by two or three wins.

| persona | weapon | win rate | 0 / 3 | 1 / 3 | 2 / 3 | 3 / 3 | two batches differ by >= 1 win | by >= 2 wins |
|---|---|---|---|---|---|---|---|---|
| expert | bow | 27% | 39% | 43% | 16% | 2% | 63% | 15% |
| expert | staff | 35% | 27% | 44% | 24% | 4% | 67% | 19% |

## 4. What-if rows against base, paired by seed

r = correlation of the two runs of one seed (1 = the seed fixes the run, 0 = the seed tells nothing once anything changes). "flipped" = seeds whose result changed (win <-> not a win).

| cfg | persona | weapon | n | flipped | win pp [95%] | score diff [95%] | r score | dmg diff [95%] | r dmg | clear diff [95%] | r clear | boss s diff [95%] | r boss |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| acc241 | expert | bow | 60 | 27 (45%) | +12 [-5, +29] | +0.31 [-0.20, +0.82] | 0.06 | -0.4 [-1.2, +0.4] | 0.15 | -0.1 [-1.4, +1.2] | 0.01 | +6.4 [-3.1, +15.9] | 0.19 |
| acc241 | expert | staff | 60 | 27 (45%) | +15 [-2, +32] | +0.41 [-0.10, +0.91] | 0.14 | +0.1 [-0.4, +0.5] | 0.04 | -0.4 [-1.2, +0.3] | -0.19 | +1.5 [-3.9, +6.8] | 0.09 |
| spd259 | expert | bow | 60 | 27 (45%) | +15 [-2, +32] | +0.36 [-0.14, +0.86] | 0.10 | -0.4 [-1.2, +0.4] | 0.14 | -0.6 [-1.9, +0.6] | 0.20 | +1.3 [-7.7, +10.3] | 0.06 |
| spd259 | expert | staff | 60 | 28 (47%) | +0 [-17, +17] | -0.03 [-0.55, +0.50] | -0.02 | +0.4 [-0.1, +0.9] | 0.16 | -0.1 [-0.8, +0.6] | 0.01 | -0.9 [-5.3, +3.6] | 0.21 |
| spd261 | expert | bow | 60 | 21 (35%) | +2 [-13, +17] | -0.06 [-0.54, +0.42] | 0.15 | +0.3 [-0.6, +1.2] | -0.07 | -0.5 [-1.8, +0.9] | 0.05 | +3.0 [-6.6, +12.7] | 0.04 |
| spd261 | expert | staff | 60 | 28 (47%) | +3 [-14, +21] | -0.01 [-0.54, +0.52] | 0.05 | +0.2 [-0.3, +0.7] | -0.08 | -0.6 [-1.4, +0.1] | -0.05 | +0.6 [-4.6, +5.8] | -0.03 |

## 5. Would a small paired batch have shown the change? (score, paired by seed)

Random subsets of k seeds (4000 draws, seed 1): share whose paired 95% t interval of the score difference lies above 0 ("found"), below 0 ("wrong sign"), and share whose mean difference is simply positive.

| cfg | persona | weapon | k = 3: found / wrong / mean > 0 | k = 5 | k = 10 | k = 20 |
|---|---|---|---|---|---|---|
| acc241 | expert | bow | 3% / 1% / 60% | 3% / 0% / 64% | 6% / 0% / 71% | 6% / 0% / 80% |
| acc241 | expert | staff | 2% / 0% / 63% | 2% / 0% / 67% | 7% / 0% / 76% | 10% / 0% / 87% |
| spd259 | expert | bow | 3% / 1% / 60% | 4% / 0% / 67% | 7% / 0% / 73% | 8% / 0% / 84% |
| spd259 | expert | staff | 1% / 2% / 48% | 1% / 1% / 48% | 2% / 2% / 48% | 1% / 1% / 47% |
| spd261 | expert | bow | 1% / 1% / 44% | 0% / 1% / 46% | 1% / 2% / 46% | 1% / 1% / 45% |
| spd261 | expert | staff | 1% / 2% / 49% | 1% / 1% / 50% | 2% / 2% / 49% | 1% / 1% / 50% |

# complete
