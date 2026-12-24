// =====================================================================================
// §17o CO-OP SCREEN (HD-099, prototype, branch only; provisional look, no pick yet): opened from the hub. Left: a bot partner. Right: a person,
// by room code. The code is typed on the keyboard (coopKey, from 03_input) or pasted.
// =====================================================================================
const CoopUI = { weapon: 'bow', skill: 1, typed: '', joining: false };
const COOP_SKILLS = [['Learning', { name: 'm30', miss: 0.3, uptime: 0.8 }], ['Good', { name: 'm20', miss: 0.2, uptime: 0.8 }], ['Flawless', { name: 'expert' }]];
function coopOpenScreen() { G.coopOpen = true; G.pactOpen = G.labOpen = G.weekOpen = false; G.classOpen = null; Sfx.init(); Sfx.play('ui'); }
function coopCloseScreen() { if (Net.role) { netUnpatch(); Net.close(); } Net.error = ''; G.coopOpen = false; CoopUI.joining = false; Sfx.play('ui'); }
function coopPlayBot() {
  if (Net.role) return;
  const w = Save.data.weapon;
  coopStart({ weapon: w, variant: chosenVariant(w), mate: { weapon: CoopUI.weapon, persona: Object.assign({ reaction: 0.25, uptime: 1, upPeriod: 2, seed: 77 }, COOP_SKILLS[CoopUI.skill][1]) } });
}
function coopHostRoom() { Net.onOpen = netHost; Net.host(); }
function coopJoinRoom() { if (CoopUI.typed.length !== CONFIG.net.codeLen) return; Net.onOpen = netGuest; Net.join(CoopUI.typed); }
function coopType(s) { for (const ch of String(s).toUpperCase()) if (CONFIG.net.letters.includes(ch) && CoopUI.typed.length < CONFIG.net.codeLen) CoopUI.typed += ch; }
function coopKey(e) {   // true = the key was used
  const c = e.code;
  if (c === 'Escape') { coopCloseScreen(); return true; }
  if (!CoopUI.joining || Net.role) { if (c === 'Enter' && Net.on() && Net.role === 'host' && NS.mate) netHostStart(); return c === 'Enter'; }
  if (e.metaKey || e.ctrlKey) return false;   // paste
  if (c === 'Backspace') { CoopUI.typed = CoopUI.typed.slice(0, -1); return true; }
  if (c === 'Enter') { coopJoinRoom(); return true; }
  if (e.key && e.key.length === 1) { coopType(e.key); return true; }
  return false;
}
if (!WIKI_MODE) window.addEventListener('paste', e => { if (G.coopOpen && G.state === 'hub' && CoopUI.joining && !Net.role) { CoopUI.typed = ''; coopType((e.clipboardData || { getData: () => '' }).getData('text')); } });
function drawCoopScreen() {
  UI.buttons.length = 0;
  const X = 180, Y = 112, W = 920, H = 500, lx = X + 32, lw = 396, rx = X + 492, rw = 396, U = CoopUI, w = Save.data.weapon, v = chosenVariant(w);
  ctx.fillStyle = 'rgba(4,2,10,0.78)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, X, Y, W, H, 16); ctx.fillStyle = 'rgba(14,12,28,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,184,77,0.5)'; ctx.stroke();
  titleText('DESCEND TOGETHER', lx, Y + 42, 28, '#ffe9c4', 'left');
  fitText(`Prototype: nothing is saved or banked. You play ${className(weaponClass(w))}${v ? ' · ' + VARIANT_BY_ID[v].name : ''} (pick the class in the hub).`, lx, Y + 72, W - 64, 13, COLORS.uiDim, 'left', '500');
  ctx.strokeStyle = 'rgba(150,140,220,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X + W / 2, Y + 100); ctx.lineTo(X + W / 2, Y + H - 90); ctx.stroke();
  // --- a bot
  let y = Y + 112; text('WITH A BOT', lx, y, 12, COLORS.cyan, 'left', '800');
  text('Its class', lx, y + 32, 12, COLORS.uiDim, 'left', '700');
  ['blade', 'bow', 'staff'].forEach((id, i) => labChip(lx + i * 134, y + 44, 126, 38, className(weaponClass(id)), U.weapon === id, () => { U.weapon = id; }));
  text('How well it plays', lx, y + 112, 12, COLORS.uiDim, 'left', '700');
  COOP_SKILLS.forEach((s, i) => labChip(lx + i * 134, y + 124, 126, 38, s[0], U.skill === i, () => { U.skill = i; }));
  UI.button('coopBot', lx, y + 190, lw, 52, 'Play with the bot', coopPlayBot, !Net.role);
  // --- a person
  text('WITH A PERSON', rx, y, 12, COLORS.cyan, 'left', '800');
  const N = CONFIG.net.codeLen, boxes = (str, cy, hot) => { const bw = 62, gap = 10, x0 = rx + (rw - N * bw - (N - 1) * gap) / 2; for (let i = 0; i < N; i++) { const bx = x0 + i * (bw + gap); roundRectPath(ctx, bx, cy, bw, 70, 10); ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fill(); ctx.lineWidth = hot && i === str.length ? 2.5 : 1.4; ctx.strokeStyle = hot && i === str.length ? '#ffb84d' : 'rgba(150,140,220,0.45)'; ctx.stroke(); if (str[i]) text(str[i], bx + bw / 2, cy + 37, 36, '#ffffff', 'center', '800'); } };
  if (!Net.role) {
    labChip(rx, y + 20, rw / 2 - 5, 38, 'Open a room', !U.joining, () => { U.joining = false; Net.error = ''; });
    labChip(rx + rw / 2 + 5, y + 20, rw / 2 - 5, 38, 'Join a room', U.joining, () => { U.joining = true; Net.error = ''; });
    if (U.joining) { boxes(U.typed, y + 84, true); fitText('Type or paste the code you were given', rx + rw / 2, y + 170, rw, 12, COLORS.uiDim, 'center', '600'); UI.button('coopJoin', rx, y + 190, rw, 52, 'Join', coopJoinRoom, U.typed.length === N); }
    else { wrapLines('You run the game, your partner connects straight to you. You get a code to pass on. Finding each other uses a public server; the game itself goes only between the two of you.', rw).forEach((l, i) => text(l, rx, y + 92 + i * 18, 13, COLORS.ui, 'left', '500')); UI.button('coopHost', rx, y + 190, rw, 52, 'Open a room', coopHostRoom, true); }
  } else {
    boxes(Net.code, y + 26, false);
    const ready = Net.on() && Net.role === 'host' && NS.mate;
    fitText(ready ? `Your partner is ready: ${className(weaponClass(NS.mate.weapon))}  ·  ${Math.round(Net.rtt)} ms` : Net.on() ? `Connected (${Math.round(Net.rtt)} ms). Your partner starts the run.` : Net.status, rx + rw / 2, y + 126, rw, 14, Net.on() ? '#a8f0b8' : COLORS.ui, 'center', '700');
    if (ready) UI.button('coopGo', rx, y + 150, rw, 52, 'Descend together', netHostStart, true);
    UI.button('coopCancel', rx, y + 212, rw, 38, Net.on() ? 'Disconnect' : 'Cancel', () => { netUnpatch(); Net.close(); });
  }
  if (Net.error) wrapLines(Net.error, rw).slice(0, 2).forEach((l, i) => text(l, rx, y + 268 + i * 17, 13, '#ffb3be', 'left', '700'));
  text(netVersion(), lx, Y + H - 42, 12, COLORS.uiDim, 'left', '700');
  UI.button('coopClose', X + W - 32 - 160, Y + H - 62, 160, 40, 'Close', coopCloseScreen);
}
function drawCoopWait() {   // in a run: why nothing moves, or why the doors stay shut
  const C = G.coop; if (!C || !Net.on()) return;
  const st = NS.hostState, msg = C.local ? (st === 'pause' ? 'Your partner paused the game' : st === 'boon' || st === 'forge' ? 'Your partner is choosing' : '') : C.heroes[1].offer ? 'Your partner is choosing a boon' : '';
  if (msg) fitText(msg, 640, 96, 420, 15, '#ffe9c4', 'center', '800');
  fitText(`${Math.round(Net.rtt)} ms`, 1236, 646, 80, 11, Net.rtt > 150 ? '#ffb35c' : COLORS.uiDim, 'right', '700');
}
