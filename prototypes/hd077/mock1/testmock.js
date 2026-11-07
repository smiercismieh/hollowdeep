const { chromium } = require('/home/claude/hollowdeep/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 1500, height: 1100 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + process.argv[2]); await page.waitForTimeout(500);
  await page.screenshot({ path: 'tm_list.png' });
  // click "pokaż →" of topic 1 with the mouse
  const show = page.locator('button', { hasText: 'pokaż →' }).first(); const bb = await show.boundingBox(); await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.waitForTimeout(400);
  const sizes = await page.evaluate(() => [...document.querySelectorAll('.col img')].map(i => [i.naturalWidth, i.style.width]));
  await page.screenshot({ path: 'tm_topic.png' });
  // pick B with the mouse, change scene with the mouse, then grid, click a cell, copy
  let c = page.locator('button', { hasText: 'wybierz B' }); await c.scrollIntoViewIfNeeded(); let q = await c.boundingBox(); await page.mouse.click(q.x + 5, q.y + 5);
  c = page.locator('.chips button').nth(1); await c.scrollIntoViewIfNeeded(); q = await c.boundingBox(); await page.mouse.click(q.x + 5, q.y + 5); await page.waitForTimeout(300);
  c = page.locator('.tabs button').nth(2); await c.scrollIntoViewIfNeeded(); q = await c.boundingBox(); await page.mouse.click(q.x + 5, q.y + 5); await page.waitForTimeout(300);
  c = page.locator('button', { hasText: 'wybierz A' }); await c.scrollIntoViewIfNeeded(); q = await c.boundingBox(); await page.mouse.click(q.x + 5, q.y + 5);
  c = page.locator('#gridBtn'); q = await c.boundingBox(); await page.mouse.click(q.x + 5, q.y + 5); await page.waitForTimeout(500);
  await page.screenshot({ path: 'tm_grid.png' });
  c = page.locator('.grid img').nth(5); await c.scrollIntoViewIfNeeded(); q = await c.boundingBox(); await page.mouse.click(q.x + 10, q.y + 10); await page.waitForTimeout(300);
  const view = await page.evaluate(() => document.querySelector('.tabs .on') && document.querySelector('.tabs .on').textContent);
  c = page.locator('#copyBtn'); q = await c.boundingBox(); await page.mouse.click(q.x + 5, q.y + 5); await page.waitForTimeout(300);
  const copied = await page.evaluate(() => [document.getElementById('status').textContent, document.getElementById('copyTa').value, document.getElementById('copyBox').style.display]);
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  const picks = await page.evaluate(() => document.getElementById('picks').textContent);
  await page.screenshot({ path: 'tm_end.png' });
  console.log(JSON.stringify({ sizes: sizes.slice(0, 2), view, copied, picks, errs }));
  await b.close();
})();
