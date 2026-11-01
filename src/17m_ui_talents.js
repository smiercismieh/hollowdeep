// =====================================================================================
// §17m CLASS PANEL + TALENT TREE (0.97.74, decision 015 / 017, HD-045; the approved prototype prototypes/talents.inject.js, round 5)
// =====================================================================================
// One screen per class. Left: its variants as an accordion (the open one in the card format of decision 013: headline + Attack / Special /
// Defence, then Equip or its unlock). Right: the selected variant's tree, a spine from its medallion through one fork per tier; the fork
// carries the tier's state (open, price to pay, or the condition). A and B cards on either side; a click picks or clears (none).
// Esc or a click outside the panel closes it (03_input / the backdrop buttons). Talent icons: the base Blade's six glyphs (prototype);
// every other talent shows its tier and letter until its own icon is drawn (a separate topic, decision 017).
const VTEXT = {
  blade: { head: 'Wide sweeps, [armour|armour] while you swing', rows: [['Attack', '3-hit combo with a wide arc; the 3rd hit lunges and knocks back'], ['Special', 'Lunge to the cursor, then a spinning burst'], ['Defence', 'Take **40%** less damage while swinging']] },
  rogue: { head: 'Strike from behind, then [vanish|vanish]', rows: [['Attack', 'Two fast daggers; **×1.5** damage from behind a foe'], ['Special', '[Vanish|vanish]: nearby foes chase your decoy. Striking out of it: **1.5 s** of [crits|crit]'], ['Defence', 'No swing armour; shots, blasts and ground marks still hit you']] },
  maul: { head: 'Wind up, then [stagger|stagger] them', rows: [['Attack', 'Tap: a quick jab. Hold: a slam that [staggers|stagger]; at full wind it lands by itself'], ['Special', 'Three ground bursts in a line'], ['Defence', 'Take **half** damage while winding']] },
  bow: { head: 'Tap fast, or draw a piercing shot', rows: [['Attack', 'Tap: quick arrows. A full draw: **×2**, pierces every foe'], ['Special', 'A fan of three arrows'], ['Defence', 'Distance']] },
  volley: { head: 'Arrows stay; call them back', rows: [['Attack', 'Quick arrows, no draw; they stay where they land (up to **6**)'], ['Special', 'Call every planted arrow back through foes'], ['Defence', 'Distance']] },
  rain: { head: 'Shoot, and call rain ahead', rows: [['Attack', 'As the Bow: tap, or a full draw that pierces'], ['Special', 'Arrows rain on a spot after a moment'], ['Defence', 'Distance and area']] },
  staff: { head: 'Bolts build Charge, the rune spends it', rows: [['Attack', 'Bursts of bolts; each hit builds Charge'], ['Special', 'A rune at the cursor erupts; more Charge, bigger'], ['Defence', 'Distance and area']] },
  glyphs: { head: 'Set traps, then herd foes in', rows: [['Attack', 'Bursts of bolts that build Charge'], ['Special', 'Trap runes (up to **3**) erupt when a foe steps in'], ['Defence', 'Distance and traps']] },
  summoner: { head: 'Charge calls a demon', rows: [['Attack', 'Bursts of bolts that build Charge'], ['Special', 'Spend all Charge: a demon whose blows are your Special'], ['Defence', 'Nearby foes go for the demon; each blow shortens its time']] },
};
Object.assign(CARD_KW, { armour: '214,222,240', vanish: '190,140,255', stagger: '255,176,120', pin: '255,214,110' });
Object.assign(CARD_GLOSS, {
  armour: ['Armour', 'Damage you take is multiplied while it lasts (×0.6 takes 40% less). Armour from different rules multiplies.'],
  vanish: ['Vanish', 'Shade’s Special: smoke, a decoy that nearby foes go for, and a shadow you move in. Taking damage ends it.'],
  stagger: ['Stagger', 'A staggered foe reels and its wind-up starts over; then it shrugs off staggers for a while. Bosses are never staggered.'],
  pin: ['Pin', 'A pinned foe cannot walk; its attacks (lunges, leaps, charges) still move it. Bosses cannot be pinned.'],
});
const TUI = { w: null, sel: 1 };
const TC = { gold: '#ffe08a', lock: '#c9a8ff', rgb: '95,243,255', ph: '150,140,190', lockRgb: '190,150,255', goldRgb: '255,224,138' };

// ---- talent glyphs (the base Blade's six from the prototype; a 44-unit box centred on 0,0) ---------------------------------------------
const TR = Math.PI / 180;
function tRing(r0, r1, a0, a1) { ctx.beginPath(); ctx.arc(0, 0, r1, a0, a1); ctx.arc(0, 0, r0, a1, a0, true); ctx.closePath(); }
function tHero(x, y, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
function tShield(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - 9 * s); ctx.lineTo(x + 7.5 * s, y - 6 * s); ctx.quadraticCurveTo(x + 7 * s, y + 5 * s, x, y + 10 * s); ctx.quadraticCurveTo(x - 7 * s, y + 5 * s, x - 7.5 * s, y - 6 * s); ctx.closePath(); }
const TALENT_ICON = {
  longEdge(col) { ctx.save(); ctx.translate(0, 12); ctx.fillStyle = col; tRing(15, 25, -90 * TR - 45 * TR, -90 * TR + 45 * TR); ctx.fill(); tHero(0, 0, col); ctx.restore(); },
  quickHands(col) {
    ctx.fillStyle = col;
    [[-8, -4], [0, 4], [8, 12]].forEach(([dx, dy]) => { ctx.save(); ctx.translate(dx, dy); ctx.rotate(-0.5); ctx.beginPath(); ctx.ellipse(0, 0, 10, 3.2, 0, Math.PI, 2 * Math.PI); ctx.ellipse(0, -0.5, 9, 1.6, 0, 2 * Math.PI, Math.PI, true); ctx.fill(); ctx.restore(); });
    ctx.fillRect(-17, 15, 6, 1.8); ctx.fillRect(-19, 19, 8, 1.8);
  },
  rootedSpin(col) { ctx.fillStyle = col; for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3; tRing(14, 20, a, a + 1.6); ctx.fill(); } ctx.fillRect(-5, 3, 3.5, 6); ctx.fillRect(1.5, 3, 3.5, 6); tHero(0, -1, col); },
  piercingLunge(col) {
    ctx.save(); ctx.translate(0, 2); ctx.fillStyle = col; ctx.fillRect(-1.3, -12, 2.6, 28);
    ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(0, -18); ctx.lineTo(5, -10); ctx.closePath(); ctx.fill();
    [[-6, 8], [6, 1], [-6, -6]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); ctx.fillRect(x < 0 ? x + 2 : -1, y - 0.8, 4, 1.6); });
    tRing(5, 7.5, 0, 2 * Math.PI); ctx.save(); ctx.translate(0, -14); tRing(5, 7.5, 0, 2 * Math.PI); ctx.fill(); ctx.restore(); ctx.restore();
  },
  lightFeet(col) {
    ctx.fillStyle = col;
    [[-6, 9, -0.2], [5, 1, 0.2], [-4, -9, -0.2]].forEach(([x, y, a]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 5.2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 7.2, 2.4, 2.2, 0, 0, 7); ctx.fill(); ctx.restore(); });
    ctx.fillRect(10, -6, 8, 1.8); ctx.fillRect(12, -1, 7, 1.8); ctx.fillRect(10, 4, 8, 1.8);
  },
  footworkGuard(col) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-19, -6); ctx.lineTo(-12, 1); ctx.lineTo(-19, 8); ctx.lineTo(-15, 8); ctx.lineTo(-8, 1); ctx.lineTo(-15, -6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(-4, 1); ctx.lineTo(-11, 8); ctx.lineTo(-7, 8); ctx.lineTo(0, 1); ctx.lineTo(-7, -6); ctx.closePath(); ctx.fill();
    tShield(10, 0, 1.15); ctx.fill();
  },
};
function talentIcon(id, t, i, x, y, s, dim) {
  obsidianIcon(x, y, s, TC.rgb, false, col => {
    ctx.save(); ctx.scale(s / 52, s / 52);
    if (TALENT_ICON[id]) TALENT_ICON[id](col);
    else { ctx.font = `800 17px ${FONT_UI}`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${['I', 'II', 'III'][t]}${'AB'[i]}`, 0, 1); }
    ctx.restore();
  }, dim);
}
function variantMedal(w, V, x, y, s, sel) {   // the base weapon's art; a variant without art yet: its initial in a dashed ring
  if (!V) return drawWeaponArt(w, x, y, s, sel);
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * s); g.addColorStop(0, `rgba(${TC.ph},${sel ? 0.24 : 0.12})`); g.addColorStop(1, `rgba(${TC.ph},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34 * s, 0, 7); ctx.fill();
  ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${TC.ph},0.5)`; ctx.beginPath(); ctx.arc(0, 0, 24 * s, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  titleText(V.name[0], 0, 9 * s, 26 * s, `rgb(${TC.ph})`, 'center'); ctx.restore();
}

// ---- left: the variants ----------------------------------------------------------------------------------------------------------------
const TLX = 100, TLW = 290;
function slotVar(w, s) { return s === 1 ? null : variantInSlot(w, s); }
function slotState(w, s) {   // 'equipped' | 'owned' | 'buy' | 'locked' | 'none'
  const V = slotVar(w, s); if (s > 1 && !V) return 'none';
  const cur = chosenVariant(w);
  if (V ? cur === V.id : !cur) return 'equipped';
  if (s === 1 || variantOpen(V.id)) return 'owned';
  return variantEligible(V.id) && !TRIAL_ON ? 'buy' : 'locked';
}
const slotName = (w, s) => slotVar(w, s) ? slotVar(w, s).name : WEAPON_NAMES[w];
function tabLabel(w, s) { const st = slotState(w, s); return `${s === 1 ? 'BASE' : `VARIANT ${s === 2 ? 'II' : 'III'}`}  ·  ${st === 'buy' ? 'LOCKED' : st.toUpperCase()}`; }
function openTab(w, s, y) {
  const V = slotVar(w, s), key = talKey(w, V && V.id), T = VTEXT[key], st = slotState(w, s), tw = TLW - 32, x = TLX + 16;
  const hl = cardWrap(cardSegs(T.head, 15, '#f1edff', 600, 700), tw);
  let yy = y + 78 + hl.length * 19 + 6;
  const rows = T.rows.map(([label, txt]) => { const L = cardWrap(cardSegs(txt, 13, COLORS.ui, 500, 700), tw).slice(0, 2); const r = { label, L, y: yy }; yy += 15 + L.length * 17 + 7; return r; });
  const h = yy - y + (st === 'locked' ? 62 : 44);
  roundRectPath(ctx, TLX, y, TLW, h, 12); ctx.fillStyle = 'rgba(30,70,90,0.55)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COLORS.cyan; ctx.stroke();
  text(tabLabel(w, s), x, y + 20, 10, COLORS.cyan, 'left', '800');
  titleText(slotName(w, s), x, y + 50, 26, '#ffffff', 'left');
  cardDraw(hl, x, y + 78, 19, 'left');
  rows.forEach(r => { text(r.label.toUpperCase(), x, r.y, 10, '#7fd8e8', 'left', '800'); cardDraw(r.L, x, r.y + 16, 17, 'left'); });
  const by = y + h - 44;
  if (st === 'equipped') text('EQUIPPED', TLX + TLW / 2, by + 18, 14, COLORS.cyan, 'center', '800');
  else if (st === 'owned') { UI.button('veq' + s, x, by, tw, 34, 'Equip', () => { setVariant(w, V ? V.id : null); Sfx.play('ui'); }, true); UI.buttons[UI.buttons.length - 1].equip = s; }
  else if (st === 'buy') { const pr = variantGate(V.id).price, can = Save.data.embers >= pr; UI.button('vbuy' + s, x, by, tw, 34, can ? `Unlock  ·  ${pr} Embers` : `Unlock: ${pr} Embers (you have ${Save.data.embers})`, () => { if (buyVariant(V.id)) toast(`${V.name} unlocked`); }, can); }
  else { fitText(variantLockText(V.id), TLX + TLW / 2, by + 8, tw, 13, TC.lock, 'center', '800'); const best = classBest(w); fitText(`Best ${className(weaponClass(w))} win: ${best >= 0 ? 'Pact ' + best : 'none'}`, TLX + TLW / 2, by + 28, tw, 12, 'rgba(201,168,255,0.75)', 'center', '600'); }
  return h;
}
function closedTab(w, s, y) {
  const h = 58, x = TLX + 16, st = slotState(w, s), lk = st === 'locked' || st === 'buy';
  roundRectPath(ctx, TLX, y, TLW, h, 12); ctx.fillStyle = 'rgba(18,13,34,0.92)'; ctx.fill(); ctx.lineWidth = 1.5;
  ctx.strokeStyle = lk ? 'rgba(190,140,255,0.4)' : 'rgba(130,110,210,0.45)'; ctx.stroke();
  ctx.save(); if (lk) ctx.globalAlpha = 0.6;
  text(tabLabel(w, s), x, y + 19, 10, lk ? TC.lock : COLORS.uiDim, 'left', '800');
  titleText(slotName(w, s), x, y + 40, 19, '#ffffff', 'left');
  variantMedal(w, slotVar(w, s), TLX + TLW - 34, y + 29, 0.46, false);
  ctx.restore();
  UI.buttons.push({ x: TLX, y, w: TLW, h, onClick: () => { TUI.sel = s; Sfx.play('ui'); } });
  return h;
}
function noneTab(s, y) {
  const h = 44; roundRectPath(ctx, TLX, y, TLW, h, 12); ctx.fillStyle = 'rgba(255,255,255,0.02)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.stroke();
  text(`VARIANT ${s === 2 ? 'II' : 'III'}`, TLX + 16, y + 19, 10, COLORS.uiDim, 'left', '800'); fitText('In development', TLX + TLW - 16, y + 23, 160, 12, COLORS.uiDim, 'right', '700');
  return h;
}

// ---- right: the tree --------------------------------------------------------------------------------------------------------------------
const TSX = 800, TAX = 420, TBX = 875, TCW = 305, TCH = 96, TROW0 = 296, TPITCH = 132;
const tierCol = st => st === 'open' ? TC.rgb : st === 'buy' ? TC.goldRgb : TC.lockRgb;
function tLine(x0, y0, x1, y1, rgb, a, w, dash) { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); }
function talNumLines(parts, w) {   // one line joined by " · " when it fits, else one part per line; a bold value never breaks
  const nb = parts.map(p => p.replace(/\*\*(.+?)\*\*/g, (m, v) => `**${v.replace(/ /g, ' ')}**`));
  const one = cardWrap(cardSegs(nb.join('  ·  '), 12, COLORS.uiDim, 600, 800), w);
  if (one.length === 1) return one;
  return nb.flatMap(p => cardWrap(cardSegs(p, 12, COLORS.uiDim, 600, 800), w)).slice(0, 2);
}
function tierFork(key, t, cy) {
  const st = tierState(key, t), rgb = tierCol(st), T = CONFIG.talents.tiers[t];
  ctx.save(); ctx.translate(TSX, cy); ctx.rotate(Math.PI / 4);
  roundRectPath(ctx, -14, -14, 28, 28, 5); ctx.fillStyle = '#0b0918'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${rgb},${st === 'locked' ? 0.7 : 0.95})`; ctx.stroke();
  ctx.restore();
  if (st === 'locked') {
    ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(TSX - 6, cy - 2, 12, 9);
    ctx.strokeStyle = `rgb(${rgb})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(TSX, cy - 3, 4, Math.PI, 0); ctx.stroke();
  } else text(['I', 'II', 'III'][t], TSX, cy + 1, 13, `rgb(${rgb})`, 'center', '800');
  const lab = `${['I', 'II', 'III'][t]}  ·  ${TALENT_AXES[t].toUpperCase()}`;
  ctx.font = `800 10px ${FONT_UI}`; const lw = ctx.measureText(lab).width + 12;
  ctx.fillStyle = 'rgb(14,12,30)'; ctx.fillRect(TSX - lw / 2, cy - 40, lw, 15);
  text(lab, TSX, cy - 32, 10, `rgba(${rgb},0.95)`, 'center', '800');
  if (st === 'buy') {   // "Unlock 🔥300" sized to its text
    const by = cy + 24, verb = 'Unlock', num = String(T.price), can = Save.data.embers >= T.price;
    ctx.font = `700 15px ${FONT_UI}`; const vw = ctx.measureText(verb).width, nw = ctx.measureText(num).width, tw = vw + 5 + 14 + 3 + nw, bw = Math.round(tw + 20);
    UI.button('tb' + key + t, TSX - bw / 2, by, bw, 28, '', () => { if (buyTier(key, t)) toast(`Tier ${['I', 'II', 'III'][t]} unlocked`); else Sfx.play('block'); }, can);
    let x = TSX - tw / 2; text(verb, x, by + 15, 15, can ? '#ffffff' : COLORS.uiDim, 'left', '700'); x += vw + 5;
    drawRewardIcon('ember', x + 7, by + 14, 7); x += 17; text(num, x, by + 15, 15, can ? '#ffc56b' : '#a08060', 'left', '700');
  } else if (st === 'locked') {
    ctx.fillStyle = 'rgb(14,12,30)'; ctx.fillRect(TSX - 60, cy + 22, 120, 30);
    fitText(tierGateText(t), TSX, cy + 32, 118, 11, TC.lock, 'center', '700'); fitText(`then ${T.price} Embers`, TSX, cy + 46, 118, 10, 'rgba(201,168,255,0.7)', 'center', '600');
  }
}
function talentCard(key, t, i, cy) {
  const id = talTree(key)[t][i], txt = TALENT_TEXT[id], st = tierState(key, t), open = st === 'open', d = talSave(key), on = open && d.pick[t] === id, left = i === 0, buy = st === 'buy';
  const x = left ? TAX : TBX, y = cy - TCH / 2, isz = 62, ix = left ? x + TCW - 14 - isz : x + 14;
  roundRectPath(ctx, x, y, TCW, TCH, 12);
  ctx.fillStyle = on ? 'rgba(30,70,90,0.9)' : open ? 'rgba(24,18,44,0.95)' : 'rgba(18,13,34,0.6)'; ctx.fill();
  ctx.lineWidth = on ? 2.4 : 1.2; ctx.strokeStyle = on ? COLORS.cyan : open ? 'rgba(130,110,210,0.5)' : buy ? 'rgba(255,224,138,0.35)' : 'rgba(255,255,255,0.08)'; ctx.stroke();
  talentIcon(id, t, i, ix, cy - isz / 2, isz, !open && !buy);
  const tx = left ? ix - 14 : ix + isz + 14, tw = left ? tx - x - 14 : x + TCW - 14 - tx, al = left ? 'right' : 'left';
  ctx.save(); if (!open) ctx.globalAlpha = buy ? 0.85 : 0.55;
  titleText(txt[0], tx, cy - 20, 18, '#ffffff', al);
  fitText(txt[1], tx, cy + 1, tw, 13, '#9fe7ff', al, '700');
  cardDraw(talNumLines(txt[2], tw), tx, cy + 21, 16, al);
  ctx.restore();
  if (open) UI.buttons.push({ x, y, w: TCW, h: TCH, onClick: () => { pickTalent(key, t, on ? null : id); Sfx.play('ui'); } });
}
function drawTalentTree(w, s) {
  const V = slotVar(w, s), key = talKey(w, V && V.id), tree = talTree(key);
  text('TALENTS', TAX, 176, 11, COLORS.cyan, 'left', '800');
  fitText('one per tier, or none  ·  switch any time', TAX + 66, 176, 270, 11, COLORS.uiDim, 'left', '600');
  const pg = variantProg(w, V ? V.id : null), rec = talRecord(key);
  fitText(`Runs ${pg.runs}  ·  Wins ${pg.wins}  ·  ${rec ? `Best: Pact ${rec.lv} in ${fmtTime(rec.time)}` : 'No win yet'}`, TBX + TCW, 176, 300, 11, rec ? TC.gold : COLORS.uiDim, 'right', '700');
  const rootY = 186; let prevY = rootY + 40;
  tree.forEach((pair, t) => {
    const cy = TROW0 + t * TPITCH, st = tierState(key, t), rgb = tierCol(st), pick = talSave(key).pick[t];
    tLine(TSX, prevY, TSX, cy - 15, rgb, st === 'open' ? 0.7 : 0.45, st === 'open' ? 2.5 : 1.6, st === 'open' ? null : [5, 5]);
    prevY = cy + 15;
    [0, 1].forEach(i => {
      const on = st === 'open' && pick === pair[i], x1 = i === 0 ? TAX + TCW : TBX, x0 = i === 0 ? TSX - 15 : TSX + 15;
      if (on) { ctx.save(); ctx.shadowColor = COLORS.cyan; ctx.shadowBlur = 10; tLine(x0, cy, x1, cy, TC.rgb, 1, 3); ctx.restore(); }
      else tLine(x0, cy, x1, cy, rgb, st === 'open' ? 0.35 : 0.4, 1.4, st === 'open' ? null : [4, 4]);
    });
  });
  variantMedal(w, V, TSX, rootY, 1.2, true);
  tree.forEach((pair, t) => { const cy = TROW0 + t * TPITCH; talentCard(key, t, 0, cy); talentCard(key, t, 1, cy); tierFork(key, t, cy); });
}

// ---- the panel ---------------------------------------------------------------------------------------------------------------------------
function drawClassPanel(w) {
  const x0 = 70, y0 = 84, W = 1140, H = 552;
  if (TUI.w !== w) { TUI.w = w; const cur = chosenVariant(w); TUI.sel = cur ? VARIANT_BY_ID[cur].slot : 1; }
  if (slotState(w, TUI.sel) === 'none') TUI.sel = 1;
  UI.buttons.length = 0; cardKwCollect(true);
  ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(14,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.45)'; ctx.stroke();
  titleText(className(weaponClass(w)).toUpperCase(), TLX + TLW / 2, 132, 32, '#e9fdff', 'center');
  drawEmberPill(x0 + W - 30, y0 + 40, Save.data.embers, 'EMBERS');
  if (TRIAL_ON) fitText('TEST MODE (?unlock=all): every tier open, nothing is bought or saved', 640, 112, 560, 11, '#ffb070', 'center', '700');
  text('Esc or a click outside closes', 640, 648, 11, 'rgba(160,150,200,0.55)', 'center', '600');
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(405, 166); ctx.lineTo(405, 616); ctx.stroke();
  let y = 160;
  for (let s = 1; s <= 3; s++) y += (slotState(w, s) === 'none' ? noneTab(s, y) : s === TUI.sel ? openTab(w, s, y) : closedTab(w, s, y)) + 8;
  drawTalentTree(w, TUI.sel);
  const close = () => { G.classOpen = null; Sfx.play('ui'); };   // the backdrop (pushed last: the panel's own buttons win)
  UI.buttons.push({ x: 0, y: 0, w: 1280, h: y0, onClick: close, backdrop: true }, { x: 0, y: y0 + H, w: 1280, h: 720 - y0 - H, onClick: close, backdrop: true },
    { x: 0, y: y0, w: x0, h: H, onClick: close, backdrop: true }, { x: x0 + W, y: y0, w: 1280 - x0 - W, h: H, onClick: close, backdrop: true });   // the backdrop is not a button on the floor (tests skip it)
  drawCardKwTip(); cardKwCollect(false);
}
