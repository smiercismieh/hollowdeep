# P4 spot-check (night 2026-11-12)

Agent: `spot-check` (Sonnet). Read only; it reran both scripts.

| Problem | Verdict | Applied |
|---|---|---|
| Variant unlocks 4800: Volley and Glyphs are free (`CONFIG.variants.free`), Bastion hidden; the real Ember cost is 3600 | wrong | `p4_economy.py` fixed; totals 27 780, runs 8 / 12 / 30 (wins 6 / 9 / 22); gate text for the free variants corrected |
| Human variety "124 runs": `p4_variety.py` de-duplicated by (file-name tail, date), so cumulative exports under two names counted twice; by (player, date) it is 72 runs | wrong | script fixed; every human number in 3.5 recomputed (biome 1 chamber 1 76%, biome 4 chamber 1 82%, reward sequence 44 runs) |
| Bot columns of 3.5 cannot be reproduced without the export argument | cannot verify | the report now names the P3 export as the input |
| "Exact kill counts almost never repeat (0-5%)": bot 7% in two positions; the duel at 100% | overstated | reworded (0-7%, with the exceptions) |
| "One Forge visit buys about one ware"; "balanced" | overstated | one big or two small wares; "sized" instead of "balanced" |

Holds: 3.1 all rows (script reproduced exactly), hub 7080, talents 17 100, gates, the Shard arithmetic, all door numbers (407 of 1891), #86 / #107 quotes,
Maciej's highest Pact 3, the one human Pact 8 win (Michał, Glyphs, 0.97.39: before the 0.97.40 cut of the income table).

# complete
