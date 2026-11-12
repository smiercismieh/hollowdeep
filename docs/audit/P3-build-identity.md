# Audit P3: build identity (topics 3 and 4)

Part of the audit HD-088 (`PLAN.md`). Unattended session of 2026-11-11/12 (branch `night/2026-11-11`), game 0.97.89 (no game change).
Evidence tags: `code` (file:line), `computed` (script in `tools/audit/`), `bot` (expert bot, near-perfect dodges), `log` (human exports, n), `doc`, `guessed`.

## 1. Question

(3) What does each of the nine playable variants do that the others do not: verb, range, risk and reward, fantasy, unique mechanic, what its talents add?
Where do two overlap, and which spots are empty? (4) Which boon works for which variant, and how much?

## 2. Method

- Variant rules from code: `src/10b_variants.js:9-15` (the variant lines and long texts), `src/17a_ui_core_hud.js:76-78` (the base weapons' notes),
  `CONFIG.blade`, `CONFIG.bow`, `CONFIG.staff`, `CONFIG.variants` (`src/01_config.js`), talent trees `src/10c_talents.js:9-19`.
- Single-target paper rates from CONFIG timings (`computed`, shown in 3.2).
- `tools/botbatch.js` (unchanged): 9 variants x 20 seeds (301-320), expert bot, Pact 0, hub = weapons only, 600 game seconds per run (about two biomes),
  180 runs; the prediction was committed before the run (STATE.md, commit 6f09790). `tools/audit/p3_kinds.py` -> `data/p3-kinds.md`: damage by hit kind
  (the run log's `dealt`: attack / special / ally / dash / chain / burn / combo), Special uses and dashes per minute, combat-room DPS.
  The raw export (2.6 MB) is not committed; the command is in the script header.
- `tools/audit/p3_boon_matrix.py` -> `data/p3-boon-matrix.md`: boon x variant from the hooks (`src/09_combat.js:6-69`; `boonOnSpecial` is called by every
  variant's Special, `src/10_player.js:437`, `src/10b_variants.js:130, 218, 298, 353, 509, 606, 801`; `specCdMult` on every Special cooldown; `atkSpeedNow`
  in the basic attacks, `src/10_player.js:6` (the Blade combo table that Shade's daggers and the Maul's jab ride), `:181, 201, 281`, `src/10b_variants.js:202, 474`) times the bot's damage mix. First-order arithmetic, not runs
  with each boon taken.
- **Panel: none.** The plan allowed combat, roguelite_fan and systems "if it pays off". The matrix is read from code, and the identity questions are about
  feel, where the council README says personas are weak; the session also lost about 4 h 40 min to a stall, so the cost was not spent.
- **Not done:** augment-level matrix beyond the code's exclusion list; a run with each boon actually taken; any human view (one human run exists on the
  old Shade and none on the reworked Shade or Binder: P1b).

## 3. Findings

### 3.1 Identity matrix (`code`; DPS `computed` from CONFIG, single target, base numbers; bot DPS from `data/p3-kinds.md`)

| Class | Variant | LMB (verb) | RMB (verb) | Range | Risk / reward | Unique mechanic | Paper DPS | Bot room DPS | Talent axes (Attack / Special / Defence or feet) | Human runs (P1) |
|---|---|---|---|---|---|---|---|---|---|---|
| Duelist | Blade | 3-hit combo, hit 3 lunges to reach | lunge, then a spinning burst (r 90) | melee 88-92 px | swing armour x0.6 while swinging; anti-hug boss blasts | swing armour; Special breaks a guard | 73 (20+20+32 per 0.98 s) | 59.5 | reach vs speed / spin shape / armour vs feet | 33 with a result, 19 wins |
| Duelist | Shade | two daggers, 5 slashes a second | vanish + decoy; the ambush swing opens a 1.5 s crit window | melee 76 px | no armour; backstab x1.5, window crits | decoy draws foes; backstab | 75 (15 per 0.2 s) | 58.5 | backstab zone / smoke length / hidden defence or speed | 1 (old Shade, death) |
| Duelist | Maul | tap: jab (14, 82 px); hold: slam (48, r 100) that staggers | Quake: a line of bursts | melee, area | half damage while winding (0.5 s), slow | stagger on full slam | jab 54, slam 58 (area) | 57.1 | wind speed / quake shape / wind armour vs moving | 2 (1 left by Maciej, 1 death by Michał; `p1-human-runs.md` section 2) |
| Ranger | Bow | shot; full draw x2, pierces | fan of 3 arrows | screen | safe at range | charged pierce breaks a guard | 45 (18 per 0.4 s) | 46.0 | draw / fan width / defence vs feet | 10 results, 10 wins |
| Ranger | Volley | quick shots (14 per 0.3 s) that stay planted (6) | recall: arrows fly back through foes | screen | safe; positioning of planted arrows | planted arrows + recall | 47 | 46.6 | close vs through / recall shape / traps vs step | 2 wins |
| Ranger | Downpour | as the Bow | rain on a spot (r 85, 0.6 s delay, 1.2 s) | screen | safe area damage | delayed area at the cursor | 45 + rain | 48.9 | draw / rain shape / defence vs feet | 2 wins |
| Occultist | Staff | bolt bursts (3 x 7), hits build Charge | rune at a spot spends Charge (0.75 s delay) | 320 px rune, bolts mid | safe; Charge to manage | Charge resource | 42 (21 per 0.5 s) | 59.5 | lance vs scatter / rune timing / ward vs strafing | 8 results, 8 wins |
| Occultist | Glyphs | as the Staff | trap runes (max 3) erupt when a foe steps in | mid | safe; placement | traps | 42 + traps | 68.8 | bolts push vs pull / chain vs minefield / warding vs fleet | 3 wins |
| Occultist | Binder | Staff bolts x6/7 | spend all Charge: a demon fights beside you and draws foes | mid | safe; the demon tanks | an ally that draws aggro | 36 + demon | 43.1 | bolt marks / greater demon vs bound strikes / blood bond vs swap | 1 win (before the demon rework) |

Hidden: Bastion (Blade, shield + perfect guard; withdrawn in 0.97.54, `CONFIG.variants.hidden`).

### 3.2 Overlaps and shared parts (`code`)

1. **Three variants change only the RMB:** Downpour "Shoots as the Bow" (`src/10b_variants.js:12`), Binder "Bolts as the Staff" (`:11`), and Glyphs keeps the
   Staff's bolts (its texts name only the RMB, `:15`; its Attack talents change bolts, `src/10c_talents.js:17`). Shade, Maul and Volley have their own LMB. So half of the variants are "the base weapon plus one new button".
2. **A delayed area at a chosen spot is the RMB of three variants and the base Staff:** the Staff's rune (0.75 s delay, r 78+), Downpour's rain (0.6 s, r 85),
   Glyphs' traps (arm 0.6 s, triggered by a step), and the Maul's Quake is a line of the same idea. Four of nine RMBs are ground area denial.
3. **"Foes go for something else" exists twice, in two classes:** Shade's decoy and Binder's demon share one code path (`decoySwap` hands over to `demonSwap`
   for the Binder, `src/10b_variants.js:408-409`).
4. **The Ranger class has one risk profile:** all three are safe at screen range; decision 014 / 011 already warned that Downpour adds safe area damage
   (KNOWN_ISSUES #154, HD-004). The Occultists are mid range and also safe; only the Duelists stand in melee.
5. **Talent trees share one shape:** every tree is Attack / Special / Defence-or-feet x A / B (`TALENT_AXES`, `src/10c_talents.js:20`), so talents
   deepen each variant along the same three axes; they do not add a new verb.

### 3.3 Empty spots (interpretation of 3.1-3.2, not a measurement)

- No **defensive verb** since the Bastion was withdrawn (a guard / parry variant; the Blade's armour is passive).
- No **mobility verb** (a variant built on the dash or on movement).
- No **ranged or magic variant with a melee-range risk** (decision 011's "range has no cost").
- No variant where **the RMB is the main damage** except Glyphs (51% of its damage is Special, `bot`).

### 3.4 Damage mix per variant (`bot`, `data/p3-kinds.md`; 20 runs each, expert, Pact 0, about two biomes)

| | Blade | Shade | Maul | Bow | Volley | Downpour | Staff | Glyphs | Binder |
|---|---|---|---|---|---|---|---|---|---|
| attack share | 80% | 82% | 73% | 81% | 78% | 77% | 55% | 43% | 65% |
| Special share (Binder: demon) | 12% | 10% | 18% | 12% | 15% | 17% | 36% | 51% | 30% |
| combat-room DPS | 59.5 | 58.5 | 57.1 | 46.0 | 46.6 | 48.9 | 59.5 | 68.8 | 43.1 |
| Special uses / min | 12 | 10 | 12 | 16 | 17 | 11 | 14 | 22 | 8 |
| dashes / min | 26 | 25 | 32 | 16 | 10 | 14 | 11 | 9 | 14 |

Prediction check (committed before the run): Blade, Shade, Maul, Bow, Volley (at the edge, 15%), Staff and Glyphs inside the predicted Special
ranges; **Downpour missed** (17% against 20-40%: the rain is a smaller share than predicted); Binder's demon logged as 'ally' (30%), as predicted. The bot spends specials by simple rules (P1a), so the Special shares are the bot's
mix, not a player's. DPS is per combat-room clear time and includes random boons; the P1a bar for a clear-time difference is 20+ seeds for 6-16%: Glyphs'
+16% over the Staff and Binder's -28% are above it at 20 seeds a side; Blade / Shade / Maul (within 4%) are not separable here.

### 3.5 Boon x variant (`computed`, `data/p3-boon-matrix.md`)

- **No dead pair left at the boon level.** Every variant calls `boonOnSpecial` on its Special and uses `specCdMult` and `atkSpeedNow`; Attack on-hit boons
  read kind 'attack', which every variant's LMB deals. Decision 014's dead pairs (Binder x Cinder Burst / Hoarfrost / Reaping) were fixed by 0.97.77 (the
  demon's blows are Special hits, `src/10b_variants.js:629-636`); Reaping's heal from demon kills is capped at 2 per summon (`allyKillOk`).
- **Augment level:** the only exclusion in code is Shockwave (Blade and Bow families incl. the Maul, where it reads "Full slams"; not Volley or Shade; not the Occultists; `src/09d_augments.js:128-130`). Other augments were not
  checked one by one.
- **The value of a boon differs by variant up to about 5x through the damage mix:** Cinder Burst / Reaping (+30% Special damage) = about +3% DPS for Shade,
  +4% for Blade / Bow / Volley, +9-11% for Binder / Staff, +15% for Glyphs; Heavy Hand (+25% attack damage) = +18-20% for the Duelists and Rangers, +11% for
  Glyphs (first order, bot mix). Dash boons scale with dash use (the bot: 9-11 a minute for the Occultists and Volley, 25-32 for the Duelists; a bot habit).
- **Static Strike procs by hit rate:** 0.5 procs/s on the Bow to 1.2 on the Staff family (20% x single-target hits per second); its chain damage is a
  share of the hit (`chainLightning(e, dmg)`), so the damage it adds is proportional to DPS, not to the hit rate. Shade's crit-proc limits (`rogueProcOk`,
  0.97.76) cover Spark Gap and the crit leech, not Static Strike.

## 4. Interpretation

1. **Classes are distinct; variants inside two classes are thin.** (mid) The Duelist trio differs in LMB, RMB and risk (armour / none / wind armour). The Ranger
   and Occultist trios share one range band and one risk profile, and three variants (Downpour; Glyphs and Binder) differ from their base only by the RMB. Thin is not bad: it may be enough for the
   player; whether it is, only play shows.
2. **Ground area at a spot is over-used** (four of nine RMBs), which also makes those variants read alike in a busy room. (mid)
3. **The boon pool is variant-neutral by design and in code; its value is not.** (high for the hooks; mid for the sizes, bot mix) A Special-damage boon is
   about 5x more valuable for Glyphs than for Shade. That is a balance input for HD-023 (boon x variant), not a bug.
4. **Glyphs is the bot's strongest Occultist and Binder its weakest** (Glyphs 68.8 vs Staff 59.5 vs Binder 43.1 DPS per combat room; 20 runs each). (mid for the
   bot; nothing for humans: no human run on the reworked Binder.)
5. **Empty spots are verbs, not numbers:** defence (guard), mobility, a risky ranged variant. (low-mid: a design reading)

What would prove 1-2 wrong: Maciej or Michał telling the Ranger and Occultist variants apart at once in play and naming them by their LMB feel.

## 5. Proposals (not applied; cost S / M / L, risk)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | For HD-023: price Special-damage and attack-damage boons per variant (or accept the 5x spread as variety) with a 60-seed bot check of the four extreme pairs (Glyphs x Cinder / Heavy Hand, Shade x Cinder / Heavy Hand) | S | low |
| B | Give each "RMB-only" variant (Downpour, Glyphs, Binder) one LMB difference, so the variant is felt from the first click | M per variant | mid: new numbers, Pact 0 untouched only if variants only |
| C | When a new variant slot opens: fill a missing verb (guard, mobility, a risky ranged one) rather than a fifth ground area | design | - |
| D | Bot rules for the Shade's vanish, the Binder's demon and Glyphs placement before any balance verdict on them (P1a 3.10) | M | mid: changes later bot numbers |

## 6. FOR MACIEJ TO DECIDE

1. **Thin variants (B):** is "the base weapon plus a new RMB" enough for Downpour, Glyphs and Binder, or should each get an LMB of its own?
2. **Boon value spread (A):** keep one boon pool with a 5x value spread by variant (variety), or price boons per variant?
3. **Missing verbs (C):** should a future variant fill the guard / mobility / risky-ranged gap, and is the Bastion's return on the table?

## 7. Handoff

- **P5 (names):** the names should carry the verbs in 3.1; three variants (Downpour, Glyphs, Binder) are named after their RMB only, which fits 3.2.1. The
  Staff (weapon) vs the Staff family (class) collision is P5's.
- **P4:** variant unlock prices (600 / 1000) buy variants whose value differs (3.4); not a P4 measurement.
- **P8:** cross-cutting with P1b: the variants with the least human data (Shade, Binder) are also the ones the bot plays worst (P1a) and the ones changed last.

# complete
