// HD-101 stage 2, prototype 1 (2026-12-24): the veiled totem and the commander's hunt IN MOTION, the real game 0.97.94 with goals.js.
// python3 prototypes/game-proto.py prototypes/hd101/goals.js prototypes/hd101/proto1.inject.js <out.html>
// Two things to pick: the veil (A shots from outside die on the circle / B only the totem is safe from them) and the commander's circle (A hits harder and faster / B its foes also take half damage).
(() => {
  Sfx.play = () => {};
  const BAR_H = 46, realH = Object.getOwnPropertyDescriptor(window, 'innerHeight').get;   // the game keeps clear of the page's own bar
  Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => realH.call(window) - BAR_H }); window.dispatchEvent(new Event('resize'));
  const K = window.HD101K, Q = CONFIG.goalRooms, PICK = { veil: null, ring: null }, ST = { list: true, speed: 1, me: false, today: false, kind: 'totem', biome: 0, weapon: 'blade', seed: 1, after: 0, ready: false, copied: false };
  const NAME = { veil: { A: 'gasi wszystko na kręgu', B: 'chroni tylko totem' }, ring: { A: 'bije mocniej i szybciej', B: 'do tego pół obrażeń' } }, BIOME = ['Krypta', 'Cinderworks', 'Vault', 'Dwór'], WPN = { blade: 'Miecz', bow: 'Łuk', staff: 'Kostur' };
  function room() {
    if (!ST.ready) { Object.assign(HD.Save.data.upgrades, { arsenal: 1, sorcery: 1 }); ST.ready = true; }
    K.kind = null; HD.setWeapon(ST.weapon); Input.clear(); HD.newRun(60 + ST.seed); G.state = 'play'; G.biome = ST.biome; const ch = ST.kind === 'totem' ? 4 : ST.biome === 3 ? 6 : 3; G.biomeCleared = ch - 1; G.metaDmg = [1, 1.6, 2.2, 2.8][ST.biome];   // stands in for the boons a real run has by then
    K.kind = ST.today ? null : ST.kind; enterRoom({ kind: 'combat', reward: 'boon' }); initAmbient(); View.staticDirty = true; ST.after = 0; who();
  }
  function who() { HD.setBot(!ST.me, 0.25); HD.setGod(!ST.me); G.timeScale = ST.speed; }
  const update0 = update;   // a finished room starts again with the next layout; nothing from the run (doors, boons) shows up here
  update = function (dt) { if (ST.list) return; update0(dt); if (G.state !== 'play' || ['reward', 'open', 'cleared'].includes(G.room.phase)) { ST.after += dt; if (ST.after > 1.4) { ST.seed++; room(); } } };
  const css = document.createElement('style'); css.textContent = `
    #p101 { position: fixed; inset: 0; z-index: 20; background: rgba(10,8,18,.95); color: #dfe6f2; font: 600 15px/1.5 'Trebuchet MS', sans-serif; overflow: auto; cursor: default }
    #p101 .in { max-width: 920px; margin: 4vh auto; padding: 0 24px 70px } #p101 h1 { font-size: 25px; margin: 0 0 6px; color: #fff } #p101 h2 { font-size: 17px; margin: 22px 0 6px; color: #ffe08a } #p101 p { margin: 4px 0; color: #c9d3e6 }
    #p101 .dim { color: #8b97b0; font-size: 13px } #b101 { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; height: 46px; box-sizing: border-box; overflow: hidden; white-space: nowrap; display: flex; gap: 4px; align-items: center; padding: 6px 10px; background: rgba(21,16,31,.94); font: 700 12px 'Trebuchet MS', sans-serif; color: #9fb0cc; cursor: default }
    .k101 { background: rgba(255,255,255,.07); color: #dfe6f2; border: 1px solid rgba(255,255,255,.25); padding: 5px 8px; font: inherit; cursor: pointer; margin: 2px 2px 2px 0 } .k101:hover { background: rgba(255,255,255,.17) } .k101.on { background: rgba(255,224,138,.22); border-color: #ffe08a; color: #ffe08a }`;
  document.head.appendChild(css);
  const list = document.createElement('div'), bar = document.createElement('div'); list.id = 'p101'; bar.id = 'b101'; document.body.append(list, bar);
  const say = t => PICK[t] ? `${PICK[t]} (${NAME[t][PICK[t]]})` : '?', line = () => `HD-101 p1: zasłona ${say('veil')}, krąg dowódcy ${say('ring')}`;
  const b = (id, label, on) => `<button class="k101${on ? ' on' : ''}" data-a="${id}">${label}</button>`;
  const cur = t => t === 'veil' ? { all: 'A', totem: 'B', off: 'bez' }[K.veil] : K.shield ? 'B' : 'A', set = (t, o) => { if (t === 'veil') K.veil = { A: 'all', B: 'totem', bez: 'off' }[o]; else K.shield = o === 'B'; };
  const pair = t => ['A', 'B'].map(o => b(`pick|${t}|${o}`, `${o} · ${NAME[t][o]}${PICK[t] === o ? ' ✓' : ''}`, PICK[t] === o)).join('');
  function draw() {
    list.style.display = ST.list ? '' : 'none';
    list.innerHTML = `<div class="in"><h1>HD-101, prototyp 1: totem i dowódca w ruchu</h1>
      <p>Prawdziwa gra 0.97.94 z Twoimi wyborami z makiety: totem pod zasłoną, pal z czaszkami, dowódca, cel pod nazwą pokoju. Domyślnie gra bot w trybie nieśmiertelnym. <b>G</b> oddaje Ci stery.</p>
      <h2>1. Totem: co robi zasłona</h2><p>Co ${Q.totem.every} s totem przyzywa grupę. Rani go tylko ten, kto stoi w kręgu. A: strzał z zewnątrz gaśnie na kręgu, więc wrogowie w środku też są bezpieczni. B: gaśnie tylko na totemie, wrogów w kręgu trafisz z daleka. Różnicę widać łukiem i kosturem.</p>${pair('veil')} ${b('show|totem|bow', 'pokaż → łuk')}${b('show|totem|blade', 'pokaż → miecz')}
      <h2>2. Dowódca: co daje krąg</h2><p>A: straż w kręgu bije o połowę mocniej, porusza się szybciej i krócej odpoczywa między ciosami. Zapowiedzi ciosów zostają tak samo długie. B: do tego dostaje w kręgu połowę obrażeń, więc jest po co wyciągać ją na zewnątrz. Gdy dowódca padnie, krąg znika i posiłki przestają przychodzić.</p>${pair('ring')} ${b('show|hunt|blade', 'pokaż → miecz')}${b('show|hunt|bow', 'pokaż → łuk')}
      <h2>Co zmierzył bot</h2><p>Po 250 pokoi na broń i biom (krypta, Cinderworks, Vault), porównanie z dzisiejszym pokojem tego samego numeru. <b>Totem, miecz:</b> 13–14 s zamiast 17–22, obrażenia podobne. <b>Totem, łuk:</b> 32–43 s zamiast 26–30 i 3–6 razy więcej obrażeń przy A (53–89 na pokój), 52–76 przy B, 33–44 bez zasłony. Kostur jest pośrodku. <b>Dowódca:</b> mieczem 13–15 s zamiast 18–21 i około 1,5 raza więcej obrażeń, łukiem 2,5–4,5 raza więcej. Prawie wszystkie zadaje on sam (w krypcie około 90%), nie straż: krąg A dokłada do 26%, zwykle kilkanaście. Bot nie umie wyciągać straży z kręgu, więc tego, czy się to opłaca, nie zmierzył.</p>
      <p>Moja rekomendacja: zasłona B i krąg B. Zasłona B tak samo zmusza do wejścia w krąg, ale nie odbiera łukowi strzałów do wrogów. Krąg A jest za słaby, żeby ktoś zmieniał przez niego plan; B daje wyraźny powód.</p>
      <p class="dim">Klawisze: 1 totem · 2 dowódca · O dzisiejszy pokój z falami · V biom · N broń · Z zasłona (A, B, bez) · X krąg · T zwolnienie · G grasz Ty / bot · Esc lista · C kopiuj. Grając samemu, możesz zginąć; pokój startuje od nowa z innym układem. W dalszych biomach postać bije mocniej w zastępstwie boonów, to przybliżenie. Bez dźwięku. Liczby są wstępne.</p></div>`;
    bar.innerHTML = b('list', 'Lista (Esc)', ST.list) + b('kind|totem', 'Totem (1)', !ST.today && ST.kind === 'totem') + b('kind|hunt', 'Dowódca (2)', !ST.today && ST.kind === 'hunt') + b('today', 'Dziś (O)', ST.today) + b('biome', `${BIOME[ST.biome]} (V)`) + b('weapon', `${WPN[ST.weapon]} (N)`) + (ST.kind === 'totem' ? b('swap|veil', `Zasłona ${cur('veil')} (Z)`) : b('swap|ring', `Krąg ${cur('ring')} (X)`)) + b('speed', `×${ST.speed} (T)`, ST.speed !== 1) + b('me', ST.me ? 'Grasz Ty (G)' : 'Gra bot (G)', ST.me)
      + `<span style="margin-left:auto"></span>` + b('copy', ST.copied ? 'Skopiowano ✓' : 'Kopiuj wybory (C)', ST.copied);
  }
  function copy() {
    const s = line(), fb = () => { const ta = document.createElement('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;left:20px;right:20px;bottom:60px;height:44px;z-index:30'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} setTimeout(() => ta.remove(), 5000); };
    try { navigator.clipboard.writeText(s).catch(fb); } catch (e) { fb(); } ST.copied = true; setTimeout(() => { ST.copied = false; draw(); }, 2500);
  }
  function act(id) {
    const [k, a, o] = id.split('|'), go = () => { ST.list = false; room(); };
    if (k === 'list') { ST.list = !ST.list; if (!ST.list && !ST.ready) room(); }
    else if (k === 'kind') { ST.kind = a; ST.today = false; go(); } else if (k === 'today') { ST.today = !ST.today; go(); } else if (k === 'show') { ST.kind = a; ST.weapon = o; ST.today = false; go(); }
    else if (k === 'biome') { ST.biome = (ST.biome + 1) % 4; go(); } else if (k === 'weapon') { const w = Object.keys(WPN); ST.weapon = w[(w.indexOf(ST.weapon) + 1) % 3]; go(); }
    else if (k === 'pick') { PICK[a] = PICK[a] === o ? null : o; set(a, o); } else if (k === 'swap') { const L = a === 'veil' ? ['A', 'B', 'bez'] : ['A', 'B']; set(a, L[(L.indexOf(cur(a)) + 1) % L.length]); }
    else if (k === 'speed') { ST.speed = ST.speed === 1 ? 0.4 : 1; who(); } else if (k === 'me') { ST.me = !ST.me; go(); } else if (k === 'copy') copy();
    draw();
  }
  for (const el of [list, bar]) { for (const t of ['mousedown', 'mouseup', 'click']) el.addEventListener(t, e => { e.stopPropagation(); if (t === 'click') { const q = e.target.closest('[data-a]'); if (q) { q.blur(); act(q.dataset.a); } } }); }
  window.addEventListener('keydown', e => {
    const id = { Digit1: 'kind|totem', Digit2: 'kind|hunt', KeyO: 'today', KeyV: 'biome', KeyN: 'weapon', KeyZ: 'swap|veil', KeyX: 'swap|ring', KeyT: 'speed', KeyG: 'me', KeyC: 'copy', Escape: 'list' }[e.code];
    if (id) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) act(id); } else if (ST.list) e.stopImmediatePropagation();
  }, true);
  window.__HD101P = { ST, PICK, K, act, line };
  draw();
})();
