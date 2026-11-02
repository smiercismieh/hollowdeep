// HD-060 stage 1, ROUND 2 (2026-11-02): MOCKUP of the hand-and-weapon rig (decision 022, option C), STILL FRAMES ONLY, nothing moves.
// python prototypes/game-proto.py prototypes/hd060/round2.inject.js <out.html>   (the real game: its own drawing code and room; sizes 1:1: letterbox + devicePixelRatio)
// Round 1 (round1.inject.js) picked the arms: C (tapered). Round 2 redraws topics 2-5 with the weapon looks picked in HD-019 (decision 021): Maul = Sledge
// (R1-A), Shade = the hybrid (R1-C Shard blade + R3-D Stiletto guard and grip; no ribbon yet), Bow = Longbow (R3-E), Volley = Cord reel (R1-C), Downpour =
// Sky bow (R1-A). The bows sit inside the figure at its scale (x1.27 of the world). It is also the first try of the new mockup layout (board HD-061): one
// frame at a time at 3x with the options side by side and the same frames at 1:1 under them, the full grid as a second view, game effects off by default,
// keyboard keys, the picks in a bar at the bottom. Rig as in round 1: grip table, two-bone arms by IK, layers back / mid (over the torso, under the hood) / front.
// "Today" = the game 0.97.81 untouched (old weapon shapes). Drawing only: no G.rng, nothing written to G but p.sideFx (the game does that too).
(() => {
  // ----------------------------------------------------------------------------------------------------------------- state
  const PICK = { prop: 'C', wind: null, maul: null, shade: null, bow: null };   // Maciej's picks (round 1: arms C); null = not picked yet
  const DEF = { prop: 'C', wind: 'C', maul: 'C', shade: 'A', bow: 'B' };       // what another topic's columns use while a topic is not picked (shown in the bottom bar)
  const eff = k => PICK[k] || DEF[k];
  const UI = { page: 'decide', view: 'cmp', pose: 1, ang: 2, wpn: {}, fx: false, err: '' };   // fx: the game's effects (swing smears, particles, slam / Quake circles, charge rings); off by default
  const ORIG_PROFILE = drawLookProfile, ORIG_BOW = drawBow, ORIG_MARKS = drawMaulMarks, ORIG_QFX = drawQuakeFx, ORIG_SMEAR = smearArc;
  drawMaulMarks = function (a) { if (UI.fx) ORIG_MARKS(a); };
  drawQuakeFx = function () { if (UI.fx) ORIG_QFX(); };
  smearArc = function (...a) { if (UI.fx) ORIG_SMEAR(...a); };
  let RIG = null;   // null = today's drawing; otherwise the option set the rig draws with
  variantOpen = () => true;
  Sfx.play = () => {};

  // ----------------------------------------------------------------------------------------------------------------- the options
  // 1. arm and fist proportions, in body units (r = 14; the figure is drawn x1.27, so 1 unit = 1.27 px at 1:1, 2.54 device px at 2560x1440)
  const PROPS = {
    A: { name: 'Smukłe', w1: 2.6, w2: 2.6, ol: 1.7, fist: 2.7, fol: 1.0 },
    B: { name: 'Średnie', w1: 3.3, w2: 3.3, ol: 1.9, fist: 3.1, fol: 1.1 },
    C: { name: 'Zwężane', w1: 4.0, w2: 2.3, ol: 1.8, fist: 3.3, fol: 1.1 },
  };
  const ARM = { u: 0.40, f: 0.40 };              // upper arm and forearm, in r (today: 0.36 each through jointPts)
  const SH_N = [0.10, -0.26], SH_F = [0.04, -0.30];   // near / far shoulder, in r (under the hood's edge and the Duelist's pauldron)
  // 2. the raised wind-up: where the near hand goes when the weapon points up and back, and which layer the arm and the weapon sit in
  const WIND = {
    A: { name: 'Nad głową', hand: [0.40, -1.05], arm: 'front', wpn: 'front' },
    B: { name: 'Za głową', hand: [-0.22, -1.02], arm: 'mid', wpn: 'mid' },
    C: { name: 'Na barku', hand: [0.58, -0.56], arm: 'front', wpn: 'mid' },
  };
  // 3. the Maul's two hands: grip points along the weapon (body units from the grip of today's sword-shaped Maul; + = toward the head)
  const MAUL2 = {   // on the Sledge's haft (from -6 to 0.92 L, about 31 units; the head starts at 0.92 L - 9)
    A: { name: 'Dłonie razem', near: 0, far: -5 },
    B: { name: 'Rozstawione', near: 13, far: -4 },
    C: { name: 'Chwyt przesuwny', near: 13, far: -4, slide: true },   // spread while carried, the near hand slides down to the far one in the wind
  };
  // 4. Shade's two daggers at rest (hand in r, dagger angle in rad); the attacking hand follows the swing like the Blade's
  const SHADE = {
    A: { name: 'Dalsza wysoko', far: [0.78, -0.56], farTh: -0.6, near: [0.66, -0.06], nearTh: -0.25 },
    B: { name: 'Dalsza z tyłu', far: [-0.76, -0.12], farTh: 2.45, near: null },
    C: { name: 'Bliższa wysoko', near: [0.52, -0.66], nearTh: -1.2, far: [0.76, 0.0], farTh: 0.15 },
  };
  // 5. the bow inside the figure (x1.27, mirrored with it): which hand holds the grip, and how much of the vertical aim the arm follows
  const BOWO = {
    A: { name: 'Bliższa na majdanie', grip: 'near', pitch: 1 },
    B: { name: 'Dalsza na majdanie', grip: 'far', pitch: 1 },
    C: { name: 'B + płaski kąt', grip: 'far', pitch: 0.6 },
  };

  // ----------------------------------------------------------------------------------------------------------------- the rig
  const OL = () => COLORS.outline;
  const sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  function ik(sh, hand, u, f) {   // two bones, elbow on the lower side; out of reach: the arm goes straight and the forearm stretches
    const dx = hand[0] - sh[0], dy = hand[1] - sh[1], d = Math.hypot(dx, dy) || 1e-6;
    if (d >= u + f - 1e-6) return [sh[0] + dx / d * u, sh[1] + dy / d * u];
    const a = (u * u - f * f + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - a * a));
    const mx = sh[0] + dx / d * a, my = sh[1] + dy / d * a, px = -dy / d * h, py = dx / d * h;
    return my + py > my - py ? [mx + px, my + py] : [mx - px, my - py];
  }
  function taper(a, b, w0, w1, col) {   // a limb segment that narrows from w0 to w1, round ends
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, nx = -dy / d, ny = dx / d;
    ctx.beginPath(); ctx.moveTo(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2); ctx.lineTo(b[0] + nx * w1 / 2, b[1] + ny * w1 / 2);
    ctx.lineTo(b[0] - nx * w1 / 2, b[1] - ny * w1 / 2); ctx.lineTo(a[0] - nx * w0 / 2, a[1] - ny * w0 / 2); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    circlePath(ctx, a[0], a[1], w0 / 2); ctx.fill(); circlePath(ctx, b[0], b[1], w1 / 2); ctx.fill();
  }
  function armDraw(sh, hand, PR, col) {
    const el = ik(sh, hand, ARM.u * 14, ARM.f * 14), wm = (PR.w1 + PR.w2) / 2;
    taper(sh, el, PR.w1 + PR.ol, wm + PR.ol, OL()); taper(el, hand, wm + PR.ol, PR.w2 + PR.ol, OL());
    taper(sh, el, PR.w1, wm, col); taper(el, hand, wm, PR.w2, col);
  }
  function fistDraw(h, PR) { circlePath(ctx, h[0], h[1], PR.fist); ctx.fillStyle = '#c8f6ff'; ctx.fill(); ctx.lineWidth = PR.fol; ctx.strokeStyle = OL(); ctx.stroke(); }
  const dark = f => () => { ctx.save(); ctx.filter = 'brightness(0.68)'; f(); ctx.restore(); };
  // the near hand for a pose: today's A3 path in front of the body while the weapon points forward; toward the wind-up target as it points up and back
  function handFor(BP, r, WD, sh0) {
    const th = BP.th, raise = th < -1.05 ? sm((-th - 1.05) / 0.85) : 0;
    const sh = [sh0[0] * r, (sh0[1] - 0.14 * raise) * r];   // the shoulder lifts with the arm
    let hand;
    if (BP.stab !== null) { const d = r * (0.5 + 0.5 * BP.stab); hand = [sh[0] + Math.cos(th) * d, sh[1] + Math.sin(th) * d * 0.6]; }
    else {
      const ha = clamp(th * 0.55 + 0.35, -1.0, 1.3), f = [sh0[0] * r + Math.cos(ha) * r * 0.70 * BP.reach, sh0[1] * r + Math.sin(ha) * r * 0.46 * BP.reach];
      hand = [lerp(f[0], WD.hand[0] * r, raise), lerp(f[1], WD.hand[1] * r, raise)];
    }
    return { sh, hand, th, raise, lay: raise > 0.5 ? WD : { arm: 'front', wpn: 'front' } };
  }
  function weaponLen(r) { const v = G.variant; return r * BLADE_SIDE.len * (v === 'rogue' ? CONFIG.variants.rogue.bladeLen : v === 'maul' ? CONFIG.variants.maul.weaponLen : 1); }
  function swingFx(BP, sh, hand, th, L, r) {   // the game's smear / thrust streak, round the new shoulder
    if (BP.smear) smearArc(sh[0], sh[1], r * 0.5 + L * 0.85, BP.smear[0], BP.smear[1], 10, '170,245,255', BP.smear[2]);
    if (UI.fx && BP.streak > 0.02) {
      const tx = hand[0] + Math.cos(th) * L, ty = hand[1] + Math.sin(th) * L;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(190,250,255,${0.75 * BP.streak})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx - Math.cos(th) * L * 0.9, ty - Math.sin(th) * L * 0.9); ctx.lineTo(tx + Math.cos(th) * r * 0.7 * BP.streak, ty + Math.sin(th) * r * 0.7 * BP.streak); ctx.stroke(); ctx.restore();
    }
  }
  function meleeOps(p, BP, r, O, P, HOT, RL) {
    const v = G.variant, PR = PROPS[O.prop], WD = WIND[O.wind], L = weaponLen(r), col = P.sleeve;
    if (BP.spin !== null) {   // the Special's spin (unchanged, decision 022 point 4): the game's wheel, the new arm
      const G2 = bladeSideGeom(BP, r), sh = [SH_N[0] * r, SH_N[1] * r];
      RL.front.push(() => { ctx.save(); ctx.translate(0, -r * 0.12); ctx.scale(1, 0.36); smearArc(0, 0, r * 0.42 + L * 0.85, BP.spin - 2.6, BP.spin, 11, '170,245,255', 0.85 * BP.fade); ctx.restore(); });
      RL[G2.behind ? 'back' : 'front'].push(() => { SWORD_HOT = HOT; wpnDraw(G2.hand[0], G2.hand[1], G2.th, L, G2.k); if (G2.arm) { armDraw(sh, G2.hand, PR, col); fistDraw(G2.hand, PR); } });
      return;
    }
    if (v === 'rogue') return shadeOps(p, BP, r, O, P, HOT, RL);
    const N = handFor(BP, r, WD, SH_N), th = N.th, dir = [Math.cos(th), Math.sin(th)];
    RL.front.push(() => swingFx(BP, N.sh, N.hand, th, L, r));
    if (v === 'maul') {   // two hands on the haft: the far arm behind the body, its fist over the haft
      const M = MAUL2[O.maul], gn = M.slide ? lerp(M.near, 0, sm(N.raise * 1.4)) : M.near;
      const org = [N.hand[0] - dir[0] * gn, N.hand[1] - dir[1] * gn], fh = [org[0] + dir[0] * M.far, org[1] + dir[1] * M.far];
      const fsh = [SH_F[0] * r, (SH_F[1] - 0.14 * N.raise) * r];
      RL.back.push(dark(() => armDraw(fsh, fh, PR, col)));
      RL[N.lay.wpn].push(() => { wpnDraw(org[0], org[1], th, L); dark(() => fistDraw(fh, PR))(); });
    } else RL[N.lay.wpn].push(() => { SWORD_HOT = HOT; wpnDraw(N.hand[0], N.hand[1], th, L); });
    RL[N.lay.arm].push(() => { armDraw(N.sh, N.hand, PR, col); fistDraw(N.hand, PR); });
  }
  function shadeOps(p, BP, r, O, P, HOT, RL) {
    const PR = PROPS[O.prop], WD = WIND[O.wind], SO = SHADE[O.shade], L = weaponLen(r), col = P.sleeve;
    const busy = !!(p.atk || p.spec), farSwing = p.atk && p.atk.i === 1;
    const restPose = bladeSidePose(Object.assign({}, p, { atk: null, spec: null, comboT: 0 }));
    const restNear = SO.near ? { sh: [SH_N[0] * r, SH_N[1] * r], hand: [SO.near[0] * r, SO.near[1] * r], th: SO.nearTh, lay: { arm: 'front', wpn: 'front' } } : handFor(restPose, r, WD, SH_N);
    const restFar = { sh: [SH_F[0] * r, SH_F[1] * r], hand: [SO.far[0] * r, SO.far[1] * r], th: SO.farTh };
    const N = busy && !farSwing ? handFor(BP, r, WD, SH_N) : restNear;
    const F = farSwing ? handFor(BP, r, WD, SH_F) : restFar;
    const hot = HOT;
    // the far hand and its dagger: always behind the body (only what leaves the silhouette shows), darker
    RL.back.push(dark(() => { if (farSwing) swingFx(BP, F.sh, F.hand, F.th, L, r); SWORD_HOT = hot; wpnDraw(F.hand[0], F.hand[1], F.th, L); armDraw(F.sh, F.hand, PR, col); fistDraw(F.hand, PR); }));
    if (busy && !farSwing) RL.front.push(() => swingFx(BP, N.sh, N.hand, N.th, L, r));
    RL[N.lay.wpn].push(() => { SWORD_HOT = hot; wpnDraw(N.hand[0], N.hand[1], N.th, L); });
    RL[N.lay.arm].push(() => { armDraw(N.sh, N.hand, PR, col); fistDraw(N.hand, PR); });
  }
  function bowOps(p, r, O, P, fx, lean, RL) {
    const BO = BOWO[O.bow], PR = PROPS[O.prop], col = P.sleeve, W = bowCfg(), b = p.bow || { charging: false, t: 0 };
    const k = b.charging ? clamp(b.t / W.chargeTime, 0, 1) : 0, full = k >= 1;
    const phi = clamp(Math.atan2(Math.sin(p.aim), Math.cos(p.aim) * fx) - lean, -1.5, 1.5) * BO.pitch, c0 = Math.cos(phi), s0 = Math.sin(phi);
    const shN = [SH_N[0] * r, SH_N[1] * r], shF = [SH_F[0] * r, SH_F[1] * r];
    const gsh = BO.grip === 'near' ? shN : shF, dsh = BO.grip === 'near' ? shF : shN;
    const grip = [gsh[0] + c0 * r * 0.74, gsh[1] + s0 * r * 0.74];
    const S = BOWS[G.variant || 'bow'], ox = grip[0] - c0 * S.bx, oy = grip[1] - s0 * S.bx;   // the bow's frame: origin on the string line, the grip (belly) at bx
    const nk = limbTipX(S) - 3 - 10 * k, sv = [ox + c0 * nk, oy + s0 * nk];                    // the nock = the drawing hand (as the game: 3 behind the tips' line, a draw pulls 10 more)
    const bow = () => { ctx.save(); ctx.translate(ox, oy); ctx.rotate(phi); bowShape(S, phi, b, k); ctx.restore(); markPlayerMuzzle(sv[0], sv[1]); };
    if (BO.grip === 'near') {
      RL.back.push(dark(() => { armDraw(dsh, sv, PR, col); fistDraw(sv, PR); }));
      RL.front.push(() => { bow(); armDraw(gsh, grip, PR, col); fistDraw(grip, PR); });
    } else {
      RL.back.push(dark(() => armDraw(gsh, grip, PR, col)));
      RL.front.push(() => { bow(); dark(() => fistDraw(grip, PR))(); armDraw(dsh, sv, PR, col); fistDraw(sv, PR); });
    }
  }

  // drawLookProfile with the rig (the body part is the game's code, copied from 16u as of 0.97.81)
  function rigProfile(p, x, y, vx, vy, sp, L, P) {
    const r = p.r, t = AT, a = p.aim, S = PROFILE_SCALE.player, O = RIG;
    const melee = G.weapon === 'blade', BP = melee ? bladeSidePose(p) : null;
    const want = Math.cos(BP ? BP.dir : a);
    if (p.atk || p.spec || !p.sideFx) p.sideFx = want < 0 ? -1 : 1;
    else if (want * p.sideFx < -0.25) p.sideFx = -p.sideFx;
    const fx = p.sideFx;
    ctx.save(); ctx.translate(x, y); PLAYER_BASE = ctx.getTransform();
    ctx.save(); ctx.scale(S, S); profileShadow(r, 0.8); ctx.restore();
    ctx.scale(fx * S, S);
    const fwd = vx * fx, bob = Math.sin(t * 3.2) * 1.6 - (p.dash ? 2 : 0);
    const lean = clamp(fwd / 1400, -0.18, 0.3) + (BP ? BP.lean : 0);
    ctx.translate(BP ? BP.shift * r : 0, bob - r * 0.15); ctx.rotate(lean);
    const HOT = G.variant === 'rogue' && p.critT > 0 ? clamp(p.critT / (p.critMax || 1), 0.35, 1) : 0;
    const RL = { back: [], mid: [], front: [] };
    if (BP) meleeOps(p, BP, r, O, P, HOT, RL); else if (G.weapon === 'bow') bowOps(p, r, O, P, fx, lean, RL);
    for (const f of RL.back) f();
    const trail = Math.min(sp, 700) * 0.035;
    const hemWave = i => Math.sin(t * 6 + i * 1.7) * 1.5;
    const sway = Math.sin(t * 3) * 2 + trail * 0.25;
    const E = { r, t, trail, sway, hw: hemWave, fx };
    ctx.save(); if (L.bodyW) ctx.scale(L.bodyW, 1);
    if (L.back) L.back(E, P);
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
    if (L.overCloak2) L.overCloak2(E, P);
    if (RL.mid.length) { ctx.save(); if (L.bodyW) ctx.scale(1 / L.bodyW, 1); for (const f of RL.mid) f(); ctx.restore(); }   // over the torso, under the hood
    const hood = L.hood ? L.hood(E) : [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62],
      [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]];
    if (L.hoodPoly) lookPoly(hood); else smoothShape(ctx, hood);
    const HC = L.hoodCols ? L.hoodCols(P) : P.hood;
    ctx.fillStyle = vGrad(-r * 1.3, -r * 0.5, [[0, HC[0]], [0.55, HC[1]], [1, HC[2]]]); ctx.fill(); outline(1.6);
    ctx.strokeStyle = P.fold; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-r * 0.45 - sway * 0.7, -r * 1.05); ctx.quadraticCurveTo(-r * 0.05, -r * 0.95, r * 0.18, -r * 0.82); ctx.stroke();
    if (L.face) L.face(E, P); else lookFace(E);
    if (L.overHood) L.overHood(E, P);
    ctx.restore();
    if (L.pauldron && BP) lookPauldron(r, P);
    for (const f of RL.front) f();
    if (G.weapon === 'staff') drawStaffSide(p, r);
    SWORD_HOT = 0;
    ctx.restore();
  }
  drawLookProfile = function (p, x, y, vx, vy, sp, L, P) { return RIG ? rigProfile(p, x, y, vx, vy, sp, L, P) : ORIG_PROFILE(p, x, y, vx, vy, sp, L, P); };
  drawBow = function (p, x, y) {   // with the rig the bow is drawn inside the figure; only the charge ring stays in the world (with effects on)
    if (!RIG) return ORIG_BOW(p, x, y);
    const b = p.bow || {}, W = bowCfg(); if (!b.charging || !UI.fx) return;
    const k = clamp(b.t / W.chargeTime, 0, 1), full = k >= 1;
    ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = full ? `rgba(220,255,255,${0.7 + 0.3 * Math.sin(AT * 20)})` : 'rgba(95,243,255,0.55)'; ctx.lineWidth = full ? 3 : 2;
    ctx.beginPath(); ctx.arc(x, y, p.r + 12, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.restore();
  };

  // ----------------------------------------------------------------------------------------------------------------- the picked weapon looks (copied from prototypes/weaponlook/, decision 021)
  // local frame: the grip at the origin, the weapon along +x (L = the game's length), rotate(th) and scale(k, 1) applied by wpnDraw
  function steel(x0, x1, c0 = '#f2f6fb', c1 = '#7886a2') { const g = ctx.createLinearGradient(x0, -10, x1, 10); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
  function hotGlow(path, hot) {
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
    circlePath(ctx, a - 1, 0, 2.4); ctx.fillStyle = '#c9b27a'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
  }
  function polyP(pts) { return () => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); }; }
  function rivet(x, y) { circlePath(ctx, x, y, 0.9); ctx.fillStyle = '#e9eef6'; ctx.fill(); }
  const guardBar = (x, half, thick = 2.4) => { ctx.strokeStyle = OL(); ctx.lineWidth = thick + 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, -half); ctx.lineTo(x, half); ctx.stroke(); ctx.strokeStyle = '#a9b6d2'; ctx.lineWidth = thick; ctx.stroke(); };
  function sledge(L) {   // Maul R1-A: a steel block on a banded haft
    const e = L * 0.92; haft(-6, e);
    const t = polyP([[e - 9, -11], [e + 7, -11], [e + 7, 11], [e - 9, 11]]); t(); ctx.fillStyle = steel(e - 9, e + 7); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(e + 5, -10, 1.6, 20);
    ctx.fillStyle = 'rgba(30,40,70,0.35)'; ctx.fillRect(e - 9, 6, 16, 5);
    rivet(e - 5, -7); rivet(e - 5, 7); cyanEdge(t, 0.22, 4);
  }
  function shardStiletto(L, hot) {   // Shade: R1-C Shard's long glassy blade + R3-D Stiletto's cross-guard and grip (the ribbon is left for the motion prototype)
    const e = L * 1.32, t = polyP([[2, -3.8], [e + 3, 0], [2, 3.8]]);
    hotGlow(t, hot); cyanEdge(t, 0.34, 5);
    t(); const g = ctx.createLinearGradient(0, 0, e, 0); g.addColorStop(0, '#6f86b8'); g.addColorStop(1, '#f2fbff'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(e - 2, 0); ctx.stroke();
    guardBar(1.5, 7.2); haft(-6, 0, '#27304a', '#8fa0c4', 2, 3.2);
  }
  function wpnDraw(hx, hy, th, L, k = 1) {
    const v = G.variant, hot = SWORD_HOT;
    if (v !== 'maul' && v !== 'rogue') return drawSideSword(hx, hy, th, L, k);   // the Blade keeps its sword
    SWORD_HOT = 0; ctx.save(); ctx.translate(hx, hy); ctx.rotate(th); ctx.scale(k, 1);
    if (v === 'maul') sledge(L); else shardStiletto(L, hot);
    ctx.restore();
  }
  // the three bows (decision 021), drawn in the figure's frame at scale 1 (= x1.27 of the world: the figure's own scale, #171)
  const BOWS = {
    bow: { name: 'Longbow', h: 21, bx: 8, p: 2.5, rc: 0, w: 2.8, grip: 7, wrap: true, nocks: true },
    volley: { name: 'Cord reel', h: 17, bx: 12, p: 1.8, rc: 3, w: 4, grip: 0, bone: true, reel: true },
    rain: { name: 'Sky bow', h: 24, bx: 7, p: 2.3, rc: 0, w: 2.7, grip: 6, gemBlue: true, pennants: true },
  };
  function limbPts(S, side) { const out = []; for (let i = 0; i <= 14; i++) { const u = i / 14; out.push([S.bx * (1 - Math.pow(u, S.p)) - S.rc * Math.pow(Math.max(0, (u - 0.62) / 0.38), 2), side * S.h * u, u]); } return out; }
  const limbTipX = S => limbPts(S, 1)[14][0];
  function bowShape(S, a, b, k) {   // the weaponlook bowOpt, minus the world placement (the caller has translated to the string line and rotated to the aim)
    const U = limbPts(S, -1), D = limbPts(S, 1), tipU = U[14], tipD = D[14], up = -1, limbCol = '#bfe9f7';
    const trace = pts => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); };
    const whole = U.slice().reverse().concat(D.slice(1));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (S.pennants) for (const q of [tipU, tipD]) { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-a); const w = Math.sin(AT * 6 + q[1]) * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-5, 1 + w, -9, -1 - w, -14, 2 + w); ctx.lineTo(-13, 4 + w); ctx.bezierCurveTo(-8, 2 - w, -4, 3 + w, 0, 2); ctx.closePath(); ctx.fillStyle = 'rgba(120,200,255,0.9)'; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = OL(); ctx.stroke(); ctx.restore(); }
    trace(whole); ctx.strokeStyle = OL(); ctx.lineWidth = S.w + 2.4; ctx.stroke(); ctx.strokeStyle = limbCol; ctx.lineWidth = S.w; ctx.stroke();
    if (S.bone) for (const Lm of [U, D]) { trace(Lm.filter(q => q[2] > 0.72)); ctx.strokeStyle = '#f4ecd2'; ctx.lineWidth = S.w; ctx.stroke(); }
    if (S.grip) { ctx.strokeStyle = OL(); ctx.lineWidth = S.w + 3.6; ctx.beginPath(); ctx.moveTo(S.bx, -S.grip); ctx.lineTo(S.bx, S.grip); ctx.stroke(); ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = S.w + 1.4; ctx.stroke();
      ctx.strokeStyle = '#c08a5c'; ctx.lineWidth = 0.9; for (let g = -S.grip + 1.5; g < S.grip; g += 2.6) { ctx.beginPath(); ctx.moveTo(S.bx - 1.8, g); ctx.lineTo(S.bx + 1.8, g + 1); ctx.stroke(); } }
    if (S.gemBlue) { ctx.beginPath(); ctx.moveTo(S.bx + 3, 0); ctx.quadraticCurveTo(S.bx, -3.4, S.bx - 2.4, 0); ctx.quadraticCurveTo(S.bx, 3.4, S.bx + 3, 0); ctx.closePath(); ctx.fillStyle = '#7ccdff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(S.bx, 0, 9, '110,200,255', 0.5); ctx.restore(); }
    if (S.reel) {
      const ry = up * 6.4; circlePath(ctx, S.bx - 1, ry, 4.1); ctx.fillStyle = '#7d8cab'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
      circlePath(ctx, S.bx - 1, ry, 2.2); ctx.fillStyle = '#16213c'; ctx.fill(); circlePath(ctx, S.bx - 1, ry, 1); ctx.fillStyle = '#5ff3ff'; ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(95,243,255,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(S.bx - 4, ry + up * 2); ctx.quadraticCurveTo(S.bx - 12, ry + up * 6, S.bx - 20, ry + up * 3 + Math.sin(AT * 5) * 1.5); ctx.stroke(); ctx.restore();
    }
    if (S.nocks) for (const q of [tipU, tipD]) { circlePath(ctx, q[0] + 0.6, q[1], 2.7); ctx.fillStyle = '#f4ecd2'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke(); }
    if (S.wrap) { ctx.strokeStyle = '#c9a56e'; ctx.lineWidth = 0.9; for (let g = -S.grip + 1; g < S.grip; g += 2.2) { ctx.beginPath(); ctx.moveTo(S.bx - 2, g); ctx.lineTo(S.bx + 2, g + 1.2); ctx.stroke(); } }
    const nx = tipU[0] - 3 - 10 * k;
    ctx.strokeStyle = 'rgba(240,255,255,0.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tipU[0], tipU[1]); ctx.lineTo(nx, 0); ctx.lineTo(tipD[0], tipD[1]); ctx.stroke();
    if (b.charging) {
      const ax = S.bx + 8; ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nx, 0); ctx.lineTo(ax, 0); ctx.stroke();
      if (UI.fx) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ax, 0, 6 + 12 * k, '160,250,255', 0.4 + 0.5 * k); ctx.restore(); }
    }
  }

  // ----------------------------------------------------------------------------------------------------------------- scenes from the real simulation
  function base(w, v) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; p.sideFx = 0; return p;
  }
  let ANG = 0;
  const aimNow = () => { const a = ANG * Math.PI / 180; Input.mouseX = G.player.x + Math.cos(a) * 240; Input.mouseY = G.player.y + Math.sin(a) * 240; };
  function run(n, keys, pred) {
    for (let i = 0; i < n; i++) {
      Input.down.clear(); keys.forEach(k => Input.down.add(k)); aimNow();
      if (i === 0 && keys.includes('Mouse2')) Input.specialAt = G.clock;
      if (i === 0 && keys.includes('Mouse0')) Input.attackAt = G.clock;
      HD.step(1);
      const p = G.player; p.x = p.px = 640; p.y = p.py = 400;   // keep the figure in the cell (lunges and pushes)
      if (pred && pred()) return true;
    }
    return !pred;
  }
  const idle = n => run(n, []);
  const W0 = () => hitTiming(bladeCombo()[0]).windup;
  const lastArrow = () => G.arrows.length && G.arrows[G.arrows.length - 1];
  const S = {
    blade: { name: 'Blade', poses: [
      { label: 'spoczynek', go: () => { base('blade', null); idle(16); } },
      { label: 'zamach ciosu 1', go: () => { const p = base('blade', null); idle(8); run(40, ['Mouse0'], () => p.atk && p.atk.i === 0 && p.atk.t >= W0() * 0.75); } },
      { label: 'Special: wypad', go: () => { const p = base('blade', null); idle(8); run(20, ['Mouse2'], () => p.spec && p.spec.t >= talCfg('blade').special.lungeTime * 0.7); } }] },
    maul: { name: 'Maul · Sledge', poses: [
      { label: 'spoczynek', go: () => { base('blade', 'maul'); idle(16); } },
      { label: 'pełny wind', go: () => { const p = base('blade', 'maul'); idle(8); run(60, ['Mouse0'], () => p.maul && p.maul.t >= MC().wind * 0.9); } },
      { label: 'Special: Quake', go: () => { const p = base('blade', 'maul'); idle(8); run(40, ['Mouse2'], () => p.quake && p.quake.n >= 1); } }] },
    rogue: { name: 'Shade · Shard/Stiletto', poses: [
      { label: 'spoczynek', go: () => { base('blade', 'rogue'); idle(16); } },
      { label: 'cios 2 (dalsza ręka)', go: () => { const p = base('blade', 'rogue'); idle(8); run(80, ['Mouse0'], () => p.atk && p.atk.i === 1 && p.atk.t > 0.06); } },
      { label: 'Special: zasadzka', go: () => { const p = base('blade', 'rogue'); idle(8); run(4, ['Mouse2']); run(30, []); run(80, ['Mouse0'], () => p.atk && p.critT > 0 && p.atk.t > 0.05); } }] },
    bow: { name: 'Bow · Longbow', poses: [
      { label: 'spoczynek', go: () => { base('bow', null); idle(16); } },
      { label: 'pełny naciąg', go: () => { const p = base('bow', null); idle(8); run(90, ['Mouse0'], () => p.bow && p.bow.charging && p.bow.t >= bowCfg().chargeTime); } },
      { label: 'Special: wachlarz', go: () => { base('bow', null); idle(8); run(3, ['Mouse2']); idle(3); } }] },
    volley: { name: 'Volley · Cord reel', poses: [
      { label: 'spoczynek', go: () => { base('bow', 'volley'); idle(16); } },
      { label: 'szybki strzał', go: () => { base('bow', 'volley'); idle(8); run(90, ['Mouse0'], () => lastArrow() && lastArrow().age >= 0.03); } },
      { label: 'Special: przywołanie', go: () => { base('bow', 'volley'); idle(8); run(130, ['Mouse0']); idle(25); run(3, ['Mouse2']); idle(3); } }] },
    rain: { name: 'Downpour · Sky bow', poses: [
      { label: 'spoczynek', go: () => { base('bow', 'rain'); idle(16); } },
      { label: 'naciąg', go: () => { const p = base('bow', 'rain'); idle(8); run(90, ['Mouse0'], () => p.bow && p.bow.charging && p.bow.t >= bowCfg().chargeTime * 0.9); } },
      { label: 'Special: znak deszczu', go: () => { base('bow', 'rain'); idle(8); run(3, ['Mouse2']); run(8, []); } }] },
  };
  const ANGLES = [-90, -40, 20, 75, 160];
  const ANG_NAME = { '-90': 'w górę', '-40': 'góra-przód', '20': 'przód', '75': 'w dół', '160': 'w lewo' };

  // ----------------------------------------------------------------------------------------------------------------- the topics of this round
  const TOPICS = [
    { id: 't2', key: 'wind', n: '2', tab: 'Zamach', title: 'Zamach do tyłu: gdzie pięść i co przed czym', wpns: ['blade', 'maul'], opts: {
        A: ['Nad głową', 'pięść przy czubku kaptura, ręka i broń z przodu (broń przechodzi nad kapturem)'],
        B: ['Za głową', 'ręka, pięść i broń za kapturem, na tułowiu; widać ramię i wychodzącą broń'],
        C: ['Na barku', 'pięść przy brodzie z przodu, broń między tułowiem a kapturem (wychodzi z pięści, chowa się za głowę)'] },
      note: 'Jeden wybór dla Blade (cios 1) i Maula (pełny wind). Kąt broni i zegar zamachu są z gry, zmienia się tylko miejsce pięści i warstwa. Maul ma tu chwyt z tematu 3 (dolny pasek).' },
    { id: 't3', key: 'maul', n: '3', tab: 'Maul oburącz', title: 'Maul (Sledge) trzymany oburącz', wpns: ['maul'], opts: {
        A: ['Dłonie razem', 'obie pięści przy końcu trzonka'],
        B: ['Rozstawione', 'bliższa 13 jednostek wyżej na trzonku, dalsza przy końcu (w windzie dalsza nie sięga i się rozciąga)'],
        C: ['Chwyt przesuwny', 'rozstawione w spoczynku, w zamachu bliższa zjeżdża do dalszej'] },
      note: 'Dalsza ręka zawsze za tułowiem (widać to, co wystaje), jej pięść ciemniejsza, na trzonku. Zamach według tematu 2 (dolny pasek).' },
    { id: 't4', key: 'shade', n: '4', tab: 'Shade', title: 'Dwie ręce Shade’a (sztylet Shard/Stiletto)', wpns: ['rogue'], opts: {
        A: ['Dalsza wysoko', 'dalsza ręka wysoko przed twarzą, bliższa nisko'],
        B: ['Dalsza z tyłu', 'dalsza przy biodrze z tyłu, sztylet w dół (z boku widać ją słabo)'],
        C: ['Bliższa wysoko', 'bliższa wysoko przy brodzie, dalsza nisko z przodu'] },
      note: 'Dalsza ręka i jej sztylet zawsze za tułowiem, więc ręce nie spotykają się już na piersi. Cios 2 to dalsza ręka. Sztylet: hybryda z HD-019 bez wstążki (wstążka w prototypie w ruchu).' },
    { id: 't5', key: 'bow', n: '5', tab: 'Łuk', title: 'Łuk w postaci (×1,27) z dwiema rękami', wpns: ['bow', 'volley', 'rain'], opts: {
        A: ['Bliższa na majdanie', 'bliższa trzyma łuk, dalsza ciągnie za tułowiem (przy pełnym naciągu słabo ją widać)'],
        B: ['Dalsza na majdanie', 'dalsza trzyma łuk, bliższa ciągnie cięciwę z przodu'],
        C: ['B + płaski kąt', 'jak B, ale ręka z łukiem bierze 60% kąta w pionie (strzała dalej leci w kursor)'] },
      note: 'Łuki z HD-019 w skali postaci: Longbow 53 px, Cord reel 43 px, Sky bow 61 px wysokości przy postaci ok. 37 px. Jedna wysokość dla trzech łuków jest jeszcze do ustalenia (decyzja 021).' },
  ];
  const topic = id => TOPICS.find(q => q.id === id);
  const wpnOf = T => UI.wpn[T.id] || T.wpns[0];

  // ----------------------------------------------------------------------------------------------------------------- capture
  const CW = 96, CH = 102, BELOW = 22, BIG = 3, OPTS = ['T', 'A', 'B', 'C'];
  const GRID = {}, BIGC = {};
  function crop(win, zoom) {
    const Sx = View.scale * View.dpr * zoom, cv = canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
    ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
    ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
    drawWorld(1);
    ctx.restore();
    const o = document.createElement('canvas'); o.width = Math.round(win.w * Sx); o.height = Math.round(win.h * Sx);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }
  const stateKey = () => JSON.stringify([PICK.wind, PICK.maul, PICK.shade, PICK.bow, UI.fx]);
  function shoot(T, wpn, ai, pi, zoom) {   // one scene, the four columns
    ANG = ANGLES[ai]; S[wpn].poses[pi].go();
    if (!UI.fx) G.particles.length = 0;
    const p = G.player, out = {};
    for (const o of OPTS) {
      RIG = o === 'T' ? null : Object.assign({}, ...Object.keys(DEF).map(k => ({ [k]: eff(k) })), { [T.key]: o });
      const fwd = wpn === 'maul' && pi === 1 ? -8 : 10;   // a little more room on the weapon's side (the Maul's head goes back in the wind)
      const win = { x0: p.x - CW / 2 + fwd * (Math.cos(ANG * Math.PI / 180) < 0 ? -1 : 1), y0: p.y - (CH - BELOW), w: CW, h: CH };
      out[o] = crop(win, zoom);
    }
    RIG = null; return out;
  }
  function withScene(f) { const savedAT = AT; AT = 1.7; try { return f(); } finally { RIG = null; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; } }
  function gridOf(T) {
    const key = T.id + wpnOf(T) + stateKey(); if (GRID[key]) return GRID[key];
    for (const k of Object.keys(GRID)) delete GRID[k];
    const res = withScene(() => ANGLES.map((_, ai) => [0, 1, 2].map(pi => shoot(T, wpnOf(T), ai, pi, 1))));
    return (GRID[key] = res);
  }
  function bigOf(T) {
    const key = T.id + wpnOf(T) + UI.ang + UI.pose + stateKey(); if (BIGC[key]) return BIGC[key];
    for (const k of Object.keys(BIGC)) delete BIGC[k];
    return (BIGC[key] = withScene(() => shoot(T, wpnOf(T), UI.ang, UI.pose, BIG)));
  }
  let pending = null;
  function need(key, f) {   // captures run between frames, never inside render()
    if (pending === key) return; pending = key; UI.err = '';
    setTimeout(() => { try { f(); } catch (e) { UI.err = String(e && e.message || e); console.error(e); } pending = null; }, 30);
  }
  window.__HD060 = { PICK, UI, GRID, BIGC, TOPICS, S, gridOf, bigOf };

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
  function wrapText(str, x, y, maxW, size, color, lh, weight = '600') {
    ctx.font = `${weight} ${size}px ${FONT_UI}`; const words = str.split(' '); let line = '', n = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; line = w; ctx.font = `${weight} ${size}px ${FONT_UI}`; } else line = t; }
    if (line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; } return n;
  }
  const NAMES = { prop: 'Ręce', wind: 'Zamach', maul: 'Maul', shade: 'Shade', bow: 'Łuk' };
  function pickBar() {   // the bottom bar: what is picked, what the other columns use meanwhile, the keys
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 676, 1280, 44);
    let x = 24;
    for (const k of Object.keys(DEF)) {
      const s = NAMES[k] + ': ' + (PICK[k] ? PICK[k] + ' ✓' : DEF[k] + ' (zastępczo)');
      ctx.font = `800 12px ${FONT_UI}`; const w = ctx.measureText(s).width;
      text(s, x, 693, 12, PICK[k] ? '#ffe08a' : '#9fb0cc', 'left', '800'); x += w + 22;
    }
    fitText('1 / 2 / 3 = wybierz A / B / C   ·   Q W E = poza   ·   ← → = kąt   ·   ↑ ↓ = broń   ·   V = siatka / porównanie   ·   F = efekty   ·   Tab = następny temat   ·   Esc = lista', 24, 711, 1232, 11, '#7f8ca6', 'left', '700');
  }
  function topicHead(T) {
    text(T.n + '. ' + T.title, 24, 66, 18, '#ffffff', 'left', '800');
    wrapText(T.note, 24, 86, 1232, 11.5, '#c9d3e6', 14);
    // controls: weapon, pose, angle, view, effects
    let x = 24; const y = 112;
    if (T.wpns.length > 1) { T.wpns.forEach((w, i) => { btn('wpn|' + T.id + '|' + w, S[w].name, x, y, 124, 22, wpnOf(T) === w, 11, i === 0 ? '↑' : i === T.wpns.length - 1 ? '↓' : ''); x += 128; }); x += 10; }
    if (UI.view === 'grid') text('Siatka 1:1: w każdej pozie Dziś / A / B / C obok siebie. Kliknij klatkę, żeby ją powiększyć.', x, y + 15, 11.5, '#9fb0cc', 'left', '700');
    if (UI.view === 'cmp') {
      S[wpnOf(T)].poses.forEach((ps, i) => { btn('pose|' + i, ps.label, x, y, 124, 22, UI.pose === i, 11, 'QWE'[i]); x += 128; }); x += 10;
      ANGLES.forEach((a, i) => { btn('ang|' + i, a + '°', x, y, 46, 22, UI.ang === i, 11); x += 50; });
    }
    btn('view', UI.view === 'cmp' ? 'Pokaż siatkę' : 'Pokaż porównanie', 984, 50, 140, 22, false, 11, 'V');
    btn('fx', UI.fx ? 'Efekty: wł.' : 'Efekty: wył.', 1130, 50, 126, 22, UI.fx, 11, 'F');
  }
  function optHead(T, o, x, y, w) {   // a column's title: today, or the option (click = pick)
    if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, y, w, 40); text('Dziś (gra 0.97.81)', x + w / 2, y + 17, 13, '#9fb0cc', 'center', '800'); fitText('stara broń, stare ręce', x + w / 2, y + 33, w - 10, 10.5, '#7f8ca6', 'center', '600'); return; }
    const on = PICK[T.key] === o, [name, desc] = T.opts[o];
    btn('pick|' + T.key + '|' + o, o + ' · ' + name + (on ? '  ✓' : ''), x, y, w, 22, on, 13, '123'['ABC'.indexOf(o)]);
    wrapText(desc, x + 2, y + 34, w - 4, 10.5, '#9fb0cc', 12);
  }
  function pageCompare(T) {
    const grid = GRID[T.id + wpnOf(T) + stateKey()], big = BIGC[T.id + wpnOf(T) + UI.ang + UI.pose + stateKey()];
    if (!grid) { need('g' + T.id + wpnOf(T) + stateKey(), () => gridOf(T)); text(UI.err ? 'Błąd: ' + UI.err : 'Renderowanie klatek z gry…', 24, 200, 18, UI.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); return; }
    if (!big) need('b' + T.id + wpnOf(T) + UI.ang + UI.pose + stateKey(), () => bigOf(T));
    const cw = CW * BIG, ch = CH * BIG, gap = 16, x0 = Math.round((1280 - (4 * cw + 3 * gap)) / 2), y0 = 142;
    OPTS.forEach((o, i) => {
      const x = x0 + i * (cw + gap), on = o !== 'T' && PICK[T.key] === o;
      optHead(T, o, x, y0, cw);
      const yb = y0 + 62;
      if (big) ctx.drawImage(big[o], x, yb, cw, ch); else { ctx.fillStyle = '#16121f'; ctx.fillRect(x, yb, cw, ch); text('…', x + cw / 2, yb + ch / 2, 18, '#ffe08a', 'center', '800'); }
      ctx.strokeStyle = on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, yb + 0.5, cw - 1, ch - 1);
      text('3×', x + 8, yb + 16, 11, 'rgba(255,255,255,0.5)', 'left', '800');
      // the same frame at 1:1, centred under the big one
      const c1 = grid[UI.ang][UI.pose][o], xs = x + (cw - CW) / 2, ys = yb + ch + 8;
      ctx.drawImage(c1, xs, ys, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xs + 0.5, ys + 0.5, CW - 1, CH - 1);
    });
    text(S[wpnOf(T)].poses[UI.pose].label + ' · cel ' + ANGLES[UI.ang] + '° (' + ANG_NAME[ANGLES[UI.ang]] + ')   ·   duże klatki 3×, pod nimi te same 1:1 (tak jak w grze)', 24, y0 + 62 + ch + 8 + CH + 18, 12, '#c9d3e6', 'left', '800');
  }
  function pageGrid(T) {
    const grid = GRID[T.id + wpnOf(T) + stateKey()];
    if (!grid) { need('g' + T.id + wpnOf(T) + stateKey(), () => gridOf(T)); text(UI.err ? 'Błąd: ' + UI.err : 'Renderowanie klatek z gry…', 24, 200, 18, UI.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); return; }
    const gw = 4 * CW, gap = 14, x0 = Math.round((1280 - (3 * gw + 2 * gap) + 28) / 2), y0 = 134;
    S[wpnOf(T)].poses.forEach((ps, pi) => {
      const gx = x0 + pi * (gw + gap);
      text(ps.label, gx + gw / 2, y0 + 14, 12, '#ffffff', 'center', '800');
      OPTS.forEach((o, i) => { const on = o !== 'T' && PICK[T.key] === o; text(o === 'T' ? 'Dziś' : o, gx + i * CW + CW / 2, y0 + 27, 11, on ? '#ffe08a' : '#9fb0cc', 'center', '800'); });
      ANGLES.forEach((a, ai) => OPTS.forEach((o, i) => {
        const x = gx + i * CW, y = y0 + 32 + ai * CH, on = o !== 'T' && PICK[T.key] === o;
        ctx.drawImage(grid[ai][pi][o], x, y, CW, CH);
        ctx.strokeStyle = on ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, CW - 1, CH - 1);
        HIT.push({ id: 'cell|' + ai + '|' + pi, x, y, w: CW, h: CH });
      }));
    });
    ANGLES.forEach((a, ai) => { ctx.save(); ctx.translate(x0 - 12, y0 + 32 + ai * CH + CH / 2); ctx.rotate(-Math.PI / 2); fitText(a + '° ' + ANG_NAME[a], 0, 0, CH - 6, 10.5, '#c9d3e6', 'center', '700'); ctx.restore(); });
  }
  function pageDecide() {
    text('HD-060, makieta runda 2: rig rąk i broni z wybranymi wyglądami broni', 24, 70, 20, '#ffffff', 'left', '800');
    wrapText('Klatki z prawdziwej gry, 1:1 przy 2560×1440. Ręce: C (Twój wybór z rundy 1). Bronie z HD-019: Maul Sledge, Shade Shard/Stiletto (bez wstążki), Bow Longbow, Volley Cord reel, Downpour Sky bow; łuki w skali postaci ×1,27. „Dziś” to gra bez zmian (stara broń). Do wyboru zostały cztery tematy; w każdym klikasz A / B / C albo naciskasz 1 / 2 / 3.', 24, 94, 1232, 12.5, '#c9d3e6', 16);
    TOPICS.forEach((T, i) => {
      const y = 152 + i * 88;
      text(T.n + '. ' + T.title, 24, y + 15, 15, '#ffe08a', 'left', '800');
      ['A', 'B', 'C'].forEach((o, j) => btn('pick|' + T.key + '|' + o, o + ' · ' + T.opts[o][0], 24 + j * 210, y + 26, 200, 22, PICK[T.key] === o, 12));
      btn('page|' + T.id, 'otwórz temat →', 660, y + 26, 140, 22, false, 12);
      wrapText(['A', 'B', 'C'].map(o => o + ': ' + T.opts[o][1]).join('   ·   '), 24, y + 66, 1232, 11, '#9fb0cc', 13);
    });
    text('Otwarte poza tematami:', 24, 520, 13, '#ffffff', 'left', '800');
    wrapText('a) Quake: postać w Special nie ma własnej pozy uderzenia (to nowa poza, więcej niż opcja C). b) Wysokość trzech łuków (jedna dla wszystkich, decyzja 021). c) Staff, Glyphs, Binder: poza makietą (ich poza zależy od zegara renderu); dostaną ręce C w prototypie. d) Wstążka sztyletu Shade’a: w prototypie w ruchu.', 24, 540, 1232, 12, '#c9d3e6', 15);
    btn('page|old', 'Runda 1 i wcześniejsze decyzje', 24, 610, 260, 24, false, 12);
    fitText('Testowane tylko w headless Chromium (bez GPU); klatki to Canvas 2D gry. Ruchu nie ma. Strona nic nie zapisuje: wybory napisz w czacie.', 300, 627, 956, 11.5, '#7f8ca6', 'left', '600');
  }
  const OLD = [
    'RUNDA 1 (2026-11-02, prototypes/hd060/round1.inject.js): pięć tematów, bronie w obecnym kształcie. Wybrane: 1. ręce C (zwężane: ramię 7,4 px, nadgarstek 5,2 px, pięść 8,4 px; dziś 10,2 px i pięść 7,1 px). Tematy 2-5 powtórzone tu z wybranymi broniami (Maciej: makieta nie uwzględniała broni z HD-019).',
    'Runda 1, inne opcje rąk: A smukłe 5,5 px (26% tułowia), B średnie 6,6 px (32%). Dziś 48% tułowia.',
    '022 (2026-11-02): opcja C (rig tylko rąk i broni: tabela chwytów, ręce z łokciem przez IK, kolejność warstw), ciało i zegary zamachów zostają; HD-060 przed prototypem HD-019; lustro akceptowane; Special miecza bez zmian.',
    '021 / HD-019 (2026-11-01): Maul Sledge, Shade hybryda Shard + Stiletto, Bow Longbow, Volley Cord reel, Downpour Sky bow; wysokości łuków do ujednolicenia.',
    'Zasada 2026-11-01: makieta (klatki) → prototyp w ruchu → jeden build z HD-019, dopiero gdy wszystkie pytania wizualne tematu są wybrane.',
  ];
  function pageOld() {
    text('Runda 1 i wcześniejsze decyzje', 24, 70, 18, '#ffffff', 'left', '800');
    let y = 100; OLD.forEach(l => { y += 17 * wrapText(l, 24, y, 1232, 12.5, '#c9d3e6', 17) + 12; });
    btn('page|decide', '← lista', 24, y + 6, 120, 24, false, 12);
  }
  render = function () {
    HIT.length = 0;
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|decide', 'Lista', 24, 12, 90, 28, UI.page === 'decide', 13, 'Esc'.slice(0, 0));
    TOPICS.forEach((T, i) => btn('page|' + T.id, T.n + ' ' + T.tab + (PICK[T.key] ? ' ✓' : ''), 122 + i * 150, 12, 142, 28, UI.page === T.id, 13));
    btn('page|old', 'Runda 1 / decyzje', 1100, 12, 156, 28, UI.page === 'old', 12);
    const T = topic(UI.page);
    if (T) { topicHead(T); if (UI.view === 'cmp') pageCompare(T); else pageGrid(T); }
    else if (UI.page === 'old') pageOld(); else pageDecide();
    pickBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') UI.page = a; else if (k === 'view') UI.view = UI.view === 'cmp' ? 'grid' : 'cmp'; else if (k === 'fx') UI.fx = !UI.fx;
    else if (k === 'pick') PICK[a] = b; else if (k === 'wpn') UI.wpn[a] = b; else if (k === 'pose') UI.pose = +a; else if (k === 'ang') UI.ang = +a;
    else if (k === 'cell') { UI.ang = +a; UI.pose = +b; UI.view = 'cmp'; }
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    const T = topic(UI.page), ids = TOPICS.map(q => q.id);
    if (e.code === 'Escape') UI.page = 'decide';
    else if (e.code === 'Tab') { e.preventDefault(); const i = ids.indexOf(UI.page); UI.page = ids[(i + 1) % ids.length]; }
    else if (!T) { if (/^Digit[2-5]$/.test(e.code)) UI.page = 't' + e.code[5]; }
    else if (/^Digit[1-3]$/.test(e.code)) PICK[T.key] = 'ABC'[+e.code[5] - 1];
    else if (e.code === 'KeyQ' || e.code === 'KeyW' || e.code === 'KeyE') UI.pose = 'QWE'.indexOf(e.code[3]);
    else if (e.code === 'ArrowLeft') UI.ang = Math.max(0, UI.ang - 1);
    else if (e.code === 'ArrowRight') UI.ang = Math.min(ANGLES.length - 1, UI.ang + 1);
    else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { const i = T.wpns.indexOf(wpnOf(T)); UI.wpn[T.id] = T.wpns[clamp(i + (e.code === 'ArrowUp' ? -1 : 1), 0, T.wpns.length - 1)]; }
    else if (e.code === 'KeyV') UI.view = UI.view === 'cmp' ? 'grid' : 'cmp';
    else if (e.code === 'KeyF') UI.fx = !UI.fx;
  });
  HD.setManual(true); G.state = 'title';
})();
