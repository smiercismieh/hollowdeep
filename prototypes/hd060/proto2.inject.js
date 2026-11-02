// HD-060 stage 2, PROTOTYPE 2 (2026-11-02): prototype 1 + Maciej's notes on it: Shade's far-hand slash redone as a backhand (D, normal grip) or a
// karambit-style hook (E, reverse grip: the blade under the fist), with a smooth way back to the hip; short poses for the three bow Specials (on / off).
// Prototype 1 header follows.
// HD-060 stage 2 (2026-11-02): PROTOTYPE IN MOTION of the hand-and-weapon rig (decision 022, option C) with Maciej's picks from the mockups:
// arms C (tapered), wind-up A (above the head), Maul A (both fists at the end of the haft), Shade B (far hand back at the hip), bow C (far hand on the grip,
// 60% of the vertical aim), the HD-019 weapon looks (Sledge, Shard/Stiletto hybrid, Longbow, Cord reel, Sky bow), the bows within 5 px of each other
// (Cord reel 43, Sky bow 46, Longbow 48 px at 1:1) and a new Quake strike pose (drawing only, its clock from QUAKE_FX).
// python prototypes/game-proto.py prototypes/hd060/proto2.inject.js <out.html>
// The page steps the real simulation live (scripted input loops: attack, Special, walking) and draws every tick twice into small canvases (ctx swapped as
// drawTinted does): "Today" with the game's code, "New" with the rig; 3x and 1:1. "Zagraj" runs a normal room with the rig. Layout and the copy button: HD-061.
// Drawing only: no G.rng, nothing written to G but p.sideFx (the game does that too).
(() => {
  // ----------------------------------------------------------------------------------------------------------------- state
  const PICK = { prop: 'C', wind: 'A', maul: 'A', shade: 'D', bow: 'C' };   // shade D / E: prototype 2 (B was 'popraw')   // Maciej's picks, 2026-11-02 (decision 022)
  const UI = { page: 'list', fx: true, err: '', god: true, bowSpec: true };   // bowSpec: the new bow Special poses                    // fx: the game's effects (swing smears, particles, Quake circles, charge rings)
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
  SHADE.D = Object.assign({}, SHADE.B, { name: 'B + backhand', arc: 'back' });                    // prototype 2: normal grip, a backhand from the hip
  SHADE.E = Object.assign({}, SHADE.B, { name: 'B + karambit', arc: 'rev', farTh: 1.95 });        // prototype 2: reverse grip, the blade hangs under the fist and hooks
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
    let N = busy && !farSwing ? handFor(BP, r, WD, SH_N) : restNear;
    const F = SO.arc ? farArc(p, r, SO.arc) : farSwing ? handFor(BP, r, WD, SH_F) : restFar;
    if (SO.arc && F.w > 0 && !(busy && !farSwing)) {   // prototype 2: while the far hand cuts, the near one pulls in to the chest (it was in the way)
      const k = F.w * 0.85; N = Object.assign({}, N, { hand: lerpPt(N.hand, [SA.chamber[0] * r, SA.chamber[1] * r], k), th: lerp(N.th, 1.7, k) });   // the near dagger points down, out of the way
    }
    const hot = HOT;
    // the far hand and its dagger: always behind the body (only what leaves the silhouette shows), darker
    RL.back.push(dark(() => { if (SO.arc) arcTrail(F, r, L, SO.arc); else if (farSwing) swingFx(BP, F.sh, F.hand, F.th, L, r); SWORD_HOT = hot; wpnDraw(F.hand[0], F.hand[1], F.th, L); armDraw(F.sh, F.hand, PR, col); fistDraw(F.hand, PR); }));
    if (busy && !farSwing) RL.front.push(() => swingFx(BP, N.sh, N.hand, N.th, L, r));
    RL[N.lay.wpn].push(() => { SWORD_HOT = hot; wpnDraw(N.hand[0], N.hand[1], N.th, L); });
    RL[N.lay.arm].push(() => { armDraw(N.sh, N.hand, PR, col); fistDraw(N.hand, PR); });
  }
  // --- prototype 2: Shade's far-hand slash as a backhand / karambit hook (drawing only; the swing's clock is the game's p.atk, the way back has its own
  // drawing clock in a WeakMap keyed by the player, never on G). Points in r, body frame; s = the swing's progress (wind-up 0-0.15, cut 0.15-0.85, follow 0.85-1).
  const SA = { rest: [-0.76, -0.12], back: [-0.86, -0.32], ctrl: [0.16, 0.30], end: [0.86, -0.70], over: [0.94, -0.80], chamber: [0.26, 0.06], retCtrl: [0.10, 0.28], ret: 0.24 };
  const SA_TH = { back: { rest: 2.45, back: 2.75, end: -0.55, over: -0.8 }, rev: { rest: 1.95, back: 2.3, end: 1.1, over: 0.85 } };
  const FARS = new WeakMap();
  const bez = (a, c, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };
  const lerpPt = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  function farArcAt(s, kind) {
    const T = SA_TH[kind];
    if (s < 0.15) { const u = sm(s / 0.15); return { h: lerpPt(SA.rest, SA.back, u), th: lerp(T.rest, T.back, u) }; }
    if (s < 0.85) { const u = easeOutCubic((s - 0.15) / 0.7); return { h: bez(SA.back, SA.ctrl, SA.end, u), th: lerp(T.back, T.end, u) }; }
    const u = sm((s - 0.85) / 0.15); return { h: lerpPt(SA.end, SA.over, u), th: lerp(T.end, T.over, u) };
  }
  function farArc(p, r, kind) {
    let st = FARS.get(p); if (!st) FARS.set(p, st = { h: null, th: 0, t: -9 });
    const sh = [SH_F[0] * r, SH_F[1] * r], T = SA_TH[kind];
    if (p.atk && p.atk.i === 1) {
      const tm = hitTiming(bladeCombo()[1]), t = p.atk.t, W = tm.windup, A = tm.active, Rr = tm.recovery;
      const s = t < W ? 0.15 * t / W : t < W + A ? 0.15 + 0.7 * (t - W) / A : 0.85 + 0.15 * clamp((t - W - A) / Rr, 0, 1);
      const q = farArcAt(s, kind); st.h = q.h; st.th = q.th; st.t = G.clock;
      return { sh, hand: [q.h[0] * r, q.h[1] * r], th: q.th, s, w: sm(s / 0.15) };
    }
    const dt = G.clock - st.t;
    if (st.h && dt >= 0 && dt < SA.ret) { const u = sm(dt / SA.ret), h = bez(st.h, SA.retCtrl, SA.rest, u); return { sh, hand: [h[0] * r, h[1] * r], th: lerp(st.th, T.rest, u), w: 1 - u }; }
    return { sh, hand: [SA.rest[0] * r, SA.rest[1] * r], th: T.rest };
  }
  function arcTrail(F, r, L, kind) {   // the blade tip's path over the last part of the cut (the game's cyan smear colour), only while cutting
    if (!UI.fx || F.s === undefined || F.s < 0.17 || F.s > 0.97) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const n = 10, s0 = Math.max(0.15, F.s - 0.32);
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const s = s0 + (F.s - s0) * i / n, q = farArcAt(s, kind), tip = [q.h[0] * r + Math.cos(q.th) * L * 0.95, q.h[1] * r + Math.sin(q.th) * L * 0.95];
      if (prev) { ctx.strokeStyle = `rgba(170,245,255,${0.7 * i / n})`; ctx.lineWidth = 2 + 6 * i / n; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); }
      prev = tip;
    }
    ctx.restore();
  }
  // --- prototype 2: short poses for the bow Specials (drawing only; the cast is found by p.specialCd jumping up, kept in a WeakMap). The game fires them
  // on the press, so these are follow-throughs: Bow = the release of the fan (recoil), Volley = a yank on the cord, Downpour = a shot up into the sky.
  const SPC = new WeakMap();
  const BSP = { bow: 0.26, volley: 0.4, rain: 0.36 };
  function bowSpecPose(p) {
    let st = SPC.get(p); if (!st) SPC.set(p, st = { prev: 0, t0: -9 });   // prev 0: a new player (every loop restarts the run) may already be past the cast on its first frame
    if ((p.specialCd || 0) > st.prev + 0.3) st.t0 = G.clock;
    st.prev = p.specialCd || 0;
    const v = G.variant || 'bow', D = BSP[v], t = G.clock - st.t0;
    if (!(t >= 0 && t < D)) return null;
    const u = t / D, fade = 1 - sm((u - 0.35) / 0.65), bell = Math.min(1, u / 0.2) * fade;
    if (v === 'bow') return { k: 0, phiAdd: -0.2 * fade, lean: -0.12 * fade, dh: [-0.42 * fade, -0.16 * fade] };
    if (v === 'volley') {   // the drawing hand goes to the reel, then yanks the cord back over the shoulder
      const go = sm(u / 0.25), yank = sm((u - 0.25) / 0.3);
      return { k: 0, phiAdd: -0.1 * bell, lean: -0.15 * yank * fade, toReel: go * (1 - yank), hand: [-0.55, -0.66], hw: yank * fade, cord: u > 0.2 && u < 0.85 };
    }
    return { k: 0, phi: -1.2, w: bell, lean: -0.14 * bell, dh: [-0.3 * bell, -0.18 * bell] };   // rain: up into the sky, whatever the aim
  }
  function bowOps(p, r, O, P, fx, lean, RL, BX) {
    const BO = BOWO[O.bow], PR = PROPS[O.prop], col = P.sleeve, W = bowCfg(), b = p.bow || { charging: false, t: 0 };
    const k = BX && BX.k !== undefined ? BX.k : b.charging ? clamp(b.t / W.chargeTime, 0, 1) : 0;
    let phi = clamp(Math.atan2(Math.sin(p.aim), Math.cos(p.aim) * fx) - lean, -1.5, 1.5) * BO.pitch;
    if (BX) { if (BX.phi !== undefined) phi = lerp(phi, BX.phi, BX.w); phi += BX.phiAdd || 0; }
    const c0 = Math.cos(phi), s0 = Math.sin(phi);
    const shN = [SH_N[0] * r, SH_N[1] * r], shF = [SH_F[0] * r, SH_F[1] * r];
    const gsh = BO.grip === 'near' ? shN : shF, dsh = BO.grip === 'near' ? shF : shN;
    const grip = [gsh[0] + c0 * r * 0.74, gsh[1] + s0 * r * 0.74];
    const S = bowSized(G.variant || 'bow'), ox = grip[0] - c0 * S.bx, oy = grip[1] - s0 * S.bx;   // the bow's frame: origin on the string line, the grip (belly) at bx
    const nk = limbTipX(S) - 3 - 10 * k, sv = [ox + c0 * nk, oy + s0 * nk];                    // the nock = the drawing hand (as the game: 3 behind the tips' line, a draw pulls 10 more)
    const bow = () => { ctx.save(); ctx.translate(ox, oy); ctx.rotate(phi); bowShape(S, phi, BX ? { charging: false } : b, k); ctx.restore(); markPlayerMuzzle(sv[0], sv[1]); };
    let dh = sv;   // the drawing hand: on the nock, or where a Special pose takes it
    const reel = [ox + c0 * (S.bx - 1) + s0 * 6.4, oy + s0 * (S.bx - 1) - c0 * 6.4];
    if (BX && BX.dh) dh = [sv[0] + BX.dh[0] * r, sv[1] + BX.dh[1] * r];
    if (BX && BX.toReel) dh = lerpPt(dh, reel, BX.toReel);
    if (BX && BX.hand) dh = lerpPt(dh, [BX.hand[0] * r, BX.hand[1] * r], BX.hw);
    const cord = () => { if (BX && BX.cord) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(95,243,255,0.9)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(reel[0], reel[1]); ctx.lineTo(dh[0], dh[1]); ctx.stroke(); ctx.restore(); } };
    if (BO.grip === 'near') {
      RL.back.push(dark(() => { armDraw(dsh, dh, PR, col); fistDraw(dh, PR); }));
      RL.front.push(() => { bow(); cord(); armDraw(gsh, grip, PR, col); fistDraw(grip, PR); });
    } else {
      RL.back.push(dark(() => armDraw(gsh, grip, PR, col)));
      RL.front.push(() => { bow(); cord(); dark(() => fistDraw(grip, PR))(); armDraw(dsh, dh, PR, col); fistDraw(dh, PR); });
    }
  }

  // drawLookProfile with the rig (the body part is the game's code, copied from 16u as of 0.97.81)
  function rigProfile(p, x, y, vx, vy, sp, L, P) {
    const r = p.r, t = AT, a = p.aim, S = PROFILE_SCALE.player, O = RIG;
    const melee = G.weapon === 'blade', BP = melee ? bladeSidePose(p) : null;
    if (BP) quakePose(p, BP);   // the new Quake strike (drawing only)
    const want = Math.cos(BP ? BP.dir : a);
    if (p.atk || p.spec || !p.sideFx) p.sideFx = want < 0 ? -1 : 1;
    else if (want * p.sideFx < -0.25) p.sideFx = -p.sideFx;
    const fx = p.sideFx;
    ctx.save(); ctx.translate(x, y); PLAYER_BASE = ctx.getTransform();
    ctx.save(); ctx.scale(S, S); profileShadow(r, 0.8); ctx.restore();
    ctx.scale(fx * S, S);
    const fwd = vx * fx, bob = Math.sin(t * 3.2) * 1.6 - (p.dash ? 2 : 0);
    const BX = G.weapon === 'bow' && UI.bowSpec ? bowSpecPose(p) : null;   // prototype 2: the bow Special poses
    const lean = clamp(fwd / 1400, -0.18, 0.3) + (BP ? BP.lean : 0) + (BX ? BX.lean : 0);
    ctx.translate(BP ? BP.shift * r : 0, bob - r * 0.15); ctx.rotate(lean);
    const HOT = G.variant === 'rogue' && p.critT > 0 ? clamp(p.critT / (p.critMax || 1), 0.35, 1) : 0;
    const RL = { back: [], mid: [], front: [] };
    if (BP) meleeOps(p, BP, r, O, P, HOT, RL); else if (G.weapon === 'bow') bowOps(p, r, O, P, fx, lean, RL, BX);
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
  const BOW_PX = { bow: 48, volley: 43, rain: 46 };   // heights at 1:1 (Maciej: at most 5 px apart); 1 body unit = 1.27 px
  const BOW_CACHE = {};
  function bowSized(id) {   // the bow scaled as a whole to its height (the line widths stay)
    if (BOW_CACHE[id]) return BOW_CACHE[id];
    const S = BOWS[id], k = BOW_PX[id] / 2.54 / S.h;
    return (BOW_CACHE[id] = Object.assign({}, S, { h: S.h * k, bx: S.bx * k, rc: S.rc * k, grip: S.grip * k }));
  }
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

  // ----------------------------------------------------------------------------------------------------------------- the Maul's Quake strike (new pose, Maciej 2026-11-02)
  // The Quake has no wind-up in the game: the first burst erupts on the cast. The pose is drawing only and reads its clock from QUAKE_FX (the cast's G.clock,
  // already kept for the fault line), never from G: the hammer drops from overhead to the ground in QK.drop s, stays down while the bursts run, then recovers.
  const QK = { drop: 0.06, hold: 0.36, back: 0.6, ground: -0.12, lean: 0.22, shift: 0.18 };   // ground: the haft's angle with the head on the floor ahead (feet level, after the lean)
  function quakePose(p, BP) {
    if (G.variant !== 'maul' || !QUAKE_FX.length) return;
    const q = QUAKE_FX[QUAKE_FX.length - 1], t = G.clock - q.c0;
    if (!(t >= 0 && t < QK.back)) return;
    if (t < QK.drop) { const u = t / QK.drop; BP.th = lerp(-2.3, QK.ground, u * u); BP.lean = lerp(-0.1, QK.lean, u); BP.shift = QK.shift * u; BP.smear = [-2.3, BP.th, 0.9]; BP.reach = 1.1; }
    else if (t < QK.hold) { BP.th = QK.ground; BP.lean = QK.lean; BP.shift = QK.shift; BP.reach = 1.1; BP.smear = t < QK.drop + 0.08 ? [-2.3, QK.ground, 0.9 * (1 - (t - QK.drop) / 0.08)] : null; }
    else { const u = sm((t - QK.hold) / (QK.back - QK.hold)); BP.th = lerp(QK.ground, BP.th, u); BP.lean = lerp(QK.lean, BP.lean, u); BP.shift = lerp(QK.shift, 0, u); BP.reach = lerp(1.1, 1, u); }
  }

  // ----------------------------------------------------------------------------------------------------------------- live scenes (the real simulation, stepped by the page)
  function base(w, v, clean = true) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true; QUAKE_FX.length = 0;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; p.sideFx = 0; return p;
  }
  // a sequence = segments of [held keys, ticks]; 'M0' = Attack, 'M2' = Special (pressed on the segment's first tick), 'R' / 'L' = walk right / left
  const SEQ = {
    blade: [['Kombinacja (3 ciosy)', [[['M0'], 46], [[], 34]]], ['Special', [[['M2'], 2], [[], 52]]], ['Chód w obie strony', [[['R'], 40], [['L'], 40]]], ['Chód + atak', [[['R', 'M0'], 46], [[], 26]]]],
    maul: [['Wind i slam', [[['M0'], 40], [[], 46]]], ['Jab ×2', [[['M0'], 4], [[], 22], [['M0'], 4], [[], 30]]], ['Quake', [[['M2'], 2], [[], 52]]], ['Chód w obie strony', [[['R'], 40], [['L'], 40]]]],
    rogue: [['Dwa cięcia i powrót', [[['M0'], 22], [[], 44]]], ['Kombinacja (ręce na zmianę)', [[['M0'], 52], [[], 30]]], ['Special: zniknięcie i zasadzka', [[['M2'], 3], [[], 30], [['M0'], 26], [[], 24]]], ['Chód + atak', [[['R', 'M0'], 46], [[], 26]]]],
    bow: [['Naciąg i strzał', [[['M0'], 56], [[], 34]]], ['Special: wachlarz', [[['M2'], 2], [[], 40]]], ['Chód w obie strony', [[['R'], 40], [['L'], 40]]], ['Szybkie strzały', [[['M0'], 3], [[], 22], [['M0'], 3], [[], 22]]]],
    volley: [['Szybkie strzały', [[['M0'], 40], [[], 30]]], ['Special: przywołanie', [[['M0'], 60], [[], 12], [['M2'], 2], [[], 36]]], ['Chód w obie strony', [[['R'], 40], [['L'], 40]]]],
    rain: [['Naciąg i strzał', [[['M0'], 56], [[], 34]]], ['Special: znak deszczu', [[['M2'], 2], [[], 40]]], ['Chód w obie strony', [[['R'], 40], [['L'], 40]]]],
  };
  const VARS = [
    { id: 'blade', w: 'blade', v: null, name: 'Blade', topics: ['prop', 'wind'], note: 'Zamach A: przy ciosie 1 pięść idzie nad kaptur, ręka i miecz z przodu (ręka przechodzi przez twarz: sprawdź, czy nie miga). Special bez zmian.' },
    { id: 'maul', w: 'blade', v: 'maul', name: 'Maul · Sledge', topics: ['prop', 'wind', 'maul', 'quake'], note: 'Maul A: obie pięści przy końcu trzonka, także w windzie. Quake: nowa poza uderzenia w ziemię (gra nie ma zamachu przed pierwszym wybuchem, więc młot dochodzi do ziemi ok. 3 klatki po nim).' },
    { id: 'rogue', w: 'blade', v: 'rogue', name: 'Shade · Shard/Stiletto', topics: ['shade', 'prop', 'wind'], note: 'Prototyp 2: cios dalszą ręką od biodra z tyłu, łukiem dołem do przodu i wysoko, potem płynny powrót do biodra (0,24 s). D: zwykły chwyt (backhand). E: chwyt odwrócony, ostrze pod pięścią (jak karambit). Kształt ostrza bez zmian (wybór z HD-019).' },
    { id: 'bow', w: 'bow', v: null, name: 'Bow · Longbow', topics: ['bowSpec', 'bow', 'height'], note: 'Łuk C: dalsza ręka na majdanie, bliższa ciągnie; ręka z łukiem bierze 60% kąta w pionie. Longbow 48 px (był 53). Prototyp 2: Special z krótką pozą (E): odrzut po wypuszczeniu wachlarza (0,26 s).' },
    { id: 'volley', w: 'bow', v: 'volley', name: 'Volley · Cord reel', topics: ['bowSpec', 'bow', 'height'], note: 'Cord reel 43 px (bez zmian). Szybkie strzały bez naciągu: cięciwa wraca od razu. Prototyp 2: Special z krótką pozą (E): szarpnięcie linki z kołowrotka (0,4 s).' },
    { id: 'rain', w: 'bow', v: 'rain', name: 'Downpour · Sky bow', topics: ['bowSpec', 'bow', 'height'], note: 'Sky bow 46 px (był 61): traci najwięcej; sprawdź, czy kamień i proporczyki wystarczą, żeby go rozpoznać. Prototyp 2: Special z krótką pozą (E): strzał w niebo niezależnie od celu (0,36 s).' },
  ];
  const ITEMS = {   // what Maciej judges in motion (the copy line is built from these)
    prop: { name: 'Ręce C', alt: 'prop' }, wind: { name: 'Zamach A', alt: 'wind' }, maul: { name: 'Maul A', alt: 'maul' },
    shade: { name: 'Shade: cios dalszą ręką', alt: 'shade', alts: { B: 'B (prot. 1)', D: 'D backhand', E: 'E karambit' }, choices: { D: 'D backhand', E: 'E karambit' } },
    bowSpec: { name: 'Pozy Special łuków', alts: { on: 'z pozą', off: 'bez (dziś)' }, choices: { on: 'dodać', off: 'zostawić bez' } },
    bow: { name: 'Łuk C', alt: 'bow' }, height: { name: 'Łuki 43 / 46 / 48 px' }, quake: { name: 'Poza Quake' },
  };
  const VERDICT = { prop: 'ok', wind: 'ok', maul: 'ok', bow: 'ok', height: 'ok', quake: 'ok', shade: 'D' };   // prototype 2: Shade D picked
  const SHOW = { prop: ['blade', 0], wind: ['blade', 0], maul: ['maul', 0], shade: ['rogue', 0], bowSpec: ['rain', 1], bow: ['bow', 0], height: ['rain', 0], quake: ['maul', 2] };   // where to look: tab + sequence (opened at 1/4 speed)   // item -> 'ok' | 'fix' | a choice; prototype 1's verdicts filled in
  const ALT = {};       // the option drawn in the "new" column (default: Maciej's pick); lets him compare the other options in motion
  const altOf = k => ALT[k] || PICK[k];
  const LIVE = { seq: 0, ang: 2, speed: 1, paused: false, tick: 0, acc: 0, last: 0, key: '', stepOnce: false, play: null };
  const ANGLES = [-90, -40, 20, 75, 160, 'spin'];
  const angName = a => a === 'spin' ? 'obrót' : a + '°';
  function flatSeq(vid) { const out = []; for (const [keys, n] of SEQ[vid][LIVE.seq][1]) for (let i = 0; i < n; i++) out.push({ keys, first: i === 0 }); return out; }
  function sceneStart(V) { base(V.w, V.v); LIVE.tick = 0; LIVE.flat = flatSeq(V.id); }
  function aimAngle() {
    const a = ANGLES[LIVE.ang];
    return a === 'spin' ? (LIVE.tick / Math.max(1, LIVE.flat.length)) * TAU - Math.PI / 2 : a * Math.PI / 180;
  }
  function sceneStep(V) {   // one game tick of the looping sequence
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
    p.x = p.px = 640; p.y = p.py = 400;   // the figure stays in its cell (walking keeps its velocity, so the body leans and the cloak trails)
    for (const e of G.arrows) { if (Math.hypot(e.x - 640, e.y - 400) > 150) e.life = 0; }
    LIVE.tick++;
  }

  // ----------------------------------------------------------------------------------------------------------------- live crops: the world drawn into small canvases (ctx is swapped, as drawTinted does)
  const CW = 120, CH = 112, BELOW = 30, BIG = 3;   // wider than the mockup: the Quake puts the Sledge's head on the floor ahead
  const OFF = {};
  function offCanvas(id, w, h) { let o = OFF[id]; if (!o || o.width !== w || o.height !== h) { o = OFF[id] = document.createElement('canvas'); o.width = w; o.height = h; } return o; }
  function liveCrop(id, rig, zoom) {
    const p = G.player, qa = QUAKE_FX.length ? G.clock - QUAKE_FX[QUAKE_FX.length - 1].c0 : 9, fwd = G.variant === 'maul' ? (qa < QK.back ? 18 : 0) : 10;   // room on the weapon's side
    const win = { x0: p.x - CW / 2 + fwd * (p.sideFx < 0 ? -1 : 1), y0: p.y - (CH - BELOW), w: CW, h: CH };
    const Sx = View.scale * View.dpr * zoom, o = offCanvas(id, Math.round(win.w * Sx), Math.round(win.h * Sx));
    const saved = ctx; ctx = o.getContext('2d'); RIG = rig;
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, o.width, o.height);
      ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
      ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
      ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
      drawWorld(1); ctx.restore();
    } finally { ctx = saved; RIG = null; }
    return o;
  }
  const newRig = () => Object.assign({}, ...Object.keys(PICK).map(k => ({ [k]: altOf(k) })));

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
  function verdictBtns(k, x, y, w) {   // ok / popraw, or the item's choices + popraw
    const it = ITEMS[k], ch = it.choices ? Object.keys(it.choices) : ['ok'];
    const bw = Math.floor((w - 4 * ch.length) / (ch.length + 1));
    ch.forEach((c, i) => btn('vd|' + k + '|' + c, it.choices ? it.choices[c] : 'ok', x + i * (bw + 4), y, bw, 22, VERDICT[k] === c, 11.5, '', OKC));
    btn('vd|' + k + '|fix', 'popraw', x + ch.length * (bw + 4), y, bw, 22, VERDICT[k] === 'fix', 11.5, '', FIXC);
  }
  function altChips(k, x, y, w) {   // what the "new" column draws for this item
    const it = ITEMS[k], keys = it.alts ? Object.keys(it.alts) : ['A', 'B', 'C'], cw = Math.floor((w - 4 * (keys.length - 1)) / keys.length);
    keys.forEach((o, i) => btn('alt|' + k + '|' + o, it.alts ? it.alts[o] : o + (PICK[k] === o ? ' wybór' : ''), x + i * (cw + 4), y, cw, 20, curAlt(k) === o, 10.5));
  }
  const curAlt = k => k === 'bowSpec' ? (UI.bowSpec ? 'on' : 'off') : altOf(k);
  function verdictRow(k, x, y) {
    text(ITEMS[k].name, x, y + 15, 13, '#ffffff', 'left', '800');
    verdictBtns(k, x + 240, y, 300);
    if (SHOW[k]) btn('show|' + k, 'pokaż →', x + 552, y, 90, 22, false, 11.5);
    if (k === 'bowSpec') fitText('Kolumna „Nowe” tuż po Special: Downpour łuk w niebo, Volley szarpnięcie linki, Bow odrzut', x + 652, y + 15, 1240 - x - 652, 10.5, '#9fb0cc', 'left', '700');
  }
  function copyLine() {
    const parts = Object.keys(ITEMS).map(k => { const it = ITEMS[k], v = VERDICT[k]; return it.name + ' ' + (v === 'fix' ? 'popraw' : !v ? '?' : it.choices ? it.choices[v] : 'ok'); });
    return 'HD-060 prototyp 2: ' + parts.join(', ');
  }
  let toast = { t: -1e9, s: '' };
  function copyNow() {   // the copy button (Maciej, 2026-11-02): the clipboard, or a selected text box where file:// blocks it
    const s = copyLine(); let ok = false;
    try { const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e) { ok = false; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(() => { toast = { t: performance.now(), s: 'Skopiowano: ' + s }; }).catch(() => { if (!ok) showBox(s); });
    else if (!ok) showBox(s);
    toast = { t: performance.now(), s: ok ? 'Skopiowano: ' + s : 'Kopiowanie…' };
  }
  function showBox(s) {
    let ta = document.getElementById('hd060copy'); if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd060copy'; Object.assign(ta.style, { position: 'fixed', left: '20%', top: '40%', width: '60%', height: '60px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); ta.addEventListener('blur', () => ta.remove()); }
    ta.value = s; ta.focus(); ta.select(); toast = { t: performance.now(), s: 'Schowek zablokowany: zaznaczony tekst, Ctrl+C' };
  }
  function bottomBar() {
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 676, 1280, 44);
    fitText(copyLine(), 24, 693, 1060, 12, '#ffe08a', 'left', '800');
    btn('copy', 'Kopiuj oceny', 1100, 680, 156, 22, false, 12, 'C');
    fitText('↑ ↓ wariant · Q W E R sekwencja · ← → kąt · Spacja pauza · . krok · 1 / 2 / 3 prędkość · F efekty · P zagraj · Esc lista · C kopiuj', 24, 711, 1232, 11, '#7f8ca6', 'left', '700');
    if (performance.now() - toast.t < 2600) { ctx.fillStyle = 'rgba(20,16,30,0.95)'; ctx.fillRect(240, 630, 800, 34); ctx.strokeStyle = '#8af0a8'; ctx.strokeRect(240.5, 630.5, 799, 33); fitText(toast.s, 640, 652, 780, 12, '#8af0a8', 'center', '800'); }
  }
  function pageList() {
    text('HD-060, prototyp 2: poprawka Shade’a i pozy Special łuków', 24, 72, 20, '#ffffff', 'left', '800');
    wrapText('Prawdziwa gra 0.97.81: symulacja chodzi na żywo w pętli (Twoje wejście jest symulowane: atak, Special, chód), a każda kolumna rysuje tę samą klatkę dwa razy: „Dziś” kodem gry, „Nowe” rigiem z Twoimi wyborami. Duże 3×, pod nimi 1:1. W każdej zakładce możesz też podstawić w kolumnie „Nowe” inną opcję (A / B / C), żeby porównać ją w ruchu, ale wyborem zostaje to, co wybrałeś. „Zagraj” (P) uruchamia zwykły pokój z nowym rysunkiem.', 24, 96, 1232, 12.5, '#c9d3e6', 16);
    text('Do oceny (oceny z prototypu 1 są już wpisane; nowe: Shade D albo E, pozy Special łuków):', 24, 176, 14, '#ffe08a', 'left', '800');
    Object.keys(ITEMS).forEach((k, i) => verdictRow(k, 24, 188 + i * 28));
    text('Warianty:', 24, 434, 14, '#ffe08a', 'left', '800');
    VARS.forEach((V, i) => btn('page|' + V.id, V.name, 24 + i * 202, 444, 196, 26, false, 12));
    btn('play', 'Zagraj (prawdziwy pokój)', 24, 478, 260, 26, false, 12, 'P');
    text('Uwagi:', 24, 530, 13, '#ffffff', 'left', '800');
    wrapText('Pozy Special łuków grają już po strzale: gra odpala Special w chwili naciśnięcia, więc poza jest dociągnięciem ruchu, nie zapowiedzią (bez zmian w rozgrywce). Shade E zmienia tylko chwyt dalszej ręki; zakrzywione ostrze karambitu byłoby zmianą wyglądu broni z HD-019 (osobne pytanie). Staff, Glyphs i Binder nie są jeszcze na rigu (dostaną ręce C w buildzie).', 24, 550, 1232, 12, '#c9d3e6', 15);
    fitText('Testowane tylko w headless Chromium (bez GPU, bez dźwięku): płynność na Twoim komputerze nie jest sprawdzona; to 4 rysunki świata na klatkę.', 24, 652, 1232, 11.5, '#7f8ca6', 'left', '600');
  }
  function pageVariant(V) {
    if (LIVE.key !== V.id + '|' + LIVE.seq) { LIVE.key = V.id + '|' + LIVE.seq; sceneStart(V); }
    // step the live scene at the chosen speed (60 ticks per second at 1x)
    const now = performance.now(), dt = Math.min(0.1, (now - (LIVE.last || now)) / 1000); LIVE.last = now;
    const mx = Input.mouseX, my = Input.mouseY, held = [...Input.down];   // the scripted input must not move the page's cursor or keep keys down
    if (!LIVE.paused) { LIVE.acc += dt * 60 * LIVE.speed; let n = 0; while (LIVE.acc >= 1 && n++ < 6) { LIVE.acc -= 1; sceneStep(V); } if (LIVE.acc > 1) LIVE.acc = 0; }
    else if (LIVE.stepOnce) { LIVE.stepOnce = false; sceneStep(V); }
    Input.mouseX = mx; Input.mouseY = my; Input.down.clear(); held.forEach(k => Input.down.add(k));
    const savedAT = AT;
    const cT3 = liveCrop('T3', null, BIG), cN3 = liveCrop('N3', newRig(), BIG), cT1 = liveCrop('T1', null, 1), cN1 = liveCrop('N1', newRig(), 1);
    AT = savedAT;
    text(V.name, 24, 66, 18, '#ffffff', 'left', '800');
    wrapText(V.note, 24, 86, 1232, 11.5, '#c9d3e6', 14);
    let x = 24; const y = 108;
    SEQ[V.id].forEach((s, i) => { btn('seq|' + i, s[0], x, y, 168, 22, LIVE.seq === i, 11, 'QWER'[i]); x += 172; }); x += 8;
    ANGLES.forEach((a, i) => { btn('ang|' + i, angName(a), x, y, 48, 22, LIVE.ang === i, 11); x += 52; });
    const sx = 1256 - (150 + 34 + 96);
    [1, 0.5, 0.25].forEach((s, i) => btn('spd|' + s, s === 1 ? '1×' : s === 0.5 ? '½×' : '¼×', sx + i * 50, 50, 46, 22, LIVE.speed === s, 11));
    btn('pause', LIVE.paused ? '▶' : '❚❚', sx + 150, 50, 30, 22, LIVE.paused, 11);
    btn('fx', UI.fx ? 'efekty: wł.' : 'efekty: wył.', sx + 184, 50, 96, 22, UI.fx, 11, 'F');
    const cw = CW * BIG, ch = CH * BIG, gap = 40, x0 = 24, y0 = 142;
    [['Dziś (gra 0.97.81)', cT3, cT1], ['Nowe: ' + Object.keys(PICK).filter(k => V.topics.includes(k)).map(k => ITEMS[k].name.split(' ')[0] + ' ' + altOf(k)).join(', '), cN3, cN1]].forEach(([lab, big, small], i) => {
      const xx = x0 + i * (cw + gap);
      fitText(lab, xx + cw / 2, y0 + 12, cw, 12.5, i ? '#ffe08a' : '#9fb0cc', 'center', '800');
      ctx.drawImage(big, xx, y0 + 20, cw, ch); ctx.strokeStyle = i ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xx + 0.5, y0 + 20.5, cw - 1, ch - 1);
      text('3×', xx + 8, y0 + 36, 11, 'rgba(255,255,255,0.5)', 'left', '800');
      ctx.drawImage(small, xx + (cw - CW) / 2, y0 + 30 + ch, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.strokeRect(xx + (cw - CW) / 2 + 0.5, y0 + 30.5 + ch, CW - 1, CH - 1);
    });
    // right side: what to judge here
    const rx = x0 + 2 * cw + gap + 36;
    text('Ocena w ruchu', rx, y0 + 12, 14, '#ffe08a', 'left', '800');
    V.topics.forEach((k, i) => verdictRowSide(k, rx, y0 + 26 + i * 60));
    text('takt ' + LIVE.tick + ' / ' + LIVE.flat.length + '   ·   ' + SEQ[V.id][LIVE.seq][0] + '   ·   cel ' + angName(ANGLES[LIVE.ang]), x0, y0 + 30 + ch + CH + 22, 11.5, '#9fb0cc', 'left', '700');
  }
  function verdictRowSide(k, x, y) {   // narrower: name + verdict, then what the "new" column draws
    const it = ITEMS[k];
    fitText(it.name, x, y + 15, 150, 13, '#ffffff', 'left', '800');
    verdictBtns(k, x + 156, y, 250);
    if (it.alt || it.alts) { text('w „Nowe”:', x, y + 42, 10.5, '#7f8ca6', 'left', '700'); altChips(k, x + 62, y + 28, 344); }
  }
  // "Zagraj": the real game, a normal room, the new drawing (no Today column); Esc opens the game's pause, P returns here
  function startPlay(V) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = V.w; HD.Save.data.variants[V.w] = V.v;
    HD.setBot(false); HD.newRun(1 + (Date.now() % 997)); G.state = 'play'; HD.setGod(UI.god !== false); HD.setManual(false);
    LIVE.play = V; LIVE.key = ''; Input.down.clear();
  }
  function stopPlay() { LIVE.play = null; HD.setManual(true); G.state = 'title'; Input.down.clear(); LIVE.key = ''; }
  const ORIG_RENDER = render;
  render = function (alpha) {
    if (LIVE.play) {   // play mode: the game's own frame with the rig on, plus one line on top
      RIG = newRig(); try { ORIG_RENDER(alpha); } finally { RIG = null; }
      const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
      ctx.fillStyle = 'rgba(10,8,18,0.8)'; ctx.fillRect(420, 4, 440, 20);
      fitText('Prototyp HD-060: ' + LIVE.play.name + ' · nieśmiertelność ' + (UI.god !== false ? 'wł.' : 'wył.') + ' (G) · P = wróć', 640, 18, 430, 11.5, '#ffe08a', 'center', '800');
      return;
    }
    HIT.length = 0;
    if (View.staticDirty || !staticCanvas) buildStatic();
    const V = VARS.find(q => q.id === UI.page);
    let crops = null;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|list', 'Lista', 24, 12, 80, 28, UI.page === 'list', 13);
    VARS.forEach((q, i) => btn('page|' + q.id, q.name.split(' · ')[0], 112 + i * 118, 12, 112, 28, UI.page === q.id, 13));
    btn('play', 'Zagraj', 1150, 12, 106, 28, false, 13, 'P');
    try { if (V) pageVariant(V); else pageList(); } catch (e) { UI.err = String(e && e.message || e); console.error(e); }
    if (UI.err) text('Błąd: ' + UI.err, 24, 664, 12, '#ff8a8a', 'left', '800');
    bottomBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor(); void crops;
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { UI.page = a; LIVE.seq = 0; LIVE.key = ''; }
    else if (k === 'seq') { LIVE.seq = +a; LIVE.key = ''; } else if (k === 'ang') { LIVE.ang = +a; LIVE.key = ''; }
    else if (k === 'spd') LIVE.speed = +a; else if (k === 'pause') LIVE.paused = !LIVE.paused; else if (k === 'fx') UI.fx = !UI.fx;
    else if (k === 'vd') VERDICT[a] = VERDICT[a] === b ? undefined : b; else if (k === 'alt' && a === 'bowSpec') UI.bowSpec = b === 'on'; else if (k === 'alt') ALT[a] = b === PICK[a] ? undefined : b;
    else if (k === 'show') { const [pg, sq] = SHOW[a]; UI.page = pg; LIVE.seq = sq; LIVE.key = ''; LIVE.speed = 0.25; LIVE.paused = false; }
    else if (k === 'copy') copyNow(); else if (k === 'play') startPlay(VARS.find(q => q.id === UI.page) || VARS[0]);
  }
  canvas.addEventListener('mousedown', e => { if (LIVE.play) return; const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (LIVE.play) { if (e.code === 'KeyP') stopPlay(); else if (e.code === 'KeyG') { UI.god = UI.god === false; HD.setGod(UI.god); } return; }
    const ids = ['list', ...VARS.map(q => q.id)], i = ids.indexOf(UI.page), V = VARS.find(q => q.id === UI.page);
    if (e.code === 'Escape') UI.page = 'list';
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { UI.page = ids[clamp(i + (e.code === 'ArrowDown' ? 1 : -1), 0, ids.length - 1)]; LIVE.seq = 0; LIVE.key = ''; }
    else if (e.code === 'KeyC') copyNow();
    else if (e.code === 'KeyP') startPlay(V || VARS[0]);
    else if (!V) return;
    else if ('KeyQ KeyW KeyE KeyR'.split(' ').includes(e.code)) { const n = 'QWER'.indexOf(e.code[3]); if (n < SEQ[V.id].length) { LIVE.seq = n; LIVE.key = ''; } }
    else if (e.code === 'ArrowLeft') { LIVE.ang = Math.max(0, LIVE.ang - 1); LIVE.key = ''; }
    else if (e.code === 'ArrowRight') { LIVE.ang = Math.min(ANGLES.length - 1, LIVE.ang + 1); LIVE.key = ''; }
    else if (e.code === 'Space') { e.preventDefault(); LIVE.paused = !LIVE.paused; }
    else if (e.code === 'Period') { LIVE.paused = true; LIVE.stepOnce = true; }
    else if (/^Digit[1-3]$/.test(e.code)) LIVE.speed = [1, 0.5, 0.25][+e.code[5] - 1];
    else if (e.code === 'KeyF') UI.fx = !UI.fx;
  });
  window.__HD060 = { PICK, UI, LIVE, VERDICT, ALT, VARS, SEQ, copyLine, bx: () => { const p = G.player; return p && SPC.get(p); } };
  HD.setManual(true); G.state = 'title';
})();
