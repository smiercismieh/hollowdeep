// =====================================================================================
// §18b THE LAB (0.97.26) — testing tools that run on Maciej's own PC. Open the game with ?lab=1.
//  - Bench: the autopilot (god mode) plays fixed scenes (CONFIG.lab.bench) with real rendering; the frame
//    times land in the lab log (same format as the run log, so tools/logsum.py --perf reads its export).
//  - Play from a stage: start at a biome's Threshold or at its boss, with a generated build (real offers,
//    the pick model of tools/offersim.js) or the build one of your logged runs had at that point.
// A Lab run never touches the save (Embers, stats, Pact records) or the playtest log: bankRun returns early
// and RunLog files it under CONFIG.lab.logKey. Without ?lab=1 nothing here runs and G.lab stays null.
// =====================================================================================
const LAB_ON = URLP.get('lab') === '1' && !WIKI_MODE;
const LAB_STAGES = [
  { b: 1, at: 'start' }, { b: 2, at: 'start' }, { b: 3, at: 'start' },
  { b: 0, at: 'boss' }, { b: 1, at: 'boss' }, { b: 2, at: 'boss' }, { b: 3, at: 'boss' },
];
const labStageName = s => s.at === 'boss' ? CONFIG.biomes[s.b].bossName : 'Start of ' + CONFIG.biomes[s.b].name;
const Lab = {
  ui: { stage: 6, src: 'gen', run: 0, hp: 0, tint: 0, variant: 0, varFor: '', clearArm: -1 },   // the Lab screen's choices (this page only); 0.97.35: variant 0 = base, 1 = the weapon's variant
  bench: null,       // the bench in progress: { kind: 'quick' | 'full' | 'tint', list (scenes), i, results, started, env }
  lastBench: null,   // the last one finished (or stopped) on this page
};

// --- starting a Lab run --------------------------------------------------------------------------
// opts: { mode: 'bench' | 'play', stage: { b, at: 'start' | 'boss' | chamber }, weapon, seed, hp (fraction),
//         pact (ranks; undefined = the Pact screen's), upgrades (undefined = the save's), build (fixed list) | run (logged run) }
function labStart(opts) {
  Sfx.init();
  G.hubConfirm = false; G.pactOpen = false; G.labOpen = false; G.settingsOpen = false;
  G.lab = { mode: opts.mode, opts, info: { mode: opts.mode, stage: labStageName(opts.stage), hp: opts.hp } };
  if (opts.scene) Object.assign(G.lab.info, { scene: opts.scene, bench: Lab.bench && Lab.bench.started, quick: Lab.bench && Lab.bench.kind === 'quick' ? 1 : 0, kind: Lab.bench ? Lab.bench.kind : '' });
  if (opts.tint) G.lab.info.tint = opts.tint;   // 0.97.28: tint mode override (Tint A/B, or the Lab screen's choice)
  if (opts.variant) G.lab.info.variant = opts.variant;   // 0.97.35: a weapon variant
  if (opts.classStats) G.lab.info.classStats = 1;   // 0.97.69: the class stats proposal (decision 014)
  G.lab.info.src = opts.build ? 'fixed' : opts.run ? `run ${opts.run.date}` : 'generated';
  if (opts.mode === 'bench') { G.god = true; G.bot = true; G.lab.botSet = true; Bot.rng = new RNG(99); Bot.strafe = 1; Bot.strafeT = 0; }
  const keepU = Save.data.upgrades;
  if (opts.upgrades) Save.data.upgrades = opts.upgrades;   // only while newRun reads them (applyMeta); never written
  try { newRun(opts.seed); } finally { Save.data.upgrades = keepU; }
  G.state = 'play'; acc = 0;
  Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9; Input.lmb = false;
  const first = RunLog.cur && RunLog.cur.rooms[0], muted = Sfx.muted;
  Sfx.muted = true;
  if (opts.build) labGiveBuild(opts.build);
  else if (opts.run) labReplayBuild(opts.run, opts.stage);
  else labGenBuild(opts.stage);
  Sfx.muted = muted;
  if (RunLog.cur) {   // the build's picks are set-up, not play: kept apart from the run's own picks
    RunLog.cur.lab.picks = RunLog.cur.picks.splice(0).map(p => p.took >= 0 ? p.offered[p.took] : 'skip');
    RunLog.cur.lab.build = G.boons.map(boonLogId);
  }
  const p = G.player;
  p.hp = p.hpLag = Math.max(1, Math.round(p.maxHp * (opts.hp || 1)));
  labJump(opts.stage);
  if (RunLog.cur && first) { const i = RunLog.cur.rooms.indexOf(first); if (i >= 0) RunLog.cur.rooms.splice(i, 1); RunLog.checkpoint(); }   // the first chamber newRun opened was never played
  G.toasts.length = 0; G.particles.length = 0; G.texts.length = 0;
}
function labRestart() {
  const L = G.lab;
  if (L.mode === 'coop') { coopStart(L.opts.coop); return; }   // HD-099
  if (L.mode === 'bench' && Lab.bench) labBenchScene();
  else labStart(Object.assign({}, L.opts, { seed: L.opts.mode === 'bench' ? L.opts.seed : undefined }));
}
// back in the hub or the title (run over, abandoned, bench finished or stopped)
function labLeave() {
  if (!G.lab) return;
  if (G.lab.botSet) { G.bot = false; G.god = false; }
  if (Lab.bench) { Lab.bench.stopped = true; Lab.lastBench = Lab.bench; Lab.bench = null; }
  G.coop = null; G.lab = null; G.labOpen = LAB_ON;
}

// Moves the fresh run to the stage. Bosses passed on the way count as slain (time null).
function labJump(s) {
  const Bs = CONFIG.biomes, before = b => Bs.slice(0, b).reduce((n, B) => n + B.chambers, 0);
  G.bossTimes = Array(s.b).fill(null); G.bossesSlain = s.b;
  if (s.at === 'boss') {
    G.biome = s.b; G.biomeCleared = Bs[s.b].chambers; G.combatCleared = before(s.b + 1);
    initAmbient(); enterRoom({ kind: 'boss' });
  } else if (s.at === 'start') {   // the Threshold that opens biome b (enterRoom moves G.biome on)
    G.biome = s.b - 1; G.biomeCleared = Bs[s.b - 1].chambers; G.combatCleared = before(s.b);
    enterRoom({ kind: 'interlude' });
  } else {   // a combat chamber (bench scenes)
    G.biome = s.b; G.biomeCleared = s.at - 1; G.combatCleared = before(s.b) + s.at - 1;
    initAmbient(); enterRoom({ kind: 'combat', reward: 'boon' });
  }
}

// --- builds ----------------------------------------------------------------------------------
function labGiveBuild(list) {   // a fixed list [id, rarity, augments] (bench scenes)
  for (const [id, rar, augs] of list) {
    if (!BOON_BY_ID[id] || G.boons.some(b => b.id === id)) continue;
    const b = { id, rarity: rar, mult: CONFIG.boons.rarities[rar].mult };
    const a = (augs || []).filter(x => AUG_BY_ID[x] && AUG_BY_ID[x].boon === id); if (a.length) b.augs = a;
    G.boons.push(b);
  }
  recalcStats();
}
// Generated: the real offers at each depth the stage passed, picked with the model of tools/offersim.js
// (log-odds per card kind, fitted to Maciej's picks). No rerolls or skips; fountains and heals are not simulated.
function labGenBuild(s) {
  const L = CONFIG.lab.gen, Bs = CONFIG.biomes, full = s.at === 'boss' ? s.b + 1 : s.b;   // biomes whose chambers lie before the stage
  let depth = 0;
  for (let b = 0; b < full; b++) {
    for (let k = 0; k < Bs[b].chambers; k++) {
      depth++;
      if (G.rng.chance(L.offerChance)) labOffer(depth);
      if (G.rng.chance(L.maxHpChance)) { G.bonusMaxHp = (G.bonusMaxHp || 0) + CONFIG.run.maxHpGain; recalcStats(); }
    }
    if (b + 1 < full) labOffer(depth);   // the Threshold after biome b (a 'start' stage plays its own Threshold)
  }
  G.combatCleared = 0;
}
function labOffer(depth) {
  G.combatCleared = depth;
  openBoonPick(null);
  const o = G.boonOffer; if (!o) { G.state = 'play'; return; }
  const B = CONFIG.boons, W = CONFIG.lab.gen.model;
  const kind = c => c.aug ? 'aug' : c.rarity === 3 ? 'combo' : c.replaces ? 'swap' : c.upgrade !== undefined ? 'up' : B.slots.includes(BOON_BY_ID[c.id].slot) ? 'newS' : 'newP';
  const w = o.cards.map(c => { const k = kind(c); return Math.exp(W[k] + (k === 'newP' || k === 'newS' || k === 'swap' ? W.rar * c.rarity : 0)); });
  let r = G.rng.next() * w.reduce((a, b) => a + b, 0), i = 0;
  while (i < w.length - 1 && (r -= w[i]) > 0) i++;
  pickBoon(i);
}
// From a logged run: its picks before the stage's room, replayed (and its max-HP doors). The log keeps only
// how many augments a swap carried, so the new boon's first augments stand in for them.
function labStageRoom(r, s) { return r.rooms.findIndex(x => x && x.b === s.b && (s.at === 'boss' ? x.kind === 'boss' : x.kind === 'interlude')); }
function labRunsFor(s, weapon) {
  return RunLog.load().filter(r => r && !r.bot && !r.lab && r.log >= 2 && r.weapon === weapon && Array.isArray(r.picks) && Array.isArray(r.rooms) && labStageRoom(r, s) >= 0).reverse();   // newest first
}
const labCache = { key: '', runs: [] };   // the screen asks every frame; the log is parsed only when it or the choice changes
function labRunsCached(s, weapon) {
  const key = `${s.b}:${s.at}:${weapon}:${RunLog.count()}`;
  if (labCache.key !== key) { labCache.key = key; labCache.runs = labRunsFor(s, weapon); }
  return labCache.runs;
}
const LAB_PICK = /^\*?([a-z_]+)(?:\/([a-z_]+))?:([CREXA])(\+)?(?:>([a-z_]+)(?:\^(\d+))?)?$/;
function labReplayBuild(r, s) {
  const end = labStageRoom(r, s), RR = CONFIG.boons.rarities, own = id => G.boons.find(b => b.id === id);
  for (const pk of r.picks) {
    if (!(pk.room < end) || !(pk.took >= 0) || !Array.isArray(pk.offered)) continue;
    const m = LAB_PICK.exec(pk.offered[pk.took] || ''); if (!m) continue;
    const [, id, aug, rc, up, rep, carry] = m;
    if (!BOON_BY_ID[id]) continue;   // a boon this build no longer has
    if (aug) { const o = own(id); if (o && AUG_BY_ID[aug] && !(o.augs || []).includes(aug)) o.augs = (o.augs || []).concat(aug); continue; }
    const rar = 'CREX'.indexOf(rc), mult = RR[rar].mult;
    if (up) { const o = own(id); if (o) { o.rarity = rar; o.mult = mult; } continue; }
    let augs = [];
    if (rep) { const o = own(rep); if (o) G.boons.splice(G.boons.indexOf(o), 1); if (carry) augs = AUGMENTS.filter(a => a.boon === id).slice(0, +carry).map(a => a.id); }
    if (own(id)) continue;
    G.boons.push(augs.length ? { id, rarity: rar, mult, augs } : { id, rarity: rar, mult });
  }
  for (let i = 0; i < end; i++) { const x = r.rooms[i]; if (x && x.kind === 'combat' && x.reward === 'maxhp' && x.clearT !== undefined) G.bonusMaxHp = (G.bonusMaxHp || 0) + CONFIG.run.maxHpGain; }
  recalcStats();
}

// --- the bench -------------------------------------------------------------------------------
// kind 'quick' / 'full': every scene of CONFIG.lab.bench; 'tint' (0.97.28, #83): the scenes of CONFIG.lab.tintTest once per tint mode
const TINT_LABEL = { exact: 'exact', cached: '60 Hz', half: 'half res', cachedHalf: '60 Hz + half' };
function labBench(kind) {
  const list = kind === 'tint'
    ? CONFIG.lab.tintTest.flatMap(id => TINT_MODES.map(m => Object.assign({}, CONFIG.lab.bench.find(s => s.id === id), { tint: m })))
    : CONFIG.lab.bench.slice();
  Lab.bench = { kind, list, i: 0, results: [], started: new Date().toISOString(), env: null };
  labBenchScene();
}
const labSceneName = (sc, tint) => tint ? (sc.short || sc.name) + ' · ' + (TINT_LABEL[tint] || tint) : sc.name;
function labBenchScene() {
  const B = Lab.bench, sc = B.list[B.i];
  labStart({ mode: 'bench', scene: sc.id, stage: { b: sc.b, at: sc.at }, weapon: sc.weapon, seed: sc.seed, pact: sc.pact || {}, upgrades: {},
    build: CONFIG.lab.builds[sc.build], hp: 1, limit: sc.t * (B.kind === 'quick' ? CONFIG.lab.benchQuick : 1), tint: sc.tint, variant: sc.variant });
}
// from tick(): a scene ends when its room is won (boss down 1.5 s ago, chamber cleared) or its time is up
function labTick() {
  const L = G.lab, B = Lab.bench;
  if (!L || L.mode !== 'bench' || !B || G.state !== 'play') return;
  const room = G.room, won = room.kind === 'boss' ? G.bossDefeatT >= 1.5 : room.phase === 'reward' || room.phase === 'open';
  if (!won && room.t < L.opts.limit) return;
  const sc = B.list[B.i];
  G.banked = true; RunLog.end('bench');
  const run = RunLog.load(CONFIG.lab.logKey).pop(), rm = run && run.rooms[run.rooms.length - 1];
  B.results.push({ id: sc.id, name: labSceneName(sc, sc.tint), perf: (rm && rm.perf) || null, dur: rm ? rm.dur : 0 });
  if (!B.env && run) B.env = run.env;
  if (++B.i < B.list.length) { labBenchScene(); return; }
  B.done = true; Lab.lastBench = B; Lab.bench = null;
  goHub();
}
// the table: the last bench of this page, else the newest one in the lab log
const labTableCache = { n: -1, t: null };
function labBenchTable() {
  if (Lab.lastBench) return Lab.lastBench;
  const n = RunLog.countLab(); if (labTableCache.n === n) return labTableCache.t;
  labTableCache.n = n; return (labTableCache.t = labBenchTableFromLog());
}
function labBenchTableFromLog() {
  const runs = RunLog.load(CONFIG.lab.logKey), last = runs.filter(r => r.lab && r.lab.mode === 'bench' && r.lab.bench && r.result === 'bench').pop();
  if (!last) return null;
  const set = runs.filter(r => r.lab && r.lab.bench === last.lab.bench && r.result === 'bench');
  return { started: last.lab.bench, kind: last.lab.kind || (last.lab.quick ? 'quick' : 'full'), env: set[0].env, fromLog: true,
    results: set.map(r => { const sc = CONFIG.lab.bench.find(x => x.id === r.lab.scene), rm = r.rooms[r.rooms.length - 1]; return { id: r.lab.scene, name: sc ? labSceneName(sc, r.lab.tint) : r.lab.scene, perf: (rm && rm.perf) || null, dur: rm ? rm.dur : 0 }; }) };
}

// --- the Lab screen (modal over the hub) ------------------------------------------------------
function labChip(x, y, w, h, label, on, onClick) {
  const over = Input.mouseX >= x && Input.mouseX <= x + w && Input.mouseY >= y && Input.mouseY <= y + h;
  UI.buttons.push({ x, y, w, h, onClick: () => { onClick(); Sfx.play('ui'); } });
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fillStyle = on ? 'rgba(95,243,255,0.18)' : over ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)'; ctx.fill();
  ctx.lineWidth = on ? 1.8 : 1; ctx.strokeStyle = on ? COLORS.cyan : `rgba(150,140,220,${over ? 0.7 : 0.35})`; ctx.stroke();
  fitText(label, x + w / 2, y + h / 2 + 1, w - 12, 13, on ? '#ffffff' : COLORS.ui, 'center', on ? '800' : '600');
}
const labDate = iso => { const d = new Date(iso); return isNaN(d) ? '?' : `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const LAB_UI = { x: 60, y: 80, w: 1160, h: 560, lx: 90, lw: 520, rx: 660, rw: 530 };
function drawLabScreen() {
  const U = LAB_UI, S = Lab.ui;
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.8)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, U.x, U.y, U.w, U.h, 16); ctx.fillStyle = 'rgba(10,16,24,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(95,243,255,0.5)'; ctx.stroke();
  titleText('THE LAB', U.x + 30, U.y + 44, 30, '#d8fbff', 'left');
  text('Testing tools. Lab runs bank nothing, set no records and stay out of the playtest log (they have a log of their own).', U.x + 30, U.y + 72, 13, COLORS.uiDim, 'left', '500');
  // left: the bench
  let y = 186;
  text('PERFORMANCE BENCH', U.lx, y, 11, COLORS.cyan, 'left', '800');
  ctx.font = `500 12px ${FONT_UI}`;
  const intro = `The autopilot plays ${CONFIG.lab.bench.length} fixed scenes in god mode while this computer records every frame. Same scenes every time, so results compare across builds and settings. Before you start: Settings > Frame cap Off, other tabs closed, hands off. Esc stops.`;
  for (const ln of wrapLines(intro, U.lw)) { y += 17; text(ln, U.lx, y, 12, COLORS.ui, 'left', '500'); }
  const tFull = CONFIG.lab.bench.reduce((n, s) => n + s.t, 0) + CONFIG.lab.bench.length * 6;
  const tTint = CONFIG.lab.tintTest.reduce((n, id) => n + CONFIG.lab.bench.find(s => s.id === id).t + 6, 0) * TINT_MODES.length;
  const bw3 = (U.lw - 20) / 3;
  UI.button('labQuick', U.lx, y + 18, bw3, 44, `Quick ≤${Math.round(tFull * CONFIG.lab.benchQuick / 60)} min`, () => labBench('quick'));
  UI.button('labFull', U.lx + bw3 + 10, y + 18, bw3, 44, `Full ≤${Math.round(tFull / 60)} min`, () => labBench('full'), true);
  UI.button('labTint', U.lx + 2 * (bw3 + 10), y + 18, bw3, 44, `Tint A/B ≤${Math.round(tTint / 60)} min`, () => labBench('tint'));   // 0.97.28 (#83)
  drawLabTable(U.lx, y + 90, U.lw);
  // right: play from a stage
  const rx = U.rx, bx = rx + 92, bw = U.x + U.w - 30 - bx;
  y = 186;
  text('PLAY FROM A STAGE', rx, y, 11, COLORS.cyan, 'left', '800');
  text('Start of', rx, y + 37, 12, COLORS.uiDim, 'left', '700');
  LAB_STAGES.slice(0, 3).forEach((s, i) => labChip(bx + i * (bw + 8) / 3, y + 20, (bw + 8) / 3 - 8, 32, CONFIG.biomes[s.b].short, S.stage === i, () => { S.stage = i; S.run = 0; }));
  text('Boss', rx, y + 79, 12, COLORS.uiDim, 'left', '700');
  LAB_STAGES.slice(3).forEach((s, i) => labChip(bx + i * (bw + 8) / 4, y + 62, (bw + 8) / 4 - 8, 32, CONFIG.biomes[s.b].bossName.replace(/^The /, ''), S.stage === i + 3, () => { S.stage = i + 3; S.run = 0; }));
  const st = LAB_STAGES[S.stage], weapon = Save.data.weapon, runs = labRunsCached(st, weapon);
  if (S.run >= runs.length) S.run = 0;
  text('Build', rx, y + 121, 12, COLORS.uiDim, 'left', '700');
  labChip(bx, y + 104, bw / 2 - 4, 32, 'Generated', S.src === 'gen', () => { S.src = 'gen'; });
  labChip(bx + bw / 2 + 4, y + 104, bw / 2 - 4, 32, `From a logged run (${runs.length})`, S.src === 'run', () => { S.src = 'run'; });
  let line = '';
  if (S.src === 'gen') line = 'Real offers for each depth, picked the way your logs pick. A new build every start.';
  else if (runs.length) {
    const r = runs[S.run], room = r.rooms[labStageRoom(r, st)], pct = room && room.maxHp ? Math.round(100 * room.hpIn / room.maxHp) : 0;
    line = `${labDate(r.date)} · v${r.v} · ${r.result} · Pact ${(r.pact && r.pact.lv) || 0} · arrived at ${pct}% HP`;
    if (runs.length > 1) {
      labChip(bx, y + 144, 30, 26, '‹', false, () => { S.run = (S.run + runs.length - 1) % runs.length; });
      labChip(bx + bw - 30, y + 144, 30, 26, '›', false, () => { S.run = (S.run + 1) % runs.length; });
    }
  } else line = `No logged ${WEAPON_NAMES[weapon] || weapon} run reached this stage.`;
  fitText(line, bx + bw / 2, y + 158, S.src === 'run' && runs.length > 1 ? bw - 76 : bw, 12, COLORS.ui, 'center', '600');
  text('HP', rx, y + 201, 12, COLORS.uiDim, 'left', '700');
  CONFIG.lab.hp.forEach((h, i) => labChip(bx + i * (bw + 8) / 3, y + 184, (bw + 8) / 3 - 8, 32, `${Math.round(h * 100)}% on arrival`, S.hp === i, () => { S.hp = i; }));
  const LVS = variantsOf(weapon);   // 0.97.35: try a weapon variant in a Lab stage, locked or not (night decision 002); 0.97.64: every variant of the class
  if (S.src === 'run' && runs.length) {   // 0.97.57 (#111): a build from a run starts with that run's variant (the toggle can still change it)
    const r = runs[S.run];
    if (S.varFor !== r.date) { S.varFor = r.date; S.variant = Math.max(0, LVS.findIndex(v => v.id === r.variant) + 1); }
  } else S.varFor = '';
  if (!(S.variant <= LVS.length)) S.variant = 0;
  if (LVS.length) {
    text('Variant', rx, y + 238, 12, COLORS.uiDim, 'left', '700');
    const n = LVS.length + 1, cw = (bw + 8) / n - 8;
    labChip(bx, y + 224, cw, 28, 'Base', !S.variant, () => { S.variant = 0; });
    LVS.forEach((V, i) => labChip(bx + (i + 1) * (cw + 8), y + 224, cw, 28, V.name, S.variant === i + 1, () => { S.variant = i + 1; }));
  }
  const lv = pactLevel();
  fitText(`Weapon: ${WEAPON_NAMES[weapon] || weapon} (pick it in the hub)  ·  Upgrades: ${S.src === 'run' ? 'as in that run' : 'yours now'}`, rx, y + 266, U.x + U.w - 30 - rx, 12, COLORS.ui, 'left', '600');
  fitText(lv ? `Pact ${lv} (from the Pact screen): ${pactSummaryLine(Pact.data.ranks)}` : 'Pact 0 (set ranks on the Pact screen; they apply here even while it is locked)', rx, y + 284, U.x + U.w - 30 - rx, 12, lv ? '#ffb8ad' : COLORS.uiDim, 'left', '600');
  const can = S.src === 'gen' || runs.length;
  const csw = Math.round(bw * 0.38);   // 0.97.69 (decision 014): class stats, a proposal to try in the Lab only (never in a normal run while CONFIG.classes.stats.on is false)
  labChip(bx + bw - csw, y + 298, csw, 40, `Class stats: ${S.cstats ? 'on' : 'off'}`, !!S.cstats, () => { S.cstats = !S.cstats; });
  UI.button('labStart', bx, y + 298, bw - csw - 8, 40, can ? 'Start' : 'No run to rebuild', () => {
    if (!can) return;
    const r = S.src === 'run' ? runs[S.run] : null;
    labStart({ mode: 'play', stage: st, weapon, hp: CONFIG.lab.hp[S.hp], run: r, upgrades: r && r.upgrades && typeof r.upgrades === 'object' ? Object.assign({}, r.upgrades) : undefined, tint: S.tint ? TINT_MODES[S.tint] : undefined, variant: S.variant && LVS[S.variant - 1] ? LVS[S.variant - 1].id : undefined, classStats: !!S.cstats || undefined });
  }, can);
  text('Tint', rx, y + 363, 12, COLORS.uiDim, 'left', '700');   // 0.97.28: frost / burn tint mode for Lab stages (to judge the look of each)
  TINT_MODES.forEach((m, i) => labChip(bx + i * (bw + 8) / 4, y + 346, (bw + 8) / 4 - 8, 30, TINT_LABEL[m], S.tint === i, () => { S.tint = i; }));
  // bottom row
  const nLab = RunLog.countLab(), by = U.y + U.h - 62;
  UI.button('labExport', U.lx, by, 230, 40, `Export lab log (${nLab})`, () => RunLog.export(CONFIG.lab.logKey));
  const armed = S.clearArm > 0 && AT - S.clearArm < 3;
  UI.button('labClear', U.lx + 244, by, 180, 40, armed ? 'Sure? Click again' : 'Clear lab log', () => {
    if (!armed) { S.clearArm = AT; return; }
    S.clearArm = -1; RunLog.store([], CONFIG.lab.logKey); Lab.lastBench = null; labTableCache.n = -1; toast('Lab log cleared');
  });
  UI.button('labClose', U.x + U.w - 30 - 160, by, 160, 40, 'Close', () => { G.labOpen = false; }, true);
}
function drawLabTable(x, y, w) {
  const T = labBenchTable();
  if (!T) { text('No bench result yet.', x, y + 14, 12, COLORS.uiDim, 'left', '600'); return; }
  const env = T.env || {}, gpu = String(env.gpu || '').replace(/^ANGLE \(|\)$/g, '').replace(/Direct3D.*$/, '').trim();
  text(`${T.kind === 'tint' ? 'TINT A/B' : T.kind === 'quick' ? 'QUICK BENCH' : 'FULL BENCH'} · ${labDate(T.started)}${T.stopped ? ' · stopped' : ''}`, x, y, 11, COLORS.cyan, 'left', '800');
  fitText(`${env.hz ? env.hz + ' Hz' : '? Hz'} · cap ${env.cap ? env.cap : 'off'} · ${gpu || 'GPU unknown'}`, x + w, y, w * 0.55, 11, COLORS.uiDim, 'right', '600');
  const cols = [['Scene', 0, 'left'], ['FPS', 186, 'right'], ['p95', 230, 'right'], ['p99', 274, 'right'], ['max', 318, 'right'], ['>25', 362, 'right'], ['>50', 406, 'right'], ['JS95', 458, 'right'], ['tint', 512, 'right']];
  const yy = y + 24;
  for (const [h, cx, al] of cols) text(h, x + cx, yy, 11, COLORS.uiDim, al, '700');
  T.results.forEach((r, i) => {
    const ry = yy + 22 + i * 21, f = r.perf || {};
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(x - 6, ry - 11, w + 12, 21); }
    fitText(r.name, x, ry, 136, 12, COLORS.ui, 'left', '600');
    if (!r.perf || !f.n) { text('too short', x + 446, ry, 12, COLORS.uiDim, 'right', '600'); return; }
    const bad = (v, warn, worse) => v >= worse ? '#ff8a8a' : v >= warn ? '#ffd27a' : '#ffffff';
    const vals = [[f.fps, '#ffffff'], [f.p95, bad(f.p95, 17, 25)], [f.p99, bad(f.p99, 25, 40)], [f.max, bad(f.max, 40, 70)], [f.slow, bad(f.slow, 1, 10)], [f.stall, bad(f.stall, 1, 3)], [f.cpu95, bad(f.cpu95, 8, 14)], [f.tintMax || 0, '#ffffff']];
    vals.forEach(([v, c], k) => text(String(v), x + cols[k + 1][1], ry, 12, c, 'right', '700'));
  });
  const y2 = yy + 22 + T.results.length * 21 + 6;
  if (T.results.length > 7) return;   // no room for the legend under 8 rows
  ctx.font = `500 11px ${FONT_UI}`;
  wrapLines('ms per frame (p95 = 95% of frames were faster). >25 / >50 = frames longer than 25 / 50 ms. JS95 = our own code per frame; a long frame with short JS is the GPU or the browser. tint = most tinted bodies (frost, fire, hit flash) in one frame.', w).forEach((ln, i) => text(ln, x, y2 + i * 14, 11, COLORS.uiDim, 'left', '500'));
}

// in a Lab run: a pill on the top wall (left of the Embers) so nobody mistakes it for a real run
function drawLabHud() {
  const L = G.lab; if (!L) return;
  if (L.mode === 'coop') return;   // HD-099: the partner on screen says it
  let label = 'LAB', x = 930, y = 14, w = 110;   // a Lab stage: a short pill between the boss bar (360-920) and the Embers
  if (L.mode === 'bench' && Lab.bench) {   // the bench: nobody plays, so its line may sit on the floor
    const sc = Lab.bench.list[Lab.bench.i];
    label = `LAB BENCH ${Lab.bench.i + 1}/${Lab.bench.list.length} · ${labSceneName(sc, sc.tint)} · ${Math.max(0, Math.ceil(L.opts.limit - G.room.t))} s · Esc stops`;
    w = measureW(label, 11, '800') + 20; x = 640 - w / 2; y = 626;   // the floor's bottom edge, clear of toasts and banners
  }
  roundRectPath(ctx, x, y, w, 20, 10); ctx.fillStyle = 'rgba(8,30,38,0.85)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(95,243,255,0.6)'; ctx.stroke();
  fitText(label, x + w / 2, y + 11, w - 14, 11, '#cdfaff', 'center', '800');
}
