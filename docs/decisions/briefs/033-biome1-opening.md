# Brief 033 (prepared): a wider biome 1 opening without a harder one (decision 027 Q26)

Night 2026-11-18b, exploratory item (c). **Nothing is decided or built**; whether the calm, repeated opening is intended is Maciej's call (Q26).
Evidence tags: `code`, `log`, `computed`, `guessed`.

## 1. Why chamber 1 repeats (`code`)

- Biome 1 chamber 1 has a budget of 13 (`budgetBase` 9 + 4 x chamber 1), split into two waves (0.55 / 0.45; three waves only from a budget of 16).
- Only three foe types are unlocked there: Husk (cost 2), Swarmer pack (2), Bonecaller (3, ranged); the Brute opens in chamber 2 and the Hexer in chamber 3
  (`CONFIG.biomes[0].unlockChamber`); chambers 1-2 allow one ranged foe (`rangedCap`).
- With 13 points the draw nearly always takes all three types. A model of `composeWave` (`tools/audit/n18b_c1_sets.py`; `computed`) gives 4 possible
  sets and **74%** for "two runs share the set"; the logs say 76% for humans (72 runs) and 52% for the bot (audit P4 3.5). The arena layout already varies
  (four obstacle templates picked per room, `src/06_arena.js:99-102`), so the repetition is the foes, not the room.
- Biome 4 chamber 1 is the same story with two types (Oathknight, Adept; the Lancer and the Gilded Brute open in chamber 2): 82% human. Its budget is
  18 + 3.2 = 21.2, so it runs three waves; the model below does not cover it.
- The model's simplifications (spot-check): the overlap of waves is not simulated (wave 1's shooter is assumed alive when wave 2 arrives, so two shooters
  are slightly rarer than in the game), Python's random instead of `G.rng.weighted`, Pact 0 only (no `pactBudget`, no elite), and the Brute cap of 1 in
  O2 / O3 is the option's own rule, not today's code. It reproduces today's 74% against the logs' 76% (human).

## 2. Options (each keeps the chamber's budget of 13)

| # | Option | Sets / P(share) (model, `computed`) | Difficulty | Cost | Risk |
|---|---|---|---|---|---|
| O1 | **The Hexer may take the shooter's place** in chamber 1 (unlock 3 -> 1; the ranged cap of 1 still allows one shooter, Bonecaller or Hexer) | 6 sets, **45%** | the same budget; a Hexer (60 HP, cost 4) for a Bonecaller (30 HP, cost 3): `guessed` slightly harder | S (one CONFIG number) | moves `PACT0_BASE` |
| O2 | **One Brute may appear** in chamber 1 (unlock 2 -> 1, at most one in chamber 1) | 9 sets, **27%** | a Brute costs 5 of the 13, so fewer small foes; `guessed` harder for a new player (a slam at 0.8 s) | S (a number + a cap) | moves `PACT0_BASE`; the first run's first room |
| O3 | O1 + O2 | 14 sets, **17%** | as both | S | as both |
| O4 | **Keep the first run's first room as today** (the tutorial room: `tutorialHolds()` already waits for the hints there), widen only from the second run on | as O1-O3 after the first run | the first evening unchanged | S | none extra |
| O5 | Keep it: the calm opening is intended | 4 sets, 74% | unchanged | none | the most-played room stays the most repetitive |

Budget-equal is the game's own cost model, not a measured equal threat. **Check before a build** (audit P1's rule): the bot's clear time and damage taken
in biome 1 chamber 1 at 60 seeds a side, today vs the option; a difference within the noise (~3-9% for clear time at 60 seeds) supports "same
difficulty". Biome 4 chamber 1 can get the same treatment (the Lancer at chamber 1), checked the same way.

## 3. Batch

Every option except O5 changes the plain game: ship it in the same build as the riposte lever (brief 031) so `PACT0_BASE` and the Weekly ruleset move once.
