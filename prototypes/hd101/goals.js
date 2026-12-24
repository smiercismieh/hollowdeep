// HD-101 stage 2 kit (2026-12-24): two room goals with REAL logic (picks of mockup 1: veiled totem, stake with skulls, the commander, the goal under the room's name).
// Used by the prototype page (proto1.inject.js) and by the bot comparison (goals-bot.js; full runs: tools/botbatch.js with HD_DIST).
// window.HD101K before a room is entered: kind = 'totem' | 'hunt' | null forces a goal, plan = { chamber: kind } sets one per chamber (full runs),
// veil = 'all' (shots from outside die on the circle) | 'totem' (only the totem is safe from them) | 'off' (no circle, for comparing), stop = true: the commander's fall ends the reinforcements,
// shield = true: foes in the commander's circle also take half damage; buff = false: the circle does nothing (measuring only).
(() => {
  const C = CONFIG.goalRooms = {
    totem: { hp: 400, ring: 200, every: 6, first: 3.5, start: 0.6, share: 0.13, minGroup: 3, maxAlive: 9, near: [60, 150] },   // start / share: parts of the chamber's budget (once it is spent, only the smallest groups come); hp before the biome's multiplier
    hunt: { hp: 1.6, ring: 185, dmg: 1.5, speed: 1.25, rec: 0.5, guard: 0.5, shares: { 2: [0.55, 0.45], 3: [0.4, 0.3, 0.3] }, near: [70, 180] },   // hp: x the Elite Brute's; rec: length of recoveries and cooldowns; wind-ups never get shorter; guard: damage taken in the circle when K.shield
  };
  const K = window.HD101K = Object.assign({ kind: null, plan: null, veil: 'all', stop: true, buff: true, shield: false, bot: 'near', stat: {} }, window.HD101K);
  const T = () => G.goal && G.goal.kind === 'totem' && G.goal.e && !G.goal.e.dead ? G.goal.e : null, H = () => G.goal && G.goal.kind === 'hunt' && G.goal.e && !G.goal.e.dead ? G.goal.e : null;
  const inRing = (e, x, y, R) => dist2(x, y, e.x, e.y) < R * R, V = '190,120,255', RED = '255,90,80', GOLD = '255,205,110';
  const stat = (k, n = 1) => { K.stat[k] = (K.stat[k] || 0) + n; };

  // ------------------------------------------------------------------------------------------------ the totem as a foe that stands still
  CONFIG.enemies.totem = { hp: C.totem.hp, radius: 20, speed: 0, accel: 0, cost: 0, embers: 0, kbResist: 1 };
  ENEMY_DEFS.totem = { cfg: CONFIG.enemies.totem, color: '#be78ff', name: 'Summoning Totem', flavor: '', part: true, init(e) { e.state = 'stand'; }, update(e) { e.vx = e.vy = 0; },
    onDeath(e) { G.lastKillX = e.x; G.lastKillY = e.y + 40; ringFx(e.x, e.y, 20, C.totem.ring, 0.5, '#be78ff', 8); smoke(e.x, e.y - 30, 14, 'rgba(70,40,110,0.55)', 16, 150); shake(0.4); G.goal.cast = 0; } };
  const hitEnemy0 = hitEnemy, envDamage0 = envDamage, killEnemy0 = killEnemy, emberDropValue0 = emberDropValue;
  hitEnemy = function (e, base, o) {
    if (e.type !== 'totem') return hitEnemy0(e, K.shield && e.led && H() ? base * C.hunt.guard : base, o);
    const p = G.player;
    if (K.veil !== 'off' && !inRing(e, p.x, p.y, C.totem.ring)) { if (o.kind !== 'burn') fizzle(e, p.x, p.y); return 0; }
    e.kvx = e.kvy = 0; const r = hitEnemy0(e, base, o); e.kvx = e.kvy = 0; return r;
  };
  envDamage = function (e, dmg, color) { if (e.type !== 'totem') envDamage0(e, dmg, color); };   // the steam nozzles do not break it for you
  emberDropValue = function (e, n) { return e.extra ? 0 : emberDropValue0(e, n); };
  killEnemy = function (e, ang) { if (e.extra) e.lastKind = 'ally'; killEnemy0(e, ang); };   // foes past the chamber's budget: no Embers, no on-kill effects (no farming a standing totem)
  function fizzle(e, x, y) {   // where a blow from outside dies: on the circle
    const a = Math.atan2(y - e.y, x - e.x), R = C.totem.ring, fx = e.x + Math.cos(a) * R, fy = e.y + Math.sin(a) * R;
    G.goal.veilT = 0.25; stat('fizzled'); sparks(fx, fy, a, 0.9, 7, 260, '#d9b0ff', 0.25, 2); Sfx.play('block');
  }
  const updateArrows0 = updateArrows;
  updateArrows = function (dt) {
    const e = T(), p = G.player;
    if (e) for (const a of G.arrows) if (a.veilIn === undefined) a.veilIn = inRing(e, p.x, p.y, C.totem.ring);   // shot from inside or not
    if (e && K.veil === 'all') for (const a of G.arrows) if (!a.veilIn && a.life > 0 && inRing(e, a.x + a.vx * dt, a.y + a.vy * dt, C.totem.ring)) { a.life = 0; a.vx = a.vy = 0; fizzle(e, a.x, a.y); }
    updateArrows0(dt);
  };

  // ------------------------------------------------------------------------------------------------ rooms
  const enterRoom0 = enterRoom, updateWaves0 = updateWaves, updateSpawns0 = updateSpawns;
  enterRoom = function (door) {
    G.goal = null; enterRoom0(door); if (G.room.kind !== 'combat' || G.duel) return;
    const kind = K.plan ? K.plan[G.chamber] : K.kind; if (!kind) return;
    G.goal = { kind, e: null, t: 0, cd: C.totem.first, cast: 0, spent: 0, wave: 0, veilT: 0, down: false };
    const spot = freeSpot(kind === 'totem' ? 58 : 40);
    if (kind === 'totem') { const e = makeEnemy('totem', spot.x, spot.y); e.age = 5; e.hx = spot.x; e.hy = spot.y; G.goal.e = e; G.enemies.push(e); }
    else G.goal.spot = spot;
  };
  HD.enterRoom = enterRoom;
  function freeSpot(r) {   // the middle of the far half first; below 230 so its horns stay clear of the doors
    for (const [x, y] of [[640, 260], [640, 300], [560, 270], [720, 270], [640, 350], [480, 270], [800, 270], [640, 420], [400, 330], [880, 330]]) if (circleFree(x, y, r, 6)) return { x, y };
    return findFreeNear(640, 300, r);
  }
  function group(budget, centre, near, extra) {   // like spawnWave, round a point
    const { list } = composeWave(budget, false); let cost = 0;
    list.forEach((t, i) => {
      const c = CONFIG.enemies[t]; cost += c.cost;
      for (let k = 0, n = t === 'swarmer' ? G.rng.int(c.packMin, c.packMax) : 1; k < n; k++) { const q = findSpawnNear(centre.x, centre.y, c.radius, near[0], near[1]); G.spawns.push({ type: t, x: q.x, y: q.y, t: -i * CONFIG.waves.spawnStagger - k * 0.04, dur: CONFIG.waves.spawnTelegraph, tag: { extra } }); }
    });
    Sfx.play('spawn'); return cost;
  }
  updateSpawns = function (dt) {
    if (!G.goal) return updateSpawns0(dt);
    const n = G.enemies.length, tags = G.spawns.filter(s => s.t + dt >= s.dur).map(s => s.tag); updateSpawns0(dt);
    tags.forEach((g, i) => { const e = G.enemies[n + i]; if (!g || !e) return; if (g.extra) e.extra = true; if (g.cmd) { G.goal.e = e; e.cmd = true; e.hp = e.maxHp = Math.round(e.maxHp * C.hunt.hp); } });
  };
  updateWaves = function (dt) {
    const g = G.goal; if (!g) return updateWaves0(dt);
    g.t += dt; G.waveTimer += dt; g.cast = Math.max(0, g.cast - dt); g.veilT = Math.max(0, g.veilT - dt);
    const tot = T(), foes = G.enemies.filter(e => !e.dead && e !== g.e).length + G.spawns.length;
    if (g.kind === 'totem') {
      const Q = C.totem;
      if (g.wave === 0) { g.wave = 1; g.spent += group(G.budget * Q.start, { x: g.e.x, y: g.e.y + 40 }, [90, 260], false); }
      if (tot) { if ((g.cd -= dt) <= 0) { if (foes >= Q.maxAlive) g.cd = 1; else { const b = g.spent >= G.budget ? Q.minGroup : Math.max(Q.minGroup, G.budget * Q.share); g.spent += group(b, tot, Q.near, g.spent >= G.budget); g.cd = Q.every; g.cast = 1; stat('summons'); } } }
      else if (!foes) chamberCleared();
    } else {
      const Q = C.hunt, sh = Q.shares[G.waveCount] || Q.shares[3], B = Math.max(6, G.budget - CONFIG.enemies.elite.cost);
      if (g.wave === 0) { g.wave = 1; G.spawns.push({ type: 'elite', x: g.spot.x, y: g.spot.y, t: 0, dur: CONFIG.waves.spawnTelegraph * 1.4, tag: { cmd: true } }); group(B * sh[0], g.spot, Q.near, false); G.waveTimer = 0; return; }
      if (g.e && g.e.dead && !g.down) { g.down = true; ringFx(g.e.x, g.e.y, 30, Q.ring, 0.5, '#ffcd6e', 8); }
      if (g.wave < sh.length && !(K.stop && g.down) && foes <= pactOverlap(CONFIG.waves.overlapRemaining) && G.waveTimer >= CONFIG.waves.minWaveTime) { group(B * sh[g.wave], H() || g.spot, Q.near, false); g.wave++; G.waveTimer = 0; stat('calls'); }
      else if (!foes && g.down && (K.stop || g.wave >= sh.length)) chamberCleared();
    }
  };

  // ------------------------------------------------------------------------------------------------ the commander's circle
  let BUFF = 1;
  const updateEnemy0 = updateEnemy, hurtPlayer0 = hurtPlayer;
  hurtPlayer = function (dmg, sx, sy) { return hurtPlayer0(dmg * BUFF, sx, sy); };
  updateEnemy = function (e, dt) {
    if (e.type === 'totem') { updateEnemy0(e, dt); e.x = e.hx; e.y = e.hy; return; }
    const h = K.buff ? H() : null; e.led = !!(h && e !== h && inRing(h, e.x, e.y, C.hunt.ring)); if (h && e !== h) { stat('guardT', dt); if (e.led) stat('ledT', dt); }
    if (!e.led) return updateEnemy0(e, dt);
    const Q = C.hunt, extra = dt * (1 / Q.rec - 1), sw = e.swiftMult, np = G.projectiles.length, nh = G.hazards.length;
    if (RECOVER_STATES.has(e.state)) e.t += extra; else if (MOVE_STATES.has(e.state) && e.cd > 0) e.cd -= extra;
    e.swiftMult = (sw || 1) * Q.speed; BUFF = Q.dmg;
    try { updateEnemy0(e, dt); } finally { BUFF = 1; e.swiftMult = sw; }
    for (let i = np; i < G.projectiles.length; i++) if (G.projectiles[i].dmg) G.projectiles[i].dmg *= Q.dmg;
    for (let i = nh; i < G.hazards.length; i++) if (G.hazards[i].dmg) G.hazards[i].dmg *= Q.dmg;
  };

  // ------------------------------------------------------------------------------------------------ the bot: plays for the goal, keeps its own dodging
  {
    let src = Bot.think.toString(); const A = 'const reward = G.pickups.find(k => k.reward);', B = '// --- threats -> dodge ---', X = src.replace(/\r/g, '');
    if (!X.includes(A) || !X.includes(B)) throw new Error('HD-101: Bot.think changed');
    src = X.replace(A, 'if (G.goal) tgt = HD101K.botTarget(tgt, best);\n    ' + A).replace(B, 'if (G.goal) { const v = HD101K.botMove(tgt, this); if (v) { mx = v.x; my = v.y; } }\n    ' + B);
    Bot.think = (0, eval)('({' + src + '})').think;
  }
  K.botTarget = function (tgt) {
    const p = G.player, tot = T(), h = H(); if (h && K.bot === 'cmd') return h; if (!tot) return tgt;
    let best = null, bd = 1e9; for (const e of G.enemies) if (e !== tot && !e.dead) { const d = dist(p.x, p.y, e.x, e.y); if (d < bd) { bd = d; best = e; } }
    return best && bd < (G.weapon === 'blade' ? 95 : 75) ? best : K.bot === 'foes' && best ? best : tot;
  };
  K.botMove = function (tgt, bot) {   // a ranged bot walks into the circle and stays there until the totem falls; a blade walks up to what it hits anyway
    const p = G.player, tot = T(); if (!tot || !tgt || G.weapon === 'blade' || K.veil === 'off') return null;
    const R = C.totem.ring, d = dist(p.x, p.y, tot.x, tot.y) || 1;
    if (d > R - 30) { const v = bot.navDir(tot.x, tot.y), l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; }
    const ux = (tot.x - p.x) / d, uy = (tot.y - p.y) / d, k = d < 80 ? -0.6 : 0; let x = -uy * bot.strafe + ux * k, y = ux * bot.strafe + uy * k;   // stay inside: circle the totem, lean away from the nearest foe
    if (tgt !== tot) { const q = dist(p.x, p.y, tgt.x, tgt.y) || 1; if (q < 150) { x += (p.x - tgt.x) / q; y += (p.y - tgt.y) / q; } } return { x, y };
  };

  // ------------------------------------------------------------------------------------------------ the goal under the room's name
  K.goalText = function () {
    const g = G.goal; if (!g || (G.room.phase !== 'intro' && G.room.phase !== 'fighting')) return null;
    const n = G.enemies.filter(e => !e.dead && e !== g.e).length + G.spawns.length, left = `${n} ${n === 1 ? 'foe' : 'foes'} left`;
    return g.kind === 'totem' ? (T() ? (K.veil === 'off' ? 'Break the totem' : 'Break the totem from inside its circle') : `Totem broken  ·  ${left}`) : g.down ? `Commander down  ·  ${left}` : 'Hunt the marked commander';
  };
  const drawHUD0 = drawHUD;
  drawHUD = function () { const g = K.goalText(); if (!g) return drawHUD0(); const t0 = text, m0 = measureW; text = (s, ...a) => t0(String(s).startsWith('Wave ') ? g : s, ...a); measureW = (s, ...a) => m0(String(s).startsWith('Wave ') ? g : s, ...a); try { drawHUD0(); } finally { text = t0; measureW = m0; } };

  // ------------------------------------------------------------------------------------------------ drawing (mockup 1's, now moving)
  const outline = w => { ctx.lineWidth = w; ctx.strokeStyle = COLORS.outline; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); };
  const hGrad = (x0, x1, st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; }, vGrad = (y0, y1, st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const box = (x, y, w, h, fill, lw = 2) => { roundRectPath(ctx, x, y, w, h, 2); ctx.fillStyle = fill; ctx.fill(); outline(lw); };
  const poly = (pts, fill, lw = 2) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const line = (pts, layers) => { ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, c] of layers) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } };
  const add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const BONE = [[0, '#8f8570'], [0.35, '#efe6cc'], [1, '#6d6450']], WOOD = [[0, '#33261d'], [0.35, '#7d6045'], [1, '#2a1d16']];
  function skull(x, y, s, on) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-s, -s * 0.1); ctx.bezierCurveTo(-s * 1.05, -s * 1.15, s * 1.05, -s * 1.15, s, -s * 0.1); ctx.lineTo(s * 0.62, s * 0.42); ctx.lineTo(s * 0.5, s * 0.95); ctx.lineTo(-s * 0.5, s * 0.95); ctx.lineTo(-s * 0.62, s * 0.42); ctx.closePath(); ctx.fillStyle = hGrad(-s, s, BONE); ctx.fill(); outline(2.2);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * s * 0.42, 0, s * 0.27, s * 0.31, 0, 0, TAU); ctx.fillStyle = '#120a1c'; ctx.fill(); ctx.globalAlpha = 0.35 + 0.65 * on; circlePath(ctx, k * s * 0.42, 0, s * (0.08 + 0.08 * on)); ctx.fillStyle = `rgb(${V})`; ctx.fill(); ctx.globalAlpha = 1; }
    poly([[0, s * 0.28], [-s * 0.13, s * 0.52], [s * 0.13, s * 0.52]], '#120a1c', 0); ctx.lineWidth = 1.4; ctx.strokeStyle = '#3a3226'; ctx.beginPath(); for (const k of [-0.25, 0, 0.25]) { ctx.moveTo(k * s, s * 0.68); ctx.lineTo(k * s, s * 0.93); } ctx.stroke(); ctx.restore();
    add(() => { for (const k of [-1, 1]) glow(x + k * s * 0.42, y, s * (0.4 + 0.7 * on), V, 0.3 + 0.6 * on); });
  }
  PROFILE_TOP.totem = -7.6;
  PROFILE_ART.totem = function (e) {   // origin = its foot on the floor
    const g = G.goal, warn = g && !g.e.dead ? clamp(1 - g.cd / 0.9, 0, 1) : 0, on = Math.max(warn, g ? g.cast : 0), rag = i => Math.sin(AT * 1.7 + i) * 3;
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(5, 2, 34, 10, 0, 0, TAU); ctx.fill();
    if (warn > 0) ctx.translate(Math.sin(AT * 70) * warn * 1.4, 0);
    for (const [x, a] of [[-20, -0.35], [19, 0.3], [-8, -0.1], [9, 0.12]]) { ctx.save(); ctx.translate(x, 0); ctx.rotate(a); box(-3.5, -26, 7, 28, hGrad(-4, 4, WOOD)); ctx.restore(); }
    box(-6.5, -128, 13, 128, hGrad(-7, 7, WOOD), 2.4); box(-27, -76, 54, 8, vGrad(-76, -68, WOOD), 2.2);
    for (const k of [-1, 1]) { const w = rag(k) * 0.4; line([[k * 24, -70], [k * 25 + w, -58]], [[2.4, '#1a120c']]); skull(k * 25 + w, -48, 8.5, on); poly([[k * 6, -104], [k * 19, -98], [k * 15 + rag(k), -84], [k * 20 + rag(k + 1), -74], [k * 7, -80]], k < 0 ? '#5a2f5e' : '#6e3a70'); }
    for (const yy of [-40, -92]) for (let i = 0; i < 3; i++) line([[-7, yy + i * 4], [7, yy - 3 + i * 4]], [[3.4, COLORS.outline], [2, '#c9b48a']]);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 9, -128); ctx.bezierCurveTo(k * 32, -128, k * 36, -146, k * 27, -160); ctx.bezierCurveTo(k * 26, -142, k * 18, -137, k * 8, -138); ctx.closePath(); ctx.fillStyle = hGrad(-34, 34, BONE); ctx.fill(); outline(2.2); }
    skull(0, -124, 16, on);
  };
  const ring = (x, y, r, col, a, fill, dash) => { ctx.save(); ctx.beginPath(); ctx.rect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0); ctx.clip(); circlePath(ctx, x, y, r); ctx.fillStyle = `rgba(${col},${fill})`; ctx.fill(); if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = -AT * 14; } ctx.lineWidth = 2.6; ctx.strokeStyle = `rgba(${col},${a})`; ctx.stroke(); ctx.restore(); };
  const pools0 = drawShaftPools, beams0 = drawShaftBeams;
  drawShaftPools = function () {
    pools0(); const g = G.goal; if (!g || !G.player) return; const t = T(), h = H();
    if (t && K.veil !== 'off') { const inside = inRing(t, G.player.x, G.player.y, C.totem.ring); ring(t.x, t.y, C.totem.ring, V, inside ? 0.7 : 0.85 + g.veilT * 0.6, inside ? 0.05 : 0.12 + g.veilT * 0.5, inside ? [10, 8] : null); }
    if (h && K.buff) { ring(h.x, h.y, C.hunt.ring, RED, 0.75, 0.08, [14, 9]); for (const e of G.enemies) if (e.led && !e.dead) add(() => glow(e.x, e.y + 4, e.r * 2.4, RED, 0.5)); }
  };
  drawShaftBeams = function () {
    beams0(); const g = G.goal; if (!g) return; const t = T(), h = H();
    if (t) for (const s of G.spawns) if (s.t > 0 && g.wave && g.cast > 0) {   // from its skull to every rift it opens
      const P = [], x0 = t.x, y0 = t.y - 124, f = Math.floor(AT * 18); for (let i = 0; i <= 12; i++) { const u = i / 12, b = Math.sin(Math.PI * u), n = Math.sin(f * 12.9 + i * 78.2 + s.x) * 43758.5, j = (n - Math.floor(n) - 0.5) * 12 * b; P.push([lerp(x0, s.x, u) + j, lerp(y0, s.y, u) - 40 * b + j]); }
      add(() => line(P, [[8, `rgba(${V},${0.18 * g.cast})`], [2.4, `rgba(${V},${0.8 * g.cast})`]]));
    }
    if (h) {
      const x = h.x, y = profileTopY(h, h.y) - 20 + Math.sin(AT * 3) * 2; ctx.save(); ctx.translate(x, y); poly([[-13, -5], [-13, -17], [-6.5, -10], [0, -20], [6.5, -10], [13, -17], [13, -5]], hGrad(-13, 13, [[0, '#a8701c'], [0.4, '#ffe08a'], [1, '#a8701c']]), 2.2); ctx.restore(); add(() => glow(x, y - 10, 26, GOLD, 0.45));
      if (K.buff) for (const e of G.enemies) if (e.led && !e.dead) { const ty = profileTopY(e, e.y) - 16; for (const k of [0, 1]) line([[e.x - 7, ty - k * 6], [e.x, ty - 6 - k * 6], [e.x + 7, ty - k * 6]], [[4.6, COLORS.outline], [2.4, '#ff8a78']]); if (K.shield) { ctx.save(); circlePath(ctx, e.x, (profileTopY(e, e.y) + e.y + e.r * 0.8) / 2, (e.y - profileTopY(e, e.y)) * 0.62 + 6); ctx.fillStyle = `rgba(${RED},0.10)`; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${RED},0.65)`; ctx.stroke(); ctx.restore(); } }
    }
  };
})();
