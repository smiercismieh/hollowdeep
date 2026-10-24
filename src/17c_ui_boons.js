// --- boon icons, boon bar with tooltips --------------------------------------------
// fam = true (0.97.13, boon cards and the Codex): ring and glyph in the family colour, no rarity glow; rarity is
// shown by the card border. Without it (HUD bar, summary) the ring keeps the rarity colour and the glyph is white.
const tintRgb = (rgb, k) => rgb.split(',').map(v => Math.round(+v + (255 - v) * k)).join(',');
function drawBoonIcon(id, rarity, x, y, size, fam = false) {
  if (fam) return drawBoonIconFam(id, x, y, size);
  const b = BOON_BY_ID[id], famD = FAMILIES[b.fam], rc = CONFIG.boons.rarities[rarity].color, r = size / 2;
  ctx.save(); ctx.translate(x, y);
  if (rarity >= 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, r * 1.9, rarity === 3 ? '255,211,107' : '199,125,255', 0.45 + 0.15 * Math.sin(AT * 4)); ctx.restore(); }
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 1, 0, 0, r);
  g.addColorStop(0, famD.color); g.addColorStop(1, 'rgba(20,12,36,1)');
  circlePath(ctx, 0, 0, r); ctx.fillStyle = g; ctx.fill();
  if (b.fam2) {   // combo: the second family lights the right half
    const g2 = ctx.createRadialGradient(r * 0.3, -r * 0.4, 1, 0, 0, r);
    g2.addColorStop(0, FAMILIES[b.fam2].color); g2.addColorStop(1, 'rgba(20,12,36,1)');
    ctx.save(); ctx.beginPath(); ctx.rect(0, -r, r, 2 * r); ctx.clip(); circlePath(ctx, 0, 0, r); ctx.fillStyle = g2; ctx.fill(); ctx.restore();
  }
  ctx.lineWidth = Math.max(2, size * 0.07); ctx.strokeStyle = rc; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, size * 0.07); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  boonGlyph(b, r);
  ctx.restore();
}
function drawBoonIconFam(id, x, y, size) {
  const b = BOON_BY_ID[id], f1 = FAMILIES[b.fam], f2 = b.fam2 ? FAMILIES[b.fam2] : null, r = size / 2;
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(-r * 0.25, -r * 0.35, 1, 0, 0, r);
  g.addColorStop(0, `rgba(${f1.rgb},0.38)`); g.addColorStop(1, 'rgba(14,9,26,1)');
  circlePath(ctx, 0, 0, r); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = Math.max(2, size * 0.07);
  if (f2) {   // combo: each half of the ring in its family
    ctx.beginPath(); ctx.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); ctx.strokeStyle = f1.color; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.strokeStyle = f2.color; ctx.stroke();
  } else { circlePath(ctx, 0, 0, r); ctx.strokeStyle = f1.color; ctx.stroke(); }
  const gc = f2 ? '#fff3d6' : `rgb(${tintRgb(f1.rgb, 0.35)})`;
  ctx.strokeStyle = gc; ctx.fillStyle = gc; ctx.lineWidth = Math.max(1.5, size * 0.07); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  boonGlyph(b, r);
  ctx.restore();
}
function boonGlyph(b, r) {   // the slot glyph, in the current stroke / fill style
  const k = r * 0.55;
  ctx.beginPath();
  switch (b.slot) {
    case 'Attack': // sword
      ctx.moveTo(-k, k); ctx.lineTo(k, -k); ctx.moveTo(-k * 0.75, k * 0.15); ctx.lineTo(-k * 0.15, k * 0.75); ctx.stroke();
      break;
    case 'Special': // spiral burst
      for (let i = 0; i < 3; i++) { ctx.moveTo(Math.cos(i * TAU / 3) * k, Math.sin(i * TAU / 3) * k); ctx.arc(0, 0, k, i * TAU / 3, i * TAU / 3 + 1.4); }
      ctx.stroke(); circlePath(ctx, 0, 0, k * 0.25); ctx.fill();
      break;
    case 'Dash': // double chevron
      ctx.moveTo(-k, -k * 0.7); ctx.lineTo(-k * 0.2, 0); ctx.lineTo(-k, k * 0.7);
      ctx.moveTo(0, -k * 0.7); ctx.lineTo(k * 0.8, 0); ctx.lineTo(0, k * 0.7); ctx.stroke();
      break;
    case 'Combo': // 0.97.12: two interlocked chain links (the side-by-side rings read like a Venn diagram)
      chainGlyph(0, 0, k * 1.05);
      break;
    default: // passive: diamond with core
      ctx.moveTo(0, -k); ctx.lineTo(k, 0); ctx.lineTo(0, k); ctx.lineTo(-k, 0); ctx.closePath(); ctx.stroke();
      circlePath(ctx, 0, 0, k * 0.28); ctx.fill();
  }
}
// Two interlocked chain links on a 45° axis, centred on (x, y), about 2s across. Strokes with the current style.
function chainGlyph(x, y, s) {
  const lw = s * 0.62, lh = s * 0.3, off = s * 0.42;
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(x + d * off * 0.707, y - d * off * 0.707); ctx.rotate(-Math.PI / 4);
    roundRectPath(ctx, -lw, -lh, lw * 2, lh * 2, lh); ctx.stroke();
    ctx.restore();
  }
}
// 0.97.12 (Maciej): card corner badges. Top left: which input the boon changes (a mouse with its left / right button
// lit, the space bar for Dash; Passive has none). Top right: an upgrade (double chevron up) or a combo partner (chain).
// 0.97.58: the picture follows the binding (a mouse button, the space bar, or a keycap with the key's name).
function drawSlotGlyph(slot, x, y) {
  if (slot !== 'Attack' && slot !== 'Special' && slot !== 'Dash') return;
  roundRectPath(ctx, x - 19, y - 17, 38, 34, 9); ctx.fillStyle = 'rgba(8,6,18,0.85)'; ctx.fill();   // a dark chip, like the badge on the right
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(235,231,255,0.18)'; ctx.stroke();
  const code = binds(SLOT_ACT[slot])[0] || binds(SLOT_ACT[slot])[1];
  if (code === 'Mouse0' || code === 'Mouse2') {
    const w = 19, h = 27, y0 = y - h / 2, split = y0 + h * 0.44, left = code === 'Mouse0';
    mousePath(x, y0, w, h); ctx.fillStyle = '#0d0a1c'; ctx.fill();
    ctx.save(); mousePath(x, y0, w, h); ctx.clip();
    ctx.fillStyle = left ? 'rgba(95,243,255,0.95)' : 'rgba(255,179,71,0.95)';
    ctx.fillRect(left ? x - w / 2 : x + 0.75, y0, w / 2 - 0.75, split - y0);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(x, y0 + 1); ctx.lineTo(x, split); ctx.moveTo(x - w / 2, split); ctx.lineTo(x + w / 2, split);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(235,231,255,0.55)'; ctx.stroke();
    mousePath(x, y0, w, h); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(235,231,255,0.85)'; ctx.stroke();
  } else if (code === 'Space') {
    const w = 34, h = 13;   // 0.97.13 (Maciej): a wide, low key like a real space bar
    roundRectPath(ctx, x - w / 2, y - h / 2, w, h, 4); ctx.fillStyle = '#0d0a1c'; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(95,243,255,0.95)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 10, y - 1.5); ctx.lineTo(x - 10, y + 2); ctx.lineTo(x + 10, y + 2); ctx.lineTo(x + 10, y - 1.5);   // the ␣ space-bar sign
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.95)'; ctx.stroke();
  } else {   // any other key or button: a keycap with its name
    roundRectPath(ctx, x - 15, y - 10, 30, 20, 5); ctx.fillStyle = '#0d0a1c'; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(95,243,255,0.95)'; ctx.stroke();
    fitText(keyName(code), x, y + 1, 26, 11, '#ffffff', 'center', '800');
  }
}
function drawCornerBadge(kind, x, y, color) {
  circlePath(ctx, x, y, 17); ctx.fillStyle = 'rgba(8,6,18,0.85)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'up') {
    ctx.beginPath();
    for (const o of [-4.5, 4.5]) { ctx.moveTo(x - 7, y + o + 3.5); ctx.lineTo(x, y + o - 3.5); ctx.lineTo(x + 7, y + o + 3.5); }
    ctx.lineWidth = 2.6; ctx.stroke();
  } else { ctx.lineWidth = 2.2; chainGlyph(x, y, 11); }
}
function boonTooltip(id, rarity, mult, x, y, augs = []) {
  const b = BOON_BY_ID[id], R = CONFIG.boons.rarities[rarity];
  const w = 300;
  ctx.font = `500 13px ${FONT_UI}`;
  const lines = wrapLines(b.desc(mult), w - 24);
  const augLines = augs.filter(a => AUG_BY_ID[a]).map(a => wrapLines(AUG_BY_ID[a].name + ': ' + AUG_BY_ID[a].desc(), w - 36));   // 0.94 augments
  const augH = augLines.reduce((h, l) => h + l.length * 17 + 6, augLines.length ? 8 : 0);
  const h = 58 + lines.length * 17 + augH;
  const bx = clamp(x - w / 2, 10, 1270 - w), by = Math.max(70, y - h - 12);
  panel(bx, by, w, h, 10);
  text(b.name, bx + 12, by + 18, 15, '#ffffff', 'left', '700');
  text(b.fam2 ? `Combo · ${FAMILIES[b.fam].name} + ${FAMILIES[b.fam2].name}` : `${R.name} · ${FAMILIES[b.fam].name} · ${b.slot}`, bx + 12, by + 37, 11, R.color, 'left', '700');
  lines.forEach((l, i) => text(l, bx + 12, by + 58 + i * 17, 13, COLORS.ui, 'left', '500'));
  let yy = by + 58 + lines.length * 17 + 8;
  augLines.forEach(al => {
    drawDiamond(bx + 17, yy - 1, 3.5); ctx.fillStyle = FAMILIES[b.fam].color; ctx.fill();
    al.forEach((l, i) => text(l, bx + 26, yy + i * 17, 13, i === 0 ? '#ffe2c4' : COLORS.ui, 'left', '500'));
    yy += al.length * 17 + 6;
  });
}
// 0.94: small diamonds under a boon icon, one per augment it carries
function drawAugPips(b, x, y, size) {
  const n = (b.augs || []).length; if (!n) return;
  const col = FAMILIES[BOON_BY_ID[b.id].fam].color, step = 7, x0 = x - (n - 1) * step / 2, yy = y + size / 2 - 1;
  for (let i = 0; i < n; i++) {
    drawDiamond(x0 + i * step, yy, 3.4); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#120a22'; ctx.stroke();
  }
}
function wrapLines(str, maxW) {
  const words = str.replace(/(\d) (s|px|HP)\b/g, '$1\u00a0$2').split(' '), lines = []; let cur = '';   // 0.97.09: a number keeps its unit
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}
// Owned boons sorted for reading: the three slot boons first (Attack, Special, Dash; 0.97.08), then the rest by
// rarity (Epic first), family, slot and name.
const FAMILY_ORDER = ['ember', 'rime', 'volt', 'zephyr', 'general'];
const SLOT_ORDER = ['Attack', 'Special', 'Dash', 'Passive'];
function sortedBoons() {
  return G.boons.slice().sort((a, b) => {
    const A = BOON_BY_ID[a.id], B = BOON_BY_ID[b.id];
    const sa = CONFIG.boons.slots.indexOf(A.slot), sb = CONFIG.boons.slots.indexOf(B.slot);
    if (sa >= 0 || sb >= 0) return (sa < 0 ? 9 : sa) - (sb < 0 ? 9 : sb);
    return (b.rarity - a.rarity) || (FAMILY_ORDER.indexOf(A.fam) - FAMILY_ORDER.indexOf(B.fam)) ||
      (SLOT_ORDER.indexOf(A.slot) - SLOT_ORDER.indexOf(B.slot)) || A.name.localeCompare(B.name);
  });
}
// 0.90: the bar is anchored to the right, mirroring the HP box's left margin, and grows to the left;
// it shows as many icons as fit before the screen centre, the rest go behind the "+X" chip.
function drawBoonBar() {
  const list = sortedBoons().filter(b => !isSlotted(b.id)), n = list.length;   // 0.97.58: slot boons recolour their skill icon instead (17a)
  if (!n) { G.boonsExpanded = false; G.boonUi = { chip: null, panel: null }; return; }
  const size = 32, gap = 8, y = HUD_BOX.cy, pad = 14, labelW = 52, chipW = 44;
  const right = 1280 - (HUD_BOX.left || 72), avail = right - (HUD_BOX.mid + HUD_BOX.gap);
  const fitAll = Math.floor((avail - pad * 2 - labelW + gap) / (size + gap));
  const fitChip = Math.floor((avail - pad * 2 - labelW - chipW) / (size + gap));
  const shown = n <= fitAll ? n : Math.max(1, fitChip), extra = n - shown;
  const w = labelW + shown * size + (shown - 1) * gap + pad * 2 + (extra > 0 ? chipW + gap : 0), x0 = right - w;
  G.boonUi = { chip: null, panel: null };
  roundRectPath(ctx, x0, HUD_BOX.y, w, HUD_BOX.h, 12);
  ctx.fillStyle = 'rgba(10,7,20,0.6)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(130,110,210,0.3)'; ctx.stroke();
  text('BOONS', x0 + pad, y + 1, 11, COLORS.uiDim, 'left', '700');
  let hover = null;
  for (let i = 0; i < shown; i++) {
    const b = list[i], x = x0 + pad + labelW + size / 2 + i * (size + gap);
    drawBoonIcon(b.id, b.rarity, x, y, size); drawAugPips(b, x, y, size);
    if (dist(Input.mouseX, Input.mouseY, x, y) < size / 2 + 2) hover = { b, x, y: HUD_BOX.y - 10 };
  }
  if (extra > 0) {   // "+X" chip: click to see every boon
    const cx = x0 + pad + labelW + shown * (size + gap), cw = chipW, ch = 30, cy = y - ch / 2;
    const over = Input.mouseX >= cx && Input.mouseX <= cx + cw && Input.mouseY >= cy && Input.mouseY <= cy + ch;
    UI.buttons.push({ x: cx, y: cy, w: cw, h: ch, onClick: () => { G.boonsExpanded = !G.boonsExpanded; } });
    G.boonUi.chip = { x: cx, y: cy, w: cw, h: ch };
    roundRectPath(ctx, cx, cy, cw, ch, 15);
    ctx.fillStyle = G.boonsExpanded ? 'rgba(95,243,255,0.25)' : over ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.07)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = G.boonsExpanded || over ? COLORS.cyan : 'rgba(255,255,255,0.3)'; ctx.stroke();
    text(G.boonsExpanded ? '×' : '+' + extra, cx + cw / 2, y + 1, 14, '#ffffff', 'center', '800');
  } else G.boonsExpanded = false;
  if (G.boonsExpanded) {   // full list in a panel above the bar, same sort order
    const per = 8, rows = Math.ceil(n / per), pw = pad * 2 + per * size + (per - 1) * gap, ph = 34 + rows * (size + gap) + 6;
    const px = right - pw, py = HUD_BOX.y - 10 - ph;   // right-aligned with the bar
    G.boonUi.panel = { x: px, y: py, w: pw, h: ph };
    roundRectPath(ctx, px, py, pw, ph, 12);
    ctx.fillStyle = 'rgba(12,8,24,0.95)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(95,243,255,0.4)'; ctx.stroke();
    text(`PASSIVES & COMBOS · ${n}`, px + pad, py + 18, 11, COLORS.cyan, 'left', '800');
    text('rarity › family', px + pw - pad, py + 18, 10, COLORS.uiDim, 'right', '600');
    list.forEach((b, i) => {
      const x = px + pad + size / 2 + (i % per) * (size + gap), yy = py + 34 + size / 2 + Math.floor(i / per) * (size + gap);
      drawBoonIcon(b.id, b.rarity, x, yy, size); drawAugPips(b, x, yy, size);
      if (dist(Input.mouseX, Input.mouseY, x, yy) < size / 2 + 2) hover = { b, x, y: py - 8 };
    });
  }
  if (hover) boonTooltip(hover.b.id, hover.b.rarity, hover.b.mult, hover.x, hover.y, hover.b.augs);
}

// --- boon pick screen ----------------------------------------------------------------

// Upgrade cards show "Now:" with only the sentences that change (0.94: the shared tail no longer gets cut off).
function changedPart(now, next) {
  const split = t => t.split(/(?<=\.)\s+/).map(x => x.trim()).filter(Boolean);
  const nx = new Set(split(next)), diff = split(now).filter(x => !nx.has(x));
  return diff.length ? diff.join(' ') : now;
}
// Slot replacement (0.97.08): the boon it pushes out (with its augments) in the flavour's place.
const slotLabel = slot => (SLOT_ACT[slot] && slot !== 'Dash' ? `${slot} (${bindName(SLOT_ACT[slot])})` : slot);   // 0.97.58: the bound key (0.97.08-0.97.57: fixed LMB / RMB)
// --- 0.97.13 card text: neutral colours; numbers and key terms in bold white, the rest in a soft grey ---------------
const CARD_INK = '#e9e4ff', CARD_SUB = '#c9c2e6', CARD_BODY = '#b9b2d8';
function drawTypePill(label, x, y, W, edge) {   // AUGMENT / UPGRADE / COMBO: one neutral pill, outlined in the card's edge colour
  ctx.font = `900 12px ${FONT_UI}`;
  const tw = ctx.measureText(label).width, rw = tw + 34 + 20, rx = x + W / 2 - rw / 2, ry = y - 13;   // 0.97.19: room for the '?'
  roundRectPath(ctx, rx, ry, rw, 24, 12); ctx.fillStyle = '#1b1430'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = edge; ctx.stroke();
  text(label, x + W / 2 - 10, ry + 12.5, 12, CARD_INK, 'center', '900');
  helpIcon(label, rx + rw - 17, ry + 12);
}
// 0.97.19 (Maciej): a '?' on each card type (AUGMENT / UPGRADE / COMBO pills, the REPLACES band) explains it on hover.
// Its own click area comes first in UI.buttons, so clicking it never picks the card.
const CARD_HELP = {
  AUGMENT: ['Augment', 'Changes how a boon you own works. It takes no slot and has no rarity of its own; one boon can carry several.'],
  UPGRADE: ['Upgrade', 'Raises a boon you own one rarity step. Its augments stay. Common to Rare is common; Rare to Epic is rare.'],
  COMBO: ['Combo', 'Joins two boons you own from different families. It takes no slot and stays even if one of the two is swapped out later.'],
  REPLACES: ['Swap', 'Attack, Special and Dash hold one boon each. This card pushes out the boon shown behind it (click its band to see that card). The higher rarity of the two stays, and the new boon gets as many augments of its own as the old one had.'],
};
let helpHover = null;
function helpIcon(key, cx, cy) {
  const r = 8, over = dist(Input.mouseX, Input.mouseY, cx, cy) <= r + 3;
  UI.buttons.unshift({ x: cx - r - 3, y: cy - r - 3, w: 2 * r + 6, h: 2 * r + 6, onClick: () => {} });
  circlePath(ctx, cx, cy, r); ctx.fillStyle = over ? 'rgba(255,226,176,0.95)' : 'rgba(255,255,255,0.14)'; ctx.fill();
  ctx.lineWidth = 1.2; ctx.strokeStyle = over ? '#ffe2b0' : 'rgba(255,255,255,0.45)'; ctx.stroke();
  text('?', cx, cy + 0.5, 11, over ? '#120a22' : '#ffffff', 'center', '900');
  if (over) helpHover = { key, x: cx, y: cy };
}
function drawHelpTip() {
  const hh = helpHover; if (!hh || !CARD_HELP[hh.key]) return;
  const [title, body] = CARD_HELP[hh.key], w = 320;
  ctx.font = `500 13px ${FONT_UI}`;
  const lines = wrapLines(body, w - 24), h = 40 + lines.length * 17 + 6;
  const bx = clamp(hh.x - w / 2, 50, 1230 - w), by = hh.y - h - 14 >= 70 ? hh.y - h - 14 : hh.y + 16;
  panel(bx, by, w, h, 10); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,214,140,0.5)'; ctx.stroke();
  text(title, bx + 12, by + 18, 14, '#ffe2b0', 'left', '700');
  lines.forEach((l, i) => text(l, bx + 12, by + 40 + i * 17, 13, COLORS.ui, 'left', '500'));
}
// 0.97.19: the first REPLACES pick asks once (click or 1 / 2 / 3); the bot and players with tips off pick straight away
function choosePick(i) {
  const o = G.boonOffer; if (!o || !o.cards[i]) return;
  if (o.confirm !== undefined && o.confirm !== null) { if (o.confirm === i) pickBoon(i); return; }
  if (o.cards[i].replaces && tipOn('swap')) { o.confirm = i; markTip('swap'); return; }
  pickBoon(i);
}
function drawSwapConfirm(o) {
  const c = o.cards[o.confirm], old = c && G.boons.find(b => b.id === c.replaces); if (!old) { o.confirm = null; return; }
  UI.buttons.length = 0;   // modal over the offer
  ctx.fillStyle = 'rgba(4,2,10,0.7)'; ctx.fillRect(0, 0, 1280, 720);
  const x = 330, y = 196, w = 620, h = 270, nb = BOON_BY_ID[c.id], ob = BOON_BY_ID[old.id], RN = CONFIG.boons.rarities;
  roundRectPath(ctx, x, y, w, h, 16); ctx.fillStyle = 'rgba(20,14,38,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,166,92,0.75)'; ctx.stroke();
  titleText(TIPS.swap.title, 640, y + 38, 24, '#ffe2b0', 'center');
  const k = (c.carry || []).length;
  const lines = [
    `${slotLabel(nb.slot)} holds one boon. Taking ${nb.name} removes your ${ob.name} (${RN[old.rarity].name}).`,
    `${nb.name} comes in at ${RN[c.rarity].name}: the higher rarity of the two stays.`,
    k ? `It brings ${k} augment${k > 1 ? 's' : ''} of its own (${c.carry.map(a => AUG_BY_ID[a].name).join(', ')}); ${ob.name}'s go with it.` : `${ob.name} has no augments, so nothing else changes.`,
    'This note shows once. Later swaps pick straight away.'];
  lines.forEach((l, i) => fitText(l, 640, y + 82 + i * 26, w - 48, 14, i === 3 ? COLORS.uiDim : COLORS.ui, 'center', '500'));
  UI.button('swapBack', 420, y + h - 70, 200, 46, 'Back', () => { o.confirm = null; });
  UI.button('swapOk', 660, y + h - 70, 200, 46, 'Swap', () => pickBoon(o.confirm), true);
}
const KEY_PHRASES = ['chain lightning', 'crit chance', 'crit damage', 'attack speed', 'move speed', 'max HP', 'dash charge', 'dash strike', 'frost nova', 'fire trail'];
const KEY_WORD = /^(burns?|burning|slow|slows|slowed|specials?|attacks?|dash|dashes|dashing|crits?|critical|heals?|healing|cooldown|untouchable|invulnerability|knockback|ignites?)$/i;
function richTokens(str) {
  let s = str.replace(/(\d%?) (s|m|px|HP)\b/g, '$1\u00a0$2');
  for (const ph of KEY_PHRASES) s = s.replace(new RegExp(ph, 'gi'), m => m.replace(/ /g, '\u00a0'));
  return s.split(' ').map(w => {
    const bare = w.replace(/[^A-Za-z\u00a0]/g, ''), low = bare.replace(/\u00a0/g, ' ').toLowerCase();
    return { w, em: /\d/.test(w) || KEY_PHRASES.includes(low) || KEY_WORD.test(bare) };
  });
}
function richWrap(str, maxW, size) {
  const fR = `500 ${size}px ${FONT_UI}`, fB = `700 ${size}px ${FONT_UI}`, lines = [];
  ctx.font = fR; const sp = ctx.measureText(' ').width;
  let cur = [], cw = 0;
  for (const t of richTokens(str)) {
    ctx.font = t.em ? fB : fR; t.width = ctx.measureText(t.w).width; t.font = ctx.font;
    const add = (cur.length ? sp : 0) + t.width;
    if (cur.length && cw + add > maxW) { lines.push({ toks: cur, w: cw }); cur = [t]; cw = t.width; } else { cur.push(t); cw += add; }
  }
  if (cur.length) lines.push({ toks: cur, w: cw });
  lines.sp = sp;
  return lines;
}
function drawRich(lines, cx, y, lh) {
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  lines.forEach((ln, j) => {
    let x = cx - ln.w / 2;
    for (const t of ln.toks) { ctx.font = t.font; ctx.fillStyle = t.em ? '#ffffff' : CARD_BODY; ctx.fillText(t.w, x, y + j * lh); x += t.width + lines.sp; }
  });
}
// 0.97.11 (Maciej: the REPLACES pill read like the AUGMENT one): a REPLACES card is a stack. The owned boon's card
// sits behind it, tilted, its top edge showing the boon it pushes out (icon, name, rarity) on an orange band;
// the new card lifts off it on hover. No pill, so no other card looks like this.
// 0.97.55 (Maciej): a click on the band brings that card to the front (peek); the offered card then sits behind, its band
// naming it, and a click on either turns back.
function drawReplaceBack(c, x, y, W, H, peek = false) {
  const old = G.boons.find(b => b.id === c.replaces); if (!old) return;
  const bk = peek ? c : old, ob = BOON_BY_ID[bk.id], of = FAMILIES[ob.fam], R = CONFIG.boons.rarities[bk.rarity];
  const over = Input.mouseX >= x + 10 && Input.mouseX <= x + W - 10 && Input.mouseY >= y - 36 && Input.mouseY < y;
  ctx.save();
  ctx.translate(x + W / 2, y + H / 2); ctx.rotate(-0.035); ctx.translate(-(x + W / 2), -(y + H / 2));
  const bx = x + 10, by = y - 30, bw = W - 20;
  roundRectPath(ctx, bx, by, bw, H, 12);
  const g = ctx.createLinearGradient(0, by, 0, by + 40);
  g.addColorStop(0, `rgba(${of.rgb},0.35)`); g.addColorStop(1, 'rgba(16,11,30,0.97)');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = R.color; ctx.stroke();
  roundRectPath(ctx, bx + 6, by + 5, bw - 12, 22, 7); ctx.fillStyle = peek ? (over ? 'rgba(200,236,255,1)' : 'rgba(143,216,255,0.92)') : over ? 'rgba(255,196,130,1)' : 'rgba(255,166,92,0.92)'; ctx.fill();
  drawBoonIcon(bk.id, bk.rarity, bx + 20, by + 16, 18);
  fitText(`${peek ? 'OFFERED' : 'REPLACES'}  ${ob.name} · ${R.name}`, bx + 34, by + 16.5, bw - 72, 12, '#120a22', 'left', '900');
  ctx.restore();
  // 0.97.19: '?' at the band's right end, placed with the same tilt (drawn untilted so its hover spot matches)
  const cx0 = x + W / 2, cy0 = y + H / 2, px = bx + bw - 20 - cx0, py = by + 16 - cy0, a = -0.035;
  helpIcon('REPLACES', cx0 + px * Math.cos(a) - py * Math.sin(a), cy0 + px * Math.sin(a) + py * Math.cos(a));
}
function drawReplaceNote(c, x, y, W, H) {
  const old = G.boons.find(b => b.id === c.replaces); if (!old) return;
  const R = CONFIG.boons.rarities[old.rarity], n = (old.augs || []).length;
  fitText(`Replaces ${BOON_BY_ID[old.id].name} (${R.name})`, x + W / 2, y + H - 40, W - 36, 13, CARD_INK, 'center', '700');
  const k = (c.carry || []).length;   // 0.97.16: the new boon gets as many augments of its own
  if (k) drawSubLine([{ t: 'Keeps ' + k + ' augment' + (k > 1 ? 's' : '') + ': ', w: '500' }, { t: c.carry.map(id => AUG_BY_ID[id].name).join(', '), c: '#ffffff', w: '700' }], x + W / 2, y + H - 22, W - 36, 12, COLORS.uiDim);
  else fitText(n ? `Its ${n} augment${n > 1 ? 's go' : ' goes'} with it` : `One ${BOON_BY_ID[old.id].slot} boon at a time`, x + W / 2, y + H - 22, W - 36, 12, COLORS.uiDim, 'center', '500');
}
// A boon that completes a combo pair says so quietly: which owned boon it pairs with, and that the
// combo can show up in LATER offers (0.82: the old gold pill read as if the combo came with the card).
function drawComboPairHint(id, x, y, W, H) {
  const un = comboUnlocks(id); if (!un.length) return;
  const owned = new Set(G.boons.map(b => b.id)), cb = un[0];
  const partner = cb.combo.filter(list => !list.includes(id)).flat().find(o => owned.has(o));
  const cy = y + H - 44;
  ctx.save(); ctx.lineWidth = 1.6; ctx.strokeStyle = CARD_SUB; chainGlyph(x + 34, cy, 7); ctx.restore();   // 0.97.13: neutral, the chain like the badge
  fitText(`Pairs with your ${partner ? BOON_BY_ID[partner].name : 'boon'}`, x + 50, cy + 0.5, W - 72, 12, CARD_INK, 'left', '700');
  const more = un.length > 1 ? ` (+${un.length - 1} more)` : '';
  fitText(`${cb.name}${more} can appear in later offers`, x + 50, cy + 16, W - 72, 11, COLORS.uiDim, 'left', '500');
}

// One centred line in several colours / weights (parts: { t, c?, w? }); shrinks like fitText when it is too wide.
function drawSubLine(parts, cx, y, maxW, size, color) {
  let sz = size, ws;
  const measure = () => parts.map(p => { ctx.font = `${p.w || '600'} ${sz}px ${FONT_UI}`; return ctx.measureText(p.t).width; });
  while ((ws = measure()).reduce((a, b) => a + b, 0) > maxW && sz > 10) sz -= 0.5;
  let x = cx - ws.reduce((a, b) => a + b, 0) / 2;
  parts.forEach((p, i) => { text(p.t, x, y, sz, p.c || color, 'left', p.w || '600'); x += ws[i]; });
}

// 0.97.55: one card face. own = an owned boon shown in full (the card behind a REPLACES card, Maciej asked to see it)
function drawCardFace(c, x, y, W, H, hv, own = null) {
  const b = BOON_BY_ID[c.id], fam = FAMILIES[b.fam], R = CONFIG.boons.rarities[c.rarity], A = c.aug ? AUG_BY_ID[c.aug] : null;
  // 0.97.13 (Maciej: too many colours): the border alone shows the quality (thick, a soft glow in its colour, a drop
  // shadow for depth); the icon shows the family; everything else on the card is neutral.
  const ownR = A ? CONFIG.boons.rarities[(G.boons.find(o => o.id === c.id) || { rarity: 0 }).rarity] : null;
  const edge = A ? ownR.color : R.color;   // an augment wears the quality of the boon it changes (family yellow read like combo gold)
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  roundRectPath(ctx, x, y, W, H, 14); ctx.fillStyle = '#120c22'; ctx.fill(); ctx.restore();
  roundRectPath(ctx, x, y, W, H, 14);
  const g = ctx.createLinearGradient(0, y, 0, y + H);
  g.addColorStop(0, '#2a2142'); g.addColorStop(0.32, '#161029'); g.addColorStop(1, '#0f0a1c');
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.shadowColor = edge; ctx.shadowBlur = (c.rarity >= 1 || A ? 14 : 6) + 10 * hv;
  roundRectPath(ctx, x + 1.5, y + 1.5, W - 3, H - 3, 13); ctx.lineWidth = 4 + hv; ctx.strokeStyle = edge; ctx.stroke(); ctx.restore();
  if (!b.combo) drawSlotGlyph(b.slot, x + 30, y + 30);   // 0.97.12: the input the boon belongs to (keys 1/2/3 still pick)
  if (own) { /* the owned boon: no badge */ }
  else if (c.upgrade !== undefined) drawCornerBadge('up', x + W - 30, y + 30, CARD_INK);
  else if (!A && c.rarity !== 3 && comboUnlocks(c.id).length) drawCornerBadge('chain', x + W - 30, y + 30, CARD_INK);
  drawBoonIcon(c.id, c.rarity, x + W / 2, y + 74, 76, true);
  if (A) drawAugPips({ id: c.id, augs: [...(G.boons.find(o => o.id === c.id) || {}).augs || [], A.id] }, x + W / 2, y + 74, 76);
  else if (own) drawAugPips(own, x + W / 2, y + 74, 76);   // 0.97.55: the augments it has now
  else if (c.carry) drawAugPips({ id: c.id, augs: c.carry }, x + W / 2, y + 74, 76);   // 0.97.16: carried by the swap
  fitText(A ? A.name : b.name, x + W / 2, y + 138, W - 30, 22, '#ffffff', 'center', '700', FONT_TITLE);
  const up = !own && c.upgrade !== undefined, R0 = up ? CONFIG.boons.rarities[c.upgrade] : null;
  // 0.97.15 (Maciej): the quality is named again under the title, in its own colour (= the border's colour)
  const famSlot = `${fam.name} · ${slotLabel(b.slot)}`, rq = r => ({ t: r.name, c: r.color, w: '700' });
  const sub = A ? [{ t: `Changes your ${b.name}` }] : up ? [rq(R0), { t: ' → ' }, rq(R)]
    : own ? [{ t: 'Yours: ', c: '#ffffff', w: '700' }, rq(R), { t: ' · ' + famSlot }]   // 0.97.55: the owned boon, as it works now
    : b.fam2 ? [{ t: `${fam.name} + ${FAMILIES[b.fam2].name} · ` }, rq(R)] : [rq(R), { t: ' · ' + famSlot }];
  drawSubLine(sub, x + W / 2, y + 166, W - 30, 13, CARD_SUB);
  if (A) drawSubLine([rq(ownR), { t: ' · ' + famSlot }], x + W / 2, y + 184, W - 30, 12, COLORS.uiDim);
  else if (up) fitText(famSlot, x + W / 2, y + 184, W - 30, 12, COLORS.uiDim, 'center', '600');
  drawRich(richWrap(A ? A.desc() : b.desc(c.mult), W - 44, 15), x + W / 2, y + (A || up ? 214 : 202), 21, 15);
  if (A) {
    ctx.font = `italic 500 13px ${FONT_TITLE}`;
    wrapLines(A.flavor, W - 50).forEach((l, j) => text(l, x + W / 2, y + H - 34 + j * 17, 13, COLORS.uiDim, 'center', 'italic 500', FONT_TITLE));
  } else if (up) {   // what you have now, instead of the flavour line
    ctx.font = `500 12px ${FONT_UI}`;
    wrapLines('Now: ' + changedPart(b.desc(R0.mult), b.desc(c.mult)), W - 50).slice(0, 2).forEach((l, j) => text(l, x + W / 2, y + H - 40 + j * 16, 12, COLORS.uiDim, 'center', '500'));
  } else if (own) drawOwnedNote(own, x, y, W, H);
  else if (c.replaces) drawReplaceNote(c, x, y, W, H);   // 0.97.08: the slot's boon it pushes out
  else if (c.rarity === 3 || !comboUnlocks(c.id).length) {   // the combo-pair hint takes the flavour's place
    ctx.font = `italic 500 13px ${FONT_TITLE}`;
    wrapLines(b.flavor, W - 50).forEach((l, j) => text(l, x + W / 2, y + H - 34 + j * 17, 13, COLORS.uiDim, 'center', 'italic 500', FONT_TITLE));
  }
  if (own) { /* no pill: the band behind names the offered card */ }
  else if (A) drawTypePill('AUGMENT', x, y, W, edge);
  else if (c.rarity === 3) drawTypePill('COMBO', x, y, W, edge);
  else if (up) drawTypePill('UPGRADE', x, y, W, edge);
  else if (!c.replaces && !own) drawComboPairHint(c.id, x, y, W, H);   // 0.97.12: a REPLACES card uses that space for what it replaces (they overlapped)
}
function drawOwnedNote(own, x, y, W, H) {   // 0.97.55: what the owned boon carries, and the way back
  const n = (own.augs || []).length;
  if (n) drawSubLine([{ t: 'Augments: ', w: '500' }, { t: own.augs.map(id => AUG_BY_ID[id].name).join(', '), c: '#ffffff', w: '700' }], x + W / 2, y + H - 40, W - 36, 12, COLORS.uiDim);
  else fitText('No augments', x + W / 2, y + H - 40, W - 36, 12, COLORS.uiDim, 'center', '500');
  fitText('Click to go back to the offer', x + W / 2, y + H - 22, W - 36, 12, CARD_SUB, 'center', '600');
}
function drawBoonPick() {
  const o = G.boonOffer; if (!o) return;
  helpHover = null;
  ctx.fillStyle = 'rgba(6,4,14,0.8)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.save(); ctx.shadowColor = 'rgba(255,214,110,0.5)'; ctx.shadowBlur = 18;
  text('Choose a Boon', 640, 92, 38, '#fff3d0', 'center', '700', FONT_TITLE);   // 0.97.11: a bit higher, room for the card behind a REPLACES card
  ctx.restore();
  text('It lasts until this run ends.', 640, 124, 14, COLORS.uiDim, 'center', 'italic 500', FONT_TITLE);
  const W = 300, H = 340, gap = 30, x0 = 640 - (W * 3 + gap * 2) / 2, y0 = 166;   // all on the floor (72-636)
  o.cards.forEach((c, i) => {
    const appear = clamp((o.t - i * 0.07) / 0.35, 0, 1);
    const x = x0 + i * (W + gap);
    const over = Input.mouseX >= x && Input.mouseX <= x + W && Input.mouseY >= y0 && Input.mouseY <= y0 + H;
    const hv = UI.hover['card' + i] = lerp(UI.hover['card' + i] || 0, over ? 1 : 0, 0.25);
    const y = y0 + (1 - easeOutBack(appear)) * 60 - hv * 8;
    UI.buttons.push({ x, y: y0, w: W, h: H, onClick: () => o.banishing ? banishCard(i) : o.peek === c ? (o.peek = null) : choosePick(i) });   // 0.97.55: a click on the owned boon's card turns back
    if (c.replaces && !o.banishing) UI.buttons.push({ x: x + 10, y: y0 - 36, w: W - 20, h: 36, onClick: () => { o.peek = o.peek === c ? null : c; } });   // 0.97.55: the card behind
    ctx.save(); ctx.globalAlpha = appear * (o.banishing && !canBanish(c) ? 0.35 : 1);   // 0.97.29 Exile: only fresh boons can go
    if (c.replaces) drawReplaceBack(c, x, y0 + (1 - easeOutBack(appear)) * 60, W, H, o.peek === c && !o.banishing);   // 0.97.11: the old boon's card sticks out behind
    const peek = !!c.replaces && o.peek === c && !o.banishing, old = peek ? G.boons.find(q => q.id === c.replaces) : null;   // 0.97.55: the owned boon in front
    if (old) drawCardFace({ id: old.id, rarity: old.rarity, mult: old.mult }, x, y, W, H, hv, old);
    else drawCardFace(c, x, y, W, H, hv);
    if (o.banishing && canBanish(c)) {   // 0.97.29 Exile: the card you would banish
      roundRectPath(ctx, x + 2, y + 2, W - 4, H - 4, 14); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,120,170,' + (0.5 + over * 0.5) + ')'; ctx.stroke();
      roundRectPath(ctx, x + W / 2 - 60, y - 12, 120, 24, 8); ctx.fillStyle = 'rgba(60,14,36,0.97)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,120,170,0.8)'; ctx.stroke();
      text('BANISH', x + W / 2, y + 1, 12, '#ffb0d0', 'center', '800');
    }
    ctx.restore();
  });
  const canReroll = G.rerolls > 0, exile = (G.banishMax || 0) > 0;   // 0.97.29: three buttons when Exile is owned
  const bx = exile ? [300, 540, 780] : [420, 0, 660];
  if (canReroll) UI.button('reroll', bx[0], 524, 200, 40, `Reroll (${G.rerolls})`, rerollBoons);
  else { roundRectPath(ctx, bx[0], 524, 200, 40, 10); ctx.fillStyle = 'rgba(30,24,50,0.6)'; ctx.fill(); text('No rerolls left', bx[0] + 100, 545, 15, COLORS.uiDim, 'center', '600'); }
  if (exile) {
    if (G.banishes > 0) UI.button('banish', bx[1], 524, 200, 40, o.banishing ? 'Cancel banish' : `Banish (${G.banishes})`, () => { o.banishing = !o.banishing; Sfx.play('ui'); });
    else { roundRectPath(ctx, bx[1], 524, 200, 40, 10); ctx.fillStyle = 'rgba(30,24,50,0.6)'; ctx.fill(); text('No banishes left', bx[1] + 100, 545, 15, COLORS.uiDim, 'center', '600'); }
  }
  UI.button('skipBoon', bx[2], 524, 200, 40, `Skip (+${CONFIG.boons.skipEmbers} Embers)`, skipBoons);   // 0.97.10
  text(canReroll ? `${G.rerolls} reroll${G.rerolls === 1 ? '' : 's'} left for this run · free, they do not refill until the next run`
    : 'Rerolls refill at the start of each run (Fortune adds more)', 640, 582, 12, COLORS.uiDim, 'center', '600');
  text(o.banishing ? 'Click a new boon to banish it from this run  ·  B or Esc to cancel' : exile ? '1 / 2 / 3 to choose  ·  R to reroll  ·  B to banish  ·  X to skip' : '1 / 2 / 3 to choose  ·  R to reroll  ·  X to skip', 640, 604, 12, o.banishing ? '#ffb0d0' : COLORS.uiDim, 'center', '500');
  drawBoonBar();   // owned boons stay readable (and hoverable) above the dim overlay
  if (o.confirm !== undefined && o.confirm !== null) drawSwapConfirm(o);
  else drawHelpTip();
}

