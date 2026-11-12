# P3 spot-check (night 2026-11-12)

Agent: `spot-check` (Sonnet; the agent type was loaded after the session's stall). Read only.

| Problem | Verdict | Applied |
|---|---|---|
| 3.1 Maul human runs "2 (1 left, 1 death)": section 4 of `p1-human-runs.md` shows 1 run with a result | cannot verify from section 4 | section 2 has both (Maciej 0.97.64-71 left, Michał 0.97.74 death): source cited |
| 3.5 Heavy Hand "+20% for the Duelists and Rangers": Maul +18%, Downpour +19% | overstated | "+18-20%" |
| 3.2.1 line cite 12-15 for "as the Bow / as the Staff": Binder is line 11; Glyphs' texts do not say "as the Staff" | imprecise | reworded with exact lines; Glyphs' bolts from its talents |
| 3.5 Shockwave: the Maul also gets it ("Full slams") | omission | added |
| 3.5 atkSpeedNow in every variant: only two direct uses in 10b | cannot verify | cited the combo table (`10_player.js:6`) Shade and the Maul's jab ride |

Holds: 3.1 CONFIG / paper DPS 17 of 17, bot DPS 9 of 9, human runs 9 of 10; code line claims 21 of 21; 3.4 45 of 45 cells; 3.5 Cinder Burst arithmetic.
Not checked: Static Strike procs per second (hit rates are computed in the report, not in a data file), interpretation sections.

# complete
