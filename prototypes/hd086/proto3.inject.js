// HD-086 stage 2, prototype 3 (2026-11-10): prototype 2d + the class runes (mockup 5's set A: the ring with four ticks and the class glyph, for the Duelist,
// the Ranger and the Occultist) behind the hub card figures, and the figure clipped to its card (the shards, the Glyphs stone and Binder's shackle stuck out).
// python prototypes/game-proto.py prototypes/hd086/proto3.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.88)
// Every pick of HD-086 is in here: Staff C Shards, Binder A Heavy chain, Glyphs C Rune stones, the dangling parts on the signed, sprung drag, runes A.
(() => {
  variantOpen = () => true;
  Sfx.play = () => {};
  const BASE_LOOKS = { staff: LOOKS.staff, glyphs: LOOKS.glyphs, summoner: LOOKS.summoner };
  const UI = { page: 'list', fx: true, err: '', god: true, nu: true, hv: 0 };

  // ----------------------------------------------------------------------------------------------------------------- the picked looks (from mockup2.inject.js)
  const OL = () => COLORS.outline;
  const IRON = ['#c3c9de', '#6c7592', '#262b40'];
  const S = (r, a) => a.map(([x, y]) => [x * r, y * r]);
  function fillPts(pts, fill, lw = 1.2, smooth = false) { if (smooth) smoothShape(ctx, pts); else lookPoly(pts); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); }
  function sparkArc(x0, y0, x1, y1, a) {
    glow((x0 + x1) / 2, (y0 + y1) / 2, 6, LOOK_RUNE, a * 0.7);
    ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.lineTo(lerp(x0, x1, 0.35) - 1.2, lerp(y0, y1, 0.35) - 1.2); ctx.lineTo(lerp(x0, x1, 0.65) + 1.2, lerp(y0, y1, 0.65) + 1.0); ctx.lineTo(x1, y1); ctx.stroke();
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
  // 2c (Maciej: "the links jump and seem to vanish while moving"): chain() sizes each segment by its length, so a swinging segment gained and lost
  // links and the oval / edge-on parity flipped. chainN lays a FIXED number of links along the whole polyline by arc length.
  function chainN(pts, link, N) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1];
    for (let j = 0; j < N; j++) {
      const d = (j + 0.5) / N * tot; let i = 1; while (i < pts.length - 1 && L[i] < d) i++;
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], u = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), a = Math.atan2(y1 - y0, x1 - x0);
      ctx.save(); ctx.translate(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); ctx.rotate(a);
      if (j % 2 === 0) { ctx.beginPath(); ctx.ellipse(0, 0, link * 0.62, link * 0.42, 0, 0, TAU); ctx.lineWidth = link * 0.95; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = link * 0.45; ctx.strokeStyle = IRON[0]; ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(-link * 0.6, 0); ctx.lineTo(link * 0.6, 0); ctx.lineCap = 'round'; ctx.lineWidth = link; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = link * 0.48; ctx.strokeStyle = '#9aa3bf'; ctx.stroke(); }
      ctx.restore();
    }
  }
  function shackle(x, y, R) { ctx.beginPath(); ctx.arc(x, y, R, -0.3, Math.PI * 1.3); ctx.lineCap = 'round'; ctx.lineWidth = R * 0.95 + 1.6; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = R * 0.5; ctx.strokeStyle = IRON[0]; ctx.stroke(); }
  const hoodDefault = E => { const { r, sway } = E; return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]]; };
  const cloakKnee = E => { const { r, trail, hw } = E; return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hw(0)], [r * 0.12, r * 0.74 + hw(1)], [-r * 0.16, r * 0.62 + hw(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hw(3)], [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]]; };
  const STAFF_NEW = {   // Shards
    cls: 'magic', tatters: 2, cloak: cloakKnee, hood: hoodDefault,
    overCloak(E, P) {   // the studded shoulder mantle
      const { r, trail } = E;
      fillPts(S(r, [[-0.02, -0.66], [0.4, -0.5], [0.56, -0.12], [0.3, -0.04], [-0.1, -0.02], [-0.5, 0.02], [-0.8 - trail * 0.02, -0.02], [-0.62, -0.42], [-0.34, -0.6]]), lookGrad(0, -r * 0.6, 0, 0, [P.cloak[1], P.cloak[2], P.cloak[3]]), 1.6, true);
      fillPts(S(r, [[0.0, -0.66], [0.36, -0.52], [0.46, -0.3], [0.1, -0.24], [-0.36, -0.26], [-0.62, -0.3], [-0.5, -0.52], [-0.28, -0.64]]), lookGrad(0, -r * 0.66, 0, -r * 0.24, [P.hood[1], P.hood[2]]), 1.3, true);
      for (const [x, y] of [[0.36, -0.12], [0.02, -0.06], [-0.4, -0.04]]) { circlePath(ctx, x * r, y * r, 1.2); ctx.fillStyle = IRON[0]; ctx.fill(); outline(0.8); }
    },
    back(E) {   // three iron shards floating behind the head and the back, bobbing, a faint spark chaining them
      const { r, t } = E, sway = Math.sin(t * 3) * 2 + dragX(E) * 0.25;   // 2d: the signed, sprung drag (E.sway carries the unsigned trail)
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
  const BIN_NEW = {   // Horns + Heavy chain
    cls: 'magic', tatters: 5, cloak: cloakKnee, hood: hoodDefault,
    overCloak2(E, P) { horn(E.r, -2.2 - E.sway * 0.3, 1.2, P.acc[2]); },
    overHood(E, P) { horn(E.r, -E.sway * 0.3, 0, lookGrad(0, -E.r * 1.6, 0, -E.r * 1.1, [P.acc[0], P.acc[1]])); },
    overCloak(E) {
      const { r, t } = E, sw = Math.sin(t * 3) * 1.4 - dragX(E) * 0.5;   // 2c: the signed, sprung drag (was the unsigned E.trail)
      chain(S(r, [[-0.66, 0.06], [-0.26, 0.16], [0.16, 0.16], [0.46, 0.06]]), 3.8);
      chainN([[-r * 0.5, r * 0.12], [-r * 0.56 + sw * 0.4, r * 0.46], [-r * 0.62 + sw, r * 0.8]], 3.8, 3);   // 2c: a fixed count (links no longer pop)
      shackle(-r * 0.62 + sw, r * 0.8 + 3.6, 3.1);
    },
  };
  // Glyphs C Rune stones (mockup3.inject.js): a hood whose long drooping tip carries a rune stone, three stones on cords at the back hip, the floor robe
  const STONE = ['#a9a4b8', '#6a6578', '#2e2a38'];
  function runeStone(x, y, s, t, ph) {
    fillPts([[x - s, y - s * 0.6], [x - s * 0.3, y - s * 1.1], [x + s * 0.8, y - s * 0.8], [x + s, y + s * 0.4], [x + s * 0.2, y + s * 1.1], [x - s * 0.9, y + s * 0.7]], lookGrad(x - s, y - s, x + s, y + s, STONE), 1.1, true);
    lookAdd(() => glow(x, y, s * 1.4, LOOK_RUNE, 0.3));
    ctx.strokeStyle = `rgba(214,196,255,${0.75 + 0.2 * Math.sin(t * 3 + ph)})`; ctx.lineWidth = 0.7; ctx.lineCap = 'round'; const g = s * 0.55;
    ctx.beginPath(); ctx.moveTo(x, y - g); ctx.lineTo(x + g * 0.7, y); ctx.lineTo(x, y + g); ctx.lineTo(x - g * 0.7, y); ctx.closePath(); ctx.moveTo(x - g, y); ctx.lineTo(x + g, y); ctx.stroke();
  }
  // The cap's tip after Maciej's prototype-2 note ("the pompom's physics is wrong when moving backwards"): the game's E.trail is unsigned (speed only),
  // so a backpedalling figure (aiming one way, walking the other) still streamed the tip backwards, into the motion. Here the drag is signed along the
  // facing (forward: the tip streams back; backwards: it swings forward and lifts) and goes through a damped spring, so the stone lags and overshoots a
  // little when the direction flips. State: a WeakMap keyed by the player on the simulation clock (G.clock), like OCC_POSE; nothing on G.
  const CAP = new WeakMap();
  function dragX(E) {   // the signed, sprung drag (body units): + moving forward, - backpedalling; 0 on the hub card
    const p = G.player;
    if (!p || G.state !== 'play') return 0;
    let S = CAP.get(p); if (!S) CAP.set(p, S = { clk: G.clock, x: 0, v: 0 });
    const dt = clamp(G.clock - S.clk, 0, 0.05); S.clk = G.clock;   // the same tick drawn twice gets dt 0
    const f = p.vx * E.fx, tgt = Math.sign(f) * Math.min(Math.abs(f), 700) * 0.035;
    if (dt > 0) { S.v += (70 * (tgt - S.x) - 10 * S.v) * dt; S.x += S.v * dt; }
    return S.x;
  }
  function capDrag(E) { const x = dragX(E); return { s: Math.sin(E.t * 3) * 2 + x * 0.32, lift: Math.max(0, -x) * 0.3 }; }
  const GLY_NEW = {
    cls: 'magic', tatters: 2, cloak: LOOK_TALLCOWL.cloak,
    hood(E) { const { r, sway } = E, { s, lift } = capDrag(E); return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.62 - sway, -r * 1.06], [-r * 1.0 - s * 1.5, -r * 1.22 - lift * 0.6], [-r * 1.3 - s * 1.9, -r * 1.0 - lift], [-r * 0.9 - s * 1.3, -r * 1.36 - lift * 0.6], [-r * 0.2, -r * 1.34], [r * 0.3, -r * 1.24]]; },
    overHood(E) { const { r, t } = E, { s, lift } = capDrag(E); runeStone(-r * 1.32 - s * 1.9, -r * 0.88 - lift, 3.4, t, 0); },
    overCloak(E) {
      const { r, t } = E, d = dragX(E);   // 2d: the signed, sprung drag
      ctx.beginPath(); ctx.moveTo(-r * 0.66, r * 0.12); ctx.quadraticCurveTo(-r * 0.05, r * 0.22, r * 0.46, r * 0.08); ctx.lineCap = 'round'; ctx.strokeStyle = OL(); ctx.lineWidth = 3.8; ctx.stroke(); ctx.strokeStyle = '#3a2f5c'; ctx.lineWidth = 1.8; ctx.stroke();
      [[-0.56, 0.42, 0], [-0.38, 0.56, 1.3], [-0.2, 0.44, 2.6]].forEach(([x, len, ph]) => {
        const sw = Math.sin(t * 3 + ph) * 1.2 - d * 0.4, x0 = x * r, y0 = r * 0.15, x1 = x0 + sw, y1 = y0 + len * r;
        ctx.strokeStyle = '#1a1033'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1 - 3); ctx.stroke();
        runeStone(x1, y1, 2.8, t, ph);
      });
    },
  };
  function setLooks(nu) { LOOKS.staff = nu ? STAFF_NEW : BASE_LOOKS.staff; LOOKS.glyphs = nu ? GLY_NEW : BASE_LOOKS.glyphs; LOOKS.summoner = nu ? BIN_NEW : BASE_LOOKS.summoner; SIGN_NEW = nu; }

  // the class runes, set A (mockup5.inject.js): white strokes on a layer, filled with the class colour like today's weapon sign; 0.8 of the sign size so
  // the ring (41 units with the ticks) stays inside the 82 px card; line art is thinner than the filled weapon, so 1.3x alpha (violet 1.6x as before)
  let SIGN_NEW = false, SCV = null;
  const GLYPH = {
    blade(g) { g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 21); g.moveTo(-12, 7); g.lineTo(12, 7); g.moveTo(-7, -13); g.lineTo(0, -22); g.lineTo(7, -13); g.stroke(); },
    bow(g) { const a0 = Math.PI * 0.62, a1 = Math.PI * 1.38; g.beginPath(); g.arc(9, 0, 22, a0, a1); g.lineTo(9 + 22 * Math.cos(a0), 22 * Math.sin(a0)); g.moveTo(-19, 0); g.lineTo(21, 0); g.moveTo(13, -7); g.lineTo(21, 0); g.lineTo(13, 7); g.stroke(); },
    staff(g) { g.beginPath(); g.moveTo(0, -21); g.lineTo(14, 0); g.lineTo(0, 21); g.lineTo(-14, 0); g.closePath(); g.moveTo(-21, 0); g.lineTo(21, 0); g.stroke(); },
  };
  const origSign = drawWeaponSign;
  drawWeaponSign = function (w, x, y, s, rgb, a) {
    if (!SIGN_NEW || !GLYPH[w]) return origSign(w, x, y, s, rgb, a);
    if (!SCV) SCV = document.createElement('canvas');
    const sx = SCV.getContext('2d'), m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1, R = Math.ceil(46 * s * k);
    if (SCV.width !== 2 * R) SCV.width = SCV.height = 2 * R;
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, 2 * R, 2 * R);
    sx.setTransform(k * s * 0.8, 0, 0, k * s * 0.8, R, R);
    sx.lineCap = 'round'; sx.lineJoin = 'round'; sx.strokeStyle = '#fff';
    sx.lineWidth = 4.5; sx.beginPath(); sx.arc(0, 0, 30, 0, TAU); sx.stroke();
    sx.lineWidth = 4; for (let i = 0; i < 4; i++) { const q = Math.PI / 4 + i * Math.PI / 2; sx.beginPath(); sx.moveTo(Math.cos(q) * 34, Math.sin(q) * 34); sx.lineTo(Math.cos(q) * 41, Math.sin(q) * 41); sx.stroke(); }
    sx.lineWidth = 5; GLYPH[w](sx);
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = `rgb(${rgb})`; sx.fillRect(0, 0, 2 * R, 2 * R);
    ctx.save(); ctx.globalAlpha *= a * (rgb === CLASS_RGB.magic ? 1.6 : 1.3); ctx.drawImage(SCV, x - R / k, y - R / k, 2 * R / k, 2 * R / k); ctx.restore();
  };
  // the figure clipped to its card: drawClassMedallion is only called by the hub card (cx = card x + 44, cy = card middle; the card is 360 x 82, radius 12)
  const origMedal = drawClassMedallion;
  drawClassMedallion = function (w, v, cx, cy, sel) {
    if (!SIGN_NEW) return origMedal(w, v, cx, cy, sel);
    ctx.save(); roundRectPath(ctx, cx - 44 + 1, cy - 41 + 1, 360 - 2, 82 - 2, 11); ctx.clip();
    try { origMedal(w, v, cx, cy, sel); } finally { ctx.restore(); }
  };

  // ----------------------------------------------------------------------------------------------------------------- live scenes
  function base(v) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = 'staff'; HD.Save.data.variants.staff = v === 'staff' ? null : v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; return p;
  }
  // segments of [held keys, ticks]; M0 = Attack held, M2 = Special pressed on the first tick, R / L = walk, D = dash on the first tick; 'free' = the body moves
  const SEQ = [
    ['Seria pocisków', [[['M0'], 70], [[], 34]]], ['Special', [[['M2'], 2], [[], 110]]], ['Chód + seria', [[['R', 'M0'], 50], [['L'], 40], [[], 20]], true],
    ['Dash w tę i z powrotem', [[['R'], 16], [['R', 'D'], 14], [[], 30], [['L'], 16], [['L', 'D'], 14], [[], 36]], true],
    ['Cofanie (cel 20° / 160°)', [[['L'], 60], [[], 30], [['R'], 40], [[], 24]], true],
  ];
  const VARS = [
    { id: 'staff', v: 'staff', name: 'Staff · Odłamki', items: ['sShards', 'sBody'], note: 'Okrągły kaptur, nabijany naramiennik, szata do kolan; za głową i plecami trzy żelazne odłamki unoszą się i bujają, łączy je słaba iskra. Odłamki podążają za ciałem (dash, bieg), bez własnej fizyki.' },
    { id: 'glyphs', v: 'glyphs', name: 'Glyphs · Kamienie run', items: ['gCap', 'gStones'], note: 'Kaptur z długim szpicem opadającym do tyłu, na końcu kamień z runą (pompon); trzy kamienie run na sznurkach u tylnego biodra; szata do ziemi. Bez papieru: zwój to broń. Special (W) pokazuje zwój w powietrzu przed twarzą.' },
    { id: 'summoner', v: 'summoner', name: 'Binder · Ciężki łańcuch', items: ['bChain', 'bDemon'], note: 'Rogi i poszarpane strzępy; gruby łańcuch w pasie, długi koniec zwisa z tylnego biodra poniżej szaty i kołysze się z biegiem. Special przywołuje demona C2: sprawdź, czy postać nie myli się z nim.' },
  ];
  const ITEMS = {
    sShards: 'Staff: odłamki w ruchu (bujanie, iskra, dash)', sBody: 'Staff: kaptur, naramiennik, szata do kolan',
    bChain: 'Binder: łańcuch w ruchu (kołysanie, dash)', bDemon: 'Binder obok demona (rogi, kościane akcenty)',
    gCap: 'Glyphs: kaptur z kamieniem-pomponem (bieg, dash)', gStones: 'Glyphs: kamienie u biodra w ruchu', runes: 'Hub: runy klas A (Duelist, Ranger, Occultist)', clip: 'Hub: postać przycięta do karty',
  };
  const LOOK = { sShards: 'czy bujanie odłamków nie rozprasza i nie myli się z pociskiem; czy iskra nie miga za mocno', sBody: 'czy krótsza szata i naramiennik dobrze wyglądają w biegu',
    bChain: 'poprawione: stała liczba ogniw (nie przeskakują, nie znikają); koniec łańcucha z kierunkowym oporem jak pompon Glyphs (Cofanie, T)', bDemon: 'po Specialu: czy w 1:1 odróżniasz siebie od demona',
    gCap: 'poprawione: przy cofaniu (Chód + seria przy 160°, dash przy 20°) szpic przechyla się do przodu i unosi; przy zmianie kierunku kamień lekko się spóźnia', gStones: 'czy kamienie czytają się jako kamienie run (pułapki), a nie jako plamy światła; czy nie gryzą się ze zwojem w Specialu', runes: 'Hub (H, potem Q W E): czy runy czytają się za postacią, jak jedna rodzina, i czy przezroczystość jest dobra', clip: 'Hub: czy przycięte odłamki, kamień Glyphs i kajdany Bindera wyglądają dobrze (N pokazuje dziś)' };
  const VERDICT = {};
  const SHOW = { sShards: ['staff', 3], sBody: ['staff', 2], bChain: ['summoner', 4], bDemon: ['summoner', 1], gCap: ['glyphs', 4], gStones: ['glyphs', 2], runes: ['hub', 0], clip: ['hub', 2] };
  const LIVE = { seq: 0, ang: 2, speed: 1, paused: false, tick: 0, acc: 0, last: 0, key: '', stepOnce: false, play: null, hub: false, flat: [] };
  const ANGLES = [-90, -40, 20, 75, 160, 'spin'];
  const angName = a => a === 'spin' ? 'obrót' : a + '°';
  function flatSeq() { const out = []; for (const [keys, n] of SEQ[LIVE.seq][1]) for (let i = 0; i < n; i++) out.push({ keys, first: i === 0 }); return out; }
  function sceneStart(V) { base(V.v); LIVE.tick = 0; LIVE.flat = flatSeq(); }
  function aimAngle() { const a = ANGLES[LIVE.ang]; return a === 'spin' ? (LIVE.tick / Math.max(1, LIVE.flat.length)) * TAU - Math.PI / 2 : a * Math.PI / 180; }
  function sceneStep(V) {
    if (LIVE.tick >= LIVE.flat.length) sceneStart(V);
    const st = LIVE.flat[LIVE.tick], a = aimAngle(), p = G.player, free = SEQ[LIVE.seq][2];
    Input.down.clear();
    for (const k of st.keys) {
      if (k === 'M0') { Input.down.add('Mouse0'); if (st.first) Input.attackAt = G.clock; }
      if (k === 'M2') { Input.down.add('Mouse2'); if (st.first) Input.specialAt = G.clock; }
      if (k === 'R') Input.down.add('KeyD'); if (k === 'L') Input.down.add('KeyA');
      if (k === 'D' && st.first) Input.dashAt = G.clock;
    }
    Input.mouseX = p.x + Math.cos(a) * 240; Input.mouseY = p.y + Math.sin(a) * 240;
    HD.step(1);
    if (!free || LIVE.tick === 0) { p.x = p.px = 640; p.y = p.py = 400; }
    if (!UI.fx) G.particles.length = 0;
    LIVE.tick++;
  }
  const CW = 130, CH = 104, BELOW = 26;
  const OFF = {};
  function offCanvas(id, w, h) { let o = OFF[id]; if (!o || o.width !== w || o.height !== h) { o = OFF[id] = document.createElement('canvas'); o.width = w; o.height = h; } return o; }
  function liveCrop(id, nu, zoom) {
    const p = G.player;
    const win = { x0: p.x - CW / 2 - 8 * lookSide(p), y0: p.y - (CH - BELOW), w: CW, h: CH };
    const Sx = View.scale * View.dpr * zoom, o = offCanvas(id, Math.round(win.w * Sx), Math.round(win.h * Sx));
    const saved = ctx; ctx = o.getContext('2d'); setLooks(nu);
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, o.width, o.height);
      ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
      ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
      ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
      drawWorld(1); ctx.restore();
    } finally { ctx = saved; setLooks(false); }
    return o;
  }

  // ----------------------------------------------------------------------------------------------------------------- page
  const HIT = [];
  const btn = (id, label, x, y, w, h, on, size = 13, key = '', col) => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? (col ? col[0] : 'rgba(255,224,138,0.22)') : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? (col ? col[1] : '#ffe08a') : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (key) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, 18, h - 6); fitText(key, x + 12, y + h / 2 + 4, 16, 10, '#c9d3e6', 'center', '800'); }
    fitText(label, x + (key ? 11 : 0) + w / 2, y + h / 2 + size * 0.36, w - 8 - (key ? 22 : 0), size, on ? (col ? col[1] : '#ffe08a') : '#dfe6f2', 'center', '800');
  };
  function wrapText(str, x, y, maxW, size, color, lh, weight = '600') {
    ctx.font = `${weight} ${size}px ${FONT_UI}`; const words = str.split(' '); let line = '', n = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; line = w; ctx.font = `${weight} ${size}px ${FONT_UI}`; } else line = t; }
    if (line) { text(line, x, y + n * lh, size, color, 'left', weight); n++; } return n;
  }
  const OKC = ['rgba(120,230,150,0.2)', '#8af0a8'], FIXC = ['rgba(255,140,110,0.2)', '#ffab8f'];
  function verdictBtns(k, x, y, w) {
    const bw = Math.floor((w - 4) / 2);
    btn('vd|' + k + '|ok', 'ok', x, y, bw, 22, VERDICT[k] === 'ok', 11, '', OKC);
    btn('vd|' + k + '|fix', 'popraw', x + bw + 4, y, bw, 22, VERDICT[k] === 'fix', 11, '', FIXC);
  }
  const SHORT = { sShards: 'Staff odłamki', sBody: 'Staff kaptur/naramiennik/szata', bChain: 'Binder łańcuch', bDemon: 'Binder obok demona', gCap: 'Glyphs kaptur', gStones: 'Glyphs kamienie', runes: 'runy klas', clip: 'przycięcie na karcie' };
  function copyLine() { return 'HD-086 prototyp 3: ' + Object.keys(ITEMS).map(k => SHORT[k] + ' ' + (VERDICT[k] === 'fix' ? 'popraw' : VERDICT[k] === 'ok' ? 'ok' : '?')).join(', '); }
  let toast = { t: -1e9, s: '' };
  function copyNow() {
    const s = copyLine(); let ok = false;
    try { const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e) { ok = false; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(() => { toast = { t: performance.now(), s: 'Skopiowano: ' + s }; }).catch(() => { if (!ok) showBox(s); });
    else if (!ok) showBox(s);
    toast = { t: performance.now(), s: ok ? 'Skopiowano: ' + s : 'Kopiowanie…' };
  }
  function showBox(s) {
    let ta = document.getElementById('hd086copy'); if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd086copy'; Object.assign(ta.style, { position: 'fixed', left: '20%', top: '40%', width: '60%', height: '60px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); ta.addEventListener('blur', () => ta.remove()); }
    ta.value = s; ta.focus(); ta.select(); toast = { t: performance.now(), s: 'Schowek zablokowany: zaznaczony tekst, Ctrl+C' };
  }
  function bottomBar() {
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 676, 1280, 44);
    fitText(copyLine(), 24, 693, 1060, 11.5, '#ffe08a', 'left', '800');
    btn('copy', 'Kopiuj oceny', 1100, 680, 156, 22, false, 12, 'C');
    fitText('↑ ↓ strona · Q W E R T sekwencja · ← → kąt · Spacja pauza · . krok · 1 / 2 / 3 prędkość · F efekty · H hub · P zagraj · N dziś / nowe (hub, gra) · Esc lista · C kopiuj', 24, 711, 1232, 11, '#7f8ca6', 'left', '700');
    if (performance.now() - toast.t < 2600) { ctx.fillStyle = 'rgba(20,16,30,0.95)'; ctx.fillRect(240, 630, 800, 34); ctx.strokeStyle = '#8af0a8'; ctx.strokeRect(240.5, 630.5, 799, 33); fitText(toast.s, 640, 652, 780, 12, '#8af0a8', 'center', '800'); }
  }
  function pageList() {
    text('HD-086, prototyp 3: wygląd Occultista w ruchu + runy klas w hubie', 24, 72, 20, '#ffffff', 'left', '800');
    wrapText('Twoje wybory z makiet: Staff C Odłamki, Binder A Ciężki łańcuch (rogi z rundy 1), Glyphs C Kamienie run (czapka z rundy 3), wiszące części na oporze ze znakiem (2b-2d); w hubie runy klas A (Pierścień) dla wszystkich klas i postać przycięta do karty. Prawdziwa gra 0.97.88 w pętli (seria, Special, chód, dash); każda klatka rysowana dwa razy: „Dziś” i „Nowe”, 2,6× i 1:1. „Hub” (H) to prawdziwy hub z nowym wyglądem i runą, „Zagraj” (P) zwykły pokój; w obu N przełącza dziś / nowe.', 24, 96, 1232, 12.5, '#c9d3e6', 16);
    text('Do oceny (ok / popraw):', 24, 176, 14, '#ffe08a', 'left', '800');
    Object.keys(ITEMS).forEach((k, i) => {
      const y = 190 + i * 36;
      fitText(ITEMS[k], 24, y + 15, 380, 12.5, '#ffffff', 'left', '800');
      verdictBtns(k, 414, y, 200);
      btn('show|' + k, 'pokaż →', 624, y, 80, 22, false, 11);
      fitText(LOOK[k], 716, y + 15, 540, 10.5, '#9fb0cc', 'left', '700');
    });
    VARS.forEach((V, i) => btn('page|' + V.id, V.name, 24 + i * 230, 500, 220, 26, false, 12));
    btn('hub', 'Hub (prawdziwy)', 714, 500, 200, 26, false, 12, 'H');
    btn('play', 'Zagraj (prawdziwy pokój)', 924, 500, 240, 26, false, 12, 'P');
    wrapText('Odłamki i łańcuch bujają się na zegarze animacji ciała (jak strzępy szaty) i odchylają z prędkością (dash, bieg); nie mają własnej fizyki. W buildzie to będą wpisy LOOKS na tych samych hookach, bez zmian w rozgrywce.', 24, 550, 1232, 11.5, '#c9d3e6', 15);
    fitText('Testowane tylko w headless Chromium (bez GPU, bez dźwięku): płynność na Twoim komputerze nie jest sprawdzona; strona rysuje świat 4 razy na klatkę.', 24, 652, 1232, 11.5, '#7f8ca6', 'left', '600');
  }
  function pageVariant(V) {
    if (LIVE.key !== V.id + '|' + LIVE.seq + '|' + LIVE.ang) { LIVE.key = V.id + '|' + LIVE.seq + '|' + LIVE.ang; sceneStart(V); }
    const now = performance.now(), dt = Math.min(0.1, (now - (LIVE.last || now)) / 1000); LIVE.last = now;
    const mx = Input.mouseX, my = Input.mouseY, held = [...Input.down];
    if (!LIVE.paused) { LIVE.acc += dt * 60 * LIVE.speed; let n = 0; while (LIVE.acc >= 1 && n++ < 6) { LIVE.acc -= 1; sceneStep(V); } if (LIVE.acc > 1) LIVE.acc = 0; }
    else if (LIVE.stepOnce) { LIVE.stepOnce = false; sceneStep(V); }
    Input.mouseX = mx; Input.mouseY = my; Input.down.clear(); held.forEach(k => Input.down.add(k));
    const cT3 = liveCrop('T3', false, 2.6), cN3 = liveCrop('N3', true, 2.6), cT1 = liveCrop('T1', false, 1), cN1 = liveCrop('N1', true, 1);
    text(V.name, 24, 66, 18, '#ffffff', 'left', '800');
    wrapText(V.note, 24, 86, 1232, 11.5, '#c9d3e6', 14);
    let x = 24; const y = 112;
    SEQ.forEach((s, i) => { btn('seq|' + i, s[0], x, y, 150, 22, LIVE.seq === i, 10.5, 'QWERT'[i]); x += 154; }); x += 8;
    ANGLES.forEach((a, i) => { btn('ang|' + i, angName(a), x, y, 50, 22, LIVE.ang === i, 11); x += 54; });
    const sx = 1256 - 280;
    [1, 0.5, 0.25].forEach((s, i) => btn('spd|' + s, s === 1 ? '1×' : s === 0.5 ? '½×' : '¼×', sx + i * 50, 50, 46, 22, LIVE.speed === s, 11));
    btn('pause', LIVE.paused ? '▶' : '❚❚', sx + 150, 50, 30, 22, LIVE.paused, 11);
    btn('fx', UI.fx ? 'efekty: wł.' : 'efekty: wył.', sx + 184, 50, 96, 22, UI.fx, 11, 'F');
    const cw = Math.round(CW * 2.6), ch = Math.round(CH * 2.6), gap = 22, x0 = 24, y0 = 140;
    [['Dziś (gra 0.97.88)', cT3, cT1], [V.same ? 'Nowe (bez zmian, to samo)' : 'Nowe', cN3, cN1]].forEach(([lab, big, small], i) => {
      const xx = x0 + i * (cw + gap);
      fitText(lab, xx + cw / 2, y0 + 12, cw, 12.5, i ? '#ffe08a' : '#9fb0cc', 'center', '800');
      ctx.drawImage(big, xx, y0 + 20, cw, ch); ctx.strokeStyle = i ? 'rgba(255,224,138,0.6)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xx + 0.5, y0 + 20.5, cw - 1, ch - 1);
      text('2,6×', xx + 8, y0 + 36, 11, 'rgba(255,255,255,0.5)', 'left', '800');
      ctx.drawImage(small, xx + (cw - CW) / 2, y0 + 28 + ch, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.strokeRect(xx + (cw - CW) / 2 + 0.5, y0 + 28.5 + ch, CW - 1, CH - 1);
      text('1:1', xx + (cw - CW) / 2 - 26, y0 + 40 + ch, 10.5, 'rgba(255,255,255,0.6)', 'left', '800');
    });
    const rx = x0 + 2 * cw + gap + 22;
    text('Ocena w ruchu', rx, y0 + 12, 14, '#ffe08a', 'left', '800');
    V.items.forEach((k, i) => {
      const yy = y0 + 28 + i * 92;
      wrapText(ITEMS[k], rx, yy + 14, 1256 - rx, 12.5, '#ffffff', 15, '800');
      verdictBtns(k, rx, yy + 34, 1256 - rx);
      wrapText('Patrz: ' + LOOK[k], rx, yy + 72, 1256 - rx, 10.5, '#9fb0cc', 13, '700');
    });
    wrapText('takt ' + LIVE.tick + ' / ' + LIVE.flat.length + '  ·  ' + SEQ[LIVE.seq][0] + '  ·  cel ' + angName(ANGLES[LIVE.ang]) + '  ·  ' + (LIVE.speed === 1 ? '1×' : LIVE.speed === 0.5 ? '½×' : '¼×'), rx, 630, 1256 - rx, 11.5, '#9fb0cc', 14, '700');
  }
  const HV = ['staff', 'glyphs', 'summoner'], HVN = { staff: 'Staff', glyphs: 'Glyphs', summoner: 'Binder' };
  function startHub(i) {
    UI.hv = i; const v = HV[i];
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = 'staff'; HD.Save.data.variants.staff = v === 'staff' ? null : v;
    HD.setManual(false); G.state = 'hub'; G.classOpen = null; G.pactOpen = false; G.weekOpen = false; G.tip = null;
    LIVE.hub = true; LIVE.play = null; Input.down.clear();
  }
  function startPlay(V) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = 'staff'; HD.Save.data.variants.staff = V.v === 'staff' ? null : V.v;
    HD.setBot(false); HD.newRun(1 + (Date.now() % 997)); G.state = 'play'; HD.setGod(UI.god !== false); HD.setManual(false);
    LIVE.play = V; LIVE.hub = false; LIVE.key = ''; Input.down.clear();
  }
  function stopLive() { LIVE.play = null; LIVE.hub = false; HD.setManual(true); G.state = 'title'; Input.down.clear(); LIVE.key = ''; }
  const ORIG_RENDER = render;
  render = function (alpha) {
    if (LIVE.play || LIVE.hub) {
      setLooks(UI.nu); try { ORIG_RENDER(alpha); } finally { setLooks(false); }
      const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
      const msg = LIVE.hub ? 'Prototyp HD-086: hub · ' + HVN[HV[UI.hv]] + ' (Q W E) · ' + (UI.nu ? 'NOWE' : 'dziś') + ' (N) · P / Esc = wróć'
        : 'Prototyp HD-086: ' + LIVE.play.name + ' · ' + (UI.nu ? 'NOWE' : 'dziś') + ' (N) · nieśmiertelność ' + (UI.god !== false ? 'wł.' : 'wył.') + ' (G) · P = wróć';
      ctx.fillStyle = 'rgba(10,8,18,0.8)'; ctx.fillRect(390, 4, 500, 20);
      fitText(msg, 640, 18, 490, 11.5, '#ffe08a', 'center', '800');
      return;
    }
    HIT.length = 0;
    if (View.staticDirty || !staticCanvas) buildStatic();
    const V = VARS.find(q => q.id === UI.page);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|list', 'Lista', 24, 12, 80, 28, UI.page === 'list', 13);
    VARS.forEach((q, i) => btn('page|' + q.id, q.name, 112 + i * 216, 12, 210, 28, UI.page === q.id, 12.5));
    btn('hub', 'Hub', 1036, 12, 106, 28, false, 13, 'H');
    btn('play', 'Zagraj', 1150, 12, 106, 28, false, 13, 'P');
    try { if (V) pageVariant(V); else pageList(); } catch (e) { UI.err = String(e && e.message || e); console.error(e); }
    if (UI.err) text('Błąd: ' + UI.err, 24, 664, 12, '#ff8a8a', 'left', '800');
    bottomBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { UI.page = a; LIVE.seq = 0; LIVE.key = ''; }
    else if (k === 'seq') { LIVE.seq = +a; LIVE.key = ''; } else if (k === 'ang') { LIVE.ang = +a; LIVE.key = ''; }
    else if (k === 'spd') LIVE.speed = +a; else if (k === 'pause') LIVE.paused = !LIVE.paused; else if (k === 'fx') UI.fx = !UI.fx;
    else if (k === 'vd') VERDICT[a] = VERDICT[a] === b ? undefined : b;
    else if (k === 'show') { const [pg, sq] = SHOW[a]; if (pg === 'hub') startHub(sq); else { UI.page = pg; LIVE.seq = sq; LIVE.key = ''; LIVE.speed = 0.5; LIVE.paused = false; } }
    else if (k === 'copy') copyNow(); else if (k === 'play') startPlay(VARS.find(q => q.id === UI.page) || VARS[0]); else if (k === 'hub') startHub(UI.page === 'summoner' ? 2 : UI.page === 'glyphs' ? 1 : 0);
  }
  canvas.addEventListener('mousedown', e => { if (LIVE.play || LIVE.hub) return; const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd086copy') return;
    if (LIVE.hub) {
      if (e.code === 'KeyP' || e.code === 'Escape') { stopLive(); e.stopImmediatePropagation(); }
      else if (e.code === 'KeyN') UI.nu = !UI.nu; else if (e.code === 'KeyQ' || e.code === 'KeyW' || e.code === 'KeyE') startHub('QWE'.indexOf(e.code[3]));
      return;
    }
    if (LIVE.play) { if (e.code === 'KeyP') stopLive(); else if (e.code === 'KeyG') { UI.god = UI.god === false; HD.setGod(UI.god); } else if (e.code === 'KeyN') UI.nu = !UI.nu; return; }
    const ids = ['list', ...VARS.map(q => q.id)], i = ids.indexOf(UI.page), V = VARS.find(q => q.id === UI.page);
    if (e.code === 'Escape') UI.page = 'list';
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { UI.page = ids[clamp(i + (e.code === 'ArrowDown' ? 1 : -1), 0, ids.length - 1)]; LIVE.seq = 0; LIVE.key = ''; }
    else if (e.code === 'KeyC') copyNow();
    else if (e.code === 'KeyP') startPlay(V || VARS[0]);
    else if (e.code === 'KeyH') startHub(UI.page === 'summoner' ? 2 : UI.page === 'glyphs' ? 1 : 0);
    else if (!V) return;
    else if ('KeyQ KeyW KeyE KeyR KeyT'.split(' ').includes(e.code)) { LIVE.seq = 'QWERT'.indexOf(e.code[3]); LIVE.key = ''; }
    else if (e.code === 'ArrowLeft') { LIVE.ang = Math.max(0, LIVE.ang - 1); LIVE.key = ''; }
    else if (e.code === 'ArrowRight') { LIVE.ang = Math.min(ANGLES.length - 1, LIVE.ang + 1); LIVE.key = ''; }
    else if (e.code === 'Space') { e.preventDefault(); LIVE.paused = !LIVE.paused; }
    else if (e.code === 'Period') { LIVE.paused = true; LIVE.stepOnce = true; }
    else if (/^Digit[1-3]$/.test(e.code)) LIVE.speed = [1, 0.5, 0.25][+e.code[5] - 1];
    else if (e.code === 'KeyF') UI.fx = !UI.fx;
  }, true);
  window.__HD086P = { UI, LIVE, VERDICT, VARS, SEQ, copyLine, act, startHub, stopLive, steps: (V, n) => { for (let i = 0; i < n; i++) sceneStep(V); } };
  HD.setManual(true); G.state = 'title';
})();
