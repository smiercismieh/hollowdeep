// HD-086 stage 1, round 5 (2026-11-10): MOCKUP of a class rune behind the figure on every hub class card (Duelist, Ranger, Occultist), STILL FRAMES ONLY.
// python prototypes/game-proto.py prototypes/hd086/mockup5.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.88; sizes 1:1)
// Maciej 2026-11-10: the sign behind the figure should be a rune, not the weapon (round 1's C, the Occultist's ring + diamond), and the Duelist and the
// Ranger should get one too; the build of the Occultist's look waits for this (one build for both). Round 1's sign page was cramped on his screen, so this
// page shows the REAL hub: the class column at 1:1 (Today / A / B / C, 2 x 2), the same at 2x (Z), and the whole hub screen (H) with the option switched live.
// Glyphs per class (the same in every set): Duelist an upright blade with a crossguard, Ranger a bow with an arrow, Occultist round 1's diamond with its bar.
// Sets: A the ring with four ticks (round 1's frame) for every class; B the glyph alone, larger; C a frame per class (Duelist a hexagon, Ranger a leaf,
// Occultist the ring). The Occultist's card shows the picked Staff look (Shards). Drawing only.
(() => {
  variantOpen = () => true;
  Sfx.play = () => {};

  // ----------------------------------------------------------------------------------------------------------------- the Occultist's picked Staff look (Shards), so the card is the build's
  const OL = () => COLORS.outline, IRON = ['#c3c9de', '#6c7592', '#262b40'];
  const S = (r, a) => a.map(([x, y]) => [x * r, y * r]);
  function fillPts(pts, fill, lw = 1.2, smooth = false) { if (smooth) smoothShape(ctx, pts); else lookPoly(pts); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); }
  function sparkArc(x0, y0, x1, y1, a) {
    glow((x0 + x1) / 2, (y0 + y1) / 2, 6, LOOK_RUNE, a * 0.7);
    ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.lineTo(lerp(x0, x1, 0.35) - 1.2, lerp(y0, y1, 0.35) - 1.2); ctx.lineTo(lerp(x0, x1, 0.65) + 1.2, lerp(y0, y1, 0.65) + 1.0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  const hoodDefault = E => { const { r, sway } = E; return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]]; };
  const cloakKnee = E => { const { r, trail, hw } = E; return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hw(0)], [r * 0.12, r * 0.74 + hw(1)], [-r * 0.16, r * 0.62 + hw(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hw(3)], [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]]; };
  LOOKS.staff = {
    cls: 'magic', tatters: 2, cloak: cloakKnee, hood: hoodDefault,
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

  // ----------------------------------------------------------------------------------------------------------------- the runes (white strokes on a layer, then filled with the class colour like today's sign)
  const GLYPH = {
    blade(g) { g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 21); g.moveTo(-12, 7); g.lineTo(12, 7); g.moveTo(-7, -13); g.lineTo(0, -22); g.lineTo(7, -13); g.stroke(); },
    bow(g) { const a0 = Math.PI * 0.62, a1 = Math.PI * 1.38; g.beginPath(); g.arc(9, 0, 22, a0, a1); g.lineTo(9 + 22 * Math.cos(a0), 22 * Math.sin(a0)); g.moveTo(-19, 0); g.lineTo(21, 0); g.moveTo(13, -7); g.lineTo(21, 0); g.lineTo(13, 7); g.stroke(); },
    staff(g) { g.beginPath(); g.moveTo(0, -21); g.lineTo(14, 0); g.lineTo(0, 21); g.lineTo(-14, 0); g.closePath(); g.moveTo(-21, 0); g.lineTo(21, 0); g.stroke(); },
  };
  function ringTicks(g) { g.lineWidth = 4.5; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.stroke(); g.lineWidth = 4; for (let i = 0; i < 4; i++) { const q = Math.PI / 4 + i * Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(q) * 34, Math.sin(q) * 34); g.lineTo(Math.cos(q) * 41, Math.sin(q) * 41); g.stroke(); } }
  const FRAME = {
    blade(g) { g.lineWidth = 4.5; g.beginPath(); for (let i = 0; i < 6; i++) { const q = -Math.PI / 2 + i * Math.PI / 3; i ? g.lineTo(Math.cos(q) * 33, Math.sin(q) * 33) : g.moveTo(Math.cos(q) * 33, Math.sin(q) * 33); } g.closePath(); g.stroke(); },
    bow(g) { g.lineWidth = 4.5; g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(34, 0, 0, 36); g.quadraticCurveTo(-34, 0, 0, -36); g.stroke(); },
    staff(g) { g.lineWidth = 4.5; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.stroke(); },
  };
  function drawRune(g, w, set) {
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fff';
    if (set === 'A') { ringTicks(g); g.lineWidth = 5; GLYPH[w](g); }
    else if (set === 'B') { g.save(); g.scale(1.45, 1.45); g.lineWidth = 4.4; GLYPH[w](g); g.restore(); }
    else { FRAME[w](g); g.lineWidth = 5; GLYPH[w](g); }
  }
  const SIGN = { opt: 'T' };
  const origSign = drawWeaponSign;
  let SCV = null;
  drawWeaponSign = function (w, x, y, s, rgb, a) {
    if (SIGN.opt === 'T') return origSign(w, x, y, s, rgb, a);
    if (!SCV) SCV = document.createElement('canvas');
    const sx = SCV.getContext('2d'), m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1, R = Math.ceil(46 * s * k);
    if (SCV.width !== 2 * R) SCV.width = SCV.height = 2 * R;
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, 2 * R, 2 * R);
    sx.setTransform(k * s * 0.8, 0, 0, k * s * 0.8, R, R);   // 0.8: the rune (41 units with the ticks) stays inside the 82 px card
    drawRune(sx, w, SIGN.opt);
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = `rgb(${rgb})`; sx.fillRect(0, 0, 2 * R, 2 * R);
    ctx.save(); ctx.globalAlpha *= a * (rgb === CLASS_RGB.magic ? 1.6 : 1.3); ctx.drawImage(SCV, x - R / k, y - R / k, 2 * R / k, 2 * R / k); ctx.restore();   // line art is thinner than the filled weapon: 1.3x (violet 1.6x as before)
  };

  // ----------------------------------------------------------------------------------------------------------------- frames of the real hub
  const OPTS = ['T', 'A', 'B', 'C'];
  const PICK = { runes: null };
  const ST = { page: 'decide', zoom: 'A', err: '', copied: 0, live: false };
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
  function hubState() {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = 'staff'; HD.Save.data.variants.staff = null;
    G.state = 'hub'; G.classOpen = null; G.pactOpen = false; G.weekOpen = false; G.tip = null; G.settingsOpen = false;
  }
  const COL = { x0: 852, y0: 182, w: 376, h: 272 };
  const CACHE = {};
  function cols() {
    if (CACHE.cols) return CACHE.cols;
    const out = {};
    try { hubState(); for (const o of OPTS) { SIGN.opt = o; out[o] = { one: grab(COL, 1, hubDraw), two: grab(COL, 2, hubDraw) }; } }
    finally { SIGN.opt = 'T'; G.state = 'title'; }
    return (CACHE.cols = out);
  }
  const hubDraw = () => { UI.begin(); drawBackdrop(); drawHub(); };
  let pending = false;
  function need(f) { if (pending) return; pending = true; ST.err = ''; setTimeout(() => { try { f(); } catch (e) { ST.err = String(e && e.message || e); console.error(e); } pending = false; }, 30); }

  // ----------------------------------------------------------------------------------------------------------------- page
  const NAME = { T: 'Dziś (gra 0.97.88): broń', A: 'Pierścień', B: 'Sam znak', C: 'Rama klasy' };
  const DESC = {
    T: 'Za postacią broń klasy; u Occultista kryształowy kostur z 0.96, którego żaden wariant nie nosi.',
    A: 'Każda klasa: pierścień z czterema kreskami (jak runa Occultista z rundy 1), w środku znak klasy.',
    B: 'Sam znak klasy, większy, bez ramy: najlżejszy, najmniej „pieczęci”.',
    C: 'Rama zależy od klasy: Duelist sześciokąt, Ranger liść, Occultist pierścień; w środku znak klasy.',
  };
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
  const copyLine = () => 'HD-086 makieta 5: runy klas ' + (PICK.runes ? PICK.runes + ' (' + NAME[PICK.runes] + ')' : '—');
  function copyPicks() {
    const s = copyLine(); ST.copied = 4;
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
    text('Runy klas: ' + (PICK.runes ? PICK.runes + ' ' + NAME[PICK.runes] + ' ✓' : '—') + '   ·   wygląd Occultista: Staff C, Glyphs C, Binder A ✓ (zatwierdzony, czeka na build razem z runami)', 24, 690, 10.5, PICK.runes ? '#ffe08a' : '#9fb0cc', 'left', '800');
    btn('copy', ST.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybór', 1110, 678, 146, 22, ST.copied > 0, 12, 'C');
    fitText('1 / 2 / 3 = wybierz A / B / C   ·   Z = porównanie 1:1 / powiększenie 2× (0-3 przełącza)   ·   H = cały hub (0-3 przełącza, Esc wraca)   ·   Esc = lista   ·   C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
  }
  function pageDecide() {
    text('HD-086, makieta 5: runa klasy w tle karty w hubie (Duelist, Ranger, Occultist)', 24, 64, 20, '#ffffff', 'left', '800');
    wrapText('Twoja uwaga: w tle karty lepiej wygląda runa niż broń, i to dla każdej klasy. Znaki w środku są te same w każdym zestawie (Duelist: ostrze z jelcem, Ranger: łuk ze strzałą, Occultist: romb z belką z rundy 1); zestawy różnią się ramą. Klatki to prawdziwy hub gry 0.97.88 w 1:1; „Cały hub” (H) pokazuje cały ekran.', 24, 86, 1232, 11.5, '#c9d3e6', 15);
    ['A', 'B', 'C'].forEach((o, j) => { btn('pick|' + o, o + ' · ' + NAME[o], 24 + j * 300, 140, 290, 24, PICK.runes === o, 12, '123'[j]); wrapText(DESC[o], 24 + j * 300, 180, 286, 10.5, '#9fb0cc', 13, '600', 4); });
    btn('page|cmp', 'Porównanie →', 24, 260, 160, 26, false, 12);
    btn('live', 'Cały hub (H)', 194, 260, 160, 26, false, 12, 'H');
    wrapText('Patrz: czy runa czyta się za postacią w 1:1 i nie walczy z bronią, którą postać trzyma; czy trzy runy wyglądają jak jedna rodzina; czy przezroczystość jest dobra (to samo co dzisiejszy znak, linie ×1,3).', 24, 310, 1232, 11.5, '#c9d3e6', 15);
    wrapText('Do buildu, niezależnie od wyboru: postać Occultista wychodzi poza kartę (odłamki, kamień Glyphs, kajdany Bindera); w buildzie przytnę ją do karty. Nie testowane: Twój GPU (headless Chromium).', 24, 360, 1232, 11, '#7f8ca6', 14);
  }
  function pageCmp() {
    text('Porównanie: kolumna klas w hubie, 1:1' + (ST.two ? ' (tu 2×: ' + ST.zoom + ' ' + NAME[ST.zoom] + ', 1 / 2 / 3 zmienia)' : ''), 24, 64, 18, '#ffffff', 'left', '800');
    btn('two', ST.two ? '1:1 (Z)' : 'Powiększ 2× (Z)', 1096, 48, 160, 24, ST.two, 11.5);
    const C = CACHE.cols; if (!C) { need(cols); text(ST.err ? 'Błąd: ' + ST.err : 'Renderowanie huba…', 24, 240, 18, ST.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); return; }
    if (ST.two) {
      OPTS.forEach((o, i) => btn('zoom|' + o, o === 'T' ? 'Dziś' : o + ' ' + NAME[o], 24, 100 + i * 32, 190, 26, ST.zoom === o, 11.5, '0123'[i]));
      ctx.drawImage(C[ST.zoom].two, 300, 84, COL.w * 2, COL.h * 2); return;
    }
    OPTS.forEach((o, i) => {   // labels above the frames (round 1's labels at the side ran off the page)
      const x = 234 + (i % 2) * (COL.w + 60), y = 100 + Math.floor(i / 2) * (COL.h + 30);
      const on = PICK.runes === o;
      if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, y - 24, COL.w, 20); fitText(NAME.T, x + COL.w / 2, y - 10, COL.w - 8, 11.5, '#9fb0cc', 'center', '800'); }
      else btn('pick|' + o, o + ' · ' + NAME[o] + (on ? '  ✓' : ''), x, y - 24, COL.w, 20, on, 11.5, '123'['ABC'.indexOf(o)]);
      ctx.drawImage(C[o].one, x, y, COL.w, COL.h); ctx.strokeStyle = on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.12)'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y + 0.5, COL.w - 1, COL.h - 1);
    });
  }
  const ORIG_RENDER = render;
  render = function (alpha) {
    if (ST.live) {
      hubState(); SIGN.opt = ST.liveOpt;
      try { ORIG_RENDER(alpha); } finally { SIGN.opt = 'T'; }
      const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
      ctx.fillStyle = 'rgba(10,8,18,0.85)'; ctx.fillRect(390, 4, 500, 20);
      fitText('Makieta HD-086: runy · ' + (ST.liveOpt === 'T' ? 'Dziś' : ST.liveOpt + ' ' + NAME[ST.liveOpt]) + ' (0 / 1 / 2 / 3) · Esc = wróć', 640, 18, 490, 11.5, '#ffe08a', 'center', '800');
      return;
    }
    HIT.length = 0;
    if (ST.copied > 0) ST.copied = Math.max(0, ST.copied - 1 / 60);
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|decide', 'Lista', 24, 12, 80, 28, ST.page === 'decide', 12);
    btn('page|cmp', 'Porównanie', 112, 12, 144, 28, ST.page === 'cmp', 11.5);
    btn('live', 'Cały hub', 262, 12, 144, 28, false, 11.5, 'H');
    try { if (ST.page === 'cmp') pageCmp(); else pageDecide(); } catch (e) { ST.err = String(e && e.message || e); console.error(e); }
    pickBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function goLive() { ST.live = true; ST.liveOpt = PICK.runes || 'A'; hubState(); HD.setManual(false); }
  function stopLive() { ST.live = false; HD.setManual(true); G.state = 'title'; }
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a] = id.split('|');
    if (k === 'page') ST.page = a; else if (k === 'pick') { PICK.runes = PICK.runes === a ? null : a; ST.zoom = a; }
    else if (k === 'two') ST.two = !ST.two; else if (k === 'zoom') ST.zoom = a; else if (k === 'copy') copyPicks(); else if (k === 'live') goLive();
  }
  canvas.addEventListener('mousedown', e => { if (ST.live) return; const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd086copy') return;
    if (ST.live) { if (e.code === 'Escape' || e.code === 'KeyH') { stopLive(); e.stopImmediatePropagation(); } else if (/^Digit[0-3]$/.test(e.code)) ST.liveOpt = 'TABC'[+e.code[5]]; return; }
    if (e.code === 'Escape') ST.page = 'decide';
    else if (e.code === 'KeyC') copyPicks();
    else if (e.code === 'KeyH') goLive();
    else if (e.code === 'KeyZ') { ST.page = 'cmp'; ST.two = !ST.two; }
    else if (/^Digit[0-3]$/.test(e.code)) { const o = 'TABC'[+e.code[5]]; if (ST.page === 'cmp' && ST.two) ST.zoom = o; else if (o !== 'T') { PICK.runes = PICK.runes === o ? null : o; ST.zoom = o; } }
  }, true);
  window.__HD086R = { PICK, ST, CACHE, cols, act, goLive, stopLive };
  HD.setManual(true); G.state = 'title';
})();
