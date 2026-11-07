// HD-077 visual audit: page-side helpers (injected into dist/hollowdeep.html, nothing in src/ changes).
(() => {
  const A = window.AUD = { off: new Set() };
  const GROUPS = {
    T: ['drawTalentGround', 'drawTalentOver'],                                  // the HD-076 talent tells
    P: ['drawTalentGround', 'drawTalentOver', 'drawRunes', 'drawRunePreview', 'drawVariantFx', 'drawArrows', 'drawParticles', 'drawTexts',
        'drawAimMarker', 'drawDashMark', 'drawDemon', 'drawStatusGround', 'drawStatusBack', 'drawStatusFx', 'drawStatusFxSide', 'drawNoParryMarks'],   // everything player-made
    F: ['drawGroundTelegraphs', 'drawHazardsAndRings', 'drawBossTelegraphs', 'drawLineTelegraphs', 'drawProjectiles', 'drawZones', 'drawFirePools'],   // threats
    X: ['drawParticles'], N: ['drawTexts'], S: ['drawStatusGround', 'drawStatusBack', 'drawStatusFx', 'drawStatusFxSide'],
    V: ['drawVariantFx', 'drawRunes', 'drawRunePreview', 'drawArrows', 'drawDemon'],
  };
  A.GROUPS = GROUPS;
  const all = new Set(Object.values(GROUPS).flat().concat(['drawHUD', 'drawCursor', 'drawTutorial', 'drawTip', 'drawBanner', 'drawToasts']));
  for (const n of all) {
    const f = window[n]; if (typeof f !== 'function') { console.log('AUD missing', n); continue; }
    window[n] = function (...a) { if (A.off.has(n)) return; return f.apply(this, a); };
  }
  const NOHUD = ['drawHUD', 'drawCursor', 'drawTutorial', 'drawTip', 'drawBanner', 'drawToasts'];
  A.setOff = groups => { A.off = new Set(NOHUD); for (const g of groups) for (const n of GROUPS[g]) A.off.add(n); };

  A.base = (w, v, tal, biome = 0) => {
    if (A.realWave) window.spawnWave = A.realWave;
    Input.clear(); Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9;
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.spawns && (G.spawns.length = 0);
    G.biome = biome; G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    G.variant = v; G.tal = tal || null; if (G.room) { G.room.phase = 'fighting'; G.room.kind = 'combat'; }
    G.doors && (G.doors.length = 0);
    const p = G.player; p.atk = null; p.spec = null; p.x = p.px = 640; p.y = p.py = 380; p.vx = p.vy = 0; p.specialCd = 0; p.aim = 0; p.face = 0;
    if (w === 'staff') staffState(p);
    A.aim(760, 380); G.trauma = 0;
    if (!A.realWave) A.realWave = window.spawnWave; window.spawnWave = function () {};   // hand-built scene: no further waves (a boss room composes waves from the biome table)
    return p;
  };
  A.foe = (type, x, y, o = {}) => { const e = makeEnemy(type, x, y); e.age = 5; e.px = x; e.py = y; Object.assign(e, o); G.enemies.push(e); return e; };
  A.boon = (id, rarity = 'rare', mult = 1.4) => { G.boons.push({ id, rarity, mult }); recalcStats(); };
  A.aim = (x, y) => { Input.mouseX = x; Input.mouseY = y; };
  const code = { atk: 'Mouse0', spec: 'Mouse2', dash: 'Space' };
  A.hold = (b, on) => { on ? Input.down.add(code[b]) : Input.down.delete(code[b]); };
  A.press = b => { if (b === 'atk') Input.attackAt = G.clock; if (b === 'spec') Input.specialAt = G.clock; if (b === 'dash') Input.dashAt = G.clock; };
  A.move = (dx, dy) => { for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) Input.down.delete(c); if (dx > 0) Input.down.add('KeyD'); if (dx < 0) Input.down.add('KeyA'); if (dy > 0) Input.down.add('KeyS'); if (dy < 0) Input.down.add('KeyW'); };
  A.step = n => HD.step(n);
  // keep foes from acting (for clean frames) unless a scene wants them
  A.freeze = on => { for (const e of G.enemies) { if (on) { e._t = e.t; } } };

  // render one frame with some groups off; particles spawned during render are dropped (lob trails, pollen use Math.random in draw)
  A.render = groups => {
    const np = G.particles.length; G.trauma = 0; if (!A.keepFlash) G.hurtFlash = 0;
    A.setOff(groups); HD.renderOnce(); G.particles.length = np;
  };
  const cv = () => document.getElementById('game');
  A.grab = (roi) => {   // roi in logical px -> ImageData at device px
    const s = View.scale * View.dpr, c = cv().getContext('2d');
    const x = Math.round(View.offX * View.dpr + roi.x * s), y = Math.round(View.offY * View.dpr + roi.y * s), w = Math.round(roi.w * s), h = Math.round(roi.h * s);
    return { d: c.getImageData(x, y, w, h), s };
  };
  A.png = (roi, zoom = 1) => {   // crop at device px; zoom > 1 = nearest-neighbour enlarge (for looking only; judging is at 1:1)
    const { d, s } = A.grab(roi), o = document.createElement('canvas'); o.width = d.width; o.height = d.height; o.getContext('2d').putImageData(d, 0, 0);
    if (zoom === 1) return o.toDataURL('image/png');
    const z = document.createElement('canvas'); z.width = d.width * zoom; z.height = d.height * zoom; const zc = z.getContext('2d'); zc.imageSmoothingEnabled = false; zc.drawImage(o, 0, 0, z.width, z.height);
    return z.toDataURL('image/png');
  };
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const LUT = new Float32Array(256); for (let i = 0; i < 256; i++) LUT[i] = lin(i);
  const Y = (d, i) => 0.2126 * LUT[d[i]] + 0.7152 * LUT[d[i + 1]] + 0.0722 * LUT[d[i + 2]];
  const hue = (d, i) => { const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn; if (c < 1e-6) return [0, 0];
    let h = mx === r ? ((g - b) / c) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4; h *= 60; if (h < 0) h += 360; return [h, c / mx]; };
  const lab = (d, i) => { const r = LUT[d[i]], g = LUT[d[i + 1]], b = LUT[d[i + 2]];
    let X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Yv = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
    const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; X = f(X); Yv = f(Yv); Z = f(Z); return [116 * Yv - 16, 500 * (X - Yv), 200 * (Yv - Z)]; };
  const dE = (p, q, i) => { const a = lab(p, i), b = lab(q, i); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  A.dE = dE;
  // compare two renders: "with" (on) vs "without" (off) over a roi
  A.diff = (roi, onGroups, offGroups) => {
    A.render(offGroups); const a = A.grab(roi); A.render(onGroups); const b = A.grab(roi);
    const da = a.d.data, db = b.d.data, s2 = a.s * a.s; let n = 0, sdy = 0, red = 0, ys = [], wc = 0, bgY = 0;
    const thr = 14;
    for (let i = 0; i < da.length; i += 4) {
      const dd = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]));
      if (dd <= thr) continue;
      n++; const y1 = Y(db, i), y0 = Y(da, i); sdy += Math.abs(y1 - y0); bgY += y0; ys.push(y1);
      const [h, sat] = hue(db, i); if (sat > 0.35 && (h >= 330 || h < 18) && y1 > y0 + 0.01) red++;
      if (y1 > 0.6) wc++;
    }
    ys.sort((p, q) => p - q);
    const r = { area: Math.round(n / s2), meanDY: n ? +(sdy / n).toFixed(3) : 0, energy: Math.round(sdy / s2), redFrac: n ? +(red / n).toFixed(2) : 0,
      p95Y: n ? +ys[Math.floor(n * 0.95)].toFixed(2) : 0, bgY: n ? +(bgY / n).toFixed(3) : 0, whiteFrac: n ? +(wc / n).toFixed(2) : 0 };
    r.contrast = n ? +(((r.p95Y + 0.05) / (r.bgY + 0.05))).toFixed(1) : 0;   // WCAG-style ratio of the effect's bright pixels to what was under them
    return r;
  };
  // how much of a threat signal is left once the player's effects are drawn over it: telegraph (F on vs off) with P off, then with P on
  A.occl = (roi, pGroup = 'P') => {
    const sig = (pOn) => {
      const offP = pOn ? [] : [pGroup];
      A.render(offP.concat(['F'])); const a = A.grab(roi); A.render(offP); const b = A.grab(roi); return [a.d.data, b.d.data, a.s];
    };
    const [a0, b0, s] = sig(false), [a1, b1] = sig(true);
    let nT = 0, keep = 0, covered = 0, nN = 0, keepN = 0, covN = 0, lostN = 0, lost = 0;
    const W = Math.round(roi.w * s), p = G.player, cx = (p.x - roi.x) * s, cy = (p.y - roi.y) * s, R2 = (A.nearR || 100) * s * (A.nearR || 100) * s;
    for (let i = 0; i < a0.length; i += 4) {
      const d0 = dE(b0, a0, i); if (d0 < 8) continue;   // a telegraph pixel (CIE76 dE > 8)
      nT++; const d1 = dE(b1, a1, i), kk = Math.min(1, d1 / d0); keep += kk; if (kk < 0.5) lost++;
      const pc = Math.max(Math.abs(a1[i] - a0[i]), Math.abs(a1[i + 1] - a0[i + 1]), Math.abs(a1[i + 2] - a0[i + 2])); if (pc > 14) covered++;
      const q = i >> 2, X = q % W - cx, Yy = (q / W | 0) - cy;
      if (X * X + Yy * Yy * 1.6 < R2) { nN++; keepN += kk; if (pc > 14) covN++; if (kk < 0.5) lostN++; }
    }
    return { teleArea: Math.round(nT / (s * s)), coveredFrac: nT ? +(covered / nT).toFixed(2) : 0, signalLeft: nT ? +(keep / nT).toFixed(2) : 1,
      nearArea: Math.round(nN / (s * s)), nearCovered: nN ? +(covN / nN).toFixed(2) : 0, nearLeft: nN ? +(keepN / nN).toFixed(2) : 1, lost: nT ? +(lost / nT).toFixed(2) : 0, nearLost: nN ? +(lostN / nN).toFixed(2) : 0 };
  };
  A.time = (groups, n = 20) => { A.setOff(groups); const t0 = performance.now(); for (let i = 0; i < n; i++) HD.renderOnce(); return +((performance.now() - t0) / n).toFixed(2); };
})();
(() => {
  const A = window.AUD;
  // step through an effect; keep the frame with the most luminance energy; images of that frame at 1:1 (+ an optional 3x crop)
  A.track = (roi, n, k, off = ['P'], zroi = null, first = 0) => {
    let best = null; const list = [];
    if (first) HD.step(first);
    for (let i = 0; i < n; i++) {
      if (i) HD.step(k);
      const m = A.diff(roi, [], off); list.push(m.energy);
      if (!best || m.energy > best.m.energy) best = { m, i, t: +((first + i * k) * DT).toFixed(2), img: A.png(roi), z: zroi ? A.png(zroi, 3) : null };
    }
    return { best, list, life: +(list.filter(e => e > 15).length * k * DT).toFixed(2), mean: Math.round(list.reduce((a, b) => a + b, 0) / n) };
  };
  A.out = (tr, extra = {}) => {
    const images = [{ tag: '1x', url: tr.best.img }]; if (tr.best.z) images.push({ tag: 'z3', url: tr.best.z });
    return Object.assign({ peak: tr.best.m, peakAt: tr.best.t, life: tr.life, meanEnergy: tr.mean, curve: tr.list, images }, extra);
  };
})();

(() => {
  const A = window.AUD;
  A.tele = (e) => {   // put a foe in the middle of its wind-up, aimed at the player (drawing only; no step after this)
    const p = G.player, c = e.def.cfg, d = Math.atan2(p.y - e.y, p.x - e.x); e.dir = d; e.face = d; e.aimDir = d; e.zx = e.x; e.zy = e.y;
    const T = e.type;
    if (T === 'husk' || T === 'thrall' || T === 'brute' || T === 'elite' || T === 'bulwark') { e.state = 'windup'; e.t = c.windup * 0.6; }
    else if (T === 'swarmer') { e.state = 'crouch'; e.t = c.crouch * 0.6; }
    else if (T === 'bonecaller' || T === 'lasher' || T === 'lancer') { e.state = 'aim'; e.t = c.aimTime * 0.55; }
    else if (T === 'sporecap') { e.state = 'swell'; e.t = c.swell * 0.6; }
    else if (T === 'stalker') { e.state = 'reveal'; e.t = c.revealTime * 0.6; }
    else if (T === 'oathknight') { e.state = 'cut_w'; e.cut = 0; e.t = c.cuts[0].windup * 0.6; }
  };
  A.teleAll = () => { for (const e of G.enemies) A.tele(e); };
  A.hazard = (x, y, r = 70, kind = 'hex') => { G.hazards.push({ src: 'audit', x, y, r, t: 0.5, delay: 1, dmg: 0, done: false, kind }); };
  // occlusion over a run of samples: step, re-pose the wind-ups, measure
  A.occlTrack = (roi, n, k, pg = 'P', first = 0) => {
    if (first) HD.step(first);
    const out = []; let worst = null;
    for (let i = 0; i < n; i++) {
      if (i) HD.step(k);
      A.teleAll(); if (A.haz) A.haz();
      const o = A.occl(roi, pg); out.push(o.nearLeft);
      if (!worst || o.nearLeft < worst.o.nearLeft) { A.render([]); worst = { o, i, img: A.png(roi) }; A.render(['F']); worst.noF = A.png(roi); A.render([pg]); worst.noP = A.png(roi); }
    }
    return { worst: worst.o, at: worst.i, mean: +(out.reduce((a, b) => a + b, 0) / n).toFixed(2), curve: out, images: [{ tag: 'occl', url: worst.img }, { tag: 'occl_noF', url: worst.noF }, { tag: 'occl_noP', url: worst.noP }] };
  };
})();
