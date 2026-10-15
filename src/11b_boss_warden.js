// =====================================================================================
// §11b BOSS — The Hollow Warden
// A towering gaoler of the crypt with a great maul. Slow, heavy, telegraphed attacks
// with real punish windows. Three phases (see CONFIG.boss.phaseThresholds):
//   phase 1: maul sweep (close), blind charge (stuns itself on walls/pillars), radial burst
//   phase 2: maul sweep, marching ground slams, swarmer summon, leap slam
//   phase 3: everything, 1.3x faster
// =====================================================================================
const BOSS_ARENA = { name: "Warden's Hall", rects: [
  { x: 190, y: 150, w: 56, h: 56 }, { x: 1034, y: 150, w: 56, h: 56 },
  { x: 190, y: 500, w: 56, h: 56 }, { x: 1034, y: 500, w: 56, h: 56 } ] };

function bossK(e) { return e.phase === 3 ? e.def.cfg.phase3Speed : 1; }          // timing divisor
function bossT(e, s) { return Math.max(s * 0.6, s / bossK(e)); }
function bossOf() { return G.enemies.find(e => e.def.boss && !e.dead) || null; }

ENEMY_DEFS.warden = {
  cfg: CONFIG.boss, color: '#ff4a5e', name: 'The Hollow Warden', boss: true,
  spawn: [640, 230], title: ['The Hollow Warden', 'Gaoler of the Sunken Crypt'],
  phaseBanners: [['The Warden Rages', 'It calls the swarm and shakes the floor'], ['The Lantern Blazes', 'Every blow, faster']],
  deathBanner: ['The Warden Falls', 'The way up is open'], roarColor: '#ff4a5e', arena: () => BOSS_ARENA,
  flavor: 'It kept the crypt shut for a thousand years. It will not stop for you.',
  init(e) {
    e.state = 'intro'; e.t = 0; e.phase = 1; e.untargetable = true; e.airH = 0;
    e.cds = { sweep: 0, stomp: 1, charge: 2.5, burst: 1.5, slams: 1.5, summon: 3, leap: 2 };
    e.idleT = 0.8; e.face = Math.PI / 2;
  },
  update(e, dt) {
    const B = CONFIG.boss, p = G.player;
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, toP = Math.atan2(dy, dx);
    for (const k in e.cds) e.cds[k] = Math.max(0, e.cds[k] - dt);
    // phase changes (also checked on every hit)
    if (e.state !== 'intro' && e.state !== 'transition') checkBossPhase(e);
    switch (e.state) {
      case 'intro':
        brake(e, dt, 10);
        if (e.t >= B.introTime) { e.state = 'idle'; e.t = 0; e.untargetable = false; }
        break;
      case 'transition':
        brake(e, dt, 10);
        if (e.t >= B.phaseTransition) { e.state = 'idle'; e.t = 0; e.untargetable = false; e.idleT = 0.4; }
        break;
      case 'idle':
        e.wantsMove = true; e.idleT -= dt;
        e.face = turnToward(e.face, toP, 3 * dt);
        steer(e, dx / d, dy / d, d > e.r + 70 ? B.speed * (e.phase === 3 ? 1.15 : 1) : 0, dt, B.accel);
        if (e.idleT <= 0) chooseBossAttack(e, d, toP);
        break;
      // --- maul sweep: wide arc in front -------------------------------------------
      case 'sweep_w': {
        e.wantsMove = false; brake(e, dt, 12);
        const sw = bossT(e, B.sweep.windup) * (e.backswing ? 0.6 : 1);
        if (e.t < sw * 0.5) e.dir = turnToward(e.dir, toP, 2.5 * dt);   // tracks a little, then commits
        e.face = turnToward(e.face, e.dir, 12 * dt);
        if (e.t >= sw) { e.state = 'sweep_a'; e.t = 0; Sfx.play('hammer'); bossSweepHit(e); }
        break;
      }
      case 'sweep_a':
        brake(e, dt, 12);
        if (e.t >= B.sweep.active) {
          if (e.phase >= 2 && !e.backswing && G.rng.chance(B.sweepChain)) { e.state = 'sweep_w'; e.t = 0; e.backswing = true; e.dir = toP; Sfx.play('bruteWindup'); }
          else bossRecover(e, B.sweep.recovery);
        }
        break;
      // --- stomp: short-range shockwave against players standing under it -------------
      case 'stomp_w':
        e.wantsMove = false; brake(e, dt, 14);
        e.face = turnToward(e.face, toP, 4 * dt);
        if (e.t >= bossT(e, B.stomp.windup)) {
          const R = e.r + B.stomp.radiusPad;
          if (dist(e.x, e.y, p.x, p.y) < R + CONFIG.player.hurtRadius) hurtGround(B.stomp.damage, e.x, e.y);   // 0.97.39: a blast round the body, not a parryable blow
          ringFx(e.x, e.y, e.r, R * 1.1, 0.35, '#ff8a6a', 9); smoke(e.x, e.y, 12, 'rgba(70,50,80,0.6)', 16, 180);
          shake(0.45); Sfx.play('slam');
          if (e.pose) e.pose.crouchV = (e.pose.crouchV || 0) + 5;
          bossRecover(e, B.stomp.recovery);
        }
        break;
      // --- blind charge: locks direction, crashes into walls and pillars -----------
      case 'charge_w':
        e.wantsMove = false; brake(e, dt, 12);
        if (e.t < bossT(e, B.charge.windup) - B.charge.lockTime) e.dir = toP;
        e.face = turnToward(e.face, e.dir, 12 * dt);
        if (e.t >= bossT(e, B.charge.windup)) { e.state = 'charge'; e.t = 0; e.hitDone = false; e.chargeStart = [e.x, e.y]; Sfx.play('charge'); }
        break;
      case 'charge': {
        const sp = B.charge.speed * (e.phase === 3 ? 1.1 : 1);
        e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
        if (Math.random() < 0.6) smoke(e.x - Math.cos(e.dir) * e.r, e.y - Math.sin(e.dir) * e.r, 1, 'rgba(70,50,80,0.5)', 12, 30);
        if (!e.hitDone && dist(e.x, e.y, p.x, p.y) < e.r + CONFIG.player.hurtRadius + B.charge.hitPad) { if (hurtPlayer(B.charge.damage, e.x, e.y)) e.hitDone = true; }
        if (dist(e.x, e.y, e.chargeStart[0], e.chargeStart[1]) > B.charge.maxDist) bossRecover(e, B.charge.recovery);
        break;
      }
      case 'stun':
        e.wantsMove = false; brake(e, dt, 6);
        if (e.t >= B.charge.stun) bossRecover(e, B.charge.recovery);
        break;
      // --- radial burst ---------------------------------------------------------------
      case 'burst_w':
        e.wantsMove = false; brake(e, dt, 12);
        e.face = turnToward(e.face, toP, 4 * dt);
        if (e.t >= bossT(e, B.burst.windup)) { e.state = 'burst_f'; e.t = 0; e.ringsLeft = e.phase === 3 ? B.burst.phase3Rings : 1; e.ringT = 0; }
        break;
      case 'burst_f':
        brake(e, dt, 12);
        e.ringT -= dt;
        if (e.ringsLeft > 0 && e.ringT <= 0) {
          const n = B.burst.count, off = e.burstOff + (e.ringsLeft % 2 ? 0 : Math.PI / n);
          for (let i = 0; i < n; i++) spawnBossProjectile(e, off + i * TAU / n);
          ringFx(e.x, e.y, e.r, e.r * 2.2, 0.3, '#ff6a7a', 6); shake(0.25); Sfx.play('burst');
          e.ringsLeft--; e.ringT = bossT(e, B.burst.ringGap);
        }
        if (e.ringsLeft <= 0 && e.ringT <= 0) bossRecover(e, B.burst.recovery);
        break;
      // --- marching ground slams --------------------------------------------------------
      case 'slams_w':
        e.wantsMove = false; brake(e, dt, 12);
        e.dir = turnToward(e.dir, toP, 3 * dt); e.face = turnToward(e.face, e.dir, 10 * dt);
        if (e.t >= bossT(e, B.slams.windup)) {
          const S = B.slams, gap = bossT(e, S.interval);
          for (let i = 0; i < S.count; i++) {
            const dd = e.r + 50 + i * S.spacing;
            const hx = clamp(e.x + Math.cos(e.dir) * dd, FLOOR.x0 + 30, FLOOR.x1 - 30), hy = clamp(e.y + Math.sin(e.dir) * dd, FLOOR.y0 + 30, FLOOR.y1 - 30);
            G.hazards.push({ src: 'The Hollow Warden: slams', x: hx, y: hy, r: S.radius, t: -i * gap, delay: bossT(e, S.delay), dmg: S.damage, done: false, kind: 'slam' });
          }
          e.state = 'slams_a'; e.t = 0; e.slamDur = (S.count - 1) * gap + bossT(e, S.delay);
        }
        break;
      case 'slams_a':
        brake(e, dt, 12);
        if (e.t >= e.slamDur) bossRecover(e, B.slams.recovery);
        break;
      // --- summon swarmers ----------------------------------------------------------------
      case 'summon':
        e.wantsMove = false; brake(e, dt, 12);
        if (e.t >= bossT(e, B.summon.channel)) {
          const S = B.summon;
          for (let k = 0; k < S.packs; k++) {
            const c = findSpawnPos(16);
            for (let i = 0; i < S.perPack; i++) {
              const pos = i === 0 ? c : findSpawnNear(c.x, c.y, CONFIG.enemies.swarmer.radius, 22, 44);
              G.spawns.push({ type: 'swarmer', x: pos.x, y: pos.y, t: -i * 0.05, dur: CONFIG.waves.spawnTelegraph });
            }
          }
          bossRecover(e, 0.5);
        }
        break;
      // --- leap slam: crouch, jump, the shadow follows you, then it commits ---------------
      case 'leap_c':
        e.wantsMove = false; brake(e, dt, 12);
        e.face = turnToward(e.face, toP, 8 * dt);
        if (e.t >= bossT(e, B.leap.crouch)) {
          e.state = 'leap_air'; e.t = 0; e.untargetable = true; e.airborne = true;
          e.lx0 = e.x; e.ly0 = e.y; e.tx = p.x; e.ty = p.y; e.vx = e.vy = 0;
          Sfx.play('leap'); smoke(e.x, e.y, 10, 'rgba(70,50,80,0.6)', 18, 140);
        }
        break;
      case 'leap_air': {
        const air = bossT(e, B.leap.air), u = clamp(e.t / air, 0, 1);
        e.face = turnToward(e.face, Math.atan2(e.ty - e.ly0, e.tx - e.lx0), 6 * dt);
        if (e.t < bossT(e, B.leap.trackTime)) {
          const q = clampToFree(p.x, p.y, e.r);
          e.tx = q.x; e.ty = q.y;
        }
        const s = u * u * (3 - 2 * u);
        e.x = lerp(e.lx0, e.tx, s); e.y = lerp(e.ly0, e.ty, s);
        e.airH = Math.sin(Math.PI * u) * 150;
        if (u >= 1) {
          e.airH = 0; e.airborne = false; e.untargetable = false; e.x = e.tx; e.y = e.ty;
          if (dist(e.x, e.y, p.x, p.y) < B.leap.radius + CONFIG.player.hurtRadius) hurtGround(B.leap.damage, e.x, e.y);   // 0.97.39
          ringFx(e.x, e.y, 20, B.leap.radius * 1.2, 0.4, '#ff7a5a', 10);
          smoke(e.x, e.y, 18, 'rgba(70,50,80,0.6)', 20, 220); sparks(e.x, e.y, 0, Math.PI, 24, 480, '#ffd2a0', 0.4, 2.5);
          shake(0.7); hitstop(0.06); Sfx.play('land');
          if (e.pose) { e.pose.land = 1; e.pose.crouchV = (e.pose.crouchV || 0) + 4; }
          bossRecover(e, B.leap.recovery);
        }
        break;
      }
      case 'recover':
        e.wantsMove = false; brake(e, dt, 8);
        if (e.t >= e.recoverT) { e.state = 'idle'; e.t = 0; e.idleT = G.rng.range(B.idleTime[0], B.idleTime[1]) / bossK(e); }
        break;
    }
    // charges end against walls / pillars: the Warden staggers itself
    if (e.state === 'charge') {
      const nx = e.x + e.vx * dt * 1.5, ny = e.y + e.vy * dt * 1.5;
      const probe = { x: nx, y: ny };
      let blocked = false;
      for (const r of G.arena.rects) { const cx = clamp(nx, r.x, r.x + r.w), cy = clamp(ny, r.y, r.y + r.h); if (dist2(nx, ny, cx, cy) < e.r * e.r) { blocked = true; break; } }
      if (blocked || nx < FLOOR.x0 + e.r || nx > FLOOR.x1 - e.r || ny < FLOOR.y0 + e.r || ny > FLOOR.y1 - e.r) {
        e.state = 'stun'; e.t = 0; e.vx = -e.vx * 0.15; e.vy = -e.vy * 0.15;
        shake(0.8); hitstop(0.08); Sfx.play('wallHit');
        sparks(probe.x, probe.y, e.dir + Math.PI, 1.2, 26, 520, '#ffd2a0', 0.4, 3);
        smoke(probe.x, probe.y, 14, 'rgba(90,70,110,0.6)', 18, 160);
        toast('The Warden is stunned!');
      }
    }
    updateBossPose(e, dt);
  },
  onHit() {},
};


// --- boss animation ------------------------------------------------------------------
// Every pose value (maul angle, hand, raise, lean, crouch...) is driven by a damped
// spring toward a per-state target, so state changes never snap: wind-ups ease in,
// strikes overshoot and settle (follow-through), and the maul drifts back to rest.
function springStep(o, key, target, dt, stiff, damp = 0.75) {
  const v = key + 'V';
  const vel = o[v] || 0;
  o[v] = vel + (stiff * (target - o[key]) - 2 * Math.sqrt(stiff) * damp * vel) * dt;
  o[key] += o[v] * dt;
}
// rest pose: maul dragged behind on the right
const BOSS_REST = { ang: 2.5, hx: 0.15, hy: 0.95 };
const BOSS_STRIKE_POSE = { sweep: [-1.35, 0.55, 0.55], backswing: [2.75, 0.2, 0.95], stomp: [0.7, 0.4, 0.8], charge: [1.75, 0.1, 1.05],
  burst: [0.05, 0.6, 0.45], slams: [0.2, 0.65, 0.3], leap: [0.35, 0.55, 0.6], summon: [0.05, 0.6, 0.45] };
function bossPoseTarget(e) {
  const B = CONFIG.boss, st = e.state, t = e.t;
  const P = { ang: BOSS_REST.ang, hx: BOSS_REST.hx, hy: BOSS_REST.hy, raise: 0, lean: 0.03, crouch: 0, claw: 0, stiff: 70 };
  const walk = st === 'idle' ? Math.sin(e.age * 4 + e.bob) : 0;
  P.ang += walk * 0.14; P.hy += walk * 0.04;
  const k = x => clamp(t / x, 0, 1);
  switch (st) {
    case 'intro': P.raise = 0.45; P.crouch = -0.1; break;
    case 'transition': P.raise = 0.9; P.lean = -0.18; P.crouch = -0.14; P.stiff = 45; break;
    case 'sweep_w': {
      const u = k(bossT(e, B.sweep.windup) * (e.backswing ? 0.6 : 1));
      if (e.backswing) { P.ang = -1.7; P.hx = 0.45; P.hy = 0.62; } else { P.ang = 3.0; P.hx = 0.0; P.hy = 1.0; }
      P.lean = -0.12 * u; P.crouch = 0.14 * u; P.stiff = 55; break;
    }
    case 'sweep_a': {
      const sp = BOSS_STRIKE_POSE[e.backswing ? 'backswing' : 'sweep'];
      P.ang = sp[0]; P.hx = sp[1]; P.hy = sp[2]; P.lean = 0.24; P.crouch = -0.04; P.claw = 0.3; P.stiff = 620; break;
    }
    case 'stomp_w': { const u = k(bossT(e, B.stomp.windup)); P.ang = 0.7; P.hx = 0.4; P.hy = 0.8; P.crouch = -0.18 * u; P.lean = -0.06; P.stiff = 80; break; }
    case 'charge_w': { const u = k(bossT(e, B.charge.windup)); P.ang = 0.35; P.hx = 0.45; P.hy = 0.75; P.lean = -0.14 * u; P.crouch = 0.24 * u; P.claw = 0.6; P.stiff = 60; break; }
    case 'charge': P.ang = 0.2; P.hx = 0.5; P.hy = 0.7; P.lean = 0.36; P.crouch = 0.1; P.claw = 1; P.stiff = 220; break;
    case 'stun': P.ang = 1.75; P.hx = 0.1; P.hy = 1.05; P.lean = -0.26 + Math.sin(e.age * 9) * 0.05; P.crouch = 0.16; P.stiff = 40; break;
    case 'burst_w': { const u = k(bossT(e, B.burst.windup)); P.raise = u > 0.12 ? 1 : 0.3; P.lean = -0.12 * u; P.crouch = -0.12 * u; P.stiff = 55; break; }
    case 'burst_f': { const sp = BOSS_STRIKE_POSE.burst; P.ang = sp[0]; P.hx = sp[1]; P.hy = sp[2]; P.lean = 0.16; P.crouch = 0.2; P.stiff = 480; break; }
    case 'slams_w': P.raise = 1; P.lean = -0.12; P.crouch = -0.08; P.stiff = 60; break;
    case 'slams_a': {
      // slam down exactly when each hazard detonates, lift in between
      const gap = bossT(e, B.slams.interval), delay = bossT(e, B.slams.delay);
      let down = false, idx = 0;
      for (let i = 0; i < B.slams.count; i++) { const T = delay + i * gap; if (t >= T - 0.07 && t <= T + 0.2) { down = true; idx = i; } }
      P.raise = down ? 0 : 0.9; P.ang = idx % 2 ? -0.22 : 0.22; P.hx = 0.65; P.hy = 0.3;
      P.lean = down ? 0.2 : -0.06; P.crouch = down ? 0.2 : -0.06; P.stiff = down ? 520 : 150; break;
    }
    case 'summon': { const sp = BOSS_STRIKE_POSE.summon; P.ang = sp[0]; P.hx = sp[1]; P.hy = sp[2]; P.lean = -0.16; P.crouch = 0.16; P.stiff = 50; break; }
    case 'leap_c': { const u = k(bossT(e, B.leap.crouch)); P.raise = 0.75; P.crouch = 0.42 * u * u; P.lean = 0.05; P.stiff = 80; break; }
    case 'leap_air': P.raise = 1; P.crouch = -0.28; P.stiff = 120; break;
    case 'recover': {
      const key = e.lastAtk === 'sweep' && e.backswing ? 'backswing' : e.lastAtk;
      const sp = BOSS_STRIKE_POSE[key];
      if (sp && t < e.recoverT * 0.45) { P.ang = sp[0]; P.hx = sp[1]; P.hy = sp[2]; P.lean = 0.08; P.crouch = 0.1; P.stiff = 80; }
      else P.stiff = 16;   // heavy, unhurried return to rest
      break;
    }
  }
  return P;
}
function updateBossPose(e, dt) {
  const P = bossPoseTarget(e);
  if (!e.pose) e.pose = { ang: P.ang, hx: P.hx, hy: P.hy, raise: P.raise, lean: 0, crouch: 0, claw: 0, cape: 0, land: 0 };
  const q = e.pose;
  springStep(q, 'ang', P.ang, dt, P.stiff, 0.6);
  springStep(q, 'hx', P.hx, dt, P.stiff, 0.85);
  springStep(q, 'hy', P.hy, dt, P.stiff, 0.85);
  springStep(q, 'raise', P.raise, dt, Math.min(P.stiff, 260), 0.8);
  springStep(q, 'lean', P.lean, dt, 90, 0.5);
  springStep(q, 'crouch', P.crouch, dt, 110, 0.45);
  springStep(q, 'claw', P.claw, dt, 60, 0.8);
  const df = angDiff(q.prevFace === undefined ? e.face : q.prevFace, e.face) / Math.max(dt, 1e-4);
  q.prevFace = e.face;
  springStep(q, 'cape', clamp(-df * 0.3 - q.lean * 0.8, -1.2, 1.2), dt, 26, 0.55);   // cape lags turns and lunges
  q.land = Math.max(0, q.land - dt * 3.5);
}

function clampToFree(x, y, rad) {
  x = clamp(x, FLOOR.x0 + rad + 4, FLOOR.x1 - rad - 4); y = clamp(y, FLOOR.y0 + rad + 4, FLOOR.y1 - rad - 4);
  return circleFree(x, y, rad, 2) ? { x, y } : findFreeNear(x, y, rad);
}
function bossRecover(e, t) { e.state = 'recover'; e.t = 0; e.recoverT = bossT(e, t); }
function chooseBossAttack(e, d, toP) {
  const B = CONFIG.boss, ph = e.phase, ok = (n, phases) => phases.includes(ph) && e.cds[n] <= 0;
  const opts = [];
  if (ok('stomp', [1, 2, 3]) && d < e.r + B.stomp.radiusPad - 10) opts.push(['stomp', 6]);
  if (ok('sweep', [1, 2, 3]) && d < B.sweep.range + 40) opts.push(['sweep', 5]);
  if (ok('charge', [1, 3]) && d > 200) opts.push(['charge', 3]);
  if (ok('burst', [1, 3])) opts.push(['burst', d > 220 ? 3 : 2]);
  if (ok('slams', [2, 3])) opts.push(['slams', 3]);
  if (ok('summon', [2, 3]) && countType('swarmer') + G.spawns.length < B.summon.maxSwarmers - B.summon.packs * B.summon.perPack + 1) opts.push(['summon', 1.6]);
  if (ok('leap', [2, 3])) opts.push(['leap', d > 200 ? 3 : 1.5]);
  if (!opts.length) { e.idleT = 0.25; return; }
  const a = G.rng.weighted(opts);
  e.cds[a] = B[a].cooldown / bossK(e);
  e.t = 0; e.dir = toP; e.lastAtk = a; e.backswing = false;
  switch (a) {
    case 'sweep': e.state = 'sweep_w'; Sfx.play('bruteWindup'); break;
    case 'stomp': e.state = 'stomp_w'; Sfx.play('bossGrowl'); break;
    case 'charge': e.state = 'charge_w'; Sfx.play('bossGrowl'); break;
    case 'burst': e.state = 'burst_w'; e.burstOff = G.rng.range(0, TAU); Sfx.play('bossGrowl'); break;
    case 'slams': e.state = 'slams_w'; Sfx.play('bruteWindup'); break;
    case 'summon': e.state = 'summon'; Sfx.play('summon'); break;
    case 'leap': e.state = 'leap_c'; Sfx.play('bossGrowl'); break;
  }
}
function bossSweepHit(e) {
  const S = CONFIG.boss.sweep, p = G.player, hr = CONFIG.player.hurtRadius;
  const d = dist(e.x, e.y, p.x, p.y), a = Math.atan2(p.y - e.y, p.x - e.x);
  const inArc = Math.abs(angDiff(e.dir, a)) <= S.arcDeg * Math.PI / 360 + Math.atan2(hr, Math.max(d, 1));
  if (d < S.range + hr && (inArc || d < e.r + hr + 8)) hurtPlayer(S.damage, e.x, e.y);
  slashFx(e.x, e.y, e.dir, S.arcDeg * Math.PI / 180, e.r, S.range, 0.25, true);
  G.particles[G.particles.length - 1] && (G.particles[G.particles.length - 1].boss = true);
  shake(0.35);
}
function spawnBossProjectile(e, ang) {
  const B = CONFIG.boss.burst;
  if (G.projectiles.length >= CONFIG.boss.projectileCap) return;
  const ox = e.x + Math.cos(ang) * (e.r + 8), oy = e.y + Math.sin(ang) * (e.r + 8);
  if (pointInRects(ox, oy)) return;
  const vo = sideArtOn(e) ? { x: e.x - ox, y: e.y - oy + (profileTopY(e, 0)) * 0.5 } : null;   // side view: out of the chest, not the feet
  G.projectiles.push({ src: G.hurtSrc, kind: 'orb', x: ox, y: oy, px: ox, py: oy, vx: Math.cos(ang) * B.speed, vy: Math.sin(ang) * B.speed, hitR: B.hitR, vr: B.visR, dmg: B.damage, life: 5, age: 0, vo });
}
function checkBossPhase(e) {
  const B = e.def.cfg;
  const T = bossPhaseAt(B);   // 0.97.23: Wrathful Lords moves the thresholds
  const next = e.phase === 1 && e.hp <= e.maxHp * T[0] ? 2 : e.phase === 2 && e.hp <= e.maxHp * T[1] ? 3 : 0;
  if (!next) return;
  e.phase = next; e.state = 'transition'; e.t = 0; e.untargetable = true; e.airborne = false; e.airH = 0;
  e.vx = e.vy = 0;
  clearHostiles();
  for (const k in e.cds) e.cds[k] = Math.min(e.cds[k], 1);
  // the roar shoves the player away (no damage)
  const p = G.player, dx = p.x - e.x, dy = p.y - e.y, l = Math.hypot(dx, dy) || 1;
  p.kvx += dx / l * 520; p.kvy += dy / l * 520;
  ringFx(e.x, e.y, e.r, 340, 0.7, e.def.roarColor, 12); ringFx(e.x, e.y, e.r, 240, 0.5, '#ffd2a0', 6);
  shake(0.9); Sfx.play('bossRoar');
  if (e.def.onPhase) e.def.onPhase(e, next);
  const pb = e.def.phaseBanners[next - 2];
  banner(pb[0], pb[1], 2.0);
}
// Called from hitEnemy: damage crossing a threshold flips the phase immediately.
function onBossDamaged(e) { if (e.state !== 'intro' && e.state !== 'transition' && e.hp > 0) checkBossPhase(e); }

function startBossFight() {
  const def = ENEMY_DEFS[biomeDef().boss];
  const e = makeEnemy(biomeDef().boss, def.spawn[0], def.spawn[1]);
  e.px = e.x; e.py = e.y; e.age = 0;
  G.enemies.push(e);
  G.bossTime = 0; G.bossDefeatT = -1;
  ringFx(e.x, e.y, 10, 200, 0.9, def.roarColor, 8);
  shake(0.6); Sfx.play('bossRoar');
  banner(def.title[0], def.title[1], 2.4);
}

