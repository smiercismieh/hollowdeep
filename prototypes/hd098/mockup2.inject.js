// HD-098 stage 1, round 2 (2026-12-24): MOCKUP, still frames. Picks of round 1: basalt, side nozzle. Maciej: in the full room half the map looks littered
// with obstacles. So: 1-3 rock groups and 1-2 nozzles per room, the middle open, and no free-standing valve posts: a nozzle sits in the side wall or in a rock.
// python3 prototypes/game-proto.py prototypes/hd098/mockup2.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.93)
// Two topics: the rocks (A as picked / B lower, fewer columns) and six layouts, from the emptiest. The full room opens CALM (no telegraph); P shows warning and blast.
(() => {
  Sfx.play = () => {};
  const S0 = { neu: false, rock: 'A', vents: [] };
  // ------------------------------------------------------------------------------------------------ layouts: o = footprints, v = nozzles [x, y, dir, 'wall' | 'rock']
  const T = (x, y, w = 64, h = 50) => ({ x, y, w, h, k: 'tall' }), L = (x, y, w, h) => ({ x, y, w, h, k: 'low' });
  const LAYOUTS = [
    { id: 1, name: 'Open Floor', pl: 'Jedna skała z boku, jedna dysza w ścianie. Najpustszy.', o: [T(290, 230)], v: [[1240, 430, 'w', 'wall']] },
    { id: 2, name: 'Lone Stack', pl: 'Jedna większa skała pośrodku, dysza dmucha z jej boku.', o: [T(585, 300, 110, 56)], v: [[695, 338, 'e', 'rock']] },
    { id: 3, name: 'Crosswind', pl: 'Dwie dysze w przeciwnych ścianach, niski próg w środku.', o: [L(575, 335, 130, 30)], v: [[40, 230, 'e', 'wall'], [1240, 470, 'w', 'wall']] },
    { id: 4, name: 'Two Stacks', pl: 'Dwie skały po przekątnej, każda dmucha do środka pokoju.', o: [T(300, 210), T(916, 430)], v: [[364, 242, 'e', 'rock'], [916, 462, 'w', 'rock']] },
    { id: 5, name: 'Side Ridges', pl: 'Dwa niskie progi przy bokach, środek pusty, dysza w ścianie.', o: [L(210, 210, 30, 110), L(1040, 370, 30, 110)], v: [[40, 480, 'e', 'wall']] },
    { id: 6, name: 'Triangle', pl: 'Trzy skały w trójkącie, jedna dysza. Najgęstszy.', o: [T(300, 200), T(916, 200), T(608, 390)], v: [[1240, 440, 'w', 'wall']] },
  ];
  const TODAY = OBSTACLE_TEMPLATES.map(t => t.rects.map(r => ({ ...r, k: 'low' })));
  const box = (x, y, w, h, fill, lw = 1.8, r = 2) => { roundRectPath(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const poly = (pts, fill, lw = 1.8) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const hGrad = (x0, x1, st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const seedOf = o => mulberry32(((o.x * 73856093) ^ (o.y * 19349663) ^ 77) >>> 0);
  function prism(x, y, r, H, R) {   // one pointy-top basalt column, the shape of the floor's hexes, raised H px
    const v = a => [x + Math.cos(a) * r, y + Math.sin(a) * r], q = k => v(Math.PI / 6 + k * Math.PI / 3), up = p => [p[0], p[1] - H];
    const a = q(2), b = q(1), c = q(0), t = 16 + R() * 6;
    poly([up(a), up(b), b, a], `hsl(16,14%,${t}%)`, 1.4); poly([up(b), up(c), c, b], `hsl(14,14%,${t * 0.55}%)`, 1.4);
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const p = up(q(k)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.closePath(); ctx.fillStyle = `hsl(18,13%,${t + 13}%)`; ctx.fill(); outline(1.4);
    ctx.strokeStyle = 'rgba(255,215,190,0.4)'; ctx.lineWidth = 1.2; ctx.beginPath(); const e = [up(q(2)), up(q(3)), up(q(4)), up(q(5))]; e.forEach((p, i) => i ? ctx.lineTo(p[0] * 0.94 + x * 0.06, p[1] * 0.94 + (y - H) * 0.06) : ctx.moveTo(p[0] * 0.94 + x * 0.06, p[1] * 0.94 + (y - H) * 0.06)); ctx.stroke();
  }
  const ROCK = { A: { cell: 20, h0: 46, h1: 92, top: 98, low: [24, 12, 27] }, B: { cell: 30, h0: 30, h1: 60, top: 68, low: [30, 8, 18] } };
  const LOW_H = 24;
  function rocks(o) {
    const K = ROCK[S0.rock], tall = o.k === 'tall', cell = tall ? K.cell : K.low[0], h0 = tall ? K.h0 : K.low[1], h1 = tall ? K.h1 : K.low[2];
    const R = seedOf(o), cols = Math.max(1, Math.round(o.w / cell)), rows = Math.max(1, Math.round(o.h / (cell * 0.95))), cw = o.w / cols, ch = o.h / rows, r = Math.min(cw / 1.72, S0.rock === 'B' ? 20 : 15);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const mid = 1 - Math.abs((i + 0.5) / cols - 0.5) * 1.1, H = lerp(h0, h1, clamp(mid * (0.55 + R() * 0.6), 0, 1)) * (j === rows - 1 && rows > 1 && tall ? 0.62 : 1);
      prism(o.x + (i + 0.5) * cw + (o.w > o.h ? (j % 2 ? 3 : -3) : 0), o.y + (j + 0.5) * ch, r, H, R);
    }
  }
  const topOf = o => o.y + o.h - (o.k === 'tall' ? ROCK[S0.rock].top : LOW_H + o.h);

  // ------------------------------------------------------------------------------------------------ the nozzle: a short barrel in a wall plate or in the rock's side
  const LANE = 300, LANE_W = 54, OFF = 24;
  function puffs(x, y, dx, dy, len, w0, w1, n, a, warm = 0) {   // still steam: overlapping soft puffs from (x, y) along (dx, dy)
    const R = mulberry32((x * 31 + y * 17) >>> 0);
    for (let i = 0; i < n; i++) {
      const u = (i + R() * 0.7) / n, w = lerp(w0, w1, u), s = (R() - 0.5) * w * 1.1, px = x + dx * len * u - dy * s, py = y + dy * len * u + dx * s, r = w * (0.42 + R() * 0.3);
      const g = ctx.createRadialGradient(px, py, 0, px, py, r), al = a * (1 - u * 0.75), c = warm ? '255,226,200' : '226,228,236';
      g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(0.55, `rgba(${c},${al * 0.55})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; circlePath(ctx, px, py, r); ctx.fill();
    }
  }
  const NOZ = {
    floor(v) {
      const [x, y, d, , ph] = v, s = d === 'w' ? -1 : 1, x0 = s > 0 ? x + OFF : x - OFF - LANE;
      const g = ctx.createLinearGradient(x + s * OFF, 0, x + s * (OFF + LANE), 0); g.addColorStop(0, 'rgba(200,180,168,0.13)'); g.addColorStop(1, 'rgba(200,180,168,0)'); ctx.fillStyle = g; ctx.fillRect(x0, y - 17, LANE, 34);   // scoured floor: where it blows, even when calm
      if (ph !== 'warn') return;
      ctx.fillStyle = 'rgba(255,45,85,0.17)'; ctx.fillRect(x0, y - LANE_W / 2, LANE, LANE_W); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fillRect(s > 0 ? x0 : x0 + LANE * 0.35, y - LANE_W / 2, LANE * 0.65, LANE_W);
      ctx.strokeStyle = 'rgba(255,60,95,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y - LANE_W / 2, LANE, LANE_W);
      ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,170,90,0.7)'; for (let i = 0; i < 5; i++) { const cx = x + s * (OFF + 34 + i * 56); ctx.beginPath(); ctx.moveTo(cx - s * 6, y - 11); ctx.lineTo(cx + s * 5, y); ctx.lineTo(cx - s * 6, y + 11); ctx.stroke(); }
    },
    stand(v) {
      const [x, y, d, at, ph] = v, s = d === 'w' ? -1 : 1;
      ctx.save(); ctx.translate(x, y - 9); ctx.scale(s, 1);
      if (at === 'wall') { box(-9, -20, 11, 40, hGrad(-9, 2, [[0, '#4a3a38'], [1, '#8a7068']]), 2); for (const yy of [-15, 15]) { circlePath(ctx, -3, yy, 1.8); ctx.fillStyle = '#c0a090'; ctx.fill(); } } else box(-6, -13, 9, 26, '#5d4a45', 2);
      box(2, -8, 14, 16, vGrad(-8, 8, [[0, '#c58a62'], [0.45, '#8a5434'], [1, '#3f251b']]), 2); box(15, -11, 7, 22, vGrad(-11, 11, [[0, '#a87350'], [1, '#4a2c20']]), 2);
      if (ph !== 'idle') add(() => glow(22, 0, 16, '255,140,60', 0.6));
      ctx.restore();
    },
    over(v) {
      const [x, y, d, , ph] = v, s = d === 'w' ? -1 : 1;
      if (ph === 'idle') puffs(x + s * 23, y - 9, s, -0.3, 18, 5, 9, 3, 0.14);
      else if (ph === 'warn') puffs(x + s * 23, y - 9, s, -0.12, 60, 10, 22, 8, 0.26);
      else puffs(x + s * 24, y - 6, s, 0, LANE, 24, 56, 34, 0.4);
    },
  };

  // ------------------------------------------------------------------------------------------------ hooks into the game's own draw order
  const O = { obstacle: drawObstacle, entities: drawEntities, pools: drawShaftPools, beams: drawShaftBeams, ash: drawAshDrifts, basalt: drawBasaltFloor };
  const basaltNoGrates = (0, eval)('(' + drawBasaltFloor.toString().replace('for (let i = 0; i < 2; i++) {', 'for (let i = 0; i < 0; i++) {') + ')');   // the two decorative grates go when real ones exist
  drawBasaltFloor = function (g, R, Lk) { return (S0.neu ? basaltNoGrates : O.basalt)(g, R, Lk); };
  drawAshDrifts = function (g, R) {   // the Cinderworks without glowing magma: cooled seams and soot, no light
    if (biomeDef().id !== 'cinder') return O.ash(g, R);
    const F = FLOOR; g.save(); g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 6; i++) { let x = F.x0 + 60 + R() * (F.x1 - F.x0 - 120), y = F.y0 + 50 + R() * (F.y1 - F.y0 - 100), a = R() * TAU; const pts = [[x, y]]; for (let k = 0; k < 9; k++) { a += (R() - 0.5) * 1.1; x += Math.cos(a) * (14 + R() * 16); y += Math.sin(a) * (10 + R() * 12); pts.push([x, y]); } for (const [w, c] of [[6, 'rgba(0,0,0,0.4)'], [2, 'rgba(120,52,28,0.5)']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(([p, q], j) => j ? g.lineTo(p, q) : g.moveTo(p, q)); g.stroke(); } }
    g.restore();
  };
  drawObstacle = function (g, o, R) {
    if (!S0.neu) return O.obstacle(g, o, R);
    g.save(); g.fillStyle = 'rgba(0,0,0,0.42)'; roundRectPath(g, o.x - 4, o.y + 6, o.w + (o.k === 'tall' ? 20 : 12), o.h + 4, 12); g.fill(); g.restore();
  };
  drawShaftPools = function () { O.pools(); if (S0.neu) for (const v of S0.vents) NOZ.floor(v); };
  drawShaftBeams = function () { O.beams(); if (S0.neu) for (const v of S0.vents) NOZ.over(v); };
  drawEntities = function (alpha) {   // 16h, plus the standing things in the sorted list
    if (!S0.neu) return O.entities(alpha);
    const list = [], p = G.player;
    if (p && !p.dead) list.push({ o: p, x: ix(p, alpha), y: iy(p, alpha), pl: true });
    for (const e of G.enemies) list.push({ o: e, x: ix(e, alpha), y: iy(e, alpha) });
    ART_DETAIL = true;
    for (const o of G.arena.obstacles) list.push({ st: o, y: o.y + o.h });
    for (const v of S0.vents) list.push({ nz: v, y: v[3] === 'wall' ? v[1] : v[1] + 40 });
    list.sort((a, b) => a.y - b.y); drawCorpses(); drawGhosts();
    for (const it of list) {
      if (it.st) { ctx.save(); if (it.st.k === 'tall') ctx.globalAlpha *= columnAlpha(it.st, topOf(it.st)); rocks(it.st); ctx.restore(); }
      else if (it.nz) NOZ.stand(it.nz); else if (it.pl) drawPlayer(it.o, it.x, it.y); else drawEnemy(it.o, it.x, it.y);
    }
  };

  const FOES = {};
  function base() {
    if (FOES.ready) return;
    HD.setManual(true); HD.setWeapon('blade'); HD.newRun(44); G.state = 'play'; HD.setGod(true); G.biome = 1; G.biomeCleared = 2; HD.enterRoom({ kind: 'combat', reward: 'boon' });
    G.room.phase = 'intro'; HD.step(24); G.banner = null; G.tip = null; G.fade = 0; G.spawns.length = 0; G.enemies.length = 0; initAmbient();
    FOES.ready = true;
  }
  function pose(sc) {   // sc: { neu, rock, rects, vents, player, foes }
    base(); S0.neu = sc.neu; S0.rock = sc.rock; S0.vents = sc.vents; BIOME_LOOK.cinder.pools = sc.neu ? 'ash' : 'magma';
    const obstacles = sc.rects.map((r, i) => ({ ...r, glyph: i % 4 })); G.arena = { template: 'mockup', obstacles, rects: WALL_RECTS.concat(obstacles) };
    const p = G.player; p.x = p.px = sc.player[0]; p.y = p.py = sc.player[1]; p.aim = sc.player[2] || 0; p.vx = p.vy = 0; p.atk = null; p.dash = null;
    G.enemies.length = 0; for (const [type, x, y] of sc.foes) { const e = makeEnemy(type, x, y); e.age = 5; e.t = 0.2; G.enemies.push(e); }
    G.hazards.length = 0; G.particles.length = 0; G.texts.length = 0; G.banner = null; G.trauma = 0; buildStatic();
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

  // ------------------------------------------------------------------------------------------------ what the pages show
  const PICK = { rock: null, lay: {} }, ST = { page: 'decide', full: null, phase: 0, err: '', copied: 0 };
  const PH = [['idle', 'idle'], ['warn', 'idle'], ['blast', 'warn']], PHN = ['spokój', 'ostrzeżenie', 'wybuch'];
  const rockEff = () => PICK.rock || 'B';
  const FULL_FOES = [['thrall', 430, 300], ['thrall', 800, 250], ['bulwark', 740, 510], ['flarecaster', 1080, 190], ['swarmer', 470, 545], ['swarmer', 510, 565], ['swarmer', 440, 575]];
  function roomScene(i, rock, ph) {
    const today = i < 0, Lx = today ? { o: TODAY[-1 - i], v: [] } : LAYOUTS[i];
    const free = ([t, x, y]) => { const r = 26; for (const q of Lx.o) if (x + r > q.x && x - r < q.x + q.w && y + r > q.y && y - r < q.y + q.h) return [t, x, q.y + q.h + r + 6]; return [t, x, y]; };
    return { neu: !today, rock, rects: Lx.o, vents: Lx.v.map((v, k) => [...v, PH[ph][k]]), player: [600, 588, -1.2], foes: FULL_FOES.map(free) };
  }
  const rockScene = rock => ({ neu: true, rock, rects: [T(262, 250), T(410, 250), L(270, 450, 150, 30)], vents: [[474, 282, 'e', 'rock', 'idle']], player: [350, 372, -0.5], foes: [['bulwark', 380, 210], ['thrall', 442, 222], ['swarmer', 280, 372], ['thrall', 330, 432]] });
  const CACHE = {}; let pending = false;
  function need(key, f) {
    if (CACHE[key]) return CACHE[key]; if (pending || ST.err) return null; pending = true;
    setTimeout(() => { try { CACHE[key] = f(); } catch (e) { ST.err = String(e && e.message || e); console.error(e); } G.state = 'title'; pending = false; }, 20);
    return null;
  }
  const room = (i, rock, ph) => need(`room|${i}|${rock}|${ph}`, () => grab(roomScene(i, rock, ph), { x: 0, y: 0, w: 1280, h: 720 }, 1, true));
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
  const mark = l => PICK.lay[l.id] === true ? ' tak' : PICK.lay[l.id] === false ? ' nie' : ' ?';
  const copyLine = () => `HD-098 m2: skały ${PICK.rock ? PICK.rock + (PICK.rock === 'A' ? ' (wysokie)' : ' (niższe)') : '?'}, układy: ${LAYOUTS.map(l => l.id + mark(l)).join(', ')}`;
  function copyPicks() {
    const s = copyLine(); ST.copied = 4;
    const fb = () => { let ta = document.getElementById('hd098copy'); if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd098copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); } ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {} setTimeout(() => { ta.style.display = 'none'; }, 6000); };
    try { navigator.clipboard.writeText(s).catch(fb); } catch (e) { fb(); }
  }
  const wait = (x, y, w, h) => { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(x, y, w, h); text(ST.err ? 'Błąd: ' + ST.err : 'Renderowanie…', x + w / 2, y + h / 2, 12, ST.err ? '#ff8a8a' : '#ffe08a', 'center', '700'); };
  const show = (img, x, y, w, h, on) => { if (!img) return wait(x, y, w, h); ctx.drawImage(img, x, y, w, h); ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };
  const count = l => `${l.o.length} ${l.o.length === 1 ? 'skała' : 'skały'} + ${l.v.length} ${l.v.length === 1 ? 'dysza' : 'dysze'}`;
  const PAGES = {
    decide() {
      text('HD-098, makieta 2: te same skały i dysza, dużo mniej rzeczy w pokoju', 24, 68, 20, '#ffffff', 'left', '800');
      wrap('W makiecie 1 pokój miał 7–9 stojących obiektów, dziś ma 3–6. Teraz ma 2–4. Dysza siedzi w ścianie albo w skale, więc nie zajmuje miejsca na podłodze, i nie dmucha już w skały.', 24, 92, 1232, 12, '#c9d3e6', 16);
      text('1. Jak duże są skały', 24, 160, 14.5, '#ffe08a', 'left', '800'); btn('page|rock', 'pokaż →', 1156, 144, 100, 24, false, 12);
      btn('rock|A', 'A · Wysokie (jak w makiecie 1)' + (PICK.rock === 'A' ? '  ✓' : ''), 24, 174, 606, 28, PICK.rock === 'A', 12.5); btn('rock|B', 'B · Niższe, z mniejszej liczby słupów' + (PICK.rock === 'B' ? '  ✓' : ''), 650, 174, 606, 28, PICK.rock === 'B', 12.5);
      text('2. Układy, od najpustszego: weź tyle, ile chcesz', 24, 256, 14.5, '#ffe08a', 'left', '800'); btn('page|lay', 'pokaż →', 1156, 240, 100, 24, false, 12);
      LAYOUTS.forEach((l, i) => { const x = 24 + (i % 3) * 412, y = 272 + Math.floor(i / 3) * 92; btn(`lay|${l.id}`, `${l.id} · ${l.name}${PICK.lay[l.id] === true ? '  ✓ biorę' : PICK.lay[l.id] === false ? '  ✗ odpada' : ''}`, x, y, 400, 26, PICK.lay[l.id] === true, 12); text(count(l), x + 4, y + 43, 11, '#dfe6f2', 'left', '700'); wrap(l.pl, x + 4, y + 59, 390, 11, '#9fb0cc', 14); });
      wrap('Moja rekomendacja: skały B, układy 1–5. Układ 6 jest najbliżej dzisiejszego zagęszczenia. Najlepiej oceniać w całym pokoju (F); otwiera się bez żadnego ostrzeżenia na podłodze, P pokazuje ostrzeżenie i wybuch.', 24, 500, 1232, 12, '#c9d3e6', 16);
      wrap('Nieruchome klatki, sprawdzone tylko w headless Chromium.', 24, 552, 1232, 11, '#7f8ca6', 14);
    },
    rock() {
      text('1. Jak duże są skały (1:1). Wysoka skała z wrogiem za sobą prześwituje.', 24, 68, 14, '#ffffff', 'left', '800');
      ['A', 'B'].forEach((o, i) => { const x = 24 + i * 626; btn('rock|' + o, (o === 'A' ? 'A · Wysokie' : 'B · Niższe') + (PICK.rock === o ? '  ✓' : ''), x, 82, 606, 26, PICK.rock === o, 12.5, String(i + 1)); show(need('rock' + o, () => grab(rockScene(o), { x: 90, y: 130, w: 606, h: 400 }, 1)), x, 114, 606, 400, PICK.rock === o); });
      btn('full|0', 'Cały pokój (F)', 24, 530, 180, 28, false, 12);
    },
    lay() {
      text(`2. Układy, od najpustszego. Klik w obraz: cały pokój 1:1. Skały ${rockEff()}${PICK.rock ? '' : ' (zastępczo)'}.`, 24, 68, 14, '#ffffff', 'left', '800');
      LAYOUTS.forEach((l, i) => { const x = 24 + (i % 3) * 412, y = 82 + Math.floor(i / 3) * 290, v = PICK.lay[l.id]; show(room(i, rockEff(), 0), x, y, 400, 225, v === true); HIT.push({ id: 'full|' + i, x, y, w: 400, h: 225 }); btn(`layset|${l.id}|1`, 'biorę', x + 262, y + 230, 66, 22, v === true, 11.5); btn(`layset|${l.id}|0`, 'odpada', x + 334, y + 230, 66, 22, v === false, 11.5); text(`${l.id} · ${l.name}`, x, y + 246, 13, v === false ? '#7f8ca6' : '#ffe08a', 'left', '800'); wrap(`${count(l)}. ${l.pl}`, x, y + 263, 400, 10.5, '#9fb0cc', 12); });
    },
  };
  const TABS = [['decide', 'Lista'], ['rock', '1 Skały'], ['lay', '2 Układy']];
  render = function () {
    HIT.length = 0; if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60);
    if (!staticCanvas) buildStatic(); View.staticDirty = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip(); ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    if (ST.full) {
      const F = ST.full, l = LAYOUTS[F.i], img = room(F.today ? -1 - (F.i % 4) : F.i, rockEff(), F.today ? 0 : ST.phase); if (img) ctx.drawImage(img, 0, 0, 1280, 720); else wait(0, 0, 1280, 720);
      ctx.fillStyle = 'rgba(10,8,18,0.9)'; ctx.fillRect(330, 660, 926, 56);
      fitText(F.today ? `Dziś: „${OBSTACLE_TEMPLATES[F.i % 4].name}”, ${OBSTACLE_TEMPLATES[F.i % 4].rects.length} przeszkód` : `${l.id} · ${l.name} · ${count(l)} · ${PHN[ST.phase]} · ${PICK.lay[l.id] === true ? '✓ biorę' : PICK.lay[l.id] === false ? '✗ odpada' : 'bez decyzji'}`, 793, 681, 910, 13, '#ffe08a', 'center', '800');
      fitText('1 biorę · 2 odpada · ← → układ · P spokój / ostrzeżenie / wybuch · H skały A / B · 0 dziś / nowy · Esc wróć', 793, 703, 910, 11.5, '#c9d3e6', 'center', '700');
    } else {
      TABS.forEach(([p, n], i) => btn('page|' + p, n, 24 + i * 136, 12, 128, 28, ST.page === p, 12)); PAGES[ST.page]();
      ctx.fillStyle = '#15101f'; ctx.fillRect(0, 674, 1280, 46); fitText(copyLine(), 24, 692, 1070, 11.5, '#ffe08a', 'left', '800'); btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybór', 1110, 678, 146, 24, ST.copied > 0, 12, 'C');
      fitText('Tab = następna zakładka · F = cały pokój · Esc = lista · C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
    }
    drawCursor(); ctx.restore();
  };
  const setLay = (id, v) => { PICK.lay[id] = PICK.lay[id] === v ? undefined : v; };
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') ST.page = a; else if (k === 'rock') PICK.rock = PICK.rock === a ? null : a; else if (k === 'layset') setLay(a, b === '1');
    else if (k === 'lay') PICK.lay[a] = PICK.lay[a] === undefined ? true : PICK.lay[a] ? false : undefined; else if (k === 'full') { ST.full = { i: +a, today: false }; ST.phase = 0; } else if (k === 'copy') copyPicks();
  }
  canvas.addEventListener('mousedown', e => { if (ST.full) return; const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - View.offX) / View.scale, y = (e.clientY - r.top - View.offY) / View.scale; const h = [...HIT].reverse().find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('resize', () => { for (const k in CACHE) delete CACHE[k]; ST.err = ''; });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd098copy') return; const c = e.code, F = ST.full; e.stopImmediatePropagation(); if (c === 'Tab') e.preventDefault();
    if (F) { const n = F.today ? 4 : 6; if (c === 'Escape' || c === 'KeyF') ST.full = null; else if (c === 'ArrowRight') F.i = (F.i + 1) % n; else if (c === 'ArrowLeft') F.i = (F.i + n - 1) % n; else if (c === 'Digit0') { F.today = !F.today; F.i %= 4; } else if (c === 'KeyP') ST.phase = (ST.phase + 1) % 3; else if (c === 'KeyH') PICK.rock = rockEff() === 'A' ? 'B' : 'A'; else if (!F.today && c === 'Digit1') setLay(LAYOUTS[F.i].id, true); else if (!F.today && c === 'Digit2') setLay(LAYOUTS[F.i].id, false); return; }
    if (c === 'Escape') ST.page = 'decide'; else if (c === 'Tab') ST.page = TABS[(TABS.findIndex(t => t[0] === ST.page) + 1) % 3][0]; else if (c === 'KeyC') copyPicks(); else if (c === 'KeyF') act('full|0');
    else if (ST.page === 'rock' && (c === 'Digit1' || c === 'Digit2')) act('rock|' + (c === 'Digit1' ? 'A' : 'B'));
  }, true);
  window.__HD098 = { PICK, ST, CACHE, LAYOUTS, act, copyLine, LANE, OFF, LANE_W };
  HD.setManual(true); G.state = 'title';
})();
