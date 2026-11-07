# HD-077: visual audit of combat effects (night 2026-11-07)

Decision: `docs/decisions/026-visual-audit.md`. Nothing here changes `src/`: every script loads the built `dist/hollowdeep.html` and hooks drawing functions in the page.

- `audit/`: the measuring harness. `aud.page.js` (page helpers: scenes, layer on / off by draw function, brightness / contrast / threat-hue metrics,
  crowd occlusion in CIE76 ΔE), `drv.js` (Playwright driver: `node prototypes/hd077/audit/drv.js <scenes.js> <outdir>`, writes PNG crops + results.json;
  `ONLY=<regex>` limits the scenes), scene lists `gen.js` (solo effects × 4 biomes, 188 scenes, ~70 min on 2 cores), `gen2.js` (crowd occlusion, 76),
  `gen3.js` (foe reference; bosses do not act in a hand-built room), `gen4.js` (hit / crit / kill at the foe), `gen5.js` (single covering cases);
  `tables.py` prints the tables from the result folders, `sheet.py` makes contact sheets.
- `mock1/`: mockup 1 (stage 1, stills): `mockgen.js` (topics × scenes × options), `mock.page.js` (option hooks: draw order, blends, Rain Cloak looks, Bond colour,
  neutral kill burst), `drvmock.js` (renders 1:1 crops and 3× crops redrawn at 3× in logical units), `buildmock.py` + `mock.template.html` (the page, WebP q92),
  `testmock.js` (mouse-click test in a 1500×1100 window). Build: `node prototypes/hd077/mock1/drvmock.js <frames>` then
  `python3 prototypes/hd077/mock1/buildmock.py <frames> <out.html>`. The html (~4.7 MB) is not committed.
- `frames/`: 25 evidence frames cited by decision 026 (WebP, 1:1 at 2560×1440).
Paths to Playwright and `dist/` are the cloud clone's (`/home/claude/hollowdeep`); adjust for a local run.
