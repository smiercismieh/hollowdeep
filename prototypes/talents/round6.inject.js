// Prototype (HD-052, 2026-11-01), round 6: the TALENT ICONS. Rounds 1-5 (HD-045, the screen) are in git up to d414c29; that screen is
// the game's own since 0.97.74 (17m), so this round injects into the real class panel and only replaces talentIcon.
//   python prototypes/game-proto.py prototypes/talents/round6.inject.js <out.html>   (sizes 1:1: letterbox + devicePixelRatio)
// Every icon sits in the game's obsidian frame (17j obsidianIcon, carved and lit from inside). Three styles for all 54 talents:
//   A  Pictogram: a small top-down diagram of the rule (the language of the base Blade's six glyphs from round 5: you = a filled dot,
//      a foe = a hollow ring, arcs / rings = reach and area, arrows = movement); cyan like today.
//   B  Skill + mark: the HUD's own skill glyph of the tier's slot (Attack / Special / Dash, 17j GLYPHS; tier III uses Dash, or a shield
//      when the talent is about damage taken) with a small mark in the corner that says what changes (faster, bigger, pierces, pulls...).
//   C  Pictogram in the tier's colour: A's drawing, the frame and glow in a colour per tier (I Attack warm, II Special violet, III ice).
// Views: the real class panel (one style), one tree in every style (with names), all nine trees in one style. Toolbar Polish, H hides it.
(() => {
  const TR = Math.PI / 180;
  // ---------------------------------------------------------------- drawing kit (the glyph box: about ±22 units, one colour c) --------
  let C = '#fff';
  const fill = () => { ctx.fillStyle = C; ctx.fill(); };
  const strokeW = (w) => { ctx.strokeStyle = C; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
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

  // ---------------------------------------------------------------- B: skill glyph + a mark --------------------------------------------
  // what the mark says (bottom right corner, in a cut-out disc): up = more / bigger, down = less, fast, slow / long, ring = area, pierce,
  // pull, push, shield = damage taken, feet = movement, clock = time, x = loses a thing, plus = more of it, link = triggers, target
  const MARKS = {
    up() { head(0, -1, -Math.PI / 2, 6); ctx.fillStyle = C; ctx.fillRect(-1.4, -1, 2.8, 6); },
    down() { head(0, 1, Math.PI / 2, 6); ctx.fillStyle = C; ctx.fillRect(-1.4, -5, 2.8, 6); },
    fast() { chev(1, 0, 0, 2, 4); },
    clock() { clock(0, 0, 5.4); },
    ring() { ring(0, 0, 5.4, 1.8); hero(0, 0, 1.8); },
    pierce() { ring(0, 0, 3.2, 1.5); line(-7, 0, 5, 0, 1.8); head(7.5, 0, 0, 3.4); },
    pull() { arrow(6, 0, -3, 0, 2, 4); line(-6, -5, -6, 5, 2); },
    push() { arrow(-6, 0, 4, 0, 2, 4); line(-7, -5, -7, 5, 2); },
    shield() { shield(0, 0, 0.62); },
    feet() { feet(0, -1, 0.62); },
    x() { cross(0, 0, 4); },
    plus() { line(-5, 0, 5, 0, 2.4); line(0, -5, 0, 5, 2.4); },
    link() { ring(-2.6, 0, 3, 1.6); ring(2.6, 0, 3, 1.6); },
    target() { ring(0, 0, 4.4, 1.6); line(0, -7, 0, -5, 1.6); line(0, 5, 0, 7, 1.6); line(-7, 0, -5, 0, 1.6); line(5, 0, 7, 0, 1.6); },
    swap() { arrow(-5, -2.5, 5, -2.5, 1.5, 3); arrow(5, 2.5, -5, 2.5, 1.5, 3); },
    narrow() { line(-3, -6, 0, 0, 1.8); line(3, -6, 0, 0, 1.8); hero(0, 1, 1.6); },
    wide() { line(-6, -4, 0, 1, 1.8); line(6, -4, 0, 1, 1.8); hero(0, 2, 1.6); },
  };
  // per talent: the base glyph (by slot unless set) and the mark
  const BMARK = {
    longEdge: 'up', quickHands: 'fast', rootedSpin: 'ring', piercingLunge: 'pierce', lightFeet: 'feet', footworkGuard: 'shield',
    flanker: 'wide', heartseeker: 'narrow', thickSmoke: 'clock', quickSmoke: 'fast', smokeCloak: 'shield', shadowRun: 'feet',
    quickWind: 'fast', deepWind: 'up', faultLine: 'plus', epicentre: 'ring', anchoredWind: 'x', rollingWind: 'feet',
    longshot: 'up', quickDraw: 'fast', wideFan: 'plus', tightFan: 'narrow', deflectingDraw: 'x', skirmisher: 'feet',
    closeQuarters: 'down', throughShot: 'pierce', focalRecall: 'target', barbedReturn: 'x', tripwire: 'link', arrowStep: 'feet',
    pinningDraw: 'target', quickNock: 'fast', homingStorm: 'target', longRain: 'clock', rainCloak: 'shield', stormrunner: 'feet',
    lance: 'pierce', scatter: 'plus', snapRune: 'fast', echoRune: 'plus', chargeWard: 'shield', strafingCasts: 'feet',
    repellingBolts: 'push', drawingBolts: 'pull', chainGlyphs: 'link', mineField: 'plus', wardingGlyphs: 'shield', fleetGlyphs: 'feet',
    markingBolts: 'target', spikeBolts: 'pierce', greaterDemon: 'up', boundStrikes: 'up', bloodBond: 'shield', soulSwap: 'swap',
  };
  const DEFENCE = { footworkGuard: 1, smokeCloak: 1, rainCloak: 1, chargeWard: 1, bloodBond: 1, wardingGlyphs: 1, deflectingDraw: 1, anchoredWind: 1 };
  const W_OF = { blade: 'blade', rogue: 'blade', maul: 'blade', bow: 'bow', volley: 'bow', rain: 'bow', staff: 'staff', glyphs: 'staff', summoner: 'staff' };
  function baseGlyph(key, t, id) {   // the HUD's own skill glyph for this tier (G.weapon / G.variant set for skillGlyphId)
    if (t === 2) return DEFENCE[id] ? null : 'dash';
    const ow = G.weapon, ov = G.variant; G.weapon = W_OF[key]; G.variant = VARIANT_BY_ID[key] ? key : null;
    try { return skillGlyphId(t === 0 ? 'Attack' : 'Special'); } finally { G.weapon = ow; G.variant = ov; }
  }

  // ---------------------------------------------------------------- the icon ---------------------------------------------------------
  const TIER_RGB = ['255,196,130', '196,150,255', '205,218,255'];   // C: I Attack warm, II Special violet, III ice
  const ST = { style: 'A', view: 'panel', w: 'blade', key: 'blade', open: true, cmp: true };
  const KEY_OF = { blade: 'blade', rogue: 'blade', maul: 'blade', bow: 'bow', volley: 'bow', rain: 'bow', staff: 'staff', glyphs: 'staff', summoner: 'staff' };
  function keyOfId(id) { for (const k in TALENT_TREES) for (let t = 0; t < 3; t++) { const i = TALENT_TREES[k][t].indexOf(id); if (i >= 0) return { key: k, t, i }; } return null; }
  function iconStyled(style, id, t, i, x, y, s, dim) {
    if (style === 'T') return ORIG_TI(id, t, i, x, y, s, dim);
    const rgb = style === 'C' ? TIER_RGB[t] : TC.rgb, K = keyOfId(id);
    obsidianIcon(x, y, s, rgb, false, col => {
      ctx.save(); ctx.scale(s / 52, s / 52); C = col;
      if (style === 'B') {
        const g = baseGlyph(K.key, t, id);
        ctx.save(); ctx.translate(-4, -4); ctx.scale(0.74, 0.74);
        if (g) { const GG = GLYPHS[g]; ctx.scale(0.88, 0.88); paintGlyph(GG, col); } else shield(0, 0, 1.9);
        ctx.restore();
        ctx.save(); ctx.translate(13, 13);   // the mark sits in a cut-out disc so it reads over the glyph
        ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fillStyle = '#000'; ctx.fill(); ctx.globalCompositeOperation = 'source-over';
        ring(0, 0, 9.5, 1.2); MARKS[BMARK[id]]();
        ctx.restore();
      } else (PICT[id] || (() => { ctx.font = `800 17px ${FONT_UI}`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 1); }))();
      ctx.restore();
    }, dim);
  }
  // the carved glyph is drawn twice (a dark offset, then lit); destination-out cuts must stay inside the glyph pass, so each pass gets
  // its own layer: draw the glyph on an offscreen canvas and stamp it
  const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
  const ORIG_CG = carvedGlyph;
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
  const ORIG_TI = talentIcon;
  talentIcon = function (id, t, i, x, y, s, dim) { return iconStyled(ST.style, id, t, i, x, y, s, dim); };

  // ---------------------------------------------------------------- the sheets -------------------------------------------------------
  const KEYS = ['blade', 'rogue', 'maul', 'bow', 'volley', 'rain', 'staff', 'glyphs', 'summoner'];
  const KNAME = k => VARIANT_BY_ID[k] ? VARIANT_BY_ID[k].name : WEAPON_NAMES[k];
  const SNAME = { T: 'Today', A: 'A  Pictogram', B: 'B  Skill + mark', C: 'C  Pictogram, tier colour' };
  function sheetTree() {   // one tree: four rows (today, A, B, C) x six talents, names under the icons (icon 62 px = the card's)
    ctx.fillStyle = 'rgba(8,6,18,0.97)'; ctx.fillRect(0, 0, 1280, 720);
    const tree = TALENT_TREES[ST.key];
    titleText(`${KNAME(ST.key)}  ·  talent icons`, 640, 96, 24, '#e9fdff', 'center');
    const xs = i => 300 + i * 150, ids = tree.flat();
    ids.forEach((id, j) => { const t = Math.floor(j / 2); text(`${['I', 'II', 'III'][t]} ${'AB'[j % 2]}`, xs(j), 126, 11, `rgb(${TIER_RGB[t]})`, 'center', '800'); });
    ['T', 'A', 'B', 'C'].forEach((sty, r) => {
      const y = 140 + r * 124;
      fitText(SNAME[sty], 70, y + 33, 150, 14, sty === ST.style ? '#ffe08a' : COLORS.ui, 'left', '800');
      ids.forEach((id, j) => { iconStyled(sty, id, Math.floor(j / 2), j % 2, xs(j) - 31, y, 62, false);
        fitText(TALENT_TEXT[id][0], xs(j), y + 80, 140, 12, COLORS.uiDim, 'center', '700'); });
    });
  }
  function sheetAll() {   // every tree in one style: nine rows x six talents
    ctx.fillStyle = 'rgba(8,6,18,0.97)'; ctx.fillRect(0, 0, 1280, 720);
    text(`All trees  ·  ${SNAME[ST.style]}`, 640, 82, 14, '#ffe08a', 'center', '800');
    KEYS.forEach((k, r) => {
      const y = 94 + r * 62;
      fitText(KNAME(k), 290, y + 28, 150, 14, '#ffffff', 'right', '800');
      TALENT_TREES[k].flat().forEach((id, j) => {
        const x = 320 + j * 108 + Math.floor(j / 2) * 30;
        iconStyled(ST.style, id, Math.floor(j / 2), j % 2, x, y, 56, false);
        if (ST.names) fitText(TALENT_TEXT[id][0], x + 28, y + 61, 100, 10, COLORS.uiDim, 'center', '600');
      });
    });
  }
  const ORIG_HUB = drawHub;
  drawHub = function () {
    if (ST.view === 'tree') { UI.buttons.length = 0; return sheetTree(); }
    if (ST.view === 'all') { UI.buttons.length = 0; return sheetAll(); }
    G.classOpen = KEY_OF[ST.key]; return ORIG_HUB();
  };
  const ORIG_TS = tierState;
  tierState = function (key, t) { return ST.open ? 'open' : ORIG_TS(key, t); };

  // ---------------------------------------------------------------- toolbar -----------------------------------------------------------
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexDirection: 'column', gap: '4px', font: '600 12px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.92)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550', maxWidth: '96vw' });
  ['mousedown', 'mouseup', 'click', 'contextmenu', 'wheel'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation()));
  function selectKey(k) {
    ST.key = k; const w = KEY_OF[k]; HD.Save.data.weapon = w; G.classOpen = w; TUI.w = w; TUI.sel = VARIANT_BY_ID[k] ? VARIANT_BY_ID[k].slot : 1;
  }
  function render() {
    bar.innerHTML = '';
    let row;
    const newRow = () => { row = document.createElement('div'); Object.assign(row.style, { display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' }); bar.appendChild(row); };
    const lab = t => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = 0.7; row.appendChild(s); };
    const btn = (t, on, f, tip = '') => { const b = document.createElement('button'); b.textContent = t; b.title = tip; Object.assign(b.style, { font: 'inherit', padding: '3px 8px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid ' + (on ? '#5ff3ff' : '#3a3550'), background: on ? '#123a44' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); render(); b.blur(); }; row.appendChild(b); };
    newRow(); lab('Widok:');
    [['panel', 'Panel klasy w grze'], ['tree', 'Jedno drzewko: wszystkie style'], ['all', 'Wszystkie drzewka: jeden styl']].forEach(([k, t]) => btn(t, ST.view === k, () => { ST.view = k; }));
    newRow(); lab('Styl:');
    [['T', 'Dziś (I A, II B…)'], ['A', 'A · piktogram'], ['B', 'B · ikona umiejętności + znak'], ['C', 'C · piktogram w kolorze tieru']].forEach(([k, t]) => btn(t, ST.style === k, () => { ST.style = k; }));
    if (ST.view === 'all') btn(ST.names ? 'nazwy: tak' : 'nazwy: nie', ST.names, () => { ST.names = !ST.names; });
    newRow(); lab('Drzewko:');
    KEYS.forEach(k => btn(KNAME(k), ST.key === k, () => selectKey(k)));
    if (ST.view === 'panel') btn(ST.open ? 'tiery: otwarte' : 'tiery: jak w zapisie (zamknięte)', ST.open, () => { ST.open = !ST.open; }, 'zamknięte = przygaszone ikony (dim)');
    lab('   kliknięcie talentu w panelu = wybór · H: ukryj pasek');
  }
  addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; }, true);
  addEventListener('load', () => {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1;
    variantOpen = () => true;
    HD.setManual(false); HD.setBot(false); HD.goHub(); selectKey('blade'); Input.clear();
    document.body.appendChild(bar); render();
  });
  window.PROTO = { ST, render, selectKey, PICT, MARKS, BMARK };
})();
