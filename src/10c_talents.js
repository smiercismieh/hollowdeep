// =====================================================================================
// §10c TALENTS (0.97.74, decision 017, HD-045): one tree per variant, 3 tiers x (A, B or none)
// =====================================================================================
// A tier opens when the variant has a win at Pact >= CONFIG.talents.tiers[t].pact (its own record: Pact.data.best[weapon] for a base,
// bestV[variant] for a variant) and its price is paid once; both talents of the tier open together and the pick is free to change.
// In a run: G.tal = [t1, t2, t3] (talent ids or null), frozen at run start (SUSPEND_KEYS). G.tal null = every talent hook returns early,
// so a run without talents is the plain variant to the bit (the Pact 0 replay). Weekly: none. Lab: the saved picks, gates and price ignored.
// Numbers: CONFIG.talents.n[id]. A talent that changes a config table reads it through talCfg() (a per-run copy, never a mutated CONFIG).
const TALENT_TREES = {
  blade: [['longEdge', 'quickHands'], ['rootedSpin', 'piercingLunge'], ['lightFeet', 'footworkGuard']],
  rogue: [['flanker', 'heartseeker'], ['thickSmoke', 'quickSmoke'], ['smokeCloak', 'shadowRun']],
  maul: [['quickWind', 'deepWind'], ['faultLine', 'epicentre'], ['anchoredWind', 'rollingWind']],
  bow: [['longshot', 'quickDraw'], ['wideFan', 'tightFan'], ['deflectingDraw', 'skirmisher']],
  volley: [['closeQuarters', 'throughShot'], ['focalRecall', 'barbedReturn'], ['tripwire', 'arrowStep']],
  rain: [['pinningDraw', 'quickNock'], ['homingStorm', 'longRain'], ['rainCloak', 'stormrunner']],
  staff: [['lance', 'scatter'], ['snapRune', 'echoRune'], ['chargeWard', 'strafingCasts']],
  glyphs: [['repellingBolts', 'drawingBolts'], ['chainGlyphs', 'mineField'], ['wardingGlyphs', 'fleetGlyphs']],
  summoner: [['markingBolts', 'spikeBolts'], ['greaterDemon', 'boundStrikes'], ['bloodBond', 'soulSwap']],
};
const TALENT_AXES = ['Attack', 'Special', 'Defence or feet'];
// card text (decision 013 style): a name, a one-line headline, at most 2 rows; **value** = bold, [word|kw] = keyword
const TALENT_TEXT = {
  longEdge: ['Long Edge', 'Longer reach, narrower swing', ['Swings 1-2: reach **88 → 102**', 'Arc **130° → 90°**']],
  quickHands: ['Quick Hands', 'Faster swings, lighter hits', ['Swings 1-2 **20%** faster', 'Damage **20 → 17**']],
  rootedSpin: ['Rooted Spin', 'Spin where you stand', ['No lunge', 'Radius **90 → 110**']],
  piercingLunge: ['Piercing Lunge', 'The lunge cuts through', ['Lunge hits **20** on its path', 'Spin radius **90 → 70**']],
  lightFeet: ['Light Feet', 'Move freely, no swing armour', ['Swing move **×0.35 → ×0.65**', 'No swing [armour|armour]']],
  footworkGuard: ['Footwork Guard', 'Armour after a dash only', ['[Armour|armour] **0.25 s** after a dash', 'No swing [armour|armour]']],
  flanker: ['Flanker', 'Backstab from the flank', ['Backstab zone **wider**', 'Backstab **×1.5 → ×1.3**']],
  heartseeker: ['Heartseeker', 'Only dead behind, but deep', ['Backstab zone **narrower**', 'Backstab **×1.5 → ×1.75**']],
  thickSmoke: ['Thick Smoke', 'Longer smoke, closer foes', ['[Vanish|vanish] **1.4 → 2.2 s** · Radius **−27%**', 'Cooldown **6 → 8 s** · Window **2 s**']],
  quickSmoke: ['Quick Smoke', 'Short smoke, more ambushes', ['[Vanish|vanish] **0.7 s** · Cooldown **4 s**', 'Window **1 s** · breaks no guard']],
  smokeCloak: ['Smoke Cloak', 'Damage halved in the shadow', ['Take **50%** less damage hidden', 'Hidden move **×1.15 → ×1**']],
  shadowRun: ['Shadow Run', 'Faster shadow, softer ambush', ['Move while hidden **×1.15 → ×1.4**', 'Window **2 s**: **×1.5**, not [crit|crit]s']],
  quickWind: ['Quick Wind', 'Faster slam, not heavy', ['Wind **0.5 → 0.4 s** · Slam **48 → 40**', 'Radius **−15%** · [Stagger|stagger] **0.5 s**']],
  deepWind: ['Deep Wind', 'Longer wind, harder slam', ['Wind **0.8 s** · Slam **48 → 62**', '[Stagger|stagger] **1.2 s** · less [armour|armour]']],
  faultLine: ['Fault Line', 'A longer line of bursts', ['Bursts **3 → 5**', 'Damage **22 → 15**']],
  epicentre: ['Epicentre', 'One quake round you', ['**50** round you, it [staggers|stagger]', 'Cooldown **5 → 7 s**']],
  anchoredWind: ['Anchored Wind', 'Wind without being moved', ['No shove or pull while winding', 'Move while winding **×0.4 → ×0.2**']],
  rollingWind: ['Rolling Wind', 'Walk while winding, no armour', ['Move while winding **×0.4 → ×0.8**', 'No wind [armour|armour]']],
  longshot: ['Longshot', 'Longer draw, heavier arrow', ['Full draw **0.8 → 1.2 s**', 'Charged shot **×2 → ×3**']],
  quickDraw: ['Quick Draw', 'Shorter draw, not heavy', ['Full draw **0.8 → 0.55 s**', 'Charged **×2 → ×1.6**, not heavy']],
  wideFan: ['Wide Fan', 'Five arrows, lighter', ['Arrows **3 → 5**', 'Damage **22 → 13**']],
  tightFan: ['Tight Fan', 'Three arrows on one line', ['Damage **22 → 16**', 'Cooldown **4 → 8 s**']],
  deflectingDraw: ['Deflecting Draw', 'A full draw cuts through shots', ['Charged shots destroy foe shots', 'Charged **×1.85** · draw move **×0.3**']],
  skirmisher: ['Skirmisher', 'Walk as you draw, slower draw', ['Draw move **×0.55 → ×0.85**', 'Full draw **0.8 → 1 s**']],
  closeQuarters: ['Close Quarters', 'Short flight, harder arrows', ['Range **−53%**', 'Damage **14 → 15**']],
  throughShot: ['Through-Shot', 'Arrows pierce one foe', ['Pierces **1** foe', 'Damage **14 → 11**']],
  focalRecall: ['Focal Recall', 'Call arrows to the cursor', ['Recalled arrows fly to the cursor', 'Recall damage **12 → 9**']],
  barbedReturn: ['Barbed Return', 'Recall stops in the first foe', ['Each arrow stops at its first foe', 'Recall damage **12 → 14**']],
  tripwire: ['Tripwire', 'Planted arrows form tripwires', ['Crossing a line: [slow|slow] **30%**', 'Recall damage **12 → 10**']],
  arrowStep: ['Arrow Step', 'Dash to a planted arrow', ['Dash at an arrow: land on it', 'The arrow is picked up']],
  pinningDraw: ['Pinning Draw', 'A full draw pins a foe', ['[Pins|pin] a foe **0.5 s**', 'Charged shot no longer pierces']],
  quickNock: ['Quick Nock', 'No draw, faster taps', ['Shots every **0.4 → 0.36 s**', 'No charged shot (no guard break)']],
  homingStorm: ['Homing Storm', 'The rain follows its prey', ['Follows the first foe it hits', 'Damage per tick **8 → 6**']],
  longRain: ['Long Rain', 'Long, narrow rain', ['Lasts **1.2 → 2.4 s** · Radius **−29%**', 'Cooldown **6 → 11 s**']],
  rainCloak: ['Rain Cloak', 'Your rain shelters you', ['**25%** less damage in your rain', 'Cooldown **+1 s**']],
  stormrunner: ['Stormrunner', 'Run after you call rain', ['Move **×1.25** for **1.2 s** after a cast', 'Cooldown **+1 s**']],
  lance: ['Lance', 'One bolt that pierces', ['A burst is **1** bolt of **21**', 'Pierces every foe']],
  scatter: ['Scatter', 'Four bolts, close range', ['Bolts **3 × 7 → 4 × 5**', 'Range **−33%**']],
  snapRune: ['Snap Rune', 'A quicker, smaller rune', ['Erupts in **0.75 → 0.35 s**', 'Radius **−15%**, never heavy']],
  echoRune: ['Echo Rune', 'The rune erupts three times', ['**2** echoes at **40%**', 'Cooldown **4.5 → 7 s**']],
  chargeWard: ['Charge Ward', 'Full Charge takes a blow', ['At full Charge a hit is **×0.5**', 'Spends all Charge · once per **4.5 s**']],
  strafingCasts: ['Strafing Casts', 'Walk freely while casting', ['Move while casting **×0.7 → ×1**', 'Bolt range **−25%**']],
  repellingBolts: ['Repelling Bolts', 'Bolts push foes back', ['Knockback **70 → 160**', 'Damage **7 → 6**']],
  drawingBolts: ['Drawing Bolts', 'Bolts pull foes in', ['Bolts pull foes toward you', 'Damage **7 → 6**']],
  chainGlyphs: ['Chain Glyphs', 'One eruption sets off the rest', ['Sets off your nearby glyphs', 'Your other traps go at once']],
  mineField: ['Mine Field', 'More glyphs, smaller', ['Glyphs **3 → 5**', 'Radius **−25%**']],
  wardingGlyphs: ['Warding Glyphs', 'Glyphs stop shots', ['A foe shot that crosses one breaks', 'That glyph breaks, no eruption']],
  fleetGlyphs: ['Fleet Glyphs', 'Run after you set a glyph', ['Move **×1.3** for **0.8 s** after a cast', 'Arms in **0.6 → 0.9 s**']],
  markingBolts: ['Marking Bolts', 'The demon goes for your mark', ['It attacks the foe you last hit', 'Bolt damage **6 → 5**']],
  spikeBolts: ['Spike Bolts', 'Bolts pierce one foe', ['Pierces **1** foe', 'Bolt damage **6 → 4**']],
  greaterDemon: ['Greater Demon', 'A bigger, slower demon', ['Blows **20 → 32**, slower', 'Heavy (not bosses) · lives **×0.8**']],
  boundStrikes: ['Bound Strikes', 'It opens with a heavy blow', ['First blow: a heavy [crit|crit]', 'Lives **×0.6**']],
  bloodBond: ['Blood Bond', 'The demon takes half your hits', ['Half of each hit drains the demon', '**1 s** of its life per **8** damage']],
  soulSwap: ['Soul Swap', 'Dash to swap with the demon', ['Dash at the demon: swap places', 'Each swap: demon **−3 s**']],
};
const talName = id => (TALENT_TEXT[id] || [id])[0];
const talN = id => CONFIG.talents.n[id];
const talKey = (w, v) => v || w;
const talTree = key => TALENT_TREES[key] || null;

// --- in a run -------------------------------------------------------------------------------------------------------------------
function tal(id) { return !!G.tal && G.tal.includes(id); }
function talAny() { return !!G.tal; }
function talSetRun() {   // from applyMeta, after G.weapon / G.variant
  G.tal = null;
  if (!CONFIG.talents.on || G.week || !Save.data) return;
  const key = talKey(G.weapon, G.variant), tree = talTree(key); if (!tree) return;
  const d = talSave(key), pick = tree.map((pair, t) => (d.pick[t] && pair.includes(d.pick[t]) && (G.lab || tierState(key, t) === 'open')) ? d.pick[t] : null);
  if (pick.some(Boolean)) G.tal = pick;
}
// per-run copies of config tables: built once per (table, picks), never mutate CONFIG
const TAL_COPY = new Map();
const TAL_MODS = {
  blade(c) {
    const n = CONFIG.talents.n;
    if (tal('longEdge')) for (const h of c.combo.slice(0, 2)) { h.range = n.longEdge.range; h.arcDeg = n.longEdge.arc; }
    if (tal('quickHands')) for (const h of c.combo.slice(0, 2)) { h.windup /= n.quickHands.speed; h.active /= n.quickHands.speed; h.recovery /= n.quickHands.speed; h.dmg = Math.round(h.dmg * n.quickHands.dmg); }
    if (tal('rootedSpin')) { c.special.radius = n.rootedSpin.radius; c.special.lungeDist = 0; }
    if (tal('piercingLunge')) c.special.radius = n.piercingLunge.radius;
    if (tal('lightFeet')) { c.moveMultWhileAttacking = n.lightFeet.move; c.swingArmor = 1; }
    if (tal('footworkGuard')) c.swingArmor = 1;
  },
  rogue(c) {
    const n = CONFIG.talents.n;
    if (tal('flanker')) { c.backDeg = n.flanker.backDeg; c.backstab = n.flanker.mult; }
    if (tal('heartseeker')) { c.backDeg = n.heartseeker.backDeg; c.backstab = n.heartseeker.mult; }
    if (tal('thickSmoke')) Object.assign(c.vanish, { dur: n.thickSmoke.dur, radius: n.thickSmoke.radius, cooldown: n.thickSmoke.cooldown, window: n.thickSmoke.window });
    if (tal('quickSmoke')) Object.assign(c.vanish, { dur: n.quickSmoke.dur, cooldown: n.quickSmoke.cooldown, window: n.quickSmoke.window });
    if (tal('smokeCloak')) c.vanish.moveMult = n.smokeCloak.move;
    if (tal('shadowRun')) { c.vanish.moveMult = n.shadowRun.move; c.vanish.window = n.shadowRun.window; }   // 0.97.76: its window hits x1.5, not crits (bladeHit)
  },
  maul(c) {
    const n = CONFIG.talents.n;
    if (tal('quickWind')) { c.wind = n.quickWind.wind; c.slam.dmg = n.quickWind.dmg; c.slam.radius = n.quickWind.radius; c.stagger = n.quickWind.stagger; c.slam.light = true; }
    if (tal('deepWind')) { c.wind = n.deepWind.wind; c.slam.dmg = n.deepWind.dmg; c.slam.radius = n.deepWind.radius; c.stagger = n.deepWind.stagger; c.windArmor = 1 - (1 - c.windArmor) * n.deepWind.armorScale; }
    if (tal('faultLine')) Object.assign(c.quake, { count: n.faultLine.count, gap: n.faultLine.gap, dmg: n.faultLine.dmg });
    if (tal('epicentre')) Object.assign(c.quake, { count: 1, first: 0, radius: n.epicentre.radius, dmg: n.epicentre.dmg, cooldown: n.epicentre.cooldown, windup: n.epicentre.windup, epicentre: true });
    if (tal('anchoredWind')) c.windMove = n.anchoredWind.move;
    if (tal('rollingWind')) { c.windMove = n.rollingWind.move; c.windArmor = 1; }
  },
  bow(c) {   // the Bow and Downpour share it (Downpour shoots as the Bow)
    const n = CONFIG.talents.n;
    if (tal('longshot')) { c.chargeTime = n.longshot.chargeTime; c.chargeMult = n.longshot.chargeMult; }
    if (tal('quickDraw')) { c.chargeTime = n.quickDraw.chargeTime; c.chargeMult = n.quickDraw.chargeMult; c.chargedLight = true; }
    if (tal('wideFan')) { c.special.count = n.wideFan.count; c.special.damage = n.wideFan.dmg; }
    if (tal('tightFan')) { c.special.spread = n.tightFan.spread; c.special.damage = n.tightFan.dmg; c.special.cooldown = n.tightFan.cooldown; }
    if (tal('deflectingDraw')) { c.moveMultCharging = n.deflectingDraw.move; c.chargeMult = 1 + (c.chargeMult - 1) * n.deflectingDraw.bonus; c.deflect = true; }
    if (tal('skirmisher')) { c.moveMultCharging = n.skirmisher.move; c.chargeTime *= n.skirmisher.charge; }
    if (tal('pinningDraw')) { c.chargedPierce = 0; c.pin = true; }
    if (tal('quickNock')) { c.interval = n.quickNock.interval; c.noCharge = true; }
  },
  volley(c) {
    const n = CONFIG.talents.n;
    if (tal('closeQuarters')) { c.flight = n.closeQuarters.life; c.damage = n.closeQuarters.dmg; }
    if (tal('throughShot')) { c.pierce = n.throughShot.pierce; c.damage = n.throughShot.dmg; }
    if (tal('focalRecall')) { c.recallDamage = n.focalRecall.dmg; c.focal = true; }
    if (tal('barbedReturn')) { c.recallDamage = n.barbedReturn.dmg; c.barbed = true; }
    if (tal('tripwire')) c.recallDamage = Math.round(c.recallDamage * n.tripwire.recallMult);
  },
  rain(c) {
    const n = CONFIG.talents.n;
    if (tal('homingStorm')) { c.damage = n.homingStorm.dmg; c.homing = n.homingStorm.speed; }
    if (tal('longRain')) { c.duration = n.longRain.duration; c.radius = n.longRain.radius; c.cooldown = n.longRain.cooldown; }
    if (tal('rainCloak')) c.cooldown += n.rainCloak.cdAdd;
    if (tal('stormrunner')) c.cooldown += n.stormrunner.cdAdd;
  },
  staff(c) {   // Staff, Glyphs and Binder share the bolts and the rune numbers
    const n = CONFIG.talents.n;
    if (tal('lance')) { c.burst = 1; c.spread = [0]; c.bolt.damage = n.lance.dmg; c.bolt.pierce = 99; }
    if (tal('scatter')) { c.burst = n.scatter.spread.length; c.spread = n.scatter.spread.slice(); c.burstGap = 0; c.bolt.damage = n.scatter.dmg; c.bolt.life = n.scatter.life; }
    if (tal('snapRune')) { c.rune.delay = n.snapRune.delay; c.rune.radius *= n.snapRune.radius; c.rune.radiusPerCharge *= n.snapRune.radius; c.rune.light = true; }
    if (tal('echoRune')) { c.rune.cooldown = n.echoRune.cooldown; c.rune.echoes = n.echoRune.echoes; }
    if (tal('strafingCasts')) { c.moveMultFiring = n.strafingCasts.move; c.bolt.life *= n.strafingCasts.range; }
    if (tal('repellingBolts')) { c.bolt.knockback = n.repellingBolts.kb; c.bolt.damage = n.repellingBolts.dmg; }
    if (tal('drawingBolts')) { c.bolt.knockback = n.drawingBolts.kb; c.bolt.damage = n.drawingBolts.dmg; }
    if (tal('markingBolts')) c.bolt.damage = n.markingBolts.dmg;
    if (tal('spikeBolts')) { c.bolt.damage = n.spikeBolts.dmg; c.bolt.pierce = n.spikeBolts.pierce; }
  },
  glyphs(c) {
    const n = CONFIG.talents.n;
    if (tal('mineField')) { c.max = n.mineField.max; c.radius = n.mineField.radius; }
    if (tal('fleetGlyphs')) c.arm = n.fleetGlyphs.arm;
  },
  summoner(c) {
    const n = CONFIG.talents.n, d = c.demon;
    if (tal('markingBolts')) c.lash.dmg = n.markingBolts.lash;   // 10d
    if (tal('spikeBolts')) { c.lash.dmg = n.spikeBolts.lash; c.lash.reach = n.spikeBolts.reach; }
    if (tal('greaterDemon')) { const g = n.greaterDemon; Object.assign(d, { dmg: g.dmg, dmgPerCharge: g.dmgPerCharge, windup: g.windup, rest: g.rest, heavy: true }); d.life *= g.life; d.lifePerCharge *= g.life; }
    if (tal('boundStrikes')) { d.life *= n.boundStrikes.life; d.lifePerCharge *= n.boundStrikes.life; d.bound = true; }
  },
};
const TAL_BASE = { blade: () => CONFIG.blade, rogue: () => CONFIG.variants.rogue, maul: () => CONFIG.variants.maul, bow: () => CONFIG.bow, volley: () => CONFIG.variants.volley,
  rain: () => CONFIG.variants.rain, staff: () => CONFIG.staff, glyphs: () => CONFIG.variants.glyphs, summoner: () => CONFIG.variants.summoner };
function talCfg(name) {
  const base = TAL_BASE[name]();
  if (!G.tal) return base;
  const k = name + '|' + G.tal.join(',');
  let c = TAL_COPY.get(k);
  if (!c || c.__base !== base) { c = JSON.parse(JSON.stringify(base)); TAL_MODS[name](c); Object.defineProperty(c, '__base', { value: base }); TAL_COPY.set(k, c); }
  return c;
}
const bowCfg = () => talCfg('bow');
const staffCfg = () => talCfg('staff');

// --- gameplay hooks (each returns early unless its talent is picked) -------------------------------------------------------------
const TAL_FX = { mark: null };   // Marking Bolts: the foe the bolts last hit (a reference, never on G: the resume check)
const PIN_WALK = { move: 1, chase: 1, idle: 1, stalk: 1, walk: 1, prowl: 1, advance: 1, recover: 1, guard: 1 };   // states where a pinned foe stands still (attack moves still travel)
function talArrowHit(a, e) {   // updateArrows, after a hit that dealt damage
  if (a.pin && !e.def.boss && !e.def.part && !(e.pinImm > G.clock)) { const P = talN('pinningDraw'); e.pinT = P.dur; e.pinImm = G.clock + P.dur + P.immune; RunLog.ev('pin'); }
  if (a.bolt && tal('markingBolts')) TAL_FX.mark = e;
}
function talPin(e, dt) { e.pinT -= dt; if (PIN_WALK[e.state]) { e.vx = 0; e.vy = 0; } }
function talArmor(p, hit) {   // armorNow (09): the talents' share of the damage-taken factor; hit = a real hit (spends Charge Ward)
  let a = 1;
  if (tal('footworkGuard') && p.guardT > 0) a *= talN('footworkGuard').armor;
  if (tal('smokeCloak') && p.hidden > 0) a *= talN('smokeCloak').armor;
  if (tal('rainCloak') && G.rains && G.rains.some(q => q.t < RC().delay + RC().duration && dist(q.x, q.y, p.x, p.y) <= RC().radius)) a *= talN('rainCloak').armor;
  if (tal('chargeWard') && p.staff && p.staff.charge >= CONFIG.staff.chargeMax && G.clock >= (p.wardAt || -1e9) + talN('chargeWard').cd) {
    a *= talN('chargeWard').armor;
    if (hit) { p.staff.charge = 0; p.wardAt = G.clock; RunLog.ev('chargeWard'); ringFx(p.x, p.y, 8, 40, 0.25, '#d9b8ff', 4); }
  }
  if (tal('bloodBond') && G.allies && G.allies.length) a *= talN('bloodBond').share;
  return a;
}
function talAfterHurt(p, dmg) {   // hurtPlayer, after the damage: Blood Bond drains the demon by the half it took
  if (tal('bloodBond') && G.allies && G.allies.length) { const al = G.allies[0]; al.t += dmg / talN('bloodBond').perSec; RunLog.ev('bloodBond'); tellBondHit(p); }
}
function talBoost(p, mult, dur) { p.boost = mult; p.boostT = dur; }
function talPlayerTick(p, dt) {   // updatePlayer, before integrating: timed windows, Anchored Wind
  if (p.guardT > 0) p.guardT = Math.max(0, p.guardT - dt);
  if (p.boostT > 0) p.boostT = Math.max(0, p.boostT - dt);
  if (tal('anchoredWind') && p.maul) { p.kvx = 0; p.kvy = 0; p.pull = null; }
}
function talLungePath(p, sp) {   // Piercing Lunge: every foe the lunge passes takes one cut (it then takes no spin); never a guard break
  const P = talN('piercingLunge'), kx = Math.cos(sp.dir), ky = Math.sin(sp.dir);
  for (const e of G.enemies.slice()) {
    if (e.dead || sp.path.has(e.id) || dist(p.x, p.y, e.x, e.y) > p.r + e.r + P.pad) continue;
    sp.path.add(e.id); hitEnemy(e, P.dmg, { kind: 'special', kx, ky, kb: 160, shake: 0.06, noBreak: true });
  }
}
function talDashStart(p) {   // Arrow Step (Volley), Soul Swap (Binder): a dash aimed at the thing carries you onto it, untouchable the whole way
  const D = p.dash, ang = Math.atan2(D.dy, D.dx);
  const aimed = (x, y, reach, cone) => { const d = dist(p.x, p.y, x, y); return d > 8 && d <= reach && Math.abs(angDiff(ang, Math.atan2(y - p.y, x - p.x))) <= cone * Math.PI / 180 && hasLoS(p.x, p.y, x, y) ? d : 0; };
  if (tal('arrowStep') && G.planted && G.planted.length) {
    const N = talN('arrowStep'); let best = null, bd = 1e9;
    for (const q of G.planted) { const d = aimed(q.x, q.y, N.reach, N.coneDeg); if (d && d < bd) { bd = d; best = q; } }
    if (best) { D.dx = (best.x - p.x) / bd; D.dy = (best.y - p.y) / bd; D.dist = bd; G.planted.splice(G.planted.indexOf(best), 1); RunLog.ev('arrowStep'); }
  }
  if (tal('soulSwap') && G.allies && G.allies.length) {
    const N = talN('soulSwap'), al = G.allies[0], d = aimed(al.x, al.y, N.reach, N.coneDeg);
    if (d) { D.dx = (al.x - p.x) / d; D.dy = (al.y - p.y) / d; D.dist = d; D.swap = { x: p.x, y: p.y, al }; RunLog.ev('soulSwap'); }
  }
}
function talDashEnd(p) {
  if (tal('footworkGuard')) p.guardT = talN('footworkGuard').dur;
  const S = p.dash.swap;
  if (S && G.allies && G.allies.includes(S.al)) { S.al.x = S.al.px = S.x; S.al.y = S.al.py = S.y; S.al.t += talN('soulSwap').cost; ringFx(S.x, S.y, 6, 40, 0.3, '#ff6a8a', 4); }
}
function talRuneEcho(u) {   // Echo Rune: a Staff rune erupts again (twice, 0.5 s apart, 40%, never heavy); true = keep it
  if (u.glyph || !tal('echoRune')) return false;
  const N = talN('echoRune');
  if ((u.echo || 0) >= N.echoes) return false;
  if (!u.echo) u.dmg0 = u.dmg;
  u.echo = (u.echo || 0) + 1; u.dmg = u.dmg0 * N.mult; u.full = false; u.delay = u.t + N.gap; RunLog.ev('runeEcho');
  return true;
}
function talDeflect(a) {   // Deflecting Draw: a full-charge arrow destroys the foe shots it touches
  const pad = talN('deflectingDraw').pad;
  for (const pr of G.projectiles) if (!pr.caught && dist2(a.x, a.y, pr.x, pr.y) < ((pr.hitR || 5) + pad) ** 2) { pr.caught = true; RunLog.ev('shotCut'); sparks(pr.x, pr.y, 0, Math.PI, 6, 220, '#bff8ff', 0.2, 2); }
}
function talShotBlock(pr) {   // Warding Glyphs: a foe shot that crosses an armed glyph is destroyed; the glyph breaks without erupting
  if (!tal('wardingGlyphs') || !G.runes) return;
  for (const u of G.runes) {
    if (!u.glyph || u.broken || u.t < u.delay) continue;
    if (dist2(pr.x, pr.y, u.x, u.y) < (u.r * GLC().trigger + talN('wardingGlyphs').pad) ** 2) { pr.caught = true; u.broken = true; ringFx(u.x, u.y, 6, u.r * 0.6, 0.25, '#d9b8ff', 3); return; }
  }
}
function talChainGlyphs(u) {   // Chain Glyphs: an eruption sets off the armed glyphs within reach, nearest first, 0.1 s apart
  const N = talN('chainGlyphs');
  const near = G.runes.filter(v => v !== u && v.glyph && !v.broken && v.fuse === undefined && v.t >= v.delay && dist(u.x, u.y, v.x, v.y) <= N.reach).sort((a, b) => dist(u.x, u.y, a.x, a.y) - dist(u.x, u.y, b.x, b.y));
  near.forEach((v, k) => { v.fuse = N.gap * (k + 1); });
}
function talEpicentre(p, Q) {   // Epicentre: one burst round you after its wind-up; staggers like a full slam, never heavy
  for (const e of G.enemies.slice()) {
    if (e.dead || dist(p.x, p.y, e.x, e.y) > Q.radius + e.r) continue;
    const a = Math.atan2(e.y - p.y, e.x - p.x);
    hitEnemy(e, Q.dmg, { kind: 'special', kx: Math.cos(a), ky: Math.sin(a), kb: 260, shake: 0.08 });
    maulStagger(e);
  }
  ringFx(p.x, p.y, 10, Q.radius, 0.3, '#ffe6b0', 8); depthBurst(p.x, p.y, Q.radius * 0.8, '255,230,176'); shake(0.3); Sfx.play('swingHeavy'); RunLog.ev('epicentre');
}
function talHomeRain(q, R, dt) {   // Homing Storm: the rain drifts after the first foe it hit
  const e = G.enemies.find(f => f.id === q.tgt && !f.dead);
  if (!e) return;
  const d = dist(q.x, q.y, e.x, e.y), step = Math.min(d, R.homing * dt);
  if (d > 1) { q.x += (e.x - q.x) / d * step; q.y += (e.y - q.y) / d * step; }
}
function talTripPairs() { const N = talN('tripwire'), P = G.planted || [], out = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (dist(P[i].x, P[i].y, P[j].x, P[j].y) <= N.reach) out.push([P[i], P[j]]); return out; }
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
function talVolleyTick() {   // Tripwire: a foe on a line between two planted arrows is slowed
  if (!tal('tripwire')) return;
  const N = talN('tripwire'), pairs = talTripPairs(); if (!pairs.length) return;
  for (const e of G.enemies) {
    if (e.dead || e.def.part) continue;
    if (pairs.some(([a, b]) => segDist(e.x, e.y, a.x, a.y, b.x, b.y) <= e.r)) { if (!(e.tripAt > G.clock - N.dur)) RunLog.ev('tripwire'); e.tripAt = G.clock; applySlow(e, N.slow, N.dur); }
  }
}
function talDrawTripwires() {
  ctx.save(); ctx.strokeStyle = 'rgba(140,240,255,0.45)'; ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]);
  for (const [a, b] of talTripPairs()) { ctx.beginPath(); ctx.moveTo(a.x, a.y - 4); ctx.lineTo(b.x, b.y - 4); ctx.stroke(); }
  ctx.restore();
}

// --- in the hub: gates, prices, picks ---------------------------------------------------------------------------------------------
function talSave(key) {
  const T = Save.data.talents || (Save.data.talents = {});
  return T[key] || { paid: [false, false, false], pick: [null, null, null] };
}
function talRecord(key) { const P = Pact.data; if (!P) return null; return VARIANT_BY_ID[key] ? (P.bestV || {})[key] || null : (P.best || {})[key] || null; }
function tierGateMet(key, t) { const r = talRecord(key); return TRIAL_ON || (!!r && r.lv >= CONFIG.talents.tiers[t].pact); }
function tierState(key, t) {   // 'open' (paid, gate met), 'buy' (gate met, unpaid), 'locked'
  if (!tierGateMet(key, t)) return 'locked';
  return TRIAL_ON || talSave(key).paid[t] ? 'open' : 'buy';
}
function tierGateText(t) { const p = CONFIG.talents.tiers[t].pact; return p > 0 ? `Win at Pact ${p}` : 'Any win'; }
function buyTier(key, t) {
  const price = CONFIG.talents.tiers[t].price;
  if (tierState(key, t) !== 'buy' || Save.data.embers < price) return false;
  Save.data.embers -= price;
  const d = talSave(key); d.paid = d.paid.slice(); d.paid[t] = true;
  Save.data.talents[key] = d; Save.write(); Sfx.play('buy');
  return true;
}
function pickTalent(key, t, id) {   // id null = none
  const tree = talTree(key); if (!tree || tierState(key, t) !== 'open' || (id && !tree[t].includes(id))) return false;
  const d = talSave(key); d.pick = d.pick.slice(); d.pick[t] = id;
  Save.data.talents[key] = d; if (!TRIAL_ON) Save.write();
  return true;
}
function talSanitize(o) {   // Save.load: keeps only known keys, tiers and ids
  const out = {};
  if (!o || typeof o !== 'object') return out;
  for (const key in TALENT_TREES) {
    const r = o[key]; if (!r || typeof r !== 'object') continue;
    const paid = [0, 1, 2].map(t => !!(Array.isArray(r.paid) && r.paid[t] === true));
    const pick = [0, 1, 2].map(t => Array.isArray(r.pick) && TALENT_TREES[key][t].includes(r.pick[t]) ? r.pick[t] : null);
    if (paid.some(Boolean) || pick.some(Boolean)) out[key] = { paid, pick };
  }
  return out;
}
