# Night 2026-11-18/19: working state

Delete this file at the merge. A resumed session trusts only this file and `git log`.

- Branch: `night/2026-11-18`, from `origin/night/2026-11-11` 5dd2470 (the unmerged audit night; Maciej chose this base, so one fast-forward merge
  brings both). `origin/main` = b45f29c (unchanged since 2026-11-11).
- Start: 2026-11-18T20:57:07Z (container clock). Budget: 10 h wall clock -> end 2026-11-19T06:57Z; "Ending" rules from ~05:57Z (90%).
- heartbeat_handled: 0
- **STATUS: DONE** (2026-11-18 ~21:50 UTC). A late heartbeat: delete the rest and stop.

## Scope (Maciej, 2026-11-18 evening, in the chat)

Picked from a proposed list; his answers also answer some questions of decision 027 (record them in its "Answers" section):
Q15 = measure first (topic B), Q33 = yes (topic C), Q9 / Q13 = yes, he will play the short run list (topic D), Q6 = repair `--balance` (topic E).
He also said "if you see more topics, add them": added #119's check to C and a KNOWN_ISSUES triage *proposal* (F, nothing closed).

Order (C first so the lints guard the rest):

1. **C, HD-090: lints + hurt-source assertion** (tools and tests only, no game change): CONFIG mid-line `//` comment, direct truncation of
   `G.projectiles / G.hazards / G.rings / G.firePools / G.zones` in gameplay code, an assertion that player damage carries a `src`;
   plus a check that boss / foe states using `hurtGround` are covered by `NO_PARRY_STATES` (#119). Wire into `build.py --check` or the suite.
2. **A, HD-008: Anointed cost 2 -> 1** (decided 2026-10-31, confirmed 2026-11-05), max Pact 30 -> 27; check records, gates (variant slots Pact 2/3,
   talents Pact 4/8), Weekly ruleset bump; Pact 0 unchanged (PACT0_BASE stays). Plus text bugs KNOWN_ISSUES #182-#185. Build 0.97.90.
3. **B, HD-089: riposte measurement**: a log field (time from the guard being visible to the player's committing click / swing start, and whether
   the riposte hit) for the King and court knights; a Lab drill scene for the riposte. Log-only state in WeakMaps / module tables; no `G.rng` draw;
   plain game to the bit. Build.
4. **D, HD-091: the short fixed run list**: Lab presets for Maciej's 6-9 runs (Thornmother time, Pact 8 with Glyphs, base Staff, riposte drill)
   + a one-page checklist in English in `docs/` (Polish summary in the chat). Build if it touches `src/`.
5. **E: repair `--balance`** (state leak between runs on a shared page; P1a: one cause, `Bot.rng` in `14_bot.js`). Verify: same seed twice on a
   shared page gives the same run. Build if `src/` changes.
6. **F (only with time left): KNOWN_ISSUES triage proposal**: a table keep / close / merge per open row with a reason; nothing closed.

Limits: never commit to `main`, no tags, no `saveVersion` reset, no `PACT0_BASE` move (none of the topics changes Pact 0), no repo settings,
no Project doc updates, no balance numbers beyond HD-008, nothing visual that needs a pick (D's Lab presets reuse the existing Lab UI).
Every build ends ALL PASSED. Report: `docs/night/2026-11-18.md` (English) + Polish chat summary.

Heartbeat ids (send_later, due start + k h, k = 1..11): 1 trig_01K8ziS95YpPkoqD7RvFRhfp, 2 trig_01GYkMijtFt6pC2hypavKsF8,
3 trig_01YEqwQdnx54n2L7mA4FEyqg, 4 trig_01Y3wpKjeqtY6gNQBvCkGQcg, 5 trig_01WcjYUcSej9f4xEsFt9kZtD, 6 trig_01NvScgsDZQj1zjPFVa1RFXs,
7 trig_01NtmkQg24rstL3A4xeZwtcr, 8 trig_01SWtv4fbW1ePsy26xnFY77E, 9 trig_016eTj3G7em2SXYa4JA3sVmt, 10 trig_01XKN7j9TTQobrPMjaxddGSt,
11 trig_01QQqwMn8xzjzWYwQxsSw3Gm (11 needed four tries: trigger creation rate limit).

Environment notes: `npx playwright install` is blocked (cdn.playwright.dev not on the allowlist); the suite finds `/opt/pw-browsers/chromium` itself.

## Done

- Setup: branch, this file, 11 heartbeats, task list, npm install (lock file deleted), `build.py --check` OK. Baseline suite on 0.97.89: ALL PASSED (110 checks).
- 0.97.93: `ov` overlap counts in the calibration log (HD-090's second log field, audit P2 proposal B); ALL PASSED.
- F: docs/audit/KI-triage-2026-11-18.md (docs commit 736a771).
- 0.97.92: #155 title, #138 seeds, E (--balance fresh pages; the replay check passed); suite + --balance ALL PASSED (114).
- D: docs/RUN_LIST.md, tools/runlist.py, decision 027 answers (docs commit 1f578a2).
- B: build 0.97.91 (riposte rows in 07g, Calib.press, logsum RIPOSTES); ALL PASSED (113).
- C + A: build 0.97.90 (lints + hurt-source check, Anointed 1 per rank, #182-#185). #119 check dropped (Bastion hidden). Weekly test bound 6-10 -> 5-10.

## Next

- Night done (report docs/night/2026-11-18.md). Delete this file at the merge.
- E: /home/claude/scratch/E_apply.py (fresh page per --balance run + a repeat check), then run `node tests/regression.js --balance`.
- Decision 027 "Answers" section: Q6, Q9, Q13, Q15, Q33.

## Heartbeats

| k | due (UTC) | arrived | action |
|---|---|---|---|
