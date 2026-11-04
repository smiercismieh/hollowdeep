// =====================================================================================
// §16v THE HAND-AND-WEAPON RIG (0.97.82, HD-060, decision 022 option C; weapon looks HD-019, decision 021)
// drawLookProfile (16u) draws the body; this module draws the Duelist's and the Ranger's arms and weapons on top of the game's pose clocks
// (bladeSidePose, p.maul, p.bow): two-bone arms solved by IK to grip points, tapered (arms C), and an explicit layer order:
// back = before the body (the far arm and what it holds), mid = after the cloak and before the hood, front = after the body.
// Maciej's picks (2026-11-02, mockups and prototypes in prototypes/hd060/): arms C, wind-up A (the raised fist above the hood's front, arm and weapon in
// front), the Maul in both hands at the end of the haft, Shade's far hand at the hip behind the body and its cut a backhand from there (D), the bow
// in the figure (x1.27) held by the far hand and drawn by the near one, the bow arm following 60% of the vertical aim, the bows 48 / 43 / 46 px tall,
// a Quake strike pose and short follow-through poses for the bow Specials. Weapon looks: Sledge, Shard / Stiletto (no ribbon), Longbow, Cord reel, Sky bow.
// 0.97.83 (HD-071, decision 025): the Occultist too (rigOccult, at the end): one hand, the Staff's C2, Glyphs' wand + floating scroll, Binder's skull staff.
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

// --- the Occultist (0.97.83, HD-071, decision 025) ----------------------------------------------------------------------------------------------------
// Maciej's picks (prototypes/hd071/): every Occultist holds its weapon in ONE hand (the far arm hangs behind the body). Staff: the C2 staff (an iron socket,
// two iron horns, a spark between them), fire A (the head swings onto the aim: the 0.96 formula), rune C (the head points at the spot). Glyphs: a wand,
// fire at 60% of the vertical aim; a rolled scroll at the front hip that, on the glyph cast, floats out before the figure (no hand), opens, stays, rolls up
// and floats back (1.4 r out, 0.8 s); the wand points at the floor while it is out, firing wins. Binder: the E1 skull staff (skull 0.9x, fixed to the staff),
// fire B (nearly upright, the skull tips 30%), the demon call A (raised, 0.45 s from a new demon: the game has no cast clock for it).
// The poses ease on the SIMULATION clock (G.clock, exponential, so the ease composes over skipped ticks) with their state in a WeakMap keyed by the player:
// a tick drawn twice is drawn the same, and nothing is written on the player (KNOWN_ISSUES #174; the 0.96 staffBlend eased on AT and wrote p.staffAT etc.).
const OCC = {
  staffL: 36, skull: 0.9, castB: 0.45,
  rate: { fireUp: 26, fireDown: 9, castUp: 30, castDown: 7 },                     // the 0.96 staffBlend rates, now 1 - exp(-rate * dt)
  rest: { N: [0.42, -0.02], th: -1.29, g: 0.4 },                                   // one hand, the staff upright and a little forward (the 0.96 idle)
  scroll: { dist: 1.4, y: -0.8, dur: 0.8, go: 0.12, open: 0.1, close: 0.1, back: 0.14, hip: [0.44, 0.44], hipRot: 0.45, w: 9, h: 11 },
  wand: { rest: [0.6, -0.1], restTh: -1.2, cast: [0.72, 0.3], castTh: 0.36, pitch: 0.6, reach: [8.6, 7] },
  farHang: [0.12, 0.26],
};
const OCC_POSE = new WeakMap();
const occExp = (rate, dt) => 1 - Math.exp(-rate * dt);
function occPose(p) {
  let S = OCC_POSE.get(p); if (!S) OCC_POSE.set(p, S = { clk: G.clock, fire: 0, cast: 0, prevCastT: 0, scroll0: -1e9, ally: null, ally0: -1e9 });
  const dt = clamp(G.clock - S.clk, 0, 0.25), R = OCC.rate; S.clk = G.clock;
  const f = p.staff || { n: 0, flash: 0, cd: 0, castT: 0 };
  const wantFire = (f.n > 0 || f.flash > 0 || (f.cd > 0 && f.cd > CONFIG.staff.recovery * 0.4)) ? 1 : 0;   // the 0.96 condition
  S.fire += (wantFire - S.fire) * occExp(wantFire ? R.fireUp : R.fireDown, dt);
  if ((f.castT || 0) > S.prevCastT + 0.01) S.scroll0 = G.clock - (0.28 - f.castT);   // a cast just started (rune, glyph)
  S.prevCastT = f.castT || 0;
  const a = p === G.player && G.allies && G.allies[0];   // Binder: the call pose starts with a new demon (only for the run's player, not the hub card)
  if (a && a !== S.ally) { S.ally = a; S.ally0 = G.clock - (a.t || 0); }
  const v = G.variant, scrollOut = v === 'glyphs' && G.clock - S.scroll0 < OCC.scroll.dur - OCC.scroll.back;
  const wantCast = v === 'summoner' ? (G.clock - S.ally0 < OCC.castB ? 1 : 0) : ((f.castT || 0) > 0 || scrollOut ? 1 : 0);
  S.cast += (wantCast - S.cast) * occExp(wantCast ? R.castUp : R.castDown, dt);
  return S;
}
const occPose0 = p => OCC_POSE.get(p);   // tests
function occAimTh(aB) { const ca = Math.max(0, Math.cos(aB)), sa = Math.sin(aB); return Math.atan2(sa * 0.75, Math.max(ca, 0.25)) - 0.42; }

// weapon drawing (local frame: +x from the butt / the grip)
function occTaperPath(a, b, w0, w1) { ctx.beginPath(); ctx.moveTo(a, -w0 / 2); ctx.lineTo(b, -w1 / 2); ctx.arc(b, 0, w1 / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(a, w0 / 2); ctx.arc(a, 0, w0 / 2, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); }
function occTaper(a, b, w0, w1, cols) {
  occTaperPath(a, b, w0 + 2.4, w1 + 2.4); ctx.fillStyle = COLORS.outline; ctx.fill();
  const g = ctx.createLinearGradient(0, -w0, 0, w0); g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]);
  occTaperPath(a, b, w0, w1); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,210,0.22)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(a + 1, -w0 * 0.24); ctx.lineTo(b - 1, -w1 * 0.24); ctx.stroke();
}
const OCC_COL = { wood: ['#8a6448', '#5a3d2c', '#2e1f19'], dwood: ['#6a5068', '#3e2c45', '#1a1220'], iron: ['#b9c0d6', '#666f8e', '#262b40'], bone: ['#f2ecdc', '#c9bfa4', '#6e6652'],
  wand: ['#5a4a6a', '#2c2238', '#120c1a'], parch: ['#cfc2a0', '#f1e9d3', '#d9ccab'], roll: ['#f6efdc', '#d8cba8', '#9c8e6c'], light: '#efe2ff' };
function occBand(x, w, col = '#d8deec') { ctx.fillStyle = col; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(x - 1.3, -w * 0.72, 2.6, w * 1.44); ctx.fill(); ctx.stroke(); }
const occAdd = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
const occGlow = (x, y, R, a) => occAdd(() => glow(x, y, R, STAFF_RGB, a));
function occFill(path, fill, lw = 1.1) { path(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = COLORS.outline; ctx.stroke(); }
function occLine(path, w, col) { path(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = w + 2; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
const occGrad = (x0, y0, x1, y1, cs) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
function occRune(x, y, s, a = 0.9) {
  occAdd(() => { glow(x, y, s * 2.6, STAFF_RGB, 0.55 * a); ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.7, y); ctx.closePath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.stroke(); });
}
function occStaffC2(L, k) {   // Staff: HD-071 round 2 C2 (an iron socket tapering into the shaft, two iron horns, a spark between their tips)
  const s = L * 0.6, m = L * 0.72, C = OCC_COL;
  for (const sg of [-1, 1]) occLine(() => { ctx.beginPath(); ctx.moveTo(m - 2.4, sg * 1.2); ctx.bezierCurveTo(m + 2.6, sg * 7.4, L - 5, sg * 8.4, L, sg * 4.2); }, 1.9, C.iron[0]);
  occTaper(0, s + 1, 2.6, 2.4, C.wood); occBand(L * 0.04, 2.6); occBand(L * 0.44, 2.6);
  occFill(rigPoly([[s - 1.2, -1.6], [m, -2.5], [m + 0.4, 0], [m, 2.5], [s - 1.2, 1.6]]), occGrad(0, -3, 0, 3, C.iron), 1);
  ctx.strokeStyle = 'rgba(30,34,52,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(s + 2.2, -1.9); ctx.lineTo(s + 2.2, 1.9); ctx.stroke();
  occGlow(m - 3.4, 0, 4, 0.7); occAdd(() => { circlePath(ctx, m - 3.4, 0, 0.8); ctx.fillStyle = C.light; ctx.fill(); });
  for (const sg of [-1, 1]) occFill(rigPoly([[L - 2.4, sg * 3.6], [L + 2.2, sg * 3.7], [L - 1.6, sg * 5.8]]), C.iron[0], 0.9);
  const x = L + 0.4, a = 3.5, j = Math.sin(G.clock * 40) * 0.5;
  occGlow(x, 0, 8 + 4 * k, 0.6 + 0.3 * k);
  occAdd(() => { ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const zz = () => { ctx.beginPath(); ctx.moveTo(x + 0.4, -a); ctx.lineTo(x - 1.6 + j, -a * 0.4); ctx.lineTo(x + 0.8 - j, a * 0.1); ctx.lineTo(x - 1.2 + j, a * 0.55); ctx.lineTo(x + 0.4, a); };
    ctx.strokeStyle = 'rgba(200,160,255,0.55)'; ctx.lineWidth = 3; zz(); ctx.stroke(); ctx.strokeStyle = 'rgba(246,236,255,0.98)'; ctx.lineWidth = 1.3; zz(); ctx.stroke(); });
  markPlayerMuzzle(L, 0);   // bolts leave the spark
}
function occWand(k) {   // Glyphs: an ebony wand, a bone pommel, a violet shard (grip at the origin)
  const C = OCC_COL;
  occTaper(-3.6, 19, 2.1, 1.5, C.wand);
  circlePath(ctx, -4.6, 0, 1.7); ctx.fillStyle = C.bone[0]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  occBand(4.2, 2.0);
  occGlow(20.6, 0, 9 + 4 * k, 0.7 + 0.25 * k);
  occFill(rigPoly([[17.8, 0], [19.6, -1.9], [24.2, -0.3], [19.6, 1.7]]), '#a27ef0', 1); occFill(rigPoly([[17.8, 0], [19.6, -1.9], [24.2, -0.3]]), C.light, 0.6);
  markPlayerMuzzle(23.6, 0);
}
function occScroll(w, h, k) {   // the scroll: origin at the top roller; h = how far it is open (below 0.6 = rolled up)
  const C = OCC_COL;
  if (h > 0.6) {
    occFill(() => { ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 - 0.3, h); ctx.quadraticCurveTo(0, h + 0.8, -w / 2 + 0.3, h); ctx.closePath(); }, occGrad(-w / 2, 0, w / 2, 0, C.parch), 1);
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, 0, w, h); ctx.clip();
    ctx.strokeStyle = 'rgba(125,79,214,0.8)'; ctx.lineWidth = 0.7; for (const y of [1.6, 9.0, 10.2]) { ctx.beginPath(); ctx.moveTo(-w / 2 + 1, y); ctx.lineTo(w / 2 - 1.4, y); ctx.stroke(); }
    occGlow(0, 5, 10 + 6 * k, 0.5 + 0.4 * k); occRune(0, 5, 2.3, 1);
    ctx.restore();
    for (const y of [0, h + 0.3]) occLine(() => { ctx.beginPath(); ctx.moveTo(-w / 2 - 1, y); ctx.lineTo(w / 2 + 1, y); }, 1.8, '#6a4a34');
    return;
  }
  for (const s of [-1, 1]) { circlePath(ctx, s * (w / 2 + 0.6), 0, 1.25); ctx.fillStyle = '#5a3d2c'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = COLORS.outline; ctx.stroke(); }
  occFill(rigPoly([[-w / 2, -1.7], [w / 2, -1.7], [w / 2, 1.7], [-w / 2, 1.7]]), occGrad(0, -1.7, 0, 1.7, C.roll), 0.9);
  occFill(rigPoly([[-0.9, -2.0], [0.9, -2.0], [0.9, 2.0], [-0.9, 2.0]]), '#7d4fd6', 0.8);
  occGlow(0, 0, 5, 0.6);
}
function occSkull(s, k) {   // Binder: the E1 skull (local upright frame: +x forward, +y down), at scale s
  const C = OCC_COL, OL = COLORS.outline;
  ctx.save(); ctx.scale(s, s); ctx.lineJoin = 'round';
  const horn = (dx, col) => {
    occFill(() => { ctx.beginPath(); ctx.moveTo(-2.4 + dx, -4.3); ctx.bezierCurveTo(-5.4 + dx, -5.0, -7.6 + dx, -7.4, -8.8 + dx, -11.2); ctx.bezierCurveTo(-6.6 + dx, -8.6, -3.6 + dx, -6.9, 0.4 + dx, -5.2); ctx.closePath(); }, col, 1);
    ctx.strokeStyle = 'rgba(90,78,58,0.85)'; ctx.lineWidth = 0.7;
    for (const [x, y, a] of [[-3.0, -5.1, 0.9], [-5.0, -6.2, 1.0], [-6.8, -8.0, 1.2]]) { ctx.beginPath(); ctx.moveTo(x + dx - Math.cos(a) * 0.9, y - Math.sin(a) * 0.9 + 0.2); ctx.lineTo(x + dx + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9); ctx.stroke(); }
  };
  horn(1.6, C.bone[2]);
  ctx.save(); ctx.translate(0, 2.0); ctx.rotate(0.05 + 0.25 * k);   // the jaw drops a little while it casts
  occFill(rigPoly([[-0.4, 0.0], [4.6, 1.0], [4.6, 2.2], [1.8, 2.8], [-0.8, 1.6]]), C.bone[1], 1);
  ctx.strokeStyle = OL; ctx.lineWidth = 0.55; for (const x of [2.6, 3.4, 4.2]) { ctx.beginPath(); ctx.moveTo(x, 0.7); ctx.lineTo(x, 1.4); ctx.stroke(); }
  ctx.restore();
  occFill(() => smoothShape(ctx, [[-4.6, 0.2], [-4.4, -2.8], [-2.6, -4.9], [0.4, -5.6], [3.0, -4.7], [4.6, -3.0], [4.4, -1.7], [5.6, -0.2], [5.8, 1.4], [5.0, 2.4], [2.0, 2.4], [0.0, 1.6], [-2.4, 2.0], [-4.0, 1.4]]), occGrad(0, -6, 0, 4.6, [C.bone[0], C.bone[1]]), 1.1);
  occFill(rigPoly([[2.2, 1.9], [5.1, 2.0], [4.8, 2.9], [2.4, 2.8]]), C.bone[0], 0.7);
  ctx.strokeStyle = OL; ctx.lineWidth = 0.55; for (const x of [3.0, 3.8, 4.5]) { ctx.beginPath(); ctx.moveTo(x, 2.0); ctx.lineTo(x, 2.8); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(96,84,62,0.85)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(0.6, -3.2); ctx.quadraticCurveTo(2.8, -3.6, 4.6, -2.6); ctx.stroke();   // the brow ridge
  ctx.beginPath(); ctx.moveTo(0.4, 1.0); ctx.quadraticCurveTo(2.2, 0.2, 3.8, 1.0); ctx.stroke();      // the cheekbone
  ctx.lineWidth = 0.65; ctx.beginPath(); ctx.moveTo(-0.6, -5.4); ctx.lineTo(-0.1, -4.3); ctx.lineTo(-0.9, -3.4); ctx.lineTo(-0.5, -2.6); ctx.stroke();   // a crack
  ctx.fillStyle = '#1a1033'; ctx.beginPath(); ctx.moveTo(4.8, -0.6); ctx.lineTo(5.4, 0.7); ctx.lineTo(4.5, 0.8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2.6, -1.3, 1.55, 1.25, 0, 0, TAU); ctx.fill();
  occGlow(2.6, -1.3, 5 + 2.5 * k, 0.75 + 0.1 * k); occAdd(() => { circlePath(ctx, 2.8, -1.3, 0.85); ctx.fillStyle = '#f2ecff'; ctx.fill(); });
  markPlayerMuzzle(2.8, -1.3);   // bolts leave the eye socket
  horn(0, C.bone[1]);
  ctx.restore();
}
function occStaffE1(L, k) {   // Binder: a dark shaft 2.6 -> 2.0, a pact cord, an iron cup, the skull fixed on top
  const e = L * 0.82, C = OCC_COL;
  occTaper(0, e, 2.6, 2.0, C.dwood); occBand(L * 0.04, 2.6); occBand(L * 0.42, 2.4);
  ctx.strokeStyle = '#8a5ad6'; ctx.lineWidth = 0.9; for (let x = e - 5.2; x < e - 1.4; x += 1.5) { ctx.beginPath(); ctx.moveTo(x, -1.6); ctx.lineTo(x + 0.9, 1.6); ctx.stroke(); }
  occFill(rigPoly([[e - 1.2, -1.6], [e + 2.4, -2.9], [e + 2.4, 2.9], [e - 1.2, 1.6]]), occGrad(0, -3, 0, 3, C.iron), 1);
  ctx.save(); ctx.translate(e + 2.4 + 4.6 * OCC.skull, 0); ctx.rotate(Math.PI / 2); occSkull(OCC.skull, k); ctx.restore();
}

// poses and layers
function rigOccult(p, r, P, RL, fx) {
  const v = G.variant, S = occPose(p), aB = Math.atan2(Math.sin(p.aim || 0), Math.cos(p.aim || 0) * fx), col = P.sleeve, k = Math.max(S.fire, S.cast);
  const R = a => [a[0] * r, a[1] * r], L2 = rigLerp2, shN = R(FIG_RIG.shN), shF = R(FIG_RIG.shF);
  RL.back.push(rigDark(() => rigArm(shF, R(OCC.farHang), col)));   // one hand: the far arm hangs behind the body
  if (v === 'glyphs') {
    const W = OCC.wand, fTh = aB * W.pitch, fireN = [shN[0] + Math.cos(fTh) * W.reach[0], shN[1] + Math.sin(fTh) * W.reach[1]];
    let N = L2(R(W.rest), R(W.cast), S.cast), th = lerp(W.restTh, W.castTh, S.cast);   // rest -> cast, then firing wins
    N = L2(N, fireN, S.fire); th = lerp(th, fTh, S.fire);
    const SC = OCC.scroll, u = (G.clock - S.scroll0) / SC.dur, hip = R(SC.hip);
    if (u >= 0 && u < 1) {
      const tGo = SC.go / SC.dur, tOpen = SC.open / SC.dur, tClose = SC.close / SC.dur, tBack = SC.back / SC.dur;
      const go = rigSm(u / tGo), back = rigSm((u - (1 - tBack)) / tBack), open = rigSm((u - tGo) / tOpen) * (1 - rigSm((u - (1 - tBack - tClose)) / tClose));
      const pos = L2(L2(hip, [SC.dist * r, SC.y * r], go), hip, back), bob = Math.sin(G.clock * 5) * 0.7 * open;
      RL.front.push(() => { ctx.save(); ctx.translate(pos[0], pos[1] + bob - 5.5 * open); ctx.rotate(lerp(SC.hipRot, 0, go) * (1 - back) + SC.hipRot * back);
        if (open > 0.02) occGlow(0, 5, 14, 0.45 * open); occScroll(SC.w, SC.h * open, open); ctx.restore(); });
    } else RL.mid.push(() => { ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(SC.hipRot);
      occLine(() => { ctx.beginPath(); ctx.moveTo(-1.4, -4.2); ctx.lineTo(-0.6, -1.6); }, 0.8, '#4a3462'); occScroll(SC.w, 0, 0); ctx.restore(); });
    RL.front.push(() => { ctx.save(); ctx.translate(N[0], N[1]); ctx.rotate(th); occWand(k); ctx.restore(); rigArm(shN, N, col); rigFist(N); });
    return;
  }
  const binder = v === 'summoner', ca = Math.max(0, Math.cos(aB)), sa = Math.sin(aB), at = occAimTh(aB), Z = OCC.rest;
  const fire = binder ? { N: [0.5 * r, -0.15 * r], th: lerp(Z.th, at, 0.3), g: 0.4 } : { N: [ca * r * 0.8, -r * 0.18 + sa * r * 0.5], th: at, g: 0.4 };
  const cast = binder ? { N: [0.42 * r, -0.5 * r], th: -Math.PI / 2 - 0.12, g: 0.4 } : { N: [0.72 * r, -0.05 * r], th: at + 0.3, g: 0.3 };
  let N = L2(R(Z.N), fire.N, S.fire), th = lerp(Z.th, fire.th, S.fire), g = lerp(Z.g, fire.g, S.fire);
  N = L2(N, cast.N, S.cast); th = lerp(th, cast.th, S.cast); g = lerp(g, cast.g, S.cast);
  const L = OCC.staffL, org = [N[0] - Math.cos(th) * L * g, N[1] - Math.sin(th) * L * g];
  RL.front.push(() => {
    ctx.save(); ctx.translate(org[0], org[1]); ctx.rotate(th); if (binder) occStaffE1(L, k); else occStaffC2(L, k); ctx.restore();
    rigArm(shN, N, col); rigFist(N);
  });
}
