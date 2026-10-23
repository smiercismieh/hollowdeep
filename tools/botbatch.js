// Hollowdeep bot batch runner (0.97.56, D3 steps 1-2, board HD-011): the real game (dist/hollowdeep.html) played by the
// bot with skill personas, many runs, one fresh browser context per run (nothing carries over between runs).
//
//   node tools/botbatch.js [options]
//     --personas JSON   array of personas, e.g. '[{"name":"expert"},{"name":"m20","miss":0.2,"uptime":0.7}]'
//                       fields: miss (chance to miss a telegraph), reaction (s), uptime (attack share), upPeriod (s), seed
//     --sweep K=a,b,c   adds one persona per value of knob K (miss / reaction / uptime), e.g. --sweep miss=0,0.1,0.2,0.3
//     --weapons LIST    blade,bow,staff (default blade)
//     --pacts JSON      array of Pact rank sets, one row each: '[{}, {"hardHits":2}, {"drought":2,"anointed":1}]' (default [{}])
//     --seeds A-B|LIST  game seeds (default 201-205)
//     --upgrades JSON   hub upgrades for full runs (default {"arsenal":1,"sorcery":1}: weapons unlocked, no stat upgrades)
//     --stage-from WHO  biome mode: replay WHO's logged runs (playtests/*WHO*.json, not bot / Lab) from the start of each
//                       biome in --biomes with the run's own build, HP, upgrades and Pact (the Lab's path, 18b labStart);
//                       the bot plays that biome only (to its boss) and stops when the run leaves it
//                       biome 1 (night 2026-10-23): a plain run from the start (no Lab path: nothing to replay before it) with the
//                       logged run's hub upgrades and Pact, stopped when it leaves the crypt (after the Warden)
//     --biomes LIST     biome numbers 1,2,3,4 (default 2,3,4); --versions LIST filters the logged runs (default 0.97.54,0.97.55)
//     --jobs N          parallel pages (default 4); --limit S game seconds per run (default 1500)
//     --out FILE        JSON export (runs with their full run logs; read it with tools/meleesum.py --bot FILE)
//     --check           determinism: the first job twice, logs compared without date / env / perf; exits 1 on a mismatch
//
// The table: per persona x weapon x Pact (x biome): runs, wins (biome mode: biome cleared) with a Wilson 95% interval,
// death places, and the mean with a 95% t interval of damage per combat room, hits per combat room, clear time per combat
// room and boss fight time. The comparison with human logs (same metrics, same code for both) is tools/meleesum.py --bot
// (and --fit WHO:WEAPON:VERSIONS for the per-biome verdict, decision 012 step 2).
// Limits: the bot dodges with near-perfect timing at miss 0, never parries; it clears Blade rooms ~15-25% FASTER than Maciej
// (night 2026-10-23, biome mode and full runs; the old "1.5-2x slower" is out of date); biome mode
// rolls its own rooms and waves (G.rng), so the rooms differ from the logged run's: compare biome to biome, not room to room.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const FILE = 'file://' + path.join(ROOT, 'dist', 'hollowdeep.html') + '?lab=1';
const exe = process.env.CHROMIUM_PATH || ['/opt/pw-browsers/chromium'].find(p => fs.existsSync(p));
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; }, flag = k => A.includes(k);

const range = s => s.includes('-') ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))(s.split('-').map(Number)) : s.split(',').map(Number);
const personas = JSON.parse(arg('--personas', '[]'));
const sweep = arg('--sweep');
if (sweep) { const [k, vs] = sweep.split('='); for (const v of vs.split(',')) personas.push({ name: `${k}${v}`, [k]: +v }); }
if (!personas.length) personas.push({ name: 'expert' });
const weapons = arg('--weapons', 'blade').split(',');
const pacts = JSON.parse(arg('--pacts', '[{}]'));
const seeds = range(arg('--seeds', '201-205'));
const upgrades = JSON.parse(arg('--upgrades', '{"arsenal":1,"sorcery":1}'));
const JOBS = +arg('--jobs', 4), LIMIT = +arg('--limit', 1500), OUT = arg('--out');
const stageFrom = arg('--stage-from'), biomes = arg('--biomes', '2,3,4').split(',').map(Number), versions = arg('--versions', '0.97.54,0.97.55').split(',');
const pactLabel = p => Object.keys(p).sort().map(k => k + p[k]).join('+') || 'P0';

// --- the jobs ------------------------------------------------------------------------------
const jobs = [];
if (stageFrom) {
  const seen = new Map(), dir = path.join(ROOT, 'playtests');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f.includes(stageFrom) && !f.includes('lab'))) {
    let runs; try { runs = JSON.parse(fs.readFileSync(path.join(dir, f))).runs || []; } catch (e) { continue; }
    for (const r of runs) if (r && !r.bot && !r.lab && r.log >= 2 && versions.includes(r.v) && !r.variant && !r.week) seen.set(r.date, r);
  }
  for (const r of [...seen.values()].sort((a, b) => a.date < b.date ? -1 : 1)) for (const B of biomes) {
    const b = B - 1, i = B === 1 ? r.rooms.findIndex(x => x && x.b === 0) : r.rooms.findIndex(x => x && x.b === b && x.kind === 'interlude');   // the Threshold that opens biome B (biome 1: the run's first room)
    if (i < 0 || !weapons.includes(r.weapon)) continue;
    const room = r.rooms[i], hp = B === 1 ? 1 : room.maxHp ? room.hpIn / room.maxHp : 1;
    for (const persona of personas) for (const seed of seeds) jobs.push({ mode: 'stage', persona, weapon: r.weapon, pact: (r.pact && r.pact.ranks) || {}, seed, biome: B, src: r.date, run: r, hp });
  }
} else for (const persona of personas) for (const weapon of weapons) for (const pact of pacts) for (const seed of seeds) jobs.push({ mode: 'full', persona, weapon, pact, seed });
if (!jobs.length) { console.error('no jobs (check --stage-from / --versions / --weapons)'); process.exit(1); }

// --- one run in a fresh context --------------------------------------------------------------
async function play(browser, job) {
  const ctx = await browser.newContext(), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(FILE); await pg.waitForTimeout(100);
  const out = await pg.evaluate(([job, upgrades, LIMIT]) => {
    const G = HD.G; HD.setManual(true);
    HD.Save.reset(); HD.clearPact();
    const persona = HD.setPersona(job.persona);
    let b0 = 0, skipped = null;
    if (job.mode === 'stage' && job.biome === 1) {   // night 2026-10-23: biome 1 = a plain run from the start with the logged run's upgrades and Pact, stopped after the Warden
      Object.assign(HD.Save.data.upgrades, job.run.upgrades && typeof job.run.upgrades === 'object' ? job.run.upgrades : {});
      HD.Save.data.stats.wins = Object.keys(job.pact).length ? 1 : 0;
      for (const k in job.pact) HD.setPactRank(k, job.pact[k]);
      HD.setWeapon(job.weapon); HD.newRun(job.seed); G.state = 'play';
    } else if (job.mode === 'stage') {
      const b = job.biome - 1;
      {   // night 2026-10-23 (1.5): picks of the logged run that this build cannot replay (a boon or augment it no longer has); labReplayBuild skips them
        const end = HD.labStageRoom(job.run, { b, at: 'start' }), re = /^\*?([a-z_]+)(?:\/([a-z_]+))?:([CREXA])/;
        skipped = []; for (const pk of job.run.picks || []) { if (!(pk.room < end) || !(pk.took >= 0) || !Array.isArray(pk.offered)) continue; const m = re.exec(pk.offered[pk.took] || ''); if (m && (!HD.BOON_BY_ID[m[1]] || (m[2] && !HD.AUG_BY_ID[m[2]]))) skipped.push(pk.offered[pk.took]); }
      }
      HD.labStart({ mode: 'play', stage: { b, at: 'start' }, weapon: job.weapon, seed: job.seed, hp: job.hp, run: job.run, pact: job.pact,
        upgrades: job.run.upgrades && typeof job.run.upgrades === 'object' ? Object.assign({}, job.run.upgrades) : {} });
      b0 = b;
    } else {
      Object.assign(HD.Save.data.upgrades, upgrades); HD.Save.data.stats.wins = Object.keys(job.pact).length ? 1 : 0;
      for (const k in job.pact) HD.setPactRank(k, job.pact[k]);
      HD.setWeapon(job.weapon); HD.newRun(job.seed); G.state = 'play';
    }
    HD.setGod(false); HD.setBot(true);
    let t = 0;
    for (; t < LIMIT * 60 && G.state !== 'dead' && G.state !== 'complete' && !(job.mode === 'stage' && G.biome > b0); t += 30) HD.step(30);
    const res = G.state === 'dead' ? 'dead' : G.state === 'complete' ? 'win' : (job.mode === 'stage' && G.biome > b0) ? 'cleared' : 'timeout';
    const at = `${G.biome + 1}:${G.room.kind}${G.room.kind === 'combat' ? G.chamber : ''}`;
    const key = G.lab ? HD.CONFIG.lab.logKey : HD.RunLog.key;
    const log = HD.RunLog.cur ? JSON.parse(JSON.stringify(HD.RunLog.cur)) : (HD.RunLog.load(key).slice(-1)[0] || null);
    return { res, at, time: +G.runTime.toFixed(1), persona, bossTimes: G.bossTimes, log, skipped };
  }, [{ ...job, run: job.run ? { ...job.run } : undefined }, upgrades, LIMIT]);
  await ctx.close();
  if (errs.length) out.errors = errs.slice(0, 3);
  if (out.log && job.mode === 'stage') out.log.rooms = out.log.rooms.filter(r => r && r.b === job.biome - 1 && r.dur !== undefined);   // the biome played, closed rooms only
  return Object.assign({ mode: job.mode, weapon: job.weapon, pact: job.pact, pactLabel: pactLabel(job.pact), seed: job.seed, biome: job.biome, src: job.src }, out);
}

// --- stats ---------------------------------------------------------------------------------------
const T95 = [12.71, 4.30, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23, 2.20, 2.18, 2.16, 2.14, 2.13, 2.12, 2.11, 2.10, 2.09, 2.09, 2.08, 2.07, 2.07, 2.06, 2.06, 2.06, 2.05, 2.05, 2.05, 2.04];
function meanCI(xs) {
  const n = xs.length; if (!n) return null;
  const m = xs.reduce((a, b) => a + b, 0) / n; if (n < 2) return { m, lo: NaN, hi: NaN, n };
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)), h = (T95[n - 2] || 1.96) * sd / Math.sqrt(n);
  return { m, lo: m - h, hi: m + h, n };
}
function wilson(k, n) { if (!n) return [NaN, NaN]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [c - h, c + h]; }
// per run: mean over its combat rooms (a run is the unit, so the interval is over runs, not rooms)
function runMetrics(log) {
  const rs = (log && log.rooms) || [], cb = rs.filter(r => r.kind === 'combat' && r.clearT !== undefined), boss = rs.filter(r => r.kind === 'boss' && r.fight);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
  return {
    dmg: avg(cb.map(r => r.dmg || 0)), hits: avg(cb.map(r => Object.values(r.hits || {}).reduce((s, h) => s + h[0], 0))),
    clear: avg(cb.map(r => r.clearT)), boss: avg(boss.filter(r => r.bossHpPct === 0 && r.fight.phases).map(r => r.fight.phases.reduce((a, b) => a + b, 0))),   // intro end to kill (as meleesum.py)
    up: (() => { const u = cb.reduce((s, r) => r.up ? [s[0] + r.up[0], s[1] + r.up[1]] : s, [0, 0]); return u[1] ? u[0] / u[1] : NaN; })(),
  };
}
const fmt = (c, d = 1) => !c ? '-' : isNaN(c.lo) ? c.m.toFixed(d) : `${c.m.toFixed(d)} [${c.lo.toFixed(d)}, ${c.hi.toFixed(d)}]`;
function table(results) {
  const groups = new Map();
  for (const r of results) { const k = [r.persona.name, r.weapon, r.pactLabel, r.biome ? 'biome ' + r.biome : 'full'].join(' | '); (groups.get(k) || groups.set(k, []).get(k)).push(r); }
  console.log('\npersona | weapon | pact | scope : runs, wins [95%], died at; per combat room: dmg, hits, clear s, uptime; boss fight s   (mean [95% CI over runs])');
  for (const [k, rs] of groups) {
    const ok = rs.filter(r => r.res === 'win' || r.res === 'cleared').length, w = wilson(ok, rs.length);
    const died = {}; for (const r of rs) if (r.res === 'dead' || r.res === 'timeout') died[r.res === 'timeout' ? 'timeout' : r.at] = (died[r.res === 'timeout' ? 'timeout' : r.at] || 0) + 1;
    const ms = rs.map(r => runMetrics(r.log)), col = f => meanCI(ms.map(f).filter(x => !isNaN(x)));
    console.log(`${k} : ${rs.length}, ${ok} [${(w[0] * 100).toFixed(0)}-${(w[1] * 100).toFixed(0)}%], died ${JSON.stringify(died)}`);
    console.log(`    dmg ${fmt(col(m => m.dmg))}  hits ${fmt(col(m => m.hits), 2)}  clear ${fmt(col(m => m.clear))}  uptime ${fmt(col(m => m.up), 2)}  boss ${fmt(col(m => m.boss))}`);
  }
}

// --- determinism: the same job twice gives the same log --------------------------------------------
const strip = log => JSON.stringify(log, (k, v) => (k === 'date' || k === 'env' || k === 'perf') ? undefined : v);

(async () => {
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const t0 = Date.now();
  if (flag('--check')) {
    const j = jobs[0], a = await play(browser, j), b = await play(browser, j);
    const same = strip(a.log) === strip(b.log) && a.res === b.res && a.time === b.time;
    console.log(`determinism (${j.mode}, ${j.persona.name || 'expert'}, ${j.weapon}, seed ${j.seed}): ${same ? 'SAME' : 'DIFFERENT'} (${a.res} at ${a.at}, ${a.time} s)`);
    await browser.close(); process.exit(same ? 0 : 1);
  }
  const results = []; let next = 0;
  await Promise.all(Array.from({ length: Math.min(JOBS, jobs.length) }, async () => {
    while (next < jobs.length) {
      const j = jobs[next++], r = await play(browser, j); results.push(r);
      process.stderr.write(`\r${results.length}/${jobs.length} runs, ${((Date.now() - t0) / 1000).toFixed(0)} s   `);
    }
  }));
  await browser.close();
  results.sort((a, b) => [a.persona.name, a.weapon, a.pactLabel, a.biome || 0, a.src || '', a.seed].join() < [b.persona.name, b.weapon, b.pactLabel, b.biome || 0, b.src || '', b.seed].join() ? -1 : 1);
  table(results);
  const errs = results.filter(r => r.errors); if (errs.length) console.log(`\nPAGE ERRORS in ${errs.length} runs: ${errs[0].errors[0]}`);
  if (OUT) {
    fs.writeFileSync(OUT, JSON.stringify({ tool: 'botbatch', created: new Date().toISOString(), args: A, runs: results.map(r => Object.assign({}, r, { log: r.log ? Object.assign({}, r.log, { bot: true, persona: r.persona, src: r.src }) : null })) }));
    console.log(`\nwrote ${OUT} (${results.length} runs)`);
  }
})().catch(e => { console.error('CRASH', e); process.exit(2); });
