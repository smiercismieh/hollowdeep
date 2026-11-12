# Audit P7: technical debt and the cost of the process (topics 12 and 13)

Part of the audit HD-088 (`PLAN.md`). Unattended session of 2026-11-12 (branch `night/2026-11-11`), game 0.97.89 (no game change).
Evidence tags: `code`, `computed` (script in `tools/audit/`), `doc`, `guessed`. **Status: P7 done** (P7a the measurable part; P7b coupling and unreferenced code by script, section 3.4). Not done: reading modules by hand for
coupling quality, and perf hot paths beyond KNOWN_ISSUES.

## 1. Question

(12) Where is the code's debt: size, dead code, rules kept in prose that code could enforce, gaps in the regression suite? (13) What does the project's own
process cost: instruction and doc sizes, duplicated records, stale items, board vs docs drift?

## 2. Method

- `tools/audit/p7_process.py` -> `data/p7-process.md`: module sizes, regression check count, doc sizes (tokens guessed at 4 bytes each), CHANGELOG entries
  and patchnotes, open KNOWN_ISSUES by priority and by the version they were opened in, TEST_BACKLOG open lines, and a board snapshot (85 cards saved with
  `ArtifactData` on 2026-11-12; statuses, `value`, dates; titles not printed).
- Greps for the CLAUDE.md "Rules every change must respect" against `tests/regression.js` and `tools/build.py`; direct truncations of the hostile arrays
  (`G.projectiles.length = ` and the rest) in `src/`; unattributed hurt sources in the 180 bot runs of P3 (`hx` keys).
- **Not measurable here:** whether sessions open the `docs/rules/` area files (no session logs are kept); how much of CLAUDE.md a session uses.
- No panel (plan: maintainer, producer "if it pays off"; skipped for time).

## 3. Findings

### 3.1 Code size (`computed`)

73 modules, 18 817 lines, 1.36 MB (the single-file build is the same size). Largest: `16l_art_profile_big` 999 lines, `16h_world_objects` 900, `10b_variants`
844 (all seven variants in one module), `01_config` 728, `16a_render_env` 712. 103 regression checks in 2968 lines; checks name every variant, boss, the Pact,
the Forge, the Weekly, the Lab and talents (counts by name: `data/p7-process.md` and this session's grep).

### 3.2 Rules in prose vs rules in code (`code`, `computed`)

| CLAUDE.md rule | Enforced by | Note |
|---|---|---|
| The plain game must not move by accident | regression: the Pact 0 replay against `PACT0_BASE` | enforced |
| Run state in `SUSPEND_KEYS` | regression: the "resume" checks | enforced |
| A save the loader cannot read bumps `saveVersion` | regression: the meta check | enforced in part |
| A Lab run never touches the save / Pact / log | regression: Lab checks (14 mentions of `G.lab`) | enforced (not read in detail) |
| `G.rng` for gameplay, `fxRand` for visuals | the Pact 0 replay catches an extra `G.rng` draw in the plain game only | partly |
| **No `//` in the middle of a CONFIG line** | **nothing** | bit twice: the Stalker's pounce (0.81) and, in drawing code, the Maul's slam rim (0.97.75-0.97.88, #180); 0.97.88 added a check for that one rim, not a generic guard |
| **Everything that hurts carries a `src`** | **nothing** | holds today: 0 unattributed sources in 180 bot runs (`tools/audit/p7_hurtsrc.py`, `data/p7-process.md` section 5) |
| **Never truncate hostile arrays directly** | **nothing** | holds today: the only `.length = ` writes are the state reset (`07_state.js:28-30`), `flushClears` (`08_fx.js:45-46`) and the in-place compaction (`12_projectiles.js:62-156`) |
| Text never overflows (`fitText()`) | partly: a talent-card text-fit check (`measureText` against the card width, `tests/regression.js` about 293-300); nothing generic | 74 `fitText` calls (P6) |
| Side view only; `depthCircle` for ground telegraphs; draw order | nothing automatic | art review only |

### 3.3 The process (`computed`, `data/p7-process.md`)

- **Instructions:** CLAUDE.md 11.2 KB (about 2 800 tokens, guessed), `docs/rules/*.md` 36 KB in 8 files (about 9 000 tokens); STATUS 32 KB (about 8 000)
  is the other file every session reads first.
- **Living docs:** CHANGELOG 187 KB (118 headings, 91 of them 0.97.NN builds), PLAYTESTS 70, TEST_BACKLOG 51, KNOWN_ISSUES 45, ARCHITECTURE 34, STATUS 32, LOOP_PLAN 20.
- **Upkeep per build (CLAUDE.md workflow step 7 + board):** CHANGELOG, STATUS, TEST_BACKLOG, KNOWN_ISSUES, `patchnotes/v<VERSION>.md`, the patchnotes
  index row, the board card and `meta/board.gameVersion`: eight places. The patchnotes (115 files) repeat the CHANGELOG entry plus "what to test", which also
  goes to TEST_BACKLOG.
- **KNOWN_ISSUES:** 134 open rows (14 H, 34 M, 86 L); 70 were opened before 0.97.30, about 60 builds ago. One open row looks stale in code (#94, P2 3.8).
- **TEST_BACKLOG:** 43 open item lines; no human log has checked a build since 0.97.74 (P1).
- **Board (snapshot, 85 cards):** done 32, inbox 28, **playtest 18**, decide 4, doing 2, ready 1. The 18 playtest cards were last updated 2026-10-24 to
  2026-11-10; the newest human log is 0.97.74 (2026-10-27), so most of them wait for play that has not been logged. `value` is filled on **0 of 85** cards
  (it is Maciej's field). HD-061 has been "doing" since 2026-11-02.

### 3.4 Coupling and unreferenced code (P7b, `computed`, `data/p7-coupling.md`; heuristic)

- 1178 top-level definitions in one global scope (73 modules concatenated by `src/ORDER.txt`). Most used: `01_config` (by 63 modules), `02_utils` (60),
  `05_view` (49), `16a_render_env` and `08_fx` (43 each). Most dependent: `19_main` (uses 35), `16h_world_objects` (25), `10b_variants` (uses 24, used by 27:
  the variants reach into the player, combat, foes, art and UI).
- **Seven functions are defined and never mentioned again** in `src/` (an eighth, `lookSide`, only in its own module) (grep confirms one hit each, the definition): `changedPart` (17c), `drawStaffChargeArc`,
  `drawStaffHudGlyph` (16o), `specialCooldownBase` (17a), `staffFull` (10_player), `talAny`, `talName` (10c); `lookSide` (16v) is defined and named once more in its own module; its comment says `tools/posesheet.js` uses it, which grep does not confirm.
  Six more are used only by the regression suite (`cardFits`, `cardPlain`, `deadlineLeft`, `occPose0`, `variantOf`, `variantUnlocked`).
- The hidden Bastion keeps 19 references in code and its regression check; top-view leftovers: 8 mentions of "top view" in `src/` (comments mostly; not read).
- Perf hot paths from code: not analysed beyond KNOWN_ISSUES #13 (live side-view art every frame), #61 / #62 (old-GPU and biome-4 stutters), #83 (exact
  tint offscreen copies); the Lab bench on Maciej's GPU is the measuring tool (CLAUDE.md), so this audit does not add numbers.

## 4. Interpretation

1. **The code's guard rails are good where they are automatic** (replay, resume, save, Lab), and **three prose rules could become checks cheaply**:
   the CONFIG mid-line comment (it has bitten twice), the hurt source, and the hostile-array truncation. (high for the facts; mid for "cheap")
2. **The process records each build about three times** (CHANGELOG, patchnotes, STATUS / board) and keeps 134 open issues, half of them old. The cost is
   session time and context, not correctness. (mid; the time per build was not measured)
3. **The board's biggest active column is blocked on human play** (18 playtest cards) while human logs stopped two weeks ago: the same bottleneck as P1b,
   seen from the process side. (high for the counts)
4. **The board's priority field is unused** (`value` 0 of 85), so the order of work comes from the sessions, not from a recorded priority. (high for the fact;
   its meaning is Maciej's)

## 5. Proposals (not applied; cost S / M / L, risk)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | `tools/build.py --check`: fail on a CONFIG line whose `//` comment is followed by more code-like text (`key:` or `,` patterns), and on `.length = ` writes to the hostile arrays outside the three allowed sites | S | low (tools only; no build) |
| B | A regression assertion: no unattributed hurt source in the bot-playing checks' logs | S | low |
| C | One JSON per build generates the CHANGELOG entry, the patchnotes file and row, the STATUS version line and the TEST_BACKLOG items (the night skill already suggests a script); or drop `patchnotes/` as a separate record | S-M | low; a format change Maciej must want |
| D | KNOWN_ISSUES triage: L rows older than about 30 builds are closed unless reconfirmed; stale rows (e.g. #94) checked and closed | S per batch | low; an L issue may come back |
| F | Delete the seven unreferenced functions after a look at each (3.4), and decide whether the hidden Bastion stays in code | S | low; the suite and `build.py --check` catch a wrong delete |
| E | Board: either fill `value` on the active cards, or drop the field and state the order another way; move playtest cards that wait more than a week to a "waiting for play" line in STATUS | S | none |

## 6. FOR MACIEJ TO DECIDE

1. **Lints (A, B):** add the three cheap checks to `build.py --check` and the suite?
2. **Records per build (C):** keep CHANGELOG + patchnotes + STATUS + TEST_BACKLOG, or generate them from one record, or drop patchnotes?
3. **KNOWN_ISSUES triage (D):** may old L rows be closed in batches unless reconfirmed?
4. **Board priority (E):** fill `value`, or retire it?

## 7. Handoff

- **Later (optional):** a hand read of `10b_variants` (844 lines, the most two-way coupled gameplay module) for a split by variant.
- **P8:** cross-cutting: human play is the bottleneck for P1b (evidence), P2 (the riposte measurement), P3 (Shade, Binder), and the board (18 playtest
  cards). The direction should start from what one short human session can unblock.

# complete
