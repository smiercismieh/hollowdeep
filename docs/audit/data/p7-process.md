# P7: code and process sizes (computed by `tools/audit/p7_process.py`)

## 1. Code

73 modules, 18817 lines, 1.36 MB. Largest:

| module | lines | KB |
|---|---|---|
| 16l_art_profile_big.js | 999 | 83 |
| 16h_world_objects.js | 900 | 59 |
| 10b_variants.js | 844 | 61 |
| 01_config.js | 728 | 66 |
| 16a_render_env.js | 712 | 44 |
| 16f_boss_kiln.js | 551 | 37 |
| 11_enemies.js | 483 | 24 |
| 16r_boss_king.js | 472 | 33 |
| 10_player.js | 471 | 28 |
| 16j_boss_thornmother.js | 448 | 29 |

Regression checks: 103 (`tests/regression.js`, 2968 lines).

## 2. Docs (bytes; tokens guessed at 4 bytes each)

| file | KB | tokens (guessed) |
|---|---|---|
| CLAUDE.md | 11 | 2792 |
| docs/CHANGELOG.md | 187 | 46866 |
| docs/PLAYTESTS.md | 70 | 17491 |
| docs/TEST_BACKLOG.md | 51 | 12803 |
| docs/KNOWN_ISSUES.md | 45 | 11155 |
| docs/ARCHITECTURE.md | 34 | 8379 |
| docs/STATUS.md | 32 | 7950 |
| docs/LOOP_PLAN.md | 20 | 4878 |
| docs/rules/*.md (8 files) | 36 | 9070 |

CHANGELOG: 118 version entries; patchnotes: 115 files.

## 3. KNOWN_ISSUES open rows: 134

By priority: {'M': 34, 'L': 86, 'H': 14}. By the version they were opened in: {'before 0.97': 20, '0.97.00-29': 50, '0.97.30-59': 34, '0.97.60+': 30}.

TEST_BACKLOG: 43 item lines in Open.

## 4. Board (snapshot of 85 cards)

By status: {'done': 32, 'inbox': 28, 'ready': 1, 'playtest': 18, 'doing': 2, 'decide': 4}. `value` filled: 0 of 85.
Doing: HD-061 (updated 2026-11-02), HD-088 (updated 2026-11-11).
Playtest: HD-012 (2026-10-24), HD-015 (2026-10-31), HD-019 (2026-11-02), HD-020 (2026-11-01), HD-022 (2026-11-01), HD-044 (2026-10-31), HD-046 (2026-11-05), HD-056 (2026-11-01), HD-057 (2026-11-01), HD-058 (2026-11-01), HD-060 (2026-11-02), HD-071 (2026-11-04), HD-076 (2026-11-07), HD-078 (2026-11-07), HD-079 (2026-11-07), HD-080 (2026-11-07), HD-083 (2026-11-07), HD-086 (2026-11-10).

## 5. Unattributed hurt sources (`tools/audit/p7_hurtsrc.py` on the P3 batch export, 0.97.89)

180 runs, 1373 logged hits from 49 sources; unattributed: 0 {}

# complete
