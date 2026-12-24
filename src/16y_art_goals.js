// =====================================================================================
// §16y ROOM GOALS, drawing (experiment, HD-101; rules in 13g): the totem (a stake with skulls), its circle and the bolts to the rifts it opens,
// the commander's crown and circle, the marks on the foes inside it. Reads G.goal, changes nothing.
// =====================================================================================
const GOAL_RGB = '190,120,255', CHIEF_RGB = '255,90,80';
const GOAL_BONE = [[0, '#8f8570'], [0.35, '#efe6cc'], [1, '#6d6450']], GOAL_WOOD = [[0, '#33261d'], [0.35, '#7d6045'], [1, '#2a1d16']], GOAL_GOLD = [[0, '#a8701c'], [0.4, '#ffe08a'], [1, '#a8701c']];
function goalPoly(pts, fill, lw = 2) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); }
function goalLine(pts, layers, g = ctx) { g.lineCap = g.lineJoin = 'round'; for (const [w, c] of layers) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }
function goalAdd(f) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); }
function goalSkull(x, y, s, on) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-s, -s * 0.1); ctx.bezierCurveTo(-s * 1.05, -s * 1.15, s * 1.05, -s * 1.15, s, -s * 0.1); ctx.lineTo(s * 0.62, s * 0.42); ctx.lineTo(s * 0.5, s * 0.95); ctx.lineTo(-s * 0.5, s * 0.95); ctx.lineTo(-s * 0.62, s * 0.42); ctx.closePath(); ctx.fillStyle = ventGradX(-s, s, GOAL_BONE); ctx.fill(); outline(2.2);
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * s * 0.42, 0, s * 0.27, s * 0.31, 0, 0, TAU); ctx.fillStyle = '#120a1c'; ctx.fill(); ctx.globalAlpha = 0.35 + 0.65 * on; circlePath(ctx, k * s * 0.42, 0, s * (0.08 + 0.08 * on)); ctx.fillStyle = `rgb(${GOAL_RGB})`; ctx.fill(); ctx.globalAlpha = 1; }
  goalPoly([[0, s * 0.28], [-s * 0.13, s * 0.52], [s * 0.13, s * 0.52]], '#120a1c', 0); ctx.lineWidth = 1.4; ctx.strokeStyle = '#3a3226'; ctx.beginPath(); for (const k of [-0.25, 0, 0.25]) { ctx.moveTo(k * s, s * 0.68); ctx.lineTo(k * s, s * 0.93); } ctx.stroke(); ctx.restore();
  goalAdd(() => { for (const k of [-1, 1]) glow(x + k * s * 0.42, y, s * (0.4 + 0.7 * on), GOAL_RGB, 0.3 + 0.6 * on); });
}
PROFILE_TOP.totem = -7.6;
PROFILE_ART.totem = function (e) {   // origin = its foot on the floor
  const g = G.goal, warn = g && !g.down ? clamp(1 - g.cd / 0.9, 0, 1) : 0, on = Math.max(warn, g ? g.cast : 0), rag = i => Math.sin(AT * 1.7 + i) * 3;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(5, 2, 34, 10, 0, 0, TAU); ctx.fill();
  if (warn > 0) ctx.translate(Math.sin(AT * 70) * warn * 1.4, 0);
  for (const [x, a] of [[-20, -0.35], [19, 0.3], [-8, -0.1], [9, 0.12]]) { ctx.save(); ctx.translate(x, 0); ctx.rotate(a); ventBox(-3.5, -26, 7, 28, ventGradX(-4, 4, GOAL_WOOD), 2); ctx.restore(); }
  ventBox(-6.5, -128, 13, 128, ventGradX(-7, 7, GOAL_WOOD), 2.4); ventBox(-27, -76, 54, 8, vGrad(-76, -68, GOAL_WOOD), 2.2);
  for (const k of [-1, 1]) { const w = rag(k) * 0.4; goalLine([[k * 24, -70], [k * 25 + w, -58]], [[2.4, '#1a120c']]); goalSkull(k * 25 + w, -48, 8.5, on); goalPoly([[k * 6, -104], [k * 19, -98], [k * 15 + rag(k), -84], [k * 20 + rag(k + 1), -74], [k * 7, -80]], k < 0 ? '#5a2f5e' : '#6e3a70'); }
  for (const yy of [-40, -92]) for (let i = 0; i < 3; i++) goalLine([[-7, yy + i * 4], [7, yy - 3 + i * 4]], [[3.4, COLORS.outline], [2, '#c9b48a']]);
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 9, -128); ctx.bezierCurveTo(k * 32, -128, k * 36, -146, k * 27, -160); ctx.bezierCurveTo(k * 26, -142, k * 18, -137, k * 8, -138); ctx.closePath(); ctx.fillStyle = ventGradX(-34, 34, GOAL_BONE); ctx.fill(); outline(2.2); }
  goalSkull(0, -124, 16, on);
};
function goalRing(x, y, r, rgb, a, fill, dash) {   // clipped to the floor: the wall is not part of it
  ctx.save(); ctx.beginPath(); ctx.rect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0); ctx.clip();
  circlePath(ctx, x, y, r); ctx.fillStyle = `rgba(${rgb},${fill})`; ctx.fill();
  if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = -AT * 14; }
  ctx.lineWidth = 2.6; ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.stroke(); ctx.restore();
}
function drawGoalGround(alpha) {
  const g = G.goal, f = goalFoe(), Q = CONFIG.roomGoals, p = G.player; if (!f || !p) return;
  const x = ix(f, alpha), y = iy(f, alpha);
  if (g.kind === 'totem') { const inside = dist2(p.x, p.y, x, y) < Q.totem.ring ** 2; goalRing(x, y, Q.totem.ring, GOAL_RGB, inside ? 0.7 : 0.85, (inside ? 0.05 : 0.12) + g.veilT * 0.5, inside ? [10, 8] : null); return; }
  goalRing(x, y, Q.hunt.ring, CHIEF_RGB, 0.75, 0.08, [14, 9]);
  for (const e of G.enemies) if (e.led && !e.dead) goalAdd(() => glow(ix(e, alpha), iy(e, alpha) + 4, e.r * 2.4, CHIEF_RGB, 0.5));
}
function drawGoalOver(alpha) {
  const g = G.goal, f = goalFoe(); if (!f) return;
  if (g.kind === 'totem') { if (g.cast > 0) drawTotemBolts(f, g.cast); return; }
  const x = ix(f, alpha), fy = iy(f, alpha), y = profileTopY(f, fy) - 20 + Math.sin(AT * 3) * 2;
  ctx.save(); ctx.translate(x, y); goalPoly([[-13, -5], [-13, -17], [-6.5, -10], [0, -20], [6.5, -10], [13, -17], [13, -5]], ventGradX(-13, 13, GOAL_GOLD), 2.2); ctx.restore();
  goalAdd(() => glow(x, y - 10, 26, '255,205,110', 0.45));
  for (const e of G.enemies) {   // chevrons = hits harder, the shell = takes less
    if (!e.led || e.dead) continue;
    const ex = ix(e, alpha), ey = iy(e, alpha), top = profileTopY(e, ey), ty = top - 16;
    for (const k of [0, 1]) goalLine([[ex - 7, ty - k * 6], [ex, ty - 6 - k * 6], [ex + 7, ty - k * 6]], [[4.6, COLORS.outline], [2.4, '#ff8a78']]);
    ctx.save(); circlePath(ctx, ex, (top + ey + e.r * 0.8) / 2, (ey - top) * 0.62 + 6); ctx.fillStyle = `rgba(${CHIEF_RGB},0.10)`; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${CHIEF_RGB},0.65)`; ctx.stroke(); ctx.restore();
  }
}
function drawTotemBolts(t, k) {   // from its skull to every rift it opens
  const x0 = t.x, y0 = t.y - 124, f = Math.floor(AT * 18);
  for (const s of G.spawns) {
    if (!(s.t > 0)) continue;
    const P = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12, b = Math.sin(Math.PI * u), j = (ventNoise(f + i * 7 + s.x) - 0.5) * 12 * b; P.push([lerp(x0, s.x, u) + j, lerp(y0, s.y, u) - 40 * b + j]); }
    goalAdd(() => goalLine(P, [[8, `rgba(${GOAL_RGB},${0.18 * k})`], [2.4, `rgba(${GOAL_RGB},${0.8 * k})`]]));
  }
}
