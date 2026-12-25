// HD-103: looks of the wall dangers and the totem's colours, shared by the mockup and a later prototype. Drawing only.
// LK = which look each of them wears now: 'today' | 'A' | 'B' | 'C'. The game's own functions stay behind 'today'.
const LK = { thorn: 'today', flow: 'today', vent: 'today', totem: 'today' };
(() => {
  const { outline, hGrad, vGrad, box, poly, add, rnd, line } = MK, OL = COLORS.outline;
  const mix = (a, b, u) => a + (b - a) * u, bez = (p, u) => { const v = 1 - u; return [0, 1].map(i => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]); };
  const path = pts => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); };
  const disc = (x, y, r, c) => { circlePath(ctx, x, y, r); ctx.fillStyle = c; ctx.fill(); };
  // a stem with a real taper: pts = centre line, w(u) = half width; pal = [body, light, dark]
  function stem(pts, w, pal, lw = 2) {
    const L = [], R = [], n = pts.length - 1;
    pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, q = w(i / n); L.push([x + nx * q, y + ny * q]); R.push([x - nx * q, y - ny * q]); });
    path(L.concat(R.reverse())); ctx.closePath(); ctx.fillStyle = pal[0]; ctx.fill(); ctx.save(); ctx.clip();
    ctx.lineCap = 'round'; for (const [o, c, k] of [[0.55, pal[2], 0.9], [-0.45, pal[1], 0.5]]) { ctx.strokeStyle = c; for (let i = 0; i < n; i++) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], q = w(i / n); ctx.lineWidth = Math.max(0.8, q * k); ctx.beginPath(); ctx.moveTo(x + q * o, y + q * o); ctx.lineTo(x2 + q * o, y2 + q * o); ctx.stroke(); } }
    ctx.restore(); path(L.concat(R)); ctx.closePath(); outline(lw);
  }
  function thorn(x, y, a, l, b, tip, base) {   // a hooked thorn, light at the tip
    const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v]; ctx.beginPath(); ctx.moveTo(...P(-1, -b)); ctx.quadraticCurveTo(...P(l * 0.45, -b * 0.7), ...P(l, b * 0.7)); ctx.quadraticCurveTo(...P(l * 0.35, b * 0.6), ...P(-1, b)); ctx.closePath();
    const g = ctx.createLinearGradient(x, y, x + c * l, y + s * l); g.addColorStop(0.1, base); g.addColorStop(0.75, tip); ctx.fillStyle = g; ctx.fill(); outline(1.7);
  }
  function leaf(x, y, a, l, c1, c2) { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v]; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(...P(l * 0.45, -l * 0.42), ...P(l, 0)); ctx.quadraticCurveTo(...P(l * 0.45, l * 0.42), x, y); ctx.fillStyle = c1; ctx.fill(); outline(1.5); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(...P(l * 0.8, 0)); ctx.lineWidth = 1.1; ctx.strokeStyle = c2; ctx.stroke(); }

  // ---------------------------------------------------------------- the Vault: brambles
  // P(u, v): u px along the wall, v px out of the wall into the room (v < 0 = inside the wall)
  function hole(P, len, R, deep) {   // the wall broken open where they come through
    const a = [], b = []; for (let u = 0; u <= len; u += 11) { const e = Math.min(1, Math.min(u, len - u) / 34); a.push(P(u, -2 + R() * 3)); b.push(P(u, -4 - deep * e * (0.7 + R() * 0.45))); }
    path(a.concat(b.reverse())); ctx.closePath(); ctx.fillStyle = '#050c09'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#1b3a2c'; ctx.lineJoin = 'round'; ctx.stroke();
    for (let i = 0; i < len / 26; i++) { const u = 10 + R() * (len - 20), v = -deep - 2 + R() * 5, r = 4 + R() * 4; poly([P(u - r, v - r * 0.5), P(u + r * 0.6, v - r * 0.8), P(u + r, v + r * 0.5), P(u - r * 0.4, v + r * 0.7)], ['#2f5a45', '#26493a', '#3a6a52'][i % 3], 1.6); }
  }
  const shade = (P, len, out) => { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let k = 0; k < 3; k++) for (let u = 14; u < len - 8; u += 18) { const e = Math.min(1, Math.min(u, len - u) / 40), [x, y] = P(u, out * 0.55 * e); ctx.beginPath(); ctx.ellipse(x, y + 6, (15 + k * 6) * (0.5 + 0.5 * e), 11 + k * 4, 0, 0, TAU); ctx.fill(); } ctx.restore(); };
  const THORN = {
    A(P, len, R, dir) {   // a thicket: long canes that climb along the wall, crossing, thin where they dive into it; short shoots reach into the room
      shade(P, len, 34); hole(P, len, R, 18); const out0 = dir > 0 ? 0 : Math.PI;
      const D = [[['#2b3a2a', '#40563a', '#172117'], '#9a5a66', 0.9], [['#54452f', '#7d6a48', '#2e2517'], '#e58a92', 1.05], [['#7a6241', '#b0935f', '#43331d'], '#ffb9b6', 1.25]];
      const leaves = (n, c1, c2) => { for (let i = 0; i < n; i++) { const [x, y] = P(10 + R() * (len - 20), -2 + R() * 24); leaf(x, y, out0 + (R() - 0.5) * 2.4, 10 + R() * 6, c1, c2); } };
      D.forEach(([pal, tip, k], d) => {
        const n = Math.max(2, Math.round(len / [42, 60, 78][d]));
        const cane = (pts, w, every) => { for (let q = 3; q < pts.length - 2; q += every) { const [x, y] = pts[q - 1], [x2, y2] = pts[q], b = Math.atan2(y2 - y, x2 - x), sd = (q / every | 0) % 2 ? 1 : -1; thorn(x, y, b + sd * 1.2, (11 + R() * 5) * k, 3 * k, tip, pal[0]); } stem(pts, w, pal, 1.9); };
        for (let i = 0; i < n; i++) {   // climbers
          const span = Math.min(len - 12, 96 + R() * 74), a = clamp(len * (i + 0.5) / n - span / 2 + (R() - 0.5) * 26, 6, len - span - 6), f = R() < 0.5, m = [9, 15, 19][d] + R() * 6, k1 = m * (0.7 + R() * 1.1), k2 = m * (0.7 + R() * 1.1), pts = [];
          for (let q = 0; q <= 1.001; q += 0.035) pts.push(P(...bez([[f ? a : a + span, -13], [f ? a + span * 0.3 : a + span * 0.7, k1 * 1.7], [f ? a + span * 0.68 : a + span * 0.32, k2 * 1.5], [f ? a + span : a, -13]], q)));
          cane(pts, u => (1.2 + 3.4 * Math.pow(Math.sin(Math.PI * clamp(u, 0.02, 0.98)), 0.7)) * k, 4);
        }
        if (d) for (let i = 0; i < n + 1; i++) {   // free shoots, curling at the tip
          const a = 16 + (len - 32) * (i + 0.2 + R() * 0.6) / (n + 1), f = R() < 0.5 ? 1 : -1, l = 20 + R() * 22, o = 24 + R() * 10, pts = []; for (let q = 0; q <= 1.001; q += 0.07) pts.push(P(...bez([[a, -6], [a + f * l * 0.2, o * 0.8], [a + f * l * 0.8, o * 1.25], [a + f * l * 1.1, o * 0.7]], q))); cane(pts, u => mix(3.6, 0.6, u) * k, 3);
        }
        if (d < 2) leaves(len / 18, d ? '#3f9160' : '#24573c', d ? '#7fd09a' : '#3c8a5c');
      });
      leaves(len / 60, '#4aa56e', '#9be6b4');
    },
    B(P, len, R, dir) {   // one gnarled root with a row of long spikes aimed at the room
      shade(P, len, 26); hole(P, len * 0.26, R, 20); hole((u, v) => P(len * 0.74 + u, v), len * 0.26, R, 20);
      const pts = []; for (let u = 0; u <= 1.001; u += 0.025) { const e = Math.min(1, Math.min(u, 1 - u) / 0.13); pts.push(P(6 + u * (len - 12), mix(-15, 5 + Math.sin(u * len * 0.05 + 1) * 4, Math.sin(e * Math.PI / 2)))); }
      const w = u => 4 + 7.5 * Math.min(1, Math.min(u, 1 - u) / 0.16) + Math.sin(u * 23) * 1, out = dir > 0 ? 0 : Math.PI;
      const small = []; for (let q = 5; q < pts.length - 5; q += 3) small.push(q); for (const q of small) { const [x, y] = pts[q]; thorn(x, y, out + (R() - 0.5) * 1.5, 19 + R() * 4, 4, '#b98a80', '#4a3324'); }
      stem(pts, w, ['#5b4229', '#8a6a42', '#33230f'], 2.4);
      ctx.save(); ctx.lineCap = 'round'; for (let q = 3; q < pts.length - 4; q += 2) { const [x, y] = pts[q], o = (R() - 0.5) * 9; ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(30,18,8,0.7)'; ctx.beginPath(); ctx.moveTo(x + o, y); ctx.quadraticCurveTo(x + o + 2, y + 6, x + o - 1, y + 12); ctx.stroke(); } ctx.restore();
      for (let q = 6; q < pts.length - 5; q += 5) { const [x, y] = pts[q], b = (R() - 0.5) * 0.7; thorn(x + (dir > 0 ? 4 : -4), y, out + b, 26 + R() * 5, 5.6, '#ffd0c4', '#7a4a36'); ctx.beginPath(); ctx.ellipse(x + (dir > 0 ? 3 : -3), y, 3.6, 6.2, 0, 0, TAU); ctx.fillStyle = '#6d5033'; ctx.fill(); }
    },
    C(P, len, R, dir) {   // dark wine canes against the wall, lit by poison blossoms
      shade(P, len, 30); hole(P, len, R, 14);
      const pal = [['#2c1626', '#5a2f4c', '#160a14'], ['#47203a', '#8a4a70', '#26101f']];
      for (let k = 0; k < 5; k++) { const ph = R() * 6, f = 0.022 + R() * 0.022, m = [2, 14, 7, 18, 10][k], amp = 8 + R() * 6, a = R() * len * 0.12, z = len - R() * len * 0.12, pts = [];
        for (let u = 0; u <= 1.001; u += 0.02) { const e = Math.min(1, Math.min(u, 1 - u) / 0.12); pts.push(P(mix(a, z, u), mix(-12, m + Math.sin(u * len * f + ph) * amp, e))); }
        for (let q = 3; q < pts.length - 3; q += 3) { const [x, y] = pts[q], [x2, y2] = pts[q + 1], b = Math.atan2(y2 - y, x2 - x); thorn(x, y, b + (R() < 0.5 ? 1.3 : -1.3), 10 + R() * 3, 2.6, '#ff8fa8', '#47203a'); }
        stem(pts, u => 3.6 * Math.min(1, Math.min(u, 1 - u) / 0.1 + 0.25), pal[k > 2 ? 1 : 0], 1.8); }
      const n = Math.max(3, Math.round(len / 55)); for (let i = 0; i < n; i++) { const [x, y] = P(len * (i + 0.5) / n + (R() - 0.5) * 18, 11 + R() * 12), r = 7.5 + R() * 2, t = R() * 6; add(() => glow(x, y, 34, '255,70,110', 0.55)); for (let p = 0; p < 5; p++) leaf(x, y, t + p * TAU / 5, r * 1.45, '#d8344f', '#ff9db0'); disc(x, y, 3.2, '#ffe2a0'); outline(1.4); }
    },
  };
  const brToday = drawBrambles; drawBrambles = function (g) {
    if (LK.thorn === 'today') return brToday(g); const was = ctx; ctx = g; g.save(); g.lineJoin = 'round';
    try { for (const t of G.arena.thorns) { const [s, y0, y1] = t, w = s === 'w', X = w ? FLOOR.x0 : FLOOR.x1, dir = w ? 1 : -1; THORN[LK.thorn]((u, v) => [X + dir * v, y0 + u], y1 - y0, rnd((w ? 71 : 137) + y0), dir); } } finally { g.restore(); ctx = was; }
  };

  // ---------------------------------------------------------------- the Crypt: the sluice and its water
  const FO = ['#eaf6ff', '#bfe0f7', '#7fb4de'];
  function foam(x, y, r, a = 1, R = Math.random) { ctx.globalAlpha = a; disc(x + 0.6, y + 1.6, r + 1.2, 'rgba(28,62,110,0.55)'); disc(x, y, r, FO[1]); disc(x - r * 0.22, y - r * 0.28, r * 0.66, FO[0]); ctx.globalAlpha = 1; }
  function waterBody(x, y0, L, half, straight) {   // half(q) = half width at q
    const R = rnd(Math.round(x) + Math.floor(AT * 9)), S = rnd(77), n = 12, edge = (s, q) => x + s * (half(q) + (straight ? 0 : Math.sin(q * 0.05 + s * 2 - AT * 6) * 3.5 + Math.sin(q * 0.021 - AT * 3 + s) * 3.5));
    const shape = pad => { ctx.beginPath(); for (let q = 0; q <= L; q += n) { const e = [edge(-1, q) - pad, y0 + q]; q ? ctx.lineTo(...e) : ctx.moveTo(...e); } if (!straight) ctx.quadraticCurveTo(x, y0 + L + 46, edge(1, L) + pad, y0 + L); for (let q = L; q >= 0; q -= n) ctx.lineTo(edge(1, q) + pad, y0 + q); ctx.closePath(); };
    if (!straight && L > 120) { ctx.fillStyle = 'rgba(8,14,38,0.28)'; shape(16); ctx.fill(); shape(8); ctx.fill(); }   // the wet floor round it
    const fade = straight ? 0.86 : 0.5, g = ctx.createLinearGradient(0, y0, 0, y0 + L + 30); g.addColorStop(0, 'rgba(88,170,226,0.95)'); g.addColorStop(0.18, 'rgba(44,112,184,0.92)'); g.addColorStop(0.7, `rgba(30,84,156,${mix(0.9, fade, 0.5)})`); g.addColorStop(1, `rgba(28,76,146,${fade})`);
    shape(0); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
    const m = ctx.createLinearGradient(x - half(L), 0, x + half(L), 0); m.addColorStop(0, 'rgba(150,215,255,0.38)'); m.addColorStop(0.2, 'rgba(110,180,235,0.08)'); m.addColorStop(0.38, 'rgba(8,24,72,0.2)'); m.addColorStop(0.62, 'rgba(8,24,72,0.2)'); m.addColorStop(0.8, 'rgba(110,180,235,0.08)'); m.addColorStop(1, 'rgba(150,215,255,0.38)'); ctx.fillStyle = m; ctx.fillRect(x - 130, y0, 260, L + 60);
    ctx.lineCap = 'round';
    for (let k = 0; k < Math.max(4, Math.round(L / 19)); k++) {   // crests bowed along the push: the water shows where it takes you
      const u = (S() + AT * 0.55) % 1, q = u * (L + 20), w = half(q) * (0.16 + S() * 0.42), cx = x + (S() - 0.5) * half(q) * 1.3, b = 5 + S() * 9, a = (0.34 + S() * 0.4) * (1 - u * 0.45);
      for (const [dy, lw, c] of [[3, 4, `rgba(14,44,104,${a * 0.6})`], [0, 2.6, `rgba(196,232,255,${a})`]]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(cx - w, y0 + q + dy); ctx.quadraticCurveTo(cx, y0 + q + b * 2 + dy, cx + w, y0 + q + dy); ctx.stroke(); }
    }
    for (let k = 0; k < L / 48; k++) { const u = (S() + AT * 0.8) % 1, q = u * L, px = x + (S() - 0.5) * half(q) * 1.7, l = 26 + S() * 40; ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(222,243,255,${0.35 * (1 - u * 0.5)})`; ctx.beginPath(); ctx.moveTo(px, y0 + q); ctx.bezierCurveTo(px + 5, y0 + q + l * 0.3, px - 5, y0 + q + l * 0.7, px + 2, y0 + q + l); ctx.stroke(); }
    ctx.restore();
    for (const s of [-1, 1]) {   // the edge: one ragged seam of foam that swells and thins, clumps of small bubbles on its fat spots
      const th = q => 1.2 + 4.6 * Math.max(0, 0.45 + 0.35 * Math.sin(q * 0.06 + s * 2 - AT * 5) + 0.3 * Math.sin(q * 0.151 + s - AT * 8)) * (straight ? 1 : 1.15 - q / L * 0.4);
      for (const [o, c, m] of [[2, 'rgba(24,60,112,0.6)', 1.6], [0, 'rgba(170,212,240,0.9)', 1], [-0.6, 'rgba(232,245,255,0.92)', 0.5]]) { const a = [], b = []; for (let q = 2; q <= L; q += 6) { const e = edge(s, q), t = th(q) * m; a.push([e + s * (1.2 - o * 0.5), y0 + q + o * 0.4]); b.push([e - s * t * 1.7 - s * o * 0.5, y0 + q + o * 0.4 + Math.sin(q) * 1.5]); } path(a.concat(b.reverse())); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); }
      for (let q = 8; q < L; q += 5) if (th(q) > 3.6 && S() < 0.6) foam(edge(s, q) - s * (2 + S() * 8), y0 + q + (S() - 0.5) * 6, 1.3 + S() * 2.2, 0.9);
    }
    return edge;
  }
  function splash(x, y, w, k) { const S = rnd(5 + Math.floor(AT * 12)); for (let i = 0; i < 46; i++) foam(x + (S() - 0.5) * w * 1.05, y + (S() - 0.4) * 15, 2 + S() * 3.8 * k, 0.95); for (let i = 0; i < 16; i++) { const a = Math.PI * S(), d = (16 + S() * 26) * k; disc(x + Math.cos(a) * d * 1.7, y + 4 + Math.sin(a) * d * 0.7, 1.2 + S() * 1.4, '#d8efff'); } }
  const spread = q => mix(31, 58, Math.sin(Math.min(1, q / 110) * Math.PI / 2)) + Math.max(0, q - 330) * 0.07;
  function frontFoam(x, y, w) { const S = rnd(31); for (let i = 0; i < 90; i++) { const a = Math.PI * (0.02 + 0.96 * S()), d = 1.06 - S() * S() * 0.55; foam(x + Math.cos(a) * w * d, y + Math.sin(a) * 25 * d, 1.6 + S() * 3, 0.88); } for (let i = 0; i < 12; i++) disc(x + (S() - 0.5) * w * 2.3, y + 22 + S() * 22, 1.2 + S() * 1.5, 'rgba(200,230,255,0.7)'); }
  function warnLane(x, y0, u, L) {   // blue = it shoves, it does not hurt
    ctx.save(); const W = 58, g = ctx.createLinearGradient(0, y0, 0, y0 + L); g.addColorStop(0, 'rgba(120,195,250,0.30)'); g.addColorStop(1, 'rgba(120,195,250,0.10)'); ctx.fillStyle = g; roundRectPath(ctx, x - W, y0, W * 2, L, 10); ctx.fill(); ctx.clip();
    for (let k = 0; k < 9; k++) { const q = 22 + k * 50, on = q / L < u; ctx.lineCap = 'round'; for (const [dy, lw, c] of [[2.5, 5, 'rgba(10,30,80,0.45)'], [0, on ? 4 : 2.6, on ? 'rgba(214,240,255,0.95)' : 'rgba(160,215,255,0.45)']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x - 30, y0 + q + dy); ctx.quadraticCurveTo(x, y0 + q + 26 + dy, x + 30, y0 + q + dy); ctx.stroke(); } }
    ctx.restore(); ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(180,226,255,0.75)'; roundRectPath(ctx, x - W, y0 + 1, W * 2, L, 10); ctx.stroke();
    ctx.save(); for (let q = 0; q < 1; q++) { waterBody(x, y0, 40 + u * 34, z => mix(28, 38, Math.min(1, z / 60)), false); splash(x, y0 + 4, 52, 0.6); } ctx.restore();
  }
  const trickle = (x, y0, l) => { const S = rnd(12), pts = []; for (let q = 0; q <= l; q += 10) pts.push([x + Math.sin(q * 0.05) * 7, y0 + q]); ctx.save(); ctx.fillStyle = 'rgba(8,14,38,0.35)'; ctx.beginPath(); ctx.ellipse(x, y0 + 16, 44, 20, 0, 0, TAU); ctx.fill(); stem(pts, u => 7 * (1 - u) + 0.6, ['#2f6ca8', '#8fc3e6', '#1c4a80'], 0.01); for (let i = 0; i < 7; i++) foam(x + (S() - 0.5) * 34, y0 + 3 + S() * 7, 1.6 + S() * 2, 0.8); ctx.restore(); };
  const flToday = drawFlows, slToday = drawSluices, F0 = () => CONFIG.crypt.flow, OPEN = f => f.state === 'flow_a' ? 1 : f.state === 'flow_w' ? 0.45 * clamp(f.t / F0().warn, 0, 1) : clamp(1 - f.t / F0().fade, 0, 1);
  function channel(x, y0, L) {   // B: the water has a bed in the floor and a drain at its end
    const S = rnd(9 + Math.round(x)), W = 58, y1 = y0 + L; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - W - 17, y0, W * 2 + 34, L + 12);
    ctx.fillStyle = '#0c0a1c'; ctx.fillRect(x - W, y0, W * 2, L); const m = ctx.createLinearGradient(x - W, 0, x + W, 0); m.addColorStop(0, 'rgba(0,0,0,0.75)'); m.addColorStop(0.16, 'rgba(36,32,66,0.9)'); m.addColorStop(0.9, 'rgba(46,41,82,0.9)'); m.addColorStop(1, 'rgba(90,80,140,0.6)'); ctx.fillStyle = m; ctx.fillRect(x - W, y0, W * 2, L);
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; for (let q = 38; q < L - 30; q += 44) { ctx.beginPath(); ctx.moveTo(x - W, y0 + q); ctx.lineTo(x + W, y0 + q); ctx.stroke(); }
    for (const s of [-1, 1]) for (let q = 0; q < L - 4;) { const h = Math.min(34 + S() * 22, L - q), c = 44 + S() * 14; box(x + (s < 0 ? -W - 14 : W), y0 + q + 0.5, 14, h - 1.5, `rgb(${c + 22},${c + 12},${c + 58})`, 1.8, 3); ctx.fillStyle = 'rgba(190,180,240,0.22)'; ctx.fillRect(x + (s < 0 ? -W - 12 : W + 2), y0 + q + 2, 10, 2); q += h; }
    box(x - W - 14, y1 - 4, W * 2 + 28, 26, '#4b4176', 2.2, 4); for (let i = -4; i <= 4; i++) { roundRectPath(ctx, x + i * 13 - 4, y1 + 1, 8, 16, 3); ctx.fillStyle = '#05040c'; ctx.fill(); }
  }
  drawFlows = function () {
    if (LK.flow === 'today') return flToday(); const F = F0(), y = FLOOR.y0, L = F.length;
    for (const f of G.flows.list) {
      const x = f.x, u = clamp(f.t / F.warn, 0, 1); ctx.save();
      if (LK.flow === 'B') {
        channel(x, y, L);
        if (f.state === 'idle') { ctx.save(); ctx.beginPath(); ctx.rect(x - 58, y, 116, L - 4); ctx.clip(); const pts = []; for (let q = 0; q <= L; q += 12) pts.push([x + Math.sin(q * 0.03) * 12, y + q]); stem(pts, () => 9, ['#2a5f9c', '#6fa9d6', '#1b4478'], 0.01); ctx.restore(); }
        else if (f.state === 'flow_w') { const l = Math.max(60, (L - 4) * u); waterBody(x, y, l, () => 57, true); const S = rnd(3); for (let i = 0; i < 48; i++) foam(x + (S() - 0.5) * 110, y + l + (S() - 0.5) * 12, 2 + S() * 3.2, 0.95); splash(x, y + 5, 74, 0.6); ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(190,232,255,0.85)'; ctx.strokeRect(x - 73, y + 1, 146, L + 20); ctx.lineCap = 'round'; for (let q = l + 34; q < L - 20; q += 46) { ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(190,232,255,0.7)'; ctx.beginPath(); ctx.moveTo(x - 26, y + q); ctx.quadraticCurveTo(x, y + q + 22, x + 26, y + q); ctx.stroke(); } }
        else { waterBody(x, y, L - 4, () => 57, true); splash(x, y + 6, 92, 1); const S = rnd(4); for (let i = 0; i < 44; i++) foam(x + (S() - 0.5) * 114, y + L - 5 + (S() - 0.5) * 9, 1.8 + S() * 3, 0.92); }
      } else if (f.state === 'idle') trickle(x, y, 120); else if (f.state === 'flow_w') warnLane(x, y, u, L); else { const e = waterBody(x, y, L - 34, spread, false); frontFoam(x, y + L - 36, (e(1, L - 34) - e(-1, L - 34)) / 2); splash(x, y + 6, 66, 1); }
      ctx.restore();
    }
  };
  function mask(o, lit) {   // C: a stone face over the outlet; its jaw drops with the water
    const j = 4 + 15 * o, st = [[0, '#8d82bd'], [0.5, '#5f5490'], [1, '#332a58']];
    box(-46, -30, 92, 60, vGrad(-30, 30, [[0, '#4a3f74'], [1, '#231c3c']]), 2.4, 3);
    ctx.beginPath(); ctx.moveTo(-34, -26); ctx.quadraticCurveTo(0, -36, 34, -26); ctx.lineTo(38, 2); ctx.lineTo(30, 28); ctx.lineTo(-30, 28); ctx.lineTo(-38, 2); ctx.closePath(); ctx.fillStyle = vGrad(-34, 28, st); ctx.fill(); outline(2.4);
    ctx.beginPath(); ctx.moveTo(-24, 28); ctx.lineTo(-22, 27 - j); ctx.quadraticCurveTo(0, 19 - j * 1.15, 22, 27 - j); ctx.lineTo(24, 28); ctx.closePath(); ctx.fillStyle = '#05040c'; ctx.fill(); outline(2); if (o > 0) { ctx.save(); ctx.clip(); ctx.fillStyle = vGrad(4, 28, [[0, 'rgba(40,96,170,0.5)'], [1, 'rgba(180,226,255,0.95)']]); ctx.fillRect(-26, 0, 52, 30); ctx.restore(); }
    for (const s of [-1, 1]) { poly([[s * 6, -11], [s * 27, -17], [s * 25, -7], [s * 9, -5]], '#0a0818', 1.8); disc(s * 16, -10, 2.6, lit ? '#aee4ff' : '#4d6f9c'); if (lit) add(() => glow(s * 16, -10, 16, '120,205,255', 0.8)); poly([[s * 3, -14], [s * 31, -23], [s * 32, -18], [s * 6, -9]], '#a79bd6', 1.7); line([[s * 28, 2], [s * 24, 12]], [[2, 'rgba(20,14,40,0.6)']]); }
    poly([[-5, -10], [5, -10], [8, 5], [0, 9], [-8, 5]], '#8478b4', 1.8);
  }
  drawSluices = function () {
    if (LK.flow === 'today' || LK.flow === 'B') return slToday();
    if (LK.flow === 'A') { slToday(); for (const f of G.flows.list) if (f.state !== 'idle') { const S = rnd(8 + Math.floor(AT * 10)); for (let i = 0; i < 12; i++) foam(f.x + (S() - 0.5) * 56, FLOOR.y0 - 6 + S() * 8, 2.5 + S() * 4 * (f.state === 'flow_a' ? 1 : 0.6), 0.95); } return; }
    for (const f of G.flows.list) { ctx.save(); ctx.translate(f.x, FLOOR.y0 - 31); mask(OPEN(f), f.state !== 'idle'); ctx.restore(); }
  };

  // ---------------------------------------------------------------- the Cinderworks: the outlets and the steam
  const IRON = [[0, '#8a7a76'], [0.4, '#5a4c4b'], [1, '#2b2223']], COP = [[0, '#e0a679'], [0.35, '#a5663f'], [1, '#4b2819']], heat = v => v.state === 'idle' ? 0.35 : v.state === 'blow_w' ? 0.75 + 0.25 * Math.sin(v.t * 26) : 1;
  const riv = (x, y, r = 2) => { disc(x, y, r, '#c2b0a8'); ctx.lineWidth = 1.2; ctx.strokeStyle = OL; ctx.stroke(); };
  const soot = (w, h) => { for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(6,3,3,0.16)'; ctx.beginPath(); ctx.ellipse(0, 0, w * (1 - i * 0.18), h * (1 - i * 0.18), 0, 0, TAU); ctx.fill(); } };
  const fire = h => vGrad(-20, 20, [[0, `rgba(255,190,90,${h})`], [0.5, `rgba(255,120,40,${h})`], [1, `rgba(190,50,20,${h})`]]);
  const VENT = {
    A: {   // a louvred grate let into the wall
      back(v, h) { soot(58, 34); box(-37, -21, 74, 42, vGrad(-21, 21, IRON), 2.4, 4); box(-29, -14, 58, 28, '#120807', 2, 2); ctx.fillStyle = fire(h); ctx.fillRect(-28, -13, 56, 26); for (let i = 0; i < 4; i++) { const y = -13 + i * 7; poly([[-29, y], [29, y], [27, y + 4.4], [-27, y + 4.4]], i % 2 ? '#4a3d3c' : '#574948', 1.4); } for (const [x, y] of [[-33, -17], [33, -17], [-33, 17], [33, 17]]) riv(x, y); add(() => glow(0, 4, 46, '255,120,50', 0.5 * h)); },
      side(v, h) { ctx.save(); ctx.translate(-8, 0); soot(26, 50); ctx.restore(); box(-20, -36, 25, 72, hGrad(-20, 5, IRON), 2.4, 4); box(-4, -28, 11, 56, '#120807', 2, 2); ctx.fillStyle = `rgba(255,125,45,${h})`; ctx.fillRect(-3, -27, 9, 54); for (let i = 0; i < 6; i++) poly([[-5, -28 + i * 9.6], [9, -25 + i * 9.6], [9, -21.5 + i * 9.6], [-5, -23 + i * 9.6]], '#574948', 1.4); for (const y of [-31, 31]) riv(-13, y); add(() => glow(6, 0, 40, '255,120,50', 0.5 * h)); } },
    B: {   // a furnace hatch with a gauge: the lid swings open, the needle runs into the red
      back(v, h) { const o = v.state === 'idle' ? 0 : v.state === 'blow_w' ? 0.35 : 1; soot(54, 34); disc(0, 0, 25, hGrad(-25, 25, IRON)); outline(2.6); for (let k = 0; k < 8; k++) riv(Math.cos(k * TAU / 8 + 0.4) * 21, Math.sin(k * TAU / 8 + 0.4) * 21, 1.8); disc(0, 0, 16.5, '#120807'); outline(2.2); disc(0, 0, 15, fire(h)); for (let i = 0; i < 5; i++) poly([[-11 + i * 5, 12], [-8.5 + i * 5, 0 - (i % 2) * 5], [-6 + i * 5, 12]], 'rgba(255,225,140,0.8)', 0);
        ctx.save(); ctx.translate(-17, 0); ctx.scale(1 - o * 1.55, 1); ctx.translate(17, 0); disc(0, 0, 16, hGrad(-16, 16, COP)); ctx.lineWidth = 2.2; ctx.strokeStyle = OL; ctx.stroke(); line([[-9, 0], [9, 0]], [[6, OL], [3, '#d9c4b0']]); line([[0, -9], [0, 9]], [[6, OL], [3, '#d9c4b0']]); ctx.restore(); add(() => glow(0, 2, 44, '255,120,50', 0.2 + 0.4 * h * (o + 0.2))); gauge(38, -10, v); },
      side(v, h) { const o = v.state === 'idle' ? 0 : v.state === 'blow_w' ? 0.35 : 1; ctx.save(); ctx.translate(-8, 0); soot(26, 44); ctx.restore(); box(-22, -31, 17, 62, hGrad(-22, -5, IRON), 2.4, 3); for (const y of [-24, 24]) riv(-13, y); box(-6, -22, 14, 44, vGrad(-22, 22, IRON), 2.2, 3); ctx.fillStyle = `rgba(255,125,45,${h * (0.35 + 0.65 * o)})`; ctx.fillRect(5, -17, 4, 34);
        ctx.save(); ctx.translate(9, -20); ctx.rotate(-o * 1.9); box(-1, 0, 7, 40, hGrad(-1, 6, COP), 2, 3); box(5, 15, 4, 10, '#d9c4b0', 1.4, 1); ctx.restore(); disc(8, -21, 3.4, '#8a7a76'); outline(1.6); add(() => glow(8, 0, 38, '255,120,50', 0.2 + 0.4 * h * (o + 0.2))); gauge(-14, -46, v); } },
    C: {   // a wall pipe with a burst seam
      back(v, h) { const q = v.state === 'idle' ? 0 : 1.6; box(-104, -11 - q, 208, 22 + q * 2, vGrad(-12, 12, COP), 2.4, 4); ctx.fillStyle = 'rgba(255,225,190,0.5)'; ctx.fillRect(-100, -7, 200, 2.6); for (const x of [-84, -46, 46, 84]) { box(x - 6, -15, 12, 30, vGrad(-15, 15, IRON), 2, 2); riv(x, -10, 1.7); riv(x, 10, 1.7); } burst(h, 0); },
      side(v, h) { const q = v.state === 'idle' ? 0 : 1.6; ctx.save(); ctx.translate(-13, 0); box(-11 - q, -92, 22 + q * 2, 184, hGrad(-12, 12, COP), 2.4, 4); ctx.fillStyle = 'rgba(255,225,190,0.5)'; ctx.fillRect(-7, -88, 2.6, 176); for (const y of [-76, -42, 42, 76]) { box(-15, y - 6, 30, 12, hGrad(-15, 15, IRON), 2, 2); riv(-10, y, 1.7); riv(10, y, 1.7); } ctx.rotate(-Math.PI / 2); burst(h, 1); ctx.restore(); } },
  };
  function gauge(x, y, v) { const u = v.state === 'idle' ? 0.2 : v.state === 'blow_w' ? mix(0.3, 0.95, clamp(v.t / CONFIG.cinder.vents.warn, 0, 1)) : 1; ctx.save(); ctx.translate(x, y); disc(0, 0, 10, '#2b2223'); outline(1.8); disc(0, 0, 7.6, '#f0e4cf'); ctx.lineWidth = 2.6; ctx.strokeStyle = '#e0402e'; ctx.beginPath(); ctx.arc(0, 0, 5.8, -0.6, 0.6); ctx.stroke(); const a = mix(Math.PI * 1.15, Math.PI * 2.1, u); line([[0, 0], [Math.cos(a) * 6, Math.sin(a) * 6]], [[2, '#1a1010']]); ctx.restore(); }
  function burst(h, sd) { const y = 4; soot(26, 15); ctx.save(); ctx.beginPath(); [[-19, -3], [-10, -7], [-4, -2], [3, -8], [10, -3], [19, -5], [15, 6], [7, 13], [-3, 11], [-12, 13], [-17, 5]].forEach(([px, py], i) => i ? ctx.lineTo(px, py + y) : ctx.moveTo(px, py + y)); ctx.closePath(); ctx.fillStyle = '#120605'; ctx.fill(); outline(2); ctx.save(); ctx.clip(); add(() => glow(0, 8, 20, '255,120,40', h)); ctx.restore(); ctx.restore();
    for (const [a, b, c] of [[[-19, 1], [-11, 6], [-20, 15]], [[-10, 9], [-3, 12], [-9, 21]], [[4, 12], [11, 8], [11, 21]], [[14, 6], [20, 0], [23, 13]]]) poly([a, b, c].map(([px, py]) => [px, py + y - 2]), '#c98f63', 1.8); add(() => glow(0, 6, 34, '255,130,60', 0.55 * h)); }
  let puff = null; function puffs() {   // four cauliflower puffs, lit from above, warm shade below
    if (puff) return puff; puff = [0, 1, 2, 3].map(n => { const c = document.createElement('canvas'), S = rnd(40 + n); c.width = c.height = 128; const g = c.getContext('2d'), B = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + S(), d = i ? 17 + S() * 16 : 0; B.push([64 + Math.cos(a) * d, 64 + Math.sin(a) * d * 0.85, 15 + S() * 11]); }
      for (const [o, rgb, al] of [[7, '116,98,108', 0.75], [0, '226,220,222', 0.85], [-6, '255,252,248', 0.7]]) for (const [x, y, r] of B) { const q = o < 0 ? r * 0.72 : r, k = g.createRadialGradient(x, y + o, q * 0.15, x, y + o, q); k.addColorStop(0, `rgba(${rgb},${al})`); k.addColorStop(0.62, `rgba(${rgb},${al * 0.72})`); k.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = k; g.fillRect(0, 0, 128, 128); } return c; }); return puff;
  }
  function jet(x, y, dx, dy, L, k) {   // k: 0..1 strength
    const S = rnd(17), P = puffs(), a0 = Math.atan2(dy, dx); ctx.save();
    ctx.save(); ctx.translate(x, y); ctx.rotate(a0);   // the hard core at the mouth
    for (const [w0, w1, l, a] of [[13, 30, 0.8, 0.20], [9, 20, 0.62, 0.34], [5, 10, 0.42, 0.75]]) { const g = ctx.createLinearGradient(0, 0, L * l, 0); g.addColorStop(0, `rgba(255,246,236,${a * k})`); g.addColorStop(1, 'rgba(255,246,236,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -w0 / 2); ctx.lineTo(L * l, -w1); ctx.lineTo(L * l, w1); ctx.lineTo(0, w0 / 2); ctx.closePath(); ctx.fill(); } ctx.restore();
    const n = Math.round(L / 10), list = []; for (let i = 0; i < n; i++) { const h = S(), h2 = S(), u = (i / n + AT * 0.9) % 1, w = mix(12, 27, Math.sqrt(u)), s = (h - 0.5) * 2 * w * 0.72; list.push([u, x + dx * L * u - dy * s, y + dy * L * u + dx * s - u * u * 10, mix(13, 30, Math.sqrt(u)) * (0.75 + h2 * 0.5), i % 4, h2]); }
    list.sort((a, b) => b[0] - a[0]); for (const [u, px, py, r, q, h] of list) { ctx.save(); ctx.translate(px, py); ctx.rotate((h - 0.5) * 0.9); ctx.globalAlpha = k * Math.min(1, u * 7) * mix(0.62, 0.16, u * u); ctx.drawImage(P[q], -r, -r, r * 2, r * 2); ctx.restore(); }
    ctx.restore(); add(() => glow(x + dx * 12, y + dy * 12, 34, '255,140,70', 0.5 * k));
  }
  const nzToday = drawVentNozzles, stToday = drawVentSteam;
  drawVentNozzles = function () { if (LK.vent === 'today') return nzToday(); for (const v of G.vents.list) { ctx.save(); if (v.d === 's') { ctx.translate(v.x, v.y - 27); VENT[LK.vent].back(v, heat(v)); } else { ctx.translate(v.x, v.y - 6); ctx.scale(v.d === 'w' ? -1 : 1, 1); VENT[LK.vent].side(v, heat(v)); } ctx.restore(); } };
  drawVentSteam = function () {
    if (LK.vent === 'today') return stToday(); const V = CONFIG.cinder.vents;
    for (const v of G.vents.list) { const [dx, dy] = VENT_DIR[v.d], back = v.d === 's', x = v.x + dx * 12, y = v.y + (back ? -16 : -6), L = V.lane[v.d] + (back ? 30 : 8);
      if (v.state === 'blow_a') jet(x, y, dx, dy, L, 1); else if (v.state === 'blow_w') jet(x, y, dx, dy, 62, 0.5); else { const P = puffs(); for (let i = 0; i < 4; i++) { const u = (i / 4 + AT * 0.35) % 1; ctx.globalAlpha = 0.3 * Math.sin(u * Math.PI); const r = 5 + u * 9; ctx.drawImage(P[i], x + dx * 10 * u - r + Math.sin(i + AT) * 3, y - 4 - u * 26 - r, r * 2, r * 2); } ctx.globalAlpha = 1; } }
  };

  // ---------------------------------------------------------------- the totem: colours per biome
  // A = the biome's own colour, B = the colour that stands out most against its floor, C = violet stays the rule, the body is made of what the biome is made of, D = C's bodies in A's colours
  const TINT = { A: ['150,110,255', '255,140,50', '90,230,130', '255,205,90'], B: ['190,255,110', '130,150,255', '255,110,220', '190,120,255'] };
  const RAG = { A: [['#4a3a86', '#5d4aa6'], ['#8a3a1c', '#a84c22'], ['#2c6a3e', '#38854e'], ['#8a6a20', '#a88430']], B: [['#4f7a24', '#64962e'], ['#3a4496', '#4c58b8'], ['#86296a', '#a63a86'], ['#5a2f5e', '#6e3a70']] };
  const TV = { rgb: '190,120,255', r1: '#5a2f5e', r2: '#6e3a70' }; window.TV = TV; const re = f => (0, eval)('(' + f.toString().replace(/GOAL_RGB/g, 'TV.rgb').replace(/'#5a2f5e'/g, 'TV.r1').replace(/'#6e3a70'/g, 'TV.r2') + ')');
  const gsk = goalSkull, tot = PROFILE_ART.totem, gg = drawGoalGround, tb = drawTotemBolts, gsk2 = re(goalSkull), tot2 = re(tot), gg2 = re(drawGoalGround), tb2 = re(drawTotemBolts);
  goalSkull = function (...a) { if (LK.totem === 'today') return gsk(...a); a[3] = Math.max(0.42, a[3]); return gsk2(...a); }; drawGoalGround = a => (LK.totem === 'today' ? gg : gg2)(a); drawTotemBolts = (...a) => (LK.totem === 'today' ? tb : tb2)(...a);
  const BODY = [null,
    on => {   // Cinderworks: a cast-iron post, chains, a furnace in its belly, skulls of iron
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(5, 2, 36, 11, 0, 0, TAU); ctx.fill(); poly([[-27, 2], [-20, -14], [20, -14], [27, 2]], vGrad(-14, 2, IRON), 2.4); for (const x of [-19, 0, 19]) riv(x, -4);
      box(-9, -128, 18, 116, hGrad(-9, 9, IRON), 2.4, 2); box(-16, -62, 32, 34, hGrad(-16, 16, IRON), 2.4, 5); box(-10, -56, 20, 22, '#160908', 2, 3); ctx.fillStyle = `rgba(${TV.rgb},${0.55 + 0.45 * on})`; ctx.fillRect(-9, -55, 18, 20); for (const x of [-4, 2]) box(x, -56, 2.4, 22, '#4a3d3c', 1, 0); add(() => glow(0, -45, 34, TV.rgb, 0.45 + 0.4 * on));
      box(-30, -84, 60, 8, vGrad(-84, -76, COP), 2.2, 3); for (const k of [-1, 1]) { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(k * 26, -72 + i * 6, 2.4, 3.8, 0, 0, TAU); ctx.lineWidth = 3.6; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#a89a94'; ctx.stroke(); } goalSkull(k * 26, -47, 8.5, on); stem([[k * 9, -132], [k * 19, -132], [k * 27, -138], [k * 29, -149]], () => 4.6, ['#a5663f', '#e0a679', '#4b2819'], 2); box(k * 29 - 7, -157, 14, 7, hGrad(k * 29 - 7, k * 29 + 7, IRON), 2, 2); add(() => glow(k * 29, -159, 14, TV.rgb, 0.7)); } goalSkull(0, -126, 16, on); },
    on => {   // Vault: a living trunk, roots for a foot, antlers of branches, glowing caps
      const pal = ['#5b4229', '#8f6d44', '#33230f']; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(5, 2, 40, 11, 0, 0, TAU); ctx.fill();
      for (const [x, y, k] of [[-36, 2, 1], [35, 3, 1], [-20, 8, 0.8], [22, 9, 0.8]]) stem([[x * 0.1, -26], [x * 0.35, -14], [x * 0.7, y - 5], [x, y]], u => mix(7, 1.4, u) * k, pal, 2); stem([[0, 2], [-3, -30], [4, -62], [-2, -96], [0, -128]], u => mix(12, 7, u), pal, 2.4);
      for (const k of [-1, 1]) { stem([[k * 3, -70], [k * 14, -78], [k * 27, -76]], u => mix(5, 2, u), pal, 2); line([[k * 25, -74], [k * 26, -60]], [[2.4, '#1a120c']]); goalSkull(k * 26, -49, 8.5, on); stem([[k * 6, -130], [k * 20, -138], [k * 27, -154], [k * 24, -166]], u => mix(4.6, 1, u), pal, 2); stem([[k * 20, -139], [k * 32, -144], [k * 38, -154]], u => mix(3, 0.8, u), pal, 1.8); }
      for (const [x, y, r] of [[-9, -36, 6], [9, -54, 5], [-8, -84, 4.6]]) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r * 0.8, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = `rgb(${TV.rgb})`; ctx.fill(); outline(1.7); add(() => glow(x, y, 16, TV.rgb, 0.5)); } for (const [x, y, a] of [[12, -92, 0.3], [-13, -62, 2.8], [30, -146, -0.4], [-28, -148, 3.4]]) leaf(x, y, a, 12, '#3f9160', '#7fd09a'); goalSkull(0, -124, 16, on); },
    on => {   // Court: a broken marble column with gold bands and a black sun behind the skull
      const M = [[0, '#6f6780'], [0.35, '#e9e2ee'], [1, '#6a6078']]; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(5, 2, 36, 11, 0, 0, TAU); ctx.fill(); box(-25, -10, 50, 13, hGrad(-25, 25, M), 2.4, 2); box(-19, -19, 38, 10, hGrad(-19, 19, M), 2.2, 2); box(-13, -106, 26, 88, hGrad(-13, 13, M), 2.4, 1); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(60,48,80,0.5)'; for (const x of [-6.5, 0, 6.5]) { ctx.beginPath(); ctx.moveTo(x, -104); ctx.lineTo(x, -20); ctx.stroke(); }
      for (const y of [-92, -38]) box(-15, y, 30, 7, hGrad(-15, 15, GOAL_GOLD), 2, 2); poly([[-16, -106], [16, -106], [12, -113], [4, -109], [-3, -116], [-10, -110]], hGrad(-16, 16, M), 2.2); ctx.save(); ctx.translate(0, -128); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; poly([[Math.cos(a - 0.13) * 22, Math.sin(a - 0.13) * 22], [Math.cos(a) * (i % 2 ? 31 : 37), Math.sin(a) * (i % 2 ? 31 : 37)], [Math.cos(a + 0.13) * 22, Math.sin(a + 0.13) * 22]], '#d9a53c', 1.6); } disc(0, 0, 23, '#140c22'); outline(2.2); circlePath(ctx, 0, 0, 20); ctx.lineWidth = 2; ctx.strokeStyle = '#ffe08a'; ctx.stroke(); ctx.restore(); for (const k of [-1, 1]) { line([[k * 14, -86], [k * 25, -72]], [[4.6, OL], [2.4, '#ffe08a']]); goalSkull(k * 26, -62, 8.5, on); } goalSkull(0, -126, 15, on); }];
  PROFILE_ART.totem = function (e) {
    if (LK.totem === 'today') return tot.call(this, e); const g = G.goal, on = g ? g.cast : 0;
    if (LK.totem === 'C' || LK.totem === 'D') { if (BODY[G.biome]) return BODY[G.biome](on); } return tot2.call(this, e);
  };
  MK.setTotem = (k, b) => { LK.totem = k; const q = k === 'D' ? 'A' : k, c = TINT[q]; TV.rgb = c ? c[b] : '190,120,255'; const r = c ? RAG[q][b] : ['#5a2f5e', '#6e3a70']; TV.r1 = r[0]; TV.r2 = r[1]; };
})();
