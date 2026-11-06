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
  g.strokeStyle = color === '#3aa6cc' && SLEEVE ? SLEEVE : color; g.lineWidth = w; g.stroke();   // 0.97.81: the class look's sleeve (16u)
}
let ART_DETAIL = true;   // fine details are skipped when the screen is crowded
function outline(w = 2) { ctx.lineWidth = w; ctx.strokeStyle = COLORS.outline; ctx.stroke(); }
function hitSquash(e, amount = 1) { // short squash & stretch when hit
  const k = e.flash > 0 ? e.flash / CONFIG.feel.enemyFlash * amount : 0;
  if (k > 0) ctx.scale(1 - 0.14 * k, 1 + 0.12 * k);
}

// --- player (0.97.81): the class look, one figure for the run and the hub card (16u) -----------
function drawPlayer(p, x, y) { drawLookPlayer(p, x, y); if (G.tal) drawTalentOver(p, x, y); }   // 0.97.87: talent tells over the figure (16w)

