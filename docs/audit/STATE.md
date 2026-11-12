# Audit 2026-11 (HD-088): state

Plan: `PLAN.md`. Update this file after every finished sub-step.

## Parts

| Part | Topics | Status | Report | Sessions |
|---|---|---|---|---|
| P0 | setup + council | done | `P0-council.md` | 1 |
| P1a | 9 (tools) | done | `P1-measurement-evidence.md` | 1 |
| P1b | 8 (CONFIG evidence, risk map) | done | same file, 3.11-3.12 | 1 (night) |
| P2 | 5 | done | `P2-threat-fairness.md` | 1 (night) |
| P3 | 3, 4 | done | `P3-build-identity.md` | 1 (night) |
| P4 | 6, 7 | done | `P4-meta-and-runs.md` | 1 (night) |
| P5a | 1 + automated 2 | done | `P5-names-and-texts.md` | 1 (night) |
| P5b | 2 (texts by hand) | todo | same file | 0 |
| P6 | 11, 14 | done | `P6-look-and-sound.md` | 1 (night) |
| P7 | 12, 13 | done (P7a + P7b by script) | `P7-code-and-process.md` | 1 (night) |
| P8 | synthesis | doing (drafts written while the P5b review runs) | `P8-synthesis.md`, `docs/decisions/027-audit-2026-11.md` | night |

Status: todo / doing / done (/ split: P1a, P1b...).

## Current part

P1a finished on 2026-11-11 (session 2). **P1b is next and not started.**

**Next action (night, after the stall):** (1) when the P5b review arrives: save it, check its claims, add P5b to `P5-names-and-texts.md`, tick P5b;
(2) P8: spot-check `P8-synthesis.md` + 027, board (one note per touched card: HD-016, HD-023, HD-050, HD-070, HD-018, HD-006; new cards for direction rows 1,
2, 4, 5, 8 if not covered; HD-088 -> decide); (3) the night report `docs/night/2026-11-11.md`, push, ls-remote, delete heartbeats 6-9, Polish message.
Choice: P8 drafting started before P5b closed (P1-P7 otherwise done; about 2.5 h of budget left at 04:00Z).

Old next action: P1b = topic 8 of `PLAN.md` ("P1, measurement trust, then number evidence", second half). Read section 7 of `P1-measurement-evidence.md`
(handoff to P1b) first. Then the checklist below. The report file stays one: add the topic 8 findings as new subsections (3.11 on), extend sections 4-7.

Checklist of P1b:
- [x] 1.6 CONFIG inventory by system, first pass (`tools/audit/p1_config_inventory.py` -> `data/p1-config-inventory.md` + `.csv`: 134 groups, 1805 numbers;
      comments carry a provenance word on 10% of the lines only)
- [x] 1.7 (night 2026-11-11) `data/p1-config-evidence.md`: 39 systems graded; helpers `tools/audit/p1_evidence_trace.py`, `tools/audit/p1_exposure.py` (`data/p1-exposure.md`).
      Old text of the item: Evidence grade per system / key group -> `data/p1-config-evidence.md`. Sources: `docs/CHANGELOG.md`, `docs/decisions/`, `docs/PLAYTESTS.md`
      (headings list every logged playtest), KNOWN_ISSUES rows with "guessed" / "by eye" / "tuned with the bot" (#22 #28 #34 #39 #44 #53 #63 #67 #84 #86 #89 #93
      #97 #107 #120 #147-#165), `data/p1-human-runs.md` (which build bands a human played). Grades: human (which band, n) / bot (n, metric) / calculation /
      guessed / unknown; a bot result under 20 seeds or on a win count = guessed (P1a). Group to about 30-40 systems, not 1805 numbers.
- [x] 1.8 (night) report 3.12. Old text: Risk map for the balance phase (HD-016): weak evidence x how much the system matters
- [x] 1.9 (night) `data/council-P1b-spotcheck.md`: 13 of 15 rows hold, 2 corrected; no methodologist (not needed). Old text: Source spot-check of the evidence table (the `spot-check` agent); methodologist (the `council-persona` agent) only if the risk map needs a second reading
- [x] 1.10 (night) report sections 2, 3.11-3.12, 4.9-4.11, 5 I-K, 6.7-6.9, 7

Finished checklist of P1a (for the record):
- [x] 1.1-1.2 Tools read, known biases collected (report 3.8, 3.10)
- [x] 1.3 Noise: `p1_leak.js`, four bot batches (3240 runs), `p1_noise.py`, `p1_pooled.py`
- [x] 1.4 Bot against the human logs (quoted from 012; ranged deaths recomputed), human-run inventory (`p1_human_runs.py`)
- [x] 1.5 Tool table (report 3.10)
- [x] 1.9 Spot-check (8 problems, 2 real errors) and methodologist challenge (4 errors, 9 overreaches, 5 gaps); corrections applied; positive control run
- [x] 1.10 Report, handoff, commit

Finished checklist of P0 (for the record):
- [x] 0.1 STATE.md matches the plan; git clean
- [x] 0.2-0.3 Council inventory and outcomes -> `data/council-usage.md` (36 rows, revised after the challenge)
- [x] 0.4 Cost and gaps
- [x] 0.5 `docs/council/` improved (README procedure, TRACK.md, three support personas, stale facts removed from five persona files)
- [x] 0.6 `P0-council.md`
- [x] 0.7 Challenge by one methodologist subagent -> `data/council-P0-r1-methodologist.md`; 8 of 13 checked rows corrected, one factual error
- [x] 0.8 Handoff, commit

## Night run (unattended, cloud)

- Branch: `night/2026-11-11` (UTC date at start), from `origin/main` b45f29c. No older unmerged `night/*` branch existed (`git ls-remote` empty).
- Start: 2026-11-11T22:41:06Z. Budget: 8 h wall clock -> end 2026-11-12T06:41Z; "Ending" rules from ~05:53Z (90%).
- Scope (Maciej, 2026-11-11 23:40 local): audit only, no builds, nothing in `src/`, `dist/`, CONFIG, VERSION. Order: Next action, then P1b, P2, P3, P4, P5, P6, P7;
  P8 only if P1-P7 are done and >= 1.5 h is left. A blocked part: record the block, go to P6 or P7, come back later.
  Commit "docs: audit P<n> ..." and push to the branch after every checkpoint. Never commit to `main`, never push tags.
- Subagents: `council-persona` (Opus), `spot-check` (Sonnet), `lookup` (Haiku); if not listed, general-purpose with explicit model. Never without a model.
- End: `docs/night/2026-11-11.md` (English), Next action here, push, `git ls-remote` check, delete unused heartbeats, Polish message.
- Heartbeat ids (send_later, k=1..9, due 23:41Z then hourly to 07:41Z; 8 = budget end, 9 = safety net): 1=trig_016HkjzaiLSqhPbfH6ZwQjPP, 2=trig_014yPMJWJXzsJ66oadaUjoz2, 3=trig_01Sf2YxpRhzjgCVMdgniryYG, 4=trig_01USWPtbDbsTgZoc2xcDXEEk, 5=trig_0142WfjWsUSc5Ar4Ai369ncC, 6=trig_015PUSBWD6BrUrMYDegye1aU, 7=trig_01KakyggD5ZddiJWacCSQAt2, 8=trig_01LmPmYUyZE6dsVu5ppzch3h, 9=trig_011MbUwfKn7gU9zSwiRkzwob
- heartbeat_handled: 5

### Heartbeats

| k | due (UTC) | arrived | action |
|---|---|---|---|
| 1 | 23:41 | 03:41 (all five together, after a stall) | continued (the first one handled; 2-5 counted as duplicates) |
| 2 | 00:41 | 03:41 | duplicate |
| 3 | 01:41 | 03:41 | duplicate |
| 4 | 02:41 | 03:41 | duplicate |
| 5 | 03:41 | 03:41 | duplicate |

Stall: the session stopped after the last commit (29e6ac3, about 23:00Z; the P3 batch had finished and its reduction was half done) and woke at 03:41Z,
when heartbeats 1-5 were delivered together. About 4 h 40 min lost; the budget is wall clock, so the end stays 06:41Z (ending rules from 05:53Z).

### Night choices (made without Maciej, with reasons)

- Custom agent types (`spot-check`, `council-persona`, `lookup`) are not loaded in this cloud session: general-purpose subagents with an explicit model and
  the agent file's rules pasted into the prompt (Maciej's fallback rule).
- PLAN.md says audit commits go to `main`; tonight they go to `night/2026-11-11` (Maciej's night prompt overrides).
- P1b: grades per system (39 rows), not per number (PLAN 1.7 said 30-40 systems).

## In flight (long steps running right now; empty = nothing)

- P5b review (council-persona: wordsmith) on `data/p5b-brief.md` ->
  `data/council-P5b-r1-wordsmith.md`. If cut off: rerun the missing one.



## Open questions for Maciej (non-blocking)

From P0 (`P0-council.md`, section 7; they go into decision 027 in P8):
1. Night builds on a council majority: only what the night scope names?
2. Keep the lighter council procedure (panel of 2-3, challenge instead of round 2)?
3. Keep the three new personas and `docs/council/TRACK.md`?
4. Lab scenes to play instead of council predictions for feel questions?
5. Try one persona on a different model once?

From P1a (`P1-measurement-evidence.md`, section 6):
6. `--balance`: repair it or remove the table?
7. A per-metric minimum for bot claims in `docs/rules/tools-and-logs.md`?
8. Fix the bot's Thornmother root dodge (HD-050) now, or leave ranged bot numbers aside?
9. A short fixed list of human runs when a decision needs it, or plan around no new human data?
10. Reword the win columns of KNOWN_ISSUES #150 / #153 / #154 as unreadable?
11. Rerun decision 024's defence verdicts before HD-066-069?

## Handoffs (short pointers; details in each part's report)

- **P0 -> all:** council = advice, never evidence; use panels as listed in `P0-council.md` section 8. Before a part's report is final, have its central table
  spot-checked against the sources by one read-only subagent (about 120k tokens, 3 minutes; it caught a factual error in P0). State votes, gates and
  verdicts exactly as the files do; keep "the brief's rule" apart from "council advice" and "Maciej's impression" apart from "a logged run".
- **P0 -> P1:** council medians in CONFIG are "guessed"; "target A met" (Blade) was written after its data; swing armour's effect is unmeasured (#122).
- **P0 -> P3:** no logged human Shade run since 020; Maul / Shade / talent verdicts rest on aborted runs or impressions (018 "Honest notes").
- **P0 -> P4:** Lords III, Weekly, goal grid, Feats, anything above Pact 2-4: no human data (18 `[closed-not-played]` items).
- **P0 -> P5:** "Duelist" objection (014, 019); the Ashcaller / Bonecaller / Flarecaster cluster.
- **P0 -> P7:** process question = night builds on a council vote; `TRACK.md` is new upkeep.
- **Outside the audit -> P7 (Maciej, 2026-11-11):** `CLAUDE.md` was shortened on his request (36.7 KB -> 11.2 KB; area rules moved unchanged into
  `docs/rules/*.md`, 8 files; a `lookup` agent on Haiku in `.claude/agents/`). P7 topic 13 measures the new structure, not the old one: which moved
  rules a regression check already enforces, and whether sessions actually open the area files. The night skill still says "add gotchas to CLAUDE.md".
- **P1a -> all:** bot numbers: fresh page per run only (`botbatch.js`); `--balance` rows are not repeatable (one cause: `src/14_bot.js:8`). Clear time is the
  sharp metric (60 seeds a side resolve 3-9%), boss time needs about three times more, win counts under 200 runs a side say little, ranged bot runs die at
  the Thornmother (not a difficulty measure). Any change re-rolls the run: "same seeds" pairs nothing; rows compared with one shared base move together,
  so a flagged cell is rerun on new seeds with a new base. No human log exists for 0.97.75-0.97.89; Maciej has none above Pact 2. Details per part:
  report section 7. Commit a prediction before its test runs.
- **Subagent models:** `spot-check` agent (Sonnet), `council-persona` agent (Opus), `lookup` agent (Haiku); no `general-purpose` (PLAN, rules).

## Session log

- 2026-11-11 (session 2): P1 split. P1a (topic 9) done: `P1-measurement-evidence.md`; scripts `tools/audit/p1_*.{js,py}`; data `data/p1-*`. 3240 bot runs,
  leak test, human-run and CONFIG inventories; spot-check (Sonnet) and methodologist challenge applied. P1b (topic 8) not started. Pushed to `main` on 2026-11-11
  (f3a3cef, with Maciej's approval). Board: HD-088 note.
- 2026-11-11 (session 1, later): on Maciej's request, outside the audit: `CLAUDE.md` shortened and split into `docs/rules/`, `lookup` agent added,
  subagent model rule. Not a part of the audit; noted for P7.
- 2026-11-11 (session 1): P0 done. Council reviewed (12 runs, 122 subagent runs, 36 advice rows with outcomes), procedure revised, three personas
  added, report challenged by one subagent and corrected. Pushed to `main` on 2026-11-11 (e861763, with Maciej's approval). Board: HD-088 note.
- 2026-11-11: plan and state written (scope set by Maciej in the planning session); board card HD-088. No part started.
