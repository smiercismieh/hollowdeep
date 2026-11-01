// Hollowdeep bot batch runner (0.97.56, D3 steps 1-2, board HD-011): the real game (dist/hollowdeep.html) played by the
// bot with skill personas, many runs, one fresh browser context per run (nothing carries over between runs).
//
//   node tools/botbatch.js [options]
//     --personas JSON   array of personas, e.g. '[{"name":"expert"},{"name":"m20","miss":0.2,"uptime":0.7}]'
//                       fields: miss (chance to miss a telegraph), reaction (s), uptime (attack share), upPeriod (s), seed
//     --sweep K=a,b,c   adds one persona per value of knob K (miss / reaction / uptime), e.g. --sweep miss=0,0.1,0.2,0.3
//     --weapons LIST    blade,bow,staff (default blade); full runs also take weapon:variant (blade:rogue, staff:summoner; night 2026-10-31)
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
//     --cfgs JSON       full runs: what-if rows [{"name":"wind35","cfg":{"variants":{"maul":{"wind":0.35}}}}]; each cfg is deep-merged into HD.CONFIG of its run (night 2026-10-31)
//     --check           determinism: the first job twice, logs compared without date / env / perf; exits 1 on a mismatch
//
// The table: per persona x weapon x Pact (x biome): runs, wins (biome mode: biome cleared) with a Wilson 95% interval,
// death places, and the mean with a 95% t interval of damage per combat room, hits per combat room, clear time per combat
// room and boss fight time. The comparison with human logs (same metrics, same code for both) is tools/meleesum.py --bot
// (and --fit WHO:WEAPON:VERSIONS for the per-biome verdict, decision 012 step 2).
//
// D3 step 3 (branch d3/2026-10-25, decision 012 "Step 3 result"; tool changes only, the game is untouched):
//     --pacts JSON      now also in biome mode: when given, each logged run is replayed once per rank set (instead of its own Pact)
//     --with-variants   biome mode: also replay logged runs played with a weapon variant (the Lab path starts that variant)
//     --compact         --out writes a compact run record (result, place, per-room HP in / out, damage, hits, clear, boss HP left,
//                       damage per source) instead of the full log: a step 3 grid of ~9000 runs stays a few MB
//     --analyze F1,F2.. no browser: reads compact (or full) exports and prints the Pact weight tables of decision 012 step 3:
//                       per persona x weapon, each Pact set against P0 on the SAME seeds (paired by seed: the mean of per-seed
//                       differences with a 95% t interval), per Pact point (rank x cost): win (pp), run score, damage per combat
//                       room in biomes 1-2 and net HP drain per room; win also as log-odds. --md prints markdown rows.
//     --weights         with --analyze: one weight per modifier (ranks 1 and 3 pooled by inverse variance), a linearity z (rank 1 vs 3)
//                       and each combo's observed log-odds against the sum of its single weights
//   Run score (full runs): bosses killed + (died at a boss: share of its HP removed) + (won: 1 + share of max HP left after the
//   King), so 0-6, defined for every run (a win is 4 + 1 + margin); it keeps measuring at the ceiling, where win rate cannot.
//   Drain: per room reached (hpIn - hpOut) / maxHp in %, so healing (Drought) and Deadline count; the death room counts in full.
//   Damage in biomes 1-2: combat rooms of crypt and cinder only, which almost every run reaches (later rooms are censored by deaths).
//
// Night 2026-11-01 (talents, decision 017 zero-net check; tool changes only):
//     --variants LIST   biome mode: replay each logged run as each listed variant of ITS weapon class (base = no variant), e.g.
//                       base,rogue,maul for Blade runs; a variant of another class is skipped. Without it: the run's own weapon (old rule)
//     --src-dates LIST  biome mode: only these logged runs (their `date` fields, comma-separated)
//     --tal-tier LIST   one row per talent of these tiers (1-3) and one "none" row, per variant: the talent alone in its tier
//                       (G.tal = [id, null, null] for tier 1); rows are labelled by the talent id ("-" = none); fresh page per run
//     --tal-no-none     leave out the none row (a later tier on the same seeds)
//     --tal JSON        explicit talent sets instead: '[["longEdge",null,null],["quickHands","rootedSpin",null]]' (null = none)
//   The talents are written to the save (tiers paid, the variant's record at lv 30) before the run starts, so talSetRun picks them;
//   the run checks G.tal against the request and throws on a mismatch. Compact records keep bt (boss fight s) per boss room.
//
// Limits: the bot dodges with near-perfect timing at miss 0, never parries; it clears Blade rooms ~15-25% FASTER than Maciej
// (night 2026-10-23, biome mode and full runs; the old "1.5-2x slower" is out of date); biome mode
// rolls its own rooms and waves (G.rng), so the rooms differ from the logged run's: compare biome to biome, not room to room.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const FILE = 'file://' + (process.env.HD_DIST || path.join(ROOT, 'dist', 'hollowdeep.html')) + '?lab=1';   // HD_DIST: play a copy (night 2026-10-31: rebuild dist while a batch runs)
const exe = process.env.CHROMIUM_PATH || ['/opt/pw-browsers/chromium'].find(p => fs.existsSync(p));
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; }, flag = k => A.includes(k);

const range = s => s.includes('-') ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))(s.split('-').map(Number)) : s.split(',').map(Number);
const personas = JSON.parse(arg('--personas', '[]'));
const sweep = arg('--sweep');
if (sweep) { const [k, vs] = sweep.split('='); for (const v of vs.split(',')) personas.push({ name: `${k}${v}`, [k]: +v }); }
if (!personas.length) personas.push({ name: 'expert' });
const weapons = arg('--weapons', 'blade').split(',');
const pactsGiven = A.includes('--pacts'), pacts = JSON.parse(arg('--pacts', '[{}]'));   // step 3: given = also overrides the logged run's Pact in biome mode
const seeds = range(arg('--seeds', '201-205'));
const upgrades = JSON.parse(arg('--upgrades', '{"arsenal":1,"sorcery":1}'));
const JOBS = +arg('--jobs', 4), LIMIT = +arg('--limit', 1500), OUT = arg('--out');
const stageFrom = arg('--stage-from'), biomes = arg('--biomes', '2,3,4').split(',').map(Number), versions = arg('--versions', '0.97.54,0.97.55').split(',');
const withVariants = flag('--with-variants'), COMPACT = flag('--compact');
const variantsAs = arg('--variants') ? arg('--variants').split(',') : null, srcDates = arg('--src-dates') ? arg('--src-dates').split(',') : null;   // night 2026-11-01
const talTiers = arg('--tal-tier') ? arg('--tal-tier').split(',').map(Number) : null, talSets = arg('--tal') ? JSON.parse(arg('--tal')) : null;
const pactLabel = p => Object.keys(p).sort().map(k => k + p[k]).join('+') || 'P0';

// night 2026-11-01: the talent trees, read from the game source (src/10c_talents.js) so the tool never drifts from the game
const TREES = (() => { const src = fs.readFileSync(path.join(ROOT, 'src', '10c_talents.js'), 'utf8'), m = /const TALENT_TREES = (\{[\s\S]*?\n\});/.exec(src); return m ? Function('return ' + m[1])() : {}; })();
const VCLASS = { base: null, rogue: 'blade', maul: 'blade', bastion: 'blade', volley: 'bow', rain: 'bow', glyphs: 'staff', summoner: 'staff' };
function talRows(weapon, variant) {   // [{label, pick}] for one variant: none + each talent of the asked tiers, or the explicit sets
  if (talSets) return talSets.map(p => ({ label: p.map(x => x || '-').join('/'), pick: p }));
  if (!talTiers) return [{ label: undefined, pick: undefined }];
  const tree = TREES[variant || weapon]; if (!tree) return [{ label: undefined, pick: undefined }];
  const rows = flag('--tal-no-none') ? [] : [{ label: '-', pick: [null, null, null] }];   // --tal-no-none: the none row came from an earlier batch (same seeds, deterministic)
  for (const t of talTiers) for (const id of tree[t - 1]) { const p = [null, null, null]; p[t - 1] = id; rows.push({ label: id, pick: p }); }
  return rows;
}
// --- the jobs ------------------------------------------------------------------------------
const cfgs = JSON.parse(arg('--cfgs', '[{"name":""}]'));   // night 2026-10-31: what-if rows: [{name, cfg}], cfg deep-merged into HD.CONFIG of that run's page (tooling only, no game change)
const jobs = [];
if (stageFrom) {
  const seen = new Map(), dir = path.join(ROOT, 'playtests');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f.includes(stageFrom) && !f.includes('lab'))) {
    let runs; try { runs = JSON.parse(fs.readFileSync(path.join(dir, f))).runs || []; } catch (e) { continue; }
    for (const r of runs) if (r && !r.bot && !r.lab && r.log >= 2 && (srcDates ? srcDates.includes(r.date) : versions.includes(r.v)) && (withVariants || variantsAs || !r.variant) && !r.week) seen.set(r.date, r);
  }
  for (const r of [...seen.values()].sort((a, b) => a.date < b.date ? -1 : 1)) for (const B of biomes) {
    const b = B - 1, i = B === 1 ? r.rooms.findIndex(x => x && x.b === 0) : r.rooms.findIndex(x => x && x.b === b && x.kind === 'interlude');   // the Threshold that opens biome B (biome 1: the run's first room)
    if (i < 0 || !weapons.includes(r.weapon)) continue;
    const room = r.rooms[i], hp = B === 1 ? 1 : room.maxHp ? room.hpIn / room.maxHp : 1;
    const vs = variantsAs ? variantsAs.filter(v => v === 'base' || VCLASS[v] === r.weapon).map(v => v === 'base' ? undefined : v) : [withVariants && r.variant || undefined];
    for (const variant of vs) for (const tr of talRows(r.weapon, variant))
    for (const persona of personas) for (const pk of pactsGiven ? pacts : [(r.pact && r.pact.ranks) || {}]) for (const seed of seeds) jobs.push({ mode: 'stage', persona, weapon: r.weapon, pact: pk, seed, biome: B, src: r.date, run: r, hp, variant, talLabel: tr.label, talPick: tr.pick });
  }
} else for (const persona of personas) for (const wv of weapons) for (const pact of pacts) for (const seed of seeds) {   // night 2026-10-31: weapon:variant (blade:rogue) plays that variant
  const [weapon, variant] = wv.split(':'); for (const cf of cfgs) for (const tr of talRows(weapon, variant || undefined)) jobs.push({ mode: 'full', persona, weapon, pact, seed, variant: variant || undefined, cfgName: cf.name || undefined, cfg: cf.cfg || undefined, talLabel: tr.label, talPick: tr.pick });
}
if (!jobs.length) { console.error('no jobs (check --stage-from / --versions / --weapons)'); process.exit(1); }

// --- one run in a fresh context --------------------------------------------------------------
async function play(browser, job) {
  const ctx = await browser.newContext(), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(FILE); await pg.waitForTimeout(100);
  const out = await pg.evaluate(([job, upgrades, LIMIT]) => {
    const G = HD.G; HD.setManual(true);
    if (job.cfg) { const merge = (t, s) => { for (const k in s) { if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) && t[k] && typeof t[k] === 'object') merge(t[k], s[k]); else t[k] = s[k]; } }; merge(HD.CONFIG, job.cfg); }   // --cfgs what-if
    HD.Save.reset(); HD.clearPact();
    const persona = HD.setPersona(job.persona);
    if (job.talPick) {   // night 2026-11-01: talents (decision 017) through the save, as the hub would leave them: tiers paid, the record above every gate
      const key = job.variant || job.weapon, P = HD.Pact.data;
      if (job.variant) (P.bestV || (P.bestV = {}))[key] = { lv: 30 }; else (P.best || (P.best = {}))[key] = { lv: 30 };
      (HD.Save.data.talents || (HD.Save.data.talents = {}))[key] = { paid: [true, true, true], pick: job.talPick.slice() };
    }
    let b0 = 0, skipped = null;
    if (job.mode === 'stage' && job.biome === 1) {   // night 2026-10-23: biome 1 = a plain run from the start with the logged run's upgrades and Pact, stopped after the Warden
      Object.assign(HD.Save.data.upgrades, job.run.upgrades && typeof job.run.upgrades === 'object' ? job.run.upgrades : {});
      HD.Save.data.stats.wins = Object.keys(job.pact).length ? 1 : 0;
      for (const k in job.pact) HD.setPactRank(k, job.pact[k]);
      if (job.variant) { (HD.Pact.data.best || (HD.Pact.data.best = {}))[job.weapon] = { lv: 30 }; (HD.Save.data.variants || (HD.Save.data.variants = {}))[job.weapon] = job.variant; }   // step 3: --with-variants (unlocked as by a win above any gate, then the hub's choice; 0.97.64 replaced unlockPact with per-slot gates and an Ember price: check the hub path after the merge)
      HD.setWeapon(job.weapon); HD.newRun(job.seed); G.state = 'play';
    } else if (job.mode === 'stage') {
      const b = job.biome - 1;
      {   // night 2026-10-23 (1.5): picks of the logged run that this build cannot replay (a boon or augment it no longer has); labReplayBuild skips them
        const end = HD.labStageRoom(job.run, { b, at: 'start' }), re = /^\*?([a-z_]+)(?:\/([a-z_]+))?:([CREXA])/;
        skipped = []; for (const pk of job.run.picks || []) { if (!(pk.room < end) || !(pk.took >= 0) || !Array.isArray(pk.offered)) continue; const m = re.exec(pk.offered[pk.took] || ''); if (m && (!HD.BOON_BY_ID[m[1]] || (m[2] && !HD.AUG_BY_ID[m[2]]))) skipped.push(pk.offered[pk.took]); }
      }
      HD.labStart({ mode: 'play', stage: { b, at: 'start' }, weapon: job.weapon, seed: job.seed, hp: job.hp, run: job.run, pact: job.pact,
        upgrades: job.run.upgrades && typeof job.run.upgrades === 'object' ? Object.assign({}, job.run.upgrades) : {}, variant: job.variant });
      b0 = b;
    } else {
      Object.assign(HD.Save.data.upgrades, upgrades); HD.Save.data.stats.wins = Object.keys(job.pact).length ? 1 : 0;
      for (const k in job.pact) HD.setPactRank(k, job.pact[k]);
      if (job.variant) { (HD.Pact.data.best || (HD.Pact.data.best = {}))[job.weapon] = { lv: 30 }; (HD.Save.data.vbought || (HD.Save.data.vbought = {}))[job.variant] = true; (HD.Save.data.variants || (HD.Save.data.variants = {}))[job.weapon] = job.variant; }   // night 2026-10-31: full runs with a variant (gate met and bought, then the hub's choice)
      HD.setWeapon(job.weapon); HD.newRun(job.seed); G.state = 'play';
      if (job.variant && G.variant !== job.variant) throw new Error('variant not applied: ' + G.variant);
    }
    if (job.talPick) { const want = job.talPick.some(Boolean) ? JSON.stringify(job.talPick) : 'null'; if (JSON.stringify(G.tal) !== want) throw new Error('talents not applied: ' + JSON.stringify(G.tal) + ' want ' + want); }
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
  return Object.assign({ mode: job.mode, weapon: job.weapon + (job.variant ? '·' + job.variant : '') + (job.cfgName ? ' [' + job.cfgName + ']' : '') + (job.talLabel ? ' {' + job.talLabel + '}' : ''), tal: job.talLabel, talPick: job.talPick, variant: job.variant, pact: job.pact, pactLabel: pactLabel(job.pact), seed: job.seed, biome: job.biome, src: job.src }, out);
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

// --- step 3: compact records and the Pact weight analysis (no browser) -------------------------------
const PACT_COST = { hardHits: 1, relentless: 1, horde: 1, anointed: 2, drought: 1, scarce: 1, deadline: 1, lords: 2 };   // src/07d_pact.js PACT[].cost (0.97.63)
function compact(r) {
  const rooms = ((r.log && r.log.rooms) || []).filter(x => x).map(x => {
    const o = { b: x.b, k: x.kind, hi: x.hpIn, ho: x.hpOut, mx: x.maxHp, d: x.dmg || 0, h: Object.values(x.hits || {}).reduce((s, h) => s + h[0], 0) };
    if (x.clearT !== undefined) o.c = x.clearT;
    if (x.bossHpPct !== undefined) o.bp = x.bossHpPct;
    if (x.kind === 'boss' && x.fight && x.fight.phases) o.bt = +x.fight.phases.reduce((a, b) => a + b, 0).toFixed(2);   // night 2026-11-01: boss fight s (intro end to kill / death)
    if (x.up) o.up = x.up;
    if (x.hits) { o.x = {}; for (const k in x.hits) o.x[k] = x.hits[k][1]; }
    return o;
  });
  return { persona: r.persona, weapon: r.weapon, tal: r.tal, talPick: r.talPick, pact: r.pact, pactLabel: r.pactLabel, seed: r.seed, biome: r.biome, src: r.src, mode: r.mode,
    res: r.res, at: r.at, time: r.time, variant: r.log && r.log.variant || undefined, skipped: r.skipped && r.skipped.length || undefined, errors: r.errors, rooms };
}
const roomsOf = r => r.rooms || ((r.log && r.log.rooms) || []).filter(x => x).map(x => ({ b: x.b, k: x.kind, hi: x.hpIn, ho: x.hpOut, mx: x.maxHp, d: x.dmg || 0, c: x.clearT, bp: x.bossHpPct }));
function runScore(r) {   // full runs: 0-5 (see the header)
  const rs = roomsOf(r), killed = rs.filter(x => x.k === 'boss' && x.bp === 0).length, last = rs[rs.length - 1];
  if (r.res === 'win') { const kr = rs.filter(x => x.k === 'boss').pop(); return 5 + (kr && kr.mx ? Math.max(0, kr.ho) / kr.mx : 0); }
  return killed + (last && last.k === 'boss' && last.bp > 0 ? 1 - last.bp / 100 : 0);
}
function stageScore(r) {   // biome mode: cleared = 1 + HP share left after the boss; died at the boss = share of its HP removed; died before = 0
  const rs = roomsOf(r), last = rs[rs.length - 1], br = rs.filter(x => x.k === 'boss').pop();
  if (r.res === 'cleared') return 1 + (br && br.mx ? Math.max(0, br.ho) / br.mx : 0);
  return last && last.k === 'boss' && last.bp > 0 ? 1 - last.bp / 100 : 0;
}
function metricsOf(r) {
  const rs = roomsOf(r), avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
  const ok = r.res === 'win' || r.res === 'cleared' ? 1 : 0;
  return {
    win: ok, score: r.mode === 'stage' ? stageScore(r) : runScore(r),
    dmg12: avg(rs.filter(x => x.k === 'combat' && x.b <= 1 && x.c !== undefined).map(x => x.d)),
    dmg: avg(rs.filter(x => x.k === 'combat' && x.c !== undefined).map(x => x.d)),
    drain: avg(rs.filter(x => x.mx).map(x => 100 * ((x.hi || 0) - Math.max(0, x.ho || 0)) / x.mx)),
    reach: rs.length ? Math.max(...rs.map(x => x.b)) + 1 : 0,   // biomes reached (1-4)
    clear: [0, 1, 2, 3].map(b => rs.some(x => x.b === b && x.k === 'boss' && x.bp === 0) ? 1 : 0),
  };
}
// per biome: P(clear biome b | reached b) from full runs; the win rate is their product, so log P(win) = sum over biomes.
// "no vault" = the product over biomes 1, 2 and 4 only (step 3: the bot's ranged deaths at the Thornmother's roots are a bot defect)
function biomeRates(ms) {
  return [0, 1, 2, 3].map(b => { const r = ms.filter(m => m.reach > b), k = r.filter(m => m.clear[b]).length; return { k, n: r.length, p: (k + 0.5) / (r.length + 1) }; });
}
const lnVar = q => (1 - q.p) / (q.p * (q.n + 1));   // delta method for ln p
const pactPoints = p => Object.keys(p || {}).reduce((s, k) => s + p[k] * (PACT_COST[k] || 1), 0);
function pairedCI(a, b) {   // a, b: Map seed -> value; mean of (a - b) over common seeds, 95% t
  const d = []; for (const [s, v] of a) if (b.has(s) && !isNaN(v) && !isNaN(b.get(s))) d.push(v - b.get(s));
  return meanCI(d);
}
function analyze(files, md) {
  const runs = []; for (const f of files) { const j = JSON.parse(fs.readFileSync(f)); for (const r of j.runs) runs.push(r); }
  const cells = new Map();   // persona|weapon|biome -> pactLabel -> { pact, bySeed: Map seed(+src) -> metrics }
  for (const r of runs) {
    if (r.errors) continue;
    const k = [r.persona.name, r.weapon + (r.variant ? '·' + r.variant : ''), r.biome ? 'b' + r.biome : 'full'].join(' | ');
    const g = cells.get(k) || cells.set(k, new Map()).get(k), c = g.get(r.pactLabel) || g.set(r.pactLabel, { pact: r.pact, runs: new Map() }).get(r.pactLabel);
    c.runs.set((r.src || '') + '#' + r.seed, metricsOf(r));
  }
  const keys = ['win', 'score', 'dmg12', 'drain'], f1 = (x, d = 1) => isNaN(x) ? '-' : x.toFixed(d);
  const lo = p => Math.log(p / (1 - p));
  const out = [];
  for (const [k, g] of cells) {
    const p0 = g.get('P0'); if (!p0) { console.log(`${k}: no P0 cell`); continue; }
    const m = (c, key) => new Map([...c.runs].map(([s, v]) => [s, v[key]]));
    const n0 = p0.runs.size, w0 = [...p0.runs.values()].reduce((s, v) => s + v.win, 0);
    console.log(`\n${k}   P0: n ${n0}, win ${w0}/${n0} ${(100 * w0 / n0).toFixed(0)}% [${wilson(w0, n0).map(x => (100 * x).toFixed(0)).join('-')}], score ${f1(meanCI([...p0.runs.values()].map(v => v.score)).m, 2)}, dmg12 ${f1(meanCI([...p0.runs.values()].map(v => v.dmg12).filter(x => !isNaN(x))).m)}, drain ${f1(meanCI([...p0.runs.values()].map(v => v.drain).filter(x => !isNaN(x))).m)}`);
    console.log('  pact (points) : n, win% [Wilson] | per point (paired by seed, 95% CI): win pp, log-odds, score, dmg12, drain');
    for (const [lab, c] of [...g].sort((a, b) => pactPoints(a[1].pact) - pactPoints(b[1].pact) || (a[0] < b[0] ? -1 : 1))) {
      if (lab === 'P0') continue;
      const pts = pactPoints(c.pact), n = c.runs.size, w = [...c.runs.values()].reduce((s, v) => s + v.win, 0);
      const per = {}; for (const key of keys) { const ci = pairedCI(m(c, key), m(p0, key)); per[key] = ci && { m: ci.m / pts, lo: ci.lo / pts, hi: ci.hi / pts, n: ci.n }; }
      const pa = (w + 0.5) / (n + 1), pb = (w0 + 0.5) / (n0 + 1), dl = (lo(pa) - lo(pb)) / pts, sl = Math.sqrt(1 / (w + 0.5) + 1 / (n - w + 0.5) + 1 / (w0 + 0.5) + 1 / (n0 - w0 + 0.5)) * 1.96 / pts;
      const row = { cell: k, pact: lab, pk: c.pact, pts, n, win: w, wilson: wilson(w, n), per, dl, sl };
      const B = biomeRates([...c.runs.values()]), B0 = biomeRates([...p0.runs.values()]);
      row.biome = B.map((q, b) => ({ k: q.k, n: q.n, dln: (Math.log(q.p) - Math.log(B0[b].p)) / pts, h: 1.96 * Math.sqrt(lnVar(q) + lnVar(B0[b])) / pts }));
      const nv = q => q[0].p * q[1].p * q[3].p, nvv = q => lnVar(q[0]) + lnVar(q[1]) + lnVar(q[3]);
      row.noVault = { p: nv(B), p0: nv(B0), dpp: 100 * (nv(B) - nv(B0)) / pts, dln: (Math.log(nv(B)) - Math.log(nv(B0))) / pts, h: 1.96 * Math.sqrt(nvv(B) + nvv(B0)) / pts };
      const ci = (x, s = 1, d = 1) => !x ? '-' : `${(x.m * s).toFixed(d)} [${(x.lo * s).toFixed(d)}, ${(x.hi * s).toFixed(d)}]`;
      out.push(row);
      if (md) console.log(`| ${k} | ${lab} | ${pts} | ${n} | ${(100 * w / n).toFixed(0)} | ${ci(per.win, 100, 1)} | ${dl.toFixed(2)} ±${sl.toFixed(2)} | ${ci(per.score, 1, 2)} | ${ci(per.dmg12)} | ${ci(per.drain)} |`);
      else { console.log(`  ${lab} (${pts}) : ${n}, ${(100 * w / n).toFixed(0)}% [${wilson(w, n).map(x => (100 * x).toFixed(0)).join('-')}] | win ${ci(per.win, 100, 1)} pp, logit ${dl.toFixed(2)} ±${sl.toFixed(2)}, score ${ci(per.score, 1, 2)}, dmg12 ${ci(per.dmg12)}, drain ${ci(per.drain)}`);
        if (k.endsWith('full')) console.log(`      per biome clear|reach ${row.biome.map(q => q.k + '/' + q.n).join(' ')}; d ln P(clear) per point ${row.biome.map(q => q.dln.toFixed(3) + '±' + q.h.toFixed(3)).join(' ')}; no-vault win ${(100 * row.noVault.p).toFixed(0)}% (P0 ${(100 * row.noVault.p0).toFixed(0)}%), ${row.noVault.dpp.toFixed(1)} pp/pt, d ln ${row.noVault.dln.toFixed(3)}±${row.noVault.h.toFixed(3)}`); }
    }
  }
  const J = arg('--json'); if (J) fs.writeFileSync(J, JSON.stringify(out));
  if (flag('--weights')) weights(out, md);
}
// --weights: one weight per modifier and cell, ranks 1 and 3 pooled by inverse variance (per Pact point); "lin z" = (rank 1 - rank 3) / SE,
// |z| > 2 = the per-point effect is not the same at both ranks. Combos: observed log-odds against the sum of the pooled single weights.
function weights(rows, md) {
  const se = x => x ? (x.hi - x.lo) / 3.92 : NaN, pool = es => { const w = es.filter(e => e.s > 0).map(e => [e.m, 1 / (e.s * e.s)]), W = w.reduce((s, x) => s + x[1], 0); return W ? { m: w.reduce((s, x) => s + x[0] * x[1], 0) / W, s: Math.sqrt(1 / W) } : null; };
  const f = (x, d = 2, k = 1) => !x ? '-' : `${(x.m * k).toFixed(d)} ±${(1.96 * x.s * k).toFixed(d)}`;
  const byCell = new Map(); for (const r of rows) (byCell.get(r.cell) || byCell.set(r.cell, []).get(r.cell)).push(r);
  for (const [cell, rs] of byCell) {
    console.log(`\nweights ${cell} (per Pact point; ranks 1 and 3 pooled; ± = 95%)`);
    console.log(md ? '| modifier | cost | win pp/pt | logit/pt | score/pt | drain %/pt | no-vault d ln P/pt | lin z (logit) |\n|---|---|---|---|---|---|---|---|' : '  modifier     cost   win pp/pt      logit/pt        score/pt        drain/pt        no-vault dlnP   lin z');
    const W = {};
    for (const id of Object.keys(PACT_COST)) {
      const one = rs.filter(r => Object.keys(r.pk).length === 1 && r.pk[id]); if (!one.length) continue;
      const g = key => pool(one.map(r => r.per[key] && { m: r.per[key].m, s: se(r.per[key]) }).filter(Boolean));
      const L = pool(one.map(r => ({ m: r.dl, s: r.sl / 1.96 }))), r1 = one.find(r => r.pk[id] === 1), r3 = one.find(r => r.pk[id] === 3);
      const z = r1 && r3 ? (r1.dl - r3.dl) / Math.hypot(r1.sl / 1.96, r3.sl / 1.96) : NaN;
      W[id] = L; const c = [id, PACT_COST[id], f(g('win'), 1, 100), f(L), f(g('score')), f(g('drain'), 2), f(pool(one.filter(r => r.noVault).map(r => ({ m: r.noVault.dln, s: r.noVault.h / 1.96 }))), 3), isNaN(z) ? '-' : z.toFixed(1)];
      console.log(md ? `| ${c.join(' | ')} |` : '  ' + c.map((x, i) => String(x).padEnd(i ? 15 : 12)).join(' '));
    }
    for (const r of rs.filter(r => Object.keys(r.pk).length > 1)) {
      let pm = 0, pv = 0; for (const k in r.pk) { const w = W[k]; if (!w) { pm = NaN; break; } const p = r.pk[k] * PACT_COST[k]; pm += w.m * p; pv += (w.s * p) ** 2; }
      console.log(`  combo ${r.pact} (${r.pts} pt): observed logit ${(r.dl * r.pts).toFixed(2)} ±${(r.sl * r.pts).toFixed(2)}, sum of singles ${pm.toFixed(2)} ±${(1.96 * Math.sqrt(pv)).toFixed(2)}`);
    }
  }
}
if (arg('--analyze')) { analyze(arg('--analyze').split(','), flag('--md')); process.exit(0); }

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
      if (OUT && COMPACT && results.length % 40 === 0) fs.writeFileSync(OUT + '.part', JSON.stringify({ tool: 'botbatch', partial: true, args: A, compact: true, runs: results.map(compact) }));   // night 2026-11-01: a partial file survives a stopped batch
      process.stderr.write(`\r${results.length}/${jobs.length} runs, ${((Date.now() - t0) / 1000).toFixed(0)} s   `);
    }
  }));
  await browser.close();
  results.sort((a, b) => [a.persona.name, a.weapon, a.pactLabel, a.biome || 0, a.src || '', a.seed].join() < [b.persona.name, b.weapon, b.pactLabel, b.biome || 0, b.src || '', b.seed].join() ? -1 : 1);
  table(results);
  const errs = results.filter(r => r.errors); if (errs.length) console.log(`\nPAGE ERRORS in ${errs.length} runs: ${errs[0].errors[0]}`);
  if (OUT) {
    fs.writeFileSync(OUT, JSON.stringify({ tool: 'botbatch', created: new Date().toISOString(), args: A, compact: COMPACT || undefined,
      runs: results.map(r => COMPACT ? compact(r) : Object.assign({}, r, { log: r.log ? Object.assign({}, r.log, { bot: true, persona: r.persona, src: r.src }) : null })) }));
    console.log(`\nwrote ${OUT} (${results.length} runs)`);
  }
})().catch(e => { console.error('CRASH', e); process.exit(2); });
