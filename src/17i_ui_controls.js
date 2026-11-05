// =====================================================================================
// §17i 0.97.58 (Maciej, HD-042): the Controls screen (rebinding, modal over the title, hub or pause) and the pause
// screen's build view. Bindings themselves live in 03_input.js (BIND_ACTIONS, binds, setBind, keyName).
// =====================================================================================
function openControls(from) { G.settingsOpen = false; G.controlsOpen = true; G.controlsFrom = from || null; G.rebind = null; }
function closeControls() {
  const back = G.controlsFrom === 'settings';
  G.rebind = null; G.controlsOpen = false; G.controlsFrom = null; Sfx.play('ui');
  if (back) openSettings();
}
// 0.97.60 (Maciej, HD-042): Begin only goes to the hub. A new player learns the keys from first-run hints instead (below).
function beginFromTitle() { goHub(); }

// --- first-run hints (0.97.60): one at a time above the player in the first run: move, attack, special, dash. Each goes once the action
// is done; nothing waits or pauses. They use the tip id 'controls' (seen once done; Settings > "Show tips again" brings them back). -----
const TUTORIAL = [
  { id: 'move', keys: () => ['up', 'left', 'down', 'right'].map(a => keyName(binds(a)[0] || binds(a)[1])), label: () => 'Move' },
  { id: 'attack', keys: () => [bindName('attack')], label: () => { const H = WEAPON_HELP[shownWeapon()], V = G.variant && VARIANT_BY_ID[G.variant]; return `Attack  \u00b7  ${attackNote(H, V)}`; } },
  { id: 'special', keys: () => [bindName('special')], label: () => { const V = G.variant && VARIANT_BY_ID[G.variant]; return `Special  \u00b7  ${V ? withKeys(V.line) : WEAPON_HELP[shownWeapon()].spNote}`; } },
  { id: 'dash', keys: () => [bindName('dash')], label: () => 'Dash  \u00b7  untouchable, passes through foes' },
];
const tutorialOn = () => tipOn('controls') && !G.lab && !G.week;
function startTutorial() { G.tutorial = tutorialOn() ? { step: 0, since: AT, move: 0, ok: -9, shownAt: AT } : null; }
function updateTutorial(dt) {
  const T = G.tutorial; if (!T || G.bot) return;
  if (T.ok > 0) {   // the tick on a done step, then the next one
    if (AT - T.ok < CONFIG.ui.hintDoneTime) return;
    T.ok = -9; T.step++; T.since = AT; T.shownAt = AT;
    if (T.step >= TUTORIAL.length) { markTip('controls'); G.tutorial = null; }
    return;
  }
  const id = TUTORIAL[T.step].id, P = HUD_FX.pressAt;
  if (id === 'move') { if (Input.mx || Input.my) T.move += dt; if (T.move >= CONFIG.ui.hintMoveTime) T.ok = AT; }
  else if (id === 'attack' && P.Attack > T.since) T.ok = AT;
  else if (id === 'special' && P.Special > T.since) T.ok = AT;
  else if (id === 'dash' && P.Dash > T.since) T.ok = AT;
}
// 0.97.61 (Maciej, prototype 2): one fixed place, centred above the skill bar, with a pointer to the skill it teaches (whose icon pulses, 17j);
// it fades while the player stands under it. In the first room of the first run the first wave waits until the four steps are done (13).
const TUTORIAL_SLOT = { attack: 'Attack', special: 'Special', dash: 'Dash' };
function tutorialSlot() { const T = G.tutorial; return T && T.ok < 0 && G.state === 'play' && !G.banner && T.step < TUTORIAL.length ? TUTORIAL_SLOT[TUTORIAL[T.step].id] || null : null; }
const tutorialHolds = () => !!G.tutorial && !G.bot && !G.lab && !G.week && G.room && G.room.kind === 'combat' && G.biome === 0 && G.chamber === 1;
function drawTutorial(alpha) {
  const T = G.tutorial, p = G.player; if (!T || !p || p.dead || G.state !== 'play' || G.banner) return;
  const step = TUTORIAL[Math.min(T.step, TUTORIAL.length - 1)], keys = step.keys(), label = step.label(), done = T.ok > 0;
  ctx.font = `700 11px ${FONT_UI}`; const kws = keys.map(k => ctx.measureText(k).width + 12), kw = kws.reduce((a, b) => a + b, 0) + 4 * (keys.length - 1);
  ctx.font = `600 14px ${FONT_UI}`; const lw = Math.min(420, ctx.measureText(label).width);
  const w = 18 + kw + 12 + lw + 18 + 34, h = 36, x = HUD_BOX.mid - w / 2, y = CONFIG.ui.hintY;
  const under = ix(p, alpha) > x - 20 && ix(p, alpha) < x + w + 20 && iy(p, alpha) > y - 30;   // the player is behind it
  const a = clamp((AT - T.shownAt) / 0.2, 0, 1) * (done ? clamp(1 - (AT - T.ok - 0.3) / 0.25, 0, 1) : 1) * (under ? 0.45 : 1);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  obsidianBox(x, y, w, h, 10);
  let kx = x + 18; keys.forEach((k, i) => { keycap(k, kx, y + h / 2); kx += kws[i] + 4; });
  fitText(label, kx + 8, y + h / 2 + 1, lw + 4, 14, done ? '#9ff5c0' : COLORS.ui, 'left', '600');
  const cx = x + w - 20, cy = y + h / 2;
  if (done) { ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx - 2, cy + 4); ctx.lineTo(cx + 6, cy - 5); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#9ff5c0'; ctx.stroke(); }
  else text(`${T.step + 1}/${TUTORIAL.length}`, cx, cy + 1, 11, COLORS.uiDim, 'center', '700');
  const slot = TUTORIAL_SLOT[step.id], sk = HUD_BOX.skills;
  if (slot && sk && !done) {   // a pointer down to the skill
    const sx = sk.x + ['Attack', 'Special', 'Dash'].indexOf(slot) * (SKILL_S + SKILL_GAP) + SKILL_S / 2;
    ctx.beginPath(); ctx.moveTo(sx - 6, y + h + 2); ctx.lineTo(sx + 6, y + h + 2); ctx.lineTo(sx, y + h + 9); ctx.closePath(); ctx.fillStyle = 'rgba(200,194,222,0.85)'; ctx.fill();
  }
  ctx.restore();
}
const FIXED_KEYS = [['Esc', 'pause, close a screen'], ['Enter', 'confirm, descend'], ['1 2 3', 'pick a boon or a ware'], ['R', 'reroll the boons'],
  ['X', 'skip the boons'], ['B', 'exile a boon'], ['C', 'copy the result']];
function drawControls() {
  UI.buttons.length = 0;   // modal: nothing behind it reacts
  ctx.fillStyle = 'rgba(4,2,10,0.76)'; ctx.fillRect(0, 0, 1280, 720);
  const x = 150, y = 76, w = 980, h = 572;
  roundRectPath(ctx, x, y, w, h, 16); ctx.fillStyle = 'rgba(18,13,34,0.97)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.45)'; ctx.stroke();
  titleText('Controls', 640, y + 42, 30, '#e9fdff', 'center');
  const sub = G.controlsFrom === 'first' ? 'Change any key here now, or later from Settings or the pause menu.'
    : 'Click a key to change it, then press a key or a mouse button.  Esc cancels, Backspace clears.';
  fitText(sub, 640, y + 74, w - 80, 13, G.controlsFrom === 'first' ? '#ffe2b0' : COLORS.uiDim, 'center', '500');
  // the table: action | key | second key
  const m = allBinds(), colA = x + 40, colK = x + 230, cw = 136, gap = 10, row0 = y + 112, rh = 40;
  text('ACTION', colA, row0 - 12, 11, COLORS.cyan, 'left', '800');
  text('KEY', colK + cw / 2, row0 - 12, 11, COLORS.cyan, 'center', '800');
  text('SECOND KEY', colK + cw + gap + cw / 2, row0 - 12, 11, COLORS.cyan, 'center', '800');
  BIND_ACTIONS.forEach((a, i) => {
    const cy = row0 + i * rh + rh / 2;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.025)'; ctx.fillRect(colA - 12, cy - rh / 2, colK + 2 * cw + gap + 12 - colA + 12, rh); }
    text(a.name, colA, cy + 1, 15, COLORS.ui, 'left', '600');
    for (let slot = 0; slot < 2; slot++) {
      const bx = colK + slot * (cw + gap), by = cy - 15, bw = cw, bh = 30, code = m[a.id][slot];
      const wait = G.rebind && G.rebind.id === a.id && G.rebind.slot === slot;
      const over = !G.rebind && Input.mouseX >= bx && Input.mouseX <= bx + bw && Input.mouseY >= by && Input.mouseY <= by + bh;
      UI.buttons.push({ x: bx, y: by, w: bw, h: bh, onClick: () => { G.rebind = { id: a.id, slot }; } });
      roundRectPath(ctx, bx, by, bw, bh, 8);
      ctx.fillStyle = wait ? `rgba(95,243,255,${0.22 + 0.12 * Math.sin(AT * 8)})` : over ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = wait ? COLORS.cyan : over ? 'rgba(95,243,255,0.7)' : 'rgba(255,255,255,0.18)'; ctx.stroke();
      fitText(wait ? 'press a key…' : keyName(code), bx + bw / 2, cy + 1, bw - 12, 14, wait ? '#dffcff' : code ? '#ffffff' : COLORS.uiDim, 'center', '800');
    }
    if (!m[a.id][0] && !m[a.id][1] && GAME_BINDS.includes(a.id)) text('unbound', colK + 2 * cw + gap + 10, cy + 1, 11, '#ff8a8a', 'left', '800');
  });
  // right column: what the actions do with this weapon, then the fixed keys
  const rx = x + 640, rw = w - 640 - 40, wpn = shownWeapon(), H = WEAPON_HELP[wpn];
  const vid = G.state === 'pause' ? G.variant : Save.data && Save.data.variants && Save.data.variants[wpn], V = vid && VARIANT_BY_ID[vid];
  let ry = row0 - 12;
  fitText(`WITH THE ${WEAPON_NAMES[wpn].toUpperCase()}${V ? ' · ' + V.name.toUpperCase() : ''}`, rx, ry, rw, 11, COLORS.cyan, 'left', '800');
  ry += 26;
  ctx.font = `500 12px ${FONT_UI}`;
  for (const [act, label, body] of [['attack', 'Attack', attackNote(H, V)], ['special', 'Special', V ? withKeys(V.line) : H.spNote], ['dash', 'Dash', DASH_NOTE]]) {
    fitText(`${label}  ·  ${bindName(act)}`, rx, ry, rw, 14, '#ffffff', 'left', '700'); ry += 18;
    for (const l of wrapLines(body, rw).slice(0, 2)) { text(l, rx, ry, 12, COLORS.uiDim, 'left', '500'); ry += 16; }
    ry += 8;
  }
  ry += 8;
  text('FIXED KEYS', rx, ry, 11, COLORS.cyan, 'left', '800'); ry += 26;
  for (const [k, a] of FIXED_KEYS) { const kw = keycap(k, rx, ry); fitText(a, rx + kw + 10, ry + 1, rw - kw - 10, 12, COLORS.uiDim, 'left', '500'); ry += 25; }
  UI.button('bindReset', x + 40, y + h - 80, 220, 46, 'Reset to defaults', () => { G.rebind = null; resetBinds(); toast('Controls reset to the defaults'); });
  UI.button('bindDone', 640 - 100, y + h - 80, 200, 46, 'Done', closeControls, true);
  text(Save.persistent ? 'Saved with your settings' : 'Storage is blocked: the keys last until the tab closes', 640, y + h - 22, 11, COLORS.uiDim, 'center', '500');
}

// --- pause: the build -------------------------------------------------------------------------------
// The three slots with their skill icon (as on the HUD), the boon's full text and augments; then every passive and combo
// as a compact list (hover for the full text).
function drawBuildView(x, y, w, h) {
  roundRectPath(ctx, x, y, w, h, 16); ctx.fillStyle = 'rgba(16,11,30,0.9)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(130,110,210,0.4)'; ctx.stroke();
  const pad = 24, V = G.variant && VARIANT_BY_ID[G.variant], H = WEAPON_HELP[G.weapon] || WEAPON_HELP.blade;
  text('BUILD', x + pad, y + 26, 13, COLORS.cyan, 'left', '800');
  fitText(`${WEAPON_NAMES[G.weapon] || ''}${V ? ' · ' + V.name : ''}`, x + w - pad, y + 26, 300, 13, COLORS.ui, 'right', '700');
  let hover = null, ry = y + 52, talHover = null;
  const talents = (G.tal || []).map((id, t) => id && { id, t }).filter(Boolean);
  if (talents.length) {   // 0.97.86 (HD-052, Maciej's option A): the picked talents; with none the slots stay where they were
    const cw = (w - 2 * pad - 72) / 3;
    text('TALENTS', x + pad, ry + 9, 11, COLORS.cyan, 'left', '800');
    talents.forEach((p, i) => {
      const cx = x + pad + 72 + i * cw;
      talentIcon(p.id, p.t, 0, cx, ry - 5, 28, false);
      fitText(TALENT_TEXT[p.id][0], cx + 34, ry + 9, cw - 40, 13, '#ffffff', 'left', '700');
      if (Input.mouseX >= cx && Input.mouseX <= cx + cw - 4 && Input.mouseY >= ry - 5 && Input.mouseY <= ry + 23) talHover = { id: p.id, t: p.t, x: cx + 14, y: ry - 5 };
    });
    ry += 38;
  }
  const tx = x + pad + SKILL_S + 18, tw = x + w - pad - tx;
  for (const slot of ['Attack', 'Special', 'Dash']) {
    const o = skillState(slot), b = o.boon, top = ry;
    const note = slot === 'Attack' ? attackNote(H, V) : slot === 'Special' ? (V ? withKeys(V.line) : H.spNote) : DASH_NOTE;
    fitText(`${slot.toUpperCase()}  ·  ${note}`, tx, ry + 6, tw, 11, COLORS.uiDim, 'left', '700');
    ry += 26;
    if (b) {
      const def = BOON_BY_ID[b.id], R = CONFIG.boons.rarities[b.rarity], fam = FAMILIES[def.fam];
      text(def.name, tx, ry, 16, '#ffffff', 'left', '700');
      text(`${R.name} · ${fam.name}`, tx + measureW(def.name, 16, '700') + 12, ry + 1, 12, R.color, 'left', '700');
      ry += 20;
      ry += drawCardInline(b.id, b.rarity, tx, ry, tw, 13);   // 0.97.63: the card text in one line (17l)
      for (const a of (b.augs || [])) {
        const A = AUG_BY_ID[a]; if (!A) continue;
        drawDiamond(tx + 4, ry - 1, 3.5); ctx.fillStyle = fam.color; ctx.fill();
        text(A.name, tx + 14, ry, 12, '#ffe2c4', 'left', '700');
        ry += drawCardInline(a, 0, tx + 22 + measureW(A.name, 12, '700'), ry, tw - 22 - measureW(A.name, 12, '700'), 12) - 1;
      }
    } else { text('No boon in this slot yet', tx, ry, 13, COLORS.uiDim, 'left', '500'); ry += 17; }
    const iy = top + 4;
    drawSkillIcon(slot, x + pad, iy, SKILL_S, Object.assign({}, o, { flash: 0, press: 0 }), false);
    if (b && Input.mouseX >= x + pad && Input.mouseX <= x + pad + SKILL_S && Input.mouseY >= iy && Input.mouseY <= iy + SKILL_S) hover = { b, x: x + pad + SKILL_S / 2, y: iy };
    ry = Math.max(ry, iy + SKILL_S) + 14;
  }
  // passives and combos
  const rest = sortedBoons().filter(b => !isSlotted(b.id));
  ctx.fillStyle = 'rgba(130,110,210,0.25)'; ctx.fillRect(x + pad, ry - 4, w - 2 * pad, 1);
  ry += 18;
  text(rest.length ? `PASSIVES & COMBOS · ${rest.length}` : 'NO PASSIVE OR COMBO BOONS YET', x + pad, ry, 11, COLORS.cyan, 'left', '800');
  if (rest.length) text('hover for details', x + w - pad, ry, 11, COLORS.uiDim, 'right', '500');
  ry += 16;
  const cols = 3, cg = 16, colW = (w - 2 * pad - cg * (cols - 1)) / cols, rowH = 36, room = y + h - 14 - ry, rows = Math.ceil(rest.length / cols);
  if (rows * rowH <= room) {   // a list: icon, name, rarity and family
    rest.forEach((b, i) => {
      const cx = x + pad + (i % cols) * (colW + cg), cy = ry + Math.floor(i / cols) * rowH + rowH / 2, def = BOON_BY_ID[b.id], R = CONFIG.boons.rarities[b.rarity];
      drawBoonObsidian(b, cx + 15, cy, 28);   // 0.97.60: the HUD look (17j)
      fitText(def.name, cx + 38, cy - 7, colW - 40, 13, '#ffffff', 'left', '700');
      fitText(def.fam2 ? `Combo · ${FAMILIES[def.fam].name} + ${FAMILIES[def.fam2].name}` : `${R.name} · ${FAMILIES[def.fam].name}${(b.augs || []).length ? ' · ' + b.augs.length + ' augment' + (b.augs.length > 1 ? 's' : '') : ''}`,
        cx + 38, cy + 9, colW - 40, 11, R.color, 'left', '700');
      if (Input.mouseX >= cx && Input.mouseX <= cx + colW && Input.mouseY >= cy - rowH / 2 && Input.mouseY <= cy + rowH / 2) hover = { b, x: cx + 16, y: cy - 16 };
    });
  } else {   // too many for the list: icons only
    const size = 34, g = 10, per = Math.max(1, Math.floor((w - 2 * pad + g) / (size + g)));
    rest.forEach((b, i) => {
      const cx = x + pad + size / 2 + (i % per) * (size + g), cy = ry + size / 2 + 4 + Math.floor(i / per) * (size + g);
      drawBoonObsidian(b, cx, cy, size);
      if (dist(Input.mouseX, Input.mouseY, cx, cy) < size / 2 + 2) hover = { b, x: cx, y: cy - size / 2 };
    });
  }
  if (hover) boonTooltip(hover.b.id, hover.b.rarity, hover.b.mult, hover.x, hover.y, hover.b.augs);
  if (talHover) talentTip(talHover.id, talHover.t, talHover.x, talHover.y);
}
