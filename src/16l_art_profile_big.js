// =====================================================================================
// §16l SIDE-VIEW ART, big models (0.85): Brute / Elite Brute, Flarecaster, and the three
// bosses. Same frame as 16k: +x = forward, +y = down, origin = the entity's ground point,
// feet at y ≈ +0.8 r. Stationary bosses (Kiln, Thornmother) face the camera instead of
// turning in profile: they never walk, so a front view reads better and keeps them symmetric.
//
// Animation rules used throughout (what the top-down art lacks):
//  - anticipation keeps building for the whole wind-up (big move first, then a slow creep and
//    a tremble), so a long wind-up never freezes on one pose;
//  - strikes take 3-5 frames, with a smear arc behind the weapon;
//  - follow-through: the weapon overshoots, the body lands heavy, then settles;
//  - secondary motion (capes, chains, lanterns, leaves) lags the body.
// Every pose is a pure function of (state, e.t), so the Codex pose sheet can show any frame.
// =====================================================================================
// --- depth for floor effects in side view (0.88) ------------------------------------------
// Floor telegraphs stay true circles on the floor (that is the hit area), but in side view a
// curtain of light rises from their rim and motes drift up inside, so they read as volumes.
function depthRim(x, y, R, a0, a1, rgb, k, motes = true) {
  if (R < 8) return;
  const H = Math.min(10 + 26 * k, R * 0.45 + 8), n = 6;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.setLineDash([]); ctx.lineCap = 'round';
  for (let j = 1; j <= n; j++) {
    const u = j / n;
    ctx.beginPath(); ctx.arc(x, y - u * H, R, a0, a1); ctx.strokeStyle = `rgba(${rgb},${(0.32 + 0.3 * k) * (1 - u) * (1 - u)})`; ctx.lineWidth = 2.2; ctx.stroke();
  }
  if (motes && ART_DETAIL) {
    const m = Math.min(14, 4 + Math.round(R / 12)), seed = (x * 7 + y * 13) | 0;
    for (let i = 0; i < m; i++) {
      const a = seed + i * 2.39996, d = R * Math.sqrt(((i * 0.618 + seed * 0.01) % 1)), ph = (AT * (0.5 + 0.4 * k) + i / m) % 1;
      const mx = x + Math.cos(a) * d, my = y + Math.sin(a) * d - ph * H * 1.6;
      ctx.fillStyle = `rgba(${rgb},${(0.35 + 0.5 * k) * (1 - ph)})`; ctx.fillRect(mx - 1, my - 1, 2, 2);
    }
  }
  ctx.restore();
}
const depthCircle = (x, y, R, rgb, k) => depthRim(x, y, R, 0, TAU, rgb, k);
// A blast in side view: a column of light up from the floor and debris thrown up.
function depthBurst(x, y, R, rgb, debris = '#ffd08a') {
  addP({ type: 'pillar', x, y, r: R, life: 0.32, color: rgb });
  for (let i = 0; i < Math.min(16, 5 + R / 8); i++) {
    const a = -Math.PI / 2 + fxRand(-0.9, 0.9), s = fxRand(160, 380);
    addP({ type: 'dot', x: x + fxRand(-R, R) * 0.4, y: y + fxRand(-R, R) * 0.2, vx: Math.cos(a) * s * 0.6, vy: Math.sin(a) * s, life: fxRand(0.45, 0.8), size: fxRand(1.8, 3.4), color: debris, drag: 1.2, grav: 900 });
  }
}
// Tall side-view bodies hide whatever stands just behind them (north on the map): when the
// player is there, the big ones turn see-through so you never lose yourself or a telegraph.
// How far above the ground point a side-view body reaches (r units, before ART_SCALE /
// PROFILE_SCALE). Used to put health bars, stagger stars and status effects on the body.
const PROFILE_TOP = { husk: -1.35, stalker: -0.85, bonecaller: -1.75, swarmer: -0.75, hexer: -2.0, brute: -1.35, elite: -1.6,
  flarecaster: -2.3, warden: -2.6, kiln: -2.75, thorn: -3.2 };
const sideArtOn = o => o === G.player || !!(o && o.type && PROFILE_ART[o.type]);
function profileTopY(e, y) { return y + (PROFILE_TOP[e.type] || -1.2) * e.r * (ART_SCALE[e.type] || 1) * (PROFILE_SCALE[e.type] || 1); }
// The circle status effects are laid out on: the body's box in side view, the hitbox otherwise.
function statusFrame(e, x, y) {
  const sc = ART_SCALE[e.type] || 1;
  if (!sideArtOn(e)) return { x, y, r: e.r * sc };
  const top = profileTopY(e, y), bot = y + e.r * 0.8 * sc, h = (bot - top) / 2;
  return { x, y: (top + bot) / 2, r: Math.min(h * 0.9, e.r * sc * 1.25) };
}
function profileOcclusion(e) {
  if (silDrawing) return 1;   // 0.97.24: the outline scan wants the full body
  const p = G.player;
  if (!p || p.dead || e.r < 20 || p.y >= e.y) return 1;
  const sc = ART_SCALE[e.type] || 1, w = e.r * sc * (e.def.boss ? 1.4 : 1.1), h = e.r * sc * (e.def.boss ? 2.8 : 2.2);
  return Math.abs(p.x - e.x) < w && e.y - p.y < h ? 0.45 : 1;
}
const easeInOut = u => u * u * (3 - 2 * u);
const easeIn2 = u => u * u;
const easeOut2 = u => 1 - (1 - u) * (1 - u);
const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);       // 0..1 progress of u through [a, b]
const lerpPose = (A, B, u) => { const o = {}; for (const k in A) o[k] = typeof A[k] === 'number' && typeof B[k] === 'number' ? lerp(A[k], B[k], u) : (u < 0.5 ? A[k] : B[k]); return o; };

// Tapered, slightly bulging limb or tentacle along a polyline: w(u) gives the width at 0..1.
function taperPath(pts, wf) {
  const n = pts.length, Lp = [], Rp = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = wf(i / (n - 1)) / 2;
    Lp.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); Rp.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  smoothShape(ctx, Lp.concat(Rp.reverse()), true);
}
// Two-bone limb (root -> joint -> end) as one muscled shape; the joint bends to `bend` side.
function jointPts(a, c, len, bend) {
  const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1, half = Math.min(d / 2, len);
  const h = Math.sqrt(Math.max(0, len * len - half * half)) * bend;
  return [(a[0] + c[0]) / 2 - dy / d * h, (a[1] + c[1]) / 2 + dx / d * h];
}
function muscleLimb(a, c, len, bend, w0, wMid, w1, fill, olw = 2) {
  const j = jointPts(a, c, len, bend);
  const pts = [a, [lerp(a[0], j[0], 0.5), lerp(a[1], j[1], 0.5)], j, [lerp(j[0], c[0], 0.5), lerp(j[1], c[1], 0.5)], c];
  taperPath(pts, u => u < 0.5 ? lerp(w0, wMid, u * 2) : lerp(wMid, w1, (u - 0.5) * 2));
  ctx.fillStyle = fill; ctx.fill(); outline(olw);
  return j;
}
// Motion smear: a fading crescent swept by a weapon tip around a pivot, from angle a0 to a1.
function smearArc(px, py, rad, a0, a1, w, rgb, alpha) {
  if (alpha <= 0.02 || Math.abs(a1 - a0) < 0.05) return;
  const n = 14, pts = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([px + Math.cos(a) * rad, py + Math.sin(a) * rad]); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  taperPath(pts, u => w * u * u);
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[n][0], pts[n][1]);
  g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${alpha})`);
  ctx.fillStyle = g; ctx.fill(); ctx.restore();
}
function tremble(amount) { if (amount > 0.01) ctx.translate(fxRand(-1, 1) * amount, fxRand(-1, 1) * amount * 0.6); }
function eyeGlow(x, y, rad, rgb, a, core = '#fff4e8') {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, rad * 3.2, rgb, a); ctx.restore();
  circlePath(ctx, x, y, rad); ctx.fillStyle = core; ctx.fill();
}
// Biome trim (moss / embers) for recoloured crypt foes in side view: clumps on the given back points.
function profileTrim(kind, pts, r, id) {
  if (!kind) return;
  const R = mulberry32(id * 7919 + 31);
  if (kind === 'ember') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    pts.forEach(([x, y], i) => { const fl = 0.55 + 0.45 * Math.sin(AT * (5 + i) + i * 2.1); glow(x, y, r * 0.35, '255,130,40', 0.55 * fl); circlePath(ctx, x, y, r * 0.07); ctx.fillStyle = `rgba(255,${190 + Math.round(50 * fl)},120,${0.9 * fl})`; ctx.fill(); });
    ctx.restore();
  } else if (kind === 'moss') {
    pts.forEach(([x, y], i) => {
      ctx.beginPath(); ctx.ellipse(x, y, r * (0.16 + R() * 0.08), r * 0.1, R() - 0.5, 0, TAU); ctx.fillStyle = 'rgba(78,128,60,0.95)'; ctx.fill(); outline(1);
      if (i % 2 === 0) {   // a leaf sprouting, swaying
        const sw = Math.sin(AT * 2.2 + id + i) * 0.2;
        ctx.save(); ctx.translate(x, y - r * 0.05); ctx.rotate(-1.9 + sw);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 0.2, -r * 0.13, r * 0.4, 0); ctx.quadraticCurveTo(r * 0.2, r * 0.13, 0, 0);
        ctx.fillStyle = '#6fb04e'; ctx.fill(); outline(1); ctx.restore();
      }
    });
  }
}

// =====================================================================================
// BRUTE / ELITE BRUTE: a hunched ape-like hulk on its knuckles. The slam is a two-fist
// hammer blow: fists rise over the head for the whole wind-up, crash down in the last
// frames (the hit lands as they touch the floor), then the body heaves before rising.
// =====================================================================================
function bruteSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t;
  // fist targets are in torso space (r units); lean rotates the upper body about the hip
  const N = { lean: 0, rise: 0, crouch: 0.1, fx: 0.66, fy: 0.5, fx2: 0.36, fy2: 0.5, head: 0.08, chest: 0, squash: 0, shake: 0, smear: 0, smearK: 0 };
  const UP = { lean: -0.42, rise: -0.1, crouch: -0.05, fx: 0.18, fy: -2.0, fx2: 0.05, fy2: -1.98, head: -0.3, chest: 1, squash: 0, shake: 0, smear: 0, smearK: 0 };
  const DOWN = { lean: 0.38, rise: 0.04, crouch: 0.45, fx: 1.05, fy: 0.5, fx2: 0.88, fy2: 0.5, head: 0.22, chest: 1, squash: 0, shake: 0, smear: 0, smearK: 0 };
  if (st === 'windup') {
    const u = clamp(t / c.windup, 0, 1);
    if (u < 0.86) {   // rear up; the last stretch is a slow creep further back with a growing tremble
      const P = lerpPose(N, UP, easeOut2(seg(u, 0, 0.62))), b = seg(u, 0.62, 0.86);
      P.fx -= 0.12 * b; P.fx2 -= 0.12 * b; P.lean -= 0.06 * b; P.shake = b * 2.4;
      return P;
    }
    const d = easeIn2(seg(u, 0.86, 1));   // the hammer comes down: the hit lands as the fists touch the floor
    const P = lerpPose({ ...UP, fx: UP.fx - 0.12, fx2: UP.fx2 - 0.12, lean: UP.lean - 0.06 }, DOWN, d); P.smear = 1; P.smearK = d;
    return P;
  }
  if (st === 'recover') {
    const R = c.recovery, H = R * 0.5;
    if (t < H) {   // squash on impact, then the shoulders heave
      const P = { ...DOWN }, sq = Math.max(0, 1 - t / 0.16);
      P.squash = sq; P.chest = 1 - t / H; P.head += Math.sin(t * 10) * 0.04; P.lean += Math.sin(t * 10) * 0.02 + 0.06 * sq;
      if (t < 0.07) { P.smear = 1; P.smearK = 1; P.smearFade = 1 - t / 0.07; }
      return P;
    }
    return lerpPose(DOWN, N, easeInOut(seg(t, H, R)));
  }
  if (st === 'stagger') { const u = clamp(t / 0.35, 0, 1); return { ...N, lean: lerp(-0.3, 0, easeOut2(u)), head: -0.25 * (1 - u) }; }
  return N;
}
function drawBruteProfile(e) {
  const r = e.r, st = e.state, elite = e.def.elite, P = bruteSidePose(e);
  const moving = st === 'chase', w = moving ? e.age * 6.5 + e.bob : 0;
  const wind = st === 'windup' ? clamp(e.t / e.def.cfg.windup, 0, 1) : 0;
  ctx.save();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (elite) glow(0, -r * 0.5, r * 2.8, '255,179,71', 0.3 + 0.12 * Math.sin(AT * 5));
  if (wind > 0) glow(0, -r * 0.6, r * 2.6, '255,45,85', 0.35 * wind);
  ctx.restore();
  tremble(P.shake);
  profileShadow(r, 1.35);
  ctx.scale(facingSign(e.face), 1);
  hitSquash(e, 0.8);
  if (P.squash > 0) { ctx.translate(0, r * 0.8); ctx.scale(1 + 0.14 * P.squash, 1 - 0.16 * P.squash); ctx.translate(0, -r * 0.8); }
  const skin = elite ? pc('#b9703f') : pc('#a5503a'), skinD = elite ? pc('#7a3e1c') : pc('#6b3322'), skinM = elite ? pc('#a75c30') : pc('#8e412d'), skinL = elite ? pc('#eab094') : pc('#e7a08a');
  const plate = pc('#4f4572'), plateD = pc('#2a2340'), plateL = pc('#8a7fa8'), rivet = pc('#cfc6e8');
  const bob = moving ? -Math.abs(Math.sin(w)) * r * 0.07 : 0;
  const hip = [-r * 0.22, r * (0.12 + 0.24 * P.crouch) + r * P.rise + bob];
  // legs: short, bowed and thick; far one first
  const leg = (ph, col, far) => {
    const fx = moving ? -r * 0.22 + Math.sin(ph) * r * 0.34 : (far ? -r * 0.55 : r * 0.05) + P.crouch * r * (far ? -0.12 : 0.18);
    const fy = r * 0.8 - (moving ? Math.max(0, Math.cos(ph)) * r * 0.15 : 0);
    muscleLimb([hip[0] + (far ? -r * 0.06 : r * 0.06), hip[1]], [fx, fy - r * 0.12], r * 0.48, -1, r * 0.58, r * 0.42, r * 0.3, col, 2.2);
    smoothShape(ctx, [[fx - r * 0.2, fy], [fx - r * 0.18, fy - r * 0.2], [fx + r * 0.12, fy - r * 0.18], [fx + r * 0.32, fy - r * 0.02]]);
    ctx.fillStyle = skinD; ctx.fill(); outline(1.8);
  };
  leg(w + Math.PI, skinD, true);
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(P.lean); ctx.translate(-hip[0], -hip[1]);
  const top = hip[1] - r * 1.25;   // torso-local vertical reference
  const shN = [r * 0.3, top + r * 0.52], shF = [r * 0.14, top + r * 0.48];
  const fistAt = (fx, fy, ph) => {
    const sw = moving ? Math.sin(ph) * r * 0.3 : 0, lift = moving ? Math.max(0, -Math.cos(ph)) * r * 0.14 : 0;
    return [fx * r + sw, hip[1] + fy * r - r * 0.12 - lift];
  };
  const drawArm = (sh, target, far) => {
    const col = far ? skinD : skin, colF = far ? skinM : skin;
    const el = muscleLimb(sh, target, r * 0.64, 1, r * 0.56, r * 0.44, r * 0.62, col, 2.4);
    // iron cuff around the forearm
    const ca = Math.atan2(target[1] - el[1], target[0] - el[0]), cx = lerp(el[0], target[0], 0.62), cy = lerp(el[1], target[1], 0.62);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ca); roundRectPath(ctx, -r * 0.11, -r * 0.33, r * 0.22, r * 0.66, r * 0.05);
    ctx.fillStyle = far ? plateD : plate; ctx.fill(); outline(1.4); ctx.restore();
    // fist: knuckles forward-down; a thumb on top
    ctx.save(); ctx.translate(target[0], target[1]); ctx.rotate(ca - Math.PI / 2); ctx.scale(1.22, 1.22);
    smoothShape(ctx, [[-r * 0.3, -r * 0.12], [-r * 0.22, -r * 0.28], [r * 0.2, -r * 0.3], [r * 0.33, -r * 0.05], [r * 0.3, r * 0.26], [-r * 0.05, r * 0.36], [-r * 0.3, r * 0.2]]);
    ctx.fillStyle = vGrad(-r * 0.3, r * 0.36, [[0, far ? skin : skinL], [0.6, colF], [1, skinD]]); ctx.fill(); outline(2);
    ctx.strokeStyle = 'rgba(40,12,6,0.55)'; ctx.lineWidth = 1.3; ctx.beginPath();
    for (let i = 0; i < 3; i++) { const yy = r * (0.02 + i * 0.1); ctx.moveTo(r * 0.04, yy); ctx.quadraticCurveTo(r * 0.2, yy + r * 0.03, r * 0.3, yy - r * 0.02); }
    ctx.stroke();
    ctx.restore();
  };
  drawArm(shF, fistAt(P.fx2, P.fy2, w + Math.PI), true);
  // torso: hump behind the shoulders, chest forward, small waist
  const tor = [[-r * 0.55, hip[1] + r * 0.12], [-r * 0.78, top + r * 1.05], [-r * 0.72, top + r * 0.5], [-r * 0.32, top + r * 0.05], [r * 0.22, top + r * 0.12],
    [r * 0.58, top + r * 0.45], [r * 0.62, top + r * 0.85], [r * 0.4, hip[1] - r * 0.05], [r * 0.02, hip[1] + r * 0.2]];
  smoothShape(ctx, tor);
  ctx.fillStyle = vGrad(top, hip[1] + r * 0.2, [[0, skinL], [0.3, skin], [0.75, skinM], [1, skinD]]); ctx.fill(); outline(2.6);
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.ellipse(r * 0.35, hip[1] - r * 0.25, r * 0.4, r * 0.3, 0.3, 0, TAU); ctx.fillStyle = 'rgba(30,8,4,0.25)'; ctx.fill();   // belly shade
  ctx.beginPath(); ctx.ellipse(-r * 0.35, top + r * 0.35, r * 0.4, r * 0.18, -0.5, 0, TAU); ctx.fillStyle = 'rgba(255,220,200,0.18)'; ctx.fill();   // rim light on the hump
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,12,6,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath();   // pec and ab lines
  ctx.moveTo(r * 0.55, top + r * 0.75); ctx.quadraticCurveTo(r * 0.25, top + r * 0.8, r * 0.2, top + r * 0.6);
  ctx.moveTo(r * 0.42, hip[1] - r * 0.25); ctx.quadraticCurveTo(r * 0.25, hip[1] - r * 0.2, r * 0.25, hip[1] - r * 0.02); ctx.stroke();
  // a chain across the back
  ctx.strokeStyle = plateD; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { const u = i / 5, cx = lerp(-r * 0.66, r * 0.15, u), cy = lerp(top + r * 0.8, top + r * 0.2, u) + Math.sin(u * Math.PI) * r * 0.08; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.07, r * 0.045, -0.6, 0, TAU); ctx.stroke(); }
  if (elite) {   // slag horns along the hump, glowing cracks
    for (let i = 0; i < 3; i++) {
      const bx = -r * 0.62 + i * r * 0.3, by = top + r * (0.42 - i * 0.14);
      ctx.beginPath(); ctx.moveTo(bx - r * 0.1, by + r * 0.08); ctx.quadraticCurveTo(bx - r * 0.08, by - r * 0.28, bx - r * 0.25, by - r * 0.42); ctx.lineTo(bx + r * 0.1, by + r * 0.02); ctx.closePath();
      ctx.fillStyle = pc('#7a3e1c'); ctx.fill(); outline(1.5);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(bx - r * 0.23, by - r * 0.38, r * 0.25, '255,179,71', 0.7 + 0.3 * Math.sin(AT * 6 + i)); ctx.restore();
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,190,90,${0.55 + 0.25 * Math.sin(AT * 5)})`; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(-r * 0.5, top + r * 0.75); ctx.lineTo(-r * 0.35, top + r * 0.95); ctx.lineTo(-r * 0.42, hip[1] - r * 0.1);
    ctx.moveTo(r * 0.1, top + r * 0.95); ctx.lineTo(r * 0.2, hip[1] - r * 0.3); ctx.stroke(); ctx.restore();
  }
  profileTrim(FOE_SKIN && FOE_SKIN.trim, [[-r * 0.6, top + r * 0.45], [-r * 0.25, top + r * 0.12], [-r * 0.72, top + r * 0.85]], r, e.id);
  // head: low and forward of the shoulders; heavy brow, underbite with tusks
  ctx.save(); ctx.translate(r * 0.72, top + r * 0.48); ctx.rotate(P.head);
  smoothShape(ctx, [[-r * 0.28, -r * 0.2], [r * 0.12, -r * 0.3], [r * 0.38, -r * 0.12], [r * 0.4, r * 0.12], [r * 0.2, r * 0.3], [-r * 0.15, r * 0.28], [-r * 0.32, r * 0.05]]);
  ctx.fillStyle = vGrad(-r * 0.3, r * 0.3, [[0, skinL], [0.5, skin], [1, skinD]]); ctx.fill(); outline(2);
  smoothShape(ctx, [[-r * 0.05, -r * 0.18], [r * 0.3, -r * 0.2], [r * 0.42, -r * 0.06], [r * 0.08, -r * 0.04]]);   // brow ridge
  ctx.fillStyle = skinM; ctx.fill(); outline(1.4);
  const hot = st === 'windup' ? 0.45 + 0.55 * wind : 0.35;
  eyeGlow(r * 0.24, r * 0.02, r * 0.055, elite ? '255,190,90' : '255,90,60', hot, elite ? '#fff1c8' : '#ffd6b8');
  ctx.beginPath(); ctx.moveTo(r * 0.0, r * 0.22); ctx.quadraticCurveTo(r * 0.25, r * 0.3, r * 0.4, r * 0.18); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 1.6; ctx.stroke();   // jaw line
  ctx.beginPath(); ctx.moveTo(r * 0.24, r * 0.24); ctx.lineTo(r * 0.3, r * 0.02); ctx.lineTo(r * 0.36, r * 0.2); ctx.closePath(); ctx.fillStyle = '#f4ead4'; ctx.fill(); outline(1.1);   // tusk
  ctx.restore();
  // near shoulder: a riveted iron pauldron breaks the round silhouette
  ctx.beginPath(); ctx.ellipse(shN[0], shN[1], r * 0.36, r * 0.34, 0, 0, TAU); ctx.fillStyle = skin; ctx.fill(); outline(2);
  smoothShape(ctx, [[shN[0] - r * 0.45, shN[1] + r * 0.05], [shN[0] - r * 0.35, shN[1] - r * 0.32], [shN[0] + r * 0.05, shN[1] - r * 0.46], [shN[0] + r * 0.42, shN[1] - r * 0.25], [shN[0] + r * 0.45, shN[1] + r * 0.05], [shN[0], shN[1] - r * 0.12]]);
  ctx.fillStyle = vGrad(shN[1] - r * 0.46, shN[1] + r * 0.05, [[0, plateL], [0.55, plate], [1, plateD]]); ctx.fill(); outline(2);
  ctx.fillStyle = rivet; for (let i = 0; i < 3; i++) { circlePath(ctx, shN[0] - r * 0.25 + i * r * 0.25, shN[1] - r * 0.2 - Math.sin(i / 2 * Math.PI) * r * 0.1, 1.8); ctx.fill(); }
  const fN = fistAt(P.fx, P.fy, w);
  if (P.smear) { const a1 = Math.atan2(fN[1] - shN[1], fN[0] - shN[0]); smearArc(shN[0], shN[1], Math.hypot(fN[0] - shN[0], fN[1] - shN[1]), -2.0, lerp(-2.0, a1, P.smearK), r * 0.7, elite ? '255,200,120' : '255,190,160', 0.5 * (P.smearFade === undefined ? 1 : P.smearFade)); }
  drawArm([shN[0] + r * 0.05, shN[1] + r * 0.05], fN, false);
  ctx.restore();
  leg(w, skin, false);
  ctx.restore();
}

// =====================================================================================
// FLARECASTER: a stooped stoker with a clay furnace strapped to its back (chimney and
// all), throwing pots with a long ladle. The ladle cocks back during the cast and whips
// over the head in the last frames; the pot leaves exactly when the game spawns it.
// =====================================================================================
function flareSidePose(e) {
  const c = e.def.cfg, st = e.state, t = e.t;
  const N = { lean: 0.08, la: 5.18, hx: 0.45, hy: 0.35, pot: 1, heat: 0, crouch: 0, smear: 0 };   // la grows clockwise through 'up' (4.71)
  if (st === 'cast') {
    const u = clamp(t / c.castTime, 0, 1);
    const COCK = { lean: -0.28, la: 2.5, hx: -0.15, hy: -0.55, pot: 1, heat: 1, crouch: 0.25, smear: 0 };
    if (u < 0.78) { const P = lerpPose(N, COCK, easeOut2(seg(u, 0, 0.6))); P.la -= 0.22 * seg(u, 0.6, 0.78); P.heat = u; return P; }
    const THROW = { lean: 0.3, la: 5.6, hx: 0.6, hy: -0.75, pot: 1, heat: 1, crouch: 0.05, smear: 0 };
    const P = lerpPose({ ...COCK, la: COCK.la - 0.22 }, THROW, easeIn2(seg(u, 0.78, 1))); P.smear = 1; P.smearA0 = COCK.la - 0.22; return P;
  }
  if (st === 'recover') {   // follow-through: the empty ladle swings on down, then comes back
    const u = clamp(t / 0.4, 0, 1);
    const FT = { lean: 0.32, la: 7.2, hx: 0.75, hy: 0.3, pot: 0, heat: 0.4, crouch: 0.15, smear: 0 };
    const THROW = { lean: 0.3, la: 5.6, hx: 0.6, hy: -0.75, pot: 0, heat: 1, crouch: 0.05, smear: 0 };
    if (u < 0.35) { const P = lerpPose(THROW, FT, easeOut2(seg(u, 0, 0.35))); P.smear = 1; P.smearA0 = 5.6; return P; }
    const P = lerpPose(FT, N, easeInOut(seg(u, 0.35, 1))); P.pot = u > 0.8 ? 1 : 0; return P;
  }
  if (st === 'stagger') { const u = clamp(t / c.staggerTime, 0, 1); return { ...N, lean: lerp(-0.35, 0.08, easeOut2(u)), la: lerp(7.4, 5.18, u), pot: 0, spill: 1 - u }; }
  return N;
}
function drawFlarecasterProfile(e) {
  const r = e.r, st = e.state, P = flareSidePose(e);
  const moving = st === 'move', w = moving ? e.age * 9 + e.bob : 0;
  ctx.save();
  if (st === 'cast') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r, r * 2.4, '255,120,40', 0.3 * P.heat); ctx.restore(); }
  profileShadow(r, 0.95);
  ctx.scale(facingSign(e.face), 1);
  hitSquash(e);
  const bob = moving ? -Math.abs(Math.sin(w)) * r * 0.08 : 0, hip = [-r * 0.05, r * 0.1 + P.crouch * r * 0.2 + bob];
  const robe = '#7b3f22', robeD = '#4a2212', clay = '#b5653a', clayD = '#6e3519', clayL = '#e09a62';
  const leg = (ph, col) => {
    const fx = moving ? Math.sin(ph) * r * 0.35 : (ph > 1 ? -r * 0.3 : r * 0.22), fy = r * 0.8 - (moving ? Math.max(0, Math.cos(ph)) * r * 0.18 : 0);
    muscleLimb(hip, [fx, fy - r * 0.08], r * 0.48, -1, r * 0.34, r * 0.28, r * 0.22, col, 1.6);
    ctx.beginPath(); ctx.ellipse(fx + r * 0.1, fy - r * 0.05, r * 0.24, r * 0.1, 0, 0, TAU); ctx.fillStyle = '#2a1a12'; ctx.fill(); outline(1.3);
  };
  leg(w + Math.PI, robeD);
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(P.lean); ctx.translate(-hip[0], -hip[1]);
  const sh = [r * 0.2, -r * 0.85];
  // far arm: holds the strap
  muscleLimb([sh[0] - r * 0.15, sh[1]], [r * 0.25, -r * 0.2], r * 0.42, 1, r * 0.26, r * 0.22, r * 0.18, robeD, 1.4);
  // the furnace pack: clay dome with a chimney, door glowing; sits on the back
  const heat = 0.5 + 0.5 * P.heat, fl = 0.8 + 0.2 * Math.sin(AT * 11 + e.id);
  ctx.save(); ctx.translate(-r * 0.62, -r * 0.95);
  roundRectPath(ctx, r * 0.12, -r * 1.25, r * 0.34, r * 0.9, r * 0.08); ctx.fillStyle = vGrad(-r * 1.25, 0, [[0, '#5a3a2a'], [1, '#2a1a12']]); ctx.fill(); outline(1.6);   // chimney
  ctx.beginPath(); ctx.ellipse(r * 0.29, -r * 1.25, r * 0.2, r * 0.07, 0, 0, TAU); ctx.fillStyle = '#1a0e08'; ctx.fill(); outline(1.2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.29, -r * 1.3, r * 0.5, '255,150,50', 0.45 * heat * fl); ctx.restore();
  smoothShape(ctx, [[-r * 0.55, r * 0.5], [-r * 0.62, -r * 0.05], [-r * 0.35, -r * 0.55], [r * 0.15, -r * 0.62], [r * 0.5, -r * 0.25], [r * 0.52, r * 0.45]]);
  ctx.fillStyle = vGrad(-r * 0.62, r * 0.5, [[0, clayL], [0.45, clay], [1, clayD]]); ctx.fill(); outline(2);
  ctx.strokeStyle = 'rgba(60,25,10,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-r * 0.58, r * 0.1); ctx.quadraticCurveTo(0, r * 0.02, r * 0.5, r * 0.1); ctx.stroke();
  roundRectPath(ctx, -r * 0.32, -r * 0.05, r * 0.4, r * 0.38, r * 0.12); ctx.fillStyle = `rgba(255,${150 + 60 * heat * fl | 0},60,1)`; ctx.fill(); outline(1.4);   // the door
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(-r * 0.12, r * 0.14, r * 0.7, '255,140,40', 0.55 * heat * fl); ctx.restore();
  ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-r * 0.25 + i * r * 0.13, -r * 0.02); ctx.lineTo(-r * 0.25 + i * r * 0.13, r * 0.3); } ctx.stroke();
  ctx.restore();
  // body: hooded robe and a leather apron, stooped forward
  smoothShape(ctx, [[-r * 0.38, hip[1] + r * 0.1], [-r * 0.45, -r * 0.55], [-r * 0.1, -r * 1.05], [r * 0.32, -r * 0.95], [r * 0.48, -r * 0.4], [r * 0.38, hip[1] + r * 0.15]]);
  ctx.fillStyle = vGrad(-r * 1.05, r * 0.3, [[0, '#a8603a'], [0.5, robe], [1, robeD]]); ctx.fill(); outline(2);
  smoothShape(ctx, [[r * 0.05, -r * 0.55], [r * 0.45, -r * 0.45], [r * 0.5, hip[1] + r * 0.2], [r * 0.1, hip[1] + r * 0.25]]);
  ctx.fillStyle = '#3a2416'; ctx.fill(); outline(1.4);
  ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.85); ctx.lineTo(r * 0.3, -r * 0.2); ctx.stroke();   // pack strap
  // head: deep hood, goggles lit by the fire
  ctx.save(); ctx.translate(r * 0.32, -r * 1.05);
  smoothShape(ctx, [[-r * 0.38, -r * 0.05], [-r * 0.2, -r * 0.42], [r * 0.18, -r * 0.4], [r * 0.4, -r * 0.08], [r * 0.3, r * 0.22], [-r * 0.2, r * 0.25]]);
  ctx.fillStyle = vGrad(-r * 0.4, r * 0.25, [[0, '#b06a40'], [1, robeD]]); ctx.fill(); outline(1.8);
  ctx.beginPath(); ctx.ellipse(r * 0.18, -r * 0.02, r * 0.17, r * 0.2, 0, 0, TAU); ctx.fillStyle = '#140a06'; ctx.fill();
  eyeGlow(r * 0.25, -r * 0.05, r * 0.07, '255,195,90', 0.5 + 0.4 * P.heat, '#ffe7a8');
  ctx.restore();
  // throwing arm with the ladle and its pot
  const hand = [sh[0] + P.hx * r, sh[1] + P.hy * r];   // hy: below the shoulder (negative = above)
  const ladleL = r * 1.25, la = P.la, tip = [hand[0] + Math.cos(la) * ladleL, hand[1] + Math.sin(la) * ladleL];
  if (P.smear) smearArc(hand[0], hand[1], ladleL, P.smearA0, la, r * 0.45, '255,170,80', 0.6);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hand[0] - Math.cos(la) * r * 0.15, hand[1] - Math.sin(la) * r * 0.15); ctx.lineTo(tip[0], tip[1]);
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(la);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.26, -Math.PI * 0.95, Math.PI * 0.05, true); ctx.closePath(); ctx.fillStyle = '#4a3a30'; ctx.fill(); outline(1.4);   // the cup
  if (P.pot) {
    ctx.rotate(-la);
    markMuzzle(e, 0, -r * 0.16);   // the pot leaves the ladle from here
    circlePath(ctx, 0, -r * 0.16, r * 0.24); ctx.fillStyle = vGrad(-r * 0.4, r * 0.08, [[0, '#ffe08a'], [0.5, '#ff9a3a'], [1, '#a8401a']]); ctx.fill(); outline(1.4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r * 0.2, r * 0.8, '255,150,50', 0.5 + 0.4 * P.heat * fl); ctx.restore();
  }
  ctx.restore();
  if (P.spill) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = la + (i - 2) * 0.3; glow(tip[0] + Math.cos(a) * r * 0.4 * (1 - P.spill + 0.5), tip[1] + Math.sin(a) * r * 0.4, r * 0.3, '255,140,40', 0.6 * P.spill); } ctx.restore(); }
  muscleLimb(sh, hand, r * 0.52, 1, r * 0.3, r * 0.26, r * 0.2, robe, 1.6);
  circlePath(ctx, hand[0], hand[1], r * 0.14); ctx.fillStyle = '#3a2416'; ctx.fill(); outline(1.2);
  ctx.restore();
  leg(w, robe);
  ctx.restore();
}

// =====================================================================================
// THE HOLLOW WARDEN: a towering gaoler in profile. Ribcage chest lit from inside, horned
// helm, spiked pauldrons, a tattered cape and a lantern on the belt; a two-handed maul.
// Pose: lean (upper body about the hip), crouch, rise (air height), maul angle `th` (0 =
// forward, -PI/2 = straight up, PI = back), grip offset from the near shoulder (gx, gy).
// =====================================================================================
const WARDEN_SIDE = {
  REST: { lean: 0.06, crouch: 0.1, rise: 0, th: 2.45, gx: 0.05, gy: 0.9, fF: 0.3, fB: -0.32, lift: 0, head: 0.05, chest: 0, jaw: 0, shake: 0 },
  COCK: { lean: -0.24, crouch: 0.3, rise: 0, th: -2.5, gx: -0.5, gy: -0.42, fF: 0.62, fB: -0.5, lift: 0, head: -0.12, chest: 0.4, jaw: 0.2, shake: 0 },
  SWEPT: { lean: 0.4, crouch: 0.4, rise: 0, th: 0.95, gx: 0.9, gy: 0.5, fF: 0.78, fB: -0.62, lift: 0, head: 0.18, chest: 0.3, jaw: 0.4, shake: 0 },
  BCOCK: { lean: 0.34, crouch: 0.42, rise: 0, th: 1.3, gx: 0.8, gy: 0.62, fF: 0.75, fB: -0.6, lift: 0, head: 0.2, chest: 0.4, jaw: 0.2, shake: 0 },
  BSWEPT: { lean: -0.3, crouch: 0.22, rise: 0, th: -2.35, gx: -0.25, gy: -0.62, fF: 0.6, fB: -0.5, lift: 0, head: -0.2, chest: 0.3, jaw: 0.4, shake: 0 },
  STOMP_UP: { lean: -0.16, crouch: 0.05, rise: 0, th: -0.7, gx: 0.38, gy: 0.05, fF: 0.42, fB: -0.25, lift: 0.75, head: -0.05, chest: 0.3, jaw: 0.1, shake: 0 },
  STOMP_DN: { lean: 0.12, crouch: 0.42, rise: 0, th: -0.45, gx: 0.42, gy: 0.2, fF: 0.62, fB: -0.32, lift: 0, head: 0.12, chest: 0.3, jaw: 0.5, shake: 0 },
  CHARGE_W: { lean: 0.36, crouch: 0.48, rise: 0, th: 2.95, gx: -0.12, gy: 0.68, fF: 0.45, fB: -0.65, lift: 0, head: 0.42, chest: 0.6, jaw: 0, shake: 0 },
  CHARGE: { lean: 0.52, crouch: 0.3, rise: 0, th: 3.05, gx: -0.2, gy: 0.6, fF: 0.3, fB: -0.3, lift: 0, head: 0.45, chest: 0.6, jaw: 0.3, shake: 0 },
  STUN: { lean: -0.22, crouch: 0.28, rise: 0, th: 1.32, gx: 0.5, gy: 0.62, fF: 0.45, fB: -0.42, lift: 0, head: -0.3, chest: 0, jaw: 0.6, shake: 0 },
  RAISE: { lean: -0.22, crouch: 0.12, rise: 0, th: -1.62, gx: 0.12, gy: -0.82, fF: 0.42, fB: -0.42, lift: 0, head: -0.25, chest: 1, jaw: 0.5, shake: 0 },
  SMASH: { lean: 0.34, crouch: 0.45, rise: 0, th: 1.15, gx: 0.72, gy: 0.5, fF: 0.6, fB: -0.5, lift: 0, head: 0.2, chest: 1, jaw: 0.7, shake: 0 },
  SLAM_UP: { lean: -0.18, crouch: 0.1, rise: 0, th: -1.95, gx: -0.12, gy: -0.72, fF: 0.5, fB: -0.45, lift: 0, head: -0.15, chest: 0.5, jaw: 0.2, shake: 0 },
  PLANT: { lean: -0.12, crouch: 0.2, rise: 0, th: 1.57, gx: 0.6, gy: -0.05, fF: 0.38, fB: -0.4, lift: 0, head: -0.45, chest: 1, jaw: 1, shake: 0 },
  CROUCH: { lean: 0.18, crouch: 0.62, rise: 0, th: -2.4, gx: -0.35, gy: -0.45, fF: 0.42, fB: -0.45, lift: 0, head: 0.1, chest: 0.4, jaw: 0, shake: 0 },
  AIR_UP: { lean: -0.2, crouch: -0.05, rise: 0, th: -2.0, gx: -0.2, gy: -0.62, fF: 0.25, fB: -0.2, lift: 0.4, head: -0.15, chest: 0.5, jaw: 0.4, shake: 0 },
  AIR_DN: { lean: 0.32, crouch: 0.1, rise: 0, th: 1.0, gx: 0.75, gy: 0.45, fF: 0.45, fB: -0.4, lift: 0.25, head: 0.2, chest: 0.6, jaw: 0.7, shake: 0 },
  LAND: { lean: 0.38, crouch: 0.68, rise: 0, th: 1.18, gx: 0.75, gy: 0.55, fF: 0.65, fB: -0.6, lift: 0, head: 0.25, chest: 0.5, jaw: 0.5, shake: 0 },
  ROAR: { lean: -0.32, crouch: 0.15, rise: 0, th: -1.75, gx: 0.15, gy: -0.85, fF: 0.5, fB: -0.5, lift: 0, head: -0.55, chest: 1, jaw: 1, shake: 0 },
};
function wardenSidePose(e) {
  const B = CONFIG.boss, W = WARDEN_SIDE, st = e.state, t = e.t, T = x => bossT(e, x);
  const k = x => clamp(t / x, 0, 1);
  const withSmear = (P, a0, a1, fade = 1) => { P.smear = [a0, a1, fade]; return P; };
  switch (st) {
    case 'intro': { const u = k(B.introTime); const P = lerpPose(W.REST, W.ROAR, easeInOut(seg(u, 0.55, 0.85))); P.sink = 1 - easeOut2(seg(u, 0, 0.6)); return P; }
    case 'transition': { const u = k(B.phaseTransition); const P = lerpPose(W.REST, W.ROAR, easeOut2(seg(u, 0, 0.25))); P.shake = 2.5 * seg(u, 0.1, 0.4) * (1 - seg(u, 0.8, 1)); return P; }
    case 'sweep_w': {
      const u = k(T(B.sweep.windup) * (e.backswing ? 0.6 : 1));
      if (e.backswing) { const P = lerpPose(W.SWEPT, W.BCOCK, easeOut2(seg(u, 0, 0.6))); P.th += 0.18 * seg(u, 0.6, 1); P.shake = 2 * seg(u, 0.6, 1); return P; }
      // big pull back in the first 60%, then it keeps coiling with a growing tremble
      const P = lerpPose(W.REST, W.COCK, easeInOut(seg(u, 0, 0.6))), c = seg(u, 0.6, 1);
      P.th -= 0.32 * c; P.gx -= 0.12 * c; P.lean -= 0.08 * c; P.crouch += 0.06 * c; P.shake = 2.6 * c; P.chest += 0.4 * c;
      return P;
    }
    case 'sweep_a': {   // 9 frames; the maul crosses the arc in the first 4
      const u = easeOut2(seg(t, 0, B.sweep.active * 0.55));
      const A = e.backswing ? { ...W.BCOCK, th: W.BCOCK.th + 0.18 } : { ...W.COCK, th: W.COCK.th - 0.32, gx: W.COCK.gx - 0.12, lean: W.COCK.lean - 0.08 };
      const Z = e.backswing ? W.BSWEPT : W.SWEPT;
      return withSmear(lerpPose(A, Z, u), A.th, lerp(A.th, Z.th, u));
    }
    case 'stomp_w': {
      const u = k(T(B.stomp.windup));
      if (u < 0.82) { const P = lerpPose(W.REST, W.STOMP_UP, easeOut2(seg(u, 0, 0.6))); P.shake = 1.6 * seg(u, 0.6, 0.82); return P; }
      return lerpPose(W.STOMP_UP, W.STOMP_DN, easeIn2(seg(u, 0.82, 1)));
    }
    case 'charge_w': {
      const u = k(T(B.charge.windup)), lock = seg(t, T(B.charge.windup) - B.charge.lockTime, T(B.charge.windup));
      const P = lerpPose(W.REST, W.CHARGE_W, easeOut2(seg(u, 0, 0.45)));
      if (lock <= 0) P.fF += Math.sin(t * 16) * 0.12 * seg(u, 0.3, 0.45) + Math.sin(t * 16) * 0.12 * (u > 0.45 ? 1 : 0);   // pawing the floor
      P.shake = 2.4 * lock; P.chest += 0.4 * lock; P.eye = lock;
      return P;
    }
    case 'charge': { const P = { ...W.CHARGE }; P.run = 1; return P; }
    case 'stun': { const P = { ...W.STUN }; P.lean += Math.sin(e.age * 5) * 0.06; P.head += Math.sin(e.age * 7) * 0.08; P.stars = 1; return P; }
    case 'burst_w': {
      const u = k(T(B.burst.windup)), P = lerpPose(W.REST, W.RAISE, easeOut2(seg(u, 0, 0.55)));
      P.shake = 2.2 * seg(u, 0.55, 1); P.chest = 0.3 + 0.7 * u; return P;
    }
    case 'burst_f': {
      const s = seg(t, 0, 0.09), P = lerpPose(W.RAISE, W.SMASH, easeIn2(s));
      const gap = T(B.burst.ringGap), ph = (t % gap) / gap; P.flash = Math.max(0, 1 - ph * 3);
      return s < 1 ? withSmear(P, W.RAISE.th, P.th) : P;
    }
    case 'slams_w': { const u = k(T(B.slams.windup)), P = lerpPose(W.REST, W.SLAM_UP, easeOut2(u)); P.shake = 1.5 * seg(u, 0.6, 1); return P; }
    case 'slams_a': {
      const S = B.slams, gap = T(S.interval), delay = T(S.delay);
      let P = { ...W.SLAM_UP }, best = 1e9;
      for (let i = 0; i < S.count; i++) {
        const hit = delay + i * gap, d = t - hit; if (Math.abs(d) < Math.abs(best)) best = d;
      }
      // fall in the 0.1 s before each hit, stay down 0.1 s, lift again until the next one
      if (best < 0 && best > -0.1) { const f = easeIn2(1 + best / 0.1); P = withSmear(lerpPose(W.SLAM_UP, W.SMASH, f), W.SLAM_UP.th, lerp(W.SLAM_UP.th, W.SMASH.th, f)); }
      else if (best >= 0 && best < 0.1) P = { ...W.SMASH, flash: 1 - best / 0.1 };
      else if (best >= 0.1) P = lerpPose(W.SMASH, W.SLAM_UP, easeOut2(clamp((best - 0.1) / 0.12, 0, 1)));
      return P;
    }
    case 'summon': { const u = k(T(B.summon.channel)), P = lerpPose(W.REST, W.PLANT, easeOut2(seg(u, 0, 0.35))); P.chest = 0.5 + 0.5 * Math.sin(t * 14); P.shake = 1.2 * seg(u, 0.4, 1); return P; }
    case 'leap_c': { const u = k(T(B.leap.crouch)), P = lerpPose(W.REST, W.CROUCH, easeIn2(u)); P.shake = 1.5 * seg(u, 0.5, 1); return P; }
    case 'leap_air': {
      const u = k(T(B.leap.air));
      if (u < 0.7) { const P = lerpPose(W.CROUCH, W.AIR_UP, easeOut2(seg(u, 0, 0.25))); return P; }
      const f = easeIn2(seg(u, 0.7, 1)); return withSmear(lerpPose(W.AIR_UP, W.AIR_DN, f), W.AIR_UP.th, lerp(W.AIR_UP.th, W.AIR_DN.th, f));
    }
    case 'recover': {
      const R = e.recoverT || 0.8, a = e.lastAtk;
      const END = a === 'sweep' ? (e.backswing ? W.BSWEPT : W.SWEPT) : a === 'stomp' ? W.STOMP_DN : a === 'burst' ? W.SMASH : a === 'slams' ? W.SMASH
        : a === 'leap' ? W.LAND : a === 'summon' ? W.PLANT : a === 'charge' ? (R === bossT(e, B.charge.recovery) && e.stunned ? W.STUN : W.CHARGE) : W.REST;
      const hold = R * 0.45;
      if (t < hold) {   // follow-through: overshoot, then settle; the body heaves
        const P = { ...END }, os = Math.sin(t * 18) * Math.exp(-t * 7);
        P.th += 0.22 * os; P.lean += 0.05 * os; P.crouch += a === 'leap' ? 0.1 * Math.exp(-t * 6) : 0;
        if (t < 0.08 && (a === 'sweep' || a === 'slams' || a === 'leap' || a === 'burst')) P.smear = [END.th - (a === 'sweep' && !e.backswing ? 3.4 : 1.6) * (e.backswing ? -1 : 1), END.th, 1 - t / 0.08];
        return P;
      }
      return lerpPose(END, W.REST, easeInOut(seg(t, hold, R)));
    }
  }
  return { ...W.REST };
}
function drawWardenProfile(e) {
  const r = e.r, st = e.state, ph = e.phase, P = wardenSidePose(e);
  const sp = Math.hypot(e.vx, e.vy), walking = st === 'idle' && sp > 12;
  const gait = P.run ? e.age * 13 : walking ? e.age * 4.6 + e.bob : 0;
  const rage = ph === 3 ? 1 : ph === 2 ? 0.5 : 0;
  const windK = st === 'sweep_w' || st === 'stomp_w' || st === 'charge_w' || st === 'burst_w' || st === 'slams_w' || st === 'leap_c' ? clamp(P.shake / 2.4, 0, 1) * 0.6 + 0.4 : st === 'transition' ? 1 : 0;
  ctx.save();
  if (P.sink > 0) { ctx.beginPath(); ctx.rect(-r * 4, -r * 6, r * 8, r * 6.8); ctx.clip(); ctx.translate(0, P.sink * r * 3); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(0, -r * 1.1, r * 2.8, '255,50,70', 0.12 + rage * 0.1 + 0.25 * windK);
  ctx.restore();
  tremble(P.shake);
  if (!(e.airH > 0)) profileShadow(r, 1.1);
  if (e.airH > 0) ctx.translate(0, -e.airH);
  ctx.scale(facingSign(e.face), 1);
  hitSquash(e, 0.35);
  const iron = '#3b3550', ironD = '#1f1a2e', ironL = '#8a84a8', bone = '#efe2c8', boneD = '#a8987c', cloak = '#5a1f33', cloakD = '#2e0c19', flesh = '#7a3a4a';
  const bob = walking ? -Math.abs(Math.sin(gait)) * r * 0.05 : P.run ? -Math.abs(Math.sin(gait)) * r * 0.08 : 0;
  const hipY = -r * 0.3 + P.crouch * r * 0.42 + bob, hip = [0, hipY];
  const footY = r * 0.8;
  // --- legs ---
  const leg = (front, col) => {
    let fx = (front ? P.fF : P.fB) * r, fy = footY, lift = front ? P.lift : 0;
    if (walking || P.run) { const q = gait + (front ? 0 : Math.PI), amp = P.run ? 0.55 : 0.36; fx = (front ? 0.08 : -0.08) * r + Math.sin(q) * r * amp; lift = Math.max(0, Math.cos(q)) * (P.run ? 0.45 : 0.22); }
    fy -= lift * r;
    const hp = [hip[0] + (front ? r * 0.08 : -r * 0.1), hip[1] + r * 0.05];
    const knee = muscleLimb(hp, [fx, fy - r * 0.16], r * 0.66, -1, r * 0.44, r * 0.34, r * 0.24, col, 2.4);
    // greave plate on the shin
    const ka = Math.atan2(fy - knee[1], fx - knee[0]);
    ctx.save(); ctx.translate(lerp(knee[0], fx, 0.45), lerp(knee[1], fy, 0.45)); ctx.rotate(ka);
    roundRectPath(ctx, -r * 0.26, -r * 0.16, r * 0.5, r * 0.3, r * 0.08); ctx.fillStyle = front ? iron : ironD; ctx.fill(); outline(1.6); ctx.restore();
    circlePath(ctx, knee[0], knee[1], r * 0.14); ctx.fillStyle = front ? ironL : iron; ctx.fill(); outline(1.6);   // knee cop
    smoothShape(ctx, [[fx - r * 0.24, fy], [fx - r * 0.2, fy - r * 0.26], [fx + r * 0.16, fy - r * 0.22], [fx + r * 0.42, fy - r * 0.04], [fx + r * 0.4, fy]]);   // boot
    ctx.fillStyle = front ? iron : ironD; ctx.fill(); outline(1.8);
  };
  leg(false, '#2a1e30');
  // --- cape, behind everything else of the body (lags the lean, streams when charging/leaping) ---
  const stream = P.run ? 1 : st === 'leap_air' ? 0.6 : 0;
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(P.lean); ctx.translate(-hip[0], -hip[1]);
  const shY = hipY - r * 1.22;
  {   // one flowing cape with a ragged hem; it swings back with the lean and streams when running
    const ang = Math.PI / 2 + 0.28 + stream * 1.1 - P.lean * 0.9, len = r * 1.75, ca = Math.cos(ang), sa = Math.sin(ang);
    const top0 = [-r * 0.32, shY + r * 0.02], top1 = [r * 0.08, shY - r * 0.04];
    const hem = [];
    for (let j = 0; j <= 6; j++) {
      const u = j / 6, wv = Math.sin(AT * 3.2 + u * 5) * r * 0.06, rag = (j % 2 ? -0.16 : 0) * r;
      const bx = lerp(top0[0] - r * 0.45, top1[0] + r * 0.05, u), by = lerp(top0[1], top1[1], u);
      hem.push([bx + ca * (len + rag) + wv, by + sa * (len + rag) + wv * 0.5]);
    }
    const pts = [top1, [top1[0] + ca * len * 0.45 + r * 0.06, top1[1] + sa * len * 0.45], ...hem.reverse(), [top0[0] + ca * len * 0.4 - r * 0.2, top0[1] + sa * len * 0.4], top0];
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath();
    ctx.fillStyle = vGrad(shY, shY + len, [[0, cloak], [1, cloakD]]); ctx.fill(); outline(2);
    ctx.strokeStyle = 'rgba(15,2,8,0.5)'; ctx.lineWidth = 1.4;
    for (const f of [0.3, 0.6]) { const bx = lerp(top0[0], top1[0], f); ctx.beginPath(); ctx.moveTo(bx, shY + r * 0.15); ctx.lineTo(bx + ca * len * 0.85 - r * 0.2 * f, shY + sa * len * 0.85); ctx.stroke(); }
  }
  ctx.restore();
  // --- upper body frame ---
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(P.lean); ctx.translate(-hip[0], -hip[1]);
  const shN = [r * 0.06, shY + r * 0.1], shF = [-r * 0.12, shY + r * 0.04];
  const grip = [shN[0] + P.gx * r, shN[1] + P.gy * r];
  const dir = [Math.cos(P.th), Math.sin(P.th)];
  const grip2 = [grip[0] - dir[0] * r * 0.3, grip[1] - dir[1] * r * 0.3];   // far hand, lower on the haft
  const maulBehind = dir[0] < -0.35 || P.gx < -0.3;
  const drawMaul = () => {
    const L = r * 1.6, hx = grip[0] + dir[0] * L, hy = grip[1] + dir[1] * L;
    if (P.smear) {
      const [a0, a1, f] = P.smear, rad = Math.hypot(hx - shN[0], hy - shN[1]);
      smearArc(shN[0], shN[1], rad, a0, a1, r * 0.65, rage > 0.9 ? '255,120,110' : '255,200,190', 0.42 * f);
    }
    ctx.save(); ctx.translate(grip[0], grip[1]); ctx.rotate(P.th);
    roundRectPath(ctx, -r * 0.42, -r * 0.065, L + r * 0.42, r * 0.13, r * 0.06);   // haft with wraps
    ctx.fillStyle = vGrad(-r * 0.07, r * 0.07, [[0, '#7a5a48'], [1, '#3a2418']]); ctx.fill(); outline(1.8);
    ctx.strokeStyle = '#24140c'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 5; i++) { const x = -r * 0.3 + i * r * 0.12; ctx.moveTo(x, -r * 0.065); ctx.lineTo(x + r * 0.06, r * 0.065); } ctx.stroke();
    // head: a rune-cut block with spikes
    ctx.translate(L, 0); ctx.scale(1.15, 1.15);
    for (const s of [-1, 1]) for (const sx of [-0.18, 0.18]) { ctx.beginPath(); ctx.moveTo((sx - 0.07) * r, s * r * 0.24); ctx.lineTo(sx * r, s * r * 0.42); ctx.lineTo((sx + 0.07) * r, s * r * 0.24); ctx.closePath(); ctx.fillStyle = ironL; ctx.fill(); outline(1.2); }
    ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.08); ctx.lineTo(r * 0.48, 0); ctx.lineTo(r * 0.3, r * 0.08); ctx.closePath(); ctx.fillStyle = ironL; ctx.fill(); outline(1.2);
    roundRectPath(ctx, -r * 0.34, -r * 0.27, r * 0.66, r * 0.54, r * 0.08);
    ctx.fillStyle = vGrad(-r * 0.27, r * 0.27, [[0, '#9a8fb8'], [0.5, '#5a4f78'], [1, '#2a2340']]); ctx.fill(); outline(2.2);
    roundRectPath(ctx, -r * 0.4, -r * 0.3, r * 0.12, r * 0.6, r * 0.04); ctx.fillStyle = ironD; ctx.fill(); outline(1.4);   // collar band
    const rg = 0.55 + 0.45 * Math.max(windK, rage) * (0.8 + 0.2 * Math.sin(AT * 8));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, r * 0.55, '255,90,140', 0.5 * rg); ctx.restore();
    ctx.strokeStyle = `rgba(255,120,170,${0.6 + 0.4 * rg})`; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(-r * 0.12, r * 0.14); ctx.lineTo(0, -r * 0.14); ctx.lineTo(r * 0.12, r * 0.14); ctx.moveTo(-r * 0.08, r * 0.04); ctx.lineTo(r * 0.08, r * 0.04); ctx.stroke();   // the rune
    ctx.restore();
    // a chain hanging from the haft collar, swinging
    const cx0 = grip[0] + dir[0] * L * 0.72, cy0 = grip[1] + dir[1] * L * 0.72, swing = Math.sin(AT * 3.1) * 0.35 - P.lean;
    ctx.strokeStyle = ironL; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, x = cx0 + Math.sin(swing) * r * 0.5 * u, y = cy0 + Math.cos(swing) * r * 0.5 * u; ctx.beginPath(); ctx.ellipse(x, y, r * 0.045, r * 0.07, swing + (i % 2) * 1.2, 0, TAU); ctx.stroke(); }
  };
  // far arm (and far pauldron) behind the torso
  muscleLimb(shF, grip2, r * 0.55, 1, r * 0.34, r * 0.28, r * 0.3, '#2a1e30', 2);
  circlePath(ctx, grip2[0], grip2[1], r * 0.15); ctx.fillStyle = ironD; ctx.fill(); outline(1.6);
  smoothShape(ctx, radialPts(7, a => r * (0.34 + 0.06 * Math.sin(a * 3)), 0).map(([x, y]) => [x + shF[0] - r * 0.05, y + shF[1] - r * 0.08]));
  ctx.fillStyle = ironD; ctx.fill(); outline(1.8);
  if (maulBehind) drawMaul();
  ctx.restore();
  leg(true, '#3a2a40');
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(P.lean); ctx.translate(-hip[0], -hip[1]);
  // --- torso: a dark armoured back, the ribcage open at the front, lit from inside ---
  const torso = [[-r * 0.42, hipY + r * 0.1], [-r * 0.55, shY + r * 0.55], [-r * 0.4, shY], [r * 0.1, shY - r * 0.12], [r * 0.45, shY + r * 0.1],
    [r * 0.55, shY + r * 0.55], [r * 0.42, hipY - r * 0.12], [r * 0.15, hipY + r * 0.15]];
  smoothShape(ctx, torso);
  ctx.fillStyle = vGrad(shY - r * 0.15, hipY + r * 0.15, [[0, '#4a3f66'], [0.5, '#2c2440'], [1, '#17121f']]); ctx.fill(); outline(2.6);
  const heat = clamp(0.35 + P.chest * 0.5 + rage * 0.25 + (P.flash || 0) * 0.6, 0, 1.4);
  ctx.save(); smoothShape(ctx, torso); ctx.clip();
  ctx.beginPath(); ctx.ellipse(r * 0.28, shY + r * 0.55, r * 0.3, r * 0.42, 0.1, 0, TAU); ctx.fillStyle = flesh; ctx.fill();   // the cavity
  ctx.globalCompositeOperation = 'lighter'; glow(r * 0.3, shY + r * 0.55, r * (0.6 + 0.3 * heat), '255,60,90', 0.55 * heat); ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {   // ribs curving round the front
    const y = shY + r * (0.25 + i * 0.16);
    ctx.beginPath(); ctx.moveTo(r * 0.0, y - r * 0.04); ctx.quadraticCurveTo(r * 0.45, y - r * 0.08, r * 0.52, y + r * 0.1);
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = bone; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-r * 0.45, shY + r * 0.3); ctx.quadraticCurveTo(-r * 0.2, shY + r * 0.15, r * 0.0, shY + r * 0.2); ctx.strokeStyle = 'rgba(160,150,200,0.35)'; ctx.lineWidth = 2; ctx.stroke();   // rim light
  ctx.restore();
  // belt, tassets and the lantern
  roundRectPath(ctx, -r * 0.48, hipY - r * 0.2, r * 0.98, r * 0.18, r * 0.05); ctx.fillStyle = '#2a1a14'; ctx.fill(); outline(1.8);
  circlePath(ctx, r * 0.36, hipY - r * 0.11, r * 0.09); ctx.fillStyle = ironL; ctx.fill(); outline(1.2);
  for (const [x0, w0, c0] of [[-r * 0.42, r * 0.38, cloakD], [r * 0.02, r * 0.42, cloak]]) {
    const sw = Math.sin(AT * 2.4 + x0) * r * 0.04 - P.lean * r * 0.2;
    smoothShape(ctx, [[x0, hipY - r * 0.04], [x0 + w0, hipY - r * 0.04], [x0 + w0 * 0.9 + sw, hipY + r * 0.42], [x0 + w0 * 0.5 + sw, hipY + r * 0.34], [x0 + w0 * 0.15 + sw, hipY + r * 0.45]]);
    ctx.fillStyle = c0; ctx.fill(); outline(1.6);
  }
  const lsw = Math.sin(AT * 2.6) * 0.3 - P.lean * 0.9 - (P.run ? 0.7 : 0), lx0 = -r * 0.3, ly0 = hipY - r * 0.04;
  const lx = lx0 + Math.sin(lsw) * r * 0.42, ly = ly0 + Math.cos(lsw) * r * 0.42;
  ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(lx, ly); ctx.strokeStyle = ironL; ctx.lineWidth = 1.6; ctx.stroke();
  const lamp = 0.6 + 0.4 * Math.sin(AT * 9 + e.id) * 0.3 + rage * 0.5;
  ctx.save(); ctx.translate(lx, ly); ctx.rotate(-lsw * 0.5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, r * 0.14, r * (0.5 + 0.4 * rage), '255,90,80', 0.5 * lamp); ctx.restore();
  roundRectPath(ctx, -r * 0.1, 0, r * 0.2, r * 0.28, r * 0.04); ctx.fillStyle = `rgba(255,${120 + 60 * lamp | 0},110,1)`; ctx.fill(); outline(1.4);
  ctx.strokeStyle = ironD; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, r * 0.28); ctx.stroke();
  roundRectPath(ctx, -r * 0.13, -r * 0.04, r * 0.26, r * 0.07, r * 0.02); ctx.fillStyle = iron; ctx.fill(); outline(1);
  ctx.restore();
  // --- head: horned bucket helm, a red slit; tilts with the effort ---
  ctx.save(); ctx.translate(r * 0.36, shY - r * 0.36); ctx.rotate(P.head);
  for (const far of [true, false]) {   // horns curling forward (the far one darker, offset)
    const o = far ? -r * 0.08 : 0;
    ctx.beginPath(); ctx.moveTo(-r * 0.1 + o, -r * 0.32); ctx.bezierCurveTo(-r * 0.25 + o, -r * 0.85, r * 0.55 + o, -r * 0.9, r * 0.6 + o, -r * 0.42);
    ctx.bezierCurveTo(r * 0.45 + o, -r * 0.62, r * 0.05 + o, -r * 0.6, r * 0.08 + o, -r * 0.28); ctx.closePath();
    ctx.fillStyle = far ? boneD : vGrad(-r * 0.9, -r * 0.3, [[0, '#fff6e2'], [1, boneD]]); ctx.fill(); outline(1.8);
  }
  smoothShape(ctx, [[-r * 0.3, -r * 0.05], [-r * 0.24, -r * 0.4], [r * 0.12, -r * 0.46], [r * 0.4, -r * 0.3], [r * 0.42, r * 0.02], [r * 0.2, r * 0.22], [-r * 0.2, r * 0.2]]);
  ctx.fillStyle = vGrad(-r * 0.46, r * 0.22, [[0, '#8a84a8'], [0.45, iron], [1, ironD]]); ctx.fill(); outline(2.2);
  // jaw guard that drops when it roars
  ctx.save(); ctx.translate(r * 0.1, r * 0.1); ctx.rotate(P.jaw * 0.35);
  smoothShape(ctx, [[-r * 0.25, -r * 0.02], [r * 0.32, -r * 0.04], [r * 0.3, r * 0.16], [-r * 0.15, r * 0.2]]); ctx.fillStyle = ironD; ctx.fill(); outline(1.6);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(r * (0.0 + i * 0.1), -r * 0.02); ctx.lineTo(r * (0.04 + i * 0.1), -r * 0.12); ctx.lineTo(r * (0.08 + i * 0.1), -r * 0.02); ctx.fillStyle = bone; ctx.fill(); }
  ctx.restore();
  const eyeA = 0.55 + 0.25 * rage + 0.3 * (P.eye || 0) + 0.2 * windK;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(r * 0.3, -r * 0.14, r * (0.35 + 0.2 * (P.eye || 0)), '255,40,60', eyeA); ctx.restore();
  roundRectPath(ctx, r * 0.08, -r * 0.18, r * 0.32, r * 0.07, r * 0.03); ctx.fillStyle = '#ffd0d6'; ctx.fill();
  ctx.restore();
  if (!maulBehind) drawMaul();
  // near arm to the grip, then the big spiked pauldron over the shoulder
  muscleLimb([shN[0] + r * 0.02, shN[1] + r * 0.06], grip, r * 0.58, 1, r * 0.42, r * 0.32, r * 0.34, '#3a2a40', 2.2);
  ctx.save(); ctx.translate(grip[0], grip[1]); ctx.rotate(P.th);
  roundRectPath(ctx, -r * 0.16, -r * 0.16, r * 0.3, r * 0.32, r * 0.08); ctx.fillStyle = vGrad(-r * 0.16, r * 0.16, [[0, ironL], [1, ironD]]); ctx.fill(); outline(1.8);   // gauntlet
  ctx.restore();
  ctx.save(); ctx.translate(shN[0] - r * 0.04, shN[1] - r * 0.02); ctx.rotate(-0.25);
  for (let i = 0; i < 3; i++) { const x = -r * 0.26 + i * r * 0.22; ctx.beginPath(); ctx.moveTo(x - r * 0.07, -r * 0.16); ctx.lineTo(x - r * 0.1, -r * 0.48 + i * r * 0.04); ctx.lineTo(x + r * 0.07, -r * 0.17); ctx.closePath(); ctx.fillStyle = bone; ctx.fill(); outline(1.4); }
  for (const [y0, w0, h0, c0] of [[r * 0.12, r * 0.44, r * 0.16, ironD], [-r * 0.04, r * 0.5, r * 0.2, null]]) {   // two lames, the top one bigger
    ctx.beginPath(); ctx.ellipse(0, y0, w0, h0 + r * 0.06, 0, Math.PI, TAU); ctx.lineTo(w0, y0 + r * 0.05); ctx.quadraticCurveTo(0, y0 + r * 0.14, -w0, y0 + r * 0.05); ctx.closePath();
    ctx.fillStyle = c0 || vGrad(y0 - h0, y0 + r * 0.1, [[0, '#b0aacc'], [0.5, '#6a6288'], [1, ironD]]); ctx.fill(); outline(2);
  }
  ctx.beginPath(); ctx.ellipse(0, -r * 0.04, r * 0.4, r * 0.18, 0, Math.PI * 1.15, Math.PI * 1.6); ctx.strokeStyle = 'rgba(230,225,255,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  if (P.stars) {   // dazed: little lights circling the helm
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const a = AT * 5 + i * TAU / 4; glow(r * 0.3 + Math.cos(a) * r * 0.5, shY - r * 0.75 + Math.sin(a) * r * 0.14, r * 0.12, '255,230,140', 0.9); }
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

// =====================================================================================
// THE KILN COLOSSUS (front view): a walking kiln. Bell-shaped brick body on stumpy legs,
// two chimneys, a grilled furnace door in the chest, heavy stone arms resting on their
// fists, vents round the body that light up for beams and the vent blast. The door swings
// open when it overheats (the exposed-core window). Eyes follow the player.
// =====================================================================================
function kilnSidePose(e) {
  const K = CONFIG.kiln, st = e.state, t = e.t, T = x => bossT(e, x), k = x => clamp(t / x, 0, 1);
  const P = { rise: 0, squash: 0, armL: 0, armR: 0, vents: 0.15, door: 0.5, open: 0, eyes: 0.7, head: 0, shake: 0, chim: 0, puff: 0, cold: 0, jet: 0 };
  switch (st) {
    case 'intro': { const u = k(K.introTime); P.cold = 1 - seg(u, 0.1, 0.7); P.eyes = seg(u, 0.55, 0.7); P.rise = -0.12 * (1 - easeOutBack(seg(u, 0.5, 1))); P.door = 0.5 * (1 - P.cold); break; }
    case 'idle': case 'recover': break;
    case 'beams_w': { const u = k(T(K.beams.windup)); P.vents = 0.15 + 0.85 * u; P.rise = -0.08 * easeOut2(u); P.door = 0.5 + 0.5 * u; P.shake = 1.5 * seg(u, 0.6, 1); P.eyes = 0.7 + 0.3 * u; break; }
    case 'beams_a': P.vents = 1; P.rise = -0.08; P.door = 1; P.eyes = 1; P.shake = 1.2; break;
    case 'breath_w': { const u = k(T(K.breath.windup)); P.door = 0.5 + 0.5 * u; P.head = -0.12 * easeOut2(u); P.squash = 0.06 * easeOut2(u); P.shake = 1.2 * seg(u, 0.6, 1); P.eyes = 0.7 + 0.3 * u; P.jet = 0.25 * seg(u, 0.7, 1); break; }
    case 'breath': P.door = 1; P.eyes = 1; P.head = 0.08; P.squash = -0.03; P.shake = 1; P.jet = 1; break;
    case 'exhaust_w': { const u = k(T(K.exhaust.windup)); P.chim = easeIn2(u); P.squash = 0.1 * easeOut2(u); P.shake = 2 * seg(u, 0.5, 1); P.vents = 0.3 + 0.4 * u; P.head = 0.08 * u; break; }
    case 'slam_w': { const u = k(T(K.slam.windup)); P.armL = P.armR = easeOut2(seg(u, 0, 0.55)) + 0.08 * seg(u, 0.55, 1); P.rise = -0.07 * u; P.squash = -0.05 * u; P.shake = 1.4 * seg(u, 0.7, 1); P.eyes = 1; break; }
    case 'slam_a': { const u = k(T(K.slam.recovery)), dn = easeIn2(seg(u, 0, 0.12)); P.armL = P.armR = 1.08 * (1 - dn); P.squash = 0.14 * dn * (1 - seg(u, 0.12, 0.6)); P.door = 0.7; break; }
    case 'overheat_w': { const u = clamp(t / K.overheat.windup, 0, 1); P.vents = 1; P.door = 1; P.eyes = 1; P.shake = 1.5 + 2.5 * u; P.chim = 1; P.rise = -0.1 * u; P.squash = -0.06 * u; break; }
    case 'overheat': { const u = k(K.overheat.time); P.open = easeOutBack(seg(u, 0, 0.08)) * (1 - easeInOut(seg(u, 0.9, 1))); P.rise = 0.08; P.squash = 0.06; P.door = 1; P.vents = 0.2; P.eyes = 0.3; P.puff = 1; P.head = 0.16; break; }
    case 'flood_c': {
      const u = k(0.6), up = easeOut2(seg(u, 0, 0.4)), dn = easeIn2(seg(u, 0.4, 0.5));
      P.armL = P.armR = up * (1 - dn); P.squash = dn > 0.99 ? 0.12 * (1 - seg(u, 0.5, 0.75)) : 0; P.door = 0.7; P.eyes = 0.9; break;
    }
    case 'rain_w': {
      const wu = T(K.rain.windup), u = k(wu); P.head = -0.12 * easeOut2(u); P.rise = -0.04 * u; P.door = 0.7;
      if (t > wu) { const ph = ((t - wu) % K.rain.interval) / K.rain.interval; P.chim = 1 - ph; P.squash = 0.04 * (1 - ph); }
      break;
    }
    case 'vent_w': { const u = k(T(K.vent.windup)); P.vents = 0.2 + 0.8 * u; P.squash = -0.08 * easeIn2(u); P.shake = 2 * seg(u, 0.5, 1); P.door = 0.6 + 0.4 * u; break; }
    case 'summon': { const u = k(0.8); P.armL = P.armR = 0.8 * easeOut2(seg(u, 0, 0.4)); P.door = 0.6 + 0.4 * Math.abs(Math.sin(t * 8)); P.eyes = 1; P.chim = 0.6; break; }
    case 'transition': { const u = k(K.phaseTransition); P.armL = P.armR = easeOut2(seg(u, 0, 0.3)) * (1 - seg(u, 0.85, 1)); P.vents = 1; P.door = 1; P.eyes = 1; P.shake = 2.4 * (1 - seg(u, 0.7, 1)); P.head = -0.1; break; }
  }
  if (e.phase >= 3 && st !== 'intro') P.vents = Math.max(P.vents, 0.55);   // meltdown: it glows through every seam
  return P;
}
// 0.97.02: the valve assembly on its back (pipe, wheel, pressure gauge). The body always faces the
// camera, so the valves sit on the shoulder away from where it faces: drawn behind the body only
// when it faces you (they peek out above that shoulder), in front of it otherwise.
function drawKilnValves(e, front) {
  if (e.phase >= 3) return;
  const r = e.r, fx = Math.cos(e.face), fy = Math.sin(e.face);
  if ((fy <= 0.55) !== front) return;
  const sx = -Math.sign(fx || 1), off = Math.abs(fx), pr = (e.pressure || 0) / 100;
  const hot = e.state === 'overheat_w' || e.state === 'overheat', flash = e.valveFlash > 0;
  const px = sx * r * (0.3 + 0.75 * off), py = -r * (front ? 1.02 : 1.3);
  ctx.save();
  // pipe out of the shoulder
  ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = r * 0.24; ctx.beginPath(); ctx.moveTo(sx * r * 0.2 * off, py + r * 0.25); ctx.lineTo(px, py); ctx.stroke();
  ctx.strokeStyle = '#7a6a58'; ctx.lineWidth = r * 0.16; ctx.stroke();
  // the wheel (spins as the pressure climbs)
  ctx.save(); ctx.translate(px, py); ctx.rotate(AT * pr * 5 + (hot ? AT * 12 : 0));
  const W = r * 0.38;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, W * 2.4, hot ? '255,240,200' : '120,230,255', (flash ? 0.8 : 0.35) + 0.45 * pr); ctx.restore();
  circlePath(ctx, 0, 0, W); ctx.lineWidth = 7; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.lineWidth = 4.4; ctx.strokeStyle = flash ? '#ffffff' : hot ? '#fff1c8' : `rgb(${130 + 110 * pr},${200 + 40 * pr},255)`; ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.moveTo(Math.cos(a) * W, Math.sin(a) * W); ctx.lineTo(-Math.cos(a) * W, -Math.sin(a) * W); } ctx.lineWidth = 3; ctx.stroke();
  circlePath(ctx, 0, 0, W * 0.22); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
  ctx.restore();
  // the pressure gauge beside it: the needle shows how close it is to blowing
  const gx = px + sx * r * 0.42, gy = py - r * 0.2, G2 = r * 0.22;
  circlePath(ctx, gx, gy, G2); ctx.fillStyle = '#e9e2d0'; ctx.fill(); outline(2);
  ctx.beginPath(); ctx.arc(gx, gy, G2 * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * 0.8, Math.PI * 2.25); ctx.strokeStyle = '#d0302a'; ctx.lineWidth = 2.5; ctx.stroke();
  const na = Math.PI * 0.75 + Math.PI * 1.5 * (hot ? 1 : pr) + (hot ? Math.sin(AT * 40) * 0.08 : 0);
  ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(na) * G2 * 0.85, gy + Math.sin(na) * G2 * 0.85); ctx.strokeStyle = '#1a1010'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function drawKilnProfile(e) {
  const r = e.r, st = e.state, P = kilnSidePose(e), ph = e.phase;
  const heat = ph === 3 ? 1 : ph === 2 ? 0.6 : 0.35, br = Math.sin(AT * 2) * 0.012;
  const hot = (a, x = 0) => `rgba(255,${Math.round(120 + 120 * a)},${Math.round(40 + 120 * Math.max(0, a - 0.6) + x)},1)`;
  ctx.save();
  tremble(P.shake);
  profileShadow(r, 1.25);
  hitSquash(e, 0.3);
  const sq = P.squash + br;
  ctx.translate(0, r * 0.8); ctx.scale(1 + sq * 0.6, 1 - sq); ctx.translate(0, -r * 0.8);
  ctx.translate(0, P.rise * r);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r * 0.4, r * 2.6, '255,120,40', (0.15 + 0.15 * heat + 0.3 * P.vents) * (1 - P.cold * 0.8)); ctx.restore();
  const brick = '#7a4a3a', brickD = '#3e2219', brickL = '#b07258', iron = '#2e2a30', ironL = '#6e6672', stone = '#5a524e', stoneD = '#2e2826';
  const lookX = Math.cos(e.face) * r * 0.08, lookY = Math.sin(e.face) * r * 0.04;
  // legs: stumpy pillars under the bell; they stomp in turn when it walks (phase 2+)
  const spd = Math.hypot(e.vx || 0, e.vy || 0), walkW = spd > 12 ? e.age * 5.5 : 0, walkA = clamp(spd / 40, 0, 1);
  for (const sx of [-1, 1]) {
    const lift = walkA * Math.max(0, Math.sin(walkW + (sx > 0 ? 0 : Math.PI))) * r * 0.16;
    ctx.save(); ctx.translate(0, -lift);
    roundRectPath(ctx, sx * r * 0.45 - r * 0.2, r * 0.25, r * 0.4, r * 0.55, r * 0.08); ctx.fillStyle = vGrad(r * 0.25, r * 0.8, [[0, stone], [1, stoneD]]); ctx.fill(); outline(2.2);
    roundRectPath(ctx, sx * r * 0.45 - r * 0.28, r * 0.64, r * 0.56, r * 0.18, r * 0.06); ctx.fillStyle = iron; ctx.fill(); outline(2);
    ctx.restore();
  }
  ctx.translate(0, -walkA * Math.abs(Math.sin(walkW)) * r * 0.05);
  drawKilnValves(e, false);
  // arms: stone segments banded with iron, resting on the fists (raised for flood / summon)
  const arm = (sx, raise) => {
    const sh = [sx * r * 0.82, -r * 0.62];
    const rest = [sx * r * 1.38, r * 0.58], up = [sx * r * 1.15, -r * 1.75];
    const fist = [lerp(rest[0], up[0], raise), lerp(rest[1], up[1], raise)];
    const el = jointPts(sh, fist, r * 0.78, sx * (raise > 0.5 ? -1 : 1) * -1);
    for (const [a, b, w0, w1] of [[sh, el, r * 0.5, r * 0.42], [el, fist, r * 0.44, r * 0.52]]) {
      taperPath([a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)], b], u => lerp(w0, w1, u));
      ctx.fillStyle = vGrad(Math.min(a[1], b[1]) - r * 0.3, Math.max(a[1], b[1]) + r * 0.3, [[0, '#7a706a'], [1, stoneD]]); ctx.fill(); outline(2.2);
    }
    ctx.save(); ctx.translate(lerp(el[0], fist[0], 0.45), lerp(el[1], fist[1], 0.45)); ctx.rotate(Math.atan2(fist[1] - el[1], fist[0] - el[0]));
    roundRectPath(ctx, -r * 0.1, -r * 0.28, r * 0.2, r * 0.56, r * 0.04); ctx.fillStyle = iron; ctx.fill(); outline(1.6); ctx.restore();
    circlePath(ctx, el[0], el[1], r * 0.2); ctx.fillStyle = iron; ctx.fill(); outline(1.8);
    ctx.save(); ctx.translate(fist[0], fist[1]);
    smoothShape(ctx, [[-r * 0.36, -r * 0.2], [-r * 0.2, -r * 0.36], [r * 0.24, -r * 0.34], [r * 0.38, -r * 0.08], [r * 0.32, r * 0.24], [-r * 0.3, r * 0.24]]);
    ctx.fillStyle = vGrad(-r * 0.36, r * 0.24, [[0, '#8a807a'], [1, stoneD]]); ctx.fill(); outline(2.2);
    ctx.strokeStyle = 'rgba(20,14,12,0.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(i * r * 0.14, r * 0.05); ctx.lineTo(i * r * 0.14, r * 0.22); } ctx.stroke();
    ctx.restore();
  };
  arm(-1, P.armL);
  arm(1, P.armR);
  // chimneys on the shoulders (smoke comes from the game's particles)
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(sx * r * 0.58, -r * 0.95); ctx.rotate(sx * 0.12);
    roundRectPath(ctx, -r * 0.16, -r * 0.85, r * 0.32, r * 0.9, r * 0.05); ctx.fillStyle = vGrad(-r * 0.85, 0, [[0, brickL], [1, brickD]]); ctx.fill(); outline(2);
    roundRectPath(ctx, -r * 0.22, -r * 0.92, r * 0.44, r * 0.14, r * 0.04); ctx.fillStyle = iron; ctx.fill(); outline(1.8);
    markMuzzle(e, 0, -r * 0.95, sx < 0 ? 'chimL' : 'chimR');   // 0.97.57 (#3): the ember rain leaves the chimney tops
    const cf = Math.max(P.chim, 0.25 * heat);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r * 0.95, r * (0.4 + 0.5 * P.chim), '255,140,50', cf * (1 - P.cold)); ctx.restore();
    if (P.puff) { ctx.fillStyle = 'rgba(200,190,190,0.35)'; for (let i = 0; i < 3; i++) { const q = (AT * 0.8 + i / 3) % 1; circlePath(ctx, Math.sin(q * 6 + i) * r * 0.1, -r * (1.05 + q * 0.7), r * (0.1 + q * 0.2)); ctx.fill(); } }
    ctx.restore();
  }
  // the bell: brick courses, two iron bands
  const bell = [[-r * 1.0, r * 0.45], [-r * 0.95, -r * 0.2], [-r * 0.72, -r * 0.85], [-r * 0.35, -r * 1.25], [0, -r * 1.33], [r * 0.35, -r * 1.25], [r * 0.72, -r * 0.85], [r * 0.95, -r * 0.2], [r * 1.0, r * 0.45], [0, r * 0.52]];
  smoothShape(ctx, bell);
  ctx.fillStyle = vGrad(-r * 1.33, r * 0.52, [[0, P.cold ? '#6a5a52' : brickL], [0.45, brick], [1, brickD]]); ctx.fill(); outline(2.8);
  ctx.save(); smoothShape(ctx, bell); ctx.clip();
  ctx.strokeStyle = 'rgba(30,12,8,0.45)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {   // brick courses with staggered joints
    const y = -r * 1.2 + i * r * 0.19; ctx.beginPath(); ctx.moveTo(-r * 1.1, y); ctx.quadraticCurveTo(0, y + r * 0.06, r * 1.1, y); ctx.stroke();
    for (let j = -5; j <= 5; j++) { const x = (j + (i % 2) * 0.5) * r * 0.22; ctx.beginPath(); ctx.moveTo(x, y + r * 0.02); ctx.lineTo(x, y + r * 0.19); ctx.stroke(); }
  }
  ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.6, r * 0.35, r * 0.7, 0.3, 0, TAU); ctx.fillStyle = 'rgba(255,200,170,0.1)'; ctx.fill();   // light on the left
  ctx.beginPath(); ctx.ellipse(r * 0.75, -r * 0.1, r * 0.4, r * 0.9, -0.2, 0, TAU); ctx.fillStyle = 'rgba(20,6,4,0.25)'; ctx.fill();
  ctx.restore();
  for (const y of [-r * 0.82, r * 0.22]) {
    const w = y < 0 ? r * 0.74 : r * 1.0;
    ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(0, y + r * 0.1, w, y); ctx.lineTo(w, y + r * 0.1); ctx.quadraticCurveTo(0, y + r * 0.2, -w, y + r * 0.1); ctx.closePath();
    ctx.fillStyle = iron; ctx.fill(); outline(1.6);
    ctx.fillStyle = ironL; for (let i = -3; i <= 3; i++) { circlePath(ctx, i * w * 0.28, y + r * 0.07 + (1 - Math.abs(i) / 3) * r * 0.05, 1.8); ctx.fill(); }
  }
  // vents round the body
  const vg = P.vents * (1 - P.cold);
  for (const [vx, vy] of [[-0.78, -0.45], [0.78, -0.45], [-0.88, 0.0], [0.88, 0.0], [-0.5, -1.0], [0.5, -1.0]]) {
    ctx.save(); ctx.translate(vx * r, vy * r);
    roundRectPath(ctx, -r * 0.1, -r * 0.08, r * 0.2, r * 0.16, r * 0.04); ctx.fillStyle = vg > 0.3 ? hot(vg) : '#1a0e0a'; ctx.fill(); outline(1.4);
    if (vg > 0.05) { ctx.globalCompositeOperation = 'lighter'; glow(0, 0, r * (0.25 + 0.35 * vg), '255,150,50', 0.7 * vg); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
  }
  // the furnace door (opens to the side on its hinge, showing the white-hot core)
  const dW = r * 0.62, dH = r * 0.7, dX = 0, dY = -r * 0.2;
  const coreA = (P.open > 0 ? 1 : P.door) * (1 - P.cold);
  ctx.save(); ctx.translate(dX, dY);
  ctx.beginPath(); ctx.moveTo(-dW / 2, dH / 2); ctx.lineTo(-dW / 2, -dH * 0.15); ctx.quadraticCurveTo(0, -dH * 0.72, dW / 2, -dH * 0.15); ctx.lineTo(dW / 2, dH / 2); ctx.closePath();
  ctx.fillStyle = P.open > 0 ? '#fff6dc' : '#140806'; ctx.fill(); outline(2.2);
  if (P.open > 0) {
    ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    const pu = 0.75 + 0.25 * Math.sin(AT * 10);
    glow(0, 0, r * 0.7, '255,200,90', pu); glow(0, r * 0.05, r * 0.35, '255,255,220', pu);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, r * 1.6, '255,190,90', 0.55 * P.open); ctx.restore();
  }
  // the door leaf: closed in place, or swung out to the left (foreshortened)
  ctx.save(); ctx.translate(-dW / 2, 0); ctx.scale(Math.cos(P.open * 1.35), 1); ctx.translate(-P.open * r * 0.12, 0);
  ctx.beginPath(); ctx.moveTo(0, dH / 2); ctx.lineTo(0, -dH * 0.15); ctx.quadraticCurveTo(dW / 2, -dH * 0.72, dW, -dH * 0.15); ctx.lineTo(dW, dH / 2); ctx.closePath();
  ctx.fillStyle = vGrad(-dH * 0.6, dH / 2, [[0, '#4a4248'], [1, '#1c181c']]); ctx.fill(); outline(2);
  ctx.save(); ctx.clip();
  ctx.fillStyle = hot(coreA * (0.6 + 0.4 * heat)); for (let i = 0; i < 4; i++) roundRectPath(ctx, dW * (0.14 + i * 0.2), -dH * 0.3, dW * 0.08, dH * 0.72, 2), ctx.fill();   // grill slits
  ctx.globalCompositeOperation = 'lighter'; glow(dW / 2, dH * 0.05, r * 0.6, '255,140,40', 0.6 * coreA); ctx.restore();
  ctx.fillStyle = ironL; for (const yy of [-dH * 0.05, dH * 0.35]) { circlePath(ctx, dW * 0.05, yy, 2.2); ctx.fill(); }
  ctx.restore();
  ctx.restore();
  // the head: a hooded cowl on the dome with two eye slits that follow you
  ctx.save(); ctx.translate(lookX * 0.4, -r * 1.25 + P.head * r * 0.4);
  smoothShape(ctx, [[-r * 0.42, r * 0.12], [-r * 0.36, -r * 0.22], [0, -r * 0.42], [r * 0.36, -r * 0.22], [r * 0.42, r * 0.12], [0, r * 0.2]]);
  ctx.fillStyle = vGrad(-r * 0.42, r * 0.2, [[0, '#5a5258'], [1, iron]]); ctx.fill(); outline(2.2);
  const ea = P.eyes * (1 - P.cold) * (0.8 + 0.2 * Math.sin(AT * 7));
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(sx * r * 0.15 + lookX, -r * 0.04 + lookY); ctx.rotate(sx * 0.35);
    roundRectPath(ctx, -r * 0.1, -r * 0.035, r * 0.2, r * 0.07, r * 0.03); ctx.fillStyle = ea > 0.1 ? hot(0.9) : '#120806'; ctx.fill();
    if (ea > 0.05) { ctx.globalCompositeOperation = 'lighter'; glow(0, 0, r * 0.3, '255,170,60', ea); }
    ctx.restore();
  }
  ctx.restore();
  drawKilnValves(e, true);
  if (P.jet > 0 && e.bA !== undefined) {   // the breath: a flame jet out of the furnace door, down onto the floor where it aims
    const ax = Math.cos(e.bA), ay = Math.sin(e.bA), ex = ax * r * 2.6, ey = r * 0.7 + ay * r * 0.9;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const u = ((AT * 3 + i / 7) % 1), x = lerp(0, ex, u), y = lerp(-r * 0.2, ey, u * u);
      glow(x, y, r * (0.25 + 0.45 * u) * P.jet, u < 0.4 ? '255,240,200' : '255,140,50', 0.75 * P.jet * (1 - u * 0.5));
    }
    ctx.restore();
  }
  ctx.restore();
}

// =====================================================================================
// THE THORNMOTHER (front view): a vast carnivorous flower. Roots on the floor, a bark bulb,
// a thorned S-curved stem that leans toward you, two big leaves, two vine arms, and a
// head of petals round a toothed maw. 0.97.04: she walks on her roots (phase 2+), cracks a vine
// arm as a lash, topples when Uprooted, and her heart glows gold while she charges the bloom.
// =====================================================================================
function thornSidePose(e) {
  const Tc = CONFIG.thorn, st = e.state, t = e.t, T = x => bossT(e, x), k = x => clamp(t / x, 0, 1);
  const P = { grow: 1, petals: 0.45, vine: 0, plunge: 0, thorns: 0, headBack: 0, recoil: 0, throat: 0.4, shake: 0,
    walk: 0, tilt: 0, rootsUp: 0, lashArm: 0, lashUp: 0, lashHit: 0, droop: 0, gold: 0 };
  switch (st) {
    case 'intro': { const u = k(Tc.introTime); P.grow = easeOutBack(seg(u, 0, 0.7)); P.petals = 0.45 * seg(u, 0.6, 1); P.throat = seg(u, 0.7, 1) * 0.4; break; }
    case 'idle': P.walk = e.phase >= 2 && Math.hypot(e.vx || 0, e.vy || 0) > 8 ? 1 : 0; break;
    case 'roots_w': { const u = k(T(Tc.roots.windup)); P.vine = easeOut2(seg(u, 0, 0.7)); P.plunge = easeIn2(seg(u, 0.88, 1)); P.shake = 1.6 * seg(u, 0.6, 0.88); P.petals = 0.3; P.throat = 0.6; break; }
    case 'roots_a': P.vine = 1; P.plunge = 1; P.petals = 0.35; P.throat = 0.7; P.shake = 0.8; break;
    case 'ring_w': { const u = k(T(Tc.ring.windup)); P.petals = 0.45 * (1 - easeOut2(u)); P.thorns = easeIn2(u); P.shake = 2.2 * u; P.throat = 0.2; break; }
    case 'seeds_w': case 'pods_w': {
      const wu = T(st === 'seeds_w' ? Tc.seeds.windup : Tc.pods.windup), u = k(wu), iv = st === 'seeds_w' ? Tc.seeds.interval : 0.22; P.headBack = easeOut2(u); P.petals = 0.7; P.throat = 0.8;
      if (t > wu) { const ph = ((t - wu) % iv) / iv; P.recoil = 1 - ph; }
      break;
    }
    case 'lash_w': { const u = k(T(Tc.lash.windup)); P.lashArm = 1; P.lashUp = easeOut2(seg(u, 0, 0.75)); P.shake = 1.4 * seg(u, 0.7, 1); P.thorns = 0.4 * u; P.petals = 0.35; break; }
    case 'lash': { const u = k(Tc.lash.active); P.lashArm = 1; P.lashUp = 1 - easeOut2(u); P.lashHit = easeOut2(u); P.petals = 0.4; P.throat = 0.8; break; }
    case 'recover': { const u = k(e.recoverT || 0.5); if (e.lastAtk === 'lash') { P.lashArm = 1; P.lashHit = 1 - easeInOut(u); } break; }
    case 'uproot': { const u = k(Tc.anchors.uproot); P.tilt = easeIn2(u); P.rootsUp = easeOut2(u); P.petals = 0.45 + 0.45 * u; P.shake = 3 * (1 - u); P.throat = 0.6 + 0.4 * u; P.gold = u; break; }
    case 'uprooted': { const u = k(Tc.anchors.uprootedTime); P.tilt = 1 - 0.08 * Math.sin(t * 3) * 0.3; P.rootsUp = 1; P.petals = 0.95; P.throat = 1; P.gold = 1; P.droop = 0.3;
      if (u > 0.85) P.shake = 1.5; break; }
    case 'reroot': { const u = k(Tc.anchors.reroot); P.tilt = 1 - easeInOut(u); P.rootsUp = 1 - easeIn2(u); P.petals = 0.95 - 0.5 * u; P.shake = 2 * (1 - u); P.gold = 1 - u; P.throat = 1 - 0.6 * u; break; }
    case 'burst': { const u = k(Tc.bloom.burst); P.headBack = 1 - easeOut2(u); P.petals = 1; P.throat = 1; P.gold = 1 - u; P.shake = 3 * (1 - u); break; }
    case 'bared': { const u = k(Tc.bloom.baredTime); P.droop = 1 - seg(u, 0.85, 1); P.petals = 0.9; P.throat = 1; P.gold = 1; P.shake = u > 0.9 ? 1.2 : 0; break; }
    case 'transition': { const u = k(Tc.phaseTransition); P.petals = 0.9 * easeOut2(seg(u, 0, 0.25)) * (1 - seg(u, 0.85, 1)) + 0.45 * seg(u, 0.85, 1); P.headBack = 0.8 * (1 - seg(u, 0.7, 1)); P.throat = 1; P.shake = 2.4 * (1 - seg(u, 0.7, 1)); P.thorns = 0.6; break; }
  }
  if (e.charge && st !== 'transition') {   // Heart Bloom: the petals spread and the heart fills with gold
    const c = clamp(e.charge.t / Tc.bloom.charge, 0, 1);
    P.petals = Math.max(P.petals, 0.6 + 0.35 * c); P.gold = Math.max(P.gold, 0.4 + 0.6 * c); P.throat = Math.max(P.throat, 0.6 + 0.4 * c);
    if (c > 0.75) P.shake = Math.max(P.shake, 1.6 * (c - 0.75) / 0.25);
  }
  return P;
}
function drawThornmotherProfile(e) {
  const r = e.r, st = e.state, P = thornSidePose(e), ph = e.phase;
  const side = facingSign(e.face), sway = Math.sin(AT * 1.3 + e.bob) * 0.06;
  const bark = '#4a3524', barkD = '#241810', barkL = '#7a5a3a', stem = '#3f6a35', stemD = '#1e3a1c', stemL = '#7fb06a', petal = '#9a3a5a', petalD = '#4a1428', petalL = '#e07a9a';
  ctx.save();
  tremble(P.shake);
  profileShadow(r, 1.4 + 0.3 * P.tilt);
  hitSquash(e, 0.4);
  if (P.grow !== 1) { ctx.beginPath(); ctx.rect(-r * 5, -r * 7, r * 10, r * 7.8); ctx.clip(); }
  ctx.translate(0, r * 0.8); ctx.scale(1, Math.max(0.01, P.grow)); ctx.translate(0, -r * 0.8);
  // walking on her roots: a heavy sway and bob; Uprooted: she topples to one side, roots in the air
  const gait = AT * 4.2 + e.bob, bob = P.walk ? Math.abs(Math.sin(gait)) * r * 0.1 : 0;
  ctx.translate(0, -bob);
  if (P.walk) { ctx.translate(0, r * 0.8); ctx.rotate(Math.sin(gait) * 0.05); ctx.translate(0, -r * 0.8); }
  const tiltS = -side;
  if (P.tilt > 0) { ctx.translate(tiltS * r * 0.6, r * 0.8); ctx.rotate(tiltS * 0.62 * P.tilt); ctx.translate(-tiltS * r * 0.6, -r * 0.8 - P.tilt * r * 0.12); }
  if (P.droop > 0) { ctx.translate(0, r * 0.8); ctx.scale(1, 1 - 0.12 * P.droop); ctx.translate(0, -r * 0.8); }
  const hot = P.gold > 0, glowA = hot ? 0.25 + 0.3 * P.gold : 0.15 + 0.1 * Math.sin(AT * 2) + (st === 'roots_w' || st === 'ring_w' || st === 'seeds_w' || st === 'pods_w' || st === 'lash_w' ? 0.2 : 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -r * 1.4, r * 2.4, hot ? '255,230,140' : '120,255,170', glowA); ctx.restore();
  // roots across the floor (she walks on them; torn up they curl in the air)
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const sx = i % 2 ? 1 : -1, n = (i >> 1), len = r * (1.1 + n * 0.35), wig = Math.sin(AT * 1.2 + i) * r * 0.04;
    const step = P.walk ? Math.max(0, Math.sin(gait + i * 2.1)) * r * 0.22 : 0, up = P.rootsUp * r * (0.35 + 0.25 * n), curl = P.rootsUp * Math.sin(AT * 5 + i) * r * 0.08;
    const pts = [[sx * r * 0.3, r * 0.55], [sx * (r * 0.7 + n * r * 0.1), r * 0.62 + n * r * 0.05 + wig - step * 0.5 - up * 0.4], [sx * len, r * 0.78 + wig - step - up + curl], [sx * (len + r * 0.3), r * 0.7 - n * r * 0.04 - step * 0.6 - up * 1.3 + curl]];
    taperPath(pts, u => r * (0.22 - 0.18 * u)); ctx.fillStyle = i < 2 ? bark : barkD; ctx.fill(); outline(1.8);
    if (P.rootsUp > 0.3 && ART_DETAIL && Math.random() < 0.05 * P.rootsUp) addP({ type: 'dot', x: e.x + sx * len, y: e.y + r * 0.6 - up, vx: fxRand(-20, 20), vy: fxRand(10, 60), life: 0.5, size: 2.5, color: '#4a3826', drag: 1, grav: 300 });   // earth falling off the torn roots
  }
  // the bark bulb
  const bulb = [[-r * 0.85, r * 0.7], [-r * 0.9, r * 0.25], [-r * 0.55, -r * 0.15], [-r * 0.2, -r * 0.28], [r * 0.2, -r * 0.28], [r * 0.55, -r * 0.15], [r * 0.9, r * 0.25], [r * 0.85, r * 0.7]];
  smoothShape(ctx, bulb); ctx.fillStyle = vGrad(-r * 0.3, r * 0.75, [[0, barkL], [0.5, bark], [1, barkD]]); ctx.fill(); outline(2.6);
  ctx.save(); smoothShape(ctx, bulb); ctx.clip(); ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 1.5;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * r * 0.22, -r * 0.3); ctx.quadraticCurveTo(i * r * 0.32, r * 0.2, i * r * 0.26, r * 0.75); ctx.stroke(); }
  ctx.restore();
  // the stem: an S-curve leaning toward the player; thorns bristle for the ring
  const lean = side * 0.22 + sway, top = [Math.sin(lean) * r * 1.6 - P.headBack * side * r * 0.35, -r * 1.95 + Math.abs(Math.sin(lean)) * r * 0.2 + P.headBack * r * 0.15 + P.recoil * r * 0.08];
  const stemPts = [[0, -r * 0.1], [-side * r * 0.25, -r * 0.7], [side * r * 0.2 + top[0] * 0.4, -r * 1.3], [top[0], top[1]]];
  // two big leaves at the base of the stem (drawn first: behind the stem)
  for (const sx of [-1, 1]) {
    const lsw = Math.sin(AT * 1.6 + sx) * 0.08 + (P.thorns ? -0.2 : 0);
    ctx.save(); ctx.translate(sx * r * 0.2, -r * 0.25); ctx.rotate(sx * (-0.3 + lsw));
    const L = r * (1.15 + (sx === side ? 0.15 : 0));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(sx * L * 0.3, -L * 0.35, sx * L * 0.85, -L * 0.25, sx * L, L * 0.12);
    ctx.bezierCurveTo(sx * L * 0.7, L * 0.15, sx * L * 0.25, L * 0.2, 0, 0); ctx.closePath();
    ctx.fillStyle = vGrad(-L * 0.3, L * 0.2, [[0, stemL], [1, stemD]]); ctx.fill(); outline(2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sx * L * 0.5, -L * 0.12, sx * L * 0.95, L * 0.1); ctx.strokeStyle = 'rgba(10,30,10,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }
  // vine arms: hang and curl; rise over the head in the root wind-up, then plunge into the floor.
  // The lash: the arm on your side draws back high, then cracks down and out across the floor.
  const lashSide = P.lashArm ? facingSign(e.lashA || e.face) : 0;
  for (const sx of [-1, 1]) {
    const base = [sx * r * 0.12 + lerp(0, top[0], 0.35), -r * 0.85];
    const rest = [sx * r * 1.0, -r * 0.4], up = [sx * r * 0.8, -r * 2.4], down = [sx * r * 0.95 + side * r * 0.5, r * 0.8];
    let tip = [lerp(rest[0], up[0], P.vine), lerp(rest[1], up[1], P.vine)];
    tip = [lerp(tip[0], down[0], P.plunge), lerp(tip[1], down[1], P.plunge)];
    if (sx === lashSide) {
      const back = [sx * r * 1.5, -r * 2.7], crack = [sx * r * 3.2, r * 0.75];   // drawn back high beside the head (not hidden behind it)
      tip = [lerp(tip[0], back[0], P.lashUp), lerp(tip[1], back[1], P.lashUp)];
      tip = [lerp(tip[0], crack[0], P.lashHit), lerp(tip[1], crack[1], P.lashHit)];
      if (P.lashHit > 0.2 && P.lashHit < 0.95) smearArc(0, -r * 0.8, r * 2.6, sx > 0 ? -1.2 : Math.PI + 1.2, sx > 0 ? 0.3 : Math.PI - 0.3, r * 0.18, '216,240,160', 0.45 * (1 - P.lashHit));
    }
    const mid = [lerp(base[0], tip[0], 0.5) + sx * r * 0.45 * (1 - P.plunge * 0.5), lerp(base[1], tip[1], 0.5) - r * 0.2];
    const curl = Math.sin(AT * 2 + sx) * r * 0.06;
    const pts = []; for (let j = 0; j <= 8; j++) { const u = j / 8, a = 1 - u; pts.push([a * a * base[0] + 2 * a * u * mid[0] + u * u * tip[0] + curl * u, a * a * base[1] + 2 * a * u * mid[1] + u * u * tip[1]]); }
    const vw = sx === lashSide ? 0.28 : 0.2;   // the lashing arm swells
    taperPath(pts, u => r * (vw - (vw - 0.05) * u)); ctx.fillStyle = vGrad(-r * 2.4, r * 0.8, [[0, stemL], [1, stemD]]); ctx.fill(); outline(1.8);
    for (let j = 2; j < 8; j += 2) { const [x, y] = pts[j]; ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x + sx * r * 0.12, y - r * 0.1); ctx.lineTo(x + 2, y + 1); ctx.closePath(); ctx.fillStyle = '#d8e8b0'; ctx.fill(); outline(1); }
  }
  // stem
  const sp = []; for (let j = 0; j <= 10; j++) { const u = j / 10; const a = stemPts, q = 1 - u; sp.push([q * q * q * a[0][0] + 3 * q * q * u * a[1][0] + 3 * q * u * u * a[2][0] + u * u * u * a[3][0], q * q * q * a[0][1] + 3 * q * q * u * a[1][1] + 3 * q * u * u * a[2][1] + u * u * u * a[3][1]]); }
  taperPath(sp, u => r * (0.5 - 0.22 * u)); ctx.fillStyle = vGrad(-r * 2, 0, [[0, stemL], [0.5, stem], [1, stemD]]); ctx.fill(); outline(2.4);
  for (let j = 1; j < 10; j++) {   // thorns along both edges, longer when bristling
    const [x0, y0] = sp[j - 1], [x1, y1] = sp[j], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = r * (0.25 - 0.1 * j / 10);
    for (const s2 of [-1, 1]) {
      if ((j + (s2 > 0 ? 1 : 0)) % 2) continue;
      const len = r * (0.12 + 0.25 * P.thorns), bx = x1 + nx * w * s2, by = y1 + ny * w * s2;
      ctx.beginPath(); ctx.moveTo(bx - dx / l * 3, by - dy / l * 3); ctx.lineTo(bx + nx * len * s2 - dx / l * len * 0.4, by + ny * len * s2 - dy / l * len * 0.4); ctx.lineTo(bx + dx / l * 3, by + dy / l * 3); ctx.closePath();
      ctx.fillStyle = P.thorns > 0.5 ? '#ffd8e0' : '#d8e8b0'; ctx.fill(); outline(1);
    }
  }
  // the head: petals round a toothed maw, facing us; tilted along the stem
  const hAng = Math.atan2(sp[10][1] - sp[8][1], sp[10][0] - sp[8][0]) + Math.PI / 2;
  ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(hAng * 0.6);
  const open = P.petals, n = 8, R0 = r * 0.42;
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < n; i++) {
      const a = (i + layer * 0.5) / n * TAU + Math.sin(AT * 1.5 + i) * 0.03;
      const len = r * (layer ? 0.75 : 0.95) * (0.65 + 0.55 * open), spread = 0.28 + 0.18 * open;
      const tipR = R0 * (0.6 + open * 0.4) + len;
      ctx.beginPath(); ctx.moveTo(Math.cos(a - spread) * R0 * 0.7, Math.sin(a - spread) * R0 * 0.7);
      ctx.quadraticCurveTo(Math.cos(a - spread * 0.8) * tipR * 0.8, Math.sin(a - spread * 0.8) * tipR * 0.8, Math.cos(a) * tipR, Math.sin(a) * tipR);
      ctx.quadraticCurveTo(Math.cos(a + spread * 0.8) * tipR * 0.8, Math.sin(a + spread * 0.8) * tipR * 0.8, Math.cos(a + spread) * R0 * 0.7, Math.sin(a + spread) * R0 * 0.7);
      ctx.closePath();
      ctx.fillStyle = layer ? vGrad(-tipR, tipR, [[0, petalL], [1, petal]]) : vGrad(-tipR, tipR, [[0, petal], [1, petalD]]); ctx.fill(); outline(1.8);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * R0 * 0.8, Math.sin(a) * R0 * 0.8); ctx.lineTo(Math.cos(a) * tipR * 0.85, Math.sin(a) * tipR * 0.85); ctx.strokeStyle = 'rgba(40,6,20,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
    }
  }
  // closing petals for the ring: a tight bud shell over the face
  if (open < 0.2) { const c = 1 - open / 0.2; smoothShape(ctx, radialPts(10, a => R0 * (1.25 + 0.15 * Math.sin(a * 5)))); ctx.fillStyle = `rgba(110,30,60,${0.9 * c})`; ctx.fill(); if (c > 0.5) outline(2); }
  // maw: teeth ring and a glowing throat
  const mawR = R0 * (0.75 + 0.35 * open) * (1 + 0.1 * P.recoil);
  circlePath(ctx, 0, 0, mawR); ctx.fillStyle = '#2a0812'; ctx.fill(); outline(2);
  const th = P.throat * (ph === 3 ? 1.2 : 1), gold = P.gold > 0.5;
  markMuzzle(e, 0, 0);   // seeds and brood pods leave the maw (0.97.04)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, mawR * (1.2 + th + P.gold * 0.6), gold ? '255,230,140' : '255,90,130', 0.6 * th + 0.3 * P.gold); ctx.restore();
  circlePath(ctx, 0, 0, mawR * (0.45 + 0.15 * P.gold)); ctx.fillStyle = gold ? '#fff3b0' : `rgba(255,${120 + 80 * th | 0},150,1)`; ctx.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.18) * mawR, Math.sin(a - 0.18) * mawR); ctx.lineTo(Math.cos(a) * mawR * 0.62, Math.sin(a) * mawR * 0.62); ctx.lineTo(Math.cos(a + 0.18) * mawR, Math.sin(a + 0.18) * mawR); ctx.closePath(); ctx.fillStyle = '#f4ead4'; ctx.fill(); outline(1); }
  ctx.restore();
  ctx.restore();
}

Object.assign(PROFILE_ART, { brute: drawBruteProfile, elite: drawBruteProfile, flarecaster: drawFlarecasterProfile, warden: drawWardenProfile, kiln: drawKilnProfile, thorn: drawThornmotherProfile });
