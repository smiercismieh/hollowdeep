// =====================================================================================
// §14 BOT — simple autopilot for smoke tests (not a good player, just a busy one)
// =====================================================================================
const Bot = {
  shop: false,       // 0.97.38: buy at the Forge (balance runs only; off keeps the Pact 0 replay)
  volleyRecall: 4,   // 0.97.38: Volley: recall at this many planted arrows
  src: { mx: 0, my: 0, aimX: 640, aimY: 360, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 },
  strafe: 1, strafeT: 0, rng: new RNG(99),
  reaction: 0.25,   // seconds before the bot reacts to a threat (a human-ish delay)
  // 0.97.56 (D3, HD-011): skill persona. The default ('expert') is today's bot to the bit: `sees` returns at once and the
  // uptime gate is off, so no draw from Bot.rng or G.rng is added (the Pact 0 replay plays with it).
  persona: null, missRng: null, seenMap: new WeakMap(),
  setPersona(o) {
    const P = this.persona = Object.assign({}, BOT_PERSONAS.expert, o || {});
    this.reaction = P.reaction;
    this.missRng = P.miss > 0 ? new RNG(P.seed) : null;   // its own stream: never G.rng, never Bot.rng
    this.seenMap = new WeakMap();
    return P;
  },
  // Miss a telegraph: one roll per attack instance (object o + its state), made the first time the bot would act on it.
  // `_w` / `_a` suffixes are folded, so a wind-up and its active part are one telegraph; the same state starting again
  // (its clock ran back) is a new one.
  sees(o) {
    const P = this.persona; if (!P || !(P.miss > 0)) return true;
    const raw = o.state, st = typeof raw === 'string' ? raw.replace(/_[wa]$/, '') : '', t = typeof o.t === 'number' ? o.t : 0;
    let r = this.seenMap.get(o);
    if (!r || r.st !== st || (r.raw === raw && t < r.t)) { r = { st, raw, t, missed: this.missRng.f() < P.miss }; this.seenMap.set(o, r); }
    r.raw = raw; r.t = t;
    return !r.missed;
  },
  nav: { arena: null, cell: 20, cols: 0, rows: 0, free: null, goal: -1, field: null },
  // Coarse grid + BFS distance field so the bot can walk around obstacles to doors/pickups.
  navDir(tx, ty) {
    const n = this.nav, p = G.player, F = FLOOR;
    if (n.arena !== G.arena) {
      n.arena = G.arena; n.cols = Math.ceil((F.x1 - F.x0) / n.cell); n.rows = Math.ceil((F.y1 - F.y0) / n.cell);
      n.free = new Uint8Array(n.cols * n.rows); n.goal = -1;
      for (let j = 0; j < n.rows; j++) for (let i = 0; i < n.cols; i++)
        n.free[j * n.cols + i] = circleFree(F.x0 + (i + 0.5) * n.cell, F.y0 + (j + 0.5) * n.cell, p.r + 1) ? 1 : 0;
    }
    const cellOf = (x, y) => [clamp(Math.floor((x - F.x0) / n.cell), 0, n.cols - 1), clamp(Math.floor((y - F.y0) / n.cell), 0, n.rows - 1)];
    let [gi, gj] = cellOf(tx, ty);
    if (!n.free[gj * n.cols + gi]) { // nearest free cell to the goal
      let best = -1, bd = 1e9;
      for (let k = 0; k < n.free.length; k++) if (n.free[k]) { const d = (k % n.cols - gi) ** 2 + (Math.floor(k / n.cols) - gj) ** 2; if (d < bd) { bd = d; best = k; } }
      gi = best % n.cols; gj = Math.floor(best / n.cols);
    }
    const goal = gj * n.cols + gi;
    if (goal !== n.goal) {
      n.goal = goal; n.field = new Int32Array(n.free.length).fill(-1);
      const q = [goal]; n.field[goal] = 0;
      for (let h = 0; h < q.length; h++) {
        const c = q[h], ci = c % n.cols, cj = Math.floor(c / n.cols);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= n.cols || nj >= n.rows) continue;
          const k = nj * n.cols + ni; if (!n.free[k] || n.field[k] >= 0) continue;
          n.field[k] = n.field[c] + 1; q.push(k);
        }
      }
    }
    const [pi, pj] = cellOf(p.x, p.y), pc = pj * n.cols + pi;
    if (pc === goal) return { x: tx - p.x, y: ty - p.y };
    if (n.field[pc] < 0) {   // 0.97.08: pressed into a block, its cell centre counts as blocked: step to the nearest reachable cell
      let bk = -1, bd = 1e9;   // (before, it walked straight at the goal: into the block, forever, e.g. a rooted Vinelasher behind it)
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const ni = pi + di, nj = pj + dj; if (ni < 0 || nj < 0 || ni >= n.cols || nj >= n.rows) continue;
        const k = nj * n.cols + ni; if (n.field[k] < 0) continue;
        const d = n.field[k] * 4 + di * di + dj * dj; if (d < bd) { bd = d; bk = k; }
      }
      if (bk < 0) return { x: tx - p.x, y: ty - p.y };
      return { x: F.x0 + (bk % n.cols + 0.5) * n.cell - p.x, y: F.y0 + (Math.floor(bk / n.cols) + 0.5) * n.cell - p.y };
    }
    let best = null, bv = n.field[pc];
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ni = pi + di, nj = pj + dj; if ((!di && !dj) || ni < 0 || nj < 0 || ni >= n.cols || nj >= n.rows) continue;
      const k = nj * n.cols + ni, v = n.field[k];
      if (v >= 0 && v < bv && (di === 0 || dj === 0 || (n.free[pj * n.cols + ni] && n.free[nj * n.cols + pi]))) { bv = v; best = [ni, nj]; }
    }
    if (!best) return { x: tx - p.x, y: ty - p.y };
    return { x: F.x0 + (best[0] + 0.5) * n.cell - p.x, y: F.y0 + (best[1] + 0.5) * n.cell - p.y };
  },
  think(dt) {
    const s = this.src, p = G.player;
    s.mx = 0; s.my = 0; s.lmb = false;
    if (!p || p.dead) return s;
    const see = o => this.sees(o);
    this.strafeT -= dt;
    if (this.strafeT <= 0) { this.strafe *= -1; this.strafeT = this.rng.range(0.8, 2.0); }
    let mx = 0, my = 0;
    const goTo = (x, y) => { const v = this.navDir(x, y), l = Math.hypot(v.x, v.y); if (l > 2) { mx = v.x / l; my = v.y / l; } s.aimX = x; s.aimY = y; };
    let tgt = null, best = 1e9;
    for (const e of G.enemies) {
      const d = dist(p.x, p.y, e.x, e.y), w = (e.type === 'bonecaller' || e.type === 'hexer') ? d * 0.7 : d;
      if (w < best) { best = w; tgt = e; }
    }
    if (G.goal) tgt = botGoalTarget(tgt);   // HD-101 (13g)
    const reward = G.pickups.find(k => k.reward);
    // 0.97.02 Kiln: Stokers first (they bleed its Pressure); otherwise work its valves from behind
    const kilnB = G.enemies.find(e => e.type === 'kiln' && !e.dead);
    if (kilnB) { let sb = 1e9; for (const e of G.enemies) if (e.type === 'stoker' && !e.dead) { const d = dist(p.x, p.y, e.x, e.y); if (d < sb) { sb = d; tgt = e; } } }
    // 0.97.04 Thornmother: her parts first (roots while she is rooted, pods before they hatch, petals while she charges)
    const thornB = G.enemies.find(e => e.type === 'thorn' && !e.dead);
    if (thornB) {
      let sb = 1e9, pick = null;
      for (const e of G.enemies) if (e.def.part && !e.dead && !e.untargetable) {
        const late = e.type === 'broodpod' ? 1 - 0.5 * clamp(e.t / e.def.cfg.grow, 0, 1) : 1, d = dist(p.x, p.y, e.x, e.y) * late;
        if (d < sb) { sb = d; pick = e; }
      }
      if (pick && !(thornB.state === 'uprooted' || thornB.state === 'bared')) tgt = pick;
      else if (thornB.state === 'uprooted' || thornB.state === 'bared') tgt = thornB;
    }
    const flank = tgt && tgt.type === 'kiln' && tgt.phase < 3 && !tgt.untargetable && tgt.state !== 'overheat' && tgt.state !== 'overheat_w';
    if (flank) {
      const ranged = G.weapon !== 'blade', R = lashOn() ? tgt.r + p.r + 60 : ranged ? 230 : tgt.r + p.r + 22, fa = tgt.face + Math.PI + this.strafe * 0.25;
      const gx = clamp(tgt.x + Math.cos(fa) * R, FLOOR.x0 + 30, FLOOR.x1 - 30), gy = clamp(tgt.y + Math.sin(fa) * R, FLOOR.y0 + 30, FLOOR.y1 - 30);
      const v = this.navDir(gx, gy), l = Math.hypot(v.x, v.y), d = dist(p.x, p.y, tgt.x, tgt.y);
      if (l > 8) { mx = v.x / l; my = v.y / l; }
      s.aimX = tgt.x; s.aimY = tgt.y;
      const behind = kilnBehind(tgt, p.x, p.y, CONFIG.kiln.valves.arcDeg);
      if (G.weapon === 'bow') { s.lmb = !(p.bow && p.bow.charging && p.bow.t >= bowCfg().chargeTime * 1.04) || !behind; if (behind && p.specialCd <= 0) s.specialAt = G.clock; }
      else if (G.weapon === 'staff') { s.lmb = d < (lashOn() ? LC().reach + tgt.r : 430); if (behind && p.specialCd <= 0 && p.staff && p.staff.charge >= CONFIG.staff.chargeMax * 0.5) s.specialAt = G.clock; }
      else { s.lmb = d < tgt.r + p.r + 70; if (behind && p.specialCd <= 0 && d < 200) s.specialAt = G.clock; }
    } else if (tgt) {
      const d = dist(p.x, p.y, tgt.x, tgt.y) || 1;
      s.aimX = tgt.x; s.aimY = tgt.y;
      const ux = (tgt.x - p.x) / d, uy = (tgt.y - p.y) / d;
      const guarded = (tgt.type === 'bulwark' && tgt.guardDown <= 0) || ((tgt.type === 'oathknight' || tgt.type === 'champion' || tgt.type === 'king') && tgt.state === 'guard');   // 0.97: the court's parry stance
      if (guarded && Math.abs(angDiff(tgt.face, Math.atan2(p.y - tgt.y, p.x - tgt.x))) < 1.3) {
        // facing its shield: circle around it (and break the guard with the special when it is ready)
        mx = -uy * this.strafe + ux * 0.2; my = ux * this.strafe + uy * 0.2;
        s.lmb = false;
        if (p.specialCd <= 0 && d < 160) s.specialAt = G.clock;
      } else if (G.weapon === 'bow') {
        // kite at ~230 px, hold to full charge, release, repeat; fan when something is close-ish
        if (d < 170) { mx = -ux * 0.8 - uy * this.strafe * 0.6; my = -uy * 0.8 + ux * this.strafe * 0.6; }
        else if (d > 300) { const v = this.navDir(tgt.x, tgt.y), l = Math.hypot(v.x, v.y) || 1; mx = v.x / l; my = v.y / l; }
        else { mx = -uy * this.strafe; my = ux * this.strafe; }
        s.lmb = !(p.bow && p.bow.charging && p.bow.t >= bowCfg().chargeTime * 1.04);
        if (p.specialCd <= 0 && d < 300 && !(p.bow && p.bow.charging && p.bow.t > 0.3)) s.specialAt = G.clock;
      } else if (lashOn()) {   // HD-094: at the end of the chain, stepping back when something gets close; the demon as soon as it is worth it
        const L = LC(), los = hasLoS(p.x, p.y, tgt.x, tgt.y), far = L.reach + tgt.r - 14, near = Math.max(tgt.r + p.r + 26, far - 40);
        if (!los || d > far) { const v = this.navDir(tgt.x, tgt.y), l = Math.hypot(v.x, v.y) || 1; mx = v.x / l; my = v.y / l; }
        else if (d < near) { mx = -ux * 0.8 - uy * this.strafe * 0.6; my = -uy * 0.8 + ux * this.strafe * 0.6; }
        else { mx = -uy * this.strafe; my = ux * this.strafe; }
        s.lmb = los && d < L.reach + tgt.r;
        if (p.specialCd <= 0 && d < 260 && p.staff && p.staff.charge >= CONFIG.staff.chargeMax * 0.66) s.specialAt = G.clock;
      } else if (G.weapon === 'staff') {
        // kite at ~240 px, keep the bolts flowing; plant the rune on the target once Charge is high
        // (or when a pack is around it); runes erupt late, so a moving target often escapes (like for a player)
        const los = hasLoS(p.x, p.y, tgt.x, tgt.y);   // no line of sight: walk round first (else it backs off and returns forever, e.g. a rooted Vinelasher behind a block)
        if (!los || d > 330) { const v = this.navDir(tgt.x, tgt.y), l = Math.hypot(v.x, v.y) || 1; mx = v.x / l; my = v.y / l; }
        else if (d < 180) { mx = -ux * 0.8 - uy * this.strafe * 0.6; my = -uy * 0.8 + ux * this.strafe * 0.6; }
        else { mx = -uy * this.strafe; my = ux * this.strafe; }
        s.lmb = d < 430;
        let pack = 0;
        for (const e of G.enemies) if (!e.dead && dist(tgt.x, tgt.y, e.x, e.y) < CONFIG.staff.rune.radius + e.r) pack++;
        const ch = p.staff ? p.staff.charge : 0;
        if (p.specialCd <= 0 && d < CONFIG.staff.rune.range && (ch >= CONFIG.staff.chargeMax * 0.66 || pack >= 3 || !los)) s.specialAt = G.clock;
      } else {
        const want = tgt.r + p.r + 30;
        if (d > want) {   // path round obstacles (rooted foes never come to you)
          if (d > 140 || !hasLoS(p.x, p.y, tgt.x, tgt.y)) { const v = this.navDir(tgt.x, tgt.y), l = Math.hypot(v.x, v.y) || 1; mx = v.x / l; my = v.y / l; }
          else { mx = ux; my = uy; }
        }
        else { mx = -uy * this.strafe * 0.6 - ux * 0.2; my = ux * this.strafe * 0.6 - uy * 0.2; }
        if (d < want + 40) s.lmb = true;
        let near = 0;
        for (const e of G.enemies) if (dist(p.x, p.y, e.x, e.y) < CONFIG.blade.special.radius + e.r) near++;
        if (p.specialCd <= 0 && (near >= 2 || (d > 140 && d < 230))) s.specialAt = G.clock;
      }
    } else if (reward) goTo(reward.x, reward.y);
    else if (G.room.phase === 'open') {
      if (G.fountain && !G.fountain.used) goTo(G.fountain.x, G.fountain.y);
      else if (G.doors.length) {
        const rd = G.doors.find(x => x.risk), pr = this.persona && this.persona.risk;   // 13i: persona.risk = 'take' | 'avoid'; undefined = doors by reward only
        const pool = pr === 'avoid' && rd ? G.doors.filter(x => x !== rd) : G.doors;
        const d = pr === 'take' && rd ? rd : pool.find(x => x.reward === 'boon') || pool.find(x => x.reward === 'upgrade') || pool.find(x => x.kind === 'boss') || pool[0];
        goTo(d.x, FLOOR.y0);
      }
    } else goTo(640, 420);
    if (G.goal) { const v = botGoalMove(tgt, this); if (v) { mx = v.x; my = v.y; } }
    // --- threats -> dodge ---
    let th = null, wantDash = false;
    const perpAway = (dirA, ox, oy) => {
      const nx = -Math.sin(dirA), ny = Math.cos(dirA), side = ((p.x - ox) * nx + (p.y - oy) * ny) >= 0 ? 1 : -1;
      return { x: nx * side, y: ny * side };
    };
    for (const pr of G.projectiles) {
      const rx = p.x - pr.x, ry = p.y - pr.y, sp = Math.hypot(pr.vx, pr.vy) || 1;
      const along = (rx * pr.vx + ry * pr.vy) / sp;
      if (along < 0 || along > sp * 0.3 || pr.age < this.reaction - 0.15) continue; // aim line gives a head start
      const cross = (rx * pr.vy - ry * pr.vx) / sp;
      if (Math.abs(cross) < p.r + pr.hitR + 10 && see(pr)) { th = perpAway(Math.atan2(pr.vy, pr.vx), pr.x, pr.y); wantDash = true; }
    }
    for (const e of G.enemies) {
      const c = e.def.cfg, d = dist(p.x, p.y, e.x, e.y);
      if ((e.type === 'husk' || e.type === 'thrall') && e.state === 'windup' && e.t >= Math.min(this.reaction, c.windup - 0.02) && d < c.lungeDist + 60 && see(e)) { th = perpAway(e.dir, e.x, e.y); wantDash = true; }
      if (e.type === 'bulwark' && e.state === 'windup' && e.t >= Math.min(this.reaction, c.windup - 0.05) && d < c.bashDist + e.r + 50 && see(e)) { th = perpAway(e.dir, e.x, e.y); wantDash = e.t > c.windup - 0.25; }
      if (e.type === 'swarmer' && e.state === 'crouch' && e.t >= Math.min(this.reaction, c.crouch - 0.02) && d < c.pounceDist + 40 && see(e)) { th = perpAway(e.dir, e.x, e.y); wantDash = true; }
      if (e.type === 'stalker' && e.state === 'reveal' && e.t >= Math.min(this.reaction, c.revealTime - 0.02) && d < c.pounceDist + 40 && see(e)) { th = perpAway(e.dir, e.x, e.y); wantDash = e.t > c.revealTime - 0.22; }
      if (e.type === 'sporecap' && e.state === 'swell' && e.t >= this.reaction && d < c.cloudRadius + 30 && see(e)) { th = { x: (p.x - e.x) / (d || 1), y: (p.y - e.y) / (d || 1) }; wantDash = e.t > c.swell - 0.25; }
      if (e.type === 'lasher' && e.state === 'aim' && e.t >= Math.max(this.reaction, c.aimTime - c.aimLockTime) && d < c.range + 20) {
        const rx = p.x - e.x, ry = p.y - e.y, perp = Math.abs(-rx * Math.sin(e.aimDir) + ry * Math.cos(e.aimDir));
        if (perp < c.vineWidth + p.r + 26 && see(e)) { th = perpAway(e.aimDir, e.x, e.y); wantDash = e.t > c.aimTime - 0.15; }
      }
      if (e.type === 'lasher' && e.state === 'bite_w' && e.t >= this.reaction && see(e)) { th = { x: (p.x - e.x) / (d || 1), y: (p.y - e.y) / (d || 1) }; }
      // 0.97: the Gloaming Court
      if ((e.type === 'oathknight' || e.type === 'champion') && e.state === 'cut_w' && e.t >= Math.min(this.reaction, 0.2)) {
        const cut = c.cuts[e.cut] || c.cuts[0], over = e.type === 'champion' && e.cut === c.cuts.length - 1;
        if (over) { const rx = p.x - e.x, ry = p.y - e.y, along = rx * Math.cos(e.dir) + ry * Math.sin(e.dir), perp = Math.abs(-rx * Math.sin(e.dir) + ry * Math.cos(e.dir));
          if (along > -20 && along < e.r + c.overhead.waveLen && (perp < c.overhead.radius + 30) && see(e)) { th = perpAway(e.dir, e.x, e.y); wantDash = e.t > cut.windup - 0.22; } }
        else if (d < e.r + c.reach + 34 && see(e)) { th = { x: (p.x - e.x) / (d || 1), y: (p.y - e.y) / (d || 1) }; wantDash = e.t > cut.windup - 0.18; }
      }
      if ((e.type === 'oathknight' || e.type === 'champion') && e.state === 'riposte_w' && e.t >= Math.min(this.reaction, c.riposteWindup - 0.15) && see(e)) { th = perpAway(e.dir, e.x, e.y); wantDash = e.t > c.riposteWindup - 0.15; }
      if (e.type === 'champion' && e.state === 'lunge_w' && e.t >= c.lunge.windup - c.lunge.lockTime && see(e)) { th = perpAway(e.dir, e.x, e.y); wantDash = e.t > c.lunge.windup - 0.15; }
      if (e.type === 'lancer' && e.state === 'aim' && e.t >= Math.max(this.reaction, c.aimTime - c.aimLockTime)) {
        const rx = p.x - e.x, ry = p.y - e.y, along = rx * Math.cos(e.dir) + ry * Math.sin(e.dir), perp = Math.abs(-rx * Math.sin(e.dir) + ry * Math.cos(e.dir));
        if (along > -20 && along < (e.thrustMax || c.thrustDist) + 30 && perp < e.r + c.width / 2 + p.r + 24 && see(e)) { th = perpAway(e.dir, e.x, e.y); wantDash = e.t > c.aimTime - 0.15; }
      }
      if (e.type === 'lancer' && e.state === 'sweep_w' && e.t >= this.reaction && d < c.sweepRadius + 30 && see(e)) { th = { x: (p.x - e.x) / (d || 1), y: (p.y - e.y) / (d || 1) }; wantDash = e.t > c.sweepWindup - 0.2; }
      if ((e.type === 'brute' || e.type === 'elite') && e.state === 'windup' && e.t >= this.reaction && d < c.slamRadius + 40 && see(e)) {
        th = { x: (p.x - e.x) / (d || 1), y: (p.y - e.y) / (d || 1) }; wantDash = e.t > c.windup - 0.3;
      }
    }
    const boss = bossOf();
    if (boss && boss.type === 'kiln') {
      const K = CONFIG.kiln, d = dist(p.x, p.y, boss.x, boss.y) || 1, away = { x: (p.x - boss.x) / d, y: (p.y - boss.y) / d };
      if ((boss.state === 'beams_w' && boss.t >= this.reaction) || boss.state === 'beams_a') {
        for (const a of boss.beams) {   // a beam sweeping towards you: step to its trailing side or dash through
          const rx = p.x - boss.x, ry = p.y - boss.y, along = rx * Math.cos(a) + ry * Math.sin(a), perp = -rx * Math.sin(a) + ry * Math.cos(a);
          if (along > 0 && Math.abs(perp) < K.beams.width + 46 && see(boss)) {
            const side = boss.state === 'beams_a' ? -boss.spinDir : (perp >= 0 ? 1 : -1);
            th = { x: -Math.sin(a) * side, y: Math.cos(a) * side }; wantDash = Math.abs(perp) < K.beams.width + 14;
          }
        }
      }
      if (boss.state === 'vent_w' && boss.t >= this.reaction && d < K.vent.radius + 30 && see(boss)) { th = away; wantDash = boss.t > bossT(boss, K.vent.windup) - 0.25; }
      if (boss.state === 'overheat_w' && boss.t >= this.reaction * 0.5 && d < K.overheat.radius + 30 && see(boss)) { th = away; wantDash = boss.t > K.overheat.windup - 0.25; }
      const pa = Math.atan2(p.y - boss.y, p.x - boss.x), tan = sgn => ({ x: -Math.sin(pa) * sgn, y: Math.cos(pa) * sgn });
      if (boss.state === 'breath_w' && boss.t >= this.reaction) {   // outrun the sweep to its far end
        const sw = K.breath.sweepDeg * Math.PI / 180, mid = boss.bA0 + boss.bDir * sw / 2;
        if (d < K.breath.range + 30 && Math.abs(angDiff(mid, pa)) < sw / 2 + 0.4 && see(boss)) th = tan(boss.bDir);
      }
      if (boss.state === 'breath' && kilnInBreath(boss, boss.bA + boss.bDir * 0.3, p.x, p.y, p.r + 24) && see(boss)) { th = tan(-boss.bDir); wantDash = kilnInBreath(boss, boss.bA + boss.bDir * 0.12, p.x, p.y, p.r + 8); }   // through it, into the swept part
      if (boss.state === 'exhaust_w' && boss.t >= this.reaction && d < K.exhaust.range + 34 && kilnBehind(boss, p.x, p.y, K.exhaust.arcDeg + 30) && see(boss)) { th = tan(angDiff(boss.face, pa) > 0 ? 1 : -1); wantDash = boss.t > bossT(boss, K.exhaust.windup) - 0.25; }
      if (boss.state === 'slam_w' && boss.t >= this.reaction) {
        const S = K.slam, ix = boss.x + Math.cos(boss.face) * S.reach, iy = boss.y + Math.sin(boss.face) * S.reach, di = dist(p.x, p.y, ix, iy) || 1;
        if (di < S.radius + 30 && see(boss)) { th = { x: (p.x - ix) / di, y: (p.y - iy) / di }; wantDash = boss.t > bossT(boss, S.windup) - 0.25; }
        else if (Math.abs(angDiff(boss.face, Math.atan2(p.y - iy, p.x - ix))) < (S.fissures / 2) * S.spreadDeg * Math.PI / 180 + 0.25 && see(boss)) th = perpAway(boss.face, ix, iy);
      }
      if (boss.fis && boss.fis.t < K.slam.delay + K.slam.active) for (const ln of boss.fis.lines) if (kilnInFissure(boss.fis, ln, p.x, p.y, p.r + 18) && see(boss.fis)) { th = perpAway(ln.a, boss.fis.x, boss.fis.y); wantDash = boss.fis.t > K.slam.delay - 0.25 && kilnInFissure(boss.fis, ln, p.x, p.y, p.r + 4); }
      if (boss.melt) {   // stay inside the crust, a step ahead of the next one
        const M = K.meltdown, nf = boss.melt.t >= M.stepEvery - M.warn ? Math.min(M.maxFrac, boss.melt.frac + M.stepFrac) : boss.melt.frac;
        if (kilnInLava(boss, p.x, p.y, -30, nf) && see(boss.melt)) { const cx = 640 - p.x, cy = 360 - p.y, cl = Math.hypot(cx, cy) || 1; th = { x: cx / cl, y: cy / cl }; wantDash = kilnInLava(boss, p.x, p.y, 0); }
      }
      for (const z of G.zones) if (z.t >= this.reaction && inZone(z, p.x, p.y, 30) && see(z)) {   // leave the wedge sideways
        const ang = Math.atan2(p.y - z.y, p.x - z.x), side = angDiff(z.a, ang) >= 0 ? 1 : -1;
        th = { x: -Math.sin(ang) * side, y: Math.cos(ang) * side }; wantDash = z.t > z.delay - 0.3;
      }
    }
    if (boss && boss.type === 'thorn') {
      const T = CONFIG.thorn, d = dist(p.x, p.y, boss.x, boss.y) || 1, away = { x: (p.x - boss.x) / d, y: (p.y - boss.y) / d };
      if (boss.state === 'roots_w' && boss.t >= this.reaction) {
        for (const ln of boss.lines) if (inRootLine(boss, ln, p.x, p.y, p.r + 18) && see(boss)) { th = perpAway(ln.a, boss.x, boss.y); wantDash = boss.t > bossT(boss, T.roots.windup) - 0.22; }
      }
      if (boss.state === 'ring_w' && boss.t >= this.reaction && d < T.ring.radius + 30 && see(boss)) { th = away; wantDash = boss.t > bossT(boss, T.ring.windup) - 0.25; }
      if (boss.state === 'lash_w' && boss.t >= this.reaction && inLash(boss, p.x, p.y, p.r + 26) && see(boss)) { th = away; wantDash = boss.t > bossT(boss, T.lash.windup) - 0.22; }
      for (const a of G.enemies) if (a.type === 'thornroot' && a.reply && a.reply.lines) {   // the root you cut answers
        const R = a.def.cfg.reply, rt = a.reply.t - R.delay, W = bossT(boss, R.windup);
        if (rt < this.reaction - R.delay || rt > W + R.active) continue;
        for (const ln of a.reply.lines) if (inLane(a.x, a.y, ln.a, a.r * 0.6, ln.len, T.roots.width, p.x, p.y, p.r + 18) && see(a.reply)) { th = perpAway(ln.a, a.x, a.y); wantDash = rt > W - 0.22; }
      }
    }
    if (boss && boss.type === 'warden') {
      const B = CONFIG.boss, d = dist(p.x, p.y, boss.x, boss.y) || 1, away = { x: (p.x - boss.x) / d, y: (p.y - boss.y) / d };
      if (boss.state === 'sweep_w' && boss.t >= this.reaction && d < B.sweep.range + 40 && see(boss)) { th = away; wantDash = boss.t > bossT(boss, B.sweep.windup) * (boss.backswing ? 0.6 : 1) - 0.25; }
      if (boss.state === 'stomp_w' && boss.t >= this.reaction && d < boss.r + B.stomp.radiusPad + 20 && see(boss)) { th = away; wantDash = boss.t > bossT(boss, B.stomp.windup) - 0.2; }
      if (boss.state === 'charge_w' && boss.t >= bossT(boss, B.charge.windup) - B.charge.lockTime && see(boss)) {
        const nx = -Math.sin(boss.dir), ny = Math.cos(boss.dir), side = ((p.x - boss.x) * nx + (p.y - boss.y) * ny) >= 0 ? 1 : -1;
        th = { x: nx * side, y: ny * side }; wantDash = boss.t > bossT(boss, B.charge.windup) - 0.15;
      }
      if (boss.state === 'leap_air' && boss.t >= this.reaction) {
        const dl = dist(p.x, p.y, boss.tx, boss.ty) || 1;
        if (dl < B.leap.radius + 30 && see(boss)) { th = { x: (p.x - boss.tx) / dl, y: (p.y - boss.ty) / dl }; wantDash = boss.t > bossT(boss, B.leap.air) - 0.3; }
      }
    }
    if (boss && boss.type === 'king') {   // 0.97.01
      const K = CONFIG.king, d = dist(p.x, p.y, boss.x, boss.y) || 1, away = { x: (p.x - boss.x) / d, y: (p.y - boss.y) / d };
      if (boss.state === 'combo_w' && boss.t >= Math.min(this.reaction, 0.15)) {
        const C = K.combo, W = bossT(boss, C.windups[boss.cut % C.windups.length]), over = boss.cut === boss.cuts - 1 && boss.phase >= C.finisher.fromPhase;
        if (over) { const rx = p.x - boss.x, ry = p.y - boss.y, along = rx * Math.cos(boss.dir) + ry * Math.sin(boss.dir), perp = Math.abs(-rx * Math.sin(boss.dir) + ry * Math.cos(boss.dir));
          if (along > -20 && along < boss.r + C.finisher.waveLen && perp < C.finisher.radius + 30 && see(boss)) { th = perpAway(boss.dir, boss.x, boss.y); wantDash = boss.t > W - 0.22; } }
        else if (d < boss.r + C.reach + 36 && see(boss)) { th = away; wantDash = boss.t > W - 0.18; }
      }
      if (boss.state === 'riposte_w' && boss.t >= bossT(boss, K.guard.riposteWindup) - 0.16 && see(boss)) { th = perpAway(boss.dir, boss.x, boss.y); wantDash = true; }
      if (boss.state === 'lunge_w' && boss.t >= bossT(boss, K.lunge.windup) - K.lunge.lockTime && see(boss)) { th = perpAway(boss.dir, boss.x, boss.y); wantDash = boss.t > bossT(boss, K.lunge.windup) - 0.15; }
      if (boss.state === 'spin_w' && d < K.lunge.spinRadius + 30 && see(boss)) { th = away; wantDash = boss.t > bossT(boss, K.lunge.spinWindup) - 0.2; }
      if (boss.state === 'rend_w' && boss.t >= this.reaction * 0.6 && inRend(boss, p.x, p.y, p.r + 16) && see(boss)) {
        const rx = p.x - boss.rendX, ry = p.y - boss.rendY, l = Math.hypot(rx, ry) || 1;   // off the X: away from its centre, between the arms
        const a = boss.rendA + Math.PI / 4 + Math.round((Math.atan2(ry, rx) - boss.rendA - Math.PI / 4) / (Math.PI / 2)) * Math.PI / 2;
        th = { x: Math.cos(a), y: Math.sin(a) }; wantDash = boss.t > bossT(boss, K.rend.windup) - 0.25;
      }
      if (boss.state === 'guard' && d < 200) { s.lmb = false; th = th || { x: -Math.sin(Math.atan2(p.y - boss.y, p.x - boss.x)) * this.strafe, y: Math.cos(Math.atan2(p.y - boss.y, p.x - boss.x)) * this.strafe }; }
    }
    for (const h of G.hazards) {
      if (!h.done && h.t >= this.reaction && dist(p.x, p.y, h.x, h.y) < h.r + 16 && see(h)) {
        const d = dist(p.x, p.y, h.x, h.y) || 1; th = { x: (p.x - h.x) / d, y: (p.y - h.y) / d }; wantDash = h.t > h.delay - 0.3;
      }
    }
    if (G.vents) for (const v of G.vents.list) {   // 0.97.94: leave a nozzle's lane sideways
      if ((v.state === 'blow_a' || (v.state === 'blow_w' && v.t >= this.reaction)) && inVentLane(v, p.x, p.y, 16) && see(v)) {
        const [dx, dy] = VENT_DIR[v.d], side = (p.x - v.x) * dy - (p.y - v.y) * dx >= 0 ? 1 : -1;
        th = { x: dy * side, y: -dx * side }; wantDash = v.state === 'blow_w' && v.t > CONFIG.cinder.vents.warn - 0.3;
      }
    }
    if (G.arena.thorns && G.room.phase === 'fighting') { const t = inThorns(p.x, p.y, 26); if (t && !th) th = { x: t[0] === 'w' ? 1 : -1, y: 0 }; }   // HD-100: off the brambles
    for (const f of G.firePools) {   // step out of burning ground
      const d = dist(p.x, p.y, f.x, f.y);
      if (d < f.r + 18) th = { x: (p.x - f.x) / (d || 1), y: (p.y - f.y) / (d || 1) };
    }
    for (const r of G.rings) {
      const gap = dist(p.x, p.y, r.x, r.y) - r.r;
      if (r.kind === 'pollen') {   // 0.97.04: it fills the hall; dash into it at the last moment
        if (gap > 0 && gap < 70 && !r.hit && see(r)) { const l = dist(p.x, p.y, r.x, r.y) || 1; th = { x: (r.x - p.x) / l, y: (r.y - p.y) / l }; wantDash = gap < 38; }
        continue;
      }
      if (gap > 0 && gap < 40 && !r.hit && see(r)) { th = th || { x: mx, y: my }; wantDash = true; }
    }
    if (th) { mx = th.x; my = th.y; if (wantDash && p.dashCharges > 0 && !p.dash) s.dashAt = G.clock; }
    const l = Math.hypot(mx, my);
    if (l > 1e-6) { s.mx = mx / l; s.my = my / l; }
    // 0.97.38: weapon variants (10b). The bot cannot time a parry, so Riposte never presses RMB (it plays the plain
    // combo); Volley calls its arrows back once enough are planted.
    // 0.97.56: damage uptime below 1: attack only in the first `uptime` part of each `upPeriod` (by run time, no RNG)
    const P = this.persona;
    if (P && P.uptime < 1 && (G.runTime % P.upPeriod) >= P.uptime * P.upPeriod) { s.lmb = false; s.specialAt = -1e9; }
    if (G.variant === 'bastion') s.specialAt = -1e9;
    else if (G.variant === 'volley') s.specialAt = G.planted && G.planted.length >= this.volleyRecall && p.specialCd <= 0 ? G.clock : -1e9;
    return s;
  },
};


// 0.97.56 (D3): skill personas. miss = chance to miss a telegraph (per attack instance), reaction = s before reacting,
// uptime = share of each upPeriod spent attacking, seed = the miss stream. Bot tooling, not gameplay: kept here, not in CONFIG.
const BOT_PERSONAS = {
  expert: { name: 'expert', miss: 0, reaction: 0.25, uptime: 1, upPeriod: 2, seed: 7 },   // today's bot
};
Bot.setPersona();

// Boon pick for the autopilot: the first card, unless it would replace a slot boon and another card does not
// (0.97.08: otherwise the bot keeps swapping its Attack / Special / Dash boons).
function botBoonPick() {
  const cards = (G.boonOffer && G.boonOffer.cards) || [];
  const i = cards.findIndex(c => !c.replaces);
  return i < 0 ? 0 : i;
}
