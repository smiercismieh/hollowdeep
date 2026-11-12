# P7a spot-check (night 2026-11-12)

Agent: `spot-check` (Sonnet). Read only.

| Problem | Verdict | Applied |
|---|---|---|
| "patchnotes (116 files)": 115 `v*.md` + README | wrong | 115 |
| "Text never overflows: nothing automatic": a talent-card text-fit check exists (`tests/regression.js` about 293-300) | overstated | "partly" |
| Mid-line comment "bit twice": 0.97.88 added a check for the slam rim (not a generic guard) | overstated | added |
| "0 unattributed sources in 180 bot runs": no script | cannot verify | `tools/audit/p7_hurtsrc.py`, result in `data/p7-process.md` section 5 (1373 hits, 49 sources, 0 unattributed) |
| CHANGELOG "118 version entries": 118 headings, 91 are 0.97.NN builds | loose | reworded |
| Board numbers: snapshot not in the repo | cannot verify | they match `data/p7-process.md` section 4 (titles left out on purpose) |

Holds: no generic lint in `build.py --check`; the only hostile-array `.length = ` writes; the Stalker incident (CHANGELOG 0.81); module and doc sizes; 103
checks; KNOWN_ISSUES 134 open (14 / 34 / 86), 70 before 0.97.30; TEST_BACKLOG 43; the eight upkeep places; the #94 pointer.

# complete
