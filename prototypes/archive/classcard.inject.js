// Prototype (HD-056, 2026-11-01): the hub class card for the INTERIM class look (decision 019, "Interim version", confirmed by Maciej).
// python prototypes/game-proto.py prototypes/archive/classcard.inject.js <out.html>   (the real game, sizes 1:1: letterbox + devicePixelRatio)
// Part 1 is the interim figure: ONE drawing function (drawLookPlayer) that the build would call from drawPlayer AND from the hub card
// (one source of truth, decision 019). Part 2 is the class card in the hub: Today (weapon art) / A figure in the medallion /
// B a bigger figure + the weapon as a small badge, each with or without the class colour. The card shows the CHOSEN variant.
// Round 2 (Maciej 2026-11-01: the class colour stays; A or B, but in B the figure sticks out of the ring, so is the ring needed? try the weapon
// symbol behind): A2 medallion + weapon sign, B2 no ring + sign, B3 portrait panel, B4 rune circle under the feet; the sheet shows round 2 by default.
// Views: "Porównanie" (all six cards columns side by side, 1:1), "Hub" (the real hub with one layout), "Postacie" (the nine figures
// at game scale, as drawn in a run), "Sztylety Shade'a" (part 3, decision 020 point 1: both daggers drawn, three ways, in motion recorded from the
// real sim; look only, gameplay unchanged). Toolbar texts are Polish (Maciej's tool); everything drawn in the game is English. H hides the toolbar.
(() => {
  // =============================================================== part 1: the interim look (candidate for src/) =================
  // Palettes Steel / Sage / Ink (019, round 3, final); glow + eye + rune glints Ice white / Seafoam / Violet (after round 4).
  // The hands, the dash ghosts and the weapon effects stay as today (cyan).
  const LOOK_PAL = {
    melee: { cloak: ['#f4f7ff', '#bccadf', '#5d7091', '#222c46'], hood: ['#ffffff', '#c6d2e5', '#4e6082'], tat: ['rgba(120,140,185,0.95)', 'rgba(90,110,160,0)'],
      fold: 'rgba(20,30,55,0.45)', rim: 'rgba(255,255,255,0.6)', sleeve: '#8796b8', acc: ['#9fb6ff', '#3f63c9', '#1c2f6e'], acc2: '#eef2fa', metal: ['#ffffff', '#cdd7e8', '#6c7d9e'] },
    ranged: { cloak: ['#e8f0dc', '#a6ba92', '#566f50', '#212e23'], hood: ['#f0f6e6', '#97af87', '#3b5140'], tat: ['rgba(110,140,100,0.95)', 'rgba(80,110,75,0)'],
      fold: 'rgba(20,35,20,0.45)', rim: 'rgba(245,255,235,0.5)', sleeve: '#718b66', acc: ['#c08a5c', '#8a5a36', '#4a2e1a'], acc2: '#efe6cf', metal: ['#ffffff', '#d8d2c0', '#857c66'] },
    magic: { cloak: ['#bdbbee', '#5b57aa', '#29245e', '#0d0a25'], hood: ['#c8c4f2', '#504b9d', '#1a1644'], tat: ['rgba(70,64,150,0.95)', 'rgba(45,40,110,0)'],
      fold: 'rgba(4,3,20,0.55)', rim: 'rgba(210,205,255,0.5)', sleeve: '#3f3a84', acc: ['#e9e3d2', '#bdb49c', '#6e6652'], acc2: '#ece6d4', metal: ['#ffffff', '#cfd2e6', '#6b6f8e'] },
  };
  const LOOK_GLOW = { melee: { base: '170,200,255', mote: '220,234,255' }, ranged: { base: '70,225,175', mote: '160,255,215' }, magic: { base: '135,95,255', mote: '196,166,255' } };
  let RUNE = '120,240,255', SLEEVE = null;   // the accent of the figure being drawn; the arm colour (limbStroke swaps the game's cyan arm for it)

  const poly = (pts) => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); };
  const lgrad = (x0, y0, x1, y1, cs) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
  const add = (f) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  function eyeGlow(x, y, t, rx = 1.8, ry = 1.8) {
    const blink = (t % 4.3) < 0.1 ? 0.25 : 1;
    ctx.globalCompositeOperation = 'lighter'; glow(x - 0.5, y, 8, RUNE, 0.6); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#f4ffff'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry * blink, 0, 0, TAU); ctx.fill();
  }
  function defaultFace(E) {   // today's face: a void, the near eye, a fainter far one (in the class accent)
    const { r, t } = E;
    ctx.beginPath(); ctx.ellipse(r * 0.34, -r * 0.84, r * 0.16, r * 0.23, 0.15, 0, TAU); ctx.fillStyle = '#03121c'; ctx.fill();
    const blink = (t % 4.3) < 0.1 ? 0.25 : 1;
    eyeGlow(r * 0.42, -r * 0.88, t);
    ctx.fillStyle = `rgba(${RUNE},0.55)`; ctx.beginPath(); ctx.ellipse(r * 0.28, -r * 0.86, 1.2, 1.2 * blink, 0, 0, TAU); ctx.fill();
  }
  // the elements (019 interim): Blade the sallet helm, Maul the great helm (+12% body), every bow the round-1 quiver, Staff / Glyphs the
  // round-1 tall cowl; Shade and Binder today's body in the class palette (their own look comes with HD-019)
  const SALLET = {
    hood(E) { const { r } = E; return [[r * 0.58, -r * 0.92], [r * 0.5, -r * 0.62], [r * 0.12, -r * 0.52], [-r * 0.3, -r * 0.58], [-r * 0.8, -r * 0.6], [-r * 0.56, -r * 1.02], [-r * 0.06, -r * 1.36], [r * 0.4, -r * 1.22]]; },
    hoodCols: P => P.metal,
    face(E) {
      const { r } = E;
      poly([[r * 0.16, -r * 0.96], [r * 0.6, -r * 0.98], [r * 0.6, -r * 0.84], [r * 0.16, -r * 0.82]]); ctx.fillStyle = '#05101a'; ctx.fill();
      eyeGlow(r * 0.44, -r * 0.9, E.t, 2.4, 1.1);
      ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 1.06); ctx.quadraticCurveTo(-r * 0.05, -r * 1.42, r * 0.42, -r * 1.16); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2; ctx.stroke();
    },
  };
  const GREATHELM = {
    hoodPoly: true,
    hood(E) { const { r } = E; return [[r * 0.56, -r * 0.6], [r * 0.6, -r * 1.02], [r * 0.54, -r * 1.36], [r * 0.08, -r * 1.42], [-r * 0.44, -r * 1.38], [-r * 0.6, -r * 1.0], [-r * 0.56, -r * 0.6], [0, -r * 0.54]]; },
    hoodCols: P => P.metal,
    face(E) {
      const { r } = E;
      poly([[r * 0.14, -r * 1.0], [r * 0.62, -r * 1.02], [r * 0.62, -r * 0.9], [r * 0.14, -r * 0.88]]); ctx.fillStyle = '#05101a'; ctx.fill();
      poly([[r * 0.4, -r * 0.9], [r * 0.48, -r * 0.9], [r * 0.48, -r * 0.66], [r * 0.4, -r * 0.66]]); ctx.fill();
      eyeGlow(r * 0.5, -r * 0.95, E.t, 2.4, 1.0);
      ctx.beginPath(); ctx.moveTo(-r * 0.44, -r * 1.34); ctx.lineTo(r * 0.5, -r * 1.32); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
    },
  };
  const QUIVER = {
    back(E, P) {
      const { r } = E;
      ctx.save(); ctx.translate(-r * 0.42, -r * 0.42); ctx.rotate(-0.42);
      for (let i = 0; i < 3; i++) {
        const ax = (i - 1) * r * 0.11, top = -r * (1.3 + (i % 2) * 0.12);
        ctx.beginPath(); ctx.moveTo(ax, -r * 0.7); ctx.lineTo(ax, top + r * 0.1); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#c9a77c'; ctx.lineWidth = 1.2; ctx.stroke();
        poly([[ax, top], [ax + r * 0.12, top + r * 0.3], [ax, top + r * 0.22], [ax - r * 0.12, top + r * 0.3]]); ctx.fillStyle = i === 1 ? `rgb(${RUNE})` : P.acc2; ctx.fill(); outline(1);
      }
      roundRectPath(ctx, -r * 0.2, -r * 0.82, r * 0.4, r * 1.3, r * 0.12); ctx.fillStyle = lgrad(-r * 0.2, 0, r * 0.2, 0, P.acc); ctx.fill(); outline(1.7);
      for (const by of [-r * 0.66, r * 0.28]) { ctx.beginPath(); ctx.moveTo(-r * 0.2, by); ctx.lineTo(r * 0.2, by); ctx.strokeStyle = P.acc2; ctx.lineWidth = 1.6; ctx.stroke(); }
      ctx.restore();
    },
    overCloak(E, P) {
      const { r } = E;
      ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.5); ctx.quadraticCurveTo(r * 0.1, -r * 0.05, -r * 0.42, r * 0.28);
      ctx.lineWidth = 4.4; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = P.acc[1]; ctx.stroke();
    },
  };
  const TALLCOWL = {
    tatters: 0,
    hood(E) {
      const { r, sway } = E;
      return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.58 - sway, -r * 1.05],
        [-r * 0.52 - sway * 1.3, -r * 1.62], [-r * 0.95 - sway * 1.7, -r * 2.1], [-r * 0.28 - sway, -r * 1.72], [r * 0.3, -r * 1.24]];
    },
    cloak(E) {
      const { r, trail, hw } = E;
      return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.56, r * 0.82 + hw(0)], [r * 0.2, r * 0.9 + hw(1)], [-r * 0.2, r * 0.86 + hw(2)],
        [-r * 0.66 - trail * 0.35, r * 0.94 + hw(3)], [-r * 0.78 - trail * 0.5, r * 0.5], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]];
    },
    overCloak(E) {
      const { r, t } = E;
      ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.3); ctx.quadraticCurveTo(r * 0.42, r * 0.3, r * 0.4, r * 0.82); ctx.strokeStyle = `rgba(${RUNE},0.85)`; ctx.lineWidth = 1.6; ctx.stroke();
      for (let i = 0; i < 3; i++) { const y = r * (-0.05 + i * 0.3); add(() => glow(r * 0.37, y, 4, RUNE, 0.5 + 0.3 * Math.sin(t * 3 + i))); }
    },
    overHood(E) { const { r, sway, t } = E; add(() => glow(-r * 0.93 - sway * 1.7, -r * 2.06, 7, RUNE, 0.6 + 0.2 * Math.sin(t * 4))); },
  };
  // one look per variant id (null = the base weapon): class (palette + glow) and the element
  const LOOKS = {
    blade: { cls: 'melee', tatters: 3, ...SALLET }, rogue: { cls: 'melee' }, maul: { cls: 'melee', tatters: 2, bodyW: 1.12, ...GREATHELM },
    bow: { cls: 'ranged', tatters: 3, ...QUIVER }, volley: { cls: 'ranged', tatters: 3, ...QUIVER }, rain: { cls: 'ranged', tatters: 3, ...QUIVER },
    staff: { cls: 'magic', ...TALLCOWL }, glyphs: { cls: 'magic', ...TALLCOWL }, summoner: { cls: 'magic' },
  };
  // ---- Duelist body, round 1 (Maciej 2026-11-01: "the problem is not only the daggers but the Duelist figure as a whole") ----------------------
  // T = the interim look (019). D1: a darker steel (the near-white read as a ghost), a pauldron where the sword arm starts, a belt.
  // D2: D1 + a shorter coat and two booted legs that stride when moving (the body stands on the floor instead of floating).
  // D3: D2 + a short cape from the far shoulder, lined in the class colour, flowing back. The heads stay per variant (Blade sallet, Maul great
  // helm, Shade hood). Only the Duelist changes; Ranger and Occultist keep the interim body.
  const DUEL = { mode: 'D1' };   // the final pick (Maciej 2026-11-01): D1; the legs (D2-D4) were dropped (the figure still floats)
  const DUEL_PAL = { cloak: ['#d6deee', '#8e9cba', '#46536f', '#1b2337'], hood: ['#eef2fa', '#a9b6cf', '#47556f'], tat: ['rgba(90,108,150,0.95)', 'rgba(60,78,120,0)'],
    fold: 'rgba(12,18,36,0.5)', rim: 'rgba(255,255,255,0.45)', sleeve: '#5f6f92', acc: ['#9fb6ff', '#3f63c9', '#1c2f6e'], acc2: '#eef2fa', metal: ['#c9d3e6', '#7d8aa6', '#39445e'] };
  const BOOT = '#2a2d3d', BOOT2 = '#474c63';
  function duelLegs(E, P) {   // two booted legs under the coat; they stride while moving (E.trail grows with speed)
    const { r, t, trail } = E, mv = clamp(trail / 6, 0, 1), g = t * 13;
    for (const far of [true, false]) {
      const ph = g + (far ? Math.PI : 0), sw = Math.sin(ph) * r * 0.32 * mv, lift = Math.max(0, Math.cos(ph)) * r * 0.12 * mv;
      const hip = [far ? -r * 0.16 : r * 0.08, r * 0.4], foot = [hip[0] + sw, r * 1.1 - lift], knee = [(hip[0] + foot[0]) / 2 + r * 0.06, (hip[1] + foot[1]) / 2];
      ctx.save(); if (far) ctx.filter = 'brightness(0.7)';
      limbStroke(ctx, [hip, knee, foot], 3.6, P.cloak[2]);   // slim trousers in the coat's mid tone
      const bt = [foot[0] + (knee[0] - foot[0]) * 0.4, foot[1] + (knee[1] - foot[1]) * 0.4];   // the boot shaft up to mid-shin
      limbStroke(ctx, [bt, foot], 4.2, BOOT2);
      ctx.beginPath(); ctx.moveTo(foot[0] - r * 0.06, foot[1]); ctx.lineTo(foot[0] + r * 0.18, foot[1] + 0.5); ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = BOOT; ctx.stroke();
      ctx.restore();
    }
  }
  function duelCoat(E) {   // the cloak cut to a coat: the hem at the knee, a split at the back
    const { r, trail, hw } = E;
    return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.44, -r * 0.05], [r * 0.38, r * 0.44 + hw(0) * 0.6], [r * 0.08, r * 0.52 + hw(1) * 0.6], [-r * 0.14, r * 0.42],
      [-r * 0.4 - trail * 0.25, r * 0.56 + hw(3) * 0.6], [-r * 0.6 - trail * 0.4, r * 0.36], [-r * 0.6 - trail * 0.2, r * 0.02], [-r * 0.36, -r * 0.5]];
  }
  function duelBelt(E, P) {
    const { r } = E;
    ctx.beginPath(); ctx.moveTo(-r * 0.58, r * 0.14); ctx.quadraticCurveTo(-r * 0.05, r * 0.22, r * 0.44, r * 0.1);
    ctx.lineWidth = 4.2; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#3a3245'; ctx.stroke();
    roundRectPath(ctx, r * 0.1, r * 0.08, r * 0.18, r * 0.15, 2); ctx.fillStyle = P.metal[1]; ctx.fill(); outline(1);
  }
  function duelPauldron(E, P) {   // a plate over the sword shoulder (drawn after the arm, so the arm comes out from under it)
    const { r } = E;
    ctx.save(); ctx.translate(r * 0.02, -r * 0.2); ctx.rotate(0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.27, r * 0.18, 0, Math.PI * 1.02, Math.PI * 2.0); ctx.quadraticCurveTo(r * 0.05, r * 0.2, -r * 0.27, 0.5); ctx.closePath();
    ctx.fillStyle = lgrad(0, -r * 0.18, 0, r * 0.15, P.metal); ctx.fill(); outline(1.6);
    ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * 0.18, r * 0.09, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }
  function duelCape(E, P) {   // D3: a short cape from the far shoulder, its lining in the class colour, streaming back with speed
    const { r, trail, t } = E, w = Math.sin(t * 5) * 1.5;
    const pts = [[-r * 0.05, -r * 0.62], [-r * 0.7 - trail * 0.6, -r * 0.36 + w], [-r * 1.0 - trail * 1.0, r * 0.42 + w], [-r * 0.66 - trail * 0.6, r * 0.62], [-r * 0.3, r * 0.2]];
    smoothShape(ctx, pts); ctx.fillStyle = 'rgba(170,200,255,0.9)'; ctx.fill(); outline(1.6);
    ctx.save(); ctx.translate(r * 0.12, -r * 0.08); smoothShape(ctx, pts); ctx.fillStyle = lgrad(0, -r * 0.6, 0, r * 0.5, [P.cloak[1], P.cloak[2]]); ctx.fill(); ctx.restore();
  }
  const DUEL_LOOK = {
    D1: { overCloakD: duelBelt, overArm: duelPauldron },
    D2: { overCloakD: duelBelt, overArm: duelPauldron, legs: duelLegs, cloak: duelCoat, tatters: 0 },
    D3: { overCloakD: duelBelt, overArm: duelPauldron, legs: duelLegs, cloak: duelCoat, tatters: 0, back2: duelCape },
    D4: { overCloakD: duelBelt, overArm: duelPauldron, legs: duelLegs, cloak: duelCoat, tatters: 0, lowGuard: true },
  };
  const lookOf0 = (w, v) => LOOKS[v || w];
  const lookOf = (w, v) => { const L = lookOf0(w, v); return L.cls === 'melee' && DUEL.mode !== 'T' ? Object.assign({}, L, DUEL_LOOK[DUEL.mode], L.cloak && DUEL.mode === 'D1' ? { cloak: L.cloak } : null, { duel: DUEL.mode }) : L; };

  // ---- the Duelist's arms, round 1 (Maciej 2026-11-01 18:39: the arms are poor in every melee variant, not only Shade's) -------------
  // Today the sword hand circles a point at chest height with a short reach (0.62 r x 0.42 r), and the idle angle puts it right in front of the hood:
  // the fist sits on the face and the arm hugs the body. ARM modes keep the swings and the blade angles of the game, they move the hand:
  // A1 'guard in front': the shoulder lower, the hand's path wider and only half as steep as the blade (hand angle = th * 0.55 + 0.35), so at rest
  //    the fist is in front of the chest, below the face, and the blade still points up-forward.
  // A2 'blade forward': A1 + at rest the blade lowered to point forward (a fencer's line), the fist at the waist.
  // A3 'two hands on the Maul': A1 + the Maul held in both hands (the far hand further up the haft); Blade and Shade as A1.
  const ARM = { mode: 'T' }; let TWO_H = null;
  const ARM_MODES = { A1: { sh: [0.14, -0.18], rx: 0.72, ry: 0.44, k: 0.55, off: 0.35 }, A2: { sh: [0.14, -0.18], rx: 0.72, ry: 0.44, k: 0.55, off: 0.35, idleAdd: 1.05 },
    A3: { sh: [0.14, -0.18], rx: 0.72, ry: 0.44, k: 0.55, off: 0.35, twoHand: true } };
  function armGeom(P, r) {
    const G2 = bladeSideGeom(P, r), M = ARM_MODES[ARM.mode];
    if (!M || P.spin !== null) return G2;
    const sh = [M.sh[0] * r, M.sh[1] * r]; G2.sh = sh;
    if (P.stab !== null) { const d = r * (0.5 + 0.5 * P.stab); G2.hand = [sh[0] + Math.cos(P.th) * d, sh[1] + Math.sin(P.th) * d * 0.6]; return G2; }
    const ha = clamp(P.th * M.k + M.off, -1.0, 1.3);
    G2.hand = [sh[0] + Math.cos(ha) * r * M.rx * P.reach, sh[1] + Math.sin(ha) * r * M.ry * P.reach];
    return G2;
  }
  const DAG = { mode: 'B' };   // round 3 (Maciej 2026-11-01: B fits best): B everywhere; the Shade view still compares the grips
  function drawDagger(hand, th, L, k, rev, hot, sh, r) {   // drawSideSword, optionally in a reverse grip (the blade from the bottom of the fist, back along the forearm)
    // round 2 (Maciej 2026-11-01: B is the best, the reverse grip is a good idea but the arms looked twisted): rev 'fore' keeps the arm's normal
    // pose and only turns the blade: it hangs under the fist (round 1 swung it back over the forearm, which twisted the arm)
    let a = rev ? th + Math.PI - 0.45 : th;
    if (rev === 'fore') { a = th * 0.3 + Math.PI / 2 + 0.35; L *= 0.8; }   // the blade hangs under the fist, edge forward, and follows the swing only a little (the arm keeps its normal pose)
    SWORD_HOT = hot; drawSideSword(hand[0], hand[1], a, L, k);
  }
  function drawDaggerArm(P, G2, r, rev, hot, near) {   // a copy of drawBladeSide (16k) for one dagger hand; `behind` daggers of the near hand were drawn already
    const { sh, hand, th, L, k } = G2;
    if (P.smear) smearArc(sh[0], sh[1], r * 0.5 + L * (rev ? 0.45 : 0.85), P.smear[0], P.smear[1], 10, '170,245,255', P.smear[2]);
    if (!G2.arm) return;
    const el = jointPts(sh, hand, r * 0.36, -1);
    limbStroke(ctx, [sh, el, hand], 5, '#3aa6cc');
    if (!(near && G2.behind)) drawDagger(hand, th, L, k, rev, hot, sh, r);
    circlePath(ctx, hand[0], hand[1], 2.8); ctx.fillStyle = '#c8f6ff'; ctx.fill(); outline(1);
  }
  // the body: a copy of drawWraithProfile (16k) with the look's hooks (round 4's drawClassProfile + 0.97.76's SWORD_HOT)
  function drawLookProfile(p, x, y, vx, vy, sp, L, P) {
    const r = p.r, t = AT, a = p.aim, S = PROFILE_SCALE.player;
    const blade = G.weapon === 'blade', BP = blade ? bladeSidePose(p) : null;
    if (BP && ARM_MODES[ARM.mode] && ARM_MODES[ARM.mode].idleAdd && !p.atk && !p.spec && !p.maul && !(p.maulRec > 0) && !BP.spin && BP.stab === null) BP.th += ARM_MODES[ARM.mode].idleAdd;   // A2: the blade forward at rest
    if (BP && L.lowGuard && G.variant === 'rogue' && !p.atk && !p.spec && !BP.spin && BP.stab === null) BP.th = 0.95;   // D4 (Shade only; the long blades would leave the card): at rest the near dagger is held low and forward
    const want = Math.cos(BP ? BP.dir : a);
    if (p.atk || p.spec || !p.sideFx) p.sideFx = want < 0 ? -1 : 1;
    else if (want * p.sideFx < -0.25) p.sideFx = -p.sideFx;
    const fx = p.sideFx;
    ctx.save(); ctx.translate(x, y); PLAYER_BASE = ctx.getTransform();
    ctx.save(); ctx.scale(S, S); profileShadow(r, 0.8); ctx.restore();
    ctx.scale(fx * S, S);
    const fwd = vx * fx, bob = Math.sin(t * 3.2) * 1.6 - (p.dash ? 2 : 0);
    const lean = clamp(fwd / 1400, -0.18, 0.3) + (BP ? BP.lean : 0);
    ctx.translate(BP ? BP.shift * r : 0, bob - r * 0.15 - (L.legs ? r * 0.22 : 0)); ctx.rotate(lean);   // with legs (D2-D4) the body stands taller, the feet on the floor
    let BG = BP ? armGeom(BP, r) : null, BP2 = BP, FAR = null;
    const HOT = G.variant === 'rogue' && p.critT > 0 ? clamp(p.critT / (p.critMax || 1), 0.35, 1) : 0;
    SWORD_HOT = HOT;
    // part 3 (decision 020, point 1): Shade with both daggers. A: the far hand holds the second dagger low in front; B: as A, and the
    // second slash of the combo is the far hand's; C: both daggers in a reverse grip (blade back along the forearm)
    const dag = G.variant === 'rogue' && BP && !BP.spin && !BP.stab ? DAG.mode : 'T';
    // round 2: B2 = B with the resting far dagger held high in a guard; R2 = B with the off (far) hand in a reverse grip along the forearm;
    // R3 = both hands reversed along the forearm. REV = the near hand's grip, REVF = the far hand's
    const ALT = dag === 'B' || dag === 'B2' || dag === 'R2' || dag === 'R3', REV = dag === 'C' ? true : dag === 'R3' ? 'fore' : false, REVF = dag === 'C' ? true : (dag === 'R2' || dag === 'R3') ? 'fore' : false;
    if (dag !== 'T') {
      const rest = bladeSidePose(Object.assign({}, p, { atk: null, spec: null }));
      if (ALT && p.atk && p.atk.i === 1) { FAR = { P: BP, G: armGeom(BP, r) }; BP2 = rest; BG = armGeom(rest, r); }
      else { const fp = Object.assign({}, rest, { th: dag === 'B2' || L.lowGuard ? -0.6 : REVF === true ? 0.2 : 0.3 }); FAR = { P: fp, G: armGeom(fp, r) }; }
    }
    if (BG && BG.behind) { if (dag === 'T') drawSideSword(BG.hand[0], BG.hand[1], BG.th, BG.L, BG.k); else drawDagger(BG.hand, BG.th, BG.L, BG.k, REV, HOT, BG.sh, r); }
    if (FAR) {   // the far arm and dagger: behind the body, a step back and darker
      ctx.save(); ctx.translate(-r * 0.16, r * 0.03); ctx.filter = 'brightness(0.68)';
      SLEEVE = P.sleeve; drawDaggerArm(FAR.P, FAR.G, r, REVF, HOT); SLEEVE = null; ctx.restore();
    }
    const trail = Math.min(sp, 700) * 0.035;
    const hemWave = i => Math.sin(t * 6 + i * 1.7) * 1.5;
    const sway = Math.sin(t * 3) * 2 + trail * 0.25;
    const E = { r, t, trail, sway, hw: hemWave, fx };
    ctx.save(); if (L.bodyW) ctx.scale(L.bodyW, 1);   // the Maul: a wider body (the weapon is drawn after the restore, unscaled)
    if (L.back2) L.back2(E, P);   // D3's cape
    if (L.back) L.back(E, P);
    if (L.legs) L.legs(E, P);   // D2 / D3: legs under the coat
    const nT = L.tatters === undefined ? 4 : L.tatters;
    for (let i = 0; i < nT; i++) {
      const x0 = -r * 0.55 + i * r * 0.28 * (4 / Math.max(nT, 1)) * 0.75, y0 = r * 0.58, len = r * (0.55 + 0.25 * ((i * 7) % 3)) + trail;
      const pts = [];
      for (let k = 0; k <= 4; k++) { const u = k / 4; pts.push([x0 - u * (r * 0.35 + trail * 0.9), y0 + u * len * 0.6 + Math.sin(t * 8 + i * 1.9 - u * 3) * 2.4 * u]); }
      ribbonPath(ctx, pts, 7, 0.6);
      const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[4][0], pts[4][1]); g.addColorStop(0, P.tat[0]); g.addColorStop(1, P.tat[1]);
      ctx.fillStyle = g; ctx.fill();
    }
    const cloak = L.cloak ? L.cloak(E) : [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hemWave(0)],
      [r * 0.12, r * 0.74 + hemWave(1)], [-r * 0.16, r * 0.62 + hemWave(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hemWave(3)],
      [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]];
    smoothShape(ctx, cloak);
    ctx.fillStyle = vGrad(-r * 0.7, r * 0.9, [[0, P.cloak[0]], [0.3, P.cloak[1]], [0.7, P.cloak[2]], [1, P.cloak[3]]]); ctx.fill(); outline(2);
    ctx.strokeStyle = P.fold; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (const s of [0, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.05 - s * r * 0.25, -r * 0.3); ctx.quadraticCurveTo(-r * 0.2 - s * r * 0.3, r * 0.2, -r * 0.3 - s * r * 0.3 - trail * 0.2, r * 0.6 + hemWave(s)); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.62, -2.3, -1.1); ctx.strokeStyle = P.rim; ctx.lineWidth = 1.6; ctx.stroke();
    if (L.overCloak) L.overCloak(E, P);
    if (L.overCloakD) L.overCloakD(E, P);   // the Duelist rounds: the belt
    const hood = L.hood ? L.hood(E) : [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62],
      [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]];
    if (L.hoodPoly) poly(hood); else smoothShape(ctx, hood);
    const HC = L.hoodCols ? L.hoodCols(P) : P.hood;
    ctx.fillStyle = vGrad(-r * 1.3, -r * 0.5, [[0, HC[0]], [0.55, HC[1]], [1, HC[2]]]); ctx.fill(); outline(1.6);
    ctx.strokeStyle = P.fold; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-r * 0.45 - sway * 0.7, -r * 1.05); ctx.quadraticCurveTo(-r * 0.05, -r * 0.95, r * 0.18, -r * 0.82); ctx.stroke();
    if (L.face) L.face(E, P); else defaultFace(E);
    if (L.overHood) L.overHood(E, P);
    ctx.restore();
    SLEEVE = P.sleeve;
    if (L.overArm) L.overArm({ r }, P);   // the Duelist rounds: a pauldron on the sword shoulder, under the arm
    if (BP && BG && BG.arm && !BG.behind && G.variant === 'maul' && ARM_MODES[ARM.mode] && ARM_MODES[ARM.mode].twoHand) {   // A3: the far hand up the haft
      const h2 = [BG.hand[0] + Math.cos(BG.th) * r * 0.34, BG.hand[1] + Math.sin(BG.th) * r * 0.34], s2 = [-r * 0.06, -r * 0.22];
      ctx.save(); ctx.filter = 'brightness(0.7)'; limbStroke(ctx, [s2, jointPts(s2, h2, r * 0.42, -1), h2], 5, '#3aa6cc');
      ctx.restore(); TWO_H = h2;
    }
    if (BP) { if (dag === 'T') drawBladeSide(BP, BG, r); else drawDaggerArm(BP2, BG, r, REV, HOT, true); }
    if (TWO_H) { circlePath(ctx, TWO_H[0], TWO_H[1], 2.8); ctx.fillStyle = '#9fc4d6'; ctx.fill(); outline(1); TWO_H = null; }   // A3: the far fist over the haft
    else if (G.weapon === 'staff') drawStaffSide(p, r);
    else {
      const ca = Math.abs(Math.cos(a)), sa = Math.sin(a);
      const sh = [r * 0.12, -r * 0.36], hand = [ca * r * 0.92, -r * 0.1 + sa * r * 0.8];
      const el = [(sh[0] + hand[0]) / 2 - r * 0.08, (sh[1] + hand[1]) / 2 + r * 0.14];
      limbStroke(ctx, [sh, el, hand], 5, '#3aa6cc');
      circlePath(ctx, hand[0], hand[1], 2.6); ctx.fillStyle = '#c8f6ff'; ctx.fill(); outline(1);
      markPlayerMuzzle(hand[0], hand[1]);
    }
    SLEEVE = null;
    ctx.restore();
  }
  // THE one function (decision 019): drawPlayer in a run and the hub card both call it. o.glowR: the ground glow's radius (the hub keeps it
  // inside the medallion). Reads G.weapon / G.variant like drawPlayer does (the hub sets them for the card being drawn).
  function drawLookPlayer(p, x, y, o = {}) {
    const L = lookOf(G.weapon, G.variant), P = L.duel ? DUEL_PAL : LOOK_PAL[L.cls], GL = LOOK_GLOW[L.cls], r = p.r, t = AT;
    RUNE = GL.mote;
    ctx.save();
    if (p.hurtT > 0 && Math.floor(p.hurtT * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.globalCompositeOperation = 'lighter';
    glow(x, y, o.glowR || 56, GL.base, p.invulnT > 0 ? 0.42 : 0.22);
    if (p.hidden > 0) { ctx.globalAlpha *= 0.5; ctx.filter = 'brightness(0.35)'; }
    if (!(p.hidden > 0) && G.player && armorNow(p) < 1) {
      glow(x, y - 16, 34, '235,245,255', 0.28);
      ctx.beginPath(); ctx.ellipse(x, y + 2, r + 10, (r + 10) * 0.42, 0, 0, TAU); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(235,245,255,0.75)'; ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    const vx = p.dash ? p.dash.dx * 600 : p.vx, vy = p.dash ? p.dash.dy * 600 : p.vy;
    drawLookProfile(p, x, y, vx, vy, Math.hypot(vx, vy), L, P);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const oa = t * 1.3 + i * TAU / 3; glow(x + Math.cos(oa) * r * 1.7, y + Math.sin(oa) * r * 1.2 - 3, 4, GL.mote, 0.7); }
    ctx.globalCompositeOperation = 'source-over';
    if (G.weapon === 'bow') drawBow(p, x, y);
    ctx.restore();
  }
  const ORIG_LS = limbStroke, ORIG_DP = drawPlayer, ORIG_WA = drawWeaponArt;   // drawPlayer: replaced in part 3 (Shade view only)
  limbStroke = function (g, pts, w, color, o) { return ORIG_LS(g, pts, w, SLEEVE && color === '#3aa6cc' ? SLEEVE : color, o); };

  // =============================================================== part 2: the hub class card ======================================
  const ST = { final: true, view: 'hub', layout: 'F', ccol: true, round: 3, flip: true, pick: { blade: null, bow: null, staff: null }, sel: 'blade', guides: false, hover: true };
  const CC = { melee: '170,200,255', ranged: '70,225,175', magic: '135,95,255' };   // the class colour = its glow (019)
  const POSE = {};   // an idle player per variant, snapshotted from the real simulation (the hub has no player of its own)
  const snap = p => { const o = {}; for (const k in p) { const v = p[k]; if (typeof v === 'function') continue; try { o[k] = v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v; } catch (e) { /* skip */ } } return o; };
  function unlockAll() { const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; }
  variantOpen = () => true;   // the prototype lets every variant be chosen (in-memory save only)
  function recordPoses() {
    unlockAll();
    for (const w of ['blade', 'bow', 'staff']) for (const v of [null, ...variantsOf(w).map(q => q.id)]) {
      HD.Save.data.weapon = w; (HD.Save.data.variants || (HD.Save.data.variants = {}))[w] = v;
      HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(30);
      POSE[v || w] = Object.assign(snap(G.player), { hurtT: 0, invulnT: 0, hidden: 0, critT: 0, vx: 0, vy: 0, dash: null });
    }
    for (const w of ['blade', 'bow', 'staff']) HD.Save.data.variants[w] = null;
  }
  // the hub pose: aim a little down and forward so the weapon stays low (round 1: the Duelist's raised sword reached the class name)
  // the hub pose = the run's idle pose, aimed a little down (a shoulder-rest pose was tried: the blade hid behind the head and the hand
  // floated by the face). A clips the weapon at the ring; B keeps it clear of the text by a smaller scale and a text column 16 px further right.
  const HUB_AIM = { blade: 0.55, bow: 0.25, staff: 0.35 };
  function drawFigure(w, v, x, y, s, glowR) {
    const ow = G.weapon, ov = G.variant; G.weapon = w; G.variant = v;
    const p = Object.assign({}, POSE[v || w], { aim: HUB_AIM[w], sideFx: 1 });
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    try { drawLookPlayer(p, 0, 0, { glowR }); } finally { G.weapon = ow; G.variant = ov; ctx.restore(); }
  }
  // one medallion: Today = the weapon art; A = the figure inside the ring (clipped by it); B = a bigger figure standing in the card,
  // its head out of the ring, the weapon art as a small badge by its feet. cc: the class colour on the ring, the disc and the card's edge.
  function medallion(layout, cc, w, v, cx, cy, sel) {
    const rgb = cc ? CC[weaponClass(w)] : w === 'staff' ? '190,140,255' : '95,243,255';
    if (layout === 'T') {
      if (!cc) return ORIG_WA(w, cx, cy, 1, sel);
      ring(rgb, cx, cy, sel, cc); return drawWeaponArt(w, cx, cy, 1, sel, AT, true);
    }
    if (layout === 'A') {
      ring(rgb, cx, cy, sel, cc, true);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 30, 0, TAU); ctx.clip();
      drawFigure(w, v, cx - 2, cy + 16, 1.04, 26);
      ctx.restore();
      ctx.lineWidth = cc ? 1.6 : 1.2; ctx.strokeStyle = `rgba(${rgb},${sel ? 0.65 : 0.32})`; ctx.beginPath(); ctx.arc(cx, cy, 31, 0, TAU); ctx.stroke();
      return;
    }
    if (layout === 'A2') {   // round 2: A + the weapon as a sign in the class colour behind the figure
      ring(rgb, cx, cy, sel, cc, true);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 30, 0, TAU); ctx.clip();
      weaponSign(w, cx + 2, cy - 2, 0.95, rgb, sel ? 0.34 : 0.26);
      drawFigure(w, v, cx - 2, cy + 16, 1.04, 26);
      ctx.restore();
      ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${rgb},${sel ? 0.65 : 0.32})`; ctx.beginPath(); ctx.arc(cx, cy, 31, 0, TAU); ctx.stroke();
      return;
    }
    if (layout === 'B2' || layout === 'F') {   // round 2: no ring; a big weapon sign behind a bigger figure. F (the final pick, Maciej 2026-11-01): B2 with B4's smaller sign
      if (layout === 'F') weaponSign(w, cx + 4, cy - 6, 1.05, rgb, sel ? 0.3 : 0.22); else weaponSign(w, cx + 4, cy - 3, 1.2, rgb, sel ? 0.3 : 0.22);
      drawFigure(w, v, cx - 10, cy + 19, 1.12, 30);
      return;
    }
    if (layout === 'B3') {   // round 2: a tall portrait panel the height of the card; the figure is clipped by it (nothing sticks out)
      const x0 = cx - 38, y0 = cy - 35, pw = 76, ph = 70;
      ctx.save(); roundRectPath(ctx, x0, y0, pw, ph, 10); ctx.fillStyle = 'rgba(6,4,14,0.6)'; ctx.fill(); ctx.clip();
      const g = ctx.createRadialGradient(cx, y0 + ph, 4, cx, y0 + ph, 60); g.addColorStop(0, `rgba(${rgb},${sel ? 0.34 : 0.22})`); g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g; ctx.fillRect(x0, y0, pw, ph);
      weaponSign(w, cx + 3, cy - 6, 1.0, rgb, sel ? 0.3 : 0.22);
      drawFigure(w, v, cx - 4, y0 + ph - 13, 1.2, 30);
      ctx.restore();
      roundRectPath(ctx, x0, y0, pw, ph, 10); ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${rgb},${sel ? 0.7 : 0.35})`; ctx.stroke();
      return;
    }
    if (layout === 'B4') {   // round 2: no ring; a rune circle on the floor under the feet (seen from the side) + the weapon sign behind
      weaponSign(w, cx + 4, cy - 6, 1.05, rgb, sel ? 0.26 : 0.18);
      const fx = cx - 10, fy = cy + 21;
      ctx.save(); ctx.translate(fx, fy); ctx.scale(1, 0.26);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30); g.addColorStop(0, `rgba(${rgb},${sel ? 0.5 : 0.32})`); g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = `rgba(${rgb},${sel ? 0.85 : 0.55})`; ctx.beginPath(); ctx.arc(0, 0, 27, 0, TAU); ctx.stroke();
      ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      drawFigure(w, v, fx, fy - 2, 1.12, 30);
      return;
    }
    if (layout === 'B5' || layout === 'B6' || layout === 'B7') {   // round 3 (Maciej: B2 over B4; B4's circle sat behind the figure, not under the feet)
      weaponSign(w, cx + 4, cy - 3, 1.2, rgb, sel ? 0.3 : 0.22);
      const fx = cx - 10, fy = cy + 19, A = sel ? 1 : 0.7;
      const floorEll = (rx, ry, a0, a1) => { ctx.beginPath(); ctx.ellipse(fx, fy, rx, ry, 0, a0, a1); };
      if (layout === 'B5') {   // a rune ring on the floor round the feet: its back half behind the figure, its front half over the feet
        floorEll(26, 6.5, 0, TAU); ctx.fillStyle = `rgba(${rgb},${0.14 * A})`; ctx.fill();
        floorEll(26, 6.5, Math.PI, TAU); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${rgb},${0.55 * A})`; ctx.stroke();
        floorEll(19, 4.6, Math.PI, TAU); ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
        floorEll(9, 2.4, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();   // the contact shadow
        drawFigure(w, v, fx, fy, 1.12, 30);
        floorEll(26, 6.5, 0, Math.PI); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${rgb},${0.85 * A})`; ctx.stroke();
        floorEll(19, 4.6, 0, Math.PI); ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.strokeStyle = `rgba(${rgb},${0.6 * A})`; ctx.stroke(); ctx.setLineDash([]);
        return;
      }
      if (layout === 'B6') {   // no ring: a soft pool of the class colour on the floor and a dark contact shadow
        ctx.save(); ctx.translate(fx, fy); ctx.scale(1, 0.24);
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34); g.addColorStop(0, `rgba(${rgb},${0.55 * A})`); g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill(); ctx.restore();
        floorEll(10, 2.6, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
        drawFigure(w, v, fx, fy, 1.12, 30);
        return;
      }
      // B7: a low stone step in the class tint (the top an ellipse, a short front face) the figure stands on
      const rx = 22, ry = 5.5, hh = 5;
      ctx.beginPath(); ctx.ellipse(fx, fy + hh, rx, ry, 0, 0, Math.PI); ctx.lineTo(fx - rx, fy); ctx.ellipse(fx, fy, rx, ry, 0, Math.PI, 0, true); ctx.closePath();
      ctx.fillStyle = 'rgba(14,11,28,0.95)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(${rgb},${0.35 * A})`; ctx.stroke();
      floorEll(rx, ry, 0, TAU); ctx.fillStyle = `rgba(${rgb},${0.22 * A})`; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${rgb},${0.75 * A})`; ctx.stroke();
      floorEll(9, 2.2, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
      drawFigure(w, v, fx, fy, 1.12, 30);
      return;
    }
    // B
    ring(rgb, cx, cy, sel, cc);
    drawFigure(w, v, cx - 13, cy + 19, 1.12, 30);
    badge(w, cx + 31, cy + 25, rgb, cc);
  }
  // the weapon art as a flat sign in one colour (drawn on a layer, filled with the colour inside its shape)
  const signC = document.createElement('canvas'), signX = signC.getContext('2d');
  function weaponSign(w, x, y, s, rgb, a) {
    const m = ctx.getTransform(), k = Math.hypot(m.a, m.b), R = Math.ceil(46 * s * k);
    if (signC.width !== 2 * R) signC.width = signC.height = 2 * R;
    signX.setTransform(1, 0, 0, 1, 0, 0); signX.globalCompositeOperation = 'source-over'; signX.globalAlpha = 1; signX.clearRect(0, 0, 2 * R, 2 * R);
    signX.setTransform(k, 0, 0, k, R, R);
    const keep = ctx; ctx = signX; try { if (ST.flip) ctx.scale(-1, 1); drawWeaponArt(w, 0, 0, s, false, AT, true); } finally { ctx = keep; }   // mirrored: the sign leans away from the held weapon
    signX.setTransform(1, 0, 0, 1, 0, 0); signX.globalCompositeOperation = 'source-in'; signX.fillStyle = `rgb(${rgb})`; signX.fillRect(0, 0, 2 * R, 2 * R);
    ctx.save(); ctx.globalAlpha *= a * (rgb === CC.magic ? 1.6 : 1); ctx.drawImage(signC, x - R / k, y - R / k, 2 * R / k, 2 * R / k); ctx.restore();
  }
  function ring(rgb, cx, cy, sel, cc, disc) {
    ctx.save(); ctx.translate(cx, cy);
    if (disc) { ctx.fillStyle = 'rgba(6,4,14,0.55)'; ctx.beginPath(); ctx.arc(0, 0, 31, 0, TAU); ctx.fill(); }
    const mg = ctx.createRadialGradient(0, 0, 4, 0, 0, 34); mg.addColorStop(0, `rgba(${rgb},${sel ? (cc ? 0.3 : 0.26) : (cc ? 0.18 : 0.13)})`); mg.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
    if (!disc) { ctx.lineWidth = cc ? 1.6 : 1; ctx.strokeStyle = `rgba(${rgb},${sel ? 0.5 : 0.2})`; ctx.beginPath(); ctx.arc(0, 0, 31, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  function badge(w, x, y, rgb, cc) {   // the weapon art in a small dark disc
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fillStyle = 'rgba(10,7,22,0.92)'; ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(${rgb},${cc ? 0.8 : 0.55})`; ctx.stroke();
    ctx.restore();
    drawWeaponArt(w, x, y, 0.34, false, AT, true);
  }
  // today's drawWeaponArt draws its own glow ring; `bare` skips it (the badge, the coloured Today)
  drawWeaponArt = function (id, x, y, s = 1, sel = false, t = AT, bare = false) {
    if (!bare) return ORIG_WA(id, x, y, s, sel, t);
    // skip the ring by drawing on a layer and erasing the ring's area is costly; instead draw with the ring at zero alpha
    const sv = ctx.globalAlpha; const og = ctx.createRadialGradient; let skip = 2;   // the art's first two passes are the glow disc and the ring
    ctx.createRadialGradient = function (...a) { const g = og.apply(this, a); return g; };
    const of = ctx.fill, os = ctx.stroke, me = ctx;
    me.fill = function (...a) { if (skip > 0) { skip--; return; } return of.apply(me, a); };
    me.stroke = function (...a) { if (skip > 0) { skip--; return; } return os.apply(me, a); };
    try { ORIG_WA(id, x, y, s, sel, t); } finally { delete me.fill; delete me.stroke; ctx.createRadialGradient = og; ctx.globalAlpha = sv; }
  };

  // the class card: a copy of drawHub's card (17b, 0.97.64) with the medallion swapped; `over` off in the sheet
  function drawCard(w, i, wx, y0, ww, layout, cc, live) {
    const D = Save.data, cls = weaponClass(w), name = className(cls), locked = false;
    const y = y0 + i * 92, h = 82, sel = ST.sel === w;
    const over = live && ST.hover && Input.mouseX >= wx && Input.mouseX <= wx + ww && Input.mouseY >= y && Input.mouseY <= y + h;
    if (live) UI.buttons.push({ x: wx, y, w: ww, h, onClick: () => { ST.sel = w; setWeapon(w); } });
    roundRectPath(ctx, wx, y, ww, h, 12);
    ctx.fillStyle = sel ? (cc ? `rgba(${CC[cls]},0.16)` : 'rgba(30,70,90,0.85)') : over ? 'rgba(30,24,54,0.95)' : 'rgba(18,13,34,0.92)'; ctx.fill();
    if (sel && cc) { roundRectPath(ctx, wx, y, ww, h, 12); ctx.fillStyle = 'rgba(18,13,34,0.78)'; ctx.globalCompositeOperation = 'destination-over'; ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    ctx.lineWidth = sel ? 2.5 : 1.5; ctx.strokeStyle = sel ? COLORS.cyan : 'rgba(130,110,210,0.35)'; ctx.stroke();
    if (cc) {   // the class colour: a bar on the card's left edge
      ctx.save(); roundRectPath(ctx, wx, y, ww, h, 12); ctx.clip();
      ctx.fillStyle = `rgba(${CC[cls]},${sel ? 0.95 : 0.6})`; ctx.fillRect(wx, y, 4, h); ctx.restore();
    }
    const v = ST.pick[w], V = v && VARIANT_BY_ID[v];
    medallion(layout, cc, w, v, wx + 44, y + h / 2, sel);
    const tx = wx + (TXOFF[layout] || 84);   // B-family: the text column moves right so the bigger figure keeps clear of the name
    text(name, tx, y + 24, 20, '#ffffff', 'left', '700', FONT_TITLE);
    fitText(`${WEAPON_NAMES[w]} · ${V ? V.name : 'Base'}`, tx, y + 45, ww - 190 - (tx - wx - 84), 13, V ? '#ffe08a' : COLORS.ui, 'left', '700');
    fitText(V ? withKeys(V.line) : WEAPON_DESC[w], tx, y + 64, ww - 100 - (tx - wx - 84), 12, COLORS.uiDim, 'left', '500');
    if (sel) text('EQUIPPED', wx + ww - 16, y + 24, 11, COLORS.cyan, 'right', '800');
    text('Variants ›', wx + ww - 16, y + 45, 11, over ? '#ffe08a' : COLORS.uiDim, 'right', '700');
    if (ST.guides) { ctx.save(); ctx.strokeStyle = 'rgba(255,60,60,0.9)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(tx - 2, y + 2); ctx.lineTo(tx - 2, y + h - 2); ctx.stroke(); ctx.restore(); }
  }
  const WS = ['blade', 'bow', 'staff'];
  const LAYOUT_NAME = { T: 'Today: the weapon', A: 'A: the figure in the medallion', B: 'B: a bigger figure + weapon badge',
    A2: 'A2: medallion + weapon sign behind', B2: 'B2: no ring, weapon sign behind', B3: 'B3: portrait panel + weapon sign', B4: 'B4: rune circle under the feet + sign',
    B5: 'B5: B2 + a rune ring round the feet', B6: 'B6: B2 + a glow pool and a shadow', B7: 'B7: B2 + a low step' };
  const TXOFF = { F: 100, B: 100, B2: 100, B3: 92, B4: 100, B5: 100, B6: 100, B7: 100 };
  function drawSheet() {   // round 2 (Maciej 2026-11-01: class colour yes, A or B, the ring sticking out bothers him): six layouts in the class colour, 1:1
    ctx.fillStyle = 'rgba(6,4,14,0.92)'; ctx.fillRect(0, 0, 1280, 720);
    const xs = [80, 460, 840], ys = [92, 384];
    const grid = ST.round === 3 ? [['B2', true], ['B4', true], ['B5', true], ['B6', true], ['B7', true]]
      : ST.round === 2 ? [['A', true], ['A2', true], ['B2', true], ['B', true], ['B3', true], ['B4', true]]
      : [['T', false], ['A', false], ['B', false], ['T', true], ['A', true], ['B', true]];
    grid.forEach(([L, cc], j) => {
      const x = xs[j % 3], y = ys[Math.floor(j / 3)];
      text(`${LAYOUT_NAME[L]}${cc && ST.round === 1 ? '  ·  class colour' : ''}`, x, y - 10, 12, ['A2', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7'].includes(L) ? '#ffe08a' : COLORS.cyan, 'left', '800');
      WS.forEach((w, i) => drawCard(w, i, x, y, 360, L, cc, false));
    });
  }
  function drawFigures() {   // the nine figures at the scale of a run, facing right, with their class glow
    ctx.fillStyle = 'rgba(6,4,14,0.6)'; ctx.fillRect(0, 0, 1280, 720);
    WS.forEach((w, ri) => [null, ...variantsOf(w).map(q => q.id)].forEach((v, ci) => {
      const x = 340 + ci * 300, y = 170 + ri * 190;
      const ow = G.weapon, ov = G.variant; G.weapon = w; G.variant = v;
      const p = Object.assign({}, POSE[v || w], { aim: 0, sideFx: 1 });
      try { drawLookPlayer(p, x, y); } finally { G.weapon = ow; G.variant = ov; }
      text(v ? VARIANT_BY_ID[v].name : WEAPON_NAMES[w], x, y + 44, 14, '#ffffff', 'center', '800');
      if (ci === 0) text(className(weaponClass(w)), 80, y, 18, '#ffe08a', 'left', '800');
    }));
  }

  // ---------------------------------------------------------------- part 3: Shade's two daggers (decision 020, point 1; look only) -----
  // Motion recorded from the real simulation (Shade, Pact 0, no talents): slashes, vanish, the ambush and its crit window, a dash.
  const REC = [], LOOP = 380;
  const SH = { zoom: 2, slow: false, cmp: 'body' };   // cmp: 'body' = the Duelist's body rounds (daggers B), 'dag' = the dagger grips
  function recordShade() {
    recordMotion('rogue', REC); recordMotion(null, RECS.blade); recordMotion('maul', RECS.maul);
  }
  const RECS = { rogue: REC, blade: [], maul: [] };
  function recordMotion(v, out) {   // the same input script for Blade (combo, lunge), Shade (slashes, vanish, ambush) and Maul (slam, Quake)
    unlockAll(); HD.Save.data.weapon = 'blade'; HD.Save.data.variants.blade = v;
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0;
    for (let i = 0; i < LOOP; i++) {
      Input.down.clear(); Input.mouseX = Math.max(1000, G.player.x + 360); Input.mouseY = 400;   // the aim stays ahead during the walk
      if (i >= 20 && i < 90) Input.down.add('Mouse0');                        // slashes (the combo alternates)
      if (i === 120) { Input.down.add('Mouse2'); Input.specialAt = G.clock; } // vanish
      if (i > 120 && i < 124) Input.down.add('Mouse2');
      if (i >= 170 && i < 240) Input.down.add('Mouse0');                       // the ambush, then the crit window
      if (i >= 245 && i < 330) Input.down.add('KeyD');                         // a walk (the legs of D2 / D3 stride)
      if (i === 320) { Input.down.add('Space'); Input.dashAt = G.clock; }      // then a dash
      HD.step(1);
      out.push(Object.assign(snap(G.player), { hurtT: 0 }));
    }
    Input.down.clear(); Input.clear(); HD.Save.data.variants.blade = null;
  }
  const SPHASE = i => i < 20 ? 'idle' : i < 110 ? 'slashes' : i < 170 ? 'vanish' : i < 245 ? 'ambush + crit window' : i < 320 ? 'walk' : i < 345 ? 'dash' : 'idle';
  const DOPTS = [['G', 'Today (game)'], ['B', 'B  round 1'], ['B2', 'B2  far guard high'], ['R2', 'R2  off hand reversed'], ['R3', 'R3  both reversed']];   // round 2 (Maciej: B; reverse grip with natural arms)
  const BOPTS = [['G', 'Today (game)'], ['T', 'T  019 body + daggers B'], ['D1', 'D1  darker, pauldron, belt'], ['D2', 'D2  coat + legs'], ['D3', 'D3  + short cape'], ['D4', 'D4  D2 + low guard']];
  function setupShade() {
    HD.Save.data.weapon = 'blade'; HD.newRun(45); G.state = 'play'; HD.setGod(true); HD.setManual(true); HD.setBot(false); HD.step(120); HD.killAll(); HD.step(3);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 420;
  }
  const AOPTS = [['G', 'Today (game)'], ['T', 'D1, arms today'], ['A1', 'A1  guard in front'], ['A2', 'A2  blade forward'], ['A3', 'A3  A1 + two-handed Maul']];
  function drawDuelScene() {
    G.pickups.length = 0; G.corpses.length = 0;
    const f = SH.frame != null ? SH.frame : Math.floor((performance.now() / 1000) * 60 * (SH.slow ? 0.25 : 1)) % LOOP, z = SH.zoom === 2 ? 1.45 : 1, gap = 212;
    [[null, 'Blade'], ['rogue', 'Shade'], ['maul', 'Maul']].forEach(([v, vn], ri) => {
      const y = 200 + ri * 142, R = RECS[v || 'blade'];
      if (!R.length) return;
      text(vn, 70, y, 16, '#ffe08a', 'left', '800');
      AOPTS.forEach(([k, name], i) => {
        const x = 230 + i * gap, q = Object.assign({}, R[f]);
        const ow = G.weapon, ov = G.variant, oa = ARM.mode, od = DUEL.mode; G.weapon = 'blade'; G.variant = v; ARM.mode = k === 'G' ? 'T' : k; DUEL.mode = 'D1';
        ctx.save(); ctx.translate(x, y); ctx.scale(z, z);
        try { if (k === 'G') ORIG_DP(q, 0, 0); else drawLookPlayer(q, 0, 0); } finally { G.weapon = ow; G.variant = ov; ARM.mode = oa; DUEL.mode = od; ctx.restore(); }
        if (ri === 0) text(name, x, 110, 13, '#ffffff', 'center', '800');
      });
    });
    text(`${SPHASE(f)}${SH.slow ? '  (x0.25)' : ''}`, 640, 84, 14, '#ffe08a', 'center', '800');
  }
  function drawShadeScene() {
    if (ST.final) return drawDuelScene();
    G.pickups.length = 0; G.corpses.length = 0;   // an empty floor (the cleared room drops Embers, the killed foes leave corpses)
    const f = SH.frame != null ? SH.frame : Math.floor((performance.now() / 1000) * 60 * (SH.slow ? 0.25 : 1)) % LOOP, z = SH.zoom;   // SH.frame: a fixed frame (screenshots)
    const body = SH.cmp === 'body';
    const OPTS = ST.final ? [['G', 'Today (game)'], ['D1', 'The pick: D1 + daggers B']] : body ? BOPTS : DOPTS, gap = z === 2 ? Math.min(240, 1120 / OPTS.length) : 170;
    OPTS.forEach(([k, name], i) => {
      const x = 640 + (i - (OPTS.length - 1) / 2) * gap, y = 400, q = Object.assign({}, REC[f]);
      const ow = G.weapon, ov = G.variant, om = DAG.mode, od = DUEL.mode; G.weapon = 'blade'; G.variant = 'rogue';
      if (body) { DAG.mode = 'B'; DUEL.mode = k === 'G' ? 'T' : k; } else { DAG.mode = k === 'G' ? 'T' : k; DUEL.mode = 'T'; }
      ctx.save(); ctx.translate(x, y); ctx.scale(z, z);
      try { if (k === 'G') ORIG_DP(q, 0, 0); else drawLookPlayer(q, 0, 0); } finally { G.weapon = ow; G.variant = ov; DAG.mode = om; DUEL.mode = od; ctx.restore(); }
      text(name, x, y + 26 * z + 18, 13, '#ffffff', 'center', '800');
    });
    text(`${SPHASE(f)}${SH.slow ? '  (x0.25)' : ''}`, 640, 150, 15, '#ffe08a', 'center', '800');
  }
  drawPlayer = function (p, x, y) { if (ST.view === 'shade' && p === G.player) return REC.length ? drawShadeScene() : null; return ORIG_DP(p, x, y); };

  // the hub: drawHub with its card loop replaced by drawCard (the rest of the hub is the game's own)
  const hubSrc = drawHub.toString();
  const a0 = hubSrc.indexOf('weapons.forEach((w, i) => {'), a1 = hubSrc.indexOf('// --- record ---');
  const HUB2 = (0, eval)('(' + hubSrc.slice(0, a0) + 'weapons.forEach((w, i) => window.__PCARD(w.id, i, wx, 186, ww));\n  ' + hubSrc.slice(a1) + ')');
  window.__PCARD = (w, i, wx, y0, ww) => drawCard(w, i, wx, y0, ww, ST.layout, ST.ccol, true);
  const ORIG_HUB = drawHub;
  drawHub = function () {
    if (ST.view === 'sheet') { UI.buttons.length = 0; return drawSheet(); }
    if (ST.view === 'figs') { UI.buttons.length = 0; return drawFigures(); }
    return ST.layout === 'T' && !ST.ccol ? ORIG_HUB() : HUB2();
  };

  // =============================================================== toolbar ========================================================
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexDirection: 'column', gap: '4px', font: '600 12px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.92)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550', maxWidth: '96vw' });
  ['mousedown', 'mouseup', 'click', 'contextmenu', 'wheel'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation()));
  function render() {
    bar.innerHTML = '';
    let row;
    const newRow = () => { row = document.createElement('div'); Object.assign(row.style, { display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' }); bar.appendChild(row); };
    const lab = (t, w) => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = 0.7; if (w) s.style.minWidth = w; row.appendChild(s); };
    const btn = (t, on, f, tip = '') => { const b = document.createElement('button'); b.textContent = t; b.title = tip; Object.assign(b.style, { font: 'inherit', padding: '3px 8px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid ' + (on ? '#5ff3ff' : '#3a3550'), background: on ? '#123a44' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); render(); b.blur(); }; row.appendChild(b); };
    if (ST.final) {   // the one version (Maciej 2026-11-01): the picks only; the old rounds stay behind a button
      newRow(); lab('Wersja wybrana: karta B2 z mniejszym znakiem broni (jak w B4) · Duelist D1 · sztylety B · kolor klasy');
      newRow(); lab('Widok:');
      [['hub', 'Hub'], ['figs', 'Postacie w grze'], ['shade', 'Duelist w ruchu: ręce (runda 1)']].forEach(([k, t]) => btn(t, ST.view === k, () => {
        const was = ST.view; ST.view = k; if (k === 'shade') setupShade(); else if (was === 'shade') { HD.setManual(false); HD.goHub(); } }));
      if (ST.view === 'shade') { btn(SH.zoom === 2 ? 'zoom 2×' : 'zoom 1×', SH.zoom === 2, () => { SH.zoom = 3 - SH.zoom; }); btn(SH.slow ? 'tempo ×0.25' : 'tempo ×1', SH.slow, () => { SH.slow = !SH.slow; }); }
      newRow(); lab('Ręce Duelista:');
      [['T', 'dziś'], ['A1', 'A1 · garda przed sobą'], ['A2', 'A2 · ostrze do przodu'], ['A3', 'A3 · A1 + Maul oburącz']].forEach(([k, t]) => btn(t, ARM.mode === k, () => { ARM.mode = k; }));
      if (ST.view === 'shade') lab('   rzędy: Blade / Shade / Maul · kolumny: gra dziś, D1 z dzisiejszymi rękami, A1, A2, A3 (przycisk wyżej działa w hubie i w „Postaciach w grze”)');
      newRow(); lab('Wybrany wariant:');
      for (const w of WS) {
        lab(' ' + className(weaponClass(w)));
        [null, ...variantsOf(w).map(q => q.id)].forEach(v => btn(v ? VARIANT_BY_ID[v].name : 'Base', ST.pick[w] === v, () => { ST.pick[w] = v; HD.Save.data.variants[w] = v; }));
      }
      newRow(); btn('pokaż stare rundy', false, () => { ST.final = false; ST.view = ST.view === 'shade' ? 'shade' : 'sheet'; }); lab('   H: ukryj pasek · F11: pełny ekran');
      return;
    }
    newRow(); lab('Widok:');
    if (ST.view === 'sheet') { btn(ST.round === 3 ? 'runda 3 (B2 i podłoże)' : ST.round === 2 ? 'runda 2 (kolor klasy)' : 'runda 1', true, () => { ST.round = ST.round === 3 ? 1 : ST.round + 1; }); }
    if (ST.view !== 'figs' && ST.view !== 'shade') btn(ST.flip ? 'znak broni: lustrzany (X z bronią)' : 'znak broni: jak trzymana broń', ST.flip, () => { ST.flip = !ST.flip; });
    [['sheet', 'Porównanie układów (1:1)'], ['hub', 'Hub z jednym układem'], ['figs', 'Postacie w grze'], ['shade', 'Sztylety Shade\'a (020, pkt 1)']].forEach(([k, t]) => btn(t, ST.view === k, () => {
      const was = ST.view; ST.view = k; if (k === 'shade') setupShade(); else if (was === 'shade') { HD.setManual(false); HD.goHub(); } }));
    if (ST.view === 'shade') {
      newRow(); lab('Zoom:'); [1, 2].forEach(z => btn(z + '×', SH.zoom === z, () => { SH.zoom = z; }));
      btn(SH.slow ? 'tempo ×0.25' : 'tempo ×1', SH.slow, () => { SH.slow = !SH.slow; });
      btn('porównaj: sylwetka Duelista (runda 1)', SH.cmp === 'body', () => { SH.cmp = 'body'; });
      btn('porównaj: chwyty sztyletów (runda 2)', SH.cmp === 'dag', () => { SH.cmp = 'dag'; });
      if (SH.cmp === 'body') { lab('   T: ciało z decyzji 019 · D1: ciemniejsza stal, naramiennik na ręce z bronią, pas · D2: jak D1 + krótszy płaszcz i nogi w butach (krok w marszu) · D3: jak D2 + krótka peleryna podszyta kolorem klasy · D4: jak D2, ale w spoczynku bliższy sztylet nisko przed sobą, dalszy wysoko w gardzie (ręka nie zasłania twarzy)'); return; }
      lab('   runda 2 · B: ręce na zmianę · B2: jak B, druga ręka trzyma sztylet wysoko w gardzie · R2: jak B, druga ręka chwytem odwrotnym · R3: obie ręce chwytem odwrotnym (ostrze zwisa spod pięści, ręce w zwykłej pozie)');
      return;
    }
    if (ST.view === 'hub') {
      newRow(); lab('Układ:');
      [['T', 'Dziś (broń)'], ['A', 'A'], ['A2', 'A2 · medalion + znak broni'], ['B', 'B'], ['B2', 'B2 · bez kółka, znak broni'], ['B3', 'B3 · panel portretowy'], ['B4', 'B4 · krąg pod stopami'], ['B5', 'B5 · krąg wokół stóp'], ['B6', 'B6 · poświata i cień'], ['B7', 'B7 · niski stopień']].forEach(([k, t]) => btn(t, ST.layout === k, () => { ST.layout = k; }));
      btn(ST.ccol ? 'kolor klasy: tak' : 'kolor klasy: nie', ST.ccol, () => { ST.ccol = !ST.ccol; });
    }
    newRow(); lab('Sylwetka Duelista:');
    [['T', 'T · z decyzji 019'], ['D1', 'D1 · ciemniej, naramiennik, pas'], ['D2', 'D2 · płaszcz do kolan + nogi'], ['D3', 'D3 · + krótka peleryna'], ['D4', 'D4 · D2 + niska garda']].forEach(([k, t]) => btn(t, DUEL.mode === k, () => { DUEL.mode = k; }));
    newRow(); lab('Wybrany wariant:');
    for (const w of WS) {
      lab(' ' + className(weaponClass(w)));
      [null, ...variantsOf(w).map(q => q.id)].forEach(v => btn(v ? VARIANT_BY_ID[v].name : 'Base', ST.pick[w] === v, () => { ST.pick[w] = v; HD.Save.data.variants[w] = v; }));
    }
    newRow();
    btn(ST.guides ? 'linia tekstu: tak' : 'linia tekstu: nie', ST.guides, () => { ST.guides = !ST.guides; }, 'czerwona przerywana linia = początek tekstu karty (x + 84)');
    lab('   kliknięcie karty w hubie = wybór klasy · H: ukryj pasek · F11: pełny ekran');
  }
  addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; }, true);
  addEventListener('load', () => {
    recordPoses(); recordShade();
    HD.setManual(false); HD.setBot(false); HD.goHub(); Input.clear();
    document.body.appendChild(bar); render();
  });
  window.PROTO = { ST, render, POSE, drawLookPlayer, LOOKS, SH, DAG, DUEL, ARM, RECS, REC, setupShade };
})();
