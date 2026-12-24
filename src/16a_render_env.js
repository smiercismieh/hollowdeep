// =====================================================================================
// §16 RENDER: WORLD
// =====================================================================================
let staticCanvas = null, vignetteCanvas = null;
let AT = 0; // ambient (real) time, keeps torches/fog alive in menus

function roundRectPath(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function circlePath(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); }

function buildStatic() {
  const rs = clamp(View.scale * View.dpr, 0.5, CONFIG.view.maxRenderScale);
  staticCanvas = staticCanvas || document.createElement('canvas');
  staticCanvas.width = Math.round(1280 * rs); staticCanvas.height = Math.round(720 * rs);
  const g = staticCanvas.getContext('2d');
  g.setTransform(rs, 0, 0, rs, 0, 0);
  drawStaticLayer(g);
  vignetteCanvas = vignetteCanvas || document.createElement('canvas');
  vignetteCanvas.width = 640; vignetteCanvas.height = 360;
  const v = vignetteCanvas.getContext('2d');
  v.setTransform(0.5, 0, 0, 0.5, 0, 0);
  v.clearRect(0, 0, 1280, 720);
  const gr = v.createRadialGradient(640, 380, 250, 640, 380, 820);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.66)');
  v.fillStyle = gr; v.fillRect(0, 0, 1280, 720);
  View.staticDirty = false;
}

function crack(g, R, x, y, T, color, width) {
  g.strokeStyle = color; g.lineWidth = width;
  g.beginPath();
  let cx = x + 6 + R() * (T - 12), cy = y + 6 + R() * (T - 12);
  g.moveTo(cx, cy);
  for (let i = 0; i < 3; i++) { cx += (R() - 0.5) * 22; cy += (R() - 0.5) * 22; g.lineTo(clamp(cx, x + 3, x + T - 3), clamp(cy, y + 3, y + T - 3)); }
  g.stroke();
}

function drawBricks(g, R) {
  for (const w of WALL_RECTS) {
    g.save(); g.beginPath(); g.rect(w.x, w.y, w.w, w.h); g.clip();
    const bh = 22, bw = 54;
    for (let row = 0, y = w.y - 4; y < w.y + w.h; y += bh, row++) {
      const off = (row % 2) * bw / 2;
      for (let x = w.x - off - bw; x < w.x + w.w; x += bw) {
        const B = look().brick;
        g.fillStyle = `hsl(${B[0] + R() * B[1]},${B[2] + R() * B[3]}%,${B[4] + R() * B[5]}%)`;
        roundRectPath(g, x + 1.5, y + 1.5, bw - 3, bh - 3, 3); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.04)'; g.fillRect(x + 4, y + 2.5, bw - 8, 1.5);
      }
    }
    g.restore();
  }
  // depth on the top wall: a darker front face near the floor
  const fg = g.createLinearGradient(0, FLOOR.y0 - 26, 0, FLOOR.y0);
  fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = fg; g.fillRect(FLOOR.x0, FLOOR.y0 - 26, FLOOR.x1 - FLOOR.x0, 26);
}

// Cinderworks obstacle: a raised forge block that reads clearly against the dark basalt.
// Lighter warm top, dark front face (height), bright rim, iron corner caps and bands.
// Drawn entirely inside its collision rect so what you see is what blocks you.
function drawForgeBlock(g, o, R) {
  const H = Math.min(14, o.h * 0.3), topH = o.h - H;
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.45)'; roundRectPath(g, o.x + 3, o.y + 8, o.w + 6, o.h + 4, 8); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.25)'; roundRectPath(g, o.x - 3, o.y + 4, o.w + 12, o.h + 10, 10); g.fill();
  // front face
  roundRectPath(g, o.x, o.y + topH - 4, o.w, H + 4, 5); g.fillStyle = '#1e130f'; g.fill();
  g.lineWidth = 2; g.strokeStyle = COLORS.outline; g.stroke();
  g.fillStyle = 'rgba(255,120,50,0.35)'; g.fillRect(o.x + 4, o.y + o.h - 3, o.w - 8, 1.5);   // forge glow licking the base
  for (let x = o.x + 10; x < o.x + o.w - 6; x += 18) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(x, o.y + topH, 2, H - 3); }
  // top face
  roundRectPath(g, o.x, o.y, o.w, topH, 5);
  const gr = g.createLinearGradient(o.x, o.y, o.x + o.w * 0.35, o.y + topH);
  gr.addColorStop(0, '#86675a'); gr.addColorStop(1, '#4b362d');
  g.fillStyle = gr; g.fill();
  g.lineWidth = 2; g.strokeStyle = COLORS.outline; g.stroke();
  // bright rim so the silhouette pops off the floor
  roundRectPath(g, o.x - 1.5, o.y - 1.5, o.w + 3, o.h + 3, 6); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,160,100,0.55)'; g.stroke();
  // bevel
  g.lineCap = 'round'; g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,220,190,0.45)';
  g.beginPath(); g.moveTo(o.x + 4, o.y + topH - 5); g.lineTo(o.x + 3.5, o.y + 4); g.lineTo(o.x + o.w - 5, o.y + 3.5); g.stroke();
  // soot and cracks
  for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(o.x + 8 + R() * (o.w - 16), o.y + 6 + R() * (topH - 12), 4 + R() * 6, 2 + R() * 3, R() * 3, 0, TAU); g.fillStyle = 'rgba(20,12,9,0.45)'; g.fill(); }
  // iron bands with rivets + corner caps
  const bands = o.w > o.h * 2 ? [o.x + o.w * 0.25, o.x + o.w * 0.75] : [o.x + o.w * 0.5];
  for (const bx of bands) {
    g.fillStyle = '#2a1d18'; g.fillRect(bx - 4, o.y + 1, 8, topH - 2);
    g.fillStyle = 'rgba(255,200,160,0.25)'; g.fillRect(bx - 4, o.y + 1, 1.5, topH - 2);
    for (let ry = o.y + 6; ry < o.y + topH - 3; ry += 11) { circlePath(g, bx, ry, 1.7); g.fillStyle = '#b08870'; g.fill(); }
  }
  for (const [cx, cy, sx, sy] of [[o.x, o.y, 1, 1], [o.x + o.w, o.y, -1, 1]]) {
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + sx * 12, cy); g.lineTo(cx, cy + sy * 12); g.closePath();
    g.fillStyle = '#2a1d18'; g.fill(); circlePath(g, cx + sx * 4, cy + sy * 4, 1.6); g.fillStyle = '#b08870'; g.fill();
  }
  // glyph or furnace mouth on the top face
  const cx = o.x + o.w / 2, cy = o.y + topH / 2, s = Math.min(o.w, topH) * 0.24;
  if (o.glyph % 2 === 1 && o.w <= o.h * 1.6) {
    const fw = Math.min(o.w, topH) * 0.6, fh = fw * 0.62, fx = cx - fw / 2, fy = cy - fh / 2;
    const fg2 = g.createRadialGradient(cx, cy + fh * 0.3, 1, cx, cy + fh * 0.3, fw * 0.7);
    fg2.addColorStop(0, '#ffd27a'); fg2.addColorStop(0.5, '#ff6a20'); fg2.addColorStop(1, '#3a1208');
    roundRectPath(g, fx, fy, fw, fh, fh * 0.45); g.fillStyle = fg2; g.fill();
    g.lineWidth = 2; g.strokeStyle = '#140c0a'; g.stroke();
    g.fillStyle = '#140c0a'; for (let k = 1; k < 4; k++) g.fillRect(fx + fw * k / 4 - 1.2, fy + 1, 2.4, fh - 2);
  } else {
    g.shadowColor = 'rgba(255,140,60,0.9)'; g.shadowBlur = 8;
    g.strokeStyle = 'rgba(255,160,80,0.7)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(cx, cy - s); g.lineTo(cx + s, cy); g.lineTo(cx, cy + s); g.lineTo(cx - s, cy); g.closePath(); g.stroke();
  }
  g.restore();
}
function drawObstacle(g, o, R) {
  const OL = look().obstacle;
  if (look().columns) return drawCourtObstacle(g, o, R);   // 16p: column bases / tops, fallen columns
  if (OL.iron) return drawForgeBlock(g, o, R);
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.18)'; roundRectPath(g, o.x + 4, o.y + 10, o.w + 8, o.h + 8, 10); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.42)'; roundRectPath(g, o.x + 5, o.y + 8, o.w, o.h, 7); g.fill();
  // rubble around the base
  for (let i = 0; i < 6; i++) {
    const side = Math.floor(R() * 4), u = R();
    let px = side < 2 ? o.x + u * o.w : (side === 2 ? o.x - 4 - R() * 9 : o.x + o.w + 4 + R() * 9);
    let py = side >= 2 ? o.y + u * o.h : (side === 0 ? o.y - 4 - R() * 9 : o.y + o.h + 4 + R() * 9);
    const rr = 1.8 + R() * 2.6;
    g.beginPath();
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, d = rr * (0.7 + R() * 0.5); k ? g.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d) : g.moveTo(px + Math.cos(a) * d, py + Math.sin(a) * d); }
    g.closePath(); g.fillStyle = OL.rubble; g.fill(); g.lineWidth = 1; g.strokeStyle = COLORS.outline; g.stroke();
    g.fillStyle = OL.rubbleHi; g.fillRect(px - rr * 0.4, py - rr * 0.6, rr * 0.6, rr * 0.35);
  }
  // chipped stone block (stays inside its collision rect)
  const pts = [], step = 14, chip = () => 2 + R() * 5;
  const c1 = chip(), c2 = chip(), c3 = chip(), c4 = chip();
  pts.push([o.x, o.y + c1], [o.x + c1, o.y]);
  for (let px = o.x + c1 + step; px < o.x + o.w - c2; px += step) pts.push([px, o.y + R() * 1.6]);
  pts.push([o.x + o.w - c2, o.y], [o.x + o.w, o.y + c2]);
  for (let py = o.y + c2 + step; py < o.y + o.h - c3; py += step) pts.push([o.x + o.w - R() * 1.6, py]);
  pts.push([o.x + o.w, o.y + o.h - c3], [o.x + o.w - c3, o.y + o.h]);
  for (let px = o.x + o.w - c3 - step; px > o.x + c4; px -= step) pts.push([px, o.y + o.h - R() * 1.6]);
  pts.push([o.x + c4, o.y + o.h], [o.x, o.y + o.h - c4]);
  for (let py = o.y + o.h - c4 - step; py > o.y + c1; py -= step) pts.push([o.x + R() * 1.6, py]);
  g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath();
  const gr = g.createLinearGradient(o.x, o.y, o.x + o.w * 0.3, o.y + o.h);
  gr.addColorStop(0, OL.top); gr.addColorStop(1, OL.bottom);
  g.fillStyle = gr; g.fill();
  g.lineWidth = 2; g.strokeStyle = COLORS.outline; g.stroke();
  // lit top/left bevel and shaded bottom/right edge
  g.lineCap = 'round';
  g.strokeStyle = OL.bevel; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(o.x + 4, o.y + o.h - 6); g.lineTo(o.x + 3.5, o.y + 4); g.lineTo(o.x + o.w - 6, o.y + 3.5); g.stroke();
  g.strokeStyle = 'rgba(5,3,12,0.5)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(o.x + o.w - 3.5, o.y + 6); g.lineTo(o.x + o.w - 3.5, o.y + o.h - 3.5); g.lineTo(o.x + 6, o.y + o.h - 3.5); g.stroke();
  // moss and cracks
  for (let i = 0; i < 2; i++) {
    g.beginPath(); g.ellipse(o.x + 6 + R() * (o.w - 12), o.y + 3 + R() * 5, 4 + R() * 6, 2 + R() * 2, 0, 0, TAU);
    g.fillStyle = OL.moss; g.fill();   // moss in the crypt, soot in the Cinderworks
  }
  if (OL.iron) {   // iron bands with rivets across forge blocks
    const bands = o.w > o.h * 2 ? [o.x + o.w * 0.25, o.x + o.w * 0.75] : [o.x + o.w * 0.5];
    for (const bx of bands) {
      g.fillStyle = 'rgba(20,14,12,0.85)'; g.fillRect(bx - 3.5, o.y + 2, 7, o.h - 4);
      g.fillStyle = 'rgba(255,190,150,0.18)'; g.fillRect(bx - 3.5, o.y + 2, 1.5, o.h - 4);
      for (let ry = o.y + 7; ry < o.y + o.h - 4; ry += 12) { circlePath(g, bx, ry, 1.6); g.fillStyle = '#8a6a58'; g.fill(); }
    }
  }
  g.strokeStyle = 'rgba(8,5,16,0.6)'; g.lineWidth = 1.1;
  g.beginPath(); let cx0 = o.x + o.w * (0.2 + R() * 0.6), cy0 = o.y + o.h * (0.2 + R() * 0.3); g.moveTo(cx0, cy0);
  for (let k = 0; k < 3; k++) { cx0 += (R() - 0.5) * 12; cy0 += R() * 8; g.lineTo(clamp(cx0, o.x + 4, o.x + o.w - 4), clamp(cy0, o.y + 4, o.y + o.h - 4)); }
  g.stroke();
  // stone seams on long slabs
  g.strokeStyle = 'rgba(8,5,16,0.55)'; g.lineWidth = 1.5;
  if (o.w > o.h * 2) for (let x = o.x + 56; x < o.x + o.w - 20; x += 56) { g.beginPath(); g.moveTo(x, o.y + 4); g.lineTo(x + (R() - 0.5) * 6, o.y + o.h - 4); g.stroke(); }
  // glowing glyph (a furnace mouth instead on some Cinderworks blocks)
  const cx = o.x + o.w / 2, cy = o.y + o.h / 2, s = Math.min(o.w, o.h) * 0.22;
  if (OL.iron && o.glyph % 2 === 1 && o.w <= o.h * 1.6) {
    const fw = Math.min(o.w, o.h) * 0.55, fh = fw * 0.7, fx = cx - fw / 2, fy = cy - fh / 2 + 2;
    const fg2 = g.createRadialGradient(cx, cy + fh * 0.3, 1, cx, cy + fh * 0.3, fw * 0.7);
    fg2.addColorStop(0, '#ffd27a'); fg2.addColorStop(0.5, '#ff6a20'); fg2.addColorStop(1, '#3a1208');
    roundRectPath(g, fx, fy, fw, fh, fh * 0.45); g.fillStyle = fg2; g.fill();
    g.lineWidth = 2; g.strokeStyle = '#140c0a'; g.stroke();
    g.fillStyle = '#140c0a'; for (let k = 1; k < 4; k++) g.fillRect(fx + fw * k / 4 - 1.2, fy + 1, 2.4, fh - 2);   // grate bars
    g.shadowColor = 'rgba(255,110,40,0.9)'; g.shadowBlur = 16; g.fillStyle = 'rgba(255,120,40,0.25)'; g.fillRect(fx, fy + fh - 2, fw, 2);
    g.restore();
    return;
  }
  g.shadowColor = `rgba(${OL.glyph},0.9)`; g.shadowBlur = 10;
  g.strokeStyle = `rgba(${OL.glyph},0.55)`; g.lineWidth = 1.6;
  g.beginPath();
  switch (o.glyph) {
    case 0: g.moveTo(cx, cy - s); g.lineTo(cx + s, cy); g.lineTo(cx, cy + s); g.lineTo(cx - s, cy); g.closePath(); break;
    case 1: g.arc(cx, cy, s * 0.8, 0, TAU); g.moveTo(cx, cy - s); g.lineTo(cx, cy + s); break;
    case 2: g.moveTo(cx - s, cy + s * 0.6); g.lineTo(cx, cy - s); g.lineTo(cx + s, cy + s * 0.6); g.moveTo(cx - s * 0.5, cy); g.lineTo(cx + s * 0.5, cy); break;
    default: g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy + s); g.moveTo(cx + s, cy - s); g.lineTo(cx - s, cy + s); g.moveTo(cx + s * 0.7, cy); g.arc(cx, cy, s * 0.7, 0, TAU);
  }
  g.stroke();
  g.restore();
}

// Cinderworks floor: tops of hexagonal basalt columns (each a slightly different height and
// tint, lit top-left edges), a few seams glowing with heat, and riveted iron grates.
function drawBasaltFloor(g, R, L) {
  const F = FLOOR, hr = 27, hw = hr * Math.sqrt(3) / 2;   // pointy-top hexes
  const hex = (cx, cy, r) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
  g.fillStyle = '#0b0605'; g.fillRect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0);   // grout
  for (let row = 0, cy = F.y0 - hr; cy < F.y1 + hr; cy += hr * 1.5, row++) {
    for (let cx = F.x0 - hw * 2 + (row % 2) * hw; cx < F.x1 + hw; cx += hw * 2) {
      const lift = R();
      hex(cx, cy, hr - 1.6);
      g.fillStyle = `hsl(${L.tile[0] + R() * L.tile[1]},${L.tile[2] + R() * L.tile[3]}%,${L.tile[4] + lift * L.tile[5]}%)`; g.fill();
      // bevel: lit upper-left facets, shaded lower-right
      g.lineWidth = 1.4; g.strokeStyle = `rgba(255,200,170,${0.05 + lift * 0.07})`;
      g.beginPath(); for (let k = 3; k <= 5; k++) { const a = Math.PI / 6 + k * Math.PI / 3, x = cx + Math.cos(a) * (hr - 3), y = cy + Math.sin(a) * (hr - 3); k === 3 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      g.strokeStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); for (let k = 0; k <= 2; k++) { const a = Math.PI / 6 + k * Math.PI / 3, x = cx + Math.cos(a) * (hr - 3), y = cy + Math.sin(a) * (hr - 3); k === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      if (R() < 0.12) crack(g, R, cx - hr * 0.7, cy - hr * 0.7, hr * 1.4, L.crack, 1.2);
      if (R() < L.crackGlowChance) {   // heat leaking through the gap around this column
        g.save(); g.shadowColor = 'rgba(255,90,20,0.9)'; g.shadowBlur = 10;
        hex(cx, cy, hr - 0.4); g.lineWidth = 1.3; g.strokeStyle = 'rgba(255,120,40,0.45)'; g.stroke();
        g.restore();
      }
      if (R() < 0.08) {   // soot smear
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(cx + (R() - 0.5) * 10, cy + (R() - 0.5) * 8, 8 + R() * 8, 4 + R() * 4, R() * 3, 0, TAU); g.fill();
      }
    }
  }
  // flush iron floor grates, dim glow below: clearly part of the floor, never mistaken for a wall
  const grates = G.arena && G.arena.vents ? 0 : 2;   // 0.97.94: none in rooms where real nozzles blow
  for (let i = 0; i < grates; i++) {
    const w = 54 + R() * 20, h = 30 + R() * 8, x = F.x0 + 70 + R() * (F.x1 - F.x0 - 140 - w), y = F.y0 + 60 + R() * (F.y1 - F.y0 - 120 - h);
    const gr = g.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 0.6);
    gr.addColorStop(0, 'rgba(255,130,50,0.5)'); gr.addColorStop(0.6, 'rgba(160,45,12,0.4)'); gr.addColorStop(1, 'rgba(30,8,4,0.6)');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(16,10,8,0.9)';
    for (let bx = x + 5; bx < x + w - 3; bx += 8) g.fillRect(bx, y, 3, h);
  }
}

function drawStaticLayer(g) {
  const R = mulberry32(0xC0FFEE ^ (G.seed || 7));
  const F = FLOOR;
  const L = look();
  g.fillStyle = L.wallFill; g.fillRect(0, 0, 1280, 720);
  drawBricks(g, R);
  // floor
  g.save(); g.beginPath(); g.rect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0); g.clip();
  const fg = g.createLinearGradient(0, F.y0, 0, F.y1);
  fg.addColorStop(0, L.floorGrad[0]); fg.addColorStop(1, L.floorGrad[1]);
  g.fillStyle = fg; g.fillRect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0);
  const T = 48;
  if (L.floor === 'basalt') drawBasaltFloor(g, R, L);
  else if (L.floor === 'marble') drawMarbleFloor(g, R, L);   // the Gloaming Court (16p)
  else for (let row = 0, y = F.y0; y < F.y1; y += T, row++) {
    const off = (row % 2) ? T / 2 : 0;
    for (let x = F.x0 - off; x < F.x1; x += T) {
      g.fillStyle = `hsl(${L.tile[0] + R() * L.tile[1]},${L.tile[2] + R() * L.tile[3]}%,${L.tile[4] + R() * L.tile[5]}%)`;
      roundRectPath(g, x + 1.5, y + 1.5, T - 3, T - 3, 4); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(x + 4, y + 2.5, T - 8, 1.5);
      g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x + 4, y + T - 4, T - 8, 1.5);
      if (R() < 0.14) crack(g, R, x, y, T, L.crack, 1.2);
      if (R() < L.crackGlowChance) crack(g, R, x, y, T, L.crackGlow, 1.4);
    }
  }
  if (L.pools === 'water') {
    // shallow water puddles (the crypt is sunken)
    for (let i = 0; i < 5; i++) {
      const px = F.x0 + 80 + R() * (F.x1 - F.x0 - 160), py = F.y0 + 70 + R() * (F.y1 - F.y0 - 140);
      const rx = 34 + R() * 50, ry = rx * (0.35 + R() * 0.2);
      g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, TAU);
      g.fillStyle = 'rgba(30,70,130,0.17)'; g.fill();
      g.beginPath(); g.ellipse(px, py, rx * 0.8, ry * 0.7, 0, Math.PI * 1.1, Math.PI * 1.6);
      g.strokeStyle = 'rgba(140,210,255,0.13)'; g.lineWidth = 1.5; g.stroke();
    }
  } else if (L.pools === 'roots') {
    // roots creeping in from the walls, glowing moss patches between the flagstones
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 9; i++) {
      const side = i % 4;
      let x = side === 0 ? F.x0 : side === 1 ? F.x1 : F.x0 + 40 + R() * (F.x1 - F.x0 - 80), y = side === 2 ? F.y0 : side === 3 ? F.y1 : F.y0 + 40 + R() * (F.y1 - F.y0 - 80);
      let a = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2;
      const pts = [[x, y]], n = 6 + Math.floor(R() * 5);
      for (let k = 0; k < n; k++) { a += (R() - 0.5) * 0.9; x += Math.cos(a) * (16 + R() * 14); y += Math.sin(a) * (16 + R() * 14); pts.push([x, y]); }
      for (const [w, col] of [[9, 'rgba(0,0,0,0.35)'], [6.5, '#2b2016'], [2.2, 'rgba(150,120,80,0.35)']]) {
        g.strokeStyle = col; g.lineWidth = w * (0.7 + R() * 0.3);
        g.beginPath(); pts.forEach(([px, py], j) => j ? g.lineTo(px, py + (w === 9 ? 3 : 0)) : g.moveTo(px, py + (w === 9 ? 3 : 0))); g.stroke();
      }
      for (let k = 1; k < pts.length - 1; k += 2) {   // rootlets
        const [px, py] = pts[k], b = (R() - 0.5) * 3;
        g.strokeStyle = '#2b2016'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * 12, py + Math.sin(b) * 12); g.stroke();
      }
    }
    for (let i = 0; i < 14; i++) {   // moss with a faint glow
      const px = F.x0 + 40 + R() * (F.x1 - F.x0 - 80), py = F.y0 + 40 + R() * (F.y1 - F.y0 - 80), rr = 10 + R() * 22;
      g.fillStyle = 'rgba(40,110,60,0.35)'; g.beginPath(); g.ellipse(px, py, rr, rr * 0.6, R() * 3, 0, TAU); g.fill();
      g.save(); g.shadowColor = 'rgba(90,255,190,0.8)'; g.shadowBlur = 6;
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(140,255,200,0.55)'; g.fillRect(px + (R() - 0.5) * rr * 1.4, py + (R() - 0.5) * rr * 0.8, 1.6, 1.6); }
      g.restore();
    }
    g.restore();
  } else if (L.pools === 'ash') {
    drawAshDrifts(g, R);   // 16p
  } else if (G.arena && G.arena.vents) {
    drawSootSeams(g, R);   // 0.97.94: no glowing magma where the floor is safe and the walls are not (16x)
  } else {
    // molten seams: wandering cracks with a hot core, plus a few crusted magma pools
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      let x = F.x0 + 60 + R() * (F.x1 - F.x0 - 120), y = F.y0 + 50 + R() * (F.y1 - F.y0 - 100), a = R() * TAU;
      const pts = [[x, y]];
      for (let k = 0; k < 9; k++) { a += (R() - 0.5) * 1.1; x += Math.cos(a) * (14 + R() * 16); y += Math.sin(a) * (10 + R() * 12); pts.push([x, y]); }
      for (const [w, col, blur] of [[7, 'rgba(255,80,20,0.18)', 14], [3, 'rgba(255,120,40,0.55)', 8], [1.3, 'rgba(255,220,140,0.9)', 0]]) {
        g.shadowColor = 'rgba(255,90,20,0.9)'; g.shadowBlur = blur; g.strokeStyle = col; g.lineWidth = w;
        g.beginPath(); pts.forEach(([px, py], j) => j ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke();
      }
    }
    g.shadowBlur = 0;
    for (let i = 0; i < 3; i++) {   // cooling lava plates: dark crust, hot rim, glowing cracks
      const px = F.x0 + 90 + R() * (F.x1 - F.x0 - 180), py = F.y0 + 80 + R() * (F.y1 - F.y0 - 160), rx = 24 + R() * 22, ry = rx * (0.45 + R() * 0.15);
      const pts = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, d = 0.75 + R() * 0.35; pts.push([px + Math.cos(a) * rx * d, py + Math.sin(a) * ry * d]); }
      g.shadowColor = 'rgba(255,90,20,0.9)'; g.shadowBlur = 14;
      smoothShape(g, pts); g.fillStyle = '#2a1009'; g.fill();
      g.shadowBlur = 6; g.lineWidth = 2; g.strokeStyle = 'rgba(255,120,40,0.75)'; g.stroke();
      g.shadowBlur = 4; g.strokeStyle = 'rgba(255,200,120,0.85)'; g.lineWidth = 1.1;
      for (let k = 0; k < 3; k++) {
        let cx = px + (R() - 0.5) * rx * 0.6, cy = py + (R() - 0.5) * ry * 0.6;
        g.beginPath(); g.moveTo(cx, cy);
        for (let j = 0; j < 3; j++) { cx += (R() - 0.5) * rx * 0.5; cy += (R() - 0.5) * ry * 0.5; g.lineTo(clamp(cx, px - rx * 0.6, px + rx * 0.6), clamp(cy, py - ry * 0.6, py + ry * 0.6)); }
        g.stroke();
      }
    }
    g.restore();
  }
  // central rune circle (the court has an eclipse mosaic there instead, 16p)
  if (L.mosaic) drawEclipseMosaic(g, R);
  else {
  g.save(); g.translate(640, (F.y0 + F.y1) / 2);
  g.strokeStyle = `rgba(${L.rune},0.07)`; g.lineWidth = 2;
  circlePath(g, 0, 0, 132); g.stroke();
  g.lineWidth = 1; circlePath(g, 0, 0, 152); g.stroke();
  g.beginPath();
  for (let i = 0; i <= 6; i++) { const a = i * TAU / 6 * 2 - Math.PI / 2; const x = Math.cos(a) * 118, y = Math.sin(a) * 118; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = `rgba(${L.rune},0.08)`; g.fillRect(136, -2, 10, 4); }
  g.restore();
  }
  // contact shadows along the walls
  const sh = (x0, y0, x1, y1, rx, ry, rw, rh) => {
    const gg = g.createLinearGradient(x0, y0, x1, y1);
    gg.addColorStop(0, 'rgba(0,0,0,0.55)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gg; g.fillRect(rx, ry, rw, rh);
  };
  sh(0, F.y0, 0, F.y0 + 50, F.x0, F.y0, F.x1 - F.x0, 50);
  sh(0, F.y1, 0, F.y1 - 26, F.x0, F.y1 - 26, F.x1 - F.x0, 26);
  sh(F.x0, 0, F.x0 + 34, 0, F.x0, F.y0, 34, F.y1 - F.y0);
  sh(F.x1, 0, F.x1 - 34, 0, F.x1 - 34, F.y0, 34, F.y1 - F.y0);
  g.restore();
  // wall ledges
  g.lineWidth = 3; g.strokeStyle = L.ledge;
  g.strokeRect(F.x0 - 1.5, F.y0 - 1.5, F.x1 - F.x0 + 3, F.y1 - F.y0 + 3);
  g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.6)';
  g.strokeRect(F.x0 - 4.5, F.y0 - 4.5, F.x1 - F.x0 + 9, F.y1 - F.y0 + 9);
  // rune frieze on the top wall
  g.save();
  g.strokeStyle = `rgba(${L.rune},0.18)`; g.lineWidth = 1.2;
  g.shadowColor = `rgba(${L.rune},0.7)`; g.shadowBlur = 6;
  for (let x = 90; x < 1200; x += 70) {
    if (TORCHES.some(t => t.y < FLOOR.y0 && Math.abs(t.x - x) < 40)) continue;
    g.beginPath();
    const k = Math.floor(R() * 3);
    if (k === 0) { g.moveTo(x - 6, 24); g.lineTo(x, 14); g.lineTo(x + 6, 24); }
    else if (k === 1) { g.arc(x, 20, 5, 0, TAU); }
    else { g.moveTo(x, 13); g.lineTo(x, 27); g.moveTo(x - 5, 18); g.lineTo(x + 5, 22); }
    g.stroke();
  }
  g.restore();
  for (const o of G.arena.obstacles) drawObstacle(g, o, R);
  if (G.arena.thorns) drawBrambles(g);   // HD-100 (16z)
  // torch sconces
  for (const t of TORCHES) {
    if (L.sconce === 'sunlamp') { drawSunlampStatic(g, t); continue; }   // 16p
    if (L.sconce === 'glowcap') {   // a cluster of glowing mushrooms growing out of the wall, roots around it
      const x = t.x, y = t.y;
      g.save(); g.lineCap = 'round';
      for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * 0.7; g.strokeStyle = '#2b2016'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x + Math.cos(a) * 10, y + 8 + Math.sin(a) * 6, x + Math.cos(a) * 18, y + 8 + Math.sin(a) * 14); g.stroke(); }
      for (const [dx, dy, s] of [[-7, 4, 0.8], [6, 2, 0.9], [0, -2, 1.15]]) {
        g.strokeStyle = '#07040d'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x + dx, y + dy + 8); g.lineTo(x + dx, y + dy); g.stroke();
        g.strokeStyle = '#cfe8d8'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x + dx, y + dy + 8); g.lineTo(x + dx, y + dy); g.stroke();
        g.beginPath(); g.ellipse(x + dx, y + dy - 1, 7 * s, 4.2 * s, 0, Math.PI, 0); g.closePath();
        g.fillStyle = '#1f6f68'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#07040d'; g.stroke();
        g.fillStyle = '#9ff7e0'; for (const sx of [-0.4, 0.15, 0.5]) { g.beginPath(); g.arc(x + dx + sx * 6 * s, y + dy - 2.5 * s, 0.9 * s, 0, TAU); g.fill(); }
      }
      g.restore();
    } else if (L.sconce === 'brazier') {   // iron fire bowl on a short stand
      g.fillStyle = '#1a110e'; g.fillRect(t.x - 2, t.y + 6, 4, 9);
      g.beginPath(); g.moveTo(t.x - 11, t.y - 1); g.quadraticCurveTo(t.x - 10, t.y + 9, t.x, t.y + 9); g.quadraticCurveTo(t.x + 10, t.y + 9, t.x + 11, t.y - 1); g.closePath();
      g.fillStyle = '#2a1a14'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#7a4a32'; g.stroke();
      g.fillStyle = '#ff9a4a'; g.fillRect(t.x - 9, t.y - 2, 18, 2.5);   // glowing coals at the rim
    } else {   // torch niche cut into the wall (like the doors): stone arch, dark recess, iron ring holding the torch
      const x = t.x, y = t.y, hw = 12, top = y - 22, sill = y + 15, D = L.door;
      const arch = (w) => { g.beginPath(); g.moveTo(x - w, sill); g.lineTo(x - w, top + w); g.arc(x, top + w, w, Math.PI, 0); g.lineTo(x + w, sill); g.closePath(); };
      g.save(); g.translate(2, 3); arch(hw + 5); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill(); g.restore();   // recess shadow
      arch(hw + 6); g.fillStyle = D.stones[1]; g.fill();                                                  // arch stones
      for (let k = 0; k < 5; k++) {   // voussoirs in alternating shades, like the door arches
        const a0 = Math.PI + k * Math.PI / 5, a1 = a0 + Math.PI / 5;
        g.beginPath(); g.arc(x, top + hw, hw + 6, a0, a1); g.arc(x, top + hw, hw, a1, a0, true); g.closePath();
        g.fillStyle = D.stones[k % 3]; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#07040d'; g.stroke();
      }
      g.lineWidth = 2; g.strokeStyle = '#07040d'; arch(hw + 6); g.stroke();
      g.lineWidth = 1; g.strokeStyle = D.edge; g.beginPath(); g.arc(x, top + hw, hw + 5, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      arch(hw);
      const rg = g.createLinearGradient(0, top, 0, sill); rg.addColorStop(0, '#1a1228'); rg.addColorStop(1, '#07050d');
      g.fillStyle = rg; g.fill();
      g.save(); arch(hw); g.clip();   // inner jamb shading
      const jg = g.createLinearGradient(x - hw, 0, x + hw, 0);
      jg.addColorStop(0, 'rgba(0,0,0,0.6)'); jg.addColorStop(0.3, 'rgba(0,0,0,0)'); jg.addColorStop(0.7, 'rgba(0,0,0,0)'); jg.addColorStop(1, 'rgba(0,0,0,0.6)');
      g.fillStyle = jg; g.fillRect(x - hw, top, hw * 2, sill - top);
      g.restore();
      roundRectPath(g, x - hw - 8, sill - 1, hw * 2 + 16, 5, 2); g.fillStyle = D.sill; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#07040d'; g.stroke();   // sill
      g.fillStyle = D.sillHi; g.fillRect(x - hw - 6, sill, hw * 2 + 12, 1);
      // iron ring bracket on the back wall, the torch shaft through it (no foot: it hangs)
      g.strokeStyle = '#07040d'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - 1, y + 11); g.lineTo(x + 1, y - 3); g.stroke();
      g.strokeStyle = '#5a3d2a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 1, y + 11); g.lineTo(x + 1, y - 3); g.stroke();
      g.strokeStyle = '#07040d'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(x, y + 4, 4.5, 1.8, 0, 0, TAU); g.stroke();
      g.strokeStyle = '#7a6a66'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y + 4, 4.5, 1.8, 0, 0, TAU); g.stroke();
      g.fillStyle = '#07040d'; g.beginPath(); g.ellipse(x + 1, y - 4, 4.2, 3, 0, 0, TAU); g.fill();         // pitch-soaked wrap
      g.fillStyle = '#3a2216'; g.beginPath(); g.ellipse(x + 1, y - 4.4, 3.2, 2.2, 0, 0, TAU); g.fill();
      g.lineCap = 'butt';
    }
  }
}

function drawTorches() {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  TORCHES.forEach((tc, i) => {
    const f = 0.84 + 0.09 * Math.sin(AT * 11 + i * 1.7) + 0.07 * Math.sin(AT * 23.3 + i);
    const lx = tc.x + (tc.x < 40 ? 34 : tc.x > 1240 ? -34 : 0), ly = tc.y + (tc.y < FLOOR.y0 ? 36 : 0);
    const L = look();
    if (L.sconce === 'sunlamp') { drawSunlampLight(tc, i, lx, ly); return; }   // 16p
    if (L.sconce === 'glowcap') {   // slow bioluminescent pulse, a few spores drifting up
      const pu = 0.85 + 0.15 * Math.sin(AT * 1.4 + i * 1.9);
      glow(lx, ly, 180 * pu, L.light, 0.22 * pu);
      glow(tc.x, tc.y - 2, 22, '150,255,220', 0.5 * pu);
      for (let k = 0; k < 3; k++) {
        const ph = (AT * (0.25 + k * 0.07) + k / 3 + i * 0.37) % 1, sy = tc.y - 4 - ph * 34, sx = tc.x + Math.sin(ph * 5 + k * 2 + i) * (4 + ph * 8);
        ctx.fillStyle = `rgba(160,255,220,${(1 - ph) * 0.8})`; ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }
      return;
    }
    if (L.sconce === 'brazier') {
      glow(lx, ly, 200 * f, L.light, 0.3 * f);
      ctx.restore(); ctx.save();
      for (let k = 0; k < 3; k++) drawFlame(tc.x + (k - 1) * 5, tc.y + 1, 11, (16 + 6 * Math.sin(AT * (9 + k * 3) + i + k)) * (k === 1 ? 1.25 : 0.9), Math.sin(AT * 4 + i + k) * 0.15, (i + k) & 1, 0.95);
      ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      return;
    }
    glow(lx, ly, 170 * f, L.light, 0.28 * f);
    const fx = tc.x + 1, fy = tc.y - 6;
    glow(fx, fy - 10, 34 * f, '255,170,90', 0.55 * f);   // hot halo around the flame
    ctx.restore(); ctx.save();
    // layered flame: a wide dim outer tongue, a brighter inner one, then a white-hot core
    const sw = Math.sin(AT * 4.3 + i * 1.3) * 0.18 + Math.sin(AT * 9.7 + i) * 0.06;
    drawFlame(fx, fy + 4, 20, (27 + 5 * Math.sin(AT * 10 + i * 2.1)) * f, sw, i & 1, 0.9);
    drawFlame(fx + Math.sin(AT * 7 + i) * 1, fy + 3, 12, (19 + 4 * Math.sin(AT * 13 + i)) * f, sw * 1.3, (i + 1) & 1, 1);
    ctx.globalCompositeOperation = 'lighter';
    glow(fx, fy - 4, 9, '255,240,200', 0.8);
    // a few sparks drifting up (phase-driven, so they live in menus too)
    for (let k = 0; k < 3; k++) {
      const ph = (AT * (0.55 + k * 0.17) + k / 3 + i * 0.37) % 1, sy = fy - 14 - ph * 40, sx = fx + Math.sin(ph * 7 + k * 2 + i) * (3 + ph * 5);
      ctx.fillStyle = `rgba(255,${190 - Math.round(ph * 80)},110,${(1 - ph) * 0.85})`;
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
  });
  ctx.restore();
}

function drawFog() {
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const x = 640 + Math.sin(AT * 0.05 * (i + 1) + i * 2) * 480;
    const y = 380 + Math.cos(AT * 0.04 * (i + 1) + i) * 220;
    const r = 260 + i * 30;
    const fc = look().fog[i % 2];
    glow(x, y, r, fc[0], fc[1]);
  }
  ctx.restore();
}

function initAmbient() { G.ambient = []; for (let i = 0; i < 50; i++) G.ambient.push(newEmber(true)); }
function newEmber(anywhere) {
  if (look().ambient === 'ashfall') return newAshFlake(anywhere);   // 16p: the court's slow ash, a few flakes still glowing
  if (look().ambient === 'spores') return {   // bioluminescent spores drifting every which way
    spore: true, x: fxRand(FLOOR.x0, FLOOR.x1), y: anywhere ? fxRand(FLOOR.y0, FLOOR.y1) : FLOOR.y1 + 10,
    vy: -fxRand(4, 14), sw: fxRand(0, TAU), size: fxRand(1.2, 2.6), life: fxRand(6, 14) };
  const hot = look().ambient === 'cinders', ash = hot && Math.random() < 0.4;
  if (ash) return { ash: true, x: fxRand(FLOOR.x0, FLOOR.x1), y: anywhere ? fxRand(FLOOR.y0, FLOOR.y1) : FLOOR.y0 - 10,
    vy: fxRand(8, 22), sw: fxRand(0, TAU), size: fxRand(1.2, 2.6), life: fxRand(6, 14) };
  return {
    x: fxRand(FLOOR.x0, FLOOR.x1), y: anywhere ? fxRand(FLOOR.y0, FLOOR.y1) : FLOOR.y1 + 10,
    vy: -fxRand(10, 32) * (hot ? 1.5 : 1), sw: fxRand(0, TAU), size: fxRand(1, 2.4) * (hot ? 1.2 : 1), life: fxRand(4, 11), hot,
  };
}
function updateAmbient(dt) {
  for (const m of G.ambient) {
    m.y += m.vy * dt; m.sw += dt; m.x += Math.sin(m.sw * 1.3) * 9 * dt; m.life -= dt;
    if (m.life <= 0 || m.y < FLOOR.y0 - 30 || m.y > FLOOR.y1 + 20) { for (const k in m) delete m[k]; Object.assign(m, newEmber(false)); }
  }
}
function drawAmbient() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const m of G.ambient) {
    const a = 0.35 + 0.3 * Math.sin(m.sw * 5), fade = Math.min(1, m.life);
    if (m.flake) { ctx.globalCompositeOperation = m.lit ? 'lighter' : 'source-over'; ctx.fillStyle = m.lit ? `rgba(255,${190 + 30 * Math.sin(m.sw * 3) | 0},120,${0.7 * fade})` : `rgba(190,180,170,${0.5 * fade})`; }
    else if (m.ash) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(150,140,140,${0.45 * fade})`; }
    else if (m.spore) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(130,255,${200 + 40 * Math.sin(m.sw * 2) | 0},${clamp(a * 0.9, 0, 1) * fade})`; }
    else { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = m.hot ? `rgba(255,${120 + 60 * Math.sin(m.sw * 3) | 0},50,${clamp(a + 0.2, 0, 1) * fade})` : `rgba(255,170,80,${clamp(a, 0, 1) * fade})`; }
    ctx.fillRect(m.x - m.size / 2, m.y - m.size / 2, m.size, m.size);
  }
  ctx.restore();
}

// Spawn telegraph (0.89, replaces the spinning sun + light beam): a rune ring on the floor that
// fills clockwise like a clock face (how full = how soon the foe arrives), a rift of darkness
// opening in the middle, and motes spiralling into it. The foe climbs out at the end (updateSpawns).
function drawSpawns() {
  for (const s of G.spawns) {
    if (s.t < 0) continue;
    const k = clamp(s.t / s.dur, 0, 1), r = CONFIG.enemies[s.type].radius, rgb = rgbFromHex(ENEMY_DEFS[s.type].color);
    const R = r * 1.5 + 6, a0 = -Math.PI / 2, a1 = a0 + TAU * k, appear = easeOut2(Math.min(1, s.t / 0.12));
    ctx.save(); ctx.translate(s.x, s.y); ctx.globalAlpha = appear;
    // the dial: dim full ring, the swept part filled, a bright rim on the swept arc
    circlePath(ctx, 0, 0, R); ctx.strokeStyle = 'rgba(255,60,95,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a1); ctx.closePath(); ctx.fillStyle = `rgba(255,45,85,${0.1 + 0.14 * k})`; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.strokeStyle = 'rgba(255,80,115,0.95)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
    // twelve rune ticks: the passed ones light up in the foe's colour
    for (let i = 0; i < 12; i++) {
      const a = a0 + i * TAU / 12, lit = i / 12 <= k, o = i % 3 ? 6 : 9;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R + 3), Math.sin(a) * (R + 3)); ctx.lineTo(Math.cos(a) * (R + o), Math.sin(a) * (R + o));
      ctx.strokeStyle = lit ? `rgba(${rgb},0.95)` : 'rgba(255,60,95,0.3)'; ctx.lineWidth = i % 3 ? 1.5 : 2.2; ctx.stroke();
    }
    // the rift: a hole of darkness that opens, its rim tinted by what is coming
    const rr = r * 0.95 * easeOut2(k);
    if (rr > 1) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rr);
      g.addColorStop(0, 'rgba(4,2,10,0.95)'); g.addColorStop(0.7, 'rgba(12,6,24,0.85)'); g.addColorStop(1, `rgba(${rgb},0.35)`);
      ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.82, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    // the clock hand: a bright needle to the leading edge
    const hx = Math.cos(a1), hy = Math.sin(a1);
    ctx.beginPath(); ctx.moveTo(hx * rr, hy * rr); ctx.lineTo(hx * R, hy * R); ctx.strokeStyle = 'rgba(255,200,215,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
    glow(hx * R, hy * R, 9, '255,120,150', 0.9);
    // motes drawn in along a spiral, faster as the rift opens
    for (let i = 0; i < 7; i++) {
      const ph = (AT * (0.8 + k) + i / 7) % 1, d = lerp(R + 10, rr * 0.6, ph), a = i * TAU / 7 + ph * 2.6;
      glow(Math.cos(a) * d, Math.sin(a) * d - (1 - ph) * 6, 3.5, rgb, 0.8 * Math.sin(ph * Math.PI));
    }
    if (k > 0.5) {   // dark wisps curl up out of the rift just before the foe climbs out
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 3; i++) {
        const ph = (AT * 1.4 + i / 3) % 1, h = ph * r * 1.6 * k;
        ctx.globalAlpha = appear * 0.5 * (1 - ph) * seg(k, 0.5, 0.8);
        ctx.beginPath(); ctx.ellipse((i - 1) * r * 0.35 + Math.sin(AT * 3 + i) * 3, -h, r * 0.22 * (1 + ph), r * 0.3 * (1 + ph), 0, 0, TAU);
        ctx.fillStyle = 'rgba(40,22,70,1)'; ctx.fill();
      }
    }
    ctx.restore();
  }
}

const ix = (o, a) => lerp(o.px, o.x, a), iy = (o, a) => lerp(o.py, o.y, a);

function drawGroundTelegraphs(alpha) {
  for (const e of G.enemies) {
    if (drawRootTelegraph(e, alpha)) continue;   // Rootbound foes (16i)
    if (drawCourtTelegraph(e, alpha)) continue;  // Gloaming Court foes (16q)
    // Brute / Elite slam circle
    if ((e.type === 'brute' || e.type === 'elite') && e.state === 'windup') {
      const c = e.def.cfg, k = clamp(e.t / c.windup, 0, 1), x = ix(e, alpha), y = iy(e, alpha);
      circlePath(ctx, x, y, c.slamRadius); ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.12 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
      circlePath(ctx, x, y, c.slamRadius * k); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
      depthCircle(x, y, c.slamRadius, '255,60,95', k);
      if (e.type === 'elite') { ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = `rgba(255,179,71,${0.3 + 0.4 * k})`; circlePath(ctx, x, y, c.slamRadius + 26); ctx.stroke(); ctx.restore(); }
      continue;
    }
    // Swarmer pounce lane
    if (e.type === 'swarmer' && (e.state === 'crouch' || e.state === 'pounce')) {
      const c = e.def.cfg, k = e.state === 'crouch' ? clamp(e.t / c.crouch, 0, 1) : 1;
      const fade = e.state === 'crouch' ? 1 : Math.max(0, 1 - e.t / c.pounceTime);
      const x = e.state === 'crouch' ? ix(e, alpha) : e.zx, y = e.state === 'crouch' ? iy(e, alpha) : e.zy;
      const hw = e.r + 3, L = c.pounceDist + hw;
      ctx.save(); ctx.translate(x, y); ctx.rotate(e.dir);
      roundRectPath(ctx, -hw, -hw, L + hw, hw * 2, hw);
      ctx.fillStyle = `rgba(255,45,85,${(0.08 + 0.14 * k) * fade})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${(0.4 + 0.5 * k) * fade})`; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
      continue;
    }
    if (e.type === 'bulwark') {
      const c = e.def.cfg, x = ix(e, alpha), y = iy(e, alpha);
      if (e.guardDown <= 0 && e.state !== 'stagger') {   // the guarded side, faint on the floor
        const g = c.guardDeg * Math.PI / 180;
        ctx.beginPath(); ctx.arc(x, y, e.r + 12, e.face - g, e.face + g);
        ctx.strokeStyle = 'rgba(255,214,170,0.28)'; ctx.lineWidth = 3; ctx.stroke();
      }
      if (e.state === 'windup' || e.state === 'bash') {
        const k = e.state === 'windup' ? clamp(e.t / c.windup, 0, 1) : 1, fade = e.state === 'windup' ? 1 : Math.max(0, 1 - e.t / c.bashTime);
        const hw = e.r + 6, L = c.bashDist + hw, ox = e.state === 'windup' ? x : e.zx, oy = e.state === 'windup' ? y : e.zy;
        ctx.save(); ctx.translate(ox, oy); ctx.rotate(e.dir);
        roundRectPath(ctx, 0, -hw, L + hw * 0.4, hw * 2, 8);
        ctx.fillStyle = `rgba(255,45,85,${(0.08 + 0.14 * k) * fade})`; ctx.fill();
        ctx.strokeStyle = `rgba(255,60,95,${(0.45 + 0.5 * k) * fade})`; ctx.lineWidth = 2; ctx.stroke();
        if (e.state === 'windup') { roundRectPath(ctx, 0, -hw * 0.7, Math.max(10, (L + hw * 0.4) * k), hw * 1.4, 6); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill(); }
        ctx.restore();
      }
      continue;
    }
    if ((e.type !== 'husk' && e.type !== 'thrall') || (e.state !== 'windup' && e.state !== 'lunge')) continue;
    const c = e.def.cfg;
    const k = e.state === 'windup' ? clamp(e.t / c.windup, 0, 1) : 1;
    const fade = e.state === 'windup' ? 1 : Math.max(0, 1 - e.t / c.lungeTime);
    const x = e.state === 'windup' ? ix(e, alpha) : e.zx, y = e.state === 'windup' ? iy(e, alpha) : e.zy;
    const hw = e.r + 6, L = c.lungeDist + hw;   // player is hit if their hurtbox touches this zone
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.dir);
    roundRectPath(ctx, -hw * 0.6, -hw, L + hw * 0.6, hw * 2, hw);
    ctx.fillStyle = `rgba(255,45,85,${(0.08 + 0.14 * k) * fade})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,60,95,${(0.45 + 0.5 * k) * fade})`; ctx.lineWidth = 2; ctx.stroke();
    if (e.state === 'windup') {
      roundRectPath(ctx, -hw * 0.6, -hw * 0.7, Math.max(hw * 1.4, (L + hw * 0.6) * k), hw * 1.4, hw * 0.7);
      ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
    }
    ctx.strokeStyle = `rgba(255,120,140,${0.5 * fade})`; ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) { const cx = L * i / 4; ctx.beginPath(); ctx.moveTo(cx - 6, -7); ctx.lineTo(cx, 0); ctx.lineTo(cx - 6, 7); ctx.stroke(); }
    ctx.restore();
  }
}

function drawLineTelegraphs(alpha) {
  drawCourtLines(alpha);   // the Crescent Adept's path (16q)
  for (const e of G.enemies) {
    if (e.type !== 'bonecaller' || e.state !== 'aim') continue;
    const c = e.def.cfg;
    const k = clamp(e.t / c.aimTime, 0, 1);
    const locked = e.t >= c.aimTime - c.aimLockTime;
    const x = ix(e, alpha), y = iy(e, alpha);
    const ca = Math.cos(e.aimDir), sa = Math.sin(e.aimDir);
    const ox = x + ca * (e.r + 6), oy = y + sa * (e.r + 6), far = 1700;
    const th = raycastT(ox, oy, ox + ca * far, oy + sa * far);
    const len = far * th, ex = ox + ca * len, ey = oy + sa * len;
    // side view: the line leaves the bow tip and eases onto the shot's flight height (same path as the bolt)
    const m = freshMuzzle(e), vo = m ? { x: x + m.x - ox, y: y + m.y - oy } : null;
    const line = () => {
      ctx.beginPath();
      const mg = aimMergeDist(e, e.aimDir);   // straight from the bow tip to the target, then on at body height
      for (const dd of [0, Math.min(len, mg)]) { const [qx, qy] = shotOffset(vo, dd, mg); ctx.lineTo(ox + ca * dd + qx, oy + sa * dd + qy); }
      const [qx, qy] = shotOffset(vo, len, mg); ctx.lineTo(ex + qx, ey + qy);
    };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (!locked) {
      ctx.setLineDash([12, 9]); ctx.lineDashOffset = -AT * 80;
      ctx.strokeStyle = `rgba(255,61,110,${0.3 + 0.5 * k})`; ctx.lineWidth = 2;
      line(); ctx.stroke();
    } else {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,70,120,0.8)'; ctx.lineWidth = 7;
      line(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,235,240,0.95)'; ctx.lineWidth = 1.8;
      line(); ctx.stroke();
    }
    ctx.setLineDash([]);
    const [qx, qy] = shotOffset(vo, len, aimMergeDist(e, e.aimDir));
    ctx.strokeStyle = `rgba(255,90,130,${0.4 + 0.5 * k})`; ctx.lineWidth = 2;
    circlePath(ctx, ex + qx, ey + qy, 6); ctx.stroke();
    ctx.restore();
  }
}

function drawShadow(x, y, r) {
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.55, r * 1.05, r * 0.45, 0, 0, TAU);
  ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fill();
}
// Radial glows are drawn from small cached sprites (much cheaper than per-frame gradients).
const glowCache = {};
function glowSprite(rgb) {
  let c = glowCache[rgb];
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.5, `rgba(${rgb},0.4)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (glowCache[rgb] = c);
}
function glow(x, y, r, rgb, a) {
  if (a <= 0.003 || r <= 0) return;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * Math.min(1, a);
  ctx.drawImage(glowSprite(rgb), x - r, y - r, 2 * r, 2 * r);
  ctx.globalAlpha = pa;
}

function drawGhosts() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const g of G.ghosts) {
    const k = g.life / g.max;
    ctx.fillStyle = `rgba(95,230,255,${0.32 * k})`;
    circlePath(ctx, g.x, g.y, CONFIG.player.radius * (0.8 + 0.3 * k)); ctx.fill();
  }
  ctx.restore();
}

