// =====================================================================================
// §7d THE PACT (0.97.23, build D of docs/LOOP_PLAN.md) — modular difficulty with ranks,
// a record per weapon and an Ember multiplier. Numbers: CONFIG.pact.
// Rule: rank 0 of every modifier is the plain game, to the bit. A modifier at rank 0 must not
// change a number, a code path or a G.rng draw (tests/regression.js replays a seed against 0.97.22).
// Storage: its own localStorage key, so an older build that rewrites the save (it keeps only the
// fields it knows) never wipes the ranks or records, and a saveVersion reset leaves them alone.
// =====================================================================================
const PACT = [
  { id: 'hardHits', name: 'Hard Hits', max: 3, cost: 1, rgb: '255,90,110',
    desc: r => `Foes and bosses deal +${Math.round(CONFIG.pact.hardHits.dmg[r - 1] * 100)}% damage.` },
  { id: 'relentless', name: 'Relentless', max: 3, cost: 1, rgb: '255,150,80',
    desc: r => `Foes recover from their attacks ${Math.round((1 - CONFIG.pact.relentless.rec[r - 1]) * 100)}% faster. Wind-ups stay the same.` },
  { id: 'horde', name: 'Horde', max: 3, cost: 1, rgb: '230,200,110',
    desc: r => `Waves are ${Math.round(CONFIG.pact.horde.budget[r - 1] * 100)}% bigger${CONFIG.pact.horde.overlapExtra[r - 1] ? ' and the next wave comes sooner' : ''}.` },
  { id: 'anointed', name: 'Anointed', max: 3, cost: 1, rgb: '255,179,71',   // 0.97.90 (HD-008, decision 012 option A, Maciej 2026-10-31 / 11-05): 2 -> 1 per rank; max Pact 30 -> 27. Records keep the level they were won at
    desc: r => ['Elites carry an affix.', 'Elites carry an affix, and so does one foe in every chamber.',
      'Elites carry two affixes; two foes in every chamber and the Champion carry one.'][r - 1] },
  { id: 'drought', name: 'Drought', max: 3, cost: 1, rgb: '125,255,160',
    desc: r => `All healing is ${Math.round((1 - CONFIG.pact.drought.heal[r - 1]) * 100)}% weaker.` },
  { id: 'scarce', name: 'Scarce Gifts', max: 3, cost: 1, rgb: '199,125,255',
    desc: r => ['No rerolls. Boon rarity no longer rises with depth.', 'No rerolls, flat rarity, and fewer boon doors.',
      'No rerolls, flat rarity, fewer boon doors, no boon in the Threshold.'][r - 1] },
  { id: 'deadline', name: 'Deadline', max: 3, cost: 1, rgb: '255,210,120',
    desc: r => `Each biome's chambers get ${fmtTime(CONFIG.pact.deadline.limit[r - 1])} in total; after that you lose ${CONFIG.pact.deadline.drain} HP per second until the boss.` },   // 0.97.40 (#105): read as a limit per chamber
  { id: 'lords', name: 'Wrathful Lords', max: 3, cost: 2, rgb: '255,70,90',   // 0.97.32: rank 3 = echoes (11g)
    desc: r => {
      const L = CONFIG.pact.lords, t = L.thresholds[r - 1].map(x => Math.round(x * 100) + '%').join(' and '), rec = Math.round((1 - L.rec[r - 1]) * 100);
      if (r >= 3) return `Bosses change phase at ${t} health, recover ${rec}% faster, and borrow another boss's attack.`;   // 0.97.84 (C4): spells out rank II
      return `Bosses change phase at ${t} health${L.rec[r - 1] < 1 ? `, and recover ${rec}% faster` : ''}.`;
    } },
];
const PACT_BY_ID = Object.fromEntries(PACT.map(m => [m.id, m]));
const PACT_WEAPONS = ['blade', 'bow', 'staff'];

const Pact = {
  data: null, persistent: true,
  defaults() { return { ranks: {}, best: {}, bestV: {}, wins: 0, feats: {}, mastery: {} }; },   // 0.97.50: feats[weapon] = { c: [4 boss clean kills], s: swift }, mastery[weapon] = { r: runs, wn: wins, b: bosses beaten }   // 0.97.31: bestV[variant] = the same record for weapon variants   // best[weapon] = { lv, time, ranks, v, date }; wins = victories at Pact 1+
  load() {
    const d = this.defaults();
    let raw = null;
    try { raw = localStorage.getItem(CONFIG.pact.key); this.persistent = true; } catch (e) { this.persistent = false; }
    let o = null;
    if (raw) { try { o = JSON.parse(raw); } catch (e) { o = null; } }
    if (o && typeof o === 'object') {
      if (o.ranks && typeof o.ranks === 'object') for (const m of PACT) { const r = o.ranks[m.id]; if (Number.isInteger(r) && r > 0) d.ranks[m.id] = Math.min(r, m.max); }
      if (o.best && typeof o.best === 'object') for (const w of PACT_WEAPONS) { const b = this.cleanRecord(o.best[w]); if (b) d.best[w] = b; }
      if (o.bestV && typeof o.bestV === 'object') for (const v of VARIANTS) { const b = this.cleanRecord(o.bestV[v.id]); if (b) d.bestV[v.id] = b; }   // 0.97.31
      if (Number.isFinite(o.wins) && o.wins >= 0) d.wins = Math.floor(o.wins);
      const nat = x => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0;   // 0.97.50 (decision 009): feats and mastery, sanitized
      if (o.feats && typeof o.feats === 'object') for (const w of PACT_WEAPONS) { const f = o.feats[w]; if (f && typeof f === 'object') d.feats[w] = { c: [0, 1, 2, 3].map(i => Array.isArray(f.c) && f.c[i] ? 1 : 0), s: f.s ? 1 : 0 }; }
      if (o.mastery && typeof o.mastery === 'object') for (const w of PACT_WEAPONS) { const m = o.mastery[w]; if (m && typeof m === 'object') d.mastery[w] = { r: nat(m.r), wn: nat(m.wn), b: nat(m.b) }; }
      this.data = d;
    } else {
      this.data = d;
      if (!raw) this.seedFromLog();   // first start of a Pact build: the run log already knows the wins at Pact 0
      this.write();
    }
  },
  cleanRecord(b) {
    if (!b || typeof b !== 'object' || !Number.isFinite(b.lv) || b.lv < 0 || !Number.isFinite(b.time) || b.time <= 0) return null;
    const ranks = {};
    if (b.ranks && typeof b.ranks === 'object') for (const m of PACT) { const r = b.ranks[m.id]; if (Number.isInteger(r) && r > 0) ranks[m.id] = Math.min(r, m.max); }
    const tal = Array.isArray(b.tal) && b.tal.length === 3 && b.tal.every(x => x === null || (typeof x === 'string' && x in CONFIG.talents.n)) ? b.tal.slice() : undefined;   // 0.97.74: the talents of that win
    return { lv: Math.floor(b.lv), time: +b.time, ranks, v: typeof b.v === 'string' ? b.v : '?', date: typeof b.date === 'string' ? b.date : '', tal };
  },
  seedFromLog() {
    for (const r of RunLog.load()) {
      if (!r || r.bot || r.result !== 'win' || !PACT_WEAPONS.includes(r.weapon) || !Number.isFinite(r.time)) continue;
      const lv = r.pact && Number.isFinite(r.pact.lv) ? r.pact.lv : 0;
      this.offer(r.weapon, { lv, time: r.time, ranks: (r.pact && r.pact.ranks) || {}, v: r.v || '?', date: r.date || '' });
    }
  },
  offer(w, rec, table = 'best') {   // keeps the better record: higher level, then the faster win (0.97.31: table 'bestV' for variants)
    const T = this.data[table] || (this.data[table] = {}), b = T[w];
    if (b && (b.lv > rec.lv || (b.lv === rec.lv && b.time <= rec.time))) return false;
    T[w] = rec; return true;
  },
  write() {
    if (!this.persistent || WIKI_MODE) return;
    try { localStorage.setItem(CONFIG.pact.key, JSON.stringify(this.data)); } catch (e) { this.persistent = false; }
  },
  reset() { this.data = this.defaults(); this.write(); },   // 'Erase all progress' in the hub (not a saveVersion reset)
};

const pactLevelOf = ranks => PACT.reduce((s, m) => s + (ranks[m.id] || 0) * m.cost, 0);
const PACT_MAX = PACT.reduce((s, m) => s + m.max * m.cost, 0);
// The Pact opens after the first victory (any weapon); a record from an earlier save counts too.
// 0.97.41 (Maciej: a Pact 8 win with Glyphs never showed): the weapon's best victory is the better of its base record and its
// variant's (bestV), higher Pact level first, then the faster time; a variant record carries `variant` (its id) for the label.
function weaponBest(w) {
  if (!Pact.data) return null;
  let b = Pact.data.best[w] || null;   // 0.97.64: over every variant of the weapon
  for (const V of variantsOf(w)) {
    const bv = (Pact.data.bestV || {})[V.id];
    if (bv && (!b || bv.lv > b.lv || (bv.lv === b.lv && bv.time < b.time))) b = Object.assign({ variant: V.id }, bv);
  }
  return b;
}
function pactUnlocked() { return !!(Save.data && Save.data.stats.wins > 0) || !!(Pact.data && Object.keys(Pact.data.best).length); }
function pactRank(id) { return (Pact.data && Pact.data.ranks[id]) || 0; }
function pactLevel() { return Pact.data ? pactLevelOf(Pact.data.ranks) : 0; }
function setPactRank(id, r) {
  const m = PACT_BY_ID[id]; if (!m || !Pact.data) return;
  r = clamp(Math.round(r), 0, m.max);
  if (r) Pact.data.ranks[id] = r; else delete Pact.data.ranks[id];
  Pact.write();
}
function clearPact() { if (Pact.data) { Pact.data.ranks = {}; Pact.write(); } }
const pactEmberMultOf = lv => 1 + CONFIG.pact.emberPerPoint * lv;
const pactMultText = lv => String(+pactEmberMultOf(lv).toFixed(2));   // 0.97.42: ×1.05, ×1.4 (one decimal hid the 0.05 steps)

// --- in a run: newRun copies the chosen ranks into G.pact (locked Pact = all 0) -------------
function pactBeginRun() {
  G.pact = {};
  if (G.week) Object.assign(G.pact, G.week.pact);   // 0.97.36: the week's hand-checked Pact (07e)
  else if (G.lab && G.lab.opts.pact) Object.assign(G.pact, G.lab.opts.pact);   // 0.97.26: a bench scene sets its own ranks
  else if (!WIKI_MODE && (pactUnlocked() || G.lab)) for (const m of PACT) { const r = pactRank(m.id); if (r) G.pact[m.id] = r; }   // a Lab stage takes the Pact screen's ranks, locked or not
  G.pactLevel = pactLevelOf(G.pact);
  G.deadline = null;
}
function pr(id) { return (G.pact && G.pact[id]) || 0; }
const pactAt = (arr, id) => arr[pr(id) - 1];   // the rank's entry of a CONFIG.pact array (only call when pr(id) > 0)
function pactDmgMult() { return pr('hardHits') ? 1 + pactAt(CONFIG.pact.hardHits.dmg, 'hardHits') : 1; }
function pactHealMult() { return pr('drought') ? pactAt(CONFIG.pact.drought.heal, 'drought') : 1; }
function pactEmbers(n) { return G.pactLevel ? Math.round(n * pactEmberMultOf(G.pactLevel)) : n; }
function bossPhaseAt(B) { return pr('lords') ? pactAt(CONFIG.pact.lords.thresholds, 'lords') : B.phaseThresholds; }
// Recovery (and the pause before the next attack) speeds up for Relentless foes, Swift affixes and
// Wrathful Lords bosses. Called from updateEnemy before the foe's own update; wind-ups never change.
const RECOVER_STATES = new Set(['recover', 'bite_r', 'retract', 'exposed', 'sweep_r']);
const MOVE_STATES = new Set(['chase', 'advance', 'walk', 'prowl', 'move', 'stalk', 'idle']);
function pactRecMult(e) {
  if (e.def.part) return 1;
  if (e.def.boss) return pr('lords') ? pactAt(CONFIG.pact.lords.rec, 'lords') : 1;
  let m = pr('relentless') ? pactAt(CONFIG.pact.relentless.rec, 'relentless') : 1;
  if (e.affixes && e.affixes.includes('swift')) m *= CONFIG.pact.affix.swift.rec;
  if (risk('restless')) m *= CONFIG.risk.restless;   // 13i
  return m;
}
function pactQuicken(e, dt) {
  const m = pactRecMult(e); if (m >= 1) return;
  const extra = dt * (1 / m - 1);
  if (RECOVER_STATES.has(e.state)) e.t += extra;
  else if (e.def.boss) { if (e.state === 'idle' && e.idleT > 0) e.idleT -= extra; }
  else if (MOVE_STATES.has(e.state) && e.cd > 0) e.cd -= extra;
}
// Horde: wave budget and how many foes may still stand when the next wave arrives
function pactBudget(b) { return pr('horde') ? b * (1 + pactAt(CONFIG.pact.horde.budget, 'horde')) : b; }
function pactOverlap(n) { return pr('horde') ? n + pactAt(CONFIG.pact.horde.overlapExtra, 'horde') : n; }

// --- Deadline: a torch per biome; chamber time only (pause and boon picks stop the simulation) ---
function updateDeadline(dt) {
  if (!pr('deadline') || G.state !== 'play') return;
  const k = G.room.kind, D = CONFIG.pact.deadline;
  if (k !== 'combat' && k !== 'fountain') return;
  if (!G.deadline || G.deadline.biome !== G.biome) G.deadline = { biome: G.biome, t: 0, limit: pactAt(D.limit, 'deadline'), drain: 0, out: false };
  const d = G.deadline, p = G.player;
  d.t += dt;
  if (d.t < d.limit || !p || p.dead) return;
  if (!d.out) { d.out = true; RunLog.ev('deadline:out'); banner('Deadline passed', `−${D.drain} HP every second until the boss`, 1.8); Sfx.play('hurt'); }
  d.drain += D.drain * dt;
  if (d.drain >= 1) {
    const n = Math.floor(d.drain); d.drain -= n;
    if (G.god) return;
    p.hp -= n; p.hpLagDelay = 0.35;
    const was = G.hurtSrc; G.hurtSrc = 'Deadline: torch out'; RunLog.hit(n);
    if (p.hp <= 0) playerDie();
    G.hurtSrc = was;
  }
}
function deadlineLeft() { return G.deadline && pr('deadline') ? G.deadline.limit - G.deadline.t : null; }

// --- end of a run: the record for the weapon ------------------------------------------------
// --- 0.97.50 (decision 009): feats per weapon, no power. Recorded from normal runs only (not the Lab, the Weekly or god mode). ---
function featsOn() { return CONFIG.feats.on && !!Pact.data && !G.lab && !G.week && !G.god && !G.bot && !WIKI_MODE; }
function featOf(w) { const F = Pact.data.feats || (Pact.data.feats = {}); return F[w] || (F[w] = { c: [0, 0, 0, 0], s: 0 }); }
function masteryOf(w) { const M = Pact.data.mastery || (Pact.data.mastery = {}); return M[w] || (M[w] = { r: 0, wn: 0, b: 0 }); }
function featBossDown() {   // called when a boss falls; the damage taken in this room is the fight's
  if (!featsOn() || !PACT_WEAPONS.includes(G.weapon)) return;
  const C = CONFIG.feats, w = G.weapon, i = G.biome, m = masteryOf(w); m.b++;
  const dmg = (RunLog.room && RunLog.room.dmg) || 0, cap = C.clean[w];
  if ((G.pactLevel || 0) >= C.minPact && i >= 0 && i < 4) {
    const f = featOf(w);
    if (dmg <= cap) { if (!f.c[i]) { f.c[i] = 1; RunLog.ev('feat:clean' + i); toast(`Feat: clean kill with the ${WEAPON_NAMES[w]}`); } }
    else if (dmg <= cap * (1 + C.nearFrac)) RunLog.ev('featNear:clean' + i, dmg);
  }
  Pact.write();
}
function featRunEnd(victory) {   // from pactRecordRun: runs, wins, swift
  if (!featsOn() || !PACT_WEAPONS.includes(G.weapon)) return;
  const C = CONFIG.feats, w = G.weapon, m = masteryOf(w); m.r++;
  if (victory) {
    m.wn++;
    if ((G.pactLevel || 0) >= C.minPact) {
      const f = featOf(w);
      if (G.runTime < C.swift) { if (!f.s) { f.s = 1; RunLog.ev('feat:swift'); } }
      else if (G.runTime < C.swift * (1 + C.nearFrac / 5)) RunLog.ev('featNear:swift', Math.round(G.runTime));
    }
  }
}

function pactRecordRun(victory) {
  G.pactRecord = false; G.variantFirst = false; G.variantNew = null;
  if (featsOn()) { featRunEnd(victory); Pact.write(); }   // 0.97.50 (decision 009)
  if (!victory || G.bot || G.god || WIKI_MODE || !Pact.data) return;
  if (G.pactLevel > 0) Pact.data.wins++;
  const vBefore = variantsOf(G.weapon).filter(v => variantEligible(v.id)).map(v => v.id);   // 0.97.64 (decision 014): every variant whose Pact gate this win passes
  const rec = { lv: G.pactLevel, time: +G.runTime.toFixed(1), ranks: Object.assign({}, G.pact), v: VERSION, date: new Date().toISOString(), tal: G.tal ? G.tal.slice() : undefined };   // 0.97.74: the talents it was won with
  if (G.variant) { G.variantFirst = !Pact.data.bestV[G.variant]; G.pactRecord = Pact.offer(G.variant, rec, 'bestV'); }   // 0.97.31: a variant keeps its own record (first win: the crest on the weapon card)
  else G.pactRecord = Pact.offer(G.weapon, rec);
  G.variantNew = (variantsOf(G.weapon).find(v => !vBefore.includes(v.id) && variantEligible(v.id)) || {}).id || null;   // 0.97.31: this win opened (or made buyable) a variant
  Pact.write();
}
