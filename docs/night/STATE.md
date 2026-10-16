# Night 2026-10-16: working state (delete when the night is merged)

Branch `night/2026-10-16` (from main 0b02f85). Plan from Maciej's prompt: D (repo in English) → A (weapon balance) → B (variants) → C (loop after Pact 8, design only) → report `docs/night/2026-10-16.md`.
Builds from 0.97.48, one commit per build, push the branch after each. Never commit to main, no saveVersion reset, no Project doc updates, no repo settings.
Time budget: ~4.5 h of work. Worked 23:10–23:40 on 2026-10-15 (stalled: permission classifier down), resumed 2026-10-16 08:15.

## Done
- [x] Logs read; Maciej's 0.97.45–0.97.46 runs in PLAYTESTS; TEST_BACKLOG 0.97.46 moved to Checked (commit 7ec100f).
- [x] D: README rewritten; STATUS, PLAYTESTS, TEST_BACKLOG, KNOWN_ISSUES (prio H/M/L), LOOP_PLAN, council, patchnotes/README translated; CLAUDE.md language rule (7ec100f).
- [x] Personas `combat.md` (Rafał), `progression.md` (Iga).
- [x] Briefs 007 (weapon balance, with log table, naive replay, bot table) and 008 (variants).
- [x] Council A+B rounds 1 and 2 (all 7); decisions 007 and 008 written.
- [x] Build 0.97.48: Blade leech 1% cap 10/room + hits 1-2 knockback 120; PACT0_BASE 0.97.48, week ruleset 3.

- [x] Build 0.97.49: Riposte fix (decision 008).
- [x] Brief 009, council C rounds 1 and 2 (all 7).
- [x] Decision 009 written; build 0.97.50 (feats page, mastery line, no power; council unanimous on the first step).
- [x] Build 0.97.51: Codex in English.
- [x] Report `docs/night/2026-10-16.md`. Night finished 2026-10-16 ~09:05; delete this file at the merge.

- [x] Day: 0.97.52 (Blade armour + reach, leech removed) and 0.97.53 (Bastion replaces Riposte), decision 010.

## Next (nothing left from the plan)

## Round 1 / 2 so far (A+B)
- A, round 2 finals: Ola, Kuba, Tomasz: leech 1% of Blade attack damage, cap 10/room, Drought-scaled, visible; Kuba / Tomasz + move while attacking ×0.5;
  Kuba / Marta + hits 1–2 knockback 260 → 120; Marta: Reprisal (grey segment won back by hitting) cap 10; +25 HP only as a fallback (Ola, Kuba, Tomasz).
- B: Riposte fix 7/7, second variants later 7/7, Volley unchanged 7/7. Window 0.28–0.30; miss: dash allowed, attack lock 0.25–0.3, special cd 1.0;
  success: stagger 0.6 s, 35 dmg r 90 burst, reflect shots; procs once per press; red tell on unparryable blasts.
- Scripts: scratchpad `wstats.py`, `replay.py` (naive replay; calibrated: 9 Blade deaths vs 8 real).
