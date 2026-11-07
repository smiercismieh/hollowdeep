// HD-077 Rafał's condition: per frame (60 Hz), how much white core the big bursts add near the player, today vs bursts B (50%)
const { chromium } = require('/home/claude/hollowdeep/node_modules/playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const page = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
  await page.goto('file:///home/claude/hollowdeep/dist/hollowdeep.html?seed=5'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(400);
  await page.addScriptTag({ path: path.join(__dirname, 'aud.page.js') }); await page.addScriptTag({ path: path.join(__dirname, '..', 'mock1', 'mock.page.js') });
  const scenes = {
    maul_slam: `const p = A.base('blade', 'maul', null, 1); A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 }); A.aim(760,380); A.press('atk'); A.hold('atk', true);`,
    blade_spin: `const p = A.base('blade', null, null, 0); A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 }); A.aim(760,380); A.press('spec');`,
    cinder_burst: `const p = A.base('blade', null, null, 0); A.boon('cinder_burst'); A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 }); A.aim(760,380); A.press('spec');`,
    glacial_step: `const p = A.base('blade', null, null, 0); A.boon('glacial_step'); A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 }); A.move(1,0); A.press('dash'); A.hold('dash', true);`,
    staff_rune: `const p = A.base('staff', null, null, 0); p.staff.charge = 12; A.foe('husk', 1150, 600, { hp: 9999, maxHp: 9999 }); A.aim(700,380); A.press('spec');`,
  };
  const out = {};
  for (const [k, set] of Object.entries(scenes)) {
    out[k] = await page.evaluate(new Function(`const A = AUD; Math.random = mulberry32(5); ${set}
      const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      const Y = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
      const rows = [];
      for (let f = 0; f < 90; f++) {
        HD.step(1); const p = G.player, roi = { x: p.x - 110, y: p.y - 90, w: 220, h: 160 };
        if (!G.particles.some(AUD.isBig)) { rows.push([0, 0]); continue; }
        const keep = G.particles; G.particles = keep.filter(q => !AUD.isBig(q)); AUD.render([]); const a = AUD.grab(roi); G.particles = keep; AUD.render([]); const b = AUD.grab(roi);
        const da = a.d.data, db = b.d.data, s2 = a.s * a.s; let today = 0, half = 0;
        for (let i = 0; i < da.length; i += 4) {
          const y0 = Y(da, i), y1 = Y(db, i); if (y1 - y0 < 0.1) continue;
          if (y1 > 0.6) today++;
          const r = [0, 1, 2].map(c => (da[i + c] + db[i + c]) / 2); const yh = 0.2126 * lin(r[0]) + 0.7152 * lin(r[1]) + 0.0722 * lin(r[2]); if (yh > 0.6) half++;
        }
        rows.push([Math.round(today / s2), Math.round(half / s2)]);
      }
      const thr = 400;   // logical px^2 of added white near you (about a 22 px disc)
      return { framesToday: rows.filter(r => r[0] > thr).length, framesB: rows.filter(r => r[1] > thr).length, peakToday: Math.max(...rows.map(r => r[0])), peakB: Math.max(...rows.map(r => r[1])) };`));
    console.log(k, JSON.stringify(out[k]));
  }
  await b.close();
})();
