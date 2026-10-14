// =====================================================================================
// §16t PACT ART (0.97.23) — affix marks on foes (ring at the feet, glyphs over the health bar,
// the Warded shield, the Mortar tell), the Pact modifier icons and the Deadline torch.
// =====================================================================================
// One affix glyph centred on (x, y), radius ~s. glow: 0..1 (Mortar flares before a shot).
function drawAffixGlyph(id, x, y, s, glow = 0) {
  const A = AFFIXES[id]; if (!A) return;
  ctx.save(); ctx.translate(x, y);
  circlePath(ctx, 0, 0, s + 3); ctx.fillStyle = 'rgba(8,5,16,0.82)'; ctx.fill();
  ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(${A.rgb},0.75)`; ctx.stroke();
  if (glow > 0) { ctx.globalCompositeOperation = 'lighter'; glowAt(0, 0, s * 3, A.rgb, 0.7 * glow); ctx.globalCompositeOperation = 'source-over'; }
  ctx.strokeStyle = `rgb(${A.rgb})`; ctx.fillStyle = `rgb(${A.rgb})`; ctx.lineWidth = Math.max(1.4, s * 0.22); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (id === 'volatile') {   // a burst
    ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - Math.PI / 2, r = i % 2 ? s * 0.38 : s * 0.85; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
  } else if (id === 'swift') {   // two chevrons
    for (const dy of [-s * 0.3, s * 0.25]) { ctx.beginPath(); ctx.moveTo(-s * 0.55, dy + s * 0.3); ctx.lineTo(0, dy - s * 0.25); ctx.lineTo(s * 0.55, dy + s * 0.3); ctx.stroke(); }
  } else if (id === 'warded') {   // a hexagon shield with a core
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; ctx.lineTo(Math.cos(a) * s * 0.75, Math.sin(a) * s * 0.75); } ctx.closePath(); ctx.stroke();
    circlePath(ctx, 0, 0, s * 0.22); ctx.fill();
  } else if (id === 'mortar') {   // a shot on an arc
    ctx.beginPath(); ctx.arc(0, s * 0.45, s * 0.65, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    circlePath(ctx, s * 0.3, -s * 0.2, s * 0.26); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.55); ctx.lineTo(s * 0.6, s * 0.55); ctx.stroke();
  }
  ctx.restore();
}
function glowAt(x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

// under the body: one ring per affix at the feet (drawn before the body)
function drawAffixGround(e, x, y) {
  const sc = ART_SCALE[e.type] || 1, base = e.r * sc * 1.25;
  ctx.save();
  e.affixes.forEach((id, i) => {
    const A = AFFIXES[id], r = base + i * 6, pulse = 0.55 + 0.25 * Math.sin(AT * 4 + e.id + i);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0, TAU);
    ctx.lineWidth = 2.2; ctx.strokeStyle = `rgba(${A.rgb},${pulse})`; ctx.stroke();
    if (i === 0) { ctx.fillStyle = `rgba(${A.rgb},0.10)`; ctx.fill(); }
  });
  if (e.swiftMult && Math.hypot(e.vx, e.vy) > 40) {   // Swift: speed lines behind the feet
    const a = Math.atan2(e.vy, e.vx), c = Math.cos(a), s = Math.sin(a);
    ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      const ox = x - c * e.r * 1.1 - s * k * 7, oy = y - 3 - s * e.r * 0.5 + c * k * 4;
      ctx.strokeStyle = `rgba(125,255,176,${0.55 - Math.abs(k) * 0.2})`;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox - c * (18 + 6 * (1 - Math.abs(k))), oy - s * 8); ctx.stroke();
    }
  }
  ctx.restore();
}
// over the body: the Warded shield, the glyph row above the health bar, the Mortar tell
function drawAffixFront(e, x, y) {
  const top = sideArtOn(e) ? profileTopY(e, y) : y - e.r;
  if (e.wardMax && e.ward > 0) {
    const f = e.ward / e.wardMax, sc = ART_SCALE[e.type] || 1, cy = (top + y) / 2, ry = (y - top) / 2 + 8, rx = Math.max(e.r * sc * 1.15, ry * 0.62);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(x, cy, rx, ry, 0, 0, TAU);
    ctx.fillStyle = `rgba(143,216,255,${0.06 + 0.10 * f + (e.wardHit > 0 ? 0.18 : 0)})`; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = `rgba(190,235,255,${0.25 + 0.5 * f + (e.wardHit > 0 ? 0.25 : 0)})`; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, cy, rx * 0.8, ry * 0.86, 0, Math.PI * 1.1, Math.PI * 1.45); ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(255,255,255,${0.35 * f + 0.1})`; ctx.stroke();
    ctx.restore();
  }
  const n = e.affixes.length, s = 7, gap = 19, gy = top - 27;
  e.affixes.forEach((id, i) => {
    const gx = x + (i - (n - 1) / 2) * gap;
    const glow = id === 'mortar' && e.mortarCharge > 0 ? 1 : 0;
    drawAffixGlyph(id, gx, gy, s, glow);
  });
  if (e.wardMax) {   // shield bar right under the glyphs
    const w = Math.max(26, e.r * 2), bx = x - w / 2, by = top - 15;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 1, by - 1, w + 2, 4);
    ctx.fillStyle = '#8fd8ff'; ctx.fillRect(bx, by, w * clamp(e.ward / e.wardMax, 0, 1), 2);
  }
  if (e.mortarCharge > 0) {   // the tell: a pink spark rises from the back before the shot
    const k = 1 - e.mortarCharge / CONFIG.pact.affix.mortar.charge;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glowAt(x, top - 6 - k * 10, 14 + 10 * k, '255,122,217', 0.5 + 0.4 * k);
    ctx.restore();
  }
}

// --- Pact modifier icons (Pact screen, Codex, pause) ----------------------------------------
function drawPactIcon(id, x, y, s, on = true) {
  const m = PACT_BY_ID[id]; if (!m) return;
  ctx.save(); ctx.translate(x, y);
  const col = on ? `rgb(${m.rgb})` : 'rgba(200,190,230,0.35)';
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(1.5, s * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (id === 'hardHits') {   // a blade striking down onto a mark
    ctx.beginPath(); ctx.moveTo(-s * 0.55, -s * 0.75); ctx.lineTo(s * 0.25, s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.75, -s * 0.35); ctx.lineTo(-s * 0.15, -s * 0.95); ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.55; ctx.beginPath(); ctx.moveTo(s * 0.35 + Math.cos(a) * s * 0.2, s * 0.2 + Math.sin(a) * s * 0.2); ctx.lineTo(s * 0.35 + Math.cos(a) * s * 0.6, s * 0.2 + Math.sin(a) * s * 0.6); ctx.stroke(); }
  } else if (id === 'relentless') {   // fast-forward
    for (const ox of [-s * 0.55, s * 0.05]) { ctx.beginPath(); ctx.moveTo(ox, -s * 0.6); ctx.lineTo(ox + s * 0.6, 0); ctx.lineTo(ox, s * 0.6); ctx.closePath(); ctx.fill(); }
  } else if (id === 'horde') {   // a crowd of heads
    for (const [ox, oy, r] of [[-s * 0.5, s * 0.15, 0.3], [s * 0.5, s * 0.15, 0.3], [0, -s * 0.15, 0.36]]) {
      circlePath(ctx, ox, oy - s * 0.2, s * r * 0.75); ctx.fill();
      ctx.beginPath(); ctx.arc(ox, oy + s * 0.55, s * r * 1.15, Math.PI, TAU); ctx.fill();
    }
  } else if (id === 'anointed') {   // a crown
    ctx.beginPath(); ctx.moveTo(-s * 0.75, s * 0.45); ctx.lineTo(-s * 0.75, -s * 0.35); ctx.lineTo(-s * 0.35, s * 0.05); ctx.lineTo(0, -s * 0.6); ctx.lineTo(s * 0.35, s * 0.05); ctx.lineTo(s * 0.75, -s * 0.35); ctx.lineTo(s * 0.75, s * 0.45); ctx.closePath(); ctx.fill();
  } else if (id === 'drought') {   // a crossed-out drop
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.bezierCurveTo(s * 0.65, -s * 0.05, s * 0.55, s * 0.7, 0, s * 0.7); ctx.bezierCurveTo(-s * 0.55, s * 0.7, -s * 0.65, -s * 0.05, 0, -s * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.8); ctx.lineTo(s * 0.8, -s * 0.8); ctx.stroke();
  } else if (id === 'scarce') {   // a gift with a bar across
    ctx.strokeRect(-s * 0.65, -s * 0.25, s * 1.3, s * 0.95); ctx.beginPath(); ctx.moveTo(0, -s * 0.25); ctx.lineTo(0, s * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-s * 0.25, -s * 0.45, s * 0.25, s * 0.16, 0.4, 0, TAU); ctx.ellipse(s * 0.25, -s * 0.45, s * 0.25, s * 0.16, -0.4, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.85, s * 0.85); ctx.lineTo(s * 0.85, -s * 0.85); ctx.stroke();
  } else if (id === 'deadline') {   // a torch
    drawTorchGlyph(0, 0, s, 1, on);
  } else if (id === 'lords') {   // a horned crown
    ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.55); ctx.lineTo(-s * 0.55, -s * 0.05); ctx.lineTo(0, s * 0.2); ctx.lineTo(s * 0.55, -s * 0.05); ctx.lineTo(s * 0.55, s * 0.55); ctx.closePath(); ctx.fill();
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * s * 0.45, -s * 0.05); ctx.quadraticCurveTo(k * s * 0.95, -s * 0.35, k * s * 0.7, -s * 0.9); ctx.stroke(); }
  }
  ctx.restore();
}
// the Deadline torch; f = fuel left 0..1 (the flame shrinks)
function drawTorchGlyph(x, y, s, f, on = true) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = on ? '#b98a5a' : 'rgba(200,190,230,0.35)'; ctx.lineWidth = Math.max(2, s * 0.2); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.12, s * 0.85); ctx.lineTo(s * 0.12, -s * 0.05); ctx.stroke();
  if (f > 0) {
    const h = s * (0.35 + 0.55 * f), w = s * (0.22 + 0.2 * f), fl = Math.sin(AT * 11) * s * 0.05;
    ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 0.05); ctx.quadraticCurveTo(s * 0.12 + w, -s * 0.05 - h * 0.45, s * 0.12 + fl, -s * 0.05 - h); ctx.quadraticCurveTo(s * 0.12 - w, -s * 0.05 - h * 0.45, s * 0.12, -s * 0.05);
    ctx.fillStyle = on ? (f < 0.15 ? '#ff5a4a' : '#ffc56b') : 'rgba(200,190,230,0.35)'; ctx.fill();
  } else { ctx.fillStyle = 'rgba(160,160,170,0.6)'; circlePath(ctx, s * 0.12, -s * 0.12, s * 0.12); ctx.fill(); }
  ctx.restore();
}
