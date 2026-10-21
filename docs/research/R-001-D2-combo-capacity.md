# R-001 D2: combo boons taking capacity vs unlimited (offline A/B, 2026-10-17)

Maciej's decision D2 (research R-001, 2026-10-16): an offline test in `tools/offersim.js`, no gameplay change, "if cheap" (it was: one session).
Balance decisions stay with Maciej. Every number is **computed** by the simulator unless marked otherwise.

## What was compared

- **A, unlimited (the game today):** only the Attack / Special / Dash slots are exclusive; Passive boons and combos have no limit. A combo card
  replaces one offer card with `comboChance` 0.25 once its prerequisites are owned; taking it costs nothing.
- **"Combo takes capacity" does not exist in the game.** It comes from R-001's intervention menu ("limit passives / combos"). Defined here as a
  shared limit of **K** places: Passive boons always count; in **B** combos count too, in **B0** they do not (B0 isolates the combo effect).
  When a pick pushes the count over K, the harness drops the counted Passive with the lowest rarity (oldest first); a combo is dropped only when no
  Passive is left. The real `rollOffers` / `pickBoon` run unchanged; the limit lives in the harness only.
- **How the simulated player values a card while the limit is full** (`atCap`): **same** = as today (the weights were fitted to offers without a
  limit, so the simulated player ignores the cost); **swap** = like a REPLACES card (the logs show those are rarely taken). The truth for a real
  player is unknown and probably between the two.
- Today's end of run (A): 7.72 Passives + 2.28 combos = 10.0 counted places, so K = 8 binds, K = 10 is about today's total, K = 6 is harsh.

Usage: `node tools/offersim.js 900 '[{"name":"A"},{"name":"B K8 swap","sim":{"cap":8,"combos":true,"atCap":"swap"}}]'`.
900 runs per variant (300 per weapon), offer moments from 24 logged wins (0.97.20+), the same game and pick seeds per run index in every
variant. ~2 s per variant.

## Results (pick model: Maciej's 0.97.20 fit; the pooled 0.97.08–0.97.20 fit gives the same directions, sizes within ~10%)

| Variant | combos at end | combo taken when shown | Passives at end | rarity mass | augments at end | drops per run | distinct combo sets (900 runs) |
|---|---:|---:|---:|---:|---:|---:|---:|
| **A unlimited (today)** | 2.28 | 58% | 7.72 | 19.04 | 4.90 | 0 | 84 |
| B0 K8, Passives only, same | 2.29 | 58% | 7.42 | 18.61 | 4.61 | 0.47 | 86 |
| B0 K8, Passives only, swap | 2.32 | 59% | 7.42 | 18.55 | 4.97 | 0.08 | 85 |
| B K10, combos count, same | 2.29 | 58% | 6.98 | 17.99 | 4.17 | 1.23 | 85 |
| B K10, combos count, swap | 1.97 | 50% | 7.30 | 18.43 | 5.07 | 0.24 | 81 |
| **B K8, combos count, same** | 2.25 | 59% | 5.41 | 15.64 | 2.73 | 4.09 | 92 |
| **B K8, combos count, swap** | 1.49 | 37% | 6.17 | 16.79 | 4.86 | 1.31 | 68 |
| B K6, combos count, swap | 1.11 | 28% | 4.64 | 14.47 | 3.61 | 3.34 | 54 |

Paired per-run differences against A (mean ± 95%): B K8 swap: combos −0.80 ± 0.06, Passives −1.55 ± 0.07, mass −2.25 ± 0.12, augments −0.04 ± 0.11;
B K8 same: combos −0.04 ± 0.05, Passives −2.31 ± 0.09, mass −3.40 ± 0.15, augments −2.17 ± 0.13 (drops take their augments with them);
B K10 swap: combos −0.31 ± 0.04, mass −0.61 ± 0.07. The sampling error is small next to the model error (below), so more seeds would not help.

"Rarity mass" = the sum of rarity multipliers of non-combo boons (Common 1.0 / Rare 1.6 / Epic 2.2), a rough proxy for power, not a balance measure.

## What it says

1. **Combos are not an auto-pick today.** In the logs a combo card was taken 84 of the 135 times it was shown (**62%**, all players, all logged
   versions); the model gives 58%. R-001's premise "combos are taken about 100% of the time" (from our own prompt) does not hold.
2. **Counting combos is what bites; a Passive limit alone does almost nothing** (B0 K8: −0.3 Passives, combos unchanged): Passives rarely reach 8.
3. **Whether combos become a real choice depends entirely on the player paying attention to the cost.** If the player values a capped pick like a
   swap, B K8 drops the combo take rate from 58% to 37% and ends runs with 0.8 fewer combos; if not ("same"), combos are taken as before and the
   limit only churns Passives (4 drops per run) and throws away 2 augments per run. The simulator cannot tell which player we have.
4. **It is a power cut more than a choice fix.** Every binding variant lowers the rarity mass (−2.3 to −4.6 at K 8 / 6, about −12% to −24%) and,
   with "swap", lowers build variety (distinct combo sets 84 → 68 at K8, 54 at K6), because fewer combos are owned per run.
5. At K = 10 (about today's total) the effect is small: −0.3 combos, −3% mass.

## Limits

- No combat: offersim cannot say whether a combo is stronger than the Passive it displaces, or whether a run with fewer boons is harder.
- No synergy in the pick model; no rerolls, skips, Exile, the Forge; weights fitted to 76 offers of one player (0.97.20).
- The drop rule is the harness's guess; a real implementation would let the player choose (a REPLACES card for Passives), which changes both the
  cost and the drops.
- Picks diverge after the first different choice, so "paired" means the same seeds, not identical runs.

## For Maciej to decide

- Whether a capacity rule is worth a prototype at all, given point 1 (combos are already a choice 4 times in 10) and point 4 (it mostly cuts power).
- If yes: which K (8 binds, 10 barely does), whether combos count, and how the player chooses what to drop (that UI is the real cost, M).
- An alternative R-001 listed, "combo as a transformation" (a combo consumes its prerequisites), was not simulated.

## Decision (Maciej, 2026-10-21)

- **No capacity rule for now.** If the bot tests after D3 (in later versions) show a need, the topic returns; the K 8 / 10 and swap / same results above are the starting point.
- "Combo as a transformation" stays unsimulated.
