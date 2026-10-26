// =====================================================================================
// §9c COMBO BOONS — offered only once you own one boon from each of two lists.
// Their numbers live in CONFIG.boons.combo; the hooks below are called from combat code.
// =====================================================================================
const CB = () => CONFIG.boons.combo;
const COMBO_BOONS = [
  { id: 'thermal_shock', name: 'Thermal Shock', fam: 'ember', fam2: 'rime', slot: 'Combo', flavor: 'Fire and frost do not share a body.',
    combo: [['searing_edge', 'blazing_wake', 'cinder_burst'], ['frostbite', 'glacial_step', 'hoarfrost']],
    desc: () => `Damaging a foe that is both Burning and slowed shatters it: ${CB().thermalShock.damage} damage within ${meters(CB().thermalShock.radius)} (each foe once per ${CB().thermalShock.cooldown} s).`,
    apply: s => { s.thermalShock = 1; } },
  { id: 'arc_furnace', name: 'Arc Furnace', fam: 'ember', fam2: 'volt', slot: 'Combo', flavor: 'Every spark finds kindling.',
    combo: [['searing_edge', 'cinder_burst', 'kindled_spirit'], ['static_strike', 'live_wire']],
    desc: () => `Crits and chain lightning apply Burn: ${CB().arcFurnace.burn} per second.`,
    apply: s => { s.arcFurnace = 1; } },
  { id: 'superconductor', name: 'Superconductor', fam: 'rime', fam2: 'volt', slot: 'Combo', flavor: 'Cold makes the current run true.',
    combo: [['frostbite', 'glacial_step', 'brittle', 'hoarfrost'], ['static_strike', 'live_wire', 'dash_strike']],
    desc: () => `+${Math.round(CB().superconductor.crit * 100)}% crit chance against slowed foes. Chain lightning slows by ${Math.round(CB().superconductor.slow * 100)}%.`,
    apply: s => { s.slowCrit += CB().superconductor.crit; s.chainSlow = 1; } },
  { id: 'frozen_heart', name: 'Frozen Heart', fam: 'rime', fam2: 'general', slot: 'Combo', flavor: 'Strike it, and the cold strikes back.',
    combo: [['ice_ward'], ['vitality', 'bloodletting', 'last_stand', 'reaping', 'soul_drain']],
    desc: () => `Taking damage: a frost nova slows foes by ${Math.round(CB().frozenHeart.slow * 100)}% and knocks them back. You stay untouchable ${num(CB().frozenHeart.iframes)} s longer. Once per ${CB().frozenHeart.cooldown} s.`,
    apply: s => { s.frozenHeart = 1; } },
  { id: 'slipstream', name: 'Slipstream', fam: 'volt', fam2: 'zephyr', slot: 'Combo', flavor: 'Ride the bolt you threw.',
    combo: [['dash_strike'], ['second_wind', 'featherlight', 'fleet_foot', 'updraft']],
    desc: () => `Dash Strike deals +${Math.round((CB().slipstream.damageMult - 1) * 100)}% damage, and striking a foe refunds half a dash charge (once per dash).`,
    apply: s => { s.slipstream = 1; } },
  { id: 'bloodrush', name: 'Bloodrush', fam: 'zephyr', fam2: 'general', slot: 'Combo', flavor: 'Each fall quickens the next.',
    combo: [['gale_force', 'fleet_foot', 'updraft'], ['bloodletting', 'heavy_hand', 'last_stand', 'reaping', 'soul_drain']],
    desc: () => `Each kill: +${Math.round(CB().bloodrush.atk * 100)}% attack speed and +${Math.round(CB().bloodrush.move * 100)}% move speed for ${CB().bloodrush.duration} s, stacking up to ${CB().bloodrush.maxStacks} times.`,
    apply: s => { s.bloodrush = 1; } },
  { id: 'funeral_pyre', name: 'Funeral Pyre', fam: 'ember', fam2: 'general', slot: 'Combo', flavor: 'Nothing burns alone.',
    combo: [['searing_edge', 'blazing_wake', 'cinder_burst'], ['bloodletting', 'last_stand', 'vitality', 'reaping', 'soul_drain']],
    desc: () => `Burning foes explode when they die: ${CB().funeralPyre.damage} damage within ${meters(CB().funeralPyre.radius)}, and the blast sets them Burning.`,
    apply: s => { s.funeralPyre = 1; } },
];

for (const b of COMBO_BOONS) { BOONS.push(b); BOON_BY_ID[b.id] = b; }   // offered only via rollOffers' combo slot

function comboReady(b, taken) { return b.combo.every(list => list.some(id => taken.has(id))); }
// combos that taking boon `id` would make available (shown as a hint on the boon card)
function comboUnlocks(id) {
  const taken = new Set(G.boons.map(b => b.id)), after = new Set(taken); after.add(id);
  return COMBO_BOONS.filter(c => !taken.has(c.id) && !comboReady(c, taken) && comboReady(c, after));
}

// --- run-time helpers ------------------------------------------------------------------------
function rushStacks() { const p = G.player; return p && p.rushT > 0 ? p.rush : 0; }
function atkSpeedNow() { return G.stats.atkSpeed * (1 + rushStacks() * CB().bloodrush.atk) * augAtkMult(); }   // 0.95: Rhythm, Adrenaline
function moveMultNow() { return G.stats.moveMult * (1 + rushStacks() * CB().bloodrush.move) * augMoveMult() * (G.player && G.player.hidden > 0 ? RG().vanish.moveMult : 1) * (G.player && G.player.boostT > 0 ? G.player.boost : 1); }   // 0.97.74: talent copy; Stormrunner / Fleet Glyphs boost (10c)   // 0.95: Tailwind, Adrenaline; 0.97.65: the rogue's shadow

function comboBlast(x, y, r, dmg, color, burn) {   // shared by Thermal Shock and Funeral Pyre
  ringFx(x, y, 8, r, 0.32, color, 6);
  sparks(x, y, 0, TAU, 18, 380, color, 0.35, 2.5);
  shake(0.18);
  for (const o of G.enemies.slice()) {
    if (o.dead || o.untargetable || dist2(o.x, o.y, x, y) > (r + o.r) ** 2) continue;
    const a = Math.atan2(o.y - y, o.x - x);
    hitEnemy(o, dmg, { kind: 'combo', kx: Math.cos(a), ky: Math.sin(a), kb: 160, shake: 0.05 });
    if (burn && !o.dead) applyBurn(o, burn, 'pyre');
  }
}

// after a non-burn hit lands on e (from hitEnemy)
function comboOnHit(e, kind, crit) {
  const s = G.stats, C = CB();
  if (kind === 'combo') return;
  if (e.hp > 0) {
    if (s.arcFurnace && (crit || kind === 'chain')) applyBurn(e, C.arcFurnace.burn, 'arc');   // 0.94: own Burn stack (was max with Searing Edge)
    if (s.chainSlow && kind === 'chain') applySlow(e, C.superconductor.slow, C.superconductor.slowDuration);
  }
  if (s.thermalShock && e.burn && e.slow && G.time >= (e.shockAt || 0)) {
    e.shockAt = G.time + C.thermalShock.cooldown;
    Sfx.play('clang');
    comboBlast(e.x, e.y, C.thermalShock.radius, C.thermalShock.damage, '#bfe9ff', 0);
  }
}
// when e dies (from killEnemy)
function comboOnKill(e) {
  const s = G.stats, C = CB(), p = G.player;
  if (s.bloodrush && p && !p.dead) { p.rush = Math.min(C.bloodrush.maxStacks, rushStacks() + 1); p.rushT = C.bloodrush.duration; }
  if (s.funeralPyre && e.burn && !e.def.boss) {
    Sfx.play('boom');
    comboBlast(e.x, e.y, C.funeralPyre.radius, C.funeralPyre.damage, '#ff9a4a', C.funeralPyre.burn);   // 0.94: own Burn stack
  }
}
// after the player takes a hit and survives (from hurtPlayer)
function comboOnHurt(p) {
  const s = G.stats, C = CB().frozenHeart;
  if (!s.frozenHeart || G.time < (p.frozenHeartAt || 0)) return;
  p.frozenHeartAt = G.time + C.cooldown;
  p.hurtT += C.iframes;
  ringFx(p.x, p.y, 10, C.radius, 0.4, '#9fe8ff', 7);
  addP({ type: 'frostnova', x: p.x, y: p.y, R: C.radius, life: 0.55, seed: fxRand(0, TAU) });
  Sfx.play('nova');
  for (const o of G.enemies) {
    if (o.dead || dist2(o.x, o.y, p.x, p.y) > (C.radius + o.r) ** 2) continue;
    applySlow(o, C.slow, C.slowDuration);
    const dx = o.x - p.x, dy = o.y - p.y, l = Math.hypot(dx, dy) || 1, k = C.knockback * (1 - (o.def.cfg.kbResist || 0));
    o.kvx += dx / l * k; o.kvy += dy / l * k;
  }
}
// Dash Strike connected during this dash (from dashEffects)
function comboOnDashStrike(p, d) {
  if (!G.stats.slipstream || d.refunded) return;
  d.refunded = true;
  if (p.dashCharges >= p.maxDashCharges) return;
  const full = CONFIG.dash.recharge * G.stats.dashRechargeMult;
  p.dashRechargeT += full * CB().slipstream.refund;
  if (p.dashRechargeT >= full) { p.dashCharges++; p.dashRechargeT -= full; Sfx.play('recharge'); }
}
