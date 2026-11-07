// HD-077 driver: node drv.js <scenes.js> <outdir>   (scenes.js exports [{id, run: "page code string returning {roi, shots:[...]}"}])
const { chromium } = require('/home/claude/hollowdeep/node_modules/playwright');
const fs = require('fs'), path = require('path');
const [, , SC, OUT] = process.argv;
const scenes = require(path.resolve(SC));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const page = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (/AUD|Error/.test(m.text())) console.log('console:', m.text()); });
  await page.goto('file:///home/claude/hollowdeep/dist/hollowdeep.html?seed=5');
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(400);
  await page.addScriptTag({ path: path.join(__dirname, 'aud.page.js') });
  const results = {};
  const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
  for (const s of scenes) {
    if (only && !only.test(s.id)) continue;
    try {
      const r = await page.evaluate(new Function('return (' + s.run + ')();'));
      for (const im of r.images || []) fs.writeFileSync(path.join(OUT, `${s.id}${im.tag ? '_' + im.tag : ''}.png`), Buffer.from(im.url.split(',')[1], 'base64'));
      delete r.images; results[s.id] = r;
      console.log(s.id, JSON.stringify(r).slice(0, 400));
    } catch (e) { console.log('FAIL', s.id, e.message.split('\n')[0]); results[s.id] = { err: e.message.split('\n')[0] }; }
  }
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));
  if (errs.length) console.log('page errors:', errs.slice(0, 5));
  await b.close();
})();
