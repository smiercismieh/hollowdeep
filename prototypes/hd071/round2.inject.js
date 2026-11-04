// HD-071 stage 0, ROUND 2 (2026-11-04): concept sheet of the Occultist's weapons, STILL FRAMES ONLY.
// python prototypes/game-proto.py prototypes/hd071/round2.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.82; sizes 1:1)
// Maciej on round 1 (concepts.inject.js, 14:44): Staff C (forked staff), Glyphs C (rune scroll), Binder E (horned skull). His notes:
// - Staff C: the top joins the shaft oddly (round 1: a square iron block wider than the shaft + a gem on it + horns from its corners). Three joins here.
// - Glyphs: the scroll as a classic OFF-HAND to a one-handed weapon, seen e.g. while casting the Special. So Glyphs leaves the two-hand hold of the
//   morning's decision: a one-handed weapon in the near hand, the scroll in the far one. Three one-handed weapons x three places for the scroll at rest
//   (at the hip / hidden / rolled in the far hand); a "Special (sketch)" pose shows the scroll unrolled. The pose itself is the mockup's question.
// - Binder E: the skull needs more detail, the shaft (its top above all) is too thick. Round 1 drew every shaft 2.9-3.2 units wide, today's staff is
//   2.6: every shaft here is 2.6 at most, Binder's tapers to 2.0 under the skull. Three skulls, each 1.15x round 1's size (same for all three).
// Rig and grips as in round 1 (arms C, far arm behind the body with a darker fist). Every capture pins AT and the staff blend (KNOWN_ISSUES #174).
// Drawing only: no G.rng; nothing written to G but what the game's own drawing writes.
(() => {
  const VARS = ['staff', 'glyphs', 'summoner'], VNAME = { staff: 'Staff', glyphs: 'Glyphs', summoner: 'Binder' };
  const OPTS = { staff: ['R1', 'C1', 'C2', 'C3'], glyphs: ['R1', 'A', 'B', 'C'], summoner: ['R1', 'E1', 'E2', 'E3'] };
  const PICK = { staff: [], glyphs: [], summoner: [], scroll: null };
  const SCROLL = { hip: 'u pasa', hidden: 'ukryty', hand: 'zwinięty w drugiej dłoni' }, SCROLL_K = Object.keys(SCROLL);
  const UI = { page: 'decide', view: 'cmp', ang: 0, pose: 'rest', scroll: 'hip', focus: null, err: '', copied: 0, copyText: '' };
  const HD71 = { on: false, c: null, pose: 'rest', scroll: 'hip' }; window.HD71 = HD71;
  variantOpen = () => true;
  Sfx.play = () => {};
  const SRC1 = drawLookProfile.toString()
    .replace("if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'bow')", "if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'staff' && window.HD71.on) window.HD71.rig(p, r, P, RL); else if (G.weapon === 'bow')")
    .replace("if (G.weapon === 'staff') drawStaffSide(p, r);", "if (G.weapon === 'staff' && !window.HD71.on) drawStaffSide(p, r);");
  if ((SRC1.match(/HD71/g) || []).length !== 3) throw new Error('HD-071: drawLookProfile hook not found (needs dist 0.97.82)');
  (0, eval)(SRC1);

  // ----------------------------------------------------------------------------------------------------------------- drawing helpers (weapon frame)
  const OL = () => COLORS.outline;
  const WOOD = ['#8a6448', '#5a3d2c', '#2e1f19'], DWOOD = ['#6a5068', '#3e2c45', '#1a1220'], IRON = ['#b9c0d6', '#666f8e', '#262b40'], BONE = ['#f2ecdc', '#c9bfa4', '#6e6652'];
  const VIO = STAFF_RGB, LIGHT = '#efe2ff';
  function shaft(a, b, w, cols, kink = 0) {   // round 1's even shaft (the R1 columns)
    const path = () => { ctx.beginPath(); ctx.moveTo(a, 0); ctx.quadraticCurveTo((a + b) / 2, kink, b, 0); };
    ctx.lineCap = 'round'; path(); ctx.strokeStyle = OL(); ctx.lineWidth = w + 2.4; ctx.stroke();
    const g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]);
    path(); ctx.strokeStyle = g; ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,235,210,0.22)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(a + 1, -w * 0.28); ctx.quadraticCurveTo((a + b) / 2, kink - w * 0.5, b - 1, -w * 0.28); ctx.stroke();
  }
  function taperPath(a, b, w0, w1) { ctx.beginPath(); ctx.moveTo(a, -w0 / 2); ctx.lineTo(b, -w1 / 2); ctx.arc(b, 0, w1 / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(a, w0 / 2); ctx.arc(a, 0, w0 / 2, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); }
  function taper(a, b, w0, w1, cols, outlineOnly = 0) {   // a shaft narrowing from w0 to w1; outlineOnly: 1 = just the outline, 2 = just the fill
    if (outlineOnly !== 2) { taperPath(a, b, w0 + 2.4, w1 + 2.4); ctx.fillStyle = OL(); ctx.fill(); }
    if (outlineOnly === 1) return;
    const g = ctx.createLinearGradient(0, -w0, 0, w0); g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]);
    taperPath(a, b, w0, w1); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,235,210,0.22)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(a + 1, -w0 * 0.24); ctx.lineTo(b - 1, -w1 * 0.24); ctx.stroke();
  }
  function band(x, w, col = '#d8deec') { ctx.fillStyle = col; ctx.strokeStyle = OL(); ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(x - 1.3, -w * 0.72, 2.6, w * 1.44); ctx.fill(); ctx.stroke(); }
  function add(f) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); }
  const vglow = (x, y, R, a, rgb = VIO) => add(() => glow(x, y, R, rgb, a));
  function fillOut(path, fill, lw = 1.1) { path(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = OL(); ctx.stroke(); }
  function line2(path, w, col) { path(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OL(); ctx.lineWidth = w + 2; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
  const P = pts => () => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); };
  const lin = (x0, y0, x1, y1, cs) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
  function radial(x, y, R, c0, c1, c2) { const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R); g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2); return g; }
  function gem(x, y, h, w, k = 0.5) {
    ctx.beginPath(); ctx.moveTo(x - h, y); ctx.lineTo(x, y - w); ctx.lineTo(x + h * 1.15, y); ctx.lineTo(x, y + w); ctx.closePath();
    ctx.fillStyle = '#7d4fd6'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - h, y); ctx.lineTo(x, y - w); ctx.lineTo(x + h * 1.15, y); ctx.closePath(); ctx.fillStyle = k > 0.5 ? LIGHT : '#c6a6ff'; ctx.fill();
  }
  function rune(x, y, s, a = 0.9) {
    add(() => { glow(x, y, s * 2.6, VIO, 0.55 * a); ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.7, y); ctx.closePath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.stroke(); });
  }
  function chain(x0, y0, x1, y1, n, w = 1.6) {
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u), a = Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? Math.PI / 2 : 0);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, w * 1.15, w * (i % 2 ? 0.45 : 0.75), 0, 0, TAU);
      ctx.lineWidth = 2.2; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = '#a3abc4'; ctx.stroke(); ctx.restore();
    }
  }
  const sway = (k = 1) => Math.sin(AT * 2.2) * 0.12 * k;
  function spark(x, a) {   // the forked staff's arc between the tips (thicker than round 1's: 1.5 units + a glow)
    vglow(x, 0, 8, 0.6);
    add(() => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(200,160,255,0.55)'; ctx.lineWidth = 3;
      const zz = () => { ctx.beginPath(); ctx.moveTo(x + 0.4, -a); ctx.lineTo(x - 1.6, -a * 0.4); ctx.lineTo(x + 0.8, a * 0.1); ctx.lineTo(x - 1.2, a * 0.55); ctx.lineTo(x + 0.4, a); };
      zz(); ctx.stroke(); ctx.strokeStyle = 'rgba(246,236,255,0.98)'; ctx.lineWidth = 1.3; zz(); ctx.stroke(); });
  }
  function tipCap(x, y, sgn) { fillOut(P([[x - 2.2, y - sgn * 0.6], [x + 2.4, y - sgn * 0.5], [x - 1.4, y + sgn * 1.6]]), IRON[0], 0.9); }

  // ---- the skull (Binder E): local upright frame (+x forward, +y down), drawn at s = 1.15 x round 1
  function skull(o) {
    const s = 1.15; ctx.save(); ctx.scale(s, s); ctx.lineJoin = 'round';
    const boneG = () => lin(0, -6, 0, 4.6, [BONE[0], BONE[1]]);
    const hornSwept = (dx, col) => {
      fillOut(() => { ctx.beginPath(); ctx.moveTo(-2.4 + dx, -4.3); ctx.bezierCurveTo(-5.4 + dx, -5.0, -7.6 + dx, -7.4, -8.8 + dx, -11.2); ctx.bezierCurveTo(-6.6 + dx, -8.6, -3.6 + dx, -6.9, 0.4 + dx, -5.2); ctx.closePath(); }, col, 1);
      ctx.strokeStyle = 'rgba(90,78,58,0.85)'; ctx.lineWidth = 0.7;   // ridges across the horn
      for (const [x, y, a] of [[-3.0, -5.1, 0.9], [-5.0, -6.2, 1.0], [-6.8, -8.0, 1.2]]) { ctx.beginPath(); ctx.moveTo(x + dx - Math.cos(a) * 0.9, y - Math.sin(a) * 0.9 + 0.2); ctx.lineTo(x + dx + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9); ctx.stroke(); }
    };
    const hornRam = (dx, col, w) => {   // a curl round the side of the skull, tapering to the tip
      const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18, a = -1.9 - u * 4.4, R = 5.2 - u * 3.0; pts.push([-2.0 + dx + Math.cos(a) * R, -1.6 + Math.sin(a) * R * 0.95]); }
      for (const pass of [0, 1]) for (let i = 0; i < pts.length - 1; i++) { const u = i / 18; ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.lineCap = 'round'; ctx.lineWidth = (w * (1 - u * 0.7)) + (pass ? 0 : 2); ctx.strokeStyle = pass ? col : OL(); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(90,78,58,0.8)'; ctx.lineWidth = 0.6; for (const i of [3, 6, 9, 12]) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2, h = w * (1 - i / 18 * 0.7) * 0.5; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * h, y - Math.sin(a) * h); ctx.lineTo(x + Math.cos(a) * h, y + Math.sin(a) * h); ctx.stroke(); }
    };
    if (o.horn === 'mask') {   // the demon's own mask (C2): a dark hood with its tip falling back, a bone face plate, two small horns, one eye
      const DMi = DM;
      fillOut(() => smoothShape(ctx, [[-1.6, -6.8], [2.6, -7.8], [5.8, -5.6], [5.2, -1.6], [3.6, 3.2], [0.6, 5.4], [-3.6, 5.0], [-6.6, 2.2], [-8.6, -1.4], [-10.6, -3.6], [-6.6, -4.6]]), lin(0, -8, 0, 5, [DMi.ink0, DMi.ink1, DMi.ink2]), 1.2);
      ctx.strokeStyle = 'rgba(4,3,20,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1.8, -5.6); ctx.quadraticCurveTo(-4.2, -1, -2.6, 4); ctx.stroke();
      for (const [x0, x1, x2, col] of [[0.6, -1.6, -5.2, BONE[1]], [4.0, 4.4, 1.6, BONE[0]]]) fillOut(() => { ctx.beginPath(); ctx.moveTo(x0 - 0.8, -5.4); ctx.quadraticCurveTo(x1, -10, x2, -11.6); ctx.quadraticCurveTo(x1 + 1.8, -8.8, x0 + 1, -5.2); ctx.closePath(); }, col, 1);
      fillOut(() => smoothShape(ctx, [[0.4, -5.6], [5.4, -4.6], [7.4, -1.0], [6.6, 1.8], [4.4, 3.6], [2.2, 3.0], [1.0, 0.8]]), boneG(), 1.1);
      ctx.strokeStyle = 'rgba(110,98,74,0.85)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(2.4, 0.6); ctx.quadraticCurveTo(4.6, 1.4, 6.4, 0.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4.2, 2.2); ctx.lineTo(4.6, 3.4); ctx.moveTo(5.4, 2.0); ctx.lineTo(5.6, 3.0); ctx.stroke();
      ctx.fillStyle = '#1a1033'; ctx.beginPath(); ctx.ellipse(4.6, -1.8, 1.5, 1.1, -0.2, 0, TAU); ctx.fill();
      vglow(4.6, -1.8, 5, 0.8); add(() => { circlePath(ctx, 4.8, -1.8, 0.9); ctx.fillStyle = '#f2ecff'; ctx.fill(); });
      ctx.restore(); return;
    }
    if (o.horn === 'swept') hornSwept(1.6, BONE[2]); else hornRam(1.4, BONE[2], 2.4);   // the far horn, behind the skull
    ctx.save(); ctx.translate(0, 2.0); ctx.rotate(o.jaw || 0);   // the jaw, hinged under the cheek
    fillOut(P([[-0.4, 0.0], [4.6, 1.0], [4.6, 2.2], [1.8, 2.8], [-0.8, 1.6]]), BONE[1], 1);
    ctx.strokeStyle = OL(); ctx.lineWidth = 0.55; for (const x of [2.6, 3.4, 4.2]) { ctx.beginPath(); ctx.moveTo(x, 0.7); ctx.lineTo(x, 1.4); ctx.stroke(); }
    ctx.restore();
    fillOut(() => smoothShape(ctx, [[-4.6, 0.2], [-4.4, -2.8], [-2.6, -4.9], [0.4, -5.6], [3.0, -4.7], [4.6, -3.0], [4.4, -1.7], [5.6, -0.2], [5.8, 1.4], [5.0, 2.4], [2.0, 2.4], [0.0, 1.6], [-2.4, 2.0], [-4.0, 1.4]]), boneG(), 1.1);
    fillOut(P([[2.2, 1.9], [5.1, 2.0], [4.8, 2.9], [2.4, 2.8]]), BONE[0], 0.7);   // the upper teeth
    ctx.strokeStyle = OL(); ctx.lineWidth = 0.55; for (const x of [3.0, 3.8, 4.5]) { ctx.beginPath(); ctx.moveTo(x, 2.0); ctx.lineTo(x, 2.8); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(96,84,62,0.85)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0.6, -3.2); ctx.quadraticCurveTo(2.8, -3.6, 4.6, -2.6); ctx.stroke();   // the brow ridge
    ctx.beginPath(); ctx.moveTo(0.4, 1.0); ctx.quadraticCurveTo(2.2, 0.2, 3.8, 1.0); ctx.stroke();      // the cheekbone
    ctx.lineWidth = 0.65; ctx.beginPath(); ctx.moveTo(-0.6, -5.4); ctx.lineTo(-0.1, -4.3); ctx.lineTo(-0.9, -3.4); ctx.lineTo(-0.5, -2.6); ctx.stroke();   // a crack
    ctx.fillStyle = '#1a1033'; ctx.beginPath(); ctx.moveTo(4.8, -0.6); ctx.lineTo(5.4, 0.7); ctx.lineTo(4.5, 0.8); ctx.closePath(); ctx.fill();   // the nose
    ctx.beginPath(); ctx.ellipse(2.6, -1.3, 1.55, 1.25, 0, 0, TAU); ctx.fill();   // the socket
    vglow(2.6, -1.3, 5, 0.75); add(() => { circlePath(ctx, 2.8, -1.3, 0.85); ctx.fillStyle = '#f2ecff'; ctx.fill(); });
    if (o.horn === 'swept') hornSwept(0, BONE[1]); else hornRam(0, BONE[1], 2.6);   // the near horn, over the skull
    ctx.restore();
  }
  function binderShaft(L) {   // 2.6 tapering to 2.0, an iron cup under the skull, a thin pact cord
    const e = L * 0.82;
    taper(0, e, 2.6, 2.0, DWOOD); band(L * 0.04, 2.6); band(L * 0.42, 2.4);
    ctx.strokeStyle = '#8a5ad6'; ctx.lineWidth = 0.9; for (let x = e - 5.2; x < e - 1.4; x += 1.5) { ctx.beginPath(); ctx.moveTo(x, -1.6); ctx.lineTo(x + 0.9, 1.6); ctx.stroke(); }
    fillOut(P([[e - 1.2, -1.6], [e + 2.4, -2.9], [e + 2.4, 2.9], [e - 1.2, 1.6]]), lin(0, -3, 0, 3, IRON), 1);
  }

  // ---- the scroll (Glyphs' off-hand)
  function scrollRolled(len = 8, rad = 1.5) {   // local frame: the roll along +x, centred
    for (const s of [-1, 1]) { circlePath(ctx, s * (len / 2 + 0.6), 0, 1.25); ctx.fillStyle = '#5a3d2c'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke(); }
    fillOut(P([[-len / 2, -rad], [len / 2, -rad], [len / 2, rad], [-len / 2, rad]]), lin(0, -rad, 0, rad, ['#f6efdc', '#d8cba8', '#9c8e6c']), 0.9);
    fillOut(P([[-0.9, -rad - 0.3], [0.9, -rad - 0.3], [0.9, rad + 0.3], [-0.9, rad + 0.3]]), '#7d4fd6', 0.8);
    vglow(0, 0, 5, 0.6);
  }
  function scrollOpen(w = 7, h = 9.5) {   // origin: the top roller's centre; the sheet hangs down
    fillOut(() => { ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 - 0.3, h); ctx.quadraticCurveTo(0, h + 0.8, -w / 2 + 0.3, h); ctx.closePath(); }, lin(-w / 2, 0, w / 2, 0, ['#cfc2a0', '#f1e9d3', '#d9ccab']), 1);
    ctx.strokeStyle = 'rgba(125,79,214,0.8)'; ctx.lineWidth = 0.7; for (const y of [1.6, 7.2, 8.4]) { ctx.beginPath(); ctx.moveTo(-w / 2 + 1, y); ctx.lineTo(w / 2 - 1.4, y); ctx.stroke(); }
    vglow(0, h * 0.46, 10, 0.55); rune(0, h * 0.46, 2.3, 1);
    for (const y of [0, h + 0.3]) line2(() => { ctx.beginPath(); ctx.moveTo(-w / 2 - 1, y); ctx.lineTo(w / 2 + 1, y); }, 1.8, '#6a4a34');
  }

  // ----------------------------------------------------------------------------------------------------------------- the concepts
  // R1 = Maciej's round-1 pick, drawn by round 1's code. pole / chest grips as in round 1; 'one' = Glyphs: a one-handed weapon + the scroll.
  const C = {
    staff: {
      R1: { name: 'Runda 1: C', hold: 'pole', len: 36, line: 'Twój wybór z rundy 1: żelazny klocek szerszy niż drzewce, klejnot na nim, rogi z jego rogów.', risk: 'To połączenie wyglądało dziwnie (Twoja uwaga).',
        draw(L) {
          const e = L * 0.7; shaft(0, e + 1.5, 3, WOOD, -1); band(L * 0.04, 3); band(L * 0.42, 3);
          ctx.fillStyle = IRON[1]; ctx.strokeStyle = OL(); ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(e - 2, -2.6, 4.5, 5.2); ctx.fill(); ctx.stroke();
          for (const s of [-1, 1]) { line2(() => { ctx.beginPath(); ctx.moveTo(e + 1, s * 1); ctx.bezierCurveTo(e + 5, s * 6.8, L - 6, s * 7.4, L, s * 3.4); }, 2, IRON[0]); circlePath(ctx, L + 0.2, s * 3.4, 1.4); ctx.fillStyle = LIGHT; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke(); }
          vglow(L - 1, 0, 11, 0.75); add(() => { ctx.strokeStyle = 'rgba(240,226,255,0.95)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(L + 0.2, -3); ctx.lineTo(L - 1.6, -1.2); ctx.lineTo(L + 0.6, 0.4); ctx.lineTo(L - 1.2, 1.8); ctx.lineTo(L + 0.2, 3); ctx.stroke(); });
          gem(e + 4.5, 0, 2.2, 1.8, 0.4); markPlayerMuzzle(L - 1, 0);
        } },
      C1: { name: 'Rozwidlona gałąź', hold: 'pole', len: 36, line: 'Drzewce samo rozchodzi się w dwie drewniane gałęzie (jeden kontur, bez okucia), końce w małych żelaznych grotach, iskra między nimi.',
        crowd: 'Rozpoznasz go po drewnianym widelcu z iskrą nad głową.', risk: 'Najbardziej organiczny: drewniane U może czytać się jako proca albo patyk; groty mają 2-3 px.', look: 'czy przejście drzewca w gałęzie jest jednym kształtem, bez szwu',
        draw(L) {
          const s = L * 0.6, br = sg => () => { ctx.beginPath(); ctx.moveTo(s - 4, 0); ctx.bezierCurveTo(s + 2, sg * 0.8, L - 10, sg * 8.8, L - 1.2, sg * 4.2); };
          taper(0, s, 2.6, 2.4, WOOD, 1); for (const sg of [-1, 1]) { br(sg)(); ctx.lineCap = 'round'; ctx.strokeStyle = OL(); ctx.lineWidth = 1.9 + 2.4; ctx.stroke(); }   // one outline for all three
          for (const sg of [1, -1]) { br(sg)(); ctx.strokeStyle = sg > 0 ? '#4a3222' : '#7a5a40'; ctx.lineWidth = 1.9; ctx.stroke(); }
          taper(0, s, 2.6, 2.4, WOOD, 2); band(L * 0.04, 2.6); band(L * 0.44, 2.6);
          for (const sg of [-1, 1]) tipCap(L - 0.6, sg * 4.1, sg);
          spark(L + 0.2, 3.4); markPlayerMuzzle(L, 0);
        } },
      C2: { name: 'Żelazne okucie', hold: 'pole', len: 36, line: 'Drzewce wchodzi w stożkowe okucie, które zwęża się płynnie do jego grubości; z wylotu okucia wychodzą dwa żelazne rogi.',
        crowd: 'Rozpoznasz go po żelaznym U nad głową, które wyrasta ze stożka.', risk: 'Najbliżej rundy 1 (żelazo), ale bez klocka i klejnotu; rogi i okucie w jednym kolorze zlewają się w 1:1 w jeden kształt Y.', look: 'czy stożek okucia wygląda na część kostura, a nie doklejoną',
        draw(L) {
          const s = L * 0.6, m = L * 0.72;
          for (const sg of [-1, 1]) line2(() => { ctx.beginPath(); ctx.moveTo(m - 2.4, sg * 1.2); ctx.bezierCurveTo(m + 2.6, sg * 7.4, L - 5, sg * 8.4, L, sg * 4.2); }, 1.9, IRON[0]);
          taper(0, s + 1, 2.6, 2.4, WOOD); band(L * 0.04, 2.6); band(L * 0.44, 2.6);
          fillOut(P([[s - 1.2, -1.6], [m, -2.5], [m + 0.4, 0], [m, 2.5], [s - 1.2, 1.6]]), lin(0, -3, 0, 3, IRON), 1);
          ctx.strokeStyle = 'rgba(30,34,52,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(s + 2.2, -1.9); ctx.lineTo(s + 2.2, 1.9); ctx.stroke();
          vglow(m - 3.4, 0, 4, 0.7); add(() => { circlePath(ctx, m - 3.4, 0, 0.8); ctx.fillStyle = LIGHT; ctx.fill(); });
          for (const sg of [-1, 1]) tipCap(L - 0.2, sg * 4.2, sg);
          spark(L + 0.4, 3.5); markPlayerMuzzle(L, 0);
        } },
      C3: { name: 'Rogi na rzemieniu', hold: 'pole', len: 36, line: 'Dwa kościane rogi przywiązane rzemieniem po bokach końca drzewca; ich podstawy leżą na drzewcu, więc połączenie to wiązanie.',
        crowd: 'Rozpoznasz go po jasnym U z kości nad głową.', risk: 'Kość to też materiał czaszki Bindera (E): dwa Occultisty z jasną kością u góry. Rzemień (3 paski) w 1:1 to jedna ciemna plama.', look: 'czy wiązanie czyta się jako rzemień, a nie jako opaska',
        draw(L) {
          const s = L * 0.7, b0 = L * 0.5;
          taper(0, s, 2.6, 2.3, WOOD); band(L * 0.04, 2.6); band(L * 0.36, 2.6);
          for (const sg of [-1, 1]) line2(() => { ctx.beginPath(); ctx.moveTo(b0, sg * 1.7); ctx.bezierCurveTo(s, sg * 2.2, L - 8, sg * 8.6, L + 0.6, sg * 3.8); }, 2.3, sg < 0 ? BONE[0] : BONE[1]);
          for (const x of [b0 + 2.2, b0 + 4.6, b0 + 7.0]) line2(() => { ctx.beginPath(); ctx.moveTo(x - 0.8, -3.2); ctx.lineTo(x + 0.8, 3.2); }, 1.3, '#4a3462');
          spark(L + 0.2, 3.3); markPlayerMuzzle(L, 0);
        } },
    },
    glyphs: {
      R1: { name: 'Runda 1: C', hold: 'chest', at: [0.56, 0], hands: { near: [5.2, 1.6], far: [-4.6, -1.2] }, line: 'Twój wybór z rundy 1: zwój oburącz przed piersią (bez pozy Speciala).', risk: 'Twoja uwaga: lepiej jako offhand do broni jednoręcznej.',
        draw() {
          const x0 = -4.6, x1 = 5.2; vglow(0.6, -0.4, 12, 0.45);
          fillOut(() => { ctx.beginPath(); ctx.moveTo(x0, -6.2); ctx.quadraticCurveTo(0.6, -5.2, x1, -6.6); ctx.lineTo(x1, 5.4); ctx.quadraticCurveTo(0.6, 6.4, x0, 5.6); ctx.closePath(); }, lin(x0, 0, x1, 0, ['#cfc2a0', '#f1e9d3', '#d9ccab']), 1);
          ctx.strokeStyle = 'rgba(125,79,214,0.8)'; ctx.lineWidth = 0.75; for (let i = 0; i < 4; i++) { const y = -3.6 + i * 2.4; ctx.beginPath(); ctx.moveTo(x0 + 1.6, y); ctx.lineTo(x1 - 2 - (i % 2) * 2, y - 0.3); ctx.stroke(); }
          rune(0.6, -0.4, 2, 0.9);
          for (const x of [x0, x1]) { line2(() => { ctx.beginPath(); ctx.moveTo(x, -8); ctx.lineTo(x, 7); }, 2.2, '#6a4a34'); for (const y of [-8.6, 7.6]) { circlePath(ctx, x, y, 1.5); ctx.fillStyle = IRON[0]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke(); } }
          markPlayerMuzzle(0.6, -0.4);
        } },
      A: { name: 'Różdżka', hold: 'one', thR: -1.2, thS: 0.36, line: 'Krótka hebanowa różdżka z kościaną gałką i fioletowym odłamkiem na końcu; w drugiej ręce zwój.',
        crowd: 'Rozpoznasz ją po krótkim jasnym punkcie przed piersią (o połowę niższym niż kostur Staffa).', risk: 'Klasyka, więc najmniej charakteru; w 1:1 różdżka ma ok. 25 px i w tłumie zostaje fioletowy punkt.', look: 'czy różdżka nie wygląda jak skrócony kostur Staffa',
        draw(L, A, spec) {
          taper(-3.6, 19, 2.1, 1.5, ['#5a4a6a', '#2c2238', '#120c1a']);
          circlePath(ctx, -4.6, 0, 1.7); ctx.fillStyle = BONE[0]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
          band(4.2, 2.0, '#d8deec');
          vglow(20.6, 0, spec ? 13 : 9, spec ? 0.95 : 0.7);
          fillOut(P([[17.8, 0], [19.6, -1.9], [24.2, -0.3], [19.6, 1.7]]), '#a27ef0', 1); fillOut(P([[17.8, 0], [19.6, -1.9], [24.2, -0.3]]), LIGHT, 0.6);
          markPlayerMuzzle(23.6, 0);
        } },
      B: { name: 'Pióro', hold: 'one', thR: 1.88, thS: 0.45, line: 'Długie pióro rytualne ze stalówką; Glyphs pisze nim runy ze zwoju; stalówka świeci, lotka jasna z fioletowym rdzeniem.',
        crowd: 'Rozpoznasz je po jasnej lotce przy pięści i świecącym czubku.', risk: 'Pióro jest blisko lotek strzał Rangera (kołczan, Volley); w 1:1 lotka ma ok. 13 px.', look: 'czy lotka czyta się jako pióro do pisania, a nie strzała',
        draw(L, A, spec) {
          const vane = sg => () => { ctx.beginPath(); ctx.moveTo(-1.6, 0); ctx.bezierCurveTo(-4, sg * 3.2, -10, sg * 3.4, -12.6, sg * 0.6); ctx.lineTo(-12.2, 0); ctx.closePath(); };
          fillOut(vane(1), lin(0, 0, 0, 3, ['#d9cff0', '#9a8ac0']), 0.9); fillOut(vane(-1), lin(0, -3, 0, 0, ['#f6f1ff', '#c8bde6']), 0.9);
          ctx.strokeStyle = 'rgba(110,90,160,0.75)'; ctx.lineWidth = 0.6; for (const x of [-4, -6.4, -8.8]) for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 1.6, sg * 2.4); ctx.stroke(); }
          line2(() => { ctx.beginPath(); ctx.moveTo(-12.4, 0); ctx.lineTo(1.2, 0); }, 1, '#efe8ff');
          fillOut(P([[0.6, -1.3], [5.4, -0.5], [7.4, 0], [5.4, 0.5], [0.6, 1.3]]), lin(0, -1.3, 0, 1.3, IRON), 0.9);
          vglow(7.2, 0, spec ? 11 : 7, spec ? 0.95 : 0.75); add(() => { circlePath(ctx, 7.2, 0, 0.9); ctx.fillStyle = LIGHT; ctx.fill(); });
          markPlayerMuzzle(7.2, 0);
        } },
      C: { name: 'Kadzielnica', hold: 'one', thR: -0.45, thS: -0.3, line: 'Krótka rączka z łańcuszkiem i ażurową kulą, w której tli się fiolet; z otworów idzie dym, którym Glyphs kreśli runy.',
        crowd: 'Rozpoznasz ją po świecącej kuli zwieszonej przed sobą.', risk: 'Wisząca świecąca kula jest bliska latarni Bindera z rundy 1 (C, niewybranej); dym w grze to dodatkowy efekt (koszt w tłumie).', look: 'czy kula wisi przed postacią i nie zasłania pięści',
        draw(L, A, spec) {
          taper(-2.4, 7.6, 1.9, 1.6, IRON); circlePath(ctx, -3.2, 0, 1.4); ctx.fillStyle = IRON[0]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
          line2(() => { ctx.beginPath(); ctx.arc(8.6, 0, 1.2, 0, TAU); }, 0.9, IRON[0]);
          A.hang(8.6, 0, () => {
            ctx.rotate(sway(0.5) + (spec ? -0.35 : 0)); chain(0, 1.2, 0, 5.6, 3, 1.1);
            ctx.translate(0, 8.8); vglow(0, 0, spec ? 14 : 11, spec ? 0.95 : 0.75);
            circlePath(ctx, 0, 0, 3.3); ctx.fillStyle = lin(-3, -3, 3, 3, ['#9aa3bd', '#4a5170', '#22263a']); ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke();
            ctx.strokeStyle = 'rgba(20,22,36,0.8)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-3.3, 0); ctx.lineTo(3.3, 0); ctx.stroke();
            add(() => { ctx.fillStyle = 'rgba(230,206,255,0.95)'; for (const [x, y] of [[-1.4, -1.4], [1.2, -1.6], [-0.2, 1.6], [1.8, 1.0], [-1.8, 1.2]]) { circlePath(ctx, x, y, 0.55); ctx.fill(); } });
            fillOut(P([[-1.4, -3.1], [1.4, -3.1], [0.8, -4.2], [-0.8, -4.2]]), IRON[1], 0.8);
            add(() => { ctx.strokeStyle = 'rgba(190,150,255,0.45)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0.4, -4.4); ctx.bezierCurveTo(-2.4, -7, 2.6, -9, -0.6, -12.4); ctx.stroke(); });
          });
          markPlayerMuzzle(8.6, 8.8);
        } },
    },
    summoner: {
      R1: { name: 'Runda 1: E', hold: 'pole', len: 36, line: 'Twój wybór z rundy 1: drzewce 3,0 jednostki, czaszka bez szczęki i kości policzkowej.', risk: 'Twoje uwagi: za mało detalu w czaszce, za gruba laska u góry.',
        draw(L, A) {
          const e = L * 0.8; shaft(0, e + 1, 3, DWOOD); band(L * 0.04, 3); band(L * 0.42, 3);
          ctx.strokeStyle = '#7d4fd6'; ctx.lineWidth = 1.1; for (let x = e - 7; x < e; x += 1.8) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x + 1.2, 2); ctx.stroke(); }
          A.hang(L * 0.9, 0, () => {
            for (const s of [-1, 1]) fillOut(() => { const b = s > 0 ? 0 : 1.6; ctx.beginPath(); ctx.moveTo(-2.6 + b, -3.4); ctx.quadraticCurveTo(-6.4 + b, -4.2, -8.4 + b, -9.4); ctx.quadraticCurveTo(-5.4 + b, -6.6, -0.4 + b, -4.6); ctx.closePath(); }, s > 0 ? BONE[1] : BONE[2], 1);
            fillOut(() => smoothShape(ctx, [[-4, -1], [-3.4, -4.2], [0, -5.2], [3.4, -3.8], [4.6, -1], [4.4, 1.4], [3, 2.4], [2.4, 4.2], [-0.6, 4.4], [-2.2, 3], [-4, 1.8]]), lin(0, -5, 0, 4.5, [BONE[0], BONE[1]]), 1.1);
            ctx.fillStyle = '#1a1033'; ctx.beginPath(); ctx.ellipse(1.8, -1.2, 1.4, 1.2, 0, 0, TAU); ctx.fill();
            vglow(1.8, -1.2, 6, 0.9); add(() => { circlePath(ctx, 1.9, -1.2, 0.7); ctx.fillStyle = '#f0e2ff'; ctx.fill(); });
            ctx.strokeStyle = OL(); ctx.lineWidth = 0.7; for (const x of [0.4, 1.6, 2.6]) { ctx.beginPath(); ctx.moveTo(x, 2.4); ctx.lineTo(x, 3.8); ctx.stroke(); }
          });
          markPlayerMuzzle(L * 0.95, 0);
        } },
      E1: { name: 'Czaszka z detalem', hold: 'pole', len: 36, line: 'Ta sama rogata czaszka, z łukiem brwiowym, kością policzkową, nosem, rzędem zębów, żuchwą i pęknięciem; rogi żłobione; cienkie drzewce na żelaznej czarce.',
        crowd: 'Rozpoznasz go po jasnej czaszce z rogami odchylonymi do tyłu.', risk: 'Detal (łuk brwiowy, zęby, pęknięcie) ma 1 px w 1:1: z daleka czyta się zarys szczęki i oko, reszta tylko z bliska (3×).', look: 'co z detalu zostaje w 1:1 (pod dużą klatką)',
        draw(L, A) { binderShaft(L); A.hang(L * 0.93, 0, () => skull({ horn: 'swept', jaw: 0.05 })); markPlayerMuzzle(L * 0.95, 0); } },
      E2: { name: 'Czaszka barana', hold: 'pole', len: 36, line: 'Czaszka z rogami skręconymi w spiralę po bokach i lekko opuszczoną żuchwą; ten sam detal co E1.',
        crowd: 'Rozpoznasz go po zwartej czaszce ze spiralą rogu z boku.', risk: 'Spirala nie wystaje ponad czaszkę: sylwetka niższa i bardziej okrągła niż E1, w tłumie bliżej jasnej kuli; baran może kojarzyć się bardziej ze zwierzęciem niż z demonem.', look: 'czy spirala rogu czyta się jako róg, a nie ucho',
        draw(L, A) { binderShaft(L); A.hang(L * 0.93, 0, () => skull({ horn: 'ram', jaw: 0.3 })); markPlayerMuzzle(L * 0.95, 0); } },
      E3: { name: 'Maska demona', hold: 'pole', len: 36, line: 'Na szczycie maska i kaptur Twojego demona (C2): kościana twarz, dwa małe rogi, jedno fioletowe oko, ciemny kaptur opadający do tyłu.',
        crowd: 'Rozpoznasz go po małej kopii głowy demona nad własnym kapturem.', risk: 'Mniej kości, więcej ciemnego materiału: w tłumie mniej widoczny niż E1 / E2; to mniej „czaszka”, a Ty prosiłeś o więcej detalu w czaszce.', look: 'czy głowa na kosturze nie zlewa się z wysokim kapturem i z samym demonem',
        draw(L, A) { binderShaft(L); A.hang(L * 0.93, 0, () => skull({ horn: 'mask' })); markPlayerMuzzle(L * 0.95, 0); } },
    },
  };

  // ----------------------------------------------------------------------------------------------------------------- grips
  const HOLD = { pole: { N: [0.50, -0.30], F: [0.38, 0.30], ground: 13, layer: 'front' } };
  const ONE = {   // Glyphs (units of r): near hand + weapon angle per pose; far hand / scroll per pose and scroll place
    rest: { N: [0.56, 0.02] }, spec: { N: [0.66, 0.37] },
    farRest: [0.12, 0.26], farHand: [0.38, 0.34], farSpec: [0.70, -0.86], hip: [-0.02, 0.44], open: [0.86, -0.86],
  };
  HD71.rig = function (p, r, Pal, RL) {
    const V = G.variant || 'staff', K = C[V] && C[V][HD71.c]; if (!K) return;
    const col = Pal.sleeve, shN = [FIG_RIG.shN[0] * r, FIG_RIG.shN[1] * r], shF = [FIG_RIG.shF[0] * r, FIG_RIG.shF[1] * r], R = a => [a[0] * r, a[1] * r];
    const hangAt = th => ({ th, hang(x, y, f) { ctx.save(); ctx.translate(x, y); ctx.rotate(-th); f(); ctx.restore(); } });
    if (K.hold === 'chest') {
      const O = R(K.at), N = [O[0] + K.hands.near[0], O[1] + K.hands.near[1]], F = [O[0] + K.hands.far[0], O[1] + K.hands.far[1]];
      RL.back.push(rigDark(() => rigArm(shF, F, col)));
      RL.front.push(() => { rigDark(() => rigFist(F))(); rigArm(shN, N, col); ctx.save(); ctx.translate(O[0], O[1]); K.draw(); ctx.restore(); rigFist(N); });
      return;
    }
    if (K.hold === 'one') {
      const spec = HD71.pose === 'spec', N = R(spec ? ONE.spec.N : ONE.rest.N), th = spec ? K.thS : K.thR, A = hangAt(th), mode = HD71.scroll;
      if (spec) {   // the far hand holds the scroll open in front of the face; the near hand points the weapon at the floor ahead
        const F = R(ONE.farSpec), O = R(ONE.open);
        RL.back.push(rigDark(() => rigArm(shF, F, col)));
        RL.front.push(() => { ctx.save(); ctx.translate(O[0], O[1]); scrollOpen(8.6, 11); ctx.restore(); rigDark(() => rigFist(F))(); });
      } else if (mode === 'hand') {
        const F = R(ONE.farHand);
        RL.back.push(rigDark(() => rigArm(shF, F, col)));
        RL.front.push(() => { ctx.save(); ctx.translate(F[0] + 0.6, F[1] + 0.4); ctx.rotate(1.25); scrollRolled(8, 1.5); ctx.restore(); rigDark(() => rigFist(F))(); });
      } else {
        RL.back.push(rigDark(() => rigArm(shF, R(ONE.farRest), col)));
        if (mode === 'hip') RL.mid.push(() => { const H = R(ONE.hip); ctx.save(); ctx.translate(H[0], H[1]); ctx.rotate(-0.28);
          line2(() => { ctx.beginPath(); ctx.moveTo(1.4, -4.2); ctx.lineTo(0.6, -1.6); }, 0.8, '#4a3462'); scrollRolled(9, 1.7); ctx.restore(); });
      }
      RL.front.push(() => { ctx.save(); ctx.translate(N[0], N[1]); ctx.rotate(th); K.draw(0, A, spec); ctx.restore(); rigArm(shN, N, col); rigFist(N); });
      return;
    }
    const H = HOLD[K.hold], N = R(H.N), F = R(H.F);
    const dx = N[0] - F[0], dy = N[1] - F[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, th = Math.atan2(uy, ux);
    const dF = (H.ground - F[1]) / (-uy), org = [F[0] - ux * dF, F[1] - uy * dF], A = hangAt(th);
    RL.back.push(rigDark(() => rigArm(shF, F, col)));
    RL[H.layer].push(() => { ctx.save(); ctx.translate(org[0], org[1]); ctx.rotate(th); K.draw(K.len, A); ctx.restore(); rigDark(() => rigFist(F))(); });
    RL.front.push(() => { rigArm(shN, N, col); rigFist(N); });
  };

  // ----------------------------------------------------------------------------------------------------------------- scenes from the real simulation
  function base(w, v) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; return p;
  }
  let ANG = 20;
  const aimNow = () => { const a = ANG * Math.PI / 180; Input.mouseX = G.player.x + Math.cos(a) * 240; Input.mouseY = G.player.y + Math.sin(a) * 240; };
  function idle(n) { for (let i = 0; i < n; i++) { Input.down.clear(); aimNow(); HD.step(1); const p = G.player; p.x = p.px = 640; p.y = p.py = 400; } }
  const ANGLES = [20, 160], ANG_NAME = { 20: 'w prawo', 160: 'w lewo (lustro)' };
  function settle() {   // pin the Staff blend (#174); "Dziś" in the Special pose = today's cast pose (raised)
    const p = G.player; p.hurtT = 0; p.invulnT = 0; p.vx = p.vy = 0; p.staffFire = 0; p.staffCast = HD71.pose === 'spec' && !HD71.on ? 1 : 0; p.staffAT = AT;
    G.particles.length = 0; G.texts.length = 0;
  }
  function crop(win, zoom) {
    const Sx = View.scale * View.dpr * zoom, cv = canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
    ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
    ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
    settle(); drawWorld(1);
    ctx.restore();
    const o = document.createElement('canvas'); o.width = Math.round(win.w * Sx); o.height = Math.round(win.h * Sx);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }
  const CH = 90, BELOW = 22, LZ = 1.3, LW = 72;
  let CW = 64, BIG = 3;
  const setCw = v => { CW = v === 'glyphs' ? 80 : 64; BIG = v === 'glyphs' ? 2.4 : 3; };
  const winFig = (w = CW) => ({ x0: G.player.x - w / 2 + (ANG < 90 ? 1 : -1) * (w > 70 ? 12 : 6), y0: G.player.y - (CH - BELOW), w, h: CH });
  const colsOf = v => ['T', ...OPTS[v]];
  function each(v, f) { const out = {}; for (const o of colsOf(v)) { HD71.on = o !== 'T'; HD71.c = o === 'T' ? null : o; out[o] = f(o); } HD71.on = false; HD71.c = null; return out; }
  function withScene(v, f, pose = 'rest') {
    const savedAT = AT; AT = 1.7; HD71.pose = v === 'glyphs' ? pose : 'rest'; HD71.scroll = UI.scroll;
    try { return f(); } finally { HD71.on = false; HD71.c = null; HD71.pose = 'rest'; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; }
  }
  const CACHE = {};
  const skey = (v, pose = UI.pose) => v === 'glyphs' ? pose + UI.scroll : '';
  const restKey = v => v === 'glyphs' ? 'rest' + UI.scroll : '';
  function cmpOf(v, ai, pose = UI.pose) {
    const k = 'cmp' + v + ai + skey(v, pose); if (CACHE[k]) return CACHE[k];
    setCw(v);
    return (CACHE[k] = withScene(v, () => { ANG = ANGLES[ai]; base('staff', v === 'staff' ? null : v); idle(16); return { big: each(v, () => crop(winFig(), BIG)), one: each(v, () => crop(winFig(), 1)) }; }, pose));
  }
  const CRW = 300, CRH = 168;
  function crowdOf(v) {
    const k = 'crowd' + v + restKey(v); if (CACHE[k]) return CACHE[k];
    {
      return (CACHE[k] = withScene(v, () => {
        ANG = 20; const p = base('staff', v === 'staff' ? null : v); for (let i = 0; i < 7; i++) HD.spawn('husk'); idle(90);
        G.enemies.forEach((e, i) => { const a = -2.7 + i * 0.92, d = 46 + (i % 3) * 26; e.x = e.px = p.x + Math.cos(a) * d * 1.5 + 18; e.y = e.py = p.y + Math.sin(a) * d * 0.75; e.state = 'chase'; e.cd = 9; e.t = 0; });
        idle(6);
        return each(v, () => crop({ x0: p.x - CRW / 2 + 16, y0: p.y - CRH / 2 - 14, w: CRW, h: CRH }, 1));
      }));
    }
  }
  const OTHERS = [['blade', null, 'Blade'], ['blade', 'maul', 'Maul'], ['blade', 'rogue', 'Shade'], ['bow', null, 'Bow'], ['bow', 'volley', 'Volley'], ['bow', 'rain', 'Downpour']];
  function lineupOf(v) {
    const k = 'line' + v + restKey(v); if (CACHE[k]) return CACHE[k];
    {
      return (CACHE[k] = withScene(v, () => {
        ANG = 20; const res = { others: OTHERS.map(([w, vv]) => { base(w, vv); idle(16); return { z: crop(winFig(LW), LZ), one: crop(winFig(LW), 1) }; }) };
        base('staff', v === 'staff' ? null : v); idle(16);
        res.mine = each(v, () => ({ z: crop(winFig(LW), LZ), one: crop(winFig(LW), 1) }));
        return res;
      }));
    }
  }
  let pending = null;
  function need(key, f) { if (pending === key) return; pending = key; UI.err = ''; setTimeout(() => { try { f(); } catch (e) { UI.err = String(e && e.message || e); console.error(e); } pending = null; }, 30); }
  window.__HD071 = { PICK, UI, CACHE, C, cmpOf, crowdOf, lineupOf };

  // ----------------------------------------------------------------------------------------------------------------- page
  const HIT = [];
  const btn = (id, label, x, y, w, h, on, size = 13, key = '') => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? 'rgba(255,224,138,0.22)' : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (key) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, 16, h - 6); text(key, x + 11, y + h / 2 + 4, 10.5, '#c9d3e6', 'center', '800'); }
    fitText(label, x + (key ? 10 : 0) + w / 2, y + h / 2 + size * 0.36, w - 8 - (key ? 20 : 0), size, on ? '#ffe08a' : '#dfe6f2', 'center', '800');
  };
  function wrapText(str, x, y, maxW, size, color, lh, weight = '600', maxLines = 99) {
    ctx.font = `${weight} ${size}px ${FONT_UI}`; const words = str.split(' '); let line = '', n = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { if (n < maxLines) text(line, x, y + n * lh, size, color, 'left', weight); n++; line = w; ctx.font = `${weight} ${size}px ${FONT_UI}`; } else line = t; }
    if (line) { if (n < maxLines) text(line, x, y + n * lh, size, color, 'left', weight); n++; } return n;
  }
  const picked = (v, o) => PICK[v].includes(o);
  function toggle(v, o) { const a = PICK[v], i = a.indexOf(o); if (i >= 0) a.splice(i, 1); else { a.push(o); if (a.length > 2) a.shift(); } }
  const nm = (v, o) => o === 'R1' ? C[v].R1.name : o + ' (' + C[v][o].name + ')';
  const copyLine = () => 'HD-071 r2: ' + VARS.map(v => VNAME[v] + ' ' + (PICK[v].length ? PICK[v].map(o => nm(v, o)).join(' + ') : '—') + (v === 'glyphs' ? ', zwój w spoczynku: ' + (PICK.scroll ? SCROLL[PICK.scroll] : '—') : '')).join('; ');
  function copyPicks() {
    const s = copyLine(); UI.copyText = s; UI.copied = 4;
    const fallback = () => {
      let ta = document.getElementById('hd071copy');
      if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd071copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); }
      ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {}
      setTimeout(() => { ta.style.display = 'none'; }, 6000);
    };
    try { navigator.clipboard.writeText(s).catch(fallback); } catch (e) { fallback(); }
  }
  function pickBar() {
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 674, 1280, 46);
    let x = 24;
    for (const v of VARS) {
      let s = VNAME[v] + ': ' + (PICK[v].length ? PICK[v].join(' + ') + ' ✓' : '—');
      if (v === 'glyphs') s += '  ·  zwój: ' + (PICK.scroll ? SCROLL[PICK.scroll] + ' ✓' : '—');
      ctx.font = `800 12px ${FONT_UI}`; const w = ctx.measureText(s).width;
      text(s, x, 691, 12, PICK[v].length ? '#ffe08a' : '#9fb0cc', 'left', '800'); x += w + 24;
    }
    btn('copy', UI.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybory', 1110, 678, 146, 22, UI.copied > 0, 12, 'C');
    fitText('1-4 = zaznacz R1 / opcje (do 2)   ·   ← → = kierunek   ·   Q W = poza (Glyphs)   ·   S = miejsce zwoju   ·   V = widok   ·   Tab = wariant   ·   Esc = lista   ·   C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
  }
  const VIEWS = { cmp: 'Porównanie 3× + 1:1', crowd: 'W tłumie (1:1)', line: 'Obok innych klas' };
  const MECH = { staff: 'Uwaga z rundy 1: górna część dziwnie połączona z laską. Tu trzy połączenia; drzewca 2,6 jednostki jak dzisiejszy kostur (w rundzie 1 było 3,0).',
    glyphs: 'Uwaga z rundy 1: zwój jako offhand do broni jednoręcznej, widoczny np. przy rzucaniu Speciala. Broń w bliższej ręce, zwój w dalszej; „Special (zarys)” pokazuje rozwinięty zwój.',
    summoner: 'Uwagi z rundy 1: czaszka potrzebuje więcej detalu, laska u góry za gruba. Tu drzewce zwęża się z 2,6 do 2,0, czaszka 1,15× większa (taka sama w E1-E3).' };
  function scrollChips(x, y) {
    text('Zwój w spoczynku:', x, y + 15, 11.5, '#c9d3e6', 'left', '800'); x += 112;
    SCROLL_K.forEach(k => { btn('scroll|' + k, SCROLL[k] + (PICK.scroll === k ? ' ✓' : ''), x, y, 170, 22, UI.scroll === k, 11, k === UI.scroll ? 'S' : ''); x += 176; });
    btn('pickscroll', PICK.scroll === UI.scroll ? 'wybrane ✓' : 'wybierz to miejsce', x + 6, y, 140, 22, PICK.scroll === UI.scroll, 11);
  }
  function varHead(v) {
    text(VNAME[v] + ': runda 2', 24, 66, 18, '#ffffff', 'left', '800');
    fitText(MECH[v], 24, 86, 1232, 11.5, '#c9d3e6', 'left', '600');
    let x = 24; const y = 100;
    Object.keys(VIEWS).forEach(k => { btn('view|' + k, VIEWS[k], x, y, 160, 22, UI.view === k, 11, k === 'cmp' ? 'V' : ''); x += 166; });
    if (UI.view === 'cmp') {
      x += 8; ANGLES.forEach((a, i) => { btn('ang|' + i, ANG_NAME[a], x, y, 116, 22, UI.ang === i, 11, i ? '→' : '←'); x += 122; });
      if (v === 'glyphs') { x += 8; [['rest', 'Spoczynek', 'Q'], ['spec', 'Special (zarys)', 'W']].forEach(([k, l, kk]) => { btn('pose|' + k, l, x, y, 130, 22, UI.pose === k, 11, kk); x += 136; }); }
    }
    if (UI.focus && UI.focus[0] === v && x < 1000) { const K = C[v][UI.focus[1]]; fitText('Patrz: ' + K.look + '.', x + 10, y + 15, 1256 - x - 10, 11.5, '#ffe08a', 'left', '800'); }
    if (v === 'glyphs') scrollChips(24, 128);
  }
  function colHead(v, o, x, y, w) {
    if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, y, w, 22); fitText('Dziś (gra 0.97.82)', x + w / 2, y + 15, w - 8, 12, '#9fb0cc', 'center', '800'); return; }
    const lab = o === 'R1' ? C[v].R1.name : o + ' · ' + C[v][o].name;
    btn('pick|' + v + '|' + o, lab + (picked(v, o) ? ' ✓' : ''), x, y, w, 22, picked(v, o), 11.5, String(OPTS[v].indexOf(o) + 1));
  }
  const pend = (k, f, y) => { need(k, f); text(UI.err ? 'Błąd: ' + UI.err : 'Renderowanie klatek z gry…', 24, y, 18, UI.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); };
  function pageCmp(v) {
    const k = 'cmp' + v + UI.ang + skey(v); if (!CACHE[k]) return pend(k, () => cmpOf(v, UI.ang), 220);
    setCw(v); const R = CACHE[k], cols = colsOf(v), cw = CW * BIG, ch = CH * BIG, gap = 18, x0 = Math.round((1280 - (cols.length * cw + (cols.length - 1) * gap)) / 2), y0 = v === 'glyphs' ? 156 : 132;
    cols.forEach((o, i) => {
      const x = x0 + i * (cw + gap), on = o !== 'T' && picked(v, o), foc = UI.focus && UI.focus[0] === v && UI.focus[1] === o;
      colHead(v, o, x, y0, cw);
      const yb = y0 + 26, chh = ch;
      ctx.drawImage(R.big[o], 0, 0, R.big[o].width, R.big[o].height * chh / ch, x, yb, cw, chh);
      ctx.strokeStyle = foc ? '#ffe08a' : on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on || foc ? 2 : 1; ctx.strokeRect(x + 0.5, yb + 0.5, cw - 1, chh - 1);
      text(BIG === 3 ? '3×' : '2,4×', x + 6, yb + 14, 10.5, 'rgba(255,255,255,0.5)', 'left', '800');
      const xs = x + 4, ys = yb + chh + 6;
      ctx.drawImage(R.one[o], xs, ys, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xs + 0.5, ys + 0.5, CW - 1, CH - 1);
      text('1:1', xs + CW + 6, ys + 12, 10.5, 'rgba(255,255,255,0.5)', 'left', '800');
      const K = o === 'T' ? null : C[v][o], tx = xs + CW + 6, tw = cw - CW - 10;
      if (!K) wrapText(v === 'glyphs' && UI.pose === 'spec' ? 'Dzisiejsza poza rzucania (kostur w górę), jedna ręka.' : 'Kostur Staffa w jednej ręce, stary gruby rękaw.', tx, ys + 28, tw, 10, '#9fb0cc', 12, '600', 5);
      else wrapText(K.crowd || K.risk, tx, ys + 28, tw, 10, K.crowd ? '#dfe6f2' : '#e8a87c', 12, '700', 5);
      if (K) { wrapText(K.line, x, ys + CH + 14, cw, 10.5, '#c9d3e6', 12.5, '600', 4); if (K.crowd) wrapText('Ryzyko: ' + K.risk, x, ys + CH + 66, cw, 10, '#e8a87c', 12, '600', 6); }
    });
  }
  function pageCrowd(v) {
    const k = 'crowd' + v + restKey(v); if (!CACHE[k]) return pend(k, () => crowdOf(v), 220);
    const R = CACHE[k], cols = colsOf(v), gx = 16, gy = 26, x0 = Math.round((1280 - (3 * CRW + 2 * gx)) / 2), y0 = v === 'glyphs' ? 176 : 150;
    text('7 Husków idzie na postać (bez stożków ataku), 1:1 jak w grze. Spoczynek' + (v === 'glyphs' ? ', zwój: ' + SCROLL[UI.scroll] : '') + '. Czy broń widać, gdy patrzysz na całą klatkę?', 24, y0 - 8, 11.5, '#c9d3e6', 'left', '700');
    cols.forEach((o, i) => {
      const x = x0 + (i % 3) * (CRW + gx), y = y0 + Math.floor(i / 3) * (CRH + gy) + 4;
      if (o === 'T') fitText('Dziś', x, y + 12, CRW, 12, '#9fb0cc', 'left', '800');
      else btn('pick|' + v + '|' + o, (o === 'R1' ? C[v].R1.name : o + ' · ' + C[v][o].name) + (picked(v, o) ? ' ✓' : ''), x, y, 220, 18, picked(v, o), 11, String(i));
      ctx.drawImage(R[o], x, y + 20, CRW, CRH);
      ctx.strokeStyle = picked(v, o) ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 20.5, CRW - 1, CRH - 1);
    });
  }
  function pageLine(v) {
    const k = 'line' + v + restKey(v); if (!CACHE[k]) return pend(k, () => lineupOf(v), 220);
    const R = CACHE[k], cols = colsOf(v), zw = LW * LZ, zh = CH * LZ, n = 6 + cols.length, gap = 8, x0 = Math.round((1280 - (n * zw + (n - 1) * gap)) / 2), y0 = v === 'glyphs' ? 196 : 172;
    text('Zbudowane postacie Duelista i Rangera (0.97.82) obok Occultista w spoczynku. Czy sylwetka nie jest za blisko którejś z nich?', 24, y0 - 32, 11.5, '#c9d3e6', 'left', '700');
    const cells = [...OTHERS.map((q, i) => ({ lab: q[2], img: R.others[i], other: true })), ...cols.map(o => ({ lab: o === 'T' ? 'Dziś' : o === 'R1' ? 'R1' : o + ' ' + C[v][o].name, img: R.mine[o], o }))];
    cells.forEach((c, i) => {
      const x = x0 + i * (zw + gap);
      fitText(c.lab, x + zw / 2, y0 - 6, zw, 10.5, c.other ? '#7f8ca6' : picked(v, c.o) ? '#ffe08a' : '#dfe6f2', 'center', '800');
      ctx.drawImage(c.img.z, x, y0, zw, zh); ctx.strokeStyle = c.other ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y0 + 0.5, zw - 1, zh - 1);
      ctx.drawImage(c.img.one, x + (zw - LW) / 2, y0 + zh + 18, LW, CH);
    });
    text('1,3×', x0, y0 + zh + 12, 10.5, 'rgba(255,255,255,0.5)', 'left', '800'); text('1:1', x0, y0 + zh + CH + 32, 10.5, 'rgba(255,255,255,0.5)', 'left', '800');
  }
  function pageDecide() {
    text('HD-071, etap 0, runda 2: poprawki wybranych kierunków', 24, 66, 20, '#ffffff', 'left', '800');
    wrapText('Twoje wybory z rundy 1: Staff C, Glyphs C, Binder E. Każdy ma tu kolumnę „R1” (tak jak go narysowałem w rundzie 1) i trzy poprawione warianty według Twoich uwag. Zaznacz po jednym (najwyżej dwa) na wariant, dla Glyphs także miejsce zwoju w spoczynku, potem „Kopiuj wybory”. Pozy i zamachy dalej dopiero w makiecie.', 24, 88, 1232, 12, '#c9d3e6', 15);
    VARS.forEach((v, vi) => {
      const y = 132 + vi * 172;
      btn('page|' + v, VNAME[v] + ' →', 24, y, 120, 24, false, 13, String(vi + 1));
      fitText(MECH[v], 154, y + 16, 1100, 11, '#9fb0cc', 'left', '700');
      const R = CACHE['cmp' + v + '0' + skey(v, 'rest')];
      if (!R && !pending) need('cmp' + v + '0' + skey(v, 'rest'), () => cmpOf(v, 0, 'rest'));
      OPTS[v].forEach((o, j) => {
        const K = C[v][o], x = 24 + j * 310, yy = y + 32;
        btn('pick|' + v + '|' + o, (o === 'R1' ? K.name : o + ' · ' + K.name) + (picked(v, o) ? ' ✓' : ''), x, yy, 220, 22, picked(v, o), 11.5);
        if (o !== 'R1') btn('show|' + v + '|' + o, 'pokaż →', x + 226, yy, 70, 22, false, 11);
        if (R) { const tw0 = R.one[o].width / View.dpr / View.scale; ctx.drawImage(R.one[o], x, yy + 28, tw0, CH); ctx.strokeStyle = picked(v, o) ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, yy + 28.5, CW - 1, CH - 1); }
        else { ctx.fillStyle = '#16121f'; ctx.fillRect(x, yy + 28, CW, CH); }
        wrapText(K.line, x + 88, yy + 38, 296 - 88, 10.5, '#c9d3e6', 12, '600', 6);
        wrapText((K.crowd ? 'Ryzyko: ' : '') + K.risk, x + 88, yy + 112, 296 - 88, 10, '#e8a87c', 11, '700', 3);
      });
    });
    btn('page|old', 'Runda 1 i decyzje', 24, 648, 180, 22, false, 11);
    fitText('Testowane tylko w headless Chromium (bez GPU); klatki to Canvas 2D gry. Strona nic nie zapisuje.', 218, 664, 1040, 11, '#7f8ca6', 'left', '600');
  }
  const OLD = [
    'RUNDA 1 (prototypes/hd071/concepts.inject.js): 5 konceptów na wariant. Twoje wybory: Staff C (rozwidlony kostur), Glyphs C (zwój runiczny), Binder E (rogata czaszka).',
    'Twoje uwagi: Staff: górna część dziwnie połączona z laską. Glyphs: zwój raczej jako offhand do broni jednoręcznej, widoczny np. przy rzucaniu Speciala. Binder: czaszka potrzebuje więcej detalu, laska (zwłaszcza u góry) za gruba.',
    'Glyphs z bronią jednoręczną i zwojem w drugiej ręce odchodzi od porannej decyzji „Occultist trzyma broń oburącz” (dalej obie ręce są zajęte, ale nie jedną bronią). Staff i Binder zostają oburącz. Zapisane w decyzji 025 jako Twoja zmiana dla Glyphs.',
    '022 (HD-060): rig rąk i broni, ręce C, warstwy, dalsza ręka za tułowiem; lustro akceptowane. 021 (HD-019): wiarygodna broń w stylu gry, opcje różnią się kształtem, nie skalą. 019: paleta Ink, poświata fioletowa, wysoki kaptur Staffa i Glyphs, zwykły kaptur Bindera.',
    'Poza Staffa miesza się na AT (zegar renderu, #174): w arkuszu przypięta; naprawa w buildzie (zadanie w decyzji 025). Rzucanie glifu trwa w grze 0,28 s (castT): zwój widoczny tylko w tej pozie to ok. 17 klatek, do ustalenia w makiecie.',
  ];
  function pageOld() {
    text('Runda 1 i decyzje', 24, 70, 18, '#ffffff', 'left', '800');
    let y = 100; OLD.forEach(l => { y += 17 * wrapText(l, 24, y, 1232, 12.5, '#c9d3e6', 17) + 12; });
    btn('page|decide', '← lista', 24, y + 6, 120, 24, false, 12);
  }
  render = function () {
    HIT.length = 0;
    if (UI.copied > 0) UI.copied = Math.max(0, UI.copied - 1 / 60);
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|decide', 'Lista', 24, 12, 90, 28, UI.page === 'decide', 13);
    VARS.forEach((v, i) => btn('page|' + v, VNAME[v] + (PICK[v].length ? ' ✓' : ''), 122 + i * 150, 12, 142, 28, UI.page === v, 13));
    btn('page|old', 'Runda 1 / decyzje', 1100, 12, 156, 28, UI.page === 'old', 12);
    if (VARS.includes(UI.page)) { varHead(UI.page); ({ cmp: pageCmp, crowd: pageCrowd, line: pageLine })[UI.view](UI.page); }
    else if (UI.page === 'old') pageOld(); else pageDecide();
    pickBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { UI.page = a; UI.focus = null; }
    else if (k === 'view') UI.view = a; else if (k === 'ang') UI.ang = +a; else if (k === 'copy') copyPicks();
    else if (k === 'pose') UI.pose = a; else if (k === 'scroll') UI.scroll = a; else if (k === 'pickscroll') PICK.scroll = PICK.scroll === UI.scroll ? null : UI.scroll;
    else if (k === 'pick') toggle(a, b);
    else if (k === 'show') { UI.page = a; UI.view = 'cmp'; UI.focus = [a, b]; }
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd071copy') return;
    const v = VARS.includes(UI.page) ? UI.page : null;
    if (e.code === 'Escape') { UI.page = 'decide'; UI.focus = null; }
    else if (e.code === 'KeyC') copyPicks();
    else if (e.code === 'Tab') { e.preventDefault(); UI.page = VARS[(VARS.indexOf(v) + 1) % 3]; UI.focus = null; }
    else if (!v) { if (/^Digit[1-3]$/.test(e.code)) UI.page = VARS[+e.code[5] - 1]; }
    else if (/^Digit[1-4]$/.test(e.code)) toggle(v, OPTS[v][+e.code[5] - 1]);
    else if (e.code === 'ArrowLeft') UI.ang = 1; else if (e.code === 'ArrowRight') UI.ang = 0;
    else if (e.code === 'KeyQ') UI.pose = 'rest'; else if (e.code === 'KeyW') UI.pose = 'spec';
    else if (e.code === 'KeyS') UI.scroll = SCROLL_K[(SCROLL_K.indexOf(UI.scroll) + 1) % SCROLL_K.length];
    else if (e.code === 'KeyV') { const ks = Object.keys(VIEWS); UI.view = ks[(ks.indexOf(UI.view) + 1) % ks.length]; }
  });
  HD.setManual(true); G.state = 'title';
})();
