// =====================================================================================
// §16o STAFF ART (0.96) — the Staff's bolts (the Occultist's weapons are drawn by the rig, 16v, since 0.97.83), the rune on the floor, the rune
// preview at the cursor and the HUD glyph. Player magic is violet: never the red / orange /
// green of enemy telegraphs, so a rune can't be mistaken for a threat.
// =====================================================================================
const STAFF_RGB = '190,140,255';

// The staff itself, in a frame where +x runs from the butt (0) to the head (L). k = glow 0..1.
function drawStaffShape(L, k, full, t = AT) {
  const w = Math.max(2.6, L * 0.06);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // shaft: dark wood, one slight kink so it reads as a branch, not a pole
  const shaft = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.4, -w * 0.5, L * 0.78, 0); };
  shaft(); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = w + 2.4; ctx.stroke();
  const g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#8a6448'); g.addColorStop(0.5, '#5a3d2c'); g.addColorStop(1, '#2e1f19');
  shaft(); ctx.strokeStyle = g; ctx.lineWidth = w; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,225,190,0.25)'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(L * 0.05, -w * 0.28); ctx.quadraticCurveTo(L * 0.4, -w * 0.8, L * 0.74, -w * 0.3); ctx.stroke();
  // silver bands and the butt cap
  for (const u of [0.02, 0.5, 0.74]) {
    const y = u === 0.5 ? -w * 0.25 : 0;
    ctx.fillStyle = '#d8deec'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.rect(L * u - 1.6, y - w * 0.72, 3.2, w * 1.44); ctx.fill(); ctx.stroke();
  }
  // crown: two prongs curling round the crystal
  const cx = L * 0.89;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(L * 0.76, s * w * 0.3);
    ctx.bezierCurveTo(L * 0.8, s * w * 1.9, L * 0.9, s * w * 2.0, L * 0.97, s * w * 0.9);
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = '#c9d0e2'; ctx.lineWidth = 1.7; ctx.stroke();
  }
  // glow, then the crystal (two-tone facets), then a highlight
  ctx.globalCompositeOperation = 'lighter';
  glow(cx, 0, L * (0.16 + 0.14 * k) + (full ? 4 + 2 * Math.sin(t * 10) : 0), full ? '235,215,255' : STAFF_RGB, 0.35 + 0.55 * k + (full ? 0.2 : 0));
  ctx.globalCompositeOperation = 'source-over';
  const h = L * 0.085, cw = w * 1.15;
  ctx.beginPath(); ctx.moveTo(cx - h, 0); ctx.lineTo(cx, -cw); ctx.lineTo(cx + h * 1.15, 0); ctx.lineTo(cx, cw); ctx.closePath();
  ctx.fillStyle = '#7d4fd6'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - h, 0); ctx.lineTo(cx, -cw); ctx.lineTo(cx + h * 1.15, 0); ctx.closePath();
  ctx.fillStyle = k > 0.5 || full ? '#efe2ff' : '#c6a6ff'; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(cx - h * 0.2, -cw * 0.35, 1.1, 0, TAU); ctx.fill();
  ctx.restore();
}

// 0.97.83 (HD-071): the staff in the hand, its pose and the old blend (staffBlend, which eased on AT and wrote p.staffAT / staffFire / staffCast)
// moved to the rig (16v, rigOccult). drawStaffShape stays for the hub's weapon art.

// --- bolts ------------------------------------------------------------------------------------
function drawBolt(a, alpha) {
  const [vx0, vy0] = playerShotOffset(a), x = ix(a, alpha) + vx0, y = iy(a, alpha) + vy0, sp = Math.hypot(a.vx, a.vy) || 1, ux = a.vx / sp, uy = a.vy / sp;
  const T = Math.min(26, a.age * sp);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const tg = ctx.createLinearGradient(x, y, x - ux * T, y - uy * T);
  tg.addColorStop(0, 'rgba(215,180,255,0.85)'); tg.addColorStop(1, 'rgba(150,100,255,0)');
  ctx.strokeStyle = tg; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * T, y - uy * T); ctx.stroke();
  glow(x, y, 13, STAFF_RGB, 0.6);
  ctx.globalCompositeOperation = 'source-over';
  circlePath(ctx, x, y, 3.6); ctx.fillStyle = '#f6eeff'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(110,60,210,0.9)'; ctx.stroke();
  // a little four-point sparkle turning on the head
  const q = a.seed + a.age * 18, k = 6;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1;
  ctx.beginPath(); for (let i = 0; i < 2; i++) { const c = Math.cos(q + i * Math.PI / 2) * k, s = Math.sin(q + i * Math.PI / 2) * k; ctx.moveTo(x - c, y - s); ctx.lineTo(x + c, y + s); } ctx.stroke();
  ctx.restore();
}

// --- runes on the floor: the disc fills from the centre until it erupts -----------------------
function drawRunes() {
  if (!G.runes || !G.runes.length) return;
  for (const u of G.runes) {
    const k = clamp(u.t / u.delay, 0, 1), R = u.r, x = u.x, y = u.y, late = k > 0.8 ? (k - 0.8) / 0.2 : 0;
    const spin = AT * 1.6 + u.seed, rgb = u.full ? '235,215,255' : STAFF_RGB;
    ctx.save();
    circlePath(ctx, x, y, R); ctx.fillStyle = `rgba(120,70,230,${0.1 + 0.08 * k})`; ctx.fill();
    circlePath(ctx, x, y, R * easeOut2(k)); ctx.fillStyle = `rgba(${rgb},${0.14 + 0.16 * k + 0.2 * late})`; ctx.fill();
    ctx.lineCap = 'round';
    circlePath(ctx, x, y, R); ctx.lineWidth = 2.6 + 1.5 * late; ctx.strokeStyle = `rgba(${rgb},${0.7 + 0.3 * late})`; ctx.stroke();
    if (u.full) { ctx.setLineDash([6, 7]); ctx.lineDashOffset = -AT * 30; circlePath(ctx, x, y, R + 6); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(235,215,255,0.6)'; ctx.stroke(); ctx.setLineDash([]); }
    // inner ring with ticks, turning
    ctx.translate(x, y);
    ctx.save(); ctx.rotate(spin);
    ctx.beginPath(); ctx.arc(0, 0, R * 0.64, 0, TAU); ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(${rgb},0.55)`; ctx.stroke();
    for (let i = 0; i < 12; i++) { const q = i * TAU / 12, a0 = R * (i % 3 ? 0.58 : 0.52); ctx.beginPath(); ctx.moveTo(Math.cos(q) * a0, Math.sin(q) * a0); ctx.lineTo(Math.cos(q) * R * 0.64, Math.sin(q) * R * 0.64); ctx.stroke(); }
    ctx.restore();
    // the sigil: a triangle turning the other way; a full rune adds an inner circle, spokes and studs
    ctx.save(); ctx.rotate(-spin * 0.7);
    ctx.lineWidth = 1.8; ctx.strokeStyle = `rgba(${rgb},${0.6 + 0.4 * k})`; ctx.lineJoin = 'round';
    const T = R * 0.46;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) { const q = -Math.PI / 2 + i * TAU / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(q) * T, Math.sin(q) * T); }
    ctx.closePath(); ctx.stroke();
    if (u.full) {
      ctx.beginPath(); ctx.arc(0, 0, T * 0.5, 0, TAU); ctx.stroke();
      ctx.beginPath(); for (let i = 0; i < 3; i++) { const q = Math.PI / 2 + i * TAU / 3; ctx.moveTo(Math.cos(q) * T * 0.5, Math.sin(q) * T * 0.5); ctx.lineTo(Math.cos(q) * T * 1.25, Math.sin(q) * T * 1.25); } ctx.stroke();
      ctx.fillStyle = `rgba(${rgb},0.9)`;
      for (let i = 0; i < 3; i++) { const q = -Math.PI / 2 + i * TAU / 3; ctx.beginPath(); ctx.arc(Math.cos(q) * T, Math.sin(q) * T, 2.6, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter';
    glow(0, 0, R * (0.35 + 0.4 * k), rgb, 0.25 + 0.45 * k);
    ctx.restore();
    depthCircle(x, y, R, rgb, k);
  }
}
// Where the rune would land, while it is ready: a faint dashed ring of its current size.
function drawRunePreview() {
  const p = G.player;
  if (G.weapon !== 'staff' || !p || p.dead || G.state !== 'play' || p.specialCd > 0 || G.bot) return;
  const at = runeSpot(p, Input.mouseX, Input.mouseY), rs = runeStats(p.staff ? p.staff.charge : 0);
  ctx.save(); ctx.setLineDash([5, 8]); ctx.lineDashOffset = -AT * 12;
  circlePath(ctx, at.x, at.y, rs.r); ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(${rs.full ? '235,215,255' : STAFF_RGB},${rs.full ? 0.4 : 0.24})`; ctx.stroke();
  ctx.setLineDash([]); ctx.restore();
}

// --- HUD: the special ring glyph and the Charge arc ----------------------------------------
function drawStaffHudGlyph() {   // in the ring's frame, centred, stroke style already set
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 3; i++) { const q = -Math.PI / 2 + i * TAU / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(q) * 11, Math.sin(q) * 11); } ctx.closePath(); ctx.stroke();
}
function drawStaffChargeArc(p, cx, cy, r) {
  const W = CONFIG.staff, c = p.staff ? p.staff.charge : 0, k = c / W.chargeMax, full = c >= W.chargeMax;
  ctx.save(); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r + 4.5, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,80,200,0.25)'; ctx.stroke();
  if (k > 0) {
    ctx.beginPath(); ctx.arc(cx, cy, r + 4.5, -Math.PI / 2, -Math.PI / 2 + TAU * k);
    ctx.lineWidth = 3; ctx.strokeStyle = full ? `rgba(240,225,255,${0.8 + 0.2 * Math.sin(AT * 8)})` : `rgb(${STAFF_RGB})`; ctx.stroke();
  }
  if (full) { ctx.globalCompositeOperation = 'lighter'; glow(cx, cy, r + 14, STAFF_RGB, 0.3 + 0.12 * Math.sin(AT * 8)); }
  ctx.restore();
}
