// reference: foe telegraphs, shots and bosses, measured the same way (F group on vs off)
const B = ['crypt', 'cinder', 'root', 'court'];
const FOES = [['husk', 'brute', 'elite', 'swarmer', 'bonecaller'], ['thrall', 'bulwark', 'bonecaller'], ['stalker', 'sporecap', 'lasher'], ['oathknight', 'lancer']];
const S = [];
const R = `const roi = { x: 440, y: 240, w: 400, h: 280 };`;
B.forEach((bn, b) => {
  for (const t of FOES[b]) S.push({ id: `foe_${t}__${bn}`, run: `() => { const A = AUD; ${R} const p = A.base('blade', null, null, ${b});
    const e = A.foe('${t}', 760, 380); A.tele(e); const m = A.diff(roi, [], ['F']); return { peak: m, images: [{ tag: '1x', url: A.png(roi) }] }; }` });
  S.push({ id: `foe_hazard__${bn}`, run: `() => { const A = AUD; ${R} const p = A.base('blade', null, null, ${b}); A.hazard(700, 400, 64, 'hex'); const m = A.diff(roi, [], ['F']); return { peak: m, images: [{ tag: '1x', url: A.png(roi) }] }; }` });
  S.push({ id: `foe_bolt__${bn}`, run: `() => { const A = AUD; ${R} const p = A.base('blade', null, null, ${b}); HD.setGod(true);
    const e = A.foe('bonecaller', 900, 380); A.tele(e); e.t = e.def.cfg.aimTime - 0.02; let best = null;
    for (let i = 0; i < 12; i++) { HD.step(2); if (!G.projectiles.length) continue; const m = A.diff(roi, [], ['F']); if (!best || m.energy > best.energy) best = m; }
    return { peak: best, images: [{ tag: '1x', url: A.png(roi) }] }; }` });
});
// bosses: natural AI, keep the frame with the most threat energy over ~8 s
for (const [bn, b, boss] of [['crypt', 0, 'warden'], ['cinder', 1, 'kiln'], ['root', 2, 'thorn'], ['court', 3, 'king']]) S.push({ id: `boss_${boss}__${bn}`, run: `() => { const A = AUD;
  const roi = { x: 140, y: 100, w: 1000, h: 540 }; const p = A.base('blade', null, null, ${b}); p.x = p.px = 640; p.y = p.py = 520;
  startBossFight(); G.banner = null; G.particles.length = 0; let best = null, img = null; const list = [];
  for (let i = 0; i < 40; i++) { HD.step(12); if (p.x < 200 || p.x > 1080) { p.x = p.px = 640; } const m = A.diff(roi, [], ['F']); list.push(m.energy); if (!best || m.energy > best.energy) { best = m; img = A.png(roi); } }
  return { peak: best, curve: list, images: [{ tag: '1x', url: img }] }; }` });
module.exports = S;
