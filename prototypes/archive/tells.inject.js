// Mockup (HD-076): the tells of five talents (known issue 162). Stills only; layout of prototypes/README.md (HD-061).
// Round 2 (2026-11-07): Maciej's combined picks of round 1 (A+C, C+B, the shell centred) next to their parts; Epicentre, which he could not open in round 1, still to pick.
//   python prototypes/game-proto.py prototypes/archive/tells.inject.js "Claude outputs/HD-076/sygnaly-runda2.html"
// Every frame is the real game (drawWorld) with a talent set in G.tal; the options are drawn on two hooks: the ground layer (after drawGroundTelegraphs)
// and over the figure (after drawLookPlayer). "Dziś" = the game untouched. Page text is Polish (Maciej's tool); code and comments are English.
(() => {
  const TL = { topic: null, opt: null, f: null, noRim: false };
  const E = 0.42, HI = '235,245,255', MEL = '170,200,255', RAIN = '95,243,255', LEAF = '70,225,175', VIO = '135,95,255', LIL = '217,184,255', BLD = '255,92,110', HOT = '255,214,110', GOLD = '255,230,176';
  const ell = (x, y, rx, a0 = 0, a1 = TAU) => { ctx.beginPath(); ctx.ellipse(x, y, rx, rx * E, 0, a0, a1); };
  const add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const stroke = (w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
  const rim = (x, y, r, rgb, a = 0.8, w = 2.5) => { ell(x, y + 2, r); stroke(w, `rgba(${rgb},${a})`); };
  const dot = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); };

  // ---------------------------------------------------------------------------------------------- the options: g = ground layer, t = over the figure
  const shieldPath = (x, y, s) => { ctx.beginPath(); ctx.moveTo(x, y - 9 * s); ctx.lineTo(x + 7.5 * s, y - 6 * s); ctx.quadraticCurveTo(x + 7 * s, y + 5 * s, x, y + 10 * s); ctx.quadraticCurveTo(x - 7 * s, y + 5 * s, x - 7.5 * s, y - 6 * s); ctx.closePath(); };
  const wardState = f => f.ago < 0.3 ? 'hit' : f.ago < 4.5 ? 'cd' : 'ready';
  const crack = (x, y, a, r0, r1) => {
    ctx.beginPath(); for (let d = r0; d <= r1; d += 9) { const o = Math.sin(d * 0.37 + a * 7) * 4 + Math.sin(d * 0.11 + a) * 2.5, X = x + Math.cos(a) * d - Math.sin(a) * o, Y = y + Math.sin(a) * d + Math.cos(a) * o; d === r0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); }
  };
  const tether = (x0, y0, x1, y1, sag) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); };
  const onTether = (x0, y0, x1, y1, sag, u) => { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag, v = 1 - u; return [v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1]; };
  const SHELL2 = [0, -14, 29, 42], SHELL3 = [4, -14, 29, 42];   // dx, dy, rx, ry: read off the zoomed crop, the figure spans y -44..+16 and x -14..+24 (the staff side); dx follows the facing
  const TELL = {
    foot: {
      A: { rim: false, g(p, f) {   // the rim closes as the window runs out
        const k = f.g / 0.25, rr = p.r + 8 + 22 * k;
        add(() => glow(p.x, p.y + 2, rr + 12, MEL, 0.32));
        rim(p.x, p.y, p.r + 8, HI, 0.5, 1.6); rim(p.x, p.y, rr, HI, 0.95, 3.2);
      } },
      B: { rim: false, g(p, f) {   // three plates, one lost per third of the window
        const k = f.g / 0.25, n = Math.ceil(k * 3), R = p.r + 13;
        add(() => glow(p.x, p.y + 2, R + 8, MEL, 0.24));
        [90, 210, 330].slice(0, n).forEach(c => {
          const a0 = (c - 46) * Math.PI / 180, a1 = (c + 46) * Math.PI / 180;
          ell(p.x, p.y + 2, R, a0, a1); stroke(7, 'rgba(14,20,38,0.85)'); ell(p.x, p.y + 2, R, a0, a1); stroke(4.5, 'rgba(201,211,230,0.98)');
          ell(p.x, p.y, R, a0, a1); stroke(1.4, `rgba(${HI},0.95)`);
        });
      } },
      C: { rim: true, t(p, f) {   // today's rim + a shield over the head that drains
        const k = f.g / 0.25, x = p.x, y = p.y - 68;
        shieldPath(x, y, 1.15); ctx.fillStyle = 'rgba(14,20,38,0.85)'; ctx.fill();
        ctx.save(); shieldPath(x, y, 1.15); ctx.clip(); ctx.fillStyle = `rgb(${HI})`; ctx.fillRect(x - 12, y + 12 - 24 * k, 24, 24 * k); ctx.restore();
        shieldPath(x, y, 1.15); stroke(1.6, `rgba(${HI},0.95)`);
      } },
    },
    rain: {
      A: { rim: false, t(p, f) {   // a little roof of water over the head, only inside
        if (!f.inside) return;
        const x = p.x, y = p.y - 56;
        ctx.beginPath(); ctx.moveTo(x - 29, y + 8); ctx.quadraticCurveTo(x, y - 34, x + 29, y + 8); ctx.quadraticCurveTo(x, y - 12, x - 29, y + 8); ctx.closePath();
        ctx.fillStyle = `rgba(${RAIN},0.32)`; ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 29, y + 8); ctx.quadraticCurveTo(x, y - 34, x + 29, y + 8); stroke(2.2, 'rgba(230,252,255,0.95)');
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 30, y + 11); ctx.lineTo(x + s * 33, y + 21); stroke(1.8, 'rgba(230,252,255,0.9)'); }
      } },
      B: { rim: false, g(p, f) {   // the rain's own edge reads stronger; inside, the circle lights up and your feet answer
        const q = G.rains[0], R = RC().radius;
        if (f.inside) { circlePath(ctx, q.x, q.y, R); ctx.fillStyle = `rgba(${RAIN},0.12)`; ctx.fill(); }
        circlePath(ctx, q.x, q.y, R); stroke(f.inside ? 3.6 : 3, `rgba(${f.inside ? '230,252,255' : RAIN},${f.inside ? 0.95 : 0.8})`);
        if (f.inside) rim(p.x, p.y, p.r + 9, RAIN, 0.95, 2.5);
      } },
      C: { rim: false, g(p, f) {   // a dry patch at your feet, drops bouncing off its edge
        if (!f.inside) return;
        const R = p.r + 16;
        ell(p.x, p.y + 2, R); ctx.fillStyle = 'rgba(8,22,30,0.6)'; ctx.fill(); rim(p.x, p.y, R, RAIN, 0.95, 2.6);
        for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.3, x0 = p.x + Math.cos(a) * (R + 3), y0 = p.y + 2 + Math.sin(a) * (R + 3) * E; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * 7, y0 + Math.sin(a) * 7 * E - 4); stroke(1.8, 'rgba(230,252,255,0.9)'); }
      } },
    },
    ward: (() => {
      const node = (p, f, i, front) => {
        const s = wardState(f), a = 1.1 + i * TAU / 6, sn = Math.sin(a), ck = f.ago / 4.5, u = f.ago / 0.3;
        if ((sn >= 0) !== front) return;
        if (s === 'cd' && i >= Math.floor(ck * 6)) return;
        const R = p.r + 15 + (s === 'hit' ? 70 * u : 0), x = p.x + Math.cos(a) * R, y = p.y - 16 + sn * R * E;
        if (s === 'ready') { add(() => glow(x, y, 11, VIO, 0.75)); dot(x, y, 3.6, `rgb(${LIL})`); dot(x, y, 1.7, '#fff'); }
        else if (s === 'hit') dot(x, y, 3.4 * (1 - u * 0.6), `rgba(${LIL},${1 - u})`);
        else dot(x, y, 2.3, `rgba(${LIL},0.55)`);
      };
      const each = front => (p, f) => { for (let i = 0; i < 6; i++) node(p, f, i, front); };
      const shell = (dx, dy, rx, ry) => ({ rim: false, t(p, f) {
        const s = wardState(f), x = p.x + dx * (Math.cos(p.aim) >= 0 ? 1 : -1), y = p.y + dy;
        if (s === 'ready') {
          ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = `rgba(${VIO},0.2)`; ctx.fill(); stroke(2, `rgba(${LIL},0.95)`);
          ctx.beginPath(); ctx.ellipse(x, y, rx - 6, ry - 6, 0, 3.6, 4.5); stroke(2.4, 'rgba(255,255,255,0.8)');
        } else if (s === 'hit') {
          const u = f.ago / 0.3; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2, X = x + Math.cos(a) * (rx + 46 * u), Y = y + Math.sin(a) * (ry + 46 * u); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(a + 1.7) * 8, Y + Math.sin(a + 1.7) * 8); ctx.lineTo(X + Math.cos(a - 1.1) * 7, Y + Math.sin(a - 1.1) * 7); ctx.closePath(); ctx.fillStyle = `rgba(${LIL},${1 - u})`; ctx.fill(); }
        } else { ell(p.x, p.y + 2, p.r + 10, -Math.PI / 2, -Math.PI / 2 + TAU * f.ago / 4.5); stroke(2, `rgba(${LIL},0.55)`); }
      } });
      return {
        A: { rim: false, g: each(false), t: each(true) },   // six motes round the body (the icon's six dots)
        B: { rim: false, g(p, f) {   // a rune circle on the floor (the Staff rune's triangle)
          const s = wardState(f), R = p.r + 15, x = p.x, y = p.y + 2, tri = () => { ctx.beginPath(); for (let i = 0; i < 3; i++) { const q = -Math.PI / 2 + i * TAU / 3 + 0.2, X = x + Math.cos(q) * R, Y = y + Math.sin(q) * R * E; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.closePath(); };
          if (s === 'ready') { add(() => glow(x, y, R + 10, VIO, 0.5)); ell(x, y, R); stroke(2.6, `rgba(${LIL},0.98)`); ell(x, y, R + 7); stroke(1.3, `rgba(${LIL},0.75)`); tri(); stroke(1.8, `rgba(${LIL},0.95)`); }
          else if (s === 'hit') { const u = f.ago / 0.3; for (let i = 0; i < 5; i++) { const c = i * TAU / 5 + 0.4, ox = Math.cos(c) * 16 * u, oy = Math.sin(c) * 16 * u * E; ell(x + ox, y + oy, R, c - 0.42, c + 0.42); stroke(2.6, `rgba(${LIL},${1 - u})`); } }
          else { ell(x, y, R); stroke(1.2, `rgba(${LIL},0.2)`); ell(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * f.ago / 4.5); stroke(2.2, `rgba(${LIL},0.55)`); }
        } },
        C: shell(0, -24, 29, 42),   // round 1: a glass shell round the whole figure
        C2: shell(...SHELL2),   // round 2: lowered onto the figure
        C3: shell(...SHELL3),   // round 2: also follows the staff side (in a build: lookFacing, which eases, so no jump)
      };
    })(),
    bond: (() => {
      const ends = p => { const a = G.allies[0]; return [p.x, p.y - 26, a.x, a.y - 20]; };
      return {
        A: { rim: false, t(p, f) {   // always on: a thin cord; a hit runs along it to the demon
          const [x0, y0, x1, y1] = ends(p), sag = 16;
          tether(x0, y0, x1, y1, sag); stroke(f.h === null ? 1.8 : 3, f.h === null ? `rgba(${BLD},0.6)` : 'rgba(255,170,178,0.98)');
          if (f.h !== null) { const [bx, by] = onTether(x0, y0, x1, y1, sag, f.h / 0.28); add(() => glow(bx, by, 16, BLD, 0.9)); dot(bx, by, 4.2, '#ffd6da'); }
        } },
        B: { rim: true, t(p, f) {   // nothing at rest (today's rim); a flash on each hit
          if (f.h === null) return;
          const [x0, y0, x1, y1] = ends(p), a = 1 - f.h / 0.3, L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
          ctx.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8, o = i % 2 ? 7 : -7, e = i === 0 || i === 8 ? 0 : o; i ? ctx.lineTo(x0 + (x1 - x0) * u + nx * e, y0 + (y1 - y0) * u + ny * e) : ctx.moveTo(x0, y0); }
          stroke(3, `rgba(255,190,196,${a})`); add(() => glow(x1, y1, 26, BLD, 0.9 * a));
        } },
        C: { rim: false, g(p, f) {   // the same brand under both bodies, no line
          const a = G.allies[0], on = f.h !== null, k = on ? 1 - f.h / 0.3 : 0;
          for (const [x, y, r] of [[p.x, p.y, p.r + 12], [a.x, a.y, a.r + 12]]) {
            ctx.save(); ctx.setLineDash([9, 6]); ell(x, y + 2, r); stroke(2.6, `rgba(${BLD},0.85)`); ctx.restore();
            if (on) { add(() => glow(x, y + 2, r + 16, BLD, 0.9 * k)); ell(x, y + 2, r + 3); stroke(3, `rgba(255,190,196,${k})`); }
          }
        } },
      };
    })(),
    epi: {
      A: { rim: true, g(p, f) {   // the foes' language in gold: the full edge at once, a fill growing out to it
        const R = 110, k = f.k, x = p.x, y = p.y;
        circlePath(ctx, x, y, R); ctx.fillStyle = `rgba(${HOT},${0.06 + 0.1 * k})`; ctx.fill();
        circlePath(ctx, x, y, R * k); ctx.fillStyle = `rgba(${HOT},0.26)`; ctx.fill();
        circlePath(ctx, x, y, R); stroke(3, `rgba(${HOT},${0.6 + 0.35 * k})`);
        depthCircle(x, y, R, HOT, k);
      } },
      B: { rim: true, g(p, f) {   // cracks run from your feet to the edge (the Quake's fissure)
        const R = 110, k = f.k, x = p.x, y = p.y;
        circlePath(ctx, x, y, R); stroke(2.4, `rgba(${HOT},${0.5 + 0.4 * k})`);
        for (let i = 0; i < 10; i++) { const a = 0.2 + i * TAU / 10; crack(x, y, a, 16, 16 + (R - 16) * k); stroke(5, 'rgba(20,12,6,0.7)'); crack(x, y, a, 16, 16 + (R - 16) * k); add(() => stroke(2.2, `rgba(${HOT},0.95)`)); }
      } },
      C: { rim: true, g(p, f) {   // the ground gathers in: the edge stays dashed, a ring closes on your feet
        const R = 110, k = f.k, x = p.x, y = p.y, r = 16 + (R - 16) * (1 - k);
        ctx.save(); ctx.setLineDash([7, 7]); circlePath(ctx, x, y, R); stroke(2.2, `rgba(${HOT},0.75)`); ctx.restore();
        circlePath(ctx, x, y, r); ctx.fillStyle = `rgba(${HOT},${0.05 + 0.1 * k})`; ctx.fill(); stroke(3.4, `rgba(${HOT},0.95)`);
        for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + 0.4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8)); ctx.lineTo(x + Math.cos(a) * (r + 26), y + Math.sin(a) * (r + 26)); stroke(1.8, `rgba(${GOLD},0.6)`); }
      } },
    },
  };

  // round 2: Maciej's combinations (ground layer of one, figure layer of the other)
  TELL.foot['A+C'] = { rim: false, g: TELL.foot.A.g, t: TELL.foot.C.t };
  TELL.bond['C+B'] = { rim: false, g: TELL.bond.C.g, t: TELL.bond.B.t };

  // hooks into the real drawing
  const realArmor = armorNow, realLook = drawLookPlayer, realGround = drawGroundTelegraphs;
  armorNow = function (p, hit) { return TL.noRim && !hit ? 1 : realArmor(p, hit); };
  drawLookPlayer = function (p, x, y, o) {
    const t = TL.topic && TL.opt && TELL[TL.topic][TL.opt], f = t && t.t;
    TL.noRim = !!t && !t.rim; realLook(p, x, y, o); TL.noRim = false;
    if (f && !o) f(p, TL.f);
  };
  drawGroundTelegraphs = function (alpha) {
    realGround(alpha);
    const t = TL.topic && TL.opt && TELL[TL.topic][TL.opt];
    if (t && t.g) { ctx.save(); t.g(G.player, TL.f); ctx.restore(); }
  };

  // ------------------------------------------------------------------------------------------------------------------ scenes from the real game
  function base(w, v, tal) {
    Input.clear(); Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9;   // the click that opened this tab is still held (round 1: a swing started in the scene, then the variant changed under it)
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    G.variant = v; G.tal = tal;
    const p = G.player; p.atk = null; p.spec = null; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; p.specialCd = 3; p.aim = 0.3; p.face = 0.3; return p;
  }
  const foe = (type, x, y) => { const e = makeEnemy(type, x, y); e.age = 2; e.px = x; e.py = y; G.enemies.push(e); return e; };
  const clean = () => { const p = G.player; p.hurtT = 0; p.invulnT = 0; p.vx = p.vy = 0; p.dash = null; G.particles.length = 0; G.texts.length = 0; };
  function crop(win, zoom, fx) {
    const Sx = View.scale * View.dpr * zoom, cv = canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
    ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
    ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
    clean(); if (fx) fx(); drawWorld(1);
    ctx.restore();
    const o = document.createElement('canvas'); o.width = Math.round(win.w * Sx); o.height = Math.round(win.h * Sx);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }
  const lastRing = k => { const r = G.particles[G.particles.length - 1]; if (r && r.type === 'ring') r.life = r.max * (1 - k); };
  const T = {
    foot: { name: 'Footwork Guard', who: 'Duelist · Blade', opts: ['A', 'C', 'A+C'], zoom: 2.4, focus: [0, -24], q: 'Czy to okno 0,25 s po dashu trwa? Pancerz ×0,6, a ogólny obrys jest ten sam co przy innych pancerzach.',
      setup() { const p = base('blade', null, [null, null, 'footworkGuard']); foe('husk', p.x + 78, p.y - 8); },
      frames: [['Zaraz po dashu (0,24 s)', { g: 0.24 }], ['W połowie (0,13 s)', { g: 0.13 }], ['Koniec (0,04 s)', { g: 0.04 }]],
      apply(p, f) { p.guardT = f.g; } },
    rain: { name: 'Rain Cloak', who: 'Ranger · Downpour', opts: ['A', 'B', 'C'], zoom: 1.1, focus: [0, -40], q: 'Czy stoję pod swoim deszczem? 25% mniej obrażeń tylko w kręgu, a krąg bywa daleko od ciebie.',
      setup() { const p = base('bow', 'rain', [null, null, 'rainCloak']); G.rains = [{ x: 640, y: 400, t: 1.0, next: 99, n: 0 }]; foe('husk', 720, 330); },
      frames: [['W kręgu', { d: [26, 18], inside: true }], ['Tuż przy krawędzi, w środku', { d: [70, 34], inside: true }], ['Tuż za krawędzią', { d: [84, 44], inside: false }]],
      apply(p, f) { p.x = p.px = 640 + f.d[0]; p.y = p.py = 400 + f.d[1]; } },
    ward: { name: 'Charge Ward', who: 'Occultist · Staff', opts: ['C', 'C2', 'C3'], zoom: 2.4, focus: [0, -24], q: 'Czy Ward jest gotowy, czy zszedł i kiedy wróci? Dziś gotowy to ogólny obrys, a cooldownu przy postaci nie widać wcale (tylko pasek Charge w HUD, a ten jest pełny też w cooldownie).',
      setup() { const p = base('staff', null, [null, null, 'chargeWard']); foe('husk', p.x + 78, p.y - 8); staffState(p); },
      frames: [['Gotowy (pełny Charge)', { c: 12, ago: 99 }], ['Trafienie (0,1 s)', { c: 0, ago: 0.1 }], ['Cooldown, Charge 6/12', { c: 6, ago: 2.2 }], ['Cooldown, Charge pełny', { c: 12, ago: 2.2 }]],
      apply(p, f) { p.staff.charge = f.c; p.wardAt = G.clock - f.ago; },
      fx(p, f, o) { if (!o && f.ago < 0.25) { ringFx(p.x, p.y, 8, 40, 0.25, '#d9b8ff', 4); lastRing(f.ago / 0.25); } } },
    bond: { name: 'Blood Bond', who: 'Occultist · Binder', opts: ['C', 'B', 'C+B'], zoom: 1.5, focus: [55, -30], q: 'Czy demon bierze połowę moich trafień? Dziś widać tylko ogólny obrys przez całe życie demona.',
      setup() {
        const p = base('staff', 'summoner', [null, null, 'bloodBond']), D = SC().demon; staffState(p);
        G.allies = [{ x: p.x + 112, y: p.y - 14, px: p.x + 112, py: p.y - 14, vx: 0, vy: 0, r: D.radius, life: 6, t: 1, dmg: D.dmg, state: 'seek', st: 0, face: 0, target: null, ally: true, bound: !!D.bound }];
        foe('husk', p.x - 62, p.y + 16); foe('husk', p.x + 170, p.y + 10);
      },
      frames: [['Spokój', { h: null }], ['Trafienie (0,05 s)', { h: 0.05 }], ['Trafienie (0,2 s)', { h: 0.2 }]], apply() {} },
    epi: { name: 'Epicentre', who: 'Duelist · Maul', opts: ['A', 'B', 'C'], zoom: 1.08, focus: [0, -14], q: 'Gdzie i kiedy wybuchnie? 0,3 s wind-upu, 110 px, 50 obrażeń. Dziś jeden cienki pierścień rośnie od środka, więc zasięgu nie widać do końca.',
      setup() { const p = base('blade', 'maul', [null, 'epicentre', null]); foe('husk', p.x + 90, p.y - 30); foe('husk', p.x - 96, p.y + 40); foe('husk', p.x + 150, p.y + 40); },
      frames: [['Wind-up 33%', { k: 0.33 }], ['Wind-up 66%', { k: 0.66 }], ['Tuż przed wybuchem', { k: 0.96 }]],
      apply(p, f) { p.quake = { t: f.k * 0.3, x: p.x, y: p.y, dir: p.aim, n: 0 }; p.specialCd = 6; },
      fx(p, f, o) { if (!o) { ringFx(p.x, p.y, 110 * 0.3, 110, 0.3, '#ffe6b0', 3); lastRing(f.k); } } },
  };
  const OPT = {
    foot: { A: ['Zwężający się obrys', 'Jasny obrys zamyka się w stopy, gdy okno mija.', 'Przy 0,25 s to raczej błysk niż zegar.'], B: ['Trzy płytki', 'Stalowe płytki wokół stóp, znikają po jednej.', 'Najwięcej rysowania na stopach.'], C: ['Tarcza nad głową', 'Dzisiejszy obrys + tarczka, która się opróżnia.', 'Mała, nad głową, wzrok jest gdzie indziej.'], 'A+C': ['Obrys + tarcza', 'Zwężający się obrys przy stopach i tarcza nad głową, oba mierzą to samo okno.', 'Dwa sygnały na 0,25 s, może za dużo jak na tak krótkie okno.'] },
    rain: { A: ['Daszek', 'Wodny daszek nad głową, tylko w kręgu.', 'Znika przy wyjściu, krawędzi nie pokazuje.'], B: ['Mocna krawędź', 'Krąg zawsze wyraźniejszy, w środku rozjaśnia się i stopy odpowiadają.', 'Silniejsza krawędź też przy foe\'ach, nawet bez ciebie w środku.'], C: ['Suchy krąg', 'Ciemna, sucha plama pod stopami, krople odbijają się od niej.', 'Mało czytelna, gdy podłoga jest ciemna.'] },
    ward: { A: ['Sześć węzłów', 'Sześć iskier wokół ciała (jak na ikonie), wracają po jednej.', 'Iskry mogą zlać się z pociskami.'], B: ['Krąg runiczny', 'Runa pod stopami, trójkąt jak w runie Staffa; łuk pokazuje cooldown.', 'Ten sam kształt co Twoja runa w walce.'], C: ['Skorupa z rundy 1', 'Bańka wokół całej postaci, rozbija się na odłamki.', 'Postać siedzi za nisko w bańce.'], C2: ['Wyśrodkowana w pionie', 'Ten sam rozmiar, bańka zjeżdża 10 px na środek postaci.', 'Laska jest bliżej jednej krawędzi niż reszta postaci.'], C3: ['Wyśrodkowana, za laską', 'Jak C2, a do tego przesunięta 4 px w stronę laski, po obrocie na drugą stronę.', 'Bańka płynie o 8 px przy każdym obrocie postaci.'] },
    bond: { A: ['Stała nić', 'Cienka nić do demona; trafienie biegnie po niej kroplą.', 'Stała linia przez pół areny, gdy demon daleko.'], B: ['Tylko błysk', 'W spoczynku bez zmian, każde trafienie to błysk do demona.', 'W spoczynku dalej nic nie mówi o więzi.'], C: ['Piętno', 'To samo piętno pod Tobą i demonem, bez linii.', 'Związek widać tylko, gdy znasz talent.'], 'C+B': ['Piętno + błysk', 'Piętno stale pod Tobą i demonem; każde trafienie to błysk między nimi.', 'Błysk przez arenę przy każdym trafieniu, gdy demon daleko.'] },
    epi: { A: ['Wypełnienie', 'Pełna krawędź od razu, wypełnienie rośnie do niej (język foe\'ów w złocie).', 'Podobne do Slamu Maula, tylko złote.'], B: ['Pęknięcia', 'Krawędź + pęknięcia od stóp do krawędzi (język Quake).', 'Najgęstsze na podłodze.'], C: ['Zassanie', 'Krawędź przerywana, pierścień zamyka się na stopach, potem wybuch.', 'Ruch do środka przy wybuchu na zewnątrz.'] },
  };
  const TOPS = ['epi', 'foot', 'ward', 'bond', 'rain'];   // what is left to decide first
  const PICK = { epi: null, foot: 'A+C', ward: 'C2', bond: 'C+B', rain: 'B' }, UI = { page: 'decide', frame: {}, focus: null, copied: 0, err: '', failed: '' };
  TOPS.forEach(k => { UI.frame[k] = 0; });
  const CACHE = {}; let pending = null;
  function sheet(k, fi) {
    const t = T[k], f = t.frames[fi][1], savedAT = AT; AT = 1.7;
    try {
      t.setup(); const p = G.player; t.apply(p, f);
      const fx0 = p.x + t.focus[0], fy0 = p.y + t.focus[1], W = 300 / t.zoom, big = { x0: fx0 - W / 2, y0: fy0 - W / 2, w: W, h: W }, one = { x0: fx0 - 150, y0: fy0 - 80, w: 300, h: 150 }, out = {};
      if (k === 'rain') { big.x0 = 640 - W / 2; big.y0 = 400 - W / 2 - 34; one.x0 = 490; one.y0 = 320; }
      for (const o of ['T', ...t.opts]) {
        TL.topic = k; TL.opt = o === 'T' ? null : o; TL.f = f;
        const fx = t.fx ? () => t.fx(p, f, o === 'T' ? null : o) : null;
        out[o] = { big: crop(big, t.zoom, fx), one: crop(one, 1, fx) };
      }
      for (const c in CACHE) delete CACHE[c];   // one page of crops in memory (decision 021)
      CACHE[k + fi] = out;
    } finally { TL.topic = null; TL.opt = null; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; }
  }
  // a failed scene must not leave its clip on the page (round 1: the whole page cut down to the crop window, a black screen) nor retry every frame
  function need(key, f) { if (pending === key) return; pending = key; UI.err = ''; UI.failed = ''; setTimeout(() => { try { f(); } catch (e) { canvas.width = canvas.width; UI.err = String(e && e.message || e); UI.failed = key; console.error(e); } pending = null; }, 30); }
  window.__HD076 = { PICK, UI, CACHE, sheet, T, crop, TL };

  // ------------------------------------------------------------------------------------------------------------------ page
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
  const copyLine = () => 'HD-076 r2: ' + TOPS.map(k => T[k].name + ' ' + (PICK[k] ? PICK[k] + ' (' + OPT[k][PICK[k]][0] + ')' : '—')).join(', ');
  function copyPicks() {
    const s = copyLine(); UI.copied = 4;
    const fallback = () => {
      let ta = document.getElementById('hd076copy');
      if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd076copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); }
      ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {}
      setTimeout(() => { ta.style.display = 'none'; }, 6000);
    };
    try { navigator.clipboard.writeText(s).catch(fallback); } catch (e) { fallback(); }
  }
  function pickBar() {
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 674, 1280, 46);
    let x = 24;
    for (const k of TOPS) {
      const s = T[k].name + ': ' + (PICK[k] ? PICK[k] + ' ✓' : '—');
      ctx.font = `800 12px ${FONT_UI}`; const w = ctx.measureText(s).width;
      text(s, x, 691, 12, PICK[k] ? '#ffe08a' : '#9fb0cc', 'left', '800'); x += w + 22;
    }
    btn('copy', UI.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybory', 1110, 678, 146, 22, UI.copied > 0, 12, 'C');
    fitText('1 2 3 = wybierz A / B / C   ·   Q W E R = klatka   ·   Tab = następny talent   ·   Esc = lista   ·   C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
  }
  function pageTopic(k) {
    const t = T[k], fi = UI.frame[k], R = CACHE[k + fi];
    text(t.name, 24, 64, 18, '#ffffff', 'left', '800'); text(t.who, 28 + measureW(t.name, 18, '800'), 64, 12, '#9fb0cc', 'left', '700');
    fitText(t.q, 24, 84, 1232, 12, '#c9d3e6', 'left', '600');
    let x = 24; t.frames.forEach((f, i) => { btn('frame|' + i, f[0], x, 96, 214, 22, fi === i, 11, 'QWER'[i]); x += 220; });
    if (!R) { if (!pending && UI.failed !== k + fi) need(k + fi, () => sheet(k, fi)); text(UI.err ? 'Błąd: ' + UI.err : 'Renderowanie klatek z gry…', 24, 170, 18, UI.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); return; }
    ['T', ...t.opts].forEach((o, i) => {
      const cx = 24 + i * 310, y = 124;
      if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(cx, y, 300, 22); fitText('Dziś (gra 0.97.86)', cx + 150, y + 15, 290, 12, '#9fb0cc', 'center', '800'); }
      else btn('pick|' + k + '|' + o, o + ' · ' + OPT[k][o][0] + (PICK[k] === o ? ' ✓' : ''), cx, y, 300, 22, PICK[k] === o, 11.5, String(i));
      ctx.drawImage(R[o].big, cx, y + 26, 300, 300);
      ctx.drawImage(R[o].one, cx, y + 332, 300, 150);
      ctx.strokeStyle = PICK[k] === o || (UI.focus === o) ? 'rgba(255,224,138,0.9)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(cx + 0.5, y + 26.5, 299, 299); ctx.strokeRect(cx + 0.5, y + 332.5, 299, 149);
    });
    text(`powiększenie ×${t.zoom}`, 28, 164, 10.5, 'rgba(255,255,255,0.6)', 'left', '700'); text('1:1 (rozmiar gry)', 28, 470, 10.5, 'rgba(255,255,255,0.6)', 'left', '700');
    if (UI.focus && UI.focus !== 'T') fitText('Patrz: ' + OPT[k][UI.focus][1] + ' Ryzyko: ' + OPT[k][UI.focus][2], 24, 626, 1232, 11.5, '#ffe08a', 'left', '700');
    else fitText(t.opts.map(o => o + ': ' + OPT[k][o][2]).join('   '), 24, 626, 1232, 11, '#e8a87c', 'left', '700');
    fitText('Bot ani headless nie sprawdzą, jak to działa w tłumie w ruchu; to etap klatek. Wybrane opcje idą do prototypu w ruchu.', 24, 644, 1232, 11, '#7f8ca6', 'left', '600');
  }
  function pageDecide() {
    text('HD-076: sygnały pięciu talentów (makieta, runda 2)', 24, 66, 20, '#ffffff', 'left', '800');
    fitText('Do wyboru: Epicentre. Reszta ma domyślnie Twoje wybory z rundy 1; sprawdź połączenia (A+C, C+B) i wyśrodkowaną skorupę. „pokaż →” otwiera porównanie z dzisiejszą grą.', 24, 86, 1232, 12, '#c9d3e6', 'left', '600');
    TOPS.forEach((k, ti) => {
      const y = 100 + ti * 112;
      btn('page|' + k, T[k].name + ' →', 24, y, 170, 24, false, 13, String(ti + 1));
      fitText(T[k].q, 204, y + 16, 1050, 11, '#9fb0cc', 'left', '700');
      T[k].opts.forEach((o, j) => {
        const K = OPT[k][o], x = 24 + j * 414, yy = y + 30;
        btn('pick|' + k + '|' + o, o + ' · ' + K[0] + (PICK[k] === o ? ' ✓' : ''), x, yy, 320, 22, PICK[k] === o, 11.5);
        btn('show|' + k + '|' + o, 'pokaż →', x + 326, yy, 70, 22, false, 11);
        wrapText(K[1], x, yy + 38, 396, 11, '#c9d3e6', 13, '600', 2);
      });
    });
  }
  render = function () {
    HIT.length = 0;
    if (UI.copied > 0) UI.copied = Math.max(0, UI.copied - 1 / 60);
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|decide', 'Lista', 24, 12, 90, 28, UI.page === 'decide', 13);
    TOPS.forEach((k, i) => btn('page|' + k, T[k].name + (PICK[k] ? ' ✓' : ''), 122 + i * 170, 12, 162, 28, UI.page === k, 13));
    if (TOPS.includes(UI.page)) pageTopic(UI.page); else pageDecide();
    pickBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  const togglePick = (k, o) => { PICK[k] = PICK[k] === o ? null : o; };
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { UI.page = a; UI.focus = null; }
    else if (k === 'frame') UI.frame[UI.page] = +a; else if (k === 'copy') copyPicks();
    else if (k === 'pick') togglePick(a, b);
    else if (k === 'show') { UI.page = a; UI.focus = b; }
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd076copy') return;
    const k = TOPS.includes(UI.page) ? UI.page : null;
    if (e.code === 'Escape') { UI.page = 'decide'; UI.focus = null; }
    else if (e.code === 'KeyC') copyPicks();
    else if (e.code === 'Tab') { e.preventDefault(); UI.page = TOPS[(TOPS.indexOf(k) + 1) % TOPS.length]; UI.focus = null; }
    else if (!k) { if (/^Digit[1-5]$/.test(e.code)) UI.page = TOPS[+e.code[5] - 1]; }
    else if (/^Digit[1-3]$/.test(e.code)) togglePick(k, T[k].opts[+e.code[5] - 1]);
    else { const i = ['KeyQ', 'KeyW', 'KeyE', 'KeyR'].indexOf(e.code); if (i >= 0 && i < T[k].frames.length) UI.frame[k] = i; }
  });
  HD.setManual(true); G.state = 'title';
})();
