# Audit P1: what the measurements prove, and what the numbers rest on

Part of the audit HD-088 (`PLAN.md`). Session 2, 2026-11-11, game 0.97.89 (no game change). P1 is split: **P1a = topic 9 (the measuring tools), done here;
P1b = topic 8 (evidence grade of the CONFIG numbers and the risk map), done in the unattended session of 2026-11-11 (night branch): sections 3.11-3.12 and the P1b
lines of sections 2, 4-7.**
Evidence tags: `code` (file:line), `computed` (script in `tools/audit/`), `log` (human exports, n given), `bot`, `doc` (a project file says so; not rechecked).

## 1. Question

(9) For each measuring tool: what does it measure, how is it biased, and what can a result from it prove or not prove?
(8, in P1b) Which tuned numbers stand on human runs, on the bot, on a calculation, or on a guess?

## 2. Method

- Read the tools and the bot (`tools/*.js`, `tools/*.py`, `src/14_bot.js`, the `--balance` block of `tests/regression.js`) and the limits the project already
  wrote down (STATUS "Known limitations", KNOWN_ISSUES tool rows, decisions 012 / 012b / 023 / 024).
- Measured, all on `dist/hollowdeep.html` 0.97.89 in headless Chromium:
  - `tools/audit/p1_leak.js` -> `data/p1-leak.json`: the 18 runs of the `--balance` table in a fresh page each, twice; in one shared page (table order and
    reverse order); in one shared page with the bot's page-global state reset before each run.
  - `tools/botbatch.js` (unchanged) + `tools/audit/p1_noise.py`: 3240 full runs at Pact 0, hub = weapons only.
    Batch 1 (`data/p1-noise.md`): expert and miss-0.05 ("m05") persona x Blade / Bow / Staff x seeds 301-360 x base, player speed 260 -> 261 (a placebo, +0.4%),
    max HP 100 -> 110. Batch 2 (`p1-noise-placebo.md`, seeds 361-420) and batch 3 (`p1-noise-placebo3.md`, seeds 421-540): expert x Bow / Staff x base,
    speed 259, speed 261, accel 24 -> 24.1. Batch 4 (`p1-noise-crit.md`, seeds 301-360, after the challenge): both personas x three weapons x base, crit chance
    5% -> 15% (about +9.5% damage: a positive control).
  - `tools/audit/p1_pooled.py` -> `data/p1-pooled.md`: every pooled figure quoted below.
  - `tools/audit/p1_human_runs.py` -> `data/p1-human-runs.md`: every human run in `playtests/` by player, version band, weapon / variant, Pact, result.
- Review (plan, "Council"): no panel. One source spot-check (`model: "sonnet"`, `data/council-P1-spotcheck.md`: 8 problems, 2 of them real errors) and one
  challenge by the methodologist persona on the session's model (`data/council-P1-r1-methodologist.md`: 4 errors, 9 overreaches, 5 gaps). All accepted points
  are worked into this text; the positive control and `p1_pooled.py` exist because of the challenge. Both reviewers are models reading the same files as the
  author: a check of arithmetic and logic, not independent evidence. The text after the rewrite was not spot-checked a second time.
- Not measured: anything on Maciej's machine; the Lab bench; `offersim.js` and `combosim.js` were read, not rerun; the bot-against-human comparison is quoted
  from decision 012, not recomputed. The noise is measured for full runs at Pact 0 only: biome mode with a fixed build and heavier Pact ranks (the designs of
  012 and 024) may be less or more noisy.
- The raw batch exports (1-3 MB) are not in the repo; `data/p1-noise-*.json` hold one line of metrics per run and reproduce every table. Fresh-page runs are
  deterministic, so the batches can be rerun exactly (commands in each `.md` header; about 13 minutes together).

- **P1b (night 2026-11-11):** `tools/audit/p1_evidence_trace.py` lists, per system, the CHANGELOG entries, decisions and KNOWN_ISSUES rows that mention it,
  with provenance words marked (a reading aid); the grades in `data/p1-config-evidence.md` were set by reading those hits. `tools/audit/p1_exposure.py` ->
  `data/p1-exposure.md`: human play per version band (boss fights, combat rooms per biome). The 134 CONFIG groups of `p1-config-inventory.csv` are mapped to
  39 systems (table rows). Review: one source spot-check of the evidence table (`data/council-P1b-spotcheck.md`); no persona (the risk map is arithmetic on
  the table plus a stated importance rule, nothing a persona's feel adds). Not done: a grade per single number; reading every decision in full (only the
  lines the trace found); code comments beyond the inventory's first pass.

## 3. Findings

### 3.1 A bot run is exactly repeatable in a fresh page, and not at all inside a shared page (`computed`)

| Condition (18 runs: 3 weapons x dodge / no-dodge x seeds 201-203) | identical to the fresh-page result |
|---|---|
| fresh page, repeated | 18 / 18 |
| one shared page, the order of the `--balance` table | 1 / 18 (the first run) |
| one shared page, reverse order | 1 / 18 (the first run played) |
| shared page, `Bot.rng` / `Bot.strafe` / `Bot.strafeT` reset before each run | 9 / 18 |
| shared page, also `Bot.src` and `Bot.nav` reset | 9 / 18 |

- In the shared page the end result itself changes, not only the time: of the 9 dodging runs, 5 end differently in the table order: four flip between a win
  and a death (for example Blade seed 202: win when fresh, death at the King; Staff seed 202: death at the Thornmother when fresh, win) and one death becomes a
  run that did not finish within the time limit. The same job three times in a row in one page: 974 s, 1006 s, 945 s. (`p1-leak.json` prints the place as
  `--balance` does, with the biome counted from 0: "2:boss" is the Thornmother, "3:boss" the King. `botbatch.js` and the noise files count from 1.)
- One cause is found: the bot's strafe generator `rng: new RNG(99)` is created once per page (`src/14_bot.js:8`) and a new run does not reseed it; only the
  Lab bench does (`src/18b_lab.js:34`). Resetting it from outside restores half of the runs. **A second leak is not identified** (not the bot's input record
  or its navigation cache); whether it is bot state or game state is unknown. Left for P7.
- Affected: `tests/regression.js --balance` (18 runs in the page that has already run the whole suite: `tests/regression.js:2916-2926`) and any regression
  check that plays bot runs in that shared page (KNOWN_ISSUES #132 saw one). Not affected: `tools/botbatch.js` and `tools/combosim.js` open a new browser
  context per run (`botbatch.js:117`, `combosim.js:62`); `botbatch.js --check` says SAME. `tools/offersim.js` uses one page for all runs (`offersim.js:55`);
  it plays no bot, and whether its offers depend on earlier runs was not tested.
- STATUS describes this as "the same seed gives a different result depending on earlier runs ... noise of +-20-30%". The measurement says more: a `--balance`
  row is a fresh random draw that happens to carry a seed label. Two `--balance` tables cannot be compared row by row.

### 3.2 How much runs differ from seed to seed (`computed`, `bot`; `p1-noise.md` tables 1-2, `p1-pooled.md` A, D)

Base game, Pact 0, 60 seeds per cell (301-360):

| persona | weapon | wins [95%] | run score, mean (SD) | damage taken per combat room (SD) | clear s per combat room (SD) | s per boss killed (SD) |
|---|---|---|---|---|---|---|
| expert | Blade | 55 / 60 = 92% [82-96] | 5.43 (0.69) | 3.0 (1.6) | 20.0 (1.3) | 92.9 (20.3) |
| expert | Bow | 13 / 60 = 22% [13-34] | 3.40 (1.17) | 4.1 (2.5) | 29.3 (5.0) | 105.0 (23.0) |
| expert | Staff | 20 / 60 = 33% [23-46] | 3.80 (1.42) | 1.7 (1.2) | 21.7 (2.0) | 75.6 (14.5) |
| m05 | Blade | 41 / 60 = 68% [56-79] | 4.48 (1.44) | 7.4 (2.0) | 19.2 (1.4) | 80.7 (18.1) |
| m05 | Bow | 10 / 60 = 17% [9-28] | 2.70 (1.42) | 5.9 (3.4) | 27.4 (3.4) | 97.4 (22.3) |
| m05 | Staff | 19 / 60 = 32% [21-44] | 3.71 (1.41) | 2.6 (1.5) | 21.7 (2.2) | 74.9 (10.9) |

The two expert ranged cells are low draws: over all three batches the expert Bow wins 68 / 240 base runs (28%; 32% with the placebo rows, 840 runs) and the
expert Staff 103 / 240 (43%; 45% of 840). The ranged run score is close to the win flag recoded (runs end either at the Thornmother or with a win), so it is
not a second metric there.

The smallest true difference that two batches of n runs per side show in 80% of attempts (two-sided 5%, unpaired, two-sample t; ranges over the six cells):

| metric | n = 3 | n = 5 | n = 20 | n = 60 | n = 200 |
|---|---|---|---|---|---|
| clear time per room | 20-52% | 13-34% | 6-16% | 3-9% | 2-5% |
| time per boss killed | 44-69% | 29-46% | 13-21% | 8-12% | 4-6% |
| run score | 39-159% | 26-106% | 12-48% | 7-27% | 4-15% |
| damage taken per room | 84-219% | 56-145% | 25-65% | 14-37% | 8-20% |
| win rate | nothing (3 of 3 against 0 of 3 has p = 0.10) | 49-83 pp | 24-42 pp | 14-24 pp | 8-13 pp |

The SDs are from one batch of 60 per cell and move by about a fifth between batches (Bow clear SD 5.0, 3.9, 3.6), so read the table to one digit.

### 3.3 Three seeds (`computed` from the win rates above; `p1-noise.md` table 3, `p1-pooled.md` F)

Three seeds is the size of `--balance` and of the night checks behind KNOWN_ISSUES #147, #150, #153, #154. For a cell with a win rate between 17% and 68%,
two 3-run batches **of the same game** differ by at least one win in 54-66% of cases and by two or more wins in 9-19%. Applied to those rows, with a caveat:
the base rates are today's (0.97.89, `botbatch.js`, fresh pages), the rows come from 0.97.65-68 and a scratchpad harness of that night
(`docs/night/2026-10-25.md`: reaction 0.25, Pact 0, no hub upgrades, one run per seed). The size of the argument holds; the percentages are indicative.

| Row | Reported | If nothing had changed, how likely? | Reading |
|---|---|---|---|
| #150 Maul | 2 of 3 wins, base Blade 3 of 3; runs 17-20 min against 15 | 2 of 3 or worse at a 92% base rate: 23% | the win column is noise. The time column probably is not: the expert Blade's winning runs today take 16.0 min with an SD of 1.7 min, so three runs 2-5 min slower point to a slower Maul **for the bot** (mid) |
| #153 Binder | 0 of 3, base Staff 2 of 3 | 0 of 3 at the Staff's 33-52%: 11-30% | noise |
| #154 Downpour | 1 of 3, base Bow 1 of 3 | - | says nothing either way |
| #147 Shade | 1 of 3, base Blade 3 of 3 | 1 of 3 or worse at 92%: about 2% (0.5-9% over the base rate's interval) | probably a real difference **for the bot** (mid), which "spends the vanish on cooldown and never seeks backstabs" (the row's own words): it measures the bot's Shade, not Shade |

### 3.4 A seed stops pairing two runs once a change perturbs the fight from its first seconds (`computed`; table 4 of the noise files)

| Change | r of the two runs on one seed (score) | seeds whose result flipped (win <-> not) |
|---|---|---|
| max HP +10% (alters no movement, no roll) | 0.68 to 0.87 | 3-15% |
| speed 261, 259 or accel 24.1 (alters every position by a hair) | -0.13 to 0.34, mostly about 0 | 17% (expert Blade, at its ceiling), otherwise 25-52% |
| crit chance 5% -> 15% (alters damage rolls from the first hit) | -0.11 to 0.36 | 10% (expert Blade), otherwise 35-45% |

A seed fixes the rooms a run starts with; the first changed position or roll changes a hit, the hit changes a kill order or a drop, and from there the two
runs are close to independent draws. Paired tables (`botbatch.js --analyze`, `talentsum.py`, `offersim.js` "paired vs the first variant") stay valid, but
for such changes they are no tighter than unpaired ones. Not measured: a change that acts late in the run (a last-boss number, a talent that matters from
biome 3), a change to offers only, and biome mode with a fixed build (decision 024's design), where pairing may hold longer.

### 3.5 A placebo produced a "significant" effect at 60 seeds; it did not repeat (`computed`; `p1-pooled.md` B, E)

- Batch 1: speed 261 against base, expert Staff: wins +20 pp [+5, +35], run score +0.63 [+0.21, +1.06]; expert Bow +15 pp [0, +30]; m05 Staff +17 pp [0, +34].
- Batch 2 (new seeds, n = 60): speed 261 Staff +3 pp, Bow +2 pp; but speed 259 Bow +15 pp and accel 24.1 Staff +15 pp (intervals include 0).
- After batch 2 the expert ranged bot had won 70 / 240 at base (29.2%) and 193 / 480 on placebo rows (40.2%), z = 2.90. Before batch 3 ran, the session wrote
  a prediction into `STATE.md` ("In flight"): placebo rows beat base by 5 pp or more on new seeds. Two honest limits: that line was removed when the batch
  finished and that state of the file was never committed, so its timing rests on the session's own record; and the threshold came from the same data that
  suggested the effect.
- Batch 3 (new seeds, n = 120 per cell): base 101 / 240 (42.1%), placebo rows 282 / 720 (39.2%), -2.9 pp. The prediction failed.
- The explanation is a shared control, not a seed effect: every placebo row of a batch is compared with the same base cell, and the base Staff cell drew
  20 and 21 wins of 60 where about 27 are expected. So all rows of a batch rise or fall together, and the 24 intervals of batch 1's placebo table are not 24
  independent tests. Over 14 cells of 60 runs per weapon (base and placebo together) the win rate spreads as a plain binomial does (Staff 33-57%, chi-square
  18.0 on 13 df; Bow 22-42%, 12.1 on 13 df).
- What remains: all three batches together give 35.6% at base against 39.6% on placebo rows (z = 1.5). No placebo effect is shown; one of a few pp is not excluded.

### 3.6 A +10% max HP barely registers (`computed`; batch 1 tables 4-5, `p1-pooled.md` C)

Max HP 110 against 100, paired on 60 seeds per cell: run score +0.09 to +0.21, wins -2 to +10 pp; in 5 of 6 cells neither interval excludes zero, and random
paired subsets of 20 seeds find it in 2-6% of draws. Pooled over the six cells (360 pairs): score +0.14 [+0.06, +0.23], wins +3.3 pp [+0.2, +6.5].
Two readings are not separated: the bot's runs are too noisy to see a change of this size, or +10% HP is simply worth little to this bot (four of the six
cells are ranged, where the Thornmother's roots decide the death whatever the HP; the expert Blade is at its ceiling; the one clean cell, m05 Blade, shows
+2 pp [-8, +12]).

### 3.7 Positive control: a known offence change of about +9.5% (`computed`; `p1-noise-crit.md`)

Crit chance 5% -> 15% (crits deal x2, so expected damage x1.095), paired on seeds 301-360:

| persona | weapon | clear s per room, diff [95%] | s per boss killed, diff [95%] | wins, diff [95%] |
|---|---|---|---|---|
| expert | Blade | -0.7 [-1.1, -0.3] | -7.8 [-13.6, -2.0] | +7 pp [-1, +15] |
| expert | Bow | -1.5 [-2.9, -0.1] | -1.8 [-10.2, +6.6] | +25 pp [+9, +41] |
| expert | Staff | -1.2 [-1.8, -0.5] | -3.4 [-8.1, +1.3] | +17 pp [+2, +32] |
| m05 | Blade | +0.1 [-0.3, +0.5] | -2.7 [-7.2, +1.8] | +5 pp [-10, +20] |
| m05 | Bow | -0.9 [-2.0, +0.3] | -5.1 [-14.4, +4.2] | +17 pp [+2, +32] |
| m05 | Staff | -1.2 [-1.9, -0.6] | -6.4 [-11.1, -1.8] | +12 pp [-5, +29] |

- Clear time shows the change in 4 of 6 cells (a drop of 3-6%), with the right sign in 5; boss time has the right sign in all 6 and excludes zero in 2.
  That matches the table of 3.2: at 60 seeds clear time resolves 3-9%, boss time 8-12%.
- The ranged win gains are measured against the same batch-1 base cells that drew low (3.5), so they are inflated by an unknown amount; for the Blade the
  win interval includes zero in both personas. A +9.5% damage change is therefore **not** established by the win rate at 60 seeds for any weapon.
- Clear time is not a pure offence measure: with +10% HP and no damage change, m05 Bow's clear time moved +0.8 s [+0.1, +1.6] (longer-lived runs reach
  slower rooms).

### 3.8 The bot against the human logs (`doc`: decision 012, computed there; `log`; `computed` here where marked)

- Blade (012, Maciej's 6 winning runs on 0.97.54-55, bot in biome mode with his builds): the default bot is too clean (damage fits in 1 of 4 biomes). A bot that
  misses 5% of telegraphs matches his damage and hits per biome. That persona was found by a search over 11 personas, the band is 1 SD of 6 runs, the holdout
  is new seeds, not new human runs (012, "Where the fit is thin").
- Even the fitted persona differs where it matters: it clears rooms 14-25% faster, is hit by other things (Brute slams about twice as often, Husk contact
  less), and wins 6 of 10 full runs where he won 6 of 6 (012).
- Ranged weapons (`computed` here, 0.97.89, expert, base rows of batches 1-3): Bow 68 / 240 wins, Staff 103 / 240. Of the deaths, 149 of 168 (Bow; 4 more
  runs timed out) and 137 of 137 (Staff) are at the Thornmother. Human runs with a win or a death (`log`, all players): Bow 10 wins of 10, Staff 8 of 8; the
  newest human Staff run is 0.97.53, so that comparison crosses versions. Decision 012 found the cause on 0.97.63 (the bot's dodge of her roots; her roots
  dealt 74-82% of the damage in those fights); the death place is unchanged today, the cause was not re-measured.
- The bot's Bow attacks 86-90% of the time against Maciej's measured 39% (012, "What is uncertain"); the persona that matches his uptime does not fit his damage.
- The bot's build is not a player's build: it takes the first card that does not swap a slot boon (`src/14_bot.js`, `botBoonPick`; #18), takes a boon door
  before an upgrade door (#157), does not shop at the Forge by default (`Bot.shop` false, `src/14_bot.js:5`; #88), uses no Exile (#85), never parries (#100)
  and has no rules for Shade, Binder or Glyphs (024).
- None of the bot exports behind decisions 012 (7008 runs), 023 (972) and 024 (1836) is in the repo. They can be rerun (an archived build per version,
  `HD_DIST`, deterministic fresh pages), but nobody can re-read them.
- Never tested, by this audit or before: whether a difference the bot shows between two configs has the same sign for a person.

### 3.9 The human data (`computed` from `playtests/`; `data/p1-human-runs.md`)

- 100 human runs on record: Maciej 72, Michał 23, two friends 5. Of Maciej's 72, 30 are short test starts; 31 wins, 7 deaths, 4 left.
- The newest logged human run is 0.97.74 (Michał, 2026-10-27); Maciej's newest is 0.97.73 (2026-10-26). **No human log exists for 0.97.75-0.97.89**, which
  includes the Shade rework (0.97.76) and the Binder changes (0.97.77-78).
- Since the classes and variants build (0.97.64) Maciej has 8 logged runs: 1 win (Downpour), 2 left, 5 short. Michał has 6 full runs on 0.97.74, one per
  weapon / variant. Runs with talents picked: 2.
- Pact: Maciej has no finished run above 2 points. Others: four runs at 4 points, one at 8.
- At Pact 0 Maciej has 20 wins and 1 death among runs with a result: his logs show where he took damage, not where the base game beats a player.
- Calibration-log fields (0.97.56+, the bot-fit inputs): Maciej's runs with a win or a death are Blade 1, Bow 2, Glyphs 1, Downpour 1.

### 3.10 Tool by tool

| Tool | What it actually measures | Main biases | A result can show | A result cannot show |
|---|---|---|---|---|
| Run log + `logsum.py` | what happened in a human run: damage by source, picks, times, boss phases, frame times | few runs per condition; mostly one player who almost never dies at Pact 0; he exports what he chose to play; nothing after 0.97.74 | what hurt him and how a build came together in that run; that a mechanic went unnoticed | a rate, a ranking of weapons, anything about builds he has not played |
| `meleesum.py` (+ `--fit`) | the same logs per weapon and damage class; bot and human through one function | as above; the fit band is 1 SD of 6 runs | where melee and ranged damage comes from in his runs; whether a bot persona is inside his spread | that a persona plays like him (same totals from different errors, 012) |
| `tests/regression.js` (about 107 `check(` calls) | that mechanisms work and that the plain game replays against the `PACT0_BASE` archive | checks share one page (3.1) | a broken mechanism; an accidental change of the plain game | balance; feel |
| `tests/regression.js --balance` | 18 mortal bot runs in the suite's used page | not repeatable (3.1); 3 seeds (3.3); ranged deaths at one boss (3.8) | a crash, a soft-lock, a boss nobody can pass | any before / after comparison; any ranking |
| `botbatch.js`, full runs | the bot's whole runs, any n, deterministic | the bot is not a player (3.8): first-card builds, faster clears, other deaths | a difference **for the bot** at the n the metric needs (3.2, 3.7): clear time first | difficulty for a person; the worth of a choice; a small survivability change (3.6); ranged win rates |
| `botbatch.js --stage-from` (biome mode) | the bot in one biome with a logged human build | rooms differ from the logged run; the Lab path skips picks the build no longer has; its noise was not measured here | bot against human per biome on the same build | room-by-room comparisons |
| `botbatch.js --analyze` (Pact weights, 012) | the bot's loss of run score per Pact point | the weights sit where the bot dies, not where a person does; the human loss side is nearly empty | an order of magnitude and a sign per modifier for the bot | a price list for people; anything per weapon while ranged deaths sit at one boss |
| `talentsum.py` (024) | talent against none on the bot, 8 seeds x 3 biomes a side | many talents x several metrics, each variant's rows against one "none" row (3.5); defence ratios x0.4-x2; no bot rules for three variants | a large offence effect with a tight interval that repeats on a second persona (Lance does) | "zero net power"; a defence verdict; anything for Shade, Binder, Glyphs; what a talent is worth to a person |
| `combosim.js` (023) | damage per second of fixed builds in three fixed scenes, bot in god mode | 3 seeds (noise +-3-12%, 023); taking no damage keeps Rhythm on; perfect aim; the bot does not dash through foes | which boon sets multiply rather than add, on bosses, to about +-10% | defence; what a person's build deals; dash boons |
| `offersim.js` | what offers the real offer code deals, with a pick model | the model is fitted in-sample to 76 offers of one player on 0.97.20; no synergy, rerolls, skips; "mass" ignores augments | the direction of a rule change (more / fewer augments, combos, Epics) | exact counts; power |
| Lab bench | frame times of fixed scenes on the machine that runs it | scenes drift when gameplay changes (#82); bot in god mode | a performance change on that machine between two builds with unchanged scenes | anything about play; another machine |
| Calibration log (`07g_calib.js`) | per room: telegraphs in reach, dodged, tell-to-hit time, uptime; same code for bot and human | human side: 5 runs with a result | whether the bot dodges like he does, once there are runs | - |

### 3.11 What the CONFIG numbers rest on (P1b; `computed` counts, grades set by reading the sources; `data/p1-config-evidence.md`)

Grades: **H-cal** (a number set or changed from a logged human run, and played after), **H-exp** (played in logged human runs on today's numbers, never
set from them), **bot** (meets the P1a bar), **calc**, **guessed** (incl. bot under the P1a bar, "by eye", council medians), **unknown**.

| First grade of the system | Systems | Numbers | Share of the 1697 gameplay numbers |
|---|---|---|---|
| guessed | 24 | 1074 | 63% |
| H-exp | 8 | 382 | 23% |
| H-cal | 2 (Blade, F3 foes) | 112 | 7% |
| calc | 5 | 106 | 6% |
| bot (meets the bar) | 1 (combos, `combosim` offence ratios) | 23 | 1% |

(105 non-gameplay numbers and the 3 `ranged` caps, provenance unknown, left out.) Facts behind the shares:

1. **"Guessed" mostly means guessed and then played through, not unplayed.** The four bosses after the Warden and the court foes (538 numbers) are graded
   guessed ("by eye", #28 #34; or "tuned with the bot" on 9 god-mode runs, #39 #44), yet humans fought them 47-52 times each and got past 44-49 of those
   (`p1-exposure.md`). What is missing for them is not exposure but any number set from it: the one human check of a boss time against its target
   (Thornmother 41 / 39 s against 51-62 s, #44) was recorded and not acted on.
2. **Unplayed and guessed: 272 numbers (16%).** Talents (136; 2 logged runs carry talents), the reworked Shade (36) and Binder (23) (no human run after
   0.97.76 / 0.97.77), Wrathful Lords (26; no human Lords III run found), the Weekly (31; one run), Feats and Goals (14; one qualifying run), variant
   unlocks (6). These are also the systems built most recently.
3. **Human calibration is old and Blade-centred.** The only number blocks set from human logs and played after are the Blade (decisions 007 / 010 / 011,
   0.97.48-0.97.54, then 8 of 8 wins by Maciej on 0.97.52-55) and the F3 foes (0.81). Rules (not numbers) of the boon offers were also set from his logs
   (0.97.10 Skip, 0.97.16 thin pool, 0.97.22 rarity), with numbers from `offersim.js` fitted in-sample to his 76 offers of 0.97.20 (#66).
4. **Human exposure collapsed after 0.97.63.** Boss fights logged per band: 0.97.52-63: 17-20 per boss (35 of 38 runs Maciej's); 0.97.64-73: 1-3 (8 runs, all
   Maciej's, 7 of them ended before the Kiln); 0.97.74+: 5-6 (all Michał's). No human run after 0.97.74; Maciej's newest is 0.97.73.
5. **Two human counter-signals sit unanswered in KNOWN_ISSUES:** Michał won Pact 8 with Glyphs on the first try, faster than at Pact 0 (#104), and bought
   out the hub plus Augury in five runs (#107). Both point at "too easy / too cheap" in guessed systems (Pact ranks, hub prices). Each is n = 1 player.
6. **The Staff has never been tuned on a human and has never lost one.** 8 results, 8 wins across three players (newest 0.97.53); its numbers come from
   calculation and a 3-seed bot table (#22, CHANGELOG 0.96). 8 of 8 is weak on its own (a 95% interval for the win rate is 68-100%, Wilson,
   computed), but it is the only base weapon whose human record has no death.
7. **Stale systems:** Shade, Binder and the talent trees that ride them changed after the newest human run on them; everything else in the table was last
   changed before 0.97.74 (`p1-config-evidence.md`, "Stale").

### 3.12 Risk map for the balance phase (HD-016) (interpretation of 3.11; importance rule stated, not measured)

Importance (stated rule, not a measurement): **A** = acts in every run and sets its difficulty or power (base weapons, foes, bosses, biome scaling, boons
and augments, offers, run economy); **B** = acts when chosen, or over many runs (variants, talents, Pact ranks, doors, hub); **C** = no power or rarely met
(Weekly, Feats, Goals, unlocks, Lords III for most players). Evidence weakness from 3.11: guessed and unplayed > guessed and played > calc > H-exp > H-cal.

| Risk | System(s) | Numbers | Importance | Evidence | Why it ranks here |
|---|---|---|---|---|---|
| 1 high | Augments, boon effects, burn | 92 | A | guessed / calc; bot only for combinations | Balance input "boon power curve" (STATUS); two known outliers (x1.74 fire, x1.81 frost crit; `combosim`, 023) postponed (#15, #19); every augment priced on paper |
| 2 high | Talents | 136 | B (permanent power, stacks on everything) | guessed + one 8-seed bot screen; 2 human runs | Largest unplayed block; 024's defence labels are candidates (P1a 3.9) |
| 3 high | King, court foes, Champion | 283 | A | guessed ("by eye") + H-exp (47 King fights) | Balance inputs "court foe count / HP, Champion HP" (STATUS); 5 human King fights at 0.97.74 (Michał), none after and none by Maciej after 0.97.63 |
| 4 high | Pact ranks, affixes, Lords | 74 | B (the long-term difficulty ladder; Feats and unlocks gate on it) | guessed; human counter-signal #104 | Maciej has no logged run above Pact 3; the only Pact 8 human run says the ladder is soft for ranged builds |
| 5 mid-high | Shade, Binder (reworked) | 59 | B | guessed, stale, no human run | Cannot be balanced on human data at all today; bot rules for them are missing (P1a 3.10) |
| 6 mid-high | Staff base | 23 | A (one class in three) | calc + 3-seed bot; human 8 / 8 wins | The one human signal points one way and was never followed up |
| 7 mid | Kiln, Thornmother (boss time curve) | 255 | A | 9 god-mode bot runs + H-exp (48-52 fights) | The time curve Warden < Kiln < Thornmother < King does not hold for Maciej (#44); a balance input ("boss times") |
| 8 mid | Hub, Forge, run economy | 82 | B | guessed; counter-signal #107 | "Economy" is a balance input; no sink after the hub (#107) |
| 9 mid | Other variants (Maul, Downpour, Volley, Glyphs) | 57 | B | guessed; 1-3 human runs each | Small human record, all wins except one Maul death |
| 10 low-mid | Boon offers, rarity, doors, combos | 80 | A | calc (in-sample fit) + rules from logs; combos: `combosim` | Rules came from his logs; the fit is in-sample (#66); real door picks not logged (#156) |
| 11 low | F1-F3 foes, waves, biome scaling, player core, Blade, Bow, Warden | 494 | A | H-exp / H-cal | 282-431 logged combat rooms per biome at Pact 0-2 (mostly); above Pact 2 the same caveat as row 4 |
| 12 low | Weekly, Feats, Goals, unlocks | 51 | C | guessed | No power; only reach and pacing |

Caveat for the whole map: H-exp in row 11 is exposure at Pact 0-2 by four players, three of them with fewer than 25 runs; it supports "not broken for
them", not "tuned". The hidden Bastion (11 numbers) is left out. A risk row is where a balance session should spend its first human runs or its bot batches, not a verdict that the numbers are wrong.

## 4. Interpretation

1. **The instruments are too coarse at the sample sizes that were used.** (high) A bot run costs about one second per core (1080 runs in 274 s on 4 jobs),
   yet most bot numbers in the docs come from 3-8 seeds. At that size only a large clear-time difference resolves (3.2).
2. **Win counts on 3 seeds are unreadable.** (high) That covers every `--balance` reading and the win columns of #150, #153, #154. Two of the old rows
   probably do hold a real bot difference (#147's wins, #150's run time; mid), and neither says anything about a person playing that variant.
3. **Metric order: clear time, then boss time; not the win rate.** (mid-high) Clear time has the smallest spread (CV 7-17%) and found a +9.5% damage change
   in 4 of 6 cells at 60 seeds; boss time needs about three times the runs (CV 15-23%); damage taken is noisy and depends on the persona. Ranged win rate and
   score mostly record deaths at one boss (measured today; cause quoted from 012). The expert Blade's win rate sits at 92%, where a buff cannot show.
   Clear time is also moved by survival (3.7), and the bot clears faster than Maciej, so even it is a bot quantity.
4. **A single flagged cell is not a finding, and rows that share a control move together.** (high for the mechanism) A +0.4% speed placebo gave +20 pp at
   60 seeds. For decision 024 this applies to its defence verdicts and clear-count differences (its own second persona already overturned Quick Hands;
   mid-high). It does not apply to Lance, which has a tight interval, a computed cause and held on the second persona.
5. **Small survivability changes are below what these batches showed.** (low-mid) +10% max HP needed 360 pairs to appear at all, and 3.6 cannot say
   whether that is noise or a small true effect for the bot.
6. **The human side cannot calibrate the bot's losses, and has gone quiet.** (the facts: high; "cannot calibrate": mid, 012 did fit damage and hits for the
   Blade) No logged human run on the last 15 builds; nothing above Pact 2 from Maciej; one death at Pact 0. Statements about variants, talents, boon doors and
   the reworked Shade and Binder rest on the bot, on impressions, or on Michał's six runs. That is a limit of the evidence, not a criticism: decision 018
   records that he cannot play many runs.
7. **What the tools are good for.** (mid-high) Finding breaks (regression), reading one run in depth (`logsum.py`), comparing clear time between two configs
   with 60 or more seeds, ranking multiplicative boon sets on bosses (`combosim.js`), the direction of offer-rule changes (`offersim.js`).
8. **STATUS understates the `--balance` problem and names no cause.** (high)

9. **(P1b) Most of the game's numbers are guesses that humans have played through, and the play stopped six weeks of builds ago.** (high for the counts;
   mid for "played through" meaning "not broken", n = 4 players) 63% of the gameplay numbers are guessed, 7% were set from human logs, and the human logs end
   at 0.97.74 while the game is at 0.97.89. The balance phase cannot calibrate on data it does not have: it must either collect a short set of human runs
   (P1a proposal F) or accept bot-relative tuning for the systems in risk rows 1-6.
10. **(P1b) The calibration that exists is concentrated on the Blade and on Pact 0-2.** (high) The Blade got the only number set from logs since 0.81; the
   ranged weapons and the Staff in particular rest on calculation and the bot, and the two human signals about difficulty above Pact 2 (#104) and the economy
   (#107) say "easier than intended" and are unanswered.
11. **(P1b) The cheapest human data per question is where the human record already disagrees with a target.** (mid) #44 (Thornmother shorter than its
   target), #104 (Pact 8 easy with Glyphs) and the Staff's 8 / 8 are three places where a handful of runs could change a number; the risk-1 and risk-2
   systems need many runs and are better ranked first with the bot (P1a 3.10: `combosim.js` for offence; clear time at 60 seeds).

Not examined, in order of importance: whether a bot difference predicts the sign of a human difference (needs human runs); the noise of biome mode, fixed
builds and Pact 4, which 012 and 024 used; late-acting changes (3.4); the second leak; whether the m05 persona still fits Maciej on 0.97.89.
What would prove the main claim wrong: rerunning the old 3-8-seed verdicts at 200 seeds and finding that most of them reproduce in sign and size.

## 5. Proposals (not applied; cost in sessions S / M / L, risk)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | `--balance`: either fix it (reseed the bot's generator at run start, find the second leak, one fresh page per run; touches `src/14_bot.js`, so it is a build, guarded by the Pact 0 replay) or remove the table from the suite and use `botbatch.js` | S | low. Until then its rows should not be read |
| B | A written minimum for bot claims in docs and KNOWN_ISSUES, taken from the table of 3.2: say the metric, n per side and an interval; clear time needs 20 seeds a side for a 6-16% difference and 60 for 3-9%; boss time 60 for 8-12%; a win rate is not quoted under 200 runs a side; a flagged cell is rerun on new seeds **with its own new base** before it gets a name; rows that share one base say so | S (rule text in `docs/rules/tools-and-logs.md`) | low; minutes of machine time per check |
| C | Report order: clear time, boss time, then score; win rate for the Blade only; no ranged win rate or score while ranged deaths sit at one boss | S | low |
| D | Repair the bot's Thornmother root dodge (HD-050), then check whether ranged deaths spread out. It may or may not make ranged numbers usable | M | mid: a bot rule change shifts every later bot number (keep the old rule selectable) |
| E | Commit reduced exports (one line per run, `p1_noise.py --reduce`) with every analysis that feeds a decision | S | low; about 0.2 MB per 1000 runs |
| F | A short fixed human protocol when a question needs it (decision 012 lists 15 runs). Three runs per config cannot give a rate (3.2); they can show whether he loses at all at a heavy rank, and they give the calibration fields to test the persona on data it was not fitted to | Maciej's time, not sessions | his time is the scarce resource (018) |
| G | Rerun decision 024's defence verdicts and clear-count differences on 40+ new seeds with fresh "none" rows before HD-066-069 act on them. Lance needs no rerun: its open question is whether +47% paper DPS transfers to a person, which a bot cannot answer | S | low |
| H | Correct the STATUS "Known limitations" line; reword the win columns of #150 / #153 / #154 as unreadable at n = 3 (keep #150's time and #147 as bot-only differences) | S | none |

| I | (P1b) Mark provenance on new CONFIG numbers in one word at the end of the comment (`human 0.97.xx`, `bot n=60 clear`, `calc`, `guessed`), and keep
`data/p1-config-evidence.md` as the starting grade sheet for the balance phase (update a row when a number is set from data) | S, then a few minutes per build | low; one more upkeep item (P7) |
| J | (P1b) Before the balance phase: three cheap human checks where the record already disagrees with a target (#44 Thornmother time, #104 Pact 8 with Glyphs, the Staff's 8 / 8): about 6-9 runs | Maciej's time | low |
| K | (P1b) Rank risk rows 1-2 (augments / boon effects, talents) on the bot first (`combosim.js` per augment on two bosses, talents per tier with 60 seeds of clear time), then spend human runs only on the outliers | M | mid: bot rankings may not transfer (P1a 4.6) |

## 6. FOR MACIEJ TO DECIDE

1. **`--balance` (A):** repair it in a small tools build, or remove the table and keep `botbatch.js` as the only bot tool?
2. **A minimum for bot claims (B, C):** do you want the per-metric rule in `docs/rules/tools-and-logs.md` (n and interval stated, clear time first, no win
   rate under 200 runs a side, a rerun with a fresh base before a result gets a name)?
3. **Ranged bot (D):** spend a session on the Thornmother root dodge (HD-050) now, or leave ranged bot numbers aside for the balance phase?
4. **Human runs (F):** would you play a short fixed list when a decision needs it, or should the audit and the balance phase plan around no new human data?
5. **Old bot rows (H):** may the win columns of #150, #153, #154 be reworded as unreadable?
6. **Talent verdicts (G):** rerun 024's defence verdicts before the talent cards (HD-066-069) are taken up?
7. **(P1b) Provenance word in CONFIG comments (I):** add it for new and changed numbers from now on?
8. **(P1b) Three short human checks (J):** would you play about 6-9 runs on the Thornmother time, Pact 8 with Glyphs and the base Staff before the balance phase?
9. **(P1b) Balance order:** start the balance phase with risk rows 1-4 (augments and boon effects, talents, King and court, the Pact ladder), or with the
   boss time curve that has the most human data (row 7)?

## 7. Handoff

- **P1b done (night 2026-11-11).** Grades: `data/p1-config-evidence.md`; risk map: 3.12. For every later part: 63% of the gameplay numbers are guessed, human
  data ends at 0.97.74 (Maciej 0.97.73); "H-exp" means played at Pact 0-2 by four players, not tuned.
- **P1b -> P2:** the bosses and court foes are graded guessed but heavily played (3.11 item 1); a fairness finding there can be checked against 47-52 human
  fights per boss in `playtests/` (hits by source in the calibration log from 0.97.56).
- **P1b -> P3:** Shade, Binder and the talent trees are stale (changed after the last human run); the Staff has 8 / 8 human wins and no tuning on humans.
- **P1b -> P4:** hub, Forge and run economy are guessed with one counter-signal (#107); Pact ranks guessed with one counter-signal (#104).
- **Old P1b instruction (kept for the record):** grade CONFIG by system from the sources (CHANGELOG, decisions, PLAYTESTS, KNOWN_ISSUES "guessed" rows). Start from
  `data/p1-config-inventory.csv` (`tools/audit/p1_config_inventory.py`: 134 groups, 1805 numbers; 90% of the lines carry no provenance word in their comment,
  so comments will not carry the grading) and `data/p1-human-runs.md` (which builds any human played). Rules from P1a: "tuned with the bot" on fewer than
  20 seeds, or on a win count, grades as `guessed`; a bot clear-time or boss-time result with enough seeds grades as `bot`; a number checked on Maciej's runs
  counts for the build band those runs were on. Then the risk map, and its own spot-check.
- **P2 (threat fairness):** the bot surviving an attack is no evidence (plan); the bot dying to one is not evidence of unfairness either (the Thornmother's
  roots kill the ranged bot and no logged human).
- **P3 (variants, boons):** `combosim.js` is usable for offence synergy on bosses at +-10%; nothing bot-based is usable for Shade, Binder, Glyphs; of 024,
  Lance holds for the bot, the defence labels are candidates; no human log exists for the reworked Shade and Binder. A headless effect measurement for the
  boon x variant matrix should use clear time or damage dealt in a fixed scene, 20+ seeds, one fresh base per comparison.
- **P4 (economy, runs):** Ember income from logs is Maciej at Pact 0-2 and Michał at 0-8; bot income depends on its door choices (#157) and on where it dies
  (ranged: the Thornmother), so use bot income per room or from Blade runs, not per run.
- **P7 (code, process):** the shared-page leak (3.1): one cause at `src/14_bot.js:8`, one unknown; the regression suite's bot-playing checks share that page.
  Bot analyses were never archived (3.8). The audit's own lesson: a prediction must be committed before its test runs (3.5).
- **P8:** questions 1-6 go into decision 027. The cross-cutting line so far: the balance phase (HD-016) has instruments that can rank large effects on the
  bot and catch breaks, an untested link from bot differences to human ones, and almost no human data on the current builds.
