// HD-098 stage 2, prototype 1 (2026-12-24): the Cinderworks' own rooms and the wall nozzles IN MOTION, the real game 0.97.93 with vents.js.
// python3 prototypes/game-proto.py prototypes/hd098/vents.js prototypes/hd098/proto1.inject.js <out.html>
// Two things to pick: the rhythm (A one nozzle after another / B all at once) and the steam (A thin / B dense). The bot plays by default; B = take over.
(() => {
  Sfx.play = () => {};
  const BAR_H = 46, realH = Object.getOwnPropertyDescriptor(window, 'innerHeight').get;   // the game keeps clear of the page's own bar
  Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => realH.call(window) - BAR_H }); window.dispatchEvent(new Event('resize'));
  const K = window.HD098K, V = CONFIG.cinderVents, ST = { list: true, speed: 1, me: false, today: false, lay: 1, after: 0, ready: false, copied: false }, PICK = { rhythm: null, steam: null };
  const NAME = { rhythm: { A: 'po kolei', B: 'wszystkie naraz' }, steam: { A: 'rzadka', B: 'gęsta' } };
  function room() {
    if (!ST.ready) { HD.setWeapon('blade'); ST.ready = true; }
    Input.clear(); HD.newRun(40 + ST.lay); G.state = 'play'; G.biome = 1; G.biomeCleared = 1; K.on = !ST.today; K.force = ST.lay;
    HD.enterRoom({ kind: 'combat', reward: 'boon' }); initAmbient(); View.staticDirty = true; ST.after = 0; who();
  }
  function who() { HD.setBot(!ST.me, 0.25); HD.setGod(!ST.me); G.timeScale = ST.speed; }
  // a finished room starts again; nothing from the run (doors, boons) shows up here
  const update0 = update;
  update = function (dt) {
    if (ST.list) return;
    update0(dt);
    const done = G.state !== 'play' || G.room.phase === 'reward' || G.room.phase === 'open' || G.room.phase === 'cleared';
    if (done) { ST.after += dt; if (ST.after > 1.2) room(); }
  };
  const css = document.createElement('style'); css.textContent = `
    #p98 { position: fixed; inset: 0; z-index: 20; background: rgba(10,8,18,.95); color: #dfe6f2; font: 600 15px/1.5 'Trebuchet MS', sans-serif; overflow: auto; cursor: default }
    #p98 .in { max-width: 900px; margin: 5vh auto; padding: 0 24px } #p98 h1 { font-size: 25px; margin: 0 0 6px; color: #fff } #p98 h2 { font-size: 17px; margin: 26px 0 6px; color: #ffe08a } #p98 p { margin: 4px 0; color: #c9d3e6 }
    #p98 .dim { color: #8b97b0; font-size: 13px } #b98 { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; height: 46px; box-sizing: border-box; overflow: hidden; white-space: nowrap; display: flex; gap: 6px; align-items: center; padding: 6px 10px; background: rgba(21,16,31,.94); font: 700 13px 'Trebuchet MS', sans-serif; color: #9fb0cc; cursor: default }
    .k98 { background: rgba(255,255,255,.07); color: #dfe6f2; border: 1px solid rgba(255,255,255,.25); padding: 5px 10px; font: inherit; cursor: pointer; margin: 2px 4px 2px 0 } .k98:hover { background: rgba(255,255,255,.17) } .k98.on { background: rgba(255,224,138,.22); border-color: #ffe08a; color: #ffe08a }
    #b98 .line { color: #ffe08a; margin-left: auto; user-select: text }`;
  document.head.appendChild(css);
  const list = document.createElement('div'), bar = document.createElement('div'); list.id = 'p98'; bar.id = 'b98'; document.body.append(list, bar);
  const line = () => `HD-098 p1: rytm ${PICK.rhythm ? PICK.rhythm + ' (' + NAME.rhythm[PICK.rhythm] + ')' : '?'}, para ${PICK.steam ? PICK.steam + ' (' + NAME.steam[PICK.steam] + ')' : '?'}`;
  const b = (id, label, on) => `<button class="k98${on ? ' on' : ''}" data-a="${id}">${label}</button>`;
  const cur = t => t === 'rhythm' ? (K.mode === 'all' ? 'B' : 'A') : K.steam;
  const pair = t => ['A', 'B'].map(o => b(`pick|${t}|${o}`, `${o} · ${NAME[t][o]}${PICK[t] === o ? ' ✓' : ''}`, PICK[t] === o)).join('');
  function draw() {
    list.style.display = ST.list ? '' : 'none';
    list.innerHTML = `<div class="in"><h1>HD-098, prototyp 1: pokoje Cinderworks w ruchu</h1>
      <p>Prawdziwa gra 0.97.93: Twoje cztery układy z mniejszą liczbą bloków i dysze na ścianach. Para rani Ciebie (${V.damage}, przed mnożnikiem biomu) i wrogów (${V.foeDamage}). Domyślnie gra bot w trybie nieśmiertelnym, Ty patrzysz.</p>
      <h2>1. Rytm dysz</h2><p>A: dmucha jedna, potem druga. B: obie naraz, trudniej znaleźć miejsce. W układzie 4 jest jedna dysza, więc nie widać różnicy.</p>${pair('rhythm')} ${b('show|1', 'pokaż → układ 1')}${b('show|2', 'pokaż → układ 2')}
      <h2>2. Para</h2><p>A: widać przez nią wrogów. B: mocniejsza, ale na chwilę zasłania. Patrz na wrogów w pasie w momencie wybuchu.</p>${pair('steam')} ${b('slow|2', 'pokaż → wolno, układ 2')}
      <h2>Co zmierzył bot</h2><p>Na pokój: przy A dysze trafiają 1,3–2,6 wroga i 0,2–0,3 raza bota, przy B 1,8–4,0 wroga i 0,3–0,5 raza bota (zależnie od broni; bot przegapia 30% ostrzeżeń). Mieczem pokój trwa tyle co dziś, łukiem trochę krócej.</p>
      <p>Moja rekomendacja: rytm A, para A.</p>
      <p class="dim">Klawisze: 1–4 układ · Z rytm · X para · T zwolnienie · O dzisiejszy pokój · G grasz Ty / bot · Esc lista · C kopiuj. Grając samemu, możesz zginąć; pokój startuje od nowa. Bez dźwięku.</p></div>`;
    bar.innerHTML = b('list', 'Lista (Esc)', ST.list) + 'Układ ' + [1, 2, 3, 4].map(i => b('lay|' + i, i, !ST.today && ST.lay === i)).join('') + b('today', 'Dziś (O)', ST.today) + b('swap|rhythm', `Rytm ${cur('rhythm')} (Z)`) + b('swap|steam', `Para ${cur('steam')} (X)`) + b('speed', `Tempo ×${ST.speed} (T)`, ST.speed !== 1) + b('me', ST.me ? 'Grasz Ty (G)' : 'Gra bot (G)', ST.me) + `<span class="line">${line()}</span>` + b('copy', ST.copied ? 'Skopiowano ✓' : 'Kopiuj (C)', ST.copied);
  }
  const set = (t, o) => { if (t === 'rhythm') K.mode = o === 'B' ? 'all' : 'turn'; else K.steam = o; };
  function copy() {
    const s = line(), fb = () => { const ta = document.createElement('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;left:20px;right:20px;bottom:60px;height:44px;z-index:30'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} setTimeout(() => ta.remove(), 5000); };
    try { navigator.clipboard.writeText(s).catch(fb); } catch (e) { fb(); } ST.copied = true; setTimeout(() => { ST.copied = false; draw(); }, 2500);
  }
  function act(id) {
    const [k, a, o] = id.split('|');
    if (k === 'list') { ST.list = !ST.list; if (!ST.list && !ST.ready) room(); }
    else if (k === 'lay') { ST.lay = +a; ST.today = false; ST.list = false; room(); } else if (k === 'today') { ST.today = !ST.today; ST.list = false; room(); }
    else if (k === 'show' || k === 'slow') { ST.lay = +a; ST.today = false; ST.list = false; ST.speed = k === 'slow' ? 0.4 : 1; room(); }
    else if (k === 'pick') { PICK[a] = PICK[a] === o ? null : o; set(a, o); } else if (k === 'swap') set(a, cur(a) === 'A' ? 'B' : 'A');
    else if (k === 'speed') { ST.speed = ST.speed === 1 ? 0.4 : 1; who(); } else if (k === 'me') { ST.me = !ST.me; ST.list = false; room(); } else if (k === 'copy') copy();
    draw();
  }
  for (const el of [list, bar]) { for (const t of ['mousedown', 'mouseup', 'click']) el.addEventListener(t, e => { e.stopPropagation(); if (t === 'click') { const q = e.target.closest('[data-a]'); if (q) { q.blur(); act(q.dataset.a); } } }); }
  window.addEventListener('keydown', e => {
    const id = { Digit1: 'lay|1', Digit2: 'lay|2', Digit3: 'lay|3', Digit4: 'lay|4', KeyZ: 'swap|rhythm', KeyX: 'swap|steam', KeyT: 'speed', KeyO: 'today', KeyG: 'me', KeyC: 'copy', Escape: 'list' }[e.code];
    if (id) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) act(id); } else if (ST.list) e.stopImmediatePropagation();
  }, true);
  window.__HD098P = { ST, PICK, K, act, line };
  draw();
})();
