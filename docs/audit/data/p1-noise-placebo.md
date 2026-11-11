# P1 noise of bot batches (computed by `tools/audit/p1_noise.py` from `data/p1-noise-placebo.json`)

Runs: 480 (page errors: 0), args: `--personas [{"name":"expert"}] --weapons bow,staff --seeds 361-420 --cfgs [{"name":"base"},{"name":"spd259","cfg":{"player":{"speed":259}}},{"name":"spd261","cfg":{"player":{"speed":261}}},{"name":"acc241","cfg":{"player":{"accel":24.1}}}] --jobs 4 --compact --out docs/audit/data/p1-noise-placebo.json`

## 1. Spread over seeds (base game, Pact 0, full runs)

| persona | weapon | n | wins | win % [Wilson 95%] | score mean (SD) | dmg / room mean (SD) | clear s mean (SD) | CV score / dmg / clear |
|---|---|---|---|---|---|---|---|---|
| expert | bow | 60 | 16 | 27 [17-39] | 3.53 (1.39) | 4.2 (2.5) | 29.2 (3.9) | 39% / 59% / 13% |
| expert | staff | 60 | 21 | 35 [24-48] | 3.86 (1.44) | 1.6 (1.5) | 21.9 (2.1) | 37% / 91% / 10% |

## 2. Smallest difference two batches can show (two-sided 5%, power 80%; unpaired, n runs per side)

Share of the mean, from the SDs of table 1: 2.8 x SD x sqrt(2 / n). A real difference below the number is more likely missed than found.

| persona | weapon | metric | n = 3 | n = 5 | n = 10 | n = 20 | n = 60 | n = 200 |
|---|---|---|---|---|---|---|---|---|
| expert | bow | score | 90% | 70% | 49% | 35% | 20% | 11% |
| expert | bow | dmg | 136% | 105% | 74% | 53% | 30% | 17% |
| expert | bow | clear | 31% | 24% | 17% | 12% | 7% | 4% |
| expert | bow | win rate (pp) | 101 pp | 78 pp | 55 pp | 39 pp | 23 pp | 12 pp |
| expert | staff | score | 85% | 66% | 47% | 33% | 19% | 10% |
| expert | staff | dmg | 207% | 161% | 114% | 80% | 46% | 25% |
| expert | staff | clear | 22% | 17% | 12% | 9% | 5% | 3% |
| expert | staff | win rate (pp) | 109 pp | 84 pp | 60 pp | 42 pp | 24 pp | 13 pp |

## 3. Three seeds of the same game

Binomial with the win rate of table 1. "Differ by >= 2" = two batches of 3 runs of the SAME game differ by two or three wins.

| persona | weapon | win rate | 0 / 3 | 1 / 3 | 2 / 3 | 3 / 3 | two batches differ by >= 1 win | by >= 2 wins |
|---|---|---|---|---|---|---|---|---|
| expert | bow | 27% | 39% | 43% | 16% | 2% | 63% | 15% |
| expert | staff | 35% | 27% | 44% | 24% | 4% | 67% | 19% |

## 4. What-if rows against base, paired by seed

r = correlation of the two runs of one seed (1 = the seed fixes the run, 0 = the seed tells nothing once anything changes). "flipped" = seeds whose result changed (win <-> not a win).

| cfg | persona | weapon | n | flipped | win pp [95%] | score diff [95%] | r score | dmg diff [95%] | r dmg | clear diff [95%] | r clear |
|---|---|---|---|---|---|---|---|---|---|---|---|
| acc241 | expert | bow | 60 | 27 (45%) | +12 [-5, +29] | +0.31 [-0.20, +0.82] | 0.06 | -0.4 [-1.2, +0.4] | 0.15 | -0.1 [-1.4, +1.2] | 0.01 |
| acc241 | expert | staff | 60 | 27 (45%) | +15 [-2, +32] | +0.41 [-0.10, +0.91] | 0.14 | +0.1 [-0.4, +0.5] | 0.04 | -0.4 [-1.2, +0.3] | -0.19 |
| spd259 | expert | bow | 60 | 27 (45%) | +15 [-2, +32] | +0.36 [-0.14, +0.86] | 0.10 | -0.4 [-1.2, +0.4] | 0.14 | -0.6 [-1.9, +0.6] | 0.20 |
| spd259 | expert | staff | 60 | 28 (47%) | +0 [-17, +17] | -0.03 [-0.55, +0.50] | -0.02 | +0.4 [-0.1, +0.9] | 0.16 | -0.1 [-0.8, +0.6] | 0.01 |
| spd261 | expert | bow | 60 | 21 (35%) | +2 [-13, +17] | -0.06 [-0.54, +0.42] | 0.15 | +0.3 [-0.6, +1.2] | -0.07 | -0.5 [-1.8, +0.9] | 0.05 |
| spd261 | expert | staff | 60 | 28 (47%) | +3 [-14, +21] | -0.01 [-0.54, +0.52] | 0.05 | +0.2 [-0.3, +0.7] | -0.08 | -0.6 [-1.4, +0.1] | -0.05 |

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
