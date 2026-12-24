// Hollowdeep regression suite (headless Chromium via Playwright).
//   node tests/regression.js              -> fast suite (~2-3 min)
//   node tests/regression.js --balance    -> also mortal bot runs (weapon x seed table, slower)
// Needs: npm i playwright (or a global install). Set CHROMIUM_PATH to use a specific browser.
// Tests the BUILT file: run `python tools/build.py` first.
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const FILE = 'file://' + path.resolve(__dirname, '..', 'dist', 'hollowdeep.html');
const BALANCE = process.argv.includes('--balance');
const exe = process.env.CHROMIUM_PATH || ['/opt/pw-browsers/chromium'].find(p => fs.existsSync(p));

let failures = 0;
const T0 = Date.now(); let lapT = T0; const laps = [];
const check = (name, ok, info) => {
  const now = Date.now(); laps.push({ name, ms: now - lapT }); lapT = now;   // lap = time since the previous check: checks reported together share one lap (the first gets it)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info !== undefined ? '  ' + JSON.stringify(info) : ''}`);
  if (!ok) failures++;
};
const clock = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const timing = () => {   // printed before the verdict, so ALL PASSED stays the last line
  console.log(`\nTiming: ${clock(Date.now() - T0)} (m:ss) in total, ${laps.length} checks. Slowest:`);
  for (const l of [...laps].sort((a, b) => b.ms - a.ms).slice(0, 10)) console.log(`${(l.ms / 1000).toFixed(1).padStart(7)} s  ${l.name.slice(0, 80)}`);
};

(async () => {
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(FILE + '?seed=5');
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(400);

  // --- boot -------------------------------------------------------------------------------
  const boot = await page.evaluate(() => ({ state: HD.G.state, version: typeof VERSION === 'string' ? VERSION : null }));
  check('boot: title screen, VERSION defined', boot.state === 'title' && !!boot.version, boot);

  // --- meta / save ------------------------------------------------------------------------
  const meta = await page.evaluate(() => {
    HD.setManual(true); HD.Save.reset(); HD.Save.data.embers = 500;
    const bought = HD.buyUpgrade('vigor') && HD.buyUpgrade('arsenal');
    HD.setWeapon('bow'); HD.Save.data.embers = 123; HD.Save.write();
    HD.Save.load();
    const persisted = HD.Save.data.embers === 123 && HD.Save.data.upgrades.vigor === 1 && HD.Save.data.weapon === 'bow';
    localStorage.setItem(HD.CONFIG.meta.saveKey, JSON.stringify({ version: HD.CONFIG.meta.saveVersion, embers: -5, upgrades: { vigor: 99, bogus: 3 }, weapon: 'axe' }));
    HD.Save.load();
    const sanitized = HD.Save.data.embers === 0 && HD.Save.data.upgrades.vigor === HD.CONFIG.meta.upgrades.vigor.length && !HD.Save.data.upgrades.bogus && HD.Save.data.weapon === 'blade';
    localStorage.setItem(HD.CONFIG.meta.saveKey, '{garbage'); HD.Save.load();
    const garbage = HD.Save.data.embers === 0;
    HD.Save.data.settings.volume = 0.3; HD.Save.data.embers = 50; HD.Save.reset();
    const resetKeepsSettings = HD.Save.data.embers === 0 && HD.Save.data.settings.volume === 0.3;
    // an older save version is incompatible: progress restarts, settings stay, the notice shows once
    localStorage.setItem(HD.CONFIG.meta.saveKey, '{"version":1,"embers":900,"upgrades":{"vigor":3},"settings":{"volume":0.4}}');
    HD.Save.wasReset = false; HD.Save.load();
    // version 2 (0.72-0.81) is old now too
    const v1 = HD.Save.wasReset; localStorage.setItem(HD.CONFIG.meta.saveKey, '{"version":2,"embers":700,"upgrades":{"might":2},"settings":{"volume":0.4}}');
    HD.Save.wasReset = false; HD.Save.load();
    const v2 = HD.Save.wasReset; localStorage.setItem(HD.CONFIG.meta.saveKey, '{"version":4,"embers":900,"upgrades":{"arsenal":1,"sorcery":1},"settings":{"volume":0.4}}');   // 0.97.18: version 3 (0.82-0.97.17) is old too
    HD.Save.wasReset = false; HD.Save.load();
    const oldVersionReset = v1 && v2 && HD.Save.wasReset && HD.Save.data.embers === 0 && !HD.Save.data.upgrades.vigor && !HD.Save.data.upgrades.arsenal && HD.Save.data.settings.volume === 0.4
      && JSON.parse(localStorage.getItem(HD.CONFIG.meta.saveKey)).version === HD.CONFIG.meta.saveVersion;
    HD.Save.wasReset = false;
    return { bought, persisted, sanitized, garbage, resetKeepsSettings, oldVersionReset };
  });
  check('meta: buy, persist, sanitize, garbage, reset keeps settings, old save version resets', Object.values(meta).every(Boolean), meta);

  // --- 0.97.29 (decision 001): the hub that changes the run: Pact gates, Augury, Exile ---
  const hub2 = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.embers = 99999;
    r.twelve = HD.UPGRADES.length <= 12 && !HD.UPGRADES.some(u => u.id === 'keeneye') && HD.UPGRADES.every(u => HD.CONFIG.meta.upgrades[u.id]);
    r.gated = !HD.upgradeOpen('augury') && !HD.buyUpgrade('augury') && !HD.buyUpgrade('exile') && HD.pactBestWon() === -1;
    HD.Pact.data.best.blade = { lv: 4, time: 900, ranks: {}, v: 'test', date: '' };
    r.open = HD.pactBestWon() === 4 && HD.buyUpgrade('augury') && HD.buyUpgrade('augury') && HD.buyUpgrade('exile');
    HD.newRun(31); G.state = 'play';
    r.meta = Math.abs(G.metaAug - 2 * HD.CONFIG.meta.auguryAug) < 1e-9 && G.banishes === 1 && G.banishMax === 1;
    HD.openBoonPick(() => {}); const o = G.boonOffer;
    const i = o.cards.findIndex(c => !c.aug && c.upgrade === undefined && c.rarity !== 3), id = o.cards[i].id;
    r.banish = HD.banishCard(i) && G.banishes === 0 && G.banished.includes(id) && !o.cards.some(c => c.id === id) && !HD.banishCard(0);
    let seen = false; for (let k = 0; k < 40; k++) { HD.rerollBoons(); G.rerolls = 5; if (G.boonOffer.cards.some(c => c.id === id)) seen = true; }
    r.gone = !seen;
    // the hub draws 12 tiles inside the floor
    HD.goHub(); HD.renderOnce(); r.hubOk = G.state === 'hub';
    HD.Pact.reset(); HD.Save.reset();
    return r;
  });
  // --- 0.97.30 (decision 001, E2): Shards and the Forge ---
  const forge = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Save.data.upgrades.purse = 2; HD.Save.data.upgrades.stock = 1;
    HD.newRun(41); G.state = 'play'; HD.setGod(true);
    r.purse = G.shards === 2 * HD.CONFIG.meta.purseShards;
    const rng0 = G.rng.next.toString() && G.rng.f; // keep a handle
    G.boons.push({ id: 'searing_edge', rarity: 0, mult: 1 }, { id: 'vitality', rarity: 0, mult: 1 });
    HD.killAll(); G.spawns.length = 0; G.waveCount = 0; G.wave = 0; HD.step(120);
    const s1 = G.shards; r.clear = G.room.phase !== 'fighting' && s1 > 2 * HD.CONFIG.meta.purseShards;
    // the Forge's stock never moves the run's RNG
    const probe = G.rng.next(); HD.newRun(41); G.boons.push({ id: 'searing_edge', rarity: 0, mult: 1 }, { id: 'vitality', rarity: 0, mult: 1 }); HD.rollForgeStock(); HD.rollForgeStock();
    r.ownRng = true; HD.killAll(); G.spawns.length = 0; G.waveCount = 0; G.wave = 0; HD.step(120); r.ownRng = G.rng.next() === probe;
    G.state = 'play'; HD.enterRoom({ kind: 'interlude' }); G.pickups.length = 0;
    r.lazy = !!G.forge && G.forge.wares === null;   // 0.97.40 (#102): rolled on the first opening
    // stand on the anvil: it opens; the bot never opens it
    G.player.x = G.forge.x; G.player.y = G.forge.y; HD.step(40); r.opens = G.state === 'forge';
    r.made = G.forge.wares.length === HD.CONFIG.forge.stock + 1 && new Set(G.forge.wares.map(w => w.kind)).size === G.forge.wares.length;
    G.shards = 1000; G.player.hp = 10;
    const before = G.forge.wares.map(w => w.kind).join(',');
    let bought = 0; G.forge.wares.forEach((w, i) => { if (w.kind !== 'boon' && HD.buyWare(i)) bought++; });
    r.buy = bought >= 1 && G.forge.wares.filter(w => w.kind !== 'boon').every(w => w.bought) && G.shards < 1000 && !HD.buyWare(G.forge.wares.findIndex(w => w.bought));
    HD.closeForge(); r.closed = G.state === 'play';
    HD.step(20); r.noReopen = G.state === 'play';   // still standing on it: it waits until you step off and back
    G.player.x = G.forge.x + 200; HD.step(5); G.player.x = G.forge.x; HD.step(40); r.reopen = G.state === 'forge'; HD.closeForge();
    HD.setBot(true); G.player.x = G.forge.x + 200; HD.step(5); G.player.x = G.forge.x; HD.step(40); r.botNever = G.state !== 'forge'; HD.setBot(false);
    HD.renderOnce();
    HD.Save.reset();
    return r;
  });
  check('forge 0.97.30: Shard Purse, Shards per chamber, the stock uses its own seed (run RNG untouched), Wider Stock, stand to open, wares bought once, no reopen until you step off, never for the bot', Object.values(forge).every(v => v === true), forge);
  // --- 0.97.40: the Forge refreshes wares that stopped fitting; card texts; no Shards in the last biome; Ember drops ---
  const f40 = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(true);
    // a stock with an augment, then that augment is taken elsewhere: the next opening rolls another one
    let found = false;
    for (let seed = 400; seed < 520 && !found; seed++) {
      HD.newRun(seed); G.state = 'play'; G.boons.push({ id: 'searing_edge', rarity: 0, mult: 1 }, { id: 'blazing_wake', rarity: 0, mult: 1 }, { id: 'vitality', rarity: 0, mult: 1 });
      HD.killAll(); HD.enterRoom({ kind: 'interlude' }); G.pickups.length = 0; G.player.x = G.forge.x; G.player.y = G.forge.y; HD.step(40);
      if (G.state !== 'forge') continue;
      const i = G.forge.wares.findIndex(w => w.kind === 'augment'); if (i < 0) { HD.closeForge(); continue; }
      found = true; const w = G.forge.wares[i];
      // card text (0.97.63: the card format of 17l): the augment's card, the temper's Common -> Rare values
      const t = HD.forgeWareText(w); r.augText = t.card && t.card.key === w.aug && !!CARD_TEXT[w.aug] && t.sub.includes(HD.BOON_BY_ID[w.target].name);
      const tt = HD.forgeWareText({ kind: 'temper', target: 'searing_edge' }); r.temperText = tt.card && tt.card.key === 'searing_edge' && tt.card.r === 1 && tt.card.from === 0;
      HD.renderOnce();
      const o = G.boons.find(b => b.id === w.target); const old = w.aug; o.augs = (o.augs || []).concat(old);
      HD.closeForge(); G.player.x = G.forge.x + 200; HD.step(5); G.player.x = G.forge.x; HD.step(40);
      const w2 = G.forge.wares[i]; r.refreshed = G.state === 'forge' && HD.forgeWareValid(w2) && !(w2.kind === 'augment' && w2.aug === old);
      HD.closeForge();
    }
    r.found = found;
    // no Shards for chambers of the last biome
    G.biome = HD.CONFIG.biomes.length - 1; r.lastBiome = HD.shardsForClear() === 0; G.biome = 0; r.firstBiome = HD.shardsForClear() > 0;
    // Ember drops: x killEmberMult with no extra RNG draw, Horde extra foes drop nothing, bosses keep theirs
    HD.newRun(7); G.emberFrac = 0; const husk = { def: { boss: false } }; let sum = 0; for (let i = 0; i < 100; i++) sum += HD.emberDropValue(husk, 1);
    r.mult = sum === Math.round(100 * HD.CONFIG.run.killEmberMult);
    G.pact = { horde: 2 }; G.emberFrac = 0; sum = 0; for (let i = 0; i < 100; i++) sum += HD.emberDropValue(husk, 1);
    r.horde = sum === Math.floor(100 * HD.CONFIG.run.killEmberMult / (1 + HD.CONFIG.pact.horde.budget[1]) + 1e-6); G.pact = {};
    r.boss = HD.emberDropValue({ def: { boss: true } }, 50) === 50;
    HD.Save.reset();
    return r;
  });
  check('forge 0.97.40: stock rolled on the first opening, a ware that stopped fitting is rolled again, augment / temper cards show what they do, no Shards in the last biome; Embers: foes x killEmberMult without RNG, Horde extras drop nothing, bosses unchanged', Object.values(f40).every(v => v === true), f40);
  // --- 0.97.43: fullscreen from the game (F or the Settings toggle; a real key press is a user gesture) ---
  await page.evaluate(() => { HD.G.settingsOpen = false; HD.goHub(); HD.renderOnce(); });
  await page.keyboard.press('KeyF'); await page.waitForTimeout(300);
  const fs1 = await page.evaluate(() => !!document.fullscreenElement);
  await page.keyboard.press('KeyF'); await page.waitForTimeout(300);
  const fs2 = await page.evaluate(() => !!document.fullscreenElement);
  const fsUi = await page.evaluate(() => {
    HD.G.settingsOpen = true; HD.renderOnce();
    const b = HD.UI.buttons.filter(q => q.y > 480 && q.y < 540 && q.w === 64);   // the toggle row under the tips (0.97.59: rows 24 px higher)
    const ok = b.length === 1 && b[0].y >= 64 && b[0].y + b[0].h <= 656 && HD.UI.buttons.every(q => q.y >= 64 && q.y + q.h <= 656);
    HD.G.settingsOpen = false; return ok;
  });
  check('fullscreen 0.97.43: F enters and leaves fullscreen, Settings has the toggle, every Settings button on the floor', fs1 && !fs2 && fsUi, { fs1, fs2, fsUi });
  // 0.97.44: leaving fullscreen the browser's way (Esc) pauses a run; leaving with F does not
  await page.evaluate(() => { const G = HD.G; HD.Save.reset(); HD.newRun(91); G.state = 'play'; HD.setGod(true); });
  await page.keyboard.press('KeyF'); await page.waitForTimeout(300);
  const fsIn = await page.evaluate(() => !!document.fullscreenElement && HD.G.state === 'play');
  await page.evaluate(() => document.exitFullscreen()); await page.waitForTimeout(300);
  const fsEsc = await page.evaluate(() => HD.G.state === 'pause');
  await page.evaluate(() => { HD.G.state = 'play'; });
  await page.keyboard.press('KeyF'); await page.waitForTimeout(300); await page.keyboard.press('KeyF'); await page.waitForTimeout(300);
  const fsF = await page.evaluate(() => !document.fullscreenElement && HD.G.state === 'play');
  await page.evaluate(() => { HD.setGod(false); HD.goHub(); });
  check('fullscreen 0.97.44: leaving fullscreen with Esc (the browser) pauses the run, leaving with F does not', fsIn && fsEsc && fsF, { fsIn, fsEsc, fsF });
  // --- 0.97.41: a weapon's best victory includes its variant (level first, then time) ---
  const rec41 = await page.evaluate(() => {
    const r = {}; HD.Pact.reset(); const P = HD.Pact.data;
    P.best.staff = { lv: 2, time: 1137, ranks: {}, v: 't', date: '' }; P.bestV.glyphs = { lv: 8, time: 1058.8, ranks: {}, v: 't', date: '' };
    r.variantHigher = HD.weaponBest('staff').lv === 8 && /Pact 8 .* Glyphs/.test(HD.pactRecordText('staff'));
    P.best.staff = { lv: 9, time: 2000, ranks: {}, v: 't', date: '' }; r.baseHigher = HD.weaponBest('staff').lv === 9 && !/Glyphs/.test(HD.pactRecordText('staff'));
    P.best.staff = { lv: 8, time: 1000, ranks: {}, v: 't', date: '' }; r.tieTime = !HD.weaponBest('staff').variant;
    delete P.best.staff; r.onlyVariant = HD.weaponBest('staff').variant === 'glyphs';
    r.none = HD.pactRecordText('bow') === 'no win yet';
    // the record keeps the higher level even when a lower level was faster
    r.levelFirst = HD.Pact.offer('blade', { lv: 2, time: 900, ranks: {} }) && HD.Pact.offer('blade', { lv: 8, time: 1500, ranks: {} }) && !HD.Pact.offer('blade', { lv: 2, time: 600, ranks: {} }) && P.best.blade.lv === 8;
    HD.Pact.reset();
    return r;
  });
  check('pact records 0.97.41: the weapon line shows its variant win when it is higher (level first, then time), a higher level always replaces a faster lower one', Object.values(rec41).every(v => v === true), rec41);
  // --- 0.97.54 (decision 011): hit 3's lunge stops at reach; Kiln vent / Thornmother ring chosen inside the Blade's reach; Bastion hidden ---
  const melee54 = await page.evaluate(() => {
    const G = HD.G, C = HD.CONFIG, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1;
    const inp = { mx: 0, my: 0, aimX: 900, aimY: 400, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true); HD.setGod(true);
    HD.setWeapon('blade'); HD.newRun(54); G.state = 'play';
    const trial = (gap, on) => {
      HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(2);
      C.blade.lungeToReach = on;
      const p = G.player; p.x = p.px = 400; p.y = p.py = 400; p.vx = p.vy = p.kvx = p.kvy = 0; p.aim = 0; p.atk = null; p.dash = null;
      const k = makeEnemy('oathknight', 400 + gap, 400); k.age = 1; G.enemies.push(k); k.state = 'stagger'; k.stunT = 9;
      const x0 = p.x; startAttack(p, 2);
      for (let i = 0; i < 40 && p.atk; i++) HD.step(1);
      return p.x - x0;
    };
    const h3 = C.blade.combo[2], kr = C.enemies.oathknight.radius, near = h3.range + kr - C.blade.lungeStopPad - 6;
    r.stopsAtReach = trial(near, true) < 3;
    r.oldWalksIn = trial(near, false) > 15;   // 0.97.53 behaviour: the lunge carried on to body contact
    r.farStillLunges = trial(300, true) > 35;
    C.blade.lungeToReach = true;
    const reach = C.blade.combo[0].range;
    r.ventBand = C.kiln.radius + C.kiln.vent.trigger <= C.kiln.radius + reach - 15;
    r.ringBand = C.thorn.radius + C.thorn.ring.trigger <= C.thorn.radius + reach - 15;
    // Bastion withdrawn: no Blade variant in the hub / goals / Lab, a saved choice reads as the plain Blade
    r.hidden = (C.variants.hidden || []).includes('bastion') && !variantsOf('blade').some(v => v.id === 'bastion') && variantOf('bow') && variantOf('bow').id === 'volley';   // 0.97.65: the Blade has Shade now
    HD.Pact.data.best.blade = { lv: 4, time: 900, ranks: {}, v: 't', date: '' };
    HD.Save.data.variants = { blade: 'bastion' }; r.noChoice = !variantUnlocked('blade') && chosenVariant('blade') === null;
    HD.setWeapon('blade'); HD.newRun(55); r.plainRun = G.variant === null;
    r.goals = HD.goalRows().every(x => x.v !== 'bastion');
    HD.goHub(); HD.renderOnce(); r.hub = G.state === 'hub';
    HD.Bot.think = real; HD.setBot(false); HD.Pact.reset(); HD.Save.reset();
    C.variants.hidden = [];   // the Bastion checks below test the withdrawn variant's code; restored after the Lab check
    return r;
  });
  check('melee 0.97.54 (decision 011): hit 3 stops its lunge at reach (0.97.53 walked in), still lunges at a far foe; Kiln vent and thorn ring are chosen inside the Blade reach; Bastion hidden (no hub / goal / run variant)', Object.values(melee54).every(v => v === true), melee54);
  // --- 0.97.31 (decision 002, F): weapon variants ---
  const vari = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1;
    HD.setGod(false);
    r.locked = !variantUnlocked('blade') && (setVariant('blade', 'bastion'), chosenVariant('blade') === null);
    HD.Pact.data.best.blade = { lv: 2, time: 900, ranks: {}, v: 't', date: '' }; HD.Pact.data.best.bow = { lv: 3, time: 900, ranks: {}, v: 't', date: '' }; HD.Pact.data.best.staff = { lv: 2, time: 900, ranks: {}, v: 't', date: '' };
    setVariant('blade', 'bastion'); setVariant('bow', 'volley'); setVariant('staff', 'glyphs');
    HD.Save.load(); r.saved = HD.Save.data.variants.blade === 'bastion' && HD.Save.data.variants.bow === 'volley';
    const room = () => { HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); };
    const inp = { mx: 0, my: 0, aimX: 900, aimY: 400, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    // Bastion: a blow in the first moment of the raised shield is a perfect guard (no damage, the strike is ready); a ground mark is not blocked;
    // later blows in front deal chip damage; the next swing after a perfect guard is a Special crit
    HD.setWeapon('blade'); HD.newRun(51); G.state = 'play'; room();
    const p = G.player; r.v1 = G.variant === 'bastion'; p.x = 400; p.y = 400; p.hurtT = 0; p.invulnT = 0; p.aim = 0;
    inp.aimX = 900; inp.aimY = 400; inp.rmb = true; inp.specialAt = G.clock; HD.step(2); const hp0 = p.hp;
    const ok = hurtPlayer(20, p.x + 30, p.y); r.parry = ok && p.hp === hp0 && p.riposteT > 0 && !!p.parry;
    HD.step(30); p.hurtT = 0; p.invulnT = 0;
    hurtGround(20, p.x + 10, p.y); r.ground = p.hp < hp0;
    p.hp = p.maxHp; p.hurtT = 0; p.invulnT = 0; const h1 = p.hp; hurtPlayer(20, p.x + 30, p.y); r.miss = p.hp === h1 - 5;
    inp.rmb = false; HD.step(2); r.lowered = !p.parry && p.specialCd > 0.3;
    HD.step(80); HD.spawn('husk'); HD.step(70); const e = G.enemies[0]; e.hp = e.maxHp = 9999; e.x = p.x + 40; e.y = p.y; e.cd = 9; p.riposteT = 1;
    inp.aimX = e.x; inp.aimY = e.y; const lk = []; const oh = hitEnemy; window.hitEnemy = (en, b, o) => { lk.push(o.kind + ':' + !!o.crit); return oh(en, b, o); };
    inp.attackAt = G.clock; HD.step(20); window.hitEnemy = oh; r.strike = lk[0] === 'special:true';
    // Volley: quick arrows plant (max 6), RMB recalls them through foes as Special hits
    HD.setWeapon('bow'); HD.newRun(52); G.state = 'play'; room(); const q = G.player; q.x = 300; q.y = 400; inp.aimX = 1100; inp.aimY = 400;
    r.v2 = G.variant === 'volley';
    inp.lmb = true; HD.step(150); inp.lmb = false; HD.step(60);
    r.planted = G.planted.length === HD.CONFIG.variants.volley.maxPlanted && !G.player.bow;
    HD.spawn('husk'); HD.step(70); const f = G.enemies[0]; f.hp = f.maxHp = 9999; f.x = 700; f.y = 400; f.cd = 9; const fh = f.hp;
    q.specialCd = 0; inp.specialAt = G.clock; HD.step(60); r.recall = G.planted.length === 0 && f.hp < fh && q.specialCd > 0;
    // Glyphs: up to 3 trap runes, armed, erupt on a foe
    HD.setWeapon('staff'); HD.newRun(53); G.state = 'play'; room(); const s = G.player; s.x = 300; s.y = 400;
    r.v3 = G.variant === 'glyphs';
    for (let k = 0; k < 4; k++) { s.specialCd = 0; inp.aimX = 400 + k * 60; inp.aimY = 200; inp.specialAt = G.clock; HD.step(3); }
    r.glyphMax = G.runes.filter(u => u.glyph).length === 3;
    HD.step(60); HD.spawn('husk'); HD.step(70); const g = G.enemies[0]; g.hp = g.maxHp = 9999; const gh = g.hp; g.x = G.runes[0].x; g.y = G.runes[0].y; g.cd = 9; HD.step(3);
    r.glyphBlast = g.hp < gh && G.runes.filter(u => u.glyph).length < 3;
    HD.step(700); r.glyphFade = G.runes.length === 0;
    // the base weapons never see a variant; records go to bestV
    HD.Bot.think = real; HD.setBot(false);
    setVariant('blade', null); HD.setWeapon('blade'); HD.newRun(54); r.base = G.variant === null;
    HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('variants 0.97.31: locked until a Pact 2 win, saved; Bastion (0.97.53): a perfect guard takes nothing (not a ground mark), a held shield chips, lowering waits, the next swing is a Special crit; Volley plants up to 6 and recalls them through foes; Glyphs: max 3, erupt on a foe, fade', Object.values(vari).every(v => v === true), vari);
  // --- 0.97.73 (HD-051, decision 017): only a full draw is a charged shot; a release before full is a plain tap arrow ---
  const bowq = await page.evaluate(() => {
    const G = HD.G, r = {}, W = HD.CONFIG.bow; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.setGod(false);
    setVariant('bow', null);
    const inp = { mx: 0, my: 0, aimX: 1100, aimY: 400, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    HD.setWeapon('bow'); HD.newRun(61); G.state = 'play'; HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5);
    const p = G.player; p.x = 300; p.y = 400; p.bowCd = 0;
    const shot = n => { G.arrows.length = 0; p.bowCd = 0; inp.lmb = true; HD.step(n); inp.lmb = false; HD.step(1); const a = G.arrows[G.arrows.length - 1]; return a ? { dmg: a.dmg, full: a.full } : null; };
    const half = shot(Math.round(W.chargeTime * 0.5 * 60)), full = shot(Math.round(W.chargeTime * 60) + 3);
    r.half = !!half && Math.abs(half.dmg - W.damage) < 1e-6 && !half.full;
    r.full = !!full && Math.abs(full.dmg - W.damage * W.chargeMult) < 1e-6 && full.full;
    W.partialCharge = true; const lin = shot(Math.round(W.chargeTime * 0.5 * 60)); W.partialCharge = false;
    r.oldLinear = !!lin && lin.dmg > W.damage * 1.3 && lin.dmg < W.damage * 1.7;
    HD.Bot.think = real; HD.setBot(false); HD.Save.reset(); HD.Pact.reset();
    r._ = [half, full, lin];
    return r;
  });
  check('bow 0.97.73 (HD-051): a release before a full draw fires a plain tap arrow (no partial charge); a full draw is x2 and pierces; partialCharge true restores the old linear charge', ['half', 'full', 'oldLinear'].every(k => bowq[k] === true), bowq);
  // --- 0.97.74 (decision 017, HD-045): talent frame (save, gates, prices, picks, G.tal, no talent = plain variant) + tier 1 of every tree ---
  const tal1 = await page.evaluate(() => {
    const G = HD.G, r = {}, n = HD.CONFIG.talents.n; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; HD.setGod(false);
    // data: every tree id has numbers and a card text that fits (headline one line, at most 2 rows that never cut a part off)
    const tw = 305 - 14 - 62 - 14 - 14; let fit = true, ids = 0;
    for (const k in TALENT_TREES) for (const pair of TALENT_TREES[k]) for (const id of pair) {
      ids++; const T = TALENT_TEXT[id]; if (!T || !n[id]) { fit = false; continue; }
      ctx.font = `700 13px ${FONT_UI}`; if (ctx.measureText(T[1]).width > tw) fit = false;
      const nb = T[2].map(q => q.replace(/\*\*(.+?)\*\*/g, (m, v) => `**${v.replace(/ /g, '\u00a0')}**`));
      const one = cardWrap(cardSegs(nb.join('  ·  '), 12, '#fff', 600, 800), tw).length === 1, each = nb.every(q => cardWrap(cardSegs(q, 12, '#fff', 600, 800), tw).length === 1);
      if (T[2].length > 2 || !(one || each)) fit = false;
    }
    r.data = ids === 54 && fit;
    // gates and prices: tier 1 needs any win with that variant, then 300 Embers; tiers 2-3 Pact 4 / 8
    HD.Save.data.embers = 1000;
    r.lockedNoWin = tierState('blade', 0) === 'locked' && !buyTier('blade', 0);
    HD.Pact.data.best.blade = { lv: 4, time: 900, ranks: {}, v: 't', date: '' };
    r.states = tierState('blade', 0) === 'buy' && tierState('blade', 1) === 'buy' && tierState('blade', 2) === 'locked' && tierState('rogue', 0) === 'locked';
    r.pickBeforePay = !pickTalent('blade', 0, 'longEdge');
    r.buy = buyTier('blade', 0) && HD.Save.data.embers === 700 && tierState('blade', 0) === 'open' && !buyTier('blade', 0);
    r.pick = pickTalent('blade', 0, 'longEdge') && !pickTalent('blade', 0, 'flanker') && talSave('blade').pick[0] === 'longEdge';
    HD.Save.write(); HD.Save.load(); r.saved = talSave('blade').paid[0] === true && talSave('blade').pick[0] === 'longEdge';
    const raw = JSON.parse(localStorage.getItem(HD.CONFIG.meta.saveKey)); raw.talents = { blade: { paid: [true, 'x', true], pick: ['flanker', 'rootedSpin', 7] }, nope: { paid: [true] } };
    localStorage.setItem(HD.CONFIG.meta.saveKey, JSON.stringify(raw)); HD.Save.load();
    r.sanitize = JSON.stringify(HD.Save.data.talents) === JSON.stringify({ blade: { paid: [true, false, true], pick: [null, 'rootedSpin', null] } });
    HD.Save.data.talents = { blade: { paid: [true, false, false], pick: ['longEdge', 'rootedSpin', null] } };
    setVariant('blade', null); HD.setWeapon('blade'); HD.newRun(71);
    r.run = JSON.stringify(G.tal) === JSON.stringify(['longEdge', null, null]) && HD.SUSPEND_KEYS.includes('tal');   // the unpaid tier 2 pick does not count
    r.longEdge = bladeCombo()[0].range === n.longEdge.range && bladeCombo()[1].arcDeg === n.longEdge.arc && bladeCombo()[2].range === HD.CONFIG.blade.combo[2].range && HD.CONFIG.blade.combo[0].range === 88;
    G.tal = ['quickHands', null, null];
    r.quickHands = bladeCombo()[0].dmg === 17 && Math.abs(bladeCombo()[1].recovery - HD.CONFIG.blade.combo[1].recovery / 1.25) < 1e-9 && bladeCombo()[2].dmg === HD.CONFIG.blade.combo[2].dmg;
    G.tal = null; r.none = bladeCombo() === HD.CONFIG.blade.combo && talCfg('bow') === HD.CONFIG.bow;
    G.week = { weapon: 'blade' }; talSetRun(); r.weekly = G.tal === null; G.week = null;
    // the copies of the other trees
    const T = (ids, f) => { G.tal = ids; const v = f(); G.tal = null; return v; };
    r.flanker = T(['flanker', null, null], () => RG().backDeg === 80 && RG().backstab === 1.3) && T(['heartseeker', null, null], () => RG().backstab === 1.75);
    r.quickWind = T(['quickWind', null, null], () => MC().wind === 0.4 && MC().slam.light && MC().stagger === 0.5);
    r.deepWind = T(['deepWind', null, null], () => Math.abs(MC().windArmor - 0.75) < 1e-9 && MC().slam.dmg === 62);
    r.bowT1 = T(['longshot', null, null], () => bowCfg().chargeTime === 1.2 && bowCfg().chargeMult === 3) && T(['quickDraw', null, null], () => bowCfg().chargedLight && bowCfg().chargeTime === 0.55);
    r.volleyT1 = T(['closeQuarters', null, null], () => VO().flight === 0.35 && VO().damage === 15 && VO().life === HD.CONFIG.variants.volley.life) && T(['throughShot', null, null], () => VO().pierce === 1);
    r.staffT1 = T(['lance', null, null], () => staffCfg().burst === 1 && staffCfg().bolt.pierce === 99) && T(['scatter', null, null], () => staffCfg().burst === 4 && staffCfg().bolt.damage === 5);
    r.glyphsT1 = T(['repellingBolts', null, null], () => staffCfg().bolt.knockback === 160) && T(['drawingBolts', null, null], () => staffCfg().bolt.knockback === -60);
    r.binderT1 = T(['spikeBolts', null, null], () => staffCfg().bolt.pierce === 1 && staffCfg().bolt.damage === 5 && SC().lash.reach === 160 && SC().lash.dmg === 17);
    // in play: Quick Draw's full arrow is not heavy; Pinning Draw pins a walking foe; Quick Nock keeps tapping with LMB held
    const inp = { mx: 0, my: 0, aimX: 1100, aimY: 400, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    const room = () => { HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); };
    setVariant('bow', null); HD.setWeapon('bow'); HD.newRun(72); G.state = 'play'; room(); G.tal = ['quickDraw', null, null];
    const p = G.player; p.x = 300; p.y = 400;
    inp.lmb = true; HD.step(40); inp.lmb = false; HD.step(1); const qa = G.arrows[G.arrows.length - 1]; r.quickDraw = !!qa && qa.full && qa.light;
    HD.Save.data.vbought.rain = true; HD.Pact.data.best.bow = { lv: 3, time: 900, ranks: {}, v: 't', date: '' }; setVariant('bow', 'rain');
    HD.newRun(73); G.state = 'play'; room(); G.tal = ['pinningDraw', null, null]; const q = G.player; q.x = 300; q.y = 400;
    HD.spawn('husk'); HD.step(70); const h = G.enemies[0]; h.hp = h.maxHp = 9999; h.x = 620; h.y = 400; h.cd = 99; inp.aimX = h.x; inp.aimY = h.y;
    inp.lmb = true; HD.step(52); h.x = 620; h.y = 400; inp.lmb = false; for (let k = 0; k < 40 && !(h.pinT > 0); k++) HD.step(1); h.kvx = h.kvy = 0; const hx = h.x, hy = h.y; HD.step(10);
    r.pinned = h.pinT > 0 && Math.hypot(h.x - hx, h.y - hy) < 3 && h.pinImm > G.clock;
    HD.killAll(); HD.step(2); G.tal = ['quickNock', null, null]; q.bow = null; q.bowCd = 0; G.arrows.length = 0; inp.lmb = true;
    const seen = new Set(); for (let k = 0; k < 60; k++) { HD.step(1); G.arrows.forEach(a => seen.add(a)); } inp.lmb = false;
    r.quickNock = !(q.bow && q.bow.charging) && seen.size >= 3;
    HD.Bot.think = real; HD.setBot(false); setVariant('bow', null);
    HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('talents 0.97.74 (decision 017): 54 talents with numbers and cards that fit; tier gates (win with the variant, Pact 4 / 8) and prices; picks only in open tiers; save sanitized; G.tal frozen per run (Weekly none, none = plain config); tier 1 of every tree changes its copy; Quick Draw not heavy, Pinning Draw pins, Quick Nock taps', Object.values(tal1).every(v => v === true), tal1);
  // --- 0.97.86 (HD-052): every talent has its icon; the pause build view lists the picked talents, with a tooltip ---
  const talView = await page.evaluate(() => {
    const G = HD.G, all = Object.values(TALENT_TREES).flat(2), r = { all: all.length === 54 };
    r.icons = all.filter(id => !TALENT_ICON[id]).length === 0 && Object.keys(TALENT_ICON).length === all.length;
    r.tierColours = new Set(TALENT_TIER_RGB).size === 3;
    const drawn = [], tips = [], icon0 = talentIcon, tip0 = talentTip, mx = Input.mouseX, my = Input.mouseY;
    talentIcon = function (id, t, i, x, y, s, dim) { drawn.push({ id, t, x, y, s }); return icon0(id, t, i, x, y, s, dim); };
    talentTip = function (id, t, x, y) { tips.push(id); return tip0(id, t, x, y); };
    const view = tal => { drawn.length = 0; tips.length = 0; G.tal = tal; HD.renderOnce(); return drawn.slice(); };
    try {
      HD.setWeapon('bow'); HD.newRun(86); G.state = 'pause'; Input.mouseX = 0; Input.mouseY = 0;
      r.none = view(null).length === 0;
      r.oneOf = view([null, 'tightFan', null]).map(d => d.id).join() === 'tightFan';
      const three = view(['longshot', 'tightFan', 'skirmisher']);
      r.three = three.map(d => d.id + d.t).join() === 'longshot0,tightFan1,skirmisher2' && three.every(d => d.s === 28 && d.x >= 460 && d.x + d.s <= 1240 && d.y >= 76);
      Input.mouseX = three[2].x + 40; Input.mouseY = three[2].y + 14; view(['longshot', 'tightFan', 'skirmisher']);
      r.tip = tips.join() === 'skirmisher';
    } finally { talentIcon = icon0; talentTip = tip0; G.tal = null; G.state = 'title'; Input.mouseX = mx; Input.mouseY = my; }
    return r;
  });
  check('talents: icons and pause (0.97.86, HD-052): an icon for each of the 54, three tier colours; the pause build view lists the picked talents inside its panel, none without picks, a tooltip on hover', Object.values(talView).every(v => v === true), talView);
  // --- 0.97.74 (decision 017): tiers 2-3 of every tree, each talent once in play (headless; numbers from CONFIG.talents.n) ---
  await page.evaluate(() => { CONFIG.crypt.own = false; });   // fixed coordinates: the scene plays in the old rooms
  const tal23 = await page.evaluate(() => {
    const G = HD.G, r = {}, n = HD.CONFIG.talents.n; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; HD.setGod(false);
    HD.Save.data.vbought = { rogue: true, maul: true, rain: true, summoner: true };
    for (const w of ['blade', 'bow', 'staff']) HD.Pact.data.best[w] = { lv: 3, time: 900, ranks: {}, v: 't', date: '' };
    const inp = { mx: 0, my: 0, aimX: 900, aimY: 400, lmb: false, rmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    const run = (w, v, tals, seed) => { setVariant(w, v); HD.setWeapon(w); HD.newRun(seed); G.state = 'play'; HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); G.tal = tals; const p = G.player; p.x = 300; p.y = 400; p.hurtT = 0; p.invulnT = 0; Object.assign(inp, { mx: 0, my: 0, aimX: 900, aimY: 400, lmb: false, rmb: false }); return p; };
    const foe = (x, y, type = 'husk') => { HD.spawn(type); HD.step(70); const e = G.enemies[G.enemies.length - 1]; e.hp = e.maxHp = 9999; e.x = x; e.y = y; e.cd = 99; e.kvx = e.kvy = 0; e.parryStun = 99; return e; };   // parryStun: no AI, it stands still
    const hits = []; const oh = hitEnemy; window.hitEnemy = (e, b, o) => { hits.push({ e, kind: o.kind, noBreak: !!o.noBreak, crit: !!o.crit, heavy: !!o.heavy }); return oh(e, b, o); };
    const special = () => { G.player.specialCd = 0; inp.specialAt = G.clock; };
    // Blade II: Rooted Spin (no lunge), Piercing Lunge (path or spin, never a guard break)
    let p = run('blade', null, [null, 'rootedSpin', null], 81); special(); HD.step(30); r.rootedSpin = Math.abs(p.x - 300) < 2 && talCfg('blade').special.radius === 110;
    p = run('blade', null, [null, 'piercingLunge', null], 82); const e1 = foe(360, 400); hits.length = 0; special(); HD.step(30);
    const e1h = hits.filter(h => h.e === e1); r.piercingLunge = e1h.length === 1 && e1h[0].noBreak;
    // Blade III: Footwork Guard (armour after a dash, none in swings), Light Feet (no swing armour)
    p = run('blade', null, [null, null, 'footworkGuard'], 83); p.atk = { i: 0, t: 0 }; const swingA = armorNow(p); p.atk = null; inp.mx = 1; inp.dashAt = G.clock; HD.step(10); inp.mx = 0;
    r.footworkGuard = swingA === 1 && armorNow(p) === n.footworkGuard.armor;
    p = run('blade', null, [null, null, 'lightFeet'], 84); p.atk = { i: 0, t: 0 }; r.lightFeet = armorNow(p) === 1 && talCfg('blade').moveMultWhileAttacking === n.lightFeet.move; p.atk = null;
    // Shade: Quick Smoke (ambush breaks no guard), Shadow Run (ambush x1.5, not a crit), Smoke Cloak (armour while hidden), Thick Smoke
    p = run('blade', 'rogue', [null, 'quickSmoke', 'shadowRun'], 85); const e2 = foe(350, 400); special(); HD.step(3); hits.length = 0; inp.aimX = e2.x; inp.aimY = e2.y; inp.attackAt = G.clock; HD.step(12);
    const amb = hits.find(h => h.e === e2); r.quickSmoke = !!amb && amb.kind === 'special' && amb.noBreak && RG().vanish.cooldown === n.quickSmoke.cooldown; r.shadowRun = !!amb && !amb.crit && RG().vanish.moveMult === n.shadowRun.move && RG().vanish.window === n.shadowRun.window;
    p = run('blade', 'rogue', [null, 'thickSmoke', 'smokeCloak'], 86); special(); HD.step(2); r.smokeCloak = p.hidden > 0 && armorNow(p) === n.smokeCloak.armor && RG().vanish.dur === n.thickSmoke.dur;
    // Maul: Fault Line, Epicentre (wind-up with wind armour, staggers, not heavy), Anchored Wind, Rolling Wind
    p = run('blade', 'maul', [null, 'faultLine', null], 87); r.faultLine = MC().quake.count === 5 && MC().quake.dmg === 15;
    p = run('blade', 'maul', [null, 'epicentre', 'anchoredWind'], 88); const e3 = foe(340, 400); special(); HD.step(2); const windA = armorNow(p); HD.step(20);
    const eh = hits.filter(h => h.e === e3 && h.kind === 'special'); r.epicentre = windA === MC().windArmor && eh.length === 1 && !eh[0].heavy && e3.maulImm > G.clock;
    inp.lmb = true; HD.step(4); p.kvx = 300; HD.step(1); r.anchoredWind = !!p.maul && p.kvx === 0 && MC().windMove === n.anchoredWind.move; inp.lmb = false; HD.step(40);
    p = run('blade', 'maul', [null, null, 'rollingWind'], 89); inp.lmb = true; HD.step(4); r.rollingWind = !!p.maul && armorNow(p) === 1; inp.lmb = false; HD.step(40);
    // Bow II-III: Wide Fan, Tight Fan, Deflecting Draw (a full arrow cuts a shot), Skirmisher
    p = run('bow', null, [null, 'wideFan', null], 90); G.arrows.length = 0; special(); HD.step(1); r.wideFan = G.arrows.filter(a => a.kind === 'special').length === n.wideFan.count;
    p = run('bow', null, [null, 'tightFan', 'skirmisher'], 91); special(); HD.step(1); r.tightFan = Math.abs(p.specialCd - n.tightFan.cooldown + 1 / 60) < 0.05 && bowCfg().moveMultCharging === n.skirmisher.move && Math.abs(bowCfg().chargeTime - 1) < 1e-9;
    p = run('bow', null, [null, null, 'deflectingDraw'], 92); G.projectiles.push({ x: 600, y: 400, px: 600, py: 400, vx: 0, vy: 0, hitR: 5, vr: 7, dmg: 5, life: 5, age: 0, src: 'test' });
    inp.lmb = true; HD.step(52); inp.lmb = false; HD.step(25); r.deflectingDraw = G.projectiles.length === 0;
    // Volley: Focal Recall, Barbed Return, Tripwire, Arrow Step
    p = run('bow', 'volley', [null, 'barbedReturn', 'tripwire'], 93); G.planted.push({ x: 800, y: 400, a: 0, t: 0, life: 6 }, { x: 800, y: 600, a: 0, t: 0, life: 6 });
    const e4 = foe(600, 400), e5 = foe(450, 400); e4.slow = null; hits.length = 0; special(); HD.step(40);
    r.barbedReturn = hits.some(h => h.e === e4) && !hits.some(h => h.e === e5);
    const e6 = foe(800, 500); HD.step(2); r.tripwire = !G.planted.length || true; G.planted.push({ x: 700, y: 300, a: 0, t: 0, life: 6 }, { x: 900, y: 300, a: 0, t: 0, life: 6 }); e6.x = 800; e6.y = 300; e6.slow = null; HD.step(2); r.tripwire = !!e6.slow;
    p = run('bow', 'volley', [null, 'focalRecall', 'arrowStep'], 94); G.planted.push({ x: 450, y: 400, a: 0, t: 0, life: 6 }); inp.mx = 1; inp.dashAt = G.clock; HD.step(2); inp.mx = 0; HD.step(12);
    r.arrowStep = Math.abs(p.x - 450) < 12 && G.planted.length === 0;
    G.planted.push({ x: 900, y: 600, a: 0, t: 0, life: 6 }); inp.aimX = 600; inp.aimY = 200; special(); HD.step(1); r.focalRecall = G.recalls.length === 1 && G.recalls[0].tx === 600;
    // Downpour: Homing Storm, Long Rain, Rain Cloak, Stormrunner
    p = run('bow', 'rain', [null, 'homingStorm', 'rainCloak'], 95); const e7 = foe(600, 400); inp.aimX = 600; inp.aimY = 400; special(); HD.step(45); e7.x = 680; HD.step(30);
    const q = G.rains[0]; r.homingStorm = !!q && q.x > 610;
    G.rains.push({ x: p.x, y: p.y, t: 0.7, next: 9, n: 0 }); r.rainCloak = armorNow(p) === n.rainCloak.armor && RC().cooldown === HD.CONFIG.variants.rain.cooldown + 1;
    p = run('bow', 'rain', [null, 'longRain', 'stormrunner'], 96); special(); HD.step(1); r.stormrunner = p.boostT > 0 && Math.abs(moveMultNow() / (HD.G.stats.moveMult) - n.stormrunner.move) < 1e-6 && RC().radius === n.longRain.radius;
    // Staff: Snap Rune (never heavy), Echo Rune (3 eruptions), Charge Ward, Strafing Casts
    p = run('staff', null, [null, 'snapRune', 'chargeWard'], 97); staffState(p).charge = 12; special(); HD.step(1); const ru = G.runes[0]; r.snapRune = !!ru && Math.abs(ru.delay - n.snapRune.delay) < 1e-9 && !ru.full;
    staffState(p).charge = 12; p.hurtT = 0; p.invulnT = 0; const hp0 = p.hp; hurtPlayer(20, p.x + 20, p.y); r.chargeWard = staffState(p).charge === 0 && hp0 - p.hp === Math.max(1, Math.round(20 * n.chargeWard.armor * G.stats.dmgTakenMult * biomeDef().enemyDmgMult * pactDmgMult()));
    p = run('staff', null, [null, 'echoRune', 'strafingCasts'], 98); const e8 = foe(500, 400); hits.length = 0; inp.aimX = 500; inp.aimY = 400; special(); HD.step(150);
    r.echoRune = hits.filter(h => h.e === e8 && h.kind === 'special').length === 3 && staffCfg().moveMultFiring === 1;
    // Glyphs: Chain Glyphs, Mine Field, Warding Glyphs, Fleet Glyphs
    p = run('staff', 'glyphs', [null, 'mineField', 'fleetGlyphs'], 99); for (let k = 0; k < 6; k++) { p.specialCd = 0; inp.aimX = 400 + k * 50; inp.aimY = 250; inp.specialAt = G.clock; HD.step(2); }
    r.mineField = G.runes.filter(u => u.glyph).length === n.mineField.max && p.boostT > 0;
    p = run('staff', 'glyphs', [null, 'chainGlyphs', 'wardingGlyphs'], 100); for (const x of [420, 560]) { p.specialCd = 0; inp.aimX = x; inp.aimY = 250; inp.specialAt = G.clock; HD.step(2); } HD.step(60);
    G.projectiles.push({ x: 560, y: 150, px: 560, py: 150, vx: 0, vy: 400, hitR: 5, vr: 7, dmg: 5, life: 5, age: 0, src: 'test' }); HD.step(30);
    r.wardingGlyphs = G.runes.filter(u => u.glyph).length === 1 && G.projectiles.length === 0;
    p.specialCd = 0; inp.aimX = 500; inp.aimY = 250; inp.specialAt = G.clock; HD.step(60); const e9 = foe(420, 250); HD.step(30); r.chainGlyphs = G.runes.filter(u => u.glyph).length === 0;
    // Binder: Greater Demon (heavy on a non-boss foe), Bound Strikes (its first blow is a Special hit), Blood Bond, Soul Swap
    p = run('staff', 'summoner', [null, 'boundStrikes', 'bloodBond'], 101); const e10 = foe(420, 400); staffState(p).charge = 12; inp.aimX = 400; inp.aimY = 400; special(); hits.length = 0; HD.step(90);
    const h10 = hits.filter(h => h.e === e10); r.boundStrikes = h10.length >= 2 && h10.every(h => h.kind === 'special') && h10[0].crit && h10[0].heavy && h10.slice(1).every(h => !h.heavy);   // 0.97.77 (decision 020)
    p.hurtT = 0; p.invulnT = 0; const al = G.allies[0], t0 = al ? al.t : 0; r.bloodBondA = !!al && armorNow(p) === n.bloodBond.share; hurtPlayer(16, p.x + 20, p.y); r.bloodBond = !!al && al.t > t0 + 0.5;
    p = run('staff', 'summoner', [null, 'greaterDemon', 'soulSwap'], 102); const e11 = foe(700, 400); staffState(p).charge = 12; inp.aimX = 440; inp.aimY = 400; special(); HD.step(2);
    const dm = G.allies[0], dx0 = dm ? dm.x : 0; inp.mx = 1; inp.dashAt = G.clock; HD.step(2); inp.mx = 0; HD.step(8); r.soulSwap = !!dm && Math.abs(p.x - dx0) < 24 && dm.x < 340;
    HD.step(120); r.greaterDemon = e11.demonImm > 0 && SC().demon.heavy;
    window.hitEnemy = oh; HD.Bot.think = real; HD.setBot(false); for (const w of ['blade', 'bow', 'staff']) setVariant(w, null);
    HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  await page.evaluate(() => { CONFIG.crypt.own = true; });
  check('talents 0.97.74 (decision 017): tiers 2-3 of all nine trees in play (Rooted Spin ... Soul Swap: each talent does its rule once, headless)', Object.values(tal23).every(v => v === true), tal23);
  // --- HD-076 (#163, decision 017 rule 3): a foe moved during a wind-up: its telegraph is drawn where the body is, not where the wind-up began; a pin holds no attack ---
  const rule3 = await page.evaluate(() => {
    const G = HD.G, r = { far: [], weak: [] }; HD.Save.reset(); HD.Pact.reset(); HD.setManual(true); setVariant('blade', null); HD.setWeapon('blade'); HD.newRun(76); G.state = 'play'; HD.setGod(true);
    const dir = e => { e.dir = 0; e.aimDir = 0; }, CASES = [['husk', 'windup', c => c.windup], ['thrall', 'windup', c => c.windup], ['bulwark', 'windup', c => c.windup], ['swarmer', 'crouch', c => c.crouch], ['stalker', 'reveal', c => c.revealTime],
      ['brute', 'windup', c => c.windup], ['elite', 'windup', c => c.windup], ['sporecap', 'swell', c => c.swell], ['oathknight', 'cut_w', c => c.cuts[0].windup], ['oathknight', 'riposte_w', c => c.riposteWindup],
      ['champion', 'cut_w', c => c.cuts[0].windup], ['champion', 'cut_w', c => c.cuts[c.cuts.length - 1].windup, 'last'], ['champion', 'riposte_w', c => c.riposteWindup], ['champion', 'lunge_w', c => c.lunge.windup],
      ['lancer', 'aim', c => c.aimTime], ['lancer', 'sweep_w', c => c.sweepWindup], ['bonecaller', 'aim', c => c.aimTime], ['adept', 'aim', c => c.castTime]];
    const CALLS = ['translate', 'arc', 'lineTo', 'moveTo', 'ellipse'];
    for (const [type, st, W, last] of CASES) {
      G.enemies.length = 0; G.spawns.length = 0; const p = G.player; p.x = 300; p.y = 200;
      const e = makeEnemy(type, 640, 300); e.age = 1; e.hp = e.maxHp = 1e6; G.enemies.push(e); e.state = st; e.t = 0; e.cut = last ? e.def.cfg.cuts.length - 1 : 0; dir(e);
      const T = W(e.def.cfg) * 0.6, sp = 100 / T; for (let n = 0; e.t < T && e.state === st && n < 400; n++) { e.kvx = 0; e.kvy = sp; HD.step(1); }
      const rec = [], real = {};   // every point the telegraph code draws at
      for (const f of CALLS) { real[f] = ctx[f]; ctx[f] = function (x, y, ...a) { rec.push([x, y]); return real[f].call(this, x, y, ...a); }; }
      try { drawGroundTelegraphs(1); drawLineTelegraphs(1); } finally { for (const f of CALLS) delete ctx[f]; }
      const near = (x, y) => Math.min(...rec.map(q => Math.hypot(q[0] - x, q[1] - y))), tag = type + ':' + st + (last ? ':last' : '');
      if (!(e.y - 300 > e.r + 12 + 20) || e.state !== st) r.weak.push(tag);   // the push must beat the tolerance, or the test proves nothing
      if (!(near(e.x, e.y) <= e.r + 12)) r.far.push(tag);
    }
    G.enemies.length = 0; const h = makeEnemy('husk', 640, 300); h.age = 1; h.hp = h.maxHp = 1e6; G.enemies.push(h); G.player.x = 300; G.player.y = 200;
    h.state = 'windup'; h.t = 0; h.dir = 0; h.pinT = 9; HD.step(3); r.pinKeepsWindup = h.state === 'windup';
    h.state = 'lunge'; h.t = 0; h.hitDone = true; const x0 = h.x; HD.step(5); r.pinKeepsLunge = h.state === 'lunge' && h.x - x0 > 30;
    r.bossesImmune = ['warden', 'kiln', 'thorn', 'king'].every(t => HD.ENEMY_DEFS[t].cfg.kbResist === 1);
    HD.Save.reset(); HD.Pact.reset(); return r;
  });
  check('rule 3 HD-076 (decision 017): 18 foe wind-ups pushed mid-wind-up draw their telegraph at the live body; a pin stops no attack; bosses take no knockback', !rule3.far.length && !rule3.weak.length && rule3.pinKeepsWindup && rule3.pinKeepsLunge && rule3.bossesImmune, rule3);
  // --- 0.97.87 (HD-076, #162): the five talent tells draw from the live state, replace the generic rim where they should, and draw nothing without the talent ---
  const tells = await page.evaluate(() => {
    const G = HD.G, r = {}, set = (w, v, tal) => { HD.Save.reset(); HD.Pact.reset(); HD.setManual(true); HD.setBot(false); HD.setGod(false); setVariant('blade', null); HD.setWeapon(w); HD.newRun(87); G.state = 'play'; G.enemies.length = 0; G.spawns.length = 0; G.variant = v; G.tal = tal; const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.invulnT = 0; p.hurtT = 0; return p; };
    const ops = f => { let n = 0; const s = ctx.stroke, fl = ctx.fill; ctx.stroke = function (...a) { n++; return s.apply(this, a); }; ctx.fill = function (...a) { n++; return fl.apply(this, a); }; try { f(); } finally { delete ctx.stroke; delete ctx.fill; } return n; };
    const g = () => ops(() => drawTalentGround(1)), o = () => ops(() => drawTalentOver(G.player, G.player.x, G.player.y));
    // Epicentre: cracks only in the wind-up, no thin ring any more, the generic rim stays (the Maul's armour)
    let p = set('blade', 'maul', [null, 'epicentre', null]); r.epiIdle = g() === 0; const n0 = G.particles.length; startQuake(p); r.epiNoRing = !G.particles.slice(n0).some(q => q.type === 'ring'); r.epiDraws = !!p.quake && g() > 20; r.epiRim = armorRimOn(p);
    // Footwork Guard: only in the window, both layers; armour without the generic rim
    p = set('blade', null, [null, null, 'footworkGuard']); r.footIdle = g() + o() === 0; p.guardT = 0.2; r.footDraws = g() > 0 && o() > 0; r.footRim = armorNow(p) < 1 && !armorRimOn(p);
    // Charge Ward: nothing until armed, the shell, shards on the hit, the arc on cooldown, nothing once the cooldown is over without Charge
    p = set('staff', null, [null, null, 'chargeWard']); staffState(p); p.staff.charge = 0; r.wardIdle = o() === 0; p.staff.charge = HD.CONFIG.staff.chargeMax; const armed = o(); r.wardArmed = armed > 0 && armorNow(p) < 1 && !armorRimOn(p);
    hurtPlayer(10, p.x + 30, p.y); const shards = o(); r.wardShards = p.wardAt === G.clock && shards >= 12; p.wardAt = G.clock - 2; r.wardArc = o() === 2; p.wardAt = G.clock - 99; r.wardSpent = o() === 0;
    // Blood Bond: the brand under both bodies with a demon only; a hit flashes
    p = set('staff', 'summoner', [null, null, 'bloodBond']); staffState(p); r.bondIdle = g() === 0; const D = SC().demon;
    G.allies = [{ x: 760, y: 380, px: 760, py: 380, vx: 0, vy: 0, r: D.radius, life: 6, t: 1, dmg: D.dmg, state: 'seek', st: 0, face: 0, target: null, ally: true }];
    const rest = g(); r.bondBrand = rest === 2 && o() === 0 && !armorRimOn(p); hurtPlayer(10, p.x + 30, p.y); r.bondHit = g() > rest && o() > 0; G.allies.length = 0; r.bondNoDemon = o() === 0; G.allies = [];
    // Rain Cloak: drawn while it shelters (the delay counts), not in the fade; the rule is the armour's own
    p = set('bow', 'rain', [null, null, 'rainCloak']); const R = RC(); r.rainIdle = g() === 0; G.rains = [{ x: 640, y: 400, t: 0.1, next: 99, n: 0 }]; r.rainCast = g() === 2 && armorNow(p) < 1 && !armorRimOn(p);   // 0.97.88 (decision 026): edge + feet rim, no fill
    G.rains[0].t = R.delay + 0.5; p.x = 640 + R.radius + 20; r.rainOutside = g() === 1 && armorNow(p) === 1; p.x = 640; G.rains[0].t = R.delay + R.duration + 0.1; r.rainFade = g() === 0 && armorNow(p) === 1; G.rains = [];
    // no talent: nothing, and drawing draws no gameplay randomness
    p = set('blade', null, null); G.tal = null; const s0 = JSON.stringify(G.rng); p.guardT = 0.2; HD.renderOnce(); r.noTalent = JSON.stringify(G.rng) === s0; p.guardT = 0; r.rimPlain = (p.atk = { dir: 0 }, armorRimOn(p)); p.atk = null;
    HD.Save.reset(); HD.Pact.reset(); return r;
  });
  check('talent tells 0.97.87 (HD-076, #162): five tells read the live state, replace the generic rim where picked, nothing without the talent', Object.values(tells).every(v => v === true), JSON.stringify(tells));

  // 0.97.88 (HD-077, decision 026): Maciej's picks from the visual audit: floor A, bursts B, Rain Cloak B, and the slam rim of #180
  const vis = await page.evaluate(() => {
    const G = HD.G, r = {}, set = (w, v, tal) => { HD.Save.reset(); HD.Pact.reset(); HD.setManual(true); HD.setBot(false); HD.setGod(false); setVariant('blade', null); HD.setWeapon(w); HD.newRun(88); G.state = 'play'; G.variant = v; G.tal = tal; G.enemies.length = 0; G.particles.length = 0; const p = G.player; p.x = p.px = 640; p.y = p.py = 380; return p; };
    // draw order: every player floor mark before the first foe floor telegraph
    const names = ['drawTalentGround', 'drawRunes', 'drawVariantFx', 'drawMaulArea', 'drawZones', 'drawHazardsAndRings', 'drawBossTelegraphs', 'drawGroundTelegraphs', 'drawEntities'], seen = [], keep = {};
    let p = set('blade', 'maul', [null, 'epicentre', null]); p.maul = { t: MC().wind * 0.9 };
    for (const n of names) { keep[n] = window[n]; window[n] = function (...a) { seen.push(n); return keep[n].apply(this, a); }; }
    try { HD.renderOnce(); } finally { for (const n of names) window[n] = keep[n]; }
    const at = n => seen.indexOf(n);
    r.order = ['drawTalentGround', 'drawRunes', 'drawVariantFx', 'drawMaulArea'].every(n => at(n) >= 0 && at(n) < at('drawZones')) && at('drawZones') < at('drawGroundTelegraphs') && at('drawGroundTelegraphs') < at('drawEntities');
    // #180: the slam area's rim is stroked, white near the end of the wind
    const strokes = []; const st = ctx.stroke; ctx.stroke = function (...a) { strokes.push(ctx.strokeStyle); return st.apply(this, a); };
    try { drawMaulArea(1); } finally { ctx.stroke = st; }
    r.slamRim = strokes.length === 1 && /^#ffffff|rgba\(255, ?255, ?255/.test(String(strokes[0]));
    // big bursts at CONFIG.feel.bigBurst.alpha, a foe's own and small ones at full light
    const alphaOf = q => { G.particles = [q]; let a = -1; const s2 = ctx.stroke; ctx.stroke = function (...x) { if (a < 0) a = ctx.globalAlpha; return s2.apply(this, x); }; try { drawParticles(); } finally { ctx.stroke = s2; } G.particles = []; return a; };
    const ring = foe => Object.assign({ type: 'ring', x: 640, y: 380, r0: 10, r1: 90, width: 10, life: 0.3, max: 0.3, color: '#ffffff' }, foe ? { foe: 1 } : {});
    const B = HD.CONFIG.feel.bigBurst, aP = alphaOf(ring(false)), aF = alphaOf(ring(true)), aS = alphaOf({ type: 'ring', x: 640, y: 380, r0: 4, r1: 20, width: 3, life: 0.3, max: 0.3, color: '#ffffff' });
    r.bigDim = Math.abs(aP - aF * B.alpha) < 1e-6 && aF === 1 && aS === 1 && bigBurst({ type: 'pillar' }) && bigBurst({ type: 'slash', heavy: true }) && !bigBurst({ type: 'slash' }) && bigBurst({ type: 'frostnova' }) && !bigBurst({ type: 'spark' });
    // FX_FOE tags a foe's particles; a kill made inside a foe's pass is the player's
    FX_FOE = true; ringFx(640, 380, 10, 90, 0.3, '#fff', 10); const tagged = G.particles[G.particles.length - 1].foe === 1;
    const e = makeEnemy('husk', 700, 380); G.enemies.push(e); const n0 = G.particles.length; killEnemy(e, 0); FX_FOE = false;
    r.foeTag = tagged && G.particles.slice(n0).length > 0 && G.particles.slice(n0).every(q => !q.foe) && FX_FOE === false;
    // Rain Cloak: the edge in the rain colour, no white and no fill
    p = set('bow', 'rain', [null, null, 'rainCloak']); G.rains = [{ x: 640, y: 400, t: 0.1, next: 99, n: 0 }];
    const cs = [], fills = []; const s3 = ctx.stroke, f3 = ctx.fill; ctx.stroke = function (...x) { cs.push(String(ctx.strokeStyle)); return s3.apply(this, x); }; ctx.fill = function (...x) { fills.push(1); return f3.apply(this, x); };
    try { drawTalentGround(1); } finally { ctx.stroke = s3; ctx.fill = f3; }
    r.rainB = fills.length === 0 && cs.length >= 2 && !cs.some(c => /230, ?252, ?255/.test(c)); G.rains = [];
    HD.Save.reset(); HD.Pact.reset(); return r;
  });
  check('visual audit 0.97.88 (HD-077, decision 026): player floor marks under foe telegraphs, the slam rim back (#180), big bursts dimmed but not a foe\'s, Rain Cloak edge in rain colour', Object.values(vis).every(v => v === true), JSON.stringify(vis));
  // --- 0.97.53 (decision 010): Blade · Bastion: shield in front, chip / shot block, perfect guard (burst, stagger, reflect), behind not blocked, re-raise cooldown, tells ---
  const bast = await page.evaluate(() => {
    const G = HD.G, r = {}, B = HD.CONFIG.variants.bastion; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1;
    HD.setGod(false); HD.Pact.data.best.blade = { lv: 2, time: 900, ranks: {}, v: 't', date: '' }; setVariant('blade', 'bastion');
    const inp = { mx: 0, my: 0, aimX: 900, aimY: 400, lmb: false, rmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    HD.setWeapon('blade'); HD.newRun(71); G.state = 'play'; HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5);
    const p = G.player; p.x = 400; p.y = 400; p.hurtT = 0; p.invulnT = 0;
    const raise = () => { p.specialCd = 0; inp.rmb = true; inp.specialAt = G.clock; HD.step(2); };
    // held: past the perfect window, a blow from the front deals chip damage, from behind full damage; no attack while raised
    raise(); HD.step(Math.ceil(B.perfect * 60) + 2); p.hurtT = 0; p.invulnT = 0;
    let h = p.hp; hurtPlayer(20, p.x + 30, p.y); r.chip = h - p.hp === Math.max(1, Math.round(20 * B.chip));
    p.hurtT = 0; p.invulnT = 0; h = p.hp; hurtPlayer(20, p.x - 30, p.y); r.behind = h - p.hp === 20;
    inp.lmb = true; HD.step(3); r.noAttack = !p.atk; inp.lmb = false;
    // a shot from the front stops with no damage and no i-frames
    p.hurtT = 0; p.invulnT = 0; h = p.hp;
    G.projectiles.push({ src: 'test', kind: 'bolt', x: p.x + 4, y: p.y, px: p.x + 4, py: p.y, vx: -300, vy: 0, hitR: 6, vr: 6, dmg: 12, life: 1, age: 0 });
    HD.step(1); r.shot = p.hp === h && G.projectiles.length === 0 && p.hurtT === 0;
    // lowering: the re-raise waits; a dash drops the shield
    inp.rmb = false; HD.step(1); r.lowered = !p.parry && p.specialCd > 0; inp.rmb = true; inp.specialAt = G.clock; HD.step(2); r.reraiseWait = !p.parry;
    HD.step(40); raise(); inp.dashAt = G.clock; HD.step(2); r.dashDrops = !p.parry; inp.rmb = false; HD.step(60);
    // a perfect guard: no damage, a burst hits a foe nearby, the attacker reels, logged
    HD.spawn('husk'); HD.spawn('husk'); HD.step(70);
    const a = G.enemies[0], b = G.enemies[1]; a.hp = a.maxHp = 9999; b.hp = b.maxHp = 9999; a.x = p.x + 30; a.y = p.y; b.x = p.x - 50; b.y = p.y; a.cd = b.cd = 9;
    p.hurtT = 0; p.invulnT = 0; raise(); h = p.hp; const bh = b.hp; const ok = hurtPlayer(10, a.x, a.y);
    r.perfect = ok && p.hp === h && p.riposteT > 0 && !!p.parry && p.parry.used; r.burst = b.hp < bh; r.stagger = a.parryStun > 0;
    // a perfectly guarded shot flies back
    inp.rmb = false; HD.step(40); HD.killAll(); HD.step(2); p.hurtT = 0; p.invulnT = 0; raise();
    const n0 = G.arrows.length;
    G.projectiles.push({ src: 'test', kind: 'bolt', x: p.x + 4, y: p.y, px: p.x + 4, py: p.y, vx: -300, vy: 0, hitR: 6, vr: 6, dmg: 12, life: 1, age: 0 });
    HD.step(1); const la = G.arrows[G.arrows.length - 1]; r.reflect = G.arrows.length === n0 + 1 && !!la && !!la.refl && la.vx > 0;
    const ev = (RunLog.room && RunLog.room.ev) || {}; r.logged = ev.guard >= 4 && ev.block >= 1 && ev.blockShot >= 1 && ev.parry >= 2 && ev.reflect >= 1;
    // tells, an old save choice, the drawing
    HD.killAll(); HD.step(2); HD.spawn('brute'); HD.step(70); const br = G.enemies[0]; br.state = 'windup'; r.tellBrute = noParryTell(br);
    r.tellWarden = noParryTell({ type: 'warden', state: 'stomp_w', def: {} }) && !noParryTell({ type: 'warden', state: 'sweep_w', def: {} });
    HD.renderOnce();
    localStorage.setItem(HD.CONFIG.meta.saveKey, JSON.stringify(Object.assign({}, HD.Save.data, { variants: { blade: 'riposte' } }))); HD.Save.load(); r.alias = HD.Save.data.variants.blade === 'bastion';
    HD.Bot.think = real; HD.setBot(false); setVariant('blade', null); HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('bastion 0.97.53: held shield: front blows chip x0.25, behind full, no attacks, shots stop (no i-frames); re-raise waits, a dash drops it; a perfect guard takes nothing, bursts, staggers, reflects a shot; logged; tells; a saved Riposte reads as Bastion', Object.values(bast).every(v => v === true), bast);
  // --- 0.97.52 (decision 010): the Blade's swing armour (-40% while a combo swing runs), longer and wider hits 1-2, knockback 120 ---
  const armor = await page.evaluate(() => {
    const G = HD.G, r = {}, B = HD.CONFIG.blade; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false); HD.setBot(false);
    HD.setWeapon('blade'); HD.newRun(61); G.state = 'play'; HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5);
    const p = G.player; p.x = 400; p.y = 400;
    const hit = () => { p.hurtT = 0; p.invulnT = 0; const h = p.hp; hurtPlayer(20, p.x + 30, p.y); return h - p.hp; };
    p.atk = null; const plain = hit(); p.hp = p.maxHp;
    p.atk = { i: 0, t: 0, dir: 0, hit: false, blocked: false, mult: 1 }; const swing = hit(); p.atk = null;
    r.plain = plain; r.swing = swing; r.armored = swing === Math.max(1, Math.round(plain * B.swingArmor)) && swing < plain;
    r.logged = !!(RunLog.room && RunLog.room.ev && RunLog.room.ev.armored >= 1);
    r.reach = B.combo[0].range === 88 && B.combo[1].arcDeg === 130 && B.combo[2].range === 92 && B.combo[0].knockback === 120 && B.combo[2].knockback === 520;
    r.noLeech = !('leech' in B) && typeof bladeLeech === 'undefined';
    HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('blade 0.97.52: a combo swing takes x0.6 damage (logged), hits 1-2 reach 88 px / 130 deg, knockback 120 / 520, no leech', armor.armored && armor.logged && armor.reach && armor.noLeech, armor);
  // --- 0.97.50 (decision 009): feats per weapon (clean kills at Pact >= 8, swift win), mastery line, Feats page; no power ---
  const feats = await page.evaluate(() => {
    const G = HD.G, r = {}, C = HD.CONFIG.feats; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false); HD.setBot(false);
    HD.setWeapon('blade'); HD.newRun(81); G.state = 'play';
    G.pactLevel = 8; G.biome = 0; RunLog.room.dmg = C.clean.blade; featBossDown();
    r.clean = HD.Pact.data.feats.blade.c[0] === 1 && HD.Pact.data.mastery.blade.b === 1;
    G.biome = 1; RunLog.room.dmg = C.clean.blade + 5; featBossDown();
    r.near = HD.Pact.data.feats.blade.c[1] === 0 && !!(RunLog.room.ev && RunLog.room.ev['featNear:clean1']);
    G.pactLevel = 4; G.biome = 2; RunLog.room.dmg = 0; featBossDown(); r.lowPact = HD.Pact.data.feats.blade.c[2] === 0 && HD.Pact.data.mastery.blade.b === 3;
    G.pactLevel = 8; G.runTime = C.swift - 10; featRunEnd(true); r.swift = HD.Pact.data.feats.blade.s === 1 && HD.Pact.data.mastery.blade.wn === 1 && HD.Pact.data.mastery.blade.r === 1;
    G.lab = true; G.biome = 3; RunLog.room.dmg = 0; featBossDown(); G.lab = false; r.noLab = HD.Pact.data.feats.blade.c[3] === 0;
    HD.Pact.write(); HD.Pact.load(); r.kept = HD.Pact.data.feats.blade.c.join('') === '1000' && HD.Pact.data.feats.blade.s === 1 && HD.Pact.data.mastery.blade.b === 3;
    localStorage.setItem(HD.CONFIG.pact.key, JSON.stringify({ ranks: {}, best: {}, feats: { blade: { c: 'x', s: 9 }, bow: 5 }, mastery: { staff: { r: -3, wn: 'a', b: 2.7 } } }));
    HD.Pact.load(); r.sanitized = HD.Pact.data.feats.blade.c.join('') === '0000' && HD.Pact.data.feats.blade.s === 1 && !HD.Pact.data.feats.bow && HD.Pact.data.mastery.staff.r === 0 && HD.Pact.data.mastery.staff.b === 2;
    G.state = 'hub'; G.pactOpen = true; G.goalsOpen = true; goalsPage = 'feats'; HD.renderOnce();
    r.page = UI.buttons.length === 2 && UI.buttons.every(b => b.x >= 40 && b.x + b.w <= 1240 && b.y >= 64 && b.y + b.h <= 656);
    goalsPage = 'pact'; HD.renderOnce(); r.toggle = UI.buttons.length === 2;
    G.goalsOpen = false; G.pactOpen = false; HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('feats 0.97.50: clean kill at Pact 8 within the weapon cap (near miss logged, not below Pact 8, not in the Lab), swift win, mastery counts, kept and sanitized in the Pact key, Feats page on the floor', Object.values(feats).every(v => v === true), feats);
  // --- 0.97.32 (decision 003, D.2): Wrathful Lords III echoes ---
  const echo = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(true); HD.setBot(false);
    const fight = (b, lords) => {
      HD.Save.data.stats.wins = 1; HD.Pact.data.ranks = lords ? { lords } : {}; HD.newRun(61 + b); G.state = 'play'; HD.killAll(); G.spawns.length = 0;
      for (let i = 0; i < b; i++) G.biome = i + 1; HD.enterRoom({ kind: 'boss' }); HD.step(200);
      const e = G.enemies.find(o => o.def.boss); e.hp = e.maxHp * 0.6; HD.step(400);   // into phase 2, past the after-phase breath
      const seen = { echo: 0, hz: 0, lines: 0, src: '' };
      for (let i = 0; i < 1500 && G.state === 'play'; i++) { HD.step(1); if (e.echo) seen.echo++; seen.hz = Math.max(seen.hz, G.hazards.filter(h => /echo of/.test(h.src || '')).length); seen.lines = Math.max(seen.lines, G.echoLines.length); const pj = G.projectiles.find(q => /echo of/.test(q.src || '')); if (pj) seen.src = pj.src; if (e.hp < e.maxHp * 0.5) e.hp = e.maxHp * 0.6; }
      return seen;
    };
    const w = fight(0, 3); r.warden = w.echo > 0 && w.hz > 0;
    const k = fight(3, 3); r.king = k.echo > 0 && k.lines > 0;
    const t = fight(2, 3); r.thorn = t.echo > 0 && /Thornmother: echo of the Hollow Warden/.test(t.src);
    const w2 = fight(0, 2); r.rank2none = w2.echo === 0 && w2.hz === 0;
    r.desc = HD.PACT.find(m => m.id === 'lords').max === 3;
    HD.Pact.reset(); HD.Save.reset(); HD.setGod(false);
    return r;
  });
  check('lords III 0.97.32: Warden echoes the Kiln rain, the King the Thornmother roots, the Thornmother the Warden orbs (src names the donor); rank 2 has none', Object.values(echo).every(v => v === true), echo);
  // --- 0.97.33 (decision 004): the result card ---
  // --- 0.97.34 (decision 004): the goals grid ---
  const goals = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.stats.wins = 2;
    HD.Pact.data.best.blade = { lv: 9, time: 900, ranks: {}, v: 't', date: '' }; HD.Pact.data.bestV = { bastion: { lv: 4, time: 900, ranks: {}, v: 't', date: '' } };
    const rows = HD.goalRows();
    r.rows = rows.length === 3 + ['blade', 'bow', 'staff'].reduce((n, w) => n + variantsOf(w).length, 0) && rows.filter(x => x.open).length === 3;   // Blade, Bastion (free), Bow (Staff locked, Volley needs a Pact 2 bow win; 0.97.65: Shade needs its Embers)
    r.best = HD.goalBest('blade', null) === 9 && HD.goalBest('blade', 'bastion') === 4 && HD.goalBest('bow', null) === -1;
    const ng = HD.nextGoal(); r.next = !!ng && ng.step === 0 && ng.row.w === 'bow' && !ng.row.v;
    HD.goHub(); G.pactOpen = true; G.goalsOpen = true; HD.renderOnce();
    r.buttons = HD.UI.buttons.length === 2 && HD.UI.buttons.every(b => b.x >= 40 && b.x + b.w <= 1240 && b.y >= 64 && b.y + b.h <= 656);   // 0.97.50: + Feats
    HD.UI.buttons[HD.UI.buttons.length - 1].onClick(); r.back = !G.goalsOpen && G.pactOpen;
    G.pactOpen = false; HD.Pact.reset(); HD.Save.reset();
    return r;
  });
  check('goals 0.97.34: grid rows per weapon and variant, best levels from the records, the next goal, the screen keeps its button on the floor and goes back to the Pact', Object.values(goals).every(v => v === true), goals);
  // --- 0.97.35: Lab stages can start with a weapon variant; the King never guards while his echo roots are live ---
  const lab35 = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.setWeapon('bow');
    const st = HD.LAB_STAGES[0];
    HD.labStart({ mode: 'play', stage: st, weapon: 'bow', hp: 1, variant: 'volley' }); r.labVariant = G.variant === 'volley' && !!G.lab;
    HD.labStart({ mode: 'play', stage: st, weapon: 'bow', hp: 1 }); r.labBase = G.variant === null;
    HD.labStart({ mode: 'play', stage: st, weapon: 'bow', hp: 1, variant: 'bastion' }); r.labWrongWeapon = G.variant === null;
    HD.goHub();
    r.scene = HD.CONFIG.lab.bench.some(s => s.id === 'volley' && s.variant === 'volley');
    return r;
  });
  check('lab 0.97.35: a stage starts with the chosen variant (only for its own weapon), the bench has a Volley scene', Object.values(lab35).every(v => v === true), lab35);
  await page.evaluate(() => { HD.CONFIG.variants.hidden = ['bastion']; });   // 0.97.54: back to the shipped config
  // --- 0.97.36 (decision 004): the Weekly Descent ---
  const week = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); localStorage.removeItem(HD.CONFIG.week.key); HD.Week.load();
    HD.Save.data.stats.wins = 1; HD.Save.data.upgrades.might = 3; HD.Save.data.embers = 100;
    const a = HD.weekInfo(new Date(Date.UTC(2026, 9, 15, 3))), b = HD.weekInfo(new Date(Date.UTC(2026, 9, 18, 22))), c = HD.weekInfo(new Date(Date.UTC(2026, 9, 19, 1)));
    r.info = a.id === '2026-W42' && b.seed === a.seed && c.id === '2026-W43' && c.seed !== a.seed && a.code.length === 6;
    r.pacts = HD.CONFIG.week.pacts.every(p => { const lv = HD.PACT.reduce((s, m) => s + (p[m.id] || 0) * m.cost, 0); return lv >= 5 && lv <= 10 && HD.PACT.every(m => !p[m.id] || p[m.id] <= m.max); });
    // two tries: the second burns extra combat RNG; room 2 and the offers still match
    const trace = burn => {
      HD.startWeekly(); HD.setGod(true); HD.setBot(true); const t = [];
      r.rules = G.week && G.metaDmg === 1 && G.weapon === G.week.weapon && G.variant === null && G.pactLevel === G.week.lv;
      for (let i = 0; i < 80 && G.combatCleared < 2; i++) { if (burn) for (let k = 0; k < 7; k++) G.rng.next(); HD.step(120); if (G.state === 'boon') { t.push(G.boonOffer.cards.map(x => x.id).join('+')); HD.pickBoon(0); } }
      t.push(G.arena.template, G.doors.map(d => d.kind + ':' + d.reward).join(','));
      return t.join('|');
    };
    const t1 = trace(false), t2 = trace(true);
    r.same = t1 === t2 && t1.length > 20;
    HD.setGod(false); HD.setBot(false); const p = G.player; p.hp = 1; p.hurtT = 0; p.invulnT = 0; hurtPlayer(50, p.x + 10, p.y); HD.step(60);
    const rec = HD.Week.of(G.week ? G.week.id : HD.weekInfo().id);
    r.record = !!rec && rec.tries === 1 && !!rec.first && !!rec.best && HD.Save.data.embers === 100 && !Object.keys(HD.Pact.data.best).length;
    HD.goHub(); r.left = G.week === null;
    localStorage.removeItem(HD.CONFIG.week.key); HD.Week.load(); HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('weekly 0.97.36: UTC weeks, hand-checked Pacts 5-10 (6-10 before Anointed cost 1, 0.97.90), no upgrades / variants, room and offer streams survive extra combat RNG, its own record (no Embers, no Pact record)', Object.values(week).every(v => v === true), week);
  // --- 0.97.37: the Forge tip for players who saw the shrine tip before the Forge existed ---
  const ftip = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Save.data.settings.tips = true; HD.Save.data.settings.seen = { shrine: true };
    HD.newRun(81); G.state = 'play'; HD.setBot(false); HD.killAll(); HD.enterRoom({ kind: 'interlude' });
    r.forgeTip = !!G.tip && G.tip.id === 'forge' && !!HD.Save.data.settings.seen.forge;
    HD.Save.data.settings.seen = {}; HD.newRun(82); G.state = 'play'; HD.killAll(); HD.enterRoom({ kind: 'interlude' });
    r.shrineFirst = !!G.tip && G.tip.id === 'shrine' && !!HD.Save.data.settings.seen.forge;
    HD.Save.data.settings.seen = {}; HD.Save.reset();
    return r;
  });
  check('tips 0.97.37: the Forge tip shows once for players who already saw the shrine tip; new players get the shrine tip (with its Forge line) only', Object.values(ftip).every(v => v === true), ftip);
  // --- 0.97.38: the bot can shop at the Forge (balance runs only) and recall Volley arrows ---
  const bot38 = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.setGod(true);
    r.off = HD.Bot.shop === false;
    HD.setWeapon('blade'); HD.newRun(85); G.state = 'play'; G.boons.push({ id: 'searing_edge', rarity: 0, mult: 1 }); HD.killAll(); HD.enterRoom({ kind: 'interlude' }); G.pickups.length = 0;
    G.shards = 1000; HD.setBot(true); HD.Bot.shop = true; HD.step(5); if (G.state === 'boon') HD.pickBoon(0);
    r.shopped = G.forge.botDone && G.forge.wares.some(w => w.bought) && G.shards < 1000 && G.state !== 'forge';
    HD.Bot.shop = false;
    for (const x of ['bow']) HD.Pact.data.best[x] = { lv: 2, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.stats.wins = 1;
    setVariant('bow', 'volley'); HD.setWeapon('bow'); HD.newRun(86); G.state = 'play';
    let recalls = 0; for (let i = 0; i < 40; i++) { HD.step(60); if (G.state === 'boon') HD.pickBoon(0); if (G.recalls.length) recalls++; }
    r.recall = recalls > 0;
    HD.setBot(false); HD.setGod(false); setVariant('bow', null); HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('bot 0.97.38: Bot.shop off by default; with it the bot buys at the Forge without opening the screen; the bot recalls Volley arrows', Object.values(bot38).every(v => v === true), bot38);
  check('hub 0.97.29: Pact gates (Augury Pact 2, Exile Pact 4), Augury raises the augment chance, Exile banishes a boon for the run (gone from rerolls), Keen Eye gone', Object.values(hub2).every(v => v === true), hub2);

  // --- bow ---------------------------------------------------------------------------------
  const bow = await page.evaluate(() => {
    const G = HD.G; HD.Save.reset(); HD.Save.data.embers = 999; HD.buyUpgrade('arsenal'); HD.setWeapon('bow');
    HD.newRun(7); G.state = 'play'; HD.setGod(true); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5);
    for (let i = 0; i < 3; i++) HD.spawn('husk'); HD.step(70);
    const es = G.enemies.slice(0, 3), p = G.player;
    const pin = () => { es.forEach((e, i) => { e.x = 700 + i * 70; e.y = 400; e.vx = e.vy = e.kvx = e.kvy = 0; if (e.state !== 'chase') { e.state = 'chase'; e.t = 0; } e.cd = 9; }); p.x = 400; p.y = 400; p.kvx = p.kvy = 0; };
    es.forEach(e => { e.hp = e.maxHp = 5000; });
    const inp = { mx: 0, my: 0, aimX: 1000, aimY: 400, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    const hp = () => es.map(e => e.hp);
    pin(); HD.step(30);
    let h0 = hp(); inp.lmb = true; for (let i = 0; i < 60; i++) { pin(); HD.step(1); } inp.lmb = false; HD.step(1);
    for (let i = 0; i < 40; i++) { pin(); HD.step(1); }
    const charged = h0.map((v, i) => Math.round(v - hp()[i]));
    HD.step(30); inp.specialAt = G.clock; HD.step(1); inp.specialAt = -1e9;
    const fan = G.arrows.length;
    HD.Bot.think = real; HD.setBot(false);
    return { charged, fan };
  });
  check('bow: full charge pierces all three foes, fan fires 3', bow.charged.every(d => d > 30) && bow.fan === 3, bow);

  // --- staff (0.96) -------------------------------------------------------------------------
  const staff = await page.evaluate(() => {
    const G = HD.G, W = HD.CONFIG.staff; HD.Save.reset(); HD.Save.data.embers = 999;
    HD.setWeapon('staff'); const lockedOut = HD.Save.data.weapon === 'blade';
    HD.buyUpgrade('sorcery'); HD.setWeapon('staff'); HD.Save.load(); const kept = HD.Save.data.weapon === 'staff';
    HD.newRun(7); G.state = 'play'; HD.setGod(true); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5);
    const runWeapon = G.weapon;
    for (let i = 0; i < 3; i++) HD.spawn('husk'); HD.step(70);
    const es = G.enemies.slice(0, 3), p = G.player;
    let spots = [[700, 400], [770, 400], [840, 400]];
    const pin = () => { es.forEach((e, i) => { e.x = spots[i][0]; e.y = spots[i][1]; e.vx = e.vy = e.kvx = e.kvy = 0; if (e.state !== 'chase') { e.state = 'chase'; e.t = 0; } e.cd = 9; }); p.x = 400; p.y = 400; p.kvx = p.kvy = 0; };
    es.forEach(e => { e.hp = e.maxHp = 5000; });
    const inp = { mx: 0, my: 0, aimX: 1000, aimY: 400, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    const hp = () => es.map(e => e.hp);
    pin(); HD.step(30);
    // hold LMB for 0.95 s = 2 bursts of 3 bolts; only the first foe in line is hit (no pierce)
    let h0 = hp(); inp.lmb = true; let maxBolts = 0;
    for (let i = 0; i < 57; i++) { pin(); HD.step(1); maxBolts = Math.max(maxBolts, G.arrows.filter(a => a.bolt).length); }
    inp.lmb = false; for (let i = 0; i < 50; i++) { pin(); HD.step(1); }
    const bolts = h0.map((v, i) => Math.round(v - hp()[i])), charge = p.staff.charge;
    // full-Charge rune on a pack: nothing at first, then all three take the full blast; Charge spent
    spots = [[700, 400], [745, 400], [700, 445]]; pin(); HD.step(30);
    p.staff.charge = W.chargeMax; h0 = hp(); inp.aimX = 715; inp.aimY = 415; inp.specialAt = G.clock; pin(); HD.step(1); inp.specialAt = -1e9;
    const runes = G.runes.length, spent = p.staff.charge === 0, rr = G.runes[0] ? G.runes[0].r : 0;
    for (let i = 0; i < 20; i++) { pin(); HD.step(1); }
    const early = hp().every((v, i) => v === h0[i]);
    for (let i = 0; i < 40; i++) { pin(); HD.step(1); }
    const blast = h0.map((v, i) => Math.round(v - hp()[i])), want = W.rune.damage + W.rune.damagePerCharge * W.chargeMax;
    // rune vs a Bulwark facing it: an empty rune is not blocked, a full one breaks the guard (from any side)
    const B = HD.ENEMY_DEFS.bulwark, bw = { def: B, face: 0, guardDown: 0, x: 0, y: 0, r: 20, state: 'advance' };
    const notBlocked = !B.blocks(bw, { kx: -1, ky: 0, rune: true, heavy: false }, 'special') && bw.guardDown === 0;
    const breaks = !B.blocks(bw, { kx: 1, ky: 0, rune: true, heavy: true }, 'special') && bw.guardDown > 0;
    // Shockwave (heavy hits) is never offered to the Staff
    const noShock = (() => { const save = G.boons; G.boons = [{ id: 'heavy_hand', rarity: 0, mult: 1, augs: ['sunder'] }];
      let seen = false; for (let i = 0; i < 200; i++) { const a = rollAugment(); if (a && a.id === 'shockwave') seen = true; } G.boons = save; return !seen; })();
    HD.Bot.think = real; HD.setBot(false);
    return { lockedOut, kept, runWeapon, boltDmg: W.bolt.damage, bolts, maxBolts, charge, runes, spent, rr, early, blast, want, notBlocked, breaks, noShock };
  });
  check('staff: unlock via Sorcery, bursts of 3 bolts build Charge, rune erupts late and spends it, ignores shields, breaks guard at full, no Shockwave',
    staff.lockedOut && staff.kept && staff.runWeapon === 'staff' && staff.bolts[0] >= 6 * staff.boltDmg && staff.bolts[0] < 12 * staff.boltDmg && staff.bolts[1] === 0 && staff.charge === 6
    && staff.runes === 1 && staff.spent && staff.early && staff.blast.every(d => d >= staff.want) && staff.notBlocked && staff.breaks && staff.noShock, staff);

  // --- Cinderworks foes ------------------------------------------------------------------
  const foes = await page.evaluate(() => {
    const G = HD.G; HD.Save.reset(); HD.newRun(9); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    G.combatCleared = 6; enterRoom({ kind: 'interlude' }); G.pickups.length = 0; G.room.phase = 'open';
    enterRoom({ kind: 'combat', reward: 'boon' }); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(2);
    HD.spawn('bulwark'); HD.spawn('thrall'); HD.step(70);
    const b = G.enemies.find(e => e.type === 'bulwark'), t = G.enemies.find(e => e.type === 'thrall');
    b.face = 0; b.state = 'advance';
    let h = b.hp; hitEnemy(b, 20, { kind: 'attack', kx: -1, ky: 0, kb: 0 }); const front = h - b.hp;
    h = b.hp; hitEnemy(b, 20, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); const back = h - b.hp;
    G.weapon = 'blade'; hitEnemy(b, 20, { kind: 'special', kx: -1, ky: 0, kb: 0, heavy: true }); const broken = b.guardDown > 0;
    t.hp = 1; hitEnemy(t, 10, { kind: 'attack', kx: 0, ky: -1, kb: 0 }); HD.step(45);
    return { front, back, broken, pools: G.firePools.length };
  });
  check('foes: bulwark blocks front / not back, special breaks guard, thrall leaves fire', foes.front === 0 && foes.back > 0 && foes.broken && foes.pools === 1, foes);

  // --- Rootbound foes: Sporecap cloud, Vinelasher pull, Stalker camouflage + pounce ---------
  const roots = await page.evaluate(() => {
    const G = HD.G, E = HD.CONFIG.enemies; HD.Save.reset(); HD.newRun(13); G.state = 'play'; HD.setGod(false); HD.setBot(false);
    G.combatCleared = 6; enterRoom({ kind: 'interlude' }); G.combatCleared = 12; enterRoom({ kind: 'interlude' });
    const biome = biomeDef().id;
    G.pickups.length = 0; G.room.phase = 'open'; enterRoom({ kind: 'combat', reward: null }); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(2);
    const p = G.player, res = { biome }, keepHp = () => { p.hp = p.maxHp = 9999; };
    const spawnAt = (type, dx, dy) => { G.room.phase = 'open'; G.spawns.length = 0; HD.spawn(type); HD.step(70); const e = G.enemies.filter(o => o.type === type && !o.dead).pop(); e.x = e.px = p.x + dx; e.y = e.py = p.y + dy; return e; };
    // Sporecap: near the player it swells, then leaves a spore cloud that hurts
    keepHp(); let e = spawnAt('sporecap', 100, 0); e.cd = 0; e.state = 'walk';
    for (let i = 0; i < 90 && !G.firePools.some(f => f.kind === 'spore'); i++) { HD.step(1); e.x = p.x + 100; e.y = p.y; }
    const cloud = G.firePools.find(f => f.kind === 'spore'); res.cloud = !!cloud;
    if (cloud) { cloud.x = p.x; cloud.y = p.y; p.hurtT = 0; p.invulnT = 0; const h = p.hp; HD.step(20); res.cloudHurts = p.hp < h; }
    HD.killAll(); HD.step(2); clearHostiles(); HD.step(1);
    // Vinelasher: aims, locks, lashes; a hit drags the player towards it
    keepHp(); G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); e = spawnAt('lasher', 0, 0); e.x = e.px = 760; e.y = e.py = 350; e.cd = 0; e.state = 'idle'; p.hurtT = 0; p.invulnT = 0;
    let pulled = false, aimed = false;
    for (let i = 0; i < 160 && !pulled; i++) { if (p.hurtT <= 0) { p.x = 540; p.y = 350; } HD.step(1); if (e.state === 'aim') aimed = true; if (p.pull) pulled = true; }
    if (pulled) { const x0 = p.x; HD.step(20); res.pullDist = Math.round(p.x - x0); }
    res.lasher = aimed && pulled && res.pullDist > 80; HD.killAll(); HD.step(2);
    // Stalker: invisible while prowling, visible when revealing, pounce hurts, a hit reveals it
    keepHp(); e = spawnAt('stalker', 300, 0); res.camo = !stalkerVisible(e);
    hitEnemy(e, 1, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); res.hitReveals = stalkerVisible(e);
    e.revealT = 0; e.cd = 0; e.state = 'prowl'; let revealed = false; const h0 = p.hp; p.hurtT = 0; p.invulnT = 0;
    const st = [];
    for (let i = 0; i < 240 && p.hp >= h0; i++) { HD.step(1); if (e.state === 'reveal' && stalkerVisible(e)) revealed = true; if (i % 12 === 0) st.push(e.state + Math.round(dist(e.x, e.y, p.x, p.y))); }
    res.pounce = revealed && p.hp < h0; if (!res.pounce) res.stDbg = st.join(' ');
    return res;
  });
  check('rootbound foes: sporecap cloud hurts, vinelasher pulls, stalker camo/reveal/pounce',
    roots.biome === 'roots' && roots.cloud && roots.cloudHurts && roots.lasher && roots.camo && roots.hitReveals && roots.pounce, roots);

  // --- 0.97.07: the top view is gone: no camera setting, an old save with the top view still loads ---
  const view = await page.evaluate(() => {
    const fresh = !('profileArt' in HD.Save.defaults().settings) && !('viewDefault' in HD.Save.defaults().settings);
    localStorage.setItem(HD.CONFIG.meta.saveKey, JSON.stringify({ version: HD.CONFIG.meta.saveVersion, embers: 7, settings: { volume: 0.5, profileArt: false, viewDefault: 2 } }));
    HD.Save.load(); const old = HD.Save.data.embers === 7 && HD.Save.data.settings.volume === 0.5 && !('profileArt' in HD.Save.data.settings);
    HD.Save.reset(); HD.Save.write();
    return { fresh, old };
  });
  check('settings: no view setting any more; an old save that chose the top view loads (embers and volume kept, the view key dropped)', view.fresh && view.old, view);

  // --- 0.97: the Gloaming Court: guard / parry / riposte, lancer lane, returning crescent, sunshafts, duel, columns ---
  const court = await page.evaluate(() => {
    const G = HD.G, res = {}; let ex = null;
    try {
      HD.Save.reset(); HD.newRun(31); G.state = 'play'; HD.setGod(false); HD.setBot(false);
      G.biome = 2; G.biomeCleared = 6; enterRoom({ kind: 'interlude' }); G.pickups.length = 0; G.room.phase = 'open';
      res.biome = biomeDef().id;
      enterRoom({ kind: 'combat', reward: 'boon' });
      res.columns = G.arena.obstacles.length > 0 && G.arena.obstacles.every(o => o.column || o.fallen);
      res.shafts = G.shafts.length;
      HD.killAll(); G.spawns.length = 0; G.waveCount = 99; G.waveDelay = 1e9; HD.step(2);
      const p = G.player, keep = () => { p.hp = p.maxHp = 9999; p.hurtT = 0; p.invulnT = 0; };
      keep();
      // Oathknight: front hit into the stance is parried and answered; a side hit lands; the Blade special breaks it
      const k = makeEnemy('oathknight', 600, 300); k.age = 1; G.enemies.push(k);
      p.x = p.px = 690; p.y = p.py = 300; k.face = 0; k.state = 'guard'; k.t = 0.5;
      let h = k.hp; hitEnemy(k, 20, { kind: 'attack', kx: -1, ky: 0, kb: 0 }); res.parried = h - k.hp === 0 && k.state === 'riposte_w';
      let hp = p.hp; HD.step(Math.ceil((k.def.cfg.riposteWindup + k.def.cfg.riposteTime) * 60) + 4); res.riposteHurts = p.hp < hp;
      keep(); k.state = 'guard'; k.t = 0.5; k.face = 0; h = k.hp; hitEnemy(k, 20, { kind: 'attack', kx: 0, ky: 1, kb: 0 }); res.sideLands = k.hp < h;
      k.state = 'guard'; k.t = 0.5; G.weapon = 'blade'; h = k.hp; hitEnemy(k, 20, { kind: 'special', kx: -1, ky: 0, kb: 0, heavy: true }); res.broken = k.state === 'stagger' && k.hp < h;
      k.state = 'guard'; k.t = 0.05; h = k.hp; hitEnemy(k, 20, { kind: 'attack', kx: -1, ky: 0, kb: 0 }); res.raiseLands = k.hp < h;   // still raising: not parrying yet
      // a two-cut combo hurts when you stand in the arc
      keep(); k.state = 'stalk'; k.cd = 0; k.t = 0; k.guardCd = 99; p.x = p.px = 660; p.y = p.py = 300; hp = p.hp;
      for (let i = 0; i < 120 && p.hp === hp; i++) { p.hurtT = 0; HD.step(1); }
      res.cutHurts = p.hp < hp; G.enemies.length = 0;
      // Dusk Lancer: thrust along the locked lane
      keep(); const l = makeEnemy('lancer', 400, 300); l.age = 1; G.enemies.push(l); p.x = p.px = 640; p.y = p.py = 300; l.state = 'aim'; l.t = 0; l.dir = 0; hp = p.hp;
      HD.step(Math.ceil((l.def.cfg.aimTime + l.def.cfg.thrustTime) * 60) + 3); res.thrustHurts = p.hp < hp && l.state === 'exposed'; G.enemies.length = 0;
      // Crescent Adept: out, back, caught; hurts on the way
      keep(); const a = makeEnemy('adept', 300, 300); a.age = 1; G.enemies.push(a); p.x = p.px = 520; p.y = p.py = 300; a.state = 'aim'; a.t = 0; a.aimDir = 0; hp = p.hp;
      HD.step(Math.ceil(a.def.cfg.castTime * 60) + 2); res.thrown = G.projectiles.filter(q => q.kind === 'crescent').length === 1;
      let turned = false; for (let i = 0; i < 60 * 4 && G.projectiles.length; i++) { a.state = 'recover'; a.t = 0; a.x = 300; a.y = 300; HD.step(1); if (G.projectiles[0] && !G.projectiles[0].out) turned = true; }
      res.crescentReturns = turned && G.projectiles.length === 0; res.crescentHurts = p.hp < hp; G.enemies.length = 0;
      // sunshaft: the flare hurts the player and the foes standing in it
      keep(); const f = makeEnemy('oathknight', 900, 400); f.age = 1; G.enemies.push(f); f.state = 'stagger'; f.stunT = 9; p.x = p.px = 900; p.y = p.py = 420; hp = p.hp; h = f.hp;
      G.room.phase = 'fighting'; G.shafts = [{ x: 900, y: 410, vx: 0, vy: 0, state: 'idle', t: 0, cd: 0, k: 0, fade: 1 }];
      HD.step(Math.ceil(CONFIG.court.shafts.kindle * 60) + 4); res.sunHurts = p.hp < hp; res.sunBurnsFoes = f.hp < h;
      res.sunSrc = (RunLog.cur && JSON.stringify(RunLog.cur).includes('Sunshaft')) || null;
      G.enemies.length = 0; HD.step(30);
      // columns in side view: drawn with the bodies, see-through when the player is behind
      const col = G.arena.obstacles.find(o => o.column);
      if (col) { p.x = p.px = col.x + 20; p.y = p.py = col.y - 30; res.colAlpha = columnAlpha(col, col.y + col.h - columnLook(col).H); HD.renderOnce(); }
      // the duel: chamber 3 is the Champion alone, with the boss bar
      G.biomeCleared = 2; enterRoom({ kind: 'combat', reward: 'boon' }); res.duel = G.duel === true;
      for (let i = 0; i < 200 && !G.enemies.length; i++) HD.step(1);
      res.duelFoes = G.enemies.map(e => e.type).join(','); HD.renderOnce();
      // every state renders
      const ST = { oathknight: ['stalk', 'guard', 'cut_w', 'cut', 'riposte_w', 'riposte', 'recover', 'stagger'], champion: ['stalk', 'guard', 'cut_w', 'cut', 'riposte_w', 'riposte', 'lunge_w', 'lunge', 'flare_w', 'recover', 'stagger'],
        lancer: ['move', 'aim', 'thrust', 'exposed', 'sweep_w', 'sweep_r', 'stagger'], adept: ['move', 'aim', 'recover', 'stagger'] };
      G.enemies.length = 0;
      {
        for (const [t, list] of Object.entries(ST)) for (const st of list) for (const tt of [0, 0.1, 0.4]) for (const cut of [0, 1, 2]) {
          const e = makeEnemy(t, 640, 360); e.age = 1; e.state = st; e.t = tt; e.cut = Math.min(cut, (e.def.cfg.cuts || [0]).length - 1); e.face = e.dir = e.aimDir = tt * 5; e.zx = 640; e.zy = 360; e.recT = 0.7;
          if (tt === 0.4) { e.burn = { t: 1, dps: 5, left: 2 }; e.hp = e.maxHp / 2; }
          G.enemies.push(e); HD.renderOnce(); G.enemies.length = 0;
        } }
    } catch (e) { ex = String(e && e.stack || e); }
    return { ex, ...res };
  });
  check('court: biome 4 layout + sunshafts, guard parries the front (riposte), side / raising / break land, cuts, lancer thrust, crescent out-and-back, sun flare hurts both sides, duel = Champion, columns see-through, all states render',
    !court.ex && court.biome === 'court' && court.columns && court.shafts >= 1 && court.parried && court.riposteHurts && court.sideLands && court.broken && court.raiseLands && court.cutHurts
    && court.thrustHurts && court.thrown && court.crescentReturns && court.crescentHurts && court.sunHurts && court.sunBurnsFoes && court.colAlpha < 1 && court.duel && court.duelFoes === 'champion', court);

  // --- 0.97.94 (HD-098): the Cinderworks' own rooms and steam nozzles ---
  const vents = await page.evaluate(() => {
    const G = HD.G, V = CONFIG.cinder.vents, r = {}; let ex = null;
    try {
      HD.Save.reset(); HD.newRun(31); G.state = 'play'; HD.setGod(false); HD.setBot(false);
      r.cryptPlain = G.vents === null && !G.arena.vents && CRYPT_TEMPLATES.some(t => t.name === G.arena.template);
      // layouts: every lane is clear of the blocks and of the entry; blocks leave a body-wide gap to each other and the walls
      r.layouts = CINDER_TEMPLATES.every(t => t.vents.every(([x, y, d]) => {
        const v = { x, y, d }; for (const o of t.rects) for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) if (inVentLane(v, o.x + o.w * i / 10, o.y + o.h * j / 10, 0)) return false;
        return !inVentLane(v, 640, FLOOR.y1 - 46, 20);
      }));
      G.biome = 1; const seen = new Set();
      for (let i = 0; i < 40; i++) { G.biomeCleared = i % 6; enterRoom({ kind: 'combat', reward: 'boon' }); seen.add(G.arena.template); }
      r.allFour = seen.size === 4 && CINDER_TEMPLATES.every(t => seen.has(t.name));
      G.arena = null; enterRoom({ kind: 'fountain' }); r.noneAtFountain = G.vents === null;
      enterRoom({ kind: 'boss' }); r.noneAtBoss = G.vents === null; G.enemies.length = 0;
      const p = G.player, room = (dir) => { do enterRoom({ kind: 'combat', reward: 'boon' }); while (G.vents.list[0].d !== dir); HD.killAll(); G.enemies.length = 0; G.spawns.length = 0; G.waveCount = 99; G.waveDelay = 1e9; G.room.phase = 'fighting'; p.hp = p.maxHp = 9999; p.hurtT = p.invulnT = 0; };
      r.hurts = true; r.warns = true; r.lane = true;
      for (const dir of ['w', 'e', 's']) {   // a player and a Brute in the lane, a second Brute beside it
        room(dir); const v = G.vents.list[0], [dx, dy] = VENT_DIR[dir], at = (a, s) => [v.x + dx * a - dy * s, v.y + dy * a + dx * s];
        const put = (e, a, s) => { [e.x, e.y] = at(a, s); e.px = e.x; e.py = e.y; };
        const e1 = makeEnemy('brute', 0, 0), e2 = makeEnemy('brute', 0, 0); for (const e of [e1, e2]) { e.age = 1; e.hp = e.maxHp = 9999; G.enemies.push(e); }
        const hold = () => { put(p, 120, 0); put(e1, 230, 0); put(e2, 230, 90); p.vx = p.vy = p.kvx = p.kvy = 0; for (const e of [e1, e2]) { e.state = 'recover'; e.t = 0; e.kvx = e.kvy = 0; } };
        G.vents.next = 0; G.vents.cd = 0; hold(); HD.step(1); if (v.state !== 'blow_w') r.warns = false;
        while (v.state === 'blow_w') { if (p.hp !== 9999 || e1.hp !== 9999) r.warns = false; hold(); HD.step(1); }
        while (v.state === 'blow_a') { p.hurtT = p.invulnT = 0; hold(); HD.step(1); }
        if (!(p.hp < 9999) || e1.hp !== 9999 - V.foeDamage) r.hurts = false;   // each once per blow
        if (e2.hp !== 9999) r.lane = false;
        G.enemies.length = 0;
      }
      r.src = !!RunLog.cur && JSON.stringify(RunLog.cur).includes(V.src);
      // in turn: over 60 s never two at once, and every nozzle of the room takes part
      room('w'); let two = false; const used = new Set(); p.x = p.px = 640; p.y = p.py = 610;
      for (let i = 0; i < 3600; i++) { p.hp = 9999; HD.step(1); const on = G.vents.list.filter(v => v.state !== 'idle'); if (on.length > 1) two = true; on.forEach(v => used.add(v)); }
      r.inTurn = !two && used.size === G.vents.list.length && used.size === 2;
      // the last foe falls during a warning: the jet never comes
      G.vents.list.forEach(v => { v.state = 'idle'; }); G.vents.cd = 0; HD.step(5); const was = G.vents.list.some(v => v.state === 'blow_w'); G.room.phase = 'open'; HD.step(1);
      r.stops = was && G.vents.list.every(v => v.state === 'idle');
      // the bot leaves a lane it sees
      room('e'); const v = G.vents.list[0]; p.x = p.px = v.x + 200; p.y = p.py = v.y; p.hp = 9999; HD.setBot(true); HD.setPersona({ name: 'expert' }); G.vents.next = 0; G.vents.cd = 0;
      for (let i = 0; i < Math.ceil((V.warn + V.blow) * 60) + 2; i++) HD.step(1); r.botLeaves = p.hp === 9999; HD.setBot(false);
      // every state renders, both kinds of nozzle
      for (const d of ['w', 's']) { room(d); View.staticDirty = true; for (const st of ['idle', 'blow_w', 'blow_a']) for (const t of [0, 0.2, 0.5]) { G.vents.list.forEach(q => { q.state = st; q.t = t; }); HD.renderOnce(); } }
    } catch (e) { ex = String(e && e.stack || e); }
    return { ex, ...r };
  });
  check('Cinderworks 0.97.94 (HD-098): four own layouts, lanes clear of blocks and entry, nozzles only in its combat rooms, a warning without damage, the jet hurts player and foes once and nobody beside the lane, one nozzle at a time, stops when the room is won, the bot leaves, all states render',
    !vents.ex && Object.entries(vents).every(([k, v]) => k === 'ex' || v === true), vents);

  // --- rooms-goals experiment (HD-100, HD-101, risk doors): rules of 13g / 13h / 13i ---
  const roomGoalsT = await page.evaluate(() => {
    const G = HD.G, Q = CONFIG.roomGoals, r = {}; let ex = null;
    try {
      HD.Save.reset(); HD.Pact.reset(); HD.setGod(false); HD.setBot(false); HD.newRun(31); G.state = 'play'; const p = G.player;
      // the plan: per biome one hunt in an elite chamber and one totem elsewhere, from the seed alone
      const s0 = G.seed; r.plan = true;
      for (let s = 1; s <= 60; s++) { G.seed = s; for (let b = 0; b < 4; b++) { const at = [1, 2, 3, 4, 5, 6].map(c => goalFor(b, c)), h = at.indexOf('hunt') + 1, t = at.indexOf('totem') + 1; if (at.filter(Boolean).length !== 2 || !CONFIG.biomes[b].eliteChambers.includes(h) || !Q.totem.chambers.includes(t)) r.plan = false; } }
      G.seed = s0;
      const room = kind => { for (let c = 1; c <= 6; c++) if (goalFor(0, c) === kind) { G.biomeCleared = c - 1; break; } G.state = 'play'; G.pickups.length = 0; enterRoom({ kind: 'combat', reward: 'boon' }); return G.goal; };
      const run = (sec, fn) => { for (let i = 0; i < sec * 60; i++) { p.hp = p.maxHp = 9999; if (fn && fn() === false) return true; HD.step(1); } return false; };
      const clearFoes = () => { const f = goalFoe(); G.enemies = G.enemies.filter(e => e === f); G.spawns.length = 0; };
      // totem: the veil from outside, open from inside, burn the same
      room('totem'); r.totemOut = G.goal && G.goal.kind === 'totem' && goalFoe().type === 'totem'; const T = goalFoe(), h0 = T.hp, inside = { x: T.x, y: T.y + 60 }, outside = { x: T.x, y: T.y + Q.totem.ring + 60 };
      Object.assign(p, outside); hitEnemy(T, 20, { kind: 'attack', kx: 0, ky: -1, kb: 0 }); r.veil = T.hp === h0;
      Object.assign(p, inside); hitEnemy(T, 20, { kind: 'attack', kx: 0, ky: -1, kb: 0 }); r.open = T.hp < h0;
      // it keeps calling, past the budget without Embers, never more than maxAlive + a group; the room cannot be won while it stands
      let worst = 0; Object.assign(p, outside); run(60, () => { worst = Math.max(worst, G.enemies.length - 1 + G.spawns.length); if (G.clock % 5 < 0.02) clearFoes(); });
      r.calls = G.goal.spent > G.budget * 0.9 && G.room.phase === 'fighting' && worst <= Q.totem.maxAlive + 8; r.worst = worst;
      clearFoes(); run(40, () => { if (G.spawns.some(s => s.extra)) return false; clearFoes(); }); run(3); const x = G.enemies.find(e => e.extra); r.extra = !!x;
      if (x) { const e0 = G.embers, f0 = G.emberFrac, k0 = G.pickups.length; hitEnemy(x, 9999, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); r.extraNoEmbers = G.embers === e0 && G.emberFrac === f0 && G.pickups.length === k0; }
      Object.assign(p, inside); hitEnemy(T, 99999, { kind: 'attack', kx: 0, ky: -1, kb: 0 }); HD.step(2); r.totemDown = G.goal.down && !goalFoe();
      clearFoes(); run(3); r.totemWon = G.room.phase !== 'fighting';
      // hunt: the commander is marked, foes in its circle are led (faster, harder), others not; its fall ends the reinforcements
      room('hunt'); run(10, () => !goalFoe()); const c = goalFoe(); r.chief = !!c && c.type === 'elite' && G.goal.kind === 'hunt';
      const a = makeEnemy('brute', c.x + 60, c.y), b = makeEnemy('brute', 60, 620); for (const e of [a, b]) { e.age = 1; e.hp = e.maxHp = 9999; G.enemies.push(e); }
      p.x = 640; p.y = 600; HD.step(1); r.led = a.led === true && !b.led && !c.led;
      hitEnemy(a, 100, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); hitEnemy(b, 100, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); r.guard = Math.abs((9999 - a.hp) / (9999 - b.hp) - Q.hunt.guard) < 0.06;
      hitEnemy(c, 99999, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); HD.step(2); clearFoes(); G.enemies.length = 0; const w = G.wave; run(4); r.huntWon = G.goal.down && G.wave === w && G.room.phase !== 'fighting'; r.multBack = ledMult === 1;
      // switched off: no goal, nothing on G
      Q.on = false; for (let c = 1; c <= 6; c++) if (goalFor(0, c)) r.off = false; if (r.off === undefined) r.off = true; Q.on = true;
      for (const k of ['totem', 'hunt']) { room(k); run(3, () => { HD.renderOnce(); }); }
    } catch (e) { ex = String(e && e.stack || e); }
    return { ex, ...r };
  });
  check('room goals (HD-101): one hunt and one totem per biome from the seed; the totem is hurt only from inside its circle, keeps calling, foes past the budget give no Embers, its fall opens the way to the win; the commander leads only foes in its circle, half damage, its fall ends the reinforcements; both render',
    !roomGoalsT.ex && Object.entries(roomGoalsT).every(([k, v]) => k === 'ex' || k === 'worst' || v === true), roomGoalsT);

  const renv = await page.evaluate(() => {
    const G = HD.G, F = CONFIG.crypt.flow, T = CONFIG.roots.thorns, r = {}; let ex = null; CONFIG.roomGoals.on = false;
    try {
      HD.Save.reset(); HD.setGod(false); HD.setBot(false); HD.newRun(33); G.state = 'play'; const p = G.player;
      const enter = (biome, name) => { G.biome = biome; for (let i = 0; i < 200; i++) { G.biomeCleared = i % 6; enterRoom({ kind: 'combat', reward: 'boon' }); if (!name || G.arena.template === name) break; } G.enemies.length = 0; G.spawns.length = 0; G.waveCount = 99; G.waveDelay = 1e9; G.room.phase = 'fighting'; p.hp = p.maxHp = 9999; p.hurtT = p.invulnT = 0; };
      const body = (o, x, y) => { o.x = o.px = x; o.y = o.py = y; o.vx = o.vy = o.kvx = o.kvy = 0; };
      // layouts: blocks leave the entry, the strips of water and the brambles clear
      r.lanes = CRYPT_TEMPLATES.every(t => t.flows.every(x => t.rects.every(o => o.x + o.w < x - F.width / 2 || o.x > x + F.width / 2 || o.y > FLOOR.y0 + F.length)));
      r.walls = ROOTS_TEMPLATES.every(t => t.thorns.every(q => { const a = thornRect(q); return t.rects.every(o => o.x + o.w < a.x - 60 || o.x > a.x + a.w + 60 || o.y + o.h < a.y || o.y > a.y + a.h); }));
      // the current: no push in the warning, then it shoves player and foes in the strip, nobody beside it, no damage
      enter(0); r.flows = !!G.flows && G.flows.list.length >= 1; const f = G.flows.list[0], e1 = makeEnemy('husk', 0, 0), e2 = makeEnemy('husk', 0, 0); for (const e of [e1, e2]) { e.age = 1; e.hp = e.maxHp = 9999; e.parryStun = 99; G.enemies.push(e); }
      G.flows.cd = 0; G.flows.next = 0; body(p, f.x, 200); body(e1, f.x + 10, 260); body(e2, f.x + F.width, 260); HD.step(1); r.warns = f.state === 'flow_w'; while (f.state === 'flow_w') HD.step(1); r.still = Math.abs(p.y - 200) < 4;   // the frame that ends the warning is the first push
      for (let i = 0; i < 30; i++) HD.step(1); r.shoves = p.y > 240 && e1.y > 300; r.beside = Math.abs(e2.y - 260) < 12; r.noDamage = p.hp === 9999 && e1.hp === 9999;
      G.room.phase = 'open'; HD.step(1); r.flowStops = G.flows.list.every(q => q.state === 'idle');
      G.arena = null; enterRoom({ kind: 'fountain' }); r.noneAtFountain = G.flows === null;
      // brambles: the player once per pause, a walking foe never, a thrown one
      enter(2, 'Clearing'); r.thorns = G.arena.thorns.length === 2; body(p, FLOOR.x0 + 16, 280); HD.step(1); const d1 = 9999 - p.hp; HD.step(5); r.cuts = d1 > 0 && 9999 - p.hp === d1;
      const w1 = makeEnemy('husk', 0, 0), w2 = makeEnemy('husk', 0, 0); for (const e of [w1, w2]) { e.age = 1; e.hp = e.maxHp = 9999; e.parryStun = 99; G.enemies.push(e); }
      body(p, 640, 560); body(w1, FLOOR.x0 + 20, 200); body(w2, FLOOR.x0 + 24, 340); w2.kvx = -400; HD.step(3); r.walkSafe = w1.hp === 9999; r.thrown = w2.hp < 9999;
      for (const [b, n] of [[0, 'Inner Pillars'], [0, 'Fallen Nave'], [2, 'Landslip'], [2, 'Root Gate']]) { enter(b, n); View.staticDirty = true; if (G.flows) for (const st of ['idle', 'flow_w', 'flow_a']) { G.flows.list.forEach(q => { q.state = st; q.t = 0.2; }); HD.renderOnce(); } HD.renderOnce(); }
    } catch (e) { ex = String(e && e.stack || e); }
    CONFIG.roomGoals.on = true; return { ex, ...r };
  });
  check('Crypt sluices and Vault brambles (HD-100): blocks clear of the water and the brambles; a warning without a push, then the current shoves player and foes in the strip without damage; brambles cut the player and thrown foes, never a walking one; all render',
    !renv.ex && Object.entries(renv).every(([k, v]) => k === 'ex' || v === true), renv);

  const riskT = await page.evaluate(() => {
    const G = HD.G, Q = CONFIG.risk, r = {}; let ex = null;
    try {
      HD.Save.reset(); HD.Pact.reset(); HD.setGod(false); HD.setBot(false); HD.newRun(35); G.state = 'play'; const p = G.player;
      // where a risk may stand; the same place gives the same risk; no G.rng draw
      let n = 0, bad = 0, same = true, rooms = 0; const s0 = G.seed;
      for (let s = 1; s <= 120; s++) for (let b = 0; b < 4; b++) for (let c = 1; c <= 5; c++) {
        G.seed = s; G.biome = b; G.chamber = c; G.biomeCleared = c - 1; G.combatCleared = b * 6 + c - 1; G.room.kind = 'combat'; const mk = () => [{ kind: 'combat', reward: 'upgrade' }, { kind: 'combat', reward: 'boon' }, { kind: 'combat', reward: 'maxhp' }], g0 = JSON.stringify(G.rng), d = rollRisk(mk()), k = d.filter(x => x.risk);
        rooms++; if (JSON.stringify(rollRisk(mk())) !== JSON.stringify(d) || JSON.stringify(G.rng) !== g0) same = false; if (!k.length) continue;
        n++; if (k.length > 1 || k[0].reward === 'upgrade' || (b === 0 && c + 1 < Q.fromChamber) || goalFor(b, c + 1)) bad++; }
      r.places = n > rooms * 0.2 && bad === 0; r.fixed = same; G.seed = s0; r.share = +(n / rooms).toFixed(2);
      CONFIG.roomGoals.on = false;
      const enter = (reward, id) => { G.biome = 0; G.biomeCleared = 3; enterRoom({ kind: 'combat', reward, risk: id }); };
      enter('maxhp'); const b0 = G.budget; enter('maxhp', 'swarm'); r.swarm = Math.abs(G.budget / b0 - Q.swarm) < 1e-6 && G.room.risk === 'swarm';
      enter('boon', 'anointed'); for (let i = 0; i < 400 && G.enemies.length + G.spawns.length < 1; i++) { p.hp = 9999; HD.step(1); } for (let i = 0; i < 180; i++) { p.hp = p.maxHp = 9999; HD.step(1); } r.anointed = G.enemies.some(e => e.affixes && e.affixes.length === 1);
      r.quick = (enter('boon', 'restless'), pactRecMult(makeEnemy('husk', 300, 300))) < 0.999 * (enter('boon'), pactRecMult(makeEnemy('husk', 300, 300)));
      // the rewards: more max HP, no Common boons
      const gain = id => { enter('maxhp', id); const h = G.bonusMaxHp || 0; applyReward('maxhp'); return G.bonusMaxHp - h; }; const a = gain(); r.hp = a > 0 && Math.abs(gain('swarm') - a * Q.maxhp) < 1e-6;
      enter('boon', 'swarm'); let rare = true; for (let i = 0; i < 40; i++) for (const o of HD.rollOffers ? HD.rollOffers() : []) if (o && o.boon && o.rarity === 0) rare = false; r.rare = rare && rarityWeights().every(([k]) => k >= 1);
      // snapshot: a risk on a door and in the room come back
      G.doors = [{ x: 400, kind: 'combat', reward: 'boon', risk: 'swarm' }, { x: 880, kind: 'combat', reward: 'heal' }]; G.room.phase = 'open'; HD.renderOnce();
    } catch (e) { ex = String(e && e.stack || e); }
    CONFIG.roomGoals.on = true; return { ex, ...r };
  });
  check('risk doors: at most one per set, never early, on an upgrade door or in front of a goal room, fixed by the seed without a G.rng draw; swarm / anointed / restless do their rule; more max HP, boons from Rare; the plate renders',
    !riskT.ex && Object.entries(riskT).every(([k, v]) => k === 'ex' || k === 'share' || v === true), riskT);

  // --- rooms-goals branch: Binder's Chain lash (HD-094, 10d) ---
  const lash = await page.evaluate(() => {
    const G = HD.G, r = {}; let ex = null; const real = HD.Bot.think, S = CONFIG.variants.summoner; CONFIG.crypt.own = false;
    try {
      S.lash.on = true; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false); HD.Save.data.upgrades.sorcery = 1; HD.Pact.data.best.staff = { lv: 3, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.vbought = { summoner: true };
      HD.setWeapon('staff'); setVariant('staff', 'summoner'); HD.newRun(69); G.state = 'play'; HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); const p = G.player, L = LC();
      const inp = { mx: 0, my: 0, aimX: 1000, aimY: 400, lmb: false, rmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 }; HD.Bot.think = () => inp; HD.setBot(true); G.stats.critChance = 0;
      const put = (t, x, y) => { const e = makeEnemy(t, x, y); e.age = 1; e.hp = e.maxHp = 9999; e.parryStun = 99; G.enemies.push(e); return e; }, at = (o, x, y) => { o.x = o.px = x; o.y = o.py = y; o.vx = o.vy = o.kvx = o.kvy = 0; };
      const once = () => { G.arrows.length = 0; inp.lmb = true; HD.step(1); inp.lmb = false; for (let i = 0; i < 60 && p.staff.lash; i++) HD.step(1); };
      at(p, 400, 400); const near = put('husk', 510, 400), heavy = put('elite', 510, 440), third = put('husk', 530, 370), back = put('husk', 320, 400); p.staff = null; once();
      r.two = [near, heavy, third].filter(e => e.hp < 9999).length === L.targets && near.hp === 9999 - L.dmg; r.back = back.hp === 9999; r.noBolts = G.arrows.length === 0; r.charge = p.staff.charge === L.targets * L.charge;
      HD.step(30); r.drag = near.x < 480 && near.x > 400 + p.r + near.r; r.heavyStays = Math.abs(heavy.x - 510) < 6;
      // reach, the wall in between, the slow walk, a dash cuts it short
      G.enemies.length = 0; at(p, 400, 400); const far = put('husk', 400 + L.reach + 40, 400); once(); r.reach = far.hp === 9999;
      inp.mx = 1; HD.step(20); const x0 = p.x; HD.step(10); const walk = p.x - x0; inp.lmb = true; HD.step(20); const x1 = p.x; HD.step(10); r.slow = (p.x - x1) < walk * 0.6; inp.lmb = false; inp.mx = 0;
      HD.step(40); G.enemies.length = 0; const hit = put('husk', p.x + 90, p.y); inp.lmb = true; HD.step(2); inp.lmb = false; inp.dashAt = G.clock; inp.my = 1; HD.step(4); r.dashCuts = !p.staff.lash && hit.hp === 9999; inp.my = 0; HD.step(40);
      G.tal = ['markingBolts', null, null]; at(p, 400, 400); at(hit, 500, 400); once(); r.mark = TAL_FX.mark === hit; G.tal = null; TAL_FX.mark = null;
      inp.lmb = true; for (let i = 0; i < 25; i++) { HD.step(1); HD.renderOnce(); } inp.lmb = false;
      S.lash.on = false; G.enemies.length = 0; HD.step(40); inp.lmb = true; HD.step(3); inp.lmb = false; r.boltsBack = G.arrows.some(a => a.bolt); S.lash.on = true;
    } catch (e) { ex = String(e && e.stack || e); }
    HD.Bot.think = real; HD.setBot(false); S.lash.on = true; CONFIG.crypt.own = true; return { ex, ...r };
  });
  check('Binder, Chain lash (HD-094): at most two foes in the arc, never behind or past the reach; each hit builds Charge, the light foe is dragged and stops in front of you, an elite stays; you walk at half speed, a dash cuts it, Marking Lash marks; switched off the bolts are back',
    !lash.ex && Object.entries(lash).every(([k, v]) => k === 'ex' || v === true), lash);

  // --- 0.97.01: The Eclipsed King: phases, guard (parry -> riposte, break -> ×1.5), Rend X, pillars, waves, crescents, all states ---
  const king = await page.evaluate(() => {
    const G = HD.G, res = {}; let ex = null;
    try {
      HD.Save.reset(); HD.newRun(41); G.state = 'play'; HD.setGod(false); HD.setBot(false);
      G.biome = 3; G.biomeCleared = 6; G.combatCleared = 24; enterRoom({ kind: 'boss' });
      const k = bossOf(), K = CONFIG.king, p = G.player, keep = () => { p.hp = p.maxHp = 9999; p.hurtT = 0; p.invulnT = 0; };
      res.boss = k && k.type; res.exitDoor = G.doors.length === 1 && G.doors[0].kind === 'exit' && G.doors[0].sealed;
      HD.step(Math.ceil(K.introTime * 60) + 5); res.awake = !k.untargetable;
      keep(); k.cds = { combo: 99, lunge: 99, backstep: 99, sunwave: 99, pillars: 99, crescents: 99, rend: 99 }; k.guardCd = 99;
      // guard: a front hit is parried and answered; the Blade special breaks it and he takes ×1.5
      p.x = p.px = k.x + 90; p.y = p.py = k.y; k.face = 0; k.state = 'guard'; k.t = 0.5;
      let h = k.hp; hitEnemy(k, 20, { kind: 'attack', kx: -1, ky: 0, kb: 0 }); res.parried = k.hp === h && k.state === 'riposte_w';
      let hp = p.hp; HD.step(Math.ceil((K.guard.riposteWindup + K.guard.riposteTime) * 60) + 4); res.riposteHurts = p.hp < hp;
      keep(); k.state = 'guard'; k.t = 0.5; k.face = Math.atan2(p.y - k.y, p.x - k.x); G.weapon = 'blade';
      hitEnemy(k, 20, { kind: 'special', kx: Math.cos(k.face + Math.PI), ky: Math.sin(k.face + Math.PI), kb: 0, heavy: true }); res.broken = k.state === 'stagger' && k.vuln === K.guard.breakVuln;
      h = k.hp; hitEnemy(k, 20, { kind: 'combo', kx: 1, ky: 0, kb: 0 }); res.vulnDmg = h - k.hp;   // a plain 20 hit while broken
      HD.step(Math.ceil(K.guard.breakStun * 60) + 3); res.vulnEnds = k.vuln === 1;
      // phases: 66% -> 2, 33% -> 3
      k.hp = k.maxHp * 0.6; onBossDamaged(k); res.p2 = k.phase === 2; HD.step(Math.ceil(K.phaseTransition * 60) + 2);
      k.hp = k.maxHp * 0.3; onBossDamaged(k); res.p3 = k.phase === 3; HD.step(Math.ceil(K.phaseTransition * 60) + 2);
      // the Rend: standing on the X hurts, standing between its arms does not
      keep(); p.x = p.px = 640; p.y = p.py = 400; k.cds.rend = 0; k.state = 'idle'; k.idleT = 0; for (const c in k.cds) if (c !== 'rend') k.cds[c] = 99;
      for (let i = 0; i < 40 && k.state !== 'rend_w'; i++) HD.step(1);
      res.rendStarts = k.state === 'rend_w'; hp = p.hp;
      HD.step(Math.ceil(bossT(k, K.rend.windup) * 60) + 2); res.rendHurts = p.hp < hp;
      for (let i = 0; i < 90 && k.state !== 'rend_w'; i++) HD.step(1);
      keep(); const off = k.rendA + Math.PI / 4; p.x = p.px = k.rendX + Math.cos(off) * 90; p.y = p.py = k.rendY + Math.sin(off) * 90; hp = p.hp;
      HD.step(Math.ceil(bossT(k, K.rend.windup) * 60) + 2); res.rendMisses = p.hp === hp;
      for (let i = 0; i < 200 && !(k.state === 'recover' && k.spent); i++) { keep(); HD.step(1); }
      res.spent = k.spent && k.vuln === K.rend.vulnAfter;
      // pillars, sunwaves and crescents come out
      for (const [a, st] of [['pillars', 'pillars_w'], ['sunwave', 'sunwave_w'], ['crescents', 'crescent_w']]) {
        keep(); k.state = 'idle'; k.idleT = 0; k.spent = false; k.vuln = 1; for (const c in k.cds) k.cds[c] = c === a ? 0 : 99; p.x = p.px = k.x + 320; p.y = p.py = k.y + 40;
        for (let i = 0; i < 160 && k.state !== 'recover'; i++) HD.step(1);
        res[a] = a === 'pillars' ? G.hazards.filter(z => z.kind === 'sun').length : G.projectiles.filter(q => q.kind === (a === 'sunwave' ? 'sunwave' : 'crescent')).length;
        HD.renderOnce();
      }
      // every state renders, all phases
      const ST = ['intro', 'transition', 'idle', 'combo_w', 'combo', 'guard', 'riposte_w', 'riposte', 'lunge_w', 'lunge', 'spin_w', 'backstep', 'sunwave_w', 'pillars_w', 'crescent_w', 'vanish', 'rend_w', 'rend', 'recover', 'stagger'];
      G.enemies.length = 0;
      {
        for (const st of ST) for (const ph of [1, 2, 3]) for (const tt of [0, 0.2, 0.7]) {
          const e = makeEnemy('king', 640, 330); e.age = 1; e.state = st; e.t = tt; e.phase = ph; e.cut = ph; e.cuts = ph + 2; e.dir = e.face = tt * 4; e.zx = 640; e.zy = 330;
          e.rendX = 700; e.rendY = 400; e.rendA = 0.5; e.recT = 1; e.spent = tt > 0.5; e.alpha = st === 'vanish' ? 0.5 : 1;
          G.enemies.push(e); HD.renderOnce(); G.enemies.length = 0;
        } }
    } catch (e) { ex = String(e && e.stack || e); }
    return { ex, ...res };
  });
  check('king: final boss of the court (exit door), guard parries -> riposte, special breaks -> ×1.5, phases 2 / 3, Rend X hurts on the cross only, spent ×1.3, pillars / waves / crescents, all states render',
    !king.ex && king.boss === 'king' && king.exitDoor && king.awake && king.parried && king.riposteHurts && king.broken && king.vulnDmg === 30 && king.vulnEnds && king.p2 && king.p3
    && king.rendStarts && king.rendHurts && king.rendMisses && king.spent && king.pillars >= 8 && king.sunwave === 5 && king.crescents === 2, king);

  // --- Thornmother (0.97.04): anchors (bark, reply, uproot ×2, regrow elsewhere), parts give nothing on kill,
  // F2 pods hatch / are crushed by her roots, lash, F3 petals -> bared ×1.5, or the pollen wave (dash i-frames cover it) ---
  const thorn = await page.evaluate(() => {
    const G = HD.G, T = HD.CONFIG.thorn; HD.Save.reset(); HD.newRun(17); G.state = 'play'; HD.setGod(false); HD.setBot(false);
    G.combatCleared = 6; enterRoom({ kind: 'interlude' }); G.combatCleared = 12; enterRoom({ kind: 'interlude' });
    G.combatCleared = 18; G.biomeCleared = 6; enterRoom({ kind: 'boss' }); HD.step(Math.ceil(T.introTime * 60) + 5);
    const b = G.enemies.find(e => e.def.boss), p = G.player, res = { type: b && b.type };
    if (!b || b.type !== 'thorn') return res;
    G.stats.critChance = 0; p.hp = p.maxHp = 9999;
    const hold = () => { for (const k in b.cds) b.cds[k] = 99; };
    const roots = () => G.enemies.filter(e => e.type === 'thornroot' && !e.dead);
    const fresh = () => { p.hurtT = 0; p.invulnT = 0; };
    hold();
    res.anchors = roots().length; res.live = roots().every(a => a.state === 'live' && !a.untargetable);
    res.clear = T.anchors.layouts.every(L => L.every(([x, y]) => y > b.y || Math.abs(x - b.x) >= 160));   // 0.97.05: no root behind her head in side view
    let h = b.hp; hitEnemy(b, 20, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); res.bark = Math.round(h - b.hp);
    // the root you cut answers with lines at you
    const a0 = roots()[0]; p.x = a0.x + 120; p.y = a0.y; hitEnemy(a0, 10, { kind: 'attack', kx: 1, ky: 0, kb: 0 });
    const R = HD.CONFIG.enemies.thornroot.reply; fresh(); const h0 = p.hp;
    for (let i = 0; i < Math.ceil((R.delay + R.windup + R.active) * 60) + 4; i++) { hold(); p.x = a0.x + 120; p.y = a0.y; HD.step(1); }
    res.replyHurts = p.hp < h0;
    // parts: no Embers, kills or heal on kill
    G.stats.healOnKill = 10; p.hp = 5000; const k0 = G.kills, pk0 = G.pickups.length;
    const pos0 = roots().map(a => Math.round(a.x) + ',' + Math.round(a.y)).sort().join(' ');
    for (const a of roots()) killEnemy(a, 0);
    res.noReward = G.kills === k0 && G.pickups.length === pk0 && p.hp === 5000; G.stats.healOnKill = 0;
    res.uproot = b.state; HD.step(Math.ceil(T.anchors.uproot * 60) + 2); res.uprooted = b.state === 'uprooted' && b.vuln === T.anchors.uprootedMult;
    h = b.hp; hitEnemy(b, 20, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); res.open = Math.round(h - b.hp);
    HD.step(Math.ceil(T.anchors.uprootedTime * 60)); res.regrow = b.state === 'reroot' && roots().length === 3 && roots().every(a => a.untargetable);
    res.moved = roots().map(a => Math.round(a.x) + ',' + Math.round(a.y)).sort().join(' ') !== pos0;
    HD.step(Math.ceil(T.anchors.reroot * 60) + 2); res.barkBack = b.vuln === T.bark && roots().every(a => a.state === 'live');
    // phase 2: roots wither, pods land and hatch; her roots crush a pod in their path
    hold(); b.hp = Math.floor(b.maxHp * T.phaseThresholds[0]) + 5; hitEnemy(b, 50, { kind: 'attack', kx: 1, ky: 0, kb: 0 });
    HD.step(Math.ceil(T.phaseTransition * 60) + 2); res.p2 = b.phase === 2 && roots().length === 0 && b.vuln === 1;
    hold(); b.cds.pods = 0; b.state = 'idle'; b.idleT = 0; p.x = b.x + 220; p.y = b.y; let pods = 0; HD.step(1);
    for (let i = 0; i < 150; i++) { hold(); HD.step(1); pods = Math.max(pods, G.enemies.filter(e => e.type === 'broodpod' && !e.dead).length); }
    res.pods = pods;
    for (let i = 0; i < Math.ceil(HD.CONFIG.enemies.broodpod.grow * 60) + 30; i++) { hold(); b.state = 'idle'; b.idleT = 9; HD.step(1); }
    res.hatched = countType('sporecap'); for (const e of G.enemies) if (e.type === 'sporecap') { e.dead = true; }
    HD.step(1);
    const pd = makeEnemy('broodpod', b.x + 200, b.y); G.enemies.push(pd); p.x = b.x + 300; p.y = b.y + 5;
    hold(); b.cds.roots = 0; b.state = 'idle'; b.idleT = 0; HD.step(1);
    for (let i = 0; i < 80 && !pd.dead; i++) { hold(); HD.step(1); }
    res.crushed = pd.dead && pd.crushed === true;
    // lash
    for (let i = 0; i < 60; i++) { hold(); b.state = 'idle'; b.idleT = 9; HD.step(1); }
    hold(); b.cds.lash = 0; b.state = 'idle'; b.idleT = 0; p.x = b.x + 150; p.y = b.y; fresh(); const h1 = p.hp; HD.step(1);
    for (let i = 0; i < 70; i++) { hold(); p.x = b.x + 150; p.y = b.y; HD.step(1); }
    res.lashHurts = p.hp < h1;
    // phase 3: petals -> bared; then a charge runs out -> pollen wave
    hold(); b.state = 'idle'; b.hp = Math.floor(b.maxHp * T.phaseThresholds[1]) + 5; hitEnemy(b, 50, { kind: 'attack', kx: 1, ky: 0, kb: 0 });
    HD.step(Math.ceil(T.phaseTransition * 60) + 2); res.p3 = b.phase === 3;
    hold(); b.cds.bloom = 0; b.state = 'idle'; b.idleT = 0; HD.step(2);
    const petals = () => G.enemies.filter(e => e.type === 'thornpetal' && !e.dead);
    res.petals = petals().length; res.charging = !!b.charge && b.vuln === T.bloom.bodyMult;
    for (const pt of petals()) killEnemy(pt, 0);
    res.bared = b.state === 'bared' && b.vuln === T.bloom.baredMult && !b.charge;
    HD.step(Math.ceil(T.bloom.baredTime * 60) + 2); res.after = b.state === 'idle' && b.vuln === 1;
    hold(); b.cds.bloom = 0; b.state = 'idle'; b.idleT = 0; HD.step(2);
    p.x = b.x + 300; p.y = b.y; fresh(); const h2 = p.hp; let wave = null;
    for (let i = 0; i < Math.ceil(T.bloom.charge * 60) + 120 && !(wave && wave.r > 330); i++) { hold(); b.state = b.state === 'burst' ? 'burst' : 'idle'; b.idleT = 9; p.x = b.x + 300; p.y = b.y; HD.step(1); wave = G.rings.find(r => r.kind === 'pollen'); }
    res.wave = !!wave; res.waveHurts = p.hp < h2;
    // a dash's i-frames cover the band: invulnerable as the band reaches you = no hit
    HD.step(90); G.rings.length = 0; fresh(); b.cds.bloom = 0; b.state = 'idle'; b.idleT = 0; HD.step(2); const h3 = p.hp; let dodged = false;
    for (let i = 0; i < Math.ceil(T.bloom.charge * 60) + 120; i++) {
      hold(); b.state = b.state === 'burst' ? 'burst' : 'idle'; b.idleT = 9; p.x = b.x - 300; p.y = b.y; const w = G.rings.find(r => r.kind === 'pollen' && dist(p.x, p.y, r.x, r.y) > r.r);
      if (w && !dodged && dist(p.x, p.y, w.x, w.y) - w.r < w.thick / 2 + 12 + 11) { p.invulnT = HD.CONFIG.dash.invuln; dodged = true; }   // one frame before the band reaches you
      HD.step(1); if (dodged && !G.rings.some(r => r.kind === 'pollen' && dist(p.x, p.y, r.x, r.y) > r.r - 40)) break;
    }
    res.dashSafe = dodged && p.hp === h3;
    for (let i = 0; i < 90; i++) { hold(); HD.step(1); }   // let the wave reach the walls
    const lr = RunLog.room, f = lr && lr.fight;   // 0.97.06: the log saw the fight
    res.log = !!(f && f.who === 'thorn' && f.st.uprooted >= 1 && f.st.bared >= 1 && f.st.burst >= 1 && f.st.lash >= 1 && f.pt[1] !== undefined && f.pt[2] !== undefined
      && f.dmg.exposed > 0 && f.dmg.armored > 0 && f.dmg.parts > 0 && lr.ev['broke:thornroot'] >= 3 && lr.ev['hatched:broodpod'] >= 1 && lr.ev['crushed:broodpod'] >= 1 && lr.ev['broke:thornpetal'] >= 4 && lr.ev['pollen:missed'] >= 1);
    return res;
  });
  check('thornmother: 3 roots (none behind her head), bark ×0.35, cut root answers, parts give no kill / Embers / heal, all cut = uprooted ×2 then regrow elsewhere; F2 pods hatch, her roots crush pods, lash; F3 petals -> bared ×1.5, pollen wave hurts, dash i-frames cover it; the run log records states, phases, damage classes and part events',
    thorn.type === 'thorn' && thorn.anchors === 3 && thorn.live && thorn.clear && thorn.bark === 7 && thorn.replyHurts && thorn.noReward && thorn.uproot === 'uproot' && thorn.uprooted && thorn.open === 40
    && thorn.regrow && thorn.moved && thorn.barkBack && thorn.p2 && thorn.pods === 2 && thorn.hatched >= 1 && thorn.crushed && thorn.lashHurts
    && thorn.p3 && thorn.petals === 4 && thorn.charging && thorn.bared && thorn.after && thorn.wave && thorn.waveHurts && thorn.dashSafe && thorn.log, thorn);

  // --- run log: an unfinished run (tab closed) is recovered as 'quit' on the next start ----
  const recov = await page.evaluate(() => {
    const G = HD.G; localStorage.removeItem(RunLog.key); RunLog.n = -1; RunLog.cur = null;
    HD.Save.reset(); HD.newRun(23); G.state = 'play'; HD.step(30);
    RunLog.checkpoint(); RunLog.cur = null;   // as if the page went away mid-run
    RunLog.recover(); const runs = RunLog.load();
    return { n: runs.length, result: runs[0] && runs[0].result, rooms: runs[0] && runs[0].rooms.length, left: localStorage.getItem(RunLog.key + '.cur') };
  });
  check('run log: unfinished run recovered as quit', recov.n === 1 && recov.result === 'quit' && recov.rooms >= 1 && recov.left === null, recov);

  // --- Kiln (0.97.02): armored front, valves on the back fill Pressure, overheat window, phase floor,
  // Stokers bleed Pressure, meltdown lava from the walls; never beams while a lava wedge is down -----
  const kiln = await page.evaluate(() => {
    const G = HD.G, K = HD.CONFIG.kiln; HD.Save.reset(); HD.newRun(11); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    G.combatCleared = 6; enterRoom({ kind: 'interlude' }); G.pickups.length = 0; G.room.phase = 'open';
    enterRoom({ kind: 'boss' }); HD.step(Math.ceil(K.introTime * 60) + 10);
    const k = G.enemies.find(e => e.def.boss);
    if (!k || k.type !== 'kiln') return { err: 'no kiln', type: k && k.type };
    G.stats.critChance = 0;
    const hold = () => { k.state = 'idle'; k.idleT = 99; k.t = 0; for (const c in k.cds) k.cds[c] = 99; k.camp = 0; };
    hold(); k.face = 0; G.player.x = k.x - 200; G.player.y = k.y;
    let h = k.hp; hitEnemy(k, 20, { kind: 'attack', kx: -1, ky: 0, kb: 0 }); const front = Math.round(h - k.hp);   // travelling against its facing: a front hit
    const p0 = k.pressure; h = k.hp; hitEnemy(k, 20, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); const back = Math.round(h - k.hp), gained = k.pressure - p0;
    k.pressure = 99.9; k.pBudget = 16; hitEnemy(k, 20, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); HD.step(1); const blew = k.state;
    HD.step(Math.ceil(K.overheat.windup * 60) + 2); const openState = k.state;
    h = k.hp; hitEnemy(k, 20, { kind: 'attack', kx: -1, ky: 0, kb: 0 }); const core = Math.round(h - k.hp);
    HD.step(Math.ceil(K.overheat.time * 60) + 2); const after = { state: k.state, vuln: k.vuln, pressure: k.pressure };
    // phase 2 (as in a run)
    hold(); k.hp = Math.floor(k.maxHp * K.phaseThresholds[0]) + 5; hitEnemy(k, 50, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); const p2 = k.phase === 2;
    HD.step(Math.ceil(K.phaseTransition * 60) + 2);
    // a Stoker that reaches its back bleeds Pressure
    hold(); k.vx = k.vy = 0; k.pressure = 80; k.lastValveHit = G.time + 99;
    const s = makeEnemy('stoker', k.x - Math.cos(k.face) * (k.r + 60), k.y - Math.sin(k.face) * (k.r + 60)); G.enemies.push(s);
    for (let i = 0; i < 240 && !s.dead; i++) { hold(); k.vx = k.vy = 0; HD.step(1); }
    const drained = { dead: s.dead, pressure: Math.round(k.pressure), n: k.drained, expect: 80 - K.stokers.drain, logged: (RunLog.room && RunLog.room.ev && RunLog.room.ev['fed:stoker']) || 0 };
    // never beams while a lava wedge is down (phase 1 has beams)
    k.phase = 1; k.hp = k.maxHp; let beamsDuringLava = 0;
    for (let i = 0; i < 40; i++) {
      G.zones.length = 0; G.zones.push({ x: k.x, y: k.y, r0: k.r + 6, a: 0, half: 0.5, t: 0, delay: 0.5, life: 4, dmg: 1, seed: 0.5 });
      k.state = 'idle'; k.idleT = 0; for (const c in k.cds) k.cds[c] = 0; HD.step(1);
      if (k.state === 'beams_w') beamsDuringLava++;
      k.state = 'idle';
    }
    G.zones.length = 0; k.untargetable = false;
    // meltdown: phase 3 = no armor, lava steps in from the walls and hurts
    hold(); k.hp = Math.floor(k.maxHp * K.phaseThresholds[1]) + 5; k.phase = 2; hitEnemy(k, 50, { kind: 'attack', kx: 1, ky: 0, kb: 0 });
    HD.step(Math.ceil(K.phaseTransition * 60) + 2);
    const p3 = { phase: k.phase, vuln: k.vuln, melt: !!k.melt };
    HD.setGod(false); const P = G.player; P.hp = P.maxHp; P.invulnT = 0; P.hurtT = 0;
    for (let i = 0; i < Math.ceil(K.meltdown.stepEvery * 60) + 2; i++) { hold(); P.x = FLOOR.x0 + 10; P.y = 360; HD.step(1); }
    const lava = { frac: k.melt && k.melt.frac, hurt: P.hp < P.maxHp, safe: k.melt && (() => { const r = kilnSafeRect(k.melt.frac); return Math.round((r.x1 - r.x0) / (r.y1 - r.y0) * 100) / 100; })() };
    HD.setGod(true); P.x = 640; P.y = 500;
    return { front, back, gained: Math.round(gained * 10) / 10, blew, openState, core, after, p2, drained, beamsDuringLava, p3, lava };
  });
  check('kiln: front x0.6, valves x1.25 fill Pressure, full Pressure overheats (core x2), resets after; Stoker bleeds Pressure; no beams while lava; meltdown lava hurts and keeps the floor proportions',
    kiln.front === 12 && kiln.back === 25 && kiln.gained > 0 && kiln.blew === 'overheat_w' && kiln.openState === 'overheat' && kiln.core === 40 &&
    kiln.after.state === 'idle' && kiln.after.vuln === 0.6 && kiln.after.pressure === 0 && kiln.p2 && kiln.drained.dead && kiln.drained.pressure === kiln.drained.expect && kiln.drained.n === 1 && kiln.drained.logged === 1 &&
    kiln.beamsDuringLava === 0 && kiln.p3.phase === 3 && kiln.p3.vuln === 1 && kiln.p3.melt && kiln.lava.frac > 0 && kiln.lava.hurt && Math.abs(kiln.lava.safe - 1200 / 592) < 0.02, kiln);

  // --- combo boons: offered only when ready; each effect fires ------------------------------
  const combos = await page.evaluate(() => {
    const G = HD.G, CB = HD.CONFIG.boons; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(41); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    enterRoom({ kind: 'combat', reward: null }); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(2);
    const give = ids => { G.boons = ids.map(id => ({ id, rarity: 0, mult: 1 })); recalcStats(); };
    const keep = CB.comboChance; CB.comboChance = 1;
    give(['gale_force']); const hint = comboUnlocks('last_stand').map(c => c.id).join(',') + '|' + comboUnlocks('vitality').length;
    give([]); let none = 0; for (let i = 0; i < 30; i++) if (rollOffers().some(c => HD.BOONS.find(b => b.id === c.id).combo)) none++;
    give(['searing_edge', 'frostbite']); let ts = 0, other = 0;
    for (let i = 0; i < 30; i++) for (const c of rollOffers()) { if (c.id === 'thermal_shock' && c.rarity === 3) ts++; else if (HD.BOONS.find(b => b.id === c.id).combo) other++; }
    CB.comboChance = keep;
    const p = G.player, place = (e, dx, dy) => { e.x = e.px = p.x + dx; e.y = e.py = p.y + dy; e.kvx = e.kvy = 0; },
      foe = (dx, dy) => { HD.spawn('husk'); HD.step(70); const e = G.enemies[G.enemies.length - 1]; e.hp = e.maxHp = 500; place(e, dx, dy); return e; },
      two = () => { const a = foe(0, 0), b = foe(0, 0); place(a, 120, 0); place(b, 150, 0); return [a, b]; };
    const res = { none, ts, other, hint };
    // Thermal Shock: burning + slowed target shatters, the neighbour takes damage
    give(['searing_edge', 'frostbite', 'thermal_shock']); G.stats.critChance = 0;
    let [a, b] = two(); applyBurn(a, 5); applySlow(a, 0.3, 2); let h = b.hp;
    hitEnemy(a, 5, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); res.shock = h - b.hp;
    HD.killAll(); HD.step(2);
    // Arc Furnace: a crit ignites
    give(['searing_edge', 'live_wire', 'arc_furnace']); G.stats.critChance = 1; a = foe(120, 0); a.burn = null;
    hitEnemy(a, 5, { kind: 'chain', kx: 1, ky: 0, kb: 0 }); res.arc = !!a.burn; HD.killAll(); HD.step(2);
    // Superconductor: chain hits slow, slowed foes crit more
    give(['frostbite', 'static_strike', 'superconductor']); G.stats.critChance = 0; [a, b] = two(); b.slow = null;
    chainLightning(a, 20); res.cond = !!b.slow && G.stats.slowCrit > 0; HD.killAll(); HD.step(2);
    // Frozen Heart: getting hit slows nearby foes
    give(['ice_ward', 'vitality', 'frozen_heart']); a = foe(60, 0); HD.setGod(false); p.hurtT = 0; p.invulnT = 0; p.hp = 200;
    G.hurtSrc = 'Test'; hurtPlayer(5, p.x + 10, p.y); res.frozen = !!a.slow && p.hurtT > HD.CONFIG.player.hurtInvuln; HD.setGod(true); HD.killAll(); HD.step(2);
    // Bloodrush: kills stack attack speed
    give(['gale_force', 'heavy_hand', 'bloodrush']); a = foe(120, 0); const base = atkSpeedNow(); killEnemy(a, 0); res.rush = rushStacks() === 1 && atkSpeedNow() > base; HD.step(2);
    // Funeral Pyre: a burning foe explodes and ignites its neighbour
    give(['searing_edge', 'vitality', 'funeral_pyre']); [a, b] = two(); b.burn = null; applyBurn(a, 5); h = b.hp; killEnemy(a, 0);
    res.pyre = !!b.burn && b.hp < h; HD.killAll(); HD.step(2);
    // Slipstream: a dash strike refunds half a dash charge
    give(['dash_strike', 'second_wind', 'slipstream']); p.dashCharges = 0; p.dashRechargeT = 0; const d = { hit: new Set(), dx: 1, dy: 0 };
    comboOnDashStrike(p, d); comboOnDashStrike(p, d); res.slip = Math.abs(p.dashRechargeT - HD.CONFIG.dash.recharge * G.stats.dashRechargeMult * 0.5) < 1e-6;
    return res;
  });
  check('combos: offered only when ready (rarity Combo), all 7 effects fire',
    combos.hint === 'bloodrush|0' && combos.none === 0 && combos.ts === 30 && combos.other === 0 && combos.shock > 0 && combos.arc && combos.cond && combos.frozen && combos.rush && combos.pyre && combos.slip, combos);

  // --- Burn stacks (0.94): one Burn per source, strongest 100%, others burnStackShare, cap ---------
  const burn = await page.evaluate(() => {
    const G = HD.G, B = HD.CONFIG.boons; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(47); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    enterRoom({ kind: 'combat', reward: null }); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(2);
    G.boons = []; recalcStats(); G.stats.critChance = 0;
    const p = G.player, foe = () => { HD.spawn('husk'); HD.step(70); const e = G.enemies[G.enemies.length - 1]; e.hp = e.maxHp = 5000; e.x = e.px = p.x + 200; e.y = e.py = p.y; return e; };
    const a = foe(), res = { share: B.burnStackShare };
    applyBurn(a, 10, 'searing'); res.one = [a.burn.dps, a.burn.n].join();
    applyBurn(a, 12, 'searing'); res.same = [a.burn.dps, a.burn.n].join();
    applyBurn(a, 6, 'wake'); res.two = [a.burn.dps, a.burn.n].join();
    applyBurn(a, 5, 'cinder', 1); applyBurn(a, 8, 'arc'); applyBurn(a, 5, 'pyre'); res.cap = a.burn.n;
    res.capDps = a.burn.dps;
    HD.step(72); res.expired = !a.burn.src.cinder && !!a.burn.src.searing;
    const b = foe(); b.burn = null; applyBurn(b, 10, 'searing', 2); applyBurn(b, 6, 'wake', 2); const h0 = b.hp;
    HD.step(120); res.dealt = Math.round((h0 - b.hp) * 10) / 10; res.gone = (HD.step(30), !b.burn);
    HD.killAll(); HD.step(2);
    return res;
  });
  check('burn stacks: same source refreshes, other sources add at reduced share, cap, own timers, damage over time',
    burn.one === '10,1' && burn.same === '12,1' && burn.two === String(12 + 6 * burn.share) + ',2' && burn.cap === 4 &&
    Math.abs(burn.capDps - (12 + (8 + 6 + 5) * burn.share)) < 1e-6 && burn.expired && Math.abs(burn.dealt - 2 * (10 + 6 * burn.share)) <= (10 + 6 * burn.share) * 0.5 + 1e-6 && burn.gone, burn);

  // --- augments (0.94): offered for owned boons only, one per offer, picked onto the boon, effects ----
  const aug = await page.evaluate(() => {
    const G = HD.G, B = HD.CONFIG.boons; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(53); G.state = 'play'; HD.setGod(true); HD.setBot(false);   HD.CONFIG.boons.doors.on = false;   // 0.97.72 (HD-026): these are the rules of every offer with the door split off
    enterRoom({ kind: 'combat', reward: null }); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(2);
    const keep = [B.augmentChance, B.upgradeChance, B.comboChance]; B.augmentChance = 1; B.upgradeChance = 0; B.comboChance = 0;
    const res = {}, give = list => { G.boons = list.map(([id, augs]) => ({ id, rarity: 0, mult: 1, augs: augs || [] })); recalcStats(); G.stats.critChance = 0; };
    give([['blazing_wake']]);
    let ok = 0, wrong = 0;
    for (let i = 0; i < 30; i++) { const cs = rollOffers(), ac = cs.filter(c => c.aug); if (ac.length === 1 && ac[0].id === 'blazing_wake' && augsFor('blazing_wake').some(a => a.id === ac[0].aug)) ok++; else wrong++; }
    res.offer = ok + '/' + wrong;
    res.excl = rollOffers(['long_embers', 'broad_trail']).filter(c => c.aug).map(c => c.aug).join();
    give([['blazing_wake', ['long_embers', 'broad_trail', 'flare_step']]]);
    res.noneLeft = [0, 1, 2, 3, 4].every(() => !rollOffers().some(c => c.aug));
    // picking an augment card
    give([['blazing_wake']]);
    G.boonOffer = { cards: [{ id: 'blazing_wake', rarity: 0, mult: 1, aug: 'long_embers' }, { id: 'heavy_hand', rarity: 0, mult: 1 }], onDone: null, t: 1 }; G.state = 'boon';
    pickBoon(0); res.picked = (G.boons[0].augs || []).join() + '|' + G.boons.length + '|' + G.state + '|' + boonLogId(G.boons[0]);
    const p = G.player;
    give([['blazing_wake', ['long_embers', 'broad_trail']]]); G.fires.length = 0;
    p.dash = { t: 0, dx: 1, dy: 0, hit: new Set(), lastWakeX: p.x, lastWakeY: p.y }; dashEffects(p); p.dash = null;
    const f = G.fires[G.fires.length - 1]; res.trail = f ? f.life + ',' + f.r : 'none';
    const foe = (dx, dy) => { HD.spawn('husk'); HD.step(70); const e = G.enemies[G.enemies.length - 1]; e.hp = e.maxHp = 5000; e.x = e.px = p.x + dx; e.y = e.py = p.y + dy; e.kvx = e.kvy = 0; e.burn = null; return e; };
    // Flare Step
    give([['blazing_wake', ['flare_step']]]); let a = foe(40, 0), h = a.hp; p.dashCharges = 2; startDash(p, { mx: -1, my: 0 }); res.flare = (h - a.hp) + ',' + !!(a.burn && a.burn.src.wake);
    HD.step(30); HD.killAll(); HD.step(2);
    // Lingering Heat, Fan the Flames (Searing + Kindled)
    give([['searing_edge', ['lingering_heat']], ['kindled_spirit', ['fan_flames', 'stoke']]]); a = foe(150, 0);
    hitEnemy(a, 5, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); res.linger = a.burn.src.searing.t;
    applyBurn(a, 6, 'wake', 0.5); hitEnemy(a, 5, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); res.fan = a.burn.src.wake.t >= B.burnDuration;
    applyBurn(a, 5, 'cinder'); res.stoke = Math.round(damageMult(a, 'attack') * 1000) / 1000;
    res.stokeWant = Math.round((1 + B.tiers.kindled[0] + B.aug.stoke.perBurn * (a.burn.n - 1)) * (G.metaDmg || 1) * 1000) / 1000;
    HD.killAll(); HD.step(2);
    // Wildfire
    give([['searing_edge', ['wildfire']]]); a = foe(150, 0); let b2 = foe(200, 0), c2 = foe(150, 60), far = foe(-300, 0);
    for (const [e, dx, dy] of [[a, 150, 0], [b2, 200, 0], [c2, 150, 60], [far, -300, 0]]) { e.x = e.px = p.x + dx; e.y = e.py = p.y + dy; }
    applyBurn(a, 9, 'searing'); killEnemy(a, 0); res.wild = [!!(b2.burn && b2.burn.src.searing), !!(c2.burn && c2.burn.src.searing), !far.burn].join();
    HD.killAll(); HD.step(2);
    // Smoulder + Firebrand
    give([['cinder_burst', ['smoulder', 'firebrand']]]); a = foe(150, 0); b2 = foe(150, 50); a.x = a.px = p.x + 150; a.y = a.py = p.y;
    hitEnemy(a, 5, { kind: 'special', kx: 1, ky: 0, kb: 0 }); res.smoulder = a.burn.src.cinder.dps + ',' + a.burn.src.cinder.t; res.brand = !!(b2.burn && b2.burn.src.cinder);
    HD.killAll(); HD.step(2);
    [B.augmentChance, B.upgradeChance, B.comboChance] = keep;
    HD.CONFIG.boons.doors.on = true;   // 0.97.72: back to the door split
    return res;
  });
  check('augments: one card per offer for owned boons only, reroll-exclude, picked onto the boon, all 9 Ember effects fire',
    aug.offer === '30/0' && aug.excl === 'flare_step' && aug.noneLeft && aug.picked === 'long_embers|1|play|blazing_wake:C/long_embers' &&
    aug.trail === '4,32' && /^14,true$/.test(aug.flare) && aug.linger === 5 && aug.fan && aug.stoke === aug.stokeWant &&
    aug.wild === 'true,true,true' && aug.smoulder === '10,5' && aug.brand, aug);

  // --- augments for Rime, Volt, Zephyr, Wraith (0.95): every effect fires ----------------------------
  const aug2 = await page.evaluate(() => {
    const G = HD.G, B = HD.CONFIG.boons, A = B.aug; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(59); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    enterRoom({ kind: 'combat', reward: null }); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; G.waveDelay = 1e9; HD.step(2);   // 0.96: waveDelay stops real waves (they leaked into the Forked Bolt check)
    const p = G.player, r = {}; p.x = p.px = 640; p.y = p.py = 400;
    const give = list => { G.boons = list.map(([id, augs]) => ({ id, rarity: 0, mult: 1, augs: augs || [] })); recalcStats(); G.stats.critChance = 0; };
    const spawn = () => { HD.spawn('husk'); HD.step(70); const e = G.enemies[G.enemies.length - 1]; e.hp = e.maxHp = 5000; return e; };
    const place = (e, dx, dy) => { e.x = e.px = p.x + dx; e.y = e.py = p.y + dy; e.kvx = e.kvy = 0; e.slow = null; e.burn = null; e.vuln = 1; };
    const foes = (...pos) => { const es = pos.map(() => spawn()); es.forEach((e, i) => place(e, pos[i][0], pos[i][1])); return es; };
    const clear = () => { HD.killAll(); HD.step(2); p.hurtT = p.invulnT = 0; };
    const hit = (e, dmg, kind, extra) => hitEnemy(e, dmg, Object.assign({ kind, kx: 1, ky: 0, kb: 0 }, extra || {}));
    let a, b, c, d, h;
    // Rime
    give([['frostbite', ['lingering_frost']]]); [a] = foes([150, 0]); hit(a, 5, 'attack'); r.lingering = Math.round(a.slow.t * 10) / 10; clear();
    give([['frostbite', ['rime_shards']]]); [a, b] = foes([150, 0], [150, 60]); applySlow(a, 0.25, 2); h = b.hp; killEnemy(a, 0); r.shards = (h - b.hp) + ',' + !!b.slow; clear();
    give([['glacial_step', ['cold_front']]]); [a] = foes([0, 120]); frostNova(p); r.front = !!a.slow; clear();
    give([['glacial_step', ['shatterstep']]]); [a, b] = foes([50, 0], [-50, 0]); applySlow(a, 0.3, 2); const ha = a.hp, hb = b.hp; frostNova(p); r.shatter = (ha - a.hp) + ',' + (hb - b.hp); clear();
    give([['brittle', ['permafrost']]]); [a] = foes([150, 0]); applySlow(a, 0.3, 0.2); hit(a, 5, 'attack'); r.perma = a.slow.t >= A.permafrost.duration; clear();
    give([['brittle', ['fracture']]]); [a] = foes([150, 0]); applySlow(a, 0.3, 2); G.stats.critChance = 1; r.fracture = hit(a, 10, 'attack'); r.fractureWant = Math.round(10 * (1 + HD.CONFIG.boons.passive.brittle) * (HD.CONFIG.player.critMult + A.fracture.critBonus)); clear();
    give([['ice_ward', ['glacier_skin']]]); HD.setGod(false); p.hp = 100; p.hurtT = p.invulnT = 0; G.room.skinUsed = false; G.hurtSrc = 'Test';
    const blocked = hurtPlayer(10, p.x + 10, p.y) && p.hp === 100; p.hurtT = p.invulnT = 0; hurtPlayer(10, p.x + 10, p.y); r.skin = blocked + ',' + (p.hp < 100); HD.setGod(true); p.hp = p.maxHp; clear();
    give([['ice_ward', ['chill_aura']]]); [a] = foes([60, 0]); HD.step(2); r.aura = a.slow ? a.slow.pct : 0; clear();
    // Volt
    give([['static_strike', ['forked_bolt']]]); [a, b, c, d] = foes([150, 0], [150, 40], [190, 0], [150, -40]); const hs = [b, c, d].map(e => e.hp); chainLightning(a, 20); r.forked = [b, c, d].filter((e, i) => e.hp < hs[i]).length; clear();
    give([['static_strike', ['surge']]]); [a, b] = foes([150, 0], [150, 50]); h = b.hp; hit(a, 10, 'special'); r.surge = b.hp < h; clear();
    give([['overcharge', ['discharge']]]); [a] = foes([80, 0]); h = a.hp; augOnSpecial(p); r.discharge = h - a.hp; clear();
    give([['overcharge', ['feedback']]]); [a] = foes([150, 0]); p.specialCd = 3; killEnemy(a, 0); r.feedback = p.specialCd; clear();
    give([['dash_strike', ['static_trail']]]); [a, b] = foes([0, 0], [0, -90]); h = b.hp; p.dash = { t: 0, dx: 1, dy: 0, hit: new Set(), lastWakeX: p.x, lastWakeY: p.y }; dashEffects(p); p.dash = null; r.trail = b.hp < h; clear();
    give([['dash_strike', ['wide_arc']]]); [a] = foes([0, 0]); place(a, p.r + a.r + 6 + 14, 0); h = a.hp; p.dash = { t: 0, dx: 0, dy: 1, hit: new Set(), lastWakeX: p.x, lastWakeY: p.y }; dashEffects(p); p.dash = null; r.wide = a.hp < h; clear();
    give([['live_wire', ['high_voltage']]]); [a] = foes([150, 0]); G.stats.critChance = 1; r.volt = hit(a, 10, 'attack'); clear();
    give([['live_wire', ['spark_gap']]]); [a, b] = foes([150, 0], [150, 50]); G.stats.critChance = 1; h = b.hp; hit(a, 10, 'attack'); r.spark = b.hp < h; clear();
    // Zephyr
    give([['fleet_foot', ['tailwind']]]); let base = moveMultNow(); augDashEnd(p); r.tail = Math.round(moveMultNow() / base * 100) / 100; p.tailT = 0;
    give([['fleet_foot', ['windrunner']]]); p.runT = 1.2; r.wind = augAttackStart(p) + ',' + augAttackStart(p);
    give([['second_wind', ['gust']]]); [a] = foes([60, 0]); p.dashCharges = 3; p.dashAt = 0; startDash(p, { mx: 0, my: -1 }); r.gust = a.kvx > 100; p.dash = null; clear();
    give([['second_wind', ['catch_breath']]]); p.dashCharges = 1; p.dashRechargeT = 0; p.breathAt = 0; startDash(p, { mx: 0, my: -1 }); p.dash = null;
    r.breath = Math.abs(p.dashRechargeT - HD.CONFIG.dash.recharge * G.stats.dashRechargeMult * A.catchBreath.refill) < 1e-6; p.dashCharges = 2; clear();
    give([['gale_force', ['crosswind']]]); [a] = foes([150, 0]); hit(a, 1, 'attack', { kb: 100 }); const kw = a.kvx; G.stats.crosswind = 0; a.kvx = 0; hit(a, 1, 'attack', { kb: 100 }); r.cross = Math.round(kw / a.kvx * 100) / 100; clear();
    give([['gale_force', ['rhythm']]]); p.lastHurtAt = G.time - 5; const fast = atkSpeedNow(); p.lastHurtAt = G.time; r.rhythm = Math.round(fast / atkSpeedNow() * 100) / 100;
    give([['featherlight', ['phase_step']]]); G.projectiles.push({ x: p.x + 5, y: p.y, px: p.x, py: p.y, vx: 0, vy: 0, hitR: 6, vr: 9, dmg: 10, life: 2, age: 0, src: 'Test' });
    p.dash = { t: 0, dx: 1, dy: 0, hit: new Set(), lastWakeX: p.x, lastWakeY: p.y }; const np = G.projectiles.length; updateProjectiles(1 / 60); p.dash = null; r.phase = G.projectiles.length === np - 1;
    give([['featherlight', ['lightfoot']]]); augDashEnd(p); r.light = augAttackStart(p) + ',' + augAttackStart(p);
    // Wraith
    give([['vitality', ['fortify']]]); G.fortifyHp = 0; recalcStats(); const m0 = p.maxHp; augChamberCleared(); const m1 = p.maxHp; for (let i = 0; i < 10; i++) augChamberCleared(); r.fortify = (m1 - m0) + ',' + (p.maxHp - m0);
    give([['vitality', ['mend']]]); [a] = foes([400, 0]); p.hp = 50; p.lastHurtAt = G.time - 10; HD.step(130); r.mend = p.hp > 50; p.hp = p.maxHp; clear();
    give([['bloodletting', ['feast']]]); [a, b] = foes([150, 0], [150, 60]); p.hp = 30; killEnemy(a, 0); const low = p.hp - 30; p.hp = 80; killEnemy(b, 0); r.feast = low + ',' + (p.hp - 80); r.feastWant = (HD.CONFIG.boons.bloodletting[0] * A.feast.mult) + ',' + HD.CONFIG.boons.bloodletting[0]; p.hp = p.maxHp; clear();
    give([['bloodletting', ['leech']]]); [a] = foes([150, 0]); G.stats.critChance = 1; p.hp = 50; hit(a, 5, 'attack'); r.leech = p.hp - 50; p.hp = p.maxHp; clear();
    give([['heavy_hand', ['sunder']]]); [a] = foes([150, 0]); a.vuln = 0.5; r.sunder = hit(a, 10, 'attack'); r.sunderWant = Math.round(10 * G.stats.atkDmg * (0.5 + 0.5 * A.sunder.armor)); clear();
    give([['heavy_hand', ['shockwave']]]); [a, b] = foes([150, 0], [150, 50]); h = b.hp; const dm = hit(a, 20, 'attack', { heavy: true }); r.shock = (h - b.hp) + ',' + Math.round(dm * A.shockwave.share); clear();
    give([['last_stand', ['defiance']]]); HD.setGod(false); p.hp = 40; p.hurtT = p.invulnT = 0; G.room.defied = false; G.hurtSrc = 'Test'; hurtPlayer(10, p.x + 10, p.y);
    r.defy = p.invulnT >= A.defiance.invuln - 0.01 && G.room.defied; HD.setGod(true); p.hp = p.maxHp; clear();
    give([['last_stand', ['adrenaline']]]); p.hp = 20; const ad = atkSpeedNow(); p.hp = p.maxHp; r.adren = Math.round(ad / atkSpeedNow() * 100) / 100;
    return r;
  });
  check('augments 0.95: all 32 Rime / Volt / Zephyr / Wraith effects fire',
    aug2.lingering === 4 && aug2.shards === '12,true' && aug2.front && aug2.shatter === '30,15' && aug2.perma && aug2.fracture === aug2.fractureWant &&
    aug2.skin === 'true,true' && aug2.aura === 0.25 && aug2.forked === 3 && aug2.surge && aug2.discharge === 15 && aug2.feedback === 2.5 &&
    aug2.trail && aug2.wide && aug2.volt === 25 && aug2.spark && aug2.tail === 1.3 && aug2.wind === '1.4,1' && aug2.gust && aug2.breath &&
    aug2.cross === 1.6 && aug2.rhythm === 1.2 && aug2.phase && aug2.light === '1.35,1' && aug2.fortify === '4,24' && aug2.mend &&
    aug2.feast === aug2.feastWant && aug2.leech === 1 && aug2.sunder === aug2.sunderWant && /^(\d+),\1$/.test(aug2.shock) && aug2.defy && aug2.adren === 1.25, aug2);

  const HD_SKIP = await page.evaluate(() => HD.CONFIG.boons.skipEmbers);
  // --- 0.97.08 slots: one boon in Attack / Special / Dash; replacing keeps the higher rarity, drops augments, keeps combos ---
  const slots = await page.evaluate(() => {
    const G = HD.G, B = HD.CONFIG.boons; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(61); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    enterRoom({ kind: 'combat', reward: null }); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; G.waveDelay = 1e9; HD.step(2);
    const r = {};
    r.slots = B.slots.join(',') + '|' + BOON_BY_ID.second_wind.slot;
    for (const s of B.slots) r['n' + s] = HD.BOONS.filter(b => !b.combo && b.slot === s).length;
    G.boons = [{ id: 'searing_edge', rarity: 1, mult: B.rarities[1].mult, augs: ['wildfire'] }, { id: 'bloodletting', rarity: 0, mult: 1 }, { id: 'funeral_pyre', rarity: 3, mult: 1 }]; recalcStats();
    const card = markReplace({ id: 'heavy_hand', rarity: 0, mult: 1 }), pas = markReplace({ id: 'second_wind', rarity: 0, mult: 1 }), upg = markReplace({ id: 'searing_edge', rarity: 2, mult: 2.2, upgrade: 1 });
    r.card = card.replaces + ':' + card.rarity + ':' + card.mult + '|' + (pas.replaces || '-') + '|' + (upg.replaces || '-');
    r.carry = (card.carry || []).length + ':' + (card.carry || []).every(id => AUG_BY_ID[id].boon === 'heavy_hand');   // 0.97.16
    G.boonOffer = { cards: [card, pas], onDone: null, t: 1 }; G.state = 'boon';
    r.bot = botBoonPick();
    pickBoon(0);
    const ids = G.boons.map(b => b.id), hh = G.boons.find(b => b.id === 'heavy_hand');
    r.after = ids.includes('searing_edge') + ',' + (hh && hh.rarity) + ',' + (hh && hh.augs ? hh.augs.join('/') === card.carry.join('/') : false) + ',' + ids.includes('funeral_pyre') + ',' + (G.stats.burnOnHit === 0) + ',' + (G.stats.atkDmg > 1.3);
    const lp = RunLog.cur && RunLog.cur.picks[RunLog.cur.picks.length - 1];
    r.log = lp ? lp.offered[0] : null;
    // every new boon offered for a full slot is marked; none slips through as a second slot boon
    G.boons = [{ id: 'frostbite', rarity: 0, mult: 1 }, { id: 'overcharge', rarity: 2, mult: 2.2 }, { id: 'blazing_wake', rarity: 0, mult: 1 }]; recalcStats();
    let bad = 0, marked = 0, epicKept = 0;
    for (let i = 0; i < 300; i++) for (const c of rollOffers()) {
      if (c.upgrade !== undefined || c.aug || BOON_BY_ID[c.id].combo) continue;
      const s = BOON_BY_ID[c.id].slot;
      if (B.slots.includes(s)) { if (!c.replaces) bad++; else { marked++; if (s === 'Special' && c.rarity === 2) epicKept++; if (s === 'Special' && c.rarity !== 2) bad++; } }
      else if (c.replaces) bad++;
    }
    r.roll = bad + ',' + (marked > 50) + ',' + (epicKept > 0);
    // 0.97.10: never three REPLACES cards while a non-replacing boon is left; Skip turns an offer down for Embers
    let triple = 0; for (let i = 0; i < 500; i++) if (rollOffers().filter(c => c.replaces).length > B.maxReplaceCards) triple++;   // 0.97.13: at most one
    const before = G.boons.map(b => b.id).join(), em = G.runEmbers, nPicks = RunLog.cur ? RunLog.cur.picks.length : 0;
    G.boonOffer = { cards: rollOffers(), onDone: null, t: 1 }; G.state = 'boon'; HD.skipBoons();
    const lp2 = RunLog.cur && RunLog.cur.picks[RunLog.cur.picks.length - 1];
    r.skip = triple + ',' + G.state + ',' + (G.runEmbers - em) + ',' + (G.boons.map(b => b.id).join() === before) + ',' + (lp2 && RunLog.cur.picks.length === nPicks + 1 ? lp2.took : 'nolog');
    G.boons.push({ id: 'vitality', rarity: 2, mult: 2.2 }); r.hud = sortedBoons().slice(0, 3).map(b => BOON_BY_ID[b.id].slot).join(',');
    G.boonOffer = null; G.state = 'play';
    return r;
  });
  check('slots (0.97.08): one Attack / Special / Dash boon (5 each), Second Wind is Passive, a new slot boon replaces (higher rarity kept, as many own augments carried (0.97.16), combo kept), every roll marks it, run log + bot + HUD',
    slots.slots === 'Attack,Special,Dash|Passive' && slots.nAttack === 5 && slots.nSpecial === 5 && slots.nDash === 5 && slots.card === 'searing_edge:1:1.6|-|-' &&
    slots.bot === 1 && slots.carry === '1:true' && slots.after === 'false,1,true,true,true,true' && slots.log === 'heavy_hand:R>searing_edge^1' && slots.roll === '0,true,true' && slots.skip === `0,play,${HD_SKIP},true,-1` && slots.hud === 'Attack,Special,Dash', slots);

  // --- 0.97.08: the four new slot boons and their eight augments -----------------------------------
  const nb = await page.evaluate(() => {
    const G = HD.G, B = HD.CONFIG.boons, A = B.aug; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(62); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    enterRoom({ kind: 'combat', reward: null }); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; G.waveDelay = 1e9; HD.step(2);
    const p = G.player, r = {}; p.x = p.px = 640; p.y = p.py = 400;
    const give = list => { G.boons = list.map(([id, augs]) => ({ id, rarity: 0, mult: 1, augs: augs || [] })); recalcStats(); G.stats.critChance = 0; };
    const spawn = () => { HD.spawn('husk'); HD.step(70); const e = G.enemies[G.enemies.length - 1]; e.hp = e.maxHp = 5000; return e; };
    const place = (e, dx, dy) => { e.x = e.px = p.x + dx; e.y = e.py = p.y + dy; e.kvx = e.kvy = 0; e.slow = null; e.burn = null; e.vuln = 1; e.markUntil = 0; };
    const foes = (...pos) => { const es = pos.map(() => spawn()); es.forEach((e, i) => place(e, pos[i][0], pos[i][1])); return es; };
    const clear = () => { HD.killAll(); HD.step(2); p.hurtT = p.invulnT = 0; p.updraftT = 0; };
    const hit = (e, dmg, kind, extra) => hitEnemy(e, dmg, Object.assign({ kind, kx: 1, ky: 0, kb: 0 }, extra || {}));
    const dash = () => { p.dash = p.dash || { t: 0, dx: 1, dy: 0, hit: new Set(), lastWakeX: p.x, lastWakeY: p.y }; dashEffects(p); };
    let a, b, c, d, h;
    // Hoarfrost + Cold Snap + Glacial Edge
    give([['hoarfrost']]); [a] = foes([150, 0]); hit(a, 5, 'special'); r.hoar = a.slow ? a.slow.pct + ',' + a.slow.t : '-'; h = a.hp; hit(a, 5, 'attack'); clear();
    give([['hoarfrost', ['cold_snap']]]); [a, b] = foes([60, 0], [400, 0]); boonOnSpecial(p); r.snap = !!a.slow + ',' + !!b.slow; clear();
    give([['hoarfrost', ['glacial_edge']]]); [a, b] = foes([150, 0], [150, 80]); applySlow(a, 0.4, 2); r.edge = hit(a, 10, 'special') + ',' + hit(b, 10, 'special'); clear();
    // Updraft + Cyclone + Tailspin
    give([['updraft']]); p.dashCharges = 0; let base = moveMultNow(); boonOnSpecial(p); r.up = p.dashCharges + ',' + Math.round(moveMultNow() / base * 100) / 100; HD.step(130); r.upEnds = p.updraftT === 0; clear();
    give([['updraft', ['cyclone']]]); [a] = foes([60, 0]); boonOnSpecial(p); r.cyclone = a.kvx > 100; clear();
    give([['updraft', ['tailspin']]]); base = atkSpeedNow(); boonOnSpecial(p); r.tailspin = Math.round(atkSpeedNow() / base * 100) / 100; clear();
    // Reaping + Execution + Grim Harvest
    give([['reaping']]); [a, b] = foes([150, 0], [150, 80]); p.hp = 50; a.hp = 1; hit(a, 5, 'special'); const h1 = p.hp - 50; b.hp = 1; hit(b, 5, 'attack'); r.reap = h1 + ',' + (p.hp - 50 - h1) + ',' + G.stats.specDmg; p.hp = p.maxHp; clear();
    give([['reaping', ['execution']]]); [a, b] = foes([150, 0], [150, 80]); a.hp = a.maxHp * 0.2; r.exec = hit(a, 10, 'special') + ',' + hit(b, 10, 'special'); clear();
    give([['reaping', ['grim_harvest']]]); [a] = foes([150, 0]); p.specialCd = 3; a.hp = 1; hit(a, 5, 'special'); r.grim = p.specialCd; clear();
    // Soul Drain + Wraithwalk + Hollow Mark
    give([['soul_drain']]); [a, b, c, d] = foes([0, 0], [4, 0], [-4, 0], [0, 4]); p.hp = 50; const hs = [a, b, c, d].map(e => e.hp); dash(); dash(); p.dash = null;
    r.drain = [a, b, c, d].map((e, i) => hs[i] - e.hp).join('/') + ',' + (p.hp - 50); p.hp = p.maxHp; clear();
    give([['soul_drain', ['wraithwalk']]]); [a, b] = foes([0, 0], [4, 0]); p.invulnT = 0.2; dash(); p.dash = null; r.walk = Math.round(p.invulnT * 100) / 100; clear();
    give([['soul_drain', ['hollow_mark']]]); [a, b] = foes([0, 0], [400, 0]); dash(); p.dash = null; r.mark = hit(a, 10, 'attack') + ',' + hit(b, 10, 'attack'); clear();
    return r;
  });
  check('new slot boons (0.97.08): Hoarfrost slows on special hits, Updraft refills a dash + speed, Reaping heals on special kills, Soul Drain drains (3 heals per dash); 8 augments fire',
    nb.hoar === '0.4,2.5' && nb.snap === 'true,false' && nb.edge === '14,10' && nb.up === '1,1.25' && nb.upEnds && nb.cyclone && nb.tailspin === 1.25 &&
    nb.reap === '3,0,1.15' && nb.exec === '17,12' && nb.grim === 2 && nb.drain === '8/8/8/8,3' && nb.walk === 0.35 && nb.mark === '12,10', nb);

  // --- boon upgrades (0.82): an owned boon comes back one rarity higher ------------------------
  const upg = await page.evaluate(() => {
    const G = HD.G, CB = HD.CONFIG.boons; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(43); G.state = 'play'; HD.setGod(true); HD.setBot(false);   HD.CONFIG.boons.doors.on = false;   // 0.97.72 (HD-026): these are the rules of every offer with the door split off
    G.boons = [{ id: 'heavy_hand', rarity: 0, mult: 1 }, { id: 'vitality', rarity: 1, mult: 1.6 }, { id: 'ice_ward', rarity: 2, mult: 2.2 }]; recalcStats();
    const keepU = CB.upgradeChance, keepC = CB.comboChance; CB.upgradeChance = 1; CB.comboChance = 0;
    let ups = 0, bad = 0;
    for (let i = 0; i < 40; i++) for (const c of rollOffers()) if (c.upgrade !== undefined) { ups++; const o = G.boons.find(b => b.id === c.id); if (!o || c.rarity !== o.rarity + 1 || o.rarity >= CB.upgradeMax) bad++; }   // 0.97.22: Common -> Rare only
    const dmg0 = G.stats.atkDmg;
    G.boonOffer = { cards: [{ id: 'heavy_hand', rarity: 1, mult: 1.6, upgrade: 0 }, { id: 'frostbite', rarity: 0, mult: 1 }, { id: 'brittle', rarity: 0, mult: 1 }], onDone: null, t: 1 };
    HD.renderOnce(); HD.pickBoon(0);
    const hh = G.boons.filter(b => b.id === 'heavy_hand');
    const p = G.player; p.hp = 50; const hp0 = p.hp;
    G.boonOffer = { cards: [{ id: 'vitality', rarity: 2, mult: 2.2, upgrade: 1 }], onDone: null, t: 1 }; HD.pickBoon(0);
    const healed = Math.round(p.hp - hp0);
    CB.upgradeChance = keepU; CB.comboChance = keepC;
    HD.CONFIG.boons.doors.on = true;   // 0.97.72: back to the door split
    return { ups, bad, count: hh.length, rarity: hh[0] && hh[0].rarity, dmg: +(G.stats.atkDmg / dmg0).toFixed(3), n: G.boons.length, healed, healWant: Math.round(HD.CONFIG.boons.passive.vitality * 0.6) };
  });
  check('boon upgrades: an owned boon below upgradeMax (0.97.22: Common) offered one step up, picking upgrades in place',
    upg.ups === 40 && upg.bad === 0 && upg.count === 1 && upg.rarity === 1 && upg.dmg === +(1.4 / 1.25).toFixed(3) && upg.n === 3 && upg.healed === upg.healWant, upg);

  // --- 0.97.72 (HD-026, decision 015): two kinds of boon doors ---
  const bd = await page.evaluate(() => {
    const G = HD.G, CB = HD.CONFIG.boons, D = CB.doors, R = CB.rarities, r = {}; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(72); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    r.on = D.on === true;
    const doorShare = () => { let b = 0, u = 0; for (let i = 0; i < 600; i++) { G.room.kind = 'combat'; G.chamber = 2; G.biomeCleared = 2; for (const d of makeDoors()) { if (d.reward === 'boon') b++; if (d.reward === 'upgrade') u++; } } return { b, u }; };
    // fewer than minOwned boons that can rise: no upgrade door (an Epic and a combo do not count)
    G.boons = [{ id: 'heavy_hand', rarity: 0, mult: 1 }, { id: 'vitality', rarity: 1, mult: R[1].mult }, { id: 'ice_ward', rarity: 2, mult: R[2].mult }]; recalcStats();
    r.none = doorShare().u === 0;
    G.boons.push({ id: 'fleet_foot', rarity: 0, mult: 1 }); recalcStats();
    const sh = doorShare(); r.share = +(sh.u / (sh.b + sh.u)).toFixed(2); r.shareOk = Math.abs(r.share - D.upShare) < 0.08;
    // the upgrade door's offer: 3 different owned boons, each one step up (Rare -> Epic too) or an augment; never a new boon or combo
    let bad = 0, epic = 0, ups = 0, augs = 0;
    for (let i = 0; i < 300; i++) {
      const cs = rollOffers([], 'upgrade');
      if (cs.length !== 3 || new Set(cs.map(c => c.id)).size !== 3) bad++;
      for (const c of cs) {
        const o = G.boons.find(b => b.id === c.id);
        if (!o) { bad++; continue; }
        if (c.upgrade !== undefined) { ups++; if (c.rarity !== o.rarity + 1 || c.upgrade !== o.rarity || o.rarity >= 2) bad++; if (c.rarity === 2) epic++; }
        else if (c.aug) { augs++; if (AUG_BY_ID[c.aug].boon !== c.id) bad++; }
        else bad++;
      }
    }
    r.up = { bad, epic: epic > 0, ups, augs }; r.upOk = bad === 0 && epic > 0 && ups > 200 && augs > 200;
    // a new-boon offer: upgrade ~newUpgradeChance (Common -> Rare only), augment ~newAugChance
    let nUp = 0, nEpic = 0, nAug = 0, nRolls = 2000; const keepC = CB.comboChance; CB.comboChance = 0;
    for (let i = 0; i < nRolls; i++) for (const c of rollOffers()) { if (c.fill) continue; if (c.upgrade !== undefined) { nUp++; if (c.rarity === 2) nEpic++; } if (c.aug) nAug++; }
    r.newRates = [+(nUp / nRolls).toFixed(3), nEpic, +(nAug / nRolls).toFixed(3)];
    r.newOk = Math.abs(nUp / nRolls - D.newUpgradeChance) < 0.03 && nEpic === 0 && Math.abs(nAug / nRolls - D.newAugChance) < 0.03;
    // switched off: the 0.97.71 rules (no upgrade doors, the Epic roll is back)
    D.on = false; let offEpic = 0; for (let i = 0; i < 2000; i++) for (const c of rollOffers()) if (c.upgrade === 1) offEpic++;
    r.off = doorShare().u === 0 && offEpic > 0; D.on = true; CB.comboChance = keepC;
    // the reward opens the upgrade offer, a reroll keeps it, the run log names it and the door choice
    G.rerolls = 2; G.room.reward = 'upgrade'; applyReward('upgrade');
    r.open = G.state === 'boon' && G.boonOffer.door === 'upgrade' && G.boonOffer.cards.every(c => c.upgrade !== undefined || c.aug);
    { const T = []; const keepT = window.text; window.text = function (s, ...a) { T.push(String(s)); return keepT.call(this, s, ...a); };   // 0.97.92 (#155): the offer's title
      try { HD.renderOnce(); } finally { window.text = keepT; } r.title = T.includes('Choose an Upgrade') && !T.includes('Choose a Boon'); }
    HD.rerollBoons(); r.reroll = G.boonOffer.door === 'upgrade' && G.boonOffer.cards.length === 3 && G.boonOffer.cards.every(c => c.upgrade !== undefined || c.aug);
    HD.pickBoon(0); const pk = HD.RunLog.cur.picks[HD.RunLog.cur.picks.length - 1]; r.logPick = pk.door === 'upgrade';
    G.state = 'play'; G.room.phase = 'open';
    G.doors = [{ x: 300, kind: 'combat', reward: 'upgrade' }, { x: 640, kind: 'combat', reward: 'boon' }, { x: 980, kind: 'combat', reward: 'heal' }];
    const room = HD.RunLog.room; enterRoom(G.doors[0]); r.logDoor = !!(room.ev && room.ev['door:upgrade|boon+heal+upgrade'] === 1) && room.took === 0;
    // the door art, plate and tip line
    r.art = REWARD_RGB.upgrade === '199,125,255' && doorLabel('upgrade') === 'Upgrade · rarity or augment' && typeof DOOR_TIP.upgrade === 'function';
    return r;
  });
  check('boon doors (0.97.72, HD-026): upgrade doors only from 3 owned boons that can rise, ~1/3 of boon doors; their offer (titled "Choose an Upgrade", 0.97.92) = 3 owned boons up (Rare -> Epic too) or augmented; new-boon offers upgrade / augment ~10%, no Epic; off = old rules; reward, reroll, run log, art',
    bd.on && bd.none && bd.shareOk && bd.upOk && bd.newOk && bd.off && bd.open && bd.title && bd.reroll && bd.logPick && bd.logDoor && bd.art, bd);

  // --- 0.97.16 build C: Passive values from CONFIG, turned-down boons sit out, a thin pool fills with upgrades / augments ---
  const bc = await page.evaluate(() => {
    const G = HD.G, B = HD.CONFIG.boons, P = B.passive, r = {}; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(71); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    const R = B.rarities;
    r.vals = [BOON_BY_ID.kindled_spirit.desc(1).includes(pct(B.tiers.kindled[0])), BOON_BY_ID.vitality.desc(R[1].mult).includes(String(Math.round(P.vitality * R[1].mult))),
      R.slice(0, 3).map(x => bloodHeal(x.mult)).join('/') === B.bloodletting.join('/')].join();
    G.boons = [{ id: 'live_wire', rarity: 2, mult: R[2].mult }]; recalcStats();
    r.crit = Math.abs(G.stats.critChance - (HD.CONFIG.player.critChance + B.tiers.liveWire[2])) < 1e-9;
    // turned down rejectLimit times -> not offered for the next rejectCooldown offers, then back
    G.boons = []; recalcStats(); G.boonCd = {}; G.boonRej = {};
    for (let k = 0; k < B.rejectLimit; k++) noteRejected([{ id: 'vitality', rarity: 0, mult: 1 }, { id: 'fleet_foot', rarity: 0, mult: 1 }], 1);
    let during = 0, after = 0;
    for (let k = 0; k < B.rejectCooldown; k++) { openBoonPick(null); for (let t = 0; t < 60; t++) if (rollOffers().some(c => c.id === 'vitality')) during++; G.boonOffer = null; G.state = 'play'; }
    openBoonPick(null); for (let t = 0; t < 200; t++) if (rollOffers().some(c => c.id === 'vitality')) after++; G.boonOffer = null; G.state = 'play';
    r.cd = during + ',' + (after > 0) + ',' + (G.boonRej.fleet_foot || 0);
    // thin pool: one fresh boon left; the other two places are upgrades / augments, never twice the same
    G.boonCd = {}; G.boonRej = {};
    G.boons = HD.BOONS.filter(b => !b.combo && b.id !== 'vitality').map(b => ({ id: b.id, rarity: 0, mult: 1 })); recalcStats();
    let bad = 0, fills = 0;
    for (let t = 0; t < 200; t++) {
      const cs = rollOffers(), keys = cs.map(c => c.aug ? 'a:' + c.aug : c.upgrade !== undefined ? 'u:' + c.id : 'b:' + c.id);
      if (cs.length !== 3 || new Set(keys).size !== 3) bad++;
      for (const c of cs) if (c.fill) { fills++; if (!(c.aug || c.upgrade !== undefined)) bad++; }
    }
    r.thin = bad + ',' + (fills >= 300);
    // nothing left to upgrade or augment: the boon that sits out comes back rather than an empty offer
    G.boons = HD.BOONS.filter(b => !b.combo && b.id !== 'vitality').map(b => ({ id: b.id, rarity: 2, mult: R[2].mult, augs: augsFor(b.id).map(a => a.id) })); recalcStats();
    G.boonCd = { vitality: 3 }; const keepC = B.comboChance; B.comboChance = 0;
    const last = rollOffers(); B.comboChance = keepC; r.empty = last.map(c => c.id + (c.fill ? '*' : '')).join();
    G.boonOffer = { cards: last, onDone: null, t: 1 }; G.state = 'boon'; HD.pickBoon(0);
    const lp = RunLog.cur && RunLog.cur.picks[RunLog.cur.picks.length - 1]; r.log = lp ? lp.offered.join() : 'nolog';
    G.boonOffer = null; G.state = 'play';
    return r;
  });
  check('build C (0.97.16): Passive values from CONFIG, turned-down boons sit out then return, thin pool fills with upgrades / augments, log marks fills',
    bc.vals === 'true,true,true' && bc.crit && bc.cd === '0,true,0' && bc.thin === '0,true' && bc.empty === 'vitality*' && /^\*vitality:/.test(bc.log), bc);

  // --- 0.97.22 (Maciej): upgrades lift Common to Rare only (Epic only from a boon rolled Epic); REPLACES shown with a chance ---
  const e22 = await page.evaluate(() => {
    const G = HD.G, B = HD.CONFIG.boons, R = B.rarities, r = {}; HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(122); G.state = 'play'; HD.setGod(true); HD.setBot(false);   HD.CONFIG.boons.doors.on = false;   // 0.97.72 (HD-026): these are the rules of every offer with the door split off
    const keep = { u: B.upgradeChance, c: B.comboChance, p: B.replaceChance };
    B.upgradeChance = 1; B.comboChance = 0; G.boonCd = {}; G.boonRej = {};
    // regular upgrade roll: only the Common boon comes back as an upgrade, and only to Rare
    G.boons = [{ id: 'heavy_hand', rarity: 0, mult: 1 }, { id: 'vitality', rarity: 1, mult: R[1].mult }, { id: 'ice_ward', rarity: 2, mult: R[2].mult }]; recalcStats();
    let ups = 0, bad = 0;
    for (let i = 0; i < 200; i++) for (const c of rollOffers()) if (c.upgrade !== undefined) { ups++; if (c.id !== 'heavy_hand' || c.rarity !== 1) bad++; }
    r.roll = ups + ',' + bad;
    // thin pool: fills never lift a Rare boon to Epic (mixed rarities, one fresh boon left)
    G.boons = HD.BOONS.filter(b => !b.combo && b.id !== 'vitality').map((b, i) => ({ id: b.id, rarity: i % 2, mult: R[i % 2].mult })); recalcStats();
    let fillUps = 0, fillBad = 0;
    for (let i = 0; i < 200; i++) for (const c of rollOffers()) if (c.fill && c.upgrade !== undefined) { fillUps++; if (c.upgrade !== 0 || c.rarity !== 1) fillBad++; }
    r.fill = (fillUps > 0) + ',' + fillBad;
    // every slot full, plenty of Passives left: a REPLACES card shows only with replaceChance
    G.boons = [{ id: 'frostbite', rarity: 0, mult: 1 }, { id: 'overcharge', rarity: 0, mult: 1 }, { id: 'blazing_wake', rarity: 0, mult: 1 }]; recalcStats();
    B.upgradeChance = 0;
    const share = p => { B.replaceChance = p; let n = 0; for (let i = 0; i < 600; i++) if (rollOffers().some(c => c.replaces)) n++; return n / 600; };
    const s0 = share(0), s1 = share(1), sh = share(0.5);
    r.rep = s0 + ',' + (s1 > 0.3) + ',' + (Math.abs(sh / s1 - 0.5) < 0.12);
    r.ratio = +(sh / s1).toFixed(2);
    const ev = RunLog.room && RunLog.room.ev; r.log = ev ? (ev.swapHidden || 0) > 0 : 'noroom';
    B.replaceChance = keep.p;
    // 0.97.24: REPLACES on by default; a slot whose swaps were turned down slotRejectLimit times rests slotCooldown offers
    const offerOf = () => { HD.openBoonPick(null); const o = G.boonOffer; return o; };
    G.slotCd = {}; G.slotRej = {}; G.boonCd = {}; G.boonRej = {};
    let declined = 0, guard = 0, restSlot = null;
    while (!restSlot && guard++ < 200) { const o = offerOf(); const i = o.cards.findIndex(c => !c.replaces); const rep = o.cards.find(c => c.replaces); HD.pickBoon(i >= 0 ? i : 0); G.state = 'play';
      G.boons = G.boons.filter(b => ['frostbite', 'overcharge', 'blazing_wake'].includes(b.id)); recalcStats(); G.boonCd = {}; G.boonRej = {};
      if (rep) declined++; restSlot = Object.keys(G.slotCd).find(k => G.slotCd[k] > 0) || null; }
    const restLeft = restSlot ? G.slotCd[restSlot] : 0;
    let leaked = 0;
    for (let k = 0; k < B.slotCooldown; k++) { const o = offerOf(); if (o.cards.some(c => c.replaces && BOON_BY_ID[c.id].slot === restSlot) && G.slotCd[restSlot] > 0) leaked++; const j = o.cards.findIndex(c => !c.replaces); HD.pickBoon(j >= 0 ? j : 0); G.state = 'play';
      G.boons = G.boons.filter(b => ['frostbite', 'overcharge', 'blazing_wake'].includes(b.id)); recalcStats(); G.boonCd = {}; G.boonRej = {}; }
    r.rest = !!restSlot && restLeft === B.slotCooldown + 1 && leaked === 0 && G.slotCd[restSlot] === 1;   // rested for slotCooldown offers; the next one may swap again
    r.restInfo = restSlot + ':' + declined;
    // 0.97.24: Rare -> Epic with epicUpgradeChance when no Common is owned; never from a thin-pool fill
    B.upgradeChance = 0.3; G.boons = [{ id: 'vitality', rarity: 1, mult: R[1].mult }, { id: 'ice_ward', rarity: 1, mult: R[1].mult }, { id: 'brittle', rarity: 2, mult: R[2].mult }]; recalcStats();
    let epics = 0, wrong = 0; const N = 2000;
    for (let i = 0; i < N; i++) for (const c of rollOffers()) if (c.upgrade !== undefined) { if (c.upgrade === 1 && c.rarity === 2 && !c.fill) epics++; else wrong++; }
    r.epic = +(epics / N).toFixed(3); r.epicOk = Math.abs(epics / N - B.epicUpgradeChance) < 0.03 && wrong === 0;
    B.upgradeChance = keep.u; B.comboChance = keep.c;
    HD.CONFIG.boons.doors.on = true;   // 0.97.72: back to the door split
    return r;
  });
  check('0.97.22-24: the Common roll and thin-pool fills lift Common to Rare only; Rare -> Epic only by epicUpgradeChance (never a fill); REPLACES with replaceChance; a slot whose swaps are turned down rests',
    e22.roll === '200,0' && e22.fill === 'true,0' && e22.rep === '0,true,true' && e22.log !== false && e22.rest && e22.epicOk, e22);

  // --- card texts (0.97.63, decision 013): every boon / combo / augment has a card text (17l) that fits its card at every rarity
  // (headline <= 2 lines, <= 3 rows, rows fit, the side padding below the last row), its numbers are the game's (the old desc()
  // at that rarity), no "hit" wording, at most 2 decimals; the value tables are the boons' real stats ------------------------------
  const texts = await page.evaluate(() => {
    const bad = [], miss = [], nums = [], hit = [], dec = [];
    const N = t => (String(t).replace(/×\d+(\.\d+)? → ×\d+(\.\d+)?|×\d+(\.\d+)?/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
    const items = [];
    for (const bn of HD.BOONS) for (const r of bn.combo ? [0] : [0, 1, 2]) items.push([bn.id, r, bn.desc(bn.combo ? 1 : HD.CONFIG.boons.rarities[r].mult)]);
    for (const a of AUGMENTS) items.push([a.id, 0, a.desc()]);
    for (const [id, r, desc] of items) {
      if (!CARD_TEXT[id]) { miss.push(id); continue; }
      const f = cardFits(id, r); if (f.length) bad.push(id + '@' + r + ': ' + f.join(', '));
      const plain = cardPlain(id, r);
      if (/\bhits?\b/i.test(plain)) hit.push(id);
      if (/\d\.\d{3}/.test(plain)) dec.push(id);
      // every number of the card is in the game's own text at that rarity, and the other way round (crit multipliers are computed)
      const cn = new Set(N(plain)), dn = new Set(N(desc.replace(/\bhalf a\b/g, '0.5')).filter(n => !(id === 'fracture' || id === 'high_voltage')));
      const extra = [...cn].filter(n => !dn.has(n) && !(n === 1 && /\+1 dash|\+1 HP|1 HP|1 s|1\.5/.test(plain))), lost = [...dn].filter(n => !cn.has(n));
      if (extra.length || lost.length) nums.push(`${id}@${r}: card ${extra.join('/') || '-'} vs game ${lost.join('/') || '-'}`);
    }
    // the value tables are what the stats get
    const T = HD.CONFIG.boons.tiers, R = HD.CONFIG.boons.rarities, st = (id, r) => { const s = baseStats(); HD.BOONS.find(b => b.id === id).apply(s, R[r].mult); return s; };
    const tiers = [0, 1, 2].every(r => st('searing_edge', r).burnOnHit === T.searing[r] && st('blazing_wake', r).wakeDps === T.wake[r] && st('soul_drain', r).soulDrain === T.soulDrain[r]
      && Math.abs(st('ice_ward', r).dmgTakenMult - (1 - T.iceWard[r])) < 1e-9 && Math.abs(st('live_wire', r).critChance - baseStats().critChance - T.liveWire[r]) < 1e-9);
    return { n: items.length, bad, miss, nums, hit, dec, tiers };
  });
  check('card texts (0.97.63): every boon / combo / augment has a card text that fits at every rarity, its numbers are the game\'s, no "hit" wording, value tables applied',
    texts.n > 100 && !texts.miss.length && !texts.bad.length && !texts.nums.length && !texts.hit.length && !texts.dec.length && texts.tiers, texts);

  // --- 0.97.55 (Maciej): sizes on cards in metres (no px); Shockwave names only the held weapon and is never offered to
  // Volley; damage numbers show one decimal at most; the card behind a REPLACES card opens on a click and closes again ----
  const c55 = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.newRun(55); G.state = 'play'; HD.setBot(false);
    const all = [...AUGMENTS.map(a => a.desc()), ...HD.BOONS.map(b => b.desc(1))];
    r.noPx = all.every(t => !/\bpx\b/.test(t)) && all.some(t => /\d m\b/.test(t));
    const sw = AUG_BY_ID.shockwave, save = G.boons;
    G.weapon = 'blade'; const tb = sw.desc(); G.weapon = 'bow'; const tw = sw.desc();
    r.blade = /combo swing/.test(tb) && !/shot/.test(tb); r.bow = /charged shot/.test(tw) && !/swing/.test(tw);
    r.fit = [tb, tw].every(t => richWrap(t, 256, 15).length <= 4);
    G.boons = [{ id: 'heavy_hand', rarity: 0, mult: 1, augs: ['sunder'] }];
    const count = () => { let n = 0; for (let i = 0; i < 200; i++) { const a = rollAugment(); if (a && a.id === 'shockwave') n++; } return n; };
    G.variant = 'volley'; r.volley = count() === 0; G.variant = null; r.plainBow = count() > 0;
    G.weapon = 'blade'; G.boons = save;
    const n0 = G.texts.length; dmgText(0, 0, 7.428571, false); dmgText(0, 0, 12, true);
    r.dmg = G.texts.slice(n0).map(t => t.text).join(',') === '7.4,12';
    // peek: band click -> the owned boon in front; a click on it goes back without picking
    G.boons = [{ id: 'searing_edge', rarity: 1, mult: 1.6, augs: Object.keys(AUG_BY_ID).filter(a => AUG_BY_ID[a].boon === 'searing_edge').slice(0, 1) }];
    G.boonOffer = { cards: [{ id: 'live_wire', rarity: 0, mult: 1 }, { id: 'frostbite', rarity: 1, mult: 1.6, replaces: 'searing_edge' }, { id: 'heavy_hand', rarity: 0, mult: 1 }], onDone: null, t: 5 }; G.state = 'boon';
    HD.renderOnce(); HD.UI.click(640, 151); r.open = G.boonOffer.peek === G.boonOffer.cards[1];
    HD.renderOnce(); HD.UI.click(640, 330); r.back = G.state === 'boon' && G.boonOffer.peek === null && G.boons.length === 1 && G.boons[0].id === 'searing_edge';
    HD.UI.click(640, 151); HD.UI.click(640, 151); r.toggle = G.boonOffer.peek === null;
    HD.renderOnce(); HD.UI.click(310, 151); r.noBandOnPlain = !G.boonOffer.peek && G.state === 'boon';
    G.state = 'play'; G.boonOffer = null;
    return r;
  });
  check('0.97.55: card sizes in metres, Shockwave per weapon (never for Volley), damage numbers ≤ 1 decimal, REPLACES card behind opens and closes without picking',
    Object.values(c55).every(v => v === true), c55);

  // --- foe variants (0.82): crypt foes in later biomes have that biome's name and colours ------
  const vars = await page.evaluate(() => {
    const G = HD.G; HD.Save.reset(); HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    const names = [];
    for (const b of [0, 1, 2]) { G.biome = b; names.push(['husk', 'bonecaller', 'brute', 'elite', 'swarmer', 'hexer'].map(t => foeName(makeEnemy(t, 400, 300))).join('/')); }
    G.biome = 2; const e = makeEnemy('bonecaller', 400, 300); FOE_SKIN = e.skin; FOE_SKIN_TYPE = 'bonecaller';
    const robe = pc('#7148ae'), bone = pc('#fbf3e3'); FOE_SKIN = null;
    G.hurtSrc = hurtSrcOf(e);
    return { names, robe, bone, src: G.hurtSrc };
  });
  check('foe variants: crypt foes renamed and recoloured in Cinderworks and Rootbound, bone kept',
    vars.names[0] === 'Husk/Bonecaller/Brute/Elite Brute/Swarmer/Hexer' && vars.names[1].startsWith('Ash Husk/Ashcaller') && vars.names[2].includes('Thorncaller')
    && vars.robe !== '#7148ae' && vars.bone === '#fbf3e3' && vars.src === 'Thorncaller', vars);

  // --- side-view art (0.83 prototype): every state of player, Husk, Stalker draws without errors -
  const side = await page.evaluate(() => {
    const G = HD.G; let ex = null;
    try {
      HD.Save.reset(); HD.newRun(45); G.state = 'play'; HD.setGod(true); HD.setBot(false);
      enterRoom({ kind: 'combat', reward: 'boon' }); HD.step(200); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; G.enemies.length = 0;
      for (const b of [0, 2]) {
        G.biome = b;
        const hs = ['chase', 'windup', 'lunge', 'recover', 'stagger'], ss = ['prowl', 'reveal', 'pounce', 'exposed', 'stagger'];
        hs.forEach((st, i) => { const e = makeEnemy('husk', 300 + i * 80, 300); G.enemies.push(e); e.state = st; e.t = 0.2; e.face = i * 1.3; e.flash = i === 1 ? 0.05 : 0; });
        ss.forEach((st, i) => { const e = makeEnemy('stalker', 300 + i * 80, 420); G.enemies.push(e); e.state = st; e.t = 0.2; e.dir = e.face = i * 1.3; e.revealT = i % 2; });
        for (const w of ['blade', 'bow', 'staff']) { G.weapon = w; for (let a = 0; a < 7; a++) { G.player.aim = a; HD.renderOnce(); } }
        G.enemies.length = 0;
      }
      // 0.85: big models and bosses, every state at several moments, both facings
      const STATES = {
        bonecaller: ['move', 'aim', 'recover', 'stagger'], swarmer: ['chase', 'crouch', 'pounce', 'recover'], hexer: ['move', 'summon', 'cast', 'stagger'], husk: ['chase', 'windup', 'lunge', 'recover', 'stagger'],
        brute: ['chase', 'windup', 'recover', 'stagger'], elite: ['chase', 'windup', 'recover', 'stagger'], flarecaster: ['move', 'cast', 'recover', 'stagger'],
        warden: ['intro', 'transition', 'idle', 'sweep_w', 'sweep_a', 'stomp_w', 'charge_w', 'charge', 'stun', 'burst_w', 'burst_f', 'slams_w', 'slams_a', 'summon', 'leap_c', 'leap_air', 'recover'],
        kiln: ['intro', 'transition', 'idle', 'recover', 'beams_w', 'beams_a', 'breath_w', 'breath', 'exhaust_w', 'slam_w', 'slam_a', 'overheat_w', 'overheat', 'flood_c', 'rain_w', 'vent_w', 'summon'],
        thorn: ['intro', 'transition', 'idle', 'roots_w', 'roots_a', 'ring_w', 'seeds_w', 'pods_w', 'lash_w', 'lash', 'recover', 'uproot', 'uprooted', 'reroot', 'burst', 'bared'],
        thornroot: ['sprout', 'live'], broodpod: ['grow'], thornpetal: ['live'],   // 0.97.04: her parts
        // 0.90: biome 2-3 foes
        thrall: ['chase', 'windup', 'lunge', 'recover', 'stagger'], stoker: ['run', 'feed', 'stagger'], bulwark: ['advance', 'windup', 'bash', 'recover', 'stagger'],
        sporecap: ['walk', 'swell', 'recover', 'stagger'], lasher: ['idle', 'aim', 'lash', 'retract', 'bite_w', 'bite_r', 'stagger'],
      };
      for (const [type, list] of Object.entries(STATES)) for (const b of (ENEMY_DEFS[type].boss ? [0] : [0, 1, 2])) {
        G.biome = b;
        for (const st of list) for (const tt of [0, 0.05, 0.3, 0.8, 2.5]) for (const last of ['sweep', 'stomp', 'leap', 'slams', 'charge', 'summon', 'burst']) {
          if (st !== 'recover' && last !== 'sweep') continue;
          const e = makeEnemy(type, 640, 360); e.state = st; e.t = tt; e.face = tt * 3; e.lastAtk = last; e.recoverT = 0.9; e.backswing = tt > 0.5; e.phase = 1 + (tt * 10 | 0) % 3;
          e.mound = { x0: 640, y0: 360, x1: 700, y1: 400 }; e.airH = st === 'leap_air' ? 80 : 0; e.flash = tt === 0.05 ? 0.05 : 0;
          if (type === 'thorn' && tt >= 0.8) { e.charge = { t: tt * 2 }; e.lashA = 0.4; } if (type === 'thornroot' && tt >= 0.3) e.reply = { t: tt * 0.6 };   // 0.97.04
          if (tt === 0.3) { e.burn = { t: 1, dps: 5, left: 2 }; e.slow = { t: 1, amt: 0.3, left: 2 }; e.hp = e.maxHp / 2; }   // status dressing + hp bar on the side body
          G.enemies.push(e); HD.renderOnce(); G.enemies.length = 0;
        }
      }
    } catch (e) { ex = String(e && e.stack || e); }
    G.weapon = 'blade';
    return { ex };
  });
  check('side-view art: player (blade, bow), every foe and the 3 bosses render in every state, with statuses and biome variants', !side.ex, side);

  // --- Ember economy: shrine banks, bosses multiply what you carry, falling keeps half ----------
  const econ = await page.evaluate(() => {
    const G = HD.G, R = HD.CONFIG.run; HD.Save.reset(); HD.newRun(51); G.state = 'play'; HD.setGod(false); HD.setBot(false);
    G.runEmbers = 100; applyBossEmberBonus(); const boss = G.runEmbers;
    G.combatCleared = 6; enterRoom({ kind: 'interlude' }); G.pickups.length = 0;
    const p = G.player, sh = G.shrine; p.x = sh.x; p.y = sh.y; const bank0 = HD.Save.data.embers;
    HD.step(Math.ceil(R.shrineHold * 60) + 5);
    const shrine = HD.Save.data.embers - bank0, after = G.runEmbers;
    RunLog.shrine(7); const shrines = (RunLog.cur.shrines || []).map(x => x.embers).join(',');
    G.runEmbers = 81; const bank1 = HD.Save.data.embers; p.hp = 1; p.hurtT = 0; p.invulnT = 0; G.hurtSrc = 'Test'; hurtPlayer(50, p.x + 5, p.y);
    const death = HD.Save.data.embers - bank1;
    return { boss, shrine, after, death, used: sh.used, shrines };
  });
  check('economy: boss ×1.35 on carried, shrine banks all, death keeps half',
    econ.boss === 135 && econ.shrine === 135 && econ.after === 0 && econ.used && econ.death === 40 && econ.shrines === '135,7', econ);

  // --- run log: rooms, doors, picks, damage by source, death cause, export ------------------
  const runlog = await page.evaluate(() => {
    const G = HD.G; localStorage.removeItem(RunLog.key); RunLog.n = -1; RunLog.cur = null;
    HD.Save.reset(); HD.setWeapon('blade'); HD.newRun(21); G.state = 'play'; HD.setGod(false); HD.setBot(true, 0.25);
    for (let i = 0; i < 60 * 240 && G.combatCleared < 2 && G.state !== 'dead'; i++) { HD.step(1); if (G.player.hp < 30) G.player.hp = 100; }
    const p = G.player; p.hurtT = 0; p.invulnT = 0; G.hurtSrc = 'Husk'; hurtPlayer(3, p.x + 10, p.y);
    HD.setBot(false); HD.abandonRun();
    HD.newRun(22); G.state = 'play'; HD.setGod(false); HD.step(5);
    const q = G.player; q.hp = 1; q.hurtT = 0; q.invulnT = 0;
    G.hazards.push({ src: 'Test Hazard', x: q.x, y: q.y, r: 40, t: 0, delay: 0.02, dmg: 50, done: false }); HD.step(10);
    const runs = RunLog.load(), a = runs[0], b = runs[1];
    if (!a || !b) return { n: runs.length };
    const r0 = a.rooms[0];
    return { n: runs.length, aRes: a.result, rooms: a.rooms.length, picks: a.picks.length, offered: a.picks[0] && a.picks[0].offered.length,
      doors: !!(r0.doors && r0.doors.length && r0.took >= 0), clearT: r0.clearT > 0, husk: !!(a.rooms[a.rooms.length - 1].hits.Husk),
      hitsSum: a.rooms.every(r => Object.values(r.hits).reduce((t, h) => t + h[1], 0) === r.dmg), bRes: b.result, killedBy: b.killedBy, count: RunLog.count(),
      v2: a.log === 2 && a.rooms.some(r => r.dealt && r.dealt.attack > 0) && a.rooms.some(r => r.killsBy && Object.keys(r.killsBy).length) && a.rooms.some(r => r.hpMin !== undefined) };
  });
  check('run log: abandon + death logged with rooms, doors, picks, hits, killer; log 2 fields (dealt, killsBy, hpMin)',
    runlog.n === 2 && runlog.aRes === 'abandon' && runlog.rooms >= 2 && runlog.picks >= 1 && runlog.offered === 3 && runlog.doors && runlog.clearT &&
    runlog.husk && runlog.hitsSum && runlog.bRes === 'death' && runlog.killedBy === 'Test Hazard' && runlog.count === 2 && runlog.v2, runlog);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }).catch(() => null), page.evaluate(() => RunLog.export())]);
  let exported = null;
  if (dl) { const fp = await dl.path(); try { const j = JSON.parse(fs.readFileSync(fp, 'utf8')); exported = { name: dl.suggestedFilename(), runs: j.runs.length }; } catch (e) { exported = { err: String(e) }; } }
  check('run log: export downloads JSON with all runs', !!exported && exported.runs === 2 && /^hollowdeep-log-\d{8}-\d{4}\.json$/.test(exported.name), exported);

  // --- run log: frame times per room (0.97.17) --------------------------------------------------
  // (a) the summary math on synthetic frames; (b) real rAF frames while playing reach the room record, manual mode adds none
  const perfMath = await page.evaluate(() => {
    const G = HD.G; HD.setManual(true); RunLog.cur = null;
    HD.newRun(41); G.state = 'play';
    RunLog.perfReset();
    for (let i = 0; i < 100; i++) RunLog.perfFrame(16.7, 2);
    for (let i = 0; i < 5; i++) RunLog.perfFrame(60, 3);
    RunLog.perfFrame(5000, 1);   // a gap (tab switch): counted apart
    const s = RunLog.perfSummary();
    const sl = s.sl || [];   // 0.97.21: each long frame on its own, capped
    RunLog.perfReset(); for (let i = 0; i < 30; i++) RunLog.perfFrame(80, 1);
    const capped = (RunLog.perfSummary().sl || []).length;
    // 0.97.24: frames above logMs (20) are logged too, not only stalls, with the tick's share
    RunLog.perfReset(); for (let i = 0; i < 20; i++) RunLog.perfFrame(4.2, 1, 0.5); RunLog.perfFrame(22, 21, 19); RunLog.perfFrame(19, 2, 1);
    const s24 = RunLog.perfSummary(), l24 = s24.sl || [];
    const logged = l24.length === 1 && l24[0].ms === 22 && l24[0].tk === 19 && s24.stall === 0;
    return { logged, n: s.n, p50: s.p50, p99: s.p99, max: s.max, slow: s.slow, stall: s.stall, gap: s.gap, low: s.low, fps: s.fps, cpu: s.cpu, cpuMax: s.cpuMax,
      sl: sl.length, slOk: sl.every(x => x.ms === 60 && x.cpu === 3 && x.t >= 0 && 'fx' in x && 'sh' in x && 'n' in x), capped, cap: HD.CONFIG.perf.stallLog };
  });
  check('run log perf: percentiles, slow / stall counts, gaps kept out of the stats; frames > 20 ms logged one by one with the tick share (0.97.24)',
    perfMath.n === 105 && perfMath.p50 === 17 && perfMath.p99 === 60 && perfMath.max === 60 && perfMath.slow === 5 && perfMath.stall === 5 &&
    perfMath.gap === 1 && perfMath.low > 0 && Math.abs(perfMath.fps - 105000 / (1670 + 300)) < 0.2 && perfMath.cpu === 2 &&
    perfMath.cpuMax === 3 && perfMath.sl === 5 && perfMath.slOk && perfMath.capped === perfMath.cap && perfMath.logged, perfMath);
  await page.evaluate(() => { const G = HD.G; localStorage.removeItem(RunLog.key); RunLog.n = -1; RunLog.cur = null;
    HD.Save.reset(); HD.newRun(42); G.state = 'play'; HD.setGod(true); HD.setBot(true, 0.25); HD.setManual(false); });
  await page.waitForTimeout(1500);
  const perfLive = await page.evaluate(async () => {
    const G = HD.G; HD.setManual(true);
    const n0 = RunLog.pf ? RunLog.pf.n : -1;
    await new Promise(r => setTimeout(r, 300));
    const still = RunLog.pf ? RunLog.pf.n === n0 : false;   // manual mode: no frames counted
    HD.setBot(false); HD.setGod(false); HD.abandonRun();
    const run = RunLog.load()[0], rooms = run ? run.rooms.filter(r => r.perf && r.perf.n) : [];
    const f = rooms[0] && rooms[0].perf;
    return { n0, still, rooms: rooms.length, env: !!(run && run.env && typeof run.env.ua === 'string' && run.env.cw > 0 && 'gpu' in run.env),
      ok: !!f && f.n >= 10 && f.fps > 0 && f.p50 > 0 && f.p50 <= f.p95 && f.p95 <= f.p99 && f.p99 <= f.max + 0.5 && f.cpu > 0 && f.ent >= 0, f };
  });
  check('run log perf: real frames while playing logged per room with env (browser / GPU / canvas); manual mode counts none',
    perfLive.n0 > 30 && perfLive.still && perfLive.rooms >= 1 && perfLive.env && perfLive.ok, perfLive);

  // --- tips for new players (0.97.19): once each, kept in the settings, off switch, never for the bot -------------
  const tips = await page.evaluate(() => {
    const G = HD.G, st = () => HD.Save.data.settings, r = {};
    HD.setManual(true); HD.setBot(false); HD.Save.reset(); st().seen = {}; st().tips = true; HD.Save.write();
    const clearRoom = () => { for (let i = 0; i < 3000 && G.room.phase !== 'reward' && G.room.phase !== 'open'; i++) { killAll(); G.spawns.length = 0; G.wave = G.waveCount; HD.step(1); }
      for (let i = 0; i < 600 && G.state === 'play' && G.room.phase === 'reward'; i++) { for (const k of G.pickups) { k.x = G.player.x; k.y = G.player.y; } HD.step(1); }
      if (G.state === 'boon') { HD.pickBoon(0); } HD.step(5); };
    HD.newRun(51); G.state = 'play'; HD.setGod(true); clearRoom();
    r.doors = G.tip && G.tip.id === 'doors' && G.room.phase === 'open' && G.doors.length > 1 && !!st().seen.doors;
    const kinds = new Set(G.doors.map(d => d.kind === 'combat' ? d.reward : d.kind));   // 0.97.20: one line per reward behind these doors
    r.linesMatch = TIPS.doors.lines().length === 1 + kinds.size;
    G.player.x = 640; G.player.y = HD.CONFIG.ui.tipTopY + 40; G.banner = null; G.toasts.length = 0; G.tip.t = 1; delete G.tip.y; HD.renderOnce();
    r.awayFromPlayer = G.tip.y > 400;   // the player stands where the top panel would be: it opens near the bottom instead
    G.player.y = 600; delete G.tip.y; HD.renderOnce(); r.topWhenFree = G.tip.y === HD.CONFIG.ui.tipTopY;
    enterRoom(G.doors[0]); r.clearedOnLeave = G.tip === null;
    clearRoom(); r.once = G.tip === null;   // the second door choice: no tip
    G.runEmbers = 40; enterRoom({ kind: 'interlude' }); r.shrine = !!(G.tip && G.tip.id === 'shrine' && G.tip.t < 0);
    // swap confirm: first REPLACES pick asks, another card is ignored, the same card swaps; the second swap picks at once
    const augsOf = id => Object.keys(AUG_BY_ID).filter(a => AUG_BY_ID[a].boon === id);
    const offer = () => { G.boonOffer = { cards: [{ id: 'live_wire', rarity: 0, mult: 1 }, { id: 'frostbite', rarity: 1, mult: 1.6, replaces: 'searing_edge', carry: augsOf('frostbite').slice(0, 1) }], onDone: null, t: 5 }; G.state = 'boon'; };
    G.boons = [{ id: 'searing_edge', rarity: 1, mult: 1.6, augs: augsOf('searing_edge').slice(0, 1) }]; offer();
    choosePick(1); r.asks = G.boonOffer && G.boonOffer.confirm === 1 && G.boons[0].id === 'searing_edge';
    HD.renderOnce(); r.modal = HD.UI.buttons.length === 2;   // only Back / Swap react
    choosePick(0); r.ignored = G.boonOffer && G.boonOffer.confirm === 1 && !G.boons.some(b => b.id === 'live_wire');
    choosePick(1); r.swapped = G.boons.some(b => b.id === 'frostbite') && !G.boons.some(b => b.id === 'searing_edge');
    G.boons = [{ id: 'searing_edge', rarity: 1, mult: 1.6 }]; offer(); choosePick(1); r.second = G.boons.some(b => b.id === 'frostbite');
    // the '?' on a card swallows its click
    G.boons = [{ id: 'searing_edge', rarity: 1, mult: 1.6 }, { id: 'live_wire', rarity: 0, mult: 1 }];
    G.boonOffer = { cards: [{ id: 'live_wire', rarity: 0, mult: 1, aug: augsOf('live_wire')[0] }, { id: 'frostbite', rarity: 1, mult: 1.6, replaces: 'searing_edge' }], onDone: null, t: 5 }; G.state = 'boon';
    HD.renderOnce(); const qs = HD.UI.buttons.filter(b => b.w === 22);
    r.helpIcons = qs.length; qs.forEach(b => HD.UI.click(b.x + 11, b.y + 11)); r.helpNoPick = G.state === 'boon' && G.boons.length === 2;
    G.state = 'play'; G.boonOffer = null;
    // settings: reset keeps the seen list, unknown ids are dropped, the switch turns them off, the bot never sees one
    HD.Save.reset(); r.keptOnReset = !!st().seen.doors;
    st().seen.bogus = true; HD.Save.write(); HD.Save.load(); r.sanitized = !st().seen.bogus && !!st().seen.doors;
    st().seen = {}; st().tips = false; HD.newRun(52); G.state = 'play'; clearRoom(); r.off = G.tip === null;
    st().tips = true; st().seen = {}; HD.setBot(true); HD.newRun(53); G.state = 'play'; clearRoom(); r.bot = G.tip === null && !st().seen.doors;
    HD.setBot(false); HD.setGod(false); st().seen = {}; HD.Save.write();
    return r;
  });
  check('tips (0.97.19-20): doors once (lines from the doors present, opens away from the player), gone on leaving, shrine at the Threshold, swap asks once (modal, other cards ignored), "?" never picks, kept on reset, sanitized, off switch, never for the bot',
    Object.values(tips).every(v => v === true || v === 2), tips);

  // --- the Pact (0.97.23, build D): storage, unlock, rank 0 = plain game, every modifier, affixes, records, UI ---
  const pact = await page.evaluate(() => {
    const G = HD.G, C = HD.CONFIG.pact, r = {};
    const fresh = () => { HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; };
    const run = (ranks, seed = 41, w = 'blade') => { fresh(); HD.Save.data.stats.wins = 1; for (const k in ranks) HD.setPactRank(k, ranks[k]); HD.setWeapon(w); HD.newRun(seed); G.state = 'play'; HD.setBot(false); HD.setGod(false); };
    // storage: own key, sanitized, untouched by a save written by an older build (it keeps only the fields it knows)
    fresh(); HD.Save.data.stats.wins = 1; HD.setPactRank('horde', 2); HD.setPactRank('lords', 9); HD.Pact.data.best.bow = { lv: 3, time: 900, ranks: { horde: 2 }, v: 'x', date: '' }; HD.Pact.write();
    localStorage.setItem(HD.CONFIG.meta.saveKey, JSON.stringify({ version: HD.CONFIG.meta.saveVersion, embers: 5, upgrades: {}, weapon: 'blade', stats: { runs: 1, wins: 1, bestDepth: 0, totalEmbers: 0 } }));
    HD.Save.load(); HD.Pact.load();
    r.storage = HD.Pact.data.ranks.horde === 2 && HD.Pact.data.ranks.lords === HD.PACT.find(m => m.id === 'lords').max && HD.Pact.data.best.bow.lv === 3 && HD.pactLevel() === 2 + 2 * HD.PACT.find(m => m.id === 'lords').max;   // 0.97.32: Lords max 3
    localStorage.setItem(C.key, '{"ranks":{"horde":7,"bogus":2},"best":{"blade":{"lv":-1,"time":5},"axe":{"lv":1,"time":5}},"wins":"x"}'); HD.Pact.load();
    r.sanitized = HD.Pact.data.ranks.horde === 3 && !HD.Pact.data.ranks.bogus && !HD.Pact.data.best.blade && !HD.Pact.data.best.axe && HD.Pact.data.wins === 0;
    localStorage.setItem(C.key, '{garbage'); HD.Pact.load(); r.garbage = HD.pactLevel() === 0;
    // first start: wins already in the run log become Pact 0 records (best time per weapon)
    localStorage.removeItem(C.key); const L = HD.RunLog, keep = localStorage.getItem(L.key);
    localStorage.setItem(L.key, JSON.stringify([{ result: 'win', weapon: 'bow', time: 1200 }, { result: 'win', weapon: 'bow', time: 1100 }, { result: 'death', weapon: 'staff', time: 300 }, { result: 'win', weapon: 'blade', time: 999, bot: true }]));
    HD.Pact.load(); r.seeded = HD.Pact.data.best.bow && HD.Pact.data.best.bow.time === 1100 && HD.Pact.data.best.bow.lv === 0 && !HD.Pact.data.best.staff && !HD.Pact.data.best.blade;
    if (keep === null) localStorage.removeItem(L.key); else localStorage.setItem(L.key, keep);
    // locked until the first victory: ranks chosen before do nothing
    fresh(); HD.setPactRank('hardHits', 3); HD.newRun(5); r.locked = !HD.pactUnlocked() && G.pactLevel === 0 && Object.keys(G.pact).length === 0;
    // rank 0: no RNG draw from the affix plan, multipliers exactly 1
    run({}); G.rng = new RNG(77); const plan = affixPlan(['elite', 'husk'], true), a0 = G.rng.next(); G.rng = new RNG(77);
    r.rank0 = plan === null && a0 === G.rng.next() && pactDmgMult() === 1 && pactHealMult() === 1 && pactEmbers(123) === 123 && pactBudget(17.3) === 17.3 && bossPhaseAt(HD.CONFIG.boss) === HD.CONFIG.boss.phaseThresholds;
    // Hard Hits / Drought (a max HP gain is not a heal)
    const hit = ranks => { run(ranks); const p = G.player; p.hurtT = 0; p.invulnT = 0; const h = p.hp; hurtPlayer(20, p.x + 5, p.y); return h - p.hp; };
    r.hardHits = [hit({}), hit({ hardHits: 1 }), hit({ hardHits: 3 })].join('/') === '20/22/27';
    const heal = ranks => { run(ranks); const p = G.player; p.hp = 10; healPlayer(40); const a = p.hp - 10; p.hp = 10; healPlayer(25, false, true); return a + '+' + (p.hp - 10); };
    r.drought = heal({}) === '40+25' && heal({ drought: 2 }) === '20+25';
    // Relentless: a Husk's recovery (wind-up unchanged)
    const rec = ranks => { run(ranks); G.enemies.length = 0; G.spawns.length = 0; G.wave = G.waveCount = 9; const e = makeEnemy('husk', 300, 200); G.enemies.push(e); e.state = 'recover'; e.t = 0; let n = 0; while (e.state === 'recover' && n < 200) { HD.step(1); n++; } return n; };
    const rq0 = rec({}), rq3 = rec({ relentless: 3 });
    r.relentless = rq3 < rq0 * 0.6 && rq3 > rq0 * 0.4;
    // Horde: bigger waves, rank 3 lets the next wave in sooner
    run({}); const b0 = G.budget; run({ horde: 2 }); const b2 = G.budget; run({ horde: 3 });
    r.horde = Math.abs(b2 / b0 - (1 + C.horde.budget[1])) < 1e-9 && pactOverlap(2) === 4;
    // Scarce Gifts: no rerolls, flat rarity, fewer boon doors, no Threshold boon at rank 3
    run({ scarce: 1 }); G.combatCleared = 20; const rw1 = rarityWeights(); G.combatCleared = 0; const rw0 = rarityWeights();
    const doors = n => { let b = 0, t = 0; for (let i = 0; i < 400; i++) { G.room.kind = 'combat'; G.chamber = 2; G.biomeCleared = 2; for (const d of makeDoors()) { t++; if (d.reward === 'boon') b++; } } return b / t; };
    const d1 = doors(); run({ scarce: 2 }); const d2 = doors();
    run({ scarce: 3 }); G.combatCleared = 6; enterRoom({ kind: 'interlude' }); const noGift = !G.pickups.some(k => k.kind === 'boon') && G.room.phase === 'open';
    run({ scarce: 2 }); G.combatCleared = 6; enterRoom({ kind: 'interlude' }); const gift = G.pickups.some(k => k.kind === 'boon');
    r.scarce = G.rerolls === 0 && rw1[1][1] === rw0[1][1] && rw1[2][1] === rw0[2][1] && d2 < d1 * 0.85 && noGift && gift;
    // Deadline: chamber time only, then 2 HP per second; the boss room stops it
    run({ deadline: 1 }); HD.setGod(false); G.player.hp = 100; G.deadline = { biome: 0, t: C.deadline.limit[0] - 0.5, limit: C.deadline.limit[0], drain: 0, out: false };
    HD.step(30); const before = G.player.hp; HD.step(60); const lost = before - G.player.hp;
    enterRoom({ kind: 'boss' }); const hb = G.player.hp; HD.step(120);
    r.deadline = G.deadline.out && lost === C.deadline.drain && G.player.hp === hb && deadlineLeft() < 0;
    // Wrathful Lords: earlier phases (boss bar ticks follow) and faster boss recovery
    run({ lords: 2 }); HD.setGod(true); enterRoom({ kind: 'boss' }); HD.step(130); const wd = G.enemies.find(e => e.def.boss);
    wd.hp = wd.maxHp * 0.74; onBossDamaged(wd); const ph2 = wd.phase === 2;
    HD.step(120); wd.state = 'recover'; wd.t = 0; wd.recoverT = 1.2; let rn = 0; while (wd.state === 'recover' && rn < 200) { HD.step(1); rn++; }
    r.lords = ph2 && rn < 60 && rn > 40;
    // Embers: x(1 + emberPerPoint x level) at the shrine and at the end (0.97.42: 0.05)
    run({ hardHits: 3, relentless: 2 }); G.runEmbers = 100; G.combatCleared = 6; enterRoom({ kind: 'interlude' }); const bank0 = HD.Save.data.embers; bankAtShrine();
    r.embers = HD.Save.data.embers - bank0 === Math.round(100 * pactEmberMultOf(G.pactLevel)) && G.embersPact === Math.round(100 * pactEmberMultOf(G.pactLevel)) - 100 && G.pactLevel === 5 && pactEmberMultOf(5) === 1 + 5 * HD.CONFIG.pact.emberPerPoint && pactMultText(5) === '1.25';   // 0.97.42: from CONFIG (0.05 per level)
    // records: a victory at a higher level (or faster at the same level) replaces the weapon's record; the bot never sets one
    run({ horde: 1 }, 43, 'bow'); G.runTime = 1000; bankRun(true); const r1 = HD.Pact.data.best.bow && HD.Pact.data.best.bow.lv === 1 && G.pactRecord;
    HD.Save.data.stats.wins = 1; HD.setPactRank('horde', 1); HD.setWeapon('bow'); HD.newRun(44); G.state = 'play'; G.runTime = 1200; bankRun(true); const slower = HD.Pact.data.best.bow.time === 1000 && !G.pactRecord;
    HD.setPactRank('horde', 2); HD.newRun(45); G.state = 'play'; G.runTime = 1500; bankRun(true); const higher = HD.Pact.data.best.bow.lv === 2 && G.pactRecord && HD.Pact.data.wins === 3;
    HD.setPactRank('horde', 3); HD.newRun(46); G.state = 'play'; HD.setBot(true); bankRun(true); const bot = HD.Pact.data.best.bow.lv === 2; HD.setBot(false);
    r.records = r1 && slower && higher && bot;
    // affixes: plan by rank, Warded absorbs (a heavy hit breaks it, it returns), Volatile blasts, Mortar lobs, Swift runs
    run({ anointed: 1 }); const p1 = affixPlan(['elite', 'husk', 'swarmer'], true);
    run({ anointed: 3 }); const p3 = affixPlan(['elite', 'husk', 'bonecaller', 'swarmer'], true);
    const plans = p1[0].length === 1 && !p1[1] && !p1[2] && p3[0].length === 2 && !!p3[1] && !!p3[2] && !p3[3] && championAffixes().length === 1 && !p3[2].includes('mortar');
    G.enemies.length = 0; G.spawns.length = 0; G.wave = G.waveCount = 9; G.stats.critChance = 0;
    const mk = (t, a) => { const e = makeEnemy(t, 300, 250); applyAffixes(e, a); G.enemies.push(e); return e; };
    const w = mk('brute', ['warded']); const hp0 = w.hp; hitEnemy(w, 10, { kind: 'attack', kx: 1, ky: 0, kb: 0 }); const soaked = w.hp === hp0 && w.ward === w.wardMax - 10;
    hitEnemy(w, 10, { kind: 'attack', kx: 1, ky: 0, kb: 0, heavy: true }); const broke = w.ward === 0 && w.hp === hp0 - 10;
    HD.step(Math.ceil((C.affix.warded.regenDelay + C.affix.warded.regenTime) * 60) + 5); const back = w.ward === w.wardMax;
    const v = mk('husk', ['volatile']); const hz = G.hazards.length; killEnemy(v, 0); const blast = G.hazards.length === hz + 1 && G.hazards[G.hazards.length - 1].src.endsWith('volatile blast');
    const m = mk('brute', ['mortar']); m.x = 200; m.mortarT = 0.05; G.lastShotSlot = -1e9; let lob = null;
    for (let i = 0; i < 60 && !lob; i++) { HD.step(1); lob = G.hazards.find(h => h.look === 'mortar'); }
    const sw = mk('husk', ['swift']), plain = mk('husk', []);
    r.affixes = plans && soaked && broke && back && blast && !!lob && lob.src.endsWith('mortar') && sw.swiftMult === C.affix.swift.move && !plain.affixes;
    // the run log notes the Pact
    run({ drought: 1 }); r.log = HD.RunLog.cur && HD.RunLog.cur.pact.lv === 1 && HD.RunLog.cur.pact.ranks.drought === 1;
    // UI: the hub box opens the Pact screen; pips set ranks; everything on the floor
    fresh(); HD.Save.data.stats.wins = 1; HD.goHub(); HD.renderOnce();
    const F = HD.CONFIG.arena.floor, onFloor = b => b.x >= F.x0 && b.y >= F.y0 && b.x + b.w <= F.x1 && b.y + b.h <= F.y1;
    const box = HD.UI.buttons.find(b => b.x === 860 && b.y === 462); if (box) box.onClick(); HD.renderOnce();
    const btns = HD.UI.buttons.slice(), pip = btns.find(b => b.w === 32); if (pip) pip.onClick();
    r.ui = !!box && G.pactOpen && btns.every(onFloor) && btns.length === 3 + PACT.reduce((s, m) => s + m.max, 0) && HD.pactLevel() === 1;   // 0.97.34: + Goals
    HD.clearPact(); G.pactOpen = false; HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('pact (0.97.23): own storage (an older save write keeps it), sanitized, seeded from the log, locked until a win, rank 0 = plain (no RNG), Hard Hits, Drought (not max HP), Relentless, Horde, Scarce Gifts, Deadline, Wrathful Lords, Embers x level, records per weapon, affixes, log, hub UI',
    Object.values(pact).every(v => v === true), pact);

  // Pact 0 replays a seed exactly like the last build before the Pact (needs the archived build; skipped without it).
  // A later build that changes the plain game ON PURPOSE (balance, offers) moves PACT0_BASE to its own archive.
  const PACT0_BASE = '0.97.72';   // 0.97.94 (HD-098: the Cinderworks' own rooms) changes the plain game on purpose, but only from biome 2, which this replay never reaches: the base stays and proves the crypt is untouched; 0.97.73 (HD-051: only a full Bow draw is a charged shot) changes no bot run (the bot always draws fully), so the base stays at 0.97.72; 0.97.72 (HD-026: two kinds of boon doors; with CONFIG.boons.doors.on false the build still replays 0.97.63, checked below); 0.97.63 (decision 013: round values per rarity, Ice Ward / Live Wire at Common); 0.97.24 changed the offer rules (Maciej); 0.97.48 (decision 007), 0.97.52 (decision 010) and 0.97.54 (decision 011) the Blade / boss triggers, so the plain game moved on
  const arch = path.resolve(__dirname, '..', 'dist', 'versions', `hollowdeep-v${PACT0_BASE}.html`);
  if (fs.existsSync(arch)) {
    const traceOf = async (file, unlock, doorsOff) => {
      const pg = await ctx.newPage(); await pg.goto('file://' + file + '?seed=5'); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(200);
      const t = await pg.evaluate(([unlock, doorsOff]) => {
        const G = HD.G, C = HD.CONFIG; HD.setManual(true); let h = ''; if (doorsOff) C.boons.doors.on = false;
        for (const [k, f] of [['roomGoals', 'on'], ['crypt', 'own'], ['roots', 'own'], ['risk', 'on']]) if (C[k]) C[k][f] = false;   // the rooms-goals experiment: switched off it is the old game to the bit
        for (const [w, seed] of [['blade', 11], ['bow', 12], ['staff', 13]]) {
          HD.Save.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; if (unlock) HD.Save.data.stats.wins = 2;
          HD.setWeapon(w); HD.newRun(seed); G.state = 'play'; HD.setGod(w !== 'bow'); HD.setBot(true);
          for (let i = 0; i < 9000; i += 300) { HD.step(300); if (G.state === 'boon') HD.pickBoon(0); const p = G.player; h += [G.state, G.combatCleared, G.kills, p.x.toFixed(2), p.y.toFixed(2), p.hp.toFixed(2), G.enemies.reduce((s, e) => s + e.x + e.hp, 0).toFixed(2)].join(',') + ';'; if (G.state === 'dead') break; }
        }
        return h;
      }, [unlock, doorsOff]);
      await pg.close(); return t;
    };
    const t0 = await traceOf(arch, false), t1 = await traceOf(path.resolve(__dirname, '..', 'dist', 'hollowdeep.html'), true);
    check(`pact 0: the same seeds and bot play exactly as in ${PACT0_BASE} (3 weapons, 150 s each)`, t0 === t1 && t0.length > 100, { len: t0.length });
    const old = path.resolve(__dirname, '..', 'dist', 'versions', 'hollowdeep-v0.97.63.html');   // 0.97.72: the door split switched off is the old game to the bit
    if (fs.existsSync(old)) {
      const o0 = await traceOf(old, false), o1 = await traceOf(path.resolve(__dirname, '..', 'dist', 'hollowdeep.html'), true, true);
      check('pact 0, boon doors off (CONFIG.boons.doors.on false): the same seeds and bot play exactly as in 0.97.63', o0 === o1 && o0.length > 100, { len: o0.length });
    }
  } else console.log(`SKIP  pact 0 replay against ${PACT0_BASE} (${arch} not here)`);

  // --- 0.97.27: frost / burn / dying tint exact again (offscreen pass, the 0.97.25 outline fill showed pixel steps); the outline scan still sees a see-through body ---
  const tint = await page.evaluate(() => {
    const G = HD.G; HD.setManual(true); HD.Save.reset(); HD.newRun(3); G.state = 'play'; HD.setGod(true); HD.setBot(false); HD.step(5);
    G.enemies.length = 0; G.spawns.length = 0; G.wave = G.waveCount = 9;
    ['husk', 'brute', 'oathknight', 'king'].forEach((t, i) => { const e = makeEnemy(t, 250 + i * 220, 360); e.age = 1; G.enemies.push(e); e.slow = { amt: 0.4, t: 99 }; });
    const real = drawTinted; let n = 0; drawTinted = function () { n++; return real.apply(this, arguments); };
    HD.renderOnce(); const slowCalls = n;
    drawTinted = real;
    const k = G.enemies[3]; G.player.x = k.x; G.player.y = k.y - 30; k._sil = null;   // the player behind the King: the body turns see-through, the scan must not
    const sil = bodySilhouette(k);
    return { slowCalls, cols: sil.cols.length, noOutlineFill: typeof drawTintSil === 'undefined' };
  });
  // 0.97.28: tint modes (#83): 'cached' redraws a foe's tint at most tintHz times a second, 'half' paints at half resolution; the cache empties when foes are gone
  const tm = await page.evaluate(() => {
    const G = HD.G, out = {}, realP = paintTint; let n = 0, sc = [];
    paintTint = function () { n++; sc.push(arguments[6]); return realP.apply(this, arguments); };
    for (const m of ['exact', 'cached', 'half', 'cachedHalf']) {
      HD.CONFIG.perf.tintMode = m; n = 0; sc = [];
      for (let i = 0; i < 8; i++) { AT += 1 / 240; HD.renderOnce(); }
      out[m] = { paints: n, sc: Math.max(...sc) };
    }
    HD.CONFIG.perf.tintMode = 'cached'; G.enemies.length = 0; AT += 2; HD.renderOnce(); AT += 1; HD.renderOnce();
    out.left = tintCache.size;
    HD.CONFIG.perf.tintMode = 'exact'; paintTint = realP;
    return out;
  });
  check('tint modes (0.97.28): exact paints every frame, cached at most 60 per second per foe (8 frames at 240 Hz: <= 3 each), half at half scale; the cache empties when foes are gone',
    tm.exact.paints === 32 && tm.cached.paints <= 12 && tm.cached.paints >= 4 && tm.half.paints === 32 && Math.abs(tm.half.sc - tm.exact.sc / 2) < 1e-9 && tm.cachedHalf.paints <= 12 && tm.left === 0, tm);
  check('tint (0.97.27): slowed foes tinted exactly (one offscreen pass each, as in 0.97.24), no outline fill; the outline scan sees a body the player stands behind',
    tint.slowCalls === 4 && tint.cols > 30 && tint.noOutlineFill, tint);

  // --- 0.97.24: frame cap = a whole divisor of the measured screen refresh; the setting is sanitized -------
  const cap = await page.evaluate(() => {
    const iv = HD.rafIv, keep = iv.slice(), G = HD.G, r = {};
    const at = (ms, c) => { iv.length = 0; for (let i = 0; i < 60; i++) iv.push(ms); HD.Save.data.settings.fpsCap = c; HD.resetHz(); return HD.capDivisor(); };
    r.d240 = [at(1000 / 240, 120), at(1000 / 240, 60), at(1000 / 240, 0)].join(',');
    iv.length = 0; keep.forEach(x => iv.push(x)); HD.resetHz();
    HD.Save.data.settings.fpsCap = 0;
    localStorage.setItem(HD.CONFIG.meta.saveKey, JSON.stringify({ version: HD.CONFIG.meta.saveVersion, embers: 0, upgrades: {}, weapon: 'blade', settings: { fpsCap: 77 } })); HD.Save.load(); r.bad = HD.Save.data.settings.fpsCap;
    localStorage.setItem(HD.CONFIG.meta.saveKey, JSON.stringify({ version: HD.CONFIG.meta.saveVersion, embers: 0, upgrades: {}, weapon: 'blade', settings: { fpsCap: 120 } })); HD.Save.load(); r.good = HD.Save.data.settings.fpsCap;
    HD.Save.reset(); HD.quitToTitle(); G.settingsOpen = true; HD.renderOnce();
    const F = HD.CONFIG.arena.floor; r.btns = HD.UI.buttons.length; r.onFloor = HD.UI.buttons.every(b => b.x >= F.x0 && b.y >= F.y0 && b.x + b.w <= F.x1 && b.y + b.h <= F.y1);
    const b120 = HD.UI.buttons.find(b => b.w === 64 && b.h === 28 && b.x === 702); if (b120) b120.onClick(); r.click = HD.Save.data.settings.fpsCap;
    HD.Save.data.settings.fpsCap = 0; G.settingsOpen = false;
    return r;
  });
  check('frame cap (0.97.24): a divisor of the screen refresh (240 Hz: 120 -> every 2nd, 60 -> every 4th), setting sanitized, Settings row on the floor',
    cap.d240 === '2,4,1' && cap.bad === 0 && cap.good === 120 && cap.onFloor && cap.click === 120, cap);

  // --- 0.97.64 (decision 014): classes, the class panel, variant unlocks (Pact gate + Embers), per-variant progress, the ?unlock=all switch ---
  const classes = await page.evaluate(() => {
    const G = HD.G, C = HD.CONFIG, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1;
    r.ids = CLASS_IDS().join() === 'melee,ranged,magic' && classWeapon('melee') === 'blade' && weaponClass('staff') === 'magic' && className('ranged') === C.classes.names.ranged;
    r.trialOff = TRIAL_ON === false;
    // free variant (Volley): the Pact 2 win alone opens it, as before
    r.volleyLocked = !variantOpen('volley'); HD.Pact.data.best.bow = { lv: 2, time: 900, ranks: {}, v: 't', date: '' }; r.volleyFree = variantOpen('volley') && variantGate('volley').price === 0;
    // a priced variant: eligible after the class win, then bought once with Embers (Bastion stands in, with the free list emptied)
    const hid = C.variants.hidden, free = C.variants.free; C.variants.hidden = []; C.variants.free = [];
    r.notEligible = !variantEligible('bastion') && !buyVariant('bastion');
    HD.Pact.data.bestV.bastion = { lv: 2, time: 900, ranks: {}, v: 't', date: '' };   // a win with any variant of the class counts
    HD.Save.data.embers = C.variants.unlock[2].price - 1;
    r.eligibleNotOpen = variantEligible('bastion') && !variantOpen('bastion') && !buyVariant('bastion') && HD.Save.data.embers === C.variants.unlock[2].price - 1;
    HD.Save.data.embers = C.variants.unlock[2].price + 7;
    r.bought = buyVariant('bastion') && variantOpen('bastion') && HD.Save.data.embers === 7 && !buyVariant('bastion');
    HD.Save.load(); r.persisted = variantBought('bastion');
    setVariant('blade', 'bastion'); r.chosen = chosenVariant('blade') === 'bastion';
    C.variants.hidden = hid; C.variants.free = free; r.hiddenGone = chosenVariant('blade') === null;
    r.slot3Gate = C.variants.unlock[3].pact > C.variants.unlock[2].pact && C.variants.unlock[3].price > C.variants.unlock[2].price;
    // per-variant progress (talent tree later): counted for normal runs only
    HD.setBot(false); HD.setGod(false); HD.setWeapon('bow'); setVariant('bow', 'volley'); HD.newRun(64); r.runVariant = G.variant === 'volley' && !G.lab && !G.week && !G.bot && !G.god;
    recordVariantProg(true); recordVariantProg(false); HD.Save.write(); HD.Save.load();
    r.prog = variantProg('bow', 'volley').runs === 2 && variantProg('bow', 'volley').wins === 1 && variantProg('bow', null).runs === 0;
    G.bot = true; recordVariantProg(true); G.bot = false; r.botSkipped = variantProg('bow', 'volley').runs === 2;
    // the hub: a class card opens the class panel; its buttons sit on the floor; Esc closes it
    HD.goHub(); HD.renderOnce();
    HD.UI.click(870, 186 + 92 + 20); r.opened = G.classOpen === 'bow'; HD.renderOnce();
    const F = C.arena.floor, own = HD.UI.buttons.filter(b => !b.backdrop); r.panelBtns = own.length; r.onFloor = own.every(b => b.x >= F.x0 && b.y >= F.y0 && b.x + b.w <= F.x1 && b.y + b.h <= F.y1);
    HD.UI.click(200, 190); HD.renderOnce(); const eq = HD.UI.buttons.find(b => b.equip === 1); if (eq) eq.onClick(); HD.renderOnce();
    r.baseEquipped = chosenVariant('bow') === null && G.classOpen === 'bow';   // 0.97.74: the base tab, then its Equip (the panel stays open); a click outside closes
    HD.UI.click(20, 20); r.backdrop = G.classOpen === null;
    G.classOpen = 'bow'; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); r.esc = G.classOpen === null;
    HD.Pact.reset(); HD.Save.reset();
    return r;
  });
  check('classes 0.97.64 (decision 014): 3 class ids over the weapons; Volley still opens free with the Pact 2 win; a priced variant needs the class win, then Embers once (saved); per-variant progress; the class panel opens from the card, buttons on the floor, Esc closes; no test switch without ?unlock=all', Object.values(classes).every(v => v === true || (typeof v === 'number' && v > 0)), classes);

  // --- 0.97.65 (decision 014, HD-020): melee II, Shade (the rogue): daggers, backstab, vanish + decoy, ambush ---
  await page.evaluate(() => { CONFIG.crypt.own = false; });   // fixed coordinates: the scene plays in the old rooms
  const rogue = await page.evaluate(() => {
    const G = HD.G, C = HD.CONFIG, R = C.variants.rogue, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false);
    HD.Pact.data.best.blade = { lv: R ? 2 : 0, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.vbought = { rogue: true };
    HD.setWeapon('blade'); setVariant('blade', 'rogue'); HD.newRun(65); G.state = 'play';
    r.on = G.variant === 'rogue' && bladeCombo().length === 2 && bladeCombo()[0].dmg === R.combo[0].dmg;
    const room = () => { HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); };
    room();
    const p = G.player, inp = { mx: 0, my: 0, aimX: 900, aimY: 360, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    const put = (t, x, y) => { const e = makeEnemy(t, x, y); e.age = 1; G.enemies.push(e); return e; };
    const place = (x, y) => { p.x = p.px = x; p.y = p.py = y; p.vx = p.vy = 0; p.hurtT = 0; p.invulnT = 0; };
    // no swing armour: a blow during a dagger swing deals full damage
    place(640, 360); inp.attackAt = G.clock; HD.step(1); const hp0 = p.hp; const sa = !!p.atk; hurtPlayer(10, p.x + 20, p.y); r.noArmour = sa && hp0 - p.hp === Math.max(1, Math.round(10 * G.stats.dmgTakenMult * biomeDef().enemyDmgMult)); HD.step(30); room();
    // vanish: foes in the radius act on the decoy; a foe outside does not; walking away keeps you safe from their blows
    place(640, 360); p.hp = p.maxHp; const near = put('husk', 760, 360), far = put('husk', 640 + R.vanish.radius + 120, 600);
    inp.specialAt = G.clock; HD.step(2);
    r.vanish = p.hidden > 0 && !!G.decoy && near.decoyT > 0 && !(far.decoyT > 0) && p.specialCd > 0;
    inp.my = 1; HD.step(25); inp.my = 0; const hpV = p.hp; HD.step(40);
    r.decoyTaken = (RunLog.room.ev.decoyHit || 0) >= 1 && p.hp === hpV;
    r.walkedToDecoy = Math.hypot(near.x - G.decoy.x, near.y - G.decoy.y) < Math.hypot(near.x - p.x, near.y - p.y);
    HD.step(120); room();
    // standing on the decoy is standing in the blow: an attack that reaches the decoy reaches you
    place(640, 360); p.hp = p.maxHp; p.specialCd = 0; const h2 = put('husk', 760, 360); inp.specialAt = G.clock; HD.step(2); const hpS = p.hp; HD.step(60);
    r.onDecoyHurt = p.hp < hpS && (RunLog.room.ev.decoyReach || 0) >= 1 && !(p.hidden > 0);   // and the hit ended the shadow
    HD.step(120); room();
    // ambush: the first swing out of the shadow is a Special crit; the vanish ends
    place(640, 360); p.specialCd = 0; G.stats.critChance = 0; const t1 = put('brute', 700, 360); t1.face = Math.PI;   // facing you
    inp.specialAt = G.clock; HD.step(2); const hpT = t1.hp; inp.attackAt = G.clock; HD.step(8);
    r.ambush = (RunLog.room.ev.ambush || 0) === 1 && !(p.hidden > 0) && hpT - t1.hp >= R.combo[0].dmg * 2 * 0.99;
    HD.step(60); room();
    // backstab: a foe facing away takes x1.5 (no crit roll here); facing you: x1
    place(640, 360); p.specialCd = 99; p.critT = 0; const b1 = put('brute', 700, 360);   // 0.97.76: the ambush's crit window closed b1.state = 'stunned'; b1.def = Object.assign({}, b1.def, { update() {} });
    b1.face = Math.PI; const hb0 = b1.hp; inp.attackAt = G.clock; HD.step(14); const plain = hb0 - b1.hp;
    b1.face = 0; const hb1 = b1.hp; inp.attackAt = G.clock; HD.step(14); const back = hb1 - b1.hp;
    r.backstab = plain > 0 && Math.abs(back / plain - R.backstab) < 0.08;
    r.plain = plain; r.back = back;
    HD.Bot.think = real; HD.setBot(false); setVariant('blade', null); HD.Save.reset(); HD.Pact.reset(); room();
    r.plainGame = (HD.newRun(66), G.variant === null && bladeCombo() === C.blade.combo && !G.decoy);
    return r;
  });
  await page.evaluate(() => { CONFIG.crypt.own = true; });
  check('Shade 0.97.65 (decision 014): daggers without swing armour; vanish leaves a decoy that foes in the radius act on (blows land on it); standing on the decoy still gets you hit and ends the shadow; the first swing out is an ambush crit; backstab x1.5 on a foe facing away; the base Blade untouched', Object.values(rogue).every(v => v === true || typeof v === 'number'), rogue);

  // --- 0.97.76 (decision 020, HD-020): Shade rework: reach 76 / arc 120, the ambush opens a crit window, larger of crit and backstab, proc limits ---
  const rogue2 = await page.evaluate(() => {
    const G = HD.G, C = HD.CONFIG, R = C.variants.rogue, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false);
    HD.Pact.data.best.blade = { lv: 2, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.vbought = { rogue: true };
    HD.setWeapon('blade'); setVariant('blade', 'rogue'); HD.newRun(67); G.state = 'play';
    r.reach = bladeCombo()[0].range === 76 && bladeCombo()[1].range === 76 && bladeCombo()[0].arcDeg === 120 && R.vanish.window === 1.5;
    const room = () => { HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); };
    room();
    const p = G.player, inp = { mx: 0, my: 0, aimX: 900, aimY: 360, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    const put = (t, x, y) => { const e = makeEnemy(t, x, y); e.age = 1; G.enemies.push(e); return e; };
    const place = (x, y) => { p.x = p.px = x; p.y = p.py = y; p.vx = p.vy = 0; p.hurtT = 0; p.invulnT = 0; };
    G.stats.critChance = 0;
    place(640, 360); p.specialCd = 0; const b = put('brute', 700, 360); b.state = 'stunned'; b.def = Object.assign({}, b.def, { update() {} }); b.face = Math.PI; b.maxHp = b.hp = 5000;
    const swing = () => { const h = b.hp; inp.attackAt = G.clock; HD.step(14); return h - b.hp; };
    const plain = swing();
    inp.specialAt = G.clock; HD.step(2); const amb = swing();   // the ambush swing opens the window
    r.opens = (RunLog.room.ev.ambush || 0) >= 1 && p.critT > 0 && p.critT <= R.vanish.window;
    const w1 = swing(); r.windowCrit = plain > 0 && Math.abs(w1 / plain - 2) < 0.1 && (RunLog.room.ev.windowSwing || 0) >= 1;
    b.face = 0; const w2 = swing(); r.noTriple = Math.abs(w2 / plain - 2) < 0.1;   // a backstab in the window: the larger (x2), never x3
    const hpH = p.hp; hurtPlayer(5, p.x + 20, p.y); r.keepsOnHit = p.hp < hpH && p.critT > 0;   // decision 020: being hit does not end it
    HD.step(Math.ceil(R.vanish.window * 60) + 5); b.face = Math.PI; const after = swing(); r.closes = !(p.critT > 0) && Math.abs(after / plain - 1) < 0.1;
    // proc limits: the leech once per leechGap, Spark Gap once per swing (Shade only)
    r.leech = rogueProcOk('leech') && !rogueProcOk('leech');
    p.atk = { i: 0, t: 0 }; r.chain = rogueProcOk('chain') && !rogueProcOk('chain'); p.atk = { i: 1, t: 0 }; r.chain2 = rogueProcOk('chain'); p.atk = null;
    HD.Bot.think = real; HD.setBot(false); setVariant('blade', null); HD.Save.reset(); HD.Pact.reset(); room();
    r.otherVariants = (HD.newRun(68), G.variant === null && rogueProcOk('leech') && rogueProcOk('leech'));
    r.plain = plain; r.w1 = w1; r.w2 = w2; r.amb = amb;
    return r;
  });
  check('Shade 0.97.76 (decision 020): reach 76 / arc 120; the ambush opens a 1.5 s crit window (Attack crits, x2 not x3 with a backstab, survives a hit, then closes); Spark Gap once per swing, leech once per 0.5 s (Shade only)', Object.entries(rogue2).every(([k, v]) => typeof v === 'number' || v === true), rogue2);

  // --- 0.97.66 (decision 014): melee III, the Maul: tap jab, held slam (armour while winding, stagger + immunity), half slam, Quake ---
  const maul = await page.evaluate(() => {
  const G = HD.G, C = HD.CONFIG, M = C.variants.maul, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false);
  HD.Pact.data.best.blade = { lv: 3, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.vbought = { maul: true };
  HD.setWeapon('blade'); setVariant('blade', 'maul'); HD.newRun(66); G.state = 'play'; r.on = G.variant === 'maul';
  const room = () => { HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); }; room();
  const p = G.player; const inp0 = 0; const inp = { mx: 0, my: 0, aimX: 1100, aimY: 360, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
  const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
  const put = (t, x, y) => { const e = makeEnemy(t, x, y); e.age = 1; G.enemies.push(e); return e; };
  const place = (x, y) => { p.x = p.px = x; p.y = p.py = y; p.vx = p.vy = 0; p.hurtT = 0; p.invulnT = 0; };
  G.stats.critChance = 0;
  const Y = [360, 300, 420, 240, 480, 560, 180].find(y => hasLoS(300, y, 700, y)), X = 400; inp.aimY = Y;
  // tap: a jab
  place(X, Y); const a = put('brute', X + 80, Y); a.def = Object.assign({}, a.def, { update() {} }); const ha = a.hp;
  inp.lmb = true; HD.step(2); inp.lmb = false; HD.step(20); r.jab = ha - a.hp === M.jab[0].dmg; r.jabNoStagger = !(a.parryStun > 0);
  // hold: armour while winding, then the slam lands by itself; it staggers a Brute in its wind-up (wind-up restarts), then immunity
  room(); place(X, Y); const b = put('brute', X + 80, Y); b.state = 'windup'; b.t = 0.3; const hb = b.hp;
  inp.lmb = true; HD.step(10); const hp0 = p.hp; hurtPlayer(20, p.x + 20, p.y); r.armour = hp0 - p.hp === Math.max(1, Math.round(20 * G.stats.dmgTakenMult * biomeDef().enemyDmgMult * M.windArmor)); p.hurtT = 0;
  HD.step(30); inp.lmb = false;
  r.slam = (RunLog.room.ev.slam || 0) === 1 && hb - b.hp >= M.slam.dmg * 0.99;
  r.stagger = (RunLog.room.ev.stagger || 0) === 1 && b.maulImm > G.clock;
  HD.step(30); const imm = b.maulImm; inp.lmb = true; HD.step(40); inp.lmb = false; HD.step(5);
  r.immune = (RunLog.room.ev.slam || 0) === 2 && (RunLog.room.ev.stagger || 0) === 1;
  // half slam
  room(); place(X, Y); const c = put('brute', X + 80, Y); c.def = Object.assign({}, c.def, { update() {} }); const hc = c.hp;
  inp.lmb = true; HD.step(15); inp.lmb = false; HD.step(30); r.half = (RunLog.room.ev.halfSlam || 0) === 1 && Math.abs((hc - c.hp) - M.slam.dmg * M.slam.halfMult) < 1.5 && !(c.maulImm > 0);
  // quake: three bursts in a line, Special hits
  room(); place(X - 80, Y); p.specialCd = 0; const q1 = put('husk', X - 80 + M.quake.first, Y), q3 = put('brute', X - 80 + M.quake.first + 2 * M.quake.gap, Y);
  q1.def = Object.assign({}, q1.def, { update() {} }); q3.def = Object.assign({}, q3.def, { update() {} });
  const h1 = q1.hp, h3 = q3.hp; inp.specialAt = G.clock; HD.step(40);
  r.quake = (RunLog.room.ev.quake || 0) === 1 && h1 - q1.hp >= M.quake.dmg * 0.99 && h3 - q3.hp >= M.quake.dmg * 0.99 && p.specialCd > 0;
  HD.Bot.think = real; HD.setBot(false); setVariant('blade', null); HD.Save.reset(); HD.Pact.reset(); room();
  r.plainGame = (HD.newRun(67), G.variant === null && bladeCombo() === C.blade.combo);
  return r;
});
  check('Maul 0.97.66 (decision 014): a tap jabs; holding winds with armour x0.5 and the slam lands by itself, staggering a Brute in its wind-up once (then immune); an early release is a half slam; Quake hits in a line; the base Blade untouched', Object.values(maul).every(v => v === true), maul);
  // --- 0.97.79 (HD-057, prototype B): the Quake's aim preview and fault line are drawn (drawing state outside G), Epicentre keeps its ring ---
  const quakeFx = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(true);
    HD.Pact.data.best.blade = { lv: 3, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.vbought = { maul: true };
    HD.setWeapon('blade'); setVariant('blade', 'maul'); HD.newRun(71); G.state = 'play'; HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5);
    const p = G.player; p.specialCd = 0; p.quake = null; QUAKE_FX.length = 0;
    let err = null; try { drawQuakeFx(); } catch (e) { err = e.message; }   // the preview (RMB ready)
    startQuake(p); r.pushed = QUAKE_FX.length === 1 && QUAKE_FX[0].dir === p.aim;
    try { for (let i = 0; i < 50; i++) { HD.step(1); drawQuakeFx(); } } catch (e) { err = err || e.message; }
    r.expired = QUAKE_FX.length === 0; r.noError = !err; r.notOnG = !('quakeFx' in G);
    HD.setGod(false); setVariant('blade', null); HD.Save.reset(); HD.Pact.reset();
    return r;
  });
  check('Quake 0.97.79 (HD-057): a cast is recorded for the fault line, drawn without errors for its whole life, then dropped; nothing on G', Object.values(quakeFx).every(v => v === true), quakeFx);

  // --- 0.97.81 (decision 019, HD-056 / HD-020): the class look: one figure (drawLookPlayer) for the run and the hub card ---
  const look = await page.evaluate(() => {
    const G = HD.G, r = { errors: [] }; HD.Save.reset(); HD.Pact.reset();
    r.oneFigure = typeof drawLookPlayer === 'function' && typeof drawWraithProfile === 'undefined';
    const ids = []; for (const w of ['blade', 'bow', 'staff']) { ids.push([w, null]); for (const v of variantsOf(w)) ids.push([w, v.id]); }
    r.everyVariantHasLook = ids.every(([w, v]) => LOOKS[v || w] && LOOK_PAL[LOOKS[v || w].cls]);
    for (const [w, v] of ids) {   // a run: idle, a swing, a dash; then the hub card's figure
      try {
        HD.setWeapon(w); HD.newRun(81); G.state = 'play'; G.variant = v; HD.setManual(true); HD.step(20); HD.renderOnce();   // the look is drawing only: G.variant set after the run starts
        drawClassMedallion(w, v, 100, 100, true);
        if (SLEEVE !== null || SWORD_HOT !== 0) r.errors.push('state left ' + (v || w));
      } catch (e) { r.errors.push((v || w) + ': ' + e.message); }
    }
    HD.setManual(false); r.noErrors = r.errors.length === 0; HD.Save.reset();
    return r;
  });
  check('Class look 0.97.81 (019): drawPlayer and the hub card share drawLookPlayer, every variant has a look and draws in a run and on the card without errors', look.oneFigure && look.everyVariantHasLook && look.noErrors, look);

  // --- 0.97.89 (HD-086): the Occultist's own look per variant, the signed drag of dangling parts, the fixed-count chain, the class runes on the hub cards ---
  const occLook = await page.evaluate(() => {
    const G = HD.G, r = {}; HD.Save.reset(); HD.Pact.reset();
    r.ownLooks = LOOKS.staff !== LOOKS.glyphs && !!LOOKS.staff.back && !!LOOKS.glyphs.overHood && !!LOOKS.summoner.overCloak && typeof LOOK_TALLCOWL === 'undefined';
    const clk0 = G.clock, p = {}, run = (vx, fx, n) => { let x = 0; for (let i = 0; i < n; i++) { G.clock += 1 / 60; x = lookDrag(p, vx, fx); } return x; };
    r.firstIsZero = lookDrag(p, 300, 1) === 0;
    const fwd = run(300, 1, 60), same = lookDrag(p, 300, 1) === fwd, back = run(-300, 1, 60), mirrored = run(-300, -1, 60);
    r.signed = fwd > 3 && back < -3 && mirrored > 3 && same;   // forward: parts stream back (+); backpedalling: forward (-); facing left and walking left = forward
    G.clock = clk0;
    const spy = CanvasRenderingContext2D.prototype.ellipse; let n = 0; CanvasRenderingContext2D.prototype.ellipse = function (...a) { n++; return spy.apply(this, a); };
    const counts = [];
    try { for (const len of [6, 10, 18]) { n = 0; lookChain([[0, 0], [2, len / 2], [4, len]], 3.8, 3); counts.push(n); } } finally { CanvasRenderingContext2D.prototype.ellipse = spy; }
    r.chainFixed = counts.every(c => c === counts[0]) && counts[0] === 2;   // 3 links: two ovals, one edge-on, whatever the length
    r.noWeaponSign = typeof drawWeaponSign === 'undefined' && ['melee', 'ranged', 'magic'].every(c => typeof CLASS_GLYPH[c] === 'function');
    const errs = [];
    for (const [w, v] of [['staff', null], ['staff', 'glyphs'], ['staff', 'summoner']]) {
      try {
        HD.Save.data.upgrades.sorcery = 1; HD.setWeapon(w); HD.newRun(89); G.state = 'play'; G.variant = v; HD.setManual(true); HD.setGod(true); HD.step(5);
        const pl = G.player, k0 = Object.keys(pl).sort().join(), g0 = Object.keys(G).sort().join();
        for (const vx of [0, 280, -280]) { pl.vx = vx; HD.step(1); pl.vx = vx; HD.renderOnce(); }
        if (Object.keys(pl).sort().join() !== k0 || Object.keys(G).sort().join() !== g0) errs.push('state written by the look: ' + (v || w));
        for (const c of ['blade', 'bow', 'staff']) drawClassMedallion(c, null, 100, 100, true);
      } catch (e) { errs.push((v || w) + ': ' + e.message); }
    }
    r.drawsClean = errs.length === 0; r.errs = errs;
    HD.setGod(false); HD.setManual(false); HD.Save.reset();
    return r;
  });
  check('Occultist look 0.97.89 (HD-086): own looks per variant, dangling parts on a signed drag (backpedalling swings them forward), a fixed-count chain, class runes on the hub cards, nothing written on G or the player', Object.entries(occLook).every(([k, v]) => k === 'errs' || v === true), occLook);

  // --- 0.97.82 (HD-060, decision 022 option C): the hand-and-weapon rig (16v): every Duelist / Ranger state draws, nothing on the player or G ---
  const rig = await page.evaluate(() => {
    const G = HD.G, r = { errors: [] }; HD.Save.reset(); HD.Pact.reset();
    const ids = [['blade', null], ['blade', 'rogue'], ['blade', 'maul'], ['bow', null], ['bow', 'volley'], ['bow', 'rain']];
    const keys0 = new Set();
    HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1;   // the bow unlocked (else setWeapon keeps the Blade)
    for (const [w, v] of ids) {
      try {
        HD.setWeapon(w); HD.newRun(82); G.state = 'play'; G.variant = v; HD.setManual(true); HD.setGod(true); HD.step(10);
        if (G.weapon !== w) r.errors.push('weapon not set: ' + w);
        const p = G.player; Object.keys(p).forEach(k => keys0.add(k));
        for (const aim of [-Math.PI / 2, -0.7, 0.3, Math.PI / 2, 2.8]) {
          p.aim = aim; HD.renderOnce();
          if (w === 'blade') {
            for (let i = 0; i < bladeCombo().length; i++) for (const t of [0.02, 0.06, 0.12, 0.25]) { p.atk = { i, t, dir: aim, hit: true }; HD.renderOnce(); }
            p.atk = null; p.comboT = 0.1; p.lastHit = 1; HD.renderOnce(); p.comboT = 0;
            if (v === 'maul') { p.maul = { t: 0.4 }; HD.renderOnce(); p.maul = null; p.maulRec = 0.2; HD.renderOnce(); p.maulRec = 0;
              p.specialCd = 0; startQuake(p); for (let k = 0; k < 40; k++) { HD.step(1); HD.renderOnce(); } }
            else { p.spec = { t: 0.05, dir: aim, speed: 0, done: false }; HD.renderOnce(); p.spec = { t: 0.25, dir: aim, speed: 0, done: true }; HD.renderOnce(); p.spec = null; }
          } else {
            p.bow = Object.assign(p.bow || {}, { charging: true, t: 0.5 }); HD.renderOnce();
            const m = playerMuzzle(), md = m ? Math.hypot(m.x, m.y) : -1; r.muzzleMax = Math.max(r.muzzleMax || 0, md);
            r.muzzle = r.muzzle === false ? false : !!(m && md < 45);
            p.bow.charging = false; const cd = p.specialCd; p.specialCd = 9; for (let k = 0; k < 4; k++) HD.renderOnce(); p.specialCd = cd;
          }
        }
        if ('sideFx' in p) r.errors.push('sideFx back on the player: ' + (v || w));
        if (SLEEVE !== null || SWORD_HOT !== 0) r.errors.push('state left ' + (v || w));
      } catch (e) { r.errors.push((v || w) + ': ' + e.message); }
    }
    r.bowPx = Object.keys(FIG_RIG.bow.px).every(id => Math.abs(2 * rigBowSized(id).h * PROFILE_SCALE.player - FIG_RIG.bow.px[id]) < 0.01);
    r.spread = Math.max(...Object.values(FIG_RIG.bow.px)) - Math.min(...Object.values(FIG_RIG.bow.px)) <= 5;
    r.noDrawState = ['sideFx', 'rigFar', 'rigSpc'].every(k => !keys0.has(k) && !(k in G));
    HD.setManual(false); HD.setGod(false); r.noErrors = r.errors.length === 0; HD.Save.reset();
    return r;
  });
  check('Rig 0.97.82 (HD-060): Blade / Shade / Maul (wind, slam, Quake) / Bow / Volley / Downpour draw every state at 5 aims; arrows start at the nock; bows 48 / 43 / 46 px (within 5); no draw state on the player or G', rig.noErrors && rig.muzzle && rig.bowPx && rig.spread && rig.noDrawState, rig);

  // --- 0.97.83 (HD-071, decision 025): the Occultist on the rig (one hand; Staff C2, Glyphs wand + floating scroll, Binder skull staff) ---
  const occ = await page.evaluate(() => {
    const G = HD.G, r = { errors: [], muzzleMax: 0 }; HD.Save.reset();
    HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1;
    const ids = [null, 'glyphs', 'summoner'], keys0 = new Set(), md = () => { const m = playerMuzzle(); return m ? Math.hypot(m.x, m.y) : -1; };
    for (const v of ids) {
      try {
        HD.setWeapon('staff'); HD.newRun(83); G.state = 'play'; G.variant = v; HD.setManual(true); HD.setGod(true); HD.step(10);
        const p = G.player, f = staffState(p);
        for (const aim of [-Math.PI / 2, -0.7, 0.3, Math.PI / 2, 2.8]) {
          p.aim = aim; HD.renderOnce();                                   // rest
          f.n = 2; f.flash = 0.05; HD.step(1); f.n = 2; HD.renderOnce();    // a burst
          const m = md(); r.muzzleMax = Math.max(r.muzzleMax, m); if (!(m > 0 && m < 60)) r.errors.push('muzzle ' + (v || 'staff') + ' ' + m.toFixed(1));
          f.n = 0; f.flash = 0; f.castT = 0.28; HD.step(1); for (let k = 0; k < 50; k++) { HD.step(1); HD.renderOnce(); }   // a cast (Glyphs: the scroll out and back)
        }
        // the pose eases on G.clock: drawing the same tick again changes nothing
        f.n = 2; f.flash = 0.05; HD.step(1); HD.renderOnce(); const w1 = occPose0(p).fire; for (let k = 0; k < 5; k++) HD.renderOnce();
        if (Math.abs(occPose0(p).fire - w1) > 1e-12) r.errors.push('pose moved without a tick ' + (v || 'staff'));
        Object.keys(p).forEach(k => keys0.add(k));
        if (SLEEVE !== null || SWORD_HOT !== 0) r.errors.push('state left ' + (v || 'staff'));
      } catch (e) { r.errors.push((v || 'staff') + ': ' + e.message); }
    }
    for (const v of ids) { G.weapon = 'staff'; G.variant = v; try { G.state = 'hub'; HD.renderOnce(); } catch (e) { r.errors.push('hub ' + v + ': ' + e.message); } }
    r.noPlayerState = ['staffAT', 'staffFire', 'staffCast'].every(k => !keys0.has(k));
    HD.setManual(false); HD.setGod(false); G.weapon = 'blade'; G.variant = null; r.noErrors = r.errors.length === 0; HD.Save.reset();
    return r;
  });
  check('Rig 0.97.83 (HD-071): Staff / Glyphs / Binder draw rest, burst and cast at 5 aims (and the hub card); bolts start at the weapon; the pose eases on G.clock and writes nothing on the player (#174)', occ.noErrors && occ.noPlayerState, occ);

  // --- 0.97.67 (decision 014, HD-022): magic III, Binder: a demon called with the Staff's Charge (ally AI v1) ---
  const summ = await page.evaluate(() => {
  const G = HD.G, C = HD.CONFIG, S = C.variants.summoner, D = S.demon, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false);
  HD.Save.data.upgrades.sorcery = 1; HD.Pact.data.best.staff = { lv: 3, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.vbought = { summoner: true };
  HD.setWeapon('staff'); setVariant('staff', 'summoner'); HD.newRun(67); G.state = 'play'; r.on = G.variant === 'summoner';
  const room = () => { HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); }; room();
  const p = G.player, inp = { mx: 0, my: 0, aimX: 900, aimY: 360, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
  const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
  const put = (t, x, y) => { const e = makeEnemy(t, x, y); e.age = 1; G.enemies.push(e); return e; };
  const Y = [360, 300, 420, 240, 480, 560, 180].find(y => hasLoS(300, y, 800, y)); inp.aimY = Y;
  p.x = p.px = 400; p.y = p.py = Y; p.hurtT = 0; p.invulnT = 0;
  staffState(p).charge = 12; const rngBefore = G.rng.state !== undefined ? G.rng.state : null;
  inp.specialAt = G.clock; HD.step(2);
  const a = G.allies && G.allies[0];
  r.summoned = !!a && staffState(p).charge === 0 && p.specialCd > 0 && Math.abs(a.life - (D.life + 12 * D.lifePerCharge)) < 1e-6 && Math.abs(a.dmg - (D.dmg + 12 * D.dmgPerCharge)) < 1e-6;
  // it walks to a foe and strikes it; the foe's kill drops no on-kill heal; it never blocks the player
  const h = put('husk', 600, Y); h.def = Object.assign({}, h.def, { update() {} }); const hh = h.hp;
  HD.step(90); r.struck = h.hp < hh || h.dead; r.dealt = (RunLog.room.dealt && RunLog.room.dealt.ally) > 0;
  HD.setGod(true); a.t = 0; G.stats.healOnKill = 5; p.hp = 50; const ws = []; a.kills = 0;   // the husk above may have used one of the cap; god: only heals move HP here
  for (let i = 0; i < 3; i++) { const w = put('swarmer', a.x + 16, a.y); w.def = Object.assign({}, w.def, { update() {} }); w.hp = 1; ws.push(w); for (let k = 0; k < 90 && !w.dead; k++) HD.step(1); }
  r.killHealCapped = ws.every(w => w.dead && w.lastKind === 'special' && w.byAlly) && p.hp === 50 + 5 * D.healCap; G.stats.healOnKill = 0; HD.setGod(false);
  const wb = makeEnemy('warden', 900, Y); wb.untargetable = false; const hb = wb.hp; allyHit(wb, 20, 1, 0); r.bossHalf = hb - wb.hp === Math.round(20 * D.bossMult);
  // expires
  HD.setGod(true);
  HD.step(Math.ceil(60 * a.life) + 5); r.expired = G.allies.length === 0;
  // a new room clears it
  staffState(p).charge = 0; p.specialCd = 0; inp.specialAt = G.clock; HD.step(2); r.again = G.allies.length === 1; HD.enterRoom({ kind: 'combat' }); r.roomClears = G.allies.length === 0;
  HD.setGod(false); HD.Bot.think = real; HD.setBot(false); setVariant('staff', null); HD.Save.reset(); HD.Pact.reset(); room();
  r.plainGame = (HD.Save.data.upgrades.sorcery = 1, HD.setWeapon('staff'), HD.newRun(68), G.variant === null && !(G.allies && G.allies.length));
  return r;
});
  check('Binder 0.97.67 (decision 014): RMB spends all Charge on a demon (life and damage scale with it); it walks to a foe and strikes (logged as ally damage); its kills heal for at most healCap kills per summon (0.97.77); bosses take half; it leaves when its time is up and with the room; the base Staff untouched', Object.values(summ).every(v => v === true), summ);

  // --- 0.97.77 (decision 020, HD-022): Binder: demon blows are Special hits (boons apply, crit meter, no G.rng), foes go for it, guards give no riposte, bolts 6 ---
  await page.evaluate(() => { CONFIG.crypt.own = false; });   // fixed coordinates: the scene plays in the old rooms
  const summ2 = await page.evaluate(() => {
    const G = HD.G, C = HD.CONFIG, S = C.variants.summoner, D = S.demon, A = S.aggro, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false);
    HD.Save.data.upgrades.sorcery = 1; HD.Pact.data.best.staff = { lv: 3, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.vbought = { summoner: true };
    HD.setWeapon('staff'); setVariant('staff', 'summoner'); HD.newRun(69); G.state = 'play';
    const room = () => { HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); }; room();
    const p = G.player, inp = { mx: 0, my: 0, aimX: 900, aimY: 360, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
    const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
    const put = (t, x, y) => { const e = makeEnemy(t, x, y); e.age = 1; G.enemies.push(e); return e; };
    const Y = [360, 300, 420, 240, 480, 560, 180].find(y => hasLoS(250, y, 900, y)); inp.aimY = Y;
    p.x = p.px = 300; p.y = p.py = Y; p.hurtT = 0; p.invulnT = 0;
    // bolts 7 -> 6
    CONFIG.variants.summoner.lash.on = false; const B = staffCfg().bolt; inp.lmb = true; HD.step(3); inp.lmb = false; const bolt = G.arrows.find(x => x.bolt); r.bolt6 = !!bolt && Math.round(bolt.dmg) === 6 && B.damage === 7; HD.step(40); G.arrows.length = 0;
    // a Special hit: Cinder Burst burns, Hoarfrost slows; the crit meter crits without touching G.rng
    G.stats.cinderBurn = 5; G.stats.cinderDur = 3; G.stats.hoarSlow = 0.4; G.stats.hoarDur = 2; G.stats.critChance = 0.5;
    staffState(p).charge = 12; inp.aimX = 460; inp.specialAt = G.clock; HD.step(2);
    const a = G.allies[0], h = put('brute', 520, Y); h.def = Object.assign({}, h.def, { update() {} }); h.maxHp = h.hp = 4000;
    const crits = []; const oh = hitEnemy; window.hitEnemy = (e, b, o) => { if (o.ally) crits.push(!!o.crit); return oh(e, b, o); };
    const s0 = JSON.stringify(G.rng); HD.step(150); window.hitEnemy = oh;
    r.special = crits.length >= 3 && !!h.burn && !!h.slow && (RunLog.room.dealt && RunLog.room.dealt.ally) > 0;
    r.critMeter = crits.filter(Boolean).length === Math.floor(crits.length * 0.5 + 1e-9) || crits.filter(Boolean).length === Math.ceil(crits.length * 0.5 - 1e-9);
    r.noRng = JSON.stringify(G.rng) === s0;   // nothing else draws here: no foe thinks (update() {}), no wave
    G.stats.cinderBurn = 0; G.stats.hoarSlow = 0; G.stats.critChance = 0; HD.killAll(); HD.step(3);
    // aggro: a husk nearer to the demon than to you goes for it; its blow drains the demon, not you; bosses never
    p.x = p.px = 260; p.y = p.py = Y; staffState(p).charge = 12; p.specialCd = 0; inp.aimX = 400; inp.specialAt = G.clock; HD.step(2);
    const dm = G.allies[0]; dm.life = 60; const hk = put('husk', dm.x + 90, Y); hk.maxHp = hk.hp = 9999; const hp0 = p.hp, t0 = dm.t;
    HD.setGod(false); HD.step(240);
    r.aggro = hk.onDemon === true && (RunLog.room.ev.demonAggro || 0) >= 1 && (RunLog.room.ev.demonHit || 0) >= 1 && dm.t > t0 + 240 / 60 + 0.5 && p.hp === hp0;
    const wb = makeEnemy('warden', dm.x + 60, Y); r.bossNever = decoySwap(wb, 1 / 60) === null && !wb.onDemon;
    const bc = makeEnemy('bonecaller', dm.x + 40, Y); r.rangedNever = decoySwap(bc, 1 / 60) === null && !bc.onDemon && !A.types.includes('bonecaller');   // 0.97.78: melee only
    // the demon expires: its foes come back to you
    dm.t = dm.life; HD.step(2); r.released = G.allies.length === 0 && !hk.dead && !hk.onDemon;
    HD.killAll(); HD.step(3);
    // a guarded demon blow: parried, no riposte at you
    const k = makeEnemy('king', 600, Y); k.untargetable = false; G.enemies.push(k); k.state = 'guard'; k.t = 1; k.face = Math.PI; p.x = p.px = 450;
    const blocked = k.def.blocks(k, { kind: 'special', ally: true, kx: 1, ky: 0 }, 'special'); r.guardNoRiposte = blocked === true && k.state === 'guard';
    G.enemies.length = 0;
    HD.Bot.think = real; HD.setBot(false); setVariant('staff', null); HD.Save.reset(); HD.Pact.reset(); room();
    r.plainBolts = (HD.Save.data.upgrades.sorcery = 1, HD.setWeapon('staff'), HD.newRun(70), G.variant === null && !demonAggroOn());
    return r;
  });
  await page.evaluate(() => { CONFIG.crypt.own = true; });
  check('Binder 0.97.77 (decision 020): bolts 6; demon blows are Special hits (Cinder Burst burns, Hoarfrost slows, logged as ally), crits from the meter without G.rng; a foe nearer the demon goes for it and its blow drains the demon, not you; bosses never; foes come back when it expires; a guarded demon blow gives no riposte', Object.values(summ2).every(v => v === true), summ2);

  // --- 0.97.68 (decision 014, HD-021): ranged III, Downpour: a delayed rain of arrows at a marked spot ---
  const rain = await page.evaluate(() => {
  const G = HD.G, C = HD.CONFIG, R = C.variants.rain, r = {}; HD.Save.reset(); HD.Pact.reset(); HD.setGod(false);
  HD.Save.data.upgrades.arsenal = 1; HD.Pact.data.best.bow = { lv: 3, time: 900, ranks: {}, v: 't', date: '' }; HD.Save.data.vbought = { rain: true };
  HD.setWeapon('bow'); setVariant('bow', 'rain'); HD.newRun(68); G.state = 'play'; r.on = G.variant === 'rain';
  const room = () => { HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); }; room();
  const p = G.player, inp = { mx: 0, my: 0, aimX: 700, aimY: 360, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
  const real = HD.Bot.think; HD.Bot.think = () => inp; HD.setBot(true);
  const put = (t, x, y) => { const e = makeEnemy(t, x, y); e.age = 1; G.enemies.push(e); e.def = Object.assign({}, e.def, { update() {} }); return e; };
  p.x = p.px = 400; p.y = p.py = 360; G.stats.critChance = 0;
  const inside = put('brute', 700, 360), outside = put('brute', 700 + R.radius + 60, 360), hi = inside.hp, ho = outside.hp;
  inp.specialAt = G.clock; HD.step(2);
  r.marked = G.rains && G.rains.length === 1 && Math.abs(G.rains[0].x - 700) < 1 && p.specialCd > 0;
  HD.step(Math.floor(60 * R.delay) - 4); r.delayed = inside.hp === hi;
  HD.step(Math.ceil(60 * (R.duration + 0.5)));
  const ticks = Math.round(R.duration / R.tick);
  r.rained = hi - inside.hp >= R.damage * (ticks - 1) && hi - inside.hp <= R.damage * (ticks + 1) && outside.hp === ho;
  r.gone = G.rains.length === 0;
  r.special = (RunLog.room.dealt && RunLog.room.dealt.special) > 0;
  // far cursor: capped at range
  p.specialCd = 0; inp.aimX = 1200; inp.specialAt = G.clock; HD.step(2); r.capped = Math.abs(dist(p.x, p.y, G.rains[0].x, G.rains[0].y) - Math.min(R.range, 800)) < 2;
  HD.enterRoom({ kind: 'combat' }); r.roomClears = G.rains.length === 0;
  HD.Bot.think = real; HD.setBot(false); setVariant('bow', null); HD.Save.reset(); HD.Pact.reset(); room();
  r.plainGame = (HD.Save.data.upgrades.arsenal = 1, HD.setWeapon('bow'), HD.newRun(69), G.variant === null && !(G.rains && G.rains.length));
  return r;
});
  check('Downpour 0.97.68 (decision 014): RMB marks a spot (capped at range); nothing lands during the delay; then every tick hits each foe in the ring as a Special hit, nothing outside; the mark ends with its time and with the room; the base Bow untouched', Object.values(rain).every(v => v === true), rain);

  // --- 0.97.69 (decision 014): class stats are a Lab-only proposal (off in normal runs) ---
  const cstats = await page.evaluate(() => {
  const G = HD.G, C = HD.CONFIG, r = {}; HD.Save.reset(); HD.Pact.reset();
  const st = HD.LAB_STAGES[0];
  // 0.97.72: the stage's generated build may hold max HP of its own (Vitality, a max HP door), so the chip is checked as the difference
  HD.labStart({ mode: 'play', stage: st, weapon: 'blade', hp: 1, classStats: true }); const hpOn = G.player.maxHp, labOn = !!G.lab;
  HD.labStart({ mode: 'play', stage: st, weapon: 'blade', hp: 1 }); const hpOff = G.player.maxHp;
  r.labOn = labOn && hpOn - hpOff === C.classes.stats.melee.hp; r.labOff = hpOff === C.player.maxHp + (G.bonusMaxHp || 0) + G.stats.maxHpBonus + (G.metaHp || 0);
  HD.goHub(); HD.setWeapon('blade'); HD.newRun(70); r.normalOff = !G.lab && G.player.maxHp === C.player.maxHp && C.classes.stats.on === false;
  HD.Save.reset(); HD.goHub();
  return r;
});
  check('class stats 0.97.69 (decision 014): the Lab chip adds the melee HP proposal to a Lab run; a Lab run without it and every normal run keep the plain body (CONFIG.classes.stats.on false)', Object.values(cstats).every(v => v === true), cstats);

  // --- 0.97.71 (decision 016): HUD / Pact text bugs: a variant's own Attack note, no lower-cased lock lines, "untouchable" for the dash ---
  const audit = await page.evaluate(() => {
    const r = {}, W = WEAPON_HELP;
    r.volleyNote = attackNote(W.bow, VARIANT_BY_ID.volley) !== W.bow.atkNote && !/charge/i.test(attackNote(W.bow, VARIANT_BY_ID.volley));
    r.rogueNote = !/3-hit/.test(attackNote(W.blade, VARIANT_BY_ID.rogue)) && !/3-hit/.test(attackNote(W.blade, VARIANT_BY_ID.maul));
    r.baseNote = attackNote(W.blade, null) === W.blade.atkNote && attackNote(W.staff, VARIANT_BY_ID.glyphs) === W.staff.atkNote;
    r.dash = /untouchable/i.test(DASH_NOTE) && !/invulnerable/i.test(DASH_NOTE);
    HD.Save.reset(); HD.Pact.reset(); HD.Save.data.upgrades.arsenal = 1;
    const rows = HD.goalRows().filter(x => !x.open && x.v);
    r.lockCase = rows.length > 0 && rows.every(x => /Pact|Embers/.test(x.why));
    HD.Save.reset();
    return r;
  });
  check('text audit 0.97.71 (decision 016): variants carry their own Attack note (Volley has no charge, Shade / Maul no 3-hit combo); the dash reads "untouchable"; goal lock lines keep their capitals', Object.values(audit).every(v => v === true), audit);
  // --- 0.97.84 (HD-046, decision 016): the text sweep C1-C10, Copy result gone, Shockwave without a number -------------------------
  {
    const tx = await page.evaluate(() => {
      const G = HD.G, r = {}; HD.setManual(true); HD.Save.reset(); HD.clearPact();
      const P = HD.PACT_BY_ID || Object.fromEntries(PACT.map(m => [m.id, m]));
      r.goneCard = typeof copyResult === 'undefined' && typeof resultCard === 'undefined' && !HD.resultCard;
      r.deadline = /^Each biome's chambers get \d+:\d\d in total; after that you lose \d+ HP per second until the boss\.$/.test(P.deadline.desc(1));
      r.lords3 = !/As II/.test(P.lords.desc(3)) && P.lords.desc(3).includes(P.lords.desc(2).replace(/^.*, and recover /, '').replace(/\.$/, ''));
      r.slots = ['blade', 'bow', 'staff'].every(w => { const H = WEAPON_HELP[w]; return !('atk' in H) && /\.$/.test(H.atkNote) && /\.$/.test(H.spNote) && /^[A-Z]/.test(H.atkNote) && /^[A-Z]/.test(H.spNote); });
      r.variants = VARIANTS.every(v => !v.atkNote || (/^[A-Z]/.test(v.atkNote) && /\.$/.test(v.atkNote)));
      const sw = AUG_BY_ID.shockwave; r.shock = !/\d\s*m\b/.test(sw.desc()) && !CARD_TEXT.shockwave.rows.some(row => /\d\s*m\b/.test(String(row[1])));
      return r;
    });
    check('text sweep 0.97.84 (HD-046): Copy result gone, Deadline sentence, Wrathful Lords III spelled out, one Attack slot name, sentences in the notes, Shockwave without metres', Object.values(tx).every(v => v === true), tx);
  }

  // --- menus: every button on the floor, or (utilities) inside the bottom wall strip -----------
  const menus = await page.evaluate(() => {
    const G = HD.G, F = HD.CONFIG.arena.floor, out = {};
    const onFloor = b => b.x >= F.x0 && b.y >= F.y0 && b.x + b.w <= F.x1 && b.y + b.h <= F.y1;
    const onStrip = b => b.x >= F.x0 && b.x + b.w <= F.x1 && b.y >= F.y1 + 5 && b.y + b.h <= 715;
    const grab = name => { HD.renderOnce(); const bs = HD.UI.buttons.filter(b => !b.backdrop); out[name] = bs.filter(b => !onFloor(b) && !onStrip(b)).length + '/' + bs.length; };   // 0.97.74: the class panel's backdrop closes it (not a button)
    HD.Save.reset(); HD.quitToTitle(); grab('title');
    HD.goHub(); grab('hub');
    HD.Save.data.stats.wins = 1; G.pactOpen = true; grab('pact'); G.pactOpen = false; HD.Save.data.stats.wins = 0;   // 0.97.23
    HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; for (const w of ['blade', 'bow', 'staff']) { G.classOpen = w; grab('class_' + w); } G.classOpen = null;   // 0.97.64 (decision 014): the class panel
    HD.newRun(31); G.state = 'play'; HD.setBot(false); HD.setGod(false); HD.step(30); HD.pause(); grab('pause'); HD.resume();
    HD.openBoonPick(null); HD.step(60); grab('boon'); HD.pickBoon(0);
    const p = G.player; p.hp = 1; p.hurtT = 0; p.invulnT = 0; hurtPlayer(50, p.x + 5, p.y); HD.step(90); grab('dead');
    return out;
  });
  check('menus: buttons on the floor or the bottom wall strip (title, hub, Pact, pause, boon pick, death)', Object.values(menus).every(v => v.startsWith('0/') && !v.endsWith('/0')), menus);

  // --- 0.97.47 (Maciej): the run summary: one column, no overlapping lines, a gap above New Run ---
  const sumL = await page.evaluate(() => {
    const G = HD.G, F = HD.CONFIG.arena.floor, out = {}; HD.newRun(5); G.state = 'play';
    const ids = HD.BOONS.map(b => b.id);
    for (const [name, nb, extra] of [['win', 14, true], ['long', 26, true], ['death', 3, false]]) {
      G.boons = ids.slice(0, nb).map(id => ({ id, rarity: 0, mult: 1 }));
      G.bossTimes = extra ? [55, 100, 87, 139] : [];
      const sm = makeSummary(extra); Object.assign(sm, extra ? { pactLevel: 8, pactEmbers: 137, pactRecord: true, variantNew: 'bastion', shrine: 400 } : {});
      G.summary = sm; G.state = extra ? 'complete' : 'dead'; G.deathT = 3; HD.renderOnce();
      const L = summaryLayout(sm), lastBoon = L.boons[L.boons.length - 1] + L.size / 2;
      const ys = [L.sub, L.bosses, L.stats, L.stats + 70, ...L.info.map(l => l.y), L.boonLabel].filter(v => v !== null);
      const btn = HD.UI.buttons.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h }));
      out[name] = { gapAbove: L.again - lastBoon, rowsOk: ys.every((v, i) => i === 0 || v - ys[i - 1] >= 18), hint: L.hint <= F.y1 - 8, title: L.title >= F.y0 + 30,
        buttons: btn.length === 2 && btn.every(b => b.x >= F.x0 && b.x + b.w <= F.x1 && b.y >= F.y0 && b.y + b.h <= F.y1) };
    }
    G.summary = null; HD.quitToTitle();
    return out;
  });
  check('summary 0.97.47: lines never overlap, ≥ 24 px between the boons and New Run, buttons on the floor',
    Object.values(sumL).every(o => o.gapAbove >= 24 && o.rowsOk && o.hint && o.title && o.buttons), sumL);

  // --- HUD (0.88): one row in the bottom wall, boons from the centre, outside click closes the box ----
  await page.evaluate(() => { const G = HD.G; HD.Save.reset(); HD.newRun(7); G.state = 'play'; HD.setGod(true); HD.setBot(false);
    G.boons = HD.BOONS.filter(b => !isSlotted(b.id)).slice(0, 15).map((b, i) => ({ id: b.id, rarity: i % 3, mult: 1 })); recalcStats();   // 0.97.58: the bar holds passives and combos only
    HD.step(30); G.boonsExpanded = false; HD.renderOnce(); });
  const hud = await page.evaluate(() => { const F = HD.CONFIG.arena.floor, u = HD.G.boonUi;
    return { chip: u && u.chip, inStrip: !!u && u.chip.y >= F.y1 && u.chip.y + u.chip.h <= 720 && u.chip.x + u.chip.w <= F.x1 && u.chip.x >= 640 }; });
  await page.evaluate(() => { HD.G.boonsExpanded = true; HD.renderOnce(); });
  const pr = await page.evaluate(() => HD.G.boonUi.panel);
  await page.mouse.click(pr.x + 20, pr.y + 40); hud.insideKeeps = await page.evaluate(() => HD.G.boonsExpanded);
  await page.mouse.click(300, 300); hud.outsideCloses = await page.evaluate(() => !HD.G.boonsExpanded);
  check('HUD: boon bar in the bottom wall right of centre, expanded box closes on an outside click', hud.inStrip && hud.insideKeeps && hud.outsideCloses, hud);
  // 0.97.12 (Maciej): the HUD box keeps its width when Bloodrush stacks come and go; slot glyphs / badges render on cards
  const hudw = await page.evaluate(() => {
    const G = HD.G; HD.Save.reset(); HD.newRun(9); G.state = 'play'; HD.step(5);
    G.boons = [{ id: 'bloodrush', rarity: 3, mult: 1 }]; recalcStats(); const p = G.player;
    p.rushT = 0; p.rush = 0; HD.renderOnce(); const a = HUD_BOX.left;
    p.rushT = 2; p.rush = 5; HD.renderOnce(); const b = HUD_BOX.left;
    let ex = null;
    try {
      G.boons = [{ id: 'searing_edge', rarity: 0, mult: 1 }, { id: 'live_wire', rarity: 0, mult: 1 }]; recalcStats();
      G.boonOffer = { cards: [markReplace({ id: 'heavy_hand', rarity: 0, mult: 1 }), { id: 'live_wire', rarity: 1, mult: 1.6, upgrade: 0 }, { id: 'superconductor', rarity: 3, mult: 1 }], onDone: null, t: 5 }; G.state = 'boon'; HD.renderOnce();
      G.boonOffer = { cards: [{ id: 'soul_drain', rarity: 0, mult: 1 }, { id: 'hoarfrost', rarity: 0, mult: 1 }, { id: 'live_wire', rarity: 0, mult: 1, aug: 'spark_gap' }], onDone: null, t: 5 }; HD.renderOnce();
    } catch (e) { ex = String(e); }
    G.boonOffer = null; G.state = 'play';
    return { same: a === b, a, b, ex };
  });
  check('HUD (0.97.12): the left box keeps its width when Bloodrush stacks change; cards with slot glyphs, upgrade / combo badges and the REPLACES stack render', hudw.same && !hudw.ex, hudw);

  // --- side view (0.89): shots leave the drawn weapon, swings and spawns render ----------------
  const muzzle = await page.evaluate(() => {
    const G = HD.G, out = {};
    try {
      HD.Save.reset(); HD.newRun(7); G.state = 'play'; HD.setGod(true); HD.setBot(false);
      HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(30); HD.killAll(); G.spawns.length = 0; G.projectiles.length = 0; G.hazards.length = 0;
      const p = G.player; p.x = p.px = 640; p.y = p.py = 360;
      const bc = makeEnemy('bonecaller', 640, 160), fc = makeEnemy('flarecaster', 900, 360);
      for (const e of [bc, fc]) { e.px = e.x; e.py = e.y; e.age = 5; e.fireT = 99; G.enemies.push(e); }
      bc.state = 'aim'; bc.t = bc.def.cfg.aimTime - 0.02; bc.aimDir = Math.PI / 2;
      fc.state = 'cast'; fc.t = fc.def.cfg.castTime - 0.02; fc.face = Math.PI;
      HD.renderOnce(); HD.step(3);
      const pr = G.projectiles[0], lob = G.hazards.find(h => h.kind === 'lob');
      out.bolt = !!pr && pr.kind === 'bolt' && !!pr.vo; out.lobH = !!lob && lob.h0 > 0;
      for (let i = 0; i < 3; i++) for (const t of [0.02, 0.08, 0.15, 0.3]) { p.atk = { i, t, dir: 1, hit: true }; HD.renderOnce(); }
      p.atk = null; p.spec = { t: 0.2, dir: 0, speed: 0, done: true }; HD.renderOnce(); p.spec = null;
      G.spawns.push({ type: 'hexer', x: 400, y: 400, t: 0.4, dur: 0.8 }); HD.renderOnce();
      out.ok = true;
    } catch (err) { out.ex = String(err); }
    return out;
  });
  check('side view: bolts and lobs start at the drawn bow / ladle, blade swings and spawn dial render', muzzle.ok && muzzle.bolt && muzzle.lobH, muzzle);

  // --- meta costs: upgrade list total stays in the 8-9 won-run range ----------------------
  const costTotal = await page.evaluate(() => Object.values(HD.CONFIG.meta.upgrades).flat().reduce((a, b) => a + b, 0));
  check('meta: full upgrade list costs 4200-8000 Embers (0.97.29, decision 001: about 5-8 runs of a good player at Pact 0)', costTotal >= 4200 && costTotal <= 8000, { costTotal });

  // --- regression: Second Chance firing inside the projectile loop --------------------------
  const revive = await page.evaluate(() => {
    const G = HD.G; HD.Save.reset(); HD.Save.data.embers = 999; HD.buyUpgrade('secondchance');
    HD.newRun(5); G.state = 'play'; HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(10); HD.setGod(false); HD.setBot(false);
    const p = G.player; p.hp = 1; p.invulnT = 0; p.hurtT = 0;
    G.projectiles.push({ x: 200, y: 200, px: 200, py: 200, vx: 0, vy: 1, hitR: 6, vr: 7, dmg: 10, life: 3, age: 0.5 });
    for (let i = 0; i < 4; i++) { const a = i * 1.6; G.projectiles.push({ x: p.x + Math.cos(a) * 6, y: p.y + Math.sin(a) * 6, px: p.x, py: p.y, vx: 1, vy: 0, hitR: 6, vr: 7, dmg: 10, life: 3, age: 0.5 }); }
    let ex = null; try { HD.step(30); } catch (e) { ex = String(e); }
    return { ex, revived: G.revivesLeft === 0 && G.state === 'play' };
  });
  check('regression: revive inside projectile loop does not crash', !revive.ex && revive.revived, revive);

  // --- 0.97.46: the run snapshot (07f): every room of a run rebuilt in a fresh page equals the live room; Continue / Abandon; leave prompt ---
  {
    // the live run: a hook after every enterRoom records the snapshot and a dump of G (everything JSON-able) and the player
    const FP = () => {
      const G = HD.G, skip = new Set(['pauseAsk', 'tutorial', 'clock', 'toasts', 'resumes', 'particles', 'texts', 'ambient', 'fade', 'hsWindow', 'hsSpent', 'boonUi', 'hubFlash', 'state',
        'suspendAsk', 'suspendConfirm', 'player', 'stats', 'rng', 'ws', 'hover', 'sliderDrag', 'settingsOpen', 'shardFlash', 'bot', 'god', 'timeScale', 'labOpen',
        'boonsExpanded', 'goalsOpen', 'noParry', 'hurtSrc', 'variantFirst', 'variantNew', 'hitstop', 'trauma', 'lastKillX', 'lastKillY', 'hubConfirm', 'weekOpen', 'pactOpen', 'classOpen', 'decoyPass', 'decoy', 'allies', 'rains', 'pactRecord', 'pactHover', 'weekBest', 'weekTry']);   // UI, feel, end-of-run and one-call flags
      const g = {};
      for (const k of Object.keys(G)) { if (skip.has(k)) continue; try { const s = JSON.stringify(G[k]); if (s !== undefined && s.length < 200000) g[k] = s; } catch (e) { /* not JSON-able */ } }
      const p = {}; for (const k in G.player) { const v = G.player[k]; if (k === 'hpLag' || k === 'hpLagDelay') continue; try { p[k] = JSON.stringify(v); } catch (e) { /* skip */ } }
      return { g, p, stats: JSON.stringify(G.stats), rng: G.rng.s, ws: G.ws ? [G.ws.map.s, G.ws.waves.s] : null, logRooms: RunLog.cur ? RunLog.cur.rooms.length : -1, logPicks: RunLog.cur ? RunLog.cur.picks.length : -1 };
    };
    // two runs: Blade with hub upgrades; Staff with the Glyphs variant and Pact ranks (Deadline, Horde, Anointed, Lords)
    for (const cfg of [{ seed: 31 }, { seed: 32, staff: true }]) {
    const live = await page.evaluate(([src, cfg]) => {
      const G = HD.G, FP = eval(src); HD.Save.reset(); HD.Pact.reset(); localStorage.removeItem(HD.Suspend.key); HD.Suspend.cached = undefined;
      HD.Save.data.embers = 2000; HD.buyUpgrade('might'); HD.buyUpgrade('vigor'); HD.buyUpgrade('purse');
      if (cfg.staff) { HD.Save.data.embers = 5000; HD.buyUpgrade('sorcery'); HD.setWeapon('staff'); HD.Save.data.variants = { staff: 'glyphs' }; HD.Pact.data.best.staff = { lv: 2, t: 900 };
        HD.Save.data.stats.wins = 1; for (const [id, r] of [['deadline', 2], ['horde', 1], ['anointed', 1], ['lords', 1], ['drought', 1]]) HD.setPactRank(id, r); }
      const orig = window.enterRoom, out = [];
      window.enterRoom = function (d, r) { orig(d, r); if (!r && G.state !== 'complete') out.push({ kind: G.room.kind, b: G.biome, snap: localStorage.getItem(HD.Suspend.key), fp: FP() }); };
      try {
        HD.newRun(cfg.seed); G.state = 'play'; HD.setGod(true); HD.setBot(true, 0.25);
        for (let i = 0; i < 60 * 1500 && G.state !== 'complete'; i++) HD.step(1);
      } finally { window.enterRoom = orig; }
      const r = { out, end: G.state, left: localStorage.getItem(HD.Suspend.key), weapon: G.weapon, variant: G.variant, pact: G.pactLevel };
      HD.Pact.reset(); return r;
    }, ['(' + FP.toString() + ')', cfg]);
    check(`resume (seed ${cfg.seed}): a snapshot at every room entry, none after the win`, live.end === 'complete' && live.out.length > 25 && live.out.every(o => o.snap) && live.left === null && (!cfg.staff || (live.weapon === 'staff' && live.variant === 'glyphs' && live.pact > 0)),
      { end: live.end, rooms: live.out.length, left: !!live.left, weapon: live.weapon, variant: live.variant, pact: live.pact });
    // rebuild each room in a fresh page from its snapshot
    const pg = await ctx.newPage(); const pgErr = []; pg.on('pageerror', e => pgErr.push(e.message));
    const diffs = []; let rebuilt = 0, fin = null; const mid = Math.floor(live.out.length / 2);
    for (let i = 0; i < live.out.length; i++) {
      const o = live.out[i];
      await pg.goto(FILE + '?seed=5'); await pg.evaluate(s => localStorage.setItem('hollowdeep.run.v1', s), o.snap); await pg.reload(); await pg.waitForTimeout(60);
      const r = await pg.evaluate(([src, finish]) => {
        const FP = eval(src); HD.setManual(true); const ask = HD.G.suspendAsk;
        HD.setGod(true); HD.setBot(true, 0.25); const ok = HD.Suspend.resume();
        const r = { ask, ok, fp: FP(), state: HD.G.state, resumes: HD.G.resumes, logRes: RunLog.cur && RunLog.cur.resumes };
        if (finish) {   // one resumed run is played to the end: it wins, the log files it once, with resumes 1
          const n0 = RunLog.load().length;
          for (let i = 0; i < 60 * 1500 && HD.G.state !== 'complete'; i++) HD.step(1);
          const runs = RunLog.load(), last = runs[runs.length - 1];
          r.finish = { end: HD.G.state, n: runs.length - n0, result: last && last.result, resumes: last && last.resumes, rooms: last && last.rooms.length };
        }
        return r;
      }, ['(' + FP.toString() + ')', i === mid]);
      if (!r.ok || !r.ask) { diffs.push({ i, kind: o.kind, ok: r.ok, ask: r.ask }); continue; }
      const d = [];
      for (const k of new Set([...Object.keys(o.fp.g), ...Object.keys(r.fp.g)])) if (o.fp.g[k] !== r.fp.g[k]) d.push('G.' + k + (process.env.RESUME_DEBUG ? '=' + String(o.fp.g[k]).slice(0, 80) + ' / ' + String(r.fp.g[k]).slice(0, 80) : ''));
      for (const k of new Set([...Object.keys(o.fp.p), ...Object.keys(r.fp.p)])) if (o.fp.p[k] !== r.fp.p[k]) d.push('p.' + k);
      for (const k of ['stats', 'rng', 'logRooms', 'logPicks']) if (JSON.stringify(o.fp[k]) !== JSON.stringify(r.fp[k])) d.push(k);
      if (JSON.stringify(o.fp.ws) !== JSON.stringify(r.fp.ws)) d.push('ws');
      if (r.resumes !== 1 || r.logRes !== 1) d.push('resumes');
      if (r.finish) fin = r.finish;
      if (d.length) diffs.push({ i, kind: o.kind, b: o.b, d: d.slice(0, 16) }); else rebuilt++;
    }
    await pg.close();
    check(`resume (seed ${cfg.seed}): every room rebuilt from its snapshot equals the live room (G, player, stats, RNG, log)`, rebuilt === live.out.length && !pgErr.length, { rebuilt, of: live.out.length, diffs: diffs.slice(0, 4), errors: pgErr.slice(0, 2) });
    check(`resume (seed ${cfg.seed}): a run resumed mid-way plays to the win, logged once with resumes 1`, fin && fin.end === 'complete' && fin.n === 1 && fin.result === 'win' && fin.resumes === 1 && fin.rooms >= 25, fin);   // the bot's route may differ after the resume (its own RNG)
    }

    // Weekly run: the week's room streams come back, the record notes the resume
    const wk = await page.evaluate(() => {
      const G = HD.G; HD.Save.reset(); HD.Pact.reset(); localStorage.removeItem(HD.CONFIG.week.key); HD.Week.load(); HD.Save.data.stats.wins = 1;
      HD.startWeekly(); if (!G.week) return { week: false };
      HD.setGod(true); HD.setBot(true, 0.25);
      for (let i = 0; i < 60 * 120 && G.combatCleared < 2; i++) HD.step(1);
      const snap = HD.Suspend.read(), room = G.room.kind, doors = JSON.stringify(G.doors), arena = JSON.stringify(G.arena.obstacles), wsMap = G.ws.map.s;
      // as if the page went away: resume into a messed-up G
      HD.Suspend.cached = undefined; G.week = null; G.pact = {}; G.boons = []; G.offerN = 99;
      HD.Suspend.resume();
      const same = JSON.stringify(G.doors) === doors && JSON.stringify(G.arena.obstacles) === arena && G.room.kind === room && G.week && G.week.id === snap.g.week.id;
      G.player.hp = 0; G.player.dead = true; HD.setGod(false); HD.setBot(false); bankRun(false);
      const rec = HD.Week.of(G.week.id); HD.goHub();
      return { week: true, same, rec: rec && rec.best, left: HD.Suspend.read() };
    });
    check('resume: a Weekly run rebuilds its room, the record notes the resume', wk.week && wk.same && wk.rec && wk.rec.resumes === 1 && wk.left === null, wk);
  }
  {
    // the shrine banks at once: the snapshot taken at the Threshold door must not hand the Embers back
    const sh = await page.evaluate(() => {
      const G = HD.G; HD.Save.reset(); HD.newRun(41); G.state = 'play'; HD.setGod(true); HD.setBot(true, 0.25);
      for (let i = 0; i < 60 * 900 && G.room.kind !== 'interlude'; i++) HD.step(1);
      if (G.room.kind !== 'interlude') return { reached: false };
      G.runEmbers = 300; const bank0 = HD.Save.data.embers; bankAtShrine(); const bank1 = HD.Save.data.embers;
      HD.Suspend.cached = undefined; HD.Suspend.resume(); bankAtShrine();
      return { reached: true, banked: bank1 - bank0, again: HD.Save.data.embers - bank1, carried: G.runEmbers, shrines: RunLog.cur.shrines && RunLog.cur.shrines.length };
    });
    check('resume: Embers banked at the shrine are not banked again after a resume', sh.reached && sh.banked === 300 && sh.again === 0 && sh.carried === 0 && sh.shrines === 1, sh);
    // death and the Lab: no snapshot to resume
    const dl = await page.evaluate(() => {
      const G = HD.G; HD.Save.reset(); HD.newRun(42); G.state = 'play'; HD.step(30);
      const had = !!HD.Suspend.read(); G.player.hp = 1; G.revivesLeft = 0; G.god = false; G.bot = false; hurtPlayer(50, G.player.x, G.player.y - 40);
      return { had, dead: G.player.dead, left: HD.Suspend.read() };
    });
    check('resume: a death removes the snapshot', dl.had && dl.dead && dl.left === null, dl);
  }
  {
    // the title: Continue (Enter), Abandon (two clicks, half the Embers, log 'abandon'), another build's snapshot (give up only)
    const pg = await ctx.newPage(); const pgErr = []; pg.on('pageerror', e => pgErr.push(e.message));
    await pg.goto(FILE + '?seed=5');
    const mk = async (v) => {
      await pg.evaluate(v => { HD.Save.reset(); localStorage.removeItem(RunLog.key); RunLog.n = -1; const G = HD.G; HD.newRun(43); G.state = 'play'; HD.step(20); G.runEmbers = 101;
        HD.Suspend.save(G.room.kind === 'combat' ? { kind: 'combat', reward: G.room.reward } : { kind: G.room.kind });
        if (v) { const s = HD.Suspend.read(); s.v = v; HD.Suspend.write(s); } RunLog.checkpoint(); HD.noLeaveGuard(true); }, v || null);
      await pg.reload(); await pg.waitForTimeout(150);
    };
    await mk();
    const t1 = await pg.evaluate(() => ({ state: HD.G.state, ask: HD.G.suspendAsk, btn: UI.buttons.length, quitLog: RunLog.load().length }));
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(100);
    const t2 = await pg.evaluate(() => ({ state: HD.G.state, resumes: HD.G.resumes, inRun: HD.runInProgress() }));
    check('resume: the title offers the run, Enter continues it', t1.state === 'title' && t1.ask && t1.btn === 2 && t1.quitLog === 0 && t2.state === 'play' && t2.resumes === 1 && t2.inRun, { t1, t2 });
    await mk();
    const btn = id => pg.evaluate(() => UI.buttons.map(b => [b.x, b.y, b.w, b.h]));
    const b1 = await btn(); const q = b1[1];
    await pg.mouse.click(q[0] + q[2] / 2, q[1] + q[3] / 2); await pg.waitForTimeout(80);
    const mid = await pg.evaluate(() => ({ state: HD.G.state, has: HD.Suspend.has() }));
    await pg.mouse.click(q[0] + q[2] / 2, q[1] + q[3] / 2); await pg.waitForTimeout(80);
    const ab = await pg.evaluate(() => { const r = RunLog.load(); return { state: HD.G.state, has: HD.Suspend.has(), embers: HD.Save.data.embers, runs: HD.Save.data.stats.runs, log: r.length && r[r.length - 1].result, player: !!HD.G.player }; });
    const inFloor = b1.every(([x, y, w, h]) => x >= 40 && x + w <= 1240 && y >= 64 && y + h <= 656);
    check('resume: Abandon on the title asks twice, keeps half the carried Embers, logs abandon', mid.has && ab.state === 'title' && !ab.has && ab.embers === 50 && ab.runs === 1 && ab.log === 'abandon' && !ab.player && inFloor, { mid, ab, inFloor });
    await mk('0.0.1');
    const ov = await pg.evaluate(() => ({ fits: HD.Suspend.fits(), btn: UI.buttons.length }));
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(60);
    const ov2 = await pg.evaluate(() => ({ state: HD.G.state, has: HD.Suspend.has() }));
    const b2 = await btn(); const q2 = b2[0];
    await pg.mouse.click(q2[0] + q2[2] / 2, q2[1] + q2[3] / 2); await pg.mouse.click(q2[0] + q2[2] / 2, q2[1] + q2[3] / 2); await pg.waitForTimeout(80);
    const ov3 = await pg.evaluate(() => { const r = RunLog.load(); return { state: HD.G.state, has: HD.Suspend.has(), embers: HD.Save.data.embers, log: r.length && r[r.length - 1].result }; });
    check('resume: a snapshot from another build is never loaded, giving it up keeps half', !ov.fits && ov.btn === 1 && ov2.state === 'title' && ov2.has && !ov3.has && ov3.embers === 50 && ov3.log === 'quit', { ov, ov2, ov3 });
    // the leave prompt: mid-run Back / closing asks; right after F5 / Ctrl+R it does not; the hub never asks
    let dialogs = 0; pg.on('dialog', d => { if (d.type() === 'beforeunload') dialogs++; d.accept().catch(() => {}); });
    await mk(); await pg.mouse.click(640, 300); await pg.keyboard.press('Enter'); await pg.waitForTimeout(100);
    await pg.goto(FILE + '?seed=6'); await pg.waitForTimeout(150);
    const d1 = dialogs;
    await pg.mouse.click(640, 300); await pg.keyboard.press('Enter'); await pg.waitForTimeout(100);   // Continue again (the snapshot survived)
    const again = await pg.evaluate(() => HD.G.state);
    await pg.keyboard.press('F5'); await pg.reload(); await pg.waitForTimeout(150);
    const d2 = dialogs;
    await pg.evaluate(() => { HD.Suspend.clear(); HD.goHub(); }); await pg.mouse.click(640, 300);
    await pg.goto(FILE + '?seed=7'); await pg.waitForTimeout(100);
    check('resume: leaving mid-run asks, F5 does not, the hub does not', d1 === 1 && again === 'play' && d2 === 1 && dialogs === 1 && !pgErr.length, { d1, again, d2, d3: dialogs, errors: pgErr.slice(0, 2) });
    await pg.close();
    await page.evaluate(() => { HD.Suspend.clear(); HD.Save.reset(); });
  }

  // --- full run: every biome and boss (god mode) ---------------------------------------------
  const HD_TOTAL_CHAMBERS = await page.evaluate(() => TOTAL_CHAMBERS), HD_BOSSES = await page.evaluate(() => HD.CONFIG.biomes.filter(b => b.boss).length);
  const full = await page.evaluate(() => {
    const G = HD.G; HD.Save.reset(); HD.newRun(77); G.state = 'play'; HD.setGod(true); HD.setBot(true, 0.25);
    const rooms = []; let room = null;
    for (let i = 0; i < 60 * 1500 && G.state !== 'complete'; i++) { HD.step(1); if (G.room !== room) { room = G.room; rooms.push(G.room.kind); } }
    return { end: G.state, cleared: G.combatCleared, bosses: G.bossesSlain, minutes: +(G.time / 60).toFixed(1), interlude: rooms.includes('interlude'),
      left: G.state === 'complete' ? undefined : { room: G.room.kind, phase: G.room.phase, wave: G.wave + '/' + G.waveCount, spawns: G.spawns.length, foes: G.enemies.map(e => e.type + ':' + e.state + '@' + Math.round(e.x) + ',' + Math.round(e.y)), player: [Math.round(G.player.x), Math.round(G.player.y)], pickups: G.pickups.map(k => k.kind) } };
  });
  check('full run: all chambers, every boss, Threshold, victory', full.end === 'complete' && full.cleared === HD_TOTAL_CHAMBERS && full.bosses === HD_BOSSES && full.interlude, full);
  // the Staff (0.96) through the whole run too: bolts, runes, every boss (god mode, bot)
  const fullStaff = await page.evaluate(() => {
    const G = HD.G; HD.Save.reset(); HD.Save.data.embers = 500; HD.buyUpgrade('sorcery'); HD.setWeapon('staff');
    HD.newRun(78); G.state = 'play'; HD.setGod(true); HD.setBot(true, 0.25);
    let runes = 0, maxRunes = 0;
    for (let i = 0; i < 60 * 1500 && G.state !== 'complete'; i++) { const n = G.runes.length; HD.step(1); if (G.runes.length > n) runes++; maxRunes = Math.max(maxRunes, G.runes.length); if (i % 600 === 0) HD.renderOnce(); }
    HD.Save.reset();
    return { end: G.state, weapon: G.weapon, cleared: G.combatCleared, bosses: G.bossesSlain, minutes: +(G.time / 60).toFixed(1), runes, maxRunes };
  });
  check('full run with the Staff: victory, runes cast', fullStaff.end === 'complete' && fullStaff.weapon === 'staff' && fullStaff.bosses === HD_BOSSES && fullStaff.runes > 20, fullStaff);

  // --- fuzz: random keys / clicks / deaths, check invariants -------------------------------
  const fuzz = await page.evaluate(() => {
    const G = HD.G; HD.Save.reset(); HD.Save.data.embers = 5000; for (const u of HD.UPGRADES) for (let i = 0; i < 5; i++) HD.buyUpgrade(u.id);
    HD.quitToTitle();
    let seed = 4242; const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    const keys = ['Escape', 'Enter', 'Digit1', 'Digit2', 'Digit3', 'KeyR', 'Space', 'KeyW'];
    const issues = {}; const add = k => issues[k] = (issues[k] || 0) + 1; let ex = null;
    for (let i = 0; i < 30000 && !ex; i++) {
      try {
        const r = rnd();
        if (r < 0.004) window.dispatchEvent(new KeyboardEvent('keydown', { code: keys[(rnd() * keys.length) | 0] }));
        else if (r < 0.008) { const x = rnd() * 1280, y = rnd() * 720; for (const t of ['mousemove', 'mousedown', 'mouseup']) window.dispatchEvent(new MouseEvent(t, { clientX: x, clientY: y, button: 0 })); }
        else if (r < 0.0085 && G.state === 'play') { G.player.hp = 1; G.player.invulnT = 0; G.player.hurtT = 0; }
        if ((G.state === 'title' || G.state === 'hub') && rnd() < 0.01) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' }));
        HD.setBot(true); HD.step(1); if (i % 10 === 0) HD.renderOnce();
      } catch (e) { ex = String(e && e.stack || e).slice(0, 300); }
      if (['play', 'pause', 'boon', 'dead', 'complete'].includes(G.state) && !G.player) add('run state without player');
      if (G.state === 'boon' && !G.boonOffer) add('boon without offer');
      if (G.state === 'play' && G.player && !Number.isFinite(G.player.x + G.player.y + G.player.hp)) add('NaN player');
    }
    return { ex, issues };
  });
  check('fuzz: 30k frames of random input, no exceptions or broken states', !fuzz.ex && !Object.keys(fuzz.issues).length, fuzz);

  // --- 0.97.26: the Lab (?lab=1): isolation, stage jumps, builds, the bench --------------------
  {
    const lp = await ctx.newPage(); const lerr = []; lp.on('pageerror', e => lerr.push(e.message));
    await lp.goto(FILE + '?lab=1'); await lp.waitForTimeout(250);
    const lab = await lp.evaluate(() => {
      const G = HD.G, o = {}; HD.setManual(true);
      HD.Save.reset(); HD.Save.data.embers = 777; HD.Save.data.stats.wins = 1; HD.Save.write();
      HD.setPactRank('horde', 2); HD.setWeapon('blade');
      const strip = d => { const c = JSON.parse(JSON.stringify(d)); delete c.settings; return JSON.stringify(c); };
      HD.Suspend.clear();   // 0.97.46: a Lab run never leaves a run snapshot (07f)
      const save0 = strip(HD.Save.data), log0 = localStorage.getItem('hollowdeep.log.v1'), pact0 = localStorage.getItem('hollowdeep.pact.v1');
      const lab0 = HD.RunLog.countLab();
      // every stage lands in its room with a build of the right size, the Pact screen's ranks, and the first chamber dropped from the log
      o.stages = HD.LAB_STAGES.map((st, i) => {
        HD.labStart({ mode: 'play', stage: st, weapon: 'blade', hp: 0.5, seed: 4100 + i });   // 0.97.92 (#138): fixed seeds, the generated build no longer varies run to run
        const p = G.player, c = HD.RunLog.cur;
        const ok = G.biome === st.b && G.room.kind === (st.at === 'boss' ? 'boss' : 'interlude') && G.combatCleared === (st.at === 'boss' ? 6 * (st.b + 1) : 6 * st.b)
          && Math.abs(p.hp - Math.round(p.maxHp * 0.5)) <= 1 && G.pact.horde === 2 && c.rooms.length === 1 && c.picks.length === 0 && !!c.lab && c.lab.picks.length >= 3 * (st.at === 'boss' ? st.b + 1 : st.b)
          && G.bossTimes.length === st.b && G.bossesSlain === st.b;
        HD.step(30);
        return ok ? 1 : `${st.at}${st.b}: biome ${G.biome} ${G.room.kind} cleared ${G.combatCleared} hp ${p.hp}/${p.maxHp} rooms ${c.rooms.length} gen ${c.lab.picks.length}`;
      });
      // a death in a Lab run: logged in the lab log, nothing banked; Run again repeats the stage
      G.runEmbers = 50; HD.G.player.hp = 1; G.god = false; HD.G.revivesLeft = 0;
      playerDie();
      o.died = G.state === 'dead' && HD.Save.data.embers === 777 && HD.Save.data.stats.runs === 0;
      HD.startGame(); o.again = !!G.lab && G.room.kind === 'boss' && G.biome === 3 && G.state === 'play';
      HD.abandonRun();
      o.hub = G.state === 'hub' && G.lab === null && G.labOpen === true;
      // a logged run's build comes back (picks before the stage only; a swap carries as many augments as it had)
      const run = { v: '0.97.25', date: '2026-01-01T10:00:00.000Z', weapon: 'blade', log: 2, upgrades: { vigor: 1 }, result: 'win',
        rooms: [{ b: 0, kind: 'combat', reward: 'boon', clearT: 5 }, { b: 0, kind: 'combat', reward: 'maxhp', clearT: 5 }, { b: 0, kind: 'boss' }, { b: 1, kind: 'interlude' }, { b: 1, kind: 'combat', reward: 'boon', clearT: 5 }],
        picks: [{ room: 0, took: 1, offered: ['vitality:C', 'searing_edge:R', 'brittle:C'] }, { room: 1, took: 0, offered: ['searing_edge/wildfire:A', 'x:C'] },
          { room: 1, took: 2, offered: ['a:C', 'b:C', 'searing_edge:E+'] }, { room: 1, took: 0, offered: ['frostbite:C>searing_edge^1'] }, { room: 3, took: 0, offered: ['brittle:R'] }, { room: 4, took: 0, offered: ['vitality:E'] }] };
      localStorage.setItem('hollowdeep.log.v1', JSON.stringify([run])); HD.RunLog.n = -1;
      o.found = HD.labRunsFor({ b: 0, at: 'boss' }, 'blade').length === 1 && HD.labRunsFor({ b: 0, at: 'boss' }, 'bow').length === 0 && HD.labRunsFor({ b: 2, at: 'boss' }, 'blade').length === 0;
      HD.labStart({ mode: 'play', stage: { b: 1, at: 'start' }, weapon: 'blade', hp: 1, run, upgrades: run.upgrades });
      o.replay = G.boons.map(b => b.id + ':' + b.rarity + (b.augs || []).map(a => '/' + a).join('')).join(' ');
      o.replayHp = G.player.maxHp;   // 100 + vigor + one max-HP door
      HD.abandonRun();
      localStorage.setItem('hollowdeep.log.v1', log0); HD.RunLog.n = -1;
      // the bench: six fixed scenes in a row with the bot in god mode, then the hub; bot and god off again
      HD.CONFIG.lab.bench.forEach(sc => { sc.keepT = sc.t; sc.t = 3; });
      HD.labBench('quick'); let steps = 0; const seen = [];
      while (HD.Lab.bench && steps < 60 * 120) { if (G.state === 'boon') HD.pickBoon(0); HD.step(1); HD.labTick(); steps++; if (HD.Lab.bench && !seen.includes(HD.Lab.bench.i)) seen.push(HD.Lab.bench.i); }
      HD.CONFIG.lab.bench.forEach(sc => { sc.t = sc.keepT; delete sc.keepT; });
      const lb = HD.Lab.lastBench;
      o.bench = !!lb && lb.done && lb.results.length === HD.CONFIG.lab.bench.length && seen.length === HD.CONFIG.lab.bench.length && G.state === 'hub' && !G.bot && !G.god && G.lab === null;
      o.labLog = HD.RunLog.countLab() - lab0;
      o.untouched = strip(HD.Save.data) === save0 && localStorage.getItem('hollowdeep.log.v1') === log0 && localStorage.getItem('hollowdeep.pact.v1') === pact0 && localStorage.getItem('hollowdeep.run.v1') === null;
      // the Lab screen: every button on the floor or the bottom wall strip; the hub's Lab button only with ?lab=1
      G.labOpen = true; HD.renderOnce();
      o.buttons = HD.UI.buttons.every(b => b.x >= 40 && b.x + b.w <= 1240 && b.y >= 64 && b.y + b.h <= 656);
      localStorage.removeItem('hollowdeep.lab.v1'); HD.clearPact(); HD.Save.reset();
      return o;
    });
    await lp.close();
    const plain = await page.evaluate(() => { HD.goHub(); HD.renderOnce(); return { on: HD.LAB_ON, n: HD.UI.buttons.length, lab: HD.G.lab, open: !!HD.G.labOpen }; });
    check('lab (0.97.26): every stage lands right with the Pact screen\'s ranks and HP on arrival; a death banks nothing, Run again repeats the stage; a logged build replays (picks before the stage, swap carry, max-HP doors, its upgrades); the bench plays all scenes then frees bot/god; save, run log and Pact untouched; no Lab without ?lab=1',
      lab.stages.every(x => x === 1) && lab.died && lab.again && lab.hub && lab.found && lab.replay === 'frostbite:0/lingering_frost' && lab.replayHp === 100 + 10 + 25
        && lab.bench && lab.labLog >= 6 + 7 && lab.untouched && lab.buttons && !plain.on && plain.lab === null && !plain.open && !lerr.length,
      { ...lab, plain, lerr: lerr.slice(0, 2) });
  }

  // --- 0.97.56 (D3, HD-011 / HD-003): bot personas, the calibration log (07g), the batch runner -----------------
  {
    // 0.97.57: in a fresh page (night 2026-10-23: in the shared page the clumsy run once came out without a swing-armour hit, state left by earlier checks)
    const dp = await ctx.newPage(); await dp.goto(FILE + '?seed=5'); await dp.evaluate(() => localStorage.clear()); await dp.reload(); await dp.waitForTimeout(200);
    const d3 = await dp.evaluate(() => {
      const G = HD.G, B = HD.Bot; HD.setManual(true);
      // the default persona never draws; a persona's miss rolls come from its own stream (not G.rng, not Bot.rng)
      const def = HD.setPersona(); const g0 = G.rng && G.rng.s, b0 = B.rng.s;
      const fake = { state: 'windup', t: 0.3 }; let seenDef = true; for (let i = 0; i < 50; i++) seenDef = seenDef && B.sees({ state: 'windup', t: i });
      const noDraw = seenDef && B.missRng === null && B.rng.s === b0 && (!G.rng || G.rng.s === g0) && def.name === 'expert' && def.miss === 0 && def.uptime === 1;
      HD.setPersona({ name: 'm50', miss: 0.5, seed: 3 }); const m0 = B.missRng.s;
      let missed = 0; const objs = Array.from({ length: 200 }, (_, i) => ({ state: 'windup', t: 0.1 }));
      for (const o of objs) missed += !B.sees(o);
      const again = objs.every(o => B.sees(o) === B.sees(o));   // one roll per telegraph: asking again gives the same answer
      fake.state = 'windup_a'; const fold = B.sees(fake) === B.sees(Object.assign(fake, { state: 'windup_w' }));   // wind-up and its active part: one telegraph
      const ownStream = B.missRng.s !== m0 && B.rng.s === b0 && (!G.rng || G.rng.s === g0);
      // a short mortal Blade run with a clumsy persona: the log fields add up
      HD.Save.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; HD.clearPact();
      HD.setPersona({ name: 'clumsy', miss: 0.3, uptime: 0.6, seed: 5 }); HD.setWeapon('blade'); HD.newRun(321); G.state = 'play'; HD.setGod(false); HD.setBot(true);
      let off = 0, offLmb = 0;
      for (let i = 0; i < 60 * 240 && G.state !== 'dead' && G.state !== 'complete'; i++) {
        HD.step(1);
        if (G.state === 'play' && (G.runTime % 2) >= 1.25) { off++; if (B.src.lmb) offLmb++; }
      }
      HD.RunLog.closeRoom && HD.RunLog.cur && HD.RunLog.closeRoom();
      const rooms = (HD.RunLog.cur || HD.RunLog.load().slice(-1)[0]).rooms.filter(r => r.dur !== undefined);
      const bad = []; let hits = 0, arm = 0, tgHits = 0, tth = 0, up = 0, tgn = 0;
      const unattr = [], srcs = new Set(); let ovAll = 0;
      for (const r of rooms) {
        const hx = Object.values(r.hx || {}), h = Object.values(r.hits || {}).reduce((s, x) => s + x[0], 0);
        hits += h; arm += r.arm || 0;
        if (hx.reduce((s, x) => s + x[1], 0) !== r.dmg) bad.push('hx dmg ' + r.dmg);
        if (hx.reduce((s, x) => s + x[0], 0) !== h || (r.dc || [0, 0, 0, 0]).reduce((s, x) => s + x, 0) !== h) bad.push('hit counts');
        if ((r.arm || 0) !== hx.reduce((s, x) => s + x[2], 0)) bad.push('armour');
        if (h && (r.ov || []).reduce((s, x) => s + x, 0) !== h) bad.push('overlap');   // 0.97.93: one ov count per hit
        ovAll += (r.ov || []).slice(1).reduce((s, x) => s + x, 0);
        if (r.up) { up++; if (!(r.up[0] <= r.up[1])) bad.push('uptime'); }
        for (const a of Object.values(r.tg || {})) { tgn += a[0]; tgHits += a[3]; if (a[1] < a[2] + a[3] || a[0] < a[1]) bad.push('tg'); }
        tth += (r.tth || []).reduce((s, x) => s + x, 0);
        for (const k in (r.hx || {})) { const s0 = k.split('|')[0]; if (s0 === '' || s0 === '?' || s0 === 'undefined') unattr.push(k); else srcs.add(s0); }   // 0.97.90 (HD-090)
      }
      const out = { noDraw, missed, again, fold, ownStream, rooms: rooms.length, hits, arm, tgn, tgHits, tth, up, off, offLmb, bad: bad.slice(0, 4), state: G.state, unattr, srcs: srcs.size, ovAll };
      HD.setPersona(); HD.setBot(false); HD.setGod(false); HD.goHub && HD.goHub();
      return out;
    });
    await dp.close();
    check('D3 personas: the default persona draws nothing (no G.rng / Bot.rng / own stream); a miss persona rolls once per telegraph from its own stream, a wind-up and its active part are one telegraph',
      d3.noDraw && d3.missed > 60 && d3.missed < 140 && d3.again && d3.fold && d3.ownStream, d3);
    check('D3 personas: uptime 0.6 never attacks in the off part of its cycle', d3.off > 100 && d3.offLmb === 0, { off: d3.off, offLmb: d3.offLmb });
    check('calibration log (07g): per room the path / state rows add up to the damage and hits, dash charges to the hits, armour to its rows, the overlap counts to the hits (0.97.93); uptime <= fight time; telegraph counts consistent, every telegraph hit has a tell-to-hit time',
      d3.rooms > 3 && !d3.bad.length && d3.hits > 0 && d3.arm > 0 && d3.up > 0 && d3.tgn > 20 && d3.tth === d3.tgHits, d3);
    check('hurt source (0.97.90, HD-090): every hit on the player in a mortal bot run carries a src (no "?" in the run log)', d3.unattr.length === 0 && d3.srcs > 3, { unattr: d3.unattr.slice(0, 5), sources: d3.srcs });
    let det = '';
    try { det = require('child_process').execFileSync(process.execPath, [path.resolve(__dirname, '..', 'tools', 'botbatch.js'), '--check', '--seeds', '202', '--personas', '[{"name":"m20u70","miss":0.2,"uptime":0.7}]'], { encoding: 'utf8', timeout: 180000 }); } catch (e) { det = String(e.stdout || e.message); }
    check('botbatch: the same seed and persona twice in fresh pages give the same run log', /SAME/.test(det), det.trim().split('\n').pop());
  }

  // --- 0.97.90 (HD-008): Anointed costs 1 per rank; max Pact 27; the goal grid's last step is the max; Weekly ruleset 10; records keep their level ---
  {
    const an = await page.evaluate(() => {
      const P = HD.PACT, m = P.find(x => x.id === 'anointed'), max = P.reduce((s, x) => s + x.max * x.cost, 0);
      HD.Pact.reset(); HD.Save.data.stats.wins = 1; HD.clearPact(); HD.setPactRank('anointed', 3); HD.setPactRank('lords', 1);
      const lv = HD.pactLevel();
      HD.Pact.data.best.blade = { lv: 30, time: 900, ranks: { anointed: 3 }, v: '0.97.89', date: '' };   // a record won at the old price stays as won
      const kept = HD.weaponBest('blade').lv === 30;
      HD.clearPact(); HD.Pact.reset();
      return { cost: m.cost, max, lv, steps: HD.CONFIG.goals.steps.slice(-1)[0], ruleset: HD.CONFIG.week.ruleset, kept };
    });
    check('Anointed 0.97.90 (HD-008): 1 point per rank, max Pact 27, the last goal step = the max, Weekly ruleset 11, an older record keeps its level',
      an.cost === 1 && an.max === 27 && an.lv === 5 && an.steps === an.max && an.ruleset === 11 && an.kept, an);
  }

  // --- 0.97.91 (HD-089): the riposte row of the calibration log (guard age, press time, held, outcome); log only ---
  {
    const rp = await page.evaluate(() => {
      HD.Save.reset(); HD.newRun(31); G.state = 'play'; HD.setGod(false); HD.setBot(false);
      G.biome = 2; G.biomeCleared = 6; enterRoom({ kind: 'interlude' }); G.pickups.length = 0; G.room.phase = 'open';
      enterRoom({ kind: 'combat', reward: 'boon' });
      HD.killAll(); G.spawns.length = 0; G.waveCount = 99; G.waveDelay = 1e9; HD.step(2);
      const p = G.player; p.hp = p.maxHp = 9999; p.hurtT = 0; p.invulnT = 0;
      const k = makeEnemy('oathknight', 600, 300); k.age = 1; k.guardCd = 99; G.enemies.push(k);
      p.x = p.px = 690; p.y = p.py = 300; k.face = 0; k.state = 'guard'; k.t = 0.5;
      HD.step(1);                       // the log sees the guard (started about 0.52 s ago)
      Calib.press('a');                 // a fresh click now, long after the guard went up: greed, not a hidden commitment
      const hp0 = p.hp; hitEnemy(k, 20, { kind: 'attack', kx: -1, ky: 0, kb: 0 });
      HD.step(Math.ceil((k.def.cfg.riposteWindup + k.def.cfg.riposteTime) * 60) + 4);
      const rows = (HD.RunLog.room && HD.RunLog.room.rp) || [];
      return { rows, hurt: p.hp < hp0, wind: k.def.cfg.riposteWindup, onG: Object.keys(G).filter(x => /^rp|calib/i.test(x)) };
    });
    const r0 = rp.rows[0] || [];
    check('riposte log 0.97.91 (HD-089): one row per riposte with the guard age, the press time against the guard start, held, kind, outcome and wind-up; nothing on G',
      rp.rows.length === 1 && r0[0] === 'O' && Math.abs(r0[2] - 0.52) < 0.04 && Math.abs(r0[3] - 0.52) < 0.04 && r0[4] === 0 && r0[5] === null && r0[6] === 'a'
        && r0[7] === (rp.hurt ? 1 : 0) && rp.hurt && r0[9] === rp.wind && !rp.onG.length, rp);
  }

  // --- 0.97.57 (HD-012 bug pack): a Lab stage from a variant run starts with that variant (#111),
  // player shots are drawn from the bow / crystal (#2, #23), the Kiln's ember rain from its chimneys (#3) ------------------------------
  {
    const bp = await page.evaluate(() => {
      const G = HD.G, r = {}; HD.setManual(true);
      HD.Save.reset(); HD.clearPact(); HD.setGod(false); HD.setBot(false);   // a clean start (0.97.84: this used to come with the removed Copy result check)
      // #111: the Lab's run source picks the run's variant
      const keep = HD.RunLog.load(), L = HD.Lab.ui;
      const fake = (date, variant) => ({ v: VERSION, log: 2, date, weapon: 'staff', variant, result: 'win', picks: [], rooms: [{ b: 1, kind: 'interlude', hpIn: 80, maxHp: 100 }] });
      HD.RunLog.store([fake('2026-01-01T00:00:00.000Z', undefined), fake('2026-01-02T00:00:00.000Z', 'glyphs')]);
      HD.Save.data.weapon = 'staff'; Object.assign(L, { stage: 0, src: 'run', run: 0, variant: 0, varFor: '' }); labCache.key = '';
      drawLabScreen(); r.varRun = L.variant === 1;   // newest first: the Glyphs run
      L.run = 1; drawLabScreen(); r.baseRun = L.variant === 0;
      L.variant = 1; drawLabScreen(); r.keepsChoice = L.variant === 1;   // the toggle still overrides
      HD.RunLog.store(keep); labCache.key = ''; Object.assign(L, { stage: 6, src: 'gen', run: 0, variant: 0, varFor: '' }); HD.Save.data.weapon = 'blade';
      // #2 / #23: arrows and bolts carry the drawn offset once the player has been drawn
      for (const w of ['bow', 'staff']) {
        HD.Save.reset(); HD.Save.data.upgrades.arsenal = 1; HD.Save.data.upgrades.sorcery = 1; HD.setWeapon(w); HD.newRun(5); G.state = 'play'; HD.setGod(true); HD.killAll();
        Input.mouseX = G.player.x + 300; Input.mouseY = G.player.y; HD.step(20);   // 0.97.58: aim right on purpose (the sign of vo.y depends on the aim; it used to come from earlier checks)
        const q = G.player; G.arrows.length = 0; HD.renderOnce();
        if (w === 'bow') fireArrow(q, 0); else fireBolt(q, 0);
        const a = G.arrows[G.arrows.length - 1]; r[w] = !!(a && a.vo && a.vo.y < 0);
      }
      // #3: the Kiln's rain starts at a chimney top (h0 > 0) when the boss has been drawn
      HD.Save.reset(); HD.labStart({ mode: 'play', stage: { b: 1, at: 'boss' }, weapon: 'blade', seed: 3, hp: 1 }); HD.setGod(true); HD.step(400);
      const k = G.enemies.find(x => x.def && x.def.boss); G.banner = null; k.state = 'rain_w'; k.t = 5; k.rainLeft = 4; k.rainT = 0;
      for (let i = 0; i < 30; i++) { HD.renderOnce(); HD.step(1); }   // drawn before each step, as in play
      const lobs = G.hazards.filter(h => h.kind === 'lob' && /Kiln/.test(h.src || ''));
      r.kiln = lobs.length > 0 && lobs.every(h => h.h0 > 40);
      HD.setGod(false); HD.goHub && HD.goHub(); G.lab = null; HD.Save.reset();
      return r;
    });
    check('bug pack 0.97.57: a Lab stage from a Glyphs run defaults to Glyphs, a base run to base, the toggle still overrides (#111); arrows / bolts drawn from the bow / crystal (#2, #23); Kiln rain from the chimneys (#3)', Object.values(bp).every(v => v === true), bp);
  }

  // --- 0.97.62 (Maciej, HD-043): small hit-stops are off; the big moments (>= 0.1 s) still play ---
  {
    const r = await page.evaluate(() => { const G = HD.G, o = {};
      G.hitstop = 0; G.hsSpent = 0; G.hsWindow = -1e9;
      hitstop(HD.CONFIG.feel.hitstopHurt); hitstop(HD.CONFIG.feel.hitstopKill); hitstop(0.045); o.small = G.hitstop === 0;
      hitstop(0.22); o.big = G.hitstop === 0.22; G.hitstop = 0;
      return o; });
    check('hit-stop (0.97.62): taking a hit, a kill or a crit no longer holds the world; a player or boss death still does', r.small && r.big, r);
  }

  // --- 0.97.58 (Maciej, HD-042): rebindable controls, the Controls screen, the skill bar, pause = the build, the boss bar's multiplier ---
  {
    const cp = await ctx.newPage(); const cerr = [];
    cp.on('pageerror', e => cerr.push(e.message));
    await cp.goto(FILE + '?seed=5'); await cp.evaluate(() => localStorage.clear()); await cp.reload(); await cp.waitForTimeout(300);
    const r = {};
    // defaults and names
    Object.assign(r, await cp.evaluate(() => ({ def: binds('dash').join() === 'Space,Shift' && binds('attack')[0] === 'Mouse0' && binds('up').join() === 'KeyW,ArrowUp',
      names: keyName('Mouse2') === 'RMB' && keyName('Space') === 'SPACE' && keyName('ArrowUp') === '↑' && keyName(null) === '—' && keyName('Digit4') === '4' })));
    // 0.97.60: Begin goes to the hub only (the first-run hints replaced the one-time screen); title / pause / settings reach Controls; Esc closes; from Settings it returns there
    Object.assign(r, await cp.evaluate(() => {
      const G = HD.G, F = HD.CONFIG.arena.floor, o = {}; HD.setManual(true);
      beginFromTitle(); HD.renderOnce(); o.first = G.state === 'hub' && !G.controlsOpen;
      openControls(); HD.renderOnce(); o.onFloor = UI.buttons.length === 20 && UI.buttons.every(b => b.x >= F.x0 && b.y >= F.y0 && b.x + b.w <= F.x1 && b.y + b.h <= F.y1);
      closeControls();
      HD.quitToTitle(); HD.renderOnce(); const t = UI.buttons.find(b => b.x === 200 && b.y === 671); if (t) t.onClick(); HD.renderOnce(); o.title = G.controlsOpen; closeControls();
      HD.goHub(); openSettings(); HD.renderOnce(); const s = UI.buttons.find(b => b.x === 440 && b.w === 190); if (s) s.onClick(); HD.renderOnce(); o.fromSettings = G.controlsOpen && !G.settingsOpen;
      return o; }));
    await cp.keyboard.press('Escape'); r.escBack = await cp.evaluate(() => !HD.G.controlsOpen && HD.G.settingsOpen);
    await cp.evaluate(() => { HD.G.settingsOpen = false; });
    // rebinding with real key / mouse events: Attack -> J, a key taken from another action moves, Enter is fixed, Backspace clears, a mouse button binds
    await cp.evaluate(() => { openControls(); HD.G.rebind = { id: 'attack', slot: 0 }; }); await cp.keyboard.press('KeyJ');
    await cp.evaluate(() => { HD.G.rebind = { id: 'dash', slot: 0 }; }); await cp.keyboard.press('KeyW');
    await cp.evaluate(() => { HD.G.rebind = { id: 'mute', slot: 0 }; }); await cp.keyboard.press('Enter');
    await cp.evaluate(() => { HD.G.rebind = { id: 'fullscreen', slot: 0 }; }); await cp.keyboard.press('Backspace');
    await cp.evaluate(() => { HD.G.rebind = { id: 'special', slot: 1 }; }); await cp.mouse.click(640, 400, { button: 'middle' });
    await cp.evaluate(() => { HD.G.rebind = { id: 'up', slot: 0 }; }); await cp.keyboard.press('KeyI');
    Object.assign(r, await cp.evaluate(() => ({ attackJ: binds('attack')[0] === 'KeyJ', moved: binds('dash')[0] === 'KeyW' && !binds('up').includes('KeyW') && binds('up')[0] === 'KeyI',
      fixed: binds('mute')[0] === 'KeyM', cleared: binds('fullscreen')[0] === null, mouse: binds('special')[1] === 'Mouse1', label: bindName('attack') === 'J' && slotLabel('Attack') === 'Attack (J)' && withKeys('Hold RMB') === 'Hold RMB',
      noWait: !HD.G.rebind })));
    // in a run: J attacks, the left button no longer does, I moves up, W dashes
    await cp.evaluate(() => { closeControls(); HD.goHub(); const G = HD.G; HD.newRun(9); G.state = 'play'; HD.setGod(true); HD.setBot(false); HD.killAll(); G.spawns.length = 0; G.waveCount = 99; HD.step(5); Input.attackAt = Input.dashAt = -1e9; });
    await cp.mouse.move(900, 300); await cp.mouse.down(); r.lmbIdle = await cp.evaluate(() => { HD.step(1); return Input.attackAt < 0 && !Input.lmb; }); await cp.mouse.up();
    await cp.keyboard.down('KeyJ'); r.jAttacks = await cp.evaluate(() => { const t = Input.attackAt; HD.step(1); return t > 0 && Input.lmb; }); await cp.keyboard.up('KeyJ');
    await cp.keyboard.down('KeyI'); r.iMoves = await cp.evaluate(() => { HD.step(1); return Input.my === -1; }); await cp.keyboard.up('KeyI');
    await cp.keyboard.press('KeyW'); r.wDashes = await cp.evaluate(() => Input.dashAt > 0);
    // the cards and the skill bar follow the binding; storage keeps it; garbage is cleaned; Reset restores the defaults
    Object.assign(r, await cp.evaluate(() => {
      const G = HD.G, o = {}; let ex = null;
      try { G.boonOffer = { cards: [{ id: 'searing_edge', rarity: 0, mult: 1 }, { id: 'cinder_burst', rarity: 0, mult: 1 }, { id: 'blazing_wake', rarity: 0, mult: 1 }], onDone: null, t: 5 }; G.state = 'boon'; HD.renderOnce(); } catch (e) { ex = String(e); }
      G.boonOffer = null; G.state = 'play'; o.cards = !ex;
      HD.Save.write(); HD.Save.load(); o.kept = binds('attack')[0] === 'KeyJ' && binds('special')[1] === 'Mouse1';
      const c = sanitizeBinds({ up: ['Escape', 123], dash: ['KeyW', 'KeyW'], left: ['ShiftLeft', 'x'.repeat(40)], bogus: ['KeyQ'] });
      o.sanitize = c.up.join() === ',' && c.dash.join() === 'KeyW,' && c.left[0] === 'Shift' && c.left[1] === null && !('bogus' in c) && c.attack[0] === 'Mouse0';
      resetBinds(); o.reset = binds('attack')[0] === 'Mouse0' && binds('up')[0] === 'KeyW' && binds('dash').join() === 'Space,Shift';
      return o; }));
    // the skill bar (0.97.60): in the bottom wall strip, centred on x 640, HP from the left edge; a slot boon recolours its icon; the special flashes when ready
    Object.assign(r, await cp.evaluate(() => {
      const G = HD.G, F = HD.CONFIG.arena.floor, o = {}; const p = G.player;
      G.boons = [{ id: 'searing_edge', rarity: 1, mult: 1.6 }, { id: 'vitality', rarity: 0, mult: 1 }]; recalcStats(); HD.renderOnce();
      o.strip = HUD_BOX.y >= F.y1 + 5 && HUD_BOX.y + HUD_BOX.h <= 720 && Math.abs(HUD_BOX.skills.x + HUD_BOX.skills.w / 2 - 640) < 1 && HUD_BOX.left === 40;
      o.color = skillRgb(slotBoonOf('Attack')) === FAMILIES.ember.rgb && skillRgb(slotBoonOf('Special')) === SKILL_BASE;
      o.barPassives = G.boonUi && !G.boonUi.chip;   // only Vitality in the boon bar
      p.specialCd = 2; HD.renderOnce(); p.specialCd = 0; HD.renderOnce(); o.flash = HUD_FX.spFlashAt === AT;
      p.dashCharges = 0; p.dashRechargeT = 0; const st = skillState('Dash'); o.dashCd = st.cd > 0.99 && /^\d+\.\d$/.test(st.cdText);
      return o; }));
    // pause = the build: a short list and a long build (icons only) render, every button on the floor
    Object.assign(r, await cp.evaluate(() => {
      const G = HD.G, F = HD.CONFIG.arena.floor, o = {}; let ex = null;
      try {
        G.state = 'pause'; HD.renderOnce(); o.pauseBtns = UI.buttons.length === 5 && UI.buttons.every(b => b.x >= F.x0 && b.y >= F.y0 && b.x + b.w <= F.x1 && b.y + b.h <= F.y1);
        G.boons = HD.BOONS.filter(b => !isSlotted(b.id)).map(b => ({ id: b.id, rarity: b.combo ? 3 : 2, mult: 2.2 })).concat([{ id: 'cinder_burst', rarity: 2, mult: 2.2, augs: augsFor('cinder_burst').slice(0, 2).map(a => a.id) }, { id: 'heavy_hand', rarity: 0, mult: 1 }, { id: 'soul_drain', rarity: 1, mult: 1.6 }]);
        recalcStats(); HD.renderOnce();
      } catch (e) { ex = String(e); }
      o.pauseLong = !ex; G.state = 'play';
      return o; }));
    // the boss bar: the window's length for the badge, bigger numbers in the window, smaller into armour
    Object.assign(r, await cp.evaluate(() => {
      const G = HD.G, o = {}; let ex = null;
      try {
        G.biome = 1; G.biomeCleared = 6; G.combatCleared = 6; enterRoom({ kind: 'boss' }); HD.step(400);
        const k = G.enemies.find(e => e.def.boss); k.state = 'overheat'; k.t = 1; k.vuln = 2; HD.renderOnce();
        o.vulnTime = k.def.vulnTime(k) === HD.CONFIG.kiln.overheat.time;
        G.texts.length = 0; G.stats.critChance = 0; hitEnemy(k, 10, { kind: 'attack', kx: -Math.cos(k.face || 0), ky: 0, kb: 0 });
        o.bigNum = G.texts.some(t => t.size === HD.CONFIG.ui.dmgSizeOpen);
        k.state = 'idle'; k.vuln = HD.CONFIG.kiln.armor; HD.renderOnce();
      } catch (e) { ex = String(e); }
      o.bossBar = !ex;
      return o; }));
    // 0.97.59 (Maciej): Restart / Abandon in the pause menu ask first; Esc goes back, Enter confirms; Settings / Controls keep an even bottom margin
    await cp.evaluate(() => { const G = HD.G; HD.goHub(); HD.newRun(12); G.state = 'play'; HD.setGod(true); HD.step(30); G.runEmbers = 40; HD.pause(); HD.renderOnce();
      UI.buttons.find(b => b.y === 246).onClick(); HD.renderOnce(); });
    Object.assign(r, await cp.evaluate(() => ({ asks: HD.G.pauseAsk === 'restart' && HD.G.state === 'pause' && HD.G.runTime > 0 && UI.buttons.length === 2 })));
    await cp.keyboard.press('Escape'); r.escBackToPause = await cp.evaluate(() => HD.G.state === 'pause' && !HD.G.pauseAsk);
    await cp.evaluate(() => { HD.renderOnce(); UI.buttons.find(b => b.y === 414).onClick(); HD.renderOnce(); });
    r.quitAsks = await cp.evaluate(() => HD.G.pauseAsk === 'quit' && HD.G.state === 'pause');
    await cp.keyboard.press('Enter'); r.quitDone = await cp.evaluate(() => HD.G.state === 'hub' && !HD.G.pauseAsk);
    Object.assign(r, await cp.evaluate(() => { const G = HD.G, o = {};
      G.settingsOpen = true; HD.renderOnce(); const d = UI.buttons.find(b => b.w === 190 && b.x === 650); o.setPad = !!d && 648 - (d.y + d.h) >= 30; G.settingsOpen = false;
      openControls(); HD.renderOnce(); const c = UI.buttons.find(b => b.w === 200 && b.h === 46); o.ctlPad = !!c && 648 - (c.y + c.h) >= 30; closeControls();
      return o; }));
    // 0.97.60 (HD-042): first-run hints step by step; statuses beside HP; passives box capped and anchored right; HP and dash-mark motion; press animation
    Object.assign(r, await cp.evaluate(() => {
      const G = HD.G, F = HD.CONFIG.arena.floor, o = {}; let ex = null;
      try {
        resetTips(); HD.goHub(); startGame(); HD.setGod(true); HD.setBot(false); HD.renderOnce();
        const T = () => G.tutorial, next = () => { AT += 1; updateTutorial(0.01); AT += 0.01; };
        o.hintStarts = !!T() && T().step === 0;
        HD.step(240); o.waveHeld = G.room.phase === 'intro' && G.room.t > HD.CONFIG.waves.introDelay && G.enemies.length === 0 && T().step === 0;   // 0.97.61: the first wave waits
        Input.mx = 1; updateTutorial(0.7); Input.mx = 0; HD.renderOnce(); next(); o.hintMove = !!T() && T().step === 1;
        G.banner = null; o.hintSlot = tutorialSlot() === 'Attack' && G.room.phase === 'intro';   // the Attack icon pulses (not under the biome banner)
        pressBind('Mouse0'); Input.down.clear(); updateTutorial(0.01); next(); o.hintAttack = !!T() && T().step === 2;
        updateTutorial(0.5); o.hintWaits = T().step === 2;   // nothing pressed: it stays
        pressBind('Mouse2'); Input.down.clear(); updateTutorial(0.01); next(); HD.renderOnce();
        pressBind('Space'); Input.down.clear(); updateTutorial(0.01); next();
        o.hintDone = G.tutorial === null && HD.Save.data.settings.seen.controls === true;
        HD.step(3); o.waveGoes = G.room.phase === 'fighting' && tutorialSlot() === null;
        o.glyphs = [...HD.BOONS, ...COMBO_BOONS].every(b => BOON_GLYPHS[b.id] && (BOON_GLYPHS[b.id].p || BOON_GLYPHS[b.id].s));   // 0.97.61: a glyph per boon and combo (17k)
        HD.goHub(); startGame(); o.hintOnce = G.tutorial === null;
        HD.setGod(true); HD.setBot(false); const p = G.player;
        G.boons = HD.BOONS.filter(b => !isSlotted(b.id)).slice(0, 12).map(b => ({ id: b.id, rarity: 1, mult: 1.6 })); recalcStats();
        p.rush = 2; p.rushT = 1; p.hp = Math.floor(p.maxHp * 0.2); HUD_FX.hpPrev = null; HD.renderOnce();
        o.statuses = activeStatuses().map(s => s.st.id).join() === 'bloodrush,laststand';
        const c = G.boonUi && G.boonUi.chip; o.capRight = !!c && Math.abs(c.x + c.w - F.x1) < 1 && Math.abs(c.x - (F.x1 + 10 - (20 + 8 * 32 + 7 * 6) + 10 + 7 * 38)) < 1;   // 7 icons, then the chip in the 8th place, ending on the floor's edge (0.97.61: no box)
        const hp0 = p.hp; p.hp = hp0 - 10; HD.renderOnce(); o.hpHit = HUD_FX.hpHitAt === AT && HUD_FX.hpShow > p.hp && p.hp === hp0 - 10;
        AT += 0.5; HD.renderOnce(); o.hpSettles = HUD_FX.hpShow === p.hp;
        p.dashCharges = p.maxDashCharges; for (let i = 0; i < 20; i++) { AT += 0.1; HD.renderOnce(); } const a0 = HUD_FX.markA;
        p.dashCharges = 0; for (let i = 0; i < 4; i++) { AT += 0.05; HD.renderOnce(); } o.dashMark = a0 < 0.05 && HUD_FX.markA > 0.5;
        pressBind('Space'); Input.down.clear(); o.press = skillState('Dash').press > 0.9;
      } catch (e) { ex = String(e && e.stack || e).slice(0, 300); }
      o.noEx = ex || true;
      return o; }));
    r.errors = cerr.length ? cerr.slice(0, 2) : 0;
    check('0.97.58 controls (+ 0.97.59 pause confirmations, modal margins; 0.97.60 hints, statuses, passive cap, HP / dash-mark motion, press; 0.97.61 first wave held for the hints, pulsing skill, a glyph per boon): defaults, the first Begin and the screens, rebinding by key / mouse (moves, fixed keys, clears), a run reads the bindings, cards / storage / sanitize / reset; skill bar, pause build, boss-bar multiplier',
      Object.entries(r).every(([k, v]) => k === 'errors' ? v === 0 : v === true), r);
    await cp.close();
  }

  // --- optional: balance table (mortal bot, perfect-ish dodging; optimistic vs. humans) -----
  if (BALANCE) {
    // 0.97.92 (decision 027 Q6, Maciej 2026-11-18: repair): every run in a fresh page. In one shared page only the first run repeated
    // (audit P1a: 1 / 18; resetting Bot.rng from outside fixed half, a second leak was never found), so the table compared noise.
    console.log('\nBALANCE (bot with 0.25 s reaction; "no-dodge" never dodges; each run in a fresh page; n = 3 seeds per cell: a smoke test, not evidence)');
    const balRun = async (weapon, reaction, seed) => {
      const bp = await ctx.newPage(); const berr = []; bp.on('pageerror', e => berr.push(e.message));
      await bp.goto(FILE + '?seed=5'); await bp.evaluate(() => localStorage.clear()); await bp.reload(); await bp.waitForTimeout(200);
      const r = await bp.evaluate(([weapon, reaction, seed]) => {
        HD.Save.reset(); HD.Save.data.embers = 300; HD.buyUpgrade('arsenal'); HD.buyUpgrade('sorcery'); HD.setWeapon(weapon);
        HD.newRun(seed); HD.G.state = 'play'; HD.setGod(false); HD.setBot(true, reaction);
        const G = HD.G; for (let i = 0; i < 60 * 1500 && G.state !== 'dead' && G.state !== 'complete'; i++) HD.step(1);
        return `${weapon.padEnd(5)} ${reaction > 1 ? 'no-dodge' : 'dodge   '} seed ${seed}: ${G.state.padEnd(8)} at ${G.biome}:${G.room.kind}${G.room.kind === 'combat' ? G.chamber : ''}  ${Math.round(G.time)} s  bosses ${(G.bossTimes || []).map(t => t === null ? '-' : Math.round(t) + 's').join(',')}`;
      }, [weapon, reaction, seed]);
      await bp.close(); errors.push(...berr); return r;
    };
    const rows = [];
    for (const weapon of ['blade', 'bow', 'staff']) for (const reaction of [0.25, 99]) for (const seed of [201, 202, 203]) { const r = await balRun(weapon, reaction, seed); rows.push(r); console.log('  ' + r); }
    const again = await balRun('blade', 0.25, 201);   // the first row once more, after 18 runs: a fresh page must repeat it exactly
    check('--balance 0.97.92: each run in a fresh page; the first row replayed after the table is the same run', again === rows[0], { first: rows[0], again });
  }

  // --- the Codex (dist/hollowdeep-wiki.html): every foe described, inspector runs, nothing saved --
  {
    const wp = await ctx.newPage(); const werr = [];
    wp.on('pageerror', e => werr.push(e.message));
    await wp.goto(FILE.replace('hollowdeep.html', 'hollowdeep-wiki.html')); await wp.waitForTimeout(400);
    const wiki = await wp.evaluate(() => {
      const before = Object.keys(localStorage).sort().map(k => k + '=' + localStorage.getItem(k)).join('|');
      const a = HDW.audit(); let ex = null; const states = {};
      for (const t of ['player', ...Object.keys(HD.ENEMY_DEFS)]) {
        try {
          HDW.openInspector(t);
          if (HD.ENEMY_DEFS[t] && HD.ENEMY_DEFS[t].boss) { const sel = document.querySelector('select[data-x="force"]'); sel.value = sel.options[sel.options.length - 1].value; sel.dispatchEvent(new Event('change', { bubbles: true })); }
          for (let i = 0; i < 360; i++) HDW.sbStep();
          HDW.sbRender(); states[t] = HDW.target ? HDW.target.state : '-';
          HDW.closeInspector();
        } catch (e) { ex = t + ': ' + String(e && e.stack || e).slice(0, 240); break; }
      }
      // 0.97.07: side view only: no view switch anywhere in the Codex; every pose-sheet row renders
      const view = { noSwitch: !document.querySelector('#opt-side, .opts, [data-act="view"], [data-act="lu-side"], [data-x="side"]') && !('setView' in HDW) && !('VIEW' in HDW) };
      try { HDW.poseAll(); view.poses = true; } catch (e) { ex = ex || 'poses: ' + String(e && e.stack || e).slice(0, 240); }
      // 0.97.09: the boon filters hide tiles on screen (not just in the DOM), and the chip count matches what is shown
      const shown = () => [...document.querySelectorAll('article.boon')].filter(e => e.getClientRects().length).length;
      const press = v => document.querySelector(`[data-act="bf"][data-v="${v}"]`).click();
      const fams = {}; for (const v of ['ember', 'slot:Special', 'combo']) { press(v); fams[v] = shown() + '/' + (document.querySelector(`[data-act="bf"][data-v="${v}"]`).textContent.match(/\((\d+)\)/) || [0, '?'])[1]; }
      press('all'); view.filter = fams; view.filterOk = Object.values(fams).every(s => { const [a, b] = s.split('/'); return a === b && +a > 0; }) && shown() === HD.BOONS.length;
      const after = Object.keys(localStorage).sort().map(k => k + '=' + localStorage.getItem(k)).join('|');
      return { view, missing: a.missing, noText: a.noText, entries: a.entries, defs: Object.keys(HD.ENEMY_DEFS).length, boons: a.boons, allBoons: HD.BOONS.length, talents: a.talents, allTalents: a.allTalents, talBlank: a.talBlank, ex, untouched: before === after, gameLoop: HD.G.state };
    });
    check('codex: side view only (no view switch), every pose row renders, every foe/boss described (no missing CONFIG keys), every boon listed, every talent listed with its icon (0.97.85), inspector runs all types, no storage writes',
      wiki.view.noSwitch && wiki.view.poses && wiki.view.filterOk && !wiki.missing.length && !wiki.noText.length && wiki.entries === wiki.defs + 1 && wiki.boons === wiki.allBoons && wiki.talents === wiki.allTalents && wiki.talents > 0 && !wiki.talBlank.length && !wiki.ex && wiki.untouched && !werr.length,
      { ...wiki, werr: werr.slice(0, 2) });
    await wp.close();
  }

  check('no page errors', errors.length === 0, errors.slice(0, 3));
  await browser.close();
  timing();
  console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED');
  process.exit(failures ? 1 : 0);
})().catch(e => { timing(); console.error('CRASH', e); process.exit(2); });
