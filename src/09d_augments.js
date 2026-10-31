// =====================================================================================
// §9d AUGMENTS — cards that change how a boon you own works (0.94)
// =====================================================================================
// An augment belongs to one boon (`boon`) and is offered only while you own it: at most one augment card
// per offer (CONFIG.boons.augmentChance). Taken augments live on the owned boon: G.boons[i].augs = [ids].
// They do not scale with rarity. Numbers: CONFIG.boons.aug. apply(stats) runs in recalcStats after the boons.
// 0.94: Ember family; 0.95: Rime, Volt, Zephyr, Wraith (2 per boon, 41 in all); 0.97.08: 2 per new slot boon (49).
const AG = () => CONFIG.boons.aug;
const AUGMENTS = [
  { id: 'lingering_heat', boon: 'searing_edge', name: 'Lingering Heat', flavor: 'The wound keeps the fire.',
    desc: () => `Searing Edge's Burn lasts ${AG().lingeringHeat.duration} s instead of ${CONFIG.boons.burnDuration} s.`,
    apply: s => { s.searDur = AG().lingeringHeat.duration; } },
  { id: 'wildfire', boon: 'searing_edge', name: 'Wildfire', flavor: 'Fire does not die with its host.',
    desc: () => `When a foe Burning from Searing Edge dies, that Burn jumps to up to ${AG().wildfire.targets} foes within ${meters(AG().wildfire.radius)}.`,
    apply: s => { s.wildfire = 1; } },
  { id: 'long_embers', boon: 'blazing_wake', name: 'Long Embers', flavor: 'The ground remembers where you ran.',
    desc: () => `Your fire trail lasts ${AG().longEmbers.life} s instead of ${CONFIG.boons.wakeLife} s.`,
    apply: s => { s.wakeLife = AG().longEmbers.life; } },
  { id: 'broad_trail', boon: 'blazing_wake', name: 'Broad Trail', flavor: 'A road of fire, not a line.',
    desc: () => `Your fire trail is ${pct(AG().broadTrail.radius / CONFIG.boons.wakeRadius - 1)} wider.`,
    apply: s => { s.wakeR = AG().broadTrail.radius; } },
  { id: 'flare_step', boon: 'blazing_wake', name: 'Flare Step', flavor: 'Leave nothing but a flash.',
    desc: () => `Dash bursts into flame where it starts: ${AG().flareStep.damage} damage within ${meters(AG().flareStep.radius)}, and foes there Burn like in the trail.`,
    apply: s => { s.flareStep = 1; } },
  { id: 'smoulder', boon: 'cinder_burst', name: 'Smoulder', flavor: 'Slow coals, deep heat.',
    desc: () => `Your special's Burn deals ${AG().smoulder.dps} per second and lasts ${AG().smoulder.duration} s.`,
    apply: s => { s.cinderBurn = Math.max(s.cinderBurn, AG().smoulder.dps); s.cinderDur = AG().smoulder.duration; } },
  { id: 'firebrand', boon: 'cinder_burst', name: 'Firebrand', flavor: 'One spark, a whole pyre.',
    desc: () => `Foes your special ignites spread Burn to every foe within ${meters(AG().firebrand.radius)}.`,
    apply: s => { s.firebrand = AG().firebrand.radius; } },
  { id: 'stoke', boon: 'kindled_spirit', name: 'Stoke', flavor: 'More fuel, more fury.',
    desc: () => `Kindled Spirit grows by +${pct(AG().stoke.perBurn)} for every Burn on the foe beyond the first.`,
    apply: s => { s.stoke = AG().stoke.perBurn; } },
  { id: 'fan_flames', boon: 'kindled_spirit', name: 'Fan the Flames', flavor: 'Every blow a bellows.',
    desc: () => `Attacks refresh every Burn on the foe to at least ${CONFIG.boons.burnDuration} s.`,
    apply: s => { s.fanFlames = 1; } },
  // --- Rime (0.95) ---
  { id: 'lingering_frost', boon: 'frostbite', name: 'Lingering Frost', flavor: 'The cold stays in the bone.',
    desc: () => `Frostbite's slow lasts ${AG().lingeringFrost.duration} s instead of 2 s.`,
    apply: s => { s.frostDur = AG().lingeringFrost.duration; } },
  { id: 'rime_shards', boon: 'frostbite', name: 'Rime Shards', flavor: 'What freezes, breaks.',
    desc: () => `A slowed foe bursts into ice when it dies: ${AG().rimeShards.damage} damage within ${meters(AG().rimeShards.radius)}, slowing like Frostbite.`,
    apply: s => { s.rimeShards = 1; } },
  { id: 'cold_front', boon: 'glacial_step', name: 'Cold Front', flavor: 'Winter arrives all at once.',
    desc: () => `Your frost nova reaches ${pct(AG().coldFront.radius / 90 - 1)} further.`,
    apply: s => { s.novaR = AG().coldFront.radius; } },
  { id: 'shatterstep', boon: 'glacial_step', name: 'Shatterstep', flavor: 'Land like an avalanche.',
    desc: () => `Your frost nova deals ${AG().shatterstep.damage} damage, ×${AG().shatterstep.slowedMult} to foes that were already slowed.`,
    apply: s => { s.shatterstep = 1; } },
  { id: 'permafrost', boon: 'brittle', name: 'Permafrost', flavor: 'It never thaws while you are near.',
    desc: () => `Damaging a slowed foe keeps it slowed for at least ${AG().permafrost.duration} s more.`,
    apply: s => { s.permafrost = 1; } },
  { id: 'fracture', boon: 'brittle', name: 'Fracture', flavor: 'Find the crack. Strike it.',
    desc: () => `Crits on slowed foes deal ×${num(CONFIG.player.critMult + AG().fracture.critBonus)} instead of ×${CONFIG.player.critMult}.`,
    apply: s => { s.fractureBonus = AG().fracture.critBonus; } },
  { id: 'glacier_skin', boon: 'ice_ward', name: 'Glacier Skin', flavor: 'The first blow finds only ice.',
    desc: () => `The first damage you take in each room is blocked.`,
    apply: s => { s.glacierSkin = 1; } },
  { id: 'chill_aura', boon: 'ice_ward', name: 'Chill Aura', flavor: 'Come closer. Slower.',
    desc: () => `Foes within ${meters(AG().chillAura.radius)} of you are slowed by ${pct(AG().chillAura.slow)}.`,
    apply: s => { s.chillAura = 1; } },
  // --- Volt ---
  { id: 'forked_bolt', boon: 'static_strike', name: 'Forked Bolt', flavor: 'The storm splits and splits again.',
    desc: () => `Chain lightning jumps to ${CONFIG.boons.chainTargets + AG().forkedBolt.extraTargets} foes instead of ${CONFIG.boons.chainTargets}.`,
    apply: s => { s.chainExtra = AG().forkedBolt.extraTargets; } },
  { id: 'surge', boon: 'static_strike', name: 'Surge', flavor: 'Your fury conducts.',
    desc: () => `Each foe your special damages sets off chain lightning.`,
    apply: s => { s.surge = 1; } },
  { id: 'discharge', boon: 'overcharge', name: 'Discharge', flavor: 'Let it all out at once.',
    desc: () => `Starting your special releases a shock: ${AG().discharge.damage} damage within ${meters(AG().discharge.radius)} of you.`,
    apply: s => { s.discharge = 1; } },
  { id: 'feedback', boon: 'overcharge', name: 'Feedback', flavor: 'Every death recharges the coil.',
    desc: () => `Each kill takes ${num(AG().feedback.perKill)} s off your special's cooldown.`,
    apply: s => { s.feedback = AG().feedback.perKill; } },
  { id: 'static_trail', boon: 'dash_strike', name: 'Static Trail', flavor: 'The spark leaps on ahead of you.',
    desc: () => `Each Dash Strike sets off chain lightning from the foe.`,
    apply: s => { s.staticTrail = 1; } },
  { id: 'wide_arc', boon: 'dash_strike', name: 'Wide Arc', flavor: 'No need to touch them.',
    desc: () => `Dash Strike reaches foes up to ${meters(AG().wideArc.pad)} beside your path.`,
    apply: s => { s.dashStrikePad = AG().wideArc.pad; } },
  { id: 'high_voltage', boon: 'live_wire', name: 'High Voltage', flavor: 'When it lands, it lands hard.',
    desc: () => `Crits deal ×${num(CONFIG.player.critMult + AG().highVoltage.critBonus)} instead of ×${CONFIG.player.critMult}.`,
    apply: s => { s.critBonus = AG().highVoltage.critBonus; } },
  { id: 'spark_gap', boon: 'live_wire', name: 'Spark Gap', flavor: 'A clean hit arcs outward.',
    desc: () => `Crits from attacks, special and dash set off chain lightning.`,
    apply: s => { s.sparkGap = 1; } },
  // --- Zephyr ---
  { id: 'tailwind', boon: 'fleet_foot', name: 'Tailwind', flavor: 'The wind keeps pushing after you land.',
    desc: () => `After a dash, +${pct(AG().tailwind.move)} move speed for ${num(AG().tailwind.duration)} s.`,
    apply: s => { s.tailwind = 1; } },
  { id: 'windrunner', boon: 'fleet_foot', name: 'Windrunner', flavor: 'Gather speed. Spend it in one blow.',
    desc: () => `After ${num(AG().windrunner.time)} s of moving without attacking, your next attack deals +${pct(AG().windrunner.damage)} damage.`,
    apply: s => { s.windrunner = 1; } },
  { id: 'gust', boon: 'second_wind', name: 'Gust', flavor: 'Make room.',
    desc: () => `Each dash pushes foes within ${meters(AG().gust.radius)} of your start point away.`,
    apply: s => { s.gust = 1; } },
  { id: 'catch_breath', boon: 'second_wind', name: 'Catch Breath', flavor: 'Never truly out of air.',
    desc: () => `Spending your last dash charge refills ${pct(AG().catchBreath.refill)} of the next one at once (every ${AG().catchBreath.cooldown} s at most).`,
    apply: s => { s.catchBreath = 1; } },
  { id: 'crosswind', boon: 'gale_force', name: 'Crosswind', flavor: 'Every strike a gale.',
    desc: () => `Attacks knock foes back ${pct(AG().crosswind.knockback - 1)} further.`,
    apply: s => { s.crosswind = AG().crosswind.knockback; } },
  { id: 'rhythm', boon: 'gale_force', name: 'Rhythm', flavor: 'Untouched, unstoppable.',
    desc: () => `+${pct(AG().rhythm.atk)} attack speed after ${AG().rhythm.after} s without taking damage.`,
    apply: s => { s.rhythm = 1; } },
  { id: 'phase_step', boon: 'featherlight', name: 'Phase Step', flavor: 'Through the volley, and it is gone.',
    desc: () => `Dashing through enemy shots destroys them.`,
    apply: s => { s.phaseStep = 1; } },
  { id: 'lightfoot', boon: 'featherlight', name: 'Lightfoot', flavor: 'Land, and strike before they turn.',
    desc: () => `Your first attack within ${num(AG().lightfoot.window)} s after a dash deals +${pct(AG().lightfoot.damage)} damage.`,
    apply: s => { s.lightfoot = 1; } },
  // --- Wraith ---
  { id: 'fortify', boon: 'vitality', name: 'Fortify', flavor: 'Every room survived leaves you sturdier.',
    desc: () => `Each chamber you clear gives +${AG().fortify.perChamber} max HP (and heals it), up to +${AG().fortify.max}.`,
    apply: s => { s.fortify = 1; s.maxHpBonus += Math.min(AG().fortify.max, G.fortifyHp || 0); } },
  { id: 'mend', boon: 'vitality', name: 'Mend', flavor: 'Breathe, and the wounds close.',
    desc: () => `In a fight, regenerate 1 HP every ${AG().mend.every} s after ${AG().mend.delay} s without taking damage.`,
    apply: s => { s.mend = 1; } },
  { id: 'feast', boon: 'bloodletting', name: 'Feast', flavor: 'Hunger sharpens near the end.',
    desc: () => `Healing from kills is doubled while you are below ${pct(AG().feast.below)} HP.`,
    apply: s => { s.feast = 1; } },
  { id: 'leech', boon: 'bloodletting', name: 'Leech', flavor: 'Every clean cut drinks.',
    desc: () => `Crits heal ${AG().leech.heal} HP.`,
    apply: s => { s.leech = AG().leech.heal; } },
  { id: 'sunder', boon: 'heavy_hand', name: 'Sunder', flavor: 'No shield is a wall to you.',
    desc: () => `Attacks go through shields, and armour stops ${pct(AG().sunder.armor)} less of them.`,
    apply: s => { s.sunder = 1; } },
  { id: 'shockwave', boon: 'heavy_hand', name: 'Shockwave', flavor: 'The ground carries the blow.', weapons: ['blade', 'bow'], noVariants: ['volley', 'rogue'],   // the Staff has no heavy attack, Volley never charges (0.97.55); 0.97.65: the rogue's daggers have no heavy swing
    desc: () => { const tail = ` also deal ${pct(AG().shockwave.share)} of their damage to foes within ${meters(AG().shockwave.radius)} of each foe they strike.`;   // 0.97.55 (Maciej): only the weapon you hold
      return WIKI_MODE ? 'Heavy attacks (third combo swing, fully charged shot)' + tail : G.weapon === 'bow' ? 'Fully charged shots' + tail : G.variant === 'maul' ? 'Full slams' + tail : G.weapon === 'blade' ? 'Third combo swings' + tail : 'Heavy attacks' + tail; },
    apply: s => { s.shockwave = 1; } },
  { id: 'defiance', boon: 'last_stand', name: 'Defiance', flavor: 'Not like this.',
    desc: () => `Once per room, damage that drops you below ${pct(CONFIG.boons.lastStandHp)} HP makes you untouchable for ${AG().defiance.invuln} s.`,
    apply: s => { s.defiance = 1; } },
  { id: 'adrenaline', boon: 'last_stand', name: 'Adrenaline', flavor: 'The closer to the edge, the faster.',
    desc: () => `+${pct(AG().adrenaline.speed)} move and attack speed while below ${pct(CONFIG.boons.lastStandHp)} HP.`,
    apply: s => { s.adrenaline = 1; } },
  // 0.97.08: the four new slot boons (2 each)
  { id: 'cold_snap', boon: 'hoarfrost', name: 'Cold Snap', flavor: 'The air freezes before the blow.',
    desc: () => `Starting your special slows every foe within ${meters(AG().coldSnap.radius)} like Hoarfrost.`,
    apply: s => { s.coldSnap = 1; } },
  { id: 'glacial_edge', boon: 'hoarfrost', name: 'Glacial Edge', flavor: 'Slow things break cleanly.',
    desc: () => `Special deals +${pct(AG().glacialEdge.bonus)} damage to slowed foes.`,
    apply: s => { s.glacialEdge = AG().glacialEdge.bonus; } },
  { id: 'cyclone', boon: 'updraft', name: 'Cyclone', flavor: 'Lift off, and take the room with you.',
    desc: () => `Starting your special throws foes within ${meters(AG().cyclone.radius)} away from you.`,
    apply: s => { s.cyclone = 1; } },
  { id: 'tailspin', boon: 'updraft', name: 'Tailspin', flavor: 'Come down swinging.',
    desc: () => `While Updraft's speed lasts, you attack ${pct(AG().tailspin.atk)} faster.`,
    apply: s => { s.tailspin = 1; } },
  { id: 'execution', boon: 'reaping', name: 'Execution', flavor: 'Finish what was started.',
    desc: () => `Special deals +${pct(AG().execution.bonus)} damage to foes below ${pct(AG().execution.below)} HP.`,
    apply: s => { s.execution = AG().execution.bonus; } },
  { id: 'grim_harvest', boon: 'reaping', name: 'Grim Harvest', flavor: 'Every soul sharpens the scythe.',
    desc: () => `Each foe your special kills takes ${num(AG().grimHarvest.perKill)} s off its cooldown.`,
    apply: s => { s.grimHarvest = AG().grimHarvest.perKill; } },
  { id: 'wraithwalk', boon: 'soul_drain', name: 'Wraithwalk', flavor: 'Fed, the shade lingers.',
    desc: () => `Your first drain in a dash keeps you untouchable ${num(AG().wraithwalk.invuln)} s longer.`,
    apply: s => { s.wraithwalk = 1; } },
  { id: 'hollow_mark', boon: 'soul_drain', name: 'Hollow Mark', flavor: 'What you touched is already half gone.',
    desc: () => `Foes you drain take +${pct(AG().hollowMark.bonus)} damage from everything for ${AG().hollowMark.duration} s.`,
    apply: s => { s.hollowMark = 1; } },
];
const AUG_BY_ID = Object.fromEntries(AUGMENTS.map(a => [a.id, a]));
const augsFor = boonId => AUGMENTS.filter(a => a.boon === boonId);
const augFits = a => (!a.weapons || a.weapons.includes(G.weapon)) && !(a.noVariants && a.noVariants.includes(G.variant));   // 0.97.55: an augment that does nothing with this weapon / variant is never offered

// One augment for an offer (or null): any augment of an owned boon not taken yet and not just shown.
function rollAugment(exclude = [], force = false, chance = CONFIG.boons.augmentChance) {   // force (0.97.16): no chance roll (thin-pool fill); chance (0.97.72): the new-boon offer's lower rate
  const opts = [];
  for (const b of G.boons) for (const a of augsFor(b.id)) if (!(b.augs || []).includes(a.id) && !exclude.includes(a.id) && augFits(a)) opts.push(a);
  if (!opts.length || (!force && !G.rng.chance(chance + (G.metaAug || 0)))) return null;
  return opts[Math.floor(G.rng.next() * opts.length)];
}
function applyAugments(s) {
  for (const b of G.boons) for (const id of b.augs || []) if (AUG_BY_ID[id]) AUG_BY_ID[id].apply(s, b.mult);
}

// --- run-time hooks ----------------------------------------------------------------------------
// Flare Step (from startDash): a burst of fire where the dash starts.
function augFlareStep(p) {
  const C = AG().flareStep, dps = G.stats.wakeDps;
  ringFx(p.x, p.y, 8, C.radius, 0.3, '#ff9a4a', 6);
  sparks(p.x, p.y, 0, TAU, 14, 320, '#ffb35c', 0.3, 2.4);
  for (let i = 0; i < 8; i++) addP({ type: 'cinder', x: p.x + fxRand(-C.radius, C.radius) * 0.5, y: p.y + fxRand(-C.radius, C.radius) * 0.4, vx: fxRand(-40, 40), vy: fxRand(-160, -70), life: fxRand(0.4, 0.7), size: fxRand(1.6, 2.6), drag: 1.5, grav: -30 });
  Sfx.play('flare');
  for (const o of G.enemies.slice()) {
    if (o.dead || o.untargetable || dist2(o.x, o.y, p.x, p.y) > (C.radius + o.r) ** 2) continue;
    const a = Math.atan2(o.y - p.y, o.x - p.x);
    hitEnemy(o, C.damage, { kind: 'combo', kx: Math.cos(a), ky: Math.sin(a), kb: 120, shake: 0.05 });
    if (!o.dead) applyBurn(o, dps, 'wake');
  }
}
// Wildfire (from killEnemy): the dead foe's Searing Edge Burn jumps to the nearest foes.
function augOnKill(e) {
  const s = G.stats;
  augKillMore(e);
  if (!s.wildfire || !e.burn || !e.burn.src || !e.burn.src.searing) return;
  const C = AG().wildfire, dps = e.burn.src.searing.dps;
  const near = G.enemies.filter(o => o !== e && !o.dead && !o.untargetable && dist2(o.x, o.y, e.x, e.y) < (C.radius + o.r) ** 2)
    .sort((a, b) => dist2(a.x, a.y, e.x, e.y) - dist2(b.x, b.y, e.x, e.y)).slice(0, C.targets);
  for (const o of near) {
    applyBurn(o, dps, 'searing', s.searDur);
    for (let i = 0; i < 5; i++) {   // a few cinders flying from the corpse to the new host
      const k = i / 5;
      addP({ type: 'cinder', x: lerp(e.x, o.x, k), y: lerp(e.y, o.y, k) - 6, vx: fxRand(-20, 20), vy: fxRand(-90, -40), life: fxRand(0.35, 0.55), size: fxRand(1.6, 2.4), drag: 1, grav: -20 });
    }
  }
}

// Wildfire / Rime Shards / Feedback (from killEnemy)
function augKillMore(e) {
  const s = G.stats, p = G.player;
  if (s.feedback && p) p.specialCd = Math.max(0, p.specialCd - s.feedback);
  if (s.rimeShards && e.slow) {
    const C = AG().rimeShards;
    ringFx(e.x, e.y, 6, C.radius, 0.3, '#bfe9ff', 6);
    for (let i = 0; i < 10; i++) { const a = fxRand(0, TAU), sp = fxRand(120, 240); addP({ type: 'shard', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: fxRand(0.25, 0.45), size: fxRand(2.5, 4), drag: 6, rot: a }); }
    for (const o of G.enemies.slice()) {
      if (o === e || o.dead || o.untargetable || dist2(o.x, o.y, e.x, e.y) > (C.radius + o.r) ** 2) continue;
      const a = Math.atan2(o.y - e.y, o.x - e.x);
      hitEnemy(o, C.damage, { kind: 'combo', kx: Math.cos(a), ky: Math.sin(a), kb: 100, shake: 0.04 });
      if (!o.dead) applySlow(o, Math.max(s.slowOnHit, 0.25), s.frostDur || 2);
    }
  }
}
// After a non-burn hit lands (from hitEnemy): Permafrost, Surge, Spark Gap, Leech, Shockwave.
function augOnHit(e, kind, crit, dmg, o) {
  const s = G.stats;
  if (kind === 'combo') return;
  if (s.permafrost && e.slow) e.slow.t = Math.max(e.slow.t, AG().permafrost.duration);
  if (crit && s.leech && rogueProcOk('leech')) healPlayer(s.leech, true);   // 0.97.76: Shade's proc limit (10b; true for every other variant)
  if (e.hp > 0 && s.surge && kind === 'special') chainLightning(e, dmg);
  if (crit && s.sparkGap && (kind === 'attack' || kind === 'special' || kind === 'dash') && rogueProcOk('chain')) chainLightning(e, dmg);
  if (s.shockwave && kind === 'attack' && o.heavy) {
    const C = AG().shockwave;
    ringFx(e.x, e.y, 6, C.radius, 0.22, '#d9cfff', 4);
    for (const q of G.enemies.slice()) {
      if (q === e || q.dead || q.untargetable || dist2(q.x, q.y, e.x, e.y) > (C.radius + q.r) ** 2) continue;
      const a = Math.atan2(q.y - e.y, q.x - e.x);
      hitEnemy(q, dmg * C.share, { kind: 'combo', kx: Math.cos(a), ky: Math.sin(a), kb: 140, shake: 0.04 });
    }
  }
}
// Sunder: armour (vuln < 1) lets more of an attack through.
function augVuln(e, kind) {
  const v = e.vuln || 1;
  return G.stats.sunder && kind === 'attack' && v < 1 ? v + (1 - v) * AG().sunder.armor : v;
}
// Glacier Skin (from hurtPlayer, before the damage): true = the hit is blocked.
function augBlockHit(p) {
  if (!G.stats.glacierSkin || !G.room || G.room.skinUsed) return false;
  G.room.skinUsed = true;
  p.hurtT = AG().glacierSkin.invuln;
  ringFx(p.x, p.y, 10, 60, 0.35, '#bfe9ff', 5);
  for (let i = 0; i < 12; i++) { const a = fxRand(0, TAU), sp = fxRand(120, 260); addP({ type: 'shard', x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: fxRand(0.3, 0.5), size: fxRand(2.5, 4), drag: 5, rot: a }); }
  Sfx.play('block'); shake(0.2);
  toast('Glacier Skin shattered');
  return true;
}
// Defiance (from hurtPlayer, after the damage).
function augAfterHurt(p, hpBefore) {
  const s = G.stats, th = p.maxHp * CONFIG.boons.lastStandHp;
  p.lastHurtAt = G.time;
  if (s.defiance && G.room && !G.room.defied && p.hp > 0 && p.hp < th && hpBefore >= th) {
    G.room.defied = true;
    p.invulnT = Math.max(p.invulnT, AG().defiance.invuln);
    ringFx(p.x, p.y, 10, 90, 0.5, '#ffd66e', 7); dots(p.x, p.y, 18, 220, '#ffe9a0', 0.7, 3, -40);
    Sfx.play('revive');
  }
}
// Speed multipliers read by atkSpeedNow / moveMultNow.
function lowHp() { const p = G.player; return p && p.hp < p.maxHp * CONFIG.boons.lastStandHp; }
function augAtkMult() {
  const s = G.stats, p = G.player; let m = 1;
  if (s.rhythm && p && G.time - (p.lastHurtAt ?? -1e9) >= AG().rhythm.after) m *= 1 + AG().rhythm.atk;
  if (s.adrenaline && lowHp()) m *= 1 + AG().adrenaline.speed;
  if (s.tailspin && p && p.updraftT > 0) m *= 1 + AG().tailspin.atk;   // 0.97.08: Tailspin (Updraft)
  return m;
}
function augMoveMult() {
  const s = G.stats, p = G.player; let m = 1;
  if (s.tailwind && p && p.tailT > 0) m *= 1 + AG().tailwind.move;
  if (s.updraft && p && p.updraftT > 0) m *= 1 + s.updraft;   // 0.97.08: Updraft
  if (s.adrenaline && lowHp()) m *= 1 + AG().adrenaline.speed;
  return m;
}
// Windrunner / Lightfoot: damage multiplier for the attack (swing or arrow) that starts now; spends both.
function augAttackStart(p) {
  const s = G.stats; let m = 1;
  if (s.windrunner && (p.runT || 0) >= AG().windrunner.time) { m *= 1 + AG().windrunner.damage; ringFx(p.x, p.y, 8, 40, 0.2, '#7dffb0', 3); }
  if (s.lightfoot && p.lightT > 0) { m *= 1 + AG().lightfoot.damage; p.lightT = 0; }
  p.runT = 0;
  return m;
}
// Every frame (from updatePlayer): Chill Aura, Mend, timers, Windrunner charge.
function augUpdate(p, dt, inp) {
  const s = G.stats;
  p.tailT = Math.max(0, (p.tailT || 0) - dt); p.lightT = Math.max(0, (p.lightT || 0) - dt); p.updraftT = Math.max(0, (p.updraftT || 0) - dt);
  if (s.windrunner) {
    const was = p.runT || 0;
    if ((inp.mx || inp.my) && !p.atk && !p.spec && !(p.bow && p.bow.charging) && !(p.staff && p.staff.n > 0)) p.runT = was + dt;
    if (was < AG().windrunner.time && p.runT >= AG().windrunner.time) ringFx(p.x, p.y, 6, 30, 0.25, '#7dffb0', 3);
    if (p.runT >= AG().windrunner.time && Math.random() < dt * 14) addP({ type: 'dot', x: p.x + fxRand(-8, 8), y: p.y + fxRand(-4, 8), vx: -(inp.mx || 0) * 60, vy: -(inp.my || 0) * 60, life: 0.3, size: 2.2, color: '#7dffb0', drag: 2 });
  }
  if (s.chillAura) {
    const C = AG().chillAura;
    for (const e of G.enemies) if (!e.dead && !e.untargetable && dist2(e.x, e.y, p.x, p.y) < (C.radius + e.r) ** 2) applySlow(e, C.slow, 0.3);
    if (Math.random() < dt * 8) { const a = fxRand(0, TAU), r = fxRand(0.4, 1) * C.radius; addP({ type: 'frostmote', x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.8, vx: fxRand(-10, 10), vy: fxRand(8, 20), life: fxRand(0.5, 0.8), size: fxRand(1.5, 2.3), drag: 0.5 }); }
  }
  if (s.mend && !p.dead && p.hp < p.maxHp && G.enemies.some(e => !e.dead) && G.time - (p.lastHurtAt ?? -1e9) >= AG().mend.delay) {
    p.mendAcc = (p.mendAcc || 0) + dt;
    if (p.mendAcc >= AG().mend.every) { p.mendAcc -= AG().mend.every; healPlayer(1, true); }
  } else p.mendAcc = 0;
}
// Dash start (from startDash, after the charge is spent): Gust, Catch Breath.
function augDashStart(p) {
  const s = G.stats;
  if (s.gust) {
    const C = AG().gust;
    ringFx(p.x, p.y, 8, C.radius, 0.25, '#7dffb0', 4);
    for (const e of G.enemies) {
      if (e.dead || e.untargetable || dist2(e.x, e.y, p.x, p.y) > (C.radius + e.r) ** 2) continue;
      const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1, k = C.knockback * (1 - (e.def.cfg.kbResist || 0));
      e.kvx += dx / l * k; e.kvy += dy / l * k;
    }
  }
  if (s.catchBreath && p.dashCharges === 0 && G.time >= (p.breathAt || 0)) {
    const C = AG().catchBreath, full = CONFIG.dash.recharge * s.dashRechargeMult;
    p.breathAt = G.time + C.cooldown;
    p.dashRechargeT = Math.max(p.dashRechargeT, full * C.refill);
  }
}
// Dash end (from updatePlayer): Tailwind, Lightfoot.
function augDashEnd(p) {
  if (G.stats.tailwind) p.tailT = AG().tailwind.duration;
  if (G.stats.lightfoot) p.lightT = AG().lightfoot.window;
}
// Special start (from startSpecial): Discharge.
function augOnSpecial(p) {
  if (!G.stats.discharge) return;
  const C = AG().discharge;
  ringFx(p.x, p.y, 10, C.radius, 0.28, '#ffe14d', 6);
  Sfx.play('chain');
  for (const e of G.enemies.slice()) {
    if (e.dead || e.untargetable || dist2(e.x, e.y, p.x, p.y) > (C.radius + e.r) ** 2) continue;
    addP({ type: 'bolt', x: p.x, y: p.y, x2: e.x, y2: e.y, life: 0.15, seed: Math.random() * 1000 });
    const a = Math.atan2(e.y - p.y, e.x - p.x);
    hitEnemy(e, C.damage, { kind: 'combo', kx: Math.cos(a), ky: Math.sin(a), kb: 120, shake: 0.05 });
  }
}
// Fortify (from chamberCleared).
function augChamberCleared() {
  if (!G.stats.fortify) return;
  const C = AG().fortify, before = G.fortifyHp || 0;
  G.fortifyHp = Math.min(C.max, before + C.perChamber);
  if (G.fortifyHp > before) { recalcStats(); healPlayer(G.fortifyHp - before, false, true); }
}
