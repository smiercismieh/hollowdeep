# Rules: tools, logs, the Lab

The tools, the playtest logs, the calibration log, the Lab and frame times. Read this before you change that area.
Moved out of `CLAUDE.md` on 2026-11-11 (Maciej; the text is unchanged). A new rule of this area goes here.

## Tools

```
tools/build.py  builds dist/hollowdeep.html (+ --check); --release also writes dist/versions/hollowdeep-v<VERSION>.html
tools/lint.py   run by build.py --check (0.97.90, HD-090): L1 code after a // comment on a line with code, L2 direct cuts of the hostile arrays
                outside clearRoomEntities / flushClears / the 12_projectiles compaction. A documented data shape that looks like code goes in its L1_ALLOWED list
tools/logsum.py summary of exported playtest logs (python tools/logsum.py export.json)
tools/logsum.py also reads Lab exports (hollowdeep-lab-*.json): bench sessions as a table
tools/logsum.py RIPOSTES block (0.97.91, HD-089): the calibration log's `rp` rows per foe; press time of the parried blow vs the guard start
tools/runlist.py the short fixed run list (docs/RUN_LIST.md, HD-091): what an export covers, item by item (python tools/runlist.py export.json)
tools/meleesum.py melee analysis of the exported logs per weapon (room / boss damage, damage classes a guard can or cannot meet; decision 011)
tools/offersim.js offer simulation with the real offer code + a pick model fitted to the logs (node tools/offersim.js 900 '[{"name":"now"}]');
                a variant's "sim" block adds a harness-only Passive / combo capacity rule; a second variant prints a paired table (R-001-D2)
tools/botbatch.js bot batch runs (0.97.56, D3): persona x weapon x Pact ranks x seeds, or one biome from a logged run (--stage-from maciej); fresh page per run, --check, --out (meleesum.py --bot)
tools/botwatch.js      a copy of the built game that plays itself in real time (Claude outputs/hollowdeep-bot.html), with a panel: weapon, skill, speed, jump to a totem / hunt / risk door / current / brambles / boss; save in memory only
tests/regression.js   headless regression suite (--balance adds bot balance table; since 0.97.92 every balance run in a fresh page, n = 3 seeds per cell = a smoke test)
```

## Rules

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
- Calibration log (0.97.56, `07g_calib.js`, decision 012): log only, its state lives in WeakMaps (never on G or foes: the resume check and the Pact 0 replay). A new foe attack with a wind-up gets a `CALIB_REACH` line (else it counts as aimed, always in range); a new bot dodge rule ends with `see(o)` (D3 personas).
