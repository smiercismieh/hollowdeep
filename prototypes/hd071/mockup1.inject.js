// HD-071 stage 1 (2026-11-04): MOCKUP of the Occultist's weapons on the rig, STILL FRAMES ONLY, nothing moves.
// python prototypes/game-proto.py prototypes/hd071/mockup1.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.82; sizes 1:1)
// Maciej's round-2 picks (16:17, decision 025): Staff C2 (iron socket) but ONE-HANDED ("with today's hands two fists on a pole look very bad"); Glyphs A (wand) with
// the scroll at the hip, but the scroll must not sit on one side of the figure at rest and on the other in the Special; Binder E1 (detailed skull), the skull a little
// smaller (it was nearly the size of the figure's head). Settings, not questions: arms C, mirroring as in the game, the far arm behind the body with a darker fist.
// Topics (Today / A / B / C): Staff fire pose, Staff Special (rune); Glyphs: where the scroll is at rest and in the Special (one side), the wand's fire pose;
// Binder: skull size, grip (two hands / one hand / two hands with a gripping hand instead of a circle: a probe for the hands card), fire pose, demon call pose.
// Poses are drawn from this file (not from the game's clocks), so every frame is the same whatever the frame count; "Today" pins the staff blend (#174).
// Layout: prototypes/README.md (HD-061): the list first, one topic per tab, one frame at 3x + the same at 1:1, the grid (V), effects off (F), "pokaż →", copy (C).
(() => {
  const SRC1 = drawLookProfile.toString()
    .replace("if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'bow')", "if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'staff' && window.HD71.on) window.HD71.rig(p, r, P, RL); else if (G.weapon === 'bow')")
    .replace("if (G.weapon === 'staff') drawStaffSide(p, r);", "if (G.weapon === 'staff' && !window.HD71.on) drawStaffSide(p, r);");
  if ((SRC1.match(/HD71/g) || []).length !== 3) throw new Error('HD-071: drawLookProfile hook not found (needs dist 0.97.82)');
  (0, eval)(SRC1);
  const HD71 = { on: false, pose: 'rest', O: null }; window.HD71 = HD71;
  variantOpen = () => true;
  Sfx.play = () => {};

  // ----------------------------------------------------------------------------------------------------------------- state
  const PICK = { s1: null, s2: null, g1: null, g2: null, b1: null, b2: null, b3: null, b4: null };
  const DEF = { s1: 'A', s2: 'B', g1: 'C', g2: 'B', b1: 'B', b2: 'A', b3: 'A', b4: 'B' };   // what a topic's columns use for the other topics meanwhile ("zastępczo")
  const eff = k => PICK[k] || DEF[k];
  const UI = { page: 'decide', view: 'cmp', pose: 0, ang: 2, fx: false, focus: null, err: '', copied: 0, copyText: '' };

  // ----------------------------------------------------------------------------------------------------------------- drawing helpers (weapon frame: +x from the butt / grip)
  const OL = () => COLORS.outline;
  const WOOD = ['#8a6448', '#5a3d2c', '#2e1f19'], DWOOD = ['#6a5068', '#3e2c45', '#1a1220'], IRON = ['#b9c0d6', '#666f8e', '#262b40'], BONE = ['#f2ecdc', '#c9bfa4', '#6e6652'];
  const VIO = STAFF_RGB, LIGHT = '#efe2ff';
  function taperPath(a, b, w0, w1) { ctx.beginPath(); ctx.moveTo(a, -w0 / 2); ctx.lineTo(b, -w1 / 2); ctx.arc(b, 0, w1 / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(a, w0 / 2); ctx.arc(a, 0, w0 / 2, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); }
  function taper(a, b, w0, w1, cols) {
    taperPath(a, b, w0 + 2.4, w1 + 2.4); ctx.fillStyle = OL(); ctx.fill();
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
  function rune(x, y, s, a = 0.9) {
    add(() => { glow(x, y, s * 2.6, VIO, 0.55 * a); ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.7, y); ctx.closePath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.stroke(); });
  }
  function spark(x, a, k = 1) {
    vglow(x, 0, 8 + 4 * (k - 1), 0.6 * k);
    add(() => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(200,160,255,0.55)'; ctx.lineWidth = 3;
      const zz = () => { ctx.beginPath(); ctx.moveTo(x + 0.4, -a); ctx.lineTo(x - 1.6, -a * 0.4); ctx.lineTo(x + 0.8, a * 0.1); ctx.lineTo(x - 1.2, a * 0.55); ctx.lineTo(x + 0.4, a); };
      zz(); ctx.stroke(); ctx.strokeStyle = 'rgba(246,236,255,0.98)'; ctx.lineWidth = 1.3; zz(); ctx.stroke(); });
  }
  function tipCap(x, y, sg) { fillOut(P([[x - 2.2, y - sg * 0.6], [x + 2.4, y - sg * 0.5], [x - 1.4, y + sg * 1.6]]), IRON[0], 0.9); }
  const STAFF_L = 36;
  function staffC2(L, k) {   // round 2's C2 (iron socket), unchanged; k = glow (fire / cast)
    const s = L * 0.6, m = L * 0.72;
    for (const sg of [-1, 1]) line2(() => { ctx.beginPath(); ctx.moveTo(m - 2.4, sg * 1.2); ctx.bezierCurveTo(m + 2.6, sg * 7.4, L - 5, sg * 8.4, L, sg * 4.2); }, 1.9, IRON[0]);
    taper(0, s + 1, 2.6, 2.4, WOOD); band(L * 0.04, 2.6); band(L * 0.44, 2.6);
    fillOut(P([[s - 1.2, -1.6], [m, -2.5], [m + 0.4, 0], [m, 2.5], [s - 1.2, 1.6]]), lin(0, -3, 0, 3, IRON), 1);
    ctx.strokeStyle = 'rgba(30,34,52,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(s + 2.2, -1.9); ctx.lineTo(s + 2.2, 1.9); ctx.stroke();
    vglow(m - 3.4, 0, 4, 0.7); add(() => { circlePath(ctx, m - 3.4, 0, 0.8); ctx.fillStyle = LIGHT; ctx.fill(); });
    for (const sg of [-1, 1]) tipCap(L - 0.2, sg * 4.2, sg);
    spark(L + 0.4, 3.5, 1 + k); markPlayerMuzzle(L, 0);
  }
  function wand(k) {   // Glyphs A (round 2), grip at the origin
    taper(-3.6, 19, 2.1, 1.5, ['#5a4a6a', '#2c2238', '#120c1a']);
    circlePath(ctx, -4.6, 0, 1.7); ctx.fillStyle = BONE[0]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
    band(4.2, 2.0, '#d8deec');
    vglow(20.6, 0, 9 + 4 * k, 0.7 + 0.25 * k);
    fillOut(P([[17.8, 0], [19.6, -1.9], [24.2, -0.3], [19.6, 1.7]]), '#a27ef0', 1); fillOut(P([[17.8, 0], [19.6, -1.9], [24.2, -0.3]]), LIGHT, 0.6);
    markPlayerMuzzle(23.6, 0);
  }
  function scrollRolled(len = 9, rad = 1.7) {
    for (const s of [-1, 1]) { circlePath(ctx, s * (len / 2 + 0.6), 0, 1.25); ctx.fillStyle = '#5a3d2c'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke(); }
    fillOut(P([[-len / 2, -rad], [len / 2, -rad], [len / 2, rad], [-len / 2, rad]]), lin(0, -rad, 0, rad, ['#f6efdc', '#d8cba8', '#9c8e6c']), 0.9);
    fillOut(P([[-0.9, -rad - 0.3], [0.9, -rad - 0.3], [0.9, rad + 0.3], [-0.9, rad + 0.3]]), '#7d4fd6', 0.8);
    vglow(0, 0, 5, 0.6);
  }
  function scrollOpen(w = 8.6, h = 11) {   // origin: the top roller's centre; the sheet hangs down
    fillOut(() => { ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 - 0.3, h); ctx.quadraticCurveTo(0, h + 0.8, -w / 2 + 0.3, h); ctx.closePath(); }, lin(-w / 2, 0, w / 2, 0, ['#cfc2a0', '#f1e9d3', '#d9ccab']), 1);
    ctx.strokeStyle = 'rgba(125,79,214,0.8)'; ctx.lineWidth = 0.7; for (const y of [1.6, h - 2.4, h - 1.2]) { ctx.beginPath(); ctx.moveTo(-w / 2 + 1, y); ctx.lineTo(w / 2 - 1.4, y); ctx.stroke(); }
    vglow(0, h * 0.46, 10, 0.55); rune(0, h * 0.46, 2.3, 1);
    for (const y of [0, h + 0.3]) line2(() => { ctx.beginPath(); ctx.moveTo(-w / 2 - 1, y); ctx.lineTo(w / 2 + 1, y); }, 1.8, '#6a4a34');
  }
  function skullE1(s, k) {   // round 2's E1 at scale s (round 1 = 1.0, round 2 = 1.15)
    ctx.save(); ctx.scale(s, s); ctx.lineJoin = 'round';
    const boneG = () => lin(0, -6, 0, 4.6, [BONE[0], BONE[1]]);
    const horn = (dx, col) => {
      fillOut(() => { ctx.beginPath(); ctx.moveTo(-2.4 + dx, -4.3); ctx.bezierCurveTo(-5.4 + dx, -5.0, -7.6 + dx, -7.4, -8.8 + dx, -11.2); ctx.bezierCurveTo(-6.6 + dx, -8.6, -3.6 + dx, -6.9, 0.4 + dx, -5.2); ctx.closePath(); }, col, 1);
      ctx.strokeStyle = 'rgba(90,78,58,0.85)'; ctx.lineWidth = 0.7;
      for (const [x, y, a] of [[-3.0, -5.1, 0.9], [-5.0, -6.2, 1.0], [-6.8, -8.0, 1.2]]) { ctx.beginPath(); ctx.moveTo(x + dx - Math.cos(a) * 0.9, y - Math.sin(a) * 0.9 + 0.2); ctx.lineTo(x + dx + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9); ctx.stroke(); }
    };
    horn(1.6, BONE[2]);
    ctx.save(); ctx.translate(0, 2.0); ctx.rotate(0.05);
    fillOut(P([[-0.4, 0.0], [4.6, 1.0], [4.6, 2.2], [1.8, 2.8], [-0.8, 1.6]]), BONE[1], 1);
    ctx.strokeStyle = OL(); ctx.lineWidth = 0.55; for (const x of [2.6, 3.4, 4.2]) { ctx.beginPath(); ctx.moveTo(x, 0.7); ctx.lineTo(x, 1.4); ctx.stroke(); }
    ctx.restore();
    fillOut(() => smoothShape(ctx, [[-4.6, 0.2], [-4.4, -2.8], [-2.6, -4.9], [0.4, -5.6], [3.0, -4.7], [4.6, -3.0], [4.4, -1.7], [5.6, -0.2], [5.8, 1.4], [5.0, 2.4], [2.0, 2.4], [0.0, 1.6], [-2.4, 2.0], [-4.0, 1.4]]), boneG(), 1.1);
    fillOut(P([[2.2, 1.9], [5.1, 2.0], [4.8, 2.9], [2.4, 2.8]]), BONE[0], 0.7);
    ctx.strokeStyle = OL(); ctx.lineWidth = 0.55; for (const x of [3.0, 3.8, 4.5]) { ctx.beginPath(); ctx.moveTo(x, 2.0); ctx.lineTo(x, 2.8); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(96,84,62,0.85)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0.6, -3.2); ctx.quadraticCurveTo(2.8, -3.6, 4.6, -2.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.4, 1.0); ctx.quadraticCurveTo(2.2, 0.2, 3.8, 1.0); ctx.stroke();
    ctx.lineWidth = 0.65; ctx.beginPath(); ctx.moveTo(-0.6, -5.4); ctx.lineTo(-0.1, -4.3); ctx.lineTo(-0.9, -3.4); ctx.lineTo(-0.5, -2.6); ctx.stroke();
    ctx.fillStyle = '#1a1033'; ctx.beginPath(); ctx.moveTo(4.8, -0.6); ctx.lineTo(5.4, 0.7); ctx.lineTo(4.5, 0.8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(2.6, -1.3, 1.55, 1.25, 0, 0, TAU); ctx.fill();
    vglow(2.6, -1.3, 5 + 2.5 * k, 0.75 + 0.1 * k); add(() => { circlePath(ctx, 2.8, -1.3, 0.85); ctx.fillStyle = '#f2ecff'; ctx.fill(); });
    markPlayerMuzzle(2.8, -1.3);
    horn(0, BONE[1]);
    ctx.restore();
  }
  function staffE1(L, k, s, th) {   // round 2's Binder shaft (2.6 -> 2.0, iron cup, pact cord) + the skull upright on top
    const e = L * 0.82;
    taper(0, e, 2.6, 2.0, DWOOD); band(L * 0.04, 2.6); band(L * 0.42, 2.4);
    ctx.strokeStyle = '#8a5ad6'; ctx.lineWidth = 0.9; for (let x = e - 5.2; x < e - 1.4; x += 1.5) { ctx.beginPath(); ctx.moveTo(x, -1.6); ctx.lineTo(x + 0.9, 1.6); ctx.stroke(); }
    fillOut(P([[e - 1.2, -1.6], [e + 2.4, -2.9], [e + 2.4, 2.9], [e - 1.2, 1.6]]), lin(0, -3, 0, 3, IRON), 1);
    const at = e + 2.4 + 4.6 * s;   // the skull sits on the cup whatever its size
    ctx.save(); ctx.translate(at, 0); ctx.rotate(Math.PI / 2); skullE1(s, k); ctx.restore();   // fixed to the staff: upright when the staff is, facing the floor when it is level
  }
  function gripFist(h, th, dark) {   // B2-C: a hand wrapped round the shaft (a probe for the hands card), not a circle
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(th); if (dark) ctx.filter = 'brightness(0.68)';
    roundRectPath(ctx, -2.3, -3.2, 4.6, 6.4, 1.9); ctx.fillStyle = '#c8f6ff'; ctx.fill(); ctx.lineWidth = FIG_RIG.arm.fol; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,70,90,0.55)'; ctx.lineWidth = 0.6; for (const x of [-0.8, 0.8]) { ctx.beginPath(); ctx.moveTo(x, 1.2); ctx.lineTo(x, 3.0); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(1.6, -2.8, 1.5, 0.9, 0.5, 0, TAU); ctx.fillStyle = '#c8f6ff'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.restore();
  }

  // ----------------------------------------------------------------------------------------------------------------- poses (body units, r = 14; angles in the mirrored body frame)
  const POSES = ['rest', 'fire', 'spec'], POSE_NAME = { rest: 'spoczynek', fire: 'strzał (seria)', spec: 'Special' };
  function poleFire(o, aB, r) {   // the Staff (one hand) and Binder share the option set
    const ca = Math.max(0, Math.cos(aB)), sa = Math.sin(aB), aimTh = Math.atan2(sa * 0.75, Math.max(ca, 0.25)) - 0.42;
    if (o === 'A') return { N: [ca * r * 0.8, -r * 0.18 + sa * r * 0.5], th: aimTh, g: 0.4 };                     // today: the head swings onto the aim
    if (o === 'B') return { N: [0.5 * r, -0.15 * r], th: lerp(-1.29, aimTh, 0.3), g: 0.4 };                     // upright, the head tips 30% toward the aim
    return { N: [0.3 * r, -0.72 * r], th: aimTh - 0.3, g: 0.3 };                                                  // C: raised over the shoulder, the head points from above
  }
  function poleSpec(o, aB, r) {
    const ca = Math.max(0, Math.cos(aB)), sa = Math.sin(aB), aimTh = Math.atan2(sa * 0.75, Math.max(ca, 0.25)) - 0.42;
    if (o === 'A') return { N: [0.42 * r, -0.5 * r], th: -Math.PI / 2 - 0.12, g: 0.4 };                          // today: raised overhead
    if (o === 'B') { const th = -Math.PI / 2 - 0.12, org = [0.8 * r, 13], g = 0.55; return { N: [org[0] + Math.cos(th) * STAFF_L * g, org[1] + Math.sin(th) * STAFF_L * g], th, g }; }   // butt struck on the floor ahead
    return { N: [0.72 * r, -0.05 * r], th: aimTh + 0.3, g: 0.3 };                                                 // C: the head pointed at the spot (a little down, at the floor)
  }
  const SKULL = { A: 1.0, B: 0.9, C: 0.8 };
  function rigPole(p, r, Pal, RL, v, O, aB) {
    const col = Pal.sleeve, shN = [FIG_RIG.shN[0] * r, FIG_RIG.shN[1] * r], shF = [FIG_RIG.shF[0] * r, FIG_RIG.shF[1] * r];
    const binder = v === 'summoner', two = binder && O.b2 !== 'B', grip = binder && O.b2 === 'C', pose = HD71.pose;
    let S;
    if (pose === 'rest') S = two ? { N: [7, -4.2], th: -1.37, g: 0.48 } : { N: [0.42 * r, -0.02 * r], th: -1.29, g: 0.4 };
    else if (pose === 'fire') S = poleFire(binder ? O.b3 : O.s1, aB, r);
    else S = poleSpec(binder ? O.b4 : O.s2, aB, r);
    const L = STAFF_L, dir = [Math.cos(S.th), Math.sin(S.th)], org = [S.N[0] - dir[0] * L * S.g, S.N[1] - dir[1] * L * S.g], k = pose === 'rest' ? 0 : 1;
    const F = two ? [S.N[0] - dir[0] * 8.6, S.N[1] - dir[1] * 8.6] : [0.12 * r, 0.26 * r];
    RL.back.push(rigDark(() => rigArm(shF, F, col)));
    RL.front.push(() => {
      ctx.save(); ctx.translate(org[0], org[1]); ctx.rotate(S.th);
      if (binder) staffE1(L, k, SKULL[O.b1], S.th); else staffC2(L, k);
      ctx.restore();
      if (two) { if (grip) gripFist(F, S.th, true); else rigDark(() => rigFist(F))(); }
      rigArm(shN, S.N, col); if (grip) gripFist(S.N, S.th, false); else rigFist(S.N);
    });
  }
  const SCR = {   // Glyphs' scroll: at rest (rolled) and in the Special (open), one side of the figure per option
    A: { rest: { at: [-0.44, 0.34], rot: -0.35, layer: 'mid' }, open: { at: [-0.80, -0.12], fist: [-0.58, -0.12], layer: 'back' } },   // back hip -> opened behind the back
    B: { rest: { at: [0.44, 0.44], rot: 0.45, layer: 'mid' }, open: { at: [0.86, -0.86], fist: [0.70, -0.86], layer: 'front' } },      // front hip -> raised before the face
    C: { rest: { at: [0.44, 0.44], rot: 0.45, layer: 'mid' }, open: { at: [0.18, 0.22], fist: [0.06, 0.22], layer: 'front', h: 9 } },   // front hip -> opened where it hangs
  };
  function rigWand(p, r, Pal, RL, O, aB) {
    const col = Pal.sleeve, shN = [FIG_RIG.shN[0] * r, FIG_RIG.shN[1] * r], shF = [FIG_RIG.shF[0] * r, FIG_RIG.shF[1] * r], R = a => [a[0] * r, a[1] * r];
    const pose = HD71.pose, sc = SCR[O.g1];
    let N, th;
    if (pose === 'rest') { N = R([0.6, -0.1]); th = -1.2; }
    else if (pose === 'fire') {
      
      th = O.g2 === 'A' ? aB : O.g2 === 'B' ? aB * 0.6 : -0.35;
      N = O.g2 === 'C' ? R([0.62, -0.2]) : [shN[0] + Math.cos(th) * 8.6, shN[1] + Math.sin(th) * 7];
    } else { N = O.g1 === 'C' ? [11, 4.4] : R([0.72, 0.3]); th = 0.36; }
    if (pose === 'spec') {
      const F = R(sc.open.fist), A = R(sc.open.at);
      RL.back.push(rigDark(() => rigArm(shF, F, col)));
      RL[sc.open.layer].push(() => { ctx.save(); ctx.translate(A[0], A[1]); scrollOpen(8.6, sc.open.h || 11); ctx.restore(); if (sc.open.layer !== 'back') rigDark(() => rigFist(F))(); });
      if (sc.open.layer === 'back') RL.back.push(rigDark(() => rigFist(F)));
    } else {
      RL.back.push(rigDark(() => rigArm(shF, R([0.12, 0.26]), col)));
      RL.mid.push(() => { const H = R(sc.rest.at); ctx.save(); ctx.translate(H[0], H[1]); ctx.rotate(sc.rest.rot);
        line2(() => { ctx.beginPath(); ctx.moveTo(sc.rest.rot < 0 ? 1.4 : -1.4, -4.2); ctx.lineTo(sc.rest.rot < 0 ? 0.6 : -0.6, -1.6); }, 0.8, '#4a3462'); scrollRolled(9, 1.7); ctx.restore(); });
    }
    RL.front.push(() => { ctx.save(); ctx.translate(N[0], N[1]); ctx.rotate(th); wand(pose === 'rest' ? 0 : 1); ctx.restore(); rigArm(shN, N, col); rigFist(N); });
  }
  HD71.rig = function (p, r, Pal, RL) {
    const v = G.variant || 'staff', O = HD71.O, fx = lookSide(p), aB = Math.atan2(Math.sin(p.aim), Math.cos(p.aim) * fx);
    if (v === 'glyphs') rigWand(p, r, Pal, RL, O, aB); else rigPole(p, r, Pal, RL, v, O, aB);
  };

  // ----------------------------------------------------------------------------------------------------------------- topics
  const TOPICS = [
    { id: 's1', key: 's1', v: 'staff', tab: 'Staff: strzał', title: 'Staff (C2, jednoręczny): poza przy serii pocisków', pose: 1, opts: {
        A: ['Jak dziś', 'głowica kostura obraca się na cel (dzisiejsza formuła), ręka przed piersią'],
        B: ['Pionowo', 'kostur zostaje prawie pionowo, głowica pochyla się 30% w stronę celu'],
        C: ['Znad ramienia', 'kostur uniesiony nad bark, głowica celuje z góry'] },
      note: 'Staff jest teraz jednoręczny (Twoja zmiana); dalsza ręka wisi za tułowiem. Pociski wylatują z iskry między rogami. F włącza błysk i pocisk.', look: 'czy głowica i pociski idą w kursor we wszystkich kątach, i czy kostur nie wchodzi w kaptur' },
    { id: 's2', key: 's2', v: 'staff', tab: 'Staff: runa', title: 'Staff: poza przy stawianiu runy (Special)', pose: 2, opts: {
        A: ['Uniesiony (dziś)', 'kostur w górę nad głowę, jak dzisiejsze rzucanie'],
        B: ['Uderzenie w ziemię', 'stopka kostura uderza w podłogę przed postacią'],
        C: ['Wskazanie', 'głowica wskazuje miejsce runy (lekko w dół, w podłogę)'] },
      note: 'Runa powstaje pod kursorem (do 320 px dalej), więc poza mówi „rzucam”, a nie „tu jest runa”. Dziś ta poza trwa 0,28 s.', look: 'czy poza czyta się jako rzucenie czaru, też gdy cel jest w górze lub w dole ekranu' },
    { id: 'g1', key: 'g1', v: 'glyphs', tab: 'Glyphs: zwój', title: 'Glyphs: zwój po jednej stronie w spoczynku i w Specialu', pose: 2, opts: {
        A: ['Z tyłu', 'w spoczynku u pasa z tyłu (jak w rundzie 2), w Specialu rozwinięty za plecami'],
        B: ['Z przodu, do twarzy', 'w spoczynku u pasa z przodu, w Specialu uniesiony przed twarz'],
        C: ['Z przodu, przy pasie', 'w spoczynku u pasa z przodu, w Specialu rozwinięty tam, gdzie wisi'] },
      note: 'Twoja uwaga: zwój nie może być w spoczynku z jednej strony postaci, a w Specialu z drugiej. Tu każda opcja zostaje po jednej stronie. Q = spoczynek, E = Special.', look: 'przełączaj Q / E w tej samej kolumnie: zwój ma zostać po tej samej stronie postaci' },
    { id: 'g2', key: 'g2', v: 'glyphs', tab: 'Glyphs: strzał', title: 'Glyphs (różdżka): poza przy serii pocisków', pose: 1, opts: {
        A: ['Pełny kąt', 'różdżka i ręka idą dokładnie na cel (w górę i w dół też)'],
        B: ['60% kąta', 'jak łuk Rangera: ręka bierze 60% kąta w pionie'],
        C: ['Stała', 'różdżka zawsze lekko w górę przed sobą, celuje tylko pocisk'] },
      note: 'Pociski wylatują z odłamka na końcu różdżki. Dalsza ręka z tyłu, zwój u pasa według tematu „zwój”.', look: 'kąty w górę (-90°) i w dół (75°): czy ręka nie wchodzi w twarz ani w ziemię' },
    { id: 'b1', key: 'b1', v: 'summoner', tab: 'Binder: czaszka', title: 'Binder (E1): rozmiar czaszki', pose: 0, opts: {
        A: ['1,0×', 'jak w rundzie 1 (runda 2 miała 1,15×)'],
        B: ['0,9×', 'lekko mniejsza'],
        C: ['0,8×', 'wyraźnie mniejsza od głowy postaci'] },
      note: 'Twoja uwaga: E1 do lekkiego zmniejszenia, bo czaszka jest prawie wielkości głowy postaci. Czaszka siedzi na żelaznej czarce w każdym rozmiarze.', look: 'czaszka obok kaptura: czy jest wyraźnie mniejsza, a detal (szczęka, oko) dalej czytelny w 1:1' },
    { id: 'b2', key: 'b2', v: 'summoner', tab: 'Binder: chwyt', title: 'Binder: chwyt (próba dłoni)', pose: 0, opts: {
        A: ['Oburącz, koła', 'obie pięści na drzewcu jak dziś (koła)'],
        B: ['Jedną ręką', 'jak Staff po Twojej zmianie'],
        C: ['Oburącz, dłoń', 'obie dłonie obejmują drzewce (zaokrąglony kształt z kciukiem, nie koło)'] },
      note: 'Staff przeszedł na jedną rękę, bo dwie pięści-koła na kosturze wyglądają źle. Binder ma ten sam problem. C to próba innej dłoni tylko tutaj; dłonie wszystkich klas to osobny temat (karta HD-074).', look: 'czy dłoń C obejmuje drzewce lepiej niż koła A, w 3× i w 1:1' },
    { id: 'b3', key: 'b3', v: 'summoner', tab: 'Binder: strzał', title: 'Binder: poza przy serii pocisków', pose: 1, opts: {
        A: ['Jak dziś', 'czaszka obraca się na cel'], B: ['Pionowo', 'kostur prawie pionowo, czaszka pochyla się 30%'], C: ['Znad ramienia', 'kostur uniesiony, czaszka celuje z góry'] },
      note: 'Te same trzy pozy co dla Staffa (najlepiej wybrać tę samą). Czaszka jest przytwierdzona do kostura: gdy kostur leży poziomo, patrzy w podłogę. Pociski wylatują z oczodołu.', look: 'czy czaszka „patrzy” na cel i nie zasłania kaptura' },
    { id: 'b4', key: 'b4', v: 'summoner', tab: 'Binder: demon', title: 'Binder: poza przywołania demona (Special)', pose: 2, opts: {
        A: ['Uniesiony', 'kostur w górę nad głowę'], B: ['Uderzenie w ziemię', 'stopka uderza w podłogę przed postacią'], C: ['Wskazanie', 'czaszka wskazuje miejsce, gdzie staje demon'] },
      note: 'Dziś Binder nie ma żadnej pozy przy przywołaniu (gra nie ustawia castT); to nowa poza, sama grafika, z własnym zegarem.', look: 'czy poza czyta się jako przywołanie, a nie jako zwykły strzał' },
  ];
  const topic = id => TOPICS.find(q => q.id === id);
  const VNAME = { staff: 'Staff', glyphs: 'Glyphs', summoner: 'Binder' };

  // ----------------------------------------------------------------------------------------------------------------- frames
  function base(v) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = 'staff'; HD.Save.data.variants.staff = v === 'staff' ? null : v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; return p;
  }
  const ANGLES = [-90, -40, 20, 75, 160], ANG_NAME = { '-90': 'w górę', '-40': 'góra-przód', '20': 'przód', '75': 'w dół', '160': 'w lewo' };
  let ANG = 20;
  function aimAt(deg) {
    ANG = deg; const a = deg * Math.PI / 180;
    for (let i = 0; i < 12; i++) { Input.down.clear(); Input.mouseX = G.player.x + Math.cos(a) * 240; Input.mouseY = G.player.y + Math.sin(a) * 240; HD.step(1); const p = G.player; p.x = p.px = 640; p.y = p.py = 400; }
  }
  function settle(v) {   // "Today": pin the staff blend (#174): fire = 1 while firing, cast = 1 in the Special (Binder has no cast pose today)
    const p = G.player, f = staffState(p); p.hurtT = 0; p.invulnT = 0; p.vx = p.vy = 0;
    p.staffFire = HD71.pose === 'fire' ? 1 : 0; p.staffCast = HD71.pose === 'spec' && v !== 'summoner' ? 1 : 0; p.staffAT = AT; f.flash = 0; f.castT = 0; f.n = 0;
    G.particles.length = 0; G.texts.length = 0;
  }
  function fxMark() {   // F: the muzzle flash and one bolt along the aim (fire), a burst at the focus (Special)
    const p = G.player, m = PLAYER_MUZZLE, x = p.x + m.x, y = p.y + m.y, a = p.aim;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (HD71.pose === 'fire') {
      glow(x, y, 12, '215,180,255', 0.8);
      const bx = x + Math.cos(a) * 24, by = y + Math.sin(a) * 24, tg = ctx.createLinearGradient(bx, by, bx - Math.cos(a) * 18, by - Math.sin(a) * 18);
      tg.addColorStop(0, 'rgba(215,180,255,0.9)'); tg.addColorStop(1, 'rgba(150,100,255,0)'); ctx.strokeStyle = tg; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - Math.cos(a) * 18, by - Math.sin(a) * 18); ctx.stroke(); glow(bx, by, 8, '235,215,255', 0.9);
    } else if (HD71.pose === 'spec') glow(x, y, 20, '215,180,255', 0.7);
    ctx.restore();
  }
  const CW = 88, CH = 92, BELOW = 22, BIG = 3, OPTS = ['T', 'A', 'B', 'C'];
  function crop(v, zoom) {
    const p = G.player, Sx = View.scale * View.dpr * zoom, cv = canvas, win = { x0: p.x - CW / 2 + (ANG > 90 || ANG < -90 ? -14 : 14), y0: p.y - (CH - BELOW), w: CW, h: CH };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
    ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
    ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
    settle(v); PLAYER_MUZZLE.at = -1e9; drawWorld(1); if (UI.fx && PLAYER_MUZZLE.at > -1e9) fxMark();
    ctx.restore();
    const o = document.createElement('canvas'); o.width = Math.round(win.w * Sx); o.height = Math.round(win.h * Sx);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }
  const optSet = (T, o) => Object.assign({}, ...Object.keys(DEF).map(k => ({ [k]: eff(k) })), { [T.key]: o });
  function shoot(T, pi, zoom) {   // the four columns of one frame (the figure already aimed)
    HD71.pose = POSES[pi]; const out = {};
    for (const o of OPTS) { HD71.on = o !== 'T'; HD71.O = o === 'T' ? null : optSet(T, o); out[o] = crop(T.v, zoom); }
    HD71.on = false; return out;
  }
  function withScene(T, f) { const savedAT = AT; AT = 1.7; try { base(T.v); return f(); } finally { HD71.on = false; HD71.pose = 'rest'; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; } }
  const stateKey = () => JSON.stringify([PICK, UI.fx]);
  const GRID = {}, BIGC = {};
  function gridOf(T) {
    const key = T.id + stateKey(); if (GRID[key]) return GRID[key];
    for (const k of Object.keys(GRID)) delete GRID[k];
    return (GRID[key] = withScene(T, () => ANGLES.map(a => { aimAt(a); return POSES.map((_, pi) => shoot(T, pi, 1)); })));
  }
  function bigOf(T) {
    const key = T.id + UI.ang + UI.pose + stateKey(); if (BIGC[key]) return BIGC[key];
    for (const k of Object.keys(BIGC)) delete BIGC[k];
    return (BIGC[key] = withScene(T, () => { aimAt(ANGLES[UI.ang]); return shoot(T, UI.pose, BIG); }));
  }
  let pending = null;
  function need(key, f) { if (pending === key) return; pending = key; UI.err = ''; setTimeout(() => { try { f(); } catch (e) { UI.err = String(e && e.message || e); console.error(e); } pending = null; }, 30); }
  window.__HD071M = { PICK, DEF, UI, TOPICS, GRID, BIGC, gridOf, bigOf };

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
  const NAMES = { s1: 'Staff strzał', s2: 'Staff runa', g1: 'zwój', g2: 'różdżka strzał', b1: 'czaszka', b2: 'Binder chwyt', b3: 'Binder strzał', b4: 'Binder demon' };
  const copyLine = () => 'HD-071 makieta 1: ' + TOPICS.map(T => NAMES[T.key] + ' ' + (PICK[T.key] ? PICK[T.key] + ' (' + T.opts[PICK[T.key]][0] + ')' : '—')).join(', ');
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
    for (const k of Object.keys(DEF)) {
      const s = NAMES[k] + ': ' + (PICK[k] ? PICK[k] + ' ✓' : DEF[k] + ' (zast.)');
      ctx.font = `800 10.5px ${FONT_UI}`; const w = ctx.measureText(s).width;
      if (x + w > 1100) break;
      text(s, x, 690, 10.5, PICK[k] ? '#ffe08a' : '#9fb0cc', 'left', '800'); x += w + 11;
    }
    btn('copy', UI.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybory', 1110, 678, 146, 22, UI.copied > 0, 12, 'C');
    fitText('1 / 2 / 3 = A / B / C   ·   Q W E = poza   ·   ← → = kąt   ·   V = siatka / porównanie   ·   F = efekty   ·   Tab = następny temat   ·   Esc = lista   ·   C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
  }
  function topicHead(T) {
    text(T.title, 24, 66, 18, '#ffffff', 'left', '800');
    fitText(T.note, 24, 86, 1232, 11.5, '#c9d3e6', 'left', '600');
    let x = 24; const y = 100;
    if (UI.view === 'cmp') {
      POSES.forEach((ps, i) => { btn('pose|' + i, POSE_NAME[ps], x, y, 118, 22, UI.pose === i, 11, 'QWE'[i]); x += 122; }); x += 10;
      ANGLES.forEach((a, i) => { btn('ang|' + i, a + '° ' + ANG_NAME[a], x, y, 104, 22, UI.ang === i, 10.5); x += 108; });
    } else text('Siatka 1:1: w każdej pozie Dziś / A / B / C obok siebie, kąty w rzędach. Kliknij klatkę, żeby ją powiększyć.', x, y + 15, 11.5, '#9fb0cc', 'left', '700');
    btn('view', UI.view === 'cmp' ? 'Siatka' : 'Porównanie', 1040, 100, 104, 22, false, 11, 'V');
    btn('fx', UI.fx ? 'Efekty: wł.' : 'Efekty: wył.', 1150, 100, 106, 22, UI.fx, 11, 'F');
    if (UI.focus === T.id) fitText('Patrz: ' + T.look + '.', 24, 140, 1232, 12, '#ffe08a', 'left', '800');
  }
  function optHead(T, o, x, y, w) {
    if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, y, w, 22); fitText('Dziś (gra 0.97.82)', x + w / 2, y + 15, w - 8, 12, '#9fb0cc', 'center', '800');
      wrapText(T.v === 'summoner' && UI.pose === 2 ? 'Binder dziś nie ma pozy przy przywołaniu.' : 'Kostur w jednej ręce, stary gruby rękaw.', x + 2, y + 36, w - 4, 10.5, '#7f8ca6', 12, '600', 2); return; }
    const on = PICK[T.key] === o, [name, desc] = T.opts[o];
    btn('pick|' + T.key + '|' + o, o + ' · ' + name + (on ? '  ✓' : ''), x, y, w, 22, on, 12.5, '123'['ABC'.indexOf(o)]);
    wrapText(desc, x + 2, y + 36, w - 4, 10.5, '#9fb0cc', 12, '600', 2);
  }
  const pend = (k, f) => { need(k, f); text(UI.err ? 'Błąd: ' + UI.err : 'Renderowanie klatek z gry…', 24, 220, 18, UI.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); };
  function pageCompare(T) {
    const grid = GRID[T.id + stateKey()], big = BIGC[T.id + UI.ang + UI.pose + stateKey()];
    if (!grid) return pend('g' + T.id + stateKey(), () => gridOf(T));
    if (!big) need('b' + T.id + UI.ang + UI.pose + stateKey(), () => bigOf(T));
    const cw = CW * BIG, ch = CH * BIG, gap = 16, x0 = Math.round((1280 - (4 * cw + 3 * gap)) / 2), y0 = 148;
    OPTS.forEach((o, i) => {
      const x = x0 + i * (cw + gap), on = o !== 'T' && PICK[T.key] === o;
      optHead(T, o, x, y0, cw);
      const yb = y0 + 58;
      if (big) ctx.drawImage(big[o], x, yb, cw, ch); else { ctx.fillStyle = '#16121f'; ctx.fillRect(x, yb, cw, ch); text('…', x + cw / 2, yb + ch / 2, 18, '#ffe08a', 'center', '800'); }
      ctx.strokeStyle = on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, yb + 0.5, cw - 1, ch - 1);
      text('3×', x + 8, yb + 16, 11, 'rgba(255,255,255,0.5)', 'left', '800');
      const c1 = grid[UI.ang][UI.pose][o], xs = x + (cw - CW) / 2, ys = yb + ch + 8;
      ctx.drawImage(c1, xs, ys, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xs + 0.5, ys + 0.5, CW - 1, CH - 1);
    });
    text(POSE_NAME[POSES[UI.pose]] + ' · cel ' + ANGLES[UI.ang] + '° (' + ANG_NAME[ANGLES[UI.ang]] + ')   ·   duże klatki 3×, pod nimi te same 1:1', 24, 668, 11.5, '#c9d3e6', 'left', '800');
  }
  function pageGrid(T) {
    const grid = GRID[T.id + stateKey()]; if (!grid) return pend('g' + T.id + stateKey(), () => gridOf(T));
    const gw = 4 * CW, gap = 12, x0 = Math.round((1280 - (3 * gw + 2 * gap) + 24) / 2), y0 = 126, ch = 100;
    POSES.forEach((ps, pi) => {
      const gx = x0 + pi * (gw + gap);
      text(POSE_NAME[ps], gx + gw / 2, y0 + 12, 12, '#ffffff', 'center', '800');
      OPTS.forEach((o, i) => { const on = o !== 'T' && PICK[T.key] === o; text(o === 'T' ? 'Dziś' : o, gx + i * CW + CW / 2, y0 + 25, 11, on ? '#ffe08a' : '#9fb0cc', 'center', '800'); });
      ANGLES.forEach((a, ai) => OPTS.forEach((o, i) => {
        const x = gx + i * CW, y = y0 + 30 + ai * ch, on = o !== 'T' && PICK[T.key] === o;
        ctx.drawImage(grid[ai][pi][o], 0, 0, grid[ai][pi][o].width, grid[ai][pi][o].height * (ch / CH > 1 ? 1 : ch / CH), x, y, CW, Math.min(CH, ch));
        ctx.strokeStyle = on ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, CW - 1, Math.min(CH, ch) - 1);
        HIT.push({ id: 'cell|' + ai + '|' + pi, x, y, w: CW, h: Math.min(CH, ch) });
      }));
    });
    ANGLES.forEach((a, ai) => { ctx.save(); ctx.translate(x0 - 10, y0 + 30 + ai * ch + CH / 2); ctx.rotate(-Math.PI / 2); fitText(a + '° ' + ANG_NAME[a], 0, 0, CH - 6, 10.5, '#c9d3e6', 'center', '700'); ctx.restore(); });
  }
  function pageDecide() {
    text('HD-071, makieta 1: pozy i chwyty broni Occultista', 24, 64, 20, '#ffffff', 'left', '800');
    wrapText('Nieruchome klatki z gry 0.97.82, 1:1 przy 2560×1440, pięć kątów celowania; spoczynek, strzał i Special. Ustawione z Twoich wyborów: Staff C2 jednoręczny, Glyphs różdżka + zwój u pasa, Binder E1; ręce C, lustro jak w grze. Kliknij A / B / C w wierszu albo otwórz temat („pokaż →”); tematy niewybrane używają w innych kolumnach opcji „zastępczo” z dolnego paska.', 24, 86, 1232, 11.5, '#c9d3e6', 15);
    TOPICS.forEach((T, i) => {
      const y = 132 + i * 62;
      text(VNAME[T.v] + ' · ' + T.title.replace(/^[^:]+: /, ''), 24, y + 13, 13, '#ffe08a', 'left', '800');
      ['A', 'B', 'C'].forEach((o, j) => btn('pick|' + T.key + '|' + o, o + ' · ' + T.opts[o][0], 24 + j * 176, y + 20, 170, 22, PICK[T.key] === o, 11.5));
      btn('show|' + T.id, 'pokaż →', 558, y + 20, 76, 22, false, 11);
      wrapText('Patrz: ' + T.look + '.', 646, y + 9, 610, 10.5, '#9fb0cc', 12.5, '600', 3);
    });
    btn('page|old', 'Etap 0 i decyzje', 24, 636, 160, 22, false, 11);
    fitText('Testowane tylko w headless Chromium (bez GPU); klatki to Canvas 2D gry. Ruchu nie ma. Strona nic nie zapisuje.', 198, 652, 1060, 11, '#7f8ca6', 'left', '600');
  }
  const OLD = [
    'ETAP 0 (prototypes/hd071/concepts.inject.js, round2.inject.js): runda 1: Staff C, Glyphs C (zwój jako offhand), Binder E. Runda 2 (16:17): Staff C2 (żelazne okucie), ale jednoręczny, bo przy dzisiejszych dłoniach dwie pięści na kosturze wyglądają bardzo źle; Glyphs A (różdżka), zwój u pasa, ale nie może być z jednej strony w spoczynku, a z drugiej w Specialu; Binder E1 (czaszka z detalem), czaszka do lekkiego zmniejszenia.',
    'Rano: „Occultist trzyma broń oburącz”. Po rundach 1-2 oburącz zostaje tylko Binder (do potwierdzenia w temacie „Binder: chwyt”).',
    'Dłonie: pytałeś, czy prototypować inny sposób rysowania dłoni. Moje zdanie: tak, ale jako osobny temat (karta HD-074), bo dłonie są wspólne dla wszystkich dziewięciu wariantów i karty w hubie, a ręce C wybrałeś przy HD-060. Tu jest tylko próba w temacie „Binder: chwyt” (C).',
    '022 (HD-060): rig rąk i broni, ręce C, warstwy, dalsza ręka za tułowiem; lustro akceptowane. 019: paleta Ink, poświata fioletowa.',
    'Pozy w tej makiecie są liczone z pliku, nie z zegarów gry, więc klatki nie zależą od liczby klatek. W grze poza Staffa miesza się na AT (#174): naprawa w buildzie (decyzja 025).',
  ];
  function pageOld() {
    text('Etap 0 i decyzje', 24, 70, 18, '#ffffff', 'left', '800');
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
    btn('page|decide', 'Lista', 24, 12, 70, 28, UI.page === 'decide', 12);
    TOPICS.forEach((T, i) => btn('page|' + T.id, T.tab + (PICK[T.key] ? ' ✓' : ''), 100 + i * 129, 12, 124, 28, UI.page === T.id, 11));
    btn('page|old', 'Etap 0', 1136, 12, 120, 28, UI.page === 'old', 11);
    const T = topic(UI.page);
    if (T) { topicHead(T); if (UI.view === 'cmp') pageCompare(T); else pageGrid(T); }
    else if (UI.page === 'old') pageOld(); else pageDecide();
    pickBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function open(T) { UI.page = T.id; UI.view = 'cmp'; UI.pose = T.pose; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { const T = topic(a); if (T) open(T); else UI.page = a; UI.focus = null; }
    else if (k === 'view') UI.view = UI.view === 'cmp' ? 'grid' : 'cmp'; else if (k === 'fx') UI.fx = !UI.fx; else if (k === 'copy') copyPicks();
    else if (k === 'pick') PICK[a] = PICK[a] === b ? null : b; else if (k === 'pose') UI.pose = +a; else if (k === 'ang') UI.ang = +a;
    else if (k === 'cell') { UI.ang = +a; UI.pose = +b; UI.view = 'cmp'; }
    else if (k === 'show') { open(topic(a)); UI.focus = a; }
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd071copy') return;
    const T = topic(UI.page), ids = TOPICS.map(q => q.id);
    if (e.code === 'Escape') { UI.page = 'decide'; UI.focus = null; }
    else if (e.code === 'KeyC') copyPicks();
    else if (e.code === 'Tab') { e.preventDefault(); const i = ids.indexOf(UI.page); open(TOPICS[(i + 1) % ids.length]); UI.focus = null; }
    else if (!T) return;
    else if (/^Digit[1-3]$/.test(e.code)) { const o = 'ABC'[+e.code[5] - 1]; PICK[T.key] = PICK[T.key] === o ? null : o; }
    else if (e.code === 'KeyQ' || e.code === 'KeyW' || e.code === 'KeyE') UI.pose = 'QWE'.indexOf(e.code[3]);
    else if (e.code === 'ArrowLeft') UI.ang = Math.max(0, UI.ang - 1);
    else if (e.code === 'ArrowRight') UI.ang = Math.min(ANGLES.length - 1, UI.ang + 1);
    else if (e.code === 'KeyV') UI.view = UI.view === 'cmp' ? 'grid' : 'cmp';
    else if (e.code === 'KeyF') UI.fx = !UI.fx;
  });
  HD.setManual(true); G.state = 'title';
})();
