// HD-098 stage 1, round 3 (2026-12-24): MOCKUP, still frames. Maciej on round 2: the rocks go entirely, nozzles only on the walls.
// python3 prototypes/game-proto.py prototypes/hd098/mockup3.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.93)
// Topic 1, compared in the FULL room (round 1's crops misled): what stands on the floor. A nothing / B slim cast-iron pillars, the court's pattern / C sunken casting
// pits (flat; they stop walking, not shots) / D today's forge blocks, fewer. Topic 2: four arrangements. Nozzles: side walls and the back wall, new drawing.
(() => {
  Sfx.play = () => {};
  const S0 = { neu: false, kind: 'A', vents: [] };
  // ------------------------------------------------------------------------------------------------ arrangements: c = centres of the things, v = nozzles [x, y, dir]
  const SIZE = { A: null, B: [40, 36], C: [150, 64], D: [84, 56] };
  const LAYOUTS = [
    { id: 1, name: 'Diagonal', pl: 'Dwie rzeczy po przekątnej, dysze w bocznych ścianach.', c: [[340, 250], [940, 460]], v: [[1240, 250, 'w'], [40, 460, 'e']] },
    { id: 2, name: 'Flanks', pl: 'Dwie rzeczy przy bokach, środek pusty, dysze z tylnej ściany.', c: [[210, 360], [1070, 360]], v: [[545, 64, 's'], [735, 64, 's']] },
    { id: 3, name: 'Center Post', pl: 'Jedna rzecz w środku, dysze w bocznych ścianach.', c: [[640, 340]], v: [[40, 230, 'e'], [1240, 490, 'w']] },
    { id: 4, name: 'Four Corners', pl: 'Cztery rzeczy w rogach, jedna dysza z tyłu. Najgęstszy.', c: [[230, 210], [1050, 210], [230, 500], [1050, 500]], v: [[545, 64, 's']] },
  ].map(l => ({ ...l, o: l.c.map(([x, y]) => ({ x: x - 42, y: y - 28, w: 84, h: 56 })) }));   // o: the D footprint, for reach.js
  const rectsOf = (l, kind) => { const s = SIZE[kind]; return s ? l.c.map(([x, y]) => ({ x: x - s[0] / 2, y: y - s[1] / 2, w: s[0], h: s[1] })) : []; };
  const box = (x, y, w, h, fill, lw = 1.8, r = 2) => { roundRectPath(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const poly = (pts, fill, lw = 1.8) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); };
  const hGrad = (x0, x1, st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const seedOf = o => mulberry32(((o.x * 73856093) ^ (o.y * 19349663) ^ 77) >>> 0);
  // ------------------------------------------------------------------------------------------------ B: a cast-iron pillar that carries the hall
  const PILLAR_H = 132, pillarH = o => Math.min(PILLAR_H, o.y + o.h - FLOOR.y0 - 8);
  function pillar(o) {
    const cx = o.x + o.w / 2, by = o.y + o.h, H = pillarH(o), top = by - H, iron = [[0, '#4d4142'], [0.28, '#9c8a84'], [0.5, '#6d5e5b'], [1, '#2a2224']];
    box(cx - 22, by - 9, 44, 9, hGrad(cx - 22, cx + 22, iron), 2); box(cx - 17, by - 17, 34, 9, hGrad(cx - 17, cx + 17, iron), 2);
    box(cx - 11, top + 14, 22, H - 30, hGrad(cx - 11, cx + 11, iron), 2, 1);
    ctx.fillStyle = 'rgba(20,12,12,0.4)'; ctx.fillRect(cx - 4, top + 22, 2, H - 46); ctx.fillRect(cx + 4, top + 22, 2, H - 46);   // flutes
    for (const yy of [by - 34, top + H * 0.42]) { box(cx - 14, yy - 5, 28, 10, hGrad(cx - 14, cx + 14, [[0, '#6b3d26'], [0.3, '#c58a62'], [1, '#3f251b']]), 1.8); for (const xx of [-9, 0, 9]) { circlePath(ctx, cx + xx, yy, 1.4); ctx.fillStyle = '#2a1812'; ctx.fill(); } }
    poly([[cx - 12, top + 16], [cx + 12, top + 16], [cx + 21, top + 6], [cx - 21, top + 6]], hGrad(cx - 21, cx + 21, iron), 2); box(cx - 23, top, 46, 8, hGrad(cx - 23, cx + 23, iron), 2);
  }
  // ------------------------------------------------------------------------------------------------ C: a casting pit sunk into the floor (static layer, nothing rises above it)
  function pit(g, o) {
    const P = (x, y, w, h, r, fill) => { roundRectPath(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); };
    g.save(); P(o.x - 7, o.y - 7, o.w + 14, o.h + 14, 7, '#5a463d'); g.lineWidth = 2; g.strokeStyle = COLORS.outline; g.stroke();
    g.strokeStyle = 'rgba(255,215,190,0.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(o.x - 4, o.y + o.h + 2); g.lineTo(o.x - 4, o.y - 4); g.lineTo(o.x + o.w + 3, o.y - 4); g.stroke();
    P(o.x, o.y, o.w, o.h, 4, '#0b0707'); g.lineWidth = 2; g.strokeStyle = COLORS.outline; g.stroke();
    g.save(); roundRectPath(g, o.x + 1, o.y + 1, o.w - 2, o.h - 2, 4); g.clip();
    const w = g.createLinearGradient(0, o.y, 0, o.y + 30); w.addColorStop(0, '#4a352c'); w.addColorStop(1, '#140c0b'); g.fillStyle = w; g.fillRect(o.x, o.y, o.w, 30);   // the far wall going down
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1.4; g.beginPath(); for (const yy of [10, 20]) { g.moveTo(o.x, o.y + yy); g.lineTo(o.x + o.w, o.y + yy); } for (let i = 0; i < o.w / 26; i++) for (let j = 0; j < 3; j++) { const xx = o.x + i * 26 + (j % 2 ? 13 : 0); g.moveTo(xx, o.y + j * 10); g.lineTo(xx, o.y + j * 10 + 10); } g.stroke();
    g.restore();
    for (const [a, b] of [[-3.5, -3.5], [o.w + 3.5, -3.5], [-3.5, o.h + 3.5], [o.w + 3.5, o.h + 3.5]]) { circlePath(g, o.x + a, o.y + b, 2); g.fillStyle = '#b08870'; g.fill(); }
    g.restore();
  }

  // ------------------------------------------------------------------------------------------------ the nozzle: a flanged pipe mouth on the wall, fed by a pipe that runs along the wall
  const LANE = 300, LANE_W = 54, OFF = 22;
  function puffs(x, y, dx, dy, len, w0, w1, n, a, warm = 0) {   // still steam: overlapping soft puffs from (x, y) along (dx, dy)
    const R = mulberry32((x * 31 + y * 17) >>> 0);
    for (let i = 0; i < n; i++) {
      const u = (i + R() * 0.7) / n, w = lerp(w0, w1, u), s = (R() - 0.5) * w * 1.1, px = x + dx * len * u - dy * s, py = y + dy * len * u + dx * s, r = w * (0.42 + R() * 0.3);
      const g = ctx.createRadialGradient(px, py, 0, px, py, r), al = a * (1 - u * 0.75), c = warm ? '255,226,200' : '226,228,236';
      g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(0.55, `rgba(${c},${al * 0.55})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; circlePath(ctx, px, py, r); ctx.fill();
    }
  }
  const DIR = { e: [1, 0], w: [-1, 0], s: [0, 1] };
  const COPPER = [[0, '#6b3d26'], [0.3, '#d09468'], [0.6, '#8a5434'], [1, '#3a2118']], IRON = [[0, '#5d4f4d'], [0.3, '#b3a09a'], [1, '#332a2b']];
  const NOZ = {
    floor(v) {
      const [x, y, d, ph] = v; ctx.save(); ctx.translate(x, y); ctx.rotate(d === 'e' ? 0 : d === 'w' ? Math.PI : Math.PI / 2);
      const g = ctx.createLinearGradient(OFF, 0, OFF + LANE, 0); g.addColorStop(0, 'rgba(210,190,178,0.06)'); g.addColorStop(1, 'rgba(210,190,178,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(OFF, -9); ctx.lineTo(OFF + LANE, -24); ctx.lineTo(OFF + LANE, 24); ctx.lineTo(OFF, 9); ctx.closePath(); ctx.fill();   // scoured floor: where it blows, even when calm
      if (ph === 'warn') {
        ctx.fillStyle = 'rgba(255,45,85,0.17)'; ctx.fillRect(OFF, -LANE_W / 2, LANE, LANE_W); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fillRect(OFF, -LANE_W / 2, LANE * 0.65, LANE_W);
        ctx.strokeStyle = 'rgba(255,60,95,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(OFF, -LANE_W / 2, LANE, LANE_W);
        ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,170,90,0.7)'; for (let i = 0; i < 5; i++) { const cx = OFF + 34 + i * 56; ctx.beginPath(); ctx.moveTo(cx - 6, -11); ctx.lineTo(cx + 5, 0); ctx.lineTo(cx - 6, 11); ctx.stroke(); }
      }
      ctx.restore();
    },
    stand(v) {
      const [x, y, d, ph] = v, hot = ph === 'idle' ? 0.45 : 1; ctx.save();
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
      const [x, y, d, ph] = v, [dx, dy] = DIR[d], oy = d === 's' ? -14 : -6, x0 = x + dx * 23, y0 = y + dy * 4 + oy;
      if (ph === 'idle') puffs(x0, y0, dx * 0.6, dy * 0.6 - 0.4, 18, 5, 9, 3, 0.13);
      else if (ph === 'warn') puffs(x0, y0, dx, dy, 60, 10, 22, 8, 0.26);
      else puffs(x0, y0, dx, dy, LANE + (d === 's' ? 30 : 0), 24, 56, 34, 0.38);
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
    if (!S0.neu || S0.kind === 'D') return O.obstacle(g, o, R);
    if (S0.kind === 'C') return pit(g, o);
    g.save(); g.beginPath(); g.ellipse(o.x + o.w / 2 + 14, o.y + o.h - 3, 34, 10, 0.06, 0, TAU); g.fillStyle = 'rgba(0,0,0,0.42)'; g.fill(); g.restore();
  };
  drawShaftPools = function () { O.pools(); if (S0.neu) for (const v of S0.vents) NOZ.floor(v); };
  drawShaftBeams = function () { O.beams(); if (S0.neu) for (const v of S0.vents) NOZ.over(v); };
  drawEntities = function (alpha) {   // 16h, plus the standing things in the sorted list
    if (!S0.neu) return O.entities(alpha);
    for (const v of S0.vents) NOZ.stand(v);   // on the walls: behind every body
    if (S0.kind !== 'B') return O.entities(alpha);
    const list = [], p = G.player;
    if (p && !p.dead) list.push({ o: p, x: ix(p, alpha), y: iy(p, alpha), pl: true });
    for (const e of G.enemies) list.push({ o: e, x: ix(e, alpha), y: iy(e, alpha) });
    ART_DETAIL = true;
    for (const o of G.arena.obstacles) list.push({ st: o, y: o.y + o.h });
    list.sort((a, b) => a.y - b.y); drawCorpses(); drawGhosts();
    for (const it of list) {
      if (it.st) { ctx.save(); ctx.globalAlpha *= columnAlpha(it.st, it.st.y + it.st.h - pillarH(it.st)); pillar(it.st); ctx.restore(); }
      else if (it.pl) drawPlayer(it.o, it.x, it.y); else drawEnemy(it.o, it.x, it.y);
    }
  };

  const FOES = {};
  function base() {
    if (FOES.ready) return;
    HD.setManual(true); HD.setWeapon('blade'); HD.newRun(44); G.state = 'play'; HD.setGod(true); G.biome = 1; G.biomeCleared = 2; HD.enterRoom({ kind: 'combat', reward: 'boon' });
    G.room.phase = 'intro'; HD.step(24); G.banner = null; G.tip = null; G.fade = 0; G.spawns.length = 0; G.enemies.length = 0; initAmbient();
    FOES.ready = true;
  }
  function pose(sc) {   // sc: { neu, kind, rects, vents, player, foes }
    base(); S0.neu = sc.neu; S0.kind = sc.kind; S0.vents = sc.vents; BIOME_LOOK.cinder.pools = sc.neu ? 'ash' : 'magma';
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
  const KINDS = ['A', 'B', 'C', 'D'], KN = { A: 'Pusta podłoga', B: 'Żeliwne filary', C: 'Doły odlewnicze', D: 'Dzisiejsze bloki, mniej' };
  const KD = { A: 'Nic nie stoi. Pokój robią tylko dysze i wrogowie. Nie ma osłony przed strzałami.', B: 'Smukłe filary hali, ten sam wzór co kolumny w Court. Prześwitują, gdy ktoś stoi za nimi.', C: 'Płaskie, nic nie zasłaniają. Nowa zasada: nie da się przez nie przejść, ale strzały lecą nad nimi.', D: 'Bloki, które znasz, tylko 1–4 zamiast 3–6, wszystkie krótkie.' };
  const PICK = { kind: null, lay: {} }, ST = { page: 'decide', full: null, phase: 0, err: '', copied: 0 };
  const PH = [['idle', 'idle'], ['warn', 'idle'], ['blast', 'warn']], PHN = ['spokój', 'ostrzeżenie', 'wybuch'];
  const kindEff = () => PICK.kind || 'B';
  const FULL_FOES = [['thrall', 470, 300], ['thrall', 800, 250], ['bulwark', 740, 510], ['flarecaster', 1130, 140], ['swarmer', 470, 545], ['swarmer', 510, 565], ['swarmer', 440, 575]];
  function roomScene(i, kind, ph) {
    const today = i < 0, rects = today ? OBSTACLE_TEMPLATES[-1 - i].rects : rectsOf(LAYOUTS[i], kind);
    const free = ([t, x, y]) => { const r = 26; for (const q of rects) if (x + r > q.x && x - r < q.x + q.w && y + r > q.y && y - r < q.y + q.h) return [t, x, q.y + q.h + r + 6]; return [t, x, y]; };
    return { neu: !today, kind, rects, vents: today ? [] : LAYOUTS[i].v.map((v, k) => [...v, PH[ph][k]]), player: [600, 588, -1.2], foes: FULL_FOES.map(free) };
  }
  const CACHE = {}; let pending = false;
  function need(key, f) {
    if (CACHE[key]) return CACHE[key]; if (pending || ST.err) return null; pending = true;
    setTimeout(() => { try { CACHE[key] = f(); } catch (e) { ST.err = String(e && e.message || e); console.error(e); } G.state = 'title'; pending = false; }, 20);
    return null;
  }
  const room = (i, kind, ph) => need(`room|${i}|${kind}|${ph}`, () => grab(roomScene(i, kind, ph), { x: 0, y: 0, w: 1280, h: 720 }, 1, true));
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
  const copyLine = () => `HD-098 m3: na podłodze ${PICK.kind ? PICK.kind + ' (' + KN[PICK.kind] + ')' : '?'}, układy: ${LAYOUTS.map(l => l.id + mark(l)).join(', ')}`;
  function copyPicks() {
    const s = copyLine(); ST.copied = 4;
    const fb = () => { let ta = document.getElementById('hd098copy'); if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd098copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); } ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {} setTimeout(() => { ta.style.display = 'none'; }, 6000); };
    try { navigator.clipboard.writeText(s).catch(fb); } catch (e) { fb(); }
  }
  const wait = (x, y, w, h) => { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(x, y, w, h); text(ST.err ? 'Błąd: ' + ST.err : 'Renderowanie…', x + w / 2, y + h / 2, 12, ST.err ? '#ff8a8a' : '#ffe08a', 'center', '700'); };
  const show = (img, x, y, w, h, on) => { if (!img) return wait(x, y, w, h); ctx.drawImage(img, x, y, w, h); ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };
  const GX = i => 24 + (i % 2) * 626, GY = i => 82 + Math.floor(i / 2) * 296, IW = 448, IH = 252;
  const PAGES = {
    decide() {
      text('HD-098, makieta 3: bez skał, dysze tylko na ścianach', 24, 68, 20, '#ffffff', 'left', '800');
      wrap('Skały wypadły. Dysze są teraz wyłącznie na bocznych i tylnej ścianie, z rurą, która je zasila. Zostaje pytanie, co ma stać na podłodze, i od razu porównujesz to w całym pokoju, nie na wycinku.', 24, 92, 1232, 12, '#c9d3e6', 16);
      text('1. Co stoi na podłodze', 24, 160, 14.5, '#ffe08a', 'left', '800'); btn('page|kind', 'pokaż →', 1156, 144, 100, 24, false, 12);
      KINDS.forEach((k, i) => { const x = 24 + i * 310; btn('kind|' + k, `${k} · ${KN[k]}${PICK.kind === k ? '  ✓' : ''}`, x, 174, 302, 28, PICK.kind === k, 12.5); wrap(KD[k], x + 4, 220, 294, 11, '#9fb0cc', 14); });
      text('2. Układy: weź tyle, ile chcesz', 24, 310, 14.5, '#ffe08a', 'left', '800'); btn('page|lay', 'pokaż →', 1156, 294, 100, 24, false, 12);
      LAYOUTS.forEach((l, i) => { const x = 24 + i * 310; btn(`lay|${l.id}`, `${l.id} · ${l.name}${PICK.lay[l.id] === true ? '  ✓ biorę' : PICK.lay[l.id] === false ? '  ✗ odpada' : ''}`, x, 324, 302, 28, PICK.lay[l.id] === true, 12); wrap(l.pl, x + 4, 370, 294, 11, '#9fb0cc', 14); });
      wrap('Moja rekomendacja: B i wszystkie cztery układy. Filary są cienkie, dają osłonę przed strzałami i pasują do hali. C jest najczystsze wizualnie i dokłada nową zasadę, ale osłony nie daje. A zostawia wrogom strzelającym cały pokój.', 24, 450, 1232, 12, '#c9d3e6', 16);
      wrap('Nieruchome klatki, sprawdzone tylko w headless Chromium.', 24, 502, 1232, 11, '#7f8ca6', 14);
    },
    kind() {
      text('1. Co stoi na podłodze, ten sam pokój (układ 1). Klik w obraz: cały pokój 1:1.', 24, 68, 14, '#ffffff', 'left', '800');
      KINDS.forEach((k, i) => { const x = GX(i), y = GY(i), on = PICK.kind === k; show(room(0, k, 0), x, y, IW, IH, on); HIT.push({ id: 'full|0|' + k, x, y, w: IW, h: IH }); btn('kind|' + k, k + (on ? '  ✓' : ''), x + IW + 10, y, 148, 28, on, 13, String(i + 1)); wrap(KN[k], x + IW + 12, y + 50, 146, 12.5, '#ffe08a', 16); wrap(KD[k], x + IW + 12, y + 92, 146, 11, '#c9d3e6', 15); });
    },
    lay() {
      text(`2. Układy. Klik w obraz: cały pokój 1:1. Na podłodze: ${kindEff()} · ${KN[kindEff()]}${PICK.kind ? '' : ' (zastępczo)'}.`, 24, 68, 14, '#ffffff', 'left', '800');
      LAYOUTS.forEach((l, i) => { const x = GX(i), y = GY(i), v = PICK.lay[l.id]; show(room(i, kindEff(), 0), x, y, IW, IH, v === true); HIT.push({ id: `full|${i}|${kindEff()}`, x, y, w: IW, h: IH }); btn(`layset|${l.id}|1`, 'biorę', x + IW + 10, y, 70, 28, v === true, 12); btn(`layset|${l.id}|0`, 'odpada', x + IW + 88, y, 70, 28, v === false, 12); wrap(`${l.id} · ${l.name}`, x + IW + 12, y + 50, 146, 12.5, v === false ? '#7f8ca6' : '#ffe08a', 16); wrap(l.pl, x + IW + 12, y + 92, 146, 11, '#c9d3e6', 15); });
    },
  };
  const TABS = [['decide', 'Lista'], ['kind', '1 Na podłodze'], ['lay', '2 Układy']];
  render = function () {
    HIT.length = 0; if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60);
    if (!staticCanvas) buildStatic(); View.staticDirty = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip(); ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    if (ST.full) {
      const F = ST.full, l = LAYOUTS[F.i], img = room(F.today ? -1 - F.i : F.i, F.kind, F.today ? 0 : ST.phase); if (img) ctx.drawImage(img, 0, 0, 1280, 720); else wait(0, 0, 1280, 720);
      ctx.fillStyle = 'rgba(10,8,18,0.9)'; ctx.fillRect(330, 664, 926, 52);
      fitText(F.today ? `Dziś: „${OBSTACLE_TEMPLATES[F.i].name}”` : `${F.kind} · ${KN[F.kind]}${PICK.kind === F.kind ? ' ✓' : ''} · układ ${l.id} ${l.name}: ${PICK.lay[l.id] === true ? '✓ biorę' : PICK.lay[l.id] === false ? '✗ odpada' : 'bez decyzji'} · ${PHN[ST.phase]}`, 793, 684, 910, 13, '#ffe08a', 'center', '800');
      fitText('Q W E R = A B C D · Enter wybiera wersję · ← → układ · 1 biorę · 2 odpada · P spokój / ostrzeżenie / wybuch · 0 dziś · Esc wróć', 793, 705, 910, 11.5, '#c9d3e6', 'center', '700');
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
    if (k === 'page') ST.page = a; else if (k === 'kind') PICK.kind = PICK.kind === a ? null : a; else if (k === 'layset') setLay(a, b === '1');
    else if (k === 'lay') PICK.lay[a] = PICK.lay[a] === undefined ? true : PICK.lay[a] ? false : undefined; else if (k === 'full') { ST.full = { i: +a, kind: b, today: false }; ST.phase = 0; } else if (k === 'copy') copyPicks();
  }
  canvas.addEventListener('mousedown', e => { if (ST.full) return; const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - View.offX) / View.scale, y = (e.clientY - r.top - View.offY) / View.scale; const h = [...HIT].reverse().find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('resize', () => { for (const k in CACHE) delete CACHE[k]; ST.err = ''; });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd098copy') return; const c = e.code, F = ST.full; e.stopImmediatePropagation(); if (c === 'Tab') e.preventDefault();
    if (F) { const q = { KeyQ: 'A', KeyW: 'B', KeyE: 'C', KeyR: 'D' }[c]; if (c === 'Escape' || c === 'KeyF') ST.full = null; else if (c === 'ArrowRight') F.i = (F.i + 1) % 4; else if (c === 'ArrowLeft') F.i = (F.i + 3) % 4; else if (c === 'Digit0') F.today = !F.today; else if (q) { F.kind = q; F.today = false; } else if (c === 'KeyP') ST.phase = (ST.phase + 1) % 3; else if (!F.today && c === 'Enter') PICK.kind = F.kind; else if (!F.today && c === 'Digit1') setLay(LAYOUTS[F.i].id, true); else if (!F.today && c === 'Digit2') setLay(LAYOUTS[F.i].id, false); return; }
    if (c === 'Escape') ST.page = 'decide'; else if (c === 'Tab') ST.page = TABS[(TABS.findIndex(t => t[0] === ST.page) + 1) % 3][0]; else if (c === 'KeyC') copyPicks(); else if (c === 'KeyF') act('full|0|' + kindEff());
    else if (ST.page === 'kind' && /^Digit[1-4]$/.test(c)) act('kind|' + KINDS[+c[5] - 1]);
  }, true);
  window.__HD098 = { PICK, ST, CACHE, LAYOUTS, rectsOf, act, copyLine, LANE, OFF, LANE_W };
  HD.setManual(true); G.state = 'title';
})();
