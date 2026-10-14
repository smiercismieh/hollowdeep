// =====================================================================================
// §16m SIDE-VIEW ART, the rest of the crypt (0.86): Bonecaller, Swarmer, Hexer. Same frame
// and rules as 16l (pure poses from state + e.t, wind-ups that keep building, smears,
// follow-through). Identity colours go through pc() so the biome variants recolour them.
// =====================================================================================

// --- BONECALLER: robed skeletal archer with a bone bow. The bow tilts toward where the shot
// will go (up / down on the map), the string comes back over the aim and snaps on release.
function bonecallerSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t;
  const P = { draw: 0, lean: 0, bowUp: 0, arrow: 0, twang: 0, shake: 0, kick: 0, low: 0 };
  if (st === 'aim') {
    const u = clamp(t / c.aimTime, 0, 1), lockAt = 1 - c.aimLockTime / c.aimTime;
    P.draw = easeOut2(seg(u, 0, lockAt)) + 0.08 * seg(u, lockAt, 1); P.arrow = 1; P.lean = -0.08 * P.draw; P.shake = 1.1 * seg(u, lockAt, 1);
  } else if (st === 'recover') {
    const u = clamp(t / c.recover, 0, 1); P.twang = 1 - u; P.kick = Math.sin(Math.min(1, t / 0.08) * Math.PI) * (1 - u); P.lean = 0.06 * (1 - u);
  } else if (st === 'stagger') { const u = clamp(t / c.staggerTime, 0, 1); P.lean = lerp(-0.3, 0, easeOut2(u)); P.low = 1 - u; }
  return P;
}
function drawBonecallerProfile(e) {
  const r = e.r, st = e.state, P = bonecallerSidePose(e), fx = facingSign(st === 'aim' ? e.aimDir : e.face);
  const moving = st === 'move' && Math.hypot(e.vx, e.vy) > 8, w = moving ? e.age * 9 + e.bob : 0;
  const robe = pc('#7148ae'), robeD = pc('#1f0e38'), robeM = pc('#4a2a78'), robeL = pc('#cfb0f7'), hoodC = pc('#6a43a6'), voidC = pc('#170a2b');
  const bone = pc('#ece0c8'), boneL = pc('#fbf3e3'), boneD = pc('#a8977c'), bowC = pc('#eadbb6'), pink = pc('#c4507a');
  const aiming = st === 'aim';
  ctx.save();
  if (aiming) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.8 * fx, -r * 0.7, r * 2.4, '255,61,110', 0.32 * P.draw); ctx.restore(); }
  tremble(P.shake);
  profileShadow(r, 1.0);
  ctx.scale(fx, 1);
  hitSquash(e);
  const bob = moving ? -Math.abs(Math.sin(w)) * r * 0.06 : 0;
  ctx.translate(0, bob);
  // bony feet with claws under the hem
  for (const [ph, col] of [[w + Math.PI, boneD], [w, bone]]) {
    const fxp = moving ? Math.sin(ph) * r * 0.32 : (col === bone ? r * 0.22 : -r * 0.18);
    ctx.beginPath(); ctx.moveTo(fxp - r * 0.1, r * 0.8); ctx.lineTo(fxp + r * 0.25, r * 0.8); ctx.lineTo(fxp + r * 0.32, r * 0.74); ctx.lineTo(fxp - r * 0.05, r * 0.66); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); outline(1.2);
  }
  // the whole body hunches forward from the hips
  const hip = [-r * 0.1, r * 0.35];
  const stoop = 0.06;   // 0.88: upright, an archer's stance (was a 0.32 rad hunch)
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(stoop + P.lean); ctx.translate(-hip[0], -hip[1]);
  // quiver slung across the back, arrows with pink fletching
  ctx.save(); ctx.translate(-r * 0.5, -r * 0.55); ctx.rotate(-0.7);
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(i * r * 0.08, -r * 0.3); ctx.lineTo(i * r * 0.1, -r * 0.75); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2.8; ctx.stroke(); ctx.strokeStyle = bone; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i * r * 0.1, -r * 0.75); ctx.lineTo(i * r * 0.1 - r * 0.07, -r * 0.92); ctx.lineTo(i * r * 0.1 + r * 0.07, -r * 0.92); ctx.closePath(); ctx.fillStyle = pink; ctx.fill();
  }
  roundRectPath(ctx, -r * 0.17, -r * 0.35, r * 0.34, r * 0.85, r * 0.08); ctx.fillStyle = pc('#5c3a27'); ctx.fill(); outline(1.3);
  ctx.restore();
  // the far arm draws the string (rotated with the bow elevation)
  const sh = [r * 0.2, -r * 0.85];
  // 0.90.1: the bow points straight at where the shot meets the target (the aim line runs from the
  // arrow tip in a straight line), solved for the arrow line passing h below the shoulder
  let el = Math.sin(e.aimDir) * 0.2 - P.kick * 0.25 + P.low * 0.7 - (stoop + P.lean);   // cancel the body tilt: the bow stays level
  if (aiming || st === 'recover') {
    const sc = ART_SCALE.bonecaller || 1, dp = aimMergeDist(e, e.aimDir) + e.r + 6;
    const tx = Math.abs(Math.cos(e.aimDir)) * dp / sc, ty = (Math.sin(e.aimDir) * dp + SHOT_FLY) / sc;
    const sx = r * 0.2, sy = -r * 0.85, h = r * 0.23, D = Math.max(h * 1.5, Math.hypot(tx - sx, ty - sy));
    const aimEl = clamp(Math.atan2(ty - sy, tx - sx) - Math.asin(h / D), -1.45, 1.45);
    const k = aiming ? 1 : 1 - easeInOut(clamp(e.t / e.def.cfg.recover, 0, 1));
    el = lerp(el + (stoop + P.lean), aimEl - P.kick * 0.25, k) - (stoop + P.lean);   // recover: eases back from the aimed angle, kick included
  }
  const ce = Math.cos(el), se = Math.sin(el);
  const rot = (x, y) => [sh[0] + (x - sh[0]) * ce - (y - sh[1]) * se, sh[1] + (x - sh[0]) * se + (y - sh[1]) * ce];
  const grip0 = [r * 1.2, -r * 0.62], bh = r * 1.0, g = rot(grip0[0], grip0[1]);
  const tipT = rot(grip0[0] - r * 0.42, grip0[1] - bh), tipB = rot(grip0[0] - r * 0.42, grip0[1] + bh);
  const pull = r * (0.14 + 0.7 * P.draw), nock = rot(grip0[0] - r * 0.44 - pull, grip0[1]);
  const vib = P.twang * Math.sin(e.t * 90) * r * 0.08;
  // robe: dark, long at the back, the hem torn into points
  const hem = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8, x = lerp(r * 0.5, -r * 0.85, u), y = r * (0.62 + 0.18 * u) + (i % 2 ? -r * 0.18 : 0) + Math.sin(AT * 5 + i * 1.3 + e.bob) * r * 0.04; hem.push([x, y]); }
  ctx.beginPath(); ctx.moveTo(-r * 0.35, -r * 1.05); ctx.quadraticCurveTo(r * 0.3, -r * 1.12, r * 0.45, -r * 0.45);
  for (const [x, y] of hem) ctx.lineTo(x, y);
  ctx.quadraticCurveTo(-r * 0.75, -r * 0.3, -r * 0.35, -r * 1.05); ctx.closePath();
  ctx.fillStyle = vGrad(-r * 1.1, r * 0.8, [[0, robeL], [0.18, robe], [0.6, robeM], [1, robeD]]); ctx.fill(); outline(2);
  ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(226,196,120,0.5)'; ctx.lineWidth = 1.1;   // faint gold thread, like the top view
  ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.9); ctx.quadraticCurveTo(r * 0.38, -r * 0.2, r * 0.38, r * 0.55); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 3; i++) {   // pink tatters hanging from the back hem
    const x0 = -r * (0.3 + i * 0.22), y0 = r * (0.62 + i * 0.05), sw2 = Math.sin(AT * 4 + i * 1.7 + e.bob) * r * 0.06;
    ribbonPath(ctx, [[x0, y0], [x0 - r * 0.05 + sw2, y0 + r * 0.14], [x0 - r * 0.1 + sw2 * 1.5, y0 + r * 0.26]], r * 0.12, r * 0.02); ctx.fillStyle = pink; ctx.fill(); outline(0.8);
  }
  muscleLimb([sh[0] - r * 0.12, sh[1] + r * 0.05], nock, r * 0.48, -1, r * 0.2, r * 0.14, r * 0.1, boneD, 1.2);   // bony arm
  // the bow: a big bone arc with knuckled tips and grip, string tip-nock-tip
  ctx.beginPath(); ctx.moveTo(tipT[0], tipT[1]); ctx.lineTo(nock[0] + vib, nock[1]); ctx.lineTo(tipB[0], tipB[1]); ctx.strokeStyle = 'rgba(255,240,225,0.9)'; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.save(); ctx.translate(g[0], g[1]); ctx.rotate(el);
  ctx.beginPath(); ctx.moveTo(-r * 0.42, -bh); ctx.quadraticCurveTo(r * 0.28, -bh * 0.55, 0, 0); ctx.quadraticCurveTo(r * 0.28, bh * 0.55, -r * 0.42, bh);
  ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 5.4; ctx.stroke(); ctx.strokeStyle = bowC; ctx.lineWidth = 3; ctx.stroke();
  for (const [x, y] of [[-r * 0.42, -bh], [-r * 0.42, bh], [r * 0.02, 0]]) { circlePath(ctx, x, y, r * 0.13); ctx.fillStyle = boneL; ctx.fill(); outline(1); }
  ctx.restore();
  if (P.arrow) {   // the marrow bolt
    const tip = rot(grip0[0] + r * 0.35, grip0[1]);
    ctx.beginPath(); ctx.moveTo(nock[0], nock[1]); ctx.lineTo(tip[0], tip[1]); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3.2; ctx.stroke(); ctx.strokeStyle = bone; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(tip[0], tip[1], r * (0.5 + 0.5 * P.draw), '255,60,110', 0.45 + 0.5 * P.draw); ctx.restore();
    markMuzzle(e, tip[0] + Math.cos(el) * r * 0.22, tip[1] + Math.sin(el) * r * 0.22);   // the shot leaves from here
    ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(el); ctx.beginPath(); ctx.moveTo(r * 0.22, 0); ctx.lineTo(-r * 0.05, -r * 0.13); ctx.lineTo(-r * 0.05, r * 0.13); ctx.closePath(); ctx.fillStyle = pc('#ff7a9c'); ctx.fill(); outline(1); ctx.restore();
  }
  // ram-horn pauldron: three bone ribs curling over the shoulder
  for (let i = 0; i < 3; i++) {
    const cx = sh[0] - r * 0.12 - i * r * 0.14, cy = sh[1] - r * 0.02;
    ctx.beginPath(); ctx.arc(cx, cy, r * (0.38 - i * 0.03), Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4.4; ctx.stroke(); ctx.strokeStyle = i === 0 ? boneL : bone; ctx.lineWidth = 2.6; ctx.stroke();
  }
  // the hood: a tall cowl whose opening follows its own edge; inside, darkness, two burning
  // sockets and only the jaw of the skull catching the light (no pasted-on face)
  ctx.save(); ctx.translate(r * 0.22, -r * 1.3); ctx.rotate(clamp(el + stoop + P.lean, -1.2, 1.2) * 0.3 - 0.08);   // the head looks along the bow
  const hoodP = [[-r * 0.5, r * 0.3], [-r * 0.46, -r * 0.2], [-r * 0.18, -r * 0.55], [r * 0.25, -r * 0.6], [r * 0.5, -r * 0.3], [r * 0.6, r * 0.1], [r * 0.45, r * 0.38], [-r * 0.1, r * 0.42]];
  smoothShape(ctx, hoodP);
  ctx.fillStyle = vGrad(-r * 0.6, r * 0.42, [[0, robeL], [0.35, hoodC], [1, voidC]]); ctx.fill(); outline(1.8);
  // the opening: a cut into the front of the hood, its rim lit
  const opening = [[r * 0.08, -r * 0.3], [r * 0.38, -r * 0.36], [r * 0.56, -r * 0.08], [r * 0.52, r * 0.24], [r * 0.3, r * 0.36], [r * 0.08, r * 0.22], [r * 0.0, -r * 0.02]];
  smoothShape(ctx, opening);
  const og = ctx.createRadialGradient(r * 0.34, -r * 0.02, r * 0.05, r * 0.3, r * 0.02, r * 0.45);
  og.addColorStop(0, '#05020a'); og.addColorStop(0.7, voidC); og.addColorStop(1, hoodC); ctx.fillStyle = og; ctx.fill();
  ctx.save(); smoothShape(ctx, opening); ctx.clip();
  ctx.beginPath(); ctx.ellipse(r * 0.36, r * 0.3, r * 0.2, r * 0.09, 0, Math.PI, TAU); ctx.fillStyle = 'rgba(200,184,160,0.75)'; ctx.fill();   // the jaw in the hood's shadow
  ctx.strokeStyle = 'rgba(10,4,12,0.85)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(r * (0.24 + i * 0.07), r * 0.23); ctx.lineTo(r * (0.24 + i * 0.07), r * 0.3); } ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(r * 0.08, -r * 0.3); ctx.quadraticCurveTo(r * 0.44, -r * 0.44, r * 0.56, -r * 0.08); ctx.strokeStyle = robeL; ctx.lineWidth = 1.3; ctx.stroke();   // lit hood rim
  const eyeC = aiming ? '255,60,110' : '170,110,240', eyeA = aiming ? 0.75 + 0.25 * P.draw : 0.6;
  for (const [x, s] of [[r * 0.42, 1], [r * 0.24, 0.75]]) {   // narrow, slanted sockets
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, -r * 0.02, r * 0.38 * s, eyeC, eyeA * s); ctx.restore();
    ctx.save(); ctx.translate(x, -r * 0.02); ctx.rotate(-0.25);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.065 * s, r * 0.035 * s, 0, 0, TAU); ctx.fillStyle = aiming ? '#ffb0c8' : '#e2ccff'; ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // the bow arm: a bone forearm out of the sleeve to the grip
  const elb = [lerp(sh[0], g[0], 0.45), lerp(sh[1], g[1], 0.45) + r * 0.1];
  taperPath([[sh[0], sh[1] + r * 0.05], [lerp(sh[0], elb[0], 0.5), lerp(sh[1], elb[1], 0.5) + r * 0.05], elb], u => r * (0.34 - 0.08 * u)); ctx.fillStyle = robeM; ctx.fill(); outline(1.4);   // sleeve
  limbStroke(ctx, [elb, g], 1.5, boneD);
  profileTrim(FOE_SKIN && FOE_SKIN.trim, [[-r * 0.2, -r * 1.0], [-r * 0.5, -r * 0.4]], r, e.id);
  ctx.restore();
  ctx.restore();
}

// --- SWARMER: a low beetle on long, spidery legs (as in the top view): wide stance, knees
// above the body, two red eyes. It crouches flat, springs in an arc with wings blurring,
// and lands splayed.
function drawSwarmerProfile(e) {
  const c = e.def.cfg, r = e.r, st = e.state;
  const shellL = pc('#fff2a8'), shell = pc('#c9a22a'), shellD = pc('#3e2f0a'), thx = pc('#ffeb8a'), thxD = pc('#6a5010'), headC = pc('#4e3a0e'), mand = pc('#7a5a16'), legC = pc('#1e1606');
  const k = st === 'crouch' ? clamp(e.t / c.crouch, 0, 1) : 0, fly = st === 'pounce' ? clamp(e.t / c.pounceTime, 0, 1) : 0;
  const land = st === 'recover' ? clamp(e.t / c.recovery, 0, 1) : 1;
  const sp = Math.hypot(e.vx, e.vy), run = st === 'chase', g = e.age * (run && sp > 20 ? 30 : 5) + e.bob;
  const dir = st === 'crouch' || st === 'pounce' ? e.dir : e.face;
  ctx.save();
  if (k > 0 || st === 'pounce') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, r * 0.2, r * 2.8, '255,45,85', 0.45 * (st === 'pounce' ? 1 : k)); ctx.restore(); }
  if (st === 'crouch') tremble(k * 1.2);
  profileShadow(r, 1.6);
  ctx.scale(facingSign(dir), 1);
  hitSquash(e);
  const lift = Math.sin(fly * Math.PI) * r * 1.4;
  const bodyY = r * 0.08 + k * r * 0.3 - lift + (1 - land) * r * 0.15;   // carried low between the legs
  const tilt = st === 'crouch' ? -0.12 * k : st === 'pounce' ? lerp(-0.25, 0.3, fly) : 0;
  // legs: six, long and thin, knees up above the body like a spider's
  const legs = (far) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const hx = r * (0.25 - i * 0.3), hy = bodyY + r * 0.05, out = (1 - i) * 0.95 + (far ? 0.15 : -0.1);   // front leg reaches forward, back leg back
      const ph = g + i * 2.1 + (far ? Math.PI : 0), sw = (run ? Math.sin(ph) * 0.3 : 0);
      let foot, knee;
      if (st === 'pounce') {   // legs swept back and forward, off the floor
        foot = [hx + r * (i === 0 ? 1.3 : i === 1 ? -0.3 : -1.5), hy + r * 0.55];
        knee = [lerp(hx, foot[0], 0.5) + r * 0.1, hy - r * 0.35];
      } else {
        const spread = 1 + (1 - land) * 0.35 + k * 0.15;
        foot = [hx + r * (out + sw) * 1.25 * spread, r * 0.8 - (run ? Math.max(0, Math.cos(ph)) * r * 0.22 : 0)];
        knee = [lerp(hx, foot[0], 0.38), bodyY - r * (0.95 - 0.35 * k)];   // knees up above the shell, spider-like
      }
      ctx.moveTo(hx, hy); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(foot[0], foot[1]);
    }
    ctx.strokeStyle = far ? 'rgba(30,22,6,0.75)' : legC; ctx.lineWidth = far ? 1.4 : 1.8; ctx.stroke();
  };
  legs(true);
  ctx.save(); ctx.translate(0, bodyY); ctx.rotate(tilt);
  if (st === 'pounce') {   // wings flicker out
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.25 * Math.sin(AT * 80);
    for (const s of [0, 1]) { ctx.beginPath(); ctx.ellipse(-r * 0.5, -r * (0.45 + s * 0.2), r * 1.0, r * 0.32, -0.35 - s * 0.3, 0, TAU); ctx.fillStyle = pc('#fff7d8'); ctx.fill(); }
    ctx.restore();
  }
  // abdomen: a wide, flat shell with segment stripes and a gloss
  const sq = 1 - k * 0.12;
  ctx.beginPath(); ctx.ellipse(-r * 0.5, 0, r * 0.82, r * 0.55 * sq, 0.06, 0, TAU);
  ctx.fillStyle = vGrad(-r * 0.45, r * 0.4, [[0, shellL], [0.4, shell], [1, shellD]]); ctx.fill(); outline(1.6);
  ctx.strokeStyle = 'rgba(50,34,6,0.65)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(-r * (0.62 + i * 0.4), 0, r * 0.14, r * (0.38 - i * 0.08) * sq, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-r * 0.6, -r * 0.24 * sq, r * 0.38, r * 0.08, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,240,0.5)'; ctx.fill();
  // thorax
  ctx.beginPath(); ctx.ellipse(r * 0.18, -r * 0.02, r * 0.42, r * 0.34 * sq, 0, 0, TAU);
  ctx.fillStyle = vGrad(-r * 0.35, r * 0.3, [[0, thx], [1, thxD]]); ctx.fill(); outline(1.4);
  // head: mandibles like pincers, curling antennae, two red eyes
  const open = 0.15 + k * 0.35 + (st === 'pounce' ? 0.3 : 0);
  ctx.save(); ctx.translate(r * 0.68, r * 0.0);
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 0.2); ctx.quadraticCurveTo(r * 0.7, -r * (0.9 + 0.1 * s), r * 1.05, -r * (0.55 - 0.15 * s) + Math.sin(e.age * 9 + s) * r * 0.12);
    ctx.strokeStyle = 'rgba(40,28,6,0.85)'; ctx.lineWidth = 0.9; ctx.stroke();
  }
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {   // two pincers seen from the side: one above the other, opening
    ctx.beginPath(); ctx.moveTo(r * 0.25, s * r * 0.06); ctx.quadraticCurveTo(r * 0.6, s * r * (0.1 + open * 0.5), r * 0.72, s * r * (0.02 + open * 0.2));
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2.8; ctx.stroke(); ctx.strokeStyle = mand; ctx.lineWidth = 1.5; ctx.stroke();
  }
  circlePath(ctx, 0, 0, r * 0.38); ctx.fillStyle = headC; ctx.fill(); outline(1.3);
  const hot = st === 'crouch' || st === 'pounce';
  for (const [x, y, s] of [[r * 0.22, -r * 0.12, 1.3], [r * 0.12, r * 0.1, 1.05]]) {
    if (hot) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, r * 0.35, '255,70,50', 0.6); ctx.restore(); }
    circlePath(ctx, x, y, r * 0.11 * s); ctx.fillStyle = pc('#ff5a3d'); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
  legs(false);
  ctx.restore();
}

// --- HEXER (0.90, redrawn upright): a floating caster that hangs upright, leaning only a little
// forward, more as it travels. Pointed cowl on top over a void with two eyes, blade-like robe
// plates hanging down into a spike, tendrils trailing below and behind, glowing claw-hands held
// forward; runes circle it. Summon: it rears back, hands high; cast: it lunges, a hand thrust at you.
function hexerSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t;
  const P = { arms: 0, thrust: 0, rise: 0, spin: 2, lean: 0, glowH: 0.3, shake: 0 };
  if (st === 'summon') { const u = clamp(t / c.summonChannel, 0, 1); P.arms = easeOut2(seg(u, 0, 0.4)); P.rise = 0.2 * P.arms; P.spin = 2 + 8 * u; P.glowH = 0.5 + 0.5 * u; P.shake = 1.2 * seg(u, 0.6, 1); P.lean = -0.2 * P.arms; }
  else if (st === 'cast') { const u = clamp(t / c.hazardCast, 0, 1); P.thrust = u < 0.7 ? 0.35 * easeOut2(seg(u, 0, 0.7)) : lerp(0.35, 1, easeIn2(seg(u, 0.7, 1))); P.spin = 6; P.glowH = 0.5 + 0.5 * u; P.lean = 0.22 * P.thrust; }
  else if (st === 'stagger') { const u = clamp(t / c.staggerTime, 0, 1); P.lean = lerp(-0.4, 0, easeOut2(u)); P.spin = 0.5; P.glowH = 0.1; }
  return P;
}
function drawHexerProfile(e) {
  // 0.91.1: rebuilt from the top-view design element by element: the long teardrop hood whose
  // point streams BACK (with its seam), the round face opening in front with two eyes, three tiers
  // of jagged star-robe that slowly turn, cape tatters trailing behind, two thick sleeves with
  // glowing orb hands held forward, bone diamond charms, three orbiting runes.
  const r = e.r, st = e.state, P = hexerSidePose(e);
  const C = { d0: pc('#04120a'), d1: pc('#0c2b1b'), d2: pc('#12402a'), d3: pc('#14472c'), m1: pc('#1c5c3a'), m2: pc('#2a7a4c'), m3: pc('#2f9a5e'), l1: pc('#3fa86c'), l2: pc('#7fe8ad'), l3: pc('#d6ffe6'), hd: pc('#0b2617'), sk: pc('#2a8a55'), g: pcRgb('98,227,154') };
  const float = r * (0.55 + P.rise) + Math.sin(e.age * 2.5 + e.bob) * r * 0.08;
  const casting = st === 'cast' || st === 'summon';
  ctx.save();
  if (st === 'summon') {
    const k = clamp(e.t / e.def.cfg.summonChannel, 0, 1);
    ctx.save(); ctx.translate(0, r * 0.8); ctx.scale(1, 0.35); ctx.rotate(AT * 2);
    ctx.strokeStyle = `rgba(${C.g},${0.35 + 0.5 * k})`; ctx.lineWidth = 2.5; circlePath(ctx, 0, 0, r * 1.6 + 6 * k); ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4); ctx.lineTo(Math.cos(a + 2.5) * r * 1.4, Math.sin(a + 2.5) * r * 1.4); ctx.stroke(); }
    ctx.restore();
  }
  tremble(P.shake);
  ctx.save(); const shs = 1 - P.rise; ctx.scale(shs, shs); profileShadow(r, 0.95); ctx.restore();
  ctx.scale(facingSign(e.face), 1);
  hitSquash(e);
  ctx.translate(0, -float);
  const mv = clamp(Math.hypot(e.vx, e.vy) / e.def.cfg.speed, 0, 1), tilt = lerp(0.05, 0.28, mv * mv) + P.lean;
  ctx.rotate(tilt);
  // runes orbit the body on a flat ring (the far half behind it)
  const glyphs = (near) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(140,255,190,0.95)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      const a = AT * (casting ? 7 : 2) + i * TAU / 3, z = Math.sin(a);
      if ((z > 0) !== near) continue;
      const gx = Math.cos(a) * r * 1.35, gy = -r * 0.2 + z * r * 0.28, sc = 0.8 + 0.25 * z;
      ctx.save(); ctx.translate(gx, gy); ctx.scale(sc, sc); ctx.rotate(-tilt - a * 2);
      ctx.beginPath();
      if (i === 0) { ctx.moveTo(0, -3.5); ctx.lineTo(3, 2.5); ctx.lineTo(-3, 2.5); ctx.closePath(); }
      else if (i === 1) { ctx.moveTo(0, -3.5); ctx.lineTo(3.5, 0); ctx.lineTo(0, 3.5); ctx.lineTo(-3.5, 0); ctx.closePath(); }
      else { ctx.moveTo(-3, -3); ctx.lineTo(3, 3); ctx.moveTo(3, -3); ctx.lineTo(-3, 3); }
      ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  };
  glyphs(false);
  // tendrils hanging from under the robe, streaming down and back, whipping (the 0.90-0.91 robe, Maciej's pick)
  const trail = 0.3 + 0.7 * mv;
  for (let i = 0; i < 5; i++) {
    const pts = [], x0 = -r * 0.45 + i * r * 0.16, y0 = r * (0.4 + 0.08 * Math.abs(i - 2)), len = r * (1.2 + 0.35 * ((i * 3) % 4) / 3);
    for (let u = 0; u <= 6; u++) { const q = u / 6; pts.push([x0 - q * len * (0.35 + 0.45 * trail) + Math.sin(e.age * 5 + i * 1.3 - q * 3.5) * r * 0.13 * q, y0 + q * len * (0.85 - 0.35 * trail)]); }
    taperPath(pts, q => r * 0.18 * (1 - q) + 0.6); ctx.fillStyle = i % 2 ? C.d2 : C.d3; ctx.fill(); outline(1);
  }
  // the far sleeve and hand (behind the robe)
  const hands = (() => {
    const W2B = (x, y) => [x * Math.cos(tilt) + y * Math.sin(tilt), -x * Math.sin(tilt) + y * Math.cos(tilt)];   // world targets into the tilted body frame
    const res = [];
    for (const i of [0, 1]) {
      let h = [r * (0.85 - i * 0.12), -r * (0.22 + i * 0.1) + Math.sin(e.age * 2 + i * 1.7) * r * 0.05];
      const up = W2B(r * (0.45 - i * 0.2), -r * 2.0), th = W2B(r * (1.35 - i * 0.15), -r * (0.35 + i * 0.12));
      h = [lerp(h[0], up[0], P.arms), lerp(h[1], up[1], P.arms)];
      h = [lerp(h[0], th[0], P.thrust), lerp(h[1], th[1], P.thrust)];
      res.push(h);
    }
    return res;
  })();
  const sleeve = (i) => {
    const h = hands[i], sh = [r * (0.0 - i * 0.1), -r * 0.45];
    limbStroke(ctx, [sh, [(sh[0] + h[0]) / 2, (sh[1] + h[1]) / 2 + r * 0.12], h], 5, i ? C.m1 : C.m2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(h[0] + 2, h[1], r * (0.6 + 0.6 * P.glowH), C.g, 0.6 + 0.4 * P.glowH); ctx.restore();
    circlePath(ctx, h[0] + 1, h[1], r * 0.14); ctx.fillStyle = C.l3; ctx.fill();
  };
  sleeve(1);
  // blade-like robe plates hanging from the shoulders into a spike: back to front, each lighter
  const plate = (pts, cA, cB) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath(); ctx.fillStyle = vGrad(-r, r * 1.1, [[0, cB], [1, cA]]); ctx.fill(); outline(1.6); };
  const fl = Math.sin(e.age * 3 + e.bob) * r * 0.06, sw = -mv * r * 0.15;
  ctx.save(); ctx.scale(1.18, 1);
  plate([[-r * 0.55, -r * 0.8], [r * 0.2, -r * 0.85], [r * 0.45, -r * 0.05], [r * 0.1, r * 0.75], [-r * 0.05 + sw, r * 1.15 + fl], [-r * 0.35 + sw, r * 0.5], [-r * 0.8 + sw, r * 0.7 + fl], [-r * 0.6, -r * 0.1]], C.d1, C.m1);
  plate([[-r * 0.35, -r * 0.75], [r * 0.35, -r * 0.7], [r * 0.5, -r * 0.1], [r * 0.25, r * 0.55], [r * 0.05 + sw, r * 0.95 + fl], [-r * 0.2, r * 0.35], [-r * 0.5 + sw, r * 0.45], [-r * 0.45, -r * 0.2]], C.m1, C.m2);
  plate([[-r * 0.1, -r * 0.7], [r * 0.45, -r * 0.6], [r * 0.55, -r * 0.15], [r * 0.32, r * 0.3], [r * 0.2 + sw, r * 0.65 + fl], [r * 0.0, r * 0.1], [-r * 0.2, -r * 0.3]], C.m2, C.l1);
  ctx.strokeStyle = 'rgba(214,255,230,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.78); ctx.lineTo(r * 0.42, -r * 0.62); ctx.stroke();   // rim light on the shoulders
  ctx.restore();
  // bone diamond charms on short cords, front and back
  for (const s of [1, -1]) {
    const ax = s * r * 0.62, ay = r * 0.15, sw = Math.sin(e.age * 3 + s) * r * 0.12 - tilt * r * 0.3;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + sw, ay + r * 0.38); ctx.strokeStyle = 'rgba(200,230,210,0.6)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax + sw, ay + r * 0.3); ctx.lineTo(ax + sw + 2.5, ay + r * 0.45); ctx.lineTo(ax + sw, ay + r * 0.6); ctx.lineTo(ax + sw - 2.5, ay + r * 0.45); ctx.closePath();
    ctx.fillStyle = pc('#e8dcc4'); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  }
  // the hood (0.92.1, soft): a round head with a long tail of cloth that streams back and waves
  // along its length, drooping a little at rest and lifting out behind when it travels
  const H = [r * 0.38, -r * 0.95], tailL = r * (1.55 + 0.35 * mv), spine = [];
  for (let k = 0; k <= 8; k++) {
    const q = k / 8, wave = Math.sin(e.age * 3.2 + e.bob - q * 3.2) * r * 0.2 * Math.pow(q, 1.3);
    spine.push([H[0] - q * tailL * Math.cos(tilt), H[1] + q * tailL * Math.sin(tilt) - r * 0.1 * q + q * q * r * 0.3 * (1 - mv) + wave]);   // back along the world horizontal, whatever the body's lean
  }
  taperPath(spine, q => r * (0.92 * Math.pow(1 - q, 1.15) + 0.06));
  ctx.fillStyle = vGrad(-r * 1.45, -r * 0.45, [[0, C.l1], [1, C.hd]]); ctx.fill(); outline(1.6);
  ctx.strokeStyle = 'rgba(4,18,10,0.35)'; ctx.lineWidth = 1; ctx.lineCap = 'round';   // soft folds along the tail
  for (const off of [-0.22, 0.2]) { ctx.beginPath(); for (let k = 1; k <= 6; k++) { const [x, y] = spine[k], w = (1 - k / 8); ctx.lineTo(x, y + off * r * w); } ctx.stroke(); }
  ctx.beginPath(); ctx.arc(H[0], H[1], r * 0.46, 0, TAU); ctx.fillStyle = vGrad(H[1] - r * 0.46, H[1] + r * 0.46, [[0, C.l1], [1, C.hd]]); ctx.fill();
  ctx.beginPath(); ctx.arc(H[0], H[1], r * 0.46, -2.0, 2.0); outline(1.6);
  ctx.save(); ctx.strokeStyle = 'rgba(160,240,190,0.4)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);   // the seam down the hood
  ctx.beginPath(); for (let k = 0; k <= 7; k++) ctx.lineTo(spine[k][0], spine[k][1] - r * 0.02); ctx.stroke(); ctx.restore();
  // the face: a round void at the front of the hood, two eyes
  ctx.beginPath(); ctx.ellipse(r * 0.62, -r * 0.93, r * 0.17, r * 0.29, 0, 0, TAU); ctx.fillStyle = C.d0; ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.66, -r * 0.93, r * (0.6 + 0.5 * P.glowH), C.g, 0.5 + 0.4 * P.glowH); ctx.restore();
  for (const [x, y, a] of [[r * 0.7, -r * 1.0, 1], [r * 0.62, -r * 0.86, 0.7]]) { circlePath(ctx, x, y, r * 0.075); ctx.fillStyle = `rgba(214,255,230,${a})`; ctx.fill(); }
  sleeve(0);
  if (P.thrust > 0.6) {
    const h = hands[0], q = (P.thrust - 0.6) / 0.4;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${C.g},${0.9 - 0.6 * q})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(h[0] + r * 0.2, h[1], r * (0.2 + 0.5 * q), r * (0.35 + 0.8 * q), 0, 0, TAU); ctx.stroke(); ctx.restore();
  }
  profileTrim(FOE_SKIN && FOE_SKIN.trim, [[-r * 0.3, -r * 1.2], [-r * 0.6, r * 0.1], [r * 0.2, -r * 0.1]], r, e.id);
  glyphs(true);
  ctx.restore();
}

Object.assign(PROFILE_ART, { bonecaller: drawBonecallerProfile, swarmer: drawSwarmerProfile, hexer: drawHexerProfile });
