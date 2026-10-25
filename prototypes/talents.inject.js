// Prototype (HD-045, decision 015): where the per-variant talent tree lives and how a tier reads. Built on the real game
// (python prototypes/game-proto.py prototypes/talents.inject.js <out.html>), so the screen is 1:1. Toolbar: layout A / B, tier states; H hides it.
//   A = the tree inside the class panel, under each variant card (cards shorter, 3 rows of 2 chips)
//   B = the class panel as today plus "Talents ›" on the card: a full panel for one variant (3 tiers × 2 cards with their text)
// Data: the corrected base-Blade tree of decision 015 (all numbers guessed). Nothing here is game code yet.
(() => {
  const TREE = {
    blade: [
      { axis: 'Attack shape', gate: 'Any win as Duelist · Blade', price: 300, opts: [
        { name: 'Long Edge', line: 'Longer reach, narrower swing', rows: [['Reach', '88 → 102'], ['Arc', '130° → 90°']] },
        { name: 'Quick Hands', line: 'Faster swings, lighter hits', rows: [['Swing speed', '+20%'], ['Damage per hit', '−17%']] }] },
      { axis: 'Special', gate: 'Win at Pact 4 as Duelist · Blade', price: 600, opts: [
        { name: 'Rooted Spin', line: 'Spin where you stand', rows: [['Lunge', 'none'], ['Radius', '90 → 110']] },
        { name: 'Piercing Lunge', line: 'The lunge cuts through', rows: [['Lunge damage', '20 on its path'], ['Radius', '90 → 70']] }] },
      { axis: 'Armour or feet', gate: 'Win at Pact 6 as Duelist · Blade, or a Duelist feat', price: 1000, opts: [
        { name: 'Light Feet', line: 'Move while you swing, no armour', rows: [['Move while swinging', '×0.35 → ×0.65'], ['Swing armour', 'off']] },
        { name: 'Footwork Guard', line: 'Armour after a dash, not in a swing', rows: [['Armour ×0.6', '0.25 s after a dash'], ['Swing armour', 'off']] }] },
    ],
  };
  // tier states: 'locked' (gate not met), 'buy' (gate met, price unpaid), 'open' (paid; choice null / 0 / 1)
  const ST = { layout: 'B', states: ['open', 'buy', 'locked'], pick: [0, null, null], hide: false };
  const C = { gold: '#ffe08a', lock: '#c9a8ff', dim: COLORS.uiDim };

  function tierChip(t, T, i, x, y, w, h, small) {   // one choice (A or B) of a tier
    const o = T.opts[i], st = ST.states[t], on = st === 'open' && ST.pick[t] === i, can = st === 'open';
    roundRectPath(ctx, x, y, w, h, 10);
    ctx.fillStyle = on ? 'rgba(30,70,90,0.9)' : can ? 'rgba(24,18,44,0.95)' : 'rgba(18,13,34,0.7)'; ctx.fill();
    ctx.lineWidth = on ? 2.2 : 1.2; ctx.strokeStyle = on ? COLORS.cyan : can ? 'rgba(130,110,210,0.5)' : 'rgba(255,255,255,0.10)'; ctx.stroke();
    ctx.save(); if (!can) ctx.globalAlpha = 0.5;
    if (small) {
      fitText(o.name, x + 10, y + 16, w - 20, 13, '#ffffff', 'left', '800');
      fitText(o.line, x + 10, y + 33, w - 20, 11, COLORS.ui, 'left', '500');
    } else {
      titleText(o.name, x + 16, y + 28, 19, '#ffffff', 'left');
      fitText(o.line, x + 16, y + 49, w - 32, 13, '#9fe7ff', 'left', '700');
      o.rows.forEach(([k, v], j) => { fitText(k, x + 16, y + 71 + j * 18, w * 0.55, 12, COLORS.uiDim, 'left', '600'); fitText(v, x + w - 16, y + 71 + j * 18, w * 0.42, 12, '#ffffff', 'right', '800'); });
      if (on) text('CHOSEN', x + w - 16, y + 26, 11, COLORS.cyan, 'right', '800');
    }
    ctx.restore();
    if (can) UI.buttons.push({ x, y, w, h, onClick: () => { ST.pick[t] = ST.pick[t] === i ? null : i; } });
  }
  function tierHead(t, T, x, y, w, small) {   // the tier's axis (not in the narrow layout A), its state and the action
    const st = ST.states[t], n = ['I', 'II', 'III'][t];
    text(small ? `TIER ${n}` : `TIER ${n}  ·  ${T.axis.toUpperCase()}`, x, y, 11, st === 'locked' ? C.lock : COLORS.cyan, 'left', '800');
    const rw = small ? w - 60 : w * 0.6;
    if (st === 'locked') fitText(T.gate, x + w, y, rw, 11, C.lock, 'right', '700');
    else if (st === 'buy') fitText(`Open both for ${T.price} Embers`, x + w, y, rw, 11, C.gold, 'right', '800');
    else fitText(ST.pick[t] === null ? 'Pick one or none · switch any time' : 'Switch any time', x + w, y, rw, 11, C.dim, 'right', '600');
  }
  // --- layout A: inside the class panel, under the variant cards --------------------------------------------------------
  function drawA(w) {
    const x0 = 70, y0 = 84, W = 1140, H = 552;
    UI.buttons.length = 0;
    ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
    roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(14,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.45)'; ctx.stroke();
    titleText('DUELIST', x0 + 30, y0 + 44, 30, '#e9fdff', 'left');
    text('Blade  ·  a variant, and its talents under it', x0 + 30, y0 + 70, 13, COLORS.uiDim, 'left', '500');
    drawEmberPill(x0 + W - 30, y0 + 40, 2400, 'EMBERS');
    const cw = 352, gap = 18, cy = y0 + 92;
    ['Blade', 'Shade', 'Maul'].forEach((nm, s) => {
      const cx = x0 + 30 + s * (cw + gap), on = s === 0;
      roundRectPath(ctx, cx, cy, cw, 120, 12); ctx.fillStyle = on ? 'rgba(30,70,90,0.85)' : 'rgba(18,13,34,0.92)'; ctx.fill(); ctx.lineWidth = on ? 2.5 : 1.5; ctx.strokeStyle = on ? COLORS.cyan : 'rgba(130,110,210,0.45)'; ctx.stroke();
      text(['BASE', 'VARIANT II', 'VARIANT III'][s], cx + 18, cy + 22, 11, on ? COLORS.cyan : COLORS.uiDim, 'left', '800');
      titleText(nm, cx + 18, cy + 54, 22, '#ffffff', 'left');
      fitText(['Defence: armour while swinging', 'Defence: a decoy (vanish)', 'Defence: armour while winding'][s], cx + 18, cy + 78, cw - 36, 12, '#9fe7ff', 'left', '700');
      text(on ? 'EQUIPPED' : 'Equip', cx + cw / 2, cy + 104, 13, on ? COLORS.cyan : COLORS.ui, 'center', '800');
      const ty = cy + 132;
      if (s === 0) {
        TREE.blade.forEach((T, t) => {
          const ry = ty + t * 100;
          tierHead(t, T, cx, ry + 10, cw, true);
          if (ST.states[t] === 'buy') UI.button('ta' + t, cx + cw - 96, ry + 72, 96, 22, `Open · ${T.price}`, () => { ST.states[t] = 'open'; }, true);
          tierChip(t, T, 0, cx, ry + 22, cw / 2 - 4, 46, true); tierChip(t, T, 1, cx + cw / 2 + 4, ry + 22, cw / 2 - 4, 46, true);
        });
      } else {
        roundRectPath(ctx, cx, ty, cw, 290, 12); ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();
        fitText('Talents after this variant has been played (decision 015)', cx + cw / 2, ty + 145, cw - 40, 12, C.dim, 'center', '600');
      }
    });
  }
  // --- layout B: a panel for one variant ---------------------------------------------------------------------------------
  function drawB() {
    const x0 = 70, y0 = 84, W = 1140, H = 552;
    UI.buttons.length = 0;
    ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
    roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(14,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.45)'; ctx.stroke();
    titleText('BLADE  ·  TALENTS', x0 + 30, y0 + 44, 30, '#e9fdff', 'left');
    text('Duelist  ·  one pick per tier, or none; switch any time between runs. No stats, only trade-offs.', x0 + 30, y0 + 70, 13, COLORS.uiDim, 'left', '500');
    drawEmberPill(x0 + W - 30, y0 + 40, 2400, 'EMBERS');
    const rowY = y0 + 100, rh = 126, cw = 490, gx = x0 + 30;
    TREE.blade.forEach((T, t) => {
      const y = rowY + t * rh;
      tierHead(t, T, gx, y, W - 60);
      tierChip(t, T, 0, gx, y + 12, cw, rh - 24, false);
      tierChip(t, T, 1, gx + W - 60 - cw, y + 12, cw, rh - 24, false);
      const mx = gx + (W - 60) / 2, my = y + 12 + (rh - 24) / 2;
      if (ST.states[t] === 'buy') { text('Open both', mx, my - 22, 11, C.gold, 'center', '800'); UI.button('tb' + t, mx - 50, my - 14, 100, 30, `${T.price}`, () => { ST.states[t] = 'open'; }, true); }
      else text('or', mx, my + 4, 13, C.dim, 'center', '700');
    });
    UI.button('tback', x0 + W - 230, y0 + H - 58, 200, 42, 'Back', () => {}, true);
  }
  function scene() { HD.setManual(true); HD.Save.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; HD.goHub(); HD.G.classOpen = 'blade'; }
  drawClassPanel = function (w) { if (ST.layout === 'A') drawA(w); else drawB(); };   // replaced for the prototype only
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', top: '8px', zIndex: 20, display: 'flex', gap: '6px', alignItems: 'center', font: '600 13px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.9)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550' });
  const btn = (label, fn, on) => { const b = document.createElement('button'); b.textContent = label; Object.assign(b.style, { font: 'inherit', padding: '3px 8px', borderRadius: '6px', border: '1px solid #3a3550', background: on ? '#2b5f78' : '#1b1530', color: '#e9e4ff', cursor: 'pointer' }); b.onclick = () => { fn(); render(); }; return b; };
  function render() {
    bar.innerHTML = '';
    bar.append('Layout:', btn('A in panel', () => { ST.layout = 'A'; }, ST.layout === 'A'), btn('B own panel', () => { ST.layout = 'B'; }, ST.layout === 'B'));
    bar.append(' Tiers:', btn('open / buy / locked', () => { ST.states = ['open', 'buy', 'locked']; ST.pick = [0, null, null]; }, ST.states.join() === 'open,buy,locked'),
      btn('all open', () => { ST.states = ['open', 'open', 'open']; ST.pick = [0, 1, 0]; }, ST.states.join() === 'open,open,open'),
      btn('all locked', () => { ST.states = ['locked', 'locked', 'locked']; ST.pick = [null, null, null]; }, ST.states.join() === 'locked,locked,locked'));
    bar.append(' (H hides this bar)');
    if (window.HD && HD.renderOnce) HD.renderOnce();
  }
  document.addEventListener('keydown', e => { if (e.code === 'KeyH') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; });
  const start = () => { if (!window.HD || !HD.G || !Save.data) return setTimeout(start, 50); scene(); document.body.appendChild(bar); render(); setInterval(() => HD.renderOnce(), 100); };
  start();
})();
