// HD-086 stage 1, round 4 (2026-11-10): MOCKUP of Glyphs' cap, STILL FRAMES ONLY.
// python prototypes/game-proto.py prototypes/hd086/mockup4.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.88; sizes 1:1)
// Round 3 (mockup3.inject.js), Maciej 2026-11-10: Glyphs C Rune stones. Round 4: keep the rune-stone pompom and the stones at the hip, make the cap
// more pointed. Column R3 = round 3's C (the default); A a tall upright cone with the stone on its tip, B a long point curving back and down,
// C a stiff straight point raked back. Everything else as round 3 (Staff C, Binder A, sign C fixed).
(() => {
  variantOpen = () => true;
  Sfx.play = () => {};
  const VARS = ['staff', 'glyphs', 'summoner'], VNAME = { staff: 'Staff', glyphs: 'Glyphs', summoner: 'Binder' };
  const BASE_LOOKS = { staff: LOOKS.staff, glyphs: LOOKS.glyphs, summoner: LOOKS.summoner };

  // ----------------------------------------------------------------------------------------------------------------- drawing helpers (body units: r = 14, +x forward)
  const OL = () => COLORS.outline;
  const IRON = ['#c3c9de', '#6c7592', '#262b40'], STONE = ['#a9a4b8', '#6a6578', '#2e2a38'];
  const S = (r, a) => a.map(([x, y]) => [x * r, y * r]);
  function fillPts(pts, fill, lw = 1.2, smooth = false) { if (smooth) smoothShape(ctx, pts); else lookPoly(pts); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); }
  function strokeLine(path, w, col) { path(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OL(); ctx.lineWidth = w + 2; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
  function sparkArc(x0, y0, x1, y1, a) {
    glow((x0 + x1) / 2, (y0 + y1) / 2, 6, LOOK_RUNE, a * 0.7);
    ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.lineTo(lerp(x0, x1, 0.35) - 1.2, lerp(y0, y1, 0.35) - 1.2); ctx.lineTo(lerp(x0, x1, 0.65) + 1.2, lerp(y0, y1, 0.65) + 1.0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  function glyph(x, y, s, a = 1, w = 0.9) {   // the class rune: a diamond with its bar, lit violet
    lookAdd(() => {
      glow(x, y, s * 2.6, LOOK_RUNE, 0.5 * a);
      ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.7, y); ctx.closePath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.stroke();
    });
  }
  function chain(pts, link = 2.8) {
    let k = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.max(1, Math.round(L / link));
      for (let j = 0; j < n; j++, k++) {
        const u = (j + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        if (k % 2 === 0) { ctx.beginPath(); ctx.ellipse(0, 0, link * 0.62, link * 0.42, 0, 0, TAU); ctx.lineWidth = link * 0.95; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = link * 0.45; ctx.strokeStyle = IRON[0]; ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(-link * 0.6, 0); ctx.lineTo(link * 0.6, 0); ctx.lineCap = 'round'; ctx.lineWidth = link; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = link * 0.48; ctx.strokeStyle = '#9aa3bf'; ctx.stroke(); }
        ctx.restore();
      }
    }
  }
  function shackle(x, y, R) { ctx.beginPath(); ctx.arc(x, y, R, -0.3, Math.PI * 1.3); ctx.lineCap = 'round'; ctx.lineWidth = R * 0.95 + 1.6; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = R * 0.5; ctx.strokeStyle = IRON[0]; ctx.stroke(); }
  const hoodDefault = E => { const { r, sway } = E; return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]]; };
  const cloakKnee = E => { const { r, trail, hw } = E; return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hw(0)], [r * 0.12, r * 0.74 + hw(1)], [-r * 0.16, r * 0.62 + hw(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hw(3)], [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]]; };
  const cloakFloor = LOOK_TALLCOWL.cloak;

  // ----------------------------------------------------------------------------------------------------------------- the picks of rounds 1-2 (Staff C, Binder A)
  const STAFF_P = {   // Shards
    tatters: 2, cloak: cloakKnee, hood: hoodDefault,
    overCloak(E, P) {
      const { r, trail } = E;
      fillPts(S(r, [[-0.02, -0.66], [0.4, -0.5], [0.56, -0.12], [0.3, -0.04], [-0.1, -0.02], [-0.5, 0.02], [-0.8 - trail * 0.02, -0.02], [-0.62, -0.42], [-0.34, -0.6]]), lookGrad(0, -r * 0.6, 0, 0, [P.cloak[1], P.cloak[2], P.cloak[3]]), 1.6, true);
      fillPts(S(r, [[0.0, -0.66], [0.36, -0.52], [0.46, -0.3], [0.1, -0.24], [-0.36, -0.26], [-0.62, -0.3], [-0.5, -0.52], [-0.28, -0.64]]), lookGrad(0, -r * 0.66, 0, -r * 0.24, [P.hood[1], P.hood[2]]), 1.3, true);
      for (const [x, y] of [[0.36, -0.12], [0.02, -0.06], [-0.4, -0.04]]) { circlePath(ctx, x * r, y * r, 1.2); ctx.fillStyle = IRON[0]; ctx.fill(); outline(0.8); }
    },
    back(E) {
      const { r, sway, t } = E;
      const sh = [[-1.0, -1.58, -0.5], [-1.42, -1.12, -1.0], [-1.32, -0.62, -1.45]].map(([x, y, a], i) => [x * r - sway * 0.6, y * r + Math.sin(t * 2.2 + i * 1.9) * 1.2, a]);
      lookAdd(() => { sh.forEach(([x, y]) => glow(x, y, 6, LOOK_RUNE, 0.4)); for (let i = 0; i < 2; i++) sparkArc(sh[i][0], sh[i][1], sh[i + 1][0], sh[i + 1][1], 0.22 + 0.12 * Math.sin(t * 7 + i * 2)); });
      sh.forEach(([x, y, a]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); fillPts([[0, -6.4], [2.5, -0.8], [0, 5.2], [-2.5, -0.8]], lookGrad(-2.5, 0, 2.5, 0, IRON), 1.3); ctx.restore(); });
    },
  };
  function horn(r, dx, dy, col) {
    ctx.save(); ctx.translate(dx, dy);
    fillPts(S(r, [[0.06, -1.14], [-0.16, -1.36], [-0.46, -1.6], [-0.86, -1.62], [-1.06, -1.44], [-0.86, -1.5], [-0.52, -1.42], [-0.26, -1.22], [-0.12, -1.06]]), col, 1.1, true);
    ctx.strokeStyle = 'rgba(90,78,58,0.85)'; ctx.lineWidth = 0.7;
    for (const [x, y] of [[-0.16, -1.24], [-0.36, -1.42], [-0.6, -1.54]]) { ctx.beginPath(); ctx.moveTo(x * r, y * r - 2); ctx.lineTo(x * r + 1.2, y * r + 1.4); ctx.stroke(); }
    ctx.restore();
  }
  const BIN_P = {   // Horns + Heavy chain
    tatters: 5, cloak: cloakKnee, hood: hoodDefault,
    overCloak2(E, P) { horn(E.r, -2.2 - E.sway * 0.3, 1.2, P.acc[2]); },
    overHood(E, P) { horn(E.r, -E.sway * 0.3, 0, lookGrad(0, -E.r * 1.6, 0, -E.r * 1.1, [P.acc[0], P.acc[1]])); },
    overCloak(E) {
      const { r, t, trail } = E, sw = Math.sin(t * 3) * 1.4 - trail * 0.5;
      chain(S(r, [[-0.66, 0.06], [-0.26, 0.16], [0.16, 0.16], [0.46, 0.06]]), 3.8);
      chain([[-r * 0.5, r * 0.12], [-r * 0.56 + sw * 0.4, r * 0.46], [-r * 0.62 + sw, r * 0.8]], 3.8);
      shackle(-r * 0.62 + sw, r * 0.8 + 3.6, 3.1);
    },
  };

  // ----------------------------------------------------------------------------------------------------------------- Glyphs, round 3 (no paper)
  const GLY_A = {   // Hat: a wide brim and a tall crown bending back, a glowing rune band; a close hood under it, the floor robe
    tatters: 2, cloak: cloakFloor, hood: hoodDefault,
    overHood(E, P) {
      const { r, sway, t } = E, sw = sway * 0.7;
      const crown = S(r, [[0.36, -1.2], [0.3, -1.52], [0.12, -1.84], [-0.2, -2.08]]).concat([[-r * 0.66 - sw, -r * 2.16], [-r * 0.86 - sw * 1.3, -r * 1.96]]).concat(S(r, [[-0.42, -1.82], [-0.46, -1.2]]));
      fillPts(crown, lookGrad(0, -r * 2.1, 0, -r * 1.2, [P.hood[1], P.cloak[2], P.cloak[3]]), 1.5, true);
      const band = S(r, [[0.34, -1.2], [0.33, -1.38], [-0.45, -1.38], [-0.46, -1.2]]);
      fillPts(band, '#241c3e', 1);
      glyph(-0.08 * r, -1.29 * r, 2.2, 0.75 + 0.2 * Math.sin(t * 3), 0.8);   // one rune (two read as a pair of eyes)
      fillPts(S(r, [[0.98, -1.12], [0.62, -1.24], [0.0, -1.27], [-0.62, -1.23], [-1.02, -1.12], [-0.64, -1.04], [0.0, -1.03], [0.62, -1.04]]).map(([x, y], i) => [x - (i >= 3 && i <= 5 ? sw * 0.25 : 0), y]), lookGrad(0, -r * 1.27, 0, -r * 1.03, [P.hood[1], P.hood[2], P.cloak[3]]), 1.5, true);
    },
  };
  const GLY_B = {   // Mask: a deep peaked hood, a smooth pale mask with one glowing glyph in place of the eyes, the floor robe
    tatters: 0, cloak: cloakFloor,
    hood(E) { const { r, sway } = E; return [[r * 0.64, -r * 0.86], [r * 0.5, -r * 0.62], [r * 0.12, -r * 0.48], [-r * 0.3, -r * 0.6], [-r * 0.74 - sway, -r * 1.0], [-r * 0.56 - sway * 0.6, -r * 1.34], [-r * 0.06, -r * 1.46], [r * 0.42, -r * 1.26]]; },
    face(E, P) {
      const { r, t } = E;
      ctx.beginPath(); ctx.ellipse(r * 0.36, -r * 0.86, r * 0.22, r * 0.3, 0.12, 0, TAU); ctx.fillStyle = '#03121c'; ctx.fill();
      fillPts(S(r, [[0.22, -1.12], [0.46, -1.1], [0.6, -0.96], [0.62, -0.78], [0.54, -0.62], [0.38, -0.56], [0.24, -0.62], [0.18, -0.84]]), lookGrad(0, -r * 1.12, 0, -r * 0.56, ['#ebe6fb', '#c4bce6', '#8a80b8']), 1.1, true);
      glyph(r * 0.44, -r * 0.86, 3.0, 0.8 + 0.2 * Math.sin(t * 2.5), 1.0);
    },
  };
  function runeStone(x, y, s, t, ph) {   // a dark stone with a lit carved glyph
    fillPts([[x - s, y - s * 0.6], [x - s * 0.3, y - s * 1.1], [x + s * 0.8, y - s * 0.8], [x + s, y + s * 0.4], [x + s * 0.2, y + s * 1.1], [x - s * 0.9, y + s * 0.7]], lookGrad(x - s, y - s, x + s, y + s, STONE), 1.1, true);
    lookAdd(() => glow(x, y, s * 1.4, LOOK_RUNE, 0.3));
    ctx.strokeStyle = `rgba(214,196,255,${0.75 + 0.2 * Math.sin(t * 3 + ph)})`; ctx.lineWidth = 0.7; ctx.lineCap = 'round'; const g = s * 0.55;   // the carved glyph, lit but small
    ctx.beginPath(); ctx.moveTo(x, y - g); ctx.lineTo(x + g * 0.7, y); ctx.lineTo(x, y + g); ctx.lineTo(x - g * 0.7, y); ctx.closePath(); ctx.moveTo(x - g, y); ctx.lineTo(x + g, y); ctx.stroke();
  }
  const GLY_C = {   // Rune stones: a hood whose long pointed tip carries a stone, three stones on cords at the back hip, the floor robe
    tatters: 2, cloak: cloakFloor,
    hood(E) { const { r, sway } = E; return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.62 - sway, -r * 1.06], [-r * 1.0 - sway * 1.5, -r * 1.22], [-r * 1.3 - sway * 1.9, -r * 1.0], [-r * 0.9 - sway * 1.3, -r * 1.36], [-r * 0.2, -r * 1.34], [r * 0.3, -r * 1.24]]; },
    overHood(E) { const { r, sway, t } = E; runeStone(-r * 1.32 - sway * 1.9, -r * 0.88, 3.4, t, 0); },
    overCloak(E, P) {
      const { r, t, trail } = E;
      strokeLine(() => { ctx.beginPath(); ctx.moveTo(-r * 0.66, r * 0.12); ctx.quadraticCurveTo(-r * 0.05, r * 0.22, r * 0.46, r * 0.08); }, 1.8, '#3a2f5c');
      [[-0.56, 0.42, 0], [-0.38, 0.56, 1.3], [-0.2, 0.44, 2.6]].forEach(([x, len, ph]) => {
        const sw = Math.sin(t * 3 + ph) * 1.2 - trail * 0.4, x0 = x * r, y0 = r * 0.15, x1 = x0 + sw, y1 = y0 + len * r;
        ctx.strokeStyle = '#1a1033'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1 - 3); ctx.stroke();
        runeStone(x1, y1, 2.8, t, ph);
      });
    },
  };
  const GLY_D = {   // Inscribed robe: a round hood with a large glyph on its back, the floor robe with a dark border of glowing glyphs along the hem
    tatters: 0, cloak: cloakFloor, hood: hoodDefault,
    overCloak(E) {
      const { r, t } = E, pts = cloakFloor(E), hem = [pts[3], pts[4], pts[5], pts[6], pts[7]];
      ctx.save(); lookPoly(pts); ctx.clip();
      ctx.beginPath(); hem.forEach(([x, y], i) => i ? ctx.lineTo(x, y - 3.2) : ctx.moveTo(x, y - 3.2)); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#1c1536'; ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        const u = 0.18 + i * 0.27, seg = u * 4, k = Math.min(3, Math.floor(seg)), f = seg - k, [x0, y0] = hem[k], [x1, y1] = hem[k + 1];
        glyph(lerp(x0, x1, f), lerp(y0, y1, f) - 3.2, 2.0, 0.7 + 0.25 * Math.sin(t * 3 + i * 1.7), 0.8);
      }
    },
    overHood(E) { const { r, sway, t } = E; glyph(-r * 0.4 - sway * 0.6, -r * 0.96, 2.6, 0.75 + 0.2 * Math.sin(t * 2.4), 1.0); },   // on the back of the hood
  };
  // round 4: the cap of C, more pointed (the stone sits on the tip; the face opening and everything below stay as C)
  function capLook(tipOf, hood) { return { ...GLY_C, hood, overHood(E) { const { t } = E, [x, y] = tipOf(E); runeStone(x, y, 3.4, t, 0); } }; }
  const G4A = capLook(E => [-E.r * 0.62 - E.sway * 1.2, -E.r * 2.36], E => { const { r, sway } = E;   // Tall cone: up, the tip leaning back a little
    return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.62 - sway, -r * 1.08], [-r * 0.6 - sway * 1.05, -r * 1.6], [-r * 0.62 - sway * 1.2, -r * 2.26], [-r * 0.36 - sway * 0.9, -r * 1.86], [-r * 0.04 - sway * 0.4, -r * 1.48], [r * 0.3, -r * 1.24]]; });
  const G4B = capLook(E => [-E.r * 1.36 - E.sway * 1.9, -E.r * 1.4], E => { const { r, sway } = E;   // Long curving point: up, then back and down
    return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.62 - sway, -r * 1.06], [-r * 0.82 - sway * 1.3, -r * 1.42], [-r * 1.12 - sway * 1.7, -r * 1.58], [-r * 1.36 - sway * 1.9, -r * 1.5], [-r * 1.0 - sway * 1.5, -r * 1.86], [-r * 0.5 - sway * 0.8, -r * 1.82], [-r * 0.06, -r * 1.46], [r * 0.3, -r * 1.24]]; });
  const G4C = capLook(E => [-E.r * 1.5 - E.sway * 1.8, -E.r * 2.0], E => { const { r, sway } = E;   // Raked point: a stiff straight cone back-up at ~40 degrees
    return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.64 - sway, -r * 1.06], [-r * 1.06 - sway * 1.4, -r * 1.5], [-r * 1.42 - sway * 1.8, -r * 1.92], [-r * 0.98 - sway * 1.3, -r * 1.76], [-r * 0.4 - sway * 0.6, -r * 1.5], [r * 0.3, -r * 1.24]]; });
  const OPT_LOOK = { staff: { P: STAFF_P }, summoner: { P: BIN_P }, glyphs: { R: GLY_C, A: G4A, B: G4B, C: G4C } };
  function applyLooks(sel) { for (const v of VARS) { const o = sel[v]; LOOKS[v] = !o || o === 'T' ? BASE_LOOKS[v] : { cls: 'magic', ...OPT_LOOK[v][o] }; } }

  // ----------------------------------------------------------------------------------------------------------------- state
  const PICK = { glyphs: null };
  const DEF = { glyphs: 'R' };   // an unpicked Glyphs shows round 3's C elsewhere ("zastępczo")
  const eff = k => k === 'glyphs' ? PICK.glyphs || DEF.glyphs : 'P';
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
  const POSES = ['rest', 'fire', 'spec', 'run'], POSE_NAME = { rest: 'spoczynek', fire: 'strzał (seria)', spec: 'Special (zwój)', run: 'bieg' };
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
  function fxMark() {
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
  const selOf = (v, o) => ({ staff: 'P', summoner: 'P', glyphs: eff('glyphs'), [v]: o });
  function shootLook(v, zoom) { const out = {}; for (const o of OPTS) { applyLooks(selOf(v, o)); out[o] = grab(figWin(), zoom, world); } applyLooks({}); return out; }
  function withScene(f) { const savedAT = AT; AT = 1.7; try { return f(); } finally { applyLooks({}); POSE = 'rest'; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; } }
  const stateKey = () => JSON.stringify([PICK, ST.fx, ST.crowdToday]);
  const CACHE = {};
  function cached(key, f) { if (CACHE[key]) return CACHE[key]; for (const k of Object.keys(CACHE)) if (k[0] === key[0]) delete CACHE[k]; return (CACHE[key] = f()); }
  const gridOf = v => cached('g' + v + stateKey(), () => withScene(() => { base('staff', v === 'staff' ? null : v); return ANGLES.map(a => { aimAt(a); return POSES.map(ps => { POSE = ps; return shootLook(v, 1); }); }); }));
  const bigOf = v => cached('b' + v + ST.ang + ST.pose + stateKey(), () => withScene(() => { base('staff', v === 'staff' ? null : v); aimAt(ANGLES[ST.ang]); POSE = POSES[ST.pose]; return shootLook(v, BIG); }));
  const CRW = 300, CRH = 168;
  function lineupOf() {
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
    { id: 'glyphs', v: 'glyphs', tab: 'Glyphs', title: 'Glyphs C Kamienie run: bardziej spiczasta czapka, kamień jako pompon', pose: 0, opts: {
        R: ['Kamienie run (runda 3)', 'szpic opada do tyłu, kamień na końcu na wysokości oczu'],
        A: ['Wysoki stożek', 'czapka w górę, czubek lekko odchylony do tyłu, kamień na samym czubku nad głową'],
        B: ['Długi zakręcony szpic', 'szpic idzie w górę, potem zakręca do tyłu i w dół; kamień z tyłu nad karkiem'],
        C: ['Szpic w tył', 'sztywny, prosty stożek odchylony do tyłu pod kątem ok. 40°, kamień na końcu'] },
      note: 'Bez zmian względem rundy 3: kamienie run na sznurkach u tylnego biodra, szata do ziemi, twarz. Zmienia się tylko kształt czapki i miejsce kamienia-pompona. Ryzyko A: wysoki stożek przypomina dzisiejszy wysoki kaptur Staffa / Glyphs.',
      look: 'czy w 1:1 czapka czyta się jako spiczasta, a kamień jako pompon; czy w biegu (R) czubek nie wygląda dziwnie' },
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
  const KEY = { R: '0', A: '1', B: '2', C: '3' }, OLAB = o => o === 'R' ? 'R3' : o;
  const FIXED = 'Staff: C Odłamki ✓   ·   Binder: A Ciężki łańcuch ✓   ·   znak w hubie: C Runa klasy ✓';
  const copyLine = () => 'HD-086 makieta 4: Glyphs czapka ' + (PICK.glyphs ? (PICK.glyphs === 'R' ? 'zostaje runda 3' : PICK.glyphs + ' (' + topic('glyphs').opts[PICK.glyphs][0] + ')') : '—');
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
    const T = topic('glyphs'), s = 'Glyphs: ' + (PICK.glyphs ? OLAB(PICK.glyphs) + ' ' + T.opts[PICK.glyphs][0] + ' ✓' : 'R3 ' + T.opts.R[0] + ' (zastępczo)');
    ctx.font = `800 10.5px ${FONT_UI}`; const w = ctx.measureText(s).width;
    text(s, 24, 690, 10.5, PICK.glyphs ? '#ffe08a' : '#9fb0cc', 'left', '800');
    text(FIXED, 24 + w + 24, 690, 10.5, '#7f8ca6', 'left', '800');
    btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybór', 1110, 678, 146, 22, ST.copied > 0, 12, 'C');
    fitText('0 = zostaje runda 3 · 1 / 2 / 3 = A / B / C   ·   Q W E R = poza   ·   ← → = kąt   ·   V = siatka / porównanie   ·   F = efekty   ·   Esc = lista   ·   C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
  }
  function optHead(T, o, x, y, w) {
    if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, y, w, 22); fitText('Dziś (gra 0.97.88)', x + w / 2, y + 15, w - 8, 12, '#9fb0cc', 'center', '800');
      wrapText('Wysoki kaptur (wspólny ze Staffem do dziś), szata do ziemi.', x + 2, y + 36, w - 4, 10.5, '#7f8ca6', 12, '600', 3); return; }
    const on = PICK[T.id] === o, [name, desc] = T.opts[o];
    btn('pick|' + T.id + '|' + o, OLAB(o) + ' · ' + name + (on ? '  ✓' : ''), x, y, w, 22, on, 12.5, KEY[o]);
    wrapText(desc, x + 2, y + 36, w - 4, 10.5, '#9fb0cc', 12, '600', 4);
  }
  const pend = (k, f) => { need(k, f); text(ST.err ? 'Błąd: ' + ST.err : 'Renderowanie klatek z gry…', 24, 240, 18, ST.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); };
  function topicHead(T) {
    text(T.title, 24, 66, 18, '#ffffff', 'left', '800');
    fitText(T.note, 24, 86, 1232, 11.5, '#c9d3e6', 'left', '600');
    let x = 24; const y = 100;
    if (ST.view === 'cmp') {
      POSES.forEach((ps, i) => { btn('pose|' + i, POSE_NAME[ps], x, y, 112, 22, ST.pose === i, 11, 'QWER'[i]); x += 116; }); x += 8;
      ANGLES.forEach((a, i) => { btn('ang|' + i, a + '° ' + ANG_NAME[a], x, y, 100, 22, ST.ang === i, 10.5); x += 104; });
    } else text('Siatka 1:1: w każdej pozie R3 / A / B / C obok siebie, kąty w rzędach. Kliknij klatkę, żeby ją powiększyć.', x, y + 15, 11.5, '#9fb0cc', 'left', '700');
    btn('view', ST.view === 'cmp' ? 'Siatka' : 'Porównanie', 1040, 100, 104, 22, false, 11, 'V'); btn('fx', ST.fx ? 'Efekty: wł.' : 'Efekty: wył.', 1150, 100, 106, 22, ST.fx, 11, 'F');
    if (ST.focus === T.id) fitText('Patrz: ' + T.look + '.', 24, 140, 1232, 12, '#ffe08a', 'left', '800');
  }
  function pageCompare(T) {
    const kg = 'g' + T.v + stateKey(), kb = 'b' + T.v + ST.ang + ST.pose + stateKey(), grid = CACHE[kg], big = CACHE[kb];
    if (!grid) return pend(kg, () => gridOf(T.v));
    if (!big) need(kb, () => bigOf(T.v));
    const cw = Math.round(CW * BIG), ch = Math.round(CH * BIG), gap = 12, x0 = Math.round((1280 - (OPTS.length * cw + (OPTS.length - 1) * gap)) / 2), y0 = 148;
    OPTS.forEach((o, i) => {
      const x = x0 + i * (cw + gap), on = PICK[T.id] === o;
      optHead(T, o, x, y0, cw);
      const yb = y0 + 80;
      if (big) ctx.drawImage(big[o], x, yb, cw, ch); else { ctx.fillStyle = '#16121f'; ctx.fillRect(x, yb, cw, ch); text('…', x + cw / 2, yb + ch / 2, 18, '#ffe08a', 'center', '800'); }
      ctx.strokeStyle = on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, yb + 0.5, cw - 1, ch - 1);
      text('3×', x + 8, yb + 16, 11, 'rgba(255,255,255,0.5)', 'left', '800');
      const c1 = grid[ST.ang][ST.pose][o], xs = x + (cw - CW) / 2, ys = yb + ch + 6;
      ctx.drawImage(c1, xs, ys, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xs + 0.5, ys + 0.5, CW - 1, CH - 1);
    });
    text(POSE_NAME[POSES[ST.pose]] + ' · cel ' + ANGLES[ST.ang] + '° (' + ANG_NAME[ANGLES[ST.ang]] + ')   ·   duże klatki 3×, pod nimi te same 1:1   ·   R3 = Twój wybór z rundy 3', 24, 664, 11.5, '#c9d3e6', 'left', '800');
  }
  function pageGrid(T) {
    const kg = 'g' + T.v + stateKey(), grid = CACHE[kg]; if (!grid) return pend(kg, () => gridOf(T.v));
    const cw = 72, chh = 96, gw = OPTS.length * cw, gap = 10, x0 = Math.round((1280 - (4 * gw + 3 * gap) + 20) / 2), y0 = 126, rh = 104;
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
    fitText('Górny rząd: Dziś / nowe dla każdego wariantu (Staff C i Binder A wybrane, Glyphs: Twój wybór czapki albo zastępczo R3), 2× i pod spodem 1:1. Dolny rząd: tłum w 1:1. Klawisz T: tłum dzisiejszy / nowy.', 24, 86, 1232, 11.5, '#c9d3e6', 'left', '600');
    btn('crowd', ST.crowdToday ? 'Tłum: dzisiejszy strój' : 'Tłum: nowy strój', 1060, 96, 196, 22, ST.crowdToday, 11, 'T');
    if (!Lr) return pend(k, () => lineupOf());
    const zw = CW * 2, zh = CH * 2 - 40, gap = 12, x0 = Math.round((1280 - (6 * zw + 5 * gap)) / 2), y0 = 130;
    const lab = v => v === 'staff' ? 'C Odłamki ✓' : v === 'summoner' ? 'A Ciężki łańcuch ✓' : OLAB(eff('glyphs')) + ' ' + topic('glyphs').opts[eff('glyphs')][0] + (PICK.glyphs ? ' ✓' : ' (zast.)');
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
    text('HD-086, makieta 4: czapka Glyphs (Kamienie run)', 24, 64, 20, '#ffffff', 'left', '800');
    wrapText('Runda 3: Glyphs C Kamienie run. Twoja uwaga: zachować kamień-pompon, czapka bardziej spiczasta. R3 = wersja z rundy 3, A / B / C = trzy kształty szpica. Nieruchome klatki z gry 0.97.88, 1:1 przy 2560×1440. Staff C, Binder A i znak C są już wybrane.', 24, 86, 1232, 11.5, '#c9d3e6', 15);
    const T = topic('glyphs'), y = 140;
    text(T.title, 24, y + 13, 13, '#ffe08a', 'left', '800');
    OPTS.forEach((o, j) => { btn('pick|glyphs|' + o, OLAB(o) + ' · ' + T.opts[o][0], 24 + j * 216, y + 20, 208, 22, PICK.glyphs === o, 11.5, KEY[o]); wrapText(T.opts[o][1], 24 + j * 216, y + 56, 204, 10, '#7f8ca6', 12, '600', 5); });
    btn('show|glyphs', 'pokaż →', 900, y + 20, 90, 22, false, 11);
    wrapText('Patrz: ' + T.look + '.', 24, y + 140, 1232, 11, '#9fb0cc', 14, '600', 3);
    wrapText(T.note, 24, y + 186, 1232, 11, '#9fb0cc', 14, '600', 3);
    btn('page|lineup', 'Zestawienie →', 24, 400, 160, 24, false, 11.5);
    btn('page|old', 'Decyzje, na których stoi makieta', 194, 400, 250, 24, false, 11.5);
    wrapText('Nie testowane: ruch (to makieta), Twój GPU (headless Chromium), demon Bindera obok postaci, Duelist i Ranger obok. Strona nic nie zapisuje.', 24, 450, 1232, 11, '#7f8ca6', 14);
  }
  const OLD = [
    'Runda 3 (makieta 3): Glyphs C Kamienie run (spośród Kapelusz / Maska z glifem / Kamienie run / Wypisana szata). Twoja uwaga: kamień-pompon zostaje, czapka bardziej spiczasta.',
    'Runda 1 (makieta 1): Glyphs A Ogon kaptura / B Talizmany / C Torba skryby, wszystkie odrzucone. Twoje uzasadnienie: zwój jest już w tym wariancie (to jego broń), więc strój z papierem go powtarza.',
    'Runda 2 (makieta 2): Staff C Odłamki (okrągły kaptur, naramiennik, szata do kolan, żelazne odłamki za plecami), Binder A Ciężki łańcuch (rogi). Znak w hubie: C Runa klasy (runda 1).',
    'Wniosek z rund 1-2: w spoczynku broń i bliższa ręka zasłaniają cały przód tułowia, więc strój żyje na głowie, plecach i dole szaty. Głowa Glyphs musi różnić się od okrągłego kaptura Staffa i rogów Bindera.',
    'Decyzja 019: wspólne dla klasy paleta Ink i fioletowa poświata. Glif w opcjach to runa klasy, ta sama co znak w hubie.',
    'Decyzja 025 (0.97.83): Glyphs różdżka; w Specialu zwój unosi się przed postacią na wysokości twarzy. Bez zmian.',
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
    btn('page|glyphs', 'Glyphs' + (PICK.glyphs ? ' ✓' : ''), 112, 12, 144, 28, ST.page === 'glyphs', 11.5);
    btn('page|lineup', 'Zestawienie', 262, 12, 144, 28, ST.page === 'lineup', 11.5);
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
    const T = topic(ST.page);
    if (e.code === 'Escape') { ST.page = 'decide'; ST.focus = null; }
    else if (e.code === 'KeyC') copyPicks();
    else if (e.code === 'KeyT' && ST.page === 'lineup') ST.crowdToday = !ST.crowdToday;
    else if (/^Digit[0-3]$/.test(e.code)) { const o = 'RABC'[+e.code[5]]; PICK.glyphs = PICK.glyphs === o ? null : o; }
    else if (!T) return;
    else if (e.code === 'KeyQ' || e.code === 'KeyW' || e.code === 'KeyE' || e.code === 'KeyR') ST.pose = 'QWER'.indexOf(e.code[3]);
    else if (e.code === 'ArrowLeft') ST.ang = Math.max(0, ST.ang - 1);
    else if (e.code === 'ArrowRight') ST.ang = Math.min(ANGLES.length - 1, ST.ang + 1);
    else if (e.code === 'KeyV') ST.view = ST.view === 'cmp' ? 'grid' : 'cmp';
    else if (e.code === 'KeyF') ST.fx = !ST.fx;
  });
  window.__HD086 = { PICK, DEF, ST, TOPICS, CACHE, gridOf, bigOf, lineupOf, applyLooks };
  HD.setManual(true); G.state = 'title';
})();
