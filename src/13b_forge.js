// =====================================================================================
// §13b THE FORGE (0.97.30, night decision 001, build E2): Shards and the Threshold anvil
// =====================================================================================
// Shards are earned in a run only (fixed income: no G.rng draw), spent at the Forge in each Threshold, lost when the run ends.
// The Forge's stock is rolled from its own seed (run seed + biome), so opening it never moves the run's G.rng; buying a
// boon opens the normal boon pick (that one uses G.rng, like any offer). The bot never opens it.
const FORGE_WARES = {
  boon: { name: 'Boon', icon: 'boon', desc: () => 'Choose 1 of 3 new boons.' },
  temper: { name: 'Temper', icon: 'upgrade', desc: w => `${BOON_BY_ID[w.target].name}: Common → Rare.` },
  augment: { name: 'Augment', icon: 'augment', desc: w => `${BOON_BY_ID[w.target].name}: ${AUG_BY_ID[w.aug].name}.` },
  mend: { name: 'Mend', icon: 'heal', desc: () => `Heal ${Math.round(CONFIG.forge.mendPct * 100)}% of your max HP.` },
  whet: { name: 'Whetstone', icon: 'maxhp', desc: () => `+${CONFIG.forge.whetHp} max HP for this run.` },
  reroll: { name: 'Reroll', icon: 'reroll', desc: () => '+1 boon reroll for this run.' },
};
const forgeOn = () => CONFIG.forge.on;
// Shards for a cleared chamber of the current biome (G.biome 0-3)
function shardsForClear() {
  const F = CONFIG.forge, B = biomeDef();
  if (G.biome >= CONFIG.biomes.length - 1) return 0;   // 0.97.40 (#106): no Forge after the last Threshold, so no Shards there
  return F.clear + F.perBiome * (G.biome + 1) + ((B.eliteChambers || []).includes(G.chamber) ? F.elite : 0);
}
function gainShards(n, why) {
  if (!forgeOn() || n <= 0) return;
  G.shards = (G.shards || 0) + n; G.shardFlash = 1;
  RunLog.ev('shards', n);
  if (why) toast(`+${n} Shards (${why})`);
}
// A ware is still valid when you buy it (a swap may have taken the boon it was rolled for)
function forgeWareValid(w) {
  if (w.kind === 'temper') { const o = G.boons.find(b => b.id === w.target); return !!o && o.rarity === 0; }
  if (w.kind === 'augment') { const o = G.boons.find(b => b.id === w.target); return !!o && !(o.augs || []).includes(w.aug); }
  if (w.kind === 'boon') return BOONS.some(b => !b.combo && !G.boons.some(o => o.id === b.id));
  if (w.kind === 'mend') return G.player && G.player.hp < G.player.maxHp;
  return true;
}
const forgeRng = () => new RNG((G.seed ^ Math.imul(0x9E3779B1, G.biome + 1)) >>> 0);   // the Forge's own seed, never the run's
const forgeCommons = () => G.boons.filter(b => b.rarity === 0 && !BOON_BY_ID[b.id].combo);
function forgeAug(rng, exclude = []) { const keep = G.rng; G.rng = rng; const a = rollAugment(exclude, true); G.rng = keep; return a; }
// Fill a ware of kind k for the current build (target boon / augment); false when the kind can't be offered now
function fillWare(w, rng, exclude = []) {
  if (w.kind === 'temper') { const c = forgeCommons(); if (!c.length) return false; w.target = c[Math.floor(rng.next() * c.length)].id; }
  if (w.kind === 'augment') { const a = forgeAug(rng, exclude); if (!a) return false; w.target = a.boon; w.aug = a.id; }
  return true;
}
function rollForgeStock(rng = forgeRng()) {
  const F = CONFIG.forge, n = F.stock + upgradeTier('stock'), out = [];
  const kinds = Object.keys(F.wares);
  while (out.length < n && kinds.length) {
    const k = rng.weighted(kinds.map(x => [x, F.wares[x].w]));
    kinds.splice(kinds.indexOf(k), 1);
    const w = { kind: k, price: F.wares[k].price, bought: false };
    if (fillWare(w, rng)) out.push(w);
  }
  return out;
}
// 0.97.40 (#102): the stock is rolled when you first open the Forge (after the Threshold's boon), not when you enter, and on
// every opening a ware that stopped fitting (its boon swapped out, the augment or Rare got elsewhere) is rolled again,
// first as the same kind, else as a kind not in the stock. Bought wares stay as they were.
function forgeStock(f) {
  if (!f.wares) { f.rng = forgeRng(); f.wares = rollForgeStock(f.rng); return f.wares; }
  const F = CONFIG.forge;
  f.wares.forEach((w, i) => {
    if (w.bought || forgeWareValid(w) || w.kind === 'mend') return;
    const taken = f.wares.filter((o, j) => j !== i && o.kind === 'augment' && !o.bought).map(o => o.aug);
    if (fillWare(w, f.rng, [w.aug, ...taken].filter(Boolean)) && forgeWareValid(w)) return;
    const kinds = Object.keys(F.wares).filter(k => k !== 'mend' && !f.wares.some(o => o.kind === k));
    while (kinds.length) {
      const k = f.rng.weighted(kinds.map(x => [x, F.wares[x].w])); kinds.splice(kinds.indexOf(k), 1);
      const nw = { kind: k, price: F.wares[k].price, bought: false };
      if (fillWare(nw, f.rng) && forgeWareValid(nw)) { f.wares[i] = nw; return; }
    }
  });
  return f.wares;
}
function makeForge(midY) {
  if (!forgeOn()) { G.forge = null; return; }
  const F = CONFIG.forge;
  G.forge = { x: F.x, y: midY + F.yOff, r: F.r, hold: 0, armed: true, wares: null };
}
function updateForge(dt) {
  const f = G.forge, p = G.player; if (!f || !p || p.dead || G.exit) return;
  if (G.bot) { if (Bot.shop && !f.botDone) botShop(f); return; }   // 0.97.38: the bot never opens the screen; with Bot.shop it buys directly
  const d = dist(p.x, p.y, f.x, f.y);
  if (d > f.r * 1.6) { f.armed = true; f.hold = 0; return; }
  if (!f.armed || d > f.r) { f.hold = Math.max(0, f.hold - dt * 2); return; }
  f.hold += dt;
  if (f.hold >= CONFIG.forge.openHold) openForge();
}
// 0.97.38 (balance runs): augment > temper > boon > whetstone > mend (below 70% HP) > reroll, while the Shards last
function botShop(f) {
  f.botDone = true; forgeStock(f);
  const order = ['augment', 'temper', 'boon', 'whet', 'mend', 'reroll'];
  for (const k of order) {
    const i = f.wares.findIndex(w => w.kind === k && !w.bought);
    if (i < 0 || (k === 'mend' && G.player.hp > G.player.maxHp * 0.7)) continue;
    if ((G.shards || 0) >= f.wares[i].price && buyWare(i) && k === 'boon') break;   // the boon pick takes over; the bot picks it on its next step
  }
}
function openForge() {
  const f = G.forge; if (!f) return;
  f.armed = false; f.hold = 0; f.t = 0; forgeStock(f);
  G.state = 'forge'; Input.clear(); Sfx.play('boonOpen');
  RunLog.ev('forgeOpen');
}
function closeForge() {
  if (G.state !== 'forge') return;
  G.state = 'play'; Input.attackAt = Input.specialAt = Input.dashAt = -1e9; Sfx.play('ui');
}
function buyWare(i) {
  const f = G.forge, w = f && f.wares[i]; if (!w || w.bought) return false;
  if ((G.shards || 0) < w.price || !forgeWareValid(w)) { Sfx.play('block'); return false; }
  G.shards -= w.price; w.bought = true;
  RunLog.ev('forge:' + w.kind);
  const p = G.player, F = CONFIG.forge;
  switch (w.kind) {
    case 'boon': G.state = 'play'; openBoonPick(null); break;   // the normal pick; back to the Threshold after it
    case 'temper': { const o = G.boons.find(b => b.id === w.target); o.rarity = 1; o.mult = CONFIG.boons.rarities[1].mult; recalcStats(); toast(`${BOON_BY_ID[o.id].name} tempered to Rare`); break; }
    case 'augment': { const o = G.boons.find(b => b.id === w.target); o.augs = (o.augs || []).concat(w.aug); recalcStats(); toast(`${BOON_BY_ID[o.id].name}: ${AUG_BY_ID[w.aug].name}`); break; }
    case 'mend': healPlayer(Math.round(p.maxHp * F.mendPct)); break;
    case 'whet': G.bonusMaxHp = (G.bonusMaxHp || 0) + F.whetHp; recalcStats(); healPlayer(F.whetHp, false, true); toast(`+${F.whetHp} max HP`); break;
    case 'reroll': G.rerolls++; toast('+1 reroll'); break;
  }
  if (w.kind !== 'boon') Sfx.play('buy');
  return true;
}
