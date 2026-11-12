# P4: Ember income and sinks (computed by `tools/audit/p4_economy.py` from `playtests/` and CONFIG)

## 1. Income per run (builds 0.97.40 and later; `kept` = banked)

| player | result | runs | banked per run (mean, median) | gathered per run | rooms per run | Pact points (range) | versions |
|---|---|---|---|---|---|---|---|
| maciej | death | 6 | 90, 81 | 181 | 12 | 2-2 | 0.97.45-0.97.53 |
| maciej | left | 3 | 44, 66 | 89 | 9 | 0-0 | 0.97.58-0.97.73 |
| maciej | win | 18 | 1277, 1172 | 1277 | 32 | 0-2 | 0.97.46-0.97.73 |
| michal | death | 2 | 450, 450 | 900 | 26 | 2-4 | 0.97.74-0.97.74 |
| michal | win | 7 | 1193, 1073 | 1193 | 32 | 2-4 | 0.97.54-0.97.74 |

## 2. Sinks (CONFIG)

| sink | Embers |
|---|---|
| hub upgrades, every tier (12 upgrades) | 7080 |
| variant unlocks (Shade 600, Maul / Downpour / Binder 1000; Volley and Glyphs free, Bastion hidden) | 3600 |
| talent tiers (3 tiers x 9 variants) | 17100 |
| **all** | **27780** |

Hub tiers: vigor [40, 120, 240], might [50, 150, 300], swiftness [60, 180], quickdash [60, 180], secondchance [500], fortune [100, 300], arsenal [150], sorcery [150], augury [250, 600], exile [300, 800], purse [150, 400, 800], stock [1200]. Gates (`meta.pactGate`): {'augury': 2, 'exile': 4, 'stock': 8}. Variant unlocks: {'2': {'pact': 2, 'price': 600}, '3': {'pact': 3, 'price': 1000}}. Talent tiers: [{'pact': 0, 'price': 300}, {'pact': 4, 'price': 600}, {'pact': 8, 'price': 1000}].

## 3. Runs to buy everything at the mean banked income of all these runs (914 per run)

- hub: 8 runs
- hub + variants: 12 runs
- everything: 30 runs

## 4. Exit-door rewards offered and taken (human runs, builds 0.97.40+; `doors`, `took`)

| door | offered | taken | taken / offered |
|---|---|---|---|
| boon | 654 | 558 | 85% |
| embers | 407 | 24 | 6% |
| maxhp | 328 | 68 | 21% |
| heal | 156 | 7 | 4% |
| boss | 118 | 118 | 100% |
| fountain | 99 | 34 | 34% |
| interlude | 87 | 87 | 100% |
| upgrade | 42 | 36 | 86% |

# complete
