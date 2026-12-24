// HD-100 stage 1, round 1 (2026-12-24): MOCKUP, still frames, whole rooms. The Rootbound Vault and the Sunken Crypt get their own rooms (what HD-098 did for the Cinderworks).
// python3 prototypes/game-proto.py prototypes/mock-lib.js prototypes/hd100/rooms1.inject.js <out.html>
// Four topics: the Vault's working environment (A a root that closes the way / B a spore bulb you burst / C thorns along the walls), its four layouts,
// the Crypt's environment (A none / B blocks that crumble / C a current that shoves), its four layouts. Today's blocks, 1-4 a room (his picks in HD-098).
(() => {
  const { outline, hGrad, vGrad, box, poly, add, rnd, line, lane, blocks } = MK, F = FLOOR, HUGE_Y = 5000;
  // ---- arrangements: b = blocks [cx, cy, w, h]; the rest = where each environment sits (all of it in the walls)
  const VAULT = {
    1: { name: 'Osuwisko', pl: 'Krótka płyta z lewej, głaz z prawej. Asymetria, środek pusty.', b: [[350, 280, 150, 44], [930, 440, 60, 60]], root: [[1240, 230, 'w'], [40, 480, 'e']], bulb: [[1240, 200, 'w'], [40, 480, 'e'], [640, 64, 's']], thorn: [['w', 330, 590], ['e', 130, 360]] },
    2: { name: 'Polana', pl: 'Trzy głazy w trójkącie, w środku dużo miejsca.', b: [[270, 250, 52, 52], [1010, 250, 52, 52], [640, 440, 60, 52]], root: [[40, 420, 'e'], [1240, 420, 'w']], bulb: [[40, 430, 'e'], [1240, 430, 'w'], [640, 64, 's']], thorn: [['w', 160, 400], ['e', 160, 400]] },
    3: { name: 'Brama', pl: 'Dwie krótkie pionowe płyty, między nimi szerokie przejście.', b: [[440, 350, 44, 104], [840, 350, 44, 104]], root: [[640, 64, 's'], [40, 350, 'e']], bulb: [[540, 64, 's'], [740, 64, 's'], [40, 520, 'e']], thorn: [['w', 90, 290], ['w', 410, 630]] },
    4: { name: 'Samotny głaz', pl: 'Jeden duży głaz poza środkiem. Najbardziej otwarty.', b: [[800, 290, 110, 66]], root: [[40, 250, 'e'], [1240, 500, 'w']], bulb: [[40, 260, 'e'], [1240, 500, 'w'], [500, 64, 's']], thorn: [['w', 120, 330], ['e', 400, 620]] },
  };
  const CRYPT = {
    1: { name: 'Romb', pl: 'Trzy małe nagrobki w łuku, dół pokoju pusty.', b: [[640, 250, 52, 52], [330, 380, 52, 52], [950, 380, 52, 52]], flow: [[545, 64, 's']] },
    2: { name: 'Zawalona nawa', pl: 'Dwie krótkie płyty po przekątnej (dziś „Collapsed Halls” ma trzy długie).', b: [[390, 240, 140, 44], [890, 450, 140, 44]], flow: [[735, 64, 's']] },
    3: { name: 'Krypta', pl: 'Cztery filary bliżej środka: jest wokół czego krążyć.', b: [[430, 260, 52, 52], [850, 260, 52, 52], [430, 450, 52, 52], [850, 450, 52, 52]], flow: [[545, 64, 's'], [735, 64, 's']] },
    4: { name: 'Ołtarz', pl: 'Tylko ołtarz z boku. Najprostszy pokój na start.', b: [[860, 300, 140, 66]], flow: [[545, 64, 's']] },
  };
  const A = { e: 0, w: Math.PI, s: Math.PI / 2 }, D = { e: [1, 0], w: [-1, 0], s: [0, 1] };
  const BARK = [[1, '#3a2b1c'], [0.72, '#6b5236'], [0.3, '#a58657']];

  // ---- Vault A: a root as thick as a leg pushes out of the wall, lies there for a few seconds as a low wall, then goes back
  const RL = 270, RW = 44;
  const rootPts = (x, y, d, len) => { const [dx, dy] = D[d], o = []; for (let i = 0; i <= 18; i++) { const u = i / 18, s = Math.sin(u * 9 + x * 0.01 + y * 0.02) * 9 * Math.sin(Math.PI * Math.min(1, u * 1.4)); o.push([x + dx * len * u - dy * s, y + dy * len * u + dx * s]); } return o; };
  function hole(x, y, d, busy) {   // where it lives: a split in the wall with the root's knot in it
    ctx.save(); ctx.translate(x, d === 's' ? y - 26 : y - 4); if (d !== 's') ctx.scale(d === 'e' ? 1 : -1, 1);
    const S = d === 's' ? [[-26, 24], [-19, -6], [-8, -20], [6, -17], [20, -4], [27, 24]] : [[-26, -30], [-9, -24], [0, -6], [0, 16], [-10, 30], [-26, 34]];
    poly(S, '#050908', 2.4); const c = d === 's' ? [0, 8] : [-9, 3], R = rnd(x + y);
    for (let i = 0; i < 6; i++) { const a = R() * TAU, l = 16 + R() * 12; line([[c[0], c[1]], [c[0] + Math.cos(a) * l * 0.6, c[1] + Math.sin(a) * l * 0.6], [c[0] + Math.cos(a + 0.5) * l, c[1] + Math.sin(a + 0.5) * l]], [[6, COLORS.outline], [3.4, '#5a4429']]); }
    circlePath(ctx, c[0], c[1], 12); ctx.fillStyle = hGrad(c[0] - 12, c[0] + 12, [[0, '#8d6f45'], [1, '#3a2b1c']]); ctx.fill(); outline(2.4); ctx.beginPath(); ctx.arc(c[0], c[1], 6.5, 0.4, 5); ctx.lineWidth = 1.6; ctx.strokeStyle = '#2a1e12'; ctx.stroke();
    if (busy) add(() => glow(c[0], c[1], 30, '120,255,190', 0.5)); ctx.restore();
  }
  function rootBody([x, y, d]) {
    const P = rootPts(x, y, d, RL), n = P.length, w = i => lerp(30, 9, i / (n - 1)), up = i => (d === 's' ? 9 : 13) * Math.sin(Math.PI * Math.min(1, 0.25 + i / n));
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.ellipse(P[i][0] + 6, P[i][1] + 9, w(i) * 0.75, w(i) * 0.4, 0, 0, TAU); ctx.fill(); }
    const Q = P.map(([a, b], i) => [a, b - up(i)]);
    const seg2 = (k, add2, col, ox = 0, oy = 0) => { ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let i = 1; i < n; i++) { ctx.lineWidth = w(i) * k + add2; ctx.beginPath(); ctx.moveTo(Q[i - 1][0] + ox, Q[i - 1][1] + oy); ctx.lineTo(Q[i][0] + ox, Q[i][1] + oy); ctx.stroke(); } };
    const R = rnd(x * 7 + y); const th = []; for (let i = 2; i < n - 1; i += 2) { const s = i % 4 ? 1 : -1, [dx, dy] = D[d], a = Math.atan2(dx * s, -dy * s) + (R() - 0.5) * 0.6, r0 = w(i) * 0.4, l = 13 + R() * 4; const [qx, qy] = Q[i], ca = Math.cos(a), sa = Math.sin(a); th.push([[qx + ca * r0 - sa * 5, qy + sa * r0 + ca * 5], [qx + ca * (r0 + l), qy + sa * (r0 + l)], [qx + ca * r0 + sa * 5, qy + sa * r0 - ca * 5]]); }
    for (const t of th) poly(t, '#d8c79c', 2);
    seg2(1, 5, COLORS.outline); seg2(1, 0, BARK[0][1]); seg2(0.7, 0, BARK[1][1], 0, -2); seg2(0.22, 0, BARK[2][1], 0, -5);
    for (let i = 2; i < n - 2; i += 3) { ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(30,20,10,0.7)'; ctx.beginPath(); ctx.arc(Q[i][0], Q[i][1], w(i) * 0.32, 0.3, 2.4); ctx.stroke(); }
    for (let i = 3; i < n; i += 4) { ctx.fillStyle = '#4fae6a'; ctx.beginPath(); ctx.ellipse(Q[i][0] + 3, Q[i][1] - w(i) * 0.45, 7, 3.4, -0.5, 0, TAU); ctx.fill(); outline(1.4); }
    ctx.restore();
  }
  const RUB = ([x, y, d], len) => { const R = rnd(x + y * 3), P = rootPts(x, y, d, len); for (let i = 0; i < 16; i++) { const [a, b] = P[Math.floor(R() * P.length)], s = 2.5 + R() * 4; poly([[a - s + (R() - 0.5) * 46, b + (R() - 0.5) * 46], [a + (R() - 0.5) * 46, b - s + (R() - 0.5) * 40], [a + s, b + s]].map(([p, q]) => [p, q]), '#33473d', 1.2); } };
  const envRoot = (L, ph) => {
    const l = L.root, first = l[0], up = ph === 2;
    return { floor() { l.forEach(v => { const [x, y, d] = v; ctx.save(); ctx.globalAlpha = 0.5; line(rootPts(x, y, d, 120), [[7, 'rgba(0,0,0,0.35)'], [3, 'rgba(90,68,41,0.7)']]); ctx.restore(); }); if (ph === 1) lane(first[0], first[1], A[first[2]], RL, RW, 0.7); },
      stand() { l.forEach((v, i) => hole(...v, ph > 0 && i === 0)); },
      sorted: up ? [{ y: first[2] === 's' ? first[1] + 40 : first[1] + 8, draw() { rootBody(first); } }] : [] };
  };

  // ---- Vault B: a ripe spore bulb on the wall. Hit it (or lure a shot into it): roots spring up around and hold everybody there
  function bulb([x, y, d], st) {   // st: 0 ripe, 1 swelling, 2 burst
    const [dx, dy] = D[d], bx = x + dx * 16, by = d === 's' ? y - 6 : y; ctx.save();
    const R = rnd(x * 3 + y); for (let i = 0; i < 5; i++) { const s = (i - 2) * 13, a = [x - dx * 14 - dy * s * 1.5, by - dy * 34 + dx * s * 1.5]; line([a, [(a[0] + bx) / 2 + (R() - 0.5) * 12, (a[1] + by) / 2 - 6], [bx - dx * 6, by - dy * 8]], [[6.5, COLORS.outline], [3.8, '#3f6a45'], [1.2, 'rgba(190,255,200,0.5)']]); }
    if (st === 2) { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; ctx.save(); ctx.translate(bx + Math.cos(a) * 9, by + Math.sin(a) * 9); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(6, 0, 10, 5, 0, 0, TAU); ctx.fillStyle = '#5a7a4a'; ctx.fill(); outline(1.8); ctx.restore(); } }
    else { const r = st ? 23 : 18, a0 = d === 's' ? 0 : -dx * 0.75; ctx.translate(bx, by - 8); ctx.rotate(a0); add(() => glow(0, r * 0.7, r * 2.6, '255,170,70', st ? 0.75 : 0.42));
      const sac = k => { ctx.beginPath(); ctx.moveTo(0, -r * 0.55 * k); ctx.bezierCurveTo(r * 0.75 * k, -r * 0.3 * k, r * 1.15 * k, r * 1.05 * k, 0, r * 1.75 * k); ctx.bezierCurveTo(-r * 1.15 * k, r * 1.05 * k, -r * 0.75 * k, -r * 0.3 * k, 0, -r * 0.55 * k); };
      sac(1); const g = ctx.createRadialGradient(-r * 0.2, r * 0.7, 2, 0, r * 0.6, r * 1.3); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.45, st ? '#ffb84a' : '#f09a3c'); g.addColorStop(1, '#8a3a2a'); ctx.fillStyle = g; ctx.fill(); outline(2.6);
      for (const [px, py, q] of [[-0.35, 0.5, 2.6], [0.3, 0.75, 3.2], [-0.1, 1.15, 2.4], [0.12, 0.25, 2]]) { circlePath(ctx, px * r, py * r, q); ctx.fillStyle = 'rgba(110,40,30,0.65)'; ctx.fill(); }
      for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(k * r * 0.35 - 6, -r * 0.6); ctx.quadraticCurveTo(k * r * 0.95, -r * 0.1, k * r * 0.8, r * 0.55); ctx.quadraticCurveTo(k * r * 0.35, r * 0.1, k * r * 0.35 + 6, -r * 0.6); ctx.closePath(); ctx.fillStyle = k ? '#3f7a4c' : '#579a5e'; ctx.fill(); outline(2); } }
    ctx.restore();
  }
  const BR = 125, bc = ([x, y, d]) => [x + D[d][0] * 70, y + D[d][1] * 80];
  function tendrils(x, y, r = 16, h = 24) { for (const [a, k] of [[-1, 1], [1, 0.85], [0.15, 0.7]]) { const px = x + a * r, py = y + 10; ctx.lineCap = 'round'; for (const [w, c] of [[8, COLORS.outline], [5, '#6b5236'], [1.6, 'rgba(220,190,130,0.7)']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(px, py); ctx.bezierCurveTo(px + a * 10, py - h * k * 0.6, x + a * r * 0.5, py - h * k * 1.25, x - a * r * 0.35, py - h * k * 0.75); ctx.stroke(); } } }
  const envBulb = (L, ph) => {
    const l = L.bulb, [cx, cy] = bc(l[0]);
    return { floor() { if (ph === 1) { ctx.save(); ctx.beginPath(); ctx.rect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0); ctx.clip(); circlePath(ctx, cx, cy, BR); ctx.fillStyle = 'rgba(255,190,90,0.13)'; ctx.fill(); ctx.setLineDash([10, 7]); ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(255,205,110,0.9)'; ctx.stroke(); ctx.restore(); }
        if (ph === 2) { ctx.save(); ctx.beginPath(); ctx.rect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0); ctx.clip(); circlePath(ctx, cx, cy, BR); ctx.fillStyle = 'rgba(255,180,80,0.12)'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,205,110,0.7)'; ctx.stroke(); ctx.restore(); } },
      stand() { l.forEach((v, i) => bulb(v, i ? 0 : ph)); },
      over() { if (ph === 2) for (const e of G.enemies) if (dist(e.x, e.y, cx, cy) < BR) tendrils(e.x, e.y + e.r * 0.5, e.r + 5, e.r * 1.7); if (ph === 2) { const R = rnd(9); add(() => { for (let i = 0; i < 26; i++) { const a = R() * TAU, q = R() * BR; glow(cx + Math.cos(a) * q, cy + Math.sin(a) * q - 12, 4 + R() * 5, '255,205,110', 0.45); } }); } },
      foes: [['husk', cx + 26 * D[l[0][2]][0] - 20, cy - 42], ['brute', cx + 14, cy + 48]] };
  };

  // ---- Vault C: brambles along parts of the walls: whoever is thrown into them (or hugs them) is cut
  const TD = 30;
  const span = ([s, a, b]) => s === 's' ? { x: a, y: F.y0, w: b - a, h: TD } : { x: s === 'w' ? F.x0 : F.x1 - TD, y: a, w: TD, h: b - a };
  function brambles(t) {
    const q = span(t), R = rnd(q.x * 3 + q.y), hor = t[0] === 's', len = hor ? q.w : q.h, wall = t[0] === 'e' ? 1 : t[0] === 'w' ? -1 : 0;
    const at = (u, v) => hor ? [q.x + u * len, q.y - 12 + v * (TD + 12)] : [wall > 0 ? q.x + TD + 12 - v * (TD + 12) : q.x - 12 + v * (TD + 12), q.y + u * len];
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let u = 0; u <= 1; u += 26 / len) { const [x, y] = at(u, 0.75); ctx.beginPath(); ctx.ellipse(x, y + 5, 20, 12, 0, 0, TAU); ctx.fill(); }
    const ph0 = [R() * 6, R() * 6, R() * 6];
    for (let k = 0; k < 3; k++) {   // three canes, each with its own rhythm
      const pts = []; for (let u = 0; u <= 1.001; u += 9 / len) { const e = Math.min(1, Math.min(u, 1 - u) * len / 40); pts.push(at(clamp(u, 0, 1), ([0.3, 0.52, 0.42][k] + [0.2, 0.24, 0.32][k] * Math.sin(u * len * [0.031, 0.047, 0.019][k] + ph0[k]) + 0.1 * Math.sin(u * len * 0.11 + ph0[2 - k])) * (0.35 + 0.65 * e))); }
      const th = []; for (let i = 2; i < pts.length - 1; i += 3) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], b = Math.atan2(y2 - y, x2 - x), a = b + (R() < 0.5 ? 1.3 : -1.3), l = 15 + R() * 4, c = Math.cos(b) * 4, e = Math.sin(b) * 4; th.push([[x - c, y - e], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x + c, y + e]]); }
      for (const t3 of th) poly(t3, '#ff9aa6', 2); line(pts, [[[11, 9, 13][k], COLORS.outline], [[7.4, 5.6, 9][k], ['#5a402c', '#4d5a36', '#6f5236'][k]], [1.8, 'rgba(230,200,150,0.45)']]);
    }
    for (let i = 0; i < len / 34; i++) { const [x, y] = at(R(), 0.15 + R() * 0.7); ctx.fillStyle = '#3c8a55'; ctx.beginPath(); ctx.ellipse(x, y, 6.5, 3.4, R() * 3, 0, TAU); ctx.fill(); outline(1.3); }
    ctx.restore();
  }
  const envThorn = (L, ph) => {
    const t = L.thorn[0], q = span(t), hor = t[0] === 's', hx = hor ? q.x + q.w / 2 : t[0] === 'w' ? q.x + TD + 14 : q.x - 14, hy = hor ? q.y + TD + 14 : q.y + q.h / 2, dx = hor ? 0 : t[0] === 'w' ? 1 : -1, dy = hor ? 1 : 0;
    return { stand() { L.thorn.forEach(brambles); },
      floor() { if (ph === 1) { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.lineWidth = 3; ctx.strokeStyle = `rgba(220,240,255,${0.5 - i * 0.13})`; ctx.beginPath(); ctx.moveTo(hx + dx * (52 + i * 26) - dy * 14, hy + dy * (52 + i * 26) - dx * 14); ctx.lineTo(hx + dx * (52 + i * 26) + dy * 14, hy + dy * (52 + i * 26) + dx * 14); ctx.stroke(); } ctx.restore(); } },
      over() { if (ph !== 2) return; const R = rnd(4); for (let i = 0; i < 12; i++) { const a = Math.atan2(dy, dx) + (R() - 0.5) * 2.2, l = 14 + R() * 26; line([[hx + Math.cos(a) * l * 0.5, hy - 8 + Math.sin(a) * l * 0.5], [hx + Math.cos(a) * l, hy - 8 + Math.sin(a) * l]], [[2.6, i % 2 ? '#ff7088' : '#ffd0d6']]); } text('24', hx + dx * 10, hy - 46, 20, '#ffffff', 'center', '800'); },
      foes: ph ? [['husk', hx + dx * (ph === 1 ? 34 : 0), hy + dy * (ph === 1 ? 34 : 0), ph === 2 ? { flash: 0.1 } : null]] : [], player: ph ? [clamp(hx + dx * 92, 80, 1200), hy + dy * 92 + 6, Math.atan2(-dy, -dx)] : null };
  };

  // ---- Crypt B: the same blocks, but a Brute's slam (or three heavy blows) breaks them
  function cracked(g, o, R, old, st) {
    if (st === 2) { const q = rnd(o.x + o.y); g.save(); g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(o.x + o.w / 2, o.y + o.h / 2 + 6, o.w * 0.62, o.h * 0.42, 0, 0, TAU); g.fill();
      for (let i = 0; i < 17; i++) { const x = o.x + q() * o.w, y = o.y + 6 + q() * (o.h - 6), s = 4 + q() * 9; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + q(), r = s * (0.7 + q() * 0.4); k ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75); } g.closePath(); g.fillStyle = ['#4d4170', '#3a3058', '#2c2446'][i % 3]; g.fill(); g.lineWidth = 1.6; g.strokeStyle = COLORS.outline; g.stroke(); } g.restore(); return; }
    old(g, o, R); if (!st) return; const q = rnd(o.x * 3 + o.y); g.save(); roundRectPath(g, o.x, o.y, o.w, o.h, 6); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { let x = o.x + o.w * 0.5, y = o.y + o.h * 0.42, a = i / 4 * TAU + q(); const P = [[x, y]]; for (let k = 0; k < 5; k++) { a += (q() - 0.5) * 1.1; x += Math.cos(a) * o.w * 0.14; y += Math.sin(a) * o.h * 0.16; P.push([x, y]); } for (const [w, c] of [[4.5, '#0a0714'], [1.2, 'rgba(190,170,255,0.5)']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); P.forEach(([u, v], j) => j ? g.lineTo(u + (w < 2 ? 1.6 : 0), v + (w < 2 ? 1.6 : 0)) : g.moveTo(u, v)); g.stroke(); } } g.restore();
  }
  const envCrumble = (L, ph) => { const [bx, by, bw] = L.b[0]; return { obstacle: (g, o, R, old) => cracked(g, o, R, old, o.glyph === 0 ? ph : 0), foes: ph ? [['brute', bx + bw / 2 + 48, by + 34]] : [],
    drop: ph === 2 ? [0] : [], over() { if (ph !== 2) return; const R = rnd(6); for (let i = 0; i < 9; i++) { const a = R() * TAU, l = 20 + R() * 44, g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); ctx.save(); ctx.translate(bx + Math.cos(a) * l, by + Math.sin(a) * l * 0.6 - 8); ctx.scale(20 + R() * 14, 14 + R() * 8); g.addColorStop(0, 'rgba(170,160,200,0.4)'); g.addColorStop(1, 'rgba(170,160,200,0)'); ctx.fillStyle = g; circlePath(ctx, 0, 0, 1); ctx.fill(); ctx.restore(); } } }; };

  // ---- Crypt C: a sluice in the back wall lets the water go: a strip of current that shoves everybody down the room, no damage
  const CW = 116, CL = 450;
  function sluice([x, y], ph) {
    const cy = y - 27; ctx.save(); ctx.translate(x, cy);
    box(-42, -26, 84, 52, vGrad(-26, 26, [[0, '#5a4c86'], [1, '#2b2346']]), 2.4, 5); ctx.beginPath(); ctx.moveTo(-30, 26); ctx.lineTo(-30, 2); ctx.arc(0, 2, 30, Math.PI, 0); ctx.lineTo(30, 26); ctx.closePath(); ctx.fillStyle = '#080612'; ctx.fill(); outline(2.2);
    if (ph) { ctx.save(); ctx.clip(); ctx.fillStyle = vGrad(-10, 26, [[0, 'rgba(70,130,190,0.2)'], [1, ph === 2 ? 'rgba(150,215,255,0.95)' : 'rgba(110,180,230,0.55)']]); ctx.fillRect(-30, -30, 60, 60); ctx.restore(); }
    const lift = ph === 2 ? -20 : ph === 1 ? -7 : 0; ctx.save(); ctx.beginPath(); ctx.moveTo(-30, 26); ctx.lineTo(-30, 2); ctx.arc(0, 2, 30, Math.PI, 0); ctx.lineTo(30, 26); ctx.closePath(); ctx.clip(); for (let i = -2; i <= 2; i++) line([[i * 11, -30], [i * 11, 24 + lift]], [[6, COLORS.outline], [3.4, '#7d74a6']]); line([[-30, 6 + lift], [30, 6 + lift]], [[6, COLORS.outline], [3.4, '#8c83b8']]); ctx.restore();
    for (const s of [-1, 1]) { circlePath(ctx, s * 36, -18, 2.4); ctx.fillStyle = '#a79bd6'; ctx.fill(); } ctx.restore();
  }
  const envFlow = (L, ph) => ({
    floor() { L.flow.forEach(([x, y], i) => { const on = i === 0 ? ph : 0, R = rnd(x + 3); ctx.save(); ctx.lineCap = 'round';
      if (!on) { const g = ctx.createLinearGradient(0, y, 0, y + 190); g.addColorStop(0, 'rgba(70,140,200,0.3)'); g.addColorStop(1, 'rgba(70,140,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.quadraticCurveTo(x - 34, y + 90, x - 10, y + 190); ctx.lineTo(x + 14, y + 180); ctx.quadraticCurveTo(x + 32, y + 80, x + 22, y); ctx.fill(); }
      if (on === 1) { ctx.fillStyle = 'rgba(150,215,255,0.1)'; ctx.fillRect(x - CW / 2, y, CW, CL); ctx.setLineDash([12, 8]); ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(185,230,255,0.85)'; ctx.strokeRect(x - CW / 2, y, CW, CL); ctx.setLineDash([]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(215,240,255,0.65)'; for (let k = 0; k < 6; k++) { const q = y + 50 + k * 68; ctx.beginPath(); ctx.moveTo(x - 15, q - 8); ctx.lineTo(x, q + 6); ctx.lineTo(x + 15, q - 8); ctx.stroke(); } }
      if (on === 2) {
        const edge = (sd, q) => { const u = q / CL; return x + sd * ((q < 90 ? lerp(30, CW / 2, Math.sin(q / 90 * Math.PI / 2)) : CW / 2 + (u - 0.2) * 14) + Math.sin(q * 0.045 + sd * 1.7) * 4 + Math.sin(q * 0.021 + sd) * 4); };
        ctx.beginPath(); for (let q = 0; q <= CL; q += 12) q ? ctx.lineTo(edge(-1, q), y + q) : ctx.moveTo(edge(-1, 0), y); for (let q = CL; q >= 0; q -= 12) ctx.lineTo(edge(1, q), y + q); ctx.closePath();
        const g = ctx.createLinearGradient(0, y, 0, y + CL); g.addColorStop(0, 'rgba(95,165,225,0.62)'); g.addColorStop(0.55, 'rgba(60,125,190,0.46)'); g.addColorStop(1, 'rgba(50,110,175,0)'); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
        for (let k = 0; k < 40; k++) { const px = x + (R() - 0.5) * CW * 0.92, q = 8 + R() * (CL - 90), l = 26 + R() * 50, al = (0.16 + R() * 0.34) * (1 - q / CL * 0.75); ctx.lineWidth = 1.2 + R() * 2; ctx.strokeStyle = `rgba(215,240,255,${al})`; ctx.beginPath(); ctx.moveTo(px, y + q); ctx.bezierCurveTo(px + 5, y + q + l * 0.3, px - 5, y + q + l * 0.7, px, y + q + l); ctx.stroke(); } ctx.restore();
        for (const sd of [-1, 1]) for (let q = 4; q < CL - 70; q += 10) { if (R() < 0.16) continue; ctx.lineWidth = 1.5 + R() * 2.6; ctx.strokeStyle = `rgba(235,248,255,${0.7 * (1 - q / CL)})`; ctx.beginPath(); ctx.moveTo(edge(sd, q), y + q); ctx.lineTo(edge(sd, q + 11), y + q + 11); ctx.stroke(); }
      }
      ctx.restore(); }); },
    stand() { L.flow.forEach((v, i) => sluice(v, i ? 0 : ph)); },
    over() { if (ph !== 2) return; const [x] = L.flow[0]; for (const e of G.enemies) if (Math.abs(e.x - x) < CW / 2 && e.y < F.y0 + CL - 40) { ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.beginPath(); ctx.arc(e.x, e.y + 4, e.r + 7, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); ctx.restore(); } },
    foes: ph === 2 ? [['husk', L.flow[0][0] - 24, 250], ['husk', L.flow[0][0] + 22, 390]] : [['husk', L.flow[0][0] + 6, 210]],
  });

  // ---- scenes
  const VF = [['sporecap', 520, 190], ['lasher', 1090, 330], ['husk', 740, 330], ['husk', 560, 420]], CF = [['husk', 560, 340], ['husk', 740, 360], ['bonecaller', 1090, 200], ['swarmer', 520, 520], ['swarmer', 545, 545], ['swarmer', 495, 548]];
  const make = (biome, L, env, ph, base) => { const E = env ? env(L, ph) : {}, b = blocks(...L.b), foes = [...base, ...(E.foes || [])]; return { ...E, biome, rects: b, player: E.player || [650, 580, -1.3], foes }; };
  const VE = { A: envRoot, B: envBulb, C: envThorn }, CE = { A: null, B: envCrumble, C: envFlow };
  const lay = T => Object.entries(T).map(([k, l]) => ({ k, name: l.name, pl: l.pl }));
  const today = biome => () => ({ biome, rects: OBSTACLE_TEMPLATES[biome ? 1 : 3].rects, player: [650, 580, -1.3], foes: biome ? VF : CF });
  MOCK({
    id: 'HD-100 m1', title: 'HD-100, makieta 1: własne pokoje dla Vault i krypty',
    intro: 'Zasady z Cinderworks zostają: dzisiejsze bloki, tylko mniej (1–4), środek pusty, a to, co działa, siedzi w ścianach. Każdy biom dostaje za to inną zasadę: w Cinderworks para rani, w Vault i w krypcie proponuję coś innego. P przełącza stan otoczenia: spokój, ostrzeżenie, działanie.',
    phases: ['spokój', 'ostrzeżenie', 'działa'],
    topics: [
      { id: 've', tab: 'Vault: otoczenie', name: 'Vault: co robi pokój', today: today(2), scene: (k, ph) => make(2, VAULT[1], VE[k], ph, VF), opts: [
        { k: 'A', name: 'Korzeń ze ściany', pl: 'Co kilka sekund ze ściany wyrasta gruby korzeń: uderza raz, a potem leży 4 s jako niski mur. Zatrzymuje kroki i strzały, twoje i wrogów.', long: 'Uderza raz przy wyrastaniu, potem leży 4 s jako niski mur i się cofa. Zatrzymuje kroki i strzały obu stron. Pokój sam się przebudowuje.' },
        { k: 'B', name: 'Dojrzała bulwa', pl: 'Bulwy wiszą na ścianach i czekają na twój cios albo strzał. Pęka po chwili i korzenie trzymają w kręgu wszystkich przez 2 s, ciebie też.', long: 'Czeka, aż w nią uderzysz. Po 0,6 s pęka i korzenie trzymają w kręgu wszystkich przez 2 s, ciebie też. To ty decydujesz, kiedy.' },
        { k: 'C', name: 'Ciernie na ścianach', pl: 'Fragmenty ścian porastają ciernie. Rani je każdy, kto w nie wpadnie: odrzucenie zaczyna mieć cel, a stanie pod ścianą przestaje być bezpieczne.', long: 'Stałe i zawsze widoczne. Rani każdego, kto w nie wpadnie. Odrzucenie wroga ma cel, a stanie pod ścianą przestaje być bezpieczne.' }] },
      { id: 'vl', tab: 'Vault: układy', name: 'Vault: układy', multi: true, uses: 've', today: today(2), scene: (k, ph) => make(2, VAULT[k], VE[MK.pick('ve') || 'C'], ph, VF), opts: lay(VAULT) },
      { id: 'ce', tab: 'Krypta: otoczenie', name: 'Krypta: co robi pokój', today: today(0), scene: (k, ph) => make(0, CRYPT[1], CE[k], ph, CF), opts: [
        { k: 'A', name: 'Nic', pl: 'Pierwszy biom zostaje spokojny: tylko własne układy. Działające otoczenie zaczyna się dopiero w Cinderworks.' },
        { k: 'B', name: 'Kruszące się bloki', pl: 'Te same bloki, ale uderzenie Brute’a albo trzy twoje ciężkie ciosy je rozwalają. Osłona się kończy, pokój otwiera się w trakcie walki.', long: 'Te same bloki, ale uderzenie Brute’a albo trzy twoje ciężkie ciosy je rozwalają. Osłona się kończy i pokój się otwiera.' },
        { k: 'C', name: 'Nurt ze śluzy', pl: 'Co kilka sekund śluza w tylnej ścianie puszcza wodę. Pas nurtu spycha wszystkich w dół pokoju i nie rani.', long: 'Śluza w tylnej ścianie co kilka sekund puszcza wodę. Pas nurtu spycha wszystkich w dół pokoju i nie rani. Łagodna lekcja otoczenia na start.' }] },
      { id: 'cl', tab: 'Krypta: układy', name: 'Krypta: układy', multi: true, uses: 'ce', today: today(0), scene: (k, ph) => make(0, CRYPT[k], CE[MK.pick('ce') || 'C'], ph, CF), opts: lay(CRYPT) },
    ],
    rec: 'Moja rekomendacja: Vault C, krypta C, wszystkie układy. Ciernie nie dokładają kolejnego czerwonego ostrzeżenia w biomie, w którym jest ich już najwięcej, i dają coś walce wręcz. Nurt uczy patrzeć na ściany, zanim Cinderworks zacznie za to karać. Korzeń A jest najefektowniejszy, ale wrogowie nie umieją obchodzić przeszkód, więc wymaga najwięcej sprawdzania. Liczby są wstępne; klatki sprawdzone tylko w headless Chromium.',
  });
  window.__HD098 = {   // the name hd098/reach.js looks for
    LAYOUTS: [...Object.values(VAULT), ...Object.values(CRYPT)].map((l, i) => ({ id: i, name: l.name, v: [], o: blocks(...l.b) })), rectsOf: l => l.o };
})();
