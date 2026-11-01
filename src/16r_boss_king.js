// =====================================================================================
// §16r THE ECLIPSED KING — the Gloaming Court's boss and the final duel (0.97.01): AI, telegraphs,
// art. Numbers in CONFIG.king.
// A swordsman, not a fortress: he walks you down and fights at sword's reach. Every attack has a
// floor tell in the game's colours (red = it hurts here, gold = his guard).
//  - Phase 1, The Last Light: cut chains with a changing rhythm (3 cuts), the parry stance with a
//    riposte (as the Oathknight), a lunge across the hall, a backstep when you hug him.
//  - Phase 2, Sunfire (66%): chains of 4 ending in an overhead with a line of light, a spin after the
//    lunge, waves of light along the floor, pillars of sunlight from the roof.
//  - Phase 3, Eclipse (33%): the hall darkens, he moves faster (×1.2), chains of 5, two returning moon
//    crescents, and the Rend: he vanishes and cuts an X through where you stand, three times, then
//    stands spent (takes ×1.3 while he recovers).
// Guard broken (Blade special, full-charge arrow): stunned 1.8 s and takes ×1.5.
// =====================================================================================
const KING_ARENA = { name: 'The Throne of Dusk', rects: [
  { x: 170, y: 170, w: 40, h: 40, column: true }, { x: 1070, y: 170, w: 40, h: 40, column: true },
  { x: 170, y: 470, w: 40, h: 40, column: true }, { x: 1070, y: 470, w: 40, h: 40, column: true } ] };
KNIGHT_LOOK.king = { plate: '#8a7448', plateL: '#e0c890', plateD: '#2e2418', trim: '#ffcf6a', cloth: '#5a1f3a', clothD: '#24101e', eye: '255,240,200', L: 3.0, crest: 11, cape: true };
PROFILE_SCALE.king = 1.42; PROFILE_TOP.king = -2.5;
const KING_ATTACK_STATES = { combo_w: 1, combo: 1, riposte_w: 1, riposte: 1, lunge_w: 1, lunge: 1, spin_w: 1, sunwave_w: 1, pillars_w: 1, crescent_w: 1, rend_w: 1, rend: 1 };

// The X of the Rend: two lanes crossing at (cx, cy).
function inRend(e, x, y, pad) {
  const R = CONFIG.king.rend;
  for (const a of [e.rendA, e.rendA + Math.PI / 2]) {
    const rx = x - e.rendX, ry = y - e.rendY, along = rx * Math.cos(a) + ry * Math.sin(a), perp = Math.abs(-rx * Math.sin(a) + ry * Math.cos(a));
    if (Math.abs(along) < R.len / 2 + pad && perp < R.width / 2 + pad) return true;
  }
  return false;
}
function kingOverheadHits(e, fx, fy) {
  const O = CONFIG.king.combo.finisher, p = G.player, hr = CONFIG.player.hurtRadius;
  if (p.dead) return false;
  if (dist(fx, fy, p.x, p.y) < O.radius + hr) return true;
  const ca = Math.cos(e.dir), sa = Math.sin(e.dir), rx = p.x - e.x, ry = p.y - e.y, along = rx * ca + ry * sa, perp = Math.abs(-rx * sa + ry * ca);
  return along > 0 && along < e.r + O.waveLen && perp < O.waveWidth / 2 + hr;
}

ENEMY_DEFS.king = {
  cfg: CONFIG.king, color: '#ffcf6a', name: 'The Eclipsed King', boss: true,
  spawn: [640, 210], title: ['The Eclipsed King', 'The last light of the Court'],
  phaseBanners: [['Sunfire', 'The sun still answers him'], ['Eclipse', 'The moon swallows the sun']],
  deathBanner: ['The Eclipsed King Falls', 'The last light goes out'], roarColor: '#ffcf6a', arena: () => KING_ARENA,
  vulnLabel: e => (e.spent ? 'SPENT' : 'GUARD BROKEN'),
  vulnTime: e => (e.spent ? e.recT || 0 : e.state === 'stagger' && e.vuln > 1 ? CONFIG.king.guard.breakStun : 0),   // 0.97.58: the badge's timer
  flavor: 'He held the sun up for a thousand years. Now he only holds the sword.',
  init(e) {
    const K = CONFIG.king;
    e.state = 'intro'; e.t = 0; e.phase = 1; e.untargetable = true; e.face = Math.PI / 2; e.dir = e.face;
    e.cds = { combo: 0, lunge: 2.5, backstep: 1.5, sunwave: 1.5, pillars: 2.5, crescents: 1, rend: K.rend.firstAt };
    e.guardCd = 2.5; e.idleT = 0.6; e.vuln = 1; e.orbit = 1; e.cut = 0; e.cuts = 3;
  },
  onPhase(e) { e.vuln = 1; e.alpha = 1; e.rendLeft = 0; },
  update(e, dt) {
    const K = this.cfg, p = G.player, ph = e.phase - 1;
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, toP = Math.atan2(dy, dx), hr = CONFIG.player.hurtRadius;
    for (const k in e.cds) e.cds[k] = Math.max(0, e.cds[k] - dt);
    e.guardCd = Math.max(0, e.guardCd - dt); e.parryTextT = Math.max(0, (e.parryTextT || 0) - dt);
    e.wantsMove = false;
    if (e.state !== 'intro' && e.state !== 'transition') checkBossPhase(e);
    const toIdle = (rec) => { e.state = 'idle'; e.t = 0; e.idleT = bossT(e, rec !== undefined ? rec : G.rng.range(K.idleTime[0], K.idleTime[1])); };
    const tryGuard = () => {
      if (e.guardCd > 0 || d > K.engage + 60 || !pressedBy(e, K.engage)) return false;
      if (G.echoLines && G.echoLines.length) return false;   // 0.97.35: no guard / riposte while his echo's root lines are live (Lords III, 11g)
      e.guardCd = K.guard.cooldown;
      if (!G.rng.chance(K.guard.chance[ph])) return false;
      e.state = 'guard'; e.t = 0; Sfx.play('windup'); return true;
    };
    switch (e.state) {
      case 'intro':   // he rises from one knee
        brake(e, dt, 10);
        if (e.t >= K.introTime) { e.untargetable = false; toIdle(0.3); }
        break;
      case 'transition':
        brake(e, dt, 10);
        if (e.t >= K.phaseTransition) { e.untargetable = false; e.alpha = 1; toIdle(0.3); }
        break;
      case 'idle': {   // walks you down: closes to sword's reach, circling a little
        e.wantsMove = true;
        e.face = turnToward(e.face, toP, 8 * dt);
        const inw = d > K.keep + 30 ? 1 : d < K.keep - 30 ? -0.5 : 0;
        steer(e, dx / d * inw - dy / d * e.orbit * 0.45, dy / d * inw + dx / d * e.orbit * 0.45, K.speed * (d > K.engage ? 1 : 0.65) * bossK(e), dt, K.accel);
        if (tryGuard()) break;
        e.idleT -= dt;
        if (e.idleT > 0) break;
        const ok = n => e.cds[n] <= 0 && (!K[n].fromPhase || e.phase >= K[n].fromPhase), lastW = n => (e.lastAtk === n ? 0.35 : 1), opts = [];
        if (ok('combo') && d < K.engage + 30) opts.push(['combo', 4 * lastW('combo')]);
        if (ok('backstep') && d < e.r + K.backstep.trigger) opts.push(['backstep', 2.5]);
        if (ok('lunge') && d > K.lunge.trigger && hasLoS(e.x, e.y, p.x, p.y)) opts.push(['lunge', 3.5 * lastW('lunge')]);
        if (ok('sunwave') && d > 170) opts.push(['sunwave', 2 * lastW('sunwave')]);
        if (ok('pillars')) opts.push(['pillars', 1.4 * lastW('pillars')]);
        if (ok('crescents') && d > 200) opts.push(['crescents', 2 * lastW('crescents')]);
        if (ok('rend')) opts.push(['rend', 3]);
        if (!opts.length) { e.idleT = 0.15; break; }
        const a = G.rng.weighted(opts);
        e.cds[a] = K[a].cooldown / bossK(e); e.lastAtk = a; e.t = 0; e.dir = toP; e.face = toP;
        if (a === 'combo') { e.state = 'combo_w'; e.cut = 0; e.cuts = K.combo.cuts[ph]; Sfx.play('windup'); }
        else if (a === 'backstep') { e.state = 'backstep'; e.dir = toP + Math.PI; e.cds.lunge = Math.min(e.cds.lunge, 0.4); Sfx.play('dash'); }
        else if (a === 'lunge') { e.state = 'lunge_w'; Sfx.play('windup'); }
        else if (a === 'sunwave') { e.state = 'sunwave_w'; Sfx.play('bruteWindup'); }
        else if (a === 'pillars') { e.state = 'pillars_w'; Sfx.play('bossGrowl'); }
        else if (a === 'crescents') { e.state = 'crescent_w'; Sfx.play('windup'); }
        else if (a === 'rend') { e.rendLeft = K.rend.count; e.state = 'vanish'; e.untargetable = true; Sfx.play('pounce'); }
        break;
      }
      case 'guard':
        brake(e, dt, 14);
        e.face = turnToward(e.face, toP, K.guard.turn * dt);
        if (e.t >= K.guard.raise + K.guard.time[ph]) toIdle(0.15);
        break;
      case 'combo_w': {   // the rhythm changes cut to cut (windups from the list); tracks for 60%, then locked
        brake(e, dt, 12);
        const W = bossT(e, K.combo.windups[e.cut % K.combo.windups.length]);
        if (e.t < W * 0.6) e.dir = turnToward(e.dir, toP, 6 * dt);
        e.face = e.dir;
        if (e.t >= W) { e.state = 'combo'; e.t = 0; e.hitDone = false; Sfx.play('swing'); }
        break;
      }
      case 'combo': {
        const C = K.combo, last = e.cut === e.cuts - 1, over = last && e.phase >= C.finisher.fromPhase;
        e.vx = Math.cos(e.dir) * C.step / C.active; e.vy = Math.sin(e.dir) * C.step / C.active;
        if (!e.hitDone) {
          e.hitDone = true;
          if (over) {
            const O = C.finisher, fx = e.x + Math.cos(e.dir) * (e.r + O.radius * 0.6), fy = e.y + Math.sin(e.dir) * (e.r + O.radius * 0.6);
            if (kingOverheadHits(e, fx, fy)) hurtPlayer(O.damage, fx, fy);
            ringFx(fx, fy, 10, O.radius, 0.3, '#ffd27a', 6); depthBurst(fx, fy, O.radius * 0.8, '255,215,140'); Sfx.play('slam'); shake(0.35);
          } else if (!p.dead && d < C.reach + e.r + hr && Math.abs(angDiff(e.dir, toP)) < C.arcDeg * Math.PI / 360) hurtPlayer(C.damage, e.x, e.y);
        }
        if (e.t >= C.active) {
          e.vx *= 0.2; e.vy *= 0.2;
          if (!last) { e.cut++; e.state = 'combo_w'; e.t = 0; e.dir = turnToward(e.dir, toP, 0.9); }
          else { e.state = 'recover'; e.t = 0; e.recT = bossT(e, C.recovery) * (over ? 1.25 : 1); }
        }
        break;
      }
      case 'riposte_w':
        brake(e, dt, 16);
        if (e.t < bossT(e, K.guard.riposteWindup) - 0.1) e.dir = turnToward(e.dir, toP, 8 * dt);
        e.face = e.dir; e.zx = e.x; e.zy = e.y;
        if (e.t >= bossT(e, K.guard.riposteWindup)) { e.state = 'riposte'; e.t = 0; e.hitDone = false; Sfx.play('pounce'); }
        break;
      case 'riposte': {
        const G2 = K.guard, sp = G2.riposteDist / G2.riposteTime;
        e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
        if (!e.hitDone && !p.dead && dist(e.x, e.y, p.x, p.y) < e.r + hr + 10) { if (hurtPlayer(G2.riposteDamage, e.x, e.y)) e.hitDone = true; }
        if (e.t >= G2.riposteTime) { e.state = 'recover'; e.t = 0; e.recT = G2.riposteRecovery; e.vx *= 0.2; e.vy *= 0.2; }
        break;
      }
      case 'lunge_w': {
        const L = K.lunge;
        brake(e, dt, 14);
        if (e.t < bossT(e, L.windup) - L.lockTime) e.dir = turnToward(e.dir, toP, 5 * dt);
        e.face = e.dir; e.zx = e.x; e.zy = e.y;
        e.lungeMax = L.dist * raycastT(e.x, e.y, e.x + Math.cos(e.dir) * L.dist, e.y + Math.sin(e.dir) * L.dist);
        if (e.t >= bossT(e, L.windup)) { e.state = 'lunge'; e.t = 0; e.hitDone = false; Sfx.play('pounce'); }
        break;
      }
      case 'lunge': {
        const L = K.lunge, sp = e.lungeMax / L.time;
        e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
        if (!e.hitDone && !p.dead && dist(e.x, e.y, p.x, p.y) < e.r + hr + L.width / 2) { if (hurtPlayer(L.damage, e.x, e.y)) e.hitDone = true; }
        if (e.t >= L.time) {
          e.vx *= 0.15; e.vy *= 0.15;
          if (L.spin[ph]) { e.state = 'spin_w'; e.t = 0; Sfx.play('windup'); }
          else { e.state = 'recover'; e.t = 0; e.recT = bossT(e, L.recovery); }
        }
        break;
      }
      case 'spin_w': {   // phase 2+: he turns on his heel at the end of the lunge
        const L = K.lunge;
        brake(e, dt, 12);
        if (e.t >= bossT(e, L.spinWindup)) {
          if (!p.dead && d < L.spinRadius + hr) hurtGround(L.spinDamage, e.x, e.y);   // 0.97.39: the spin is a ring round him
          ringFx(e.x, e.y, e.r, L.spinRadius, 0.25, '#ffd27a', 6); Sfx.play('swing'); shake(0.2);
          e.state = 'recover'; e.t = 0; e.recT = bossT(e, L.recovery);
        }
        break;
      }
      case 'backstep': {   // a hop back out of a hug, then usually the lunge
        const B = K.backstep, sp = B.dist / B.time;
        e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp; e.face = toP;
        if (e.t >= B.time) { e.vx *= 0.1; e.vy *= 0.1; toIdle(0.15); }
        break;
      }
      case 'sunwave_w': {   // phase 2+: the blade drawn back, then waves of light sweep along the floor
        const S = K.sunwave;
        brake(e, dt, 14);
        if (e.t < bossT(e, S.windup) - 0.2) e.dir = turnToward(e.dir, toP, 5 * dt);
        e.face = e.dir;
        if (e.t >= bossT(e, S.windup)) {
          const n = S.count[ph];
          for (let i = 0; i < n; i++) {
            const a = e.dir + (i - (n - 1) / 2) * S.spread, ox = e.x + Math.cos(a) * (e.r + 10), oy = e.y + Math.sin(a) * (e.r + 10);
            G.projectiles.push({ src: 'The Eclipsed King: sunwave', kind: 'sunwave', x: ox, y: oy, px: ox, py: oy, vx: Math.cos(a) * S.speed, vy: Math.sin(a) * S.speed,
              hitR: S.hitR, vr: S.visR, dmg: S.damage, life: S.life, age: 0 });
          }
          Sfx.play('swing'); shake(0.25);
          e.state = 'recover'; e.t = 0; e.recT = bossT(e, S.recovery);
        }
        break;
      }
      case 'pillars_w': {   // phase 2+: sword to the sky; light falls where you stand and around you
        const P = K.pillars;
        brake(e, dt, 14);
        if (e.t >= bossT(e, P.windup)) {
          const n = P.count[ph], waves = P.waves[ph];
          for (let w = 0; w < waves; w++) {
            const rot = w * Math.PI / n;   // the second wave falls between the first
            for (let i = 0; i < n; i++) {
              let x = p.x, y = p.y;
              if (i > 0 || w > 0) { const a = rot + i * TAU / Math.max(1, n - (w ? 0 : 1)), rr = P.spread * (w ? 0.75 : 1); x = p.x + Math.cos(a) * rr; y = p.y + Math.sin(a) * rr; }
              x = clamp(x, FLOOR.x0 + 30, FLOOR.x1 - 30); y = clamp(y, FLOOR.y0 + 30, FLOOR.y1 - 30);
              G.hazards.push({ kind: 'sun', src: 'The Eclipsed King: pillars', x, y, r: P.radius, t: -w * P.waveGap, delay: P.delay, dmg: P.damage });
            }
          }
          Sfx.play('bossRoar'); shake(0.3);
          e.state = 'recover'; e.t = 0; e.recT = bossT(e, P.recovery);
        }
        break;
      }
      case 'crescent_w': {   // phase 3: two moon crescents, out and back to his hand
        const C = K.crescents, A = CONFIG.enemies.adept;
        brake(e, dt, 14);
        if (e.t < bossT(e, C.windup) - 0.25) e.aimDir = turnToward(e.aimDir === undefined ? toP : e.aimDir, toP, 6 * dt); else if (e.aimDir === undefined) e.aimDir = toP;
        e.face = e.aimDir;
        if (e.t >= bossT(e, C.windup)) {
          for (let i = 0; i < C.count; i++) {
            const a = e.aimDir + (i - (C.count - 1) / 2) * C.spread, ox = e.x + Math.cos(a) * (e.r + 6), oy = e.y + Math.sin(a) * (e.r + 6);
            G.projectiles.push({ src: 'The Eclipsed King: crescents', kind: 'crescent', owner: e.id, x: ox, y: oy, px: ox, py: oy, vx: Math.cos(a) * A.outSpeed, vy: Math.sin(a) * A.outSpeed,
              hitR: A.hitRadius, vr: A.visualRadius * 1.2, dmg: C.damage, life: A.maxLife, age: 0, pierce: true, ghost: true, out: true, len: crescentLength(e, A, a), went: 0, spin: 0, move: crescentMove });
          }
          Sfx.play('shoot');
          e.aimDir = undefined; e.state = 'recover'; e.t = 0; e.recT = bossT(e, C.recovery);
        }
        break;
      }
      case 'vanish': {   // phase 3: gone into the dark; reappears at the end of an X that crosses where you stand
        const R = K.rend;
        e.alpha = Math.max(0, 1 - e.t / R.vanish); brake(e, dt, 20);
        if (e.t >= R.vanish) {
          e.rendX = p.x; e.rendY = p.y; e.rendA = G.rng.range(0, Math.PI / 2) + Math.PI / 4 * (G.rng.chance(0.5) ? 1 : 0);
          let best = null;
          for (const s of [1, -1, 1, -1]) for (const b of [0, Math.PI / 2]) {   // an end of one of the lanes, inside the floor
            const a = e.rendA + b, x = e.rendX - Math.cos(a) * R.len / 2 * s, y = e.rendY - Math.sin(a) * R.len / 2 * s;
            if (x > FLOOR.x0 + e.r && x < FLOOR.x1 - e.r && y > FLOOR.y0 + e.r && y < FLOOR.y1 - e.r && !pointInRects(x, y, e.r)) { best = { x, y, a: a + (s < 0 ? Math.PI : 0) }; break; }
          }
          if (!best) best = { x: clamp(p.x - Math.cos(e.rendA) * R.offset, FLOOR.x0 + 40, FLOOR.x1 - 40), y: clamp(p.y - Math.sin(e.rendA) * R.offset, FLOOR.y0 + 40, FLOOR.y1 - 40), a: e.rendA };
          e.x = e.px = best.x; e.y = e.py = best.y; e.dir = best.a; e.face = e.dir; e.vx = e.vy = 0;
          e.state = 'rend_w'; e.t = 0; e.alpha = 1; e.untargetable = false; Sfx.play('windup');
        }
        break;
      }
      case 'rend_w':
        brake(e, dt, 20); e.face = e.dir;
        if (e.t >= bossT(e, K.rend.windup)) {
          const R = K.rend;
          if (!p.dead && !p.dash && inRend(e, p.x, p.y, hr * 0.6)) hurtGround(R.damage, e.rendX, e.rendY);
          for (const a of [e.rendA, e.rendA + Math.PI / 2]) for (let s = -1; s <= 1; s += 0.25) sparks(e.rendX + Math.cos(a) * R.len / 2 * s, e.rendY + Math.sin(a) * R.len / 2 * s, a + Math.PI / 2, 0.6, 2, 260, '#cfd8ff', 0.3, 2);
          depthBurst(e.rendX, e.rendY, 60, '200,215,255', '#e8eeff'); Sfx.play('slam'); shake(0.4);
          e.state = 'rend'; e.t = 0; e.rendLeft--;
        }
        break;
      case 'rend':   // a beat on the cut, then into the dark again or spent
        if (e.t >= 0.22) {
          if (e.rendLeft > 0) { e.state = 'vanish'; e.t = 0; e.untargetable = true; }
          else { e.state = 'recover'; e.t = 0; e.recT = K.rend.recovery; e.vuln = K.rend.vulnAfter; e.spent = true; }
        }
        break;
      case 'recover':
        brake(e, dt, 8);
        if (e.t >= (e.recT || 0.8)) { if (e.spent) { e.vuln = 1; e.spent = false; } if (!tryGuard()) toIdle(); }
        break;
      case 'stagger':   // guard broken: reeling, takes extra damage
        brake(e, dt, 6);
        if (e.t >= K.guard.breakStun) { e.vuln = 1; toIdle(0.3); }
        break;
    }
  },
  onHit(e, o) { if (o.heavy && e.state === 'lunge_w') { e.state = 'stagger'; e.t = K_STAGGER_SHORT(); e.vuln = 1; } },
  blocks(e, o, kind) {
    const G2 = CONFIG.king.guard;
    if (e.state !== 'guard' || e.t < G2.raise) return false;
    if (kind !== 'attack' && kind !== 'special') return false;
    if (o.rune) return false;
    const from = Math.atan2(-(o.ky || 0), -(o.kx || 0));
    if (Math.abs(angDiff(e.face, from)) > G2.deg * Math.PI / 180) return false;
    const breaker = (kind === 'special' && G.weapon === 'blade' && !o.noBreak) || (kind === 'attack' && o.heavy && G.weapon === 'bow');   // 0.97.74: noBreak = Quick Smoke's ambush, Piercing Lunge's path
    if (breaker) {
      e.state = 'stagger'; e.t = 0; e.vx = e.vy = 0; e.vuln = G2.breakVuln; e.guardCd = G2.cooldown * 1.5;
      G.texts.push({ x: e.x, y: (sideArtOn(e) ? profileTopY(e, e.y) : e.y - e.r) - 16, vx: 0, vy: -50, life: 1.0, max: 1.0, text: 'GUARD BROKEN', color: '#ffd08a', size: 17 });
      sparks(e.x + Math.cos(e.face) * e.r, e.y + Math.sin(e.face) * e.r, e.face, 1.3, 22, 480, '#ffd08a', 0.45, 2.5);
      Sfx.play('guardBreak'); shake(0.3); hitstop(0.06);
      return false;
    }
    const sx = e.x + Math.cos(e.face) * e.r * 1.1, sy = e.y + Math.sin(e.face) * e.r * 1.1;
    sparks(sx, sy - (sideArtOn(e) ? e.r * 1.4 : 0), from, 1.0, 16, 440, '#fff0c0', 0.3, 2.2);
    if (!e.parryTextT) { G.texts.push({ x: e.x, y: (sideArtOn(e) ? profileTopY(e, e.y) : e.y - e.r) - 16, vx: 0, vy: -45, life: 0.7, max: 0.7, text: 'PARRIED', color: '#ffe6a0', size: 15 }); e.parryTextT = 0.4; }
    e.parried = (e.parried || 0) + 1;
    Sfx.play('block'); hitstop(0.03);
    const p = G.player;
    if (p && !p.dead && !o.ally && dist(p.x, p.y, e.x, e.y) < G2.riposteRange) { e.state = 'riposte_w'; e.t = 0; e.dir = Math.atan2(p.y - e.y, p.x - e.x); }
    return true;
  },
  drawTelegraphs(e, alpha) { drawKingTelegraphs(e, alpha); },
};
function K_STAGGER_SHORT() { return CONFIG.king.guard.breakStun - 0.7; }   // a heavy hit in the lunge wind-up: a shorter stagger (no bonus damage)

// --- telegraphs (called by drawBossTelegraphs, before the bodies) ---------------------------------
function drawKingTelegraphs(e, alpha) {
  const K = CONFIG.king, x = ix(e, alpha), y = iy(e, alpha), st = e.state, ph = e.phase - 1;
  ctx.save();
  if (e.phase === 3 || (st === 'transition' && e.phase === 3)) {   // the eclipse: the floor goes dark and cold (bodies and telegraphs stay bright)
    const k = st === 'transition' ? clamp(e.t / K.phaseTransition, 0, 1) : 1;
    ctx.fillStyle = `rgba(6,8,24,${0.42 * k})`; ctx.fillRect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y - 40, 260, '120,140,220', 0.12 * k); ctx.restore();
  }
  ctx.beginPath(); ctx.rect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0); ctx.clip();
  if (st === 'guard') {
    const up = clamp(e.t / K.guard.raise, 0, 1), on = e.t >= K.guard.raise, g = K.guard.deg * Math.PI / 180;
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, e.r + 18, e.face - g * up, e.face + g * up);
    ctx.strokeStyle = on ? `rgba(255,226,150,${0.6 + 0.25 * Math.sin(AT * 10)})` : `rgba(255,226,150,${0.3 * up})`; ctx.lineWidth = on ? 5 : 3; ctx.stroke();
    ctx.restore();
    if (on) depthRim(x, y, e.r + 18, e.face - g, e.face + g, '255,226,150', 0.6, false);
  }
  if (st === 'combo_w') {
    const C = K.combo, W = bossT(e, C.windups[e.cut % C.windups.length]), k = clamp(e.t / W, 0, 1), last = e.cut === e.cuts - 1;
    if (last && e.phase >= C.finisher.fromPhase) {
      const O = C.finisher, fx = x + Math.cos(e.dir) * (e.r + O.radius * 0.6), fy = y + Math.sin(e.dir) * (e.r + O.radius * 0.6);
      laneTele(x, y, e.dir, e.r + O.waveLen, O.waveWidth / 2 + 4, k, 1, false);
      circlePath(ctx, fx, fy, O.radius); ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.14 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.4; ctx.stroke();
      circlePath(ctx, fx, fy, O.radius * k); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
      depthCircle(fx, fy, O.radius, '255,60,95', k);
    } else arcTele(x, y, e.dir, e.r + C.reach, C.arcDeg * Math.PI / 360, k);
    // the count of cuts left: small pips over the arc, so the rhythm can be read
    for (let i = 0; i < e.cuts; i++) { const a = e.dir + (i - (e.cuts - 1) / 2) * 0.16; circlePath(ctx, x + Math.cos(a) * (e.r + C.reach + 14), y + Math.sin(a) * (e.r + C.reach + 14), 3); ctx.fillStyle = i < e.cut ? 'rgba(255,90,120,0.25)' : i === e.cut ? 'rgba(255,220,225,0.95)' : 'rgba(255,90,120,0.7)'; ctx.fill(); }
  }
  if (st === 'riposte_w' || st === 'riposte') {
    const G2 = K.guard, W = bossT(e, G2.riposteWindup), k = st === 'riposte_w' ? clamp(e.t / W, 0, 1) : 1, fade = st === 'riposte_w' ? 1 : Math.max(0, 1 - e.t / G2.riposteTime);
    laneTele(e.zx, e.zy, e.dir, G2.riposteDist + e.r, e.r + 10, k, fade, st === 'riposte_w' && e.t > W - 0.1);
  }
  if (st === 'lunge_w' || st === 'lunge') {
    const L = K.lunge, W = bossT(e, L.windup), k = st === 'lunge_w' ? clamp(e.t / W, 0, 1) : 1, fade = st === 'lunge_w' ? 1 : Math.max(0, 1 - e.t / L.time);
    laneTele(e.zx, e.zy, e.dir, (e.lungeMax || L.dist) + e.r, e.r + L.width / 2, k, fade, st === 'lunge_w' && e.t >= W - L.lockTime);
    if (L.spin[ph]) {   // the spin at the end of the lane
      const ex = e.zx + Math.cos(e.dir) * (e.lungeMax || L.dist), ey = e.zy + Math.sin(e.dir) * (e.lungeMax || L.dist);
      ctx.save(); ctx.setLineDash([8, 8]); circlePath(ctx, ex, ey, L.spinRadius); ctx.strokeStyle = `rgba(255,60,95,${0.35 * fade})`; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
  }
  if (st === 'spin_w') {
    const L = K.lunge, k = clamp(e.t / bossT(e, L.spinWindup), 0, 1);
    circlePath(ctx, x, y, L.spinRadius); ctx.fillStyle = `rgba(255,45,85,${0.1 + 0.14 * k})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,60,95,${0.55 + 0.4 * k})`; ctx.lineWidth = 2.4; ctx.stroke();
    circlePath(ctx, x, y, L.spinRadius * k); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
    depthCircle(x, y, L.spinRadius, '255,60,95', k);
  }
  if (st === 'sunwave_w') {   // the lanes the waves will run along
    const S = K.sunwave, W = bossT(e, S.windup), k = clamp(e.t / W, 0, 1), n = S.count[ph], locked = e.t >= W - 0.2;
    for (let i = 0; i < n; i++) {
      const a = e.dir + (i - (n - 1) / 2) * S.spread, len = 700 * raycastT(x, y, x + Math.cos(a) * 700, y + Math.sin(a) * 700);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      roundRectPath(ctx, e.r, -S.hitR - 4, len - e.r, (S.hitR + 4) * 2, S.hitR + 4); ctx.fillStyle = `rgba(255,45,85,${0.05 + 0.09 * k})`; ctx.fill();
      if (!locked) { ctx.setLineDash([12, 9]); ctx.lineDashOffset = -AT * 80; }
      ctx.strokeStyle = locked ? 'rgba(255,200,215,0.85)' : `rgba(255,61,110,${0.3 + 0.5 * k})`; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
  }
  if (st === 'crescent_w') {
    const C = K.crescents, A = CONFIG.enemies.adept, k = clamp(e.t / bossT(e, C.windup), 0, 1), a0 = e.aimDir === undefined ? e.dir : e.aimDir;
    for (let i = 0; i < C.count; i++) {
      const a = a0 + (i - (C.count - 1) / 2) * C.spread, len = crescentLength(e, A, a), ox = x + Math.cos(a) * (e.r + 6), oy = y + Math.sin(a) * (e.r + 6);
      ctx.save(); ctx.translate(ox, oy); ctx.rotate(a);
      roundRectPath(ctx, 0, -A.hitRadius - 4, len, (A.hitRadius + 4) * 2, A.hitRadius + 4); ctx.fillStyle = `rgba(255,45,85,${0.05 + 0.1 * k})`; ctx.fill();
      ctx.setLineDash([12, 9]); ctx.lineDashOffset = -AT * 80; ctx.strokeStyle = `rgba(255,61,110,${0.3 + 0.5 * k})`; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(200,215,255,${0.35 + 0.45 * k})`; ctx.lineWidth = 2;
      for (let j = 1; j <= 3; j++) { const cx = len * j / 4; ctx.beginPath(); ctx.moveTo(cx + 6, -6); ctx.lineTo(cx, 0); ctx.lineTo(cx + 6, 6); ctx.stroke(); }
      ctx.restore();
    }
  }
  if (st === 'rend_w' || st === 'rend') {   // the X through where you stood
    const R = K.rend, k = st === 'rend_w' ? clamp(e.t / bossT(e, R.windup), 0, 1) : 1, fade = st === 'rend' ? Math.max(0, 1 - e.t / 0.22) : 1;
    for (const a of [e.rendA, e.rendA + Math.PI / 2]) {
      ctx.save(); ctx.translate(e.rendX, e.rendY); ctx.rotate(a);
      roundRectPath(ctx, -R.len / 2, -R.width / 2, R.len, R.width, R.width / 2);
      ctx.fillStyle = st === 'rend' ? `rgba(220,230,255,${0.55 * fade})` : `rgba(255,45,85,${0.08 + 0.16 * k})`; ctx.fill();
      ctx.strokeStyle = st === 'rend' ? `rgba(255,255,255,${0.8 * fade})` : `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.4; ctx.stroke();
      if (st === 'rend_w') { roundRectPath(ctx, -R.len / 2 * k, -R.width * 0.3, R.len * k, R.width * 0.6, R.width * 0.3); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill(); }
      ctx.restore();
    }
  }
  if (st === 'vanish') {   // where he will not be: a cold shimmer leaving the floor
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, 80, '150,170,255', 0.35 * (1 - clamp(e.t / K.rend.vanish, 0, 1))); ctx.restore();
  }
  ctx.restore();
}

// --- side-view pose (feeds the knight drawer in 16q) ---------------------------------------------
function kingSidePose(e) {
  const K = CONFIG.king, st = e.state, t = e.t, ph = e.phase - 1, P = o => Object.assign({}, KN_N, o);
  if (st === 'intro') {   // rising from one knee, the sword planted
    const u = clamp(t / K.introTime, 0, 1), k = easeInOut(seg(u, 0.25, 0.85));
    return P({ lean: lerp(0.35, 0.04, k), crouch: lerp(1.0, 0.15, k), sa: lerp(1.1, 0.55, k), reach: 0.8, th: lerp(1.55, -0.55, easeInOut(seg(u, 0.6, 1))), glow: 0.5 * (1 - u) });
  }
  if (st === 'transition') {   // the sword raised to the sky
    const u = clamp(t / K.phaseTransition, 0, 1), k = easeOut2(seg(u, 0, 0.4));
    const p = P(lerpPose(KN_N, { ...KN_N, lean: -0.05, crouch: 0.4, sa: -1.57, reach: 1.1, th: -1.57 }, k)); p.glow = Math.sin(Math.PI * u); p.glint = p.glow; p.shake = 1.0 * seg(u, 0.3, 0.7); return p;
  }
  if (st === 'combo_w' || st === 'combo') {   // the Champion's cut poses, with this rhythm and the overhead at the end
    const C = K.combo, last = e.cut === e.cuts - 1, over = last && e.phase >= C.finisher.fromPhase;
    const fake = { state: st === 'combo_w' ? 'cut_w' : 'cut', t, type: 'champion', cut: over ? 2 : e.cut % 2, def: { cfg: Object.assign({}, CONFIG.enemies.champion, {
      cuts: [{ windup: bossT(e, C.windups[e.cut % C.windups.length]), active: C.active }, { windup: bossT(e, C.windups[e.cut % C.windups.length]), active: C.active }, { windup: bossT(e, C.windups[e.cut % C.windups.length]), active: C.active }] }) } };
    if (over && st === 'combo_w') fake.cut = 2;
    return knightSidePose(fake);
  }
  if (st === 'guard' || st === 'riposte_w' || st === 'riposte' || st === 'lunge_w' || st === 'lunge' || st === 'stagger' || st === 'recover') {
    const G2 = K.guard, cfg = Object.assign({}, CONFIG.enemies.champion, { guardRaise: G2.raise, guardTime: G2.time[ph], riposteWindup: bossT(e, G2.riposteWindup), riposteTime: G2.riposteTime,
      lunge: { ...CONFIG.enemies.champion.lunge, windup: bossT(e, K.lunge.windup), time: K.lunge.time }, recovery: e.recT || 0.8, breakStun: G2.breakStun });
    const p = knightSidePose({ state: st, t, type: 'champion', recT: e.recT, stunT: G2.breakStun, def: { cfg } });
    if (st === 'recover' && e.spent) { p.lean += 0.15; p.crouch += 0.3; p.sa = 1.3; p.th = 1.5; }   // spent after the Rend: sword point on the floor
    return p;
  }
  if (st === 'spin_w') { const u = clamp(t / bossT(e, K.lunge.spinWindup), 0, 1); return P({ lean: -0.1, crouch: 0.5, sa: lerp(0.0, 2.6, easeOut2(u)), reach: 0.9, th: lerp(0.0, 2.9, easeOut2(u)), shake: 0.8 * seg(u, 0.6, 1) }); }
  if (st === 'backstep') return P({ lean: -0.25, crouch: 0.35, sa: 0.3, reach: 0.8, th: -0.4 });
  if (st === 'sunwave_w') {   // drawn far back low, light gathering on the blade
    const u = clamp(t / bossT(e, K.sunwave.windup), 0, 1), k = easeOut2(seg(u, 0, 0.6));
    const p = P(lerpPose(KN_N, { ...KN_N, lean: -0.15, crouch: 0.55, sa: 2.5, reach: 0.95, th: 2.75 }, k)); p.glint = u; p.glow = 0.7 * u; p.shake = 0.8 * seg(u, 0.7, 1); return p;
  }
  if (st === 'pillars_w') {   // sword raised to the sky
    const u = clamp(t / bossT(e, K.pillars.windup), 0, 1), k = easeOut2(seg(u, 0, 0.5));
    const p = P(lerpPose(KN_N, { ...KN_N, lean: -0.05, crouch: 0.35, sa: -1.57, reach: 1.15, th: -1.57 }, k)); p.glint = u; p.glow = u; p.shake = 1.0 * seg(u, 0.7, 1); return p;
  }
  if (st === 'crescent_w') { const u = clamp(t / bossT(e, K.crescents.windup), 0, 1), k = easeOut2(seg(u, 0, 0.6)); return P(lerpPose(KN_N, { ...KN_N, lean: -0.2, crouch: 0.3, sa: -2.2, reach: 0.9, th: -2.6 }, k)); }
  if (st === 'vanish' || st === 'rend') return P({ lean: 0.4, crouch: 0.6, sa: 0.9, reach: 1.1, th: 0.9, streak: st === 'rend' ? 1 - t / 0.22 : 0 });
  if (st === 'rend_w') { const u = clamp(t / bossT(e, K.rend.windup), 0, 1); const p = P(lerpPose(KN_N, { ...KN_N, ...KN_RW, lean: -0.25, crouch: 0.6 }, easeOut2(seg(u, 0, 0.5)))); p.shake = 1.1 * seg(u, 0.7, 1); p.th = -p.lean; return p; }
  return P({});
}
function drawKingProfile(e) {
  const a = e.alpha === undefined ? 1 : e.alpha;
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a;
  drawKnightProfile(e, kingSidePose(e));
  ctx.restore();
}
// The sun behind his head (a crown of rays); from phase 3 the moon covers it and its rim burns cold.
function drawKingSun(e, r, P) {
  const ecl = e.phase === 3 ? 1 : e.state === 'transition' && e.phase === 3 ? clamp(e.t / CONFIG.king.phaseTransition, 0, 1) : 0, cx = -r * 0.14, cy = -r * 0.08, R = r * 0.78;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(cx, cy, R * 2, ecl > 0.5 ? '150,170,255' : '255,214,140', 0.25 + 0.2 * (P.glow || 0));
  ctx.strokeStyle = `rgba(255,220,150,${0.45 * (1 - ecl) + 0.1})`; ctx.lineWidth = 2;
  for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + AT * 0.2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 1.05); ctx.lineTo(cx + Math.cos(a) * R * (k % 2 ? 1.3 : 1.5), cy + Math.sin(a) * R * (k % 2 ? 1.3 : 1.5)); ctx.stroke(); }
  ctx.restore();
  circlePath(ctx, cx, cy, R); ctx.fillStyle = `rgba(255,214,140,${0.35 * (1 - ecl) + 0.1})`; ctx.fill();
  if (ecl > 0) {   // the moon slides across
    circlePath(ctx, cx + R * 0.9 * (1 - ecl), cy - R * 0.2 * (1 - ecl), R * 0.98); ctx.fillStyle = `rgba(14,12,28,${0.92 * ecl})`; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(190,205,255,${0.75 * ecl})`; ctx.lineWidth = 2; circlePath(ctx, cx, cy, R * 1.02); ctx.stroke(); ctx.restore();
  }
}
// Waves of light (phase 2+): a golden crescent of light sliding along the floor, perpendicular to its path.
function drawSunwaveShot(pr, alpha) {
  const x = ix(pr, alpha), y = iy(pr, alpha), a = Math.atan2(pr.vy, pr.vx);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.globalCompositeOperation = 'lighter';
  glow(0, 0, pr.vr * 1.6, '255,214,140', 0.4);
  ctx.beginPath(); ctx.arc(-pr.vr * 0.6, 0, pr.vr, -1.1, 1.1); ctx.arc(-pr.vr * 0.95, 0, pr.vr * 0.85, 0.95, -0.95, true); ctx.closePath();
  ctx.fillStyle = 'rgba(255,236,180,0.95)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,90,120,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();   // a red edge: it hurts
  ctx.restore();
  { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let j = 1; j <= 3; j++) { ctx.strokeStyle = `rgba(255,214,140,${0.35 * (1 - j / 4)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x - Math.cos(a) * pr.vr * 0.6, y - j * 7 - Math.sin(a) * pr.vr * 0.6, pr.vr, a - 1.1, a + 1.1); ctx.stroke(); } ctx.restore(); }
}
PROFILE_ART.king = drawKingProfile;
