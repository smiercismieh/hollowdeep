# Decision 011: melee for a live player (2026-10-16, analysis session)

Brief: `docs/decisions/briefs/011-melee.md` (all numbers, with computed / guessed labels). Script: `tools/meleesum.py` (new; reads the exports,
classes from the code). Council: 7 personas, two rounds. **Nothing was built.** Everything below is a proposal; the choices are in
"FOR MACIEJ TO DECIDE".

## Diagnosis (computed unless marked)

1. **The Blade loses on both axes at once.** It takes 3–7× the damage per combat room of Bow / Staff (Maciej P0: 12.3 vs 1.9 / 4.0; P2: 11.4 vs 3.5 / 1.6)
   and turns less damage per second of clear into kills (Maciej 46.5 vs Bow 54.8, Staff 56.7; paper DPS ~73 vs 45 / 42). Since 0.97.20: Blade 6 wins,
   11 deaths; Bow 4 / 0; Staff 8 / 0. No option should lose on risk and reward together (Tomasz: "a dominated strategy").
2. **The boss fights kill, the rooms tax.** 10 of 11 Blade deaths are in boss fights (Warden 6, Kiln 3, King 1). Damage per boss fight: Warden 57 vs 12,
   Kiln 72 vs 19–25, Thornmother 82 vs 30–47, King 132 vs 24–53. Healing refills the rooms' tax: median HP at boss entry is 88% (P0) / 74% (P2) of max for the
   Blade, 100% for Bow and Staff. (The Bastion run that met the Warden with 9 HP is the exception, not the rule.)
3. **The foes are built against standing close.** Every boss and the Brutes have a blast round their own body whose radius covers the Blade's whole reach
   (band where the Blade hits and the blast misses: Brute 10 px, Warden stomp 1 px, Kiln vent / thorn ring / King spin none). The config calls them
   "punishes hugging" / "anti-hug". A Brute slam cannot be interrupted at all; only heavy hits (hit 3, lunge) interrupt anything, light hits interrupt no foe.
   The only answer is to leave, paid in dashes: the Blade runs at 66–83% of the steady dash cap (Bow / Staff ~42%).
4. **No guard can close the gap.** 45% of the Blade's damage can never be met by a parry or shield (36% in rooms, 56% in boss fights). Even a perfect guard
   would leave 5.3 per room at P0, 1.1–2.8× the Bow's total. Riposte (63% parries, still 12.7 blow damage per room) and Bastion (68% of its room damage from
   body blasts) treated the wrong share. This is why both failed, not the timing windows.
5. **The largest share in rooms is ordinary blows from fast lungers** (base Blade P0: 8.3 of 14.9 per room; Husk wind-up 0.35 s, Thrall 0.3 s, Swarmer
   crouch 0.3 s). Brutes and Elites are 25% (P0) / 41% (P2) of room damage; the Elite Brute is the worst single foe (127 damage per 10 kills vs 12 for the Bow).
6. **Crowd size is a weak driver** (13.6 / 15.4 / 16.0 per room by peak foes ≤ 8 / 9–12 / 13+), and rooms are not lost to bursts (Blade 1.09 hits per room,
   two or more foe types in 22% of rooms). Maciej's "everyone attacks at their own moment" is real for a one-target parry window; the log shows a steady
   hit per room, not many at once. The log cannot see direction or nearby foes (fields proposed below).
7. **Range is free.** Maciej's Staff 0.97.53 P2: 22 damage in 24 rooms, 22 rooms with none. Michał's Glyphs at Pact 8 (4.9 per room) take less than any
   Blade row at Pact 0. True, but it is the third cause: it makes melee look worse; it does not kill the Blade.

Weights (guessed by the council): foes 45–50%, missing reward / dash budget 30%, free range 20–25%.

## What the council said

| Persona | Round 1 first build | Round 2 FINAL (after the moderator's challenge) |
|---|---|---|
| Ola (casual) | heavy hits stagger Brutes | flinch + stagger in one build → edge band → dash refund only if gates fail; tokens no; gate: HP at boss entry |
| Kuba (roguelite) | poise break (bar) | flinch (per-foe resistance) + stagger with a **visible poise bar** on Brutes / Elites → edge band, Warden first; gate: dmg / room ≤ 2× Staff |
| Marta (soulslike) | Brute stagger + boss punish windows | flinch (one per wind-up) + stagger → edge band **+ recovery window** → longer King spin tell; **no dash refund, no i-frames, no tokens**; gate: hits / room ≤ 0.6 |
| Tomasz (systems) | Brute / Elite poise | flinch (per-foe cooldown) + stagger → edge band → measure → dash refund if dashes > 55% of cap; tokens later as an overlap cap; gate ≤ 2.5× Staff, ~36 rooms per weapon |
| Agnieszka (producer) | Brute stagger (S) | plain 0.97.52 first → flinch + stagger (S–M) → edge band (S) → dash refund (S) if needed → punish windows (M) later; plain game changed once per batch; gate: hits / room ≤ 0.6 at P2 over ≥ 24 rooms |
| Rafał (combat) | poise + stagger | flinch (one per wind-up) + stagger → edge band → dash refund if dashes > 60% of cap → range pressure separately; withdrew the King spin flag; gate: blow dmg / room ≤ 4 at P0 |
| Iga (progression) | Brute / Elite stagger | flinch (wearing-off resistance) + stagger → edge band (+ look at King spin) → dash refund if dashes > ~70% of cap; resistance as a later Pact rule "steadfast foes"; gate ≤ 3× Staff |

Round 1 was unanimous on "heavy hits stagger Brutes / Elites". The moderator's challenge (computed): with **all** Brute / Elite damage removed the Blade still
takes 11.2 per room at P0 (Bow 1.9), and the lever does nothing in boss fights. All seven said they had anchored on the cheapest lever (the brief's own
"the Brute has no onHit" line) and moved to light-hit flinch + the edge band. **Caveat on the process:** the personas are subagents reading one brief, so
they share its framing; the move in round 2 came from a moderator's number, not from the personas. Treat the consensus as "no one found a hole", not as proof.

Unanimous (7 of 7): **withdraw Bastion**; **play the plain 0.97.52 Blade first** as the baseline (2–3 runs at P0 and P2); **range pressure later, never in the
same build as a melee change**; no global HP or damage fixes; no meta power; decisions on 1–2 runs are noise.

## Conflicts

1. **Dash refund for committing:** later and conditional (6: thresholds 55% / 60% / ~70% of the dash cap) vs never (Marta: it pays out without reading anything).
2. **Visible poise bar** on Brutes / Elites (Kuba: otherwise the stagger is a hidden rule) vs none for now (Rafał: the edge band answers bosses cheaper; others silent).
3. **Shared attack tokens:** no (6: passive foes are an easy mode in disguise) vs later as a cap on overlapping attacks for types with no limit today (Tomasz).
4. **King spin:** Marta wants a longer tell; Rafał withdrew the flag (the tell starts at the lunge, 0.7 s); Iga: look at it with the edge band.
5. **Order:** rooms first (6) vs a boss change at least as early. The post-round number (deaths are boss fights; HP at boss entry 74–88%) argues for the
   edge band right after flinch. Agnieszka's rule (plain game changed once per batch) and "one lever per build" pull in different directions; they meet if
   both builds sit on one branch, each behind its own CONFIG switch, measured on different log fields (rooms vs boss fights), with `PACT0_BASE` moved once.
6. **Gate ratio:** Blade damage per room ≤ 2× (Kuba), 2.5× (Tomasz), 3× (Iga) the Staff's. This is really the question below: how much riskier may melee stay?

## Directions

### 1. Melee as crowd control: flinch, stagger, edge band (recommended; the council's package)

- **Changes in play:** light Blade hits (1–2) make small foes flinch (Husk, Thrall, Swarmer, Stalker; one flinch per wind-up, a short resistance after it, so
  attack-speed boons cannot stun-lock); heavy hits (hit 3, lunge) stagger a Brute / Elite wind-up (today impossible). Bosses: hug-blast radii set just
  under the Blade's reach so a step back, not a dash, avoids them, while hits from the edge still land; the edge must read on the floor.
  The Blade answers threats by hitting (rooms) and by spacing (bosses) instead of by leaving.
- **Cost:** 2 builds (flinch + stagger S–M, reuses the Husk interrupt; edge band S, CONFIG radii + Codex + the floor rings). Plain game changes: `PACT0_BASE`
  moves once at the end of the batch, Weekly ruleset bumped.
- **Risks:** stun-lock if the resistance is too weak (an easy mode in disguise); ranged weapons with heavy hits (charged arrow, full rune) also stagger
  Brutes (check `heavy` per weapon); the edge band makes bosses easier for anyone who stands close (a Staff player sometimes does); the flinch must be
  visible (a jolt, not a number). Feel cannot be tested headless.
- **First small prototype:** flinch on Husks only + Brute / Elite stagger, behind `CONFIG.blade.flinch.on`, on a branch; Maciej plays a Lab scene and 2 runs.
- **Gates (same Pact, ≥ 3 human runs / ~36 rooms per weapon):** Blade hits per room 1.09 → ≤ 0.6; blow damage per room at P0 8.3 → ≤ 4; Blade damage per room
  ≤ 2.5× Staff (now 3.9× at P0, ~6× at P2); per boss fight ≤ 2× Staff (now Warden 4.7×, Kiln 2.9×, Thornmother 1.7×, King 2.5×); Blade damage per second
  ≥ ranged −10% (now −18%); dashes per minute ≤ 60% of the cap (now 66%). Revert or retune if the Blade's damage per room falls below the Staff's
  (melee became the safest) or Brutes die without ever slamming.
- **Undo:** CONFIG switches (`flinch.on`, stagger, old radii), `git revert`, `PACT0_BASE` back.

### 2. Foe-side windows (larger, after 1 if the gates fail)

- **Changes in play:** after a hug-blast the attacker shows a short, visible recovery where close hits pay (Marta); visible poise bars on Elites and bosses
  (Kuba, Rafał round 1); a cap on overlapping attacks for foe types with no shared limit (Tomasz).
- **Cost:** M–L (every boss and several foes, Codex, telegraphs, tests). **Risks:** bosses easier for everyone; tokens make foes passive; more HUD.
- **First prototype:** the recovery window on the Warden's stomp only. **Gates:** as direction 1, boss fights. **Undo:** CONFIG per boss.

### 3. A cost for safety at range (separate topic, after melee is measured)

- **Changes in play:** foes that close distance on a far player or punish standing still (gap-closers, chargers, marks), so the back line is not free.
- **Cost:** L (new behaviours, several modules). **Risks:** the whole game gets harder without melee getting better; Ola: the Staff must not turn harsh;
  if it ships with a melee change, nobody can tell which change moved the numbers.
- **First prototype:** one foe type that targets the farthest-standing player, in the Lab. **Gates:** Bow / Staff damage per room at P2 up to ~4–6 without
  deaths (guessed). **Undo:** the foe's weight in the wave tables.

Not proposed by anyone but on the table for honesty: **accept the asymmetry** (melee is the hard way, recognised by feats; decision 009 already scales
clean-kill caps 45 / 10 / 15). The council rejected it implicitly; it is Maciej's call whether "harder" is fine as long as it is not "dominated".

## The later topics (question C)

- **Help melee:** weapon / variant boons that reward being close (after the core fix); the rogue variant, only if its vanish answers a body blast and the
  bonus from behind rewards positioning (otherwise it is a third melee kit that dies to the same blasts, and a weaker unlock in the pool, Iga).
- **Separate:** style names (cheap, any time), unique variant looks, renaming Volley.
- **Widen the gap:** rain of arrows and curses + a demon add safe power to range unless direction 3 exists first (Rafał, Ola).
- Recommendation: freeze third variants until direction 1 passes its gates.

## Bastion and the plain Blade (question D)

- **Withdraw Bastion (7 of 7)**: hide the variant (`CONFIG.variants` switch), keep the code. A shield meets the 55% that is guardable at best; in its two
  runs 68% of room damage was body blasts. It can come back as a variant once the base Blade works.
- **Play the plain 0.97.52 Blade first (7 of 7):** swing armour ×0.6 and the 88 px reach are unmeasured; the 10 px band against Brutes may move rooms.
  This is the baseline every gate compares against.

## Measuring a live player (question E)

- Read with `python tools/meleesum.py playtests/*.json` (rooms, bosses, HP at boss entry, classes, foe exposure, crowd).
- Gates: as in direction 1. **Not a gate:** HP at boss entry (already 74–88% median; it does not separate the weapons).
- **Log fields worth a small log-only build (no gameplay change):** per hit taken: attacker distance, angle to the aim (front / side / back), dash charges
  left, foes within 150 px, Blade swing phase, time since the attacker's tell began (Rafał: measures real reaction time). Per flinch / stagger: an `ev` count.
- **Lab:** a fixed scene a human plays (one Elite + 4 Husks; the Warden stage with a fixed build), repeated per weapon and per build, exported like the
  bench. The bot stays out of balance decisions (it dodges with 0.25 s reactions; brief 007's no-dodge bot only shows exposure).
- Confound to keep in mind (Tomasz): new players start on the Blade, so some Blade deaths of Michał and the friends are learning.
- Red flag for the record (Marta, Rafał): the Warden's HP was raised after a bot face-tank test; re-check it when the edge band lands.

## FOR MACIEJ TO DECIDE

1. Play the plain 0.97.52 Blade first (2–3 runs at P0 and P2) before anything is built? (council 7 of 7: yes)
2. Withdraw Bastion now (hidden, code kept)? (7 of 7: yes)
3. The target: may the Blade stay riskier (≤ 2.5–3× the Staff's damage per room) as long as it is not slower and does not die more, or should it be about as safe?
4. Direction 1 as the next batch: flinch + stagger, then the edge band, as two builds on one branch measured on different log fields, `PACT0_BASE` moved once?
   Or strictly one build, one playtest?
5. Dash refund (6 later / 1 never), a visible poise bar (Kuba), the King spin tell (Marta): now, later or never?
6. A cost for range (direction 3): later as its own build, or never (ranged stays the easier style)?
7. Third variants and weapon boons: frozen until direction 1 passes?
8. A log-only build with the per-hit fields first (cheap, changes no gameplay)?

## Maciej's answers

- 2026-10-16 14:47: question 1, **yes**: he plays 2–3 runs with the plain Blade (0.97.53, variant Base = the 0.97.52 Blade) and sends the logs before anything is built.
  The other questions stay open until those runs are read (`python tools/meleesum.py playtests/*.json`).
- 2026-10-21: question 8, **yes, with the next build**: the log-only fields (damage class per hit, damage absorbed by the swing armour, #122) go into the D3 build
  (steps 1–2 of the bot personas, board card HD-011), not into a separate one. The fields must not change gameplay or draw from `G.rng` (the Pact 0 replay stays valid).
- 2026-10-22 (decision session, numbers in "Decision session 2026-10-22" below):
  - question 3, **target A**: the Blade may stay riskier as long as it is **not dominated**: it does not die more, is not slower, HP at boss entry stays
    ≥ 90% (median); damage per room against ranged only as a soft signal (≤ 3×). **Before any further melee build: 2 Blade runs with Drought II**
    (healing ×0.5), to see whether the room tax still heals away when healing is cut. The ≤ 2.5× gate of direction 1 is dropped as a hard gate.
  - King's riposte: **wait for D3** (no number change now); ask the D3 thread for one more log-only field per hit taken: dash charges left at that moment.
  - question 4: **one lever, one build, chosen after D3** (per-hit damage class: Brute slam vs contact, court riposte vs cut) and the Drought runs.
    Light-hit flinch goes to the end of the queue (it now targets 19% of room damage).
  - question 5: King spin tell **no** (closed; reopens only if D3 shows short tell-to-hit times on the spin); visible poise bar **only together with a stagger**
    (a tell on the foe first, a bar on elites only if that is not enough); dash refund **never**.
  - question 6 (HD-004): **decide after D3 step 3** (Pact modifier weights per weapon); never in the same build as a melee change.
  - question 7: third variants and weapon boons **frozen until the melee decision after D3** (the condition "until direction 1 passes" is replaced, since target A
    replaced those gates). Style names, variant looks and renaming Volley stay independent.
  - HD-002: **#121 no floor marker** (closed: the band works without it, vent 14 / ring 39 damage in 6 fights each); **#122 after D3**: a clearer armour tell
    if the armour absorbs a meaningful amount (guessed threshold > 20 HP per run), otherwise rather remove the armour than show it.

## Baseline: the plain 0.97.52 Blade (Maciej, 2026-10-17, 2 runs; `playtests/2026-10-17-maciej.json`)

Two wins on 0.97.53, variant Base, Arsenal + Sorcery only: **Pact 0 16:23** and **Pact 2 14:05** (his fastest Blade run; earlier Blade P2 win 21:14).
Maciej: "better than it was". Computed with `meleesum.py` (Maciej's runs only); n = 2, so every number here is a direction, not a result.

| Maciej, combat rooms | old Blade (to 0.97.47) P0 / P2 | **0.97.52 Blade** P0 / P2 | Bow P0 / P2 | Staff P0 / P2 |
|---|---|---|---|---|
| damage per room | 12.3 / 11.4 | **10.0 / 7.8** | 1.9 / 2.5 | 4.0 / 1.7 |
| hits per room | 0.86 / 0.83 | **0.83 / 0.62** | 0.17 / 0.23 | 0.31 / 0.15 |
| blow damage per room | 6.7 / 5.0 | **4.7 / 3.3** | 1.5 / 1.1 | 2.6 / 0.7 |
| body + flare per room | 4.6 / 4.0 | **2.2 / 2.0** | 0.2 / 0.8 | 1.1 / 0.3 |
| Brute + Elite per room | 3.1 / 3.7 | **1.4 / 1.9** | 0.0 / 0.7 | 0.0 / 0.3 |
| clear s per room | 25.6 / 27.8 | **22.7 / 20.6** | 23.0 / 23.4 | 21.9 / 23.6 |
| damage dealt per second of clear | 49.9 / 42.2 | **56.5 / 68.5** | 53.2 / 57.5 | 59.7 / 57.1 |
| dashes per minute (cap ~50) | 32.5 / 33.2 | **35.6 / 33.2** | 18.9 / 23.4 | 22.1 / 19.0 |

Boss fights, damage per fight (all players for the old rows): Warden **0** (old Blade 57, Staff 12), Kiln **29** (72, Staff 25), Thornmother **20** (82, Staff 47),
King **54** (132, Staff 53). HP at boss entry: 100% median (8 fights). Swing armour: **21 of 45 hits** taken in the two runs landed during a swing
(`ev.armored`); the log does not store the armoured damage, so the saving is estimated at ~75–100 HP per run (guessed: armoured hits at the
average hit size, ×0.6 instead of ×1). Maciej did not notice the rim at all.

Gates of direction 1 against this baseline: Blade damage per room ≤ 2.5× Staff: **met at P0 (2.5×), not at P2 (4.6×)**; hits per room ≤ 0.6:
**almost at P2 (0.62), not at P0 (0.83)**; blow damage per room ≤ 4 at P0: **not quite (4.7)**; per boss fight ≤ 2× Staff: **met for all four**;
damage per second ≥ ranged −10%: **met** (now equal or higher); dashes ≤ 60% of the cap: **not met (66–71%)**.

Caveats: 2 runs; Maciej has played the Blade more than any weapon this week (learning); the ranged rows come from 0.97.46–0.97.53, other boons;
the reach and the armour shipped together, so their effects cannot be separated.

### Maciej's observation: the Kiln, holding LMB walks you under the boss (computed from the code)

- Hit 3 of the combo lunges 46 px along the aim (`CONFIG.blade.combo[2].lunge`). `startAttack` cancels the lunge only when a foe's body is within
  `p.r + e.r + 14` in front, i.e. at body contact, not at weapon reach. Holding LMB therefore walks the player in by ~46 px per combo (~1 s)
  until contact: Kiln from the edge of reach (146) to ~86 px in about two combos.
- The bosses choose their hug-blast by centre distance: **Warden stomp at < 113** (Blade reach 136: a 23 px band where the stomp is never chosen),
  **Kiln vent at < 143** (reach 146: 3 px), **Thornmother ring at < 160** (reach 138: none). Brutes start a slam at < 138, Elites at < 146
  (reach 112 / 115: none). The lunge erases the Warden's band and the Kiln's 3 px; standing still at the tip of the sword is possible only if
  the player releases LMB before hit 3.
- So the boss fight becomes harder through the player's own weapon, not through the boss (Maciej: "not a bug, but exactly what makes this fight
  hard"). His Elite Brute report is the same mechanism: the combo carries him into the slam, and the only exit is a dash back.

### Revised recommendation (not decided)

1. **Hit 3 lunges only up to reach** (stop when a foe is already inside the swing's `range + e.r` in the aim arc, not at body contact). Blade only,
   cost S, plain game changes (`PACT0_BASE`, Weekly ruleset). It turns the existing Warden band into a real choice and is the precondition for any
   edge band.
2. **Edge band by trigger, not by radius:** move the hug-blast choice distances (Kiln vent, Thornmother ring; Elite slam start) just inside the
   Blade's reach, keep the blast radii. A player at the tip of the sword is never answered with a blast; one who steps in is. Cost S, CONFIG only.
3. Light-hit flinch stays the room lever, after 1–2 are measured (rooms improved most where body blasts were: −52% body + flare, while blow damage fell
   −30% at P0, −34% at P2).
4. Bastion: still withdraw. More runs at P0 and P2 (≥ 3 each) with the next build before any further step.
- 2026-10-17 18:04: "go with the recommendations" → built **0.97.54** on a branch (moves `PACT0_BASE`): (1) hit 3 lunges only to reach,
  (2) Kiln vent / Thornmother ring chosen inside the Blade's reach (triggers 85 / 110 → 68, radii kept; Brute / Elite unchanged),
  (4) Bastion withdrawn (hidden). Light-hit flinch (3) waits for the 0.97.54 runs. Open: an armour tell, a floor marker for the band (#121, #122).

## 0.97.54 results (Maciej, 2026-10-17, 4 wins: 3 at P0, 1 at P2; computed, Maciej's runs only)

| Maciej, combat rooms | old Blade P0 | 0.97.53 P0 (1 run) | **0.97.54 P0 (3 runs)** | Bow P0 | Staff P0 |
|---|---|---|---|---|---|
| damage per room | 12.3 | 10.0 | **8.7** | 1.9 | 4.0 |
| hits per room | 0.86 | 0.83 | **0.60** | 0.17 | 0.31 |
| blow damage per room | 6.7 | 4.7 | **3.2** | 1.5 | 2.6 |
| body + flare per room | 4.6 | 2.2 | **4.3** (Sporecap 95, Elite Barkhide 91 of 96 rooms' total) | 0.2 | 1.1 |
| clear s per room | 25.6 | 22.7 | **22.5** | 23.0 | 21.9 |
| dealt per second | 49.9 | 56.5 | **55.8** | 53.2 | 59.7 |
| dashes per minute (cap ~50) | 32.5 | 35.6 | **36.6** | 18.9 | 22.1 |

- Hug blasts (all 4 runs): **Kiln vent damage 0** (13 + 5 vent wind-ups, so he still stepped in and got out); thorn ring 24 in 3 P0 runs (old Blade P0: 117 in 4);
  Warden stomp 52 in 3 P0 runs (old 96 in 4). Boss damage per fight at P0: Warden 31, Kiln 35, Thornmother 38, King 63 (all players' Staff: 12 / 25 / 47 / 53).
- Gates (direction 1) at P0: damage per room 2.2× Staff (≤ 2.5 **met**), hits 0.60 (≤ 0.6 **met**), blow 3.2 (≤ 4 **met**), boss fights ≤ 2× Staff **met except the Warden (2.6×)**,
  damage per second **met**, dashes 73% of the cap (≤ 60% **not met**).
- P2, one run: 10.7 per room (Staff 1.7), King 255 damage in 249 s (his riposte 132: hits into the King's guard). Not enough to judge P2.
- Maciej: enough Blade runs for now. Open for the next melee step: the King's guard / riposte against melee, the Sporecap cloud (the largest body-class source in the Vault), dash budget.

## Pact 2 on 0.97.54+ (Maciej, 3 wins: 0.97.54 and 2× 0.97.55, 2026-10-17/18; computed)

- Rooms: **8.4 damage / 0.67 hits per room** (old Blade P2 11.4 / 0.83; Staff P2 1.7 / 0.15, Bow 2.5 / 0.23), blow 4.0, body + flare 3.6, clear 24.0 s (Staff 23.6),
  dealt 53.3 per second (Staff 57.1), dashes 39.9 per minute (80% of the cap). Damage per room is 4.9× the Staff's: the P0 gate (≤ 2.5×) is not met at P2.
- Bosses per fight: Warden 46 (the sweep landed 2×30 in both 0.97.55 runs), Kiln 20 (vent 14 in one run), Thornmother 34 (Staff 36), **King 141**.
  At the King **his riposte dealt 208 of the 423 damage** in the three fights (combo 97, rend 76, pillars 26); Staff's King riposte in 5 P2 runs: 31.
  The King's guard + riposte is now the largest Blade-specific boss source, followed by the Warden's sweep.

## Decision session 2026-10-22 (computed from `playtests/*.json` with `tools/meleesum.py` and per-run / per-attack cuts; no build)

Maciej's runs only unless marked. "Blade 54+" = plain Blade on 0.97.54–0.97.55: 6 wins (3 at P0, 3 at P2), 144 combat rooms, 6 fights per boss.
"Ranged" = Maciej's full Bow / Staff runs since 0.97.20 (with variants): 8 wins, 199 combat rooms.

**Corrections to the sections above**
- Every P2 run of these batches is **Anointed I only** (elite affixes). For the bosses P0 and P2 are the same game, so the P0 / P2 split is noise, not a Pact effect.
- "Rooms 4.9× the Staff at P2" rests on **one** full Staff P2 run (0.9 per room). Pooled instead: Blade 54+ **8.6 per room** (per-run 5.0–10.7 at the same Pact),
  ranged 2.5; ratio **3.5×, 90% interval ~2.5–5.0×** (bootstrap over runs; vs Staff alone 3.2×, 2.1–5.7×).
- "Staff's King riposte in 5 P2 runs: 31": 3 King fights at P2 (31 in one of them).
- The King's riposte did not grow: old Blade ~40 per fight (n 7), Blade 54+ ~50 (n 6). What fell is the rest (his combo 65 → 27 per fight).

**Bosses (damage per fight, Blade 54+ vs Staff, all players' Staff)**: Warden 38 vs 12 (sweep 138 of 230), Kiln 28 vs 23, Thornmother 36 vs 49, King 102 vs 52.
King without his riposte: 52 vs 45, so the whole King gap is the riposte. Vent 14 damage in 6 fights, thorn ring 39 (old Blade 228 in 7): the 0.97.54 band works
without a floor marker.

**Rooms by source (Blade 54+, share of 1 237 damage)**: court guard foes (Oathknight, Champion, Lancer, Adept) **31%** (2.65 per room, though the court is a
quarter of the rooms); Brutes and Elites 28% (2.44); small fast foes (Husk, Thrall, Swarmer, Stalker) **19%** (1.65); Sporecap / Vinelasher 14% (1.20).
Blade : ranged per biome: crypt 4.5×, Cinderworks 2.1×, Vault 2.8×, **Court 5.3×**. A perfect light-hit flinch would cap at about −1.65 per room (to ~6.9, 2.8×).

**King's riposte, mechanism (code: `16r_boss_king.js` hitMult, `CONFIG.king.guard`)**: any front hit into the raised guard within 280 px starts it, with any weapon;
the thrust covers 170 px after a 0.30 s wind-up (shorter from phase 3, `bossT`). Riposte states per fight: Blade ~8, Staff P0 ~7, Bow ~2.5, so the Staff provokes it
almost as often; the difference is the landing: Blade **9 hits of 47** riposte states (19%), Staff 2 of ~30, Bow 0. One hit ~35–38 damage. Only the Blade's Special
breaks the guard; the Bow's charged shot (heavy) does too, the Blade's hit 3 (heavy) does not, although the CONFIG comment says "heavy hits break the stance"
(KNOWN_ISSUES #127). The court's Oathknight and Champion share the mechanism (`courtGuardBlocks`); the log cannot yet split their damage into riposte vs cut.
Number options kept for later, inside the accepted King design: R2 riposte wind-up 0.30 → 0.40 s (fairer reaction window for anyone close), R3 riposte damage
26 → 18 (smaller penalty, same readability).

**Dash use (per minute of clear, cap ~50)**: old Blade 32.5, Blade 54+ P0 36.6, P2 39.6 (73% / 79%), ranged ~15–22. Dash use rose as damage fell: the Blade now pays
for safety in dashes, not HP. Whether an empty dash ever cost a hit is not in the log (the requested D3 field). The "≤ 60% of the cap" gate is guessed and is not
used under target A; a dash refund is off the table (Maciej: never).

**Target A against the data today**: deaths 0 in 8 Blade runs on 0.97.52+, clear 22.5–24 s per room (ranged 22–24), HP at boss entry 97–99% median (32 fights): met.
Not known: anything above Pact 2 with the changed Blade (hence the Drought check), and Maciej's ranged weapons above P2 (one Michał Glyphs run at P8: 4.9 per room).

**What waits for which data**

| Question | Waits for |
|---|---|
| melee lever (stagger Brutes / court guard numbers / flinch) | D3 per-hit class + 2 Blade runs with Drought II |
| King's riposte (R1 now; R2 / R3 as number options) | D3 fields: time since tell, dash charges at the hit |
| armour tell or removal (#122) | D3 armoured damage amount |
| cost for range (HD-004) | D3 step 3 (Pact weights per weapon; the bot under-reads Pact cost because it dodges almost perfectly) |
| third variants | the melee decision after D3 |

Council: not used; no question in this session was contested enough to need it. No brief was written: nothing is ready to build before D3.

## Maciej's answer (2026-10-31)

Closed without a further melee build (HD-001): "balanced enough for now". See 018.
