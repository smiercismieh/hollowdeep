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
