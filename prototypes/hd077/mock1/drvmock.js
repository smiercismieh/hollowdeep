const { chromium } = require('/home/claude/hollowdeep/node_modules/playwright');
const fs = require('fs'), path = require('path'); const T = require(path.join(__dirname, 'mockgen.js'));
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const page = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto('file:///home/claude/hollowdeep/dist/hollowdeep.html?seed=5');
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(400);
  await page.addScriptTag({ path: path.join(__dirname, '..', 'audit', 'aud.page.js') }); await page.addScriptTag({ path: path.join(__dirname, 'mock.page.js') });
  await page.evaluate(() => { AUD.GROUPS.PF = ['drawTalentGround', 'drawRunes', 'drawRunePreview', 'drawVariantFx']; });
  const meta = {}; const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
  for (const [tk, t] of Object.entries(T)) for (const [sk, s] of Object.entries(t.scenes)) for (const [ok, o] of Object.entries(t.opts)) {
    const id = `${tk}_${sk}_${ok}`; if (only && !only.test(id)) continue;
    const r = await page.evaluate(new Function(`const A = AUD, M = MOCK; Object.assign(M, { floorTop: false, shotsTop: false, bondRgb: null, rain: null });
      const o = ${JSON.stringify(o)}; Math.random = mulberry32(777); Object.assign(M, o.M || {}); if (o.bond) M.bondRgb = ['150,120,255', '217,184,255'];
      ${s.set}
      if (o.kill) { A.neutralKill(COLORS.brute); A.neutralKill(COLORS.thrall); }
      const spec = { off: [], blend: o.blend || null };
      const W1 = ${JSON.stringify(s.w1)}, WZ = ${JSON.stringify(s.wz)};
      ${s.c1 ? `{ const [cx, cy] = ${s.c1}; W1.x = Math.round(cx - W1.w / 2); W1.y = Math.round(cy - W1.h / 2); }` : ''}
      ${s.zc ? `{ const [cx, cy] = ${s.zc}; WZ.x = Math.round(cx - WZ.w / 2); WZ.y = Math.round(cy - WZ.h / 2); }` : ''}
      const r = { one: A.shot(W1, 1, spec), zoom: A.shot(WZ, 3, spec), w1: W1, wz: WZ };
      Object.assign(M, { floorTop: false, shotsTop: false, bondRgb: null, rain: null }); return r;`));
    for (const k of ['one', 'zoom']) fs.writeFileSync(path.join(OUT, `${id}_${k}.png`), Buffer.from(r[k].split(',')[1], 'base64'));
    console.log(id, JSON.stringify([r.w1, r.wz])); meta[id] = { w1: r.w1, wz: r.wz };
  }
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta));
  await b.close();
})();
