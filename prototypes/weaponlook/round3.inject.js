// ROUND 3 (last): P = Maciej's round-1 pick again (he kept R1 in round 2); D / E / F = believable weapons in the game's own drawing grammar, same size envelope.
// ROUND 2 of the mockup (HD-019, 2026-11-01): P = Maciej's round-1 pick, D / E / F = new options. Round 1 below, unchanged except where marked R2.
// Mockup (HD-019, stage 1 of decision "mockup -> prototype -> build", 2026-11-01): the look of the weapon variants. STILL FRAMES ONLY, nothing moves.
// python prototypes/game-proto.py prototypes/weaponlook.inject.js <out.html>   (the real game: its own drawing code, sizes 1:1: letterbox + devicePixelRatio)
// Frames are the real game: a scene is set up in the simulation (rest / mid-swing or mid-draw / the Special), then the WORLD is rendered with the game's
// own drawWorld into an off-screen crop and shown still. Options A / B / C only replace the weapon art (drawSideSword for the Maul and Shade, drawBow for the
// three bows) and keep the game's skeleton (hand, arm, pose, `behind` rule), so what you see is what the CURRENT skeleton can carry. Anything that would need
// a different hand / pose / second arm is flagged "wymaga HD-060" on the page. Gameplay numbers are untouched (lengths are visual only).
// Toolbar and notes are Polish (Maciej's tool); everything drawn in the game is English.
(() => {
  // ----------------------------------------------------------------------------------------------------------------- state
  const WL = { opt: 'P', zoom: 1, page: 'decide', pick: { maul: 'P', rogue: 'P', bow: 'P', volley: 'P', rain: 'P' }, notes: true, old: false };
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


  // ---- R2 options -----------------------------------------------------------------------------------------------------------------
  MAUL.P = MAUL.A;   // round 1 pick: Sledge
  // D  Anvil: a face on top, a waist, a base plate and a long horn: reads as "a smith's tool", wider than any head in round 1
  MAUL.D = function (L) {
    const e = L * 0.86; haft(-6, e - 2);
    const body = polyP([[e - 10, -9], [e - 3, -5.5], [e + 1, -5.5], [e + 1, -13], [e + 11, -13], [e + 11, 13], [e + 1, 13], [e + 1, 5.5], [e - 3, 5.5], [e - 10, 9]]);
    const horn = polyP([[e + 1, 10], [e + 11, 10], [e + 7, 24]]);
    horn(); ctx.fillStyle = steel(e, e + 11, '#cfd8e8', '#566480'); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
    body(); ctx.fillStyle = steel(e - 10, e + 11); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(e + 9.4, -12, 1.6, 24);
    ctx.fillStyle = 'rgba(30,40,70,0.3)'; ctx.fillRect(e - 9, 3, 11, 5);
    cyanEdge(body, 0.2, 4);
  };
  // E  Beam: a long iron-banded log across the haft (a "T"), the widest silhouette of the set
  MAUL.E = function (L) {
    const e = L * 0.84; haft(-6, e);
    const log = polyP([[e - 5, -17], [e + 9, -17], [e + 9, 17], [e - 5, 17]]);
    log(); const g = ctx.createLinearGradient(e - 5, 0, e + 9, 0); g.addColorStop(0, '#b7c3d9'); g.addColorStop(0.5, '#8493b0'); g.addColorStop(1, '#46526e'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = OL(); ctx.stroke();
    for (const yy of [-12, 12]) { ctx.fillStyle = '#e4eaf4'; ctx.fillRect(e - 5.6, yy - 1.8, 15.2, 3.6); ctx.strokeStyle = OL(); ctx.lineWidth = 0.9; ctx.strokeRect(e - 5.6, yy - 1.8, 15.2, 3.6); }   // end hoops
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(e + 7.4, -15.5, 1.4, 31);
    cyanEdge(log, 0.2, 4);
  };
  // F  Cog: a toothed iron wheel (round like the Ball, but flat-toothed: the teeth are the silhouette)
  MAUL.F = function (L) {
    const e = L * 0.84, cx = e + 4, R = 9.5, T = 8; haft(-6, e);
    ctx.beginPath(); for (let i = 0; i < T * 2; i++) { const a = i / (T * 2) * TAU, r = i % 2 ? R : R + 4.6, a1 = a - 0.1, a2 = a + 0.1; if (i % 2 === 0) { ctx.lineTo(cx + Math.cos(a1) * r, Math.sin(a1) * r); ctx.lineTo(cx + Math.cos(a2) * r, Math.sin(a2) * r); } else { ctx.lineTo(cx + Math.cos(a - 0.14) * r, Math.sin(a - 0.14) * r); ctx.lineTo(cx + Math.cos(a + 0.14) * r, Math.sin(a + 0.14) * r); } } ctx.closePath();
    const g = ctx.createRadialGradient(cx - 3, -4, 1.5, cx, 0, R + 4); g.addColorStop(0, '#f3f7fc'); g.addColorStop(0.6, '#8e9bb7'); g.addColorStop(1, '#38435f'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
    circlePath(ctx, cx, 0, 4.2); ctx.fillStyle = '#1b2440'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke(); circlePath(ctx, cx, 0, 1.6); ctx.fillStyle = '#5ff3ff'; ctx.fill();
  };

  DAGGER.P = DAGGER.C;   // round 1 pick: Shard (a thin long triangle)
  // D  Claw: a deep crescent, a hooked tip and a finger ring (a karambit): the curve is the silhouette
  DAGGER.D = function (L, hot) {
    const e = L * 1.05;
    const t = () => { ctx.beginPath(); ctx.moveTo(3, -4); ctx.quadraticCurveTo(e * 0.7, -10, e + 2, 12); ctx.quadraticCurveTo(e * 0.58, -1.5, 3, 4.2); ctx.closePath(); };
    hotGlow(t, hot); cyanEdge(t, 0.3, 5);
    t(); const g = ctx.createLinearGradient(0, -6, e, 10); g.addColorStop(0, '#2f3a58'); g.addColorStop(1, '#d4e0f4'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.strokeStyle = 'rgba(225,250,255,0.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(4, 3.4); ctx.quadraticCurveTo(e * 0.58, -1, e + 1, 11); ctx.stroke();
    haft(-5, 3.5, '#2a3350', '#7c8cb0', 2, 3.4);
    circlePath(ctx, -9, 0, 3.8); ctx.lineWidth = 1.6; ctx.strokeStyle = OL(); ctx.stroke(); circlePath(ctx, -9, 0, 3.1); ctx.strokeStyle = '#c9d6ee'; ctx.lineWidth = 1.2; ctx.stroke();
  };
  // E  Leaf: a short broad willow-leaf blade, a bright diamond in the middle (the opposite of a thin point)
  DAGGER.E = function (L, hot) {
    const e = L * 1.0, t = polyP([[2, -2.2], [e * 0.32, -8.2], [e * 0.74, -7], [e + 4, 0], [e * 0.74, 7], [e * 0.32, 8.2], [2, 2.2]]);
    hotGlow(t, hot); cyanEdge(t, 0.3, 5);
    t(); const g = ctx.createLinearGradient(0, 0, e, 0); g.addColorStop(0, '#46537a'); g.addColorStop(1, '#e6f0ff'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
    polyP([[e * 0.3, 0], [e * 0.52, -3.4], [e * 0.74, 0], [e * 0.52, 3.4]])(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    ctx.strokeStyle = OL(); ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1.5, -4.6); ctx.lineTo(1.5, 4.6); ctx.stroke(); ctx.strokeStyle = '#8fa0c4'; ctx.lineWidth = 2.2; ctx.stroke();
    haft(-6, 1, '#27304a', '#8fa0c4', 2, 3);
  };
  // F  Fork: a sai-like blade between two curled prongs (a three-point silhouette)
  DAGGER.F = function (L, hot) {
    const e = L * 1.1, tb = polyP([[3, -2.2], [e + 3, 0], [3, 2.2]]);
    hotGlow(tb, hot); cyanEdge(tb, 0.3, 5);
    for (const sg of [-1, 1]) { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4, sg * 3); ctx.bezierCurveTo(7, sg * 11, e * 0.45, sg * 12, e * 0.66, sg * 5); ctx.strokeStyle = OL(); ctx.lineWidth = 4.4; ctx.stroke(); ctx.strokeStyle = '#aebbd6'; ctx.lineWidth = 2.4; ctx.stroke(); }
    tb(); const g = ctx.createLinearGradient(0, 0, e, 0); g.addColorStop(0, '#46537a'); g.addColorStop(1, '#f2fbff'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.strokeStyle = OL(); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(3, -3.4); ctx.lineTo(3, 3.4); ctx.stroke(); ctx.strokeStyle = '#8fa0c4'; ctx.lineWidth = 2; ctx.stroke();
    haft(-5, 2.5, '#27304a', '#8fa0c4', 2, 3);
  };


  // ---- R3 options: believable weapons, same size envelope as the picked one, the game's own grammar (dark outline, steel gradient, cyan edge light) -----------
  // D  War hammer: a square face on one side, a curved beak on the other, a collar between (the head is as big as the Sledge)
  MAUL.D = function (L) {
    const e = L * 0.9; haft(-6, e);
    const beak = () => { ctx.beginPath(); ctx.moveTo(e - 5, 1.5); ctx.lineTo(e + 6, 1.5); ctx.quadraticCurveTo(e + 9, 6, e + 13, 12.5); ctx.quadraticCurveTo(e + 3, 9.5, e - 5, 5); ctx.closePath(); };
    beak(); ctx.fillStyle = steel(e - 5, e + 13, '#dbe3ee', '#5a6784'); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
    const face = polyP([[e - 6, -12], [e + 7, -12], [e + 7, 1.5], [e - 6, 1.5]]); face(); ctx.fillStyle = steel(e - 6, e + 7); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(e + 5.4, -11, 1.6, 11.5); ctx.fillStyle = 'rgba(30,40,70,0.3)'; ctx.fillRect(e - 6, -3, 13, 4.5);
    ctx.fillStyle = '#9aa7c2'; ctx.fillRect(e - 7.4, -2.2, 3.4, 5.6); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.strokeRect(e - 7.4, -2.2, 3.4, 5.6);   // the collar
    rivet(e - 2, -8); rivet(e - 2, -3.4); cyanEdge(face, 0.2, 4);
  };
  // E  Mallet: a barrel of wood between two iron caps, a leather-wrapped haft (the plainest "tool as a weapon")
  MAUL.E = function (L) {
    const e = L * 0.9; haft(-6, e - 4, '#5a3d2a', '#aab4c6', 0);
    ctx.strokeStyle = 'rgba(205,165,115,0.9)'; ctx.lineWidth = 1; for (let x = 0; x < e - 10; x += 4) { ctx.beginPath(); ctx.moveTo(x, -2.3); ctx.lineTo(x + 2.2, 2.3); ctx.stroke(); }   // leather wrap
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); };
    rr(e - 8, -11, 17, 22, 3); const g = ctx.createLinearGradient(e - 8, 0, e + 9, 0); g.addColorStop(0, '#9a6a44'); g.addColorStop(1, '#4e3322'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,24,14,0.5)'; ctx.lineWidth = 0.8; for (const yy of [-6, -1.5, 3, 7.5]) { ctx.beginPath(); ctx.moveTo(e - 5, yy); ctx.lineTo(e + 6, yy + 0.8); ctx.stroke(); }   // grain
    for (const x0 of [e - 8, e + 4.4]) { rr(x0, -11.4, 4.6, 22.8, 1.6); ctx.fillStyle = steel(x0, x0 + 4.6, '#e4eaf4', '#6c7a97'); ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke(); }   // iron caps
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(e + 7.4, -9.5, 1.2, 19);
    cyanEdge(() => rr(e - 8, -11, 17, 22, 3), 0.18, 4);
  };
  // F  Flanged maul: a chamfered block with raised flanges, steel straps (langets) running down the haft
  MAUL.F = function (L) {
    const e = L * 0.9; haft(-6, e);
    for (const sg of [-1, 1]) { ctx.fillStyle = '#9aa7c2'; ctx.fillRect(e - 26, sg * 2.4 - 0.9, 20, 1.8); ctx.lineWidth = 0.8; ctx.strokeStyle = OL(); ctx.strokeRect(e - 26, sg * 2.4 - 0.9, 20, 1.8); }
    const t = polyP([[e - 8, -8], [e - 5, -11.5], [e + 6, -11.5], [e + 9, -8], [e + 9, 8], [e + 6, 11.5], [e - 5, 11.5], [e - 8, 8]]); t(); ctx.fillStyle = steel(e - 8, e + 9); ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = OL(); ctx.stroke();
    for (const x0 of [e - 3.4, e + 2.2]) { ctx.fillStyle = 'rgba(30,40,70,0.34)'; ctx.fillRect(x0, -10.4, 1.6, 20.8); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x0 + 1.6, -10.4, 1, 20.8); }   // the flanges
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(e + 7.4, -7.4, 1.4, 14.8); rivet(e - 6, -8.4); rivet(e - 6, 8.4);
    cyanEdge(t, 0.2, 4);
  };

  // Shade: three honest daggers, the same blade length as the picked Shard (L x 1.3), the same cyan edge light
  const guardBar = (x, half, thick = 2.4) => { ctx.strokeStyle = OL(); ctx.lineWidth = thick + 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, -half); ctx.lineTo(x, half); ctx.stroke(); ctx.strokeStyle = '#a9b6d2'; ctx.lineWidth = thick; ctx.stroke(); };
  // D  Stiletto: a narrow straight blade with a ridge, a plain cross-guard, a ball pommel
  DAGGER.D = function (L, hot) {
    const e = L * 1.3, t = polyP([[3, -3], [e * 0.86, -2], [e + 3, 0], [e * 0.86, 2], [3, 3]]);
    hotGlow(t, hot); cyanEdge(t, 0.32, 5);
    t(); const g = ctx.createLinearGradient(0, -3, e, 3); g.addColorStop(0, '#5a6a92'); g.addColorStop(1, '#f2fbff'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(e - 1, 0); ctx.stroke();
    guardBar(1.5, 7.2); haft(-6, 0, '#27304a', '#8fa0c4', 2, 3.2);
  };
  // E  Dirk: a broader double-edged blade with a fuller, quillons bowed toward the point
  DAGGER.E = function (L, hot) {
    const e = L * 1.25, t = polyP([[3, -4.2], [e * 0.34, -5.4], [e * 0.8, -3.2], [e + 3, 0], [e * 0.8, 3.2], [e * 0.34, 5.4], [3, 4.2]]);
    hotGlow(t, hot); cyanEdge(t, 0.32, 5);
    t(); const g = ctx.createLinearGradient(0, -5, e, 5); g.addColorStop(0, '#4a5a82'); g.addColorStop(1, '#eaf6ff'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.strokeStyle = 'rgba(30,42,70,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(e * 0.76, 0); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(5, -1.1); ctx.lineTo(e * 0.76, -1.1); ctx.stroke();   // the fuller
    ctx.strokeStyle = OL(); ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4.4, -8); ctx.quadraticCurveTo(-1, 0, 4.4, 8); ctx.stroke(); ctx.strokeStyle = '#a9b6d2'; ctx.lineWidth = 2.4; ctx.stroke();
    haft(-6, 0, '#27304a', '#8fa0c4', 3, 3.2);
  };
  // F  Seax: a single-edged broad blade, straight spine, clipped point, an oval guard
  DAGGER.F = function (L, hot) {
    const e = L * 1.2, t = () => { ctx.beginPath(); ctx.moveTo(3, -3); ctx.lineTo(e * 0.82, -3.2); ctx.lineTo(e + 3, 0.6); ctx.quadraticCurveTo(e * 0.62, 7.4, 3, 4); ctx.closePath(); };
    hotGlow(t, hot); cyanEdge(t, 0.32, 5);
    t(); const g = ctx.createLinearGradient(0, -3, e, 6); g.addColorStop(0, '#46557c'); g.addColorStop(1, '#eef8ff'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.strokeStyle = 'rgba(30,42,70,0.45)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(5, -1.2); ctx.lineTo(e * 0.8, -1.4); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,252,255,0.9)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(5, 3.3); ctx.quadraticCurveTo(e * 0.6, 6.3, e + 2, 1.1); ctx.stroke();   // the bright edge
    ctx.beginPath(); ctx.ellipse(2, 0.4, 2.4, 6, 0, 0, TAU); ctx.fillStyle = '#a9b6d2'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
    haft(-6, 0, '#27304a', '#8fa0c4', 2, 3.2);
  };

  drawSideSword = function (hx, hy, th, L, k = 1) {
    const v = G.variant, O = WL.opt, T = v === 'maul' ? MAUL : v === 'rogue' ? DAGGER : null;
    if (!T || !T[O]) return ORIG_SWORD(hx, hy, th, L, k);
    const hot = SWORD_HOT; SWORD_HOT = 0;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(th); ctx.scale(k, 1);
    T[O](L, hot);
    ctx.restore();
  };

  // ----------------------------------------------------------------------------------------------------------------- weapon art: the three bows
  // local frame: the drawing hand at the origin (where the string sits at rest in the game), +x along the aim, +/-y the limbs. `up` = the screen-upper side (-1 aiming right, +1 aiming left).
  // The game's bow: tips at (0, +/-14.7), belly 8.5 ahead of the hand. Options keep the hand on the string line (that is the current skeleton) and vary the shape.
  const BF = 1.4;   // R2: ONE scale for every bow of the round (R1 had x1.3 / x1.35 / x1.7, which made options differ by size, not shape)
  const BOW = {
    bow: {
      P: { h: 19, bx: 10, p: 2.0, rc: 5, w: 3.2, grip: 5, f: BF },
      D: { h: 20, bx: 9, p: 2.0, rc: 4, w: 3, grip: 5, leaf: 6.2, col: '#c6f0dc', f: BF },
      E: { h: 19, bx: 9, p: 2.0, rc: 4, w: 3, grip: 5, spikes: 12, col: '#e9eef6', f: BF },
      F: { h: 19, bx: 9, p: 2.0, rc: 3, w: 3, grip: 5, fork: 10, col: '#c6f0dc', f: BF },
    },
    volley: {
      P: { h: 17, bx: 12, p: 1.8, rc: 3, w: 4, grip: 0, bone: true, reel: true, f: BF },
      D: { h: 18, bx: 10, p: 1.9, rc: 4, w: 3.2, grip: 5, tail: true, f: BF },
      E: { h: 18, bx: 10, p: 1.9, rc: 4, w: 3.2, grip: 5, winch: true, f: BF },
      F: { h: 18, bx: 10, p: 1.9, rc: 4, w: 3.2, grip: 5, harpoon: true, f: BF },
    },
    rain: {
      P: { h: 24, bx: 7, p: 2.3, rc: 0, w: 2.7, grip: 6, gemBlue: true, pennants: true, f: BF },
      D: { h: 20, bx: 9, p: 2.0, rc: 3, w: 3, grip: 5, cloud: true, col: '#dff3f0', f: BF },
      E: { h: 20, bx: 9, p: 2.0, rc: 3, w: 3, grip: 5, chimes: true, col: '#c6f0dc', f: BF },
      F: { h: 20, bx: 8, p: 2.2, rc: 1, w: 2.6, grip: 0, totem: true, col: '#c6f0dc', f: BF },
    },
  };
  // Bows: the same height and thickness as the picked one (about 40 px at x1.4), one scale, the game's own cyan-white limbs; the differences are real bow anatomy
  BOW.bow.D = { h: 19, bx: 10, p: 2.0, rc: 5, w: 3.2, grip: 5, nocks: true, f: BF };                                     // recurve with horn nocks (R2's E, rounded)
  BOW.bow.E = { h: 21, bx: 8, p: 2.5, rc: 0, w: 2.8, grip: 7, wrap: true, nocks: true, f: BF };                          // longbow: a plain D curve, wrapped grip, horn nocks
  BOW.bow.F = { h: 19, bx: 9, p: 2.0, rc: 8, w: 3.2, grip: 9, bands: true, f: BF };                                       // composite: a long riser, a deeper reflex, sinew bands
  BOW.volley.D = { h: 17, bx: 12, p: 1.8, rc: 3, w: 4, grip: 4, bone: true, feathers: true, f: BF };                        // the picked bow with three feathers tied to the riser
  BOW.volley.E = { h: 17, bx: 12, p: 1.8, rc: 3, w: 4, grip: 4, bone: true, coil: true, f: BF };                          // ... with a coil of cord on the riser
  BOW.volley.F = { h: 17, bx: 12, p: 1.8, rc: 3, w: 4, grip: 4, bone: true, bobbin: true, f: BF };                        // ... with a weighted bobbin on a line
  BOW.rain.D = { h: 22, bx: 8, p: 2.3, rc: 0, w: 2.7, grip: 6, scroll: true, f: BF };                                     // curled tips
  BOW.rain.E = { h: 22, bx: 8, p: 2.3, rc: 0, w: 2.7, grip: 6, pendant: true, pennants: true, f: BF };                    // a drop pendant and short pennants
  BOW.rain.F = { h: 22, bx: 8, p: 2.3, rc: 0, w: 2.7, grip: 6, inlay: true, f: BF };                                      // silver inlay and studs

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
    const limbCol = S.col || (S.pale ? '#d6efff' : '#bfe9f7');
    const trace = pts => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); };
    const whole = U.slice().reverse().concat(D.slice(1));
    // pennants / charms hang in the world, not along the bow (drawn first: behind the limbs)
    if (S.pennants) for (const q of [tipU, tipD]) { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-a); const w = Math.sin(AT * 6 + q[1]) * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-5, 1 + w, -9, -1 - w, -14, 2 + w); ctx.lineTo(-13, 4 + w); ctx.bezierCurveTo(-8, 2 - w, -4, 3 + w, 0, 2); ctx.closePath(); ctx.fillStyle = 'rgba(120,200,255,0.9)'; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = OL(); ctx.stroke(); ctx.restore(); }
    if (S.leaf) {   // wide leaf-shaped limbs: thickest in the middle, thin at the tips
      const edge = sg => whole.map((q, i) => { const u = Math.abs(q[1]) / S.h, wd = S.leaf * Math.sin(Math.PI * Math.min(1, u * 1.05)) * 0.9 + 0.8; return [q[0] + sg * wd, q[1]]; });
      const A1 = edge(-1), A2 = edge(1).reverse(); ctx.beginPath(); A1.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); A2.forEach(q => ctx.lineTo(q[0], q[1])); ctx.closePath();
      ctx.fillStyle = limbCol; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = OL(); ctx.stroke();
      trace(whole); ctx.strokeStyle = 'rgba(40,110,80,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    } else {
    trace(whole); ctx.strokeStyle = OL(); ctx.lineWidth = S.w + 2.4; ctx.stroke(); ctx.strokeStyle = limbCol; ctx.lineWidth = S.w; ctx.stroke();
    }
    if (S.spikes) for (const q of [tipU, tipD]) { const d = q[1] < 0 ? -1 : 1; ctx.beginPath(); ctx.moveTo(q[0] - 1, q[1] - d * 1.8); ctx.lineTo(q[0] + S.spikes, q[1] + d * 0.4); ctx.lineTo(q[0] - 1, q[1] + d * 1.8); ctx.closePath(); ctx.fillStyle = '#f1f5fb'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke(); }
    if (S.fork) for (const L of [U, D]) { const q = L[10], d = q[1] < 0 ? -1 : 1; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + S.fork * 0.5, q[1] + d * 2, q[0] + S.fork, q[1] + d * 9); ctx.strokeStyle = OL(); ctx.lineWidth = S.w + 1.6; ctx.stroke(); ctx.strokeStyle = limbCol; ctx.lineWidth = S.w - 0.6; ctx.stroke(); }
    if (S.cloud) for (const L of [U, D]) for (const i of [4, 7, 10, 12]) { const q = L[i]; circlePath(ctx, q[0] + 1.6, q[1], 3.4 - (i > 10 ? 1 : 0)); ctx.fillStyle = '#f2fbfa'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke(); }
    if (S.tail) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(95,243,255,0.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tipD[0], tipD[1]); ctx.bezierCurveTo(tipD[0] - 14, tipD[1] + 12, tipD[0] - 30, tipD[1] - 6 + Math.sin(AT * 4) * 2, tipD[0] - 40, tipD[1] + 8); ctx.stroke(); ctx.restore(); }
    if (S.winch) { const ry = up * 8, rx = S.bx - 2; ctx.save(); ctx.translate(rx, ry); ctx.rotate(AT * 0.6); for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, 0); ctx.strokeStyle = OL(); ctx.lineWidth = 3.2; ctx.stroke(); ctx.strokeStyle = '#c3cde2'; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.restore();
      circlePath(ctx, rx, ry, 8.4); ctx.lineWidth = 1.4; ctx.strokeStyle = OL(); ctx.stroke(); circlePath(ctx, rx, ry, 7.6); ctx.lineWidth = 1.2; ctx.strokeStyle = '#8c9bb8'; ctx.stroke(); circlePath(ctx, rx, ry, 2.2); ctx.fillStyle = '#1b2440'; ctx.fill(); circlePath(ctx, rx, ry, 1); ctx.fillStyle = '#5ff3ff'; ctx.fill(); }
    if (S.harpoon) { const x0 = S.bx + 2; ctx.strokeStyle = OL(); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x0 - 12, 0); ctx.lineTo(x0 + 10, 0); ctx.stroke(); ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0 + 22, 0); ctx.lineTo(x0 + 8, -6); ctx.lineTo(x0 + 11, 0); ctx.lineTo(x0 + 8, 6); ctx.closePath(); ctx.fillStyle = '#dfe8f6'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
      ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 2.6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(S.bx - 1, up * 6.5, 3.8, 2.2, 0, 0, TAU); ctx.stroke(); } }
    if (S.chimes) { ctx.save(); ctx.translate(S.bx, S.grip); ctx.rotate(-a); for (const [dx, len] of [[-5, 16], [0, 22], [5, 12]]) { ctx.beginPath(); ctx.moveTo(dx, 0); ctx.lineTo(dx, 3 + len); ctx.strokeStyle = OL(); ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = '#e4f4ee'; ctx.lineWidth = 1.8; ctx.stroke(); } ctx.restore(); }
    if (S.totem) { ctx.strokeStyle = OL(); ctx.lineWidth = S.w + 3; ctx.beginPath(); ctx.moveTo(S.bx, -38); ctx.lineTo(S.bx, 34); ctx.stroke(); ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = S.w + 0.8; ctx.stroke();
      circlePath(ctx, S.bx, -38, 4.6); ctx.lineWidth = 1.4; ctx.strokeStyle = OL(); ctx.stroke(); circlePath(ctx, S.bx, -38, 3.6); ctx.strokeStyle = '#c6f0dc'; ctx.lineWidth = 1.6; ctx.stroke(); }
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
    if (S.nocks) for (const q of [tipU, tipD]) { circlePath(ctx, q[0] + 0.6, q[1], 2.7); ctx.fillStyle = '#f4ecd2'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke(); }
    if (S.wrap) { ctx.strokeStyle = '#c9a56e'; ctx.lineWidth = 0.9; for (let g = -S.grip + 1; g < S.grip; g += 2.2) { ctx.beginPath(); ctx.moveTo(S.bx - 2, g); ctx.lineTo(S.bx + 2, g + 1.2); ctx.stroke(); } }
    if (S.bands) for (const L of [U, D]) for (const i of [5, 8, 11]) { const q = L[i]; ctx.beginPath(); ctx.moveTo(q[0] - 2.8, q[1]); ctx.lineTo(q[0] + 2.8, q[1]); ctx.strokeStyle = OL(); ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = '#e8d9a8'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (S.feathers) { ctx.save(); ctx.translate(S.bx - 1, S.grip); ctx.rotate(-a); for (const [k, c] of [[-0.32, '#f2f6f2'], [0, '#bfe9f7'], [0.32, '#f2f6f2']]) { ctx.save(); ctx.rotate(k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4.2, 7, 0.6, 16); ctx.quadraticCurveTo(-4.2, 7, 0, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0.3, 14); ctx.strokeStyle = 'rgba(60,80,100,0.6)'; ctx.lineWidth = 0.7; ctx.stroke(); ctx.restore(); } ctx.restore(); }
    if (S.coil) { const cx = S.bx - 1, cy = up * 7.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(cx, cy, 4.8 - i * 0.9, 6.2 - i * 1.1, 0, 0, TAU); ctx.strokeStyle = OL(); ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = '#d6bf8a'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(cx - 4, cy + up * 3); ctx.quadraticCurveTo(cx - 9, cy + up * 8, cx - 14, cy + up * 5); ctx.strokeStyle = OL(); ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = '#d6bf8a'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (S.bobbin) { ctx.save(); ctx.translate(S.bx - 1, S.grip); ctx.rotate(-a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 9); ctx.strokeStyle = '#d6bf8a'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 9); ctx.quadraticCurveTo(3.8, 13, 0, 21); ctx.quadraticCurveTo(-3.8, 13, 0, 9); ctx.closePath(); ctx.fillStyle = '#f4ecd2'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke(); ctx.restore(); }
    if (S.scroll) for (const q of [tipU, tipD]) { const d = q[1] < 0 ? -1 : 1; ctx.beginPath(); ctx.arc(q[0] + 2.2, q[1] + d * 1.6, 3.2, 0, TAU); ctx.strokeStyle = OL(); ctx.lineWidth = S.w + 1.6; ctx.stroke(); ctx.strokeStyle = limbCol; ctx.lineWidth = S.w - 0.4; ctx.stroke(); }
    if (S.pendant) { ctx.save(); ctx.translate(S.bx, S.grip); ctx.rotate(-a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 5); ctx.strokeStyle = '#c9d6ee'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 5); ctx.quadraticCurveTo(4.4, 11, 0, 17); ctx.quadraticCurveTo(-4.4, 11, 0, 5); ctx.closePath(); ctx.fillStyle = '#d8f4f7'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke(); ctx.restore(); }
    if (S.inlay) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; trace(whole); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.1; ctx.stroke(); ctx.restore(); for (const gy of [-3.6, 0, 3.6]) { circlePath(ctx, S.bx, gy, 1); ctx.fillStyle = '#e0bf7d'; ctx.fill(); } }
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
    if (!S) return ORIG_BOW(p, x, y);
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
      { key: 'slam', below: 70, h2: 100, a2: 45, label: 'Cios (slam)', go: () => { const p = base('blade', 'maul'); run(80, ['Mouse0'], null, () => p.maulRec > 0 && p.maulRec < MC().slam.recovery * 0.6); } },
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
      { key: 'rest', h2: 90, a2: 48, label: 'Spoczynek', go: () => { base('bow', 'rain'); idle(12); } },
      { key: 'draw', h2: 90, a2: 48, label: 'Naciąg (w połowie)', go: () => { base('bow', 'rain'); run(26, ['Mouse0']); } },
      { key: 'rain', h2: 90, a2: 48, label: 'Special: znak deszczu', go: () => { base('bow', 'rain'); run(3, ['Mouse2'], aimAt(110, 0)); run(8, [], aimAt(110, 0)); } },
      { key: 'crowd', label: 'W tłumie (7 Husków): naciąg', go: () => crowd('bow', 'rain', ['Mouse0'], 26) },
    ],
  };
  const PAGES = [
    { id: 'maul', name: 'Maul' }, { id: 'rogue', name: 'Shade' }, { id: 'bow', name: 'Bow' }, { id: 'volley', name: 'Volley' }, { id: 'rain', name: 'Downpour' },
  ];
  const OPT_IDS = ['P', 'D', 'E', 'F'];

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
    for (const sc of (zoom === 2 ? SCENES[page].filter(q => q.key !== 'crowd' && q.key !== 'wind') : SCENES[page])) {   // R2: the 2x view has its own rows, sized to the figure (R1 cropped a fixed 150 x 75 window and cut it off)
      sc.go();
      const p = G.player, cx = p.x, cy = p.y;
      const h2 = sc.h2 || 85, Hc = zoom === 1 ? cellH(page) : h2 * 2, below = sc.below || 40;
      const win = zoom === 1 ? { x0: cx - 95, y0: cy - (Hc - below), w: CELL.w, h: Hc } : { x0: cx - 42, y0: cy - (sc.a2 != null ? sc.a2 : h2 * 0.7), w: CELL.w / 2, h: h2 };
      let behind = false;
      if (G.weapon === 'blade') { const P = bladeSidePose(p); behind = bladeSideGeom(P, p.r).behind; }
      const row = { key: sc.key, label: sc.label, behind, Hc, cells: {} };
      for (const o of OPT_IDS) { WL.opt = o; row.cells[o] = crop(win, zoom); }
      WL.opt = 'P'; res.rows.push(row);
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
    maul: { names: { P: 'Sledge', D: 'War hammer', E: 'Mallet', F: 'Flanged maul' }, ask: [
      'Wszystkie trzy to zwykłe, wiarygodne młoty o głowicy wielkości Sledge’a (ok. 22 px). D War hammer: kwadratowe lico i zakrzywiony dziób (13 px). E Mallet: drewniana beczka między dwoma żelaznymi opaskami, cieplejsze kolory niż stal klasy. F Flanged maul: ścięta głowica z żebrami i blachami wzdłuż drzewca; najbliższy P, więc różnica jest najmniejsza.',
      'Zamach nadal za ciałem (#169), długości tylko wizualne, hitbox bez zmian.' ],
      line: 'P = Twój wybór z tury 1 (Maul A, Sledge). Maul: głowica dodaje ok. 10 px do długości gry (1,25 × miecz). Wymaga HD-060: dwie ręce na drzewcu, uderzenie w Quake.' },
    rogue: { names: { P: 'Shard', D: 'Stiletto', E: 'Dirk', F: 'Seax' }, ask: [
      'Trzy zwykłe sztylety o tej samej długości ostrza co Shard, ze sztychem i jelcem, w stylu gry (obrys, stalowy gradient, cyjanowa krawędź). D Stiletto: wąski prosty z żebrem. E Dirk: szerszy, dwusieczny z rowkiem i wygiętym jelcem. F Seax: jednosieczny, szeroki, ścięty czubek, owalny jelec.',
      'Szczerze: przy 1:1 różnice między czterema są małe, a w tłumie (dół, tylko przy 1:1) żadnego nie rozpoznasz. Ta tura wybiera wiarygodność kosztem rozpoznawalności.' ],
      line: 'P = Twój wybór z tury 1 (Shade C, Shard). Special = zniknięcie: figura i broń są wtedy półprzezroczyste, więc klatka pokazuje zasadzkę po zniknięciu (okno krytyków, złota poświata).' },
    bow: { names: { P: 'Recurve', D: 'Horn-nocked', E: 'Longbow', F: 'Composite' }, ask: [
      'Wszystkie łuki: ta sama skala ×1,4 i ta sama wysokość co Recurve (21 px najwyżej), limby w kolorze łuku z gry. D Horn-nocked: Recurve z zaokrąglonymi nakładkami z rogu na końcach (to, co Ci się podobało w E z tury 2, bez kolców). E Longbow: prosty łuk, owijka na chwycie.',
      'F Composite: długi drewniany uchwyt, głębszy wygięty koniec i opaski ze ścięgna na ramionach. Opaski mają 3 px, przy 1:1 widać je słabo.' ],
      line: 'P = Twój wybór z tury 1 (Bow A, Recurve), tu w skali ×1,4. Ręka dalej trzyma cięciwę, nie rękojeść (#171 / HD-060).' },
    volley: { names: { P: 'Cord reel', D: 'Feathers', E: 'Coil', F: 'Bobbin' }, ask: [
      'Ten sam łuk co Cord reel (kościane końce), z jednym dodatkiem, bez zmiany rozmiaru. D Feathers: trzy pióra przywiązane do uchwytu. E Coil: zwój liny na uchwycie. F Bobbin: kościany wisiorek na lince.',
      'Każdy dodatek ma ok. 10-15 px, więc w tłumie znika; tożsamość Volleya i tak niesie linia przywołania w Special, nie łuk.' ],
      line: 'P = Twój wybór z tury 1 (Volley C, Cord reel). Strzelec stoi przy prawej ścianie, żeby strzały zostały w kadrze. Ręka na cięciwie jak przy Bow (#171).' },
    rain: { names: { P: 'Sky bow', D: 'Scroll tips', E: 'Pendant', F: 'Inlay' }, ask: [
      'P = Sky bow w skali ×1,4 (nie ×1,7 z tury 1), wysokość 24; nowe mają 22, więc są porównywalne. D Scroll tips: końce zwinięte w ślimaki. E Pendant: kropla na uchwycie i krótkie proporczyki. F Inlay: srebrna wstawka wzdłuż ramion i złote nity na uchwycie.',
      'F Inlay to prawie ten sam łuk co zwykły, z cienką jasną linią: najsłabsza różnica z całej tury.' ],
      line: 'Znak deszczu ustawiony 110 px przed strzelcem, żeby okrąg był w kadrze (w grze do 380 px). Ręka na cięciwie jak przy Bow (#171).' },
  };
  const OLD = [
    'TURA 2 (2026-11-01): Maciej zostawił wszędzie wybór z tury 1 (Bow: też E z tury 2, „ma coś w sobie”). Opcje D/E/F z tury 2 (kowadło, belka, koło zębate, żerdź, dzwonki) uznał za złe; moja ocena: gonienie za odmienną sylwetką kosztem wiarygodności i stylu gry.',
    'TURA 3 (ostatnia): broń ma wyglądać jak broń, w podobnym rozmiarze, w stylu gry. Wiarygodne młoty, sztylety, łuki; ten sam rozmiar co wybór z tury 1.',
    'TURA 1: wybrane Maul A (Sledge), Shade C (Shard), Bow A (Recurve ×1,35), Volley C (Cord reel ×1,3), Downpour A (Sky bow ×1,7). Łuki w turach 2-3: jedna skala ×1,4.',
    '019: klasa = paleta (Steel / Sage / Ink), wariant = własny element; czytelność w tłumie i przy 1:1 ważniejsza niż detal. 019 (11-01): Duelist D1, ręce A3 zbudowane w 0.97.81.',
    '020 pkt 1: Shade, dwa sztylety B (ręce na zmianę). 020 / HD-057: Maul, Quake B zbudowane w 0.97.79. KNOWN_ISSUES #169, #170, #171: ręka, zamach, skala łuku: HD-060.',
  ];
  function wrapText(str, x, y, maxW, size, color, lh, weight = '600') {   // word wrap: nothing may run off the screen
    ctx.font = `${weight} ${size}px ${FONT_UI}`; const words = str.split(' '); let line = '', n = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; line = w; ctx.font = `${weight} ${size}px ${FONT_UI}`; } else line = t; }
    if (line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; } return n;
  }
  function pageVariant(id) {
    const cap = CAP[id + '|' + WL.zoom];
    if (!cap) { need(id, WL.zoom); text(WL.err ? 'Błąd renderowania: ' + WL.err : 'Renderowanie klatek z gry…', 24, 120, 18, WL.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); return; }
    const nrows = cap.rows.length, top = TOP, Hc = cellH(id), rowH = Hc + 18;
    const N = NOTES[id] || {};
    OPT_IDS.forEach((o, i) => {
      const on = WL.pick[id] === o, x = COL_X[i];
      btn('pick|' + id + '|' + o, (o === 'P' ? 'Wybrane R1' : o) + (N.names && N.names[o] ? '   ' + N.names[o] : '') + (on ? '   ✓ wybrane' : ''), x, 64, COLW, 24, on, 13);
    });
    let yy = top;
    cap.rows.forEach((row, r) => {
      const y = yy, Hc = row.Hc; yy += Hc + 18;
      OPT_IDS.forEach((o, i) => {
        const x = COL_X[i];
        ctx.drawImage(row.cells[o], x, y + 16, COLW, Hc);
        ctx.strokeStyle = WL.pick[id] === o ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 16.5, COLW - 1, Hc - 1);
      });
      text(row.label + (row.behind ? '     ⚠ #169: broń za ciałem (czyta się jak dalsza ręka)' : ''), COL_X[0], y + 12, 12, row.behind ? '#ffb27a' : '#c9d3e6', 'left', '700');
    });
    if (WL.notes && N.line) fitText(N.line, 24, 710, 1232, 12, '#9fb0cc', 'left', '600');
  }
  function pageDecide() {
    text('Wygląd broni dla wariantów — makieta, tura 3 (ostatnia)', 24, 98, 22, '#ffffff', 'left', '800');
    text('Tura 3: po lewej Twój wybór z tury 1 (P), obok trzy wiarygodne opcje D / E / F w tym samym rozmiarze. Klatki z prawdziwej gry, 1:1; łuki w jednej skali ×1,4. Wybierz po jednej opcji na wariant.', 24, 122, 13, '#c9d3e6', 'left', '600');
    PAGES.forEach((pg, i) => {
      const y = 150 + i * 96, N = NOTES[pg.id] || {};
      text(pg.name, 24, y + 14, 17, '#ffe08a', 'left', '800');
      OPT_IDS.forEach((o, j) => btn('pick|' + pg.id + '|' + o, (o === 'P' ? 'Wybrane R1' : o) + (N.names && N.names[o] ? ': ' + N.names[o] : ''), 130 + j * 250, y, 240, 22, WL.pick[pg.id] === o, 12));
      wrapText((N.ask || []).join(' '), 130, y + 40, 1110, 12, '#c9d3e6', 15);
    });
    const sel = PAGES.map(pg => pg.name + ' ' + (WL.pick[pg.id] === 'P' ? 'wybrane R1' : WL.pick[pg.id])).join(' · ');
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
