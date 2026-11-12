# P4: run variety (computed by `tools/audit/p4_variety.py` from room records)

A foe-type set ignores counts; exact counts compare the full kill tally of the room. Chamber positions with fewer than 5 rooms are left out.

## Human runs, builds 0.97.24+ (124 runs)

| biome | chamber | rooms | distinct foe-type sets | P(two runs share the set) | P(share exact counts) |
|---|---|---|---|---|---|
| 1 | 1 | 101 | 3 | 66% | 5% |
| 1 | 2 | 91 | 6 | 35% | 3% |
| 1 | 3 | 90 | 15 | 12% | 2% |
| 1 | 4 | 89 | 7 | 26% | 2% |
| 1 | 5 | 88 | 7 | 30% | 2% |
| 1 | 6 | 85 | 8 | 22% | 2% |
| 2 | 1 | 67 | 23 | 5% | 2% |
| 2 | 2 | 66 | 27 | 4% | 2% |
| 2 | 3 | 66 | 30 | 3% | 2% |
| 2 | 4 | 66 | 23 | 5% | 2% |
| 2 | 5 | 66 | 21 | 7% | 2% |
| 2 | 6 | 66 | 24 | 4% | 2% |
| 3 | 1 | 57 | 19 | 7% | 3% |
| 3 | 2 | 57 | 21 | 6% | 2% |
| 3 | 3 | 57 | 24 | 4% | 2% |
| 3 | 4 | 57 | 15 | 10% | 2% |
| 3 | 5 | 57 | 16 | 8% | 2% |
| 3 | 6 | 56 | 19 | 5% | 2% |
| 4 | 1 | 56 | 2 | 78% | 21% |
| 4 | 2 | 56 | 10 | 13% | 5% |
| 4 | 3 | 56 | 1 | 100% | 100% |
| 4 | 4 | 56 | 15 | 9% | 4% |
| 4 | 5 | 56 | 10 | 28% | 4% |
| 4 | 6 | 56 | 15 | 11% | 5% |

Biome 1 reward sequence (first 6 rooms): 85 runs, 25 distinct, P(two runs share it) = 8.4%. Most common: (('boon', 'boon', 'boon', 'boon', 'boon', 'boon'), 21)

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
