// scene list for HD-077
const B = ['crypt', 'cinder', 'root', 'court'];
const FOE = ['husk', 'thrall', 'stalker', 'oathknight'];
const S = [];
const add = (id, body) => S.push({ id, run: `() => { const A = AUD; ${body} }` });
const R = `const roi = { x: 460, y: 250, w: 360, h: 240 }, zroi = { x: 580, y: 300, w: 140, h: 110 };`;
const RW = `const roi = { x: 400, y: 200, w: 480, h: 330 }, zroi = { x: 560, y: 290, w: 160, h: 120 };`;
const solo = (id, w, v, tal, setup, action, n, k, off = "['P']", roi = R, first = 0) => B.forEach((bn, b) => add(`${id}__${bn}`,
  `${roi} const p = A.base('${w}', ${v ? `'${v}'` : 'null'}, ${tal || 'null'}, ${b}); const foe = A.foe('${FOE[b]}', 760, 380, { hp: 9999, maxHp: 9999 }); ${setup || ''} ${action}
   return A.out(A.track(roi, ${n}, ${k}, ${off}, zroi, ${first})); `));
// ---- 1. player skills
solo('blade_atk', 'blade', null, null, '', `A.aim(760,380); A.press('atk'); A.hold('atk', true);`, 14, 2);
solo('blade_spec', 'blade', null, null, '', `A.aim(760,380); A.press('spec');`, 24, 2, "['P']", RW);
solo('dash', 'blade', null, null, '', `A.move(1,0); A.press('dash'); A.hold('dash', true);`, 12, 2, "['P']", RW);
solo('rogue_atk', 'blade', 'rogue', null, '', `A.aim(760,380); A.press('atk'); A.hold('atk', true);`, 14, 2);
solo('rogue_spec', 'blade', 'rogue', null, '', `A.aim(760,380); A.press('spec');`, 24, 4, "['P']", RW);
solo('maul_atk', 'blade', 'maul', null, '', `A.aim(760,380); A.press('atk'); A.hold('atk', true);`, 30, 2);
solo('maul_spec', 'blade', 'maul', null, '', `A.aim(800,380); A.press('spec');`, 30, 2, "['P']", RW);
solo('bow_charge', 'bow', null, null, '', `A.aim(760,380); A.press('atk'); A.hold('atk', true);`, 14, 4);
solo('bow_shot', 'bow', null, null, '', `A.aim(760,380); A.press('atk'); A.hold('atk', true); A.step(70); A.hold('atk', false);`, 12, 1, "['P']", RW);
solo('bow_spec', 'bow', null, null, '', `A.aim(760,380); A.press('spec');`, 16, 1, "['P']", RW);
solo('volley_planted', 'bow', 'volley', null, '', `A.aim(820,330); for (let i=0;i<6;i++){ A.aim(780+i*12, 320+i*14); A.press('atk'); A.step(14);} A.step(30);`, 1, 1, "['P']", RW);
solo('volley_recall', 'bow', 'volley', null, '', `for (let i=0;i<6;i++){ A.aim(780+i*12, 320+i*14); A.press('atk'); A.step(14);} A.step(20); A.aim(640,380); A.press('spec');`, 20, 2, "['P']", RW);
solo('rain_spec', 'bow', 'rain', null, '', `A.aim(770,380); A.press('spec');`, 30, 6, "['P']", RW);
solo('staff_atk', 'staff', null, null, '', `A.aim(760,380); A.press('atk'); A.hold('atk', true);`, 20, 2, "['P']", RW);
solo('staff_rune', 'staff', null, null, `p.staff.charge = 12;`, `A.aim(760,380); A.press('spec');`, 26, 2, "['P']", RW);
solo('glyphs', 'staff', 'glyphs', null, `p.staff.charge = 12;`, `for (const [x,y] of [[720,320],[760,430],[820,370]]) { p.staff.charge = 12; p.specialCd = 0; A.aim(x,y); A.press('spec'); A.step(10);} A.step(40);`, 6, 6, "['P']", RW);
solo('binder_demon', 'staff', 'summoner', null, `p.staff.charge = 12;`, `A.aim(720,380); A.press('spec');`, 30, 4, "['P']", RW);
// talents (the HD-076 tells), isolated as T and as everything the player draws
const T = (id, w, v, tal, setup, action, n, k, roi = R) => { solo(`tal_${id}`, w, v, tal, setup, action, n, k, "['T']", roi); };
T('epicentre', 'blade', 'maul', "[null,'epicentre',null]", '', `A.aim(800,380); A.press('spec');`, 12, 2, RW);
T('footwork', 'blade', null, "[null,null,'footworkGuard']", '', `A.move(1,0); A.press('dash'); A.hold('dash', true);`, 12, 2, RW);
T('ward_ready', 'staff', null, "[null,null,'chargeWard']", `p.staff.charge = 12;`, ``, 1, 1);
T('ward_cd', 'staff', null, "[null,null,'chargeWard']", `p.staff.charge = 6; p.wardAt = G.clock - 2.2;`, ``, 1, 1);
T('bond', 'staff', 'summoner', "[null,null,'bloodBond']", `p.staff.charge = 12;`, `A.aim(720,380); A.press('spec'); A.step(30); tellBondHit(p);`, 4, 4, RW);
T('raincloak', 'bow', 'rain', "[null,null,'rainCloak']", '', `A.aim(660,390); A.press('spec');`, 20, 6, RW);
solo('armor_rim', 'blade', null, null, '', `A.aim(760,380); A.press('atk'); A.hold('atk', true); A.step(4);`, 1, 1);
// ---- 2. boons
const bo = (id, w, boons, action, n, k, roi = RW, setup = '') => solo(`boon_${id}`, w, null, null, boons.map(x => `A.boon('${x}');`).join('') + setup, action, n, k, "['P']", roi);
const hits = `A.aim(760,380); for (let i=0;i<4;i++){ A.press('atk'); A.step(14);} `;
bo('burn', 'blade', ['searing_edge'], hits, 16, 3);
bo('frost', 'blade', ['frostbite'], hits, 16, 3);
bo('chain', 'blade', ['static_strike'], `A.foe('${'husk'}', 820, 330, {hp:9999,maxHp:9999}); A.foe('husk', 830, 440, {hp:9999,maxHp:9999}); ` + hits, 16, 2);
bo('wake', 'blade', ['blazing_wake'], `A.move(1,0); A.press('dash'); A.hold('dash', true);`, 16, 3);
bo('glacial', 'blade', ['glacial_step'], `A.move(1,0); A.press('dash'); A.hold('dash', true);`, 16, 3);
bo('dashstrike', 'blade', ['dash_strike'], `A.move(1,0); A.press('dash'); A.hold('dash', true);`, 16, 2);
bo('featherlight', 'blade', ['featherlight'], `A.move(1,0); A.press('dash'); A.hold('dash', true);`, 16, 2);
bo('souldrain', 'blade', ['soul_drain'], `A.move(1,0); A.press('dash'); A.hold('dash', true);`, 16, 2);
bo('cinderburst', 'blade', ['cinder_burst'], `A.aim(760,380); A.press('spec');`, 20, 2);
bo('hoarfrost', 'blade', ['hoarfrost'], `A.aim(760,380); A.press('spec');`, 20, 2);
bo('overcharge', 'blade', ['overcharge'], `A.aim(760,380); A.press('spec');`, 20, 2);
bo('updraft', 'blade', ['updraft'], `A.aim(760,380); A.press('spec');`, 20, 2);
bo('reaping', 'blade', ['reaping'], `A.aim(760,380); A.press('spec');`, 20, 2);
bo('galeforce', 'blade', ['gale_force'], hits, 16, 2);
bo('heavyhand', 'blade', ['heavy_hand'], hits, 16, 2);
bo('thermal', 'blade', ['searing_edge', 'frostbite', 'thermal_shock'], hits, 16, 2);
bo('arcfurnace', 'blade', ['searing_edge', 'static_strike', 'arc_furnace'], hits, 16, 2);
bo('supercond', 'blade', ['frostbite', 'static_strike', 'superconductor'], hits, 16, 2);
bo('pyre', 'blade', ['searing_edge', 'reaping', 'funeral_pyre'], `foe.hp = 1; A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 }); A.aim(760,380); A.press('atk');`, 16, 2);
// ---- 3. hit, crit, kill, hurt
solo('hit', 'blade', null, null, '', `A.aim(760,380); A.press('atk'); A.step(6);`, 10, 2, "['X','N']");
solo('crit', 'blade', null, null, `G.stats.critChance = 1;`, `A.aim(760,380); A.press('atk'); A.step(6);`, 10, 2, "['X','N']");
solo('kill', 'blade', null, null, `foe.hp = 1; A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 });`, `A.aim(760,380); A.press('atk'); A.step(6);`, 14, 2, "['X','N']", RW);
B.forEach((bn, b) => add(`hurt__${bn}`, `${R} const p = A.base('blade', null, null, ${b}); HD.setGod(false); p.hp = 999; p.maxHp = 999; A.keepFlash = true;
  hurtPlayer(12, 720, 380); const r = A.out(A.track(roi, 10, 2, ['X','N'], zroi)); A.keepFlash = false; HD.setGod(true); return r; `));
module.exports = S;
if (require.main === module) console.log(S.length, 'scenes');
