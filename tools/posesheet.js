// Hollowdeep pose control sheet (night 2026-11-01, HD-060 diagnosis): real frames of the player figure from the game (dist/hollowdeep.html),
// one PNG per variant: columns = aim angles, rows = rest / walking away from the aim / frames while Attack is held / frames after a Special press.
// Read only: it plays the real input path (mouse aim, Mouse0 held, Special pressed) in an empty room and crops the canvas around the player.
//
//   node tools/posesheet.js OUTDIR [--variants blade,rogue,maul,bow,volley,rain,staff,glyphs,summoner] [--angles -90,-45,0,45,90,135,180]
//
// Each cell is labelled with the tick after the press and the player's state (attack index / clock, maul wind, bow charge, special clock, facing).
// Headless Chromium only (no GPU); the drawing is Canvas 2D, so the frames are the game's own pixels.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
const OUT = A[0] && !A[0].startsWith('--') ? A[0] : path.join(ROOT, 'docs', 'decisions', 'hd060');
const VARS = arg('--variants', 'blade,rogue,maul,bow,volley,rain,staff,glyphs,summoner').split(',');
const ANG = arg('--angles', '-90,-45,0,45,90,135,180').split(',').map(Number);
const WEAPON = { blade: ['blade', null], rogue: ['blade', 'rogue'], maul: ['blade', 'maul'], bow: ['bow', null], volley: ['bow', 'volley'], rain: ['bow', 'rain'], staff: ['staff', null], glyphs: ['staff', 'glyphs'], summoner: ['staff', 'summoner'] };
const HOLD = [3, 7, 11, 16, 22, 30, 40, 52];   // ticks (1/60 s) after the Attack press, Attack held
const SPEC = [3, 8, 14, 24];                   // ticks after a Special press
fs.mkdirSync(OUT, { recursive: true });

const exe = process.env.CHROMIUM_PATH || ['/opt/pw-browsers/chromium'].find(p => fs.existsSync(p));   // cloud path, else Playwright's own Chromium (local Windows)
(async () => {
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + path.join(ROOT, 'dist', 'hollowdeep.html') + '?unlock=all');
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(300);
  for (const v of VARS) {
    const [w, vr] = WEAPON[v];
    const png = await page.evaluate(([w, vr, ANG, HOLD, SPEC]) => {
      const G = HD.G, cv = document.querySelector('canvas'), K = cv.width / 1280;
      const CW = 180, CH = 200, CROPW = 90, CROPH = 100, LW = 64, HDR = 22, rows = ['rest', 'walk away', ...HOLD.map(t => 'atk +' + t), ...SPEC.map(t => 'spc +' + t)];
      const sheet = document.createElement('canvas'); sheet.width = LW + CW * ANG.length; sheet.height = HDR + CH * rows.length;   // device pixels: a cell is the crop at the game's 2x (2560x1440)
      const sc = sheet.getContext('2d'); sc.fillStyle = '#111'; sc.fillRect(0, 0, sheet.width, sheet.height);
      sc.fillStyle = '#ddd'; sc.font = '11px sans-serif';
      ANG.forEach((a, j) => sc.fillText(`aim ${a}°`, LW + j * CW + 64, 15));
      rows.forEach((r, i) => sc.fillText(r, 4, HDR + i * CH + 100));
      HD.setManual(true); window.__dh = window.__dh || drawHUD; drawHUD = function () {};
      HD.Save.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1;
      HD.Save.data.variants = vr ? { [w]: vr } : {};
      const state = p => {
        const s = [];
        if (p.atk) s.push(`a${p.atk.i} ${p.atk.t.toFixed(2)}`);
        if (p.spec) s.push(`sp ${p.spec.t.toFixed(2)}`);
        if (p.maul) s.push(`wind ${p.maul.t.toFixed(2)}`); else if (p.maulRec > 0) s.push('slam rec');
        if (p.bow && p.bow.charge !== undefined) s.push(`chg ${(+p.bow.charge || 0).toFixed(2)}`);
        if (p.hidden > 0) s.push('hidden');
        s.push((typeof lookSide === 'function' ? lookSide(p) : p.sideFx) < 0 ? 'faces L' : 'faces R');   // 0.97.82: the facing lives in a WeakMap
        return s.join(' · ');
      };
      const grab = (i, j, p) => {
        HD.renderOnce();
        const x0 = p.x - CROPW / 2, y0 = p.y - CROPH + 28;   // 90 x 100 logical px around the figure (feet 28 px above the bottom)
        sc.drawImage(cv, x0 * K, y0 * K, CROPW * K, CROPH * K, LW + j * CW, HDR + i * CH, CW, CH);
        sc.strokeStyle = '#333'; sc.strokeRect(LW + j * CW, HDR + i * CH, CW, CH);
        sc.fillStyle = 'rgba(0,0,0,0.6)'; sc.fillRect(LW + j * CW, HDR + i * CH + CH - 13, CW, 13);
        sc.fillStyle = '#fff'; sc.font = '10px sans-serif'; sc.fillText(state(p), LW + j * CW + 3, HDR + i * CH + CH - 3);
      };
      const fresh = (a) => {
        HD.setWeapon(w); HD.newRun(7); G.state = 'play'; HD.setGod(true); HD.killAll(); HD.step(2);
        G.banner = null; G.tutorial = null;
        const p = G.player; p.x = p.px = 640; p.y = p.py = 380;
        const rad = a * Math.PI / 180; Input.mouseX = 640 + Math.cos(rad) * 220; Input.mouseY = 380 + Math.sin(rad) * 220;
        Input.clear(); HD.step(40); G.banner = null; return p;
      };
      ANG.forEach((a, j) => {
        let p = fresh(a); p.x = p.px = 640; p.y = p.py = 380; grab(0, j, p);
        const away = Math.cos(a * Math.PI / 180) >= 0 ? 'KeyA' : 'KeyD';   // walk against the aim's horizontal side
        Input.down.add(away); HD.step(20); Input.down.delete(away); grab(1, j, p);
        p = fresh(a); Input.down.add('Mouse0'); Input.attackAt = G.clock; let t = 0;
        HOLD.forEach((k, i) => { HD.step(k - t); t = k; p.x = p.px = 640; p.y = p.py = 380; grab(2 + i, j, p); });
        Input.down.delete('Mouse0'); Input.clear();
        p = fresh(a); Input.specialAt = G.clock; Input.down.add('Mouse2'); t = 0;
        SPEC.forEach((k, i) => { HD.step(k - t); t = k; grab(2 + HOLD.length + i, j, p); });
        Input.down.delete('Mouse2'); Input.clear();
      });
      return sheet.toDataURL('image/png');
    }, [w, vr, ANG, HOLD, SPEC]);
    fs.writeFileSync(path.join(OUT, `sheet-${v}.png`), Buffer.from(png.split(',')[1], 'base64'));
    console.log('wrote', v);
  }
  if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 3));
  await b.close();
})().catch(e => { console.error('CRASH', e); process.exit(2); });
