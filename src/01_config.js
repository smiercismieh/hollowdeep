// =====================================================================================
// §1 CONFIG — starting guesses, tune after playtests
// =====================================================================================
const CONFIG = {
  view: { w: 1280, h: 720, maxRenderScale: 3 },
  sim: { hz: 60, maxFrameDt: 0.25, maxStepsPerFrame: 8 },
  ui: { doorPlateDy: 26, tipTopY: 114, summaryGap: 34, pxPerMeter: 40, dmgSizeOpen: 24, dmgSizeArmor: 15, passiveSlots: 8, pressTime: 0.22, dashMarkDy: 25, hintMoveTime: 0.6, hintDoneTime: 0.55, hintY: 604 },   // 0.97.60: passive box places (with the +N chip), skill press animation (s), dash mark under the feet (px);   // 0.97.58: damage numbers in a boss window / into armour (default 18, crit 28);   // 0.97.55: card texts give sizes in metres, 1 m = pxPerMeter px (the floor is 30 × 15 m; the player is about 0.7 m wide, 1.6 m tall); 0.97.20: door name plate centre below the floor edge (was 58); top of a panel tip (under the plates); 0.97.47: gap boons -> New Run on the run summary
  perf: { tintMode: 'exact', tintHz: 60, tintHalf: 0.5,   // 0.97.28 frost / burn tint: 'exact' | 'cached' (per foe, at most tintHz redraws a second) | 'half' (offscreen at tintHalf resolution) | 'cachedHalf'; the Lab compares them (Tint A/B)
    binMs: 0.5, bins: 200, slowMs: 25, stallMs: 50, logMs: 20, gapMs: 1000, minFrames: 10, stallLog: 20, freshS: 1.0 },   // 0.97.17 run log frame times: histogram 0.5 ms × 200 (0-100 ms, more = last bin); slow > 25 ms (< 40 FPS), stall > 50 ms (visible stutter); a gap > 1 s (tab switch, window drag) is counted apart, not in the stats; rooms with fewer frames get no record; 0.97.21: up to stallLog frames > stallMs per room are logged one by one (fresh = the boss state began < freshS ago for the first time this page); 0.97.24 (Maciej: a 30 ms hitch at 240 Hz is visible): frames > logMs are logged one by one (stallLog per room), with the tick's share (tk)
  arena: { floor: { x0: 40, y0: 64, x1: 1240, y1: 656 }, bossDoorX: 640 },   // 0.88: top and bottom walls 64 px each (were 72 / 84); the bottom strip (656-720) holds the HUD; bossDoorX: boss room exit (0.90.1: back in the centre, Maciej: it is shut during the fight, the bar may cover it)

  player: {
    maxHp: 100,
    radius: 14,            // collision radius (walls, bodies)
    hurtRadius: 12,        // hurtbox vs. projectiles and enemy attacks (slightly < sprite)
    speed: 260,
    accel: 24,             // velocity smoothing rate (1/s); higher = snappier
    hurtInvuln: 0.6,       // i-frames after taking a hit
    hurtKnockback: 240,
    critChance: 0.05,
    critMult: 2,
  },

  dash: {
    distance: 160, duration: 0.14, invuln: 0.18,
    charges: 2, recharge: 1.2,   // per charge, sequential
    buffer: 0.12,                // a dash pressed this early is still executed
    exitSpeedMult: 0.55,         // fraction of move speed kept after a dash
  },

  blade: {
    // One entry per combo hit. Timings in seconds. arcDeg = full arc width.
    combo: [
      { dmg: 20, windup: 0.06, active: 0.05, recovery: 0.19, arcDeg: 130, range: 88, knockback: 120, lunge: 0,  hitstop: 0.0,  shake: 0.10 },   // 0.97.48: knockback 260 -> 120; 0.97.52 (decision 010): arc 100 -> 130, range 70 -> 88 (guessed)
      { dmg: 20, windup: 0.06, active: 0.05, recovery: 0.19, arcDeg: 130, range: 88, knockback: 120, lunge: 0,  hitstop: 0.0,  shake: 0.10 },   // 0.97.48: knockback 260 -> 120; 0.97.52 (decision 010): arc 100 -> 130, range 70 -> 88 (guessed)
      { dmg: 32, windup: 0.10, active: 0.06, recovery: 0.22, arcDeg: 130, range: 92, knockback: 520, lunge: 46, hitstop: 0.05, shake: 0.28 },   // 0.97.52: arc 110 -> 130, range 78 -> 92 (guessed)
    ],
    comboWindow: 0.32,           // time after a hit ends in which the next one continues the combo
    inputBuffer: 0.2,            // an attack click this early is queued
    moveMultWhileAttacking: 0.35,
    staggerKnockback: 400,       // hits with knockback >= this interrupt enemy windups
    lungeToReach: true, lungeStopPad: 8,   // 0.97.54 (decision 011, Maciej): hit 3's lunge stops when a foe is within its reach minus this pad (px, guessed), so holding LMB no longer walks you under a boss
    swingArmor: 0.6,   // 0.97.52 (decision 010, Maciej): damage taken x0.6 (-40%) while a combo swing runs (wind-up to recovery), shown as a pale rim (guessed); replaces the 0.97.48 leech
    special: {
      dmg: 35, radius: 90, cooldown: 5,
      lungeDist: 110, lungeTime: 0.12,   // gap-closer toward the cursor (capped by cursor distance)
      recovery: 0.16, knockback: 520, hitstop: 0.06, shake: 0.42,
    },
  },

  enemies: {
    husk: {
      hp: 40, radius: 15, speed: 150, accel: 9, cost: 2,
      attackRange: 115, windup: 0.35, lungeDist: 130, lungeTime: 0.18,
      damage: 10, recovery: 0.55, attackCooldown: 0.45, staggerTime: 0.28,
      kbResist: 0, embers: 1,
    },
    bonecaller: {
      hp: 30, radius: 14, speed: 120, accel: 7, cost: 3, ranged: true, embers: 2,
      keepMin: 280, keepMax: 380,
      fireInterval: 2.0, fireJitter: 0.2, firstShotDelay: [1.0, 2.2],
      aimTime: 0.5,          // total telegraph
      aimLockTime: 0.12,     // last part of the telegraph where direction is frozen
      recover: 0.3, staggerTime: 0.35,
      projSpeed: 340, projDamage: 12, projVisualRadius: 7, projHitRadius: 5, projLife: 4,
      kbResist: 0,
    },
    brute: {
      hp: 160, radius: 24, speed: 70, accel: 5, cost: 5, embers: 3,
      attackRange: 100,      // starts the slam when the player is this close (edge to edge)
      windup: 0.8, slamRadius: 90, damage: 25, recovery: 1.0, attackCooldown: 1.2,
      kbResist: 0.8,
    },
    elite: {
      hp: 320, radius: 27, speed: 78, accel: 5, cost: 9, embers: 8,
      attackRange: 105, windup: 0.8, slamRadius: 90, damage: 25, recovery: 1.1, attackCooldown: 1.4,
      kbResist: 0.92,
      ringSpeed: 280, ringMaxRadius: 360, ringThickness: 16, ringDamage: 15,  // shockwave after the slam
    },
    swarmer: {
      hp: 12, radius: 9, speed: 210, accel: 12, cost: 2, embers: 0.3,  // cost is per pack; embers <1 = drop chance
      packMin: 5, packMax: 6, maxAlive: 14, maxPouncing: 2,
      pounceRange: 95, crouch: 0.3, pounceDist: 150, pounceTime: 0.3,
      damage: 6, recovery: 0.55, attackCooldown: [0.6, 1.4],
      kbResist: 0,
    },
    hexer: {
      hp: 60, radius: 16, speed: 95, accel: 6, cost: 4, ranged: true, embers: 3,
      keepMin: 300, keepMax: 460,
      summonInterval: 6, summonCount: 2, summonChannel: 0.8,
      hazardInterval: 3.2, hazardJitter: 0.4, hazardCast: 0.4,
      hazardRadius: 60, hazardDelay: 1.0, hazardDamage: 15,
      firstSummon: [2.5, 4.0], firstHazard: [1.2, 2.2], staggerTime: 0.4,
      kbResist: 0.2,
    },
  },

  bow: {
    damage: 18, interval: 0.4, chargeTime: 0.8, chargeMult: 2,    // tap every 0.4 s; hold up to 2x over 0.8 s
    partialCharge: false,   // 0.97.73 (decision 017, HD-051, Maciej): only a full draw is a charged shot; a release before chargeTime fires a plain tap arrow. true = the old linear charge (press-hold-0.4 s gave 27 per 0.4 s = 67.5 paper DPS vs 45)
    speed: 950, life: 0.75, hitR: 5, moveMultCharging: 0.55,
    knockback: 150, chargedKnockback: 340, chargedPierce: 99,     // a full charge pierces every foe in its line
    special: { count: 3, spread: 0.26, damage: 22, cooldown: 4, knockback: 220 },
  },

  // Staff (0.96): area control. LMB = bursts of bolts (every bolt that hits builds Charge),
  // RMB = a rune on the floor at the cursor that erupts after a delay; it spends all Charge.
  staff: {
    bolt: { damage: 7, speed: 720, life: 0.62, hitR: 6, knockback: 70 },   // range = speed x life (~450 px)
    burst: 3, burstGap: 0.08, recovery: 0.34,   // hold LMB: 3 bolts 0.08 s apart, then 0.34 s -> a burst every 0.5 s (42 DPS; 0.96: 8 -> 7 after the bot table)
    spread: [0, 0.05, -0.05],                   // aim offset (rad) per bolt of a burst
    moveMultFiring: 0.7,                        // move speed while a burst is being fired
    chargeMax: 12, chargePerHit: 1,             // Charge: +1 per bolt hit; the rune spends it all
    rune: {
      range: 320, delay: 0.75, cooldown: 4.5,   // placed at the cursor (capped at range), erupts after delay
      radius: 78, radiusPerCharge: 2,           // 78 px empty, 102 px at full Charge
      damage: 26, damagePerCharge: 3.5,         // 26 empty, 68 at full Charge
      knockback: 240, fullKnockback: 420,       // full Charge = a heavy hit: interrupts wind-ups, breaks a Bulwark's guard
    },
  },

  meta: {
    saveKey: 'hollowdeep.save.v1',
    saveVersion: 5,   // a save with another version is incompatible: progress restarts (settings are kept). 4 = 0.97.18 (fresh save for the new boon powers); 5 = 0.97.29 (night 2026-10-15: the hub that changes the run, decision 001)
    resetNote: ['This version rebuilt the upgrades in the hub', '(fewer flat bonuses, new run-changing ones, Pact unlocks),', 'so your old save was retired. Pact records, settings and the run log were kept.'],   // the one-time notice on the title (3 lines)
    // Ember cost per tier. A won run banks ~1500-1750 Embers at Pact 0 (logs 0.97.04-0.97.23).
    // 0.97.29 (decision 001): flat bonuses capped (Might / Vigor 3, Swiftness / Quick Dash 2), Keen Eye gone, Augury and Exile new;
    // the whole hub 4530 (E2 adds Shard Purse and Wider Stock: ~7080), about 5-8 runs of a good player at Pact 0 (guessed)
    upgrades: { vigor: [40, 120, 240], might: [50, 150, 300], swiftness: [60, 180], quickdash: [60, 180],
      secondchance: [500], fortune: [100, 300], arsenal: [150], sorcery: [150], augury: [250, 600], exile: [300, 800], purse: [150, 400, 800], stock: [1200] },   // purse / stock: 0.97.30 (the Forge)
    pactGate: { augury: 2, exile: 4, stock: 8 },   // 0.97.29: buyable only after a victory at this Pact level or higher (any weapon)
    vigorHp: 10, mightDmg: 0.05, swiftMove: 0.04, quickDashRecharge: 0.10, reviveHpPct: 0.5, reviveInvuln: 2.0,
    auguryAug: 0.05,   // Augury: + this augment-card chance per tier (base CONFIG.boons.augmentChance 0.25)
    exileBanish: 1,    // Exile: banishes per run per tier (a banished boon leaves this run's pool; its card is dealt again)
    purseShards: 25,   // 0.97.30 Shard Purse: Shards at the start of a run per tier
  },

  // 0.97.30 (night decision 001, build E2): Shards, a currency for this run only (no Pact multiplier, lost at the end), and the Forge,
  // an anvil in every Threshold that sells for them. Income is fixed (no G.rng draw); the stock is rolled from its own seed.
  forge: {
    on: true,
    clear: 8, perBiome: 2, elite: 10, boss: 40,   // Shards per chamber cleared = clear + perBiome x biome (1-4), + elite in elite chambers; a boss + boss. ~110-150 per biome (calculated)
    stock: 3,                                      // wares per visit (Wider Stock +1); each is bought once
    x: 1040, yOff: 120, r: 40, openHold: 0.35,     // the anvil: right of the shrine, lower half of the floor; stand on it this long to open
    mendPct: 0.30, whetHp: 15,
    wares: { boon: { price: 120, w: 1 }, temper: { price: 90, w: 1 }, augment: { price: 140, w: 1 }, mend: { price: 70, w: 0.8 }, whet: { price: 80, w: 0.8 }, reroll: { price: 40, w: 0.6 } },   // prices guessed (decision 001)
  },
  // 0.97.36 (decision 004): the Weekly Descent (07e). ruleset: bump on any balance change (a new ruleset = another week seed).
  // pacts: hand-checked sets of 6-10 points at the old Anointed price (Marta: never random ranks; no Lords III, no Horde III with Lords); 0.97.90: same sets, the first now reads 5.
  week: { key: 'hollowdeep.week.v1', ruleset: 11,   // 11: the rooms experiment (HD-100, HD-101, risk doors); 10: 0.97.94 the Cinderworks' own rooms and steam nozzles (HD-098); 9: 0.97.90 Anointed costs 1 per rank (HD-008; sets with Anointed read lower); 8: 0.97.73 Bow full-draw-only charge (HD-051); 7: 0.97.72 boon door split (HD-026)
    pacts: [
      { hardHits: 1, relentless: 1, horde: 1, drought: 1, anointed: 1 },
      { horde: 2, scarce: 1, deadline: 1, lords: 1 },
      { relentless: 2, horde: 2, anointed: 1, scarce: 1 },
      { hardHits: 1, drought: 2, lords: 2, deadline: 1 },
      { horde: 3, relentless: 1, scarce: 2, anointed: 1 },
      { hardHits: 2, relentless: 2, anointed: 2, deadline: 1 },
      { drought: 2, scarce: 2, lords: 2, horde: 1, hardHits: 1 },
    ] },
  goals: { steps: [0, 4, 8, 12, 16, 20, 25, 27] },   // 0.97.90: the last step = the new max Pact (27, HD-008); 30 could no longer be reached
  feats: { on: true, minPact: 8, clean: { blade: 45, bow: 10, staff: 15 }, swift: 900, nearFrac: 0.5 },   // 0.97.50 (decision 009): per-weapon feats, no power. Clean kill = a boss beaten at Pact >= minPact taking <= clean[weapon] damage in the fight (guessed, scaled by the logs' per-room damage); swift = a win at Pact >= minPact under 900 s (guessed); a miss within nearFrac of the cap is logged   // 0.97.34 (decision 004): Pact thresholds of the goals grid (Tomasz; matches the hub gates 2 / 4 / 8)

  // 0.97.64 (decision 014, Maciej): three classes with stable ids, each bound to today's weapon (G.weapon stays blade / bow / staff in the code and the logs).
  // Display names are working names until Maciej picks a set (council: A = Duelist / Ranger / Occultist first by points; B and Iga's set in decision 014).
  classes: { order: ['melee', 'ranged', 'magic'], weapon: { melee: 'blade', ranged: 'bow', magic: 'staff' }, names: { melee: 'Duelist', ranged: 'Ranger', magic: 'Occultist' },
    // 0.97.69 (decision 014): class stats. Council 7 of 7: not now (melee meets target A; vertical power; moves PACT0_BASE). A PROPOSAL to try in the Lab only
    // (its "Class stats" chip): melee +20 max HP (~2.3 rooms of melee room damage, computed), ranged / magic unchanged; move speed unchanged. on: true would change
    // the plain game for every run (then move PACT0_BASE and bump CONFIG.week.ruleset). Guessed.
    stats: { on: false, melee: { hp: 20, move: 1 }, ranged: { hp: 0, move: 1 }, magic: { hp: 0, move: 1 } } },

  // 0.97.31 (night decision 002, build F): one weapon variant each, rules not numbers (10b_variants.js). Base weapons untouched.
  variants: {
    on: true,
    hidden: ['bastion'],   // 0.97.54 (decision 011, Maciej): withdrawn from the hub, the Lab and the goals until the melee rework; the code and CONFIG stay
    // 0.97.64 (decision 014): every class has a base and two variant slots. A slot opens after a win with the class (any of its variants) at Pact >= pact,
    // then costs `price` Embers once (council medians; guessed, linked to HD-007). Variants in `free` keep the old rule (the win alone opens them): Volley and Glyphs stay as they were.
    unlock: { 2: { pact: 2, price: 600 }, 3: { pact: 3, price: 1000 } },
    free: ['volley', 'glyphs', 'bastion'],   // Bastion (hidden) keeps the old rule too
    names: { bastion: 'Bastion', volley: 'Volley', glyphs: 'Glyphs', rogue: 'Shade', maul: 'Maul', summoner: 'Binder', rain: 'Downpour' },   // display names (working; Maciej picks), ids stay
    // 0.97.65 (decision 014, HD-020): melee II, the rogue. Two daggers (no swing armour), a backstab from behind a foe, Vanish = a decoy the crowd acts on. All guessed (council finals).
    rogue: {
      combo: [
        { dmg: 15, windup: 0.04, active: 0.04, recovery: 0.12, arcDeg: 120, range: 76, knockback: 60, lunge: 0, hitstop: 0, shake: 0.05 },   // 0.97.70: 12 -> 15 (night bot check: bosses 1.5-2.7x slower than the Blade at 12; guessed)
        { dmg: 15, windup: 0.04, active: 0.04, recovery: 0.12, arcDeg: 120, range: 76, knockback: 60, lunge: 0, hitstop: 0, shake: 0.05 },
      ],   // 0.97.76 (decision 020, HD-020): reach 64 -> 76 px (86% of the Blade's 88, computed), arc 110 -> 120 deg (guessed)
      comboWindow: 0.25, moveMult: 0.7, bladeLen: 0.62,   // alternating slashes, ~0.2 s each (paper ~75 DPS since 0.97.70, the Blade ~73); moving while slashing x0.7
      backstab: 1.5, backDeg: 110,   // a hit on a foe whose facing is more than backDeg off the direction to you: x1.5 (never with the ambush crit: the larger applies)
      vanish: { dur: 1.4, cooldown: 6, radius: 220, moveMult: 1.15, notice: 0.3, ambushWindow: 0.5, hitPad: 10, coneDeg: 60, window: 1.5 },   // 0.97.76 (decision 020): window = the crit window the ambush opens (s; cooldown / 4, guessed; 0 = off, one crit as before)   // radius: non-boss foes that lose you; notice: the first foe hit finds you after this; ambush: the first swing within the vanish or this long after crits; hitPad / coneDeg: when an attack on the decoy also reaches you (decision 014, implementation note)
      procs: { chainPerSwing: 1, leechGap: 0.5 },   // 0.97.76 (decision 020): while playing Shade, Spark Gap chains at most once per swing, the crit leech at most once per leechGap s (guessed)
    },   // display names (working; Maciej picks), ids stay
    bastion: { arcDeg: 150, chip: 0.25, perfect: 0.2, reraise: 0.4, moveMult: 0.5, kbMult: 0.4, okInvuln: 0.25, strikeT: 1.5, burst: true, stagger: 0.6, reflect: 12, reflectSpeed: 900 },   // 0.97.53 (decision 010, Maciej): Blade · Bastion replaces Riposte. Hold RMB: a shield in front (arcDeg around the aim): blows deal chip x0.25, shots stop; a hit within `perfect` s of raising = a perfect guard (spin burst, stagger, reflect, the next swing crits); re-raise after `reraise` s (all guessed)
    // 0.97.66 (decision 014): melee III, the Maul. Tap = a jab; hold = wind a slam (auto at full) that staggers non-boss foes, then they are immune for a while. All guessed (council finals).
    maul: {
      jab: [{ dmg: 14, windup: 0.05, active: 0.05, recovery: 0.16, arcDeg: 90, range: 82, knockback: 140, lunge: 0, hitstop: 0, shake: 0.08 }],
      tapMax: 0.15, wind: 0.5, windArmor: 0.5, windMove: 0.4, weaponLen: 1.25,   // released before tapMax = a jab; the slam fires itself at full wind; damage taken x0.5 and move x0.4 while winding
      slam: { dmg: 48, radius: 100, ahead: 40, knockback: 520, halfMult: 0.6, halfKnockback: 220, recovery: 0.32, recoveryMove: 0.35, shake: 0.4, hitstop: 0.1 },   // released between tapMax and full: a half slam (x0.6, not heavy)
      stagger: 0.8, immune: 2.5,   // a full slam: a non-boss foe reels (a wind-up starts over), then cannot be staggered again for immune s (a pale ring under it)
      quake: { count: 3, gap: 70, first: 60, delay: 0.15, dmg: 22, radius: 55, cooldown: 5 },   // Special: bursts in a line ahead; only the last is heavy
    },
    // 0.97.67 (decision 014, HD-022): magic III, the summoner. Bolts as the Staff; RMB spends all Charge to call a demon that fights beside you for a while.
    // v1 rules (FOR MACIEJ TO DECIDE): foes ignore it, it takes no damage (a timer), it never blocks you, its kills drop Embers but trigger no on-kill boon or heal,
    // its blows carry no boons or crits; it hits boss parts; bosses take bossMult. All numbers guessed.
    summoner: {
      cooldown: 9, place: 140,   // RMB: the demon appears toward the cursor (up to place px)
      lash: { on: true, reach: 130, arc: 90, windup: 0.12, active: 0.07, recovery: 0.16, dmg: 20, targets: 2, drag: 50, kbMax: 0.5, charge: 3, move: 0.5 },   // experiment HD-094 (10d): the chain instead of the bolts; on: false = the bolts
      boltScale: 6 / 7,   // 0.97.77 (decision 020): Binder's bolts 7 -> 6 (-14%, computed): the power moves to the demon (Maciej's rule: similar total power)
      demon: { life: 5, lifePerCharge: 0.4, dmg: 14, dmgPerCharge: 0.5, speed: 250, radius: 13, reach: 34, windup: 0.22, rest: 0.45, knockback: 40, seek: 380, follow: 60, bossMult: 0.5, special: true, healCap: 2 },   // 0.97.77 (decision 020): knockback 140 -> 40 (it stays on its target); special: every blow is a Special hit (Special boons, augments, deterministic crits); healCap: kills by it that run on-kill effects (heals, refunds) per summon (guessed)
      aggro: { on: true, radius: 160, keep: 40, drain: 8, hitPad: 10, coneDeg: 60, types: ['husk', 'thrall', 'bulwark', 'swarmer', 'brute', 'elite', 'sporecap', 'stalker', 'oathknight'] },   // 0.97.78 (Maciej, decision 020 answers): only these melee foe types switch to the demon (biome variants share the type); shooters, casters, the rooted Vinelasher, the Lancer and the Champion never   // 0.97.77: a non-boss foe within radius of the demon and nearer to it than to you acts on it (keeps it until radius + keep); a blow that lands on it drains 1 s of its life per `drain` damage (Blood Bond's rate); hitPad / coneDeg as the Shade's decoy (guessed)   // full Charge (12): ~9.8 s, 20 per blow (~30 DPS)
    },
    // 0.97.68 (decision 014, HD-021): ranged III, the rain of arrows. LMB as the Bow; RMB marks a spot (cursor, up to range) where arrows rain after a delay. Guessed.
    rain: { range: 380, delay: 0.6, duration: 1.2, tick: 0.15, radius: 85, damage: 8, knockback: 40, cooldown: 6 },   // 8 ticks x 8 = 64 per foe that stays inside (Special hits: Special boons apply)
    volley: { damage: 14, interval: 0.3, maxPlanted: 6, life: 6, recallDamage: 12, recallSpeed: 1300, lift: 0.15, cooldown: 4, hitR: 12, knockback: 150 },   // 14 / 0.3 s = 47 DPS (base 45, calculated)
    glyphs: { max: 3, arm: 0.6, life: 10, cooldown: 2.5, trigger: 0.75 },   // trigger = share of the blast radius; guessed
  },

  // 0.97.74 (decision 017, HD-045): talent trees per variant. A tier opens with a win with that variant at Pact >= pact, then costs `price` Embers once;
  // both talents of the tier open together, the pick (A, B or none) is free to change in the hub. All talent numbers guessed (decision 017); key = variant id or weapon id.
  talents: {
    on: true,
    tiers: [{ pact: 0, price: 300 }, { pact: 4, price: 600 }, { pact: 8, price: 1000 }],
    n: {
      longEdge: { range: 102, arc: 90 }, quickHands: { speed: 1.25, dmg: 0.83 },   // Blade: hits 1-2 only (hit 3 unchanged, decision 017)
      rootedSpin: { radius: 110 }, piercingLunge: { dmg: 20, radius: 70, pad: 6 },
      lightFeet: { move: 0.65 }, footworkGuard: { armor: 0.6, dur: 0.25 },
      flanker: { backDeg: 80, mult: 1.3 }, heartseeker: { backDeg: 140, mult: 1.75 },   // Shade
      thickSmoke: { dur: 2.2, radius: 160, cooldown: 8, window: 2 }, quickSmoke: { dur: 0.7, cooldown: 4, window: 1 },   // 0.97.76 (decision 020): crit window = cooldown / 4
      smokeCloak: { armor: 0.5, move: 1 }, shadowRun: { move: 1.4, ambush: 1.5, window: 2 },   // 0.97.76: Shadow Run's window: 2 s of x1.5 slashes, not crits (the larger of that and a backstab)
      quickWind: { wind: 0.4, dmg: 40, radius: 85, stagger: 0.5 }, deepWind: { wind: 0.8, dmg: 62, radius: 110, stagger: 1.2, armorScale: 0.5 },   // Maul; armorScale scales the reduction (x0.5 -> x0.75)
      faultLine: { count: 5, gap: 60, dmg: 15 }, epicentre: { windup: 0.3, radius: 110, dmg: 50, cooldown: 7 },
      anchoredWind: { move: 0.2 }, rollingWind: { move: 0.8 },
      longshot: { chargeTime: 1.2, chargeMult: 3 }, quickDraw: { chargeTime: 0.55, chargeMult: 1.6 },   // Bow (after the 0.97.73 full-draw fix)
      wideFan: { count: 5, dmg: 13 }, tightFan: { spread: 0.05, dmg: 16, cooldown: 8 },
      deflectingDraw: { move: 0.3, bonus: 0.85, pad: 10 }, skirmisher: { move: 0.85, charge: 1.25 },
      closeQuarters: { life: 0.35, dmg: 15 }, throughShot: { pierce: 1, dmg: 11 },   // Volley
      focalRecall: { dmg: 9 }, barbedReturn: { dmg: 14 },
      tripwire: { reach: 200, slow: 0.3, dur: 1, recallMult: 10 / 12 }, arrowStep: { reach: 200, coneDeg: 30 },
      pinningDraw: { dur: 0.5, immune: 3 }, quickNock: { interval: 0.36 },   // Downpour
      homingStorm: { speed: 100, dmg: 6 }, longRain: { duration: 2.4, radius: 60, cooldown: 11 },
      rainCloak: { armor: 0.75, cdAdd: 1 }, stormrunner: { move: 1.25, dur: 1.2, cdAdd: 1 },
      lance: { dmg: 21 }, scatter: { dmg: 5, spread: [-0.15, -0.05, 0.05, 0.15], life: 0.42 },   // Staff
      snapRune: { delay: 0.35, radius: 0.85 }, echoRune: { echoes: 2, gap: 0.5, mult: 0.4, cooldown: 7 },
      chargeWard: { armor: 0.5, cd: 4.5 }, strafingCasts: { move: 1, range: 0.75 },
      repellingBolts: { kb: 160, dmg: 6 }, drawingBolts: { kb: -60, dmg: 6 },   // Glyphs
      chainGlyphs: { reach: 220, gap: 0.1 }, mineField: { max: 5, radius: 0.75 },
      wardingGlyphs: { pad: 4 }, fleetGlyphs: { move: 1.3, dur: 0.8, arm: 0.9 },
      markingBolts: { dmg: 6, lash: 18 }, spikeBolts: { pierce: 1, dmg: 5, reach: 160, lash: 17 },   // Binder (lash, reach: with the chain, 10d)
      greaterDemon: { dmg: 22, dmgPerCharge: 10 / 12, windup: 0.4, rest: 0.6, life: 0.8, immune: 2.5 }, boundStrikes: { life: 0.6 },
      bloodBond: { share: 0.5, perSec: 8 }, soulSwap: { reach: 200, coneDeg: 30, cost: 3 },
    },
  },


  boss: {
    hp: 3000,              // brief said ~1500; raised after bot tests (a face-tanking boon build nearly won at 2400)
    radius: 48, speed: 95, accel: 4, kbResist: 1, embers: 40,
    introTime: 1.8, phaseThresholds: [0.66, 0.33], phaseTransition: 1.6, phase3Speed: 1.3,
    idleTime: [0.55, 1.05], // walking between attacks
    stomp: { radiusPad: 75, windup: 0.5, damage: 24, recovery: 0.7, cooldown: 3.5 },   // punishes hugging
    sweepChain: 0.55,      // phase 2+: chance the sweep is followed by a backswing
    projectileCap: 24,
    sweep: { range: 150, arcDeg: 150, windup: 0.75, active: 0.15, recovery: 0.9, damage: 30, cooldown: 2.2 },
    charge: { windup: 0.95, lockTime: 0.3, speed: 860, maxDist: 1100, damage: 28, hitPad: 6, stun: 1.4, recovery: 0.5, cooldown: 5 },
    burst: { windup: 0.85, count: 8, speed: 250, damage: 12, hitR: 6, visR: 9, ringGap: 0.42, phase3Rings: 2, recovery: 0.8, cooldown: 6.5 },
    slams: { count: 3, windup: 0.5, spacing: 115, radius: 78, delay: 0.65, interval: 0.32, damage: 22, recovery: 1.0, cooldown: 7 },
    summon: { channel: 1.0, packs: 2, perPack: 3, maxSwarmers: 8, cooldown: 13 },
    leap: { crouch: 0.5, air: 0.95, trackTime: 0.6, radius: 105, damage: 34, recovery: 1.3, cooldown: 8 },
  },

  ranged: {
    // [lastChamberInclusive, cap]: max simultaneous ranged enemies (Bonecaller + Hexer)
    maxHexers: 1,
    maxEnemyProjectiles: 12,
    minShotGap: 0.3,       // min seconds between any two enemy shots (staggered volleys)
  },

  waves: {
    // per-biome budgets, enemy mix, elites and ranged caps live in CONFIG.biomes
    threeWaveBudget: 16,   // chambers with budget >= this get 3 waves, else 2
    overlapRemaining: 2,   // the next wave arrives when this many foes (or fewer) are left...
    minWaveTime: 4,        // ...and the current wave has been out for at least this long
    spawnTelegraph: 0.8, spawnStagger: 0.08,
    minSpawnDistFromPlayer: 250,
    waveGap: 0.6, introDelay: 0.9,
    maxPacksPerWave: 2,
  },

  // A run = every biome in order: its combat chambers, then its boss (boss: null ends the
  // run at an exit door instead). Between biomes sits a Threshold room (boon + fountain).
  // Chamber numbers in a biome are local (1..chambers); budget = budgetBase + perChamber*i.
  biomes: [
    { id: 'crypt', name: 'The Sunken Crypt', short: 'Crypt', chambers: 6,
      boss: 'warden', bossName: 'The Warden', gate: 'WARDEN’S GATE',
      budgetBase: 9, budgetPerChamber: 4.0,
      eliteChambers: [3, 6], rangedCap: [[2, 1], [4, 2], [Infinity, 3]],
      typeWeights: { husk: 1.0, swarmer: 0.8, bonecaller: 0.8, brute: 0.6, hexer: 0.5 },
      unlockChamber: { husk: 1, swarmer: 1, bonecaller: 1, brute: 2, hexer: 3 },
      enemyHpMult: 1, enemyDmgMult: 1 },
    { id: 'cinder', name: 'The Cinderworks', short: 'Cinderworks', chambers: 6,
      boss: 'kiln', bossName: 'The Kiln Colossus', gate: 'THE KILN DOOR',
      budgetBase: 20, budgetPerChamber: 3.6,
      eliteChambers: [3, 6], rangedCap: [[Infinity, 3]],
      typeWeights: { husk: 0.45, swarmer: 0.5, bonecaller: 0.45, brute: 0.45, hexer: 0.35, thrall: 1.0, flarecaster: 0.7, bulwark: 0.6 },
      unlockChamber: { bulwark: 2 },
      enemyHpMult: 1.3, enemyDmgMult: 1.2 },
    { id: 'roots', name: 'The Rootbound Vault', short: 'Vault', chambers: 6,
      boss: 'thorn', bossName: 'The Thornmother', gate: 'THE ROOT GATE',
      budgetBase: 27, budgetPerChamber: 3.6,   // 0.81: a bit thinner (0.80 felt like everything attacked at once)
      eliteChambers: [3, 6], rangedCap: [[2, 2], [Infinity, 3]],
      typeWeights: { husk: 0.35, swarmer: 0.45, bonecaller: 0.3, brute: 0.35, hexer: 0.25, sporecap: 0.8, lasher: 0.6, stalker: 0.75 },
      unlockChamber: { stalker: 2, lasher: 1 },
      enemyHpMult: 1.6, enemyDmgMult: 1.35 },
    // 0.97: biome 4. Fewer, tougher duellists instead of hordes; open floors with a few tall columns;
    // drifting sunshafts (CONFIG.court.shafts) flare and burn whoever stands in them, foes too.
    // Chamber 3 is a duel with the Sunsworn Champion (duelChambers). The final boss (0.97.01): The Eclipsed King.
    { id: 'court', name: 'The Gloaming Court', short: 'Court', chambers: 6,
      boss: 'king', bossName: 'The Eclipsed King', gate: 'THE SUNSET GATE',
      budgetBase: 18, budgetPerChamber: 3.2,   // foes cost 5-6 here: about 4 foes in chamber 1, 7-8 in chamber 6
      eliteChambers: [6], duelChambers: [3], rangedCap: [[Infinity, 2]],
      typeWeights: { oathknight: 1.0, lancer: 0.7, adept: 0.6, brute: 0.25, hexer: 0.2 },
      unlockChamber: { lancer: 2, brute: 2, hexer: 4 },
      enemyHpMult: 1.8, enemyDmgMult: 1.45 },
  ],

  run: {
    door3Chance: 0.3,              // otherwise 2 doors
    fountainChance: 0.15,          // per door set, one door may lead to a Rest Fountain
    fountainFromChamber: 2, maxFountains: 1,   // per biome; the Threshold has its own fountain
    rewardWeights: { boon: 0.5, maxhp: 0.15, heal: 0.15, embers: 0.2 },
    healWeightWhenHealthy: 0.04,   // heal doors are rare when HP > 85%
    firstReward: 'boon',
    maxHpGain: 25, healPct: 0.4, fountainHealPct: 0.3,
    embersBonusBase: 40, embersBonusPerChamber: 8,   // 0.97.40 (Maciej, Michał's log): 20 + 4 -> 40 + 8, the Ember door is worth taking again
    killEmberMult: 0.6,    // 0.97.40: Embers dropped by foes (not bosses) x this; the run's RNG draws stay the same (fraction carried in G.emberFrac)
    // Ember economy (0.72): carried Embers are at risk until banked at the Threshold shrine (or a win)
    deathKeep: 0.5,        // falling (or abandoning) banks this share of the carried Embers
    bossEmberMult: 1.35,   // every boss slain multiplies the Embers you still carry (0.82: 1.2 -> 1.35)
    shrineHold: 1.0,       // seconds standing on the shrine to bank
    pickupRadius: 30, pickupMagnetDelay: 1.2, emberMagnetDelay: 0.35, emberMagnetRadius: 110,
    startRerolls: 1,
    reloadGraceMs: 1500,   // 0.97.46: F5 / Ctrl+R this recently = a reload, the leave prompt stays quiet (07f)
  },

  boons: {
    rarities: [
      { name: 'Common', mult: 1.0, weight: 70, color: '#d9d4f2' },
      { name: 'Rare', mult: 1.6, weight: 25, color: '#5fb4ff' },
      { name: 'Epic', mult: 2.2, weight: 5, color: '#c77dff' },
      { name: 'Combo', mult: 1.0, weight: 0, color: '#ffd36b' },   // combo boons only, never rolled
    ],
    rareGainPerChamber: 2.0,   // +weight per chamber cleared (taken from Common)
    epicGainPerChamber: 0.8,
    burnTick: 0.5, burnDuration: 3,
    // 0.94 Burn stacks: every fire source keeps its own Burn (own dps, own timer). The strongest deals full
    // damage, every other one burnStackShare of its dps; at most burnMaxStacks sources count.
    burnStackShare: 0.5, burnMaxStacks: 4,
    // 0.94 augments (09d_augments.js): a card that changes how a boon you own works. One per offer at most.
    augmentChance: 0.25,   // 0.95: 0.3 -> 0.25 (Maciej)
    aug: {
      lingeringHeat: { duration: 5 },               // Searing Edge: its Burn lasts this long (s)
      wildfire: { radius: 120, targets: 2 },       // Searing Edge: a burning foe's death passes its Burn on
      longEmbers: { life: 4 },                     // Blazing Wake: trail lasts this long (s)
      broadTrail: { radius: 32 },                  // Blazing Wake: trail radius (base wakeRadius)
      flareStep: { radius: 80, damage: 14 },       // Blazing Wake: fire burst where the dash starts
      smoulder: { dps: 10, duration: 5 },          // Cinder Burst: the special's Burn
      firebrand: { radius: 90 },                   // Cinder Burst: the ignite also catches foes this close
      stoke: { perBurn: 0.12 },                    // Kindled Spirit: extra bonus per Burn beyond the first
      fanFlames: {},                               // Kindled Spirit: attack hits refresh every Burn on the foe
      // 0.95: Rime
      lingeringFrost: { duration: 4 },             // Frostbite: slow lasts this long (base 2 s)
      rimeShards: { radius: 90, damage: 12 },      // Frostbite: a slowed foe bursts when it dies (and slows)
      coldFront: { radius: 135 },                  // Glacial Step: nova radius (base 90)
      shatterstep: { damage: 15, slowedMult: 2 },  // Glacial Step: nova damage, x2 to foes already slowed
      permafrost: { duration: 2 },                 // Brittle: hits on a slowed foe keep it slowed this long
      fracture: { critBonus: 0.6 },                // Brittle: crit multiplier bonus against slowed foes
      glacierSkin: { invuln: 0.6 },                // Ice Ward: first hit in a room is blocked, then i-frames
      chillAura: { radius: 85, slow: 0.25 },       // Ice Ward: foes this close are slowed
      // Volt
      forkedBolt: { extraTargets: 1 },             // Static Strike: chain lightning targets
      surge: {},                                   // Static Strike: special hits always chain
      discharge: { radius: 110, damage: 15 },      // Overcharge: shock round you when the special starts
      feedback: { perKill: 0.5 },                  // Overcharge: seconds off the special cooldown per kill
      staticTrail: {},                             // Dash Strike: each dash strike chains
      wideArc: { pad: 22 },                        // Dash Strike: extra hit reach (px)
      highVoltage: { critBonus: 0.5 },             // Live Wire: crit multiplier bonus
      sparkGap: {},                                // Live Wire: crits chain
      // Zephyr
      tailwind: { move: 0.3, duration: 1.5 },      // Fleet Foot: after a dash
      windrunner: { time: 1, damage: 0.4 },        // Fleet Foot: next attack after moving this long without attacking
      gust: { radius: 90, knockback: 380 },        // Second Wind: every dash pushes foes away
      catchBreath: { refill: 0.5, cooldown: 6 },   // Second Wind: spending the last charge refills part of one
      crosswind: { knockback: 1.6 },               // Gale Force: attack knockback multiplier
      rhythm: { atk: 0.2, after: 3 },              // Gale Force: attack speed while unhurt this long (s)
      phaseStep: { pad: 10 },                      // Featherlight: dashing destroys enemy shots this close
      lightfoot: { damage: 0.35, window: 1 },      // Featherlight: next attack within this long after a dash
      // Wraith
      fortify: { perChamber: 4, max: 24 },         // Vitality: max HP per chamber cleared
      mend: { every: 2, delay: 4 },                // Vitality: 1 HP every N s in a fight, if unhurt for delay s
      feast: { below: 0.5, mult: 2 },              // Bloodletting: kill healing below this HP fraction
      leech: { heal: 1 },                          // Bloodletting: HP per crit
      sunder: { armor: 0.5 },                      // Heavy Hand: attacks pass shields; armour lets this much more through
      shockwave: { radius: 70, share: 0.5 },       // Heavy Hand: heavy hits splash
      defiance: { invuln: 1.5 },                   // Last Stand: once per room when a hit drops you below the threshold
      adrenaline: { speed: 0.25 },                 // Last Stand: move and attack speed below the threshold
      // 0.97.08: augments of the four new slot boons
      coldSnap: { radius: 110 },                   // Hoarfrost: starting the special chills foes this close (Hoarfrost's slow)
      glacialEdge: { bonus: 0.35 },                // Hoarfrost: special damage bonus against slowed foes
      cyclone: { radius: 120, knockback: 380 },    // Updraft: starting the special pushes foes this close away
      tailspin: { atk: 0.25 },                     // Updraft: attack speed while Updraft's speed lasts
      execution: { below: 0.3, bonus: 0.5 },       // Reaping: special damage bonus against foes below this HP fraction
      grimHarvest: { perKill: 1 },                 // Reaping: seconds off the special cooldown per special kill
      wraithwalk: { invuln: 0.15 },                // Soul Drain: extra dash invulnerability after the first drain of a dash (s)
      hollowMark: { bonus: 0.2, duration: 3 },     // Soul Drain: drained foes take this much more damage for this long (s)
    },
    chainRange: 160, chainTargets: 2, chainDamage: 0.5,
    maxSlow: 0.6,
    // 0.97.08 slots (Maciej, build B): one boon each in Attack (LMB), Special (RMB) and Dash; Passive and Combo unlimited.
    // A boon offered for a full slot replaces the one there: it keeps the higher rarity; 0.97.16: as many augments of its own as the old one had.
    slots: ['Attack', 'Special', 'Dash'],
    maxReplaceCards: 1,   // 0.97.13 (Maciej): REPLACES cards per offer, while the pool has other boons
    replaceChance: 1,   // 0.97.22: 0.5; 0.97.24 (Maciej, after the 0.97.23 playtest: a slot holding the wrong boon needs its swap): every offer may show its REPLACES card again
    slotRejectLimit: 2, slotCooldown: 4,   // 0.97.24: REPLACES cards for one slot turned down this many times = no swaps for that slot for the next slotCooldown offers
    skipEmbers: 25,   // 0.97.10: skipping a boon offer (Maciej: an offer of three REPLACES cards had no way out); also 'all boons claimed'
    hoarfrost: { slow: 0.4, duration: 2.5 },     // Rime / Special: special hits slow (duration x rarity)
    updraft: { charges: 1, move: 0.25, duration: 2 },   // Zephyr / Special: special refills a dash charge, move speed (x rarity) for a while
    reaping: { dmg: 0.15, heal: 3 },             // Wraith / Special: special damage and heal per special kill (both x rarity)
    soulDrain: { damage: 8, heal: 1, maxHeals: 3, pad: 6 },   // Wraith / Dash: damage (0.97.63: per rarity in tiers.soulDrain; this one is the Codex base) to foes dashed through, 1 HP each, up to 3 per dash
    lastStandHp: 0.35,   // 0.82: Last Stand works below 35% HP (was 25%)
    // 0.97.16 (build C, Maciej: lower, no cap; about -25%): Passive boon values at Common (x rarity mult)
    tiers: { searing: [9, 14, 20], wake: [6, 10, 13], soulDrain: [8, 13, 18], novaSlowDur: [2, 3, 4.5], featherInvuln: [0.06, 0.1, 0.13], kindled: [0.19, 0.3, 0.42], iceWard: [0.08, 0.12, 0.17], liveWire: [0.08, 0.12, 0.17], fleetFoot: [0.09, 0.14, 0.2], secondWindRecharge: [0, 0.08, 0.15] },   // 0.97.63 (decision 013): Common / Rare / Epic, round on the card
    passive: { brittle: 0.15, vitality: 30, lastStand: 0.3 },   // 0.97.63: Kindled Spirit, Ice Ward, Live Wire, Fleet Foot and Second Wind's recharge moved to tiers (per rarity)
    bloodletting: [1, 2, 3],   // 0.97.16: HP per kill at Common / Rare / Epic (was 2 / 3 / 4)
    // 0.97.16 (build C): a boon shown and turned down rejectLimit times sits out the next rejectCooldown offers;
    // when fewer than 3 fresh boons are left, the empty places get rarity upgrades or augments (no roll)
    rejectLimit: 2, rejectCooldown: 4,
    wakeSpacing: 18, wakeRadius: 20, wakeLife: 2,
    // combo boons (09c_combos.js): offered once you own one boon from each of two lists
    upgradeChance: 0.3,   // 0.82: per boon pick, one card may upgrade a boon you own (one rarity step)
    upgradeMax: 1,   // 0.97.22 (Maciej, option E): the upgrade roll (upgradeChance) and thin-pool fills lift Common to Rare only
    epicUpgradeChance: 0.15,   // 0.97.24 (Maciej): when the Common roll gives nothing, a Rare boon you own may come back as Epic with this chance per offer (never from a fill)
    // 0.97.72 (HD-026, decision 015, Maciej): two kinds of boon doors. A boon door becomes an upgrade door with upShare once the player owns
    // minOwned boons that can still rise (not Epic, not combo); an upgrade door offers only upgrades (Common -> Rare, Rare -> Epic) and augments.
    // Every other offer (new-boon door, Threshold, Forge) rolls its upgrade (Common -> Rare only, no Epic roll) and its augment at the lower rates below.
    // on: false = the 0.97.71 doors and offers exactly (the regression suite replays it against 0.97.63).
    doors: { on: true, upShare: 0.33, minOwned: 3, newUpgradeChance: 0.1, newAugChance: 0.1 },
    comboChance: 0.25,   // 0.82: 0.4 -> 0.25. Per boon pick, when at least one combo is ready: one of the 3 cards becomes a combo
    combo: {
      thermalShock: { damage: 25, radius: 60, cooldown: 2 },
      arcFurnace: { burn: 8 },
      superconductor: { crit: 0.25, slow: 0.4, slowDuration: 2 },
      frozenHeart: { radius: 160, slow: 0.4, slowDuration: 2.5, knockback: 420, iframes: 0.4, cooldown: 4 },
      slipstream: { damageMult: 1.5, refund: 0.5 },
      bloodrush: { atk: 0.08, move: 0.05, duration: 4, maxStacks: 5 },
      funeralPyre: { damage: 18, radius: 80, burn: 5 },
    },
  },

  feel: {
    screenshake: true, damageNumbers: true,   // defaults for a fresh save; players change them in Settings
    shakeMax: 13, shakeDecay: 1.9,
    hitstopLight: 0.016,   // light combo hits that connect
    hitstopKill: 0.035, hitstopHurt: 0.07,
    hitstopBudget: 0, hitstopWindow: 0.35,   // small hit-stops (< 0.1 s) at most this much pause per window. 0.97.62 (Maciej, HD-043): 0 = off; 0.07 held the world 6% of a fight, felt as freezes
    enemyFlash: 0.1,
    bigBurst: { alpha: 0.5, ringWidth: 6, ringR: 60 },   // 0.97.88 (decision 026, HD-079, Maciej's pick B): the player's big bursts (rings >= ringWidth px or radius >= ringR, side-view pillars, heavy smears, the frost nova) at this alpha
  },

  // 0.97.23 build D (docs/LOOP_PLAN.md, Maciej 2026-10-14): the Pact. Modular difficulty, ranks 1-3, each rank costs
  // `cost` points; the Pact level is the sum. Rank 0 of everything = the plain game, to the bit (no RNG draws either).
  // Unlocked by the first victory; ranks and per-weapon records live in their own storage key (07d_pact.js).
  pact: {
    key: 'hollowdeep.pact.v1',
    emberPerPoint: 0.05,   // Embers banked x (1 + this x level), at the shrine and at the end of a run; 0.97.42 (Maciej): 0.10 -> 0.05 (Pact 8 gave ~3500 Embers in one run)
    hardHits: { dmg: [0.10, 0.20, 0.35] },   // foes and bosses deal this much more damage
    relentless: { rec: [0.8, 0.65, 0.5] },   // foes (not bosses): recovery after an attack and the pause before the next one x this; wind-ups unchanged
    horde: { budget: [0.20, 0.35, 0.50], overlapExtra: [0, 0, 2] },   // wave budget +x; rank 3: the next wave comes with 2 more foes still standing
    drought: { heal: [0.75, 0.5, 0.25] },   // every heal x this (doors, fountains, boons); a revive is not a heal
    scarce: { boonWeight: 0.25, thresholdBoon: 3 },   // rank 1: no rerolls, rarity does not grow with depth; rank 2: boon door weight; rank >= thresholdBoon: no boon in the Threshold
    deadline: { limit: [240, 200, 165], drain: 2, warn: 30 },   // seconds of chamber time per biome (pause and boon picks stop it); then drain HP per second until the boss door
    lords: { thresholds: [[0.75, 0.45], [0.75, 0.45], [0.75, 0.45]], rec: [1, 0.75, 0.75],   // per rank: rank 1: phases come earlier; rank 2: + boss recovery x0.75; rank 3 (0.97.32): + an echo
      // 0.97.32 (night decision 003): each boss borrows one attack of another (11g). every = s between echoes (Tomasz 14), afterPhase = s after a phase
      // change before the first, cue = the donor-coloured ring under the host first, extraTell = s added to the donor's telegraph (Marta +0.15),
      // wallPad = lobs land this far from walls; hold = how long the host's own pick waits. Donor numbers are the donor's own CONFIG (x the host biome).
      echo: { every: 14, afterPhase: 4, cue: 0.7, extraTell: 0.15, wallPad: 60,
        warden: { donor: 'kiln', kind: 'rain', what: 'rain', count: 4, phases: [2, 3], hold: 1.6 },
        kiln: { donor: 'warden', kind: 'slams', what: 'slams', phases: [2], hold: 1.4 },
        thorn: { donor: 'warden', kind: 'burst', what: 'ring of orbs', phases: [2, 3], hold: 0.9 },
        king: { donor: 'thorn', kind: 'roots', what: 'roots', count: 3, phases: [2], hold: 1.5 } },   // Kiln: not in the meltdown (Marta); King: never in his phase 3 (his finale; #62)
    },
    anointed: { elite: [1, 1, 2], extra: [0, 1, 2], champion: [0, 0, 1] },   // affixes per elite; affixed foes in the last wave of every chamber; affixes on the Champion
    affix: {
      volatile: { radius: 80, delay: 0.9, damage: 16 },                // on death: a ring, then a blast
      swift: { move: 1.35, rec: 0.6 },                                  // faster on foot, shorter recovery (never a shorter wind-up)
      warded: { frac: 0.3, regenDelay: 4, regenTime: 1.0 },             // a shield of 30% max HP; back after 4 s untouched; a heavy hit breaks it
      mortar: { interval: 5, first: [2, 3.5], charge: 0.45, flight: 1.0, radius: 50, damage: 12, arc: 150 },   // lobs one shot at you every few seconds
    },
  },

  // 0.97.26 the Lab (open the game with ?lab=1; 18b_lab.js): testing tools on Maciej's own PC, never part of a normal run
  lab: {
    logKey: 'hollowdeep.lab.v1', logMax: 60,   // lab runs have their own log (same format as the run log), never the playtest one
    hp: [1, 0.75, 0.5],   // 'HP on arrival' choices (logs 0.97.20+: most boss arrivals were at 85-100%)
    gen: { offerChance: 0.85, maxHpChance: 0.1, model: { newP: 0, newS: -0.31, swap: -2.08, up: 1.57, aug: 0.65, combo: 1.7, rar: 0.69 } },   // generated build: an offer after each chamber with offerChance and one per Threshold passed (won runs 0.97.20+: 23.9 picks); a max-HP door with maxHpChance; pick weights = tools/offersim.js fit to Maciej's 0.97.20 offers
    benchQuick: 0.5,   // the quick bench runs every scene for this share of its time
    builds: {   // [boon, rarity 0 C / 1 R / 2 E / 3 combo, augments]: heavy on frost and fire (tinted bodies, novas, burn ticks)
      frost: [['frostbite', 1, ['lingering_frost', 'rime_shards']], ['glacial_step', 2, ['cold_front', 'shatterstep']], ['cinder_burst', 1, ['smoulder']], ['brittle', 1, ['permafrost']], ['kindled_spirit', 0], ['vitality', 1], ['thermal_shock', 3]],
      fire: [['searing_edge', 2, ['lingering_heat', 'wildfire']], ['blazing_wake', 1, ['long_embers', 'broad_trail']], ['cinder_burst', 1, ['firebrand']], ['kindled_spirit', 1, ['stoke', 'fan_flames']], ['live_wire', 0], ['funeral_pyre', 3]],
    },
    tintTest: ['kiln', 'court'],   // 0.97.28 Tint A/B (#83): these scenes once per tint mode (the Kiln and the court cost most in Maciej's 0.97.27 bench)
    bench: [   // fixed scenes: same seed, build and ranks every time, so results compare across builds and settings; t = seconds of room time (a scene also ends when the room is won)
      { id: 'warden', name: 'The Warden', weapon: 'staff', build: 'frost', b: 0, at: 'boss', t: 60, seed: 2601 },
      { id: 'kiln', name: 'The Kiln Colossus', short: 'Kiln', weapon: 'staff', build: 'frost', b: 1, at: 'boss', t: 60, seed: 2602 },
      { id: 'thorn', name: 'The Thornmother', weapon: 'staff', build: 'frost', b: 2, at: 'boss', t: 60, seed: 2603 },
      { id: 'king', name: 'The Eclipsed King', weapon: 'staff', build: 'frost', b: 3, at: 'boss', t: 90, seed: 2604 },
      { id: 'lords3w', name: 'Warden, Lords III', weapon: 'staff', build: 'frost', b: 0, at: 'boss', t: 60, seed: 2611, pact: { lords: 3 } },   // 0.97.32: echoes (new ids; old scenes unchanged)
      { id: 'volley', name: 'Vault, Volley', weapon: 'bow', build: 'fire', b: 2, at: 5, t: 60, seed: 2615, pact: { horde: 3 }, variant: 'volley' },   // 0.97.35: up to 6 planted arrows + recalls in a crowd
      { id: 'lords3k', name: 'King, Lords III', weapon: 'staff', build: 'frost', b: 3, at: 'boss', t: 90, seed: 2614, pact: { lords: 3 } },
      { id: 'court', name: 'Court, Horde III', short: 'Court', weapon: 'staff', build: 'frost', b: 3, at: 5, t: 60, seed: 2605, pact: { horde: 3, anointed: 2 } },
      { id: 'vault', name: 'Vault, Horde III', weapon: 'blade', build: 'fire', b: 2, at: 5, t: 60, seed: 2606, pact: { horde: 3 } },
      { id: 'crowd', name: 'Frost crowd', weapon: 'staff', build: 'frost', b: 1, at: 6, t: 60, seed: 2607, pact: { horde: 3, relentless: 1 } },   // 0.97.27: many slowed bodies at once (frost tint)
    ],
  },

  audio: { master: 0.55 },   // overall loudness; the Settings volume slider scales this 0-100%
};

const COLORS = {
  void: '#07050d', outline: '#07040d',
  floorA: '#1b1631', floorB: '#130f24',
  stone: '#2c2446', stoneHi: '#4b4076', stoneLo: '#120d20',
  cyan: '#5ff3ff', amber: '#ffb347',
  danger: '#ff2d55', enemyShot: '#ff3d6e',
  husk: '#b19a80', bonecaller: '#9a6ad8', brute: '#c46a4a', elite: '#ffb347', swarmer: '#e3d46a', hexer: '#62e39a',
  thrall: '#ff8a4a', stoker: '#ffd27a', flarecaster: '#ffc35a', bulwark: '#c9a98f',
  sporecap: '#b8e07a', lasher: '#5fcf86', stalker: '#7fe0cc',
  thornroot: '#c9a35a', broodpod: '#b0d86a', thornpetal: '#f08aac', thornPart: '#d8f27a',   // 0.97.04: the Thornmother's parts; thornPart = their hit numbers
  ui: '#ebe7ff', uiDim: '#8e88b4', uiPanel: 'rgba(18,13,34,0.92)', hp: '#ff4d5e',
};

// --- Cinderworks additions (kept apart so the crypt blocks above stay readable) ---------
// The Kiln Colossus (Cinderworks boss), rebuilt in 0.97.02: a furnace you overload yourself.
// Its front is armored; hits from behind (the valve side) fill its Pressure, and full Pressure
// overheats it (a blast, then a long open-core window). Phase 1 it stands and turns; phase 2 it
// tears loose and walks while Stokers run in to bleed its valves; phase 3 the shell cracks
// (no armor, no Pressure) and lava creeps in from the walls. HP before the biome multiplier (x1.3);
// damage before x1.2. Each attack lists the phases it is used in.
CONFIG.kiln = {
  hp: 4700, radius: 58, kbResist: 1, embers: 50,   // 0.97.02 (Maciej): ×1.3 = 6110, under the Thornmother (6400); bot fight length ≈ the old Kiln and the Thornmother
  introTime: 2.0, phaseThresholds: [0.66, 0.33], phaseTransition: 1.8, phase3Speed: 1.2,
  idleTime: [0.6, 1.0], turnRate: [0.85, 1.45, 1.6],   // rad/s by phase: you can out-circle it in phase 1; later you dash past it
  armor: 0.6,   // damage taken from the front and sides in phases 1-2
  valves: { arcDeg: 120, mult: 1.25, perDamage: 0.2, maxPerSec: 16, leakDelay: 2.5, leakRate: 6 },   // Pressure 0-100; hits whose direction is within arcDeg of its back
  overheat: { windup: 0.9, radius: 165, damage: 18, knockback: 480, time: 5.0, damageMult: 2.0 },   // full Pressure: valves blow, then the open core
  walk: { speed: 62, accel: 3, keep: 150 },   // phase 2-3: closes in to this distance
  breath: { phases: [1, 2, 3], windup: 0.85, active: 1.7, sweepDeg: 110, halfDeg: 13, range: 360, damage: 20, cooldown: 6.5 },   // a flame cone sweeping across its front; pillars stop it
  exhaust: { phases: [1, 2], camp: 1.4, range: 215, arcDeg: 130, windup: 0.65, damage: 20, knockback: 420, cooldown: 4.5 },   // you stood behind it this long: the chimneys blast backwards
  beams: { phases: [1, 3], windup: 1.0, active: 3.4, count: [2, 0, 3], spin: 0.55, width: 18, damage: 12, cooldown: 8 },
  rain: { phases: [1, 2, 3], windup: 0.7, count: [5, 6, 8], spread: 170, interval: 0.16, radius: 50, damage: 12, flight: 1.0, arc: 220, cooldown: 6.5 },
  flood: { phases: [2], windup: 1.4, active: 3.5, arcDeg: 80, damage: 10, cooldown: 10 },   // one wedge of lava from where it stands
  slam: { phases: [2, 3], windup: 0.8, reach: 92, radius: 82, damage: 24, fissures: 3, spreadDeg: 24, length: 430, width: 30, delay: 0.45, active: 0.35, fissureDamage: 18, recovery: 0.8, cooldown: 4.2 },
  slag: { every: 1.4, r: 32, life: 5, dmg: 7 },   // phase 2: its steps leave slag pools
  stokers: { phases: [2], cooldown: 12, count: 2, drain: 50, feed: 0.7 },   // the first pair comes right as phase 2 starts; they run to its back and bleed this much Pressure
  vent: { phases: [1, 2, 3], trigger: 68, windup: 0.6, radius: 150, damage: 20, knockback: 520, cooldown: 4 },   // anti-hug; 0.97.54 (decision 011): trigger 85 -> 68, chosen below 126 px from the centre, the Blade reaches 146 (a 20 px edge band)
  meltdown: { stepEvery: 6.5, warn: 1.5, stepFrac: 0.075, maxFrac: 0.3, damage: 12 },   // phase 3: lava from the walls in steps, the same share of width and height (Maciej); stops at maxFrac of each half
};
Object.assign(CONFIG.enemies, {
  // Cinder Thrall: fast melee lunger. When it dies it flares (telegraphed) and leaves burning ground.
  thrall: {
    hp: 34, radius: 13, speed: 185, accel: 10, cost: 2.5, embers: 1,
    attackRange: 80, windup: 0.3, lungeDist: 80, lungeTime: 0.14, damage: 9,
    recovery: 0.4, attackCooldown: 0.5, staggerTime: 0.25, kbResist: 0,
    blastDelay: 0.6, blastRadius: 62, blastDamage: 14,          // death flare
    poolRadius: 44, poolLife: 3.0, poolDamage: 7,               // burning ground left behind
  },
  // Stoker (0.97.02, the Kiln's phase 2): a Thrall with a valve key. Ignores you, runs to the Kiln's
  // back and bleeds its Pressure. Same death flare as a Thrall.
  stoker: {
    hp: 40, radius: 13, speed: 112, accel: 8, cost: 0, embers: 1, kbResist: 0.3, staggerTime: 0.3,
    blastDelay: 0.6, blastRadius: 62, blastDamage: 14, poolRadius: 44, poolLife: 3.0, poolDamage: 7,
  },
  // Flarecaster: lobs a fire pot over walls onto where you stood; the landing circle is the telegraph.
  flarecaster: {
    hp: 44, radius: 15, speed: 105, accel: 6, cost: 4, ranged: true, embers: 2,
    keepMin: 260, keepMax: 430, fireInterval: 2.8, fireJitter: 0.4, firstShotDelay: [1.2, 2.4],
    castTime: 0.5, flightTime: 0.95, lobRadius: 58, lobDamage: 15, lobArc: 140,
    staggerTime: 0.4, kbResist: 0.1,
  },
  // Bulwark: tower shield blocks hits from the front (guardDeg each side). Turns slowly; get behind it
  // (dash passes through foes), or break the guard with the Blade special / a full-charge arrow.
  bulwark: {
    hp: 120, radius: 21, speed: 78, accel: 5, cost: 5, embers: 3, kbResist: 0.85,
    turnRate: 2.2, guardDeg: 70, blockKnockback: 0.35,
    attackRange: 64, windup: 0.6, bashDist: 70, bashTime: 0.16, damage: 16, recovery: 0.8, attackCooldown: 1.0,
    breakStun: 1.6, guardDownTime: 3.0,
  },
});


// --- Rootbound Vault foes (biome 3) ----------------------------------------------------------
Object.assign(CONFIG.enemies, {
  // Sporecap: slow mushroom. Near you it swells (the cloud ring shows), then puffs a spore cloud
  // that hurts while you stand in it. Dying, it puffs a smaller cloud after a short delay.
  sporecap: {
    hp: 70, radius: 17, speed: 55, accel: 5, cost: 4, embers: 2, kbResist: 0.4,
    triggerRange: 150, firstDelay: [0.8, 1.6], swell: 0.8, cooldown: 4.5, recovery: 0.6, staggerTime: 0.4,
    cloudRadius: 85, cloudLife: 3.0, cloudDamage: 9,
    deathRadius: 60, deathDelay: 0.45, deathLife: 2.0, deathDamage: 7,
  },
  // Vinelasher: rooted plant. Aims a vine along a telegraphed line (locks before it fires); a hit
  // drags you towards it. Up close it bites.
  lasher: {
    hp: 90, radius: 18, speed: 0, accel: 0, cost: 4, ranged: true, embers: 2, kbResist: 1,
    range: 270, firstDelay: [0.9, 1.8], aimTime: 0.85, aimLockTime: 0.25, cooldown: [2.4, 3.2],   // 0.81: range 330 -> 270
    vineSpeed: 1100, vineWidth: 8, retract: 0.35, damage: 10,
    pullTime: 0.22, pullSpeed: 620, pullStop: 34,   // the drag after a hit (≈135 px, was ≈190); a dash breaks free
    biteRange: 62, biteWindup: 0.45, biteDamage: 12, biteRecovery: 0.6, staggerTime: 0.5,
  },
  // Stalker: camouflaged hunter (a faint shimmer and its shadow give it away). It reveals itself
  // before it pounces and stays visible a moment after. Hitting it reveals it too.
  stalker: {
    hp: 60, radius: 14, speed: 165, accel: 9, cost: 3.5, embers: 2, kbResist: 0.1,
    stalkRange: 180, cooldown: [1.6, 2.6], maxPouncing: 2, revealTime: 0.55, revealLock: 0.2, pounceDist: 220, pounceTime: 0.2,   // maxPouncing: stalkers revealing / pouncing at once
    damage: 16, exposedTime: 1.6, hitReveal: 1.2, camoAlpha: 0.3, staggerTime: 0.35,
  },
});

// The Thornmother (Rootbound Vault boss), rebuilt in 0.97.04: her verb is targets and priorities.
// Phase 1 Rooted: three Anchor Roots hold her down (bark ×0.35 on the body); cut all three and she is
// Uprooted (a ×2 window), then they grow back in another layout. Phase 2 Mother: she walks on her roots,
// lashes, and lobs Brood Pods that hatch into Sporecaps unless broken (her own root lines break them too).
// Phase 3 Heart Bloom: she plants and charges a pollen burst; break the 4 petals to stagger her, or dash
// through the wave. HP before the biome multiplier (×1.6); damage before ×1.35.
CONFIG.thorn = {
  hp: 4000, radius: 50, kbResist: 1, embers: 60,   // 0.97.04: kept (6400 after ×1.6); the target is the old fight length (Maciej 51-62 s), difficulty from mechanics
  introTime: 2.0, phaseThresholds: [0.66, 0.33], phaseTransition: 1.8, phase3Speed: 1.25,
  idleTime: [0.8, 1.3], turnRate: 1.2,
  bark: 0.35,   // phase 1: the body while rooted
  anchors: { sprout: 1.0, uproot: 0.5, uprootedTime: 6.0, uprootedMult: 2.0, reroot: 1.0,   // the roots themselves: CONFIG.enemies.thornroot
    layouts: [[[470, 130], [955, 440], [325, 440]], [[330, 170], [950, 170], [640, 605]], [[380, 560], [900, 560], [810, 115]]] },   // 0.97.05 (Maciej): no root straight above her (her head hid it in side view)
  roots: { phases: [1, 2, 3], windup: 0.95, active: 0.45, count: [3, 3, 4], spread: 0.42, length: 760, width: 26, damage: 16, cooldown: 5.5, secondWave: [false, false, true] },
  ring: { phases: [1, 2, 3], trigger: 68, windup: 0.7, radius: 150, damage: 18, knockback: 460, cooldown: 4 },   // 0.97.54 (decision 011): trigger 110 -> 68, chosen below 118 px from the centre, the Blade reaches 138 (a 20 px edge band)
  seeds: { phases: [1], windup: 0.6, count: [4, 0, 0], spread: 190, interval: 0.15, flight: 1.0, radius: 46, damage: 12, arc: 200, cloud: { r: 52, life: 2.2, dmg: 6 }, cooldown: 7 },
  walk: { speed: 60, accel: 3, keep: 170 },   // phases 2-3 (not while charging the bloom)
  lash: { phases: [2, 3], trigger: 240, windup: 0.65, lockTime: 0.2, active: 0.12, arcDeg: 130, reach: 210, damage: 18, knockback: 380, recovery: 0.5, cooldown: 3.5 },
  pods: { phases: [2], first: 1.5, every: 8, count: 2, flight: 0.9, lobRadius: 40, lobDamage: 10, arc: 190, minDist: 140, maxDist: 330, cap: 4, windup: 0.5 },   // cap: pods + Sporecaps at once
  bloom: { phases: [3], first: 0.5, gap: 5.0, charge: 8.0, petals: 4, petalDist: 110, bodyMult: 0.5,
    baredTime: 5.0, baredMult: 1.5, burst: 0.5, waveSpeed: 560, waveThick: 20, waveDamage: 26 },   // waveThick: the hit band (dash i-frames 0.18 s cover it)
};
// Her parts (0.97.04): targets with HP, not foes (no Embers, no heal or on-kill effects, never pushed).
Object.assign(CONFIG.enemies, {
  thornroot: { hp: 160, radius: 22, speed: 0, kbResist: 1, embers: 0,   // Anchor Root (phase 1); the one you cut answers with a fan of root lines at you
    reply: { delay: 0.35, windup: 0.8, active: 0.45, count: 3, spread: 0.32, length: 760, damage: 14, cooldown: 3.0 } },
  broodpod: { hp: 50, radius: 16, speed: 0, kbResist: 1, embers: 0, grow: 5.0 },   // Brood Pod (phase 2): hatches a Sporecap after grow s
  thornpetal: { hp: 90, radius: 20, speed: 0, kbResist: 1, embers: 0 },   // Heart Petal (phase 3): break all 4 to stop the pollen burst
});

// --- The Gloaming Court (biome 4, 0.97) ------------------------------------------------------------
// A dying sun-king's court: duellists who guard and punish, a lancer who crosses the room in one
// thrust, an adept who throws a returning crescent. Numbers before the biome multipliers (HP ×1.8, damage ×1.45).
Object.assign(CONFIG.enemies, {
  // Oathknight: sword and buckler. Two-cut combo; raises a parry stance (gold glint) when you press it:
  // a front hit into the stance is parried and answered with a riposte thrust. Heavy hits break the stance.
  oathknight: {
    hp: 150, radius: 17, speed: 105, accel: 7, cost: 6, embers: 3, kbResist: 0.6,
    engageRange: 150, attackRange: 62, firstDelay: [0.6, 1.2], attackCooldown: [0.9, 1.4],
    cuts: [{ windup: 0.5, active: 0.1, step: 34 }, { windup: 0.32, active: 0.1, step: 40 }], arcDeg: 120, reach: 78, damage: 14, recovery: 0.7,
    guardChance: 0.55, guardCooldown: 3.2, guardRaise: 0.18, guardTime: 1.0, guardDeg: 75, guardTurn: 5,   // stance: raise (hits still land), then 1 s of parrying
    riposteWindup: 0.34, riposteDist: 120, riposteTime: 0.14, riposteDamage: 20, riposteRange: 230, riposteRecovery: 0.6,
    breakStun: 1.3, staggerTime: 0.35, maxAttacking: 2,   // knights / lancers attacking at once (shared)
  },
  // Dusk Lancer: keeps its distance, then aims a long thrust along a telegraphed lane and crosses it
  // in a blink. Exposed afterwards. Too close, it sweeps the spear round.
  lancer: {
    hp: 110, radius: 16, speed: 125, accel: 7, cost: 5, embers: 3, kbResist: 0.4,
    keepMin: 190, keepMax: 300, firstDelay: [1.0, 1.8], cooldown: [2.2, 3.0],
    aimTime: 0.85, aimLockTime: 0.22, thrustDist: 340, thrustTime: 0.24, width: 15, damage: 18, exposedTime: 1.0,
    sweepTrigger: 85, sweepWindup: 0.45, sweepRadius: 92, sweepDamage: 12, sweepKnockback: 420, sweepRecovery: 0.6,
    staggerTime: 0.4,
  },
  // Crescent Adept: hangs back and throws a big silver crescent that flies out along a shown path and
  // comes back to the thrower. It hurts on the way out and on the way back.
  adept: {
    hp: 75, radius: 15, speed: 95, accel: 6, cost: 5, ranged: true, embers: 3, kbResist: 0.2,
    keepMin: 280, keepMax: 420, firstDelay: [1.2, 2.0], cooldown: [2.6, 3.4],
    castTime: 0.9, castLockTime: 0.25, range: 400, outSpeed: 420, backSpeed: 360, hitRadius: 15, visualRadius: 22, damage: 13, maxLife: 4.5,
    staggerTime: 0.45,
  },
  // Sunsworn Champion: the court's duellist and chamber 3's whole fight. A bigger Oathknight with a
  // three-cut chain (the last one an overhead that splits the floor), a lunge and, below half HP, a sun flare.
  champion: {
    hp: 1100, radius: 23, speed: 115, accel: 6, cost: 30, embers: 25, kbResist: 0.9,
    engageRange: 170, attackRange: 80, firstDelay: [0.8, 1.2], attackCooldown: [0.6, 1.0],
    cuts: [{ windup: 0.48, active: 0.1, step: 40 }, { windup: 0.3, active: 0.1, step: 44 }, { windup: 0.6, active: 0.12, step: 30 }], arcDeg: 130, reach: 96, damage: 18, recovery: 0.85,
    overhead: { radius: 74, damage: 24, waveLen: 300, waveWidth: 22, waveDelay: 0.12 },   // the third cut: a circle in front + a line of light along the floor
    guardChance: 0.6, guardCooldown: 3.0, guardRaise: 0.18, guardTime: 1.3, guardDeg: 80, guardTurn: 6,
    riposteWindup: 0.3, riposteDist: 150, riposteTime: 0.14, riposteDamage: 24, riposteRange: 260, riposteRecovery: 0.7,
    lunge: { trigger: 300, windup: 0.6, lockTime: 0.18, dist: 360, time: 0.26, width: 20, damage: 20, recovery: 0.8, cooldown: 4.5 },
    flare: { below: 0.5, windup: 0.85, radius: 150, damage: 22, knockback: 460, recovery: 0.9, cooldown: 9 },
    breakStun: 1.5, staggerTime: 0.3, maxAttacking: 2,
  },
});
COLORS.oathknight = '#e8c46a'; COLORS.lancer = '#d98a5a'; COLORS.adept = '#b9c8ff'; COLORS.champion = '#ffd27a';
// The court itself: sunshafts and the duel.
CONFIG.court = {
  // light falling through the broken roof: pools drift across the floor, kindle (telegraphed), then flare
  shafts: { perChamber: [1, 1, 1, 2, 2, 2], radius: 82, speed: 34, firstDelay: [2.5, 4.0], idle: [3.5, 5.5],
    kindle: 1.15, damage: 16, foeDamage: 60, margin: 110 },
  duel: { shafts: 1, banner: 'A champion bars the way' },
};
// The Cinderworks' own rooms (0.97.94, HD-098): steam nozzles in the walls (13c). They blow one at a time: a warning along the lane,
// then a jet that hurts whoever stands in it, foes too. lane = length (px) by direction: the side walls' jets are longer, at 300 they
// met a foe 2-4 times less often than the back wall's (prototype, bot runs).
// EXPERIMENT (branch proto/rooms-goals): every part has its own switch, so a bot batch can compare the same seeds with and without it
// (tools/botbatch.js --cfgs), and with all of them off the game replays the archive to the bit.
// HD-101 room goals (13g). totem: start / share = parts of the chamber's budget; once it is spent only the smallest groups come.
// hunt: hp = x the Elite Brute's, calm = x its pauses between blows (it stands there from the first wave on); in the circle: dmg, speed, rec = length of recoveries and cooldowns, guard = share of the damage taken.
CONFIG.roomGoals = { on: true,
  totem: { chambers: [2, 4, 5], hp: 320, ring: 230, every: 7, first: 3.5, start: 0.5, share: 0.13, minGroup: 3, maxAlive: 7, startNear: [90, 260], near: [200, 300] },
  hunt: { hp: 1.1, calm: 2.2, ring: 185, dmg: 1.35, speed: 1.25, rec: 0.5, guard: 0.5, shares: { 2: [0.55, 0.45], 3: [0.4, 0.3, 0.3] }, near: [70, 180] },
};
// HD-100 own rooms of the Crypt and the Vault (06, 13h)
CONFIG.crypt = { own: true, flow: { width: 116, length: 450, firstDelay: [2.5, 4.0], idle: [3.0, 4.5], warn: 1.1, flow: 1.8, fade: 0.4, push: 210, playerMult: 0.8 } };
CONFIG.roots = { own: true, thorns: { depth: 30, damage: 10, foeDamage: 26, again: 0.8, thrown: 130, src: 'Brambles' } };
// Risk doors (13i): anointed = affixed foes per wave, restless = length of recoveries; maxhp / heal / embers = x the plain door's reward
CONFIG.risk = { on: true, kinds: ['swarm', 'anointed', 'restless'], chance: 0.6, fromChamber: 3, rewards: ['boon', 'maxhp', 'heal', 'embers'], swarm: 1.5, anointed: 3, restless: 0.4, maxhp: 1.6, heal: 2, embers: 2.5 };
CONFIG.cinder = {
  vents: { lane: { e: 460, w: 460, s: 300 }, width: 54, off: 22, firstDelay: [2.5, 4.0], idle: [2.6, 3.8],
    warn: 1.1, blow: 0.6, fade: 0.4, damage: 14, foeDamage: 45, src: 'Steam nozzle' },
};

// The Eclipsed King (biome 4 boss, the final duel, 0.97.01). A swordsman, not a fortress: he walks you down,
// chains cuts with changing rhythm, reads your attacks with a parry stance (same tells as the Oathknight),
// and closes distance with a lunge. Phase 2 (66%): the sun answers him (waves of light, pillars from the roof).
// Phase 3 (33%): the eclipse - the hall darkens, returning moon crescents, and the Rend: he vanishes and cuts
// an X through where you stand, three times, then stands spent. HP before the biome multiplier (×1.8); damage before ×1.45.
CONFIG.king = {
  hp: 6000, radius: 28, speed: 150, accel: 6, kbResist: 1, embers: 80,
  introTime: 2.4, phaseThresholds: [0.66, 0.33], phaseTransition: 2.0, phase3Speed: 1.2,
  idleTime: [0.45, 0.8], keep: 110, engage: 200,
  combo: { cuts: [3, 4, 5], windups: [0.5, 0.3, 0.62, 0.28, 0.55], active: 0.1, step: 46, arcDeg: 140, reach: 112, damage: 20, recovery: 0.9, cooldown: 2.2,
    finisher: { fromPhase: 2, radius: 86, waveLen: 420, waveWidth: 26, damage: 26 } },   // phase 2+: the last cut is an overhead with a line of light
  guard: { chance: [0.45, 0.55, 0.65], cooldown: 3.5, raise: 0.2, time: [1.1, 1.2, 1.4], deg: 80, turn: 6,
    riposteWindup: 0.3, riposteDist: 170, riposteTime: 0.14, riposteDamage: 26, riposteRange: 280, riposteRecovery: 0.75, breakStun: 1.8, breakVuln: 1.5 },
  lunge: { trigger: 280, windup: 0.7, lockTime: 0.2, dist: 440, time: 0.28, width: 26, damage: 24, spin: [false, true, true], spinWindup: 0.3, spinRadius: 120, spinDamage: 20, recovery: 0.9, cooldown: 4.5 },
  backstep: { trigger: 85, dist: 170, time: 0.22, cooldown: 3.5 },
  sunwave: { fromPhase: 2, windup: 0.75, count: [0, 3, 5], spread: 0.3, speed: 380, hitR: 18, visR: 30, damage: 18, life: 2.6, recovery: 0.6, cooldown: 6 },
  pillars: { fromPhase: 2, windup: 0.9, count: [0, 6, 8], radius: 70, delay: 1.1, waves: [0, 1, 2], waveGap: 0.55, spread: 210, damage: 20, recovery: 0.7, cooldown: 10 },
  crescents: { fromPhase: 3, windup: 0.8, count: 2, spread: 0.5, damage: 16, recovery: 0.5, cooldown: 7 },
  rend: { fromPhase: 3, count: 3, vanish: 0.35, windup: 0.8, len: 360, width: 44, damage: 30, offset: 150, recovery: 1.8, vulnAfter: 1.3, cooldown: 14, firstAt: 2 },
};
