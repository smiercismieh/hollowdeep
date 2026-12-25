// Hollowdeep bot viewer: writes a copy of the built game that plays itself in real time, with a small control panel
// (weapon, skill, speed, jump to the next totem / hunt / risk door / room danger / boss). For watching without a mouse.
//
//   node tools/botwatch.js [--in dist/hollowdeep.html] [--out "Claude outputs/hollowdeep-bot.html"]
//
// The game source is not touched. The copy keeps its save in memory only (localStorage is replaced before the game boots),
// so it never reads or writes the player's save or logs. Panel texts are in Polish (for Maciej, not part of the game).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
const IN = path.resolve(ROOT, arg('--in', 'dist/hollowdeep.html')), OUT = path.resolve(ROOT, arg('--out', 'Claude outputs/hollowdeep-bot.html'));
const BAR = 96;   // panel height, px

const head = `<script>
(() => {   // bot viewer: memory-only storage, room for the panel, no pause when the window loses focus
  const mem = new Map(), ls = { getItem: k => mem.has(String(k)) ? mem.get(String(k)) : null, setItem: (k, v) => { mem.set(String(k), String(v)); }, removeItem: k => { mem.delete(String(k)); },
    clear: () => mem.clear(), key: i => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  Object.defineProperty(window, 'localStorage', { value: ls, configurable: true });
  const d = Object.getOwnPropertyDescriptor(window, 'innerHeight');
  Object.defineProperty(window, 'innerHeight', { get: () => Math.max(200, d.get.call(window) - ${BAR}), configurable: true });
  window.addEventListener('blur', e => e.stopImmediatePropagation(), true);
  window.WATCH = { hold: () => false };
})();
</script>
`;

const css = `<style>
  #bw { position: fixed; left: 0; right: 0; bottom: 0; height: ${BAR}px; box-sizing: border-box; padding: 8px 14px; background: #14161c; border-top: 1px solid #333a48; color: #dfe4ee;
    font: 13px/1.3 -apple-system, system-ui, sans-serif; display: flex; flex-direction: column; gap: 8px; cursor: default; user-select: none; overflow: hidden; }
  #bw .row { display: flex; gap: 6px; align-items: center; white-space: nowrap; overflow-x: auto; scrollbar-width: none; }
  #bw .lab { color: #8b95a8; margin: 0 2px 0 10px; } #bw .lab:first-child { margin-left: 0; }
  #bw button, #bw select { font: inherit; color: #dfe4ee; background: #262b36; border: 1px solid #3c4556; border-radius: 6px; padding: 4px 9px; cursor: pointer; }
  #bw button:hover { background: #343c4c; } #bw button.on { background: #b8862f; border-color: #e0ab4b; color: #14100a; font-weight: 700; }
  #bw #bw-say { font-size: 14px; color: #ffd98a; overflow: hidden; text-overflow: ellipsis; } #bw #bw-st { color: #8b95a8; margin-left: auto; padding-left: 12px; }
</style>
<div id="bw">
  <div class="row"><span class="lab">Broń</span><select id="bw-w"><option value="blade">Miecz</option><option value="bow">Łuk</option><option value="staff">Kostur</option><option value="staff:summoner">Binder (bicz)</option></select>
    <span class="lab">Bot</span><select id="bw-p"><option value="m10">sprawny (myli się 1 na 10)</option><option value="m25">niedbały (myli się 1 na 4)</option></select>
    <button id="bw-new">Nowy run</button><button id="bw-pause">Pauza</button>
    <span class="lab">Tempo</span><button data-s="0.5">½×</button><button data-s="1">1×</button><button data-s="2">2×</button><button data-s="4">4×</button>
    <span class="lab">Skocz do</span><button data-j="totem">Totem</button><button data-j="hunt">Polowanie</button><button data-j="risk">Ryzyko</button><button data-j="flow">Nurt (Krypta)</button><button data-j="thorn">Ciernie (Vault)</button><button data-j="boss">Boss</button></div>
  <div class="row"><span id="bw-say"></span><span id="bw-st"></span></div>
</div>
`;

const tail = `<script>
(() => {
  const $ = id => document.getElementById(id), bar = $('bw'), say = t => { $('bw-say').textContent = t; };
  for (const ev of ['mousedown', 'mouseup', 'keydown', 'keyup', 'contextmenu']) bar.addEventListener(ev, e => e.stopPropagation());
  const PERSONA = { m10: { name: 'm10', miss: 0.1, uptime: 0.85, risk: 'take' }, m25: { name: 'm25', miss: 0.25, uptime: 0.8, risk: 'take' } };
  const START = Math.floor(Date.now() / 1000) % 100000;
  let seed = START, speed = 1, busy = 0, boonAt = 0, endAt = 0;
  HD.noLeaveGuard(true);
  Save.reset(); HD.clearPact(); Object.assign(Save.data.upgrades, { arsenal: 1, sorcery: 1 });

  function begin() {   // the same path as tools/botbatch.js full runs
    const [w, v] = $('bw-w').value.split(':');
    if (v) { (Pact.data.best || (Pact.data.best = {}))[w] = { lv: 30 }; (Save.data.vbought || (Save.data.vbought = {}))[v] = true; (Save.data.variants || (Save.data.variants = {}))[w] = v; }
    else if (Save.data.variants) delete Save.data.variants[w];
    if (G.state !== 'title') HD.quitToTitle();
    HD.setPersona(PERSONA[$('bw-p').value]);
    HD.setGod(false); HD.setBot(true); HD.setWeapon(w); HD.newRun(seed++); G.state = 'play'; endAt = 0; boonAt = 0;
  }

  const riskDoor = () => G.room.phase === 'open' && G.doors.some(d => d.risk);   // the door itself, so its sign can be read
  const IS = {
    totem: () => G.goal && G.goal.kind === 'totem', hunt: () => G.goal && G.goal.kind === 'hunt', risk: () => riskDoor(),
    flow: () => G.flows && G.room.kind === 'combat', thorn: () => G.arena.thorns && G.room.kind === 'combat', boss: () => G.room.kind === 'boss',
  };
  const NAME = { totem: 'totemu', hunt: 'polowania', risk: 'ryzyka', flow: 'nurtu', thorn: 'cierni', boss: 'bossa' };
  const hush = () => { G.hitstop = 0; G.trauma = 0; G.toasts.length = 0; G.texts.length = 0; if (G.player) G.player.hpLag = G.player.hp; };
  async function jump(kind) {   // plays on in fast forward, unhurt, until the next room of this kind starts
    const job = ++busy, was = Sfx.muted;
    if (G.state === 'pause') HD.resume();
    if (G.state !== 'play' && G.state !== 'boon') begin();
    HD.setManual(true); HD.setGod(true); Sfx.muted = true; say('Przewijam do ' + NAME[kind] + '…');
    let from = G.room, ok = false;
    for (let n = 0; n < 60 * 60 * 60 && job === busy; ) {
      for (let k = 0; k < 600; k++, n++) {
        HD.step(1); if (G.hitstop > 0) G.hitstop = 0;
        if (G.state === 'dead' || G.state === 'complete') { begin(); HD.setGod(true); from = null; }
        if (kind === 'risk' ? G.room !== from && riskDoor() : G.room !== from && (from = G.room, IS[kind]())) { ok = true; break; }
      }
      hush(); if (ok) break;
      await new Promise(r => setTimeout(r));
    }
    Sfx.muted = was;
    if (job !== busy) return;
    busy = 0; HD.setGod(false); HD.setManual(false); hush(); if (!ok) say('Nie znalazłem w tym czasie. Kliknij jeszcze raz.');
  }

  // hold the boon cards for a moment, so the pick can be seen
  WATCH.hold = () => { if (busy) return false; const now = performance.now(); if (!boonAt) boonAt = now + 1800 / Math.max(1, speed); if (now < boonAt) return true; boonAt = 0; return false; };

  function caption() {
    const r = G.room; if (!r || !G.player) return '';
    if (G.state === 'dead') return 'Bot zginął. Za chwilę nowy run.';
    if (G.state === 'complete') return 'Bot wygrał run. Za chwilę nowy.';
    if (G.state === 'boon') return 'Wybór daru: bot bierze pierwszą kartę, która niczego nie zastępuje.';
    if (r.phase === 'open' || r.phase === 'cleared') { const d = G.doors.find(x => x.risk); return d ? 'Drzwi z ryzykiem: czy rozumiesz tabliczkę i czy nagroda kusi? (bot zawsze je bierze)' : 'Pokój wyczyszczony, bot idzie dalej.'; }
    const out = [];
    if (IS.totem()) out.push('TOTEM: osłania wrogów, dopóki stoi. Czy od razu widać, co zniszczyć?');
    if (IS.hunt()) out.push('POLOWANIE: czy widzisz dowódcę w tłumie i jego ataki?');
    if (r.risk) out.push('RYZYKO: ' + { swarm: 'większe fale', anointed: 'wrogowie z modyfikatorami', restless: 'wrogowie szybciej ponawiają ataki' }[r.risk] + '. Czy to czuć?');
    if (IS.flow()) out.push('NURT: czy widać, kiedy woda ruszy i dokąd zepchnie?');
    if (IS.thorn()) out.push('CIERNIE na ścianach bocznych: czy są widoczne?');
    if (r.kind === 'boss') out.push('Boss.');
    if (!out.length && G.variant === 'summoner') out.push('BINDER: czy bicz wygląda na ryzyko z bliska, czy na krótszy pocisk?');
    return out.join('   ') || 'Zwykły pokój.';
  }
  let held = null;   // stop for 3 s in front of a risk door
  setInterval(() => {
    if (!busy && G.state === 'play' && riskDoor() && held !== G.room) {
      const room = held = G.room; setTimeout(() => { if (busy || G.room !== room) return; HD.setManual(true); setTimeout(() => { if (!busy) HD.setManual(false); }, 3000); }, 500 / Math.max(1, speed));
    }
    if (!busy) say(caption());
    if (!busy && (G.state === 'dead' || G.state === 'complete')) { if (!endAt) endAt = performance.now() + 5000; else if (performance.now() > endAt) begin(); }
    G.timeScale = speed;
    for (const b of bar.querySelectorAll('[data-s]')) b.classList.toggle('on', +b.dataset.s === speed);
    $('bw-pause').textContent = G.state === 'pause' ? 'Wznów' : 'Pauza';
    $('bw-st').textContent = G.player ? biomeDef().short + ', pokój ' + G.chamber + ' · dary: ' + G.boons.length + ' · seed ' + G.seed : '';
  }, 150);

  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; Sfx.init(); b.blur();
    if (b.dataset.s) speed = +b.dataset.s;
    else if (b.dataset.j) jump(b.dataset.j);
    else if (b.id === 'bw-pause') { if (!busy) { if (G.state === 'pause') HD.resume(); else HD.pause(); } }
    else if (b.id === 'bw-new') { busy = 0; HD.setManual(false); begin(); }
  });
  for (const id of ['bw-w', 'bw-p']) $(id).addEventListener('change', e => { e.target.blur(); Sfx.init(); busy = 0; HD.setManual(false); begin(); });
  Object.assign(WATCH, { begin, jump, busy: () => busy });
  begin();
})();
</script>
`;

let html = fs.readFileSync(IN, 'utf8');
const once = (a, b, n = 1) => { const c = html.split(a).length - 1; if (c !== n) throw new Error(`expected ${n} x "${a}", found ${c}`); html = html.split(a).join(b); };
once("G.state === 'boon' && G.bot) pickBoon(", "G.state === 'boon' && G.bot && !WATCH.hold()) pickBoon(", 2);
once('<canvas id="game" tabindex="0"></canvas>\n', '<canvas id="game" tabindex="0"></canvas>\n' + css + head);
const end = html.lastIndexOf('</body>'); html = html.slice(0, end) + tail + html.slice(end);
fs.writeFileSync(OUT, html); console.log('written', path.relative(ROOT, OUT), (html.length / 1e6).toFixed(2) + ' MB');
