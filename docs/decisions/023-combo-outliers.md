# Decision 023 (PROPOSAL): boon combinations that are too strong or do nothing (known issues #15, #19, #52, #63)

**Status (Maciej, 2026-11-02): discussion postponed, nothing changes in the game for now; the findings stay as written.**

Night 2026-11-01, analysis only: no `src/` change, no CONFIG numbers proposed (as asked). **Everything here is FOR MACIEJ TO DECIDE.**
Tool: `tools/combosim.js` (new, read only). Raw export: not committed (re-run: `node tools/combosim.js --seeds 2701,2711,2721 --jobs 1 --out F`,
about 30 min on 2 CPUs; `--defence` for the defensive table).

## Method

- **Scenes** (Lab runs: no save, no Pact record, no playtest log): `warden` = the Warden (biome 1 boss, no armour) and `kiln` = the Kiln Colossus (biome 2 boss:
  valves and armour) for 40 s from the first hit, measured as damage dealt per second on the boss; `crowd` = Cinderworks chamber 5 at Horde 3, measured as
  the room's clear time (dealt per second is capped by how fast waves arrive, so it is not used).
- **Player:** Blade, Bow and Staff bases (no variant, no talent), hub weapons only (Arsenal + Sorcery, no stat upgrades), the `expert` bot, **god mode** so every run
  lasts the full scene (offence only). Seeds 2701 / 2711 / 2721 (3 per cell; same seed = same room and spawns).
- **Builds:** none; every damage-relevant boon alone at Rare with both its augments (18); 17 combinations at Rare (combo boons as given by the Lab, one Attack /
  Special / Dash boon each). 35 builds × 3 weapons × 3 scenes × 3 seeds = 972 runs, 0 page errors.
- **Numbers:** "boss ×" = the geometric mean over 3 weapons × 2 bosses of (build DPS / none DPS); crowd = none clear time / build clear time (> 1 = faster).
  **Synergy** = (combo gain) / (sum of its parts' single gains), per weapon × boss, median and range. All computed. Seed noise of the none rows: ±3-12% (half range
  over 3 seeds), so a boss × inside 0.9-1.1 is noise.

**Limits (read before the table):** the bot plays near-perfectly and never parries; god mode means **Rhythm (Gale Force) is always on** (no damage is ever taken),
and Last Stand / Adrenaline / Defiance never trigger; one room and one boss per biome tested; Rare only (Epic scales tiers ×2.2 vs Common ×1.0); headless Chromium.
Boons that only enable others (Brittle, Kindled Spirit, Frostbite's slow) show ×1.00 alone by design, so synergy against them is inflated: read the total, not the synergy, for those.

## Base DPS (none)

Blade 55 / 65, Bow 40 / 57, Staff 51 / 63 dealt per second on the Warden / Kiln; crowd clear 34.5 / 61.4 / 38.4 s (computed).

## Ranking (boss × = offence against one target; crowd = clear-speed ×)

| # | Build (Rare, both augments) | boss × | crowd × (Bl / Bo / St) | synergy | Mechanism |
|---|---|---|---|---|---|
| 1 | **Frost crit: Frostbite + Brittle (Fracture, Permafrost) + Live Wire (High Voltage, Spark Gap) + Superconductor** | **1.81** | 1.43 / 1.74 / 1.81 | 3.9 (enablers) | A multiplicative chain against slowed foes, and Frostbite keeps nearly everything slowed: crit chance 12% + 25% (Superconductor) = 37%, crit ×2.5 (High Voltage) + 0.6 (Fracture) = ×3.1, then +15% (Brittle). If every hit lands on a slowed foe: 1 + 0.37 × 2.1 = 1.78, × 1.15 = **2.04** (computed from CONFIG); measured 1.81 (slow uptime < 100%). The strongest result tonight, on every weapon and both bosses. |
| 2 | **Fire 4 + Funeral Pyre** (Searing Edge, Blazing Wake, Cinder Burst, Kindled Spirit with Stoke + Fan Flames) | **1.76** | 1.57 / 2.19 / 1.78 | 1.5 | Four Burns with their own source keys stack (`applyBurn`; the strongest counts 100%, each further one 50%, at most 4, STATUS 0.94), Fan Flames keeps them all refreshed, and Kindled Spirit grows with the number of Burns: 30% + 12% × 3 extra Burns = **+66% to every hit on a burning foe** (computed at Rare; Stoke's 12% is not scaled by rarity in CONFIG `boons.aug.stoke`). Pyre adds little on a boss (+1-2%), more in crowds. |
| 3 | **Fire 4** without Pyre | **1.74** | 1.43 / 2.12 / 1.53 | 1.4 | as 2; this is #15's stack: the outlier needs Kindled Spirit + Stoke, not two fire sources alone (see 14). |
| 4 | Thermal Shock (Searing Edge + Glacial Step + Hoarfrost + Brittle + Thermal Shock) | 1.57 | 1.39 / 1.95 / 1.55 | 2.3 (enablers) | Burning + slowed shatters for 25 in 1.5 m every 2 s per foe; Brittle on top. Strong mostly through Searing Edge and the shatter. |
| 5 | Crit without Superconductor (Live Wire + Brittle (Fracture) + Frostbite + Hoarfrost) | 1.56 | 1.41 / 1.01 / 1.45 | 2.3 (enablers) | as 1 without the +25%: Fracture + High Voltage alone give ×1.56. Bow crowd 1.01: one seed cleared in 71.5 s against 63.4 s without boons (per-seed clear times 50-72 s): the Bow's crowd clear time is set by wave pacing more than by damage, so its crowd column is noisy. |
| 6 | Heavy Hand (Sunder, Shockwave) + Live Wire | 1.50 | 1.22 / 2.05 / 1.47 | 0.87 | **Additive**, not a combo problem: the two strongest single boons together (7, 8). |
| 7 | Hollow Mark (Soul Drain) + Heavy Hand + Live Wire | 1.49 | 1.21 / 1.86 / 1.35 | 0.90 | = row 6: Hollow Mark adds nothing measurable (guessed: the bot dashes through a boss rarely; see 16). |
| 8 | Bloodrush (Gale Force + Fleet Foot + Bloodletting + Bloodrush) | 1.46 | 1.56 / 1.73 / 1.29 | 1.0 | Mostly Gale Force (row 10); kill stacks help in crowds only. |
| 9 | Speed (Gale Force (Rhythm) + Updraft (Tailspin) + Fleet Foot) | 1.46 | 1.43 / 1.33 / 1.38 | 0.75 | Attack-speed sources multiply on paper but saturate (animation and wind-ups set a floor): **diminishing**, not runaway. |
| 10 | **Gale Force alone** (Crosswind, Rhythm) | **1.40** | 1.11 / 1.31 / 1.35 | — | **One Rare boon = +40% boss DPS.** +32% attack speed (20% × 1.6) × +20% Rhythm = ×1.58 on paper (computed). Inflated here: in god mode Rhythm never switches off. A human who takes a hit every few seconds gets about ×1.32. Still the strongest single. |
| 11 | **Heavy Hand alone** (Sunder, Shockwave) | **1.37** | 1.28 / 1.95 / 1.23 | — | +25% attack damage × 1.6 = +40% to attacks; Shockwave's splash in crowds (Bow crowd 1.95). |
| 12 | Volt: Static Strike (Forked Bolt, Surge) + Live Wire (Spark Gap, High Voltage) — #19's first example | 1.25 | 1.30 / 1.45 / 1.24 | 0.95 (boss) | **Not confirmed as an outlier.** On one boss chain lightning has nothing to jump to; in the crowd it beats its parts by about +8% (computed from the crowd columns, noisy). Arc Furnace on top: 1.42, also additive. |
| 13 | Sunder on the Kiln's armour — #19's second example | HH: Kiln 1.41 vs Warden 1.40 (Blade) | — | — | **Not confirmed:** Heavy Hand gains the same on the Kiln as on the unarmoured Warden for all three weapons (Bow 1.27 / 1.47, Staff 1.37 / 1.31). Sunder only changes hits on foes with `vuln < 1`; the Kiln's valves are a separate multiplier (`hitMult`). |
| 14 | Fire 2: Searing Edge + Blazing Wake — #15's example | 1.25 | 1.35 / 2.10 / 1.54 | 0.93 | Additive. The "+33%" of #15 is the burn per second; on total DPS it is +25%, the sum of its parts. |
| 15 | Slow stack: Frostbite + Brittle + Hoarfrost (Glacial Edge) | 1.27 | 1.17 / 0.95 / 1.26 | 2.3 (enablers) | Moderate; the slow stack becomes an outlier only with crits (rows 1, 5). |
| 16 | **Do nothing measurable alone** (boss ×, crowd within noise): Soul Drain (Hollow Mark, Wraithwalk) 1.00, Dash Strike 0.99, Glacial Step 1.02, Hoarfrost 1.04, Static Strike 1.06, Fleet Foot 1.06, Blazing Wake 1.07 | ≤ 1.07 | | | Dash boons depend on dashing through foes (the bot dashes to dodge, not to strike; a human may use them more); Static Strike needs crowds; Hoarfrost / Glacial Step are slows (value is safety, not measured here). Brittle, Kindled Spirit and Frostbite are 1.00 alone by design (enablers). |

## Defensive pair (#19's third example): Glacier Skin + Defiance

`--defence`: the crowd room with the `m20` bot (misses 20% of telegraphs, 70% attack uptime), **god off**, full HP, 5 seeds per row. Damage taken in the room (mean):

| Build | Blade | Bow | Staff |
|---|---|---|---|
| none | 64.8 | 75.2 (2 deaths of 5) | 48.4 |
| Ice Ward (Glacier Skin, Chill Aura) | 57.8 | 69.4 | 13.2 |
| Last Stand (Defiance, Adrenaline) | 59.6 | 73.2 (1 death) | 44.6 |
| Glacier Skin + Defiance | 54.6 | 71.8 (1 death) | 13.2 |
| + Vitality + Frozen Heart | 18.6 | 72.0 | 32.0 |

Within noise (per-seed values range 0-119): **the pair is not stronger than Ice Ward alone**; Defiance rarely triggers in one room. Frozen Heart's knockback nova looks
strong for the Blade (−71%) and does nothing for the Bow: 5 seeds of one room, a hint at most. Not evidence of a defensive outlier.

## What this says (proposal, FOR MACIEJ TO DECIDE)

1. **Two real outliers, both multiplicative chains on a status:** the frost crit chain (row 1) and the fire stack with Kindled Spirit + Stoke (rows 2-3). Both are
   ×1.7-1.8 the base DPS from Rare boons on every weapon, more than any pair of independent boons (rows 6-11 are additive). Levers (no numbers): cap the crit
   multiplier stack against slowed foes (Fracture and High Voltage add to the same multiplier), or make Stoke count Burns from different families only, or cap it.
2. **Two single boons are as strong as a combo** (Gale Force with Rhythm, Heavy Hand): +37-40% from one Rare pick. Rhythm's measured value is inflated by god mode;
   Heavy Hand's is not.
3. **#19's named suspects mostly do not show:** Spark Gap + Forked Bolt + Surge is additive on bosses and mildly synergistic in crowds; Sunder does nothing special on
   the Kiln; Glacier Skin + Defiance is within noise. #15's two-source stack is additive; the real fire outlier needs Kindled Spirit + Stoke.
4. **Dead or near-dead alone** (≤ +7% in this test): Soul Drain / Hollow Mark, Dash Strike, Glacial Step, Hoarfrost, Static Strike, Fleet Foot, Blazing Wake. Some are
   safety or crowd tools the test cannot value; Soul Drain + Hollow Mark and Dash Strike look like the weakest offers (a human dashes through foes more than the bot).

Cards on the board (inbox / decide): see the night report.

## Not tested

Epic rarity; variants and talents; Pact affixes; the Court guards (the King's riposte) and parts (the Thornmother's roots); a human's dash and Special usage
(the bot's are not a human's); damage taken with offensive builds (god mode).
