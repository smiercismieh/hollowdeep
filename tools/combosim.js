// Hollowdeep combo DPS harness (night 2026-11-01, known issues #15 #19 #52 #63): fixed scenes, fixed seeds, fixed builds, the bot in god mode.
// Read only: it starts Lab runs (G.lab: no save, no Pact record, no playtest log) of dist/hollowdeep.html with a fixed boon list and measures
// what the player deals. Offense only: god mode keeps the run going, so damage taken is not a result here (see --defence).
//
//   node tools/combosim.js [--weapons blade,bow,staff] [--seeds 2701,2711] [--jobs 2] [--out FILE] [--only NAME,NAME] [--defence]
//
// Scenes (CONFIG.lab stages): crowd = Cinderworks chamber 5 at Horde 3 (until the room is won, max 90 s): clear time and damage dealt per second;
// warden = the Warden (biome 1 boss, no armour) and kiln = the Kiln Colossus (biome 2 boss: valves / armour, Sunder matters), 40 s from the first hit: damage per second on the boss.
// Builds: none, one per boon (Rare, both augments), and the combos in COMBOS (Rare, the augments listed). Slots are respected (one Attack / Special / Dash).
// Synergy = (combo gain over none) / (sum of its parts' single gains over none), per weapon x scene, means over seeds; > 1 = the parts multiply.
// --defence: the crowd scene with the m20 persona, god off, full HP; damage taken per room and deaths for the defensive builds (DEF_BUILDS).
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; }, flag = k => A.includes(k);
const FILE = 'file://' + path.join(ROOT, 'dist', 'hollowdeep.html') + '?lab=1';
const WEAPONS = arg('--weapons', 'blade,bow,staff').split(','), SEEDS = arg('--seeds', '2701,2711').split(',').map(Number), JOBS = +arg('--jobs', 2), OUT = arg('--out');
const R = 1;   // rarity Rare
const SINGLE = {
  searing_edge: ['lingering_heat', 'wildfire'], blazing_wake: ['long_embers', 'broad_trail'], cinder_burst: ['smoulder', 'firebrand'], kindled_spirit: ['stoke', 'fan_flames'],
  frostbite: ['lingering_frost', 'rime_shards'], glacial_step: ['cold_front', 'shatterstep'], brittle: ['permafrost', 'fracture'], hoarfrost: ['cold_snap', 'glacial_edge'],
  static_strike: ['forked_bolt', 'surge'], overcharge: ['discharge', 'feedback'], dash_strike: ['static_trail', 'wide_arc'], live_wire: ['high_voltage', 'spark_gap'],
  gale_force: ['crosswind', 'rhythm'], heavy_hand: ['sunder', 'shockwave'], reaping: ['execution', 'grim_harvest'], soul_drain: ['wraithwalk', 'hollow_mark'],
  fleet_foot: ['tailwind', 'windrunner'], updraft: ['cyclone', 'tailspin'],
};
const COMBO = 3;   // rarity index of a combo boon in labGiveBuild
// combos: [name, [[boon, rarity, augments], ...]]; every part boon also has a single row (its augments as in SINGLE unless listed)
const C = (id, augs) => [id, R, augs || SINGLE[id] || []];
const COMBOS = [
  ['volt: Spark Gap + Forked Bolt + Surge', [C('static_strike'), C('live_wire')]],
  ['volt + Arc Furnace (+ Cinder Burst)', [C('static_strike'), C('live_wire'), C('cinder_burst'), ['arc_furnace', COMBO, []]]],
  ['fire 2: Searing Edge + Blazing Wake (#15)', [C('searing_edge'), C('blazing_wake')]],
  ['fire 3: + Cinder Burst', [C('searing_edge'), C('blazing_wake'), C('cinder_burst')]],
  ['fire 4: + Kindled Spirit (stoke, fan)', [C('searing_edge'), C('blazing_wake'), C('cinder_burst'), C('kindled_spirit')]],
  ['fire 4 + Funeral Pyre', [C('searing_edge'), C('blazing_wake'), C('cinder_burst'), C('kindled_spirit'), ['funeral_pyre', COMBO, []]]],
  ['Heavy Hand (Sunder) + Live Wire', [C('heavy_hand'), C('live_wire')]],
  ['frost crit: Frostbite + Brittle (Fracture) + Live Wire + Superconductor', [C('frostbite'), C('brittle'), C('live_wire'), ['superconductor', COMBO, []]]],
  ['slow stack: Frostbite + Brittle + Hoarfrost (Glacial Edge)', [C('frostbite'), C('brittle'), C('hoarfrost')]],
  ['Thermal Shock: Searing Edge + Glacial Step + Hoarfrost + Brittle', [C('searing_edge'), C('glacial_step'), C('hoarfrost'), C('brittle'), ['thermal_shock', COMBO, []]]],
  ['Hollow Mark + Heavy Hand + Live Wire', [C('soul_drain'), C('heavy_hand'), C('live_wire')]],
  ['Slipstream: Dash Strike + Updraft + Static Strike', [C('dash_strike'), C('updraft'), C('static_strike'), ['slipstream', COMBO, []]]],
  ['Bloodrush: Gale Force + Fleet Foot + Heavy-free', [C('gale_force'), C('fleet_foot'), ['bloodletting', R, ['feast', 'leech']], ['bloodrush', COMBO, []]]],
  ['speed: Gale Force (Rhythm) + Updraft (Tailspin) + Fleet Foot', [C('gale_force'), C('updraft'), C('fleet_foot')]],
  ['special spam: Overcharge + Static Strike (Surge)', [C('overcharge'), C('static_strike')]],
  ['Reaping (Execution, Grim Harvest) + Heavy Hand', [C('reaping'), C('heavy_hand')]],
  ['crit max: Live Wire + Brittle (Fracture) + Frostbite + Hoarfrost', [C('live_wire'), C('brittle'), C('frostbite'), C('hoarfrost')]],
];
const DEF_BUILDS = [
  ['none', []], ['Ice Ward (Glacier Skin, Chill Aura)', [['ice_ward', R, ['glacier_skin', 'chill_aura']]]], ['Last Stand (Defiance, Adrenaline)', [['last_stand', R, ['defiance', 'adrenaline']]]],
  ['Glacier Skin + Defiance', [['ice_ward', R, ['glacier_skin', 'chill_aura']], ['last_stand', R, ['defiance', 'adrenaline']]]],
  ['+ Frozen Heart', [['ice_ward', R, ['glacier_skin', 'chill_aura']], ['last_stand', R, ['defiance', 'adrenaline']], ['vitality', R, ['fortify', 'mend']], ['frozen_heart', COMBO, []]]],
];
const SCENES = { crowd: { b: 1, at: 5, pact: { horde: 3 }, limit: 90 }, warden: { b: 0, at: 'boss', pact: {}, limit: 40 }, kiln: { b: 1, at: 'boss', pact: {}, limit: 40 } };

const builds = [['none', []], ...Object.keys(SINGLE).map(id => [id, [C(id)]]), ...COMBOS];
const only = arg('--only') ? arg('--only').split(',') : null;
const jobs = [];
if (flag('--defence')) { for (const w of WEAPONS) for (const [name, build] of DEF_BUILDS) for (const seed of SEEDS) jobs.push({ w, name, build, seed, scene: 'crowd', defence: true }); }
else for (const w of WEAPONS) for (const [name, build] of builds) if (!only || only.includes(name)) for (const scene of Object.keys(SCENES)) for (const seed of SEEDS) jobs.push({ w, name, build, seed, scene });

async function play(browser, job) {
  const ctx = await browser.newContext(), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(FILE); await pg.waitForTimeout(80);
  const out = await pg.evaluate(([job, S]) => {
    const G = HD.G; HD.setManual(true); HD.Save.reset(); HD.clearPact();
    HD.setPersona(job.defence ? { name: 'm20', miss: 0.2, uptime: 0.7 } : { name: 'expert' });
    HD.labStart({ mode: 'play', stage: { b: S.b, at: S.at }, weapon: job.w, seed: job.seed, hp: 1, pact: S.pact, upgrades: { arsenal: 1, sorcery: 1 }, build: job.build });
    const want = job.build.map(x => x[0]).sort().join(), got = G.boons.map(b => b.id).sort().join();
    if (want !== got) throw new Error('build not applied: ' + got + ' want ' + want);
    HD.setGod(!job.defence); HD.setBot(true);
    const room = HD.RunLog.cur.rooms[HD.RunLog.cur.rooms.length - 1], boss = S.at === 'boss';
    let t = 0, t0 = null, d0 = 0; const sum = () => Object.values(room.dealt || {}).reduce((a, b) => a + b, 0);
    for (; t < 60 * 200; t += 10) {
      HD.step(10);
      if (G.state === 'dead') break;
      if (t0 === null && sum() > 0) { t0 = G.runTime; d0 = 0; }
      if (boss && t0 !== null && G.runTime - t0 >= S.limit) break;
      if (!boss && (room.clearT !== undefined || (t0 !== null && G.runTime - t0 >= S.limit))) break;
      if (HD.RunLog.cur.rooms[HD.RunLog.cur.rooms.length - 1] !== room) break;
    }
    const el = t0 === null ? 0 : G.runTime - t0;
    return { dealt: sum(), el: +el.toFixed(2), clear: room.clearT, kinds: room.dealt || {}, taken: room.dmg || 0, dead: G.state === 'dead', hpLeft: G.player.hp, maxHp: G.player.maxHp };
  }, [job, SCENES[job.scene]]);
  await ctx.close();
  if (errs.length) out.errors = errs.slice(0, 2);
  return Object.assign({}, job, out);
}

const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
function report(res) {
  if (flag('--defence')) {
    console.log('\nweapon | build : damage taken in the crowd room (per seed), deaths');
    const g = new Map(); for (const r of res) { const k = r.w + ' | ' + r.name; (g.get(k) || g.set(k, []).get(k)).push(r); }
    for (const [k, rs] of g) console.log(`${k} : taken ${rs.map(r => r.taken).join(' / ')} (mean ${mean(rs.map(r => r.taken)).toFixed(1)}), deaths ${rs.filter(r => r.dead).length}`);
    return;
  }
  const cell = new Map();   // w|scene -> name -> {dps, clear}
  for (const r of res) { const k = r.w + '|' + r.scene; const m = cell.get(k) || cell.set(k, new Map()).get(k); (m.get(r.name) || m.set(r.name, []).get(r.name)).push(r); }
  for (const [k, m] of cell) {
    const dps = n => mean((m.get(n) || []).map(r => r.el > 0 && !r.errors ? r.dealt / r.el : NaN).filter(x => !isNaN(x)));
    const clr = n => mean((m.get(n) || []).map(r => r.clear !== undefined ? r.clear : r.el));
    const base = dps('none'), [w, scene] = k.split('|');
    console.log(`\n${w} · ${scene}: none ${base.toFixed(1)} dealt/s${scene === 'crowd' ? `, clear ${clr('none').toFixed(1)} s` : ''}`);
    const rows = [];
    for (const [name, rs] of m) {
      if (name === 'none') continue;
      const combo = COMBOS.find(c => c[0] === name), d = dps(name), gain = d - base;
      let syn = '';
      if (combo) { const parts = combo[1].filter(x => SINGLE[x[0]]).map(x => dps(x[0]) - base), sp = parts.reduce((a, b) => a + b, 0); syn = sp > 0 ? (gain / sp).toFixed(2) : 'n/a'; }
      rows.push([name, d, d / base, scene === 'crowd' ? clr(name) : NaN, syn]);
    }
    rows.sort((a, b) => b[1] - a[1]);
    for (const [n, d, x, c, s] of rows) console.log(`  ${n.padEnd(70)} ${d.toFixed(1).padStart(7)} dealt/s  x${x.toFixed(2)}${isNaN(c) ? '' : `  clear ${c.toFixed(1)} s`}${s ? `  synergy ${s}` : ''}`);
  }
}

const exe = process.env.CHROMIUM_PATH || ['/opt/pw-browsers/chromium'].find(p => fs.existsSync(p));   // cloud path, else Playwright's own Chromium (local Windows)
(async () => {
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const t0 = Date.now(), res = []; let next = 0;
  await Promise.all(Array.from({ length: Math.min(JOBS, jobs.length) }, async () => {
    while (next < jobs.length) { const j = jobs[next++]; let r; try { r = await play(browser, j); } catch (e) { r = Object.assign({}, j, { errors: [String(e.message || e).slice(0, 200)], dealt: 0, el: 0 }); } res.push(r); process.stderr.write(`\r${res.length}/${jobs.length} runs, ${((Date.now() - t0) / 1000).toFixed(0)} s   `);
      if (OUT && res.length % 30 === 0) fs.writeFileSync(OUT + '.part', JSON.stringify(res)); }
  }));
  await browser.close();
  const bad = res.filter(r => r.errors); if (bad.length) console.log(`PAGE ERRORS in ${bad.length} runs: ${bad[0].errors[0]}`);
  report(res);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ tool: 'combosim', created: new Date().toISOString(), args: A, runs: res }));
})().catch(e => { console.error('CRASH', e); process.exit(2); });
