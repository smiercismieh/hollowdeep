# 012: D3 bot personas, steps 1–2, and the calibration log (0.97.56)

Board: HD-011 (D3 steps 1–2) and HD-003 (log per hit, decision 011 question 8). Maciej's scope, 2026-10-21 / 2026-10-22; nothing was cut
(Maciej, 2026-10-22: "na razie niczego nie obcinać"). Steps 3–4 (calibration, Pact weights, win-rate curves) are his to start.
No gameplay change: the Pact 0 replay against 0.97.54 passes unchanged.

## Step 1: skill knobs (`src/14_bot.js`)

- `BOT_PERSONAS.expert` = today's bot: `miss` 0, `reaction` 0.25 s, `uptime` 1. `Bot.setPersona(o)` merges `o` over it (`HD.setPersona`).
- **miss**: the chance to miss a telegraph. Every dodge rule of the bot now ends with `see(o)` (43 rules: foes, bosses, shots, hazards,
  zones, rings, fissures, root replies). One roll per attack instance (object + state, `_w` / `_a` folded so a wind-up and its active part are
  one telegraph; the same state starting again is a new one), made the first time the bot would act on it. A missed telegraph is ignored
  until it ends. Rolls come from the persona's own `RNG(seed)` (`Bot.missRng`), never from `G.rng` or `Bot.rng`. With `miss` 0 `sees`
  returns before touching anything.
- **reaction**: as before (`Bot.reaction`), set from the persona.
- **uptime**: the bot attacks only in the first `uptime` part of each `upPeriod` (2 s) of run time; in the rest it moves and dodges but
  presses neither attack nor Special. Deterministic, no RNG. A crude model: a human's pauses are not a fixed cycle.
- Burning ground (`firePools`) is not gated: stepping out of fire is not a telegraph.

## Step 2: batch runner (`tools/botbatch.js`)

- One new browser context per run: nothing carries over (the old `--balance` loop shared `Bot.rng`, the strafe state and the save).
  `--check` plays the first job twice and compares the logs without `date` / `env` / `perf`; a regression check runs it.
- Full runs: persona × weapon × Pact ranks (per modifier, e.g. `{"hardHits":2,"drought":1}`) × seeds.
- Biome mode (`--stage-from maciej --biomes 2,3,4`): each logged run (versions filter, default 0.97.54–0.97.55, no variant / Weekly)
  is replayed from the Threshold of each biome through the Lab's path (`labStart` play mode: the run's picks before that room,
  its max-HP doors, upgrades, Pact and HP share at the Threshold); the bot plays that biome to its boss and stops when the run leaves it.
  Rooms and waves roll from `G.rng` and differ from the logged run (known noise, not changed in this build).
- Table: runs, wins (biome mode: biome cleared) with a Wilson 95% interval, death places, and per run the mean over combat rooms of
  damage, hits, clear time, uptime, plus boss fight time (intro end to kill), each as a mean with a 95% t interval over runs.
- Export JSON (`--out`): every run's full log, tagged `bot: true` and its persona; `tools/meleesum.py --bot FILE` reads it.

## Log fields (`src/07g_calib.js`, per room; the same code for a human and the bot)

| Field | Meaning |
|---|---|
| `hx["src|state|path"] = [hits, damage, absorbed]` | path = what the game knows at the hit: `blow` (`hurtPlayer`, a front guard meets it), `shot` (`hurtByShot`), `ground` (`hurtGround`, nothing meets it); state = the foe's own state at the hit (Oathknight `riposte` vs `cut`, Brute `windup` (the slam) vs anything else = contact); bosses carry the attack in `src`, so their state is empty; absorbed = HP the Blade's swing armour took off (`raw - taken`) |
| `arm` | HP absorbed by the swing armour in the room (#122) |
| `dc = [0, 1, 2, 3+]` | hits taken with that many dash charges left (decision 011, 2026-10-22) |
| `up = [attacking s, fight s]` | attacking = Blade swing (`p.atk`), Bow draw, Staff burst, any Special; fight = time with a live foe that is not a boss part |
| `tg[key] = [telegraphs, in range, dodged, hit, sum of tell-to-hit s]` | key = boss attack (`The Eclipsed King: riposte`) or `foe|state` |
| `tth = [<0.3, <0.5, <0.8, <1.2, >=1.2]` | hits that belong to a telegraph, by seconds since the telegraph began |

**Telegraph**: a foe or boss entering a wind-up state (`*_w`, `windup`, `crouch`, `reveal`, `swell`, `aim`, `cast`). It resolves when its
wind-up has ended plus 0.8 s (1.4 s for aimed attacks):
- **hit**: the player took damage from that foe (a melee blow: the foe whose update dealt it) or, for shots, marks and lanes, from a source
  with the same name, inside that window (a hit during the wind-up counts too);
- **dodged**: no such hit, and the player was **in range at some moment of the wind-up**;
- otherwise it is counted but neither dodged nor hit (out of range).

**In range** (centre distance at any frame of the wind-up; the foe's reach from CONFIG plus the player's radius):

| Attack | Range |
|---|---|
| Husk / Cinder Thrall wind-up | `lungeDist + e.r + p.r` |
| Bulwark wind-up | `bashDist + e.r + p.r` |
| Swarmer crouch, Stalker reveal | `pounceDist + e.r + p.r` |
| Sporecap swell | `cloudRadius + p.r` |
| Vinelasher aim / bite | `range` / `biteRange + e.r + p.r` |
| Brute / Elite wind-up | `slamRadius + p.r` |
| Oathknight / Champion cut, riposte | `e.r + reach + p.r`; riposte `e.r + riposteDist + reach + p.r` |
| Champion lunge / sun flare | `lunge.dist + e.r` / `flare.radius + p.r` |
| Dusk Lancer aim / sweep | `thrustDist + e.r` / `sweepRadius + p.r` |
| Warden sweep / stomp | `sweep.range + p.r` / `e.r + stomp.radiusPad + p.r` |
| Kiln vent, overheat, breath, exhaust, slam | the attack's radius / range from `CONFIG.kiln` (slam: `reach + radius`) |
| Thornmother ring / lash | `ring.radius + p.r` / `inLash` |
| King combo / riposte / spin / rend | `e.r + combo.reach + p.r` / `e.r + guard.riposteDist + p.r` / `lunge.spinRadius + p.r` / `inRend` |
| everything else (shots, marks, lanes, charges, leaps, roots, beams, pillars) | **aimed: always in range** |

**Where this is only an approximation**
- Distance, not shape: a cut has an arc and a lane has a width; standing behind a Brute in its slam radius counts as in range even if
  a shape would miss. The table errs towards "in range", so "dodged" includes some attacks that could never have hit.
- Walking out of reach during the wind-up counts as a dodge, not only a dash.
- Aimed attacks are always in range, so a Bonecaller shot fired across the room and never close counts as dodged.
- Shots and marks carry only a source name: two foes of one kind firing at once share their hits in order of their telegraphs.
- A King combo is one telegraph per cut; a multi-hit attack can be hit at most once (one telegraph, one hit).
- Damage that has no telegraph (contact, death flares, burning ground, Deadline) appears in `hx` but in no `tg` row.

## For step 3 (not built; Maciej decides)

- Maciej's own runs on 0.97.54–0.97.55 are Blade only (3 at P0, 3 at P2 = Anointed I); Bow / Staff P0 only on 0.97.20–0.97.23 (2 runs each).
  The new fields exist only from 0.97.56 runs on, so bot vs human on uptime, telegraphs and dash charges waits for his next runs.
- The threshold for "fits" is proposed in the 0.97.56 report and approved by Maciej before the fit table runs.

## Step 2 result (night 2026-10-23)

Unattended night session, branch `night/2026-10-23`, build 0.97.56 game code (0.97.57 changes only drawing and the log). All numbers below are
**computed** (bot runs in headless Chromium, Maciej's exported logs); none are guessed. Exports and scripts stayed in the session's scratchpad;
the tools that produced them are in the repo (`tools/botbatch.js`, `tools/meleesum.py --fit`).

### Data and method

- Human: Maciej's Blade runs on 0.97.54–0.97.55, no variant: 6 runs (3 at P0, 3 at P2 = Anointed I), all 6 won. One value per run and biome
  (`biome_metrics`): mean damage and hits per combat room, mean clear time per combat room, boss fight time (intro end to kill).
- Bot: `tools/botbatch.js --stage-from maciej --biomes 1,2,3,4`. Biomes 2–4 replay each logged run from that biome's Threshold with the run's
  build, max HP, HP share, upgrades and Pact (the Lab's path, as in 0.97.56). **Biome 1 (new, cheap):** a plain run from the start with the logged
  run's hub upgrades and Pact, stopped when it leaves the crypt (after the Warden); nothing to replay before it, so no Lab path is needed.
  Seeds 201–205 per logged run and biome = 30 bot run-biomes per persona and biome (P0 and P2 pooled, as the human side).
  Rooms and waves roll from `G.rng` and differ from Maciej's (known noise, not changed).
- **Threshold, recomputed with the same code** (`meleesum.py`, `biome_metrics`): the root mean square over the 4 biomes of the per-biome SD of
  the 6 runs = damage 3.88, hits 0.31, clear 3.38 s, boss 26.15 s, i.e. the approved ±3.9 / ±0.31 / ±3.4 s / ±26 s. The numbers match.
- Verdict per persona: damage and hits within 1 SD of Maciej's biome mean in ≥ 3 of 4 biomes each. Time is shown, not judged.
  `python tools/meleesum.py --since 0.97.54 --bot <export> --fit maciej:blade:0.97.54,0.97.55 playtests/*maciej*.json` prints it.

### Table: persona × biome (P0 + P2 pooled), seeds 201–205

dmg / hits per combat room, clear s per combat room, boss s; biome cleared out of 30; **bold** = within 1 SD of Maciej (dmg, hits only).

| Persona | Crypt | Cinder | Vault | Court | dmg fits | hits fits | Verdict |
|---|---|---|---|---|---|---|---|
| **Maciej** (6 runs) | 6.7 / 0.61 / 21.4 / 56 · 6/6 | 4.0 / 0.44 / 23.9 / 68 · 6/6 | 12.5 / 0.94 / 26.3 / 76 · 6/6 | 11.1 / 0.53 / 21.5 / 157 · 6/6 | | | |
| miss 0 (today's bot) | 2.7 / 0.25 / 16.6 / 47 · 30 | **4.3** / **0.39** / 19.7 / 81 · 30 | 6.6 / **0.65** / 23.1 / 92 · 29 | 2.8 / 0.20 / 18.2 / 117 · 30 | 1/4 | 2/4 | no |
| miss 0.1 | **6.0** / **0.57** / 16.3 / 45 · 27 | 11.8 / 1.01 / 19.7 / 73 · 24 | **15.8** / 1.34 / 22.7 / 85 · 28 | **14.9** / 0.99 / 17.9 / 89 · 15 | 3/4 | 1/4 | no |
| miss 0.2 | **9.1** / **0.77** / 16.2 / 46 · 9 | 14.4 / 1.17 / 19.3 / 75 · 18 | 20.9 / 1.79 / 22.5 / 78 · 26 | 20.3 / 1.36 / 17.5 / 67 · 5 | 1/4 | 1/4 | no |
| miss 0.3 | **10.5** / **0.90** / 15.5 / 41 · 12 | 19.2 / 1.49 / 18.3 / 65 · 7 | 26.3 / 2.21 / 22.0 / 74 · 21 | 27.8 / 1.85 / 17.1 / – · 0 | 1/4 | 1/4 | no |

None of the four prescribed personas fits. The best of them on the count of fits is miss 0.1 (4 of 8), so the knob review ran around it
(uptime 1 / 0.8 / 0.6, reaction 0.25 / 0.4). The grid showed the fit lying between miss 0 and 0.1 (miss 0 too clean, miss 0.1 too many hits),
so **miss 0.05 was added** (not in Maciej's list; flagged as such):

| Persona | Crypt | Cinder | Vault | Court | dmg | hits | Verdict |
|---|---|---|---|---|---|---|---|
| **miss 0.05** (reaction 0.25, uptime 1) | **5.9** / **0.53** / 16.4 / 47 · 30 | 9.4 / **0.73** / 19.4 / 77 · 26 | **13.3** / **1.10** / 22.9 / 94 · 27 | **11.0** / **0.74** / 17.8 / 99 · 25 | 3/4 | 4/4 | **fits** |
| miss 0.05, uptime 0.8 | **7.6** / **0.68** / 16.9 / 50 · 30 | 10.0 / 0.78 / 20.4 / 87 · 25 | **15.6** / 1.33 / 24.5 / 103 · 23 | **14.0** / 0.90 / 19.2 / 102 · 18 | 3/4 | 1/4 | no |
| miss 0.05, uptime 0.6 | **7.3** / **0.60** / 19.2 / 67 · 24 | 13.0 / 0.95 / 22.6 / 100 · 21 | 19.9 / 1.53 / 27.2 / 115 · 14 | 18.6 / 1.12 / 21.8 / 122 · 11 | 1/4 | 1/4 | no |
| miss 0.05, reaction 0.4 | **7.2** / **0.70** / 15.6 / 40 · 24 | 10.0 / 0.76 / 19.1 / 68 · 28 | 19.3 / 1.69 / 22.1 / 86 · 26 | **12.7** / **0.82** / 17.9 / 104 · 24 | 2/4 | 2/4 | no |
| miss 0.1, uptime 0.8 | **7.4** / **0.68** / 16.6 / 50 · 27 | 11.3 / 0.89 / 20.3 / 79 · 22 | 21.4 / 1.69 / 23.8 / 97 · 21 | 17.7 / 1.13 / 19.2 / 83 · 8 | 1/4 | 1/4 | no |
| miss 0.1, uptime 0.6 | 10.6 / **0.82** / 19.8 / 70 · 15 | 16.7 / 1.16 / 22.2 / 100 · 14 | 24.8 / 1.79 / 27.2 / 113 · 11 | 24.3 / 1.35 / 21.9 / 94 · 2 | 0/4 | 1/4 | no |
| miss 0.1, reaction 0.4 | **8.3** / **0.72** / 15.7 / 37 · 21 | 10.9 / 0.87 / 18.9 / 69 · 23 | 23.0 / 2.02 / 21.9 / 81 · 23 | 15.8 / 1.06 / 17.6 / 81 · 13 | 1/4 | 1/4 | no |

**Holdout** (new seeds 206–215, 60 run-biomes per biome): miss 0.05 = crypt **4.6** / **0.41**, cinder 8.6 / 0.76, vault **14.3** / **1.19**,
court **11.3** / **0.77** → damage 3/4, hits 3/4: **fits again** (the cinder hits miss the band by 0.01: 0.76 vs 0.44 + 0.31). miss 0 on the holdout:
1/4 and 2/4, as on the first seeds. Cleared: 60, 51, 58, 41 of 60.

By Pact (miss 0.05, seeds 201–205, 15 run-biomes per cell; Maciej n = 3 per cell): P0 crypt 5.6 / 0.50 (Maciej 8.6 / 0.78), cinder 8.1 / 0.66
(3.4 / 0.39), vault 12.9 / 1.08 (11.3 / 0.67), court 10.2 / 0.71 (11.7 / 0.56); Anointed I crypt 6.2 / 0.57 (4.8 / 0.44), cinder 10.8 / 0.80
(4.7 / 0.50), vault 13.8 / 1.12 (13.7 / 1.22), court 11.8 / 0.77 (10.6 / 0.50). Three runs per cell cannot separate the Pact levels on the human side
(his P2 crypt is *cleaner* than his P0 crypt), so the verdict uses the pooled rows.

### Difficulty curve: biomes cleared against miss (P0 + P2, seeds 201–205, 30 per cell)

| miss | Crypt | Cinder | Vault | Court | All |
|---|---|---|---|---|---|
| 0 | 30 | 30 | 29 | 30 | 119/120 (99%) |
| 0.05 | 30 | 26 | 27 | 25 | 108/120 (90%) |
| 0.1 | 27 | 24 | 28 | 15 | 94/120 (78%) |
| 0.2 | 9 | 18 | 26 | 5 | 58/120 (48%) |
| 0.3 | 12 | 7 | 21 | 0 | 40/120 (33%) |
| Maciej | 6/6 | 6/6 | 6/6 | 6/6 | 24/24 |

The court (King) falls fastest (30 → 25 → 15 → 5 → 0); nearly every court loss is at the boss. The crypt at miss 0.2 below 0.3 (9 vs 12) is
noise at n = 30 (biome 1 starts with no build, so the Warden decides it). Full runs (own picks, P0, seeds 201–210): miss 0 won 10/10,
miss 0.05 won 6/10 (died 3× at the King, 1× at the Thornmother).

### Time (1.4)

- Biome mode, every persona: the bot clears combat rooms **3–6 s faster** than Maciej in every biome (−15 to −25%); miss barely moves it
  (more misses = fewer dodges = slightly faster). Boss fights: crypt −10 s, cinder +4 to +13 s, vault +2 to +18 s, court −40 to −89 s
  (only won fights count, so weaker personas show the King fights they survived).
- Full runs (P0, seeds 201–210, the bot's own picks): 20.0 s per combat room (miss 0) and 20.1 s (miss 0.05) against Maciej's 23.3 s
  (his 4-biome mean): about 14% faster.
- So **"the bot plays 1.5–2× slower than Maciej" is out of date**, for biome mode and for full runs, at least for the Blade on 0.97.54+
  (the longer hits of 0.97.52 are the likely reason; not measured). The limits line in STATUS (D3) and the `botbatch.js` header should drop it
  when this is merged (the header is updated in this night's tools commit).
- Can time enter the fit? **Not yet.** The clear-time gap is a near-constant −4 s that miss does not move; only uptime moves it (uptime 0.6
  lands inside ±3.4 s in every biome), but every persona with uptime < 1 loses the damage / hits fit. Time needs its own knob that slows
  clearing without adding exposure (for example a pause before switching targets); with today's knobs, adding time to the verdict leaves no
  persona that fits.

### Where the fit is thin (why it is not yet a calibrated persona)

1. **Search, not a test:** 11 personas were tried and the one that fits uses a value (0.05) chosen after seeing the grid. The holdout seeds
   confirm it on new seeds, not on new human data.
2. **The band is wide:** 1 SD of 6 runs, while the standard error of Maciej's mean is about SD / √6 (≈ 1.6 damage, 0.13 hits per room). Personas
   between roughly miss 0.03 and 0.07 would probably all pass (not run).
3. **Different errors, same total:** per source (miss 0.05 vs Maciej, damage per combat room) the bot eats far more Brute slams (crypt 1.9 vs 1.1,
   cinder Slag Brute 1.7 vs 0.0 and Elite Slag Brute 3.3 vs 1.0, vault Barkhide Brute 2.2 vs 0.9) and Cinder Thrall death flares (1.2 vs 0.5);
   Maciej takes more Husk contact in the crypt (1.9 vs 0.7). The bot's misses are uniform over telegraphs; his are not. The cinder damage
   (+5 every time) is this mismatch.
4. **Survival differs:** the persona that matches his damage clears 90% of biomes (court 68–83%) and wins 6/10 full runs; Maciej won 6/6.
5. **Attack uptime** (share of fight time attacking) is 0.46–0.57 for every persona even at uptime 1; Maciej's is unknown until his 0.97.56+ runs.

### Bow and Staff (indicative, no verdict; rows approximate)

Maciej's P0 runs on 0.97.20–0.97.23, two per weapon (both won), replayed in biome mode with `--versions 0.97.20,0.97.21,0.97.22,0.97.23`,
seeds 201–205 (10 bot run-biomes per persona and biome). **Picks `labReplayBuild` skipped: 0 of all picks before every stage** (no boon or
augment id of those runs is missing today; counted per run and biome by `botbatch.js`, field `skipped`). The rows are still **approximate**:
the same ids carry other numbers since 0.97.24 (offer rules, passives), the bosses changed in 0.97.54, and the human side is 2 runs per weapon,
so its "1 SD" (bow damage ±1.2, hits ±0.08) is a spread of two values.

| Bow | Crypt | Cinder | Vault | Court |
|---|---|---|---|---|
| Maciej (2 runs) | 0.0 / 0.00 / 24.7 / 75 | 0.6 / 0.08 / 19.9 / 47 | 7.1 / 0.58 / 29.6 / 85 | 0.0 / 0.00 / 17.6 / 109 |
| miss 0 | 3.0 / 0.37 / 22.9 / 75 · 10/10 | 5.6 / 0.47 / 33.2 / 110 · 10/10 | 2.4 / 0.15 / 27.8 / 124 · 10/10 | 1.4 / 0.07 / 19.4 / 106 · 10/10 |
| miss 0.05 | 2.8 / 0.33 / 23.0 / 78 · 10/10 | 9.4 / 0.73 / 33.6 / 108 · 8/10 | 4.3 / 0.32 / 28.0 / 133 · 7/10 | 1.8 / 0.08 / 19.7 / 98 · 9/10 |
| miss 0.1 | 5.2 / 0.53 / 24.3 / 68 · 8/10 | 10.2 / 0.68 / 34.1 / 124 · 6/10 | 5.4 / 0.37 / 28.5 / 123 · 4/10 | 3.5 / 0.15 / 19.1 / 100 · 9/10 |

| Staff | Crypt | Cinder | Vault | Court |
|---|---|---|---|---|
| Maciej (2 runs) | 3.1 / 0.42 / 21.8 / 62 | 3.8 / 0.33 / 23.4 / 60 | 5.0 / 0.33 / 23.7 / 70 | 4.2 / 0.17 / 18.9 / 120 |
| miss 0 | 1.2 / 0.10 / 17.3 / 54 · 10/10 | 0.8 / 0.05 / 22.4 / 75 · 10/10 | 1.1 / 0.10 / 21.1 / 69 · 7/10 | 1.7 / 0.08 / 15.8 / 89 · 10/10 |
| miss 0.05 | 0.7 / 0.07 / 17.3 / 58 · 10/10 | 2.9 / 0.20 / 22.4 / 74 · 9/10 | 1.8 / 0.13 / 20.9 / 66 · 5/10 | 1.7 / 0.08 / 16.0 / 87 · 9/10 |
| miss 0.1 | 1.7 / 0.13 / 17.5 / 53 · 10/10 | 5.4 / 0.33 / 22.7 / 75 · 10/10 | 3.2 / 0.22 / 21.1 / 75 · 3/10 | 4.5 / 0.20 / 16.1 / 87 · 9/10 |

What the rows suggest (not a verdict): with the Bow Maciej took almost nothing outside the vault (0 damage in crypt and court) and the bot
takes more in every biome but the vault, so the bot's Bow kiting is worse than his; it also clears cinder rooms 13 s *slower* (33 vs 20 s),
the one place where the bot is slower than him. With the Staff the bot takes less than he did. Both weapons lose most bot runs at the Thornmother
(vault), not at the King. Measured attack uptime: Bow 0.74–0.95, Staff 0.25–0.29 (the Staff's burst cadence), Blade 0.46–0.57.

### Assessment

A bot with errors **can** match Maciej's damage and hits per biome: miss 0.05 (reaction 0.25, uptime 1) passes the approved test on two seed
sets, and nothing in the prescribed list (miss 0 / 0.1 / 0.2 / 0.3) does. It is a match of averages, not of play: the bot gets hit by other
things than he does, clears rooms faster and dies at the King where he does not.

**Biggest risk for step 3:** step 3 measures *win rate* per Pact point, but the persona is fitted on *damage and hits* and Maciej's win rate is
6/6 (a floor: nothing to calibrate the win side against). The bot's losses come almost all from one place (the King, the steepest column of the
curve) and from its own error mix (Brute slams, death flares). Pact modifiers that change exactly those (Hard Hits on slams, Horde with more
Brutes, Anointed affixes on elites, Wrathful Lords on bosses) would get weights that describe the bot's weak spots, not his. Before step 3:
his next 0.97.56+ runs (uptime, telegraphs dodged, tell-to-hit) to check the persona on fields it was not fitted on, and at least a few human
runs at higher Pact ranks (where he can lose) to check the win side.

## Step 3 result (2026-10-25)

Branch `d3/2026-10-25`, game code 0.97.63 untouched (tools only: `tools/botbatch.js`, `tools/meleesum.py`, described in their headers).
Full tables, grid and metric definitions: [012b-d3-step3-tables.md](012b-d3-step3-tables.md). **Every number below is computed** from
7008 bot runs (headless Chromium) unless marked *guessed*; the cost proposals are judgement and marked as such.

### What was run

- Pilot (computed): 360 full runs (20 seeds × 3 weapons × 2 personas × P0 / Hard Hits III / Wrathful Lords III): ~2 s per run per core at
  2 jobs; win rate at n = 20 has a ±20 pp interval, so the run score (continuous, 0–6) and HP drain carry the weights, not win rate alone.
  Biome mode was not cheaper per useful number (a modifier acts over the whole run, and the Vault defect below is in it too).
- Persona check on Maciej's 0.97.57 runs (Bow P2 and Staff·Glyphs P2, one run each, not used in the step 2 fit), biome mode, 15 seeds per biome:
  expert and m05 "fit" on damage and hits (4/4 Bow, 3/3 Staff) but the test is weak: one human run per biome (threshold borrowed from the Blade
  fit, flagged in `meleesum.py`) and he took 0 damage in most biomes. The win side does **not** fit: the bot clears the Vault (Thornmother) with
  the Bow 4/15, with the Staff 11–12/15; he cleared it both times. A third persona m05u40 (uptime 0.4, Maciej's measured Bow uptime 0.39) was tried
  and fits 1/4 (takes 2–3× his damage or more, clears rooms 4–16 s slower); it was left out of the grid.
- Grid: expert and m05 × Blade (20 Pact sets × 72 seeds) and × Bow / Staff (17 sets × 48 seeds; reduced from 72 to stay near the 5–6 h budget),
  same seeds in every cell, `--check` determinism SAME twice.

### P0 baseline (computed, full runs)

| persona | Blade | Bow | Staff |
|---|---|---|---|
| expert | 88% [78–93], score 5.28 | 29% [18–43], 3.55 | 50% [36–64], 4.30 |
| m05 | 61% [50–72], 4.55 | 15% [7–27], 2.77 | 31% [20–45], 3.65 |

The ranged runs lose mostly at the Vault boss, which Maciej clears: their win rates are a floor set by a bot defect, not a difficulty measure.
Of the 816 runs per ranged cell, 403 (m05 Bow), 458 (expert Bow) and 488 (m05 Staff) end at the Thornmother, and in those fights her roots
deal 74–82% of the damage taken ("root reply" another 9–12%; computed from the per-source damage of the boss room). The bot's root dodge is the defect.

### Weights: run score lost per Pact point (ranks 1 and 3 pooled, ± = 95%; computed)

| modifier (cost) | m05 Blade | m05 Bow | m05 Staff | expert Blade | expert Bow | expert Staff |
|---|---|---|---|---|---|---|
| Hard Hits (1) | −0.43 ±0.10 | −0.16 ±0.11 | −0.25 ±0.12 | −0.11 ±0.06 | −0.13 ±0.11 | −0.34 ±0.14 |
| Relentless (1) | −0.21 ±0.13 | −0.05 ±0.16 | +0.01 ±0.22 | +0.02 ±0.08 | −0.04 ±0.17 | −0.03 ±0.20 |
| Horde (1) | −0.17 ±0.16 | −0.27 ±0.23 | −0.10 ±0.19 | +0.01 ±0.10 | −0.31 ±0.19 | −0.13 ±0.19 |
| Anointed (2) | −0.06 ±0.06 | +0.01 ±0.09 | +0.03 ±0.10 | −0.00 ±0.05 | +0.03 ±0.10 | −0.10 ±0.09 |
| Drought (1) | −0.52 ±0.10 | −0.09 ±0.10 | −0.16 ±0.09 | −0.13 ±0.05 | −0.10 ±0.09 | −0.16 ±0.09 |
| Scarce Gifts (1) | −0.43 ±0.12 | −0.09 ±0.15 | −0.17 ±0.16 | −0.13 ±0.09 | −0.16 ±0.15 | −0.27 ±0.17 |
| Deadline (1) | −0.01 ±0.03 | −0.18 ±0.09 | −0.04 ±0.07 | +0.01 ±0.02 | −0.15 ±0.09 | −0.08 ±0.11 |
| Wrathful Lords (2) | −0.18 ±0.06 | −0.08 ±0.08 | −0.12 ±0.08 | −0.05 ±0.04 | −0.10 ±0.09 | −0.10 ±0.09 |

Win rate per point (m05 Blade, the one cell away from both ceiling and floor): Drought −16.6 ±4.2 pp, Scarce −15.1 ±4.9, Hard Hits −12.5 ±4.3,
Wrathful Lords −5.2 ±2.2, Relentless −5.0 ±5.1, Anointed −1.0 ±2.6, Horde −0.4 ±5.6, Deadline 0.0. Other cells in 012b.

- **Linearity:** rank 1 and rank 3 per point agree in all 48 modifier × cell pairs (|z| ≤ 2.0; computed). Low power: a 2× difference between
  ranks would often pass. Wrathful Lords III adds echoes (a new mechanic), and its per-point loss still matches rank I.
- **Combos are additive** within the noise (Blade, computed): observed log-odds −1.25 / −0.89 / −1.32 (m05) against the sum of singles
  −1.67 / −1.14 / −1.65; the expert cells agree too. So a Pact level is a usable sum, at least up to 9 points.
- **Deadline is ~0 for the Blade bot** because it clears a biome in well under 240 s (rooms ~20 s); with the Bow (rooms ~27 s) it bites.
  Its weight is therefore a weight on clear speed, and the bot clears Blade rooms 15–25% faster than Maciej (step 2): for him Deadline is
  probably dearer than here (*guessed*, direction only).

### Today's costs against the measured weights

Score lost per rank, mean over the 6 cells, divided by the mean of the cost-1 modifiers (= "rank-1-equivalent cost"; computed from the table):
Hard Hits 1.54, Wrathful Lords 1.36, Scarce 1.35, Drought 1.25, Horde 1.05, Deadline 0.49, Relentless 0.32, Anointed 0.19
(m05 alone: 1.52 / 1.37 / 1.25 / 1.39 / 0.98 / 0.42 / 0.45 / 0.07).

Read: the ratio between the strongest and the weakest modifier is 5–8×; integer costs 1 and 2 cannot express it. What the bot data supports:

1. **Anointed (cost 2) gives almost nothing to the bot**: ~0 in 4 of 6 cells, small in m05 Blade (−0.06 ±0.06), real only in expert Staff (−0.10 ±0.09); Anointed III (6 points) leaves expert Blade at 88% and m05 Blade at 57% (P0 61%). At cost 2 it is the cheapest way up the Pact. Maciej's own runs fit
   that (3 wins of 3 at Anointed I), but Anointed is one of the weights the bot fit is weakest on (see below).
2. **Wrathful Lords (cost 2)**: per rank ≈ 1.4 cost-1 modifiers, so cost 2 slightly overpays; within the noise it is defensible.
3. **Hard Hits, Scarce, Drought (cost 1)** cost the bot the most per rank: by the data they are the underpriced ones.
4. **Relentless and Deadline (cost 1)** are weak for the bot; cost 1 is the floor, so they cannot go lower.

**FOR MACIEJ TO DECIDE** (proposals, not built; judgement on computed weights):
- A, minimal: Anointed 2 → 1, nothing else. The clearest finding (4 of 6 cells at ~0, none large). Pact max drops 30 → 27.
- B, rescale to costs 1 / 2: Relentless, Deadline, Anointed = 1; Horde, Drought, Scarce, Lords = 2; Hard Hits = 2 (3 would follow the m05
  Blade cell only). Changes every Pact level and the Ember bonus per point (`emberPerPoint`), so Pact records and Feats would need a reset or a note.
- C, wait: keep the costs until his runs below exist; the bot weights are the most uncertain exactly for Anointed and Horde.
  Recommendation: **C, then A**. B moves too much on a bot that does not match him on the win side.

### HD-004 / decision 011 question 6: does range pay less on the Pact?

No clean answer (computed, interpretation mine):
- Total sensitivity (sum of score/pt × cost × 3 ranks, i.e. all modifiers maxed): m05 Blade −6.8, Bow −2.9, Staff −2.7; expert Blade −1.3,
  Bow −3.1, Staff −4.2. The two personas disagree on the sign of Blade vs range: m05 Blade loses most, expert Blade least (it sits at an 88%
  ceiling, score 5.28 of 6, little room to fall); m05 Bow sits at a 15% floor (dies at the Vault anyway). Both are measurement limits, not balance.
- What is consistent is the **profile**: the Blade pays for sustain (Drought, Scarce, Hard Hits: it takes hits in melee and lives on heals);
  the Bow pays for crowds and time (Horde: drain +1.6 / +0.8 % max HP per room per point, the largest drain anywhere; Deadline −0.15 to −0.18 per
  point, ~0 on the Blade); the Staff sits in between, Hard Hits and Scarce first.
- So "range costs less on the Pact" holds for the m05 persona and for sustain modifiers; it does not hold for Horde and Deadline, where the Bow
  pays more. A per-weapon Pact cost would need the ranged Vault defect fixed first.

### What is uncertain and why

- **Least certain: Hard Hits, Horde, Anointed, Wrathful Lords** (decision 012 "Biggest risk"). The bot dies at different things than Maciej
  (Brute slams, the King, ranged deaths at the Thornmother's roots), and these four act exactly there. Their weights describe the bot's weak spots.
- The fit is on damage and hits, never on wins: Maciej's win side is 8 wins of 8 (Blade 6, Bow 1, Staff·Glyphs 1). Nothing calibrates a loss.
- Bow and Staff: the bot's Vault defect sets their win rates; use the score and the no-Vault columns (012b), and even those are thin (n = 48).
- The Bow persona attacks with uptime 0.86–0.90 against his 0.39 and still fits on damage; the persona that matches his uptime does not fit.
  The bot's Bow plays differently from his, so the Bow weights are the weakest of the three weapons.
- Hub upgrades fixed at `arsenal 1, sorcery 1`; his saves have more. Pact weights at full hub upgrades may be smaller (*guessed*).

### Runs from Maciej that would make this non-preliminary

On 0.97.63 or later (the game is the same as the grid's), base weapons (no variant), exported log (`Export log`):
1. **Blade, P0, 3 runs**: there are no Blade runs with the 0.97.56 calibration fields yet (uptime, telegraphs dodged) to check m05 on fields it was not fitted on.
2. **Blade at a heavy rank, 3 runs each of Drought III and Hard Hits III** (3 points each, the strongest bot weights): the first runs where he can
   lose, so the win side gets any calibration. Bot m05 wins these 8% / 22% (P0 61%); expert 75% / 75% (P0 88%).
3. **Bow and Staff, base, P0, 3 runs each**: his ranged runs so far are 1 Bow (P2) and 1 Staff·Glyphs (P2); a threshold needs at least 3 per weapon.
4. **Anointed III (6 points), 2–3 runs, any weapon**: the bot says it is nearly free; that is the cost-change question A.
Minimum: items 1–3 = 15 runs. With item 4, ~18.

### Next steps (proposed)

- Bot: the ranged deaths at the Thornmother's roots (card HD-050) before any per-weapon weight is trusted.
- After his runs: rerun `--fit` for Bow and Staff with n ≥ 3, compare his Drought III / Hard Hits III results with the bot's, then decide A / B / C.

## Maciej's answer (2026-10-31)

Option A (Anointed 2 -> 1), read from "samo A" (the message said "samo O"; to be confirmed). No range cost (HD-004). See 018.
