# Hollowdeep: how to work on this project

A Hades-inspired top-down action roguelite. The deliverable is ONE self-contained
`dist/hollowdeep.html`: vanilla ES2020 + Canvas 2D, no libraries, CDNs or asset files,
desktop keyboard + mouse. The network is allowed for remote co-op only (two players, room codes;
Maciej, 2026-12-24, `docs/decisions/034-coop.md`). Original IP only: no names, characters or
designs from Hades, Dark Souls or other games.

This file holds what most tasks need. The rules of one area live in `docs/rules/` (table at the end):
**read the file of an area before you change that area.**

## Talking to Maciej

- Talk in **Polish**. Everything in the repo is in **English** (the game, code, comments, docs, decisions, patchnotes; Maciej, 2026-10-15).
  Older Polish files stay as an archive (list in `docs/rules/process.md`).
- Be critical and honest. Point out flawed assumptions, including his. Say what was and
  was not tested (headless Chromium only, no audio, no real GPU).
- Don't draw conclusions about his play style from one data point. Bot results are
  optimistic: the bot dodges with near-perfect timing.
- He is an experienced gamer. No easy modes or hand-holding. Ranged threats must be fair
  and readable.
- **Decisions stay his:** autonomy covers implementing what he decided or asked for and fixing clear bugs. Anything the docs mark
  FOR MACIEJ TO DECIDE (older docs: DO DECYZJI MAĆKA), balance directions and new systems are proposed (decision file, question), not built on `main`.
- After each delivered build, report: what changed, in a short list; what to test; known issues; the next step.
  Then stop and wait for his playtest.

## Repository layout

```
src/         game source, concatenated in the order of src/ORDER.txt; NN_name.js = one module per area
             (docs/ARCHITECTURE.md says which module owns what); wiki/ = the Codex
tools/       build.py (--check, --release) and the log / bot / offer tools (docs/rules/tools-and-logs.md)
tests/regression.js   headless regression suite (--balance adds the bot balance table)
dist/        build output, never edit by hand: hollowdeep.html = latest build (what Maciej plays),
             hollowdeep-wiki.html = its Codex, versions/ = one archived copy per VERSION
docs/        STATUS.md, ARCHITECTURE.md, CHANGELOG.md, PLAYTESTS.md, TEST_BACKLOG.md, KNOWN_ISSUES.md, LOOP_PLAN.md;
             rules/ (area rules), decisions/ (+ briefs/), council/, night/, research/, audit/
patchnotes/  one file per delivered version (v<VERSION>.md) + README.md index
playtests/   raw run-log exports Maciej sends (JSON); never upload them to the Project
prototypes/  mockups and prototypes of open visual topics (README.md has the method)
```

## Git and sessions

- **GitHub `main` is the source of truth** (private repo `smiercismieh/hollowdeep`, remote `origin`). `git fetch` first: if `origin/main` moved,
  rebase only when nothing overlaps, else stop and ask.
- **Where to push:** a normal session commits each delivered build straight to `main`. An unattended or night session works on a branch
  `night/YYYY-MM-DD` and never commits to `main`; Maciej merges it (fast-forward). Also use a branch, and say so, for anything hard to undo:
  a `saveVersion` reset, removing a system or files, moving `PACT0_BASE`.
- **Before a push to `main`:** `node tests/regression.js` says ALL PASSED, the release archive exists, the docs of step 7 are updated.
  One commit per build, message `vX.YY.ZZ: <short description>` with the attribution lines; doc-only commits start with `docs:`.
- Check `git status --short` before each commit (no `node_modules`, `Claude outputs`, files over 2 MB); if something unexpected or
  large shows up, ask first: history can't be cleaned cheaply afterwards.
- **Never:** force-push, rewrite or squash pushed history, delete branches or tags you did not create, change repo settings, replace another
  version's archive, push anything from `node_modules/` or a file over 2 MB except `dist/` builds.
- **Local session** (Claude Code in VS Code on his PC): works in `C:\Users\Runpecik\Hollowdeep` directly, shell Git Bash. Maciej approves each push.
  Right after the approved push of a build, tag it and push that one tag (`git tag vX.YY.ZZ <hash>`, `git push origin vX.YY.ZZ`); the build report
  ends with the hash. Name delivered files by path. List the docs that need copying to the claude.ai Project in the report.
- **Cloud or night session:** never pushes tags and does not write into his folder; its build report ends with the commit hash and
  "kliknij `aktualizuj.bat`". A local and a cloud session never write to `main` at the same time.
- Everything else about sessions, his folder, the bat, the Project copies and his own local edits: `docs/rules/process.md`.

## Development board

- https://claude.ai/artifact/WnNXBwFvsLbFSDqSVG5xsH ("Tablica Hollowdeep") is the index of threads: one card per topic, written in Polish.
  Read and write it with the `ArtifactData` tool (collection `cards`, document id `HD-NNN`; pin writes with `if_version`).
- **Check the board first:** before working on a topic, look for its card. If the topic has no card, create one before you start
  (`status: "doing"`, the next free `HD-NNN`, cost and risk estimated, goal and done criteria, refs) and tell Maciej its number.
- A session that starts, finishes or changes the state of a topic moves its card and adds one line to `notes`; a build updates
  `meta/board.gameVersion`. `value` (1-3) is his alone: never fill it. Without `ArtifactData`, list the card changes in the report.
- Fields, columns and cost units: `docs/rules/process.md`.

## Visual and UI work

- Every UI or visual change goes mockup (still frames) → prototype (in motion from the real game) → build, each with Maciej's pick before the
  next; the build only once every open visual question of that topic is picked. Method, layout and templates: `prototypes/README.md`.

## Workflow (keeps every change cheap)

1. Read `docs/STATUS.md` for the current state and backlog.
2. Find code with grep (`grep -n "functionName\|CONFIG.kiln" src/*.js`) and read only the
   lines you need. Do not read whole modules or the dist file "for context".
   `docs/ARCHITECTURE.md` says which module owns what. Read the area's file in `docs/rules/`.
3. Edit the module in `src/`. Gameplay numbers go in CONFIG (`01_config.js`), never inline.
4. `python tools/build.py --check` checks the syntax and runs `tools/lint.py` (mid-line `//` comments, hostile-array cuts).
5. `node tests/regression.js` must say ALL PASSED. Add a check when you fix a bug or add a system.
6. For visual changes, render a screenshot with Playwright (`HD.setManual(true)`,
   `HD.step(n)`, `HD.renderOnce()`) and look at it before you deliver.
7. Bump `VERSION` in `src/00_header.js`: always `0.XX.YY` with a two-digit patch, staying on 0.97.x until Maciej names the balance phase
   (history of the rule: `docs/rules/process.md`). Add a short entry to `docs/CHANGELOG.md`, update `docs/STATUS.md`, and add the build's
   "what to test" to `docs/TEST_BACKLOG.md`. When he reports a run, update `docs/PLAYTESTS.md` and move checked items in TEST_BACKLOG to
   "Checked" with a one-line conclusion. Write `patchnotes/v<VERSION>.md` in English (Changes, What to test, Known issues, Next step; the same
   content as the build report) and add a row to `patchnotes/README.md`. Every known issue also goes into `docs/KNOWN_ISSUES.md`
   (one numbered list, priority H / M / L); move fixed ones to its "Fixed" section with the version.
8. `python tools/build.py --release` writes the archive copy (it refuses to replace an archive with other
   content: bump VERSION first). Never overwrite another version's archive copy.
9. When STATUS / PLAYTESTS / TEST_BACKLOG / KNOWN_ISSUES / ARCHITECTURE / LOOP_PLAN / RESEARCH.md / research/R-*.md / CLAUDE.md /
   docs/rules/*.md change, commit them to `main` first, then update the copies in the claude.ai Project (details in `docs/rules/process.md`).
   Never upload code or dist to the Project.
10. Commit and push as in "Git and sessions".

## Rules every change must respect

- Never truncate `G.projectiles` / `G.hazards` / `G.rings` / `G.firePools` / `G.zones`
  directly from gameplay code. Call `clearHostiles()`; `flushClears()` applies it between
  update passes. Direct truncation inside an update loop crashes (holes in the array).
- Gameplay randomness uses `G.rng` (seeded). Visual-only randomness uses `fxRand`.
- Never put a `//` comment in the middle of a CONFIG line: everything after it is silently dropped
  (0.81: it disabled the Stalker's pounce). Comments go at the end of the line.
- Anything that can hurt the player carries a `src` (or runs with `G.hurtSrc` set); otherwise the run log shows `?`.
- **The plain game must not move by accident.** Pact rank 0, `G.variant` null and `G.tal` null are the plain game to the bit: no changed number,
  no extra `G.rng` draw (every new hook returns early there). The regression suite replays seeds against the archive named by `PACT0_BASE`;
  a build that changes the plain game on purpose moves it to its own version and bumps `CONFIG.week.ruleset` (`docs/rules/meta.md`).
- **Run state that outlasts a room goes in `SUSPEND_KEYS`** (the "resume" regression check compares every JSON-able G field). Drawing-only and
  log-only state (clocks, pose, HUD, calibration) lives in WeakMaps or module tables, never on G, the player or foes.
- A Lab run (`G.lab`) must never touch the save, the Pact records or the playtest log. Performance numbers come from Maciej's Lab bench on
  his GPU, not from headless runs.
- A change the current save loader can't read bumps `CONFIG.meta.saveVersion` (older saves restart with a notice); don't write migrations.
- Text on screen must never overflow its box (`fitText()` shrinks the font, then ellipsizes). The floor is 40–1240 × 64–656; the strip
  656–720 is wall and holds the HUD; menus and overlays keep their content on the floor.
- Side view only: draw new things from the side. A new ground telegraph or blast also calls `depthCircle` / `depthRim` / `depthBurst`.
  The player's floor marks draw before every foe floor telegraph (`docs/rules/art.md`).
- Python replace-patches: put literal `’` and `×` characters in the script; escaped forms don't match.

## Read before you touch

| Area | File |
|---|---|
| UI, HUD bar, menus, tips, controls, card texts | `docs/rules/ui.md` |
| Drawing: side view, a new foe's art, tints, the class look, talent tells, draw order, hit-stop | `docs/rules/art.md` |
| Boons, augments, burn, talents | `docs/rules/boons-talents.md` |
| Foes, bosses, boss parts, court guards, world damage, Lords III echoes | `docs/rules/foes-bosses.md` |
| Classes, weapon variants, Shade's decoy, allies (the demon), the Blade's armour | `docs/rules/variants-allies.md` |
| Save, the Pact, the run snapshot, Shards and the Forge, the Weekly, Feats | `docs/rules/meta.md` |
| Tools, playtest logs, the calibration log, the Lab, frame times | `docs/rules/tools-and-logs.md` |
| Sessions (cloud / local), his folder and the bat, the Project copies, the board's fields, version numbers, the Polish archive | `docs/rules/process.md` |

A new rule learned the hard way goes into its area file. It is added here only if most tasks need it.
