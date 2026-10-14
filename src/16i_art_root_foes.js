// =====================================================================================
// §16i ROOTBOUND VAULT — the foes' floor telegraphs and spore clouds (side-view bodies: 16k, 16n)
// =====================================================================================

// Telegraphs for the Rootbound foes (called from drawGroundTelegraphs). Returns true if handled.
function drawRootTelegraph(e, alpha) {
  const c = e.def.cfg;
  if (e.type === 'sporecap' && e.state === 'swell') {
    const k = clamp(e.t / c.swell, 0, 1), x = ix(e, alpha), y = iy(e, alpha);
    circlePath(ctx, x, y, c.cloudRadius); ctx.fillStyle = `rgba(255,45,85,${0.07 + 0.12 * k})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
    circlePath(ctx, x, y, c.cloudRadius * k); ctx.fillStyle = 'rgba(184,224,122,0.18)'; ctx.fill();
    return true;
  }
  if (e.type === 'stalker' && (e.state === 'reveal' || e.state === 'pounce')) {
    const k = e.state === 'reveal' ? clamp(e.t / c.revealTime, 0, 1) : 1, fade = e.state === 'reveal' ? 1 : Math.max(0, 1 - e.t / c.pounceTime);
    const x = e.state === 'reveal' ? ix(e, alpha) : e.zx, y = e.state === 'reveal' ? iy(e, alpha) : e.zy, hw = e.r + 4, Lg = c.pounceDist + hw;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.dir);
    roundRectPath(ctx, -hw, -hw, Lg + hw, hw * 2, hw);
    ctx.fillStyle = `rgba(255,45,85,${(0.08 + 0.14 * k) * fade})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,60,95,${(0.45 + 0.5 * k) * fade})`; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.restore();
    return true;
  }
  if (e.type === 'lasher') {
    const x = ix(e, alpha), y = iy(e, alpha);
    if (e.state === 'aim') {   // same language as the Bonecaller: dashed while tracking, solid when locked
      const k = clamp(e.t / c.aimTime, 0, 1), locked = e.t >= c.aimTime - c.aimLockTime;
      const ca = Math.cos(e.aimDir), sa = Math.sin(e.aimDir), ox = x + ca * e.r, oy = y + sa * e.r;
      const th = raycastT(ox, oy, ox + ca * c.range, oy + sa * c.range), ex = ox + ca * c.range * th, ey = oy + sa * c.range * th;
      ctx.save(); ctx.lineCap = 'round';
      if (!locked) { ctx.setLineDash([12, 9]); ctx.lineDashOffset = -AT * 80; ctx.strokeStyle = `rgba(255,61,110,${0.3 + 0.5 * k})`; ctx.lineWidth = c.vineWidth * 1.6; }
      else { ctx.strokeStyle = 'rgba(255,70,120,0.55)'; ctx.lineWidth = c.vineWidth * 2; }
      const m = freshMuzzle(e), vo = m ? { x: x + m.x - ox, y: y + m.y - oy } : null, len = c.range * th;   // side view: from the maw (0.90)
      ctx.beginPath();
      const mg = aimMergeDist(e, e.aimDir);
      for (const dd of [0, Math.min(len, mg)]) { const [qx, qy] = shotOffset(vo, dd, mg); ctx.lineTo(ox + ca * dd + qx, oy + sa * dd + qy); }
      { const [qx, qy] = shotOffset(vo, len, mg); ctx.lineTo(ex + qx, ey + qy); }
      ctx.stroke();
      ctx.restore();
    }
    if ((e.state === 'lash' || e.state === 'retract') && e.vine > 1) {   // the vine itself: thorny, segmented
      const ca = Math.cos(e.aimDir), sa = Math.sin(e.aimDir), ox = x + ca * e.r * 0.6, oy = y + sa * e.r * 0.6, ex = ox + ca * e.vine, ey = oy + sa * e.vine;
      const nx = -sa, ny = ca, pts = [];
      const m = freshMuzzle(e), vo = m ? { x: x + m.x - ox, y: y + m.y - oy } : null;   // side view: out of the maw, easing to mid-body height (0.90)
      for (let i = 0; i <= 8; i++) { const u = i / 8, w = Math.sin(u * 9 + AT * 20) * 3 * (1 - u), [qx, qy] = shotOffset(vo, e.vine * u, aimMergeDist(e, e.aimDir)); pts.push([ox + (ex - ox) * u + nx * w + qx, oy + (ey - oy) * u + ny * w + qy]); }
      limbStroke(ctx, pts, 5, '#3f8a46');
      ctx.fillStyle = '#d7f0b0';
      for (let i = 1; i < 8; i++) { const [px, py] = pts[i], sd = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + nx * sd * 6 - ca * 3, py + ny * sd * 6 - sa * 3); ctx.lineTo(px - ca * 4, py - sa * 4); ctx.fill(); }
      circlePath(ctx, pts[8][0], pts[8][1], 4.5); ctx.fillStyle = '#9fe080'; ctx.fill(); outline(1.5);
    }
    if (e.state === 'bite_w') {
      const k = clamp(e.t / c.biteWindup, 0, 1);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, e.r + c.biteRange * 0.6, e.dir - 1.0, e.dir + 1.0); ctx.closePath();
      ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.14 * k})`; ctx.fill(); ctx.strokeStyle = `rgba(255,60,95,${0.45 + 0.5 * k})`; ctx.lineWidth = 2; ctx.stroke();
    }
    return true;
  }
  return false;
}

// Spore clouds (firePools with kind 'spore'): a lingering green haze with a hostile rim.
function drawSporeCloud(f) {
  const pre = f.t < 0, fade = Math.min(1, (f.life - f.t) / 0.5), grow = pre ? 0 : easeOutCubic(Math.min(1, f.t / 0.25)), sd = f.seed;
  if (!pre) {
    for (let i = 0; i < 7; i++) {
      const a = sd + i * 0.9 + AT * 0.25 * (i % 2 ? 1 : -1), d = f.r * 0.45 * ((i * 13) % 7) / 6;
      const px = f.x + Math.cos(a) * d, py = f.y + Math.sin(a) * d * 0.8, rr = f.r * (0.45 + 0.1 * Math.sin(AT * 1.3 + i)) * grow;
      ctx.beginPath(); ctx.ellipse(px, py, rr, rr * 0.8, 0, 0, TAU);
      ctx.fillStyle = `rgba(150,200,90,${0.13 * fade})`; ctx.fill();
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(f.x, f.y, f.r * 1.1 * grow, '170,255,120', 0.16 * fade);
    ctx.restore();
  }
  ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(AT * 1.5); ctx.setLineDash([6, 8]);
  ctx.strokeStyle = `rgba(255,60,95,${(pre ? 0.4 + 0.4 * Math.sin(AT * 18) ** 2 : 0.55) * fade})`; ctx.lineWidth = 2; circlePath(ctx, 0, 0, f.r); ctx.stroke();
  ctx.restore();
}
