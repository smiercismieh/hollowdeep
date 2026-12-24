// =====================================================================================
// §12 PROJECTILES — enemy shots, global cap, staggered fire slots
// =====================================================================================
function aliveEnemyProjectiles() { return G.projectiles.length; }
// Reserve a firing moment at least minShotGap after the previously reserved one,
// so several archers never release on the same frame.
function reserveShotSlot(aimTime) {
  const R = CONFIG.ranged;
  const fireAt = G.time + aimTime;
  if (fireAt - G.lastShotSlot < R.minShotGap) return false;
  let aiming = 0; for (const e of G.enemies) if (e.state === 'aim') aiming++;
  if (aliveEnemyProjectiles() + aiming >= R.maxEnemyProjectiles) return false;
  G.lastShotSlot = fireAt;
  return true;
}
// Lob start: on the ground in front of the thrower; in side view under the pot on the ladle,
// with the pot's height (h0) so the arc starts in the hand.
function lobStart(e) {
  const m = freshMuzzle(e);
  if (m) return { sx: e.x + m.x, sy: e.y, h0: Math.max(0, -m.y) };
  return { sx: e.x + Math.cos(e.face) * e.r, sy: e.y + Math.sin(e.face) * e.r };
}
function fireEnemyProjectile(e, ang, c) {
  if (aliveEnemyProjectiles() >= CONFIG.ranged.maxEnemyProjectiles) return;
  const ox = e.x + Math.cos(ang) * (e.r + 6), oy = e.y + Math.sin(ang) * (e.r + 6);
  if (pointInRects(ox, oy)) { smoke(ox, oy, 3, 'rgba(255,80,120,0.4)', 6); return; }
  const m = freshMuzzle(e), vo = m ? { x: e.x + m.x - ox, y: e.y + m.y - oy } : null;   // side view: drawn from the bow tip
  G.projectiles.push({
    src: G.hurtSrc, kind: 'bolt',
    x: ox, y: oy, px: ox, py: oy, vx: Math.cos(ang) * c.projSpeed, vy: Math.sin(ang) * c.projSpeed,
    hitR: c.projHitRadius, vr: c.projVisualRadius, dmg: c.projDamage, life: c.projLife, age: 0, vo, vm: aimMergeDist(e, ang),
  });
  sparks(ox + (vo ? vo.x : 0), oy + (vo ? vo.y : 0), ang, 0.5, 6, 260, '#ff7a9c', 0.2, 2);
  Sfx.play('shoot');
}
function updateProjectiles(dt) {
  const p = G.player, hr = CONFIG.player.hurtRadius;
  let w = 0;
  for (const pr of G.projectiles) {
    pr.px = pr.x; pr.py = pr.y;
    if (pr.move) pr.move(pr, dt);   // 0.97: shots with their own flight (the Crescent Adept's returning crescent)
    else { pr.x += pr.vx * dt; pr.y += pr.vy * dt; }
    pr.life -= dt; pr.age += dt;
    if (G.tal && !pr.caught) talShotBlock(pr);   // 0.97.74: Warding Glyphs (10c)
    let dead = pr.life <= 0 || pr.caught;
    if (!dead && !pr.ghost && pointInRects(pr.x, pr.y)) {
      dead = true;
      sparks(pr.x, pr.y, Math.atan2(-pr.vy, -pr.vx), 0.9, 6, 200, '#ff7a9c', 0.22, 2);
      Sfx.play('block');
    }
    if (!dead) { if (G.coop) eachHero(q => { if (!dead) dead = shotMeets(pr, q, hr); }); else dead = shotMeets(pr, p, hr); }
    if (!dead) G.projectiles[w++] = pr;
  }
  G.projectiles.length = w;
}
// does this shot end on the hero (Phase Step, a hit, a parry)?
function shotMeets(pr, p, hr) {
    let dead = false;
    if (!dead && p.dash && G.stats.phaseStep && !p.dead && dist2(pr.x, pr.y, p.x, p.y) < (pr.hitR + hr + AG().phaseStep.pad) ** 2) {   // Phase Step
      dead = true; sparks(pr.x, pr.y, Math.atan2(pr.vy, pr.vx), 1.2, 8, 260, '#7dffb0', 0.25, 2);
    }
    // passes through the player while invulnerable (dash / post-hit i-frames)
    if (!dead && !p.dead && dist2(pr.x, pr.y, p.x, p.y) < (pr.hitR + hr) * (pr.hitR + hr)) {
      G.hurtSrc = pr.src || '?';
      hurtByShot = true; const hitP = hurtPlayer(pr.dmg, pr.x - pr.vx * 0.05, pr.y - pr.vy * 0.05); hurtByShot = false;
      if (hitP) { if (G.variant) reflectParried(pr); if (!pr.pierce) dead = true; }   // a crescent flies on through you; 0.97.49: a parried shot flies back
    }
    return dead;
}

// Hexer ground hazards: telegraphed circle, detonates after a delay.
function updateHazards(dt) {
  const hr = CONFIG.player.hurtRadius;
  let w = 0;
  for (const h of G.hazards) {
    h.t += dt;
    if (!h.done && h.t >= h.delay) {
      h.done = true;
      eachHero(p => { if (!p.dead && dist(h.x, h.y, p.x, p.y) < h.r + hr) { G.hurtSrc = h.src || '?'; hurtGround(h.dmg, h.x, h.y); } });
      if (h.kind === 'sun') sunFlare(h);   // the court's sunshafts (16p): foes in the light burn too
      else if (h.look === 'seed') {   // 0.97.04: the Thornmother's seeds and brood pods burst green
        ringFx(h.x, h.y, h.r * 0.25, h.r * 1.15, 0.34, '#b8e07a', 9);
        sparks(h.x, h.y, -Math.PI / 2, Math.PI, 14, 360, '#d8f27a', 0.4, 2.5);
        smoke(h.x, h.y, 6, 'rgba(40,70,30,0.55)', 14, 70);
        Sfx.play('hazard'); shake(0.14);
        if (h.pool) G.firePools.push({ kind: h.pool.kind, src: (h.src || '?').split(':')[0] + ': spore cloud', x: h.x, y: h.y, r: h.pool.r, t: 0, life: h.pool.life, dmg: h.pool.dmg, seed: fxRand(0, 1000) });
      } else if (h.kind === 'blast' || h.kind === 'lob') {
        ringFx(h.x, h.y, h.r * 0.25, h.r * 1.15, 0.34, '#ffae5a', 9);
        sparks(h.x, h.y, -Math.PI / 2, Math.PI, 18, 420, '#ffd08a', 0.4, 2.5);
        for (let i = 0; i < 14; i++) addP({ type: 'cinder', x: h.x + fxRand(-h.r, h.r) * 0.5, y: h.y + fxRand(-h.r, h.r) * 0.3, vx: fxRand(-120, 120), vy: fxRand(-220, -60), life: fxRand(0.4, 0.8), size: fxRand(1.6, 3), drag: 2, grav: 120 });
        smoke(h.x, h.y, 8, 'rgba(50,25,18,0.6)', 16, 90);
        Sfx.play('boom'); shake(h.kind === 'blast' ? 0.22 : 0.16);
        if (h.pool) G.firePools.push({ kind: h.pool.kind, src: (h.src || '?').split(':')[0] + (h.pool.kind === 'spore' ? ': spore cloud' : ': burning ground'), x: h.x, y: h.y, r: h.pool.r, t: 0, life: h.pool.life, dmg: h.pool.dmg, seed: fxRand(0, 1000) });
      } else if (h.kind === 'slam') {
        ringFx(h.x, h.y, h.r * 0.3, h.r * 1.15, 0.32, '#ffb070', 8);
        sparks(h.x, h.y, -Math.PI / 2, Math.PI, 16, 380, '#ffd2a0', 0.35, 2.5);
        smoke(h.x, h.y, 10, 'rgba(70,50,80,0.6)', 16, 120);
        Sfx.play('slam'); shake(0.32);
      } else {
        ringFx(h.x, h.y, h.r * 0.3, h.r * 1.1, 0.3, COLORS.hexer, 6);
        sparks(h.x, h.y, -Math.PI / 2, Math.PI, 14, 320, '#b6ffcf', 0.35, 2);
        smoke(h.x, h.y, 6, 'rgba(40,90,60,0.5)', 14, 50);
        Sfx.play('hazard'); shake(0.12);
      }
      if (h.onLand) h.onLand(h);   // 0.97.04: a brood pod takes root where it lands
    }
    if (h.t < h.delay + 0.25) G.hazards[w++] = h;
  }
  G.hazards.length = w;
}
// Elite Brute shockwave: an expanding ring you dash through or outrun.
function updateRings(dt) {
  const hr = CONFIG.player.hurtRadius;
  let w = 0;
  for (const r of G.rings) {
    r.r += r.speed * dt;
    eachHero((p, i) => {
      const k = i ? 'hitB' : 'hit';   // each hero once
      if (!r[k] && !p.dead && Math.abs(dist(r.x, r.y, p.x, p.y) - r.r) < r.thick / 2 + hr) {
        G.hurtSrc = r.src || '?';
        if (hurtGround(r.dmg, r.x, r.y)) r[k] = true;
      }
    });
    if (r.r < r.maxR) G.rings[w++] = r;
    else if (!r.hit) RunLog.ev((r.kind || 'ring') + ':missed');   // 0.97.06: e.g. a pollen wave dashed through
  }
  G.rings.length = w;
}

// --- ground hazards from the Cinderworks: Thrall fire pools, Kiln molten floods --------
// Burning ground left by Cinder Thralls. Hurts the player on contact (normal hurt i-frames
// apply, so standing in it hurts every ~0.6 s); a dash passes through unharmed.
function updateFirePools(dt) {
  const hr = CONFIG.player.hurtRadius;
  let w = 0;
  for (const f of G.firePools) {
    f.t += dt;
    if (f.t >= f.life) continue;
    eachHero(p => { if (p && !p.dead && !p.dash && f.t > 0.15 && dist(p.x, p.y, f.x, f.y) < f.r + hr * 0.4) { G.hurtSrc = f.src || 'burning ground'; hurtGround(f.dmg, f.x, f.y); } });
    if (f.kind === 'spore') { if (f.t > 0 && Math.random() < dt * 5) addP({ type: 'dot', x: f.x + fxRand(-f.r, f.r) * 0.7, y: f.y + fxRand(-f.r, f.r) * 0.5, vx: fxRand(-10, 10), vy: fxRand(-25, -8), life: fxRand(0.6, 1.1), size: fxRand(2, 3.5), color: '#c8f08a', drag: 0.8 }); }
    else if (Math.random() < dt * 4) addP({ type: 'cinder', x: f.x + fxRand(-f.r, f.r) * 0.6, y: f.y - 4, vx: fxRand(-12, 12), vy: fxRand(-80, -45), life: fxRand(0.4, 0.7), size: fxRand(1.2, 2), drag: 0.6, grav: -15, wob: fxRand(0, TAU) });
    G.firePools[w++] = f;
  }
  G.firePools.length = w;
}

// Molten floods: a wedge of floor from the boss outwards. Telegraphed, then lava for a while.
function inZone(z, x, y, pad = 0) {
  const d = dist(x, y, z.x, z.y);
  return d > z.r0 - pad && Math.abs(angDiff(z.a, Math.atan2(y - z.y, x - z.x))) < z.half + Math.atan2(pad, Math.max(d, 1));
}
function updateZones(dt) {
  const hr = CONFIG.player.hurtRadius;
  let w = 0;
  for (const z of G.zones) {
    z.t += dt;
    if (z.t >= z.delay + z.life) continue;
    eachHero(p => { if (z.t >= z.delay && p && !p.dead && !p.dash && inZone(z, p.x, p.y, hr * 0.5)) { G.hurtSrc = z.src || '?'; hurtGround(z.dmg, z.x, z.y); } });
    if (z.t >= z.delay && Math.random() < dt * 10) {
      const a = z.a + fxRand(-z.half, z.half), d = fxRand(z.r0 + 10, 600), x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d;
      if (x > FLOOR.x0 && x < FLOOR.x1 && y > FLOOR.y0 && y < FLOOR.y1) addP({ type: 'cinder', x, y, vx: fxRand(-15, 15), vy: fxRand(-90, -40), life: fxRand(0.4, 0.8), size: fxRand(1.4, 2.4), drag: 0.6, grav: -15, wob: fxRand(0, TAU) });
    }
    G.zones[w++] = z;
  }
  G.zones.length = w;
}

