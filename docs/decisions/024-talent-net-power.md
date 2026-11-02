# Decision 024 (PROPOSAL / MEASUREMENT): net power of the talents, the zero-net check of decision 017 (known issue #160; #165)

**Status (Maciej, 2026-11-02): discussion postponed, nothing changes in the game for now; the findings stay as written.**

Night 2026-11-01, analysis only: no `src/` change, no CONFIG numbers proposed. Full tables with medians and IQRs: `docs/decisions/024-talent-tables.md`. **Conclusions are a ranking and a list of outliers; what to do with them is
FOR MACIEJ TO DECIDE.** Decision 017 asked for "bot pairs A / B / none, boss time-to-kill and room damage within ±5-10%". This is that check.

## Method

- **Tool:** `tools/botbatch.js` (new options tonight: `--variants`, `--src-dates`, `--tal-tier`, `--tal`, `--tal-no-none`; talents are written to the save before the
  run starts, and the run throws if `G.tal` is not what was asked), analysis `tools/talentsum.py`.
- **Biome mode** (`--stage-from maciej`): three of Maciej's logged winning runs replayed from the start of biomes 2, 3 and 4 with their own boons, HP and upgrades,
  played by the `expert` bot to the biome's boss: Blade 2026-10-24 14:26 (0.97.60), Bow 2026-10-24 14:44 (0.97.60), Glyphs 2026-10-24 08:59 (0.97.57). Each class's
  source run is replayed as its base and both its variants (so Shade and Maul use the Blade run's boons, Binder the Glyphs run's). Same Pact for all: Hard Hits 1 +
  Horde 3 (Pact 4). Seeds 301-308. Fresh page per run.
- **Rows:** per variant, none and each talent alone in its tier (`G.tal = [id, null, null]` for tier I). Tier I: 9 variants × 3 rows × 3 biomes × 8 seeds = 648 runs;
  tiers II-III: 9 × 4 talents × 3 × 8 = 864 runs, paired with the same none runs. 0 page errors, 0 talent mismatches.
- **Pairing:** a talent run is paired with the none run of the same variant, source, biome and seed. The first room is the same; runs diverge once the talent changes
  a draw, so the pairing removes the biome / build spread but not the chaos after divergence.
- **Metrics** (per run): clear = mean clear time of its combat rooms (offence); boss = the boss fight's time when the boss died (offence on one target);
  dmg = mean damage taken per combat room (defence); cleared = the biome's boss died. Effect = ratio talent / none of pooled means over pairs, 95% bootstrap
  interval over pairs. `~` = within noise (the interval contains 1, or under 5%).
- **Indices:** offence = geometric mean of none / talent for clear and boss time; defence = none dmg / talent dmg; > 1 = the talent is stronger.
  **Verdict** (a convention of the script, not a balance target): DOMINANT = one index > 1.10 with its interval above 1 and the other not below 0.95;
  WEAK = one < 0.90 with its interval below 1 and the other not above 1.05; DEAD = both inside 0.95-1.05; else trade-off / in band.

## What the numbers are worth (read first)

- **The bot is not a player.** `expert` dodges almost perfectly and never parries or opens the Forge, so damage taken is small (2-9 per room) and zero-inflated:
  the defence ratios have wide intervals (often ×0.4-×2), and a talent that changes how often the bot is committed (shorter swings, no charge) moves them a lot.
  The bot's attack policy (when it charges a bow, holds a wind) is the bot's, not a human's, so talents that change those rules are measured on the bot's habit.
- **Survivorship:** room clear and damage only count rooms the bot finished; boss time only counts kills. A talent that kills the bot earlier loses its worst rooms.
- **Biome 4 was never cleared** (0 of 24 per variant, talent or none): the bot dies in the Vault or at the King at Pact 4 with these builds, so "cleared" only
  compares biomes 2-3. Ranged deaths at the Thornmother (biome 3) include the known bot defect at her roots (HD-050).
- Clears per biome are n = 8 a side: a difference of 3-4 of 8 is not significant (Fisher's exact p ≈ 0.1-0.3, computed); none of tonight's clear differences is.
- One source run per class, one Pact level, Rare-ish real builds from 0.97.57-0.97.60 played on 0.97.81 (picks this build cannot replay are skipped by the Lab).
- Every number is **computed** from these runs unless marked guessed.

## Tier I (648 runs)

Columns: cleared = talent vs none (per biome b2 / b3 / b4); medians [IQR] of the talent runs; ratios talent / none with 95% intervals.

| Variant | Talent | cleared | clear × | boss × | dmg × | offence | defence | verdict |
|---|---|---|---|---|---|---|---|---|
| Blade | Long Edge | 16 vs 16 | 0.99 [0.97, 1.02] ~ | 1.01 [0.95, 1.07] ~ | 0.91 [0.74, 1.13] ~ | 1.00 | 1.10 | in band |
| Blade | Quick Hands | 16 vs 16 | 0.98 [0.95, 1.02] ~ | 0.99 [0.88, 1.11] ~ | **0.66 [0.44, 0.91]** | 1.01 | 1.52 | **DOMINANT (defence)** |
| Shade | Flanker | 16 vs 16 | 1.00 ~ | 0.99 ~ | 0.85 [0.62, 1.16] ~ | 1.01 | 1.18 | in band |
| Shade | Heartseeker | 16 vs 16 | 0.99 ~ | 1.01 ~ | 0.98 ~ | 1.00 | 1.02 | **DEAD (no effect)** |
| Maul | Deep Wind | 16 vs 16 | **1.08 [1.05, 1.11]** | 1.09 [0.99, 1.21] ~ | **2.10 [1.61, 2.68]** | 0.92 | 0.48 | **WEAK** |
| Maul | Quick Wind | 16 vs 16 | 1.01 ~ | 1.03 ~ | 1.14 [0.82, 1.55] ~ | 0.98 | 0.88 | in band |
| Bow | Longshot | 6 vs 11 (b2 6/8, b3 0/3) | **1.14 [1.08, 1.21]** | 1.13 [0.99, 1.27] ~ | **1.72 [1.21, 2.76]** | 0.88 | 0.58 | **WEAK** |
| Bow | Quick Draw | 11 vs 11 | 0.94 [0.90, 0.99] | 0.89 [0.77, 1.06] ~ | 0.72 [0.42, 1.20] ~ | 1.09 | 1.40 | trade-off (leans strong) |
| Volley | Close Quarters | 11 vs 8 | 0.99 ~ | 1.03 ~ | 0.94 ~ | 0.99 | 1.07 | in band |
| Volley | Through-Shot | 8 vs 8 | 1.02 ~ | **1.48 [1.37, 1.60]** | 0.59 [0.35, 0.96] | 0.82 | 1.68 | trade-off: bosses much slower |
| Downpour | Pinning Draw | 14 vs 14 | 1.06 [1.03, 1.10] | 1.13 [1.03, 1.24] | 1.20 ~ | 0.91 | 0.83 | trade-off (leans weak) |
| Downpour | Quick Nock | 11 vs 14 (b3 3/7) | **0.86 [0.84, 0.89]** | **0.76 [0.66, 0.86]** | **0.52 [0.33, 0.85]** | 1.23 | 1.91 | **DOMINANT** (but fewer biome-3 clears) |
| Staff | Lance | 14 vs 13 | **0.82 [0.80, 0.85]** | **0.80 [0.75, 0.84]** | **0.44 [0.26, 0.68]** | 1.24 | 2.27 | **DOMINANT** |
| Staff | Scatter | 13 vs 13 | 1.03 ~ | 0.94 ~ | **0.58 [0.38, 0.91]** | 1.02 | 1.71 | DOMINANT (defence) |
| Glyphs | Drawing Bolts | 12 vs 10 | 1.02 ~ | 1.11 [1.04, 1.19] | 0.71 ~ | 0.94 | 1.40 | trade-off |
| Glyphs | Repelling Bolts | 14 vs 10 (b3 6/2) | 1.07 [1.03, 1.10] | 1.13 [1.06, 1.21] | 0.92 ~ | 0.91 | 1.08 | trade-off (slower, more clears) |
| Binder | Marking Bolts | 10 vs 10 | 1.09 [1.05, 1.13] | 1.15 [1.06, 1.26] | **1.88 [1.19, 2.96]** | 0.89 | 0.53 | **WEAK** |
| Binder | Spike Bolts | 9 vs 10 | 1.07 [1.04, 1.10] | **1.27 [1.15, 1.39]** | **1.68 [1.20, 2.36]** | 0.86 | 0.60 | **WEAK** |

None rows (median clear s / dmg per room / boss s): Blade 22.9 / 9.2 / 73; Shade 23.5 / 5.7 / 65; Maul 26.2 / 8.0 / 99; Bow 30.6 / 5.7 / 111; Volley 27.1 / 3.5 / 78;
Downpour 27.7 / 5.2 / 105; Staff 26.0 / 6.2 / 78; Glyphs 23.7 / 2.3 / 68; Binder 30.8 / 3.7 / 89.

### Mechanisms (computed from CONFIG unless marked)

- **Lance (Staff):** a burst becomes one bolt of 21 with no burst gap, so the cycle drops from 2 × 0.08 + 0.34 = 0.5 s to 0.34 s: **61.8 vs 42 paper DPS (+47%)**,
  plus pierce through every foe (computed). Its cost (one Charge per burst instead of three, a weaker rune) does not show in the bot's numbers. The clearest outlier tonight.
- **Scatter (Staff):** 4 × 5 with no gap: 20 per 0.34 s = 58.8 paper DPS (+40%) inside 302 px (range −33%) (computed); offence lands in band for the bot (it fights at range),
  defence better (guessed: foes die before they close in).
- **Quick Nock (Downpour):** taps every 0.36 s instead of 0.4 (+11% tap DPS) and no charged shot (computed). The measured +23% offence is mostly the bot's habit: it holds
  every shot to a full draw (`14_bot.js`: `lmb` until `chargeTime × 1.04`), which Quick Nock removes, so the bot taps instead (checked in the bot code; a human who taps already gains about 11%). Without the charged shot there is no guard break; biome-3 clears 3 vs 7 of 8 (not significant) point the same way.
- **Through-Shot (Volley):** 14 → 11 per arrow (−21%); pierce is worth nothing on a lone boss, so bosses take 1.48× longer (computed and measured); rooms unchanged.
- **Deep Wind (Maul):** wind 0.5 → 0.8 s with half the wind armour: the bot holds Attack while in reach (`14_bot.js`), so every slam is a full wind: it stands 60% longer exposed with less armour; damage taken ×2.1.
- **Longshot (Bow):** full draw 0.8 → 1.2 s, ×3: the bot holds every shot to a full draw (`14_bot.js`), so it pays the 1.2 s on every shot (a 50% longer cycle for ×1.5 damage = no gain, plus 0.4 s more exposed per shot; computed); rooms 14% slower, damage ×1.7.
- **Marking / Spike Bolts (Binder):** bolt damage down (Marking 6, Spike 5 with pierce 1, before the Binder bolt scale) while the demon's behaviour barely changes for the bot;
  both slower and both take more damage.
- **Quick Hands (Blade):** offence unchanged (hits 1-2: ×1.25 speed, ×0.83 damage = ×1.04 paper DPS, computed); damage taken ×0.66: shorter commitments let the bot
  dodge sooner (guessed).
- **Heartseeker (Shade):** no measurable effect: the bot rarely stands dead behind a foe (backstab zone 140° off facing) (guessed: the bot does not seek the back).

## Tiers II-III (864 runs, paired with the same none runs)

| Variant | Talent (tier) | cleared | clear × | boss × | dmg × | offence | defence | verdict |
|---|---|---|---|---|---|---|---|---|
| Blade | Rooted Spin (II) | 16 vs 16 | **1.09 [1.07, 1.11]** | **1.24 [1.14, 1.35]** | **0.64 [0.51, 0.81]** | 0.86 | 1.55 | trade-off, large both ways |
| Blade | Piercing Lunge (II) | 16 vs 16 | 1.05 [1.02, 1.07] | 1.16 [1.05, 1.29] | 0.82 ~ | 0.91 | 1.22 | trade-off (leans weak on bosses) |
| Blade | Light Feet (III) | 16 vs 16 | 0.98 ~ | 0.98 ~ | 0.94 ~ | 1.02 | 1.07 | in band |
| Blade | Footwork Guard (III) | 16 vs 16 | 1.00 ~ | 0.99 ~ | **1.19 [1.09, 1.32]** | 1.00 | 0.84 | **WEAK** |
| Shade | Thick Smoke (II) | 16 vs 16 | 0.99 ~ | 1.00 ~ | 1.04 ~ | 1.01 | 0.96 | DEAD (see bot note) |
| Shade | Quick Smoke (II) | 16 vs 16 | 1.00 ~ | 1.02 ~ | 1.08 ~ | 0.99 | 0.93 | in band (see bot note) |
| Shade | Smoke Cloak (III) | 16 vs 16 | 1.00 ~ | 1.00 ~ | 1.28 [0.92, 1.77] ~ | 1.00 | 0.78 | in band (see bot note) |
| Shade | Shadow Run (III) | 16 vs 16 | 0.98 ~ | 1.00 ~ | 1.12 ~ | 1.01 | 0.89 | in band (see bot note) |
| Maul | Fault Line (II) | 16 vs 16 | 0.97 ~ | 0.99 ~ | 1.01 ~ | 1.02 | 0.99 | **DEAD (no effect)** |
| Maul | Epicentre (II) | 15 vs 16 | 1.03 ~ | 1.11 [1.02, 1.22] | 0.98 ~ | 0.93 | 1.02 | trade-off (bosses slower) |
| Maul | Anchored Wind (III) | 15 vs 16 | 0.99 ~ | 1.00 ~ | **1.38 [1.09, 1.76]** | 1.00 | 0.72 | **WEAK** |
| Maul | Rolling Wind (III) | 15 vs 16 | 1.02 ~ | 0.92 ~ | **1.36 [1.03, 1.80]** | 1.04 | 0.74 | **WEAK** |
| Bow | Wide Fan (II) | 12 vs 11 | 1.03 ~ | 1.11 [1.00, 1.26] ~ | 1.37 ~ | 0.93 | 0.73 | in band (leans weak) |
| Bow | Tight Fan (II) | 9 vs 11 | 1.02 ~ | 1.02 ~ | **1.50 [1.02, 2.31]** | 0.98 | 0.66 | **WEAK** |
| Bow | Deflecting Draw (III) | 10 vs 11 | 1.04 ~ | **1.38 [1.11, 1.69]** | **1.56 [1.14, 2.29]** | 0.83 | 0.64 | **WEAK** |
| Bow | Skirmisher (III) | 8 vs 11 (b3 0/3) | **1.15 [1.11, 1.19]** | 1.16 ~ | 1.18 ~ | 0.87 | 0.85 | **WEAK** |
| Volley | Focal Recall (II) | 13 vs 8 (b3 5/1) | **0.91 [0.88, 0.94]** | 0.96 ~ | 0.79 ~ | 1.07 | 1.27 | trade-off (leans strong) |
| Volley | Barbed Return (II) | 9 vs 8 | 0.99 ~ | 0.99 ~ | 1.04 ~ | 1.01 | 0.97 | **DEAD (no effect)** |
| Volley | Tripwire (III) | 12 vs 8 | 0.96 ~ | **0.86 [0.75, 0.97]** | 0.86 ~ | 1.10 | 1.16 | trade-off (leans strong) |
| Volley | Arrow Step (III) | 11 vs 8 | 0.97 ~ | 1.01 ~ | 0.71 ~ | 1.01 | 1.41 | in band (defence, noisy) |
| Downpour | Homing Storm (II) | 11 vs 14 | 0.99 ~ | 1.06 ~ | 1.08 ~ | 0.98 | 0.93 | in band |
| Downpour | Long Rain (II) | 12 vs 14 | 1.08 [1.04, 1.11] | 0.96 ~ | 1.25 ~ | 0.98 | 0.80 | in band (leans weak) |
| Downpour | Rain Cloak (III) | 12 vs 14 | 1.02 ~ | 1.10 ~ | 0.69 ~ | 0.95 | 1.44 | in band (defence, noisy) |
| Downpour | Stormrunner (III) | 12 vs 14 | 1.00 ~ | 1.06 ~ | 0.65 ~ | 0.97 | 1.53 | in band (defence, noisy) |
| Staff | Snap Rune (II) | 11 vs 13 | 0.99 ~ | 0.97 ~ | 0.68 ~ | 1.02 | 1.46 | in band (defence, noisy) |
| Staff | Echo Rune (II) | 12 vs 13 | 1.01 ~ | 0.98 ~ | 0.84 ~ | 1.01 | 1.19 | in band |
| Staff | Charge Ward (III) | 16 vs 13 (b3 8/5) | 1.01 ~ | 1.04 ~ | 0.80 [0.66, 1.02] ~ | 0.98 | 1.24 | in band (leans strong) |
| Staff | Strafing Casts (III) | 13 vs 13 | 1.00 ~ | 1.01 ~ | 0.59 [0.31, 1.07] ~ | 0.99 | 1.71 | in band (defence, noisy) |
| Glyphs | Chain Glyphs (II) | 12 vs 10 | 1.00 ~ | 1.04 ~ | 1.07 ~ | 0.98 | 0.93 | in band |
| Glyphs | Mine Field (II) | 14 vs 10 | 1.04 ~ | 1.07 [1.02, 1.13] | 1.28 ~ | 0.95 | 0.78 | in band (leans weak) |
| Glyphs | Warding Glyphs (III) | 12 vs 10 | 1.00 ~ | 0.98 ~ | 0.84 ~ | 1.01 | 1.18 | in band |
| Glyphs | Fleet Glyphs (III) | 15 vs 10 (b3 7/2) | 1.01 ~ | 1.09 [1.01, 1.18] | 0.87 ~ | 0.96 | 1.15 | in band (more clears, see below) |
| Binder | Greater Demon (II) | 11 vs 10 | 1.06 [1.00, 1.11] | 1.00 ~ | 1.36 ~ | 0.97 | 0.73 | in band (leans weak) |
| Binder | Bound Strikes (II) | 10 vs 10 | 1.08 [1.04, 1.11] | 1.06 ~ | **1.84 [1.25, 2.64]** | 0.93 | 0.54 | **WEAK** |
| Binder | Blood Bond (III) | 14 vs 10 (b3 6/2) | 1.01 ~ | 0.99 ~ | **0.75 [0.62, 0.88]** | 1.00 | 1.34 | **DOMINANT (defence)** |
| Binder | Soul Swap (III) | 10 vs 10 | 1.00 ~ | 0.98 ~ | 1.26 ~ | 1.01 | 0.79 | in band |

Clear differences per biome are all inside chance (largest: Fleet Glyphs b3 7 vs 2 of 8, Fisher p ≈ 0.04 two-sided, one of 54 comparisons, so expected
by chance; Blood Bond and Repelling Bolts 6 vs 2, p ≈ 0.13; computed).

### The bot does not play the variants' own mechanics (important for Shade, Binder, Glyphs)

`14_bot.js` has no rule per variant: Shade's vanish is pressed like the Blade's spin (two foes in reach or the target 140-230 px away), the bot never seeks a
foe's back or uses the decoy; the demon and the glyphs are cast by the Staff's rune rule (Charge ≥ 66% or a pack). So **Shade's whole tree (backstab angles, smoke)
measures nothing**, and the Binder / Glyphs talents are measured on a summoner that summons on a timer. A "DEAD" there means "dead for this bot", not dead in play.

## Robustness: tier I with the `m20` bot (324 runs)

Same sources, Pact 4, biomes 2-3, seeds 301-306, the `m20` persona (misses 20% of telegraphs, 70% attack uptime): damage per room is 4-6× the expert's
(16-33), so the defence column is less zero-inflated, but fewer bosses die (boss ratios mostly missing). Computed:

| Talent | expert verdict | m20: clear × / dmg × | m20 verdict | reading |
|---|---|---|---|---|
| Lance | DOMINANT | 0.83 [0.77, 0.90] / 0.65 [0.42, 0.95]; boss 0.77; clears 9 vs 5 | DOMINANT | **holds** |
| Quick Nock | DOMINANT | 0.88 [0.83, 0.93] / 0.60 [0.41, 0.83] | DOMINANT | holds (same full-draw habit in both personas) |
| Deep Wind | WEAK | 1.04 / 1.33 [1.10, 1.64] | WEAK | **holds** |
| Quick Hands | DOMINANT (defence) | 1.01 / 0.97 ~; boss 0.81 ~ | in band | **does not hold**: the expert's defence gain was noise or an expert-only effect |
| Scatter | DOMINANT (defence) | 1.00 / 0.92 ~ | in band | **does not hold** |
| Longshot | WEAK | 1.06 [1.01, 1.12] / 1.05 ~ | in band (leans weak) | weaker |
| Marking / Spike Bolts | WEAK | 1.06 / 0.90 ~; 0.94 / 0.95 ~ | in band | **does not hold** |
| Close Quarters | in band | 1.01 / 0.71 [0.56, 0.88] | DOMINANT (defence) | new, single persona: treat as noise until repeated |
| Flanker | in band | 1.00 / 1.24 [1.06, 1.50]; clears 1 vs 5 | WEAK | new; Shade is not played by the bot (see above) |
| Repelling Bolts | trade-off | 1.07 / 1.38 [1.00, 1.92] | WEAK | leans weak in both |

So the robust outliers of tier I are **Lance (strong), Quick Nock (strong, bot habit) and Deep Wind (weak)**; the defence-only verdicts of the expert run did not
survive a second persona.

## Ranking and outliers (proposal; all 54 talents, tiers I-III)

**Dominant (stronger on one axis, not weaker on the other; the zero-net rule of 017 fails):**
1. **Lance (Staff I):** offence 1.24, defence 2.27. Mechanism computed: +47% paper DPS (no burst gap) plus pierce. The one result that is large, consistent in
   rooms and bosses, and not explained by a bot habit.
2. **Quick Nock (Downpour I):** offence 1.23, defence 1.91, but biome-3 clears 3 vs 7 (noise). Mostly the bot's full-draw habit (see Mechanisms); for a human it is
   about +11% tap DPS for no charged shot. Treat as a bot artifact until a human log says otherwise.
3. **Blood Bond (Binder III):** defence 1.34 [1.14, 1.61], offence unchanged: half of each hit goes to the demon. Expected by design; the cost (demon uptime) does not show
   as offence for this bot.
4. Quick Hands (Blade I) and Scatter (Staff I): defence 1.5-1.7 with offence unchanged for the expert bot, **not confirmed by the `m20` bot** (in band there): noise.

**Weak (losing on one axis without a gain on the other):** Deep Wind (Maul I, damage taken ×2.1), Longshot (Bow I), Marking Bolts and Spike Bolts (Binder I),
Bound Strikes (Binder II, damage ×1.8), Footwork Guard (Blade III), Anchored Wind and Rolling Wind (Maul III), Tight Fan (Bow II), Deflecting Draw and Skirmisher
(Bow III). Common thread: **every talent that lengthens a commitment (wind, draw) or removes armour costs the bot damage and gives no offence back**; the Bow tree is
weak in all three tiers for this bot (it always draws fully, so a longer or slower draw is paid on every shot).

**No measurable effect:** Heartseeker, Thick Smoke (Shade; bot cannot play them), Fault Line (Maul II), Barbed Return (Volley II).

**Large trade-offs that pass as "in band":** Rooted Spin (bosses ×1.24 slower, damage ×0.64) and Through-Shot (bosses ×1.48 slower, rooms unchanged): the average
hides a strong split by target.

**Inside ±5-10% on both axes (the zero-net target met for this bot):** Long Edge, Flanker, Quick Wind, Close Quarters, Light Feet, Quick Smoke, Shadow Run, Homing
Storm, Echo Rune, Chain Glyphs, Warding Glyphs, Soul Swap; most of the rest are within noise on defence.

## Variants (none rows, same builds and seeds; offence and safety of the plain variants)

Clear time per combat room / damage per room / boss time (medians, computed): Blade 22.9 / 9.2 / 73 s; Shade 23.5 / 5.7 / 65 s; Maul 26.2 / 8.0 / 99 s;
Bow 30.6 / 5.7 / 111 s; Volley 27.1 / 3.5 / 78 s; Downpour 27.7 / 5.2 / 105 s; Staff 26.0 / 6.2 / 78 s; Glyphs 23.7 / 2.3 / 68 s; Binder 30.8 / 3.7 / 89 s.
Within a class on the same build: the **Maul's bosses take 1.36× the Blade's** and the **Bow base's 1.42× Volley's** (Downpour 1.34×); Binder rooms are the slowest
of the magic class (×1.18 the Staff). Shade is now at or above the Blade (decision 020's change holds for the bot). These are one build per class at Pact 4;
the night of 2026-10-31 has full-run tables.

## FOR MACIEJ TO DECIDE

1. Lance: keep, or remove its burst-gap advantage (the cost would be a number; not proposed here).
2. The weak list: accept (the bot overrates commitment cost) or plan a human check of Deep Wind, Longshot, Bound Strikes and the Bow tree first.
3. Teach the bot the variants' own mechanics (Shade back / decoy, Binder, Glyphs) before tuning those trees (a tool task, card on the board).
4. Whether "zero net" should be judged per target type (bosses vs rooms), since Rooted Spin and Through-Shot split strongly.
