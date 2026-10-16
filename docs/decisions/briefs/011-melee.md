# Brief 011: why melee loses for a live player (2026-10-16, analysis session, no build)

Context: decisions 007 (Blade leech, removed), 008 (Riposte fix, then replaced), 010 (swing armour + reach, Bastion), 009 (feats), 002 (variants,
Polish). Maciej's ideas for later are in `docs/STATUS.md` → Later. This session builds nothing; the council proposes directions, Maciej decides.
Every number is marked **computed** (from the logs or the code, script `tools/meleesum.py`) or **guessed**.

## Maciej's observations (small sample, his words condensed)

- Melee does not work for a live player. Riposte (0.97.49–0.97.51): 63% parries in crowds and he still gets hit, because every foe attacks at its own moment.
  Bastion (0.97.53): 2 deaths on the Warden at Pact 2, "unplayable in this form". The bot shows something else: perfect reflexes, no human reaction time,
  no reading of the situation, no positioning.
- The Blade leech (0.97.48) was removed: it did not touch the core. The plain Blade of 0.97.52 (swing armour ×0.6, hits 88 px / 130°) **has not been played yet**.
- Ranged and magic are too safe: Staff 0.97.53, Pact 2: 22 damage in 24 rooms.

## Data (logs `playtests/*.json`, log 2, from 0.97.20, no bot / Lab, deduplicated by date: 37 runs; `python tools/meleesum.py playtests/*.json`)

### 1. Outcomes (computed)

- Finished runs: **Blade 6 wins / 11 deaths; Bow 4 / 0; Staff 8 / 0.** Every death since 0.97.20 is a Blade death (4 players, P0 and P2 mixed).
- Where the Blade dies: **10 of 11 in a boss fight** (Warden 6, Kiln 3, King 1), 1 in a room (Riposte, a Bulwark at 29 HP).
- The Bastion death on the Warden (run 1) started the fight with **9 HP**: 94 damage in 6 rooms; the boss itself dealt 13.

### 2. Combat rooms per weapon (computed; clear s = mean of cleared rooms; "hit" = rooms with any damage)

| Player | Weapon / build | Pact | Rooms | Clear s | Damage / room | Rooms hit |
|---|---|---|---:|---:|---:|---:|
| Maciej | Blade (to 0.97.47) | 0 | 73 | 25.6 | 12.3 | 52% |
| Maciej | Blade (to 0.97.47) | 2 | 54 | 27.8 | 11.4 | 48% |
| Maciej | Blade · Riposte 0.97.46 | 2 | 6 | 29.1 | 36.0 | 83% |
| Maciej | Blade · Riposte 0.97.49+ (with leech) | 2 | 13 | 30.9 | 20.4 | 77% |
| Maciej | Blade · Bastion 0.97.53 (armour + reach) | 2 | 12 | 25.5 | 11.3 | 75% |
| Maciej | Bow / Volley | 0 / 2 | 48 / 24+24 | 23.0 / 23.4 / 20.4 | 1.9 / 3.5 / 1.5 | 12–25% |
| Maciej | Staff / Glyphs | 0 / 2 | 48 / 30+25 | 21.9 / 23.6 / 23.7 | 4.0 / 1.6 / 1.8 | 13–27% |
| Michał | Blade / Staff | 0 | 36 / 24 | 38.7 / 30.4 | 14.8 / 2.8 | 67% / 17% |
| Michał | Staff · Glyphs | 8 | 24 | 29.3 | 4.9 | 25% |
| friend | Blade | 0 | 30 | 40.5 | 15.6 | 63% |
| friend 2 | Blade / Staff | 0 | 36 / 24 | 22.3 / 20.6 | 19.8 / 4.4 | 72% / 25% |

The Blade takes **3–7× the damage per room** and clears **8–27% slower** for every player. Maciej's Staff 0.97.53, Pact 2: 22 damage in 24 rooms, 22 rooms with 0 (computed; his observation holds).

### 3. Boss fights (computed; damage taken per fight, all players)

| Boss | Blade | Bow | Staff |
|---|---:|---:|---:|
| Warden | 57.0 (n 14) | 11.5 (n 4) | 12.2 (n 8) |
| Kiln | 71.9 (n 10) | 18.8 (n 4) | 25.0 (n 8) |
| Thornmother | 81.6 (n 7) | 30.0 (n 4) | 46.9 (n 8) |
| King | 131.9 (n 7) | 24.0 (n 4) | 52.6 (n 8) |

### 4. The reward is missing (computed)

- Damage dealt per second of room clear (all sources incl. boons; combat rooms): **Maciej Blade 46.5, Bow 54.8, Volley 57.0, Staff 56.7, Glyphs 63.0**;
  Michał Blade 30.9 vs Staff 51.1; friend 2 Blade 59.0 vs Staff 66.8. On paper the Blade combo is ~73 DPS (72 damage in ~0.98 s) vs Bow 45 and Staff 42
  (computed from CONFIG), so the Blade turns ~60% of its paper DPS into damage and the ranged weapons more than 100% (boons, pierce, area).
- Dashes per minute of room clear: **Maciej Blade 32.8 vs Bow 20.6, Staff 20.9; Michał Blade 41.3 vs Staff 22.7.** Two charges refilled one at a time every
  1.2 s cap the steady rate at ~50 per minute (computed, before boons / Quick Dash), so the Blade runs at 66–83% of the cap: it is often out of dashes.

### 5. Where the Blade's damage comes from (computed; classes from the code, 0.97.53)

Classes: **blow** = a directed blow (`hurtPlayer`, a front guard meets it); **shot** = projectile or beam (a guard stops it); **body** = a blast centred on the
attacker's own body, started by being close (`hurtGround`, never guardable); **flare** = a blast or burning ground where a foe died (never guardable);
**ground** = a targeted mark, lob, lane or wave at range (never guardable).

| Weapon | Part | blow | shot | body | flare | ground | **no guard possible** |
|---|---|---:|---:|---:|---:|---:|---:|
| Blade (base, 0.97.20–0.97.47) | rooms (3 225 dmg) | 53% | 11% | 28% | 6% | 1% | **36%** |
| Blade (base) | bosses (3 011) | 43% | 1% | 31% | 4% | 21% | **56%** |
| Blade (base) | all (6 236) | 48% | 6% | 30% | 5% | 11% | **45%** |
| Blade · Bastion | rooms (136) | 27% | 4% | 68% | 0% | 0% | 68% |
| Bow | all (563) | 30% | 9% | 13% | 7% | 40% | 61% |
| Staff | all (1 722) | 46% | 8% | 17% | 3% | 26% | 46% |

- The earlier rough "~44% of Blade damage no parry or shield can catch" **holds: 45% (computed)**. It is 36% in rooms and 56% in boss fights.
- The share is similar for the ranged weapons; the absolute amount is not. Per combat room (Pact 0): Blade **4.1 body + 1.0 flare** vs Bow **0.0 + 0.2**, Staff 0.8 + 0.4.
  The Blade's body-blast damage alone (4.1 / room at P0, 3.7 at P2) is **more than all the damage the Bow takes** (1.9 / 3.5).
- **Ceiling of any guard:** if a guard caught every blow and shot perfectly (impossible), the base Blade would still take ~5.3 per room at P0 and ~4.0 at P2
  (computed), i.e. 1.1–2.8× the Bow's total. A guard alone cannot close the gap.
- Classification caveats: a blow from behind is counted as "blow" but a front shield does not meet it (the log has no hit direction); the Vinelasher
  (vine + bite) and the Kiln's front slam count as blows, the Kiln's beams as shots.

### 6. Which foes and situations (computed; combat rooms, damage from a foe type per 10 kills of that type)

| Foe type | Blade | Bow | Staff |
|---|---:|---:|---:|
| Elite Brute (all biomes) | **127** (994 dmg / 78 kills) | 12 | 19 |
| Sunsworn Champion (duel room) | **330** (231 / 7) | 0 | 95 |
| Vinelasher | 48 | 7 | 0 |
| Dusk Lancer | 27 | 0 | 12 |
| Oathknight | 22 | 0 | 2 |
| Stalker | 19 | 4 | 4 |
| Sporecap | 15 | 4 | 4 |
| Cinder Thrall (incl. its death flare under "flare") | 14 | 3 | 4 |
| Husk | 14 | 3 | 0.6 |
| Bonecaller (shots) | 12 | 4 | 4 |
| Bulwark | 12 | 0 | 0 |
| Brute | 9 | 0 | 0 |
| Swarmer | 1.5 | 0.6 | 0.5 |

- Rooms with an Elite: Blade **22.8** per room vs 12.3 without a Brute / Elite; Bow 3.3 vs 2.2; Staff 5.0 vs 2.0. Rooms with a plain Brute (no Elite): Blade 10.0.
  The Elite (slam + travelling ring, and at Pact 2 the Anointed affixes) is the single worst room situation; plain Brutes are not.
- Boss fights by class per fight: **Warden** Blade 22.7 body (stomp) + 21.9 blow (sweep) + 12.6 ground (leap) vs Bow 8.5 ground, Staff 8.5 ground + 3 body;
  **Kiln** Blade 34.8 body (vent 28) + 11.1 flare (Stokers) vs Bow / Staff ~6; **Thornmother** Blade 35.4 body (thorn ring) vs 5–8;
  **King** Blade 121.3 blow (combo 69, riposte 40) vs Staff 44, Bow 0.
- Warden deaths (6): the sweep landed the killing blow 4 times (a front blow: guardable), the stomp twice (body blast).
- **Crowd size is not the main driver** (proxy: peak foes alive in the room, `perf.ent`): Blade 13.6 / 15.4 / 16.0 damage per room at ≤ 8 / 9–12 / 13+ foes,
  Bow 1.2 / 3.8 / 2.9, Staff 3.8 / 2.1 / 3.1. Hits per room: **Blade 1.09**, Bow 0.21, Staff 0.24; rooms hit by two or more foe types: Blade 22%, Bow 4%, Staff 1%;
  rooms with an HP dip ≥ 30% of max HP: Blade 6%, Bow 0%, Staff 1%. In rooms the Blade loses about one hit (~12 HP) per room: **attrition**.
- **Correction added after round 2 (computed, `meleesum.py` section 2b):** healing doors and the fountain mostly refill that attrition. Median HP at boss
  entry: **Blade 88% of max at P0 (29 fights), 74% at P2 (9)**; Bow and Staff 100%. The Bastion run that reached the Warden with 9 HP is an outlier.
  So the boss fights themselves (57–132 damage per fight against 100–250 max HP) kill the Blade; the rooms add a tax, not the death. Maciej's "everyone attacks at their own moment" is real for parry timing (a one-target window), but the log does not show rooms
  lost to a burst of many hits; it shows a steady hit per room. Caveat: peak foes in the room is not foes around the player; the log has no per-hit context.

### 7. Geometry: the Blade's reach against blasts round a body (computed from CONFIG, centre-to-centre distances, player hurt radius 12)

| Attacker | Blade hits it at ≤ (0.97.52: 88 px + body) | Its blast hurts at < | Band where the Blade hits and the blast misses | Wind-up |
|---|---:|---:|---:|---:|
| Brute (r 24) | 112 (to 0.97.51: 94) | 102 | **10 px** (before 0.97.52: none) | 0.8 s |
| Elite Brute (r 27) | 115 (97) | 102, then a ring to 360 | 13 px (none) + the ring | 0.8 s |
| Warden stomp (r 48) | 136, hit 3: 140 (118) | 135 | **1 px** (hit 3: 5 px) | 0.5 s |
| Kiln vent (r 58) | 146 (128) | 162 | none | 0.6 s |
| Thornmother thorn ring (r 50) | 138 (120) | 162 | none | 0.7 s |
| King spin after a lunge (r 28) | 116 (98) | 132 | none | 0.3 s |
| Thrall death flare (r 13) | 101 (83) | 74 (0.6 s after death) | 27 px | — |

- Every boss and the Brutes have a proximity blast whose radius covers the Blade's whole reach; the config calls the Warden stomp "punishes hugging" and the
  Kiln vent "anti-hug". The Warden's HP was raised because "a face-tanking boon build nearly won" (a bot test).
- **Nothing the Blade does can stop a Brute slam**: the Brute has no `onHit`, so a heavy hit (hit 3 / the lunge, knockback ≥ 400) does not interrupt its wind-up
  (a Husk's wind-up is interrupted). The only answer is to leave, which costs a dash (and another to come back) and the damage uptime.
- A dash cancels a swing at any point (`startDash` clears `p.atk`), so the Blade is not locked in; the limit is dash charges, not commitment.
- Attack tokens already exist, per type only: Swarmers 2 pouncing, Stalkers 2, court foes 2 shared (`courtTurnFree`). Husks, Thralls, Brutes, Bulwarks,
  Lashers and Bonecallers have no shared limit, so their attacks overlap freely.

### 8. The variants that tried to fix it (computed from the logs, n = 1–2 runs each)

- Riposte 0.97.51: 32 of 51 parries (63%) and still **12.7 blow damage per room** (base Blade at P2: 5.0); the parry replaced the lunge + spin
  (the Blade's only gap-closer and area hit), so more foes stayed on the player (guessed mechanism).
- Bastion 0.97.53 (2 runs, 12 rooms): 35 raises, 3 blocks, 2 blocked shots, 4 perfect guards (log `ev`; `PLAYTESTS.md` says 33 raises / 5 perfect guards,
  a small transcription difference); 7 hits taken while swing armour was on. Room damage 11.3 per room, **68% of it from body blasts** (Brute / Elite slams)
  that a shield never meets. The shield had little left to stop.

### 9. The bot (illustration only, never evidence)

Brief 007, 0.97.47, Pact 0, seeds 201–203 (n = 3, noise ±20–30%): the dodging bot wins 3/3 with the Blade (its best weapon), Bow 1/3, Staff 3/3;
the bot that never dodges dies with the Blade at 54–130 s, with Bow / Staff at 147–647 s. The dodging bot hides exactly the Blade's risk:
it reacts in 0.25 s to every wind-up, never runs out of attention, and is not tested on 0.97.52–0.97.53.

## What is not known

- The plain Blade of 0.97.52 (armour + reach) is unplayed; the 10 px band against Brutes and the ×0.6 armour may move rooms a lot or not at all (guessed).
- The log has no per-hit context: direction relative to the aim, attacker distance, foes within 150 px, dash charges left, time since the last swing.
  Without it, "crowd" and "from behind" cannot be measured, only guessed.
- Samples: Riposte and Bastion are 1–2 runs each; Michał and the friends have no ranged-vs-Blade runs at the same Pact; Pact 2 adds Anointed elites.

## Constraints (council README, Maciej)

No easy modes and no hand-holding; attacks readable and fair; side view only; original IP; one HTML file, vanilla JS; Pact 0 = the plain game
(a change to the plain game moves `PACT0_BASE` on purpose and bumps the Weekly ruleset); bot results never decide balance.

## Ideas already on the table (Maciej, STATUS → Later)

Weapon names after the fighting style (melee / ranged / magic); a unique look per variant; third variants: **rogue** (two daggers, a short vanish,
bonus from stealth / from behind), **rain of arrows** (a delayed area Special), **curses** (a DoT other than burn, a summoned demon); after the third
variants, boons that depend on weapon and variant; rename Volley.

## Questions for the council

A. **Diagnosis.** Why does melee lose: the weapon (reach, crowd control, mobility), the foes and rooms (asynchronous attacks, blasts round a body with no
   window to answer), or the fact that range costs nothing? Weigh them with the numbers above.
B. **Directions, not numbers.** 2–3 coherent directions, e.g. melee as its own archetype with its own tools (crowd control, brief untouchability for
   committing, pulling / pushing groups), changes on the foe side that give melee windows meaning and also press on range, or a cost of safety for
   ranged and magic. For each: what it changes, cost in builds, risks, the first small prototype, log gates, how to undo.
C. **The later topics:** style names, third variants (rogue, arrow rain, curses + demon), weapon / variant boons, unique variant looks. Which of these
   helps melee, which is a separate topic?
D. **Bastion:** fix, replace, or withdraw until the archetype is rebuilt? Does the plain 0.97.52 Blade stay to be tested first?
E. **Measuring progress on a live player** when the bot cannot: concrete log numbers as gates, new log fields, a Lab scene a human plays.
