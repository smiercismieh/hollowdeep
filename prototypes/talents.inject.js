// Prototype (HD-045, decision 015), round 2 (Maciej 2026-10-25: B reads better, but too many nested screens; give each talent a picture,
// one variant drawn for real, placeholders for the rest). Built on the real game, so the screen is 1:1:
//   python prototypes/game-proto.py prototypes/talents.inject.js <out.html>
// Toolbar: layout B / C, base ghost on the icons, tier states; H hides it.
//   B = today's class panel + "Talents ›" under each variant: a second panel for one variant (two levels deep: hub → class → talents)
//   C = one screen per class: the variants as a column on the left, the selected variant and its tree on the right (one level: hub → class)
// Icons: the game's obsidian frame (17j obsidianIcon) with a carved glyph that sketches the rule; with "ghost" on, the base shape is drawn dashed
// behind the new one, so the trade-off is visible. Only the base Blade's six are drawn; the other variants get numbered placeholders.
// Data: the base-Blade tree of decision 015 (all numbers guessed). Nothing here is game code yet.
(() => {
  const BLADE = [
    { axis: 'Attack shape', gate: 'Any win as Duelist · Blade', price: 300, opts: [
      { id: 'longEdge', name: 'Long Edge', line: 'Longer reach, narrower swing', rows: [['Reach', '88 → 102'], ['Arc', '130° → 90°']] },
      { id: 'quickHands', name: 'Quick Hands', line: 'Faster swings, lighter hits', rows: [['Swing speed', '+20%'], ['Damage per hit', '−17%']] }] },
    { axis: 'Special', gate: 'Win at Pact 4 as Duelist · Blade', price: 600, opts: [
      { id: 'rootedSpin', name: 'Rooted Spin', line: 'Spin where you stand', rows: [['Lunge', 'none'], ['Radius', '90 → 110']] },
      { id: 'piercingLunge', name: 'Piercing Lunge', line: 'The lunge cuts through', rows: [['Lunge damage', '20 on its path'], ['Radius', '90 → 70']] }] },
    { axis: 'Armour or feet', gate: 'Win at Pact 6 as Duelist · Blade, or a Duelist feat', price: 1000, opts: [
      { id: 'lightFeet', name: 'Light Feet', line: 'Move while you swing, no armour', rows: [['Move while swinging', '×0.35 → ×0.65'], ['Swing armour', 'off']] },
      { id: 'footworkGuard', name: 'Footwork Guard', line: 'Armour after a dash, not in a swing', rows: [['Armour ×0.6', '0.25 s after a dash'], ['Swing armour', 'off']] }] },
  ];
  const placeholderTree = vname => BLADE.map((T, t) => ({ axis: T.axis, gate: T.gate.replace('Blade', vname), price: T.price, ph: true,
    opts: [0, 1].map(i => ({ id: null, name: `${['I', 'II', 'III'][t]} · ${'AB'[i]}`, line: 'Not designed yet: after a playtest of this variant', rows: [] })) }));
  const ST = { layout: 'C', ghost: true, sel: 1, screen: 'class', states: ['open', 'buy', 'locked'], pick: [0, null, null] };
  const C = { gold: '#ffe08a', lock: '#c9a8ff', dim: COLORS.uiDim, rgb: '95,243,255', ph: '150,140,190' };

  // ---- talent glyphs: a 44-unit box centred on 0,0, facing up; `col` is the carve colour (obsidianIcon calls this twice) ----------------
  const R = Math.PI / 180;
  function ghost(col, f) { if (!ST.ghost) return; ctx.save(); ctx.setLineDash([2.6, 2.6]); ctx.lineWidth = 1.5; ctx.strokeStyle = col; ctx.globalAlpha *= 0.55; f(); ctx.restore(); }
  function ring(r0, r1, a0, a1) { ctx.beginPath(); ctx.arc(0, 0, r1, a0, a1); ctx.arc(0, 0, r0, a1, a0, true); ctx.closePath(); }
  function hero(x, y, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
  function shield(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - 9 * s); ctx.lineTo(x + 7.5 * s, y - 6 * s); ctx.quadraticCurveTo(x + 7 * s, y + 5 * s, x, y + 10 * s); ctx.quadraticCurveTo(x - 7 * s, y + 5 * s, x - 7.5 * s, y - 6 * s); ctx.closePath(); }
  const ICON = {
    longEdge(col) {   // base arc 130° r 88 (dashed) vs a narrower, longer wedge 90° r 102
      ctx.save(); ctx.translate(0, 12);
      ghost(col, () => { ctx.beginPath(); ctx.arc(0, 0, 21, -90 * R - 65 * R, -90 * R + 65 * R); ctx.stroke(); });
      ctx.fillStyle = col; ring(15, 25, -90 * R - 45 * R, -90 * R + 45 * R); ctx.fill();
      hero(0, 0, col); ctx.restore();
    },
    quickHands(col) {   // three quick slashes; ghost: one big slow one
      ghost(col, () => { ctx.beginPath(); ctx.arc(0, 8, 19, -160 * R, -20 * R); ctx.stroke(); });
      ctx.fillStyle = col;
      [[-8, -4], [0, 4], [8, 12]].forEach(([dx, dy]) => { ctx.save(); ctx.translate(dx, dy); ctx.rotate(-0.5); ctx.beginPath(); ctx.ellipse(0, 0, 10, 3.2, 0, Math.PI, 2 * Math.PI); ctx.ellipse(0, -0.5, 9, 1.6, 0, 2 * Math.PI, Math.PI, true); ctx.fill(); ctx.restore(); });
      ctx.fillRect(-17, 15, 6, 1.8); ctx.fillRect(-19, 19, 8, 1.8);
    },
    rootedSpin(col) {   // a wide spin round planted feet; ghost: the lunge it gives up
      ghost(col, () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -18); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -18, 6, 0, 7); ctx.stroke(); });
      ctx.fillStyle = col;
      for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3; ring(14, 20, a, a + 1.6); ctx.fill(); }
      ctx.fillRect(-5, 3, 3.5, 6); ctx.fillRect(1.5, 3, 3.5, 6); hero(0, -1, col);
    },
    piercingLunge(col) {   // a lunge through three foes, a small spin at its end; ghost: the old spin
      ctx.save(); ctx.translate(0, 2);
      ghost(col, () => { ctx.beginPath(); ctx.arc(0, -14, 10, 0, 7); ctx.stroke(); });
      ctx.fillStyle = col; ctx.fillRect(-1.3, -12, 2.6, 28);
      ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(0, -18); ctx.lineTo(5, -10); ctx.closePath(); ctx.fill();
      [[-6, 8], [6, 1], [-6, -6]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); ctx.fillRect(x < 0 ? x + 2 : -1, y - 0.8, 4, 1.6); });
      ring(5, 7.5, 0, 2 * Math.PI); ctx.save(); ctx.translate(0, -14); ring(5, 7.5, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
      ctx.restore();
    },
    lightFeet(col) {   // footprints and speed lines; ghost: the swing armour it drops
      ghost(col, () => { shield(0, 0, 1.6); ctx.stroke(); });
      ctx.fillStyle = col;
      [[-6, 9, -0.2], [5, 1, 0.2], [-4, -9, -0.2]].forEach(([x, y, a]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 5.2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 7.2, 2.4, 2.2, 0, 0, 7); ctx.fill(); ctx.restore(); });
      ctx.fillRect(10, -6, 8, 1.8); ctx.fillRect(12, -1, 7, 1.8); ctx.fillRect(10, 4, 8, 1.8);
    },
    footworkGuard(col) {   // a dash, then the guard; ghost: the guard it used to have inside a swing
      ghost(col, () => { ctx.beginPath(); ctx.arc(-4, 8, 15, -150 * R, -40 * R); ctx.stroke(); });
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-19, -6); ctx.lineTo(-12, 1); ctx.lineTo(-19, 8); ctx.lineTo(-15, 8); ctx.lineTo(-8, 1); ctx.lineTo(-15, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(-4, 1); ctx.lineTo(-11, 8); ctx.lineTo(-7, 8); ctx.lineTo(0, 1); ctx.lineTo(-7, -6); ctx.closePath(); ctx.fill();
      shield(10, 0, 1.15); ctx.fill();
    },
  };
  function talentIcon(o, x, y, s, dim) {
    const ph = !o.id, rgb = ph ? C.ph : C.rgb;
    obsidianIcon(x, y, s, rgb, false, col => {
      ctx.save(); ctx.scale(s / 52, s / 52);
      if (ph) { ctx.font = `800 17px ${FONT_UI}`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.name.replace(' · ', ''), 0, 1); }
      else ICON[o.id](col);
      ctx.restore();
    }, dim);
  }
  // a medallion for a variant without art yet (Shade, Maul): its initial in the family colour
  function variantArt(w, V, x, y, s, sel) {
    if (!V) return drawWeaponArt(w, x, y, s, sel);
    ctx.save(); ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * s); g.addColorStop(0, `rgba(${C.ph},${sel ? 0.24 : 0.12})`); g.addColorStop(1, `rgba(${C.ph},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34 * s, 0, 7); ctx.fill();
    ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${C.ph},0.5)`; ctx.beginPath(); ctx.arc(0, 0, 24 * s, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    titleText(V.name[0], 0, 9 * s, 26 * s, `rgb(${C.ph})`, 'center'); ctx.restore();
  }

  // ---- shared bits -------------------------------------------------------------------------------------------------------------------------
  const W0 = 'blade', slotV = s => s === 1 ? null : variantInSlot(W0, s);
  const vstate = s => s === 1 ? 'equipped' : s === 2 ? 'open' : 'locked';   // the prototype's fixed states: Blade on, Shade bought, Maul locked
  const treeOf = s => s === 1 ? BLADE : placeholderTree(slotV(s).name);
  const tst = (s, t) => s === 1 ? ST.states[t] : 'locked';   // a placeholder tree shows its gates only
  function panel(title, sub) {
    const x0 = 70, y0 = 84, W = 1140, H = 552;
    UI.buttons.length = 0;
    ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
    roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(14,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.45)'; ctx.stroke();
    titleText(title, x0 + 30, y0 + 44, 30, '#e9fdff', 'left');
    text(sub, x0 + 30, y0 + 70, 13, COLORS.uiDim, 'left', '500');
    drawEmberPill(x0 + W - 30, y0 + 40, 2400, 'EMBERS');
  }
  function tierHead(s, t, T, x, y, w) {
    const st = tst(s, t), n = ['I', 'II', 'III'][t];
    text(`TIER ${n}  ·  ${T.axis.toUpperCase()}`, x, y, 11, st === 'locked' ? C.lock : COLORS.cyan, 'left', '800');
    if (st === 'locked') fitText(T.gate, x + w, y, w * 0.62, 11, C.lock, 'right', '700');
    else if (st === 'buy') fitText(`Open both for ${T.price} Embers`, x + w, y, w * 0.62, 11, C.gold, 'right', '800');
    else fitText(ST.pick[t] === null ? 'Pick one or none · switch any time' : 'Switch any time', x + w, y, w * 0.62, 11, C.dim, 'right', '600');
  }
  // one talent card: icon on the left, name, one line, the numbers
  function talentCard(s, t, o, i, x, y, w, h, isz) {
    const st = tst(s, t), can = st === 'open' && !!o.id, on = can && s === 1 && ST.pick[t] === i;
    roundRectPath(ctx, x, y, w, h, 10);
    ctx.fillStyle = on ? 'rgba(30,70,90,0.9)' : can ? 'rgba(24,18,44,0.95)' : 'rgba(18,13,34,0.7)'; ctx.fill();
    ctx.lineWidth = on ? 2.2 : 1.2; ctx.strokeStyle = on ? COLORS.cyan : can ? 'rgba(130,110,210,0.5)' : 'rgba(255,255,255,0.10)'; ctx.stroke();
    const ip = (h - isz) / 2;
    talentIcon(o, x + ip, y + ip, isz, !can && !on);
    const tx = x + ip * 2 + isz, tw = x + w - 14 - tx;
    ctx.save(); if (!can) ctx.globalAlpha = 0.55;
    titleText(o.name, tx, y + 26, 18, o.id ? '#ffffff' : COLORS.uiDim, 'left');
    fitText(o.line, tx, y + 46, tw, 13, o.id ? '#9fe7ff' : COLORS.uiDim, 'left', '700');
    o.rows.forEach(([k, v], j) => { const ry = y + 66 + j * 17; if (ry > y + h - 6) return; fitText(k, tx, ry, tw * 0.5, 12, COLORS.uiDim, 'left', '600'); fitText(v, tx + tw, ry, tw * 0.48, 12, '#ffffff', 'right', '800'); });
    ctx.restore();
    if (on) text('CHOSEN', x + w - 12, y + 20, 10, COLORS.cyan, 'right', '800');
    if (can && s === 1) UI.buttons.push({ x, y, w, h, onClick: () => { ST.pick[t] = ST.pick[t] === i ? null : i; } });
  }
  function tree(s, x, y, W, pitch, ch, isz) {   // three tiers × two cards, "or" / the price between them
    const T3 = treeOf(s), gap = 70, cw = (W - gap) / 2;
    T3.forEach((T, t) => {
      const ty = y + t * pitch, cy = ty + 12, st = tst(s, t);
      tierHead(s, t, T, x, ty, W);
      talentCard(s, t, T.opts[0], 0, x, cy, cw, ch, isz); talentCard(s, t, T.opts[1], 1, x + cw + gap, cy, cw, ch, isz);
      const mx = x + W / 2, my = cy + ch / 2;
      if (st === 'buy' && !T.ph) { text('Open both', mx, my - 20, 10, C.gold, 'center', '800'); UI.button('tb' + s + t, mx - 32, my - 13, 64, 28, `${T.price}`, () => { ST.states[t] = 'open'; }, true); }
      else text('or', mx, my + 4, 13, C.dim, 'center', '700');
    });
  }

  // ---- layout C: one screen per class --------------------------------------------------------------------------------------------------
  function drawC() {
    panel('DUELIST', 'Blade  ·  pick a variant on the left; its talents are on the right');
    const lx = 100, lw = 270, ty0 = 172, th = 118, tg = 12;
    for (let s = 1; s <= 3; s++) {
      const V = slotV(s), y = ty0 + (s - 1) * (th + tg), sel = ST.sel === s, vs = vstate(s);
      roundRectPath(ctx, lx, y, lw, th, 12);
      ctx.fillStyle = sel ? 'rgba(30,70,90,0.85)' : 'rgba(18,13,34,0.92)'; ctx.fill();
      ctx.lineWidth = sel ? 2.5 : 1.5; ctx.strokeStyle = sel ? COLORS.cyan : vs === 'locked' ? 'rgba(190,140,255,0.4)' : 'rgba(130,110,210,0.45)'; ctx.stroke();
      ctx.save(); if (vs === 'locked') ctx.globalAlpha = 0.6;
      variantArt(W0, V, lx + lw - 46, y + 50, 0.75, sel);
      text(s === 1 ? 'BASE' : `VARIANT ${s === 2 ? 'II' : 'III'}`, lx + 16, y + 22, 11, sel ? COLORS.cyan : COLORS.uiDim, 'left', '800');
      titleText(V ? V.name : 'Blade', lx + 16, y + 52, 22, '#ffffff', 'left');
      fitText(V ? VAR_DEF[V.def] : BASE_DEF[W0], lx + 16, y + 74, lw - 100, 11, '#9fe7ff', 'left', '700');
      ctx.restore();
      fitText(vs === 'equipped' ? 'EQUIPPED' : vs === 'open' ? 'Owned' : 'Win at Pact 3 as Duelist, then 1000 Embers', lx + 16, y + 100, lw - 32, 11,
        vs === 'equipped' ? COLORS.cyan : vs === 'open' ? COLORS.ui : C.lock, 'left', '800');
      UI.buttons.push({ x: lx, y, w: lw, h: th, onClick: () => { ST.sel = s; } });
    }
    UI.button('cback', lx, 580, lw, 42, 'Back', () => {}, true);
    // the selected variant
    const s = ST.sel, V = slotV(s), vs = vstate(s), rx = 400, rw = 780;
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(386, 172); ctx.lineTo(386, 622); ctx.stroke();
    titleText(V ? V.name : 'Blade', rx, 196, 26, '#ffffff', 'left');
    ctx.font = `500 13px ${FONT_UI}`;
    const LL = wrapLines(withKeys(V ? V.long : BASE_LONG[W0]), rw - 270);
    LL.slice(0, 2).forEach((l, i) => text(i === 1 && LL.length > 2 ? l.replace(/[\s,;.]*$/, '…') : l, rx, 220 + i * 18, 13, COLORS.ui, 'left', '500'));
    if (vs === 'equipped') text('EQUIPPED', rx + rw, 192, 14, COLORS.cyan, 'right', '800');
    else if (vs === 'open') UI.button('ceq', rx + rw - 170, 172, 170, 34, 'Equip', () => {});
    else fitText('Locked', rx + rw, 192, 170, 14, C.lock, 'right', '800');
    fitText(s === 1 ? 'Runs 41  ·  Wins 9  ·  Best: Pact 2 in 24:10' : 'Runs 0  ·  Wins 0  ·  No victory yet', rx + rw, 220, 250, 11, s === 1 ? C.gold : COLORS.uiDim, 'right', '700');
    tree(s, rx, 270, rw, 118, 92, 64);
  }
  // ---- layout B: today's class panel → "Talents ›" → one variant's panel --------------------------------------------------------------------
  const ORIG = drawClassPanel;
  function drawB(w) {
    if (ST.screen === 'class') {
      ORIG(w);
      for (let s = 1; s <= 3; s++) {   // the record strip under each card gets the door into the tree
        const cx = 100 + (s - 1) * 370, sy = 184 + 312 + 10;
        UI.button('tal' + s, cx + 352 - 100, sy + 18, 88, 28, 'Talents ›', () => { ST.sel = s; ST.screen = 'talents'; }, s === 1);
      }
      text('two levels: hub → class → talents', 640, 652, 12, C.dim, 'center', '600');
      return;
    }
    const s = ST.sel, V = slotV(s);
    panel(`${(V ? V.name : 'Blade').toUpperCase()}  ·  TALENTS`, 'Duelist  ·  one pick per tier, or none; switch any time between runs. No stats, only trade-offs.');
    tree(s, 100, 186, 1080, 126, 102, 76);
    UI.button('tback', 980, 578, 200, 42, 'Back', () => { ST.screen = 'class'; }, true);
  }
  drawClassPanel = function (w) { if (ST.layout === 'C') drawC(); else drawB(w); };   // replaced for the prototype only

  // ---- toolbar ---------------------------------------------------------------------------------------------------------------------------
  function scene() { HD.setManual(true); HD.Save.reset(); HD.Save.data.embers = 2400; HD.goHub(); HD.G.classOpen = 'blade'; }
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', top: '8px', zIndex: 20, display: 'flex', gap: '6px', alignItems: 'center', font: '600 13px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.9)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550' });
  const btn = (label, fn, on) => { const b = document.createElement('button'); b.textContent = label; Object.assign(b.style, { font: 'inherit', padding: '3px 8px', borderRadius: '6px', border: '1px solid #3a3550', background: on ? '#2b5f78' : '#1b1530', color: '#e9e4ff', cursor: 'pointer' }); b.onclick = () => { fn(); render(); }; return b; };
  function render() {
    bar.innerHTML = '';
    bar.append('Layout:', btn('B two panels', () => { ST.layout = 'B'; ST.screen = 'class'; }, ST.layout === 'B'), btn('C one screen', () => { ST.layout = 'C'; }, ST.layout === 'C'));
    bar.append(' Icons:', btn(ST.ghost ? 'base ghost on' : 'base ghost off', () => { ST.ghost = !ST.ghost; }, ST.ghost));
    bar.append(' Blade tiers:', btn('open / buy / locked', () => { ST.states = ['open', 'buy', 'locked']; ST.pick = [0, null, null]; }, ST.states.join() === 'open,buy,locked'),
      btn('all open', () => { ST.states = ['open', 'open', 'open']; ST.pick = [0, 1, 0]; }, ST.states.join() === 'open,open,open'));
    bar.append(' (H hides)');
    if (window.HD && HD.renderOnce) HD.renderOnce();
  }
  document.addEventListener('keydown', e => { if (e.code === 'KeyH') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; });
  document.addEventListener('mouseup', () => setTimeout(render, 0));
  const start = () => { if (!window.HD || !HD.G || !Save.data) return setTimeout(start, 50); scene(); document.body.appendChild(bar); render(); setInterval(() => { if (!HD.G.classOpen) HD.G.classOpen = 'blade'; HD.renderOnce(); }, 100); };
  start();
})();
