// --- 0.97.30 the Forge (13b): Shard icon, the anvil in the Threshold, the trade screen ------------------------------
function drawShardIcon(x, y, s, a = 1) {   // a pale blue crystal shard
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.62, -s * 0.15); ctx.lineTo(s * 0.25, s); ctx.lineTo(-s * 0.4, s * 0.55); ctx.lineTo(-s * 0.6, -s * 0.3); ctx.closePath();
  ctx.fillStyle = '#9fd4ff'; ctx.fill(); ctx.lineWidth = Math.max(1.2, s * 0.16); ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(-s * 0.05, s * 0.2); ctx.lineTo(s * 0.25, s); ctx.moveTo(-s * 0.05, s * 0.2); ctx.lineTo(-s * 0.6, -s * 0.3);
  ctx.lineWidth = Math.max(0.8, s * 0.08); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
  ctx.restore();
}
// The anvil: a stone block with an iron anvil on top; the floor ring lights while you can open it (static shapes, cheap)
function drawForgeObj() {
  const f = G.forge; if (!f) return;
  const x = f.x, y = f.y, DL = look().door, h = clamp(f.hold / CONFIG.forge.openHold, 0, 1), open = f.armed;
  ctx.save();
  const gy = y + 6, rx = 50, ry = 26;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath(); ctx.ellipse(x, gy, rx, ry, 0, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(150,200,255,${open ? 0.3 + 0.12 * Math.sin(AT * 3) : 0.12})`; ctx.stroke();
  if (h > 0) { ctx.beginPath(); ctx.ellipse(x, gy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + TAU * h); ctx.lineWidth = 5; ctx.strokeStyle = '#9fd4ff'; ctx.stroke(); }
  ctx.restore();
  const yb = y - 10;
  ctx.beginPath(); ctx.ellipse(x + 3, yb + 4, 36, 13, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();
  // stone block (front face + top)
  const bw = 30, bh = 20, top = yb - bh;
  ctx.beginPath(); ctx.rect(x - bw, top, bw * 2, bh); ctx.fillStyle = DL.stones[1]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - bw, top); ctx.lineTo(x - bw + 8, top - 8); ctx.lineTo(x + bw + 8, top - 8); ctx.lineTo(x + bw, top); ctx.closePath(); ctx.fillStyle = DL.stones[2]; ctx.fill(); ctx.stroke();
  // anvil: horn to the left, body, face
  const ay = top - 8;
  ctx.beginPath();
  ctx.moveTo(x - 14, ay); ctx.lineTo(x + 14, ay); ctx.lineTo(x + 10, ay - 8); ctx.lineTo(x + 24, ay - 12); ctx.lineTo(x + 24, ay - 20);
  ctx.lineTo(x - 18, ay - 20); ctx.quadraticCurveTo(x - 34, ay - 19, x - 40, ay - 14); ctx.quadraticCurveTo(x - 28, ay - 12, x - 12, ay - 10); ctx.closePath();
  ctx.fillStyle = '#3b4252'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 17, ay - 19); ctx.lineTo(x + 23, ay - 19); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(200,220,255,0.55)'; ctx.stroke();
  // a few shards on the face
  drawShardIcon(x - 4, ay - 25, 5); drawShardIcon(x + 8, ay - 24, 4);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x + 2, ay - 24, 30, '150,200,255', 0.25 + 0.08 * Math.sin(AT * 2.5)); ctx.restore();
  text('THE FORGE', x, y - 80, 12, '#9fd4ff', 'center', '800');
  const left = f.wares ? f.wares.filter(w => !w.bought).length : 1;   // 0.97.40: the stock is rolled on the first opening
  text(left ? `Stand here to trade · ${G.shards || 0} Shards` : 'Sold out', x, y + 48, 12, COLORS.ui, 'center', '700');
  ctx.restore();
}
function drawForgeScreen() {
  const f = G.forge; if (!f) return;
  f.t = (f.t || 0) + 1 / 60;
  ctx.fillStyle = 'rgba(6,4,14,0.82)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.save(); ctx.shadowColor = 'rgba(150,200,255,0.5)'; ctx.shadowBlur = 18;
  titleText('The Forge', 640, 98, 40, '#e6f3ff', 'center');
  ctx.restore();
  text('Shards are earned in chambers (none in the last biome) and lost when the run ends.', 640, 132, 14, COLORS.uiDim, 'center', 'italic 500', FONT_TITLE);
  drawShardIcon(608, 168, 11); text(String(G.shards || 0), 624, 169, 22, '#cfe8ff', 'left', '800');
  const n = f.wares.length, W = 236, H = 300, gap = 22, x0 = 640 - (W * n + gap * (n - 1)) / 2, y0 = 196;   // 0.97.40: taller cards (augment / temper text)
  f.wares.forEach((w, i) => {
    const x = x0 + i * (W + gap), D = FORGE_WARES[w.kind], valid = forgeWareValid(w), afford = (G.shards || 0) >= w.price;
    const can = !w.bought && valid && afford;
    roundRectPath(ctx, x, y0, W, H, 14); ctx.fillStyle = 'rgba(18,14,34,0.96)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = w.bought ? 'rgba(255,255,255,0.12)' : can ? 'rgba(150,200,255,0.75)' : 'rgba(130,110,210,0.35)'; ctx.stroke();
    ctx.save(); if (w.bought) ctx.globalAlpha = 0.4;
    const own = w.target && G.boons.find(b => b.id === w.target);
    if (own) drawBoonIcon(w.target, own.rarity, x + W / 2, y0 + 54, 56, true);   // 0.97.40 (#101): the boon it changes
    else { const ic = { boon: 'boon', mend: 'heal', whet: 'maxhp' }[w.kind]; if (ic) drawRewardIcon(ic, x + W / 2, y0 + 54, 26); else drawUpgradeIcon('fortune', x + W / 2, y0 + 54, 24, '255,225,77'); }
    if (w.kind === 'temper') text('▲', x + W / 2 + 34, y0 + 30, 16, '#5fb4ff', 'center', '800');
    if (w.kind === 'augment') text('+', x + W / 2 + 34, y0 + 30, 20, '#ffd36b', 'center', '800');
    titleText(D.name, x + W / 2, y0 + 104, 22, '#ffffff', 'center');
    drawForgeWareText(w, x, y0, W, H);
    ctx.restore();
    const bx = x + 24, by = y0 + H - 46, bw = W - 48, bh = 34;
    if (w.bought) text('SOLD', x + W / 2, by + bh / 2, 14, COLORS.uiDim, 'center', '800');
    else if (!valid) text(w.kind === 'mend' ? 'Already at full HP' : 'No longer fits', x + W / 2, by + bh / 2, 13, COLORS.uiDim, 'center', '700');
    else {
      if (can) UI.buttons.push({ x: bx, y: by, w: bw, h: bh, onClick: () => buyWare(i) });
      const over = can && Input.mouseX >= bx && Input.mouseX <= bx + bw && Input.mouseY >= by && Input.mouseY <= by + bh;
      roundRectPath(ctx, bx, by, bw, bh, 8); ctx.fillStyle = can ? (over ? 'rgba(150,200,255,0.28)' : 'rgba(150,200,255,0.14)') : 'rgba(255,255,255,0.04)'; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = can ? 'rgba(170,215,255,0.85)' : 'rgba(255,255,255,0.15)'; ctx.stroke();
      ctx.save(); ctx.globalAlpha = can ? 1 : 0.5;
      drawShardIcon(x + W / 2 - 30, by + bh / 2, 8);
      text(`Buy  ${w.price}`, x + W / 2 - 16, by + bh / 2 + 1, 15, can ? '#e0f0ff' : COLORS.uiDim, 'left', '800');
      ctx.restore();
    }
    text(String(i + 1), x + 16, y0 + 18, 12, COLORS.uiDim, 'left', '800');
  });
  UI.button('forgeLeave', 540, 520, 200, 44, 'Leave', closeForge, true);
  text(`1–${n} to buy  ·  Esc to leave  ·  each ware once`, 640, 588, 12, COLORS.uiDim, 'center', '500');
}
// 0.97.40 (#101, Michał): an augment shows what it does (and its flavour), a temper the boon's Rare numbers and what it has now,
// like the cards of a boon pick; the other wares keep their one-line description.
function forgeWareText(w) {
  const D = FORGE_WARES[w.kind], b = w.target && BOON_BY_ID[w.target];
  if (w.kind === 'augment' && b && AUG_BY_ID[w.aug]) { const A = AUG_BY_ID[w.aug]; return { sub: `${b.name} + ${A.name}`, body: A.desc(), foot: A.flavor, italic: true }; }
  if (w.kind === 'temper' && b) {
    const R = CONFIG.boons.rarities;
    return { sub: `${b.name}: Common → Rare`, body: b.desc(R[1].mult), foot: 'Now: ' + changedPart(b.desc(R[0].mult), b.desc(R[1].mult)) };
  }
  return { sub: null, body: D.desc(w), foot: null };
}
function drawForgeWareText(w, x, y0, W, H) {
  const t = forgeWareText(w), cx = x + W / 2;
  let y = y0 + 128;
  if (t.sub) { fitText(t.sub, cx, y, W - 24, 13, CARD_SUB, 'center', '700'); y += 24; }
  const all = richWrap(t.body, W - 30, 14), lines = all.slice(0, t.foot ? 4 : 6); lines.sp = all.sp;   // slice drops the space width
  drawRich(lines, cx, y, 18);
  if (t.foot) {
    ctx.font = `${t.italic ? 'italic ' : ''}500 12px ${t.italic ? FONT_TITLE : FONT_UI}`;
    wrapLines(t.foot, W - 34).slice(0, 2).forEach((l, j) => text(l, cx, y0 + H - 78 + j * 15, 12, COLORS.uiDim, 'center', (t.italic ? 'italic ' : '') + '500', t.italic ? FONT_TITLE : FONT_UI));
  }
}
