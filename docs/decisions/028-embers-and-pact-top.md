# Decision 028: Embers after the hub, and the top of the Pact ladder (night 2026-11-18b, brainstorm)

Board: HD-092, HD-006, HD-010. Decision 027 Q24 (the Ember door) and Q25 (talent tier III at Pact 8 per variant). **Nothing is built; every point is FOR
MACIEJ TO DECIDE.** Brief: `docs/decisions/briefs/028-embers-and-pact-top.md` (facts, computed from `playtests/` with `tools/audit/n18b_t2_econ*.py`).
Panel (the light procedure): systems (Tomasz), progression (Iga), roguelite_fan (Kuba); raw answers `briefs/028-r1-<persona>.md`; one challenge
(section 4). Evidence tags: `code`, `log n=`, `computed`, `guessed`; a number from the panel's votes is `guessed (council)`.

## 1. What the data says (short)

- **Embers run out of use for both kinds of player, from opposite ends.** Maciej buys no hub upgrades (72 logged runs, at most the two weapon unlocks)
  and has banked 26 777 since the last save reset (0.97.29), at least ~22 900 of it idle at 0.97.73 (`computed`, upper bound on spending). Michał owned
  the whole hub from his 14th-16th logged run on and had ~8 000 left before talents (`computed`). Everything purchasable costs 27 780, about **6.5-7 hours** of play at
  ~4 000-4 250 Embers an hour (`computed`, all run time 0.97.40+).
- **The Ember door is taken more when Embers buy something.** Challenge finding (`computed`, `log`): Michał took it on 13 of 71 offers (18%) before
  his hub buyout (builds before 0.97.40, when the door paid half of today's 40 + 8 per chamber) and on 7 of 111 (6%) after it; Maciej, who never buys, 4-6%
  in both eras; two friends at 0.97.20 with partly bought hubs 8 of 42 (19%). Small samples, two door values, different builds: a hint, not a measurement. It points at
  "Embers are worthless to them", not "the door is too weak".
- **The ladder's top is unplayed.** Max Pact 27 (`code`); logged human runs reach 9 (one abandoned) and one Pact 8 win; Maciej's highest is 3.
- **Talents came after the logs.** Tiers arrived in 0.97.74; Maciej's logs end at 0.97.73, so his talent buying is unknown (Kuba).

## 2. Concepts (the central table)

Costs: Embers at ~4 120 an hour (the two players' mean, `computed`); time to win a run ~17.5 min at Pact 4-8 (`log`, median); thresholds and new prices
are `guessed` unless marked.

| # | Concept | What the player does | Embers and time | Serves | What it breaks | How to undo |
|---|---|---|---|---|---|---|
| **1** | **Embers end gracefully** (all three personas, in some form) | Once the bank could buy everything open right now, the Ember door becomes a **Shards door** (the run currency, spent at the Forge); a Lords III win puts a mark on its record (#95). Embers simply finish their job; nothing new to grind | Shards door 20 + 4 per combat chamber cleared = 20-112 Shards (`guessed`; the Forge sells wares at 40-140; a biome gives ~120-144 Shards, `code`). For Maciej the condition holds today (bank >= all open prices, `computed`); for Michał once tier I / II of his won variants are bought (~4 500 open vs ~8 000 banked, `computed`) | both | a little run power for bought-out players (one Forge ware per Shards door). The Pact 0 replay runs on a fresh save (`Save.reset()`, `tests/regression.js` ~1836), so it does not move; a new check for the Shards branch is needed | a CONFIG switch (door stays Embers) |
| **2** | **Talents as the mid-ladder tail** (Q25) | Today: tier III of each variant after a Pact 8 win with that variant. Variant 2a (Kuba's minority): a Pact 8 win with any variant of the class also opens the class's tier III | Today: 9 Pact 8 wins = **2.6 h of winning runs** (`computed`, 9 x 17.5 min), about 5 h at a 50% win rate (`guessed`); tier III Embers 9 000 = 2.2 h of income (`computed`). 2a: 3 wins = 53 min of winning runs (`computed`) | Michał-like players at Pact 4+; nothing for a Pact 0-3 player (Maciej: 0 logged runs at Pact 4) | today: nothing; 2a: per-variant mastery, which Maciej set on 2026-10-25 ("evenly spaced" gates) | CONFIG gate numbers; bought tiers stay bought |
| **3** | **Ember ledger** (Tomasz) | Lifetime banked Embers light hub marks at 10k / 25k / 50k / 100k. No spending, no power: a record of time put in | 2.4 / 6 / 12 / 24 h of play (`computed` from the guessed thresholds). The save already counts it (`Save.data.stats.totalEmbers`, `src/07b_meta.js:193`), so no new field; Maciej would light 10k at once and 25k soon (26 777 banked since 0.97.29, `computed`) | both, mostly Maciej | nothing in a run; a hub visual (mockup -> prototype -> build) | remove the marks |
| **4** | **Variant trials** (Kuba) | A talent tier also opens by a variant challenge at any Pact (e.g. "win with Shade, the decoy never broken"), alongside the Pact gate | no Embers beyond today's prices; time: one run per trial if it lands (`guessed`) | Pact 0-3 players (Maciej) | decision 009 keeps feats at Pact >= 8 (`CONFIG.feats.minPact`); 18 trial rules to write, log and show (9 variants x tiers II-III), each guessed; recording only, so no `G.rng` draw | a CONFIG switch per trial |
| (D) | Wardrobe (all three: only if Maciej wants looks) | Embers buy the alternative looks already drawn in the HD-086 mockups (e.g. Staff Stole / Spires, Binder Bone mask, Glyphs Hat / Mask) | the only sink large enough for ~22 900 idle Embers, if priced high (`guessed`) | Maciej, if he wants looks (unknown) | art work per look (mockup -> prototype -> build, his picks) | hide the shop |
| (C) | Embers open the ladder (dropped, 0 of 3) | new modules above Pact 8 bought with Embers | ~3 000 per module (`guessed`) | nobody measured | buying difficulty is backwards (Kuba); content above Pact 9 has no human run (all three) | hard |

## 3. What each persona said

| Persona | Q24 (Ember door) | Q25 (tier III per variant at Pact 8) | Pick |
|---|---|---|---|
| Tomasz (systems) | keep it, untuned; once the bank covers every open price, pay Shards | keep: the only sink with a real tail | 1 + 3 |
| Iga (progression) | split Michał's rate before / after his buyout: higher before -> Shards door, equal -> remove (the challenge ran it: higher before) | intended, keep; Pact 27 stays the top | 1, plus D only on Maciej's ask |
| Kuba (roguelite fan) | Shards door while nothing affordable is left | too far: talents are breadth and belong early; the top gives marks and harder rules | 1 + 4 (+ 2a as a second route) + Lords III mark, D on ask |

**Conflicts:** Q25 keep (2: Tomasz, Iga) vs too far (1: Kuba). Q24: Shards door (3 of 3, Iga's after her own test, which the challenge ran). D: 3 of 3 "only if
Maciej wants looks". C: 0 of 3.

**Minority kept as an alternative:** Kuba's 2a / 4 (a class-wide or trial route to tier III). What would pick between them: whether a player with one Pact 8
win starts Pact 8 runs with a second variant (Tomasz's and Iga's test). If players with 3+ Pact 8 wins keep rotating variants, per-variant gates work; if
they stop after one, the tail is too far and 2a is the fix.

## 4. Challenge (claims checked tonight)

- **Confirmed:** 3 Pact 8 wins for 2a (`computed`); 2.6 h for 9 wins; 6.5-7 h for all sinks; the door's median offer (128) is ~11% of a Pact 0-2 win
  before multipliers (`computed`); tiers arrived after Maciej's logs (`code`, `log`).
- **Refined:** Tomasz's "a door banks 160-320" holds only for a player who carries the Embers to the end (x1.35 per boss); banked at the next shrine it is
  about 65-302 (the offers' 48-224 x 1.35, `computed`). Banking is the player's choice (`src/13_chambers.js:119-123`).
- **Refuted:** Kuba's "a door change in Pact 0 runs moves `PACT0_BASE`": the replay resets the save (0 Embers), so a door that changes only when the bank
  covers every open price never fires there (`tests/regression.js` ~1836). It still needs its own check.
- **Ran Iga's test:** before / after rates in section 1 (higher before). Her rule then says "Shards door", which matches the other two.
- **Open:** Tomasz's red flag: Maciej may skip hub upgrades on purpose, as a tester keeping runs clean. Then his idle Embers are a test habit, not a design
  signal, and the economy question rests on Michał alone. Only Maciej can answer that.

## 5. FOR MACIEJ TO DECIDE

1. **Do you skip hub upgrades on purpose (to test the plain game), or because nothing there interests you?** This changes how much of the data above is
   about the design.
2. **Q24:** concept 1 (the Ember door turns into a Shards door once the bank covers every open price; numbers guessed), or keep the door as it is, or remove it.
3. **Q25:** keep tier III per variant at Pact 8 (2 of 3), or add a class-wide route (2a) or variant trials (4).
4. **Lords III mark on the record (#95, HD-010):** yes / no (no persona against).
5. **Ember ledger (3):** yes / no; if yes, its marks are a visual and go through a mockup first.
6. **Wardrobe (D):** do you want the drawn alternative looks as something to buy? If not, drop D.

## 6. What a playtest must show (written before any build)

- Concept 1: over the next 100+ Ember-door offers to players whose bank covers every open price, the Shards door is taken on **at least 15%** (`guessed`
  threshold, between the 6% of a dead pick and the 18-19% of a useful one above). If it stays at or below 6%, remove the door from the pool (one build,
  moves `PACT0_BASE`) instead of tuning it.
- Q25: within ~10 runs after a player's first Pact 8 win, a Pact 8 attempt with a second variant. None: the tail is too far (2a).

## 7. Recommendation for the pack (027b, section D)

Q24: concept 1 + the Lords III mark (low cost, both players). Q25: keep it as it is until someone has a second Pact 8 win; 2a is the prepared fallback.
Concepts 3 and D only if he wants them; C dropped.

## Spot-check

A `spot-check` agent (Sonnet, read-only) recounted the door rates from `playtests/` and rechecked sections 1-4 on around midnight UTC (2026-11-18/19): 8 of 9 claims in
section 1, 6 of 6 in section 2, 3 of 3 in section 4 and the persona table held. Fixed after it: the friends' door rate (my script had merged the two friend
files: 8 of 42, 19%, not 7 of 24), the shrine-banked door range (65-302, not 54-302: the lowest logged offer is 48), and Michał's buyout (the whole un-gated
hub owned from his 14th logged run, all 7 080 by the 16th). Not checked by it: the Forge prices and Shards per biome (they are in `CONFIG.forge`), the 17.5 min
median win (from `n18b_t2_econ2.py`).


## Round 2: concept 1, sharper (iteration, night 2026-11-18b)

Numbers `computed` from CONFIG and the logs unless marked; one persona challenged them (below).

- **How often it fires.** A winning run is offered the Ember door 13 times on average (Maciej 13.2 over 18 wins, Michał 12.9 over 7; `computed`). Today
  it is taken 6% of the time, about 0.8 a run.
- **What it would pay.** At the gate rate of 15% (`guessed`) about 2 Shards doors a run; at the median offer (11 combat chambers cleared) 20 + 4 x 11 = 64
  Shards each, so ~128 Shards a run (`computed` from the guessed rate and formula). The Shards a run can spend: 120 + 132 + 144 = 396 from biomes 1-3
  (`CONFIG.forge`: 8 + 2 per biome a chamber, 10 per elite chamber, 40 per boss), + 25 per Shard Purse tier. So **+32% Forge spending**, about one more
  Forge boon (120) a run. That is real run power for a bought-out player; halving the formula (10 + 2c, median 32) makes it +16%.
- **A hole found:** there is no Forge after biome 4 (the last Threshold follows biome 3), so a Shards door in the Gloaming Court pays nothing. In biome 4
  the door must stay an Ember door (or not be offered). Biome 4 had 97 of the 391 offers (`computed`).
- **The Lords III mark rewards nothing anyone has done:** no logged human run has a Wrathful Lords rank at all (`computed`, all exports). It is a goal, not a
  reward for past play; cheap because the record already stores the ranks (#95).
- **Risk:** the condition "the bank could buy everything open right now" is read when the door is rolled; the roll itself is unchanged (the door type is
  relabelled, no extra `G.rng` draw), so the Weekly and the replay keep their streams.
- **Minimal prototype (no Lab needed):** behind `CONFIG.run.shardsDoor.on` (false = today): a regression check with a save whose bank covers every open
  price (a forced Ember door in biome 1 pays Shards; in biome 4 it pays Embers) and one with `Save.reset()` (Embers, replay unchanged). The measurement is
  the take rate in real runs (gate in section 6), so it is a build plus his normal play, not a drill.

**Challenge (systems persona, Tomasz, round 2; raw `briefs/028-r2-systems.md`), accepted:**
- **The +32% was wrong:** it counted biome 4's offers (25% of them), which must stay Ember doors. Biomes 1-3 alone: ~9.8 offers a run, ~1.5 Shards doors at
  15%, at a median of ~8 chambers cleared 52 Shards each, ~76 a run; a bought-out player also owns Shard Purse III (+75), so 471 to spend: **about +16%**
  (`computed`), before subtracting the door it replaced.
- **So the risk is too little power, not too much:** a boon door is worth ~120 Shards at Forge prices and a +25 max HP door ~133 (the Whetstone sells 15 HP
  for 80, `code`); a 52-Shard door loses to both, so the 15% gate is optimistic. "20 + 4c" was the pre-0.97.40 Ember formula copied over.
- **Better formula (his):** 4 x `shardsForClear()` without the elite bonus = 40 / 48 / 56 Shards in biomes 1 / 2 / 3 (`computed`; four chambers' Shards);
  `shardsForClear()` already returns 0 in biome 4 (`src/13b_forge.js:19`), so "0 -> keep the Ember door" closes the biome-4 hole by itself.
- **A missed risk:** the Weekly promises the same run for everyone and offers Ember doors; a condition read from the save would differ between players.
  Guard: not in the Weekly and not in the Lab (`!G.week && !G.lab`).
- He is wrong if the logs show Shards left unspent at the last Forge, or the take rate goes above 30%.
