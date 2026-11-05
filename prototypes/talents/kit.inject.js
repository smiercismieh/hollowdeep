// Mockups (HD-052, 2026-11-05): the drawing kit shared by icons2.inject.js and pause.inject.js. Comes from round 6 (round6.inject.js, 2026-11-01);
// new in round 7: the line weight factor LW, the redraws NEW, the colours per tier as options. Inject it first:
//   python prototypes/game-proto.py prototypes/talents/kit.inject.js prototypes/talents/<page>.inject.js <out.html>
(() => {
  const TR = Math.PI / 180;
  // ---------------------------------------------------------------- drawing kit (the glyph box: about ±22 units, one colour c) --------
  let C = '#fff';
  let LW = 1;   // round 7: the line weight option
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

  // ---------------------------------------------------------------- A / C: one pictogram per talent ---------------------------------
  // The base Blade's six are round 5's glyphs (17m TALENT_ICON), redrawn with the kit so all 54 share one line weight.
  const PICT = {
    // Blade
    longEdge() { swing(0, 12, 17, 26, 80); hero(0, 12); },
    quickHands() { [[-8, -4], [0, 4], [8, 12]].forEach(([x, y]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5); ctx.beginPath(); ctx.ellipse(0, 0, 10, 3.2, 0, Math.PI, TAU); ctx.ellipse(0, -0.5, 9, 1.6, 0, TAU, Math.PI, true); fill(); ctx.restore(); }); speed(-19, 13, 2, 7); },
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
    deepWind() { hammer(4, 4, -0.5, 1.15); ctx.beginPath(); ctx.arc(2, 2, 17, 0.6, 0.6 + 4.6, false); strokeW(2.2); head(2 + Math.cos(5.2) * 17, 2 + Math.sin(5.2) * 17, 5.2 + Math.PI / 2, 5); },
    faultLine() { hero(-19, 10); [[-10, 6], [-2, 2], [6, -2], [13, -6], [20, -10]].forEach(([x, y]) => star(x, y, 4.2, 4)); },
    epicentre() { hero(0, 0); star(0, 0, 13, 8); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; hero(0, 0, 4.6); ctx.restore(); hero(0, 0); ring(0, 0, 19, 1.8, [3, 3]); },
    anchoredWind() { anchor(0, 0, 1.25); },
    rollingWind() { hammer(-6, -2, -0.6, 0.95); feet(9, 4, 0.9); arrow(-16, 16, 18, 16, 2, 4.5); },
    // Bow
    longshot() { bowArc(-8, 0, 1.05, 9); shot(-17, 0, 21, 0, 2.2); line(-18, 0, -21, 0, 2); },
    quickDraw() { bowArc(-4, 0, 0.9, 3); shot(-6, 0, 14, 0); speed(-22, -9, 2, 6); },
    wideFan() { hero(-16, 0); for (let i = -2; i <= 2; i++) { const a = i * 0.36; shot(-12, 0, -12 + Math.cos(a) * 30, Math.sin(a) * 30, 1.5); } },
    tightFan() { hero(-19, 0); shot(-14, 0, -2, 0, 1.6); shot(-3, 0, 9, 0, 1.6); shot(8, 0, 20, 0, 1.6); },
    deflectingDraw() { shot(-20, 6, 18, -6, 2.2); ctx.beginPath(); ctx.arc(2, 0, 4.5, 0, TAU); strokeW(2); for (const a of [-2.3, -0.9, 0.9, 2.3]) line(2 + Math.cos(a) * 7, Math.sin(a) * 7, 2 + Math.cos(a) * 11, Math.sin(a) * 11, 1.8); },
    skirmisher() { bowArc(4, -4, 0.85, 5); feet(-9, 7, 0.9); speed(12, 12, 2, 6); },
    // Volley
    closeQuarters() { hero(-14, 0); foe(9, 0, 5); shot(-10, -5, 2, -5, 1.5); shot(-10, 5, 2, 5, 1.5); line(16, -14, 16, 14, 1.6, [2, 3]); },
    throughShot() { foe(2, 0, 6); shot(-21, 0, 21, 0, 2); },
    focalRecall() { ring(0, 0, 4, 1.8); line(0, -8, 0, -6, 1.8); for (const a of [-0.6, 0.8, 2.4, 3.6]) shot(Math.cos(a) * 21, Math.sin(a) * 21, Math.cos(a) * 9, Math.sin(a) * 9, 1.6); },
    barbedReturn() { hero(-18, 0); foe(6, 0, 5.5); shot(21, -9, 12, -4, 1.6); shot(21, 9, 12, 4, 1.6); line(12, -11, 12, 11, 2.2); },
    tripwire() { shot(-16, 12, -16, -4, 1.5); shot(16, 12, 16, -4, 1.5); line(-16, 6, 16, 6, 1.6, [3, 2.5]); foe(0, -6, 4.5); arrow(0, -1, 0, 4, 1.6, 3.5); },
    arrowStep() { hero(-17, 10); shot(14, 4, 14, -14, 1.6); arrow(-12, 7, 10, -3, 2.2, 5, [4, 3]); },
    // Downpour
    pinningDraw() { foe(0, -4, 6); shot(0, -17, 0, 4, 2); line(-9, 11, 9, 11, 2); line(-6, 15, 6, 15, 1.6); },
    quickNock() { bowArc(-10, 0, 0.75, 0); for (const y of [-7, 0, 7]) shot(-6, y, 14, y, 1.4); speed(16, 0, 2, 5); },
    homingStorm() { rainRing(6, -4, 13, 8, 4); foe(-14, 12, 4); curved(-3, 4, -6, 14, -9, 12, 1.8, 4); },
    longRain() { rainRing(0, -2, 20, 6, 6); clock(15, 13, 5.2); },
    rainCloak() { rainRing(0, -3, 17, 10, 5); hero(0, 3); shield(13, 11, 0.7); },
    stormrunner() { rainRing(-9, -6, 11, 7, 3); hero(7, 8); speed(-10, 12, 2, 8); arrow(9, 8, 21, 8, 2, 4); },
    // Staff
    lance() { bolt(14, 0, 0, 1.6); line(-21, 0, 6, 0, 2.6); foe(-10, 0, 4.2); foe(1, 0, 4.2); },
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
    wardingGlyphs() { rune(4, 4, 10); arrow(-22, -12, -4, -2, 1.8, 4.5); cross(-4, -2, 3.5); },
    fleetGlyphs() { rune(-9, 5, 8); hero(10, -6); speed(-1, -6, 2, 5); arrow(12, -6, 21, -6, 2, 4); },
    // Binder
    markingBolts() { foe(8, 0, 6); line(8, -12, 8, -8, 1.8); line(8, 8, 8, 12, 1.8); line(-4, 0, 0, 0, 1.8); line(16, 0, 20, 0, 1.8); horns(-12, 4, 0.7); },
    spikeBolts() { foe(4, 0, 6); bolt(18, 0, 0, 1.2); line(-21, 0, -4, 0, 2.2); line(12, 0, 13, 0, 2.2); },
    greaterDemon() { horns(0, 4, 1.45); },
    boundStrikes() { horns(-6, 6, 0.95); star(12, -10, 7, 6); line(-14, 18, -2, 12, 1.6, [2, 2]); },
    bloodBond() { hero(-15, 6); horns(12, 5, 0.75); line(-11, 6, 4, 6, 1.6, [3, 2]); drop(-3, -6, 1.1); },
    soulSwap() { hero(-14, 0); horns(12, 2, 0.7); curved(-12, -6, 0, -18, 10, -9, 1.8, 4); curved(10, 12, -2, 20, -12, 7, 1.8, 4); },
  };

  // ---------------------------------------------------------------- round 7: redraws of the 17 weakest pictograms --------------------
  // Why they were weak in round 6: a ring on a line reads as the male / female sign (through-shots, Pinning Draw); several small parts
  // melt together at 28-40 px (Close Quarters, Quick Nock, Barbed Return, Wide Fan); the dashed rain ellipse is mostly gaps.
  const foeCut = (x, y, r) => { for (const a of [0, Math.PI]) { ctx.beginPath(); ctx.arc(x, y, r, a + 0.5, a + Math.PI - 0.5); strokeW(2.3); } };   // a foe ring split where a shaft crosses it
  const rain2 = (x, y, rx, ry, n) => {   // the rain: a solid ring and bold slanted streaks
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); strokeW(2.1);
    for (let i = 0; i < n; i++) { const dx = n > 1 ? (i / (n - 1) - 0.5) * rx * 1.25 : 0; line(x + dx + 2.5, y - ry - 3, x + dx - 1.5, y + ry * 0.35, 2.4); }
  };
  const NEW = {
    quickHands() { [0, 1, 2].forEach(k => { ctx.beginPath(); ctx.arc(-12 + k * 7.5, 13 - k * 6.5, 13, -1.3, -0.1); strokeW(3.2); }); speed(-20, 14, 2, 7); },
    closeQuarters() { hero(-15, 0, 4); arrow(-9, 0, 9, 0, 3.2, 7); line(16, -14, 16, 14, 2.6, [3, 3.5]); },
    throughShot() { foeCut(0, 0, 7.5); shot(-21, 0, 21, 0, 2.4); },
    wideFan() { hero(-17, 0, 3.8); for (let i = -2; i <= 2; i++) { const a = i * 0.38; arrow(-12 + Math.cos(a) * 6, Math.sin(a) * 6, -12 + Math.cos(a) * 29, Math.sin(a) * 29, 2, 4.6); } },
    deflectingDraw() { shot(-21, 0, 8, 0, 2.6); star(12, 0, 5, 4); bolt(17, -9, -0.9, 0.8); bolt(17, 9, 0.9, 0.8); },
    barbedReturn() { foe(-5, 0, 8); shot(21, -13, 5, -4, 2); shot(22, 0, 6, 0, 2); shot(21, 13, 5, 4, 2); },
    tripwire() { shot(-16, -7, -16, 14, 1.9); shot(16, -7, 16, 14, 1.9); line(-16, 3, 16, 3, 2.6, [4, 3]); foe(0, -11, 4.8); },
    pinningDraw() { ctx.beginPath(); ctx.ellipse(0, 11, 14, 5.5, 0, 0, TAU); strokeW(2.3); shot(0, -21, 0, 10, 2.6); for (const a of [2.9, 0.24]) line(Math.cos(a) * 17, 11 + Math.sin(a) * 6, Math.cos(a) * 21, 11 + Math.sin(a) * 7, 2); },
    quickNock() { shot(-19, -8, 2, -8, 1.9); shot(-12, 0, 9, 0, 1.9); shot(-19, 8, 2, 8, 1.9); chev(16, 0, 0, 2, 5); },
    homingStorm() { rain2(6, -5, 14, 7, 3); foe(-14, 13, 4.4); curved(0, 7, -2, 15, -8, 14, 2.2, 4.5); },
    longRain() { rain2(0, -5, 21, 6, 5); clock(15, 13, 5.6); },
    rainCloak() { rain2(-3, -6, 16, 8, 4); shield(12, 9, 0.9); },
    stormrunner() { rain2(-7, -7, 14, 6.5, 3); hero(6, 11, 3.6); speed(-9, 13, 2, 8); arrow(10, 11, 21, 11, 2.4, 4.5); },
    lance() { foeCut(-9, 0, 5.8); foeCut(5, 0, 5.8); line(-21, 0, 13, 0, 2.6); bolt(16, 0, 0, 1.4); },
    wardingGlyphs() { rune(9, 3, 10); arrow(-22, 3, -9, 3, 2.4, 5.5); line(-6, -9, -6, 15, 2.8); },
    spikeBolts() { foeCut(1, 0, 7.5); line(-21, 0, 10, 0, 2.6); bolt(15, 0, 0, 1.3); },
    bloodBond() { hero(-16, 9, 4); horns(11, 7, 0.85); line(-10, 9, 1, 9, 2, [3, 2]); drop(-4, -5, 1.8); },
  };

  // ---------------------------------------------------------------- round 8: Maciej's three (2026-11-05): new ideas, not redraws --------
  const crack = (pts, w) => {   // a fissure: one filled shape, thick in the middle, thin at both ends
    const n = pts.length - 1, h = i => (0.35 + 0.65 * Math.sin(i / n * Math.PI)) * w * LW;
    ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y - h(i)));
    for (let i = n; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + h(i));
    ctx.closePath(); fill();
  };
  const R3 = {
    deepWind: {
      A() { hammer(0, 0.5, Math.PI, 1.5); line(-21, 18, 21, 18, 2.8); line(-14, 9, -20, 3, 2.2); line(14, 9, 20, 3, 2.2); },
      B() { hammer(-6, 1, -0.45, 1.4); clock(12, 11, 8.5); },
      C() { hammer(-13, -8, -0.75, 1.05); ctx.beginPath(); ctx.arc(-1, 3, 18, -1.5, 0.75); ctx.save(); ctx.setLineDash([4, 3.5]); strokeW(2.2); ctx.restore(); star(12, 15, 8.5, 8); },
    },
    faultLine: {
      A() { crack([[-23, -4], [-13, 3], [-6, -4], [3, 4]], 4.4); crack([[-1, 2], [3, 4], [11, -3], [14, -1], [23, -14]], 3); crack([[1, 2], [3, 4], [10, 10], [15, 8], [23, 15]], 2.6); },
      B() { line(-22, 15, 22, 15, 2.6); [[-18, 11], [-9, 16], [0, 21], [9, 26], [18, 32]].forEach(([x, h]) => { ctx.beginPath(); ctx.moveTo(x - 4.2, 14); ctx.lineTo(x, 14 - h); ctx.lineTo(x + 4.2, 14); ctx.closePath(); fill(); }); },
      C() { [[-19, 3.6], [-10.5, 4], [-1.5, 4.5], [7.5, 5]].forEach(([x, r]) => { ctx.beginPath(); ctx.arc(x, 0, r, 0, TAU); fill(); }); hero(17.5, 0, 3.2); ring(17.5, 0, 6.2, 1.9); },
    },
    tightFan: {
      A() { foe(13, 0, 7.5); shot(-17, -11, 3, -3, 1.9); shot(-18, 0, 3, 0, 1.9); shot(-17, 11, 3, 3, 1.9); },
      B() { line(-19, 0, 6, 0, 2.8); for (const x of [-3, 9, 21]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 11, -9.5); ctx.lineTo(x - 8, 0); ctx.lineTo(x - 11, 9.5); ctx.closePath(); fill(); } },
      C() { hero(-19, 0, 3.8); for (const y of [-6.5, 0, 6.5]) shot(-13, y, 20, y, 1.7); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-6, s * 20); ctx.lineTo(2, s * 13); ctx.lineTo(10, s * 20); strokeW(2.4); } },
    },
  };

  // ---------------------------------------------------------------- the carved glyph on its own layer --------------------------------
  // the carved glyph is drawn twice (a dark offset, then lit); destination-out cuts must stay inside the glyph pass, so each pass gets
  // its own layer: draw the glyph on an offscreen canvas and stamp it
  const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
  carvedGlyph = function (drawGlyph, rgb, dim) {
    const m = ctx.getTransform(), k = Math.hypot(m.a, m.b), R = Math.ceil(40 * k);
    if (layer.width !== 2 * R) { layer.width = layer.height = 2 * R; }
    const pass = (dx, dy, col, sh) => {
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, 2 * R, 2 * R); lctx.setTransform(k, 0, 0, k, R, R);
      const keep = ctx; ctx = lctx; try { ctx.translate(dx, dy); drawGlyph(col); } finally { ctx = keep; }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, m.e, m.f);
      if (sh) { ctx.shadowColor = sh; ctx.shadowBlur = 9 * k; }
      ctx.drawImage(layer, -R, -R); ctx.restore();
    };
    pass(-0.9, -0.9, 'rgba(0,0,0,0.8)', null);
    pass(0, 0, `rgb(${tintRgb(rgb, 0.3)})`, `rgba(${rgb},${dim ? 0.25 : 0.95})`);
  };

  // ---------------------------------------------------------------- the icon (style C) -----------------------------------------------
  const TIER_I = '255,196,130', TIER_II = '196,150,255';
  const TIER_III = { A: '205,218,255', B: '150,240,180', C: '95,243,255' };
  const WEIGHT = { A: 1, B: 1.3, C: 1.6 };
  const S = { iii: 'B', lw: 'B', keep: {}, v: { deepWind: 'C', faultLine: 'A', tightFan: 'A' } };   // Maciej 2026-11-05: tier III B, line B, all 17 redraws, round 8 C / A / A. keep[id]: true = round 6's drawing; v[id]: round 8's option
  const tierRgb = (t, iii = S.iii) => t === 0 ? TIER_I : t === 1 ? TIER_II : TIER_III[iii];
  function icon(id, t, x, y, s, dim, o = {}) {
    const old = o.old !== undefined ? o.old : !!S.keep[id], v = o.v !== undefined ? o.v : S.v[id], draw = R3[id] && R3[id][v] ? R3[id][v] : !old && NEW[id] ? NEW[id] : PICT[id];
    obsidianIcon(x, y, s, tierRgb(t, o.iii), false, col => {
      ctx.save(); ctx.scale(s / 52, s / 52); C = col; LW = WEIGHT[o.lw || S.lw]; draw(); LW = 1; ctx.restore();
    }, dim);
  }
  talentIcon = function (id, t, i, x, y, s, dim) { return icon(id, t, x, y, s, dim); };
  const KEYS = ['blade', 'rogue', 'maul', 'bow', 'volley', 'rain', 'staff', 'glyphs', 'summoner'];
  const KNAME = k => VARIANT_BY_ID[k] ? VARIANT_BY_ID[k].name : WEAPON_NAMES[k];
  const KEY_OF = { blade: 'blade', rogue: 'blade', maul: 'blade', bow: 'bow', volley: 'bow', rain: 'bow', staff: 'staff', glyphs: 'staff', summoner: 'staff' };
  function copyText(text, done) {   // navigator.clipboard is blocked on some file:// pages: a selected text box as the fallback
    const fallback = () => { const a = document.createElement('textarea'); a.value = text; Object.assign(a.style, { position: 'fixed', left: '20px', top: '20px', width: '640px', height: '60px', zIndex: 50 }); document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (ok) a.remove(); done(ok); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback); else fallback();
  }
  window.TK = { S, PICT, NEW, R3, icon, tierRgb, TIER_III, WEIGHT, KEYS, KNAME, KEY_OF, copyText };
})();
