// Prototype 1 (HD-077, decision 026, 2026-11-07): Maciej's mockup picks in motion, in the real game. He plays; foes, telegraphs and effects are live.
//   python prototypes/game-proto.py prototypes/hd077/proto1.inject.js "Claude outputs/HD-077/prototyp1.html"
// Picks (mockup 1, "HD-077 m1: podłoga A, wybuchy B, rain cloak B"):
//   floor A  = foe floor telegraphs drawn AFTER the player's floor marks (talent tells, runes, glyphs, rain, Quake, decoy); here also the Maul's slam area,
//              which today sits in the after-bodies layer (drawNoParryMarks); key M puts it back where it is today to compare;
//   bursts B = only the big bursts at 50% (rings >= 6 px or radius >= 60, side-view pillars, heavy smears, the frost nova), per particle, draw order kept;
//   rain B   = Rain Cloak's edge in the rain colour (2-2.6 px, no white, no fill) + the feet rim.
// Also: the Maul slam rim restored (KNOWN_ISSUES #180, key R). Nothing in src/ changes; every option hooks a drawing function.
// Page text is Polish (Maciej's tool); code and comments are English.
(() => {
  const ST = { floor: true, bursts: true, rain: true, maulDown: true, rim: true, k: 'staff', biome: 0, speed: 1, bot: false, hide: false, verdict: {}, copied: 0, seq: 0 };
  const LOAD = {
    staff: { name: 'Staff: runa', w: 'staff', v: null, hint: 'Kładź runy (PPM) na telegrafach: czy krawędź i wypełnienie (kiedy uderzy) foe\'a są nad runą? Czy Twoją runę nadal widać?' },
    glyphs: { name: 'Glify', w: 'staff', v: 'glyphs', hint: 'Rozstaw 3 glify pod tłumem: czy pasy, slamy i hexy są czytelne na glifach i w ich wybuchu?' },
    rain: { name: 'Deszcz + Rain Cloak', w: 'bow', v: 'rain', tal: ['rain', 2, 'rainCloak'], hint: 'Rzuć deszcz pod siebie i obok. Czy wiesz, kiedy jesteś pod deszczem? Czy brzeg deszczu nie wygrywa z czerwonym kręgiem?' },
    maul: { name: 'Maul: slam + Quake', w: 'blade', v: 'maul', hint: 'Trzymaj LPM (slam) w tłumie, potem PPM (Quake). Pole slamu ma obrys (#180, R). M = pole slamu jak dziś (nad telegrafami).' },
    epi: { name: 'Maul + Epicentre', w: 'blade', v: 'maul', tal: ['maul', 1, 'epicentre'], hint: 'PPM w tłumie: pęknięcia Epicentre pod telegrafami foe\'ów. Czy krawędź Epicentre nadal widać?' },
    blade: { name: 'Blade + Cinder + Glacial', w: 'blade', v: null, boons: ['cinder_burst', 'glacial_step'], hint: 'Spin (PPM) i dash w tłum: wybuchy na 50%. Czy hex pod stopami i strzały są widoczne? Czy trafienie nadal „siedzi”?' },
    shade: { name: 'Shade: wabik', w: 'blade', v: 'rogue', hint: 'PPM: wabik w tłumie. Czy telegrafy foe\'ów idących na wabik są nad jego kręgiem?' },
  };
  const ORDER = ['staff', 'glyphs', 'rain', 'maul', 'epi', 'blade', 'shade'];
  const BIOMES = ['Krypta', 'Cinderworks', 'Korzenie', 'Dwór'];
  const FOES = [['husk', 'brute', 'swarmer', 'hexer', 'husk', 'bonecaller', 'brute'], ['thrall', 'bulwark', 'flarecaster', 'thrall', 'hexer', 'bonecaller', 'thrall'],
    ['stalker', 'sporecap', 'lasher', 'husk', 'brute', 'stalker', 'hexer'], ['oathknight', 'lancer', 'adept', 'husk', 'oathknight', 'brute', 'hexer']];
  const TOPICS = [['floor', 'Podłoga A'], ['bursts', 'Wybuchy B'], ['rain', 'Rain Cloak B']];

  // ------------------------------------------------------------------------------------------------- floor A: draw order (copy of 16h drawWorld, 0.97.87)
  const realDrawWorld = drawWorld;
  const maulArea = (alpha) => {   // the Maul's slam area (from drawMaulMarks, 10b), with its rim (#180: a mid-line comment swallows it today)
    const p = G.player; if (!p || !p.maul || p.dead) return;
    const M = MC(), S = M.slam, u = clamp(p.maul.t / M.wind, 0, 1), x = ix(p, alpha) + Math.cos(p.aim) * S.ahead, y = iy(p, alpha) + Math.sin(p.aim) * S.ahead;
    ctx.save();
    if (ST.rim) { circlePath(ctx, x, y, S.radius); ctx.lineWidth = 2; ctx.strokeStyle = u >= 0.85 ? 'rgba(255,255,255,0.9)' : 'rgba(255,230,176,0.55)'; ctx.stroke(); }
    circlePath(ctx, x, y, S.radius * u); ctx.fillStyle = `rgba(255,230,176,${0.10 + 0.18 * u})`; ctx.fill();
    ctx.restore();
  };
  drawMaulMarks = function (alpha) {   // 10b: the stagger-immunity rings stay over the bodies; the slam area moves to the floor with floor A
    const p = G.player; if (!p) return;
    ctx.save();
    for (const e of G.enemies) {
      if (e.dead || !(e.maulImm > G.clock)) continue;
      const x = ix(e, alpha), y = iy(e, alpha), k = clamp((e.maulImm - G.clock) / MC().immune, 0, 1);
      ctx.beginPath(); ctx.ellipse(x, y + 2, e.r + 8, (e.r + 8) * 0.42, 0, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(230,236,255,${0.25 + 0.45 * k})`; ctx.stroke();
    }
    ctx.restore();
    if (!(ST.floor && ST.maulDown)) maulArea(alpha);
  };
  drawWorld = function (alpha) {
    if (!ST.floor) return realDrawWorld(alpha);
    drawBackdrop(); drawDoors(); drawFountain(); drawShrine(); drawForgeObj(); drawFires();
    // the player's floor marks first ...
    if (G.tal) drawTalentGround(alpha);
    drawRunes(); drawRunePreview();
    if (G.variant) drawVariantFx(alpha);
    if (ST.maulDown && G.variant === 'maul') maulArea(alpha);
    // ... then everything that can hurt you on the floor
    drawZones(); drawFirePools(); drawShaftPools(); drawSpawns();
    drawHazardsAndRings(alpha); drawBossTelegraphs(alpha); drawGroundTelegraphs(alpha); drawEchoes();
    drawPickups(alpha); drawAimMarker(alpha); drawEntities(alpha);
    if (G.variant) drawNoParryMarks(alpha);
    drawShaftBeams(); drawLineTelegraphs(alpha); drawProjectiles(alpha); drawArrows(alpha); drawParticles();
    if (DEBUG && G.hitboxes) drawHitboxes(alpha);
    drawTexts(); drawScreenOverlays();
  };

  // ------------------------------------------------------------------------------------------------- bursts B: the big bursts at 50%, per particle
  const isBig = q => q.type === 'pillar' || (q.type === 'ring' && (q.width >= 6 || q.r1 >= 60)) || (q.type === 'slash' && q.heavy) || q.type === 'frostnova';
  const GA = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha');
  const realParticles = drawParticles;
  drawParticles = function () {
    if (!ST.bursts) return realParticles();
    const all = G.particles, c = ctx, prev = c.globalAlpha;
    try {
      for (const q of all) {
        G.particles = [q];
        if (!isBig(q)) { realParticles(); continue; }
        Object.defineProperty(c, 'globalAlpha', { configurable: true, get() { return GA.get.call(this) / 0.5; }, set(v) { GA.set.call(this, v * 0.5); } });
        try { c.globalAlpha = 1; realParticles(); } finally { delete c.globalAlpha; c.globalAlpha = prev; }
      }
    } finally { G.particles = all; }
  };

  // ------------------------------------------------------------------------------------------------- rain B (16w tellRain)
  const realTellRain = tellRain;
  tellRain = function (p, x, y) {
    if (!ST.rain) return realTellRain(p, x, y);
    const R = RC(); let under = false;
    for (const q of G.rains || []) {
      if (q.t >= R.delay + R.duration) continue;
      const inside = dist(q.x, q.y, p.x, p.y) <= R.radius; under = under || inside;
      circlePath(ctx, q.x, q.y, R.radius); tellStroke(inside ? 2.6 : 2, `rgba(${TELL_RAIN},${inside ? 0.85 : 0.7})`);
    }
    if (under) tellRim(x, y, p.r + 9, TELL_RAIN, 0.95, 2.5);
  };

  // ------------------------------------------------------------------------------------------------- the scene: endless crowd, no room end, no death
  const realUpdate = update, realCursor = drawCursor;
  chamberCleared = function () {};
  variantOpen = () => true; tierState = () => 'open';   // only on this page's in-memory save
  update = function (dt) {
    const p = G.player;
    if (G.state === 'play' && p) {
      p.hp = p.maxHp; G.tip = null; G.tutorial = null; G.banner = null;
      if (G.enemies.length + G.spawns.length < 7) { const L = FOES[ST.biome]; queueSpawn(L[ST.seq++ % L.length], 0); }
    }
    realUpdate(dt);
  };
  function setup(k) {
    const S = LOAD[k], D = HD.Save.data; ST.k = k;
    Input.clear(); Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9;
    const u = D.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; D.variants = D.variants || {}; D.talents = D.talents || {};
    D.weapon = S.w; D.variants[S.w] = S.v;
    for (const key of ['rain', 'maul']) { const d = talSave(key); d.pick = [null, null, null]; D.talents[key] = d; }
    if (S.tal) { const d = talSave(S.tal[0]); d.pick[S.tal[1]] = S.tal[2]; D.talents[S.tal[0]] = d; }
    HD.setGod(false); HD.newRun(44); G.state = 'play'; G.fade = 0; G.exit = null;
    G.biome = ST.biome; G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    G.enemies.length = 0; G.spawns.length = 0; G.particles.length = 0;
    for (const b of S.boons || []) G.boons.push({ id: b, rarity: 'rare', mult: 1.4 });
    if (S.boons) recalcStats();
    const p = G.player; p.x = p.px = 640; p.y = p.py = 380; p.vx = p.vy = 0;
    G.timeScale = ST.speed; HD.setBot(ST.bot);
  }
  function ready() { const p = G.player; p.specialCd = 0; if (p.staff) p.staff.charge = CONFIG.staff.chargeMax; }

  // ------------------------------------------------------------------------------------------------- toolbar
  const HIT = [];
  const btn = (id, label, x, y, w, h, on, c = '#ffe08a') => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? 'rgba(60,48,20,0.92)' : hov ? 'rgba(52,50,66,0.92)' : 'rgba(20,18,30,0.86)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? c : 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    fitText(label, x + w / 2, y + h / 2 + 4, w - 6, 11.5, on ? c : '#dfe6f2', 'center', '800');
  };
  const copyLine = () => 'HD-077 p1: ' + TOPICS.map(([k, n]) => n + ' ' + ({ y: 'OK', n: 'popraw' }[ST.verdict[k]] || '—') + (ST[k] ? '' : ' (wył.)')).join(', ')   // 2026-11-07 fix: every switch on the page goes into the line
    + `, pole slamu ${ST.maulDown ? 'pod telegrafami' : 'nad (dziś)'}, obrys #180 ${ST.rim ? 'wł.' : 'wył.'}`;
  function copyPicks() {
    const s = copyLine(); ST.copied = 4;
    const fallback = () => {
      let ta = document.getElementById('hd077copy');
      if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd077copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); }
      ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {}
      setTimeout(() => { ta.style.display = 'none'; }, 6000);
    };
    try { navigator.clipboard.writeText(s).catch(fallback); } catch (e) { fallback(); }
  }
  function toolbar() {
    HIT.length = 0;
    if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60);
    if (G.state === 'pause') G.state = 'play';   // a lost focus must not open the game's menu on this page
    if (G.state === 'dead' || G.state === 'complete' || G.state === 'boon') setup(ST.k);
    if (ST.hide) { btn('hide', 'H pokaż', 1176, 4, 60, 20, false); return; }
    let x = 262; const Y = 4, H = 24;
    ORDER.forEach((k, i) => { btn('load|' + k, (i + 1) + ' ' + LOAD[k].name, x, Y, 136, H, ST.k === k); x += 139; });
    const y2 = 31; x = 262;
    TOPICS.forEach(([k, n]) => {
      const key = { floor: 'Z', bursts: 'X', rain: 'V' }[k];
      btn('opt|' + k, `${key}: ${n}${ST[k] ? '' : ' (dziś)'}`, x, y2, 110, 22, ST[k], ST[k] ? '#ffe08a' : '#ff9a8a'); x += 113;
      btn('v|' + k + '|y', '✓', x, y2, 22, 22, ST.verdict[k] === 'y', '#7dffb0'); x += 25;
      btn('v|' + k + '|n', '✗', x, y2, 22, 22, ST.verdict[k] === 'n', '#ff9a8a'); x += 28;
    });
    btn('all', 'O: wszystko dziś', x, y2, 96, 22, !ST.floor && !ST.bursts && !ST.rain, '#ff9a8a'); x += 99;
    btn('biome', 'G: ' + BIOMES[ST.biome], x, y2, 86, 22, false); x += 89;
    btn('speed', 'T: ×' + ST.speed, x, y2, 48, 22, ST.speed !== 1); x += 51;
    btn('bot', 'B bot', x, y2, 42, 22, ST.bot); x += 45;
    btn('ready', 'K gotowe', x, y2, 56, 22, false); x += 59;
    btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'C kopiuj', x, y2, 74, 22, ST.copied > 0); x += 77;
    btn('hide', 'H ukryj', x, y2, 48, 22, false);
    const y3 = 57; x = 262;
    btn('maul', 'M: pole slamu ' + (ST.maulDown ? 'pod telegrafami' : 'nad (dziś)'), x, y3, 170, 20, !ST.maulDown, '#ff9a8a'); x += 173;
    btn('rim', 'R: obrys slamu #180 ' + (ST.rim ? 'wł.' : 'wył. (dziś)'), x, y3, 170, 20, !ST.rim, '#ff9a8a');
    ctx.fillStyle = 'rgba(8,6,14,0.72)'; ctx.fillRect(40, 80, 1200, 20);
    fitText(LOAD[ST.k].hint, 640, 94, 1190, 12.5, '#ffe9b8', 'center', '700');
  }
  drawCursor = function () { toolbar(); realCursor(); };
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'load') setup(a);
    else if (k === 'opt') ST[a] = !ST[a];
    else if (k === 'all') { const any = ST.floor || ST.bursts || ST.rain; ST.floor = ST.bursts = ST.rain = !any; }
    else if (k === 'v') ST.verdict[a] = ST.verdict[a] === b ? undefined : b;
    else if (k === 'biome') { ST.biome = (ST.biome + 1) % 4; setup(ST.k); }
    else if (k === 'speed') { ST.speed = ST.speed === 1 ? 0.5 : ST.speed === 0.5 ? 0.25 : 1; G.timeScale = ST.speed; }
    else if (k === 'bot') { ST.bot = !ST.bot; HD.setBot(ST.bot); }
    else if (k === 'ready') ready();
    else if (k === 'copy') copyPicks();
    else if (k === 'hide') ST.hide = !ST.hide;
    else if (k === 'maul') ST.maulDown = !ST.maulDown;
    else if (k === 'rim') ST.rim = !ST.rim;
  }
  const logical = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; };
  window.addEventListener('mousedown', e => {   // capture: a click on the toolbar never reaches the game as an attack
    const [x, y] = logical(e), h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
    if (h) { e.stopImmediatePropagation(); e.preventDefault(); act(h.id); }
  }, true);
  const KEYS = { KeyZ: 'opt|floor', KeyX: 'opt|bursts', KeyV: 'opt|rain', KeyO: 'all', KeyG: 'biome', KeyT: 'speed', KeyB: 'bot', KeyK: 'ready', KeyC: 'copy', KeyH: 'hide', KeyM: 'maul', KeyR: 'rim' };
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd077copy') return;
    if (e.repeat && KEYS[e.code]) { e.stopImmediatePropagation(); return; }
    if (KEYS[e.code]) { e.stopImmediatePropagation(); e.preventDefault(); act(KEYS[e.code]); return; }
    if (/^Digit[1-7]$/.test(e.code)) { e.stopImmediatePropagation(); setup(ORDER[+e.code[5] - 1]); return; }
    if (e.code === 'Tab') { e.stopImmediatePropagation(); e.preventDefault(); setup(ORDER[(ORDER.indexOf(ST.k) + 1) % ORDER.length]); return; }
    if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  window.__HD077P = { ST, setup, ready, LOAD, ORDER, isBig };
  setup('staff');
})();
