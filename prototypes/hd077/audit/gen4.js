// hit / crit / kill at the foe, fixed moments; zoom centred on the foe
const S = [];
const B = ['crypt', 'cinder', 'root', 'court'], FOE = ['husk', 'thrall', 'stalker', 'oathknight'];
const one = (id, setup, ticks) => B.forEach((bn, b) => S.push({ id: `${id}__${bn}`, run: `() => { const A = AUD;
  const p = A.base('blade', null, null, ${b}); const foe = A.foe('${FOE[b]}', 700, 380, { hp: 9999, maxHp: 9999 }); A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 });
  ${setup} A.aim(700,380); A.press('atk'); const imgs = [], ms = {};
  let t = 0; for (const k of ${JSON.stringify(ticks)}) { HD.step(k - t); t = k; const roi = { x: 600, y: 300, w: 200, h: 140 };
    ms['t' + k] = A.diff(roi, [], ['X', 'N']); imgs.push({ tag: 't' + k + '_1x', url: A.png(roi) }, { tag: 't' + k + '_z3', url: A.png({ x: 650, y: 320, w: 110, h: 90 }, 3) }); }
  return { ms, images: imgs }; }` }));
one('h_hit', ``, [7, 10, 16]);
one('h_crit', `G.stats.critChance = 1;`, [7, 10, 16]);
one('h_kill', `foe.hp = 1; foe.maxHp = 60;`, [7, 10, 16, 24]);
one('h_brute_kill', `foe.hp = 0; G.enemies.length = 0; const f2 = A.foe('thrall', 700, 380, { hp: 1, maxHp: 60 }); A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 });`, [7, 10, 16, 24]);
module.exports = S;
