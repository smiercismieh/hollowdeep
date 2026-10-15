// =====================================================================================
// WIKI — the Hollowdeep Codex (dist/hollowdeep-wiki.html). A dev tool built from the SAME
// game code: stats come from CONFIG, art from the real draw functions, the live inspector runs
// the real simulation. Nothing here is saved: Save and RunLog writes are stubbed out below.
// UI text is Polish (it's a tool for Maciej); game names stay English.
// =====================================================================================
const Wiki = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DPR = () => Math.min(window.devicePixelRatio || 1, 3);
  const FOE_ORDER = ['husk', 'bonecaller', 'brute', 'elite', 'swarmer', 'hexer', 'thrall', 'flarecaster', 'bulwark', 'stoker', 'sporecap', 'lasher', 'stalker', 'thornroot', 'broodpod', 'thornpetal', 'oathknight', 'lancer', 'adept', 'champion'];
  const BOSS_ORDER = ['warden', 'kiln', 'thorn', 'king'];
  const HOME = { husk: 0, bonecaller: 0, brute: 0, elite: 0, swarmer: 0, hexer: 0, thrall: 1, flarecaster: 1, bulwark: 1, stoker: 1, sporecap: 2, lasher: 2, stalker: 2, thornroot: 2, broodpod: 2, thornpetal: 2, oathknight: 3, lancer: 3, adept: 3, champion: 3, king: 3, warden: 0, kiln: 1, thorn: 2 };
  const ELITE_OF = { elite: 'brute', champion: 'oathknight' };   // the champion: the court's duel (chamber 3)   // the elite rolls in elite chambers, not from typeWeights
  const SUMMONED = { stoker: ['kiln', 'faza 2'], thornroot: ['thorn', 'faza 1'], broodpod: ['thorn', 'faza 2'], thornpetal: ['thorn', 'faza 3'] };   // foes / parts only a boss brings in (0.97.02, 0.97.04)
  const CRYPT_FOES = ['husk', 'bonecaller', 'brute', 'elite', 'swarmer', 'hexer'];

  // ---- isolation: the codex never touches the player's save or run log ---------------------
  function isolate() {
    for (const k of Object.keys(RunLog)) if (typeof RunLog[k] === 'function' && k !== 'load' && k !== 'count') RunLog[k] = () => {};
    RunLog.cur = null;
    Save.data = Save.defaults(); Save.persistent = false; Save.write = () => {};
    Pact.data = Pact.defaults(); Pact.persistent = false; Pact.write = () => {};   // 0.97.23: the Codex shows the plain game (Pact 0)
    drawScreenOverlays = function () {};   // no vignette / low-HP red over the zoomed view
  }

  // ---- number formatting -------------------------------------------------------------------
  const fmtN = v => typeof v === 'boolean' ? (v ? 'tak' : 'nie') : Number.isFinite(v) ? (Number.isInteger(v) ? String(v) : String(+v.toFixed(3))) : String(v);
  const pctS = v => Math.round(v * 100) + '%';
  function fmtVal(v, percent) {
    const one = x => (percent && typeof x === 'number') ? pctS(x) : fmtN(x);
    if (Array.isArray(v)) {
      if (v.length === 2 && !percent && v.every(x => typeof x === 'number')) return `${fmtN(v[0])}–${fmtN(v[1])}`;   // a range
      return v.map(one).join(' / ');                                                                                 // one value per phase
    }
    if (v && typeof v === 'object') return Object.entries(v).map(([k, x]) => `${k} ${fmtVal(x)}`).join(', ');
    return one(v);
  }
  const getPath = (o, path) => path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  // "{windup}" / "{sweep.range}" / "{sweepChain%}" -> live CONFIG value
  function fill(tpl, cfg, missing) {
    return esc(tpl).replace(/\{([a-zA-Z0-9_.]+)(%?)\}/g, (m, path, pc) => {
      const v = getPath(cfg, path);
      if (v === undefined) { if (missing) missing.push(path); return `<span class="k">?${path}</span>`; }
      return `<span class="k">${fmtVal(v, !!pc)}</span>`;
    });
  }
  function flatten(o, pre = '', out = []) {
    for (const [k, v] of Object.entries(o)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, pre + k + '.', out);
      else out.push([pre + k, v]);
    }
    return out;
  }

  // ---- where a type appears ---------------------------------------------------------------
  function appearances(type) {
    const out = [];
    CONFIG.biomes.forEach((b, i) => {
      if (b.boss === type) { out.push({ i, b, boss: true }); return; }
      if (SUMMONED[type] && b.boss === SUMMONED[type][0]) { out.push({ i, b, summon: true }); return; }
      const w = b.typeWeights[ELITE_OF[type] || type];
      if (w === undefined) return;
      const total = Object.values(b.typeWeights).reduce((a, x) => a + x, 0);
      out.push({ i, b, w, share: w / total, unlock: (b.unlockChamber || {})[type] || 1, elite: !!ELITE_OF[type] });
    });
    return out;
  }

  // ---- drawing creatures with the game's own art -------------------------------------------
  let sandboxBusy = false;
  function withCtx(g, fn) { const main = ctx; ctx = g; try { fn(); } finally { ctx = main; } }
  // A posed, idle creature for thumbnails / the lineup (does not join G.enemies).
  function posedEnemy(type, biome) {
    const ob = G.biome; G.biome = biome;
    const e = makeEnemy(type, 640, 360);
    G.biome = ob;
    e.age = 5; e.face = 0; e.t = 0.3; e.bob = 0;
    if (type === 'stalker') e.revealT = 99;   // camouflage off, or the thumbnail is a ghost
    if (e.def.boss) { e.state = 'idle'; e.idleT = 99; e.phase = 1; }
    return e;
  }
  const artScale = type => ART_SCALE[type] || 1;
  // world-space half-extent the art can reach (generous; hitbox radius × art scale × margin)
  const reach = (type, r) => r * artScale(type) * (ENEMY_DEFS[type] && ENEMY_DEFS[type].boss ? 2.7 : 2.25) + 10;
  function drawPosed(g, e, x, y, s) {
    withCtx(g, () => {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      drawShadow(0, 0, e.r);
      drawEnemyBody(e);
      ctx.restore();
    });
  }
  function posedPlayer() { const p = makePlayer(); p.aim = 0; p.x = p.px = 0; p.y = p.py = 0; return p; }
  function drawPosedPlayer(g, x, y, s) {
    const p = posedPlayer();
    withCtx(g, () => {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      drawShadow(0, 0, p.r); drawPlayer(p, 0, 0);
      ctx.restore();
    });
  }
  function floorBg(g, w, h, biome) {
    const look = BIOME_LOOK[CONFIG.biomes[biome].id] || {};
    g.fillStyle = (look.floorGrad && look.floorGrad[1]) || COLORS.floorA; g.fillRect(0, 0, w, h);
  }
  function thumb(canvas, type, biome) {
    const css = canvas.clientWidth || 228, dpr = DPR();
    canvas.width = canvas.height = Math.round(css * dpr);
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = COLORS.floorB; g.fillRect(0, 0, canvas.width, canvas.height);
    if (type === 'player') {
      const s = css / (CONFIG.player.radius * 7) * dpr;
      drawPosedPlayer(g, canvas.width / 2, canvas.height * 0.55, s);
      return;
    }
    const e = posedEnemy(type, biome), half = reach(type, e.r);
    const s = css / (half * 2) * dpr;
    drawPosed(g, e, canvas.width / 2, canvas.height * 0.53, s);
  }

  // ---- page sections -----------------------------------------------------------------------
  // Side view only (0.97.07, Maciej): the top view is gone from the game and the Codex.
  const FRONT_VIEW = { kiln: 1, thorn: 1 };   // stationary bosses face the camera in the side-view set
  function biomeChips(type) {
    if (!CRYPT_FOES.includes(type)) return '';
    return `<div class="chips" role="group" aria-label="Wariant biomu">${CONFIG.biomes.map((b, i) =>
      `<button class="chip" data-act="variant" data-type="${type}" data-biome="${i}" aria-pressed="${i === 0}">${esc(b.short)}</button>`).join('')}</div>`;
  }
  function sideBox(type) {
    return `<div class="side">
      <div class="thumb"><canvas data-thumb="${type}" data-biome="${HOME[type] || 0}" aria-label="Wygląd: ${esc(type)}"></canvas></div>
      ${biomeChips(type)}
      <button class="live" data-act="inspect" data-type="${type}">Podgląd na żywo</button>
    </div>`;
  }
  function statTable(type, cfg, apps) {
    const rows = apps.map(a => {
      const b = a.b, hp = Math.round(cfg.hp * b.enemyHpMult);
      const where = a.boss ? 'boss biomu' : a.summon ? `przywołuje go ${ENEMY_DEFS[SUMMONED[type][0]].name} (${SUMMONED[type][1]})` : `${a.elite ? 'komnaty elitarne ' + b.eliteChambers.join(', ') : 'od komnaty ' + a.unlock + ', waga ' + fmtN(a.w) + ' (' + pctS(a.share) + ' wag)'}`;
      const name = CRYPT_FOES.includes(type) && FOE_VARIANTS[b.id] && FOE_VARIANTS[b.id][type] ? FOE_VARIANTS[b.id][type].name : ENEMY_DEFS[type].name;
      return `<tr><td>${esc(b.short)}</td><td>${esc(name)}</td><td class="n">${hp}</td><td class="n">×${fmtN(b.enemyDmgMult)}</td><td class="g">${where}</td></tr>`;
    }).join('');
    return `<div class="tbl-wrap"><table><thead><tr><th>Biom</th><th>Nazwa</th><th class="n">HP</th><th class="n">Obrażenia</th><th>Występowanie</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function rawTable(cfg) {
    const rows = flatten(cfg).map(([k, v]) => {
      const leaf = k.split('.').pop(), gl = WIKI_KEYS[k] || WIKI_KEYS[leaf] || '';
      return `<tr><td class="num">${esc(k)}</td><td class="n">${esc(fmtVal(v))}</td><td class="g">${esc(gl)}</td></tr>`;
    }).join('');
    return `<details><summary>Wszystkie parametry z CONFIG</summary><div class="tbl-wrap"><table><tbody>${rows}</tbody></table></div></details>`;
  }
  function creatureEntry(type) {
    const def = ENEMY_DEFS[type], cfg = def.cfg, T = WIKI_FOES[type], apps = appearances(type);
    const tags = [def.boss ? 'boss' : (cfg.ranged ? 'dystansowy' : 'wręcz'), `r=${cfg.radius} px`, `prędkość ${fmtN(cfg.speed || 0)}`,
      cfg.cost !== undefined ? `koszt ${fmtN(cfg.cost)}` : null, `Embery ${fmtN(cfg.embers)}`, artScale(type) !== 1 ? `skala grafiki ×${artScale(type)}` : null].filter(Boolean);
    const atk = T.attacks.map(a => `<li><div><b>${esc(a.name)}</b>${a.phases ? `<div class="ph">${[1, 2, 3].map(n => `<span class="${a.phases.includes(n) ? 'on' : ''}">F${n}</span>`).join('')}</div>` : ''}</div><div>${fill(a.text, cfg)}</div></li>`).join('');
    return `<article class="entry" id="c-${type}">
      ${sideBox(type)}
      <div style="min-width:0">
        <div class="head-row"><h3>${esc(def.name)}</h3><span class="tag">${esc(T.role)}</span></div>
        <p class="flavor">${esc(def.flavor || '')}</p>
        <div style="margin-top:8px">${tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <h4>Zachowanie</h4><p>${fill(T.behavior, cfg)}</p>
        <h4>${def.boss ? 'Moveset' : 'Ataki'}</h4><ul class="attacks">${atk}</ul>
        <h4>Jak walczyć</h4><p>${fill(T.counter, cfg)}</p>
        <h4>Gdzie i ile</h4>${statTable(type, cfg, apps)}
        ${rawTable(cfg)}
      </div></article>`;
  }

  function sectionFoes() {
    const groups = CONFIG.biomes.map((b, i) => ({ b, list: FOE_ORDER.filter(t => HOME[t] === i) }));
    return `<section id="foes"><h2>Przeciwnicy</h2>
      <p class="lede">${FOE_ORDER.length} typów, pogrupowane według biomu pochodzenia. Liczby pochodzą prosto z CONFIG (HP w tabeli już z mnożnikiem biomu, obrażenia w opisach bez mnożnika). Miniatury są dopasowane do ramki (prawdziwe proporcje: sekcja „Skala i wygląd”). „Podgląd na żywo” uruchamia prawdziwą symulację z zoomem i zwolnieniem.</p>
      ${groups.map(g => `<div class="group-h">${esc(g.b.name)}</div><div class="entries">${g.list.map(creatureEntry).join('')}</div>`).join('')}
    </section>`;
  }
  function sectionBosses() {
    return `<section id="bosses"><h2>Bossowie</h2>
      <p class="lede">Moveset z fazami, w których atak może paść. W podglądzie na żywo możesz wybrać fazę i wymusić konkretny atak.</p>
      <div class="entries">${BOSS_ORDER.map(creatureEntry).join('')}</div></section>`;
  }

  // ---- side-view pose sheet ------------------------------------------------------------------
  // One row per state, 7 evenly spaced moments. Each row: [state, duration, label, setup?].
  // duration: CONFIG key of the creature, a number of seconds, or 'walk' (one gait cycle, by age).
  const WB = () => CONFIG.boss, WK = () => CONFIG.kiln, WT = () => CONFIG.thorn;
  const POSE_SHEET = {
    thrall: [['chase', 'walk', 'chód', e => { e.vx = 120; }], ['windup', 'windup', 'zamach'], ['lunge', 'lungeTime', 'wypad'], ['recover', 'recovery', 'odpoczynek']],
    bulwark: [['advance', 'walk', 'marsz', e => { e.vx = 60; }], ['windup', 'windup', 'zamach tarczą'], ['bash', 'bashTime', 'uderzenie'], ['recover', 'recovery', 'po uderzeniu'], ['stagger', 'breakStun', 'rozbita garda', e => { e.guardDown = 2; }]],
    sporecap: [['walk', 'walk', 'chód', e => { e.vx = 40; }], ['swell', 'swell', 'nabrzmiewanie'], ['recover', 'recovery', 'po wybuchu'], ['stagger', 'staggerTime', 'przerwany']],
    lasher: [['idle', 'walk', 'czeka'], ['aim', 'aimTime', 'celowanie', e => { e.aimDir = 0.2; }], ['lash', 0.25, 'smagnięcie', (e, u) => { e.aimDir = 0.2; e.vine = 270 * Math.min(1, u * 1.3); }], ['retract', 'retract', 'zwijanie', (e, u) => { e.aimDir = 0.2; e.vineFrom = 270; e.vine = 270 * (1 - u); }], ['bite_w', 'biteWindup', 'zamach na ugryzienie'], ['bite_r', 'biteRecovery', 'ugryzienie'], ['stagger', 'staggerTime', 'przerwany']],
    king: [['idle', 'walk', 'krok', e => { e.vx = 90; }], ['intro', () => CONFIG.king.introTime, 'wejście (wstaje z kolana)'],
      ['combo_w', () => CONFIG.king.combo.windups[0], 'seria: zamach', e => { e.cut = 0; e.cuts = 3; }], ['combo', () => CONFIG.king.combo.active, 'seria: cięcie', e => { e.cut = 0; e.cuts = 3; }],
      ['combo_w', () => CONFIG.king.combo.windups[1], 'seria: zamach 2', e => { e.cut = 1; e.cuts = 3; }], ['combo', () => CONFIG.king.combo.active, 'seria: cięcie 2', e => { e.cut = 1; e.cuts = 3; }],
      ['combo_w', () => CONFIG.king.combo.windups[2], 'finał z góry: zamach', e => { e.cut = 3; e.cuts = 4; e.phase = 2; }], ['combo', () => CONFIG.king.combo.active, 'finał z góry', e => { e.cut = 3; e.cuts = 4; e.phase = 2; }],
      ['guard', () => CONFIG.king.guard.raise + CONFIG.king.guard.time[0], 'garda'], ['riposte_w', () => CONFIG.king.guard.riposteWindup, 'riposta: zamach'], ['riposte', () => CONFIG.king.guard.riposteTime, 'riposta'],
      ['lunge_w', () => CONFIG.king.lunge.windup, 'wypad: zamach'], ['lunge', () => CONFIG.king.lunge.time, 'wypad'], ['spin_w', () => CONFIG.king.lunge.spinWindup, 'obrót po wypadzie'],
      ['backstep', () => CONFIG.king.backstep.time, 'odskok'], ['sunwave_w', () => CONFIG.king.sunwave.windup, 'fale światła'], ['pillars_w', () => CONFIG.king.pillars.windup, 'filary światła'],
      ['crescent_w', () => CONFIG.king.crescents.windup, 'sierpy księżyca', e => { e.phase = 3; }], ['rend_w', () => CONFIG.king.rend.windup, 'rozdarcie: zamach', e => { e.phase = 3; e.rendX = e.x; e.rendY = e.y; e.rendA = 0.7; }],
      ['recover', () => CONFIG.king.rend.recovery, 'wyczerpany po rozdarciu', e => { e.spent = true; e.recT = CONFIG.king.rend.recovery; e.phase = 3; }],
      ['stagger', () => CONFIG.king.guard.breakStun, 'rozbita garda'], ['transition', () => CONFIG.king.phaseTransition, 'zmiana fazy (zaćmienie)', e => { e.phase = 3; }]],
    oathknight: [['stalk', 'walk', 'krok', e => { e.vx = 80; }], ['cut_w', () => CONFIG.enemies.oathknight.cuts[0].windup, 'cięcie 1: zamach', e => { e.cut = 0; }], ['cut', () => CONFIG.enemies.oathknight.cuts[0].active, 'cięcie 1', e => { e.cut = 0; }],
      ['cut_w', () => CONFIG.enemies.oathknight.cuts[1].windup, 'cięcie 2: zamach', e => { e.cut = 1; }], ['cut', () => CONFIG.enemies.oathknight.cuts[1].active, 'cięcie 2', e => { e.cut = 1; }], ['recover', 'recovery', 'odpoczynek'],
      ['guard', () => CONFIG.enemies.oathknight.guardRaise + CONFIG.enemies.oathknight.guardTime, 'garda'], ['riposte_w', 'riposteWindup', 'riposta: zamach'], ['riposte', 'riposteTime', 'riposta'], ['stagger', 'breakStun', 'rozbita garda', e => { e.stunT = e.def.cfg.breakStun; }]],
    champion: [['stalk', 'walk', 'krok', e => { e.vx = 80; }], ['cut_w', () => CONFIG.enemies.champion.cuts[0].windup, 'cięcie 1: zamach', e => { e.cut = 0; }], ['cut', () => CONFIG.enemies.champion.cuts[0].active, 'cięcie 1', e => { e.cut = 0; }],
      ['cut_w', () => CONFIG.enemies.champion.cuts[2].windup, 'z góry: zamach', e => { e.cut = 2; }], ['cut', () => CONFIG.enemies.champion.cuts[2].active, 'z góry', e => { e.cut = 2; }], ['guard', () => CONFIG.enemies.champion.guardRaise + CONFIG.enemies.champion.guardTime, 'garda'],
      ['riposte_w', 'riposteWindup', 'riposta: zamach'], ['lunge_w', () => CONFIG.enemies.champion.lunge.windup, 'wypad: zamach'], ['lunge', () => CONFIG.enemies.champion.lunge.time, 'wypad'], ['flare_w', () => CONFIG.enemies.champion.flare.windup, 'rozbłysk słońca'], ['stagger', 'breakStun', 'rozbita garda', e => { e.stunT = e.def.cfg.breakStun; }]],
    lancer: [['move', 'walk', 'krok', e => { e.vx = 90; }], ['aim', 'aimTime', 'celowanie', e => { e.dir = 0.25; }], ['thrust', 'thrustTime', 'pchnięcie', e => { e.dir = 0.25; }], ['exposed', 'exposedTime', 'odsłonięty'], ['sweep_w', 'sweepWindup', 'zamach drzewcem'], ['sweep_r', 'sweepRecovery', 'po zamachu']],
    adept: [['move', 'walk', 'szybowanie', e => { e.vx = 70; }], ['aim', 'castTime', 'rzut sierpem'], ['recover', 0.45, 'po rzucie'], ['stagger', 'staggerTime', 'przerwany']],
    husk: [['chase', 'walk', 'chód'], ['windup', 'windup', 'zamach'], ['lunge', 'lungeTime', 'wypad'], ['recover', 'recovery', 'odpoczynek']],
    stalker: [['prowl', 'walk', 'skradanie'], ['reveal', 'revealTime', 'ujawnienie'], ['pounce', 'pounceTime', 'skok'], ['exposed', 'exposedTime', 'odsłonięty']],
    bonecaller: [['move', 'walk', 'chód', e => { e.vx = 60; }], ['aim', 'aimTime', 'celowanie', e => { e.aimDir = 0.3; }], ['aim', 'aimTime', 'celowanie w dół', e => { e.aimDir = 1.0; }], ['recover', 'recover', 'po strzale'], ['stagger', 'staggerTime', 'trafiony w celowaniu']],
    swarmer: [['chase', 'walk', 'bieg'], ['crouch', 'crouch', 'przysiad'], ['pounce', 'pounceTime', 'skok'], ['recover', 'recovery', 'lądowanie']],
    hexer: [['move', 'walk', 'zawis'], ['move', 'walk', 'lot', e => { e.vx = e.def.cfg.speed; }], ['summon', 'summonChannel', 'przywołanie'], ['cast', 'hazardCast', 'klątwa'], ['stagger', 'staggerTime', 'przerwany']],
    brute: [['chase', 'walk', 'chód'], ['windup', 'windup', 'uderzenie: zamach'], ['recover', 'recovery', 'uderzenie: po ciosie']],
    elite: [['chase', 'walk', 'chód'], ['windup', 'windup', 'uderzenie: zamach'], ['recover', 'recovery', 'uderzenie: po ciosie']],
    flarecaster: [['move', 'walk', 'chód'], ['cast', 'castTime', 'rzut'], ['recover', 0.4, 'po rzucie'], ['stagger', 'staggerTime', 'trafiony w rzucie']],
    warden: [
      ['idle', 'walk', 'chód'], ['intro', 'introTime', 'wejście'],
      ['sweep_w', () => WB().sweep.windup, 'zamach: przygotowanie'], ['sweep_a', () => WB().sweep.active, 'zamach: cios'],
      ['recover', () => WB().sweep.recovery, 'zamach: powrót', e => { e.lastAtk = 'sweep'; e.recoverT = WB().sweep.recovery; }],
      ['sweep_w', () => WB().sweep.windup * 0.6, 'zamach powrotny: przygotowanie', e => { e.backswing = true; }],
      ['sweep_a', () => WB().sweep.active, 'zamach powrotny: cios', e => { e.backswing = true; }],
      ['stomp_w', () => WB().stomp.windup, 'tupnięcie'], ['recover', () => WB().stomp.recovery, 'tupnięcie: powrót', e => { e.lastAtk = 'stomp'; e.recoverT = WB().stomp.recovery; }],
      ['charge_w', () => WB().charge.windup, 'szarża: przygotowanie'], ['charge', 'walk', 'szarża'], ['stun', () => WB().charge.stun, 'ogłuszenie'],
      ['burst_w', () => WB().burst.windup, 'pierścień: przygotowanie'], ['burst_f', () => WB().burst.ringGap * 2, 'pierścień: wybuch', e => { e.ringsLeft = 0; }],
      ['slams_w', () => WB().slams.windup, 'marsz uderzeń: przygotowanie'], ['slams_a', () => WB().slams.delay + WB().slams.interval * (WB().slams.count - 1) + 0.2, 'marsz uderzeń', e => { e.slamDur = 9; }],
      ['summon', () => WB().summon.channel, 'przywołanie'], ['leap_c', () => WB().leap.crouch, 'skok: przysiad'],
      ['leap_air', () => WB().leap.air, 'skok: lot', (e, u) => { e.airH = Math.sin(Math.PI * u) * 150; }],
      ['recover', () => WB().leap.recovery, 'skok: lądowanie', e => { e.lastAtk = 'leap'; e.recoverT = WB().leap.recovery; }],
      ['transition', 'phaseTransition', 'zmiana fazy'],
    ],
    kiln: [
      ['idle', 'walk', 'spoczynek'], ['idle', 'walk', 'chód (F2+)', e => { e.vx = 60; e.phase = 2; }], ['intro', 'introTime', 'wejście'],
      ['breath_w', () => WK().breath.windup, 'dech: przygotowanie', e => { e.bA = 0.4; }], ['breath', () => WK().breath.active, 'dech pieca', (e, u) => { e.bA = 0.4 + u; }],
      ['exhaust_w', () => WK().exhaust.windup, 'wydech (do tyłu)'],
      ['beams_w', () => WK().beams.windup, 'promienie: przygotowanie'], ['beams_a', () => WK().beams.active, 'promienie'],
      ['slam_w', () => WK().slam.windup, 'kowadło: zamach'], ['slam_a', () => WK().slam.recovery, 'kowadło: uderzenie'],
      ['overheat_w', () => WK().overheat.windup, 'przeciążenie: zawory', e => { e.pressure = 100; }], ['overheat', () => WK().overheat.time, 'przeciążenie: otwarty rdzeń'],
      ['flood_c', 0.6, 'zalanie lawą'], ['rain_w', () => WK().rain.windup + WK().rain.interval * 6, 'deszcz żaru'],
      ['vent_w', () => WK().vent.windup, 'wybuch z wentyli'], ['summon', 0.8, 'wezwanie Palaczy'], ['transition', 'phaseTransition', 'zmiana fazy'],
    ],
    stoker: [['run', 'walk', 'bieg do zaworów', e => { e.vx = 110; }], ['feed', () => WK().stokers.feed, 'odkręca zawór'], ['stagger', 'staggerTime', 'zatrzymany']],
    thorn: [
      ['idle', 'walk', 'spoczynek'], ['idle', 'walk', 'chód na korzeniach (F2+)', e => { e.vx = 60; e.phase = 2; }], ['intro', 'introTime', 'wejście'],
      ['roots_w', () => WT().roots.windup, 'korzenie: przygotowanie'], ['roots_a', () => WT().roots.active, 'korzenie'], ['ring_w', () => WT().ring.windup, 'pierścień cierni'],
      ['seeds_w', () => WT().seeds.windup + WT().seeds.interval * 4, 'nasiona'], ['uproot', () => WT().anchors.uproot, 'wyrwana: upadek'],
      ['uprooted', () => WT().anchors.uprootedTime, 'wyrwana (×2)'], ['reroot', () => WT().anchors.reroot, 'wrasta z powrotem'],
      ['lash_w', () => WT().lash.windup, 'bicz: zamach', e => { e.lashA = 0.2; e.phase = 2; }], ['lash', () => WT().lash.active, 'bicz: smagnięcie', e => { e.lashA = 0.2; e.phase = 2; }],
      ['recover', () => WT().lash.recovery, 'bicz: powrót', e => { e.lashA = 0.2; e.lastAtk = 'lash'; e.recoverT = WT().lash.recovery; e.phase = 2; }],
      ['pods_w', () => WT().pods.windup + 0.44, 'strąki potomstwa', e => { e.phase = 2; }],
      ['idle', () => WT().bloom.charge, 'Kwiat Serca: ładowanie', (e, u) => { e.phase = 3; e.charge = { t: u * WT().bloom.charge }; }],
      ['burst', () => WT().bloom.burst, 'wybuch pyłku', e => { e.phase = 3; }], ['bared', () => WT().bloom.baredTime, 'serce odsłonięte (×1.5)', e => { e.phase = 3; }],
      ['transition', 'phaseTransition', 'zmiana fazy'],
    ],
    thornroot: [['sprout', () => WT().anchors.sprout, 'kiełkuje'], ['live', 'walk', 'trzyma'], ['live', () => CONFIG.enemies.thornroot.reply.delay + CONFIG.enemies.thornroot.reply.windup + CONFIG.enemies.thornroot.reply.active, 'odpowiedź na cięcie', (e, u) => { const R = CONFIG.enemies.thornroot.reply; e.reply = { t: u * (R.delay + R.windup + R.active) }; }], ['live', 'walk', 'przecięty w połowie', e => { e.hp = e.maxHp * 0.45; }]],
    broodpod: [['grow', 'grow', 'wzrost do wyklucia']],
    thornpetal: [['live', 'walk', 'leży'], ['live', 'walk', 'nadcięty', e => { e.hp = e.maxHp * 0.4; }]],
  };
  const PS = { zoom: 1.5 };
  function sectionPoses() {
    const types = Object.keys(POSE_SHEET).filter(t => PROFILE_ART[t]);
    return `<section id="poses"><h2>Widok z boku: arkusz póz</h2>
      <p class="lede">Każdy stan postaci z boku w 7 równych momentach (od początku do końca stanu). Pozy są liczone z czasu stanu, więc to dokładnie te klatki, które zobaczysz w grze. Ruch na żywo: przycisk przy postaci albo „Podgląd na żywo”.</p>
      <div class="lineup-ctl"><span><label>Zoom</label><span class="chips">${[1, 1.5, 2, 3].map(z => `<button class="chip" data-act="ps-zoom" data-v="${z}" aria-pressed="${z === PS.zoom}">${z}×</button>`).join('')}</span></span>
        <span><label>Postać</label><span class="chips">${types.map((t, i) => `<button class="chip" data-act="ps-type" data-v="${t}" aria-pressed="${i === 0}">${esc(ENEMY_DEFS[t].name)}</button>`).join('')}</span></span></div>
      <div class="lineup"><canvas id="posesheet" aria-label="Arkusz póz"></canvas></div></section>`;
  }
  PS.type = null;
  function drawPoseSheet() {
    const cv = $('#posesheet'); if (!cv) return;
    const type = PS.type || Object.keys(POSE_SHEET).find(t => PROFILE_ART[t]); PS.type = type;
    const rows = POSE_SHEET[type], cfg = ENEMY_DEFS[type].cfg, dpr = DPR(), Z = PS.zoom * (ENEMY_DEFS[type].boss ? 0.6 : 1.4);
    const probe = posedEnemy(type, HOME[type]), half = reach(type, probe.r) * Z, cell = half * 2, labW = 150, cols = 7, pad = 10;
    const W = labW + cols * (cell + pad), H = rows.length * (cell + 16) + 10;
    cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); floorBg(g, W, H, HOME[type]);
    const sAT = AT;
    rows.forEach(([state, dur, label, setup], ri) => {
      const y0 = 8 + ri * (cell + 16);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#ebe7ff'; g.font = '600 12px system-ui, sans-serif'; g.textAlign = 'left';
      g.fillText(label, 8, y0 + cell / 2 - 4); g.fillStyle = '#9a94c0'; g.font = '11px ui-monospace, Consolas, monospace'; g.fillText(state, 8, y0 + cell / 2 + 12);
      const D = dur === 'walk' ? 1 : typeof dur === 'number' ? dur : typeof dur === 'function' ? dur() : getPath(cfg, dur);
      for (let i = 0; i < cols; i++) {
        const u = i / (cols - 1), e = posedEnemy(type, HOME[type]);
        e.state = state; e.t = dur === 'walk' ? 0.2 : u * D * 0.999; e.age = dur === 'walk' ? 2 + u * 0.95 : 3; e.face = 0; e.phase = 1;
        if (setup) setup(e, u);
        AT = sAT + (dur === 'walk' ? u * 0.95 : 0);
        g.setTransform(1, 0, 0, 1, 0, 0);
        const cx = labW + i * (cell + pad) + cell / 2, cy = y0 + cell * 0.66;
        g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect((cx - cell / 2) * dpr, y0 * dpr, cell * dpr, cell * dpr);
        drawPosed(g, e, cx * dpr, cy * dpr, Z * dpr);
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#9a94c0'; g.font = '10px ui-monospace, Consolas, monospace'; g.textAlign = 'center';
        g.fillText(dur === 'walk' ? '' : `${Math.round(u * 100)}% · ${(u * D).toFixed(2)} s`, cx, y0 + cell + 10);
      }
    });
    AT = sAT;
  }

  // ---- scale / lineup ---------------------------------------------------------------------
  const LU = { zoom: 2, biome: 0 };
  function sectionScale() {
    return `<section id="scale"><h2>Skala i wygląd</h2>
      <p class="lede">Wszystkie postacie obok siebie w prawdziwej skali gry, od najmniejszej. Pod każdą: promień hitboxa (r) i przybliżona średnica grafiki (⌀) w jednostkach gry (ekran 1280×720). Zoom 2× to wielkość w grze na monitorze 1440p, 1.5× na 1080p. Im większa postać, tym bardziej widać uproszczenia kształtów, więc tu najłatwiej porównać poziom detalu.</p>
      <div class="lineup-ctl">
        <span><label>Zoom</label><span class="chips">${[1, 1.5, 2, 3].map(z => `<button class="chip" data-act="lu-zoom" data-v="${z}" aria-pressed="${z === LU.zoom}">${z}×</button>`).join('')}</span></span>
        <span><label>Wrogowie z krypty jako</label><span class="chips">${CONFIG.biomes.map((b, i) => `<button class="chip" data-act="lu-biome" data-v="${i}" aria-pressed="${i === 0}">${esc(b.short)}</button>`).join('')}</span></span>
      </div>
      <div class="lineup"><canvas id="lineup" aria-label="Porównanie rozmiarów wszystkich postaci"></canvas></div>
    </section>`;
  }
  function drawLineup() {
    const cv = $('#lineup'); if (!cv) return;
    const types = ['player', ...FOE_ORDER, ...BOSS_ORDER];
    const items = types.map(t => {
      if (t === 'player') return { t, r: CONFIG.player.radius, name: 'Wraith (gracz)', vis: CONFIG.player.radius * 2 };
      const r = ENEMY_DEFS[t].cfg.radius; return { t, r, name: ENEMY_DEFS[t].name, vis: r * artScale(t) * 2 };
    }).sort((a, b) => a.vis - b.vis);
    const Z = LU.zoom, dpr = DPR(), pad = 18, labH = 44;
    const W = Math.max(320, cv.parentElement.clientWidth);
    // pack into rows that fit the width; each row is as tall as its biggest creature
    const rows = []; let row = null, x = pad;
    for (const it of items) {
      it.half = reach(it.t, it.r) * Z; it.w = Math.max(it.half * 2, 130);
      if (!row || x + it.w + pad > W) { row = { items: [], h: 0 }; rows.push(row); x = pad; }
      it.x = x + it.w / 2; x += it.w + pad; row.items.push(it); row.h = Math.max(row.h, it.half * 1.55);
    }
    const H = rows.reduce((a, r) => a + r.h + labH + 14, 14);
    cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0); floorBg(g, W, H, LU.biome);
    let y0 = 14;
    for (const r of rows) {
      const base = y0 + r.h * 0.62;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.strokeStyle = 'rgba(235,231,255,0.10)'; g.beginPath(); g.moveTo(0, base); g.lineTo(W, base); g.stroke();
      for (const it of r.items) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        if (it.t === 'player') drawPosedPlayer(g, it.x * dpr, base * dpr, Z * dpr);
        else {
          const biome = CRYPT_FOES.includes(it.t) ? LU.biome : HOME[it.t];
          drawPosed(g, posedEnemy(it.t, biome), it.x * dpr, base * dpr, Z * dpr);
        }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const ly = y0 + r.h + 16;
        g.textAlign = 'center'; g.fillStyle = '#ebe7ff'; g.font = '600 12px system-ui, sans-serif';
        const nm = it.t === 'player' || !CRYPT_FOES.includes(it.t) ? it.name : foeName(posedEnemy(it.t, LU.biome));
        g.fillText(nm, it.x, ly);
        g.fillStyle = '#9a94c0'; g.font = '11px ui-monospace, Consolas, monospace';
        g.fillText(`r ${it.r} · ⌀ ${Math.round(it.vis)}`, it.x, ly + 16);
      }
      y0 += r.h + labH + 14;
    }
  }

  // ---- boons ----------------------------------------------------------------------------------
  let boonFilter = 'all';
  function sectionBoons() {
    const B = CONFIG.boons, R = B.rarities;
    const fams = Object.entries(FAMILIES);
    const rules = `<div class="rules">
      <div><b>Rzadkości</b> (waga startowa): ${R.slice(0, 3).map(r => `<span style="color:${r.color}">${r.name}</span> ×${fmtN(r.mult)} (${r.weight})`).join(', ')}. Co komnatę: Rare +${fmtN(B.rareGainPerChamber)}, Epic +${fmtN(B.epicGainPerChamber)} wagi (z puli Common).</div>
      <div><b>Gniazda</b> (0.97.08): ${B.slots.join(', ')} mieszczą po jednym boonie; Passive i Combo bez limitu. Boon do zajętego gniazda zastępuje posiadany (karta „REPLACES”): dostaje wyższą z dwóch rzadkości i tyle własnych augmentów (losowych, widocznych na karcie), ile miał stary (0.97.16); wzięte Combo zostaje. Najwyżej jedna karta REPLACES na ofertę (szansa ${pctS(B.replaceChance)}). Od 0.97.24: karty wymiany do jednego gniazda odrzucone ${B.slotRejectLimit} razy = to gniazdo odpoczywa od wymian przez ${B.slotCooldown} oferty (wzięcie wymiany zeruje licznik).</div>
      <div><b>Cienka pula</b> (0.97.16): boon pokazany i nie wzięty ${B.rejectLimit} razy nie pojawia się przez ${B.rejectCooldown} kolejne oferty. Gdy zostaje mniej niż 3 świeżych boonów, wolne miejsca dostają ulepszenie rzadkości (tylko Common → ${R[B.upgradeMax].name}) albo augment (bez losowania szansy).</div>
      <div><b>Ulepszenie</b>: ${pctS(B.upgradeChance)} na wybór, że jedna karta podnosi posiadany boon o rzadkość, tylko Common → ${R[B.upgradeMax].name}; od 0.97.24, gdy to nic nie da, posiadany Rare może wrócić jako Epic z szansą ${pctS(B.epicUpgradeChance)} na ofertę (nigdy z uzupełnienia cienkiej puli). <b>Combo</b>: ${pctS(B.comboChance)} na wybór, gdy masz składniki.</div>
      <div><b>Augmenty</b> (0.94): ${pctS(B.augmentChance)} na wybór, że jedna karta dodaje augment do posiadanego boona (najwyżej jedna taka karta w ofercie). Augmenty nie zależą od rzadkości. Razem ${AUGMENTS.length}: 9 dla Ember (0.94), po 2 na boon dla reszty rodzin (0.95 i 0.97.08). Boony łączone nie mają augmentów.</div>
      <div><b>Podpalenie</b>: tik co ${fmtN(B.burnTick)} s przez ${fmtN(B.burnDuration)} s. Każde źródło ognia to osobny stos z własnym czasem: najsilniejszy zadaje 100%, każdy następny ${pctS(B.burnStackShare)}, liczy się najwyżej ${B.burnMaxStacks}. <b>Spowolnienie</b>: najwyżej ${pctS(B.maxSlow)}. <b>Łańcuch</b>: ${B.chainTargets} cele w ${B.chainRange} px, ${pctS(B.chainDamage)} obrażeń.</div>
      <div><b>Last Stand</b> działa poniżej ${pctS(B.lastStandHp)} HP. Rerolle na start runu: ${CONFIG.run.startRerolls} (+ Fortune).</div></div>`;
    const counts = {}; for (const b of BOONS) counts[b.fam] = (counts[b.fam] || 0) + 1;
    const filters = `<div class="filters" role="group" aria-label="Filtr rodzin">
      <button class="chip" data-act="bf" data-v="all" aria-pressed="true">Wszystkie (${BOONS.length})</button>
      ${fams.map(([id, f]) => `<button class="chip" data-act="bf" data-v="${id}" aria-pressed="false" style="border-color:${f.color}55">${esc(f.name)} (${BOONS.filter(b => b.fam === id || b.fam2 === id).length})</button>`).join('')}
      <button class="chip" data-act="bf" data-v="combo" aria-pressed="false">Combo (${BOONS.filter(b => b.combo).length})</button>
      ${['Attack', 'Special', 'Dash', 'Passive'].map(s => `<button class="chip" data-act="bf" data-v="slot:${s}" aria-pressed="false">${s} (${BOONS.filter(b => b.slot === s).length})</button>`).join('')}</div>`;   // counts = what the filter shows (0.97.09)
    const name = id => (BOON_BY_ID[id] || { name: id }).name;
    const cards = BOONS.map(b => {
      const f = FAMILIES[b.fam], f2 = b.fam2 && FAMILIES[b.fam2];
      const lines = b.combo
        ? `<div class="desc">${glueHtml(b.desc(1))}</div>
           <div class="recipe">Wymaga: ${b.combo.map(l => l.map(name).join(' lub ')).map(s => `(${esc(s)})`).join(' + ')}</div>`
        : rarityText(b);
      const augs = augsFor(b.id).map(a => `<div class="aug"><b style="color:${f.color}">◆ ${esc(a.name)}</b><span>${glueHtml(a.desc())}</span></div>`).join('');
      return `<article class="boon" data-fam="${b.fam}" data-fam2="${b.fam2 || ''}" data-slot="${b.slot}" data-combo="${b.combo ? 1 : 0}">
        <canvas data-icon="${b.id}" data-rar="${b.combo ? 3 : 1}" width="112" height="112" aria-hidden="true"></canvas>
        <div style="min-width:0"><div class="head-row"><h3 style="font-size:18px">${esc(b.name)}</h3></div>
          <div class="fam"><span style="color:${f.color}">${esc(f.name)}</span>${f2 ? ` + <span style="color:${f2.color}">${esc(f2.name)}</span>` : ''} · ${esc(SLOT_LABEL[b.slot] || b.slot)}</div>
          <p class="flavor">${esc(b.flavor || '')}</p>${lines}${augs}</div></article>`;
    }).join('');
    return `<section id="boons"><h2>Boony</h2><p class="lede">${BOONS.length} boonów: ${BOONS.filter(b => !b.combo).length} zwykłych w ${fams.length} rodzinach i ${BOONS.filter(b => b.combo).length} łączonych. Opisy to dokładnie teksty z gry; liczby zależne od rzadkości stoją obok siebie w jej kolorach: ${R.slice(0, 3).map(r => `<b style="color:${r.color}">${r.name}</b>`).join(' / ')}.</p>${rules}${filters}<div class="boons">${cards}</div></section>`;
  }
  // 0.97.09: one sentence for all three rarities when only the numbers differ ("9 / 14.4 / 19.8", in rarity colours);
  // otherwise one row per rarity as before. A number stays on the line of its unit (no "4 / s." breaks).
  const UNIT = /^(s|px|HP)[.,;)]*$/;
  const glueHtml = str => esc(str).split(' ').reduce((o, w, i) => i ? o + (UNIT.test(w) ? '\u00a0' : ' ') + w : w, '');
  function rarityText(b) {
    const R = CONFIG.boons.rarities, ds = [0, 1, 2].map(i => b.desc(R[i].mult)), tk = ds.map(d => d.split(' '));
    const rows = () => [0, 1, 2].map(i => `<div class="r"><b style="color:${R[i].color}">${R[i].name}</b><span>${glueHtml(ds[i])}</span></div>`).join('');
    if (tk[1].length !== tk[0].length || tk[2].length !== tk[0].length) return rows();
    const NUM = /^([^\d]*?)(\d+(?:\.\d+)?)([^\d]*)$/, out = [];
    for (let j = 0; j < tk[0].length; j++) {
      const w = tk.map(t => t[j]);
      if (w[0] === w[1] && w[1] === w[2]) { out.push(esc(w[0])); continue; }
      const m = w.map(x => x.match(NUM));
      if (!m.every(Boolean) || m[1][1] !== m[0][1] || m[2][1] !== m[0][1] || m[1][3] !== m[0][3] || m[2][3] !== m[0][3]) return rows();
      out.push(esc(m[0][1]) + m.map((x, i) => `<b class="rn" style="color:${R[i].color}">${esc(x[2])}</b>`).join('<i class="sl">/</i>') + esc(m[0][3]));
    }
    const text = out.reduce((o, w, i) => i ? o + (UNIT.test(w) ? '\u00a0' : ' ') + w : w, '');
    return `<div class="desc">${text}</div>`;
  }
  function applyBoonFilter() {
    for (const el of document.querySelectorAll('.boon')) {
      const v = boonFilter;
      el.hidden = !(v === 'all' || (v === 'combo' ? el.dataset.combo === '1' : v.startsWith('slot:') ? el.dataset.slot === v.slice(5) : (el.dataset.fam === v || el.dataset.fam2 === v)));
    }
  }
  function drawIcons() {
    for (const cv of document.querySelectorAll('canvas[data-icon]')) {
      const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 56, 56);
      withCtx(g, () => drawBoonIcon(cv.dataset.icon, +cv.dataset.rar, 28, 28, 40, true));   // 0.97.13: family colours, as on the cards
    }
  }

  // ---- the Pact (0.97.23) ------------------------------------------------------------------
  function sectionPact() {
    const P = CONFIG.pact, X = P.affix;
    const rows = PACT.map(m => `<tr><td><canvas data-pact="${m.id}" width="56" height="56" style="width:28px;height:28px;vertical-align:middle"></canvas> <b>${esc(m.name)}</b></td><td class="n">${m.cost}</td>${[1, 2, 3].map(r => `<td>${r <= m.max ? esc(m.desc(r)) : '<span style="color:var(--dim)">(D.2)</span>'}</td>`).join('')}</tr>`).join('');
    const aff = AFFIX_IDS.map(id => { const A = AFFIXES[id], c = X[id];
      return `<tr><td><canvas data-affix="${id}" width="56" height="56" style="width:28px;height:28px;vertical-align:middle"></canvas> <b style="color:rgb(${A.rgb})">${esc(A.name)}</b></td><td>${esc(A.desc)}</td><td class="num">${esc(Object.entries(c).map(([k, v]) => k + ' ' + fmtVal(v)).join(', '))}</td></tr>`; }).join('');
    return `<section id="pact"><h2>Pakt</h2><p class="lede">Modułowa trudność (build D, 0.97.23). Każda ranga kosztuje tyle punktów, ile podano; poziom Paktu to suma (max ${PACT_MAX}).
      Embery bankowane (kapliczka, koniec runu) ×(1 + ${fmtN(P.emberPerPoint)} × poziom). Poziom 0 = gra bez zmian. Pakt otwiera pierwsza wygrana; rekord (najwyższy wygrany poziom, potem czas) osobno na broń.
      Teksty rang to dokładnie teksty z gry.</p>
      <div class="tbl-wrap"><table><thead><tr><th>Modyfikator</th><th class="n">Koszt</th><th>Ranga I</th><th>Ranga II</th><th>Ranga III</th></tr></thead><tbody>${rows}</tbody></table></div>
      <h3 style="margin-top:22px">Afiksy (Anointed)</h3><p class="lede">Elity w komnatach z elitą, przy wyższych rangach także wrogowie z ostatniej fali i Champion. Znak: pierścień w kolorze afiksu u stóp i ikona nad paskiem HP.
      Mortar nie trafia na strzelców, Swift na wrogów, którzy stoją w miejscu.</p>
      <div class="tbl-wrap"><table><thead><tr><th>Afiks</th><th>Działanie</th><th>Liczby</th></tr></thead><tbody>${aff}</tbody></table></div></section>`;
  }
  function drawPactIcons() {
    for (const cv of document.querySelectorAll('canvas[data-pact],canvas[data-affix]')) {
      const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 28, 28);
      withCtx(g, () => cv.dataset.pact ? drawPactIcon(cv.dataset.pact, 14, 14, 10, true) : drawAffixGlyph(cv.dataset.affix, 14, 14, 8));
    }
  }

  // ---- player / weapons / meta ------------------------------------------------------------
  function kv(obj, keys) { return `<table><tbody>${keys.map(([k, lab]) => `<tr><td>${esc(lab)}</td><td class="n">${esc(fmtVal(getPath(obj, k)))}</td></tr>`).join('')}</tbody></table>`; }
  function sectionPlayer() {
    const P = CONFIG.player, D = CONFIG.dash, Bl = CONFIG.blade, Bw = CONFIG.bow, M = CONFIG.meta;
    const combo = `<table><thead><tr><th>Cios</th><th class="n">Obr.</th><th class="n">Zamach</th><th class="n">Aktywny</th><th class="n">Odpoczynek</th><th class="n">Łuk</th><th class="n">Zasięg</th><th class="n">Odrzut</th></tr></thead><tbody>${Bl.combo.map((c, i) => `<tr><td>${i + 1}</td><td class="n">${c.dmg}</td><td class="n">${c.windup}</td><td class="n">${c.active}</td><td class="n">${c.recovery}</td><td class="n">${c.arcDeg}°</td><td class="n">${c.range}</td><td class="n">${c.knockback}</td></tr>`).join('')}</tbody></table>`;
    const ups = UPGRADES.map(u => { const c = M.upgrades[u.id] || []; return `<tr><td>${esc(u.name)}</td><td>${esc(u.step())}</td><td class="n">${c.join(' / ')}</td><td class="n">${c.reduce((a, x) => a + x, 0)}</td></tr>`; }).join('');
    const total = Object.values(M.upgrades).flat().reduce((a, x) => a + x, 0);
    return `<section id="player"><h2>Gracz</h2><p class="lede">Wartości bazowe, bez ulepszeń z huba i boonów.</p>
      <div class="entries">${(() => {
        const T = { role: 'Gracz', flavor: '' };
        return `<article class="entry" id="c-player">${sideBox('player')}<div style="min-width:0"><div class="head-row"><h3>Wraith</h3><span class="tag">${esc(T.role)}</span></div>
          <div class="cols" style="margin-top:10px">
            <div class="card"><h4 style="margin-top:0">Postać</h4>${kv(P, [['maxHp', 'HP'], ['speed', 'prędkość [px/s]'], ['radius', 'promień kolizji'], ['hurtRadius', 'promień trafienia'], ['hurtInvuln', 'nietykalność po trafieniu [s]'], ['critChance', 'szansa krytyka'], ['critMult', 'mnożnik krytyka']])}</div>
            <div class="card"><h4 style="margin-top:0">Dash</h4>${kv(D, [['distance', 'dystans [px]'], ['duration', 'czas [s]'], ['invuln', 'nietykalność [s]'], ['charges', 'ładunki'], ['recharge', 'odnowienie ładunku [s]'], ['buffer', 'bufor wejścia [s]']])}</div>
          </div></div></article>`;
      })()}</div>
      <div class="cols" style="margin-top:14px">
        <div class="card"><h3>Blade</h3><p class="flavor">Kombo z 3 ciosów, specjal to wypad z wirującym cięciem.</p><div class="tbl-wrap">${combo}</div>
          <h4>Specjal</h4>${kv(Bl.special, [['dmg', 'obrażenia'], ['radius', 'promień [px]'], ['cooldown', 'odnowienie [s]'], ['lungeDist', 'wypad [px]'], ['knockback', 'odrzut']])}</div>
        <div class="card"><h3>Bow</h3><p class="flavor">Przytrzymanie ładuje strzał, pełny przebija wszystkich w linii.</p>
          ${kv(Bw, [['damage', 'obrażenia (tap)'], ['interval', 'odstęp strzałów [s]'], ['chargeTime', 'pełne ładowanie [s]'], ['chargeMult', 'mnożnik pełnego strzału'], ['speed', 'prędkość strzały'], ['moveMultCharging', 'ruch przy ładowaniu']])}
          <h4>Specjal (wachlarz)</h4>${kv(Bw.special, [['count', 'strzały'], ['damage', 'obrażenia'], ['cooldown', 'odnowienie [s]']])}</div>
        <div class="card"><h3>Staff</h3><p class="flavor">Przytrzymanie: serie 3 pocisków, każde trafienie daje ładunek (Charge). Specjal: runa pod kursorem wybucha z opóźnieniem i zużywa cały ładunek; ignoruje tarcze, pełna przełamuje osłonę i przerywa zamachy. Odblokowanie: Sorcery.</p>
          ${kv(CONFIG.staff, [['bolt.damage', 'obrażenia pocisku'], ['burst', 'pociski w serii'], ['burstGap', 'odstęp w serii [s]'], ['recovery', 'przerwa po serii [s]'], ['bolt.speed', 'prędkość pocisku'], ['bolt.life', 'czas lotu [s]'], ['moveMultFiring', 'ruch przy strzelaniu'], ['chargeMax', 'maks. ładunek']])}
          <h4>Specjal (runa)</h4>${kv(CONFIG.staff.rune, [['damage', 'obrażenia (0 ład.)'], ['damagePerCharge', '+ za ładunek'], ['radius', 'promień (0 ład.)'], ['radiusPerCharge', '+ px za ładunek'], ['delay', 'opóźnienie [s]'], ['range', 'zasięg [px]'], ['cooldown', 'odnowienie [s]']])}</div>
        <div class="card"><h3>Ulepszenia huba</h3><div class="tbl-wrap"><table><thead><tr><th>Ulepszenie</th><th>Poziom</th><th class="n">Koszty</th><th class="n">Razem</th></tr></thead><tbody>${ups}</tbody></table></div><p class="g" style="margin-top:6px;color:var(--dim)">Wszystkie razem: <span class="num">${total}</span> Emberów. Od 0.97.29 część kafelków otwiera wygrana na danym poziomie Paktu: ${Object.entries(M.pactGate || {}).map(([k, v]) => esc((UPGRADES.find(u => u.id === k) || { name: k }).name) + ' ' + v).join(', ')}.</p></div>
        <div class="card"><h3>Warianty broni (0.97.31)</h3><p class="g">Odblokowanie: wygrana daną bronią na Pakcie ≥ ${CONFIG.variants.unlockPact}. Wariant ma własny rekord; pierwsza wygrana daje znak ✦ na karcie broni. Liczby: <code>CONFIG.variants</code>.</p><div class="tbl-wrap"><table><thead><tr><th>Broń</th><th>Wariant</th><th>Zasada</th></tr></thead><tbody>${VARIANTS.map(v => `<tr><td>${esc(WEAPON_NAMES[v.weapon])}</td><td>${esc(v.name)}</td><td>${esc(v.long)}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="card"><h3>Porównania i cele (0.97.33–0.97.36)</h3><p class="g"><b>Karta wyniku</b>: po runie „Copy result” (albo C) kopiuje kilka linii (wersja, broń i wariant, Pakt z rangami, wynik, czas, seed, bossowie z obrażeniami, gniazda, boony, kod kontrolny). <b>Siatka celów</b>: ekran Paktu → Goals; wiersze broń / wariant, kolumny Pakt ${CONFIG.goals.steps.join(' / ')}; następny cel także pod przyciskiem Descend. <b>Weekly Descent</b>: tydzień ISO w UTC, broń i jeden z ${CONFIG.week.pacts.length} zestawów Paktu z seeda, bez ulepszeń huba, wariantów i Emberów; sale, drzwi, fale i oferty z własnych strumieni (ruleset ${CONFIG.week.ruleset}); rekord pierwszego i najlepszego podejścia.</p></div>
        <div class="card"><h3>Kuźnia i Odłamki (0.97.30)</h3><p class="g">Odłamki to waluta tylko na run (bez mnożnika Paktu, przepadają na końcu). Za komnatę: ${CONFIG.forge.clear} + ${CONFIG.forge.perBiome} × numer biomu, komnata z elitą +${CONFIG.forge.elite}, boss +${CONFIG.forge.boss}; w ostatnim biomie nic (po nim nie ma Kuźni, 0.97.40). Kuźnia (kowadło w każdym Threshold) pokazuje ${CONFIG.forge.stock} towary (Wider Stock: +1), każdy do kupienia raz; oferta z własnego seeda, nie rusza losowania runu. Od 0.97.40 losowana przy pierwszym otwarciu, a towar, który przestał pasować (augment zdobyty gdzie indziej, boon wymieniony), losuje się od nowa przy każdym otwarciu.</p><p class="g"><b>Embery (0.97.40)</b>: wrogowie (nie bossowie) upuszczają ×${CONFIG.run.killEmberMult} swoich Emberów (ułamek przechodzi na następne zabójstwa, bez losowania); drzwi z Emberami: ${CONFIG.run.embersBonusBase} + ${CONFIG.run.embersBonusPerChamber} × numer komnaty; pod Horde dodatkowi wrogowie nic nie dają (×1 / (1 + budżet fali)).</p><div class="tbl-wrap"><table><thead><tr><th>Towar</th><th>Działanie</th><th class="n">Cena</th><th class="n">Waga</th></tr></thead><tbody>${Object.entries(CONFIG.forge.wares).map(([k, w]) => `<tr><td>${esc(FORGE_WARES[k].name)}</td><td>${esc(k === 'temper' ? 'posiadany boon Common → Rare' : k === 'augment' ? 'augment do posiadanego boona (pokazany na karcie)' : FORGE_WARES[k].desc({}))}</td><td class="n">${w.price}</td><td class="n">${w.w}</td></tr>`).join('')}</tbody></table></div></div>
      </div></section>`;
  }

  // ---- biomes ---------------------------------------------------------------------------------
  function sectionBiomes() {
    return `<section id="biomes"><h2>Biomy</h2><p class="lede">Skład komnat. Waga to szansa wylosowania typu przy składaniu fali (koszt w budżecie też ma znaczenie, więc to nie jest dokładny procent spotkań).</p>
      <div class="cols">${CONFIG.biomes.map((b, i) => {
        const tot = Object.values(b.typeWeights).reduce((a, x) => a + x, 0), mx = Math.max(...Object.values(b.typeWeights));
        const rows = Object.entries(b.typeWeights).sort((x, y) => y[1] - x[1]).map(([t, w]) => {
          const nm = (FOE_VARIANTS[b.id] && FOE_VARIANTS[b.id][t] && FOE_VARIANTS[b.id][t].name) || ENEMY_DEFS[t].name;
          return `<tr><td><a href="#c-${t}">${esc(nm)}</a></td><td class="n">${fmtN(w)}</td><td><span class="bar" style="width:${Math.round(70 * w / mx)}px"></span> <span class="num" style="color:var(--dim)">${pctS(w / tot)}</span></td><td class="n">${(b.unlockChamber || {})[t] || 1}</td></tr>`;
        }).join('');
        const budget = Array.from({ length: b.chambers }, (_, k) => fmtN(+(b.budgetBase + b.budgetPerChamber * k).toFixed(1))).join(' / ');
        return `<div class="card"><h3>${esc(b.name)}</h3>
          <p style="margin-top:6px">${b.chambers} komnat, boss: <a href="#c-${b.boss}">${esc(b.bossName)}</a>. HP wrogów ×${fmtN(b.enemyHpMult)}, obrażenia ×${fmtN(b.enemyDmgMult)}.</p>
          <p>Budżet fal w komnatach: <span class="num">${budget}</span>. Elity w komnatach ${b.eliteChambers.join(', ')}.</p>
          <div class="tbl-wrap"><table><thead><tr><th>Typ</th><th class="n">Waga</th><th>Udział wag</th><th class="n">Od komnaty</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
      }).join('')}</div></section>`;
  }

  // =====================================================================================
  // LIVE INSPECTOR — the real simulation, one creature, zoom / slow motion / filmstrip
  // =====================================================================================
  const BOSS_ATTACKS = { warden: ['sweep', 'stomp', 'charge', 'burst', 'slams', 'summon', 'leap'], kiln: ['breath', 'beams', 'rain', 'slam', 'flood', 'vent'], thorn: ['roots', 'ring', 'seeds', 'lash', 'pods', 'bloom'], king: ['combo', 'lunge', 'backstep', 'sunwave', 'pillars', 'crescents', 'rend'] };
  const NEEDS_CLOSE = { stomp: 1, sweep: 1, vent: 1, ring: 1, combo: 1, backstep: 1 };
  const S = { type: 'husk', biome: 0, zoom: 2, speed: 1, paused: false, mode: 'stand', phase: 1, force: '', hitbox: false, follow: true, seed: 11 };
  let insp = null, target = null, cam = { x: 640, y: 360 }, acc = 0, lastT = 0, rec = null, raf = 0;

  function sbSetup() {
    sandboxBusy = true;
    const isPlayer = S.type === 'player';
    const type = isPlayer ? 'husk' : S.type, def = ENEMY_DEFS[type];
    Save.data.weapon = 'blade';
    newRun(S.seed);
    G.state = 'play'; G.god = true; G.bot = S.mode === 'bot'; G.hitstop = 0; G.trauma = 0;
    G.biome = def.boss ? HOME[type] : S.biome; G.biomeCleared = 0; initAmbient();
    const p = G.player;
    if (def.boss) {
      enterRoom({ kind: 'boss' });
      G.banner = null;
    } else {
      clearRoomEntities();
      G.arena = { template: 'Codex', obstacles: [], rects: WALL_RECTS.slice() };
      G.room = { kind: 'combat', reward: null, phase: 'codex', t: 0 }; G.doors = [];
      const e = makeEnemy(type, 640, 300); e.px = e.x; e.py = e.y; G.enemies.push(e);
      p.x = p.px = 640; p.y = p.py = type === 'lasher' ? 470 : 500;
    }
    G.fade = 0;
    target = G.enemies.find(e => e.type === type) || null;
    if (target) {
      target.hp = target.maxHp = 1e9;   // immortal; bosses keep the phase we pick
      if (def.boss) target.phase = S.phase;
      if (def.boss && S.force && NEEDS_CLOSE[S.force]) { p.x = p.px = target.x; p.y = p.py = Math.min(FLOOR.y1 - 30, target.y + target.r + 46); }
    }
    const f = focusPoint(); cam.x = f.x; cam.y = f.y;
    View.staticDirty = true; acc = 0;
  }
  function focusPoint() {
    if (S.type === 'player' || !target) return { x: G.player.x, y: G.player.y };
    if (!S.follow) return { x: 640, y: 360 };
    const p = G.player, k = 0.65;   // keep the creature central but the dummy in frame
    return { x: target.x * k + p.x * (1 - k), y: (target.y - target.r * 0.3) * k + p.y * (1 - k) };
  }
  function sbStep() {
    if (!G.player) return;
    if (!G.bot) {   // the dummy stands still and faces the creature
      Input.keys.clear(); Input.lmb = false; Input.rmb = false; Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9;
      const t = target && !target.dead ? target : null;
      Input.mouseX = t ? t.x : 640; Input.mouseY = t ? t.y : 200;
    }
    update(DT);
    if (G.state !== 'play') { G.state = 'play'; G.player.dead = false; G.player.hp = G.player.maxHp; }
    G.player.hp = G.player.maxHp;
    if (target && (target.dead || !G.enemies.includes(target))) { sbSetup(); return; }
    if (target) {
      target.hp = target.maxHp;
      if (S.force && target.cds) for (const k in target.cds) if (k !== S.force) target.cds[k] = Math.max(target.cds[k], 3);
    }
    if (G.enemies.length > 10) for (const e of G.enemies) if (e !== target && G.enemies.length > 10) { e.dead = true; }
    G.enemies = G.enemies.filter(e => !e.dead || e === target);
    if (rec && ++rec.n % rec.every === 0) captureFrame();
  }
  function sbRender() {
    const cv = $('#sb'), dpr = DPR();
    const w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    if (View.scale !== S.zoom || View.dpr !== dpr) { View.scale = S.zoom; View.dpr = dpr; View.staticDirty = true; }
    if (View.staticDirty || !staticCanvas) buildStatic();
    const f = focusPoint(), k = 1 - Math.exp(-8 / 60);
    cam.x += (f.x - cam.x) * k; cam.y += (f.y - cam.y) * k;
    const g = cv.getContext('2d');
    withCtx(g, () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
      const z = S.zoom * dpr;
      ctx.setTransform(z, 0, 0, z, cv.width / 2 - cam.x * z, cv.height / 2 - cam.y * z);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
      ctx.fillStyle = COLORS.stone; ctx.fillRect(0, 0, 1280, 720);
      drawWorld(1);
      if (S.hitbox) drawHitboxes(1);
      ctx.restore();
    });
    const e = target;
    $('#sb-hud').textContent = e ? `${foeName(e)}\nstan: ${e.state}  t=${e.t.toFixed(2)}s${e.def.boss ? `  faza ${e.phase}` : ''}\nskala ${S.zoom}×  tempo ${S.speed}×${S.paused ? '  PAUZA' : ''}` : '';
  }
  function loop(now) {
    if (!insp) return;
    raf = requestAnimationFrame(loop);
    let dt = Math.min(0.1, (now - lastT) / 1000 || 0); lastT = now;
    if (!S.paused) {
      AT += dt * S.speed;
      acc += dt * S.speed;
      let n = 0;
      while (acc >= DT && n < 8) { sbStep(); acc -= DT; n++; }
    }
    sbRender();
  }

  // filmstrip: 16 frames, one every `every` sim steps, cropped around the creature
  function startRec() {
    rec = { n: 0, every: +$('#rec-every').value, frames: [] };
    $('#frames').innerHTML = ''; $('#rec-msg').textContent = 'Nagrywam…';
  }
  function captureFrame() {
    const cv = $('#sb'), dpr = DPR(), z = S.zoom * dpr;
    const t = S.type === 'player' ? G.player : target; if (!t) return;
    const half = reach(S.type === 'player' ? 'player' : t.type, t.r) * z;
    const cx = cv.width / 2 + (t.x - cam.x) * z, cy = cv.height / 2 + (t.y - cam.y) * z;
    const fr = document.createElement('canvas'); fr.width = fr.height = Math.round(half * 2);
    fr.getContext('2d').drawImage(cv, cx - half, cy - half, half * 2, half * 2, 0, 0, half * 2, half * 2);
    fr.title = `${t.state || ''} t=${(t.t || 0).toFixed(2)}`;
    $('#frames').appendChild(fr); rec.frames.push(fr);
    if (rec.frames.length >= 16) { $('#rec-msg').textContent = `16 klatek co ${(rec.every / 60).toFixed(2)} s czasu gry`; rec = null; }
  }
  function savePng(canvas, name) {
    const a = document.createElement('a'); a.download = name; a.href = canvas.toDataURL('image/png'); a.click();
  }
  function saveStrip() {
    const fr = [...$('#frames').children]; if (!fr.length) return;
    const w = fr[0].width, out = document.createElement('canvas'); out.width = w * fr.length; out.height = w;
    const g = out.getContext('2d'); fr.forEach((f, i) => g.drawImage(f, i * w, 0));
    savePng(out, `hollowdeep-${S.type}-klatki.png`);
  }

  function openInspector(type) {
    S.type = type; S.force = ''; S.phase = 1;
    S.biome = HOME[type] || 0;
    S.mode = type === 'player' ? 'bot' : 'stand';
    S.zoom = ENEMY_DEFS[type] && ENEMY_DEFS[type].boss ? 1.5 : 2.5;
    const boss = ENEMY_DEFS[type] && ENEMY_DEFS[type].boss;
    const name = type === 'player' ? 'Wraith (gracz)' : ENEMY_DEFS[type].name;
    const el = document.createElement('div'); el.className = 'insp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Podgląd na żywo: ' + name);
    el.innerHTML = `<div class="insp-box">
      <div class="stage"><canvas id="sb" tabindex="0" aria-label="Symulacja"></canvas><div class="hud" id="sb-hud"></div></div>
      <div class="ctl">
        <div class="head-row" style="justify-content:space-between"><h3>${esc(name)}</h3><button class="btn" data-x="close" aria-label="Zamknij">Zamknij ✕</button></div>
        <div class="grp"><span>Zoom</span><div class="chips">${[1, 1.5, 2, 2.5, 3, 4].map(z => `<button class="chip" data-x="zoom" data-v="${z}" aria-pressed="${z === S.zoom}">${z}×</button>`).join('')}</div></div>
        <div class="grp"><span>Tempo</span><div class="chips">${[1, 0.5, 0.25, 0.1].map(v => `<button class="chip" data-x="speed" data-v="${v}" aria-pressed="${v === S.speed}">${v}×</button>`).join('')}</div>
          <div class="chips"><button class="btn" data-x="pause">Pauza (spacja)</button><button class="btn" data-x="step">Klatka (.)</button></div></div>
        ${CRYPT_FOES.includes(type) ? `<div class="grp"><span>Biom (wariant)</span><select data-x="biome">${CONFIG.biomes.map((b, i) => `<option value="${i}" ${i === S.biome ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>` : ''}
        ${boss ? `<div class="grp"><span>Faza</span><div class="chips">${[1, 2, 3].map(n => `<button class="chip" data-x="phase" data-v="${n}" aria-pressed="${n === 1}">F${n}</button>`).join('')}</div></div>
        <div class="grp"><span>Atak</span><select data-x="force"><option value="">Losowo (jak w grze)</option>${BOSS_ATTACKS[type].map(a => { const t = WIKI_FOES[type].attacks.find(x => x.id === a); return `<option value="${a}">${esc(t ? t.name : a)} (F${t ? t.phases.join(',') : '?'})</option>`; }).join('')}</select>
          <div class="hint">Wymuszony atak ustawia gracza obok bossa, jeśli atak tego wymaga. Atak spoza wybranej fazy przełącza fazę.</div></div>` : ''}
        <div class="grp"><span>${type === 'player' ? 'Gracz' : 'Manekin gracza'}</span><div class="chips"><button class="chip" data-x="mode" data-v="stand" aria-pressed="${S.mode === 'stand'}">Stoi</button><button class="chip" data-x="mode" data-v="bot" aria-pressed="${S.mode === 'bot'}">Walczy (bot)</button></div>
          <div class="hint">Kliknij na scenie, żeby przestawić manekina. Gracz jest nieśmiertelny, ${type === 'player' ? 'cel (Husk)' : 'potwór'} też.</div></div>
        <div class="grp"><span>Opcje</span><div class="chips"><button class="chip" data-x="hitbox" aria-pressed="${S.hitbox}">Hitboxy</button><button class="chip" data-x="follow" aria-pressed="${S.follow}">Kamera za celem</button></div>
          <div class="chips"><button class="btn" data-x="restart">Od nowa</button><button class="btn" data-x="shot">Zrzut PNG</button></div></div>
        <div class="hint">Skróty: spacja pauza, . klatka, 1–4 zoom, Esc zamyka. Na zoomie powyżej 2× błysk trafienia jest lekko rozmyty (gra renderuje go w mniejszej rozdzielczości).</div>
      </div>
      <div class="strip"><button class="btn" data-x="rec">Nagraj 16 klatek</button>
        <select id="rec-every" aria-label="Odstęp klatek"><option value="3">co 0.05 s</option><option value="6" selected>co 0.1 s</option><option value="12">co 0.2 s</option></select>
        <div class="frames" id="frames"></div><span class="msg" id="rec-msg">Klatki pokazują płynność animacji ataku.</span><button class="btn" data-x="savestrip">Zapisz PNG</button></div>
    </div>`;
    document.body.appendChild(el); insp = el; document.body.style.overflow = 'hidden';
    el.addEventListener('click', onInspClick); el.addEventListener('change', onInspChange);
    $('#sb').addEventListener('mousedown', onStageClick);
    sbSetup(); lastT = performance.now(); raf = requestAnimationFrame(loop);
    $('#sb').focus();
  }
  function closeInspector() {
    if (!insp) return;
    cancelAnimationFrame(raf); insp.remove(); insp = null; rec = null; document.body.style.overflow = '';
    sandboxBusy = false;
  }
  function press(group, v) { for (const b of insp.querySelectorAll(`[data-x="${group}"]`)) if (b.classList.contains('chip')) b.setAttribute('aria-pressed', String(b.dataset.v === String(v))); }
  function onInspClick(ev) {
    const b = ev.target.closest('[data-x]'); if (!b || b.tagName === 'SELECT') return;
    const x = b.dataset.x, v = b.dataset.v;
    if (x === 'close' || ev.target === insp) closeInspector();
    else if (x === 'zoom') { S.zoom = +v; press('zoom', v); }
    else if (x === 'speed') { S.speed = +v; press('speed', v); }
    else if (x === 'pause') S.paused = !S.paused;
    else if (x === 'step') { S.paused = true; sbStep(); AT += DT; }
    else if (x === 'phase') { S.phase = +v; press('phase', v); sbSetup(); }
    else if (x === 'mode') { S.mode = v; press('mode', v); G.bot = v === 'bot'; }
    else if (x === 'hitbox') { S.hitbox = !S.hitbox; b.setAttribute('aria-pressed', String(S.hitbox)); }
    else if (x === 'follow') { S.follow = !S.follow; b.setAttribute('aria-pressed', String(S.follow)); }
    else if (x === 'restart') sbSetup();
    else if (x === 'shot') savePng($('#sb'), `hollowdeep-${S.type}.png`);
    else if (x === 'rec') startRec();
    else if (x === 'savestrip') saveStrip();
  }
  function onInspChange(ev) {
    const x = ev.target.dataset.x;
    if (x === 'biome') { S.biome = +ev.target.value; sbSetup(); }
    if (x === 'force') {
      S.force = ev.target.value;
      const t = S.force && WIKI_FOES[S.type].attacks.find(a => a.id === S.force);
      if (t && !t.phases.includes(S.phase)) { S.phase = t.phases[0]; press('phase', S.phase); }
      sbSetup();
    }
  }
  function onStageClick(ev) {
    if (!G.player) return;
    const cv = $('#sb'), r = cv.getBoundingClientRect(), dpr = DPR(), z = S.zoom * dpr;
    const wx = cam.x + ((ev.clientX - r.left) * dpr - cv.width / 2) / z, wy = cam.y + ((ev.clientY - r.top) * dpr - cv.height / 2) / z;
    const p = G.player; p.x = p.px = clamp(wx, FLOOR.x0 + p.r, FLOOR.x1 - p.r); p.y = p.py = clamp(wy, FLOOR.y0 + p.r, FLOOR.y1 - p.r);
    p.vx = p.vy = p.kvx = p.kvy = 0;
  }
  function onKey(ev) {
    if (!insp) return;
    if (ev.key === 'Escape') closeInspector();
    else if (ev.key === ' ') { ev.preventDefault(); S.paused = !S.paused; }
    else if (ev.key === '.') { S.paused = true; sbStep(); AT += DT; }
    else if (/^[1-4]$/.test(ev.key)) { S.zoom = +ev.key; press('zoom', ev.key); }
  }

  // ---- page events ---------------------------------------------------------------------------
  function onPageClick(ev) {
    const b = ev.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, type = b.dataset.type;
    if (act === 'inspect') { openInspector(type); return; }
    if (act === 'variant') {
      const cv = document.querySelector(`canvas[data-thumb="${type}"]`);
      cv.dataset.biome = b.dataset.biome;
      for (const c of b.parentElement.children) c.setAttribute('aria-pressed', String(c === b));
      thumb(cv, type, +cv.dataset.biome);
      return;
    }
    if (act === 'bf') { boonFilter = b.dataset.v; for (const c of b.parentElement.children) c.setAttribute('aria-pressed', String(c === b)); applyBoonFilter(); return; }
    if (act === 'ps-zoom' || act === 'ps-type') {
      if (act === 'ps-zoom') PS.zoom = +b.dataset.v; else PS.type = b.dataset.v;
      for (const c of b.parentElement.children) c.setAttribute('aria-pressed', String(c === b));
      drawPoseSheet(); return;
    }
    if (act.startsWith('lu-')) {
      if (act === 'lu-zoom') LU.zoom = +b.dataset.v;
      if (act === 'lu-biome') LU.biome = +b.dataset.v;
      for (const c of b.parentElement.children) c.setAttribute('aria-pressed', String(c === b));
      drawLineup();
    }
  }
  function drawThumbs() {
    for (const cv of document.querySelectorAll('canvas[data-thumb]')) thumb(cv, cv.dataset.thumb, +cv.dataset.biome);
  }

  function boot() {
    isolate();
    G.arena = buildArena(new RNG(7)); initAmbient();
    newRun(1); G.state = 'play'; G.god = true;
    $('#ver').textContent = 'v' + VERSION;
    document.title = 'Hollowdeep Codex ' + VERSION;
    $('#main').innerHTML = sectionFoes() + sectionBosses() + sectionScale() + sectionPoses() + sectionBoons() + sectionPlayer() + sectionBiomes() + sectionPact()
      + `<p class="lede" style="margin-top:40px">Kodeks jest budowany razem z grą (tools/build.py) z tego samego kodu, więc pokazuje dokładnie wersję ${VERSION}. Nic tu nie zapisuje się w save ani w logu runów.</p>`;
    drawThumbs(); drawLineup(); drawPoseSheet(); drawIcons(); drawPactIcons();
    document.addEventListener('click', onPageClick);
    document.addEventListener('keydown', onKey);
    let rt = 0; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { drawThumbs(); drawLineup(); }, 150); });
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }

  // test hooks (tests/regression.js)
  function audit() {
    const missing = [], noText = [];
    for (const t of Object.keys(ENEMY_DEFS)) {
      const T = WIKI_FOES[t]; if (!T) { noText.push(t); continue; }
      const cfg = ENEMY_DEFS[t].cfg;
      for (const s of [T.behavior, T.counter, ...T.attacks.map(a => a.text)]) fill(s, cfg, missing);
      if (ENEMY_DEFS[t].boss) for (const a of BOSS_ATTACKS[t] || []) if (!T.attacks.find(x => x.id === a)) missing.push(t + ':' + a);
    }
    return { missing, noText, entries: document.querySelectorAll('article.entry').length, boons: document.querySelectorAll('article.boon').length };
  }
  function renderCells(type, Z, cells) {
    const probe = posedEnemy(type, HOME[type]), half = reach(type, probe.r) * Z, cell = Math.ceil(half * 2);
    const cv = document.createElement('canvas'); cv.width = cell * cells.length; cv.height = cell + 16;
    const g = cv.getContext('2d'); floorBg(g, cv.width, cv.height, HOME[type]);
    cells.forEach((spec, i) => {
      const top = spec[0] === '^', [stRaw, us] = spec.replace('^', '').split(':'), [state, nth] = stRaw.split('#'), u = +us;
      const rows = POSE_SHEET[type].filter(r => r[0] === state), row = rows[+(nth || 0)] || [state, 1, state];
      const [, dur, label, setup] = row, cfg = ENEMY_DEFS[type].cfg;
      const D = dur === 'walk' ? 1 : typeof dur === 'number' ? dur : typeof dur === 'function' ? dur() : getPath(cfg, dur);
      const e = posedEnemy(type, HOME[type]); e.state = state; e.t = dur === 'walk' ? 0.2 : u * D * 0.999; e.age = dur === 'walk' ? 2 + u : 3; e.face = 0; e.phase = 1;
      if (setup) setup(e, u);
      if (top) e.face = -0.5;
      g.setTransform(1, 0, 0, 1, 0, 0); drawPosed(g, e, i * cell + cell / 2, top ? cell * 0.5 : cell * 0.68, Z);
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ccc'; g.font = '12px monospace'; g.fillText(spec, i * cell + 6, cell + 12);
    });
    return cv.toDataURL();
  }
  function poseAll() { for (const t of Object.keys(POSE_SHEET)) if (PROFILE_ART[t]) { PS.type = t; drawPoseSheet(); } }
  return { boot, audit, renderCells, openInspector, closeInspector, S, poseAll, sbStep, sbRender, startRec, get target() { return target; } };
})();
Wiki.boot();
window.HDW = Wiki;
