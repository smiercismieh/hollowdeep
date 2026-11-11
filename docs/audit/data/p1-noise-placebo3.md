# P1 noise of bot batches (computed by `tools/audit/p1_noise.py` from `data/p1-noise-placebo3.json`)

Runs: 960 (page errors: 0), args: `--personas [{"name":"expert"}] --weapons bow,staff --seeds 421-540 --cfgs [{"name":"base"},{"name":"spd259","cfg":{"player":{"speed":259}}},{"name":"spd261","cfg":{"player":{"speed":261}}},{"name":"acc241","cfg":{"player":{"accel":24.1}}}] --jobs 4 --compact --out docs/audit/data/p1-noise-placebo3.json`

## 1. Spread over seeds (base game, Pact 0, full runs)

| persona | weapon | n | wins | win % [Wilson 95%] | score mean (SD) | dmg / room mean (SD) | clear s mean (SD) | s per boss killed mean (SD) | CV score / dmg / clear / boss |
|---|---|---|---|---|---|---|---|---|---|
| expert | bow | 120 | 39 | 32 [25-41] | 3.66 (1.50) | 3.9 (2.4) | 28.1 (3.6) | 103.2 (22.2) | 41% / 62% / 13% / 21% |
| expert | staff | 120 | 62 | 52 [43-60] | 4.33 (1.49) | 1.7 (1.4) | 21.3 (1.8) | 78.8 (15.2) | 34% / 86% / 8% / 19% |

## 2. Smallest difference two batches can show (two-sided 5%, power 80%; unpaired, n runs per side)

Share of the mean, from the SDs of table 1: (t 0.975 + t 0.80, at 2n - 2 df) x SD x sqrt(2 / n). A true difference of that size is found in 80% of attempts, one of 0.7 of it in about half. The SDs come from this batch alone (60 runs a cell) and move by a fifth between batches. Win rate: normal approximation, not valid at n = 3 (3 of 3 against 0 of 3 has p = 0.10: nothing can be shown) and rough at n = 5.

| persona | weapon | metric | n = 3 | n = 5 | n = 10 | n = 20 | n = 60 | n = 200 |
|---|---|---|---|---|---|---|---|---|
| expert | bow | score | 125% | 83% | 54% | 37% | 21% | 12% |
| expert | bow | dmg | 188% | 125% | 82% | 56% | 32% | 17% |
| expert | bow | clear | 38% | 26% | 17% | 12% | 7% | 4% |
| expert | bow | boss | 65% | 43% | 28% | 20% | 11% | 6% |
| expert | bow | win rate (pp) | none | 83 pp | 59 pp | 41 pp | 24 pp | 13 pp |
| expert | staff | score | 105% | 70% | 46% | 31% | 18% | 10% |
| expert | staff | dmg | 262% | 174% | 114% | 78% | 45% | 24% |
| expert | staff | clear | 26% | 17% | 11% | 8% | 4% | 2% |
| expert | staff | boss | 58% | 39% | 25% | 17% | 10% | 5% |
| expert | staff | win rate (pp) | none | 88 pp | 63 pp | 44 pp | 26 pp | 14 pp |

## 3. Three seeds of the same game

Binomial with the win rate of table 1. "Differ by >= 2" = two batches of 3 runs of the SAME game differ by two or three wins.

| persona | weapon | win rate | 0 / 3 | 1 / 3 | 2 / 3 | 3 / 3 | two batches differ by >= 1 win | by >= 2 wins |
|---|---|---|---|---|---|---|---|---|
| expert | bow | 32% | 31% | 44% | 21% | 3% | 66% | 18% |
| expert | staff | 52% | 11% | 36% | 39% | 14% | 69% | 22% |

## 4. What-if rows against base, paired by seed

r = correlation of the two runs of one seed (1 = the seed fixes the run, 0 = the seed tells nothing once anything changes). "flipped" = seeds whose result changed (win <-> not a win).

| cfg | persona | weapon | n | flipped | win pp [95%] | score diff [95%] | r score | dmg diff [95%] | r dmg | clear diff [95%] | r clear | boss s diff [95%] | r boss |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| acc241 | expert | bow | 120 | 56 (47%) | +0 [-12, +12] | -0.06 [-0.44, +0.33] | 0.00 | +0.2 [-0.5, +0.8] | -0.07 | +0.1 [-0.8, +1.0] | 0.00 | +8.5 [+2.8, +14.3] | 0.15 |
| acc241 | expert | staff | 120 | 61 (51%) | -6 [-19, +7] | -0.19 [-0.58, +0.20] | 0.00 | -0.2 [-0.5, +0.2] | -0.12 | +0.2 [-0.3, +0.6] | 0.12 | -2.0 [-5.8, +1.8] | 0.06 |
| spd259 | expert | bow | 120 | 53 (44%) | +1 [-11, +13] | -0.09 [-0.46, +0.29] | 0.05 | +0.3 [-0.4, +0.9] | -0.06 | +0.3 [-0.5, +1.1] | 0.12 | +7.0 [+0.5, +13.6] | 0.06 |
| spd259 | expert | staff | 120 | 61 (51%) | -6 [-19, +7] | -0.19 [-0.58, +0.20] | -0.03 | -0.1 [-0.5, +0.2] | -0.01 | -0.3 [-0.7, +0.2] | 0.06 | -2.3 [-6.3, +1.7] | -0.06 |
| spd261 | expert | bow | 120 | 51 (42%) | -2 [-14, +9] | -0.09 [-0.47, +0.29] | -0.04 | +0.1 [-0.5, +0.7] | 0.03 | +0.4 [-0.5, +1.3] | 0.02 | +4.5 [-1.2, +10.2] | 0.15 |
| spd261 | expert | staff | 120 | 63 (52%) | -4 [-17, +9] | -0.13 [-0.52, +0.26] | -0.05 | -0.0 [-0.4, +0.3] | 0.12 | +0.3 [-0.2, +0.8] | 0.01 | -0.4 [-4.3, +3.6] | -0.07 |

## 5. Would a small paired batch have shown the change? (score, paired by seed)

Random subsets of k seeds (4000 draws, seed 1): share whose paired 95% t interval of the score difference lies above 0 ("found"), below 0 ("wrong sign"), and share whose mean difference is simply positive.

| cfg | persona | weapon | k = 3: found / wrong / mean > 0 | k = 5 | k = 10 | k = 20 |
|---|---|---|---|---|---|---|
| acc241 | expert | bow | 2% / 2% / 48% | 1% / 2% / 47% | 2% / 2% / 48% | 1% / 2% / 44% |
| acc241 | expert | staff | 1% / 2% / 46% | 1% / 2% / 43% | 1% / 4% / 38% | 1% / 4% / 34% |
| spd259 | expert | bow | 2% / 1% / 46% | 1% / 2% / 47% | 1% / 4% / 45% | 1% / 3% / 42% |
| spd259 | expert | staff | 1% / 3% / 43% | 1% / 2% / 42% | 1% / 4% / 40% | 0% / 4% / 32% |
| spd261 | expert | bow | 1% / 2% / 44% | 1% / 2% / 44% | 1% / 4% / 45% | 1% / 3% / 41% |
| spd261 | expert | staff | 2% / 2% / 46% | 1% / 2% / 46% | 1% / 4% / 42% | 1% / 4% / 37% |

# complete
