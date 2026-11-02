// =====================================================================================
// §16v THE HAND-AND-WEAPON RIG (0.97.82, HD-060, decision 022 option C; weapon looks HD-019, decision 021)
// drawLookProfile (16u) draws the body; this module draws the Duelist's and the Ranger's arms and weapons on top of the game's pose clocks
// (bladeSidePose, p.maul, p.bow): two-bone arms solved by IK to grip points, tapered (arms C), and an explicit layer order:
// back = before the body (the far arm and what it holds), mid = after the cloak and before the hood, front = after the body.
// Maciej's picks (2026-11-02, mockups and prototypes in prototypes/hd060/): arms C, wind-up A (the raised fist above the hood's front, arm and weapon in
// front), the Maul in both hands at the end of the haft, Shade's far hand at the hip behind the body and its cut a backhand from there (D), the bow
// in the figure (x1.27) held by the far hand and drawn by the near one, the bow arm following 60% of the vertical aim, the bows 48 / 43 / 46 px tall,
// a Quake strike pose and short follow-through poses for the bow Specials. Weapon looks: Sledge, Shard / Stiletto (no ribbon), Longbow, Cord reel, Sky bow.
// The Occultist (staff family) is not on the rig yet (its own topic with its weapons, HD-019).
// Drawing only: no G.rng, no gameplay number; the clocks of the new poses live in WeakMaps keyed by the player (never on G: the resume check).
// Units: body units (r = 14; the figure is drawn x1.27, so 1 unit = 1.27 px at 1:1). Angles in the body frame: 0 = forward, -pi/2 = up.
// =====================================================================================
const FIG_RIG = {
  arm: { u: 0.40, f: 0.40, w1: 4.0, w2: 2.3, ol: 1.8, fist: 3.3, fol: 1.1 },   // arms C: upper arm 7.4 px, wrist 5.2 px, fist 8.4 px across (with outlines)
  shN: [0.10, -0.26], shF: [0.04, -0.30],                                        // near / far shoulder (r)
  path: { k: 0.55, off: 0.35, lo: -1.0, hi: 1.3, rx: 0.70, ry: 0.46 },          // the hand in front of the body while the weapon points forward (the A3 path)
  raise: { from: 1.05, span: 0.85, lift: 0.14, hand: [0.40, -1.05] },          // wind-up A: as the weapon points up and back the fist goes over the hood's front
  maul: { near: 0, far: -5 },                                                    // both fists at the end of the haft (units along the weapon)
  shade: { rest: [-0.76, -0.12], back: [-0.86, -0.32], ctrl: [0.16, 0.30], end: [0.86, -0.70], over: [0.94, -0.80], retCtrl: [0.10, 0.28], ret: 0.24,
    chamber: [0.26, 0.06], chamberTh: 1.7, th: { rest: 2.45, back: 2.75, end: -0.55, over: -0.8 } },   // D: the far hand's backhand from the hip and back
  bow: { reach: 0.74, pitch: 0.6, px: { bow: 48, volley: 43, rain: 46 } },     // bow C; heights at 1:1 (Maciej: at most 5 px apart)
  quake: { drop: 0.06, hold: 0.36, back: 0.6, ground: -0.12, lean: 0.22, shift: 0.18 },
  bowSpec: { bow: 0.26, volley: 0.4, rain: 0.36 },                              // follow-through lengths (s): Bow recoil, Volley cord yank, Downpour shot into the sky
};
const LOOK_SIDE = new WeakMap(), RIG_FAR = new WeakMap(), RIG_SPC = new WeakMap();   // facing, Shade's far-hand return, the bow Special clock
// the facing (was p.sideFx on the player until 0.97.81): a swing keeps the side it started on; otherwise flip once the aim is clearly on the other side
function lookFacing(p, want) {
  let fx = LOOK_SIDE.get(p) || 0;
  if (p.atk || p.spec || !fx) fx = want < 0 ? -1 : 1; else if (want * fx < -0.25) fx = -fx;
  LOOK_SIDE.set(p, fx); return fx;
}
const lookSide = p => LOOK_SIDE.get(p) || 1;   // tools/posesheet.js labels
const rigSm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const rigLerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rigBez = (a, c, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };

// --- arms ---------------------------------------------------------------------------------------------------------------------------------------------
function rigIk(sh, hand) {   // two bones, the elbow on the lower side; out of reach the arm goes straight (the forearm stretches)
  const u = FIG_RIG.arm.u * 14, f = FIG_RIG.arm.f * 14, dx = hand[0] - sh[0], dy = hand[1] - sh[1], d = Math.hypot(dx, dy) || 1e-6;
  if (d >= u + f - 1e-6) return [sh[0] + dx / d * u, sh[1] + dy / d * u];
  const a = (u * u - f * f + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - a * a)), mx = sh[0] + dx / d * a, my = sh[1] + dy / d * a, px = -dy / d * h, py = dx / d * h;
  return my + py > my - py ? [mx + px, my + py] : [mx - px, my - py];
}
function rigTaper(a, b, w0, w1, col) {   // one limb segment narrowing from w0 to w1, round ends
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, nx = -dy / d, ny = dx / d;
  ctx.beginPath(); ctx.moveTo(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2); ctx.lineTo(b[0] + nx * w1 / 2, b[1] + ny * w1 / 2);
  ctx.lineTo(b[0] - nx * w1 / 2, b[1] - ny * w1 / 2); ctx.lineTo(a[0] - nx * w0 / 2, a[1] - ny * w0 / 2); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); circlePath(ctx, a[0], a[1], w0 / 2); ctx.fill(); circlePath(ctx, b[0], b[1], w1 / 2); ctx.fill();
}
function rigArm(sh, hand, col) {
  const A = FIG_RIG.arm, el = rigIk(sh, hand), wm = (A.w1 + A.w2) / 2;
  rigTaper(sh, el, A.w1 + A.ol, wm + A.ol, COLORS.outline); rigTaper(el, hand, wm + A.ol, A.w2 + A.ol, COLORS.outline);
  rigTaper(sh, el, A.w1, wm, col); rigTaper(el, hand, wm, A.w2, col);
}
function rigFist(h) { circlePath(ctx, h[0], h[1], FIG_RIG.arm.fist); ctx.fillStyle = '#c8f6ff'; ctx.fill(); ctx.lineWidth = FIG_RIG.arm.fol; ctx.strokeStyle = COLORS.outline; ctx.stroke(); }
const rigDark = f => () => { ctx.save(); ctx.filter = 'brightness(0.68)'; f(); ctx.restore(); };
// the near hand for a pose: the A3 path while the weapon points forward, toward the wind-up spot over the hood as it points up and back
function rigHand(BP, r, sh0) {
  const th = BP.th, R = FIG_RIG.raise, Pt = FIG_RIG.path, raise = th < -R.from ? rigSm((-th - R.from) / R.span) : 0;
  const sh = [sh0[0] * r, (sh0[1] - R.lift * raise) * r];
  let hand;
  if (BP.stab !== null) { const d = r * (0.5 + 0.5 * BP.stab); hand = [sh[0] + Math.cos(th) * d, sh[1] + Math.sin(th) * d * 0.6]; }
  else {
    const ha = clamp(th * Pt.k + Pt.off, Pt.lo, Pt.hi), f = [sh0[0] * r + Math.cos(ha) * r * Pt.rx * BP.reach, sh0[1] * r + Math.sin(ha) * r * Pt.ry * BP.reach];
    hand = rigLerp2(f, [R.hand[0] * r, R.hand[1] * r], raise);
  }
  return { sh, hand, th, raise };
}
function rigWeaponLen(r) { const v = G.variant; return r * BLADE_SIDE.len * (v === 'rogue' ? CONFIG.variants.rogue.bladeLen : v === 'maul' ? CONFIG.variants.maul.weaponLen : 1); }
function rigSwingFx(BP, sh, hand, th, L, r) {   // the game's smear and thrust streak, round the rig's shoulder
  if (BP.smear) smearArc(sh[0], sh[1], r * 0.5 + L * 0.85, BP.smear[0], BP.smear[1], 10, '170,245,255', BP.smear[2]);
  if (BP.streak > 0.02) {
    const tx = hand[0] + Math.cos(th) * L, ty = hand[1] + Math.sin(th) * L;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(190,250,255,${0.75 * BP.streak})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx - Math.cos(th) * L * 0.9, ty - Math.sin(th) * L * 0.9); ctx.lineTo(tx + Math.cos(th) * r * 0.7 * BP.streak, ty + Math.sin(th) * r * 0.7 * BP.streak); ctx.stroke(); ctx.restore();
  }
}

// --- weapon looks (HD-019, decision 021) ---------------------------------------------------------------------------------------------------------------
// local frame: the grip at the origin, the weapon along +x (L = the game's length)
function rigSteel(x0, x1, c0 = '#f2f6fb', c1 = '#7886a2') { const g = ctx.createLinearGradient(x0, -10, x1, 10); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
function rigEdge(path, a, w) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; path(); ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(95,243,255,${a})`; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); }
function rigHaft(a, b, wood, band, bands, w) {
  ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = w + 2.2; ctx.beginPath(); ctx.moveTo(a, 0); ctx.lineTo(b, 0); ctx.stroke();
  ctx.strokeStyle = wood; ctx.lineWidth = w; ctx.stroke(); ctx.lineCap = 'butt';
  for (let i = 0; i < bands; i++) { const x = a + (b - a) * (0.18 + i * (0.64 / Math.max(1, bands - 1))); ctx.strokeStyle = band; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, -w / 2 - 0.3); ctx.lineTo(x, w / 2 + 0.3); ctx.stroke(); }
  circlePath(ctx, a - 1, 0, 2.4); ctx.fillStyle = '#c9b27a'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = COLORS.outline; ctx.stroke();
}
const rigPoly = pts => () => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); };
function rigSledge(L) {   // the Maul (R1-A): a steel block on a banded haft
  const e = L * 0.92; rigHaft(-6, e, '#5a3d2a', '#aab4c6', 3, 3.4);
  const t = rigPoly([[e - 9, -11], [e + 7, -11], [e + 7, 11], [e - 9, 11]]); t(); ctx.fillStyle = rigSteel(e - 9, e + 7); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(e + 5, -10, 1.6, 20); ctx.fillStyle = 'rgba(30,40,70,0.35)'; ctx.fillRect(e - 9, 6, 16, 5);
  for (const y of [-7, 7]) { circlePath(ctx, e - 5, y, 0.9); ctx.fillStyle = '#e9eef6'; ctx.fill(); }
  rigEdge(t, 0.22, 4);
}
function rigShard(L, hot) {   // Shade: R1-C Shard's long glassy blade + R3-D Stiletto's cross-guard and grip (the ribbon: later, Maciej 2026-11-02)
  const e = L * 1.32, t = rigPoly([[2, -3.8], [e + 3, 0], [2, 3.8]]);
  if (hot > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; t(); ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(255,214,110,${0.75 * hot})`; ctx.lineWidth = 6 + 2 * Math.sin(AT * 18); ctx.stroke(); ctx.restore(); }
  rigEdge(t, 0.34, 5);
  t(); const g = ctx.createLinearGradient(0, 0, e, 0); g.addColorStop(0, '#6f86b8'); g.addColorStop(1, '#f2fbff'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(e - 2, 0); ctx.stroke();
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1.5, -7.2); ctx.lineTo(1.5, 7.2); ctx.stroke(); ctx.strokeStyle = '#a9b6d2'; ctx.lineWidth = 2.4; ctx.stroke();
  rigHaft(-6, 0, '#27304a', '#8fa0c4', 2, 3.2);
}
function rigWeapon(hx, hy, th, L, k = 1) {   // the held weapon: the Blade keeps its sword, the Maul and Shade their HD-019 looks
  const v = G.variant, hot = SWORD_HOT;
  if (v !== 'maul' && v !== 'rogue') return drawSideSword(hx, hy, th, L, k);
  SWORD_HOT = 0; ctx.save(); ctx.translate(hx, hy); ctx.rotate(th); ctx.scale(k, 1);
  if (v === 'maul') rigSledge(L); else rigShard(L, hot);
  ctx.restore();
}

// --- the Quake strike (drawing only; its clock is the cast in QUAKE_FX, 10b) ------------------------------------------------------------------------
// The Quake has no wind-up: the first burst erupts on the cast, so the hammer lands about 3 frames after it (a wind-up would change the gameplay).
function rigQuakePose(p, BP) {
  if (G.variant !== 'maul' || typeof QUAKE_FX === 'undefined' || !QUAKE_FX.length || !p.quake && !(p.specialCd > 0)) return;
  const Q = FIG_RIG.quake, q = QUAKE_FX[QUAKE_FX.length - 1], t = G.clock - q.c0;
  if (!(t >= 0 && t < Q.back)) return;
  if (t < Q.drop) { const u = t / Q.drop; BP.th = lerp(-2.3, Q.ground, u * u); BP.lean = lerp(-0.1, Q.lean, u); BP.shift = Q.shift * u; BP.smear = [-2.3, BP.th, 0.9]; BP.reach = 1.1; }
  else if (t < Q.hold) { BP.th = Q.ground; BP.lean = Q.lean; BP.shift = Q.shift; BP.reach = 1.1; BP.smear = t < Q.drop + 0.08 ? [-2.3, Q.ground, 0.9 * (1 - (t - Q.drop) / 0.08)] : null; }
  else { const u = rigSm((t - Q.hold) / (Q.back - Q.hold)); BP.th = lerp(Q.ground, BP.th, u); BP.lean = lerp(Q.lean, BP.lean, u); BP.shift = lerp(Q.shift, 0, u); BP.reach = lerp(1.1, 1, u); }
}

// --- the melee arms -----------------------------------------------------------------------------------------------------------------------------------
function rigMelee(p, BP, r, P, HOT, RL) {
  const v = G.variant, L = rigWeaponLen(r), col = P.sleeve;
  if (BP.spin !== null) {   // the Blade's Special spin (unchanged, decision 022 point 4): the game's wheel, the new arm
    const G2 = bladeSideGeom(BP, r), sh = [FIG_RIG.shN[0] * r, FIG_RIG.shN[1] * r];
    RL.front.push(() => { ctx.save(); ctx.translate(0, -r * 0.12); ctx.scale(1, 0.36); smearArc(0, 0, r * 0.42 + L * 0.85, BP.spin - 2.6, BP.spin, 11, '170,245,255', 0.85 * BP.fade); ctx.restore(); });
    RL[G2.behind ? 'back' : 'front'].push(() => { SWORD_HOT = HOT; rigWeapon(G2.hand[0], G2.hand[1], G2.th, L, G2.k); if (G2.arm) { rigArm(sh, G2.hand, col); rigFist(G2.hand); } });
    return;
  }
  if (v === 'rogue') return rigShade(p, BP, r, P, HOT, RL, L);
  const N = rigHand(BP, r, FIG_RIG.shN), th = N.th, dir = [Math.cos(th), Math.sin(th)];
  RL.front.push(() => rigSwingFx(BP, N.sh, N.hand, th, L, r));
  if (v === 'maul') {   // both hands at the end of the haft: the far arm behind the body, its (darker) fist over the haft
    const M = FIG_RIG.maul, org = [N.hand[0] - dir[0] * M.near, N.hand[1] - dir[1] * M.near], fh = [org[0] + dir[0] * M.far, org[1] + dir[1] * M.far];
    const fsh = [FIG_RIG.shF[0] * r, (FIG_RIG.shF[1] - FIG_RIG.raise.lift * N.raise) * r];
    RL.back.push(rigDark(() => rigArm(fsh, fh, col)));
    RL.front.push(() => { rigWeapon(org[0], org[1], th, L); rigDark(() => rigFist(fh))(); });
  } else RL.front.push(() => { SWORD_HOT = HOT; rigWeapon(N.hand[0], N.hand[1], th, L); });
  RL.front.push(() => { rigArm(N.sh, N.hand, col); rigFist(N.hand); });
}
// Shade: the near hand swings the game's poses; the far hand rests at the hip behind the body and cuts its hit (combo hit 2) as a backhand from there
function rigFarAt(s) {   // s = the cut's progress: wind-up 0-0.15, cut 0.15-0.85, follow-through 0.85-1
  const S = FIG_RIG.shade, T = S.th;
  if (s < 0.15) { const u = rigSm(s / 0.15); return { h: rigLerp2(S.rest, S.back, u), th: lerp(T.rest, T.back, u) }; }
  if (s < 0.85) { const u = easeOutCubic((s - 0.15) / 0.7); return { h: rigBez(S.back, S.ctrl, S.end, u), th: lerp(T.back, T.end, u) }; }
  const u = rigSm((s - 0.85) / 0.15); return { h: rigLerp2(S.end, S.over, u), th: lerp(T.end, T.over, u) };
}
function rigFarHand(p, r) {
  const S = FIG_RIG.shade, sh = [FIG_RIG.shF[0] * r, FIG_RIG.shF[1] * r];
  let st = RIG_FAR.get(p); if (!st) RIG_FAR.set(p, st = { h: null, th: 0, t: -9 });
  if (p.atk && p.atk.i === 1) {
    const tm = hitTiming(bladeCombo()[1]), t = p.atk.t, W = tm.windup, A = tm.active, R = tm.recovery;
    const s = t < W ? 0.15 * t / W : t < W + A ? 0.15 + 0.7 * (t - W) / A : 0.85 + 0.15 * clamp((t - W - A) / R, 0, 1);
    const q = rigFarAt(s); st.h = q.h; st.th = q.th; st.t = G.clock;
    return { sh, hand: [q.h[0] * r, q.h[1] * r], th: q.th, s, w: rigSm(s / 0.15) };
  }
  const dt = G.clock - st.t;
  if (st.h && dt >= 0 && dt < S.ret) { const u = rigSm(dt / S.ret), h = rigBez(st.h, S.retCtrl, S.rest, u); return { sh, hand: [h[0] * r, h[1] * r], th: lerp(st.th, S.th.rest, u), w: 1 - u }; }
  return { sh, hand: [S.rest[0] * r, S.rest[1] * r], th: S.th.rest, w: 0 };
}
function rigFarTrail(F, r, L) {   // the far blade's tip over the last part of its cut (the game's smear colour)
  if (F.s === undefined || F.s < 0.17 || F.s > 0.97) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const n = 10, s0 = Math.max(0.15, F.s - 0.32); let prev = null;
  for (let i = 0; i <= n; i++) {
    const q = rigFarAt(s0 + (F.s - s0) * i / n), tip = [q.h[0] * r + Math.cos(q.th) * L * 0.95, q.h[1] * r + Math.sin(q.th) * L * 0.95];
    if (prev) { ctx.strokeStyle = `rgba(170,245,255,${0.7 * i / n})`; ctx.lineWidth = 2 + 6 * i / n; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); }
    prev = tip;
  }
  ctx.restore();
}
function rigShade(p, BP, r, P, HOT, RL, L) {
  const S = FIG_RIG.shade, col = P.sleeve, nearBusy = !!(p.atk || p.spec) && !(p.atk && p.atk.i === 1);
  const rest = bladeSidePose(Object.assign({}, p, { atk: null, spec: null, comboT: 0 }));
  let N = rigHand(nearBusy ? BP : rest, r, FIG_RIG.shN);
  const F = rigFarHand(p, r);
  if (F.w > 0 && !nearBusy) { const k = F.w * 0.85; N = Object.assign({}, N, { hand: rigLerp2(N.hand, [S.chamber[0] * r, S.chamber[1] * r], k), th: lerp(N.th, S.chamberTh, k) }); }   // the near hand pulls in while the far one cuts
  RL.back.push(rigDark(() => { rigFarTrail(F, r, L); SWORD_HOT = HOT; rigWeapon(F.hand[0], F.hand[1], F.th, L); rigArm(F.sh, F.hand, col); rigFist(F.hand); }));
  if (nearBusy) RL.front.push(() => rigSwingFx(BP, N.sh, N.hand, N.th, L, r));
  RL.front.push(() => { SWORD_HOT = HOT; rigWeapon(N.hand[0], N.hand[1], N.th, L); rigArm(N.sh, N.hand, col); rigFist(N.hand); });
}

// --- the bows (decision 021 looks, in the figure at its scale) ------------------------------------------------------------------------------------------
const RIG_BOWS = {
  bow: { h: 21, bx: 8, p: 2.5, rc: 0, w: 2.8, grip: 7, wrap: true, nocks: true },        // Longbow (R3-E)
  volley: { h: 17, bx: 12, p: 1.8, rc: 3, w: 4, grip: 0, bone: true, reel: true },        // Cord reel (R1-C)
  rain: { h: 24, bx: 7, p: 2.3, rc: 0, w: 2.7, grip: 6, gemBlue: true, pennants: true },  // Sky bow (R1-A)
};
const RIG_BOW_SIZED = {};
function rigBowSized(id) {   // scaled as a whole to its height at 1:1 (the line widths stay)
  if (RIG_BOW_SIZED[id]) return RIG_BOW_SIZED[id];
  const S = RIG_BOWS[id] || RIG_BOWS.bow, k = FIG_RIG.bow.px[id] / (2 * PROFILE_SCALE.player) / S.h;
  return (RIG_BOW_SIZED[id] = Object.assign({}, S, { h: S.h * k, bx: S.bx * k, rc: S.rc * k, grip: S.grip * k }));
}
function rigLimb(S, side) { const out = []; for (let i = 0; i <= 14; i++) { const u = i / 14; out.push([S.bx * (1 - Math.pow(u, S.p)) - S.rc * Math.pow(Math.max(0, (u - 0.62) / 0.38), 2), side * S.h * u, u]); } return out; }
function rigBowShape(S, a, charging, k) {   // origin on the string line, +x toward the aim, the grip at x = bx
  const U = rigLimb(S, -1), D = rigLimb(S, 1), tipU = U[14], tipD = D[14], up = -1, limbCol = '#bfe9f7';
  const trace = pts => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); };
  const whole = U.slice().reverse().concat(D.slice(1));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (S.pennants) for (const q of [tipU, tipD]) { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-a); const w = Math.sin(AT * 6 + q[1]) * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-5, 1 + w, -9, -1 - w, -14, 2 + w); ctx.lineTo(-13, 4 + w); ctx.bezierCurveTo(-8, 2 - w, -4, 3 + w, 0, 2); ctx.closePath(); ctx.fillStyle = 'rgba(120,200,255,0.9)'; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.restore(); }
  trace(whole); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = S.w + 2.4; ctx.stroke(); ctx.strokeStyle = limbCol; ctx.lineWidth = S.w; ctx.stroke();
  if (S.bone) for (const Lm of [U, D]) { trace(Lm.filter(q => q[2] > 0.72)); ctx.strokeStyle = '#f4ecd2'; ctx.lineWidth = S.w; ctx.stroke(); }
  if (S.grip) { ctx.strokeStyle = COLORS.outline; ctx.lineWidth = S.w + 3.6; ctx.beginPath(); ctx.moveTo(S.bx, -S.grip); ctx.lineTo(S.bx, S.grip); ctx.stroke(); ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = S.w + 1.4; ctx.stroke();
    ctx.strokeStyle = '#c08a5c'; ctx.lineWidth = 0.9; for (let g = -S.grip + 1.5; g < S.grip; g += 2.6) { ctx.beginPath(); ctx.moveTo(S.bx - 1.8, g); ctx.lineTo(S.bx + 1.8, g + 1); ctx.stroke(); } }
  if (S.gemBlue) { ctx.beginPath(); ctx.moveTo(S.bx + 3, 0); ctx.quadraticCurveTo(S.bx, -3.4, S.bx - 2.4, 0); ctx.quadraticCurveTo(S.bx, 3.4, S.bx + 3, 0); ctx.closePath(); ctx.fillStyle = '#7ccdff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(S.bx, 0, 9, '110,200,255', 0.5); ctx.restore(); }
  if (S.reel) {
    const ry = up * 6.4; circlePath(ctx, S.bx - 1, ry, 4.1); ctx.fillStyle = '#7d8cab'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
    circlePath(ctx, S.bx - 1, ry, 2.2); ctx.fillStyle = '#16213c'; ctx.fill(); circlePath(ctx, S.bx - 1, ry, 1); ctx.fillStyle = '#5ff3ff'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(95,243,255,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(S.bx - 4, ry + up * 2); ctx.quadraticCurveTo(S.bx - 12, ry + up * 6, S.bx - 20, ry + up * 3 + Math.sin(AT * 5) * 1.5); ctx.stroke(); ctx.restore();
  }
  if (S.nocks) for (const q of [tipU, tipD]) { circlePath(ctx, q[0] + 0.6, q[1], 2.7); ctx.fillStyle = '#f4ecd2'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = COLORS.outline; ctx.stroke(); }
  if (S.wrap) { ctx.strokeStyle = '#c9a56e'; ctx.lineWidth = 0.9; for (let g = -S.grip + 1; g < S.grip; g += 2.2) { ctx.beginPath(); ctx.moveTo(S.bx - 2, g); ctx.lineTo(S.bx + 2, g + 1.2); ctx.stroke(); } }
  const nx = tipU[0] - 3 - 10 * k;
  ctx.strokeStyle = 'rgba(240,255,255,0.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tipU[0], tipU[1]); ctx.lineTo(nx, 0); ctx.lineTo(tipD[0], tipD[1]); ctx.stroke();
  if (charging) {
    const ax = S.bx + 8; ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nx, 0); ctx.lineTo(ax, 0); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ax, 0, 6 + 12 * k, '160,250,255', 0.4 + 0.5 * k); ctx.restore();
  }
}
// the bow Specials' follow-through poses: the game fires them on the press, so these come after the cast (Bow recoil, Volley cord yank, Downpour shot up).
// The cast is found by p.specialCd jumping up; the clock is kept in a WeakMap (a new player starts from 0, so a cast on its first frame still counts).
function rigBowSpecPose(p) {
  let st = RIG_SPC.get(p); if (!st) RIG_SPC.set(p, st = { prev: 0, t0: -9 });
  const cd = p.specialCd || 0; if (cd > st.prev + 0.3) st.t0 = G.clock; st.prev = cd;
  const v = G.variant || 'bow', D = FIG_RIG.bowSpec[v], t = G.clock - st.t0;
  if (!D || !(t >= 0 && t < D)) return null;
  const u = t / D, fade = 1 - rigSm((u - 0.35) / 0.65), bell = Math.min(1, u / 0.2) * fade;
  if (v === 'bow') return { k: 0, phiAdd: -0.2 * fade, lean: -0.12 * fade, dh: [-0.42 * fade, -0.16 * fade] };
  if (v === 'volley') { const go = rigSm(u / 0.25), yank = rigSm((u - 0.25) / 0.3); return { k: 0, phiAdd: -0.1 * bell, lean: -0.15 * yank * fade, toReel: go * (1 - yank), hand: [-0.55, -0.66], hw: yank * fade, cord: u > 0.2 && u < 0.85 }; }
  return { k: 0, phi: -1.2, w: bell, lean: -0.14 * bell, dh: [-0.3 * bell, -0.18 * bell] };
}
function rigBow(p, r, P, fx, lean, RL, BX) {
  const B = FIG_RIG.bow, col = P.sleeve, W = bowCfg(), b = p.bow || { charging: false, t: 0 };
  const charging = !BX && !!b.charging, k = BX ? BX.k : b.charging ? clamp(b.t / W.chargeTime, 0, 1) : 0;
  let phi = clamp(Math.atan2(Math.sin(p.aim), Math.cos(p.aim) * fx) - lean, -1.5, 1.5) * B.pitch;
  if (BX) { if (BX.phi !== undefined) phi = lerp(phi, BX.phi, BX.w); phi += BX.phiAdd || 0; }
  const c0 = Math.cos(phi), s0 = Math.sin(phi), shN = [FIG_RIG.shN[0] * r, FIG_RIG.shN[1] * r], shF = [FIG_RIG.shF[0] * r, FIG_RIG.shF[1] * r];
  const grip = [shF[0] + c0 * r * B.reach, shF[1] + s0 * r * B.reach];   // the far hand holds the grip, the near one draws
  const S = rigBowSized(G.variant || 'bow'), ox = grip[0] - c0 * S.bx, oy = grip[1] - s0 * S.bx;
  const nk = rigLimb(S, 1)[14][0] - 3 - 10 * k, sv = [ox + c0 * nk, oy + s0 * nk];
  const reel = [ox + c0 * (S.bx - 1) + s0 * 6.4, oy + s0 * (S.bx - 1) - c0 * 6.4];
  let dh = sv;
  if (BX && BX.dh) dh = [sv[0] + BX.dh[0] * r, sv[1] + BX.dh[1] * r];
  if (BX && BX.toReel) dh = rigLerp2(dh, reel, BX.toReel);
  if (BX && BX.hand) dh = rigLerp2(dh, [BX.hand[0] * r, BX.hand[1] * r], BX.hw);
  RL.back.push(rigDark(() => rigArm(shF, grip, col)));
  RL.front.push(() => {
    ctx.save(); ctx.translate(ox, oy); ctx.rotate(phi); rigBowShape(S, phi, charging, k); ctx.restore();
    markPlayerMuzzle(sv[0], sv[1]);   // arrows start from the nock (0.97.57's muzzle, now on the string)
    if (BX && BX.cord) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(95,243,255,0.9)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(reel[0], reel[1]); ctx.lineTo(dh[0], dh[1]); ctx.stroke(); ctx.restore(); }
    rigDark(() => rigFist(grip))(); rigArm(shN, dh, col); rigFist(dh);
  });
}
