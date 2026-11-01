// Mockup (HD-019, stage 1 of decision "mockup -> prototype -> build", 2026-11-01): the look of the weapon variants. STILL FRAMES ONLY, nothing moves.
// python prototypes/game-proto.py prototypes/weaponlook.inject.js <out.html>   (the real game: its own drawing code, sizes 1:1: letterbox + devicePixelRatio)
// Frames are the real game: a scene is set up in the simulation (rest / mid-swing or mid-draw / the Special), then the WORLD is rendered with the game's
// own drawWorld into an off-screen crop and shown still. Options A / B / C only replace the weapon art (drawSideSword for the Maul and Shade, drawBow for the
// three bows) and keep the game's skeleton (hand, arm, pose, `behind` rule), so what you see is what the CURRENT skeleton can carry. Anything that would need
// a different hand / pose / second arm is flagged "wymaga HD-060" on the page. Gameplay numbers are untouched (lengths are visual only).
// Toolbar and notes are Polish (Maciej's tool); everything drawn in the game is English.
(() => {
  // ----------------------------------------------------------------------------------------------------------------- state
  const WL = { opt: 'T', zoom: 1, page: 'decide', pick: { maul: 'T', rogue: 'T', bow: 'T', volley: 'T', rain: 'T' }, notes: true, old: false };
  const CELL = { w: 300, h: 170 };
  const ORIG_SWORD = drawSideSword, ORIG_BOW = drawBow, ORIG_RENDER = render;
  variantOpen = () => true;
  Sfx.play = () => {};   // the scenes press real buttons in the simulation; no sound from a still mockup   // the mockup shows every variant (in-memory save only)

  // ----------------------------------------------------------------------------------------------------------------- weapon art: the Maul and Shade's daggers
  // local frame: the grip at the origin, the weapon along +x (length L = the game's), -y is "up" while the blade points right; rotate(th), scale(k, 1) already applied
  const OL = () => COLORS.outline;
  function steel(x0, x1, c0 = '#f2f6fb', c1 = '#7886a2') { const g = ctx.createLinearGradient(x0, -10, x1, 10); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
  function hotGlow(path, hot) {   // Shade's crit window heats the edge (the game's gold pulse), path = a function that traces the blade
    if (!(hot > 0)) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; path(); ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(255,214,110,${0.75 * hot})`; ctx.lineWidth = 6 + 2 * Math.sin(AT * 18); ctx.stroke(); ctx.restore();
  }
  function cyanEdge(path, a = 0.28, w = 5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; path(); ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(95,243,255,${a})`; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); }
  function haft(a, b, wood = '#5a3d2a', band = '#aab4c6', bands = 3, w = 3.4) {
    ctx.lineCap = 'round'; ctx.strokeStyle = OL(); ctx.lineWidth = w + 2.2; ctx.beginPath(); ctx.moveTo(a, 0); ctx.lineTo(b, 0); ctx.stroke();
    ctx.strokeStyle = wood; ctx.lineWidth = w; ctx.stroke();
    ctx.lineCap = 'butt';
    for (let i = 0; i < bands; i++) { const x = a + (b - a) * (0.18 + i * (0.64 / Math.max(1, bands - 1))); ctx.strokeStyle = band; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, -w / 2 - 0.3); ctx.lineTo(x, w / 2 + 0.3); ctx.stroke(); }
    circlePath(ctx, a - 1, 0, 2.4); ctx.fillStyle = '#c9b27a'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();   // pommel
  }
  function polyP(pts) { return () => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); }; }
  function rivet(x, y) { circlePath(ctx, x, y, 0.9); ctx.fillStyle = '#e9eef6'; ctx.fill(); }

  const MAUL = {
    // A  Sledge: a compact steel block on a banded haft (reads as a "hammer" even from a distance)
    A(L) {
      const e = L * 0.92; haft(-6, e);
      const t = polyP([[e - 9, -11], [e + 7, -11], [e + 7, 11], [e - 9, 11]]); t(); ctx.fillStyle = steel(e - 9, e + 7); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(e + 5, -10, 1.6, 20);                    // the striking face
      ctx.fillStyle = 'rgba(30,40,70,0.35)'; ctx.fillRect(e - 9, 6, 16, 5);                           // shaded underside
      rivet(e - 5, -7); rivet(e - 5, 7); cyanEdge(t, 0.22, 4);
    },
    // B  Hammer + pick: a flat face on one side of the haft, a curved spike on the other (asymmetric, shows which way it swings)
    B(L) {
      const e = L * 0.9; haft(-6, e);
      const face = polyP([[e - 5, -14], [e + 6, -14], [e + 6, -1], [e - 5, -1]]); face(); ctx.fillStyle = steel(e - 5, e + 6); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(e + 4.4, -13, 1.6, 12);
      ctx.beginPath(); ctx.moveTo(e - 5, 1); ctx.quadraticCurveTo(e + 1, 3, e + 4, 17); ctx.quadraticCurveTo(e - 2, 10, e - 8, 5); ctx.closePath();   // the pick
      ctx.fillStyle = steel(e - 6, e + 4, '#dbe3ee', '#5a6784'); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
      ctx.strokeStyle = '#8c98b4'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(e - 6, -1); ctx.lineTo(e - 6, 1.6); ctx.stroke();   // the collar between the two
      cyanEdge(face, 0.2, 4);
    },
    // C  Ball: a banded iron sphere with studs (a round silhouette, nothing like a sword's)
    C(L) {
      const e = L * 0.86, R = 10.5; haft(-6, e);
      const cx = e + 3;
      ctx.save(); circlePath(ctx, cx, 0, R); const g = ctx.createRadialGradient(cx - 3, -4, 1.5, cx, 0, R); g.addColorStop(0, '#f6f9fd'); g.addColorStop(0.55, '#8d9ab5'); g.addColorStop(1, '#2f3a58');
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = OL(); ctx.stroke(); ctx.clip();
      ctx.strokeStyle = 'rgba(25,32,55,0.7)'; ctx.lineWidth = 1.6; for (const dx of [-4, 3]) { ctx.beginPath(); ctx.ellipse(cx + dx, 0, 2.2, R, 0, 0, TAU); ctx.stroke(); }
      ctx.restore();
      for (const a of [-2.35, -0.8, 0.8, 2.35]) { const sx = cx + Math.cos(a) * R, sy = Math.sin(a) * R; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a - 0.5) * 2, sy + Math.sin(a - 0.5) * 2); ctx.lineTo(sx + Math.cos(a) * 5, sy + Math.sin(a) * 5); ctx.lineTo(sx + Math.cos(a + 0.5) * 2, sy + Math.sin(a + 0.5) * 2); ctx.closePath(); ctx.fillStyle = '#dfe6f1'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke(); }
      cyanEdge(() => { ctx.beginPath(); ctx.arc(cx, 0, R, 0, TAU); }, 0.22, 4);
    },
  };

  const DAGGER = {
    // A  Kris: a wavy blade, dark steel with a bright edge and a small curved guard
    A(L, hot) {
      const e = L * 1.18, pts = [[3, -2.4]];
      const N = 6; for (let i = 1; i <= N; i++) pts.push([3 + (e - 3) * i / N * 0.93, (i % 2 ? -3.4 : 3.1) * (1 - i / (N + 1))]);
      pts.push([e + 1, 0]); for (let i = N; i >= 1; i--) pts.push([3 + (e - 3) * i / N * 0.93, (i % 2 ? 3.1 : -3.4) * (1 - i / (N + 1)) + (i % 2 ? 1.2 : -1.2)]);
      const t = () => { ctx.beginPath(); ctx.moveTo(3, -2.4); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); };
      hotGlow(t, hot); cyanEdge(t, 0.3, 5);
      t(); const g = ctx.createLinearGradient(0, -4, e, 4); g.addColorStop(0, '#3a4766'); g.addColorStop(1, '#c9d6ee'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
      ctx.strokeStyle = 'rgba(210,245,255,0.8)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(e - 3, 0); ctx.stroke();
      ctx.strokeStyle = OL(); ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(2, -5.5); ctx.quadraticCurveTo(4.5, 0, 2, 5.5); ctx.stroke(); ctx.strokeStyle = '#8fa0c4'; ctx.lineWidth = 2.4; ctx.stroke();
      haft(-6, 1, '#27304a', '#8fa0c4', 2, 3);
    },
    // B  Fang: a single-edged blade curved like a claw, the bright edge on the inside of the curve, a ring pommel
    B(L, hot) {
      const e = L * 1.2;
      const t = () => { ctx.beginPath(); ctx.moveTo(3, -2.8); ctx.quadraticCurveTo(e * 0.62, -4.6, e + 1, 5.5); ctx.quadraticCurveTo(e * 0.5, 0.2, 3, 2.6); ctx.closePath(); };
      hotGlow(t, hot); cyanEdge(t, 0.3, 5);
      t(); const g = ctx.createLinearGradient(0, -4, e, 6); g.addColorStop(0, '#303b58'); g.addColorStop(1, '#b8c6e2'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
      ctx.strokeStyle = 'rgba(215,248,255,0.9)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(4, 2.2); ctx.quadraticCurveTo(e * 0.5, 0.1, e, 5.2); ctx.stroke();
      haft(-5, 3.5, '#2a3350', '#7c8cb0', 3, 3.4);
      circlePath(ctx, -8.4, 0, 2.8); ctx.lineWidth = 1.4; ctx.strokeStyle = OL(); ctx.stroke(); circlePath(ctx, -8.4, 0, 2.2); ctx.strokeStyle = '#c9d6ee'; ctx.lineWidth = 1; ctx.stroke();   // the ring
    },
    // C  Shard: a long thin glassy triangle with no guard, a ribbon trailing from the pommel
    C(L, hot) {
      const e = L * 1.32;
      const t = polyP([[2, -3.8], [e + 3, 0], [2, 3.8]]);
      hotGlow(t, hot); cyanEdge(t, 0.34, 5);
      t(); const g = ctx.createLinearGradient(0, 0, e, 0); g.addColorStop(0, '#6f86b8'); g.addColorStop(1, '#f2fbff'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(e - 2, 0); ctx.stroke();
      haft(-5, 2, '#27304a', '#8fa0c4', 2, 3);
      const w = Math.sin(AT * 7) * 2;   // a ribbon off the pommel (it follows the stroke)
      ctx.beginPath(); ctx.moveTo(-7, -1); ctx.bezierCurveTo(-13, -2 + w, -17, 3 - w, -24, 1 + w); ctx.lineTo(-23, 3.4 + w); ctx.bezierCurveTo(-17, 5 - w, -13, 1 - w, -7, 1.4); ctx.closePath();
      ctx.fillStyle = 'rgba(120,200,255,0.85)'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke();
    },
  };

  drawSideSword = function (hx, hy, th, L, k = 1) {
    const v = G.variant, O = WL.opt, T = v === 'maul' ? MAUL : v === 'rogue' ? DAGGER : null;
    if (O === 'T' || !T || !T[O]) return ORIG_SWORD(hx, hy, th, L, k);
    const hot = SWORD_HOT; SWORD_HOT = 0;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(th); ctx.scale(k, 1);
    T[O](L, hot);
    ctx.restore();
  };

  // ----------------------------------------------------------------------------------------------------------------- weapon art: the three bows
  // local frame: the drawing hand at the origin (where the string sits at rest in the game), +x along the aim, +/-y the limbs. `up` = the screen-upper side (-1 aiming right, +1 aiming left).
  // The game's bow: tips at (0, +/-14.7), belly 8.5 ahead of the hand. Options keep the hand on the string line (that is the current skeleton) and vary the shape.
  const BOW = {
    bow: {
      A: { h: 19, bx: 10, p: 2.0, rc: 5, w: 3.2, grip: 5, f: 1.35, name: 'Recurve' },
      B: { h: 25, bx: 7, p: 2.4, rc: 0, w: 2.6, grip: 7, pegs: true, f: 1.75, name: 'Longbow' },
      C: { h: 16, bx: 12, p: 1.7, rc: 3, w: 4.4, grip: 0, bone: true, gem: true, f: 1.3, name: 'Horn bow' },
    },
    volley: {
      A: { h: 19, bx: 10, p: 2.0, rc: 5, w: 3.2, grip: 5, bundle: true, f: 1.35, name: 'Bundled shafts' },
      B: { h: 22, bx: 8, p: 2.2, rc: 1, w: 3, grip: 5, hooks: true, f: 1.5, name: 'Hooked tips' },
      C: { h: 17, bx: 12, p: 1.8, rc: 3, w: 4, grip: 0, bone: true, reel: true, f: 1.35, name: 'Cord reel' },
    },
    rain: {
      A: { h: 24, bx: 7, p: 2.3, rc: 0, w: 2.7, grip: 6, gemBlue: true, pennants: true, f: 1.7, name: 'Sky bow' },
      B: { h: 21, bx: 5, p: 1.6, rc: -6, w: 3, grip: 5, pale: true, f: 1.4, name: 'Crescent' },
      C: { h: 20, bx: 10, p: 2.0, rc: 4, w: 3.2, grip: 5, charms: true, f: 1.4, name: 'Charm bow' },
    },
  };
  function limbPts(S, side) {   // belly -> tip for one limb; side = +1 / -1
    const out = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14, x = S.bx * (1 - Math.pow(u, S.p)) - S.rc * Math.pow(Math.max(0, (u - 0.62) / 0.38), 2) * (1); out.push([x - (S.rc ? 0 : 0), side * S.h * u, u]); }
    return out;
  }
  function bowOpt(p, x, y, S) {
    const a = p.aim, b = p.bow || { charging: false, t: 0 }, W = bowCfg();
    const k = b.charging ? clamp(b.t / W.chargeTime, 0, 1) : 0, full = k >= 1;
    const m = playerMuzzle(), c = Math.cos(a), s = Math.sin(a), up = c >= 0 ? -1 : 1;
    const hx = m ? x + m.x : x + c * (p.r + 2 + 8.5), hy = m ? y + m.y : y + s * (p.r + 2 + 8.5);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (b.charging) {   // the charge ring round the wraith (as the game)
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = full ? `rgba(220,255,255,${0.7 + 0.3 * Math.sin(AT * 20)})` : 'rgba(95,243,255,0.55)'; ctx.lineWidth = full ? 3 : 2;
      ctx.beginPath(); ctx.arc(x, y, p.r + 12, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    }
    ctx.translate(hx, hy); ctx.rotate(a); ctx.scale(S.f || 1, S.f || 1);
    const U = limbPts(S, -1), D = limbPts(S, 1), tipU = U[U.length - 1], tipD = D[D.length - 1], sr = tipU[0];
    const limbCol = S.pale ? '#d6efff' : '#bfe9f7';
    const trace = pts => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); };
    const whole = U.slice().reverse().concat(D.slice(1));
    // pennants / charms hang in the world, not along the bow (drawn first: behind the limbs)
    if (S.pennants) for (const q of [tipU, tipD]) { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-a); const w = Math.sin(AT * 6 + q[1]) * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-5, 1 + w, -9, -1 - w, -14, 2 + w); ctx.lineTo(-13, 4 + w); ctx.bezierCurveTo(-8, 2 - w, -4, 3 + w, 0, 2); ctx.closePath(); ctx.fillStyle = 'rgba(120,200,255,0.9)'; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = OL(); ctx.stroke(); ctx.restore(); }
    trace(whole); ctx.strokeStyle = OL(); ctx.lineWidth = S.w + 2.4; ctx.stroke(); ctx.strokeStyle = limbCol; ctx.lineWidth = S.w; ctx.stroke();
    if (S.bone) for (const L of [U, D]) { trace(L.filter(q => q[2] > 0.72)); ctx.strokeStyle = '#f4ecd2'; ctx.lineWidth = S.w; ctx.stroke(); }
    if (S.pale) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; trace(whole); ctx.strokeStyle = 'rgba(120,210,255,0.28)'; ctx.lineWidth = S.w + 3; ctx.stroke(); ctx.restore(); }
    if (S.grip) { ctx.strokeStyle = OL(); ctx.lineWidth = S.w + 3.6; ctx.beginPath(); ctx.moveTo(S.bx, -S.grip); ctx.lineTo(S.bx, S.grip); ctx.stroke(); ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = S.w + 1.4; ctx.stroke();
      ctx.strokeStyle = '#c08a5c'; ctx.lineWidth = 0.9; for (let g = -S.grip + 1.5; g < S.grip; g += 2.6) { ctx.beginPath(); ctx.moveTo(S.bx - 1.8, g); ctx.lineTo(S.bx + 1.8, g + 1); ctx.stroke(); } }
    if (S.pegs) for (const q of [tipU, tipD]) { circlePath(ctx, q[0], q[1], 1.8); ctx.fillStyle = '#e0bf7d'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke(); }
    if (S.gem) { circlePath(ctx, S.bx, 0, 2.3); ctx.fillStyle = '#5ff3ff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(S.bx, 0, 8, '95,243,255', 0.45); ctx.restore(); }
    if (S.gemBlue) { ctx.beginPath(); ctx.moveTo(S.bx + 3, 0); ctx.quadraticCurveTo(S.bx, -3.4, S.bx - 2.4, 0); ctx.quadraticCurveTo(S.bx, 3.4, S.bx + 3, 0); ctx.closePath(); ctx.fillStyle = '#7ccdff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(S.bx, 0, 9, '110,200,255', 0.5); ctx.restore(); }
    if (S.hooks) for (const q of [tipU, tipD]) { const d = q[1] < 0 ? -1 : 1; ctx.beginPath(); ctx.moveTo(q[0] - 1, q[1]); ctx.lineTo(q[0] + 4, q[1] + d * 3); ctx.lineTo(q[0] + 1, q[1] + d * 7.5); ctx.lineTo(q[0] - 3, q[1] + d * 3.6); ctx.closePath(); ctx.fillStyle = '#e9eef6'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke(); }
    if (S.bundle) {   // three shafts strapped beside the grip, heads forward, fletching behind
      for (let i = 0; i < 3; i++) { const yy = up * (4.2 + i * 2.2), x0 = S.bx - 11 - i * 1.5, x1 = S.bx + 9 + (i === 1 ? 2 : 0);
        ctx.strokeStyle = OL(); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke(); ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x1 + 3.4, yy); ctx.lineTo(x1 - 0.6, yy - 2); ctx.lineTo(x1 - 0.6, yy + 2); ctx.closePath(); ctx.fillStyle = '#dbe6f6'; ctx.fill();
        ctx.strokeStyle = '#5ff3ff'; ctx.lineWidth = 1.1; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x0 + 3, yy); ctx.lineTo(x0 - 1.4, yy + 2.2 * sg); ctx.stroke(); } }
      ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(S.bx - 2, up * 3); ctx.lineTo(S.bx - 2, up * 10.6); ctx.stroke();   // the strap
    }
    if (S.reel) {   // a spool on the grip with a cyan cord running back
      const ry = up * 6.4; circlePath(ctx, S.bx - 1, ry, 4.1); ctx.fillStyle = '#7d8cab'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
      circlePath(ctx, S.bx - 1, ry, 2.2); ctx.fillStyle = '#16213c'; ctx.fill(); circlePath(ctx, S.bx - 1, ry, 1); ctx.fillStyle = '#5ff3ff'; ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(95,243,255,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(S.bx - 4, ry + up * 2); ctx.quadraticCurveTo(S.bx - 12, ry + up * 6, S.bx - 20, ry + up * 3 + Math.sin(AT * 5) * 1.5); ctx.stroke(); ctx.restore();
    }
    if (S.charms) for (const [i, f] of [[0.35, 7], [0.58, 10], [0.8, 6]].entries()) {   // droplets hanging from the lower limb (in the world: they hang straight down)
      const q = D[Math.round(f[0] * 14)]; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-a); ctx.translate(0, 0); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 2.5); ctx.strokeStyle = '#c9d6ee'; ctx.lineWidth = 0.9; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 2.5); ctx.quadraticCurveTo(3, 7, 0, f[1] * 0.9 + 2.5); ctx.quadraticCurveTo(-3, 7, 0, 2.5); ctx.closePath(); ctx.fillStyle = '#7ccdff'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke(); ctx.restore(); }
    // the string and the nock, as the game: at rest the nock is 3 behind the tips' line, a draw pulls it back 10 more
    const nx = sr - 3 - 10 * k;
    ctx.strokeStyle = 'rgba(240,255,255,0.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tipU[0], tipU[1]); ctx.lineTo(nx, 0); ctx.lineTo(tipD[0], tipD[1]); ctx.stroke();
    if (b.charging) {
      const ax = S.bx + 8; ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nx, 0); ctx.lineTo(ax, 0); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ax, 0, 6 + 12 * k, '160,250,255', 0.4 + 0.5 * k); ctx.restore();
    }
    circlePath(ctx, nx, 0, 3); ctx.fillStyle = '#d4f7ff'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.restore();
  }
  drawBow = function (p, x, y) {
    const O = WL.opt, S = BOW[G.variant || 'bow'] && BOW[G.variant || 'bow'][O];
    if (O === 'T' || !S) return ORIG_BOW(p, x, y);
    bowOpt(p, x, y, S);
  };

  // ----------------------------------------------------------------------------------------------------------------- scenes from the real simulation
  function base(w, v, px = 640, py = 400) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = px; p.y = p.py = py; p.vx = p.vy = 0; p.aim = 0; return p;
  }
  const aimAt = (dx = 360, dy = 0) => () => { Input.mouseX = G.player.x + dx; Input.mouseY = G.player.y + dy; };
  function run(n, keys, aim, pred) {   // n steps holding `keys`; stops at the first step where pred() is true
    for (let i = 0; i < n; i++) {
      Input.down.clear(); keys.forEach(k => Input.down.add(k)); (aim || aimAt())();
      if (i === 0 && keys.includes('Mouse2')) Input.specialAt = G.clock;
      HD.step(1);
      if (pred && pred()) return true;
    }
    return !pred;
  }
  const idle = (n) => run(n, []);
  function crowd(w, v, keys, n, px = 640) {   // a room full of foes around the player: 7 Husks, they walk in; the player holds `keys` for n steps
    const p = base(w, v, px); for (let i = 0; i < 7; i++) HD.spawn('husk'); idle(90);
    G.enemies.forEach((e, i) => { const a = -2.6 + i * 0.95, d = 70 + (i % 3) * 38; e.x = e.px = p.x + Math.cos(a) * d * 1.3 + 40; e.y = e.py = p.y + Math.sin(a) * d * 0.7; });   // a ring round the player
    idle(8);
    run(n, keys); return p;
  }
  const SCENES = {
    maul: [
      { key: 'rest', label: 'Spoczynek', go: () => { base('blade', 'maul'); idle(12); } },
      { key: 'wind', label: 'Zamach: nawinięty za plecy', go: () => { const p = base('blade', 'maul'); run(26, ['Mouse0']); } },
      { key: 'slam', below: 70, dy2: 44, label: 'Cios (slam)', go: () => { const p = base('blade', 'maul'); run(80, ['Mouse0'], null, () => p.maulRec > 0 && p.maulRec < MC().slam.recovery * 0.6); } },
      { key: 'quake', label: 'Special: Quake', go: () => { const p = base('blade', 'maul'); run(40, ['Mouse2'], null, () => p.quake && p.quake.n >= 1); } },
      { key: 'crowd', label: 'W tłumie (7 Husków): zamach', go: () => crowd('blade', 'maul', ['Mouse0'], 24) },
    ],
    rogue: [
      { key: 'rest', label: 'Spoczynek', go: () => { base('blade', 'rogue'); idle(12); } },
      { key: 'slash', label: 'Środek cięcia', go: () => { const p = base('blade', 'rogue'); run(60, ['Mouse0'], null, () => p.atk && p.atk.i === 0 && p.atk.t > 0.07); } },
      { key: 'ambush', label: 'Special: zasadzka (po zniknięciu)', go: () => { const p = base('blade', 'rogue'); run(4, ['Mouse2']); run(30, [], null); run(80, ['Mouse0'], null, () => p.atk && p.critT > 0 && p.atk.t > 0.07); } },
      { key: 'crowd', label: 'W tłumie (7 Husków): cięcie', go: () => crowd('blade', 'rogue', ['Mouse0'], 20) },
    ],
    bow: [
      { key: 'rest', label: 'Spoczynek', go: () => { base('bow', null); idle(12); } },
      { key: 'draw', label: 'Naciąg (w połowie)', go: () => { base('bow', null); run(26, ['Mouse0']); } },
      { key: 'fan', label: 'Special: wachlarz trzech strzał', go: () => { base('bow', null); run(3, ['Mouse2']); idle(3); } },
      { key: 'crowd', label: 'W tłumie (7 Husków): naciąg', go: () => crowd('bow', null, ['Mouse0'], 26) },
    ],
    volley: [
      { key: 'rest', label: 'Spoczynek', go: () => { base('bow', 'volley', 1040); idle(12); } },
      { key: 'shot', label: 'Szybki strzał (bez naciągu)', go: () => { base('bow', 'volley', 1040); run(90, ['Mouse0'], null, () => G.arrows.length > 0 && G.arrows[G.arrows.length - 1].age >= 0.04); } },
      { key: 'recall', label: 'Special: przywołanie strzał', go: () => { base('bow', 'volley', 1040); run(130, ['Mouse0']); idle(25); run(3, ['Mouse2']); idle(3); } },
      { key: 'crowd', label: 'W tłumie (7 Husków): strzał', go: () => crowd('bow', 'volley', ['Mouse0'], 14, 1040) },
    ],
    rain: [
      { key: 'rest', label: 'Spoczynek', go: () => { base('bow', 'rain'); idle(12); } },
      { key: 'draw', label: 'Naciąg (w połowie)', go: () => { base('bow', 'rain'); run(26, ['Mouse0']); } },
      { key: 'rain', label: 'Special: znak deszczu', go: () => { base('bow', 'rain'); run(3, ['Mouse2'], aimAt(110, 0)); run(8, [], aimAt(110, 0)); } },
      { key: 'crowd', label: 'W tłumie (7 Husków): naciąg', go: () => crowd('bow', 'rain', ['Mouse0'], 26) },
    ],
  };
  const PAGES = [
    { id: 'maul', name: 'Maul' }, { id: 'rogue', name: 'Shade' }, { id: 'bow', name: 'Bow' }, { id: 'volley', name: 'Volley' }, { id: 'rain', name: 'Downpour' },
  ];
  const OPT_IDS = ['T', 'A', 'B', 'C'];

  // ----------------------------------------------------------------------------------------------------------------- capture: the real world, rendered with the game's drawWorld, cropped
  const CAP = {};   // `${page}|${zoom}` -> { rows: [{ key, label, tag169, cells: { T, A, B, C } }] }
  function crop(win, zoom) {
    const S = View.scale * View.dpr * zoom, cv = canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(S, 0, 0, S, -win.x0 * S, -win.y0 * S);
    ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
    ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
    drawWorld(1);
    ctx.restore();
    const o = document.createElement('canvas'); o.width = Math.round(win.w * S); o.height = Math.round(win.h * S);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }
  const TOP = 96, cellH = page => Math.min(CELL.h, Math.floor((684 - TOP) / SCENES[page].length) - 18);
  function capture(page, zoom) {
    const id = page + '|' + zoom; if (CAP[id]) return CAP[id];
    for (const k of Object.keys(CAP)) delete CAP[k];   // keep one page in memory: many big canvases get dropped by real browsers
    const res = { rows: [] }, savedAT = AT; AT = 1.7;   // one frozen clock for every option (sway, blink, motes)
    for (const sc of SCENES[page]) {
      sc.go();
      const p = G.player, cx = p.x, cy = p.y;
      const Hc = cellH(page), below = sc.below || 40, win = zoom === 1 ? { x0: cx - 95, y0: cy - (Hc - below), w: CELL.w, h: Hc } : { x0: cx - 42, y0: cy - Hc / 2 + 8 + (sc.dy2 || 0), w: CELL.w / 2, h: Hc / 2 };
      let behind = false;
      if (G.weapon === 'blade') { const P = bladeSidePose(p); behind = bladeSideGeom(P, p.r).behind; }
      const row = { key: sc.key, label: sc.label, behind, cells: {} };
      for (const o of OPT_IDS) { WL.opt = o; row.cells[o] = crop(win, zoom); }
      WL.opt = 'T'; res.rows.push(row);
    }
    AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true;
    return (CAP[id] = res);
  }
  window.__WL = { WL, CAP, capture, SCENES };

  // ----------------------------------------------------------------------------------------------------------------- page
  const HIT = [];
  let pending = null;
  function need(page, zoom) {   // captures run between frames, never inside render(): there the letterbox clip and transform would cut the crops
    const key = page + '|' + zoom; if (pending === key) return; pending = key; WL.err = '';
    setTimeout(() => { try { capture(page, zoom); } catch (e) { WL.err = String(e && e.message || e); console.error(e); } pending = null; }, 30);
  }
  const btn = (id, label, x, y, w, h, on, size = 13) => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? 'rgba(255,224,138,0.22)' : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    text(label, x + w / 2, y + h / 2 + size * 0.36, size, on ? '#ffe08a' : '#dfe6f2', 'center', '800');
  };
  const COL_X = [24, 330, 636, 942], COLW = 300;
  const NOTES = {
    maul: { names: { A: 'Sledge', B: 'Hammer + pick', C: 'Ball' }, ask: [
      'A Sledge: blok, najczytelniejszy młot (głowica ok. 20 px), czyta się też w tłumie. B Hammer + pick: ładny, ale dziób to 2-3 px, przy 1:1 zlewa się z A.',
      'C Ball: najmniej podobny do miecza, ale czyta się jak buława, nie młot. Wszystkie: zamach nadal za ciałem (#169), Quake bez uderzenia w ziemię (HD-060).' ],
      line: 'Maul: głowica dodaje ok. 10 px do długości gry (1,25 × miecz), tylko wizualnie; zasięg i hitbox bez zmian. Wymaga HD-060: dwie ręce na drzewcu w zamachu, uderzenie w Quake.' },
    rogue: { names: { A: 'Kris', B: 'Fang', C: 'Shard' }, ask: [
      'Chwyt (dwa sztylety, ręce na zmianę) jest już zbudowany (decyzja 020, B); tu tylko kształt ostrza. A Kris: fala ginie przy 1:1, czyta się jak piła. B Fang: najlepsza sylwetka.',
      'C Shard: najdłuższy i najjaśniejszy (1,3 × długości gry). W tłumie wszystkie cztery są nie do odróżnienia: tożsamość Shade’a nie przeżyje w samej broni.' ],
      line: 'Special = zniknięcie: figura i broń są wtedy półprzezroczyste, więc klatka pokazuje zasadzkę po zniknięciu (okno krytyków, złota poświata). Druga ręka jest tylko tu i u Maula.' },
    bow: { names: { A: 'Recurve', B: 'Longbow', C: 'Horn bow' }, ask: [
      'Łuk w grze ma ok. 30 px i NIE dostaje skali postaci ×1,27 (miecz dostaje), dlatego różnice A/B/C były niewidoczne: opcje są powiększone ×1,3-1,75 (to zmiana skali, nie tylko kształtu).',
      'A Recurve ×1,35: czytelny, ale bliski dzisiejszemu. B Longbow ×1,75: jedyny odrębny w tłumie, ale zasłania postać. C Horn bow ×1,3: kość i klejnot, drobiazg przy 1:1.' ],
      line: 'Dziś ręka trzyma cięciwę, nie rękojeść łuku (skutek obecnego szkieletu, HD-060); druga ręka (naciągająca) nie istnieje: naciąg to tylko punkt cięciwy.' },
    volley: { names: { A: 'Bundled shafts', B: 'Hooked tips', C: 'Cord reel' }, ask: [
      'Volley: strzały zostają w ziemi, RMB je przywołuje. A Bundled shafts: trzy strzały przy łuku, czytelne w spoczynku, giną w tłumie. B Hooked tips i C Cord reel: detal 2-3 px, przy 1:1 niewidoczny.',
      'Special (przywołanie) to cyjanowa linia na pół planszy: wygląd łuku nic tu nie zmienia, tożsamość musi dać efekt, nie broń.' ],
      line: 'Strzelec stoi przy prawej ścianie, żeby strzały zostały w kadrze. Ta sama uwaga o ręce i skali łuku co przy Bow.' },
    rain: { names: { A: 'Sky bow', B: 'Crescent', C: 'Charm bow' }, ask: [
      'Downpour: A Sky bow ×1,7 (niebieski klejnot, proporczyki): najbardziej odrębny, ale największy. B Crescent: cienki, zlewa się z Bow. C Charm bow: krople 3-4 px, nieczytelne przy 1:1.',
      'Ryzyko dla klasy: niebieskie akcenty (A, B, C) leżą blisko koloru klasy Duelist (lodowa biel / stalowy błękit); Ranger to seafoam (019). Special = okrąg na ziemi: łuk go nie wspiera.' ],
      line: 'Znak deszczu ustawiony 110 px przed strzelcem, żeby okrąg był w kadrze (w grze do 380 px).' },
  };
  const OLD = [
    '019 (2026-10-31): klasa = paleta (Steel / Sage / Ink), wariant = własny element; długoterminowo każdy wariant dostaje CAŁY własny wygląd, nie jeden element.',
    '019 (2026-11-01): karta huba B2 z mniejszym znakiem, Duelist D1, ręce A3. Zbudowane w 0.97.81 (16u_art_look.js). Broń zostawiono dzisiejszą („broń = poziom sylwetki”).',
    '020 pkt 1 (2026-11-01): Shade, dwa sztylety B (ręce na zmianę); chwyt odwrócony wraca w drugiej rundzie, bez skręconych rąk. Ta makieta zmienia tylko kształt ostrza.',
    '020 / HD-057: Maul, Quake B (linia pęknięcia + podgląd celu), zbudowane w 0.97.79. Wygląd Maula nadal jak dłuższy miecz: KNOWN_ISSUES #170.',
    'KNOWN_ISSUES #169: broń raz w bliższej, raz w dalszej ręce (ostrze za ciałem, gdy wskazuje do tyłu), ramiona za grube: HD-060. Przy takim zamachu klatka ma znacznik ⚠.',
    'Zasady z 019: czytelność w tłumie i przy 1:1 ważniejsza niż detal; klasę czyta się po palecie i poświacie (Steel / Seafoam / Violet), nie po broni.',
    'Poza makietą: Blade, Bow base jest tu tylko jako punkt odniesienia; Staff, Glyphs i Binder (laski) nie weszły do pierwszej rundy.',
  ];
  function pageVariant(id) {
    const cap = CAP[id + '|' + WL.zoom];
    if (!cap) { need(id, WL.zoom); text(WL.err ? 'Błąd renderowania: ' + WL.err : 'Renderowanie klatek z gry…', 24, 120, 18, WL.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); return; }
    const nrows = cap.rows.length, top = TOP, Hc = cellH(id), rowH = Hc + 18;
    const N = NOTES[id] || {};
    OPT_IDS.forEach((o, i) => {
      const on = WL.pick[id] === o, x = COL_X[i];
      btn('pick|' + id + '|' + o, (o === 'T' ? 'Dziś' : o) + (N.names && N.names[o] ? '   ' + N.names[o] : '') + (on ? '   ✓ wybrane' : ''), x, 64, COLW, 24, on, 13);
    });
    cap.rows.forEach((row, r) => {
      const y = top + r * rowH;
      OPT_IDS.forEach((o, i) => {
        const x = COL_X[i];
        ctx.drawImage(row.cells[o], x, y + 16, COLW, Hc);
        ctx.strokeStyle = WL.pick[id] === o ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 16.5, COLW - 1, Hc - 1);
      });
      text(row.label + (row.behind ? '     ⚠ #169: broń za ciałem (czyta się jak dalsza ręka)' : ''), COL_X[0], y + 12, 12, row.behind ? '#ffb27a' : '#c9d3e6', 'left', '700');
    });
    if (WL.notes && N.line) text(N.line, 24, 710, 12, '#9fb0cc', 'left', '600');
  }
  function pageDecide() {
    text('Wygląd broni dla wariantów — makieta (etap 1)', 24, 98, 22, '#ffffff', 'left', '800');
    text('Same klatki z prawdziwej gry, 1:1, na obecnym szkielecie postaci. Wybierz po jednej opcji na wariant (domyślnie „Dziś”).', 24, 122, 13, '#c9d3e6', 'left', '600');
    PAGES.forEach((pg, i) => {
      const y = 150 + i * 96, N = NOTES[pg.id] || {};
      text(pg.name, 24, y + 14, 17, '#ffe08a', 'left', '800');
      OPT_IDS.forEach((o, j) => btn('pick|' + pg.id + '|' + o, (o === 'T' ? 'Dziś' : o) + (N.names && N.names[o] ? ': ' + N.names[o] : ''), 130 + j * 250, y, 240, 22, WL.pick[pg.id] === o, 12));
      (N.ask || []).forEach((l, k) => text(l, 130, y + 42 + k * 16, 12, '#c9d3e6', 'left', '600'));
    });
    const sel = PAGES.map(pg => pg.name + ' ' + (WL.pick[pg.id] === 'T' ? 'dziś' : WL.pick[pg.id])).join(' · ');
    text('Twój wybór: ' + sel, 24, 700, 13, '#ffe08a', 'left', '800');
  }
  function pageOld() {
    text('Wcześniejsze decyzje, których ta makieta dotyka', 24, 98, 20, '#ffffff', 'left', '800');
    OLD.forEach((l, i) => text(l, 24, 130 + i * 22, 13, '#c9d3e6', 'left', '600'));
  }
  render = function (alpha) {
    HIT.length = 0;
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    // tabs
    btn('page|decide', 'Do rozstrzygnięcia', 24, 12, 170, 28, WL.page === 'decide', 13);
    PAGES.forEach((pg, i) => btn('page|' + pg.id, pg.name, 204 + i * 100, 12, 92, 28, WL.page === pg.id, 13));
    btn('zoom', WL.zoom === 1 ? 'Zoom: 1:1' : 'Zoom: 2×', 720, 12, 110, 28, WL.zoom === 2, 13);
    btn('old', 'Wcześniejsze decyzje', 840, 12, 170, 28, WL.page === 'old', 13);
    btn('notes', WL.notes ? 'Notatki: tak' : 'Notatki: nie', 1020, 12, 120, 28, false, 13);
    if (WL.page === 'decide') pageDecide(); else if (WL.page === 'old') pageOld(); else pageVariant(WL.page);
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') WL.page = a; else if (k === 'zoom') WL.zoom = WL.zoom === 1 ? 2 : 1; else if (k === 'old') WL.page = WL.page === 'old' ? 'decide' : 'old'; else if (k === 'notes') WL.notes = !WL.notes; else if (k === 'pick') WL.pick[a] = b;
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    const i = PAGES.findIndex(pg => pg.id === WL.page);
    if (e.code === 'ArrowRight') WL.page = i < 0 ? PAGES[0].id : PAGES[Math.min(PAGES.length - 1, i + 1)].id;
    else if (e.code === 'ArrowLeft') WL.page = i <= 0 ? 'decide' : PAGES[i - 1].id;
    else if (e.code === 'KeyZ') WL.zoom = WL.zoom === 1 ? 2 : 1; else if (e.code === 'KeyN') WL.notes = !WL.notes;
    else if (/^Digit[0-5]$/.test(e.code)) WL.page = e.code === 'Digit0' ? 'decide' : PAGES[+e.code[5] - 1].id;
  });
  HD.setManual(true); G.state = 'title';
})();
