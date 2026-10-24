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
// The game loop as a row of chips, centred on cx (title screen). 0.97.58 (Maciej, HD-042): the keys moved to the Controls
// screen (17i); the title keeps only the loop.
function drawHowToPlay(cx, y) {
  text('HOW TO PLAY', cx, y, 18, COLORS.cyan, 'center', '800');
  const steps = [['Fight through the chambers'], ['Collect Embers', 'bank them at the shrine · falling costs half'], ['Buy upgrades in the hub'], ['Descend stronger']];
  ctx.font = `600 14px ${FONT_UI}`;
  const ws = steps.map(([t]) => ctx.measureText(t).width + 28), arrow = 34;
  let x = cx - (ws.reduce((a, b) => a + b, 0) + arrow * (steps.length - 1)) / 2;
  const ly = y + 42;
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
// 0.88: one row; the left box ends at the screen centre, the boon bar (17c) starts just right of it. Both share HUD_BOX.
// 0.97.58 (Maciej, HD-042): the left box is HP + a skill bar: Attack / Special / Dash as square icons with the bound key
// in the corner. The icon never changes; the slot boon only recolours it (its family), with rarity and augments on top.
const HUD_BOX = { y: 663, h: 54, cy: 690, mid: 640, gap: 8 };
const SKILL_S = 44, SKILL_GAP = 8, SKILL_BASE = '95,243,255';
const SLOT_ACT = { Attack: 'attack', Special: 'special', Dash: 'dash' };
const HUD_FX = { spPrev: 0, spMax: 1, spFlashAt: -9, dashPrev: 0, dashFlashAt: -9 };
const slotBoonOf = slot => (G.boons && G.boons.length ? ownedInSlot(slot) : null);
const skillRgb = b => (b ? FAMILIES[BOON_BY_ID[b.id].fam].rgb : SKILL_BASE);
// the glyph, drawn around (0, 0) in a 44 px frame; stroke style already set
function skillGlyph(slot, weapon, variant) {
  ctx.beginPath();
  if (slot === 'Attack') {
    if (weapon === 'bow') {
      const sx = -13 + 16 * Math.cos(1.0), sy = 16 * Math.sin(1.0);   // a D: the limb bows forward, the string is straight
      ctx.arc(-13, 0, 16, -1.0, 1.0); ctx.stroke(); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(sx, -sy); ctx.lineTo(sx, sy); ctx.stroke(); ctx.lineWidth = 2.6; ctx.beginPath();
      ctx.moveTo(-12, 0); ctx.lineTo(13, 0); ctx.moveTo(8, -4); ctx.lineTo(13, 0); ctx.lineTo(8, 4); ctx.moveTo(-12, 0); ctx.lineTo(-15, -3); ctx.moveTo(-12, 0); ctx.lineTo(-15, 3);
    } else if (weapon === 'staff') {
      ctx.moveTo(-10, 12); ctx.lineTo(4, -4); ctx.stroke();
      ctx.beginPath(); ctx.arc(7, -7, 5, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(13, -14); ctx.lineTo(13, -10); ctx.moveTo(11, -12); ctx.lineTo(15, -12);
    } else {   // the Blade: a sword, point up-right
      ctx.moveTo(-5, 5); ctx.lineTo(11, -11); ctx.moveTo(-10, 0); ctx.lineTo(0, 10); ctx.moveTo(-5, 5); ctx.lineTo(-11, 11);
    }
  } else if (slot === 'Special') {
    if (variant === 'volley') {   // arrows called back to you
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3, c = Math.cos(a), sn = Math.sin(a), tx = c * 4, ty = sn * 4;
        ctx.moveTo(c * 15, sn * 15); ctx.lineTo(tx, ty);
        ctx.moveTo(tx + c * 5 - sn * 4, ty + sn * 5 + c * 4); ctx.lineTo(tx, ty); ctx.lineTo(tx + c * 5 + sn * 4, ty + sn * 5 - c * 4); }
    } else if (variant === 'glyphs') {   // a trap rune
      ctx.arc(0, 0, 11, 0, TAU); ctx.moveTo(-6, -6); ctx.lineTo(6, 6); ctx.moveTo(6, -6); ctx.lineTo(-6, 6);
    } else if (weapon === 'bow') {   // fan of 3 arrows
      for (let i = -1; i <= 1; i++) { const a = i * 0.45; ctx.moveTo(-10, 0); ctx.lineTo(-10 + Math.cos(a) * 22, Math.sin(a) * 22); }
    } else if (weapon === 'staff') { ctx.stroke(); drawStaffHudGlyph(); return; }
    else for (let i = 0; i < 3; i++) { const a0 = i * TAU / 3; ctx.moveTo(Math.cos(a0) * 12, Math.sin(a0) * 12); ctx.arc(0, 0, 12, a0, a0 + 1.4); }   // the spin
  } else {   // Dash: double chevron with a streak
    ctx.moveTo(-4, -9); ctx.lineTo(4, 0); ctx.lineTo(-4, 9); ctx.moveTo(5, -9); ctx.lineTo(13, 0); ctx.lineTo(5, 9);
    ctx.moveTo(-14, -5); ctx.lineTo(-9, -5); ctx.moveTo(-16, 0); ctx.lineTo(-9, 0); ctx.moveTo(-14, 5); ctx.lineTo(-9, 5);
  }
  ctx.stroke();
}
// One skill icon, top-left at (x, y). o: boon (slot boon or null), cd (0..1 still to wait), cdText, flash (0..1), glow,
// bar { k, rgb, full } along the bottom, pips { n, max, f } (dash charges), badge { t, c } bottom-right, key (false = none).
function drawSkillIcon(slot, x, y, s, o = {}) {
  const b = o.boon || null, rgb = skillRgb(b), cx = x + s / 2, cy = y + s / 2, r = 9, cool = (o.cd || 0) > 0;
  if (o.glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(cx, cy, s * 0.95, rgb, o.glow); ctx.restore(); }
  roundRectPath(ctx, x, y, s, s, r); ctx.fillStyle = '#0d0a1b'; ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, `rgba(${rgb},${b ? 0.30 : 0.16})`); g.addColorStop(1, 'rgba(8,6,18,0)');
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 44, s / 44);
  ctx.strokeStyle = `rgba(${tintRgb(rgb, 0.35)},${cool ? 0.45 : 1})`; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  skillGlyph(slot, o.weapon || G.weapon, o.variant !== undefined ? o.variant : G.variant);
  ctx.restore();
  if (o.bar && o.bar.k > 0) {   // a resource along the bottom edge (Staff Charge, a charging bow shot)
    const bw = s - 12, bh = 3, bx = x + 6, by = y + s - 7;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = o.bar.full ? `rgba(255,245,230,${0.8 + 0.2 * Math.sin(AT * 8)})` : `rgb(${o.bar.rgb})`; ctx.fillRect(bx, by, bw * clamp(o.bar.k, 0, 1), bh);
  }
  if (o.pips) {   // dash charges: diamonds along the bottom, the one recharging fills up
    const P = o.pips, step = 10, x0 = cx - (P.max - 1) * step / 2, yy = y + s - 7;
    for (let i = 0; i < P.max; i++) {
      drawDiamond(x0 + i * step, yy, 3.6); ctx.fillStyle = i < P.n ? `rgb(${tintRgb(rgb, 0.3)})` : i === P.n ? `rgba(${rgb},${0.15 + 0.5 * P.f})` : 'rgba(0,0,0,0.6)'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(8,6,18,0.9)'; ctx.stroke();
    }
  }
  if (cool) {   // what is left to wait, as a clockwise sweep, and the seconds
    ctx.save(); roundRectPath(ctx, x, y, s, s, r); ctx.clip();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, s, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o.cd, 0, 1)); ctx.closePath();
    ctx.fillStyle = 'rgba(4,2,10,0.62)'; ctx.fill(); ctx.restore();
    if (o.cdText) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 4; text(o.cdText, cx, cy + 1, 15, '#ffffff', 'center', '800'); ctx.restore(); }
  }
  roundRectPath(ctx, x, y, s, s, r); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${rgb},${cool ? 0.4 : 0.9})`; ctx.stroke();
  if (o.flash > 0) {   // ready again: a white ring that grows and fades
    const k = o.flash, e = (1 - k) * 7;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    roundRectPath(ctx, x - e, y - e, s + 2 * e, s + 2 * e, r + e); ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(255,255,255,${0.9 * k})`; ctx.stroke();
    roundRectPath(ctx, x, y, s, s, r); ctx.fillStyle = `rgba(${rgb},${0.35 * k})`; ctx.fill();
    ctx.restore();
  }
  if (b) {   // rarity gem and augment pips, top right
    drawDiamond(x + s - 7, y + 7, 4); ctx.fillStyle = CONFIG.boons.rarities[b.rarity].color; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#0b0817'; ctx.stroke();
    (b.augs || []).forEach((a, i) => { drawDiamond(x + s - 16 - i * 7, y + 7, 2.8); ctx.fillStyle = `rgb(${rgb})`; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#0b0817'; ctx.stroke(); });
  }
  if (o.badge) {   // a count, bottom right (Bloodrush stacks, Staff Charge, planted arrows, runes)
    ctx.font = `800 11px ${FONT_UI}`; const bw = Math.max(16, ctx.measureText(o.badge.t).width + 8), bx = x + s - bw + 5, by = y + s - 9;
    roundRectPath(ctx, bx, by, bw, 15, 7); ctx.fillStyle = '#0b0817'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = o.badge.c; ctx.stroke();
    text(o.badge.t, bx + bw / 2, by + 8, 11, o.badge.c, 'center', '800');
  }
  if (o.key !== false) {   // the bound key, top left (it follows the Controls screen)
    const k = bindName(SLOT_ACT[slot]); ctx.font = `800 10px ${FONT_UI}`;
    const kw = clamp(ctx.measureText(k).width + 10, 18, 44), kx = x - 5, ky = y - 6;
    roundRectPath(ctx, kx, ky, kw, 15, 5); ctx.fillStyle = '#0b0817'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(${rgb},0.75)`; ctx.stroke();
    fitText(k, kx + kw / 2, ky + 8, kw - 4, 10, '#ffffff', 'center', '800');
  }
}
// what the bar shows for each slot right now (also used by the pause screen without cooldowns)
function skillState(slot) {
  const p = G.player, o = { boon: slotBoonOf(slot) };
  if (!p) return o;
  if (slot === 'Attack') {
    if (rushStacks() > 0) o.badge = { t: `×${rushStacks()}`, c: '#ffd36b' };   // Bloodrush
    if (G.weapon === 'bow' && p.bow && p.bow.charging) { const k = p.bow.t / CONFIG.bow.chargeTime; o.bar = { k, rgb: '255,214,110', full: k >= 1 }; }
  } else if (slot === 'Special') {
    const cd = p.specialCd || 0;
    if (cd > HUD_FX.spPrev + 0.05) HUD_FX.spMax = cd;   // a new cooldown started (any weapon, variant or boon)
    if (HUD_FX.spPrev > 0 && cd <= 0) HUD_FX.spFlashAt = AT;
    HUD_FX.spPrev = cd;
    if (cd > 0) { o.cd = cd / Math.max(0.01, HUD_FX.spMax); o.cdText = cd >= 10 ? String(Math.ceil(cd)) : cd.toFixed(1); }
    else o.glow = 0.16 + 0.07 * Math.sin(AT * 5);
    if (G.weapon === 'staff' && G.variant !== 'glyphs' && p.staff) { const W = CONFIG.staff, c = p.staff.charge || 0; o.bar = { k: c / W.chargeMax, rgb: STAFF_RGB, full: c >= W.chargeMax }; if (c > 0) o.badge = { t: String(c), c: `rgb(${tintRgb(STAFF_RGB, 0.3)})` }; }
    if (G.variant === 'volley' && G.planted && G.planted.length) o.badge = { t: String(G.planted.length), c: '#bff9ff' };
    if (G.variant === 'glyphs' && G.runes) { const n = G.runes.filter(u => u.glyph).length; if (n) o.badge = { t: `${n}/${CONFIG.variants.glyphs.max}`, c: `rgb(${tintRgb(STAFF_RGB, 0.3)})` }; }
  } else {
    const n = p.dashCharges, max = p.maxDashCharges, full = CONFIG.dash.recharge * (G.stats.dashRechargeMult || 1), f = clamp(p.dashRechargeT / full, 0, 1);
    if (HUD_FX.dashPrev === 0 && n > 0) HUD_FX.dashFlashAt = AT;
    HUD_FX.dashPrev = n;
    o.pips = { n, max, f };
    if (n <= 0) { o.cd = 1 - f; o.cdText = ((1 - f) * full).toFixed(1); }
  }
  const fl = slot === 'Special' ? HUD_FX.spFlashAt : slot === 'Dash' ? HUD_FX.dashFlashAt : -9;
  if (AT - fl < 0.4) o.flash = 1 - (AT - fl) / 0.4;
  return o;
}
// a tooltip for a skill without a boon: what the action does with this weapon
function skillTooltip(slot, x, y) {
  const H = WEAPON_HELP[shownWeapon()], V = G.variant && VARIANT_BY_ID[G.variant];
  const body = slot === 'Attack' ? H.atkNote : slot === 'Special' ? (V ? withKeys(V.line) : H.spNote) : 'invulnerable, passes through foes';
  const title = `${slot === 'Attack' ? H.atk[0] + H.atk.slice(1).toLowerCase() : slot}  ·  ${bindName(SLOT_ACT[slot])}`;
  const w = 280, h = 62, bx = clamp(x - w / 2, 10, 1270 - w), by = y - h - 10;
  panel(bx, by, w, h, 10);
  fitText(title, bx + 12, by + 20, w - 24, 14, '#ffffff', 'left', '700');
  fitText(body, bx + 12, by + 42, w - 24, 12, COLORS.ui, 'left', '500');
}
// HP as a framed bar that matches the skill icons (dark frame, light rim; it pulses red when low)
function drawHpBar(x, cy, w, p) {
  const h = 22, y = cy - h / 2, low = p.hp / p.maxHp < 0.3;
  roundRectPath(ctx, x, y, w, h, 7); ctx.fillStyle = '#0d0a1b'; ctx.fill();
  const lagW = w * clamp(p.hpLag / p.maxHp, 0, 1), hpFill = w * clamp(p.hp / p.maxHp, 0, 1);
  ctx.save(); roundRectPath(ctx, x, y, w, h, 7); ctx.clip();
  if (lagW > 0) { ctx.fillStyle = 'rgba(255,225,225,0.7)'; ctx.fillRect(x, y, lagW, h); }
  if (hpFill > 0) {
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ff7482'); g.addColorStop(1, '#b8123a');
    ctx.fillStyle = g; ctx.fillRect(x, y, hpFill, h);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x, y + 3, hpFill, 4);
  }
  ctx.restore();
  roundRectPath(ctx, x, y, w, h, 7); ctx.lineWidth = 2;
  ctx.strokeStyle = low ? `rgba(255,90,110,${0.6 + 0.35 * Math.sin(AT * 7)})` : 'rgba(235,231,255,0.32)'; ctx.stroke();
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 3;
  text(`${Math.max(0, Math.ceil(p.hp))} / ${p.maxHp}`, x + w / 2, cy + 1, 13, '#ffffff', 'center', '800');
  ctx.restore();
}
function drawHUD() {
  const p = G.player; if (!p) return;
  const cy = HUD_BOX.cy, pad = 12, hpW = 220, sep = 18;
  const pips = upgradeTier('secondchance'), pipW = pips ? 8 + pips * 18 : 0;
  const w = pad * 2 + hpW + pipW + sep + 3 * SKILL_S + 2 * SKILL_GAP, x0 = HUD_BOX.mid - HUD_BOX.gap - w;
  HUD_BOX.left = x0;   // the boon bar mirrors this margin on the right (17c)
  roundRectPath(ctx, x0, HUD_BOX.y, w, HUD_BOX.h, 12);
  ctx.fillStyle = 'rgba(10,7,20,0.62)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(130,110,210,0.3)'; ctx.stroke();
  drawHpBar(x0 + pad, cy, hpW, p);
  for (let i = 0; i < pips; i++) {   // Second Chance pips
    ctx.save(); ctx.globalAlpha = i < G.revivesLeft ? 1 : 0.3; drawUpgradeIcon('secondchance', x0 + pad + hpW + 8 + 9 + i * 18, cy, 8, '255,214,110'); ctx.restore();
  }
  let sx = x0 + pad + hpW + pipW + sep, hover = null;
  const sy = cy - SKILL_S / 2;
  for (const slot of ['Attack', 'Special', 'Dash']) {
    const o = skillState(slot);
    drawSkillIcon(slot, sx, sy, SKILL_S, o);
    if (G.state === 'play' && Input.mouseX >= sx && Input.mouseX <= sx + SKILL_S && Input.mouseY >= sy && Input.mouseY <= sy + SKILL_S) hover = { slot, b: o.boon, x: sx + SKILL_S / 2 };
    sx += SKILL_S + SKILL_GAP;
  }
  HUD_BOX.skills = { x: x0 + pad + hpW + pipW + sep, y: sy };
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
  if (hover) { if (hover.b) boonTooltip(hover.b.id, hover.b.rarity, hover.b.mult, hover.x, HUD_BOX.y - 10, hover.b.augs); else skillTooltip(hover.slot, hover.x, HUD_BOX.y); }
}

