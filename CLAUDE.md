# Hollowdeep: how to work on this project

A Hades-inspired top-down action roguelite. The deliverable is ONE self-contained
`dist/hollowdeep.html`: vanilla ES2020 + Canvas 2D, no libraries, CDNs, network or asset
files, desktop keyboard + mouse. Original IP only: no names, characters or designs from
Hades, Dark Souls or other games.

## Talking to Maciej

- Talk in **Polish**. Everything inside the game, plus code identifiers and comments, is in **English**.
- **Maciej's decision 2026-10-15: everything in the repo is in English** (docs, decisions, briefs, night reports and patchnotes too;
  the Polish patchnotes rule from 0.83 is revoked). Conversation with Maciej stays in Polish. Kept in Polish as an archive:
  patchnotes up to v0.97.47, decisions and briefs 001–006, `docs/night/REPORT.md`, `docs/RESEARCH.md` and research R-001–R-009
  (`docs/research/`; new research and new "Wnioski sesji" sections are written in English). The Codex (`src/wiki/`) is English since 0.97.51.
- Be critical and honest. Point out flawed assumptions, including his. Say what was and
  was not tested (headless Chromium only, no audio, no real GPU).
- Don't draw conclusions about his play style from one data point. Bot results are
  optimistic: the bot dodges with near-perfect timing.
- He is an experienced gamer. No easy modes or hand-holding. Ranged threats must be fair
  and readable.
- After each delivered build, report:
  - what changed, in a short list;
  - what to test;
  - known issues;
  - the next step.
  Then stop and wait for his playtest.

## Repository layout

```
src/            game source, concatenated in the order of src/ORDER.txt
  _head.html, _tail.html     HTML shell around the <script>
  NN_name.js                 one module per area (see docs/ARCHITECTURE.md)
  wiki/                      the Codex (dev wiki): page shell, texts (`wiki_text.js`), wiki code
tools/build.py  builds dist/hollowdeep.html (+ --check); --release also writes dist/versions/hollowdeep-v<VERSION>.html
tools/logsum.py summary of exported playtest logs (python tools/logsum.py export.json)
tools/logsum.py also reads Lab exports (hollowdeep-lab-*.json): bench sessions as a table
tools/meleesum.py melee analysis of the exported logs per weapon (room / boss damage, damage classes a guard can or cannot meet; decision 011)
tools/offersim.js offer simulation with the real offer code + a pick model fitted to the logs (node tools/offersim.js 900 '[{"name":"now"}]');
                a variant's "sim" block adds a harness-only Passive / combo capacity rule; a second variant prints a paired table (R-001-D2)
tools/botbatch.js bot batch runs (0.97.56, D3): persona x weapon x Pact ranks x seeds, or one biome from a logged run (--stage-from maciej); fresh page per run, --check, --out (meleesum.py --bot)
tests/regression.js   headless regression suite (--balance adds bot balance table)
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

## Workflow (keeps every change cheap)

1. Read `docs/STATUS.md` for the current state and backlog.
2. Find code with grep (`grep -n "functionName\|CONFIG.kiln" src/*.js`) and read only the
   lines you need. Do not read whole modules or the dist file "for context".
   `docs/ARCHITECTURE.md` says which module owns what.
3. Edit the module in `src/`. Gameplay numbers go in CONFIG (`01_config.js`), never inline.
4. `python tools/build.py --check` checks the syntax.
5. `node tests/regression.js` must say ALL PASSED. Add a check when you fix a bug or add a system.
6. For visual changes, render a screenshot with Playwright (`HD.setManual(true)`,
   `HD.step(n)`, `HD.renderOnce()`) and look at it before you deliver.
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
10. Git: commit and push as in "Working on your own" (`main` for a normal session, a `night/...` branch for an unattended one).
    Check `git status --short` before each commit (no `node_modules`, `Claude outputs`, files over 2 MB); if something unexpected or
    large shows up, ask first: history can't be cleaned cheaply afterwards.

## Gotchas learned the hard way

- Never truncate `G.projectiles` / `G.hazards` / `G.rings` / `G.firePools` / `G.zones`
  directly from gameplay code. Call `clearHostiles()`; `flushClears()` applies it between
  update passes. Direct truncation inside an update loop crashes (holes in the array).
- Gameplay randomness uses `G.rng` (seeded). Visual-only randomness uses `fxRand`.
- Small hit-stops share a budget (`CONFIG.feel.hitstopBudget`), 0 since 0.97.62 (Maciej, HD-043: they were the "freezes" in crowds), so only big moments (≥ 0.1 s) hold the world.
- Text on screen must never overflow its box. `fitText()` shrinks the font, then ellipsizes.
- `titleText()` draws digits in the UI font, because Georgia's old-style numerals look uneven.
- The floor is 40–1240 × 64–656 (`CONFIG.arena.floor`, thinned in 0.88). The strip 656–720 is wall and
  holds the HUD (0.97.60, `17j_hud_bar.js`: HP from the left edge, statuses beside it, skills centred on x = 640, passives from the right; nothing above y 663).
- Menus and overlays (title, hub, pause, boon pick, summary, settings, controls) keep their content on the
  floor (40–1240 × 64–656). Only utility buttons (Menu, Settings, Controls, Reset, Export) and the version
  sit on the bottom wall strip; the only thing on the top wall is the hub's Ember bank (0.89, Maciej asked) and the in-run
  HUD corners. The regression suite checks every button.
- The save key is `hollowdeep.save.v1`; the format version is `CONFIG.meta.saveVersion`. `Save.load()`
  sanitizes corrupt data. When a change can't be read by the current loader (removed upgrades,
  new economy), bump `saveVersion`: older saves then restart (settings kept) with a one-time notice.
  Maciej decided this in 0.72; don't write migrations for such changes. Version 4 since 0.97.18 (fresh save for the build C playtests);
  the notice text is `CONFIG.meta.resetNote`, and a reset never touches the run log.
- Tips for new players (0.97.19): a new one-time tip is a `TIPS` entry (07b; `panel: true` for a floor panel) shown with `showTip(id)`
  at its moment; seen ids live in `settings.seen` (survive a progress reset), `tipOn` is false for the bot. Card picks from the UI go
  through `choosePick` (first REPLACES asks), tests and the bot call `pickBoon`. A new card type pill gets a `CARD_HELP` line.
  The door tip is built from the doors present (`DOOR_TIP`, a new reward kind needs a line); a panel opens away from the player (`CONFIG.ui.tipTopY` or the floor bottom).
- Controls (0.97.58, HD-042): gameplay input reads bindings, never fixed keys: `bindHeld(id)` / `bindHits(id, code)` (03_input), `Input.lmb` / `Input.rmb` mean
  Attack / Special held. A new rebindable action is a `BIND_ACTIONS` entry (+ `GAME_BINDS` if a run reads it); a text that names a key uses `bindName(id)`
  (or `withKeys()` for texts written with LMB / RMB); Esc / Enter and the menu keys stay fixed. A slot boon only recolours its HUD skill icon (Maciej: same icons).
  A boss window shows its seconds when the boss def has `vulnTime(e)` (the window's length; `e.t` counts up in it).
- HUD bar (0.97.60, 17j): drawing only, its clocks live in `HUD_FX` (boss bar: a WeakMap), never on G or foes. A new timed or stacking effect on the player
  gets a `STATUSES` line (boon or augment, glyph, `on`, `k` = share of time left or -1); a new skill / variant icon gets a `GLYPHS` entry (Path2D, 44-unit box)
  and a case in `skillGlyphId`. A new boon or combo needs a `BOON_GLYPHS` entry (17k, one per boon; `boonGlyph` draws it everywhere; the regression check lists missing ones).
  0.97.61: no boxes behind the bottom bar (frame shadows instead), a side shade behind the top corners (`drawTopShade`); the first wave of the first run waits for the hints (`tutorialHolds`).
- Python replace-patches: put literal `’` and `×` characters in the script; escaped forms don't match.
- Never put a `//` comment in the middle of a CONFIG line: everything after it is silently dropped
  (0.81: it disabled the Stalker's pounce). Comments go at the end of the line.
- Anything that can hurt the player carries a `src` (or runs with `G.hurtSrc` set); otherwise the run log shows `?`.
- Calibration log (0.97.56, `07g_calib.js`, decision 012): log only, its state lives in WeakMaps (never on G or foes: the resume check and the Pact 0 replay). A new foe attack with a wind-up gets a `CALIB_REACH` line (else it counts as aimed, always in range); a new bot dodge rule ends with `see(o)` (D3 personas).
- Side view only (0.97.07, Maciej): the top view, its art and the view setting are gone from the game and the Codex.
  Draw new things from the side only; there is no `profileOn()` any more. A new ground telegraph or blast should also call
  `depthCircle` / `depthRim` / `depthBurst` (16l_art_profile_big.js) after the flat circle, or it reads as a sticker on the floor.
- Side view, enemy shots (0.89): drawing code calls `markMuzzle(e, x, y)` at the weapon tip; `fireEnemyProjectile` /
  `lobStart` read it (`freshMuzzle`) so the shot is *drawn* from the bow / ladle (`pr.vo`, `h.h0`) while the
  gameplay position stays the ground point. A new ranged foe needs a `markMuzzle` call in its side-view art.
- Side view, new foe (0.90): every foe has side-view art. A new one needs a draw function registered in `PROFILE_ART`
  (without it `drawEnemyBody` draws nothing),
  a `PROFILE_TOP` (head height, for the HP bar / statuses), a `PROFILE_SCALE` if it should read bigger, pose-sheet rows in
  `src/wiki/wiki.js` (POSE_SHEET) and its states in the side-view regression test. Burn / frost on side bodies follow
  `bodySilhouette`, so nothing per type is needed for statuses.
- Playtest logs: Maciej exports JSON from the hub (`Export log`). Runs may repeat across exports; dedupe by `date`. Save each export in `playtests/`.
  `logsum.py` also prints what was taken per offer (new / upgrade / augment / swap / fill) and the end rarity, augments, max HP and healing.
  Read them with `python tools/logsum.py <export.json>` first (log 2 from 0.97.06: boss states, phases, damage classes,
  events); open the raw JSON only for what the summary lacks. A new mechanic worth measuring gets a `RunLog.ev(...)` call.
  Frame times (0.97.17): every room has `perf` (fps, p50/p95/p99/max ms, worst second, >25 / >50 ms frames, JS cpu, peak foes / fx / shots), the run has `env`
  (browser, GPU); `logsum.py --perf` lists every room and (0.97.21) each long frame (`perf.sl`: time, boss state, JS, first use, new foes; 0.97.24: every frame > `CONFIG.perf.logMs` 20 ms, `tk` = tick share of JS; run `env.hz` / `env.cap`). Settings > Frame cap (0.97.24) draws every n-th animation frame (19_main). `cpu` is JS only: a long frame with a short cpu means GPU / compositor. Headless numbers say nothing about his PC.
- The Lab (0.97.26, `18b_lab.js`, only with `?lab=1`): performance numbers come from Maciej's bench export (fixed scenes, his GPU), not from
  headless runs; ask him for a bench before and after a perf change. A Lab run (`G.lab`) must never touch the save, the Pact records or the
  playtest log: `bankRun` returns early, `RunLog` files it under `CONFIG.lab.logKey`. Normal code never branches on `G.lab` except those guards,
  `applyMeta` (weapon), `pactBeginRun` (ranks) and `startGame` (Restart repeats the stage). A new bench scene goes in `CONFIG.lab.bench`;
  changing a scene breaks comparisons with older bench exports, so add a new id instead.
- Frost / burn tint (0.97.28): status tints go through `drawStatusTint` (mode `CONFIG.perf.tintMode`: exact / cached / half / cachedHalf,
  the Lab can override it per run); hit flash and corpses call `drawTinted` (always exact). 0.97.25's outline fill was rejected by Maciej
  (pixel steps on edges): a cheaper tint must keep the exact body shape.
- Burn stacks (0.94): call `applyBurn(e, dps, src, dur)` with a `src` key of its own for every new fire source (sources with
  the same key refresh each other instead of stacking); read `e.burn.dps` / `e.burn.n`, never write `e.burn` by hand.
- Boon slots (0.97.08): a boon's `slot` decides exclusivity. Attack / Special / Dash (`CONFIG.boons.slots`) hold one boon each, so a
  new boon there replaces the owned one (`markReplace`) and gets as many of its own augments as the old one had (0.97.16, `card.carry`); keep one boon per family per slot.
  A slot boon needs at least 2 augments, or a swap can't carry them. 0.97.22 (Maciej): the upgrade roll and fills lift Common to Rare only (`upgradeMax`); 0.97.24: a Rare comes back as Epic
  only through `epicUpgradeChance` (0.15, never a fill); REPLACES shows in every offer again (`replaceChance` 1), but a slot whose swaps were turned down `slotRejectLimit` times rests `slotCooldown` offers. Before changing offer rules, compare variants with `tools/offersim.js`. Passive numbers live in `CONFIG.boons.passive` (0.97.16). Passive and Combo are unlimited.
  0.97.72 (HD-026): boon doors split (`CONFIG.boons.doors`): an upgrade door is `reward: 'upgrade'` and opens `openBoonPick(onDone, 'upgrade')` (`rollUpgradeOffer`);
  other offers read `doors.newUpgradeChance` / `newAugChance` instead of `upgradeChance` / `epicUpgradeChance` / `augmentChance` while `doors.on`, so a test of the old rules sets it false.
  A new door reward kind needs `REWARD_RGB`, a `drawRewardIcon` case, `doorLabel`, `DOOR_TIP` and an `applyReward` case.
  A new special effect hooks `boonOnSpecial` / `boonOnKill` (09b, `e.lastKind` = what killed it), a dash one `dashEffects`.
- Card texts (0.97.14, Maciej): the action is the subject ("Attacks slow…", "Special deals…", "Dash drains…"); never "hit(s)";
  damage to the player is "take damage"; "crit" / "crit chance", "untouchable", "Burn: X per second", "set off chain lightning".
  0.97.63 (decision 013): what players read is `CARD_TEXT` (17l): a headline + 1-3 rows; labels "Duration", "Radius", "Damage bonus" (a %) / "Damage" (flat);
  [word|kw] keywords (`CARD_KW` colours, `CARD_GLOSS` rules); values per rarity as [C, R, E]. A boon's `desc()` stays the game's own sentence: the regression check
  "card texts" compares the numbers of both at every rarity and checks the card fits, so a changed number must change both. Scaled values that were fractions
  read `CONFIG.boons.tiers` through `tier(key, m)`.
- Augments (0.94, `09d_augments.js`): a new one needs an `AUGMENTS` entry (boon, name, flavor, desc, apply), its numbers in
  `CONFIG.boons.aug`, a stat default in `baseStats()` and a line in the augment regression test.
- Court columns are drawn upright with the bodies (`drawEntities`) and turn see-through via
  `columnAlpha`; a new thing the player must see behind a column (a telegraph centre, a pickup) should be added there.
- Court foes with a guard use `courtGuardBlocks` (parry -> riposte, heavy hits break it). The guard is a readable stance (gold
  arc on the floor + light on the blade) with a short raise where hits still land; keep that tell if the final boss reuses it.
- Damage from the world to foes (sunshafts) goes through `envDamage`, never `hitEnemy` (no boons, crits or on-hit effects).
- Boss parts (0.97.04, the Thornmother's roots / pods / petals): enemies with `def.part` (`killEnemy` breaks them without kills,
  Embers, heal or on-kill effects; never shoved) and `def.ghost` (no body block). Pin them in their `update` (gusts add velocity
  directly). Set `withered` before `killEnemy` to remove one without its `onDeath`. Their floor marks are drawn from the boss's
  `drawTelegraphs`; `def.subBar(e, y)` draws extra HUD under the boss bar.
- The Pact (0.97.23, `07d_pact.js`): read ranks in a run with `pr(id)` (from `G.pact`, all 0 while locked), never from `Pact.data`.
  Rank 0 must be the plain game to the bit: no changed number, no extra `G.rng` draw (the regression suite replays seeds
  against the archive named by `PACT0_BASE`, now 0.97.72 (decisions 007, 010, 011, 013, 015; with `CONFIG.boons.doors.on` false it still replays 0.97.63); a build that changes the plain game on purpose moves it to its own version). Ranks and records live in their own key `hollowdeep.pact.v1`
  (an older build rewrites the save with only the fields it knows); 'Erase all progress' clears it, a `saveVersion` reset must not.
  A new Pact modifier needs a `PACT` entry (max, cost, desc fitting one row of the Pact screen), its numbers in `CONFIG.pact`,
  a Codex row (automatic) and a line in the "pact" regression check. A new affix: `AFFIXES` + `CONFIG.pact.affix` + a glyph in `drawAffixGlyph`.
  Healing that only fills new max HP passes `gain = true` to `healPlayer` (Drought skips it).
- Boss hooks (0.97.02): `def.hitMult(e, o, kind)` scales one hit (the Kiln's valves: hit direction `o.kx/ky` along its facing),
  `def.onDamage` runs after it. Boss attacks list their `phases` in CONFIG. No HP floor on phase thresholds (tried in 0.97.02, Maciej: overflow
  past a threshold was only a few % and never mattered).
- Run snapshot (0.97.46, `07f_suspend.js`, decision 006): `enterRoom` saves the run (`Suspend.save`) before the room draws anything; Continue rebuilds
  the room with `enterRoom(door, true)`. Run state in G that outlasts a room goes in `SUSPEND_KEYS` (player: plain fields + `PLAYER_OBJ_KEYS`); the "resume"
  regression check compares every JSON-able G field after a rebuild, so a new field shows up there (add it to the keys, or to the test's skip list if it is
  UI / feel / end-of-run). Anything that writes the save mid-room (like `bankAtShrine`) must patch the snapshot, or a resume hands it back. A different `VERSION` is never loaded.
- Night 2026-10-15 systems (decisions in `docs/decisions/`): Shards / the Forge (`13b_forge.js`, `17f_ui_forge.js`): income fixed, stock from its own seed, never `G.rng`; the bot never opens it.
  Weapon variants (`10b_variants.js`): `G.variant` null = base and every hook returns early (keeps the Pact 0 replay); a ground mark that must not be parried calls `hurtGround()`.
  Wrathful Lords III echoes (`11g_echo.js`): run only at rank 3; an echo replaces one attack pick of an idle boss. Hub upgrades can carry a Pact gate (`CONFIG.meta.pactGate`).
  The Weekly Descent (`07e_week.js`, 0.97.36): rooms / doors / waves / offers use their own streams only while `G.week` is set (`weekRoom`, `withWs`, `withOffer`);
  bump `CONFIG.week.ruleset` with any balance change, or friends on different builds share a week code but not the same run. `Bot.shop` (0.97.38) stays off outside balance probes.
- Night 2026-10-16 (decisions 007–010): Blade swing armour (`CONFIG.blade.swingArmor`, applied in `hurtPlayer` while `p.atk`; the 0.97.48 leech was removed in 0.97.52). Blade · Bastion (0.97.53, replaced Riposte;
  `variantGuard` in `hurtPlayer`, `hurtByShot` set by `updateProjectiles`; withdrawn in 0.97.54 via `CONFIG.variants.hidden`, which `variantOf` skips, so a hidden variant does not exist for the hub / goals / Lab while its code and tests stay): a new attack that hurts through `hurtGround` (cannot be guarded) also needs a line in `NO_PARRY_STATES` (10b), or Bastion players get no tell. Feats (07d): recorded only from normal runs
  (`featsOn`: not Lab / Weekly / god / bot); a new boss index needs a column in `FEAT_COLS` (17h) and `CONFIG.feats.clean` stays per weapon.
- Classes and variant slots (0.97.64, decision 014): class ids `melee / ranged / magic` live in `CONFIG.classes` over the weapon ids (code and logs keep
  `blade / bow / staff`). A new variant is a `VARIANTS` entry with `slot` 2 or 3 and a `def` key (`VAR_DEF` line in 17b), its name in `CONFIG.variants.names`;
  unlocks come from `CONFIG.variants.unlock[slot]` (class win at Pact >= pact, then Embers) unless the id is in `free`. `?unlock=all` (`TRIAL_ON`) opens every
  variant for a test without buying anything and tags the log (`trial: 1`). Per-variant progress (`Save.data.vprog`) is the hook for the talent tree (HD-045).
- The class look (0.97.81, `16u_art_look.js`, decision 019): `drawPlayer` and the hub card both call `drawLookPlayer`; a new variant gets a `LOOKS` entry
  (class palette + element hooks), a new Duelist variant inherits the belt / pauldron / arms. Drawing only: never on G (the resume check), no `G.rng`.
  The arms and weapons come from the rig (16v, 0.97.82; the Occultist's `rigOccult` 0.97.83): a pose clock lives in a WeakMap keyed by the player and eases on `G.clock`, never on `AT`
  (the 0.96 staff pose eased on AT and wrote on the player: #174); a new weapon marks its muzzle with `markPlayerMuzzle`.
  0.97.89 (HD-086): a new dangling part (cap tip, chain, charm) reads `E.drag` (signed along the facing, sprung: `lookDrag`), never `E.trail` (speed only:
  it streams into the motion when the figure backpedals, #181); a chain uses `lookChain` with a fixed link count. The hub card's sign is `drawClassRune` (a new class gets a `CLASS_GLYPH`).
- Shade's decoy (0.97.65, 10b): while a foe acts on the decoy, `G.player` is a Proxy whose x / y / px / py are the decoy's (vx / vy 0) for that foe's
  `enemyThink`; a new foe that reads `G.player` works with it unchanged. Damage from inside a foe's update must go through `hurtPlayer` (or `hurtGround` for blasts,
  which the decoy rule treats as round): `decoyHurt` decides whether it also reaches the real player. Bosses act on it only in `*_w` / `*_c` states.
  0.97.76 (decision 020): the ambush opens a crit window (`p.critT`, `vanish.window`; `atk.window` swings are Attack crits, the larger of crit and backstab);
  while playing Shade, crit procs go through `rogueProcOk` (Spark Gap once per swing, leech once per 0.5 s; its clock is a WeakMap on the player).
- Talents (0.97.74, `10c_talents.js`, decision 017): a talent number lives in `CONFIG.talents.n`; a talent that changes a config table changes the per-run copy
  in `TAL_MODS` (read through `talCfg` / `bowCfg` / `staffCfg` / `RG` / `MC` / `SC` / `RC` / `VO` / `GLC`), never CONFIG; every other hook starts with `tal(id)` or `if (G.tal)`,
  so `G.tal` null is the plain variant (Pact 0 replay). A new reader of a talent-changed number (art, HUD, bot too) uses the accessor. Armour goes through `armorNow(p, hit)`.
  A new talent: `TALENT_TREES` + `TALENT_TEXT` (the card must fit: regression "talents 0.97.74") + `CONFIG.talents.n` + a `TALENT_ICON` entry (17n, 0.97.86) + a line in the "tiers 2-3" check.
- Talent tells (0.97.87, `16w_art_tells.js`, HD-076): a new tell reads the talent's live state and the same rule as its gameplay (Rain Cloak from the cast, Epicentre on the live body); it goes in `drawTalentGround` or `drawTalentOver`, and in `TELL_RIM_OFF` if it replaces the generic armour rim. Drawing only: a clock is a WeakMap keyed by the player.
- Draw order (0.97.88, decision 026): in `drawWorld` the player's floor marks (talent tells, runes, variant fx, `drawMaulArea`) come BEFORE every foe floor
  telegraph, so a threat's edge and timing fill stay on top; a new player floor mark goes in that first block, a new foe floor telegraph after it.
  The player's big bursts (`bigBurst`, 16h: rings >= `CONFIG.feel.bigBurst.ringWidth` px or radius >= `ringR`, pillars, heavy smears, the frost nova) draw at
  `bigBurst.alpha`; a new big particle type multiplies its alphas by `f` in `drawParticles`. A foe's own particles keep full light: `addP` tags them while
  `FX_FOE` is set (15_update, around the foes' passes); `killEnemy` clears it.
- Allies (0.97.67, Binder's demon, 10b): `G.allies` holds player-side bodies (updated in 15_update, drawn in `drawEntities`); their damage goes through `allyHit`
  (no boons, crits or on-hit effects) and a kill they make has `lastKind 'ally'`, which `killEnemy` uses to skip heals and on-kill effects. An ally never draws from `G.rng`.
  0.97.77 (decision 020): with `summoner.demon.special` its blows go through `demonStrike` = `hitEnemy` kind `special` + `o.ally` (+ `o.noRoll`: crits from a per-demon meter,
  still no `G.rng`); the log keeps them as `ally`; `e.byAlly` kills run on-kill effects for at most `demon.healCap` per summon (`allyKillOk`). A guard that parries an `o.ally` hit
  must not riposte. Foes go for it through `demonSwap` (called from `decoySwap`, the same Proxy trick with `DEMON_PROXY_H`; `G.decoyPass.demon` set) and `demonHurt` drains its life.
