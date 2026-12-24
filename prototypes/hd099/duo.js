// HD-099 (2026-12-24): solo against co-op, both heroes played by the bot, full runs from the crypt. One fresh page per run.
//   node prototypes/hd099/duo.js [--seeds 1-12] [--pairs blade+bow,blade+blade] [--solo blade,bow] [--persona m20|expert|m30] [--limit S] [--cfg JSON] [--jobs N]
// Per row: how far (rooms won, bosses), clear time per combat room, damage taken per hero and room, falls, wipes. --cfg is merged into CONFIG.coop.
const path = require('path'), { chromium } = require('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const [s0, s1] = arg('--seeds', '1-12').split('-').map(Number), seeds = Array.from({ length: (s1 || s0) - s0 + 1 }, (_, i) => s0 + i);
const personas = { expert: { name: 'expert' }, m20: { name: 'm20', miss: 0.2, uptime: 0.8 }, m30: { name: 'm30', miss: 0.3, uptime: 0.8 } }, persona = personas[arg('--persona', 'm20')];
const cfg = JSON.parse(arg('--cfg', '{}')), limit = +arg('--limit', '1500'), file = 'file://' + path.resolve(process.env.HD_DIST || path.join(__dirname, '../../dist/hollowdeep.html'));
const arms = [...arg('--solo', 'blade,bow').split(',').filter(Boolean).map(w => ({ w })), ...arg('--pairs', 'blade+bow').split(',').filter(Boolean).map(x => ({ w: x.split('+')[0], m: x.split('+')[1] }))];
(async () => {
  const b = await chromium.launch(), jobs = arms.flatMap(a => seeds.map(seed => ({ a, seed }))), out = new Map(arms.map(a => [a, []])); let errs = 0;
  const work = async () => {
    for (let j; (j = jobs.shift());) {
      const cx = await b.newContext(), p = await cx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', JSON.stringify(j), e.message, (e.stack || '').split('\n').slice(1, 5).join(' <')); });
      await p.goto(file);
      out.get(j.a).push(await p.evaluate(({ a, seed, persona, cfg, limit }) => {
        const G = HD.G; HD.setManual(true); HD.Save.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; HD.setPersona(Object.assign({ reaction: 0.25, uptime: 1, upPeriod: 2, seed: seed + 7 }, persona)); HD.setBot(true);
        Object.assign(HD.CONFIG.coop, cfg);
        if (a.m) HD.coopStart({ weapon: a.w, seed, mate: { weapon: a.m, persona: Object.assign({ reaction: 0.25, uptime: 1, upPeriod: 2, seed: seed + 77 }, persona) } });
        else { HD.setWeapon(a.w); HD.newRun(seed); G.state = 'play'; }
        const clears = [], dmg = [0, 0], hpAt = [G.player.hp, 0]; let fight = 0, was = '', boss = 0, bosses = [], n = 0, last = [G.player.hp, a.m ? HD.heroBody(1).hp : 0], stuck = 0;
        for (; n < limit * 60 && G.state !== 'dead' && G.state !== 'complete'; n++) {
          const f = G.room.kind === 'combat' && G.room.phase === 'fighting', bo = G.room.kind === 'boss' && G.bossDefeatT < 0;
          HD.step(1);
          for (let i = 0; i < (a.m ? 2 : 1); i++) { const hp = a.m ? HD.heroBody(i).hp : G.player.hp; if (hp < last[i] && (f || bo)) dmg[i] += last[i] - hp; last[i] = hp; }
          if (f) { fight++; if (G.room.phase !== 'fighting') { clears.push(fight / 60); fight = 0; } } else fight = 0;
          if (bo) { boss++; if (G.bossDefeatT >= 0) { bosses.push(boss / 60); boss = 0; } }
          if (!Number.isFinite(G.player.x) || G.coop && G.coop.cur !== 0) throw new Error('bad state');
        }
        return { seed, state: G.state, biome: G.biome, rooms: clears.length, clears, bosses, dmg, downs: a.m ? G.coop.tally.map(t => t.downs) : [G.state === 'dead' ? 1 : 0], dealt: a.m ? G.coop.tally.map(t => Math.round(t.dealt)) : [], t: n / 60, at: G.room.kind + ':' + G.room.phase };
      }, { a: j.a, seed: j.seed, persona, cfg, limit }).catch(e => { errs++; console.log('FAIL', JSON.stringify(j), e.message.slice(0, 400)); return null; }));
      await cx.close();
    }
  };
  await Promise.all(Array.from({ length: +arg('--jobs', '8') }, work)); await b.close();
  const mean = x => x.length ? x.reduce((a, c) => a + c, 0) / x.length : NaN, rows = [];
  for (const [a, rs0] of out) { const rs = rs0.filter(Boolean), H = a.m ? 2 : 1, cr = k => rs.flatMap(r => r.clears.slice(k * 6, k * 6 + 6));
    rows.push({ arm: a.m ? a.w + '+' + a.m : a.w, runs: rs.length, won: rs.filter(r => r.state === 'complete').length, stuck: rs.filter(r => r.state === 'play' || r.state === 'boon').length, 'rooms won': mean(rs.map(r => r.rooms)).toFixed(1), bosses: mean(rs.map(r => r.bosses.length)).toFixed(2),
      'clear b1': mean(cr(0)).toFixed(1), 'clear b2': mean(cr(1)).toFixed(1), 'clear b3': mean(cr(2)).toFixed(1), Warden: mean(rs.map(r => r.bosses[0]).filter(Boolean)).toFixed(0), Kiln: mean(rs.map(r => r.bosses[1]).filter(Boolean)).toFixed(0),
      'dmg/hero/room': (rs.reduce((s, r) => s + r.dmg.reduce((x, y) => x + y, 0), 0) / H / Math.max(1, rs.reduce((s, r) => s + r.rooms + r.bosses.length, 0))).toFixed(1), falls: mean(rs.map(r => r.downs.reduce((x, y) => x + y, 0))).toFixed(1), 'dealt share': a.m ? rs.map(r => r.dealt).reduce((x, y) => [x[0] + y[0], x[1] + y[1]], [0, 0]).map((v, i, A) => Math.round(100 * v / (A[0] + A[1]))).join('/') : '' }); }
  console.table(rows); for (const [a, rs] of out) for (const r of rs) if (r && (r.state === 'play' || r.state === 'boon')) console.log('STUCK', JSON.stringify(a), r.seed, r.at, 'biome', r.biome, 'rooms', r.rooms);
  console.log(errs ? errs + ' errors' : 'no errors');
})();
