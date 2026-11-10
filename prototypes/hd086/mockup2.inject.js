// HD-086 stage 1, round 2 (2026-11-10): MOCKUP of the Occultist's look per variant, STILL FRAMES ONLY.
// python prototypes/game-proto.py prototypes/hd086/mockup2.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.88; sizes 1:1)
// Round 1 (mockup1.inject.js), Maciej 2026-11-10: Staff B (Spires), Binder A (Horns), sign C (class rune); none of Glyphs' options: Glyphs keeps today's
// tall cowl. Picks were "the best of three", not a hit: the spires read as a crown / horns (and Binder has the horns), the Binder chain gets lost.
// Round 2: Staff keeps round 1's round hood, studded mantle and knee robe; the iron and the spark move off the top of the head (A a mast on the back,
// B fins on the back, C floating shards). Binder keeps the horns and tatters; the chain moves to the back and out of the outline (the front of the torso
// is under the weapon): A heavier, B over the shoulder, C glowing. Column "R1" = the round 1 pick, the default while a topic is unpicked.
// Same method as round 1: LOOKS entries built from drawLookProfile's own hooks, the rig's OCC_POSE pinned, today's weapons and hands (HD-074 later).
// Layout: prototypes/README.md (HD-061): the list first, one topic per tab, one frame at 3x + the same at 1:1, the grid (V), effects (F), "pokaż →", copy (C).
(() => {
  variantOpen = () => true;
  Sfx.play = () => {};
  const VARS = ['staff', 'glyphs', 'summoner'], VNAME = { staff: 'Staff', glyphs: 'Glyphs', summoner: 'Binder' };
  const BASE_LOOKS = { staff: LOOKS.staff, glyphs: LOOKS.glyphs, summoner: LOOKS.summoner };

  // ----------------------------------------------------------------------------------------------------------------- drawing helpers (body units: r = 14, +x forward)
  const OL = () => COLORS.outline;
  const IRON = ['#c3c9de', '#6c7592', '#262b40'];
  const S = (r, a) => a.map(([x, y]) => [x * r, y * r]);
  function fillPts(pts, fill, lw = 1.2, smooth = false) { if (smooth) smoothShape(ctx, pts); else lookPoly(pts); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); }
  function strokeLine(path, w, col) { path(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OL(); ctx.lineWidth = w + 2; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
  function glint(x, y, R, a) { lookAdd(() => glow(x, y, R, LOOK_RUNE, a)); }
  function sparkArc(x0, y0, x1, y1, a) {   // a jagged violet arc between two points
    glow((x0 + x1) / 2, (y0 + y1) / 2, 6, LOOK_RUNE, a * 0.7);
    ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.lineTo(lerp(x0, x1, 0.35) - 1.2, lerp(y0, y1, 0.35) - 1.2); ctx.lineTo(lerp(x0, x1, 0.65) + 1.2, lerp(y0, y1, 0.65) + 1.0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  function chain(pts, link = 2.8, glowA = 0) {   // links along a polyline: an oval, then an edge-on link; thicker strokes on bigger links; glowA > 0 = violet light
    let k = 0; const at = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.max(1, Math.round(L / link));
      for (let j = 0; j < n; j++, k++) {
        const u = (j + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; at.push([x, y]);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        if (k % 2 === 0) { ctx.beginPath(); ctx.ellipse(0, 0, link * 0.62, link * 0.42, 0, 0, TAU); ctx.lineWidth = link * 0.95; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = link * 0.45; ctx.strokeStyle = glowA ? '#e6dcff' : IRON[0]; ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(-link * 0.6, 0); ctx.lineTo(link * 0.6, 0); ctx.lineCap = 'round'; ctx.lineWidth = link; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = link * 0.48; ctx.strokeStyle = glowA ? '#b9a2ff' : '#9aa3bf'; ctx.stroke(); }
        ctx.restore();
      }
    }
    if (glowA) lookAdd(() => at.forEach(([x, y], i) => { if (i % 2 === 0) glow(x, y, 5, LOOK_RUNE, glowA); }));
  }
  function shackle(x, y, R, glowA = 0) {   // an open iron cuff
    ctx.beginPath(); ctx.arc(x, y, R, -0.3, Math.PI * 1.3); ctx.lineCap = 'round'; ctx.lineWidth = R * 0.95 + 1.6; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.lineWidth = R * 0.5; ctx.strokeStyle = glowA ? '#e6dcff' : IRON[0]; ctx.stroke();
    if (glowA) lookAdd(() => glow(x, y + R * 0.4, R * 2.6, LOOK_RUNE, glowA * 1.3));
  }
  const hoodDefault = E => { const { r, sway } = E; return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]]; };
  const cloakKnee = E => { const { r, trail, hw } = E; return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hw(0)], [r * 0.12, r * 0.74 + hw(1)], [-r * 0.16, r * 0.62 + hw(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hw(3)], [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]]; };

  // ----------------------------------------------------------------------------------------------------------------- round 1 picks (copied from mockup1.inject.js)
  function staffMantle(E, P) {   // round 1's studded shoulder mantle
    const { r, trail } = E;
    fillPts(S(r, [[-0.02, -0.66], [0.4, -0.5], [0.56, -0.12], [0.3, -0.04], [-0.1, -0.02], [-0.5, 0.02], [-0.8 - trail * 0.02, -0.02], [-0.62, -0.42], [-0.34, -0.6]]), lookGrad(0, -r * 0.6, 0, 0, [P.cloak[1], P.cloak[2], P.cloak[3]]), 1.6, true);
    fillPts(S(r, [[0.0, -0.66], [0.36, -0.52], [0.46, -0.3], [0.1, -0.24], [-0.36, -0.26], [-0.62, -0.3], [-0.5, -0.52], [-0.28, -0.64]]), lookGrad(0, -r * 0.66, 0, -r * 0.24, [P.hood[1], P.hood[2]]), 1.3, true);
    for (const [x, y] of [[0.36, -0.12], [0.02, -0.06], [-0.4, -0.04]]) { circlePath(ctx, x * r, y * r, 1.2); ctx.fillStyle = IRON[0]; ctx.fill(); outline(0.8); }
  }
  const STAFF_BODY = { tatters: 2, cloak: cloakKnee, hood: hoodDefault, overCloak: staffMantle };
  const STAFF_R1 = {   // Spires: three iron spires behind the head with a spark between the tips
    ...STAFF_BODY,
    overCloak2(E) {
      const { r, sway } = E;
      for (const [bx, by, tx, ty, w] of [[-0.46, -1.0, -0.86, -1.82, 3.4], [-0.2, -1.14, -0.34, -2.12, 3.8], [0.08, -1.16, 0.12, -1.8, 3.2]]) {
        const X = tx * r - sway * 0.6, Y = ty * r;
        fillPts([[bx * r - w / 2, by * r + 2], [X, Y], [bx * r + w / 2, by * r + 2]], lookGrad(bx * r - w, 0, bx * r + w, 0, IRON), 1.1);
      }
    },
    overHood(E) {
      const { r, sway, t } = E, tips = [[-0.86, -1.82], [-0.34, -2.12], [0.12, -1.8]].map(([x, y]) => [x * r - sway * 0.6, y * r]);
      lookAdd(() => { for (let i = 0; i < 2; i++) sparkArc(...tips[i], ...tips[i + 1], 0.45 + 0.25 * Math.sin(t * 7 + i * 2)); });
    },
  };
  function horn(r, dx, dy, col, s = 1) {
    ctx.save(); ctx.translate(dx, dy); ctx.scale(s, s);
    fillPts(S(r, [[0.06, -1.14], [-0.16, -1.36], [-0.46, -1.6], [-0.86, -1.62], [-1.06, -1.44], [-0.86, -1.5], [-0.52, -1.42], [-0.26, -1.22], [-0.12, -1.06]]), col, 1.1, true);
    ctx.strokeStyle = 'rgba(90,78,58,0.85)'; ctx.lineWidth = 0.7;
    for (const [x, y] of [[-0.16, -1.24], [-0.36, -1.42], [-0.6, -1.54]]) { ctx.beginPath(); ctx.moveTo(x * r, y * r - 2); ctx.lineTo(x * r + 1.2, y * r + 1.4); ctx.stroke(); }
    ctx.restore();
  }
  const BIN_BODY = {   // the horns and the ragged tatters (round 1's A without its chain)
    tatters: 5, cloak: cloakKnee, hood: hoodDefault,
    overCloak2(E, P) { horn(E.r, -2.2 - E.sway * 0.3, 1.2, P.acc[2]); },
    overHood(E, P) { horn(E.r, -E.sway * 0.3, 0, lookGrad(0, -E.r * 1.6, 0, -E.r * 1.1, [P.acc[0], P.acc[1]])); },
  };
  const BIN_R1 = {   // Horns: a thin waist chain at the front with a short hanging shackle
    ...BIN_BODY,
    overCloak(E) {
      const { r, t, trail } = E, sw = Math.sin(t * 3) * 1.2 - trail * 0.3;
      chain(S(r, [[-0.62, 0.12], [-0.2, 0.2], [0.2, 0.18], [0.44, 0.1]]));
      chain([[r * 0.16, r * 0.2], [r * 0.12 + sw * 0.5, r * 0.44], [r * 0.08 + sw, r * 0.64]]);
      ctx.beginPath(); ctx.arc(r * 0.08 + sw, r * 0.64 + 3, 2.8, -0.3, Math.PI * 1.3); ctx.lineWidth = 3; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = 1.6; ctx.strokeStyle = IRON[0]; ctx.stroke();
    },
  };

  // ----------------------------------------------------------------------------------------------------------------- round 2 options
  // STAFF: the iron and the spark move off the top of the head, so the head stays a round hood (no crown, no horns next to Binder's)
  const STAFF_A = {   // Mast: one iron rod strapped across the back, rising behind the head, an iron cage at its top holding the spark
    ...STAFF_BODY,
    back(E) {
      const { r, sway, t } = E, bx = -0.3 * r, by = 0.24 * r, tx = -0.98 * r - sway * 0.5, ty = -2.0 * r;
      strokeLine(() => { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); }, 2.2, IRON[1]);
      const cx = tx - 0.5, cy = ty - 3.6;   // a small dark iron cage (two bars and a crossbar), the violet spark inside
      strokeLine(() => { ctx.beginPath(); ctx.moveTo(tx - 3, ty + 0.3); ctx.lineTo(tx + 2.8, ty - 0.3); ctx.moveTo(tx - 2.8, ty + 0.2); ctx.quadraticCurveTo(cx - 4, cy - 1, cx, cy - 4.2); ctx.moveTo(tx + 2.6, ty - 0.2); ctx.quadraticCurveTo(cx + 3.8, cy - 1.4, cx, cy - 4.2); }, 0.9, IRON[1]);
      const a = 0.7 + 0.2 * Math.sin(t * 6);
      lookAdd(() => { glow(cx, cy, 9, LOOK_RUNE, a); glow(cx, cy, 2.4, '236,222,255', a * 0.8); });
    },
  };
  const STAFF_B = {   // Back fins: three iron spires fanning back from the shoulder blades (lower than the hood), a spark jumping between the tips
    ...STAFF_BODY,
    back(E) {
      const { r, sway, t, trail } = E, sw = sway * 0.4 + trail * 0.05;
      const fins = [[-0.38, -0.62, -1.28, -1.0, 3.6], [-0.5, -0.4, -1.52, -0.62, 3.4], [-0.58, -0.14, -1.48, -0.22, 3.0]];
      const tips = fins.map(([bx, by, tx, ty]) => [tx * r - sw, ty * r]);
      fins.forEach(([bx, by, tx, ty, w], i) => { const [X, Y] = tips[i]; fillPts([[bx * r, by * r - w / 2], [X, Y], [bx * r, by * r + w / 2]], lookGrad(0, by * r - w, 0, by * r + w, IRON), 1.1); });
      lookAdd(() => { for (let i = 0; i < 2; i++) sparkArc(...tips[i], ...tips[i + 1], 0.5 + 0.25 * Math.sin(t * 7 + i * 2)); });
    },
  };
  const STAFF_C = {   // Shards: three iron shards floating in an arc behind the head and the back, bobbing, a spark chaining them
    ...STAFF_BODY,
    back(E) {
      const { r, sway, t } = E;
      const sh = [[-1.0, -1.58, -0.5], [-1.42, -1.12, -1.0], [-1.32, -0.62, -1.45]].map(([x, y, a], i) => [x * r - sway * 0.6, y * r + Math.sin(t * 2.2 + i * 1.9) * 1.2, a]);
      lookAdd(() => { sh.forEach(([x, y]) => glow(x, y, 6, LOOK_RUNE, 0.4)); for (let i = 0; i < 2; i++) sparkArc(sh[i][0], sh[i][1], sh[i + 1][0], sh[i + 1][1], 0.22 + 0.12 * Math.sin(t * 7 + i * 2)); });
      sh.forEach(([x, y, a]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); fillPts([[0, -6.4], [2.5, -0.8], [0, 5.2], [-2.5, -0.8]], lookGrad(-2.5, 0, 2.5, 0, IRON), 1.3); ctx.restore(); });   // the shards over their light
    },
  };
  // BINDER: the horns stay; the chain moves to the back and out of the outline (the front of the torso is under the skull staff and the arm)
  const BIN_A = {   // Heavy chain: thick links round the waist, a long end hanging from the back hip below the hem, a big shackle
    ...BIN_BODY,
    overCloak(E) {
      const { r, t, trail } = E, sw = Math.sin(t * 3) * 1.4 - trail * 0.5;
      chain(S(r, [[-0.66, 0.06], [-0.26, 0.16], [0.16, 0.16], [0.46, 0.06]]), 3.8);
      chain([[-r * 0.5, r * 0.12], [-r * 0.56 + sw * 0.4, r * 0.46], [-r * 0.62 + sw, r * 0.8]], 3.8);
      shackle(-r * 0.62 + sw, r * 0.8 + 3.6, 3.1);
    },
  };
  const BIN_B = {   // Over the shoulder: a heavy chain from the front shoulder across the back to the hip, its end trailing behind with the shackle
    ...BIN_BODY,
    overCloak(E) {
      const { r, t, trail } = E, sw = Math.sin(t * 2.6) * 1.4 - trail * 0.6;
      chain(S(r, [[0.3, -0.52], [-0.06, -0.38], [-0.4, -0.1], [-0.62, 0.22]]), 3.6);
      chain([[-r * 0.62, r * 0.22], [-r * 0.88 + sw * 0.5, r * 0.5], [-r * 1.06 + sw, r * 0.8]], 3.6);
      shackle(-r * 1.06 + sw - 1.5, r * 0.8 + 3.4, 3.1);
    },
  };
  const BIN_C = {   // Glowing chain: round 1's waist chain at the back hip, the links lit violet (the binding spell), a glowing shackle
    ...BIN_BODY,
    overCloak(E) {
      const { r, t, trail } = E, sw = Math.sin(t * 3) * 1.4 - trail * 0.5, a = 0.5 + 0.15 * Math.sin(t * 4);
      chain(S(r, [[-0.66, 0.08], [-0.26, 0.17], [0.16, 0.16], [0.46, 0.06]]), 3.2, a);
      chain([[-r * 0.48, r * 0.13], [-r * 0.54 + sw * 0.4, r * 0.46], [-r * 0.6 + sw, r * 0.8]], 3.2, a);
      shackle(-r * 0.6 + sw, r * 0.8 + 3.4, 2.9, a);
    },
  };
  const OPT_LOOK = { staff: { R: STAFF_R1, A: STAFF_A, B: STAFF_B, C: STAFF_C }, summoner: { R: BIN_R1, A: BIN_A, B: BIN_B, C: BIN_C } };
  function applyLooks(sel) { for (const v of VARS) { const o = sel[v]; LOOKS[v] = !o || o === 'T' || !OPT_LOOK[v] ? BASE_LOOKS[v] : { cls: 'magic', ...OPT_LOOK[v][o] }; } }

  // ----------------------------------------------------------------------------------------------------------------- state
  const PICK = { staff: null, summoner: null };
  const DEF = { staff: 'R', summoner: 'R' };   // an unpicked topic shows round 1's pick elsewhere ("zastępczo")
  const eff = k => PICK[k] || DEF[k];
  const ST = { page: 'decide', view: 'cmp', pose: 0, ang: 2, fx: false, crowdToday: false, focus: null, err: '', copied: 0, copyText: '' };

  // ----------------------------------------------------------------------------------------------------------------- frames
  function base(w, v) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false); Input.clear && Input.clear();
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; return p;
  }
  const ANGLES = [-90, -40, 20, 75, 160], ANG_NAME = { '-90': 'w górę', '-40': 'góra-przód', '20': 'przód', '75': 'w dół', '160': 'w lewo' };
  const POSES = ['rest', 'fire', 'spec', 'run'], POSE_NAME = { rest: 'spoczynek', fire: 'strzał (seria)', spec: 'Special', run: 'bieg' };
  let ANG = 20, POSE = 'rest';
  function aimAt(deg, n = 12) {
    ANG = deg; const a = deg * Math.PI / 180;
    for (let i = 0; i < n; i++) { Input.down.clear(); Input.mouseX = G.player.x + Math.cos(a) * 240; Input.mouseY = G.player.y + Math.sin(a) * 240; HD.step(1); const p = G.player; p.x = p.px = 640; p.y = p.py = 400; }
  }
  function settle() {   // pin the rig's pose state (fire / cast = 1; Glyphs' scroll fully out) and the run speed
    const p = G.player, v = G.variant || 'staff'; p.hurtT = 0; p.invulnT = 0;
    const fwd = Math.cos(p.aim) >= 0 ? 1 : -1; p.vx = POSE === 'run' ? CONFIG.player.speed * fwd : 0; p.vy = 0;
    if (p.staff) { p.staff.flash = 0; p.staff.n = 0; p.staff.castT = 0; }
    if (G.weapon === 'staff') OCC_POSE.set(p, { clk: G.clock, fire: POSE === 'fire' ? 1 : 0, cast: POSE === 'spec' ? 1 : 0, prevCastT: 0,
      scroll0: POSE === 'spec' && v === 'glyphs' ? G.clock - 0.36 : -1e9, ally: null, ally0: -1e9 });
    G.particles.length = 0; G.texts.length = 0;
  }
  function fxMark() {   // F: the muzzle flash and one bolt along the aim (fire), a burst at the focus (Special)
    const p = G.player, m = PLAYER_MUZZLE, x = p.x + m.x, y = p.y + m.y, a = p.aim;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (POSE === 'fire') {
      glow(x, y, 12, '215,180,255', 0.8);
      const bx = x + Math.cos(a) * 24, by = y + Math.sin(a) * 24, tg = ctx.createLinearGradient(bx, by, bx - Math.cos(a) * 18, by - Math.sin(a) * 18);
      tg.addColorStop(0, 'rgba(215,180,255,0.9)'); tg.addColorStop(1, 'rgba(150,100,255,0)'); ctx.strokeStyle = tg; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - Math.cos(a) * 18, by - Math.sin(a) * 18); ctx.stroke(); glow(bx, by, 8, '235,215,255', 0.9);
    } else if (POSE === 'spec') glow(x, y, 20, '215,180,255', 0.7);
    ctx.restore();
  }
  const CW = 96, CH = 96, BELOW = 24, BIG = 3, OPTS = ['R', 'A', 'B', 'C'];
  function grab(win, zoom, draw) {
    const Sx = View.scale * View.dpr * zoom, cv = canvas;
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
      ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
      draw(); ctx.restore();
    } catch (e) { canvas.width = canvas.width; throw e; }
    const o = document.createElement('canvas'); o.width = Math.round(win.w * Sx); o.height = Math.round(win.h * Sx);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }
  const figWin = (w = CW) => { const p = G.player, back = Math.cos(ANG * Math.PI / 180) < 0; return { x0: p.x - w / 2 + (back ? -12 : 12) * w / CW, y0: p.y - (CH - BELOW), w, h: CH }; };
  const world = () => { ctx.fillStyle = COLORS.stone; ctx.fillRect(-1e4, -1e4, 2e4, 2e4); settle(); PLAYER_MUZZLE.at = -1e9; drawWorld(1); if (ST.fx && PLAYER_MUZZLE.at > -1e9) fxMark(); };
  const selOf = (v, o) => ({ staff: eff('staff'), summoner: eff('summoner'), [v]: o });
  function shootLook(v, zoom) { const out = {}; for (const o of OPTS) { applyLooks(selOf(v, o)); out[o] = grab(figWin(), zoom, world); } applyLooks({}); return out; }
  function withScene(f) { const savedAT = AT; AT = 1.7; try { return f(); } finally { applyLooks({}); POSE = 'rest'; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; } }
  const stateKey = () => JSON.stringify([PICK, ST.fx, ST.crowdToday]);
  const CACHE = {};
  function cached(key, f) { if (CACHE[key]) return CACHE[key]; for (const k of Object.keys(CACHE)) if (k[0] === key[0]) delete CACHE[k]; return (CACHE[key] = f()); }
  const gridOf = v => cached('g' + v + stateKey(), () => withScene(() => { base('staff', v === 'staff' ? null : v); return ANGLES.map(a => { aimAt(a); return POSES.map(ps => { POSE = ps; return shootLook(v, 1); }); }); }));
  const bigOf = v => cached('b' + v + ST.ang + ST.pose + stateKey(), () => withScene(() => { base('staff', v === 'staff' ? null : v); aimAt(ANGLES[ST.ang]); POSE = POSES[ST.pose]; return shootLook(v, BIG); }));
  const CRW = 300, CRH = 168;
  function lineupOf() {   // the three variants at rest, today and picked (2x + 1:1), and in a crowd of 7 Husks at 1:1
    return cached('l' + stateKey(), () => withScene(() => {
      const res = {};
      for (const v of VARS) {
        const p = base('staff', v === 'staff' ? null : v); aimAt(20); POSE = 'rest'; res[v] = {};
        for (const o of ['T', 'P']) { applyLooks(o === 'T' ? {} : selOf(v, eff(v))); res[v][o] = { z: grab(figWin(), 2, world), one: grab(figWin(), 1, world) }; }
        for (let i = 0; i < 7; i++) HD.spawn('husk');
        aimAt(20, 60);
        G.enemies.forEach((e, i) => { const a = -2.7 + i * 0.92, d = 46 + (i % 3) * 26; e.x = e.px = p.x + Math.cos(a) * d * 1.5 + 18; e.y = e.py = p.y + Math.sin(a) * d * 0.75; e.state = 'chase'; e.cd = 9; e.t = 0; });
        aimAt(20, 6);
        applyLooks(ST.crowdToday ? {} : selOf(v, eff(v)));
        res[v].crowd = grab({ x0: p.x - CRW / 2 + 16, y0: p.y - CRH / 2 - 14, w: CRW, h: CRH }, 1, world);
      }
      return res;
    }));
  }
  let pending = null;
  function need(key, f) { if (pending === key) return; pending = key; ST.err = ''; setTimeout(() => { try { f(); } catch (e) { ST.err = String(e && e.message || e); console.error(e); } pending = null; }, 30); }

  // ----------------------------------------------------------------------------------------------------------------- topics
  const TOPICS = [
    { id: 'staff', v: 'staff', tab: 'Staff', title: 'Staff: żelazo i iskra schodzą z czubka głowy', pose: 0, opts: {
        R: ['Iglice (runda 1)', 'trzy iglice nad głową z iskrą; Twoja uwaga: czytają się jak korona / rogi'],
        A: ['Maszt', 'jeden żelazny pręt przez plecy, wystaje za głową; na szczycie żelazna klatka z iskrą'],
        B: ['Płetwy', 'trzy iglice wyrastają z łopatek do tyłu, niżej niż kaptur; iskra skacze między czubkami'],
        C: ['Odłamki', 'trzy żelazne odłamki unoszą się łukiem za głową i plecami, połączone iskrą'] },
      note: 'Wszystkie opcje: okrągły kaptur, nabijany naramiennik i szata do kolan z rundy 1 (tych nie kwestionowałeś). Zmienia się tylko żelazo z iskrą: z głowy na plecy, żeby nie powtarzać rogów Bindera.',
      look: 'czy w 1:1 sylwetka nie czyta się jak korona ani rogi, i czy żelazo za plecami nie myli się z drugą bronią (A) albo kolcami potwora (B)' },
    { id: 'summoner', v: 'summoner', tab: 'Binder', title: 'Binder: łańcuch na plecach i poza obrysem', pose: 0, opts: {
        R: ['Rogi (runda 1)', 'cienki łańcuch w pasie z przodu i krótkie kajdany; Twoja uwaga: łańcuch ginie'],
        A: ['Ciężki łańcuch', 'grube ogniwa w pasie, długi koniec zwisa z tylnego biodra poniżej szaty, duże kajdany'],
        B: ['Przez ramię', 'ciężki łańcuch od przedniego ramienia ukośnie przez plecy do biodra, koniec z kajdanami wlecze się za postacią'],
        C: ['Świecący łańcuch', 'układ jak A, ogniwa cieńsze, ale świecą fioletem (zaklęcie wiązania), świecące kajdany'] },
      note: 'Rogi i strzępy z rundy 1 bez zmian. Przód tułowia zasłania czaszka i ręka, dlatego łańcuch rundy 1 ginął; tu wisi z tyłu i schodzi poniżej szaty. A i C sprawdzają, co bardziej pomaga: grubość czy światło.',
      look: 'czy łańcuch widać w 1:1 i w tłumie; czy świecenie (C) nie myli się z pociskiem albo efektem' },
  ];
  const topic = id => TOPICS.find(q => q.id === id);

  // ----------------------------------------------------------------------------------------------------------------- page
  const HIT = [];
  const btn = (id, label, x, y, w, h, on, size = 13, key = '') => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? 'rgba(255,224,138,0.22)' : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (key) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, 16, h - 6); text(key, x + 11, y + h / 2 + 4, 10.5, '#c9d3e6', 'center', '800'); }
    fitText(label, x + (key ? 10 : 0) + w / 2, y + h / 2 + size * 0.36, w - 8 - (key ? 20 : 0), size, on ? '#ffe08a' : '#dfe6f2', 'center', '800');
  };
  function wrapText(str, x, y, maxW, size, color, lh, weight = '600', maxLines = 99) {
    ctx.font = `${weight} ${size}px ${FONT_UI}`; const words = str.split(' '); let line = '', n = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { if (n < maxLines) text(line, x, y + n * lh, size, color, 'left', weight); n++; line = w; ctx.font = `${weight} ${size}px ${FONT_UI}`; } else line = t; }
    if (line) { if (n < maxLines) text(line, x, y + n * lh, size, color, 'left', weight); n++; } return n;
  }
  const NAMES = { staff: 'Staff', summoner: 'Binder' };
  const KEY = { R: '0', A: '1', B: '2', C: '3' }, OLAB = o => o === 'R' ? 'R1' : o;
  const copyLine = () => 'HD-086 makieta 2: ' + TOPICS.map(T => NAMES[T.id] + ' ' + (PICK[T.id] ? (PICK[T.id] === 'R' ? 'zostaje runda 1' : PICK[T.id] + ' (' + T.opts[PICK[T.id]][0] + ')') : '—')).join(', ');
  function copyPicks() {
    const s = copyLine(); ST.copyText = s; ST.copied = 4;
    const fallback = () => {
      let ta = document.getElementById('hd086copy');
      if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd086copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); }
      ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {}
      setTimeout(() => { ta.style.display = 'none'; }, 6000);
    };
    try { navigator.clipboard.writeText(s).catch(fallback); } catch (e) { fallback(); }
  }
  function pickBar() {
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 674, 1280, 46);
    let x = 24;
    for (const k of Object.keys(DEF)) {
      const T = topic(k), s = NAMES[k] + ': ' + (PICK[k] ? OLAB(PICK[k]) + ' ' + T.opts[PICK[k]][0] + ' ✓' : 'R1 ' + T.opts.R[0] + ' (zastępczo)');
      ctx.font = `800 10.5px ${FONT_UI}`; const w = ctx.measureText(s).width;
      text(s, x, 690, 10.5, PICK[k] ? '#ffe08a' : '#9fb0cc', 'left', '800'); x += w + 16;
    }
    text('Glyphs: dziś (zostaje)   ·   znak w hubie: C Runa klasy ✓ (runda 1)', x, 690, 10.5, '#7f8ca6', 'left', '800');
    btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybory', 1110, 678, 146, 22, ST.copied > 0, 12, 'C');
    fitText('0 = zostaje runda 1 · 1 / 2 / 3 = A / B / C   ·   Q W E R = poza   ·   ← → = kąt   ·   V = siatka / porównanie   ·   F = efekty   ·   Tab = następny temat   ·   Esc = lista   ·   C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
  }
  function optHead(T, o, x, y, w) {
    const on = PICK[T.id] === o, [name, desc] = T.opts[o];
    btn('pick|' + T.id + '|' + o, (o === 'R' ? 'R1' : o) + ' · ' + name + (on ? '  ✓' : ''), x, y, w, 22, on, 12.5, KEY[o]);
    wrapText(desc, x + 2, y + 36, w - 4, 10.5, o === 'R' ? '#7f8ca6' : '#9fb0cc', 12, '600', 3);
  }
  const pend = (k, f) => { need(k, f); text(ST.err ? 'Błąd: ' + ST.err : 'Renderowanie klatek z gry…', 24, 240, 18, ST.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); };
  function topicHead(T) {
    text(T.title, 24, 66, 18, '#ffffff', 'left', '800');
    fitText(T.note, 24, 86, 1232, 11.5, '#c9d3e6', 'left', '600');
    let x = 24; const y = 100;
    if (ST.view === 'cmp') {
      POSES.forEach((ps, i) => { btn('pose|' + i, POSE_NAME[ps], x, y, 112, 22, ST.pose === i, 11, 'QWER'[i]); x += 116; }); x += 8;
      ANGLES.forEach((a, i) => { btn('ang|' + i, a + '° ' + ANG_NAME[a], x, y, 100, 22, ST.ang === i, 10.5); x += 104; });
    } else text('Siatka 1:1: w każdej pozie R1 / A / B / C obok siebie, kąty w rzędach. Kliknij klatkę, żeby ją powiększyć.', x, y + 15, 11.5, '#9fb0cc', 'left', '700');
    btn('view', ST.view === 'cmp' ? 'Siatka' : 'Porównanie', 1040, 100, 104, 22, false, 11, 'V'); btn('fx', ST.fx ? 'Efekty: wł.' : 'Efekty: wył.', 1150, 100, 106, 22, ST.fx, 11, 'F');
    if (ST.focus === T.id) fitText('Patrz: ' + T.look + '.', 24, 140, 1232, 12, '#ffe08a', 'left', '800');
  }
  function pageCompare(T) {
    const kg = 'g' + T.v + stateKey(), kb = 'b' + T.v + ST.ang + ST.pose + stateKey(), grid = CACHE[kg], big = CACHE[kb];
    if (!grid) return pend(kg, () => gridOf(T.v));
    if (!big) need(kb, () => bigOf(T.v));
    const cw = CW * BIG, ch = CH * BIG, gap = 14, x0 = Math.round((1280 - (4 * cw + 3 * gap)) / 2), y0 = 148;
    OPTS.forEach((o, i) => {
      const x = x0 + i * (cw + gap), on = PICK[T.id] === o;
      optHead(T, o, x, y0, cw);
      const yb = y0 + 66, bh = ch;
      if (big) ctx.drawImage(big[o], 0, 0, big[o].width, big[o].height, x, yb, cw, bh); else { ctx.fillStyle = '#16121f'; ctx.fillRect(x, yb, cw, bh); text('…', x + cw / 2, yb + bh / 2, 18, '#ffe08a', 'center', '800'); }
      ctx.strokeStyle = on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, yb + 0.5, cw - 1, bh - 1);
      text('3×', x + 8, yb + 16, 11, 'rgba(255,255,255,0.5)', 'left', '800');
      const c1 = grid[ST.ang][ST.pose][o], xs = x + (cw - CW) / 2, ys = yb + bh + 6;
      ctx.drawImage(c1, xs, ys, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xs + 0.5, ys + 0.5, CW - 1, CH - 1);
    });
    text(POSE_NAME[POSES[ST.pose]] + ' · cel ' + ANGLES[ST.ang] + '° (' + ANG_NAME[ANGLES[ST.ang]] + ')   ·   duże klatki 3×, pod nimi te same 1:1   ·   R1 = Twój wybór z rundy 1', 24, 664, 11.5, '#c9d3e6', 'left', '800');
  }
  function pageGrid(T) {
    const kg = 'g' + T.v + stateKey(), grid = CACHE[kg]; if (!grid) return pend(kg, () => gridOf(T.v));
    const cw = 72, chh = 96, gw = 4 * cw, gap = 10, x0 = Math.round((1280 - (4 * gw + 3 * gap) + 20) / 2), y0 = 126, rh = 104;
    POSES.forEach((ps, pi) => {
      const gx = x0 + pi * (gw + gap);
      text(POSE_NAME[ps], gx + gw / 2, y0 + 12, 12, '#ffffff', 'center', '800');
      OPTS.forEach((o, i) => { const on = PICK[T.id] === o; text(OLAB(o), gx + i * cw + cw / 2, y0 + 25, 11, on ? '#ffe08a' : '#9fb0cc', 'center', '800'); });
      ANGLES.forEach((a, ai) => OPTS.forEach((o, i) => {
        const c = grid[ai][pi][o], x = gx + i * cw, y = y0 + 30 + ai * rh, on = PICK[T.id] === o, sx = (c.width - c.width * cw / CW) / 2;
        ctx.drawImage(c, sx, 0, c.width * cw / CW, c.height, x, y, cw, chh);
        ctx.strokeStyle = on ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, chh - 1);
        HIT.push({ id: 'cell|' + ai + '|' + pi, x, y, w: cw, h: chh });
      }));
    });
    ANGLES.forEach((a, ai) => { ctx.save(); ctx.translate(x0 - 10, y0 + 30 + ai * rh + chh / 2); ctx.rotate(-Math.PI / 2); fitText(a + '° ' + ANG_NAME[a], 0, 0, chh - 6, 10.5, '#c9d3e6', 'center', '700'); ctx.restore(); });
  }
  function pageLineup() {
    const k = 'l' + stateKey(), Lr = CACHE[k];
    text('Zestawienie: trzy warianty obok siebie (spoczynek, cel w przód) i w tłumie 7 Husków', 24, 66, 18, '#ffffff', 'left', '800');
    fitText('Górny rząd: Dziś / wybrane (lub zastępczo R1) dla każdego wariantu, 2× i pod spodem 1:1; Glyphs zostaje dzisiejszy. Dolny rząd: tłum w 1:1. Klawisz T: tłum w stroju dzisiejszym / wybranym.', 24, 86, 1232, 11.5, '#c9d3e6', 'left', '600');
    btn('crowd', ST.crowdToday ? 'Tłum: dzisiejszy strój' : 'Tłum: wybrany strój', 1060, 96, 196, 22, ST.crowdToday, 11, 'T');
    if (!Lr) return pend(k, () => lineupOf());
    const zw = CW * 2, zh = CH * 2 - 40, gap = 12, x0 = Math.round((1280 - (6 * zw + 5 * gap)) / 2), y0 = 130;
    const lab = v => topic(v) ? OLAB(eff(v)) + ' ' + topic(v).opts[eff(v)][0] + (PICK[v] ? ' ✓' : ' (zast.)') : 'bez zmian';
    VARS.forEach((v, vi) => ['T', 'P'].forEach((o, j) => {
      const x = x0 + (vi * 2 + j) * (zw + gap), c = Lr[v][o];
      fitText(VNAME[v] + (o === 'T' ? ' · dziś' : ' · ' + lab(v)), x + zw / 2, y0 + 12, zw - 4, 11.5, o === 'T' ? '#9fb0cc' : '#ffe08a', 'center', '800');
      ctx.drawImage(c.z, 0, 0, c.z.width, c.z.height * zh / (CH * 2), x, y0 + 20, zw, zh); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y0 + 20.5, zw - 1, zh - 1);
      ctx.drawImage(c.one, x + (zw - CW) / 2, y0 + 26 + zh, CW, CH);
    }));
    const y1 = y0 + 26 + zh + CH + 10, cx0 = Math.round((1280 - (3 * CRW + 2 * 24)) / 2);
    VARS.forEach((v, vi) => { const x = cx0 + vi * (CRW + 24); fitText(VNAME[v] + (ST.crowdToday ? ' · dziś' : ' · ' + lab(v)), x, y1 + 12, CRW, 11.5, '#c9d3e6', 'left', '800'); ctx.drawImage(Lr[v].crowd, x, y1 + 18, CRW, CRH); });
  }
  function pageDecide() {
    text('HD-086, makieta 2: Staff i Binder, poprawki wyborów z rundy 1', 24, 64, 20, '#ffffff', 'left', '800');
    wrapText('Runda 1: Staff B Iglice (czytają się jak korona / rogi), Binder A Rogi (łańcuch ginie), znak C Runa klasy (zamknięte), Glyphs: żadna opcja, zostaje dzisiejszy wysoki kaptur. Tu: R1 = wybór z rundy 1, A / B / C = poprawki. Nieruchome klatki z gry 0.97.88, 1:1 przy 2560×1440; bronie i dłonie dzisiejsze.', 24, 86, 1232, 11.5, '#c9d3e6', 15);
    TOPICS.forEach((T, i) => {
      const y = 132 + i * 132;
      text(T.title, 24, y + 13, 13, '#ffe08a', 'left', '800');
      OPTS.forEach((o, j) => { btn('pick|' + T.id + '|' + o, OLAB(o) + ' · ' + T.opts[o][0], 24 + j * 150, y + 20, 144, 22, PICK[T.id] === o, 11.5); wrapText(T.opts[o][1], 24 + j * 150, y + 56, 142, 9.5, '#7f8ca6', 11, '600', 5); });
      btn('show|' + T.id, 'pokaż →', 630, y + 20, 76, 22, false, 11);
      wrapText('Patrz: ' + T.look + '.', 720, y + 9, 536, 10.5, '#9fb0cc', 12.5, '600', 4);
    });
    btn('page|lineup', 'Zestawienie →', 24, 412, 160, 24, false, 11.5);
    btn('page|old', 'Decyzje, na których stoi makieta', 194, 412, 250, 24, false, 11.5);
    wrapText('Nie testowane: ruch (to makieta), Twój GPU (headless Chromium), demon Bindera obok postaci, Duelist i Ranger obok. Strona nic nie zapisuje.', 24, 460, 1232, 11, '#7f8ca6', 14);
  }
  const OLD = [
    'Runda 1 (makieta 1, 2026-11-10): Staff B Iglice, Binder A Rogi, znak C Runa klasy, Glyphs bez wyboru (zostaje dzisiejszy wysoki kaptur). Wybory "najlepsze z trzech", nie trafienie: iglice jak korona / rogi, łańcuch Bindera ginie.',
    'Decyzja 019 (wygląd klas): klasa = paleta (Ink) i poświata (Violet); każdy wariant dostaje cały własny wygląd. Głowa i plecy to części, których w widoku z boku nie zasłania broń ani ręka. Małe detale znikają w 1:1.',
    'Wniosek z rundy 1: w spoczynku kostur i bliższa ręka zasłaniają cały przód tułowia, więc nic na piersi ani w pasie z przodu nie czyta się w 1:1.',
    'Decyzja 025 (HD-071, 0.97.83): Staff C2 jednoręczny (żelazne rogi z iskrą), Glyphs różdżka + zwój, Binder czaszka E1 0,9× jedną ręką. Tu bez zmian.',
    'HD-058 (0.97.80): demon Bindera C2: kaptur, kościana maska z rogami i jednym okiem, łańcuchy z nadgarstków, fioletowe znaki. Rogi Bindera go powtarzają; to Twój wybór z rundy 1.',
  ];
  function pageOld() {
    text('Decyzje, na których stoi makieta', 24, 70, 18, '#ffffff', 'left', '800');
    let y = 100; OLD.forEach(l => { y += 17 * wrapText(l, 24, y, 1232, 12.5, '#c9d3e6', 17) + 12; });
    btn('page|decide', '← lista', 24, y + 6, 120, 24, false, 12);
  }
  render = function () {
    HIT.length = 0;
    if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60);
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|decide', 'Lista', 24, 12, 80, 28, ST.page === 'decide', 12);
    TOPICS.forEach((T, i) => btn('page|' + T.id, T.tab + (PICK[T.id] ? ' ✓' : ''), 112 + i * 150, 12, 144, 28, ST.page === T.id, 11.5));
    btn('page|lineup', 'Zestawienie', 412, 12, 144, 28, ST.page === 'lineup', 11.5);
    btn('page|old', 'Decyzje', 1136, 12, 120, 28, ST.page === 'old', 11);
    const T = topic(ST.page);
    if (T) { topicHead(T); if (ST.view === 'cmp') pageCompare(T); else pageGrid(T); }
    else if (ST.page === 'lineup') pageLineup();
    else if (ST.page === 'old') pageOld(); else pageDecide();
    pickBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function open(T) { ST.page = T.id; ST.view = 'cmp'; if (T.pose !== undefined) ST.pose = T.pose; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { const T = topic(a); if (T) open(T); else ST.page = a; ST.focus = null; }
    else if (k === 'view') ST.view = ST.view === 'cmp' ? 'grid' : 'cmp'; else if (k === 'fx') ST.fx = !ST.fx; else if (k === 'copy') copyPicks();
    else if (k === 'crowd') ST.crowdToday = !ST.crowdToday;
    else if (k === 'pick') PICK[a] = PICK[a] === b ? null : b; else if (k === 'pose') ST.pose = +a; else if (k === 'ang') ST.ang = +a;
    else if (k === 'cell') { ST.ang = +a; ST.pose = +b; ST.view = 'cmp'; }
    else if (k === 'show') { open(topic(a)); ST.focus = a; }
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd086copy') return;
    const T = topic(ST.page), ids = TOPICS.map(q => q.id);
    if (e.code === 'Escape') { ST.page = 'decide'; ST.focus = null; }
    else if (e.code === 'KeyC') copyPicks();
    else if (e.code === 'Tab') { e.preventDefault(); const i = ids.indexOf(ST.page); open(TOPICS[(i + 1) % ids.length]); ST.focus = null; }
    else if (e.code === 'KeyT' && ST.page === 'lineup') ST.crowdToday = !ST.crowdToday;
    else if (!T) return;
    else if (/^Digit[0-3]$/.test(e.code)) { const o = 'RABC'[+e.code[5]]; PICK[T.id] = PICK[T.id] === o ? null : o; }
    else if (e.code === 'KeyQ' || e.code === 'KeyW' || e.code === 'KeyE' || e.code === 'KeyR') ST.pose = 'QWER'.indexOf(e.code[3]);
    else if (e.code === 'ArrowLeft') ST.ang = Math.max(0, ST.ang - 1);
    else if (e.code === 'ArrowRight') ST.ang = Math.min(ANGLES.length - 1, ST.ang + 1);
    else if (e.code === 'KeyV') ST.view = ST.view === 'cmp' ? 'grid' : 'cmp';
    else if (e.code === 'KeyF') ST.fx = !ST.fx;
  });
  window.__HD086 = { PICK, DEF, ST, TOPICS, CACHE, gridOf, bigOf, lineupOf, applyLooks };
  HD.setManual(true); G.state = 'title';
})();
