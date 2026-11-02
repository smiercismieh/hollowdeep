// HD-060 stage 1 (2026-11-02): MOCKUP of the hand-and-weapon rig (decision 022, option C). STILL FRAMES ONLY, nothing moves.
// python prototypes/game-proto.py prototypes/hd060/round1.inject.js <out.html>   (the real game: its own drawing code and room, sizes 1:1: letterbox + devicePixelRatio)
// Every cell is the real game: a scene is set up in the simulation (rest / wind-up / Special, at five aim angles) and the WORLD is rendered with the
// game's own drawWorld into an off-screen crop. "Today" = the game's drawLookProfile untouched. A / B / C = drawLookProfile with the arms and weapons
// replaced by a rig: a grip table, two-bone arms solved by IK to the grips, and an explicit layer order (back = before the body, mid = after the cloak and
// before the hood, front = after the body). The body (cloak, hood, decision 019's looks), the pose angles and the swing clocks are the game's (option C).
// The weapons keep their current shapes (the HD-019 looks come with the prototype in motion). Drawing only: no G.rng, nothing written to G but p.sideFx
// (the game does that too). Toolbar and notes are Polish (Maciej's tool); everything drawn in the game is English.
(() => {
  // ----------------------------------------------------------------------------------------------------------------- state
  const PICK = { prop: 'B', wind: 'C', maul: 'C', shade: 'A', bow: 'B' };   // the defaults the other topics use until Maciej picks
  const UI = { page: 'decide', zoom: 1, angPage: 0, wpn1: 'blade', err: '', marks: false };   // marks: the Maul's slam / Quake circles (the game draws them; off by default so the hands stay visible)
  const ORIG_PROFILE = drawLookProfile, ORIG_BOW = drawBow, ORIG_MARKS = drawMaulMarks, ORIG_QFX = drawQuakeFx;
  drawMaulMarks = function (a) { if (UI.marks) ORIG_MARKS(a); };
  drawQuakeFx = function () { if (UI.marks) ORIG_QFX(); };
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
  const MAUL2 = {
    A: { name: 'Dłonie razem', near: 0, far: -5.5 },
    B: { name: 'Rozstawione', near: 9, far: -5.5 },
    C: { name: 'Chwyt przesuwny', near: 9, far: -5.5, slide: true },   // spread while carried, the near hand slides down to the far one in the wind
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
    if (BP.streak > 0.02) {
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
      RL[G2.behind ? 'back' : 'front'].push(() => { SWORD_HOT = HOT; drawSideSword(G2.hand[0], G2.hand[1], G2.th, L, G2.k); if (G2.arm) { armDraw(sh, G2.hand, PR, col); fistDraw(G2.hand, PR); } });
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
      RL[N.lay.wpn].push(() => { drawSideSword(org[0], org[1], th, L); dark(() => fistDraw(fh, PR))(); });
    } else RL[N.lay.wpn].push(() => { SWORD_HOT = HOT; drawSideSword(N.hand[0], N.hand[1], th, L); });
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
    RL.back.push(dark(() => { if (farSwing) swingFx(BP, F.sh, F.hand, F.th, L, r); SWORD_HOT = hot; drawSideSword(F.hand[0], F.hand[1], F.th, L); armDraw(F.sh, F.hand, PR, col); fistDraw(F.hand, PR); }));
    if (busy && !farSwing) RL.front.push(() => swingFx(BP, N.sh, N.hand, N.th, L, r));
    RL[N.lay.wpn].push(() => { SWORD_HOT = hot; drawSideSword(N.hand[0], N.hand[1], N.th, L); });
    RL[N.lay.arm].push(() => { armDraw(N.sh, N.hand, PR, col); fistDraw(N.hand, PR); });
  }
  function bowOps(p, r, O, P, fx, lean, RL) {
    const BO = BOWO[O.bow], PR = PROPS[O.prop], col = P.sleeve, W = bowCfg(), b = p.bow || { charging: false, t: 0 };
    const k = b.charging ? clamp(b.t / W.chargeTime, 0, 1) : 0, full = k >= 1;
    const phi = clamp(Math.atan2(Math.sin(p.aim), Math.cos(p.aim) * fx) - lean, -1.5, 1.5) * BO.pitch, c0 = Math.cos(phi), s0 = Math.sin(phi);
    const shN = [SH_N[0] * r, SH_N[1] * r], shF = [SH_F[0] * r, SH_F[1] * r];
    const gsh = BO.grip === 'near' ? shN : shF, dsh = BO.grip === 'near' ? shF : shN;
    const grip = [gsh[0] + c0 * r * 0.74, gsh[1] + s0 * r * 0.74];
    const R = 17, sw = 1.05, cx = grip[0] - c0 * R, cy = grip[1] - s0 * R;   // the game's bow (same radius and arc), its grip in the hand
    const t1 = [cx + Math.cos(phi - sw) * R, cy + Math.sin(phi - sw) * R], t2 = [cx + Math.cos(phi + sw) * R, cy + Math.sin(phi + sw) * R];
    const pull = R * Math.cos(sw) - 3 - 10 * k, sv = [cx + c0 * pull, cy + s0 * pull];   // the string's nock point = the drawing hand
    const bow = () => {
      ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, phi - sw, phi + sw);
      ctx.strokeStyle = OL(); ctx.lineWidth = 5.5; ctx.stroke(); ctx.strokeStyle = '#bfe9f7'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = 'rgba(240,255,255,0.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(...t1); ctx.lineTo(...sv); ctx.lineTo(...t2); ctx.stroke();
      if (b.charging) {
        ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...sv); ctx.lineTo(cx + c0 * (R + 8), cy + s0 * (R + 8)); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; glow(cx + c0 * (R + 8), cy + s0 * (R + 8), 6 + 12 * k, '160,250,255', 0.4 + 0.5 * k); ctx.globalCompositeOperation = 'source-over';
      }
      markPlayerMuzzle(sv[0], sv[1]);
    };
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
  drawBow = function (p, x, y) {   // with the rig the bow is drawn inside the figure; only the charge ring stays in the world
    if (!RIG) return ORIG_BOW(p, x, y);
    const b = p.bow || {}, W = bowCfg(); if (!b.charging) return;
    const k = clamp(b.t / W.chargeTime, 0, 1), full = k >= 1;
    ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = full ? `rgba(220,255,255,${0.7 + 0.3 * Math.sin(AT * 20)})` : 'rgba(95,243,255,0.55)'; ctx.lineWidth = full ? 3 : 2;
    ctx.beginPath(); ctx.arc(x, y, p.r + 12, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.restore();
  };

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
  const S = {
    blade: {
      rest: { label: 'spoczynek', go: () => { base('blade', null); idle(16); } },
      wind: { label: 'zamach ciosu 1', go: () => { const p = base('blade', null); idle(8); run(40, ['Mouse0'], () => p.atk && p.atk.i === 0 && p.atk.t >= W0() * 0.75); } },
      spec: { label: 'Special: wypad', go: () => { const p = base('blade', null); idle(8); run(20, ['Mouse2'], () => p.spec && p.spec.t >= talCfg('blade').special.lungeTime * 0.7); } },
    },
    maul: {
      rest: { label: 'spoczynek', go: () => { base('blade', 'maul'); idle(16); } },
      wind: { label: 'pełny wind', go: () => { const p = base('blade', 'maul'); idle(8); run(60, ['Mouse0'], () => p.maul && p.maul.t >= MC().wind * 0.9); } },
      spec: { label: 'Special: Quake', go: () => { const p = base('blade', 'maul'); idle(8); run(40, ['Mouse2'], () => p.quake && p.quake.n >= 1); } },
    },
    rogue: {
      rest: { label: 'spoczynek', go: () => { base('blade', 'rogue'); idle(16); } },
      wind: { label: 'cios 2 dalszą', go: () => { const p = base('blade', 'rogue'); idle(8); run(80, ['Mouse0'], () => p.atk && p.atk.i === 1 && p.atk.t > 0.06); } },
      spec: { label: 'Spec.: zasadzka', go: () => { const p = base('blade', 'rogue'); idle(8); run(4, ['Mouse2']); run(30, []); run(80, ['Mouse0'], () => p.atk && p.critT > 0 && p.atk.t > 0.05); } },
    },
    bow: {
      rest: { label: 'spoczynek', go: () => { base('bow', null); idle(16); } },
      wind: { label: 'pełny naciąg', go: () => { const p = base('bow', null); idle(8); run(90, ['Mouse0'], () => p.bow && p.bow.charging && p.bow.t >= bowCfg().chargeTime); } },
      spec: { label: 'Spec.: wachlarz', go: () => { base('bow', null); idle(8); run(3, ['Mouse2']); idle(3); } },
    },
  };
  const ANGLES = [-90, -40, 20, 75, 160];
  const ANG_NAME = { '-90': 'w górę', '-40': 'w górę-przód', '20': 'przód', '75': 'w dół', '160': 'w lewo (lustro)' };

  // the topics: which option key they vary and which weapon they show
  const TOPICS = [
    { id: 't1', key: 'prop', title: '1. Grubość rąk i wielkość pięści', opts: PROPS, wpn: () => UI.wpn1,
      ask: 'Szerokość ręki z obrysem przy 1:1 (tułów ma ok. 21 px): dziś 10,2 px (48%), pięść 7,1 px, czyli węższa od ręki. A smukłe 5,5 px (26%), pięść 6,9. B średnie 6,6 px (32%), pięść 7,9. C zwężane: ramię 7,4 px, przy nadgarstku 5,2 px, pięść 8,4. Ramię i przedramię po 0,40 r (dziś 0,36), łokieć z IK. Przełącz broń przyciskami obok.' },
    { id: 't2b', key: 'wind', title: '2a. Zamach do tyłu: Blade (wind-up ciosu 1)', opts: WIND, wpn: () => 'blade',
      ask: 'A nad głową: pięść przy czubku kaptura, ręka i miecz z przodu (miecz przechodzi nad kapturem). B za głową: ręka, pięść i miecz za kapturem, na tułowiu (widać ramię i wychodzące ostrze). C na barku: pięść przy brodzie z przodu, miecz między tułowiem a kapturem (wychodzi z pięści i chowa się za głowę).' },
    { id: 't2m', key: 'wind', title: '2b. Zamach do tyłu: Maul (pełny wind)', opts: WIND, wpn: () => 'maul',
      ask: 'Te same trzy reguły co 2a (jeden wybór dla obu broni), tu na Maulu z dwiema rękami w ustawieniu z tematu 3. Kąt broni i zegar windu są z gry, zmienia się tylko, gdzie jest pięść i która warstwa.' },
    { id: 't3', key: 'maul', title: '3. Maul oburącz (także w windzie)', opts: MAUL2, wpn: () => 'maul',
      ask: 'Dalsza ręka zawsze za tułowiem (widać tylko to, co wystaje), jej pięść na trzonku. A dłonie razem przy jelcu. B rozstawione: bliższa 9 jednostek wyżej (dziś to ostrze, na Sledge będzie to trzonek). C chwyt przesuwny: rozstawione w spoczynku, w zamachu bliższa zjeżdża do dalszej.' },
    { id: 't4', key: 'shade', title: '4. Dwie ręce Shade’a', opts: SHADE, wpn: () => 'rogue',
      ask: 'Dalsza ręka i jej sztylet zawsze za tułowiem (ciemniejsze), więc nie mogą się już spotkać na piersi. A dalsza wysoko przed twarzą, bliższa nisko. B dalsza z tyłu przy biodrze, sztylet w dół. C odwrotnie niż A: bliższa wysoko przy brodzie, dalsza nisko z przodu. Cios 2 to dalsza ręka (kolumna środkowa).' },
    { id: 't5', key: 'bow', title: '5. Łuk w skali postaci (×1,27)', opts: BOWO, wpn: () => 'bow',
      ask: 'Łuk rysowany w postaci (×1,27, odbity z nią): ma ok. 37 px, tyle co cała postać, więc przy rękach tej długości cięciwa wypada na tułowiu. Jedna ręka na majdanie, druga ciągnie cięciwę (strzały startują z cięciwy). A bliższa ręka na majdanie, dalsza ciągnie za tułowiem. B dalsza na majdanie, bliższa ciągnie z przodu. C jak B, ale ręka z łukiem bierze tylko 60% kąta w pionie (strzała leci w kursor jak dziś).' },
  ];
  const topic = id => TOPICS.find(q => q.id === id);

  // ----------------------------------------------------------------------------------------------------------------- capture
  const CW = 96, CH = 102, BELOW = 22;
  const CAP = {};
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
  const capKey = (id, zoom) => id + '|' + zoom + '|' + JSON.stringify(PICK) + (id === 't1' ? UI.wpn1 : '') + UI.marks;
  function capture(id, zoom) {
    const key = capKey(id, zoom); if (CAP[key]) return CAP[key];
    for (const k of Object.keys(CAP)) delete CAP[k];
    const T = topic(id), wpn = T.wpn(), sc = S[wpn], savedAT = AT; AT = 1.7;
    const res = { rows: [] };
    try {
      for (const ang of ANGLES) {
        ANG = ang; const row = { ang, cells: {} };
        for (const pose of ['rest', 'wind', 'spec']) {
          sc[pose].go();
          const p = G.player;
          for (const o of ['T', 'A', 'B', 'C']) {
            RIG = o === 'T' ? null : Object.assign({}, PICK, { [T.key]: o });
            const win = { x0: p.x - CW / 2 + 10 * (Math.cos(ANG * Math.PI / 180) < 0 ? -1 : 1), y0: p.y - (CH - BELOW), w: CW, h: CH };
            row.cells[pose + o] = crop(win, zoom);
          }
          RIG = null;
        }
        res.rows.push(row);
      }
    } finally { RIG = null; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; }
    return (CAP[key] = res);
  }
  window.__HD060 = { PICK, UI, CAP, capture, TOPICS, S };

  // ----------------------------------------------------------------------------------------------------------------- page
  const HIT = [];
  let pending = null;
  function need(id, zoom) {
    const key = capKey(id, zoom); if (pending === key) return; pending = key; UI.err = '';
    setTimeout(() => { try { capture(id, zoom); } catch (e) { UI.err = String(e && e.message || e); console.error(e); } pending = null; }, 30);
  }
  const btn = (id, label, x, y, w, h, on, size = 13) => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? 'rgba(255,224,138,0.22)' : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    fitText(label, x + w / 2, y + h / 2 + size * 0.36, w - 8, size, on ? '#ffe08a' : '#dfe6f2', 'center', '800');
  };
  function wrapText(str, x, y, maxW, size, color, lh, weight = '600') {
    ctx.font = `${weight} ${size}px ${FONT_UI}`; const words = str.split(' '); let line = '', n = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; line = w; ctx.font = `${weight} ${size}px ${FONT_UI}`; } else line = t; }
    if (line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; } return n;
  }
  const OPTS = ['T', 'A', 'B', 'C'], POSES = ['rest', 'wind', 'spec'];
  const optName = (T, o) => o === 'T' ? 'Dziś (gra 0.97.81)' : o + ': ' + T.opts[o].name;
  function pageTopic(id) {
    const T = topic(id), zoom = UI.zoom, cap = CAP[capKey(id, zoom)];
    text(T.title, 24, 66, 17, '#ffffff', 'left', '800');
    if (id === 't1') ['blade', 'maul', 'rogue', 'bow'].forEach((w, i) => btn('wpn1|' + w, { blade: 'Blade', maul: 'Maul', rogue: 'Shade', bow: 'Łuk' }[w], 700 + i * 70, 52, 64, 20, UI.wpn1 === w, 12));
    if (T.wpn() === 'maul') btn('marks', UI.marks ? 'Koła ataków Maula: wł. (jak w grze)' : 'Koła ataków Maula: wył.', 1000, 52, 256, 20, UI.marks, 11);
    wrapText(T.ask, 24, 86, 1232, 11.5, '#c9d3e6', 14);
    const top = 124;
    if (!cap) { need(id, zoom); text(UI.err ? 'Błąd renderowania: ' + UI.err : 'Renderowanie klatek z gry…', 24, top + 40, 18, UI.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); return; }
    const sc = S[T.wpn()], opts = zoom === 1 ? OPTS : ['T', PICK[T.key]];
    const cw = CW * zoom, ch = CH * zoom, gx = 44, gap = zoom === 1 ? 8 : 16, gw = cw * 3;
    const rows = zoom === 1 ? cap.rows : cap.rows.slice(UI.angPage * 2, UI.angPage * 2 + 2);
    opts.forEach((o, gi) => {
      const x = gx + gi * (gw + gap), on = o !== 'T' && PICK[T.key] === o;
      if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, top, gw, 22); text(optName(T, o), x + gw / 2, top + 15, 12, '#9fb0cc', 'center', '800'); }
      else btn('pick|' + T.key + '|' + o, optName(T, o) + (on ? '  ✓' : ''), x, top, gw, 22, on, 12);
      POSES.forEach((ps, pi) => fitText(sc[ps].label, x + pi * cw + cw / 2, top + 36, cw - 4, 10.5, '#9fb0cc', 'center', '700'));
    });
    rows.forEach((row, ri) => {
      const y = top + 42 + ri * (ch + 4);
      ctx.save(); ctx.translate(30, y + ch / 2); ctx.rotate(-Math.PI / 2); fitText(row.ang + '° ' + ANG_NAME[row.ang], 0, 0, ch - 4, 10.5, '#c9d3e6', 'center', '700'); ctx.restore();
      opts.forEach((o, gi) => {
        const x = gx + gi * (gw + gap), on = o !== 'T' && PICK[T.key] === o;
        POSES.forEach((ps, pi) => {
          const c = row.cells[ps + o]; ctx.drawImage(c, x + pi * cw, y, cw, ch);
          ctx.strokeStyle = on ? 'rgba(255,224,138,0.55)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + pi * cw + 0.5, y + 0.5, cw - 1, ch - 1);
        });
      });
    });
    if (zoom === 2) {
      [0, 1, 2].forEach(i => btn('angp|' + i, 'kąty: ' + ANGLES.slice(i * 2, i * 2 + 2).join('°, ') + '°', 900 + i * 120, top + 2 * (ch + 4) + 50, 112, 22, UI.angPage === i, 11));
      text('2×: Dziś i Twój obecny wybór obok siebie, dwa kąty naraz.', gx, top + 2 * (ch + 4) + 66, 12, '#9fb0cc', 'left', '700');
    }
    const others = Object.keys(PICK).filter(k => k !== T.key).map(k => ({ prop: 'ręce', wind: 'zamach', maul: 'Maul', shade: 'Shade', bow: 'łuk' }[k] + ' ' + PICK[k])).join(' · ');
    fitText('Pozostałe ustawienia w kolumnach A / B / C: ' + others + ' (zmieniają się, gdy klikniesz wybór w innym temacie). Broń w obecnym kształcie; klatki nieruchome.', 24, 712, 1232, 11, '#9fb0cc', 'left', '600');
  }
  const DECIDE = [
    ['prop', '1. Grubość rąk i wielkość pięści', 'Dziś ok. 10 px, pięść węższa od ręki. A smukłe / B średnie / C zwężane (ramię grubsze, przedramię cieńsze). Jeden wybór dla wszystkich klas.'],
    ['wind', '2. Zamach do tyłu (Blade cios 1, Maul wind)', 'Gdzie jest pięść, gdy broń idzie do tyłu, i co jest przed czym: A nad głową (wszystko z przodu) / B za głową (ręka i broń za kapturem) / C na barku (pięść z przodu, broń za głową).'],
    ['maul', '3. Maul oburącz', 'A dłonie razem / B rozstawione / C chwyt przesuwny (rozstawione w spoczynku, razem w zamachu). Dalsza ręka zawsze za tułowiem.'],
    ['shade', '4. Dwie ręce Shade’a', 'A dalsza wysoko przed twarzą / B dalsza z tyłu przy biodrze / C bliższa wysoko, dalsza nisko. Dalsza ręka i sztylet za tułowiem.'],
    ['bow', '5. Łuk ×1,27 z dwiema rękami', 'A bliższa ręka na majdanie / B dalsza na majdanie, bliższa ciągnie / C jak B z płaskim kątem pionowym (60%).'],
  ];
  function pageDecide() {
    text('HD-060, etap 1: makieta rigu rąk i broni (decyzja 022, opcja C)', 24, 72, 20, '#ffffff', 'left', '800');
    wrapText('Do decyzji poniżej: po jednym wyborze w każdym z pięciu tematów. Każda klatka to prawdziwa gra (pokój, ciało, kąty i zegary zamachów z 0.97.81), 1:1 przy 2560×1440; kolumna „Dziś” to gra bez zmian. A / B / C zmieniają tylko ręce, chwyt i kolejność warstw. Broń jest w obecnym kształcie: wybrane w HD-019 wyglądy (Sledge, Longbow, Cord reel, Sky bow, Shard / Stiletto) wejdą dopiero w prototyp w ruchu. Special miecza bez zmian (wirujący wybuch), odbicie lustrzane jak w grze.', 24, 96, 1232, 12.5, '#c9d3e6', 16);
    DECIDE.forEach(([k, name, desc], i) => {
      const y = 158 + i * 70, T = TOPICS.find(q => q.key === k);
      text(name, 24, y + 14, 15, '#ffe08a', 'left', '800');
      ['A', 'B', 'C'].forEach((o, j) => btn('pick|' + k + '|' + o, o + ': ' + T.opts[o].name, 420 + j * 200, y, 190, 22, PICK[k] === o, 12));
      btn('page|' + TOPICS.find(q => q.key === k).id, 'pokaż klatki →', 1030, y, 130, 22, false, 12);
      wrapText(desc, 24, y + 40, 1232, 12, '#c9d3e6', 15);
    });
    text('Otwarte poza tematami (do decyzji później):', 24, 520, 13, '#ffffff', 'left', '800');
    wrapText('a) Quake Maula: dziś postać w Special stoi w spoczynku (klatka „Special (Quake)”). Uderzenie w ziemię to nowa poza z własnym zegarem, czyli więcej niż opcja C; pytanie, czy chcesz ją w prototypie w ruchu. ' +
      'b) Cios 2 Blade (zamach od dołu, ostrze w dół i do tyłu): dziś rysowany za ciałem; w rigu jest z przodu, bo broń w bliższej ręce przy biodrze jest po bliższej stronie. To zmiana wyglądu, której tu nie pokazuję osobno (widać ją dopiero w ruchu). ' +
      'c) Staff, Glyphs, Binder: nie ma ich w makiecie (ich poza zależy od zegara renderu, narzędzie klatek go nie przesuwa); dostaną grubość rąk z tematu 1 w prototypie.', 24, 540, 1232, 12, '#c9d3e6', 15);
    const sel = DECIDE.map(([k, name]) => name.split(' ')[0] + ' ' + PICK[k] + ' (' + TOPICS.find(q => q.key === k).opts[PICK[k]].name + ')').join(' · ');
    text('Zaznaczone teraz: ' + sel, 24, 652, 13, '#ffe08a', 'left', '800');
    fitText('Wartości startowe (B, C, C, A, B) to tylko punkt wyjścia porównań, nie Twój wybór. Kliknij swoje i napisz mi je w czacie (strona nic nie zapisuje).', 24, 672, 1232, 12, '#9fb0cc', 'left', '600');
    fitText('Testowane tylko w headless Chromium (bez GPU); klatki to Canvas 2D gry. Ruchu nie ma: jak zamach czyta się w tempie, pokaże prototyp.', 24, 690, 1232, 12, '#9fb0cc', 'left', '600');
  }
  const OLD = [
    '022 (2026-11-02): opcja C (rig tylko rąk i broni: tabela chwytów, ręce z łokciem przez IK, kolejność warstw), ciało i zegary zamachów zostają; HD-060 przed prototypem HD-019; lustro akceptowane; Special miecza bez zmian.',
    '022 diagnoza (noc 2026-11-01): ręka zawsze rysowana przed ciałem na płaskiej elipsie, ostrze za ciałem przy cos(th) < -0,25, więc w zamachu pięść na piersi, ostrze zza kaptura (#169). Ręka ok. 10 px, 48% tułowia.',
    '021 / HD-019: wybrane wyglądy broni: Maul Sledge, Shade hybryda Shard / Stiletto, Bow Longbow, Volley Cord reel, Downpour Sky bow. Wejdą na nowy rig.',
    '019 (2026-11-01): Duelist D1, ręce A3 (niższy bark, płaska ścieżka pięści, Maul oburącz), zbudowane w 0.97.81. 020 pkt 1: Shade, dwa sztylety B (ręce na zmianę).',
    'Zasada 2026-11-01: makieta (klatki) → prototyp w ruchu → jeden build z HD-019, dopiero gdy wszystkie pytania wizualne tematu są wybrane.',
  ];
  function pageOld() {
    text('Wcześniejsze decyzje, których dotyka ta makieta (to pierwsza runda HD-060, starszych rund nie ma)', 24, 72, 17, '#ffffff', 'left', '800');
    let y = 104; OLD.forEach(l => { y += 18 * wrapText(l, 24, y, 1232, 12.5, '#c9d3e6', 18) + 10; });
  }
  render = function () {
    HIT.length = 0;
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|decide', 'Do decyzji', 24, 12, 110, 28, UI.page === 'decide', 13);
    const tabs = [['t1', '1 Ręce'], ['t2b', '2a Zamach Blade'], ['t2m', '2b Zamach Maul'], ['t3', '3 Maul oburącz'], ['t4', '4 Shade'], ['t5', '5 Łuk']];
    tabs.forEach(([id, n], i) => btn('page|' + id, n, 142 + i * 128, 12, 120, 28, UI.page === id, 13));
    btn('zoom', UI.zoom === 1 ? 'Zoom 1:1' : 'Zoom 2×', 922, 12, 96, 28, UI.zoom === 2, 13);
    btn('old', 'Wcześniejsze decyzje', 1026, 12, 166, 28, UI.page === 'old', 12);
    if (UI.page === 'decide') pageDecide(); else if (UI.page === 'old') pageOld(); else pageTopic(UI.page);
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') UI.page = a; else if (k === 'zoom') UI.zoom = UI.zoom === 1 ? 2 : 1; else if (k === 'old') UI.page = UI.page === 'old' ? 'decide' : 'old';
    else if (k === 'pick') PICK[a] = b; else if (k === 'wpn1') UI.wpn1 = a; else if (k === 'angp') UI.angPage = +a; else if (k === 'marks') UI.marks = !UI.marks;
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    const ids = ['decide', ...TOPICS.map(q => q.id)], i = ids.indexOf(UI.page);
    if (e.code === 'ArrowRight') UI.page = ids[Math.min(ids.length - 1, i + 1)];
    else if (e.code === 'ArrowLeft') UI.page = ids[Math.max(0, i - 1)];
    else if (e.code === 'KeyZ') UI.zoom = UI.zoom === 1 ? 2 : 1;
  });
  HD.setManual(true); G.state = 'title';
})();
