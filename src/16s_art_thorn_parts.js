// =====================================================================================
// §16s SIDE-VIEW ART for the Thornmother's parts (0.97.04): Anchor Root, Brood Pod, Heart Petal.
// Same frame as 16k: +x = forward, +y = down, origin = the ground point. Poses are pure in (state, e.t).
// =====================================================================================
// Anchor Root: a gnarled knot of root arching out of the floor, a sap bulb glowing in the middle.
// It sprouts out of the floor; when it answers a cut, the bulb flares red and the arch rears.
function drawThornRootProfile(e) {
  const r = e.r, sprout = e.state === 'sprout' ? easeOutBack(clamp(e.t / CONFIG.thorn.anchors.sprout, 0, 1)) : 1;
  const rp = e.reply, R = e.def.cfg.reply, rt = rp ? rp.t : -1;
  const rear = rp ? (rt < R.delay + R.windup ? easeOut2(clamp(rt / (R.delay + R.windup), 0, 1)) : 1 - easeOut2(clamp((rt - R.delay - R.windup) / R.active, 0, 1))) : 0;
  const hurt = 1 - clamp(e.hp / e.maxHp, 0, 1), sway = Math.sin(AT * 1.4 + e.id) * 0.04;
  ctx.save(); ctx.scale(PROFILE_SCALE.thornroot, PROFILE_SCALE.thornroot);
  profileShadow(r, 1.3);
  hitSquash(e, 0.3);
  ctx.beginPath(); ctx.rect(-r * 4, -r * 5, r * 8, r * 5.8); ctx.clip();
  ctx.translate(0, r * 0.8); ctx.scale(1, Math.max(0.01, sprout)); ctx.translate(0, -r * 0.8);
  if (rear > 0) tremble(1.2 * rear);
  // broken floor round the base
  for (let i = 0; i < 5; i++) { const a = Math.PI + 0.2 + i * 0.68; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 1.1, r * 0.78 + Math.sin(a) * r * 0.2, r * 0.22, r * 0.1, a, 0, TAU); ctx.fillStyle = '#3a2a1c'; ctx.fill(); outline(1.2); }
  ctx.lineCap = 'round';
  // three strands twisting up into an arch, thorned
  const top = -r * (2.0 + 0.35 * rear);
  for (let k = 0; k < 3; k++) {
    const sx = k - 1, ph = k * 2.1, w0 = r * (0.42 - 0.06 * Math.abs(sx));
    const pts = [];
    for (let j = 0; j <= 10; j++) {
      const u = j / 10, y = lerp(r * 0.75, top, Math.sin(u * Math.PI * 0.5)) + Math.sin(u * Math.PI) * r * 0.1 * sx;
      const x = sx * r * 0.55 * (1 - u) + Math.sin(u * 5 + ph + AT * 0.8) * r * 0.16 + (u * u) * r * (0.5 * sx + sway * 6);
      pts.push([x, y]);
    }
    taperPath(pts, u => w0 * (1 - 0.65 * u)); ctx.fillStyle = vGrad(top, r * 0.8, [[0, '#9a7a4a'], [0.5, '#5a4026'], [1, '#2a1c10']]); ctx.fill(); outline(1.8);
    for (let j = 2; j < 10; j += 2) {   // thorns
      const [x, y] = pts[j], d = j % 4 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x + d * r * (0.28 + 0.15 * rear), y - r * 0.12); ctx.lineTo(x + 2, y + 2); ctx.closePath();
      ctx.fillStyle = rear > 0.3 ? '#ffd8e0' : '#e6dcb0'; ctx.fill(); outline(1);
    }
  }
  // cracks where it was cut
  if (hurt > 0.05) { ctx.strokeStyle = 'rgba(255,240,180,0.7)'; ctx.lineWidth = 1.5; for (let i = 0; i < Math.ceil(hurt * 4); i++) { const y = -r * (0.3 + i * 0.35); ctx.beginPath(); ctx.moveTo(-r * 0.3, y); ctx.lineTo(0, y - r * 0.12); ctx.lineTo(r * 0.25, y + r * 0.05); ctx.stroke(); } }
  // the sap bulb: amber, pulsing toward her; red when it answers
  const by = -r * 1.15 - 0.2 * r * rear, pulse = 0.5 + 0.5 * Math.sin(AT * 3 + e.id), red = rear;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, by, r * (1.3 + 0.6 * red), red > 0.2 ? '255,80,110' : '232,214,120', 0.35 + 0.25 * pulse + 0.3 * red); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, by, r * 0.42, r * 0.5, 0, 0, TAU);
  ctx.fillStyle = vGrad(by - r * 0.5, by + r * 0.5, red > 0.2 ? [[0, '#ffd0d8'], [1, '#c8304a']] : [[0, '#fff4c0'], [1, '#c9a35a']]); ctx.fill(); outline(2);
  circlePath(ctx, -r * 0.12, by - r * 0.15, r * 0.1); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  ctx.restore();
}
// Brood Pod: an upright seed pod on a short stalk; something kicks inside, faster as it ripens.
function drawBroodPodProfile(e) {
  const r = e.r, k = clamp(e.t / e.def.cfg.grow, 0, 1), land = easeOutBack(clamp(e.age / 0.25, 0, 1));
  const beat = Math.max(0, Math.sin(AT * (4 + 12 * k))) * k, sw = 1 + 0.12 * k + 0.06 * beat;
  ctx.save(); ctx.scale(PROFILE_SCALE.broodpod, PROFILE_SCALE.broodpod);
  profileShadow(r, 1.1);
  hitSquash(e, 0.3);
  ctx.translate(0, r * 0.8); ctx.scale(sw * land, (1 + 0.18 * k) * land); ctx.translate(0, -r * 0.8);
  ctx.lineCap = 'round';
  for (const sx of [-1, 1]) { taperPath([[0, r * 0.6], [sx * r * 0.5, r * 0.72], [sx * r * 0.95, r * 0.8]], u => r * (0.14 - 0.1 * u)); ctx.fillStyle = '#3a5a2a'; ctx.fill(); outline(1.2); }
  const H = r * 2.3, cy = r * 0.6 - H * 0.55;
  const pod = [[0, r * 0.62], [-r * 0.8, r * 0.1], [-r * 0.85, cy], [-r * 0.45, cy - H * 0.35], [0, cy - H * 0.5], [r * 0.45, cy - H * 0.35], [r * 0.85, cy], [r * 0.8, r * 0.1]];
  smoothShape(ctx, pod); ctx.fillStyle = vGrad(cy - H * 0.5, r * 0.6, [[0, '#d8f27a'], [0.45, '#7aa84a'], [1, '#2f4a22']]); ctx.fill(); outline(2);
  ctx.save(); smoothShape(ctx, pod); ctx.clip();
  ctx.strokeStyle = 'rgba(30,50,20,0.55)'; ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * r * 0.18, r * 0.6); ctx.quadraticCurveTo(i * r * 0.42, cy, i * r * 0.1, cy - H * 0.5); ctx.stroke(); }
  // the shape inside: a dark curled thing, pressing out as it ripens
  ctx.globalCompositeOperation = 'source-atop';
  ctx.beginPath(); ctx.ellipse(r * 0.1 * Math.sin(AT * 3), cy + r * 0.1, r * (0.3 + 0.25 * k), r * (0.4 + 0.3 * k), 0.3 * Math.sin(AT * 2), 0, TAU);
  ctx.fillStyle = `rgba(40,20,30,${0.25 + 0.45 * k})`; ctx.fill();
  ctx.restore();
  if (k > 0.75) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, cy, r * 1.4, '255,120,110', 0.35 * (k - 0.75) / 0.25 + 0.2 * beat); ctx.restore(); }
  ctx.restore();
}
// Heart Petal: a great petal standing up from the floor, curling outward, its veins full of pollen.
function drawThornPetalProfile(e) {
  const r = e.r, out = Math.cos(e.ang || 0) >= 0 ? 1 : -1, grow = easeOutBack(clamp(e.age / 0.35, 0, 1));
  const hurt = 1 - clamp(e.hp / e.maxHp, 0, 1), boss = bossOf(), c = boss && boss.charge ? clamp(boss.charge.t / CONFIG.thorn.bloom.charge, 0, 1) : 0;
  const sway = Math.sin(AT * 2 + e.id) * 0.05;
  ctx.save();
  profileShadow(r, 1.3);
  hitSquash(e, 0.3);
  ctx.translate(0, r * 0.8); ctx.scale(grow, grow); ctx.rotate(out * (0.18 + sway + 0.1 * hurt));
  const H = r * 2.6, W = r * 1.05;
  const petalPath = () => { ctx.beginPath(); ctx.moveTo(-W * 0.3, 0); ctx.bezierCurveTo(-W * 1.1, -H * 0.3, -W * 0.8, -H * 0.85, out * W * 0.35, -H); ctx.bezierCurveTo(W * 0.9, -H * 0.8, W * 1.1, -H * 0.3, W * 0.3, 0); ctx.closePath(); };
  petalPath(); ctx.fillStyle = vGrad(-H, 0, [[0, '#f8b0c8'], [0.5, '#c0507a'], [1, '#5a1830']]); ctx.fill(); outline(2);
  ctx.save(); petalPath(); ctx.clip();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';   // pollen in the veins, filling with the charge
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * W * 0.45, -H * 0.5, out * W * 0.25 + i * W * 0.2, -H * 0.95);
    ctx.strokeStyle = `rgba(244,226,122,${0.25 + 0.6 * c})`; ctx.lineWidth = 2 + 2 * c; ctx.stroke();
  }
  ctx.restore();
  if (hurt > 0.05) { ctx.strokeStyle = 'rgba(60,10,25,0.8)'; ctx.lineWidth = 2; for (let i = 0; i < Math.ceil(hurt * 3); i++) { const y = -H * (0.3 + i * 0.22); ctx.beginPath(); ctx.moveTo(-W * 0.6, y); ctx.lineTo(-W * 0.1, y - r * 0.15); ctx.lineTo(W * 0.4, y + r * 0.05); ctx.stroke(); } }
  ctx.restore();
  for (let i = 0; i < 3; i++) { const u = (AT * 0.7 + i / 3 + e.id * 0.1) % 1; ctx.fillStyle = `rgba(244,226,122,${(1 - u) * (0.4 + 0.5 * c)})`; ctx.fillRect(out * W * 0.3 + Math.sin(u * 9 + i) * 6 - 1.5, -H - u * r * 1.5, 3, 3); }
  ctx.restore();
}
Object.assign(PROFILE_ART, { thornroot: drawThornRootProfile, broodpod: drawBroodPodProfile, thornpetal: drawThornPetalProfile });
Object.assign(PROFILE_TOP, { thornroot: -2.3, broodpod: -2.0, thornpetal: -2.3 });
Object.assign(PROFILE_SCALE, { thornroot: 1.35, broodpod: 1.2 });   // read as big as their floor marks
