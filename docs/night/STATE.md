# Night 2026-10-23 working state

**NIGHT DONE (2026-10-23 ~23:58 UTC).** Report: docs/night/2026-10-23.md. Delete this file at the merge.

- Branch: `night/2026-10-23` from `origin/main` 8c68170 (v0.97.56). Nothing on `main`.
- Start: 2026-10-23T22:54Z (00:54 Warsaw). Budget 8 h wall clock -> end 2026-10-24T06:54Z. ~90% = 06:06Z.
- Council: not used (Maciej: both topics are analysis and clear bugs).
- heartbeat_handled: 1
- Heartbeat ids (send_later, due 23:55Z + k-1 h): 1 trig_01BUEz9sc5qpX8kBNhkJcBmS, 2 trig_015DQbNcWzwGEoZC2aNMDSjq,
  3 trig_01PEX6untqtWXDQ3u8fUsnRY, 4 trig_0133ESXMnkhnL897AvGg3ah7, 5 trig_01TXL7j1WQD5xQ9PSfq3AiPU, 6 trig_01UVGFWW3hnj1tzh42hhfFmu,
  7 trig_01FXVYcrTwMqr5ShZQsTko1s, 8 trig_01Fv1WJKrTs9rAR1xkb5NYgd, 9 trig_01Q3xdi8zGjGGdkZM4WX8w34

## Plan (Maciej's prompt, in order)

### Topic 1 (first, no game build): D3 bot knob review vs Maciej's logs (card HD-011)
- 1.1 Data: Maciej's Blade runs 0.97.54-0.97.55 (6 runs: 3x P0, 3x P2 = Anointed I), no variants. Biome mode
  `tools/botbatch.js --stage-from maciej`. Biomes 2-4 as is. Biome 1 (crypt): add a mode "from the start with the logged run's
  upgrades and Pact, until the Warden only" if cheap; else skip and say why. >= 5 seeds per run x biome. Room/wave drift = known noise.
- 1.2 Personas: miss 0 / 0.1 / 0.2 / 0.3 (reaction 0.25, uptime 1). If none fits: at best miss, uptime 1 / 0.8 / 0.6; optional reaction 0.25 / 0.4. No "new player" persona.
- 1.3 Fit threshold (APPROVED 2026-10-23): bot biome mean within 1 SD of Maciej's P0+P2 runs: damage/room +-3.9, hits/room +-0.31,
  room clear +-3.4 s, boss +-26 s. "Fits overall" = damage and hits in >= 3 of 4 biomes. Time reported separately.
  First recompute the spread with meleesum.py biome_metrics and check the numbers match.
- 1.4 Time: check on full seeds whether bot is not slower than Maciej in biome mode; if confirmed, record "bot 1.5-2x slower" is stale
  for biome mode; judge whether time can enter the fit. Do not rework bot attack logic.
- 1.5 Bow and Staff (indicative): Maciej's P0 runs 0.97.20-0.97.23 (2 each), --versions. Count picks labReplayBuild skipped; mark rows approximate. No verdict.
- 1.6 Output: table persona x biome (x Pact) next to Maciej's numbers, verdict per 1.3, difficulty curve (biome wins vs miss).
  Section "Step 2 result (night 2026-10-23)" in decision 012. Assessment of fit chance and biggest step-3 risk. Do NOT start step 3.
  tools/ fixes allowed; commit "tools: ..." on the branch.

### Topic 2: build 0.97.57 on the branch, bug pack HD-012, no balance change
Candidates: #3 Kiln shots/beams from body not chimney; #23 staff shots from the ground not the crystal (draw only, markMuzzle);
#2 player bow drawn from body centre; #47 rings (pollen wave) drawn on top wall with the boss HP bar; #11 GOD label overlaps torch;
#125 Copy result not in log (resultCopied after RunLog.end); #111 Lab stage from run build starts with base weapon not run's variant;
HD-025 door reward icons unevenly centred. Design questions -> FOR MACIEJ TO DECIDE.
Conditions: Pact 0 replay passes WITHOUT moving PACT0_BASE; before/after screenshot per visual change; regression test where possible;
full workflow (VERSION 0.97.57, CHANGELOG, patchnotes, TEST_BACKLOG, KNOWN_ISSUES -> Fixed, --release).

### Forbidden
Commits on main, moving PACT0_BASE, saveVersion reset, any balance / game number change, D3 step 3, #127, anything in the board's decide column,
Project doc changes, repo settings.

### Board
HD-012 -> doing at start, playtest at end; HD-011 one notes line with topic 1 result; meta/board.gameVersion unchanged.

### Report
docs/night/2026-10-23.md (EN) + Polish chat: fit verdict and short table, step-3 risk, what was fixed / rejected, FOR MACIEJ TO DECIDE,
what to test first, heartbeat log, last commit, ff-only merge commands, then aktualizuj.bat.

## Done
- Step 0: branch, STATE.md, heartbeats (9), board HD-012 -> doing (v4)
- Baseline regression: run 1 FAILED the "calibration log (07g)" check (arm 0), run 2 ALL PASSED -> order-dependent flake in the
  shared page; test moved to a fresh page (tests/regression.js, part of 0.97.57).
- 1.3 spread recomputed with meleesum.biome_metrics: RMS over biomes of the per-biome SD of 6 runs (P0+P2 pooled) =
  dmg 3.88, hits 0.31, clear 3.38 s, boss 26.15 s -> matches the approved 3.9 / 0.31 / 3.4 / 26. Script: scratchpad sd.py.
  Maciej's per-biome means (6 runs): crypt dmg 6.69 hits 0.61 clear 21.41 boss 56.5; cinder 4.03 / 0.44 / 23.91 / 68.4;
  vault 12.5 / 0.94 / 26.3 / 76.1; court 11.14 / 0.53 / 21.48 / 156.6.
- 0.97.57 built, ALL PASSED (Pact 0 replay vs 0.97.54 unchanged), released, committed 41d6daf and pushed: HD-012 pack
  (#2, #23, #3 rain, #47, #11, #111, #125, HD-025) + tools (botbatch biome 1 + skipped picks, meleesum --fit). Screenshots in docs/night/2026-10-23/.
  New known issues #130 (Kiln beams, FOR MACIEJ TO DECIDE), #131 (bow covers hood aiming up), #132 (flaky shared-page checks).
- botbatch biome 1 --check: SAME. A biome run takes ~1 s wall: the whole sweep is minutes, not hours.

- All topic-1 batches DONE (scratchpad: sweep-miss.json, sweep2.json, holdout.json, full.json, ranged.json + .txt tables).
  Verdict: none of miss 0/0.1/0.2/0.3 fits; miss 0.05 (added) fits 3/4 dmg 4/4 hits, holdout 3/4 3/4. Bot ~15-25% faster.
- Decision 012 "Step 2 result" section WRITTEN (uncommitted) except the ranged paragraph (RANGED_PLACEHOLDER).
  STATUS D3 lines, botbatch / meleesum headers edited (uncommitted). Report docs/night/2026-10-23.md drafted (placeholders:
  TIMELINE_PLACEHOLDER, DOCS_COMMIT, RANGED_SUMMARY, HEARTBEAT_NOTE, HEARTBEAT_TABLE).
- From ~01:00 UTC the permission classifier refuses Bash ("no verdict") for long stretches; reads / edits work.

## Next
- (done 23:58) ranged rows in decision 012 and report; 0 skipped picks.
- Commit "docs: ..." (decision 012, STATUS, tools headers, report draft, STATE); push
- Board: HD-012 -> playtest + note; HD-011 one notes line; then fill the report placeholders, commit, delete heartbeats, send files, chat

## Heartbeats
| k | due (UTC) | arrived | action |
|---|---|---|---|
| 1 | 23:55 | 23:55 (read 23:55:55) | resumed after the classifier stall ended the turn (Bash worked again); continued the Next list |
