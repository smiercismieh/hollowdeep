// =====================================================================================
// §16f THE KILN COLOSSUS — Cinderworks boss: AI and telegraphs (side-view art: 16l; numbers in CONFIG.kiln)
// 0.97.02 rebuild: a furnace you overload yourself. Front armored; hits from behind (the valves)
// fill Pressure; full Pressure = Overheat (valves blow, then a long open-core window).
//   Phase 1 "Banked Fire": stands and turns after you (you can out-circle it). Flame breath across
//     its front, beams, ember rain; the chimneys blast backwards if you camp behind it.
//   Phase 2 "Torn Loose": walks, turns faster; anvil slam with fissures, slag steps, a lava wedge;
//     Stokers run in from the side walls to bleed its valves (kill them first).
//   Phase 3 "Meltdown": shell cracked (no armor, no Pressure); lava creeps in from the walls in
//     telegraphed steps but never closer than CONFIG.kiln.meltdown.maxInset.
// =====================================================================================
const KILN_ARENA = { name: 'The Kiln Heart', rects: [
  { x: 260, y: 170, w: 52, h: 52 }, { x: 968, y: 170, w: 52, h: 52 },
  { x: 260, y: 470, w: 52, h: 52 }, { x: 968, y: 470, w: 52, h: 52 } ] };
// Length of a beam from (x, y) along angle a until a wall or pillar stops it.
function beamLength(x, y, a, r0) {
  const far = 1500, sx = x + Math.cos(a) * r0, sy = y + Math.sin(a) * r0;
  return r0 + far * raycastT(sx, sy, x + Math.cos(a) * far, y + Math.sin(a) * far);
}
const kilnUses = (e, atk) => CONFIG.kiln[atk].phases.includes(e.phase);
// Is (x, y) behind the Kiln, inside its valve arc?
function kilnBehind(e, x, y, deg) {
  return Math.abs(angDiff(e.face + Math.PI, Math.atan2(y - e.y, x - e.x))) < deg * Math.PI / 360;
}
// Phase 3 lava: the safe rectangle shrinks toward the centre by the same share of the width and of
// the height (frac of each half), so the floor keeps its proportions (Maciej, 0.97.02).
function kilnSafeRect(frac) {
  const F = FLOOR, ix = (F.x1 - F.x0) / 2 * frac, iy = (F.y1 - F.y0) / 2 * frac;
  return { x0: F.x0 + ix, y0: F.y0 + iy, x1: F.x1 - ix, y1: F.y1 - iy, ix, iy };
}
function kilnInLava(e, x, y, pad = 0, frac) {
  const f = frac !== undefined ? frac : e.melt ? e.melt.frac : 0;
  if (f <= 0) return false;
  const r = kilnSafeRect(f);
  return x < r.x0 - pad || x > r.x1 + pad || y < r.y0 - pad || y > r.y1 + pad;
}
// Is (x, y) inside the breath cone at angle a?
function kilnInBreath(e, a, x, y, pad = 0) {
  const K = CONFIG.kiln.breath, d = dist(x, y, e.x, e.y);
  if (d < e.r * 0.5 || d > Math.min(K.range, beamLength(e.x, e.y, a, e.r)) + pad) return false;
  return Math.abs(angDiff(a, Math.atan2(y - e.y, x - e.x))) < K.halfDeg * Math.PI / 180 + Math.atan2(pad, Math.max(d, 1));
}
function kilnInFissure(f, ln, x, y, pad = 0) {
  const rx = x - f.x, ry = y - f.y, along = rx * Math.cos(ln.a) + ry * Math.sin(ln.a), perp = Math.abs(-rx * Math.sin(ln.a) + ry * Math.cos(ln.a));
  return along > -pad && along < ln.len + pad && perp < CONFIG.kiln.slam.width / 2 + pad;
}
const KILN_PRESSURE_STATES = { overheat_w: 1, overheat: 1, intro: 1, transition: 1 };

ENEMY_DEFS.kiln = {
  cfg: CONFIG.kiln, color: '#ff8a3a', name: 'The Kiln Colossus', boss: true,
  spawn: [640, 330], title: ['The Kiln Colossus', 'Its valves are on its back'],
  phaseBanners: [['Torn Loose', 'It walks, and the Stokers come'], ['Meltdown', 'The shell cracks, the hall floods']],
  deathBanner: ['The Kiln Goes Cold', 'The way out is open'], roarColor: '#ff8a3a', arena: () => KILN_ARENA,
  vulnLabel: 'OVERHEATED', pressureBar: true,
  armorLabel: () => 'ARMORED  ·  HIT THE VALVES',   // 0.97.58: the front's ×N sits in the badge right of the bar
  vulnTime: e => (e.state === 'overheat' ? CONFIG.kiln.overheat.time : 0),   // 0.97.58: the window's length for the badge (e.t counts up in it)
  hitTint: e => (e.lastBack ? '#7fe8ff' : null),   // valve hits: cyan numbers and sparks, like the valve zone and the gauge
  flavor: 'The furnace that burned the crypt’s dead woke up hungry.',
  init(e) {
    const K = CONFIG.kiln;
    e.state = 'intro'; e.t = 0; e.phase = 1; e.untargetable = true; e.face = Math.PI / 2;
    e.cds = { breath: 2.5, beams: 4, rain: 1.5, exhaust: 0, vent: 0, flood: 2, slam: 1 };
    e.idleT = 0.8; e.beams = []; e.vuln = K.armor; e.smokeT = 0;
    e.pressure = 0; e.pBudget = K.valves.maxPerSec; e.lastValveHit = -9; e.valveFlash = 0; e.camp = 0;
    e.stokeT = 0; e.slagT = K.slag.every; e.fis = null; e.melt = null; e.drained = 0;
  },
  onPhase(e, next) {
    const K = CONFIG.kiln;
    e.beams = []; e.fis = null; e.camp = 0;
    if (next === 2) { e.vuln = K.armor; e.stokeT = 0; }   // the first Stokers come as soon as it is loose
    if (next === 3) { e.vuln = 1; e.pressure = 0; e.melt = { frac: 0, t: 0 }; }
  },
  // 0.97.02: hits from behind (their direction runs along its facing) land on the valves.
  hitMult(e, o, kind) {
    e.lastBack = false;
    if (e.phase >= 3 || kind === 'burn' || e.state in KILN_PRESSURE_STATES) return 1;
    const kx = o.kx || 0, ky = o.ky || 0;
    if (!kx && !ky) return 1;
    if (kx * Math.cos(e.face) + ky * Math.sin(e.face) < Math.cos(CONFIG.kiln.valves.arcDeg * Math.PI / 360)) return 1;
    e.lastBack = true;
    return CONFIG.kiln.valves.mult / augVuln(e, kind);
  },
  onDamage(e, dmg, o, kind) {
    if (!e.lastBack) return;
    const V = CONFIG.kiln.valves, gain = Math.min(dmg * V.perDamage, e.pBudget);
    e.pBudget -= gain; e.pressure = Math.min(100, e.pressure + gain);
    e.lastValveHit = G.time; e.valveFlash = 0.15;
  },
  update(e, dt) {
    const K = this.cfg, p = G.player, ph = e.phase - 1;
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, toP = Math.atan2(dy, dx);
    for (const k in e.cds) e.cds[k] = Math.max(0, e.cds[k] - dt);
    e.wantsMove = false;
    e.valveFlash = Math.max(0, e.valveFlash - dt);
    e.pBudget = Math.min(K.valves.maxPerSec, e.pBudget + K.valves.maxPerSec * dt);
    const walking = e.phase >= 2 && e.state === 'idle';
    if (!walking) brake(e, dt, 10);
    // chimneys smoke (thicker with Pressure)
    e.smokeT -= dt;
    if (e.smokeT <= 0) {
      e.smokeT = 0.12 - 0.06 * e.pressure / 100;
      for (const sd of [-1, 1]) {
        const a = e.face + Math.PI + sd * 0.55, cx = e.x + Math.cos(a) * e.r * 0.62, cy = e.y + Math.sin(a) * e.r * 0.62;
        addP({ type: 'smoke', x: cx, y: cy - 10, vx: fxRand(-10, 10), vy: fxRand(-60, -35), life: fxRand(0.8, 1.3), size: fxRand(7, 11), color: e.phase === 3 ? 'rgba(90,40,30,0.55)' : 'rgba(45,35,35,0.55)', drag: 0.5 });
      }
    }
    if (e.state !== 'intro' && e.state !== 'transition') checkBossPhase(e);
    const active = e.state !== 'intro' && e.state !== 'transition';
    // Pressure leaks when the valves are left alone; full Pressure blows it open (interrupts anything)
    if (e.phase < 3 && !(e.state in KILN_PRESSURE_STATES)) {
      if (G.time - e.lastValveHit > K.valves.leakDelay) e.pressure = Math.max(0, e.pressure - K.valves.leakRate * dt);
      if (e.pressure >= 100) {
        e.state = 'overheat_w'; e.t = 0; e.beams = []; e.vx = e.vy = 0;
        Sfx.play('bossGrowl'); shake(0.3);
      }
    }
    // camping behind it: the chimneys will answer
    if (active && kilnUses(e, 'exhaust') && d < K.exhaust.range + 40 && kilnBehind(e, p.x, p.y, K.exhaust.arcDeg)) e.camp += dt;
    else e.camp = Math.max(0, e.camp - dt * 0.5);
    // fissures from the slam live on their own clock
    if (e.fis) {
      const f = e.fis; f.t += dt;
      if (f.t >= K.slam.delay && f.t < K.slam.delay + K.slam.active && !p.dead && !p.dash) {
        for (const ln of f.lines) if (kilnInFissure(f, ln, p.x, p.y, CONFIG.player.hurtRadius * 0.6)) { G.hurtSrc = 'The Kiln Colossus: fissure'; hurtGround(K.slam.fissureDamage, f.x, f.y); break; }
      }
      if (f.t >= K.slam.delay && !f.burst) {
        f.burst = true; shake(0.3); Sfx.play('slam');
        for (const ln of f.lines) for (let s = 30; s < ln.len; s += 40) {
          const x = f.x + Math.cos(ln.a) * s, y = f.y + Math.sin(ln.a) * s;
          addP({ type: 'cinder', x, y, vx: fxRand(-30, 30), vy: fxRand(-200, -90), life: fxRand(0.3, 0.6), size: fxRand(1.6, 2.8), drag: 0.6, grav: 200 });
        }
      }
      if (f.t >= K.slam.delay + K.slam.active) e.fis = null;
    }
    // Phase 3: lava from the walls, in telegraphed steps
    if (e.melt && active) {
      const M = K.meltdown, m = e.melt;
      if (m.frac < M.maxFrac) {
        m.t += dt;
        if (m.t >= M.stepEvery) { m.t = 0; m.frac = Math.min(M.maxFrac, m.frac + M.stepFrac); shake(0.35); Sfx.play('boom'); }
      }
      if (!p.dead && !p.dash && kilnInLava(e, p.x, p.y, CONFIG.player.hurtRadius * 0.5)) { const r = kilnSafeRect(m.frac); G.hurtSrc = 'The Kiln Colossus: meltdown'; hurtGround(M.damage, clamp(p.x, r.x0, r.x1), clamp(p.y, r.y0, r.y1)); }
    }
    // Phase 2: Stokers come in from the side walls (the clock runs all phase; the call waits for a free moment)
    if (active && kilnUses(e, 'stokers')) e.stokeT -= dt;
    if (active && kilnUses(e, 'stokers') && e.state === 'idle') {
      if (e.stokeT <= 0 && countType('stoker') + G.spawns.filter(s => s.type === 'stoker').length === 0) { e.state = 'summon'; e.t = 0; e.stokeT = K.stokers.cooldown; Sfx.play('summon'); }
    }
    const recover = (s) => { e.state = 'recover'; e.t = 0; e.recoverT = bossT(e, s); };
    switch (e.state) {
      case 'intro':
        if (e.t >= K.introTime) { e.state = 'idle'; e.t = 0; e.untargetable = false; }
        break;
      case 'transition':
        if (e.t >= K.phaseTransition) { e.state = 'idle'; e.t = 0; e.untargetable = false; e.idleT = 0.5; }
        break;
      case 'recover':
        if (e.t >= e.recoverT) { e.state = 'idle'; e.t = 0; e.idleT = bossT(e, G.rng.range(K.idleTime[0], K.idleTime[1])) * 0.5; }
        break;
      case 'idle': {
        e.face = turnToward(e.face, toP, K.turnRate[ph] * dt);
        if (walking) {   // lumbers after you; its steps leave slag
          const inw = d > K.walk.keep + 20 ? 1 : 0;
          e.wantsMove = inw > 0;
          steer(e, dx / d * inw, dy / d * inw, K.walk.speed * bossK(e), dt, K.walk.accel);
          if (e.phase === 2 && Math.hypot(e.vx, e.vy) > 20) {
            e.slagT -= dt;
            if (e.slagT <= 0) {
              e.slagT = K.slag.every;
              const bx = e.x - Math.cos(e.face) * e.r * 0.7, by = e.y - Math.sin(e.face) * e.r * 0.7;
              G.firePools.push({ src: 'The Kiln Colossus: slag', x: bx, y: by, r: K.slag.r, t: 0, life: K.slag.life, dmg: K.slag.dmg, seed: fxRand(0, 1000) });
            }
          }
        }
        // the chimneys answer a camper at once
        if (e.camp >= K.exhaust.camp && e.cds.exhaust <= 0) { e.cds.exhaust = K.exhaust.cooldown; e.camp = 0; e.state = 'exhaust_w'; e.t = 0; e.vx = e.vy = 0; Sfx.play('bruteWindup'); break; }
        e.idleT -= dt;
        if (e.idleT > 0) break;
        const opts = [], ok = n => e.cds[n] <= 0 && kilnUses(e, n), lastW = n => (e.lastAtk === n ? 0.35 : 1);
        const front = !kilnBehind(e, p.x, p.y, 200);
        if (ok('vent') && d < e.r + K.vent.trigger) opts.push(['vent', 8]);
        // never beams while lava is still down: sweeping beams through the only safe wedge forced hits
        const lava = G.zones.some(z => z.t < z.delay + z.life);
        if (ok('beams') && !lava) opts.push(['beams', 2.5 * lastW('beams')]);
        if (ok('breath') && front && d < K.breath.range + 40) opts.push(['breath', 3 * lastW('breath')]);
        if (ok('rain')) opts.push(['rain', (d > 220 ? 3 : 1.5) * lastW('rain')]);
        if (ok('flood')) opts.push(['flood', 2 * lastW('flood')]);
        if (ok('slam') && front && d < K.slam.reach + K.slam.radius + 160) opts.push(['slam', 3.5 * lastW('slam')]);
        if (!opts.length) { e.idleT = 0.25; break; }
        const a = G.rng.weighted(opts);
        e.cds[a] = K[a].cooldown / bossK(e); e.lastAtk = a; e.t = 0; e.vx = e.vy = 0;
        if (a === 'beams') {
          const n = K.beams.count[ph], spinDir = G.rng.chance(0.5) ? 1 : -1;
          e.beams = []; for (let i = 0; i < n; i++) e.beams.push(toP + Math.PI / n + i * TAU / n);   // never starts on you
          e.spinDir = spinDir; e.state = 'beams_w'; Sfx.play('bossGrowl');
        } else if (a === 'breath') {   // starts to one side of you and sweeps through where you stand
          const half = K.breath.sweepDeg * Math.PI / 360;
          e.face = toP; e.bHit = false; e.bDir = G.rng.chance(0.5) ? 1 : -1; e.bA0 = toP - e.bDir * half; e.bA = e.bA0;
          e.state = 'breath_w'; Sfx.play('bossGrowl');
        } else if (a === 'flood') {
          G.zones.push({ src: 'The Kiln Colossus: flood', x: e.x, y: e.y, r0: e.r + 6, a: toP, half: K.flood.arcDeg * Math.PI / 360, t: 0, delay: bossT(e, K.flood.windup), life: K.flood.active, dmg: K.flood.damage, seed: G.rng.next() });
          e.state = 'flood_c'; Sfx.play('bruteWindup');
        } else if (a === 'slam') { e.face = toP; e.state = 'slam_w'; Sfx.play('bruteWindup'); }
        else if (a === 'rain') { e.state = 'rain_w'; e.rainLeft = K.rain.count[ph]; e.rainT = 0; Sfx.play('bossGrowl'); }
        else if (a === 'vent') { e.state = 'vent_w'; Sfx.play('bruteWindup'); }
        break;
      }
      case 'beams_w':
        if (e.t >= bossT(e, K.beams.windup)) { e.state = 'beams_a'; e.t = 0; Sfx.play('beam'); shake(0.3); }
        break;
      case 'beams_a': {
        const spin = K.beams.spin * bossK(e) * e.spinDir, hr = CONFIG.player.hurtRadius, half = K.beams.width / 2;
        for (let i = 0; i < e.beams.length; i++) {
          e.beams[i] += spin * dt;
          const a = e.beams[i], L = beamLength(e.x, e.y, a, e.r);
          const rx = p.x - e.x, ry = p.y - e.y, along = rx * Math.cos(a) + ry * Math.sin(a), perp = Math.abs(-rx * Math.sin(a) + ry * Math.cos(a));
          if (!p.dead && !p.dash && along > e.r - hr && along < L + hr && perp < half + hr) hurtPlayer(K.beams.damage, e.x, e.y);
          if (Math.random() < dt * 14) { const u = fxRand(e.r, L); addP({ type: 'cinder', x: e.x + Math.cos(a) * u, y: e.y + Math.sin(a) * u, vx: fxRand(-20, 20), vy: fxRand(-90, -40), life: fxRand(0.3, 0.6), size: fxRand(1.4, 2.4), drag: 0.6, grav: -15 }); }
        }
        if (e.t >= K.beams.active) { e.beams = []; recover(0.7); }
        break;
      }
      case 'breath_w':
        if (e.t >= bossT(e, K.breath.windup)) { e.state = 'breath'; e.t = 0; Sfx.play('beam'); shake(0.25); }
        break;
      case 'breath': {
        const A = bossT(e, K.breath.active), u = clamp(e.t / A, 0, 1);
        e.bA = e.bA0 + e.bDir * K.breath.sweepDeg * Math.PI / 180 * u;
        if (!e.bHit && !p.dead && !p.dash && kilnInBreath(e, e.bA, p.x, p.y, CONFIG.player.hurtRadius) && hurtPlayer(K.breath.damage, e.x, e.y)) e.bHit = true;   // one hit per breath
        if (Math.random() < dt * 30) {
          const L = Math.min(K.breath.range, beamLength(e.x, e.y, e.bA, e.r)), s = fxRand(e.r, L), a = e.bA + fxRand(-1, 1) * K.breath.halfDeg * Math.PI / 180 * 0.8;
          addP({ type: 'cinder', x: e.x + Math.cos(a) * s, y: e.y + Math.sin(a) * s, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 - 70, life: fxRand(0.3, 0.6), size: fxRand(1.6, 2.8), drag: 0.8, grav: -20 });
        }
        if (e.t >= A) recover(0.6);
        break;
      }
      case 'exhaust_w':
        if (e.t >= bossT(e, K.exhaust.windup)) {
          const X = K.exhaust;
          if (!p.dead && !p.dash && d < X.range + CONFIG.player.hurtRadius && kilnBehind(e, p.x, p.y, X.arcDeg)) {
            if (hurtGround(X.damage, e.x, e.y)) { p.kvx += dx / d * X.knockback; p.kvy += dy / d * X.knockback; }
          }
          for (let i = 0; i < 22; i++) {
            const a = e.face + Math.PI + fxRand(-1, 1) * X.arcDeg * Math.PI / 360, s = fxRand(200, 420);
            addP({ type: 'smoke', x: e.x + Math.cos(a) * e.r * 0.7, y: e.y + Math.sin(a) * e.r * 0.7 - 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: fxRand(0.45, 0.7), size: fxRand(9, 15), color: 'rgba(60,45,45,0.6)', drag: 3.5 });
            if (i % 2) addP({ type: 'cinder', x: e.x + Math.cos(a) * e.r * 0.7, y: e.y + Math.sin(a) * e.r * 0.7, vx: Math.cos(a) * s * 1.1, vy: Math.sin(a) * s * 1.1, life: 0.4, size: 2.4, drag: 4 });
          }
          depthBurst(e.x - Math.cos(e.face) * e.r * 1.6, e.y - Math.sin(e.face) * e.r * 1.6, 60, '255,150,80');
          Sfx.play('boom'); shake(0.4);
          recover(0.5);
        }
        break;
      case 'slam_w':
        if (e.t >= bossT(e, K.slam.windup)) {
          const S = K.slam, ix = e.x + Math.cos(e.face) * S.reach, iy = e.y + Math.sin(e.face) * S.reach;
          if (!p.dead && dist(p.x, p.y, ix, iy) < S.radius + CONFIG.player.hurtRadius) hurtPlayer(S.damage, ix, iy);
          const lines = [];
          for (let i = 0; i < S.fissures; i++) {
            const a = e.face + (i - (S.fissures - 1) / 2) * S.spreadDeg * Math.PI / 180;
            lines.push({ a, len: Math.min(S.length, beamLength(ix, iy, a, 0)) });
          }
          e.fis = { x: ix, y: iy, t: 0, lines, burst: false };
          ringFx(ix, iy, 10, S.radius * 1.1, 0.35, '#ffae5a', 10); depthBurst(ix, iy, S.radius, '255,150,80');
          Sfx.play('slam'); shake(0.55);
          e.state = 'slam_a'; e.t = 0;
        }
        break;
      case 'slam_a':
        if (e.t >= bossT(e, K.slam.recovery)) { e.state = 'idle'; e.t = 0; e.idleT = bossT(e, 0.4); }
        break;
      case 'flood_c':
        if (e.t >= 0.6) { e.state = 'idle'; e.t = 0; e.idleT = G.rng.range(0.4, 0.8); }   // it can act while the lava spreads
        break;
      case 'rain_w':
        e.face = turnToward(e.face, toP, K.turnRate[ph] * dt);
        if (e.t >= bossT(e, K.rain.windup)) {
          e.rainT -= dt;
          if (e.rainT <= 0 && e.rainLeft > 0) {
            e.rainT = K.rain.interval; e.rainLeft--;
            let tx = p.x, ty = p.y;
            if (e.rainLeft < K.rain.count[ph] - 1) {
              for (let k = 0; k < 8; k++) {
                const a = G.rng.range(0, TAU), r = G.rng.range(40, K.rain.spread);
                tx = clamp(p.x + Math.cos(a) * r, FLOOR.x0 + 20, FLOOR.x1 - 20); ty = clamp(p.y + Math.sin(a) * r, FLOOR.y0 + 20, FLOOR.y1 - 20);
                if (!pointInRects(tx, ty) && dist(tx, ty, e.x, e.y) > e.r + 30) break;
              }
            }
            const ca = e.face + Math.PI + (e.rainLeft % 2 ? 0.55 : -0.55), cm = freshMuzzle(e, e.rainLeft % 2 ? 'chimR' : 'chimL');   // 0.97.57 (#3): drawn from a chimney top (sx / sy / h0 are drawing only)
            G.hazards.push({ src: 'The Kiln Colossus: rain', x: tx, y: ty, r: K.rain.radius, t: 0, delay: K.rain.flight, dmg: K.rain.damage, done: false, kind: 'lob',
              sx: cm ? e.x + cm.x : e.x + Math.cos(ca) * e.r * 0.62, sy: cm ? e.y : e.y + Math.sin(ca) * e.r * 0.62, h0: cm ? Math.max(0, -cm.y) : 0, arc: K.rain.arc });
            Sfx.play('lob');
          }
          if (e.rainLeft <= 0) { e.state = 'idle'; e.t = 0; e.idleT = bossT(e, G.rng.range(K.idleTime[0], K.idleTime[1])); }
        }
        break;
      case 'vent_w':
        if (e.t >= bossT(e, K.vent.windup)) {
          if (!p.dead && d < K.vent.radius + CONFIG.player.hurtRadius) { if (hurtGround(K.vent.damage, e.x, e.y)) { p.kvx += dx / d * K.vent.knockback; p.kvy += dy / d * K.vent.knockback; } }
          ringFx(e.x, e.y, e.r, K.vent.radius * 1.1, 0.4, '#ffae5a', 12);
          for (let i = 0; i < 24; i++) { const a = i * TAU / 24; addP({ type: 'cinder', x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, life: 0.45, size: 2.6, drag: 4 }); }
          Sfx.play('boom'); shake(0.45);
          e.state = 'idle'; e.t = 0; e.idleT = bossT(e, 0.9);
        }
        break;
      case 'overheat_w':   // the valves scream; then they blow
        if (e.t >= K.overheat.windup) {
          const O = K.overheat;
          G.hurtSrc = 'The Kiln Colossus: overheat';
          if (!p.dead && d < O.radius + CONFIG.player.hurtRadius) { if (hurtGround(O.damage, e.x, e.y)) { p.kvx += dx / d * O.knockback; p.kvy += dy / d * O.knockback; } }
          ringFx(e.x, e.y, e.r, O.radius * 1.1, 0.45, '#fff1c8', 14); depthBurst(e.x, e.y, O.radius * 0.6, '255,230,180');
          for (let i = 0; i < 30; i++) { const a = i * TAU / 30; addP({ type: 'smoke', x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r - 10, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 - 40, life: 0.7, size: 12, color: 'rgba(235,230,225,0.55)', drag: 3 }); }
          sparks(e.x + Math.cos(e.face) * e.r, e.y + Math.sin(e.face) * e.r, e.face, 0.8, 16, 360, '#fff1c8', 0.5, 2.5);
          Sfx.play('boom'); Sfx.play('wallHit'); shake(0.7); hitstop(0.12);
          e.state = 'overheat'; e.t = 0; e.vuln = O.damageMult; e.beams = []; e.fis = null;
        }
        break;
      case 'overheat':   // door open, core bare: the punish window
        e.pressure = 100 * (1 - clamp(e.t / K.overheat.time, 0, 1));
        if (e.t >= K.overheat.time) { e.vuln = e.phase >= 3 ? 1 : K.armor; e.pressure = 0; e.state = 'idle'; e.t = 0; e.idleT = 0.5; e.camp = 0; }
        break;
      case 'summon':   // phase 2: it bellows; Stokers climb out at both side walls
        if (e.t >= 0.8) {
          for (let i = 0; i < K.stokers.count; i++) {
            const left = i % 2 === 0, x = left ? FLOOR.x0 + 46 : FLOOR.x1 - 46, y = clamp(360 + (Math.floor(i / 2)) * 80 * (i % 4 < 2 ? 1 : -1), FLOOR.y0 + 60, FLOOR.y1 - 60);
            G.spawns.push({ type: 'stoker', x, y, t: -i * 0.15, dur: CONFIG.waves.spawnTelegraph });
          }
          e.state = 'idle'; e.t = 0; e.idleT = 0.5;
        }
        break;
    }
  },
  drawTelegraphs(e, alpha) {
    const K = this.cfg, x = e.x, y = e.y, st = e.state;
    ctx.save();
    ctx.beginPath(); ctx.rect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0); ctx.clip();
    // phase 3: the lava band along the walls, and where the next step will reach
    if (e.melt) {
      const m = e.melt, M = K.meltdown, F = FLOOR, S = kilnSafeRect(m.frac);
      if (m.frac > 0) {
        ctx.save();
        ctx.beginPath(); ctx.rect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0); ctx.rect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
        const pu = 0.85 + 0.15 * Math.sin(AT * 3);
        ctx.fillStyle = `rgba(255,96,24,${0.55 * pu})`; ctx.fill('evenodd');
        ctx.clip('evenodd');
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 26; i++) {   // slow molten blobs drifting in the band
          const u = (i * 0.618 + AT * 0.03) % 1, side = i % 4, w = (side < 2 ? S.iy : S.ix) * (0.3 + 0.6 * ((i * 0.37) % 1));
          const bx = side < 2 ? F.x0 + u * (F.x1 - F.x0) : side === 2 ? F.x0 + w : F.x1 - w;
          const by = side === 0 ? F.y0 + w : side === 1 ? F.y1 - w : F.y0 + u * (F.y1 - F.y0);
          glow(bx, by, 26 + 12 * Math.sin(i + AT), '255,190,80', 0.35);
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,220,150,0.9)'; ctx.lineWidth = 3;   // the crust edge
        ctx.strokeRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
      }
      if (m.frac < M.maxFrac && m.t >= M.stepEvery - M.warn) {   // next step: a dashed line where the lava will reach
        const k = clamp((m.t - (M.stepEvery - M.warn)) / M.warn, 0, 1), N = kilnSafeRect(Math.min(M.maxFrac, m.frac + M.stepFrac));
        ctx.setLineDash([14, 9]); ctx.lineDashOffset = -AT * 60;
        ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.5 * k})`; ctx.lineWidth = 2 + 2 * k;
        ctx.strokeRect(N.x0, N.y0, N.x1 - N.x0, N.y1 - N.y0); ctx.setLineDash([]);
        ctx.beginPath(); ctx.rect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); ctx.rect(N.x0, N.y0, N.x1 - N.x0, N.y1 - N.y0);
        ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.14 * k})`; ctx.fill('evenodd');
      }
    }
    // valve arc on the floor behind it (phases 1-2): where to hit; brighter with Pressure
    if (e.phase < 3 && st !== 'intro') {
      const back = e.face + Math.PI, half = K.valves.arcDeg * Math.PI / 360, R = e.r * 1.9, pr = e.pressure / 100;
      const hot = st === 'overheat_w' || st === 'overheat';
      // 0.97.02b (Maciej: the back was not readable): a filled cyan sector behind it, not just a thin arc
      const R2 = R + e.r * 1.1, fl = e.valveFlash > 0 ? 0.12 : 0, pu = 0.5 + 0.5 * Math.sin(AT * (3 + 6 * pr));
      if (!hot) {
        const g = ctx.createRadialGradient(x, y, R * 0.8, x, y, R2);
        g.addColorStop(0, `rgba(120,230,255,${0.2 + 0.18 * pr + fl})`); g.addColorStop(1, 'rgba(120,230,255,0)');
        ctx.beginPath(); ctx.moveTo(x + Math.cos(back - half) * R * 0.8, y + Math.sin(back - half) * R * 0.8); ctx.arc(x, y, R2, back - half, back + half); ctx.arc(x, y, R * 0.8, back + half, back - half, true); ctx.closePath();
        ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.setLineDash([6, 8]); ctx.lineDashOffset = -AT * 30; ctx.strokeStyle = `rgba(150,240,255,${0.3 + 0.3 * pu * pr})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, R2, back - half, back + half); ctx.stroke(); ctx.restore();
      }
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = hot ? 'rgba(255,240,200,0.8)' : `rgba(120,230,255,${0.35 + 0.4 * pr + (e.valveFlash > 0 ? 0.3 : 0)})`; ctx.lineWidth = 4 + 3 * pr;
      ctx.beginPath(); ctx.arc(x, y, R, back - half, back + half); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,140,60,0.35)'; ctx.lineWidth = 3;   // the armored front, dim
      ctx.beginPath(); ctx.arc(x, y, R, back + half + 0.12, back + TAU - half - 0.12); ctx.stroke();
      ctx.restore();
      depthRim(x, y, R, back - half, back + half, hot ? '255,240,200' : '120,230,255', 0.15 + 0.5 * pr, false);
    }
    // Stokers: an ember trail from each one to the valves (they are the priority)
    for (const s of G.enemies) if (s.type === 'stoker' && !s.dead) {
      const bx = x - Math.cos(e.face) * (e.r + 10), by = y - Math.sin(e.face) * (e.r + 10);
      ctx.setLineDash([6, 10]); ctx.lineDashOffset = -AT * 50; ctx.strokeStyle = 'rgba(255,210,120,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
    }
    if (st === 'beams_w' || st === 'beams_a') {
      const k = st === 'beams_w' ? clamp(e.t / bossT(e, K.beams.windup), 0, 1) : 1;
      for (const a of e.beams) {
        const L = beamLength(x, y, a, e.r);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        if (st === 'beams_w') {   // aim lines: where the beams will start
          ctx.setLineDash([12, 8]); ctx.lineDashOffset = -AT * 80;
          ctx.strokeStyle = `rgba(255,60,95,${0.4 + 0.55 * k})`; ctx.lineWidth = 2 + 4 * k;
          ctx.beginPath(); ctx.moveTo(e.r, 0); ctx.lineTo(L, 0); ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalCompositeOperation = 'lighter'; glow(e.r + 6, 0, 18 + 18 * k, '255,140,60', 0.6 * k);
        } else {
          const w = K.beams.width, fl = 0.85 + 0.15 * Math.sin(AT * 40 + a * 7);
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(255,90,30,0.35)'; ctx.fillRect(e.r - 4, -w * 1.1 * fl, L - e.r + 4, w * 2.2 * fl);
          ctx.fillStyle = 'rgba(255,170,70,0.75)'; ctx.fillRect(e.r - 4, -w * 0.5 * fl, L - e.r + 4, w * fl);
          ctx.fillStyle = 'rgba(255,245,210,0.95)'; ctx.fillRect(e.r - 4, -w * 0.18, L - e.r + 4, w * 0.36);
          glow(L, 0, 26, '255,140,60', 0.8);   // splash where a wall or pillar stops it
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();
      }
    } else if (st === 'breath_w' || st === 'breath') {
      const B = K.breath, half = B.halfDeg * Math.PI / 180, sw = B.sweepDeg * Math.PI / 180;
      const a0 = Math.min(e.bA0, e.bA0 + e.bDir * sw) - half, a1 = Math.max(e.bA0, e.bA0 + e.bDir * sw) + half;
      const wedge = (from, to, R) => { ctx.beginPath(); ctx.moveTo(x + Math.cos(from) * e.r * 0.6, y + Math.sin(from) * e.r * 0.6); ctx.arc(x, y, R, from, to); ctx.arc(x, y, e.r * 0.6, to, from, true); ctx.closePath(); };
      if (st === 'breath_w') {
        const k = clamp(e.t / bossT(e, B.windup), 0, 1);
        wedge(a0, a1, B.range); ctx.fillStyle = `rgba(255,45,85,${0.05 + 0.08 * k})`; ctx.fill();
        ctx.setLineDash([10, 8]); ctx.lineDashOffset = -AT * 70; ctx.strokeStyle = `rgba(255,60,95,${0.35 + 0.4 * k})`; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
        wedge(e.bA0 - half, e.bA0 + half, B.range); ctx.fillStyle = `rgba(255,90,120,${0.15 + 0.3 * k})`; ctx.fill();   // where it starts
        // arrow along the arc: which way it sweeps
        const ar = B.range * 0.72, am = e.bA0 + e.bDir * sw * 0.5;
        ctx.strokeStyle = `rgba(255,200,170,${0.5 + 0.4 * k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, ar, Math.min(e.bA0, am), Math.max(e.bA0, am)); ctx.stroke();
        const tip = am, tx = x + Math.cos(tip) * ar, ty = y + Math.sin(tip) * ar, ta = tip + e.bDir * Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(tx + Math.cos(ta) * 12, ty + Math.sin(ta) * 12); ctx.lineTo(tx + Math.cos(ta + 2.5) * 10, ty + Math.sin(ta + 2.5) * 10); ctx.lineTo(tx + Math.cos(ta - 2.5) * 10, ty + Math.sin(ta - 2.5) * 10); ctx.closePath();
        ctx.fillStyle = `rgba(255,200,170,${0.5 + 0.4 * k})`; ctx.fill();
        depthRim(x, y, B.range, e.bA0 - half, e.bA0 + half, '255,60,95', k, false);
      } else {
        const L = Math.min(B.range, beamLength(x, y, e.bA, e.r)), fl = 0.9 + 0.1 * Math.sin(AT * 30);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        wedge(e.bA - half * 1.25, e.bA + half * 1.25, L * fl); ctx.fillStyle = 'rgba(255,90,30,0.35)'; ctx.fill();
        wedge(e.bA - half * 0.75, e.bA + half * 0.75, L * 0.95); ctx.fillStyle = 'rgba(255,170,70,0.6)'; ctx.fill();
        wedge(e.bA - half * 0.3, e.bA + half * 0.3, L * 0.85); ctx.fillStyle = 'rgba(255,245,210,0.8)'; ctx.fill();
        glow(x + Math.cos(e.bA) * L, y + Math.sin(e.bA) * L, 30, '255,140,60', 0.8);
        ctx.restore();
        depthRim(x, y, L * 0.8, e.bA - half, e.bA + half, '255,150,60', 0.9, true);
      }
    } else if (st === 'exhaust_w') {
      const X = K.exhaust, k = clamp(e.t / bossT(e, X.windup), 0, 1), back = e.face + Math.PI, half = X.arcDeg * Math.PI / 360;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, X.range, back - half, back + half); ctx.closePath();
      ctx.fillStyle = `rgba(255,45,85,${0.1 + 0.14 * k})`; ctx.fill(); ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, e.r + (X.range - e.r) * k, back - half, back + half); ctx.closePath(); ctx.fillStyle = 'rgba(255,90,120,0.2)'; ctx.fill();
      depthRim(x, y, X.range, back - half, back + half, '255,60,95', k);
    } else if (st === 'slam_w') {
      const S = K.slam, k = clamp(e.t / bossT(e, S.windup), 0, 1), ix = x + Math.cos(e.face) * S.reach, iy = y + Math.sin(e.face) * S.reach;
      circlePath(ctx, ix, iy, S.radius); ctx.fillStyle = `rgba(255,45,85,${0.1 + 0.14 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
      circlePath(ctx, ix, iy, S.radius * k); ctx.fillStyle = 'rgba(255,90,120,0.2)'; ctx.fill();
      for (let i = 0; i < S.fissures; i++) {   // where the cracks will run (faint until it lands)
        const a = e.face + (i - (S.fissures - 1) / 2) * S.spreadDeg * Math.PI / 180, L = Math.min(S.length, beamLength(ix, iy, a, 0));
        ctx.save(); ctx.translate(ix, iy); ctx.rotate(a);
        ctx.setLineDash([8, 10]); ctx.lineDashOffset = -AT * 60; ctx.strokeStyle = `rgba(255,60,95,${0.2 + 0.35 * k})`; ctx.lineWidth = 2;
        ctx.strokeRect(0, -S.width / 2, L, S.width); ctx.setLineDash([]); ctx.restore();
      }
      depthCircle(ix, iy, S.radius, '255,60,95', k);
    } else if (st === 'vent_w' || st === 'overheat_w') {
      const R = st === 'vent_w' ? K.vent.radius : K.overheat.radius, W = st === 'vent_w' ? bossT(e, K.vent.windup) : K.overheat.windup, k = clamp(e.t / W, 0, 1);
      circlePath(ctx, x, y, R); ctx.fillStyle = `rgba(255,45,85,${0.1 + 0.14 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
      circlePath(ctx, x, y, e.r + (R - e.r) * k); ctx.fillStyle = st === 'overheat_w' ? 'rgba(255,240,200,0.2)' : 'rgba(255,90,120,0.2)'; ctx.fill();
      depthCircle(x, y, R, st === 'overheat_w' ? '255,230,180' : '255,120,70', k);
    }
    // fissures: glowing cracks, then fire along them
    if (e.fis) {
      const f = e.fis, S = K.slam, on = f.t >= S.delay, k = clamp(f.t / S.delay, 0, 1);
      for (const ln of f.lines) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(ln.a);
        if (!on) {
          ctx.fillStyle = `rgba(255,45,85,${0.12 + 0.2 * k})`; ctx.fillRect(0, -S.width / 2, ln.len * k, S.width);
          ctx.strokeStyle = `rgba(255,190,90,${0.6 + 0.4 * k})`; ctx.lineWidth = 2.5; ctx.beginPath();
          for (let s = 0; s <= ln.len * k; s += 18) ctx.lineTo(s, Math.sin(s * 0.21 + ln.a * 9) * 5);
          ctx.stroke();
        } else {
          const fade = 1 - clamp((f.t - S.delay) / S.active, 0, 1);
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `rgba(255,110,40,${0.5 * fade})`; ctx.fillRect(0, -S.width * 0.6, ln.len, S.width * 1.2);
          ctx.fillStyle = `rgba(255,230,170,${0.7 * fade})`; ctx.fillRect(0, -S.width * 0.18, ln.len, S.width * 0.36);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  },
};

// Stoker (0.97.02): runs to the Kiln's back and bleeds its valves. Ignores you. Same death flare as a Thrall.
ENEMY_DEFS.stoker = {
  cfg: CONFIG.enemies.stoker, color: COLORS.stoker, name: 'Stoker',
  flavor: 'It carries the valve key. It only wants to get home.',
  init(e) { e.state = 'run'; e.t = 0; },
  update(e, dt) {
    const c = this.cfg, k = G.enemies.find(o => o.type === 'kiln' && !o.dead);
    if (!k && G.room && G.room.kind !== 'boss') {   // no Kiln (the Codex): it just runs about
      e.wantsMove = true; const p = G.player, a = Math.atan2(p.y - e.y, p.x - e.x) + 1.2;
      steer(e, Math.cos(a), Math.sin(a), this.cfg.speed, dt, this.cfg.accel); e.face = turnToward(e.face, a, 8 * dt); return;
    }
    if (!k || k.phase >= 3) { e.dead = true; smoke(e.x, e.y, 8, 'rgba(60,40,40,0.5)', 10, 60); return; }   // nothing to feed: it crumbles
    const bx = k.x - Math.cos(k.face) * (k.r + 18), by = k.y - Math.sin(k.face) * (k.r + 18);
    const dx = bx - e.x, dy = by - e.y, d = Math.hypot(dx, dy) || 1;
    switch (e.state) {
      case 'run':
        e.wantsMove = true;
        steer(e, dx / d, dy / d, c.speed, dt, c.accel);
        e.face = turnToward(e.face, Math.atan2(dy, dx), 8 * dt);
        if (d < 22 || dist(e.x, e.y, k.x, k.y) < k.r + e.r + 6) { e.state = 'feed'; e.t = 0; Sfx.play('windup'); }
        break;
      case 'feed':   // turning the valve key
        e.wantsMove = false; brake(e, dt, 14);
        e.face = turnToward(e.face, Math.atan2(k.y - e.y, k.x - e.x), 10 * dt);
        if (e.t >= CONFIG.kiln.stokers.feed) {
          if (k.state !== 'overheat_w' && k.state !== 'overheat') k.pressure = Math.max(0, k.pressure - CONFIG.kiln.stokers.drain);
          k.drained = (k.drained || 0) + 1; RunLog.ev('fed:stoker');
          for (let i = 0; i < 14; i++) addP({ type: 'smoke', x: e.x, y: e.y - 14, vx: fxRand(-90, 90), vy: fxRand(-160, -60), life: fxRand(0.6, 1), size: fxRand(8, 13), color: 'rgba(235,235,240,0.5)', drag: 1.5 });
          Sfx.play('hazard');
          e.dead = true;   // into the furnace: no kill, no flare
        }
        break;
      case 'stagger':
        e.wantsMove = false; brake(e, dt, 6);
        if (e.t >= c.staggerTime) { e.state = 'run'; e.t = 0; }
        break;
    }
  },
  onHit(e) { if (e.state === 'run') { e.state = 'stagger'; e.t = 0; } },
  onDeath(e) { ENEMY_DEFS.thrall.onDeath.call({ cfg: this.cfg }, e); },
};

// Stoker art: a Cinder Thrall's body (top and side) with a brass valve wheel on its back.
function stokerProxy(e) {
  const q = Object.create(e);
  q.def = ENEMY_DEFS.thrall;
  q.state = e.state === 'run' ? 'chase' : e.state === 'feed' ? 'windup' : 'stagger';
  q.t = e.state === 'feed' ? Math.min(e.t, CONFIG.enemies.thrall.windup * 0.9) : e.t;
  return q;
}
function stokerValve(e, x, y, R) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(e.state === 'feed' ? e.t * 9 : e.age * 0.8);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, R * 2.2, '255,210,120', 0.35 + 0.15 * Math.sin(AT * 6 + e.id)); ctx.restore();
  circlePath(ctx, 0, 0, R); ctx.lineWidth = 5; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#e8c060'; ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R); ctx.lineTo(-Math.cos(a) * R, -Math.sin(a) * R); }
  ctx.lineWidth = 2; ctx.strokeStyle = '#b08a3a'; ctx.stroke();
  circlePath(ctx, 0, 0, R * 0.25); ctx.fillStyle = '#e8c060'; ctx.fill();
  ctx.restore();
}
function drawStokerProfile(e) {
  drawThrallProfile(stokerProxy(e));
  ctx.save(); ctx.scale(facingSign(e.face), 1); stokerValve(e, -e.r * 0.45, -e.r * 1.05, e.r * 0.42); ctx.restore();
}
