# Audit 2026-11 (HD-088): state

Plan: `PLAN.md`. Update this file after every finished sub-step.

## Parts

| Part | Topics | Status | Report | Sessions |
|---|---|---|---|---|
| P0 | setup + council | done | `P0-council.md` | 1 |
| P1 | 9, 8 | split: P1a (topic 9) in review, P1b (topic 8) todo | `P1-measurement-evidence.md` | 1 |
| P2 | 5 | todo | - | 0 |
| P3 | 3, 4 | todo | - | 0 |
| P4 | 6, 7 | todo | - | 0 |
| P5 | 1, 2 | todo | - | 0 |
| P6 | 11, 14 | todo | - | 0 |
| P7 | 12, 13 | todo | - | 0 |
| P8 | synthesis | todo | - | 0 |

Status: todo / doing / done (/ split: P1a, P1b...).

## Current part

**P1 in progress** (session 2, started 2026-11-11). Topic 9 (tools) first, then topic 8 (CONFIG evidence). If the context gets heavy after 1.5,
P1 splits into P1a (1.1-1.5, tools) and P1b (1.6-1.10, numbers); the report file stays one (`P1-measurement-evidence.md`).

**Next action:** P1a's report draft is written (`P1-measurement-evidence.md`, sections 1-7 for topic 9; the tools table is its 3.9, no separate data file).
Running now: 1.9 for P1a (see In flight). After it: apply corrections, commit, then P1b = 1.6 (done as a first pass), 1.7, 1.8, and its own 1.9 / 1.10.

Results on disk so far (all `computed`, dist 0.97.89, bot runs):
- `tools/audit/p1_leak.js` -> `data/p1-leak.json`: a fresh page repeats a run exactly (18 / 18); inside one shared page only the first run matches (1 / 18);
  resetting `Bot.rng` / `strafe` / `strafeT` explains half (9 / 18), also resetting `Bot.src` and `Bot.nav` changes nothing more: a second leak is unidentified.
- `tools/audit/p1_noise.py` -> `data/p1-noise.md` (1080 runs, seeds 301-360), `data/p1-noise-placebo.md` (480, seeds 361-420), `data/p1-noise-placebo3.md`
  (960, seeds 421-540). The `.json` next to them hold one line per run (reduced; the raw exports of 1-3 MB are not kept, a rerun is minutes).
  Spread, smallest detectable difference, "three seeds", placebo (speed 259 / 261, accel 24.1: r about 0, 35-52% of results flip) and +10% max HP (r 0.7-0.99).
  The +20 pp "gain" of the Staff bot at speed 261 in batch 1 did not repeat (+3 pp, then -4 pp at n = 120): chance. Prediction written before batch 3 failed.
- `tools/audit/p1_human_runs.py` -> `data/p1-human-runs.md`: 100 human runs (Maciej 72, of them 30 short test starts); none after 0.97.74; Maciej's newest 0.97.73.
- `tools/audit/p1_config_inventory.py` -> `data/p1-config-inventory.md` + `.csv`: 1805 numbers, 134 groups; 90% of the lines carry no provenance word.
- Notes for the tools table (read in 1.1-1.2, sources): `tools/botbatch.js` header; `src/14_bot.js` (personas, first-card pick `botBoonPick`); decision 012
  (step 2 fit: miss 0.05 fits damage and hits on 6 Blade runs, found by search, clears 14-25% faster, wins 6 / 10 where Maciej won 6 / 6; step 3: ranged win rates
  are a bot defect at the Thornmother's roots); 023 (combosim: god mode, 3 seeds, noise +-3-12%); 024 (talents: 8 seeds a side, defence ratios x0.4-x2);
  KNOWN_ISSUES #18 #22 #43 #48 #66 #67 #81 #82 #88 #100 #117 #129 #132 #157; no bot export of 012 / 023 / 024 is in the repo (scratchpad).

Checklist of P1:
- [x] 1.1 Tool inventory: what each tool runs and measures (regression `--balance`, botbatch, offersim, logsum, meleesum, talentsum, combosim, run log, Lab bench, the bot itself) -> `data/tools-inventory.md`
- [x] 1.2 Known biases collected (STATUS "Known limitations", KNOWN_ISSUES #18 #66 #81 #82 and other tool rows, decisions 012 / 023 / 024, night reports)
- [x] 1.3 Noise measured where cheap: same seed repeated on a fresh page, same seed inside one page (the leak), seed-to-seed spread -> `tools/audit/p1_noise.js`, `data/p1-noise-*.json`
- [x] 1.4 Bot against the human logs on the same quantities (damage taken, room time, deaths) -> `tools/audit/`, `data/p1-bot-vs-human.md`
- [x] 1.5 "Can prove / cannot prove" table per tool; checkpoint commit
- [ ] 1.6 CONFIG inventory by system (script) -> `tools/audit/p1_config_inventory.py`, `data/p1-config-inventory.csv`
- [ ] 1.7 Evidence grade per system and per key group (sources: CHANGELOG, decisions, PLAYTESTS, KNOWN_ISSUES) -> `data/p1-config-evidence.md`; checkpoint commit
- [ ] 1.8 Risk map for the balance phase (weak evidence x how much it matters)
- [ ] 1.9 Challenge: methodologist persona (session model) + a source spot-check of the central tables (`model: "sonnet"`)
- [x] 1.10 `P1-measurement-evidence.md`, handoff, STATE, commit

Finished checklist of P0 (for the record):
- [x] 0.1 STATE.md matches the plan; git clean
- [x] 0.2-0.3 Council inventory and outcomes -> `data/council-usage.md` (36 rows, revised after the challenge)
- [x] 0.4 Cost and gaps
- [x] 0.5 `docs/council/` improved (README procedure, TRACK.md, three support personas, stale facts removed from five persona files)
- [x] 0.6 `P0-council.md`
- [x] 0.7 Challenge by one methodologist subagent -> `data/council-P0-r1-methodologist.md`; 8 of 13 checked rows corrected, one factual error
- [x] 0.8 Handoff, commit

## In flight (long steps running right now; empty = nothing)

- 1.9 for P1a: two read-only subagents on `P1-measurement-evidence.md`: a source spot-check (`model: "sonnet"`) -> `data/council-P1-spotcheck.md`,
  and the methodologist persona (session model) -> `data/council-P1-r1-methodologist.md`. Cut off = rerun (minutes).

## Open questions for Maciej (non-blocking)

From P0 (`P0-council.md`, section 7; they go into decision 027 in P8):
1. Night builds on a council majority: only what the night scope names?
2. Keep the lighter council procedure (panel of 2-3, challenge instead of round 2)?
3. Keep the three new personas and `docs/council/TRACK.md`?
4. Lab scenes to play instead of council predictions for feel questions?
5. Try one persona on a different model once?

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
- **Subagent models:** a source spot-check runs with `model: "sonnet"`, a plain search with the `lookup` agent (PLAN, rules).

## Session log

- 2026-11-11 (session 1, later): on Maciej's request, outside the audit: `CLAUDE.md` shortened and split into `docs/rules/`, `lookup` agent added,
  subagent model rule. Not a part of the audit; noted for P7.
- 2026-11-11 (session 1): P0 done. Council reviewed (12 runs, 122 subagent runs, 36 advice rows with outcomes), procedure revised, three personas
  added, report challenged by one subagent and corrected. Pushed to `main` on 2026-11-11 (e861763, with Maciej's approval). Board: HD-088 note.
- 2026-11-11: plan and state written (scope set by Maciej in the planning session); board card HD-088. No part started.
