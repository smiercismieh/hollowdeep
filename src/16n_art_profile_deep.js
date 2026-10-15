// =====================================================================================
// §16n SIDE-VIEW ART, biomes 2–3 (0.90): Cinder Thrall, Bulwark, Sporecap, Vinelasher. Same
// frame and rules as 16k–16m (origin = the entity's ground point, +x forward, feet at +0.8 r;
// poses are pure functions of state and e.t; wind-ups keep building, strikes are quick with a
// smear, follow-through overshoots and settles). Each keeps its top-view silhouette and colours.
// =====================================================================================

// --- CINDER THRALL: a hunched imp of cracked coal, lava glowing in the cracks, two ember ears
// and a flame on its crown. Runs leaning in; the wind-up coils low with the arms drawn back
// and the flame flaring; the lunge stretches it out claws first.
function thrallSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t;
  const N = { lean: 0.16, crouch: 0, arm: 0, reach: 0, heat: 0.3, shake: 0, smear: 0 };
  if (st === 'windup') {
    const u = clamp(t / c.windup, 0, 1), COIL = { lean: -0.12, crouch: 1, arm: 1, reach: 0, heat: 1, shake: 0, smear: 0 };
    const P = lerpPose(N, COIL, easeOut2(seg(u, 0, 0.6))); P.crouch += 0.15 * seg(u, 0.6, 1); P.shake = 1.4 * seg(u, 0.55, 1); return P;
  }
  if (st === 'lunge') { const u = clamp(t / c.lungeTime, 0, 1); return { lean: lerp(-0.12, 0.5, easeOut2(Math.min(1, u * 2))), crouch: lerp(1, 0, u), arm: 0, reach: 1, heat: 1, shake: 0, smear: 1 - u }; }
  if (st === 'recover') {
    const u = clamp(t / c.recovery, 0, 1), ov = Math.sin(seg(u, 0, 0.4) * Math.PI) * 0.12 * (1 - u);
    return { lean: lerp(0.5, N.lean, easeOut2(u)) + ov, crouch: 0.3 * (1 - u), arm: 0, reach: lerp(1, 0, easeInOut(u)), heat: lerp(1, 0.3, u), shake: 0, smear: 0 };
  }
  if (st === 'stagger') { const u = clamp(t / (c.staggerTime || 0.25), 0, 1); return { ...N, lean: lerp(-0.4, N.lean, easeOut2(u)) }; }
  return N;
}
function drawThrallProfile(e) {
  const r = e.r, st = e.state, P = thrallSidePose(e);
  const moving = st === 'chase', w = moving ? e.age * 13 + e.bob : 0, fl = 0.6 + 0.4 * Math.sin(AT * 9 + e.id);
  ctx.save();
  if (st === 'windup' || st === 'lunge') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r * 0.3, r * 2.4, '255,45,85', 0.3 * P.heat); ctx.restore(); }
  tremble(P.shake);
  profileShadow(r, 0.9);
  ctx.scale(facingSign(e.face), 1);
  hitSquash(e);
  const bounce = moving ? -Math.abs(Math.sin(w)) * r * 0.1 : 0, drop = P.crouch * r * 0.22;
  const coal = '#1c100c', coalL = '#3a2620', lava = '#ff7a26', hot = '#ffd08a';
  // short digitigrade legs, far one darker
  const leg = (ph, col) => {
    const hip = [-r * 0.12, r * 0.2 + bounce + drop];
    const foot = moving ? [-r * 0.05 + Math.sin(ph) * r * 0.45, r * 0.8 - Math.max(0, Math.cos(ph)) * r * 0.2]
      : [ph > 1 ? -r * (0.3 + 0.25 * P.crouch + 0.3 * P.reach) : r * (0.2 + 0.1 * P.crouch), r * 0.8];
    const knee = [(hip[0] + foot[0]) / 2 + r * 0.22, (hip[1] + foot[1]) / 2 - r * 0.05 - P.crouch * r * 0.1];
    limbStroke(ctx, [hip, knee, foot], 3.2, col);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(knee[0], knee[1], r * 0.25, '255,120,40', 0.35 * fl); ctx.restore();
  };
  leg(w + Math.PI, '#120a08'); leg(w, coalL);
  ctx.save(); ctx.translate(0, bounce + drop); ctx.rotate(P.lean);
  // arms: drawn back for the coil, thrown forward in the lunge, pumping while running
  const arm = (s, col) => {
    const sh = [r * 0.18, -r * 0.45], sw = moving ? Math.sin(w + (s > 0 ? 0 : Math.PI)) * r * 0.35 : 0;
    const rest = [r * 0.55 + sw, r * 0.25], back = [-r * 0.75, -r * 0.05 + s * 2], fwd = [r * 1.45, -r * 0.25 + s * 2];
    const h = [lerp(lerp(rest[0], back[0], P.arm), fwd[0], P.reach), lerp(lerp(rest[1], back[1], P.arm), fwd[1], P.reach)];
    const el = jointPts(sh, h, r * 0.55, s > 0 ? -1 : -0.8);
    limbStroke(ctx, [sh, el, h], 2.8, col);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(el[0], el[1], r * 0.2, '255,120,40', 0.4 * fl); ctx.restore();   // a glowing elbow crack
    const ang = Math.atan2(h[1] - el[1], h[0] - el[0]);
    ctx.lineCap = 'round'; ctx.beginPath();
    for (let j = -1; j <= 1; j++) { ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + Math.cos(ang + j * 0.5) * 5, h[1] + Math.sin(ang + j * 0.5) * 5); }
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = hot; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(h[0], h[1], r * 0.4, '255,140,50', 0.5 * fl); ctx.restore();
  };
  if (P.smear > 0.05) smearArc(-r * 0.6, -r * 0.2, r * 1.6, -0.5, 0.15, r * 0.6, '255,150,60', 0.55 * P.smear);
  arm(-1, '#120a08');
  // hunched coal body: hump at the back, belly low and forward
  const body = [[-r * 0.3, -r * 0.7], [r * 0.3, -r * 0.62], [r * 0.55, -r * 0.2], [r * 0.35, r * 0.3], [-r * 0.3, r * 0.32], [-r * 0.6, -r * 0.15]];
  smoothShape(ctx, body); ctx.fillStyle = vGrad(-r * 0.7, r * 0.3, [[0, '#5a3a2e'], [0.5, '#2e1c18'], [1, '#0c0605']]); ctx.fill(); outline(2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; smoothShape(ctx, body); ctx.strokeStyle = `rgba(255,120,40,${0.35 + 0.3 * P.heat})`; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();   // the ember rim of the top view
  // lava cracks: glowing, they flare with the heat
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const cracks = [[[-r * 0.4, -r * 0.45], [-r * 0.15, -r * 0.2], [-r * 0.25, r * 0.1]], [[r * 0.05, -r * 0.55], [r * 0.18, -r * 0.25], [r * 0.4, -r * 0.1]], [[-r * 0.1, r * 0.0], [r * 0.12, r * 0.18]]];
  for (const cr of cracks) {
    ctx.beginPath(); ctx.moveTo(cr[0][0], cr[0][1]); for (const q of cr.slice(1)) ctx.lineTo(q[0], q[1]);
    ctx.strokeStyle = `rgba(255,110,30,${0.5 + 0.4 * P.heat * fl})`; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = `rgba(255,220,140,${0.4 + 0.5 * P.heat})`; ctx.lineWidth = 1.1; ctx.stroke();
  }
  glow(0, -r * 0.1, r * 0.9, '255,100,30', 0.25 + 0.3 * P.heat);
  ctx.restore();
  arm(1, coalL);   // near arm in front of the body, behind the head
  // head: round, low and forward, two ember ears, slit eyes, a flame on the crown
  ctx.save(); ctx.translate(r * 0.55, -r * 0.66); ctx.scale(1.2, 1.2);
  for (const [x, y, s] of [[-r * 0.32, -r * 0.3, 0.8], [r * 0.02, -r * 0.4, 1]]) { circlePath(ctx, x, y, r * 0.15 * s); ctx.fillStyle = '#ff9a40'; ctx.fill(); outline(1.2); }
  circlePath(ctx, 0, 0, r * 0.36); ctx.fillStyle = vGrad(-r * 0.36, r * 0.36, [[0, '#5a4038'], [1, '#160d0a']]); ctx.fill(); outline(1.6);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,120,40,${0.5 + 0.4 * fl})`; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.15); ctx.lineTo(-r * 0.05, r * 0.05); ctx.lineTo(-r * 0.15, r * 0.22); ctx.stroke(); ctx.restore();
  for (const [x, s] of [[r * 0.2, 1], [r * 0.04, 0.7]]) { ctx.save(); ctx.translate(x, -r * 0.02); ctx.rotate(0.3); eyeGlow(0, 0, r * 0.06 * s + 0.6, '255,200,90', 0.6 + 0.4 * P.heat, '#fff0b0'); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(r * 0.08, r * 0.18); ctx.lineTo(r * 0.32, r * 0.14 + P.heat * r * 0.06); ctx.strokeStyle = '#ffd08a'; ctx.lineWidth = 1.2; ctx.stroke();   // a grin of embers
  drawFlame(-r * 0.05, -r * 0.25, r * 0.5, r * (0.8 + 0.5 * P.heat) * fl, -P.lean * 0.6 - 0.2 * (moving ? 1 : 0), e.id & 1, 0.95);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// --- BULWARK: a squat armoured warden behind a big round spiked shield with a furnace grill.
// Marches shield first; the wind-up pulls the shield in and the grill heats; the bash shoves it
// out hard; a broken guard knocks the shield aside and it hangs low until the guard comes back.
function bulwarkSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t, down = e.guardDown > 0;
  const N = { sx: 0.78, sy: -0.15, sa: 0, lean: 0.05, crouch: 0, heat: 0.4, smear: 0, shake: 0 };
  if (down && st !== 'stagger') return { ...N, sx: 0.45, sy: 0.45, sa: 0.85, lean: -0.05, heat: 0.1 };   // guard broken: shield hangs low at the side
  if (st === 'windup') {
    const u = clamp(t / c.windup, 0, 1), PULL = { sx: 0.32, sy: -0.2, sa: -0.12, lean: -0.15, crouch: 1, heat: 1, smear: 0, shake: 0 };
    const P = lerpPose(N, PULL, easeOut2(seg(u, 0, 0.65))); P.sx -= 0.06 * seg(u, 0.65, 1); P.shake = 1.2 * seg(u, 0.65, 1); return P;
  }
  if (st === 'bash') { const u = clamp(t / c.bashTime, 0, 1); return { sx: lerp(0.26, 1.45, easeOut2(Math.min(1, u * 1.6))), sy: -0.12, sa: 0.08, lean: lerp(-0.15, 0.32, easeOut2(u)), crouch: 0.4, heat: 1, smear: 1, shake: 0 }; }
  if (st === 'recover') {
    const u = clamp(t / c.recovery, 0, 1);
    const P = lerpPose({ sx: 1.45, sy: -0.12, sa: 0.08, lean: 0.32, crouch: 0.4, heat: 1, smear: 0, shake: 0 }, N, easeInOut(seg(u, 0.15, 1)));
    P.sx += Math.sin(seg(u, 0, 0.25) * Math.PI) * 0.06; return P;   // a heavy settle
  }
  if (st === 'stagger') {   // guard broken: the shield is knocked aside, it reels back, then slumps
    const u = clamp(t / c.breakStun, 0, 1), k = easeOut2(seg(u, 0, 0.2));
    return { sx: lerp(0.78, 0.4, k), sy: lerp(-0.15, 0.5, k), sa: lerp(0, 1.0, k), lean: lerp(-0.35, -0.05, easeOut2(seg(u, 0.1, 0.6))), crouch: 0.3, heat: 0.1, smear: 0, shake: 0, dizzy: 1 };
  }
  return N;
}
function drawBulwarkProfile(e) {
  const r = e.r, st = e.state, P = bulwarkSidePose(e);
  const moving = st === 'advance', w = moving ? e.age * 7 + e.bob : 0;
  const iron = '#9a8e88', ironL = '#c4b6ae', ironD = '#4a3e3a', cape = '#7a1e14';
  ctx.save();
  if (st === 'windup' || st === 'bash') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.6, -r * 0.4, r * 2.2, '255,45,85', 0.3 * P.heat); ctx.restore(); }
  tremble(P.shake);
  ctx.scale(PROFILE_SCALE.bulwark, PROFILE_SCALE.bulwark);
  profileShadow(r, 1.05);
  ctx.scale(facingSign(e.face), 1);
  hitSquash(e);
  const bob = moving ? -Math.abs(Math.sin(w)) * r * 0.05 : 0, drop = P.crouch * r * 0.12;
  // thick greaved legs
  const leg = (ph, col) => {
    const hip = [-r * 0.1, r * 0.25 + bob + drop];
    const foot = moving ? [Math.sin(ph) * r * 0.3, r * 0.82 - Math.max(0, Math.cos(ph)) * r * 0.1] : [ph > 1 ? -r * 0.35 : r * 0.28, r * 0.82];
    const knee = [(hip[0] + foot[0]) / 2 + r * 0.1, (hip[1] + foot[1]) / 2];
    limbStroke(ctx, [hip, knee, foot], 7, col);
    roundRectPath(ctx, foot[0] - r * 0.12, foot[1] - r * 0.1, r * 0.36, r * 0.12, 2); ctx.fillStyle = col; ctx.fill(); outline(1.2);
  };
  leg(w + Math.PI, ironD); leg(w, iron);
  ctx.save(); ctx.translate(0, bob + drop); ctx.rotate(P.lean);
  // the red cape behind, lagging
  const lag = Math.sin(e.age * 3 + e.bob) * r * 0.05 - P.lean * r * 0.3;
  ctx.beginPath(); ctx.moveTo(-r * 0.25, -r * 0.75); ctx.quadraticCurveTo(-r * 0.75 + lag, -r * 0.1, -r * 0.65 + lag, r * 0.55);
  for (let i = 0; i < 4; i++) ctx.lineTo(-r * (0.6 - i * 0.12) + lag * (1 - i * 0.2), r * (0.55 + (i % 2 ? 0.08 : 0)));
  ctx.lineTo(-r * 0.15, r * 0.2); ctx.closePath(); ctx.fillStyle = vGrad(-r * 0.8, r * 0.6, [[0, '#a83020'], [1, cape]]); ctx.fill(); outline(1.6);
  // armoured trunk: broad, plated
  const trunk = [[-r * 0.4, -r * 0.8], [r * 0.25, -r * 0.82], [r * 0.45, -r * 0.3], [r * 0.38, r * 0.3], [-r * 0.35, r * 0.32], [-r * 0.5, -r * 0.3]];
  smoothShape(ctx, trunk); ctx.fillStyle = vGrad(-r * 0.85, r * 0.35, [[0, ironL], [0.45, iron], [1, ironD]]); ctx.fill(); outline(2.2);
  ctx.strokeStyle = 'rgba(30,22,20,0.5)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-r * 0.42, -r * (0.45 - i * 0.28)); ctx.quadraticCurveTo(0, -r * (0.38 - i * 0.28), r * 0.42, -r * (0.48 - i * 0.28)); ctx.stroke(); }   // plate seams
  for (let i = 0; i < 3; i++) { circlePath(ctx, -r * 0.3 + i * r * 0.3, -r * 0.6, 1.6); ctx.fillStyle = '#e0d2c4'; ctx.fill(); }
  // pauldron with a spike
  ctx.beginPath(); ctx.ellipse(r * 0.05, -r * 0.72, r * 0.38, r * 0.22, -0.15, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = ironL; ctx.fill(); outline(1.6);
  ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.88); ctx.lineTo(-r * 0.2, -r * 1.15); ctx.lineTo(r * 0.05, -r * 0.9); ctx.closePath(); ctx.fillStyle = '#e8dccc'; ctx.fill(); outline(1.1);
  // helm: a squat bucket with a glowing visor slit
  ctx.save(); ctx.translate(r * 0.22, -r * 1.02);
  roundRectPath(ctx, -r * 0.3, -r * 0.32, r * 0.6, r * 0.6, r * 0.14); ctx.fillStyle = vGrad(-r * 0.32, r * 0.28, [[0, ironL], [1, ironD]]); ctx.fill(); outline(1.8);
  ctx.fillStyle = '#1a1210'; ctx.fillRect(-r * 0.05, -r * 0.08, r * 0.35, r * 0.1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.15, -r * 0.03, r * 0.35, '255,140,60', 0.4 + 0.5 * P.heat); ctx.restore();
  ctx.fillStyle = '#ffb35a'; ctx.fillRect(r * 0.0, -r * 0.06, r * 0.28, r * 0.05);
  ctx.restore();
  if (P.dizzy) {   // reeling: little stars over the helm
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const a = AT * 6 + i * TAU / 3; glow(r * 0.22 + Math.cos(a) * r * 0.4, -r * 1.45 + Math.sin(a) * r * 0.1, 3, '255,230,140', 0.9); }
    ctx.restore();
  }
  // the shield arm and the big round shield, seen at three-quarters (face toward us a little)
  const sh = [r * 0.15, -r * 0.55], sc = [r * P.sx, r * P.sy];
  limbStroke(ctx, [sh, [lerp(sh[0], sc[0], 0.5), lerp(sh[1], sc[1], 0.5) + r * 0.12], sc], 6, iron);
  if (P.smear > 0.05) smearArc(-r * 0.2, sc[1], r * 0.4 + sc[0], -0.6, 0.6, r * 0.9, '255,190,120', 0.35);
  ctx.save(); ctx.translate(sc[0], sc[1]); ctx.rotate(P.sa);
  const RX = r * 0.42, RY = r * 1.0;
  ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, TAU); ctx.fillStyle = vGrad(-RY, RY, [[0, '#7a6e68'], [1, '#2e2624']]); ctx.fill(); outline(2.2);   // the rim (back face)
  ctx.beginPath(); ctx.ellipse(RX * 0.25, 0, RX * 0.82, RY * 0.9, 0, 0, TAU); ctx.fillStyle = vGrad(-RY, RY, [[0, ironL], [0.5, iron], [1, ironD]]); ctx.fill(); outline(1.6);   // the face
  for (let i = 0; i < 5; i++) { const a = -1.25 + i * 0.62; const bx = RX * 0.25 + Math.cos(a) * RX * 0.82, by = Math.sin(a) * RY * 0.9;   // spikes round the rim
    ctx.beginPath(); ctx.moveTo(bx, by - 3.5); ctx.lineTo(bx + RX * 0.75, by + Math.sin(a) * 3); ctx.lineTo(bx, by + 3.5); ctx.closePath(); ctx.fillStyle = '#e8dccc'; ctx.fill(); outline(1); }
  for (const a of [-2.1, -1.0, 1.0, 2.1]) { circlePath(ctx, RX * 0.25 + Math.cos(a) * RX * 0.62, Math.sin(a) * RY * 0.72, 1.6); ctx.fillStyle = '#d0a080'; ctx.fill(); }   // studs
  const g = 0.55 + 0.25 * Math.sin(e.age * 5) + 0.3 * P.heat;   // the furnace grill
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(RX * 0.4, 0, r * 0.55, '255,140,60', 0.5 * g); ctx.restore();
  roundRectPath(ctx, RX * 0.12, -RY * 0.22, RX * 0.55, RY * 0.44, 2); ctx.fillStyle = '#ffc070'; ctx.fill(); outline(1.2);
  ctx.fillStyle = '#3a1a10'; for (let i = -1; i <= 1; i++) ctx.fillRect(RX * 0.12, i * RY * 0.13 - 1, RX * 0.55, 2);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// --- SPORECAP: a fat mushroom waddling on two stubby feet; a face on the stem under the
// gills. Near you the cap swells up (red rim pulsing, a shiver at the end), then it puffs and
// the cap slumps; a heavy hit squashes the swell.
function sporeSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t;
  const N = { swell: 0, squash: 0, shake: 0, lean: 0, rim: 0, open: 0 };
  if (st === 'swell') { const u = clamp(t / c.swell, 0, 1); return { swell: easeOut2(seg(u, 0, 0.7)) + 0.12 * seg(u, 0.7, 1), squash: 0, shake: 1.3 * seg(u, 0.6, 1), lean: -0.1 * u, rim: u, open: u }; }
  if (st === 'recover') { const u = clamp(t / c.recovery, 0, 1), k = Math.sin(seg(u, 0, 0.35) * Math.PI); return { swell: lerp(1.1, 0, easeOut2(seg(u, 0, 0.25))), squash: 0.35 * k * (1 - u * 0.5), shake: 0, lean: 0.1 * (1 - u), rim: 0, open: 0.4 * (1 - u) }; }
  if (st === 'stagger') { const u = clamp(t / c.staggerTime, 0, 1); return { ...N, squash: 0.3 * (1 - u), lean: lerp(-0.3, 0, easeOut2(u)) }; }
  return N;
}
function drawSporecapProfile(e) {
  const r = e.r, st = e.state, P = sporeSidePose(e);
  const moving = st === 'walk', w = moving ? e.age * 8 + e.bob : 0;
  const capD = '#253a1e', cap = '#6f9a4a', capL = '#cfe88f', stem = '#d9d0b0';
  ctx.save();
  if (st === 'swell') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r * 0.8, r * (2 + P.swell), '150,255,170', 0.2 + 0.3 * P.swell); ctx.restore(); }
  tremble(P.shake);
  ctx.scale(PROFILE_SCALE.sporecap, PROFILE_SCALE.sporecap);
  profileShadow(r, 1.0 + 0.2 * P.swell);
  ctx.scale(facingSign(e.face), 1);
  hitSquash(e);
  ctx.scale(1 + P.squash * 0.4, 1 - P.squash);   // the slump after a puff, from the feet
  const waddle = moving ? Math.sin(w) * 0.12 : 0, bob = moving ? -Math.abs(Math.sin(w)) * r * 0.08 : 0;
  // stubby feet
  for (const [ph, col] of [[w + Math.PI, '#a89c7c'], [w, stem]]) {
    const fx = moving ? Math.sin(ph) * r * 0.25 : (col === stem ? r * 0.18 : -r * 0.18);
    ctx.beginPath(); ctx.ellipse(fx, r * 0.72, r * 0.2, r * 0.11, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); outline(1.2);
  }
  ctx.save(); ctx.translate(0, bob); ctx.rotate(waddle + P.lean);
  // the stem: a squat barrel with a face
  ctx.beginPath(); ctx.moveTo(-r * 0.38, r * 0.65); ctx.quadraticCurveTo(-r * 0.5, 0, -r * 0.32, -r * 0.55); ctx.lineTo(r * 0.32, -r * 0.55); ctx.quadraticCurveTo(r * 0.52, 0, r * 0.38, r * 0.65); ctx.closePath();
  ctx.fillStyle = vGrad(-r * 0.6, r * 0.7, [[0, '#f2ead0'], [1, '#9a8e6c']]); ctx.fill(); outline(1.8);
  for (const [x, s] of [[r * 0.25, 1], [r * 0.05, 0.75]]) { ctx.beginPath(); ctx.ellipse(x, -r * 0.18, r * 0.06 * s, r * 0.1 * s, 0, 0, TAU); ctx.fillStyle = '#1e2a14'; ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(r * 0.2, r * 0.08, r * 0.08, r * (0.03 + 0.08 * P.open), 0, 0, TAU); ctx.fillStyle = '#1e2a14'; ctx.fill();   // the mouth gapes as it swells
  // the cap: a dome that swells, gills underneath, pale spots, rim lagging behind the waddle
  const S = 1 + 0.35 * P.swell, lagx = -waddle * r * 0.4;
  ctx.save(); ctx.translate(lagx, -r * 0.5); ctx.scale(S, S);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.95, r * 0.2, 0, 0, Math.PI); ctx.fillStyle = capD; ctx.fill(); outline(1.4);   // gills
  ctx.strokeStyle = 'rgba(150,200,110,0.4)'; ctx.lineWidth = 0.9; ctx.beginPath();
  for (let i = -3; i <= 3; i++) { ctx.moveTo(i * r * 0.12, r * 0.02); ctx.lineTo(i * r * 0.2, r * 0.17); } ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 1.0, r * 0.02); ctx.bezierCurveTo(-r * 1.0, -r * 0.75, -r * 0.45, -r * 1.05, r * 0.05, -r * 1.05);
  ctx.bezierCurveTo(r * 0.6, -r * 1.05, r * 1.02, -r * 0.7, r * 1.0, r * 0.02); ctx.quadraticCurveTo(0, r * 0.12, -r * 1.0, r * 0.02); ctx.closePath();
  ctx.fillStyle = vGrad(-r * 1.05, r * 0.05, [[0, capL], [0.45, cap], [1, '#3e5a2a']]); ctx.fill(); outline(2);
  if (P.rim > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,45,85,${0.4 + 0.5 * P.rim * (0.6 + 0.4 * Math.sin(AT * 18))})`; ctx.lineWidth = 2.5 / S; ctx.stroke(); ctx.restore(); }
  for (const [x, y, s] of [[-r * 0.5, -r * 0.5, 1], [r * 0.15, -r * 0.75, 1.2], [r * 0.6, -r * 0.35, 0.8], [-r * 0.1, -r * 0.3, 0.7]]) { ctx.beginPath(); ctx.ellipse(x, y, r * 0.14 * s, r * 0.09 * s, -0.2, 0, TAU); ctx.fillStyle = 'rgba(232,248,200,0.85)'; ctx.fill(); }
  ctx.beginPath(); ctx.arc(-r * 0.1, -r * 0.3, r * 0.75, -2.6, -1.6); ctx.strokeStyle = 'rgba(255,255,230,0.35)'; ctx.lineWidth = 1.6 / S; ctx.stroke();
  ctx.restore();
  // spores drifting off the cap (more while it swells)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3 + Math.round(4 * P.swell); i++) { const ph = (AT * 0.5 + i * 0.37 + e.id * 0.13) % 1; glow(lagx + Math.sin(i * 2.3 + AT) * r * 0.8, -r * (1.2 + ph * 1.2 * S), 3, '150,255,170', 0.7 * Math.sin(ph * Math.PI)); }
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// --- VINELASHER: a rooted pod on a thick stalk, roots splayed on the floor, two big leaves at
// the base, a toothed maw. Aiming, the head draws back and the maw creeps open (a shiver once
// locked); the lash snaps it forward, the vine leaves the maw; the bite rears up and strikes low.
function lasherSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t;
  const N = { hx: 0.35, hy: -1.15, open: 0.1, shake: 0, sway: 1 };
  if (st === 'aim') {
    const u = clamp(t / c.aimTime, 0, 1), lockAt = 1 - c.aimLockTime / c.aimTime;
    return { hx: lerp(0.35, -0.15, easeOut2(seg(u, 0, lockAt))) - 0.05 * seg(u, lockAt, 1), hy: lerp(-1.15, -1.25, u), open: 0.2 + 0.5 * u, shake: 1.2 * seg(u, lockAt, 1), sway: 0 };
  }
  if (st === 'lash') { const u = clamp(t / 0.12, 0, 1); return { hx: lerp(-0.2, 0.75, easeOut2(u)), hy: -1.05, open: 1, shake: 0, sway: 0 }; }
  if (st === 'retract') { const u = clamp(t / c.retract, 0, 1); return { hx: lerp(0.75, 0.35, easeInOut(u)), hy: lerp(-1.05, -1.15, u), open: lerp(1, 0.1, u), shake: 0, sway: 0 }; }
  if (st === 'bite_w') { const u = clamp(t / c.biteWindup, 0, 1); return { hx: lerp(0.35, -0.3, easeOut2(seg(u, 0, 0.7))), hy: lerp(-1.15, -1.55, easeOut2(seg(u, 0, 0.7))), open: u, shake: 1.2 * seg(u, 0.7, 1), sway: 0 }; }
  if (st === 'bite_r') {
    const u = clamp(t / c.biteRecovery, 0, 1);
    if (u < 0.2) { const k = easeIn2(u / 0.2); return { hx: lerp(-0.3, 1.0, k), hy: lerp(-1.55, -0.6, k), open: lerp(1, 0, k), shake: 0, sway: 0, smear: 1 }; }
    const k = easeInOut(seg(u, 0.3, 1)); return { hx: lerp(1.0, 0.35, k), hy: lerp(-0.6, -1.15, k), open: 0.1, shake: 0, sway: 0 };
  }
  if (st === 'stagger') { const u = clamp(t / c.staggerTime, 0, 1); return { hx: lerp(-0.5, 0.35, easeOut2(u)), hy: lerp(-0.85, -1.15, easeOut2(u)), open: 0.4 * (1 - u), shake: 0, sway: 0 }; }
  return N;
}
function drawLasherProfile(e) {
  const r = e.r, st = e.state, P = lasherSidePose(e);
  const leafD = '#123018', leaf = '#2f7a43', leafL = '#4fbf6a', root = '#3d2c1e';
  const fx = facingSign(st === 'aim' || st === 'lash' || st === 'retract' ? e.aimDir : st === 'bite_w' || st === 'bite_r' ? (e.dir ?? e.face) : e.face);
  ctx.save();
  if (st === 'aim' || st === 'bite_w') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r, r * 2.2, '255,45,85', 0.3 * P.open); ctx.restore(); }
  ctx.scale(PROFILE_SCALE.lasher, PROFILE_SCALE.lasher);
  profileShadow(r, 1.2);
  ctx.scale(fx, 1);
  // roots splayed on the floor (they never move)
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const a = -0.3 + i * (Math.PI + 0.6) / 4, len = r * (0.9 + 0.3 * ((i * 7) % 3) / 2);
    const x1 = Math.cos(a) * len, y1 = r * 0.72 + Math.sin(a) * len * 0.25 + r * 0.06;
    ctx.beginPath(); ctx.moveTo(0, r * 0.55); ctx.quadraticCurveTo(x1 * 0.5, r * 0.5, x1, y1);
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = root; ctx.lineWidth = 3; ctx.stroke();
  }
  hitSquash(e);
  tremble(P.shake);
  const sway = P.sway * Math.sin(e.age * 1.8 + e.bob) * r * 0.08;
  const head = [r * P.hx + sway, r * P.hy];
  // two big leaves at the base, back one darker
  for (const [s, col] of [[-1, leafD], [1, leaf]]) {
    ctx.save(); ctx.translate(s * r * 0.1, r * 0.45); ctx.rotate(s * 0.9 + Math.sin(e.age * 2 + s) * 0.06);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 0.45, -r * 0.4, r * 1.05, -r * 0.05); ctx.quadraticCurveTo(r * 0.45, r * 0.2, 0, 0); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); outline(1.4);
    ctx.beginPath(); ctx.moveTo(r * 0.05, 0); ctx.quadraticCurveTo(r * 0.5, -r * 0.12, r * 0.95, -r * 0.05); ctx.strokeStyle = 'rgba(160,240,170,0.45)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }
  // the stalk: thick at the base, bending up to the head
  const base = [0, r * 0.55], mid = [r * 0.05 + (head[0] - r * 0.1) * 0.25, (base[1] + head[1]) / 2];
  taperPath([base, [lerp(base[0], mid[0], 0.5), lerp(base[1], mid[1], 0.5)], mid, [lerp(mid[0], head[0], 0.5) - r * 0.08, lerp(mid[1], head[1], 0.5)], head], u => r * (0.42 - 0.2 * u));
  ctx.fillStyle = vGrad(head[1], base[1], [[0, leafL], [1, leafD]]); ctx.fill(); outline(1.8);
  for (let i = 1; i <= 3; i++) {   // thorns on the stalk
    const u = i / 4.2, x = lerp(base[0], head[0], u) - r * 0.18, y = lerp(base[1], head[1], u);
    ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x - r * 0.18, y - r * 0.08); ctx.lineTo(x, y + 2); ctx.closePath(); ctx.fillStyle = '#f2ead0'; ctx.fill(); outline(0.8);
  }
  // the pod head with its maw toward the target
  ctx.save(); ctx.translate(head[0], head[1]);
  const R = r * 0.55, gape = P.open * 0.75;
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.9, 0, 0, TAU); ctx.fillStyle = vGrad(-R, R, [[0, '#7fe08f'], [0.5, leafL], [1, leafD]]); ctx.fill(); outline(2);
  // the maw: a wedge cut into the front, dark red inside, teeth on both jaws
  ctx.beginPath(); ctx.moveTo(-R * 0.05, 0); ctx.lineTo(R * 1.15, -R * (0.15 + gape)); ctx.lineTo(R * 1.15, R * (0.15 + gape)); ctx.closePath();
  ctx.fillStyle = '#2a0b12'; ctx.fill(); outline(1.2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(R * 0.5, 0, R * 0.8, '255,60,110', 0.3 + 0.5 * P.open); ctx.restore();
  ctx.fillStyle = '#f2ead0';
  for (let i = 0; i < 3; i++) {
    for (const s of [-1, 1]) {
      const u = 0.3 + i * 0.25, x = lerp(-R * 0.05, R * 1.1, u), y = s * lerp(0, R * (0.15 + gape), u);
      ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x, y - s * R * 0.22); ctx.lineTo(x + 2, y); ctx.closePath(); ctx.fill();
    }
  }
  markMuzzle(e, R * 0.9, 0);   // the vine leaves the maw
  ctx.beginPath(); ctx.arc(-R * 0.1, -R * 0.1, R * 0.7, -2.6, -1.5); ctx.strokeStyle = 'rgba(220,255,225,0.45)'; ctx.lineWidth = 1.4; ctx.stroke();   // a glossy highlight
  ctx.restore();
  ctx.restore();
}

Object.assign(PROFILE_ART, { thrall: drawThrallProfile, bulwark: drawBulwarkProfile, sporecap: drawSporecapProfile, lasher: drawLasherProfile });
Object.assign(PROFILE_SCALE, { bulwark: 1.2, sporecap: 1.15, lasher: 1.25 });   // the side bodies read as big as their top views
Object.assign(PROFILE_TOP, { thrall: -1.45, bulwark: -1.55, sporecap: -1.75, lasher: -1.95 });
PROFILE_ART.stoker = drawStokerProfile; PROFILE_TOP.stoker = -1.8;   // 0.97.02: a Thrall with a valve wheel on its back (16f)
