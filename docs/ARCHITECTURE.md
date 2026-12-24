# Hollowdeep architecture

## Module map (src/, build order)

| Module | Lines | Owns |
|---|---:|---|
| 00_header.js | 18 | header comment, `'use strict'`, `VERSION` |
| 01_config.js | 255 | **CONFIG**: every gameplay number, `COLORS`, biomes, bosses (`CONFIG.boss`, `CONFIG.kiln`), Cinderworks foes |
| 02_utils.js | 72 | math helpers, mulberry32 `RNG` (0.97.46: state in `rng.s`, saved by the run snapshot), raycasts / line of sight |
| 03_input.js | 200 | keyboard and mouse, global key handling (Esc, Enter, debug keys); 0.97.58: rebindable controls (`BIND_ACTIONS`, `binds` / `bindHits` / `bindHeld`, `setBind` / `resetBinds` / `sanitizeBinds`, `keyName` / `bindName` / `withKeys`, `Input.down`, `captureBind` for the Controls screen) |
| 04_audio.js | 112 | WebAudio synthesized SFX: `Sfx.play(name)`, volume and mute |
| 05_view.js | 21 | canvas, letterbox, devicePixelRatio |
| 06_arena.js | 155 | walls, obstacle templates (`OBSTACLE_TEMPLATES` for biomes 1 and 3, `COURT_TEMPLATES`, 0.97.94 `CINDER_TEMPLATES` with `vents`; `BIOME_TEMPLATES` picks), `biomeDef()`, `BIOME_LOOK` (per-biome visuals), collision |
| 07_state.js | 59 | global `G`, `newRun`, `makePlayer` |
| 07b_meta.js | 120 | `UPGRADES` (9; Sorcery unlocks the Staff, 0.96), `WEAPON_UNLOCK` / `weaponUnlocked()`, `Save` (localStorage + fallback + migration), settings (0.97.19: `tips`, `seen`), `TIPS` + `tipOn` / `showTip` / `markTip` / `resetTips` (one-time tips for new players), `bankRun`, `goHub` |
| 07c_runlog.js | 140 | `RunLog`: per-run playtest log (rooms, doors, offers/picks, damage by source, death cause; log 2 from 0.97.06: `dealt`, `heal`, `hpMin`, `killsBy`, `ev` counters, `fight` = boss states / phases / damage classes; 0.97.17: `room.perf` frame times per room from `frame()` via `perfFrame`, run `env` = browser / GPU / canvas, thresholds `CONFIG.perf`), localStorage `hollowdeep.log.v1` (last 60 runs), JSON export from the hub; `hurtSrcOf`. Summary of an export: `tools/logsum.py` |
| 07d_pact.js | 175 | **The Pact (0.97.23, build D)**: `PACT` (8 modifiers: id, name, max, cost, rgb, `desc(rank)`), `Pact` storage in its own key `CONFIG.pact.key` (ranks, best victory per weapon, wins at Pact 1+; sanitized; first start seeds Pact 0 records from the run log), `pactUnlocked` (first victory), `pactBeginRun` -> `G.pact` / `G.pactLevel`, `pr(id)`, effect helpers (`pactDmgMult` in `hurtPlayer`, `pactHealMult` in `healPlayer`, `pactEmbers` at the shrine and `bankRun`, `bossPhaseAt` in `checkBossPhase`, `pactQuicken` in `updateEnemy` = Relentless / Swift / Lords recovery, `pactBudget` / `pactOverlap` in the waves), `updateDeadline` (from `updateRoom`), `pactRecordRun` (from `bankRun`). Rule: rank 0 = no number, path or RNG draw changes; 0.97.50 (decision 009): feats and mastery per weapon in the same key (`featBossDown` from the boss death, `featRunEnd` from `pactRecordRun`, `CONFIG.feats`) |
| 07e_week.js | 105 | **The Weekly Descent (0.97.36, decision 004)**: `weekInfo` (ISO week in UTC, `fnv1a` seed with `CONFIG.week.ruleset`, weapon and a hand-checked Pact set), `Week` storage (`hollowdeep.week.v1`: tries, first, best), `weekRecordRun` (from `bankRun`), streams `weekRoom` / `withWs` / `withOffer` (rooms, doors, waves, offers; pass-throughs outside a weekly run), `startWeekly`, `drawWeekScreen` |
| 07f_suspend.js | 140 | **Run snapshot (0.97.46, decision 006)**: `SUSPEND_KEYS` (run fields of G), `Suspend` (`hollowdeep.run.v1`): `save(door)` from `enterRoom` (after `RunLog.leaveRoom`, before any `G.rng` draw), `restore`, `resume` (`enterRoom(door, true)`), `abandon` (restore + `bankRun(false)`), `discard` (another build: half of the Embers from the numbers), `afterShrine`, `describe`; `beforeunload` prompt while `runInProgress()` (not right after F5 / Ctrl+R) |
| 07g_calib.js | 110 | **Calibration log (0.97.56, D3 / HD-003, decision 012)**: `Calib` (log only, state in WeakMaps, never on G or foes): `hurt` (from `hurtPlayer`: `hx` path / foe state, `arm`, `dc`), `tick` (from `update`: `up`, telegraph tracking), `close` / `reset` (from `RunLog`); `Calib.foe` set in the foe loop next to `G.hurtSrc`; `CALIB_REACH` = "in range" per attack (a new foe attack with a wind-up gets a line, or it counts as aimed) |
| 08_fx.js | 77 | particles, damage text, shake, hit-stop budget, banners, toasts, `clearHostiles` / `flushClears` |
| 09_combat.js | 265 | `hitEnemy` (damage pipeline, blocks, vulnerability), `emberDropValue` (0.97.40: foe Embers × `killEmberMult`, Horde extras none, fraction carried in `G.emberFrac`, no RNG), burn stacks (`applyBurn(e, dps, src, dur)`, `burnSum`, `refreshBurns`, `igniteAround`) and slow, chain, `killEnemy`, `hurtPlayer`, death and revive |
| 09b_boons.js | 341 | `FAMILIES`, `BOONS` table (24 + combos), `recalcStats`, offers (incl. the upgrade, augment and combo slots; 0.97.72: `rollUpgradeOffer` for upgrade doors, `upgradableOwned`, `CONFIG.boons.doors`), pick (`pickAugment`) and reroll; **slots (0.97.08)**: `CONFIG.boons.slots` (Attack / Special / Dash, one boon each), `isSlotted`, `ownedInSlot`, `markReplace` (card `replaces`, higher rarity kept; 0.97.16: `carry` = as many of the new boon's augments as the old one had, rolled with the card), replacement in `pickBoon`, `skipBoons` (0.97.10: Skip for `skipEmbers`; `rollOffers` never deals three REPLACES cards while another boon is left); **build C (0.97.16)**: Passive numbers in `CONFIG.boons.passive` / `bloodletting` (`PV()`, `bloodHeal`); `noteRejected` (pick / skip) counts turned-down fresh boons in `G.boonRej`, at `rejectLimit` they sit out `rejectCooldown` offers (`G.boonCd`, ticked in `openBoonPick`); `fillCard` fills a thin pool with upgrades / augments (`fill: true`; `rollAugment(…, force)`), the chance rolls never land on a fill card; **0.97.22**: `CONFIG.boons.upgradeMax` (upgrades and fills only for boons below it: Common -> Rare), `replaceChance` (an offer keeps its REPLACES card only with this chance, else it is swapped like the extra ones; `RunLog.ev('swapHidden')`); **0.97.24**: `replaceChance` 1, slot rest (`G.slotRej` / `G.slotCd`, `slotRejectLimit` / `slotCooldown`, counted in `noteRejected`), `epicUpgradeChance` (Rare -> Epic when the Common roll gives nothing, never a fill); offer simulation: `tools/offersim.js`; hooks of the new slot boons: `boonOnSpecial` (Updraft, Cyclone, Cold Snap), `boonOnKill` (Reaping, Grim Harvest; reads `e.lastKind`), `soulDrain` (from `dashEffects`) |
| 09c_combos.js | 120 | `COMBO_BOONS` (appended to `BOONS`, rarity 3 "Combo"), `comboReady`, hooks `comboOnHit` / `comboOnKill` / `comboOnHurt` / `comboOnDashStrike`, Bloodrush `atkSpeedNow` / `moveMultNow` |
| 09d_augments.js | 356 | `AUGMENTS` (49: 0.94 Ember, 0.95 the other families, 0.97.08 two per new slot boon; a card that changes an owned boon; stored on `G.boons[i].augs`), `rollAugment`, `applyAugments`, hooks: `augOnHit` / `augVuln` (hitEnemy), `augOnKill` (killEnemy), `augBlockHit` / `augAfterHurt` (hurtPlayer), `augUpdate` / `augDashStart` / `augDashEnd` / `augAttackStart` / `augOnSpecial` / `augFlareStep` (player), `augAtkMult` / `augMoveMult` (atkSpeedNow / moveMultNow), `augChamberCleared` |
| 10_player.js | 457 | movement, dash and dash boons, Blade combo and special, Bow (charge, arrows, fan), Staff (0.96: `updateStaffInput` bursts, `fireBolt` = `G.arrows` with `bolt: true`, `boltImpact` Charge, `runeSpot` / `runeStats` / `castRune`, `updateRunes` / `runeBlast` on `G.runes`), dash fire trail |
| 10b_variants.js | 210 | **Weapon variants (0.97.31, night decision 002)**: `VARIANTS` (Riposte / Volley / Glyphs), `variantUnlocked` (win with the weapon at Pact >= `CONFIG.variants.unlockPact`), `chosenVariant` / `setVariant` (save `variants`), `variantSpecial` (RMB), Riposte `startParry` / `updateVariantPlayer` / `tryParry` (from `hurtPlayer`) / `hurtGround` (ground marks can't be parried), Volley `updateVolleyInput` / `plantArrow` / `startRecall` / `updateVolley`, Glyphs `castGlyph` / `updateGlyph` (from `updateRunes`), `drawVariantFx`. `G.variant` null = base, every hook returns early; 0.97.53 (decision 010): Bastion replaced Riposte: `raiseGuard` / `lowerGuard`, `variantGuard` (from `hurtPlayer`: perfect guard, chip, shot block), `perfectGuard` (spin burst, stagger `e.parryStun`, reflect `reflectParried`), `drawShield`, no-block tell (`NO_PARRY_STATES`); 0.97.64 (decision 014): classes (`CLASS_IDS`, `classWeapon`, `weaponClass`, `className` from `CONFIG.classes`), slots 2 / 3 (`variantsOf`, `variantInSlot`), unlocks (`classBest`, `variantGate`, `variantEligible`, `variantOpen`, `buyVariant`, `variantLockText`; save `vbought`), per-variant progress (`variantProg`, `recordVariantProg`; save `vprog`), the `?unlock=all` test switch (`TRIAL_ON`); 0.97.65 Shade (rogue): `startVanish` / `endVanish` / `updateRogue`, the decoy (`G.decoy`, `DECOY_PROXY`, `decoyAim`, `decoySwap` / `decoyRestore` around `enemyThink`, `decoyHurt` from `hurtPlayer`), `rogueAttackStart` (ambush), `rogueHitMult` (backstab), `drawDecoy`, `drawRogueMarks`; 0.97.66 Maul: `updateMaulInput` (tap jab / hold `p.maul`), `maulSlam` (stagger `e.parryStun` + `e.maulImm`), `startQuake` / `updateMaul`, `drawMaulMarks`; 0.97.67 Binder (summoner): `summonDemon`, the ally `G.allies` (`allyTarget`, `updateAllies` from 15_update, `allyHit`, `drawDemon` from `drawEntities`; a kill with `lastKind 'ally'` skips on-kill effects in `killEnemy`); 0.97.68 Downpour (rain): `castRain`, `G.rains`, `updateRains` (15_update), `drawRains` |
| 10c_talents.js | 330 | **Talents (0.97.74, decision 017, HD-045)**: `TALENT_TREES` (3 tiers × A / B per variant key: weapon id for a base, variant id), `TALENT_TEXT` (card: name, headline, ≤ 2 rows), `CONFIG.talents` (tiers: Pact gate + price; `n`: every number). Run: `G.tal` (3 ids or null, `talSetRun` from `applyMeta`, in `SUSPEND_KEYS`), `tal(id)`, `talCfg(name)` (a per-run copy of a config table with the picked talents applied; `bowCfg` / `staffCfg` / `RG` / `MC` / `SC` / `RC` / `VO` / `GLC` read through it), gameplay hooks (`talArmor` for `armorNow`, `talDashStart` / `talDashEnd`, `talLungePath`, `talRuneEcho`, `talDeflect`, `talShotBlock`, `talChainGlyphs`, `talEpicentre`, `talHomeRain`, Tripwire). Hub: `tierState`, `buyTier`, `pickTalent`, `talSanitize` (save field `talents`). |
| 10d_lash.js | 83 | **Chain lash (experiment, HD-094)**: the Binder's LMB instead of bolts: `updateLash`, `lashHit`, `drawLash`; `CONFIG.variants.summoner.lash` (on: false = the bolts); state in `p.staff.lash` |
| 11_enemies.js | 469 | steering, `ENEMY_DEFS` (husk, bonecaller, thrall, flarecaster, bulwark, brute, elite, swarmer, hexer) |
| 11c_enemies_roots.js | 150 | Rootbound foes: `sporecap` (spore clouds = `firePools` with `kind: 'spore'`), `lasher` (rooted, vine pull via `p.pull`), `stalker` (camouflage, `stalkerVisible`) |
| 11d_foe_variants.js | 60 | Biome variants of crypt foes (0.82): `FOE_VARIANTS` (name, hue/sat/lit, trim), `FOE_KEYS` (identity colours), `foeName(e)`, palette remap `pc()` / `pcRgb()` used by the side-view art (16k–16m); `e.skin` set in `makeEnemy` |
| 11e_enemies_court.js | 290 | Gloaming Court foes (0.97): `oathknight`, `champion` (chamber 3's duel), `lancer`, `adept`; shared duellist brain `duelistUpdate`, the guard `courtGuardBlocks` (parry -> riposte, break), `pressedBy`, shared attack token `courtTurnFree`; the returning crescent `throwCrescent` / `crescentMove` / `crescentLength` (a projectile with `move`, `pierce`, `ghost`, `caught`) |
| 11g_echo.js | 140 | **Wrathful Lords III echoes (0.97.32, decision 003)**: `CONFIG.pact.lords.echo`, `updateEcho` (from `updateEnemy` at rank 3 only: replaces one attack pick of an idle boss), `echoStep` (rain / slams / burst / roots), `G.echoLines` (`updateEchoLines`, `hurtGround`), `drawEchoes` (donor-coloured cue ring, root lines), `drawEchoLabel` (under the boss bar) |
| 11f_affixes.js | 95 | Anointed affixes (0.97.23): `AFFIXES` (volatile, swift, warded, mortar), `affixPlan` (per wave, from `spawnWave`; spawn entries carry `affixes`), `championAffixes`, `applyAffixes` (from `updateSpawns`), `affixUpdate` (ward regen, Mortar timer -> `fireMortar` lob with `look: 'mortar'`), `wardAbsorb` (from `hitEnemy`), `affixOnDeath` (from `killEnemy`: Volatile blast hazard) |
| 11b_boss_warden.js | 355 | Warden AI, generic boss helpers (`bossT`, `checkBossPhase`, `startBossFight`), pose springs |
| 12_projectiles.js | 140 | enemy shots (`kind` bolt / orb; side view `vo` = drawn start offset from `freshMuzzle`), `lobStart`, global cap, staggered fire slots, hazards (incl. blast and lob), shockwave rings, Thrall fire pools, Kiln molten floods (`inZone`) |
| 13_chambers.js | 324 | rooms and doors, Threshold interlude, rewards, pickups, fountain, waves and spawns |
| 13b_forge.js | 95 | **Shards and the Forge (0.97.30, decision 001)**: `CONFIG.forge`, `FORGE_WARES`, `shardsForClear` / `gainShards` (fixed income, no RNG), `rollForgeStock` (own seed), `forgeStock` (0.97.40: rolled on the first opening, wares that stopped fitting rolled again), `makeForge` (Threshold), `updateForge` (stand to open), `openForge` / `closeForge` / `buyWare`; UI and anvil art in `17f_ui_forge.js` |
| 13c_vents.js | 53 | **Steam nozzles (0.97.94, HD-098)**, rules only: `initVents` (enterRoom), `updateVents` (15), `ventHits`, `inVentLane` / `VENT_DIR` (the bot reads them). `G.vents` is null outside the Cinderworks' combat rooms; numbers in `CONFIG.cinder.vents` |
| 13g_goals.js | 123 | **Room goals (experiment, HD-101)**, rules only: `goalFor` (which chamber, from the seed), `initGoal`, `updateGoal` (instead of `updateWaves`), the totem as a part (`immune` = its veil), `goalFoeUpdate` (the commander's circle), the bot's part. `G.goal`; numbers in `CONFIG.roomGoals` |
| 13h_roomenv.js | 48 | **Crypt sluices and Vault brambles (experiment, HD-100)**, rules only: `G.flows`, `inFlow`, `inThorns`; `CONFIG.crypt`, `CONFIG.roots` (own: false = the old four layouts) |
| 13i_risk.js | 28 | **Risk doors (experiment, HD-102)**: `RISKS`, `rollRisk` (which door, from the seed), `riskAffixes`; `door.risk` -> `G.room.risk`; `CONFIG.risk` |
| 14_bot.js | 340 | autopilot (BFS pathing, dodging, per-boss threat handling) for tests (key O); `botBoonPick` (first card that does not replace a slot boon, 0.97.08); **personas (0.97.56, D3)**: `BOT_PERSONAS`, `Bot.setPersona`, `Bot.sees(o)` (miss roll per telegraph from `Bot.missRng`; every dodge rule ends with `see(o)`; a new rule needs it too), uptime gate at the end of `think`; batch runs: `tools/botbatch.js` |
| 15_update.js | 75 | one fixed 60 Hz simulation step |
| 16a_render_env.js | 574 | static layer (bricks, crypt tiles, basalt floor, obstacles, forge blocks), torches and braziers, fog, ambient, telegraphs (0.89 spawn dial: clockwise fill + rift), shadows |
| 16b_art_core_player.js | 64 | art helpers (`smoothShape`, `radialPts`, `ribbonPath`, `limbStroke`, `outline`, `hitSquash`), `drawPlayer` (0.97.81: calls `drawLookPlayer`, 16u) |
| 16d_warden_art_ui.js | 132 | Warden's maul (`drawMaul`, used by the side view), boss telegraph dispatcher, boss bar |
| 16e_status_fx.js | 67 | burn and frost dressing on enemies |
| 16f_boss_kiln.js | 549 | **Kiln Colossus: AI + telegraphs + art** (0.97.02: `KILN_ARENA`, `ENEMY_DEFS.kiln` with Pressure / valves (`hitMult`, `onDamage`), overheat, breath, exhaust, slam + fissures, Stokers, meltdown lava (`kilnInLava`); `ENEMY_DEFS.stoker` + `drawStokerProfile` (Thrall art via `stokerProxy`); side-view art in 16l) |
| 16g_art_cinder_foes.js | 126 | enemy drawing: `ART_SCALE`, `drawEnemyBody` (side-view art from `PROFILE_ART`), `drawEnemy`, `markMuzzle` / `freshMuzzle` (side-view weapon tips, 0.89), `bodySilhouette` / `silhouetteRoots` (side-view outline for burn / frost, 0.90; 0.97.25: runs per column, finer scan for big bodies, `drawTintSil` = frost / burn / dying tint from the outline, the hit flash keeps the offscreen `drawTinted`), tint, corpses |
| 16h_world_objects.js | 726 | reward icons, doors, fountain, pickups (0.89: floor rune + light shaft, hovering Embers), flame sprites, fire trail, molten floods, fire pools, hazards, entities, projectiles (0.89 art; side view `shotOffset` / `aimMergeDist`: a straight line from the weapon to where the shot meets the player, then body height; floor shadow), particles (0.97.88: `bigBurst`, the player's big bursts at `CONFIG.feel.bigBurst.alpha`), `drawWorld` (0.97.88, decision 026: the player's floor marks first, then every foe floor telegraph) |
| 16i_art_root_foes.js | 79 | `drawRootTelegraph` (called first in `drawGroundTelegraphs`), `drawSporeCloud` |
| 16j_boss_thornmother.js | 447 | **The Thornmother (rebuilt 0.97.04): AI + parts + telegraphs** (`THORN_ARENA`, `ENEMY_DEFS.thorn`: F1 anchors / Uprooted, F2 walk / lash / pods, F3 Heart Bloom (`e.charge` overlay) / Bared / pollen ring; `subBar` HUD pips; parts `ENEMY_DEFS.thornroot` (root reply), `broodpod`, `thornpetal` with `def.part` (no kill / Embers / heal, never shoved) and `def.ghost` (no body block), pinned by `thornPin`; helpers `inLane`, `inRootLine`, `inLash`, `thornSpot`, `thornWither`, `drawRootLanes`, `drawRootVein`, `drawPodDial`, `drawPetalStalk`; side-view art in 16l / 16s) |
| 16k_art_profile.js | 230 | Side-view art (0.83; the only camera since 0.97.07, no setting): `bladeSidePose` / `bladeSideGeom` (0.89 pose clocks; the body moved to 16u in 0.97.81, the arms to the rig in 16v in 0.97.82), `drawHuskProfile`, `drawStalkerProfile`, `PROFILE_ART` (used by `drawEnemyBody` / `drawPlayer`) |
| 16l_art_profile_big.js | 979 | Side-view art for the big models (0.85): `drawBruteProfile` (brute + elite), `drawFlarecasterProfile`, `drawWardenProfile`, `drawKilnProfile` (front view; 0.97.02: `drawKilnValves`, walking legs, breath jet) / `drawThornmotherProfile` (front views; 0.97.04: walk, lash arm, uproot tilt, gold heart, `markMuzzle` at the maw); pose functions `*SidePose(e)` are pure in (state, e.t); helpers `taperPath`, `muscleLimb`, `smearArc`, `profileTrim`, `profileOcclusion` (see-through when the player is behind); 0.88 depth for ground FX in side view: `depthCircle` (danger circle + rim light curtain + motes), `depthRim` (arc), `depthBurst` (light pillar + falling debris, called by `ringFx` for big blasts) |
| 16m_art_profile_crypt.js | 265 | Side-view art for the rest of the crypt (0.86): `drawBonecallerProfile`, `drawSwarmerProfile`, `drawHexerProfile`. Shared side-view geometry lives in 16l: `PROFILE_TOP` (body height per type), `profileTopY` (health bar / stagger stars), `statusFrame` (burn / frost on the body), `sideArtOn` |
| 16n_art_profile_deep.js | 321 | Side-view art for biomes 2–3 (0.90): `drawThrallProfile`, `drawBulwarkProfile`, `drawSporecapProfile`, `drawLasherProfile` + their `*SidePose`; registers them in `PROFILE_ART`, `PROFILE_SCALE`, `PROFILE_TOP` |
| 16o_art_staff.js | 157 | Staff art (0.96): `drawStaffShape` (the hub's weapon art; the staff in the hand moved to the rig, 16v, in 0.97.83), `drawBolt`, `drawRunes` + `drawRunePreview` (called in `drawWorld` after the ground telegraphs), HUD `drawStaffHudGlyph` / `drawStaffChargeArc`; player magic is violet (`STAFF_RGB`) |
| 16p_art_court.js | 330 | The Gloaming Court (0.97): marble floor, ash drifts, eclipse mosaic, `columnLook` / `drawCourtObstacle` (static) / `drawCourtColumn` + `columnAlpha` (upright columns sorted with the bodies), fallen column, sun lamps, ash flakes; **sunshafts** (`initShafts` / `updateShafts` / `sunFlare` / `envDamage`, `drawShaftPools`, `drawShaftBeams`) |
| 16q_art_court_foes.js | 428 | Court foe art (side view): `drawKnightProfile` (Oathknight + Champion, `KNIGHT_LOOK`, `knightSidePose`), `drawLancerProfile`, `drawAdeptProfile`, `drawCrescentShape`, `drawCourtSword`; telegraphs `drawCourtTelegraph` (cut arcs, lanes, guard arc), `drawCourtLines` (crescent path), `drawCrescentShot` |
| 16r_boss_king.js | 330 | **The Eclipsed King (0.97.01): AI + telegraphs + side-view pose** (`KING_ARENA`, `ENEMY_DEFS.king`, `inRend`, `drawKingTelegraphs` incl. the phase-3 floor darkening, `kingSidePose` feeding `drawKnightProfile` (16q, `KNIGHT_LOOK.king`), `drawKingSun`, `drawSunwaveShot`); guard via its own `blocks` (break -> `vuln` 1.5) |
| 16s_art_thorn_parts.js | 100 | Side-view art for the Thornmother's parts (0.97.04): `drawThornRootProfile`, `drawBroodPodProfile`, `drawThornPetalProfile`; registers `PROFILE_ART`, `PROFILE_TOP`, `PROFILE_SCALE` |
| 16u_art_look.js | 300 | The class look (0.97.81, decision 019): `LOOKS` (palette, glow and element per variant), `drawLookProfile` (the body and the rig's layers; since 0.97.82 the arms and weapons come from 16v), `drawLookPlayer` (THE figure: `drawPlayer` and the hub card), `drawClassMedallion` (the hub card: `drawClassRune` + `drawClassFigure`, clipped to the card by 17b); 0.97.89 (HD-086): the Occultist's looks (`LOOK_SHARDS`, `LOOK_RUNESTONES`, `LOOK_HORNCHAIN`), `lookDrag` (the signed, sprung `E.drag` for dangling parts), `lookChain` (fixed link count) |
| 16v_art_rig.js | 270 | The hand-and-weapon rig (0.97.82, HD-060, decision 022 option C): `FIG_RIG` (arm C, shoulders, wind-up A, grips, Shade D's backhand path, bow C, bow heights, Quake / bow Special pose lengths), IK arms (`rigArm`, `rigFist`), layers back / mid / front, `rigMelee` / `rigShade` / `rigBow`, the HD-019 weapon looks (`rigSledge`, `rigShard`, `RIG_BOWS`), `rigQuakePose`, `rigBowSpecPose`; drawing clocks in WeakMaps (`LOOK_SIDE` = the facing, `RIG_FAR`, `RIG_SPC`). 0.97.83 (HD-071): the Occultist, `rigOccult` (one hand; Staff C2, Glyphs wand + floating scroll, Binder skull staff), its pose eased on `G.clock` in `OCC_POSE` (WeakMap), numbers in `OCC` |
| 16w_art_tells.js | 113 | Talent tells (0.97.87, HD-076): `drawTalentGround` (floor, 16h), `drawTalentOver` (over the figure, `drawPlayer`), `armorRimOn` (the generic rim unless a talent tell says it). Drawing only, live state, one WeakMap clock |
| 16x_art_vents.js | 110 | Steam nozzles, drawing: `drawVentLanes` (floor telegraph, 16h), `drawVentNozzles` (on the wall, before the bodies), `drawVentSteam` (over the bodies, thin on purpose, one cached puff), `drawSootSeams` (static layer of those rooms) |
| 16y_art_goals.js | 62 | Drawing of the room goals: totem, circles, the commander's mark, call bolts |
| 16z_art_roomenv.js | 83 | Drawing of the sluices, the current, the brambles and the risk mark on a door |
| 16t_art_pact.js | 150 | Pact art (0.97.23): `drawAffixGlyph`, `drawAffixGround` / `drawAffixFront` (called by `drawEnemy`: rings at the feet, glyph row over the health bar, shield bubble and bar, Mortar glow), `drawPactIcon` (8 modifiers), `drawTorchGlyph` |
| 17a_ui_core_hud.js | 200 | text helpers, `UI.button`, `drawHowToPlay` (title loop chips), `drawHUD` (calls the bar in 17j; room info and top corners; tooltips via `drawBarHover`) |
| 17b_ui_hub.js | 300 | hub screen, upgrade icons, `drawWeaponArt` (0.96: Blade / Bow / Staff card illustrations); 0.97.64: class cards and `drawClassPanel` (base / II / III variant cards, record strip; `G.classOpen`) |
| 17c_ui_boons.js | 267 | boon icons and tooltip, sorted boon bar (slot boons first, 0.97.08) with the "+X" panel, boon pick screen (0.97.13: `drawBoonIconFam` family-colour icons, `drawTypePill`, `richWrap` / `drawRich` bold numbers and key terms; `SLOT_LABEL`, `drawReplaceBack` = the old boon's card behind a REPLACES card (0.97.11), replace note); 0.97.19: `?` help icons on card types (`CARD_HELP`, `helpIcon`, `drawHelpTip`), `choosePick` + `drawSwapConfirm` (first swap asks once) |
| 17d_ui_screens.js | 300 | banner, toasts, title (0.97.58: loop chips, Begin, Settings / Controls), settings (tips switch, "Show tips again", Controls button), pause (0.97.58: menu left, `drawBuildView` right), summary, cursor, `drawTip` (panel tips, 0.97.19) |
| 17e_ui_pact.js | 115 | Pact UI (0.97.23): `drawPactBox` (hub, replaces the record box once unlocked), `drawPactScreen` (modal over the hub, `G.pactOpen`; pips set ranks; Esc / Enter close), `drawPactHud` (badge + Deadline torch on the top-left wall), `pactSummaryLine` (pause), `WEAPON_NAMES`, `measureW` |
| 17h_ui_goals.js | 60 | **Goals grid (0.97.34)**: `goalRows`, `goalBest`, `nextGoal` (also the line under Descend), `drawGoalsScreen` (modal from the Pact screen); 0.97.50: Feats page (`goalsPage`, `drawFeatsPage`) |
| 17i_ui_controls.js | 125 | **0.97.58 (HD-042)**: the Controls screen (`openControls` / `closeControls` / `drawControls`, modal over title / hub / pause, `G.controlsOpen`, `G.rebind`), `beginFromTitle` (opens it once, tip `controls`), the pause build view `drawBuildView`; 0.97.60: first-run hints `TUTORIAL` / `startTutorial` / `updateTutorial` / `drawTutorial` (Begin only goes to the hub) |
| 17j_hud_bar.js | 330 | **0.97.60 (HD-042)**: the bottom bar: `HUD_BOX`, obsidian look (`obsidianIcon`, `obsidianBox`, `augGem`, `drawBoonObsidian`), `GLYPHS` (Path2D weapon / variant / status glyphs), `skillState` / `drawSkillIcon` / `skillTooltip`, HP motion (`hpMotion`, `drawHpBar`), statuses (`STATUSES`), `drawDashMark`, `drawSkillBar`; 0.97.61: no boxes (frame shadows), `drawTopShade` for the top corners, the first-run hint pulse via `tutorialSlot` |
| 17k_boon_glyphs.js | 95 | **0.97.61 (HD-042 step 2)**: `BOON_GLYPHS` (one Path2D glyph per boon and combo, 44-unit box) and `paintBoonGlyph(id, r)`; `boonGlyph` (17c) draws it on cards, Codex, summary, Forge, HUD |
| 17l_card_text.js | 200 | **0.97.63 (decision 013)**: `CARD_TEXT` (headline + value rows of every boon / combo / augment), `CARD_KW` / `CARD_GLOSS`, the card text renderer and its forms: `drawCardBody` (pick cards), `drawCardBlock` (tooltips, Forge), `drawCardInline` (pause), keyword hover (`cardKwCollect`, `drawCardKwTip`), `cardFits` / `cardPlain` |
| 17m_ui_talents.js | 195 | **Class panel + talent tree (0.97.74, the approved prototype)**: `drawClassPanel` (replaces 17b's): the variants as an accordion (`VTEXT`: headline + Attack / Special / Defence), the tree (`drawTalentTree`: spine, forks with the tier state, A / B cards), `talentIcon` / `talentGlyph` (stamps a 17n glyph through an offscreen layer), `talentTip` (the pause tooltip), `CARD_KW` / `CARD_GLOSS` for armour, vanish, stagger, pin; backdrop buttons carry `backdrop: true`. |
| 17n_talent_icons.js | 135 | **Talent icons (0.97.86, HD-052)**: `TALENT_TIER_RGB`, `TALENT_ICON[id](col)`: one pictogram per talent, in a closure with its small drawing kit. Drawing only. |
| 18_debug.js | 73 | `?debug=1` overlay and cheat keys |
| 18b_lab.js | 300 | 0.97.26 the Lab (`?lab=1`): bench of fixed scenes (bot, god mode, real rendering, frame table), start from a stage with a generated or logged build; own log key, never banks |
| 19_main.js | 140 | rAF loop (0.97.24: frame cap = every n-th animation frame, `screenHz` / `capDivisor`; the tick's JS share goes to the frame log), accumulator, hit-stop, state transitions, boot (skipped in `WIKI_MODE`), `window.HD` test hooks |
| wiki/ | — | **The Codex** (`dist/hollowdeep-wiki.html`, built every time, not archived): `_head.html` (page, CSS, sets `window.HD_WIKI`), `wiki_text.js` (`WIKI_FOES`: Polish role / behaviour / attacks / counter per `ENEMY_DEFS` type with `{config.key}` placeholders; `WIKI_KEYS` glosses), `wiki.js` (side view only since 0.97.07, no view switch; boon tiles: `rarityText` merges the three rarity texts, `glueHtml` keeps units with numbers (0.97.09); sections, thumbnails and lineup via the real draw functions, live inspector on the real sim, `window.HDW` test hooks), `_tail.html`. Game modules see `WIKI_MODE` (00_header): no boot, no input handlers; the Codex stubs `Save.write` and `RunLog` writers |

Order matters only for top-level `const`s used at load time. Functions are hoisted.

## Core systems

- **Biome 2 rooms (0.97.94)**: `G.vents = { cd, next, list }`; one nozzle at a time goes idle -> `blow_w` (warning) -> `blow_a` (jet, each body hurt once: `hurtGround` / `envDamage`) -> idle. A template with `vents` also turns off the glowing magma and the decorative floor grates (16a).
- **Biome 4 (0.97)**: `G.shafts` (sunshafts) live per combat room in the court; a flare is a hazard of kind `sun` (`updateHazards` -> `sunFlare`). `G.duel` marks the duel chamber (the boss bar shows the Champion). Court columns (`o.column`) are drawn in `drawEntities` in side view.
- **State machine**: `G.state` is one of title | hub | play | pause | boon | dead | complete.
  The settings panel is a modal flag (`G.settingsOpen`) over title, hub and pause.
- **Run structure**: `CONFIG.biomes[]`. Each biome is N combat chambers, then its boss.
  The Threshold room (`kind: 'interlude'`, a fountain plus a boon) sits between biomes. A
  biome whose `boss` is `null` ends at an `exit` door. `G.biome`, `G.biomeCleared`,
  `G.combatCleared` and `G.bossesSlain` track progress.
- **Enemies**: each `ENEMY_DEFS[type]` has `cfg`, `init`, `update`, and optionally `onHit`,
  `onDeath` and `blocks`. Art goes in `drawEnemyBody` (16g); telegraphs in `drawGroundTelegraphs`.
- **Bosses are data-driven**: `def.boss = true` plus `spawn`, `title`, `phaseBanners`,
  `deathBanner`, `roarColor`, `arena()`, optionally `onPhase` and `drawTelegraphs`. The
  biome's `boss` field picks the def.
- **Boons**: `BOONS[]` entries with `apply(stats, m)`, where `m` is the rarity multiplier.
  `recalcStats()` rebuilds `G.stats`. Combo boons carry `fam2` and `combo: [[ids], [ids]]`;
  `rollOffers` never rolls them normally, it may swap one card for a ready combo. Player code
  reads attack and move speed through `atkSpeedNow()` / `moveMultNow()` (Bloodrush).
- **Fixed timestep**: 60 Hz. Rendering interpolates with `px` / `py`.
- **Damage attribution**: `G.hurtSrc` names whoever is hurting the player. The update loop sets it per
  enemy (`hurtSrcOf`: name, or `Boss: attack` from the state); projectiles, hazards, rings, pools and
  zones carry a `src` set at creation and restore it before calling `hurtPlayer`. New hazard
  types must set `src`, or the log shows `?`.
- **Ember economy**: `G.runEmbers` = carried (at risk). `bankAtShrine()` (Threshold shrine, `G.shrine`)
  moves them to the save; `applyBossEmberBonus()` runs when a boss's defeat finishes; `bankRun(victory)`
  banks all on a win, `CONFIG.run.deathKeep` on death / abandon. `G.embersShrine / Kept / Lost` feed
  the summary and the run log.
- **Run log**: hooks in `newRun` (begin), `enterRoom` (leave/enter), `chamberCleared`, `pickBoon`,
  `rerollBoons`, `hurtPlayer`, revive and `bankRun`; log 2 (0.97.06): `hitEnemy` (`dealt`), `healPlayer`, `killEnemy` (`kill`, part events, `bossDown`), `updateEnemy` (`bossTick` for bosses and the duel's Champion), dash / special start, ring expiry, Stoker feed, pod hatch (end: win / death / abandon; a pause-menu
  restart ends as `restart`). `checkpoint()` saves the run in progress (`hollowdeep.log.v1.cur`) at
  every room / clear / pick; `recover()` at boot files an unfinished run as `quit`.

## Checklists

**New enemy**:
1. Add `CONFIG.enemies.<id>` (with `cost`, `embers`, `radius`, `hp`) and a `COLORS` entry.
2. Add the `ENEMY_DEFS` entry.
3. Add a draw function and a `drawEnemyBody` case.
4. Add a telegraph if it attacks.
5. Add it to biome `typeWeights` (and `unlockChamber` if it should appear later).
6. Teach the bot to dodge it (14_bot.js).
7. Add a debug spawn key.
8. Add a regression check.
9. Add its `WIKI_FOES` entry in `src/wiki/wiki_text.js` (the regression suite fails without it).

**New boss**:
1. Add `CONFIG.<boss>`.
2. Add an `ENEMY_DEFS.<id>` with the boss fields listed above.
3. Add an arena rect list.
4. Add the art and a `drawEnemyBody` case.
5. Add bot threat handling.
6. Set the biome's `boss` field.
7. Add its `WIKI_FOES` entry (attacks with `id` and `phases`) and its attack ids in `BOSS_ATTACKS` (`src/wiki/wiki.js`).

**New weapon** (as done for the Staff in 0.96):
1. Add `CONFIG.<weapon>` and its input / special branches in `updatePlayer` / `startSpecial` (hits use kind `attack` / `special`, so boons work).
2. Add an unlock upgrade (`UPGRADES`, `CONFIG.meta.upgrades`, `WEAPON_UNLOCK`) and a hub card (`weapons` list + `drawWeaponArt`).
3. Art (`drawLookProfile` in 16u; a new variant gets a `LOOKS` entry), HUD special glyph + `specialCooldownBase`, `WEAPON_HELP` text.
4. Weapon-specific checks: Bulwark `blocks`, augments that need a weapon (`weapons` field), Windrunner's "not attacking".
5. Bot branch, a regression check, the side-view render loop and the `--balance` weapon list, a Codex card.

**New biome**:
1. Add a `CONFIG.biomes` entry (optional: `duelChambers` = one wave with a single champion, 0.97).
2. Add a `BIOME_LOOK` entry (bricks, floor, obstacle palette, lights, fog, ambient, door stones).
3. If needed, add a floor painter or an obstacle renderer (the court: `floor: 'marble'`, `pools: 'ash'`, `mosaic`, `columns`, `sconce: 'sunlamp'`, `ambient: 'ashfall'`, own `COURT_TEMPLATES` picked in `buildArena`).

## Tuning guide (all numbers live in CONFIG)

Units are pixels, seconds and HP.

- **Player feel**: `CONFIG.player`, `CONFIG.dash`, `CONFIG.blade`. The bow is in
  `CONFIG.bow`: damage / interval gives tap DPS, chargeTime / chargeMult the charged shot,
  plus the fan special. The Staff is in `CONFIG.staff`: bolt damage × burst / (2 × burstGap + recovery)
  gives the bolt DPS; `rune` holds the base damage / radius plus the per-Charge steps.
- **Enemies**: `CONFIG.enemies.<type>`. `cost` is the spawn budget price, `embers` the drop
  (a fraction means a chance).
- **Ranged pressure**: `CONFIG.ranged` (projectile cap, shot gap) and the biome's `rangedCap`.
- **Chamber difficulty**: per biome, `budgetBase + budgetPerChamber * i`, plus
  `typeWeights`, `eliteChambers`, `enemyHpMult` and `enemyDmgMult`. Shared wave rules are
  in `CONFIG.waves`.
- **Rewards**: `CONFIG.run` (doors, fountain, reward weights, heal and max HP amounts, Ember bonus).
- **Boons**: the `BOONS` table and `CONFIG.boons` (rarity weights, burn and slow rules).
- **Bosses**: `CONFIG.boss` (the Warden), `CONFIG.kiln` (the Kiln Colossus, rebuilt 0.97.02: Pressure, 3 phases with their own attacks via `phases`), `CONFIG.thorn` (rebuilt 0.97.04: anchors / lash / pods / bloom, attacks list `phases`; parts in `CONFIG.enemies.thornroot` / `broodpod` / `thornpetal`), `CONFIG.king` (the Eclipsed King, 0.97.01).
- **Boss hooks (0.97.02)**: `def.hitMult(e, o, kind)` multiplies a single hit (directional weak spots), `def.onDamage(e, dmg, o, kind, hm)` runs after it lands, `def.armorLabel(e)` / `def.pressureBar` for the boss bar.
  Arrays like `count: [2, 3, 4]` hold one value per phase; `phase3Speed` divides the timings in phase 3.
- **Meta**: `CONFIG.meta.upgrades.<id>` is the cost per tier (array length = number of tiers).
- **Juice**: `CONFIG.feel` (hit-stop, shake). screenshake and damageNumbers are only the
  defaults for new saves.

Visual-only numbers (decoration sizes, particle counts) live next to the drawing code.

## Testing

- `node tests/regression.js` runs in about 2–3 minutes and checks:
  - boot, meta and save;
  - bow;
  - Cinderworks foes;
  - the revive-crash regression;
  - a full god-mode bot run through both biomes;
  - a 30k-frame input fuzz.
- `--balance` adds mortal bot runs: blade and bow × dodge and no-dodge × 3 seeds.
- Playwright needs a Chromium. Set `CHROMIUM_PATH` if it can't find one.
- Hooks: `HD.setManual(true)` stops the rAF sim, `HD.step(n)` advances it, `HD.renderOnce()`
  draws a frame. Globals such as `enterRoom`, `hitEnemy` and `bossOf` can be called from
  `page.evaluate`.
