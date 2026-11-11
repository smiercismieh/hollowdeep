# P1a source spot-check (one read-only subagent, `model: "sonnet"`, 2026-11-11)

Checked: `docs/audit/P1-measurement-evidence.md` sections 3.1-3.9 (draft of commit 5f12d6b) against the data files, the cited code lines, decisions 012 / 023 / 024,
KNOWN_ISSUES and `p1-human-runs.md`. It recomputed the pooled counts from the three `p1-noise-*.json` files and `p1-leak.json` with read-only Python.
This file is the subagent's report, shortened by the session; the "Session's answer" column was added by the session.

## Problems it reported

| # | Claim (section) | Its verdict | What it found | Session's answer |
|---|---|---|---|---|
| 1 | "149 of 172 (Bow) end at the Thornmother" (3.7) | wrong | 172 Bow non-wins = 168 deaths + 4 timeouts; 150 of the 172 have `at` "3:boss"; the rest 4:boss 10, 1:boss 8, 2:boss 3, 4:combat6 1 | Both counts are right for different sets: 149 of 168 deaths, 150 of 172 non-wins. The report mixed them. Fixed: "149 of 168 deaths (4 more runs timed out)" |
| 2 | "Staff seed 202: death at the Thornmother when fresh" (3.1) | wrong or inconsistent | `fresh[13].at` is "2:boss" while 3.7 calls "3:boss" the Thornmother | Not an error in the fact: `p1_leak.js` prints the biome index from 0 as `--balance` does (2 = Vault), `botbatch.js` prints it from 1. The report did not say so. Fixed: a note on the two conventions |
| 3 | "Blade seed 202: death at the King in the table order" (3.1) | cannot verify | both entries have `at` "3:boss", no boss name | Same convention: index 3 = the Court, its boss is the King. Covered by the note |
| 4 | "of the 9 dodging runs, 5 end differently" (3.1) | slightly overstated | indices 1, 7, 8, 13, 14 differ, but `shared[7]` (Bow 202) is state "play": not finished within the limit, neither a win nor a death | Fixed: four win / death flips and one death that became a timeout |
| 5 | the hypothesis "was written into STATE.md before batch 3" (3.5) | cannot verify | STATE.md only says "Prediction written before batch 3 failed"; the text and its timing are not in the file | True: the line sat under "In flight", was removed when the batch finished, and that state was never committed. Fixed: the report now says the timing rests on the session's own record |
| 6 | "One did [exclude zero]" (3.5) | minor understatement | two intervals of one cell exclude zero (expert Staff wins and score) | Fixed |
| 7 | pooled score gain "+0.14, +-0.08" (3.6) | rounding | recomputed from the 360 pairs: +0.143, half-width 0.085 | Fixed to +-0.09 |
| 8 | the probabilities of 3.3 applied to rows #147 / #150 / #153 / #154 | overstated applicability | the arithmetic is right, but the base rates are from 0.97.89, the expert persona and `botbatch.js`; the rows are from 0.97.65-68 and an older harness | Fixed: the caveat is now in 3.3 |

## What it confirmed (counts)

3.1: all five match counts (18 / 18, 1 / 18, 1 / 18, 9 / 18, 9 / 18), the 974 / 1006 / 945 s repeat, every cited code line, the STATUS quote, #132.
3.2: all six rows; all 20 ranges of the "smallest true difference" table; the three base Staff and Bow rates.
3.3: the 54-66% and 9-19% ranges; the four rows say what the table reports.
3.4: the r ranges and flip shares. 3.5: every pp figure; pools recomputed as 70 / 240 and 193 / 480, z = 2.90.
3.6: ranges, the 2-6% subset figures, 5 of 6 cells. 3.7: every claim taken from 012 and 024, the run counts 7008 / 972 / 1836, the KNOWN_ISSUES rows, `botBoonPick`,
Bow 68 / 240 and Staff 103 / 240, Staff 137 of 137. 3.8: every number. 3.9: the tool headers, #66, #82, the 023 and 024 limits.

## Not checked by it

"n per condition 1-8" for the run log (3.9); the 274 s timing; the version labels of the Shade and Binder reworks; the exact count of `check(` calls.

## Mismatch outside the report

`STATE.md` said "35-52% of results flip" and "r 0.7-0.99" where the data say 17-52% and r 0.68-0.87 for the score. Fixed in STATE.md.

# complete
