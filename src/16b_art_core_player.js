// --- character art helpers ------------------------------------------------------------
// Characters are drawn from the side (16k-16s): +x = forward, origin = the ground point.
// Closed (or open) Catmull-Rom spline through points -> organic outlines instead of circles.
function smoothShape(g, pts, closed = true) {
  const n = pts.length;
  const P = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) g.closePath();
}
function radialPts(n, fn, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) { const th = i / n * TAU + rot, rr = fn(th, i); pts.push([Math.cos(th) * rr, Math.sin(th) * rr]); }
  return pts;
}
// Tapered ribbon along a centre line (cloth tatters, tails, hoods).
function ribbonPath(g, pts, w0, w1) {
  const n = pts.length, Lp = [], Rp = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const w = lerp(w0, w1, i / (n - 1)) / 2;
    Lp.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); Rp.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  smoothShape(g, Lp.concat(Rp.reverse()), true);
}
// Jointed limb: dark outline stroke under a coloured stroke.
function limbStroke(g, pts, w, color, outline = COLORS.outline) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.strokeStyle = outline; g.lineWidth = w + 3; g.stroke();
  g.strokeStyle = color; g.lineWidth = w; g.stroke();
}
let ART_DETAIL = true;   // fine details are skipped when the screen is crowded
function outline(w = 2) { ctx.lineWidth = w; ctx.strokeStyle = COLORS.outline; ctx.stroke(); }
function hitSquash(e, amount = 1) { // short squash & stretch when hit
  const k = e.flash > 0 ? e.flash / CONFIG.feel.enemyFlash * amount : 0;
  if (k > 0) ctx.scale(1 - 0.14 * k, 1 + 0.12 * k);
}

// --- player: the wraith --------------------------------------------------------------
function drawPlayer(p, x, y) {
  const a = p.aim, r = p.r, t = AT;
  ctx.save();
  if (p.hurtT > 0 && Math.floor(p.hurtT * 18) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.globalCompositeOperation = 'lighter';
  glow(x, y, 56, '90,230,255', p.invulnT > 0 ? 0.42 : 0.22);
  if (p.hidden > 0) { ctx.globalAlpha *= 0.5; ctx.filter = 'brightness(0.35)'; }   // 0.97.65: the rogue's shadow (dark, see-through)
  if (G.weapon === 'blade' && ((p.atk && CONFIG.blade.swingArmor < 1 && G.variant !== 'rogue' && G.variant !== 'maul') || (G.variant === 'maul' && p.maul))) {   // 0.97.66: the Maul's rim shows its armour while winding   // 0.97.52: the swing armour reads as a pale rim at the feet and a white glow
    glow(x, y - 16, 34, '235,245,255', 0.28);
    ctx.beginPath(); ctx.ellipse(x, y + 2, r + 10, (r + 10) * 0.42, 0, 0, TAU); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(235,245,255,0.75)'; ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  const vx = p.dash ? p.dash.dx * 600 : p.vx, vy = p.dash ? p.dash.dy * 600 : p.vy;
  const sp = Math.hypot(vx, vy);
  drawWraithProfile(p, x, y, vx, vy, sp);   // side view (16k); the sword / staff is drawn in the hand there
  // drifting motes
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const oa = t * 1.3 + i * TAU / 3; glow(x + Math.cos(oa) * r * 1.7, y + Math.sin(oa) * r * 1.2 - 3, 4, '150,245,255', 0.7); }
  ctx.globalCompositeOperation = 'source-over';
  if (G.weapon === 'bow') drawBow(p, x, y);
  ctx.restore();
}

