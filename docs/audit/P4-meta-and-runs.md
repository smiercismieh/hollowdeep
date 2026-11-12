# Audit P4: meta economy, progression and run variety (topics 6 and 7)

Part of the audit HD-088 (`PLAN.md`). Unattended session of 2026-11-12 (branch `night/2026-11-11`), game 0.97.89 (no game change).
Evidence tags: `code`, `computed` (script in `tools/audit/`), `log` (human exports, n), `bot`, `doc`, `guessed`.

## 1. Question

(6) What do the Ember and Shard economies pay and cost, how many runs to each milestone, where are dead currencies, thresholds and missing sinks?
(7) How often do runs repeat: rooms, foe mixes, rewards?

## 2. Method

- `tools/audit/p4_economy.py` -> `data/p4-economy.md`: Ember income per run from the human logs (builds 0.97.40 and later, after decision 005 changed the
  income; `kept` = banked), every Ember sink in CONFIG (`meta.upgrades`, `variants.unlock`, `talents.tiers`), runs to buy them, exit-door offers and picks.
- `tools/audit/p4_variety.py` -> `data/p4-variety.md`: per chamber position, how many distinct foe-type sets appear and the chance two runs share one
  (from `killsBy` of cleared combat rooms), and the biome-1 reward sequence; human runs (builds 0.97.24+, 72 runs after de-duplication by player and date) and the 180 bot runs
  of P3 (0.97.89, seeds 301-320, nine variants).
- Shard income and Forge prices from CONFIG (`forge`, `src/01_config.js:140`); Pact multiplier `pact.emberPerPoint` 0.05.
- Panel: none (plan: systems, progression, casual "if it pays off"); the data answers the measurable part and the session had lost about 4 h 40 min to a stall.
- **Not done:** room layouts (the log does not record a layout id), wave timing, boon offer repetition across runs (the offers are logged; not reduced
  here), time per run in minutes to each milestone (only runs), Feats and Goals progress (no logged run qualifies but one).

## 3. Findings

### 3.1 Ember income (`log`, `data/p4-economy.md` section 1; builds 0.97.40-0.97.74)

| Player | Result | Runs | Banked per run (mean / median) |
|---|---|---|---|
| Maciej | win | 18 | 1277 / 1172 |
| Maciej | death | 6 | 90 / 81 (all at Pact 2, 0.97.45-0.97.53) |
| Maciej | left (6+ rooms) | 3 | 44 / 66 |
| Michał | win | 7 | 1193 / 1073 |
| Michał | death | 2 | 450 / 450 |

A win banks about 1200-1300; a death banks 5-40% of that (`run.deathKeep` 0.5 of what is carried, shrines bank earlier). Mean over these 36 runs: 914.

### 3.2 Ember sinks (`code`, CONFIG) and runs to buy them (`computed`)

| Sink | Embers | Gate |
|---|---|---|
| Hub upgrades, every tier (12 upgrades) | 7080 | Augury Pact 2, Exile Pact 4, Stock Pact 8 (`meta.pactGate`) |
| Variant unlocks (Shade 600; Maul, Downpour, Binder 1000 each; Volley and Glyphs free; Bastion hidden) | 3600 | Shade: a class win at Pact 2; slot 3: Pact 3; Volley / Glyphs: a class win (`CONFIG.variants.free`) |
| Talent tiers (300 / 600 / 1000 per variant; 9 variants) | 17100 | tier I Pact 0, tier II Pact 4, tier III Pact 8, per variant's own record |
| **All** | **27780** | |

At the mean of 914 per run: the hub in about 8 runs, hub + variants in about 12, everything in about 30 (`computed`). In wins only (about 1250):
6, 9 and 22 wins. The Embers stop binding long before the gates do: tier III of a talent tree needs a Pact 8 win **with that variant**, nine times;
Maciej's highest logged Pact is 3 (one short run; P1 3.9). Michał's log already showed the hub bought out after 5 runs (KNOWN_ISSUES #107, 0.97.29 prices).

### 3.3 Shards and the Forge (`code`)

Income per biome (fixed, no `G.rng`): 6 chambers x (8 + 2 x biome) + 10 per elite chamber + 40 per boss (bosses 1-3) = about 120 / 132 / 144 Shards in
biomes 1-3 (computed; + `purseShards` 25 per Purse tier). Prices: boon 120, augment 140, temper 90, whetstone 80, mend 70, reroll 40; 3 wares per Forge.
So one Forge visit buys one big ware (boon, augment, temper) or two small ones (reroll + mend or whetstone). Unspent Shards are lost at the end of the run (#86); the Shard is a per-run currency with no carry-over, by design.

### 3.4 Exit-door rewards: what players take (`log`, `data/p4-economy.md` section 4; human runs 0.97.40+)

| Door | Offered | Taken | Share |
|---|---|---|---|
| boon | 654 | 558 | 85% |
| upgrade (0.97.72+) | 42 | 36 | 86% |
| max HP | 328 | 68 | 21% |
| fountain | 99 | 34 | 34% |
| **Embers** | 407 | **24** | **6%** |
| heal | 156 | 7 | 4% |

The Ember door is about a fifth of all door offers (407 of 1891) and almost never taken: players buy power in the run over Embers for the hub. (Two players,
mostly Maciej at Pact 0-2; the share is clear at this n, its cause is a reading.)

### 3.5 Run variety (`computed`, `data/p4-variety.md`)

| Where | Human (72 runs, 0.97.24+): chance two runs share the foe-type set | Bot (180 runs, 0.97.89; `p4_variety.py` with the P3 export) |
|---|---|---|
| Biome 1 chamber 1 | 76% (3 distinct sets) | 52% (5) |
| Biome 1 chambers 2-6 | 11-31% (6-15 sets) | 10-31% (8-21) |
| Biome 2 chambers 1-6 | 1-6% (21-30 sets) | 1-3% (51-90) |
| Biome 3 chambers 1-6 | 2-9% (15-24 sets) | 1-5% (39-81) |
| Biome 4 chamber 1 | 82% (2 sets) | 78% (2) |
| Biome 4 chamber 3 | 100% (the Champion duel, by design) | - |
| Biome 4 chambers 2, 4-6 | 6-25% (10-15 sets) | (few bot runs reach it) |

Exact kill counts rarely repeat (0-7%), except biome 4 chamber 1 (17-19%) and the Champion duel (chamber 3 of biome 4, 100% by design). Biome-1 reward
sequence (first six rooms): 25 distinct in 44 human runs, the most common being six boons in a row (10 of 44); P(two runs share it) 6% (human), 6% (bot).

## 4. Interpretation

1. **The Ember economy has a short binding phase and then becomes a gate economy.** (high for the arithmetic; mid for "short", n = 2 players) About 6
   wins buy the hub; after about 9 wins only Pact gates stop progress. KNOWN_ISSUES #107's "no sink after the hub" now has two later sinks (variants,
   talents), but both (20 700 Embers) are gated by Pact wins per class / per variant, so a player who stays at Pact 0-2 has Embers piling up with nothing to buy.
2. **The Ember door is a near-dead choice.** (mid-high: 6% at n = 407 offers) It competes with a boon on the same door set and loses. Either its value is
   too low against a boon, or Embers do not matter to players who already own the hub. Its offer also takes a door slot from a choice players use.
3. **Talent tier III is the long tail, and nobody has reached it.** (high for the gate, low for player intent) Nine Pact 8 wins with nine different
   variants; the logs hold one human Pact 8 win at all (Michał, Glyphs).
4. **Biome 1 and the start of biome 4 repeat; biomes 2-3 do not.** (mid-high) Biome 1 chamber 1 shows the same foe types in three runs out of four; biome 4
   chamber 1 in four out of five (72 human runs; the bot agrees). Biomes 2-3 vary a lot. The most-played biome (every run starts there) is the least varied, which is where repetition is felt
   most. (A designed tutorial-like opening may be intended: not a defect by itself.)
5. **Shards are a per-run currency sized to one or two wares per Forge visit**, nothing carried over; the open point is #86 (unspent Shards lost). (mid; "sized"
   is arithmetic, not a judgement of balance)

## 5. Proposals (not applied; cost S / M / L, risk)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | Ember door: raise its value, or drop it from the door pool once the hub is bought out, or let it convert into run power when Embers have no sink | S (numbers) / M (rule) | low-mid; changes the plain game, moves PACT0_BASE if the pool changes |
| B | A late Ember sink that does not need Pact wins (cosmetic, Codex, a Weekly entry), or lower the talent gates' Pact so the 17 100 Embers can bind | M | mid: progression pacing; decision 015 territory |
| C | Biome 1 and biome 4 chamber 1: widen the foe mix (more sets per position) | S-M | low; F1 is the best-tuned biome (P1b), keep its difficulty |
| D | Log the door chosen and the alternatives' values, then reduce boon offers for repetition (data exists; script not written) | S | none |

## 6. FOR MACIEJ TO DECIDE

1. **Ember door (A):** keep it as a rare "safe" pick, make it worth taking, or remove it once Embers have nothing to buy?
2. **Talent tier III at Pact 8 per variant (B):** intended as an end-game goal for nine variants, or too far for how you play (no logged run of yours above Pact 3)?
3. **Biome 1 opening repetition (C):** a deliberate calm start, or widen it?

## 7. Handoff

- **P5 (texts):** the Ember door's text and the hub's "next goal" line are where the gate economy is explained; check whether a player can see that tier III
  needs a Pact 8 win with that variant.
- **P8:** cross-cutting with P1b row 8 (economy guessed, counter-signal #107) and P3 (variant unlock prices buy variants of very different value).
  Cheapest measurement: none needed for 3.2-3.4 (arithmetic and logs suffice); 3.5 could add layouts if the log recorded a layout id.

# complete
