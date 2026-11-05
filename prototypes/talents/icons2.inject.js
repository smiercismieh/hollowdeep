// Mockup (HD-052, 2026-11-05), icon round 7 = the "second round" Maciej asked for after picking style C. Stills only; layout of prototypes/README.md (HD-061).
//   python prototypes/game-proto.py prototypes/talents/kit.inject.js prototypes/talents/icons2.inject.js <out.html>
// Three questions: the tier III colour (round 6's ice sits close to the tier II violet), the line weight (the pause view needs small icons), and 17 redrawn pictograms.
(() => {
  const { S, PICT, NEW, icon, TIER_III, WEIGHT, KEYS, KNAME, KEY_OF, copyText } = TK;
  const ST = { tab: 'list', key: 'bow', names: true };
  const FIX = Object.keys(NEW), keyOfId = id => { for (const k in TALENT_TREES) for (let t = 0; t < 3; t++) if (TALENT_TREES[k][t].includes(id)) return { k, t }; };
  const TOPICS = [
    { id: 'tier', name: 'Kolor tieru III', set: k => { S.iii = k; }, get: () => S.iii, opts: { A: 'Lód, jak w rundzie 6 (blisko fioletu tieru II)', B: 'Mięta', C: 'Cyjan interfejsu (ten sam, co obrys wybranej karty)' } },
    { id: 'lw', name: 'Grubość linii', set: k => { S.lw = k; }, get: () => S.lw, opts: { A: 'Jak w rundzie 6', B: 'Linie ×1.3', C: 'Linie ×1.6' } },
  ];

  // ---- views --------------------------------------------------------------------------------------------------------------------------
  function optionRow(label, y, o, hot) {
    fitText(label, 40, y + 31, 120, 15, hot ? '#ffe08a' : COLORS.ui, 'left', '800');
    const ids = TALENT_TREES[ST.key].flat();
    ids.forEach((id, j) => icon(id, Math.floor(j / 2), 170 + j * 70 + Math.floor(j / 2) * 12, y, 62, false, o));
    ids.forEach((id, j) => icon(id, Math.floor(j / 2), 640 + j * 46 + Math.floor(j / 2) * 8, y + 11, 40, false, o));
    ids.forEach((id, j) => icon(id, Math.floor(j / 2), 950 + j * 34 + Math.floor(j / 2) * 6, y + 17, 28, false, o));
  }
  function compare(topic) {
    titleText(`${topic.name}  ·  ${KNAME(ST.key)}`, 640, 66, 24, '#e9fdff', 'center');
    [['62 px, panel klasy', 170], ['40 px', 640], ['28 px, jak w pauzie', 950]].forEach(([s, x]) => text(s, x, 100, 12, COLORS.uiDim, 'left', '700'));
    ['A', 'B', 'C'].forEach((k, r) => {
      const y = 118 + r * 150, hot = topic.get() === k;
      UI.buttons.push({ x: 30, y: y - 12, w: 1220, h: 90, onClick: () => { topic.set(k); render(); } });
      if (hot) { roundRectPath(ctx, 30, y - 12, 1220, 88, 10); ctx.strokeStyle = 'rgba(255,224,138,0.7)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      optionRow(`${k}${hot ? '  ✓' : ''}`, y, topic.id === 'tier' ? { iii: k } : { lw: k }, hot);
      fitText(topic.opts[k], 170, y + 96, 900, 13, hot ? '#ffe08a' : COLORS.uiDim, 'left', '600');
    });
  }
  function fixGrid() {
    titleText('17 przerysowanych ikon', 640, 44, 22, '#e9fdff', 'center');
    text('Lewa = runda 6, prawa = nowa. Kliknij stronę, którą zostawiamy (złota ramka).', 640, 66, 12, COLORS.uiDim, 'center', '600');
    const cw = 202, ch = 182;
    FIX.forEach((id, n) => {
      const cx = 22 + (n % 6) * (cw + 3), cy = 82 + Math.floor(n / 6) * ch, t = keyOfId(id).t, keep = !!S.keep[id];
      fitText(TALENT_TEXT[id][0], cx + cw / 2, cy + 8, cw - 8, 13, '#ffffff', 'center', '800');
      fitText(TALENT_TEXT[id][1], cx + cw / 2, cy + 24, cw - 8, 10, COLORS.uiDim, 'center', '600');
      [[true, cx + 12], [false, cx + 106]].forEach(([old, x]) => {
        const hot = old === keep;
        if (hot) { roundRectPath(ctx, x - 5, cy + 34, 84, 122, 8); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 1.5; ctx.stroke(); }
        icon(id, t, x + 6, cy + 40, 62, false, { old });
        icon(id, t, x + 3, cy + 112, 28, false, { old });
        icon(id, t, x + 37, cy + 106, 40, false, { old });
        UI.buttons.push({ x: x - 5, y: cy + 34, w: 84, h: 122, onClick: () => { if (old) S.keep[id] = true; else delete S.keep[id]; render(); } });
      });
    });
  }
  function allSheet() {
    KEYS.forEach((k, r) => {
      const y = 22 + r * 68;
      fitText(KNAME(k), 250, y + 24, 150, 14, '#ffffff', 'right', '800');
      TALENT_TREES[k].flat().forEach((id, j) => {
        const x = 280 + j * 118 + Math.floor(j / 2) * 24;
        icon(id, Math.floor(j / 2), x + 26, y, 48, false);
        if (ST.names) fitText(TALENT_TEXT[id][0], x + 50, y + 56, 112, 10, COLORS.uiDim, 'center', '600');
      });
    });
  }
  const ORIG_HUB = drawHub;
  drawHub = function () {
    if (ST.tab === 'panel') { G.classOpen = KEY_OF[ST.key]; return ORIG_HUB(); }
    UI.buttons.length = 0; G.classOpen = null;
    ctx.fillStyle = 'rgba(8,6,18,0.985)'; ctx.fillRect(0, 0, 1280, 720);
    const topic = TOPICS.find(x => x.id === ST.tab);
    if (topic) compare(topic); else if (ST.tab === 'fix') fixGrid(); else if (ST.tab === 'all') allSheet();
  };
  const ORIG_TS = tierState;
  tierState = function (key, t) { return ST.tab === 'panel' ? 'open' : ORIG_TS(key, t); };

  // ---- the list, the bar --------------------------------------------------------------------------------------------------------------
  const css = (el, o) => Object.assign(el.style, o);
  const mk = (tag, parent, txt) => { const e = document.createElement(tag); if (txt !== undefined) e.textContent = txt; parent.appendChild(e); return e; };
  const stop = el => ['mousedown', 'mouseup', 'click', 'contextmenu', 'wheel'].forEach(ev => el.addEventListener(ev, e => e.stopPropagation()));
  const list = mk('div', document.documentElement); stop(list);
  css(list, { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 'min(880px, 92vw)', zIndex: 20, background: 'rgba(14,12,30,0.98)', border: '1px solid #3a3550', borderRadius: '12px', padding: '20px 24px', font: '14px system-ui, sans-serif', color: '#e9e4ff' });
  const bar = mk('div', document.documentElement); stop(bar);
  css(bar, { position: 'fixed', left: '8px', right: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexDirection: 'column', gap: '4px', font: '600 12px system-ui, sans-serif', background: 'rgba(10,8,20,0.92)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550' });
  const btn = (p, t, on, f) => { const b = mk('button', p, t); css(b, { font: 'inherit', padding: '3px 9px', borderRadius: '6px', cursor: 'pointer', border: '1px solid ' + (on ? '#ffe08a' : '#3a3550'), background: on ? '#3a3010' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); render(); b.blur(); }; return b; };
  const pickLine = () => { const k = FIX.filter(id => S.keep[id]); return `HD-052 ikony r2: tier III ${S.iii}, linia ${S.lw}, ${k.length ? 'zostają z rundy 6: ' + k.map(id => TALENT_TEXT[id][0]).join(', ') : 'wszystkie 17 nowych'}`; };
  let copied = 0;
  function render() {
    list.style.display = ST.tab === 'list' ? 'block' : 'none';
    list.innerHTML = '';
    if (ST.tab === 'list') {
      css(mk('div', list, 'Ikony talentów, runda 2: co do wyboru'), { fontSize: '20px', fontWeight: 700, marginBottom: '4px' });
      css(mk('div', list, 'Styl C jest już wybrany. Tu są trzy pytania. Stan domyślny pokazują złote przyciski.'), { opacity: 0.7, marginBottom: '12px' });
      TOPICS.forEach(tp => {
        const row = mk('div', list); css(row, { borderTop: '1px solid #3a3550', padding: '10px 0' });
        const top = mk('div', row); css(top, { display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' });
        css(mk('b', top, tp.name), { minWidth: '160px' });
        Object.keys(tp.opts).forEach(k => btn(top, k, tp.get() === k, () => tp.set(k)));
        btn(top, 'pokaż →', false, () => { ST.tab = tp.id; });
        css(mk('div', row, Object.entries(tp.opts).map(([k, d]) => `${k}: ${d}`).join('  ·  ')), { opacity: 0.7, marginTop: '4px' });
      });
      const row = mk('div', list); css(row, { borderTop: '1px solid #3a3550', padding: '10px 0' });
      const top = mk('div', row); css(top, { display: 'flex', gap: '6px', alignItems: 'center' });
      css(mk('b', top, `17 ikon do poprawy`), { minWidth: '160px' }); btn(top, 'pokaż →', false, () => { ST.tab = 'fix'; });
      css(mk('div', row, 'Kółko na linii czytało się jak znak płci, kilka ikon zlewało się w małym rozmiarze, deszcz był głównie przerwami. Przy każdej wybierasz: runda 6 albo nowa.'), { opacity: 0.7, marginTop: '4px' });
    }
    bar.innerHTML = '';
    const r1 = mk('div', bar); css(r1, { display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' });
    [['list', 'Lista'], ['tier', 'Kolor III'], ['lw', 'Linia'], ['fix', '17 ikon'], ['all', 'Wszystkie 54'], ['panel', 'Panel klasy']].forEach(([k, t]) => btn(r1, t, ST.tab === k, () => { ST.tab = k; }));
    mk('span', r1, '   Drzewko:').style.opacity = 0.7;
    KEYS.forEach(k => btn(r1, KNAME(k), ST.key === k, () => selectKey(k)));
    const r2 = mk('div', bar); css(r2, { display: 'flex', gap: '8px', alignItems: 'center' });
    css(mk('span', r2, pickLine()), { flex: 1, minWidth: 0, color: '#ffe08a' });
    btn(r2, copied ? 'skopiowane' : 'Kopiuj wybór', !!copied, () => copyText(pickLine(), ok => { copied = ok ? 1 : 0; render(); setTimeout(() => { copied = 0; render(); }, 1500); }));
    mk('span', r2, '1 2 3 wybór · Tab dalej · Esc lista · H ukryj').style.opacity = 0.7;
  }
  function selectKey(k) { ST.key = k; const w = KEY_OF[k]; HD.Save.data.weapon = w; TUI.w = w; TUI.sel = VARIANT_BY_ID[k] ? VARIANT_BY_ID[k].slot : 1; if (ST.tab === 'panel') G.classOpen = w; }
  addEventListener('keydown', e => {
    if (e.key === 'h' || e.key === 'H') { bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; return; }
    const order = ['list', 'tier', 'lw', 'fix', 'all', 'panel'], tp = TOPICS.find(x => x.id === ST.tab);
    if (e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); ST.tab = order[(order.indexOf(ST.tab) + 1) % order.length]; render(); }
    else if (e.key === 'Escape') { e.stopImmediatePropagation(); ST.tab = 'list'; G.classOpen = null; render(); }
    else if (tp && '123'.includes(e.key)) { tp.set('ABC'[+e.key - 1]); render(); }
  }, true);
  addEventListener('load', () => {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1;
    variantOpen = () => true;
    HD.setManual(false); HD.setBot(false); HD.goHub(); selectKey('bow'); Input.clear(); render();
  });
  window.PROTO = { ST, render, selectKey, TOPICS };
})();
