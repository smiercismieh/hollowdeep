// --- hub screen ---------------------------------------------------------------------------
function drawUpgradeIcon(id, x, y, s, rgb) {
  ctx.save(); ctx.translate(x, y);
  ctx.globalCompositeOperation = 'lighter'; glow(0, 0, s * 1.6, rgb, 0.35); ctx.globalCompositeOperation = 'source-over';
  circlePath(ctx, 0, 0, s); ctx.fillStyle = 'rgba(12,8,24,0.9)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${rgb},0.9)`; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const k = s * 0.5;
  ctx.beginPath();
  switch (id) {
    case 'vigor': ctx.moveTo(0, k * 0.9); ctx.bezierCurveTo(-k * 1.4, -k * 0.1, -k * 0.7, -k * 1.1, 0, -k * 0.4); ctx.bezierCurveTo(k * 0.7, -k * 1.1, k * 1.4, -k * 0.1, 0, k * 0.9); ctx.fill(); break;
    case 'might': ctx.moveTo(-k, k); ctx.lineTo(k * 0.7, -k * 0.7); ctx.moveTo(k * 0.1, -k); ctx.lineTo(k, -k); ctx.lineTo(k, -k * 0.1); ctx.stroke(); break;
    case 'swiftness': for (let i = 0; i < 2; i++) { ctx.moveTo(-k + i * k * 0.8, -k * 0.8); ctx.lineTo(-k * 0.2 + i * k * 0.8, 0); ctx.lineTo(-k + i * k * 0.8, k * 0.8); } ctx.stroke(); break;
    case 'quickdash': ctx.moveTo(-k, 0); ctx.lineTo(k * 0.4, 0); ctx.moveTo(-k * 0.6, -k * 0.6); ctx.lineTo(k * 0.2, -k * 0.6); ctx.moveTo(-k * 0.6, k * 0.6); ctx.lineTo(k * 0.2, k * 0.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k * 0.4, -k * 0.5); ctx.lineTo(k, 0); ctx.lineTo(k * 0.4, k * 0.5); ctx.closePath(); ctx.fill(); break;
    case 'secondchance': ctx.arc(0, -k * 0.45, k * 0.45, 0, TAU); ctx.moveTo(0, 0); ctx.lineTo(0, k); ctx.moveTo(-k * 0.6, k * 0.3); ctx.lineTo(k * 0.6, k * 0.3); ctx.stroke(); break;
    case 'fortune': ctx.moveTo(k * 0.6, -k * 0.2); ctx.arc(0, -k * 0.2, k * 0.6, 0, Math.PI * 1.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-k * 0.2, -k * 0.95); ctx.lineTo(-k * 0.65, -k * 0.6); ctx.lineTo(-k * 0.1, -k * 0.45); ctx.fill(); ctx.beginPath(); ctx.arc(0, k * 0.65, k * 0.18, 0, TAU); ctx.fill(); break;
    case 'augury': ctx.moveTo(-k, 0); ctx.quadraticCurveTo(0, -k, k, 0); ctx.quadraticCurveTo(0, k, -k, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, k * 0.32, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -k * 1.05); ctx.lineTo(0, -k * 0.7); ctx.moveTo(-k * 0.7, -k * 0.85); ctx.lineTo(-k * 0.5, -k * 0.6); ctx.moveTo(k * 0.7, -k * 0.85); ctx.lineTo(k * 0.5, -k * 0.6); ctx.stroke(); break;   // 0.97.29: an eye with rays
    case 'exile': ctx.rect(-k * 0.55, -k * 0.75, k * 1.1, k * 1.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-k, k); ctx.lineTo(k, -k); ctx.stroke(); break;   // 0.97.29: a struck-through card
    case 'purse': ctx.moveTo(-k * 0.7, -k * 0.2); ctx.lineTo(0, -k); ctx.lineTo(k * 0.7, -k * 0.2); ctx.lineTo(0, k); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-k * 0.7, -k * 0.2); ctx.lineTo(k * 0.7, -k * 0.2); ctx.stroke(); break;   // E2: a shard
    case 'stock': for (let i = 0; i < 4; i++) { ctx.rect(-k + i * k * 0.52, -k * 0.35, k * 0.4, k * 0.7); } ctx.stroke(); break;   // E2: four wares
    case 'sorcery': ctx.arc(0, 0, k * 0.95, 0, TAU); for (let i = 0; i <= 3; i++) { const q = -Math.PI / 2 + i * TAU / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(q) * k * 0.95, Math.sin(q) * k * 0.95); } ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, k * 0.2, 0, TAU); ctx.fill(); break;
    case 'arsenal': ctx.arc(-k * 0.5, 0, k, -1.1, 1.1); ctx.moveTo(-k * 0.5 + Math.cos(1.1) * k, -Math.sin(1.1) * k); ctx.lineTo(-k * 0.5 + Math.cos(1.1) * k, Math.sin(1.1) * k); ctx.moveTo(-k * 0.6, 0); ctx.lineTo(k * 0.9, 0); ctx.stroke(); break;
  }
  ctx.restore();
}

// --- weapon illustrations for the hub cards (0.96: Blade and Bow redrawn, Staff added) ------
// Centred on (x, y), about 76 px across at s = 1. sel = equipped (a slow glint runs along it).
function drawWeaponArt(id, x, y, s = 1, sel = false, t = AT) {
  const rgb = id === 'staff' ? '190,140,255' : '95,243,255';
  ctx.save(); ctx.translate(x, y);
  // medallion behind the weapon
  const mg = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * s);
  mg.addColorStop(0, `rgba(${rgb},${sel ? 0.24 : 0.12})`); mg.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 34 * s, 0, TAU); ctx.fill();
  ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${rgb},${sel ? 0.35 : 0.14})`; ctx.beginPath(); ctx.arc(0, 0, 31 * s, 0, TAU); ctx.stroke();
  ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const O = COLORS.outline;
  if (id === 'blade') {
    ctx.rotate(0.78); ctx.scale(1.08, 1.08);   // tip up and to the right
    // blade: two-tone bevel, a fuller, a slight leaf swell
    const edge = [[0, -36], [4.2, -24], [5, -8], [4, 10]], back = edge.map(([a, b]) => [-a, b]);
    ctx.beginPath(); ctx.moveTo(0, -36); for (const q of edge) ctx.lineTo(...q); for (const q of back.slice().reverse()) ctx.lineTo(...q); ctx.closePath();
    ctx.fillStyle = '#5aa9c9'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = O; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -36); for (const q of back) ctx.lineTo(...q); ctx.lineTo(0, 10); ctx.closePath();
    const bg = ctx.createLinearGradient(-5, 0, 0, 0); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#bdeefc'); ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = 'rgba(30,90,125,0.7)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -20); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-3.6, 8); ctx.lineTo(-4.4, -10); ctx.lineTo(-3.4, -24); ctx.stroke();
    // crossguard with swept quillons and a gem
    const guard = () => { ctx.beginPath(); ctx.moveTo(-15, 7); ctx.quadraticCurveTo(-8, 13.5, 0, 12); ctx.quadraticCurveTo(8, 13.5, 15, 7); };
    guard(); ctx.strokeStyle = O; ctx.lineWidth = 6.5; ctx.stroke();
    const gg = ctx.createLinearGradient(0, 8, 0, 15); gg.addColorStop(0, '#f6dea2'); gg.addColorStop(1, '#a37a3a');
    guard(); ctx.strokeStyle = gg; ctx.lineWidth = 3.8; ctx.stroke();
    for (const sx of [-15, 15]) { ctx.beginPath(); ctx.arc(sx, 7, 2.3, 0, TAU); ctx.fillStyle = '#e8c985'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = O; ctx.stroke(); }
    // grip with a leather wrap, pommel
    roundRectPath(ctx, -2.8, 13, 5.6, 15, 2); ctx.fillStyle = '#5a3d2a'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = O; ctx.stroke();
    ctx.strokeStyle = '#8b6343'; ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-2.6, 15 + i * 3.5); ctx.lineTo(2.6, 17 + i * 3.5); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 31, 4.2, 0, TAU); ctx.fillStyle = '#d9b874'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = O; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 9.5); ctx.lineTo(2.6, 12); ctx.lineTo(0, 14.5); ctx.lineTo(-2.6, 12); ctx.closePath(); ctx.fillStyle = '#7ff0ff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = O; ctx.stroke();
    if (sel) { const u = (t * 0.5) % 1.6; if (u < 1) { ctx.globalCompositeOperation = 'lighter'; glow(-1, lerp(8, -32, u), 9, '220,255,255', 0.7 * Math.sin(u * Math.PI)); } }
  } else if (id === 'bow') {
    ctx.rotate(-0.62); ctx.scale(0.8, 0.8); ctx.translate(-4, 0);   // the arrow points up and to the right
    // limbs: a recurve, the tips flick forward; drawn from the grip out
    const limb = sy => { ctx.moveTo(1, sy * 6); ctx.bezierCurveTo(-6, sy * 16, -13, sy * 28, -9, sy * 37); ctx.quadraticCurveTo(-6, sy * 41, -1, sy * 42); };
    ctx.beginPath(); limb(-1); limb(1); ctx.strokeStyle = O; ctx.lineWidth = 7; ctx.stroke();
    const lg = ctx.createLinearGradient(-12, 0, 2, 0); lg.addColorStop(0, '#7fb4cf'); lg.addColorStop(1, '#eaf8ff');
    ctx.beginPath(); limb(-1); limb(1); ctx.strokeStyle = lg; ctx.lineWidth = 4.2; ctx.stroke();
    ctx.beginPath(); limb(-1); limb(1); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    // string, drawn back with an arrow on it
    const pull = -15 - (sel ? 2 * Math.sin(t * 2) : 0);
    ctx.strokeStyle = 'rgba(235,250,255,0.95)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-8.5, -37.5); ctx.lineTo(pull, 0); ctx.lineTo(-8.5, 37.5); ctx.stroke();
    // grip wrap
    roundRectPath(ctx, -1.5, -7, 6, 14, 2.2); ctx.fillStyle = '#35546d'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = O; ctx.stroke();
    ctx.strokeStyle = '#5f86a3'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-1.2, -4.5 + i * 4.5); ctx.lineTo(4.2, -2.5 + i * 4.5); ctx.stroke(); }
    // the arrow: shaft, steel head, fletching
    ctx.strokeStyle = O; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(pull, 0); ctx.lineTo(30, 0); ctx.stroke();
    ctx.strokeStyle = '#e9fdff'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(28, -4.5); ctx.lineTo(30.5, 0); ctx.lineTo(28, 4.5); ctx.closePath();
    const hg = ctx.createLinearGradient(28, -4, 28, 4); hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, '#8fc4dd'); ctx.fillStyle = hg; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = O; ctx.stroke();
    for (const sy of [-1, 1]) { ctx.beginPath(); ctx.moveTo(pull + 2, 0); ctx.lineTo(pull + 9, 0); ctx.lineTo(pull + 5, sy * 5); ctx.lineTo(pull - 1, sy * 5); ctx.closePath(); ctx.fillStyle = '#5ff3ff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = O; ctx.stroke(); }
    if (sel) { ctx.globalCompositeOperation = 'lighter'; glow(36, 0, 9, '160,250,255', 0.45 + 0.2 * Math.sin(t * 4)); }
  } else {
    // two ribbon tails tied under the head, hanging and swaying (drawn before the turn, so they fall down)
    const ax = Math.cos(-0.78) * 17, ay = Math.sin(-0.78) * 17, sw = Math.sin(t * 2.4) * 2;
    for (const [dx, len] of [[-1, 22], [2, 17]]) {
      ctx.beginPath(); ctx.moveTo(ax + dx - 1.6, ay);
      ctx.quadraticCurveTo(ax + dx - 3 + sw, ay + len * 0.5, ax + dx - 1 + sw * 1.6, ay + len);
      ctx.lineTo(ax + dx + 2.4 + sw * 1.6, ay + len - 1.5);
      ctx.quadraticCurveTo(ax + dx + sw, ay + len * 0.5, ax + dx + 1.6, ay); ctx.closePath();
      ctx.fillStyle = dx < 0 ? '#7a49cc' : '#9a6ae6'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = O; ctx.stroke();
    }
    ctx.rotate(-0.78);   // head up and to the right
    ctx.scale(1.08, 1.08); ctx.translate(-36, 0);
    drawStaffShape(72, sel ? 0.55 + 0.25 * Math.sin(t * 3) : 0.3, false, t);
    ctx.beginPath(); ctx.arc(52.5, -0.5, 3.2, 0, TAU); ctx.fillStyle = '#9a6ae6'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = O; ctx.stroke();   // the knot
    ctx.translate(64, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const q = t * 1.6 + i * TAU / 3; glow(Math.cos(q) * 13, Math.sin(q) * 13 * 0.55, 3.5, '220,190,255', 0.8); }
  }
  ctx.restore();
}

function drawHub() {
  const D = Save.data, M = CONFIG.meta;
  ctx.fillStyle = 'rgba(6,4,14,0.8)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.save(); ctx.shadowColor = 'rgba(95,243,255,0.5)'; ctx.shadowBlur = 18;
  titleText("THE CRYPT'S MOUTH", 60, 108, 32, '#e9fdff', 'left');   // the hub stays on the floor (64-656); only the Ember bank sits on the top wall
  ctx.restore();
  if (TRIAL_ON) fitText('TEST MODE (?unlock=all): every variant can be picked; nothing is bought; runs are tagged in the log.', 60, 140, 760, 14, '#ffb35c', 'left', '800');   // 0.97.64 (decision 014, point 7)
  else titleText('Spend Embers. Choose a class. Descend again.', 60, 140, 15, COLORS.uiDim, 'left', 'italic 500');
  // ember bank: on the top wall (0.88+, Maciej), so the weapon column has room for a third weapon
  drawEmberPill(1236, 32, D.embers, 'EMBERS');
  // --- upgrades grid ---
  text('PERMANENT UPGRADES', 60, 172, 12, COLORS.cyan, 'left', '800');
  const cw = 244, ch = 104, gap = 10, x0 = 60, y0 = 184;   // 0.97.29: 3 x 4 (12 upgrades), floor 184-640
  UPGRADES.forEach((u, i) => {
    const x = x0 + (i % 3) * (cw + gap), y = y0 + Math.floor(i / 3) * (ch + gap);
    const tier = upgradeTier(u.id), costs = upgradeCosts(u.id), cost = upgradeNextCost(u.id), maxed = cost === null, open = upgradeOpen(u.id), afford = !maxed && open && D.embers >= cost;
    const flash = G.hubFlash && G.hubFlash.id === u.id ? Math.max(0, 1 - G.hubFlash.t / 0.6) : 0;
    roundRectPath(ctx, x, y, cw, ch, 12);
    ctx.fillStyle = 'rgba(18,13,34,0.92)'; ctx.fill();
    ctx.lineWidth = 1.5 + flash * 2; ctx.strokeStyle = flash > 0 ? `rgba(${u.fam},${0.5 + flash * 0.5})` : maxed ? `rgba(${u.fam},0.55)` : 'rgba(130,110,210,0.35)'; ctx.stroke();
    ctx.save(); if (!open) ctx.globalAlpha = 0.5;
    drawUpgradeIcon(u.id, x + 28, y + 25, 15, u.fam);
    text(u.name, x + 54, y + 20, 16, '#ffffff', 'left', '700');
    // tier pips
    for (let k = 0; k < costs.length; k++) {
      drawDiamond(x + 60 + k * 15, y + 36, 5);
      ctx.fillStyle = k < tier ? `rgb(${u.fam})` : 'rgba(255,255,255,0.08)'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${u.fam},0.7)`; ctx.stroke();
    }
    ctx.font = `500 12px ${FONT_UI}`;
    const now = tier > 0 ? 'Now: ' + u.per(tier) : 'Not owned';
    fitText(now, x + 14, y + 52, cw - 28, 12, tier > 0 ? COLORS.ui : COLORS.uiDim, 'left', '600');
    if (!maxed) fitText('Next: ' + u.step(tier), x + 14, y + 66, cw - 28, 12, COLORS.uiDim, 'left', '500');
    ctx.restore();
    // buy button (clear gap under the text block)
    const bx = x + 14, by = y + ch - 25, bw = cw - 28, bh = 20;
    if (!open) {   // 0.97.29: a Pact gate (decision 001)
      roundRectPath(ctx, bx, by, bw, bh, 7); ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(190,140,255,0.45)'; ctx.stroke();
      text(`Win at Pact ${upgradeGate(u.id)} to unlock`, x + cw / 2, by + bh / 2 + 1, 12, '#d6b8ff', 'center', '800');
    } else if (maxed) {
      text('MAXED', x + cw / 2, by + bh / 2 + 1, 12, `rgb(${u.fam})`, 'center', '800');
    } else {
      UI.buttons.push({ x: bx, y: by, w: bw, h: bh, onClick: () => buyUpgrade(u.id) });
      const over = Input.mouseX >= bx && Input.mouseX <= bx + bw && Input.mouseY >= by && Input.mouseY <= by + bh;
      roundRectPath(ctx, bx, by, bw, bh, 7);
      ctx.fillStyle = afford ? (over ? 'rgba(255,190,100,0.28)' : 'rgba(255,190,100,0.14)') : 'rgba(255,255,255,0.04)'; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = afford ? 'rgba(255,197,107,0.8)' : 'rgba(255,255,255,0.15)'; ctx.stroke();
      ctx.save(); ctx.globalAlpha = afford ? 1 : 0.5;
      drawRewardIcon('ember', x + cw / 2 - 26, by + bh / 2, 6);
      text(`Buy  ${cost}`, x + cw / 2 - 14, by + bh / 2 + 1, 13, afford ? '#ffd79a' : COLORS.uiDim, 'left', '800');
      ctx.restore();
    }
  });
  // --- class select (0.97.64, decision 014): one card per class; a click opens its variant panel (drawClassPanel) ---
  const wx = 860, ww = 360;
  text('CLASS', wx, 172, 12, COLORS.cyan, 'left', '800');
  const weapons = CLASS_IDS().map(c => classWeapon(c)).map(id => ({ id, cls: weaponClass(id), name: className(weaponClass(id)), desc: WEAPON_DESC[id] }))
    .map(w => ({ ...w, locked: !weaponUnlocked(w.id), req: WEAPON_UNLOCK[w.id] && UPGRADES.find(u => u.id === WEAPON_UNLOCK[w.id]).name }));
  weapons.forEach((w, i) => {
    const y = 186 + i * 92, h = 82, sel = D.weapon === w.id;
    const over = Input.mouseX >= wx && Input.mouseX <= wx + ww && Input.mouseY >= y && Input.mouseY <= y + h;
    UI.buttons.push({ x: wx, y, w: ww, h, onClick: () => { if (w.locked) { Sfx.play('block'); return; } setWeapon(w.id); G.classOpen = w.id; G.pactOpen = false; } });
    roundRectPath(ctx, wx, y, ww, h, 12);
    ctx.fillStyle = sel ? 'rgba(30,70,90,0.85)' : over && !w.locked ? 'rgba(30,24,54,0.95)' : 'rgba(18,13,34,0.92)'; ctx.fill();
    ctx.lineWidth = sel ? 2.5 : 1.5; ctx.strokeStyle = sel ? COLORS.cyan : 'rgba(130,110,210,0.35)'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = w.locked ? 0.45 : 1;
    drawWeaponArt(w.id, wx + 44, y + h / 2, 1, sel && !w.locked);   // 0.96: proper illustrations
    const vid = w.locked ? null : chosenVariant(w.id), V = vid && VARIANT_BY_ID[vid];   // the card shows the equipped variant (Ola, Agnieszka)
    text(w.name, wx + 84, y + 24, 20, '#ffffff', 'left', '700', FONT_TITLE);
    fitText(`${WEAPON_NAMES[w.id]} · ${V ? V.name : 'Base'}`, wx + 84, y + 45, ww - 190, 13, V ? '#ffe08a' : COLORS.ui, 'left', '700');
    fitText(V ? withKeys(V.line) : w.desc, wx + 84, y + 64, ww - 100, 12, COLORS.uiDim, 'left', '500');
    ctx.restore();
    if (w.locked) text('Requires ' + w.req, wx + ww - 16, y + 28, 11, '#ffc56b', 'right', '800');
    else { if (sel) text('EQUIPPED', wx + ww - 16, y + 24, 11, COLORS.cyan, 'right', '800'); text('Variants ›', wx + ww - 16, y + 45, 11, over ? '#ffe08a' : COLORS.uiDim, 'right', '700'); }
  });
  // --- record ---
  const s = D.stats, ry = 186 + weapons.length * 92;   // right under the weapons; 3 weapons still clear Descend
  if (pactUnlocked()) drawPactBox(wx, ry, ww, 76);   // 0.97.23: after the first victory the record box becomes the Pact (17e)
  else {
  roundRectPath(ctx, wx, ry, ww, 76, 12); ctx.fillStyle = 'rgba(18,13,34,0.92)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(130,110,210,0.35)'; ctx.stroke();
  const best = progressLabel(s.bestDepth);
  [['Runs', String(s.runs)], ['Victories', String(s.wins)], ['Best', s.runs ? best : '—']].forEach(([k, v], i) => {
    const cx = wx + 60 + i * 120;
    fitText(v, cx, ry + 32, 112, i === 2 ? 15 : 22, '#ffffff', 'center', '800');
    text(k, cx, ry + 56, 11, COLORS.uiDim, 'center', '700');
  });
  }
  // --- descend ---
  const wk = pactUnlocked();   // 0.97.36: the Weekly Descent (07e), after the first victory
  UI.button('descend', wx, 556, wk ? ww - 120 : ww, 60, pactUnlocked() && pactLevel() ? `Descend  ·  Pact ${pactLevel()}` : 'Descend', startGame, true);
  if (wk) UI.button('weekly', wx + ww - 110, 556, 110, 60, 'Weekly', () => { G.weekOpen = true; G.pactOpen = false; Sfx.play('ui'); });
  const ngo = pactUnlocked() ? nextGoal() : null;   // 0.97.37: one line with the next goal (decision 004, Ola); the grid is on the Pact screen
  fitText(ngo ? `Enter to descend  ·  Next goal: ${ngo.row.name} at Pact ${ngo.step}` : 'Enter to descend', wx + ww / 2, 634, ww, 11, ngo ? '#ffe08a' : COLORS.uiDim, 'center', '600');
  // --- footer: reset + title ---
  // utilities on the bottom wall strip (656-720), the floor is kept for upgrades and weapons
  UI.button('title2', 60, 671, 120, 34, 'Menu', quitToTitle);
  UI.button('reset', 192, 671, 140, 34, 'Reset save', () => { G.hubConfirm = true; });
  UI.button('settings1', 344, 671, 130, 34, 'Settings', openSettings);
  const nLog = RunLog.count();
  UI.button('exportlog', 486, 671, 170, 34, `Export log (${nLog})`, () => RunLog.export());
  if (LAB_ON) UI.button('lab', 668, 671, 100, 34, 'Lab', () => { G.labOpen = true; G.pactOpen = false; });   // 0.97.26: only with ?lab=1 (18b)
  text('v' + VERSION, 1236, 688, 12, COLORS.uiDim, 'right', '700');
  if (!Save.persistent) fitText('Your browser blocks storage here, so progress lasts only until this tab closes.', 672, 688, 500, 12, '#ffb3be', 'left', '600');
  if (G.classOpen && !G.hubConfirm) drawClassPanel(G.classOpen);   // 0.97.64 (decision 014)
  else if (G.weekOpen && !G.hubConfirm) drawWeekScreen();   // 0.97.36 (07e)
  else if (G.pactOpen && G.goalsOpen && !G.hubConfirm) drawGoalsScreen();   // 0.97.34 (17h)
  else if (G.pactOpen && !G.hubConfirm) drawPactScreen();   // 0.97.23 (17e)
  else if (G.labOpen && LAB_ON && !G.hubConfirm) drawLabScreen();   // 0.97.26 (18b)
  // --- reset confirmation ---
  if (G.hubConfirm) {
    UI.buttons.length = 0;
    ctx.fillStyle = 'rgba(4,2,10,0.75)'; ctx.fillRect(0, 0, 1280, 720);
    roundRectPath(ctx, 400, 240, 480, 200, 16); ctx.fillStyle = 'rgba(24,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,90,110,0.6)'; ctx.stroke();
    titleText('Erase all progress?', 640, 286, 26, '#ffd6dc', 'center');
    text('Embers, upgrades and records will be lost for good.', 640, 324, 14, COLORS.uiDim, 'center', '500');
    UI.button('erase', 440, 362, 190, 48, 'Erase', () => { Save.reset(); Pact.reset(); G.hubConfirm = false; G.pactOpen = false; toast('Save erased'); });   // 0.97.23: the Pact's ranks and records go too
    UI.button('cancel', 650, 362, 190, 48, 'Cancel', () => { G.hubConfirm = false; }, true);
  }
}


// --- class panel (0.97.64, decision 014): the class's three variants side by side (base + slots 2 and 3) --------------------
// Functional pass from existing parts (Maciej: the final look comes later from prototypes). The strip under each card shows that
// variant's own record (runs, wins, best Pact) and the next unlock with progress; the per-variant talent tree (HD-045) will live there.
const WEAPON_DESC = { blade: '3-hit combo · Special: lunge + spinning burst', bow: 'Hold to charge (×2, pierces) · Special: fan of 3', staff: 'Bolt bursts build Charge · Special: rune that erupts' };
const BASE_DEF = { blade: 'Defence: armour while swinging', bow: 'Defence: distance', staff: 'Defence: distance and area' };
const VAR_DEF = { shield: 'Defence: a raised shield', range: 'Defence: distance', traps: 'Defence: distance and traps', decoy: 'Defence: a decoy (vanish)', heavy: 'Defence: armour while winding, staggers', ally: 'Defence: a demon that fights beside you', area: 'Defence: distance and area' };
const BASE_LONG = { blade: 'A three-hit combo with a wide arc; the third hit lunges and knocks back. RMB lunges toward the cursor and ends in a spinning burst. Swings take less damage.',
  bow: 'Tap for quick arrows or hold to charge a double-damage shot that pierces every foe in its line. RMB fires a fan of three arrows.',
  staff: 'Hold for bursts of bolts; every bolt that lands builds Charge. RMB sets a rune at the cursor that erupts after a moment and spends the Charge.' };
function drawClassPanel(w) {
  const x0 = 70, y0 = 84, W = 1140, H = 552, c = weaponClass(w), D = Save.data;
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, x0, y0, W, H, 16); ctx.fillStyle = 'rgba(14,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.45)'; ctx.stroke();
  titleText(className(c).toUpperCase(), x0 + 30, y0 + 44, 30, '#e9fdff', 'left');
  text(`${WEAPON_NAMES[w]}  ·  choose a variant; each plays by its own rules`, x0 + 30, y0 + 72, 13, COLORS.uiDim, 'left', '500');
  drawEmberPill(x0 + W - 30, y0 + 40, D.embers, 'EMBERS');
  const cur = chosenVariant(w), cw = 352, gap = 18, cy = y0 + 100, ch = 312;
  for (let slot = 1; slot <= 3; slot++) {
    const V = slot === 1 ? null : variantInSlot(w, slot), cx = x0 + 30 + (slot - 1) * (cw + gap);
    const exists = slot === 1 || !!V, open = slot === 1 || (V && variantOpen(V.id)), on = exists && (V ? cur === V.id : !cur);
    roundRectPath(ctx, cx, cy, cw, ch, 12);
    ctx.fillStyle = on ? 'rgba(30,70,90,0.85)' : 'rgba(18,13,34,0.92)'; ctx.fill();
    ctx.lineWidth = on ? 2.5 : 1.5; ctx.strokeStyle = on ? COLORS.cyan : !exists ? 'rgba(255,255,255,0.10)' : open ? 'rgba(130,110,210,0.45)' : 'rgba(190,140,255,0.4)'; ctx.stroke();
    text(slot === 1 ? 'BASE' : `VARIANT ${slot === 2 ? 'II' : 'III'}`, cx + 18, cy + 24, 11, on ? COLORS.cyan : COLORS.uiDim, 'left', '800');
    if (!exists) {
      fitText('In development', cx + cw / 2, cy + ch / 2, cw - 40, 16, COLORS.uiDim, 'center', '700');
      continue;
    }
    ctx.save(); if (!open) ctx.globalAlpha = 0.55;
    drawWeaponArt(w, cx + cw - 52, cy + 52, 0.9, on);
    titleText(V ? V.name : WEAPON_NAMES[w], cx + 18, cy + 58, 24, '#ffffff', 'left');
    fitText(V ? VAR_DEF[V.def] || '' : BASE_DEF[w], cx + 18, cy + 84, cw - 110, 12, '#9fe7ff', 'left', '700');
    ctx.font = `500 13px ${FONT_UI}`;
    const lines = wrapLines(withKeys(V ? V.long : BASE_LONG[w]), cw - 36).slice(0, 7);
    lines.forEach((l, i) => text(l, cx + 18, cy + 118 + i * 19, 13, COLORS.ui, 'left', '500'));
    ctx.restore();
    // state / action at the card's foot
    const bx = cx + 18, by = cy + ch - 52, bw = cw - 36, bh = 36;
    if (on) text('EQUIPPED', cx + cw / 2, by + bh / 2 + 1, 14, COLORS.cyan, 'center', '800');
    else if (open) UI.button('cv' + slot, bx, by, bw, bh, 'Equip', () => { setVariant(w, V ? V.id : null); G.classOpen = null; });
    else if (variantEligible(V.id) && !TRIAL_ON) {
      const pr = variantGate(V.id).price, can = D.embers >= pr;
      UI.button('cv' + slot, bx, by, bw, bh, can ? `Unlock  ·  ${pr} Embers` : `Unlock: ${pr} Embers (you have ${D.embers})`, () => { if (buyVariant(V.id)) toast(`${V.name} unlocked`); }, can);
    } else fitText(variantLockText(V.id), cx + cw / 2, by + bh / 2 + 1, bw, 13, '#d6b8ff', 'center', '800');
    // the variant's own record (Iga, Tomasz: filled now; the talent tree comes here later, HD-045)
    const sy = cy + ch + 10, sh = 64, pg = variantProg(w, V ? V.id : null), rec = Pact.data && (V ? (Pact.data.bestV || {})[V.id] : Pact.data.best[w]);
    roundRectPath(ctx, cx, sy, cw, sh, 10); ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();
    fitText(`Runs ${pg.runs}  ·  Wins ${pg.wins}  ·  ${rec ? `Best: Pact ${rec.lv} in ${fmtTime(rec.time)}` : 'No victory yet'}`, cx + 16, sy + 22, cw - 32, 13, rec ? '#ffe08a' : COLORS.ui, 'left', '700');
    const g = V && variantGate(V.id), best = classBest(w);
    fitText(V && !open ? `Best ${className(c)} win: ${best >= 0 ? 'Pact ' + best : 'none'}  ·  needs Pact ${g.pact}` : V && TRIAL_ON && !(variantEligible(V.id) && (g.price === 0 || variantBought(V.id))) ? 'Open for testing only (?unlock=all)' : 'Open',
      cx + 16, sy + 45, cw - 32, 12, V && !open ? '#c9a8ff' : COLORS.uiDim, 'left', '600');
  }
  UI.button('classback', x0 + W - 230, y0 + H - 58, 200, 42, 'Back', () => { G.classOpen = null; Sfx.play('ui'); }, true);
}
