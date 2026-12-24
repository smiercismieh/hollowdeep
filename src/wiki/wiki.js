// =====================================================================================
// WIKI — the Hollowdeep Codex (dist/hollowdeep-wiki.html). A dev tool built from the SAME
// game code: stats come from CONFIG, art from the real draw functions, the live inspector runs
// the real simulation. Nothing here is saved: Save and RunLog writes are stubbed out below.
// UI text is English (Maciej, 2026-10-15: everything in the repo is in English).
// =====================================================================================
const Wiki = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DPR = () => Math.min(window.devicePixelRatio || 1, 3);
  const FOE_ORDER = ['husk', 'bonecaller', 'brute', 'elite', 'swarmer', 'hexer', 'thrall', 'flarecaster', 'bulwark', 'stoker', 'sporecap', 'lasher', 'stalker', 'thornroot', 'broodpod', 'thornpetal', 'totem', 'oathknight', 'lancer', 'adept', 'champion'];
  const BOSS_ORDER = ['warden', 'kiln', 'thorn', 'king'];
  const HOME = { totem: 0, husk: 0, bonecaller: 0, brute: 0, elite: 0, swarmer: 0, hexer: 0, thrall: 1, flarecaster: 1, bulwark: 1, stoker: 1, sporecap: 2, lasher: 2, stalker: 2, thornroot: 2, broodpod: 2, thornpetal: 2, oathknight: 3, lancer: 3, adept: 3, champion: 3, king: 3, warden: 0, kiln: 1, thorn: 2 };
  const ELITE_OF = { elite: 'brute', champion: 'oathknight' };   // the champion: the court's duel (chamber 3)   // the elite rolls in elite chambers, not from typeWeights
  const SUMMONED = { stoker: ['kiln', 'phase 2'], thornroot: ['thorn', 'phase 1'], broodpod: ['thorn', 'phase 2'], thornpetal: ['thorn', 'phase 3'] };   // foes / parts only a boss brings in (0.97.02, 0.97.04)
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
  const fmtN = v => typeof v === 'boolean' ? (v ? 'yes' : 'no') : Number.isFinite(v) ? (Number.isInteger(v) ? String(v) : String(+v.toFixed(3))) : String(v);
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
      if (type === 'totem') { out.push({ i, b, goal: true }); return; }   // 13g: a room goal, in every biome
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
  const reach = (type, r) => type === 'totem' ? 150 : r * artScale(type) * (ENEMY_DEFS[type] && ENEMY_DEFS[type].boss ? 2.7 : 2.25) + 10;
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
    return `<div class="chips" role="group" aria-label="Biome variant">${CONFIG.biomes.map((b, i) =>
      `<button class="chip" data-act="variant" data-type="${type}" data-biome="${i}" aria-pressed="${i === 0}">${esc(b.short)}</button>`).join('')}</div>`;
  }
  function sideBox(type) {
    return `<div class="side">
      <div class="thumb"><canvas data-thumb="${type}" data-biome="${HOME[type] || 0}" aria-label="Look: ${esc(type)}"></canvas></div>
      ${biomeChips(type)}
      <button class="live" data-act="inspect" data-type="${type}">Live preview</button>
    </div>`;
  }
  function statTable(type, cfg, apps) {
    const rows = apps.map(a => {
      const b = a.b, hp = Math.round(cfg.hp * b.enemyHpMult);
      const where = a.goal ? 'one of the rooms ' + CONFIG.roomGoals.totem.chambers.join(', ') : a.boss ? 'biome boss' : a.summon ? `summoned by ${ENEMY_DEFS[SUMMONED[type][0]].name} (${SUMMONED[type][1]})` : `${a.elite ? 'elite rooms ' + b.eliteChambers.join(', ') : 'from room ' + a.unlock + ', weight ' + fmtN(a.w) + ' (' + pctS(a.share) + ' of weights)'}`;
      const name = CRYPT_FOES.includes(type) && FOE_VARIANTS[b.id] && FOE_VARIANTS[b.id][type] ? FOE_VARIANTS[b.id][type].name : ENEMY_DEFS[type].name;
      return `<tr><td>${esc(b.short)}</td><td>${esc(name)}</td><td class="n">${hp}</td><td class="n">×${fmtN(b.enemyDmgMult)}</td><td class="g">${where}</td></tr>`;
    }).join('');
    return `<div class="tbl-wrap"><table><thead><tr><th>Biome</th><th>Name</th><th class="n">HP</th><th class="n">Damage</th><th>Where it appears</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function rawTable(cfg) {
    const rows = flatten(cfg).map(([k, v]) => {
      const leaf = k.split('.').pop(), gl = WIKI_KEYS[k] || WIKI_KEYS[leaf] || '';
      return `<tr><td class="num">${esc(k)}</td><td class="n">${esc(fmtVal(v))}</td><td class="g">${esc(gl)}</td></tr>`;
    }).join('');
    return `<details><summary>All parameters from CONFIG</summary><div class="tbl-wrap"><table><tbody>${rows}</tbody></table></div></details>`;
  }
  function creatureEntry(type) {
    const def = ENEMY_DEFS[type], cfg = def.cfg, T = WIKI_FOES[type], apps = appearances(type);
    const tags = [def.boss ? 'boss' : def.world ? 'does not attack' : (cfg.ranged ? 'ranged' : 'melee'), `r=${cfg.radius} px`, `speed ${fmtN(cfg.speed || 0)}`,
      cfg.cost !== undefined ? `cost ${fmtN(cfg.cost)}` : null, `Embers ${fmtN(cfg.embers)}`, artScale(type) !== 1 ? `art scale ×${artScale(type)}` : null].filter(Boolean);
    const atk = T.attacks.map(a => `<li><div><b>${esc(a.name)}</b>${a.phases ? `<div class="ph">${[1, 2, 3].map(n => `<span class="${a.phases.includes(n) ? 'on' : ''}">F${n}</span>`).join('')}</div>` : ''}</div><div>${fill(a.text, cfg)}</div></li>`).join('');
    return `<article class="entry" id="c-${type}">
      ${sideBox(type)}
      <div style="min-width:0">
        <div class="head-row"><h3>${esc(def.name)}</h3><span class="tag">${esc(T.role)}</span></div>
        <p class="flavor">${esc(def.flavor || '')}</p>
        <div style="margin-top:8px">${tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <h4>Behavior</h4><p>${fill(T.behavior, cfg)}</p>
        <h4>${def.boss ? 'Moveset' : 'Attacks'}</h4><ul class="attacks">${atk}</ul>
        <h4>How to fight it</h4><p>${fill(T.counter, cfg)}</p>
        <h4>Where and how much</h4>${statTable(type, cfg, apps)}
        ${rawTable(cfg)}
      </div></article>`;
  }

  function sectionFoes() {
    const groups = CONFIG.biomes.map((b, i) => ({ b, list: FOE_ORDER.filter(t => HOME[t] === i) }));
    return `<section id="foes"><h2>Foes</h2>
      <p class="lede">${FOE_ORDER.length} types, grouped by home biome. The numbers come straight from CONFIG (HP in the table already includes the biome multiplier, damage in the descriptions does not). Thumbnails are fitted to the frame (true proportions: the "Scale and looks" section). "Live preview" runs the real simulation with zoom and slow motion.</p>
      ${groups.map(g => `<div class="group-h">${esc(g.b.name)}</div><div class="entries">${g.list.map(creatureEntry).join('')}</div>`).join('')}
    </section>`;
  }
  function sectionBosses() {
    return `<section id="bosses"><h2>Bosses</h2>
      <p class="lede">Moveset with the phases in which each attack can come. In the live preview you can pick a phase and force a specific attack.</p>
      <div class="entries">${BOSS_ORDER.map(creatureEntry).join('')}</div></section>`;
  }

  // ---- side-view pose sheet ------------------------------------------------------------------
  // One row per state, 7 evenly spaced moments. Each row: [state, duration, label, setup?].
  // duration: CONFIG key of the creature, a number of seconds, or 'walk' (one gait cycle, by age).
  const WB = () => CONFIG.boss, WK = () => CONFIG.kiln, WT = () => CONFIG.thorn;
  const POSE_SHEET = {
    thrall: [['chase', 'walk', 'walk', e => { e.vx = 120; }], ['windup', 'windup', 'windup'], ['lunge', 'lungeTime', 'lunge'], ['recover', 'recovery', 'recovery']],
    bulwark: [['advance', 'walk', 'advance', e => { e.vx = 60; }], ['windup', 'windup', 'shield windup'], ['bash', 'bashTime', 'bash'], ['recover', 'recovery', 'after bash'], ['stagger', 'breakStun', 'guard broken', e => { e.guardDown = 2; }]],
    sporecap: [['walk', 'walk', 'walk', e => { e.vx = 40; }], ['swell', 'swell', 'swelling'], ['recover', 'recovery', 'after burst'], ['stagger', 'staggerTime', 'interrupted']],
    lasher: [['idle', 'walk', 'waiting'], ['aim', 'aimTime', 'aiming', e => { e.aimDir = 0.2; }], ['lash', 0.25, 'lash', (e, u) => { e.aimDir = 0.2; e.vine = 270 * Math.min(1, u * 1.3); }], ['retract', 'retract', 'retracting', (e, u) => { e.aimDir = 0.2; e.vineFrom = 270; e.vine = 270 * (1 - u); }], ['bite_w', 'biteWindup', 'bite windup'], ['bite_r', 'biteRecovery', 'bite'], ['stagger', 'staggerTime', 'interrupted']],
    king: [['idle', 'walk', 'step', e => { e.vx = 90; }], ['intro', () => CONFIG.king.introTime, 'intro (rises from one knee)'],
      ['combo_w', () => CONFIG.king.combo.windups[0], 'combo: windup', e => { e.cut = 0; e.cuts = 3; }], ['combo', () => CONFIG.king.combo.active, 'combo: cut', e => { e.cut = 0; e.cuts = 3; }],
      ['combo_w', () => CONFIG.king.combo.windups[1], 'combo: windup 2', e => { e.cut = 1; e.cuts = 3; }], ['combo', () => CONFIG.king.combo.active, 'combo: cut 2', e => { e.cut = 1; e.cuts = 3; }],
      ['combo_w', () => CONFIG.king.combo.windups[2], 'overhead finisher: windup', e => { e.cut = 3; e.cuts = 4; e.phase = 2; }], ['combo', () => CONFIG.king.combo.active, 'overhead finisher', e => { e.cut = 3; e.cuts = 4; e.phase = 2; }],
      ['guard', () => CONFIG.king.guard.raise + CONFIG.king.guard.time[0], 'guard'], ['riposte_w', () => CONFIG.king.guard.riposteWindup, 'riposte: windup'], ['riposte', () => CONFIG.king.guard.riposteTime, 'riposte'],
      ['lunge_w', () => CONFIG.king.lunge.windup, 'lunge: windup'], ['lunge', () => CONFIG.king.lunge.time, 'lunge'], ['spin_w', () => CONFIG.king.lunge.spinWindup, 'spin after lunge'],
      ['backstep', () => CONFIG.king.backstep.time, 'backstep'], ['sunwave_w', () => CONFIG.king.sunwave.windup, 'light waves'], ['pillars_w', () => CONFIG.king.pillars.windup, 'light pillars'],
      ['crescent_w', () => CONFIG.king.crescents.windup, 'moon crescents', e => { e.phase = 3; }], ['rend_w', () => CONFIG.king.rend.windup, 'rend: windup', e => { e.phase = 3; e.rendX = e.x; e.rendY = e.y; e.rendA = 0.7; }],
      ['recover', () => CONFIG.king.rend.recovery, 'spent after rend', e => { e.spent = true; e.recT = CONFIG.king.rend.recovery; e.phase = 3; }],
      ['stagger', () => CONFIG.king.guard.breakStun, 'guard broken'], ['transition', () => CONFIG.king.phaseTransition, 'phase change (eclipse)', e => { e.phase = 3; }]],
    oathknight: [['stalk', 'walk', 'step', e => { e.vx = 80; }], ['cut_w', () => CONFIG.enemies.oathknight.cuts[0].windup, 'cut 1: windup', e => { e.cut = 0; }], ['cut', () => CONFIG.enemies.oathknight.cuts[0].active, 'cut 1', e => { e.cut = 0; }],
      ['cut_w', () => CONFIG.enemies.oathknight.cuts[1].windup, 'cut 2: windup', e => { e.cut = 1; }], ['cut', () => CONFIG.enemies.oathknight.cuts[1].active, 'cut 2', e => { e.cut = 1; }], ['recover', 'recovery', 'recovery'],
      ['guard', () => CONFIG.enemies.oathknight.guardRaise + CONFIG.enemies.oathknight.guardTime, 'guard'], ['riposte_w', 'riposteWindup', 'riposte: windup'], ['riposte', 'riposteTime', 'riposte'], ['stagger', 'breakStun', 'guard broken', e => { e.stunT = e.def.cfg.breakStun; }]],
    champion: [['stalk', 'walk', 'step', e => { e.vx = 80; }], ['cut_w', () => CONFIG.enemies.champion.cuts[0].windup, 'cut 1: windup', e => { e.cut = 0; }], ['cut', () => CONFIG.enemies.champion.cuts[0].active, 'cut 1', e => { e.cut = 0; }],
      ['cut_w', () => CONFIG.enemies.champion.cuts[2].windup, 'overhead: windup', e => { e.cut = 2; }], ['cut', () => CONFIG.enemies.champion.cuts[2].active, 'overhead', e => { e.cut = 2; }], ['guard', () => CONFIG.enemies.champion.guardRaise + CONFIG.enemies.champion.guardTime, 'guard'],
      ['riposte_w', 'riposteWindup', 'riposte: windup'], ['lunge_w', () => CONFIG.enemies.champion.lunge.windup, 'lunge: windup'], ['lunge', () => CONFIG.enemies.champion.lunge.time, 'lunge'], ['flare_w', () => CONFIG.enemies.champion.flare.windup, 'sun flare'], ['stagger', 'breakStun', 'guard broken', e => { e.stunT = e.def.cfg.breakStun; }]],
    lancer: [['move', 'walk', 'step', e => { e.vx = 90; }], ['aim', 'aimTime', 'aiming', e => { e.dir = 0.25; }], ['thrust', 'thrustTime', 'thrust', e => { e.dir = 0.25; }], ['exposed', 'exposedTime', 'exposed'], ['sweep_w', 'sweepWindup', 'shaft sweep: windup'], ['sweep_r', 'sweepRecovery', 'after sweep']],
    adept: [['move', 'walk', 'gliding', e => { e.vx = 70; }], ['aim', 'castTime', 'sickle throw'], ['recover', 0.45, 'after throw'], ['stagger', 'staggerTime', 'interrupted']],
    husk: [['chase', 'walk', 'walk'], ['windup', 'windup', 'windup'], ['lunge', 'lungeTime', 'lunge'], ['recover', 'recovery', 'recovery']],
    stalker: [['prowl', 'walk', 'prowling'], ['reveal', 'revealTime', 'reveal'], ['pounce', 'pounceTime', 'pounce'], ['exposed', 'exposedTime', 'exposed']],
    bonecaller: [['move', 'walk', 'walk', e => { e.vx = 60; }], ['aim', 'aimTime', 'aiming', e => { e.aimDir = 0.3; }], ['aim', 'aimTime', 'aiming down', e => { e.aimDir = 1.0; }], ['recover', 'recover', 'after shot'], ['stagger', 'staggerTime', 'hit while aiming']],
    swarmer: [['chase', 'walk', 'run'], ['crouch', 'crouch', 'crouch'], ['pounce', 'pounceTime', 'pounce'], ['recover', 'recovery', 'landing']],
    hexer: [['move', 'walk', 'hover'], ['move', 'walk', 'flight', e => { e.vx = e.def.cfg.speed; }], ['summon', 'summonChannel', 'summon'], ['cast', 'hazardCast', 'curse'], ['stagger', 'staggerTime', 'interrupted']],
    brute: [['chase', 'walk', 'walk'], ['windup', 'windup', 'smash: windup'], ['recover', 'recovery', 'smash: recovery']],
    elite: [['chase', 'walk', 'walk'], ['windup', 'windup', 'smash: windup'], ['recover', 'recovery', 'smash: recovery']],
    flarecaster: [['move', 'walk', 'walk'], ['cast', 'castTime', 'throw'], ['recover', 0.4, 'after throw'], ['stagger', 'staggerTime', 'hit while throwing']],
    warden: [
      ['idle', 'walk', 'walk'], ['intro', 'introTime', 'intro'],
      ['sweep_w', () => WB().sweep.windup, 'sweep: windup'], ['sweep_a', () => WB().sweep.active, 'sweep: strike'],
      ['recover', () => WB().sweep.recovery, 'sweep: recovery', e => { e.lastAtk = 'sweep'; e.recoverT = WB().sweep.recovery; }],
      ['sweep_w', () => WB().sweep.windup * 0.6, 'backswing: windup', e => { e.backswing = true; }],
      ['sweep_a', () => WB().sweep.active, 'backswing: strike', e => { e.backswing = true; }],
      ['stomp_w', () => WB().stomp.windup, 'stomp'], ['recover', () => WB().stomp.recovery, 'stomp: recovery', e => { e.lastAtk = 'stomp'; e.recoverT = WB().stomp.recovery; }],
      ['charge_w', () => WB().charge.windup, 'charge: windup'], ['charge', 'walk', 'charge'], ['stun', () => WB().charge.stun, 'stunned'],
      ['burst_w', () => WB().burst.windup, 'ring: windup'], ['burst_f', () => WB().burst.ringGap * 2, 'ring: burst', e => { e.ringsLeft = 0; }],
      ['slams_w', () => WB().slams.windup, 'slam march: windup'], ['slams_a', () => WB().slams.delay + WB().slams.interval * (WB().slams.count - 1) + 0.2, 'slam march', e => { e.slamDur = 9; }],
      ['summon', () => WB().summon.channel, 'summon'], ['leap_c', () => WB().leap.crouch, 'leap: crouch'],
      ['leap_air', () => WB().leap.air, 'leap: air', (e, u) => { e.airH = Math.sin(Math.PI * u) * 150; }],
      ['recover', () => WB().leap.recovery, 'leap: landing', e => { e.lastAtk = 'leap'; e.recoverT = WB().leap.recovery; }],
      ['transition', 'phaseTransition', 'phase change'],
    ],
    kiln: [
      ['idle', 'walk', 'rest'], ['idle', 'walk', 'walk (F2+)', e => { e.vx = 60; e.phase = 2; }], ['intro', 'introTime', 'intro'],
      ['breath_w', () => WK().breath.windup, 'breath: windup', e => { e.bA = 0.4; }], ['breath', () => WK().breath.active, 'furnace breath', (e, u) => { e.bA = 0.4 + u; }],
      ['exhaust_w', () => WK().exhaust.windup, 'exhaust (backwards)'],
      ['beams_w', () => WK().beams.windup, 'beams: windup'], ['beams_a', () => WK().beams.active, 'beams'],
      ['slam_w', () => WK().slam.windup, 'anvil: windup'], ['slam_a', () => WK().slam.recovery, 'anvil: slam'],
      ['overheat_w', () => WK().overheat.windup, 'overheat: valves', e => { e.pressure = 100; }], ['overheat', () => WK().overheat.time, 'overheat: open core'],
      ['flood_c', 0.6, 'lava flood'], ['rain_w', () => WK().rain.windup + WK().rain.interval * 6, 'ember rain'],
      ['vent_w', () => WK().vent.windup, 'vent blast'], ['summon', 0.8, 'summoning Stokers'], ['transition', 'phaseTransition', 'phase change'],
    ],
    stoker: [['run', 'walk', 'run to the valves', e => { e.vx = 110; }], ['feed', () => WK().stokers.feed, 'opens a valve'], ['stagger', 'staggerTime', 'stopped']],
    thorn: [
      ['idle', 'walk', 'rest'], ['idle', 'walk', 'walk on roots (F2+)', e => { e.vx = 60; e.phase = 2; }], ['intro', 'introTime', 'intro'],
      ['roots_w', () => WT().roots.windup, 'roots: windup'], ['roots_a', () => WT().roots.active, 'roots'], ['ring_w', () => WT().ring.windup, 'thorn ring'],
      ['seeds_w', () => WT().seeds.windup + WT().seeds.interval * 4, 'seeds'], ['uproot', () => WT().anchors.uproot, 'uprooted: fall'],
      ['uprooted', () => WT().anchors.uprootedTime, 'uprooted (×2)'], ['reroot', () => WT().anchors.reroot, 're-rooting'],
      ['lash_w', () => WT().lash.windup, 'lash: windup', e => { e.lashA = 0.2; e.phase = 2; }], ['lash', () => WT().lash.active, 'lash: strike', e => { e.lashA = 0.2; e.phase = 2; }],
      ['recover', () => WT().lash.recovery, 'lash: recovery', e => { e.lashA = 0.2; e.lastAtk = 'lash'; e.recoverT = WT().lash.recovery; e.phase = 2; }],
      ['pods_w', () => WT().pods.windup + 0.44, 'brood pods', e => { e.phase = 2; }],
      ['idle', () => WT().bloom.charge, 'Heart Bloom: charging', (e, u) => { e.phase = 3; e.charge = { t: u * WT().bloom.charge }; }],
      ['burst', () => WT().bloom.burst, 'pollen burst', e => { e.phase = 3; }], ['bared', () => WT().bloom.baredTime, 'heart bared (×1.5)', e => { e.phase = 3; }],
      ['transition', 'phaseTransition', 'phase change'],
    ],
    thornroot: [['sprout', () => WT().anchors.sprout, 'sprouting'], ['live', 'walk', 'holding'], ['live', () => CONFIG.enemies.thornroot.reply.delay + CONFIG.enemies.thornroot.reply.windup + CONFIG.enemies.thornroot.reply.active, 'reply to a cut', (e, u) => { const R = CONFIG.enemies.thornroot.reply; e.reply = { t: u * (R.delay + R.windup + R.active) }; }], ['live', 'walk', 'cut halfway', e => { e.hp = e.maxHp * 0.45; }]],
    broodpod: [['grow', 'grow', 'growing until it hatches']],
    totem: [['stand', 'walk', 'standing'], ['stand', 'walk', 'cracked', e => { e.hp = e.maxHp * 0.3; }]],
    thornpetal: [['live', 'walk', 'lying'], ['live', 'walk', 'nicked', e => { e.hp = e.maxHp * 0.4; }]],
  };
  const PS = { zoom: 1.5 };
  function sectionPoses() {
    const types = Object.keys(POSE_SHEET).filter(t => PROFILE_ART[t]);
    return `<section id="poses"><h2>Side view: pose sheet</h2>
      <p class="lede">Every state of each creature from the side at 7 evenly spaced moments (from the start to the end of the state). Poses are computed from the state time, so these are exactly the frames you will see in the game. Live motion: the button next to the creature or "Live preview".</p>
      <div class="lineup-ctl"><span><label>Zoom</label><span class="chips">${[1, 1.5, 2, 3].map(z => `<button class="chip" data-act="ps-zoom" data-v="${z}" aria-pressed="${z === PS.zoom}">${z}×</button>`).join('')}</span></span>
        <span><label>Creature</label><span class="chips">${types.map((t, i) => `<button class="chip" data-act="ps-type" data-v="${t}" aria-pressed="${i === 0}">${esc(ENEMY_DEFS[t].name)}</button>`).join('')}</span></span></div>
      <div class="lineup"><canvas id="posesheet" aria-label="Pose sheet"></canvas></div></section>`;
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
    return `<section id="scale"><h2>Scale and looks</h2>
      <p class="lede">All creatures side by side at true game scale, smallest first. Under each: hitbox radius (r) and approximate art diameter (⌀) in game units (1280×720 screen). Zoom 2× is the in-game size on a 1440p monitor, 1.5× on 1080p. The bigger the creature, the more the simplified shapes show, so this is the easiest place to compare the level of detail.</p>
      <div class="lineup-ctl">
        <span><label>Zoom</label><span class="chips">${[1, 1.5, 2, 3].map(z => `<button class="chip" data-act="lu-zoom" data-v="${z}" aria-pressed="${z === LU.zoom}">${z}×</button>`).join('')}</span></span>
        <span><label>Crypt foes as</label><span class="chips">${CONFIG.biomes.map((b, i) => `<button class="chip" data-act="lu-biome" data-v="${i}" aria-pressed="${i === 0}">${esc(b.short)}</button>`).join('')}</span></span>
      </div>
      <div class="lineup"><canvas id="lineup" aria-label="Size comparison of all creatures"></canvas></div>
    </section>`;
  }
  function drawLineup() {
    const cv = $('#lineup'); if (!cv) return;
    const types = ['player', ...FOE_ORDER, ...BOSS_ORDER];
    const items = types.map(t => {
      if (t === 'player') return { t, r: CONFIG.player.radius, name: 'Wraith (player)', vis: CONFIG.player.radius * 2 };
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
      <div><b>Rarities</b> (starting weight): ${R.slice(0, 3).map(r => `<span style="color:${r.color}">${r.name}</span> ×${fmtN(r.mult)} (${r.weight})`).join(', ')}. Each room: Rare +${fmtN(B.rareGainPerChamber)}, Epic +${fmtN(B.epicGainPerChamber)} weight (taken from the Common pool).</div>
      <div><b>Slots</b> (0.97.08): ${B.slots.join(', ')} hold one boon each; Passive and Combo have no limit. A boon for a taken slot replaces the owned one (the "REPLACES" card): it gets the higher of the two rarities and as many of its own augments (random, shown on the card) as the old one had (0.97.16); a Combo already taken stays. At most one REPLACES card per offer (chance ${pctS(B.replaceChance)}). From 0.97.24: swap cards for one slot turned down ${B.slotRejectLimit} times = that slot rests from swaps for ${B.slotCooldown} offers (taking a swap resets the counter).</div>
      <div><b>Thin pool</b> (0.97.16): a boon shown and not taken ${B.rejectLimit} times does not appear for the next ${B.rejectCooldown} offers. When fewer than 3 fresh boons are left, the empty places get a rarity upgrade (Common → ${R[B.upgradeMax].name} only) or an augment (no chance roll).</div>
      <div><b>Upgrade</b>: ${pctS(B.upgradeChance)} per pick that one card raises an owned boon by one rarity, Common → ${R[B.upgradeMax].name} only; from 0.97.24, when that gives nothing, an owned Rare can come back as Epic with a ${pctS(B.epicUpgradeChance)} chance per offer (never from a thin-pool fill). <b>Combo</b>: ${pctS(B.comboChance)} per pick when you have the ingredients.</div>
      <div><b>Augments</b> (0.94): ${pctS(B.augmentChance)} per pick that one card adds an augment to an owned boon (at most one such card per offer). Augments do not depend on rarity. ${AUGMENTS.length} in total: 9 for Ember (0.94), 2 per boon for the other families (0.95 and 0.97.08). Combo boons have no augments.</div>
      <div><b>Burn</b>: a tick every ${fmtN(B.burnTick)} s for ${fmtN(B.burnDuration)} s. Each fire source is a separate stack with its own timer: the strongest deals 100%, each next one ${pctS(B.burnStackShare)}, at most ${B.burnMaxStacks} count. <b>Slow</b>: at most ${pctS(B.maxSlow)}. <b>Chain</b>: ${B.chainTargets} targets within ${B.chainRange} px, ${pctS(B.chainDamage)} damage.</div>
      <div><b>Last Stand</b> works below ${pctS(B.lastStandHp)} HP. Rerolls at the start of a run: ${CONFIG.run.startRerolls} (+ Fortune).</div></div>`;
    const counts = {}; for (const b of BOONS) counts[b.fam] = (counts[b.fam] || 0) + 1;
    const filters = `<div class="filters" role="group" aria-label="Family filter">
      <button class="chip" data-act="bf" data-v="all" aria-pressed="true">All (${BOONS.length})</button>
      ${fams.map(([id, f]) => `<button class="chip" data-act="bf" data-v="${id}" aria-pressed="false" style="border-color:${f.color}55">${esc(f.name)} (${BOONS.filter(b => b.fam === id || b.fam2 === id).length})</button>`).join('')}
      <button class="chip" data-act="bf" data-v="combo" aria-pressed="false">Combo (${BOONS.filter(b => b.combo).length})</button>
      ${['Attack', 'Special', 'Dash', 'Passive'].map(s => `<button class="chip" data-act="bf" data-v="slot:${s}" aria-pressed="false">${s} (${BOONS.filter(b => b.slot === s).length})</button>`).join('')}</div>`;   // counts = what the filter shows (0.97.09)
    const name = id => (BOON_BY_ID[id] || { name: id }).name;
    const gloss = `<div class="rules gloss">${Object.entries(CARD_GLOSS).map(([k, [t, d]]) => `<div><b style="color:rgb(${CARD_KW[k]})">${esc(t)}</b>: ${esc(d)}</div>`).join('')}</div>`;   // 0.97.63: the keyword rules
    const cards = BOONS.map(b => {
      const f = FAMILIES[b.fam], f2 = b.fam2 && FAMILIES[b.fam2];
      const lines = b.combo
        ? `${cardHtml(b.id)}
           <div class="recipe">Requires: ${b.combo.map(l => l.map(name).join(' or ')).map(s => `(${esc(s)})`).join(' + ')}</div>`
        : cardHtml(b.id, true);   // 0.97.63: the card text (17l), values of every rarity in their colours
      const augs = augsFor(b.id).map(a => `<div class="aug"><b style="color:${f.color}">◆ ${esc(a.name)}</b><span>${cardHtml(a.id, false, true)}</span></div>`).join('');
      return `<article class="boon" data-fam="${b.fam}" data-fam2="${b.fam2 || ''}" data-slot="${b.slot}" data-combo="${b.combo ? 1 : 0}">
        <canvas data-icon="${b.id}" data-rar="${b.combo ? 3 : 1}" width="112" height="112" aria-hidden="true"></canvas>
        <div style="min-width:0"><div class="head-row"><h3 style="font-size:18px">${esc(b.name)}</h3></div>
          <div class="fam"><span style="color:${f.color}">${esc(f.name)}</span>${f2 ? ` + <span style="color:${f2.color}">${esc(f2.name)}</span>` : ''} · ${esc(slotLabel(b.slot))}</div>
          <p class="flavor">${esc(b.flavor || '')}</p>${lines}${augs}</div></article>`;
    }).join('');
    return `<section id="boons"><h2>Boons</h2><p class="lede">${BOONS.length} boons: ${BOONS.filter(b => !b.combo).length} regular ones in ${fams.length} families and ${BOONS.filter(b => b.combo).length} combos. The texts are the cards' texts (0.97.63, decision 013): a headline and value rows; values that depend on rarity stand side by side in its colours: ${R.slice(0, 3).map(r => `<b style="color:${r.color}">${r.name}</b>`).join(' / ')}. Keywords are underlined: hover one for its rule.</p>${gloss}${rules}${filters}<div class="boons">${cards}</div></section>`;
  }
  // 0.97.09: one sentence for all three rarities when only the numbers differ ("9 / 14.4 / 19.8", in rarity colours);
  // otherwise one row per rarity as before. A number stays on the line of its unit (no "4 / s." breaks).
  const UNIT = /^(s|px|HP)[.,;)]*$/;
  const glueHtml = str => esc(str).split(' ').reduce((o, w, i) => i ? o + (UNIT.test(w) ? '\u00a0' : ' ') + w : w, '');
  // 0.97.63: a card's text as HTML (17l CARD_TEXT): keywords in colour with their rule as a title, rows label | value (every rarity side by side)
  const kwHtml = str => esc(String(str)).replace(/\[([^|\]]+)\|(\w+)\]/g, (m, w, k) => `<span class="kw" style="color:rgb(${CARD_KW[k]})" title="${esc(CARD_GLOSS[k] ? CARD_GLOSS[k][1] : '')}">${w}</span>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  function cardValHtml(raw, all) {
    if (typeof raw === 'function') raw = raw();
    if (Array.isArray(raw) && all) { const R = CONFIG.boons.rarities; return raw.map((v, i) => `<span class="cv" style="color:${R[i].color}">${v === null ? '–' : kwHtml(v)}</span>`).join('<i class="sl">/</i>'); }
    return `<span class="cv">${kwHtml(cardVal(raw, 0))}</span>`;
  }
  function cardHtml(key, all = false, inline = false) {
    const T = CARD_TEXT[key]; if (!T) return '';
    const head = kwHtml(typeof T.head === 'function' ? T.head() : T.head), rows = T.rows.map(r => [kwHtml(r[0]), cardValHtml(r[1], all)]);
    if (inline) return `${head}${rows.map(([l, v]) => ` <i class="sl">·</i> ${l} ${v}`).join('')}`;
    return `<div class="desc"><div class="ch">${head}</div>${rows.map(([l, v]) => `<div class="cr"><span>${l}</span><span>${v}</span></div>`).join('')}</div>`;
  }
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
    return `<section id="pact"><h2>Pact</h2><p class="lede">Modular difficulty (build D, 0.97.23). Each rank costs the listed number of points; the Pact level is the sum (max ${PACT_MAX}).
      Banked Embers (shrine, end of run) ×(1 + ${fmtN(P.emberPerPoint)} × level). Level 0 = the unchanged game. The first win unlocks the Pact; the record (highest level won, then time) is kept per weapon.
      The rank texts are exactly the game texts.</p>
      <div class="tbl-wrap"><table><thead><tr><th>Modifier</th><th class="n">Cost</th><th>Rank I</th><th>Rank II</th><th>Rank III</th></tr></thead><tbody>${rows}</tbody></table></div>
      <h3 style="margin-top:22px">Affixes (Anointed)</h3><p class="lede">Elites in elite rooms; at higher ranks also foes from the last wave and the Champion. Mark: a ring in the affix colour at the feet and an icon above the HP bar.
      Mortar never goes to ranged foes, Swift never to foes that stand still.</p>
      <div class="tbl-wrap"><table><thead><tr><th>Affix</th><th>Effect</th><th>Numbers</th></tr></thead><tbody>${aff}</tbody></table></div></section>`;
  }
  function drawPactIcons() {
    for (const cv of document.querySelectorAll('canvas[data-pact],canvas[data-affix]')) {
      const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 28, 28);
      withCtx(g, () => cv.dataset.pact ? drawPactIcon(cv.dataset.pact, 14, 14, 10, true) : drawAffixGlyph(cv.dataset.affix, 14, 14, 8));
    }
  }

  // ---- talents (0.97.85, HD-052, known issue 161; decision 017) -------------------------------
  // The card texts are the class panel's (TALENT_TEXT, 10c), the numbers below them come from CONFIG.talents.n.
  function talentTile(id, t, i) {
    const [name, head, rows] = TALENT_TEXT[id], n = CONFIG.talents.n[id];
    const nums = n ? flatten(n).map(([k, v]) => `<span class="tag">${esc(k)} ${esc(fmtVal(v))}</span>`).join('') : '';
    return `<article class="talent" id="t-${id}"><canvas data-talent="${id}" data-t="${t}" data-i="${i}" width="112" height="112" aria-hidden="true"></canvas>
      <div style="min-width:0"><h3 style="font-size:17px">${esc(name)}</h3><p class="flavor">${esc(head)}</p>
      <ul>${rows.map(r => `<li>${kwHtml(r)}</li>`).join('')}</ul><div class="nums">${nums}</div></div></article>`;
  }
  function talentTree(key, name) {
    const tiers = TALENT_TREES[key].map((pair, t) => `<div class="tier-h">Tier ${['I', 'II', 'III'][t]} · ${esc(TALENT_AXES[t])}</div><div class="talents">${pair.map((id, i) => talentTile(id, t, i)).join('')}</div>`).join('');
    return `<div class="card talent-tree"><h3>${esc(name)}</h3>${tiers}</div>`;
  }
  function sectionTalents() {
    const all = Object.values(TALENT_TREES).flat(2), T = CONFIG.talents;
    const tiers = T.tiers.map((x, t) => `<b>Tier ${['I', 'II', 'III'][t]}</b> (${esc(TALENT_AXES[t])}): ${esc(tierGateText(t).replace(/^./, c => c.toLowerCase()))}, ${x.price} Embers`).join('; ');
    const icons = all.filter(id => !TALENT_ICON[id]).length;
    const groups = CLASS_IDS().map(c => { const w = classWeapon(c);
      return `<div class="group-h">${esc(className(c))}</div><div class="cols talent-cols">${talentTree(w, WEAPON_NAMES[w])}${variantsOf(w).map(v => talentTree(v.id, v.name)).join('')}</div>`; }).join('');
    return `<section id="talents"><h2>Talents</h2><p class="lede">${all.length} talents in ${Object.keys(TALENT_TREES).length} trees (0.97.74, decision 017): each base weapon and variant has three tiers of two talents. Pick one per tier or none, and switch any time in the class panel; with none picked the variant is the plain game. ${tiers}. The texts are the class panel's, the tags under them are the numbers in CONFIG. The numbers are first guesses; the bot's measurement is in decision 024.${icons ? ` ${icons} talents still show their tier and letter instead of an icon.` : ''}</p>${groups}</section>`;
  }
  function drawTalentIcons() {
    for (const cv of document.querySelectorAll('canvas[data-talent]')) {
      const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 56, 56);
      withCtx(g, () => talentIcon(cv.dataset.talent, +cv.dataset.t, +cv.dataset.i, 2, 2, 52, false));
    }
  }

  // ---- player / weapons / meta ------------------------------------------------------------
  function kv(obj, keys) { return `<table><tbody>${keys.map(([k, lab]) => `<tr><td>${esc(lab)}</td><td class="n">${esc(fmtVal(getPath(obj, k)))}</td></tr>`).join('')}</tbody></table>`; }
  function sectionPlayer() {
    const P = CONFIG.player, D = CONFIG.dash, Bl = CONFIG.blade, Bw = CONFIG.bow, M = CONFIG.meta;
    const combo = `<table><thead><tr><th>Hit</th><th class="n">Dmg</th><th class="n">Windup</th><th class="n">Active</th><th class="n">Recovery</th><th class="n">Arc</th><th class="n">Range</th><th class="n">Knockback</th></tr></thead><tbody>${Bl.combo.map((c, i) => `<tr><td>${i + 1}</td><td class="n">${c.dmg}</td><td class="n">${c.windup}</td><td class="n">${c.active}</td><td class="n">${c.recovery}</td><td class="n">${c.arcDeg}°</td><td class="n">${c.range}</td><td class="n">${c.knockback}</td></tr>`).join('')}</tbody></table>`;
    const ups = UPGRADES.map(u => { const c = M.upgrades[u.id] || []; return `<tr><td>${esc(u.name)}</td><td>${esc(u.step())}</td><td class="n">${c.join(' / ')}</td><td class="n">${c.reduce((a, x) => a + x, 0)}</td></tr>`; }).join('');
    const total = Object.values(M.upgrades).flat().reduce((a, x) => a + x, 0);
    return `<section id="player"><h2>Player</h2><p class="lede">Base values, without hub upgrades and boons.</p>
      <div class="entries">${(() => {
        const T = { role: 'Player', flavor: '' };
        return `<article class="entry" id="c-player">${sideBox('player')}<div style="min-width:0"><div class="head-row"><h3>Wraith</h3><span class="tag">${esc(T.role)}</span></div>
          <div class="cols" style="margin-top:10px">
            <div class="card"><h4 style="margin-top:0">Character</h4>${kv(P, [['maxHp', 'HP'], ['speed', 'speed [px/s]'], ['radius', 'collision radius'], ['hurtRadius', 'hurt radius'], ['hurtInvuln', 'untouchable after taking damage [s]'], ['critChance', 'crit chance'], ['critMult', 'crit multiplier']])}</div>
            <div class="card"><h4 style="margin-top:0">Dash</h4>${kv(D, [['distance', 'distance [px]'], ['duration', 'duration [s]'], ['invuln', 'untouchable [s]'], ['charges', 'charges'], ['recharge', 'charge recharge [s]'], ['buffer', 'input buffer [s]']])}</div>
          </div></div></article>`;
      })()}</div>
      <div class="cols" style="margin-top:14px">
        <div class="card"><h3>Blade</h3><p class="flavor">A 3-hit combo; the special is a lunge with a spinning cut.</p><div class="tbl-wrap">${combo}</div>
          <h4>Special</h4>${kv(Bl.special, [['dmg', 'damage'], ['radius', 'radius [px]'], ['cooldown', 'cooldown [s]'], ['lungeDist', 'lunge [px]'], ['knockback', 'knockback']])}</div>
        <div class="card"><h3>Bow</h3><p class="flavor">Holding charges a shot; a full one pierces everything in a line.</p>
          ${kv(Bw, [['damage', 'damage (tap)'], ['interval', 'shot interval [s]'], ['chargeTime', 'full charge [s]'], ['chargeMult', 'full shot multiplier'], ['speed', 'arrow speed'], ['moveMultCharging', 'movement while charging']])}
          <h4>Special (fan)</h4>${kv(Bw.special, [['count', 'arrows'], ['damage', 'damage'], ['cooldown', 'cooldown [s]']])}</div>
        <div class="card"><h3>Staff</h3><p class="flavor">Hold: bursts of 3 bolts, each hit gives a charge (Charge). Special: a rune under the cursor explodes after a delay and uses up all charge; it ignores shields, and a full one breaks guards and interrupts windups. Unlock: Sorcery.</p>
          ${kv(CONFIG.staff, [['bolt.damage', 'bolt damage'], ['burst', 'bolts per burst'], ['burstGap', 'gap within a burst [s]'], ['recovery', 'pause after a burst [s]'], ['bolt.speed', 'bolt speed'], ['bolt.life', 'flight time [s]'], ['moveMultFiring', 'movement while firing'], ['chargeMax', 'max charge']])}
          <h4>Special (rune)</h4>${kv(CONFIG.staff.rune, [['damage', 'damage (0 charge)'], ['damagePerCharge', '+ per charge'], ['radius', 'radius (0 charge)'], ['radiusPerCharge', '+ px per charge'], ['delay', 'delay [s]'], ['range', 'range [px]'], ['cooldown', 'cooldown [s]']])}
          ${CONFIG.variants.summoner.lash.on ? '<h4>Binder: Chain lash</h4>' + kv(CONFIG.variants.summoner.lash, [['dmg', 'damage'], ['targets', 'foes per lash'], ['reach', 'reach [px]'], ['arc', 'arc [°]'], ['drag', 'drag of the first light foe [px]'], ['charge', 'charge per hit'], ['move', 'movement while lashing']]) : ''}</div>
        <div class="card"><h3>Hub upgrades</h3><div class="tbl-wrap"><table><thead><tr><th>Upgrade</th><th>Level</th><th class="n">Costs</th><th class="n">Total</th></tr></thead><tbody>${ups}</tbody></table></div><p class="g" style="margin-top:6px;color:var(--dim)">All together: <span class="num">${total}</span> Embers. From 0.97.29 some tiles are unlocked by a win at a given Pact level: ${Object.entries(M.pactGate || {}).map(([k, v]) => esc((UPGRADES.find(u => u.id === k) || { name: k }).name) + ' ' + v).join(', ')}.</p></div>
        <div class="card"><h3>Classes and weapon variants (0.97.31, 0.97.64)</h3><p class="g">Three classes (${CLASS_IDS().map(c => esc(className(c)) + ' = ' + esc(WEAPON_NAMES[classWeapon(c)])).join(', ')}; working names, decision 014), each with a base and up to two variants. Variant II opens after a win with the class at Pact ≥ ${CONFIG.variants.unlock[2].pact}, then costs ${CONFIG.variants.unlock[2].price} Embers once; variant III: Pact ≥ ${CONFIG.variants.unlock[3].pact}, then ${CONFIG.variants.unlock[3].price} Embers. Free (the win alone opens them): ${(CONFIG.variants.free || []).map(id => esc(CONFIG.variants.names[id] || id)).join(', ')}. A variant has its own record; the first win puts a ✦ mark on its card. Numbers: <code>CONFIG.variants</code>, <code>CONFIG.classes</code>.</p><div class="tbl-wrap"><table><thead><tr><th>Class</th><th>Variant</th><th>Slot</th><th>Rule</th></tr></thead><tbody>${VARIANTS.map(v => `<tr><td>${esc(className(weaponClass(v.weapon)))} (${esc(WEAPON_NAMES[v.weapon])})</td><td>${esc(v.name)}${(CONFIG.variants.hidden || []).includes(v.id) ? ' <span class="g">(withdrawn, 0.97.54)</span>' : ''}</td><td class="n">${v.slot}</td><td>${esc(v.long)}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="card"><h3>Goals and the Weekly Descent (0.97.34–0.97.36)</h3><p class="g"><b>Goal grid</b>: Pact screen → Goals; rows weapon / variant, columns Any win, then Pact ${CONFIG.goals.steps.slice(1).join(' / ')}; the next goal also shows under the Descend button. <b>Weekly Descent</b>: ISO week in UTC, the weapon and one of ${CONFIG.week.pacts.length} Pact sets from the seed, no hub upgrades, variants, talents or Embers; rooms, doors, waves and offers from their own streams (ruleset ${CONFIG.week.ruleset}); records for the first and the best attempt.</p></div>
        <div class="card"><h3>The Forge and Shards (0.97.30)</h3><p class="g">Shards are a run-only currency (no Pact multiplier, lost at the end). Per room: ${CONFIG.forge.clear} + ${CONFIG.forge.perBiome} × biome number, elite room +${CONFIG.forge.elite}, boss +${CONFIG.forge.boss}; nothing in the last biome (there is no Forge after it, 0.97.40). The Forge (the anvil in every Threshold) shows ${CONFIG.forge.stock} wares (Wider Stock: +1), each can be bought once; the stock comes from its own seed and does not touch the run's rolls. From 0.97.40 it is rolled on the first opening, and a ware that no longer fits (augment gained elsewhere, boon swapped) is rerolled on every opening.</p><p class="g"><b>Embers (0.97.40)</b>: foes (not bosses) drop ×${CONFIG.run.killEmberMult} of their Embers (the fraction carries over to the next kills, no roll); Ember doors: ${CONFIG.run.embersBonusBase} + ${CONFIG.run.embersBonusPerChamber} × room number; under Horde the extra foes give nothing (×1 / (1 + wave budget)).</p><div class="tbl-wrap"><table><thead><tr><th>Ware</th><th>Effect</th><th class="n">Price</th><th class="n">Weight</th></tr></thead><tbody>${Object.entries(CONFIG.forge.wares).map(([k, w]) => `<tr><td>${esc(FORGE_WARES[k].name)}</td><td>${esc(k === 'temper' ? 'owned boon Common → Rare' : k === 'augment' ? 'augment for an owned boon (shown on the card)' : FORGE_WARES[k].desc({}))}</td><td class="n">${w.price}</td><td class="n">${w.w}</td></tr>`).join('')}</tbody></table></div></div>
      </div></section>`;
  }

  // ---- biomes ---------------------------------------------------------------------------------
  function roomDanger(id) {   // 0.97.94: what the room itself does
    const V = CONFIG.cinder.vents, S = CONFIG.court.shafts, F = CONFIG.crypt.flow, T = CONFIG.roots.thorns;
    if (id === 'crypt') return `<p><b>Sluices</b> in the back wall open one at a time while foes are in the room: ${fmtN(F.warn)} s of trickling water, then ${fmtN(F.flow)} s of current that shoves you and the foes down the room. It deals no damage; a dash crosses it.</p>`;
    if (id === 'roots') return `<p><b>Brambles</b> cover parts of the side walls. They cut you on touch (${fmtN(T.damage)} damage) and any foe that is thrown into them (${fmtN(T.foeDamage)}); foes that walk by themselves are not hurt.</p>`;
    if (id === 'cinder') return `<p><b>Steam nozzles</b> in the walls blow one at a time while foes are in the room: ${fmtN(V.warn)} s of warning along the lane, then a ${fmtN(V.blow)} s jet, ${fmtN(V.damage)} damage to you, ${fmtN(V.foeDamage)} to foes. Lead them into it.</p>`;
    if (id === 'court') return `<p><b>Sunshafts</b> drift over the floor, stop, kindle for ${fmtN(S.kindle)} s and flare: ${fmtN(S.damage)} damage to you, ${fmtN(S.foeDamage)} to foes standing in the light.</p>`;
    return '';
  }
  function goalCards() {   // 13g, 13i
    const Q = CONFIG.roomGoals, T = Q.totem, H = Q.hunt, K = CONFIG.risk;
    return `<h3 style="margin-top:22px">Room goals</h3><p class="lede">In every biome one of the elite rooms and one of the rooms ${T.chambers.join(', ')} ask for something else than clearing the waves.</p>
      <div class="cols"><div class="card"><h3>Summoning Totem</h3><p>It calls a small group every ${fmtN(T.every)} s until it is broken. Only blows struck from inside its circle (${fmtN(T.ring)} px) reach it. Foes called after the room's budget is spent give no Embers and no on-kill effects.</p></div>
      <div class="card"><h3>Marked commander</h3><p>An Elite Brute with ×${fmtN(H.hp)} HP that attacks less often. Foes inside its circle (${fmtN(H.ring)} px) deal ×${fmtN(H.dmg)} damage, move ×${fmtN(H.speed)}, recover twice as fast and take ×${fmtN(H.guard)} damage; their wind-ups stay the same. Reinforcements stop when it falls.</p></div></div>
      <h3 style="margin-top:22px">Risk doors</h3><p class="lede">Now and then one of the doors carries a red plate: the room behind it is harder in one way and pays more. Never on the first ${K.fromChamber - 1} rooms of a run, on an upgrade door or in front of a room with a goal.</p>
      <div class="tbl-wrap"><table><thead><tr><th>Risk</th><th>Effect</th></tr></thead><tbody>${K.kinds.map(id => `<tr><td><b>${esc(RISKS[id].name)}</b></td><td>${esc(RISKS[id].desc())}</td></tr>`).join('')}</tbody></table></div>
      <p>Rewards: ${K.rewards.map(r => esc(riskLabel(r))).join(' · ')}</p>`;
  }
  function sectionBiomes() {
    return `<section id="biomes"><h2>Biomes</h2><p class="lede">Room makeup. The weight is the chance of rolling a type when a wave is built (its cost in the budget matters too, so this is not an exact share of encounters).</p>
      <div class="cols">${CONFIG.biomes.map((b, i) => {
        const tot = Object.values(b.typeWeights).reduce((a, x) => a + x, 0), mx = Math.max(...Object.values(b.typeWeights));
        const rows = Object.entries(b.typeWeights).sort((x, y) => y[1] - x[1]).map(([t, w]) => {
          const nm = (FOE_VARIANTS[b.id] && FOE_VARIANTS[b.id][t] && FOE_VARIANTS[b.id][t].name) || ENEMY_DEFS[t].name;
          return `<tr><td><a href="#c-${t}">${esc(nm)}</a></td><td class="n">${fmtN(w)}</td><td><span class="bar" style="width:${Math.round(70 * w / mx)}px"></span> <span class="num" style="color:var(--dim)">${pctS(w / tot)}</span></td><td class="n">${(b.unlockChamber || {})[t] || 1}</td></tr>`;
        }).join('');
        const budget = Array.from({ length: b.chambers }, (_, k) => fmtN(+(b.budgetBase + b.budgetPerChamber * k).toFixed(1))).join(' / ');
        return `<div class="card"><h3>${esc(b.name)}</h3>
          <p style="margin-top:6px">${b.chambers} rooms, boss: <a href="#c-${b.boss}">${esc(b.bossName)}</a>. Foe HP ×${fmtN(b.enemyHpMult)}, damage ×${fmtN(b.enemyDmgMult)}.</p>
          <p>Wave budget per room: <span class="num">${budget}</span>. Elites in rooms ${b.eliteChambers.join(', ')}.</p>${roomDanger(b.id)}
          <div class="tbl-wrap"><table><thead><tr><th>Type</th><th class="n">Weight</th><th>Share of weights</th><th class="n">From room</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
      }).join('')}</div>${goalCards()}</section>`;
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
    $('#sb-hud').textContent = e ? `${foeName(e)}\nstate: ${e.state}  t=${e.t.toFixed(2)}s${e.def.boss ? `  phase ${e.phase}` : ''}\nscale ${S.zoom}×  speed ${S.speed}×${S.paused ? '  PAUSED' : ''}` : '';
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
    $('#frames').innerHTML = ''; $('#rec-msg').textContent = 'Recording…';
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
    if (rec.frames.length >= 16) { $('#rec-msg').textContent = `16 frames, one every ${(rec.every / 60).toFixed(2)} s of game time`; rec = null; }
  }
  function savePng(canvas, name) {
    const a = document.createElement('a'); a.download = name; a.href = canvas.toDataURL('image/png'); a.click();
  }
  function saveStrip() {
    const fr = [...$('#frames').children]; if (!fr.length) return;
    const w = fr[0].width, out = document.createElement('canvas'); out.width = w * fr.length; out.height = w;
    const g = out.getContext('2d'); fr.forEach((f, i) => g.drawImage(f, i * w, 0));
    savePng(out, `hollowdeep-${S.type}-frames.png`);
  }

  function openInspector(type) {
    S.type = type; S.force = ''; S.phase = 1;
    S.biome = HOME[type] || 0;
    S.mode = type === 'player' ? 'bot' : 'stand';
    S.zoom = ENEMY_DEFS[type] && ENEMY_DEFS[type].boss ? 1.5 : 2.5;
    const boss = ENEMY_DEFS[type] && ENEMY_DEFS[type].boss;
    const name = type === 'player' ? 'Wraith (player)' : ENEMY_DEFS[type].name;
    const el = document.createElement('div'); el.className = 'insp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Live preview: ' + name);
    el.innerHTML = `<div class="insp-box">
      <div class="stage"><canvas id="sb" tabindex="0" aria-label="Simulation"></canvas><div class="hud" id="sb-hud"></div></div>
      <div class="ctl">
        <div class="head-row" style="justify-content:space-between"><h3>${esc(name)}</h3><button class="btn" data-x="close" aria-label="Close">Close ✕</button></div>
        <div class="grp"><span>Zoom</span><div class="chips">${[1, 1.5, 2, 2.5, 3, 4].map(z => `<button class="chip" data-x="zoom" data-v="${z}" aria-pressed="${z === S.zoom}">${z}×</button>`).join('')}</div></div>
        <div class="grp"><span>Speed</span><div class="chips">${[1, 0.5, 0.25, 0.1].map(v => `<button class="chip" data-x="speed" data-v="${v}" aria-pressed="${v === S.speed}">${v}×</button>`).join('')}</div>
          <div class="chips"><button class="btn" data-x="pause">Pause (space)</button><button class="btn" data-x="step">Frame (.)</button></div></div>
        ${CRYPT_FOES.includes(type) ? `<div class="grp"><span>Biome (variant)</span><select data-x="biome">${CONFIG.biomes.map((b, i) => `<option value="${i}" ${i === S.biome ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>` : ''}
        ${boss ? `<div class="grp"><span>Phase</span><div class="chips">${[1, 2, 3].map(n => `<button class="chip" data-x="phase" data-v="${n}" aria-pressed="${n === 1}">F${n}</button>`).join('')}</div></div>
        <div class="grp"><span>Attack</span><select data-x="force"><option value="">Random (as in the game)</option>${BOSS_ATTACKS[type].map(a => { const t = WIKI_FOES[type].attacks.find(x => x.id === a); return `<option value="${a}">${esc(t ? t.name : a)} (F${t ? t.phases.join(',') : '?'})</option>`; }).join('')}</select>
          <div class="hint">A forced attack puts the player next to the boss if the attack needs it. An attack from outside the chosen phase switches the phase.</div></div>` : ''}
        <div class="grp"><span>${type === 'player' ? 'Player' : 'Player dummy'}</span><div class="chips"><button class="chip" data-x="mode" data-v="stand" aria-pressed="${S.mode === 'stand'}">Stands</button><button class="chip" data-x="mode" data-v="bot" aria-pressed="${S.mode === 'bot'}">Fights (bot)</button></div>
          <div class="hint">Click the stage to move the dummy. The player is immortal, and so is the ${type === 'player' ? 'target (Husk)' : 'creature'}.</div></div>
        <div class="grp"><span>Options</span><div class="chips"><button class="chip" data-x="hitbox" aria-pressed="${S.hitbox}">Hitboxes</button><button class="chip" data-x="follow" aria-pressed="${S.follow}">Camera follows target</button></div>
          <div class="chips"><button class="btn" data-x="restart">Restart</button><button class="btn" data-x="shot">Screenshot PNG</button></div></div>
        <div class="hint">Shortcuts: space pause, . frame, 1–4 zoom, Esc closes. At zoom above 2× the hit flash is slightly blurred (the game renders it at a lower resolution).</div>
      </div>
      <div class="strip"><button class="btn" data-x="rec">Record 16 frames</button>
        <select id="rec-every" aria-label="Frame interval"><option value="3">every 0.05 s</option><option value="6" selected>every 0.1 s</option><option value="12">every 0.2 s</option></select>
        <div class="frames" id="frames"></div><span class="msg" id="rec-msg">The frames show how smooth the attack animation is.</span><button class="btn" data-x="savestrip">Save PNG</button></div>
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
    $('#main').innerHTML = sectionFoes() + sectionBosses() + sectionScale() + sectionPoses() + sectionBoons() + sectionTalents() + sectionPlayer() + sectionBiomes() + sectionPact()
      + `<p class="lede" style="margin-top:40px">The Codex is built together with the game (tools/build.py) from the same code, so it shows exactly version ${VERSION}. Nothing here is written to the save or the run log.</p>`;
    drawThumbs(); drawLineup(); drawPoseSheet(); drawIcons(); drawPactIcons(); drawTalentIcons();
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
    const talBlank = [...document.querySelectorAll('canvas[data-talent]')].filter(c => !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v)).map(c => c.dataset.talent);
    return { missing, noText, entries: document.querySelectorAll('article.entry').length, boons: document.querySelectorAll('article.boon').length,
      talents: document.querySelectorAll('article.talent').length, allTalents: Object.values(TALENT_TREES).flat(2).length, talBlank };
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
