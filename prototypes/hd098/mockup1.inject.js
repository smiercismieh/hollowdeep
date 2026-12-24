// HD-098 stage 1, round 1 (2026-12-24): MOCKUP of the Cinderworks' own rooms, STILL FRAMES ONLY (real game frames, 1:1).
// python3 prototypes/game-proto.py prototypes/hd098/mockup1.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.93)
// Three topics: how the obstacles stand (A furnaces / B boilers and pipes / C basalt), which part of the room works (A steam grate / B side nozzle / C magma
// geyser; calm, warning, blast) and six layouts to keep or drop one by one. Footprints are the collision rects; standing things sort with the bodies by
// their front edge and turn see-through like the court's columns (columnAlpha, 16p). The decorative magma goes: in the new room only what hurts glows.
(() => {
  Sfx.play = () => {};
  const S0 = { obs: 'T', haz: 'T', arena: null, vents: [], phase: 'idle' };   // what the hooks below draw right now
  const isNew = () => S0.obs !== 'T';

  // ------------------------------------------------------------------------------------------------ layouts (footprints in floor px; k: tall / low)
  const T = (x, y, w = 64, h = 50) => ({ x, y, w, h, k: 'tall' }), L = (x, y, w, h) => ({ x, y, w, h, k: 'low' });
  const LAYOUTS = [
    { id: 1, name: 'Foundry Row', pl: 'Rząd pieców przez środek: przejścia między nimi pilnuje para.', o: [T(270, 335), T(496, 335), T(722, 335), T(948, 335)], v: [[415, 360, 'e'], [641, 360, 'w'], [867, 360, 'w']] },
    { id: 2, name: 'Twin Boilers', pl: 'Dwa ciężkie rogi po przekątnej, reszta otwarta: dużo miejsca, mało osłony.', o: [T(215, 200, 90, 54), T(975, 455, 90, 54), L(470, 345, 120, 32), L(690, 345, 120, 32)], v: [[400, 500, 'e'], [880, 215, 'w'], [640, 460, 'e']] },
    { id: 3, name: 'Three Lanes', pl: 'Dwie przerywane ścianki dzielą pokój na trzy pasy: szarża i strzały idą wzdłuż.', o: [L(400, 190, 34, 110), L(400, 400, 34, 110), L(846, 190, 34, 110), L(846, 400, 34, 110)], v: [[640, 250, 'e'], [640, 450, 'w'], [220, 345, 'e'], [1060, 345, 'w']] },
    { id: 4, name: 'The Crucible', pl: 'Wielki tygiel w środku, walka krąży wokół niego.', o: [T(550, 300, 180, 96), L(190, 470, 130, 32), L(960, 200, 130, 32)], v: [[420, 250, 'w'], [860, 450, 'e'], [860, 250, 'e'], [420, 450, 'w']] },
    { id: 5, name: 'Slag Yard', pl: 'Rozrzucone niskie hałdy i jeden piec: dużo krótkich osłon.', o: [L(220, 230, 110, 40), L(500, 170, 90, 40), T(800, 260), L(330, 430, 90, 40), L(620, 400, 120, 40), L(960, 470, 110, 40)], v: [[480, 320, 'e'], [900, 390, 'w'], [240, 370, 'e']] },
    { id: 6, name: 'Broken Line', pl: 'Dwa przerywane rzędy na zakładkę: kręta droga do drzwi.', o: [L(170, 260, 110, 32), L(380, 260, 110, 32), T(590, 246), L(1000, 440, 110, 32), L(790, 440, 110, 32), T(626, 424)], v: [[330, 380, 'e'], [945, 330, 'w'], [945, 560, 'w']] },
  ];
  const TODAY = OBSTACLE_TEMPLATES.map(t => t.rects.map(r => ({ ...r, k: r.w > r.h * 2 ? 'low' : 'tall' })));

  // ------------------------------------------------------------------------------------------------ drawing: standing things (origin: the footprint, front edge = sort line)
  const box = (x, y, w, h, fill, lw = 1.8, r = 2) => { roundRectPath(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const poly = (pts, fill, lw = 1.8) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const hGrad = (x0, x1, st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const seedOf = o => mulberry32(((o.x * 73856093) ^ (o.y * 19349663) ^ 77) >>> 0);
  function bricks(x, y, w, h, R, col = [14, 24, 17]) {   // brickwork in a clipped box
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#160d0a'; ctx.fillRect(x, y, w, h);
    for (let row = 0, yy = y + h - 9; yy > y - 9; yy -= 9, row++) for (let xx = x - (row % 2) * 9; xx < x + w; xx += 18) { ctx.fillStyle = `hsl(${col[0] + R() * 8},${col[1] + R() * 8}%,${col[2] + R() * 8}%)`; ctx.fillRect(xx + 0.8, yy + 0.8, 16.4, 7.4); }
    ctx.restore();
  }
  function mouth(cx, by, w, h) {   // a furnace mouth: arch, fire, bars
    const arch = () => { ctx.beginPath(); ctx.moveTo(cx - w / 2, by); ctx.lineTo(cx - w / 2, by - h * 0.5); ctx.arc(cx, by - h * 0.5, w / 2, Math.PI, 0); ctx.lineTo(cx + w / 2, by); ctx.closePath(); };
    arch(); const g = ctx.createRadialGradient(cx, by, 1, cx, by - h * 0.2, h); g.addColorStop(0, '#ffd27a'); g.addColorStop(0.45, '#f2661f'); g.addColorStop(1, '#3a1208'); ctx.fillStyle = g; ctx.fill(); outline(2.6);
    ctx.save(); arch(); ctx.clip(); ctx.fillStyle = '#140c0a'; for (let k = 1; k < 4; k++) ctx.fillRect(cx - w / 2 + w * k / 4 - 1.3, by - h, 2.6, h); ctx.restore();
    add(() => glow(cx, by - 4, w * 1.5, '255,120,40', 0.34));
  }
  const FULL_H = { A: 104, B: 92, C: 98 };
  const TALL = {
    A(o) {   // a brick furnace with a chimney
      const cx = o.x + o.w / 2, by = o.y + o.h, hw = o.w / 2, R = seedOf(o), big = o.w > 80, sh = big ? 58 : 50;
      box(o.x - 3, by - 9, o.w + 6, 9, '#2a1d18');
      bricks(o.x, by - sh, o.w, sh - 8, R); roundRectPath(ctx, o.x, by - sh, o.w, sh - 8, 2); outline(2);
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(o.x + o.w * 0.72, by - sh, o.w * 0.28, sh - 9);
      poly([[o.x - 3, by - sh], [o.x + o.w + 3, by - sh], [cx + hw * 0.5, by - sh - 20], [cx - hw * 0.5, by - sh - 20]], vGrad(by - sh - 20, by - sh, [[0, '#6b4a3c'], [1, '#3a261e']]), 2);
      const n = big ? [-hw * 0.24, hw * 0.24] : [0];
      for (const dx of n) { bricks(cx + dx - 9, by - 100, 18, 100 - sh - 14, R, [12, 18, 14]); ctx.beginPath(); ctx.rect(cx + dx - 9, by - 100, 18, 100 - sh - 14); outline(2); box(cx + dx - 12, by - 104, 24, 7, '#4a342b', 1.8); add(() => glow(cx + dx, by - 105, 13, '255,120,50', 0.4)); }
      for (const x of [o.x + 5, o.x + o.w - 5]) { ctx.fillStyle = '#2a1d18'; ctx.fillRect(x - 3, by - sh, 6, sh - 9); for (let y = by - sh + 6; y < by - 12; y += 11) { circlePath(ctx, x, y, 1.5); ctx.fillStyle = '#b08870'; ctx.fill(); } }
      ctx.strokeStyle = 'rgba(255,205,165,0.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx - hw * 0.5 + 2, by - sh - 18.5); ctx.lineTo(cx + hw * 0.5 - 2, by - sh - 18.5); ctx.stroke();
      if (o.w > 120) { mouth(cx - o.w * 0.24, by - 9, 34, 32); mouth(cx + o.w * 0.24, by - 9, 34, 32); } else mouth(cx, by - 9, big ? 38 : 28, big ? 34 : 29);
    },
    B(o) {   // a riveted boiler with a gauge and a pipe
      const by = o.y + o.h, n = o.w > 120 ? 2 : 1, bw = (o.w - (n - 1) * 8) / n, H = 84;
      for (let i = 0; i < n; i++) {
        const x = o.x + i * (bw + 8), cx = x + bw / 2;
        for (const lx of [x + 8, x + bw - 8]) box(lx - 4, by - 12, 8, 12, '#231a1a', 1.6, 1);
        const body = () => { ctx.beginPath(); ctx.moveTo(x, by - 10); ctx.lineTo(x, by - H + 16); ctx.quadraticCurveTo(x + 2, by - H, cx, by - H); ctx.quadraticCurveTo(x + bw - 2, by - H, x + bw, by - H + 16); ctx.lineTo(x + bw, by - 10); ctx.quadraticCurveTo(cx, by - 3, x, by - 10); ctx.closePath(); };
        body(); ctx.fillStyle = hGrad(x, x + bw, [[0, '#6d5a55'], [0.25, '#a78c80'], [0.5, '#6e5953'], [1, '#2b2122']]); ctx.fill(); outline(2.2);
        ctx.save(); body(); ctx.clip();
        for (const yy of [by - 26, by - H + 22]) { ctx.fillStyle = '#b0683a'; ctx.fillRect(x, yy - 4, bw, 8); ctx.fillStyle = 'rgba(255,215,170,0.5)'; ctx.fillRect(x, yy - 4, bw, 1.6); for (let rx = x + 5; rx < x + bw; rx += 9) { circlePath(ctx, rx, yy, 1.3); ctx.fillStyle = '#3a2016'; ctx.fill(); } }
        ctx.restore();
        circlePath(ctx, cx, by - 47, 9); ctx.fillStyle = '#efe2c8'; ctx.fill(); outline(2.4); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(cx, by - 47); ctx.lineTo(cx + 5, by - 52); ctx.stroke();
        box(cx - 5, by - H - 7, 10, 9, '#4a3a38'); box(cx - 9, by - H - 10, 18, 5, '#b0683a', 1.6);
      }
      const px = o.x + o.w - 2;   // the pipe down its right side
      ctx.lineCap = 'round'; for (const [w, c] of [[11, COLORS.outline], [7, '#8a5434'], [2, 'rgba(255,205,160,0.5)']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(px - 8, by - H + 14); ctx.quadraticCurveTo(px + 5, by - H + 12, px + 3, by - H + 30); ctx.lineTo(px + 3, by - 5); ctx.stroke(); }
    },
    C(o) { prisms(o, 20, 46, 92); },
  };
  function prism(x, y, r, H, R) {   // one pointy-top basalt column, the shape of the floor's hexes, raised H px
    const v = a => [x + Math.cos(a) * r, y + Math.sin(a) * r], q = k => v(Math.PI / 6 + k * Math.PI / 3), up = p => [p[0], p[1] - H];
    const a = q(2), b = q(1), c = q(0), t = 16 + R() * 6;
    poly([up(a), up(b), b, a], `hsl(16,14%,${t}%)`, 1.4); poly([up(b), up(c), c, b], `hsl(14,14%,${t * 0.55}%)`, 1.4);
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const p = up(q(k)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.closePath(); ctx.fillStyle = `hsl(18,13%,${t + 13}%)`; ctx.fill(); outline(1.4);
    ctx.strokeStyle = 'rgba(255,215,190,0.4)'; ctx.lineWidth = 1.2; ctx.beginPath(); const e = [up(q(2)), up(q(3)), up(q(4)), up(q(5))]; e.forEach((p, i) => i ? ctx.lineTo(p[0] * 0.94 + x * 0.06, p[1] * 0.94 + (y - H) * 0.06) : ctx.moveTo(p[0] * 0.94 + x * 0.06, p[1] * 0.94 + (y - H) * 0.06)); ctx.stroke();
  }
  function prisms(o, cell, h0, h1) {
    const R = seedOf(o), cols = Math.max(1, Math.round(o.w / cell)), rows = Math.max(1, Math.round(o.h / (cell * 0.95))), cw = o.w / cols, ch = o.h / rows, r = Math.min(cw / 1.72, 15);
    add(() => glow(o.x + o.w / 2, o.y + o.h, Math.min(o.w, 90) * 0.7, '255,110,40', 0.16));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const mid = 1 - Math.abs((i + 0.5) / cols - 0.5) * 1.1, H = lerp(h0, h1, clamp(mid * (0.55 + R() * 0.6), 0, 1)) * (j === rows - 1 && rows > 1 && o.k === 'tall' ? 0.62 : 1);
      const x = o.x + (i + 0.5) * cw + (o.w > o.h ? (j % 2 ? 3 : -3) : 0), y = o.y + (j + 0.5) * ch;
      prism(x, y, r, H, R);
      if (R() < 0.3) add(() => { ctx.strokeStyle = 'rgba(255,120,40,0.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y + r - 2); ctx.lineTo(x, y + r - Math.min(H * 0.5, 26)); ctx.stroke(); });
    }
  }
  const LOW_H = 24;
  const LOW = {
    A(o) {   // a low brick wall with a trough of coals along the top
      const by = o.y + o.h, R = seedOf(o), h = LOW_H;
      bricks(o.x, by - h, o.w, h, R); ctx.beginPath(); ctx.rect(o.x, by - h, o.w, h); outline(2);
      box(o.x, o.y - h, o.w, o.h, vGrad(o.y - h, by - h, [[0, '#7a5a4c'], [1, '#4b362d']]), 2);
      const tx = o.x + 7, ty = o.y - h + 7, tw = o.w - 14, th = o.h - 14;
      box(tx, ty, tw, th, '#1a0f0b', 1.6);
      for (let i = 0; i < tw * th / 34; i++) { ctx.fillStyle = R() < 0.35 ? '#c4501c' : R() < 0.5 ? '#5a2412' : '#2a1510'; circlePath(ctx, tx + 3 + R() * (tw - 6), ty + 3 + R() * (th - 6), 1.6 + R() * 1.8); ctx.fill(); }
      ctx.strokeStyle = 'rgba(255,220,190,0.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(o.x + 3, by - h - 3); ctx.lineTo(o.x + 3, o.y - h + 3); ctx.lineTo(o.x + o.w - 3, o.y - h + 3); ctx.stroke();
    },
    B(o) {   // a big pipe lying on saddles, flanges with bolts
      const by = o.y + o.h, h = LOW_H, hor = o.w >= o.h;
      const st = [[0, '#4a3028'], [0.3, '#b57a55'], [0.55, '#7e4f36'], [1, '#2a1917']];
      if (hor) {
        for (let x = o.x + 14; x < o.x + o.w; x += 70) box(x - 6, by - 10, 12, 10, '#231a1a', 1.6, 1);
        const y0 = by - h - o.h * 0.55, y1 = by - 5; roundRectPath(ctx, o.x, y0, o.w, y1 - y0, 9); ctx.fillStyle = vGrad(y0, y1, st); ctx.fill(); outline(2.2);
        for (let x = o.x + 8; x <= o.x + o.w - 6; x += Math.max(46, (o.w - 16) / Math.max(1, Math.round(o.w / 80)))) { box(x - 5, y0 - 3, 10, y1 - y0 + 6, vGrad(y0, y1, [[0, '#6b5a57'], [0.3, '#a89a94'], [1, '#2b2224']]), 1.8, 2); for (const yy of [y0 + 4, y1 - 4]) { circlePath(ctx, x, yy, 1.5); ctx.fillStyle = '#1a1212'; ctx.fill(); } }
      } else {
        const y0 = o.y - h, y1 = by - 8; roundRectPath(ctx, o.x, y0, o.w, y1 - y0, 8); ctx.fillStyle = hGrad(o.x, o.x + o.w, st); ctx.fill(); outline(2.2);
        for (let y = y0 + 30; y < y1 - 20; y += 62) box(o.x - 3, y - 5, o.w + 6, 10, hGrad(o.x, o.x + o.w, [[0, '#6b5a57'], [0.3, '#a89a94'], [1, '#2b2224']]), 1.8, 2);
        circlePath(ctx, o.x + o.w / 2, y1 - 6, o.w / 2 - 1); ctx.fillStyle = '#6b5a57'; ctx.fill(); outline(2.2); circlePath(ctx, o.x + o.w / 2, y1 - 6, o.w / 2 - 7); ctx.fillStyle = '#1a1010'; ctx.fill(); outline(1.6);
      }
    },
    C(o) { prisms(o, 24, 12, 27); },
  };
  const topOf = o => o.y + o.h - (o.k === 'tall' ? FULL_H[S0.obs] : LOW_H + o.h);

  // ------------------------------------------------------------------------------------------------ the working part of the room
  const VENT_R = 70, LANE = 250, LANE_W = 54;
  function puffs(x, y, dx, dy, len, w0, w1, n, a, warm = 0) {   // still steam: overlapping soft puffs from (x, y) along (dx, dy)
    const R = mulberry32((x * 31 + y * 17) >>> 0);
    for (let i = 0; i < n; i++) {
      const u = (i + R() * 0.7) / n, w = lerp(w0, w1, u), s = (R() - 0.5) * w * 1.1, px = x + dx * len * u - dy * s, py = y + dy * len * u + dx * s, r = w * (0.42 + R() * 0.3);
      const g = ctx.createRadialGradient(px, py, 0, px, py, r), al = a * (1 - u * 0.75), c = warm ? '255,226,200' : '226,228,236';
      g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(0.55, `rgba(${c},${al * 0.55})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; circlePath(ctx, px, py, r); ctx.fill();
    }
  }
  const HAZ = {
    A: {
      floor(v, ph) {
        const [x, y] = v, hot = ph === 'idle' ? 0.25 : ph === 'warn' ? 0.75 : 1;
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; roundRectPath(ctx, x - 44, y - 27, 88, 54, 6); ctx.fill();
        box(x - 42, y - 25, 84, 50, '#4a3a35', 2, 5); const g = ctx.createRadialGradient(x, y, 3, x, y, 42); g.addColorStop(0, `rgba(255,${150 + 70 * hot | 0},${70 + 90 * hot | 0},${0.35 + 0.6 * hot})`); g.addColorStop(1, `rgba(120,34,12,${0.45 + 0.3 * hot})`);
        ctx.fillStyle = '#120a08'; ctx.fillRect(x - 36, y - 19, 72, 38); ctx.fillStyle = g; ctx.fillRect(x - 36, y - 19, 72, 38);
        ctx.fillStyle = '#231917'; for (let bx = x - 33; bx < x + 34; bx += 9) ctx.fillRect(bx, y - 19, 4, 38); ctx.fillRect(x - 36, y - 2, 72, 4);
        ctx.strokeStyle = 'rgba(255,215,185,0.45)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x - 39, y + 20); ctx.lineTo(x - 39, y - 22); ctx.lineTo(x + 38, y - 22); ctx.stroke();
        for (const [a, b] of [[-39, -22], [39, -22], [-39, 22], [39, 22]]) { circlePath(ctx, x + a, y + b, 2); ctx.fillStyle = '#b08870'; ctx.fill(); }
        ctx.restore();
      },
      over(v, ph) {
        const [x, y] = v;
        if (ph === 'idle') puffs(x, y, 0.1, -1, 34, 12, 20, 5, 0.13);
        else if (ph === 'warn') puffs(x, y, 0.06, -1, 62, 26, 34, 10, 0.24);
        else { puffs(x, y, 0.03, -1, 150, 82, 104, 30, 0.15); add(() => glow(x, y, 62, '255,190,140', 0.22)); ctx.save(); ctx.strokeStyle = 'rgba(240,240,248,0.6)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, VENT_R, 0, TAU); ctx.stroke(); ctx.restore(); }
      },
    },
    B: {
      floor(v, ph) {
        const [x, y, d] = v, s = d === 'w' ? -1 : 1;
        for (let i = 0; i < 4; i++) { ctx.fillStyle = `rgba(190,170,160,${0.12 - i * 0.025})`; ctx.beginPath(); ctx.ellipse(x + s * (40 + i * 52), y, 34, 15, 0, 0, TAU); ctx.fill(); }   // the scoured lane: where it blows, even when calm
        if (ph !== 'warn') return;
        const x0 = s > 0 ? x + 14 : x - 14 - LANE;
        ctx.fillStyle = 'rgba(255,45,85,0.17)'; ctx.fillRect(x0, y - LANE_W / 2, LANE, LANE_W); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fillRect(s > 0 ? x0 : x0 + LANE * 0.35, y - LANE_W / 2, LANE * 0.65, LANE_W);
        ctx.strokeStyle = 'rgba(255,60,95,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y - LANE_W / 2, LANE, LANE_W);
        ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,170,90,0.7)'; for (let i = 0; i < 4; i++) { const cx = x + s * (50 + i * 55); ctx.beginPath(); ctx.moveTo(cx - s * 6, y - 11); ctx.lineTo(cx + s * 5, y); ctx.lineTo(cx - s * 6, y + 11); ctx.stroke(); }
      },
      stand(v) {   // the nozzle itself: a valve post you can see from anywhere
        const [x, y, d] = v, s = d === 'w' ? -1 : 1;
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 20, 6, 0, 0, TAU); ctx.fill();
        ctx.translate(x, y); ctx.scale(s, 1);
        box(-13, 4, 26, 8, '#231a1a'); box(-8, -26, 16, 32, hGrad(-8, 8, [[0, '#6d5a55'], [0.35, '#a78c80'], [1, '#2b2122']]), 2); box(4, -17, 14, 13, vGrad(-17, -4, [[0, '#b57a55'], [1, '#4a2c20']]), 2); box(16, -21, 7, 21, '#8a5434', 2);
        circlePath(ctx, 0, -31, 8); ctx.lineWidth = 5; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#c8553a'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-8, -31); ctx.lineTo(8, -31); ctx.moveTo(0, -39); ctx.lineTo(0, -23); ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      },
      over(v, ph) {
        const [x, y, d] = v, s = d === 'w' ? -1 : 1;
        if (ph === 'idle') puffs(x + s * 23, y - 10, s, -0.25, 24, 7, 13, 4, 0.16);
        else if (ph === 'warn') puffs(x + s * 23, y - 10, s, -0.12, 60, 10, 22, 8, 0.26);
        else puffs(x + s * 20, y - 9, s, 0, LANE - 6, 26, 62, 32, 0.46);
      },
    },
    C: {
      floor(v, ph) {
        const [x, y] = v, R = mulberry32((x * 7 + y) >>> 0), hot = ph === 'idle' ? 0.35 : ph === 'warn' ? 0.8 : 1, pts = [];
        for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, d = 46 * (0.84 + R() * 0.26); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72]); }
        ctx.save(); add(() => glow(x, y, 84, '255,100,30', 0.2 + 0.25 * hot));
        smoothShape(ctx, pts); ctx.fillStyle = '#1a0c08'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#3b2720'; ctx.stroke();
        const g = ctx.createRadialGradient(x, y, 2, x, y, 44); g.addColorStop(0, `rgba(255,${190 + 50 * hot | 0},110,${0.5 + 0.5 * hot})`); g.addColorStop(0.5, `rgba(240,95,28,${0.55 + 0.4 * hot})`); g.addColorStop(1, 'rgba(110,26,8,0.9)');
        smoothShape(ctx, pts.map(([a, b]) => [x + (a - x) * 0.88, y + (b - y) * 0.88])); ctx.fillStyle = g; ctx.fill();
        for (let i = 0; i < (ph === 'idle' ? 9 : 4); i++) { const a = R() * TAU, d = R() * 27; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 6 + R() * 7, 3 + R() * 4, R() * 3, 0, TAU); ctx.fillStyle = 'rgba(38,14,8,0.88)'; ctx.fill(); }
        ctx.restore();
      },
      over(v, ph) {
        const [x, y] = v, R = mulberry32((x + y * 3) >>> 0);
        const drop = (px, py, r) => { circlePath(ctx, px, py, r); ctx.fillStyle = '#ff8a2e'; ctx.fill(); outline(1.4); circlePath(ctx, px - r * 0.25, py - r * 0.25, r * 0.5); ctx.fillStyle = '#ffe2a0'; ctx.fill(); };
        if (ph === 'warn') for (let i = 0; i < 6; i++) drop(x + (R() - 0.5) * 54, y - 2 - R() * 13, 3.5 + R() * 4);
        if (ph === 'blast') {
          add(() => { glow(x, y - 30, 112, '255,110,40', 0.5); });
          const blob = (k, col) => { for (let i = 0; i < 9; i++) { const u = i / 8, r = lerp(23, 10, u) * k; circlePath(ctx, x + Math.sin(i * 1.9) * 5, y - u * 104, r); ctx.fillStyle = col; ctx.fill(); } };   // a boiling column: outline, body, core
          blob(1.14, COLORS.outline); blob(1, '#e0561c'); blob(0.72, '#ff9a3a'); blob(0.38, '#ffe6a4');
          for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.5, d = 42 + R() * 78; drop(x + Math.cos(a) * d * 0.85, y - 24 + Math.sin(a) * d * 0.85, 2.6 + R() * 4); }
        }
      },
    },
  };

  // ------------------------------------------------------------------------------------------------ hooks into the game's own draw order
  const O = { obstacle: drawObstacle, entities: drawEntities, pools: drawShaftPools, beams: drawShaftBeams, ash: drawAshDrifts, basalt: drawBasaltFloor };
  const basaltNoGrates = (0, eval)('(' + drawBasaltFloor.toString().replace('for (let i = 0; i < 2; i++) {', 'for (let i = 0; i < 0; i++) {') + ')');   // the two decorative grates go when real ones exist
  drawBasaltFloor = function (g, R, Lk) { return (isNew() || S0.haz !== 'T' ? basaltNoGrates : O.basalt)(g, R, Lk); };
  drawAshDrifts = function (g, R) {   // the Cinderworks without glowing magma: cooled seams and soot, no light
    if (biomeDef().id !== 'cinder') return O.ash(g, R);
    const F = FLOOR; g.save(); g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 6; i++) { let x = F.x0 + 60 + R() * (F.x1 - F.x0 - 120), y = F.y0 + 50 + R() * (F.y1 - F.y0 - 100), a = R() * TAU; const pts = [[x, y]]; for (let k = 0; k < 9; k++) { a += (R() - 0.5) * 1.1; x += Math.cos(a) * (14 + R() * 16); y += Math.sin(a) * (10 + R() * 12); pts.push([x, y]); } for (const [w, c] of [[6, 'rgba(0,0,0,0.4)'], [2, 'rgba(120,52,28,0.5)']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(([p, q], j) => j ? g.lineTo(p, q) : g.moveTo(p, q)); g.stroke(); } }
    g.restore();
  };
  drawObstacle = function (g, o, R) {
    if (!isNew()) return O.obstacle(g, o, R);
    g.save(); g.fillStyle = 'rgba(0,0,0,0.42)'; roundRectPath(g, o.x - 4, o.y + 6, o.w + (o.k === 'tall' ? 26 : 14), o.h + 4, 12); g.fill(); g.restore();   // only the contact shadow is static
  };
  drawShaftPools = function () { O.pools(); if (S0.haz !== 'T') for (const v of S0.vents) HAZ[S0.haz].floor(v, v[3] || S0.phase); };
  drawShaftBeams = function () { O.beams(); if (S0.haz !== 'T') for (const v of S0.vents) HAZ[S0.haz].over(v, v[3] || S0.phase); };
  drawEntities = function (alpha) {   // 16h, plus the standing things in the sorted list
    if (!isNew() && S0.haz !== 'B') return O.entities(alpha);
    const list = [], p = G.player;
    if (p && !p.dead) list.push({ o: p, x: ix(p, alpha), y: iy(p, alpha), pl: true });
    for (const e of G.enemies) list.push({ o: e, x: ix(e, alpha), y: iy(e, alpha) });
    ART_DETAIL = true;
    if (isNew()) for (const o of G.arena.obstacles) list.push({ st: o, y: o.y + o.h });
    if (S0.haz === 'B') for (const v of S0.vents) list.push({ nz: v, y: v[1] + 12 });
    list.sort((a, b) => a.y - b.y); drawCorpses(); drawGhosts();
    for (const it of list) {
      if (it.st) { ctx.save(); if (it.st.k === 'tall') ctx.globalAlpha *= columnAlpha(it.st, topOf(it.st)); (it.st.k === 'tall' ? TALL : LOW)[S0.obs](it.st); ctx.restore(); }
      else if (it.nz) HAZ.B.stand(it.nz); else if (it.pl) drawPlayer(it.o, it.x, it.y); else drawEnemy(it.o, it.x, it.y);
    }
  };

  // ------------------------------------------------------------------------------------------------ one real room, posed
  const FOES = {};
  function base() {
    if (FOES.ready) return;
    HD.setManual(true); HD.setWeapon('blade'); HD.newRun(44); G.state = 'play'; HD.setGod(true); G.biome = 1; G.biomeCleared = 2; HD.enterRoom({ kind: 'combat', reward: 'boon' });
    G.room.phase = 'intro'; HD.step(24); G.banner = null; G.tip = null; G.fade = 0; G.spawns.length = 0; G.enemies.length = 0; initAmbient();
    FOES.ready = true;
  }
  function pose(sc) {   // sc: { obs, haz, rects, vents, phase, player, foes, hot }
    base(); S0.obs = sc.obs; S0.haz = sc.haz; S0.vents = sc.vents || []; S0.phase = sc.phase || 'idle';
    BIOME_LOOK.cinder.pools = sc.obs === 'T' && sc.haz === 'T' ? 'magma' : 'ash';
    const obstacles = sc.rects.map((r, i) => ({ ...r, glyph: i % 4 })); G.arena = { template: 'mockup', obstacles, rects: WALL_RECTS.concat(obstacles) };
    const p = G.player; p.x = p.px = sc.player[0]; p.y = p.py = sc.player[1]; p.aim = sc.player[2] || 0; p.vx = p.vy = 0; p.atk = null; p.dash = null;
    G.enemies.length = 0; for (const [type, x, y] of sc.foes) { const e = makeEnemy(type, x, y); e.age = 5; e.t = 0.2; G.enemies.push(e); }
    G.hazards.length = 0;
    if (sc.haz === 'A' || sc.haz === 'C') for (const v of S0.vents) if ((v[3] || S0.phase) === 'warn') G.hazards.push({ kind: 'blast', src: 'mockup', x: v[0], y: v[1], r: VENT_R, t: 0.62, delay: 1, dmg: 0 });
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.trauma = 0;
    buildStatic();
  }
  function grab(sc, win, zoom, hud) {
    pose(sc);
    const k = View.scale * View.dpr * zoom, cv = canvas;
    try {
      if (win.w * k > cv.width + 1 || win.h * k > cv.height + 1) throw new Error('crop larger than the canvas');
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(k, 0, 0, k, -win.x * k, -win.y * k);
      ctx.save(); ctx.beginPath(); ctx.rect(win.x, win.y, win.w, win.h); ctx.clip(); drawWorld(1); if (hud) { ctx.drawImage(vignetteCanvas, 0, 0, 1280, 720); drawHUD(); } ctx.restore();
    } catch (e) { canvas.width = canvas.width; throw e; }
    const o = document.createElement('canvas'); o.width = Math.round(win.w * k); o.height = Math.round(win.h * k); o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }

  // ------------------------------------------------------------------------------------------------ what each topic shows
  const OPTS = ['T', 'A', 'B', 'C'], PICK = { obs: null, haz: null, lay: {} };
  const ST = { page: 'decide', full: null, err: '', copied: 0 };
  const NAME = { obs: { T: 'Dziś: płaskie bloki', A: 'Piece', B: 'Kotły i rury', C: 'Bazalt' }, haz: { T: 'Dziś: ozdoba', A: 'Krata z parą', B: 'Dysza', C: 'Gejzer magmy' } };
  const DESC = {
    obs: { A: 'Ceglane piece z kominem i paleniskiem; niskie murki z żarem.', B: 'Nitowane kotły z manometrem; niskie rury na wspornikach.', C: 'Słupy bazaltu wyrastające z podłogi (ten sam sześciokąt co posadzka).' },
    haz: { A: 'Krata w podłodze: co kilka sekund słup pary w kole (promień 70).', B: 'Zawór dmucha w bok: pas 250 × 54, zawsze w tę samą stronę.', C: 'Kałuża magmy wybucha w kole (promień 70); widać ją cały czas.' },
  };
  const eff = t => PICK[t] || 'A';
  const CR = { tall: { x: 196, y: 196, w: 296, h: 250 }, low: { x: 196, y: 430, w: 296, h: 170 }, haz: { x: 236, y: 216, w: 296, h: 178 } };
  const obsScene = o => ({ obs: o, haz: 'T', rects: [T(222, 330), T(390, 330), L(250, 510, 190, 34)], player: [322, 408, -0.5], foes: [['thrall', 424, 300], ['swarmer', 262, 412], ['thrall', 306, 492], ['swarmer', 400, 566], ['bulwark', 338, 288]] });
  const hazScene = (h, ph) => ({ obs: 'T', haz: h, rects: [], vents: [h === 'B' ? [268, 316, 'e'] : [384, 330, 'e']], phase: ph, player: [492, 366, 3], foes: [['thrall', 356, 322], ['swarmer', 420, 344]] });
  const FULL_FOES = [['thrall', 330, 270], ['thrall', 760, 240], ['bulwark', 700, 520], ['flarecaster', 1080, 200], ['swarmer', 470, 545], ['swarmer', 510, 565], ['swarmer', 440, 575]];
  function roomScene(i, o, h) {
    const Lx = i < 0 ? { o: TODAY[-1 - i], v: [] } : LAYOUTS[i], today = i < 0;
    const free = ([t, x, y]) => { const r = 26; for (const q of Lx.o) if (x + r > q.x && x - r < q.x + q.w && y + r > q.y && y - r < q.y + q.h) return [t, x, q.y + q.h + r + 6]; return [t, x, y]; };
    return { obs: today ? 'T' : o, haz: today ? 'T' : h, rects: Lx.o, vents: Lx.v.map((v, k) => [v[0], v[1], v[2], ['warn', 'idle', 'blast', 'idle'][k % 4]]), player: [600, 588, -1.2], foes: FULL_FOES.map(free) };
  }
  const CACHE = {}; let pending = false;
  function need(key, f) {
    if (CACHE[key]) return CACHE[key]; if (pending || ST.err) return null; pending = true;
    setTimeout(() => { try { CACHE[key] = f(); } catch (e) { ST.err = String(e && e.message || e); console.error(e); } G.state = 'title'; pending = false; }, 20);
    return null;
  }
  const crop = (key, sc, win) => need(key, () => grab(sc(), win, 1));
  const room = (i, o, h) => need(`room|${i}|${o}|${h}`, () => grab(roomScene(i, o, h), { x: 0, y: 0, w: 1280, h: 720 }, 1, true));

  // ------------------------------------------------------------------------------------------------ page
  const HIT = [];
  const btn = (id, label, x, y, w, h, on, size = 12, key = '') => {
    HIT.push({ id, x, y, w, h }); const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? 'rgba(255,224,138,0.22)' : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (key) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, 16, h - 6); text(key, x + 11, y + h / 2 + 4, 10.5, '#c9d3e6', 'center', '800'); }
    fitText(label, x + (key ? 10 : 0) + w / 2, y + h / 2 + size * 0.36, w - 8 - (key ? 20 : 0), size, on ? '#ffe08a' : '#dfe6f2', 'center', '800');
  };
  function wrap(str, x, y, maxW, size, color, lh) {
    ctx.font = `600 ${size}px ${FONT_UI}`; let line = '', n = 0;
    for (const w of str.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(line, x, y + n++ * lh, size, color, 'left', '600'); line = w; ctx.font = `600 ${size}px ${FONT_UI}`; } else line = t; }
    if (line) text(line, x, y + n * lh, size, color, 'left', '600');
  }
  const layLine = () => LAYOUTS.map(l => l.id + (PICK.lay[l.id] === true ? ' tak' : PICK.lay[l.id] === false ? ' nie' : ' ?')).join(', ');
  const copyLine = () => `HD-098 m1: przeszkody ${PICK.obs ? PICK.obs + ' (' + NAME.obs[PICK.obs] + ')' : '?'}, otoczenie ${PICK.haz ? PICK.haz + ' (' + NAME.haz[PICK.haz] + ')' : '?'}, układy: ${layLine()}`;
  function copyPicks() {
    const s = copyLine(); ST.copied = 4;
    const fb = () => { let ta = document.getElementById('hd098copy'); if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd098copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); } ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {} setTimeout(() => { ta.style.display = 'none'; }, 6000); };
    try { navigator.clipboard.writeText(s).catch(fb); } catch (e) { fb(); }
  }
  const wait = (x, y, w, h) => { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(x, y, w, h); text(ST.err ? 'Błąd: ' + ST.err : 'Renderowanie…', x + w / 2, y + h / 2, 12, ST.err ? '#ff8a8a' : '#ffe08a', 'center', '700'); };
  const show = (img, x, y, w, h, on) => { if (!img) return wait(x, y, w, h); ctx.drawImage(img, x, y, w, h); ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };
  const colX = i => 24 + i * 312;
  function heads(topic) { OPTS.forEach((o, i) => { if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(colX(i), 82, 296, 24); fitText(NAME[topic].T, colX(i) + 148, 98, 288, 12, '#9fb0cc', 'center', '800'); } else btn(`pick|${topic}|${o}`, `${o} · ${NAME[topic][o]}${PICK[topic] === o ? '  ✓' : ''}`, colX(i), 82, 296, 24, PICK[topic] === o, 12, String(i)); }); }
  const PAGES = {
    decide() {
      text('HD-098, makieta 1: własne pokoje Cinderworks', 24, 68, 20, '#ffffff', 'left', '800');
      wrap('Dziś Cinderworks dzieli cztery układy z kryptą i Vault, bloki leżą płasko, a magma tylko świeci. Tu wybierasz trzy rzeczy. W nowym pokoju świeci tylko to, co rani, a para i magma ranią też wrogów. Klatki pochodzą z prawdziwej gry 0.97.93, bez ruchu.', 24, 90, 1232, 11.5, '#c9d3e6', 15);
      const row = (y, n, title, topic) => { text(`${n}. ${title}`, 24, y, 14.5, '#ffe08a', 'left', '800'); btn(`page|${topic}`, 'pokaż →', 1156, y - 16, 100, 24, false, 12); ['A', 'B', 'C'].forEach((o, j) => { btn(`pick|${topic}|${o}`, `${o} · ${NAME[topic][o]}`, 24 + j * 412, y + 14, 400, 26, PICK[topic] === o, 12.5); wrap(DESC[topic][o], 28 + j * 412, y + 57, 390, 11, '#9fb0cc', 14); }); };
      row(150, 1, 'Jak stoją przeszkody', 'obs'); row(274, 2, 'Co w pokoju działa', 'haz');
      text('3. Układy pokoi: każdy osobno, weź tyle, ile chcesz (dziś 4 wspólne)', 24, 398, 14.5, '#ffe08a', 'left', '800'); btn('page|lay', 'pokaż →', 1156, 382, 100, 24, false, 12);
      LAYOUTS.forEach((l, i) => { const x = 24 + (i % 3) * 412, y = 414 + Math.floor(i / 3) * 76; btn(`lay|${l.id}`, `${l.id} · ${l.name}${PICK.lay[l.id] === true ? '  ✓ biorę' : PICK.lay[l.id] === false ? '  ✗ odpada' : ''}`, x, y, 400, 24, PICK.lay[l.id] === true, 12); wrap(l.pl, x + 4, y + 39, 390, 11, '#9fb0cc', 14); });
      wrap('Moja rekomendacja: przeszkody A, otoczenie A, wszystkie sześć układów. Obszary, promienie i miejsca są wstępne; częstotliwość i obrażenia ustalę w prototypie i sprawdzę botem.', 24, 588, 1232, 11.5, '#c9d3e6', 15);
      wrap('Sprawdzone tylko w headless Chromium, nie na Twoim GPU. W ruchu para może zasłaniać więcej niż na klatce: to pokaże prototyp.', 24, 624, 1232, 11, '#7f8ca6', 14);
    },
    obs() {
      text('1. Jak stoją przeszkody (1:1). Góra: wysokie, za prawą stoi wróg, więc prześwituje. Dół: niskie, wróg za murkiem.', 24, 68, 14, '#ffffff', 'left', '800'); heads('obs');
      OPTS.forEach((o, i) => { show(crop('tall' + o, () => obsScene(o), CR.tall), colX(i), 112, 296, 250, PICK.obs === o); show(crop('low' + o, () => obsScene(o), CR.low), colX(i), 372, 296, 170, PICK.obs === o); });
      OPTS.forEach((o, i) => { if (o !== 'T') wrap(DESC.obs[o], colX(i) + 2, 562, 292, 11, '#c9d3e6', 14); });
      btn('full|0', 'Cały pokój (F)', 24, 612, 180, 28, false, 12);
    },
    haz() {
      text('2. Co w pokoju działa (1:1). Od góry: spokój, ostrzeżenie, wybuch.', 24, 68, 14, '#ffffff', 'left', '800'); heads('haz');
      ['idle', 'warn', 'blast'].forEach((ph, j) => OPTS.forEach((o, i) => show(crop('haz' + ph + o, () => hazScene(o, ph), CR.haz), colX(i), 112 + j * 183, 296, 178, PICK.haz === o)));
    },
    lay() {
      text(`3. Układy pokoi. Klik w obraz: cały pokój 1:1. Przeszkody ${eff('obs')}, otoczenie ${eff('haz')}${PICK.obs && PICK.haz ? '' : ' (zastępczo, dopóki nie wybierzesz)'}.`, 24, 68, 14, '#ffffff', 'left', '800');
      LAYOUTS.forEach((l, i) => { const x = 24 + (i % 3) * 412, y = 82 + Math.floor(i / 3) * 290, v = PICK.lay[l.id]; show(room(i, eff('obs'), eff('haz')), x, y, 400, 225, v === true); HIT.push({ id: 'full|' + i, x, y, w: 400, h: 225 }); btn(`layset|${l.id}|1`, 'biorę', x + 262, y + 230, 66, 22, v === true, 11.5); btn(`layset|${l.id}|0`, 'odpada', x + 334, y + 230, 66, 22, v === false, 11.5); text(`${l.id} · ${l.name}`, x, y + 246, 13, v === false ? '#7f8ca6' : '#ffe08a', 'left', '800'); wrap(l.pl, x, y + 263, 400, 10.5, '#9fb0cc', 12); });
    },
  };
  const TABS = [['decide', 'Lista'], ['obs', '1 Przeszkody'], ['haz', '2 Otoczenie'], ['lay', '3 Układy']];
  render = function () {
    HIT.length = 0; if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60);
    if (!staticCanvas) buildStatic(); View.staticDirty = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip(); ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    if (ST.full) {
      const F = ST.full, i = F.today ? -1 - (F.i % 4) : F.i; const img = room(i, F.obs, F.haz); if (img) ctx.drawImage(img, 0, 0, 1280, 720); else wait(0, 0, 1280, 720);
      ctx.fillStyle = 'rgba(10,8,18,0.88)'; ctx.fillRect(330, 684, 926, 32);
      fitText(F.today ? `Dziś: „${OBSTACLE_TEMPLATES[F.i % 4].name}” · ← → układ · 0 nowy / dziś · Esc wróć` : `${LAYOUTS[F.i].id} · ${LAYOUTS[F.i].name} · przeszkody ${F.obs} (1-3) · otoczenie ${F.haz} (Q W E) · ← → układ · 0 dziś · Esc wróć`, 793, 704, 910, 12, '#ffe08a', 'center', '800');
    } else {
      TABS.forEach(([p, n], i) => btn('page|' + p, n, 24 + i * 136, 12, 128, 28, ST.page === p, 12)); PAGES[ST.page]();
      ctx.fillStyle = '#15101f'; ctx.fillRect(0, 674, 1280, 46); fitText(copyLine(), 24, 692, 1070, 11.5, '#ffe08a', 'left', '800'); btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybór', 1110, 678, 146, 24, ST.copied > 0, 12, 'C');
      fitText('1 / 2 / 3 = wybierz A / B / C w temacie · Tab = następny temat · F = cały pokój · Esc = lista · C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
    }
    drawCursor(); ctx.restore();
  };
  const goFull = i => { ST.full = { i, obs: eff('obs'), haz: eff('haz'), today: false }; };
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') ST.page = a; else if (k === 'pick') PICK[a] = PICK[a] === b ? null : b; else if (k === 'layset') { const v = b === '1'; PICK.lay[a] = PICK.lay[a] === v ? undefined : v; }
    else if (k === 'lay') PICK.lay[a] = PICK.lay[a] === undefined ? true : PICK.lay[a] ? false : undefined; else if (k === 'full') goFull(+a); else if (k === 'copy') copyPicks();
  }
  canvas.addEventListener('mousedown', e => { if (ST.full) return; const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - View.offX) / View.scale, y = (e.clientY - r.top - View.offY) / View.scale; const h = [...HIT].reverse().find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('resize', () => { for (const k in CACHE) delete CACHE[k]; ST.err = ''; });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd098copy') return; const c = e.code, F = ST.full; e.stopImmediatePropagation(); if (c === 'Tab') e.preventDefault();
    if (F) { const n = F.today ? 4 : 6; if (c === 'Escape' || c === 'KeyF') ST.full = null; else if (c === 'ArrowRight') F.i = (F.i + 1) % n; else if (c === 'ArrowLeft') F.i = (F.i + n - 1) % n; else if (c === 'Digit0') { F.today = !F.today; F.i %= 4; } else if (/^Digit[1-3]$/.test(c)) F.obs = OPTS[+c[5]]; else if ({ KeyQ: 1, KeyW: 1, KeyE: 1 }[c]) F.haz = { KeyQ: 'A', KeyW: 'B', KeyE: 'C' }[c]; return; }
    if (c === 'Escape') ST.page = 'decide'; else if (c === 'Tab') ST.page = TABS[(TABS.findIndex(t => t[0] === ST.page) + 1) % 4][0]; else if (c === 'KeyC') copyPicks(); else if (c === 'KeyF') goFull(0);
    else if (/^Digit[1-3]$/.test(c) && (ST.page === 'obs' || ST.page === 'haz')) act(`pick|${ST.page}|${OPTS[+c[5]]}`);
  }, true);
  window.__HD098 = { PICK, ST, CACHE, LAYOUTS, act, copyLine, VENT_R };
  HD.setManual(true); G.state = 'title';
})();
