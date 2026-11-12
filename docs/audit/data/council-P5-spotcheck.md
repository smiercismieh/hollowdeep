# P5a spot-check (night 2026-11-12)

Agent: `spot-check` (Sonnet). Read only.

| Problem | Verdict | Applied |
|---|---|---|
| "Last Light" proposed for Deadline: the King's phase 1, title and death banner use it (`src/16r_boss_king.js:6, 41, 43`) | new collision | replaced (Snuffed), the reason named |
| "Chain" proposed for the Binder's object: Chain Glyphs (talent), chain lightning (boon effect, combo, card text) | new collision | replaced (Shackle) |
| Charge: "four mechanics" while five are listed | miscount | "five uses"; the Warden's charge reaching the screen marked unchecked |
| 3.4 counts not reproduced (the scan was inline, not a script) | cannot verify | `tools/audit/p5_terms.py` -> `data/p5-terms.md`; the spot-check's wider scan quoted next to it; "untouchable" counted in both cases (24) |
| `tools/audit/p5_names.py` "does not exist" | the agent's error: the file exists (commit of this session) | none |
| Near-miss: Kindle / Flame next to Kindled Spirit and Fan the Flames | note | added to the row |

Holds: every collision row of 3.1 (Warden two names reach the screen: `src/17d_ui_screens.js:253, 256` vs `src/17h_ui_goals.js:58`; Mend #108; Swift vs Swiftness;
Rime Shards; Glacial Edge / Static Trail parents; LOOK_SHARDS; Second Wind / Chance; Hollow Familiar); 28 candidate names with no hit in `src/`.

# complete
