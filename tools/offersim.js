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
// Capacity rules (0.97.54 tool, decision D2 / research R-001): a variant may carry "sim": { "cap": K, "combos": true|false, "atCap": "same"|"swap" }.
//   cap      a shared limit of K places for Passive boons (and combos when "combos" is true); slot boons never count.
//            The game has no such rule: it is simulated here only (the real rollOffers / pickBoon run unchanged; when a pick
//            pushes the count over K, the harness drops the counted Passive with the lowest rarity, the oldest first; a combo
//            is dropped only when no Passive is left to drop).
//   atCap    how the pick model values a new Passive / counted combo while the limit is full: "same" = as today (the weights
//            were fitted without a limit, so the simulated player ignores the cost), "swap" = like a REPLACES card (W.swap).
// Boon doors (0.97.72, HD-026): with CONFIG.boons.doors.on an offer is an upgrade door's offer when the player owns doors.minOwned boons that can rise
//   and a door roll says so: "sim": { "upP": p } = the share of those eligible offers that come from an upgrade door (default doors.upShare = doors
//   assigned at random, no model of which door a player picks; upP 1 = always the upgrade door when eligible, 0 = never). Today's game is
//   '{"name":"0.97.71","doors":{"on":false}}' (a variant's "doors" object is merged into CONFIG.boons.doors). The door roll has its own seed stream.
//   Every variant uses the same game seeds and pick seeds per run index, so the table "paired vs the first variant" gives
//   per-run differences with a 95% interval (normal approximation; picks diverge after the first different pick).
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
  console.log('variant | new | upgrades | augments (fill) | swaps | combos | REPLACES/offer | end C / R / E | mass | augs at end | passives / combos at end | combo taken when shown | drops');
  const per = [];
  for (const v of VARIANTS) {
    const r = await page.evaluate(({ v, sched, W, RUNS }) => {
      const G = HD.G, B = HD.CONFIG.boons, keep = JSON.parse(JSON.stringify(B));
      for (const k in v) if (k !== 'name' && k !== 'mults' && k !== 'sim') B[k] = k === 'doors' ? Object.assign({}, B.doors, v.doors) : v[k];
      if (v.mults) v.mults.forEach((m, i) => { B.rarities[i].mult = m; });
      const S = v.sim || null, isCombo = id => !!BOON_BY_ID[id].combo, isPas = id => !isCombo(id) && !B.slots.includes(BOON_BY_ID[id].slot);
      const counted = id => isPas(id) || (S && S.combos && isCombo(id));
      const nCounted = () => G.boons.filter(b => counted(b.id)).length;
      const kindOf = c => c.aug ? 'aug' : c.rarity === 3 ? 'combo' : c.replaces ? 'swap' : c.upgrade !== undefined ? 'up' : B.slots.includes(BOON_BY_ID[c.id].slot) ? 'newS' : 'newP';
      let s = 7; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
      const runs = [];
      const a = { elig: 0, upDoors: 0, offers: 0, rep: 0, comboShown: 0, comboTaken: 0, drops: 0, pas: 0, cmb: 0, newP: 0, newS: 0, up: 0, aug: 0, augFill: 0, swap: 0, combo: 0, C: 0, R: 0, E: 0, mass: 0, augs: 0 };
      for (let run = 0; run < RUNS; run++) {
        HD.Save.reset(); HD.setWeapon(['blade', 'bow', 'staff'][run % 3]); HD.newRun(1000 + run); G.state = 'play'; HD.setGod(true); HD.setBot(false);
        G.boons = []; G.boonCd = {}; G.boonRej = {}; recalcStats(); s = 7 + run * 7919;
        const rr = { cs: 0, ct: 0, dr: 0 }; let ds = 11 + run * 104729; const drnd = () => { ds = (ds * 1103515245 + 12345) % 2147483648; return ds / 2147483648; };
        for (const d of sched[run % sched.length]) {
          G.combatCleared = d;
          const elig = B.doors && B.doors.on && upgradableOwned().length >= B.doors.minOwned, upP = S && S.upP !== undefined ? S.upP : (B.doors ? B.doors.upShare : 0);
          const door = elig && drnd() < upP ? 'upgrade' : undefined; if (elig) a.elig++; if (door) a.upDoors++;
          openBoonPick(null, door);
          const o = G.boonOffer; if (!o) { G.state = 'play'; continue; }
          a.offers++; a.rep += o.cards.filter(c => c.replaces).length;
          const full = S && S.cap && nCounted() >= S.cap;
          const u = o.cards.map(c => { const k = kindOf(c), atCap = full && S.atCap === 'swap' && (k === 'newP' || (k === 'combo' && S.combos));
            return Math.exp((atCap ? W.swap : W[k]) + (['newP', 'newS', 'swap'].includes(k) ? W.rar * c.rarity : 0)); });
          const shownCombo = o.cards.some(c => c.rarity === 3); if (shownCombo) { a.comboShown++; rr.cs++; }
          let x = rnd() * u.reduce((p, q) => p + q, 0), i = 0; while (x > u[i] && i < u.length - 1) { x -= u[i]; i++; }
          const k = kindOf(o.cards[i]); a[k]++; if (k === 'aug' && o.cards[i].fill) a.augFill++;
          if (k === 'combo') { a.comboTaken++; rr.ct++; }
          const tookId = o.cards[i].id;
          HD.pickBoon(i); G.state = 'play';
          if (S && S.cap) while (nCounted() > S.cap) {   // over the limit: drop the weakest counted Passive (oldest first), else the oldest combo
            const pool = G.boons.filter(b => counted(b.id) && b.id !== tookId), pas = pool.filter(b => isPas(b.id));
            const pick = pas.length ? pas.reduce((m, b) => b.rarity < m.rarity ? b : m, pas[0]) : pool[0];
            if (!pick) break;
            G.boons.splice(G.boons.indexOf(pick), 1); recalcStats(); a.drops++; rr.dr++;
          }
        }
        let mass = 0, augs = 0;
        for (const b of G.boons) { if (b.rarity === 3) continue; a['CRE'[b.rarity]]++; a.mass += B.rarities[b.rarity].mult; mass += B.rarities[b.rarity].mult; a.augs += (b.augs || []).length; augs += (b.augs || []).length; }
        const pas = G.boons.filter(b => isPas(b.id)).length, cmb = G.boons.filter(b => isCombo(b.id)).length; a.pas += pas; a.cmb += cmb;
        runs.push({ cmb, pas, mass, augs, drops: rr.dr, shown: rr.cs, taken: rr.ct, sig: G.boons.filter(b => isCombo(b.id)).map(b => b.id).sort().join('+') });
      }
      for (const k in B) if (!(k in keep)) delete B[k];   // keys a variant added (they used to leak into the next variant)
      for (const k in keep) B[k] = keep[k];
      const f = x => (x / RUNS).toFixed(2);
      const line = `${v.name} [upgrade-door offers ${f(a.upDoors)}, eligible ${f(a.elig)}] | ${f(a.newP + a.newS)} | ${f(a.up)} | ${f(a.aug)} (${f(a.augFill)}) | ${f(a.swap)} | ${f(a.combo)} | ${(a.rep / a.offers).toFixed(2)} | ${f(a.C)} / ${f(a.R)} / ${f(a.E)} | ${f(a.mass)} | ${f(a.augs)} | ${f(a.pas)} / ${f(a.cmb)} | ${a.comboShown ? (100 * a.comboTaken / a.comboShown).toFixed(0) + '%' : '-'} | ${f(a.drops)}`;
      return { line, runs };
    }, { v, sched, W: MODEL, RUNS });
    console.log(r.line); per.push({ name: v.name, runs: r.runs });
  }
  if (per.length > 1) {   // paired per-run differences against the first variant (same seeds), mean and 95% interval
    const ci = xs => { const n = xs.length, m = xs.reduce((p, q) => p + q, 0) / n, sd = Math.sqrt(xs.reduce((p, q) => p + (q - m) ** 2, 0) / (n - 1)); return `${m >= 0 ? '+' : ''}${m.toFixed(2)} ± ${(1.96 * sd / Math.sqrt(n)).toFixed(2)}`; };
    const distinct = rs => new Set(rs.map(x => x.sig)).size;
    console.log(`\npaired vs "${per[0].name}" (per-run difference, mean ± 95%): combos at end | passives at end | mass | augments at end | drops | distinct combo sets (of ${RUNS} runs)`);
    console.log(`${per[0].name} | - | - | - | - | - | ${distinct(per[0].runs)}`);
    for (const P of per.slice(1)) {
      const d = k => ci(P.runs.map((x, i) => x[k] - per[0].runs[i][k]));
      console.log(`${P.name} | ${d('cmb')} | ${d('pas')} | ${d('mass')} | ${d('augs')} | ${d('drops')} | ${distinct(P.runs)}`);
    }
  }
  await browser.close();
})();
