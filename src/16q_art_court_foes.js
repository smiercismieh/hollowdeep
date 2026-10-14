// =====================================================================================
// §16q THE GLOAMING COURT FOES — side-view art (0.97): Oathknight, Sunsworn Champion, Dusk Lancer,
// Crescent Adept, their floor telegraphs, the crescent in flight and the duel's health bar.
// Frame as in 16k/16l: +x = forward, +y = down, origin = the ground point, feet at ≈ +0.8 r.
// Every pose is a pure function of (state, e.t), so the Codex pose sheet can show any frame.
// Telegraph colours keep the game's language: red = it will hurt here, gold = its guard (a hit
// from this side is parried), silver = the crescent's path.
// =====================================================================================
const COURT_GOLD = '#d9b45a';
const KNIGHT_LOOK = {
  oathknight: { plate: '#b9ae99', plateL: '#e4dccb', plateD: '#5e554a', trim: COURT_GOLD, cloth: '#c4ad82', clothD: '#7c6646', eye: '255,214,140', L: 2.1, crest: 5, cape: false },
  champion: { plate: '#d2b878', plateL: '#f6e7bd', plateD: '#6e5a34', trim: '#ffd27a', cloth: '#9a2f22', clothD: '#5a1a12', eye: '255,236,170', L: 2.55, crest: 9, cape: true },
};
Object.assign(PROFILE_SCALE, { oathknight: 1.2, champion: 1.3, lancer: 1.22, adept: 1.38 });
Object.assign(PROFILE_TOP, { oathknight: -2.3, champion: -2.45, lancer: -1.95, adept: -2.05 });

// --- the duellists' sword: pale steel, a gilt guard, a warm edge light ---------------------------
function drawCourtSword(hx, hy, th, L, glint = 0, champ = false) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(th);
  const w = champ ? 3.6 : 2.8;
  ctx.beginPath(); ctx.moveTo(4, w); ctx.lineTo(L - 10, w * 1.05); ctx.lineTo(L, 0); ctx.lineTo(L - 10, -w * 1.05); ctx.lineTo(4, -w); ctx.closePath();
  const g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#fbf6ea'); g.addColorStop(0.5, '#c9c2b4'); g.addColorStop(1, '#8a8274');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,100,70,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(L - 9, 0); ctx.stroke();   // fuller
  if (glint > 0.02) {   // the guard's tell: light running up the blade
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,236,170,${0.55 * glint})`; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(L, 0); ctx.stroke();
    const gx = 6 + ((AT * 1.6) % 1) * (L - 6);
    glow(gx, 0, 10 + 6 * glint, '255,240,190', 0.9 * glint);
    ctx.restore();
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = champ ? 6 : 5; ctx.beginPath(); ctx.moveTo(2, champ ? 8 : 6); ctx.lineTo(2, champ ? -8 : -6); ctx.stroke();
  ctx.strokeStyle = COURT_GOLD; ctx.lineWidth = champ ? 3.4 : 2.8; ctx.stroke();                 // cross-guard
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(-(champ ? 11 : 7), 0); ctx.lineTo(0.5, 0); ctx.stroke();
  ctx.strokeStyle = '#4a3424'; ctx.lineWidth = 2.6; ctx.stroke();                                  // grip
  circlePath(ctx, -(champ ? 12 : 8), 0, champ ? 3 : 2.4); ctx.fillStyle = COURT_GOLD; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.restore();
}

// --- Oathknight & Champion poses -------------------------------------------------------------------
const KN_N = { lean: 0.06, crouch: 0.15, sa: 0.55, reach: 0.85, th: -0.55, glint: 0, shake: 0, streak: 0, dizzy: 0, glow: 0 };
const KN_UP = { lean: -0.12, crouch: 0.45, sa: -2.0, reach: 0.8, th: -2.55 };
const KN_LOW = { lean: 0.16, crouch: 0.5, sa: 1.9, reach: 0.85, th: 2.3 };
const KN_OH = { lean: -0.2, crouch: 0.3, sa: -1.62, reach: 1.05, th: -1.66 };
const KN_GU = { lean: -0.06, crouch: 0.25, sa: -0.35, reach: 0.55, th: -1.45 };
const KN_RW = { lean: -0.22, crouch: 0.5, sa: 2.75, reach: 0.55, th: 0.04 };
const KN_RT = { lean: 0.36, crouch: 0.35, sa: 0.04, reach: 1.3, th: 0.0 };
const KN_END = { lean: 0.22, crouch: 0.4, sa: 1.0, reach: 0.95, th: 0.95 };
function knightSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t, P = o => Object.assign({}, KN_N, o);
  const champ = e.type === 'champion';
  if (st === 'cut_w') {
    const cut = c.cuts[e.cut] || c.cuts[0], u = clamp(t / cut.windup, 0, 1), over = champ && e.cut === c.cuts.length - 1;
    const TO = over ? KN_OH : (e.cut % 2 ? KN_LOW : KN_UP), FROM = e.cut === 0 ? KN_N : (e.cut % 2 ? KN_END : KN_RT);
    const p = P(lerpPose(Object.assign({}, KN_N, FROM), Object.assign({}, KN_N, TO), easeOut2(seg(u, 0, 0.55))));
    p.sa += (e.cut % 2 ? 0.12 : -0.12) * seg(u, 0.55, 1); p.shake = (over ? 1.6 : 0.9) * seg(u, 0.7, 1);
    if (over) p.glow = seg(u, 0.3, 1);
    return p;
  }
  if (st === 'cut') {
    const cut = c.cuts[e.cut] || c.cuts[0], u = easeOut2(clamp(t / cut.active, 0, 1)), over = champ && e.cut === c.cuts.length - 1;
    const A = over ? KN_OH : (e.cut % 2 ? KN_LOW : KN_UP), B = over ? { sa: 1.0, th: 1.05, lean: 0.38, crouch: 0.85 } : (e.cut % 2 ? { sa: -0.5, th: -1.15, lean: -0.05, crouch: 0.25 } : { sa: 0.85, th: 0.95, lean: 0.25, crouch: 0.4 });
    const p = P({ lean: lerp(A.lean, B.lean, u), crouch: lerp(A.crouch, B.crouch, u), sa: lerp(A.sa, B.sa, u), reach: 1.0, th: lerp(A.th, B.th, u) });
    p.smear = [A.sa, p.sa, 0.85 * (1 - 0.4 * u)]; if (over) p.glow = 1 - u;
    return p;
  }
  if (st === 'guard') {
    const u = clamp(t / c.guardRaise, 0, 1), p = P(lerpPose(KN_N, Object.assign({}, KN_N, KN_GU), easeOut2(u)));
    p.glint = u >= 1 ? 0.6 + 0.4 * Math.sin(AT * 9) : 0.3 * u;
    if (t > c.guardRaise + c.guardTime - 0.2) p.glint *= clamp((c.guardRaise + c.guardTime - t) / 0.2, 0, 1);   // lowering
    return p;
  }
  if (st === 'riposte_w' || st === 'lunge_w') {
    const W = st === 'lunge_w' ? c.lunge.windup : c.riposteWindup, u = clamp(t / W, 0, 1);
    const p = P(lerpPose(st === 'riposte_w' ? Object.assign({}, KN_N, KN_GU) : KN_N, Object.assign({}, KN_N, KN_RW), easeOut2(seg(u, 0, 0.6))));
    p.crouch += 0.15 * seg(u, 0.6, 1); p.shake = 0.8 * seg(u, 0.7, 1); if (st === 'riposte_w') p.glint = 0.5 * (1 - u);
    p.th = lerp(p.th, -p.lean, seg(u, 0.4, 1));   // the point levels at you whatever the lean
    return p;
  }
  if (st === 'riposte' || st === 'lunge') {
    const T = st === 'lunge' ? c.lunge.time : c.riposteTime, u = easeOut2(clamp(t / T, 0, 1));
    const p = P(lerpPose(Object.assign({}, KN_N, KN_RW), Object.assign({}, KN_N, KN_RT), Math.min(1, u * 1.6)));
    p.streak = 1 - 0.5 * u; p.th = -p.lean; return p;
  }
  if (st === 'recover') {
    const u = clamp(t / (e.recT || c.recovery), 0, 1);
    const p = P(lerpPose(Object.assign({}, KN_N, KN_END), KN_N, easeInOut(seg(u, 0.2, 1))));
    p.lean += Math.sin(seg(u, 0, 0.3) * Math.PI) * 0.05; return p;
  }
  if (st === 'stagger') {
    const u = clamp(t / (e.stunT || c.staggerTime), 0, 1), k = easeOut2(seg(u, 0, 0.25));
    return P({ lean: lerp(0.06, -0.3, k), crouch: 0.3, sa: lerp(0.55, 1.4, k), reach: 0.8, th: lerp(-0.55, 1.7, k), dizzy: 1 });
  }
  if (st === 'flare_w') {
    const u = clamp(t / c.flare.windup, 0, 1);
    const p = P(lerpPose(KN_N, { lean: -0.04, crouch: 0.5, sa: -1.57, reach: 1.1, th: -1.57, glint: 1, shake: 0, streak: 0, dizzy: 0, glow: 1 }, easeOut2(seg(u, 0, 0.5))));
    p.glow = u; p.glint = u; p.shake = 1.2 * seg(u, 0.65, 1); return p;
  }
  return P({});
}
function drawKnightProfile(e, Pin) {   // Pin: a pose from elsewhere (the Eclipsed King, 16r)
  const r = e.r, st = e.state, K = KNIGHT_LOOK[e.type] || KNIGHT_LOOK.oathknight, P = Pin || knightSidePose(e), champ = e.type !== 'oathknight', king = e.type === 'king';
  const moving = (st === 'stalk' || st === 'idle') && Math.hypot(e.vx, e.vy) > 20, w = moving ? e.age * 8 + e.bob : 0, S = PROFILE_SCALE[e.type];
  ctx.save();
  if (P.glow > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r * 1.2, r * (champ ? 4 : 3) * (0.6 + 0.4 * P.glow), '255,214,140', 0.35 * P.glow); ctx.restore(); }
  tremble(P.shake);
  ctx.scale(S, S);
  profileShadow(r, champ ? 1.15 : 1);
  ctx.scale(facingSign(e.face), 1);
  hitSquash(e);
  const bob = moving ? -Math.abs(Math.sin(w)) * r * 0.06 : 0, drop = P.crouch * r * 0.16;
  // legs: greaves, a long stride in the stance
  const leg = (ph, col, front) => {
    const hip = [front ? r * 0.08 : -r * 0.12, -r * 0.04 + bob + drop];
    const foot = moving ? [Math.sin(ph) * r * 0.36 + r * 0.02, r * 0.82 - Math.max(0, Math.cos(ph)) * r * 0.12] : [front ? r * (0.42 + P.lean * 0.6) : -r * 0.38, r * 0.82];
    const knee = jointPts(hip, foot, r * 0.36, front ? 1 : 1);
    limbStroke(ctx, [hip, knee, foot], champ ? 6.5 : 5.5, col);
    roundRectPath(ctx, foot[0] - r * 0.1, foot[1] - r * 0.09, r * 0.32, r * 0.11, 2); ctx.fillStyle = col; ctx.fill(); outline(1.1);
  };
  leg(w + Math.PI, K.plateD, false); leg(w, K.plate, true);
  ctx.save(); ctx.translate(0, bob + drop); ctx.rotate(P.lean); ctx.translate(0, -r * 0.22);   // long legs: the upper body sits high
  const lag = Math.sin(e.age * 3 + e.bob) * r * 0.05 - P.lean * r * 0.35 - (moving ? r * 0.08 : 0);
  if (K.cape) {   // the Champion's long cape, lagging behind
    ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 1.05); ctx.quadraticCurveTo(-r * 0.95 + lag, -r * 0.2, -r * 0.85 + lag * 1.4, r * 0.72);
    for (let i = 0; i < 5; i++) ctx.lineTo(-r * (0.85 - i * 0.14) + lag * (1.4 - i * 0.25), r * (0.72 + (i % 2 ? -0.08 : 0.03)));
    ctx.lineTo(-r * 0.12, r * 0.15); ctx.closePath();
    ctx.fillStyle = vGrad(-r, r * 0.8, [[0, '#c0442e'], [1, K.clothD]]); ctx.fill(); outline(1.6);
  }
  if (king) { ctx.save(); ctx.translate(r * 0.12, -r * 1.36); drawKingSun(e, r, P); ctx.restore(); }   // the sun behind his head (behind the body); the moon slides over it in phase 3 (16r)
  // the far arm with its buckler (the Champion: a gauntlet on the pommel, two-handed look)
  const shB = [-r * 0.05, -r * 0.9], hb = P.sa < -1 ? [r * 0.1, -r * 1.25] : [r * 0.32, -r * 0.45 + P.crouch * r * 0.1];
  limbStroke(ctx, [shB, jointPts(shB, hb, r * 0.32, -1), hb], champ ? 5 : 4.5, K.plateD);
  if (!champ) {
    ctx.save(); ctx.translate(hb[0], hb[1]);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.2, r * 0.36, 0, 0, TAU); ctx.fillStyle = vGrad(-r * 0.36, r * 0.36, [[0, K.plateL], [1, K.plateD]]); ctx.fill(); outline(1.6);
    circlePath(ctx, r * 0.02, 0, r * 0.08); ctx.fillStyle = K.trim; ctx.fill(); outline(1);
    ctx.restore();
  }
  // tabard skirt, hanging and swinging behind the stride
  ctx.beginPath(); ctx.moveTo(-r * 0.36, r * 0.02); ctx.lineTo(r * 0.34, r * 0.02);
  ctx.lineTo(r * 0.3 + lag * 0.3, r * 0.6); ctx.lineTo(r * 0.02 + lag * 0.5, r * 0.52); ctx.lineTo(-r * 0.3 + lag * 0.8, r * 0.62); ctx.closePath();
  ctx.fillStyle = vGrad(0, r * 0.6, [[0, K.cloth], [1, K.clothD]]); ctx.fill(); outline(1.5);
  // torso: a breastplate
  const trunk = [[-r * 0.38, -r * 1.12], [r * 0.2, -r * 1.15], [r * 0.44, -r * 0.66], [r * 0.26, -r * 0.14], [r * 0.24, r * 0.06], [-r * 0.3, r * 0.08], [-r * 0.32, -r * 0.18], [-r * 0.48, -r * 0.62]];   // broad chest, narrow waist
  smoothShape(ctx, trunk); ctx.fillStyle = vGrad(-r * 1.15, r * 0.1, [[0, K.plateL], [0.5, K.plate], [1, K.plateD]]); ctx.fill(); outline(2.1);
  ctx.strokeStyle = K.trim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.38, -r * 0.08); ctx.quadraticCurveTo(0, -r * 0.02, r * 0.33, -r * 0.1); ctx.stroke();   // gilt belt
  ctx.save(); ctx.globalCompositeOperation = 'lighter';   // a worn sun on the chest
  ctx.strokeStyle = 'rgba(255,214,140,0.5)'; ctx.lineWidth = 1.2;
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.beginPath(); ctx.moveTo(r * 0.02 + Math.cos(a) * r * 0.1, -r * 0.62 + Math.sin(a) * r * 0.1); ctx.lineTo(r * 0.02 + Math.cos(a) * r * 0.18, -r * 0.62 + Math.sin(a) * r * 0.18); ctx.stroke(); }
  ctx.restore();
  circlePath(ctx, r * 0.02, -r * 0.62, r * 0.08); ctx.fillStyle = K.trim; ctx.fill(); outline(1);
  // pauldron
  ctx.beginPath(); ctx.ellipse(r * 0.05, -r * 1.02, r * 0.34, r * 0.2, -0.2, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = K.plateL; ctx.fill(); outline(1.6);
  ctx.strokeStyle = K.trim; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(r * 0.05, -r * 1.02, r * 0.28, r * 0.14, -0.2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  // helm: a tall bascinet with a sun crest fanning from the back, a glowing slit
  ctx.save(); ctx.translate(r * 0.12, -r * 1.36);
  const cr = K.crest, a0 = -Math.PI * 0.98, a1 = -Math.PI * 0.28, R0 = r * 0.22, R1 = r * (champ ? 0.62 : 0.5);
  ctx.beginPath(); ctx.arc(-r * 0.02, -r * 0.12, R0, a1, a0, true);   // the fan: a half-sun rising from the back of the helm
  for (let k = 0; k <= cr * 2; k++) { const a = lerp(a0, a1, k / (cr * 2)), rr = k % 2 ? R1 * 0.8 : R1 * 1.08; ctx.lineTo(-r * 0.02 + Math.cos(a) * rr, -r * 0.12 + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = vGrad(-r * 0.12 - R1, -r * 0.12, [[0, '#ffe9a8'], [1, K.trim]]); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#4a3416'; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,80,30,0.5)'; ctx.lineWidth = 1;
  for (let k = 1; k < cr; k++) { const a = lerp(a0, a1, k / cr); ctx.beginPath(); ctx.moveTo(-r * 0.02 + Math.cos(a) * R0, -r * 0.12 + Math.sin(a) * R0); ctx.lineTo(-r * 0.02 + Math.cos(a) * R1 * 0.75, -r * 0.12 + Math.sin(a) * R1 * 0.75); ctx.stroke(); }
  if (champ && !king) {   // a pale halo ring: the oath it keeps
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,226,150,${0.35 + 0.2 * Math.sin(AT * 2)})`; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(-r * 0.12, -r * 0.05, r * 0.62, r * 0.62, 0, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(-r * 0.26, r * 0.2); ctx.lineTo(-r * 0.3, -r * 0.12); ctx.quadraticCurveTo(-r * 0.2, -r * 0.42, r * 0.06, -r * 0.4); ctx.quadraticCurveTo(r * 0.3, -r * 0.3, r * 0.3, r * 0.05); ctx.lineTo(r * 0.22, r * 0.22); ctx.closePath();
  ctx.fillStyle = vGrad(-r * 0.4, r * 0.22, [[0, K.plateL], [1, K.plateD]]); ctx.fill(); outline(1.8);
  ctx.fillStyle = '#16110c'; ctx.fillRect(r * 0.0, -r * 0.08, r * 0.3, r * 0.08);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.16, -r * 0.04, r * 0.3, K.eye, 0.45 + 0.3 * P.glint + 0.3 * P.glow); ctx.restore();
  ctx.fillStyle = `rgb(${K.eye})`; ctx.fillRect(r * 0.04, -r * 0.065, r * 0.22, r * 0.04);
  ctx.restore();
  if (P.dizzy) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = AT * 6 + i * TAU / 3; glow(r * 0.1 + Math.cos(a) * r * 0.4, -r * 1.95 + Math.sin(a) * r * 0.1, 3, '255,230,140', 0.9); } ctx.restore(); }
  // the sword arm
  const sh = [r * 0.12, -r * 0.95], A = r * 0.95, hand = [sh[0] + Math.cos(P.sa) * A * P.reach, sh[1] + Math.sin(P.sa) * A * P.reach], L = r * K.L;
  if (P.smear) smearArc(sh[0], sh[1], A * P.reach + L * 0.85, P.smear[0], P.smear[1], champ ? 13 : 10, '255,226,160', P.smear[2]);
  const behind = Math.cos(P.th) < -0.3 && Math.cos(P.sa) < -0.2;
  if (behind) drawCourtSword(hand[0], hand[1], P.th, L, P.glint, champ);
  limbStroke(ctx, [sh, jointPts(sh, hand, A * 0.52, -1), hand], champ ? 6 : 5, K.plate);
  if (!behind) drawCourtSword(hand[0], hand[1], P.th, L, P.glint, champ);
  circlePath(ctx, hand[0], hand[1], champ ? 3.4 : 2.8); ctx.fillStyle = K.plateL; ctx.fill(); outline(1);
  if (P.streak > 0.02) {
    const tx = hand[0] + Math.cos(P.th) * L, ty = hand[1] + Math.sin(P.th) * L;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,230,170,${0.8 * P.streak})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx - Math.cos(P.th) * L, ty - Math.sin(P.th) * L); ctx.lineTo(tx + r * 0.9 * P.streak, ty); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

// --- Dusk Lancer: lean, a dusk-bronze scale coat, a tall plumed helm, a long spear --------------
function lancerSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t;
  const N = { lean: 0.04, crouch: 0.1, sa: 0.4, th: -0.12, back: 0.55, streak: 0, shake: 0, spin: null, tired: 0 };
  if (st === 'aim') {
    const u = clamp(t / c.aimTime, 0, 1), k = easeOut2(seg(u, 0, 0.5));
    return { ...N, lean: lerp(0.04, 0.28, k), crouch: lerp(0.1, 0.75, k), sa: lerp(0.4, 0.15, k), th: lerp(-0.12, 0.02, k), back: lerp(0.55, 0.95, k), shake: 0.8 * seg(u, 0.75, 1) };
  }
  if (st === 'thrust') { const u = clamp(t / c.thrustTime, 0, 1); return { ...N, lean: 0.45, crouch: 0.4, sa: 0.05, th: 0.0, back: lerp(0.95, -0.2, easeOut2(Math.min(1, u * 2))), streak: 1 - 0.4 * u }; }
  if (st === 'exposed') { const u = clamp(t / c.exposedTime, 0, 1); return { ...N, lean: lerp(0.4, 0.04, easeInOut(u)), crouch: lerp(0.5, 0.1, u), sa: lerp(0.3, 0.4, u), th: lerp(0.35, -0.12, easeInOut(u)), back: lerp(-0.1, 0.55, u), tired: 1 - u }; }
  if (st === 'sweep_w') { const u = clamp(t / c.sweepWindup, 0, 1); return { ...N, lean: -0.15, crouch: 0.5, sa: lerp(0.4, 2.6, easeOut2(u)), th: lerp(-0.12, 3.0, easeOut2(u)), back: 0.4, shake: 0.8 * seg(u, 0.7, 1) }; }
  if (st === 'sweep_r') { const u = clamp(t / c.sweepRecovery, 0, 1); return { ...N, lean: lerp(0.2, 0.04, u), crouch: lerp(0.5, 0.1, u), sa: lerp(-0.4, 0.4, u), th: lerp(-0.5, -0.12, u), spin: u < 0.4 ? 1 - u / 0.4 : null }; }
  if (st === 'stagger') { const u = clamp(t / c.staggerTime, 0, 1); return { ...N, lean: -0.3 * (1 - u), sa: 1.2, th: 1.0, back: 0.4, tired: 1 }; }
  return N;
}
function drawLancerProfile(e) {
  const r = e.r, st = e.state, P = lancerSidePose(e);
  if (st === 'aim' || st === 'thrust') P.th += clamp(Math.atan2(Math.sin(e.dir), Math.abs(Math.cos(e.dir))), -0.9, 0.9) - P.lean;   // the spear points down the lane, whatever the lean
  const S = PROFILE_SCALE.lancer, moving = st === 'move' && Math.hypot(e.vx, e.vy) > 20, w = moving ? e.age * 9 + e.bob : 0;
  const coat = '#a8643c', coatL = '#d98a5a', coatD = '#5a3220', steel = '#c9c2b4';
  ctx.save();
  tremble(P.shake); ctx.scale(S, S); profileShadow(r, 0.95); ctx.scale(facingSign(e.face), 1); hitSquash(e);
  const bob = moving ? -Math.abs(Math.sin(w)) * r * 0.07 : 0, drop = P.crouch * r * 0.2;
  const leg = (ph, col, front) => {
    const hip = [front ? r * 0.06 : -r * 0.1, r * 0.15 + bob + drop];
    const foot = moving ? [Math.sin(ph) * r * 0.4, r * 0.82 - Math.max(0, Math.cos(ph)) * r * 0.14] : [front ? r * (0.5 + P.crouch * 0.3) : -r * (0.45 + P.crouch * 0.25), r * 0.82];
    limbStroke(ctx, [hip, jointPts(hip, foot, r * 0.38, 1), foot], 4.5, col);
    roundRectPath(ctx, foot[0] - r * 0.08, foot[1] - r * 0.08, r * 0.28, r * 0.1, 2); ctx.fillStyle = '#3a2418'; ctx.fill(); outline(1);
  };
  leg(w + Math.PI, coatD, false); leg(w, coat, true);
  ctx.save(); ctx.translate(0, bob + drop); ctx.rotate(P.lean);
  // the spear first when it is held at the back (sweep wind-up), else after the body
  const sh = [r * 0.1, -r * 0.88], hand = [sh[0] + Math.cos(P.sa) * r * 0.75, sh[1] + Math.sin(P.sa) * r * 0.75], L = r * 4.2;
  const spear = () => {
    ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(P.th);
    const b = -L * P.back * 0.45;   // the grip slides along the shaft: drawn back in the aim, forward in the thrust
    ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(b, 0); ctx.lineTo(b + L, 0); ctx.stroke();
    ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = 2.6; ctx.stroke();
    const tx = b + L;
    ctx.beginPath(); ctx.moveTo(tx - 2, -3.5); ctx.lineTo(tx + 16, 0); ctx.lineTo(tx - 2, 3.5); ctx.closePath();
    ctx.fillStyle = vGrad(-4, 4, [[0, '#fbf6ea'], [1, '#8a8274']]); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
    ctx.strokeStyle = COURT_GOLD; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(tx - 4, -4); ctx.lineTo(tx - 4, 4); ctx.stroke();
    ctx.fillStyle = '#c0442e'; ctx.beginPath(); ctx.moveTo(tx - 6, 0); ctx.quadraticCurveTo(tx - 14, 6 + Math.sin(AT * 7) * 2, tx - 22, 9); ctx.lineTo(tx - 8, 2); ctx.closePath(); ctx.fill();   // a pennon
    if (st === 'aim' && e.t > e.def.cfg.aimTime - e.def.cfg.aimLockTime) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(tx + 10, 0, 12, '255,120,110', 0.8); ctx.restore(); }   // locked: the point flashes
    if (P.streak > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,220,170,${0.8 * P.streak})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b, 0); ctx.lineTo(tx + 30 * P.streak, 0); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  };
  if (P.spin !== null) { ctx.save(); ctx.translate(0, -r * 0.6); ctx.scale(1, 0.35); smearArc(0, 0, L * 0.75, -0.3, -0.3 - 4.5 * P.spin, 12, '255,210,160', 0.8 * P.spin); ctx.restore(); }
  if (P.sa > 1.5) spear();
  // far arm
  const shB = [-r * 0.05, -r * 0.82], hb = [hand[0] - Math.cos(P.th) * r * 0.7, hand[1] - Math.sin(P.th) * r * 0.7 + r * 0.05];
  limbStroke(ctx, [shB, jointPts(shB, hb, r * 0.42, -1), hb], 3.8, coatD);
  // scale coat, long at the back
  ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 1.05); ctx.lineTo(r * 0.22, -r * 1.06); ctx.lineTo(r * 0.36, -r * 0.4); ctx.lineTo(r * 0.3, r * 0.38); ctx.lineTo(-r * 0.15, r * 0.45); ctx.lineTo(-r * 0.48 - P.lean * r * 0.3, r * 0.55); ctx.lineTo(-r * 0.42, -r * 0.4); ctx.closePath();
  ctx.fillStyle = vGrad(-r * 1.05, r * 0.5, [[0, coatL], [0.55, coat], [1, coatD]]); ctx.fill(); outline(2);
  ctx.strokeStyle = 'rgba(60,30,18,0.45)'; ctx.lineWidth = 1;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-r * 0.22 + i * r * 0.2 + (j % 2) * r * 0.1, -r * 0.75 + j * r * 0.26, r * 0.1, 0.2, Math.PI - 0.2); ctx.stroke(); }   // scales
  ctx.strokeStyle = COURT_GOLD; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.1); ctx.lineTo(r * 0.33, -r * 0.12); ctx.stroke();
  // helm: tall and narrow, a crimson plume trailing far behind
  ctx.save(); ctx.translate(r * 0.08, -r * 1.32);
  const pl = Math.sin(e.age * 4 + e.bob) * r * 0.06 - P.lean * r * 0.4 - (moving ? r * 0.15 : 0);
  ctx.beginPath(); ctx.moveTo(-r * 0.05, -r * 0.5); ctx.quadraticCurveTo(-r * 0.6 + pl, -r * 0.62, -r * 1.05 + pl * 1.5, -r * 0.05);
  ctx.quadraticCurveTo(-r * 0.6 + pl, -r * 0.32, -r * 0.08, -r * 0.3); ctx.closePath(); ctx.fillStyle = vGrad(-r * 0.6, 0, [[0, '#d0503a'], [1, '#7a1e14']]); ctx.fill(); outline(1.4);
  ctx.beginPath(); ctx.moveTo(-r * 0.24, r * 0.22); ctx.lineTo(-r * 0.26, -r * 0.2); ctx.quadraticCurveTo(-r * 0.12, -r * 0.62, r * 0.04, -r * 0.6); ctx.quadraticCurveTo(r * 0.26, -r * 0.3, r * 0.26, r * 0.04); ctx.lineTo(r * 0.16, r * 0.2); ctx.closePath();
  ctx.fillStyle = vGrad(-r * 0.6, r * 0.2, [[0, '#e8dcc4'], [1, '#6e6352']]); ctx.fill(); outline(1.6);
  ctx.fillStyle = '#16110c'; ctx.fillRect(r * 0.02, -r * 0.1, r * 0.24, r * 0.1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.15, -r * 0.05, r * 0.28, '255,170,110', 0.5 + (st === 'aim' ? 0.4 : 0)); ctx.restore();
  ctx.restore();
  if (P.tired > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const ph = (AT * 1.5 + i * 0.5) % 1; ctx.fillStyle = `rgba(230,220,210,${0.35 * (1 - ph) * P.tired})`; ctx.fillRect(r * 0.35 + ph * r * 0.3, -r * 1.35 - ph * r * 0.4, 2.5, 2.5); } ctx.restore(); }   // breath: the punish window
  if (P.sa <= 1.5) spear();
  limbStroke(ctx, [sh, jointPts(sh, hand, r * 0.42, -1), hand], 4.2, coat);
  circlePath(ctx, hand[0], hand[1], 2.6); ctx.fillStyle = '#e8dcc4'; ctx.fill(); outline(1);
  ctx.restore();
  ctx.restore();
}

// --- Crescent Adept: a hooded figure in moon-silver, a white mask, a crescent of light in hand ----
function adeptSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t, out = G.projectiles && G.projectiles.some(pr => pr.kind === 'crescent' && pr.owner === e.id);
  const N = { lean: 0.05, sa: 0.9, reach: 0.8, hold: out ? 0 : 1, glow: 0.3, shake: 0, float: 1 };
  if (st === 'aim') { const u = clamp(t / c.castTime, 0, 1), k = easeOut2(seg(u, 0, 0.6)); return { ...N, lean: lerp(0.05, -0.2, k), sa: lerp(0.9, -2.3, k), reach: lerp(0.8, 1.0, k), hold: 1, glow: 0.3 + 0.7 * u, shake: 0.6 * seg(u, 0.75, 1) }; }
  if (st === 'recover') { const u = clamp(t / 0.45, 0, 1); return { ...N, lean: lerp(0.3, 0.05, u), sa: lerp(0.2, 0.9, easeInOut(u)), reach: 1, hold: 0, glow: 0.1 }; }
  if (st === 'stagger') return { ...N, lean: -0.3, sa: 1.6, hold: N.hold, glow: 0.1 };
  return N;
}
function drawAdeptProfile(e) {
  const r = e.r, st = e.state, P = adeptSidePose(e), S = PROFILE_SCALE.adept;
  const robe = '#8e9ad8', robeL = '#c8d2ff', robeD = '#3c4278';
  ctx.save();
  tremble(P.shake); ctx.scale(S, S); profileShadow(r, 0.9); ctx.scale(facingSign(e.face), 1); hitSquash(e);
  const fl = Math.sin(e.age * 2.2 + e.bob) * r * 0.06;   // it glides: the hem never quite touches the floor
  ctx.save(); ctx.translate(0, fl); ctx.rotate(P.lean);
  // robe: a long bell, hem rippling behind
  const rip = Math.sin(e.age * 5 + e.bob) * r * 0.06, back = -Math.hypot(e.vx, e.vy) / 120 * r * 0.25;
  ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 1.25); ctx.quadraticCurveTo(r * 0.32, -r * 1.2, r * 0.36, -r * 0.4);
  ctx.quadraticCurveTo(r * 0.42, r * 0.3, r * 0.4, r * 0.66);
  for (let i = 0; i < 5; i++) ctx.lineTo(r * (0.4 - i * 0.22) + back * (i / 4), r * (0.66 + (i % 2 ? 0.07 : 0)) + rip * (i % 2 ? 1 : -1));
  ctx.quadraticCurveTo(-r * 0.62 + back, -r * 0.2, -r * 0.2, -r * 1.25); ctx.closePath();
  ctx.fillStyle = vGrad(-r * 1.25, r * 0.7, [[0, robeL], [0.45, robe], [1, robeD]]); ctx.fill(); outline(2);
  ctx.strokeStyle = 'rgba(220,230,255,0.5)'; ctx.lineWidth = 1.4;   // silver hem and a crescent stitched on the back
  ctx.beginPath(); ctx.moveTo(-r * 0.62 + back, r * 0.66); ctx.lineTo(r * 0.4, r * 0.62); ctx.stroke();
  ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.35, r * 0.18, -1.9, 1.9); ctx.stroke();
  // hood and mask
  ctx.save(); ctx.translate(r * 0.06, -r * 1.42);
  ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.3); ctx.quadraticCurveTo(-r * 0.48, -r * 0.3, -r * 0.05, -r * 0.42); ctx.quadraticCurveTo(r * 0.3, -r * 0.38, r * 0.36, r * 0.0); ctx.quadraticCurveTo(r * 0.32, r * 0.3, r * 0.1, r * 0.34); ctx.closePath();
  ctx.fillStyle = vGrad(-r * 0.42, r * 0.34, [[0, robeL], [1, robeD]]); ctx.fill(); outline(1.8);
  ctx.beginPath(); ctx.ellipse(r * 0.17, r * 0.0, r * 0.14, r * 0.22, 0.1, 0, TAU); ctx.fillStyle = '#ecebf4'; ctx.fill(); outline(1.2);   // the mask
  ctx.fillStyle = '#20223a'; ctx.beginPath(); ctx.ellipse(r * 0.23, -r * 0.04, r * 0.035, r * 0.06, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.23, -r * 0.04, r * 0.2, '170,190,255', 0.4 + 0.4 * P.glow); ctx.restore();
  ctx.restore();
  // the arm and the crescent it holds (gone while the crescent flies)
  const sh = [r * 0.1, -r * 0.95], hand = [sh[0] + Math.cos(P.sa) * r * 0.8 * P.reach, sh[1] + Math.sin(P.sa) * r * 0.8 * P.reach];
  limbStroke(ctx, [sh, jointPts(sh, hand, r * 0.42, -1), hand], 4, robe);
  if (P.hold > 0.5) {
    const cx = hand[0] + Math.cos(P.sa) * r * 0.45, cy = hand[1] + Math.sin(P.sa) * r * 0.45;
    drawCrescentShape(cx, cy, r * 0.8, -0.6 + AT * (st === 'aim' ? 3 : 0.6), P.glow);
    if (st === 'aim') markMuzzle(e, cx, cy);
  }
  circlePath(ctx, hand[0], hand[1], 2.6); ctx.fillStyle = '#ecebf4'; ctx.fill(); outline(1);
  ctx.restore();
  ctx.restore();
}
// A crescent of moonlight: two arcs, a cold glow. Used in the hand, in flight and in the Codex.
function drawCrescentShape(x, y, R, rot, glowK = 0.5) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, R * 2.2, '160,185,255', 0.25 + 0.35 * glowK); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, R, -1.25, 1.25); ctx.arc(-R * 0.45, 0, R * 0.78, 1.0, -1.0, true); ctx.closePath();
  ctx.fillStyle = vGrad(-R, R, [[0, '#ffffff'], [0.5, '#dfe6ff'], [1, '#9aa8e8']]); ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.restore();
}

// --- floor telegraphs (called first in drawGroundTelegraphs) --------------------------------------
function laneTele(x, y, dir, len, hw, k, fade, locked) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(dir);
  roundRectPath(ctx, -hw * 0.5, -hw, len + hw * 0.5, hw * 2, hw);
  ctx.fillStyle = `rgba(255,45,85,${(0.08 + 0.14 * k) * fade})`; ctx.fill();
  ctx.strokeStyle = locked ? `rgba(255,200,210,${0.9 * fade})` : `rgba(255,60,95,${(0.45 + 0.5 * k) * fade})`; ctx.lineWidth = locked ? 2.6 : 2; ctx.stroke();
  if (k < 1) { roundRectPath(ctx, -hw * 0.5, -hw * 0.7, Math.max(hw * 1.4, (len + hw * 0.5) * k), hw * 1.4, hw * 0.7); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill(); }
  ctx.strokeStyle = `rgba(255,120,140,${0.5 * fade})`; ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) { const cx = len * i / 5; ctx.beginPath(); ctx.moveTo(cx - 6, -7); ctx.lineTo(cx, 0); ctx.lineTo(cx - 6, 7); ctx.stroke(); }
  ctx.restore();
}
function arcTele(x, y, dir, R, half, k) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, dir - half, dir + half); ctx.closePath();
  ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.14 * k})`; ctx.fill();
  ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R * k, dir - half, dir + half); ctx.closePath(); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
  depthRim(x, y, R, dir - half, dir + half, '255,60,95', k);
}
function drawCourtTelegraph(e, alpha) {
  if (!ENEMY_DEFS[e.type] || !(e.type in KNIGHT_LOOK || e.type === 'lancer')) return false;
  const c = e.def.cfg, x = ix(e, alpha), y = iy(e, alpha), st = e.state, hr = CONFIG.player.hurtRadius;
  if (e.type === 'lancer') {
    if (st === 'aim' || st === 'thrust') {
      const k = st === 'aim' ? clamp(e.t / c.aimTime, 0, 1) : 1, fade = st === 'aim' ? 1 : Math.max(0, 1 - e.t / c.thrustTime);
      laneTele(st === 'aim' ? x : e.zx, st === 'aim' ? y : e.zy, e.dir, e.thrustMax || c.thrustDist, e.r + c.width / 2, k, fade, st === 'aim' && e.t >= c.aimTime - c.aimLockTime);
    } else if (st === 'sweep_w') {
      const k = clamp(e.t / c.sweepWindup, 0, 1);
      circlePath(ctx, x, y, c.sweepRadius); ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.12 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.2; ctx.stroke();
      circlePath(ctx, x, y, c.sweepRadius * k); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
      depthCircle(x, y, c.sweepRadius, '255,60,95', k);
    }
    return true;
  }
  // Oathknight / Champion
  if (st === 'guard') {   // the guarded side, gold: a hit from here is parried
    const up = clamp(e.t / c.guardRaise, 0, 1), on = e.t >= c.guardRaise, g = c.guardDeg * Math.PI / 180;
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, e.r + 16, e.face - g * up, e.face + g * up);
    ctx.strokeStyle = on ? `rgba(255,226,150,${0.55 + 0.25 * Math.sin(AT * 10)})` : `rgba(255,226,150,${0.3 * up})`; ctx.lineWidth = on ? 4 : 2.5; ctx.stroke();
    ctx.restore();
    if (on) depthRim(x, y, e.r + 16, e.face - g, e.face + g, '255,226,150', 0.5, false);
  }
  if (st === 'cut_w') {
    const cut = c.cuts[e.cut] || c.cuts[0], k = clamp(e.t / cut.windup, 0, 1), over = e.type === 'champion' && e.cut === c.cuts.length - 1;
    if (over) {
      const O = c.overhead, fx = x + Math.cos(e.dir) * (e.r + O.radius * 0.6), fy = y + Math.sin(e.dir) * (e.r + O.radius * 0.6);
      laneTele(x, y, e.dir, e.r + O.waveLen, O.waveWidth / 2 + 4, k, 1, false);
      circlePath(ctx, fx, fy, O.radius); ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.14 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.4; ctx.stroke();
      circlePath(ctx, fx, fy, O.radius * k); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
      depthCircle(fx, fy, O.radius, '255,60,95', k);
    } else arcTele(x, y, e.dir, e.r + c.reach, c.arcDeg * Math.PI / 360, k);
  }
  if (st === 'cut') {   // a quick afterimage of the arc that just struck
    const cut = c.cuts[e.cut] || c.cuts[0], f = Math.max(0, 1 - e.t / cut.active);
    if (!(e.type === 'champion' && e.cut === c.cuts.length - 1)) { ctx.save(); ctx.globalAlpha *= f; arcTele(e.zx, e.zy, e.dir, e.r + c.reach, c.arcDeg * Math.PI / 360, 1); ctx.restore(); }
  }
  if (st === 'riposte_w' || st === 'riposte') {
    const k = st === 'riposte_w' ? clamp(e.t / c.riposteWindup, 0, 1) : 1, fade = st === 'riposte_w' ? 1 : Math.max(0, 1 - e.t / c.riposteTime);
    laneTele(e.zx, e.zy, e.dir, c.riposteDist + e.r, e.r + 8, k, fade, st === 'riposte_w' && e.t > c.riposteWindup - 0.12);
  }
  if (st === 'lunge_w' || st === 'lunge') {
    const L = c.lunge, k = st === 'lunge_w' ? clamp(e.t / L.windup, 0, 1) : 1, fade = st === 'lunge_w' ? 1 : Math.max(0, 1 - e.t / L.time);
    laneTele(e.zx, e.zy, e.dir, (e.lungeMax || L.dist) + e.r, e.r + L.width / 2, k, fade, st === 'lunge_w' && e.t >= L.windup - L.lockTime);
  }
  return true;
}
// The crescent's path while the Adept aims: out along the line to the turn, back to the hand.
function drawCourtLines(alpha) {
  for (const e of G.enemies) {
    if (e.type !== 'adept' || e.state !== 'aim') continue;
    const c = e.def.cfg, k = clamp(e.t / c.castTime, 0, 1), locked = e.t >= c.castTime - c.castLockTime;
    const x = ix(e, alpha), y = iy(e, alpha), ca = Math.cos(e.aimDir), sa = Math.sin(e.aimDir);
    const len = crescentLength(e, c, e.aimDir), ox = x + ca * (e.r + 6), oy = y + sa * (e.r + 6), ex = ox + ca * len, ey = oy + sa * len;
    ctx.save(); ctx.lineCap = 'round';
    const hw = c.hitRadius + 4;
    ctx.translate(ox, oy); ctx.rotate(e.aimDir);
    roundRectPath(ctx, 0, -hw, len, hw * 2, hw);
    ctx.fillStyle = `rgba(255,45,85,${0.05 + 0.1 * k})`; ctx.fill();
    if (!locked) { ctx.setLineDash([12, 9]); ctx.lineDashOffset = -AT * 80; ctx.strokeStyle = `rgba(255,61,110,${0.3 + 0.5 * k})`; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
    else { ctx.strokeStyle = 'rgba(255,200,215,0.9)'; ctx.lineWidth = 2.4; ctx.stroke(); }
    ctx.strokeStyle = `rgba(200,215,255,${0.35 + 0.45 * k})`; ctx.lineWidth = 2;   // chevrons pointing back: it returns
    for (let i = 1; i <= 3; i++) { const cx = len * i / 4; ctx.beginPath(); ctx.moveTo(cx + 6, -6); ctx.lineTo(cx, 0); ctx.lineTo(cx + 6, 6); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.4 * k; drawCrescentShape(ex, ey - 22, c.visualRadius * 0.8, AT * 2, 0.3); ctx.restore();   // where it turns
  }
}
// The crescent in flight: spinning, a cold trail; in side view it flies at chest height with a shadow.
function drawCrescentShot(pr, alpha) {
  const x = ix(pr, alpha), y = iy(pr, alpha), h = -24;
  ctx.save();
  { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 8, pr.vr * 0.9, pr.vr * 0.3, 0, 0, TAU); ctx.fill(); }
  const sp = Math.hypot(pr.vx, pr.vy) || 1, ux = pr.vx / sp, uy = pr.vy / sp;
  ctx.globalCompositeOperation = 'lighter';
  const tg = ctx.createLinearGradient(x, y + h, x - ux * 60, y + h - uy * 60);
  tg.addColorStop(0, 'rgba(190,205,255,0.5)'); tg.addColorStop(1, 'rgba(190,205,255,0)');
  ctx.strokeStyle = tg; ctx.lineWidth = pr.vr * 0.9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x - ux * 60, y + h - uy * 60); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  drawCrescentShape(x, y + h, pr.vr, pr.spin, 0.8);
  ctx.restore();
}

Object.assign(PROFILE_ART, { oathknight: drawKnightProfile, champion: drawKnightProfile, lancer: drawLancerProfile, adept: drawAdeptProfile });
