// =====================================================================================
// §3 INPUT
// =====================================================================================
const URLP = new URLSearchParams(location.search);
const DEBUG = URLP.get('debug') === '1';

const Input = {
  keys: new Set(),
  mouseX: 640, mouseY: 360, lmb: false, rmb: false,
  // press timestamps on G.clock; consumed by setting to -1e9
  attackAt: -1e9, specialAt: -1e9, dashAt: -1e9,
  mx: 0, my: 0, aimX: 640, aimY: 360,
  clear() { this.keys.clear(); this.lmb = false; this.rmb = false; },
};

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
  const c = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(c)) e.preventDefault();
  if (e.repeat) { Input.keys.add(c); return; }
  Input.keys.add(c);
  if (c === 'Space' || c === 'ShiftLeft' || c === 'ShiftRight') Input.dashAt = G.clock;
  if (c === 'Escape' && G.settingsOpen) { G.settingsOpen = false; return; }
  if (c === 'Escape' && G.state === 'hub' && G.weekOpen) { G.weekOpen = false; Sfx.play('ui'); return; }   // 0.97.36
  if (c === 'Enter' && G.state === 'hub' && G.weekOpen) { startWeekly(); return; }
  if ((c === 'Escape' || c === 'Enter') && G.state === 'hub' && G.pactOpen && G.goalsOpen && !G.hubConfirm) { G.goalsOpen = false; Sfx.play('ui'); return; }   // 0.97.34: back to the Pact screen
  if ((c === 'Escape' || c === 'Enter') && G.state === 'hub' && G.pactOpen && !G.hubConfirm) { G.pactOpen = false; Sfx.play('ui'); return; }   // 0.97.23: the Pact screen
  if ((c === 'Escape' || c === 'Enter') && G.state === 'hub' && G.labOpen && !G.hubConfirm) { if (c === 'Escape') { G.labOpen = false; Sfx.play('ui'); } return; }   // 0.97.26: the Lab screen (Enter does not descend under it)
  // run summary: Enter = run again, Esc = back to the hub (once the buttons are shown)
  if ((G.state === 'dead' || G.state === 'complete') && G.summary && G.deathT > (G.summary.victory ? 0.6 : 0.9)) {
    if (c === 'Enter') { Sfx.play('ui'); startGame(); return; }
    if (c === 'Escape') { Sfx.play('ui'); goHub(); return; }
  }
  if (c === 'Escape') togglePause();
  if (c === 'KeyM') { Sfx.setMuted(!opt('muted')); toast(opt('muted') ? 'Sound muted' : 'Sound on'); }
  if (c === 'KeyF' && !e.metaKey && !e.ctrlKey) toggleFullscreen();   // 0.97.43
  if (G.settingsOpen) return;   // the settings panel is modal
  if (c === 'Enter' && G.state === 'title') { Sfx.init(); if (!Suspend.has()) goHub(); else if (!Save.wasReset && Suspend.fits()) Suspend.resume(); }   // 0.97.46: a run to resume (07f)
  else if (c === 'Enter' && G.state === 'hub' && !G.hubConfirm) startGame();
  if (c === 'Escape' && G.state === 'hub' && G.hubConfirm) G.hubConfirm = false;
  if (c === 'KeyC' && (G.state === 'dead' || G.state === 'complete') && G.summary && G.deathT > 0.6) copyResult();   // 0.97.33: result card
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
window.addEventListener('keyup', e => { Input.keys.delete(e.code); });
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
  if (e.button === 0) {
    if (UI.click(p.x, p.y)) return;          // menu buttons swallow the click
    Input.lmb = true; Input.attackAt = G.clock;
  } else if (e.button === 2) { Input.rmb = true; Input.specialAt = G.clock; }
  canvas.focus();
});
window.addEventListener('mouseup', e => {
  if (e.button === 0) { Input.lmb = false; if (G.sliderDrag) { G.sliderDrag = false; Sfx.play('ui'); } }
  if (e.button === 2) Input.rmb = false;
});
window.addEventListener('contextmenu', e => { if (!WIKI_MODE) e.preventDefault(); });
window.addEventListener('blur', () => { if (WIKI_MODE) return; Input.clear(); if (G.state === 'play') pauseGame(); });
document.addEventListener('visibilitychange', () => { if (!WIKI_MODE && document.hidden) { Input.clear(); if (G.state === 'play') pauseGame(); } });

function readHumanInput() {
  const k = Input.keys;
  let mx = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0);
  let my = (k.has('KeyS') ? 1 : 0) - (k.has('KeyW') ? 1 : 0);
  const l = Math.hypot(mx, my); if (l > 0) { mx /= l; my /= l; }
  Input.mx = mx; Input.my = my; Input.aimX = Input.mouseX; Input.aimY = Input.mouseY;
  return Input;
}

