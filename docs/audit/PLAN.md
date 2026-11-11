# Audit 2026-11 (HD-088): plan

A multi-session analysis of Hollowdeep, run without Maciej (local session in VS Code), ending in conclusions and a direction for further work.
Scope set by Maciej on 2026-11-11. This file is the brief every session follows; progress lives in `STATE.md` next to it.

## Scope (Maciej, 2026-11-11)

| # | Topic | Part |
|---|---|---|
| 1 | Every name in the game: classes, variants, weapons, talents, boons, augments, foes, bosses, biomes, currencies, Pact modifiers, affixes, hub upgrades | P5 |
| 2 | Player-facing texts outside the HUD and Pact (decision 016 covered those): Codex, tips, hub, summary, Forge, Weekly, talents | P5 |
| 3 | Identity matrix of the 9 variants (verb, range, risk, fantasy, unique mechanic; overlaps, empty spots) | P3 |
| 4 | Boon x variant matrix, computed (dead or near-dead pairs) | P3 |
| 5 | Threat fairness: reaction-time table for every foe and boss attack | P2 |
| 6 | Meta economy and progression (Embers, Shards, hub upgrades, variant unlocks, Pact gates, Feats, Goals) | P4 |
| 7 | Run variety (rooms, waves, door rewards, repetition across runs) | P4 |
| 8 | Evidence inventory of the numbers before the balance phase (calibrated by Maciej / by the bot / guessed) | P1 |
| 9 | Trustworthiness of the measuring tools (bot, offersim, `--balance`, botbatch, logs) | P1 |
| 11 | Inventory of the visual style (colours, line widths, scales) as the base for HD-070; audit only, no design | P6 |
| 12 | Technical debt and architecture | P7 |
| 13 | The cost of the project's own process (CLAUDE.md size, docs, KNOWN_ISSUES, board vs docs drift) | P7 |
| 14 | Sound coverage (which events have a sound), from code only | P6 |

Out of scope (Maciej): colour-blind accessibility (the game is not planned for release), product positioning / release.

## Parts, in order

Each part is meant to fit one session. Order follows dependencies: tools before the numbers they produce, identity before names.

| Part | Topics | Needs | Council (if it pays off) |
|---|---|---|---|
| P0 | Setup + council review (improve it before parts that use it) | - | reviews itself |
| P1 | 9 then 8: what our measurements prove; which numbers rest on what | - | methodologist, systems (optional) |
| P2 | 5: threat fairness table | - | combat, soulslike |
| P3 | 3 + 4: variant identity, boon x variant | P1 (evidence grades) | combat, roguelite_fan, systems |
| P4 | 6 + 7: meta economy and progression, run variety | P1 | systems, progression, casual |
| P5 | 1 + 2: names (with proposals) and texts | P3 (what each variant does) | wordsmith (added by P0), casual, roguelite_fan |
| P6 | 11 + 14: visual style inventory, sound coverage | - | none expected |
| P7 | 12 + 13: tech debt, process cost | - | maintainer (added by P0), producer |
| P8 | Synthesis: conclusions, direction, decisions for Maciej, board cards | P0-P7 | optional: methodologist as challenger |

A part that does not fit one session stops at a checkpoint (see "Progress") and the next session continues it. A part may be split further
(P1a / P1b); write the split into `STATE.md` before starting it.

## Rules for every session

- **Read first:** this file, `STATE.md`, then only what the current part needs (CLAUDE.md workflow step 2: grep, read the lines you need).
- **No game change:** nothing in `src/`, `dist/`, CONFIG, VERSION, no build, no release archive, no tag. Analysis only.
- **Writes allowed:** `docs/audit/**` (part reports, state), `tools/audit/**` (analysis scripts, committed so every number can be recomputed),
  `docs/council/**` (P0 only), `docs/KNOWN_ISSUES.md` (a clear bug found on the way: next free number, "found by audit P<n>"),
  `docs/decisions/027-audit-2026-11.md` (P8 only), the board card HD-088 (notes, status), new board cards (P8 only).
- **Language:** every file in English (CLAUDE.md); the conversation and the end-of-session report to Maciej in Polish.
- **Evidence:** every claim carries its source: `code` (file:line), `computed` (script in `tools/audit/`), `log` (Maciej's exports, n = runs),
  `bot` (optimistic: near-perfect dodges), `research` (cite), `guessed`. Every conclusion carries a confidence: high / mid / low.
  Keep facts, interpretations and proposals in separate sections. Do not draw conclusions about Maciej's play style from one run.
- **Headless only:** Playwright's Chromium, no real GPU, no audio by ear. Say so where it limits a finding.
- **Decisions stay Maciej's:** balance directions, new systems, renames and process changes are proposed under "FOR MACIEJ TO DECIDE", never applied.
  Exception: P0 may improve the council itself (Maciej, 2026-11-11). Value (1-3) on the board is his alone.
- **Names (P5):** proposals are welcome (Maciej, 2026-11-11): 2-3 candidates per flagged name with the criteria they meet. Original IP: no names
  from Hades, Dark Souls, Hollow Knight or other games. Web searches never contain the project's name or private details.
- **Council:** use it only where it adds something the analysis cannot (`docs/council/README.md`, revised by P0: a panel of 2-3, a challenge instead of
  round 2, facts and what to measure rather than predictions of feel); pick the relevant personas, not all seven;
  write in the part report which ones ran and why, or why none did.
- **Subagent models (Maciej, 2026-11-11, revised):** a spot-check of a table against its sources runs as the `spot-check` agent (Sonnet); a plain search
  as the `lookup` agent (Haiku); a persona as the `council-persona` agent (Opus). No `general-purpose` subagents.

## Each part produces

`docs/audit/P<n>-<topic>.md` with these sections:
1. **Question**: what this part answers.
2. **Method**: data, scripts (`tools/audit/...`), what could not be measured.
3. **Findings**: facts with sources, tables.
4. **Interpretation**: what the facts mean, with confidence.
5. **Proposals**: options with cost (S / M / L / XL sessions) and risk; no value score.
6. **FOR MACIEJ TO DECIDE**: short questions, each answerable on its own.
7. **Handoff**: what later parts must know (P8 reads every handoff).

## Part briefs

**P0, setup and council.** Check that `STATE.md` exists and matches this plan. Council review: where it ran (decisions 001, 007-011, 014, 015,
017, 019, 020, 026; night reports), whether its advice changed what was decided (compare with Maciej's answers in those files), its cost
(7 subagents x 2 rounds) and its gaps for this audit (no persona for names / writing, none for code maintenance). Apply improvements that are clear
(e.g. a lighter procedure with 2-3 personas, new personas), each one listed in `P0-council.md` with the reason. Personas must not break the
constraints in the council README.

**P1, measurement trust, then number evidence.** (9) For each tool (`tests/regression.js --balance`, `tools/botbatch.js`, `tools/offersim.js`,
`tools/logsum.py`, `tools/meleesum.py`, `tools/talentsum.py`, `tools/combosim.js`, the run log, the Lab bench): what it measures, known biases
(bot dodges, in-sample fit, state leaks: STATUS "Known limitations", KNOWN_ISSUES #18, #66, #81, #82), and what a result from it can and cannot prove.
Where cheap, quantify the noise (same seed repeated). (8) Go through CONFIG (`src/01_config.js`) by system and grade each tuned number:
calibrated on Maciej's runs / bot only / calculation / guessed / unknown (sources: CHANGELOG, decisions, PLAYTESTS, KNOWN_ISSUES "guessed").
Output: a risk map for the balance phase (HD-016): which systems stand on the weakest evidence and matter most.

**P2, threat fairness.** For every foe and boss attack: wind-up, telegraph shape and colour, travel time at typical ranges, area, what avoids it
(dash i-frames, walking out, a guard), overlaps with other threats (F2-F3, #37; Lords III echoes, #93-94). Sources: CONFIG, `CALIB_REACH` (07g),
foe / boss modules, frames from the real game. Compare against human reaction-time references (cite, and say how solid they are). Flag attacks
below the fairness bar and situations where two fair attacks become unfair together. The bot's survival is not evidence of fairness.

**P3, build identity.** (3) For each of the 9 variants (`10b_variants.js`, `CONFIG.variants`, talents in `10c_talents.js`): verb, range, risk / reward,
fantasy, unique mechanic, what the talents add; where two variants overlap, where one has no clear identity. Use decisions 014, 017, 020, 024, 025.
(4) For each boon and augment: which hooks it uses (`09b`, `09c`, `09d`) and whether each variant triggers them; where cheap, measure the effect
headless (damage / control delta). Output: a boon x variant matrix (works / weak / dead / not applicable) feeding HD-023.

**P4, meta and runs.** (6) Embers, Shards, hub upgrades, variant unlocks, Pact gates, Feats, Goals: income per run from Maciej's logs (`playtests/`,
`logsum.py`) and the bot, prices from CONFIG; time to each milestone; dead currencies or thresholds; sinks. Use R-008 and decisions 001, 005, 009, 015.
Feeds HD-006, HD-010. (7) Room generator (`13_chambers.js`), waves, door rewards: over many seeds, how often runs repeat (rooms, wave sets,
reward sequences); compare with the logs.

**P5, names and texts.** (1) Extract every player-visible name and term into one inventory (source location, where it shows, length vs its UI box).
Criteria: says what it does; collisions (one word for two things, e.g. Staff as weapon and variant, Shards as currency and look parts); one register;
fits the UI; proximity to other games' vocabularies (Pact, Boon, Codex, Ember, Hollow and others: note which game, how close, and whether a set of
words rather than one word is the problem); unblocks N1-N3 and HD-018. Proposals: 2-3 candidates per flagged name, and a coherent scheme for class
and variant names. (2) Texts outside the HUD and Pact, against the rules of decisions 013 and 016.

**P6, look and sound inventory.** (11) From `src/16*`, `src/17*`: colour literals, line widths, font sizes, body scales; cluster them, map to roles
(threat red, player, class palettes Steel / Sage / Ink, UI); list inconsistencies. A base for HD-070, not its design. (14) From `src/04_audio.js`:
which game events play a sound and which do not (boss attacks, telegraphs, pickups, UI); no judgement of how they sound.

**P7, code and process.** (12) Dead code (hidden variants, top-view leftovers), module sizes and coupling, which CLAUDE.md "gotchas" could be
enforced by code or a regression check instead of prose, what the regression suite does not cover, static perf hot paths (#13, #61, #62).
(13) Measure: CLAUDE.md size in tokens and what of it each session actually needs; duplication between STATUS, CHANGELOG, patchnotes, the board;
stale KNOWN_ISSUES and TEST_BACKLOG items; board cards whose status disagrees with the docs. Propose a leaner structure; apply nothing.

**P8, synthesis.** Read every part report and handoff. Cross-cutting conclusions (what several parts point at), a direction: an ordered list of
next topics with cost, risk and what each unblocks (no value score). Write `docs/decisions/027-audit-2026-11.md` (every FOR MACIEJ TO DECIDE question,
grouped, each answerable on its own). Board: update existing cards a finding touches (one note line each) and create inbox / decide cards for new
items. Move HD-088 to `decide`. Final report to Maciej in Polish.

## Progress (so nothing is lost between sessions)

- `STATE.md` is the single source of progress: parts table, the current part's checklist, "Next action", a session log, open questions.
- Update `STATE.md` after every finished sub-step, not only at the end: a session can end at any moment (context, time).
- Intermediate data (tables, extracted inventories) go into `docs/audit/data/` as CSV / JSON / MD, so the next session does not recompute them.
- Commit at every checkpoint: `docs: audit P<n> <what>` with the attribution lines; only `docs/audit/`, `tools/audit/`, and the files this plan allows.
- **Before a long step** (a bot batch, a script over a few minutes, council subagents), write it into `STATE.md` under "In flight": what runs,
  its command, where its output goes. Remove the line when the output is saved. Long scripts write their output incrementally (one line or file per
  run), so a cut-off run keeps what it finished. Save each council persona's answer to `docs/audit/data/council-P<n>-r<round>-<persona>.md` as it arrives.
- Write data files whole (build in memory, then write), or end them with a marker line (`# complete`), so a cut-off file is recognisable.

## Recovery after an interruption (session limit, crash, closed window)

A session can stop at any moment, mid tool call. The next session, before "Next action":
1. `git status --short` and `git log -1`: what was left uncommitted since the last checkpoint.
2. Read "In flight" in `STATE.md`: each listed step was cut off. Keep its partial output if it is complete per run / per file, otherwise rerun it.
3. Check the leftover files: a data file without its end marker, or a report section that stops mid-sentence, is redone, not trusted.
4. Bring `STATE.md` in line with what is actually on disk (ticks, "Next action"), add a session-log line "recovered after an interruption: <what>",
   and commit `docs: audit P<n> recovered after interruption`. Then continue.

## Git (local session)

- Start: `git status --short`. Uncommitted changes only in the paths this plan allows are leftovers of an interrupted session: follow
  "Recovery after an interruption" below. Changes anywhere else, or a rebase / merge in progress: stop and ask.
  Then `git fetch`, and `git pull --ff-only` if `origin/main` moved
  and nothing is unpushed; with unpushed audit commits, rebase onto `origin/main` only if nothing overlaps (it should not: `docs/audit/` is new), else stop.
- Commits go to `main` (docs only, no game change). A push needs Maciej's approval: ask at the end of the session; if he is away, leave the
  commits local and note "unpushed" in `STATE.md`. No tags (no build).

## End of every session (to Maciej, in Polish)

Which part and sub-steps are done, the three most important findings so far (with confidence), what is next, whether the commits are pushed,
and the reminder that the same start prompt continues the audit.
