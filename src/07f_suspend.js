// =====================================================================================
// §07f RUN SNAPSHOT (0.97.46, Maciej): a run survives a closed tab, a Back click or a crash
// =====================================================================================
// enterRoom() saves the run right after the room being left is closed in the log and before the new room draws any
// G.rng number. Resuming restores that state and calls enterRoom(door, true) again, so the room is rebuilt exactly
// (layout, doors, waves); the fight itself then differs (foes' AI also draws from G.rng). Leaving mid-room therefore
// costs that room: it starts over with the HP you entered it with (Maciej: allowed, counted in the log as `resumes`,
// shown on the result card and in a Weekly record). The snapshot goes when the run ends (bankRun), so a death or a win
// can't be resumed. A snapshot from another build is never loaded (no migrations, like the save): it can only be given
// up, keeping half of the carried Embers like Abandon. Lab runs and the Codex never save one.
// A new piece of run state that lives in G and outlasts a room must be added to SUSPEND_KEYS (the "resume" regression
// check rebuilds every room of a run in a fresh page and compares).
const SUSPEND_KEYS = [
  'seed', 'time', 'runTime', 'kills', 'bossDefeatT', 'bossTime', 'chamber', 'combatCleared', 'runEmbers', 'emberFrac', 'fountainsUsed',
  'biome', 'biomeCleared', 'bossesSlain', 'bossTimes', 'embersShrine', 'embersKept', 'embersLost', 'embersPact',
  'boons', 'boonRej', 'boonCd', 'slotRej', 'slotCd', 'fortifyHp', 'rerolls', 'bonusMaxHp', 'shards', 'banished', 'banishes', 'banishMax',
  'metaHp', 'metaDmg', 'metaMove', 'metaDashRecharge', 'revivesLeft', 'metaAug', 'weapon', 'variant', 'tal',
  'pact', 'pactLevel', 'deadline', 'week', 'offerN', 'room', 'nextId', 'resumes', 'lastShotSlot',
  'wave', 'waveCount', 'waveBudgets', 'budget', 'carry', 'eliteWave', 'waveDelay', 'waveTimer',   // set per combat room; kept as they were for the rooms in between
];
const PLAYER_OBJ_KEYS = ['staff'];   // plain per-run objects on the player (numbers only); other objects are per-room motion
const snapClone = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));

const Suspend = {
  key: 'hollowdeep.run.v1',
  cached: undefined,   // undefined = not read yet, null = none
  read() {
    if (this.cached !== undefined) return this.cached;
    let s = null;
    try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) { s = null; }
    this.cached = s && typeof s === 'object' && s.g && s.door ? s : null;
    return this.cached;
  },
  has() { return !WIKI_MODE && !!this.read(); },
  fits(s) { s = s || this.read(); return !!s && s.v === VERSION && s.sv === CONFIG.meta.saveVersion; },
  write(s) {
    this.cached = s;
    try { localStorage.setItem(this.key, JSON.stringify(s)); } catch (e) { /* storage full or blocked: no resume, the run goes on */ }
  },
  clear() {
    this.cached = null;
    try { localStorage.removeItem(this.key); } catch (e) { /* blocked */ }
  },
  // called by enterRoom after RunLog.leaveRoom, before anything of the new room is built
  save(door) {
    if (WIKI_MODE || G.lab || !G.player) return;
    const g = {}; for (const k of SUSPEND_KEYS) g[k] = snapClone(G[k]);
    const p = {}, P = G.player;
    for (const k in P) { const v = P[k]; if (v === null || typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') p[k] = v; }
    for (const k of PLAYER_OBJ_KEYS) if (P[k]) p[k] = snapClone(P[k]);
    this.write({ v: VERSION, sv: CONFIG.meta.saveVersion, date: new Date().toISOString(), door: snapClone(door), rng: G.rng.s, g, p, log: snapClone(RunLog.cur) });
  },
  // the shrine writes Embers to the save at once: the snapshot must not hand them back (it was taken at the Threshold's door)
  afterShrine(n) {
    const s = this.read(); if (!s || G.lab) return;
    s.g.runEmbers = G.runEmbers; s.g.embersShrine = G.embersShrine; s.g.embersPact = G.embersPact;
    if (s.log) (s.log.shrines || (s.log.shrines = [])).push({ room: s.log.rooms.length, b: G.biome, embers: n });
    this.write(s);
  },
  // puts the saved run into G (no room yet); returns the door to enter
  restore(s) {
    clearRoomEntities();
    G.particles.length = 0; G.texts.length = 0; G.toasts.length = 0;
    for (const k of SUSPEND_KEYS) { if (k in s.g) G[k] = snapClone(s.g[k]); else delete G[k]; }
    G.rng = new RNG(G.seed); G.rng.s = s.rng | 0;
    G.ws = null; G.boonOffer = null; G.summary = null; G.banked = false; G.pactRecord = false;
    G.hitstop = 0; G.trauma = 0; G.hurtFlash = 0; G.deathT = 0; G.exit = null; G.fade = 0; G.banner = null; G.tip = null;
    G.player = Object.assign(makePlayer(), snapClone(s.p));
    recalcStats();
    G.player.hpLag = G.player.hp;
    RunLog.cur = snapClone(s.log) || null; RunLog.room = null;
    View.staticDirty = true; initAmbient();
    return s.door;
  },
  // Continue: the room the run was in starts over
  resume() {
    const s = this.read(); if (!s || !this.fits(s)) return false;
    Sfx.init();
    G.hubConfirm = false; G.weekOpen = false; G.pactOpen = false; G.settingsOpen = false; G.suspendAsk = false;
    const door = this.restore(s);
    G.resumes = (G.resumes || 0) + 1;
    if (RunLog.cur) RunLog.cur.resumes = G.resumes;
    G.state = 'play'; acc = 0;
    Input.clear(); Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9; Input.lmb = false;
    enterRoom(door, true);
    RunLog.ev('resume');
    toast('Run resumed: this room starts over');
    return true;
  },
  // Abandon from the title: like Abandon Run in the pause menu (half of the carried Embers kept)
  abandon() {
    const s = this.read(); if (!s) return;
    if (!this.fits(s)) { this.discard(s); return; }
    this.restore(s);
    bankRun(false);   // clears the snapshot, files the log as 'abandon'
    quitToTitle();
    toast(`Run abandoned: ${G.week ? 0 : pactEmbers(G.embersKept)} Embers banked`);
  },
  // another build's snapshot can't be loaded safely: bank half of its carried Embers from the numbers alone
  discard(s) {
    const g = s.g || {};
    let banked = 0;
    if (!g.week && Save.data && Number.isFinite(g.runEmbers)) {
      const kept = Math.floor(Math.max(0, g.runEmbers) * CONFIG.run.deathKeep);
      banked = Math.round(kept * pactEmberMultOf(g.pactLevel || 0));
      Save.data.embers += banked; Save.data.stats.totalEmbers += banked; Save.data.stats.runs++;
      Save.data.stats.bestDepth = Math.max(Save.data.stats.bestDepth, (g.combatCleared || 0) + (g.bossesSlain || 0));
      Save.write();
    }
    this.clear();
    RunLog.recoverKey(RunLog.key);   // the log's own checkpoint, filed as 'quit'
    G.suspendAsk = false;
    toast(`Run given up: ${banked} Embers banked`);
  },
  // one line for the title panel: where the run stands
  describe(s) {
    const g = s.g, d = s.door, B = CONFIG.biomes[g.biome] || CONFIG.biomes[0];
    let where;
    if (d.kind === 'interlude') where = 'The Threshold, after ' + B.name;
    else if (d.kind === 'boss') where = B.name + ', the boss';
    else if (d.kind === 'fountain') where = B.name + ', a Rest Fountain';
    else if (d.kind === 'exit') where = B.name + ', the way out';
    else where = `${B.name}, chamber ${(g.biomeCleared || 0) + 1} / ${B.chambers}`;
    const w = (WEAPON_NAMES[g.weapon] || g.weapon) + (g.variant && VARIANT_BY_ID[g.variant] ? ' · ' + VARIANT_BY_ID[g.variant].name : '');
    const hp = s.p ? `${Math.max(1, Math.round(s.p.hp))} / ${Math.round(s.p.maxHp)} HP` : '';
    const mode = g.week ? `Weekly ${g.week.id}` : g.pactLevel ? `Pact ${g.pactLevel}` : '';
    return { where, info: [w, mode, hp, `${g.runEmbers || 0} Embers carried`, fmtTime(g.runTime || 0)].filter(Boolean).join('  ·  ') };
  },
};

// The browser asks before a tab with a run in progress is closed or left with Back. Not on F5 / Ctrl+R (Maciej):
// reloading resumes the run anyway. The reload button in the browser bar can't be told apart from closing, so it asks.
let reloadKeyAt = -1e9;
if (!WIKI_MODE) {
  window.addEventListener('keydown', e => {
    if (e.code === 'F5' || ((e.ctrlKey || e.metaKey) && e.code === 'KeyR')) reloadKeyAt = performance.now();
  }, true);
  window.addEventListener('beforeunload', e => {
    if (!runInProgress() || performance.now() - reloadKeyAt < CONFIG.run.reloadGraceMs) return;
    e.preventDefault(); e.returnValue = '';
  });
}
function runInProgress() { return !!(G.player && !G.banked && !G.lab && !G.player.dead && G.state !== 'hub' && G.state !== 'title' && !HD_NO_LEAVE_GUARD.on); }
const HD_NO_LEAVE_GUARD = { on: false };   // the regression suite navigates mid-run
