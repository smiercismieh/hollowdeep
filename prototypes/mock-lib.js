// Shared base of still-frame mockups on the real game (2026-12-24, from hd098/mockup3): python3 prototypes/game-proto.py prototypes/mock-lib.js <topic>.inject.js <out.html>
// MOCK({ id, title, intro, rec, phases, topics: [{ id, tab, name, note, multi, opts: [{ k, name, pl }], scene(k, phase) }], small }) builds: a list of decisions, one page per topic with
// whole rooms side by side, a click = the room at 1:1 (P = calm / warning / working, 0 = today), a copy line. multi: take or drop each option instead of picking one.
// A scene: { biome, rects, player: [x, y, aim], foes: [[type, x, y, edit]], floor(), stand(), sorted: [{ y, draw() }], over(), obstacle(g, o, R, old), hud(), pose(),
// goal (the line under the room's name), weapon, spawns: [[type, x, y, t]] }
const MK = {};
(() => {
  Sfx.play = () => {};
  let S0 = null;
  MK.outline = (w = 2) => { ctx.lineWidth = w; ctx.strokeStyle = COLORS.outline; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); };
  MK.hGrad = (x0, x1, st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  MK.vGrad = (y0, y1, st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  MK.box = (x, y, w, h, fill, lw = 2, r = 2) => { roundRectPath(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); MK.outline(lw); };
  MK.poly = (pts, fill, lw = 2) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (lw) MK.outline(lw); };
  MK.add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  MK.rnd = seed => mulberry32(seed >>> 0);
  MK.line = (pts, layers) => { ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, c] of layers) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } };
  MK.lane = (x, y, a, len, w, fill = 0.65) => {   // the game's red floor warning
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(255,45,85,0.17)'; ctx.fillRect(0, -w / 2, len, w); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fillRect(0, -w / 2, len * fill, w);
    ctx.strokeStyle = 'rgba(255,60,95,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(0, -w / 2, len, w); ctx.restore();
  };
  MK.blocks = (...c) => c.map(([x, y, w, h]) => ({ x: x - w / 2, y: y - h / 2, w, h }));
  const O = { obstacle: drawObstacle, entities: drawEntities, pools: drawShaftPools, beams: drawShaftBeams };
  drawObstacle = (g, o, R) => S0 && S0.obstacle ? S0.obstacle(g, o, R, O.obstacle) : O.obstacle(g, o, R);
  drawShaftPools = function () { O.pools(); if (S0 && S0.floor) S0.floor(); };
  drawShaftBeams = function () { O.beams(); if (S0 && S0.over) S0.over(); };
  drawEntities = function (alpha) {
    if (!S0) return O.entities(alpha);
    if (S0.stand) S0.stand();
    if (!S0.sorted) return O.entities(alpha);
    const list = S0.sorted.map(s => ({ st: s, y: s.y })), p = G.player; list.push({ o: p, x: p.x, y: p.y, pl: true });
    for (const e of G.enemies) list.push({ o: e, x: e.x, y: e.y });
    ART_DETAIL = true; list.sort((a, b) => a.y - b.y); drawCorpses(); drawGhosts();
    for (const it of list) if (it.st) { ctx.save(); it.st.draw(); ctx.restore(); } else if (it.pl) drawPlayer(it.o, it.x, it.y); else drawEnemy(it.o, it.x, it.y);
  };
  let ready = false;
  function pose(sc) {
    if (!ready) { HD.setManual(true); HD.setWeapon('blade'); HD.newRun(44); G.state = 'play'; HD.setGod(true); G.biomeCleared = 2; ready = true; }
    S0 = null; G.state = 'play'; HD.setGod(false); G.rng = new RNG(12); G.biome = sc.biome; HD.enterRoom({ kind: 'combat', reward: 'boon' }); G.vents = G.flows = G.goal = null; G.room.phase = 'intro'; HD.step(24); G.room.phase = 'fighting'; G.banner = G.tip = null; G.fade = 0; G.spawns.length = 0; G.wave = 2; G.waveCount = 3; G.kills = 41; G.runTime = 402; initAmbient();
    S0 = sc.today ? null : sc;
    const obstacles = sc.rects.map((r, i) => ({ ...r, glyph: i % 4 })); G.arena = { template: 'mockup', obstacles, rects: WALL_RECTS.concat(obstacles) };
    const p = G.player; p.x = p.px = sc.player[0]; p.y = p.py = sc.player[1]; p.aim = sc.player[2] || 0; p.vx = p.vy = 0; p.atk = p.dash = null; G.weapon = sc.weapon || 'blade'; for (const [type, x, y, t] of sc.spawns || []) G.spawns.push({ type, x, y, t, dur: CONFIG.waves.spawnTelegraph });
    const free = (x, y) => { for (const q of sc.rects) if (x + 26 > q.x && x - 26 < q.x + q.w && y + 26 > q.y && y - 26 < q.y + q.h) return [x, q.y + q.h + 32]; return [x, y]; };
    G.enemies.length = 0; for (const [type, x0, y0, ed] of sc.foes) { const [x, y] = free(x0, y0), e = makeEnemy(type, x, y); e.age = 5; e.t = 0.2; if (ed) Object.assign(e, ed); e.px = e.x; e.py = e.y; G.enemies.push(e); }
    G.hazards.length = G.particles.length = G.texts.length = G.toasts.length = 0; G.trauma = 0; G.hurtFlash = 0; G.vents = G.flows = G.goal = null; if (sc.pose && (!sc.today || sc.poseToday)) sc.pose(); buildStatic();
  }
  function grab(sc, z) {   // z: a close-up round sc.focus, rendered at that size (not scaled up)
    const vs = View.scale, Z = z && sc.focus ? sc.focus[2] || 2.6 : 1; View.scale = vs * Z; try { return shot(sc, Z, vs); } finally { View.scale = vs; View.staticDirty = true; }
  }
  function shot(sc, Z, vs) {
    pose(sc); const cv = canvas, k = vs * View.dpr, ox = Z > 1 ? clamp(sc.focus[0] - 640 / Z, 0, 1280 - 1280 / Z) : 0, oy = Z > 1 ? clamp(sc.focus[1] - 360 / Z, 0, 720 - 720 / Z) : 0;
    try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(k * Z, 0, 0, k * Z, -ox * k * Z, -oy * k * Z); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip(); drawWorld(1); const say = text; if (sc.goal && !sc.today) text = (t, ...a) => say(typeof t === 'string' && t.startsWith('Wave ') ? sc.goal : t, ...a); try { if (Z === 1) drawHUD(); } finally { text = say; } if (sc.hud && !sc.today && Z === 1) sc.hud(); ctx.restore(); }
    catch (e) { canvas.width = canvas.width; throw e; }
    const o = document.createElement('canvas'); o.width = Math.round(1280 * k); o.height = Math.round(720 * k); o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height); S0 = null; return o;
  }
  window.MOCK = M => {
    const PICK = {}, ST = { page: 'list', full: null, phase: 0, zoom: !!M.zoom, err: '', copied: 0 }, CACHE = {}, HIT = []; let pending = false;
    for (const t of M.topics) PICK[t.id] = t.multi ? {} : null;
    MK.pick = id => PICK[id];
    const need = (key, f) => { if (CACHE[key]) return CACHE[key]; if (pending || ST.err) return null; pending = true; setTimeout(() => { try { const ks = Object.keys(CACHE); if (ks.length > 40) delete CACHE[ks[0]]; CACHE[key] = f(); } catch (e) { ST.err = String(e && e.message || e); console.error(e); } G.state = 'title'; pending = false; }, 20); return null; };
    const topic = id => M.topics.find(t => t.id === id), phases = t => t.phases || M.phases;
    const img = (t, k, ph) => need([t.id, k, ph, t.multi && t.uses ? PICK[t.uses] : '', ST.zoom && t.zoom ? 'z' : ''].join('|'), () => grab(k === 'today' ? { ...t.today(ph), today: true } : t.scene(k, ph), ST.zoom && t.zoom)), tph = t => t.todayPh ? ST.phase : 0;
    const btn = (id, label, x, y, w, h, on, size = 12, key = '') => {
      HIT.push({ id, x, y, w, h }); const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
      ctx.fillStyle = on ? 'rgba(255,224,138,0.22)' : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      if (key) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, 16, h - 6); text(key, x + 11, y + h / 2 + 4, 10.5, '#c9d3e6', 'center', '800'); }
      fitText(label, x + (key ? 10 : 0) + w / 2, y + h / 2 + size * 0.36, w - 8 - (key ? 20 : 0), size, on ? '#ffe08a' : '#dfe6f2', 'center', '800');
    };
    const wrap = (str, x, y, maxW, size, color, lh) => { ctx.font = `600 ${size}px ${FONT_UI}`; let line = '', n = 0; for (const w of str.split(' ')) { const q = line ? line + ' ' + w : w; if (ctx.measureText(q).width > maxW && line) { text(line, x, y + n++ * lh, size, color, 'left', '600'); line = w; ctx.font = `600 ${size}px ${FONT_UI}`; } else line = q; } if (line) text(line, x, y + n * lh, size, color, 'left', '600'); return n + 1; };
    const state = (t, k) => t.multi ? PICK[t.id][k] : PICK[t.id] === k ? true : undefined;
    const copyLine = () => `${M.id}: ` + M.topics.map(t => t.multi ? `${t.tab}: ${t.opts.map(o => o.k + (PICK[t.id][o.k] === true ? ' tak' : PICK[t.id][o.k] === false ? ' nie' : ' ?')).join(', ')}` : `${t.tab}: ${PICK[t.id] ? PICK[t.id] + ' (' + t.opts.find(o => o.k === PICK[t.id]).name + ')' : '?'}`).join('; ');
    function copyPicks() {
      const s = copyLine(); ST.copied = 4;
      const fb = () => { let ta = document.getElementById('mockcopy'); if (!ta) { ta = document.createElement('textarea'); ta.id = 'mockcopy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '56px', zIndex: 9, font: '14px sans-serif' }); ta.onblur = () => { ta.style.display = 'none'; }; document.body.appendChild(ta); } ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) { /* he copies it by hand */ } };
      try { navigator.clipboard.writeText(s).catch(fb); } catch (e) { fb(); }
    }
    const show = (im, x, y, w, h, on) => { if (!im) { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(x, y, w, h); text(ST.err ? 'Błąd: ' + ST.err : 'Renderowanie…', x + w / 2, y + h / 2, 12, ST.err ? '#ff8a8a' : '#ffe08a', 'center', '700'); return; } ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x, y, w, h); ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };
    function list() {
      text(M.title, 24, 68, 20, '#ffffff', 'left', '800'); let y = 90 + 16 * wrap(M.intro, 24, 92, 1232, 12, '#c9d3e6', 16) + 14;
      M.topics.forEach((t, n) => {
        text(`${n + 1}. ${t.name}`, 24, y, 14, '#ffe08a', 'left', '800'); if (t.note) fitText(t.note, 1140, y, 720, 11.5, '#9fb0cc', 'right', '600'); btn('page|' + t.id, 'pokaż →', 1156, y - 16, 100, 24, false, 12); y += 13;
        const w = (1232 - 8 * (t.opts.length - 1)) / t.opts.length; let rows = 1;
        t.opts.forEach((o, i) => { const x = 24 + i * (w + 8), st = state(t, o.k); btn(`pick|${t.id}|${o.k}`, `${o.k} · ${o.name}${st === true ? (t.multi ? '  ✓ biorę' : '  ✓') : st === false ? '  ✗ odpada' : ''}`, x, y, w, 26, st === true, 12); rows = Math.max(rows, wrap(o.pl, x + 4, y + 41, w - 8, 10.5, '#9fb0cc', 13)); });
        y += 41 + rows * 13 + 14;
      });
      wrap(M.rec, 24, y, 1232, 12, '#c9d3e6', 16);
    }
    function page(t) {
      fitText(`${t.name}. Klik w obraz: cały ekran.${t.multi ? ' Weź tyle, ile chcesz.' : ''}`, 24, 66, 1000, 14, '#ffffff', 'left', '800'); btn('phase', `Stan: ${phases(t)[ST.phase]}`, 1064, 48, 192, 26, ST.phase > 0, 12, 'P'); if (t.zoom) btn('zoom', ST.zoom ? 'Zbliżenie' : 'Cały pokój', 900, 48, 156, 26, ST.zoom, 12, 'Z');
      const n = t.opts.length, IW = 448, IH = 252; t.opts.forEach((o, i) => { const x = 24 + (i % 2) * 626, yy = 82 + (i >> 1) * 296, st = state(t, o.k); show(img(t, o.k, ST.phase), x, yy, IW, IH, st === true); HIT.push({ id: `full|${t.id}|${o.k}`, x, y: yy, w: IW, h: IH });
        if (t.multi) { btn(`set|${t.id}|${o.k}|1`, 'biorę', x + IW + 10, yy, 70, 28, st === true, 12); btn(`set|${t.id}|${o.k}|0`, 'odpada', x + IW + 88, yy, 70, 28, st === false, 12); } else btn(`pick|${t.id}|${o.k}`, o.k + (st ? '  ✓' : ''), x + IW + 10, yy, 148, 28, st === true, 13, String(i + 1));
        const r = wrap(`${o.k} · ${o.name}`, x + IW + 12, yy + 50, 146, 12.5, st === false ? '#7f8ca6' : '#ffe08a', 16); wrap(o.long || o.pl, x + IW + 12, yy + 56 + r * 16, 146, 11, '#c9d3e6', 14.5); });
      if (n < 4 && t.today) { const x = 24 + (n % 2) * 626, yy = 82 + (n >> 1) * 296; show(img(t, 'today', tph(t)), x, yy, IW, IH, false); HIT.push({ id: `full|${t.id}|today`, x, y: yy, w: IW, h: IH }); wrap('Dziś (do porównania)', x + IW + 12, yy + 20, 146, 12.5, '#c9d3e6', 16); }
    }
    const TABS = [['list', 'Lista'], ...M.topics.map((t, i) => [t.id, `${i + 1} ${t.tab}`])], tw = Math.min(170, 1232 / TABS.length - 8);
    render = function () {
      HIT.length = 0; if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60); if (!staticCanvas) buildStatic(); View.staticDirty = false;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height); const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip(); ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
      if (ST.full) {
        const F = ST.full, t = topic(F.t), td = F.k === 'today', o = td ? null : t.opts.find(q => q.k === F.k), st = td ? undefined : state(t, F.k); show(img(t, F.k, td ? tph(t) : ST.phase), 0, 0, 1280, 720, false);
        ctx.fillStyle = 'rgba(10,8,18,0.9)'; ctx.fillRect(330, 664, 926, 52); fitText(td ? (t.todayPh ? `Dziś · ${phases(t)[ST.phase]}` : 'Dziś') : `${o.k} · ${o.name}: ${st === true ? (t.multi ? '✓ biorę' : '✓ wybrane') : st === false ? '✗ odpada' : 'bez decyzji'} · ${phases(t)[ST.phase]}`, 793, 684, 910, 13, '#ffe08a', 'center', '800');
        fitText(`← → następna · ${t.multi ? '1 biorę · 2 odpada' : 'Enter wybiera'} · P ${phases(t).join(' / ')}${t.zoom ? ' · Z zbliżenie' : ''}${t.today ? ' · 0 dziś' : ''} · Esc wróć`, 793, 705, 910, 11.5, '#c9d3e6', 'center', '700');
      } else {
        TABS.forEach(([p, n], i) => btn('page|' + p, n, 24 + i * (tw + 8), 12, tw, 28, ST.page === p, 12)); if (ST.page === 'list') list(); else page(topic(ST.page));
        ctx.fillStyle = '#15101f'; ctx.fillRect(0, 674, 1280, 46); fitText(copyLine(), 24, 692, 1070, 11.5, '#ffe08a', 'left', '800'); btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybór', 1110, 678, 146, 24, ST.copied > 0, 12, 'C');
        fitText('Tab = następna zakładka · P = stan · Z = zbliżenie · Esc = lista · C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
      }
      drawCursor(); ctx.restore();
    };
    function act(id) {
      const [c, t, k, v] = id.split('|'), T = t && topic(t);
      if (c === 'page') { ST.page = t; ST.phase = 0; } else if (c === 'phase') ST.phase = (ST.phase + 1) % (ST.page !== 'list' ? phases(topic(ST.page)).length : 1); else if (c === 'full') ST.full = { t, k }; else if (c === 'zoom') ST.zoom = !ST.zoom; else if (c === 'copy') copyPicks();
      else if (c === 'pick') { if (T.multi) { const p = PICK[t]; p[k] = p[k] === undefined ? true : p[k] ? false : undefined; } else PICK[t] = PICK[t] === k ? null : k; } else if (c === 'set') PICK[t][k] = PICK[t][k] === (v === '1') ? undefined : v === '1';
    }
    canvas.addEventListener('mousedown', e => { if (ST.full) { ST.full = null; return; } const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - View.offX) / View.scale, y = (e.clientY - r.top - View.offY) / View.scale, h = [...HIT].reverse().find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
    window.addEventListener('resize', () => { for (const k in CACHE) delete CACHE[k]; ST.err = ''; });
    window.addEventListener('keydown', e => {
      if (e.target && e.target.id === 'mockcopy') return; const c = e.code, F = ST.full; e.stopImmediatePropagation(); if (c === 'Tab') e.preventDefault();
      if (c === 'KeyZ') { ST.zoom = !ST.zoom; return; }
      if (F) { const t = topic(F.t), ks = t.opts.map(o => o.k), i = ks.indexOf(F.k); if (c === 'Escape' || c === 'KeyF') ST.full = null; else if (c === 'ArrowRight') F.k = ks[(i + 1) % ks.length]; else if (c === 'ArrowLeft') F.k = ks[(Math.max(i, 0) + ks.length - 1) % ks.length]; else if (c === 'Digit0' && t.today) F.k = F.k === 'today' ? ks[0] : 'today'; else if (c === 'KeyP') ST.phase = (ST.phase + 1) % phases(t).length; else if (F.k !== 'today') { if (t.multi && c === 'Digit1') act(`set|${t.id}|${F.k}|1`); else if (t.multi && c === 'Digit2') act(`set|${t.id}|${F.k}|0`); else if (!t.multi && c === 'Enter') act(`pick|${t.id}|${F.k}`); } return; }
      if (c === 'Escape') act('page|list'); else if (c === 'Tab') act('page|' + TABS[(TABS.findIndex(q => q[0] === ST.page) + 1) % TABS.length][0]); else if (c === 'KeyC') copyPicks(); else if (c === 'KeyP') act('phase'); else if (ST.page !== 'list' && !topic(ST.page).multi && /^Digit[1-4]$/.test(c)) { const o = topic(ST.page).opts[+c[5] - 1]; if (o) act(`pick|${ST.page}|${o.k}`); }
    }, true);
    window.__MOCK = { M, PICK, ST, CACHE, act, copyLine }; HD.setManual(true); G.state = 'title';
  };
})();
