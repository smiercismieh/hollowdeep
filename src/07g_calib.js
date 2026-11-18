// =====================================================================================
// §07g CALIBRATION LOG (0.97.56, D3 / HD-011 + HD-003): log-only counters per room, the same code for a human and the bot,
// so their logs compare 1:1. Reads the game, never changes it: no G.rng draw, no field on G or on any foe (state lives in
// WeakMaps here), so the Pact 0 replay and the resume check are untouched. Fields (per room, rounded at close):
//   hx[src|state|path] = [hits, damage, HP the Blade's swing armour absorbed]   path: blow (a front guard meets it),
//                        shot (a projectile), ground (hurtGround: no guard meets it). state = the foe's own state at the hit
//                        (riposte vs cut, slam vs contact); bosses carry their attack in src already, so state is ''.
//   dc[n]              = hits taken with n dash charges left (n capped at 3)
//   arm                = HP absorbed by the swing armour in the room
//   up = [attacking s, fight s]: attacking = Blade swing / Bow draw / Staff burst / any Special; fight = time with a live foe
//   tg[key] = [telegraphs, in range, dodged, hit, sum of tell-to-hit s]   key = src (+ '|' + state for foes)
//   tth[bucket] = hits that came from a telegraph, by time since the telegraph began (s)
//   ov[n]       = hits taken while n other telegraphs (other foes; n capped at 3) were in their wind-up or had ended it up to 0.5 s before
//                 (0.97.93, audit P2 proposal B, #37 / #93): a crowd of tells at once vs one readable threat
//   rp = [[who, phase, guard s, press s, held, swing s, kind, hit, dash, wind s], ...]   0.97.91 (HD-089, decision 027 Q15: measure first):
//        one row per riposte of the King (K), an Oathknight (O) or the Champion (C). guard s = the guard's age when the blow was parried (the
//        guard is drawn from its first frame; the first `raise` s it lets hits through); press s = the last Attack / Special press minus the
//        guard's start (negative: pressed before the guard went up; null: no press in the last 2 s, e.g. the bot); held = the Attack button
//        was still held and pressed before the guard went up (a chained string; null for the bot); swing s = the Blade swing in progress
//        started at this time relative to the guard (null without one); kind 'a' / 's' (a Special in progress); hit = the riposte hurt
//        the player; dash = the player dashed during its wind-up or strike; wind = its wind-up (s). At most 40 rows per room.
// Telegraph: a foe or boss entering a wind-up state (`*_w`, windup, crouch, reveal, swell, aim, cast). It resolves after its
// wind-up ends plus CALIB.window s: hit = the player took damage from that foe (or, for shots and floor marks, from its source
// name) meanwhile; otherwise, if the player was in range at any moment of the wind-up, dodged. "In range" per attack below; attacks
// aimed at the player (shots, marks, lanes) count as in range always. Approximations: walking out of reach counts as a dodge;
// two foes of one kind firing shots at once share their hits by order; a hit during the wind-up counts for that telegraph.
const CALIB = {
  window: 0.8, windowAny: 1.4,   // s after the wind-up in which a hit still belongs to it (aimed attacks travel longer)
  buckets: [0.3, 0.5, 0.8, 1.2],  // tell-to-hit histogram edges (s): <0.3, <0.5, <0.8, <1.2, >=1.2
  overlap: 0.5,                   // 0.97.93: a telegraph whose wind-up ended this recently still counts as live for `ov` (guessed, audit P2 proposal B)
  teleStates: new Set(['windup', 'crouch', 'reveal', 'swell', 'aim', 'cast']),
};
const calibIn = (r) => (e, p) => dist(e.x, e.y, p.x, p.y) < r(e, e.def.cfg || {}, p);
// in range at some moment of the wind-up (centre distance, the foe's reach from CONFIG plus the player's radius); 'any' = aimed
const CALIB_REACH = {
  'husk:windup': calibIn((e, c, p) => c.lungeDist + e.r + p.r), 'thrall:windup': calibIn((e, c, p) => c.lungeDist + e.r + p.r),
  'bulwark:windup': calibIn((e, c, p) => c.bashDist + e.r + p.r),
  'swarmer:crouch': calibIn((e, c, p) => c.pounceDist + e.r + p.r), 'stalker:reveal': calibIn((e, c, p) => c.pounceDist + e.r + p.r),
  'sporecap:swell': calibIn((e, c, p) => c.cloudRadius + p.r),
  'lasher:aim': calibIn((e, c) => c.range), 'lasher:bite_w': calibIn((e, c, p) => c.biteRange + e.r + p.r),
  'brute:windup': calibIn((e, c, p) => c.slamRadius + p.r), 'elite:windup': calibIn((e, c, p) => c.slamRadius + p.r),
  'oathknight:cut_w': calibIn((e, c, p) => e.r + c.reach + p.r), 'champion:cut_w': calibIn((e, c, p) => e.r + c.reach + p.r),
  'oathknight:riposte_w': calibIn((e, c, p) => e.r + c.riposteDist + c.reach + p.r), 'champion:riposte_w': calibIn((e, c, p) => e.r + c.riposteDist + c.reach + p.r),
  'champion:lunge_w': calibIn((e, c) => c.lunge.dist + e.r), 'champion:flare_w': calibIn((e, c, p) => c.flare.radius + p.r),
  'lancer:aim': calibIn((e, c) => c.thrustDist + e.r), 'lancer:sweep_w': calibIn((e, c, p) => c.sweepRadius + p.r),
  'warden:sweep_w': calibIn((e, c, p) => CONFIG.boss.sweep.range + p.r), 'warden:stomp_w': calibIn((e, c, p) => e.r + CONFIG.boss.stomp.radiusPad + p.r),
  'kiln:vent_w': calibIn((e, c, p) => CONFIG.kiln.vent.radius + p.r), 'kiln:overheat_w': calibIn((e, c, p) => CONFIG.kiln.overheat.radius + p.r),
  'kiln:breath_w': calibIn(() => CONFIG.kiln.breath.range), 'kiln:exhaust_w': calibIn(() => CONFIG.kiln.exhaust.range),
  'kiln:slam_w': calibIn((e, c, p) => CONFIG.kiln.slam.reach + CONFIG.kiln.slam.radius + p.r),
  'thorn:ring_w': calibIn((e, c, p) => CONFIG.thorn.ring.radius + p.r), 'thorn:lash_w': (e, p) => inLash(e, p.x, p.y, p.r),
  'king:combo_w': calibIn((e, c, p) => e.r + CONFIG.king.combo.reach + p.r), 'king:riposte_w': calibIn((e, c, p) => e.r + CONFIG.king.guard.riposteDist + p.r),
  'king:spin_w': calibIn((e, c, p) => CONFIG.king.lunge.spinRadius + p.r), 'king:rend_w': (e, p) => inRend(e, p.x, p.y, p.r),
};
const CALIB_RP = { king: 'K', oathknight: 'O', champion: 'C' };   // 0.97.91: foes whose parry answers with a riposte (HD-089)
const Calib = {
  open: new WeakMap(),   // foe -> its telegraph in progress
  opened: [],            // the same records, to settle at room close
  live: [],              // telegraphs whose wind-up ended, waiting for a hit or the end of their window
  foe: null,             // the foe whose update is running (set by 15_update next to G.hurtSrc); null for shots, marks, pools
  rpw: new WeakMap(),    // 0.97.91: guard / riposte watch per foe { st, g0, n }
  pressAt: { a: -1e9, s: -1e9 }, swing: { atk: null, at: -1e9 },   // the last Attack / Special press (03_input pressBind), the last Blade swing start
  reset() { this.open = new WeakMap(); this.opened.length = 0; this.live.length = 0; this.rpw = new WeakMap(); },
  press(k) { this.pressAt[k] = G.clock; },   // 0.97.91: from pressBind (human input only; the bot never presses)
  isTele(e) { const s = e.state; return typeof s === 'string' && (s.endsWith('_w') || CALIB.teleStates.has(s)); },
  key(e) { return e.def.boss ? hurtSrcOf(e) : foeName(e) + '|' + e.state; },
  // every play tick, after the foes moved (15_update)
  tick(dt) {
    const r = RunLog.room, p = G.player; if (!r || !p) return;
    let fight = false;
    if (p.atk && p.atk !== this.swing.atk) { this.swing.atk = p.atk; this.swing.at = G.clock - (p.atk.t || 0); }
    for (const e of G.enemies) {
      if (e.dead || e.def.part) continue;
      fight = true;
      if (CALIB_RP[e.type]) this.riposteWatch(e, p, r);
      const o = this.open.get(e);
      if (o && (o.state !== e.state || e.t < o.t)) { this.endWindup(o, e); this.open.delete(e); }
      if (this.isTele(e) && !this.open.get(e)) {
        const f = CALIB_REACH[e.type + ':' + e.state], n = { e, state: e.state, t: e.t, t0: G.runTime, key: this.key(e), src: hurtSrcOf(e), hit: false, ht: 0, f, aimed: !f, inRange: !f };
        this.open.set(e, n); this.opened.push(n);
      }
      const o2 = this.open.get(e);
      if (o2) { o2.t = e.t; if (!o2.inRange && !p.dead && o2.f(e, p)) o2.inRange = true; }
    }
    if (fight) {
      const u = r.up || (r.up = [0, 0]); u[1] += dt;
      if (p.atk || p.spec || (p.bow && p.bow.charging) || (p.staff && p.staff.n > 0)) u[0] += dt;
    }
    for (let i = this.live.length - 1; i >= 0; i--) { const o = this.live[i]; if (o.hit || G.runTime > o.until) { this.resolve(o); this.live.splice(i, 1); } }
  },
  // 0.97.91 (HD-089): one row per riposte (header). Reads states only; the parry itself happens in the foe's blocks() during the player's update
  riposteWatch(e, p, r) {
    let w = this.rpw.get(e); if (!w) { w = { st: '', g0: -1e9, n: null }; this.rpw.set(e, w); }
    if (e.state === w.st) { if (w.n && (e.state === 'riposte_w' || e.state === 'riposte') && p.dash) w.n[8] = 1; return; }
    const was = w.st; w.st = e.state;
    if (e.state === 'guard') { w.g0 = G.clock - e.t; return; }
    if (e.state === 'riposte_w' && was === 'guard') {
      const at = G.clock - e.t, g0 = w.g0, last = Math.max(this.pressAt.a, this.pressAt.s);
      const press = at - last <= 2 ? last - g0 : null, hum = !G.bot;
      const held = hum ? (bindHeld('attack') && this.pressAt.a < g0 ? 1 : 0) : null;
      const swing = p.atk && this.swing.atk === p.atk ? this.swing.at - g0 : null;
      const wind = e.def.boss ? bossT(e, CONFIG.king.guard.riposteWindup) : (e.def.cfg || {}).riposteWindup;
      const rd = x => x === null || x === undefined ? null : +x.toFixed(2);
      w.n = [CALIB_RP[e.type], e.phase || 0, rd(at - g0), hum ? rd(press) : null, held, rd(swing), p.spec ? 's' : 'a', 0, p.dash ? 1 : 0, rd(wind)];
      const rp = r.rp || (r.rp = []); if (rp.length < 40) rp.push(w.n);
      return;
    }
    if (was === 'riposte' || (was === 'riposte_w' && e.state !== 'riposte')) w.n = null;
  },
  endWindup(o, e) {
    const i = this.opened.indexOf(o); if (i >= 0) this.opened.splice(i, 1);
    o.until = G.runTime + (o.aimed ? CALIB.windowAny : CALIB.window);
    if (!e.dead || o.hit) this.live.push(o);
  },
  resolve(o) {
    const r = RunLog.room; if (!r) return;
    const tg = r.tg || (r.tg = {}), a = tg[o.key] || (tg[o.key] = [0, 0, 0, 0, 0]);
    a[0]++;
    if (o.hit) { a[1]++; a[3]++; a[4] += o.ht; }
    else if (o.inRange) { a[1]++; a[2]++; }
  },
  // from hurtPlayer, after the damage is known (dmg = taken, raw = before the swing armour)
  hurt(dmg, raw, path) {
    const r = RunLog.room, p = G.player; if (!r) return;
    const e = this.foe, src = G.hurtSrc || '?', st = e && !e.def.boss && typeof e.state === 'string' ? e.state : '';
    const hx = r.hx || (r.hx = {}), k = src + '|' + st + '|' + path, h = hx[k] || (hx[k] = [0, 0, 0]);
    const rw = e && this.rpw.get(e); if (rw && rw.n && (e.state === 'riposte' || e.state === 'riposte_w')) rw.n[7] = 1;   // 0.97.91: the riposte landed
    const absorbed = Math.max(0, raw - dmg);
    h[0]++; h[1] += dmg; h[2] += absorbed;
    if (absorbed) r.arm = (r.arm || 0) + absorbed;
    const dc = r.dc || (r.dc = [0, 0, 0, 0]); dc[Math.min(3, p ? p.dashCharges : 0)]++;
    // the telegraph this hit belongs to: the foe's own (open or in its window), else the oldest one with the same source name
    const o = e ? (this.open.get(e) || this.live.find(x => x.e === e && !x.hit)) : this.live.find(x => !x.hit && x.src === src);
    // 0.97.93 (audit P2 proposal B; #37, #93): how many other telegraphs were live at this hit (in their wind-up, or ended up to CALIB.overlap s ago)
    let ovn = 0; const now = G.runTime;
    for (const x of this.opened) if (x !== o && (!e || x.e !== e)) ovn++;
    for (const x of this.live) if (x !== o && (!e || x.e !== e) && now - (x.until - (x.aimed ? CALIB.windowAny : CALIB.window)) <= CALIB.overlap) ovn++;
    const ov = r.ov || (r.ov = [0, 0, 0, 0]); ov[Math.min(3, ovn)]++;
    if (!o || o.hit) return;
    o.hit = true; o.ht = G.runTime - o.t0;   // still in its wind-up: stays open and resolves when the wind-up ends
    const tth = r.tth || (r.tth = [0, 0, 0, 0, 0]), b = CALIB.buckets.findIndex(x => o.ht < x);
    tth[b < 0 ? CALIB.buckets.length : b]++;
  },
  // room closing (07c closeRoom): settle what is left, round
  close(r) {
    for (const o of this.live) this.resolve(o);
    for (const o of this.opened) if (o.hit) this.resolve(o);   // hit in a wind-up the room never saw end (death, exit)
    this.reset();
    if (r.up) r.up = r.up.map(x => +x.toFixed(1));
    if (r.tg) for (const k in r.tg) r.tg[k][4] = +r.tg[k][4].toFixed(2);
  },
};
