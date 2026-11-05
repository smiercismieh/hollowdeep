// Mockup (HD-052, 2026-11-05), icon round 8: Maciej kept tier III B, line B and the 17 redraws, and asked for new versions of three icons only. Stills only.
//   python prototypes/game-proto.py prototypes/talents/kit.inject.js prototypes/talents/icons3.inject.js <out.html>
(() => {
  const { S, R3, icon, KNAME, KEY_OF, copyText } = TK;
  const ST = { tab: 'pick', row: 0, key: 'maul' };
  const ROWS = [
    { id: 'deepWind', t: 0, key: 'maul', opts: { A: 'Uderzenie w ziemię', B: 'Młot i zegar', C: 'Długi tor zamachu' } },
    { id: 'faultLine', t: 1, key: 'maul', opts: { A: 'Pęknięcie ziemi', B: 'Rząd rosnących erupcji', C: 'Pięć wybuchów w linii' } },
    { id: 'tightFan', t: 1, key: 'bow', opts: { A: 'Trzy strzały w jeden cel', B: 'Trzy groty na jednej linii', C: 'Ściśnięty wachlarz' } },
  ];
  const CHOICES = ['', 'A', 'B', 'C'];
  const label = v => v || 'Dziś';

  // ---- views --------------------------------------------------------------------------------------------------------------------------
  function trio(id, t, x, y, o) {
    icon(id, t, x, y, 62, false, o);
    icon(id, t, x + 74, y + 11, 40, false, o);
    icon(id, t, x + 126, y + 17, 28, false, o);
  }
  function pickView() {
    titleText('Trzy ikony: nowe wersje', 640, 34, 22, '#e9fdff', 'center');
    text('Obok siebie rozmiary z gry: 62 px (panel klasy), 40 px, 28 px. Kliknij wersję, która zostaje (złota ramka).', 640, 54, 12, COLORS.uiDim, 'center', '600');
    ROWS.forEach((r, n) => {
      const y = 72 + n * 190, tt = TALENT_TEXT[r.id];
      if (n === ST.row) { ctx.fillStyle = 'rgba(255,224,138,0.05)'; ctx.fillRect(16, y - 8, 1248, 172); }
      fitText(tt[0], 28, y + 12, 150, 17, '#ffffff', 'left', '800');
      fitText(tt[1], 28, y + 34, 150, 11, COLORS.uiDim, 'left', '600');
      fitText(`${KNAME(r.key)}, tier ${['I', 'II', 'III'][r.t]}`, 28, y + 52, 150, 11, COLORS.uiDim, 'left', '600');
      CHOICES.forEach((v, c) => {
        const x = 190 + c * 268, hot = (S.v[r.id] || '') === v;
        if (hot) { roundRectPath(ctx, x - 8, y - 2, 188 + 44, 142, 10); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 1.5; ctx.stroke(); }
        fitText(label(v), x + 4, y + 13, 60, 14, hot ? '#ffe08a' : COLORS.ui, 'left', '800');
        trio(r.id, r.t, x + 8, y + 26, { v });
        fitText(v ? r.opts[v] : 'obecna ikona', x + 4, y + 108, 210, 12, hot ? '#ffe08a' : COLORS.uiDim, 'left', '600');
        UI.buttons.push({ x: x - 8, y: y - 2, w: 232, h: 142, onClick: () => { ST.row = n; S.v[r.id] = v; render(); } });
      });
    });
  }
  function treeRow(k, y) {
    fitText(KNAME(k), 200, y + 32, 160, 16, '#ffffff', 'right', '800');
    TALENT_TREES[k].flat().forEach((id, j) => {
      const x = 240 + j * 164 + Math.floor(j / 2) * 18, t = Math.floor(j / 2);
      icon(id, t, x, y, 62, false);
      icon(id, t, x + 76, y + 17, 28, false);
      fitText(TALENT_TEXT[id][0], x + 52, y + 80, 150, 11, ROWS.some(r => r.id === id) ? '#ffe08a' : COLORS.uiDim, 'center', '700');
    });
  }
  function treeView() {
    titleText('Wybrane wersje obok sąsiadów z drzewka', 640, 60, 22, '#e9fdff', 'center');
    treeRow('maul', 130); treeRow('bow', 310);
  }
  const ORIG_HUB = drawHub;
  drawHub = function () {
    if (ST.tab === 'panel') { G.classOpen = KEY_OF[ST.key]; return ORIG_HUB(); }
    UI.buttons.length = 0; G.classOpen = null;
    ctx.fillStyle = 'rgba(8,6,18,0.985)'; ctx.fillRect(0, 0, 1280, 720);
    if (ST.tab === 'pick') pickView(); else treeView();
  };
  const ORIG_TS = tierState;
  tierState = function (key, t) { return ST.tab === 'panel' ? 'open' : ORIG_TS(key, t); };

  // ---- the bar ------------------------------------------------------------------------------------------------------------------------
  const css = (el, o) => Object.assign(el.style, o);
  const mk = (tag, parent, txt) => { const e = document.createElement(tag); if (txt !== undefined) e.textContent = txt; parent.appendChild(e); return e; };
  const bar = mk('div', document.documentElement);
  ['mousedown', 'mouseup', 'click', 'contextmenu', 'wheel'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation()));
  css(bar, { position: 'fixed', left: '8px', right: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', font: '600 12px system-ui, sans-serif', background: 'rgba(10,8,20,0.92)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550' });
  const btn = (t, on, f) => { const b = mk('button', bar, t); css(b, { font: 'inherit', padding: '3px 9px', borderRadius: '6px', cursor: 'pointer', border: '1px solid ' + (on ? '#ffe08a' : '#3a3550'), background: on ? '#3a3010' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); render(); b.blur(); }; return b; };
  const pickLine = () => 'HD-052 ikony r3: ' + ROWS.map(r => `${TALENT_TEXT[r.id][0]} ${label(S.v[r.id])}`).join(', ');
  let copied = 0;
  function render() {
    bar.innerHTML = '';
    [['pick', 'Wybór'], ['tree', 'W drzewkach'], ['panel', 'Panel klasy']].forEach(([k, t]) => btn(t, ST.tab === k, () => { ST.tab = k; }));
    if (ST.tab === 'panel') [['maul', KNAME('maul')], ['bow', KNAME('bow')]].forEach(([k, t]) => btn(t, ST.key === k, () => selectKey(k)));
    css(mk('span', bar, pickLine()), { flex: 1, minWidth: '240px', color: '#ffe08a' });
    btn(copied ? 'skopiowane' : 'Kopiuj wybór', !!copied, () => copyText(pickLine(), ok => { copied = ok ? 1 : 0; render(); setTimeout(() => { copied = 0; render(); }, 1500); }));
    mk('span', bar, '↑ ↓ ikona · 0 1 2 3 wersja · Tab widok · H ukryj').style.opacity = 0.7;
  }
  function selectKey(k) { ST.key = k; const w = KEY_OF[k]; HD.Save.data.weapon = w; TUI.w = w; TUI.sel = VARIANT_BY_ID[k] ? VARIANT_BY_ID[k].slot : 1; if (ST.tab === 'panel') G.classOpen = w; }
  addEventListener('keydown', e => {
    if (e.key === 'h' || e.key === 'H') { bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; return; }
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); render(); };
    if (e.key === 'Tab') { ST.tab = { pick: 'tree', tree: 'panel', panel: 'pick' }[ST.tab]; stop(); }
    else if (e.key === 'Escape') { ST.tab = 'pick'; G.classOpen = null; stop(); }
    else if (ST.tab === 'pick' && e.key === 'ArrowUp') { ST.row = (ST.row + 2) % 3; stop(); }
    else if (ST.tab === 'pick' && e.key === 'ArrowDown') { ST.row = (ST.row + 1) % 3; stop(); }
    else if (ST.tab === 'pick' && '0123'.includes(e.key)) { S.v[ROWS[ST.row].id] = CHOICES[+e.key]; stop(); }
  }, true);
  addEventListener('load', () => {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1;
    variantOpen = () => true;
    HD.setManual(false); HD.setBot(false); HD.goHub(); selectKey('maul'); Input.clear(); render();
  });
  window.PROTO = { ST, render, selectKey, ROWS };
})();
