// Prototype (HD-057 + HD-053, night 2026-10-31): the Maul's Quake (RMB) readability. Built on the real game (prototypes/game-proto.py), 1:1.
// python prototypes/game-proto.py prototypes/archive/quake.inject.js out.html
// Today: three ring bursts, no aim preview. A "Stepping stones": a dashed preview of the three burst circles when RMB is ready; on cast each circle
// fills toward its moment, then erupts; the last (heavy) one has a double gold rim. B "Fault line": the preview is the path and the far circle; on cast a
// crack runs along the ground and reaches each circle as it erupts. C "Lane": the preview is the whole strip the bursts cover; on cast it fills forward.
// Gameplay is the real one (MC().quake: 3 bursts, 70 px apart, first at 60 px, 0.15 s apart, radius 55, only the last heavy); only the drawing changes.
// Modes: "Play" (you play the Maul: hold LMB / RMB as usual) and "Demo" (you stand still, the Quake fires every 1.6 s into a line of dummies).
(() => {
  const ST = { v: 'A', mode: 'demo', biome: 0, preview: true };
  const GOLD = '255,230,176', HOT = '255,214,110', STONE = '#cdb48a';
  const quakes = [];   // { x, y, dir, c0 } drawing state only
  const Q = () => MC().quake;
  const at = (q, i) => { const k = Q().first + i * Q().gap; return [q.x + Math.cos(q.dir) * k, q.y + Math.sin(q.dir) * k]; };

  const oldStart = startQuake;
  startQuake = function (p) { quakes.push({ x: p.x, y: p.y, dir: p.aim, c0: G.clock }); return oldStart(p); };
  const oldUM = updateMaul;
  updateMaul = function (p, dt) {
    if (ST.v === 'today') return oldUM(p, dt);
    const rf = ringFx, db = depthBurst; ringFx = () => {}; depthBurst = () => {};
    try { return oldUM(p, dt); } finally { ringFx = rf; depthBurst = db; }
  };

  // --- shared drawing ---------------------------------------------------------------------------
  const ring = (x, y, R, a, w, rgb = GOLD, dash) => { ctx.save(); if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = -AT * 20; } circlePath(ctx, x, y, R); ctx.lineWidth = w; ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.stroke(); ctx.restore(); };
  const disc = (x, y, R, a, rgb = GOLD) => { circlePath(ctx, x, y, R); ctx.fillStyle = `rgba(${rgb},${a})`; ctx.fill(); };
  const erupt = (x, y, R, heavy, u) => {   // u: 0..1 after the burst moment
    const k = 1 - u;
    disc(x, y, R * (0.6 + 0.4 * u), 0.28 * k, heavy ? HOT : GOLD);
    ring(x, y, R * (0.85 + 0.25 * u), 0.9 * k, heavy ? 4 : 3, heavy ? HOT : GOLD);
    if (heavy) ring(x, y, R * (1.05 + 0.3 * u), 0.7 * k, 2, HOT);
  };
  const fired = {};
  const burstFx = (x, y, R, heavy) => { depthBurst(x, y, R * 0.7, heavy ? HOT : '230,210,170', STONE); dots(x, y, heavy ? 16 : 9, 240, STONE, 0.45, 3, 300); };

  function preview(p) {
    if (!ST.preview || !p || p.dead || G.variant !== 'maul' || p.specialCd > 0 || p.quake || ST.v === 'today') return;
    const q = { x: p.x, y: p.y, dir: p.aim }, R = Q().radius, n = Q().count;
    if (ST.v === 'A') for (let i = 0; i < n; i++) { const [x, y] = at(q, i); ring(x, y, R, i === n - 1 ? 0.42 : 0.26, 1.4, i === n - 1 ? HOT : GOLD, [5, 8]); }
    if (ST.v === 'B') { const [x, y] = at(q, n - 1); ctx.save(); ctx.setLineDash([4, 9]); ctx.lineDashOffset = -AT * 20; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(q.dir) * 20, p.y + Math.sin(q.dir) * 20); ctx.lineTo(x, y); ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${GOLD},0.35)`; ctx.stroke(); ctx.restore(); ring(x, y, R, 0.4, 1.4, HOT, [5, 8]); }
    if (ST.v === 'C') lane(q, 1, 0.22, true);
  }
  function lane(q, fill, a, dash) {   // the strip the bursts cover: from the first circle's back edge to the last circle's front edge
    const Qc = Q(), R = Qc.radius, s0 = Qc.first - R, len = Qc.first + (Qc.count - 1) * Qc.gap + R - s0;
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.dir);
    roundRectPath(ctx, s0, -R, len, R * 2, R);
    if (dash) { ctx.setLineDash([6, 8]); ctx.lineDashOffset = -AT * 20; ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${GOLD},${a + 0.12})`; ctx.stroke(); }
    else { ctx.save(); ctx.clip(); ctx.fillStyle = `rgba(${GOLD},${a})`; ctx.fillRect(s0, -R, len * fill, R * 2); ctx.restore(); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${GOLD},${a + 0.25})`; ctx.stroke(); }
    ctx.restore();
  }
  function crack(q, reach, a) {   // a jagged fissure from the player toward `reach` px (deterministic jags)
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.dir); ctx.beginPath(); ctx.moveTo(18, 0);
    for (let d = 18; d < reach; d += 12) ctx.lineTo(d, Math.sin(d * 0.37 + q.c0 * 7) * 5 + Math.sin(d * 0.11) * 3);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = `rgba(20,12,6,${0.7 * a})`; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${HOT},${0.85 * a})`; ctx.stroke();
    ctx.restore();
  }
  function drawQuakes() {
    const Qc = Q(), n = Qc.count, R = Qc.radius;
    for (let j = quakes.length - 1; j >= 0; j--) {
      const q = quakes[j], age = G.clock - q.c0, end = (n - 1) * Qc.delay + 0.45;
      if (age > end || ST.v === 'today') { quakes.splice(j, 1); continue; }
      const fadeAll = clamp((end - age) / 0.2, 0, 1);
      if (ST.v === 'C') lane(q, clamp(age / ((n - 1) * Qc.delay + 0.05), 0, 1), 0.16 * fadeAll, false);
      if (ST.v === 'B') { const reach = Qc.first + clamp(age / Qc.delay, 0, n - 1) * Qc.gap; crack(q, Math.min(reach, Qc.first + (n - 1) * Qc.gap), fadeAll); }
      for (let i = 0; i < n; i++) {
        const [x, y] = at(q, i), tb = i * Qc.delay, heavy = i === n - 1;
        if (age < tb) {   // waiting: the circle fills toward its moment
          if (ST.v === 'A' || ST.v === 'C') { const u = clamp(age / Math.max(tb, 0.05), 0, 1); ring(x, y, R, 0.55, heavy ? 2.4 : 1.6, heavy ? HOT : GOLD); disc(x, y, R * u, 0.14); }
          if (ST.v === 'B') ring(x, y, R, 0.3, 1.2, heavy ? HOT : GOLD, [4, 6]);
        } else {
          const u = clamp((age - tb) / 0.3, 0, 1); if (u < 1) erupt(x, y, R, heavy, u);
          const key = q.c0 + ':' + i; if (!fired[key]) { fired[key] = 1; burstFx(x, y, R, heavy); }
        }
      }
    }
  }
  const oldPrev = drawRunePreview;
  drawRunePreview = function () { oldPrev(); if (G.variant === 'maul') { drawQuakes(); preview(G.player); } };

  // --- scenes -------------------------------------------------------------------------------------
  let demoT = 0;
  const oldTick = HD.step;
  function scene() {
    const G = HD.G;
    Object.assign(HD.Save.data.upgrades, { arsenal: 1, sorcery: 1 }); (HD.Save.data.vbought || (HD.Save.data.vbought = {}))['maul'] = true;
    if (HD.Pact.data) (HD.Pact.data.best || (HD.Pact.data.best = {}))['blade'] = { lv: 30, time: 900, ranks: {}, v: 'proto', date: '' };
    (HD.Save.data.variants || (HD.Save.data.variants = {}))['blade'] = 'maul';
    HD.setManual(true); HD.setWeapon('blade'); HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200);
    G.biome = ST.biome; G.banner = null; if (G.toasts) G.toasts.length = 0;
    HD.setBot(false); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); G.particles.length = 0; G.texts.length = 0; G.corpses.length = 0; if (G.room.queue) G.room.queue.length = 0;
    G.room.phase = 'fight'; G.waveCount = 99;
    const p = G.player; p.x = p.px = 360; p.y = p.py = 380; p.aim = 0;
    if (ST.mode === 'demo') {
      for (let i = 0; i < 5; i++) { const e = makeEnemy('husk', 430 + i * 55, 380 + (i % 2 ? 40 : -40)); e.age = 1; e.def = Object.assign({}, e.def, { update() {} }); e.maxHp = e.hp = 99999; G.enemies.push(e); }
    }
    HD.setManual(false);
  }
  const demoLoop = () => {
    const G = HD.G, p = G.player;
    if (ST.mode === 'demo' && p && G.state === 'play') {
      p.x = p.px = 360; p.y = p.py = 380; p.aim = 0; p.hp = p.maxHp;
      for (const e of G.enemies) e.hp = e.maxHp;
      if (G.clock - demoT > 1.6) { demoT = G.clock; p.specialCd = 0; startQuake(p); }
    }
    requestAnimationFrame(demoLoop);
  };
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', font: '600 13px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.9)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550', maxWidth: '96vw' });
  function render() {
    bar.innerHTML = '';
    const lab = t => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = 0.7; bar.appendChild(s); };
    const btn = (t, on, f, re = true) => { const b = document.createElement('button'); b.textContent = t; Object.assign(b.style, { font: 'inherit', padding: '4px 9px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid ' + (on ? '#5ff3ff' : '#3a3550'), background: on ? '#123a44' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); if (re) scene(); render(); }; bar.appendChild(b); };
    lab('Quake:'); [['today', 'dziś'], ['A', 'A · kamienie'], ['B', 'B · pęknięcie'], ['C', 'C · pas']].forEach(([k, t]) => btn(t, ST.v === k, () => { ST.v = k; }, false));
    btn(ST.preview ? 'podgląd celu: tak' : 'podgląd celu: nie', ST.preview, () => { ST.preview = !ST.preview; }, false);
    lab('Tryb:'); [['demo', 'demo (stoisz)'], ['play', 'graj sam']].forEach(([k, t]) => btn(t, ST.mode === k, () => { ST.mode = k; }));
    lab('Biom:'); ['1', '2', '3', '4'].forEach((t, i) => btn(t, ST.biome === i, () => { ST.biome = i; }));
    lab('H: ukryj · F11: pełny ekran');
  }
  addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; }, true);
  addEventListener('load', () => { scene(); document.body.appendChild(bar); render(); demoLoop(); });
  window.PROTO = { ST, scene, render };
})();
