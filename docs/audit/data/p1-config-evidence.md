# P1b: evidence grade per system (audit HD-088, topic 8)

Built by reading the sources, not by counting: `tools/audit/p1_evidence_trace.py` lists, per system, the CHANGELOG entries, decisions and
KNOWN_ISSUES rows that mention it, with provenance words marked (reading aid); `tools/audit/p1_exposure.py` (`p1-exposure.md`) counts the human
play each part of the game has seen per version band; number counts per system are from `p1-config-inventory.csv` (1805 numbers in 134 groups,
mapped to 39 systems here; the mapping is in the report, section 3.11).

## Grades (strongest evidence that still holds for today's numbers)

- **H-cal**: a number was set or changed because of a logged human run, and logged human play happened after that change.
- **H-exp**: logged human play went through the system on a band that has today's numbers, but no number was set from it (no complaint is
  weak evidence: it says "not obviously broken for these players", nothing about where the number sits).
- **bot**: a bot result that meets the P1a bar (clear or boss time, 20+ seeds a side, or a `combosim` ratio outside 0.9-1.1).
- **calc**: arithmetic on paper (DPS, an offer simulation), no play.
- **guessed**: written as guessed, "by eye", council medians, or a bot result under the P1a bar (fewer than 20 seeds, or a win count).
- **unknown**: no source says where the number came from.
A system often has two grades: the first is the grade of most of its numbers, the bracket names a part with a different grade.
"Stale" = the system's numbers changed after the last logged human run on it (newest human run in any log: 0.97.74; Maciej's: 0.97.73).

## Table

| # | System (CONFIG groups) | Numbers | Grade | Human exposure (p1-exposure, p1-human-runs) | Last number change and its provenance | Stale | Sources |
|---|---|---|---|---|---|---|---|
| 1 | Player core (`player`, `dash`, `feel`, `classes`) | 33 | H-exp (class stats: guessed, off) | every run (100); hit-stop budget changed 0.97.62 and played in 0.97.62-73 (few runs) | 0.97.62 hit-stop budget 0.07 -> 0 (Maciej's "freezes" impression + bot frame count) | no | CHANGELOG 0.97.62, 0.97.69 |
| 2 | Blade (`blade`) | 45 | H-cal (0.97.48-55: decisions 007 / 010 / 011 from "3-7x the damage per room" in every player's logs; Maciej 0.97.52-55: 8 wins of 8 base Blade) (swing armour x0.6: unmeasured, #122; lunge pad 8 px: guessed) | Blade 33 runs with a result (p1-human-runs 4); 0.97.52-63: 26 Maciej Blade runs, 16 of them short | 0.97.54 lunge-to-reach (guessed) | no | 007, 010, 011; #122; CHANGELOG 0.97.48, 0.97.52, 0.97.54 |
| 3 | Bow (`bow`) | 16 | H-exp (partial charge rule 0.97.73: calc) | 10 results, 10 wins, newest 0.97.74 (Michał) | 0.97.73 partial draw = tap (computed, decision 017 council #158) | slightly (one Maciej run after) | CHANGELOG 0.97.73; 017 |
| 4 | Staff (`staff`) | 23 | calc + guessed bot (bolt 8 -> 7 on a 3-seed bot table, 0.96) | 8 results, 8 wins, newest 0.97.53; no death in any log | 0.96 bolt damage 8 -> 7 (bot, 3 then 6 runs) | no (but unchanged since 0.96) | #22; CHANGELOG 0.96 |
| 5 | F1 foes (husk, bonecaller, brute, elite, swarmer, hexer) | 109 | H-exp | 431 combat rooms in biome 1 across all bands | none recorded with provenance since the 0.6x milestones | no | trace: no provenance lines |
| 6 | Warden (`boss.*`) | 67 | H-exp (bot god-mode times n = 9) | 68 fights, 57 got past (the deaths: early bands and Riposte) | milestone M3 (3000 HP); no later tuning entry found | no | CHANGELOG M3 line; 0.97.02 bot table |
| 7 | Waves (`waves.*`) | 9 | H-exp (first-run wait 0.97.61: by design) | every combat room | 0.97.61 tutorial wait (first run only) | no | CHANGELOG 0.97.61 |
| 8 | Biome scaling and budgets (`biomes`) | 75 | H-exp (biome 3 budget: H-cal at 0.81) | 1323 combat rooms over four biomes | 0.81 biome 3 "a bit thinner" (Maciej's playtest); the per-biome HP / damage multipliers (the Kiln's x1.3, the Thornmother's x1.6 HP) carry no provenance | no | CHANGELOG 0.81, 0.97.00 |
| 9 | Kiln (`kiln`) | 118 | guessed bot (0.97.02: 3 seeds x 3 weapons, god mode) + H-exp (52 fights, 49 past) | Maciej 0.97.02: 41-58 s, 0-53 damage (#39) | 0.97.54 hug-blast trigger 85 -> 68 (fit to the Blade's reach: calc); 0.97.03 Stoker clock 13 -> 12 s, bleed 60 -> 50 after Maciej's playtest (H-cal, small) | no | #39; CHANGELOG 0.97.02, 0.97.03, 0.97.54 |
| 10 | F2 foes (thrall, stoker, flarecaster, bulwark) | 73 | H-exp | 318 combat rooms in biome 2 | Stoker timing bug fixed 0.97.03 (after Maciej's playtest) | no | CHANGELOG 0.97.03 |
| 11 | Thornmother (`thorn`, thornroot, broodpod, thornpetal) | 137 | guessed bot (0.97.04: 9 god-mode runs, "tuned with the bot") + H-exp (48 fights, 48 past) | Maciej 0.97.04: 41 / 39 s against a 51-62 s target (#44): the one human check said "shorter than intended", never acted on | 0.97.05 top root moved (Maciej's playtest, readability) | no | #44; CHANGELOG 0.97.04, 0.97.05 |
| 12 | F3 foes (sporecap, lasher, stalker) | 67 | H-cal at 0.81 (Vinelasher range 330 -> 270, pull 190 -> 135, Stalker cap 2: Maciej's playtest) then H-exp | 292 combat rooms in biome 3 | 0.81 | no | CHANGELOG 0.81 |
| 13 | Court foes (`court`, oathknight, lancer, adept, champion) | 167 | guessed ("by eye", #28; bot 2 seeds) + H-exp (282 combat rooms in biome 4) | Champion duel inside biome 4 | 0.97.00 | no | #28; CHANGELOG 0.97.00 |
| 14 | King (`king`) | 116 | guessed ("by eye", #34; bot 2 seeds per weapon) + H-exp (47 fights, 44 past) | 5 King fights at 0.97.74 (Michał), none after; none by Maciej after 0.97.63 | 0.97.01 (+ echo fixes 0.97.35) | no | #34; CHANGELOG 0.97.01 |
| 15 | Run economy (`run.*`: doors, fountains, Embers, heals) | 24 | guessed (killEmberMult 0.6, Ember doors 40 + 8: decision 005 after Michał's log; bot 4 seeds -9%) (fountain / reward weights: unknown) | every run; Ember income is logged per run | 0.97.40 (decision 005) | no | #107; CHANGELOG 0.97.40 |
| 16 | Boon rarity and offers (`boons.rarities`, tiers, upgrade / replace / reject rules, passives) | 53 | calc (offersim with a pick model fitted in-sample to Maciej's 76 offers of 0.97.20, #66) + H-cal for the rules (0.97.10 Skip, 0.97.16 thin pool, 0.97.22 rarity: all from his logs) | offer logs 0.97.20 onward | 0.97.24 replaceChance 0.5 -> 1 (offersim) | no | #63, #66; CHANGELOG 0.97.16, 0.97.22, 0.97.24 |
| 17 | Boon effects (hoarfrost, updraft, reaping, soul drain, last stand, bloodletting, chain, slow, wake) | 22 | calc (#52: "set from calculations, without human play") | picked in human runs, never measured per boon | 0.97.16 passives cut (offersim + logs) | no | #52; CHANGELOG 0.97.16 |
| 18 | Burn (`boons.burn*`) | 4 | calc (#15: stacking math) + bot (023 combosim: Searing Edge + Blazing Wake x1.25, 4 sources x1.74) | fire builds in human runs, unmeasured | 0.94 burn stacks | no | #15; 023 |
| 19 | Augments (`boons.aug`, `augmentChance`) | 66 | guessed (#19: "checked only by regression tests"); combinations: bot (023 combosim: frost crit chain x1.81) | augments picked in human runs, never measured per augment | 0.95 augmentChance 0.3 -> 0.25 (Maciej's pick) | no | #19, #63; 023 |
| 20 | Combos (`boons.combo`) | 23 | bot (023 combosim, offence on two bosses, 3 seeds per cell, god mode) else guessed | few combos per run (offersim 1.9-2.4) | 0.97.72 doors cut combo frequency (computed, #156) | no | 023; #156 |
| 21 | Boon doors (`boons.doors`) | 4 | calc (offersim, #156) | 1 Maciej run (0.97.72-73) + 6 Michał (0.97.74); real door picks: "not logged yet" (#156) | 0.97.72 | no | #156, #157; 015 |
| 22 | Hub upgrades (`meta.upgrades`, Vigor, Augury, Exile, Purse, Pact gates) | 35 | guessed (#84) with one human counter-signal: Michał bought out the hub plus Augury in 5 runs (#107) | Maciej: "no hub upgrades except weapon unlocks" in his 0.97.45 runs | 0.97.29 (save reset 5) | no | #84, #107 |
| 23 | Forge and Shards (`forge`) | 23 | guessed (#86, decision 001) | Forge used in human runs since 0.97.30; `logsum` prints Shards spent / left | 0.97.40 stock rule (#102) | no | #86 |
| 24 | Pact modifiers (`pact.*` without Lords / affixes) | 23 | guessed (#67; bot 3 weapons x 4 seeds = win counts) with one human counter-signal: Michał won Pact 8 on the first try, faster than Pact 0 (#104) | Maciej: Pact 2 (22 runs), Pact 3 (1); others: Pact 2-9 (12 runs) | 0.97.42 emberPerPoint 0.10 -> 0.05 (Maciej's pick between two proposals) | no | #67, #104; CHANGELOG 0.97.23, 0.97.42 |
| 25 | Wrathful Lords (`pact.lords`) | 26 | guessed (#93) | none logged (no human run at Lords III found) | 0.97.32 | no | #93, #94 |
| 26 | Anointed affixes (`pact.anointed`, `pact.affix`) | 25 | guessed | human runs at Pact 4+ (4 runs, others) may carry Anointed; not checked per affix | 0.97.23 | no | CHANGELOG 0.97.23 |
| 27 | Weekly (`week`) | 31 | guessed (7 "hand-checked" Pact sets) | 1 weekly run | 0.97.36, ruleset bumps since | no | #98, #99 |
| 28 | Goals and Feats (`goals`, `feats`) | 14 | guessed (#97 Tomasz's thresholds; #120 caps) | Feats need Pact 8: one human run qualifies (Michał, Glyphs) | 0.97.50 | no | #97, #120 |
| 29 | Variant unlocks (`variants.unlock`) | 6 | guessed (council medians, 0.97.64) | 0 runs that unlock through the new rule are identifiable | 0.97.64 | n/a | CHANGELOG 0.97.64; 014 |
| 30 | Shade (`variants.rogue`) | 36 | guessed (#165; 0.97.70 combo 12 -> 15 from one god-mode seed at Pact 21 and a 9-seed win count) | 1 run on the old Shade (Michał 0.97.74, death); reworked 0.97.76: none | 0.97.76 rework | **yes** | #147, #165; 020 |
| 31 | Bastion (`variants.bastion`) | 11 | guessed; hidden since 0.97.54 | 2 Maciej runs (0.97.53, 2 deaths) | 0.97.53 | n/a (withdrawn) | #118; 010, 011 |
| 32 | Maul (`variants.maul`) | 34 | guessed (#150: bot 3 seeds) | 1 left (Maciej 0.97.6x), 1 death (Michał 0.97.74) | 0.97.66 (+ aim preview 0.97.79, drawing) | no | #148-#150 |
| 33 | Binder (`variants.summoner`) | 23 | guessed (#153; 0.97.78: 10 seeds per row on damage per room, below the P1a bar) | 1 win (Michał 0.97.74, before the demon rework); reworked 0.97.77-78: none | 0.97.77 bolts 7 -> 6, knockback 140 -> 40 | **yes** | #151, #153, #166, #168; 020 |
| 34 | Downpour (`variants.rain`) | 8 | guessed (#154: bot 3 seeds) | 2 wins (Maciej 0.97.72, Michał 0.97.74) | 0.97.68 | no | #154 |
| 35 | Volley (`variants.volley`) | 10 | guessed (#89) | 2 wins (newest 0.97.54) | 0.97.31 | no | #89 |
| 36 | Glyphs (`variants.glyphs`) | 5 | guessed (#89) | 3 wins incl. Michał's Pact 8 (newest 0.97.57) | 0.97.31 | no | #89, #104 |
| 37 | Talents (`talents.*`) | 136 | guessed (#160) with a bot screen (024: 8 seeds per row, Pact 4; Lance's offence gain holds with a tight interval; the defence labels are candidates, P1a 3.9) | 2 runs carry talents (p1-human-runs 4) | 0.97.74 (all 54), then 0.97.76 (Shade tree: smoke windows) and 0.97.77 (Binder tree: Marking Bolts 6 -> 5, Spike Bolts 6 -> 4) | **yes for 0.97.76-78 (Shade, Binder trees ride the reworks)** | #160; 017, 024 |
| 38 | Ranged caps (`ranged`) | 3 | unknown | every run | not found | no | - |
| 39 | Non-gameplay (`view`, `sim`, `ui`, `perf`, `arena`, `lab`, `audio`, `saveVersion`) | 105 | not graded (no balance role) | - | - | - | - |

## Totals (numbers per grade, by the first grade of each row; rows 38-39 left out)

Computed from the table above (sum of the "Numbers" column per first grade): see the report, section 3.11.

# complete
