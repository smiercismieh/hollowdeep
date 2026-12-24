// HD-099 (2026-12-24): two pages, a real WebRTC link on this machine with made-up lag, host and guest both played by bots, real time.
//   node prototypes/hd099/link.js [--ms 40] [--jitter 15] [--loss 0.02] [--secs 120] [--pair blade+bow] [--seed 1] [--shots DIR] [--code]   (--ms is one way; --code = through the public broker)
const path = require('path'), { chromium } = require('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const sim = { ms: +arg('--ms', '40'), jitter: +arg('--jitter', '15'), loss: +arg('--loss', '0.02') }, secs = +arg('--secs', '120'), [w0, w1] = arg('--pair', 'blade+bow').split('+'), seed = +arg('--seed', '1'), shots = arg('--shots', ''), god = process.argv.includes('--god'), speed = +arg('--speed', '1'), vars = arg('--variants', ',').split(',');
const file = 'file://' + path.resolve(process.env.HD_DIST || path.join(__dirname, '../../dist/hollowdeep.html'));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader'] }), pages = []; let errs = 0; const seen = {};
  // --speed N runs both ends N times faster (the lag then weighs N times more); --variants a,b = weapon variants of host and guest; --god keeps both alive; --at '{"b":2,"at":"boss"}' = start there (labJump)
  for (const [i, w] of [w0, w1].entries()) {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); pages.push(p);
    p.on('pageerror', e => { errs++; const k = (i ? 'GUEST ' : 'HOST ') + e.message + ' ' + (e.stack || '').split('\n').slice(1, 6).map(s => s.trim().replace(/file:.*html/, '')).join(' < '); if (!seen[k]) console.log('ERR', k); seen[k] = (seen[k] || 0) + 1; });
    await p.goto(file);
    await p.evaluate(({ w, sim, i, code, speed, v }) => { HD.Save.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; HD.setWeapon(w); HD.goHub(); HD.G.timeScale = speed; if (v) chosenVariant = () => v; HD.Net.sim = sim; if (!code) HD.Net.noIce = true; HD.CoopUI.joining = !!i; }, { w, sim, i, speed, v: vars[i], code: process.argv.includes('--code') });
  }
  const [H, C] = pages;
  if (process.argv.includes('--code')) {
    await H.evaluate(() => { HD.Net.onOpen = HD.netHost; HD.Net.host(); }); await H.waitForFunction(() => /Waiting/.test(HD.Net.status) || HD.Net.error, null, { timeout: 15000 });
    const code = await H.evaluate(() => HD.Net.code || HD.Net.error); console.log('code', code); await C.evaluate(c => { HD.Net.onOpen = HD.netGuest; HD.Net.join(c); }, code);
  } else {
    await H.evaluate(() => { HD.Net.onOpen = HD.netHost; }); await C.evaluate(() => { HD.Net.onOpen = HD.netGuest; });
    const o = await C.evaluate(() => HD.Net.offer()), a = await H.evaluate(o => HD.Net.answer(o), o); await C.evaluate(a => HD.Net.accept(a), a);
  }
  await H.waitForFunction(() => HD.NS.mate || HD.Net.error, null, { timeout: 25000 }); console.log('linked; guest says', JSON.stringify(await H.evaluate(() => HD.NS.mate || HD.Net.error)));
  await H.evaluate(({ god, at }) => { HD.setPersona({ name: 'm20', miss: 0.2, uptime: 0.8, reaction: 0.25, upPeriod: 2, seed: 7 }); HD.setBot(true); HD.netHostStart(); HD.setGod(god); if (at) labJump(at); }, { god, at: JSON.parse(arg('--at', 'null')) });
  await C.evaluate(() => { HD.NS.botOn({ name: 'm20', miss: 0.2, uptime: 0.8, reaction: 0.25, upPeriod: 2, seed: 77 }); });
  if (!shots) for (const p of pages) await p.evaluate(() => { render = () => {}; });   // the software renderer is far too slow for a fair clock
  const t0 = Date.now(), look = () => { const G = HD.G, p = i => { const q = HD.heroBody(i); return q ? [Math.round(q.x), Math.round(q.y), Math.round(q.hp), q.dead ? 'dead' : ''].join(',') : '-'; };
    return { st: G.state, biome: G.biome, ch: G.chamber, room: G.room.kind + ':' + G.room.phase, foes: G.enemies.length, h0: G.coop ? p(0) : '-', h1: G.coop ? p(1) : '-', boons: G.coop ? [0, 1].map(i => HD.withHero(i, () => G.boons.length)).join('/') : '', rtt: Math.round(HD.Net.rtt), err: HD.Net.error }; };
  const errPos = []; let n = 0;
  while ((Date.now() - t0) / 1000 < secs) {
    await new Promise(r => setTimeout(r, 1000)); const [h, g] = await Promise.all([H.evaluate(look), C.evaluate(look)]); n++;
    if (n % 10 === 0) console.log(n + 's', 'HOST', JSON.stringify(h), '\n     GUEST', JSON.stringify(g));
    if (shots && n % 10 === 5) { await H.screenshot({ path: `${shots}/h${n}.png` }); await C.screenshot({ path: `${shots}/g${n}.png` }); }
    if (h.st === 'dead' || h.st === 'complete' || h.err || g.err) { await new Promise(r => setTimeout(r, 1500)); if (shots) { await C.screenshot({ path: `${shots}/gend.png` }); } console.log('END', JSON.stringify(await H.evaluate(look)), JSON.stringify(await C.evaluate(look))); break; }
  }
  const s = await H.evaluate(() => ({ s: HD.NS.stat, sent: HD.Net.sent, big: HD.Net.big, snap: HD.Net.snapBytes, snapMax: HD.Net.snapMax, bytes: HD.Net.bytes, t: HD.G.coop && HD.G.coop.tally })), g = await C.evaluate(() => ({ s: HD.NS.stat, bytes: HD.Net.bytes })), T = (Date.now() - t0) / 1000;
  console.log('snapshot mean', Math.round(s.snap / s.s.n), 'B, max', s.snapMax, 'per s', (s.s.n / T).toFixed(1), '| host up', Math.round(s.bytes / T / 1024), 'KB/s, over 1500 B', Math.round(100 * s.big / s.s.n) + '%, guest up', Math.round(g.bytes / T / 1024), 'KB/s');
  console.log('guest correction px: mean', (g.s.fix / Math.max(1, g.s.fixN)).toFixed(2), 'max', g.s.fixMax.toFixed(1), '| blows dodged in the grace', s.s.saved, '| tally', JSON.stringify(s.t));
  console.log(errs ? errs + ' errors ' + JSON.stringify(Object.values(seen)) : 'no errors'); await b.close();
})();
