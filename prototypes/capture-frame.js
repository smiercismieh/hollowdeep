// Capture one game frame at 2x (2560x1440) for a prototype background: node prototypes/capture-frame.js <out dir>
// Writes room_hud.png (with the HUD) and room_bare.png (without); paste the bare bottom strip under the HUD frame (prototypes/README.md).
// Edit the setup below for another room / weapon / boss. Build dist/ first.
const { chromium } = require('playwright');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const page = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'hollowdeep.html') + '?seed=5');
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(400);
  await page.evaluate(() => { HD.setManual(true); const G = HD.G; HD.setWeapon('blade'); HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(260);
    const p = G.player; p.x = p.px = 560; p.y = p.py = 560; HD.step(60); G.banner = null; window.__dh = drawHUD; });
  await page.evaluate(() => { drawHUD = window.__dh; HD.renderOnce(); }); await page.waitForTimeout(100);
  await page.screenshot({ path: OUT + '/room_hud.png' });
  await page.evaluate(() => { drawHUD = function () {}; HD.renderOnce(); }); await page.waitForTimeout(100);
  await page.screenshot({ path: OUT + '/room_bare.png' });
  await b.close();
})();
