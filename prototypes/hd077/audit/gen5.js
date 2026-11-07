// specific covering cases: a player effect drawn over one threat
const S = [];
const RO = `const roi = { x: 470, y: 250, w: 380, h: 260 };`;
const add = (id, b, body) => S.push({ id, run: `() => { const A = AUD; ${RO} ${body} }` });
// 1. a Cinder Thrall's death blast under its own kill burst (the thrall dies next to you)
add('case_thrall_kill__cinder', 1, `const p = A.base('blade', null, null, 1); const f = A.foe('thrall', 700, 380, { hp: 1, maxHp: 60 }); A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 });
  A.aim(700,380); A.press('atk'); HD.step(7); A.teleAll = () => {};
  const out = []; let worst = null; for (let i = 0; i < 6; i++) { if (i) HD.step(2); const o = A.occl(roi, 'P'); out.push(o.signalLeft);
    if (!worst || o.signalLeft < worst.o.signalLeft) { A.render([]); worst = { o, i, img: A.png(roi), z: A.png({x:640,y:330,w:130,h:100},3) }; A.render(['P']); worst.noP = A.png(roi); } }
  return { worst: worst.o, at: worst.i, curve: out, images: [{ tag: 'occl', url: worst.img }, { tag: 'occl_noP', url: worst.noP }, { tag: 'z3', url: worst.z }] };`);
// 2. a hazard under a Staff rune / a Glyph, and a Brute slam under the rain, in two biomes
for (const [bn, b] of [['crypt', 0], ['court', 3]]) {
  add(`case_rune_on_hazard__${bn}`, b, `const p = A.base('staff', null, null, ${b}); p.staff.charge = 12; A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 });
    A.aim(720,380); A.press('spec'); HD.step(30); A.teleAll = () => {}; G.hazards.length = 0; A.hazard(740, 400, 64, 'hex'); const o = A.occl(roi, 'P');
    A.render([]); const i1 = A.png(roi); A.render(['P']); const i2 = A.png(roi); return { o, images: [{ tag: 'occl', url: i1 }, { tag: 'occl_noP', url: i2 }] };`);
  add(`case_slam_under_rain__${bn}`, b, `const p = A.base('bow', 'rain', [null,null,'rainCloak'], ${b}); const br = A.foe('brute', 700, 330, { hp: 9999, maxHp: 9999 });
    A.aim(690,380); A.press('spec'); HD.step(40); A.tele(br); const o = A.occl(roi, 'P'); const oT = A.occl(roi, 'T');
    A.render([]); const i1 = A.png(roi); A.render(['P']); const i2 = A.png(roi); return { o, oT, images: [{ tag: 'occl', url: i1 }, { tag: 'occl_noP', url: i2 }] };`);
  add(`case_slam_under_epicentre__${bn}`, b, `const p = A.base('blade', 'maul', [null,'epicentre',null], ${b}); const br = A.foe('brute', 720, 330, { hp: 9999, maxHp: 9999 });
    A.aim(800,380); A.press('spec'); HD.step(14); A.tele(br); const o = A.occl(roi, 'T');
    A.render([]); const i1 = A.png(roi); A.render(['T']); const i2 = A.png(roi); return { o, images: [{ tag: 'occl', url: i1 }, { tag: 'occl_noT', url: i2 }] };`);
  // 3. a Bonecaller shot crossing the Blade's spin
  add(`case_shot_through_spin__${bn}`, b, `const p = A.base('blade', null, null, ${b}); const bc = A.foe('bonecaller', 980, 380, { hp: 9999, maxHp: 9999 }); A.foe('husk', 760, 380, { hp: 9999, maxHp: 9999 });
    A.tele(bc); bc.t = bc.def.cfg.aimTime - 0.02; HD.step(16); A.aim(760,380); A.press('spec'); A.teleAll = () => {};
    let worst = null; const out = []; for (let i = 0; i < 10; i++) { HD.step(2); if (!G.projectiles.length) continue; const o = A.occl(roi, 'P'); out.push(o.signalLeft);
      if (!worst || o.signalLeft < worst.o.signalLeft) { A.render([]); worst = { o, img: A.png(roi) }; A.render(['P']); worst.noP = A.png(roi); } }
    return worst ? { worst: worst.o, curve: out, images: [{ tag: 'occl', url: worst.img }, { tag: 'occl_noP', url: worst.noP }] } : { none: 1 };`);
}
module.exports = S;
