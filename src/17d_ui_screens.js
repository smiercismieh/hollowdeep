function drawBanner() {
  const b = G.banner; if (!b) return;
  const t = b.t;
  const a = t < 0.2 ? t / 0.2 : t > b.dur - 0.4 ? (b.dur - t) / 0.4 : 1;
  const s = t < 0.35 ? lerp(1.2, 1, easeOutCubic(t / 0.35)) : 1;
  ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.translate(640, 250); ctx.scale(s, s);
  const g = ctx.createLinearGradient(-440, 0, 440, 0);
  g.addColorStop(0, 'rgba(10,6,22,0)'); g.addColorStop(0.5, 'rgba(10,6,22,0.72)'); g.addColorStop(1, 'rgba(10,6,22,0)');
  ctx.fillStyle = g; ctx.fillRect(-440, -46, 880, 92);
  const lg = ctx.createLinearGradient(-300, 0, 300, 0);
  lg.addColorStop(0, 'rgba(95,243,255,0)'); lg.addColorStop(0.5, 'rgba(95,243,255,0.7)'); lg.addColorStop(1, 'rgba(95,243,255,0)');
  ctx.fillStyle = lg; ctx.fillRect(-300, -46, 600, 1.5); ctx.fillRect(-300, 45, 600, 1.5);
  ctx.shadowColor = 'rgba(95,243,255,0.6)'; ctx.shadowBlur = 16;
  titleText(b.text, 0, -8, 40, '#ffffff', 'center');
  ctx.shadowBlur = 0;
  if (b.sub) titleText(b.sub, 0, 26, 14, COLORS.uiDim, 'center', 'italic 500');
  ctx.restore();
}

// 0.97.20: the door plates moved up next to the doors; toasts step down below them while a middle door is open
function toastShift() { return G.state === 'play' && G.room && G.room.phase === 'open' && (G.doors || []).some(d => Math.abs(d.x - 640) < 160) ? 34 : 0; }
function drawToasts() {
  G.toasts.forEach((t, i) => {
    const a = clamp(Math.min(t.t / 0.15, (t.dur - t.t) / 0.4), 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = `700 13px ${FONT_UI}`;
    const w = ctx.measureText(t.text).width + 28, y = 82 + toastShift() + i * 30;
    roundRectPath(ctx, 640 - w / 2, y - 12, w, 24, 12);
    ctx.fillStyle = 'rgba(16,11,32,0.88)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(95,243,255,0.4)'; ctx.stroke();
    text(t.text, 640, y + 1, 13, COLORS.ui, 'center', '700');
    ctx.restore();
  });
}

function drawTitle() {
  ctx.fillStyle = 'rgba(6,4,14,0.55)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 92px ${FONT_TITLE}`;
  ctx.shadowColor = 'rgba(95,243,255,0.65)'; ctx.shadowBlur = 30;
  const g = ctx.createLinearGradient(0, 86, 0, 166);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#78e6ff');
  ctx.fillStyle = g; ctx.fillText('HOLLOWDEEP', 640, 126);
  ctx.restore();
  text('A nameless wraith claws its way up out of the Sunken Crypt.', 640, 184, 18, COLORS.uiDim, 'center', 'italic 500', FONT_TITLE);
  drawHowToPlay(640, 300);   // 0.97.58 (Maciej, HD-042): only the loop; the keys live on the Controls screen (17i)
  UI.button('begin', 520, 450, 240, 58, 'Begin', beginFromTitle, true);
  // utilities on the bottom wall strip, like the hub footer
  UI.button('settings0', 60, 671, 130, 34, 'Settings', openSettings);
  UI.button('controls0', 200, 671, 130, 34, 'Controls', () => openControls());
  text('v' + VERSION, 1236, 688, 12, COLORS.uiDim, 'right', '700');
  if (Save.wasReset) {   // an incompatible older save was found: say so once
    UI.buttons.length = 0;
    ctx.fillStyle = 'rgba(4,2,10,0.78)'; ctx.fillRect(0, 0, 1280, 720);
    roundRectPath(ctx, 360, 220, 560, 230, 16); ctx.fillStyle = 'rgba(20,14,38,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,197,107,0.6)'; ctx.stroke();
    titleText('A new descent', 640, 262, 26, '#ffe2b0', 'center');
    CONFIG.meta.resetNote
      .forEach((l, i) => text(l, 640, 302 + i * 22, 14, COLORS.ui, 'center', '500'));
    UI.button('saveok', 540, 378, 200, 48, 'Understood', () => { Save.wasReset = false; }, true);
  } else if (Suspend.has()) drawSuspendPanel();   // 0.97.46: a run left by a closed tab (07f)
}
// 0.97.46: Continue / Abandon a run that was left mid-way (closed tab, Back, crash). The hub waits until it is settled.
function drawSuspendPanel() {
  const s = Suspend.read(), ok = Suspend.fits(s), d = Suspend.describe(s), g = s.g;
  const keep = g.week ? 0 : Math.round(Math.floor(Math.max(0, g.runEmbers || 0) * CONFIG.run.deathKeep) * pactEmberMultOf(g.pactLevel || 0));   // what goes to the bank (the Pact multiplies it)
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.78)'; ctx.fillRect(0, 0, 1280, 720);
  const x0 = 330, y0 = 200, w = 620, h = 300;
  roundRectPath(ctx, x0, y0, w, h, 16); ctx.fillStyle = 'rgba(16,12,34,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ok ? 'rgba(95,243,255,0.55)' : 'rgba(255,197,107,0.6)'; ctx.stroke();
  titleText(ok ? 'A run in progress' : `A run from v${s.v}`, 640, y0 + 46, 28, ok ? '#e6f9ff' : '#ffe2b0', 'center');
  fitText(d.where, 640, y0 + 92, w - 60, 18, '#ffffff', 'center', '700');
  fitText(d.info, 640, y0 + 122, w - 60, 13, COLORS.uiDim, 'center', '600');
  const note = ok ? ['Continue: the room you were in starts over, with the HP you entered it with.']
    : ['This build can\u2019t continue it: the game changed since.', 'Giving it up keeps half of the carried Embers, like Abandon.'];
  note.forEach((l, i) => fitText(l, 640, y0 + 156 + i * 20 - (note.length - 1) * 8, w - 60, 13, ok ? COLORS.ui : '#ffd9a0', 'center', '500'));
  const by = y0 + h - 92;
  const abandonLabel = G.suspendConfirm ? (g.week ? 'Really abandon?' : `Really? Keep ${keep}`) : (ok ? 'Abandon' : g.week ? 'Give up' : `Give up (keep ${keep})`);
  const onAbandon = () => { if (!G.suspendConfirm) { G.suspendConfirm = true; Sfx.play('ui'); return; } G.suspendConfirm = false; Sfx.init(); Suspend.abandon(); };
  if (ok) {
    UI.button('suspendGo', x0 + 50, by, 290, 56, 'Continue', () => { G.suspendConfirm = false; Suspend.resume(); }, true);
    UI.button('suspendQuit', x0 + 360, by, 210, 56, abandonLabel, onAbandon);
    text('Enter to continue  ·  abandoning keeps half of the carried Embers', 640, y0 + h - 18, 11, COLORS.uiDim, 'center', '600');
  } else UI.button('suspendQuit', 640 - 140, by, 280, 56, abandonLabel, onAbandon, true);
}

// --- settings panel (modal over title, hub or pause) -------------------------------------
function openSettings() { G.settingsOpen = true; G.sliderDrag = false; }
function drawToggle(id, x, y, label, on, onChange) {
  text(label, x, y, 15, COLORS.ui, 'left', '600');
  const tx = x + 300, w = 64, h = 28;
  UI.buttons.push({ x: tx, y: y - h / 2, w, h, onClick: () => onChange(!on) });
  roundRectPath(ctx, tx, y - h / 2, w, h, h / 2);
  ctx.fillStyle = on ? 'rgba(95,243,255,0.3)' : 'rgba(255,255,255,0.06)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = on ? COLORS.cyan : 'rgba(255,255,255,0.25)'; ctx.stroke();
  const kx = on ? tx + w - h / 2 : tx + h / 2;
  circlePath(ctx, kx, y, h / 2 - 4); ctx.fillStyle = on ? '#dffcff' : '#8e88b4'; ctx.fill();
  text(on ? 'On' : 'Off', tx + w + 12, y + 1, 13, on ? COLORS.cyan : COLORS.uiDim, 'left', '700');
}
// 0.97.24 (Maciej): frame cap. Off / 120 / 60, applied as a whole divisor of the screen refresh so frames stay even;
// the line under it says what this screen actually gets.
function drawFrameCap(x, y) {
  text('Frame cap', x, y, 15, COLORS.ui, 'left', '600');
  const cur = opt('fpsCap') || 0, w = 64, h = 28;
  FPS_CAPS.forEach((v, i) => {
    const bx = x + 186 + i * (w + 8), on = cur === v;
    UI.buttons.push({ x: bx, y: y - h / 2, w, h, onClick: () => { setOpt('fpsCap', v); Sfx.play('ui'); } });
    roundRectPath(ctx, bx, y - h / 2, w, h, h / 2);
    ctx.fillStyle = on ? 'rgba(95,243,255,0.3)' : 'rgba(255,255,255,0.06)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = on ? COLORS.cyan : 'rgba(255,255,255,0.25)'; ctx.stroke();
    text(v ? String(v) : 'Off', bx + w / 2, y + 1, 13, on ? '#dffcff' : COLORS.uiDim, 'center', '700');
  });
  const hz = screenHz(), n = capDivisor();
  const note = !hz ? 'Measuring your screen…' : !cur ? `Screen about ${hz} Hz: one frame per refresh` : n > 1 ? `Screen about ${hz} Hz: every ${n === 2 ? 'second' : n === 3 ? 'third' : n + 'th'} refresh, ${Math.round(hz / n)} FPS, evenly paced` : `Screen about ${hz} Hz: already at or below ${cur}, no change`;
  fitText(note, x, y + 24, 392, 11, COLORS.uiDim, 'left', '500');
}
// 0.97.19: a panel tip on the floor under the door plates; it does not pause and goes when the room is left
function drawTip() {
  const tp = G.tip, T = tp && TIPS[tp.id]; if (!T || !T.panel || tp.t < 0 || G.banner || G.toasts.length) return;
  const lines = T.lines(), w = 680, h = 50 + lines.length * 20 + 18, x = 640 - w / 2, p = G.player;
  const isUnder = y => p && p.x > x - 20 && p.x < x + w + 20 && p.y > y - 30 && p.y < y + h + 50;
  // 0.97.20 (Maciej: cleared under the panel = it starts faded): it opens under the door plates, or near the bottom
  // of the floor when the player stands there; it stays put, and fades only when the player walks under it later
  if (tp.y === undefined) tp.y = isUnder(CONFIG.ui.tipTopY) ? FLOOR.y1 - h - 18 : CONFIG.ui.tipTopY;
  const y = tp.y, under = isUnder(y);
  tp.fade = lerp(tp.fade === undefined ? 1 : tp.fade, under ? 0.22 : 1, 0.15);
  ctx.save(); ctx.globalAlpha = clamp(tp.t / 0.3, 0, 1) * tp.fade;
  roundRectPath(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(14,10,28,0.9)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,214,140,0.55)'; ctx.stroke();
  fitText(T.title, 640, y + 24, w - 40, 17, '#ffe2b0', 'center', '700', FONT_TITLE);
  lines.forEach((l, i) => fitText(l, 640, y + 50 + i * 20, w - 40, 13.5, COLORS.ui, 'center', '500'));
  fitText('Tips show once · Settings can turn them off', 640, y + h - 12, w - 40, 11, COLORS.uiDim, 'center', '500');
  ctx.restore();
}
function drawSettings() {
  UI.buttons.length = 0;   // modal: nothing behind it reacts
  ctx.fillStyle = 'rgba(4,2,10,0.72)'; ctx.fillRect(0, 0, 1280, 720);
  const x = 400, y = 76, w = 480, h = 572;   // 0.97.07: the view toggle is gone; 0.97.19: a row for tips; 0.97.24: frame cap; 0.97.43: fullscreen (76-648, on the floor)
  roundRectPath(ctx, x, y, w, h, 16); ctx.fillStyle = 'rgba(18,13,34,0.97)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.45)'; ctx.stroke();
  titleText('Settings', 640, y + 46, 30, '#e9fdff', 'center');
  const lx = x + 44;
  // master volume slider
  const vy = y + 106, bx = lx + 150, bw = 220, vol = opt('volume');
  text('Master volume', lx, vy, 15, COLORS.ui, 'left', '600');
  if (G.sliderDrag) { const v = clamp((Input.mouseX - bx) / bw, 0, 1); if (Math.abs(v - opt('volume')) > 0.001) setOpt('volume', Math.round(v * 100) / 100); }
  UI.buttons.push({ x: bx - 10, y: vy - 16, w: bw + 20, h: 32, onClick: () => { G.sliderDrag = true; setOpt('volume', Math.round(clamp((Input.mouseX - bx) / bw, 0, 1) * 100) / 100); } });
  roundRectPath(ctx, bx, vy - 4, bw, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
  if (vol > 0) { roundRectPath(ctx, bx, vy - 4, bw * vol, 8, 4); ctx.fillStyle = COLORS.cyan; ctx.fill(); }
  circlePath(ctx, bx + bw * vol, vy, 9); ctx.fillStyle = '#dffcff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  text(`${Math.round(vol * 100)}%`, bx + bw + 20, vy + 1, 13, COLORS.uiDim, 'left', '700');
  drawToggle('mute', lx, y + 156, `Sound (${bindName('mute')})`, !opt('muted'), v => setOpt('muted', !v));
  drawToggle('shake', lx, y + 202, 'Screen shake', opt('shake'), v => setOpt('shake', v));
  drawToggle('dmg', lx, y + 248, 'Damage numbers', opt('damageNumbers'), v => setOpt('damageNumbers', v));
  drawFrameCap(lx, y + 294);   // 0.97.24
  drawToggle('tips', lx, y + 350, 'Tips for new players', opt('tips') !== false, v => setOpt('tips', v));   // 0.97.19
  const nSeen = Object.keys((Save.data && Save.data.settings.seen) || {}).length;
  if (nSeen) UI.button('resetTips', lx, y + 376, 210, 32, 'Show tips again', () => { resetTips(); toast('Tips will show again'); });
  else text('No tip shown yet', lx, y + 392, 12, COLORS.uiDim, 'left', '500');
  drawToggle('fullscreen', lx, y + 440, `Fullscreen (${bindName('fullscreen')})`, isFullscreen(), () => toggleFullscreen());   // 0.97.43: Esc leaves it
  UI.button('controls1', 440, y + h - 80, 190, 46, 'Controls', () => openControls('settings'));   // 0.97.58: the hub reaches it from here
  UI.button('closeSettings', 650, y + h - 80, 190, 46, 'Done', () => { G.settingsOpen = false; }, true);
  text(Save.persistent ? 'Saved automatically' : 'Storage is blocked: settings last until the tab closes', 640, y + h - 22, 11, COLORS.uiDim, 'center', '500');
}

// 0.97.58 (Maciej, HD-042): the menu on the left, the build on the right (17i); the keys moved to the Controls screen.
function drawPause() {
  ctx.fillStyle = 'rgba(6,4,14,0.8)'; ctx.fillRect(0, 0, 1280, 720);
  const cx = 250;
  text('PAUSED', cx, 112, 46, COLORS.ui, 'center', '700', FONT_TITLE);
  fitText(`${biomeDef().name}  ·  Chamber ${G.chamber}  ·  ${G.kills} kills  ·  ${fmtTime(G.runTime)}`, cx, 152, 360, 14, COLORS.uiDim, 'center', '500');
  UI.button('resume', cx - 100, 190, 200, 46, 'Resume', resumeGame, true);
  UI.button('restart', cx - 100, 246, 200, 46, 'Restart', () => { G.pauseAsk = 'restart'; });   // 0.97.59 (Maciej): both ask first
  UI.button('controls2', cx - 100, 302, 200, 46, 'Controls', () => openControls());
  UI.button('settings2', cx - 100, 358, 200, 46, 'Settings', openSettings);
  UI.button('quit', cx - 100, 414, 200, 46, 'Abandon Run', () => { G.pauseAsk = 'quit'; });
  ctx.font = `500 12px ${FONT_UI}`;
  let y = 486;
  for (const l of wrapLines('Abandoning costs half of the Embers you carry, like falling.', 360)) { text(l, cx, y, 12, COLORS.uiDim, 'center', '500'); y += 17; }
  if (G.pactLevel) {   // 0.97.23
    y += 8; ctx.font = `700 12px ${FONT_UI}`;
    for (const l of wrapLines(`Pact ${G.pactLevel}:  ${pactSummaryLine(G.pact)}`, 360).slice(0, 4)) { text(l, cx, y, 12, '#ffb8ad', 'center', '700'); y += 17; }
  }
  text('v' + VERSION, 1236, 688, 12, COLORS.uiDim, 'right', '700');   // same spot as the title and hub (the boon bar is hidden while paused)
  drawBuildView(460, 76, 780, 572);   // 17i
  if (G.pauseAsk) drawPauseAsk();
}
// 0.97.59 (Maciej: a misclick on Restart / Abandon ended runs): a modal question; Enter confirms, Esc goes back to the pause menu.
function pauseAskKeep() { return G.week || G.lab ? 0 : Math.round(Math.floor(Math.max(0, G.runEmbers || 0) * CONFIG.run.deathKeep) * pactEmberMultOf(G.pactLevel || 0)); }
function confirmPauseAsk() { const a = G.pauseAsk; G.pauseAsk = null; Sfx.play('ui'); if (a === 'restart') startGame(); else if (a === 'quit') abandonRun(); }
function drawPauseAsk() {
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.75)'; ctx.fillRect(0, 0, 1280, 720);
  const restart = G.pauseAsk === 'restart', x = 380, y = 236, w = 520, h = 236;
  roundRectPath(ctx, x, y, w, h, 16); ctx.fillStyle = 'rgba(24,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,90,110,0.6)'; ctx.stroke();
  titleText(restart ? 'Restart the run?' : 'Abandon the run?', 640, y + 48, 26, '#ffd6dc', 'center');
  const keep = pauseAskKeep(), carried = Math.max(0, G.runEmbers || 0);
  const line = G.lab ? 'This Lab stage starts again.' : G.week ? 'This Weekly attempt ends and counts as given up.'
    : `It ends this run: you keep ${keep} of the ${carried} Embers you carry, like falling.`;
  fitText(line, 640, y + 92, w - 60, 14, COLORS.ui, 'center', '500');
  if (restart && !G.lab) fitText('Then a new run starts from the first chamber.', 640, y + 116, w - 60, 13, COLORS.uiDim, 'center', '500');
  UI.button('askYes', x + 40, y + h - 80, 210, 48, restart ? 'Restart' : 'Abandon', confirmPauseAsk);
  UI.button('askNo', x + w - 250, y + h - 80, 210, 48, 'Keep playing', () => { G.pauseAsk = null; }, true);
  text('Enter confirms  \u00b7  Esc goes back', 640, y + h - 16, 11, COLORS.uiDim, 'center', '600');
}

// 0.97.47 (Maciej): one column top-down, each line its own row (the Pact and unlock lines overlapped), the boss times on
// their own row (the subtitle ran off the screen), the buttons a fixed gap under the boons, Copy result on the bottom wall strip.
function summaryLayout(sm, top = 134) {
  const L = {}, F = CONFIG.arena.floor;
  let y = top;
  L.title = y; y += 50;
  L.sub = y; y += 24;
  L.bosses = sm.bossTimes.some(t => t !== null && t !== undefined) ? y : null; if (L.bosses !== null) y += 26;
  L.stats = y + 4; y = L.stats + 70 + 24;   // stat boxes: 70 high
  L.info = [];
  const line = (t, col) => { L.info.push({ t, col, y }); y += 21; };
  const shrineTxt = sm.shrine ? `${sm.shrine} banked at the shrine  ·  ` : '';
  line(sm.victory || !sm.lost ? `${shrineTxt}${sm.kept} carried Embers banked  ·  ${sm.bank} in the bank`
    : `${shrineTxt}${sm.kept} of ${sm.kept + sm.lost} carried Embers kept, ${sm.lost} lost  ·  ${sm.bank} in the bank`, '#ffc56b');
  if (sm.pactLevel) line(`Pact ${sm.pactLevel}  ·  Embers ×${pactMultText(sm.pactLevel)} (+${sm.pactEmbers})`
    + (sm.pactRecord ? `  ·  New record for the ${WEAPON_NAMES[sm.weapon]}${sm.recVariant ? ' · ' + VARIANT_BY_ID[sm.recVariant].name : ''}!` : ''), sm.pactRecord ? '#ffe08a' : '#ffb8ad');
  else if (sm.victory && Save.data.stats.wins === 1) line('The Pact is open: set it in the hub before the next descent.', '#ffe08a');
  const cN = className(weaponClass(sm.weapon));   // 0.97.64 (decision 014): a variant opens free (Volley / Glyphs) or becomes buyable
  if (sm.variantNew || sm.variantFirst) line(sm.variantNew ? (variantGate(sm.variantNew).price ? `${VARIANT_BY_ID[sm.variantNew].name} can now be unlocked for ${variantGate(sm.variantNew).price} Embers: open the ${cN} card in the hub.`
    : `${VARIANT_BY_ID[sm.variantNew].name} unlocked: pick it on the ${cN} card in the hub.`)
    : `First victory with ${VARIANT_BY_ID[sm.variant].name}: its crest is on the ${cN} card.`, '#ffe08a');
  y += 12;
  L.boonLabel = y; y += 22;
  const n = sm.boons.length, size = 40, gap = 10, per = Math.max(1, Math.floor((F.x1 - F.x0 - 80) / (size + gap))), rows = Math.max(1, Math.ceil(n / per));
  L.boons = []; for (let r = 0; r < rows; r++) L.boons.push(y + size / 2 + r * (size + gap));
  L.per = per; L.size = size; L.gap = gap;
  y += n ? rows * size + (rows - 1) * gap : 0;
  L.again = y + CONFIG.ui.summaryGap;
  const maxAgain = F.y1 - 52 - 12 - 44 - 34;   // New Run 52, Hub 44, the key hint under them
  if (L.again > maxAgain && top === 134) return summaryLayout(sm, Math.max(100, top - (L.again - maxAgain)));   // a long build (two rows of boons): move it all up
  L.again = Math.min(L.again, maxAgain);
  L.hub = L.again + 52 + 12;
  L.hint = L.hub + 44 + 22;
  return L;
}
function drawSummary() {
  const sm = G.summary; if (!sm) return;
  const a = clamp(G.deathT / (sm.victory ? 0.5 : 0.9), 0, 1);
  ctx.fillStyle = sm.victory ? `rgba(6,8,18,${0.8 * a})` : `rgba(14,2,8,${0.78 * a})`; ctx.fillRect(0, 0, 1280, 720);
  if (a < 0.25) return;
  const L = summaryLayout(sm), F = CONFIG.arena.floor, W = F.x1 - F.x0 - 80;
  ctx.save(); ctx.globalAlpha = a;
  ctx.save();
  ctx.shadowColor = sm.victory ? 'rgba(95,243,255,0.6)' : 'rgba(255,60,90,0.6)'; ctx.shadowBlur = 24;
  text(sm.victory ? 'OUT OF THE DEEP' : 'YOU FELL', 640, L.title, sm.victory ? 58 : 68, sm.victory ? '#dffcff' : '#ff5a6e', 'center', '700', FONT_TITLE);
  ctx.restore();
  titleText(sm.victory ? `You climb out of ${CONFIG.biomes[CONFIG.biomes.length - 1].name.replace(/^The /, 'the ')} into the light.`   // short now: the boss times have their own row
    : sm.bossReached ? `${sm.bossName} stands, ${Math.round(sm.bossHp * 100)}% of its strength left. For now.` : `${sm.biomeName} keeps you. For now.`,
    640, L.sub, 17, COLORS.uiDim, 'center', 'italic 500');
  if (L.bosses !== null) {
    const bossLine = sm.bossTimes.map((t, i) => t === null || t === undefined ? '' : `${CONFIG.biomes[i].bossName} ${fmtTime(t)}`).filter(Boolean).join('   ·   ');
    fitText(bossLine, 640, L.bosses, W, 13, '#c9c0e8', 'center', '600');
  }
  const stats = [
    ['Chambers cleared', `${sm.chambers} / ${TOTAL_CHAMBERS}`],
    ['Foes slain', String(sm.kills)],
    ['Time', fmtTime(sm.time)],
    ['Embers earned', String(sm.embers)],
  ];
  stats.forEach(([k, v], i) => {
    const x = 640 + (i - 1.5) * 190;
    roundRectPath(ctx, x - 82, L.stats, 164, 70, 10); ctx.fillStyle = 'rgba(20,14,38,0.85)'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(130,110,210,0.35)'; ctx.stroke();
    text(v, x, L.stats + 26, 24, i === 3 ? '#ffc56b' : '#ffffff', 'center', '800');
    text(k, x, L.stats + 55, 12, COLORS.uiDim, 'center', '600');
  });
  for (const l of L.info) fitText(l.t, 640, l.y, W, 13, l.col, 'center', '700');
  text(sm.boons.length ? 'Boons taken' : 'No boons taken', 640, L.boonLabel, 13, COLORS.uiDim, 'center', '700');
  let hover = null;
  const n = sm.boons.length, size = L.size, gap = L.gap;
  sm.boons.forEach((b, i) => {
    const r = Math.floor(i / L.per), inRow = Math.min(L.per, n - r * L.per), c = i - r * L.per;
    const x = 640 + (c - (inRow - 1) / 2) * (size + gap), y = L.boons[r];
    drawBoonIcon(b.id, b.rarity, x, y, size); drawAugPips(b, x, y, size);
    if (dist(Input.mouseX, Input.mouseY, x, y) < size / 2 + 2) hover = { b, x, y };
  });
  ctx.restore();
  if (G.deathT > (sm.victory ? 0.6 : 0.9)) {
    UI.button('again', 540, L.again, 200, 52, sm.victory ? 'New Run' : 'Rise Again', startGame, true);
    UI.button('hub', 540, L.hub, 200, 44, 'Hub', goHub);
    text('Enter to go again  ·  Esc for the hub', 640, L.hint, 12, COLORS.uiDim, 'center', '500');
    // utility on the bottom wall strip (0.97.47): the result card for friends / the Weekly (17g), also the C key
    UI.button('copyResult', 60, 671, 170, 34, 'Copy result', copyResult);
    if (G.resultMsg && G.clock - G.resultMsg.t < 4) fitText(G.resultMsg.m, 244, 688, 560, 12, '#9fd4ff', 'left', '700');
    else text('C copies the result as text', 244, 688, 12, COLORS.uiDim, 'left', '500');
  }
  if (hover) boonTooltip(hover.b.id, hover.b.rarity, hover.b.mult, hover.x, hover.y - 22, hover.b.augs);
}

function drawCursor() {
  const x = Input.mouseX, y = Input.mouseY;
  ctx.save();
  if (G.state === 'play') {
    // a small glowing ember-diamond; it pinches inward on click
    const press = Input.lmb || Input.rmb ? 0.8 : 1, s = 6.5 * press;
    ctx.globalCompositeOperation = 'lighter';
    glow(x, y, 16, '95,243,255', 0.45);
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(x, y); ctx.rotate(Math.sin(AT * 1.5) * 0.15);
    drawDiamond(0, 0, s + 2); ctx.fillStyle = 'rgba(7,4,13,0.85)'; ctx.fill();
    drawDiamond(0, 0, s); ctx.fillStyle = 'rgba(95,243,255,0.25)'; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#8ff6ff'; ctx.stroke();
    drawDiamond(0, 0, s * 0.35); ctx.fillStyle = '#ffffff'; ctx.fill();
    // four tiny sparks at the diamond's points
    ctx.fillStyle = 'rgba(200,255,255,0.8)';
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.fillRect(Math.cos(a) * (s + 5) - 1, Math.sin(a) * (s + 5) - 1, 2, 2); }
  } else {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14, y + 6); ctx.lineTo(x + 6, y + 8); ctx.lineTo(x + 3, y + 15); ctx.closePath();
    ctx.fillStyle = '#e9fdff'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  }
  ctx.restore();
}
// Aim marker on the floor around the player (the cursor itself stays minimal).
function drawAimMarker(alpha) {
  const p = G.player; if (!p || p.dead || G.state !== 'play') return;
  const x = ix(p, alpha), y = iy(p, alpha), a = p.aim, R = 34;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(95,243,255,0.22)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, R, a - 0.45, a + 0.45); ctx.stroke();
  const tx = x + Math.cos(a) * (R + 6), ty = y + Math.sin(a) * (R + 6), nx = -Math.sin(a), ny = Math.cos(a);
  ctx.beginPath();
  ctx.moveTo(tx - Math.cos(a) * 6 + nx * 5, ty - Math.sin(a) * 6 + ny * 5); ctx.lineTo(tx, ty); ctx.lineTo(tx - Math.cos(a) * 6 - nx * 5, ty - Math.sin(a) * 6 - ny * 5);
  ctx.strokeStyle = 'rgba(160,250,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

