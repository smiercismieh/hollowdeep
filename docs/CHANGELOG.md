# Hollowdeep: changelog

Newest first. Versions: 0.1–0.5 = milestones M1–M5, 0.6x = biome 2 steps. From 0.97 three-part versions (Maciej): 0.97.x = biome 4 and the final boss, 0.98.x = balance, 0.99.x = polish, 1.0 = the final build.

## 0.97.94 (2026-12-24: HD-098, the Cinderworks' own rooms; Maciej's picks in three mockups and one prototype)
- 06: `CINDER_TEMPLATES`: four layouts of 1-4 of today's 84 x 56 blocks (Diagonal, Flanks, Center Post, Four Corners) instead of the four shared
  with the crypt and the Vault; each names its `vents`. `BIOME_TEMPLATES` picks the list per biome.
- 13c (new): steam nozzles in the walls, `CONFIG.cinder.vents`. While foes are in the room one nozzle at a time warns along its lane (1.1 s), then blows
  (0.6 s): 14 damage to the player before the biome's multiplier (`hurtGround`, src `Steam nozzle`), 45 to foes (`envDamage`), once per blow. Side lanes
  460 px, back wall 300 px. A warning is dropped when the room is won. Log events `steamFoe` / `steamKill`.
- 16x (new): the lane telegraph, the nozzles, thin steam over the bodies. Those rooms have cooled seams instead of glowing magma and no decorative grates.
- 14: the bot leaves a lane sideways (personas can miss it like any telegraph). Codex: the Biomes cards of the Cinderworks and the court say what the room does.
- `CONFIG.week.ruleset` 10. `PACT0_BASE` stays 0.97.72: the replay never leaves the crypt (checked), so it proves that the crypt is unchanged (#192).
- Regression: one check for the layouts, the nozzles and the bot.
- Bot, biome 2 replayed from Maciej's logged runs, 0.97.93 -> 0.97.94, same seeds, mean paired difference with a 95% interval, damage per combat room and
  clear time (s). expert = perfect reads, m30 = misses 30% of telegraphs, attacks 80% of the time:

  | | runs (logged runs) | damage | clear |
  |---|---|---|---|
  | Blade expert | 48 (6) | 3.3 -> 5.1 (+1.8 ±1.2) | 19.7 -> 19.2 (-0.4 ±0.4) |
  | Blade m30 | 48 (6) | 21.0 -> 22.7 (+1.8 ±2.2) | 19.4 -> 18.7 (-0.6 ±0.5) |
  | Bow expert | 48 (3) | 3.8 -> 4.4 (+0.6 ±1.6) | 27.6 -> 24.6 (-3.0 ±1.2) |
  | Bow m30 | 48 (3) | 15.6 -> 16.4 (+0.7 ±2.7) | 31.4 -> 28.0 (-3.3 ±1.3) |
  | Staff expert | 16 (1) | 3.0 -> 3.6 (+0.6 ±2.4) | 25.2 -> 23.0 (-2.1 ±1.5) |
  | Staff m30 | 16 (1) | 10.6 -> 15.8 (+5.2 ±4.5) | 25.6 -> 23.7 (-1.9 ±1.4) |

## 0.97.93 (night 2026-11-18: audit P2 proposal B, the night's own addition under Maciej's "add topics if you see them")
- Calibration log (07g): `ov[n]` per room = hits taken while n other telegraphs (other foes, n capped at 3) were in their wind-up or had ended it
  up to `CALIB.overlap` 0.5 s before (guessed). Turns #37 ("too much red in F2-F3") and #93 / #94 (Lords III echoes on top of a boss attack) into
  a count. Log only: no G field, no `G.rng` draw.
- `tools/logsum.py`: HITS BY OVERLAP per biome (rooms / boss), human runs only.
- Regression: the calibration check also asserts one `ov` count per hit.

## 0.97.92 (night 2026-11-18: #155, decision 027 Q6, #138)
- 17c: the upgrade door's offer is titled "Choose an Upgrade" (#155; Maciej 2026-10-26: a copy change, no prototype, with another task; the
  wording is the night's pick). Regression: the boon-door check captures the drawn title.
- `--balance` (tests): every run in its own fresh page; the first row is replayed after the table and must match (audit P1a: in one shared
  page only the first run repeated, 1 of 18; resetting `Bot.rng` fixed half; a second leak was never found, so the leak is avoided, not fixed).
  The header line says n = 3 per cell is a smoke test.
- Tests: the Lab check starts its stages with fixed seeds (#138).

## 0.97.91 (night 2026-11-18: HD-089, the riposte measurement; Maciej 2026-11-18: decision 027 Q15 = measure first)
- Calibration log (07g): `rp` rows per room, one per riposte of the King (K), an Oathknight (O) or the Champion (C): `[who, phase, guard s,
  press s, held, swing s, kind, hit, dash, wind s]` (field list in the 07g header). Read from foe states in `Calib.tick` (guard -> riposte_w), so
  the foes' code is untouched; the press time comes from `Calib.press` in `pressBind` (03_input, human input only: the bot's rows have
  press / held null). State in WeakMaps and the Calib object, nothing on G, the player or a foe; no `G.rng` draw (Pact 0 replay holds).
- `tools/logsum.py`: a RIPOSTES block (per foe: n, hit share, dashes, guard-age median; human rows bucketed by press time: before the guard,
  0-0.2 s, 0.2-0.35 s, >= 0.35 s, and held strings). The audit P2 test: mostly >= 0.35 s = greed; many before 0.2 s = committed before readable.
- The Lab drill is the existing Lab stage at the King (biome 4, boss): a Lab play run logs the same rows to the Lab log. No new Lab screen
  (a UI change would need the mockup / prototype steps). Regression: a parried Oathknight blow writes one row with the right numbers.

## 0.97.90 (night 2026-11-18: HD-008 Anointed 2 -> 1, KNOWN_ISSUES #182-#185, HD-090 lints)
- Pact (07d): Anointed `cost` 2 -> 1 per rank (decision 012 option A; Maciej 2026-10-31, confirmed 2026-11-05). `PACT_MAX` 30 -> 27. Records keep the level
  they were won at (no migration, no `saveVersion` bump), so variant and talent gates opened by an older Anointed win stay open. `CONFIG.goals.steps`
  last step 30 -> 27 (30 could no longer be reached). `CONFIG.week.ruleset` 8 -> 9: the Weekly sets are unchanged, their level label drops by 1 per
  Anointed rank (the first set now reads 5). Pact 0 is untouched: `PACT0_BASE` stays.
- Texts: the resume panel says a Weekly run banks nothing when given up (#182); the Weekly rules line and the Codex add "no talents" (#183);
  Binder's Defence row says "melee foes" (#184); the Codex's Embers-per-kill label says the fraction carries over (#185).
- Tools (HD-090, decision 027 Q33): `tools/lint.py`, run by `build.py --check`: L1 code after a `//` comment on a line with code (caught #180 in the
  0.97.87 archive; two documented data shapes allowed by name), L2 direct cuts of the hostile arrays outside `clearRoomEntities`, `flushClears` and
  the compaction in `12_projectiles.js`. Regression: the mortal bot run asserts every hit on the player carries a `src`; a check for the Anointed price.
  The #119 `NO_PARRY_STATES` check was not built: Bastion is hidden since 0.97.54 (no player sees the tell).

## 0.97.89 (HD-086: the Occultist's own look per variant + class runes on the hub cards, Maciej's picks 2026-11-10)
- `LOOKS` (16u): Staff `LOOK_SHARDS` (round hood, studded shoulder mantle, knee robe, three iron shards floating behind the head and back with a faint
  spark), Glyphs `LOOK_RUNESTONES` (no paper, the scroll is its weapon: a hood with a long drooping tip carrying a rune stone, three rune stones on cords at
  the back hip, floor robe), Binder `LOOK_HORNCHAIN` (bone horns, ragged tatters, a thick waist chain with a long end and a shackle at the back hip).
  `LOOK_TALLCOWL` removed (the interim 0.97.81 look of Staff and Glyphs).
- `E.drag` (16u `lookDrag`): the trail of dangling parts signed along the facing and put through a damped spring; a WeakMap keyed by the figure on
  `G.clock` (nothing on G or the player; a tick drawn twice gets dt 0; the hub figure gets 0). The new parts read it, so backpedalling swings them forward
  (the unsigned `E.trail` streamed them into the motion). Today's hems and tatters of every class still use `E.trail` (#181, HD-087).
- `lookChain`: a fixed number of links laid along the polyline by arc length (a count from the segment lengths made the swinging chain gain and lose links).
- Hub class cards: `drawClassRune` (ring with four ticks + the class glyph: blade with a crossguard, bow with an arrow, the Occultist's diamond) replaces
  `drawWeaponSign` (#176); 0.8 of the sign size, alpha 1.3x (violet 1.6x as before). `drawHub` clips the medallion to its card (the shards, the Glyphs stone
  and Binder's shackle reached past it; #175 the Longbow too).
- Regression: "Occultist look 0.97.89" (own looks, the signed drag, the fixed-count chain, the runes, nothing written on G or the player).
- Drawing only: PACT0_BASE, Weekly ruleset and saveVersion unchanged.

## 0.97.88 (HD-077 / decision 026: readability of combat effects, Maciej's picks 2026-11-07: floor A, bursts B, Rain Cloak B)
- `drawWorld` (16h): the player's floor marks (talent tells, runes, glyphs, rain, Quake, decoy, the Maul's slam area) are drawn first, then every foe floor
  telegraph (zones, fire pools, light pools, spawns, hazards, boss telegraphs, wind-ups, echoes), so a threat's edge and its timing fill stay on top (HD-078).
- The Maul's slam area moved out of `drawMaulMarks` (after the bodies) into `drawMaulArea` (10b) in the floor layer; its rim is drawn again (#180: a `//` comment
  in the middle of the line had swallowed the stroke since 0.97.75; HD-083).
- `drawParticles`: the player's big bursts (rings >= 6 px or radius >= 60, side-view pillars, heavy smears, the frost nova; `bigBurst`) at
  `CONFIG.feel.bigBurst.alpha` 0.5 (HD-079). A foe's own particles keep full light: `addP` tags them (`p.foe`) while `FX_FOE` is set around the foes'
  update passes (15_update); `killEnemy` clears it, so a kill's burst is the player's even when a burn tick or a blast made it.
- Rain Cloak (16w `tellRain`): the edge in the rain's colour, 2 px (2.6 inside), no white and no fill; the feet rim stays (HD-080).
- Regression: "visual audit 0.97.88" (draw order, the slam rim, big bursts dimmed and foe bursts not, the Rain Cloak edge).
- Drawing only (the `p.foe` tag is a particle field): PACT0_BASE, Weekly ruleset and saveVersion unchanged.

## 0.97.87 (HD-076: talent tells, Maciej's picks 2026-11-07)
- New module `16w_art_tells.js` (known issue 162), `drawTalentGround` after the foes' telegraphs (16h), `drawTalentOver` over the figure (`drawPlayer`, so never in the hub): every tell reads the live state.
- Epicentre B: cracks from the feet to a full edge, on the live body (the blast is centred there; the old ring stayed where the cast began and is gone). The armour rim stays: the wind-up armour is the Maul's.
- Footwork Guard A+C: a rim closing on the feet and a draining shield over the head, for the 0.25 s window. Charge Ward C2: a glass shell while armed, shards on the hit, then a faint ring with an arc for the cooldown (stronger than the mockup: at 1:1 it was all but invisible).
- Blood Bond C+B: a brand under you and the demon, a flash between them on each hit (`tellBondHit` from `talAfterHurt`; the clock is a WeakMap). Rain Cloak B: a strong edge while it shelters, from the cast, the armour's own rule; inside, the circle lights up and the feet answer.
- `armorRimOn` (16w): those four talents no longer light the generic armour rim.
- Regression: "talent tells 0.97.87"; "rule 3 HD-076" (no bug: known issue 163, 2026-11-06).
- Drawing only, plus removing Epicentre's `ringFx`: `G.tal` null never reaches it. PACT0_BASE, Weekly ruleset and saveVersion unchanged.
- Mockups and prototype, not in the build: `prototypes/archive/tells.inject.js`, `tells-proto.inject.js`.

## 0.97.86 (HD-052: talent icons and talents in the pause view, Maciej's picks 2026-11-05)
- All 54 talents have their icon (known issue 159, icon half): new module `17n_talent_icons.js`, `TALENT_ICON[id](col)`, one colour per tier (`TALENT_TIER_RGB`: I amber, II violet, III mint), line weight x1.3. Picked on the mockups: style C (round 6), tier III B, line B, all 17 redraws (round 2), Deep Wind C, Fault Line A, Tight Fan A (round 3).
- `talentGlyph` (17m) stamps a glyph through an offscreen layer, because some glyphs cut holes with destination-out; the tier + letter placeholder is gone.
- The pause build view lists the picked talents in a row under the header, option A (known issue 161): icon, name, a tooltip on hover (`talentTip`). With no talent picked the view is unchanged; with talents the slots move down 38 px.
- Regression: "talents: icons and pause".
- Drawing only: PACT0_BASE, Weekly ruleset and saveVersion unchanged.

## 0.97.85 (HD-052, Maciej's split 2026-11-05)
- The Codex has a Talents section (known issue 161, Codex half): every class, base weapon and variant with its three tiers. `sectionTalents` / `talentTree` / `talentTile` / `drawTalentIcons` in `wiki.js`, CSS `.talent*` in `_head.html`, a nav link. Card texts come from `TALENT_TEXT`, the tags under them from `CONFIG.talents.n`, the icons from the game's `talentIcon`, so the 48 placeholders change by themselves once the icons are built.
- Regression: the "codex" check also wants every talent listed with a drawn icon (`HDW.audit`: `talents`, `allTalents`, `talBlank`).
- No game code changed. PACT0_BASE, Weekly ruleset and saveVersion unchanged.
- Tools: `prototypes/game-proto.py` takes several inject scripts (run in order). Mockups, not in the build: `prototypes/talents/` (kit, icon round 2, pause view).

## 0.97.84 (HD-046, decision 016, Maciej's answers 2026-10-31 and 2026-11-05)
- C1-C10 as in the table of decision 016: "Wins" (hub, Pact box, Pact screen, Goals, summary; Weekly "WIN"), "Embers banked" (Pact box, summary), "+N level(s) per rank", a rank prefix on every Pact row, Wrathful Lords III spelled out (shortened so it fits the row), HUD "Deadline m:ss" / "Deadline passed", the Deadline sentence, Goals "Any win", "Attack" as the only slot name (`WEAPON_HELP` loses `atk` and the unused `lmb` / `rmb`), sentences in `atkNote` / `spNote` / `DASH_NOTE`, boss bar UNTOUCHABLE.
- Beyond the table, same rule as C5: the "The torch is out" banner now reads "Deadline passed". The log's `hurtSrc` 'Deadline: torch out' stays, so older logs still compare.
- Copy result removed: `17g_result.js` (`resultCard`, `resultHash`, `copyResult`), the summary button and hint, the C key, `G.resultMsg`, `RunLog.evDone` / `RunLog.last`, the Weekly screen's mention, the Codex paragraph. `logsum.py` keeps `resultCopied` for older logs.
- Shockwave: no metres in `desc` or the card row (`Area`).
- Regression: "text sweep 0.97.84"; the result card checks removed; the 0.97.57 bug pack now starts from a clean state itself. PACT0_BASE, Weekly ruleset and saveVersion unchanged (text only).

## 0.97.83 (HD-071, decision 025, Maciej's picks 2026-11-04)
- The Occultist on the rig (`16v_art_rig.js`, `rigOccult`): one hand for every variant (the far arm hangs behind the body), arms C. Staff: the C2 staff (an iron socket, two iron horns, a spark between them), fire A (the 0.96 formula: the head swings onto the aim), rune C (the head points at the spot). Glyphs: an ebony wand, fire at 60% of the vertical aim; a rolled scroll at the front hip that, on the glyph cast, floats out 1.4 r before the figure, opens, stays and floats back (0.8 s, drawing only; the wand points at the floor meanwhile, firing wins). Binder: the E1 skull staff (detailed horned skull at 0.9x, fixed to the staff, shaft 2.6 -> 2.0), fire B (nearly upright, the skull tips 30%), the demon call A (raised, 0.45 s from a new demon). Bolts leave the spark / the wand's shard / the skull's eye (`markPlayerMuzzle`).
- KNOWN_ISSUES #174: the pose eases on the simulation clock (`G.clock`, exponential so the ease composes over skipped ticks) with its state in a WeakMap (`OCC_POSE`); `staffBlend` and `drawStaffSide` (16o) are removed, so nothing writes `p.staffAT` / `p.staffFire` / `p.staffCast` any more. #172: the old thick arm is gone.
- Regression: "Rig 0.97.83" (the three variants at 5 aims in rest, burst and cast, the scroll out and back, the hub card; the muzzle within 60 px; the pose does not move without a tick; no staff fields on the player). Drawing only: no gameplay number, no `G.rng`; PACT0_BASE unchanged.

## 0.97.82 (HD-060 + HD-019, decisions 021 and 022, Maciej's picks 2026-11-02)
- New `16v_art_rig.js`: the hand-and-weapon rig (decision 022, option C) for the Duelist and the Ranger: two-bone arms solved by IK to grip points, tapered (arms C: 7.4 px at the shoulder, 5.2 px at the wrist, fist 8.4 px; were 10.2 px with a 7.1 px fist), and layers (far arm / weapon behind the body, mid between the cloak and the hood, near arm in front). Wind-up A (the raised fist over the hood's front, arm and weapon in front); the Maul in both hands at the end of the haft; Shade's far hand at the hip behind the body, its hit (combo hit 2) a backhand from there with a smooth way back (D), the near hand pulls in meanwhile; the bow in the figure (x1.27) held by the far hand, drawn by the near one, the bow arm following 60% of the vertical aim (C); arrows start at the nock.
- Weapon looks (HD-019, decision 021): Maul = Sledge, Shade = Shard blade with the Stiletto's cross-guard and grip (no ribbon yet), Bow = Longbow, Volley = Cord reel, Downpour = Sky bow; bow heights 48 / 43 / 46 px at 1:1.
- New poses, drawing only: the Quake strike (the hammer drops to the floor ahead in 0.06 s, stays down while the bursts run, back by 0.6 s; clock from `QUAKE_FX`) and follow-throughs for the bow Specials (Bow recoil 0.26 s, Volley cord yank 0.4 s, Downpour shot into the sky 0.36 s; the cast found by `p.specialCd` jumping up).
- `16u_art_look.js`: `drawLookProfile` draws the body and the rig's layers; `lookArmGeom` / `lookDaggerArm` / `TWO_HAND` removed. `16k`: `drawBladeSide` removed (the spin keeps `bladeSideGeom`). `10_player.js`: `drawBow` keeps only the charge ring (the bow is in the figure).
- The facing moved off the player (`p.sideFx` -> `LOOK_SIDE`, a WeakMap; decision 022's side finding, the staff's fields stay for the Occultist topic). Shade's far-hand return and the bow Special clock are WeakMaps too. `tools/posesheet.js` reads `lookSide(p)`.
- Regression: "Rig 0.97.82" (every Duelist / Ranger state at 5 aims, arrows from the nock, bow heights, no draw state on the player or G). Drawing only: no gameplay number, no `G.rng`; PACT0_BASE unchanged. The Occultist (Staff, Glyphs, Binder) is not on the rig yet.

## 0.97.81 (HD-056 / HD-020, decision 019 + Maciej's picks 2026-11-01)
- New `16u_art_look.js` (decision 019, Maciej's picks 2026-11-01): `drawLookPlayer` is THE figure, drawn by `drawPlayer` and by the hub class card. Per variant (`LOOKS`): class palette and glow (Duelist steel, Ranger sage, Occultist ink; ice white / seafoam / violet), the eye and rune glints in the class glow; Blade the sallet helm, Maul the great helm (+12% body), every bow the quiver, Staff / Glyphs the tall cowl, Shade and Binder the plain hood. Every Duelist (D1): a darker steel, a belt, a pauldron under the sword arm. The Duelist's arms (A3): the sword hand travels a wider, flatter path in front of the chest (the blade angles are unchanged), the Maul is held in both hands; Shade draws both daggers, the hands alternating (B). `drawWraithProfile` removed (its body is `drawLookProfile`); `limbStroke` swaps the cyan arm for the look's sleeve.
- `17b_ui_hub.js`: the class card shows the figure in its look over the weapon as a flat sign in the class colour (B2, the sign as small as B4's), a class-colour bar on the left edge and tint on the equipped card; the text column 16 px further right. `drawWeaponArt` takes `bare` (no medallion).
- Drawing only: no gameplay number, no `G.rng`, nothing on G; PACT0_BASE unchanged.

## 0.97.80 (HD-058, prototype C2 picked by Maciej 2026-11-01)
- `10b_variants.js` (HD-058, Maciej picked prototype C2 in round 2): the Binder's demon is drawn as the Hollow Familiar: a hovering hooded robe trailing smoke, bone mask with two horns and one glowing eye, a chest sigil, shackle bands on the arms with chains sagging to the floor, a violet swipe arc and a violet time-left arc. Its marks (summon, blows, death, damage numbers) use the class's violet (`196,166,255`). Drawing only: no gameplay number, no `G.rng`; PACT0_BASE unchanged.

## 0.97.79 (HD-057, prototype B picked by Maciej 2026-11-01)
- `10b_variants.js` (HD-057, Maciej picked prototype B with the aim preview): while RMB is ready (not for the bot), the Maul shows the Quake's path as a dashed line and the far burst's circle (Epicentre: its circle round you). On the cast a crack runs along the ground and reaches each burst circle as it erupts; the circles wait dashed, then flash (the heavy last one double-rimmed). Drawing state in `QUAKE_FX` (never on G), numbers from `MC().quake` (Fault Line draws its 5 bursts). The bursts' particles are a depth burst + debris (the old `ringFx` rings are now drawn by `drawQuakeFx`). Visual only: no gameplay number, no `G.rng`; PACT0_BASE unchanged.
- Regression: 'Quake 0.97.79' (a cast is recorded, drawn for its whole life without errors, then dropped; nothing on G).

## 0.97.78 (HD-022, Maciej's answers to decision 020)
- `CONFIG.variants.summoner.aggro.types` (Maciej, 2026-11-01): only the melee foe types switch to the demon (Husk, Thrall, Bulwark, Swarmer, Brute, Elite Brute, Sporecap, Stalker, Oathknight; biome variants share the type). Shooters and casters (Bonecaller, Flarecaster, Hexer, Crescent Adept), the rooted Vinelasher, the Dusk Lancer and the Champion keep aiming at you; bosses never (as before). `demonSwap` checks the list.
- Bot (10 seeds per row, the 0.97.77 batch's settings): damage taken per combat room, m20: before the night 8.4 / 6.3 (Pact 4 / Pact 2), 0.97.77 all foes 13.7 / 9.0, **0.97.78 melee only 11.1 / 7.4**, no aggro 9.3 / 6.7; demon share 23-28%. Regression: the Binder check also asserts a Bonecaller never switches.

## 0.97.77 (HD-022, decision 020: Binder's demon)
- `CONFIG.variants.summoner.demon.special` (decision 020): every demon blow goes through `demonStrike` (10b) = `hitEnemy` with kind `special` and `o.ally`: Special damage boons, Cinder Burst's Burn, Hoarfrost's slow, Special augments and on-hit combos apply. Crits come from a per-demon meter (your crit chance added per blow, a crit at 1; `o.noRoll` skips the roll in `hitEnemy`), so an ally still never draws `G.rng`. The log keeps it as `ally` damage (`RunLog.dealt` reads `o.ally`). Kills by it (`e.byAlly`) run the on-kill effects (heals, Reaping, Grim Harvest, combos, augments) for at most `demon.healCap` = 2 kills per summon (`allyKillOk`; the 0.97.67 rule "no on-kill effects" is gone).
- `CONFIG.variants.summoner.aggro` (radius 160, keep 40, drain 8): a non-boss foe within 160 px of the demon and nearer to it than to you acts on it (`demonSwap`, called from `decoySwap`: the Shade's proxy trick with its own handler `DEMON_PROXY_H`); a blow that lands on it drains 1 s of its life per 8 damage unless you stand in it too (`demonHurt`; logged `demonHit` / `demonReach` / `demonAggro`). Bosses never. When the demon expires its foes come back to you and a wind-up they aimed at it starts over (`demonLost`). A small violet chevron marks such foes (`drawDemonMarks`, provisional).
- Guards: a demon blow parried by the King, the Oathknight or the Champion triggers no riposte (`!o.ally` in `16r` / `11e`); the Bulwark's shield now blocks its blows from the front (they were `allyHit` and passed through).
- Power shift: Binder's bolts 7 → 6 (`summoner.boltScale` 6/7 in `fireBolt`); demon knockback 140 → 40 (it stays on its target); blow 20 and life unchanged. Talents: Marking Bolts 6 → 5, Spike Bolts 6 → 4 (the same scale); **Bound Strikes = the first blow after each summon is a forced heavy crit** (staggers non-boss foes), life ×0.6 kept.
- Regression: 'Binder 0.97.77' (bolts 6, Special hits burn / slow, crit meter without `G.rng`, aggro drains the demon not you, bosses never, foes released, no riposte on a guarded demon blow, plain Staff untouched); the 0.97.67 check now expects capped on-kill heals; the talents check expects Bound Strikes' heavy crit. PACT0_BASE unchanged (variant code only).

## 0.97.76 (HD-020, decision 020: Shade rework)
- `CONFIG.variants.rogue`: dagger reach 64 → 76 px, arc 110 → 120° (decision 020; guessed). `vanish.window` 1.5 s: the ambush swing (the first swing out of the shadow, or within 0.5 s after) opens a crit window (`p.critT`, `rogueAttackStart`); every slash in it is an Attack crit (`atk.window`, `bladeHit`); crit and backstab: the larger, never both (`rogueHitMult`). Being hit does not end it (council 5 : 2). The ambush swing itself stays a Special crit and the guard breaker. Paper: +18.8 DPS over a 6 s cycle (+25%, computed). Run log: `windowSwing`.
- Talents (decision 020): the window is cooldown / 4: Quick Smoke 1 s, Thick Smoke 2 s; Shadow Run 2 s of ×1.5 slashes instead of crits (the larger of that and a backstab). Card texts updated.
- `rogueProcOk` (10b, `PROC_FX` WeakMap on the player): while playing Shade, Spark Gap chains at most once per swing and the crit leech fires at most once per 0.5 s (`CONFIG.variants.rogue.procs`); every other variant passes. Hooked in `augOnHit` (09d).
- Tells (provisional, to be redone with the variant look): the daggers glow gold while the window runs (`SWORD_HOT`, 16k) and a gold status chip with a draining ring sits beside HP (`STATUSES` 'critwindow', 17j; `activeStatuses` accepts a status with neither boon nor augment). Room start resets `p.critT` (13).
- Regression: 'Shade 0.97.76' (reach / arc, window opens, Attack crits ×2, ×2 not ×3 with a backstab, survives a hit, closes, proc limits, other variants unlimited); the talents check reads Shadow Run's window. No change to the plain game: PACT0_BASE stays 0.97.72; Weekly has no variants (ruleset unchanged).

## 0.97.75 (HD-053: circles instead of ellipses)
- `10b_variants.js`: the Maul's slam area while winding (`drawMaulMarks`) and Downpour's rain mark (`drawRains`, wind-up fill, the mark and the falling shafts) are drawn as true circles (`circlePath`), like the Staff's rune and every other ground telegraph. They were ellipses squashed to 0.42 of their height while the hit test is a circle in world space, so foes above or below the drawn mark were hit (Maciej's "not only visually" for Downpour, decision 018). Body rings under foes / the demon / the decoy stay flat ellipses (ground shadows). Visual only: no gameplay number, no `G.rng` draw; PACT0_BASE unchanged.

## 0.97.74 (HD-045, decision 017: talent trees for all nine variants)
- `10c_talents.js` (new): 9 trees × 3 tiers × A / B = 54 talents with their numbers in `CONFIG.talents.n` (decision 017 with Maciej's answers; all guessed). A tier opens with a win
  with that variant at Pact ≥ 0 / 4 / 8 (`Pact.data.best` / `bestV`), then 300 / 600 / 1 000 Embers once; both talents open together; A, B or none, free to switch.
  `?unlock=all` opens every tier without buying. Save field `talents` (sanitized); a Pact record keeps `tal`; the run log has `tal`; `logsum.py` prints it.
- Run: `G.tal` (in `SUSPEND_KEYS`); Weekly none; Lab: the saved picks without gates. No talent = every hook returns early and every accessor returns CONFIG itself,
  so the plain variants and the Pact 0 replay are unchanged (`PACT0_BASE` stays 0.97.72).
- Config tables read through per-run copies (`talCfg`): `bladeCombo`, `bowCfg`, `staffCfg`, `RG` / `MC` / `SC` / `RC`, new `VO` (Volley) / `GLC` (Glyphs); the art, HUD and bot
  read the same copies (drawn reach = hit reach).
- `armorNow(p, hit)` (09): one place for swing / wind / talent armour (the rim at the feet shows any armour < 1). Guard breaks skip `o.noBreak` (Quick Smoke's ambush,
  Piercing Lunge's path). `maulStagger` shared by the slam and Epicentre. Dash: a talent carry sets `p.dash.dist` (Arrow Step, Soul Swap ≤ 200 px, untouchable the whole way).
- Rules from decision 017 in the code: Quick Wind, Quick Draw and Snap Rune are not heavy; Greater Demon's heavy blow only on non-boss foes, once per foe per 2.5 s;
  Pinning Draw stops walking only (`PIN_WALK` states), 3 s before the same foe can be pinned again.
- `17m_ui_talents.js` (new): the class panel of the approved prototype (accordion of variants + tree), replacing the 0.97.64 cards; backdrop click or Esc closes.
- Regression: "talents 0.97.74" (data, card fit, gates, prices, picks, save, `G.tal`, every tier-1 copy, Quick Draw / Pinning Draw / Quick Nock in play) and "tiers 2-3"
  (each of the 36 talents does its rule once, headless).

## 0.97.73 (HD-051, decision 017: only a full Bow draw is a charged shot)
- `updateBowInput` (10_player): a release before `chargeTime` fires a plain tap arrow (18, no pierce, not heavy); a full draw stays ×2, pierces every foe, heavy.
  The old linear partial charge (charging runs during the 0.4 s shot cooldown) made press-hold-0.4 s-release the best rhythm: 27 per 0.4 s = 67.5 paper DPS
  against 45 for taps or full draws (computed; found by the decision 017 council, #158). Downpour shares the Bow's attack; Volley has no charge.
- `CONFIG.bow.partialCharge` (false) restores the old rule. Regression check "bow 0.97.73". Weekly ruleset 7 → 8.
- `PACT0_BASE` stays 0.97.72: the bot always draws fully, so every replayed bot run is bit-identical (the full suite passed against 0.97.72 with the change in).

## 0.97.72 (HD-026, decision 015: two kinds of boon doors; moves PACT0_BASE)
- `CONFIG.boons.doors` (on by default): a boon door becomes an **upgrade door** with `upShare` 0.33 once the player owns `minOwned` 3 boons that can still rise
  (`upgradableOwned`, 09b; not Epic, not combo). `makeDoors` draws for it only when eligible.
- The upgrade door's offer (`rollUpgradeOffer`, 09b; `openBoonPick(onDone, 'upgrade')`, `G.boonOffer.door`): 3 different owned boons, each one rarity step up
  (Common → Rare, Rare → Epic) or one of its augments; a reroll keeps the door and puts the boons already shown last.
- Every other offer (new-boon door, Threshold, Forge): upgrade 10% (`newUpgradeChance`, Common → Rare only, no Epic roll), augment 10% (`newAugChance`, +Augury;
  `rollAugment` takes a chance). With `doors.on` false the 0.97.71 rules run unchanged.
- Door art: `REWARD_RGB.upgrade` (Epic violet), the icon of prototype B (violet orb, double chevron; `drawRewardIcon('upgrade')`), plate "Upgrade · rarity or augment",
  `DOOR_TIP.upgrade` and a new boon line ("now and then an upgrade"). The bot takes a boon door first, then an upgrade door.
- Run log: `ev 'door:<taken>|<offered sorted>'` on each door choice with a boon or upgrade door, `door: 'upgrade'` on its pick. `logsum.py`: a "doors" line per run and a
  "BOON DOORS" total. `offersim.js`: a variant's `doors` object is merged, `"sim": { "upP": p }` sets the share of eligible offers from an upgrade door (own seed stream).
- `PACT0_BASE` → 0.97.72, `CONFIG.week.ruleset` 6 → 7. Regression: new check "boon doors (0.97.72)", a replay of 0.97.63 with the doors off; the three older offer
  checks run with the doors off; the class stats check reads the Lab chip as a difference (the generated build can hold max HP now).
- `prototypes/game-proto.py` gives a prototype an in-memory localStorage (a file:// prototype shared Chrome's storage with the game).

## 0.97.71 (HD-046, decision 016: the bugs of the HUD / Pact text audit; plain game unchanged)
- A variant may carry its own Attack note (`VARIANTS[].atkNote`, `attackNote(H, V)` in 10b): the HUD skill tooltip, the pause build view and the Controls screen no longer say "hold: charge ×2, pierces" for Volley (no charge) or "hold: 3-hit combo" for Shade / the Maul.
- The dash reads "untouchable, passes through foes" (`DASH_NOTE`), decision 013's keyword, instead of "invulnerable".
- Goals grid: the lock lines of variants keep their capitals (0.97.64 lower-cased them: "win at pact 3 as duelist").
- STATUS: the Pact multiplies banked Embers by 1 + 0.05 × level (0.97.42), not 0.1.
- Regression: new check "text audit 0.97.71". The audit's other findings (consistency, naming) wait for Maciej (decision 016).

## 0.97.70 (decision 014, Shade tuning; branch `night/2026-10-25`, plain game unchanged)
- `CONFIG.variants.rogue.combo` damage 12 → 15 per slash (paper ~75 DPS, the Blade ~73; guessed). Why: in god-mode bot runs at Pact 21 (seed 205) Shade took 81 / 125 / 316 / >300 s on the four bosses against the Blade's 54 / 99 / 118 / 124 s (the backstab almost never lands on a boss, which the council's ~74 DPS estimate assumed at 20% of hits); with 15: 48 / 64 / 100 / 200 s. Normal bot runs (react 0.25, P0, seeds 101-109): wins 3/9 → 5/9 (Blade 7/9), wins in 17-19 min (Blade 14-17).
- Nothing else changed; the base Blade is untouched.

## 0.97.69 (decision 014, point 3: class stats; branch `night/2026-10-25`, plain game unchanged)
- The council voted 7 of 7 against class stats for now, so they are not built into the game. `CONFIG.classes.stats` holds the proposal (melee +20 max HP, ranged / magic and move speed unchanged; guessed) with `on: false`.
- `classStatsFor(w)` (07b) applies it in `applyMeta` only when `on` is true or a Lab run asks for it (`G.lab.opts.classStats`); never in the Weekly Descent. With `on: false` a normal run is the plain game to the bit.
- Lab: a "Class stats: off / on" chip beside Start (the Start button is narrower); the Lab run info records `classStats: 1`.
- Regression: new check "class stats 0.97.69".

## 0.97.68 (HD-021, decision 014: ranged variant III, Downpour; branch `night/2026-10-25`, plain game unchanged)
- New variant `rain` (Ranger slot III, working name Downpour, `CONFIG.variants.rain`, numbers guessed): LMB as the Bow (tap / charged piercing shot); RMB `castRain` marks the cursor spot (capped at 380 px, no line of sight needed); after 0.6 s arrows rain for 1.2 s in a ring of radius 85: every 0.15 s each foe inside takes an 8-damage Special hit (`updateRains`: boons and crits as any Special hit, small knockback). Cooldown 6 s. `G.rains` (none outside this variant) ends with the room.
- Drawing (floor layer): a dashed ring that fills during the delay, then falling shafts (visual `fxRand` only). HUD glyph `rain`.
- Log: `rain`; damage as dealt `special`.
- Regression: new check "Downpour 0.97.68"; the resume check skips `rains`.

## 0.97.67 (HD-022, decision 014: magic variant III, Binder; branch `night/2026-10-25`, plain game unchanged)
- New variant `summoner` (Occultist slot III, working name Binder, `CONFIG.variants.summoner`, numbers guessed): bolts as the Staff (Charge builds as usual); RMB `summonDemon` spends all Charge and places a demon toward the cursor (up to 140 px; in line of sight, else at your feet). Life 5 s + 0.4 s per Charge, damage 14 + 0.5 per Charge per blow (full Charge: ~9.8 s, 20 per blow, ~30 DPS). Cooldown 9 s. One demon at a time (a new call replaces it).
- Ally AI (`G.allies`, `updateAllies`, none outside this variant): nearest foe within 380 px of you (boss parts included, nothing airborne), walk (250 px/s), wind 0.22 s, strike (reach 34), rest 0.45 s; follows you when nothing is in range. No body collision with you or foes; foes ignore it; it takes no damage. No `G.rng` draw.
- `allyHit`: like `envDamage` (no boons, crits or on-hit effects), small knockback on non-bosses, bosses x0.5, logged as dealt `ally`. A kill by it sets `lastKind = 'ally'`: `killEnemy` still drops the Embers, but skips heal-on-kill, combo / boon / augment on-kill effects (the only change on the base path, guarded by that kind).
- Drawing: a hovering imp (side view) sorted with the bodies, a claw swipe on the strike, a ring at its feet that runs down with its time. HUD glyph `demon`. The demon leaves with the room.
- Log: `summon`, `summonCharge` (Charge spent), dealt `ally`.
- Regression: new check "Binder 0.97.67"; the resume check skips `allies`.

## 0.97.66 (decision 014, council B2: melee variant III, the Maul; branch `night/2026-10-25`, plain game unchanged)
- New variant `maul` (Duelist slot III, `CONFIG.variants.maul`, all numbers guessed): `updateMaulInput` replaces the Blade combo input. Tap LMB (< 0.15 s) = a jab (14, reach 82, arc 90; the jab table rides `bladeCombo()`). Hold = `p.maul` winds (0.5 s, shortened by attack speed); damage taken x0.5 and move x0.4 while winding (`hurtPlayer`, the armour rim shows); at full wind `maulSlam(p, true)` lands by itself: 48 damage, radius 100 around a point 40 px ahead, heavy (knockback 520); a non-boss foe it hits reels 0.8 s (`e.parryStun`, a wind-up starts over) and is then immune for 2.5 s (`e.maulImm`, a pale ring). Released between: a half slam (x0.6, not heavy). Recovery 0.32 s (move x0.35).
- Special: Quake (`startQuake` / `updateMaul`): three bursts 70 px apart from 60 px ahead, 0.15 s apart, 22 damage, radius 55, Special hits; only the last is heavy. Cooldown 5 s. HUD glyph `quake`.
- Drawing: the weapon is 1.25x long, cocked back while winding and driven down after the slam; the slam area fills on the floor while winding (`drawMaulMarks`).
- Shockwave (Heavy Hand augment) reads "Full slams" for the Maul (card and desc).
- Log: `slam`, `halfSlam`, `stagger`, `quake`.
- Regression: new check "Maul 0.97.66".

## 0.97.65 (HD-020, decision 014: melee variant II, Shade; branch `night/2026-10-25`, plain game unchanged)
- New variant `rogue` (Duelist slot II, working name Shade, `CONFIG.variants.rogue`, all numbers guessed): two daggers (`bladeCombo()` / `bladeComboWindow()` in 10_player: 2 alternating slashes, 12 damage, ~0.2 s, reach 64, arc 110, move x0.7 while slashing; no swing armour).
- Backstab x1.5 on a foe whose facing is more than 110° off the direction to you (`rogueBehind`, `rogueHitMult`).
- Vanish (RMB, cd 6 s): `startVanish` leaves `G.decoy`; non-boss foes within 220 px get `e.decoyT` (1.4 s + 0.3 s notice) and think against `DECOY_PROXY` (a Proxy of the player whose position is the decoy's; `decoySwap` / `decoyRestore` around the new `enemyThink` in updateEnemy). Bosses never walk to it, but a wind-up state (`*_w` / `*_c`) started while the decoy stands aims at it to its end (`e.decoyState`). `decoyHurt` (from `hurtPlayer`): an attack that met the decoy hurts you only if you stand as close to its source (+10 px) and, for a blow, inside a 60° cone; otherwise the decoy takes it (`decoyHit`). Shadow: dark see-through body (16b), move x1.15 (`moveMultNow`), taking damage ends it and every distracted foe finds you after 0.3 s; a foe you hit finds you after 0.3 s (a wind-up it aimed at the decoy restarts).
- Ambush: the first swing while hidden or within 0.5 s after it ran out crits and counts as a Special hit (Special boons apply); never stacks with the backstab.
- Marks (drawn after the bodies): grey `?` over a foe acting on the decoy, orange `!` when one finds you, a gold notch over a foe you stand behind. HUD: `vanish` glyph. Shockwave (Heavy Hand augment) is never offered with Shade (no heavy swing).
- Log: `vanish`, `vanishFoes`, `decoyHit`, `decoyReach`, `hurtHidden`, `ambush`, `backstab`.
- Regression: new check "Shade 0.97.65"; goals / melee 0.97.54 checks count the Blade's new variant; the resume check skips `decoy`.

## 0.97.64 (HD-044, decision 014: classes and the variant structure; branch `night/2026-10-25`, plain game unchanged)
- Classes: `CONFIG.classes` (ids `melee` / `ranged` / `magic` bound to `blade` / `bow` / `staff`; working names Duelist / Ranger / Occultist, Maciej picks). The code and the logs keep the weapon ids.
- Variants have a slot (2 or 3; the base is slot 1, `G.variant` null). `variantsOf(w)`, `variantInSlot`, `variantOpen(id)`, `variantEligible(id)`, `buyVariant(id)`, `classBest(w)` in 10b; `variantOf(w)` stays as the first visible variant.
- Unlocks (`CONFIG.variants.unlock`): slot 2 = a class win at Pact >= 2, then 600 Embers once; slot 3 = Pact >= 3, then 1000 (guessed, council medians). `CONFIG.variants.free` (Volley, Glyphs, the hidden Bastion) keeps the old rule (the win alone). Bought variants: `Save.data.vbought`; no `saveVersion` change.
- Per-variant progress `Save.data.vprog` (runs, wins; key = variant id or the weapon id for the base), normal runs only (`recordVariantProg` from `bankRun`): data for the later talent tree (HD-045).
- Hub (17b): class cards (class name, weapon · equipped variant, the variant's line; `Variants ›`); a click opens `drawClassPanel` over the hub: base / II / III cards (defence line, rule, Equip / Unlock / lock line / In development) and a strip with the variant's record and the next unlock. Esc / Back closes it. Functional pass (the look comes later from prototypes).
- Test switch `?unlock=all` (`TRIAL_ON`): every variant can be picked, nothing bought or saved, an orange TEST MODE line in the hub, the run log gets `trial: 1`.
- Goals grid: one row per variant (row height shrinks to fit 9 rows). Lab: a chip per variant of the class. Codex: classes and the unlock rule. Summary line names the class and the price when a win makes a variant buyable.
- Regression: new check "classes 0.97.64"; the menus check renders the class panel of each class.

## 0.97.63 (HD-024, decision 013: readable boon cards; branch `cards-0.97.63`, moves PACT0_BASE)
- Gameplay (decision 013, Maciej approved the table): boons whose scaled value was a fraction, or whose card rounded a value, read a value per rarity
  (`CONFIG.boons.tiers`, `tier(key, m)` in 09b): Searing Edge 9/14/20, Blazing Wake 6/10/13, Soul Drain 8/13/18, Glacial Step 2/3/4.5 s, Featherlight
  0.06/0.1/0.13 s, Kindled Spirit 19/30/42%, Ice Ward 8/12/17%, Live Wire 8/12/17%, Fleet Foot 9/14/20%, Second Wind recharge 0/8/15%. Ice Ward and Live Wire
  change at Common, so `PACT0_BASE` moves to 0.97.63 and `CONFIG.week.ruleset` to 6. Every other boon keeps its multiplier (its values were already round).
- New `17l_card_text.js`: `CARD_TEXT` (a headline and 1-3 value rows for all 24 boons, 7 combos and 49 augments; values per rarity, `{ crit }` rows,
  weapon words for Shockwave), `CARD_KW` / `CARD_GLOSS` (keyword colours and rules), the renderer (`cardSegs` measures in the drawn weight, `cardWrap`
  never breaks inside a keyword, `cardDraw` one dotted underline per keyword), `drawCardBody` (pick cards), `drawCardBlock` (tooltips, Forge),
  `drawCardInline` (pause build view), `cardFits` / `cardPlain` (tests), `cardKwCollect` / `drawCardKwTip` (keyword rules on hover on the pick screen).
- Pick cards (17c `drawCardFace`): icon 64 px at y + 56 (equal gaps edge → icon → name), name 25 px, a smaller and darker quality line (`CARD_META`),
  then the card text; an upgrade shows old → new in its rows; flavour lines gone (the Codex keeps them); "Now:" gone. The REPLACES carry line and the owned
  card's note are one line at the bottom; the "Pairs with" hint only when a card has at most 2 rows (the chain badge always shows).
- Icon variant B everywhere a boon icon is drawn in family colours (cards, Codex, Forge): the HUD's obsidian icon with a ring in the family colour (#137).
- Crit augments show the real multiplier from what you own: High Voltage ×2 → ×2.5; Fracture ×2 → ×2.6, or ×2.5 → ×3.1 with High Voltage (display only).
- The same text everywhere: HUD / pause tooltips (`boonTooltip`), the status tooltip, the pause build view, the Forge (augment card; temper shows Common → Rare),
  the Codex (headline + rows with every rarity side by side, keyword rules as titles and a glossary block; augments inline).
- Regression: "card texts (0.97.63)" replaces the 0.97.14 check: every boon / combo / augment has a card text that fits at every rarity, its numbers
  match the game's own text at that rarity, no "hit" wording, and the value tables reach the stats; the Forge check reads the card format.

## 0.97.62 (HD-043: small hit-stops off; the "freezes" Maciej felt in crowds)
- Feel, not rendering: `CONFIG.feel.hitstopBudget` 0.07 → 0, so every small hit-stop (< 0.1 s: light hits 16 ms, kills 35 ms, crits 45 ms, taking a hit 70 ms,
  a Bastion block 80 ms, bow / staff hits) no longer holds the world. Big moments (>= 0.1 s: a boss's or the player's death) still play. The code stays for later tuning.
- Why: Maciej felt freezes during hits, worse with more foes, and screen shake off changed nothing; his perf logs (RTX 4080) had no long frames. Measured headless
  (bot, Blade, biomes 1-3, 240 Hz frames through the real `tick`): the world was held for 5.6-6.2% of fight time, 110-120 stops a minute, 25-30 a minute of 50 ms
  or more; two budget windows could chain into 121 ms. Maciej tested the budget at 0 from the console: "elegancko".
- No change to the simulation: hit-stop lives in `tick` (19), not `update`; the Pact 0 replay (HD.step) passes against 0.97.54.
- Regression: "hit-stop (0.97.62)": small stops do nothing, a death still holds the world.

## 0.97.61 (HD-042 step 2: a glyph per boon, the bottom bar without boxes, a shade behind the top corners, hints in a fixed place; prototypes 2-4)
- Gameplay: one change, first run only: in the first room of the first run (`G.tutorial` set, not the bot, the Lab or a Weekly) the first wave waits until the four
  hints are done (`tutorialHolds`, 17i, read in `updateRoom` 13). `G.tutorial` is only set by `startGame` while the `controls` tip is unseen, so later runs, the bot,
  the Pact 0 replay (passes against 0.97.54) and a resumed run never wait.
- New `17k_boon_glyphs.js`: `BOON_GLYPHS` (31 `Path2D` glyphs, one per boon and combo, approved in prototypes 2-4: Gale Force = sword in a gust, Second Wind = the dash
  glyph over two charges) and `paintBoonGlyph(id, r)`. `boonGlyph` (17c) draws it in the caller's style (the old per-slot glyph is the fallback), so the pick cards,
  the Codex, the summary, the Forge, the HUD and the pause view all show it. Statuses of a boon (Bloodrush, Updraft, Last Stand) show that boon's glyph.
- Bottom bar (17j, 17c): no boxes behind HP, the skills and the passives; a drop shadow under every obsidian frame and the HP bar instead. Skills lifted to y 664
  (key labels with a shadow, clear of the screen edge); HP, statuses and passives stay on the wall centre (y 690); passives end on the floor's right edge.
  Augment gems are drawn inside the icon's transform (they press and pulse with it); the dash count moved to a chip on the icon's right edge (3 gems covered it).
- Top corners (17a `drawHUD`, 17j `drawTopShade`, 17e `drawPactHud`): a horizontal shade from each side edge of the screen (y 0-58, above the floor's edge), text
  with a shadow, rows 2-5 px higher; the Pact badge keeps 34 px from the room name; the Deadline row is 18 px high.
- First-run hints (17i `drawTutorial`): one fixed place centred above the skill bar (`CONFIG.ui.hintY` 604), a pointer down to the skill it teaches, whose icon
  pulses (`tutorialSlot`); the hint fades to 45% while the player stands under it.
- Regression: the controls check also covers the held first wave, its release, the pulsing slot and a glyph for every boon; the passive cap position moved with the box.
- Docs: the 0.97.57 header in this file was split by the 0.97.58 entry; restored.
- Prototypes: `prototypes/hud-glyphs.template.html` (replaces boon-glyphs).

## 0.97.60 (HD-042: the new skill bar from prototype 4, first-run hints; no gameplay change)
- No gameplay change: drawing and input feedback only; the Pact 0 replay against 0.97.54 passes. HUD animation clocks live in `HUD_FX` / a WeakMap, never on G or foes.
- New `17j_hud_bar.js` (owns `HUD_BOX`, `SKILL_S` 38, `SKILL_GAP` 16, `SLOT_ACT`, `HUD_FX`, `skillState`, `drawSkillIcon`, `skillTooltip`, `drawHpBar`; moved out of 17a):
  - layout: HP box from the left edge (x 40), the status lane right of it, the skill plate centred on x 640 (663–719, keys printed under the icons),
    passives from the right wall (17c); nothing above y 663;
  - the obsidian look: `obsidianIcon` (black glass, diagonal sheen, steel rim, a hairline in the family colour, the glyph carved and lit from inside),
    `obsidianBox` for the HUD boxes (also the build view and the passives panel);
  - glyphs as `Path2D` (`GLYPHS`): sword, spin, dash, bow (recurve, grip, nocked arrow), fan (three arrows), staff (shaft, wraps, claws, crystal), rune;
    Volley (arrows called back) and Glyphs (trap rune) for the variants; drop / wing / shield / bolt for statuses. Passives keep the old per-slot glyph (step 2: a glyph per boon);
  - augments: faceted gems in a steel bezel set into the top rim (`augGem`), also on passive icons; no rarity gem on HUD icons any more (tooltip and pause show rarity);
  - dash: the ready count on the icon and the recharge line; `drawDashMark` under the player's feet (`CONFIG.ui.dashMarkDy` 25) while a charge is missing, fading out when full;
  - press animation (`hudPress` from `pressBind`, `CONFIG.ui.pressTime` 0.22 s): the icon dips and flashes in its colour; Staff Charge / Volley / Glyphs badges moved to the top right;
  - HP (`hpMotion`, `drawHpBar`): the fill drains smoothly on a hit (about 0.1–0.2 s) with a white flash and a short shake, the pale chunk behind eases out
    (19_main: `hpLag` falls by max(25, gap × 3.5) per s instead of 70), a heal grows into a mint band; the low-HP hairline pulses;
  - statuses (`STATUSES`, `activeStatuses`, `drawStatusChip`, `statusTooltip`): Bloodrush (stacks, timer), Updraft, Tailwind, Lightfoot (timers), Last Stand (pulses while it holds).
- Passive box (17c `drawBoonBar`): anchored to the floor's right edge, at most `CONFIG.ui.passiveSlots` 8 places (7 icons + "+N" when more), obsidian icons; the "+N" panel too.
- Boss bar (16d): the fill eases down to the real HP (`bossHpShow`, WeakMap), the pale lag stays behind it.
- First-run hints (17i: `TUTORIAL`, `startTutorial` from `startGame`, `updateTutorial` from `tick`, `drawTutorial`): above the player, one at a time: move (0.6 s of moving),
  attack, special, dash (the bound key pressed); each gets a tick, then the next; never blocks or pauses; not in the Lab or the Weekly or for the bot. Done = tip `controls` seen
  (Settings › Show tips again brings them back). `beginFromTitle` no longer opens the Controls screen. `G.tutorial` is reset in `newRun` and skipped by the resume check.
- Regression: the controls check covers the hints step by step (and that nothing pressed keeps a step), the status lane, the passive cap and right anchor, HP drain / settle,
  the dash mark fading in / out, the press animation, and the centred bar.

## 0.97.59 (Maciej's 0.97.58 feedback, HD-042: two fixes; the skill bar waits for the prototype pick; no gameplay change)
- Pause: Restart and Abandon Run ask first (`G.pauseAsk`, `drawPauseAsk`, `confirmPauseAsk` in 17d): the panel says what is kept (half the carried Embers × the Pact
  multiplier; Weekly / Lab lines of their own); Enter confirms, Esc returns to the pause menu (03_input), `pauseGame` clears the question. `pauseAsk` is in the resume check's skip list.
- Settings and Controls modals: the buttons sit 80 px above the panel's bottom (were 64) and the "Saved…" line 22 px (was 9 / 12), so the bottom margin matches the top;
  the Settings rows moved up 6–30 px to make room.
- Regression: the 0.97.58 controls check also covers the pause questions (click, Esc, Enter) and both bottom margins; the fullscreen-row filter follows the new Settings rows.

## 0.97.58 (Maciej, 2026-10-24, HD-042 stage 1: UI rebuild; no gameplay change)
- No gameplay change: no number, no `G.rng` draw; the Pact 0 replay against 0.97.54 passes. The bot never reads `Input`, so it plays as before.
- **Rebindable controls** (03_input): `BIND_ACTIONS` (move ×4, attack, special, dash, mute, fullscreen; two keys each), `binds(id)` / `bindHits` / `bindHeld`,
  `setBind` (a key taken from another action moves, toast), `resetBinds`, `sanitizeBinds` (settings `binds`, survives a progress reset), `keyName` / `bindName` /
  `withKeys` (texts written with LMB / RMB). Keys are `e.code` with Shift / Control / Alt / Meta normalised; mouse buttons are `Mouse0`–`Mouse4`; `Input.down` holds both.
  Esc, Enter, Backspace, Delete are fixed; menu keys (1 2 3, R, X, B, C) stay fixed. Arrows are the default second keys for moving. `Input.lmb` / `Input.rmb` now mean
  "Attack / Special held" and are set each tick in `readHumanInput`; the HUD and Chromium's Keyboard Map API name AZERTY keys by their printed letter.
- **Controls screen** (new `17i_ui_controls.js`): modal over the title, hub (Settings › Controls) or pause; click a cell, press a key or a mouse button; Reset to defaults;
  the weapon's actions and the fixed keys on the right. It opens once on the first Begin (one-time tip `controls`). The title keeps only the loop chips (`drawHowToPlay`);
  `drawControlsVisual`, `drawControlsList`, `bigKey`, `drawMouseGlyph` removed.
- **Pause = the build** (`drawBuildView`): menu on the left (Resume, Restart, Controls, Settings, Abandon), the three slots with their skill icon, boon text and augments,
  then passives and combos in three columns (icons only when more than fit; hover for the tooltip).
- **Skill bar** (17a): `HUD_BOX` 663 / 54; HP (`drawHpBar`, framed, pulses red under 30%) + Attack / Special / Dash icons (`drawSkillIcon`, `skillState`, `skillGlyph`):
  the bound key top-left, the slot boon only recolours the icon (family colour) with a rarity gem and augment pips top-right; Special and an empty Dash show a clockwise
  sweep with the seconds and flash white when ready (`HUD_FX`); dash charges as pips; badges for Bloodrush stacks, Staff Charge (plus a bar), Volley arrows, Glyphs runes;
  a charging bow shot fills a bar on Attack; hover = boon tooltip or the weapon's action. The dash recharge now includes `dashRechargeMult` (the old diamond ignored it).
  The boon bar (17c) shows passives and combos only; boon cards draw the bound key (`drawSlotGlyph`: mouse / space bar / keycap), `slotLabel()` replaces `SLOT_LABEL`.
- **Boss bar** (16d): 500 px wide; armour = steel hatching over the fill and a grey shield badge with ×N right of the bar; an open window = gold fill and frame and a gold
  badge ×N with the seconds left and a draining line (`def.vulnTime(e)`: Kiln overheat, Thornmother uprooted / bared, King spent / guard broken). The hint above the left
  end is 11 px and never reaches the name; Kiln / Thornmother armour labels lost their ×N (now in the badge). Damage numbers: `CONFIG.ui.dmgSizeOpen` 24 in a window,
  `dmgSizeArmor` 15 into armour (`dmgText` size argument).
- Regression: new "0.97.58 controls" check in a fresh page (defaults, first Begin, screens, real key / mouse rebinding, a run reads the bindings, cards, storage,
  sanitize, reset, skill bar, pause build, boss bar); the HUD bar check uses passives / combos; the 0.97.57 bow / bolt check aims right on purpose (the sign of `vo.y`
  depends on the aim, which used to come from earlier checks: it failed once the stale `Input.lmb` stopped holding the bow drawn).

## 0.97.57 (night branch 2026-10-23: HD-012 bug pack, drawing and logging only; no gameplay change)
- No gameplay change: no number, no `G.rng` draw; the Pact 0 replay against 0.97.54 passes without moving `PACT0_BASE`.
- #2 Bow: `drawBow` puts the string at rest in the drawn hand (`markPlayerMuzzle` in `drawWraithProfile`, `PLAYER_MUZZLE` / `playerMuzzle()` in 16k, kept off `G` and the player for the resume check), so the bow follows the arm in side view instead of the body centre + the top-down aim. Arrows carry `vo` (`playerShotVo`) and are drawn from the hand, easing onto the ground path over `SHOT_MERGE` (`playerShotOffset`); the release sparks start there too.
- #23 Staff: bolts are drawn from the crystal (`markPlayerMuzzle(L * 0.89, 0)` in `drawStaffSide`), same `vo` / `playerShotOffset` path in `drawBolt`; the cast sparks start at the crystal.
- #3 (part) Kiln ember rain: the chimney tops are marked (`markMuzzle(e, x, y, key)`, new optional key, `freshMuzzle(e, key)`); each lob starts at the left / right chimney (`sx` / `sy` / `h0`, drawing only). The beams are not moved (they are floor lanes from the vents; FOR MACIEJ TO DECIDE, KNOWN_ISSUES #130).
- #47 Rings (pollen wave and the rest of `G.rings`) are clipped to the floor (40–1240 × 64–656); their pollen motes spawn only on the floor.
- #11 The GOD label moved to the top-right corner above Kills (1236, 8, 10 px), clear of the torch at x 1058.
- HD-025 Door reward icons: every door bobs in the same phase (was `sin(AT * 3 + x)`, a different height per door) and each icon is shifted by its measured visual centre (`DOOR_ICON_DY`: hearts +0.1, flame −0.15, fountain +0.125, stair −0.125 icon sizes).
- #111 Lab: with "From a logged run" the Variant toggle follows the chosen run (`Lab.ui.varFor`): a Glyphs / Volley run starts with that variant, a base run with the base weapon; the toggle still overrides.
- #125 Run log: Copy result on the post-run screen is counted (`RunLog.evDone`: after `RunLog.end` the counter goes to the filed run's last room `ev.resultCopied`; `logsum.py` already prints it).
- Regression: "bug pack 0.97.57" (#125, #111, #2, #23, #3); the D3 "calibration log" check runs in a fresh page (it failed once in the shared page with `arm` 0, order-dependent).
- Tools (D3 step 2, decision 012): `tools/botbatch.js` biome 1 (`--biomes 1,2,3,4`: a plain run from the start with the logged run's upgrades and Pact, stopped after the Warden) and the count of logged picks the build cannot replay (`skipped`); `tools/meleesum.py --fit WHO:WEAPON:VERSIONS` (section 8: bot vs human per biome against the approved 1-SD threshold).

## 0.97.56 (D3 steps 1–2: bot personas and a batch runner; log per hit and calibration fields (HD-011, HD-003, decision 012))
- No gameplay change: the Pact 0 replay against 0.97.54 passes, no new `G.rng` draw, no field on `G` or on foes.
- Bot personas (`14_bot.js`): `BOT_PERSONAS.expert` (today's bot) and `Bot.setPersona(o)` / `HD.setPersona`: `miss` (chance to miss a telegraph, one roll per attack instance from the persona's own `RNG(seed)`; every dodge rule ends with `see(o)`), `reaction`, `uptime` (attack only in the first `uptime` part of each 2 s, by run time). The default persona returns from `sees` before any draw.
- Calibration log (`07g_calib.js`, new module; called from `hurtPlayer`, the update loop and `RunLog.enterRoom` / `closeRoom`): per room `hx` (hits / damage / absorbed by source, the foe's own state at the hit and the path `blow` / `shot` / `ground`), `arm` (HP the Blade's swing armour absorbed, #122), `dc` (dash charges left at each hit, decision 011), `up` (attacking s / fight s), `tg` (telegraphs: count, in range, dodged, hit, tell-to-hit sum per attack) and `tth` (tell-to-hit histogram). Definitions and approximations: `docs/decisions/012-d3-bot-personas.md`. `Calib.foe` is set next to `G.hurtSrc` in the foe loop and cleared for death flares.
- `tools/botbatch.js` (new): persona × weapon × Pact ranks × seeds in fresh browser contexts, or biome mode (`--stage-from maciej --biomes 2,3,4`) replaying logged runs' builds through the Lab's `labStart`; table with Wilson / t intervals over runs; `--out` JSON; `--check` determinism. ~1 s of wall time per bot biome, ~5 s per full run (headless, 4 jobs).
- `tools/meleesum.py`: section 6 (the new fields per player / persona and weapon), section 7 (fit table per biome via `biome_metrics`, the same code for human and bot runs), `--bot FILE`, `--pact N`.
- Regression: "D3 personas" (default draws nothing; miss rolls once per telegraph from its own stream; uptime gate), "calibration log" (rows add up per room), "botbatch" (the same seed and persona twice give the same log).

## 0.97.55 (UI fixes from Maciej: damage numbers, the card behind REPLACES, augment texts per weapon, metres instead of px)
- Damage numbers show one decimal at most (`dmgText`, 08_fx; like Burn ticks). Cause: a Warded shield refills by fractions (`wardMax * dt / regenTime`), so the damage left after it was e.g. 7.428571. Display only: the ward math is unchanged (Pact 0 replay and Weekly unaffected).
- REPLACES card: a click on the band of the card behind it (`o.peek`, a 36 px strip above the card) brings the owned boon to the front as a full card (`drawCardFace(c, …, own)`: icon with augment pips, "Yours: rarity · family · slot", its description at its rarity, augment names, "Click to go back to the offer"); the band behind then reads "OFFERED <boon> · <rarity>" in pale blue. A click on the front card or the band turns back without picking; keys 1 / 2 / 3 still pick. The card face code moved out of `drawBoonPick` into `drawCardFace` (17c).
- Shockwave names only the held weapon ("Third combo swings…" / "Fully charged shots…"; the Codex keeps both) and is no longer offered with Bow · Volley, which never charges a shot (a dead card). New `augFits(a)` (09d: `weapons` + new `noVariants`), used by `rollAugment` and the swap carry (`markReplace`). Volley runs only: the base game and its replay are unchanged.
- Card texts give sizes in metres: `meters(px)` (09b) with `CONFIG.ui.pxPerMeter` 40 (guessed: the floor is 30 × 15 m), one decimal; 11 augment and 2 combo texts (e.g. Shockwave 70 px -> 1.8 m). `richTokens` keeps "1.8 m" together.
- Regression: "0.97.55" (no px in card texts, Shockwave per weapon and never for Volley, damage numbers, the band opens and closes the owned card without picking).

## 0.97.54 (melee: hit 3 lunges to reach, hug-blasts chosen inside the Blade's reach, Bastion withdrawn (decision 011))
- Maciej after two plain-Blade wins on 0.97.53 (P0 / P2): on the Kiln, holding LMB walks the player under the boss into the vent; the Elite Brute's slam the same way. Cause (decision 011 addendum): hit 3's 46 px lunge stopped only at body contact (`startAttack`: `p.r + e.r + 14`). Maciej: "go with the recommendations".
- `bladeInReach(p, h)` (10_player): the lunge stops (`p.atk.blocked`) once a foe is within the swing's `range + e.r - CONFIG.blade.lungeStopPad` (8 px, guessed) in its arc; checked every frame of the lunge. `CONFIG.blade.lungeToReach` switches it off. Holding LMB at the tip of the sword against a Kiln-sized target: 0.97.53 walked 68 px in (centre 140 -> 72), 0.97.54 stays (headless, frozen target).
- Hug-blast choice moved inside the Blade's reach (radii unchanged): Kiln vent `trigger` 85 -> 68 (chosen below 126 px from the centre; hits 1-2 reach 146), Thornmother ring `trigger` 110 -> 68 (below 118; reach 138). The Warden's stomp is already chosen only below 113 (reach 136). Brute / Elite slam start unchanged (Maciej: the Brute is fine, the Elite problem was the lunge).
- Blade · Bastion withdrawn: `CONFIG.variants.hidden = ['bastion']`; `variantOf` skips hidden variants, so the Blade has no variant in the hub, the goals grid or the Lab, and a saved choice plays the plain Blade. The code, CONFIG and its regression checks stay (the suite clears `hidden` for them). The Codex marks it withdrawn.
- Plain game changes on purpose: `PACT0_BASE` -> 0.97.54, `CONFIG.week.ruleset` 4 -> 5.
- Regression: "melee 0.97.54" (lunge stops at reach, the old rule walked in, a far foe still gets the lunge; vent / ring bands; Bastion hidden in hub / goals / run).

## 0.97.53 (Blade · Bastion replaces Riposte (decision 010))
- Maciej after the 0.97.51 Riposte run (63% parries, still 27 damage per room and a death: one-target timing cannot cover a crowd): replace Riposte with a sword-and-shield variant (decision 010).
- `CONFIG.variants.bastion` (replaces `riposte`): hold RMB = `raiseGuard` (`p.parry = { t, used }`); `updateVariantPlayer(p, dt, inp)` lowers it when RMB is released, on a dash or death (`lowerGuard`: re-raise after `reraise` 0.4 s via `specialCd`); no attacks while raised (`parryBusy`), move ×0.5.
- `variantGuard` (called from `hurtPlayer`): sources within `arcDeg` 150° of the aim are blocked: a hit within `perfect` 0.2 s of raising (once per raise) is a perfect guard (`perfectGuard`: 0 damage, i-frames, Special-slot boons, `spinBurst`, the nearest non-boss attacker reels `stagger` 0.6 s, the next swing crits; a shot is reflected); later blows deal `chip` 0.25 and knock back ×0.4; shots stop with no damage and no i-frames (`hurtByShot`, set by `updateProjectiles`). Behind / the side and ground marks / blasts are not blocked.
- `drawShield` (after the bodies): a heater shield raised in front of the aim (glowing in the perfect window) or small on the back; the floor shows the 150° cone. The red crossed circle (`NO_PARRY_STATES`) now marks attacks that cannot be guarded.
- The variant id is `bastion`; a saved `riposte` choice reads as Bastion (`VARIANT_ALIAS`); Riposte records are not carried over. Log: `guard`, `block`, `blockShot`, `parry`, `parryBy:<source>`, `parryStun`, `reflect`.
- The base game is untouched: the Pact 0 replay against 0.97.52 passes.
- Regression: "bastion 0.97.53" (chip in front, full from behind, no attacks, shot stopped without i-frames, re-raise wait, dash drops it, perfect guard with burst / stagger / reflect, log, tells, the save alias); the variants check uses Bastion.

## 0.97.52 (Blade: swing armour and longer, wider hits; leech removed (decision 010))
- Maciej after the 0.97.51 run (decision 010, `docs/decisions/010-blade-armor-and-bastion.md`): the leech "changes nothing" in a crowd; chosen instead: A (armour) + B (reach).
- `CONFIG.blade.swingArmor` 0.6: `hurtPlayer` (09) multiplies damage by it while a Blade combo swing runs (`p.atk`, wind-up to recovery); `ev.armored`. `drawPlayer` (16b) shows a pale rim at the feet and a white glow during swings.
- Combo hits 1–2: range 70 → 88, arc 100 → 130; hit 3: range 78 → 92, arc 110 → 130. Knockback 120 / 120 / 520 kept from 0.97.48.
- Removed: `bladeLeech`, `CONFIG.blade.leech`, `p.leechAcc` / `p.leechRoom` (0.97.48).
- Pact 0 changes on purpose: `PACT0_BASE` → 0.97.52 (the check skips on this build's first run), `CONFIG.week.ruleset` 3 → 4.
- Regression: "blade 0.97.52" replaces "blade leech 0.97.48" (swing takes ×0.6 and is logged, reach / arc / knockback values, no leech).

## 0.97.51 (Codex in English (night branch))
- Maciej's decision 2026-10-15 (everything in the repo in English): the Codex texts are translated: `src/wiki/wiki_text.js` (every foe's role, behaviour, counter and attack texts, the CONFIG key notes; all `{key}` placeholders kept), `src/wiki/wiki.js` (headings, ledes, tables, pose-sheet labels, inspector, hints; booleans show yes / no; the filmstrip file is `hollowdeep-<type>-frames.png`), `src/wiki/_head.html` (`lang="en"`, navigation).
- Attack names that have no in-game string were translated literally (Rend, Root reply, Slam march, Bolt ring, Dying exhaust, Furnace breath); Maciej may rename them.
- The game itself is unchanged (only VERSION): the Pact 0 replay against 0.97.48 passes.

## 0.97.50 (Feats per weapon, mastery line (decision 009, first step, no power; night branch))
- Council decision 009 (`docs/decisions/009-after-pact-8.md`): weapon levelling as XP / stats rejected 7 of 7 (grind, flattens the Pact ladder); first build = per-weapon feats and a mastery line with no power, also as the test of whether Pact 9–12 resists (#104).
- `CONFIG.feats` (07d, 01): **clean kill** per boss = a boss beaten at Pact ≥ `minPact` (8) taking ≤ `clean[weapon]` damage in its room (Blade 45, Bow 10, Staff 15; guessed); **swift** = a win at Pact ≥ 8 under `swift` (900 s); a miss within `nearFrac` is logged (`ev.featNear:<id>`), a lit feat logs `ev.feat:<id>` and shows a toast.
- Mastery per weapon: runs, wins, bosses beaten (lost runs count). `featBossDown` (from the boss death in 09), `featRunEnd` (from `pactRecordRun`). Stored in the Pact key (`feats`, `mastery`; sanitized on load, survives `saveVersion` resets; an older build that rewrites the Pact key drops them). Not recorded in the Lab, the Weekly, god mode or for the bot.
- Goals screen: "Feats ›" opens a Feats page (rows = weapons with the mastery line, columns = the 4 bosses + the swift win, n of 15); "‹ Pact grid" goes back.
- No change to any run: the Pact 0 replay against 0.97.48 passes.
- Regression: "feats 0.97.50" (clean kill at the cap, near miss, not below Pact 8, not in the Lab, swift, mastery, kept and sanitized, page buttons on the floor).

## 0.97.49 (Riposte fix (decision 008, night branch))
- Council decision 008 (`docs/decisions/008-weapon-variants.md`, 7 of 7: fix, not replace): Maciej's run had 9 of 29 parries (31%) and a death on the Warden; a success paid one 40-damage crit, a miss cost 0.4 s with no attack and no dash.
- `CONFIG.variants.riposte`: window 0.22 → 0.30 s; miss: attacks locked 0.25 s (was 0.4), special cd 1.0 (was 1.2), **the dash is never blocked** (`parryBusy` no longer gates the dash; a dash during the guard cancels it, `ev.parryCancel`).
- On a parry (`tryParry`, 10b): the base spin fires (`spinBurst`, 35 in r 90, `burst`), the nearest non-boss foe within 40 px of the blow's source reels 0.6 s (`e.parryStun`: no AI in `updateEnemy`, `stagger`), a parried shot flies back along its path as a 12-damage Special arrow (`reflectParried` from `updateProjectiles`, `reflect`, `reflectSpeed`); boons fire once (the guard ends at the first parry); `ev.parryBy:<source>`, `parryStun`, `reflect`.
- No-parry tell: while Riposte is equipped, a red crossed circle shows over a foe winding up an attack a parry can never meet (`NO_PARRY_STATES`: Warden stomp / leap / slams, Kiln exhaust / vent / overheat, Thornmother thorn ring, King spin; Brutes' slam), drawn after the bodies (`drawNoParryMarks`).
- The guard is drawn as a full gold ring (facing was never checked; the old front arc suggested it was). Variant texts updated (hub line, Codex table).
- The base game is untouched (variant null): the Pact 0 replay against 0.97.48 passes.
- Regression: "riposte 0.97.49" (window, dash during the miss lock, parry with no damage, burst hits a second foe, stagger holds the foe's state, reflected shot, log, tells).

## 0.97.48 (Blade: leech and lighter knockback (decision 007, night branch))
- Council decision 007 (`docs/decisions/007-weapon-balance.md`): the Blade took 3–7× the damage per room of Bow / Staff in every player's logs and still cleared slower; any global difficulty lever only hurt the Blade.
- `bladeLeech` (10): every Blade attack swing heals `CONFIG.blade.leech.frac` (0.01) of the damage it dealt, paid in whole HP through `healPlayer` (so Drought scales it), at most `capRoom` (10) per room (`p.leechRoom`, reset in `enterRoom`); not the Special / Riposte strike, burn, boon damage or boss parts. Small green "+1"; `RunLog.ev('leech')`.
- Combo hits 1–2: knockback 260 → 120 (hit 3 stays 520), so the combo keeps foes in reach.
- Pact 0 changes on purpose: `PACT0_BASE` → 0.97.48 (the replay check skips on the first run of this build, then compares later builds against it); `CONFIG.week.ruleset` 2 → 3.
- Regression: "blade leech 0.97.48" (heals exactly the cap of 10 in a long fight, logs `ev.leech`, resets on entering a room, knockback values).

## Workflow 2026-10-15 (no build): GitHub `main` is the source of truth
- Maciej: sessions push builds to `main` themselves (night / unattended sessions on a `night/YYYY-MM-DD` branch); his folder is a working copy updated by `aktualizuj.bat` (repo root: stops on local changes, `git pull --ff-only`, tags every `vX.YY.ZZ:` commit and pushes the tags, which the session proxy cannot). Rules in CLAUDE.md, "Working on your own". `.gitattributes`: `*.bat text eol=crlf`.

## 0.97.47 (run summary layout)
- Maciej (screenshot of a Pact 2 win with Riposte unlocked): the subtitle with the boss times ran off the screen, the Pact and unlock lines overlapped, the boons sat 6 px above New Run, Copy result hung off-centre.
- `summaryLayout(sm)` (17d) lays the screen out top-down: title, short subtitle (`titleText`), boss times on their own row (`fitText`), stat boxes, one 21 px row per info line (Embers, Pact / record, unlock), boons (wrap after a full floor row), New Run `CONFIG.ui.summaryGap` (34) under the last boon row, Hub, key hint. A long build moves the whole block up instead of squeezing the gap.
- Copy result moved to the bottom wall strip as a utility button (C still copies; the result message shows next to it). Kept for the Weekly / friends (decision 004); removal is Maciej's call.
- Regression: "summary 0.97.47" (win with Pact record + unlock + shrine, 26 boons, death): rows ≥ 18 px apart, ≥ 24 px above New Run, buttons on the floor / the strip.

## 0.97.46 (the run survives a closed tab: snapshot at every room, Continue / Abandon on the title)
- Maciej: closing the tab or Back mid-run lost the run (and 100% of the carried Embers: only death / win / Abandon bank). Decision 006.
- `07f_suspend.js`: `Suspend.save(door)` in `enterRoom`, after `RunLog.leaveRoom` and before the room draws any `G.rng` number: `SUSPEND_KEYS` (run fields of G incl. wave state and `lastShotSlot`), the player's plain fields + `staff`, `G.rng.s`, a copy of `RunLog.cur`, the door. Key `hollowdeep.run.v1`, ~15–60 kB.
- Resume = restore + `enterRoom(door, true)` (skips `leaveRoom` and the save): the room is rebuilt exactly (layout, doors, waves, Weekly streams); the fight diverges (foe AI draws `G.rng`). The interrupted room restarts with its entry HP. Counted as `G.resumes` / log `resumes` / `ev.resume`, `resumed ×n` on the result card and `resumes` in a Weekly record (allowed, Maciej).
- `bankRun` clears the snapshot (death, win, Abandon). `bankAtShrine` patches it (`Suspend.afterShrine`), so shrine Embers are never banked twice. Lab and Codex never save one.
- Title: a panel when a snapshot exists (Continue = Enter; Abandon asks twice, banks half like Abandon Run). A snapshot from another `VERSION` / `saveVersion` is never loaded: only "Give up" (half of its carried Embers × its Pact multiplier, from the numbers alone; log filed as `quit`). At boot with a snapshot the log's `.cur` stays open (no `quit` entry).
- `RNG` steps mulberry32 inline with its state in `this.s` (same numbers to the bit; the Pact 0 replay passes).
- `beforeunload` asks while a run is in progress (not hub / title / Lab / after death); F5 / Ctrl+R within `CONFIG.run.reloadGraceMs` (1.5 s) skip it (Maciej: no prompt on refresh). The browser's reload button can't be told apart from closing, so it asks.
- Tests: 2 full runs (Blade with upgrades; Staff · Glyphs, Pact 8 with Deadline) rebuild every room in a fresh page and compare all JSON-able G fields, player, stats, RNG and log (61 rooms equal); a resumed run wins and is logged once; Weekly; shrine; death; title Continue / Abandon / other build; the leave prompt (Playwright dialogs); the Lab writes no snapshot.

## 0.97.45 (version numbers with a two-digit patch)
- Versioning (Maciej): always `0.XX.YY`. `dist/versions/hollowdeep-v0.97.0..9.html` and `patchnotes/v0.97.0..9.md` renamed to `0.97.00`–`0.97.09` (`git mv`, archive bytes unchanged, so the builds inside still show their old `0.97.1`-style VERSION); every `0.97.N` reference in docs, patchnotes, comments and Codex texts padded. Two-part versions 0.65–0.96 already sort correctly and stay as they were (they existed under those names).
- `tools/build.py` refuses a VERSION that is not `\d+.\d{2}.\d{2}` (next minor: `0.98.00`).
- Old run logs keep the versions they were written with (e.g. `0.97.6`); no code compares version strings.

## 0.97.44 (Esc out of fullscreen pauses; night branch cleaned up for the merge)
- Input (Maciej, Mac: the browser takes Esc to leave fullscreen and never passes it to the page): a `fullscreenchange` / `webkitfullscreenchange` listener pauses a run when fullscreen ends any other way than F / the Settings toggle (`fsExitByUs`), so the resize hitch lands on the pause screen.
- Regression: new check "fullscreen 0.97.44".
- Cleanup before merging `night/2026-10-15` into `main`: `docs/night/STATE.md` and `NEXT_PROMPT.md` removed (in git history), REPORT marked as merged, LOOP_PLAN and CLAUDE.md point to `main`.

## 0.97.43 (fullscreen from the game)
- Input (Maciej: no F11 on a Mac): `toggleFullscreen` / `isFullscreen` (03, standard + webkit prefixed API, a toast when the browser refuses); key F (not with Cmd / Ctrl) and a "Fullscreen (F)" toggle in Settings (panel 100-620 -> 76-648 for the extra row). Called only from key / click handlers (user gesture). Esc leaves fullscreen (browser rule).
- Regression: new check "fullscreen 0.97.43" (a real F press enters and leaves fullscreen; Settings buttons on the floor).
- Docs: MacBook bench (M1 Pro, 0.97.41): 115-120 FPS, JS p95 6-9 ms; one 125-270 ms stall when each boss first appears (#110).

## 0.97.42 (Pact Ember multiplier 0.10 -> 0.05)
- Pact (Maciej, between Tomasz's 0.03 and 0.10): `CONFIG.pact.emberPerPoint` 0.05, so Pact 8 banks ×1.4 (was ×1.8), Pact 30 ×2.5 (was ×4). Michał's Pact 8 run: about 3 500 -> 2 720 banked (before the 0.97.40 drop cut).
- Display: `pactMultText` (two decimals, trailing zeros cut: ×1.05, ×1.4) in the hub Pact box, the Pact screen, the shrine toast and the summary; one decimal hid the 0.05 steps.
- Weekly `ruleset` unchanged (the Weekly banks nothing). Regression: the Pact Embers check reads the multiplier from CONFIG.

## 0.97.41 (the weapon record includes its variant)
- Pact (Maciej, Michał's Pact 8 win with Glyphs never showed): `weaponBest(w)` (07d) = the better of `best[w]` and its variant's `bestV` (level first, then time); the hub Pact box and the Pact screen use it and name the variant ("Pact 8 · 17:38 · Glyphs"). The summary says "New record for the Staff · Glyphs!" when the record was the variant's (`recVariant`). Storage unchanged; `Pact.offer` already kept the higher level over a faster lower one.
- Regression: new check "pact records 0.97.41".

## 0.97.40 (Michał's playtest: Embers, Horde, Forge fixes, Deadline text; decision 005)
- Embers (Maciej, decision 005): foes (not bosses) drop `CONFIG.run.killEmberMult` 0.6 of their Embers; Ember doors 20 + 4 -> 40 + 8 per chamber. `emberDropValue` (09_combat) scales after the existing draws and carries the fraction in `G.emberFrac`, so the run's `G.rng` is unchanged (the Pact 0 replay against 0.97.24 still matches; its trace has no Embers).
- Horde (#103): the extra foes drop nothing (drop x 1 / (1 + wave budget)), so a bigger wave is no longer an Ember bonus.
- Forge (#102): the stock is rolled on the first opening (`forgeStock`), not on entering the Threshold; every opening rolls a ware that stopped fitting again (same kind first, else a kind not in the stock), from the Forge's own RNG. (#101) augment and temper cards show the description (rich text), the augment's flavour and the temper's "Now:" numbers (`forgeWareText`); cards 250 -> 300 px, Leave button lower.
- Forge (#106): no Shards for chambers of the last biome (no Forge after it); the screen says so.
- Deadline (#105): description "4:00 of chamber time per biome in total, then −2 HP/s until the boss"; the HUD torch reads "3:20 left in biome".
- Weekly `ruleset` 1 -> 2 (balance change). Codex: Forge card and an Ember line.
- Regression: new check "forge 0.97.40"; the forge 0.97.30 check now expects the stock after the first opening.
- Bot probe (god mode, own door choice, 4 seeds, Embers carried at the end) 0.97.39 -> 0.97.40: 1507 -> 1092, 2052 -> 2192, 1928 -> 1941, 1675 -> 1405 (mean about −9%): the cut depends on how many Ember doors are taken.

## 0.97.39 (night 2: body blasts cannot be parried)
- Riposte rule tightened (Marta, decision 002: AoE is never parryable): `hurtGround` instead of `hurtPlayer` for the Warden stomp and leap landing, the Kiln vent, overload blast and exhaust, the Thornmother thorn ring, the King spin and the (Elite) Brute slam. Outside Riposte nothing changes (`hurtGround` only sets `G.noParry`).

## 0.97.38 (night 2: the bot shops and recalls (balance runs))
- Bot (14): `Bot.shop` (default off, so the Pact 0 replay is untouched): `updateForge` calls `botShop` once per Forge (augment > temper > boon > whetstone > mend below 70% HP > reroll while the Shards last; a boon opens the normal pick). Volley: RMB only with `Bot.volleyRecall` 4+ planted arrows. Riposte: the bot never presses RMB (it cannot time a parry).
- Balance probe (mortal bot, Pact 0, seeds 201-203): wins base / + Forge / variant: Blade 2 / 3 / -, Bow 0 / 1 / Volley 2, Staff 2 / 1 / Glyphs 1 (n = 3, noisy; decision 004 addendum 2).
- Regression: new check "bot 0.97.38".

## 0.97.37 (night 2: Forge tip, next goal in the hub, Codex)
- Tips: a `forge` panel tip (07b) at the first Threshold with a Forge for players whose `seen` already has `shrine` (the seen list survives the save reset, so the Forge line inside the shrine tip never reached them); new players get the shrine tip, which marks `forge` seen.
- Hub: under Descend, "Enter to descend · Next goal: <row> at Pact <n>" from `nextGoal()` once the Pact is open (decision 004, Ola: one visible line, the grid stays on the Pact screen).
- Codex: a card for the result card, the goals grid and the Weekly Descent (numbers from CONFIG).
- Run log: `week` (the Weekly Descent id) on the run; `shardsLeft` is noted before the Lab / weekly early returns of `bankRun`. `tools/logsum.py` prints a `night:` line per run (variant, WEEKLY, Shards gained / left, Forge opened / bought, banishes, parry / parryMiss / riposte, recall, glyph / glyphBlast / glyphFade, echoes, result copied).
- Regression: new check "tips 0.97.37". Bot soak (headless, god mode): full runs with Riposte, Volley, Glyphs, Lords III + Horde I and Glyphs + Lords III all reach the victory without page errors.

## 0.97.36 (night 2: the Weekly Descent)
- The Weekly Descent (`07e_week.js`, `CONFIG.week`, decision 004 addendum): `weekInfo()` (ISO week in UTC, `fnv1a("hollowdeep|<id>|<ruleset>")`, weapon and one of 7 hand-checked Pact sets from the seed, days left), `startWeekly()` (seed of the week, no hub upgrades: `Save.data.upgrades` swapped out while `newRun` reads it), `applyMeta` (weapon of the week, no variant), `pactBeginRun` (the week's ranks), `bankRun` / `bankAtShrine` (nothing banked, no Pact record; `weekRecordRun`: tries, first and best in `hollowdeep.week.v1`), `goHub` clears it, Restart / Rise Again = another try.
- Streams (only with `G.week`): `weekRoom()` in `enterRoom` reseeds `G.ws.map` (arena, doors) and `G.ws.waves` (`spawnWave`) per room; `withOffer` reseeds offers per offer number (`openBoonPick`, `rerollBoons`); combat stays on `G.rng`. Outside a weekly run all three are pass-throughs (Pact 0 replay passes).
- Hub: Descend narrows to make room for a "Weekly" button after the first victory; the weekly panel shows the week, code, weapon, Pact, rules, first try and best (Enter starts, Esc closes). Result card: a first line `WEEKLY <id> · code <code> · try N`.
- Regression: new check "weekly 0.97.36" (two tries, the second burns extra combat RNG: same offers, same third room and doors).

## 0.97.35 (night 2: Lab variants, Volley bench, King echo fixes)
- Lab: a Variant row (Base / the weapon's variant) for stage starts (`Lab.ui.variant`, `labStart` opts `variant`, `applyMeta` takes it in the Lab only for its own weapon); new bench scene `volley` ("Vault, Volley": bow, fire build, Horde III, the Volley variant; bench scenes can name a `variant`). The stage panel moved its Weapon / Pact lines and the Start button down a little to fit the row.
- Wrathful Lords III (KNOWN_ISSUES from 0.97.32): the King's `tryGuard` returns false while `G.echoLines` has live lines (no guard / riposte on top of his echo); `columnAlpha` also turns a court column see-through when an echo root line runs behind it (sampled every 40 px).
- Regression: new check "lab 0.97.35".

## 0.97.34 (night 2: the goals grid)
- Goals grid (`17h_ui_goals.js`, `CONFIG.goals.steps` 0/4/8/12/16/20/25/30, decision 004): a modal from the Pact screen ("Goals ›" next to BEST VICTORY PER WEAPON). Rows: each weapon and its variant (locked rows say what opens them), cells lit from `Pact.data.best` / `bestV`, the lowest unlit cell of each open row marked "next", and one next goal over all rows (`nextGoal()`) named under the grid. Nothing on the hub floor; Esc / Enter / Back return to the Pact screen. Pure reading, no RNG.
- Regression: new check "goals 0.97.34".

## 0.97.33 (night 2: the result card)
- Result card (`17g_result.js`, decision `docs/decisions/004-faza-d.md`): `resultCard()` builds 5-7 lines from the summary, the build and the last run-log entry (boss rooms: time, damage taken or "untouched"): version, weapon · variant, Pact level and ranks, result, time, chambers, foes, seed, damage taken and max HP, Attack / Special / Dash with rarity and augment count, other boons, and `code XXXXXX` (FNV-1a of the lines: catches typos, not cheats).
- Summary screen: "Copy result" button (760, 506) and key C; `navigator.clipboard`, else a selected textarea (Esc closes). The summary shows no toasts, so a line under the button says what happened (`G.resultMsg`). Log: `resultCopied`.
- Regression: new check "result card 0.97.33".

## 0.97.32 (night D.2: Wrathful Lords III (echoes))
- Wrathful Lords rank 3 (`11g_echo.js`, `CONFIG.pact.lords.echo`, decision `docs/decisions/003-spaczeni-wladcy.md`): every boss borrows one attack of another. Warden <- the Kiln rain (4 lobs, phases 2-3), Kiln <- the Warden slams march (phase 2 only), Thornmother <- the Warden ring of orbs (phases 2-3), King <- the Thornmother root lines (3 lines, phase 2 only). Donor numbers from the donor CONFIG, x the host biome (hurtPlayer), telegraphs +0.15 s.
- An echo replaces one attack pick: it starts only when the host is idle and about to pick, holds the pick (`idleT`) until it is over, `afterPhase` 4 s after a phase change, every 14 s, never while you are in hurt i-frames; dropped if the host leaves idle (King guard, phase). Cue: a donor-coloured floor ring under the host for 0.7 s; "Echo of <donor>" under the boss bar; `src` "<host>: echo of <donor>'s <attack>" (log, death screen). Root lines are a new small system (`G.echoLines`, ground: `hurtGround`, cleared by `flushClears`, clipped to the floor). Log: `echo:<donor>`.
- Pact: Lords max 3 (rank 3 desc "As II, and every boss borrows one attack from another boss."), Pact max 28 -> 30. Ranks < 3: no echo code runs, no RNG draw (Pact 0 replay passes).
- Lab: bench scenes `lords3w` (Warden) and `lords3k` (King) with Lords III (new ids, old scenes unchanged).
- Regression: new check "lords III 0.97.32".

## 0.97.31 (night F: weapon variants Riposte, Volley, Glyphs)
- Weapon variants (`10b_variants.js`, `CONFIG.variants`, decision `docs/decisions/002-warianty-broni.md`). `G.variant` (null = base) from `chosenVariant` in `applyMeta` (never in the Lab). Every hook returns early for the base weapons; Pact 0 replay against 0.97.24 passes.
- Blade · Riposte: RMB starts a 0.22 s guard (`p.parry`; moves x0.35). `hurtPlayer` -> `tryParry`: a blow whose source is within `reach` 110 px, or a shot, is parried (no damage, 0.25 s untouchable, Special-slot boons / augments fire, `riposteT` 1.5 s, cd 0.3 s). Ground marks never: `hurtGround()` (hazards, rings, pools, zones, Kiln fissure / meltdown, Thornmother roots, King rend). A miss: 0.4 s without attack / dash / special, cd 1.2 s. The next swing in `riposteT` hits as kind `special` with a forced crit (`hitEnemy` `o.crit`, no RNG draw). Log: `parry`, `parryMiss`, `riposte`.
- Bow · Volley: no charge; `updateVolleyInput` fires 14 dmg every 0.3 s. A Volley arrow that stops (foe, wall, end of flight) is planted (`G.planted`, max 6, 6 s; drawn upright: white shaft, cyan fletching, floor ring). RMB (`startRecall`, cd 4 s; nothing planted = nothing spent): every planted arrow flies back to you after a 0.15 s line telegraph, 12 dmg of kind `special` to each foe it passes. Log: `recall`.
- Staff · Glyphs: RMB (`castGlyph`, cd 2.5 s) sets a rune with the current Charge (same damage / radius as the base rune) that arms in 0.6 s and erupts when a foe enters 75% of its radius; max 3 (a 4th replaces the oldest), fades after 10 s. Log: `glyph`, `glyphBlast`, `glyphFade`.
- Unlock: a victory with that weapon at Pact >= 2 (`unlockPact`). Hub: a Base / variant switch on the weapon card (variant line in gold). Save field `variants` (no saveVersion change). Pact key: `bestV` records per variant (`Pact.offer(…, 'bestV')`); first victory = a crest ✦ on the switch; the summary says when a win unlocks a variant or is its first win. Run log: `variant`.
- Codex: variants table in the player section. Regression: new check "variants 0.97.31".

## 0.97.30 (night E2: Shards and the Forge)
- Shards (`13b_forge.js`, `CONFIG.forge`): a run-only currency. Income fixed (no `G.rng` draw): `clear` 8 + `perBiome` 2 x biome (1-4) per cleared chamber, +`elite` 10 in elite chambers, +`boss` 40 for bosses 1-3. About 110-150 per biome (calculated). Lost at the end of a run (`RunLog.ev('shardsLeft')`), never multiplied by the Pact. HUD: crystal + count left of the Embers.
- The Forge: an anvil in every Threshold (`makeForge`, right of the shrine). Stand on it `openHold` 0.35 s to open the trade screen (`G.state = 'forge'`, the game waits); it opens again only after you step off. Stock: `stock` 3 wares (+1 with Wider Stock) out of 6, weighted, each bought once, rolled from its own seed (run seed x biome) so the run's RNG never moves; the augment ware is rolled with that seed too and shown on the card. Wares: Boon (opens the normal pick) 120, Temper (an owned Common -> Rare) 90, Augment 140, Mend 30% 70 (Drought applies), Whetstone +15 max HP 80, Reroll +1 40. A ware that no longer fits (swapped boon, full HP) cannot be bought. Keys 1-4, Esc leaves. The bot never opens it. Log: `forgeOpen`, `forge:<ware>`, `shards`.
- Hub (12 places now full): Shard Purse 3 tiers (150/400/800, +25 Shards at the start of a run each), Wider Stock (1200, Pact >= 8). The whole hub 7080.
- Threshold tip (shrine) gets one line about the Forge. Codex: Forge and Shards table, Pact gates in the hub table.
- Regression: new check "forge 0.97.30". Pact 0 replay against 0.97.24 still passes (Shards and the Forge draw nothing from the run RNG; the bot never opens the Forge).

## 0.97.29 (night E1: the hub that changes the run, save reset 5)
- Night 2026-10-15 (Maciej asleep, autonomous; council of 5 personas in `docs/council/`, decision `docs/decisions/001-hub-i-ekonomia.md`). Branch `night/2026-10-15`.
- Hub: 12 places (3 x 4 grid, tile 244 x 104). Flat bonuses capped: Vigor 3 (40/120/240), Might 3 (50/150/300), Swiftness 2, Quick Dash 2 (60/180); Second Chance 500, Fortune 100/300, Arsenal / Sorcery 150. Keen Eye removed (rarity weights were not felt in a run, KNOWN_ISSUES #65).
- New: Augury (2 tiers, 250/600): augment-card chance + `CONFIG.meta.auguryAug` 0.05 per tier (`G.metaAug` in `rollAugment`). Exile (2 tiers, 300/800): `exileBanish` banishes per run; on the boon pick a Banish button (or B) then a fresh boon card: the boon leaves this run's pool (`G.banished`, also skipped by thin-pool fills) and the card is dealt again (`banishCard`, 09b). `RunLog.ev('banish:<id>')`.
- Pact gates (`CONFIG.meta.pactGate`): Augury after a victory at Pact >= 2, Exile at Pact >= 4 (any weapon, `pactBestWon()` from the Pact records). A gated tile shows "Win at Pact N to unlock".
- `saveVersion` 4 -> 5: progress restarts (settings, run log and the Pact key stay), new `resetNote`. Pact 0 with no new upgrades plays exactly as before (replay against 0.97.24 passes): Augury 0 adds 0 to the chance, Keen Eye was 0 in the replay.
- Regression: new check "hub 0.97.29" (gates, Augury chance, banish gone from rerolls, 12 tiles); upgrade-list cost check 3400-4000 -> 4200-8000; sanitize test uses the CONFIG tier count.

## 0.97.28 (tint modes and a Tint A/B bench)
- Maciej's bench 0.97.27 vs 0.97.26 (RTX 4080, 2560x1440, 238 Hz): the exact tint costs on big bodies, not on many small ones. Kiln: JS p95 1.5 -> 11 ms, mean FPS 210 -> 185, worst second 166 -> 128, p99 13 -> 17 ms; Court (tall knights, Champion): JS p95 6 -> 10, worst second 169 -> 138; Frost crowd (9 small slowed foes at once): JS p95 2, no change worth noting; King, Warden, Vault about unchanged. Still no frame > 25 ms on his PC. The look is right ("elegancko").
- `drawStatusTint` (16g) picks how frost / burn tint is made from `CONFIG.perf.tintMode`: `exact` (every frame, default, as 0.97.24), `cached` (per foe a canvas from a small pool, repainted at most `tintHz` 60 times a second: exact pixels, the pose may lag up to 1/60 s; drawn at the foe's current position), `half` (offscreen body at `tintHalf` 0.5 of the resolution, softer edge), `cachedHalf`. `paintTint` holds the shared painting code; `sweepTintCache` returns canvases of foes no longer tinted. Hit flash and corpses stay exact. Headless at 2560x1440 (software rendering, Kiln + 4 Oathknights slowed): exact 63 ms per frame, cached 42, half 63, cachedHalf 39, no tint 44: in software the cost is the drawing itself, not the pixels; his GPU decides.
- Lab: "Tint A/B" bench (`CONFIG.lab.tintTest` = Kiln and Court, once per mode, about 7 min); a Tint row on the Lab screen applies a mode to Lab stage runs, to judge the look. Runs log `lab.tint`, rooms `perf.tintPaints` (cached repaints per frame); logsum shows the mode per scene.
- Regression: new check "tint modes (0.97.28)" (paints per mode over 8 frames at 240 Hz, half scale, the cache empties). The game's default stays exact, so nothing changes outside the Lab until Maciej picks a mode.

## 0.97.27 (exact frost / burn tint back; bench measures it)
- Maciej: the 0.97.25 outline tint looks very bad (visible pixel steps on the model edges). Reverted to the 0.97.24 offscreen `drawTinted` for frost, burn and dying corpses (code restored from the 0.97.24 archive); `bodySilhouette` back to a fixed 96-sample scan. Kept: `silDrawing` (the outline scan ignores `profileOcclusion`, so a body the player stands behind keeps its flames / crystals).
- His first bench (0.97.26, RTX 4080, 2560x1440, 238 Hz, outline tint): all 6 scenes 210-237 FPS, p95 4.5-8.5 ms, max <= 20.9 ms, no frame > 25 ms, JS p95 <= 6 ms. The exact tint must now be measured the same way.
- Run log: every room's `perf` gets `tintMax` / `tint` (tinted bodies per frame, peak and mean; counted every frame, not only in long ones). `logsum.py` prints them; the Lab table has a `tint` column.
- Bench: new scene `crowd` (Frost crowd: Staff frost build, Cinderworks chamber 6, Horde III + Relentless I) for many slowed bodies at once. Existing scenes unchanged, so 0.97.26 results still compare.
- Regression: the tint check now asserts the exact path (one `drawTinted` per slowed foe, no outline fill) and that the outline scan sees a body the player stands behind.

## 0.97.26 (the Lab: a bench and stage starts on Maciej's PC)
- Maciej: balance and performance tests should run on his own PC (headless Chromium says nothing about his GPU), and once the game gets harder, later stages need a way in without playing the whole run first.
- `18b_lab.js`, only with `?lab=1` (`LAB_ON`): a Lab button on the hub's bottom strip opens the Lab screen (Esc closes; Enter does not descend under it). Nothing in it runs in a normal page; `G.lab` stays null.
- Bench: `CONFIG.lab.bench` = 6 fixed scenes (Warden, Kiln, Thornmother, King with a Staff frost / fire build; Court chamber 5 with Horde III + Anointed II; Vault chamber 5 with a Blade fire build and Horde III), fixed seed, build (`CONFIG.lab.builds`), ranks, no hub upgrades, the autopilot in god mode. A scene ends when its room is won (boss down 1.5 s ago, chamber cleared) or after 60-90 s of room time (quick bench x0.5); the next starts on its own (`labTick` from `tick`). Results table on the Lab screen (FPS, p95 / p99 / max, frames > 25 / > 50 ms, JS p95, screen Hz, frame cap, GPU), rebuilt from the lab log after a reload.
- Play from a stage: start of biome 2 / 3 / 4 (its Threshold) or any of the 4 bosses (`labJump`; bosses passed count as slain with time null). Build: generated (`labGenBuild`: the real `openBoonPick` at each depth, an offer after a chamber with 0.85 and one per Threshold passed, a max-HP door with 0.1, cards picked with the offersim model fitted to Maciej's 0.97.20 picks) or rebuilt from a logged run of the hub's weapon (`labReplayBuild`: its picks before the stage's room, its max-HP doors, its hub upgrades; a swap logs only how many augments it carried, so the new boon's first augments stand in). HP on arrival 100 / 75 / 50%. Ranks from the Pact screen, also while the Pact is locked. Restart / Run again repeats the stage (or the bench scene).
- Isolation: `bankRun` returns right after closing the log for a Lab run (no Embers, stats, Pact record), the shrine banks nothing, `RunLog` files Lab runs under `CONFIG.lab.logKey` (`hollowdeep.lab.v1`, max 60; own checkpoint / recover), the run's `lab` field keeps mode, stage, scene, build source and the set-up picks (kept out of `picks`). `RunLog.export(key)`, `countLab()`; `bossTimes` may hold null (also from the debug skip, which crashed the log before).
- HUD: a `LAB` pill on the top wall (left of the Embers); during the bench a line at the floor's bottom with scene, seconds left and "Esc stops".
- `tools/logsum.py`: Lab runs get a `LAB` line (stage, HP, build); bench scenes print as one table per session (with `--perf`: their long frames).
- Regression: new check "lab (0.97.26)": every stage, death banks nothing, Run again, replay of a synthetic logged run, the whole bench with short scenes, save / run log / Pact untouched, Lab screen buttons on the floor, no Lab without `?lab=1`. Gameplay unchanged: the Pact 0 replay against 0.97.24 passes.

## 0.97.25 (frost / burn tint without an offscreen copy per frame)
- Maciej: the drops may come from the frost nova and happen outside the King too, just most visible there. Headless probe, 12 foes on screen: render 2.4 ms per frame plain, 12.3 ms all slowed, 11.9 ms all burning; without `drawTinted` 2.7 ms; the outline scan (`bodySilhouette`) costs next to nothing. The cost is the per-frame offscreen copy of every tinted body (frost, burn, hit flash, dying corpses), not the nova itself. A nova slows a whole group at once, so the cost jumps.
- `drawTintSil` (16g): frost, burn and the dying flash are filled from the cached outline (refreshed every 0.1 s) as one path on the main canvas: columns with one run join into smooth strips, columns with gaps (between legs) stay rects. The hit flash keeps `drawTinted` (exact, 0.1 s). Same probe: 2.6 ms slowed, 3.0 ms burning.
- `bodySilhouette` keeps the runs per column and scans big bodies finer (about 1.25 px per sample, 96-192 samples; the King no longer gets stair-step edges); `silDrawing` makes `profileOcclusion` ignore the player during the scan, so a see-through body keeps its outline (tint and flames).
- Frame log: each logged long frame has `tint` = tinted bodies + dissolving corpses in that frame (logsum prints it), to tell on Maciej's GPU whether long frames line up with tinted crowds.
- Regression: new check "tint (0.97.25)" (no offscreen copy for slowed foes, hit flash exact, fine scan for big bodies). Gameplay unchanged: the Pact 0 replay against 0.97.24 passes.

## 0.97.24 (swaps back with a rest per slot, Rare -> Epic again but rare, frame log from 20 ms, frame cap)
- Maciej's playtest of 0.97.23 (Pact 0, each weapon, no power upgrades): "much harder, still winnable without upgrades". The log agrees for the Blade (21:35, 642 damage taken), not for Bow / Staff (faster than 0.97.20). The 50% REPLACES card changed play: with the wrong boon in a slot the swap was missing, so he waited with slot picks (Blade Dash empty until room 11, Staff Special until room 16). The old "swaps are dead" reading came from slots he was happy with. Upgrades only to Rare: he prefers a lower Rare -> Epic chance to none.
- Decisions (Maciej): option B for swaps, Rare -> Epic 15%, frames > 20 ms logged, a frame cap in Settings.
- `CONFIG.boons.replaceChance` 0.5 -> 1 (one REPLACES card per offer as in 0.97.13). New `slotRejectLimit` 2 / `slotCooldown` 4: REPLACES cards for one slot turned down twice = no swaps for that slot for 4 offers (`G.slotRej` / `G.slotCd`, counted in `noteRejected`, ticked in `openBoonPick`; taking a swap resets the count; a paused slot's card is swapped like an extra one; `RunLog.ev('slotRest:<slot>')`, `swapPaused`).
- `CONFIG.boons.epicUpgradeChance` 0.15: when the Common -> Rare roll (30%) gives nothing, a Rare boon you own may come back as Epic; never from a thin-pool fill. UPGRADE help text and Codex rules updated.
- Offer simulation (1500 runs, model fitted to 0.97.20 offers): 0.97.23 -> 0.97.24: end Common / Rare / Epic 0.2 / 8.7 / 2.2 -> 0.2 / 7.0 / 3.7, upgrades 3.5 -> 4.8, augments 6.2 -> 4.8, swaps 0.54 -> 0.88, REPLACES per offer 0.31 -> 0.51 (the model turns most swaps down, so the slot rest shows here; whether it helps a player who wants a swap only a playtest can tell). `tools/offersim.js`: keys a variant added no longer leak into the next variant.
- Frame log: `CONFIG.perf.logMs` 20: every frame > 20 ms is logged one by one (was > 50 ms; `stallLog` 12 -> 20 per room) with `tk` = the tick's share of the JS time (the rest is render). Run `env` gets `hz` (measured screen refresh) and `cap`. `logsum.py` prints both. In 0.97.23 Maciej's King fights had 1-3 frames of 25-37 ms with 33-41 ms JS each (a JS hitch, ~8 refreshes frozen at 240 Hz) and worst seconds of 123-145 FPS; nothing > 50 ms, so no detail was logged.
- Settings > Frame cap: Off / 120 / 60, applied as a whole divisor of the measured refresh (`screenHz`, `capDivisor` in 19_main: every n-th animation frame is drawn, n = round(refresh / cap)), so pacing stays even; the row says what this screen gets. Saved in the settings (`FPS_CAPS`, sanitized).
- Regression: the 0.97.22 check covers the slot rest and the Rare -> Epic rate (0.152 for 0.15); perf check covers the 20 ms log and `tk`; new frame cap check; Pact 0 replay base moved to 0.97.24 (the plain game changed on purpose).

## 0.97.23 (build D: the Pact)
- Maciej (2026-10-14): all 8 modifiers, Wrathful Lords rank 3 (an extra attack per boss) moved to D.2, one build; unlock after the first victory with every rank open; ranks and records in their own storage key that survives the E reset; costs 1 per rank (Anointed and Lords 2), Embers +10% per point; Deadline drains 2 HP/s.
- `07d_pact.js`: `PACT` (8 modifiers, `max`, `cost`, `desc(rank)`), `Pact` storage (`CONFIG.pact.key` = `hollowdeep.pact.v1`: ranks, best victory per weapon `{ lv, time, ranks, v, date }`, wins at Pact 1+), sanitized like the save; the first start seeds Pact 0 records from the run log's wins. Own key on purpose: 0.97.22 (played in parallel) rewrites the save with only the fields it knows. 'Erase all progress' clears it; a `saveVersion` reset does not. `pactBeginRun` copies the ranks into `G.pact` (all 0 while locked); helpers `pr(id)`, `pactDmgMult`, `pactHealMult`, `pactEmbers`, `bossPhaseAt`, `pactQuicken`, `pactBudget`, `pactOverlap`, `updateDeadline`, `pactRecordRun`.
- Modifiers (numbers in `CONFIG.pact`): Hard Hits +10/20/35% damage taken (`hurtPlayer`); Relentless: foes' recovery states (`recover`, `bite_r`, `retract`, `exposed`, `sweep_r`) and their between-attack timer run x1/0.8, x1/0.65, x1/0.5 faster, wind-ups untouched (`updateEnemy` before the foe's update); Horde: wave budget +20/35/50%, rank 3 lets the next wave in at 4 foes left (was 2); Anointed (cost 2): affixes; Drought: every heal x0.75/0.5/0.25 (`healPlayer`; filling new max HP from a max HP door, Vitality or Fortify is not a heal, new `gain` argument); Scarce Gifts: rank 1 no rerolls + rarity weights without the depth term (`rarityWeights`), rank 2 boon door weight 0.5 -> 0.25 (`makeDoors`), rank 3 no boon in the Threshold; Deadline: 240/200/165 s of chamber time per biome (combat and fountain rooms; pause and boon picks stop the simulation), then 2 HP/s until the boss room (`Deadline: torch out` in the log); Wrathful Lords (cost 2): phase thresholds 75% / 45% (all four bosses via `checkBossPhase`, boss bar ticks follow), rank 2 also boss `recover` and `idle` x1/0.75.
- `11f_affixes.js` (Anointed): `AFFIXES` volatile (on death a 80 px ring, blast after 0.9 s, 16 dmg), swift (move x1.35, recovery x0.6), warded (shield 30% max HP soaks first, back after 4 s untouched, a heavy hit breaks it; `wardAbsorb` in `hitEnemy`, soaked hits show pale blue numbers), mortar (every 5 s a lob at your spot through `reserveShotSlot`, 0.45 s tell, pink pot). `affixPlan` per wave: elites 1/1/2 affixes, foes of the chamber's last wave 0/1/2 (not swarmers), the Champion 0/0/1; a shooter never gets Mortar, a rooted foe never Swift. Log events `kill:<affix>`, `affix:mortar`, `affix:wardBroken`.
- `16t_art_pact.js`: affix rings at the feet, glyph row over the health bar, shield bubble and bar, Mortar glow; Pact modifier icons; the torch glyph. `17e_ui_pact.js`: hub Pact box (replaces Runs / Victories / Best once unlocked; level, Ember multiplier, the weapon's record), the Pact screen (rank pips, all ranks of the hovered modifier, records per weapon, Clear / Done; Esc / Enter close), `Descend · Pact N`, in-run Pact badge and Deadline torch (top-left wall), pause line, summary line (multiplier, bonus, new record).
- Embers banked at the shrine and at the end of a run x(1 + 0.1 x level) (`pactEmbers`; `G.embersPact`). Run log: `pact: { lv, ranks, embers, record }`; `tools/logsum.py` prints a `pact` line. Codex: section "Pakt" (ranks with the game texts, affixes with numbers); the Codex always shows Pact 0.
- Rank 0 = the plain game to the bit: no RNG draw, exact x1. Checked by replaying 5 seeds (3 bot wins in god mode, 2 mortal runs incl. a death, up to 1100 s each) on 0.97.22 and 0.97.23 with the Pact unlocked at 0: identical every 500 steps. A shorter replay is in the regression suite (needs `dist/versions/hollowdeep-v0.97.22.html`).
- Bot, mortal (0.25 s reaction), 3 weapons x 4 seeds, wins / damage per combat room: Pact 0 6/12 and 3/12 in two runs of the same table (it is that noisy), 7.6-7.7; Hard Hits III 0/12; Horde III 15.7-15.9 (twice Pact 0); Anointed III 8.9; Relentless III 7.9 / 11.7; Lords II boss damage 154 -> 225; Pact 10 mix 3/12, Pact 18 and 28 0/12.
- Regression: new checks "pact (0.97.23)" (storage, sanitizing, log seeding, lock, rank 0, every modifier, Embers, records, affixes, log, hub UI) and "pact 0 replay vs 0.97.22"; the menus check covers the Pact screen.

## 0.97.22 (rarity means something again, fewer dead swap cards)
- Maciej (2026-10-14, after the 0.97.20 logs): option E + REPLACES at 50%. Re-reading the 0.97.20 logs first: the claim "the passive cut was eaten by rarity" does not hold. Effective passive mass (sum of rarity mults x 0.75 value cut) fell 14.3 -> 11.3 (-21%, target -25%); slot boons (not cut) rose ~12%. Fills were taken 9 as upgrades / 8 as augments, and 12 of the 21 upgrades came from the regular 30% roll. The real problem: 9 of 11 boons ending Epic, so rarity said nothing.
- `CONFIG.boons.upgradeMax` (1): upgrade cards (the 30% roll and thin-pool fills) only lift Common to Rare. Epic comes only from a boon rolled Epic (rarity weights by depth, Keen Eye unchanged), and a swap keeps it (higher rarity of the two).
- `CONFIG.boons.replaceChance` (0.5): an offer with a REPLACES card keeps it only with this chance; otherwise the card is swapped like the extra ones since 0.97.13 (a Passive / empty-slot boon, else set aside for the thin-pool fill). Rolled only when the offer has one; `RunLog.ev('swapHidden')`, shown by `logsum.py` as "REPLACES held back".
- UPGRADE card help: "Raises a Common boon you own to Rare. Its augments stay. Epic only comes from a new boon found as Epic." Codex rules updated.
- `tools/offersim.js`: offer simulation with the real `rollOffers` / `pickBoon` and a pick model fitted to Maciej's 0.97.20 offers (offer moments from the logs in playtests/). 900 runs: 0.97.21 -> 0.97.22: upgrades 6.1 -> 3.5, augments 3.3 -> 6.0, swaps 0.95 -> 0.53, REPLACES per offer 0.57 -> 0.31, end Common / Rare / Epic 1.2 / 3.6 / 6.1 -> 0.2 / 8.7 / 2.3, rarity mass -7% (augments not counted).
- Regression: the upgrade check uses `upgradeMax`; new check: the roll and the fill never lift a Rare boon, REPLACES share at 0 / 0.5 / 1 (0.5 gives 0.46 of the 1.0 share), held back logged.

## 0.97.21 (run log: each long frame on its own)
- Kolega 2 (Chrome, RTX 4070, 144 Hz) felt stutter at the King; his log: frames > 50 ms per minute King 2.9, court chambers 1.9 (from chamber 4), the rest 0.5-0.6; up to 201 ms. The cause can't be read from per-room totals (p95 JS hides 0.5% of frames, no max).
- `room.perf.cpuMax` and `room.perf.sl`: up to `CONFIG.perf.stallLog` (12) frames > 50 ms per room, each with `t` (s in the room), `ms`, `cpu` (JS), `st` (boss / Champion phase:state), `fresh` (that boss state first seen < `freshS` 1 s ago on this page: first-use costs), `newFoes` (foe types first seen < 1 s ago), `hs` (in a hit-stop), `fx`, `sh`, `n`.
- `tools/logsum.py --perf` prints the long frames under each room. No gameplay change.
- Headless probe (bot vs the King, phases forced, 150 s, SwiftShader): JS per frame 2.5-3 ms on average, at most 14 ms, except one 73 ms frame at the Rend in phase 3 (n = 1). GC main-thread pauses at most 5.9 ms. A synchronous step+render loop gave 500 ms spikes every ~25 frames in every state: an artefact of not yielding to the browser, discarded.

## 0.97.20 (tip panel after Maciej's first look)
- Maciej (screenshot): a room cleared under the panel showed it faded from the start; the door tip named Boon / Embers although the doors were Max HP / Heal (my miss: the text was fixed, not built from the doors); the boon / Embers parts should be on lines of their own; the door plates sat too far from the doors.
- The door tip now has one line per reward behind the doors present (`DOOR_TIP` in 07b: boon, embers, maxhp, heal, fountain), each on its own line.
- The panel picks its place once when it opens: under the door plates (`CONFIG.ui.tipTopY` 114), or near the bottom of the floor when the player stands where it would be. It still fades while the player walks under it later.
- A panel tip also waits for toasts (the boon toast stood over its title).
- Door plates closer to the doors (`CONFIG.ui.doorPlateDy` 26, was 58). Toasts step down 34 px while a middle door is open (`toastShift`), so they sit under its plate.
- Regression: the tips check also covers the lines (1 + kinds of door present) and the placement (bottom when the player stands at the top slot, top otherwise).

## 0.97.19 (tips for new players, door plates always shown)
- Maciej (2026-10-11, decisions 1a 2a 3a 4 all 5 yes 6 now): one-time help for new players, kept in the settings so a progress reset does not repeat it.
- `TIPS` (07b): `doors` (the first door choice: what the door icon means, boon / Embers / Max HP / Heal), `shrine` (the first Threshold: carried Embers at risk, ×1.35 per boss, half kept on a fall, banking), `swap`. `showTip(id)` marks it seen in `settings.seen`; `tipOn()` is false for the bot and with Settings → "Tips for new players" off; "Show tips again" clears the list. `Save.load` keeps only known ids.
- Panel tips (`drawTip`, 17d) sit on the floor under the door plates, do not pause, wait for the room banner, fade to 22% while the player walks under them, and go when the room is left.
- Swap: the first REPLACES pick (click or 1 / 2 / 3) opens a modal (`drawSwapConfirm`): which slot, what goes (rarity), the rarity that stays, the augments it brings, Back / Swap; other cards, R and X do nothing while it is open, Esc = Back. Later swaps pick at once. The bot calls `pickBoon` and never sees it.
- Card help: a '?' on the AUGMENT / UPGRADE / COMBO pills and at the end of the REPLACES band (tilted with the back card) shows a short explanation on hover (`CARD_HELP`, `drawHelpTip`); its click area is first in `UI.buttons`, so clicking it never picks.
- Doors (Maciej): the name plate shows always, not only near the door; the chevrons in front of an open door are gone. Plates: "Boon · a new power", "Embers · for the hub".
- Settings panel taller (tips row). Regression: the tips check (doors once, cleared on leaving, shrine, swap modal, '?' never picks, kept on reset, sanitized, off switch, bot).

## 0.97.18 (save reset for the new boon powers)
- Maciej: force a save reset when the last logged run predates the power changes, so the playtests of build C start from a fresh save.
- Done as a `saveVersion` bump (3 -> 4), the mechanism decided in 0.72, instead of a check on the log: a log-based check needs a one-time marker in the save anyway (otherwise it fires on every page load until a new run is logged), and for Maciej's save (last run 0.97.13) it gives the same result. Difference: a version-3 save resets even if its last run was 0.97.16 / 0.97.17 (nobody besides Maciej plays those yet).
- The one-time notice text moved into `CONFIG.meta.resetNote` (it said "Ember economy and upgrades", now: boons changed, settings and run log kept). The run log is untouched by the reset.
- Regression: a version-3 save resets (Embers, Arsenal / Sorcery gone, settings kept). Checked in a page: the notice fits its box, the second load shows no reset.

## 0.97.17 (run log: frame times per room)
- Maciej: reading the debug FPS counter mid-fight does not work (the heaviest moments are the ones where you look at the fight), so the run log measures it.
- Every room in 'play' (no menus, boon picks, pause) records `room.perf`: frames `n`, average `fps`, frame time p50 / p95 / p99 / max (ms, 0.5 ms histogram, percentiles never above the slowest frame), `low` = worst whole second in FPS, `slow` = frames > 25 ms, `stall` = frames > 50 ms, `cpu` / `cpu95` = our tick + render JS time, peaks `ent` (enemies), `fx` (particles), `shots` (projectiles + hazards + rings + zones), `gap` = intervals > 1 s kept out of the stats (window drag, a stall the tab survived). Thresholds in `CONFIG.perf`.
- The run gets `env`: user agent, GPU name (WebGL debug renderer info, read once per page; empty where the browser hides it), CPU cores, device pixel ratio, canvas size.
- Frame time = interval between two animation frames, i.e. what the player sees; it stretches when the CPU or the GPU falls behind (on a 60 Hz screen a frame that misses vsync shows as 33 ms). `cpu` only covers JavaScript: Canvas 2D work is recorded there and rasterised later on the GPU, so a GPU-bound frame shows a long frame time with a short cpu.
- `tools/logsum.py`: a perf block per run (FPS over play time, typical frame / estimated refresh rate, slow / stall totals, GPU, the 4 rooms with the worst second); `--perf` lists every room.
- About 170 bytes per room, ~5 KB per run. No gameplay change, save unchanged.
- Headless check (SwiftShader, no real GPU): 52.9 FPS, typical frame 17 ms, many 33 ms frames with cpu 1.6 ms, i.e. the headless compositor, not the game's JS. Real numbers need Maciej's PC.
- Regression: perf math on synthetic frames (percentiles, slow / stall, gaps) and real rAF frames reaching the room record with `env`; manual mode counts none.

## 0.97.16 (build C: lower Passives, swaps carry augments, a thin pool fills with upgrades / augments)
- Maciej (2026-10-11, build C of `docs/LOOP_PLAN.md`): Passives lower, no cap, the lighter of the proposed cuts (about -25%); the loop builds stay on 0.97.x.
- Passive numbers moved into `CONFIG.boons.passive` (Common value x rarity mult): Kindled Spirit 0.25 -> 0.19, Brittle 0.2 -> 0.15, Live Wire 0.1 -> 0.075, Ice Ward 0.1 -> 0.075, Fleet Foot 0.12 -> 0.09, Second Wind recharge (Rare / Epic) 10 / 20% -> 7.5 / 15%, Vitality 40 -> 30 HP, Last Stand 0.4 -> 0.3. Bloodletting per rarity (`CONFIG.boons.bloodletting`): 2 / 3 / 4 -> 1 / 2 / 3 HP per kill. Passive augments unchanged.
- Swaps (logs 0.97.10-0.97.13: REPLACES cards taken 3 times in 69): the new boon gets as many augments of its own as the old one had (random, weapon-legal, rolled with the card so the card names them: "Keeps 2 augments: Tailspin, Cyclone", pips under the icon). Build B's "a swap does not punish" now holds for augments too, not only rarity.
- Thin pool (sword 0.97.13: Vitality in 10 of 22 offers, never taken): a fresh boon shown and not taken (pick or Skip; rerolls don't count) twice sits out the next 4 offers (`rejectLimit`, `rejectCooldown`, run log event `sitOut:<id>`). When fewer than 3 fresh boons are left, the empty places get a rarity upgrade or an augment without the chance roll (`fillCard`); then set-aside REPLACES cards; then boons sitting out; only then fewer cards. The extra REPLACES cards beyond `maxReplaceCards` are no longer kept when no other boon is left (they were: 1.71 per late offer in the simulation).
- Offer simulation (150 runs x 24 offers, a player like the logs: first boon fills a slot, every Passive except Vitality / Last Stand, never swaps), second half of the run, before -> after: dead cards (REPLACES + unwanted Passives) per offer 2.13 -> 1.08, offers with 2+ dead cards 80% -> 31%, repeats of the last screen 0.49 -> 0.18 per offer. End of run: augments 2.5 -> 6.4, boons 16.2 -> 14.5, rarity steps 11.4 -> 9.6. The late game moves from swaps / unwanted Passives to augments.
- Run log: '^n' after a REPLACES card = augments it carries, a leading '*' = a fill card. `tools/logsum.py` prints an offer summary per run (REPLACES shown / taken / with augments, fills, skips, most shown, sat out).
- Codex: the slot rule (augments carried) and the thin-pool rule. Regression: build C check (values from CONFIG, sit-out and return, fill without duplicates, last-resort offer, log marker); the slot check expects carried augments.

## 0.97.15 (boon cards name their quality again)
- Maciej: bring back the quality as text, in its colour, small, above the icon or under the name as before. Put under the name (the top row already holds the slot glyph, the corner badge and the AUGMENT / COMBO / UPGRADE pill or the REPLACES band).
- `drawSubLine`: a centred line in several colours that shrinks like `fitText`. Normal card: "Rare · Rime · Passive" with the quality bold in its colour (= the border's colour). Upgrade: "Common → Rare", each in its colour. Combo: "Ember + Rime · Combo" in combo gold. Augment: the second line names the quality of the boon it changes ("Rare · Volt · Passive"), which is also its border's colour.

## 0.97.14 (boon texts: one wording per concept, no "hit")
- Maciej: shorten texts like Hoarfrost's to "Special slows foes by X% for X s"; the word "hit(s)" makes them confusing. All 79 boon / combo / augment descriptions reviewed, 46 rewritten.
- Style: the action is the subject ("Attacks…", "Special…", "Dash…") and its effect on a foe is implied, so no "attack hits" / "special hits"; damage to you is "take damage" (no "when hit", "a hit you take", "not been hit"); one term per concept: "crit" / "crit chance" (no "critical hits / chance"), "untouchable" (no "invulnerability"), "Burn: X per second" and "(stacks with other Burns)", "set off chain lightning"; damage numbers without "damage per second" padding.
- Featherlight shows its dash bonus in seconds (+0.1 s untouchable) instead of "+53% longer dash invulnerability". `num()` rounds to 2 decimals (Wraithwalk's 0.15 s read 0.2). Fracture / High Voltage show the real crit multiplier.
- Frozen Heart reworded to fit four card lines. Bold key phrases follow the new terms (`KEY_PHRASES`: crit chance, crit damage, dash strike; old "critical hits", "attack hits", "special hits" dropped).
- Tests: every description at every rarity fits four card lines, has no "hit" wording and at most 2 decimals (128 texts).

## 0.97.13 (one REPLACES card per offer; calmer boon cards)
- Maciej: at most one REPLACES card per offer (from the 0.97.08 log: 1.56 per offer, 14 of 25 offers with two or more); the cards have too many colours; quality only on the border (thicker, a soft shadow for depth); unify the icon's ring and glyph; the space-bar glyph too square; key terms should stand out without colouring words; some descriptions too long.
- `rollOffers`: `CONFIG.boons.maxReplaceCards` (1); extra REPLACES cards are swapped for boons that keep your slots while the pool has any (replaces the 0.97.10 "never three" rule).
- Cards: the border alone carries the quality (4 px, a glow in its colour, a dark drop shadow); an augment's border is the quality of the boon it changes (its family yellow read like combo gold). The icon (`drawBoonIcon(..., true)` = `drawBoonIconFam`) has ring and glyph in the family colour (combo: half ring per family); the HUD bar and summary keep the old rarity ring (no border there). Card background, sub-lines, pills (`drawTypePill`: AUGMENT / UPGRADE / COMBO, neutral, outlined in the card's edge colour), corner badges, pair hint and replace note are neutral; the orange REPLACES band is the only accent left. Rarity names are gone from normal cards (upgrades still say "Common → Rare"). Combo flair (sparks, running light) removed.
- Descriptions: `richWrap` / `drawRich` draw numbers and key terms (Burn, slow, special(s), attack(s), dash, crit, heal, chain lightning, critical hits, max HP, move / attack speed...) in bold white, the rest in soft grey; a number keeps its unit, also "35% HP". Shorter texts so every card description fits in four lines: Searing Edge, Blazing Wake, Thermal Shock, Frozen Heart, Flare Step, Rime Shards, Shockwave.
- Space-bar glyph: wide and low (34 × 13). Codex boon icons use the family colours too.
- Tests: 500 rolls with three full slots never hold more than one REPLACES card.

## 0.97.12 (card corner glyphs, chain icon, two UI bugs)
- Maciej (playtest of 0.97.08-0.97.11): the REPLACES note overlapped the combo-pair hint on the same card; the card numbers 1/2/3 are useless (everyone clicks), show the input the boon belongs to instead; mark upgrades and combos at a glance; the left HUD box changed width mid-fight when Bloodrush stacks appeared.
- Cards: top left `drawSlotGlyph` (a mouse with the left button lit cyan for Attack, the right one amber for Special, a space-bar key for Dash; Passive none; on a dark chip); top right `drawCornerBadge`: a double chevron up in the new rarity's colour on upgrades, a chain on a card that pairs into a combo. Keys 1/2/3 still pick. A REPLACES card no longer draws the combo-pair text (it overlapped "Replaces ..."); its chain badge still shows the pairing. REPLACES cards get an opaque base, so the card behind no longer shows through the top.
- Combo icon (cards, HUD, Codex): two interlocked chain links (`chainGlyph`) instead of two side-by-side rings.
- HUD: the room for "RUSH ×N" is kept whenever Bloodrush is owned, not only while stacks are up, so the box no longer resizes.
- Tests: the HUD box keeps its width with and without Bloodrush stacks; cards with glyphs, badges and the REPLACES stack render.

## 0.97.11 (REPLACES cards look like a stack)
- Maciej: the orange REPLACES pill had the same shape and place as the AUGMENT / UPGRADE pills, so a swap could be picked in a hurry by mistake; he suggested a second card behind it.
- `drawReplaceBack`: a REPLACES card now has the owned boon's card behind it, tilted, its top edge an orange band with the old boon's icon, name and rarity ("REPLACES Searing Edge · Rare"); the new card lifts off it on hover. The REPLACES pill is gone (no other card has a band like this). The bottom note (what goes, how many augments) stays. Title and subtitle moved up 12-16 px to make room.

## 0.97.10 (boon offers: Skip, and never three REPLACES cards)
- Maciej (playtest of 0.97.08/0.97.09, mid-run): an offer of three cards that all replaced owned slot boons left no way out (one reroll per run).
- `rollOffers`: if all three new-boon cards would replace a slot boon while a boon that keeps your slots (a Passive, or a boon for an empty slot) is still in the pool, one of them is swapped for such a boon. Upgrade, augment and combo cards never replace, so the guarantee survives them.
- `skipBoons`: a Skip button (and X) on the boon screen turns the offer down for `CONFIG.boons.skipEmbers` (25) carried Embers; the build is unchanged; the run log records `took: -1`. The "all boons claimed" fallback uses the same number. Reroll moved left of centre, Skip right of it.
- Tests: 500 rolls with all three slots full never give three REPLACES cards; Skip returns to play, adds the Embers, keeps the boons and logs -1.

## 0.97.09 (Codex: boon filters work, cleaner boon tiles)
- Maciej (before the 0.97.08 playtest): the family chips in the Codex boon section did not filter anything, and some tile texts broke lines oddly.
- Filter bug: `applyBoonFilter` set `hidden` correctly, but `.boon { display: grid }` overrode the attribute, so every tile stayed on screen (the old test only read the DOM). Fix: `[hidden] { display: none !important; }`.
- Tiles: one sentence for all three rarities when only the numbers differ, the numbers side by side in rarity colours ("9 / 14.4 / 19.8"; `rarityText`, falls back to one row per rarity, e.g. Second Wind); augments as a name line above their text (they used to sit in the 62 px rarity column: "◆" alone, "Lingering / Heat"); combo text full width; a number keeps its unit on the same line (`glueHtml`). Slot shown as "Attack (LMB)" etc. Chip counts now equal what the filter shows (a family chip includes its combos).
- Game: `wrapLines` keeps a number with its unit (s, px, HP) on boon cards.
- Tests: the Codex check presses Ember / Special / Combo and counts tiles actually on screen (`getClientRects`) against the chip count; it fails on the 0.97.08 Codex (31 tiles shown for Ember).

## 0.97.08 (boon slots: one Attack, one Special, one Dash)
- Maciej (loop thread, build B of `docs/LOOP_PLAN.md`, variant a): every run piled up every attack, special and dash boon (his 0.97.07 staff run held all 5 Attack boons at once), so a "build" was "take everything".
- Slots: `CONFIG.boons.slots` = Attack (LMB), Special (RMB), Dash hold one boon each; Passive and Combo stay unlimited. Second Wind moved to Passive (a plain +1 dash charge). Each slot now has one boon per family (5 each).
- Replacement: `markReplace` marks every offered boon whose slot is taken (`card.replaces`) and raises its rarity to the owned one's if that is higher; `pickBoon` removes the old boon with its augments. A combo already taken stays. Upgrade and augment cards never replace. Run log: `id:R>old`.
- New boons (numbers in `CONFIG.boons`): Hoarfrost (Rime / Special: special hits slow 40% for 2.5 s × rarity), Updraft (Zephyr / Special: the special refills a dash charge, +25% × rarity move speed for 2 s), Reaping (Wraith / Special: +15% × rarity special damage, special kills heal 3 × rarity; `e.lastKind` records the killing blow), Soul Drain (Wraith / Dash: 8 × rarity damage to foes dashed through, 1 HP each, up to 3 per dash; boss parts never heal).
- Eight augments (49 in all): Cold Snap, Glacial Edge (Hoarfrost), Cyclone, Tailspin (Updraft), Execution, Grim Harvest (Reaping), Wraithwalk, Hollow Mark (Soul Drain). Combo ingredient lists include the new boons where their family fits (Thermal Shock, Superconductor, Frozen Heart, Slipstream, Bloodrush, Funeral Pyre).
- UI: the card names the slot ("Wraith · Attack (LMB)"); a replacing card gets an orange REPLACES ribbon and "Replaces X (Rarity)" / "Its N augments go with it" in the flavour's place. The HUD bar shows the three slot boons first. Codex: the boon rules explain slots.
- Bot: `botBoonPick` takes the first card that does not replace a slot boon. Navigation fix: pressed into a block (its grid cell counts as blocked), the bot walked straight at the goal forever (a rooted Vinelasher behind a block hung the full-run test); it now steps to the nearest reachable cell first.
- Bot measurement, same seeds 21-24, god mode, before -> after: blade 798 -> 1075 s, bow 985 -> 1234 s, staff 767 -> 958 s; boons per run 18-21 -> 12-16; bosses 3-4 about 1.5-2x longer. The bot picks blindly, so a player will build stronger.
- Tests: slots (counts, Second Wind Passive, replacement keeps rarity / drops augments / keeps combo, 300 rolls all marked, run log, bot, HUD order) and the four new boons with their eight augments.

## 0.97.07 (side view only: the top view removed)
- Maciej (loop thread, 2026-10-10, build A of `docs/LOOP_PLAN.md`): drop the top view from the game and the Codex before the mechanics rework, so new art, animations and foe variants are drawn once.
- Game: `profileOn()` and the `profileArt` setting are gone; the 22 view branches keep only their side-view path (spawn dial, Kiln valves, shot offsets and shadows, depth rims / bursts, court columns and shaft beams, crescent / sun-wave shots, Thornmother lash spikes). `drawEnemyBody` draws `PROFILE_ART` only (every foe, boss and boss part has it), exactly as the side view did before (the old top-view biome trim `foeTrim` never ran there).
- Removed dead top-view art: the whole `16c_art_crypt_foes.js` (Husk, Bonecaller, Brute, Swarmer, Hexer), `drawWarden`, `drawKiln`, `drawStoker`, `drawThrall`, `drawFlarecaster`, `drawBulwark`, `drawSporecap`, `drawLasher`, `drawStalker`, `drawThornmother`, `drawThornPartTop`, `drawCourtFoeTop`, `drawKingTop`, the top-view player body, `drawBlade`, `drawStaff`, `bladeAngle` and the helpers only they used (`shadedFill`, `rimLight`, `localLight`, `LIGHT`, `gradCache`, `THRALL_PLATES`, `drawFist`). About 840 source lines; the game file 912 -> 839 KB, the Codex 1010 -> 935 KB.
- Settings: the view toggle is gone (the box is shorter and centred on the floor). Old saves load as before; their `profileArt` / `viewDefault` keys are simply ignored (no `saveVersion` bump).
- Codex: no view switch (the top bar's settings menu removed with its CSS); thumbnails, lineup, pose sheet and the live inspector draw from the side.
- Check: the same seeded bot run (all 4 biomes and bosses, 21 frames, animation clock frozen, rAF off) renders pixel-identical in 0.97.06 and 0.97.07.
- Tests: the settings check now asserts there is no view setting and that an old save that chose the top view still loads; the court / king render loops run once (side); the Codex check asserts there is no view switch at all.

## 0.97.06 (run log 2: what happened, not only what hurt)
- Maciej (after 0.97.05): extend the log for balancing, and add any other useful measurements right away. Each run now carries `log: 2`. Per room:
  - `dealt`: damage the player dealt by kind (`attack`, `special`, `chain`, `combo`, `dash`...; Burn split by source, e.g. `burn:cinder`), from `hitEnemy`.
  - `heal`: HP actually healed (fountain, boons, heal on kill), from `healPlayer`. `hpMin`: the lowest HP after a hit in that room.
  - `killsBy`: kills by foe type (boss parts are not kills).
  - `ev`: counters: `dash`, `special`, boss parts `broke:thornroot` / `broke:broodpod` / `crushed:broodpod` (by her own roots) / `broke:thornpetal`, `hatched:broodpod`, `fed:stoker`, and `<ring kind>:missed` (an expanding ring that never hit: e.g. `pollen:missed` = the pollen burst dashed through or outlasted).
  - `fight` (boss rooms and the court duel's Champion): `who`, `st` = how many times each state was entered (every attack wind-up, windows such as `overheat`, `uprooted`, `bared`, `burst`, King `guard` / `stagger` / `rend_w`...), `dmg` = damage to the boss split armored / normal / exposed by its multiplier at the hit (+ `parts` for the Thornmother's parts), `phases` = seconds per phase (phases 2-3 include the 1.8 s transition; the fight starts after the intro).
- Hooks: `RunLog.ev / kill / healed / dealt / bossTick / bossDown` (`bossTick` from `updateEnemy` for bosses and the duel's Champion); `closeRoom` rounds the sums (`tidy`). The Codex stubs all `RunLog` writers as before.
- New `tools/logsum.py`: a readable summary of one or more exported logs (dedupe by date, per biome damage taken and lowest HP, per boss: time, hits by source, phases, damage classes, states, events, damage dealt). Works on old logs too (fewer fields).
- Tests: the thornmother check also reads the log (states, phase starts, damage classes, parts broken / crushed / hatched, `pollen:missed`); the kiln check sees `fed:stoker`; the run-log check needs `log: 2`, `dealt`, `killsBy`, `hpMin`.

## 0.97.05 (Thornmother: the top root moved aside)
- Maciej's playtest of 0.97.04 (2 wins, blade and bow): phase 1 reads at once (cut the roots), the phases are "very nice" design-wise; the root straight above her (layouts 1 and 3) was partly hidden by her head in side view. Thornmother 41 / 39 s, 0 / 66 damage (all from her root fan); Kiln 30 / 31 s; King 1:58 / 0:56. Balance is for 0.98 (Maciej: a wider topic).
- `CONFIG.thorn.anchors.layouts`: the top root moved from x 640 to 470 (layout 1) and 810 (layout 3), clear of her head whichever way it leans (head ≈ x 530-750 at y 110-290 in side view). Screenshots of both layouts with the player on either side.
- Tests: the thornmother check also asserts that no layout puts a root above her within 160 px horizontally.

## 0.97.04 (The Thornmother rebuilt)
- Plan from STATUS 5a (her verb: targets and priorities), details accepted by Maciej before coding. HP unchanged (4000 ×1.6 = 6400): the target is the old fight length, difficulty from mechanics. Old moveset trimmed: burrow + BLOOM OPEN and the Sporecap summon are gone; root fan and thorn ring stay in every phase, seeds only in phase 1.
- `CONFIG.thorn` rewritten (attacks list their `phases`); `16j_boss_thornmother.js` rewritten.
  - Phase 1 Rooted: 3 Anchor Roots (`CONFIG.enemies.thornroot`, 160 HP ×1.6) in one of 3 fixed layouts round her (`anchors.layouts`, nudged off stone by `thornSpot`); a glowing vein runs from each to her. Body bark ×0.35. The root being cut (not by Burn) answers after 0.35 s with a fan of 3 root lines at the player (0.8 s, to the wall, 14; 3 s cooldown per root; cutting it mid-wind-up cancels it). All cut = Uprooted: 0.5 s fall, 6 s helpless at ×2, then the roots sprout in the next layout (1 s, untouchable) and the bark returns.
  - Phase 2 Mother: walks on her roots (60 px/s, keeps 170 px). Thorn Lash: a 130° wedge, 210 px, fills over 0.65 s (aim locks 0.2 s before), 18 + knockback, only within 240 px. Brood Pods: first 1.5 s into the phase, then every 8 s, 2 pods lobbed to your sides (140-330 px from her); each roots (`CONFIG.enemies.broodpod`, 50 HP ×1.6) with a growth dial on the floor and hatches a Sporecap after 5 s; cap 4 pods + Sporecaps. Her root fan crushes pods in its lanes.
  - Phase 3 Heart Bloom: 0.5 s into the phase (then 5 s after each cycle) she plants and charges 8 s (the charge is an overlay: roots and ring continue, no walking or lash); body ×0.5; 4 Heart Petals (`CONFIG.enemies.thornpetal`, 90 HP ×1.6) beside and in front of her (never behind her side-view body). All broken = Heart Bared (5 s helpless, ×1.5). Otherwise a pollen wave (`G.rings`, kind `pollen`: 560 px/s, 20 px band, 26, full strength to the walls, columns don't block). With dash i-frames 0.18 s the window to dash through is ~0.10 s standing, ~0.15 s dashing into it; dashing away fails.
- Boss parts are enemies with `def.part`: `killEnemy` breaks them without kills, Embers, heal or on-kill effects (`withered` skips `onDeath` when a phase removes them); never shoved (`separateBodies`); `def.ghost` (pods, petals) don't block the player. They keep on-hit effects (Burn, chain). Parts are pinned in their `update` (Second Wind's gust adds velocity directly).
- Readability: part hits show their own lime numbers (`COLORS.thornPart` via `hitTint`); floor marks (root veins with sap pulses, pod growth dials that turn red at 75%, petal stalks, a pulsing ring round her while charging); HUD under the boss bar via the new `def.subBar` (ROOTS pips + "CUT THEM: SHE FALLS"; POLLEN gauge + PETALS pips in one row); boss bar labels BARK / CHARGING / UPROOTED / HEART BARED; title subtitle "Cut her roots"; new phase banners.
- Seeds and brood pods are green (`look: 'seed'` on lob hazards) and leave her maw in side view (`markMuzzle`), part of known issue #3. Lob hazards got an `onLand` hook.
- Side view: she walks on her roots (sway, bob, roots stepping), the lashing vine arm swells, draws back beside the head and cracks across the floor, she topples when Uprooted (roots curl in the air), her heart fills with gold while charging; new `16s_art_thorn_parts.js` (Anchor Root: a thorned root arch with a sap bulb that flares red when it answers; Brood Pod: a pod on a stalk with a shape inside, faster beat as it ripens; Heart Petal: a standing petal with pollen veins filling with the charge). Top view: stand-ins only (Maciej: the top view is going away).
- Bot: hits her parts first (pods weighted by ripeness), the boss only while Uprooted / Bared; dodges the root reply and the lash, dashes into the pollen wave.
- Codex: new Thornmother card (phases, Uprooted, lash, pods, Heart Bloom) and cards for the three parts (summoned by her, phase noted), pose rows (walk, lash, uproot, charge, bared, parts), inspector attacks.
- Tests: the thornmother check now covers 3 roots, bark ×0.35, root reply hurting, parts giving no kill / Embers / heal, Uprooted ×2 and regrowth in another layout, phase 2 pods hatching and being crushed by her roots, the lash, phase 3 petals -> Bared ×1.5, the wave hurting a player standing still and missing one with dash i-frames; side-view states for every new state and part.
- Bot, 9 runs (god mode for time, 3 weapons × 3 seeds, the same runs for every boss): Thornmother 47-131 s, avg 82 (blade 62-84, staff 47-85, bow 79-131); the old Thornmother was avg 78 on the same kind of runs (0.97.02). Same runs: Warden avg 58, Kiln avg 100 (bow 117-210), King avg 81. Uprooted 1-2× and Heart Bared 0-2× per fight, the pollen burst went off in 3 of 9 fights. Bot phase lengths 14-53 / 15-38 / 18-40 s. HP left at 4000.

## 0.97.03 (Kiln fixes after Maciej's playtest of 0.97.02)
- Playtest (3 runs, one per weapon): the design is better and the phases differ more, but the back / valves were not readable (extra damage only by accident); no Stoker was ever seen; the lava band should keep the floor's proportions. Kiln 41 / 58 / 44 s (his old Kiln: 35-76 s, avg 50), 0 / 53 / 0 damage.
- Stokers were a bug: their clock only ran while the Kiln stood idle, so the first pair came 12-19 s into phase 2 (bot probe), after his phase 2 was over. Now the clock runs all phase and the first pair is called as phase 2 starts (they arrive ~3.5 s in, ~9.5 s when an overheat is running); then every 12 s (was 13), and they bleed 50 Pressure (was 60).
- Valve readability: a filled cyan sector on the floor behind it (radial fade, dashed outer edge, pulses faster with Pressure), not only the thin arc; valve hits show cyan numbers and sparks (`def.hitTint` in `hitEnemy`), front hits stay grey; the Pressure gauge is wider and thicker (340 × 8) with `VALVES: ITS BACK` beside it; the boss title's subtitle reads "Its valves are on its back".
- Meltdown lava keeps the floor's proportions: `meltdown.stepFrac` 0.075 / `maxFrac` 0.3 of each half (width and height), `kilnSafeRect(frac)` (was the same 40 px from every wall, so the top and bottom closed in twice as fast). Final safe floor 840 × 414 (was 940 × 332).
- Bot: same rules. Bot, 9 runs (god mode for time): 46-173 s, avg 83 (blade 46-86, staff 53-72, bow 76-173), 1-3 overheats, 0-56 would-be damage.

## 0.97.02 (The Kiln Colossus rebuilt)
- Maciej (after 0.97.01): bosses 2-3 were turrets (stand still, you dump damage and step out of red), every phase only scaled numbers, and the damage windows were timed (one special each). The Kiln is now a fight about position: you overload it yourself.
- `CONFIG.kiln` rewritten (HP 3500 -> 4700 before ×1.3 = 6110, under the Thornmother's 6400; each attack lists its `phases`). Maciej: scale it to today's game (harder than before through its mechanics, not more HP than bosses 3-4); global scaling stays for 0.98. `16f_boss_kiln.js` rewritten (AI, telegraphs); top view and side view updated.
  - Pressure: front and sides armored (×0.6). Hits whose direction runs along its facing (from behind, ±60°) land on the valves: ×1.25 and Pressure (0.2 per damage, at most 16/s; leaks 6/s after 2.5 s without valve hits). Full Pressure interrupts anything: the valves blow (0.9 s, r 165, 18, knockback), then 5 s standing still with the core open (×2 from any side). New hooks in `hitEnemy`: `def.hitMult(e, o, kind)` (per-hit multiplier; damage text amber / grey by the total) and `def.onDamage(e, dmg, o, kind, hm)`.
  - Phase 1 (Banked Fire): stands, turns 0.85 rad/s (you can out-circle it). Flame breath (0.85 s wind-up showing the whole sweep and its direction; a ±13° cone, 360 px, sweeps 110° through where you stand in 1.7 s; pillars stop it; one hit, 20; it doesn't turn meanwhile). Exhaust: after 1.4 s spent behind it within 215 px, a 130° blast backwards (0.65 s, 20, knockback). Beams (2, no longer followed by an exposed window), ember rain, vent.
  - Phase 2 (Torn Loose, 66%): walks (62 px/s, keeps 150 px), turns 1.45 rad/s; its steps leave slag pools (r 32, 5 s, 7). Anvil slam (0.8 s, circle r 82 in front, 24; then 3 fissures, 430 × 30 px, erupt 0.45 s later, 18). One lava wedge toward you (flood). Stokers: every 13 s (first after 3 s) 2 come out at the side walls and run to its back; one that arrives turns the valve for 0.7 s and bleeds 60 Pressure. A dashed line on the floor joins each Stoker to the valves.
  - Phase 3 (Meltdown, 33%): the shell cracks: no armor, no Pressure, ×1.2 faster; walks, slam, beams (3), breath, rain, vent. Lava creeps in from the walls by 40 px every 6.5 s (a red dashed line 1.5 s before each step), stopping 130 px from the walls; 12 per hit when you stand in it (a dash crosses safely).
- New foe `stoker` (`CONFIG.enemies.stoker`, 40 HP): a Cinder Thrall body with a brass valve wheel on its back (top and side view via a proxy of the Thrall art), the Thrall's death flare; ignores the player; crumbles in phase 3.
- HUD: a thin Pressure gauge under the boss bar (`drawPressureBar`, OVERHEAT while blown); `def.armorLabel` (FRONT ×0.6 · VALVES (BACK) ×1.25). Valve arc on the floor behind it (cyan, brighter with Pressure); in side view a valve wheel + pressure gauge on the shoulder away from where it faces; legs stomp when it walks; a flame jet from the furnace door during the breath.
- Bot: kills Stokers first, works the valves from behind (melee close, ranged 230 px), dodges breath (outruns the sweep, dashes through into the swept part), exhaust, slam + fissures, overheat blast and the lava. Codex: new Kiln card (attacks by phase), Stoker card (summoned by the Kiln), pose rows, inspector attacks.
- Tests: the kiln check now covers front ×0.6 / valves ×1.25, Pressure, overheat ×2 and reset, a Stoker bleeding Pressure, no beams while lava, meltdown lava hurting; side-view states updated (+ Stoker).
- Bot, same runs (god mode for time, would-be damage counted, 3 seeds × 3 weapons): Warden avg 50 s, Thornmother avg 78 s, Kiln 0.97.01 avg 76 s; Kiln 0.97.02 45-185 s (blade 45-82, staff 63-86, bow 112-185: the bow bot struggles in phase 2 against the walking Kiln), 1-3 overheats per fight, 0-52 would-be damage. A first try at HP 7000 (bot avg 115 s) and an HP floor on phase thresholds were dropped before release (Maciej).

## 0.97.01 (The Eclipsed King: the final boss)
- Biome 4 now ends with its boss (`CONFIG.biomes[3].boss = 'king'`); the boss room's door is the exit, the run ends 3 s after he falls. Arena `KING_ARENA` (The Throne of Dusk): open floor, four court columns in the corners.
- New module `16r_boss_king.js` (AI, telegraphs, side-view pose, sun / eclipse halo, sunwave art), numbers in `CONFIG.king` (HP 6000 ×1.8 = 10800, r 28, speed 150; damage ×1.45 from the biome).
  - Phase 1 (The Last Light): walks you down to sword's reach (`keep` 110), circling. Cut chains of 3 with a changing rhythm (wind-ups 0.5 / 0.3 / 0.62 / 0.28 / 0.55 s, 140°, 112 px, 20); pips over the arc show how many cuts are left. Parry stance as the Oathknight (45 / 55 / 65% by phase when pressed, 0.2 s raise, 1.1-1.4 s, ±80°; riposte 0.3 s, 170 px, 26). A Blade special / full-charge arrow into the stance breaks it: 1.8 s stun, ×1.5 damage (the boss bar shows GUARD BROKEN). Lunge from > 280 px (0.7 s, lane 440 px, 24). Backstep when hugged (usually followed by the lunge).
  - Phase 2 (Sunfire, 66%): chains of 4, the last one an overhead (circle r 86 + a 420 px line of light, 26). A spin after the lunge (r 120, 20). Sunwaves: 3 waves of light along shown lanes (380 px/s, 18). Pillars: sunlight falls on you and around you (6 × r 70 after 1.1 s, 20; hazards of kind `sun` without foe damage).
  - Phase 3 (Eclipse, 33%): the floor darkens (bodies and telegraphs stay bright), the moon covers his sun halo, everything ×1.2 faster, chains of 5, 5 sunwaves, two pillar waves (the second falls between the first), two returning moon crescents (the Adept's flight), and the Rend: he vanishes (untargetable 0.35 s) and appears at the end of an X through where you stand (0.8 s, arms 360 × 44 px, 30), three times, then stands spent for 1.8 s at ×1.3 damage (SPENT).
- `vulnLabel` may be a function (boss bar). Bot: dodges every King move (off the X between its arms), circles his guard. Codex: King card with attacks by phase, pose-sheet rows, inspector.
- Tests: king check (exit door, parry -> riposte, break -> ×1.5 and back, phases, Rend X hurts on the cross and not between the arms, spent, pillars / waves / crescents, every state in both views and phases). Full god-mode runs now beat 4 bosses (Staff 12.6 min).
- Bot vs the King (mortal, dodge 0.25 s, 18 boons, 2 seeds per weapon): Blade 133 s / died at 16%, Bow 134 / 174 s, Staff 93 / 126 s; 0-5 hits taken (combo, pillars, lunge, riposte, crescents).

## 0.97.00 Codex update (same game build; the Codex is not archived)
- The Codex shows the side view by default, like the game. One view setting for the whole page (`VIEW` in `wiki.js`) in a settings menu in the top bar (⚙ Ustawienia, checkbox "Widok z boku"); the per-entry, lineup and inspector view chips are gone. Not saved (the Codex writes nothing).
- Fixed: the pose-sheet rows for the Oathknight's and the Champion's guard read `e` that did not exist (the sheet threw on those types). New test hook `poseAll()` renders every row; the codex check covers the default view, the switch and every pose row.

## 0.97.00 (biome 4, The Gloaming Court, without its boss yet; side view is the default camera)
- Versioning: `VERSION` is three-part from now on (`0.97.00`); archives are `dist/versions/hollowdeep-v0.97.00.html`.
- Side view by default: `defaultSettings().profileArt = true`; settings saved before 0.97 (no `viewDefault: 2`) get it switched on once, after that the player's choice is kept. Settings label "Side view (off: top view)". Toggling it rebuilds the static layer (`setOpt`), since court columns draw differently per view.
- New biome 4 `court` (`CONFIG.biomes[3]`, HP ×1.8, damage ×1.45): 6 chambers, `boss: null` until 0.97.01 (the run ends at the exit door after chamber 6). Budget 18 + 3.2/chamber with foes costing 5-6: about 4 foes in chamber 1, 7-8 in chamber 6 (other biomes: 9-15). `eliteChambers: [6]` (Elite Gilded Brute), new `duelChambers: [3]` (one wave: the Sunsworn Champion alone, `G.duel`, the boss bar shows its HP and the flare threshold).
- Layouts (`COURT_TEMPLATES`, only in the court): Open Court, Colonnade, Broken Nave, Fallen Colonnade. 2-4 columns (40×40) near the walls, sometimes a fallen column lying low. In side view the columns are upright (heights 135-210, broken tops, capped so they never reach the wall strip) and sorted with the bodies by their front edge (`drawEntities`); a column turns see-through (`columnAlpha`) when the player (0.3), a foe, a hazard, a spawn or a reward is behind it. In top view they are column tops on the floor. This fixes KNOWN_ISSUES #1 for the court only.
- Look (`BIOME_LOOK.court`, new module `16p_art_court.js`): polished marble slabs with veins and gilt seams, ash drifts, an eclipse mosaic instead of the rune circle (faint on purpose), gilt sun lamps on the walls, falling ash (some flakes still glowing), warm gold + cold moon fog.
- Sunshafts (`CONFIG.court.shafts`, `G.shafts`, `initShafts` / `updateShafts` in 16p): 1-2 light pools (r 82) drifting across the floor; every 3.5-5.5 s one stops and kindles for 1.15 s (a hazard of kind `sun`: the usual red circle with gold dashes, `depthCircle`), then flares: 16 to the player, 60 to every foe in it (`envDamage`: no boons, no crits). Only while a combat room is being fought. In side view a leaning column of light falls on the pool (`drawShaftBeams`).
- New foes (`11e_enemies_court.js`, art `16q_art_court_foes.js`, side view only; top view gets stand-ins):
  - Oathknight (150 HP, cost 6): circles in, two-cut combo (0.5 / 0.32 s wind-ups, 120° arc, 14 each). When pressed (a swing or special nearby, a shot flying at it) it may raise a guard (55%, every 3.2 s): 0.18 s raising (hits still land), then 1 s parrying from the front (±75°, gold arc on the floor, light running up the blade). A parried hit (attack / special) does nothing and, within 230 px, is answered by a riposte (0.34 s, a lane, 120 px thrust, 20). Side / back hits, burns, chains, dash strikes, runes and sunshafts ignore the guard; Blade special and full-charge arrows break it (1.3 s stun).
  - Dusk Lancer (110 HP, cost 5): keeps 190-300 px; aims 0.85 s (lane on the floor, locks for the last 0.22 s), crosses 340 px in 0.24 s (18), then 1 s exposed. Too close: a spear sweep (r 92, 12, knockback).
  - Crescent Adept (75 HP, cost 5, ranged): aims 0.9 s with the path shown (lane + chevrons pointing back + a ghost crescent at the turn), throws a crescent that flies out up to 400 px (slows at the turn), then homes back into its hand; 13 on the way out and back (`pr.move` / `pr.pierce` / `pr.ghost` / `pr.caught` in `updateProjectiles`). Throws again only when it is back.
  - Sunsworn Champion (1100 HP, chamber 3's duel): the knight's guard and riposte (60%, 1.3 s), three cuts (the third an overhead: circle in front + a line of light 300 px), a lunge from range (360 px lane), below 50% HP a sun flare (r 150, 22, knockback).
  - Knights, lancers and the Champion share an attack token: at most 2 winding up or striking at once (`courtTurnFree`).
  - Court variants for crypt foes (`FOE_VARIANTS.court`): Gilded Brute / Elite Gilded Brute / Eclipse Hexer (+ unused husk / bonecaller / swarmer names).
- Bot: dodges the cuts, overhead, ripostes, lunges, lane thrusts and sweeps; circles a knight in guard instead of hitting it.
- Codex: the four court foes (texts, pose sheet rows, biome 4 group).
- Tests: side view default + one-time flip; court check (layout, shafts, parry -> riposte, side / raising / break land, cuts, lancer lane, crescent out-and-back, sun flare hurts the player and foes, duel, columns see-through, every state renders in both views). Full-run frame budget 15 -> 25 min (four biomes; god-mode bot: 11.9 min, Staff 11.1 min).
- Bot through the court (mortal, dodge 0.25 s, 14 boons, 2 seeds each): Blade / Bow / Staff all clear it, 0-23 damage per room; duel 35-36 s (Blade), 24-31 s (Bow), 16-21 s (Staff). Blade with 4 boons: 1 of 2 died in chamber 5. The bot dodges near-perfectly, so these are optimistic.

## 0.96 (the Staff: a third weapon, unlocked by Sorcery in the 9th hub slot; new hub weapon art)
- Staff (`CONFIG.staff`, `10_player.js`): hold LMB for bursts of 3 bolts (7 damage, 0.08 s apart, then 0.34 s: a burst every 0.5 s, 42 DPS before boons; range ~450 px, no pierce, move ×0.7 while firing). Bolts are `G.arrows` entries with `bolt: true` (own `hitR`, drawn by `drawBolt`). Every bolt that does damage gives +1 Charge (max 12; a Bulwark's shield gives none). Attack speed shortens gaps and recovery; Windrunner / Lightfoot multiply the whole burst. A dash cuts a burst short.
- RMB: `castRune` plants a rune at the cursor (max 320 px, pulled back out of walls / obstacles, `runeSpot`) that erupts after 0.75 s (`G.runes`, `updateRunes` after the arrows): 26 + 3.5 per Charge damage (68 at 12), radius 78 + 2 per Charge (102 at 12), kind `special` (Cinder Burst, Surge, Overcharge… apply), line of sight from the rune, skips airborne foes; spends all Charge; cooldown 4.5 s. A full-Charge rune is a heavy hit (interrupts wind-ups, knockback 420). Bulwark: any rune passes the shield (`o.rune`), a full one breaks the guard from any side.
- Augment `weapons` filter (`rollAugment`): Shockwave (heavy hits) is offered only with the Blade and the Bow; the Staff has no heavy attack.
- Meta: 9th upgrade Sorcery (135 Embers) unlocks the Staff; `WEAPON_UNLOCK` / `weaponUnlocked()` replace the bow-only checks in the loader, `setWeapon` and `applyMeta`. The save stays version 3 (a new id is readable; nothing to reset). Upgrade total 3710 -> 3845.
- Art (new module `16o_art_staff.js`): the staff in top view (rests on the right, swings onto the aim to fire) and side view (held upright, the crystal tips toward the aim when firing, raised to cast); violet bolts; the rune on the floor (fills from the centre, inner ring and sigil turning, full rune with a dashed outer ring, spokes and studs; `depthCircle` in side view); a faint dashed preview of where the rune lands while it is ready; HUD: rune glyph in the special ring and a Charge arc around it. New sfx `staffBolt`, `runeCast`, `runeBlast`.
- Hub: three weapon cards with proper illustrations (`drawWeaponArt` in 17b): Blade (two-tone bevelled blade, fuller, swept gold guard, wrapped grip, gem; a glint runs along it when equipped), Bow (recurve limbs, wrapped grip, drawn string with a steel-headed arrow), Staff (crystal in a silver crown, ribbons, orbiting motes). "Requires <upgrade>" for locked weapons. Controls text per weapon (`WEAPON_HELP`).
- Bot: staff branch (kites at ~240 px, walks round obstacles first when it has no line of sight, casts the rune at 2/3 Charge, on a pack of 3 or at a target it can't shoot). Codex: Staff card, Bulwark counter text.
- Bot table (dodge, 0.25 s): with 8 damage per bolt the Staff won 3/3 (612 / 551 / 676 s) vs the Bow 3/3 (744 / 600 / 829 s) and the Blade 1/3; bolt damage cut to 7. With 7: 6/6 wins, 501–649 s (mean ~590 s); no-dodge dies at the Warden or in biome 2 (Bow: at the Warden). Still ~15–20% faster than the Bow on the bot, inside the table's known noise; no further cut before Maciej plays it.
- Tests: staff check (unlock, bursts, Charge, delayed rune, shields, no Shockwave), the Staff through a full god-mode run, staff in the side-view render loop and the `--balance` table. The 0.95 augment check stopped real waves (`waveDelay`): stray spawns had made the Forked Bolt count depend on earlier tests.

## 0.95 (augments for every family; every Burn stack ticks on its own)
- Burn: each stack keeps its own tick clock and deals its own hit (`hitEnemy(..., { kind: 'burn', burnSrc, rank })`): strongest at 100%, the rest at `burnStackShare`, ranked at tick time; stacks past `burnMaxStacks` do not tick. Burn numbers use the source's colour (`BURN_COLORS`) and a lane by rank (0, −26, +26, −52 px, drifting outward); in side view they start where hit numbers do. Before (0.94): one summed number per tick.
- `augmentChance` 0.3 -> 0.25 (Maciej).
- 32 new augments, 2 per boon (41 in all), hooks in `09d_augments.js`, numbers in `CONFIG.boons.aug`:
  - Rime: Lingering Frost (Frostbite slow 4 s), Rime Shards (slowed foe bursts on death: 12 + slow, 90 px), Cold Front (nova radius 135), Shatterstep (nova 15 damage, ×2 vs slowed), Permafrost (hits keep a slowed foe slowed ≥ 2 s), Fracture (crit ×2.6 vs slowed), Glacier Skin (first hit per room blocked), Chill Aura (foes within 85 px slowed 25%).
  - Volt: Forked Bolt (+1 chain target), Surge (special hits chain), Discharge (15 damage within 110 px when the special starts), Feedback (−0.5 s special cooldown per kill), Static Trail (dash strikes chain), Wide Arc (dash strike reach +22 px), High Voltage (crit ×2.5), Spark Gap (crits from attacks / specials / dashes chain).
  - Zephyr: Tailwind (+30% move for 1.5 s after a dash), Windrunner (+40% on the next attack after 1 s of moving without attacking), Gust (dash start pushes foes within 90 px), Catch Breath (spending the last charge refills 50% of the next, every 6 s), Crosswind (attack knockback ×1.6), Rhythm (+20% attack speed while unhurt for 3 s), Phase Step (dashing destroys enemy shots), Lightfoot (+35% on the first attack within 1 s after a dash).
  - Wraith: Fortify (+4 max HP per chamber cleared, up to +24), Mend (1 HP / 2 s in a fight when unhurt for 4 s), Feast (kill healing ×2 below 50% HP), Leech (crits heal 1), Sunder (attacks pass shields; armour lets 50% more through), Shockwave (heavy hits splash 50% within 70 px), Defiance (once per room: a hit taking you below 35% gives 1.5 s invulnerability), Adrenaline (+25% move and attack speed below 35%).
- Hooks: `augOnHit` / `augVuln` / crit bonuses / Crosswind in `hitEnemy`; `augBlockHit` / `augAfterHurt` in `hurtPlayer` (`p.lastHurtAt`); `augUpdate` / `augDashStart` / `augDashEnd` / `augAttackStart` (swing `atk.mult`, arrow damage) / `augOnSpecial` in the player code; `augAtkMult` / `augMoveMult` inside `atkSpeedNow` / `moveMultNow`; Phase Step in `updateProjectiles`; `augChamberCleared` (Fortify, `G.fortifyHp`); per-room flags on `G.room` (`skinUsed`, `defied`).
- Tests: per-stack ticking (the burn-stack check), all 32 new effects.

## 0.94 (Burn stacks, boon augments: the Ember family)
- Burn stacks: every fire source keeps its own Burn with its own dps and timer (`e.burn.src`: searing / wake / cinder / arc / pyre / misc). The same source only refreshes its own Burn (stronger dps wins, timer back to full). Total = the strongest at 100% + every other at `burnStackShare` (0.5); at most `burnMaxStacks` (4) count. `e.burn.dps` / `n` / `t` are derived by `burnSum()`. Before: one Burn per foe, max dps of all sources, every hit refreshed it to 3 s, so a second source added coverage but no damage.
- Arc Furnace and Funeral Pyre now apply their own Burn stack (8 / 5 per second) instead of `max(own, Searing Edge)`.
- Augments (new `src/09d_augments.js`): a card that changes how a boon you own works. `augmentChance` 0.3 per offer, at most one augment card, never on the upgrade slot; the combo card skips both. Taken augments live on the owned boon (`G.boons[i].augs`), do not scale with rarity, and are applied after the boons in `recalcStats`. Ember family only for now (9): Searing Edge (Lingering Heat: Burn 5 s; Wildfire: on death the Searing Burn jumps to 2 foes within 120 px), Blazing Wake (Long Embers: trail 4 s; Broad Trail: radius 32; Flare Step: 14 damage + trail Burn within 80 px where the dash starts), Cinder Burst (Smoulder: Burn 10/s for 5 s; Firebrand: the ignite also catches foes within 90 px), Kindled Spirit (Stoke: +12% per Burn beyond the first; Fan the Flames: attack hits refresh every Burn to 3 s). Numbers in `CONFIG.boons.aug`.
- UI: augment card (family-colour "AUGMENT" ribbon, "CHANGES YOUR <BOON>", the boon's icon with pips), augment pips under boon icons in the HUD bar, the expanded list and the summary, augments listed in boon tooltips. Upgrade cards' "Now:" line shows only the sentences that change (it was cut off at two lines).
- Burn-source boon texts say they stack. Run log: augment offers as `boon/augment:A`, owned boons as `boon:R/augment`. New sfx `flare`. Codex: augments under each boon, stack and augment rules.
- Tests: burn stacks (refresh, share, cap, own timers, damage over time) and augments (offer rules, reroll exclusion, pick, all 9 effects).

## 0.93 (Hexer: soft hood, the earlier robe)
- Hexer side view: the hood is soft now: a round head and a long tapering tail of cloth along a 9-point spine that waves along its length (more toward the tip), droops a little at rest and streams straight back along the world horizontal when it travels (compensates the body lean); folds and the seam follow the spine. The robe is the 0.90–0.91 one again (blade-like plates hanging into a spike, tendrils below) instead of the 0.92 star tiers (Maciej: they made a wide cone).

## 0.92 (Hexer side view rebuilt from the top-view design)
- Hexer side view redrawn element by element from its top view: the long teardrop hood whose point streams BACK (with the dashed seam), a round face void at the front with two eyes; three tiers of jagged 12-point star robe that slowly turn (projected side-on, the far points hidden, deep notches); five cape tatters trailing behind (longer while travelling); two thick sleeves with glowing orb hands held forward (raised for the summon, thrust for the cast); bone diamond charms on cords front and back; three orbiting runes on a flat ring. Near-upright float (lean 0.05, up to 0.28 travelling). `PROFILE_TOP.hexer` -2.0.

## 0.91 (after Maciej's 0.90 test)
- Bonecaller (side view): the bow turns to point straight at the target (solved so the arrow line, which runs a little below the shoulder, passes through the point where the shot meets the player); after the release it eases back. The hood looks along the bow. The aim line is straight: from the arrow tip to that point (`aimMergeDist`: the player's distance along the aim), then on at body height to the wall; the bolt flies the same line (`pr.vm`). `shotOffset` is now linear with a merge distance (was a 90 px ease). Vinelasher's line and vine use the same rule.
- Doors as tall as before 0.90 (narrower stays): `SY = FLOOR.y0 - 34`. The raised sill slab is gone (it read as a window sill): a flat stone threshold flush with the floor; the depth is in the jambs now, two reveals inside the opening that narrow toward the back (left in shadow, right lit). Keystone lower (+2).
- Boss room door back in the centre (`CONFIG.arena.bossDoorX` 640): shut during the fight, the boss bar may cover it (Maciej).
- Hexer cowl redrawn as soft cloth: rises from the shoulders, a long point flopping forward and swaying, a deep oval hollow with the eyes, folds; no brim (it read as a helmet).
- New `docs/KNOWN_ISSUES.md`: every open known issue in one numbered list with priority; CLAUDE.md workflow updated.

## 0.90 (fixes after Maciej's 0.88/0.89 tests; side-view models for every foe)
- Side-view sword: the hand stays in front of the chest (a flat ellipse round the near shoulder, never over the face); a blade pointing backwards (cock-back, low backswing) and the far side of the special's wheel are drawn behind the body (`bladeSideGeom`, a behind pass before the cloak). The swing's forward part tips with the aim, the cock-back does not. Facing flips with hysteresis (no flicker when aiming straight up / down the map).
- Bonecaller aim line in side view: one line only (the floor copy is gone).
- Boon bar anchored to the right, mirroring the HP box's left margin, growing left; as many icons as fit before the centre, the rest behind "+N"; the expanded panel is right-aligned.
- Doors narrower (rIn 19 / rOut 27, arch inside the top wall). Boss rooms: the exit door is there from the start, sealed, at `CONFIG.arena.bossDoorX` (980, clear of the boss bar); its portcullis rises after the fight. New stairs icon (stone steps with lit treads, bold up-arrow).
- Side view, burn and frost follow the real outline: `bodySilhouette` (16g) draws the body into a 96 px scratch canvas every 0.1 s and scans the top / bottom of each column; flames root on the top edge, ice crystals grow from head and shoulders along the outward normal; the frost tint is a gradient (pale on top), burn tint glows from below. Top view unchanged.
- Reward icon on the floor: no coin turn (it squashed the round boon into an egg), a gentle sway instead.
- Title: How to play smaller (0.84) and centred; pause: controls lower.
- Hexer side view redrawn upright: tall pointed cowl, blade-like robe plates hanging into a spike, tendrils below and behind, claws forward; leans 0.06 rad idle, up to 0.4 travelling; rears back for the summon, lunges for the cast. `PROFILE_TOP.hexer` -2.25.
- New side-view art (`16n_art_profile_deep.js`): Cinder Thrall (coal imp, lava cracks, ember ears, crown flame; coil, lunge, overshoot), Bulwark (armoured warden behind a round spiked furnace shield; pull-in wind-up, shove, heavy settle; a broken guard knocks the shield aside and it hangs low while `guardDown`), Sporecap (waddling mushroom; the cap swells with a pulsing red rim, slumps after the puff), Vinelasher (rooted pod on a thorned stalk with leaves and roots; draws back to aim, snaps forward to lash, rears up and strikes low to bite). The vine and its aim line start at the maw (`markMuzzle` + `shotOffset`). Scales: bulwark 1.2, sporecap 1.15, lasher 1.25. Every foe and boss now has side-view art; the Settings note says so.
- Codex: pose-sheet rows for the four new side-view foes.
- Tests: the side-view render test covers every foe.

## 0.89 (side view: sword swings, shots from the weapon, new spawn, pickups with depth; menu fixes)
- Side view, player: +10% bigger (`PROFILE_SCALE.player` 1.27). The blade is now held in the hand and swung in the body's plane (`bladeSidePose`, pure in the attack clock): hit 1 an overhead chop (cocks back over the shoulder, smear, overshoot, settle), hit 2 a rising backhand from where hit 1 ended, hit 3 a pull-back and thrust with a streak; the end of a swing is held during the combo window, then eases back to guard. Aiming down / up the map tips the swing. Special: thrust during the lunge, then the sword wheels flat around the body. Gameplay arcs, timings and hitboxes unchanged. Top view unchanged.
- Enemy shots redrawn: the Bonecaller's bolt is a bone shaft with fletching and a glowing pink head (a bit bigger than the old orb core); the Warden's burst orbs have a hot core, comet tail and two orbiting sparks.
- Side view: shots and the Bonecaller's aim line start at the drawn bow tip (`markMuzzle` / `freshMuzzle`) and ease onto mid-body height over 90 px, with a shadow on the floor and a faint floor line under the aim line; the Flarecaster's pot leaves from the ladle (`lobStart`, `h0`); the Warden's orbs come out of its chest. Gameplay positions unchanged.
- Spawn telegraph replaced (no spinning sun, no light beam): a dial ring that fills clockwise with a clock hand (how full = how soon), 12 rune ticks that light up in the foe's colour, a rift of darkness opening in the middle with motes spiralling in; in side view dark wisps rise from the rift. The foe climbs out with a dust puff, ring and sparks.
- Pickups: rewards hover higher over a glowing floor rune, a soft shaft of light and rising motes, turning slightly like a coin; Embers hover over a small shadow.
- Pause: "Esc to resume" removed; the controls row says "Esc pause / resume". Version at the bottom right like the other screens (the boon bar is hidden behind the pause menu). More room under the title / subtitle on the title and pause screens.
- Hub: the Ember bank moved to the top wall (a pill top right); the record card follows the weapon list, so a third weapon fits above Descend.
- In run: the Ember counter and its icon are bigger (21 px, was 15).
- Settings: the side-view note now says what is covered ("Biome 1 and all bosses; some biome 2–3 foes still top-down").
- Tests: side-view shot origins (bolt, lob), blade swings, special and spawn dial render.

## 0.88 (depth for ground effects, thinner walls, one-row HUD)
- Side view: ground telegraphs and blasts get height so they stop reading as flat stickers:
  - danger circles (Brute slam, Warden stomp / leap target, Kiln vents, Thornmother ring and emerge, slam / hex hazards) raise a curtain of light from the rim plus rising motes (`depthCircle`);
  - the Warden sweep arc gets the same rim curtain (`depthRim`);
  - big blasts (ring FX ≥ 60 px) add a short light pillar and debris that falls back (`depthBurst`);
  - shockwave rings are drawn as 4 stacked rings.
  Top view is unchanged.
- Bonecaller (side view): upright archer (no hunch); new hood with a dark opening, the jaw lit inside it and slanted glowing eye slits instead of a pasted-on skull.
- Hexer (side view): stands upright at about 45° and only leans flat into the dart when flying fast; hand / glyph poses follow the tilt.
- Threshold shrine: the glowing ring now lies on the floor around the foot of the base, the drum stands on it.
- Top and bottom walls thinner, symmetric: floor 64–656 (was 72–636). Top doors and torches moved up with it.
- HUD: one row at the bottom, right edge on the screen centre: HP bar | dash charges (+ Second Chance, SPACE) | special cooldown ring + RMB. Boons start at the centre and go right; at most 12 chips are shown (`BOON_BAR_MAX`, then "+N").
- The expanded boon box closes on a click outside it (the click still attacks).
- Damage numbers: no "!" on crits, crit font 28 (was 26); in side view numbers rise from the body, not the feet.
- Menu utility buttons and the version moved down to fit the new bottom strip.

## 0.87 (side-view crypt foes keep their top-view character)
- After Maciej's biome-1 run in side view: three foes had lost what makes them read in the top view. Redrawn from the top-view designs:
  - Bonecaller: hunched forward from the hips, a deep cowl with the skull in shadow and two burning sockets (purple, pink when aiming), the three bone ribs over the shoulder now curl like ram horns, a dark robe with a hem torn into points and pink tatters, bony arms, a bigger bow with knuckled tips and grip, the quiver with pink fletching.
  - Hexer: a forward-leaning dart of sharp, blade-like robe plates instead of a round robe, a pointed cowl over a void with two eyes, five long tendrils whipping behind, blade sleeves and glowing claw-hands; it rears up for the summon and lunges for the cast.
  - Swarmer: low beetle on long, thin, spidery legs (knees above the shell, legs fanning front to back), wide flat shell, two big red eyes, pincer mandibles, curling antennae; the leap sweeps the legs out.
- Codex: dev cell renderer can show the top view next to the side view (`^state:u`).

## 0.86 (the whole crypt in side view)
- Side-view art for the rest of biome 1 (`16m_art_profile_crypt.js`), so a crypt run with the Settings switch on is side view throughout:
  - Bonecaller: robed skeletal archer with a quiver and a bone bow; the bow tilts toward where the shot goes (down / up on the map), the string comes back over the aim (with a tremble after the lock), snaps and vibrates on release; a hit spoils the shot and lowers the bow.
  - Swarmer: segmented beetle; scuttling legs, crouch with mandibles open, shell splits and wings blur in the leap arc, splayed landing.
  - Hexer: floating three-tier robe, hood bending back, bone charms, runes orbiting in front of and behind it; summon raises both glowing hands over a floor sigil, the cast thrusts a hand at you.
  - Husk: moss / embers trim on its biome variants (was colour only).
- Shared side-view geometry (`PROFILE_TOP`, `profileTopY`, `statusFrame`, `sideArtOn` in 16l): health bars and stagger stars sit over the head; burn flames and frost crystals sit on the body, the frost patch under the feet; the hit-flash box is tall enough for tall bodies (it clipped the bosses' heads); side-view bodies no longer get the top-down shadow as well as their own.
- Codex: pose-sheet rows for Bonecaller (incl. aiming down), Swarmer, Hexer.
- Tests: every state of every side-view foe renders with burn, frost and a health bar, in all three biomes.

## 0.85 (side view for the big models)
- Side-view art (`16l_art_profile_big.js`, same Settings switch as 0.83) for the Brute and Elite Brute, the Flarecaster and the three bosses. Gameplay and hitboxes unchanged.
  - Brute / Elite: hunched hulk on its knuckles, iron pauldron, chain; the slam raises both fists over the head for the whole wind-up and crashes down in the last frames (the hit lands as they touch the floor), squash on impact, heavy recovery. Elite: slag horns and glowing cracks. Biome variants recolour it and add moss / embers.
  - Flarecaster: stoker with a clay furnace and chimney on its back, throwing pots with a ladle; the ladle cocks back and whips over the head, empty follow-through, refill; a hit during the cast spills the pot.
  - The Hollow Warden: tall gaoler with a horned helm, red visor, ribcage lit from inside, tattered cape, belt lantern, two-handed rune maul. Every attack has its own pose sequence: sweep and backswing, stomp, charge (pawing, then horns down), stun, ring burst, marching slams timed to each hit, summon, leap, phase roar, intro rising from the floor.
  - The Kiln Colossus and the Thornmother face the camera (they never walk): a kiln on stumpy legs with chimneys, stone arms and a furnace door that swings open in the exposed window; a carnivorous flower on a thorned stem with vines, leaves, petals that clamp shut for the ring and splay open in the bloom, and a mound while it burrows.
  - Animation rules for all of them: wind-ups keep building to the end (big move, then a slow creep and a tremble), strikes take 3–5 frames with a smear arc, follow-through overshoots and settles, capes / chains / lanterns / leaves lag. Poses are pure functions of state and time.
- Big side-view bodies turn see-through (45%) while the player stands right behind them on the map (`profileOcclusion`).
- Codex: "Pozy z boku" section: every state of each side-view creature at 7 moments (the exact frames the game draws). Stationary bosses are labelled "Z boku (front)".
- Tests: every state of the new side-view art renders (several moments, both facings, biome variants, recover after each attack); the Codex inspector runs every creature in side view.

## 0.84 (Hollowdeep Codex: dev wiki)
- New build output `dist/hollowdeep-wiki.html` (the Codex), written by every `tools/build.py` run from the same game modules plus `src/wiki/` (`_head.html`, `wiki_text.js`, `wiki.js`, `_tail.html`). Not archived: it always matches the latest build. UI in Polish (dev tool for Maciej), game names in English.
  - Foes and bosses: art from the real draw functions (top / side view where it exists, biome variants of crypt foes), role, behaviour, attacks / boss moveset with phases, counterplay, HP per biome, where and how often they spawn, and every raw CONFIG parameter. Numbers in the hand-written text are `{key}` placeholders filled from CONFIG, so balance changes show up by themselves.
  - Scale lineup: every creature at true game scale, smallest first, wrapped in rows; top / side view, zoom, crypt foes as any biome's variant.
  - Boons: all 27 with the game's own icons and texts at each rarity, combo recipes, rarity / upgrade / combo / status rules; filters by family and slot.
  - Player: stats, dash, Blade combo table, Bow, hub upgrades with costs. Biomes: chambers, budgets, multipliers, spawn weights and unlock chambers.
  - Live inspector: runs the real simulation with one immortal creature and an immortal dummy player (standing, click to move, or the bot fighting). Zoom 1–4×, speed 1–0.1×, pause and frame step, top / side view, biome variant, hitboxes, camera follow. Bosses: pick the phase and force one attack. 16-frame filmstrip of an animation, PNG export of the strip and of the view.
- Game: `WIKI_MODE` (set by the Codex page) skips the boot, the game loop and the input handlers; the Codex stubs `Save.write` and every `RunLog` writer, so it never touches the save or the run log. No gameplay change.
- `build.py --check` syntax-checks the Codex too. Test: every `ENEMY_DEFS` entry has Codex text whose `{key}`s all resolve, every boon is listed, the inspector runs every creature (bosses with a forced attack) and localStorage is unchanged.

## 0.83 (side-view art prototype)
- Settings → "Side-view art (prototype)" (off by default): the player, the Husk and the Stalker are drawn from the side, Brotato-style (`16k_art_profile.js`). The map stays top-down; bodies face left or right by aim / facing and stand on their position. Hitboxes unchanged. Everything else keeps the top-down art.
  - Wraith: floating hooded figure, cloak and tatters stream behind it, leans into movement, near arm reaches toward the aim (weapons unchanged, drawn over it).
  - Husk: hunched ghoul on two legs; walk cycle, arms raised in the windup, thrown forward in the lunge, jaw drops.
  - Stalker: low quadruped; gallop, crouch with tail up on the reveal, stretched leap off the ground (shadow stays), flat when exposed; camouflage shimmer as before.
- Drawn live each frame (no pre-rendered frames yet): enough for a prototype.
- Test: every state of the three renders without errors, blade and bow, crypt and Rootbound.

## 0.82 (economy for 3 biomes, boon upgrades, foe variants)
- Economy (save version 3: older saves restart, settings kept): every upgrade costs ×1.5 (list 2460 → 3710, about 5 wins at ~750 per win); bosses multiply carried Embers ×1.35 (was ×1.2).
- Combo boons: offered with 25% chance per pick when ready (was 40%).
- Buffs for boons nobody took: Searing Edge burn 5 → 9/s, Kindled Spirit +15% → +25%, Last Stand works below 35% HP (was 25%) for +40% (was +30%), Vitality +30 → +40 max HP.
- Boon upgrades: a boon you own below Epic may come back (30% per pick, one card) one rarity higher: Common → Rare → Epic. The card says UPGRADE, shows "COMMON → RARE", the new numbers and what you have now. Picking it upgrades in place (Vitality heals the difference).
- Combo hint reworded: instead of the gold "Unlocks combo" pill (read as if the combo came with the card), a quiet line: "Pairs with your Ice Ward · Frozen Heart can appear in later offers".
- Foe variants (`11d_foe_variants.js`): the crypt foes met in later biomes have that biome's colours, name and a small detail (glowing embers / moss and leaves). Cinderworks: Ash Husk, Ashcaller, Slag Brute, Elite Slag Brute, Cinder Mite, Soot Hexer. Rootbound: Mossbound Husk, Thorncaller, Barkhide Brute, Elite Barkhide, Spore Gnat, Bloom Hexer. Behaviour and numbers unchanged; enemy shots stay pink everywhere (one danger colour). The run log uses the new names.
- Run log: every shrine banking is kept (`shrines: [{room, b, embers}]`); before, a second banking overwrote the first.
- Build: `tools/build.py` writes the archive copy only with `--release` and refuses to replace an archive with other content (after 0.81's archive was overwritten again during work; restored).
- Tests: boon upgrades, foe variants, shrine log, new costs and multiplier, save version 2 resets.

## 0.81 (biome 3, step 2: The Thornmother + playtest fixes)
- Boss The Thornmother (`16j_boss_thornmother.js`, `CONFIG.thorn`): a vast rooted flower in The Root Heart (two root pillars, low wall at the bottom).
  - Root lines: 3/4/5 lanes aimed at you fill from her outwards (0.95 s), then thorns erupt along them (walls and stone stop them); phase 3 adds a second, offset wave.
  - Bramble ring when you hug her (0.7 s windup, knockback).
  - Seed pods: lobbed landing circles that leave spore clouds.
  - Burrow: sinks (untouchable), a mound of earth races to a spot near you, the landing circle shows where she surfaces (0.9 s), then she blooms open: ×1.5 damage for 2.2 s ("BLOOM OPEN" on the boss bar).
  - Phase 2+: summons Sporecaps. HP 4000 before the ×1.6 biome multiplier (bot: 3200 felt shorter than the Kiln).
- The Rootbound Vault now ends with her; the run has 3 bosses. Bot handles her attacks.
- Playtest fixes: Vinelasher range 330 → 270 and pull ≈190 → ≈135 px; at most 2 Stalkers reveal/pounce at once; biome 3 a bit thinner (budget 30+3.8/chamber → 27+3.6, ranged cap 2 in chambers 1–2); Rootbound obstacles lighter so cover reads at a glance.
- Run log: the run in progress is saved at every room, clear and pick; a run that never ended (tab closed, reload) is filed as `quit` at the next start. (The 0.80 export held no 0.80 runs.)
- Caught before release: a config comment placed mid-line silently disabled the Stalker's reveal/pounce numbers during 0.81 work (the 0.80 build was fine). The Rootbound test caught it; rule added to CLAUDE.md.
- Tests: Thornmother (root lines hurt, burrow untouchable → bloom ×1.5, spore pods), run-log recovery; full run counts every boss.

## 0.80 (biome 3, step 1: Rootbound Vault + foes)
- New biome after the Cinderworks: The Rootbound Vault (6 chambers, HP ×1.6, damage ×1.35). Ends at an exit door until its boss (The Thornmother) lands. Threshold between biomes 2 and 3.
- Look (`BIOME_LOOK.roots`): mossy green stone, roots creeping in from the walls, glowing moss, teal rune glow, bioluminescent mushroom clusters instead of torches, drifting spores, green fog.
- New foes (`11c_enemies_roots.js`, art `16i_art_root_foes.js`, numbers in CONFIG.enemies):
  - Sporecap: slow mushroom; near you it swells (cloud ring telegraph, 0.8 s) and puffs a spore cloud that hurts while you stand in it; dying, it leaves a smaller cloud after 0.45 s.
  - Vinelasher: rooted plant (counts as ranged); aims a vine along a dashed line that locks 0.25 s before firing; a hit drags you ~190 px towards it (a dash breaks free); bites up close.
  - Stalker: camouflaged hunter (faint shimmer outline while prowling); reveals and tracks you for 0.55 s, then pounces; visible for 1.6 s after, and whenever hit, burning or slowed.
- Bot: dodges the new foes; blade bot now paths round obstacles to reach targets (rooted foes never come to you).
- Victory text names the last biome. Debug keys: 0 Sporecap, - Vinelasher, = Stalker.
- New `docs/TEST_BACKLOG.md` (what Maciej should check, per build).
- Tests: Rootbound foes (cloud hurts, vine pulls ≥80 px, stalker camo / hit reveal / pounce); full run now 18 chambers through 3 biomes.

## 0.72 (Ember economy, save versioning, upgrade list)
- Embers you carry are at risk. The Threshold has an Ember Shrine: stand on it for 1 s to bank everything you carry (safe for good). Every boss slain multiplies the Embers you still carry ×1.2. Falling or abandoning banks only half of what you carry (`CONFIG.run.deathKeep`). A win banks everything. Summary, pause text, HUD (`+N safe`) and the title loop note explain it; the run log records carried / kept / lost / shrine.
- Save versioning: `CONFIG.meta.saveVersion = 2`. A save with another version is incompatible: progress restarts, settings are kept, and the title shows a one-time notice.
- Head Start removed (its slot is kept for the coming mage power). Second Chance is one tier: revive once at 50% HP for 250 Embers. Upgrade list total 2460.
- Threshold layout: fountain left (400), shrine centre-low, boon right (880).
- Tests: old save version resets (settings kept), economy (boss ×1.2, shrine, death keeps half).

## 0.71 (torch niches, combo signalling)
- Crypt torches now sit in arched niches cut into the wall (voussoirs, dark recess, sill, outlined like the doors); the torch hangs in an iron ring, no foot. Flames a little smaller to fit the niche.
- Combo cards: gold "COMBO BOON" ribbon on the card edge, a light running round the frame, sparks circling the icon, an extra sound when a combo is on offer.
- Normal cards say "Unlocks combo: X" when taking them would make a combo available (`comboUnlocks`).
- Tests: unlock hint check.

## 0.70 (combo boons, torches, menu polish)
- Combo boons (new `09c_combos.js`, numbers in `CONFIG.boons.combo`): Thermal Shock, Arc Furnace, Superconductor, Frozen Heart, Slipstream, Bloodrush, Funeral Pyre. Offered only when you own one boon from each of their two lists; then 40% per pick (`comboChance`) that one of the 3 cards is a combo. New rarity "Combo" (gold), split two-family icon with linked rings, "Ember + Rime" on the card and tooltip. HUD shows `RUSH ×n` for Bloodrush.
- Crypt torches redrawn: riveted iron sconce with a cup and pitch wrap (×1.35), layered sprite flames with a white-hot core, halo and rising sparks. Outer top torches moved to x 232 / 1058, clear of the HUD corners and the doors.
- Title: no panel; bigger HOW TO PLAY header; loop steps in one colour with "kept even when you fall" as a small grey note under "Collect Embers"; Begin centred and bigger; Settings and the version on the bottom wall strip. LMB / RMB centred on the mouse buttons.
- Hub: Menu / Reset save / Settings / Export log and the version back on the bottom wall strip; upgrade cards taller again (130 px), Descend lower.
- Rule: content stays on the floor; utility buttons and the version may sit on the bottom wall strip. Regression check updated accordingly; new check for combo offers and all 7 effects.

## 0.69 (title screen layout)
- Title screen fills the room: HOLLOWDEEP and subtitle on top, HOW TO PLAY (loop + controls, scaled ×1.1) on a faint panel in the middle, Begin and Settings side by side at the bottom. More space between the loop and the controls.

## 0.68 (menu UI pass)
- Every menu stays on the floor of the background room (40–1240 × 72–636), never on the walls: title, hub, pause, boon pick. Regression check: all buttons inside the floor.
- Title moved up. "CONTROLS" → "HOW TO PLAY" with the loop: Fight through the chambers › Collect Embers (kept when you fall) › Buy upgrades in the hub › Descend stronger.
- New mouse picture (narrower front, broad back), `LMB` / `RMB` on the buttons, callout lines to ATTACK / SPECIAL; "AIM with the mouse" under the mouse instead of under WASD.
- Hub re-laid out to fit the floor (smaller cards, footer on the floor); "Title" button renamed "Menu".
- Boon pick screen pulled up so the hints no longer sit on the wall.

## 0.67 (playtest tooling + controls)
- Run log: every run is recorded (rooms, door offers and choice, boon offers and pick, rerolls, damage taken by source, revives, death cause, boss times). Last 60 runs in localStorage; hub button "Export log (N)" downloads them as JSON.
- Damage attribution via `G.hurtSrc` (enemy name, `Boss: attack`, hazards / pools / floods tagged at creation).
- Controls shown as a picture on the title and pause screens: glowing WASD and Space keycaps, a mouse with lit LMB / RMB and per-weapon labels. Shift still dashes but is no longer shown.
- HUD: `SPACE` keycap next to the dash charges, like `RMB` by the special.
- Pause screen re-laid out to fit the controls; chamber banners no longer draw over the pause menu; pause version label moved off the kills/time HUD.
- Tests: run log (abandon + death, rooms, doors, picks, hits, killer) and JSON export download.

## 0.66 (biome 2, step 4: balance)
- Upgrade costs: higher tiers much pricier, first tiers unchanged. Whole list 1485 → 2780 Embers (~8–9 won runs at ~300–355 per run; was ~4–5). Head Start 80 → 200.
- Kiln Colossus: armored shell (×0.5 damage) outside the exposed-core window; window 2.2 s ×1.5 → 3.0 s ×2. HP 2900 → 3500. Bot fight time ×1.4–1.6 (Kiln now about as long as the Warden).
- Kiln no longer starts beams while a molten flood is still down (bot runs: up to 60% of beam time overlapped lava, leaving only rotating gaps).
- Feedback: boss bar shows `ARMORED ×0.5` / `CORE EXPOSED ×2`; armored hits show grey numbers, exposed hits amber.
- Tests: Kiln armor/window/no-beams-during-lava check; upgrade-total range check.
- Build: `tools/build.py` also writes `dist/versions/hollowdeep-v<VERSION>.html`; 0.65 rebuilt from its sources into the archive.

## 0.65
- Project restructured: `src/` modules + `tools/build.py` → `dist/hollowdeep.html`; `tests/regression.js`; docs in `docs/`.
- Cinderworks config moved into `01_config.js`, ground-hazard updates (fire pools, molten floods) moved into `12_projectiles.js`. No gameplay change.

## Earlier (from the old in-file header)
```
[x] M1 Feel prototype: movement, Blade combo + special, dash, Husk, Bonecaller, hit
      feedback (hit-stop, shake, flash, knockback, numbers, particles), HUD, pause,
      title, debug tools, autopilot bot, synthesized SFX.
  [x] M2 Full run loop: Brute, Elite Brute (shockwave ring), Swarmer packs, Hexer
      (summons + ground hazards); budget spawner with packs, ranged/Hexer caps, elites
      in chambers 4 and 8; 8 combat chambers -> boss door; doors with reward previews
      (Boon / Max HP / Heal / Embers / Rest Fountain); pick-1-of-3 boons (20 boons,
      rarity, reroll), burn/slow statuses, boon bar with tooltips; run summary screen.
      Boss door currently ends the run with a placeholder "Warden's Gate" summary.
  [x] M2.1 Art + tuning pass after playtest: organic, animated character models
      (spline silhouettes, limbs, local lighting, hit squash, silhouette flash/frost
      tint, death dissolve, detail LOD when >16 foes), chipped obstacles with rubble,
      bigger chamber budgets (8 + 3.4i), overlapping waves, enemies keep moving
      behind the death screen. HUD moved onto a bottom wall strip (floor ends at
      y=636) so corners stay visible; embers drop as one value-scaled pickup, rest on
      the floor, use a short-range magnet and are all vacuumed in on room clear.
  [x] M3 Boss: The Hollow Warden (§11b). 3000 HP, 3 phases (66% / 33%), boss arena
      with 4 pillars, top boss bar with phase notches. Attacks: maul sweep (+ backswing
      combo from phase 2), stomp vs. huggers, blind charge that stuns itself on walls and
      pillars, radial burst (2 rings in phase 3), marching ground slams, swarmer summon,
      leap slam with a tracking-then-locking shadow. Phase 3 = all attacks at 1.3x.
      Phase changes: roar, push-back, projectiles cleared, short invulnerability.
      Victory sequence + victory summary; death summary shows boss HP left.
      Animation: boss poses (maul angle/hand, overhead blend, lean, crouch, cape lag)
      and Brute fists are driven by damped springs toward per-state targets
      (bossPoseTarget / updateBossPose), so states never snap; strikes overshoot.
  [x] M4 Meta-progression (§7b): menu hub "The Crypt's Mouth" (title -> hub -> run);
      every run banks its Embers (death, victory or Abandon Run from pause; pickups
      left on the floor count, banking happens once per run). 9 permanent upgrades
      (Vigor, Might, Swiftness, Quick Dash, Second Chance, Fortune, Keen Eye, Arsenal,
      Head Start; 1485 Embers in total, ~9-11 runs). Weapon select; the Bow (§10):
      tap 18 dmg / 0.4 s, hold to charge up to 2x over 0.8 s (charging may start during
      the draw cooldown, so full-charge DPS == tap DPS; full charge pierces + knocks
      back), Special = fan of 3 arrows (4 s). Save in localStorage under a versioned
      key, validated on load, in-memory fallback when storage is blocked; Reset save
      with a confirmation modal. Record panel (runs, victories, best chamber).
  [x] M4.1 UI pass: doors rebuilt as part of the wall (arch stones, keystone, jambs,
      sill, rising portcullis, stairs inside) with a name plate near open doors; flame
      icon for Embers vs. basin icon for the Rest Fountain; HUD boxes centred in the
      wall strip; reroll explains that it is free and per run.
  [x] M5 Polish: status VFX (burning foes carry flame tongues, cinders and a warm tint;
      slowed foes get ice crystals, frost patch, glints and a shard burst; the fire
      trail is a bed of coals with merging flames over a scorched floor; flames are
      pre-rendered sprites, cheaper than the old glows). Settings panel (title, hub and
      pause): master volume, sound on/off (= M), screen shake, damage numbers; stored
      in the save and kept by "Reset save". Summary: Enter = go again, Esc = hub.
      Soft-lock hunt: input fuzzing + seed soaks; fixed a crash when Second Chance
      fired inside the projectile/hazard loop (clears are now deferred, see
      clearHostiles / flushClears).
  [~] Biome 2, step 1 of 4: a run is now The Sunken Crypt (6 chambers + Warden) ->
      The Threshold (fountain + boon) -> The Cinderworks (6 chambers, old foes at
      x1.3 HP / x1.2 damage) -> exit door (its boss comes in step 3). Per-biome data in
      CONFIG.biomes, per-biome looks in BIOME_LOOK (warm basalt, molten seams, lava
      plates, forge blocks with iron bands / furnace mouths, braziers, ash + cinders).
      Record is now "best depth" (chambers + bosses); old saves are migrated.
      Step 2 done: Cinder Thrall (fast lunger; dies in a telegraphed flare that leaves
      burning ground), Flarecaster (lobs fire pots over walls onto your last position;
      the landing circle is the telegraph), Bulwark (tower shield blocks frontal hits,
      turns slowly; broken by the Blade special or a full-charge arrow; burns, chain
      and dash strikes get past it). Forge blocks rebuilt as raised, rimmed blocks.
      Small hit-stops share a budget (no freeze when dashing through crowds).
      Step 3 done: The Kiln Colossus (CONFIG.kiln, ENEMY_DEFS.kiln, KILN_ARENA): anchored
      in the middle of The Kiln Heart; rotating flame beams (pillars block them; 2/3/4
      beams by phase) followed by an exposed core (x1.5 damage taken for 2.2 s), molten
      floods (wedges of the hall turn to lava), ember rain (spread of fire pots),
      a vent burst against huggers, Thrall summons from phase 2. Boss code is now
      data-driven per boss (spawn, title, phase banners, arena, telegraph drawer).
      0.64: version tag (VERSION, shown on title/hub/pause); redrawn Cinder Thrall (molten
      body under basalt plates), Flarecaster (fire pot on a pole), Bulwark (curved spiked
      tower shield = its guard arc); brighter Kiln with a heat ring; boon bar sorted
      (rarity > family > slot) and capped at 8 with a "+X" chip that opens the full list.
      Next: step 4 balance for upgraded players (after the full playtest).
VERSIONING: 0.1-0.5 = M1-M5, 0.6x = biome 2 steps. Bump VERSION on every build.
```
