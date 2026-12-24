// =====================================================================================
// §16p THE GLOAMING COURT (biome 4, 0.97): marble floor, eclipse mosaic, ash drifts, sun lamps,
// columns and sunshafts. Visual only, except the shaft update at the bottom (gameplay numbers in
// CONFIG.court.shafts).
// Side view is the court's main camera: columns stand upright and are sorted with the bodies (a
// body behind a column is hidden by it, and the column turns see-through so you never lose
// yourself, a foe or a telegraph). Sunshafts read as columns of light falling from the roof.
// =====================================================================================

// --- floor ----------------------------------------------------------------------------------
// Big polished slabs of warm grey marble with pale veins, thin gilt seams between them, a few
// chipped or cracked slabs. Kept dark and low-contrast so bodies and telegraphs stay on top.
function drawMarbleFloor(g, R, L) {
  const F = FLOOR, T = 74;
  for (let row = 0, y = F.y0 - 10; y < F.y1; y += T, row++) {
    const off = (row % 2) ? T / 2 : 0;
    for (let x = F.x0 - off; x < F.x1; x += T) {
      const l = L.tile[4] + R() * L.tile[5];
      g.fillStyle = `hsl(${L.tile[0] + R() * L.tile[1]},${L.tile[2] + R() * L.tile[3]}%,${l}%)`;
      g.fillRect(x + 1, y + 1, T - 2, T - 2);
      // veins: two soft wandering lines across the slab
      g.save(); g.beginPath(); g.rect(x + 1, y + 1, T - 2, T - 2); g.clip();
      for (let v = 0; v < 2; v++) {
        let vx = x + R() * T, vy = y, a = Math.PI / 2 + (R() - 0.5) * 1.4;
        g.beginPath(); g.moveTo(vx, vy);
        for (let k = 0; k < 6; k++) { a += (R() - 0.5) * 0.8; vx += Math.cos(a) * 15; vy += Math.sin(a) * 15; g.lineTo(vx, vy); }
        g.strokeStyle = `rgba(255,240,215,${0.035 + R() * 0.04})`; g.lineWidth = 1 + R() * 1.6; g.stroke();
      }
      const sheen = g.createLinearGradient(x, y, x + T, y + T);   // polish: light from the upper left
      sheen.addColorStop(0, 'rgba(255,235,200,0.05)'); sheen.addColorStop(0.5, 'rgba(255,235,200,0)'); sheen.addColorStop(1, 'rgba(0,0,0,0.12)');
      g.fillStyle = sheen; g.fillRect(x, y, T, T);
      g.restore();
      if (R() < 0.12) crack(g, R, x, y, T, L.crack, 1.2);
      if (R() < L.crackGlowChance) crack(g, R, x, y, T, L.crackGlow, 1.3);
      if (R() < 0.08) {   // a chipped corner
        const cx = R() < 0.5 ? x + 1 : x + T - 1, cy = R() < 0.5 ? y + 1 : y + T - 1, s = 8 + R() * 10;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (cx > x + 2 ? -s : s), cy); g.lineTo(cx, cy + (cy > y + 2 ? -s : s)); g.closePath();
        g.fillStyle = 'rgba(8,6,5,0.55)'; g.fill();
      }
    }
  }
  // gilt seams (drawn after the slabs so they sit in the gaps)
  g.strokeStyle = 'rgba(205,165,90,0.16)'; g.lineWidth = 1.2;
  for (let row = 0, y = F.y0 - 10; y < F.y1; y += T, row++) {
    g.beginPath(); g.moveTo(F.x0, y); g.lineTo(F.x1, y); g.stroke();
    const off = (row % 2) ? T / 2 : 0;
    for (let x = F.x0 - off; x < F.x1; x += T) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + T); g.stroke(); }
  }
}

// Ash drifted against the walls and into the corners, a few scattered patches on the floor.
function drawAshDrifts(g, R) {
  const F = FLOOR;
  g.save();
  const patch = (px, py, rx, ry, a) => {
    const gr = g.createRadialGradient(px, py, 0, px, py, rx);
    gr.addColorStop(0, `rgba(150,140,130,${a})`); gr.addColorStop(1, 'rgba(150,140,130,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, TAU); g.fill();
  };
  for (let i = 0; i < 16; i++) {   // along the walls
    const side = i % 4, u = R();
    const px = side === 0 ? F.x0 + 10 : side === 1 ? F.x1 - 10 : F.x0 + 40 + u * (F.x1 - F.x0 - 80);
    const py = side === 2 ? F.y0 + 8 : side === 3 ? F.y1 - 8 : F.y0 + 40 + u * (F.y1 - F.y0 - 80);
    patch(px, py, 40 + R() * 50, 14 + R() * 12, 0.12 + R() * 0.08);
  }
  for (let i = 0; i < 6; i++) patch(F.x0 + 120 + R() * (F.x1 - F.x0 - 240), F.y0 + 90 + R() * (F.y1 - F.y0 - 180), 24 + R() * 30, 9 + R() * 8, 0.08);
  for (let i = 0; i < 40; i++) {   // flecks, some still faintly gold
    const px = F.x0 + R() * (F.x1 - F.x0), py = F.y0 + R() * (F.y1 - F.y0);
    g.fillStyle = R() < 0.2 ? 'rgba(255,200,120,0.25)' : 'rgba(170,160,150,0.25)'; g.fillRect(px, py, 1.6, 1.2);
  }
  g.restore();
}

// The eclipse mosaic in the middle of the hall: a gold sun with a dark moon sliding over it,
// rays of tesserae. Faint on purpose: it must never read as a danger circle.
function drawEclipseMosaic(g, R) {
  const cx = 640, cy = (FLOOR.y0 + FLOOR.y1) / 2;
  g.save(); g.translate(cx, cy);
  for (let i = 0; i < 24; i++) {   // rays: long and short, made of small tiles
    const a = i * TAU / 24, len = i % 2 ? 120 : 150;
    for (let d = 66; d < len; d += 9) {
      g.save(); g.rotate(a); g.fillStyle = `rgba(220,180,100,${0.07 + (i % 2 ? 0 : 0.03)})`; g.fillRect(d, -3, 7, 6); g.restore();
    }
  }
  g.strokeStyle = 'rgba(220,180,100,0.12)'; g.lineWidth = 3; circlePath(g, 0, 0, 160); g.stroke();
  g.lineWidth = 1; circlePath(g, 0, 0, 168); g.stroke();
  const sun = g.createRadialGradient(0, 0, 4, 0, 0, 62);
  sun.addColorStop(0, 'rgba(240,200,120,0.18)'); sun.addColorStop(1, 'rgba(200,150,70,0.1)');
  circlePath(g, 0, 0, 60); g.fillStyle = sun; g.fill();
  g.strokeStyle = 'rgba(240,205,130,0.16)'; g.lineWidth = 2; g.stroke();
  // the moon: darker disc, offset, with a cold rim
  circlePath(g, 24, -14, 52); g.fillStyle = 'rgba(16,14,22,0.42)'; g.fill();
  g.strokeStyle = 'rgba(170,190,240,0.14)'; g.lineWidth = 1.5; g.stroke();
  g.restore();
}

// --- columns and the fallen column ---------------------------------------------------------
// Visual height and break of a column, stable per footprint and run.
function columnLook(o) {
  const R = mulberry32(((o.x * 73856093) ^ (o.y * 19349663) ^ (G.seed || 7)) >>> 0);
  const H0 = 135 + R() * 75, broken = R() < 0.55, cap = o.y + o.h - FLOOR.y0 - 8;   // a top never reaches into the wall strip (doors, HUD)
  return { H: Math.min(cap, broken ? H0 * (0.72 + R() * 0.15) : H0), broken, chip: R(), band: 0.3 + R() * 0.12, R };
}
// Static part (drawn once into the room's floor layer): only its contact shadow and rubble
// (the upright column is drawn with the bodies).
function drawCourtObstacle(g, o, R) {
  const OL = look().obstacle;
  if (o.fallen) return drawFallenColumn(g, o, R, OL);
  const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
  g.save();
  for (let i = 0; i < 5; i++) {   // rubble and ash at the foot
    const a = R() * TAU, d = o.w * 0.6 + R() * 10, rr = 1.6 + R() * 2.4;
    circlePath(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, rr); g.fillStyle = OL.rubble; g.fill(); g.lineWidth = 1; g.strokeStyle = COLORS.outline; g.stroke();
  }
  // the shadow it throws on the floor (sun from the upper left)
  g.beginPath(); g.ellipse(cx + 16, o.y + o.h - 4, o.w * 0.95, 11, 0.08, 0, TAU); g.fillStyle = 'rgba(0,0,0,0.38)'; g.fill();
  g.restore();
}
function drawFallenColumn(g, o, R, OL) {
  // a toppled column lying on its side: drums of the shaft, the broken end jagged, rubble around.
  // Low enough to stay on the floor layer (not drawn with the bodies).
  const x0 = o.x, x1 = o.x + o.w, y0 = o.y, y1 = o.y + o.h, m = (y0 + y1) / 2;
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.38)'; roundRectPath(g, x0 + 6, y0 + 10, o.w, o.h, o.h / 2); g.fill();
  for (let i = 0; i < 8; i++) { const px = x0 + R() * o.w, py = R() < 0.5 ? y0 - 4 - R() * 8 : y1 + 4 + R() * 8, rr = 1.6 + R() * 2.6;
    circlePath(g, px, py, rr); g.fillStyle = OL.rubble; g.fill(); g.lineWidth = 1; g.strokeStyle = COLORS.outline; g.stroke(); }
  const body = () => { g.beginPath(); g.moveTo(x0 + 8, y0); g.lineTo(x1 - 14, y0); g.lineTo(x1 - 6, y0 + 6); g.lineTo(x1 - 12, m); g.lineTo(x1 - 3, y1 - 6); g.lineTo(x1 - 10, y1); g.lineTo(x0 + 8, y1); g.quadraticCurveTo(x0 - 3, m, x0 + 8, y0); g.closePath(); };
  body();
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#efe5cf'); gr.addColorStop(0.45, OL.top); gr.addColorStop(1, OL.bottom);
  g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = COLORS.outline; g.stroke();
  g.save(); body(); g.clip();
  g.strokeStyle = 'rgba(80,70,56,0.45)'; g.lineWidth = 1;   // flutes along the shaft
  for (let k = 1; k < 5; k++) { const yy = y0 + o.h * k / 5; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); }
  g.strokeStyle = 'rgba(30,24,18,0.6)'; g.lineWidth = 2;   // drum joints
  for (let x = x0 + 60; x < x1 - 30; x += 62) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 3, y1); g.stroke(); }
  g.strokeStyle = 'rgba(220,180,100,0.55)'; g.lineWidth = 2.5;   // the gilt band
  g.beginPath(); g.moveTo(x0 + o.w * 0.3, y0); g.lineTo(x0 + o.w * 0.3 + 2, y1); g.stroke();
  g.restore();
  g.beginPath(); g.ellipse(x0 + 9, m, 6, o.h / 2 - 1, 0, 0, TAU); g.fillStyle = '#cfc3aa'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = COLORS.outline; g.stroke();   // the base face
  g.restore();
}

// Upright column in side view. Origin: the front edge of its footprint (that is its sort line).
function columnAlpha(o, top) {
  // see-through when anything you need to see stands behind it (north of its foot, inside its drawn height)
  const x0 = o.x - 10, x1 = o.x + o.w + 10, yb = o.y, yt = top;
  const behind = (x, y, r = 0) => x + r > x0 && x - r < x1 && y < yb && y > yt - 20;
  const p = G.player;
  if (p && !p.dead && behind(p.x, p.y, p.r)) return 0.3;
  for (const e of G.enemies) if (behind(e.x, e.y, e.r)) return 0.42;
  for (const h of G.hazards) if (!h.done && behind(h.x, h.y, h.r)) return 0.42;
  for (const s of G.spawns) if (behind(s.x, s.y, 12)) return 0.42;
  for (const pk of G.pickups) if (pk.reward && behind(pk.x, pk.y, 14)) return 0.42;
  if (G.echoLines) for (const l of G.echoLines) for (let d = 0; d < l.len; d += 40) if (behind(l.x + Math.cos(l.a) * d, l.y + Math.sin(l.a) * d, l.w / 2)) return 0.42;   // 0.97.35: Lords III root lines (11g)
  return 1;
}
function drawCourtColumn(o) {
  const L = columnLook(o), OL = look().obstacle, cx = o.x + o.w / 2, by = o.y + o.h, H = L.H, top = by - H;
  ctx.save();
  ctx.globalAlpha *= columnAlpha(o, top);
  const sw = 15;   // half width of the shaft
  // stepped base
  for (const [hw, h0, h1, col] of [[25, 0, 9, OL.bottom], [21, 9, 17, '#9c907a']]) {
    roundRectPath(ctx, cx - hw, by - h1, hw * 2, h1 - h0, 2); ctx.fillStyle = col; ctx.fill(); outline(1.8);
    ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.fillRect(cx - hw + 2, by - h1 + 1, hw * 2 - 4, 1.5);
  }
  // shaft: lit from the upper left, flutes, a gilt band, a crack
  const y0 = by - 17, y1 = top + (L.broken ? 0 : 16);
  const shaft = () => {
    ctx.beginPath(); ctx.moveTo(cx - sw, y0);
    if (L.broken) {   // a jagged break at the top
      ctx.lineTo(cx - sw, y1 + 10); ctx.lineTo(cx - sw * 0.4, y1 + 2 + L.chip * 8); ctx.lineTo(cx + sw * 0.1, y1 + 14); ctx.lineTo(cx + sw * 0.6, y1); ctx.lineTo(cx + sw, y1 + 18 + L.chip * 10);
    } else { ctx.lineTo(cx - sw, y1); ctx.lineTo(cx + sw, y1); }
    ctx.lineTo(cx + sw, y0); ctx.closePath();
  };
  shaft();
  const gr = ctx.createLinearGradient(cx - sw, 0, cx + sw, 0);
  gr.addColorStop(0, '#f2e9d6'); gr.addColorStop(0.35, OL.top); gr.addColorStop(0.8, '#8c806a'); gr.addColorStop(1, '#5e5446');
  ctx.fillStyle = gr; ctx.fill();
  ctx.save(); shaft(); ctx.clip();
  ctx.strokeStyle = 'rgba(70,60,48,0.45)'; ctx.lineWidth = 1.2;
  for (let k = 1; k < 6; k++) { const xx = cx - sw + sw * 2 * k / 6; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx, y1 - 20); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,245,225,0.25)'; ctx.lineWidth = 1;
  for (let k = 1; k < 3; k++) { const xx = cx - sw + sw * 2 * k / 6 - 2; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx, y1 - 20); ctx.stroke(); }
  const bandY = lerp(y0, y1, L.band);
  ctx.fillStyle = '#b8924a'; ctx.fillRect(cx - sw, bandY - 4, sw * 2, 8);
  ctx.fillStyle = 'rgba(255,225,150,0.6)'; ctx.fillRect(cx - sw, bandY - 4, sw * 2, 2);
  ctx.strokeStyle = 'rgba(25,20,15,0.55)'; ctx.lineWidth = 1.3;   // a crack running down from the top
  ctx.beginPath(); let kx = cx + sw * (L.chip - 0.5), ky = y1 + 10; ctx.moveTo(kx, ky);
  for (let k = 0; k < 4; k++) { kx += (L.R() - 0.5) * 8; ky += 14 + L.R() * 10; ctx.lineTo(clamp(kx, cx - sw + 2, cx + sw - 2), ky); }
  ctx.stroke();
  // ash settled on the ledges, falling light on the lit side
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(cx + sw * 0.4, y0 - 30, sw * 0.6, 30);
  ctx.restore();
  shaft(); outline(2);
  if (!L.broken) {   // capital: a flared block under a square abacus
    ctx.beginPath(); ctx.moveTo(cx - sw, y1); ctx.quadraticCurveTo(cx - sw - 4, y1 - 8, cx - sw - 9, y1 - 12); ctx.lineTo(cx + sw + 9, y1 - 12); ctx.quadraticCurveTo(cx + sw + 4, y1 - 8, cx + sw, y1); ctx.closePath();
    ctx.fillStyle = vGrad(y1 - 12, y1, [[0, '#e8dcc4'], [1, '#8c806a']]); ctx.fill(); outline(1.6);
    roundRectPath(ctx, cx - sw - 12, y1 - 20, sw * 2 + 24, 8, 1.5); ctx.fillStyle = '#d6c9ae'; ctx.fill(); outline(1.6);
    ctx.fillStyle = '#b8924a'; ctx.fillRect(cx - sw - 10, y1 - 14, sw * 2 + 20, 2);
  } else {   // broken top: the pale inside of the stone, a little ash on it
    ctx.fillStyle = 'rgba(200,190,175,0.9)';
    ctx.beginPath(); ctx.moveTo(cx - sw + 1, y1 + 10); ctx.lineTo(cx - sw * 0.4, y1 + 3 + L.chip * 8); ctx.lineTo(cx + sw * 0.1, y1 + 14); ctx.lineTo(cx - sw * 0.2, y1 + 16); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// --- wall lamps: a gilt sun disc on the wall holding a bowl of pale fire ---------------------
function drawSunlampStatic(g, t) {
  const x = t.x, y = t.y;
  g.save();
  g.strokeStyle = 'rgba(200,160,80,0.75)'; g.lineWidth = 1.6;   // rays
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.beginPath(); g.moveTo(x + Math.cos(a) * 11, y - 6 + Math.sin(a) * 11); g.lineTo(x + Math.cos(a) * (k % 2 ? 15 : 18), y - 6 + Math.sin(a) * (k % 2 ? 15 : 18)); g.stroke(); }
  circlePath(g, x, y - 6, 10); g.fillStyle = '#6e5630'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#07040d'; g.stroke();
  circlePath(g, x, y - 6, 6.5); g.fillStyle = '#a8853f'; g.fill();
  g.fillStyle = '#1a1410'; g.fillRect(x - 1.5, y + 3, 3, 9);   // the stem
  g.beginPath(); g.moveTo(x - 10, y + 3); g.quadraticCurveTo(x, y + 11, x + 10, y + 3); g.closePath();   // the bowl
  g.fillStyle = '#4a3a24'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#c9a25a'; g.stroke();
  g.restore();
}
function drawSunlampLight(tc, i, lx, ly) {
  const f = 0.9 + 0.06 * Math.sin(AT * 7 + i * 1.7) + 0.04 * Math.sin(AT * 17 + i);
  glow(lx, ly, 170 * f, look().light, 0.22 * f);
  glow(tc.x, tc.y - 6, 26, '255,220,150', 0.35);
  for (let k = 0; k < 3; k++) {   // a pale, slow flame: three soft tongues and a white core
    const h = (9 + 4 * Math.sin(AT * (6 + k * 2) + i + k)) * f, xx = tc.x + (k - 1) * 3.5;
    glow(xx, tc.y - h * 0.5, 7, '255,230,170', 0.6);
  }
  glow(tc.x, tc.y, 5, '255,250,235', 0.9);
}
function newAshFlake(anywhere) {
  return { flake: true, lit: Math.random() < 0.18, x: fxRand(FLOOR.x0, FLOOR.x1), y: anywhere ? fxRand(FLOOR.y0, FLOOR.y1) : FLOOR.y0 - 10,
    vy: fxRand(10, 24), sw: fxRand(0, TAU), size: fxRand(1.4, 2.8), life: fxRand(8, 16) };
}

// --- sunshafts (gameplay) ------------------------------------------------------------------
// Pools of light from the broken roof drift over the floor. Every few seconds one stops and
// kindles: a hazard of kind 'sun' (telegraph + flare, 12_projectiles) that hurts the player and
// burns foes standing in it, so a foe can be led into the light. Only while foes are in the room.
function initShafts() {
  G.shafts = [];
  const S = CONFIG.court.shafts, B = biomeDef();
  if (B.id !== 'court' || G.room.kind !== 'combat') return;
  const n = G.duel ? CONFIG.court.duel.shafts : S.perChamber[clamp(G.chamber - 1, 0, S.perChamber.length - 1)];
  for (let i = 0; i < n; i++) {
    const x = lerp(FLOOR.x0 + S.margin, FLOOR.x1 - S.margin, (i + 0.5 + G.rng.range(-0.2, 0.2)) / n), y = G.rng.range(FLOOR.y0 + S.margin, FLOOR.y1 - S.margin - 80);
    const a = G.rng.range(0, TAU);
    G.shafts.push({ x, y, vx: Math.cos(a) * S.speed, vy: Math.sin(a) * S.speed, state: 'idle', t: 0, cd: G.rng.range(S.firstDelay[0], S.firstDelay[1]) + i * 1.3, k: 0, fade: 0 });
  }
}
function updateShafts(dt) {
  if (!G.shafts || !G.shafts.length) return;
  const S = CONFIG.court.shafts, active = G.room.kind === 'combat' && (G.room.phase === 'fighting' || G.room.phase === 'intro');
  for (const s of G.shafts) {
    s.t += dt;
    s.fade = active ? Math.min(1, s.fade + dt * 1.5) : Math.max(0, s.fade - dt * 0.8);
    if (s.state === 'idle') {
      s.x += s.vx * dt; s.y += s.vy * dt;
      const m = S.margin;
      if (s.x < FLOOR.x0 + m || s.x > FLOOR.x1 - m) { s.vx = -s.vx; s.x = clamp(s.x, FLOOR.x0 + m, FLOOR.x1 - m); }
      if (s.y < FLOOR.y0 + m * 0.8 || s.y > FLOOR.y1 - m) { s.vy = -s.vy; s.y = clamp(s.y, FLOOR.y0 + m * 0.8, FLOOR.y1 - m); }
      s.k = Math.max(0, s.k - dt * 2);
      if (active) s.cd -= dt;
      if (active && s.cd <= 0) {
        s.state = 'kindle'; s.t = 0;
        G.hazards.push({ kind: 'sun', src: 'Sunshaft', x: s.x, y: s.y, r: S.radius, t: 0, delay: S.kindle, dmg: S.damage, foeDmg: S.foeDamage });
        Sfx.play('windup');
      }
    } else {   // kindling, then the flare, then it drifts on
      s.k = Math.min(1, s.t / S.kindle);
      if (s.t >= S.kindle + 0.35) { s.state = 'idle'; s.t = 0; s.cd = G.rng.range(S.idle[0], S.idle[1]); }
    }
  }
}
// The flare itself (called from updateHazards when a 'sun' hazard goes off): foes in the light burn too.
function sunFlare(h) {
  for (const e of G.enemies) {
    if (e.dead || e.untargetable || e.airborne) continue;
    if (dist(h.x, h.y, e.x, e.y) < h.r + e.r * 0.5) envDamage(e, h.foeDmg || 0, '#ffd27a');
  }
  ringFx(h.x, h.y, h.r * 0.3, h.r * 1.1, 0.35, '#ffe6a8', 8);
  sparks(h.x, h.y, -Math.PI / 2, Math.PI, 18, 380, '#fff0c0', 0.4, 2.5);
  depthBurst(h.x, h.y, h.r, '255,225,150', '#fff0c0');
  Sfx.play('hazard'); shake(0.14);
}
// Damage from the world (not the player): no boons, no crits, no knockback.
function envDamage(e, dmg, color) {
  if (e.dead || e.untargetable || e.def.world || !(dmg > 0)) return;   // def.world: the totem (13g)
  dmg = Math.round(dmg);
  e.hp -= dmg; e.flash = CONFIG.feel.enemyFlash; e.hurtT = 1.2;
  dmgText(e.x, sideArtOn(e) ? lerp(profileTopY(e, e.y), e.y, 0.25) : e.y - e.r - 8, dmg, false, color || '#ffd27a');
  if (e.def.boss) onBossDamaged(e);
  if (e.hp <= 0) killEnemy(e, -Math.PI / 2);
}
// Floor pools (under everything) and, in side view, the falling light (over the bodies, additive).
function drawShaftPools() {
  if (!G.shafts) return;
  const R = CONFIG.court.shafts.radius;
  for (const s of G.shafts) {
    if (s.fade <= 0.01) continue;
    const a = s.fade * (0.75 + 0.25 * Math.sin(AT * 1.3 + s.x * 0.01));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(s.x - 8, s.y - 4, 4, s.x, s.y, R * 1.05);
    gr.addColorStop(0, `rgba(255,226,160,${(0.3 + 0.25 * s.k) * a})`); gr.addColorStop(0.75, `rgba(255,200,120,${(0.17 + 0.15 * s.k) * a})`); gr.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = gr; circlePath(ctx, s.x, s.y, R * 1.05); ctx.fill();
    ctx.strokeStyle = `rgba(255,224,160,${0.22 * a})`; ctx.lineWidth = 1.5; ctx.setLineDash([3, 7]); circlePath(ctx, s.x, s.y, R); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
}
function drawShaftBeams() {
  if (!G.shafts) return;
  const R = CONFIG.court.shafts.radius;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const s of G.shafts) {
    if (s.fade <= 0.01) continue;
    const a = s.fade * (0.1 + 0.14 * s.k), top = -40, lean = (s.y - top) * 0.22;   // the sun stands high on the left: the light leans
    const gr = ctx.createLinearGradient(0, top, 0, s.y);
    gr.addColorStop(0, `rgba(255,230,170,${a * 0.2})`); gr.addColorStop(1, `rgba(255,220,150,${a})`);
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(s.x - R * 0.95, s.y); ctx.lineTo(s.x - R * 0.7 - lean, top); ctx.lineTo(s.x + R * 0.7 - lean, top); ctx.lineTo(s.x + R * 0.95, s.y); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {   // dust turning in the light
      const ph = (AT * 0.08 + i / 7 + s.x * 0.001) % 1, yy = lerp(s.y, top + 60, ph), xx = lerp(s.x, s.x - lean, (s.y - yy) / (s.y - top)) + Math.sin(AT * 0.7 + i * 2.3) * R * 0.5;
      ctx.fillStyle = `rgba(255,236,190,${0.35 * s.fade * Math.sin(Math.PI * ph)})`; ctx.fillRect(xx - 1, yy - 1, 2, 2);
    }
  }
  ctx.restore();
}
