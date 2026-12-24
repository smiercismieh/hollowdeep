// =====================================================================================
// §13d CO-OP, prototype (HD-099, decision 034; branch only): two heroes in one run. G.coop is null in every normal run, and every hook
// returns at once then, so the plain game is untouched.
// The game's code reads ONE player: G.player with G.stats, G.boons, G.weapon ... So a hero is that whole set of fields (HERO_KEYS), and
// `heroUse(i)` puts hero i's set on G (the same trick as Shade's decoy, 10b). Hero 0 is on G unless someone else's turn is running.
//   heroes act in turn        their own input, body, shots, runes, fires (coopMate)
//   a foe acts on ONE hero    foeHero: the nearest, kept until it is back to walking (coopFoe)
//   shared danger             shots, hazards, rings, pools, zones, nozzles test every hero (eachHero)
//   a blow at one hero        also lands on the other when they stand in the same swing (coopSplash)
//   death                     a fallen hero is back when the room is won; the run ends when nobody stands
// A co-op run is a Lab run (G.lab.mode 'coop'): nothing is saved, banked or recorded.
// Not done here (decision 034): boss floor attacks inside a boss's own update test only its target, plus the splash rule.
// =====================================================================================
CONFIG.coop = {
  budget: 2, bossHp: 2,                // foes per room and boss HP for two, provisional (bots, 24 runs: 1.6 / 1.7 far easier than solo, 2.4 / 2.4 rooms 5-9 s longer)
  reviveHp: 0.4,                       // share of max HP a fallen hero returns with
  keep: 0.8, retarget: 0.6,            // a walking foe changes its target every `retarget` s, only for one nearer than keep x the distance
  splashPad: 26, splashDeg: 100,       // the swing that met one hero reaches the other: at most this much farther, within this cone
  follow: 90,                          // the bot partner waits this close to you between fights
  colors: ['#7ff0ff', '#ffb84d'],
};
const HERO_KEYS = ['player', 'stats', 'boons', 'weapon', 'variant', 'tal', 'boonRej', 'boonCd', 'slotRej', 'slotCd', 'banished', 'fortifyHp', 'bonusMaxHp', 'rerolls',
  'metaHp', 'metaMove', 'arrows', 'runes', 'fires', 'planted', 'recalls', 'allies', 'rains', 'decoy'];

function heroUse(i) {
  const C = G.coop; if (C.cur === i) return;
  const a = C.heroes[C.cur], b = C.heroes[i], m = PLAYER_MUZZLE;
  for (const k of HERO_KEYS) { a[k] = G[k]; G[k] = b[k]; }
  a.proxy = DECOY_PROXY; DECOY_PROXY = b.proxy || null;   // two Shades: each has a decoy of its own
  a.muzzle = [m.x, m.y, m.at]; [m.x, m.y, m.at] = b.muzzle || [0, 0, -1e9];
  C.cur = i;
}
function withHero(i, fn) { const was = G.coop.cur; heroUse(i); try { return fn(G.player, i); } finally { heroUse(was); } }
// fn for every hero (the plain game: once, for the player)
function eachHero(fn) {
  if (!G.coop) { fn(G.player, 0); return; }
  for (let i = 0; i < G.coop.heroes.length; i++) withHero(i, fn);
}
const heroBody = i => i === G.coop.cur ? G.player : G.coop.heroes[i].player;
function heroNear(x, y) {   // the nearest hero still standing (hero 0 when nobody is)
  let best = 0, bd = Infinity;
  for (let i = 0; i < G.coop.heroes.length; i++) { const p = heroBody(i), d = p.dead ? 1e8 : dist(x, y, p.x, p.y); if (d < bd) { bd = d; best = i; } }
  return best;
}
const heroDist = (x, y) => { const p = G.coop ? heroBody(heroNear(x, y)) : G.player; return dist(x, y, p.x, p.y); };

// --- start and end ------------------------------------------------------------------------------
// opts: { weapon, variant, mate: { weapon, persona, input }, seed }. mate.input(dt) returns an input record; without it the bot plays.
function coopStart(opts) {
  G.coop = null; Sfx.init();
  G.hubConfirm = false; G.pactOpen = false; G.labOpen = false; G.settingsOpen = false; G.coopOpen = false;
  G.lab = { mode: 'coop', opts: { mode: 'coop', stage: { b: 0, at: 'start' }, weapon: opts.weapon, variant: opts.variant || null, coop: opts }, info: { mode: 'coop', mate: opts.mate.weapon } };
  newRun(opts.seed);
  G.state = 'play'; acc = 0; Input.attackAt = Input.specialAt = Input.dashAt = -1e9; Input.lmb = false;
  const h = { player: null, stats: null, boons: [], weapon: opts.mate.weapon || 'bow', variant: opts.mate.variant || null, tal: null, boonRej: {}, boonCd: {}, slotRej: {}, slotCd: {}, banished: [], fortifyHp: 0,
    bonusMaxHp: 0, rerolls: 0, metaHp: G.metaHp, metaMove: G.metaMove, arrows: [], runes: [], fires: [], planted: [], recalls: [], allies: [], rains: [], decoy: null };
  G.coop = { cur: 0, heroes: [{}, h], input: opts.mate.input || null, bot: coopBot(opts.mate.persona), target: new WeakMap(), foe: null, inSplash: false,
    tally: [0, 1].map(() => ({ hits: 0, dmg: 0, downs: 0, dealt: 0 })), clear: [] };
  withHero(1, () => { G.player = makePlayer(); recalcStats(); const p = G.player; p.hp = p.hpLag = p.maxHp; });
  G.budget *= CONFIG.coop.budget; G.waveBudgets = G.waveBudgets.map(b => b * CONFIG.coop.budget);   // the first room was built before the partner came
  if (opts.mate.tal) G.coop.heroes[1].tal = opts.mate.tal;
  coopEnter();
  if (Net.on() && opts.mate.input) netBegin();   // 13f: the guest's screen starts too
}
function coopBot(persona) {   // a second autopilot with its own memory; its own random stream, never G.rng
  const b = Object.assign(Object.create(Bot), { src: Object.assign({}, Bot.src), rng: new RNG(177), strafe: -1, strafeT: 0, seenMap: new WeakMap(),
    nav: { arena: null, cell: 20, cols: 0, rows: 0, free: null, goal: -1, field: null } });
  b.setPersona(persona);
  return b;
}
function coopClearRoom() {   // clearRoomEntities empties hero 0's lists; these are the others'
  for (let i = 1; i < G.coop.heroes.length; i++) withHero(i, () => { for (const k of ['arrows', 'runes', 'fires', 'allies', 'rains']) G[k].length = 0; G.planted = []; G.recalls = []; G.decoy = null; });
}
function coopEnter() {   // after enterRoom placed hero 0: everybody stands, side by side
  G.coop.target = new WeakMap();
  eachHero((p, i) => {
    if (p.dead) coopRise(p);
    if (!i) { p.x = p.px = 604; collideWorld(p, p.r); p.px = p.x; p.py = p.y; return; }
    const q = findFreeNear(676, FLOOR.y1 - 46, p.r); p.x = p.px = q.x; p.y = p.py = q.y;
    p.vx = p.vy = p.kvx = p.kvy = 0; p.dash = p.atk = p.spec = p.pull = p.maul = p.quake = null; p.maulRec = 0; p.hidden = 0; p.aim = -Math.PI / 2;
  });
}

// --- a step -------------------------------------------------------------------------------------
function coopMate(dt) {   // the partner's turn, right after the player's (15_update)
  const C = G.coop;
  withHero(1, p => {
    p.px = p.x; p.py = p.y;
    if (p.hpLagDelay > 0) p.hpLagDelay -= dt; else p.hpLag = Math.max(p.hp, p.hpLag - Math.max(25, (p.hpLag - p.hp) * 3.5) * dt);
    if (p.dead) return;
    updatePlayer(dt, G.exit ? NO_INPUT : C.input ? C.input(dt) : coopThink(dt));
  });
}
function coopThink(dt) {   // the bot partner: fights like the autopilot, between fights it stays near you and leaves doors and rewards alone
  const B = G.coop.bot, s = B.think(dt), p = G.player, lead = heroBody(0);
  if (G.enemies.length || G.spawns.length || lead.dead) return s;
  s.lmb = false; s.mx = s.my = 0; s.specialAt = s.dashAt = -1e9;
  if (dist(p.x, p.y, lead.x, lead.y) > CONFIG.coop.follow) { const v = B.navDir(lead.x, lead.y), l = Math.hypot(v.x, v.y) || 1; s.mx = v.x / l; s.my = v.y / l; }
  return s;
}
function coopShots(dt) {   // the partner's arrows, runes, fires, demon (their hits read the partner's boons)
  withHero(1, () => {
    updateArrows(dt); if (G.variant === 'volley') updateVolley(dt);
    if (G.allies.length) updateAllies(dt); if (G.rains.length) updateRains(dt);
    updateRunes(dt); updateFires(dt);
  });
}
function coopBodies() {   // the partner's body against the foes (separateBodies does hero 0) and the walls
  const p = heroBody(1); if (p.dead) return;
  if (!p.dash) for (const a of G.enemies) {
    if (a.airborne || a.def.ghost) continue;
    const dx = a.x - p.x, dy = a.y - p.y, min = a.r + p.r, d2 = dx * dx + dy * dy;
    if (d2 >= min * min || d2 < 1e-8) continue;
    const d = Math.sqrt(d2), push = min - d, nx = dx / d, ny = dy / d, wp = a.def.boss || a.def.part ? 1 : 0.5;
    p.x -= nx * push * wp; p.y -= ny * push * wp; a.x += nx * push * (1 - wp); a.y += ny * push * (1 - wp);
  }
  collideWorld(p, p.r);
}
// Which hero this foe acts on: kept through a whole attack, looked at again while it walks (or a boss idles).
function foeHero(e) {
  const C = G.coop, K = CONFIG.coop;
  if (e.decoyT > 0 || e.onDemon) for (let i = 0; i < 2; i++) { const h = i === C.cur ? G : C.heroes[i]; if (e.decoyT > 0 ? h.decoy : h.variant === 'summoner' && h.allies && h.allies.length) return i; }   // lured by a decoy or a demon: it acts on that hero
  let t = C.target.get(e);
  if (!t) { t = { i: heroNear(e.x, e.y), at: G.time + K.retarget }; C.target.set(e, t); }
  const n = heroNear(e.x, e.y);
  if (heroBody(t.i).dead) t.i = n;
  else if (G.time >= t.at && (e.wantsMove || e.state === 'idle')) {
    t.at = G.time + K.retarget;
    const a = heroBody(t.i), b = heroBody(n);
    if (n !== t.i && dist(e.x, e.y, b.x, b.y) < dist(e.x, e.y, a.x, a.y) * K.keep) t.i = n;
  }
  return t.i;
}
function coopFoe(e, dt) {
  const C = G.coop; C.foe = e;
  try { withHero(foeHero(e), () => updateEnemy(e, dt)); } finally { C.foe = null; }
}
// From hurtPlayer, before anything else: a foe's blow is aimed at the hero on G; whoever stands in the same swing takes it too.
function coopSplash(dmg, sx, sy) {
  const C = G.coop, K = CONFIG.coop; if (!C.foe || C.inSplash || !Number.isFinite(sx)) return;
  const p = G.player, d0 = dist(sx, sy, p.x, p.y), noParry = G.noParry;
  C.inSplash = true;
  try {
    for (let i = 0; i < C.heroes.length; i++) {
      const q = heroBody(i); if (i === C.cur || q.dead) continue;
      const cone = noParry || d0 < 8 || Math.abs(angDiff(Math.atan2(p.y - sy, p.x - sx), Math.atan2(q.y - sy, q.x - sx))) <= K.splashDeg * Math.PI / 360;
      if (cone && dist(sx, sy, q.x, q.y) <= d0 + K.splashPad) withHero(i, () => hurtPlayer(dmg, sx, sy));
    }
  } finally { C.inSplash = false; G.noParry = noParry; }
}
function coopHurt(dmg) { const t = G.coop.tally[G.coop.cur]; t.hits++; t.dmg += dmg; }

// --- falling and rising -------------------------------------------------------------------------
function coopDown(p) {   // from playerDie: true = the run goes on
  const C = G.coop; C.tally[C.cur].downs++;
  dots(p.x, p.y, 30, 240, CONFIG.coop.colors[C.cur], 0.9, 4, -40); ringFx(p.x, p.y, 10, 120, 0.6, CONFIG.coop.colors[C.cur], 6); Sfx.play('death');
  if (C.heroes.every((h, i) => heroBody(i).dead)) return false;
  toast(C.cur ? 'Your partner has fallen: win the room to bring them back' : 'You have fallen: your partner fights on');
  return true;
}
function coopRise(p) {
  p.dead = false; p.hp = p.hpLag = Math.max(1, Math.round(p.maxHp * CONFIG.coop.reviveHp)); p.hurtT = CONFIG.meta.reviveInvuln; p.dash = p.atk = p.spec = p.pull = null;
  ringFx(p.x, p.y, 10, 90, 0.5, '#ffd66e', 6);
}
function coopTick() {   // the room is won: the fallen stand up
  const r = G.room, safe = r.phase === 'reward' || r.phase === 'open' || (r.kind === 'boss' && G.bossDefeatT >= 0);
  if (safe) eachHero(p => { if (p.dead) { coopRise(p); Sfx.play('revive'); } });
}
// The room's boon: the partner's own offer from its own build; the bot takes its card at once.
function coopMateBoon(door) {
  if (G.coop.input && Net.on()) { netOffer(door); return; }   // a person: their cards go to their screen (13f)
  withHero(1, () => { openBoonPick(null, door); if (G.state === 'boon') pickBoon(botBoonPick()); });
  G.toasts.length = 0;
}

// --- drawing (provisional look, no pick yet) ----------------------------------------------------
const coopLocal = () => G.coop.local || 0;   // which hero this screen belongs to (1 on the guest's)
const coopOther = () => 1 - coopLocal();
function drawCoopFloor() {   // the partner's own floor marks and a ring under each hero
  withHero(coopOther(), () => { drawFires(); drawRunes(); });
  eachHero((p, i) => {
    if (p.dead) return;
    ctx.save(); ctx.strokeStyle = CONFIG.coop.colors[i]; ctx.globalAlpha = 0.75; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(p.x, p.y + 13, 21, 8, 0, 0, TAU); ctx.stroke(); ctx.restore();
  });
}
function drawCoopTags(alpha) {   // over the bodies: the partner's name and HP; a mark where a hero fell
  eachHero((p, i) => {
    const x = p.dead ? p.x : ix(p, alpha), y = (p.dead ? p.y : iy(p, alpha)) - 58, col = CONFIG.coop.colors[i];
    if (p.dead) {
      ctx.save(); ctx.globalAlpha = 0.55 + 0.25 * Math.sin(AT * 4); ctx.strokeStyle = col; ctx.lineWidth = 3; drawDiamond(p.x, p.y, 12); ctx.stroke(); ctx.restore();
      fitText(i !== coopLocal() ? 'Partner down' : 'You are down', p.x, p.y - 26, 120, 12, col, 'center', '800'); return;
    }
    if (i === coopLocal()) return;
    const w = 46, k = clamp(p.hp / p.maxHp, 0, 1), l = clamp(p.hpLag / p.maxHp, 0, 1);
    ctx.fillStyle = 'rgba(8,5,14,0.8)'; ctx.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 8);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - w / 2, y, w * l, 5); ctx.fillStyle = k < 0.3 ? '#ff5a6e' : col; ctx.fillRect(x - w / 2, y, w * k, 5);
  });
}
