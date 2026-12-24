// =====================================================================================
// §9b BOONS — definitions, rarity, offers, stats recalculation
// =====================================================================================
const FAMILIES = {
  ember: { name: 'Ember', color: '#ff8a3d', rgb: '255,138,61' },
  rime: { name: 'Rime', color: '#8fd8ff', rgb: '143,216,255' },
  volt: { name: 'Volt', color: '#ffe14d', rgb: '255,225,77' },
  zephyr: { name: 'Zephyr', color: '#7dffb0', rgb: '125,255,176' },
  general: { name: 'Wraith', color: '#d9cfff', rgb: '217,207,255' },
};
const pct = v => Math.round(v * 100) + '%';
const num = v => (Math.round(v * 100) / 100).toString();   // 0.97.14: two decimals (0.15 s showed as 0.2)
const meters = px => (Math.round(px / CONFIG.ui.pxPerMeter * 10) / 10) + ' m';   // 0.97.55 (Maciej: no px on cards): a size in metres, one decimal
const PV = () => CONFIG.boons.passive;   // 0.97.16: Passive values (build C)
// Bloodletting heals a whole number per rarity (CONFIG.boons.bloodletting); m is the rarity mult (an upgrade's gain passes the difference)
const bloodHeal = m => { const R = CONFIG.boons.rarities, i = R.findIndex(r => Math.abs(r.mult - m) < 1e-6); return i >= 0 && i < 3 ? CONFIG.boons.bloodletting[i] : Math.round(CONFIG.boons.bloodletting[0] * m); };
// Each boon: m = rarity multiplier (1.0 / 1.6 / 2.2). apply(stats, m) mutates the stat block.
// 0.97.63 (decision 013): boons whose scaled value was a fraction (or rounded on the card) read a value per rarity instead of the multiplier
const tierIx = m => m >= 2.1 ? 2 : m >= 1.5 ? 1 : 0;
const tier = (k, m) => CONFIG.boons.tiers[k][tierIx(m)];
const BOONS = [
  // Ember
  { id: 'searing_edge', name: 'Searing Edge', fam: 'ember', slot: 'Attack', flavor: 'The blade remembers the pyre.',
    desc: m => `Attacks apply Burn: ${num(tier('searing', m))} per second for 3 s (stacks with other Burns).`, apply: (s, m) => { s.burnOnHit = Math.max(s.burnOnHit, tier('searing', m)); } },
  { id: 'blazing_wake', name: 'Blazing Wake', fam: 'ember', slot: 'Dash', flavor: 'Every step a smouldering grave.',
    desc: m => `Dash leaves a fire trail for 2 s. Foes in it Burn: ${num(tier('wake', m))} per second (stacks with other Burns).`, apply: (s, m) => { s.wakeDps = tier('wake', m); } },
  { id: 'cinder_burst', name: 'Cinder Burst', fam: 'ember', slot: 'Special', flavor: 'Ash first, questions never.',
    desc: m => `Special deals +${pct(0.3 * m)} damage and applies Burn: 5 per second (stacks with other Burns).`, apply: (s, m) => { s.specDmg *= 1 + 0.3 * m; s.cinderBurn = Math.max(s.cinderBurn, 5); } },
  { id: 'kindled_spirit', name: 'Kindled Spirit', fam: 'ember', slot: 'Passive', flavor: 'Feed on what already burns.',
    desc: m => `+${pct(tier('kindled', m))} damage to Burning foes.`, apply: (s, m) => { s.vsBurning += tier('kindled', m); } },
  // Rime
  { id: 'frostbite', name: 'Frostbite', fam: 'rime', slot: 'Attack', flavor: 'Cold that bites to the marrow.',
    desc: m => `Attacks slow foes by ${pct(Math.min(0.25 * m, CONFIG.boons.maxSlow))} for 2 s.`, apply: (s, m) => { s.slowOnHit = Math.max(s.slowOnHit, 0.25 * m); } },
  { id: 'glacial_step', name: 'Glacial Step', fam: 'rime', slot: 'Dash', flavor: 'Where you land, winter follows.',
    desc: m => `Dash ends in a frost nova that slows nearby foes by 40% for ${num(tier('novaSlowDur', m))} s.`, apply: (s, m) => { s.novaSlowDur = Math.max(s.novaSlowDur, tier('novaSlowDur', m)); } },
  { id: 'brittle', name: 'Brittle', fam: 'rime', slot: 'Passive', flavor: 'Frozen things shatter.',
    desc: m => `Slowed foes take +${pct(PV().brittle * m)} damage.`, apply: (s, m) => { s.vsSlowed += PV().brittle * m; } },
  { id: 'hoarfrost', name: 'Hoarfrost', fam: 'rime', slot: 'Special', flavor: 'Let the cold do the waiting.',   // 0.97.08
    desc: m => `Special slows foes by ${pct(CONFIG.boons.hoarfrost.slow)} for ${num(CONFIG.boons.hoarfrost.duration * m)} s.`, apply: (s, m) => { s.hoarSlow = Math.max(s.hoarSlow, CONFIG.boons.hoarfrost.slow); s.hoarDur = Math.max(s.hoarDur, CONFIG.boons.hoarfrost.duration * m); } },
  { id: 'ice_ward', name: 'Ice Ward', fam: 'rime', slot: 'Passive', flavor: 'A shell of rime over the soul.',
    desc: m => `Take ${pct(tier('iceWard', m))} less damage.`, apply: (s, m) => { s.dmgTakenMult *= 1 - tier('iceWard', m); } },
  // Volt
  { id: 'static_strike', name: 'Static Strike', fam: 'volt', slot: 'Attack', flavor: 'The storm wants company.',
    desc: m => `Attacks have a ${pct(0.2 * m)} chance to set off chain lightning (jumps to 2 nearby foes, 50% damage).`, apply: (s, m) => { s.chainChance = Math.max(s.chainChance, 0.2 * m); } },
  { id: 'overcharge', name: 'Overcharge', fam: 'volt', slot: 'Special', flavor: 'Too much power, too little patience.',
    desc: m => `Special cooldown −${pct(0.25 * m)}.`, apply: (s, m) => { s.specCdMult *= 1 - 0.25 * m; } },
  { id: 'dash_strike', name: 'Dash Strike', fam: 'volt', slot: 'Dash', flavor: 'Pass through them like a spark.',
    desc: m => `Dash deals ${num(15 * m)} damage to foes you pass through.`, apply: (s, m) => { s.dashStrike = Math.max(s.dashStrike, 15 * m); } },
  { id: 'live_wire', name: 'Live Wire', fam: 'volt', slot: 'Passive', flavor: 'Every nerve a lightning rod.',
    desc: m => `+${pct(tier('liveWire', m))} crit chance (crits deal ×2).`, apply: (s, m) => { s.critChance += tier('liveWire', m); } },
  // Zephyr
  { id: 'fleet_foot', name: 'Fleet Foot', fam: 'zephyr', slot: 'Passive', flavor: 'The wind has no grave.',
    desc: m => `+${pct(tier('fleetFoot', m))} move speed.`, apply: (s, m) => { s.moveMult *= 1 + tier('fleetFoot', m); } },
  { id: 'second_wind', name: 'Second Wind', fam: 'zephyr', slot: 'Passive', flavor: 'One more breath. Always one more.',   // 0.97.08: Passive (a plain stat), was Dash
    desc: m => `+1 dash charge.` + (tier('secondWindRecharge', m) > 0 ? ` Dash recharge −${pct(tier('secondWindRecharge', m))}.` : ''), apply: (s, m) => { s.dashCharges += 1; s.dashRechargeMult *= 1 - tier('secondWindRecharge', m); } },
  { id: 'gale_force', name: 'Gale Force', fam: 'zephyr', slot: 'Attack', flavor: 'Strike like the gust, gone like it.',
    desc: m => `+${pct(0.2 * m)} attack speed.`, apply: (s, m) => { s.atkSpeed *= 1 + 0.2 * m; } },
  { id: 'updraft', name: 'Updraft', fam: 'zephyr', slot: 'Special', flavor: 'Ride the blast out.',   // 0.97.08
    desc: m => `Special refills ${CONFIG.boons.updraft.charges} dash charge and gives +${pct(CONFIG.boons.updraft.move * m)} move speed for ${num(CONFIG.boons.updraft.duration)} s.`, apply: (s, m) => { s.updraft = Math.max(s.updraft, CONFIG.boons.updraft.move * m); } },
  { id: 'featherlight', name: 'Featherlight', fam: 'zephyr', slot: 'Dash', flavor: 'Weightless, untouchable.',
    desc: m => `+${pct(0.25 * m)} dash distance, and your dash keeps you untouchable ${num(tier('featherInvuln', m))} s longer.`, apply: (s, m) => { s.dashDistMult *= 1 + 0.25 * m; s.dashInvulnBonus += tier('featherInvuln', m); } },
  // General
  { id: 'vitality', name: 'Vitality', fam: 'general', slot: 'Passive', flavor: 'Borrowed breath, but breath.',
    desc: m => `+${Math.round(PV().vitality * m)} max HP (and heal that much).`, apply: (s, m) => { s.maxHpBonus += Math.round(PV().vitality * m); }, onTake: m => healPlayer(Math.round(PV().vitality * m), false, true) },
  { id: 'bloodletting', name: 'Bloodletting', fam: 'general', slot: 'Passive', flavor: 'Their loss, your gain.',
    desc: m => `Heal ${bloodHeal(m)} HP per kill.`, apply: (s, m) => { s.healOnKill += bloodHeal(m); } },
  { id: 'heavy_hand', name: 'Heavy Hand', fam: 'general', slot: 'Attack', flavor: 'Hit once. Hit hard.',
    desc: m => `+${pct(0.25 * m)} attack damage.`, apply: (s, m) => { s.atkDmg *= 1 + 0.25 * m; } },
  { id: 'reaping', name: 'Reaping', fam: 'general', slot: 'Special', flavor: 'What falls is gathered.',   // 0.97.08
    desc: m => `Special deals +${pct(CONFIG.boons.reaping.dmg * m)} damage. Each foe it kills heals you ${Math.round(CONFIG.boons.reaping.heal * m)} HP.`, apply: (s, m) => { s.specDmg *= 1 + CONFIG.boons.reaping.dmg * m; s.reapHeal = Math.max(s.reapHeal, Math.round(CONFIG.boons.reaping.heal * m)); } },
  { id: 'soul_drain', name: 'Soul Drain', fam: 'general', slot: 'Dash', flavor: 'Pass through. Take a little.',   // 0.97.08
    desc: m => `Dash drains foes you pass through: ${num(tier('soulDrain', m))} damage and +${CONFIG.boons.soulDrain.heal} HP each (up to ${CONFIG.boons.soulDrain.maxHeals} per dash).`, apply: (s, m) => { s.soulDrain = Math.max(s.soulDrain, tier('soulDrain', m)); } },
  { id: 'last_stand', name: 'Last Stand', fam: 'general', slot: 'Passive', flavor: 'Nearly gone is not gone.',
    desc: m => `+${pct(PV().lastStand * m)} damage while below ${pct(CONFIG.boons.lastStandHp)} HP.`, apply: (s, m) => { s.lastStand += PV().lastStand * m; } },
];
const BOON_BY_ID = Object.fromEntries(BOONS.map(b => [b.id, b]));

function baseStats() {
  return {
    atkDmg: 1, specDmg: 1, critChance: CONFIG.player.critChance, moveMult: 1,
    dashCharges: CONFIG.dash.charges, dashDistMult: 1, dashInvulnBonus: 0, dashRechargeMult: 1,
    atkSpeed: 1, specCdMult: 1, dmgTakenMult: 1, healOnKill: 0, maxHpBonus: 0,
    burnOnHit: 0, slowOnHit: 0, chainChance: 0, dashStrike: 0, wakeDps: 0, novaSlowDur: 0, cinderBurn: 0,
    vsBurning: 0, vsSlowed: 0, lastStand: 0,
    hoarSlow: 0, hoarDur: 0, updraft: 0, reapHeal: 0, soulDrain: 0,   // 0.97.08 slot boons
    coldSnap: 0, glacialEdge: 0, cyclone: 0, tailspin: 0, execution: 0, grimHarvest: 0, wraithwalk: 0, hollowMark: 0,   // their augments
    searDur: 0, wildfire: 0, wakeLife: 0, wakeR: 0, flareStep: 0, cinderDur: 0, firebrand: 0, stoke: 0, fanFlames: 0,   // augments (09d)
    frostDur: 0, rimeShards: 0, novaR: 0, shatterstep: 0, permafrost: 0, fractureBonus: 0, glacierSkin: 0, chillAura: 0,
    chainExtra: 0, surge: 0, discharge: 0, feedback: 0, staticTrail: 0, dashStrikePad: 0, critBonus: 0, sparkGap: 0,
    tailwind: 0, windrunner: 0, gust: 0, catchBreath: 0, crosswind: 0, rhythm: 0, phaseStep: 0, lightfoot: 0,
    fortify: 0, mend: 0, feast: 0, leech: 0, sunder: 0, shockwave: 0, defiance: 0, adrenaline: 0,
    slowCrit: 0, chainSlow: 0, thermalShock: 0, arcFurnace: 0, frozenHeart: 0, slipstream: 0, bloodrush: 0, funeralPyre: 0,   // combos
  };
}
function recalcStats() {
  const s = baseStats();
  for (const b of G.boons) BOON_BY_ID[b.id].apply(s, b.mult);
  applyAugments(s);
  s.specCdMult = Math.max(0.35, s.specCdMult);
  s.moveMult *= G.metaMove || 1;
  s.dashRechargeMult *= G.metaDashRecharge || 1;
  G.stats = s;
  const p = G.player;
  if (p) {
    const newMax = CONFIG.player.maxHp + s.maxHpBonus + (G.metaHp || 0) + (G.bonusMaxHp || 0);
    p.maxHp = newMax; p.hp = Math.min(p.hp, newMax);
    if (s.dashCharges > p.maxDashCharges) p.dashCharges += s.dashCharges - p.maxDashCharges;
    p.maxDashCharges = s.dashCharges;
    p.dashCharges = Math.min(p.dashCharges, p.maxDashCharges);
  }
}

function rarityWeights() {
  const B = CONFIG.boons, depth = pr('scarce') ? 0 : Math.max(0, G.combatCleared);   // 0.97.23: Scarce Gifts keeps rarity flat
  const rare = B.rarities[1].weight + B.rareGainPerChamber * depth;
  const epic = B.rarities[2].weight + B.epicGainPerChamber * depth;
  if (G.room && G.room.risk) return [[1, rare], [2, epic]];   // 13i: a risk door's boons start at Rare
  const common = Math.max(10, 100 - rare - epic);
  return [[0, common], [1, rare], [2, epic]];
}
// 0.97.08 slots: Attack / Special / Dash hold one boon each (CONFIG.boons.slots); Passive and Combo are unlimited.
const isSlotted = id => CONFIG.boons.slots.includes(BOON_BY_ID[id].slot);
const ownedInSlot = slot => G.boons.find(b => BOON_BY_ID[b.id].slot === slot) || null;
// A new boon for a full slot replaces the owned one: the card shows it, and it keeps the higher rarity.
// 0.97.16 (build C): it also gets as many augments of its own as the old one had (rolled now, shown on the card).
function markReplace(card) {
  const def = BOON_BY_ID[card.id];
  if (card.upgrade !== undefined || card.aug || def.combo || !isSlotted(card.id)) return card;
  const old = ownedInSlot(def.slot);
  if (!old || old.id === card.id) return card;
  card.replaces = old.id;
  if (old.rarity > card.rarity) { card.rarity = old.rarity; card.mult = CONFIG.boons.rarities[old.rarity].mult; }
  const n = (old.augs || []).length;
  if (n) {
    const opts = augsFor(card.id).filter(augFits), carry = [];
    while (carry.length < n && opts.length) carry.push(opts.splice(Math.floor(G.rng.next() * opts.length), 1)[0].id);
    card.carry = carry;
  }
  return card;
}
const rolledBoon = b => { const r = G.rng.weighted(rarityWeights()); return markReplace({ id: b.id, rarity: r, mult: CONFIG.boons.rarities[r].mult }); };
// 0.97.16: a card for the empty places of a thin pool: a rarity upgrade or an augment (no chance roll), or null
function fillCard(picks, exclude) {
  const RR = CONFIG.boons.rarities;
  const ups = G.boons.filter(o => o.rarity < CONFIG.boons.upgradeMax && !BOON_BY_ID[o.id].combo && !exclude.includes(o.id) && !picks.some(c => c.id === o.id && (c.upgrade !== undefined || c.aug)));
  const aug = rollAugment(exclude.concat(picks.filter(c => c.aug).map(c => c.aug)), true);
  const kinds = (ups.length ? ['up'] : []).concat(aug ? ['aug'] : []);
  if (!kinds.length) return null;
  if (kinds[Math.floor(G.rng.next() * kinds.length)] === 'up') {
    const o = ups[Math.floor(G.rng.next() * ups.length)];
    return { id: o.id, rarity: o.rarity + 1, mult: RR[o.rarity + 1].mult, upgrade: o.rarity, fill: true };
  }
  const own = G.boons.find(b => b.id === aug.boon);
  return { id: own.id, rarity: own.rarity, mult: own.mult, aug: aug.id, fill: true };
}
// 0.97.72 (HD-026): owned boons that can still rise one rarity step (an upgrade door needs CONFIG.boons.doors.minOwned of them)
const upgradableOwned = () => G.boons.filter(o => !BOON_BY_ID[o.id].combo && o.rarity < 2);
// 0.97.72 (HD-026): the upgrade door's offer: up to 3 different owned boons, each as an upgrade (one rarity step, Rare -> Epic too) or an augment
// (an even pick when both fit). On a reroll the boons on screen go last, so a small build still fills the screen. No combos, no new boons.
function rollUpgradeOffer(exclude = []) {
  const RR = CONFIG.boons.rarities, opts = [];
  for (const b of G.boons) {
    if (BOON_BY_ID[b.id].combo) continue;
    const augs = augsFor(b.id).filter(a => !(b.augs || []).includes(a.id) && !exclude.includes(a.id) && augFits(a));
    if (b.rarity < 2 || augs.length) opts.push({ b, augs, seen: exclude.includes(b.id) });
  }
  const pool = opts.filter(o => !o.seen), back = opts.filter(o => o.seen), picks = [];
  while (picks.length < 3 && (pool.length || back.length)) {
    const src = pool.length ? pool : back, o = src.splice(Math.floor(G.rng.next() * src.length), 1)[0], b = o.b;
    const up = b.rarity < 2 && (!o.augs.length || G.rng.chance(0.5));
    if (up) picks.push({ id: b.id, rarity: b.rarity + 1, mult: RR[b.rarity + 1].mult, upgrade: b.rarity });
    else picks.push({ id: b.id, rarity: b.rarity, mult: b.mult, aug: o.augs[Math.floor(G.rng.next() * o.augs.length)].id });
  }
  return picks;
}
function rollOffers(exclude = [], door) {
  const D = CONFIG.boons.doors;
  if (D.on && door === 'upgrade') return rollUpgradeOffer(exclude);
  const taken = new Set(G.boons.map(b => b.id)), cd = G.boonCd || {};
  // fresh: not owned, not on this screen (reroll), not sitting out after being turned down (0.97.16)
  const ban = G.banished || [];   // 0.97.29: Exile
  const pool = BOONS.filter(b => !b.combo && !taken.has(b.id) && !exclude.includes(b.id) && !(cd[b.id] > 0) && !ban.includes(b.id));
  let picks = [];
  const bag = pool.slice();
  while (picks.length < 3 && bag.length) picks.push(rolledBoon(bag.splice(Math.floor(G.rng.next() * bag.length), 1)[0]));
  // 0.97.13 (Maciej): at most CONFIG.boons.maxReplaceCards REPLACES cards per offer; the extra ones are swapped for boons
  // that keep your slots (Passives, empty slots) while the pool has any left, else set aside (0.97.16)
  // 0.97.22 (Maciej): an offer shows its REPLACES card only with CONFIG.boons.replaceChance (rolled only when there is one; 1 since 0.97.24)
  // 0.97.24 (Maciej): a slot whose swaps were turned down slotRejectLimit times takes no swaps for slotCooldown offers (G.slotCd)
  const alt = bag.filter(b => !isSlotted(b.id) || !ownedInSlot(b.slot)), spare = [], slotCd = G.slotCd || {};
  const paused = c => slotCd[BOON_BY_ID[c.id].slot] > 0;
  if (picks.some(c => c.replaces && paused(c))) RunLog.ev('swapPaused');
  const repMax = picks.some(c => c.replaces && !paused(c)) && !G.rng.chance(CONFIG.boons.replaceChance) ? 0 : CONFIG.boons.maxReplaceCards;
  if (repMax === 0) RunLog.ev('swapHidden');
  for (let i = picks.length - 1, seen = 0; i >= 0; i--) {
    if (!picks[i].replaces) continue;
    if (!paused(picks[i]) && ++seen <= repMax) continue;
    if (alt.length) picks[i] = rolledBoon(alt.splice(Math.floor(G.rng.next() * alt.length), 1)[0]);
    else spare.push(picks.splice(i, 1)[0]);
  }
  // 0.97.16 thin pool: upgrades / augments first, then the set-aside REPLACES cards, then boons sitting out
  while (picks.length < 3) {
    const f = fillCard(picks, exclude);
    if (f) { picks.push(f); continue; }
    if (spare.length) { picks.push(spare.pop()); continue; }
    const rest = BOONS.filter(b => !b.combo && !taken.has(b.id) && !picks.some(c => c.id === b.id) && !ban.includes(b.id));
    if (!rest.length) break;
    const last = rolledBoon(rest[Math.floor(G.rng.next() * rest.length)]); last.fill = true; picks.push(last);
  }
  if (!picks.length) return picks;
  // the chance rolls below never land on a fill card, and never repeat a boon / augment already on the screen
  const free = avoid => { const ix = picks.map((c, i) => i).filter(i => !picks[i].fill && !avoid.includes(i)); return ix.length ? ix[Math.floor(G.rng.next() * ix.length)] : -1; };
  // a boon you already own (below CONFIG.boons.upgradeMax: Common since 0.97.22) may come back as an upgrade: one rarity step up
  const RR = CONFIG.boons.rarities;
  const upgradable = G.boons.filter(o => o.rarity < CONFIG.boons.upgradeMax && !exclude.includes(o.id) && !picks.some(c => c.id === o.id && c.upgrade !== undefined));
  let upSlot = -1;
  let upO = null;
  if (upgradable.length && G.rng.chance(D.on ? D.newUpgradeChance : CONFIG.boons.upgradeChance)) upO = upgradable[Math.floor(G.rng.next() * upgradable.length)];
  else if (!D.on && CONFIG.boons.epicUpgradeChance > 0) {   // 0.97.72: with the door split, Epic comes from upgrade doors only   // 0.97.24 (Maciej): Rare -> Epic with its own, lower chance (never from a thin-pool fill)
    const rares = G.boons.filter(o => o.rarity === 1 && !exclude.includes(o.id) && !picks.some(c => c.id === o.id && c.upgrade !== undefined));
    if (rares.length && G.rng.chance(CONFIG.boons.epicUpgradeChance)) upO = rares[Math.floor(G.rng.next() * rares.length)];
  }
  if (upO) {
    const o = upO;
    upSlot = free([]);
    if (upSlot >= 0) picks[upSlot] = { id: o.id, rarity: o.rarity + 1, mult: RR[o.rarity + 1].mult, upgrade: o.rarity };
  }
  // 0.94: an augment for a boon you own may take another slot
  let augSlot = -1;
  const aug = rollAugment(exclude.concat(picks.filter(c => c.aug).map(c => c.aug)), false, D.on ? D.newAugChance : CONFIG.boons.augmentChance);
  if (aug) {
    const own = G.boons.find(b => b.id === aug.boon);
    augSlot = free([upSlot]);
    if (augSlot >= 0) picks[augSlot] = { id: own.id, rarity: own.rarity, mult: own.mult, aug: aug.id };
  }
  // a combo you qualify for may take one of the other slots (a fill card too: a combo is new)
  const ready = BOONS.filter(b => b.combo && !taken.has(b.id) && !exclude.includes(b.id) && comboReady(b, taken));
  if (ready.length && G.rng.chance(CONFIG.boons.comboChance)) {
    const c = ready[Math.floor(G.rng.next() * ready.length)];
    const ix = picks.map((x, i) => i).filter(i => i !== upSlot && i !== augSlot);
    if (!ix.length) return picks;   // no free slot left for the combo
    picks[ix[Math.floor(G.rng.next() * ix.length)]] = { id: c.id, rarity: 3, mult: 1 };
  }
  return picks;
}
// 0.97.16: every fresh boon shown and not taken counts; at rejectLimit it sits out the next rejectCooldown offers
function noteRejected(cards, took) {
  const B = CONFIG.boons, rej = G.boonRej || (G.boonRej = {}), cd = G.boonCd || (G.boonCd = {});
  // 0.97.24: swaps per slot. Taking one resets the slot's count; turning one down counts, and at slotRejectLimit the slot rests
  const srej = G.slotRej || (G.slotRej = {}), scd = G.slotCd || (G.slotCd = {});
  cards.forEach((c, i) => {
    if (!c.replaces) return;
    const sl = BOON_BY_ID[c.id].slot;
    if (i === took) { srej[sl] = 0; return; }
    srej[sl] = (srej[sl] || 0) + 1;
    if (srej[sl] >= B.slotRejectLimit) { srej[sl] = 0; scd[sl] = B.slotCooldown + 1; RunLog.ev('slotRest:' + sl); }   // +1: this offer's tick
  });
  cards.forEach((c, i) => {
    if (i === took || c.aug || c.upgrade !== undefined || c.rarity === 3) return;
    rej[c.id] = (rej[c.id] || 0) + 1;
    if (rej[c.id] >= B.rejectLimit) { rej[c.id] = 0; cd[c.id] = B.rejectCooldown + 1; RunLog.ev('sitOut:' + c.id); }   // +1: this offer's tick
  });
}
function openBoonPick(onDone, door) {   // door (0.97.72): 'upgrade' = the upgrade door's offer (CONFIG.boons.doors)
  const cd = G.boonCd || {};
  for (const k in cd) if (cd[k] > 0) cd[k]--;   // 0.97.16: one offer less to sit out
  const scd = G.slotCd || {}; for (const k in scd) if (scd[k] > 0) scd[k]--;   // 0.97.24: slots resting from swaps
  const cards = withOffer(() => rollOffers([], door));   // 0.97.36: the week's offer stream (07e)
  if (!cards.length) { // every boon taken: compensate with embers
    G.runEmbers += CONFIG.boons.skipEmbers; toast(`All boons claimed: +${CONFIG.boons.skipEmbers} Embers`); if (onDone) onDone(); return;
  }
  G.boonOffer = { cards, onDone, t: 0 };
  if (door === 'upgrade') G.boonOffer.door = door;
  G.state = 'boon';
  Input.clear();
  Sfx.play('boonOpen');
  if (cards.some(c => c.rarity === 3)) Sfx.play('revive');   // a combo is on offer
}
function rerollBoons() {
  if (!G.boonOffer || G.rerolls <= 0) return;
  G.rerolls--;
  RunLog.rerolled();
  G.boonOffer.cards = withOffer(() => rollOffers(G.boonOffer.cards.flatMap(c => c.aug ? [c.id, c.aug] : [c.id]), G.boonOffer.door));   // 0.97.36
  G.boonOffer.t = 0;
  Sfx.play('ui');
}
// 0.97.29 Exile (hub): banish a fresh boon's card: that boon leaves this run's pool and the card is dealt again
const canBanish = c => !!c && !c.aug && c.upgrade === undefined && c.rarity !== 3;
function banishCard(i) {
  const o = G.boonOffer;
  if (!o || !(G.banishes > 0) || !canBanish(o.cards[i])) return false;
  const c = o.cards[i];
  G.banishes--; (G.banished || (G.banished = [])).push(c.id);
  RunLog.ev('banish:' + c.id);
  const taken = new Set(G.boons.map(b => b.id)), cd = G.boonCd || {}, onScreen = o.cards.map(x => x.id);
  const pool = BOONS.filter(b => !b.combo && !taken.has(b.id) && !onScreen.includes(b.id) && !G.banished.includes(b.id) && !(cd[b.id] > 0));
  let nc = pool.length ? rolledBoon(pool[Math.floor(G.rng.next() * pool.length)]) : fillCard(o.cards.filter((x, j) => j !== i), onScreen);
  if (nc) o.cards[i] = nc; else o.cards.splice(i, 1);
  o.banishing = false;
  toast(`${BOON_BY_ID[c.id].name} banished for this run`);
  Sfx.play('ui');
  if (!o.cards.length) skipBoons();
  return true;
}
// 0.97.10: turn the offer down (button or X) for a few carried Embers; nothing changes in your build.
function skipBoons() {
  const o = G.boonOffer;
  if (!o) return;
  RunLog.pick(o.cards, -1);
  noteRejected(o.cards, -1);
  G.runEmbers += CONFIG.boons.skipEmbers;
  G.state = 'play';
  G.boonOffer = null;
  Input.attackAt = Input.specialAt = Input.dashAt = -1e9;
  toast(`Offer skipped: +${CONFIG.boons.skipEmbers} Embers`);
  Sfx.play('ui');
  if (o.onDone) o.onDone();
}
function pickBoon(i) {
  const o = G.boonOffer;
  if (!o || !o.cards[i]) return;
  const c = o.cards[i], def = BOON_BY_ID[c.id];
  RunLog.pick(o.cards, i);
  noteRejected(o.cards, i);
  if (c.aug) { pickAugment(c, def, o); return; }
  const own = c.upgrade !== undefined ? G.boons.find(b => b.id === c.id) : null;
  const gain = own ? c.mult - own.mult : c.mult;
  const old = c.replaces ? G.boons.find(b => b.id === c.replaces) : null;   // 0.97.08: the slot's boon (and its augments) goes
  if (old) G.boons.splice(G.boons.indexOf(old), 1);
  if (own) { own.rarity = c.rarity; own.mult = c.mult; }
  else G.boons.push(c.carry && c.carry.length ? { id: c.id, rarity: c.rarity, mult: c.mult, augs: c.carry.slice() } : { id: c.id, rarity: c.rarity, mult: c.mult });   // 0.97.16: carried augments
  recalcStats();
  G.state = 'play';
  G.boonOffer = null;
  if (def.onTake) def.onTake(gain);
  Input.attackAt = Input.specialAt = Input.dashAt = -1e9;
  const p = G.player;
  ringFx(p.x, p.y, 10, 70, 0.4, FAMILIES[def.fam].color, 5);
  dots(p.x, p.y, 20, 180, FAMILIES[def.fam].color, 0.8, 3, -40);
  toast(own ? `${def.name} upgraded to ${CONFIG.boons.rarities[c.rarity].name}` : old ? `${def.name} (${CONFIG.boons.rarities[c.rarity].name}) replaces ${BOON_BY_ID[old.id].name}` + (c.carry && c.carry.length ? ` · ${c.carry.length} augment${c.carry.length > 1 ? 's' : ''}` : '') : `${def.name} (${CONFIG.boons.rarities[c.rarity].name})`);
  Sfx.play('boon');
  if (o.onDone) o.onDone();
}

function pickAugment(c, def, o) {   // 0.94: the card adds an augment to a boon you own
  const own = G.boons.find(b => b.id === c.id), a = AUG_BY_ID[c.aug];
  own.augs = (own.augs || []).concat(c.aug);
  recalcStats();
  G.state = 'play';
  G.boonOffer = null;
  Input.attackAt = Input.specialAt = Input.dashAt = -1e9;
  const p = G.player;
  ringFx(p.x, p.y, 10, 70, 0.4, FAMILIES[def.fam].color, 5);
  dots(p.x, p.y, 20, 180, FAMILIES[def.fam].color, 0.8, 3, -40);
  toast(`${def.name}: ${a.name}`);
  Sfx.play('boon');
  if (o.onDone) o.onDone();
}

// --- 0.97.08 slot boons: run-time hooks -----------------------------------------------------------
// Special start (from startSpecial, after Discharge): Updraft (+ Cyclone), Cold Snap (Hoarfrost).
function boonOnSpecial(p) {
  const s = G.stats;
  if (s.updraft) {
    const U = CONFIG.boons.updraft;
    p.dashCharges = Math.min(p.maxDashCharges, p.dashCharges + U.charges);
    p.updraftT = U.duration;
    ringFx(p.x, p.y, 8, 46, 0.3, '#7dffb0', 4);
    dots(p.x, p.y, 10, 160, '#7dffb0', 0.5, 2.5, -80);
  }
  if (s.cyclone) {
    const C = AG().cyclone;
    ringFx(p.x, p.y, 8, C.radius, 0.28, '#7dffb0', 5);
    for (const e of G.enemies) {
      if (e.dead || e.untargetable || e.def.part || dist2(e.x, e.y, p.x, p.y) > (C.radius + e.r) ** 2) continue;
      const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1, k = C.knockback * (1 - (e.def.cfg.kbResist || 0));
      e.kvx += dx / l * k; e.kvy += dy / l * k;
    }
  }
  if (s.coldSnap && s.hoarSlow > 0) {
    const R = AG().coldSnap.radius;
    for (const e of G.enemies) if (!e.dead && !e.untargetable && dist2(e.x, e.y, p.x, p.y) < (R + e.r) ** 2) applySlow(e, s.hoarSlow, s.hoarDur);
    addP({ type: 'frostnova', x: p.x, y: p.y, R, life: 0.5, seed: Math.random() * TAU });
    Sfx.play('nova');
  }
}
// A foe dies (from killEnemy): Reaping heals and Grim Harvest cuts the cooldown when the special landed the blow.
function boonOnKill(e) {
  const s = G.stats, p = G.player;
  if (e.lastKind !== 'special' || !p || p.dead) return;
  if (s.reapHeal > 0) healPlayer(s.reapHeal);
  if (s.grimHarvest) p.specialCd = Math.max(0, p.specialCd - s.grimHarvest);
}
// Soul Drain (from dashEffects): foes dashed through take damage, each heals 1 HP (capped per dash). Boss parts
// are hit but never heal. Wraithwalk: the first drain of a dash adds invulnerability; Hollow Mark: drained foes take more.
function soulDrain(p, d) {
  const s = G.stats, C = CONFIG.boons.soulDrain;
  d.drained = d.drained || new Set();
  for (const e of G.enemies.slice()) {
    if (e.dead || e.untargetable || d.drained.has(e.id)) continue;
    if (dist2(p.x, p.y, e.x, e.y) >= (p.r + e.r + C.pad) ** 2) continue;
    d.drained.add(e.id);
    addP({ type: 'bolt', x: e.x, y: e.y, x2: p.x, y2: p.y, life: 0.18, seed: Math.random() * 1000, rgb: '217,207,255' });
    dots(e.x, e.y, 6, 120, '#d9cfff', 0.4, 2.5, -40);
    hitEnemy(e, s.soulDrain, { kind: 'dash', kx: d.dx, ky: d.dy, kb: 80, shake: 0.06 });
    if (!e.def.part && (d.heals || 0) < C.maxHeals) { d.heals = (d.heals || 0) + 1; healPlayer(C.heal, true); }
    if (s.hollowMark && !e.dead) e.markUntil = G.time + AG().hollowMark.duration;
    if (s.wraithwalk && !d.walked) { d.walked = true; p.invulnT += AG().wraithwalk.invuln; }
  }
}
