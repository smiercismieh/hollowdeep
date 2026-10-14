function drawStatusGround(e, x, y) {
  if (!e.slow || e.airborne) return;
  const k = Math.min(1, e.slow.t / 0.4), R = e.r * 1.35;
  if (sideArtOn(e)) y += e.r * 0.35;   // frost patch under the feet
  ctx.save(); ctx.globalAlpha = 0.55 * k;
  drawRadial('frost', FROST_STOPS, x, y + e.r * 0.45, R, R * 0.5, 1);
  if (!ART_DETAIL) { ctx.restore(); return; }
  ctx.strokeStyle = 'rgba(225,248,255,0.55)'; ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {   // little frost cracks radiating out
    const a = i * TAU / 6 + e.id, r0 = R * 0.45, r1 = R * (0.8 + 0.15 * Math.sin(e.id * 3 + i));
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + e.r * 0.45 + Math.sin(a) * r0 * 0.5); ctx.lineTo(x + Math.cos(a + 0.12) * r1, y + e.r * 0.45 + Math.sin(a + 0.12) * r1 * 0.5); ctx.stroke();
  }
  ctx.restore();
}
// Burning: a crown of short flame tongues rooted on the upper rim of the silhouette, drawn
// before the body so they lick up from behind it. Count scales with size, height is capped,
// so a big foe burns with more flames rather than with giant ones.
function drawStatusBack(e, x0, y0) {
  if (!e.burn) return;
  if (sideArtOn(e)) {   // side view: flames rooted on the real top edge of the body, licking upward
    const k = Math.min(1, e.burn.t / 0.4), c = bodySilhouette(e).cols;
    if (c.length < 4) return;
    const w = c[c.length - 1].x - c[0].x, n = clamp(Math.round(w / 7), 4, 12), hMax = Math.min(36, 18 + w * 0.15);
    silhouetteRoots(e, n, 0.12).forEach((q, i) => {
      const fl = 0.7 + 0.3 * Math.sin(AT * (12 + (i % 3) * 3.1) + e.id + i * 1.7) * Math.sin(AT * 5.3 + i);
      const h = hMax * (0.7 + 0.3 * Math.sin(e.id + i * 2.9)) * fl * k;
      drawFlame(x0 + q.x, y0 + q.y + h * 0.3, h * 0.62, h, q.nx * 0.5 + Math.sin(AT * 4 + i + e.id) * 0.12, (i + e.id) & 1, 0.9);
    });
    return;
  }
  const F = statusFrame(e, x0, y0), x = F.x, y = F.y, r = F.r, k = Math.min(1, e.burn.t / 0.4);
  const n = clamp(Math.round(r / 4.5), 4, 11), hMax = Math.min(36, 14 + r * 0.8), rim = e.def.boss ? 1.1 : 0.95;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, a = -Math.PI * (0.06 + 0.88 * u) + Math.sin(e.id * 3.7 + i * 1.9) * 0.08;
    const rx = x + Math.cos(a) * r * rim, ry = y + Math.sin(a) * r * rim * 0.85;
    const fl = 0.7 + 0.3 * Math.sin(AT * (12 + (i % 3) * 3.1) + e.id + i * 1.7) * Math.sin(AT * 5.3 + i);
    const h = hMax * (0.75 + 0.25 * Math.sin(e.id + i * 2.9)) * fl * k;
    drawFlame(rx, ry, h * 0.62, h, Math.cos(a) * 0.35 + Math.sin(AT * 4 + i + e.id) * 0.12, (i + e.id) & 1, 0.9);
  }
}
// Status dressing drawn over the body: ice crystals clinging to the silhouette, flames on top.
function drawStatusFx(e, x0, y0) {
  const F = statusFrame(e, x0, y0), x = F.x, y = F.y, r = F.r;
  if (sideArtOn(e) && (e.slow || e.burn)) { drawStatusFxSide(e, x0, y0, F); return; }
  if (e.slow) {
    const k = Math.min(1, e.slow.t / 0.4), n = e.r > 30 ? 7 : 5;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * 0.95 + (i / (n - 1)) * Math.PI * 1.25 + Math.sin(e.id * 7.1 + i) * 0.15;
      const len = (4 + 3 * ((e.id * 13 + i * 7) % 3)) * k * (r > 30 ? 1.4 : 1);
      const bx = x + Math.cos(a) * r * 0.82, by = y + Math.sin(a) * r * 0.72;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-2, -3.2); ctx.lineTo(len * 0.55, -2.4); ctx.lineTo(len, 0); ctx.lineTo(len * 0.55, 2.4); ctx.lineTo(-2, 3.2); ctx.closePath();
      ctx.fillStyle = 'rgba(236,252,255,0.95)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#3f8fc4'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -0.8); ctx.lineTo(len * 0.7, 0); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
      ctx.restore();
    }
    const tw = Math.sin(AT * 6 + e.id * 2);   // occasional glint
    if (tw > 0.85) {
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(230,250,255,${(tw - 0.85) * 6})`; ctx.lineWidth = 1.2;
      const gx = x - r * 0.4, gy = y - r * 0.55, gs = 5;
      ctx.beginPath(); ctx.moveTo(gx - gs, gy); ctx.lineTo(gx + gs, gy); ctx.moveTo(gx, gy - gs); ctx.lineTo(gx, gy + gs); ctx.stroke();
    }
    ctx.restore();
  }
  if (e.burn) {   // crown of flames is behind the body (drawStatusBack); in front: heat glow + small additive licks
    const k = Math.min(1, e.burn.t / 0.4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(x, y - r * 0.2, r * 1.6, '255,110,35', (0.22 + 0.08 * Math.sin(AT * 14 + e.id)) * k);
    const m = clamp(Math.round(r / 8), 2, 6), hs = Math.min(18, 7 + r * 0.22);
    for (let i = 0; i < m; i++) {
      const a = e.id * 2.4 + i * 2.39996, d = r * 0.55 * Math.sqrt((i + 0.5) / m);   // golden-angle scatter over the body
      const fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d * 0.8 + hs * 0.3;
      const fl = 0.65 + 0.35 * Math.sin(AT * (14 + i * 2.3) + e.id + i);
      drawFlame(fx, fy, hs * 0.6, hs * fl * k, Math.sin(AT * 5 + i) * 0.15, (i + e.id) & 1, 0.55);
    }
    ctx.restore();
  }
}


// Side view (0.90): ice crystals grow out of the head and shoulders along the real outline; burning
// bodies get small flames licking over the upper body and a heat glow. Shapes follow bodySilhouette.
function drawStatusFxSide(e, x0, y0, F) {
  const c = bodySilhouette(e).cols;
  if (c.length < 4) return;
  const w = c[c.length - 1].x - c[0].x;
  if (e.slow) {
    const k = Math.min(1, e.slow.t / 0.4), n = clamp(Math.round(w / 8), 4, 9);
    silhouetteRoots(e, n, 0.08).forEach((q, i) => {
      const len = (5 + 3 * ((e.id * 13 + i * 7) % 3)) * k * (w > 60 ? 1.35 : 1);
      const a = Math.atan2(q.ny, q.nx) + Math.sin(e.id * 7.1 + i) * 0.35;
      ctx.save(); ctx.translate(x0 + q.x, y0 + q.y + 1.5); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-1.5, -2.8); ctx.lineTo(len * 0.55, -2.1); ctx.lineTo(len, 0); ctx.lineTo(len * 0.55, 2.1); ctx.lineTo(-1.5, 2.8); ctx.closePath();
      ctx.fillStyle = 'rgba(236,252,255,0.95)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#3f8fc4'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -0.7); ctx.lineTo(len * 0.7, 0); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
      ctx.restore();
    });
    const tw = Math.sin(AT * 6 + e.id * 2);   // occasional glint on the rime
    if (tw > 0.85) {
      const q = c[Math.floor(c.length * 0.4)], gx = x0 + q.x, gy = y0 + q.top + (q.bot - q.top) * 0.25, gs = 5;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(230,250,255,${(tw - 0.85) * 6})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gx - gs, gy); ctx.lineTo(gx + gs, gy); ctx.moveTo(gx, gy - gs); ctx.lineTo(gx, gy + gs); ctx.stroke(); ctx.restore();
    }
  }
  if (e.burn) {
    const k = Math.min(1, e.burn.t / 0.4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(F.x, F.y, F.r * 1.4, '255,110,35', (0.2 + 0.08 * Math.sin(AT * 14 + e.id)) * k);
    const m = clamp(Math.round(w / 14), 2, 6), hs = Math.min(16, 7 + w * 0.08);
    for (let i = 0; i < m; i++) {   // small licks over the upper body, between the top edge and the middle
      const q = c[Math.floor(lerp(c.length * 0.15, c.length * 0.85, (i + 0.5) / m))], v = 0.15 + 0.3 * (((e.id * 7 + i * 3) % 5) / 5);
      const fl = 0.65 + 0.35 * Math.sin(AT * (14 + i * 2.3) + e.id + i);
      drawFlame(x0 + q.x, y0 + q.top + (q.bot - q.top) * v + hs * 0.4, hs * 0.6, hs * fl * k, Math.sin(AT * 5 + i) * 0.15, (i + e.id) & 1, 0.55);
    }
    ctx.restore();
  }
}
