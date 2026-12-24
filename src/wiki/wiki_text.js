// =====================================================================================
// WIKI TEXT — hand-written descriptions for the codex (English since 2026-10-16; the codex is a dev tool for
// Maciej, not part of the game). Numbers are NEVER typed here: {key} or {a.b} pulls the live
// value from the creature's CONFIG block, so balance changes show up without editing this file.
// Arrays print as "F1 / F2 / F3" values. The regression suite checks that every ENEMY_DEFS
// entry has a text here and that every {key} resolves.
// =====================================================================================
const WIKI_FOES = {
  husk: {
    role: 'Basic melee fighter',
    behavior: 'Runs straight at the player ({speed} px/s). Within {attackRange} px it crouches and lunges forward.',
    attacks: [
      { name: 'Lunge', text: 'Windup {windup} s, then a leap of {lungeDist} px in {lungeTime} s. {damage} damage. Recovery {recovery} s.' },
    ],
    counter: 'Dodge sideways during the windup. A heavy hit staggers it for {staggerTime} s.',
  },
  bonecaller: {
    role: 'Shooter',
    behavior: 'Keeps a distance of {keepMin}–{keepMax} px. First shot after {firstShotDelay} s, then every {fireInterval} s (±{fireJitter} s).',
    attacks: [
      { name: 'Bone bolt', text: 'Aims for {aimTime} s; for the last {aimLockTime} s the direction is locked. The bolt flies at {projSpeed} px/s, {projDamage} damage.' },
    ],
    counter: 'Step sideways once the aim locks. A heavy hit staggers it for {staggerTime} s.',
  },
  brute: {
    role: 'Heavy melee',
    behavior: 'Slow ({speed} px/s), knockback barely moves it (resistance {kbResist}).',
    attacks: [
      { name: 'Slam', text: 'When the player is {attackRange} px from its edge: windup {windup} s, slam in a circle r={slamRadius} px, {damage} damage. Recovery {recovery} s.' },
    ],
    counter: 'Leave the circle during the windup and punish it during recovery.',
  },
  elite: {
    role: 'Elite Brute (elite rooms)',
    behavior: 'Like the Brute, but tougher. Appears in the biome’s elite rooms.',
    attacks: [
      { name: 'Slam', text: 'Windup {windup} s, circle r={slamRadius} px, {damage} damage.' },
      { name: 'Shockwave', text: 'After the slam a ring spreads out: {ringSpeed} px/s up to {ringMaxRadius} px, {ringThickness} px thick, {ringDamage} damage.' },
    ],
    counter: 'Dash through the ring (untouchable) instead of running from it.',
  },
  swarmer: {
    role: 'Pack',
    behavior: 'Comes in packs of {packMin}–{packMax}. At most {maxAlive} alive at once, at most {maxPouncing} pouncing at the same time.',
    attacks: [
      { name: 'Pounce', text: 'Within {pounceRange} px it crouches for {crouch} s, then pounces {pounceDist} px in {pounceTime} s. {damage} damage. Cooldown {attackCooldown} s.' },
    ],
    counter: 'Area attacks (Blade combo, special, Cinder Burst).',
  },
  hexer: {
    role: 'Support: summoner and curses',
    behavior: 'Circles at {keepMin}–{keepMax} px. First summon after {firstSummon} s, first curse after {firstHazard} s.',
    attacks: [
      { name: 'Summon', text: 'Channels for {summonChannel} s, then {summonCount} Swarmers. Every {summonInterval} s.' },
      { name: 'Curse', text: 'Casts for {hazardCast} s. A circle r={hazardRadius} px appears under the player and explodes after {hazardDelay} s: {hazardDamage} damage. Every {hazardInterval} s (±{hazardJitter} s).' },
    ],
    counter: 'A heavy hit interrupts the channel and the cast (stagger {staggerTime} s). Kill it before the pack.',
  },
  thrall: {
    role: 'Fast melee, dangerous after death',
    behavior: 'Fast ({speed} px/s). At {attackRange} px it makes a short lunge.',
    attacks: [
      { name: 'Lunge', text: 'Windup {windup} s, lunge of {lungeDist} px in {lungeTime} s. {damage} damage.' },
      { name: 'Death burst', text: 'On death: after {blastDelay} s an explosion r={blastRadius} px, {blastDamage} damage. Leaves burning ground r={poolRadius} px for {poolLife} s ({poolDamage} damage).' },
    ],
    counter: 'After the kill, step away from the body. Knockback pushes it away together with the coming explosion.',
  },
  flarecaster: {
    role: 'Artillery (lobs over walls)',
    behavior: 'Keeps {keepMin}–{keepMax} px. First lob after {firstShotDelay} s, then every {fireInterval} s (±{fireJitter} s).',
    attacks: [
      { name: 'Fire pot', text: 'Throw {castTime} s, flight {flightTime} s in an arc over walls to where the player stood. The landing circle (r={lobRadius} px) is the telegraph. {lobDamage} damage.' },
    ],
    counter: 'Do not stand still. Cover does not help: the pot flies over it.',
  },
  bulwark: {
    role: 'Shield bearer',
    behavior: 'Its shield blocks hits from the front (±{guardDeg}°). Turns slowly ({turnRate} rad/s). Knockback resistance {kbResist}.',
    attacks: [
      { name: 'Shield bash', text: 'Within {attackRange} px: windup {windup} s, bash of {bashDist} px in {bashTime} s. {damage} damage. Recovery {recovery} s.' },
    ],
    counter: 'Get behind it (a dash passes through foes) or break its guard with the Blade special, a full-charge arrow or a full Staff rune (the rune is not blocked from any side): stun {breakStun} s, guard down for {guardDownTime} s.',
  },
  sporecap: {
    role: 'Area control (clouds)',
    behavior: 'Very slow ({speed} px/s). When the player is closer than {triggerRange} px, it starts to swell.',
    attacks: [
      { name: 'Spore cloud', text: 'Swells for {swell} s (a ring shows it), then releases a cloud r={cloudRadius} px for {cloudLife} s; it hurts ({cloudDamage} damage) while you stand in it. Cooldown {cooldown} s.' },
      { name: 'Dying exhaust', text: 'On death, after {deathDelay} s: a smaller cloud r={deathRadius} px for {deathLife} s ({deathDamage} damage).' },
    ],
    counter: 'Kill it from range, or jump away right after the finishing blow.',
  },
  lasher: {
    role: 'Rooted turret',
    behavior: 'Does not walk. Attacks with a vine at {range} px and bites up close.',
    attacks: [
      { name: 'Vine', text: 'Aims for {aimTime} s along a line (last {aimLockTime} s locked). The vine flies at {vineSpeed} px/s, {damage} damage, and pulls the player in ({pullSpeed} px/s for {pullTime} s). Cooldown {cooldown} s.' },
      { name: 'Bite', text: 'When the player is within {biteRange} px: windup {biteWindup} s, {biteDamage} damage. Recovery {biteRecovery} s.' },
    ],
    counter: 'A dash breaks the pull. Leave the line before the aim locks.',
  },
  stalker: {
    role: 'Ambush (camouflage)',
    behavior: 'Camouflaged (opacity {camoAlpha}): a shimmer and its shadow give it away. Circles at about {stalkRange} px. At most {maxPouncing} reveal themselves or pounce at once.',
    attacks: [
      { name: 'Ambush pounce', text: 'Reveals itself for {revealTime} s (direction locked for the last {revealLock} s), then pounces {pounceDist} px in {pounceTime} s. {damage} damage. Then visible for {exposedTime} s.' },
    ],
    counter: 'A hit reveals it for {hitReveal} s; burn and slow do too. A heavy hit while it reveals itself staggers it ({staggerTime} s).',
  },

  // --- The Gloaming Court (biome 4, 0.97) ------------------------------------------------------
  oathknight: {
    role: 'Duelist with a guard',
    behavior: 'Closes to {engageRange} px and circles; within {attackRange} px it slashes. At most {maxAttacking} knights / lancers attack at once. When you press it (a blow, a shot towards it), it raises its guard with a {guardChance%} chance (at most every {guardCooldown} s).',
    attacks: [
      { name: 'Two cuts', text: 'Windup {cuts.0.windup} s, then a faster second one ({cuts.1.windup} s); arc {arcDeg}°, reach {reach} px, {damage} damage per cut. Recovery {recovery} s.' },
      { name: 'Guard and riposte', text: 'Raise {guardRaise} s (blows still land), then {guardTime} s of parrying from the front (±{guardDeg}°). A parried blow from close range ({riposteRange} px): windup {riposteWindup} s and a thrust of {riposteDist} px, {riposteDamage} damage.' },
    ],
    counter: 'Do not strike into the gold arc. Sides and back, burn, chain lightning, dash, rune and sunshaft get through. The Blade special and a full-charge Bow shot break the guard ({breakStun} s stun).',
  },
  lancer: {
    role: 'Charges across the room',
    behavior: 'Keeps {keepMin}–{keepMax} px. Shares the attacker limit with the knights.',
    attacks: [
      { name: 'Thrust', text: 'Aims for {aimTime} s (last {aimLockTime} s locked), a lane on the floor, then runs {thrustDist} px in {thrustTime} s. {damage} damage. Then exposed for {exposedTime} s.' },
      { name: 'Shaft sweep', text: 'When you are closer than {sweepTrigger} px: windup {sweepWindup} s, circle r={sweepRadius} px, {sweepDamage} damage and knockback.' },
    ],
    counter: 'Step aside after the aim locks and punish while it is exposed. A heavy hit while it aims staggers it ({staggerTime} s).',
  },
  adept: {
    role: 'Shooter (returning crescent)',
    behavior: 'Keeps {keepMin}–{keepMax} px. Throws only once the previous crescent has returned.',
    attacks: [
      { name: 'Moon crescent', text: 'Aims for {castTime} s (last {castLockTime} s locked), the path shows on the floor. Flies {range} px ({outSpeed} px/s, slows at the turn), returns to the thrower ({backSpeed} px/s). {damage} damage both ways.' },
    ],
    counter: 'Leave the line and remember the return: the crescent comes back to the hand, so stand to the side of the adept–turn point line. Staggered while aiming, it loses the throw.',
  },
  champion: {
    role: 'Mini-boss (duel in Court room 3)',
    behavior: 'A bigger knight with the same guard ({guardChance%} chance, {guardTime} s, ±{guardDeg}°) and riposte ({riposteDamage} damage). Fights alone.',
    attacks: [
      { name: 'Three cuts', text: 'Windups {cuts.0.windup} / {cuts.1.windup} / {cuts.2.windup} s. The first two: arc {arcDeg}°, {reach} px, {damage} damage. The third is overhead: a circle r={overhead.radius} px in front of it and a line of light {overhead.waveLen} px, {overhead.damage} damage.' },
      { name: 'Lunge', text: 'When you are farther than {lunge.trigger} px: windup {lunge.windup} s, lane {lunge.dist} px, {lunge.damage} damage. Recovery {lunge.recovery} s.' },
      { name: 'Sun flare', text: 'Below {flare.below%} HP, when you stand close: circle r={flare.radius} px after {flare.windup} s, {flare.damage} damage and knockback.' },
    ],
    counter: 'Read the guard and punish after the third cut and after the lunge. The sunshaft hurts it too.',
  },

  // --- bosses: attack lists carry the phases they appear in --------------------------------
  king: {
    role: 'Final boss (Gloaming Court): a duel',
    behavior: 'Swordsman: closes to sword length ({keep} px) and circles. Phase 2 from {phaseThresholds.0%} HP (light), phase 3 from {phaseThresholds.1%} (eclipse: the room darkens, everything ×{phase3Speed} faster). Guard as the Oathknight’s: {guard.chance%} chance (F1 / F2 / F3) when you press him.',
    attacks: [
      { id: 'combo', phases: [1, 2, 3], name: 'Cut combo', text: 'Cuts per combo: {combo.cuts}; each has a different windup ({combo.windups} s), arc {combo.arcDeg}°, {combo.reach} px, {combo.damage} damage. From F2 the last cut is overhead: circle r={combo.finisher.radius} px and a line of light {combo.finisher.waveLen} px, {combo.finisher.damage} damage. Dots above the arc show how many cuts are left.' },
      { id: 'guard', phases: [1, 2, 3], name: 'Guard and riposte', text: 'Raise {guard.raise} s, then {guard.time} s of parrying from the front (±{guard.deg}°). A parried blow from close range ({guard.riposteRange} px): windup {guard.riposteWindup} s, thrust {guard.riposteDist} px, {guard.riposteDamage} damage. Broken guard: {guard.breakStun} s stun and ×{guard.breakVuln} damage.' },
      { id: 'lunge', phases: [1, 2, 3], name: 'Lunge', text: 'When you are farther than {lunge.trigger} px: windup {lunge.windup} s (last {lunge.lockTime} s locked), lane {lunge.dist} px, {lunge.damage} damage. From F2 a spin at the end: circle r={lunge.spinRadius} px after {lunge.spinWindup} s, {lunge.spinDamage} damage.' },
      { id: 'backstep', phases: [1, 2, 3], name: 'Backstep', text: 'When you stick to him ({backstep.trigger} px): steps back {backstep.dist} px, usually followed by a lunge.' },
      { id: 'sunwave', phases: [2, 3], name: 'Waves of light', text: 'Windup {sunwave.windup} s with visible lanes, then waves along the floor: {sunwave.count} (F1 / F2 / F3), {sunwave.speed} px/s, {sunwave.damage} damage.' },
      { id: 'pillars', phases: [2, 3], name: 'Pillars of light', text: 'Sword up ({pillars.windup} s), light falls from the roof: {pillars.count} pillars r={pillars.radius} px (one under you, the rest around), after {pillars.delay} s, {pillars.damage} damage. In F3 a second wave between the first (every {pillars.waveGap} s).' },
      { id: 'crescents', phases: [3], name: 'Moon crescents', text: 'Windup {crescents.windup} s, {crescents.count} crescents in a fork; they fly like the Crescent Adept’s and return to him. {crescents.damage} damage both ways.' },
      { id: 'rend', phases: [3], name: 'Rend (eclipse)', text: 'Vanishes ({rend.vanish} s, untouchable) and reappears at the end of an X cross through the spot you stand on: windup {rend.windup} s, arms {rend.len} px, width {rend.width} px, {rend.damage} damage. Three times ({rend.count}), then spent for {rend.recovery} s (×{rend.vulnAfter} damage).' },
    ],
    counter: 'Read the combo rhythm (dots) and punish after the finisher, after the lunge and after the rend. Do not strike into the gold arc of the guard; from the side and back, dash, rune and burn get through. During the rend, escape between the arms of the cross, not along them.',
  },
  warden: {
    role: 'Crypt boss',
    behavior: 'Follows the player ({speed} px/s), heavy attacks with clear counter windows. Phase thresholds at {phaseThresholds%} HP; in phase 3 everything ×{phase3Speed} faster.',
    attacks: [
      { id: 'sweep', name: 'Mace sweep', phases: [1, 2, 3], text: 'Reach {sweep.range} px, arc {sweep.arcDeg}°, windup {sweep.windup} s, {sweep.damage} damage. From phase 2: {sweepChain%} chance of a return sweep.' },
      { id: 'stomp', name: 'Stomp', phases: [1, 2, 3], text: 'When the player hugs it: windup {stomp.windup} s, {stomp.damage} damage. Punishes standing next to it.' },
      { id: 'charge', name: 'Charge', phases: [1, 3], text: 'Windup {charge.windup} s (direction locked for the last {charge.lockTime} s), {charge.speed} px/s, {charge.damage} damage. Hitting a wall or pillar stuns it for {charge.stun} s.' },
      { id: 'burst', name: 'Bolt ring', phases: [1, 3], text: 'Windup {burst.windup} s, {burst.count} bolts all around ({burst.speed} px/s, {burst.damage} damage). In phase 3: {burst.phase3Rings} rings.' },
      { id: 'slams', name: 'Slam march', phases: [2, 3], text: '{slams.count} slams in a line every {slams.spacing} px, each r={slams.radius} px, {slams.damage} damage.' },
      { id: 'summon', name: 'Summon', phases: [2, 3], text: 'Channels for {summon.channel} s, {summon.packs} packs of {summon.perPack} Swarmers (at most {summon.maxSwarmers}).' },
      { id: 'leap', name: 'Leap', phases: [2, 3], text: 'Crouch {leap.crouch} s, flight {leap.air} s (tracks the player for {leap.trackTime} s), landing r={leap.radius} px, {leap.damage} damage.' },
    ],
    counter: 'Lure the charge into a pillar: the stun is the best damage window.',
  },
  kiln: {
    role: 'Cinderworks boss (a machine to overheat)',
    behavior: 'From 0.97.02: front and sides armored (damage ×{armor}); the valves on its back (arc {valves.arcDeg}° at the rear) take ×{valves.mult} and build Pressure (bar under HP; {valves.perDamage} per damage point, at most {valves.maxPerSec}/s; with no hits, after {valves.leakDelay} s it drops by {valves.leakRate}/s). Full Pressure = Overheat. F1 stands and turns to follow the player ({turnRate} rad/s in phases 1/2/3), F2 walks ({walk.speed} px/s) and calls Stokers, F3 (Meltdown): the armor cracks, no Pressure, lava comes in from the walls. Phase thresholds at {phaseThresholds%} HP; phase 3 ×{phase3Speed} faster.',
    attacks: [
      { id: 'overheat', name: 'Overheat', phases: [1, 2], text: 'Full Pressure interrupts any attack: the valves blow after {overheat.windup} s (circle r={overheat.radius} px, {overheat.damage} damage and knockback), then {overheat.time} s motionless with the core open (damage ×{overheat.damageMult} from every side).' },
      { id: 'breath', name: 'Furnace breath', phases: [1, 2, 3], text: 'Windup {breath.windup} s (a wedge shows the full range and direction), then a cone of fire (±{breath.halfDeg}°, reach {breath.range} px) sweeps {breath.sweepDeg}° over {breath.active} s, passing through the player’s spot. Pillars stop it. One hit: {breath.damage} damage. It does not turn meanwhile: a window to get behind it.' },
      { id: 'exhaust', name: 'Exhaust', phases: [1, 2], text: 'When the player stands behind it (up to {exhaust.range} px) for {exhaust.camp} s in total: windup {exhaust.windup} s, cone {exhaust.arcDeg}° to the rear, {exhaust.damage} damage and knockback. Cooldown {exhaust.cooldown} s.' },
      { id: 'beams', name: 'Fire beams', phases: [1, 3], text: '{beams.count} beams (F1/F2/F3) rotate ({beams.spin} rad/s) for {beams.active} s; pillars stop them. {beams.damage} damage.' },
      { id: 'rain', name: 'Ember rain', phases: [1, 2, 3], text: '{rain.count} pots around the player (spread {rain.spread} px), each r={rain.radius} px, {rain.damage} damage.' },
      { id: 'slam', name: 'Anvil', phases: [2, 3], text: 'Windup {slam.windup} s, a slam in front of it (r={slam.radius} px, {slam.damage} damage), then {slam.fissures} fire fissures forward (length {slam.length} px, width {slam.width} px) erupt after {slam.delay} s: {slam.fissureDamage} damage.' },
      { id: 'flood', name: 'Lava flood', phases: [2], text: 'A wedge of the room (arc {flood.arcDeg}°) towards the player turns to lava for {flood.active} s, windup {flood.windup} s, {flood.damage} damage. No beams while the lava lies.' },
      { id: 'vent', name: 'Vent blast', phases: [1, 2, 3], text: 'When the player is closer than {vent.trigger} px: windup {vent.windup} s, circle r={vent.radius} px, {vent.damage} damage and knockback.' },
      { id: 'stokers', name: 'Stokers', phases: [2], text: 'The first pair right at the start of phase 2, then every {stokers.cooldown} s: {stokers.count} Stokers come out by the side walls and run to its valves. Each one that arrives drains {stokers.drain} Pressure after {stokers.feed} s. A dashed line on the floor runs from the Stoker to the valves. Steps in F2 leave slag (r={slag.r} px, {slag.life} s, {slag.dmg} damage).' },
      { id: 'meltdown', name: 'Meltdown', phases: [3], text: 'Every {meltdown.stepEvery} s lava comes in from the walls by {meltdown.stepFrac%} of half the room’s width and height, so the free area keeps its proportions (a red dashed line {meltdown.warn} s before). It stops at {meltdown.maxFrac%}. {meltdown.damage} damage for standing in lava (a dash crosses it safely).' },
    ],
    counter: 'Circle it and hit the valves on its back (blue arc on the floor, wheel and gauge on the shoulder). Do not camp behind it: exhaust. Before the breath, hide behind a pillar or at its back. In F2, the Stokers first. In F3, stay in the middle.',
  },
  stoker: {
    role: 'Kiln servant (phase 2)',
    behavior: 'Appears only in the Kiln’s phase 2, by the side walls. Ignores the player: runs ({speed} px/s) to the valves on the Kiln’s back and drains its Pressure (how much and how fast: the Kiln entry, "Stokers"). A hit stops it for {staggerTime} s.',
    attacks: [
      { name: 'Death burst', text: 'On death: after {blastDelay} s an explosion r={blastRadius} px, {blastDamage} damage. Leaves burning ground r={poolRadius} px for {poolLife} s ({poolDamage} damage).' },
    ],
    counter: 'Priority target: kill it before it arrives (dashed line on the floor). Do not stand by the body.',
  },
  thorn: {
    role: 'Rootbound Vault boss (targets and priorities)',
    behavior: 'From 0.97.04: a fight over targets. F1 Rooted: three anchor Roots hold her in place, the bark-covered body takes ×{bark}. Cut all three = Uprooted. F2 The Mother: walks on her roots ({walk.speed} px/s, keeps {walk.keep} px), whips with the lash and throws Pods that hatch Sporecaps. F3 Heart Bloom: stops, charges a pollen burst and spreads 4 Petals; break them or dash through the wave. Phase thresholds at {phaseThresholds%} HP; phase 3 ×{phase3Speed} faster. On the HUD under the HP bar: anchors (F1), pollen and petals (F3).',
    attacks: [
      { id: 'uproot', name: 'Uprooted', phases: [1], text: 'The last cut root topples her: {anchors.uproot} s fall, then {anchors.uprootedTime} s motionless with damage ×{anchors.uprootedMult}. Then the roots grow back in a different layout (they sprout for {anchors.sprout} s and are untouchable meanwhile), and she returns to the bark after {anchors.reroot} s.' },
      { id: 'roots', name: 'Roots', phases: [1, 2, 3], text: '{roots.count} lines in a fan (F1/F2/F3; length {roots.length} px, width {roots.width} px), windup {roots.windup} s, {roots.damage} damage. Second wave: {roots.secondWave}. They crush Pods lying on the line.' },
      { id: 'ring', name: 'Thorn ring', phases: [1, 2, 3], text: 'When the player is closer than {ring.trigger} px to her edge: windup {ring.windup} s, circle r={ring.radius} px, {ring.damage} damage and knockback.' },
      { id: 'seeds', name: 'Seeds', phases: [1], text: '{seeds.count} seeds (F1) around the player, each r={seeds.radius} px, {seeds.damage} damage. They leave a spore cloud r={seeds.cloud.r} px for {seeds.cloud.life} s.' },
      { id: 'lash', name: 'Thorn lash', phases: [2, 3], text: 'When the player is closer than {lash.trigger} px: a wedge of {lash.arcDeg}° over {lash.reach} px fills over {lash.windup} s (the direction locks {lash.lockTime} s before the blow), {lash.damage} damage and knockback. Not while she charges the Bloom.' },
      { id: 'pods', name: 'Brood pods', phases: [2], text: 'First after {pods.first} s of the phase, then every {pods.every} s: {pods.count} pods fly to the player’s sides ({pods.minDist}-{pods.maxDist} px from her), landing r={pods.lobRadius} px, {pods.lobDamage} damage. A pod sticks in the ground and after its growth time hatches a Sporecap (Brood Pod entry). At most {pods.cap} pods and Sporecaps at once.' },
      { id: 'bloom', name: 'Heart Bloom', phases: [3], text: 'First after {bloom.first} s of the phase, then every {bloom.gap} s after the previous one. Stops and charges for {bloom.charge} s (POLLEN bar), body ×{bloom.bodyMult}, spreads {bloom.petals} Petals around her. All broken = Heart Bared: {bloom.baredTime} s motionless, ×{bloom.baredMult}. Otherwise a pollen wave from her to the walls ({bloom.waveSpeed} px/s, band {bloom.waveThick} px, {bloom.waveDamage} damage); columns give no cover, only a dash into the wave saves you.' },
    ],
    counter: 'F1: cut the roots one by one and leave the lines the cut root answers with; hit the body only when she is down. F2: break the pods before the growth dial closes, or position her so her roots pass through the pods; stay out of lash range. F3: petals first (start with the ones on your side); if you are too late, dash straight into the incoming wave (a dash away from the wave does not work).',
  },
  thornroot: {
    role: 'Thornmother part (F1)',
    behavior: 'Three roots hold the Thornmother in F1. They do not move or attack on their own; a glowing vein runs along the floor from each one to her. All cut = Thornmother Uprooted. They give no Embers or healing on kill.',
    attacks: [
      { name: 'Root reply', text: 'A root you cut (burn does not count) aims at the player after {reply.delay} s with a fan of {reply.count} lines (spread {reply.spread} rad, to the wall, max {reply.length} px); windup {reply.windup} s, {reply.damage} damage. Then a {reply.cooldown} s pause. Cutting the root during the windup interrupts the reply.' },
    ],
    counter: 'Hit, leave the line, come back. Distance does not protect you: the lines reach the wall.',
  },
  totem: {
    role: 'Room goal, not a foe',
    behavior: 'A stake with skulls that calls a small group again and again until you break it. It does not move or attack. Only blows struck from inside its circle reach it; everything else dies on the veil. Every weapon has to come close.',
    attacks: [],
    counter: 'Go for it early: every call adds foes. Clear the ones right on top of you, then hit the totem again. When it falls, the calls stop and the rest is an ordinary fight.',
  },
  broodpod: {
    role: 'Thornmother part (F2)',
    behavior: 'A pod stuck in the floor. A growth dial on the floor closes over {grow} s (turns red near the end), then a Sporecap hatches. Does not block movement. The Thornmother’s roots crush it just as the player does. No Embers or healing.',
    attacks: [],
    counter: 'Break the ones with the most closed dial first.',
  },
  thornpetal: {
    role: 'Thornmother part (F3)',
    behavior: 'Four petals lie by her while she charges the Heart Bloom (two at the sides, two in front, so her body does not hide them from the side). Breaking all of them interrupts the burst. They do not block movement. No Embers or healing.',
    attacks: [],
    counter: 'Area attacks (Blade lunge, Staff rune) hit 1-2 at once.',
  },
};

// Short glosses for raw CONFIG keys in the "all parameters" tables.
const WIKI_KEYS = {
  hp: 'hit points (before the biome multiplier)', radius: 'hitbox radius [px]', speed: 'speed [px/s]', accel: 'acceleration (smoothing)',
  cost: 'cost in the wave budget', embers: 'Embers per kill (a fraction carries over to the next kill)', kbResist: 'knockback resistance (0–1)',
  windup: 'windup / telegraph [s]', recovery: 'recovery after an attack [s]', cooldown: 'pause between attacks [s]', attackCooldown: 'pause between attacks [s]',
  damage: 'damage (before the biome multiplier)', staggerTime: 'stagger after a heavy hit [s]', attackRange: 'range to start an attack [px]',
  keepMin: 'min. distance from the player [px]', keepMax: 'max. distance from the player [px]', introTime: 'boss entrance [s]', phaseThresholds: 'phase thresholds (fraction of HP)',
  phaseTransition: 'transition between phases [s]', phase3Speed: 'speed-up in phase 3', idleTime: 'pause between boss attacks [s]', turnRate: 'turning [rad/s]',
  count: 'count (F1 / F2 / F3 or fixed)', active: 'active time [s]',
};
