# Audit P8: synthesis (HD-088)

Part of the audit HD-088 (`PLAN.md`). Unattended session of 2026-11-12 (branch `night/2026-11-11`), game 0.97.89 (no game change). Reads every part
report (P0-P7) and its handoff. Every question for Maciej is in `docs/decisions/027-audit-2026-11.md`. Confidence: high / mid / low, as in the parts.

## 1. What several parts point at

1. **Human play is the bottleneck of nearly everything.** (high) P1b: 63% of the gameplay numbers are guessed, 7% were set from human logs, and the logs end
   at 0.97.74 (Maciej's at 0.97.73) while the game is at 0.97.89. P2: the one fairness question (the King's riposte) is decided by when players click, which
   only a log field or a drill shows. P3: the reworked Shade and Binder have no human run. P4: Maciej's highest logged Pact is 3; the talent tier III gate needs
   Pact 8 with each of nine variants. P7: 18 of 85 board cards sit in "playtest". The cheapest step with the widest effect is a short, fixed human session.
2. **The measuring tools are good for ranking big effects on the bot and for catching breaks, not for calibrating.** (high) P1a: clear time at 60 seeds a side
   resolves 3-9%; win counts on 3 seeds say nothing; the ranged bot dies at the Thornmother. P3 used 20 seeds per variant and found the Glyphs / Binder gap
   (+16% / -28% room DPS against the Staff) above that bar. A balance session should rank on the bot first, then spend human runs on the outliers.
3. **The riposte is the one concrete fairness item, and it is also a sound and a text item.** (mid-high) P2: the guard's 0.2 s raise equals the attack
   input buffer, so a blow can be committed before the guard is readable; the riposte then tracks to 0.1 s before the strike; court ripostes also escape the
   two-attacker cap. P6: the riposte has no wind-up sound of its own (the parry's 'block' is the cue). P5: the Codex explains guard and riposte.
4. **Identity and names are one topic.** (mid) P3: three of nine variants differ from their base only by the RMB, and four of nine RMBs are a ground area at a
   spot. P5: the worst name collisions sit on the most-used words (Embers vs the Ember family; Charge with five meanings), and Boon + Pact + Codex + Deadline
   read as Hades' system vocabulary as a set. A naming scheme that names variants by what they do would also expose which ones do little of their own.
5. **The meta economy turns into a gate economy early, and its Ember door is a near-dead choice.** (mid-high) P4: about 6 wins buy the hub, about 9 the hub and
   variants; after that only Pact gates bind (talents 17 100 Embers behind Pact 4 / 8 per variant). The Ember door is taken on 6% of offers. P1b had graded
   the economy guessed with one human counter-signal (#107: hub bought out in 5 runs).
6. **Content is varied where few players reach and repetitive where every run starts.** (mid) P4: biome 1 chamber 1 repeats its foe types in three of four
   run pairs, biome 4 chamber 1 in four of five; biomes 2-3 rarely repeat.
7. **The process records each build about three times and keeps old items open.** (mid-high) P7: eight places per build, 134 open KNOWN_ISSUES (70 opened
   before 0.97.30), `value` empty on 85 of 85 cards; three prose rules could be cheap lints (one of them has bitten twice). P0: the council is advice, not
   evidence; it was used lightly in this audit (P2 panel of two, P5b one reviewer, spot-checks on every part). P5b also found four small text bugs
   (KNOWN_ISSUES #182-#185).

## 2. Direction: next topics in order (cost in sessions S / M / L; no value score: that is Maciej's)

| # | Topic | Cost | Risk | Unblocks | Source |
|---|---|---|---|---|---|
| 1 | **Tools-only safety and log fields:** `build.py --check` lints (CONFIG mid-line comment, hostile-array truncation), a regression assertion on hurt sources, log fields for the riposte trigger (time from guard start to the click) and for overlapping telegraphs | S | low (no gameplay change) | P2's riposte decision; protects every later build | P2 5.A-B, P7 5.A-B |
| 2 | **One short human session (Maciej, 6-9 runs + a riposte drill in the Lab):** Thornmother time, Pact 8 with Glyphs, base Staff, King fights with the new log field; export the log | Maciej's time | low | P1b risk rows 6-7, P2 interpretation 2, several "playtest" cards | P1b 5.J, P2 5.E |
| 3 | **Bot ranking before the balance phase:** `combosim.js` per augment on two bosses; talents per tier at 60 seeds of clear time; the four extreme boon x variant pairs; bot rules for vanish / demon / glyphs first | M | mid (bot-relative only) | HD-016, HD-023, HD-066-069 | P1b 5.K, P3 5.A, 5.D |
| 4 | **Decide the riposte (after 1-2):** keep, or one lever (blows clicked after the guard only; a longer raise; no phase-3 speed-up; a wind-up sound); court ripostes under the cap | S build | mid: moves PACT0_BASE | fairness | P2 5.C-D, P6 5.B |
| 5 | **Economy:** the Ember door (value or removal) and a sink that does not need Pact wins, or lower talent gates | S-M | mid | HD-006 / HD-010 | P4 5.A-B |
| 6 | **Names:** Maciej's picks from P5's candidates (Ember / Embers, Charge, the Hades set, the Warden's two names, the variant scheme), then one text pass | S-M per pick | low (text) | HD-018, N1-N3 | P5 5 |
| 7 | **Style tokens (HD-070):** threat red, class palettes, UI gold, cyan, 3-4 line widths | M | low (drawing) | consistency of new art | P6 5.A |
| 8 | **Process trims:** one record per build, KNOWN_ISSUES triage, the board's `value` field, delete seven unreferenced functions (an eighth, `lookSide`, is used only in its own module) | S each | low | session time | P7 5.C-F |

Not proposed now: thicker variants (P3 5.B, M per variant) and new verbs (P3 5.C) until the balance phase has data; biome-1 variety (P4 5.C) until
Maciej says whether the calm start is intended.

## 3. What this audit could not do

- Any human measurement (no human run after 0.97.74; the audit itself is headless).
- Frames, audio by ear, a real GPU (P2, P6).
- P5b's text pass was done by one persona reviewer (`data/council-P5b-r1-wordsmith.md`), its four bugs checked in code; boon and augment cards one by one were not read.
- A part-by-part challenge of the synthesis by the methodologist (plan: optional; not run for time).

# complete
