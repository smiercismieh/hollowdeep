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
    const V = CONFIG.variants.on ? variantOf(w) : null;
    if (V) rows.push({ w, v: V.id, name: `${WEAPON_NAMES[w]} · ${V.name}`, open: variantUnlocked(w), why: variantUnlocked(w) ? '' : `win at Pact ${CONFIG.variants.unlockPact}` });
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
function drawGoalsScreen() {
  const S = CONFIG.goals.steps, x0 = 90, y0 = 96, W = 1100, H = 520;
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(20,10,22,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,110,110,0.55)'; ctx.stroke();
  titleText('GOALS', x0 + 30, y0 + 44, 30, '#ffe0d8', 'left');
  text('Win with each weapon and variant at a higher Pact. A lit cell = a victory at that level or above.', x0 + 30, y0 + 72, 13, COLORS.uiDim, 'left', '500');
  const rows = goalRows(), nameW = 230, cx0 = x0 + 30 + nameW, cw = Math.floor((W - 60 - nameW) / S.length), rh = 44, ry0 = y0 + 132;
  S.forEach((s, j) => text(`Pact ${s}`, cx0 + j * cw + cw / 2, ry0 - 18, 12, '#ff9a8a', 'center', '800'));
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
  fitText(ng ? `Next goal: win with the ${ng.row.name} at Pact ${ng.step} or higher.` : 'Every open goal is done.', x0 + 30, by + 21, W - 320, 14, '#ffe08a', 'left', '700');
  UI.button('goalsdone', x0 + W - 230, by, 200, 42, 'Back', () => { G.goalsOpen = false; Sfx.play('ui'); }, true);
}
