// HD-098 stage 2 kit (2026-12-24): the Cinderworks' own rooms and the steam nozzles, REAL logic (picks of mockup 3: today's blocks but fewer, all four
// arrangements, nozzles only on the walls). Used by the prototype page (proto1.inject.js) and by the bot comparison (tools/botbatch.js with HD_DIST).
// Shape of the code: the court's sunshafts (16p): state per nozzle on G, warning, blow, envDamage for the foes; the area is a lane instead of a circle.
// window.HD098K = { on, vents, mode } before a room is entered: on = the new rooms, vents = the nozzles work, mode = 'turn' (one after another) | 'all'.
(() => {
  const V = CONFIG.cinderVents = { lane: { e: 460, w: 460, s: 300 }, width: 54, off: 22, firstDelay: [2.5, 4.0], idle: [2.6, 3.8], warn: 1.1, blow: 0.6, fade: 0.4, damage: 14, foeDamage: 45 };
  const K = window.HD098K = Object.assign({ on: true, vents: true, mode: 'turn', steam: 'A', force: null }, window.HD098K);
  const LAYOUTS = [
    { id: 1, name: 'Diagonal', c: [[340, 250], [940, 460]], v: [[1240, 250, 'w'], [40, 460, 'e']] },
    { id: 2, name: 'Flanks', c: [[210, 360], [1070, 360]], v: [[545, 64, 's'], [735, 64, 's']] },
    { id: 3, name: 'Center Post', c: [[640, 340]], v: [[40, 230, 'e'], [1240, 490, 'w']] },
    { id: 4, name: 'Four Corners', c: [[230, 210], [1050, 210], [230, 500], [1050, 500]], v: [[545, 64, 's']] },
  ].map(l => ({ ...l, o: l.c.map(([x, y]) => ({ x: x - 42, y: y - 28, w: 84, h: 56 })) }));
  K.LAYOUTS = LAYOUTS;
  const here = () => K.on && biomeDef().id === 'cinder' && G.arena && G.arena.vents;
  const DIR = { e: [1, 0], w: [-1, 0], s: [0, 1] };

  // ------------------------------------------------------------------------------------------------ rooms
  const buildArena0 = buildArena;
  buildArena = function (rng) {
    if (!K.on || biomeDef().id !== 'cinder') return buildArena0(rng);
    let t = rng.pick(LAYOUTS); if (K.force) t = LAYOUTS[K.force - 1];
    const obstacles = t.o.map(r => ({ ...r, glyph: rng.int(0, 3), column: false, fallen: false }));
    return { template: t.name, obstacles, rects: WALL_RECTS.concat(obstacles), vents: t.v };
  };

  // ------------------------------------------------------------------------------------------------ nozzles: logic
  const inLane = (v, x, y, pad) => { const [dx, dy] = DIR[v.d], rx = x - v.x, ry = y - v.y, along = rx * dx + ry * dy, side = Math.abs(rx * dy - ry * dx); return along > V.off - pad && along < V.off + V.lane[v.d] + pad && side < V.width / 2 + pad; };
  const initShafts0 = initShafts, updateShafts0 = updateShafts;
  initShafts = function () {
    initShafts0(); G.vents = null; if (!here() || G.room.kind !== 'combat') return;
    G.vents = { cd: K.vents ? G.rng.range(V.firstDelay[0], V.firstDelay[1]) : Infinity, next: 0, list: G.arena.vents.map(([x, y, d]) => ({ x, y, d, ph: 'idle', t: 9, hit: new Set() })) };
  };
  updateShafts = function (dt) {
    updateShafts0(dt); const N = G.vents; if (!N || !here()) return;
    const active = G.room.kind === 'combat' && (G.room.phase === 'fighting' || G.room.phase === 'intro'), p = G.player, busy = N.list.some(v => v.ph !== 'idle');
    if (active && !busy && (N.cd -= dt) <= 0) {
      for (const v of K.mode === 'all' ? N.list : [N.list[N.next++ % N.list.length]]) { v.ph = 'warn'; v.t = 0; }
      N.cd = G.rng.range(V.idle[0], V.idle[1]); Sfx.play('windup');
    }
    for (const v of N.list) {
      v.t += dt;
      if (v.ph === 'warn') { if (!active) { v.ph = 'idle'; v.t = 9; } else if (v.t >= V.warn) { v.ph = 'blow'; v.t = 0; v.hit.clear(); Sfx.play('hazard'); shake(0.12); } }
      if (v.ph !== 'blow') continue;
      if (!p.dead && !v.hit.has(p) && inLane(v, p.x, p.y, CONFIG.player.hurtRadius)) { G.hurtSrc = 'Steam nozzle'; if (hurtGround(V.damage, p.x - DIR[v.d][0] * 40, p.y - DIR[v.d][1] * 40)) { v.hit.add(p); K.hitsP = (K.hitsP || 0) + 1; } }
      for (const e of G.enemies) if (!e.dead && !e.untargetable && !e.airborne && !v.hit.has(e) && inLane(v, e.x, e.y, e.r * 0.5)) { v.hit.add(e); envDamage(e, V.foeDamage, '#e8ecf4'); K.hitsF = (K.hitsF || 0) + 1; if (e.dead) K.kills = (K.kills || 0) + 1; }
      if (v.t >= V.blow) { v.ph = 'idle'; v.t = 0; }
    }
  };
  // the bot leaves a lane sideways like any other telegraph (same reaction, same misses)
  const think0 = Bot.think;
  Bot.think = function (dt) {
    const s = think0.call(this, dt), p = G.player; if (!G.vents || !here() || !p || p.dead) return s;
    for (const v of G.vents.list) if ((v.ph === 'warn' && v.t >= this.reaction || v.ph === 'blow') && inLane(v, p.x, p.y, 16) && this.sees(v)) {
      const [dx, dy] = DIR[v.d], side = ((p.x - v.x) * dy - (p.y - v.y) * dx) >= 0 ? 1 : -1; s.mx = dy * side; s.my = -dx * side;
      if (v.ph === 'warn' && v.t > V.warn - 0.3 && p.dashCharges > 0 && !p.dash) s.dashAt = G.clock;
    }
    return s;
  };

  // ------------------------------------------------------------------------------------------------ nozzles: drawing (mockup 3's, now moving)
  const box = (x, y, w, h, fill, lw = 1.8, r = 2) => { roundRectPath(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const poly = (pts, fill, lw = 1.8) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const hGrad = (x0, x1, st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const seedOf = o => mulberry32(((o.x * 73856093) ^ (o.y * 19349663) ^ 77) >>> 0);
  const COPPER = [[0, '#6b3d26'], [0.3, '#d09468'], [0.6, '#8a5434'], [1, '#3a2118']], IRON = [[0, '#5d4f4d'], [0.3, '#b3a09a'], [1, '#332a2b']];
  const PUFF = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(228,230,238,1)'); r.addColorStop(0.55, 'rgba(228,230,238,0.55)'); r.addColorStop(1, 'rgba(228,230,238,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })();
  const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  function stream(x, y, dx, dy, len, w0, w1, n, a, speed) {   // puffs running along the lane; one cached sprite, no gradients per frame
    ctx.save(); const a0 = ctx.globalAlpha;
    for (let i = 0; i < n; i++) {
      const run = AT * speed + i / n, u = run % 1, h = hash(i + Math.floor(run) * 31), w = lerp(w0, w1, u), s = (h - 0.5) * w * 1.1, r = w * (0.5 + h * 0.25);
      ctx.globalAlpha = a0 * a * Math.min(1, u * 8) * (1 - u * 0.75); ctx.drawImage(PUFF, x + dx * len * u - dy * s - r, y + dy * len * u + dx * s - r, r * 2, r * 2);
    }
    ctx.restore();
  }
  const NOZ = {
    floor(v) {
      const [dx, dy] = DIR[v.d]; ctx.save(); ctx.transform(dx, dy, -dy, dx, v.x, v.y); const O = V.off, L = V.lane[v.d], W = V.width;
      const g = ctx.createLinearGradient(O, 0, O + L, 0); g.addColorStop(0, 'rgba(210,190,178,0.06)'); g.addColorStop(1, 'rgba(210,190,178,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(O, -9); ctx.lineTo(O + L, -24); ctx.lineTo(O + L, 24); ctx.lineTo(O, 9); ctx.closePath(); ctx.fill();
      if (v.ph === 'warn') {
        const k = clamp(v.t / V.warn, 0, 1);
        ctx.fillStyle = 'rgba(255,45,85,0.17)'; ctx.fillRect(O, -W / 2, L, W); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fillRect(O, -W / 2, L * k, W);
        ctx.strokeStyle = 'rgba(255,60,95,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(O, -W / 2, L, W);
        ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,170,90,0.7)'; for (let cx = O + 34; cx < O + L - 12; cx += 56) { ctx.beginPath(); ctx.moveTo(cx - 6, -11); ctx.lineTo(cx + 5, 0); ctx.lineTo(cx - 6, 11); ctx.stroke(); }
      } else if (v.ph === 'blow') { ctx.strokeStyle = 'rgba(240,240,248,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(O, -W / 2, L, W); }
      ctx.restore();
    },
    stand(v) {
      const { x, y, d, ph } = v, hot = ph === 'idle' ? 0.45 : ph === 'warn' ? 0.6 + 0.4 * Math.sin(v.t * 26) ** 2 : 1; ctx.save();
      if (d === 's') {   // on the back wall, seen from the front
        const cy = y - 24; ctx.translate(x, cy);
        box(-7, -34, 14, 24, hGrad(-7, 7, COPPER), 2); box(-11, -22, 22, 6, hGrad(-11, 11, IRON), 1.8);
        circlePath(ctx, 0, 0, 18); ctx.fillStyle = hGrad(-18, 18, IRON); ctx.fill(); outline(2.2);
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.52; circlePath(ctx, Math.cos(a) * 14.4, Math.sin(a) * 14.4, 1.7); ctx.fillStyle = '#2b2020'; ctx.fill(); }
        circlePath(ctx, 0, 1, 10.5); ctx.fillStyle = '#1a0d0a'; ctx.fill(); outline(2); circlePath(ctx, 0, 2, 7.5); ctx.fillStyle = `rgba(255,110,40,${hot * 0.75})`; ctx.fill(); add(() => glow(0, 2, 22, '255,120,50', 0.35 * hot));
      } else {   // on a side wall, seen from the side
        const s = d === 'w' ? -1 : 1; ctx.translate(x, y - 6); ctx.scale(s, 1);
        ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; for (const [w, c] of [[15, COLORS.outline], [11, '#8a5434'], [3, 'rgba(255,205,160,0.45)']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-20, -84); ctx.lineTo(-20, -14); ctx.quadraticCurveTo(-20, 0, -6, 0); ctx.lineTo(0, 0); ctx.stroke(); }
        for (const yy of [-78, -40]) box(-29, yy - 3, 18, 6, hGrad(-29, -11, IRON), 1.6);
        box(-6, -18, 8, 36, vGrad(-18, 18, IRON), 2); for (const yy of [-13, 13]) { circlePath(ctx, -2, yy, 1.7); ctx.fillStyle = '#2b2020'; ctx.fill(); }
        box(2, -9, 13, 18, vGrad(-9, 9, COPPER), 2); box(14, -13, 8, 26, vGrad(-13, 13, IRON), 2);
        ctx.fillStyle = `rgba(255,120,50,${hot * 0.9})`; ctx.fillRect(20, -8, 2.4, 16); add(() => glow(23, 0, 18, '255,120,50', 0.4 * hot));
      }
      ctx.restore();
    },
    over(v) {
      const { x, y, d, ph, t } = v, [dx, dy] = DIR[d], oy = d === 's' ? -14 : -6, x0 = x + dx * 23, y0 = y + dy * 4 + oy, dense = K.steam === 'B' ? 0.72 : 0.4;
      if (ph === 'warn') stream(x0, y0, dx, dy, 60, 10, 22, 8, 0.28, 1.6);
      else if (ph === 'blow') stream(x0, y0, dx, dy, V.lane[d] * Math.min(1, 0.35 + t * 6) + (d === 's' ? 30 : 0), 24, 56, Math.round(V.lane[d] / 9), dense, 2.4);
      else if (t < V.fade) { ctx.save(); ctx.globalAlpha *= 1 - t / V.fade; stream(x0, y0, dx, dy, V.lane[d], 30, 66, Math.round(V.lane[d] / 11), dense, 1.2); ctx.restore(); }
      else stream(x0, y0, dx * 0.6, dy * 0.6 - 0.4, 18, 5, 9, 3, 0.14, 0.7);
    },
  };
  const O = { pools: drawShaftPools, beams: drawShaftBeams, entities: drawEntities, ash: drawAshDrifts, basalt: drawBasaltFloor }, S0 = { get neu() { return !!here(); } }, POOLS0 = BIOME_LOOK.cinder.pools;
  const basaltNoGrates = (0, eval)('(' + drawBasaltFloor.toString().replace('for (let i = 0; i < 2; i++) {', 'for (let i = 0; i < 0; i++) {') + ')');   // the two decorative grates go when real ones exist
  drawBasaltFloor = function (g, R, Lk) { return (S0.neu ? basaltNoGrates : O.basalt)(g, R, Lk); };
  drawAshDrifts = function (g, R) {   // the Cinderworks without glowing magma: cooled seams and soot, no light
    if (biomeDef().id !== 'cinder') return O.ash(g, R);
    const F = FLOOR; g.save(); g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 6; i++) { let x = F.x0 + 60 + R() * (F.x1 - F.x0 - 120), y = F.y0 + 50 + R() * (F.y1 - F.y0 - 100), a = R() * TAU; const pts = [[x, y]]; for (let k = 0; k < 9; k++) { a += (R() - 0.5) * 1.1; x += Math.cos(a) * (14 + R() * 16); y += Math.sin(a) * (10 + R() * 12); pts.push([x, y]); } for (const [w, c] of [[6, 'rgba(0,0,0,0.4)'], [2, 'rgba(120,52,28,0.5)']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(([p, q], j) => j ? g.lineTo(p, q) : g.moveTo(p, q)); g.stroke(); } }
    g.restore();
  };
  const static0 = drawStaticLayer;
  drawStaticLayer = function () { BIOME_LOOK.cinder.pools = here() ? 'ash' : POOLS0; return static0.apply(this, arguments); };
  drawShaftPools = function () { O.pools(); if (here() && G.vents) for (const v of G.vents.list) NOZ.floor(v); };
  drawEntities = function (alpha) { if (here() && G.vents) for (const v of G.vents.list) NOZ.stand(v); O.entities(alpha); };
  drawShaftBeams = function () { O.beams(); if (here() && G.vents) for (const v of G.vents.list) NOZ.over(v); };
})();
