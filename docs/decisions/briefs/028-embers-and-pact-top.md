# Brief 028: Embers after the hub, and the top of the Pact ladder (night 2026-11-18b, topic 2)

Board: HD-092 (Ember door and a sink without Pact gates), HD-006 (what Feats unlock after Pact 8), HD-010 (a Lords III trophy, a random echo pool).
Decision 027 Q24 (the Ember door: keep, make it worth taking, or remove it once Embers have nothing to buy) and Q25 (talent tier III at Pact 8 with
each of nine variants: intended end game, or too far?). Mode: **brainstorm, no build**. Every outcome is FOR MACIEJ TO DECIDE; the council advises.

Evidence tags: `code` (read from the source), `log n=` (human run logs in `playtests/`), `computed` (arithmetic on code or logs), `guessed`.
Data script: night scratchpad `t2_econ.py` / `t2_econ2.py` (human runs, de-duplicated by player + date, bot and Lab runs left out).

## 1. The question

What do Embers do once the hub is bought (or, for a player who never buys it, once nothing else is worth buying), and what does a player get at the
top of the Pact ladder? The two are one question: both are "what is the long tail for", and the only late Ember sinks today (variants, talents)
are gated by Pact wins.

## 2. Facts

**Income** (`log`, builds 0.97.40+, `kept` + the Pact bonus `pact.embers`, which `kept` does not include):
- A win banks a median of 1 092 (Pact 0, n = 7), 1 210 (Pact 2, n = 15), 1 610 (Pact 4, n = 3); a win takes a median of 16.4-17.5 minutes.
- Over all run time (wins, deaths, abandons): Maciej 25 248 Embers in 5.9 h (about 4 250 an hour), Michał 10 595 in 2.7 h (about 4 000 an hour)
  (`computed`).
- Pact bonus: x(1 + 0.05 x level) at banking (`code`, `CONFIG.pact.emberPerPoint`); at Pact 8 x1.4. Every boss multiplies carried Embers x1.35;
  a death banks half of what is carried (`code`).

**Sinks** (`code`, CONFIG): hub 12 upgrades 7 080 (Augury gated Pact 2, Exile Pact 4, Wider Stock Pact 8); variants 3 600 (Shade 600 after a class
win at Pact 2; Maul, Downpour, Binder 1 000 after Pact 3; Volley, Glyphs free with a class win); talents 300 / 600 / 1 000 per tier and variant,
17 100 for all nine, tier I any win with that variant, **tier II a win at Pact 4 with it, tier III a win at Pact 8 with it** (Maciej set these on
2026-10-25: "evenly spaced"). Everything: 27 780 Embers = about **6.5-7 hours of play** at today's income if no gate held it back (`computed`).
Shards (the run currency, Forge) are separate and lost at the end of a run.

**What the two logged players actually did** (`log`; the logs end at 0.97.73 for Maciej and 0.97.74 for Michał, so purchases after that are unknown):
- **Maciej never buys hub upgrades:** in all 72 logged runs his `upgrades` field holds at most Arsenal + Sorcery (the weapon unlocks); PLAYTESTS
  notes it as "no hub upgrades except weapon unlocks". Since the last save reset (0.97.29) he banked 26 777 Embers in 56 runs (6.3 h); weapons and
  all four paid variants cost at most 3 900, so at least about 22 900 sat idle at 0.97.73 (`computed`, upper bound on spending: the log does not
  record purchases). For him the Embers had nothing he wanted to buy from the first run on.
- **Michał bought the hub out** (all 7 080 owned at the start of his 16th logged run, 0.97.54); 18 715 banked since 0.97.29; hub + four paid
  variants 10 680, so about 8 000 left before talents (`computed`, same caveat).
- **Pact levels played:** Maciej 0 (49 runs), 2 (22), 3 (1); Michał 0 (11), 2 (6), 4 (4), 8 (1, a first-try win with Glyphs at 0.97.39, 17.6 min,
  274 damage taken), 9 (1, abandoned after 18 s). Nobody has a logged run above Pact 9. The ladder goes to **27** since 0.97.90 (`code`).
- **The Ember door** (value 40 + 8 per combat chamber cleared, carried, so x1.35 per boss before it is banked, `code`): offered 391 times in
  0.97.40+ runs, taken 24 (6%); value at the offer median 128, range 48-224 before multipliers (`computed`). Taken instead: boon 283, max HP 48,
  upgrade 19, fountain 12, heal 5. Maciej 17 of 280, Michał 7 of 111: **both players took it at the same 6% while neither had anything to buy
  with Embers**, so these logs cannot say whether the door is too weak or Embers are worthless to them (`computed` + reading).

**The top of the ladder today** (`code`): eight modules x 3 ranks; Pact level = sum (Anointed and Hard Hits 1 per rank since 0.97.90, Wrathful Lords
2 per rank); max 27. What a high Pact gives: records per weapon and variant; the Goals grid (steps 0, 4, 8, 12, 16, 20, 25, 27); Feats from Pact 8
(clean kill per boss per weapon, a win under 15:00; no power; decision 009); talent tiers II / III gates; Wider Stock (Pact 8); Ember x(1 + 0.05 x level).
Lords III (bosses borrow one attack of another) has no reward beyond the record (KNOWN_ISSUES #95); a per-run random echo pool was rejected "for that
night" only (HD-010). KNOWN_ISSUES #104: room-only modules (Horde, Relentless) cost the same points as Hard Hits but barely touch ranged builds;
Michał's Pact 8 Glyphs win was faster than his Pact 0. The Weekly banks nothing (0.97.36), talents off.

**Earlier decisions that bind** (`doc`): decision 009 (7 of 7): no levelling, no +X% per weapon (+10% is guessed to be worth 1-2 Pact levels),
later sidegrades zero-net with a real cost, one slot per weapon, off in the Weekly; Embers paying for sidegrades was 4 : 3 against; what unlocks a
sidegrade (Pact 12 win vs a feat) open. Decision 015: talents are sidegrades in choice pairs, no stat nodes. Research R-008c: no published designer
statement about sinks after the upgrades are bought; Dead Cells split its persistent currency from power (Cells only unlock content).

## 3. Constraints (no persona may break them)

No vertical power as the default (decision 009); no easy modes or hand-holding; Pact 0 = the plain game (anything that changes it moves `PACT0_BASE`);
original IP; one HTML file, vanilla JS; a visual change goes mockup -> prototype -> build with Maciej's pick. Maciej plays few runs: whatever a
concept needs from him in time must be stated.

## 4. Four starting concepts (none is preferred; change, merge or replace them)

- **A. Close the loop small.** The Ember door leaves the pool (or becomes a Shards door) once nothing affordable is left to buy; Lords III gets a mark
  on its record (#95); the ladder top stays records + Feats.
- **B. Talents carry the late economy.** Move the talent gates so the 17 100 Embers bind for a Pact 2-8 player (e.g. tier III = a Pact 8 win with
  any variant of the class, or a feat with that variant; tier II = Pact 4 with the class); Feats unlock decision 009's technique sidegrades.
- **C. Embers open the ladder.** New content above Pact 8 is bought with Embers after a win at the rank below: a fourth Lords rank, the random echo
  pool (HD-010), rule-changing modules (not bigger numbers); each opened module raises the max and has its own record mark.
- **D. Wardrobe and trophies.** Embers buy looks (the alternative class looks already drawn in the HD-086 / HD-019 mockups), Codex pages, hub
  trophies; the Pact top and Feats light trophies in the hub. The Ember door stays.

## 5. What each persona answers (round 1, at most 350 words)

1. For each concept A-D: what the player does, what it costs (Embers, runs, minutes of play, using the numbers above; tag computed / guessed), what it
   breaks (pacing, the plain game, Maciej's time, the single file), how to undo it.
2. Which player does each concept serve: one like Maciej (Pact 0-3, buys no power, ~20 000+ idle Embers) or one like Michał (buys out the hub,
   Pact 4-9)? A concept that only works if Embers are scarce does nothing for the first.
3. Q24 and Q25 directly: your answer, and the observation that would prove you wrong.
4. At most one new concept of your own if A-D miss something.
5. Red flags. One line at the end: `PICK: <concept or combination> because <reason>`.
