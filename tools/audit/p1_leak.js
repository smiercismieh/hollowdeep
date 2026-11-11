// Audit P1 (HD-088), topic 9: does a bot run depend on what ran before it in the same page?
// Read only: plays dist/hollowdeep.html with the same calls as `tests/regression.js --balance` (reaction 0.25 / 99, seeds 201-203,
// three weapons) and compares four conditions for every job:
//   fresh    one new browser context per job (what tools/botbatch.js does)
//   shared   all 18 jobs one after another in ONE page, in the order of the --balance table
//   reverse  the same page-sharing, jobs in reverse order
//   repeat   the first job three times in a row in one page
//   reset    as shared, but the bot's own page-global state (Bot.rng, Bot.strafe, Bot.strafeT in src/14_bot.js) is put back to its
//            start value before every job, from outside (what 18b_lab.js does for a bench scene). Tests whether that state is the leak.
//   reset2   as reset, plus the bot's input record (Bot.src) and its navigation cache (Bot.nav)
// A job's result = end state, place, run time, boss times, damage taken per combat room (from the run log).
//   node tools/audit/p1_leak.js [--out docs/audit/data/p1-leak.json]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const FILE = 'file://' + path.join(ROOT, 'dist', 'hollowdeep.html');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
const OUT = arg('--out');

const JOBS = [];
for (const weapon of ['blade', 'bow', 'staff']) for (const reaction of [0.25, 99]) for (const seed of [201, 202, 203]) JOBS.push({ weapon, reaction, seed });

// the body of the --balance loop (tests/regression.js), plus numbers read from the run log
const playInPage = ([weapon, reaction, seed, reset]) => {
  HD.setManual(true);
  if (reset) { Bot.rng = new RNG(99); Bot.strafe = 1; Bot.strafeT = 0; }
  if (reset === 2) { Object.assign(Bot.src, { mx: 0, my: 0, aimX: 640, aimY: 360, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 }); Object.assign(Bot.nav, { arena: null, goal: -1, field: null }); }   // top-level consts of the game script are visible here
  HD.Save.reset(); HD.Save.data.embers = 300; HD.buyUpgrade('arsenal'); HD.buyUpgrade('sorcery'); HD.setWeapon(weapon);
  HD.newRun(seed); HD.G.state = 'play'; HD.setGod(false); HD.setBot(true, reaction);
  const G = HD.G; for (let i = 0; i < 60 * 1500 && G.state !== 'dead' && G.state !== 'complete'; i++) HD.step(1);
  const log = HD.RunLog.cur || HD.RunLog.load(HD.RunLog.key).slice(-1)[0] || {};
  const cb = (log.rooms || []).filter(r => r && r.kind === 'combat' && r.clearT !== undefined);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  return { state: G.state, at: `${G.biome}:${G.room.kind}${G.room.kind === 'combat' ? G.chamber : ''}`, time: Math.round(G.time),
    bosses: (G.bossTimes || []).map(t => t === null ? null : Math.round(t)), rooms: cb.length,
    dmg: avg(cb.map(r => r.dmg || 0)), clear: avg(cb.map(r => r.clearT)) };
};
const key = r => JSON.stringify([r.state, r.at, r.time, r.bosses]);

(async () => {
  const browser = await chromium.launch();
  const newPage = async () => { const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), pg = await ctx.newPage(); await pg.goto(FILE + '?seed=5'); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300); return { ctx, pg }; };
  const run = (pg, j, reset) => pg.evaluate(playInPage, [j.weapon, j.reaction, j.seed, reset || 0]);

  const fresh = [], fresh2 = [];
  for (const j of JOBS) { const { ctx, pg } = await newPage(); fresh.push(await run(pg, j)); await ctx.close(); }
  for (const j of JOBS) { const { ctx, pg } = await newPage(); fresh2.push(await run(pg, j)); await ctx.close(); }
  const shared = []; { const { ctx, pg } = await newPage(); for (const j of JOBS) shared.push(await run(pg, j)); await ctx.close(); }
  const reverse = new Array(JOBS.length); { const { ctx, pg } = await newPage(); for (let i = JOBS.length - 1; i >= 0; i--) reverse[i] = await run(pg, JOBS[i]); await ctx.close(); }
  const repeat = []; { const { ctx, pg } = await newPage(); for (let i = 0; i < 3; i++) repeat.push(await run(pg, JOBS[0])); await ctx.close(); }
  const reset = []; { const { ctx, pg } = await newPage(); for (const j of JOBS) reset.push(await run(pg, j, 1)); await ctx.close(); }
  const reset2 = []; { const { ctx, pg } = await newPage(); for (const j of JOBS) reset2.push(await run(pg, j, 2)); await ctx.close(); }
  await browser.close();

  const f = r => `${r.state.padEnd(8)} ${r.at.padEnd(9)} ${String(r.time).padStart(5)} s  dmg/room ${r.dmg === null ? '-' : r.dmg.toFixed(1).padStart(5)}`;
  let same = { fresh2: 0, shared: 0, reverse: 0, reset: 0, reset2: 0 };
  console.log('job                      | fresh                                  | = fresh again | shared page (table order)              | shared page (reverse order)');
  JOBS.forEach((j, i) => {
    const e = k => key(fresh[i]) === key(k);
    if (e(fresh2[i])) same.fresh2++; if (e(shared[i])) same.shared++; if (e(reverse[i])) same.reverse++; if (e(reset[i])) same.reset++; if (e(reset2[i])) same.reset2++;
    console.log(`${j.weapon.padEnd(5)} ${j.reaction > 1 ? 'no-dodge' : 'dodge   '} ${j.seed} | ${f(fresh[i])} | ${e(fresh2[i]) ? 'same' : 'DIFF'}          | ${e(shared[i]) ? 'same     ' : 'DIFFERENT'} ${f(shared[i])} | ${e(reverse[i]) ? 'same     ' : 'DIFFERENT'} ${f(reverse[i])}`);
  });
  console.log(`\nidentical to the fresh-page result: fresh again ${same.fresh2}/${JOBS.length}, shared ${same.shared}/${JOBS.length}, reverse ${same.reverse}/${JOBS.length}, shared with Bot.rng / strafe reset ${same.reset}/${JOBS.length}, also Bot.src and Bot.nav reset ${same.reset2}/${JOBS.length}`);
  console.log('first job three times in one page: ' + repeat.map(f).join('  |  '));
  if (OUT) { fs.writeFileSync(path.resolve(ROOT, OUT), JSON.stringify({ tool: 'p1_leak', created: new Date().toISOString(), jobs: JOBS, fresh, fresh2, shared, reverse, reset, reset2, repeat, same }, null, 1)); console.log('wrote ' + OUT); }
})().catch(e => { console.error('CRASH', e); process.exit(2); });
