// HD-071 stage 2 (2026-11-04): PROTOTYPE IN MOTION of the Occultist's weapons on the rig, with Maciej's mockup-1 picks (decision 025, 17:11):
// Staff C2 one-handed, fire A (today's formula: the head swings onto the aim), rune C (the head points at the spot); Glyphs wand, fire B (60% of the angle),
// the scroll at the front hip at rest and, in the Special, FLOATING before the figure with no hand on it, a little further out than mockup 1's B (distance and
// how long it stays out are the open choices); Binder E1 skull 0.9x, one hand, fire B (upright, tips 30%), demon call A (raised).
// python prototypes/game-proto.py prototypes/hd071/proto1.inject.js <out.html>
// The page steps the real simulation live in scripted loops (bolt bursts, Special, walking) and draws every tick twice into small canvases (ctx swapped):
// "Today" with the game's code, "New" with the rig; 3x and 1:1. "Zagraj" (P) runs a normal room with the new drawing. Layout and copy button: HD-061 / HD-060 proto2.
// The new poses run on the SIMULATION clock (G.clock) with their state in a WeakMap keyed by the player: no frame-count dependence and nothing on G (#174);
// this is the shape the build takes. Drawing only: no G.rng, no gameplay number.
(() => {
  const SRC1 = drawLookProfile.toString()
    .replace("if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'bow')", "if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'staff' && window.HD71.on) window.HD71.rig(p, r, P, RL); else if (G.weapon === 'bow')")
    .replace("if (G.weapon === 'staff') drawStaffSide(p, r);", "if (G.weapon === 'staff' && !window.HD71.on) drawStaffSide(p, r);");
  if ((SRC1.match(/HD71/g) || []).length !== 3) throw new Error('HD-071: drawLookProfile hook not found (needs dist 0.97.82)');
  (0, eval)(SRC1);
  const HD71 = { on: false }; window.HD71 = HD71;
  variantOpen = () => true;
  Sfx.play = () => {};
  const UI = { page: 'list', fx: true, err: '', god: true };

  // ----------------------------------------------------------------------------------------------------------------- weapon drawing (from mockup 1)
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
  function spark(x, a, k = 0) {
    vglow(x, 0, 8 + 4 * k, 0.6 + 0.3 * k);
    add(() => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(200,160,255,0.55)'; ctx.lineWidth = 3;
      const j = Math.sin(G.clock * 40) * 0.5, zz = () => { ctx.beginPath(); ctx.moveTo(x + 0.4, -a); ctx.lineTo(x - 1.6 + j, -a * 0.4); ctx.lineTo(x + 0.8 - j, a * 0.1); ctx.lineTo(x - 1.2 + j, a * 0.55); ctx.lineTo(x + 0.4, a); };
      zz(); ctx.stroke(); ctx.strokeStyle = 'rgba(246,236,255,0.98)'; ctx.lineWidth = 1.3; zz(); ctx.stroke(); });
  }
  function tipCap(x, y, sg) { fillOut(P([[x - 2.2, y - sg * 0.6], [x + 2.4, y - sg * 0.5], [x - 1.4, y + sg * 1.6]]), IRON[0], 0.9); }
  const STAFF_L = 36;
  function staffC2(L, k) {
    const s = L * 0.6, m = L * 0.72;
    for (const sg of [-1, 1]) line2(() => { ctx.beginPath(); ctx.moveTo(m - 2.4, sg * 1.2); ctx.bezierCurveTo(m + 2.6, sg * 7.4, L - 5, sg * 8.4, L, sg * 4.2); }, 1.9, IRON[0]);
    taper(0, s + 1, 2.6, 2.4, WOOD); band(L * 0.04, 2.6); band(L * 0.44, 2.6);
    fillOut(P([[s - 1.2, -1.6], [m, -2.5], [m + 0.4, 0], [m, 2.5], [s - 1.2, 1.6]]), lin(0, -3, 0, 3, IRON), 1);
    ctx.strokeStyle = 'rgba(30,34,52,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(s + 2.2, -1.9); ctx.lineTo(s + 2.2, 1.9); ctx.stroke();
    vglow(m - 3.4, 0, 4, 0.7); add(() => { circlePath(ctx, m - 3.4, 0, 0.8); ctx.fillStyle = LIGHT; ctx.fill(); });
    for (const sg of [-1, 1]) tipCap(L - 0.2, sg * 4.2, sg);
    spark(L + 0.4, 3.5, k); markPlayerMuzzle(L, 0);
  }
  function wand(k) {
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
  function scrollOpen(w, h, k) {   // origin: the top roller's centre; the sheet hangs down to h (0 = rolled)
    if (h > 0.6) {
      fillOut(() => { ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 - 0.3, h); ctx.quadraticCurveTo(0, h + 0.8, -w / 2 + 0.3, h); ctx.closePath(); }, lin(-w / 2, 0, w / 2, 0, ['#cfc2a0', '#f1e9d3', '#d9ccab']), 1);
      ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, 0, w, h); ctx.clip();
      ctx.strokeStyle = 'rgba(125,79,214,0.8)'; ctx.lineWidth = 0.7; for (const y of [1.6, 9.0, 10.2]) { ctx.beginPath(); ctx.moveTo(-w / 2 + 1, y); ctx.lineTo(w / 2 - 1.4, y); ctx.stroke(); }
      vglow(0, 5, 10 + 6 * k, 0.5 + 0.4 * k); rune(0, 5, 2.3, 1);
      ctx.restore();
    }
    for (const y of h > 0.6 ? [0, h + 0.3] : [0]) line2(() => { ctx.beginPath(); ctx.moveTo(-w / 2 - 1, y); ctx.lineTo(w / 2 + 1, y); }, h > 0.6 ? 1.8 : 3.2, '#6a4a34');
    if (h <= 0.6) { fillOut(P([[-w / 2, -1.5], [w / 2, -1.5], [w / 2, 1.5], [-w / 2, 1.5]]), lin(0, -1.5, 0, 1.5, ['#f6efdc', '#d8cba8', '#9c8e6c']), 0.9); fillOut(P([[-0.9, -1.8], [0.9, -1.8], [0.9, 1.8], [-0.9, 1.8]]), '#7d4fd6', 0.8); }
  }
  function skullE1(s, k) {
    ctx.save(); ctx.scale(s, s); ctx.lineJoin = 'round';
    const boneG = () => lin(0, -6, 0, 4.6, [BONE[0], BONE[1]]);
    const horn = (dx, col) => {
      fillOut(() => { ctx.beginPath(); ctx.moveTo(-2.4 + dx, -4.3); ctx.bezierCurveTo(-5.4 + dx, -5.0, -7.6 + dx, -7.4, -8.8 + dx, -11.2); ctx.bezierCurveTo(-6.6 + dx, -8.6, -3.6 + dx, -6.9, 0.4 + dx, -5.2); ctx.closePath(); }, col, 1);
      ctx.strokeStyle = 'rgba(90,78,58,0.85)'; ctx.lineWidth = 0.7;
      for (const [x, y, a] of [[-3.0, -5.1, 0.9], [-5.0, -6.2, 1.0], [-6.8, -8.0, 1.2]]) { ctx.beginPath(); ctx.moveTo(x + dx - Math.cos(a) * 0.9, y - Math.sin(a) * 0.9 + 0.2); ctx.lineTo(x + dx + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9); ctx.stroke(); }
    };
    horn(1.6, BONE[2]);
    ctx.save(); ctx.translate(0, 2.0); ctx.rotate(0.05 + 0.25 * k);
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
  function staffE1(L, k, s) {
    const e = L * 0.82;
    taper(0, e, 2.6, 2.0, DWOOD); band(L * 0.04, 2.6); band(L * 0.42, 2.4);
    ctx.strokeStyle = '#8a5ad6'; ctx.lineWidth = 0.9; for (let x = e - 5.2; x < e - 1.4; x += 1.5) { ctx.beginPath(); ctx.moveTo(x, -1.6); ctx.lineTo(x + 0.9, 1.6); ctx.stroke(); }
    fillOut(P([[e - 1.2, -1.6], [e + 2.4, -2.9], [e + 2.4, 2.9], [e - 1.2, 1.6]]), lin(0, -3, 0, 3, IRON), 1);
    ctx.save(); ctx.translate(e + 2.4 + 4.6 * s, 0); ctx.rotate(Math.PI / 2); skullE1(s, k); ctx.restore();
  }

  // ----------------------------------------------------------------------------------------------------------------- the pose clock (simulation time, a WeakMap per player: #174's fix)
  const PS = new WeakMap();
  const CAST_B = 0.45;   // Binder's call pose: the game sets no castT for it; this is the drawing's own length (s)
  function poseState(p) {
    let S = PS.get(p); if (!S) PS.set(p, S = { clk: G.clock, fire: 0, cast: 0, prevCastT: 0, scroll0: -1e9, ally: null, ally0: -1e9 });
    const dt = clamp(G.clock - S.clk, 0, 0.1); S.clk = G.clock;   // the same render tick drawn twice (3x and 1:1) gets dt 0
    const f = staffState(p);
    const wantFire = (f.n > 0 || f.flash > 0 || (f.cd > 0 && f.cd > CONFIG.staff.recovery * 0.4)) ? 1 : 0;   // today's staffBlend condition
    S.fire += (wantFire - S.fire) * Math.min(1, dt * (wantFire ? 26 : 9));
    if (f.castT > S.prevCastT + 0.01) S.scroll0 = G.clock - (0.28 - f.castT);   // a cast just started (the rune, the glyph)
    S.prevCastT = f.castT;
    const a = G.allies && G.allies[0];
    if (a && a !== S.ally) { S.ally = a; S.ally0 = G.clock - (a.t || 0); }
    const scrollOut = G.variant === 'glyphs' && G.clock - S.scroll0 < DUR[ALT.dur] - 0.14;   // Glyphs: the wand points at the floor while the scroll is out
    const wantCast = G.variant === 'summoner' ? (G.clock - S.ally0 < CAST_B ? 1 : 0) : (f.castT > 0 || scrollOut ? 1 : 0);
    S.cast += (wantCast - S.cast) * Math.min(1, dt * (wantCast ? 30 : 7));
    return S;
  }

  // ----------------------------------------------------------------------------------------------------------------- poses (body units, r = 14; the mirrored body frame)
  const ALT = { dist: 'B', dur: 'B' };   // the scroll's open choices: what the "New" column draws
  const DIST = { A: 1.15, B: 1.4, C: 1.65 }, DUR = { A: 0.5, B: 0.8, C: 1.1 };   // r in front of the body; seconds the scroll stays out
  const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  function aimTh(aB) { const ca = Math.max(0, Math.cos(aB)), sa = Math.sin(aB); return Math.atan2(sa * 0.75, Math.max(ca, 0.25)) - 0.42; }
  function polePose(v, S, aB, r) {   // one hand; Staff: fire A + rune C; Binder: fire B + call A
    const ca = Math.max(0, Math.cos(aB)), sa = Math.sin(aB), at = aimTh(aB);
    const rest = { N: [0.42 * r, -0.02 * r], th: -1.29, g: 0.4 };
    const fire = v === 'summoner' ? { N: [0.5 * r, -0.15 * r], th: lerp(-1.29, at, 0.3), g: 0.4 } : { N: [ca * r * 0.8, -r * 0.18 + sa * r * 0.5], th: at, g: 0.4 };
    const spec = v === 'summoner' ? { N: [0.42 * r, -0.5 * r], th: -Math.PI / 2 - 0.12, g: 0.4 } : { N: [0.72 * r, -0.05 * r], th: at + 0.3, g: 0.3 };
    let N = lerp2(rest.N, fire.N, S.fire), th = lerp(rest.th, fire.th, S.fire), g = lerp(rest.g, fire.g, S.fire);
    N = lerp2(N, spec.N, S.cast); th = lerp(th, spec.th, S.cast); g = lerp(g, spec.g, S.cast);
    return { N, th, g };
  }
  function rigPole(p, r, Pal, RL, v, S, aB) {
    const col = Pal.sleeve, shN = [FIG_RIG.shN[0] * r, FIG_RIG.shN[1] * r], shF = [FIG_RIG.shF[0] * r, FIG_RIG.shF[1] * r];
    const Q = polePose(v, S, aB, r), L = STAFF_L, dir = [Math.cos(Q.th), Math.sin(Q.th)], org = [Q.N[0] - dir[0] * L * Q.g, Q.N[1] - dir[1] * L * Q.g], k = Math.max(S.fire, S.cast);
    RL.back.push(rigDark(() => rigArm(shF, [0.12 * r, 0.26 * r], col)));
    RL.front.push(() => {
      ctx.save(); ctx.translate(org[0], org[1]); ctx.rotate(Q.th);
      if (v === 'summoner') staffE1(L, k, 0.9); else staffC2(L, k);
      ctx.restore(); rigArm(shN, Q.N, col); rigFist(Q.N);
    });
  }
  function rigWand(p, r, Pal, RL, S, aB) {
    const col = Pal.sleeve, shN = [FIG_RIG.shN[0] * r, FIG_RIG.shN[1] * r], shF = [FIG_RIG.shF[0] * r, FIG_RIG.shF[1] * r], R = a => [a[0] * r, a[1] * r];
    const fTh = aB * 0.6, fire = { N: [shN[0] + Math.cos(fTh) * 8.6, shN[1] + Math.sin(fTh) * 7], th: fTh };
    let N = lerp2(R([0.6, -0.1]), R([0.72, 0.3]), S.cast), th = lerp(-1.2, 0.36, S.cast);   // rest -> cast, then firing wins
    N = lerp2(N, fire.N, S.fire); th = lerp(th, fire.th, S.fire);
    // the scroll: at the front hip at rest; in the Special it floats out before the figure (no hand), opens, stays, rolls up and floats back
    const D = DUR[ALT.dur], u = (G.clock - S.scroll0) / D, hip = R([0.44, 0.44]), out = [DIST[ALT.dist] * r, -0.8 * r];
    RL.back.push(rigDark(() => rigArm(shF, R([0.12, 0.26]), col)));
    if (u >= 0 && u < 1) {
      const tGo = 0.12 / D, tOpen = 0.1 / D, tClose = 0.1 / D, tBack = 0.14 / D;   // fixed seconds; the hold takes the rest of the length
      const go = sm(u / tGo), back = sm((u - (1 - tBack)) / tBack), open = sm((u - tGo) / tOpen) * (1 - sm((u - (1 - tBack - tClose)) / tClose));
      const pos = lerp2(lerp2(hip, out, go), hip, back), bob = Math.sin(G.clock * 5) * 0.7 * open;
      RL.front.push(() => { ctx.save(); ctx.translate(pos[0], pos[1] + bob - 5.5 * open); ctx.rotate(lerp(0.45, 0, go) * (1 - back) + 0.45 * back);
        if (open > 0.02) vglow(0, 5, 14, 0.45 * open); scrollOpen(9, 11 * open, open); ctx.restore(); });
    } else RL.mid.push(() => { ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(0.45);
      line2(() => { ctx.beginPath(); ctx.moveTo(-1.4, -4.2); ctx.lineTo(-0.6, -1.6); }, 0.8, '#4a3462'); scrollRolled(9, 1.7); ctx.restore(); });
    RL.front.push(() => { ctx.save(); ctx.translate(N[0], N[1]); ctx.rotate(th); wand(Math.max(S.fire, S.cast)); ctx.restore(); rigArm(shN, N, col); rigFist(N); });
  }
  HD71.rig = function (p, r, Pal, RL) {
    const v = G.variant || 'staff', S = poseState(p), fx = lookSide(p), aB = Math.atan2(Math.sin(p.aim), Math.cos(p.aim) * fx);
    if (v === 'glyphs') rigWand(p, r, Pal, RL, S, aB); else rigPole(p, r, Pal, RL, v, S, aB);
  };

  // ----------------------------------------------------------------------------------------------------------------- live scenes
  function base(v) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = 'staff'; HD.Save.data.variants.staff = v === 'staff' ? null : v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; return p;
  }
  const SEQ = [   // segments of [held keys, ticks]; M0 = Attack held, M2 = Special pressed on the first tick, R / L = walk
    ['Seria pocisków', [[['M0'], 70], [[], 34]]], ['Special', [[['M2'], 2], [[], 88]]], ['Seria + Special', [[['M0'], 50], [['M2'], 2], [[], 80]]], ['Chód + seria', [[['R', 'M0'], 50], [['L'], 40], [[], 20]]],
  ];
  const VARS = [
    { id: 'staff', v: 'staff', name: 'Staff · C2', items: ['sFire', 'sRune', 'sOne'], note: 'Jedna ręka, kostur C2. Strzał A: głowica obraca się na cel (dzisiejsza formuła). Runa C: głowica wskazuje miejsce (lekko w podłogę). Pozy z zegara symulacji, nie z zegara renderu.' },
    { id: 'glyphs', v: 'glyphs', name: 'Glyphs · różdżka', items: ['gFire', 'gScroll', 'dist', 'dur'], note: 'Różdżka: strzał B (60% kąta). Zwój u pasa z przodu; w Specialu wylatuje przed postać, rozwija się i wisi w powietrzu bez ręki, potem wraca. Odległość i czas: do wyboru obok (zmienia kolumnę „Nowe”).' },
    { id: 'summoner', v: 'summoner', name: 'Binder · E1', items: ['bSkull', 'bOne', 'bFire', 'bCall'], note: 'Jedna ręka, czaszka 0,9×. Strzał B: kostur prawie pionowo, czaszka pochyla się 30%. Przywołanie A: kostur w górę na 0,45 s (gra nie ma tej pozy; własny zegar rysunku). Demon C2 bez zmian.' },
  ];
  const ITEMS = {
    sFire: { name: 'Staff: strzał A' }, sRune: { name: 'Staff: runa C' }, sOne: { name: 'Staff: jedna ręka, C2' },
    gFire: { name: 'Różdżka: strzał B (60%)' }, gScroll: { name: 'Zwój w powietrzu (lot, rozwinięcie, powrót)' },
    dist: { name: 'Zwój: odległość', choices: { A: '1,15 r (bliżej)', B: '1,4 r', C: '1,65 r (dalej)' } },
    dur: { name: 'Zwój: jak długo', choices: { A: '0,5 s', B: '0,8 s', C: '1,1 s' } },
    bSkull: { name: 'Czaszka 0,9×' }, bOne: { name: 'Binder: jedna ręka' }, bFire: { name: 'Binder: strzał B' }, bCall: { name: 'Binder: przywołanie A' },
  };
  const VERDICT = {};
  const SHOW = { sFire: ['staff', 0], sRune: ['staff', 1], sOne: ['staff', 3], gFire: ['glyphs', 0], gScroll: ['glyphs', 1], dist: ['glyphs', 1], dur: ['glyphs', 1], bSkull: ['summoner', 0], bOne: ['summoner', 3], bFire: ['summoner', 0], bCall: ['summoner', 1] };
  const LOOK = { sFire: 'czy głowica i pociski idą w kursor (spróbuj „obrót”)', sRune: 'czy wskazanie czyta się jako rzucenie runy', sOne: 'jedna ręka na C2 przez całą pętlę, też w chodzie',
    gFire: 'kąty -90° i 75°: ręka nie w twarzy ani w ziemi', gScroll: 'w ¼× : wylot z pasa, rozwinięcie, powrót; czy bez ręki wygląda dobrze', dist: 'czy zwój nie wchodzi na twarz, a nie odlatuje od postaci', dur: 'czy zwój zdąży się przeczytać, a nie wisi za długo',
    bSkull: 'czaszka obok kaptura w ruchu', bOne: 'jedna ręka przez całą pętlę', bFire: 'czy przy serii postać „strzela”, choć kostur prawie się nie rusza', bCall: 'czy uniesienie czyta się jako przywołanie demona' };
  const LIVE = { seq: 0, ang: 2, speed: 1, paused: false, tick: 0, acc: 0, last: 0, key: '', stepOnce: false, play: null, flat: [] };
  const ANGLES = [-90, -40, 20, 75, 160, 'spin'];
  const angName = a => a === 'spin' ? 'obrót' : a + '°';
  function flatSeq() { const out = []; for (const [keys, n] of SEQ[LIVE.seq][1]) for (let i = 0; i < n; i++) out.push({ keys, first: i === 0 }); return out; }
  function sceneStart(V) { base(V.v); LIVE.tick = 0; LIVE.flat = flatSeq(); }
  function aimAngle() { const a = ANGLES[LIVE.ang]; return a === 'spin' ? (LIVE.tick / Math.max(1, LIVE.flat.length)) * TAU - Math.PI / 2 : a * Math.PI / 180; }
  function sceneStep(V) {
    if (LIVE.tick >= LIVE.flat.length) sceneStart(V);
    const st = LIVE.flat[LIVE.tick], a = aimAngle(), p = G.player;
    Input.down.clear();
    for (const k of st.keys) {
      if (k === 'M0') { Input.down.add('Mouse0'); if (st.first) Input.attackAt = G.clock; }
      if (k === 'M2') { Input.down.add('Mouse2'); if (st.first) Input.specialAt = G.clock; }
      if (k === 'R') Input.down.add('KeyD'); if (k === 'L') Input.down.add('KeyA');
    }
    Input.mouseX = p.x + Math.cos(a) * 240; Input.mouseY = p.y + Math.sin(a) * 240;
    HD.step(1);
    p.x = p.px = 640; p.y = p.py = 400;
    if (!UI.fx) G.particles.length = 0;
    LIVE.tick++;
  }
  const CW = 110, CH = 104, BELOW = 26, BIG = 3;
  const OFF = {};
  function offCanvas(id, w, h) { let o = OFF[id]; if (!o || o.width !== w || o.height !== h) { o = OFF[id] = document.createElement('canvas'); o.width = w; o.height = h; } return o; }
  function liveCrop(id, rig, zoom) {
    const p = G.player, fwd = 16 * lookSide(p);
    const win = { x0: p.x - CW / 2 + fwd, y0: p.y - (CH - BELOW), w: CW, h: CH };
    const Sx = View.scale * View.dpr * zoom, o = offCanvas(id, Math.round(win.w * Sx), Math.round(win.h * Sx));
    const saved = ctx; ctx = o.getContext('2d'); HD71.on = rig;
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, o.width, o.height);
      ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
      ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
      ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
      drawWorld(1); ctx.restore();
    } finally { ctx = saved; HD71.on = false; }
    return o;
  }

  // ----------------------------------------------------------------------------------------------------------------- page
  const HIT = [];
  const btn = (id, label, x, y, w, h, on, size = 13, key = '', col) => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? (col ? col[0] : 'rgba(255,224,138,0.22)') : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? (col ? col[1] : '#ffe08a') : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (key) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, 18, h - 6); fitText(key, x + 12, y + h / 2 + 4, 16, 10, '#c9d3e6', 'center', '800'); }
    fitText(label, x + (key ? 11 : 0) + w / 2, y + h / 2 + size * 0.36, w - 8 - (key ? 22 : 0), size, on ? (col ? col[1] : '#ffe08a') : '#dfe6f2', 'center', '800');
  };
  function wrapText(str, x, y, maxW, size, color, lh, weight = '600') {
    ctx.font = `${weight} ${size}px ${FONT_UI}`; const words = str.split(' '); let line = '', n = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; line = w; ctx.font = `${weight} ${size}px ${FONT_UI}`; } else line = t; }
    if (line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; } return n;
  }
  const OKC = ['rgba(120,230,150,0.2)', '#8af0a8'], FIXC = ['rgba(255,140,110,0.2)', '#ffab8f'];
  function verdictBtns(k, x, y, w) {
    const it = ITEMS[k], ch = it.choices ? Object.keys(it.choices) : ['ok'], bw = Math.floor((w - 4 * ch.length) / (ch.length + 1));
    ch.forEach((c, i) => btn('vd|' + k + '|' + c, it.choices ? it.choices[c] : 'ok', x + i * (bw + 4), y, bw, 22, VERDICT[k] === c, 11, '', OKC));
    btn('vd|' + k + '|fix', 'popraw', x + ch.length * (bw + 4), y, bw, 22, VERDICT[k] === 'fix', 11, '', FIXC);
  }
  function copyLine() { return 'HD-071 prototyp 1: ' + Object.keys(ITEMS).map(k => { const it = ITEMS[k], v = VERDICT[k]; return it.name + ' ' + (v === 'fix' ? 'popraw' : !v ? '?' : it.choices ? it.choices[v] : 'ok'); }).join(', '); }
  let toast = { t: -1e9, s: '' };
  function copyNow() {
    const s = copyLine(); let ok = false;
    try { const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e) { ok = false; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(() => { toast = { t: performance.now(), s: 'Skopiowano: ' + s }; }).catch(() => { if (!ok) showBox(s); });
    else if (!ok) showBox(s);
    toast = { t: performance.now(), s: ok ? 'Skopiowano: ' + s : 'Kopiowanie…' }; UI.copyText = s;
  }
  function showBox(s) {
    let ta = document.getElementById('hd071copy'); if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd071copy'; Object.assign(ta.style, { position: 'fixed', left: '20%', top: '40%', width: '60%', height: '60px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); ta.addEventListener('blur', () => ta.remove()); }
    ta.value = s; ta.focus(); ta.select(); toast = { t: performance.now(), s: 'Schowek zablokowany: zaznaczony tekst, Ctrl+C' };
  }
  function bottomBar() {
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 676, 1280, 44);
    fitText(copyLine(), 24, 693, 1060, 11.5, '#ffe08a', 'left', '800');
    btn('copy', 'Kopiuj oceny', 1100, 680, 156, 22, false, 12, 'C');
    fitText('↑ ↓ wariant · Q W E R sekwencja · ← → kąt · Spacja pauza · . krok · 1 / 2 / 3 prędkość · F efekty · P zagraj · Esc lista · C kopiuj', 24, 711, 1232, 11, '#7f8ca6', 'left', '700');
    if (performance.now() - toast.t < 2600) { ctx.fillStyle = 'rgba(20,16,30,0.95)'; ctx.fillRect(240, 630, 800, 34); ctx.strokeStyle = '#8af0a8'; ctx.strokeRect(240.5, 630.5, 799, 33); fitText(toast.s, 640, 652, 780, 12, '#8af0a8', 'center', '800'); }
  }
  function pageList() {
    text('HD-071, prototyp 1: bronie Occultista w ruchu', 24, 72, 20, '#ffffff', 'left', '800');
    wrapText('Prawdziwa gra 0.97.82 w pętli (symulowane wejście: seria pocisków, Special, chód). Każda klatka rysowana dwa razy: „Dziś” kodem gry, „Nowe” rigiem z Twoimi wyborami z makiety. Duże 3×, pod nimi 1:1. Nowe pozy liczą się z zegara symulacji, więc nie zależą od liczby klatek (to też wzór poprawki #174 do buildu). „Zagraj” (P) uruchamia zwykły pokój z nowym rysunkiem.', 24, 96, 1232, 12.5, '#c9d3e6', 16);
    text('Do oceny (ok / popraw; przy zwoju odległość i czas do wyboru):', 24, 176, 14, '#ffe08a', 'left', '800');
    Object.keys(ITEMS).forEach((k, i) => {
      const y = 188 + i * 30;
      fitText(ITEMS[k].name, 24, y + 15, 290, 12.5, '#ffffff', 'left', '800');
      verdictBtns(k, 320, y, ITEMS[k].choices ? 420 : 200);
      btn('show|' + k, 'pokaż →', 750, y, 80, 22, false, 11);
      fitText(LOOK[k], 840, y + 15, 416, 10.5, '#9fb0cc', 'left', '700');
    });
    VARS.forEach((V, i) => btn('page|' + V.id, V.name, 24 + i * 210, 528, 200, 26, false, 12));
    btn('play', 'Zagraj (prawdziwy pokój)', 660, 528, 240, 26, false, 12, 'P');
    wrapText('Zwój ma własny zegar rysunku (gra rzuca glif w 0,28 s): wylot 0,12 s, rozwinięcie 0,1 s, potem wisi, zwinięcie 0,1 s i powrót 0,14 s. Rozgrywka bez zmian. Binder: poza przywołania 0,45 s od pojawienia się demona.', 24, 572, 1232, 11.5, '#c9d3e6', 15);
    fitText('Testowane tylko w headless Chromium (bez GPU, bez dźwięku): płynność na Twoim komputerze nie jest sprawdzona; to 4 rysunki świata na klatkę.', 24, 652, 1232, 11.5, '#7f8ca6', 'left', '600');
  }
  function pageVariant(V) {
    if (LIVE.key !== V.id + '|' + LIVE.seq) { LIVE.key = V.id + '|' + LIVE.seq; sceneStart(V); }
    const now = performance.now(), dt = Math.min(0.1, (now - (LIVE.last || now)) / 1000); LIVE.last = now;
    const mx = Input.mouseX, my = Input.mouseY, held = [...Input.down];
    if (!LIVE.paused) { LIVE.acc += dt * 60 * LIVE.speed; let n = 0; while (LIVE.acc >= 1 && n++ < 6) { LIVE.acc -= 1; sceneStep(V); } if (LIVE.acc > 1) LIVE.acc = 0; }
    else if (LIVE.stepOnce) { LIVE.stepOnce = false; sceneStep(V); }
    Input.mouseX = mx; Input.mouseY = my; Input.down.clear(); held.forEach(k => Input.down.add(k));
    const cT3 = liveCrop('T3', false, 2.6), cN3 = liveCrop('N3', true, 2.6), cT1 = liveCrop('T1', false, 1), cN1 = liveCrop('N1', true, 1);
    text(V.name, 24, 66, 18, '#ffffff', 'left', '800');
    wrapText(V.note, 24, 86, 1232, 11.5, '#c9d3e6', 14);
    let x = 24; const y = 112;
    SEQ.forEach((s, i) => { btn('seq|' + i, s[0], x, y, 150, 22, LIVE.seq === i, 11, 'QWER'[i]); x += 154; }); x += 8;
    ANGLES.forEach((a, i) => { btn('ang|' + i, angName(a), x, y, 50, 22, LIVE.ang === i, 11); x += 54; });
    const sx = 1256 - 280;
    [1, 0.5, 0.25].forEach((s, i) => btn('spd|' + s, s === 1 ? '1×' : s === 0.5 ? '½×' : '¼×', sx + i * 50, 50, 46, 22, LIVE.speed === s, 11));
    btn('pause', LIVE.paused ? '▶' : '❚❚', sx + 150, 50, 30, 22, LIVE.paused, 11);
    btn('fx', UI.fx ? 'efekty: wł.' : 'efekty: wył.', sx + 184, 50, 96, 22, UI.fx, 11, 'F');
    const cw = CW * 2.6, ch = CH * 2.6, gap = 28, x0 = 24, y0 = 140;
    [['Dziś (gra 0.97.82)', cT3, cT1], ['Nowe', cN3, cN1]].forEach(([lab, big, small], i) => {
      const xx = x0 + i * (cw + gap);
      fitText(lab, xx + cw / 2, y0 + 12, cw, 12.5, i ? '#ffe08a' : '#9fb0cc', 'center', '800');
      ctx.drawImage(big, xx, y0 + 20, cw, ch); ctx.strokeStyle = i ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xx + 0.5, y0 + 20.5, cw - 1, ch - 1);
      text('2,6×', xx + 8, y0 + 36, 11, 'rgba(255,255,255,0.5)', 'left', '800');
      ctx.drawImage(small, xx + (cw - CW) / 2, y0 + 28 + ch, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.strokeRect(xx + (cw - CW) / 2 + 0.5, y0 + 28.5 + ch, CW - 1, CH - 1);
      text('1:1', xx + (cw - CW) / 2 - 26, y0 + 40 + ch, 10.5, 'rgba(255,255,255,0.6)', 'left', '800');
    });
    const rx = x0 + 2 * cw + gap + 24;
    text('Ocena w ruchu', rx, y0 + 12, 14, '#ffe08a', 'left', '800');
    V.items.forEach((k, i) => {
      const yy = y0 + 28 + i * 74;
      fitText(ITEMS[k].name, rx, yy + 14, 1256 - rx, 12.5, '#ffffff', 'left', '800');
      verdictBtns(k, rx, yy + 22, 1256 - rx);
      fitText('Patrz: ' + LOOK[k], rx, yy + 62, 1256 - rx, 10.5, '#9fb0cc', 'left', '700');
    });
    text('takt ' + LIVE.tick + ' / ' + LIVE.flat.length + '   ·   ' + SEQ[LIVE.seq][0] + '   ·   cel ' + angName(ANGLES[LIVE.ang]) + '   ·   ' + (LIVE.speed === 1 ? '1×' : LIVE.speed === 0.5 ? '½×' : '¼×'), x0 + 2 * cw + gap + 24, 650, 11.5, '#9fb0cc', 'left', '700');
  }
  function startPlay(V) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = 'staff'; HD.Save.data.variants.staff = V.v === 'staff' ? null : V.v;
    HD.setBot(false); HD.newRun(1 + (Date.now() % 997)); G.state = 'play'; HD.setGod(UI.god !== false); HD.setManual(false);
    LIVE.play = V; LIVE.key = ''; Input.down.clear();
  }
  function stopPlay() { LIVE.play = null; HD.setManual(true); G.state = 'title'; Input.down.clear(); LIVE.key = ''; }
  const ORIG_RENDER = render;
  render = function (alpha) {
    if (LIVE.play) {
      HD71.on = true; try { ORIG_RENDER(alpha); } finally { HD71.on = false; }
      const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
      ctx.fillStyle = 'rgba(10,8,18,0.8)'; ctx.fillRect(420, 4, 440, 20);
      fitText('Prototyp HD-071: ' + LIVE.play.name + ' · nieśmiertelność ' + (UI.god !== false ? 'wł.' : 'wył.') + ' (G) · P = wróć', 640, 18, 430, 11.5, '#ffe08a', 'center', '800');
      return;
    }
    HIT.length = 0;
    if (View.staticDirty || !staticCanvas) buildStatic();
    const V = VARS.find(q => q.id === UI.page);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|list', 'Lista', 24, 12, 80, 28, UI.page === 'list', 13);
    VARS.forEach((q, i) => btn('page|' + q.id, q.name, 112 + i * 170, 12, 164, 28, UI.page === q.id, 12.5));
    btn('play', 'Zagraj', 1150, 12, 106, 28, false, 13, 'P');
    try { if (V) pageVariant(V); else pageList(); } catch (e) { UI.err = String(e && e.message || e); console.error(e); }
    if (UI.err) text('Błąd: ' + UI.err, 24, 664, 12, '#ff8a8a', 'left', '800');
    bottomBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { UI.page = a; LIVE.seq = 0; LIVE.key = ''; }
    else if (k === 'seq') { LIVE.seq = +a; LIVE.key = ''; } else if (k === 'ang') { LIVE.ang = +a; LIVE.key = ''; }
    else if (k === 'spd') LIVE.speed = +a; else if (k === 'pause') LIVE.paused = !LIVE.paused; else if (k === 'fx') UI.fx = !UI.fx;
    else if (k === 'vd') { VERDICT[a] = VERDICT[a] === b ? undefined : b; if (a in ALT && b !== 'fix') ALT[a] = VERDICT[a] || 'B'; }   // the scroll's choices also switch the "New" column
    else if (k === 'show') { const [pg, sq] = SHOW[a]; UI.page = pg; LIVE.seq = sq; LIVE.key = ''; LIVE.speed = 0.25; LIVE.paused = false; }
    else if (k === 'copy') copyNow(); else if (k === 'play') startPlay(VARS.find(q => q.id === UI.page) || VARS[0]);
  }
  canvas.addEventListener('mousedown', e => { if (LIVE.play) return; const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd071copy') return;
    if (LIVE.play) { if (e.code === 'KeyP') stopPlay(); else if (e.code === 'KeyG') { UI.god = UI.god === false; HD.setGod(UI.god); } return; }
    const ids = ['list', ...VARS.map(q => q.id)], i = ids.indexOf(UI.page), V = VARS.find(q => q.id === UI.page);
    if (e.code === 'Escape') UI.page = 'list';
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { UI.page = ids[clamp(i + (e.code === 'ArrowDown' ? 1 : -1), 0, ids.length - 1)]; LIVE.seq = 0; LIVE.key = ''; }
    else if (e.code === 'KeyC') copyNow();
    else if (e.code === 'KeyP') startPlay(V || VARS[0]);
    else if (!V) return;
    else if ('KeyQ KeyW KeyE KeyR'.split(' ').includes(e.code)) { LIVE.seq = 'QWER'.indexOf(e.code[3]); LIVE.key = ''; }
    else if (e.code === 'ArrowLeft') { LIVE.ang = Math.max(0, LIVE.ang - 1); LIVE.key = ''; }
    else if (e.code === 'ArrowRight') { LIVE.ang = Math.min(ANGLES.length - 1, LIVE.ang + 1); LIVE.key = ''; }
    else if (e.code === 'Space') { e.preventDefault(); LIVE.paused = !LIVE.paused; }
    else if (e.code === 'Period') { LIVE.paused = true; LIVE.stepOnce = true; }
    else if (/^Digit[1-3]$/.test(e.code)) LIVE.speed = [1, 0.5, 0.25][+e.code[5] - 1];
    else if (e.code === 'KeyF') UI.fx = !UI.fx;
  });
  window.__HD071P = { UI, LIVE, VERDICT, ALT, VARS, SEQ, copyLine, poseState, act };
  HD.setManual(true); G.state = 'title';
})();
