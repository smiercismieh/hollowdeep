# P1b spot-check of `p1-config-evidence.md` (night 2026-11-11)

Agent: general-purpose subagent on Sonnet, with the rules of `.claude/agents/spot-check.md` in its prompt (the `spot-check` agent type was not loaded in
this cloud session). Read only. Rows checked: 2, 4, 6, 9, 11, 13, 14, 15, 16, 19, 20, 24, 30, 33, 37, plus number sums against the CSV.

Result: 13 of 15 rows hold; all number sums match.

| Row | Problem | Verdict | Applied |
|---|---|---|---|
| 14 King | "no human King fight logged after 0.97.74 (5 Michał)" contradicts itself: 5 fights are logged at 0.97.74, none after | overstated | reworded in the table and in report 3.12 row 3 |
| 37 Talents | last change "0.97.74" is wrong: 0.97.76 (Shade tree smoke windows) and 0.97.77 (Marking Bolts 6 -> 5, Spike Bolts 6 -> 4) changed talent numbers | wrong | corrected |
| 37 Talents | "Lance's offence gain holds with a tight interval": 024:57 shows 1.24 and DOMINANT; interval not in the lines read | cannot verify (the claim is from P1a 3.9, which cites 024's table) | kept, source is P1a |
| 9 Kiln | 0.97.03 Stoker numbers (clock 13 -> 12 s, bleed 60 -> 50) changed after Maciej's playtest: a small H-cal element not graded | understated | added to the row |
| 30 Shade | 0.97.70 also cites a 9-seed batch (wins 3/9 -> 5/9), still a win count | minor omission | added |

Not checked by the agent: fountain / reward weight provenance; every CHANGELOG entry for later Warden tuning; the raw `playtests/*.json` (it used the derived
files); decision 005 read only in part (Polish).

# complete
