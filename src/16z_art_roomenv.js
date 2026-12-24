// =====================================================================================
// §16z ROOM ENVIRONMENT of the Crypt and the Vault, and the risk doors' marks: drawing (experiment, HD-100; rules in 13h, 13i).
// The brambles never move, so they are part of the static layer. The current is redrawn every frame only while the water runs.
// =====================================================================================
function drawBrambles(g) {   // static layer (16a)
  for (const t of G.arena.thorns) {
    const q = thornRect(t), D = q.w, len = q.h, R = mulberry32((q.x * 3 + q.y) >>> 0), east = t[0] === 'e';
    const at = (u, v) => [east ? q.x + D + 12 - v * (D + 12) : q.x - 12 + v * (D + 12), q.y + u * len];
    const poly = (pts, fill, lw) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = COLORS.outline; g.lineJoin = 'round'; g.stroke(); };
    g.save(); g.fillStyle = 'rgba(0,0,0,0.35)';
    for (let u = 0; u <= 1; u += 26 / len) { const [x, y] = at(u, 0.75); g.beginPath(); g.ellipse(x, y + 5, 20, 12, 0, 0, TAU); g.fill(); }
    const ph = [R() * 6, R() * 6, R() * 6];
    for (let k = 0; k < 3; k++) {   // three canes, each with its own rhythm
      const pts = [];
      for (let u = 0; u <= 1.001; u += 9 / len) {
        const e = Math.min(1, Math.min(u, 1 - u) * len / 40), s = u * len;
        pts.push(at(clamp(u, 0, 1), ([0.3, 0.52, 0.42][k] + [0.2, 0.24, 0.32][k] * Math.sin(s * [0.031, 0.047, 0.019][k] + ph[k]) + 0.1 * Math.sin(s * 0.11 + ph[2 - k])) * (0.35 + 0.65 * e)));
      }
      for (let i = 2; i < pts.length - 1; i += 3) {
        const [x, y] = pts[i], [x2, y2] = pts[i + 1], b = Math.atan2(y2 - y, x2 - x), a = b + (R() < 0.5 ? 1.3 : -1.3), l = 15 + R() * 4, c = Math.cos(b) * 4, e = Math.sin(b) * 4;
        poly([[x - c, y - e], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x + c, y + e]], '#ff9aa6', 2);
      }
      goalLine(pts, [[[11, 9, 13][k], COLORS.outline], [[7.4, 5.6, 9][k], ['#5a402c', '#4d5a36', '#6f5236'][k]], [1.8, 'rgba(230,200,150,0.45)']], g);
    }
    for (let i = 0; i < len / 34; i++) { const [x, y] = at(R(), 0.15 + R() * 0.7); g.fillStyle = '#3c8a55'; g.beginPath(); g.ellipse(x, y, 6.5, 3.4, R() * 3, 0, TAU); g.fill(); g.lineWidth = 1.3; g.strokeStyle = COLORS.outline; g.stroke(); }
    g.restore();
  }
}
function drawFlows() {   // the floor
  const F = CONFIG.crypt.flow, y = FLOOR.y0, W = F.width, L = F.length;
  for (const f of G.flows.list) {
    const x = f.x; ctx.save(); ctx.lineCap = 'round';
    if (f.state === 'idle') {   // a trickle: the lane can be learned before the water ever comes
      const g = ctx.createLinearGradient(0, y, 0, y + 190); g.addColorStop(0, 'rgba(70,140,200,0.3)'); g.addColorStop(1, 'rgba(70,140,200,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.quadraticCurveTo(x - 34, y + 90, x - 10, y + 190); ctx.lineTo(x + 14, y + 180); ctx.quadraticCurveTo(x + 32, y + 80, x + 22, y); ctx.fill();
    } else if (f.state === 'flow_w') {   // blue, not red: it shoves, it does not hurt
      ctx.fillStyle = 'rgba(150,215,255,0.1)'; ctx.fillRect(x - W / 2, y, W, L); ctx.fillStyle = 'rgba(150,215,255,0.1)'; ctx.fillRect(x - W / 2, y, W, L * clamp(f.t / F.warn, 0, 1));
      ctx.setLineDash([12, 8]); ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(185,230,255,0.85)'; ctx.strokeRect(x - W / 2, y, W, L); ctx.setLineDash([]);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(215,240,255,0.65)';
      for (let k = 0; k < 6; k++) { const q = y + 50 + k * 68; ctx.beginPath(); ctx.moveTo(x - 15, q - 8); ctx.lineTo(x, q + 6); ctx.lineTo(x + 15, q - 8); ctx.stroke(); }
    } else drawCurrent(x, y, W, L, Math.min(1, f.t / 0.2) * Math.min(1, (F.flow - f.t) / 0.3));
    ctx.restore();
  }
}
function drawCurrent(x, y, W, L, a) {
  const edge = (s, q) => x + s * ((q < 90 ? lerp(30, W / 2, Math.sin(q / 90 * Math.PI / 2)) : W / 2 + (q / L - 0.2) * 14) + Math.sin(q * 0.045 + s * 1.7 - AT * 7) * 4 + Math.sin(q * 0.021 + s - AT * 4) * 4);
  ctx.globalAlpha = Math.max(0, a);
  ctx.beginPath(); for (let q = 0; q <= L; q += 12) q ? ctx.lineTo(edge(-1, q), y + q) : ctx.moveTo(edge(-1, 0), y); for (let q = L; q >= 0; q -= 12) ctx.lineTo(edge(1, q), y + q); ctx.closePath();
  const g = ctx.createLinearGradient(0, y, 0, y + L); g.addColorStop(0, 'rgba(95,165,225,0.62)'); g.addColorStop(0.55, 'rgba(60,125,190,0.46)'); g.addColorStop(1, 'rgba(50,110,175,0)'); ctx.fillStyle = g; ctx.fill();
  for (let k = 0; k < 28; k++) {   // streaks running down with the water
    const run = AT * 0.9 + k / 28, u = run % 1, h = ventNoise(k + Math.floor(run) * 31), px = x + (h - 0.5) * W * 0.86, q = u * (L - 70), l = 26 + ventNoise(k) * 46;
    ctx.lineWidth = 1.2 + ventNoise(k + 5) * 2; ctx.strokeStyle = `rgba(215,240,255,${(0.2 + 0.3 * h) * (1 - u * 0.8) * Math.min(1, u * 8)})`; ctx.beginPath(); ctx.moveTo(px, y + q); ctx.lineTo(px + Math.sin(k + AT * 5) * 3, y + q + l); ctx.stroke();
  }
  ctx.lineWidth = 2.4;
  for (const s of [-1, 1]) for (let q = 4; q < L - 70; q += 20) { ctx.strokeStyle = `rgba(235,248,255,${0.6 * (1 - q / L)})`; ctx.beginPath(); ctx.moveTo(edge(s, q), y + q); ctx.lineTo(edge(s, q + 13), y + q + 13); ctx.stroke(); }
}
function drawSluices() {   // the back wall
  const F = CONFIG.crypt.flow;
  for (const f of G.flows.list) {
    const lift = f.state === 'flow_a' ? -20 : f.state === 'flow_w' ? -9 * clamp(f.t / F.warn, 0, 1) : -20 * clamp(1 - f.t / F.fade, 0, 1), wet = -lift / 20;
    const arch = () => { ctx.beginPath(); ctx.moveTo(-30, 26); ctx.lineTo(-30, 2); ctx.arc(0, 2, 30, Math.PI, 0); ctx.lineTo(30, 26); ctx.closePath(); };
    ctx.save(); ctx.translate(f.x, FLOOR.y0 - 27);
    ventBox(-42, -26, 84, 52, vGrad(-26, 26, [[0, '#5a4c86'], [1, '#2b2346']]), 2.4); arch(); ctx.fillStyle = '#080612'; ctx.fill(); outline(2.2);
    ctx.save(); arch(); ctx.clip();
    ctx.fillStyle = vGrad(-10, 26, [[0, 'rgba(70,130,190,0.15)'], [1, `rgba(150,215,255,${0.25 + 0.7 * wet})`]]); ctx.fillRect(-30, -30, 60, 60);
    for (let i = -2; i <= 2; i++) goalLine([[i * 11, -30], [i * 11, 24 + lift]], [[6, COLORS.outline], [3.4, '#7d74a6']]);
    goalLine([[-30, 6 + lift], [30, 6 + lift]], [[6, COLORS.outline], [3.4, '#8c83b8']]); ctx.restore();
    for (const s of [-1, 1]) { circlePath(ctx, s * 36, -18, 2.4); ctx.fillStyle = '#a79bd6'; ctx.fill(); }
    ctx.restore();
  }
}
// A risk door: a horned skull over the arch (seen before the door opens) and, once open, a red plate naming the risk.
function drawRiskMark(d, x, base, lift) {
  const top = base - 34 - 27; ctx.save(); ctx.translate(x, top - 1);
  for (const s of [-1, 1]) goalPoly([[s * 5, -3], [s * 13, -5], [s * 15, -13], [s * 9, -9], [s * 4, -8]], '#ffd9c8', 1.6);
  circlePath(ctx, 0, -2, 7.5); ctx.fillStyle = '#ff5c50'; ctx.fill(); outline(1.8); ctx.fillStyle = '#2a0808'; for (const s of [-1, 1]) { circlePath(ctx, s * 2.9, -2, 1.9); ctx.fill(); } ctx.fillRect(-2.4, 2, 1.3, 3); ctx.fillRect(1.1, 2, 1.3, 3);
  ctx.restore(); goalAdd(() => glow(x, top - 3, 24, RISK_RGB, 0.45 + 0.15 * Math.sin(AT * 4)));
  if (!(lift > 0)) return;
  const K = RISKS[d.risk], s = `${K.name}: ${K.desc()}`, y = base + CONFIG.ui.doorPlateDy + 24;
  ctx.save(); ctx.globalAlpha = lift; ctx.font = `700 12px ${FONT_UI}`; const w = ctx.measureText(s).width + 22;
  roundRectPath(ctx, x - w / 2, y - 11, w, 22, 11); ctx.fillStyle = 'rgba(30,6,10,0.88)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(${RISK_RGB},0.8)`; ctx.stroke();
  text(s, x, y + 1, 12, '#ffd2ca', 'center', '700'); ctx.restore();
}
