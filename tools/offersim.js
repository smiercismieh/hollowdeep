// Hollowdeep offer simulation (0.97.22): what boon offers a run deals and how a build ends, with the REAL
// rollOffers / pickBoon of the built game (dist/hollowdeep.html) and a simple pick model fitted to playtest logs.
//
//   node tools/offersim.js [runs] [variants.json] [model.json]
//     runs      runs per variant (default 600; ~2 s per 900 runs)
//     variants  JSON array of { name, ...CONFIG.boons overrides } e.g. '[{"name":"now"},{"name":"no swaps","replaceChance":0}]'
//               (any key of CONFIG.boons; "mults": [c, r, e] sets the rarity multipliers)
//     model     JSON pick weights (log-odds against a new Common Passive), default = Maciej 0.97.20 fit below
//
// Offer moments: the depth (combat chambers cleared) of every offer in the logged runs in playtests/ (0.97.20+),
// cycled over the simulated runs; weapons cycle blade / bow / staff.
// The pick model: P(card) ~ exp(w[kind] + rar * rarity) for new boons and swaps, exp(w[kind]) otherwise.
// Kinds: newP (new Passive), newS (new boon for an empty slot), swap (REPLACES), up (upgrade), aug (augment), combo.
// Default weights: maximum-likelihood fit to Maciej's 76 offers of 0.97.20 (2026-10-14). A pooled fit to his
// 165 offers of 0.97.08-0.97.20 gave newS 0.15, swap -2.61, up 1.04, aug 1.05, combo 1.67, rar 0.5: same directions.
// Limits: no synergy (a swap or augment that fits the build is not worth more), no rerolls / skips; mass = sum of
// rarity multipliers of non-combo boons (augments not counted), a rough proxy for power, not a balance measure.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const RUNS = +(process.argv[2] || 600);
const VARIANTS = JSON.parse(process.argv[3] || '[{"name":"now"}]');
const MODEL = JSON.parse(process.argv[4] || '{"newP":0,"newS":-0.31,"swap":-2.08,"up":1.57,"aug":0.65,"combo":1.7,"rar":0.69}');
const exe = process.env.CHROMIUM_PATH || ['/opt/pw-browsers/chromium'].find(p => fs.existsSync(p));

// offer depths from the logs (a pick in room i comes after the combat rooms up to and including i)
const sched = [];
const pdir = path.join(ROOT, 'playtests'), seen = new Set();
for (const f of fs.existsSync(pdir) ? fs.readdirSync(pdir).filter(f => f.endsWith('.json')) : []) {
  let runs; try { runs = JSON.parse(fs.readFileSync(path.join(pdir, f))).runs || []; } catch (e) { continue; }
  for (const r of runs) {
    if (seen.has(r.date) || r.bot || !r.picks || !r.rooms || r.result !== 'win' || r.v < '0.97.20') continue;
    seen.add(r.date);
    sched.push(r.picks.map(p => r.rooms.slice(0, p.room + 1).filter(x => x.kind === 'combat').length));
  }
}
if (!sched.length) { console.error('no won runs from 0.97.20+ in playtests/'); process.exit(1); }

(async () => {
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await browser.newPage();
  await page.goto('file://' + path.join(ROOT, 'dist', 'hollowdeep.html') + '?seed=5');
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(300);
  console.log(`offer simulation: ${RUNS} runs per variant, ${sched.length} logged offer schedules, model ${JSON.stringify(MODEL)}`);
  console.log('variant | new | upgrades | augments (fill) | swaps | combos | REPLACES/offer | end C / R / E | mass | augs at end');
  for (const v of VARIANTS) {
    const r = await page.evaluate(({ v, sched, W, RUNS }) => {
      const G = HD.G, B = HD.CONFIG.boons, keep = JSON.parse(JSON.stringify(B));
      for (const k in v) if (k !== 'name' && k !== 'mults') B[k] = v[k];
      if (v.mults) v.mults.forEach((m, i) => { B.rarities[i].mult = m; });
      const kindOf = c => c.aug ? 'aug' : c.rarity === 3 ? 'combo' : c.replaces ? 'swap' : c.upgrade !== undefined ? 'up' : B.slots.includes(BOON_BY_ID[c.id].slot) ? 'newS' : 'newP';
      let s = 7; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
      const a = { offers: 0, rep: 0, newP: 0, newS: 0, up: 0, aug: 0, augFill: 0, swap: 0, combo: 0, C: 0, R: 0, E: 0, mass: 0, augs: 0 };
      for (let run = 0; run < RUNS; run++) {
        HD.Save.reset(); HD.setWeapon(['blade', 'bow', 'staff'][run % 3]); HD.newRun(1000 + run); G.state = 'play'; HD.setGod(true); HD.setBot(false);
        G.boons = []; G.boonCd = {}; G.boonRej = {}; recalcStats(); s = 7 + run * 7919;
        for (const d of sched[run % sched.length]) {
          G.combatCleared = d; openBoonPick(null);
          const o = G.boonOffer; if (!o) { G.state = 'play'; continue; }
          a.offers++; a.rep += o.cards.filter(c => c.replaces).length;
          const u = o.cards.map(c => { const k = kindOf(c); return Math.exp(W[k] + (['newP', 'newS', 'swap'].includes(k) ? W.rar * c.rarity : 0)); });
          let x = rnd() * u.reduce((p, q) => p + q, 0), i = 0; while (x > u[i] && i < u.length - 1) { x -= u[i]; i++; }
          const k = kindOf(o.cards[i]); a[k]++; if (k === 'aug' && o.cards[i].fill) a.augFill++;
          HD.pickBoon(i); G.state = 'play';
        }
        for (const b of G.boons) { if (b.rarity === 3) continue; a['CRE'[b.rarity]]++; a.mass += B.rarities[b.rarity].mult; a.augs += (b.augs || []).length; }
      }
      for (const k in B) if (!(k in keep)) delete B[k];   // keys a variant added (they used to leak into the next variant)
      for (const k in keep) B[k] = keep[k];
      const f = x => (x / RUNS).toFixed(2);
      return `${v.name} | ${f(a.newP + a.newS)} | ${f(a.up)} | ${f(a.aug)} (${f(a.augFill)}) | ${f(a.swap)} | ${f(a.combo)} | ${(a.rep / a.offers).toFixed(2)} | ${f(a.C)} / ${f(a.R)} / ${f(a.E)} | ${f(a.mass)} | ${f(a.augs)}`;
    }, { v, sched, W: MODEL, RUNS });
    console.log(r);
  }
  await browser.close();
})();
