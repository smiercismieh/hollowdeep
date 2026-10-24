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

// The bottom wall strip runs from the ledge's outer stroke (~661) to the bottom (720). 0.97.60 (HD-042): HP from the left edge, statuses,
// the skill bar centred, passives from the right; the bar itself (HUD_BOX, icons, HP motion) lives in 17j_hud_bar.js.
function drawHUD() {
  const p = G.player; if (!p) return;
  const hover = drawSkillBar(p);   // 17j
  // chamber info (top-left, over the wall; the top centre belongs to the doors)
  const room = G.room;
  const head = room.kind === 'fountain' ? 'REST FOUNTAIN' : room.kind === 'boss' ? biomeDef().gate : room.kind === 'interlude' ? 'THE THRESHOLD' : `CHAMBER ${G.chamber} / ${biomeDef().chambers}`;
  const foes = G.enemies.length + G.spawns.length;
  let sub = '';
  if (room.phase === 'intro' || room.phase === 'fighting') sub = `Wave ${Math.max(1, G.wave)} / ${G.waveCount}  ·  ${foes} ${foes === 1 ? 'foe' : 'foes'}`;
  else if (room.phase === 'reward') sub = 'Claim your reward';
  else if (room.phase === 'open') sub = 'Choose a door';
  // 0.97.61 (prototype 4): a shade from each side edge backs the corners (drawn first), the text gets a shadow; rows moved up 2-5 px
  // so the shade ends above the floor's edge. The Pact badge keeps 34 px from the room name (Maciej: it was stuck to it).
  const headW = measureW(head, 18, '700') * 1.05, pactX = 56 + Math.max(headW + 34, measureW(sub, 12, '600') + 20);
  drawTopShade(Math.max(380, G.pactLevel ? pactX + 260 : 0), 400);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1;
  titleText(head, 56, 22, 18, COLORS.ui, 'left');
  text(sub, 56, 43, 12, COLORS.uiDim, 'left', '600');
  ctx.restore();
  if (G.pactLevel) drawPactHud(pactX);   // 0.97.23: Pact badge + Deadline torch (17e)
  // top-right: embers, kills, time
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1;
  if (forgeOn()) {   // 0.97.30: Shards, left of the Embers
    const fl = G.shardFlash || 0; if (fl > 0) G.shardFlash = Math.max(0, fl - 1 / 40);
    drawShardIcon(1012, 24, 9 + fl * 3); text(String(G.shards || 0), 1026, 25, 19, fl > 0 ? '#ffffff' : '#bfe0ff', 'left', '800');
  }
  drawRewardIcon('ember', 1096, 24, 11);   // 0.89: bigger (was icon 8, text 15)
  text(String(G.runEmbers), 1112, 25, 21, '#ffc56b', 'left', '800');
  if (G.embersShrine > 0) text(`+${G.embersShrine} safe`, 1112, 44, 10, COLORS.uiDim, 'left', '700');   // banked at the shrine this run
  text(`Kills ${G.kills}`, 1236, 22, 13, COLORS.uiDim, 'right', '700');
  text(fmtTime(G.runTime), 1236, 42, 13, COLORS.uiDim, 'right', '600');
  if (G.god) text('GOD', 1236, 7, 10, '#ffd84d', 'right', '800');   // 0.97.57 (#11): above Kills, clear of the torch at x 1058 and the Embers
  ctx.restore();
  if (G.lab) drawLabHud();   // 0.97.26 (18b)
  if (G.state !== 'boon' && G.state !== 'pause') drawBoonBar();   // the boon pick redraws it above its overlay; pause hides it (the version sits there)
  drawBossBar();
  drawBarHover(hover);
}

