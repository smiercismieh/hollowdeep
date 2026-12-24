// =====================================================================================
// §16x STEAM NOZZLES, drawing (0.97.94, HD-098; rules in 13c): the lane on the floor, the nozzle on the wall, the steam over the
// bodies (thin on purpose: a foe's wind-up must stay visible through it), and the cooled seams of the floor in those rooms.
// Reads G.vents, changes nothing. The steam is one cached puff sprite, no gradient per puff and frame.
// =====================================================================================
const VENT_COPPER = [[0, '#6b3d26'], [0.3, '#d09468'], [0.6, '#8a5434'], [1, '#3a2118']];
const VENT_IRON = [[0, '#5d4f4d'], [0.3, '#b3a09a'], [1, '#332a2b']];
const ventGradX = (x0, x1, st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
function ventBox(x, y, w, h, fill, lw) { roundRectPath(ctx, x, y, w, h, 2); ctx.fillStyle = fill; ctx.fill(); outline(lw); }
function ventGlow(x, y, r, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, r, '255,120,50', a); ctx.restore(); }

// Cooled seams instead of the molten ones: dark cracks with a dull rust core, no light.
function drawSootSeams(g, R) {
  const F = FLOOR;
  g.save(); g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 6; i++) {
    let x = F.x0 + 60 + R() * (F.x1 - F.x0 - 120), y = F.y0 + 50 + R() * (F.y1 - F.y0 - 100), a = R() * TAU;
    const pts = [[x, y]];
    for (let k = 0; k < 9; k++) { a += (R() - 0.5) * 1.1; x += Math.cos(a) * (14 + R() * 16); y += Math.sin(a) * (10 + R() * 12); pts.push([x, y]); }
    for (const [w, c] of [[6, 'rgba(0,0,0,0.4)'], [2, 'rgba(120,52,28,0.5)']]) {
      g.lineWidth = w; g.strokeStyle = c;
      g.beginPath(); pts.forEach(([px, py], j) => j ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke();
    }
  }
  g.restore();
}

// --- the lane (floor) -----------------------------------------------------------------------
function drawVentLanes() {
  const V = CONFIG.cinder.vents, O = V.off, W = V.width;
  for (const v of G.vents.list) {
    const [dx, dy] = VENT_DIR[v.d], L = V.lane[v.d];
    ctx.save(); ctx.transform(dx, dy, -dy, dx, v.x, v.y);   // x runs along the jet
    const g = ctx.createLinearGradient(O, 0, O + L, 0);   // a scoured streak: the lane can be learned before it ever blows
    g.addColorStop(0, 'rgba(210,190,178,0.06)'); g.addColorStop(1, 'rgba(210,190,178,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(O, -9); ctx.lineTo(O + L, -24); ctx.lineTo(O + L, 24); ctx.lineTo(O, 9); ctx.closePath(); ctx.fill();
    if (v.state === 'blow_w') {
      ctx.fillStyle = 'rgba(255,45,85,0.17)'; ctx.fillRect(O, -W / 2, L, W);
      ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fillRect(O, -W / 2, L * clamp(v.t / V.warn, 0, 1), W);
      ctx.strokeStyle = 'rgba(255,60,95,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(O, -W / 2, L, W);
      ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,170,90,0.7)';
      for (let cx = O + 34; cx < O + L - 12; cx += 56) { ctx.beginPath(); ctx.moveTo(cx - 6, -11); ctx.lineTo(cx + 5, 0); ctx.lineTo(cx - 6, 11); ctx.stroke(); }
    } else if (v.state === 'blow_a') { ctx.strokeStyle = 'rgba(240,240,248,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(O, -W / 2, L, W); }
    ctx.restore();
  }
}

// --- the nozzle (wall) ----------------------------------------------------------------------
function drawVentNozzles() {
  for (const v of G.vents.list) {
    const hot = v.state === 'idle' ? 0.45 : v.state === 'blow_w' ? 0.6 + 0.4 * Math.sin(v.t * 26) ** 2 : 1;
    ctx.save();
    if (v.d === 's') drawBackNozzle(v, hot); else drawSideNozzle(v, hot);
    ctx.restore();
  }
}
function ventRivet(x, y) { circlePath(ctx, x, y, 1.7); ctx.fillStyle = '#2b2020'; ctx.fill(); }
function drawBackNozzle(v, hot) {   // on the back wall, seen from the front
  ctx.translate(v.x, v.y - 24);
  ventBox(-7, -34, 14, 24, ventGradX(-7, 7, VENT_COPPER), 2); ventBox(-11, -22, 22, 6, ventGradX(-11, 11, VENT_IRON), 1.8);
  circlePath(ctx, 0, 0, 18); ctx.fillStyle = ventGradX(-18, 18, VENT_IRON); ctx.fill(); outline(2.2);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.52; ventRivet(Math.cos(a) * 14.4, Math.sin(a) * 14.4); }
  circlePath(ctx, 0, 1, 10.5); ctx.fillStyle = '#1a0d0a'; ctx.fill(); outline(2);
  circlePath(ctx, 0, 2, 7.5); ctx.fillStyle = `rgba(255,110,40,${hot * 0.75})`; ctx.fill();
  ventGlow(0, 2, 22, 0.35 * hot);
}
function drawSideNozzle(v, hot) {   // on a side wall, seen from the side: a pipe down the wall and a flanged mouth
  ctx.translate(v.x, v.y - 6); ctx.scale(v.d === 'w' ? -1 : 1, 1);
  ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  for (const [w, c] of [[15, COLORS.outline], [11, '#8a5434'], [3, 'rgba(255,205,160,0.45)']]) {
    ctx.lineWidth = w; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.moveTo(-20, -84); ctx.lineTo(-20, -14); ctx.quadraticCurveTo(-20, 0, -6, 0); ctx.lineTo(0, 0); ctx.stroke();
  }
  for (const y of [-78, -40]) ventBox(-29, y - 3, 18, 6, ventGradX(-29, -11, VENT_IRON), 1.6);
  ventBox(-6, -18, 8, 36, vGrad(-18, 18, VENT_IRON), 1.8); ventRivet(-2, -13); ventRivet(-2, 13);
  ventBox(2, -9, 13, 18, vGrad(-9, 9, VENT_COPPER), 1.8); ventBox(14, -13, 8, 26, vGrad(-13, 13, VENT_IRON), 1.8);
  ctx.fillStyle = `rgba(255,120,50,${hot * 0.9})`; ctx.fillRect(20, -8, 2.4, 16);
  ventGlow(23, 0, 18, 0.4 * hot);
}

// --- the steam (over the bodies) ------------------------------------------------------------
let ventPuff = null;
function ventPuffSprite() {
  if (ventPuff) return ventPuff;
  ventPuff = document.createElement('canvas'); ventPuff.width = ventPuff.height = 64;
  const g = ventPuff.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(228,230,238,1)'); r.addColorStop(0.55, 'rgba(228,230,238,0.55)'); r.addColorStop(1, 'rgba(228,230,238,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return ventPuff;
}
const ventNoise = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
function ventStream(x, y, dx, dy, len, w0, w1, n, a, speed) {   // n puffs running along the jet, wider and thinner towards its end
  const a0 = ctx.globalAlpha, spr = ventPuffSprite();
  for (let i = 0; i < n; i++) {
    const run = AT * speed + i / n, u = run % 1, h = ventNoise(i + Math.floor(run) * 31), w = lerp(w0, w1, u), s = (h - 0.5) * w * 1.1, r = w * (0.5 + h * 0.25);
    ctx.globalAlpha = a0 * a * Math.min(1, u * 8) * (1 - u * 0.75);
    ctx.drawImage(spr, x + dx * len * u - dy * s - r, y + dy * len * u + dx * s - r, r * 2, r * 2);
  }
  ctx.globalAlpha = a0;
}
function drawVentSteam() {
  const V = CONFIG.cinder.vents;
  for (const v of G.vents.list) {
    const [dx, dy] = VENT_DIR[v.d], back = v.d === 's', L = V.lane[v.d], x = v.x + dx * 23, y = v.y + dy * 4 + (back ? -14 : -6);
    if (v.state === 'blow_w') ventStream(x, y, dx, dy, 60, 10, 22, 8, 0.28, 1.6);
    else if (v.state === 'blow_a') ventStream(x, y, dx, dy, L * Math.min(1, 0.35 + v.t * 6) + (back ? 30 : 0), 24, 56, Math.round(L / 9), 0.4, 2.4);
    else if (v.t < V.fade) ventStream(x, y, dx, dy, L, 30, 66, Math.round(L / 11), 0.4 * (1 - v.t / V.fade), 1.2);
    else ventStream(x, y, dx * 0.6, dy * 0.6 - 0.4, 18, 5, 9, 3, 0.14, 0.7);   // at rest: a thin leak
  }
}
