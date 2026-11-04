// --- 0.97.34 (night decision 004): the goals grid, a modal opened from the Pact screen -------------------------------
// Rows: every weapon, base and variant. Columns: Pact thresholds (CONFIG.goals.steps). A cell is lit when the row's best
// victory reached it; the lowest unlit cell of each open row is its next goal. Pure reading of the Pact records (no RNG, no save).
function goalBest(w, v) {   // best victory level of a weapon (v = null) or a variant, -1 = none
  const b = Pact.data && (v ? (Pact.data.bestV || {})[v] : Pact.data.best[w]);
  return b ? b.lv : -1;
}
function goalRows() {
  const rows = [];
  for (const w of PACT_WEAPONS) {
    rows.push({ w, v: null, name: WEAPON_NAMES[w], open: weaponUnlocked(w), why: weaponUnlocked(w) ? '' : `needs ${UPGRADES.find(u => u.id === WEAPON_UNLOCK[w]).name}` });
    if (CONFIG.variants.on) for (const V of variantsOf(w)) rows.push({ w, v: V.id, name: `${WEAPON_NAMES[w]} · ${V.name}`, open: variantOpen(V.id), why: variantOpen(V.id) ? '' : variantLockText(V.id) });   // 0.97.71 (decision 016, B2): no lower-casing (proper nouns)   // 0.97.64: every variant of the class
  }
  return rows;
}
// the next goal over all open rows: the lowest threshold still unlit (ties: the first row)
function nextGoal() {
  let best = null;
  for (const r of goalRows()) {
    if (!r.open) continue;
    const lv = goalBest(r.w, r.v), step = CONFIG.goals.steps.find(s => s > lv);
    if (step === undefined) continue;
    if (!best || step < best.step) best = { step, row: r };
  }
  return best;
}
let goalsPage = 'pact';   // 0.97.50: 'pact' (the grid) or 'feats' (decision 009)
function drawGoalsScreen() {
  if (goalsPage === 'feats' && CONFIG.feats.on) { drawFeatsPage(); return; }
  const S = CONFIG.goals.steps, x0 = 90, y0 = 96, W = 1100, H = 520;
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(20,10,22,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,110,110,0.55)'; ctx.stroke();
  titleText('GOALS', x0 + 30, y0 + 44, 30, '#ffe0d8', 'left');
  text('Win with each weapon and variant at a higher Pact. A lit cell = a win at that level or above.', x0 + 30, y0 + 72, 13, COLORS.uiDim, 'left', '500');
  const rows = goalRows(), nameW = 230, cx0 = x0 + 30 + nameW, cw = Math.floor((W - 60 - nameW) / S.length), ry0 = y0 + 132, rh = Math.min(44, Math.floor((H - 70 - 132) / Math.max(1, rows.length)));   // 0.97.64: up to 9 rows (3 classes x 3) above the buttons
  S.forEach((s, j) => text(s ? `Pact ${s}` : 'Any win', cx0 + j * cw + cw / 2, ry0 - 18, 12, '#ff9a8a', 'center', '800'));
  const ng = nextGoal();
  rows.forEach((r, i) => {
    const y = ry0 + i * rh, lv = goalBest(r.w, r.v), next = r.open ? S.find(s => s > lv) : undefined;
    fitText(r.name, x0 + 30, y + rh / 2, nameW - 12, 14, r.open ? (r.v ? '#ffe08a' : '#ffffff') : COLORS.uiDim, 'left', '700');
    S.forEach((s, j) => {
      const cx = cx0 + j * cw + 4, cy = y + 5, w = cw - 8, h = rh - 10, lit = lv >= s, isNext = next === s, isGoal = ng && ng.row === r && ng.step === s;
      roundRectPath(ctx, cx, cy, w, h, 8);
      ctx.fillStyle = lit ? 'rgba(255,190,120,0.30)' : 'rgba(255,255,255,0.03)'; ctx.fill();
      ctx.lineWidth = isGoal ? 2.5 : 1; ctx.strokeStyle = isGoal ? '#ffe08a' : isNext ? 'rgba(255,224,138,0.55)' : lit ? 'rgba(255,190,120,0.7)' : 'rgba(255,255,255,0.10)'; ctx.stroke();
      if (lit) text('✓', cx + w / 2, cy + h / 2 + 1, 15, '#ffe0c0', 'center', '800');
      else if (isNext) text('next', cx + w / 2, cy + h / 2 + 1, 11, '#ffe08a', 'center', '700');
    });
    if (!r.open) { ctx.fillStyle = 'rgba(20,10,22,0.6)'; ctx.fillRect(cx0, y + 3, cw * S.length, rh - 6); fitText(r.why, cx0 + cw * S.length / 2, y + rh / 2, cw * S.length - 20, 12, '#c9a8ff', 'center', '700'); }
  });
  const by = y0 + H - 60;
  fitText(ng ? (ng.step ? `Next goal: win with the ${ng.row.name} at Pact ${ng.step} or higher.` : `Next goal: a win with the ${ng.row.name}.`) : 'Every open goal is done.', x0 + 30, by + 21, W - 320, 14, '#ffe08a', 'left', '700');
  if (CONFIG.feats.on) UI.button('goalsfeats', x0 + W - 440, by, 190, 42, 'Feats ›', () => { goalsPage = 'feats'; Sfx.play('ui'); });
  UI.button('goalsdone', x0 + W - 230, by, 200, 42, 'Back', () => { G.goalsOpen = false; Sfx.play('ui'); }, true);
}
// 0.97.50 (decision 009): feats per weapon (clean kill per boss at Pact >= minPact, swift win) and a mastery line; no power
const FEAT_COLS = ['The Hollow Warden', 'The Kiln Colossus', 'The Thornmother', 'The Eclipsed King'];
function drawFeatsPage() {
  const C = CONFIG.feats, x0 = 90, y0 = 96, W = 1100, H = 520;
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(20,10,22,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,110,110,0.55)'; ctx.stroke();
  titleText('FEATS', x0 + 30, y0 + 44, 30, '#ffe0d8', 'left');
  fitText(`At Pact ${C.minPact}+: beat a boss taking little damage (Blade ${C.clean.blade}, Bow ${C.clean.bow}, Staff ${C.clean.staff}), or win in under ${fmtTime(C.swift)}. No power, just proof.`, x0 + 30, y0 + 72, W - 60, 13, COLORS.uiDim, 'left', '500');
  const nameW = 250, cols = FEAT_COLS.length + 1, cx0 = x0 + 30 + nameW, cw = Math.floor((W - 60 - nameW) / cols), rh = 74, ry0 = y0 + 132;
  FEAT_COLS.forEach((n, j) => fitText(n, cx0 + j * cw + cw / 2, ry0 - 18, cw - 8, 12, '#ff9a8a', 'center', '800'));
  fitText(`Win < ${fmtTime(C.swift)}`, cx0 + FEAT_COLS.length * cw + cw / 2, ry0 - 18, cw - 8, 12, '#ff9a8a', 'center', '800');
  PACT_WEAPONS.forEach((w, i) => {
    const y = ry0 + i * rh, open = weaponUnlocked(w), f = (Pact.data && Pact.data.feats && Pact.data.feats[w]) || { c: [0, 0, 0, 0], s: 0 };
    const m = (Pact.data && Pact.data.mastery && Pact.data.mastery[w]) || { r: 0, wn: 0, b: 0 }, best = weaponBest(w);
    fitText(WEAPON_NAMES[w], x0 + 30, y + 26, nameW - 12, 16, open ? '#ffffff' : COLORS.uiDim, 'left', '700');
    fitText(`runs ${m.r} · wins ${m.wn} · bosses ${m.b} · best Pact ${best ? best.lv : '–'}`, x0 + 30, y + 50, nameW - 12, 12, COLORS.uiDim, 'left', '600');
    const lit = f.c.concat([f.s]);
    lit.forEach((on, j) => {
      const cx = cx0 + j * cw + 4, cy = y + 10, cwid = cw - 8, h = rh - 20;
      roundRectPath(ctx, cx, cy, cwid, h, 8);
      ctx.fillStyle = on ? 'rgba(255,190,120,0.30)' : 'rgba(255,255,255,0.03)'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = on ? 'rgba(255,190,120,0.7)' : 'rgba(255,255,255,0.10)'; ctx.stroke();
      if (on) text('✓', cx + cwid / 2, cy + h / 2 + 1, 17, '#ffe0c0', 'center', '800');
    });
    if (!open) { ctx.fillStyle = 'rgba(20,10,22,0.6)'; ctx.fillRect(cx0, y + 6, cw * cols, rh - 12); }
  });
  const by = y0 + H - 60, n = PACT_WEAPONS.reduce((s, w) => { const f = Pact.data && Pact.data.feats && Pact.data.feats[w]; return s + (f ? f.c.filter(Boolean).length + (f.s ? 1 : 0) : 0); }, 0);
  fitText(`${n} of ${PACT_WEAPONS.length * cols} feats. Bosses beaten count in lost runs too.`, x0 + 30, by + 21, W - 520, 14, '#ffe08a', 'left', '700');
  UI.button('featsback', x0 + W - 440, by, 190, 42, '‹ Pact grid', () => { goalsPage = 'pact'; Sfx.play('ui'); });
  UI.button('goalsdone', x0 + W - 230, by, 200, 42, 'Back', () => { G.goalsOpen = false; goalsPage = 'pact'; Sfx.play('ui'); }, true);
}
