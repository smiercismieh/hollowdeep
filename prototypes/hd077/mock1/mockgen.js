// HD-077 mockup frames: topic x scene x option, 1:1 and 3x (node drv-mock.js)
const T = {
  floor: {
    opts: { T: { }, A: { M: { floorTop: true } }, B: { blend: { group: 'PF', a: 0.55 } }, C: { M: { floorTop: true }, blend: { group: 'PF', a: 0.75 } } },
    scenes: {
      rune: { zc: `[795,400]`, b: 0, w1: { x: 520, y: 265, w: 300, h: 210 }, wz: { x: 665, y: 347, w: 100, h: 76 }, set: `const p = A.base('staff', null, null, 0); p.staff.charge = 12; A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 });
        A.aim(720,380); A.press('spec'); HD.step(30); G.hazards.length = 0; A.hazard(745, 405, 64, 'hex'); const br = A.foe('brute', 610, 330, { hp: 9999, maxHp: 9999 }); A.tele(br);` },
      rain: { zc: `[G.player.x+20, G.player.y-20]`, b: 3, w1: { x: 530, y: 250, w: 300, h: 210 }, wz: { x: 625, y: 317, w: 100, h: 76 }, set: `const p = A.base('bow', 'rain', [null,null,'rainCloak'], 3); const br = A.foe('brute', 700, 330, { hp: 9999, maxHp: 9999 });
        A.aim(690,380); A.press('spec'); HD.step(40); A.tele(br);` },
      epi: { zc: `[G.player.x+20, G.player.y-10]`, c1: `[G.player.x, G.player.y]`, b: 0, w1: { x: 510, y: 275, w: 300, h: 210 }, wz: { x: 615, y: 337, w: 100, h: 76 }, set: `const p = A.base('blade', 'maul', [null,'epicentre',null], 0);
        for (const [t, x, y] of [['husk', 760, 360], ['husk', 540, 430], ['brute', 690, 470], ['husk', 720, 270]]) A.foe(t, x, y, { hp: 9999, maxHp: 9999 });
        A.aim(800,380); A.press('spec'); HD.step(14); A.teleAll();` },
      maulwind: { zc: `[G.player.x+10, G.player.y-5]`, c1: `[G.player.x, G.player.y-10]`, b: 1, w1: { x: 490, y: 275, w: 300, h: 210 }, wz: { x: 590, y: 342, w: 100, h: 76 }, set: `const p = A.base('blade', 'maul', null, 1);
        for (const [t, x, y] of [['thrall', 760, 360], ['thrall', 540, 430], ['bulwark', 690, 500], ['swarmer', 560, 300], ['thrall', 720, 270], ['bonecaller', 900, 250]]) A.foe(t, x, y, { hp: 9999, maxHp: 9999 });
        A.aim(760,360); A.press('atk'); A.hold('atk', true); HD.step(30); A.teleAll(); G.hazards.length = 0; A.hazard(p.x + 30, p.y + 20, 64, 'hex');` },
    },
  },
  bursts: {
    opts: { T: { }, A: { blend: { group: 'X', a: 0.6 } }, B: { blend: { group: 'BIG', a: 0.5 } }, C: { M: { shotsTop: true }, blend: { group: 'BIG', a: 0.5 } } },
    scenes: {
      shot: { zc: `(()=>{ const q=G.projectiles[0]; return q?[q.x-20,q.y-10]:[G.player.x,G.player.y]; })()`, b: 0, w1: { x: 560, y: 280, w: 300, h: 210 }, wz: { x: 670, y: 337, w: 100, h: 76 }, set: `const p = A.base('blade', null, null, 0); const bc = A.foe('bonecaller', 980, 380, { hp: 9999, maxHp: 9999 }); A.foe('husk', 760, 380, { hp: 9999, maxHp: 9999 });
        A.tele(bc); bc.t = bc.def.cfg.aimTime - 0.02; HD.step(16); A.aim(760,380); A.press('spec'); HD.step(12); const b2 = A.foe('bonecaller', 1000, 300, { hp: 9999, maxHp: 9999 }); A.tele(b2); b2.t = b2.def.cfg.aimTime * 0.95;` },
      thrall: { zc: `(()=>{ const h=G.hazards[0]; return h?[h.x,h.y-10]:[700,370]; })()`, b: 1, w1: { x: 520, y: 280, w: 300, h: 210 }, wz: { x: 655, y: 337, w: 100, h: 76 }, set: `const p = A.base('blade', null, null, 1); const f = A.foe('thrall', 700, 380, { hp: 1, maxHp: 60 }); A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 });
        A.aim(700,380); A.press('atk'); HD.step(8);` },
      crowd: { zc: `[G.player.x+10, G.player.y-5]`, c1: `[G.player.x, G.player.y-10]`, b: 3, w1: { x: 520, y: 275, w: 300, h: 210 }, wz: { x: 595, y: 317, w: 100, h: 76 }, set: `const p = A.base('blade', null, null, 3);
        for (const [t, x, y] of [['oathknight', 740, 360], ['oathknight', 545, 430], ['lancer', 640, 540], ['husk', 560, 300], ['husk', 720, 270], ['lancer', 900, 250]]) A.foe(t, x, y, { hp: 9999, maxHp: 9999 });
        A.aim(760,360); A.press('spec'); HD.step(10); A.teleAll(); G.hazards.length = 0; A.hazard(p.x + 30, p.y + 20, 64, 'hex');` },
      maulslam: { zc: `[G.player.x+10, G.player.y-5]`, c1: `[G.player.x, G.player.y-10]`, b: 1, w1: { x: 490, y: 275, w: 300, h: 210 }, wz: { x: 590, y: 342, w: 100, h: 76 }, set: `const p = A.base('blade', 'maul', null, 1);
        for (const [t, x, y] of [['thrall', 760, 360], ['thrall', 540, 430], ['bulwark', 690, 500], ['swarmer', 560, 300], ['thrall', 720, 270], ['bonecaller', 900, 250]]) A.foe(t, x, y, { hp: 9999, maxHp: 9999 });
        A.aim(760,360); A.press('atk'); A.hold('atk', true); HD.step(34); A.teleAll(); G.hazards.length = 0; A.hazard(p.x + 30, p.y + 20, 64, 'hex');` },
    },
  },
  rain: {
    opts: { T: { }, A: { M: { rain: 'A' } }, B: { M: { rain: 'B' } }, C: { M: { rain: 'C' } } },
    scenes: {
      slam: { zc: `[G.player.x+20, G.player.y-20]`, b: 3, w1: { x: 530, y: 250, w: 300, h: 210 }, wz: { x: 625, y: 317, w: 100, h: 76 }, set: `const p = A.base('bow', 'rain', [null,null,'rainCloak'], 3); const br = A.foe('brute', 700, 330, { hp: 9999, maxHp: 9999 });
        A.aim(690,380); A.press('spec'); HD.step(40); A.tele(br);` },
      crowd: { zc: `[G.player.x+10, G.player.y-10]`, c1: `[G.player.x, G.player.y]`, b: 0, w1: { x: 490, y: 275, w: 300, h: 210 }, wz: { x: 590, y: 342, w: 100, h: 76 }, set: `const p = A.base('bow', 'rain', [null,null,'rainCloak'], 0);
        for (const [t, x, y] of [['husk', 760, 360], ['husk', 540, 430], ['brute', 690, 500], ['swarmer', 560, 300], ['husk', 720, 270], ['bonecaller', 900, 250]]) A.foe(t, x, y, { hp: 9999, maxHp: 9999 });
        A.aim(650,390); A.press('spec'); HD.step(36); A.teleAll(); G.hazards.length = 0; A.hazard(p.x + 30, p.y + 20, 64, 'hex');` },
      out: { zc: `[G.player.x, G.player.y-20]`, c1: `[G.player.x + 60, G.player.y]`, b: 0, w1: { x: 490, y: 275, w: 300, h: 210 }, wz: { x: 590, y: 342, w: 100, h: 76 }, set: `const p = A.base('bow', 'rain', [null,null,'rainCloak'], 0); A.foe('husk', 900, 380, { hp: 9999, maxHp: 9999 });
        A.aim(760,390); A.press('spec'); HD.step(36); const br = A.foe('brute', 610, 330, { hp: 9999, maxHp: 9999 }); A.tele(br);` },
    },
  },
};
module.exports = T;
