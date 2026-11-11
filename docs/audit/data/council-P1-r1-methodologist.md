# P1a challenge: methodologist (one read-only subagent on the session's model, 2026-11-11)

Challenged: `docs/audit/P1-measurement-evidence.md` as of commit 5f12d6b (before the spot-check fixes). The persona recomputed its figures with read-only
Python over `p1-noise-*.json`. Below: its points, shortened by the session but not softened, each with the session's answer. Marks are the persona's.

## 1. Statistics

| Mark | Point | Session's answer |
|---|---|---|
| error | 3.2, n = 3 and 5: `2.8 x SD x sqrt(2 / n)` is a z formula; a two-sample t-test needs 3.07 SD at n = 3 and 2.03 SD at n = 5 (simulated); the report's numbers have 57% and 69% power, not 80% | Accepted. `p1_noise.py` now uses t 0.975 + t 0.80 at 2n - 2 df (3.03 SD and 2.02 SD); tables regenerated |
| error | 3.2, win rate at n = 3: nothing can reach 5% (3 of 3 against 0 of 3: Fisher p = 0.10) | Accepted: the column says "none" |
| overreach | SDs come from batch 1 only (Bow clear SD 5.0 / 3.9 / 3.6 across batches); the ranged score is bimodal (the win flag recoded), not a second metric | Accepted: both said in 3.2 |
| error, minor | "more likely missed than found" is wrong: 50% power sits at 0.7 of the number | Accepted: reworded |
| holds | 3.3 arithmetic | - |
| overreach | #147 "a real difference": about 2% assumes exactly 92%; over the Wilson interval it is 0.5-8.6%; the most extreme of four rows; cross-version. Mid | Accepted |
| overreach | #150 "not even a hint": the row also reports 17-20 min against 15; the expert Blade's winning runs have SD 102 s, so the time column is about z = 2.5 | Accepted and checked (`p1-pooled.md` F: mean 961 s, SD 102 s). The win column is noise, the time column is probably not |
| gap | the pooled figures of 3.5, 3.6, 3.7 come from no committed script | Accepted: `tools/audit/p1_pooled.py` -> `data/p1-pooled.md` |

## 2. The placebo episode

| Mark | Point | Session's answer |
|---|---|---|
| holds, wrong mechanism | Blocks of 60 seeds, base and placebo together: Staff 14 blocks, 44.8%, chi-square 18.0 on 13 df; Bow 32.1%, 12.1 on 13 df: plain binomial spread, no seed-range effect | Confirmed (`p1-pooled.md` E) |
| gap | The simpler explanation is a shared control: the base Staff cell drew 20 and 21 of 60 where about 27 is expected, and every placebo row of a batch is compared with that one cell, so the rows rose together; the "24 intervals" are not independent | Accepted: this is now the report's explanation |
| overreach | "was chance": batch 3 excludes +11 pp, but all batches together give 35.6% against 39.6%, z = 1.5: a few pp is not excluded. Mid-high | Accepted: reworded |
| overreach | the base rates of table 3.2 (Bow 22%, Staff 33%) are low draws; best estimates about 32% and 45% | Accepted: pooled rates given next to the table |
| gap | pre-registration: no committed `STATE.md` holds the hypothesis; the +11 pp target came from the data that suggested it | Accepted: said plainly in 3.5 |

## 3. Pairing

- overreach: r about 0 is shown for three movement changes only; "damage, timing or picks" were not tested; the heading contradicts its own HP row.
  Supported claim: pairing is lost when a change perturbs the trajectory from the first frame. Counter-examples worth measuring: a change that acts late
  (last-boss HP, a mid-run talent) and biome mode with a fixed build (024's design).
  Session: accepted. A damage change was then measured (crit chance 5% -> 15%, `p1-noise-crit.md`): r of the score -0.11 to 0.36. Late-acting changes and
  biome mode stay unmeasured and are listed as such.

## 4. Interpretation

| Item | Mark | Point | Session's answer |
|---|---|---|---|
| 1 | overreach | "honest about direction" has no evidence: batch 1 gave a wrong direction at 60 seeds and no bot delta was compared with a human delta. Low | Accepted: removed |
| 3 | mixed | ranged win rate = defect: mid-high (cause quoted from 0.97.63; the human comparison is cross-version, newest human Staff run 0.97.53). "Boss time is sharp" was not measured. "Means the same for bot and human" contradicts 3.7. Clear time is confounded with survival (hp110 m05 Bow: clear +0.8 s [+0.1, +1.6]) | Accepted. Boss time is now measured (CV 15-23%, less sharp than clear time); the "same meaning" phrase is removed; the confound is stated |
| 4 | error | Lance in 024 has a tight interval (0.82 [0.80, 0.85]), a computed mechanism (+47% paper DPS) and held on the second persona: it meets the report's own criterion. The analogy holds for 024's defence verdicts | Accepted and checked (024 lines 57, 69, 141). "Including Lance" was wrong and is removed |
| 5 | overreach | four of six cells are ranged, where the root defect decides deaths; the expert Blade is at its ceiling; the one clean cell (m05 Blade) shows +2 pp [-8, +12]. "Cannot see" and "little to see" are not separated. Low-mid | Accepted: reworded, confidence low-mid |
| 6 | holds / mid | the fact holds; "cannot calibrate" is mid: 012 did fit the Blade persona | Accepted: narrowed to "the loss side" |

## 5. Gaps it named (most important first)

1. No positive control: no known offence change was run to show clear time detects it. -> Done after the challenge (`p1-noise-crit.md`, report 3.7).
2. No test that a bot difference predicts the sign of a human difference. -> Open; listed in the report (needs human runs).
3. Noise was measured only for full runs at Pact 0 with a weapons-only hub; 012 and 024 used biome mode, fixed builds, Pact 4. -> Open; listed.
4. No base-against-base check of the pipeline. -> Its own check shows no overdispersion (confirmed, `p1-pooled.md` E).
5. The second leak is unidentified: bot-only state or game state? -> Open; passed to P7.

## 6. Proposals and questions

- B / Q2: "20 seeds" is not derived (at n = 20 wins resolve 24-42 pp; the false positive happened at 60). -> Accepted: the rule is now stated per metric from the table.
- C: the ranged "score second" carries the same defect. -> Accepted.
- D / Q3 leading: "every ranged number waits on it" assumes the fix makes ranged numbers valid. -> Accepted: reworded.
- G / Q6 leading: for Lance the open question is transfer to a person, which a rerun cannot answer. -> Accepted: G is limited to the defence verdicts.
- Q5 overreach: "not measured" overstates for #147 and #150, which carry time data. -> Accepted.
- F inconsistent: 3 human runs per config, without saying what n = 3 can show. -> Accepted: F now says what such runs can and cannot show.
- Q1 states its conclusion. -> Reworded as a choice.

## 7. Its two sentences

- Falsifier: rerunning past 3-8-seed bot verdicts at 200 seeds and finding that most reproduce in sign and size.
- Cheapest valuable measurement: a +10% weapon damage row, 60 seeds x 3 weapons, with per-biome clear time and boss time. (Run, as crit 5% -> 15%; per-biome split not done.)

# complete
