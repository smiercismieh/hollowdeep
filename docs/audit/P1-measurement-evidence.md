# Audit P1: what the measurements prove, and what the numbers rest on

Part of the audit HD-088 (`PLAN.md`). Session 2, 2026-11-11, game 0.97.89 (no game change). P1 is split: **P1a = topic 9 (the measuring tools), done here;
P1b = topic 8 (evidence grade of the CONFIG numbers and the risk map), not started** except for two inventories (section 3.8).
Evidence tags: `code` (file:line), `computed` (script in `tools/audit/`), `log` (human exports, n given), `bot`, `doc` (a project file says so; not rechecked).

## 1. Question

(9) For each measuring tool: what does it measure, how is it biased, and what can a result from it prove or not prove?
(8, in P1b) Which tuned numbers stand on human runs, on the bot, on a calculation, or on a guess?

## 2. Method

- Read the tools and the bot (`tools/*.js`, `tools/*.py`, `src/14_bot.js`, the `--balance` block of `tests/regression.js`), the limits the project already
  wrote down (STATUS "Known limitations", KNOWN_ISSUES tool rows, decisions 012 / 012b / 023 / 024).
- Measured, all on `dist/hollowdeep.html` 0.97.89 in headless Chromium:
  - `tools/audit/p1_leak.js` -> `data/p1-leak.json`: the 18 runs of the `--balance` table in a fresh page each, twice; in one shared page (table order and
    reverse order); in one shared page with the bot's page-global state reset before each run.
  - `tools/botbatch.js` (unchanged) + `tools/audit/p1_noise.py`: 2520 full runs at Pact 0.
    Batch 1 (`data/p1-noise.md`): expert and miss-0.05 ("m05") persona x Blade / Bow / Staff x seeds 301-360 x three configs: base, player speed 260 -> 261
    (a placebo: +0.4%), max HP 100 -> 110 (a real buff). Batch 2 (`data/p1-noise-placebo.md`, seeds 361-420) and batch 3 (`data/p1-noise-placebo3.md`,
    seeds 421-540): expert x Bow / Staff x base, speed 259, speed 261, accel 24 -> 24.1.
  - `tools/audit/p1_human_runs.py` -> `data/p1-human-runs.md`: every human run in `playtests/` by player, version band, weapon / variant, Pact, result.
  - `tools/audit/p1_config_inventory.py` -> `data/p1-config-inventory.md` / `.csv`: CONFIG by group, numbers per group, provenance words in comments.
- Not measured: anything on Maciej's machine; the Lab bench; `offersim.js` and `combosim.js` were read, not rerun; the bot-against-human comparison is quoted
  from decision 012 (its exports were never committed, see 3.7), not recomputed.
- The raw batch exports (1-3 MB) are not in the repo; `data/p1-noise-*.json` hold one line of metrics per run and reproduce every table.
  Fresh-page runs are deterministic, so the batches can be rerun exactly (commands in each `.md` header; about 10 minutes together).

## 3. Findings

### 3.1 A bot run is exactly repeatable in a fresh page, and not at all inside a shared page (`computed`)

| Condition (18 runs: 3 weapons x dodge / no-dodge x seeds 201-203) | identical to the fresh-page result |
|---|---|
| fresh page, repeated | 18 / 18 |
| one shared page, the order of the `--balance` table | 1 / 18 (the first run) |
| one shared page, reverse order | 1 / 18 (the first run played) |
| shared page, `Bot.rng` / `Bot.strafe` / `Bot.strafeT` reset before each run | 9 / 18 |
| shared page, also `Bot.src` and `Bot.nav` reset | 9 / 18 |

- In the shared page the end result itself changes, not only the time: of the 9 dodging runs, 5 end differently (for example Blade seed 202: win when fresh,
  death at the King in the table order; Staff seed 202: death at the Thornmother when fresh, win in the table order). The same job three times in a row in one
  page: 974 s, 1006 s, 945 s.
- One cause is found: the bot's strafe generator `rng: new RNG(99)` is created once per page (`src/14_bot.js:8`) and a new run does not reseed it; only the
  Lab bench does (`src/18b_lab.js:34`). Resetting it from outside restores half of the runs. **A second leak is not identified** (not the bot's input record
  or its navigation cache; candidates are module-level tables outside `G`; left for P7).
- What is affected: `tests/regression.js --balance` (18 runs in the page that has already run the whole suite: `tests/regression.js:2916-2926`), and any
  regression check that plays bot runs in that shared page (KNOWN_ISSUES #132 saw one). What is not: `tools/botbatch.js` and `tools/combosim.js` open a new
  browser context per run (`botbatch.js:117`, `combosim.js:62`); `botbatch.js --check` says SAME. `tools/offersim.js` uses one page for all runs
  (`offersim.js:55`); it plays no bot, and whether its offers depend on earlier runs was not tested.
- STATUS describes this as "the same seed gives a different result depending on earlier runs ... noise of +-20-30%". The measurement says more: a `--balance`
  row is a fresh random draw that happens to be labelled with a seed. Two `--balance` tables cannot be compared row by row at all.

### 3.2 How much runs differ from seed to seed (`computed`, `bot`; `data/p1-noise.md` tables 1-2)

Base game, Pact 0, hub = weapons only, 60 seeds per cell:

| persona | weapon | wins [95%] | run score, mean (SD) | damage taken per combat room (SD) | clear s per combat room (SD) |
|---|---|---|---|---|---|
| expert | Blade | 55 / 60 = 92% [82-96] | 5.43 (0.69) | 3.0 (1.6) | 20.0 (1.3) |
| expert | Bow | 13 / 60 = 22% [13-34] | 3.40 (1.17) | 4.1 (2.5) | 29.3 (5.0) |
| expert | Staff | 20 / 60 = 33% [23-46] | 3.80 (1.42) | 1.7 (1.2) | 21.7 (2.0) |
| m05 | Blade | 41 / 60 = 68% [56-79] | 4.48 (1.44) | 7.4 (2.0) | 19.2 (1.4) |
| m05 | Bow | 10 / 60 = 17% [9-28] | 2.70 (1.42) | 5.9 (3.4) | 27.4 (3.4) |
| m05 | Staff | 19 / 60 = 32% [21-44] | 3.71 (1.41) | 2.6 (1.5) | 21.7 (2.2) |

The smallest true difference that two batches of n runs per side will usually show (two-sided 5%, power 80%, normal approximation, unpaired):

| metric | n = 3 | n = 5 | n = 20 | n = 60 | n = 200 |
|---|---|---|---|---|---|
| clear time per room | 15-39% | 12-30% | 6-15% | 3-9% | 2-5% |
| run score | 29-120% | 23-93% | 11-47% | 7-27% | 4-15% |
| damage taken per room | 63-165% | 49-128% | 24-64% | 14-37% | 8-20% |
| win rate | 63-108 pp | 49-83 pp | 24-42 pp | 14-24 pp | 8-13 pp |

(Ranges over the six cells; the low end of score and win is the expert Blade, which sits at its ceiling.) The same base cell measured on three seed ranges:
expert Staff 20 / 60, 21 / 60, 62 / 120 wins (33%, 35%, 52%); expert Bow 22%, 27%, 32%.

### 3.3 Three seeds (`computed` from the win rates above; `data/p1-noise.md` table 3)

Three seeds is the size of `--balance` and of the night checks behind KNOWN_ISSUES #147, #150, #153, #154. For a cell with a win rate between 17% and 68%,
two 3-run batches **of the same game** differ by at least one win in 54-66% of cases and by two or more wins in 9-19%. Applied to those rows:

| Row | Reported | If nothing had changed, how likely? | Reading |
|---|---|---|---|
| #150 Maul | 2 of 3, base Blade 3 of 3 | 2 of 3 or worse at a 92% base rate: 23% | noise (the row says "a hint, not evidence"; it is not even a hint) |
| #153 Binder | 0 of 3, base Staff 2 of 3 | 0 of 3 at the Staff's 33-52%: 11-30% | noise |
| #154 Downpour | 1 of 3, base Bow 1 of 3 | - | says nothing either way |
| #147 Shade | 1 of 3, base Blade 3 of 3 | 1 of 3 or worse at 92%: about 2% | a real difference **for the bot**, which "spends the vanish on cooldown and never seeks backstabs" (the row's own words): it measures the bot's Shade, not Shade |

### 3.4 "Same seeds" pairs nothing once a change touches what happens (`computed`; table 4 of the three noise files)

| Change | r of the two runs on one seed (score) | seeds whose result flipped (win <-> not) |
|---|---|---|
| max HP +10% (alters no movement) | 0.68 to 0.87 | 3-15% |
| speed 261, 259 or accel 24.1 (alters every position by a hair) | -0.13 to 0.34, mostly about 0 | 17% (expert Blade, at its ceiling), otherwise 25-52% |

A seed fixes the rooms a run starts with; the first changed position changes a hit, the hit changes a drop or a kill order, and from there the two runs are
independent draws. Paired tables (`botbatch.js --analyze`, `talentsum.py`, `offersim.js` "paired vs the first variant") stay valid, but for any change
to movement, timing, damage or picks they are no tighter than unpaired ones. Pairing only helps for changes that leave the fight itself alone.

### 3.5 A placebo produced a "significant" effect at 60 seeds; it did not repeat (`computed`)

- Batch 1: speed 261 against base, expert Staff: wins +20 pp [+5, +35], run score +0.63 [+0.21, +1.06]; expert Bow +15 pp [0, +30]; m05 Staff +17 pp [0, +34].
- Batch 2 (new seeds, n = 60): speed 261 Staff +3 pp, Bow +2 pp; but speed 259 Bow +15 pp and accel 24.1 Staff +15 pp (intervals include 0).
- Pooled after batch 2 the ranged expert bot won 29% at base (70 / 240) and 40% on placebo rows (193 / 480), z = 2.9. The hypothesis "any tiny change of
  movement helps the ranged bot" was written into `STATE.md` **before** batch 3.
- Batch 3 (new seeds, n = 120 per cell): placebo against base Bow 0, +1, -2 pp; Staff -6, -6, -4 pp. The prediction failed. The earlier gap was chance.
- Table 4 of batch 1 holds 24 intervals for a placebo row set; at 95% about one is expected to exclude zero by chance. One did, and it looked like a finding.

### 3.6 A real +10% max HP is nearly invisible to the bot (`computed`; batch 1, tables 4-5)

Max HP 110 against 100, paired on 60 seeds per cell: run score +0.09 to +0.21, wins -2 to +10 pp. In 5 of 6 cells neither interval excludes zero. Random
paired subsets of 20 seeds find it in 2-6% of draws. Pooled over all six cells (360 pairs) the gain shows in the score (about +0.14, +-0.08) and is borderline in wins (+3 pp, +-3). So a survivability
change the size of one hub upgrade rank needs several hundred bot runs to register, and the bot's verdict "no measurable effect" at n <= 60 does not mean
"no effect".

### 3.7 The bot against the human logs (`doc`: decision 012, computed there; `log`; `computed` here where marked)

- Blade (012, Maciej's 6 winning runs on 0.97.54-55, bot in biome mode with his builds): the default bot is too clean (damage fits in 1 of 4 biomes). A bot that
  misses 5% of telegraphs matches his damage and hits per biome. That persona was found by a search over 11 personas, the band is 1 SD of 6 runs, the holdout
  is new seeds, not new human runs (012, "Where the fit is thin").
- Even the fitted persona differs where it matters: it clears rooms 14-25% faster, is hit by other things (Brute slams twice as often, Husk contact less), and
  wins 6 of 10 full runs where he won 6 of 6 (012).
- Ranged weapons (`computed` here, 0.97.89, expert, base rows of all three batches): Bow 68 / 240 wins (28%), Staff 103 / 240 (43%). Of the losses, 149 of 172
  (Bow) and 137 of 137 (Staff) end at the Thornmother. Human runs with a result (`log`, all players, all versions): Bow 10 wins of 10, Staff 8 of 8. Decision
  012 found the cause on 0.97.63 (the bot's dodge of her roots); it is unchanged. **The bot's ranged win rate measures a bot defect, on the current build too.**
- The bot's Bow attacks 86-90% of the time against Maciej's measured 39% (012, "What is uncertain"); the persona that matches his uptime does not fit his damage.
- The bot's build is not a player's build: it takes the first card that does not swap a slot boon (`src/14_bot.js`, `botBoonPick`; #18), takes a boon door
  before an upgrade door (#157), does not shop at the Forge by default (`Bot.shop` false, `src/14_bot.js:5`; #88), uses no Exile (#85), never parries (#100) and has no rules for Shade, Binder or Glyphs (024).
- None of the bot exports behind decisions 012 (7008 runs), 023 (972) and 024 (1836) is in the repo ("stayed in the session's scratchpad"). They can be rerun
  (archived build per version, `HD_DIST`, deterministic fresh pages), but nobody can re-read them.

### 3.8 The human data (`computed` from `playtests/`; `data/p1-human-runs.md`)

- 100 human runs on record: Maciej 72, Michał 23, two friends 5. Of Maciej's 72, 30 are short test starts; with a result: 31 wins, 7 deaths, 4 left.
- The newest logged human run is 0.97.74 (Michał, 2026-10-27); Maciej's newest is 0.97.73 (2026-10-26). **No human log exists for 0.97.75-0.97.89**, which
  includes the Shade rework (0.97.76) and the Binder changes (0.97.77-78).
- Since the classes and variants build (0.97.64) Maciej has 8 logged runs: 1 win (Downpour), 2 left, 5 short. Michał has 6 full runs on 0.97.74, one per
  weapon / variant. Runs with talents picked: 2.
- Pact: Maciej has no finished run above 2 points. Others: four runs at 4 points, one at 8.
- At Pact 0 Maciej has 20 wins and 1 death among runs with a result: his logs cannot show where the base game is too hard, only where he took damage.
- Calibration-log fields (0.97.56+, the bot-fit inputs): Maciej's runs with a win or a death are Blade 1, Bow 2, Glyphs 1, Downpour 1.

### 3.9 Tool by tool

| Tool | What it actually measures | Main biases | A result can show | A result cannot show |
|---|---|---|---|---|
| Run log + `logsum.py` | what happened in a human run: damage by source, picks, times, boss phases, frame times | n per condition 1-8; mostly one player who almost never dies at Pact 0; he exports what he chose to play; nothing after 0.97.74 | what hurt him and how a build came together in that run; that a mechanic went unnoticed | a rate, a ranking of weapons, or anything about builds he has not played |
| `meleesum.py` (+ `--fit`) | the same logs per weapon and damage class; bot and human through one function | as above; the fit band is 1 SD of 6 runs | where melee and ranged damage comes from in his runs; whether a bot persona is inside his spread | that a persona plays like him (same totals from different errors, 012) |
| `tests/regression.js` (about 107 `check(` calls) | that mechanisms work and that the plain game replays against the `PACT0_BASE` archive | checks share one page (3.1) | a broken mechanism; an accidental change of the plain game | balance; feel |
| `tests/regression.js --balance` | 18 mortal bot runs in the suite's used page | not repeatable (3.1); 3 seeds (3.3); ranged defect (3.7) | a crash, a soft-lock, a boss nobody can pass | any before / after comparison; any ranking |
| `botbatch.js`, full runs | the bot's whole runs, any n, deterministic | the bot is not a player (3.7): random builds, faster clears, other deaths, ranged defect | a difference **for the bot** at the n it needs (3.2): clear time is the sharp metric | difficulty for a person; the worth of a choice; a survivability change under about 10% HP below a few hundred runs (3.6); ranged win rates |
| `botbatch.js --stage-from` (biome mode) | the bot in one biome with a logged human build | rooms differ from the logged run; the Lab path skips picks the build no longer has | bot against human per biome on the same build | room-by-room comparisons |
| `botbatch.js --analyze` (Pact weights, 012) | the bot's loss of run score per Pact point | the weights sit where the bot dies, not where a person does; the human win side is all wins | an order of magnitude and a sign per modifier for the bot | a price list for people; anything per weapon while the ranged defect stands |
| `talentsum.py` (024) | talent against none on the bot, 8 seeds x 3 biomes a side | 54 talents x several metrics = many comparisons (3.5); defence ratios x0.4-x2; no bot rules for three variants | a large offence effect (clear / boss time), if it repeats on a second persona or new seeds | "zero net power"; any defence verdict; anything for Shade, Binder, Glyphs |
| `combosim.js` (023) | damage per second of fixed builds in three fixed scenes, bot in god mode | 3 seeds (noise +-3-12%, 023); taking no damage keeps Rhythm on; perfect aim; the bot does not dash through foes | which boon sets multiply rather than add, on bosses, to about +-10% | defence; what a person's build deals; dash boons |
| `offersim.js` | what offers the real offer code deals, with a pick model | the model is fitted in-sample to 76 offers of one player on 0.97.20; no synergy, rerolls, skips; "mass" ignores augments | the direction of a rule change (more / fewer augments, combos, Epics) | exact counts; power |
| Lab bench | frame times of fixed scenes on the machine that runs it | scenes drift when gameplay changes (#82); bot in god mode | a performance change on that machine between two builds with unchanged scenes | anything about play; another machine |
| Calibration log (`07g_calib.js`) | per room: telegraphs in reach, dodged, tell-to-hit time, uptime; same code for bot and human | human side: 5 runs with a result | whether the bot dodges like he does, once there are runs | - |

## 4. Interpretation

1. **The project's instruments are honest about direction and too coarse for the decisions asked of them.** (high) The bot is deterministic and fast (a full run
   takes about one second per core here: 1080 runs in 274 s on 4 jobs), so n is cheap; yet most bot numbers that entered the docs came from 3-8 seeds. At that size only
   clear time resolves anything (3.2).
2. **Any bot comparison on 3 seeds is unreadable unless the base rate is at a ceiling.** (high) This covers every `--balance` reading and the variant rows
   #150, #153, #154. #147 is a real bot difference that says nothing about Shade (3.3).
3. **Win rate is the wrong metric for the bot.** (high for ranged, mid for the Blade) Ranged win rates are a root-dodge defect (3.7); the expert Blade sits at
   92%, where a buff cannot show. Clear time and boss time are sharp and at least mean the same thing for bot and human; damage taken is noisy and
   persona-dependent.
4. **A single significant cell is not a finding.** (high) A +0.4% speed placebo gave +20 pp at 60 seeds and vanished on new seeds (3.5). Decision 024 has the
   same shape (many talents, few seeds), and 024's own second persona already overturned one of its verdicts (Quick Hands). Its DOMINANT / WEAK labels should
   be read as "candidates to rerun", including Lance.
5. **The bot cannot see small survivability changes.** (mid: one buff, one size) +10% max HP needed 360 pairs to show (3.6). Hub upgrades, talents with a
   defensive side and Pact ranks of that size are below the resolution of every batch run so far except the 012 grid (48-72 seeds per cell).
6. **The human side cannot calibrate the bot, and has gone quiet.** (high as a fact) No logged human run on the last 15 builds; nothing above Pact 2 from
   Maciej; one death at Pact 0. Every statement about variants, talents, boon doors and the reworked Shade and Binder rests on the bot, on impressions, or on
   Michał's six runs. That is a limit of the evidence, not a criticism: decision 018 records that he cannot play many runs.
7. **What the tools are good for.** (high) Finding breaks (regression), reading one run in depth (`logsum.py`), comparing clear and boss time between two
   configs with 20 or more seeds, ranking multiplicative boon sets on bosses (`combosim.js`), and the direction of offer-rule changes (`offersim.js`).
8. **STATUS understates the `--balance` problem and names no cause.** (high) It is not +-20-30% noise around a seed's result; the seed label is void there.

Not concluded: whether the m05 persona still fits Maciej on 0.97.89 (no new human runs to test it; the bot's code and many numbers changed since 0.97.55).

## 5. Proposals (not applied; cost in sessions S / M / L, risk)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | Tool-only fix: reseed the bot's own generator at run start, find the second leak, and run `--balance` in a fresh page per run. It touches `src/14_bot.js` (bot tooling inside the game file), so it is a build, with the Pact 0 replay as the guard | S | low; the replay check proves the plain game did not move. Until then: do not read `--balance` rows |
| B | A written minimum for bot claims in docs and KNOWN_ISSUES: n per side, the metric, an interval; nothing under 20 seeds is recorded as a balance row; a flagged cell is rerun on new seeds before it is named (rule text for `docs/rules/tools-and-logs.md`) | S | low; a few more minutes per check |
| C | Report clear time and boss time first, score second, win rate only for the Blade and never for ranged weapons until the root dodge (HD-050) is fixed | S | low |
| D | Fix the bot's Thornmother root dodge (HD-050), so ranged runs measure something | M | mid: bot rule changes shift every later bot number (keep the old rule selectable for old comparisons) |
| E | Commit reduced exports (one line per run, as `data/p1-noise-*.json`) with every analysis that feeds a decision; `p1_noise.py --reduce` does it | S | low; about 0.2 MB per 1000 runs |
| F | A small, fixed human protocol instead of open play when a question needs it: for example 3 runs of one named config, exported the same day; decision 012 already lists the 15 runs that would calibrate the bot's loss side | cost is Maciej's time, not sessions | his time is the scarce resource (018) |
| G | Rerun decision 024's flagged talents (Lance, Deep Wind and the weak list) on 40+ new seeds before HD-066-069 act on them | S (minutes of machine time, one short session to read) | low |
| H | Correct the STATUS "Known limitations" line and KNOWN_ISSUES #150 / #153 / #154 wording to what 3.1-3.3 show | S | none |

## 6. FOR MACIEJ TO DECIDE

1. **`--balance` (proposal A):** fix it as a small tools build, or drop the table from the suite and use `botbatch.js` only? Either way it should not be read today.
2. **A minimum for bot claims (B, C):** accept "at least 20 seeds a side, clear / boss time first, a rerun on new seeds before a result gets a name" as a rule
   in `docs/rules/tools-and-logs.md`?
3. **Ranged bot (D):** is fixing the Thornmother root dodge (HD-050) worth a session now, given that every ranged bot number waits on it?
4. **Human runs (F):** would you play a short fixed protocol when a decision needs it (the list in decision 012: Blade P0 x3, Drought III x3, Hard Hits III x3,
   Bow x3, Staff x3), or should the audit plan around having no new human data?
5. **Old bot rows (H):** may the three variant rows #150, #153, #154 be reworded as "not measured" rather than "a hint"?
6. **Talent verdicts (G):** rerun 024's flagged talents on more seeds before anyone acts on "Lance dominant"?

## 7. Handoff

- **P1b (next session, topic 8):** grade CONFIG by system from the sources (CHANGELOG, decisions, PLAYTESTS, KNOWN_ISSUES "guessed" rows); start from
  `data/p1-config-inventory.csv` (134 groups, 1805 numbers; 90% of lines have no provenance word in their comment, so comments will not carry it) and
  `data/p1-human-runs.md` (which builds any human played). A number "tuned with the bot" on fewer than 20 seeds is `guessed` by this part's findings; a number
  checked on Maciej's runs counts for the build band those runs were on, not for today's build. Then the risk map, the challenge and the spot-check of P1b's table.
- **P2 (threat fairness):** the bot surviving an attack is no evidence (plan); add: the bot dying to one is not evidence of unfairness either (the Thornmother's
  roots kill the ranged bot and no logged human).
- **P3 (variants, boons):** `combosim.js` is usable for offence synergy on bosses at +-10%; nothing bot-based is usable for Shade, Binder, Glyphs; decision 024's
  labels are candidates, not verdicts; no human log exists for the reworked Shade and Binder.
- **P4 (economy, runs):** Ember income from logs is Maciej at Pact 0-2 and Michał at 0-8; bot income depends on its door choices (#157) and its deaths at the
  Thornmother (ranged), so use bot income only from Blade runs or per room, not per run.
- **P7 (code, process):** the shared-page leak (3.1) is a concrete item: one cause in `src/14_bot.js:8`, one unknown, probably module-level state outside `G`;
  the regression suite's bot-playing checks share that page. Bot analyses were never archived (3.7): a process gap.
- **P8:** questions 1-6 above go into decision 027. The cross-cutting line so far: the balance phase (HD-016) has instruments that can rank large effects and
  catch breaks, and almost no human data on the current builds.
