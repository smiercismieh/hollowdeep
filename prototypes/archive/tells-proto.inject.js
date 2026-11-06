// Prototype (HD-076, 2026-11-07): the tells Maciej picked on mockup round 2, in motion in the real game (known issue 162). He plays; the talents are real.
//   python prototypes/game-proto.py prototypes/archive/tells-proto.inject.js "Claude outputs/HD-076/sygnaly-prototyp1.html"
// Picks: Epicentre B, Footwork Guard A+C, Charge Ward C2, Blood Bond C+B, Rain Cloak B. O switches to today's game. Every tell reads the live state, not a set frame:
// p.quake, p.guardT, p.staff.charge + p.wardAt, G.allies + the 'bloodBond' run log event, G.rains. Page text is Polish (Maciej's tool); code and comments are English.
(() => {
  const E = 0.42, HI = '235,245,255', MEL = '170,200,255', RAIN = '95,243,255', VIO = '135,95,255', LIL = '217,184,255', BLD = '255,92,110', HOT = '255,214,110';
  const ell = (x, y, rx, a0 = 0, a1 = TAU) => { ctx.beginPath(); ctx.ellipse(x, y, rx, rx * E, 0, a0, a1); };
  const add = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const stroke = (w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
  const rim = (x, y, r, rgb, a = 0.8, w = 2.5) => { ell(x, y + 2, r); stroke(w, `rgba(${rgb},${a})`); };
  const shieldPath = (x, y, s) => { ctx.beginPath(); ctx.moveTo(x, y - 9 * s); ctx.lineTo(x + 7.5 * s, y - 6 * s); ctx.quadraticCurveTo(x + 7 * s, y + 5 * s, x, y + 10 * s); ctx.quadraticCurveTo(x - 7 * s, y + 5 * s, x - 7.5 * s, y - 6 * s); ctx.closePath(); };
  const crack = (x, y, a, r0, r1) => {
    ctx.beginPath(); for (let d = r0; d <= r1; d += 9) { const o = Math.sin(d * 0.37 + a * 7) * 4 + Math.sin(d * 0.11 + a) * 2.5, X = x + Math.cos(a) * d - Math.sin(a) * o, Y = y + Math.sin(a) * d + Math.cos(a) * o; d === r0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); }
  };
  const ST = { k: 'epi', on: true, brand: 'red', speed: 1, bot: false, hide: false, verdict: {}, copied: 0, bondAt: -1e9, alpha: 1, noRim: false, seq: 0, msg: '' };
  const SC_ = {
    epi: { name: 'Epicentre', w: 'blade', v: 'maul', key: 'maul', t: 1, id: 'epicentre', n: 7, foes: ['husk', 'husk', 'swarmer', 'brute'], hint: 'RMB: 0,3 s wind-upu. Czy w tłumie widać krawędź i moment wybuchu? Możesz chodzić w trakcie, wybuch idzie za Tobą.' },
    foot: { name: 'Footwork Guard', w: 'blade', v: null, key: 'blade', t: 2, id: 'footworkGuard', n: 6, foes: ['husk', 'husk', 'swarmer'], hint: 'Spacja: pancerz 0,25 s po KOŃCU dasha. Czy łapiesz obrys i tarczę, czy to tylko błysk? Na ×0,25 widać oba.' },
    ward: { name: 'Charge Ward', w: 'staff', v: null, key: 'staff', t: 2, id: 'chargeWard', n: 6, foes: ['husk', 'husk', 'swarmer'], hint: 'K = Ward gotowy, J = trafienie. Czy bańka przeszkadza w walce i czy łuk cooldownu przy stopach jest czytelny?' },
    bond: { name: 'Blood Bond', w: 'staff', v: 'summoner', key: 'summoner', t: 2, id: 'bloodBond', n: 6, foes: ['husk', 'husk', 'swarmer'], hint: 'RMB: demon (K zeruje cooldown), J = trafienie, V = kolor piętna. Czy czerwone piętno pod Tobą nie wygląda jak krąg foe\'a? Czy błysk nie myli się z telegrafem?' },
    rain: { name: 'Rain Cloak', w: 'bow', v: 'rain', key: 'rain', t: 2, id: 'rainCloak', n: 6, foes: ['husk', 'husk', 'swarmer'], hint: 'RMB: deszcz (K zeruje cooldown). Wejdź i wyjdź z kręgu: czy widzisz granicę ochrony, gdy krąg jest daleko od celu?' },
  };
  const TOPS = ['epi', 'foot', 'ward', 'bond', 'rain'];
  const BRAND = { red: [BLD, '255,190,196'], violet: ['150,120,255', '217,184,255'] };   // violet = the allies' colour (HD-058: an ally stays off the foes' red / pink telegraphs); key V compares them

  // ------------------------------------------------------------------------------------------------- the picked tells on live state (move to src/ for the build)
  const GROUND = {
    epi(p) {   // B: cracks from your feet to a full edge; the blast is centred on the live body (talEpicentre), so the tell follows it
      if (!p.quake) return;
      const Q = MC().quake, R = Q.radius, k = clamp(p.quake.t / Q.windup, 0, 1), x = p.x, y = p.y;
      circlePath(ctx, x, y, R); stroke(2.4, `rgba(${HOT},${0.5 + 0.4 * k})`);
      for (let i = 0; i < 10; i++) { const a = 0.2 + i * TAU / 10; crack(x, y, a, 16, 16 + (R - 16) * k); stroke(5, 'rgba(20,12,6,0.7)'); crack(x, y, a, 16, 16 + (R - 16) * k); add(() => stroke(2.2, `rgba(${HOT},0.95)`)); }
    },
    foot(p) {   // A: the rim closes on the feet as the window runs out
      if (!(p.guardT > 0)) return;
      const k = p.guardT / talN('footworkGuard').dur, rr = p.r + 8 + 22 * k;
      add(() => glow(p.x, p.y + 2, rr + 12, MEL, 0.32));
      rim(p.x, p.y, p.r + 8, HI, 0.5, 1.6); rim(p.x, p.y, rr, HI, 0.95, 3.2);
    },
    bond(p) {   // C: the same brand under both bodies, flaring on a hit
      if (!G.allies || !G.allies.length) return;
      const a = G.allies[0], h = G.clock - ST.bondAt, on = h < 0.3, k = on ? 1 - h / 0.3 : 0, [c0, c1] = BRAND[ST.brand];
      for (const [x, y, r] of [[p.x, p.y, p.r + 12], [ix(a, ST.alpha), iy(a, ST.alpha), a.r + 12]]) {
        ctx.save(); ctx.setLineDash([9, 6]); ell(x, y + 2, r); stroke(2.6, `rgba(${c0},0.85)`); ctx.restore();
        if (on) { add(() => glow(x, y + 2, r + 16, c0, 0.9 * k)); ell(x, y + 2, r + 3); stroke(3, `rgba(${c1},${k})`); }
      }
    },
    rain(p) {   // B: a strong edge while the rain shelters (from the cast, as talArmor does); inside, the circle lights up and your feet answer
      const R = RC(); let under = false;
      for (const q of G.rains || []) {
        if (q.t >= R.delay + R.duration) continue;
        const inside = dist(q.x, q.y, G.player.x, G.player.y) <= R.radius; under = under || inside;
        if (inside) { circlePath(ctx, q.x, q.y, R.radius); ctx.fillStyle = `rgba(${RAIN},0.12)`; ctx.fill(); }
        circlePath(ctx, q.x, q.y, R.radius); stroke(inside ? 3.6 : 3, `rgba(${inside ? '230,252,255' : RAIN},${inside ? 0.95 : 0.8})`);
      }
      if (under) rim(p.x, p.y, p.r + 9, RAIN, 0.95, 2.5);
    },
  };
  const OVER = {
    foot(p) {   // C: a shield over the head that drains with the window
      if (!(p.guardT > 0)) return;
      const k = p.guardT / talN('footworkGuard').dur, x = p.x, y = p.y - 68;
      shieldPath(x, y, 1.15); ctx.fillStyle = 'rgba(14,20,38,0.85)'; ctx.fill();
      ctx.save(); shieldPath(x, y, 1.15); ctx.clip(); ctx.fillStyle = `rgb(${HI})`; ctx.fillRect(x - 12, y + 12 - 24 * k, 24, 24 * k); ctx.restore();
      shieldPath(x, y, 1.15); stroke(1.6, `rgba(${HI},0.95)`);
    },
    ward(p) {   // C2: the glass shell, lowered onto the figure (dy -14); breaks on a hit; an arc at the feet counts the cooldown
      const N = talN('chargeWard'), ago = G.clock - (p.wardAt === undefined ? -1e9 : p.wardAt), armed = p.staff && p.staff.charge >= CONFIG.staff.chargeMax && ago >= N.cd, x = p.x, y = p.y - 14, rx = 29, ry = 42;
      if (armed) {
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = `rgba(${VIO},0.2)`; ctx.fill(); stroke(2, `rgba(${LIL},0.95)`);
        ctx.beginPath(); ctx.ellipse(x, y, rx - 6, ry - 6, 0, 3.6, 4.5); stroke(2.4, 'rgba(255,255,255,0.8)');
      } else if (ago < 0.3) {
        const u = ago / 0.3; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2, X = x + Math.cos(a) * (rx + 46 * u), Y = y + Math.sin(a) * (ry + 46 * u); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(a + 1.7) * 8, Y + Math.sin(a + 1.7) * 8); ctx.lineTo(X + Math.cos(a - 1.1) * 7, Y + Math.sin(a - 1.1) * 7); ctx.closePath(); ctx.fillStyle = `rgba(${LIL},${1 - u})`; ctx.fill(); }
      } else if (ago < N.cd) {   // stronger than the mockup's (2 px at 0.55 alpha was all but invisible at 1:1): a full faint ring, the arc filling it
        ell(p.x, p.y + 2, p.r + 10); stroke(1.6, `rgba(${LIL},0.3)`);
        ell(p.x, p.y + 2, p.r + 10, -Math.PI / 2, -Math.PI / 2 + TAU * ago / N.cd); stroke(3, `rgba(${LIL},0.95)`);
      }
    },
    bond(p) {   // B: a flash between you and the demon on each hit
      const h = G.clock - ST.bondAt; if (h >= 0.3 || !G.allies || !G.allies.length) return;
      const al = G.allies[0], x0 = p.x, y0 = p.y - 26, x1 = ix(al, ST.alpha), y1 = iy(al, ST.alpha) - 20, a = 1 - h / 0.3, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      ctx.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8, o = i % 2 ? 7 : -7, e = i === 0 || i === 8 ? 0 : o; i ? ctx.lineTo(x0 + (x1 - x0) * u + nx * e, y0 + (y1 - y0) * u + ny * e) : ctx.moveTo(x0, y0); }
      stroke(3, `rgba(${BRAND[ST.brand][1]},${a})`); add(() => glow(x1, y1, 26, BRAND[ST.brand][0], 0.9 * a));
    },
  };

  // ------------------------------------------------------------------------------------------------- hooks into the real game
  const atBody = (p, x, y) => { const q = Object.create(p); q.x = x; q.y = y; return q; };   // the interpolated body, or a tell shakes against it
  const realArmor = armorNow, realLook = drawLookPlayer, realGround = drawGroundTelegraphs, realQuake = startQuake, realEv = RunLog.ev, realUpdate = update, realCursor = drawCursor;
  armorNow = function (p, hit) { return ST.noRim && !hit ? 1 : realArmor(p, hit); };
  drawLookPlayer = function (p, x, y, o) {
    const live = ST.on && !o;
    ST.noRim = live && ST.k !== 'epi';   // Epicentre keeps the armour rim of its wind-up; the others say it their own way
    realLook(p, x, y, o); ST.noRim = false;
    if (live && OVER[ST.k]) OVER[ST.k](atBody(p, x, y));
  };
  drawGroundTelegraphs = function (alpha) {
    realGround(alpha); ST.alpha = alpha;
    const p = G.player; if (!ST.on || !p || !GROUND[ST.k]) return;
    ctx.save(); GROUND[ST.k](atBody(p, ix(p, alpha), iy(p, alpha))); ctx.restore();
  };
  startQuake = function (p) {   // the new tell replaces the thin ring
    const n = G.particles.length; realQuake(p);
    if (ST.on && MC().quake.epicentre) for (let i = G.particles.length - 1; i >= n; i--) if (G.particles[i].type === 'ring') G.particles.splice(i, 1);
  };
  RunLog.ev = function (name, n) { if (name === 'bloodBond') ST.bondAt = G.clock; return realEv.call(this, name, n); };
  chamberCleared = function () {};   // the room never ends: the toolbar is the only way out
  variantOpen = () => true; tierState = () => 'open';   // only on this page's in-memory save
  update = function (dt) {
    const p = G.player, S = SC_[ST.k];
    if (G.state === 'play' && p) {
      p.hp = p.maxHp; G.tip = null; G.tutorial = null; G.banner = null;   // no god mode: it would skip armorNow, so no Ward and no Bond
      if (G.enemies.length + G.spawns.length < S.n) queueSpawn(S.foes[ST.seq++ % S.foes.length], 0);
    }
    realUpdate(dt);
  };

  function setup(k) {
    const S = SC_[k], D = HD.Save.data; ST.k = k; ST.bondAt = -1e9;
    Input.clear(); Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9;
    const u = D.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; D.variants = D.variants || {}; D.talents = D.talents || {};
    D.weapon = S.w; D.variants[S.w] = S.v;
    const d = talSave(S.key); d.pick = [null, null, null]; d.pick[S.t] = S.id; D.talents[S.key] = d;
    HD.setGod(false); HD.newRun(44); G.state = 'play'; G.fade = 0; G.exit = null;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 380; p.vx = p.vy = 0;
    G.timeScale = ST.speed; HD.setBot(ST.bot);
  }
  function ready() {   // K: ready now
    const p = G.player; p.specialCd = 0; p.wardAt = -1e9; if (p.staff) p.staff.charge = CONFIG.staff.chargeMax;
  }
  function hitMe() {   // J: a real hit through hurtPlayer (armour, Ward, Bond, i-frames)
    const p = G.player; G.hurtSrc = 'test'; p.invulnT = 0; p.hurtT = 0; hurtPlayer(10, p.x + 40, p.y); G.hurtSrc = null;
  }

  // ------------------------------------------------------------------------------------------------- toolbar
  const HIT = [];
  const btn = (id, label, x, y, w, h, on, c = '#ffe08a') => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? 'rgba(60,48,20,0.92)' : hov ? 'rgba(52,50,66,0.92)' : 'rgba(20,18,30,0.86)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? c : 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    fitText(label, x + w / 2, y + h / 2 + 4, w - 6, 11.5, on ? c : '#dfe6f2', 'center', '800');
  };
  const copyLine = () => 'HD-076 p1: ' + TOPS.map(k => SC_[k].name + ' ' + ({ y: 'OK', n: 'popraw' }[ST.verdict[k]] || '—') + (k === 'bond' ? ' (' + (ST.brand === 'red' ? 'czerwone' : 'fioletowe') + ')' : '')).join(', ');
  function copyPicks() {
    const s = copyLine(); ST.copied = 4;
    const fallback = () => {
      let ta = document.getElementById('hd076copy');
      if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd076copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); }
      ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {}
      setTimeout(() => { ta.style.display = 'none'; }, 6000);
    };
    try { navigator.clipboard.writeText(s).catch(fallback); } catch (e) { fallback(); }
  }
  function toolbar() {
    HIT.length = 0;
    if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60);
    if (G.state === 'pause') G.state = 'play';   // a lost focus must not open the game's menu on this page
    if (G.state === 'dead' || G.state === 'complete') setup(ST.k);
    if (ST.hide) return;
    const X0 = 262, Y = 4, H = 24; let x = X0;
    TOPS.forEach((k, i) => { const v = ST.verdict[k]; btn('top|' + k, (i + 1) + ' ' + SC_[k].name + (v === 'y' ? ' ✓' : v === 'n' ? ' ✗' : ''), x, Y, 122, H, ST.k === k); x += 126; });
    btn('on', ST.on ? 'O: wybór' : 'O: dziś', x, Y, 70, H, !ST.on, '#ff9a8a'); x += 74;
    btn('speed', 'T: ×' + ST.speed, x, Y, 60, H, ST.speed !== 1);
    const y2 = 32; x = X0;
    btn('bot', 'B bot', x, y2, 52, 22, ST.bot); x += 56; btn('hit', 'J trafienie', x, y2, 72, 22, false); x += 76; btn('ready', 'K gotowe', x, y2, 62, 22, false); x += 66;
    btn('v|y', 'Y dobrze', x, y2, 62, 22, ST.verdict[ST.k] === 'y'); x += 66; btn('v|n', 'N popraw', x, y2, 62, 22, ST.verdict[ST.k] === 'n', '#ff9a8a'); x += 66;
    btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'C kopiuj', x, y2, 82, 22, ST.copied > 0); x += 86; btn('hide', 'H ukryj', x, y2, 56, 22, false); x += 60;
    if (ST.k === 'bond') btn('brand', 'V: ' + (ST.brand === 'red' ? 'czerwone' : 'fioletowe'), x, y2, 92, 22, ST.brand !== 'red');
    ctx.fillStyle = 'rgba(8,6,14,0.72)'; ctx.fillRect(40, 60, 1200, 20);
    fitText(SC_[ST.k].hint, 640, 74, 1190, 12.5, '#ffe9b8', 'center', '700');
  }
  drawCursor = function () { toolbar(); realCursor(); };
  function act(id) {
    const [k, a] = id.split('|');
    if (k === 'top') setup(a);
    else if (k === 'on') ST.on = !ST.on;
    else if (k === 'brand') ST.brand = ST.brand === 'red' ? 'violet' : 'red';
    else if (k === 'speed') { ST.speed = ST.speed === 1 ? 0.5 : ST.speed === 0.5 ? 0.25 : 1; G.timeScale = ST.speed; }
    else if (k === 'bot') { ST.bot = !ST.bot; HD.setBot(ST.bot); }
    else if (k === 'hit') hitMe();
    else if (k === 'ready') ready();
    else if (k === 'v') ST.verdict[ST.k] = ST.verdict[ST.k] === a ? undefined : a;
    else if (k === 'copy') copyPicks();
    else if (k === 'hide') ST.hide = !ST.hide;
  }
  const logical = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; };
  window.addEventListener('mousedown', e => {   // capture: a click on the toolbar never reaches the game as an attack
    const [x, y] = logical(e), h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
    if (h) { e.stopImmediatePropagation(); e.preventDefault(); act(h.id); }
  }, true);
  const KEYS = { KeyV: 'brand', KeyO: 'on', KeyT: 'speed', KeyB: 'bot', KeyJ: 'hit', KeyK: 'ready', KeyY: 'v|y', KeyN: 'v|n', KeyC: 'copy', KeyH: 'hide' };
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd076copy') return;
    if (e.repeat && KEYS[e.code]) { e.stopImmediatePropagation(); return; }
    if (KEYS[e.code]) { e.stopImmediatePropagation(); e.preventDefault(); act(KEYS[e.code]); return; }
    if (/^Digit[1-5]$/.test(e.code)) { e.stopImmediatePropagation(); setup(TOPS[+e.code[5] - 1]); return; }
    if (e.code === 'Tab') { e.stopImmediatePropagation(); e.preventDefault(); setup(TOPS[(TOPS.indexOf(ST.k) + 1) % TOPS.length]); return; }
    if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  window.__HD076P = { ST, setup, ready, hitMe, TOPS, SC_ };
  setup('epi');
})();
