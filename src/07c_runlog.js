// =====================================================================================
// §7c RUN LOG — what happened in each run, kept in localStorage and exported from the hub
// as JSON so playtests can be analysed afterwards (offers vs picks, damage by source...).
// =====================================================================================
const RunLog = {
  key: 'hollowdeep.log.v1', max: 60, cur: null, room: null, n: -1,
  load(key = this.key) {
    try { const a = JSON.parse(localStorage.getItem(key)); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  },
  store(runs, key = this.key) {
    const main = key === this.key; runs = runs.slice(-(main ? this.max : CONFIG.lab.logMax));
    if (main) this.n = runs.length; else this.nLab = runs.length;
    try { localStorage.setItem(key, JSON.stringify(runs)); } catch (e) { /* storage full or blocked */ }
  },
  count() { if (this.n < 0) this.n = this.load().length; return this.n; },   // cached: the hub asks every frame
  nLab: -1, countLab() { if (this.nLab < 0) this.nLab = this.load(CONFIG.lab.logKey).length; return this.nLab; },
  keyOf(c) { return c && c.lab ? CONFIG.lab.logKey : this.key; },   // 0.97.26: a Lab run goes to the lab log (18b)

  begin() {
    if (this.cur) this.end('restart');   // a run restarted from the pause menu never banked
    this.cur = {
      v: VERSION, date: new Date().toISOString(), weapon: G.weapon, variant: G.variant || undefined, tal: G.tal || undefined, trial: TRIAL_ON ? 1 : undefined, week: G.week ? G.week.id : undefined, seed: G.seed,   // 0.97.36: the Weekly Descent   // 0.97.31: weapon variant
      upgrades: Object.assign({}, Save.data.upgrades), bot: !!G.bot, log: 2,   // log 2 (0.97.06): per room dealt / heal / ev / killsBy, boss fight detail
      rooms: [], picks: [], revives: [], rerolls: 0,
      env: Object.assign(this.envInfo(), { hz: screenHz(), cap: opt('fpsCap') || 0 }),   // 0.97.17: browser, GPU, canvas size (for the per-room frame times); 0.97.24: screen refresh, frame cap
      pact: { lv: G.pactLevel || 0, ranks: Object.assign({}, G.pact || {}) },   // 0.97.23: the Pact of this run (lv 0 = the plain game)
    };
    if (G.lab) this.cur.lab = Object.assign({}, G.lab.info);   // 0.97.26: what the Lab set up (mode, scene / stage, build source)
    this.room = null;
  },
  // called first thing in enterRoom: closes the room being left and notes which door was taken
  leaveRoom(door) {
    const r = this.room; if (!r || !this.cur) return;
    if (G.doors && G.doors.length) {
      r.doors = G.doors.map(d => d.kind === 'combat' ? (d.reward || 'none') : d.kind);
      r.took = G.doors.indexOf(door);
      // 0.97.72 (HD-026): a door choice with a boon or upgrade door in it, as 'door:<taken>|<offered, sorted>' (logsum.py counts them)
      if (r.doors.some(k => k === 'boon' || k === 'upgrade') && r.took >= 0) this.ev('door:' + r.doors[r.took] + '|' + r.doors.slice().sort().join('+'));
    }
    this.closeRoom();
  },
  closeRoom() {
    const r = this.room, p = G.player; if (!r) return;
    const t0 = r.t0; r.dur = +(G.runTime - t0).toFixed(1); delete r.t0;
    r.kills = G.kills - r.k0; delete r.k0;
    r.hpOut = p ? Math.max(0, Math.round(p.hp)) : 0;
    const pf = this.perfSummary(); if (pf) r.perf = pf;   // 0.97.17
    this.pf = null;
    if (r.kind === 'boss') {
      const b = G.enemies.find(e => e.def.boss);
      r.bossHpPct = b && !b.dead ? Math.round(100 * b.hp / b.maxHp) : 0;
    }
    this.tidy(r, t0);
    Calib.close(r);   // 0.97.56 (07g)
    this.room = null;
  },
  // 0.97.06: round the running sums and drop empty records, so the export stays readable
  tidy(r, t0) {
    const round = o => { for (const k in o) o[k] = Math.round(o[k]); return o; };
    if (r.dealt) round(r.dealt);
    if (r.heal !== undefined) r.heal = Math.round(r.heal);
    const f = r.fight;
    if (f) {
      round(f.dmg);
      const end = f.end !== undefined ? f.end : +(G.runTime - t0).toFixed(1), starts = f.pt.filter(x => x !== undefined);
      f.phases = starts.map((t, i) => +((i + 1 < starts.length ? starts[i + 1] : end) - t).toFixed(1));
      delete f.pt; delete f.end; delete f.last;
    }
  },
  // called at the end of enterRoom, once the room is set up
  enterRoom() {
    if (!this.cur) return;
    const p = G.player, k = G.room.kind;
    this.room = { b: G.biome, ch: k === 'combat' ? G.chamber : 0, kind: k, reward: G.room.reward,
      t0: G.runTime, k0: G.kills, hpIn: p ? Math.round(p.hp) : 0, maxHp: p ? p.maxHp : 0, dmg: 0, hits: {} };
    this.cur.rooms.push(this.room);
    Calib.reset();
    this.perfReset();
    this.checkpoint();
  },
  // --- 0.97.17: frame times per room (Maciej: measured automatically, nobody reads an FPS counter mid-fight) ---
  // Only frames in 'play' count (no menus, boon picks, pause). ft = time between two animation frames, i.e. what the
  // player sees: it stretches when the CPU or the GPU falls behind. cpu = our own tick + render JS time; Canvas 2D work
  // is only recorded there and rasterised later, so a GPU-bound frame shows a long ft with a short cpu.
  // Peaks: enemies, particles, hostile shapes (projectiles + hazards + rings + zones) seen in the room.
  pf: null, firstSeen: {},   // firstSeen: page time a boss state was first drawn (0.97.21)
  perfReset() {
    const P = CONFIG.perf;
    this.pf = { h: new Uint32Array(P.bins + 1), c: new Uint32Array(P.bins + 1), n: 0, sum: 0, cpuSum: 0, max: 0, slow: 0, stall: 0, gap: 0,
      win: 0, winN: 0, low: 0, ent: 0, fx: 0, shots: 0, cpuMax: 0, sl: [], tintSum: 0, tintMax: 0, paints: 0 };
  },
  perfFrame(ms, cpu, tk) {
    const f = this.pf, P = CONFIG.perf; if (!f || !this.room || !(ms > 0)) return;
    if (ms > P.gapMs) { f.gap++; f.win = f.winN = 0; return; }
    const bin = x => Math.min(P.bins, Math.floor(x / P.binMs));
    f.h[bin(ms)]++; f.c[bin(cpu)]++; f.n++; f.sum += ms; f.cpuSum += cpu;
    if (ms > f.max) f.max = ms;
    if (cpu > f.cpuMax) f.cpuMax = cpu;
    if (ms > P.slowMs) f.slow++;
    // 0.97.21 (King stutter, kolega 2): which boss state, how long it had run, whether it was new to this page
    const b = G.enemies.find(e => e.def.boss || e.type === 'champion'), key = b ? b.type + ':' + b.state.replace(/_.*/, '') : '';
    if (key && this.firstSeen[key] === undefined) this.firstSeen[key] = AT;
    for (const e of G.enemies) if (this.firstSeen['foe:' + e.type] === undefined) this.firstSeen['foe:' + e.type] = AT;   // first foe of a type on this page
    if (ms > P.stallMs) f.stall++;
    let tint = G.corpses.length; for (const e of G.enemies) if (e.flash > 0 || e.slow || e.burn) tint++;   // 0.97.27: tinted bodies (offscreen passes) every frame
    f.tintSum += tint; if (tint > f.tintMax) f.tintMax = tint;
    if (ms > P.logMs) {   // 0.97.24: every frame > logMs (was > stallMs), with the tick's share of the JS time
      if (f.sl.length < P.stallLog) {
        const r1 = x => Math.round(x * 10) / 10, s = { t: r1(G.runTime - this.room.t0), ms: r1(ms), cpu: r1(cpu), fx: G.particles.length, sh: G.projectiles.length + G.hazards.length + G.rings.length + G.zones.length, n: G.enemies.length };
        if (tk !== undefined) s.tk = r1(tk);
        s.tint = tint;   // 0.97.24: tinted bodies (hit flash, frost, burn) and dissolving corpses in this frame
        if (b) { s.st = (b.phase || 1) + ':' + b.state; if (AT - this.firstSeen[key] < P.freshS) s.fresh = 1; }
        const nf = [...new Set(G.enemies.filter(e => AT - this.firstSeen['foe:' + e.type] < P.freshS).map(e => e.type))]; if (nf.length) s.newFoes = nf;
        if (G.hitstop > 0) s.hs = 1;
        f.sl.push(s);
      }
    }
    f.win += ms; f.winN++;
    if (f.win >= 1000) { const fps = f.winN * 1000 / f.win; if (!f.low || fps < f.low) f.low = fps; f.win = f.winN = 0; }   // worst whole second
    f.ent = Math.max(f.ent, G.enemies.length); f.fx = Math.max(f.fx, G.particles.length);
    f.shots = Math.max(f.shots, G.projectiles.length + G.hazards.length + G.rings.length + G.zones.length);
  },
  perfSummary() {
    const f = this.pf, P = CONFIG.perf; if (!f || f.n < P.minFrames) return f && f.gap ? { gap: f.gap } : null;
    const r1 = x => Math.round(x * 10) / 10;
    const pct = (h, q) => { const want = q * f.n; let acc = 0; for (let i = 0; i <= P.bins; i++) { acc += h[i]; if (acc >= want) return Math.min((i + 1) * P.binMs, r1(h === f.h ? f.max : 1e9)); } return P.bins * P.binMs; };   // upper edge of the bin (never above the slowest frame)
    const o = { n: f.n, fps: r1(f.n * 1000 / f.sum), p50: pct(f.h, 0.5), p95: pct(f.h, 0.95), p99: pct(f.h, 0.99), max: r1(f.max),
      slow: f.slow, stall: f.stall, cpu: r1(f.cpuSum / f.n), cpu95: pct(f.c, 0.95), cpuMax: r1(f.cpuMax), ent: f.ent, fx: f.fx, shots: f.shots };
    if (f.tintMax) { o.tintMax = f.tintMax; o.tint = r1(f.tintSum / f.n); }
    if (f.paints) o.tintPaints = r1(f.paints / f.n);   // 0.97.28: cached tint redraws per frame   // 0.97.27: tinted bodies per frame, peak and mean
    if (f.sl.length) o.sl = f.sl;   // 0.97.21: the long frames themselves
    if (f.low) o.low = r1(f.low);
    if (f.gap) o.gap = f.gap;
    return o;
  },
  // once per page: browser, GPU name (WebGL debug info, where the browser gives it), pixel ratio, canvas size
  envCache: null,
  envInfo() {
    if (!this.envCache) {
      let gpu = '';
      try {
        const gl = document.createElement('canvas').getContext('webgl');
        if (gl) {
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
          const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
        }
      } catch (e) { /* no WebGL: gpu stays empty */ }
      this.envCache = { ua: navigator.userAgent, gpu, cores: navigator.hardwareConcurrency || 0 };
    }
    const cv = typeof canvas !== 'undefined' ? canvas : null;
    return Object.assign({}, this.envCache, { dpr: +(window.devicePixelRatio || 1).toFixed(2), cw: cv ? cv.width : 0, ch: cv ? cv.height : 0 });
  },
  // --- 0.97.06: what happened, not only what hurt (for balancing) -------------------------------
  // r.ev: counters (dash, special, parts broken, hatched pods, fed Stokers, rings missed...);
  // r.dealt: damage the player dealt by kind (burn split by source); r.heal: HP healed;
  // r.killsBy: kills by foe type; r.fight (boss rooms and the court duel): states entered
  // (attacks started, windows opened), damage to the boss by armoured / normal / exposed, phase lengths.
  tintPaint() { if (this.pf) this.pf.paints++; },
  ev(name, n = 1) { const r = this.room; if (!r) return; const e = r.ev || (r.ev = {}); e[name] = (e[name] || 0) + n; },
  // 0.97.57 (#125): a counter for the run already filed by end() (the post-run screen's Copy result), on its last room's ev
  evDone(name, n = 1) {
    const L = this.last; if (!L) return;
    const runs = this.load(L.k), r = runs.find(x => x && x.date === L.date), x = r && r.rooms[r.rooms.length - 1]; if (!x) return;
    const e = x.ev || (x.ev = {}); e[name] = (e[name] || 0) + n; this.store(runs, L.k);
  },
  kill(e) { const r = this.room; if (!r) return; const k = r.killsBy || (r.killsBy = {}); k[e.type] = (k[e.type] || 0) + 1; },
  healed(n) { const r = this.room; if (!r || !(n > 0)) return; r.heal = (r.heal || 0) + n; },
  fight(e) {
    const r = this.room; if (!r) return null;
    if (!r.fight) r.fight = { who: e.type, st: {}, dmg: { armored: 0, normal: 0, exposed: 0 }, pt: [], last: '' };
    return r.fight;
  },
  dealt(e, dmg, kind, o, hm) {
    const r = this.room; if (!r || !(dmg > 0)) return;
    const d = r.dealt || (r.dealt = {}), key = kind === 'burn' ? 'burn:' + (o.burnSrc || 'misc') : kind;
    d[key] = (d[key] || 0) + dmg;
    if (e.def.boss || (G.duel && e.type === 'champion')) {
      const f = this.fight(e), vm = (e.vuln || 1) * (hm || 1);
      f.dmg[vm < 0.999 ? 'armored' : vm > 1.001 ? 'exposed' : 'normal'] += dmg;
    } else if (e.def.part) { const f = r.fight; if (f) f.dmg.parts = (f.dmg.parts || 0) + dmg; }
  },
  // called every frame for the boss (and the duel's Champion): counts each state it enters, notes phase starts
  bossTick(e) {
    if (!this.room) return;
    const f = this.fight(e);
    if (e.state !== f.last) {
      f.last = e.state;
      if (e.state !== 'idle' && e.state !== 'intro') f.st[e.state] = (f.st[e.state] || 0) + 1;
    }
    const ph = (e.phase || 1) - 1;
    if (f.pt[ph] === undefined && e.state !== 'intro') f.pt[ph] = +(G.runTime - this.room.t0).toFixed(1);
  },
  bossDown() { const r = this.room; if (r && r.fight) r.fight.end = +(G.runTime - r.t0).toFixed(1); },
  cleared() { if (this.room) this.room.clearT = +(G.runTime - this.room.t0).toFixed(1); this.checkpoint(); },
  hit(dmg) {
    const r = this.room; if (!r) return;
    const s = G.hurtSrc || '?', h = r.hits[s] || (r.hits[s] = [0, 0]);
    h[0]++; h[1] += dmg; r.dmg += dmg;
    const hp = G.player ? Math.max(0, Math.round(G.player.hp)) : 0; if (r.hpMin === undefined || hp < r.hpMin) r.hpMin = hp;   // 0.97.06: lowest HP in the room
    this.cur.lastHit = s;
  },
  shrine(n) { if (this.cur) (this.cur.shrines || (this.cur.shrines = [])).push({ room: this.cur.rooms.length - 1, b: G.biome, embers: n }); },   // one entry per banking
  revive() { if (this.cur) this.cur.revives.push({ room: this.cur.rooms.length - 1, by: this.cur.lastHit || '?' }); },
  rerolled() { if (this.cur) this.cur.rerolls++; },
  pick(cards, i) {
    if (!this.cur) return;
    const door = G.boonOffer && G.boonOffer.door;   // 0.97.72: 'upgrade' = the offer of an upgrade door
    this.cur.picks.push({ room: this.cur.rooms.length - 1, b: G.biome, ...(door ? { door } : {}), offered: cards.map(c => (c.fill ? '*' : '') + (c.aug ? c.id + '/' + c.aug + ':A' : c.id + ':' + 'CREX'[c.rarity] + (c.upgrade !== undefined ? '+' : '') + (c.replaces ? '>' + c.replaces + (c.carry && c.carry.length ? '^' + c.carry.length : '') : ''))), took: i });   // '+' = upgrade of an owned boon, 'id/aug:A', '^n' = augments carried by a swap, leading '*' = thin-pool fill (0.97.16) = augment (0.94), '>old' = replaces the slot's boon (0.97.08)
    this.checkpoint();
  },
  end(result) {
    const c = this.cur; if (!c) return;
    this.closeRoom();
    Object.assign(c, {
      result, time: +G.runTime.toFixed(1), chambers: G.combatCleared, bossTimes: G.bossTimes.map(t => t === null ? null : +t.toFixed(1)),   // null = a boss the Lab (or debug) skipped
      kills: G.kills, embers: G.runEmbers + (G.embersShrine || 0), carried: G.runEmbers, kept: G.embersKept, lost: G.embersLost, boons: G.boons.map(boonLogId),
    });
    if (result === 'death') c.killedBy = c.lastHit || '?';
    if (c.pact && c.pact.lv) { c.pact.embers = G.embersPact || 0; if (G.pactRecord) c.pact.record = true; }   // 0.97.23: Embers added by the Pact, new record for the weapon
    delete c.lastHit;
    const k = this.keyOf(c), runs = this.load(k); runs.push(c); this.store(runs, k);
    this.last = { k, date: c.date };   // 0.97.57 (#125): evDone writes to the filed run
    this.cur = null;
    try { localStorage.removeItem(k + '.cur'); } catch (e) { /* blocked */ }
  },
  // The run in progress is saved at every room, clear and pick, so a run that never ends (tab
  // closed, page reloaded) still reaches the log: recover() files it as 'quit' at the next start.
  checkpoint() {
    if (!this.cur) return;
    const snap = Object.assign({}, this.cur, { result: 'quit', time: +G.runTime.toFixed(1), chambers: G.combatCleared, bossTimes: G.bossTimes.map(t => t === null ? null : +t.toFixed(1)),
      kills: G.kills, embers: G.runEmbers + (G.embersShrine || 0), boons: G.boons.map(boonLogId) });
    try { localStorage.setItem(this.keyOf(this.cur) + '.cur', JSON.stringify(snap)); } catch (e) { /* storage full or blocked */ }
  },
  recover() { this.recoverKey(this.key); this.recoverKey(CONFIG.lab.logKey); },
  recoverKey(key) {
    let snap = null;
    try { snap = JSON.parse(localStorage.getItem(key + '.cur')); localStorage.removeItem(key + '.cur'); } catch (e) { return; }
    if (!snap || typeof snap !== 'object' || !Array.isArray(snap.rooms)) return;
    for (const r of snap.rooms) { delete r.t0; delete r.k0; if (r.fight) delete r.fight.last; }
    delete snap.lastHit;
    const runs = this.load(key); runs.push(snap); this.store(runs, key);
  },
  export(key = this.key) {
    const runs = this.load(key), lab = key !== this.key;
    if (!runs.length) { toast(lab ? 'No lab runs logged yet' : 'No runs logged yet'); return; }
    const json = JSON.stringify({ game: 'Hollowdeep', exported: new Date().toISOString(), version: VERSION, lab, runs }, null, 1);
    const d = new Date(), pad = n => String(n).padStart(2, '0');
    const name = `hollowdeep-${lab ? 'lab' : 'log'}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
    try {
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast(`Log exported: ${runs.length} run${runs.length === 1 ? '' : 's'}`);
    } catch (e) { toast('Export failed'); }
  },
};
// Who is hurting the player right now: set by the update loops (enemy, projectile, hazard...)
// so hurtPlayer can attribute damage without every call site passing a name.
function hurtSrcOf(e) { return e.def.boss ? `${e.def.name}: ${e.state.replace(/_.*/, '')}` : foeName(e); }

function boonLogId(b) { return b.id + ':' + 'CREX'[b.rarity] + (b.augs || []).map(a => '/' + a).join(''); }   // 0.94: 'blazing_wake:R/long_embers'
