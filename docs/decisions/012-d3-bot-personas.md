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
