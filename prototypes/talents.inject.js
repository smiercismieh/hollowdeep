// Prototype (HD-045, decision 015), round 5 (no Back button, class name centred over the left column, price-button verb options); round 4 (class name back on the left, a big variant medallion at the root, more room in the closed tabs). Round 3: Maciej 2026-10-25: C (one screen per class) wins; class name centred, no line under it;
// the selected variant's text formatted like the boon cards (decision 013), not a wall of text; the tree should look like a tree, with
// more room between its parts; the locked / unpaid tier reads better. Built on the real game, so the screen is 1:1:
//   python prototypes/game-proto.py prototypes/talents.inject.js <out.html>
// Left: the variants as an accordion (the selected one open: headline + Attack / Special / Defence, its Equip / unlock). Right: the tree,
// a spine from the variant down through one fork per tier; the fork node carries the tier's state (open, price to pay, condition).
// Icons: the game's obsidian frame (17j obsidianIcon) with a carved glyph that sketches the rule; "ghost" draws the base shape dashed behind it.
// Only the base Blade is drawn; Shade and Maul get placeholders. Toolbar: ghost, tier states; H hides it. Numbers: decision 015, all guessed.
(() => {
  const BLADE = [
    { axis: 'Attack shape', gate: 'Any win', price: 300, opts: [
      { id: 'longEdge', name: 'Long Edge', line: 'Longer reach, narrower swing', nums: ['Reach **88 → 102**', 'Arc **130° → 90°**'] },
      { id: 'quickHands', name: 'Quick Hands', line: 'Faster swings, lighter hits', nums: ['Swings **+20%** faster', 'Damage **−17%**'] }] },
    { axis: 'Special', gate: 'Win at Pact 4', price: 600, opts: [
      { id: 'rootedSpin', name: 'Rooted Spin', line: 'Spin where you stand', nums: ['No lunge', 'Radius **90 → 110**'] },
      { id: 'piercingLunge', name: 'Piercing Lunge', line: 'The lunge cuts through', nums: ['Lunge hits **20** on its path', 'Radius **90 → 70**'] }] },
    { axis: 'Armour or feet', gate: 'Pact 6 win or a feat', price: 1000, opts: [
      { id: 'lightFeet', name: 'Light Feet', line: 'Move while you swing, no armour', nums: ['Move while swinging **×0.35 → ×0.65**'] },
      { id: 'footworkGuard', name: 'Footwork Guard', line: 'Armour after a dash, not in a swing', nums: ['[Armour|armour] **0.25 s** after a dash'] }] },
  ];
  const placeholderTree = () => BLADE.map((T, t) => ({ axis: T.axis, gate: T.gate, price: T.price, ph: true,
    opts: [0, 1].map(i => ({ id: null, name: `Talent ${['I', 'II', 'III'][t]}${'AB'[i]}`, line: 'After a playtest of this variant', nums: [] })) }));
  // the variant texts in the card format of decision 013: a headline, then labelled rows; [word|kw] = keyword (prototype keywords added below)
  const VTEXT = {
    1: { head: 'Wide sweeps, [armour|armour] while you swing', rows: [
      ['Attack', '3-hit combo with a wide arc; the 3rd hit lunges and knocks back'],
      ['Special', 'Lunge to the cursor, then a spinning burst'],
      ['Defence', 'Take **40%** less damage while swinging']] },
    2: { head: 'Strike from behind, then [vanish|vanish]', rows: [
      ['Attack', 'Two fast daggers; **×1.5** damage from behind a foe'],
      ['Special', '[Vanish|vanish]: nearby foes chase your decoy. The first swing out is a [crit|crit]'],
      ['Defence', 'No swing armour; shots, blasts and ground marks still hit you']] },
    3: { head: 'Wind up, then [stagger|stagger] them', rows: [
      ['Attack', 'Tap: a quick jab. Hold: a slam that [staggers|stagger]; at full wind it lands by itself'],
      ['Special', 'Three ground bursts in a line'],
      ['Defence', 'Take **half** damage while winding']] },
  };
  Object.assign(CARD_KW, { armour: '214,222,240', vanish: '190,140,255', stagger: '255,176,120' });   // would need CARD_GLOSS lines when built
  const VERBS = ['Unlock', 'Learn', 'Awaken'];   // Maciej picked Unlock
  const ST = { verb: 0, ghost: true, sel: 1, states: ['open', 'buy', 'locked'], pick: [0, null, null] };
  const C = { gold: '#ffe08a', lock: '#c9a8ff', dim: COLORS.uiDim, rgb: '95,243,255', ph: '150,140,190', lockRgb: '190,150,255', goldRgb: '255,224,138' };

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
      if (ph) { ctx.font = `800 17px ${FONT_UI}`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.name.replace('Talent ', ''), 0, 1); }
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

  // a medallion for a variant without art yet (Shade, Maul): its initial in a dashed ring
  function variantArt(V, x, y, s, sel) {
    if (!V) return drawWeaponArt('blade', x, y, s, sel);
    ctx.save(); ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * s); g.addColorStop(0, `rgba(${C.ph},${sel ? 0.24 : 0.12})`); g.addColorStop(1, `rgba(${C.ph},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34 * s, 0, 7); ctx.fill();
    ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${C.ph},0.5)`; ctx.beginPath(); ctx.arc(0, 0, 24 * s, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    titleText(V.name[0], 0, 9 * s, 26 * s, `rgb(${C.ph})`, 'center'); ctx.restore();
  }
  const slotV = s => s === 1 ? null : variantInSlot('blade', s);
  const vname = s => slotV(s) ? slotV(s).name : 'Blade';
  const vstate = s => s === 1 ? 'equipped' : s === 2 ? 'owned' : 'locked';   // fixed for the prototype: Blade on, Shade bought, Maul locked
  const treeOf = s => s === 1 ? BLADE : placeholderTree();
  const tst = (s, t) => s === 1 ? ST.states[t] : 'locked';

  // ---- left: the variants as an accordion ------------------------------------------------------------------------------------------------
  const LX = 100, LW = 290;
  function tabLabel(s) { return `${s === 1 ? 'BASE' : `VARIANT ${s === 2 ? 'II' : 'III'}`}  ·  ${vstate(s).toUpperCase()}`; }
  function openTab(s, y, measure) {   // the selected variant: name, headline, Attack / Special / Defence, its action; returns the height
    const T = VTEXT[s], w = LW - 32, x = LX + 16;
    const hl = cardWrap(cardSegs(T.head, 15, '#f1edff', 600, 700), w);
    let yy = y + 78 + hl.length * 19 + 6;
    const rows = T.rows.map(([label, txt]) => { const L = cardWrap(cardSegs(txt, 13, COLORS.ui, 500, 700), w); const r = { label, L, y: yy }; yy += 15 + L.length * 17 + 7; return r; });
    const h = yy - y + (vstate(s) === 'locked' ? 62 : 44);
    if (measure) return h;
    roundRectPath(ctx, LX, y, LW, h, 12); ctx.fillStyle = 'rgba(30,70,90,0.55)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COLORS.cyan; ctx.stroke();
    text(tabLabel(s), x, y + 20, 10, COLORS.cyan, 'left', '800');
    titleText(vname(s), x, y + 50, 26, '#ffffff', 'left');
    // no medallion here: the big one sits at the root of the tree
    cardDraw(hl, x, y + 78, 19, 'left');
    rows.forEach(r => { text(r.label.toUpperCase(), x, r.y, 10, '#7fd8e8', 'left', '800'); cardDraw(r.L, x, r.y + 16, 17, 'left'); });
    const by = y + h - 44;
    if (vstate(s) === 'equipped') text('EQUIPPED', LX + LW / 2, by + 18, 14, COLORS.cyan, 'center', '800');
    else if (vstate(s) === 'owned') UI.button('veq', x, by, w, 34, 'Equip', () => {}, true);
    else { fitText('Win at Pact 3 as Duelist', LX + LW / 2, by + 8, w, 13, C.lock, 'center', '800'); fitText('then 1000 Embers unlock it', LX + LW / 2, by + 28, w, 12, 'rgba(201,168,255,0.75)', 'center', '600'); }
    return h;
  }
  function closedTab(s, y) {
    const h = 58, x = LX + 16;
    roundRectPath(ctx, LX, y, LW, h, 12); ctx.fillStyle = 'rgba(18,13,34,0.92)'; ctx.fill(); ctx.lineWidth = 1.5;
    ctx.strokeStyle = vstate(s) === 'locked' ? 'rgba(190,140,255,0.4)' : 'rgba(130,110,210,0.45)'; ctx.stroke();
    ctx.save(); if (vstate(s) === 'locked') ctx.globalAlpha = 0.6;
    text(tabLabel(s), x, y + 19, 10, vstate(s) === 'locked' ? C.lock : COLORS.uiDim, 'left', '800');
    titleText(vname(s), x, y + 40, 19, '#ffffff', 'left');
    variantArt(slotV(s), LX + LW - 34, y + 29, 0.46, false);
    ctx.restore();
    UI.buttons.push({ x: LX, y, w: LW, h, onClick: () => { ST.sel = s; } });
    return h;
  }
  function drawVariants() {
    let y = 160;
    for (let s = 1; s <= 3; s++) y += (s === ST.sel ? openTab(s, y) : closedTab(s, y)) + 8;
  }

  // ---- right: the tree --------------------------------------------------------------------------------------------------------------------
  const SX = 800, AX = 420, BX = 875, CW = 305, CH = 96, ROW0 = 296, PITCH = 132;
  const tierCol = st => st === 'open' ? C.rgb : st === 'buy' ? C.goldRgb : C.lockRgb;
  function line(x0, y0, x1, y1, rgb, a, w, dash) { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); }
  function fork(s, t, T, cy) {   // the tier's node on the spine: numeral, state, and below it the price or the condition
    const st = tst(s, t), rgb = tierCol(st);
    ctx.save(); ctx.translate(SX, cy); ctx.rotate(Math.PI / 4);
    roundRectPath(ctx, -14, -14, 28, 28, 5); ctx.fillStyle = '#0b0918'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${rgb},${st === 'locked' ? 0.7 : 0.95})`; ctx.stroke();
    ctx.restore();
    if (st === 'locked') {   // a small padlock
      ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(SX - 6, cy - 2, 12, 9);
      ctx.strokeStyle = `rgb(${rgb})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(SX, cy - 3, 4, Math.PI, 0); ctx.stroke();
    } else text(['I', 'II', 'III'][t], SX, cy + 1, 13, `rgb(${rgb})`, 'center', '800');
    const lab = `${['I', 'II', 'III'][t]}  ·  ${T.axis.toUpperCase()}`;
    ctx.font = `800 10px ${FONT_UI}`; const lw = ctx.measureText(lab).width + 12;
    ctx.fillStyle = 'rgb(14,12,30)'; ctx.fillRect(SX - lw / 2, cy - 40, lw, 15);
    text(lab, SX, cy - 32, 10, `rgba(${rgb},0.95)`, 'center', '800');
    if (st === 'buy') {   // "Unlock 🔥300": the verb, the ember icon of the Ember pill, the price (no word "Embers", no dot)
      const by = cy + 24, verb = VERBS[ST.verb], num = String(T.price);
      ctx.font = `700 15px ${FONT_UI}`; const vw = ctx.measureText(verb).width, nw = ctx.measureText(num).width, tw = vw + 5 + 14 + 3 + nw, bw = Math.round(tw + 20);
      UI.button('tb' + s + t, SX - bw / 2, by, bw, 28, '', () => { ST.states[t] = 'open'; }, true);   // sized to its text: room on both sides
      let x = SX - tw / 2; text(verb, x, by + 15, 15, '#ffffff', 'left', '700'); x += vw + 5;
      drawRewardIcon('ember', x + 7, by + 14, 7); x += 17; text(num, x, by + 15, 15, '#ffc56b', 'left', '700');
    }
    else if (st === 'locked') { ctx.fillStyle = 'rgb(14,12,30)'; ctx.fillRect(SX - 60, cy + 22, 120, 30); fitText(T.gate, SX, cy + 32, 118, 11, C.lock, 'center', '700'); fitText(`then ${T.price} Embers`, SX, cy + 46, 118, 10, 'rgba(201,168,255,0.7)', 'center', '600'); }
  }
  // the numbers: one line joined by " · " when it fits, else one part per line; a bold value never breaks
  function numLines(parts, w) {
    const nb = parts.map(p => p.replace(/\*\*(.+?)\*\*/g, (m, v) => `**${v.replace(/ /g, '\u00a0')}**`));
    const one = cardWrap(cardSegs(nb.join('  ·  '), 12, COLORS.uiDim, 600, 800), w);
    if (one.length === 1) return one;
    return nb.flatMap(p => cardWrap(cardSegs(p, 12, COLORS.uiDim, 600, 800), w)).slice(0, 2);
  }
  function card(s, t, o, i, cy) {   // A on the left (icon at the spine side), B on the right; the text runs away from the spine
    const st = tst(s, t), open = st === 'open' && !!o.id, on = open && ST.pick[t] === i, left = i === 0, buy = st === 'buy';
    const x = left ? AX : BX, y = cy - CH / 2, isz = 62, ix = left ? x + CW - 14 - isz : x + 14;
    roundRectPath(ctx, x, y, CW, CH, 12);
    ctx.fillStyle = on ? 'rgba(30,70,90,0.9)' : open ? 'rgba(24,18,44,0.95)' : 'rgba(18,13,34,0.6)'; ctx.fill();
    ctx.lineWidth = on ? 2.4 : 1.2; ctx.strokeStyle = on ? COLORS.cyan : open ? 'rgba(130,110,210,0.5)' : buy ? 'rgba(255,224,138,0.35)' : 'rgba(255,255,255,0.08)'; ctx.stroke();
    talentIcon(o, ix, cy - isz / 2, isz, !open && !buy);
    const tx = left ? ix - 14 : ix + isz + 14, tw = left ? tx - x - 14 : x + CW - 14 - tx, al = left ? 'right' : 'left';
    ctx.save(); if (!open) ctx.globalAlpha = buy ? 0.85 : 0.55;
    titleText(o.name, tx, cy - 20, 18, o.id ? '#ffffff' : COLORS.uiDim, al);
    fitText(o.line, tx, cy + 1, tw, 13, o.id ? '#9fe7ff' : COLORS.uiDim, al, '700');
    if (o.nums.length) cardDraw(numLines(o.nums, tw), tx, cy + 21, 16, al);
    ctx.restore();
    if (open) UI.buttons.push({ x, y, w: CW, h: CH, onClick: () => { ST.pick[t] = ST.pick[t] === i ? null : i; } });
  }
  function drawTree() {
    const s = ST.sel, T3 = treeOf(s);
    text('TALENTS', AX, 176, 11, COLORS.cyan, 'left', '800');
    fitText('one per tier, or none  ·  switch any time', AX + 66, 176, 270, 11, C.dim, 'left', '600');
    fitText(s === 1 ? 'Runs 41  ·  Wins 9  ·  Best: Pact 2 in 24:10' : 'Runs 0  ·  Wins 0  ·  No win yet', BX + CW, 176, 300, 11, s === 1 ? C.gold : C.dim, 'right', '700');
    const rootY = 186;
    // spine first, under everything
    let prevY = rootY + 40;
    T3.forEach((T, t) => {
      const cy = ROW0 + t * PITCH, st = tst(s, t), rgb = tierCol(st);
      line(SX, prevY, SX, cy - 15, rgb, st === 'open' ? 0.7 : 0.45, st === 'open' ? 2.5 : 1.6, st === 'open' ? null : [5, 5]);
      prevY = cy + 15;
      [0, 1].forEach(i => {   // branches to the two cards
        const on = st === 'open' && ST.pick[t] === i, x1 = i === 0 ? AX + CW : BX, x0 = i === 0 ? SX - 15 : SX + 15;
        if (on) { ctx.save(); ctx.shadowColor = COLORS.cyan; ctx.shadowBlur = 10; line(x0, cy, x1, cy, C.rgb, 1, 3); ctx.restore(); }
        else line(x0, cy, x1, cy, rgb, st === 'open' ? 0.35 : 0.4, 1.4, st === 'open' ? null : [4, 4]);
      });
    });
    variantArt(slotV(s), SX, rootY, 1.2, true);
    T3.forEach((T, t) => { const cy = ROW0 + t * PITCH; card(s, t, T.opts[0], 0, cy); card(s, t, T.opts[1], 1, cy); fork(s, t, T, cy); });
  }

  // ---- the panel ---------------------------------------------------------------------------------------------------------------------------
  drawClassPanel = function () {   // replaced for the prototype only
    const x0 = 70, y0 = 84, W = 1140, H = 552;
    UI.buttons.length = 0;
    ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
    roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(14,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.45)'; ctx.stroke();
    titleText('DUELIST', LX + LW / 2, 132, 32, '#e9fdff', 'center');   // centred on the left column
    drawEmberPill(x0 + W - 30, y0 + 40, 2400, 'EMBERS');
    text('Esc or a click outside closes', 640, 648, 11, 'rgba(160,150,200,0.55)', 'center', '600');   // no Back button (Maciej): Esc or the backdrop
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(405, 166); ctx.lineTo(405, 616); ctx.stroke();
    drawVariants(); drawTree();
    const close = () => { HD.G.classOpen = null; };   // a click on the backdrop closes the panel (pushed last: the panel's own buttons win)
    UI.buttons.push({ x: 0, y: 0, w: 1280, h: y0, onClick: close }, { x: 0, y: y0 + H, w: 1280, h: 720 - y0 - H, onClick: close },
      { x: 0, y: y0, w: x0, h: H, onClick: close }, { x: x0 + W, y: y0, w: 1280 - x0 - W, h: H, onClick: close });
  };

  // ---- toolbar ---------------------------------------------------------------------------------------------------------------------------
  function scene() { HD.setManual(true); HD.Save.reset(); HD.Save.data.embers = 2400; HD.goHub(); HD.G.classOpen = 'blade'; }
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', top: '8px', zIndex: 20, display: 'flex', gap: '6px', alignItems: 'center', font: '600 13px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.9)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550' });
  ['mousedown', 'pointerdown', 'mouseup', 'click'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation()));   // toolbar clicks never reach the game
  const btn = (label, fn, on) => { const b = document.createElement('button'); b.textContent = label; Object.assign(b.style, { font: 'inherit', padding: '3px 8px', borderRadius: '6px', border: '1px solid #3a3550', background: on ? '#2b5f78' : '#1b1530', color: '#e9e4ff', cursor: 'pointer' }); b.onclick = () => { fn(); render(); }; return b; };
  function render() {
    bar.innerHTML = '';
    bar.append('Base ghost:', btn('on', () => { ST.ghost = true; }, ST.ghost), btn('off', () => { ST.ghost = false; }, !ST.ghost));
    bar.append(' Blade tiers:', btn('open / buy / locked', () => { ST.states = ['open', 'buy', 'locked']; ST.pick = [0, null, null]; }, ST.states.join() === 'open,buy,locked'),
      btn('all open', () => { ST.states = ['open', 'open', 'open']; ST.pick = [0, 1, 0]; }, ST.states.join() === 'open,open,open'),
      btn('none open', () => { ST.states = ['buy', 'locked', 'locked']; ST.pick = [null, null, null]; }, ST.states.join() === 'buy,locked,locked'));
    bar.append(' Price button:', ...VERBS.map((v, i) => btn(v, () => { ST.verb = i; }, ST.verb === i)));
    bar.append(' (H hides)');
    if (window.HD && HD.renderOnce) HD.renderOnce();
  }
  document.addEventListener('keydown', e => { if (e.code === 'KeyH') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; });
  const start = () => { if (!window.HD || !HD.G || !Save.data) return setTimeout(start, 50); scene(); document.body.appendChild(bar); render(); setInterval(() => HD.renderOnce(), 100); /* closed: the real hub; its Duelist card opens the panel again */ };
  start();
})();
