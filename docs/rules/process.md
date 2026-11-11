# Rules: process

Sessions (cloud / local), his folder and the bat, git details, the board's fields, the visual stages, version numbers, the Project copies.
The full text of the process sections that `CLAUDE.md` gives in short form since 2026-11-11 (Maciej; the text is unchanged).
If the two differ, this file is right: fix `CLAUDE.md`.

## Language

- **Maciej's decision 2026-10-15: everything in the repo is in English** (docs, decisions, briefs, night reports and patchnotes too;
  the Polish patchnotes rule from 0.83 is revoked). Conversation with Maciej stays in Polish. Kept in Polish as an archive:
  patchnotes up to v0.97.47, decisions and briefs 001–006, `docs/night/REPORT.md`, `docs/RESEARCH.md` and research R-001–R-009
  (`docs/research/`; new research and new "Wnioski sesji" sections are written in English). The Codex (`src/wiki/`) is English since 0.97.51.

## Repository layout (full)

```
src/            game source, concatenated in the order of src/ORDER.txt
  _head.html, _tail.html     HTML shell around the <script>
  NN_name.js                 one module per area (see docs/ARCHITECTURE.md)
  wiki/                      the Codex (dev wiki): page shell, texts (`wiki_text.js`), wiki code
tools/          the tools: docs/rules/tools-and-logs.md
dist/           build output, never edit by hand: hollowdeep.html = latest build (what Maciej
                plays), hollowdeep-wiki.html = the Codex for that build (not archived),
                versions/ = one archived copy per VERSION (old builds stay playable)
docs/           ARCHITECTURE.md, STATUS.md (+ STATUS_HISTORY.md, the older backlog), CHANGELOG.md, PLAYTESTS.md, TEST_BACKLOG.md, KNOWN_ISSUES.md, LOOP_PLAN.md
  decisions/    NNN-topic.md design decisions (English from 007) + briefs/
  council/      advisory personas for contested decisions (README has the procedure)
  night/        one report per unattended night session (YYYY-MM-DD.md; REPORT.md = the first night, Polish)
  research/     R-NNN-topic.md: outside research (Perplexity prompts, results, the session's verification); index and rules in docs/RESEARCH.md
patchnotes/     one file per delivered version (v<VERSION>.md, English from v0.97.48; older ones Polish) + README.md index
playtests/      raw run-log exports Maciej sends (JSON, from 0.97.20 on), named <date>-<who>.json; never upload them to the Project
```

## Where things live

- **GitHub `main` is the source of truth (Maciej, 2026-10-15).** Private repo `smiercismieh/hollowdeep`, remote `origin`.
  A cloud session clones it into the cloud workspace (`add_repo`, then `git clone`), builds and tests there and pushes (rules in
  "Working on your own" below). Python, Node and Playwright are available; launch Chromium with `executablePath: '/opt/pw-browsers/chromium'`
  (the Node tools pick it up themselves, or `CHROMIUM_PATH`; elsewhere they fall back to Playwright's own Chromium).
  A local session (Claude Code in VS Code on Maciej's PC, 2026-11-04) works in his folder instead: see "Local session" below.
- **Maciej's folder** `C:\Users\Runpecik\Hollowdeep` is a working copy of `main`. He updates it by double-clicking
  `aktualizuj.bat` (repo root: stops on any local change, `git pull --ff-only`, tags every `vX.YY.ZZ:` commit, pushes the tags,
  shows the version). A cloud session does not write into the folder (no `device_commit_files` there) except when he asks for a file
  outside git (`Claude outputs/` is gitignored). Never stage `dist/` from his disk; rebuild it.
  A cloud session has no shell on his PC unless `device_bash` is present, so it cannot run git there; tags come from `aktualizuj.bat`.
  `safe.directory` is already set for the folder (it belongs to another Windows account than the one Git Bash runs as).
- Committed on purpose: all of `dist/` (`dist/versions/` is needed by the regression suite, `PACT0_BASE`) and `playtests/` (private repo only:
  before the repo ever goes public, strip `playtests/` from the history first). `.gitignore` holds `node_modules/`, `dist/_check.js`, `Claude outputs/`,
  `CLAUDE.local.md`, `.claude/settings.local.json`, `package-lock.json` (made by the local `npm install`); `.gitattributes` sets `* text=auto eol=lf` (LF on Windows too, so a local build is byte-equal to a cloud one; 2026-11-04), `dist/versions/* -text` (archives keep their exact bytes; the build refuses to replace an archive
  with other content) and `*.bat text eol=crlf`.

## Local session (Claude Code in VS Code on Maciej's PC, 2026-11-04, HD-073)

- Works in `C:\Users\Runpecik\Hollowdeep` directly: no `add_repo`, no clone, no `device_*` tools; the cloud rule "does not write into the folder" does not apply.
  Shell: Git Bash. Python may be `python` or `py`; Chromium is Playwright's own (`npx playwright install chromium`, `node_modules/` is gitignored).
  Personal notes live in `CLAUDE.local.md` and `.claude/settings.local.json` (gitignored, never committed).
- Git: the same rules as "Working on your own" (`git fetch` first, ALL PASSED before a push, one commit per build, attribution lines). Maciej approves
  each push. Tags (Maciej, 2026-11-05): right after the approved push of a build, a local session tags it and pushes that one tag (`git tag vX.YY.ZZ <hash>`, `git push origin vX.YY.ZZ`; a lightweight tag, as the bat makes). Its build report ends with the hash; it does not ask him to click `aktualizuj.bat`: his folder is already up to date. The bat stays for what a cloud or night session pushes.
  A local and a cloud session never write to `main` at the same time; night sessions stay in the cloud on their `night/...` branch.
- Delivery: no `SendUserFile`; name the files (`dist/hollowdeep.html`, prototypes) by path, he opens them from the folder.
- Claude.ai Project copies (step 9): a local session has no `project_write`; it lists the changed docs in its report and the next cloud session or chat copies them.
  The board: use `ArtifactData` if the session has it, else list the card changes in the report (as below).

## Working on your own (Maciej, 2026-10-15)

- **Where to push:** a normal session commits each delivered build straight to `main`. An unattended or night session (Maciej asleep
  or away, a plan of several builds) works on a branch `night/YYYY-MM-DD` and never commits to `main`; Maciej merges it (fast-forward).
  Also use a branch, and say so, for anything hard to undo: a `saveVersion` reset, removing a system or files, moving `PACT0_BASE`.
- **Before a push to `main`:** `node tests/regression.js` says ALL PASSED, the release archive exists, the docs of step 7 are updated.
  One commit per build, message `vX.YY.ZZ: <short description>` (the `aktualizuj.bat` tags read it) with the attribution lines;
  doc-only commits start with `docs:`. `git fetch` first: if `origin/main` moved, rebase only when nothing overlaps, else stop and ask.
- **Never:** force-push, rewrite or squash pushed history, delete branches or tags you did not create, push tags (the session proxy
  refuses them; the bat makes them; a local session tags its own builds, see "Local session"), change repo settings, replace another version's archive, push anything from `node_modules/`
  or a file over 2 MB except `dist/` builds.
- **Decisions stay his:** autonomy covers implementing what he decided or asked for and fixing clear bugs. Anything the docs mark
  FOR MACIEJ TO DECIDE (older docs: DO DECYZJI MAĆKA), balance directions and new systems are proposed (decision file, question), not built on `main`.
- **His local edits (Maciej, 2026-10-15):** no git access from a session to his PC for now; when he changes something in the folder
  himself (with a session's help), the session gives him the exact Git Bash commands to commit and push it (`git add`, `git status --short`,
  `git commit -m "..."`, `git push`), and the next session fetches before working. `aktualizuj.bat` refuses to run while such changes are uncommitted.
- **Report:** every build report ends with the commit hash and "kliknij `aktualizuj.bat`", instead of git commands for him.
  If the push failed, say so and give him the commands instead.

## Development board (Maciej, 2026-10-17)

- https://claude.ai/artifact/WnNXBwFvsLbFSDqSVG5xsH ("Tablica Hollowdeep", pinned in his claude.ai sidebar) is the index of threads: one card per topic,
  written in Polish (it is his conversation tool, like the chat). Details stay in STATUS / decisions / KNOWN_ISSUES / TEST_BACKLOG; a card links to them.
- Data lives in the artifact's database: collection `cards`, document id `HD-NNN` (fields `id, title, status, area, cost, risk, value, actual, goal, done,
  refs, notes, order, created, updated`), plus `meta/board` with `gameVersion`. Read and write it with the `ArtifactData` tool (pin writes with `if_version`).
- Columns (`status`): `inbox` (ideas and plans for later), `decide` (FOR MACIEJ TO DECIDE), `ready`, `doing` (limit 2), `playtest` (waiting for his runs or
  a Lab bench), `done`. Cost is in sessions: S part of one, M one, L 2-5, XL more or unknown; `risk` (low / mid / high) says how much the estimate is worth.
  `value` (1-3) is his alone: never fill it. When a topic closes, set `actual` (sessions) so the estimates can be calibrated.
- **Check the board first:** before working on a topic, look for its card (the board prompt names it as `HD-NNN`). If the topic has no card,
  create one before you start (`status: "doing"`, the next free `HD-NNN`, cost and risk estimated, goal and done criteria, refs) and tell Maciej its number.
- A session that starts, finishes or changes the state of a topic moves its card and adds one line to `notes`; a new decision question or a new
  "Later" item gets a card; a build updates `meta/board.gameVersion`. Without `ArtifactData` in the session, say so in the report and list the card changes for him.

## Visual work: mockup, prototype, build (Maciej, 2026-11-01)

- Every visual change goes through three stages, each with Maciej's pick before the next: 1. a **mockup**: still frames only (no motion, the cheapest),
  the options side by side; 2. a **prototype**: the picked option(s) in motion from the real game; 3. the **build**, only once every open visual question
  of that topic is picked (never a build for one of several topics still in prototypes; 2026-11-01: the demon was built alone and he did not want that).
- One topic per file. The page opens on what he has to decide, the options labelled A / B / C side by side, with the picks so far as the default;
  older rounds sit behind one button. How he moves between options and views is being reworked (board card on the prototype navigation).

## UI prototypes (Maciej, 2026-10-24)

- Every UI or visual change (HUD, screens, icons, cards, later the look of new weapon variants or classes) starts as a prototype of just
  that piece, iterated with Maciej before any build (HD-042: four skill-bar prototypes, then one build). Method and templates: `prototypes/README.md`.
- The prototype is one self-contained HTML file sent with `SendUserFile` (he plays at 2560×1440): the game's own 1280×720 letterbox and
  `devicePixelRatio`, so sizes are 1:1 with the game; real frames captured from the game as the background; drawing code copied from `src/`.
  An artifact page shrinks the canvas to the page width, so it never decides a size (the skill bar looked smaller there and the "2× zoom" was about 1×).

## Workflow steps 7-9 (full text)

Since 2026-11-11 the list of step 9 also holds `docs/rules/*.md` (copied to the Project under the same path).

7. Bump `VERSION` in `src/00_header.js`. Always `0.XX.YY` with a two-digit patch (Maciej, 2026-10-15: `0.97.05`, `0.98.00`; files and tags then sort in order; `build.py` refuses anything else; archives and patchnotes 0.97.0–0.97.9 were renamed to `0.97.00`–`0.97.09`). Three-part from 0.97 (Maciej): 0.97.x = biome 4 and the final boss, 0.98.x = balance, 0.99.x = polish, 1.0 = the final build; Maciej, 2026-10-21: stay on 0.97.x for now (a higher number would suggest 1.0 is close), the 0.98.x / 0.99.x steps are on hold until he names the balance phase; the loop builds (`docs/LOOP_PLAN.md`, C onwards) stay on 0.97.x (Maciej, 2026-10-11). Add a short
   entry to `docs/CHANGELOG.md`, update `docs/STATUS.md`, and add the build's "what to test" to
   `docs/TEST_BACKLOG.md` (Maciej's test backlog). When he reports a run, update `docs/PLAYTESTS.md`
   and move checked items in TEST_BACKLOG to "Checked" with a one-line conclusion.
   Write `patchnotes/v<VERSION>.md` in English (Maciej, 2026-10-15; Polish from 0.83 to 0.97.47): Changes, What to test,
   Known issues, Next step; the same content as the build report. Add a row to `patchnotes/README.md`.
   Every known issue also goes into `docs/KNOWN_ISSUES.md` (one numbered list, priority H/M/L, high / medium / low; Maciej asked in 0.90,
   so the bugs can be fixed together later); move fixed ones to its "Fixed" section with the version.
8. `python tools/build.py --release` writes the archive copy (it refuses to replace an archive with other
   content: bump VERSION first). Push it (step 10) and send `dist/hollowdeep.html` and `dist/hollowdeep-wiki.html` in the chat
   (`SendUserFile`) for a quick look; his folder gets them through `aktualizuj.bat`. Never overwrite another version's archive copy.
9. GitHub `main` is the source of truth. When STATUS / PLAYTESTS / TEST_BACKLOG / KNOWN_ISSUES / ARCHITECTURE / LOOP_PLAN /
   RESEARCH.md / research/R-*.md / CLAUDE.md change, commit them to `main` first, then update the copies in the claude.ai Project
   (`project_write`, same path; CLAUDE.md goes to `claude/CLAUDE.md`). A chat that edits a Project copy without the repo (e.g. a
   research chat) leaves it out of sync: the next repo session copies it back before working. So new chats
   start informed. Never upload code or dist to the Project: it costs tokens on every message.
