// =====================================================================================
// §16k SIDE-VIEW ART (prototype, 0.83) — the player, the Husk and the Stalker drawn from the
// side, Brotato-style: the world stays top-down, the body faces left or right (flipped by aim
// or facing), feet on the entity's position. The only camera since 0.97.07 (top view removed).
// Hitboxes are unchanged; heads reach above the collision circle.
// Frame: +x = forward, +y = down on screen, origin = the entity's position (ground point).
// =====================================================================================
const PROFILE_SCALE = { player: 1.27, husk: 1.15, stalker: 1.1 };   // player +10% in 0.89 (Maciej)
const facingSign = a => (Math.cos(a) < 0 ? -1 : 1);

function profileShadow(r, w = 1) {
  ctx.beginPath(); ctx.ellipse(0, r * 0.82, r * 0.85 * w, r * 0.24, 0, 0, TAU);
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fill();
}
function vGrad(y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

// 0.97.57 (#2, #23): where the bow is held / the staff's crystal is drawn, in world px from the player's ground point (like markMuzzle for foes);
// arrows and bolts start there visually (a.vo), the gameplay point stays on the ground. Kept off G and the player (resume check).
let PLAYER_BASE = null;
const PLAYER_MUZZLE = { x: 0, y: 0, at: -1e9 };
function markPlayerMuzzle(lx, ly) {
  if (!PLAYER_BASE || typeof DOMPoint === 'undefined') return;
  const pt = PLAYER_BASE.inverse().multiply(ctx.getTransform()).transformPoint(new DOMPoint(lx, ly));
  PLAYER_MUZZLE.x = pt.x; PLAYER_MUZZLE.y = pt.y; PLAYER_MUZZLE.at = G.time;
}
const playerMuzzle = () => G.time - PLAYER_MUZZLE.at >= 0 && G.time - PLAYER_MUZZLE.at < 0.25 ? PLAYER_MUZZLE : null;
function playerShotVo(p, ox, oy) { const m = playerMuzzle(); return m ? { x: p.x + m.x - ox, y: p.y + m.y - oy } : null; }
// the drawn offset of an arrow / bolt from its ground path: from the hand / crystal down to the ground path over SHOT_MERGE px (none without a muzzle)
function playerShotOffset(a) { if (!a.vo) return [0, 0]; const f = clamp(a.age * Math.hypot(a.vx, a.vy) / SHOT_MERGE, 0, 1); return [a.vo.x * (1 - f), a.vo.y * (1 - f)]; }

// --- the wraith: floating hooded figure, cloak streaming behind it -----------------------------
function drawWraithProfile(p, x, y, vx, vy, sp) {
  const r = p.r, t = AT, a = p.aim, S = PROFILE_SCALE.player;
  const blade = G.weapon === 'blade', BP = blade ? bladeSidePose(p) : null;
  // facing: a swing keeps the side it started on; otherwise flip only once the aim is clearly
  // on the other side (no flicker while aiming straight up / down the map)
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
  const BG = BP ? bladeSideGeom(BP, r) : null;
  SWORD_HOT = G.variant === 'rogue' && p.critT > 0 ? clamp(p.critT / (p.critMax || 1), 0.35, 1) : 0;   // 0.97.76: Shade's crit window heats the daggers (provisional look)
  if (BG && BG.behind) drawSideSword(BG.hand[0], BG.hand[1], BG.th, BG.L, BG.k);   // raised back / far side of the spin: behind the body
  const trail = Math.min(sp, 700) * 0.035;
  // tatters off the hem, streaming back
  for (let i = 0; i < 4; i++) {
    const x0 = -r * 0.55 + i * r * 0.28, y0 = r * 0.58, len = r * (0.55 + 0.25 * ((i * 7) % 3)) + trail;
    const pts = [];
    for (let k = 0; k <= 4; k++) {
      const u = k / 4;
      pts.push([x0 - u * (r * 0.35 + trail * 0.9), y0 + u * len * 0.6 + Math.sin(t * 8 + i * 1.9 - u * 3) * 2.4 * u]);
    }
    ribbonPath(ctx, pts, 7, 0.6);
    const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[4][0], pts[4][1]);
    g.addColorStop(0, 'rgba(70,175,220,0.95)'); g.addColorStop(1, 'rgba(50,150,215,0)');
    ctx.fillStyle = g; ctx.fill();
  }
  // cloak body
  const hemWave = i => Math.sin(t * 6 + i * 1.7) * 1.5;
  const cloak = [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hemWave(0)],
    [r * 0.12, r * 0.74 + hemWave(1)], [-r * 0.16, r * 0.62 + hemWave(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hemWave(3)],
    [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]];
  smoothShape(ctx, cloak);
  ctx.fillStyle = vGrad(-r * 0.7, r * 0.8, [[0, '#d9fbff'], [0.3, '#7fdcf2'], [0.7, '#2a8fb8'], [1, '#123c5a']]); ctx.fill(); outline(2);
  ctx.strokeStyle = 'rgba(6,40,62,0.45)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (const s of [0, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.05 - s * r * 0.25, -r * 0.3); ctx.quadraticCurveTo(-r * 0.2 - s * r * 0.3, r * 0.2, -r * 0.3 - s * r * 0.3 - trail * 0.2, r * 0.6 + hemWave(s)); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.62, -2.3, -1.1); ctx.strokeStyle = 'rgba(225,255,255,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  // far sleeve (only a hint) and the hood
  const sway = Math.sin(t * 3) * 2 + trail * 0.25;
  const hood = [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62],
    [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]];
  smoothShape(ctx, hood);
  ctx.fillStyle = vGrad(-r * 1.3, -r * 0.5, [[0, '#e6fdff'], [0.55, '#5fcbe6'], [1, '#1a5f84']]); ctx.fill(); outline(1.6);
  ctx.strokeStyle = 'rgba(10,50,75,0.5)'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(-r * 0.45 - sway * 0.7, -r * 1.05); ctx.quadraticCurveTo(-r * 0.05, -r * 0.95, r * 0.18, -r * 0.82); ctx.stroke();
  // face: a void, one eye toward us and a fainter one beyond
  ctx.beginPath(); ctx.ellipse(r * 0.34, -r * 0.84, r * 0.16, r * 0.23, 0.15, 0, TAU); ctx.fillStyle = '#03121c'; ctx.fill();
  const blink = (t % 4.3) < 0.1 ? 0.25 : 1;
  ctx.globalCompositeOperation = 'lighter'; glow(r * 0.4, -r * 0.88, 8, '120,240,255', 0.6); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#f4ffff'; ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.88, 1.8, 1.8 * blink, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(200,250,255,0.55)'; ctx.beginPath(); ctx.ellipse(r * 0.28, -r * 0.86, 1.2, 1.2 * blink, 0, 0, TAU); ctx.fill();
  // blade (0.89): the sword is held in the near hand and swung in the body's plane
  if (BP) { drawBladeSide(BP, BG, r); ctx.restore(); return; }
  if (G.weapon === 'staff') { drawStaffSide(p, r); ctx.restore(); return; }   // 0.96 (16o)
  // near arm reaching toward the aim (the bow is drawn over it, its grip in this hand since 0.97.57)
  const ca = Math.abs(Math.cos(a)), sa = Math.sin(a);
  const sh = [r * 0.12, -r * 0.36], hand = [ca * r * 0.92, -r * 0.1 + sa * r * 0.8];
  const el = [(sh[0] + hand[0]) / 2 - r * 0.08, (sh[1] + hand[1]) / 2 + r * 0.14];
  limbStroke(ctx, [sh, el, hand], 5, '#3aa6cc');
  circlePath(ctx, hand[0], hand[1], 2.6); ctx.fillStyle = '#c8f6ff'; ctx.fill(); outline(1);
  markPlayerMuzzle(hand[0], hand[1]);   // 0.97.57 (#2): the drawing hand; drawBow puts the string here
  ctx.restore();
}

// --- blade in side view (0.89) -----------------------------------------------------------------
// Pure in (p.atk, p.spec, p.comboT): every frame of a swing is a function of the attack clock.
// Angles in the body frame: 0 = forward, -π/2 = up, +π/2 = down. The gameplay arc stays on the floor;
// this is only how the wraith swings it. Hit 1: overhead chop, hit 2: rising backhand, hit 3: thrust.
// 0.90: the hand stays in front of the body (on a flat ellipse around the near shoulder, never
// over the face); a blade that points backwards is drawn behind the body. Only the forward part
// of a swing tips with the aim (tilt), the cock-back does not.
const BLADE_SIDE = { idle: -0.75, len: 1.95, swings: [[-2.3, 0.85], [2.2, -1.2]], tilt: 0.32 };
function bladeSidePose(p) {
  const B = talCfg('blade'), dir = p.atk ? p.atk.dir : p.spec ? p.spec.dir : p.aim;
  const tilt = Math.sin(dir) * BLADE_SIDE.tilt;       // aiming down the map tips the swing down, up tips it up
  const idle = BLADE_SIDE.idle + tilt, SW = BLADE_SIDE.swings;
  const P = { dir, th: idle, reach: 1, lean: 0, shift: 0, smear: null, stab: null, streak: 0, spin: null };
  if (p.spec) {
    const S = B.special, t = p.spec.t;
    if (t < S.lungeTime) { const u = easeOut2(t / S.lungeTime); P.th = tilt; P.stab = lerp(-0.3, 0.7, u); P.lean = 0.3 * u; P.shift = 0.2 * u; P.streak = u; }
    else { const u = seg(t, S.lungeTime, S.lungeTime + S.recovery); P.spin = (t - S.lungeTime) * 40; P.lean = lerp(0.3, 0, easeOut2(u)); P.fade = 1 - easeIn2(u); }
    return P;
  }
  if (G.variant === 'maul' && (p.maul || p.maulRec > 0)) {   // 0.97.66: the Maul cocked back over the shoulder while winding, driven down after the slam
    if (p.maul) { const u = easeOut2(clamp(p.maul.t / MC().wind, 0, 1)); P.th = lerp(idle, -2.5, u); P.lean = -0.18 * u; P.reach = lerp(1, 0.85, u); }
    else { const u = 1 - p.maulRec / MC().slam.recovery; P.th = lerp(1.15, idle, easeInOut(seg(u, 0.4, 1))); P.lean = lerp(0.3, 0, u); P.smear = u < 0.4 ? [-2.5, 1.15, 0.9 * (1 - u / 0.4)] : null; }
    return P;
  }
  if (p.atk) {
    const i = p.atk.i, tm = hitTiming(bladeCombo()[i]), t = p.atk.t, W = tm.windup, A = tm.active, R = tm.recovery;
    const from = i === 0 ? idle : SW[i - 1][1] + tilt;      // a combo hit starts where the last one ended
    if (i < 2) {
      const a0 = SW[i][0], a1 = SW[i][1] + tilt, d = Math.sign(a1 - a0);
      if (t < W) { const u = easeOut2(t / W); P.th = lerp(from, a0, u); P.lean = -0.12 * u; P.reach = lerp(1, 0.85, u); }
      else if (t < W + A) { const u = easeOutCubic((t - W) / A); P.th = lerp(a0, a1, u); P.lean = lerp(-0.12, 0.24, u); P.reach = lerp(0.85, 1.12, u); P.shift = 0.12 * u; P.smear = [a0, P.th, 0.9]; }
      else {
        const u = seg(t, W + A, W + A + R), ov = Math.sin(seg(u, 0, 0.5) * Math.PI) * 0.22 * (1 - u);   // overshoot past the end, then settle
        P.th = a1 + d * ov; P.lean = lerp(0.24, 0.07, easeOut2(u)); P.reach = lerp(1.12, 1, easeOut2(u)); P.shift = 0.12 * (1 - u);
        P.smear = [a0, P.th, 0.9 * (1 - easeOut2(seg(u, 0, 0.55)))];
      }
    } else {
      const f = tilt;
      if (t < W) { const u = easeOut2(t / W); P.th = lerp(from, f - 0.15, u); P.stab = lerp(0, -0.6, u); P.lean = -0.16 * u; }
      else if (t < W + A) { const u = easeOutCubic((t - W) / A); P.th = f; P.stab = lerp(-0.6, 0.85, u); P.lean = lerp(-0.16, 0.32, u); P.shift = 0.25 * u; P.streak = u; }
      else {
        const u = seg(t, W + A, W + A + R);
        P.th = lerp(f, idle, easeInOut(seg(u, 0.35, 1))); P.stab = lerp(0.85, 0, easeOut2(u)); P.lean = lerp(0.32, 0, easeOut2(u)); P.shift = 0.25 * (1 - easeOut2(u)); P.streak = 1 - seg(u, 0, 0.4);
      }
    }
    return P;
  }
  if (p.comboT > 0 && p.lastHit < 2) {   // hold the end of the swing for a moment, then ease back to guard
    const u = easeInOut(seg(1 - p.comboT / bladeComboWindow(), 0.3, 1));
    P.th = lerp(SW[p.lastHit][1] + tilt, idle, u); P.lean = lerp(0.07, 0, u);
  }
  return P;
}
// Where the hand and blade are for a pose (body frame), and whether the blade goes behind the body.
function bladeSideGeom(P, r) {
  const sh = [r * 0.2, -r * 0.28], L = r * BLADE_SIDE.len * (G.variant === 'rogue' ? CONFIG.variants.rogue.bladeLen : G.variant === 'maul' ? CONFIG.variants.maul.weaponLen : 1), G2 = { sh, L, th: P.th, k: 1, behind: false, arm: true };
  if (P.spin !== null) {   // spinning burst: a flat horizontal wheel around the body, seen a little from above
    const c = Math.cos(P.spin), s = Math.sin(P.spin), fl = 0.36;
    G2.hand = [c * r * 0.42, -r * 0.12 + s * r * 0.42 * fl]; G2.th = Math.atan2(s * fl, c); G2.k = Math.hypot(c, s * fl);
    G2.behind = s < 0; G2.arm = !G2.behind;   // on the far side of the wheel the arm is hidden by the body
  } else if (P.stab !== null) {
    const d = r * (0.5 + 0.55 * P.stab);
    G2.hand = [sh[0] + Math.cos(P.th) * d, sh[1] + r * 0.1 + Math.sin(P.th) * d];
  } else {
    const ph = clamp(P.th, -1.0, 1.25);       // the hand stays in front of the chest, below the hood
    G2.hand = [sh[0] + Math.cos(ph) * r * 0.62 * P.reach, sh[1] + Math.sin(ph) * r * 0.42 * P.reach];
    G2.behind = Math.cos(P.th) < -0.25;       // cocked back over the shoulder / swung low behind: behind the body
  }
  return G2;
}
let SWORD_HOT = 0;   // 0.97.76: set by drawPlayer for this frame's blade
function drawSideSword(hx, hy, th, L, k = 1) {   // k: foreshortening of the blade (spin)
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(th); ctx.scale(k, 1);
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(95,243,255,0.3)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(L, 0); ctx.stroke();
  if (SWORD_HOT > 0) { ctx.strokeStyle = `rgba(255,214,110,${0.75 * SWORD_HOT})`; ctx.lineWidth = 9 + 3 * Math.sin(AT * 18); ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(L + 2, 0); ctx.stroke(); SWORD_HOT = 0; }
  ctx.globalCompositeOperation = 'source-over';
  ctx.beginPath(); ctx.moveTo(3, 2.3); ctx.lineTo(L - 8, 2.7); ctx.lineTo(L, 0); ctx.lineTo(L - 8, -2.7); ctx.lineTo(3, -2.3); ctx.closePath();
  const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, '#86d9ee'); g.addColorStop(1, '#ffffff');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(7,4,13,0.8)'; ctx.stroke();
  ctx.strokeStyle = 'rgba(40,120,160,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(L - 7, 0); ctx.stroke();
  ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.moveTo(2, 5); ctx.lineTo(2, -5); ctx.stroke(); ctx.strokeStyle = '#e0bf7d'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(0.5, 0); ctx.stroke();
  ctx.strokeStyle = '#5a3d2a'; ctx.lineWidth = 2.4; ctx.stroke();
  circlePath(ctx, -7, 0, 2.3); ctx.fillStyle = '#e0bf7d'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.restore();
}
function drawBladeSide(P, G2, r) {
  const { sh, hand, th, L, k } = G2;
  if (P.spin !== null) {
    ctx.save(); ctx.translate(0, -r * 0.12); ctx.scale(1, 0.36);
    smearArc(0, 0, r * 0.42 + L * 0.85, P.spin - 2.6, P.spin, 11, '170,245,255', 0.85 * P.fade);
    ctx.restore();
  } else if (P.smear) {   // the smear follows the blade tip around the hand's path
    smearArc(sh[0], sh[1], r * 0.5 + L * 0.85, P.smear[0], P.smear[1], 10, '170,245,255', P.smear[2]);
  }
  if (P.streak > 0.02) {   // thrust: a hard streak ahead of the point
    const tx = hand[0] + Math.cos(th) * L, ty = hand[1] + Math.sin(th) * L;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(190,250,255,${0.75 * P.streak})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx - Math.cos(th) * L * 0.9, ty - Math.sin(th) * L * 0.9); ctx.lineTo(tx + Math.cos(th) * r * 0.7 * P.streak, ty + Math.sin(th) * r * 0.7 * P.streak); ctx.stroke();
    ctx.restore();
  }
  if (!G2.arm) return;
  const el = jointPts(sh, hand, r * 0.36, -1);
  limbStroke(ctx, [sh, el, hand], 5, '#3aa6cc');
  if (!G2.behind) drawSideSword(hand[0], hand[1], th, L, k);
  circlePath(ctx, hand[0], hand[1], 2.8); ctx.fillStyle = '#c8f6ff'; ctx.fill(); outline(1);
}

// --- Husk: hunched ghoul on two legs, long arms nearly dragging --------------------------------
function drawHuskProfile(e) {
  const c = e.def.cfg, r = e.r, st = e.state, S = PROFILE_SCALE.husk;
  const k = st === 'windup' ? clamp(e.t / c.windup, 0, 1) : 0;
  if (st === 'windup') ctx.translate(fxRand(-1, 1) * 1.6 * k, fxRand(-1, 1) * 1.6 * k);
  if (st === 'windup' || st === 'lunge') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(0, -r * 0.2, r * 2.5, '255,45,85', 0.32 * (st === 'lunge' ? 1 : k)); ctx.restore();
  }
  ctx.save(); ctx.scale(S, S); profileShadow(r); ctx.restore();
  ctx.scale(facingSign(e.face) * S, S);
  hitSquash(e);
  const moving = st === 'chase' || st === 'idle', w = moving ? e.age * 11 + e.bob : 0;
  const lean = st === 'lunge' ? 0.22 : st === 'recover' ? 0.12 : -0.15 * k;
  const bounce = moving ? Math.abs(Math.sin(w)) * -1.6 : 0;
  // legs: far one first and darker
  const leg = (ph, col) => {
    const hip = [-r * 0.12, r * 0.18 + bounce];
    const foot = moving ? [-r * 0.1 + Math.sin(ph) * r * 0.38, r * 0.8 - Math.max(0, Math.cos(ph)) * r * 0.16]
      : st === 'lunge' ? [ph > 1 ? -r * 0.55 : r * 0.25, r * 0.8] : [ph > 1 ? -r * 0.35 : r * 0.12, r * 0.8];
    const knee = [(hip[0] + foot[0]) / 2 + r * 0.16, (hip[1] + foot[1]) / 2 - r * 0.02];
    limbStroke(ctx, [hip, knee, foot], 3.6, col);
    ctx.beginPath(); ctx.moveTo(foot[0] - 1, foot[1]); ctx.lineTo(foot[0] + r * 0.22, foot[1] + 0.5);
    ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  };
  leg(w + Math.PI, pc('#6b5a48'));
  leg(w, pc('#9d8770'));
  ctx.save(); ctx.translate(0, bounce); ctx.rotate(lean);
  // arm posed by state (far arm behind the torso, near arm in front)
  const arm = (s, col) => {
    const sh = [r * 0.28, -r * 0.42];
    const sw = moving ? Math.sin(w + (s > 0 ? 0 : Math.PI)) * r * 0.22 : 0;
    const h = st === 'windup' ? [-r * 0.15 + s * 2, -r * (0.95 + 0.1 * k)]
      : st === 'lunge' ? [r * 1.55, -r * 0.12 + s * 2] : st === 'recover' ? [r * 1.15, r * 0.4] : [r * 0.62 + sw, r * 0.62];
    const el = [(sh[0] + h[0]) / 2 - r * 0.18, (sh[1] + h[1]) / 2 + r * 0.16];
    limbStroke(ctx, [sh, el, h], 4.4, col);
    const ang = Math.atan2(h[1] - el[1], h[0] - el[0]);
    ctx.lineCap = 'round'; ctx.beginPath();
    for (let j = -1; j <= 1; j++) { ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + Math.cos(ang + j * 0.45) * 6.5, h[1] + Math.sin(ang + j * 0.45) * 6.5); }
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = '#f0e6d2'; ctx.lineWidth = 1.4; ctx.stroke();
  };
  arm(-1, pc('#4b3b33'));
  // rags trailing from the back
  for (let i = 0; i < 2; i++) {
    const pts = [];
    for (let u = 0; u <= 4; u++) pts.push([-r * 0.45 - u * r * 0.18, -r * 0.2 + i * r * 0.25 + u * r * 0.16 + Math.sin(e.age * 7 + i * 2 - u) * 2 * u / 4]);
    ribbonPath(ctx, pts, 6, 1); ctx.fillStyle = pc('#3d302b'); ctx.fill(); outline(1.1);
  }
  // hunched torso: hump high at the back, chest low and forward
  const torso = [[-r * 0.22, -r * 0.66], [r * 0.32, -r * 0.5], [r * 0.5, -r * 0.1], [r * 0.18, r * 0.26], [-r * 0.36, r * 0.24], [-r * 0.58, -r * 0.18]];
  smoothShape(ctx, torso);
  ctx.fillStyle = vGrad(-r * 0.7, r * 0.3, [[0, pc('#e8d4b2')], [0.55, pc('#907b63')], [1, pc('#2c221b')]]); ctx.fill(); outline(2);
  if (ART_DETAIL) {   // ribs
    ctx.strokeStyle = 'rgba(38,26,18,0.55)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < 3; i++) { const rx = r * 0.1 - i * r * 0.18; ctx.moveTo(rx, -r * 0.3); ctx.quadraticCurveTo(rx + r * 0.12, -r * 0.05, rx + r * 0.04, r * 0.12); }
    ctx.stroke();
  }
  ctx.fillStyle = '#ecdcc0';   // spine knuckles along the hump
  for (let i = 0; i < 4; i++) { const ang = -2.6 + i * 0.32; circlePath(ctx, Math.cos(ang) * r * 0.6 - r * 0.02, Math.sin(ang) * r * 0.62 - r * 0.04, 2.4 - i * 0.3); ctx.fill(); outline(0.9); }
  ctx.beginPath(); ctx.arc(-r * 0.05, -r * 0.2, r * 0.55, -2.4, -1.4); ctx.strokeStyle = 'rgba(255,240,215,0.3)'; ctx.lineWidth = 1.6; ctx.stroke();
  profileTrim(FOE_SKIN && FOE_SKIN.trim, [[-r * 0.3, -r * 0.6], [-r * 0.52, -r * 0.25], [r * 0.08, -r * 0.55]], r, e.id);   // moss / embers on later biomes (0.86)
  // skull: low and forward; the jaw drops on the attack
  const open = st === 'windup' ? k : st === 'lunge' ? 1 : 0;
  ctx.save(); ctx.translate(r * 0.66 - k * 3 + (st === 'lunge' ? 3 : 0), -r * 0.28);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.36, r * 0.3, 0.2, 0, TAU);
  ctx.fillStyle = vGrad(-r * 0.3, r * 0.3, [[0, '#f2e4c8'], [1, '#8f7c62']]); ctx.fill(); outline(1.6);
  ctx.save(); ctx.translate(r * 0.08, r * 0.2); ctx.rotate(0.15 + open * 0.55);   // jaw
  roundRectPath(ctx, -r * 0.05, -r * 0.05, r * 0.4, r * 0.14, 2); ctx.fillStyle = '#d8c6a6'; ctx.fill(); outline(1.2);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(r * 0.12, -r * 0.04, 3.2, 2.6, 0, 0, TAU); ctx.fillStyle = '#1e120d'; ctx.fill();
  ctx.globalCompositeOperation = 'lighter'; glow(r * 0.13, -r * 0.04, 8, '255,110,50', 0.6 + open * 0.4); ctx.globalCompositeOperation = 'source-over';
  circlePath(ctx, r * 0.14, -r * 0.04, 1.4); ctx.fillStyle = '#ff7a40'; ctx.fill();
  ctx.restore();
  arm(1, pc('#9d8770'));
  ctx.restore();
}

// --- Stalker: low quadruped; crouches to reveal, stretches out in the leap ---------------------
function drawStalkerProfile(e) {
  const c = e.def.cfg, r = e.r, st = e.state, vis = stalkerVisible(e), S = PROFILE_SCALE.stalker;
  const k = st === 'reveal' ? clamp(e.t / c.revealTime, 0, 1) : 0;
  const leap = st === 'pounce' ? clamp(e.t / c.pounceTime, 0, 1) : 0;
  ctx.save();
  if (!vis) ctx.globalAlpha *= c.camoAlpha;
  if (vis) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r * 0.1, r * 2.4, st === 'reveal' || st === 'pounce' ? '255,45,85' : '120,255,220', st === 'reveal' ? 0.25 + 0.25 * k : 0.12); ctx.restore(); }
  ctx.save(); ctx.scale(S, S); profileShadow(r, 1.25); ctx.restore();
  const dir = st === 'reveal' || st === 'pounce' ? e.dir : e.face;
  ctx.scale(facingSign(dir) * S, S);
  hitSquash(e);
  const run = st === 'prowl', g = run ? e.age * 15 + e.bob : 0;
  const bodyY = st === 'pounce' ? -r * 0.1 - Math.sin(leap * Math.PI) * r * 0.55 : st === 'exposed' ? r * 0.12 : -r * 0.12 + k * r * 0.22 + (run ? Math.sin(g * 2) * 1.2 : 0);
  const tilt = st === 'reveal' ? -0.12 * k : st === 'pounce' ? -0.12 + leap * 0.2 : 0;
  ctx.save(); ctx.translate(0, bodyY); ctx.rotate(tilt);
  const legs = (far) => {
    const col = far ? '#163733' : '#1f4a44', off = far ? 1.2 : 0;
    for (const fb of [1, -1]) {   // front, rear
      const top = [fb * r * 0.55, r * 0.05];
      let foot;
      if (st === 'pounce') foot = fb > 0 ? [r * 1.25, r * 0.15 - leap * r * 0.2] : [-r * 1.2, r * 0.35];
      else if (st === 'reveal') foot = [fb * r * 0.6 - (fb < 0 ? k * r * 0.15 : 0), r * 0.85 - bodyY];
      else if (run) { const ph = g + (fb > 0 ? 0 : Math.PI) + off; foot = [fb * r * 0.55 + Math.sin(ph) * r * 0.4, r * 0.88 - bodyY - Math.max(0, Math.cos(ph)) * r * 0.22]; }
      else foot = [fb * r * 0.62, r * 0.9 - bodyY];
      const knee = [(top[0] + foot[0]) / 2 + (fb > 0 ? r * 0.12 : -r * 0.18), (top[1] + foot[1]) / 2 - r * 0.04];
      limbStroke(ctx, [top, knee, foot], far ? 2.6 : 3, col);
    }
  };
  legs(true);
  // tail: up and curling when it means business
  const tailUp = st === 'reveal' ? k : st === 'pounce' ? 0.6 : 0.25;
  const tpts = [];
  for (let u = 0; u <= 5; u++) tpts.push([-r * 0.85 - u * r * 0.2, -u * r * 0.12 * (0.5 + tailUp * 1.5) + Math.sin(e.age * 6 - u) * 1.6 * u / 5]);
  ribbonPath(ctx, tpts, 6, 1.2); ctx.fillStyle = '#2a6f66'; ctx.fill(); outline(1.2);
  // body
  const body = [[-r * 1.0, -r * 0.02], [-r * 0.55, -r * 0.42], [r * 0.45, -r * 0.46], [r * 0.95, -r * 0.14], [r * 0.6, r * 0.3], [-r * 0.62, r * 0.28]];
  smoothShape(ctx, body);
  ctx.fillStyle = vGrad(-r * 0.5, r * 0.35, [[0, '#6fd9c4'], [0.6, '#2a6f66'], [1, '#0f2a28']]); ctx.fill(); outline(2);
  // quill ridge along the back
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const qx = -r * 0.6 + i * r * 0.28, qy = -r * 0.42 - Math.sin(i / 4 * Math.PI) * r * 0.06;
    ctx.beginPath(); ctx.moveTo(qx, qy + 2); ctx.lineTo(qx - r * 0.22, qy - r * (0.28 + 0.12 * k));
    ctx.strokeStyle = vis ? `rgba(160,255,230,${0.6 + 0.4 * k})` : 'rgba(160,255,230,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
  legs(false);
  // head: low and long, eye lit red when it commits
  const hy = st === 'exposed' ? -r * 0.02 : -r * 0.2 + k * r * 0.12;
  ctx.save(); ctx.translate(r * 1.12, hy); ctx.rotate(st === 'pounce' ? -0.1 : 0.12 * k);
  smoothShape(ctx, [[-r * 0.3, -r * 0.24], [r * 0.2, -r * 0.22], [r * 0.5, -r * 0.02], [r * 0.2, r * 0.18], [-r * 0.3, r * 0.2]]);
  ctx.fillStyle = vGrad(-r * 0.25, r * 0.2, [[0, '#7fe0cc'], [1, '#143a35']]); ctx.fill(); outline(1.6);
  const hot = st === 'reveal' || st === 'pounce';
  if (hot) { ctx.globalCompositeOperation = 'lighter'; glow(r * 0.16, -r * 0.08, 6 + 4 * k, '255,60,110', 0.6); ctx.globalCompositeOperation = 'source-over'; }
  circlePath(ctx, r * 0.16, -r * 0.08, 1.8 + 1.2 * k); ctx.fillStyle = hot ? '#ff5a7a' : '#d8fff4'; ctx.fill();
  if (st === 'exposed') { ctx.beginPath(); ctx.moveTo(r * 0.2, r * 0.08); ctx.lineTo(r * 0.45, r * 0.12); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 1.2; ctx.stroke(); }
  ctx.restore();
  ctx.restore();
  ctx.restore();
  if (!vis) {   // the shimmer outline at full alpha
    ctx.save(); ctx.scale(facingSign(dir) * S, S); ctx.translate(0, bodyY);
    smoothShape(ctx, [[-r * 1.0, -r * 0.02], [-r * 0.55, -r * 0.42], [r * 0.45, -r * 0.46], [r * 1.55, -r * 0.2], [r * 0.6, r * 0.3], [-r * 0.62, r * 0.28]]);
    ctx.setLineDash([5, 4]); ctx.lineDashOffset = -e.age * 30;
    ctx.strokeStyle = `rgba(200,255,240,${0.35 + 0.15 * Math.sin(e.age * 8 + e.bob)})`; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }
}

const PROFILE_ART = { husk: drawHuskProfile, stalker: drawStalkerProfile };
