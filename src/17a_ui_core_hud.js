// =====================================================================================
// §17 RENDER: HUD / UI
// =====================================================================================
const FONT_UI = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const FONT_TITLE = 'Georgia, "Times New Roman", serif';
function text(str, x, y, size, color, align = 'left', weight = '600', font = FONT_UI) {
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
// Like text(), but shrinks the font (down to 10 px) and then ellipsizes so it never exceeds maxW.
function fitText(str, x, y, maxW, size, color, align = 'left', weight = '600', font = FONT_UI) {
  let sz = size;
  ctx.font = `${weight} ${sz}px ${font}`;
  while (sz > 10 && ctx.measureText(str).width > maxW) { sz -= 0.5; ctx.font = `${weight} ${sz}px ${font}`; }
  if (ctx.measureText(str).width > maxW) {
    while (str.length > 1 && ctx.measureText(str + '…').width > maxW) str = str.slice(0, -1);
    str += '…';
  }
  text(str, x, y, sz, color, align, weight, font);
}
function panel(x, y, w, h, r = 12) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = COLORS.uiPanel; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(130,110,210,0.35)'; ctx.stroke();
}
function keycap(label, x, y) {   // small key badge, left-aligned at x
  ctx.font = `700 11px ${FONT_UI}`;
  const w = ctx.measureText(label).width + 12;
  roundRectPath(ctx, x, y - 10, w, 20, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
  text(label, x + w / 2, y + 1, 11, COLORS.uiDim, 'center', '700');
  return w;
}
// Serif text whose digits are drawn in the UI font: Georgia's old-style numerals sit at
// different heights ("3" drops, "8" rises), which looked uneven in headings.
function titleText(str, x, y, size, color, align = 'left', weight = '700') {
  const runs = str.match(/\d+|\D+/g) || [];
  const fontOf = r => /\d/.test(r[0]) ? `${weight} ${Math.round(size * 0.92)}px ${FONT_UI}` : `${weight} ${size}px ${FONT_TITLE}`;
  let total = 0;
  for (const r of runs) { ctx.font = fontOf(r); total += ctx.measureText(r).width; }
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color;
  const base = y + size * 0.34;
  for (const r of runs) { ctx.font = fontOf(r); ctx.fillText(r, cx, base); cx += ctx.measureText(r).width; }
}
const fmtTime = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

const UI = {
  buttons: [], hover: {},
  begin() { this.buttons.length = 0; },
  button(id, x, y, w, h, label, onClick, primary = false) {
    this.buttons.push({ x, y, w, h, onClick });
    const over = Input.mouseX >= x && Input.mouseX <= x + w && Input.mouseY >= y && Input.mouseY <= y + h;
    const hv = this.hover[id] = lerp(this.hover[id] || 0, over ? 1 : 0, 0.25);
    ctx.save();
    const grow = hv * 4;
    roundRectPath(ctx, x - grow / 2, y - grow / 2, w + grow, h + grow, 10);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, primary ? '#2b5f78' : '#2a2147'); g.addColorStop(1, primary ? '#15303f' : '#171230');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = `rgba(95,243,255,${0.25 + 0.65 * hv})`; ctx.stroke();
    text(label, x + w / 2, y + h / 2 + 1, 17, hv > 0.5 ? '#ffffff' : COLORS.ui, 'center', '700');
    ctx.restore();
  },
  click(x, y) {
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { Sfx.play('ui'); b.onClick(); return true; }
    }
    return false;
  },
};

// Weapon-aware controls text (the equipped weapon from the save, or the run's weapon).
const WEAPON_HELP = {
  blade: { lmb: 'Attack · hold to chain the 3-hit combo', rmb: 'Special · lunge + spinning burst', atk: 'ATTACK', atkNote: 'hold: 3-hit combo', spNote: 'lunge + spinning burst' },
  bow: { lmb: 'Shoot · hold to charge (×2, pierces)', rmb: 'Special · fan of 3 arrows', atk: 'SHOOT', atkNote: 'hold: charge ×2, pierces', spNote: 'fan of 3 arrows' },
  staff: { lmb: 'Cast · hold for bolt bursts, hits build Charge', rmb: 'Special · rune at the cursor, spends Charge', atk: 'CAST', atkNote: 'hold: bolts, hits build Charge', spNote: 'rune erupts, spends Charge' },
};
function shownWeapon() { const w = (G.state === 'title' || G.state === 'hub') ? Save.data && Save.data.weapon : G.weapon; return WEAPON_HELP[w] ? w : 'blade'; }
function specialCooldownBase() { return G.weapon === 'bow' ? CONFIG.bow.special.cooldown : G.weapon === 'staff' ? CONFIG.staff.rune.cooldown : CONFIG.blade.special.cooldown; }
function controlsList() {
  const H = WEAPON_HELP[shownWeapon()];
  return [
    ['W A S D', 'Move'], ['Mouse', 'Aim'],
    ['LMB', H.lmb],
    ['RMB', H.rmb],
    ['Space / Shift', 'Dash · invulnerable, passes through foes'],
    ['1 2 3 / R', 'Pick a boon / reroll'],
    ['Esc', 'Pause'], ['M', 'Mute'],
  ];
}
// Plain, panel-less list for the title screen: keys right-aligned, actions left-aligned,
// the block as a whole centred on cx.
function drawControlsList(cx, y, size = 14, row = 28, alpha = 1) {
  const list = controlsList();
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.font = `700 11px ${FONT_UI}`;
  const kws = list.map(([k]) => ctx.measureText(k).width + 12), kMax = Math.max(...kws);
  ctx.font = `500 ${size}px ${FONT_UI}`;
  const aMax = Math.max(...list.map(([, a]) => ctx.measureText(a).width));
  const split = cx + (kMax - aMax) / 2;   // gap centre between the two columns
  text('CONTROLS', cx, y, 12, COLORS.cyan, 'center', '800');
  list.forEach(([k, a], i) => {
    const yy = y + 30 + i * row;
    keycap(k, split - 12 - kws[i], yy);
    text(a, split + 12, yy + 1, size, COLORS.uiDim, 'left', '500');
  });
  ctx.restore();
}

// --- visual controls: glowing keycaps for WASD and Space, a mouse with lit buttons --------
function bigKey(x, y, w, h, label, rgb, size = 15) {   // keycap centred at (x, y)
  const pulse = 0.5 + 0.5 * Math.sin(AT * 2.2 + x * 0.013);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, Math.max(w, h) * 0.95, rgb, 0.16 + 0.08 * pulse); ctx.restore();
  roundRectPath(ctx, x - w / 2, y - h / 2, w, h, 8);
  ctx.fillStyle = '#0d0a1c'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${rgb},${0.55 + 0.25 * pulse})`; ctx.stroke();
  roundRectPath(ctx, x - w / 2 + 4, y - h / 2 + 3, w - 8, h - 10, 6);   // key top, lit from above
  const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, `rgba(${rgb},0.22)`); g.addColorStop(1, `rgba(${rgb},0.06)`);
  ctx.fillStyle = g; ctx.fill();
  text(label, x, y - 2, size, '#ffffff', 'center', '800');
}
function mousePath(x, y0, w, h) {   // a mouse seen from above: narrower front, broad rounded back
  const hw = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.bezierCurveTo(x + hw * 0.72, y0, x + hw * 0.86, y0 + h * 0.08, x + hw * 0.9, y0 + h * 0.3);
  ctx.bezierCurveTo(x + hw * 0.96, y0 + h * 0.5, x + hw, y0 + h * 0.62, x + hw, y0 + h * 0.72);
  ctx.bezierCurveTo(x + hw, y0 + h * 0.92, x + hw * 0.6, y0 + h, x, y0 + h);
  ctx.bezierCurveTo(x - hw * 0.6, y0 + h, x - hw, y0 + h * 0.92, x - hw, y0 + h * 0.72);
  ctx.bezierCurveTo(x - hw, y0 + h * 0.62, x - hw * 0.96, y0 + h * 0.5, x - hw * 0.9, y0 + h * 0.3);
  ctx.bezierCurveTo(x - hw * 0.86, y0 + h * 0.08, x - hw * 0.72, y0, x, y0);
  ctx.closePath();
}
// Mouse centred on x with its top at y0; left button cyan (LMB), right amber (RMB).
// Returns the y of the button split, for callouts.
function drawMouseGlyph(x, y0, w, h) {
  const split = y0 + h * 0.44, pulse = 0.5 + 0.5 * Math.sin(AT * 2.2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(x - w * 0.25, y0 + h * 0.22, w * 0.85, '95,243,255', 0.2 + 0.1 * pulse);
  glow(x + w * 0.25, y0 + h * 0.22, w * 0.85, '255,179,71', 0.2 + 0.1 * (1 - pulse));
  ctx.restore();
  mousePath(x, y0, w, h); ctx.fillStyle = '#0d0a1c'; ctx.fill();
  ctx.save(); mousePath(x, y0, w, h); ctx.clip();
  ctx.fillStyle = 'rgba(95,243,255,0.30)'; ctx.fillRect(x - w / 2, y0, w / 2 - 1, split - y0);
  ctx.fillStyle = 'rgba(255,179,71,0.30)'; ctx.fillRect(x + 1, y0, w / 2 - 1, split - y0);
  const g = ctx.createLinearGradient(0, split, 0, y0 + h);   // palm rest, lit from the front
  g.addColorStop(0, 'rgba(235,231,255,0.07)'); g.addColorStop(1, 'rgba(235,231,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, split, w, h);
  ctx.restore();
  mousePath(x, y0, w, h); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(235,231,255,0.6)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w / 2, split); ctx.lineTo(x + w / 2, split); ctx.moveTo(x, y0); ctx.lineTo(x, split); ctx.stroke();
  roundRectPath(ctx, x - 3, y0 + h * 0.1, 6, h * 0.16, 3); ctx.fillStyle = 'rgba(235,231,255,0.7)'; ctx.fill();   // wheel
  const lx = w * 0.26, lyy = y0 + (split - y0) * 0.56;   // optical centre of each button (the front narrows)
  text('LMB', x - lx, lyy, 10, '#bff9ff', 'center', '800');
  text('RMB', x + lx, lyy, 10, '#ffd9a0', 'center', '800');
  return split;
}
// The game loop and the key controls as a picture, centred on cx with its top at y; s scales
// the block. Without the header (pause screen) only the controls are drawn and y is their top.
function drawControlsVisual(cx, y, s = 1, alpha = 1, header = true) {
  const H = WEAPON_HELP[shownWeapon()];
  ctx.save(); ctx.translate(cx, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  let T = 0;
  if (header) {
    text('HOW TO PLAY', 0, 0, 18, COLORS.cyan, 'center', '800');
    // the loop: fight -> collect Embers -> upgrade in the hub -> go again (one colour; notes under a step)
    const steps = [['Fight through the chambers'], ['Collect Embers', 'bank them at the shrine · falling costs half'], ['Buy upgrades in the hub'], ['Descend stronger']];
    ctx.font = `600 14px ${FONT_UI}`;
    const ws = steps.map(([t]) => ctx.measureText(t).width + 28), arrow = 34;
    let x = -(ws.reduce((a, b) => a + b, 0) + arrow * (steps.length - 1)) / 2;
    const ly = 42;
    steps.forEach(([t, note], i) => {
      roundRectPath(ctx, x, ly - 14, ws[i], 28, 14);
      ctx.fillStyle = 'rgba(95,243,255,0.07)'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(95,243,255,0.35)'; ctx.stroke();
      text(t, x + ws[i] / 2, ly + 1, 14, COLORS.ui, 'center', '600');
      if (note) text(note, x + ws[i] / 2, ly + 27, 11, '#7f7a9c', 'center', '500');
      x += ws[i];
      if (i < steps.length - 1) {   // chevron between steps
        const ax = x + arrow / 2;
        ctx.beginPath(); ctx.moveTo(ax - 4, ly - 5); ctx.lineTo(ax + 2, ly); ctx.lineTo(ax - 4, ly + 5);
        ctx.lineWidth = 2; ctx.strokeStyle = COLORS.uiDim; ctx.stroke();
        x += arrow;
      }
    });
    T = 92;
  }
  const K = 44, gap = 6, cyan = '95,243,255', keysH = 2 * K + gap, ly = T + keysH + 22;
  // move: W A S D
  const mx = -320;
  bigKey(mx, T + K / 2, K, K, 'W', cyan);
  for (let i = -1; i <= 1; i++) bigKey(mx + i * (K + gap), T + K * 1.5 + gap, K, K, 'ASD'[i + 1], cyan);
  text('MOVE', mx, ly, 14, COLORS.ui, 'center', '800');
  // attacks + aim: the mouse, callouts from each button
  const mw = 66, split = drawMouseGlyph(0, T, mw, keysH), by = T + (split - T) * 0.5;
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(191,249,255,0.45)';
  ctx.beginPath(); ctx.moveTo(-mw * 0.38, by); ctx.lineTo(-54, by); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,160,0.45)';
  ctx.beginPath(); ctx.moveTo(mw * 0.38, by); ctx.lineTo(54, by); ctx.stroke();
  text(H.atk, -60, by - 9, 14, '#bff9ff', 'right', '800');
  text(H.atkNote, -60, by + 9, 12, COLORS.uiDim, 'right', '500');
  text('SPECIAL', 60, by - 9, 14, '#ffd9a0', 'left', '800');
  text(H.spNote, 60, by + 9, 12, COLORS.uiDim, 'left', '500');
  text('AIM', 0, ly, 14, COLORS.ui, 'center', '800');
  text('with the mouse', 0, ly + 18, 12, COLORS.uiDim, 'center', '500');
  // dash: Space
  const sx = 330;
  bigKey(sx, T + K * 1.5 + gap, 170, K, 'SPACE', cyan, 14);
  text('DASH', sx, ly, 14, COLORS.ui, 'center', '800');
  text('invulnerable, passes through foes', sx, ly + 18, 12, COLORS.uiDim, 'center', '500');
  // the rest, small and in one line
  const row = [['1 2 3', 'pick a boon'], ['R', 'reroll'], ['Esc', 'pause / resume'], ['M', 'mute']];
  ctx.font = `700 11px ${FONT_UI}`;
  const kw = row.map(([k]) => ctx.measureText(k).width + 12);
  ctx.font = `500 12px ${FONT_UI}`;
  const aw = row.map(([, a]) => ctx.measureText(a).width);
  const total = row.reduce((t, _, i) => t + kw[i] + 7 + aw[i], 0) + 26 * (row.length - 1);
  let x = -total / 2; const ry = ly + 48;
  row.forEach(([k, a], i) => { keycap(k, x, ry); text(a, x + kw[i] + 7, ry + 1, 12, COLORS.uiDim, 'left', '500'); x += kw[i] + 7 + aw[i] + 26; });
  ctx.restore();
}

// Ember count in a pill, right edge at xr (hub bank on the top wall)
function drawEmberPill(xr, cy, n, label) {
  const num = String(n);
  ctx.font = `800 24px ${FONT_UI}`; const nw = ctx.measureText(num).width;
  ctx.font = `700 11px ${FONT_UI}`; const lw = label ? ctx.measureText(label).width + 10 : 0;
  const w = 46 + nw + lw + 16, x = xr - w;
  roundRectPath(ctx, x, cy - 19, w, 38, 19); ctx.fillStyle = 'rgba(16,11,32,0.88)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,197,107,0.45)'; ctx.stroke();
  drawRewardIcon('ember', x + 24, cy, 11);
  text(num, x + 42, cy + 1, 24, '#ffc56b', 'left', '800');
  if (label) text(label, x + 42 + nw + 10, cy + 2, 11, COLORS.uiDim, 'left', '700');
}
function drawDiamond(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); }

// The bottom wall strip runs from the ledge's outer stroke (~661) to the bottom (720).
// 0.88: one row, HP | dash | special, right edge at the screen centre; the boon bar starts
// just right of the centre (17c). Both boxes share HUD_BOX.
const HUD_BOX = { y: 666, h: 46, cy: 689, mid: 640, gap: 8 };
function drawHUD() {
  const p = G.player; if (!p) return;
  const cy = HUD_BOX.cy, pad = 14, sep = 20;
  // measure the three blocks first
  const hpW = 230;
  const pips = upgradeTier('secondchance');
  ctx.font = `700 11px ${FONT_UI}`;
  const spaceW = ctx.measureText('SPACE').width + 12, rmbW = ctx.measureText('RMB').width + 12;
  const dashW = 34 + p.maxDashCharges * 22 + (pips ? 8 + pips * 18 : 0) + 6 + spaceW + (G.stats.bloodrush ? 70 : 0);   // 0.97.12: room for RUSH ×N whenever Bloodrush is owned (it used to resize the box mid-fight)
  const r = 18, specW = r * 2 + 8 + rmbW;
  const w = pad * 2 + hpW + sep + dashW + sep + specW, x0 = HUD_BOX.mid - HUD_BOX.gap - w;
  HUD_BOX.left = x0;   // the boon bar mirrors this margin on the right (17c)
  roundRectPath(ctx, x0, HUD_BOX.y, w, HUD_BOX.h, 12);
  ctx.fillStyle = 'rgba(10,7,20,0.6)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(130,110,210,0.3)'; ctx.stroke();
  // HP
  const x = x0 + pad, y = cy - 9, h = 18;
  roundRectPath(ctx, x, y, hpW, h, 6); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fill();
  const lagW = hpW * clamp(p.hpLag / p.maxHp, 0, 1), hpFill = hpW * clamp(p.hp / p.maxHp, 0, 1);
  if (lagW > 0) { roundRectPath(ctx, x, y, lagW, h, 6); ctx.fillStyle = 'rgba(255,225,225,0.75)'; ctx.fill(); }
  if (hpFill > 0) {
    roundRectPath(ctx, x, y, hpFill, h, 6);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ff7482'); g.addColorStop(1, '#b8123a');
    ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(x + 4, y + 3, Math.max(0, hpFill - 8), 4);
  }
  roundRectPath(ctx, x, y, hpW, h, 6); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(7,4,13,0.9)'; ctx.stroke();
  text(`${Math.max(0, Math.ceil(p.hp))} / ${p.maxHp}`, x + hpW / 2, cy + 1, 12, '#ffffff', 'center', '700');
  // dash charges
  let dx = x + hpW + sep;
  text('DASH', dx, cy + 1, 11, COLORS.uiDim, 'left', '700');
  dx += 34;
  for (let i = 0; i < p.maxDashCharges; i++) {
    const cx = dx + 8 + i * 22;
    drawDiamond(cx, cy, 8); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
    if (i < p.dashCharges) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(cx, cy, 16, '95,243,255', 0.35); ctx.restore();
      drawDiamond(cx, cy, 8); ctx.fillStyle = COLORS.cyan; ctx.fill();
    } else if (i === p.dashCharges) {
      const f = p.dashRechargeT / CONFIG.dash.recharge;
      ctx.save(); drawDiamond(cx, cy, 8); ctx.clip();
      ctx.fillStyle = 'rgba(95,243,255,0.45)'; ctx.fillRect(cx - 8, cy + 8 - 16 * f, 16, 16 * f);
      ctx.restore();
    }
    drawDiamond(cx, cy, 8); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(200,250,255,0.7)'; ctx.stroke();
  }
  dx += p.maxDashCharges * 22;
  for (let i = 0; i < pips; i++) {   // Second Chance pips
    const on = i < G.revivesLeft;
    ctx.save(); ctx.globalAlpha = on ? 1 : 0.3; drawUpgradeIcon('secondchance', dx + 8 + 9 + i * 18, cy, 8, '255,214,110'); ctx.restore();
  }
  if (pips) dx += 8 + pips * 18;
  dx += 6;
  const kw = keycap('SPACE', dx, cy);
  if (rushStacks() > 0) text(`RUSH ×${rushStacks()}`, dx + kw + 8, cy + 1, 11, '#ffd36b', 'left', '800');   // Bloodrush stacks
  // special ring
  const specMax = specialCooldownBase() * G.stats.specCdMult;
  const cx = x0 + w - pad - rmbW - 8 - r;
  circlePath(ctx, cx, cy, r); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fill();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(0.78, 0.78); ctx.rotate(-AT * (p.specialCd > 0 ? 0 : 1.5));
  ctx.strokeStyle = p.specialCd > 0 ? 'rgba(140,200,220,0.55)' : COLORS.cyan; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  if (G.weapon === 'bow') { ctx.rotate(AT * (p.specialCd > 0 ? 0 : 1.5) - Math.PI / 2); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(Math.cos(i * 0.45) * 12, Math.sin(i * 0.45) * 12); ctx.stroke(); } }
  else if (G.weapon === 'staff') drawStaffHudGlyph();
  else for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.arc(0, 0, 13, 0, 1.4); ctx.stroke(); }
  ctx.restore();
  if (p.specialCd > 0) {
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p.specialCd / specMax, 0, 1)); ctx.closePath();
    ctx.fillStyle = 'rgba(5,3,12,0.62)'; ctx.fill();
    text(p.specialCd.toFixed(1), cx, cy + 1, 12, '#ffffff', 'center', '700');
  } else {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(cx, cy, r + 12, '95,243,255', 0.25 + 0.1 * Math.sin(AT * 5)); ctx.restore();
  }
  circlePath(ctx, cx, cy, r); ctx.lineWidth = 2; ctx.strokeStyle = p.specialCd > 0 ? 'rgba(130,110,210,0.6)' : COLORS.cyan; ctx.stroke();
  if (G.weapon === 'staff') drawStaffChargeArc(p, cx, cy, r);   // Charge for the next rune (0.96)
  keycap('RMB', cx + r + 8, cy);
  // chamber info (top-left, over the wall; the top centre belongs to the doors)
  const room = G.room;
  const head = room.kind === 'fountain' ? 'REST FOUNTAIN' : room.kind === 'boss' ? biomeDef().gate : room.kind === 'interlude' ? 'THE THRESHOLD' : `CHAMBER ${G.chamber} / ${biomeDef().chambers}`;
  titleText(head, 56, 24, 18, COLORS.ui, 'left');
  const foes = G.enemies.length + G.spawns.length;
  let sub = '';
  if (room.phase === 'intro' || room.phase === 'fighting') sub = `Wave ${Math.max(1, G.wave)} / ${G.waveCount}  ·  ${foes} ${foes === 1 ? 'foe' : 'foes'}`;
  else if (room.phase === 'reward') sub = 'Claim your reward';
  else if (room.phase === 'open') sub = 'Choose a door';
  text(sub, 56, 48, 12, COLORS.uiDim, 'left', '600');
  if (G.pactLevel) drawPactHud(56 + Math.max(measureW(head, 18, '700') * 1.05, measureW(sub, 12, '600')) + 26);   // 0.97.23: Pact badge + Deadline torch (17e)
  // top-right: embers, kills, time
  if (forgeOn()) {   // 0.97.30: Shards, left of the Embers
    const fl = G.shardFlash || 0; if (fl > 0) G.shardFlash = Math.max(0, fl - 1 / 40);
    drawShardIcon(1012, 26, 9 + fl * 3); text(String(G.shards || 0), 1026, 27, 19, fl > 0 ? '#ffffff' : '#bfe0ff', 'left', '800');
  }
  drawRewardIcon('ember', 1096, 26, 11);   // 0.89: bigger (was icon 8, text 15)
  text(String(G.runEmbers), 1112, 27, 21, '#ffc56b', 'left', '800');
  if (G.embersShrine > 0) text(`+${G.embersShrine} safe`, 1112, 48, 10, COLORS.uiDim, 'left', '700');   // banked at the shrine this run
  text(`Kills ${G.kills}`, 1236, 24, 13, COLORS.uiDim, 'right', '700');
  text(fmtTime(G.runTime), 1236, 46, 13, COLORS.uiDim, 'right', '600');
  if (G.god) text('GOD', 1236, 8, 10, '#ffd84d', 'right', '800');   // 0.97.57 (#11): above Kills, clear of the torch at x 1058 and the Embers
  if (G.lab) drawLabHud();   // 0.97.26 (18b)
  if (G.state !== 'boon' && G.state !== 'pause') drawBoonBar();   // the boon pick redraws it above its overlay; pause hides it (the version sits there)
  drawBossBar();
}

