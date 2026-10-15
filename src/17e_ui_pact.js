// =====================================================================================
// §17e PACT UI (0.97.23) — the hub's Pact box and Pact screen, the in-run badge and Deadline
// torch, the pause line and the summary line. All content stays on the floor (40-1240 × 64-656).
// =====================================================================================
const ROMAN = ['', 'I', 'II', 'III'];
function pactRecordText(w) {
  const b = weaponBest(w);   // 0.97.41: base or variant, whichever is higher (level first)
  return b ? `Pact ${b.lv} · ${fmtTime(b.time)}${b.variant ? ' · ' + VARIANT_BY_ID[b.variant].name : ''}` : 'no victory yet';
}
// hub, under the weapons (replaces the Runs / Victories / Best box once the Pact is open)
function drawPactBox(x, y, w, h) {
  const D = Save.data, lv = pactLevel(), over = Input.mouseX >= x && Input.mouseX <= x + w && Input.mouseY >= y && Input.mouseY <= y + h;
  UI.buttons.push({ x, y, w, h, onClick: () => { G.pactOpen = true; G.pactHover = null; Sfx.play('ui'); } });
  roundRectPath(ctx, x, y, w, h, 12); ctx.fillStyle = over ? 'rgba(40,22,30,0.95)' : 'rgba(26,14,24,0.92)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = lv ? `rgba(255,120,110,${over ? 0.9 : 0.6})` : `rgba(130,110,210,${over ? 0.7 : 0.35})`; ctx.stroke();
  text('THE PACT', x + 16, y + 18, 11, '#ff9a8a', 'left', '800');
  text(`Runs ${D.stats.runs} · Victories ${D.stats.wins}`, x + w - 16, y + 18, 11, COLORS.uiDim, 'right', '700');
  titleText(String(lv), x + 34, y + 54, 32, lv ? '#ffd6cc' : COLORS.ui, 'center');
  text(lv ? `Embers ×${pactEmberMultOf(lv).toFixed(1)}` : 'the plain game', x + 70, y + 43, 13, lv ? '#ffc56b' : COLORS.uiDim, 'left', '700');
  fitText(`${WEAPON_NAMES[D.weapon] || 'Blade'} best: ${pactRecordText(D.weapon)}`, x + 70, y + 62, w - 86 - 70, 12, COLORS.ui, 'left', '600');
  text(over ? 'Set the Pact ›' : 'Set ›', x + w - 16, y + 62, 11, over ? '#ffd6cc' : COLORS.uiDim, 'right', '700');
}
const WEAPON_NAMES = { blade: 'Blade', bow: 'Bow', staff: 'Staff' };

// the Pact screen (modal over the hub)
const PACT_UI = { x: 60, y: 80, w: 1160, h: 560, row0: 166, rowH: 54, pipX: 700, pipGap: 40, side: 900 };
function drawPactScreen() {
  const U = PACT_UI, lv = pactLevel();
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.78)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, U.x, U.y, U.w, U.h, 16); ctx.fillStyle = 'rgba(20,10,22,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,110,110,0.55)'; ctx.stroke();
  ctx.save(); ctx.shadowColor = 'rgba(255,90,90,0.5)'; ctx.shadowBlur = 16; titleText('THE PACT', U.x + 30, U.y + 44, 30, '#ffe0d8', 'left'); ctx.restore();
  text('Bind the deep to harder rules. Every rank adds to the Pact level; the level multiplies the Embers you bank.', U.x + 30, U.y + 72, 13, COLORS.uiDim, 'left', '500');
  G.pactHover = null;
  PACT.forEach((m, i) => {
    const cy = U.row0 + i * U.rowH + U.rowH / 2, r = pactRank(m.id), rx = U.x + 18, rw = U.side - U.x - 36;
    const over = Input.mouseX >= rx && Input.mouseX <= rx + rw && Input.mouseY >= cy - U.rowH / 2 + 3 && Input.mouseY <= cy + U.rowH / 2 - 3;
    if (over) G.pactHover = m.id;
    roundRectPath(ctx, rx, cy - U.rowH / 2 + 3, rw, U.rowH - 6, 10);
    ctx.fillStyle = r ? `rgba(${m.rgb},${over ? 0.16 : 0.10})` : over ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)'; ctx.fill();
    if (r) { ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${m.rgb},0.45)`; ctx.stroke(); }
    drawPactIcon(m.id, rx + 26, cy, 12, r > 0);
    text(m.name, rx + 52, cy - 8, 16, r ? '#ffffff' : COLORS.ui, 'left', '700');
    text(`${m.cost} per rank`, rx + 52 + Math.min(170, measureW(m.name, 16, '700')) + 12, cy - 8, 11, COLORS.uiDim, 'left', '600');
    fitText(r ? m.desc(r) : 'Rank I: ' + m.desc(1), rx + 52, cy + 13, U.pipX - rx - 52 - 40, 12, r ? COLORS.ui : COLORS.uiDim, 'left', r ? '600' : '500');
    // rank pips: click a pip to set that rank, click the current one to lower it by one
    for (let k = 1; k <= 3; k++) {
      const px = U.pipX + (k - 1) * U.pipGap, can = k <= m.max;
      if (!can) { text('–', px, cy + 1, 13, 'rgba(200,190,230,0.25)', 'center', '700'); continue; }
      const pov = Math.abs(Input.mouseX - px) <= 16 && Math.abs(Input.mouseY - cy) <= 16;
      UI.buttons.push({ x: px - 16, y: cy - 16, w: 32, h: 32, onClick: () => { setPactRank(m.id, r === k ? k - 1 : k); Sfx.play('ui'); } });
      drawDiamond(px, cy, pov ? 12 : 11); ctx.fillStyle = k <= r ? `rgb(${m.rgb})` : 'rgba(255,255,255,0.06)'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${m.rgb},${pov ? 1 : 0.65})`; ctx.stroke();
      text(ROMAN[k], px, cy + 1, 10, k <= r ? '#1a0c12' : `rgba(${m.rgb},0.8)`, 'center', '800');
    }
    text(r ? `+${r * m.cost}` : '', U.pipX + 3 * U.pipGap + 4, cy + 1, 14, '#ffc56b', 'left', '800');
  });
  // right column: level, multiplier, records, the hovered modifier's ranks, buttons
  const sx = U.side + 10, sw = U.x + U.w - 24 - sx;
  text('PACT LEVEL', sx, U.row0 + 6, 11, '#ff9a8a', 'left', '800');
  titleText(String(lv), sx, U.row0 + 52, 44, lv ? '#ffe0d8' : COLORS.ui, 'left');
  text(`of ${PACT_MAX}`, sx + measureW(String(lv), 44, '700') + 14, U.row0 + 50, 13, COLORS.uiDim, 'left', '600');
  text(lv ? `Embers banked ×${pactEmberMultOf(lv).toFixed(1)}` : 'Level 0: the plain game', sx, U.row0 + 78, 14, lv ? '#ffc56b' : COLORS.uiDim, 'left', '700');
  text('BEST VICTORY PER WEAPON', sx, U.row0 + 112, 11, '#ff9a8a', 'left', '800');
  { const gx = sx + sw - 92, gy = U.row0 + 100, gov = Input.mouseX >= gx && Input.mouseX <= gx + 92 && Input.mouseY >= gy && Input.mouseY <= gy + 24;   // 0.97.34: the goals grid (17h)
    roundRectPath(ctx, gx, gy, 92, 24, 7); ctx.fillStyle = gov ? 'rgba(255,224,138,0.22)' : 'rgba(255,224,138,0.10)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,224,138,0.75)'; ctx.stroke();
    text('Goals ›', gx + 46, gy + 13, 12, '#ffe08a', 'center', '800');
    UI.buttons.push({ x: gx, y: gy, w: 92, h: 24, onClick: () => { G.goalsOpen = true; Sfx.play('ui'); } }); }
  PACT_WEAPONS.forEach((w, i) => {
    const yy = U.row0 + 134 + i * 20, b = weaponBest(w);
    text(WEAPON_NAMES[w], sx, yy, 13, weaponUnlocked(w) ? COLORS.ui : COLORS.uiDim, 'left', '700');
    fitText(pactRecordText(w), sx + 64, yy, sw - 64, 13, b ? '#ffffff' : COLORS.uiDim, 'left', b ? '700' : '500');
  });
  if (Pact.data && Pact.data.wins) text(`Victories at Pact 1+: ${Pact.data.wins}`, sx, U.row0 + 200, 11, COLORS.uiDim, 'left', '600');
  const hm = G.pactHover && PACT_BY_ID[G.pactHover];
  if (hm) {
    let yy = U.row0 + 232;
    text(hm.name.toUpperCase(), sx, yy, 11, `rgb(${hm.rgb})`, 'left', '800'); yy += 20;
    ctx.font = `500 12px ${FONT_UI}`;
    for (let k = 1; k <= hm.max; k++) {
      const lines = wrapLines(`${ROMAN[k]}  ${hm.desc(k)}`, sw).slice(0, 3);
      for (const ln of lines) { text(ln, sx, yy, 12, k === pactRank(hm.id) ? '#ffffff' : COLORS.uiDim, 'left', k === pactRank(hm.id) ? '700' : '500'); yy += 16; }
      yy += 5;
    }
  } else text('Point at a modifier to read all its ranks.', sx, U.row0 + 232, 12, COLORS.uiDim, 'left', '500');
  UI.button('pactclear', sx, U.y + U.h - 66, 112, 42, 'Clear', () => { clearPact(); Sfx.play('ui'); });
  UI.button('pactdone', sx + 124, U.y + U.h - 66, sw - 124, 42, 'Done', () => { G.pactOpen = false; Sfx.play('ui'); }, true);
  text('Ranks take effect on your next run.', U.x + 30, U.y + U.h - 22, 11, COLORS.uiDim, 'left', '600');
}
function measureW(str, size, weight) { ctx.font = `${weight} ${size}px ${FONT_UI}`; return ctx.measureText(str).width; }

// in a run: the Pact level and the Deadline torch, top-left on the wall, right of the chamber name
function drawPactHud(x) {
  if (!G.pactLevel) return;
  x = Math.min(x, 300);
  const w = measureW(`PACT ${G.pactLevel}`, 11, '800') + 16;
  roundRectPath(ctx, x, 14, w, 20, 10); ctx.fillStyle = 'rgba(40,14,20,0.8)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,120,110,0.6)'; ctx.stroke();
  text(`PACT ${G.pactLevel}`, x + w / 2, 25, 11, '#ffd6cc', 'center', '800');
  const k = G.room.kind;
  if (!pr('deadline') || (k !== 'combat' && k !== 'fountain')) return;
  const D = CONFIG.pact.deadline, cur = G.deadline && G.deadline.biome === G.biome ? G.deadline : null;
  const lim = cur ? cur.limit : pactAt(D.limit, 'deadline'), t = cur ? lim - cur.t : lim;
  const out = t <= 0, warn = !out && t <= D.warn, pulse = 0.6 + 0.4 * Math.sin(AT * 8);
  const label = out ? `TORCH OUT  −${D.drain} HP/s` : `${fmtTime(Math.ceil(t))} left in biome`, lw = measureW(label, 12, '800') + 34;
  roundRectPath(ctx, x, 39, lw, 20, 10); ctx.fillStyle = 'rgba(20,10,8,0.8)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = out ? 'rgba(255,90,100,0.7)' : 'rgba(255,200,120,0.45)'; ctx.stroke();
  drawTorchGlyph(x + 12, 50, 9, out ? 0 : clamp(t / lim, 0, 1));
  text(label, x + 24, 49, 12, out ? `rgba(255,90,100,${pulse})` : warn ? `rgba(255,170,90,${pulse})` : '#ffd79a', 'left', '800');
}
// one line for the pause screen
function pactSummaryLine(ranks) {
  const parts = PACT.filter(m => ranks[m.id]).map(m => `${m.name} ${ROMAN[ranks[m.id]]}`);
  return parts.join('  ·  ');
}
