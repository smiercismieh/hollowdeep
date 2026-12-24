// =====================================================================================
// §13g ROOM GOALS (experiment, HD-101): two combat rooms a biome are not "clear the waves". Rules only, drawing in 16y.
//   totem  a summoning totem calls a small group every few seconds until it is broken; only whoever stands in its circle can hurt it.
//   hunt   a marked commander: foes in its circle hit harder, move and recover faster and take less damage. While it lives
//          reinforcements come; its fall ends them. Wind-ups never get shorter.
// Which chambers: goalFor(), a pure function of the seed, so it needs no run state and draws nothing from G.rng.
// G.goal = { kind, id, x, y, cd, cast, spent, wave, veilT, down } | null; id = the totem's / the commander's enemy id (0 = not out yet).
// Foes called past the chamber's budget (e.extra) give no Embers and no on-kill effects: a standing totem is not a farm.
// =====================================================================================
let ledMult = 1;   // damage of the foe being updated (the commander's circle), read by hurtPlayer
CONFIG.enemies.totem = { hp: CONFIG.roomGoals.totem.hp, radius: 20, speed: 0, accel: 0, cost: 0, embers: 0, kbResist: 1 };
ENEMY_DEFS.totem = {
  cfg: CONFIG.enemies.totem, color: '#be78ff', name: 'Summoning Totem', flavor: 'It calls, and the crypt answers.', part: true, world: true,   // world: not hurt by the room's own dangers
  init(e) { e.state = 'stand'; },
  update(e) { e.vx = e.vy = e.kvx = e.kvy = 0; },
  immune(e, o, kind) {   // a blow from outside the circle dies on it
    const p = G.player, R = CONFIG.roomGoals.totem.ring;
    if (dist2(p.x, p.y, e.x, e.y) < R * R) return false;
    if (kind === 'burn') return true;
    const a = Math.atan2(p.y - e.y, p.x - e.x);
    if (G.goal) G.goal.veilT = 0.25;
    sparks(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R, a, 0.9, 7, 260, '#d9b0ff', 0.25, 2); Sfx.play('block');
    return true;
  },
  onDeath(e) {
    G.lastKillX = e.x; G.lastKillY = e.y + 40;
    if (G.goal) G.goal.down = true;
    ringFx(e.x, e.y, 20, CONFIG.roomGoals.totem.ring, 0.5, '#be78ff', 8); smoke(e.x, e.y - 30, 14, 'rgba(70,40,110,0.55)', 16, 150); shake(0.4);
  },
};
function goalFor(biome, chamber) {
  const Q = CONFIG.roomGoals, B = CONFIG.biomes[biome]; if (!Q.on) return null;
  const R = new RNG(fnv1a(`${G.seed}|goal|${biome}`)), hunt = R.pick(B.eliteChambers), totem = R.pick(Q.totem.chambers);
  return chamber === hunt ? 'hunt' : chamber === totem ? 'totem' : null;
}
function goalFoe() { const g = G.goal; if (!g || !g.id || g.down) return null; for (const e of G.enemies) if (e.id === g.id) return e.dead ? null : e; return null; }
function initGoal() {   // startChamber, after the chamber's budget is known
  const kind = G.duel ? null : goalFor(G.biome, G.chamber); G.goal = null; if (!kind) return;
  const s = goalSpot(kind === 'totem' ? 58 : 40);
  G.goal = { kind, id: 0, x: s.x, y: s.y, cd: CONFIG.roomGoals.totem.first, cast: 0, spent: 0, wave: 0, veilT: 0, down: false };
  if (kind === 'totem') { const e = makeEnemy('totem', s.x, s.y); e.age = 5; G.goal.id = e.id; G.enemies.push(e); }
}
function goalSpot(r) {   // the middle of the far half first; never above y 260, so the horns stay clear of the doors
  for (const [x, y] of [[640, 260], [640, 300], [560, 270], [720, 270], [640, 350], [480, 270], [800, 270], [640, 420], [400, 330], [880, 330]]) if (circleFree(x, y, r, 6)) return { x, y };
  return findFreeNear(640, 300, r);
}
function goalGroup(budget, at, near, extra, last) {   // spawnWave's group, round a point; returns what it cost
  const { list } = composeWave(budget, false), plan = riskAffixes(list, affixPlan(list, last)), W = CONFIG.waves; let cost = 0;
  list.forEach((t, i) => {
    const c = CONFIG.enemies[t], n = t === 'swarmer' ? G.rng.int(c.packMin, c.packMax) : 1; cost += c.cost;
    for (let k = 0; k < n; k++) {
      const q = findSpawnNear(at.x, at.y, c.radius, near[0], near[1]);
      G.spawns.push({ type: t, x: q.x, y: q.y, t: -i * W.spawnStagger - k * 0.04, dur: W.spawnTelegraph, affixes: n > 1 ? null : plan && plan[i], extra });
    }
  });
  Sfx.play('spawn');
  return cost;
}
function goalSpawned(e, s) {   // updateSpawns: what a goal's spawn carries over to its foe
  if (s.extra) e.extra = true;
  if (s.commander) { G.goal.id = e.id; e.hp = e.maxHp = Math.round(e.maxHp * CONFIG.roomGoals.hunt.hp); }
}
function updateGoal(dt) {   // instead of updateWaves
  const g = G.goal, foe = goalFoe();
  G.waveTimer += dt; g.cast = Math.max(0, g.cast - dt); g.veilT = Math.max(0, g.veilT - dt);
  const foes = G.enemies.reduce((n, e) => n + (!e.dead && e !== foe ? 1 : 0), 0) + G.spawns.length;
  if (g.kind === 'totem') updateTotem(g, foe, foes, dt); else updateHunt(g, foe, foes);
}
function updateTotem(g, totem, foes, dt) {
  const Q = CONFIG.roomGoals.totem;
  if (g.wave === 0) { g.wave = G.wave = 1; g.spent += withWs('waves', () => goalGroup(G.budget * Q.start, { x: g.x, y: g.y + 40 }, Q.startNear, false, true)); return; }
  if (!totem) { if (!foes) chamberCleared(); return; }
  if ((g.cd -= dt) > 0) return;
  if (foes >= Q.maxAlive) { g.cd = 1; return; }
  const over = g.spent >= G.budget;
  g.spent += withWs('waves', () => goalGroup(over ? Q.minGroup : Math.max(Q.minGroup, G.budget * Q.share), totem, Q.near, over, false));
  g.cd = Q.every; g.cast = 1; RunLog.ev('totem:summon');
}
function updateHunt(g, chief, foes) {
  const Q = CONFIG.roomGoals.hunt, W = CONFIG.waves, sh = Q.shares[G.waveCount] || Q.shares[3], B = Math.max(6, G.budget - CONFIG.enemies.elite.cost);
  if (g.wave === 0) {
    const plan = affixPlan(['elite'], false);
    G.spawns.push({ type: 'elite', x: g.x, y: g.y, t: 0, dur: W.spawnTelegraph * 1.4, affixes: plan && plan[0], commander: true });
    withWs('waves', () => goalGroup(B * sh[0], g, Q.near, false, false)); g.wave = G.wave = 1; G.waveTimer = 0; return;
  }
  if (g.id && !chief && !g.down) { g.down = true; RunLog.ev('hunt:down'); }
  if (!g.down && g.wave < sh.length && foes <= pactOverlap(W.overlapRemaining) && G.waveTimer >= W.minWaveTime) {
    withWs('waves', () => goalGroup(B * sh[g.wave], chief || g, Q.near, false, g.wave === sh.length - 1)); g.wave++; G.wave = g.wave; G.waveTimer = 0;
  } else if (g.down && !foes) chamberCleared();
}
function goalFoeUpdate(e, dt) {   // the update loop, in a goal room: the commander's circle
  const Q = CONFIG.roomGoals.hunt, h = G.goal.kind === 'hunt' ? goalFoe() : null;
  e.led = !!h && e !== h && dist2(e.x, e.y, h.x, h.y) < Q.ring * Q.ring;
  if (e === h && MOVE_STATES.has(e.state) && e.cd > 0) e.cd += dt * (1 - 1 / Q.calm);   // it leads more than it fights: longer pauses between its own blows
  if (!e.led) return updateEnemy(e, dt);
  const more = dt * (1 / Q.rec - 1), sw = e.swiftMult, np = G.projectiles.length, nh = G.hazards.length;
  if (RECOVER_STATES.has(e.state)) e.t += more; else if (MOVE_STATES.has(e.state) && e.cd > 0) e.cd -= more;
  e.swiftMult = (sw || 1) * Q.speed; ledMult = Q.dmg;
  try { updateEnemy(e, dt); } finally { ledMult = 1; e.swiftMult = sw; }
  for (let i = np; i < G.projectiles.length; i++) if (G.projectiles[i].dmg) G.projectiles[i].dmg *= Q.dmg;
  for (let i = nh; i < G.hazards.length; i++) if (G.hazards[i].dmg) G.hazards[i].dmg *= Q.dmg;
}
const GOAL_BANNER = { totem: 'Something is calling them', hunt: 'A commander leads them' };
function goalText(foes) {   // the line under the room's name
  const g = G.goal, n = foes - (g.down || !g.id ? 0 : 1), left = `${n} ${n === 1 ? 'foe' : 'foes'} left`;
  if (g.kind === 'totem') return g.down ? `Totem broken  ·  ${left}` : 'Break the totem from inside its circle';
  return g.down ? `Commander down  ·  ${left}` : 'Hunt the marked commander';
}
// --- the bot -------------------------------------------------------------------------
function botGoalTarget(tgt) {   // the totem, unless a foe is on top of you
  const p = G.player, t = goalFoe(); if (!t || G.goal.kind !== 'totem') return tgt;
  let best = null, bd = 1e9;
  for (const e of G.enemies) if (e !== t && !e.dead) { const d = dist(p.x, p.y, e.x, e.y); if (d < bd) { bd = d; best = e; } }
  return best && bd < (G.weapon === 'blade' || lashOn() ? 95 : 75) ? best : t;
}
function botGoalMove(tgt, bot) {   // a ranged bot walks into the circle and stays there until the totem falls
  const p = G.player, t = goalFoe(); if (!t || G.goal.kind !== 'totem' || !tgt || G.weapon === 'blade' || lashOn()) return null;
  const d = dist(p.x, p.y, t.x, t.y) || 1;
  if (d > CONFIG.roomGoals.totem.ring - 30) { const v = bot.navDir(t.x, t.y), l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; }
  const ux = (t.x - p.x) / d, uy = (t.y - p.y) / d, k = d < 80 ? -0.6 : 0; let x = -uy * bot.strafe + ux * k, y = ux * bot.strafe + uy * k;
  if (tgt !== t) { const q = dist(p.x, p.y, tgt.x, tgt.y) || 1; if (q < 150) { x += (p.x - tgt.x) / q; y += (p.y - tgt.y) / q; } }
  return { x, y };
}
