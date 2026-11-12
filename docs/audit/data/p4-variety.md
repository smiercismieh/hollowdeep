# P4: run variety (computed by `tools/audit/p4_variety.py` from room records)

A foe-type set ignores counts; exact counts compare the full kill tally of the room. Chamber positions with fewer than 5 rooms are left out.

## Human runs, builds 0.97.24+ (72 runs)

| biome | chamber | rooms | distinct foe-type sets | P(two runs share the set) | P(share exact counts) |
|---|---|---|---|---|---|
| 1 | 1 | 53 | 3 | 76% | 3% |
| 1 | 2 | 48 | 6 | 31% | 1% |
| 1 | 3 | 47 | 15 | 11% | 0% |
| 1 | 4 | 46 | 7 | 29% | 0% |
| 1 | 5 | 45 | 7 | 30% | 0% |
| 1 | 6 | 44 | 8 | 24% | 0% |
| 2 | 1 | 36 | 23 | 3% | 0% |
| 2 | 2 | 35 | 27 | 2% | 0% |
| 2 | 3 | 35 | 30 | 1% | 0% |
| 2 | 4 | 35 | 23 | 3% | 0% |
| 2 | 5 | 35 | 21 | 6% | 0% |
| 2 | 6 | 35 | 24 | 3% | 0% |
| 3 | 1 | 32 | 19 | 4% | 0% |
| 3 | 2 | 32 | 21 | 5% | 0% |
| 3 | 3 | 32 | 24 | 2% | 0% |
| 3 | 4 | 32 | 15 | 9% | 0% |
| 3 | 5 | 32 | 16 | 7% | 0% |
| 3 | 6 | 31 | 19 | 6% | 0% |
| 4 | 1 | 31 | 2 | 82% | 17% |
| 4 | 2 | 31 | 10 | 11% | 3% |
| 4 | 3 | 31 | 1 | 100% | 100% |
| 4 | 4 | 31 | 15 | 6% | 1% |
| 4 | 5 | 31 | 10 | 25% | 2% |
| 4 | 6 | 31 | 15 | 8% | 1% |

Biome 1 reward sequence (first 6 rooms): 44 runs, 25 distinct, P(two runs share it) = 6.2%. Most common: (('boon', 'boon', 'boon', 'boon', 'boon', 'boon'), 10)

## Bot runs, 0.97.89 (botbatch export) (180 runs)

| biome | chamber | rooms | distinct foe-type sets | P(two runs share the set) | P(share exact counts) |
|---|---|---|---|---|---|
| 1 | 1 | 180 | 5 | 52% | 7% |
| 1 | 2 | 180 | 8 | 26% | 2% |
| 1 | 3 | 180 | 21 | 10% | 1% |
| 1 | 4 | 180 | 12 | 21% | 0% |
| 1 | 5 | 180 | 10 | 31% | 0% |
| 1 | 6 | 180 | 14 | 18% | 0% |
| 2 | 1 | 178 | 51 | 3% | 0% |
| 2 | 2 | 178 | 79 | 2% | 0% |
| 2 | 3 | 178 | 90 | 1% | 0% |
| 2 | 4 | 178 | 59 | 3% | 0% |
| 2 | 5 | 178 | 56 | 3% | 0% |
| 2 | 6 | 178 | 68 | 2% | 0% |
| 3 | 1 | 171 | 45 | 5% | 0% |
| 3 | 2 | 163 | 60 | 3% | 0% |
| 3 | 3 | 148 | 81 | 1% | 0% |
| 3 | 4 | 130 | 51 | 4% | 0% |
| 3 | 5 | 109 | 39 | 5% | 0% |
| 3 | 6 | 89 | 48 | 2% | 0% |
| 4 | 1 | 9 | 2 | 78% | 19% |
| 4 | 2 | 6 | 5 | 7% | 7% |

Biome 1 reward sequence (first 6 rooms): 180 runs, 59 distinct, P(two runs share it) = 5.7%. Most common: (('boon', 'boon', 'boon', 'boon', 'boon', 'boon'), 35)

# complete
