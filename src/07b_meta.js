// =====================================================================================
// §7b META — save file, permanent upgrades, banking Embers between runs
// =====================================================================================
const UPGRADES = [
  { id: 'vigor', name: 'Vigor', fam: '255,110,120', per: t => `+${CONFIG.meta.vigorHp * t} max HP`, step: () => `+${CONFIG.meta.vigorHp} max HP` },
  { id: 'might', name: 'Might', fam: '255,170,90', per: t => `+${Math.round(CONFIG.meta.mightDmg * 100 * t)}% damage`, step: () => `+${Math.round(CONFIG.meta.mightDmg * 100)}% damage` },
  { id: 'swiftness', name: 'Swiftness', fam: '125,255,176', per: t => `+${Math.round(CONFIG.meta.swiftMove * 100 * t)}% move speed`, step: () => `+${Math.round(CONFIG.meta.swiftMove * 100)}% move speed` },
  { id: 'quickdash', name: 'Quick Dash', fam: '95,243,255', per: t => `−${Math.round(CONFIG.meta.quickDashRecharge * 100 * t)}% dash recharge`, step: () => `−${Math.round(CONFIG.meta.quickDashRecharge * 100)}% dash recharge` },
  { id: 'secondchance', name: 'Second Chance', fam: '255,214,110', per: () => `Revive once per run at ${Math.round(CONFIG.meta.reviveHpPct * 100)}% HP`, step: () => `Revive once per run at ${Math.round(CONFIG.meta.reviveHpPct * 100)}% HP` },
  { id: 'fortune', name: 'Fortune', fam: '255,225,77', per: t => `+${t} boon reroll${t > 1 ? 's' : ''} per run`, step: () => '+1 boon reroll per run' },
  { id: 'arsenal', name: 'Arsenal', fam: '143,216,255', per: () => 'The Bow is unlocked', step: () => 'Unlocks the Bow' },
  { id: 'sorcery', name: 'Sorcery', fam: '190,140,255', per: () => 'The Staff is unlocked', step: () => 'Unlocks the Staff' },
  // 0.97.29 (decision 001): run-changing upgrades instead of Keen Eye; a Pact gate (CONFIG.meta.pactGate) opens them
  { id: 'augury', name: 'Augury', fam: '199,125,255', per: t => `Augment cards ${Math.round((CONFIG.boons.augmentChance + CONFIG.meta.auguryAug * t) * 100)}% per offer`, step: () => `Augment cards +${Math.round(CONFIG.meta.auguryAug * 100)}% per offer` },
  { id: 'purse', name: 'Shard Purse', fam: '150,200,255', per: t => `Start each run with ${CONFIG.meta.purseShards * t} Shards`, step: () => `+${CONFIG.meta.purseShards} Shards at the start of a run` },   // 0.97.30
  { id: 'exile', name: 'Exile', fam: '255,120,170', per: t => `Banish ${CONFIG.meta.exileBanish * t} boon${CONFIG.meta.exileBanish * t > 1 ? 's' : ''} per run from offers`, step: () => `+${CONFIG.meta.exileBanish} banish per run (boon picks)` },
  { id: 'stock', name: 'Wider Stock', fam: '255,200,120', per: () => `The Forge offers ${CONFIG.forge.stock + 1} wares`, step: () => `The Forge offers ${CONFIG.forge.stock + 1} wares, not ${CONFIG.forge.stock}` },   // 0.97.30
];
// 0.97.29: the highest Pact level won with any weapon (records in the Pact's own key), -1 = no victory yet
function pactBestWon() { let b = -1; if (Pact.data) for (const T of [Pact.data.best, Pact.data.bestV || {}]) for (const w in T) b = Math.max(b, T[w].lv); return b; }
const upgradeGate = id => (CONFIG.meta.pactGate || {})[id] || 0;
const upgradeOpen = id => !upgradeGate(id) || pactBestWon() >= upgradeGate(id);
// Weapons and the upgrade that unlocks each (0.96: the Staff takes the 9th slot).
const WEAPON_UNLOCK = { blade: null, bow: 'arsenal', staff: 'sorcery' };
function weaponUnlocked(w, ups) {
  if (!(w in WEAPON_UNLOCK)) return false;
  const u = WEAPON_UNLOCK[w];
  return !u || !!(ups ? ups[u] : upgradeTier(u));
}
const upgradeCosts = id => CONFIG.meta.upgrades[id];

const Save = {
  data: null, persistent: true, wasReset: false,
  defaults() { return { version: CONFIG.meta.saveVersion, embers: 0, upgrades: {}, weapon: 'blade', variants: {}, vbought: {}, vprog: {}, talents: {}, stats: { runs: 0, wins: 0, bestDepth: 0, totalEmbers: 0 }, settings: defaultSettings() }; },
  load() {
    const d = this.defaults();
    try {
      const ls = window.localStorage;
      const probe = '__hd_probe__'; ls.setItem(probe, '1'); ls.removeItem(probe);
      const raw = ls.getItem(CONFIG.meta.saveKey);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && typeof o === 'object' && o.version !== CONFIG.meta.saveVersion) this.wasReset = true;   // older save: start fresh
        else if (o && typeof o === 'object') {
          if (Number.isFinite(o.embers) && o.embers >= 0) d.embers = Math.floor(o.embers);
          if (o.upgrades && typeof o.upgrades === 'object') {
            for (const u of UPGRADES) { const t = o.upgrades[u.id]; if (Number.isInteger(t) && t > 0) d.upgrades[u.id] = Math.min(t, upgradeCosts(u.id).length); }
          }
          if (typeof o.weapon === 'string' && o.weapon in WEAPON_UNLOCK) d.weapon = o.weapon;
          if (o.variants && typeof o.variants === 'object') for (const w in WEAPON_UNLOCK) { let v = o.variants[w]; if (VARIANT_ALIAS[v]) v = VARIANT_ALIAS[v]; if (typeof v === 'string' && VARIANT_BY_ID[v] && VARIANT_BY_ID[v].weapon === w) d.variants[w] = v; }   // 0.97.31
          if (o.vbought && typeof o.vbought === 'object') for (const v of VARIANTS) if (o.vbought[v.id] === true) d.vbought[v.id] = true;   // 0.97.64 (decision 014): variants bought with Embers
          if (o.vprog && typeof o.vprog === 'object') for (const k in o.vprog) {   // 0.97.64: per-variant progress (talent tree later, HD-045)
            const r = o.vprog[k]; if (!(k in WEAPON_UNLOCK || VARIANT_BY_ID[k]) || !r || typeof r !== 'object') continue;
            d.vprog[k] = { runs: Number.isInteger(r.runs) && r.runs >= 0 ? r.runs : 0, wins: Number.isInteger(r.wins) && r.wins >= 0 ? r.wins : 0 };
          }
          d.talents = talSanitize(o.talents);   // 0.97.74 (decision 017): talent tiers paid and picked, per variant (10c)
          if (o.stats && typeof o.stats === 'object') {
            for (const k in d.stats) if (Number.isFinite(o.stats[k]) && o.stats[k] >= 0) d.stats[k] = o.stats[k];
            // pre-biome saves: bestChamber counted 8 crypt chambers (+1 for the Warden)
            if (!Number.isFinite(o.stats.bestDepth) && Number.isFinite(o.stats.bestChamber)) d.stats.bestDepth = o.stats.bestChamber >= 9 ? 7 : Math.min(o.stats.bestChamber, 6);
            d.stats.bestDepth = Math.min(d.stats.bestDepth, TOTAL_DEPTH);
          }
        }
        if (o && typeof o === 'object' && o.settings && typeof o.settings === 'object') {   // settings survive a reset
          const st = o.settings;
          if (Number.isFinite(st.volume)) d.settings.volume = clamp(st.volume, 0, 1);
          for (const k of ['shake', 'damageNumbers', 'muted', 'tips']) if (typeof st[k] === 'boolean') d.settings[k] = st[k];
          if (FPS_CAPS.includes(st.fpsCap)) d.settings.fpsCap = st.fpsCap;   // 0.97.24
          if (st.binds && typeof st.binds === 'object') d.settings.binds = sanitizeBinds(st.binds);   // 0.97.58: rebound controls (03)
          if (st.seen && typeof st.seen === 'object') for (const k in st.seen) if (st.seen[k] === true && TIPS[k]) d.settings.seen[k] = true;   // 0.97.19
        }
      }
      this.persistent = true;
    } catch (err) { this.persistent = false; }   // storage blocked: keep playing with an in-memory save
    if (!weaponUnlocked(d.weapon, d.upgrades)) d.weapon = 'blade';
    this.data = d;
    if (this.wasReset) this.write();
  },
  write() {
    if (!this.persistent) return;
    try { window.localStorage.setItem(CONFIG.meta.saveKey, JSON.stringify(this.data)); } catch (err) { this.persistent = false; }
  },
  reset() { const keep = this.data && this.data.settings; this.data = this.defaults(); if (keep) this.data.settings = keep; this.write(); },   // preferences survive a progress reset
};
// --- player settings (persisted inside the save) ---
const FPS_CAPS = [0, 120, 60];   // 0.97.24: Settings > Frame cap (0 = off); applied as a whole divisor of the screen refresh (19_main)
function defaultSettings() { return { volume: 1, shake: CONFIG.feel.screenshake, damageNumbers: CONFIG.feel.damageNumbers, muted: false, tips: true, seen: {}, fpsCap: 0, binds: {} }; }   // 0.97.58: binds = the Controls screen's map ({} = defaults, 03_input)   // 0.97.24: fpsCap 0 = off (FPS_CAPS)   // 0.97.19: tips (one-time notes for new players) and the ones already shown; kept in the settings so a progress reset does not show them again (0.97.07: no camera setting, side view only)
// 0.97.19 (Maciej): one-time tips for new players. A tip shows once (its id goes into settings.seen when it shows);
// Settings has a switch for all tips and a button that shows them again. Panel tips (`panel: true`) sit on the floor
// without pausing until the player leaves the room; 'swap' is the confirm panel on the first REPLACES pick.
const TIPS = {
  doors: { panel: true, title: 'Choose your next chamber', lines: () => {   // 0.97.20 (Maciej): one line per reward behind these doors, nothing about doors that are not there
    const R = CONFIG.run, seen = [];
    for (const d of G.doors) { const k = d.kind === 'combat' ? d.reward : d.kind; if (DOOR_TIP[k] && !seen.includes(k)) seen.push(k); }
    return ['The icon in each door is the reward for clearing the chamber behind it.'].concat(seen.map(k => DOOR_TIP[k](R)));
  } },
  shrine: { panel: true, delay: 1.6, title: 'Carried Embers are at risk', lines: () => [
    `If you fall or abandon the run, you keep only ${Math.round(CONFIG.run.deathKeep * 100)}% of the Embers you carry.`,
    `Every boss you defeat multiplies the Embers you still carry by ×${CONFIG.run.bossEmberMult}.`,
    'Stand on the shrine to bank them: safe for good, but they stop growing.',
    'The anvil is the Forge: it sells for Shards, earned in chambers and lost when the run ends.'] },
  forge: { panel: true, delay: 1.6, title: 'The Forge', lines: () => [   // 0.97.37: for players who saw the shrine tip before the Forge existed
    'The anvil sells for Shards: a boon, tempering, an augment, healing, max HP, a reroll.',
    `You earn Shards by clearing chambers (more in elite chambers, ${CONFIG.forge.boss} for a boss).`,
    'They are lost when the run ends. Stand on the anvil to trade.'] },
  swap: { title: 'Swapping a slot boon' },
  controls: { title: 'Controls' },   // 0.97.60: the first-run hints (move, attack, special, dash; 17i); seen once all four are done
};
const DOOR_TIP = {
  boon: () => CONFIG.boons.doors.on ? 'Boon: a new power for this run (now and then an upgrade).' : 'Boon: a new power for this run.',
  upgrade: () => 'Upgrade: raise an owned boon (Common to Rare, Rare to Epic) or add an augment.',   // 0.97.72 (HD-026)
  embers: () => 'Embers: spent in the hub on upgrades between runs.',
  maxhp: R => `Max HP: +${R.maxHpGain} max HP for this run, healed at once.`,
  heal: R => `Heal: restores ${Math.round(R.healPct * 100)}% of your max HP.`,
  fountain: R => `Rest Fountain: heals ${Math.round(R.fountainHealPct * 100)}% of your max HP, no fight.`,
};
function tipOn(id) { return !!TIPS[id] && opt('tips') !== false && !(Save.data && Save.data.settings.seen && Save.data.settings.seen[id]) && !G.bot; }
function markTip(id) { const st = Save.data && Save.data.settings; if (!st) return; (st.seen || (st.seen = {}))[id] = true; Save.write(); }
function showTip(id) {   // panel tips: shown once, cleared when the room is left
  if (!tipOn(id)) return;
  markTip(id); G.tip = { id, t: -(TIPS[id].delay || 0) };
}
function resetTips() { if (Save.data) { Save.data.settings.seen = {}; Save.write(); } }
function opt(k) { return Save.data && Save.data.settings ? Save.data.settings[k] : defaultSettings()[k]; }
function setOpt(k, v) { Save.data.settings[k] = v; Save.write(); if (k === 'volume' || k === 'muted') Sfx.applyGain(); }   // 0.97: the court's columns are drawn differently per view
function upgradeTier(id) { return (Save.data && Save.data.upgrades[id]) || 0; }
function upgradeNextCost(id) { const c = upgradeCosts(id), t = upgradeTier(id); return t < c.length ? c[t] : null; }
function buyUpgrade(id) {
  const cost = upgradeNextCost(id);
  if (cost === null || Save.data.embers < cost || !upgradeOpen(id)) { Sfx.play('block'); return false; }
  Save.data.embers -= cost;
  Save.data.upgrades[id] = upgradeTier(id) + 1;
  Save.write();
  Sfx.play('buy');
  G.hubFlash = { id, t: 0 };
  return true;
}
function setWeapon(w) {
  if (!weaponUnlocked(w)) { Sfx.play('block'); return; }
  Save.data.weapon = w; Save.write(); Sfx.play('ui');
}
// Copies the permanent upgrades into the run (called by newRun).
const classStatsFor = w => (CONFIG.classes.stats.on || (G.lab && G.lab.opts && G.lab.opts.classStats)) && !G.week ? CONFIG.classes.stats[weaponClass(w)] || null : null;
function applyMeta() {
  const M = CONFIG.meta, t = upgradeTier;
  G.metaHp = t('vigor') * M.vigorHp;
  G.metaDmg = 1 + t('might') * M.mightDmg;
  G.metaMove = 1 + t('swiftness') * M.swiftMove;
  G.metaDashRecharge = 1 - t('quickdash') * M.quickDashRecharge;
  G.revivesLeft = t('secondchance');
  G.metaAug = t('augury') * M.auguryAug;   // 0.97.29
  G.banishes = G.banishMax = t('exile') * M.exileBanish; G.banished = [];   // 0.97.29: Exile
  G.weapon = G.week ? G.week.weapon : G.lab && G.lab.opts.weapon ? G.lab.opts.weapon : weaponUnlocked(Save.data.weapon) ? Save.data.weapon : 'blade';   // 0.97.26: a Lab run names its weapon
  G.variant = G.week ? null : G.lab ? (G.lab.opts.variant && VARIANT_BY_ID[G.lab.opts.variant] && VARIANT_BY_ID[G.lab.opts.variant].weapon === G.weapon ? G.lab.opts.variant : null) : chosenVariant(G.weapon);   // 0.97.31: weapon variant (10b); 0.97.35: in the Lab only when a stage asks for it
  talSetRun();   // 0.97.74 (decision 017): G.tal from the saved picks (10c)
  const cs = classStatsFor(G.weapon);   // 0.97.69 (decision 014): class stats, off in normal runs (CONFIG.classes.stats.on false); the Lab can try them
  if (cs) { G.metaHp += cs.hp; G.metaMove *= cs.move; }
}
// Moves the run's Embers into the bank exactly once per run (death, victory or abandon).
function bankRun(victory) {
  if (G.banked) return;
  G.banked = true;
  if (!G.lab) Suspend.clear();   // 0.97.46: an ended run can't be resumed (07f)
  collectLooseEmbers();
  // a win banks everything carried; falling or abandoning keeps only a share
  const carried = G.runEmbers, kept = victory ? carried : Math.floor(carried * CONFIG.run.deathKeep);
  G.embersKept = kept; G.embersLost = carried - kept;
  if (G.shards > 0) RunLog.ev('shardsLeft', G.shards);   // 0.97.30: unspent Shards are lost
  if (G.lab) { RunLog.end(victory ? 'win' : (G.player && G.player.dead ? 'death' : 'abandon')); return; }
  if (G.week) { weekRecordRun(victory); RunLog.end(victory ? 'win' : (G.player && G.player.dead ? 'death' : 'abandon')); return; }   // 0.97.36: the Weekly Descent banks nothing and sets no Pact record (07e)   // 0.97.26: a Lab run banks nothing, sets no record, counts in no stat (18b)
  const banked = pactEmbers(kept); G.embersPact = (G.embersPact || 0) + banked - kept;   // 0.97.23: the Pact multiplies banked Embers
  recordVariantProg(victory);   // 0.97.64 (decision 014, 10b)
  pactRecordRun(victory);   // 0.97.23: the record for this weapon (before the log closes, so the log can note it)
  RunLog.end(victory ? 'win' : (G.player && G.player.dead ? 'death' : 'abandon'));
  const s = Save.data.stats;
  Save.data.embers += banked;
  s.totalEmbers += banked; s.runs++;
  if (victory) s.wins++;
  s.bestDepth = Math.max(s.bestDepth, victory ? TOTAL_DEPTH : G.combatCleared + G.bossesSlain);
  Save.write();
}
function collectLooseEmbers() {   // nothing left lying on the floor
  for (const k of G.pickups) if (k.kind === 'ember') G.runEmbers += k.value;
  G.pickups = G.pickups.filter(k => k.kind !== 'ember');
}
// The Threshold shrine: makes the carried Embers safe (no boss bonus on them afterwards).
function bankAtShrine() {
  collectLooseEmbers();
  const n = G.runEmbers; if (n <= 0) return;
  if (G.lab) { G.runEmbers = 0; toast('Lab run: nothing is banked'); return; }   // 0.97.26
  if (G.week) { G.runEmbers = 0; toast('Weekly run: nothing is banked'); return; }   // 0.97.36
  const b = pactEmbers(n); G.embersPact = (G.embersPact || 0) + b - n;   // 0.97.23: the Pact multiplies banked Embers
  Save.data.embers += b; Save.data.stats.totalEmbers += b; Save.write();
  G.embersShrine += b; G.runEmbers = 0;
  RunLog.shrine(n);
  Suspend.afterShrine(n);   // 0.97.46: the snapshot must not bank them again (07f)
  toast(b > n ? `${n} Embers banked, ×${pactMultText(G.pactLevel)} by the Pact: ${b}. Safe now.` : `${n} Embers banked. They are safe now.`); Sfx.play('buy');
}
// After a boss falls: whatever you still carry grows.
function applyBossEmberBonus() {
  collectLooseEmbers();
  if (G.biome < CONFIG.biomes.length - 1) gainShards(CONFIG.forge.boss, 'boss');   // 0.97.30: spend them at the next Forge
  if (G.runEmbers <= 0) return;
  const n = Math.round(G.runEmbers * (CONFIG.run.bossEmberMult - 1));
  if (n > 0) { G.runEmbers += n; toast(`Carried Embers ×${CONFIG.run.bossEmberMult}: +${n}`); }
}
function goHub() {
  G.week = null; G.ws = null;   // 0.97.36: leaving the Weekly Descent
  labLeave();   // 0.97.26: back from a Lab run: the Lab screen again (18b)
  G.state = 'hub'; G.player = null; G.toasts.length = 0; G.boonsExpanded = false;
  if (G.biome) { G.biome = 0; View.staticDirty = true; initAmbient(); }
  clearRoomEntities(); G.particles.length = 0; G.texts.length = 0; G.doors = [];
  G.banner = null; G.boonOffer = null; G.summary = null; G.fade = 0; G.hubConfirm = false;
  Input.clear();
}
function abandonRun() { bankRun(false); goHub(); }

