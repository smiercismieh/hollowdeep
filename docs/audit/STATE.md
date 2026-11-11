# Audit 2026-11 (HD-088): state

Plan: `PLAN.md`. Update this file after every finished sub-step.

## Parts

| Part | Topics | Status | Report | Sessions |
|---|---|---|---|---|
| P0 | setup + council | done | `P0-council.md` | 1 |
| P1 | 9, 8 | todo | - | 0 |
| P2 | 5 | todo | - | 0 |
| P3 | 3, 4 | todo | - | 0 |
| P4 | 6, 7 | todo | - | 0 |
| P5 | 1, 2 | todo | - | 0 |
| P6 | 11, 14 | todo | - | 0 |
| P7 | 12, 13 | todo | - | 0 |
| P8 | synthesis | todo | - | 0 |

Status: todo / doing / done (/ split: P1a, P1b...).

## Current part

None in progress. P0 finished on 2026-11-11 (session 1).

**Next action:** start P1 (`PLAN.md`, "P1, measurement trust, then number evidence"): copy its sub-steps here first. Topic 9 (tools) before topic 8 (CONFIG
evidence). Council: `methodologist` (+ `systems` if needed), by the revised `docs/council/README.md`.

Checklist of the current part (copy its sub-steps here when you start it, tick them as you go):
- [ ] ...

Finished checklist of P0 (for the record):
- [x] 0.1 STATE.md matches the plan; git clean
- [x] 0.2-0.3 Council inventory and outcomes -> `data/council-usage.md` (36 rows, revised after the challenge)
- [x] 0.4 Cost and gaps
- [x] 0.5 `docs/council/` improved (README procedure, TRACK.md, three support personas, stale facts removed from five persona files)
- [x] 0.6 `P0-council.md`
- [x] 0.7 Challenge by one methodologist subagent -> `data/council-P0-r1-methodologist.md`; 8 of 13 checked rows corrected, one factual error
- [x] 0.8 Handoff, commit

## In flight (long steps running right now; empty = nothing)

None.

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
