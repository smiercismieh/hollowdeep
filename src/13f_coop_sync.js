// =====================================================================================
// §13f CO-OP OVER THE NET (HD-099, prototype, branch only). The host runs the game (13d); the guest runs no rules, only its own figure.
//   host -> guest   30 times a second: every moving thing (`snap`), plus the effects and sounds since the last one; slow things (arena, builds) once
//                   per change on the safe channel
//   guest -> host   its input of every step, the last few repeated so a lost packet costs nothing
//   on the guest    foes and the partner are drawn a moment late, between two snapshots (CONFIG.coopNet.delay); your own figure moves at once:
//                   it is predicted with the real updatePlayer, then corrected from the host's answer by replaying the inputs not answered yet
//   fair hits       the guest sees the world late, so a blow at the guest waits on the host for that long: a dash made in time still dodges it
// Everything is hooked by swapping functions while a link is up (netPatch / netUnpatch): the plain game's code has no net branches.
// =====================================================================================
CONFIG.coopNet = { build: 1, every: 2, delay: 0.07, repeat: 8, graceMax: 0.25, hold: 12, queue: 6, hitstop: 0.04, keep: 60 };
const netVersion = () => `${VERSION}-coop${CONFIG.coopNet.build}`;   // both sides must run the same file: raise `build` with every handed-out prototype
const NET_LISTS = ['enemies', 'projectiles', 'spawns', 'hazards', 'rings', 'firePools', 'zones', 'pickups', 'corpses', 'echoLines', 'shafts', 'doors'];
const NET_HERO_LISTS = ['arrows', 'runes', 'fires', 'planted', 'recalls', 'allies', 'rains'];
const NET_FAST = ['time', 'clock', 'fade', 'wave', 'waveCount', 'kills', 'runEmbers', 'shards', 'runTime', 'chamber', 'bossDefeatT', 'bossTime', 'room', 'deathT', 'deadline'];
const NET_SLOW = ['seed', 'biome', 'arena', 'fountain', 'shrine', 'forge', 'duel', 'combatCleared', 'biomeCleared', 'bossesSlain', 'bossTimes', 'pact', 'pactLevel', 'summary', 'banner', 'metaDmg', 'revivesLeft', 'embersShrine'];
const NET_HERO_SLOW = ['stats', 'boons', 'weapon', 'variant', 'tal', 'rerolls', 'bonusMaxHp', 'metaHp', 'metaMove', 'fortifyHp'];
const NET_FX = ['sparks', 'dots', 'smoke', 'ringFx', 'slashFx', 'addP', 'depthBurst', 'toast'];   // called inside the simulation -> played again on the guest
const NS = { ids: new WeakMap(), nextId: 1, seq: 0, steps: 0, fx: [], sim: false, own: false, inHit: 0, depth: 0, slow: {}, texts: new WeakSet(), queue: [], ack: 0, ri: null, idle: 0, pend: null, mate: null, orig: null,
  snaps: [], view: 0, simT: 0, shown: null, live: false, maps: {}, inputs: [], n: 0, press: { a: -1e9, s: -1e9, d: -1e9 }, mute: false, hostState: 'play', stat: { n: 0, fix: 0, fixN: 0, fixMax: 0, saved: 0 } };

// --- packing: plain data, three decimals; a foe inside something is a reference, functions and Sets stay home --------------------
function netPack(v, d) {
  if (typeof v === 'number') return Number.isInteger(v) ? v : Number.isFinite(v) ? Math.round(v * 1000) / 1000 : v > 0 ? 1e9 : -1e9;
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return v;
  if (typeof v !== 'object' || d > 5 || v instanceof Map || v instanceof WeakMap) return undefined;
  if (v instanceof Set) return { $S: [...v].slice(0, 40).map(x => netPack(x, d + 1)) };
  if (d > 0 && G.coop) { const i = [0, 1].findIndex(j => heroBody(j) === v); if (i >= 0) return { $h: i }; }
  if (d > 0 && v.def && v.type) return { $f: netId(v) };
  if (Array.isArray(v)) return v.map(x => { const y = netPack(x, d + 1); return y === undefined ? null : y; });
  const o = {}; for (const k in v) { if (k === 'def' || k === 'skin') continue; const y = netPack(v[k], d + 1); if (y !== undefined) o[k] = y; }
  return o;
}
// ... and back: references become the guest's own objects again
function netOpen(v) {
  if (!v || typeof v !== 'object') return v;
  if (v.$f) return (NS.maps.enemies && NS.maps.enemies.get(v.$f)) || null;
  if (v.$h !== undefined) return heroBody(v.$h);
  if (v.$S) return new Set(v.$S.map(netOpen));
  if (Array.isArray(v)) return v.map(netOpen);
  const o = {}; for (const k in v) o[k] = netOpen(v[k]);
  return o;
}
function netId(o) { let i = NS.ids.get(o); if (!i) { i = NS.nextId++; NS.ids.set(o, i); } return i; }
function netList(a) { return a && a.length ? a.map(o => { const q = netPack(o, 0); q.$ = netId(o); if (o.e && o.e.def) { q.e = netPack(o.e, 0); q.e.$ = netId(o.e); } return q; }) : undefined; }

// --- both sides: functions swapped while the link is up ---------------------------------------------------------------------------
function netPatch() {
  if (NS.orig) return;
  NS.orig = { sparks, dots, smoke, ringFx, slashFx, addP, depthBurst, toast, update, updatePlayer, hitEnemy, hurtPlayer, tick, sfx: Sfx.play, shake, pickBoon, skipBoons, rerollBoons, startGame, hitstop };
  const O = NS.orig, host = Net.role === 'host';
  const fx = (name, fn) => function (...a) {
    if (NS.mute) return undefined;
    if (host && NS.sim && !NS.depth && (!NS.own || NS.inHit) && NS.fx.length < 120) NS.fx.push([name, ...a.map(x => netPack(x, 0)), FX_FOE ? 1 : 0]);
    NS.depth++; try { return fn.apply(this, a); } finally { NS.depth--; }
  };
  sparks = fx('sparks', sparks); dots = fx('dots', dots); smoke = fx('smoke', smoke); ringFx = fx('ringFx', ringFx); slashFx = fx('slashFx', slashFx); addP = fx('addP', addP); depthBurst = fx('depthBurst', depthBurst); toast = fx('toast', toast);
  Sfx.play = fx('sfx', name => O.sfx.call(Sfx, name));
  tick = fdt => { O.tick(fdt); netTick(); };
  if (host) {
    shake = a => { if (NS.sim && !(NS.own && !NS.inHit)) NS.fx.push(['shake', Math.round((G.coop && G.coop.cur === 1 ? a : a * 0.3) * 100) / 100]); O.shake(a); };
    update = dt => { NS.sim = true; try { if (G.coop) netHostStep(); O.update(dt); } finally { NS.sim = false; } NS.steps++; };
    updatePlayer = (dt, inp) => { NS.own = G.coop && G.coop.cur === 1; try { O.updatePlayer(dt, inp); } finally { NS.own = false; } };
    hitEnemy = (e, base, o) => { NS.inHit++; try { return O.hitEnemy(e, base, o); } finally { NS.inHit--; } };
    hurtPlayer = netHurt;
    hitstop = s => O.hitstop(Math.min(s, CONFIG.coopNet.hitstop));   // the host's pause is the guest's stutter
  } else {
    update = netGuestStep;
    hitEnemy = () => 0; hurtPlayer = () => false; hitstop = () => {};
    shake = a => { if (!NS.mute) O.shake(a); };
    pickBoon = i => netChoose({ k: 'pick', i }); skipBoons = () => netChoose({ k: 'skip' }); rerollBoons = () => { if (G.rerolls > 0) Net.send({ k: 'reroll' }, true); };
    startGame = () => { if (G.coop) O.toast('Your partner starts the next run'); else O.startGame(); };
  }
}
function netUnpatch() {
  const O = NS.orig; if (!O) return; NS.orig = null;
  ({ sparks, dots, smoke, ringFx, slashFx, addP, depthBurst, toast, update, updatePlayer, hitEnemy, hurtPlayer, tick, shake, pickBoon, skipBoons, rerollBoons, startGame, hitstop } = O);
  delete Sfx.play; if (Sfx.play !== O.sfx) Sfx.play = O.sfx;
}
function netReset() { Object.assign(NS, { seq: 0, steps: 0, fx: [], slow: {}, queue: [], ack: 0, ri: netInput(), idle: 0, pend: null, snaps: [], view: 0, simT: 0, shown: null, maps: {}, inputs: [], n: 0, press: { a: Input.attackAt, s: Input.specialAt, d: Input.dashAt }, mute: false, hostState: 'play' }); }
const netInput = () => ({ mx: 0, my: 0, aimX: 640, aimY: 0, lmb: false, rmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 });
function netFeed(ri, i) {   // one step of packed input onto an input record: [n, mx, my, aimX, aimY, held bits, press bits]
  ri.mx = i[1]; ri.my = i[2]; ri.aimX = i[3]; ri.aimY = i[4]; ri.lmb = !!(i[5] & 1); ri.rmb = !!(i[5] & 2);
  if (i[6] & 1) ri.attackAt = G.clock; if (i[6] & 2) ri.specialAt = G.clock; if (i[6] & 4) ri.dashAt = G.clock;
}

// --- the host ---------------------------------------------------------------------------------------------------------------------
function netHost() {   // the link is up: wait for the guest's hello, then the hub's Start
  NS.mate = null; netReset(); netPatch();
  Net.onClose = msg => { netUnpatch(); netBackground(false); if (G.coop) { G.coop.input = null; netMateChoice({ k: 'pick', i: 0 }); toast('Your partner left: the bot takes over'); } else toast(msg); };
  Net.onMsg = m => {
    if (m.k === 'hello') {
      if (m.v !== netVersion()) { Net.send({ k: 'bye', why: `Different versions: the host plays ${netVersion()}, you play ${m.v}.` }, true); setTimeout(() => Net.fail(`Your partner plays version ${m.v}, you play ${netVersion()}.`), 300); return; }
      NS.mate = { weapon: ['blade', 'bow', 'staff'].includes(m.weapon) ? m.weapon : 'blade', variant: VARIANT_BY_ID[m.variant] && VARIANT_BY_ID[m.variant].weapon === m.weapon ? m.variant : null, tal: Array.isArray(m.tal) ? m.tal.filter(t => t === null || TALENT_TEXT[t]) : null };
    } else if (m.k === 'in') { for (const i of m.i) if (i[0] > NS.ack && !NS.queue.some(q => q[0] === i[0])) NS.queue.push(i); NS.queue.sort((a, b) => a[0] - b[0]); if (NS.queue.length > 60) NS.queue.splice(0, NS.queue.length - 60); }
    else if (m.k === 'pick' || m.k === 'skip' || m.k === 'reroll') netMateChoice(m);
  };
}
function netHostStart() {   // the host pressed Start (or Run again)
  coopStart({ weapon: Save.data.weapon, variant: chosenVariant(Save.data.weapon), mate: Object.assign({}, NS.mate, { input: netMateInput }) });
}
function netBegin() {   // from coopStart while a guest is linked
  const keep = NS.mate; netReset(); NS.mate = keep; netBackground(true);
  NS.live = true; Net.send({ k: 'start' }, true);
}
function netMateInput() {   // one input per step; a short gap repeats the last one, a long one lets go of the keys
  const ri = NS.ri, q = NS.queue; let bits = 0;
  if (!q.length) { if (++NS.idle > CONFIG.coopNet.hold) { ri.mx = ri.my = 0; ri.lmb = ri.rmb = false; } return ri; }
  NS.idle = 0; let i = q.shift();
  while (q.length > CONFIG.coopNet.queue) { bits |= i[6]; i = q.shift(); }   // fell behind (hit-stop, a hitch): catch up, no press is lost
  NS.ack = i[0]; netFeed(ri, bits ? [...i.slice(0, 6), i[6] | bits] : i);
  return ri;
}
const netLag = () => Math.min(CONFIG.coopNet.graceMax, Net.rtt / 1000 + CONFIG.coopNet.delay);
function netHurt(dmg, sx, sy) {   // a blow at the guest waits until the guest could have seen it and answered
  const O = NS.orig;
  if (G.decoyPass || !G.coop || G.coop.cur !== 1 || !G.coop.input || !NS.mate) return O.hurtPlayer(dmg, sx, sy);
  const p = G.player; if (p.dead || G.god || p.invulnT > 0 || p.hurtT > 0 || NS.pend) return false;
  coopSplash(dmg, sx, sy);
  NS.pend = { dmg, sx, sy, at: G.time + netLag(), src: G.hurtSrc, ground: !!G.noParry, shot: hurtByShot };
  return true;
}
function netHostStep() {
  const P = NS.pend; if (!P || G.time < P.at) return;
  NS.pend = null;
  withHero(1, p => {
    if (p.dead) return;
    if (p.invulnT > 0) { NS.stat.saved++; return; }   // the dash was in time on the guest's screen
    const src = G.hurtSrc, gr = G.noParry, foe = G.coop.foe; G.hurtSrc = P.src; G.noParry = P.ground; hurtByShot = P.shot; G.coop.foe = null;
    try { NS.orig.hurtPlayer(P.dmg, P.sx, P.sy); } finally { G.hurtSrc = src; G.noParry = gr; hurtByShot = false; G.coop.foe = foe; }
  });
}
function netOffer(door) {   // the room's boon for the guest: rolled here from its build, chosen there; the game goes on meanwhile
  const h = G.coop.heroes[1], st = G.state, own = G.boonOffer;
  if (h.offer) netMateChoice({ k: 'pick', i: 0 });
  withHero(1, () => { G.boonOffer = null; openBoonPick(null, door); h.offer = G.boonOffer; if (h.offer) Net.send({ k: 'offer', cards: netPack(h.offer.cards, 0), door: h.offer.door, rerolls: G.rerolls }, true); });
  G.boonOffer = own; G.state = st;
}
function netMateChoice(m) {
  const h = G.coop && G.coop.heroes[1]; if (!h || !h.offer) return;
  const st = G.state, own = G.boonOffer, said = G.toasts.slice();
  withHero(1, () => {
    G.boonOffer = h.offer;
    if (m.k === 'reroll') { rerollBoons(); Net.send({ k: 'offer', cards: netPack(h.offer.cards, 0), door: h.offer.door, rerolls: G.rerolls }, true); return; }
    if (m.k === 'pick' && !h.offer.cards[m.i]) return;
    if (m.k === 'pick') pickBoon(m.i); else skipBoons();
    h.offer = null;
  });
  G.boonOffer = own; G.state = st; G.toasts = said;
}
function netTick() {
  if (!Net.on()) return;
  if (NS.testPick && Net.role === 'guest' && G.state === 'boon' && G.boonOffer && G.boonOffer.t > 0.5) pickBoon(botBoonPick());
  if (!G.coop) {   // somebody went back to the hub
    if (!NS.live) return; NS.live = false; netBackground(false);
    if (Net.role === 'host') Net.send({ k: 'end' }, true); else Net.fail('You left the room.');
    return;
  }
  if (Net.role !== 'host') return;
  if (NS.steps < CONFIG.coopNet.every && G.state === 'play' && G.hitstop <= 0) return;
  if (G.state !== 'play' && performance.now() - (NS.lastSend || 0) < 60) return;
  NS.steps = 0; NS.lastSend = performance.now(); netSnap();
}
function netSnap() {
  const C = G.coop, s = { k: 's', n: ++NS.seq, a: NS.ack, st: G.state, g: {}, l: {}, h: [] }, slow = {}; let any = false;
  const put = (key, v) => { const p = netPack(v, 0), j = JSON.stringify(p === undefined ? null : p); if (NS.slow[key] !== j) { NS.slow[key] = j; slow[key] = p === undefined ? null : p; any = true; } };
  for (const k of NET_FAST) { const v = netPack(G[k], 0); if (v !== undefined) s.g[k] = v; }
  for (const k of NET_LISTS) { const v = netList(G[k]); if (v) s.l[k] = v; }
  if (G.vents) s.v = G.vents.list.map(v => [v.x, v.y, v.d, v.state, netPack(v.t, 0)]);
  for (const k of NET_SLOW) put(k, k === 'banner' && G.banner ? { text: G.banner.text, sub: G.banner.sub, dur: G.banner.dur } : G[k]);
  eachHero((p, i) => {
    const h = { p: netPack(p, 0) }; for (const k of NET_HERO_LISTS) { const v = netList(G[k]); if (v) h[k] = v; }
    if (G.decoy) h.decoy = netPack(G.decoy, 0);
    s.h.push(h); for (const k of NET_HERO_SLOW) put(i + '.' + k, G[k]);
  });
  const ri = NS.ri; s.ri = [ri.attackAt, ri.specialAt, ri.dashAt].map(t => Math.min(9, Math.round((G.clock - t) * 1000) / 1000));
  const tx = G.texts.filter(t => !NS.texts.has(t)); if (tx.length) { tx.forEach(t => NS.texts.add(t)); s.tx = tx.slice(0, 40).map(t => netPack(t, 0)); }
  if (NS.fx.length) { s.fx = NS.fx; NS.fx = []; }
  if (any) Net.send({ k: 'w', n: s.n, d: slow }, true);
  Net.send(s); NS.stat.n++;
}

// --- the guest --------------------------------------------------------------------------------------------------------------------
function netGuest() {
  netReset(); netPatch();
  Net.onClose = msg => { const was = !!G.coop; netUnpatch(); netBackground(false); if (was) { G.boonOffer = null; goHub(); G.coopOpen = true; } Net.error = msg; };
  Net.onMsg = m => {
    if (m.k === 'start') netGuestBegin();
    else if (m.k === 'end') { if (G.coop) { NS.live = false; netBackground(false); G.boonOffer = null; goHub(); } G.coopOpen = true; }
    else if (m.k === 'bye') Net.fail(m.why);
    else if (!G.coop) return;
    else if (m.k === 'w') netSlow(m.d);
    else if (m.k === 's') { if (!NS.snaps.length || m.n > NS.snaps[NS.snaps.length - 1].n) { NS.snaps.push(m); if (NS.snaps.length > CONFIG.coopNet.keep) NS.snaps.shift(); netCorrect(m); } }
    else if (m.k === 'offer') { G.boonOffer = { cards: m.cards, t: 0, onDone: null }; if (m.door) G.boonOffer.door = m.door; G.rerolls = m.rerolls; if (G.state !== 'boon') { G.state = 'boon'; Input.clear(); NS.orig.sfx.call(Sfx, 'boonOpen'); } }
  };
  const w = Save.data.weapon, L = G.lab, W = [G.weapon, G.variant, G.tal]; G.lab = { mode: 'coop', opts: {} }; G.weapon = w; G.variant = chosenVariant(w); talSetRun();
  Net.send({ k: 'hello', v: netVersion(), weapon: w, variant: G.variant, tal: G.tal }, true);
  G.lab = L; [G.weapon, G.variant, G.tal] = W;
}
function netGuestBegin() {
  netReset(); netBackground(true); G.coop = null; G.boonOffer = null; G.summary = null; G.banner = null; G.vents = null;
  G.hubConfirm = G.pactOpen = G.labOpen = G.settingsOpen = G.coopOpen = false;
  clearRoomEntities(); G.particles.length = G.texts.length = G.toasts.length = 0; G.doors = [];
  G.lab = { mode: 'coop', opts: {}, info: { mode: 'coop' } }; G.rng = new RNG(1); G.god = false; G.tutorial = null; G.tip = null; G.exit = null; G.pact = {}; G.pactLevel = 0; G.hitstop = 0;
  const hero = () => ({ player: makePlayer(), stats: baseStats(), boons: [], weapon: 'blade', variant: null, tal: null, boonRej: {}, boonCd: {}, slotRej: {}, slotCd: {}, banished: [], fortifyHp: 0, bonusMaxHp: 0, rerolls: 0, metaHp: 0, metaMove: 1,
    arrows: [], runes: [], fires: [], planted: [], recalls: [], allies: [], rains: [], decoy: null });
  const mine = hero(); for (const k of HERO_KEYS) G[k] = mine[k];
  G.banishes = 0; G.room = { kind: 'combat', reward: null, phase: 'intro', t: 0 };
  G.coop = { cur: 1, local: 1, guest: true, heroes: [hero(), {}], input: null, bot: coopBot(), target: new WeakMap(), foe: null, inSplash: false, tally: [0, 1].map(() => ({ hits: 0, dmg: 0, downs: 0, dealt: 0 })) };
  NS.live = true; G.state = 'play'; acc = 0;
}
function netSlow(d) {
  let arena = false;
  for (const key in d) {
    const v = d[key], m = /^([01])\.(\w+)$/.exec(key);
    if (m) { withHero(+m[1], () => { if (NET_HERO_SLOW.includes(m[2])) G[m[2]] = v; }); continue; }
    if (!NET_SLOW.includes(key)) continue;
    if (key === 'banner') { G.banner = v ? Object.assign({ t: 0 }, v) : null; continue; }
    if (key === 'biome' && G.biome !== v) { G.biome = v; initAmbient(); arena = true; }
    else G[key] = v;
    if (key === 'arena' || key === 'seed') arena = true;
  }
  if (arena) View.staticDirty = true;
}
// A list from a snapshot onto lasting objects (the art keeps poses per object): `a` = the newer facts, places between a and b.
function netShow(name, a, b, u, dt) {
  const M = NS.maps[name] || (NS.maps[name] = new Map()), next = b && b !== a ? new Map(b.map(o => [o.$, o])) : null, seen = new Set(), out = [];
  const born = new Set(); for (const o of a || []) if (!M.has(o.$)) { M.set(o.$, {}); born.add(o.$); }   // all of them first: they may point at each other
  for (const o of a || []) {
    const t = M.get(o.$), fresh = born.has(o.$);
    seen.add(o.$);
    if (t.$src !== o) { const x = t.x, y = t.y; for (const k in t) if (!(k in o) && k !== 'px' && k !== 'py' && k !== 'skin' && k !== 'e') delete t[k]; for (const k in o) if (k !== '$' && k !== 'e') t[k] = netOpen(o[k]); if (!fresh) { t.x = x; t.y = y; } Object.defineProperty(t, '$src', { value: o, writable: true, enumerable: false, configurable: true }); if (o.e) t.e = netFoe(t.e || {}, o.e); }
    if (name === 'enemies') netFoe(t, null);
    const n = next && next.get(o.$), far = n && Math.abs(n.x - o.x) + Math.abs(n.y - o.y) > 160;   // a leap or a teleport is not smoothed
    t.px = fresh ? o.x : t.x; t.py = fresh ? o.y : t.y;
    if (n && !far && typeof o.x === 'number') { t.x = lerp(o.x, n.x, u); t.y = lerp(o.y, n.y, u); } else if (typeof o.x === 'number') { t.x = o.x; t.y = o.y; }
    if (n && typeof o.t === 'number' && n.t >= o.t && n.state === o.state) t.t = lerp(o.t, n.t, u);
    if (n && typeof o.r === 'number') t.r = lerp(o.r, n.r, u);
    out.push(t);
  }
  for (const k of M.keys()) if (!seen.has(k)) M.delete(k);
  return out;
}
function netFoe(t, o) { if (o) for (const k in o) if (k !== '$') t[k] = netOpen(o[k]); if (!t.def) { Object.defineProperty(t, 'def', { value: ENEMY_DEFS[t.type], writable: true, enumerable: false }); t.skin = foeVariant(t.type); } return t; }
function netOwn(p, o) {   // the host's word on a hero, onto the lasting object
  for (const k in p) if (!(k in o) && k !== 'px' && k !== 'py') delete p[k];
  for (const k in o) p[k] = netOpen(o[k]);
}
function netCorrect(s) {   // the answer to our inputs up to s.a: take it, then play the later ones again, silently
  const p = G.player, wx = p.x, wy = p.y, px = p.px, py = p.py, hp = p.hp, lag = p.hpLag, lagD = p.hpLagDelay, dead = p.dead;
  NS.hostState = s.st;
  netOwn(p, s.h[1].p); NS.simT = s.g.time || 0; NS.inputs = NS.inputs.filter(i => i[0] > s.a);
  const c = G.clock, ri = netInput(); NS.mute = true;
  G.clock = c - NS.inputs.length * DT; [ri.attackAt, ri.specialAt, ri.dashAt] = s.ri.map(t => G.clock - t);
  try { if (s.st === 'play') for (const i of NS.inputs) { G.clock += DT; netFeed(ri, i); netMove(ri); } } finally { NS.mute = false; G.clock = c; NS.ri = ri; }
  const err = Math.hypot(p.x - wx, p.y - wy), S = NS.stat; S.fixN++; S.fix += err; S.fixMax = Math.max(S.fixMax, err);
  if (err > 0.01 && err < 90) { const k = err < 6 ? 0.8 : 0.55; p.x = lerp(p.x, wx, k); p.y = lerp(p.y, wy, k); }   // ease into the host's place (the next answers finish it)
  p.px = px; p.py = py; p.hpLag = Math.max(p.hp, lag); p.hpLagDelay = lagD;
  if (p.hp < hp && !dead) { G.hurtFlash = 1; p.hpLagDelay = 0.35; NS.orig.shake(0.45); }
}
function netMove(ri) {   // one predicted step of our own figure; what it would do to the world is the host's business
  const p = G.player; if (p.dead) return;
  const n = NET_HERO_LISTS.map(k => G[k].length), rng = G.rng.s, view = G.time, gh = G.ghosts.length;   // the figure lives on the host's clock, the world on screen a moment behind it
  G.time = NS.simT += DT;
  try { NS.orig.updatePlayer(DT, ri); } finally { G.time = view; if (NS.mute) G.ghosts.length = gh; }
  NET_HERO_LISTS.forEach((k, i) => { if (G[k].length > n[i]) G[k].length = n[i]; }); if (rng !== undefined) G.rng.s = rng;
  if (!p.dash) for (const a of G.enemies) {
    if (a.airborne || !a.def || a.def.ghost) continue;
    const dx = a.x - p.x, dy = a.y - p.y, min = a.r + p.r, d2 = dx * dx + dy * dy; if (d2 >= min * min || d2 < 1e-8) continue;
    const d = Math.sqrt(d2), push = (min - d) * (a.def.boss || a.def.part ? 1 : 0.5); p.x -= dx / d * push; p.y -= dy / d * push;
  }
  collideWorld(p, p.r);
}
function netGuestStep(dt) {   // replaces update(): no rules here
  const S = NS.snaps, D = CONFIG.coopNet; G.clock += dt; updateFx(dt);
  if (!G.coop) return;
  const raw = NS.testBot ? NS.testBot(dt) : readHumanInput(), p = G.player;
  p.px = p.x; p.py = p.y;
  if (S.length) {
    // --- our own step: send it, play it
    const bit = (k, at) => { if (at > -1e8 && at !== NS.press[k]) { NS.press[k] = at; return true; } return false; };
    const r1 = v => Math.round(v * 1000) / 1000, press = (bit('a', raw.attackAt) ? 1 : 0) | (bit('s', raw.specialAt) ? 2 : 0) | (bit('d', raw.dashAt) ? 4 : 0);
    if (NS.hostState === 'play') {
      const i = [++NS.n, r1(raw.mx), r1(raw.my), r1(raw.aimX), r1(raw.aimY), (raw.lmb ? 1 : 0) | (raw.rmb ? 2 : 0), press];
      NS.inputs.push(i); if (NS.inputs.length > 90) NS.inputs.shift();
      Net.send({ k: 'in', i: NS.inputs.slice(-D.repeat) });
      netFeed(NS.ri, i); netMove(NS.ri);
    }
    // --- the world, a moment ago
    const last = S[S.length - 1], want = last.g.time - D.delay; NS.view += dt;
    if (Math.abs(want - NS.view) > 0.4) NS.view = want; else NS.view += (want - NS.view) * 0.06;
    let over = 0; while (S.length > 2 && S[1].g.time <= NS.view) { const o = S.shift(); if (o !== NS.shown && ++over < 5) netEffects(o); }
    const a = S[0], b = S[1] || a, u = b === a ? 0 : clamp((NS.view - a.g.time) / Math.max(1e-6, b.g.time - a.g.time), 0, 1);
    netView(a, b, u, dt);
  }
  G.trauma = Math.max(0, G.trauma);
}
function netEffects(a) {   // numbers, particles, sounds and shakes of one snapshot
  for (const t of a.tx || []) G.texts.push(t);
  for (const f of a.fx || []) { const n = f[0]; if (n === 'shake') { NS.orig.shake(f[1]); continue; } if (n === 'sfx') { NS.orig.sfx.call(Sfx, f[1]); continue; } if (!NET_FX.includes(n)) continue; const was = FX_FOE; FX_FOE = !!f[f.length - 1]; try { NS.orig[n](...f.slice(1, -1)); } finally { FX_FOE = was; } }
}
function netView(a, b, u, dt) {
  if (NS.shown !== a) {   // a new moment on screen: its facts, effects, numbers and sounds
    NS.shown = a; for (const k of NET_FAST) if (k !== 'clock') G[k] = a.g[k] === undefined ? null : a.g[k];
    const st = a.st === 'dead' || a.st === 'complete' ? a.st : 'play'; if (st !== 'play') { G.state = st; G.boonOffer = null; } else if (G.state === 'dead' || G.state === 'complete') G.state = 'play';
    netEffects(a);
  }
  for (const k of NET_LISTS) G[k] = netShow(k, a.l[k], b.l[k], u, dt);
  if (a.v) { if (!G.vents || G.vents.list.length !== a.v.length) G.vents = { cd: 0, next: 0, list: a.v.map(() => ({ hit: new Set() })) }; a.v.forEach((v, i) => { const t = G.vents.list[i]; [t.x, t.y, t.d, t.state, t.t] = v; if (b.v && b.v[i] && b.v[i][3] === v[3]) t.t = lerp(v[4], b.v[i][4], u); }); } else G.vents = null;
  eachHero((p, i) => {
    const h = a.h[i], n = b.h[i];
    if (i === 0) { const px = p.x, py = p.y, lag = p.hpLag; netOwn(p, h.p); p.px = px; p.py = py; if (Math.abs(n.p.x - h.p.x) + Math.abs(n.p.y - h.p.y) < 160) { p.x = lerp(h.p.x, n.p.x, u); p.y = lerp(h.p.y, n.p.y, u); } p.hpLag = Math.max(p.hp, lag - 60 * dt); if (p.dash && !p.dead && (NS.ghostT = (NS.ghostT || 0) - dt) <= 0) { NS.ghostT = 0.018; G.ghosts.push({ x: p.x, y: p.y, aim: p.aim, life: 0.2, max: 0.2 }); } }
    for (const k of NET_HERO_LISTS) G[k] = netShow(i + k, h[k], n[k], u, dt);
    G.decoy = h.decoy || null;
  });
}
function netChoose(m) { Net.send(m, true); G.boonOffer = null; G.state = 'play'; Input.attackAt = Input.specialAt = Input.dashAt = -1e9; }

// A hidden tab gets no animation frames, which would freeze the other player: a worker's clock keeps the game stepping.
function netBackground(on) {
  if (NS.worker) { NS.worker.terminate(); NS.worker = null; }
  if (!on) return;
  try {
    NS.worker = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 16)'], { type: 'text/javascript' }))); let at = performance.now();
    NS.worker.onmessage = () => { const now = performance.now(), d = Math.min(0.1, (now - at) / 1000); at = now; if (document.hidden && !manualMode) { lastT = now; tick(d); } };
  } catch (e) { NS.worker = null; }
}
const netLive = () => Net.on() && !!G.coop;   // a shared run: losing the window's focus does not pause it
NS.botOn = persona => { const B = coopBot(persona); NS.testBot = dt => B.think(dt); NS.testPick = true; };   // tests: a bot sits at the guest's screen
