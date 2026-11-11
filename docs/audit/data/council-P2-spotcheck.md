# P2 spot-check (night 2026-11-11)

Agent: general-purpose subagent on Sonnet with the `spot-check` rules in its prompt. Checked: `P2-threat-fairness.md` 3.2-3.8 and `data/p2-attacks.md`
(about 40 rows recomputed from CONFIG: all match), code claims with file:line (all hold), human numbers against `data/p2-tells-human.md`.

| Problem | Verdict | Applied |
|---|---|---|
| 3.2 "G: the other 43": 59 - 5 R - 8 A = 46; T is a flag, not a class (Champion cuts counted twice) | wrong | corrected |
| 3.6 Vinelasher "pulls you about 135 px": a maximum (0.22 s x 620), it stops at the body; "one pull at a time per lasher" not found in code | overstated / cannot verify | reworded, the unverified part removed |
| 3.6 "elites in chambers 3 and 6": biomes 1-3 only; biome 4 has chamber 6 | overstated | corrected |
| 3.6 "no cap on thralls attacking at once": absence of a grep match, not a read of the state machine | weak | reworded as such |
| 3.3 table silently skips small samples (Elite Gilded 2 / 9, Champion riposte 1 / 6) | selection | the selection rule is now stated |
| 3.4 per-player boss split and the 1404 total not in a checked file | cannot verify | `tools/audit/p2_tells_human.py` now prints it (section 5); the total is 1411, corrected |
| 3.8 #94 "probably stale": the code blocks only a new guard; CHANGELOG 0.97.32 says an echo is dropped if the host leaves idle | plausible, unsettled | kept as "probably stale; check in play" |

Counts that hold: 3.2 10 / 11, 3.3 7 / 8, 3.5 8 / 8, 3.6 5 / 8, 3.7 2 / 2, 3.8 7 / 8. Not checked: the research references, raw playtest JSONs,
in-play behaviour.

# complete
