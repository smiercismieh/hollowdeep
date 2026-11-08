// HD-086 stage 1 (2026-11-08): MOCKUP of the Occultist's own look per variant (Staff, Glyphs, Binder) + the class sign on the hub card (#176). STILL FRAMES ONLY.
// python prototypes/game-proto.py prototypes/hd086/mockup1.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.88; sizes 1:1)
// Scope (Maciej, 2026-11-08): the whole look of each variant (headgear, garment silhouette, accent); shared by the class: the Ink palette and the violet glow
// (decision 019). Weapons and arms are the built ones (0.97.83, decision 025) and today's hands (HD-074 later). Poses #177 / #178 are out of scope.
// How: every option is a LOOKS entry built from the hooks drawLookProfile already has (back, cloak, tatters, overCloak, overCloak2, hood, face, overHood);
// nothing in drawLookProfile is replaced. Poses come from the game's own rig with the OCC_POSE state pinned (fire / cast = 1, Glyphs' scroll open), so a
// frame does not depend on the frame count. "Dziś" = the game 0.97.88 untouched. The hub sign replaces drawWeaponSign for the staff only.
// Layout: prototypes/README.md (HD-061): the list first, one topic per tab, one frame at 3x + the same at 1:1, the grid (V), effects off (F), "pokaż →", copy (C).
(() => {
  variantOpen = () => true;
  Sfx.play = () => {};
  const VARS = ['staff', 'glyphs', 'summoner'], VNAME = { staff: 'Staff', glyphs: 'Glyphs', summoner: 'Binder' };
  const BASE_LOOKS = { staff: LOOKS.staff, glyphs: LOOKS.glyphs, summoner: LOOKS.summoner };

  // ----------------------------------------------------------------------------------------------------------------- drawing helpers (body units: r = 14, +x forward)
  const OL = () => COLORS.outline;
  const IRON = ['#c3c9de', '#6c7592', '#262b40'], LEATHER = ['#7a5a42', '#4e3829', '#2a1d16'], PAPER = ['#f4ecd6', '#d9cca8', '#9c8e6c'], INK = '#5b3fb0';
  const S = (r, a) => a.map(([x, y]) => [x * r, y * r]);
  function fillPts(pts, fill, lw = 1.2, smooth = false) { if (smooth) smoothShape(ctx, pts); else lookPoly(pts); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); }
  function strokeLine(path, w, col) { path(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OL(); ctx.lineWidth = w + 2; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
  function ribbon(pts, w0, w1, fill, lw = 1) { ribbonPath(ctx, pts, w0, w1); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); }
  function glint(x, y, R, a) { lookAdd(() => glow(x, y, R, LOOK_RUNE, a)); }
  function diamond(x, y, s, col) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.7, y); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function chain(pts, link = 2.8) {   // iron links along a polyline: an oval, then an edge-on link
    let k = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.max(1, Math.round(L / link));
      for (let j = 0; j < n; j++, k++) {
        const u = (j + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        if (k % 2 === 0) { ctx.beginPath(); ctx.ellipse(0, 0, link * 0.62, link * 0.42, 0, 0, TAU); ctx.lineWidth = 2.6; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = IRON[0]; ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(-link * 0.6, 0); ctx.lineTo(link * 0.6, 0); ctx.lineCap = 'round'; ctx.lineWidth = 2.8; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = 1.3; ctx.strokeStyle = IRON[1]; ctx.stroke(); }
        ctx.restore();
      }
    }
  }
  function strip(x, y, len, w, sw, mark = true) {   // a parchment strip hanging from (x, y), swinging by sw (body units already applied)
    const pts = [[x, y], [x + sw * 0.35, y + len * 0.5], [x + sw, y + len]];
    ribbon(pts, w, w * 0.9, lookGrad(x - w, 0, x + w, 0, PAPER), 0.9);
    if (mark) { ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x + sw * 0.3 - w * 0.25, y + len * 0.45); ctx.lineTo(x + sw * 0.4 + w * 0.25, y + len * 0.45); ctx.moveTo(x + sw * 0.32, y + len * 0.3); ctx.lineTo(x + sw * 0.42, y + len * 0.62); ctx.stroke(); }
  }
  const hoodDefault = E => { const { r, sway } = E; return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]]; };
  const cloakKnee = E => { const { r, trail, hw } = E; return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hw(0)], [r * 0.12, r * 0.74 + hw(1)], [-r * 0.16, r * 0.62 + hw(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hw(3)], [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]]; };
  const cloakFloor = LOOK_TALLCOWL.cloak;
  const cloakShroud = E => { const { r, trail, hw } = E;   // floor length, a ragged hem
    return [[0, -r * 0.62], [r * 0.36, -r * 0.46], [r * 0.48, -r * 0.05], [r * 0.54, r * 0.78 + hw(0)], [r * 0.36, r * 0.94], [r * 0.2, r * 0.8], [r * 0.04, r * 1.0 + hw(1)], [-r * 0.14, r * 0.82],
      [-r * 0.32 - trail * 0.2, r * 1.02 + hw(2)], [-r * 0.5 - trail * 0.3, r * 0.84], [-r * 0.72 - trail * 0.4, r * 1.0 + hw(3)], [-r * 0.84 - trail * 0.5, r * 0.5], [-r * 0.68 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]]; };
  function beltLine(r, col, w = 2.4) { strokeLine(() => { ctx.beginPath(); ctx.moveTo(-r * 0.62, r * 0.14); ctx.quadraticCurveTo(-r * 0.05, r * 0.22, r * 0.45, r * 0.1); }, w, col); }

  // ----------------------------------------------------------------------------------------------------------------- the options (one LOOKS entry each)
  // STAFF: the battle magus (bolts, the rune nova; the iron fork with a spark)
  const STAFF_A = {   // Stole: today's tall cowl and floor robe + a wide bone stole over the back shoulder, streaming behind (the front is under the staff), runes on it
    ...LOOK_TALLCOWL,
    overCloak(E, P) {
      const { r, t, trail, sway } = E, wv = Math.sin(t * 3.2) * 1.4;
      const pts = [[-0.1 * r, -0.6 * r], [-0.56 * r, -0.36 * r], [-0.9 * r - trail * 0.4 - sway * 0.3, 0.2 * r + wv * 0.5], [-1.06 * r - trail * 0.7 - sway * 0.5, 0.86 * r + wv]];
      ribbon(pts, 6.2, 5.0, lookGrad(0, -r * 0.6, 0, r * 0.9, P.acc), 1.3);
      for (let i = 0; i < 3; i++) { const u = 0.38 + i * 0.2, x = lerp(pts[1][0], pts[3][0], u), y = lerp(pts[1][1], pts[3][1], u); diamond(x, y, 2.0, INK); glint(x, y, 4, 0.35 + 0.2 * Math.sin(t * 3 + i)); }
    },
  };
  const STAFF_B = {   // Spires: a round hood with three iron spires behind the head (the staff's iron horns), a short studded shoulder mantle, a knee robe
    tatters: 2, cloak: cloakKnee, hood: hoodDefault,
    overCloak(E, P) {
      const { r, trail } = E;
      fillPts(S(r, [[-0.02, -0.66], [0.4, -0.5], [0.56, -0.12], [0.3, -0.04], [-0.1, -0.02], [-0.5, 0.02], [-0.8 - trail * 0.02, -0.02], [-0.62, -0.42], [-0.34, -0.6]]), lookGrad(0, -r * 0.6, 0, 0, [P.cloak[1], P.cloak[2], P.cloak[3]]), 1.6, true);
      fillPts(S(r, [[0.0, -0.66], [0.36, -0.52], [0.46, -0.3], [0.1, -0.24], [-0.36, -0.26], [-0.62, -0.3], [-0.5, -0.52], [-0.28, -0.64]]), lookGrad(0, -r * 0.66, 0, -r * 0.24, [P.hood[1], P.hood[2]]), 1.3, true);
      for (const [x, y] of [[0.36, -0.12], [0.02, -0.06], [-0.4, -0.04]]) { circlePath(ctx, x * r, y * r, 1.2); ctx.fillStyle = IRON[0]; ctx.fill(); outline(0.8); }
    },
    overCloak2(E) {   // the spires go behind the hood
      const { r, sway } = E;
      for (const [bx, by, tx, ty, w] of [[-0.46, -1.0, -0.86, -1.82, 3.4], [-0.2, -1.14, -0.34, -2.12, 3.8], [0.08, -1.16, 0.12, -1.8, 3.2]]) {
        const X = tx * r - sway * 0.6, Y = ty * r;
        fillPts([[bx * r - w / 2, by * r + 2], [X, Y], [bx * r + w / 2, by * r + 2]], lookGrad(bx * r - w, 0, bx * r + w, 0, IRON), 1.1);
      }
    },
    overHood(E) {   // a faint spark between the spire tips
      const { r, sway, t } = E, tips = [[-0.86, -1.82], [-0.34, -2.12], [0.12, -1.8]].map(([x, y]) => [x * r - sway * 0.6, y * r]);
      lookAdd(() => {
        for (let i = 0; i < 2; i++) {
          const [x0, y0] = tips[i], [x1, y1] = tips[i + 1], a = 0.45 + 0.25 * Math.sin(t * 7 + i * 2);
          glow((x0 + x1) / 2, (y0 + y1) / 2, 6, LOOK_RUNE, a * 0.7);
          ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0);
          ctx.lineTo(lerp(x0, x1, 0.35), lerp(y0, y1, 0.35) - 1.6); ctx.lineTo(lerp(x0, x1, 0.65), lerp(y0, y1, 0.65) + 1.4); ctx.lineTo(x1, y1); ctx.stroke();
        }
      });
    },
  };
  const STAFF_C = {   // High collar: a stiff fan collar rising behind a close hood, bone-trimmed with rune glints; floor robe; a bone-clasped sash
    tatters: 0, cloak: cloakFloor,
    hood(E) { const { r, sway } = E; return [[r * 0.5, -r * 0.96], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.52], [-r * 0.26, -r * 0.62], [-r * 0.44 - sway * 0.4, -r * 1.02], [-r * 0.1, -r * 1.24], [r * 0.3, -r * 1.2]]; },
    overCloak(E, P) {
      const { r } = E;
      beltLine(r, '#2a2350', 2.6);
      ctx.save(); ctx.translate(r * 0.2, r * 0.13); diamond(0, 0, 3.2, P.acc[0]); outline(1); ctx.restore();
    },
    overCloak2(E, P) {   // the collar (behind the hood)
      const { r, sway, t } = E, sw = sway * 0.3;
      const pts = S(r, [[0.22, -0.62], [0.06, -1.0], [0.0, -1.42], [-0.22, -1.66], [-0.56, -1.7], [-0.84, -1.48], [-0.86, -1.1], [-0.64, -0.62]]).map(([x, y], i) => [x - (i > 1 && i < 7 ? sw * (y / -r - 0.6) : 0), y]);
      fillPts(pts, lookGrad(0, -r * 1.7, 0, -r * 0.6, [P.hood[1], P.cloak[2], P.cloak[3]]), 1.6, true);
      smoothShape(ctx, pts.slice(1, 7), false); ctx.strokeStyle = P.acc[0]; ctx.lineWidth = 1.6; ctx.stroke();
      for (let i = 0; i < 3; i++) { const [x, y] = pts[2 + i]; glint(x, y, 4, 0.45 + 0.25 * Math.sin(t * 3 + i)); }
    },
  };
  // GLYPHS: the trap-rune scribe (a wand, the floating scroll)
  const GLY_A = {   // Liripipe: a round hood whose long tail hangs down the back; a belt with parchment strips; a knee robe
    tatters: 2, cloak: cloakKnee, hood: hoodDefault,
    back(E, P) {
      const { r, sway, trail, t } = E;
      const pts = [[-0.46 * r, -1.08 * r], [-1.0 * r - sway * 0.6, -1.0 * r], [-1.28 * r - sway - trail * 0.4, -0.5 * r], [-1.34 * r - sway * 1.2 - trail * 0.7 + Math.sin(t * 4) * 1.2, 0.2 * r]];
      ribbon(pts, 4.4, 2.0, lookGrad(0, -r, 0, r * 0.2, [P.hood[1], P.hood[2]]), 1.2);
      const [ex, ey] = pts[3]; circlePath(ctx, ex, ey + 1, 1.9); ctx.fillStyle = P.acc[0]; ctx.fill(); outline(0.9); glint(ex, ey + 1, 4, 0.5);
    },
    overCloak(E, P) {   // the belt and two wide parchment strips at the back hip (the front is under the wand arm)
      const { r, t, trail } = E;
      beltLine(r, LEATHER[1], 2.4);
      [[-0.42, 0.62, 0.0], [-0.64, 0.5, 1.6]].forEach(([x, len, ph]) => strip(x * r, r * 0.16, len * r, 3.6, -trail * 0.35 - 1 + Math.sin(t * 3.4 + ph) * 1.2));
    },
  };
  const GLY_B = {   // Talismans: a veil over the lower face, paper talismans pinned on the hood and the hem (no tatters)
    tatters: 0, cloak: cloakKnee,
    hood(E) { const { r, sway } = E; return [[r * 0.54, -r * 1.0], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.6 - sway, -r * 1.12], [-r * 0.16, -r * 1.34], [r * 0.34, -r * 1.24]]; },
    overCloak(E) {
      const { r, t, trail } = E;
      [[-0.36, 0.7], [-0.62, 0.56]].forEach(([x, y], i) => strip(x * r - trail * 0.2 * i, y * r, r * 0.46, 3.4, -trail * 0.4 - 1.2 + Math.sin(t * 4 + i * 1.3) * 1.3));
    },
    face(E, P) {
      lookFace(E);
      const { r } = E;
      fillPts(S(r, [[0.14, -0.78], [0.58, -0.82], [0.56, -0.66], [0.48, -0.5], [0.2, -0.52]]), lookGrad(0, -r * 0.82, 0, -r * 0.5, PAPER), 1.1);
      ctx.save(); ctx.translate(r * 0.38, -r * 0.66); diamond(0, 0, 1.8, INK); ctx.restore();
    },
    overHood(E) {
      const { r, sway, t, trail } = E;
      [[-0.42, -1.2], [-0.6, -1.06]].forEach(([x, y], i) => strip(x * r - sway * 0.6, y * r, r * (0.72 - i * 0.12), 3.6, -trail * 0.6 - 5 - sway + Math.sin(t * 3.6 + i * 1.7) * 1.4));
    },
  };
  const GLY_C = {   // Scribe's satchel: a wide soft cap over the hood, a satchel at the back hip with scroll tubes, a knee robe
    tatters: 2, cloak: cloakKnee, hood: hoodDefault,
    overCloak(E, P) {
      const { r } = E;
      strokeLine(() => { ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.48); ctx.quadraticCurveTo(-r * 0.02, -r * 0.1, -r * 0.42, r * 0.22); }, 2.2, LEATHER[1]);
      ctx.save(); ctx.translate(-r * 0.6, r * 0.32); ctx.rotate(-0.08);
      for (const [dx, h, c] of [[-2.4, 7.5, '#7d4fd6'], [1.6, 9.5, '#9a6ad8']]) {   // scroll tubes behind the flap
        roundRectPath(ctx, dx - 1.7, -r * 0.2 - h, 3.4, h + 3, 1.2); ctx.fillStyle = lookGrad(dx - 2, 0, dx + 2, 0, PAPER); ctx.fill(); outline(0.9);
        circlePath(ctx, dx, -r * 0.2 - h + 0.6, 1.1); ctx.fillStyle = c; ctx.fill();
      }
      roundRectPath(ctx, -r * 0.27, -r * 0.22, r * 0.54, r * 0.44, 2.4); ctx.fillStyle = lookGrad(0, -r * 0.22, 0, r * 0.22, LEATHER); ctx.fill(); outline(1.4);
      lookPoly(S(r, [[-0.27, -0.22], [0.27, -0.22], [0.24, 0.02], [-0.24, 0.02]])); ctx.fillStyle = LEATHER[0]; ctx.fill(); outline(1);
      circlePath(ctx, 0, 0, 1.4); ctx.fillStyle = P.acc[0]; ctx.fill(); outline(0.8);
      ctx.restore();
    },
    overHood(E, P) {   // the soft cap, drooping to the back
      const { r, sway } = E;
      fillPts(S(r, [[0.5, -1.16], [0.36, -1.36], [-0.04, -1.48], [-0.5, -1.42], [-0.86, -1.24], [-0.98, -1.06], [-0.7, -1.1], [-0.2, -1.14]]).map(([x, y], i) => [x - (i > 3 ? sway * 0.5 : 0), y]), lookGrad(0, -r * 1.5, 0, -r * 1.05, [P.hood[1], P.cloak[2], P.cloak[3]]), 1.5, true);
      strokeLine(() => { ctx.beginPath(); ctx.moveTo(r * 0.48, -r * 1.16); ctx.quadraticCurveTo(r * 0.0, -r * 1.06, -r * 0.6 - sway * 0.4, -r * 1.12); }, 1.4, P.acc[1]);
    },
  };
  // BINDER: the demon caller (the skull staff; the demon wears a horned bone mask and chains)
  function horn(r, dx, dy, col, s = 1) {
    ctx.save(); ctx.translate(dx, dy); ctx.scale(s, s);
    fillPts(S(r, [[0.06, -1.14], [-0.16, -1.36], [-0.46, -1.6], [-0.86, -1.62], [-1.06, -1.44], [-0.86, -1.5], [-0.52, -1.42], [-0.26, -1.22], [-0.12, -1.06]]), col, 1.1, true);
    ctx.strokeStyle = 'rgba(90,78,58,0.85)'; ctx.lineWidth = 0.7;
    for (const [x, y] of [[-0.16, -1.24], [-0.36, -1.42], [-0.6, -1.54]]) { ctx.beginPath(); ctx.moveTo(x * r, y * r - 2); ctx.lineTo(x * r + 1.2, y * r + 1.4); ctx.stroke(); }
    ctx.restore();
  }
  const BIN_A = {   // Horns: two bone horns sweeping back from the hood, a waist chain with a hanging shackle, ragged tatters
    tatters: 5, cloak: cloakKnee, hood: hoodDefault,
    overCloak(E) {
      const { r, t, trail } = E, sw = Math.sin(t * 3) * 1.2 - trail * 0.3;
      chain(S(r, [[-0.62, 0.12], [-0.2, 0.2], [0.2, 0.18], [0.44, 0.1]]));
      chain([[r * 0.16, r * 0.2], [r * 0.12 + sw * 0.5, r * 0.44], [r * 0.08 + sw, r * 0.64]]);
      ctx.beginPath(); ctx.arc(r * 0.08 + sw, r * 0.64 + 3, 2.8, -0.3, Math.PI * 1.3); ctx.lineWidth = 3; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = 1.6; ctx.strokeStyle = IRON[0]; ctx.stroke();
    },
    overCloak2(E, P) { horn(E.r, -2.2 - E.sway * 0.3, 1.2, P.acc[2]); },   // the far horn, behind the hood
    overHood(E, P) { horn(E.r, -E.sway * 0.3, 0, lookGrad(0, -E.r * 1.6, 0, -E.r * 1.1, [P.acc[0], P.acc[1]])); },
  };
  const BIN_B = {   // Bone mask: a bone half-mask over the face with one eye hole, a floor-length ragged shroud, a skull charm at the belt
    tatters: 3, cloak: cloakShroud, hood: hoodDefault,
    overCloak(E, P) {
      const { r, t } = E, sw = Math.sin(t * 2.6) * 1.1;
      beltLine(r, '#241c3e', 2.2);
      strokeLine(() => { ctx.beginPath(); ctx.moveTo(r * 0.22, r * 0.18); ctx.lineTo(r * 0.24 + sw, r * 0.42); }, 0.8, '#4a3462');
      ctx.save(); ctx.translate(r * 0.24 + sw, r * 0.5);
      fillPts([[-3, -2.4], [3, -2.4], [3.4, 0.6], [1.6, 3], [-1.6, 3], [-3.4, 0.6]], lookGrad(0, -3, 0, 3, [P.acc[0], P.acc[1]]), 1, true);
      ctx.fillStyle = '#1a1033'; for (const x of [-1.2, 1.2]) { ctx.beginPath(); ctx.ellipse(x, -0.4, 0.9, 1.1, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
    },
    face(E, P) {
      const { r, t } = E;
      fillPts(S(r, [[0.1, -1.08], [0.44, -1.1], [0.62, -0.98], [0.64, -0.8], [0.56, -0.64], [0.4, -0.56], [0.18, -0.6], [0.08, -0.8]]), lookGrad(0, -r * 1.1, 0, -r * 0.56, [P.acc[0], P.acc[1], P.acc[2]]), 1.2, true);
      ctx.strokeStyle = 'rgba(96,84,62,0.9)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 1.08); ctx.lineTo(r * 0.34, -r * 0.98); ctx.lineTo(r * 0.28, -r * 0.92); ctx.stroke();
      ctx.beginPath(); for (const x of [0.3, 0.38, 0.46]) { ctx.moveTo(x * r, -r * 0.66); ctx.lineTo(x * r, -r * 0.6); } ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.44, -r * 0.86, 2.2, 2.0, 0, 0, TAU); ctx.fillStyle = '#1a1033'; ctx.fill();
      lookEye(r * 0.44, -r * 0.86, t, 1.5, 1.5);
    },
  };
  const BIN_C = {   // Shackled: a deep heavy cowl peaked over the face, two chain loops round the body, a chain dragging behind to an open shackle
    tatters: 3, cloak: cloakKnee,
    hood(E) { const { r, sway } = E; return [[r * 0.66, -r * 0.84], [r * 0.5, -r * 0.62], [r * 0.12, -r * 0.48], [-r * 0.3, -r * 0.6], [-r * 0.72 - sway, -r * 0.98], [-r * 0.5 - sway * 0.6, -r * 1.3], [-r * 0.04, -r * 1.42], [r * 0.4, -r * 1.24]]; },
    back(E) {   // the dragging chain, behind the robe
      const { r, trail, t } = E, wv = Math.sin(t * 2) * 1.2;
      chain([[-r * 0.5, r * 0.3], [-r * 0.86 - trail * 0.4, r * 0.62 + wv], [-r * 1.3 - trail * 0.9, r * 0.92], [-r * 1.62 - trail * 1.2, r * 0.98]]);
      const x = -r * 1.62 - trail * 1.2 - 3, y = r * 0.98;
      ctx.beginPath(); ctx.arc(x, y - 1, 3, 0.4, Math.PI * 1.9); ctx.lineWidth = 3.2; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = 1.7; ctx.strokeStyle = IRON[0]; ctx.stroke();
    },
    overCloak(E) {
      const { r } = E;
      chain(S(r, [[-0.66, -0.3], [-0.2, -0.14], [0.2, -0.2], [0.46, -0.3]]));
      chain(S(r, [[-0.7, 0.3], [-0.24, 0.42], [0.18, 0.36], [0.44, 0.24]]));
    },
    face(E) {
      const { r, t } = E;
      ctx.beginPath(); ctx.ellipse(r * 0.38, -r * 0.76, r * 0.17, r * 0.21, 0.15, 0, TAU); ctx.fillStyle = '#03121c'; ctx.fill();
      lookEye(r * 0.46, -r * 0.78, t);
    },
  };
  const OPT_LOOK = { staff: { A: STAFF_A, B: STAFF_B, C: STAFF_C }, glyphs: { A: GLY_A, B: GLY_B, C: GLY_C }, summoner: { A: BIN_A, B: BIN_B, C: BIN_C } };
  function applyLooks(sel) { for (const v of VARS) LOOKS[v] = sel[v] === 'T' ? BASE_LOOKS[v] : { cls: 'magic', ...OPT_LOOK[v][sel[v]] }; }

  // ----------------------------------------------------------------------------------------------------------------- the hub sign (#176)
  const SIGN = { opt: 'T' };
  const origSign = drawWeaponSign;
  let SCV = null;
  drawWeaponSign = function (w, x, y, s, rgb, a) {
    if (w !== 'staff' || SIGN.opt === 'T') return origSign(w, x, y, s, rgb, a);
    if (!SCV) SCV = document.createElement('canvas');
    const sx = SCV.getContext('2d'), m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1, R = Math.ceil(46 * s * k);
    if (SCV.width !== 2 * R) SCV.width = SCV.height = 2 * R;
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, 2 * R, 2 * R);
    sx.setTransform(k, 0, 0, k, R, R);
    const keep = ctx, mz = Object.assign({}, PLAYER_MUZZLE), pb = PLAYER_BASE; ctx = sx; PLAYER_BASE = null;
    try {
      ctx.scale(-s, s);
      const v = SIGN.opt === 'B' ? (chosenVariant('staff') || 'staff') : 'staff';
      if (SIGN.opt === 'C') {   // the class rune: a ring, the rune diamond with its bar, four ticks
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.stroke();
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(14, 0); ctx.lineTo(0, 21); ctx.lineTo(-14, 0); ctx.closePath(); ctx.moveTo(-21, 0); ctx.lineTo(21, 0); ctx.stroke();
        ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { const q = Math.PI / 4 + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(q) * 34, Math.sin(q) * 34); ctx.lineTo(Math.cos(q) * 41, Math.sin(q) * 41); ctx.stroke(); }
      } else if (v === 'glyphs') {   // the wand over the open scroll
        ctx.save(); ctx.translate(-6, -22); ctx.scale(2.2, 2.2); occScroll(9, 11, 1); ctx.restore();
        ctx.save(); ctx.rotate(-0.85); ctx.translate(-22, 4); ctx.scale(2.1, 2.1); occWand(0.4); ctx.restore();
      } else { ctx.save(); ctx.rotate(-1.0); ctx.scale(v === 'summoner' ? 1.75 : 2.0, v === 'summoner' ? 1.75 : 2.0); ctx.translate(-22, 0); if (v === 'summoner') occStaffE1(36, 0.3); else occStaffC2(36, 0.3); ctx.restore(); }
    } finally { ctx = keep; PLAYER_BASE = pb; Object.assign(PLAYER_MUZZLE, mz); }
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = `rgb(${rgb})`; sx.fillRect(0, 0, 2 * R, 2 * R);
    ctx.save(); ctx.globalAlpha *= a * 1.6; ctx.drawImage(SCV, x - R / k, y - R / k, 2 * R / k, 2 * R / k); ctx.restore();
  };

  // ----------------------------------------------------------------------------------------------------------------- state
  const PICK = { staff: null, glyphs: null, summoner: null, sign: null };
  const DEF = { staff: 'A', glyphs: 'A', summoner: 'A', sign: 'B' };   // what an unpicked topic uses elsewhere meanwhile ("zastępczo")
  const eff = k => PICK[k] || DEF[k];
  const ST = { page: 'decide', view: 'cmp', pose: 0, ang: 2, hv: 0, fx: false, crowdToday: false, focus: null, err: '', copied: 0, copyText: '' };

  // ----------------------------------------------------------------------------------------------------------------- frames
  function base(w, v) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false); Input.clear && Input.clear();
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; return p;
  }
  const ANGLES = [-90, -40, 20, 75, 160], ANG_NAME = { '-90': 'w górę', '-40': 'góra-przód', '20': 'przód', '75': 'w dół', '160': 'w lewo' };
  const POSES = ['rest', 'fire', 'spec', 'run'], POSE_NAME = { rest: 'spoczynek', fire: 'strzał (seria)', spec: 'Special', run: 'bieg' };
  let ANG = 20, POSE = 'rest';
  function aimAt(deg, n = 12) {
    ANG = deg; const a = deg * Math.PI / 180;
    for (let i = 0; i < n; i++) { Input.down.clear(); Input.mouseX = G.player.x + Math.cos(a) * 240; Input.mouseY = G.player.y + Math.sin(a) * 240; HD.step(1); const p = G.player; p.x = p.px = 640; p.y = p.py = 400; }
  }
  function settle() {   // pin the rig's pose state (fire / cast = 1; Glyphs' scroll fully out) and the run speed
    const p = G.player, v = G.variant || 'staff'; p.hurtT = 0; p.invulnT = 0;
    const fwd = Math.cos(p.aim) >= 0 ? 1 : -1; p.vx = POSE === 'run' ? CONFIG.player.speed * fwd : 0; p.vy = 0;
    if (p.staff) { p.staff.flash = 0; p.staff.n = 0; p.staff.castT = 0; }
    if (G.weapon === 'staff') OCC_POSE.set(p, { clk: G.clock, fire: POSE === 'fire' ? 1 : 0, cast: POSE === 'spec' ? 1 : 0, prevCastT: 0,
      scroll0: POSE === 'spec' && v === 'glyphs' ? G.clock - 0.36 : -1e9, ally: null, ally0: -1e9 });
    G.particles.length = 0; G.texts.length = 0;
  }
  function fxMark() {   // F: the muzzle flash and one bolt along the aim (fire), a burst at the focus (Special)
    const p = G.player, m = PLAYER_MUZZLE, x = p.x + m.x, y = p.y + m.y, a = p.aim;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (POSE === 'fire') {
      glow(x, y, 12, '215,180,255', 0.8);
      const bx = x + Math.cos(a) * 24, by = y + Math.sin(a) * 24, tg = ctx.createLinearGradient(bx, by, bx - Math.cos(a) * 18, by - Math.sin(a) * 18);
      tg.addColorStop(0, 'rgba(215,180,255,0.9)'); tg.addColorStop(1, 'rgba(150,100,255,0)'); ctx.strokeStyle = tg; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - Math.cos(a) * 18, by - Math.sin(a) * 18); ctx.stroke(); glow(bx, by, 8, '235,215,255', 0.9);
    } else if (POSE === 'spec') glow(x, y, 20, '215,180,255', 0.7);
    ctx.restore();
  }
  const CW = 96, CH = 96, BELOW = 24, BIG = 3, OPTS = ['T', 'A', 'B', 'C'];
  function grab(win, zoom, draw) {
    const Sx = View.scale * View.dpr * zoom, cv = canvas;
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
      ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
      draw(); ctx.restore();
    } catch (e) { canvas.width = canvas.width; throw e; }
    const o = document.createElement('canvas'); o.width = Math.round(win.w * Sx); o.height = Math.round(win.h * Sx);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }
  const figWin = (w = CW) => { const p = G.player, back = Math.cos(ANG * Math.PI / 180) < 0; return { x0: p.x - w / 2 + (back ? -12 : 12) * w / CW, y0: p.y - (CH - BELOW), w, h: CH }; };
  const world = () => { ctx.fillStyle = COLORS.stone; ctx.fillRect(-1e4, -1e4, 2e4, 2e4); settle(); PLAYER_MUZZLE.at = -1e9; drawWorld(1); if (ST.fx && PLAYER_MUZZLE.at > -1e9) fxMark(); };
  const selOf = (v, o) => Object.assign({}, ...VARS.map(k => ({ [k]: eff(k) })), { [v]: o });
  function shootLook(v, zoom) { const out = {}; for (const o of OPTS) { applyLooks(selOf(v, o)); out[o] = grab(figWin(), zoom, world); } applyLooks(selOf(v, 'T')); return out; }
  function withScene(f) { const savedAT = AT; AT = 1.7; try { return f(); } finally { applyLooks({ staff: 'T', glyphs: 'T', summoner: 'T' }); SIGN.opt = 'T'; POSE = 'rest'; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; } }
  const stateKey = () => JSON.stringify([PICK, ST.fx, ST.crowdToday]);
  const CACHE = {};
  function cached(key, f) { if (CACHE[key]) return CACHE[key]; for (const k of Object.keys(CACHE)) if (k[0] === key[0]) delete CACHE[k]; return (CACHE[key] = f()); }
  const gridOf = v => cached('g' + v + stateKey(), () => withScene(() => { base('staff', v === 'staff' ? null : v); return ANGLES.map(a => { aimAt(a); return POSES.map(ps => { POSE = ps; return shootLook(v, 1); }); }); }));
  const bigOf = v => cached('b' + v + ST.ang + ST.pose + stateKey(), () => withScene(() => { base('staff', v === 'staff' ? null : v); aimAt(ANGLES[ST.ang]); POSE = POSES[ST.pose]; return shootLook(v, BIG); }));
  const CRW = 300, CRH = 168;
  function lineupOf() {   // the three variants at rest, today and picked (2x + 1:1), and in a crowd of 7 Husks at 1:1
    return cached('l' + stateKey(), () => withScene(() => {
      const res = {};
      for (const v of VARS) {
        const p = base('staff', v === 'staff' ? null : v); aimAt(20); POSE = 'rest'; res[v] = {};
        for (const o of ['T', 'P']) { applyLooks(o === 'T' ? { staff: 'T', glyphs: 'T', summoner: 'T' } : selOf(v, eff(v))); res[v][o] = { z: grab(figWin(), 2, world), one: grab(figWin(), 1, world) }; }
        for (let i = 0; i < 7; i++) HD.spawn('husk');
        aimAt(20, 60);
        G.enemies.forEach((e, i) => { const a = -2.7 + i * 0.92, d = 46 + (i % 3) * 26; e.x = e.px = p.x + Math.cos(a) * d * 1.5 + 18; e.y = e.py = p.y + Math.sin(a) * d * 0.75; e.state = 'chase'; e.cd = 9; e.t = 0; });
        aimAt(20, 6);
        applyLooks(ST.crowdToday ? { staff: 'T', glyphs: 'T', summoner: 'T' } : selOf(v, eff(v)));
        res[v].crowd = grab({ x0: p.x - CRW / 2 + 16, y0: p.y - CRH / 2 - 14, w: CRW, h: CRH }, 1, world);
      }
      return res;
    }));
  }
  const CARD = { x0: 852, y0: 362, w: 376, h: 98 }, CARDZ = { x0: 852, y0: 362, w: 150, h: 98 };
  function hubOf() {   // the Occultist's class card in the real hub, for the chosen variant: Today / A / B / C, with the look picks
    const hv = VARS[ST.hv];
    return cached('h' + hv + stateKey(), () => withScene(() => {
      base('staff', hv === 'staff' ? null : hv); HD.Save.data.weapon = 'staff';
      G.state = 'hub'; G.classOpen = null; G.pactOpen = false; G.weekOpen = false; G.tip = null; applyLooks(selOf('staff', eff('staff')));
      applyLooks({ staff: eff('staff'), glyphs: eff('glyphs'), summoner: eff('summoner') });
      const hub = () => { UI.begin(); drawBackdrop(); drawHub(); };
      const out = {};
      for (const o of OPTS) { SIGN.opt = o; out[o] = { z: grab(CARDZ, 2, hub), one: grab(CARD, 1, hub) }; }
      return out;
    }));
  }
  let pending = null;
  function need(key, f) { if (pending === key) return; pending = key; ST.err = ''; setTimeout(() => { try { f(); } catch (e) { ST.err = String(e && e.message || e); console.error(e); } pending = null; }, 30); }

  // ----------------------------------------------------------------------------------------------------------------- topics
  const TOPICS = [
    { id: 'staff', v: 'staff', tab: 'Staff', title: 'Staff (podstawa): bojowy mag', pose: 0, opts: {
        A: ['Stuła', 'dzisiejszy wysoki kaptur i szata do ziemi + szeroka kościana stuła przez ramię, spływa z tyłu, trzy runy na stule'],
        B: ['Iglice', 'okrągły kaptur, za głową trzy żelazne iglice z iskrą (jak rogi kostura), krótki nabijany naramiennik, szata do kolan'],
        C: ['Wysoki kołnierz', 'sztywny kołnierz-wachlarz za głową z kościanym brzegiem, przylegający kaptur, szata do ziemi, pas z kościaną klamrą'] },
      note: 'Kostur i ręka zasłaniają cały przód tułowia, więc strój żyje na głowie, plecach i dole szaty. A to opcja ostrożna (dzisiejsza sylwetka + element), B i C zmieniają sylwetkę.',
      look: 'czy w 1:1 sylwetka Staffa różni się od Glyphs i Bindera, i czy kostur nie gubi się na tle stroju' },
    { id: 'glyphs', v: 'glyphs', tab: 'Glyphs', title: 'Glyphs: skryba run-pułapek', pose: 2, opts: {
        A: ['Ogon kaptura', 'okrągły kaptur z długim ogonem zwisającym na plecy, pas z pergaminowymi paskami, szata do kolan'],
        B: ['Talizmany', 'zasłona na dolnej części twarzy, papierowe talizmany przypięte do kaptura i rąbka, bez strzępów'],
        C: ['Torba skryby', 'miękka szeroka czapka na kapturze, torba u tylnego biodra ze zwojami w tubach, pasek przez pierś'] },
      note: 'Zwój unosi się przed postacią w Specialu (0.97.83). Ryzyko C: pasek przez pierś przypomina kołczan Rangera; ryzyko B: dużo jasnych drobiazgów.',
      look: 'Special (E): czy strój nie gryzie się z jasnym zwojem; w tłumie: czy jasne paski czytają się jako postać, nie jako śmieci' },
    { id: 'summoner', v: 'summoner', tab: 'Binder', title: 'Binder: przywoływacz demona', pose: 0, opts: {
        A: ['Rogi', 'kaptur z dwoma kościanymi rogami do tyłu (jak maska demona i czaszka), łańcuch w pasie z kajdanami, poszarpane strzępy'],
        B: ['Kościana maska', 'kościana półmaska z jednym otworem na oko (jak demon), całun do ziemi z poszarpanym brzegiem, czaszka-amulet u pasa'],
        C: ['Kajdany', 'głęboki ciężki kaptur nasunięty na twarz, dwa łańcuchy wokół tułowia, łańcuch wleczony po ziemi z otwartymi kajdanami'] },
      note: 'Demon (0.97.80) ma kaptur, kościaną maskę z rogami, jedno oko i łańcuchy; A i B celowo go powtarzają, C mniej. Ryzyka: postać podobna do własnego demona; w spoczynku czaszka kostura zasłania twarz (maska B).',
      look: 'czy Binder czyta się inaczej niż Staff i Glyphs; w tłumie: czy nie mylisz siebie z demonem (demon w makiecie nie występuje)' },
    { id: 'sign', v: 'sign', tab: 'Znak w hubie', title: 'Znak klasy na karcie w hubie (#176)', opts: {
        A: ['Kostur Staffa', 'kostur C2 (żelazne rogi z iskrą) jako znak klasy, ten sam dla każdego wariantu'],
        B: ['Broń wariantu', 'znak zmienia się z wybranym wariantem: kostur / różdżka ze zwojem / kostur z czaszką'],
        C: ['Runa klasy', 'abstrakcyjna runa w kole (romb z belką), ta sama dla każdego wariantu, bez broni'] },
      note: 'Dziś karta okultysty ma za postacią kryształowy kostur z 0.96, którego żaden wariant już nie nosi. Duelist i Ranger mają za postacią swoją broń. Postać na karcie w strojach z tej makiety (wybrane lub zastępczo).',
      look: 'czy znak czyta się za postacią w 1:1 i nie walczy z kosturem, który postać trzyma' },
  ];
  const topic = id => TOPICS.find(q => q.id === id);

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
  const NAMES = { staff: 'Staff', glyphs: 'Glyphs', summoner: 'Binder', sign: 'znak' };
  const copyLine = () => 'HD-086 makieta 1: ' + TOPICS.map(T => NAMES[T.id] + ' ' + (PICK[T.id] ? PICK[T.id] + ' (' + T.opts[PICK[T.id]][0] + ')' : '—')).join(', ');
  function copyPicks() {
    const s = copyLine(); ST.copyText = s; ST.copied = 4;
    const fallback = () => {
      let ta = document.getElementById('hd086copy');
      if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd086copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); }
      ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {}
      setTimeout(() => { ta.style.display = 'none'; }, 6000);
    };
    try { navigator.clipboard.writeText(s).catch(fallback); } catch (e) { fallback(); }
  }
  function pickBar() {
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 674, 1280, 46);
    let x = 24;
    for (const k of Object.keys(DEF)) {
      const T = topic(k), s = NAMES[k] + ': ' + (PICK[k] ? PICK[k] + ' ' + T.opts[PICK[k]][0] + ' ✓' : DEF[k] + ' ' + T.opts[DEF[k]][0] + ' (zastępczo)');
      ctx.font = `800 10.5px ${FONT_UI}`; const w = ctx.measureText(s).width;
      text(s, x, 690, 10.5, PICK[k] ? '#ffe08a' : '#9fb0cc', 'left', '800'); x += w + 16;
    }
    btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybory', 1110, 678, 146, 22, ST.copied > 0, 12, 'C');
    fitText('1 / 2 / 3 = A / B / C   ·   Q W E R = poza   ·   ← → = kąt   ·   V = siatka / porównanie   ·   F = efekty   ·   Tab = następny temat   ·   Esc = lista   ·   C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
  }
  function optHead(T, o, x, y, w) {
    if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, y, w, 22); fitText('Dziś (gra 0.97.88)', x + w / 2, y + 15, w - 8, 12, '#9fb0cc', 'center', '800');
      wrapText(T.id === 'sign' ? 'Kryształowy kostur z 0.96.' : T.id === 'summoner' ? 'Zwykły kaptur, strzępy, paleta Ink.' : 'Wysoki kaptur (jak Glyphs / Staff), szata do ziemi.', x + 2, y + 36, w - 4, 10.5, '#7f8ca6', 12, '600', 2); return; }
    const on = PICK[T.id] === o, [name, desc] = T.opts[o];
    btn('pick|' + T.id + '|' + o, o + ' · ' + name + (on ? '  ✓' : ''), x, y, w, 22, on, 12.5, '123'['ABC'.indexOf(o)]);
    wrapText(desc, x + 2, y + 36, w - 4, 10.5, '#9fb0cc', 12, '600', 3);
  }
  const pend = (k, f) => { need(k, f); text(ST.err ? 'Błąd: ' + ST.err : 'Renderowanie klatek z gry…', 24, 240, 18, ST.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); };
  function topicHead(T) {
    text(T.title, 24, 66, 18, '#ffffff', 'left', '800');
    fitText(T.note, 24, 86, 1232, 11.5, '#c9d3e6', 'left', '600');
    let x = 24; const y = 100;
    if (T.id === 'sign') { VARS.forEach((v, i) => { btn('hv|' + i, 'wariant na karcie: ' + VNAME[v], x, y, 190, 22, ST.hv === i, 11, 'QWE'[i]); x += 196; }); }
    else if (ST.view === 'cmp') {
      POSES.forEach((ps, i) => { btn('pose|' + i, POSE_NAME[ps], x, y, 112, 22, ST.pose === i, 11, 'QWER'[i]); x += 116; }); x += 8;
      ANGLES.forEach((a, i) => { btn('ang|' + i, a + '° ' + ANG_NAME[a], x, y, 100, 22, ST.ang === i, 10.5); x += 104; });
    } else text('Siatka 1:1: w każdej pozie Dziś / A / B / C obok siebie, kąty w rzędach. Kliknij klatkę, żeby ją powiększyć.', x, y + 15, 11.5, '#9fb0cc', 'left', '700');
    if (T.id !== 'sign') { btn('view', ST.view === 'cmp' ? 'Siatka' : 'Porównanie', 1040, 100, 104, 22, false, 11, 'V'); btn('fx', ST.fx ? 'Efekty: wł.' : 'Efekty: wył.', 1150, 100, 106, 22, ST.fx, 11, 'F'); }
    if (ST.focus === T.id) fitText('Patrz: ' + T.look + '.', 24, 140, 1232, 12, '#ffe08a', 'left', '800');
  }
  function pageCompare(T) {
    const kg = 'g' + T.v + stateKey(), kb = 'b' + T.v + ST.ang + ST.pose + stateKey(), grid = CACHE[kg], big = CACHE[kb];
    if (!grid) return pend(kg, () => gridOf(T.v));
    if (!big) need(kb, () => bigOf(T.v));
    const cw = CW * BIG, ch = CH * BIG, gap = 14, x0 = Math.round((1280 - (4 * cw + 3 * gap)) / 2), y0 = 148;
    OPTS.forEach((o, i) => {
      const x = x0 + i * (cw + gap), on = o !== 'T' && PICK[T.id] === o;
      optHead(T, o, x, y0, cw);
      const yb = y0 + 66, bh = ch;
      if (big) ctx.drawImage(big[o], 0, 0, big[o].width, big[o].height * bh / ch, x, yb, cw, bh); else { ctx.fillStyle = '#16121f'; ctx.fillRect(x, yb, cw, bh); text('…', x + cw / 2, yb + bh / 2, 18, '#ffe08a', 'center', '800'); }
      ctx.strokeStyle = on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, yb + 0.5, cw - 1, bh - 1);
      text('3×', x + 8, yb + 16, 11, 'rgba(255,255,255,0.5)', 'left', '800');
      const c1 = grid[ST.ang][ST.pose][o], xs = x + (cw - CW) / 2, ys = yb + bh + 6;
      ctx.drawImage(c1, xs, ys, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xs + 0.5, ys + 0.5, CW - 1, CH - 1);
    });
    text(POSE_NAME[POSES[ST.pose]] + ' · cel ' + ANGLES[ST.ang] + '° (' + ANG_NAME[ANGLES[ST.ang]] + ')   ·   duże klatki 3×, pod nimi te same 1:1', 24, 664, 11.5, '#c9d3e6', 'left', '800');
  }
  function pageGrid(T) {
    const kg = 'g' + T.v + stateKey(), grid = CACHE[kg]; if (!grid) return pend(kg, () => gridOf(T.v));
    const cw = 72, chh = 96, gw = 4 * cw, gap = 10, x0 = Math.round((1280 - (4 * gw + 3 * gap) + 20) / 2), y0 = 126, rh = 104;
    POSES.forEach((ps, pi) => {
      const gx = x0 + pi * (gw + gap);
      text(POSE_NAME[ps], gx + gw / 2, y0 + 12, 12, '#ffffff', 'center', '800');
      OPTS.forEach((o, i) => { const on = o !== 'T' && PICK[T.id] === o; text(o === 'T' ? 'Dziś' : o, gx + i * cw + cw / 2, y0 + 25, 11, on ? '#ffe08a' : '#9fb0cc', 'center', '800'); });
      ANGLES.forEach((a, ai) => OPTS.forEach((o, i) => {
        const c = grid[ai][pi][o], x = gx + i * cw, y = y0 + 30 + ai * rh, on = o !== 'T' && PICK[T.id] === o, sx = (c.width - c.width * cw / CW) / 2;
        ctx.drawImage(c, sx, 0, c.width * cw / CW, c.height, x, y, cw, chh);
        ctx.strokeStyle = on ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, chh - 1);
        HIT.push({ id: 'cell|' + ai + '|' + pi, x, y, w: cw, h: chh });
      }));
    });
    ANGLES.forEach((a, ai) => { ctx.save(); ctx.translate(x0 - 10, y0 + 30 + ai * rh + chh / 2); ctx.rotate(-Math.PI / 2); fitText(a + '° ' + ANG_NAME[a], 0, 0, chh - 6, 10.5, '#c9d3e6', 'center', '700'); ctx.restore(); });
  }
  function pageSign(T) {
    const k = 'h' + VARS[ST.hv] + stateKey(), H = CACHE[k]; if (!H) return pend(k, () => hubOf());
    const zw = CARDZ.w * 2, zh = CARDZ.h * 2, gap = 14, x0 = Math.round((1280 - (4 * zw + 3 * gap)) / 2), y0 = 132;
    OPTS.forEach((o, i) => {
      const x = x0 + i * (zw + gap), on = o !== 'T' && PICK.sign === o;
      optHead(T, o, x, y0, zw);
      ctx.drawImage(H[o].z, x, y0 + 66, zw, zh); ctx.strokeStyle = on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y0 + 66.5, zw - 1, zh - 1);
      text('2×', x + 8, y0 + 82, 11, 'rgba(255,255,255,0.5)', 'left', '800');
    });
    const y1 = y0 + 66 + zh + 14;
    text('Cała karta 1:1:', 24, y1 + 12, 11.5, '#c9d3e6', 'left', '800');
    OPTS.forEach((o, i) => { const x = 140 + (i % 2) * (CARD.w + 40), y = y1 + Math.floor(i / 2) * (CARD.h + 18); text(o === 'T' ? 'Dziś' : o, x - 14, y + 18, 12, '#ffe08a', 'center', '800'); ctx.drawImage(H[o].one, x, y, CARD.w, CARD.h); });
  }
  function pageLineup() {
    const k = 'l' + stateKey(), Lr = CACHE[k];
    text('Zestawienie: trzy warianty obok siebie (spoczynek, cel w przód) i w tłumie 7 Husków', 24, 66, 18, '#ffffff', 'left', '800');
    fitText('Górny rząd: Dziś / wybrane (lub zastępczo) dla każdego wariantu, 2× i pod spodem 1:1. Dolny rząd: tłum w 1:1. Klawisz T: tłum w stroju dzisiejszym / wybranym.', 24, 86, 1232, 11.5, '#c9d3e6', 'left', '600');
    btn('crowd', ST.crowdToday ? 'Tłum: dzisiejszy strój' : 'Tłum: wybrany strój', 1060, 96, 196, 22, ST.crowdToday, 11, 'T');
    if (!Lr) return pend(k, () => lineupOf());
    const zw = CW * 2, zh = CH * 2 - 40, gap = 12, x0 = Math.round((1280 - (6 * zw + 5 * gap)) / 2), y0 = 130;
    VARS.forEach((v, vi) => ['T', 'P'].forEach((o, j) => {
      const x = x0 + (vi * 2 + j) * (zw + gap), c = Lr[v][o];
      fitText(VNAME[v] + (o === 'T' ? ' · dziś' : ' · ' + eff(v) + ' ' + topic(v).opts[eff(v)][0] + (PICK[v] ? ' ✓' : ' (zast.)')), x + zw / 2, y0 + 12, zw - 4, 11.5, o === 'T' ? '#9fb0cc' : '#ffe08a', 'center', '800');
      ctx.drawImage(c.z, 0, 0, c.z.width, c.z.height * zh / (CH * 2), x, y0 + 20, zw, zh); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y0 + 20.5, zw - 1, zh - 1);
      ctx.drawImage(c.one, x + (zw - CW) / 2, y0 + 26 + zh, CW, CH);
    }));
    const y1 = y0 + 26 + zh + CH + 10, cx0 = Math.round((1280 - (3 * CRW + 2 * 24)) / 2);
    VARS.forEach((v, vi) => { const x = cx0 + vi * (CRW + 24); text(VNAME[v] + (ST.crowdToday ? ' · dziś' : ' · ' + eff(v) + ' ' + topic(v).opts[eff(v)][0]), x, y1 + 12, 11.5, '#c9d3e6', 'left', '800'); ctx.drawImage(Lr[v].crowd, x, y1 + 18, CRW, CRH); });
  }
  function pageDecide() {
    text('HD-086, makieta 1: własny wygląd wariantów Occultista + znak klasy w hubie', 24, 64, 20, '#ffffff', 'left', '800');
    wrapText('Nieruchome klatki z gry 0.97.88, 1:1 przy 2560×1440. Wspólne dla klasy: paleta Ink i fioletowa poświata (decyzja 019); bronie i ręce z 0.97.83 bez zmian, dłonie dzisiejsze (HD-074 osobno). Każda opcja to cały strój jednego wariantu: nakrycie głowy, sylwetka szaty, akcent. Kliknij A / B / C albo otwórz temat („pokaż →”); „Zestawienie” pokazuje trzy warianty obok siebie i w tłumie.', 24, 86, 1232, 11.5, '#c9d3e6', 15);
    TOPICS.forEach((T, i) => {
      const y = 128 + i * 104;
      text(T.title, 24, y + 13, 13, '#ffe08a', 'left', '800');
      ['A', 'B', 'C'].forEach((o, j) => { btn('pick|' + T.id + '|' + o, o + ' · ' + T.opts[o][0], 24 + j * 176, y + 20, 170, 22, PICK[T.id] === o, 11.5); wrapText(T.opts[o][1], 24 + j * 176, y + 56, 168, 9.5, '#7f8ca6', 11, '600', 4); });
      btn('show|' + T.id, 'pokaż →', 558, y + 20, 76, 22, false, 11);
      wrapText('Patrz: ' + T.look + '.', 646, y + 9, 610, 10.5, '#9fb0cc', 12.5, '600', 3);
    });
    btn('page|lineup', 'Zestawienie →', 24, 552, 160, 24, false, 11.5);
    btn('page|old', 'Decyzje, na których stoi makieta', 194, 552, 250, 24, false, 11.5);
    wrapText('Nie testowane: ruch (to makieta), Twój GPU (headless Chromium), demon Bindera obok postaci, Duelist i Ranger obok (zestawienie pokazuje tylko Occultistę). Strona nic nie zapisuje.', 24, 600, 1232, 11, '#7f8ca6', 14);
  }
  const OLD = [
    'Decyzja 019 (wygląd klas): klasa = paleta (Ink) i poświata (Violet); docelowo każdy wariant dostaje cały własny wygląd. Głowa to jedyna część, której w widoku z boku nie zasłania broń ani ręka, więc nakrycie głowy niesie najwięcej. Małe detale znikają w 1:1.',
    'Dziś (wersja przejściowa z 0.97.81): Staff i Glyphs mają ten sam wysoki kaptur, Binder zwykły kaptur. Staff i Glyphs różnią się w sylwetce tylko bronią.',
    'Decyzja 025 (HD-071, 0.97.83): Staff C2 jednoręczny, Glyphs różdżka + zwój unoszący się przed postacią w Specialu, Binder czaszka E1 0,9× jedną ręką. Tu bez zmian.',
    'HD-058 (0.97.80): demon Bindera C2: kaptur, kościana maska z rogami i jednym okiem, łańcuchy z nadgarstków, fioletowe znaki.',
    'Ten temat jest pierwszym pełnym wyglądem wariantu w grze, więc ustala też regułę dla Duelista i Rangera (co wspólne dla klasy, co własne dla wariantu).',
  ];
  function pageOld() {
    text('Decyzje, na których stoi makieta', 24, 70, 18, '#ffffff', 'left', '800');
    let y = 100; OLD.forEach(l => { y += 17 * wrapText(l, 24, y, 1232, 12.5, '#c9d3e6', 17) + 12; });
    btn('page|decide', '← lista', 24, y + 6, 120, 24, false, 12);
  }
  render = function () {
    HIT.length = 0;
    if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60);
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|decide', 'Lista', 24, 12, 80, 28, ST.page === 'decide', 12);
    TOPICS.forEach((T, i) => btn('page|' + T.id, T.tab + (PICK[T.id] ? ' ✓' : ''), 112 + i * 150, 12, 144, 28, ST.page === T.id, 11.5));
    btn('page|lineup', 'Zestawienie', 712, 12, 144, 28, ST.page === 'lineup', 11.5);
    btn('page|old', 'Decyzje', 1136, 12, 120, 28, ST.page === 'old', 11);
    const T = topic(ST.page);
    if (T && T.id === 'sign') { topicHead(T); pageSign(T); }
    else if (T) { topicHead(T); if (ST.view === 'cmp') pageCompare(T); else pageGrid(T); }
    else if (ST.page === 'lineup') pageLineup();
    else if (ST.page === 'old') pageOld(); else pageDecide();
    pickBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function open(T) { ST.page = T.id; ST.view = 'cmp'; if (T.pose !== undefined) ST.pose = T.pose; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { const T = topic(a); if (T) open(T); else ST.page = a; ST.focus = null; }
    else if (k === 'view') ST.view = ST.view === 'cmp' ? 'grid' : 'cmp'; else if (k === 'fx') ST.fx = !ST.fx; else if (k === 'copy') copyPicks();
    else if (k === 'crowd') ST.crowdToday = !ST.crowdToday; else if (k === 'hv') ST.hv = +a;
    else if (k === 'pick') PICK[a] = PICK[a] === b ? null : b; else if (k === 'pose') ST.pose = +a; else if (k === 'ang') ST.ang = +a;
    else if (k === 'cell') { ST.ang = +a; ST.pose = +b; ST.view = 'cmp'; }
    else if (k === 'show') { open(topic(a)); ST.focus = a; }
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd086copy') return;
    const T = topic(ST.page), ids = TOPICS.map(q => q.id);
    if (e.code === 'Escape') { ST.page = 'decide'; ST.focus = null; }
    else if (e.code === 'KeyC') copyPicks();
    else if (e.code === 'Tab') { e.preventDefault(); const i = ids.indexOf(ST.page); open(TOPICS[(i + 1) % ids.length]); ST.focus = null; }
    else if (e.code === 'KeyT' && ST.page === 'lineup') ST.crowdToday = !ST.crowdToday;
    else if (!T) return;
    else if (/^Digit[1-3]$/.test(e.code)) { const o = 'ABC'[+e.code[5] - 1]; PICK[T.id] = PICK[T.id] === o ? null : o; }
    else if (T.id === 'sign') { if (e.code === 'KeyQ' || e.code === 'KeyW' || e.code === 'KeyE') ST.hv = 'QWE'.indexOf(e.code[3]); }
    else if (e.code === 'KeyQ' || e.code === 'KeyW' || e.code === 'KeyE' || e.code === 'KeyR') ST.pose = 'QWER'.indexOf(e.code[3]);
    else if (e.code === 'ArrowLeft') ST.ang = Math.max(0, ST.ang - 1);
    else if (e.code === 'ArrowRight') ST.ang = Math.min(ANGLES.length - 1, ST.ang + 1);
    else if (e.code === 'KeyV') ST.view = ST.view === 'cmp' ? 'grid' : 'cmp';
    else if (e.code === 'KeyF') ST.fx = !ST.fx;
  });
  window.__HD086 = { PICK, DEF, ST, TOPICS, CACHE, gridOf, bigOf, lineupOf, hubOf, applyLooks, SIGN };
  HD.setManual(true); G.state = 'title';
})();
