// =====================================================================================
// §10 PLAYER — movement, dash, Blade combo, Blade special
// =====================================================================================
// Attack timings shrink with attack speed (Gale Force).
function hitTiming(h) {
  const k = 1 / atkSpeedNow();
  return { windup: h.windup * k, active: h.active * k, recovery: h.recovery * k };
}
function dashDistance() { return CONFIG.dash.distance * G.stats.dashDistMult; }
// 0.97.65 (decision 014): the melee variants bring their own combo table (the rogue's daggers); null variant = CONFIG.blade, so the plain game is untouched
const bladeCombo = () => G.variant === 'rogue' ? CONFIG.variants.rogue.combo : G.variant === 'maul' ? CONFIG.variants.maul.jab : talCfg('blade').combo;   // 0.97.74: Long Edge / Quick Hands (10c)
const bladeComboWindow = () => G.variant === 'rogue' ? CONFIG.variants.rogue.comboWindow : G.variant === 'maul' ? 0.01 : CONFIG.blade.comboWindow;

function updatePlayer(dt, inp) {
  const p = G.player, P = CONFIG.player, D = CONFIG.dash, B = talCfg('blade'), S = B.special, st = G.stats;   // 0.97.74: talent copy (10c)
  p.aim = Math.atan2(inp.aimY - p.y, inp.aimX - p.x);
  p.invulnT = Math.max(0, p.invulnT - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.specialCd = Math.max(0, p.specialCd - dt);
  p.comboT = Math.max(0, p.comboT - dt);
  if (p.rushT > 0) { p.rushT -= dt; if (p.rushT <= 0) p.rush = 0; }   // Bloodrush stacks
  augUpdate(p, dt, inp);
  if (G.variant) updateVariantPlayer(p, dt, inp);   // 0.97.31 (10b); 0.97.53: inp for the held shield

  // dash recharge (one charge at a time)
  if (p.dashCharges < p.maxDashCharges) {
    p.dashRechargeT += dt;
    if (p.dashRechargeT >= D.recharge * st.dashRechargeMult) { p.dashCharges++; p.dashRechargeT = 0; Sfx.play('recharge'); }
  } else p.dashRechargeT = 0;

  // --- action starts. Dash has top priority and cancels anything. ---
  if (!p.dash && p.dashCharges > 0 && G.clock - inp.dashAt <= D.buffer) { startDash(p, inp); inp.dashAt = -1e9; RunLog.ev('dash'); }
  if (!p.dash && !p.spec && p.specialCd <= 0 && !(G.variant && parryBusy(p)) && G.clock - inp.specialAt <= B.inputBuffer) { startSpecial(p, inp); inp.specialAt = -1e9; RunLog.ev('special'); }
  if (G.weapon === 'bow') { if (G.variant === 'volley') updateVolleyInput(p, inp, dt); else updateBowInput(p, inp, dt); }   // 0.97.31: Volley (10b)
  else if (G.weapon === 'staff') updateStaffInput(p, inp, dt);
  else if (G.variant === 'maul') updateMaulInput(p, inp, dt);   // 0.97.66: tap = jab, hold = slam (10b)
  else if (!p.dash && !p.spec && !p.atk && !(G.variant && parryBusy(p))) {
    const want = inp.lmb || (G.clock - inp.attackAt <= B.inputBuffer);
    if (want) { startAttack(p, p.comboT > 0 ? (p.lastHit + 1) % bladeCombo().length : 0); inp.attackAt = -1e9; }
  }

  // --- velocity ---
  let vx, vy;
  const speed = P.speed * moveMultNow();
  if (p.dash) {
    // last step is shortened so the dash covers exactly its distance despite 60 Hz quantisation
    const sp = (p.dash.dist !== undefined ? p.dash.dist : dashDistance()) / D.duration * clamp((D.duration - p.dash.t) / dt, 0, 1);   // 0.97.74: a talent carry sets its own distance
    vx = p.dash.dx * sp; vy = p.dash.dy * sp;
    p.dash.t += dt;
    p.ghostT -= dt;
    if (p.ghostT <= 0) { G.ghosts.push({ x: p.x, y: p.y, aim: p.aim, life: 0.2, max: 0.2 }); p.ghostT = 0.018; }
    dashEffects(p);
    if (p.dash.t >= D.duration) {
      p.vx = p.dash.dx * speed * D.exitSpeedMult; p.vy = p.dash.dy * speed * D.exitSpeedMult;
      if (st.novaSlowDur > 0) frostNova(p);
      augDashEnd(p);
      if (G.tal) talDashEnd(p);   // 0.97.74: Footwork Guard, Soul Swap (10c)
      p.dash = null;
    }
  } else if (p.spec) {
    const sp = p.spec;
    sp.t += dt;
    if (sp.t <= S.lungeTime) { vx = Math.cos(sp.dir) * sp.speed; vy = Math.sin(sp.dir) * sp.speed; if (sp.path) talLungePath(p, sp); }   // 0.97.74: Piercing Lunge
    else {
      if (!sp.done) { sp.done = true; spinBurst(p); p.vx = 0; p.vy = 0; }
      vx = 0; vy = 0;
      if (sp.t >= S.lungeTime + S.recovery) p.spec = null;
    }
  } else if (p.pull && p.pull.t > 0) {   // caught by a Vinelasher: dragged in (a dash breaks free)
    const pl = p.pull, dx = pl.x - p.x, dy = pl.y - p.y, d = Math.hypot(dx, dy) || 1;
    pl.t -= dt;
    if (d <= pl.stop) pl.t = 0;
    vx = dx / d * pl.speed; vy = dy / d * pl.speed; p.vx = vx * 0.3; p.vy = vy * 0.3;
    if (pl.t <= 0) p.pull = null;
  } else {
    let tvx = inp.mx * speed, tvy = inp.my * speed;
    if (p.atk) { const mm = G.variant === 'rogue' ? CONFIG.variants.rogue.moveMult : B.moveMultWhileAttacking; tvx *= mm; tvy *= mm; }
    else if (p.maul) { tvx *= MC().windMove; tvy *= MC().windMove; } else if (p.maulRec > 0) { tvx *= CONFIG.variants.maul.slam.recoveryMove; tvy *= CONFIG.variants.maul.slam.recoveryMove; }   // 0.97.66 else if (p.parry) { tvx *= CONFIG.variants.bastion.moveMult; tvy *= CONFIG.variants.bastion.moveMult; }   // 0.97.53: the raised shield
    if (p.bow && p.bow.charging) { tvx *= bowCfg().moveMultCharging; tvy *= bowCfg().moveMultCharging; }
    if (p.staff && p.staff.n > 0) { tvx *= staffCfg().moveMultFiring; tvy *= staffCfg().moveMultFiring; }
    const k = 1 - Math.exp(-P.accel * dt);
    p.vx += (tvx - p.vx) * k; p.vy += (tvy - p.vy) * k;
    vx = p.vx; vy = p.vy;
  }

  // --- attack progression ---
  if (p.atk) {
    const h = bladeCombo()[p.atk.i], tm = hitTiming(h);
    p.atk.t += dt;
    if (h.lunge > 0 && !p.atk.blocked && p.atk.t <= tm.windup + tm.active) {
      if (B.lungeToReach && bladeInReach(p, h)) p.atk.blocked = true;   // 0.97.54 (decision 011): the lunge stops once a foe is within the swing's reach, not at body contact
      else { const sp = h.lunge / (tm.windup + tm.active); vx += Math.cos(p.atk.dir) * sp; vy += Math.sin(p.atk.dir) * sp; }
    }
    if (!p.atk.hit && p.atk.t >= tm.windup) { p.atk.hit = true; bladeHit(p, h); }
    if (p.atk.t >= tm.windup + tm.active + tm.recovery) {
      p.lastHit = p.atk.i;
      p.comboT = G.variant === 'rogue' ? bladeComboWindow() : p.atk.i < B.combo.length - 1 ? B.comboWindow : 0;   // 0.97.65: the daggers alternate without end
      p.atk = null;
    }
  }

  // --- integrate ---
  if (G.tal) talPlayerTick(p, dt);   // 0.97.74: Anchored Wind, timed boosts, guard windows (10c)
  const kk = Math.exp(-10 * dt);
  p.kvx *= kk; p.kvy *= kk;
  p.x += (vx + p.kvx) * dt; p.y += (vy + p.kvy) * dt;
  collideWorld(p, p.r);
}

function startDash(p, inp) {
  let dx = inp.mx, dy = inp.my;
  if (dx === 0 && dy === 0) { dx = Math.cos(p.aim); dy = Math.sin(p.aim); }
  const l = Math.hypot(dx, dy) || 1;
  p.dash = { t: 0, dx: dx / l, dy: dy / l, hit: new Set(), lastWakeX: p.x, lastWakeY: p.y };
  if (G.tal) talDashStart(p);   // 0.97.74: Arrow Step, Soul Swap (10c)
  p.pull = null;
  p.atk = null; p.spec = null; p.comboT = 0; // special cancelled before its spin keeps its cooldown
  if (p.bow) p.bow.charging = false;
  p.dashCharges--;
  augDashStart(p);
  p.invulnT = Math.max(p.invulnT, CONFIG.dash.invuln + G.stats.dashInvulnBonus);
  p.ghostT = 0;
  smoke(p.x, p.y + 6, 5, 'rgba(120,220,255,0.35)', 9, 70);
  ringFx(p.x, p.y, 6, 30, 0.2, '#7ff0ff', 3);
  Sfx.play('dash');
  if (G.stats.flareStep && G.stats.wakeDps > 0) augFlareStep(p);
}

// Dash Strike (damage foes dashed through) and Blazing Wake (fire trail).
function dashEffects(p) {
  const st = G.stats, d = p.dash;
  if (st.dashStrike > 0) {
    for (const e of G.enemies) {
      if (e.dead || d.hit.has(e.id)) continue;
      if (dist2(p.x, p.y, e.x, e.y) < (p.r + e.r + 6 + st.dashStrikePad) ** 2) {
        d.hit.add(e.id);
        addP({ type: 'bolt', x: p.x, y: p.y, x2: e.x, y2: e.y, life: 0.15, seed: Math.random() * 1000 });
        hitEnemy(e, st.dashStrike * (st.slipstream ? CONFIG.boons.combo.slipstream.damageMult : 1), { kind: 'dash', kx: d.dx, ky: d.dy, kb: 120, shake: 0.08 });
        comboOnDashStrike(p, d);
        if (st.staticTrail && !e.dead) chainLightning(e, st.dashStrike);
      }
    }
  }
  if (st.soulDrain > 0) soulDrain(p, d);   // 0.97.08 (09b)
  if (st.wakeDps > 0) {
    const B = CONFIG.boons;
    if (dist2(p.x, p.y, d.lastWakeX, d.lastWakeY) >= B.wakeSpacing * B.wakeSpacing || d.t <= 1 / 60) {
      G.fires.push({ x: p.x, y: p.y, r: st.wakeR || B.wakeRadius, t: 0, life: st.wakeLife || B.wakeLife, dps: st.wakeDps, seed: Math.random() * 1000 });
      d.lastWakeX = p.x; d.lastWakeY = p.y;
    }
  }
}
function frostNova(p) {
  const R = G.stats.novaR || 90, SS = G.stats.shatterstep ? AG().shatterstep : null;
  for (const e of G.enemies.slice()) {
    if (e.dead || dist(p.x, p.y, e.x, e.y) >= R + e.r) continue;
    if (SS && !e.untargetable) { const a = Math.atan2(e.y - p.y, e.x - p.x); hitEnemy(e, SS.damage * (e.slow ? SS.slowedMult : 1), { kind: 'combo', kx: Math.cos(a), ky: Math.sin(a), kb: 120, shake: 0.06 }); }   // Shatterstep
    if (!e.dead) applySlow(e, 0.4, G.stats.novaSlowDur);
  }
  addP({ type: 'frostnova', x: p.x, y: p.y, R, life: 0.55, seed: Math.random() * TAU });
  for (let i = 0; i < 14; i++) { const a = fxRand(0, TAU), sp = fxRand(120, 260); addP({ type: 'shard', x: p.x + Math.cos(a) * 14, y: p.y + Math.sin(a) * 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: fxRand(0.3, 0.5), size: fxRand(2.5, 4), drag: 5, rot: a }); }
  for (let i = 0; i < 10; i++) addP({ type: 'frostmote', x: p.x + fxRand(-R, R) * 0.7, y: p.y + fxRand(-R, R) * 0.7, vx: fxRand(-15, 15), vy: fxRand(10, 30), life: fxRand(0.5, 0.9), size: fxRand(1.8, 2.6), drag: 0.5 });
  Sfx.play('nova');
}
// --- Bow: tap for quick shots, hold to charge (x2, full charge pierces), fan special ------
function updateBowInput(p, inp, dt) {
  const W = bowCfg(), st = G.stats;   // 0.97.74: talent copy (10c)
  if (!p.bow) p.bow = { charging: false, t: 0 };
  const b = p.bow;
  p.bowCd = Math.max(0, (p.bowCd || 0) - dt);
  if (p.dash || p.spec) { b.charging = false; return; }
  // Charging may begin while the draw cooldown runs, so a full-charge cycle takes chargeTime
  // (0.8 s for 2x damage) and matches tap-fire DPS; the charged shot's edge is pierce + knockback.
  // 0.97.73 (HD-051): a release before full fires a plain tap arrow (the linear partial charge made press-hold-0.4 s the best rhythm).
  if (b.release !== undefined) {                       // released during cooldown: fire as soon as possible
    if (p.bowCd <= 0) { fireArrow(p, b.release); b.release = undefined; }
    return;
  }
  if (b.charging) {
    const before = b.t;
    b.t += dt * atkSpeedNow();
    if (before < W.chargeTime && b.t >= W.chargeTime) { Sfx.play('bowReady'); ringFx(p.x, p.y, 6, 26, 0.2, '#bff8ff', 3); }
    if (!inp.lmb) {
      const k = W.partialCharge ? clamp(b.t / W.chargeTime, 0, 1) : b.t >= W.chargeTime ? 1 : 0;   // 0.97.73 (HD-051): only a full draw is charged
      b.charging = false; inp.attackAt = -1e9;
      if (p.bowCd <= 0) fireArrow(p, k); else b.release = k;
    }
  } else if (inp.lmb && W.noCharge) { if (p.bowCd <= 0) { fireArrow(p, 0); inp.attackAt = -1e9; } }   // 0.97.74: Quick Nock (Downpour): held LMB keeps tapping
  else if (inp.lmb) { b.charging = true; b.t = 0; }
  else if (p.bowCd <= 0 && G.clock - inp.attackAt <= CONFIG.blade.inputBuffer) { fireArrow(p, 0); inp.attackAt = -1e9; }
}
function spawnArrow(p, ang, dmg, kind, pierce, full, kb) {
  const W = CONFIG.bow, ox = p.x + Math.cos(ang) * (p.r + 8), oy = p.y + Math.sin(ang) * (p.r + 8);
  const sp = W.speed * (full ? 1.15 : 1);
  G.arrows.push({ x: ox, y: oy, px: ox, py: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, dmg, kind, life: W.life, pierce, full, kb, hit: new Set(), age: 0, vo: playerShotVo(p, ox, oy) });   // vo: drawn from the bow (0.97.57, #2)
}
function fireArrow(p, k) {
  const W = bowCfg(), full = k >= 0.999;
  spawnArrow(p, p.aim, W.damage * (1 + (W.chargeMult - 1) * k) * augAttackStart(p), 'attack', full ? W.chargedPierce : 0, full, full ? W.chargedKnockback : W.knockback);
  if (full) { const na = G.arrows[G.arrows.length - 1]; if (W.chargedLight) na.light = true; if (W.pin) na.pin = true; if (W.deflect) na.deflect = true; }   // 0.97.74: Quick Draw (not heavy), Pinning Draw, Deflecting Draw (10c)
  p.bowCd = W.interval / atkSpeedNow();
  p.kvx -= Math.cos(p.aim) * (full ? 120 : 40); p.kvy -= Math.sin(p.aim) * (full ? 120 : 40);
  { const m = playerMuzzle(); sparks(p.x + (m ? m.x : 0) + Math.cos(p.aim) * 22, p.y + (m ? m.y : 0) + Math.sin(p.aim) * 22, p.aim, 0.4, full ? 10 : 4, full ? 420 : 260, '#bff8ff', 0.2, 2); }   // at the bow (0.97.57)
  if (full) { shake(0.14); hitstop(0.02); }
  Sfx.play(full ? 'bowCharged' : 'bowShot');
}
function fireFan(p) {
  const F = bowCfg().special;   // 0.97.74: Wide Fan / Tight Fan (10c)
  for (let i = 0; i < F.count; i++) spawnArrow(p, p.aim + (i - (F.count - 1) / 2) * F.spread, F.damage, 'special', 0, false, F.knockback);
  p.specialCd = F.cooldown * G.stats.specCdMult;
  p.kvx -= Math.cos(p.aim) * 90; p.kvy -= Math.sin(p.aim) * 90;
  shake(0.12); Sfx.play('bowFan');
  ringFx(p.x + Math.cos(p.aim) * 20, p.y + Math.sin(p.aim) * 20, 6, 34, 0.2, '#bff8ff', 3);
}
function updateArrows(dt) {
  const W = CONFIG.bow;
  let w = 0;
  for (const a of G.arrows) {
    a.px = a.x; a.py = a.y; a.life -= dt; a.age += dt;
    let dead = a.life <= 0;
    const sp = Math.hypot(a.vx, a.vy) || 1;
    for (let s = 0; s < 2 && !dead; s++) {          // two sub-steps: arrows are fast, swarmers are small
      a.x += a.vx * dt / 2; a.y += a.vy * dt / 2;
      if (a.deflect) talDeflect(a);   // 0.97.74: Deflecting Draw (10c)
      if (pointInRects(a.x, a.y)) { dead = true; sparks(a.x, a.y, Math.atan2(-a.vy, -a.vx), 0.8, 5, 200, a.bolt ? '#d9b8ff' : '#bff8ff', 0.2, 1.5); if (!a.bolt) Sfx.play('block'); break; }
      for (const e of G.enemies) {
        if (e.dead || e.untargetable || e.airborne || a.hit.has(e.id)) continue;
        if (dist2(a.x, a.y, e.x, e.y) < (e.r + (a.hitR || W.hitR)) ** 2) {
          a.hit.add(e.id);
          const dealt = hitEnemy(e, a.dmg, { kind: a.kind, kx: a.vx / sp, ky: a.vy / sp, kb: a.kb, shake: a.full ? 0.16 : a.bolt ? 0.03 : 0.05, hitstop: a.full ? 0.03 : 0, heavy: a.full && !a.light });   // 0.97.74: Quick Draw's charged arrow is not heavy
          if (dealt > 0) talArrowHit(a, e);   // 0.97.74: Pinning Draw, Marking Bolts (10c)
          if (a.bolt) boltImpact(a, dealt > 0);
          if (a.pierce-- <= 0) { dead = true; break; }
        }
      }
    }
    if (!dead) G.arrows[w++] = a;
    else if (a.plant) plantArrow(a);   // 0.97.31: Volley
  }
  G.arrows.length = w;
}
function drawArrows(alpha) {
  ctx.save(); ctx.lineCap = 'round';
  for (const a of G.arrows) {
    if (a.bolt) { drawBolt(a, alpha); continue; }
    const [vx0, vy0] = playerShotOffset(a), x = ix(a, alpha) + vx0, y = iy(a, alpha) + vy0, sp = Math.hypot(a.vx, a.vy) || 1, ux = a.vx / sp, uy = a.vy / sp;
    const L = a.full ? 30 : 22, T = Math.min(a.full ? 60 : 36, a.age * sp);
    ctx.globalCompositeOperation = 'lighter';
    const tg = ctx.createLinearGradient(x, y, x - ux * T, y - uy * T);
    tg.addColorStop(0, a.full ? 'rgba(200,255,255,0.9)' : 'rgba(120,235,255,0.7)'); tg.addColorStop(1, 'rgba(120,235,255,0)');
    ctx.strokeStyle = tg; ctx.lineWidth = a.full ? 6 : 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * T, y - uy * T); ctx.stroke();
    if (a.full) glow(x, y, 16, '160,250,255', 0.6);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * L, y - uy * L); ctx.stroke();
    ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 1.8; ctx.stroke();
    // head + fletching
    const nx = -uy, ny = ux;
    ctx.fillStyle = a.full ? '#ffffff' : '#bff8ff';
    ctx.beginPath(); ctx.moveTo(x + ux * 5, y + uy * 5); ctx.lineTo(x - ux * 2 + nx * 3.5, y - uy * 2 + ny * 3.5); ctx.lineTo(x - ux * 2 - nx * 3.5, y - uy * 2 - ny * 3.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5ff3ff'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x - ux * (L - 4), y - uy * (L - 4)); ctx.lineTo(x - ux * L + nx * 4 * s, y - uy * L + ny * 4 * s); ctx.stroke(); }
  }
  ctx.restore();
}
function drawBow(p, x, y) {
  const a = p.aim, W = bowCfg(), b = p.bow || { charging: false, t: 0 };
  const k = b.charging ? clamp(b.t / W.chargeTime, 0, 1) : 0, full = k >= 1;
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c;
  const m = playerMuzzle(), R = 17, sw = 1.05, rest0 = R * Math.cos(sw);   // 0.97.57 (#2): the string at rest sits in the drawn hand (it follows the arm in side view); without it, out from the body centre as before
  const cx = m ? x + m.x - c * rest0 : x + c * (p.r + 2), cy = m ? y + m.y - s * rest0 : y + s * (p.r + 2);
  ctx.save(); ctx.lineCap = 'round';
  // charge ring around the wraith
  if (b.charging) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = full ? `rgba(220,255,255,${0.7 + 0.3 * Math.sin(AT * 20)})` : 'rgba(95,243,255,0.55)'; ctx.lineWidth = full ? 3 : 2;
    ctx.beginPath(); ctx.arc(x, y, p.r + 12, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  // limbs of the bow
  ctx.beginPath(); ctx.arc(cx, cy, R, a - sw, a + sw);
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 5.5; ctx.stroke();
  ctx.strokeStyle = '#bfe9f7'; ctx.lineWidth = 3; ctx.stroke();
  const t1 = [cx + Math.cos(a - sw) * R, cy + Math.sin(a - sw) * R], t2 = [cx + Math.cos(a + sw) * R, cy + Math.sin(a + sw) * R];
  const rest = R * Math.cos(sw), pull = rest - 3 - 10 * k;
  const sx = cx + c * pull, sy = cy + s * pull;
  ctx.strokeStyle = 'rgba(240,255,255,0.9)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(...t1); ctx.lineTo(sx, sy); ctx.lineTo(...t2); ctx.stroke();
  if (b.charging) {
    ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(cx + c * (R + 8), cy + s * (R + 8)); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    glow(cx + c * (R + 8), cy + s * (R + 8), 6 + 12 * k, '160,250,255', 0.4 + 0.5 * k);
    ctx.globalCompositeOperation = 'source-over';
  }
  circlePath(ctx, sx, sy, 3); ctx.fillStyle = '#d4f7ff'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.restore();
}

// --- Staff (0.96): hold LMB for bursts of bolts; every bolt that lands builds Charge. RMB plants a
// rune at the cursor that erupts after a delay and spends all Charge (more Charge = bigger, harder).
function staffState(p) { return p.staff || (p.staff = { n: 0, t: 0, cd: 0, mult: 1, flash: 0, charge: 0, fullT: 0, castT: 0 }); }
function updateStaffInput(p, inp, dt) {
  const W = staffCfg(), f = staffState(p), as = atkSpeedNow();   // 0.97.74: Lance / Scatter / bolt talents (10c)
  f.cd = Math.max(0, f.cd - dt * as); f.flash = Math.max(0, f.flash - dt); f.castT = Math.max(0, f.castT - dt);
  if (p.dash || p.spec) { if (f.n > 0) { f.n = 0; f.cd = W.recovery; } return; }   // a dash cuts the burst short
  if (f.n === 0) {
    if (f.cd > 0) return;
    if (!(inp.lmb || G.clock - inp.attackAt <= CONFIG.blade.inputBuffer)) return;
    inp.attackAt = -1e9;
    f.n = W.burst; f.t = 0; f.mult = augAttackStart(p);   // Windrunner / Lightfoot cover the whole burst
  }
  f.t -= dt * as;
  while (f.n > 0 && f.t <= 0) {
    fireBolt(p, W.burst - f.n);
    f.n--; f.t += W.burstGap;
    if (f.n === 0) f.cd = W.recovery;
  }
}
function fireBolt(p, i) {
  const W = staffCfg(), B = W.bolt, f = staffState(p), ang = p.aim + (W.spread[i] || 0);
  const ox = p.x + Math.cos(ang) * (p.r + 10), oy = p.y + Math.sin(ang) * (p.r + 10);
  G.arrows.push({ x: ox, y: oy, px: ox, py: oy, vx: Math.cos(ang) * B.speed, vy: Math.sin(ang) * B.speed, dmg: B.damage * f.mult * (G.variant === 'summoner' ? SC().boltScale : 1), kind: 'attack',
    life: B.life, pierce: B.pierce || 0, full: false, kb: B.knockback, hit: new Set(), age: 0, bolt: true, hitR: B.hitR, seed: fxRand(0, TAU), vo: playerShotVo(p, ox, oy) });   // vo: drawn from the crystal (0.97.57, #23)
  f.flash = 0.09;
  p.kvx -= Math.cos(ang) * 18; p.kvy -= Math.sin(ang) * 18;
  { const v = G.arrows[G.arrows.length - 1].vo; sparks(ox + (v ? v.x : 0), oy + (v ? v.y : 0), ang, 0.5, 3, 220, '#e4ccff', 0.16, 1.6); }   // at the crystal (0.97.57)
  Sfx.play('staffBolt');
}
// A bolt reached a foe. landed = the hit did damage (a Bulwark's shield gives no Charge).
function boltImpact(a, landed) {
  const p = G.player, W = CONFIG.staff;
  dots(a.x, a.y, 4, 140, '#cfa8ff', 0.3, 2.2);
  if (!landed || !p || p.dead) return;
  const f = staffState(p), was = f.charge;
  f.charge = Math.min(W.chargeMax, f.charge + W.chargePerHit);
  if (was < W.chargeMax && f.charge >= W.chargeMax) { f.fullT = 0.5; Sfx.play('bowReady'); ringFx(p.x, p.y, 8, 30, 0.22, '#d9b8ff', 3); }
}
const staffFull = f => f.charge >= CONFIG.staff.chargeMax;
// Where a rune cast now would land: the cursor, at most rune.range away, pulled back onto open floor.
function runeSpot(p, ax, ay) {
  const R = CONFIG.staff.rune, F = CONFIG.arena.floor, m = 8;
  const dx = ax - p.x, dy = ay - p.y, d = Math.hypot(dx, dy) || 1, L = Math.min(d, R.range);
  let x = p.x + dx / d * L, y = p.y + dy / d * L;
  for (let k = 0; k < 24 && pointInRects(x, y); k++) { x -= dx / d * L / 24; y -= dy / d * L / 24; }
  return { x: clamp(x, F.x0 + m, F.x1 - m), y: clamp(y, F.y0 + m, F.y1 - m) };
}
function runeStats(c) {
  const R = staffCfg().rune, full = c >= CONFIG.staff.chargeMax && !R.light;   // 0.97.74: Snap Rune (smaller, never heavy)
  return { r: R.radius + R.radiusPerCharge * c, dmg: R.damage + R.damagePerCharge * c, full };
}
function castRune(p, inp) {
  const R = staffCfg().rune, f = staffState(p), at = runeSpot(p, inp.aimX, inp.aimY), rs = runeStats(f.charge);   // 0.97.74: talent copy (delay, cooldown)
  G.runes.push({ x: at.x, y: at.y, t: 0, delay: R.delay, charge: f.charge, r: rs.r, dmg: rs.dmg, full: rs.full, seed: fxRand(0, TAU) });
  f.charge = 0; f.n = 0; f.cd = Math.max(f.cd, CONFIG.staff.recovery * 0.5); f.castT = 0.28;
  p.specialCd = R.cooldown * G.stats.specCdMult;
  ringFx(at.x, at.y, rs.r * 0.3, rs.r, 0.25, rs.full ? '#f0e0ff' : '#b88cff', 3);
  sparks(p.x + Math.cos(p.aim) * 24, p.y + Math.sin(p.aim) * 24, p.aim, 0.6, 8, 260, '#d9b8ff', 0.25, 2);
  Sfx.play('runeCast');
}
function updateRunes(dt) {
  const R = CONFIG.staff.rune;
  let w = 0;
  for (const u of G.runes) {
    if (u.glyph) { if (updateGlyph(u, dt)) G.runes[w++] = u; continue; }   // 0.97.31: Glyphs (10b)
    u.t += dt;
    if (u.t < u.delay) { G.runes[w++] = u; continue; }
    runeBlast(u, R);
    if (talRuneEcho(u)) G.runes[w++] = u;   // 0.97.74: Echo Rune (10c)
  }
  G.runes.length = w;
}
function runeBlast(u, R) {
  let any = false;
  for (const e of G.enemies.slice()) {
    if (e.dead || e.airborne) continue;
    const d = dist(u.x, u.y, e.x, e.y);
    if (d > u.r + e.r || !hasLoS(u.x, u.y, e.x, e.y)) continue;
    const a = d > 1 ? Math.atan2(e.y - u.y, e.x - u.x) : G.player ? G.player.aim : 0;
    hitEnemy(e, u.dmg, { kind: 'special', kx: Math.cos(a), ky: Math.sin(a), kb: u.full ? R.fullKnockback : R.knockback, shake: 0.05, heavy: u.full, rune: true });
    any = true;
  }
  const col = G.stats.cinderBurn > 0 ? '#ffa04d' : u.full ? '#f0e0ff' : '#b88cff';
  ringFx(u.x, u.y, u.r * 0.2, u.r, 0.32, col, 10);
  ringFx(u.x, u.y, 6, u.r * 0.7, 0.22, '#ffffff', 4);
  sparks(u.x, u.y, 0, Math.PI, u.full ? 26 : 16, u.full ? 560 : 420, '#d9b8ff', 0.32, 2.2);
  dots(u.x, u.y, 8, 200, '#9d6bff', 0.5, 3, -60);
  shake(u.full ? 0.32 : 0.18);
  hitstop(any ? (u.full ? 0.06 : 0.03) : 0.0);
  Sfx.play(u.full ? 'special' : 'runeBlast');
}

function updateFires(dt) {
  let w = 0;
  for (const f of G.fires) {
    f.t += dt;
    if (f.t >= f.life) continue;
    for (const e of G.enemies) if (!e.dead && dist2(f.x, f.y, e.x, e.y) < (f.r + e.r) ** 2) applyBurn(e, f.dps, 'wake');
    if (f.t < f.life - 0.3 && Math.random() < dt * 3) addP({ type: 'cinder', x: f.x + fxRand(-f.r, f.r) * 0.6, y: f.y - 4, vx: fxRand(-12, 12), vy: fxRand(-80, -45), life: fxRand(0.4, 0.7), size: fxRand(1.2, 2), drag: 0.6, grav: -15, wob: fxRand(0, TAU) });
    G.fires[w++] = f;
  }
  G.fires.length = w;
}

function startAttack(p, i) {
  const h = bladeCombo()[i];
  const atk = { i, t: 0, dir: p.aim, hit: false, blocked: false, mult: augAttackStart(p) };   // Windrunner / Lightfoot
  if (h.lunge > 0) { // don't lunge through an enemy that is already in our face
    for (const e of G.enemies) {
      const d = dist(p.x, p.y, e.x, e.y);
      if (d < p.r + e.r + 14 && Math.abs(angDiff(atk.dir, Math.atan2(e.y - p.y, e.x - p.x))) < 0.9) { atk.blocked = true; break; }
    }
  }
  if (p.riposteT > 0) { atk.riposte = true; p.riposteT = 0; RunLog.ev('riposte'); }   // 0.97.31: the swing after a good parry
  if (G.variant === 'rogue') rogueAttackStart(p, atk);   // 0.97.65: the ambush swing out of the vanish (10b)
  p.atk = atk;
}

// 0.97.54 (decision 011): is a foe already where this swing would land (same reach and arc test as bladeHit, minus lungeStopPad)?
function bladeInReach(p, h) {
  const dir = p.atk.dir, half = h.arcDeg * Math.PI / 360, pad = CONFIG.blade.lungeStopPad;
  for (const e of G.enemies) {
    if (e.dead) continue;
    const d = dist(p.x, p.y, e.x, e.y);
    if (d > h.range + e.r - pad) continue;
    if (Math.abs(angDiff(dir, Math.atan2(e.y - p.y, e.x - p.x))) <= half + Math.atan2(e.r, Math.max(d, 1))) return true;
  }
  return false;
}

function bladeHit(p, h) {
  const dir = p.atk.dir, half = h.arcDeg * Math.PI / 360;
  const heavy = h.knockback >= CONFIG.blade.staggerKnockback;
  let any = false;
  for (const e of G.enemies.slice()) {
    if (e.dead) continue;
    const d = dist(p.x, p.y, e.x, e.y);
    if (d > h.range + e.r) continue;
    const a = Math.atan2(e.y - p.y, e.x - p.x);
    const inArc = Math.abs(angDiff(dir, a)) <= half + Math.atan2(e.r, Math.max(d, 1));
    if (!inArc && d > p.r + e.r + 4) continue;
    if (!hasLoS(p.x, p.y, e.x, e.y)) continue;
    let kx = Math.cos(a) * 0.6 + Math.cos(dir) * 0.4, ky = Math.sin(a) * 0.6 + Math.sin(dir) * 0.4;
    const kl = Math.hypot(kx, ky) || 1;
    const rg = G.variant === 'rogue' ? rogueHitMult(p, e) : 1;   // 0.97.65: backstab (10b); 1 for every other weapon
    const amb = p.atk.ambush && tal('shadowRun') ? talN('shadowRun').ambush : 1;   // 0.97.74: Shadow Run: the ambush is x1.5, not a crit
    const win = !!p.atk.window, wsr = win && tal('shadowRun') ? Math.max(1, talN('shadowRun').ambush / rg) : 1;   // 0.97.76: Shade's crit window (10b); Shadow Run: x1.5 or the backstab, the larger
    hitEnemy(e, h.dmg * ((p.atk && p.atk.mult) || 1) * rg * amb * wsr, { kind: p.atk.riposte || p.atk.ambush ? 'special' : 'attack', crit: !!(p.atk.riposte || (p.atk.ambush && amb === 1) || (win && wsr === 1 && !tal('shadowRun'))), noBreak: !!(p.atk.ambush && tal('quickSmoke')), kx: kx / kl, ky: ky / kl, kb: h.knockback, shake: h.shake, hitstop: h.hitstop, heavy });
    any = true;
  }
  slashFx(p.x, p.y, dir, h.arcDeg * Math.PI / 180, p.r + 6, h.range + 6, heavy ? 0.2 : 0.14, heavy);
  if (heavy) sparks(p.x + Math.cos(dir) * 30, p.y + Math.sin(dir) * 30, dir, 0.25, 6, 500, '#bff8ff', 0.2, 2);
  Sfx.play(heavy ? 'swingHeavy' : 'swing');
  if (any && !h.hitstop) hitstop(CONFIG.feel.hitstopLight);
}

function startSpecial(p, inp) {
  if (G.variant && variantSpecial(p, inp)) return;   // 0.97.31: Riposte / Volley / Glyphs (10b)
  augOnSpecial(p);   // Discharge
  boonOnSpecial(p);   // 0.97.08: Updraft, Cold Snap (Hoarfrost)
  if (G.weapon === 'bow') { fireFan(p); return; }
  if (G.weapon === 'staff') { castRune(p, inp); return; }
  const S = talCfg('blade').special;   // 0.97.74: Rooted Spin (no lunge, wider), Piercing Lunge (10c)
  const dm = dist(p.x, p.y, inp.aimX, inp.aimY);
  const d = Math.min(S.lungeDist, Math.max(0, dm - 20));
  p.spec = { t: 0, dir: p.aim, speed: d / S.lungeTime, done: false, path: tal('piercingLunge') ? new Set() : null };
  p.atk = null; p.comboT = 0;
  if (d > 10) { p.ghostT = 0; G.ghosts.push({ x: p.x, y: p.y, aim: p.aim, life: 0.2, max: 0.2 }); }
  Sfx.play('swing');
}

function spinBurst(p) {
  const S = talCfg('blade').special, path = p.spec && p.spec.path;   // 0.97.74: a foe the Piercing Lunge cut takes no spin
  let any = false;
  for (const e of G.enemies.slice()) {
    if (e.dead) continue;
    const d = dist(p.x, p.y, e.x, e.y);
    if (d > S.radius + e.r || (path && path.has(e.id))) continue;
    if (!hasLoS(p.x, p.y, e.x, e.y)) continue;
    const a = Math.atan2(e.y - p.y, e.x - p.x);
    hitEnemy(e, S.dmg, { kind: 'special', kx: Math.cos(a), ky: Math.sin(a), kb: S.knockback, shake: 0.05, heavy: true });
    any = true;
  }
  p.specialCd = S.cooldown * G.stats.specCdMult;
  const col = G.stats.cinderBurn > 0 ? '#ffa04d' : '#7ff0ff';
  ringFx(p.x, p.y, 12, S.radius, 0.3, col, 10);
  ringFx(p.x, p.y, 8, S.radius * 0.75, 0.22, '#ffffff', 4);
  for (let i = 0; i < 3; i++) slashFx(p.x, p.y, i * TAU / 3 + G.time * 9, 2.0, S.radius * 0.45, S.radius, 0.22, true);
  sparks(p.x, p.y, 0, Math.PI, 22, 520, '#bff8ff', 0.3, 2);
  shake(S.shake);
  hitstop(any ? S.hitstop : 0.02);
  Sfx.play('special');
}

