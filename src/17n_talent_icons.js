// =====================================================================================
// §17n TALENT ICONS (0.97.86, HD-052; picked on the mockups prototypes/talents/, rounds 6-8)
// =====================================================================================
// One pictogram per talent, in the colour of its tier (Maciej: style C, tier III mint, lines x1.3). A 44-unit box centred on 0,0, scaled from 52 units to the icon's size.
// `TALENT_ICON[id](col)` paints it with the current ctx; `talentIcon` (17m) stamps it through an offscreen layer because some glyphs cut holes (destination-out).
// A new talent needs an entry here (regression "talents: icons and pause"). Drawing only: no G, no G.rng.
const TALENT_TIER_RGB = ['255,196,130', '196,150,255', '150,240,180'];
const TALENT_ICON = (() => {
  const TR = Math.PI / 180;
  let C = '#fff';
  const LW = 1.3;   // the line weight Maciej picked (round 2, option B)
  const fill = () => { ctx.fillStyle = C; ctx.fill(); };
  const strokeW = (w) => { ctx.strokeStyle = C; ctx.lineWidth = w * LW; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
  const hero = (x, y, r = 3.4) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); fill(); };
  const foe = (x, y, r = 4.2) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); strokeW(2); };
  const ring = (x, y, r, w = 2, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); strokeW(w); ctx.restore(); };
  const wedge = (x, y, r0, r1, a0, a1) => { ctx.beginPath(); ctx.arc(x, y, r1, a0, a1); ctx.arc(x, y, r0, a1, a0, true); ctx.closePath(); fill(); };
  const line = (x0, y0, x1, y1, w = 2, dash) => { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); strokeW(w); ctx.restore(); };
  const head = (x, y, a, s = 5) => { ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); ctx.lineTo(x + Math.cos(a + 2.4) * s, y + Math.sin(a + 2.4) * s); ctx.lineTo(x + Math.cos(a - 2.4) * s, y + Math.sin(a - 2.4) * s); ctx.closePath(); fill(); };
  const arrow = (x0, y0, x1, y1, w = 2, s = 5, dash) => { const a = Math.atan2(y1 - y0, x1 - x0); line(x0, y0, x1 - Math.cos(a) * s * 0.6, y1 - Math.sin(a) * s * 0.6, w, dash); head(x1, y1, a, s); };
  const curved = (x0, y0, cx, cy, x1, y1, w = 2, s = 5) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); strokeW(w); head(x1, y1, Math.atan2(y1 - cy, x1 - cx), s); };
  const shot = (x0, y0, x1, y1, w = 1.8) => {   // a bow arrow: shaft, head, two fletchings
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L - 4, 0); strokeW(w);
    ctx.beginPath(); ctx.moveTo(L + 2, 0); ctx.lineTo(L - 5, -3.6); ctx.lineTo(L - 5, 3.6); ctx.closePath(); fill();
    ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(-3, -3.4); ctx.lineTo(4, 0); ctx.lineTo(-3, 3.4); ctx.closePath(); fill();
    ctx.restore();
  };
  const bolt = (x, y, a, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(0, -3); ctx.lineTo(-7, 0); ctx.lineTo(0, 3); ctx.closePath(); fill(); ctx.restore(); };
  const cloud = (x, y, s = 1) => { ctx.beginPath(); for (const [dx, dy, r] of [[-7, 2, 6], [0, -3, 7.5], [7, 1, 6], [2, 5, 6], [-4, 6, 5]]) { ctx.moveTo(x + dx * s + r * s, y + dy * s); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } fill(); };
  const shield = (x, y, s = 1) => { ctx.beginPath(); ctx.moveTo(x, y - 9 * s); ctx.lineTo(x + 7.5 * s, y - 6 * s); ctx.quadraticCurveTo(x + 7 * s, y + 5 * s, x, y + 10 * s); ctx.quadraticCurveTo(x - 7 * s, y + 5 * s, x - 7.5 * s, y - 6 * s); ctx.closePath(); fill(); };
  const clock = (x, y, r = 6) => { ring(x, y, r, 1.8); line(x, y, x, y - r * 0.65, 1.6); line(x, y, x + r * 0.5, y, 1.6); };
  const speed = (x, y, n = 3, l = 7) => { for (let i = 0; i < n; i++) line(x - (i % 2) * 2, y + (i - (n - 1) / 2) * 4.4, x - (i % 2) * 2 + l, y + (i - (n - 1) / 2) * 4.4, 1.8); };
  const feet = (x, y, s = 1) => { for (const [dx, dy, a] of [[-3, 4, -0.2], [3, -4, 0.2]]) { ctx.save(); ctx.translate(x + dx * s, y + dy * s); ctx.rotate(a); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 4, 0, 0, TAU); fill(); ctx.beginPath(); ctx.ellipse(0, 5.6, 1.9, 1.7, 0, 0, TAU); fill(); ctx.restore(); } };
  const chev = (x, y, a, n = 2, s = 4) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(-s + i * 4.5, -s); ctx.lineTo(i * 4.5, 0); ctx.lineTo(-s + i * 4.5, s); strokeW(2); } ctx.restore(); };
  const rune = (x, y, r = 8) => { ring(x, y, r, 1.9); ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62); } ctx.closePath(); strokeW(1.6); };
  const star = (x, y, r = 6, n = 6) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * 0.42 : r; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); fill(); };
  const horns = (x, y, s = 1) => {   // the demon: a round head with two horns and two eye slits (cut out)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, 2, 8, 0, TAU);
    ctx.moveTo(-6, -3); ctx.quadraticCurveTo(-12, -8, -9, -15); ctx.quadraticCurveTo(-6, -9, -2, -6); ctx.closePath();
    ctx.moveTo(6, -3); ctx.quadraticCurveTo(12, -8, 9, -15); ctx.quadraticCurveTo(6, -9, 2, -6); ctx.closePath(); fill();
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.moveTo(-5.5, 0); ctx.lineTo(-1.5, 2); ctx.lineTo(-5.5, 3); ctx.closePath(); ctx.moveTo(5.5, 0); ctx.lineTo(1.5, 2); ctx.lineTo(5.5, 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  const hammer = (x, y, a, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = C; ctx.fillRect(-1.4, -2, 2.8, 16); roundRectPath(ctx, -7, -9, 14, 8, 1.5); fill(); ctx.restore(); };
  const bowArc = (x, y, s = 1, draw = 0) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(-6, 0, 12, -1.15, 1.15); strokeW(2.4); const ex = -6 + Math.cos(1.15) * 12, ey = Math.sin(1.15) * 12; ctx.beginPath(); ctx.moveTo(ex, -ey); ctx.lineTo(ex - draw, 0); ctx.lineTo(ex, ey); strokeW(1.1); ctx.restore(); };
  const dagger = (x, y, a, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(0, -2.6); ctx.lineTo(0, 2.6); ctx.closePath(); fill(); ctx.fillRect(-1.5, -4.5, 2.2, 9); ctx.fillRect(-6, -1.2, 5, 2.4); ctx.restore(); };
  const anchor = (x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ring(0, -9, 2.6, 1.8); line(0, -6.5, 0, 8, 2.4); line(-5, -3, 5, -3, 2); ctx.beginPath(); ctx.arc(0, 1, 8, 0.25, Math.PI - 0.25); strokeW(2.2); head(-7.8, 3.2, Math.PI * 0.82, 3.2); head(7.8, 3.2, Math.PI * 0.18, 3.2); ctx.restore(); };
  const drop = (x, y, s = 1) => { ctx.beginPath(); ctx.moveTo(x, y - 6 * s); ctx.quadraticCurveTo(x + 5 * s, y + 1 * s, x, y + 4 * s); ctx.quadraticCurveTo(x - 5 * s, y + 1 * s, x, y - 6 * s); fill(); };
  const rainRing = (x, y, rx, ry, n = 5) => { ctx.save(); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); strokeW(1.8); ctx.restore(); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, dx = u * rx * 1.5, dy = ((i * 7) % 3 - 1) * ry * 0.35; line(x + dx + 2, y + dy - 5, x + dx - 1, y + dy + 2, 1.7); } };
  const cross = (x, y, r = 4) => { line(x - r, y - r, x + r, y + r, 2.2); line(x - r, y + r, x + r, y - r, 2.2); };
  const swing = (x, y, r0, r1, deg) => wedge(x, y, r0, r1, -90 * TR - deg / 2 * TR, -90 * TR + deg / 2 * TR);
  const foeCut = (x, y, r) => { for (const a of [0, Math.PI]) { ctx.beginPath(); ctx.arc(x, y, r, a + 0.5, a + Math.PI - 0.5); strokeW(2.3); } };   // a foe ring split where a shaft crosses it
  const rain2 = (x, y, rx, ry, n) => {   // the rain: a solid ring and bold slanted streaks
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); strokeW(2.1);
    for (let i = 0; i < n; i++) { const dx = n > 1 ? (i / (n - 1) - 0.5) * rx * 1.25 : 0; line(x + dx + 2.5, y - ry - 3, x + dx - 1.5, y + ry * 0.35, 2.4); }
  };
  const crack = (pts, w) => {   // a fissure: one filled shape, thick in the middle, thin at both ends
    const n = pts.length - 1, h = i => (0.35 + 0.65 * Math.sin(i / n * Math.PI)) * w * LW;
    ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y - h(i)));
    for (let i = n; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + h(i));
    ctx.closePath(); fill();
  };
  const P = {
    // Blade
    longEdge() { swing(0, 12, 17, 26, 80); hero(0, 12); },
    quickHands() { [0, 1, 2].forEach(k => { ctx.beginPath(); ctx.arc(-12 + k * 7.5, 13 - k * 6.5, 13, -1.3, -0.1); strokeW(3.2); }); speed(-20, 14, 2, 7); },
    rootedSpin() { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; wedge(0, 0, 14, 20, a, a + 1.6); } ctx.fillStyle = C; ctx.fillRect(-5, 4, 3.5, 6); ctx.fillRect(1.5, 4, 3.5, 6); hero(0, -1); },
    piercingLunge() { arrow(0, 17, 0, -18, 2.6, 7); foe(-9, 7); foe(9, -1); foe(-9, -9); },
    lightFeet() { feet(-4, 2, 1.25); speed(9, 0, 3, 8); },
    footworkGuard() { chev(-11, 1, 0, 2, 6); shield(10, 0, 1.15); },
    // Shade
    flanker() { foe(0, -6, 5.5); wedge(0, -6, 7, 17, 15 * TR, 165 * TR); dagger(-17, -4, 0.1, 0.9); },
    heartseeker() { foe(6, -8, 5.5); wedge(6, -8, 7, 24, 112 * TR, 148 * TR); dagger(-15, 13, -0.72, 1.05); },
    thickSmoke() { cloud(0, 0, 1.55); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; hero(0, 1, 3.6); ctx.restore(); clock(14, 14, 5.5); },
    quickSmoke() { cloud(-5, -2, 0.85); chev(10, 0, 0, 2, 5); clock(-12, 14, 5); },
    smokeCloak() { cloud(-8, -4, 0.92); shield(13, 7, 0.95); },
    shadowRun() { cloud(4, 0, 1.1); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; feet(5, 1, 0.75); ctx.restore(); speed(-21, 0, 3, 8); },
    // Maul
    quickWind() { hammer(-3, 2, -0.6, 1.1); curved(10, 12, 16, 0, 9, -9, 2, 4.5); speed(-21, -12, 2, 6); },
    deepWind() { hammer(-13, -8, -0.75, 1.05); ctx.beginPath(); ctx.arc(-1, 3, 18, -1.5, 0.75); ctx.save(); ctx.setLineDash([4, 3.5]); strokeW(2.2); ctx.restore(); star(12, 15, 8.5, 8); },
    faultLine() { crack([[-23, -4], [-13, 3], [-6, -4], [3, 4]], 4.4); crack([[-1, 2], [3, 4], [11, -3], [14, -1], [23, -14]], 3); crack([[1, 2], [3, 4], [10, 10], [15, 8], [23, 15]], 2.6); },
    epicentre() { hero(0, 0); star(0, 0, 13, 8); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; hero(0, 0, 4.6); ctx.restore(); hero(0, 0); ring(0, 0, 19, 1.8, [3, 3]); },
    anchoredWind() { anchor(0, 0, 1.25); },
    rollingWind() { hammer(-6, -2, -0.6, 0.95); feet(9, 4, 0.9); arrow(-16, 16, 18, 16, 2, 4.5); },
    // Bow
    longshot() { bowArc(-8, 0, 1.05, 9); shot(-17, 0, 21, 0, 2.2); line(-18, 0, -21, 0, 2); },
    quickDraw() { bowArc(-4, 0, 0.9, 3); shot(-6, 0, 14, 0); speed(-22, -9, 2, 6); },
    wideFan() { hero(-17, 0, 3.8); for (let i = -2; i <= 2; i++) { const a = i * 0.38; arrow(-12 + Math.cos(a) * 6, Math.sin(a) * 6, -12 + Math.cos(a) * 29, Math.sin(a) * 29, 2, 4.6); } },
    tightFan() { foe(13, 0, 7.5); shot(-17, -11, 3, -3, 1.9); shot(-18, 0, 3, 0, 1.9); shot(-17, 11, 3, 3, 1.9); },
    deflectingDraw() { shot(-21, 0, 8, 0, 2.6); star(12, 0, 5, 4); bolt(17, -9, -0.9, 0.8); bolt(17, 9, 0.9, 0.8); },
    skirmisher() { bowArc(4, -4, 0.85, 5); feet(-9, 7, 0.9); speed(12, 12, 2, 6); },
    // Volley
    closeQuarters() { hero(-15, 0, 4); arrow(-9, 0, 9, 0, 3.2, 7); line(16, -14, 16, 14, 2.6, [3, 3.5]); },
    throughShot() { foeCut(0, 0, 7.5); shot(-21, 0, 21, 0, 2.4); },
    focalRecall() { ring(0, 0, 4, 1.8); line(0, -8, 0, -6, 1.8); for (const a of [-0.6, 0.8, 2.4, 3.6]) shot(Math.cos(a) * 21, Math.sin(a) * 21, Math.cos(a) * 9, Math.sin(a) * 9, 1.6); },
    barbedReturn() { foe(-5, 0, 8); shot(21, -13, 5, -4, 2); shot(22, 0, 6, 0, 2); shot(21, 13, 5, 4, 2); },
    tripwire() { shot(-16, -7, -16, 14, 1.9); shot(16, -7, 16, 14, 1.9); line(-16, 3, 16, 3, 2.6, [4, 3]); foe(0, -11, 4.8); },
    arrowStep() { hero(-17, 10); shot(14, 4, 14, -14, 1.6); arrow(-12, 7, 10, -3, 2.2, 5, [4, 3]); },
    // Downpour
    pinningDraw() { ctx.beginPath(); ctx.ellipse(0, 11, 14, 5.5, 0, 0, TAU); strokeW(2.3); shot(0, -21, 0, 10, 2.6); for (const a of [2.9, 0.24]) line(Math.cos(a) * 17, 11 + Math.sin(a) * 6, Math.cos(a) * 21, 11 + Math.sin(a) * 7, 2); },
    quickNock() { shot(-19, -8, 2, -8, 1.9); shot(-12, 0, 9, 0, 1.9); shot(-19, 8, 2, 8, 1.9); chev(16, 0, 0, 2, 5); },
    homingStorm() { rain2(6, -5, 14, 7, 3); foe(-14, 13, 4.4); curved(0, 7, -2, 15, -8, 14, 2.2, 4.5); },
    longRain() { rain2(0, -5, 21, 6, 5); clock(15, 13, 5.6); },
    rainCloak() { rain2(-3, -6, 16, 8, 4); shield(12, 9, 0.9); },
    stormrunner() { rain2(-7, -7, 14, 6.5, 3); hero(6, 11, 3.6); speed(-9, 13, 2, 8); arrow(10, 11, 21, 11, 2.4, 4.5); },
    // Staff
    lance() { foeCut(-9, 0, 5.8); foeCut(5, 0, 5.8); line(-21, 0, 13, 0, 2.6); bolt(16, 0, 0, 1.4); },
    scatter() { hero(-19, 0); for (const a of [-0.62, -0.21, 0.21, 0.62]) bolt(-14 + Math.cos(a) * 20, Math.sin(a) * 20, a, 0.8); line(18, -15, 18, 15, 1.6, [2, 3]); },
    snapRune() { rune(-3, 2, 11); chev(14, 2, 0, 2, 4.5); },
    echoRune() { rune(0, 0, 7); ring(0, 0, 12, 1.6); ring(0, 0, 17, 1.4, [3, 3]); },
    chargeWard() { shield(0, 1, 1.35); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * TAU / 6; hero(Math.cos(a) * 19, 1 + Math.sin(a) * 19, 2.2); } },
    strafingCasts() { feet(-10, 4, 0.95); bolt(10, -8, -0.3, 1.1); bolt(14, 4, 0, 1.1); line(-20, 15, -2, 15, 1.6); },
    // Glyphs
    repellingBolts() { bolt(-14, 0, 0, 1.2); foe(3, 0, 5.5); arrow(10, 0, 21, 0, 2, 4.5); arrow(8, -7, 17, -14, 1.8, 4); arrow(8, 7, 17, 14, 1.8, 4); },
    drawingBolts() { hero(-17, 0); bolt(-2, -10, 0, 1); foe(14, 4, 5.5); arrow(8, 4, -8, 4, 2, 4.5); },
    chainGlyphs() { rune(-13, 8, 6.5); rune(13, 8, 6.5); rune(0, -11, 6.5); line(-8, 3, -4, -6, 1.6, [2, 2]); line(8, 3, 4, -6, 1.6, [2, 2]); line(-6, 8, 6, 8, 1.6, [2, 2]); },
    mineField() { [[-12, -10], [10, -12], [0, 0], [-14, 11], [13, 10]].forEach(([x, y]) => rune(x, y, 5.2)); },
    wardingGlyphs() { rune(9, 3, 10); arrow(-22, 3, -9, 3, 2.4, 5.5); line(-6, -9, -6, 15, 2.8); },
    fleetGlyphs() { rune(-9, 5, 8); hero(10, -6); speed(-1, -6, 2, 5); arrow(12, -6, 21, -6, 2, 4); },
    // Binder
    markingBolts() { foe(8, 0, 6); line(8, -12, 8, -8, 1.8); line(8, 8, 8, 12, 1.8); line(-4, 0, 0, 0, 1.8); line(16, 0, 20, 0, 1.8); horns(-12, 4, 0.7); },
    spikeBolts() { foeCut(1, 0, 7.5); line(-21, 0, 10, 0, 2.6); bolt(15, 0, 0, 1.3); },
    greaterDemon() { horns(0, 4, 1.45); },
    boundStrikes() { horns(-6, 6, 0.95); star(12, -10, 7, 6); line(-14, 18, -2, 12, 1.6, [2, 2]); },
    bloodBond() { hero(-16, 9, 4); horns(11, 7, 0.85); line(-10, 9, 1, 9, 2, [3, 2]); drop(-4, -5, 1.8); },
    soulSwap() { hero(-14, 0); horns(12, 2, 0.7); curved(-12, -6, 0, -18, 10, -9, 1.8, 4); curved(10, 12, -2, 20, -12, 7, 1.8, 4); },
  };
  for (const k in P) { const draw = P[k]; P[k] = col => { C = col; draw(); }; }
  return P;
})();
