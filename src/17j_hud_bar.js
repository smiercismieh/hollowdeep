// =====================================================================================
// §17j 0.97.60 (Maciej, HD-042, prototype "Hollowdeep Skill Bar" v4): the obsidian look, the skill bar, HP with motion,
// the status lane, the dash-charge mark under the player. Layout (bottom wall strip, never above y 663):
//   HP from the left edge · statuses right of it · skills centred on x 640 (keys printed under them) · passives from the right.
// 0.97.61 (prototypes 2-4): no boxes behind them, a drop shadow under every frame instead; augment gems move and press with their icon;
// the dash count sits on the icon's right edge; a horizontal shade from each side edge of the screen backs the top corners.
// Everything here is drawing: no gameplay state is written, nothing on G (HUD_FX holds the animation clocks).
// =====================================================================================
const HUD_BOX = { y: 663, h: 56, cy: 690, mid: 640, gap: 8, left: 40 };
const SKILL_S = 38, SKILL_GAP = 16, SKILL_BASE = '95,243,255', BLOOD_RGB = '255,92,110';
const SLOT_ACT = { Attack: 'attack', Special: 'special', Dash: 'dash' };
const HUD_FX = { spPrev: 0, spMax: 1, spFlashAt: -9, dashPrev: 0, dashFlashAt: -9, pressAt: {}, hpShow: null, hpPrev: null, hpHitAt: -9, hpHealAt: -9, last: 0, markA: 0 };
const slotBoonOf = slot => (G.boons && G.boons.length ? ownedInSlot(slot) : null);
const skillRgb = b => (b ? FAMILIES[BOON_BY_ID[b.id].fam].rgb : SKILL_BASE);
const shadeRgb = (rgb, k) => rgb.split(',').map(v => Math.round(+v * (1 - k))).join(',');
function hudPress(slot) { if (G.state === 'play') HUD_FX.pressAt[slot] = AT; }   // from pressBind (03): the key was pressed

// --- glyphs: p = solid shapes, s = thin lines (width w), drawn in a 44-unit box around (0, 0) -----------------------------
const GLYPHS = (() => {
  if (typeof Path2D === 'undefined' || typeof DOMMatrix === 'undefined') return {};
  const MT = (a, tx = 0, ty = 0) => new DOMMatrix().translate(tx, ty).rotate(a);
  const P = (svg, mat) => { const p = new Path2D(svg); if (!mat) return p; const q = new Path2D(); q.addPath(p, mat); return q; };
  const B = (build, mat) => { const p = new Path2D(); build(p); if (!mat) return p; const q = new Path2D(); q.addPath(p, mat); return q; };
  const arrow = (len, head) => B(q => { q.rect(3, -1.1, len, 2.2); q.moveTo(len + 2, -4.2); q.lineTo(len + 2 + head, 0); q.lineTo(len + 2, 4.2); q.closePath();
    q.moveTo(3, -1.1); q.lineTo(0, -4.5); q.lineTo(7, -1.1); q.closePath(); q.moveTo(3, 1.1); q.lineTo(0, 4.5); q.lineTo(7, 1.1); q.closePath(); });
  const G2 = {};
  G2.sword = { p: P('M-3,6 L-3,-13 L0,-18.5 L3,-13 L3,6 Z M-9.5,6 L9.5,6 L8.5,9.2 L-8.5,9.2 Z M-1.9,9.2 L1.9,9.2 L1.9,15 L-1.9,15 Z M0,15.6 m-2.7,0 a2.7,2.7 0 1,0 5.4,0 a2.7,2.7 0 1,0 -5.4,0', MT(45)) };
  G2.spin = { p: B(p => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; p.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); p.arc(0, 0, 15, a, a + 1.75); p.arc(0, 0, 9, a + 1.55, a + 0.25, true); p.closePath(); } p.moveTo(3.5, 0); p.arc(0, 0, 3.5, 0, TAU); }) };
  G2.dash = { p: P('M-5,-12 L4,0 L-5,12 L0,12 L9,0 L0,-12 Z M5,-12 L14,0 L5,12 L10,12 L19,0 L10,-12 Z M-15,-6 L-8,-6 L-7,-3.5 L-14,-3.5 Z M-17,-1.3 L-7,-1.3 L-7,1.3 L-17,1.3 Z M-15,3.5 L-7,3.5 L-8,6 L-15,6 Z', MT(0, -1.5, 0)) };
  G2.bow = {
    p: B(p => {
      p.moveTo(-6 + 17 * Math.cos(-1.1), 17 * Math.sin(-1.1)); p.arc(-6, 0, 17, -1.1, 1.1); p.arc(-6, 0, 13.6, 1.03, -1.03, true); p.closePath();
      p.moveTo(1.4, -16.6); p.quadraticCurveTo(4.5, -18.5, 6, -16); p.quadraticCurveTo(3.5, -16.2, 2.6, -14.2); p.closePath();
      p.moveTo(1.4, 16.6); p.quadraticCurveTo(4.5, 18.5, 6, 16); p.quadraticCurveTo(3.5, 16.2, 2.6, 14.2); p.closePath();
      p.rect(8.5, -4, 4.2, 8); p.rect(-12.5, -1.2, 26, 2.4);
      p.moveTo(13.5, -4.5); p.lineTo(19.5, 0); p.lineTo(13.5, 4.5); p.closePath();
      p.moveTo(-12.5, -1.2); p.lineTo(-16, -5.5); p.lineTo(-9.5, -1.2); p.closePath(); p.moveTo(-12.5, 1.2); p.lineTo(-16, 5.5); p.lineTo(-9.5, 1.2); p.closePath();
    }, MT(0, -2, 0)),
    s: B(p => { p.moveTo(-6 + 17 * Math.cos(1.1) + 1.5, -15.2); p.lineTo(-12.2, 0); p.lineTo(-6 + 17 * Math.cos(1.1) + 1.5, 15.2); }, MT(0, -2, 0)), w: 1.2,
  };
  G2.fan = { p: B(p => { for (let i = -1; i <= 1; i++) p.addPath(arrow(21, 7), MT(i * 26, -15, 0)); p.moveTo(-12, 0); p.arc(-15, 0, 3, 0, TAU); }) };
  G2.staff = { p: P('M-1.7,-5 L1.7,-5 L1.7,18 L-1.7,18 Z M-2.6,3 L2.6,3 L2.6,5.4 L-2.6,5.4 Z M-2.6,9.5 L2.6,9.5 L2.6,11.9 L-2.6,11.9 Z M-1.7,-5 L-6,-11 L-4.2,-11.6 L-0.4,-6.6 Z M1.7,-5 L6,-11 L4.2,-11.6 L0.4,-6.6 Z M0,-20.5 L4.6,-13.5 L0,-6.8 L-4.6,-13.5 Z M7.5,-19 L8.3,-16.8 L10.5,-16 L8.3,-15.2 L7.5,-13 L6.7,-15.2 L4.5,-16 L6.7,-16.8 Z', MT(45, 0, 1)) };
  G2.rune = { p: B(p => { p.moveTo(15, 0); p.arc(0, 0, 15, 0, TAU); p.moveTo(12, 0); p.arc(0, 0, 12, TAU, 0, true); for (let i = 0; i < 3; i++) { const q = -Math.PI / 2 + i * TAU / 3; p.moveTo(Math.cos(q) * 12 + 2.6, Math.sin(q) * 12); p.arc(Math.cos(q) * 12, Math.sin(q) * 12, 2.6, 0, TAU); } p.moveTo(2.2, 0); p.arc(0, 0, 2.2, 0, TAU); }),
    s: B(p => { for (let i = 0; i <= 3; i++) { const q = -Math.PI / 2 + i * TAU / 3; i ? p.lineTo(Math.cos(q) * 12, Math.sin(q) * 12) : p.moveTo(Math.cos(q) * 12, Math.sin(q) * 12); } }), w: 2 };
  // Volley: three planted arrows called back to the centre; Glyphs: a trap rune
  G2.volley = { p: B(p => { for (let i = 0; i < 3; i++) { const q = new Path2D(); q.rect(9, -1.1, 9, 2.2); q.moveTo(9.5, -4.2); q.lineTo(4, 0); q.lineTo(9.5, 4.2); q.closePath(); q.moveTo(18, -1.1); q.lineTo(20.5, -4.3); q.lineTo(15, -1.1); q.closePath(); q.moveTo(18, 1.1); q.lineTo(20.5, 4.3); q.lineTo(15, 1.1); q.closePath(); p.addPath(q, MT(-90 + i * 120)); } p.moveTo(2.4, 0); p.arc(0, 0, 2.4, 0, TAU); }) };
  G2.trap = { p: B(p => { p.moveTo(15, 0); p.arc(0, 0, 15, 0, TAU); p.moveTo(12, 0); p.arc(0, 0, 12, TAU, 0, true); for (const a of [45, -45]) { const q = new Path2D(); q.rect(-9, -1.3, 18, 2.6); p.addPath(q, MT(a)); } p.moveTo(2.6, 0); p.arc(0, 0, 2.6, 0, TAU); }) };
  // 0.97.65 Shade: a hooded head in smoke (the vanish)
  G2.vanish = { p: P('M0,-15 C8,-15 12,-8 12,-1 C12,4 9,7 6,8 L6,4 C6,1 3,-1 0,-1 C-3,-1 -6,1 -6,4 L-6,8 C-9,7 -12,4 -12,-1 C-12,-8 -8,-15 0,-15 Z M-15,11 C-10,9 -5,13 0,11 C5,9 10,13 15,11 L15,14 C10,16 5,12 0,14 C-5,16 -10,12 -15,14 Z') };
  // 0.97.66 Maul: three cracks bursting up from a ground line (the quake)
  G2.quake = { p: P('M-16,12 L16,12 L16,15 L-16,15 Z M-12,10 L-9,-2 L-6,10 Z M-3,10 L1,-12 L5,10 Z M8,10 L11,-4 L14,10 Z') };
  // 0.97.67 Binder: a horned head (the demon)
  G2.demon = { p: P('M-13,-15 C-11,-8 -9,-6 -6,-5 C-3,-7 3,-7 6,-5 C9,-6 11,-8 13,-15 C15,-6 12,0 10,3 C10,10 5,15 0,15 C-5,15 -10,10 -10,3 C-12,0 -15,-6 -13,-15 Z M-6,2 L-2,4 L-6,6 Z M6,2 L2,4 L6,6 Z') };
  // 0.97.68 Downpour: arrows falling onto a ring
  G2.rain = { p: B(p => { for (const x of [-9, 0, 9]) { const q = new Path2D(); q.rect(x - 1.1, -15 + (x === 0 ? 3 : 0), 2.2, 13); q.moveTo(x - 4, -3 + (x === 0 ? 3 : 0)); q.lineTo(x, 3 + (x === 0 ? 3 : 0)); q.lineTo(x + 4, -3 + (x === 0 ? 3 : 0)); q.closePath(); p.addPath(q); } p.ellipse(0, 11, 15, 4.5, 0, 0, TAU); p.ellipse(0, 11, 11.5, 2.4, 0, TAU, 0, true); }) };
  // statuses
  G2.drop = { p: P('M0,-15 C5,-7 11,-1 11,5 C11,11.5 6,15 0,15 C-6,15 -11,11.5 -11,5 C-11,-1 -5,-7 0,-15 Z') };
  G2.wing = { p: P('M-14,9 C-8,-6 3,-13 15,-13 C10,-9 10,-7 14,-5.5 C8,-3 8,-1 11.5,0.5 C5.5,2.5 4.5,5 7,6.5 C0,8.5 -7,10 -14,9 Z') };
  G2.shield = { p: P('M0,-14 L12,-9.5 L11,3 C10,9 4.5,12.5 0,15 C-4.5,12.5 -10,9 -11,3 L-12,-9.5 Z') };
  G2.bolt = { p: P('M4,-15 L-9,2 L-1.5,2 L-5,15 L9,-3.5 L1.5,-3.5 L6,-15 Z') };
  return G2;
})();
function skillGlyphId(slot) {
  if (slot === 'Dash') return 'dash';
  if (slot === 'Attack') return G.weapon === 'bow' ? 'bow' : G.weapon === 'staff' ? 'staff' : 'sword';
  if (G.variant === 'volley') return 'volley';
  if (G.variant === 'glyphs') return 'trap';
  if (G.variant === 'rogue') return 'vanish';   // 0.97.65
  if (G.variant === 'maul') return 'quake';   // 0.97.66
  if (G.variant === 'summoner') return 'demon';   // 0.97.67
  if (G.variant === 'rain') return 'rain';   // 0.97.68
  return G.weapon === 'bow' ? 'fan' : G.weapon === 'staff' ? 'rune' : 'spin';
}
function paintGlyph(g, style) {
  if (g.p) { ctx.fillStyle = style; ctx.fill(g.p); }
  if (g.s) { ctx.strokeStyle = style; ctx.lineWidth = g.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(g.s); }
}
// the glyph cut into the glass and lit from inside in the family colour; drawGlyph(c) paints the shape (a GLYPHS entry or a boonGlyph)
function carvedGlyph(drawGlyph, rgb, dim) {
  ctx.save(); ctx.translate(-0.9, -0.9); drawGlyph('rgba(0,0,0,0.8)'); ctx.restore();
  ctx.save(); ctx.shadowColor = `rgba(${rgb},${dim ? 0.25 : 0.95})`; ctx.shadowBlur = 9; drawGlyph(`rgb(${tintRgb(rgb, 0.3)})`); ctx.restore();
}
function obsShape(x, y, s, round, inset = 0) {
  if (round) { ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, Math.max(1, s / 2 - inset), 0, TAU); return; }
  const W = s - 2 * inset; roundRectPath(ctx, x + inset, y + inset, W, W, Math.max(2.5, W * 0.2));
}
// an obsidian icon: black glass with a diagonal sheen, a thin steel rim, a hairline in the family colour, the carved glyph
function obsidianIcon(x, y, s, rgb, round, drawGlyph, dim = false, rgb2 = null) {
  const cx = x + s / 2, cy = y + s / 2;
  ctx.save();
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = Math.max(4, s * 0.2); ctx.shadowOffsetY = Math.max(1.5, s * 0.06);   // 0.97.61: depth without a box
  obsShape(x, y, s, round); ctx.fillStyle = '#05040a'; ctx.fill(); ctx.restore();
  ctx.save(); obsShape(x, y, s, round); ctx.clip();
  const gl = ctx.createLinearGradient(x, y, x + s, y + s);
  gl.addColorStop(0, `rgba(${rgb},0.22)`); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(0.48, 'rgba(255,255,255,0.08)'); gl.addColorStop(0.56, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = gl; ctx.fillRect(x, y, s, s); ctx.restore();
  obsShape(x, y, s, round, 0.9); ctx.lineWidth = 1.8; const sg = ctx.createLinearGradient(x, y, x, y + s); sg.addColorStop(0, '#b9b3cf'); sg.addColorStop(1, '#3a3550'); ctx.strokeStyle = sg; ctx.stroke();
  obsShape(x, y, s, round, 3); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${rgb2 || rgb},${dim ? 0.3 : 0.6})`; ctx.stroke();
  ctx.translate(cx, cy); ctx.globalAlpha = dim ? 0.42 : 1;
  carvedGlyph(drawGlyph, rgb, dim);
  ctx.restore();
}
const glyphPainter = (id, s) => c => { const g = GLYPHS[id]; if (!g) return; ctx.save(); ctx.scale(s / 44 * 0.88, s / 44 * 0.88); paintGlyph(g, c); ctx.restore(); };
function boonPainter(id, s) {   // the boon's own glyph (17k) through boonGlyph
  const b = BOON_BY_ID[id], r = s / 2;
  return c => { ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = Math.max(1.6, s * 0.075); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; boonGlyph(b, r); ctx.restore(); };
}
// an owned boon as a round obsidian icon (passive box, statuses, build view)
function drawBoonObsidian(b, x, y, s) {
  const d = BOON_BY_ID[b.id], rgb = FAMILIES[d.fam].rgb;
  obsidianIcon(x - s / 2, y - s / 2, s, rgb, true, boonPainter(b.id, s), false, d.fam2 ? FAMILIES[d.fam2].rgb : null);
  (b.augs || []).forEach((a, i, all) => augGem(x + (i - (all.length - 1) / 2) * 9, y - s / 2 + 0.9, 2.5, rgb));
}
// an augment: a faceted gem set into the top rim, in a bezel of the rim's own steel
function augGem(x, y, sz, rgb) {
  const g = ctx.createLinearGradient(x, y - sz - 3, x, y + sz + 3); g.addColorStop(0, '#ddd8ee'); g.addColorStop(1, '#3a3550');
  drawDiamond(x, y, sz + 3); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.stroke();
  drawDiamond(x, y, sz + 1.2); ctx.fillStyle = '#0b0817'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.lineTo(x - sz, y); ctx.lineTo(x, y + sz); ctx.closePath(); ctx.fillStyle = `rgb(${tintRgb(rgb, 0.55)})`; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.lineTo(x + sz, y); ctx.lineTo(x, y + sz); ctx.closePath(); ctx.fillStyle = `rgb(${shadeRgb(rgb, 0.15)})`; ctx.fill();
  ctx.beginPath(); ctx.arc(x - sz * 0.35, y - sz * 0.35, Math.max(0.7, sz * 0.22), 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
}
// a HUD box: black glass, a faint sheen, a steel rim
function obsidianBox(x, y, w, h, r = 12) {
  roundRectPath(ctx, x, y, w, h, r); ctx.fillStyle = 'rgba(5,4,10,0.8)'; ctx.fill();
  ctx.save(); roundRectPath(ctx, x, y, w, h, r); ctx.clip();
  const gl = ctx.createLinearGradient(x, y, x + h * 2, y + h * 2); gl.addColorStop(0, 'rgba(255,255,255,0.05)'); gl.addColorStop(0.5, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(x, y, w, h); ctx.restore();
  roundRectPath(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, r - 0.75);
  const sg = ctx.createLinearGradient(x, y, x, y + h); sg.addColorStop(0, 'rgba(200,194,222,0.75)'); sg.addColorStop(1, 'rgba(58,53,80,0.75)'); ctx.lineWidth = 1.4; ctx.strokeStyle = sg; ctx.stroke();
}

// --- skills -----------------------------------------------------------------------------------------------
// What each slot shows now (also read by the pause build view). press: 0..1 of the press animation.
function skillState(slot) {
  const p = G.player, o = { boon: slotBoonOf(slot) };
  o.rgb = skillRgb(o.boon);
  if (!p) return o;
  if (slot === 'Attack') {
    if (G.weapon === 'bow' && p.bow && p.bow.charging) { const k = p.bow.t / bowCfg().chargeTime; o.bar = { k, rgb: '255,214,110', full: k >= 1 }; }
  } else if (slot === 'Special') {
    const cd = p.specialCd || 0;
    if (cd > HUD_FX.spPrev + 0.05) HUD_FX.spMax = cd;   // a new cooldown started (any weapon, variant or boon)
    if (HUD_FX.spPrev > 0 && cd <= 0) HUD_FX.spFlashAt = AT;
    HUD_FX.spPrev = cd;
    if (cd > 0) { o.cd = cd / Math.max(0.01, HUD_FX.spMax); o.cdText = cd >= 10 ? String(Math.ceil(cd)) : cd.toFixed(1); }
    if (G.weapon === 'staff' && G.variant !== 'glyphs' && p.staff) { const W = CONFIG.staff, c = p.staff.charge || 0; o.bar = { k: c / W.chargeMax, rgb: STAFF_RGB, full: c >= W.chargeMax }; if (c > 0) o.badge = { t: String(c), c: `rgb(${tintRgb(STAFF_RGB, 0.3)})` }; }
    if (G.variant === 'volley' && G.planted && G.planted.length) o.badge = { t: String(G.planted.length), c: '#bff9ff' };
    if (G.variant === 'glyphs' && G.runes) { const n = G.runes.filter(u => u.glyph).length; if (n) o.badge = { t: `${n}/${GLC().max}`, c: `rgb(${tintRgb(STAFF_RGB, 0.3)})` }; }
  } else {
    const n = p.dashCharges, max = p.maxDashCharges, full = CONFIG.dash.recharge * (G.stats.dashRechargeMult || 1), f = clamp(p.dashRechargeT / full, 0, 1);
    if (HUD_FX.dashPrev === 0 && n > 0) HUD_FX.dashFlashAt = AT;
    HUD_FX.dashPrev = n;
    o.charges = { n, max, f };
    if (n <= 0) { o.cd = 1 - f; o.cdText = ((1 - f) * full).toFixed(1); }
  }
  const fl = slot === 'Special' ? HUD_FX.spFlashAt : slot === 'Dash' ? HUD_FX.dashFlashAt : -9;
  if (AT - fl < 0.4) o.flash = 1 - (AT - fl) / 0.4;
  const pa = HUD_FX.pressAt[slot]; if (pa !== undefined && AT - pa < CONFIG.ui.pressTime) o.press = 1 - (AT - pa) / CONFIG.ui.pressTime;
  return o;
}
// one skill icon, top-left at (x, y): the obsidian icon, the cooldown sweep and seconds, the ready flash, the press, the dash count,
// a resource bar / badge, augment gems in the top rim. key: draw the bound key under it (the bar does; the build view does not).
function drawSkillIcon(slot, x, y, s, o = {}, key = true) {
  const cx = x + s / 2, cy = y + s / 2, r = Math.max(2.5, s * 0.2), cool = (o.cd || 0) > 0, rgb = o.rgb || SKILL_BASE;
  const pz = o.press || 0, hint = key && tutorialSlot() === slot, sc = (1 - 0.12 * Math.sin(Math.min(1, pz) * Math.PI)) * (hint ? 1 + 0.06 * Math.sin(AT * 7) : 1);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
  if (hint) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(cx, cy, s * 1.05, rgb, 0.45 + 0.2 * Math.sin(AT * 7)); ctx.restore(); }   // the first-run hint is about this skill
  if (!cool && slot !== 'Attack') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(cx, cy, s * 0.85, rgb, 0.08 + 0.04 * Math.sin(AT * 5)); ctx.restore(); }
  obsidianIcon(x, y, s, rgb, false, glyphPainter(skillGlyphId(slot), s), cool);
  if (o.bar && o.bar.k > 0) {   // Staff Charge, a charging bow shot
    const bw = s - 12, bx = x + 6, by = y + s - 7;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx, by, bw, 3);
    ctx.fillStyle = o.bar.full ? `rgba(255,245,230,${0.8 + 0.2 * Math.sin(AT * 8)})` : `rgb(${o.bar.rgb})`; ctx.fillRect(bx, by, bw * clamp(o.bar.k, 0, 1), 3);
  }
  if (cool) {
    ctx.save(); roundRectPath(ctx, x, y, s, s, r); ctx.clip();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, s, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o.cd, 0, 1)); ctx.closePath(); ctx.fillStyle = 'rgba(4,2,10,0.66)'; ctx.fill(); ctx.restore();
    if (o.cdText) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 4; text(o.cdText, cx, cy + 1, 14, '#ffffff', 'center', '800'); ctx.restore(); }
  }
  if (o.flash > 0) { const k = o.flash, e = (1 - k) * 5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; roundRectPath(ctx, x - e, y - e, s + 2 * e, s + 2 * e, r + e); ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(255,255,255,${0.9 * k})`; ctx.stroke(); roundRectPath(ctx, x, y, s, s, r); ctx.fillStyle = `rgba(${rgb},${0.35 * k})`; ctx.fill(); ctx.restore(); }
  if (pz > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; roundRectPath(ctx, x, y, s, s, r); ctx.fillStyle = `rgba(${rgb},${0.28 * pz})`; ctx.fill(); ctx.restore(); }
  if (o.charges && o.charges.n > 0) {   // dash: how many are ready (a chip on the right edge, clear of the glyph and the gems), the next one filling along the bottom
    const bx = x + s + 1, by = y + s - 8;
    circlePath(ctx, bx, by, 7.5); ctx.fillStyle = '#0b0817'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = `rgb(${tintRgb(rgb, 0.3)})`; ctx.stroke();
    text(String(o.charges.n), bx, by + 0.5, 11, '#ffffff', 'center', '900');
    if (o.charges.n < o.charges.max) { ctx.fillStyle = `rgba(${rgb},0.75)`; ctx.fillRect(x + 5, y + s - 5, (s - 10) * o.charges.f, 2); }
  }
  if (o.badge) {
    ctx.font = `800 11px ${FONT_UI}`; const bw = Math.max(16, ctx.measureText(o.badge.t).width + 8), bx = x + s - bw + 5, by = y - 4;   // top right: the key is printed under the icon
    roundRectPath(ctx, bx, by, bw, 15, 7); ctx.fillStyle = '#0b0817'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = o.badge.c; ctx.stroke();
    text(o.badge.t, bx + bw / 2, by + 8, 11, o.badge.c, 'center', '800');
  }
  if (hint) { roundRectPath(ctx, x - 2, y - 2, s + 4, s + 4, r + 2); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(255,255,255,${0.6 + 0.35 * Math.sin(AT * 7)})`; ctx.stroke(); }
  if (o.boon) (o.boon.augs || []).forEach((a, i, all) => augGem(cx + (i - (all.length - 1) / 2) * 14, y + 1, 3.2, rgb));   // inside the transform: they press and pulse with the icon
  ctx.restore();
  if (key) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1; fitText(bindName(SLOT_ACT[slot]), cx, y + s + 8, s + SKILL_GAP - 4, 10.5, '#e9e4ff', 'center', '800'); ctx.restore(); }
}
// a tooltip for a skill without a boon: what the action does with this weapon
function skillTooltip(slot, x, y) {
  const H = WEAPON_HELP[shownWeapon()], V = G.variant && VARIANT_BY_ID[G.variant];
  const body = slot === 'Attack' ? attackNote(H, V) : slot === 'Special' ? (V ? withKeys(V.line) : H.spNote) : DASH_NOTE;
  const title = `${slot === 'Attack' ? H.atk[0] + H.atk.slice(1).toLowerCase() : slot}  ·  ${bindName(SLOT_ACT[slot])}`;
  const w = 280, h = 62, bx = clamp(x - w / 2, 10, 1270 - w), by = y - h - 10;
  panel(bx, by, w, h, 10);
  fitText(title, bx + 12, by + 20, w - 24, 14, '#ffffff', 'left', '700');
  fitText(body, bx + 12, by + 42, w - 24, 12, COLORS.ui, 'left', '500');
}

// --- HP: black glass, a deep red fill; hits drain it smoothly behind a pale chunk, heals grow it into a mint band ------------------
function hpMotion(p, dt) {
  const F = HUD_FX, max = p.maxHp;
  if (F.hpShow === null || F.hpPrev === null) { F.hpShow = p.hp; F.hpPrev = p.hp; }
  if (p.hp < F.hpPrev - 0.01) F.hpHitAt = AT;
  else if (p.hp > F.hpPrev + 0.01) F.hpHealAt = AT;
  F.hpPrev = p.hp;
  if (F.hpShow > p.hp) F.hpShow = Math.max(p.hp, F.hpShow - Math.max(max * 0.9, (F.hpShow - p.hp) * 12) * dt);   // a hit: gone in about 0.1-0.2 s
  else if (F.hpShow < p.hp) F.hpShow = Math.min(p.hp, F.hpShow + Math.max(max * 0.3, (p.hp - F.hpShow) * 4) * dt);   // a heal: grows over about 0.4 s
}
function drawHpBar(x, cy, w, p) {
  const h = 22, max = p.maxHp, low = p.hp / max < 0.3, hitK = clamp(1 - (AT - HUD_FX.hpHitAt) / 0.25, 0, 1), r = 6;
  const shake = hitK > 0 ? Math.sin(AT * 90) * 2.2 * hitK : 0, X = x + shake, y = cy - h / 2;
  const show = HUD_FX.hpShow === null ? p.hp : HUD_FX.hpShow;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 2; roundRectPath(ctx, X, y, w, h, r); ctx.fillStyle = '#05040a'; ctx.fill(); ctx.restore();
  ctx.save(); roundRectPath(ctx, X, y, w, h, r); ctx.clip();
  const lagW = w * clamp(p.hpLag / max, 0, 1), showW = w * clamp(show / max, 0, 1), hpW = w * clamp(p.hp / max, 0, 1);
  if (lagW > showW) { ctx.fillStyle = 'rgba(255,215,215,0.55)'; ctx.fillRect(X, y, lagW, h); }
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ff5d6f'); g.addColorStop(0.55, '#c3193d'); g.addColorStop(1, '#6e0a20');
  ctx.fillStyle = g; ctx.fillRect(X, y, Math.min(showW, Math.max(hpW, showW)), h);
  if (hpW > showW + 0.5) { ctx.fillStyle = `rgba(160,255,200,${0.55 + 0.25 * Math.sin(AT * 12)})`; ctx.fillRect(X + showW, y, hpW - showW, h); }   // healing on its way in
  const sh = ctx.createLinearGradient(X, y, X + 60, y + h * 3); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.45, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sh; for (let sx = X - 40; sx < X + showW; sx += 90) { ctx.save(); ctx.translate(sx - X, 0); ctx.fillRect(X, y, 60, h); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(X, y + 2, showW, 3);
  if (hitK > 0) { ctx.fillStyle = `rgba(255,255,255,${0.35 * hitK})`; ctx.fillRect(X, y, showW, h); }
  const healK = clamp(1 - (AT - HUD_FX.hpHealAt) / 0.5, 0, 1); if (healK > 0) { ctx.fillStyle = `rgba(160,255,200,${0.18 * healK})`; ctx.fillRect(X, y, w, h); }
  ctx.restore();
  roundRectPath(ctx, X + 0.9, y + 0.9, w - 1.8, h - 1.8, r - 0.9); const sg = ctx.createLinearGradient(X, y, X, y + h); sg.addColorStop(0, '#d4cfe6'); sg.addColorStop(1, '#3a3550'); ctx.lineWidth = 1.8; ctx.strokeStyle = sg; ctx.stroke();
  roundRectPath(ctx, X + 3, y + 3, w - 6, h - 6, r - 3); ctx.lineWidth = 1; ctx.strokeStyle = low ? `rgba(255,110,125,${0.5 + 0.45 * Math.sin(AT * 7)})` : 'rgba(255,110,125,0.45)'; ctx.stroke();
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 3; text(`${Math.max(0, Math.ceil(p.hp))} / ${max}`, X + w / 2, cy + 1, 13, '#ffffff', 'center', '800'); ctx.restore();
}

// --- statuses: timed or stacking effects of boons and augments, beside HP (Maciej: "zdecydowanie przy HP") ---------------------------
// k: share of the time left (a ring), or -1 for a condition that holds (it pulses). A new effect with a timer on the player gets a line here.
const STATUSES = [
  { id: 'bloodrush', boon: 'bloodrush', glyph: 'drop', rgb: () => BLOOD_RGB, on: p => rushStacks() > 0, n: () => rushStacks(), k: p => p.rushT / CB().bloodrush.duration },
  { id: 'updraft', boon: 'updraft', glyph: 'wing', on: p => p.updraftT > 0, k: p => p.updraftT / CONFIG.boons.updraft.duration },
  { id: 'tailwind', aug: 'tailwind', glyph: 'wing', on: p => p.tailT > 0, k: p => p.tailT / AG().tailwind.duration },
  { id: 'lightfoot', aug: 'lightfoot', glyph: 'bolt', on: p => p.lightT > 0, k: p => p.lightT / AG().lightfoot.window },
  { id: 'critwindow', glyph: 'vanish', rgb: () => '255,214,110', on: p => G.variant === 'rogue' && p.critT > 0, k: p => p.critT / (p.critMax || 1) },   // 0.97.76: Shade's crit window (decision 020)
  { id: 'laststand', boon: 'last_stand', glyph: 'shield', on: p => G.stats.lastStand > 0 && p.hp < p.maxHp * CONFIG.boons.lastStandHp, k: () => -1 },
];
function activeStatuses() {
  const p = G.player; if (!p || p.dead) return [];
  return STATUSES.filter(st => st.on(p)).map(st => {
    const fam = st.boon ? BOON_BY_ID[st.boon].fam : st.aug ? BOON_BY_ID[AUG_BY_ID[st.aug].boon].fam : null;   // 0.97.76: a variant status has neither
    return { st, rgb: st.rgb ? st.rgb() : FAMILIES[fam].rgb, n: st.n ? st.n() : 0, k: st.k(p) };
  });
}
function drawStatusChip(s, x, cy, size) {
  obsidianIcon(x, cy - size / 2, size, s.rgb, true, s.st.boon ? boonPainter(s.st.boon, size) : glyphPainter(s.st.glyph, size));   // 0.97.61: a boon's status shows its own glyph
  const R = size / 2 + 2.5;
  if (s.k >= 0) { ctx.beginPath(); ctx.arc(x + size / 2, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(s.k, 0, 1)); ctx.lineWidth = 2.2; ctx.strokeStyle = `rgb(${tintRgb(s.rgb, 0.4)})`; ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(x + size / 2, cy, R, 0, TAU); ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${tintRgb(s.rgb, 0.4)},${0.5 + 0.4 * Math.sin(AT * 6)})`; ctx.stroke(); }
  if (s.n) { const t = '×' + s.n; ctx.font = `900 11px ${FONT_UI}`; const bw = ctx.measureText(t).width + 8; roundRectPath(ctx, x + size - bw + 6, cy + size / 2 - 9, bw, 14, 6); ctx.fillStyle = '#0b0817'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = `rgb(${tintRgb(s.rgb, 0.3)})`; ctx.stroke(); text(t, x + size - bw / 2 + 6, cy + size / 2 - 1.5, 11, '#ffffff', 'center', '900'); }
}
function statusTooltip(s, x, y) {
  if (s.st.boon) { const b = G.boons.find(q => q.id === s.st.boon); if (b) return boonTooltip(b.id, b.rarity, b.mult, x, y, b.augs); }
  const A = AUG_BY_ID[s.st.aug]; if (!A) return;
  const w = 300, bh = drawCardBlock(A.id, 0, 0, 0, w - 24, { measure: true, owned: true }), h = 46 + bh, bx = clamp(x - w / 2, 10, 1270 - w), by = Math.max(70, y - h - 12);
  panel(bx, by, w, h, 10); text(A.name, bx + 12, by + 18, 15, '#ffffff', 'left', '700');
  drawCardBlock(A.id, 0, bx + 12, by + 40, w - 24, { owned: true });   // 0.97.63: the card text (17l)
}

// --- the dash-charge mark under the player: shown while a charge is missing, fades out once they are all back ----------------------
function drawDashMark(alpha) {
  const p = G.player; if (!p || p.dead || G.state !== 'play') { HUD_FX.markA = 0; return; }
  const missing = p.dashCharges < p.maxDashCharges, dt = clamp(AT - (HUD_FX.markT || AT), 0, 0.1); HUD_FX.markT = AT;
  HUD_FX.markA += ((missing ? 1 : 0) - HUD_FX.markA) * Math.min(1, dt * (missing ? 14 : 3));
  if (HUD_FX.markA < 0.02) return;
  const n = p.dashCharges, max = p.maxDashCharges, f = clamp(p.dashRechargeT / (CONFIG.dash.recharge * (G.stats.dashRechargeMult || 1)), 0, 1);
  const rgb = skillRgb(slotBoonOf('Dash')), step = 14, x0 = ix(p, alpha) - (max - 1) * step / 2, y = iy(p, alpha) + CONFIG.ui.dashMarkDy;
  ctx.save(); ctx.globalAlpha = HUD_FX.markA;
  for (let i = 0; i < max; i++) {
    const x = x0 + i * step;
    drawDiamond(x, y, 4.8); ctx.fillStyle = 'rgba(10,8,20,0.85)'; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = `rgba(${tintRgb(rgb, 0.3)},0.85)`; ctx.stroke();
    if (i < n) { drawDiamond(x, y, 3.4); ctx.fillStyle = `rgb(${tintRgb(rgb, 0.3)})`; ctx.fill(); }
    else if (i === n) { ctx.save(); drawDiamond(x, y, 3.4); ctx.clip(); ctx.fillStyle = `rgba(${rgb},0.6)`; ctx.fillRect(x - 4, y + 4 - 8 * f, 8, 8 * f); ctx.restore(); }
  }
  ctx.restore();
}

// --- the bar ---------------------------------------------------------------------------------------------------------------
function drawSkillBar(p) {
  const dt = clamp(AT - (HUD_FX.last || AT), 0, 0.1); HUD_FX.last = AT;
  hpMotion(p, dt);
  const hy = HUD_BOX.cy, hpW = 236, x0 = HUD_BOX.left + 4;   // 0.97.61: no box, the bar sits on the wall
  const pips = upgradeTier('secondchance'), pipW = pips ? 8 + pips * 18 : 0;
  drawHpBar(x0, hy, hpW, p);
  for (let i = 0; i < pips; i++) { ctx.save(); ctx.globalAlpha = i < G.revivesLeft ? 1 : 0.3; drawUpgradeIcon('secondchance', x0 + hpW + 8 + 9 + i * 18, hy, 8, '255,214,110'); ctx.restore(); }
  let hover = null;
  const sts = activeStatuses(), sx0 = x0 + hpW + pipW + 20;
  sts.forEach((s, i) => {
    const x = sx0 + i * 40; drawStatusChip(s, x, hy, 28);
    if (G.state === 'play' && dist(Input.mouseX, Input.mouseY, x + 14, hy) < 16) hover = { status: s, x: x + 14 };
  });
  const s = SKILL_S, total = 3 * s + 2 * SKILL_GAP, bx = HUD_BOX.mid - total / 2, y = HUD_BOX.y + 1;   // 0.97.61: lifted, the key label clears the screen edge
  ['Attack', 'Special', 'Dash'].forEach((slot, i) => {
    const x = bx + i * (s + SKILL_GAP), o = skillState(slot);
    drawSkillIcon(slot, x, y, s, o);
    if (G.state === 'play' && Input.mouseX >= x && Input.mouseX <= x + s && Input.mouseY >= y && Input.mouseY <= y + s) hover = { slot, b: o.boon, x: x + s / 2 };
  });
  HUD_BOX.skills = { x: bx, y, w: total };
  return hover;
}
// 0.97.61: the top corners' backing: a horizontal shade from each side edge of the screen, kept above the floor's edge (y 0-58)
function drawTopShade(lw, rw) {
  for (const [ex, w] of [[0, lw], [1280, rw]]) {
    const dir = ex ? -1 : 1, g = ctx.createLinearGradient(ex, 0, ex + dir * w, 0);
    g.addColorStop(0, 'rgba(3,2,8,0.88)'); g.addColorStop(0.6, 'rgba(3,2,8,0.7)'); g.addColorStop(1, 'rgba(3,2,8,0)');
    ctx.fillStyle = g; const x = ex ? ex - w : 0;
    ctx.fillRect(x, 0, w, 50);
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.globalAlpha = 1 - (i + 1) / 9; ctx.fillRect(x, 50 + i, w, 1); ctx.restore(); }   // a soft lower edge
  }
}
function drawBarHover(hover) {
  if (!hover) return;
  if (hover.status) statusTooltip(hover.status, hover.x, HUD_BOX.y - 10);
  else if (hover.b) boonTooltip(hover.b.id, hover.b.rarity, hover.b.mult, hover.x, HUD_BOX.y - 10, hover.b.augs);
  else skillTooltip(hover.slot, hover.x, HUD_BOX.y);
}
