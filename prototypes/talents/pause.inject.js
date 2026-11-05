// Mockup (HD-052, 2026-11-05): talents in the pause build view (known issue 161). Stills only; layout of prototypes/README.md (HD-061).
//   python prototypes/game-proto.py prototypes/talents/kit.inject.js prototypes/talents/pause.inject.js <out.html>
// A  a row under the header: icon and name of each picked talent (the slots move down 38 px)
// B  on the slot rows: tier I on Attack, tier II on Special, tier III on Dash, at the right of the row's top line
// C  in the header: icons only, the text on hover
// Today's view (17i drawBuildView) is copied here with those three hooks; the icons are style C from the kit (tier III and line weight as in round 2's defaults).
(() => {
  const { icon, KEYS, KNAME, KEY_OF, copyText, S } = TK;
  const ST = { view: 'grid', opt: 'A', key: 'blade', scene: 'normal', second: false };
  const LABEL = { T: 'Dziś (bez talentów)', A: 'A  Pasek pod nagłówkiem', B: 'B  Na wierszach slotów', C: 'C  Ikony w nagłówku' };
  const picks = () => (G.tal || []).map((id, t) => id && { id, t }).filter(Boolean);
  function talentTip(id, t, x, y) {
    const T = TALENT_TEXT[id], w = 290, lines = T[2].flatMap(p => cardWrap(cardSegs(p, 12, COLORS.ui, 600, 800), w - 24)), h = 66 + lines.length * 17;
    const bx = clamp(x - w / 2, 10, 1270 - w), by = y < 240 ? y + 40 : Math.max(70, y - h - 12);
    panel(bx, by, w, h, 10);
    text(T[0], bx + 12, by + 18, 15, '#ffffff', 'left', '700');
    fitText(`Tier ${['I', 'II', 'III'][t]} talent  ·  ${T[1]}`, bx + 12, by + 37, w - 24, 11, `rgb(${TK.tierRgb(t)})`, 'left', '700');
    cardDraw(lines, bx + 12, by + 56, 17, 'left');
  }
  // 17i drawBuildView, with the option's additions marked
  function buildView(x, y, w, h, opt, live) {
    roundRectPath(ctx, x, y, w, h, 16); ctx.fillStyle = 'rgba(16,11,30,0.9)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(130,110,210,0.4)'; ctx.stroke();
    const pad = 24, V = G.variant && VARIANT_BY_ID[G.variant], H = WEAPON_HELP[G.weapon] || WEAPON_HELP.blade, P = opt === 'T' ? [] : picks();
    const mx = live ? Input.mouseX : -1e4, my = live ? Input.mouseY : -1e4, inBox = (a, b, c, d) => mx >= a && mx <= a + c && my >= b && my <= b + d;
    text('BUILD', x + pad, y + 26, 13, COLORS.cyan, 'left', '800');
    fitText(`${WEAPON_NAMES[G.weapon] || ''}${V ? ' · ' + V.name : ''}`, x + w - pad, y + 26, 300, 13, COLORS.ui, 'right', '700');
    let hover = null, tipT = null, ry = y + 52;
    if (opt === 'C') P.forEach((p, i) => {   // C: icons in the header
      const ix = x + pad + 58 + i * 32, iy = y + 13;
      icon(p.id, p.t, ix, iy, 26, false);
      if (inBox(ix, iy, 26, 26)) tipT = { ...p, x: ix + 13, y: iy };
    });
    if (opt === 'A' && P.length) {   // A: a row of chips
      const cw = (w - 2 * pad - 72) / 3;
      text('TALENTS', x + pad, ry + 9, 11, COLORS.cyan, 'left', '800');
      P.forEach((p, i) => {
        const cx = x + pad + 72 + i * cw;
        icon(p.id, p.t, cx, ry - 5, 28, false);
        fitText(TALENT_TEXT[p.id][0], cx + 34, ry + 9, cw - 40, 13, '#ffffff', 'left', '700');
        if (inBox(cx, ry - 5, cw - 4, 28)) tipT = { ...p, x: cx + 14, y: ry - 5 };
      });
      ry += 38;
    }
    const tx = x + pad + SKILL_S + 18, tw = x + w - pad - tx;
    ['Attack', 'Special', 'Dash'].forEach((slot, si) => {
      const o = skillState(slot), b = o.boon, top = ry;
      const note = slot === 'Attack' ? attackNote(H, V) : slot === 'Special' ? (V ? withKeys(V.line) : H.spNote) : DASH_NOTE;
      let noteW = tw;
      const p = opt === 'B' && P.find(q => q.t === si);
      if (p) {   // B: the talent of this slot's tier at the right of the top line
        const n = TALENT_TEXT[p.id][0], nw = measureW(n, 12, '700'), ix = x + w - pad - 24;
        icon(p.id, p.t, ix, ry - 6, 24, false);
        text(n, ix - 7, ry + 6, 12, '#ffffff', 'right', '700');
        noteW = tw - nw - 44;
        if (inBox(ix - nw - 8, ry - 6, nw + 32, 24)) tipT = { ...p, x: ix + 12, y: ry - 6 };
      }
      fitText(`${slot.toUpperCase()}  ·  ${note}`, tx, ry + 6, noteW, 11, COLORS.uiDim, 'left', '700');
      ry += 26;
      if (b) {
        const def = BOON_BY_ID[b.id], R = CONFIG.boons.rarities[b.rarity], fam = FAMILIES[def.fam];
        text(def.name, tx, ry, 16, '#ffffff', 'left', '700');
        text(`${R.name} · ${fam.name}`, tx + measureW(def.name, 16, '700') + 12, ry + 1, 12, R.color, 'left', '700');
        ry += 20;
        ry += drawCardInline(b.id, b.rarity, tx, ry, tw, 13);
        for (const a of (b.augs || [])) {
          const A = AUG_BY_ID[a]; if (!A) continue;
          drawDiamond(tx + 4, ry - 1, 3.5); ctx.fillStyle = fam.color; ctx.fill();
          text(A.name, tx + 14, ry, 12, '#ffe2c4', 'left', '700');
          ry += drawCardInline(a, 0, tx + 22 + measureW(A.name, 12, '700'), ry, tw - 22 - measureW(A.name, 12, '700'), 12) - 1;
        }
      } else { text('No boon in this slot yet', tx, ry, 13, COLORS.uiDim, 'left', '500'); ry += 17; }
      const iy = top + 4;
      drawSkillIcon(slot, x + pad, iy, SKILL_S, Object.assign({}, o, { flash: 0, press: 0 }), false);
      if (b && inBox(x + pad, iy, SKILL_S, SKILL_S)) hover = { b, x: x + pad + SKILL_S / 2, y: iy };
      ry = Math.max(ry, iy + SKILL_S) + 14;
    });
    const rest = sortedBoons().filter(b => !isSlotted(b.id));
    ctx.fillStyle = 'rgba(130,110,210,0.25)'; ctx.fillRect(x + pad, ry - 4, w - 2 * pad, 1);
    ry += 18;
    text(rest.length ? `PASSIVES & COMBOS · ${rest.length}` : 'NO PASSIVE OR COMBO BOONS YET', x + pad, ry, 11, COLORS.cyan, 'left', '800');
    if (rest.length) text('hover for details', x + w - pad, ry, 11, COLORS.uiDim, 'right', '500');
    ry += 16;
    const cols = 3, cg = 16, colW = (w - 2 * pad - cg * (cols - 1)) / cols, rowH = 36, room = y + h - 14 - ry, rows = Math.ceil(rest.length / cols);
    if (rows * rowH <= room) {
      rest.forEach((b, i) => {
        const cx = x + pad + (i % cols) * (colW + cg), cy = ry + Math.floor(i / cols) * rowH + rowH / 2, def = BOON_BY_ID[b.id], R = CONFIG.boons.rarities[b.rarity];
        drawBoonObsidian(b, cx + 15, cy, 28);
        fitText(def.name, cx + 38, cy - 7, colW - 40, 13, '#ffffff', 'left', '700');
        fitText(def.fam2 ? `Combo · ${FAMILIES[def.fam].name} + ${FAMILIES[def.fam2].name}` : `${R.name} · ${FAMILIES[def.fam].name}${(b.augs || []).length ? ' · ' + b.augs.length + ' augment' + (b.augs.length > 1 ? 's' : '') : ''}`, cx + 38, cy + 9, colW - 40, 11, R.color, 'left', '700');
        if (inBox(cx, cy - rowH / 2, colW, rowH)) hover = { b, x: cx + 16, y: cy - 16 };
      });
    } else {
      const size = 34, g = 10, per = Math.max(1, Math.floor((w - 2 * pad + g) / (size + g)));
      rest.forEach((b, i) => {
        const cx = x + pad + size / 2 + (i % per) * (size + g), cy = ry + size / 2 + 4 + Math.floor(i / per) * (size + g);
        drawBoonObsidian(b, cx, cy, size);
        if (live && dist(mx, my, cx, cy) < size / 2 + 2) hover = { b, x: cx, y: cy - size / 2 };
      });
    }
    if (hover) boonTooltip(hover.b.id, hover.b.rarity, hover.b.mult, hover.x, hover.y, hover.b.augs);
    if (tipT) talentTip(tipT.id, tipT.t, tipT.x, tipT.y);
  }
  drawBuildView = function (x, y, w, h) { buildView(x, y, w, h, ST.opt, true); };
  const ORIG_PAUSE = drawPause;
  drawPause = function () {
    if (ST.view === 'one') { ORIG_PAUSE(); UI.buttons.length = 0; return; }
    UI.buttons.length = 0;
    ctx.fillStyle = 'rgba(6,4,14,0.97)'; ctx.fillRect(0, 0, 1280, 720);
    ['T', 'A', 'B', 'C'].forEach((k, i) => {
      const gx = 240 + (i % 2) * 410, gy = 20 + (i >> 1) * 306, sc = 0.5;
      text(LABEL[k], gx, gy, 13, k === ST.opt ? '#ffe08a' : COLORS.ui, 'left', '800');
      ctx.save(); ctx.translate(gx, gy + 12); ctx.scale(sc, sc); buildView(0, 0, 780, 572, k, false); ctx.restore();
      if (k !== 'T') UI.buttons.push({ x: gx, y: gy, w: 390, h: 300, onClick: () => { ST.opt = k; ST.view = 'one'; render(); } });
    });
  };

  // ---- the scene ----------------------------------------------------------------------------------------------------------------------
  function scene() {
    const k = ST.key, w = KEY_OF[k], d = HD.Save.data;
    d.weapon = w; d.variants = d.variants || {}; d.variants[w] = VARIANT_BY_ID[k] ? k : null;
    HD.setWeapon(w); HD.newRun(7); G.state = 'play'; G.variant = VARIANT_BY_ID[k] ? k : null; HD.setBot(false);
    const of = s => HD.BOONS.filter(b => b.slot === s && !b.combo), rar = 1, full = ST.scene === 'full';
    G.boons = ['Attack', 'Special', 'Dash'].map(s => { const b = of(s)[0], a = full ? augsFor(b.id).slice(0, 2).map(x => x.id) : []; return a.length ? { id: b.id, rarity: rar, mult: 1, augs: a } : { id: b.id, rarity: rar, mult: 1 }; });
    const pass = HD.BOONS.filter(b => b.slot === 'Passive' || b.combo).slice(0, full ? 14 : 3);
    pass.forEach(b => G.boons.push({ id: b.id, rarity: rar, mult: 1 }));
    const tree = TALENT_TREES[k], i = ST.second ? 1 : 0;
    G.tal = ST.scene === 'none' ? null : ST.scene === 'one' ? [null, tree[1][i], null] : tree.map(p => p[i]);
    HD.step(20); HD.pause();
  }
  // ---- the list, the bar --------------------------------------------------------------------------------------------------------------
  const css = (el, o) => Object.assign(el.style, o);
  const mk = (tag, parent, txt) => { const e = document.createElement(tag); if (txt !== undefined) e.textContent = txt; parent.appendChild(e); return e; };
  const bar = mk('div', document.documentElement);
  ['mousedown', 'mouseup', 'click', 'contextmenu', 'wheel'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation()));
  css(bar, { position: 'fixed', left: '8px', right: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexDirection: 'column', gap: '4px', font: '600 12px system-ui, sans-serif', background: 'rgba(10,8,20,0.92)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550' });
  const btn = (p, t, on, f) => { const b = mk('button', p, t); css(b, { font: 'inherit', padding: '3px 9px', borderRadius: '6px', cursor: 'pointer', border: '1px solid ' + (on ? '#ffe08a' : '#3a3550'), background: on ? '#3a3010' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); render(); b.blur(); }; return b; };
  const pickLine = () => `HD-052 pauza: ${ST.opt}`;
  let copied = 0;
  function render() {
    bar.innerHTML = '';
    const r1 = mk('div', bar); css(r1, { display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' });
    btn(r1, 'Obok siebie', ST.view === 'grid', () => { ST.view = 'grid'; });
    ['A', 'B', 'C'].forEach(k => btn(r1, `${k} w skali 1:1`, ST.view === 'one' && ST.opt === k, () => { ST.opt = k; ST.view = 'one'; }));
    mk('span', r1, '   Przypadek:').style.opacity = 0.7;
    [['normal', 'zwykły'], ['full', 'pełny build'], ['one', 'jeden talent'], ['none', 'bez talentów']].forEach(([k, t]) => btn(r1, t, ST.scene === k, () => { ST.scene = k; scene(); }));
    btn(r1, ST.second ? 'talenty B' : 'talenty A', ST.second, () => { ST.second = !ST.second; scene(); });
    const r2 = mk('div', bar); css(r2, { display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' });
    mk('span', r2, 'Drzewko:').style.opacity = 0.7;
    KEYS.forEach(k => btn(r2, KNAME(k), ST.key === k, () => { ST.key = k; scene(); }));
    css(mk('span', r2, `Wybór: ${ST.opt}. W skali 1:1 najedź na talent: opis jak przy boonach.`), { flex: 1, minWidth: '200px', color: '#ffe08a', marginLeft: '10px' });
    btn(r2, copied ? 'skopiowane' : 'Kopiuj wybór', !!copied, () => copyText(pickLine(), ok => { copied = ok ? 1 : 0; render(); setTimeout(() => { copied = 0; render(); }, 1500); }));
    mk('span', r2, '1 2 3 opcja · Esc obok siebie · H ukryj').style.opacity = 0.7;
  }
  addEventListener('keydown', e => {
    if (e.key === 'h' || e.key === 'H') { bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; return; }
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { ST.view = 'grid'; render(); }
    else if ('123'.includes(e.key)) { ST.opt = 'ABC'[+e.key - 1]; ST.view = 'one'; render(); }
  }, true);
  addEventListener('load', () => {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1;
    variantOpen = () => true;
    HD.setManual(false); scene(); Input.clear(); render();
  });
  window.PROTO = { ST, render, scene };
})();
