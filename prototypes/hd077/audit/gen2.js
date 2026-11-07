// crowd scenes: foe wind-ups posed around the player, a hazard under the feet; how much of the threat signal is left under the player's effects
const B = ['crypt', 'cinder', 'root', 'court'];
const CROWD = [
  [['husk', 760, 360], ['husk', 540, 430], ['brute', 690, 500], ['swarmer', 560, 300], ['husk', 720, 270], ['bonecaller', 900, 250]],
  [['thrall', 760, 360], ['thrall', 540, 430], ['bulwark', 690, 500], ['swarmer', 560, 300], ['thrall', 720, 270], ['bonecaller', 900, 250]],
  [['stalker', 790, 360], ['husk', 540, 430], ['sporecap', 700, 500], ['stalker', 520, 300], ['husk', 720, 270], ['lasher', 900, 250]],
  [['oathknight', 740, 360], ['oathknight', 545, 430], ['lancer', 640, 540], ['husk', 560, 300], ['husk', 720, 270], ['lancer', 900, 250]],
];
const S = [];
const RO = `const roi = { x: 420, y: 210, w: 520, h: 360 };`;
const crowd = (id, w, v, tal, setup, action, n, k, pg = 'P') => B.forEach((bn, b) => S.push({ id: `occ_${id}__${bn}`, run: `() => { const A = AUD; ${RO}
  const p = A.base('${w}', ${v ? `'${v}'` : 'null'}, ${tal || 'null'}, ${b});
  for (const [t, x, y] of ${JSON.stringify(CROWD[b])}) A.foe(t, x, y, { hp: 9999, maxHp: 9999 });
  A.haz = () => { G.hazards.length = 0; A.hazard(p.x + 30, p.y + 20, 64, 'hex'); };
  ${setup || ''} ${action}
  const r = A.occlTrack(roi, ${n}, ${k}, '${pg}'); A.haz = null; return r; }` }));
crowd('idle', 'blade', null, null, '', ``, 1, 1);
crowd('blade_atk', 'blade', null, null, '', `A.aim(760,360); A.press('atk'); A.hold('atk', true);`, 10, 2);
crowd('blade_spec', 'blade', null, null, '', `A.aim(760,360); A.press('spec');`, 10, 2);
crowd('rogue_spec', 'blade', 'rogue', null, '', `A.aim(760,360); A.press('spec');`, 8, 4);
crowd('maul_atk', 'blade', 'maul', null, '', `A.aim(760,360); A.press('atk'); A.hold('atk', true); A.step(20);`, 10, 2);
crowd('maul_spec', 'blade', 'maul', null, '', `A.aim(800,380); A.press('spec');`, 12, 2);
crowd('bow_spec', 'bow', null, null, '', `A.aim(760,360); A.press('spec');`, 8, 2);
crowd('volley_recall', 'bow', 'volley', null, '', `for (let i=0;i<6;i++){ A.aim(700+i*20, 300+i*30); A.press('atk'); A.step(14);} A.aim(640,380); A.press('spec');`, 8, 2);
crowd('rain_spec', 'bow', 'rain', null, '', `A.aim(700,400); A.press('spec');`, 10, 6);
crowd('staff_rune', 'staff', null, null, `p.staff.charge = 12;`, `A.aim(700,400); A.press('spec');`, 12, 3);
crowd('glyphs', 'staff', 'glyphs', null, '', `for (const [x,y] of [[700,330],[600,440],[760,450]]) { p.staff.charge = 12; p.specialCd = 0; A.aim(x,y); A.press('spec'); A.step(10);} A.step(40);`, 4, 6);
crowd('binder_demon', 'staff', 'summoner', null, `p.staff.charge = 12;`, `A.aim(720,380); A.press('spec');`, 8, 4);
crowd('boon_cinder', 'blade', null, null, `A.boon('cinder_burst');`, `A.aim(760,360); A.press('spec');`, 10, 2);
crowd('boon_glacial', 'blade', null, null, `A.boon('glacial_step');`, `A.move(1,0); A.press('dash'); A.hold('dash', true);`, 10, 3);
crowd('tal_epicentre', 'blade', 'maul', "[null,'epicentre',null]", '', `A.aim(800,380); A.press('spec');`, 9, 2, 'T');
crowd('tal_footwork', 'blade', null, "[null,null,'footworkGuard']", '', `A.move(0,1); A.press('dash'); A.hold('dash', true); A.step(8);`, 6, 2, 'T');
crowd('tal_ward', 'staff', null, "[null,null,'chargeWard']", `p.staff.charge = 12;`, ``, 1, 1, 'T');
crowd('tal_bond', 'staff', 'summoner', "[null,null,'bloodBond']", `p.staff.charge = 12;`, `A.aim(700,420); A.press('spec'); A.step(20); tellBondHit(p);`, 3, 3, 'T');
crowd('tal_raincloak', 'bow', 'rain', "[null,null,'rainCloak']", '', `A.aim(650,390); A.press('spec');`, 8, 6, 'T');
module.exports = S;
