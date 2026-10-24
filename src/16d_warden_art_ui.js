// --- The Hollow Warden: horned gaoler with a soul-lantern ribcage and a great maul ---------
function drawMaul(len, headW, headH, glowK) {
  // haft along +x from the origin (the hand), head at the end
  ctx.lineCap = 'round';
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(len, 0); ctx.stroke();
  ctx.strokeStyle = '#5a3d2a'; ctx.lineWidth = 5.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -1.5); ctx.lineTo(len - 6, -1.5); ctx.stroke();
  for (let i = 1; i <= 3; i++) { ctx.fillStyle = '#8a8296'; ctx.fillRect(len * i / 4 - 2, -3.5, 4, 7); }
  ctx.save(); ctx.translate(len + headW * 0.35, 0);
  roundRectPath(ctx, -headW / 2, -headH / 2, headW, headH, 5);
  const g = ctx.createLinearGradient(0, -headH / 2, 0, headH / 2);
  g.addColorStop(0, '#857c94'); g.addColorStop(0.5, '#4a4258'); g.addColorStop(1, '#1d1828');
  ctx.fillStyle = g; ctx.fill(); outline(2.5);
  // iron bands + spikes
  ctx.fillStyle = '#2a2433';
  ctx.fillRect(-headW * 0.32, -headH / 2, 4, headH); ctx.fillRect(headW * 0.32 - 4, -headH / 2, 4, headH);
  ctx.fillStyle = '#c9c0d6';
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * headW * 0.2 - 3, sy * headH / 2); ctx.lineTo(sx * headW * 0.2, sy * (headH / 2 + 7)); ctx.lineTo(sx * headW * 0.2 + 3, sy * headH / 2); ctx.closePath(); ctx.fill();
  }
  // glowing rune
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(0, 0, headH * 0.9, '255,70,80', 0.25 + 0.5 * glowK);
  ctx.strokeStyle = `rgba(255,120,110,${0.55 + 0.4 * glowK})`; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(0, 6); ctx.lineTo(5, -6); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// Boss telegraphs on the floor (drawn under the entities).
function drawBossTelegraphs(alpha) {
  const e = bossOf(); if (!e) return;
  if (e.def.drawTelegraphs) { e.def.drawTelegraphs(e, alpha); return; }
  const B = CONFIG.boss, x = ix(e, alpha), y = iy(e, alpha), st = e.state;
  ctx.save();
  if (st === 'stomp_w') {
    const k = clamp(e.t / bossT(e, B.stomp.windup), 0, 1), R = e.r + B.stomp.radiusPad;
    circlePath(ctx, x, y, R); ctx.fillStyle = `rgba(255,45,85,${0.1 + 0.14 * k})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
    circlePath(ctx, x, y, e.r + (R - e.r) * k); ctx.fillStyle = 'rgba(255,90,120,0.2)'; ctx.fill();
    depthCircle(x, y, R, '255,60,95', k);
  } else if (st === 'sweep_w') {
    const k = clamp(e.t / (bossT(e, B.sweep.windup) * (e.backswing ? 0.6 : 1)), 0, 1), half = B.sweep.arcDeg * Math.PI / 360;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, B.sweep.range, e.dir - half, e.dir + half); ctx.closePath();
    ctx.fillStyle = `rgba(255,45,85,${0.1 + 0.14 * k})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, B.sweep.range * k, e.dir - half, e.dir + half); ctx.closePath();
    ctx.fillStyle = 'rgba(255,90,120,0.2)'; ctx.fill();
    depthRim(x, y, B.sweep.range, e.dir - half, e.dir + half, '255,60,95', k);
  } else if (st === 'charge_w') {
    const k = clamp(e.t / bossT(e, B.charge.windup), 0, 1), locked = e.t >= bossT(e, B.charge.windup) - B.charge.lockTime;
    const far = 1600, ca = Math.cos(e.dir), sa = Math.sin(e.dir);
    const th = raycastT(x + ca * e.r, y + sa * e.r, x + ca * far, y + sa * far), L = e.r + far * th;
    const hw = e.r + 6;
    ctx.translate(x, y); ctx.rotate(e.dir);
    roundRectPath(ctx, 0, -hw, L, hw * 2, hw);
    ctx.fillStyle = `rgba(255,45,85,${locked ? 0.26 : 0.08 + 0.1 * k})`; ctx.fill();
    if (!locked) { ctx.setLineDash([14, 10]); ctx.lineDashOffset = -AT * 90; }
    ctx.strokeStyle = `rgba(255,60,95,${locked ? 0.95 : 0.45 + 0.3 * k})`; ctx.lineWidth = locked ? 3 : 2; ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,140,150,0.6)'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) { const cx = e.r + (L - e.r) * i / 6; ctx.beginPath(); ctx.moveTo(cx - 9, -12); ctx.lineTo(cx, 0); ctx.lineTo(cx - 9, 12); ctx.stroke(); }
  } else if (st === 'burst_w') {
    const k = clamp(e.t / bossT(e, B.burst.windup), 0, 1), n = B.burst.count;
    ctx.strokeStyle = `rgba(255,70,110,${0.35 + 0.55 * k})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const rings = e.phase === 3 ? 2 : 1;
    for (let rr = 0; rr < rings; rr++) for (let i = 0; i < n; i++) {
      const a = e.burstOff + (rr ? Math.PI / n : 0) + i * TAU / n, r0 = e.r + 10, r1 = e.r + 30 + 70 * k * (rr ? 0.6 : 1);
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke();
    }
  } else if (st === 'leap_c' || st === 'leap_air') {
    const tx = st === 'leap_air' ? e.tx : G.player.x, ty = st === 'leap_air' ? e.ty : G.player.y;
    const air = bossT(e, B.leap.air), k = st === 'leap_air' ? clamp(e.t / air, 0, 1) : 0, locked = st === 'leap_air' && e.t >= bossT(e, B.leap.trackTime);
    if (st === 'leap_air') {
      ctx.beginPath(); ctx.ellipse(tx, ty + 6, B.leap.radius * (0.3 + 0.7 * k), B.leap.radius * (0.3 + 0.7 * k) * 0.55, 0, 0, TAU);
      ctx.fillStyle = `rgba(0,0,0,${0.25 + 0.3 * k})`; ctx.fill();
      circlePath(ctx, tx, ty, B.leap.radius); ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.16 * k})`; ctx.fill();
      if (!locked) { ctx.setLineDash([12, 8]); ctx.lineDashOffset = -AT * 60; }
      ctx.strokeStyle = `rgba(255,60,95,${locked ? 0.95 : 0.55})`; ctx.lineWidth = locked ? 3 : 2; ctx.stroke(); ctx.setLineDash([]);
      circlePath(ctx, tx, ty, B.leap.radius * k); ctx.fillStyle = 'rgba(255,90,120,0.2)'; ctx.fill();
      depthCircle(tx, ty, B.leap.radius, '255,60,95', k);
    }
  } else if (st === 'stun') {
    // dizzy stars over the head: the punish window
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const a = AT * 5 + i * TAU / 4; glow(x + Math.cos(a) * 22, y - e.r - 12 + Math.sin(a) * 6, 6, '255,230,140', 0.9); }
  }
  ctx.restore();
}

// 0.97.58 (Maciej, HD-042): the damage multiplier is shown on the bar itself, not only as small text: armour = steel
// plates over the fill and a grey shield badge (×0.35); an open window = a gold bar and a gold badge (×2) that drains
// with the time left (def.vulnTime(e) = the window's length, e.t = time spent in it). The hint stays above the bar's left end.
// 0.97.60 (Maciej): the boss bar's fill eases to the real HP instead of jumping (drawing only, kept off the boss: a WeakMap)
const BOSS_SHOW = new WeakMap();
function bossHpShow(e) {
  const now = AT, rec = BOSS_SHOW.get(e) || { v: e.hp, t: now }, dt = clamp(now - rec.t, 0, 0.1);
  if (rec.v > e.hp) rec.v = Math.max(e.hp, rec.v - Math.max(e.maxHp * 0.25, (rec.v - e.hp) * 10) * dt); else rec.v = e.hp;
  rec.t = now; BOSS_SHOW.set(e, rec); return rec.v;
}
function drawBossBar() {
  const e = G.enemies.find(o => o.def.boss) || (G.duel ? G.enemies.find(o => o.type === 'champion') : null);   // 0.97: the court's duel uses the boss bar
  if (!e || (G.room.kind !== 'boss' && !G.duel)) return;
  const B = e.def.cfg, w = 500, x = 640 - w / 2, y = 34, h = 14;
  const open = e.vuln > 1, armored = e.vuln < 1;
  e.hpLag = e.hpLag === undefined ? e.hp : Math.max(e.hp, e.hpLag - e.maxHp * 0.25 / 60);
  titleText(e.def.name.toUpperCase(), 640, 16, 14, '#ffd6dc', 'center');
  const hintW = 640 - measureW(e.def.name.toUpperCase(), 14, '700') / 2 - 14 - (x + 2);   // the hint never reaches the name
  if (open) {
    const pulse = 0.8 + 0.2 * Math.sin(AT * 10);
    fitText((typeof e.def.vulnLabel === 'function' ? e.def.vulnLabel(e) : e.def.vulnLabel) || 'CORE EXPOSED', x + 2, 16, hintW, 11, `rgba(255,226,140,${pulse})`, 'left', '800');
  } else if (armored) fitText(e.def.armorLabel ? e.def.armorLabel(e) : 'ARMORED', x + 2, 16, hintW, 11, 'rgba(205,200,228,0.9)', 'left', '800');
  if (open) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(640, y + h / 2, w * 0.55, '255,200,90', 0.10 + 0.05 * Math.sin(AT * 10)); ctx.restore(); }
  roundRectPath(ctx, x - 3, y - 3, w + 6, h + 6, 6); ctx.fillStyle = 'rgba(10,4,10,0.85)'; ctx.fill();
  ctx.lineWidth = open ? 2 : 1.5; ctx.strokeStyle = open ? `rgba(255,214,110,${0.75 + 0.25 * Math.sin(AT * 10)})` : armored ? 'rgba(200,196,222,0.6)' : 'rgba(255,90,110,0.45)'; ctx.stroke();
  const show = bossHpShow(e), lw = w * clamp(Math.max(e.hpLag, show) / e.maxHp, 0, 1), hw = w * clamp(show / e.maxHp, 0, 1);   // 0.97.60: the fill eases down
  if (lw > 0) { roundRectPath(ctx, x, y, lw, h, 4); ctx.fillStyle = 'rgba(255,220,200,0.7)'; ctx.fill(); }
  if (hw > 0) {
    roundRectPath(ctx, x, y, hw, h, 4);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (open) { g.addColorStop(0, '#ffd36b'); g.addColorStop(1, '#c0471f'); }
    else { g.addColorStop(0, '#ff6a6a'); g.addColorStop(1, '#8f0f2a'); }
    ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 3, y + 2, Math.max(0, hw - 6), 3);
    if (armored) {   // steel plates: diagonal hatching and a grey veil over the red
      ctx.save(); roundRectPath(ctx, x, y, hw, h, 4); ctx.clip();
      ctx.fillStyle = 'rgba(150,150,175,0.38)'; ctx.fillRect(x, y, hw, h);
      ctx.strokeStyle = 'rgba(230,230,245,0.45)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let sx = x - h; sx < x + hw; sx += 9) { ctx.moveTo(sx, y + h); ctx.lineTo(sx + h, y); }
      ctx.stroke(); ctx.restore();
    }
  }
  ctx.fillStyle = 'rgba(255,230,230,0.8)';
  for (const t of (B.phaseThresholds ? bossPhaseAt(B) : null) || (B.flare ? [B.flare.below] : [])) ctx.fillRect(x + w * t - 1, y - 2, 2, h + 4);
  if (e.untargetable && e.state !== 'leap_air') text('INVULNERABLE', x + w - 2, 16, 11, '#ffb3be', 'right', '800');
  else if (open || armored) drawVulnBadge(e, x + w + 12, y + h / 2, open);
  if (e.def.pressureBar && e.phase < 3) drawPressureBar(e, y + h + 6);
  if (e.def.subBar) e.def.subBar(e, y + h + 6);   // 0.97.04: the Thornmother's roots / petals
  if (e.echo) drawEchoLabel(e, y + h + (e.def.subBar || e.def.pressureBar ? 30 : 10));   // 0.97.32: Wrathful Lords III (11g)
}
function drawVulnBadge(e, x, cy, open) {
  const label = `×${Math.round(e.vuln * 100) / 100}`, total = open && e.def.vulnTime ? e.def.vulnTime(e) : 0, left = total ? clamp(total - (e.t || 0), 0, total) : 0;
  const lw = measureW(label, open ? 16 : 14, open ? '900' : '800'), w = open ? 16 + lw + (total ? 44 : 0) : 34 + lw, h = 24, y = cy - h / 2;
  if (open) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x + w / 2, cy, 40, '255,200,90', 0.22 + 0.1 * Math.sin(AT * 10)); ctx.restore(); }
  roundRectPath(ctx, x, y, w, h, 7); ctx.fillStyle = open ? 'rgba(58,36,8,0.95)' : 'rgba(26,24,40,0.95)'; ctx.fill();
  ctx.lineWidth = 1.8; ctx.strokeStyle = open ? '#ffd36b' : 'rgba(205,200,228,0.85)'; ctx.stroke();
  if (open) {
    text(label, x + 8, cy + 1, 16, '#ffe9b0', 'left', '900');
    if (total) {
      text(left.toFixed(1) + 's', x + w - 7, cy + 1, 12, '#ffd36b', 'right', '800');
      ctx.fillStyle = '#ffd36b'; ctx.fillRect(x + 5, y + h - 4, (w - 10) * (left / total), 2);   // the window drains
    }
  } else {   // a small shield, then the multiplier
    const sx = x + 14, sy = cy;
    ctx.beginPath(); ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 6, sy - 5); ctx.lineTo(sx + 5, sy + 2); ctx.lineTo(sx, sy + 7); ctx.lineTo(sx - 5, sy + 2); ctx.lineTo(sx - 6, sy - 5); ctx.closePath();
    ctx.fillStyle = 'rgba(205,200,228,0.85)'; ctx.fill();
    text(label, x + 26, cy + 1, 14, '#e4e1f2', 'left', '800');
  }
}
// 0.97.02: the Kiln's Pressure, a thin gauge under its health bar (full = it overheats)
function drawPressureBar(e, y) {
  const w = 340, x = 640 - w / 2, h = 8, pr = clamp((e.pressure || 0) / 100, 0, 1), hot = e.state === 'overheat_w' || e.state === 'overheat';
  roundRectPath(ctx, x - 2, y - 2, w + 4, h + 4, 4); ctx.fillStyle = 'rgba(6,10,16,0.85)'; ctx.fill();
  ctx.lineWidth = 1; ctx.strokeStyle = hot ? 'rgba(255,240,200,0.8)' : 'rgba(120,230,255,0.45)'; ctx.stroke();
  if (pr > 0) {
    roundRectPath(ctx, x, y, w * pr, h, 3);
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#2a8fb8'); g.addColorStop(0.8, '#9cecff'); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = hot ? `rgba(255,240,200,${0.7 + 0.3 * Math.sin(AT * 14)})` : g; ctx.fill();
    if (e.valveFlash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(); }
  }
  text(hot ? 'OVERHEAT' : 'PRESSURE', x - 8, y + h / 2 + 3, 9, hot ? '#fff1c8' : 'rgba(150,225,250,0.85)', 'right', '800');
  if (!hot) text('VALVES: ITS BACK', x + w + 8, y + h / 2 + 3, 9, 'rgba(150,225,250,0.6)', 'left', '800');
}

// Frost under the body (drawn before it): a pale crystalline patch on the floor.
