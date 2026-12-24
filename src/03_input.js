// =====================================================================================
// §3 INPUT
// =====================================================================================
const URLP = new URLSearchParams(location.search);
const DEBUG = URLP.get('debug') === '1';

const Input = {
  keys: new Set(),
  down: new Set(),   // 0.97.58: held inputs as binding codes (normCode for keys, 'Mouse0'..'Mouse4' for buttons)
  mouseX: 640, mouseY: 360, lmb: false, rmb: false,   // lmb / rmb = the Attack / Special actions held (whatever they are bound to), set each tick
  // press timestamps on G.clock; consumed by setting to -1e9
  attackAt: -1e9, specialAt: -1e9, dashAt: -1e9,
  mx: 0, my: 0, aimX: 640, aimY: 360,
  clear() { this.keys.clear(); this.down.clear(); this.lmb = false; this.rmb = false; },
};

// --- 0.97.58 (Maciej, HD-042): rebindable controls --------------------------------------------
// A binding is a key code (e.code; Shift / Control / Alt / Meta without their side) or a mouse button ('Mouse0' left,
// 'Mouse1' middle, 'Mouse2' right, 'Mouse3' / 'Mouse4' side). Two per action. Esc and Enter stay fixed; Backspace / Delete
// clear a binding while one is being set. Menu keys (1 2 3, R, X, B, C) are fixed: they only work on their own screens.
const BIND_ACTIONS = [
  { id: 'up', name: 'Move up', def: ['KeyW', 'ArrowUp'] },
  { id: 'left', name: 'Move left', def: ['KeyA', 'ArrowLeft'] },
  { id: 'down', name: 'Move down', def: ['KeyS', 'ArrowDown'] },
  { id: 'right', name: 'Move right', def: ['KeyD', 'ArrowRight'] },
  { id: 'attack', name: 'Attack', def: ['Mouse0', null] },
  { id: 'special', name: 'Special', def: ['Mouse2', null] },
  { id: 'dash', name: 'Dash', def: ['Space', 'Shift'] },
  { id: 'mute', name: 'Mute', def: ['KeyM', null] },
  { id: 'fullscreen', name: 'Fullscreen', def: ['KeyF', null] },
];
const BIND_BY_ID = Object.fromEntries(BIND_ACTIONS.map(a => [a.id, a]));
const BIND_RESERVED = ['Escape', 'Enter', 'NumpadEnter', 'Backspace', 'Delete'];
const GAME_BINDS = ['up', 'left', 'down', 'right', 'attack', 'special', 'dash'];   // the ones a run reads (their keys never scroll the page)
const normCode = c => String(c).replace(/^(Shift|Control|Alt|Meta)(Left|Right)$/, '$1');
function binds(id) { const b = typeof opt === 'function' ? opt('binds') : null, v = b && b[id]; return Array.isArray(v) ? v : BIND_BY_ID[id].def; }
function bindHits(id, code) { return !!code && binds(id).includes(code); }
function bindHeld(id) { return binds(id).some(c => c && Input.down.has(c)); }
function isGameBind(code) { return GAME_BINDS.some(id => bindHits(id, code)); }
// Settings keep the whole map; anything odd (old build, hand-edited storage) falls back to the defaults, and a code can
// sit on one action only (the first wins).
function sanitizeBinds(raw) {
  const out = {}, used = new Set();
  for (const a of BIND_ACTIONS) {
    const v = raw && Array.isArray(raw[a.id]) ? raw[a.id] : a.def, arr = [];
    for (let i = 0; i < 2; i++) {
      const c = typeof v[i] === 'string' && /^[A-Za-z0-9]{1,24}$/.test(v[i]) ? normCode(v[i]) : null;
      arr.push(c && !BIND_RESERVED.includes(c) && !used.has(c) ? c : null);
      if (arr[i]) used.add(arr[i]);
    }
    out[a.id] = arr;
  }
  return out;
}
function allBinds() { return sanitizeBinds(Object.fromEntries(BIND_ACTIONS.map(a => [a.id, binds(a.id)]))); }
// Set one cell; the code leaves whatever action held it (returns that action's name for the toast, or '').
function setBind(id, slot, code) {
  const m = allBinds(); let moved = '';
  if (code) for (const a of BIND_ACTIONS) for (let i = 0; i < 2; i++) if (m[a.id][i] === code && !(a.id === id && i === slot)) { m[a.id][i] = null; if (a.id !== id) moved = a.name; }
  m[id][slot] = code || null;
  setOpt('binds', m);
  return moved;
}
function resetBinds() { setOpt('binds', {}); }
let KEY_LAYOUT = null;   // Chromium: what the player's layout prints on each physical key (AZERTY shows Z for KeyW)
try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { KEY_LAYOUT = m; }).catch(() => {}); } catch (e) { /* not offered */ }
const KEY_NAMES = { Mouse0: 'LMB', Mouse1: 'MMB', Mouse2: 'RMB', Mouse3: 'M4', Mouse4: 'M5', Space: 'SPACE', Shift: 'SHIFT', Control: 'CTRL', Alt: 'ALT', Meta: 'META',
  ArrowUp: '\u2191', ArrowDown: '\u2193', ArrowLeft: '\u2190', ArrowRight: '\u2192', Tab: 'TAB', CapsLock: 'CAPS', Insert: 'INS', Home: 'HOME', End: 'END', PageUp: 'PGUP', PageDown: 'PGDN',
  Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', IntlBackslash: '<' };
function keyName(code) {
  if (!code) return '\u2014';
  if (KEY_NAMES[code]) return KEY_NAMES[code];
  if (KEY_LAYOUT && /^(Key|Digit)/.test(code)) { const ch = KEY_LAYOUT.get(code); if (ch && ch.trim()) return ch.toUpperCase(); }
  let m = code.match(/^Key([A-Z])$/); if (m) return m[1];
  m = code.match(/^Digit(\d)$/); if (m) return m[1];
  m = code.match(/^Numpad(.+)$/); if (m) return 'NUM' + ({ Add: '+', Subtract: '-', Multiply: '*', Divide: '/', Decimal: '.' }[m[1]] || m[1]);
  return code.toUpperCase().slice(0, 6);
}
const bindName = id => keyName(binds(id)[0] || binds(id)[1]);   // the label HUD / cards / texts show for an action
const withKeys = str => String(str).replace(/\bLMB\b/g, bindName('attack')).replace(/\bRMB\b/g, bindName('special'));   // texts written with the default buttons
// a press of a bound input (key or mouse button)
function pressBind(code) {
  Input.down.add(code);
  if (bindHits('dash', code)) { Input.dashAt = G.clock; hudPress('Dash'); }   // hudPress (17j): the skill icon's press animation
  if (bindHits('attack', code)) { Input.attackAt = G.clock; hudPress('Attack'); Calib.press('a'); }   // 0.97.91: Calib.press = log only (07g, HD-089)
  if (bindHits('special', code)) { Input.specialAt = G.clock; hudPress('Special'); Calib.press('s'); }
}
// the Controls screen waits for the next key or button (G.rebind = { id, slot })
function captureBind(code) {
  const rb = G.rebind; G.rebind = null;
  if (code === 'Escape') { Sfx.play('ui'); return; }
  if (code === 'Backspace' || code === 'Delete') { setBind(rb.id, rb.slot, null); Sfx.play('ui'); return; }
  if (BIND_RESERVED.includes(code)) { toast(`${keyName(code) || code} is fixed`); return; }
  const moved = setBind(rb.id, rb.slot, code); Sfx.play('ui');
  if (moved) toast(`${keyName(code)} moved from ${moved} to ${BIND_BY_ID[rb.id].name}`);
}

function toLogical(clientX, clientY) {
  return { x: (clientX - View.offX) / View.scale, y: (clientY - View.offY) / View.scale };
}

// 0.97.43 (Maciej: no F11 on a Mac): fullscreen from the game, Settings toggle or F. Only called from a key or click
// handler (browsers allow it only during a user gesture); Esc leaves fullscreen (a browser rule).
const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
let fsExitByUs = false;   // 0.97.44: leaving through F / Settings does not pause
function toggleFullscreen() {
  const d = document, el = d.documentElement;
  try {
    if (isFullscreen()) { fsExitByUs = true; (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) { toast('Fullscreen is not available in this browser'); return; }
    const p = req.call(el, { navigationUI: 'hide' });
    if (p && p.catch) p.catch(() => toast('The browser blocked fullscreen'));
  } catch (err) { toast('The browser blocked fullscreen'); }
}
// 0.97.44 (Maciej, Mac): the browser takes Esc to leave fullscreen and never passes it to the page, so leaving fullscreen
// any other way than F / Settings pauses a run (the resize hitch then lands on the pause screen).
function onFullscreenChange() {
  if (WIKI_MODE || isFullscreen()) return;
  if (fsExitByUs) { fsExitByUs = false; return; }
  if (G.state === 'play') pauseGame();
}
document.addEventListener('fullscreenchange', onFullscreenChange);
document.addEventListener('webkitfullscreenchange', onFullscreenChange);
window.addEventListener('keydown', e => {
  if (WIKI_MODE) return;   // the wiki page has its own controls
  const c = e.code, nc = normCode(c);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(c) || (G.state === 'play' && isGameBind(nc))) e.preventDefault();
  if (G.rebind) { e.preventDefault(); if (!e.repeat) captureBind(nc); return; }   // 0.97.58: the Controls screen
  if (G.coopOpen && G.state === 'hub' && !G.hubConfirm) { if (coopKey(e)) e.preventDefault(); return; }   // HD-099: the room code is typed here (13g)
  if (e.repeat) { Input.keys.add(c); Input.down.add(nc); return; }
  Input.keys.add(c);
  pressBind(nc);   // 0.97.58: dash / attack / special from their bindings
  if (c === 'Escape' && G.controlsOpen) { closeControls(); return; }
  if (c === 'Escape' && G.settingsOpen) { G.settingsOpen = false; return; }
  if (c === 'Escape' && G.state === 'hub' && G.weekOpen) { G.weekOpen = false; Sfx.play('ui'); return; }   // 0.97.36
  if (c === 'Enter' && G.state === 'hub' && G.weekOpen) { startWeekly(); return; }
  if ((c === 'Escape' || c === 'Enter') && G.state === 'hub' && G.classOpen && !G.hubConfirm) { G.classOpen = null; Sfx.play('ui'); return; }   // 0.97.64: the class panel (decision 014)
  if ((c === 'Escape' || c === 'Enter') && G.state === 'hub' && G.pactOpen && G.goalsOpen && !G.hubConfirm) { G.goalsOpen = false; Sfx.play('ui'); return; }   // 0.97.34: back to the Pact screen
  if ((c === 'Escape' || c === 'Enter') && G.state === 'hub' && G.pactOpen && !G.hubConfirm) { G.pactOpen = false; Sfx.play('ui'); return; }   // 0.97.23: the Pact screen
  if ((c === 'Escape' || c === 'Enter') && G.state === 'hub' && G.labOpen && !G.hubConfirm) { if (c === 'Escape') { G.labOpen = false; Sfx.play('ui'); } return; }   // 0.97.26: the Lab screen (Enter does not descend under it)
  // run summary: Enter = run again, Esc = back to the hub (once the buttons are shown)
  if ((G.state === 'dead' || G.state === 'complete') && G.summary && G.deathT > (G.summary.victory ? 0.6 : 0.9)) {
    if (c === 'Enter') { Sfx.play('ui'); startGame(); return; }
    if (c === 'Escape') { Sfx.play('ui'); goHub(); return; }
  }
  if (G.state === 'pause' && G.pauseAsk && !G.settingsOpen && !G.controlsOpen) {   // 0.97.59: Restart / Abandon ask first
    if (c === 'Escape') { G.pauseAsk = null; Sfx.play('ui'); return; }
    if (c === 'Enter' || c === 'NumpadEnter') { confirmPauseAsk(); return; }
  }
  if (c === 'Escape') togglePause();
  if (bindHits('mute', nc)) { Sfx.setMuted(!opt('muted')); toast(opt('muted') ? 'Sound muted' : 'Sound on'); }
  if (bindHits('fullscreen', nc) && !e.metaKey && !e.ctrlKey) toggleFullscreen();   // 0.97.43
  if (G.settingsOpen || G.controlsOpen) return;   // the settings / controls panels are modal
  if (c === 'Enter' && G.state === 'title') { Sfx.init(); if (!Suspend.has()) beginFromTitle(); else if (!Save.wasReset && Suspend.fits()) Suspend.resume(); }   // 0.97.46: a run to resume (07f)
  else if (c === 'Enter' && G.state === 'hub' && !G.hubConfirm) startGame();
  if (c === 'Escape' && G.state === 'hub' && G.hubConfirm) G.hubConfirm = false;
  if (G.state === 'forge') {   // 0.97.30: the Forge (13b)
    if (c === 'Escape') { closeForge(); return; }
    const k = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(c); if (k >= 0) { buyWare(k); return; }
  }
  if (G.state === 'boon' && G.boonOffer && G.boonOffer.t > 0.25) {
    if (c === 'Digit1' || c === 'Digit2' || c === 'Digit3') { Sfx.play('ui'); if (G.boonOffer.banishing) banishCard(+c.slice(5) - 1); else choosePick(+c.slice(5) - 1); return; }   // 0.97.19: the first swap asks once; 0.97.29: or banishes
    const asking = G.boonOffer.confirm !== undefined && G.boonOffer.confirm !== null;
    if (c === 'Escape' && asking) G.boonOffer.confirm = null;
    if (c === 'Escape' && G.boonOffer.banishing) G.boonOffer.banishing = false;   // 0.97.29 Exile
    if (c === 'KeyB' && !asking && G.banishes > 0) { G.boonOffer.banishing = !G.boonOffer.banishing; Sfx.play('ui'); }
    if (c === 'KeyR' && !asking) rerollBoons();
    if (c === 'KeyX' && !asking) skipBoons();   // 0.97.10
  }
  if (DEBUG) debugKey(c);
});
window.addEventListener('keyup', e => { Input.keys.delete(e.code); Input.down.delete(normCode(e.code)); });
window.addEventListener('mousemove', e => {
  const p = toLogical(e.clientX, e.clientY); Input.mouseX = p.x; Input.mouseY = p.y;
});
window.addEventListener('mousedown', e => {
  if (WIKI_MODE) return;
  Sfx.init();
  const p = toLogical(e.clientX, e.clientY); Input.mouseX = p.x; Input.mouseY = p.y;
  // an open "all boons" panel closes on any click outside it (the click still attacks)
  if (G.boonsExpanded && G.boonUi) {
    const inR = q => q && p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h;
    if (!inR(G.boonUi.panel) && !inR(G.boonUi.chip)) G.boonsExpanded = false;
  }
  if (G.rebind) { captureBind('Mouse' + e.button); return; }   // 0.97.58: the Controls screen takes the button
  if (e.button === 0 && UI.click(p.x, p.y)) return;          // menu buttons swallow the click
  if (e.button >= 0 && e.button <= 4) pressBind('Mouse' + e.button);   // 0.97.58: whatever the button is bound to
  canvas.focus();
});
window.addEventListener('mouseup', e => {
  Input.down.delete('Mouse' + e.button);
  if (e.button === 0 && G.sliderDrag) { G.sliderDrag = false; Sfx.play('ui'); }
});
window.addEventListener('contextmenu', e => { if (!WIKI_MODE) e.preventDefault(); });
window.addEventListener('blur', () => { if (WIKI_MODE) return; Input.clear(); if (G.state === 'play' && !netLive()) pauseGame(); });
document.addEventListener('visibilitychange', () => { if (!WIKI_MODE && document.hidden) { Input.clear(); if (G.state === 'play' && !netLive()) pauseGame(); } });

function readHumanInput() {
  let mx = (bindHeld('right') ? 1 : 0) - (bindHeld('left') ? 1 : 0);   // 0.97.58: bindings (default W A S D + arrows)
  let my = (bindHeld('down') ? 1 : 0) - (bindHeld('up') ? 1 : 0);
  Input.lmb = bindHeld('attack'); Input.rmb = bindHeld('special');
  const l = Math.hypot(mx, my); if (l > 0) { mx /= l; my /= l; }
  Input.mx = mx; Input.my = my; Input.aimX = Input.mouseX; Input.aimY = Input.mouseY;
  return Input;
}

