// =====================================================================================
// §9 COMBAT — damage pipeline, statuses, kills, player damage, healing
// =====================================================================================
// kind: 'attack' | 'special' | 'dash' | 'chain' | 'burn'
// o: { kind, kx, ky (unit knockback dir), kb, shake, hitstop, heavy }
function damageMult(e, kind) {
  const s = G.stats, p = G.player;
  let m = 1;
  if (kind === 'attack') m *= s.atkDmg;
  if (kind === 'special') m *= s.specDmg;
  if (e.burn) m *= 1 + s.vsBurning + s.stoke * Math.max(0, (e.burn.n || 1) - 1);   // Stoke: per extra Burn
  if (e.slow) m *= 1 + s.vsSlowed;
  if (e.led) m *= CONFIG.roomGoals.hunt.guard;   // HD-101: inside the commander's circle (13g)
  if (p && p.hp < p.maxHp * CONFIG.boons.lastStandHp) m *= 1 + s.lastStand;
  if (kind === 'special') {   // 0.97.08: Glacial Edge (Hoarfrost), Execution (Reaping)
    if (s.glacialEdge && e.slow) m *= 1 + s.glacialEdge;
    if (s.execution && e.hp < e.maxHp * AG().execution.below) m *= 1 + s.execution;
  }
  if (e.markUntil > G.time) m *= 1 + AG().hollowMark.bonus;   // 0.97.08: Hollow Mark (Soul Drain)
  return m * (G.metaDmg || 1);
}
function hitEnemy(e, base, o) {
  if (e.dead || e.untargetable) return 0;
  const kind = o.kind || 'attack', s = G.stats;
  if (e.def.immune && e.def.immune(e, o, kind)) return 0;   // HD-101: the totem's veil (13g); Sunder does not pass it
  if (e.def.blocks && !(s.sunder && kind === 'attack') && e.def.blocks(e, o, kind)) return 0;   // e.g. Bulwark shield (Sunder: attacks pass)
  const isBurn = kind === 'burn';
  const crit = !isBurn && (o.crit || (!o.noRoll && G.rng.chance(s.critChance + (e.slow ? s.slowCrit : 0))));   // 0.97.77: noRoll = the demon's crit meter decided (10b)   // 0.97.31: o.crit = a forced crit (the Riposte strike), no roll
  const hm = e.def.hitMult ? e.def.hitMult(e, o, kind) : 1;   // 0.97.02: per-hit multiplier (the Kiln's valves on its back)
  let dmg = base * damageMult(e, kind) * (crit ? CONFIG.player.critMult + s.critBonus + (e.slow ? s.fractureBonus : 0) : 1) * augVuln(e, kind) * hm;
  dmg = isBurn ? Math.max(0.5, dmg) : Math.max(1, Math.round(dmg));
  let absorbed = 0;
  if (e.ward > 0) { const left = wardAbsorb(e, dmg, o, isBurn); absorbed = dmg - left; dmg = left; }   // 0.97.23: Warded affix (11f)
  e.hp -= dmg; e.hurtT = 1.2; e.lastKind = kind;   // lastKind: what landed the killing blow (Reaping, 0.97.08)
  if (o.ally) e.byAlly = true; else if (e.byAlly) e.byAlly = false;   // 0.97.77: a blow by Binder's demon (killEnemy caps its on-kill effects)
  if (e.def.onDamage) e.def.onDamage(e, dmg, o, kind, hm);
  RunLog.dealt(e, dmg, o.ally ? 'ally' : kind, o, hm);   // 0.97.06; 0.97.77: the demon's Special hits stay 'ally' in the log
  if (isBurn) {
    if (opt('damageNumbers')) {   // 0.95: every Burn stack ticks on its own; its number sits in its own lane, in its source's colour
      const lane = [0, -26, 26, -52][o.rank || 0] || 0, top = sideArtOn(e) ? lerp(profileTopY(e, e.y), e.y, 0.25) : e.y - e.r - 4;
      G.texts.push({ x: e.x + lane + fxRand(-3, 3), y: top - (o.rank ? 4 : 0), vx: lane * 0.6, vy: -45, life: 0.5, max: 0.5, text: String(Math.round(dmg * 10) / 10), color: BURN_COLORS[o.burnSrc] || BURN_COLORS.misc, size: o.rank ? 12 : 13 });
    }
    if (e.def.boss) onBossDamaged(e);
    if (e.hp <= 0) killEnemy(e, -Math.PI / 2);
    return dmg;
  }
  e.flash = CONFIG.feel.enemyFlash;
  const kb = (o.kb || 0) * (kind === 'attack' && s.crosswind ? s.crosswind : 1) * (1 - (e.def.cfg.kbResist || 0));
  e.kvx += o.kx * kb; e.kvy += o.ky * kb;
  if (e.def.onHit) e.def.onHit(e, o);
  // armored (Kiln shell) hits read dull grey, exposed-core / valve hits read hot amber
  const vm = (e.vuln || 1) * hm, armored = vm < 0.999, exposed = vm > 1.001, tint = e.def.hitTint ? e.def.hitTint(e) : null;   // 0.97.02: the Kiln's valve hits read cyan
  dmgText(e.x + fxRand(-6, 6), sideArtOn(e) ? lerp(profileTopY(e, e.y), e.y, 0.25) : e.y - e.r - 8, absorbed && !dmg ? absorbed : dmg, crit, absorbed && !dmg ? '#8fd8ff' : (kind === 'chain' ? '#fff27a' : crit ? null : tint || (armored ? '#9d97bd' : exposed ? '#ffb347' : null)), exposed ? CONFIG.ui.dmgSizeOpen : armored ? CONFIG.ui.dmgSizeArmor : 0);   // 0.97.58 (HD-042)
  const a = Math.atan2(o.ky, o.kx);
  sparks(e.x - o.kx * e.r * 0.4, e.y - o.ky * e.r * 0.4, a, 0.7, crit ? 14 : 8, crit ? 560 : 400, crit ? '#fff1a8' : tint || (armored ? '#b9b3d6' : exposed ? '#ffd27a' : '#dffcff'), 0.26, crit ? 3 : 2);
  dots(e.x, e.y, 3, 120, e.def.color, 0.35, 2.5);
  Sfx.play(crit ? 'crit' : 'hit');
  shake(o.shake || 0.08);
  if (o.hitstop) hitstop(o.hitstop);
  if (crit) hitstop(0.045);
  // on-hit boon effects
  if (kind === 'attack') {
    if (s.burnOnHit > 0) applyBurn(e, s.burnOnHit, 'searing', s.searDur);
    if (s.fanFlames && e.burn) refreshBurns(e);
    if (s.slowOnHit > 0) applySlow(e, s.slowOnHit, s.frostDur || 2);
    if (s.chainChance > 0 && G.rng.chance(s.chainChance)) chainLightning(e, dmg);
  }
  if (kind === 'special' && s.hoarSlow > 0) applySlow(e, s.hoarSlow, s.hoarDur);   // 0.97.08: Hoarfrost
  if (kind === 'special' && s.cinderBurn > 0) {
    applyBurn(e, s.cinderBurn, 'cinder', s.cinderDur);
    if (s.firebrand) igniteAround(e, s.firebrand, s.cinderBurn, 'cinder', s.cinderDur);
  }
  comboOnHit(e, kind, crit);
  augOnHit(e, kind, crit, dmg, o);
  if (e.def.boss) onBossDamaged(e);
  if (e.hp <= 0) killEnemy(e, a);
  return dmg;
}

// Burn (0.94: stacks). e.burn.src holds one Burn per fire source { dps, t }; the same source only
// refreshes its own Burn (stronger dps wins, timer back to full). burnSum() derives what the rest of the
// game reads: e.burn.dps (total per second), e.burn.n (stacks that count), e.burn.t (longest timer, visuals).
// src: 'searing' | 'wake' | 'cinder' | 'arc' | 'pyre' | 'misc'.
function applyBurn(e, dps, src, dur) {
  if (e.dead || !(dps > 0)) return;
  const B = CONFIG.boons;
  src = src || 'misc'; dur = dur || B.burnDuration;
  if (!e.burn || !e.burn.src) {
    const old = e.burn;
    e.burn = { src: {}, dps: 0, n: 0, t: 0, acc: old ? old.acc || 0 : 0 };
    if (old && old.dps > 0) e.burn.src.misc = { dps: old.dps, t: old.t || B.burnDuration };
    if (!old) for (let i = 0; i < 6; i++) addP({ type: 'cinder', x: e.x + fxRand(-e.r, e.r) * 0.6, y: e.y - e.r * 0.2, vx: fxRand(-60, 60), vy: fxRand(-150, -60), life: fxRand(0.35, 0.6), size: fxRand(1.6, 2.6), drag: 2, grav: -40 });
  }
  const cur = e.burn.src[src];
  if (cur) { cur.dps = Math.max(cur.dps, dps); cur.t = Math.max(cur.t, dur); }
  else {
    e.burn.src[src] = { dps, t: dur };
    if (e.burn.n >= 1) addP({ type: 'cinder', x: e.x, y: e.y - e.r * 0.5, vx: 0, vy: -120, life: 0.5, size: 3, drag: 2, grav: -40 });   // a new stack flares
  }
  burnSum(e.burn);
}
const BURN_COLORS = { searing: '#ff8a3d', wake: '#ffb347', cinder: '#ff6a4a', arc: '#ffd45a', pyre: '#ff9a4a', misc: '#ffa04d' };
function burnRanked(b) {   // [key, stack] strongest first; only the first burnMaxStacks count
  return Object.entries(b.src).sort((x, y) => y[1].dps - x[1].dps).slice(0, CONFIG.boons.burnMaxStacks);
}
function burnSum(b) {
  const B = CONFIG.boons, list = Object.values(b.src).sort((x, y) => y.dps - x.dps).slice(0, B.burnMaxStacks);
  b.dps = list.reduce((sum, x, i) => sum + x.dps * (i ? B.burnStackShare : 1), 0);
  b.n = list.length;
  b.t = Object.values(b.src).reduce((m, x) => Math.max(m, x.t), 0);
}
function refreshBurns(e) {   // Fan the Flames
  if (!e.burn || !e.burn.src) return;
  for (const x of Object.values(e.burn.src)) x.t = Math.max(x.t, CONFIG.boons.burnDuration);
  burnSum(e.burn);
}
function igniteAround(e, r, dps, src, dur) {   // Firebrand: spread an ignite to foes near e
  for (const o of G.enemies) {
    if (o === e || o.dead || o.untargetable || dist2(o.x, o.y, e.x, e.y) > (r + o.r) ** 2) continue;
    applyBurn(o, dps, src, dur);
  }
}
function applySlow(e, pct, dur) {
  if (e.dead) return;
  pct = Math.min(pct, CONFIG.boons.maxSlow);
  if (!e.slow) {
    e.slow = { pct, t: dur };
    for (let i = 0; i < 7; i++) { const a = fxRand(0, TAU), sp = fxRand(80, 190); addP({ type: 'shard', x: e.x + Math.cos(a) * e.r * 0.6, y: e.y + Math.sin(a) * e.r * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: fxRand(0.25, 0.45), size: fxRand(2.5, 4), drag: 6, rot: a }); }
  }
  else { e.slow.pct = Math.max(e.slow.pct, pct); e.slow.t = Math.max(e.slow.t, dur); }
}
function chainLightning(src, dmg) {
  const B = CONFIG.boons;
  const targets = G.enemies.filter(o => o !== src && !o.dead && dist2(o.x, o.y, src.x, src.y) < B.chainRange * B.chainRange)
    .sort((a, b) => dist2(a.x, a.y, src.x, src.y) - dist2(b.x, b.y, src.x, src.y)).slice(0, B.chainTargets + (G.stats.chainExtra || 0));
  let from = src;
  for (const t of targets) {
    addP({ type: 'bolt', x: from.x, y: from.y, x2: t.x, y2: t.y, life: 0.18, seed: Math.random() * 1000 });
    const a = Math.atan2(t.y - from.y, t.x - from.x);
    hitEnemy(t, dmg * B.chainDamage, { kind: 'chain', kx: Math.cos(a), ky: Math.sin(a), kb: 90, shake: 0.03 });
    from = t;
  }
  if (targets.length) Sfx.play('chain');
}

function updateStatuses(e, dt) {
  if (e.slow) {
    e.slow.t -= dt;
    if (Math.random() < dt * 4) addP({ type: 'frostmote', x: e.x + fxRand(-e.r, e.r) * 0.8, y: e.y - e.r * fxRand(0.1, 0.7), vx: fxRand(-10, 10), vy: fxRand(14, 30), life: fxRand(0.6, 1.0), size: fxRand(1.6, 2.4), drag: 0.5 });
    if (e.slow.t <= 0) e.slow = null;
  }
  e.speedMult = e.slow ? 1 - e.slow.pct : 1;
  if (e.burn) {
    const tick = CONFIG.boons.burnTick;
    e.burn.t -= dt; e.burn.acc += dt;
    if (Math.random() < dt * (6 + e.r * 0.25)) addP({ type: 'cinder', x: e.x + fxRand(-e.r, e.r) * 0.6, y: e.y - e.r * fxRand(0.2, 0.8), vx: fxRand(-18, 18), vy: fxRand(-95, -55), life: fxRand(0.45, 0.8), size: fxRand(1.3, 2.3), drag: 0.6, grav: -20, wob: fxRand(0, TAU) });
    if (e.burn.src) {   // 0.95: each stack keeps its own tick clock and deals its own hit (strongest 100%, the rest burnStackShare)
      const ranked = burnRanked(e.burn), counted = new Set(ranked.map(r => r[0])), B = CONFIG.boons;
      for (const k in e.burn.src) { const x = e.burn.src[k]; x.t -= dt; x.acc = counted.has(k) ? (x.acc || 0) + dt : 0; }
      for (let i = 0; i < ranked.length; i++) {
        const [k, x] = ranked[i];
        if (x.acc >= tick) { x.acc -= tick; hitEnemy(e, x.dps * (i ? B.burnStackShare : 1) * tick, { kind: 'burn', burnSrc: k, rank: i }); }
        if (!e.burn || e.dead) return;
      }
      for (const k in e.burn.src) if (e.burn.src[k].t <= 0) delete e.burn.src[k];
      burnSum(e.burn);
    } else if (e.burn.acc >= tick && e.burn.dps > 0) { e.burn.acc -= tick; hitEnemy(e, e.burn.dps * tick, { kind: 'burn' }); }   // legacy shape (tests dress a foe by hand)
    if (e.burn && e.burn.t <= 0) e.burn = null;
  }
}

// 0.97.40 (Maciej, Michał's log): foes drop CONFIG.run.killEmberMult of their Embers (bosses keep theirs), and under
// Horde the extra foes drop nothing (x 1 / (1 + budget)), so a bigger wave is no longer an Ember bonus. The fraction is
// carried between kills (G.emberFrac), never rolled: the run's G.rng draws do not change.
function emberDropValue(e, n) {
  if (e.def.boss) return n;
  if (e.extra) return 0;   // HD-101: called past the chamber's budget (13g)
  let m = CONFIG.run.killEmberMult;
  if (pr('horde')) m /= 1 + pactAt(CONFIG.pact.horde.budget, 'horde');
  G.emberFrac = (G.emberFrac || 0) + n * m;
  const v = Math.floor(G.emberFrac + 1e-9); G.emberFrac -= v;
  return v;
}
function killEnemy(e, ang = 0) {   // 0.97.88 (decision 026): a kill's burst is the player's own, even when a foe's update made it (a burn tick, a blast)
  const f = FX_FOE; FX_FOE = false;
  try { killEnemyFx(e, ang); } finally { FX_FOE = f; }
}
function killEnemyFx(e, ang) {
  if (e.dead) return;
  if (e.def.part) {   // 0.97.04: a boss part (Thornmother roots, pods, petals) breaks: no kill, Embers, heal or on-kill effects
    e.dead = true; G.corpses.push({ e, t: 0, life: 0.32 });
    sparks(e.x, e.y, ang, 1.1, 14, 460, e.def.color, 0.4, 2.5); dots(e.x, e.y, 12, 200, e.def.color, 0.6, 3.5, 60);
    ringFx(e.x, e.y, e.r * 0.6, e.r * 3, 0.32, e.def.color, 4); Sfx.play('kill'); shake(0.18);
    if (!e.withered) RunLog.ev((e.crushed ? 'crushed:' : 'broke:') + e.type);   // 0.97.06
    if (e.def.onDeath && !e.withered) e.def.onDeath(e);
    return;
  }
  e.dead = true; G.kills++; RunLog.kill(e);
  G.corpses.push({ e, t: 0, life: 0.32 });
  G.lastKillX = e.x; G.lastKillY = e.y;
  sparks(e.x, e.y, ang, 1.1, 16, 520, '#ffe6c4', 0.4, 2.5);
  dots(e.x, e.y, 14, 220, e.def.color, 0.6, 3.5, 60);
  smoke(e.x, e.y, 6, 'rgba(40,30,60,0.6)', 14, 60);
  ringFx(e.x, e.y, e.r * 0.6, e.r * 3, 0.32, e.def.color, 4);
  addP({ type: 'dot', x: e.x, y: e.y, vx: 0, vy: -55, life: 0.9, size: 7, color: '#9ff3ff', drag: 0.5 }); // soul wisp
  Sfx.play('kill');
  hitstop(CONFIG.feel.hitstopKill);
  shake(e.r > 20 ? 0.35 : 0.16);
  // embers (meta currency): integer part guaranteed, fraction is a chance
  const em = e.def.cfg.embers || 0;
  const n = Math.floor(em) + (G.rng.chance(em - Math.floor(em)) ? 1 : 0);
  if (n > 0) {
    const a = G.rng.range(0, TAU), sp = G.rng.range(60, 140);
    const v = emberDropValue(e, n);   // 0.97.40: scaled after the draws, so the run's RNG is the same as before
    if (v > 0) G.pickups.push({ kind: 'ember', x: e.x, y: e.y, px: e.x, py: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, value: v });
  }
  const p = G.player;
  if (!e.extra && e.lastKind !== 'ally' && (!e.byAlly || allyKillOk())) {   // 0.97.77: kills by the demon's Special hits: on-kill effects for at most healCap per summon   // 0.97.67 (decision 014): a kill by the summoner's demon drops Embers but heals nothing and triggers no on-kill boon (10b)
  if (G.stats.healOnKill > 0 && p && !p.dead) healPlayer(G.stats.healOnKill * (G.stats.feast && p.hp < p.maxHp * AG().feast.below ? AG().feast.mult : 1), true);
  comboOnKill(e);
  boonOnKill(e);   // 0.97.08: Reaping
  augOnKill(e);
  }
  if (e.def.onDeath) { const was = G.hurtSrc, wf = Calib.foe; G.hurtSrc = foeName(e) + ': death flare'; Calib.foe = null; e.def.onDeath(e); G.hurtSrc = was; Calib.foe = wf; }
  if (e.affixes) affixOnDeath(e);   // 0.97.23: Anointed (Volatile blast)
  if (e.def.boss) {   // the boss falls: everything else crumbles with it
    RunLog.bossDown();
    featBossDown();   // 0.97.50 (decision 009, 07d)
    G.bossDefeatT = 0; G.bossesSlain++; G.bossTimes.push(G.bossTime);
    for (const o of G.enemies) if (o !== e && !o.dead) killEnemy(o, 0);
    G.spawns.length = 0; clearHostiles();
    for (const k of G.pickups) if (k.kind === 'ember') k.vacuum = true;
    for (let i = 0; i < 4; i++) ringFx(e.x, e.y, 20, 160 + i * 90, 0.6 + i * 0.25, i % 2 ? '#ffd2a0' : '#ff4a5e', 10);
    dots(e.x, e.y, 60, 420, '#ff8a5a', 1.4, 5, -30);
    hitstop(0.35); shake(1); Sfx.play('victory');
    banner(e.def.deathBanner[0], e.def.deathBanner[1], 2.6);
  }
}

function healPlayer(amount, quiet = false, gain = false) {   // gain: filling new max HP (max HP door, Vitality, Fortify), not a heal
  const p = G.player;
  if (!gain) amount *= pactHealMult();   // 0.97.23: Drought
  const before = p.hp;
  p.hp = Math.min(p.maxHp, p.hp + amount);
  const got = Math.round(p.hp - before);
  RunLog.healed(p.hp - before);   // 0.97.06
  if (got > 0 && !quiet) {
    G.texts.push({ x: p.x, y: p.y - p.r - 12, vx: 0, vy: -60, life: 0.9, max: 0.9, text: '+' + got, color: '#7dffa0', size: 20 });
    dots(p.x, p.y, 12, 120, '#7dffa0', 0.7, 3, -60);
    Sfx.play('heal');
  }
  return got;
}

// 0.97.74 (decision 017): damage-taken factor from the player's own state (Blade swing armour, Maul wind armour, talents). 1 = none.
function armorNow(p, hit = false) {   // hit = a real hit (talents that spend something on it: Charge Ward, Blood Bond)
  let a = G.variant === 'maul' ? (p.maul || (p.quake && MC().quake.epicentre) ? MC().windArmor : 1) : G.weapon === 'blade' && p.atk && G.variant !== 'rogue' ? talCfg('blade').swingArmor : 1;   // 0.97.74: Epicentre's wind-up has the wind armour
  if (G.tal) a *= talArmor(p, hit);
  return a;
}
function hurtPlayer(dmg, sx, sy) {
  if (G.decoyPass) return decoyHurt(dmg, sx, sy);   // 0.97.65: a foe acting on the rogue's decoy (10b) hit something
  const p = G.player, P = CONFIG.player;
  if (!p || p.dead || G.god || p.invulnT > 0 || p.hurtT > 0) return false;
  let guard = 1;
  if (G.variant) { const g = variantGuard(p, sx, sy); if (g === true) return true; guard = g; }   // 0.97.53: Bastion (10b): a perfect guard / a blocked shot, or chip damage
  if (augBlockHit(p)) return true;   // Glacier Skin
  const armor = armorNow(p, true);   // 0.97.74: one place for every armour rule (swing, wind, talents)   // 0.97.66: the Maul's armour while winding   // 0.97.52 (decision 010): the Blade's swing armour; 0.97.65: not the rogue's daggers
  if (armor < 1) RunLog.ev('armored');
  const raw = dmg;
  dmg = Math.max(1, Math.round(dmg * G.stats.dmgTakenMult * biomeDef().enemyDmgMult * pactDmgMult() * ledMult * armor * guard));   // 0.97.23: Hard Hits
  const hpBefore = p.hp;
  p.hp -= dmg; p.hurtT = P.hurtInvuln; p.hpLagDelay = 0.35;
  if (G.tal) talAfterHurt(p, dmg);   // 0.97.74: Blood Bond (10c)
  RunLog.hit(dmg);
  if (p.hidden > 0) { RunLog.ev('hurtHidden'); endVanish(p, false); }   // 0.97.65: taking damage ends the vanish (10b)
  Calib.hurt(dmg, armor < 1 ? Math.max(1, Math.round(raw * G.stats.dmgTakenMult * biomeDef().enemyDmgMult * pactDmgMult() * guard)) : dmg, hurtByShot ? 'shot' : G.noParry ? 'ground' : 'blow');   // 0.97.56: log only (07g)
  let kx = p.x - sx, ky = p.y - sy; const l = Math.hypot(kx, ky) || 1; kx /= l; ky /= l;
  const kbk = guard < 1 ? CONFIG.variants.bastion.kbMult : 1;
  p.kvx += kx * P.hurtKnockback * kbk; p.kvy += ky * P.hurtKnockback * kbk;
  G.hurtFlash = 1;
  dmgText(p.x, p.y - p.r - 10, dmg, false, '#ff5a6e');
  sparks(p.x, p.y, Math.atan2(ky, kx), 0.9, 12, 380, '#ff7088', 0.35, 2.5);
  Sfx.play('hurt');
  shake(0.45);
  hitstop(CONFIG.feel.hitstopHurt);
  augAfterHurt(p, hpBefore);
  if (p.hp <= 0) playerDie();
  else comboOnHurt(p);
  return true;
}

function playerDie() {
  const p = G.player;
  if (G.revivesLeft > 0) {   // Second Chance
    G.revivesLeft--;
    RunLog.revive();
    p.hp = Math.round(p.maxHp * CONFIG.meta.reviveHpPct); p.hpLag = p.hp;
    p.hurtT = CONFIG.meta.reviveInvuln; p.dead = false;
    clearHostiles(false);
    for (const e of G.enemies) { const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; if (!e.def.boss) { e.kvx += dx / l * 600; e.kvy += dy / l * 600; } }
    ringFx(p.x, p.y, 10, 220, 0.6, '#ffd66e', 10); dots(p.x, p.y, 30, 260, '#ffe9a0', 0.9, 4, -40);
    banner('Second Chance', G.revivesLeft ? 'One more remains' : 'No more second chances', 1.6);
    Sfx.play('revive'); shake(0.5);
    return;
  }
  p.hp = 0; p.dead = true; p.atk = null; p.spec = null; p.dash = null;
  G.state = 'dead'; G.deathT = 0;
  bankRun(false);
  G.summary = makeSummary(false);
  dots(p.x, p.y, 40, 260, '#7ff0ff', 1.1, 4, -40);
  ringFx(p.x, p.y, 10, 160, 0.7, '#7ff0ff', 6);
  Sfx.play('death');
  shake(0.8); hitstop(0.22);
}

