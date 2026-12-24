// =====================================================================================
// §11 ENEMIES — shared steering + per-type AI
// =====================================================================================
const turnToward = (a, target, maxStep) => a + clamp(angDiff(a, target), -maxStep, maxStep);
function brake(e, dt, rate) { const k = Math.exp(-rate * dt); e.vx *= k; e.vy *= k; }

// Steering with obstacle sliding and enemy separation. (dirX,dirY) is the desired direction.
function steer(e, dirX, dirY, speed, dt, accel) {
  let dx = dirX, dy = dirY;
  if (e.wanderT > 0) { dx = Math.cos(e.wanderA); dy = Math.sin(e.wanderA); }
  const wants = Math.hypot(dx, dy) > 1e-6;
  for (const r of G.arena.rects) {
    const cx = clamp(e.x, r.x, r.x + r.w), cy = clamp(e.y, r.y, r.y + r.h);
    let nx = e.x - cx, ny = e.y - cy; const d = Math.hypot(nx, ny);
    const range = e.r + 26;
    if (d > range || d < 1e-6) continue;
    nx /= d; ny /= d;
    const into = dx * nx + dy * ny;
    if (into < 0) {
      dx -= nx * into; dy -= ny * into;      // slide along the face
      if (Math.hypot(dx, dy) < 0.35) { const s = (e.id & 1) ? 1 : -1; dx += -ny * s * 0.8; dy += nx * s * 0.8; }
    }
    const w = (1 - d / range) * 0.5; dx += nx * w; dy += ny * w;
  }
  for (const o of G.enemies) {
    if (o === e || o.dead) continue;
    const ddx = e.x - o.x, ddy = e.y - o.y, dd = Math.hypot(ddx, ddy), min = e.r + o.r + 12;
    if (dd < min && dd > 1e-6) { const w = (1 - dd / min) * 1.2; dx += ddx / dd * w; dy += ddy / dd * w; }
  }
  const l = Math.hypot(dx, dy);
  let tvx = 0, tvy = 0;
  speed *= (e.speedMult === undefined ? 1 : e.speedMult);   // Frostbite / Glacial Step slows
  if (e.swiftMult) speed *= e.swiftMult;   // 0.97.23: Swift affix
  if (wants && l > 1e-6) { tvx = dx / l * speed; tvy = dy / l * speed; }
  const k = 1 - Math.exp(-accel * dt);
  e.vx += (tvx - e.vx) * k; e.vy += (tvy - e.vy) * k;
}

function makeEnemy(type, x, y) {
  const def = ENEMY_DEFS[type], c = def.cfg;
  const p = G.player;
  const e = {
    id: G.nextId++, type, def, x, y, px: x, py: y, vx: 0, vy: 0, kvx: 0, kvy: 0,
    r: c.radius, hp: Math.round(c.hp * biomeDef().enemyHpMult), maxHp: Math.round(c.hp * biomeDef().enemyHpMult), face: p ? Math.atan2(p.y - y, p.x - x) : 0,
    state: 'idle', t: 0, flash: 0, hurtT: 0, dead: false, age: 0,
    wantsMove: false, wanderT: 0, wanderA: 0, stuckClock: 0, lastX: x, lastY: y,
    bob: G.rng.range(0, TAU), skin: foeVariant(type),   // biome look and name for crypt foes met later (11d)
  };
  if (G.coop && def.boss) e.hp = e.maxHp = Math.round(e.maxHp * CONFIG.coop.bossHp);   // HD-099
  def.init(e);
  return e;
}

function updateEnemy(e, dt) {
  e.flash = Math.max(0, e.flash - dt);
  e.hurtT = Math.max(0, e.hurtT - dt);
  e.t += dt; e.age += dt;
  if (e.wanderT > 0) e.wanderT -= dt;
  updateStatuses(e, dt);
  if (e.dead) return;
  if (G.decoy || demonAggroOn()) { const real = decoySwap(e, dt); try { enemyThink(e, dt); } finally { decoyRestore(real, e); } }   // 0.97.65: the rogue's decoy (10b)
  else enemyThink(e, dt);
  if (e.pinT > 0) talPin(e, dt);   // 0.97.74: Pinning Draw (10c): stops walking, not attack moves
  if (e.def.boss || (G.duel && e.type === 'champion')) RunLog.bossTick(e);   // 0.97.06: states and phases for the log
  const kk = Math.exp(-10 * dt);
  e.kvx *= kk; e.kvy *= kk;
  e.x += (e.vx + e.kvx) * dt; e.y += (e.vy + e.kvy) * dt;
  // stuck detection: wanted to move but barely did -> wander sideways briefly
  e.stuckClock += dt;
  if (e.stuckClock >= 0.6) {
    const moved = dist(e.x, e.y, e.lastX, e.lastY);
    if (e.wantsMove && moved < 6 && e.wanderT <= 0) {
      e.wanderT = 0.45;
      e.wanderA = Math.atan2(G.player.y - e.y, G.player.x - e.x) + (G.rng.chance(0.5) ? 1 : -1) * G.rng.range(1.2, 2.0);
    }
    e.lastX = e.x; e.lastY = e.y; e.stuckClock = 0;
  }
}

function enemyThink(e, dt) {   // 0.97.65: split out of updateEnemy so the decoy pass can wrap it (same lines, same order)
  if (G.pactLevel) pactQuicken(e, dt);   // 0.97.23: Relentless / Swift / Wrathful Lords (recovery only, never wind-ups)
  if (G.pactLevel && e.def.boss && echoOn(e)) updateEcho(e, dt);   // 0.97.32: Wrathful Lords III (11g)
  if (e.affixes) affixUpdate(e, dt);   // 0.97.23: Anointed (11f)
  if (e.parryStun > 0) { e.parryStun -= dt; e.vx *= 0.8; e.vy *= 0.8; }   // 0.97.49: reeling from a parry (Riposte): no AI this frame
  else e.def.update(e, dt);
}

const ENEMY_DEFS = {
  husk: {
    cfg: CONFIG.enemies.husk, color: COLORS.husk, name: 'Husk',
    flavor: 'What the crypt keeps, it keeps hungry.',
    init(e) { e.state = 'chase'; e.cd = G.rng.range(0.3, 0.8); },
    update(e, dt) {
      const c = this.cfg, p = G.player;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      switch (e.state) {
        case 'chase':
          e.wantsMove = true; e.cd -= dt;
          e.face = turnToward(e.face, Math.atan2(dy, dx), 10 * dt);
          steer(e, dx / d, dy / d, c.speed, dt, c.accel);
          if (e.cd <= 0 && d < c.attackRange && hasLoS(e.x, e.y, p.x, p.y)) {
            e.state = 'windup'; e.t = 0; e.dir = Math.atan2(dy, dx); e.face = e.dir;
            Sfx.play('windup');
          }
          break;
        case 'windup':
          e.wantsMove = false; brake(e, dt, 14);
          e.zx = e.x; e.zy = e.y;   // telegraph anchor, frozen once the lunge starts
          if (e.t >= c.windup) { e.state = 'lunge'; e.t = 0; e.hitDone = false; }
          break;
        case 'lunge': {
          e.wantsMove = false;
          const sp = c.lungeDist / c.lungeTime;
          e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
          if (!e.hitDone && dist(e.x, e.y, p.x, p.y) < e.r + CONFIG.player.hurtRadius + 6) {
            if (hurtPlayer(c.damage, e.x, e.y)) e.hitDone = true;
          }
          if (e.t >= c.lungeTime) { e.state = 'recover'; e.t = 0; e.vx *= 0.3; e.vy *= 0.3; }
          break;
        }
        case 'recover':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= c.recovery) { e.state = 'chase'; e.cd = c.attackCooldown; }
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.staggerTime) { e.state = 'chase'; e.cd = 0.25; }
          break;
      }
    },
    onHit(e, o) { if (o.heavy && e.state === 'windup') { e.state = 'stagger'; e.t = 0; } },
  },

  bonecaller: {
    cfg: CONFIG.enemies.bonecaller, color: COLORS.bonecaller, name: 'Bonecaller',
    flavor: 'It sings the marrow out of the dead, and looses it.',
    init(e) {
      const c = this.cfg;
      e.state = 'move'; e.fireT = G.rng.range(c.firstShotDelay[0], c.firstShotDelay[1]);
      e.strafe = G.rng.chance(0.5) ? 1 : -1; e.strafeT = G.rng.range(1.2, 2.6); e.noLosT = 0; e.aimDir = e.face;
    },
    update(e, dt) {
      const c = this.cfg, p = G.player;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d;
      switch (e.state) {
        case 'move': {
          e.wantsMove = true; e.fireT -= dt; e.strafeT -= dt;
          if (e.strafeT <= 0) { e.strafe *= -1; e.strafeT = G.rng.range(1.2, 2.6); }
          const los = hasLoS(e.x, e.y, p.x, p.y);
          e.noLosT = los ? 0 : e.noLosT + dt;
          let mx, my;
          if (e.noLosT > 0.5) { mx = ux * 0.6 - uy * e.strafe * 0.8; my = uy * 0.6 + ux * e.strafe * 0.8; } // flank for a clear shot
          else if (d < c.keepMin) { mx = -ux - uy * e.strafe * 0.4; my = -uy + ux * e.strafe * 0.4; }
          else if (d > c.keepMax) { mx = ux; my = uy; }
          else { mx = -uy * e.strafe * 0.6; my = ux * e.strafe * 0.6; }
          steer(e, mx, my, c.speed, dt, c.accel);
          e.face = turnToward(e.face, Math.atan2(dy, dx), 8 * dt);
          if (e.fireT <= 0) {
            if (los && reserveShotSlot(c.aimTime)) {
              e.state = 'aim'; e.t = 0; e.aimDir = Math.atan2(dy, dx);
              Sfx.play('aim');
            } else e.fireT = G.rng.range(0.1, 0.25);
          }
          break;
        }
        case 'aim':
          e.wantsMove = false; brake(e, dt, 12);
          if (e.t < c.aimTime - c.aimLockTime) e.aimDir = Math.atan2(dy, dx); // tracks, then locks
          e.face = e.aimDir;
          if (e.t >= c.aimTime) {
            fireEnemyProjectile(e, e.aimDir, c);
            e.state = 'recover'; e.t = 0;
            e.fireT = c.fireInterval + G.rng.range(-c.fireJitter, c.fireJitter);
          }
          break;
        case 'recover':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= c.recover) e.state = 'move';
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.staggerTime) { e.state = 'move'; e.fireT = Math.max(e.fireT, 0.6); }
          break;
      }
    },
    // any hit interrupts the aim: rewards closing the gap
    onHit(e) { if (e.state === 'aim') { e.state = 'stagger'; e.t = 0; e.fireT = 0.6; } },
  },

  thrall: {
    cfg: CONFIG.enemies.thrall, color: COLORS.thrall, name: 'Cinder Thrall',
    flavor: 'Burnt to the bone and still burning. Mind the end.',
    init(e) { ENEMY_DEFS.husk.init(e); },
    update(e, dt) { ENEMY_DEFS.husk.update.call(this, e, dt); },   // same lunge logic, own numbers
    onHit(e, o) { ENEMY_DEFS.husk.onHit(e, o); },
    onDeath(e) {
      const c = this.cfg;
      G.hazards.push({ src: G.hurtSrc, x: e.x, y: e.y, r: c.blastRadius, t: 0, delay: c.blastDelay, dmg: c.blastDamage, done: false, kind: 'blast', pool: { r: c.poolRadius, life: c.poolLife, dmg: c.poolDamage } });
      Sfx.play('hazard');
    },
  },

  flarecaster: {
    cfg: CONFIG.enemies.flarecaster, color: COLORS.flarecaster, name: 'Flarecaster',
    flavor: 'It throws the furnace at you, a potful at a time.',
    init(e) {
      const c = this.cfg;
      e.state = 'move'; e.fireT = G.rng.range(c.firstShotDelay[0], c.firstShotDelay[1]);
      e.strafe = G.rng.chance(0.5) ? 1 : -1; e.strafeT = G.rng.range(1.2, 2.6);
    },
    update(e, dt) {
      const c = this.cfg, p = G.player;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      switch (e.state) {
        case 'move': {
          e.wantsMove = true; e.fireT -= dt; e.strafeT -= dt;
          if (e.strafeT <= 0) { e.strafe *= -1; e.strafeT = G.rng.range(1.2, 2.6); }
          let mx, my;
          if (d < c.keepMin) { mx = -ux - uy * e.strafe * 0.4; my = -uy + ux * e.strafe * 0.4; }
          else if (d > c.keepMax) { mx = ux; my = uy; }
          else { mx = -uy * e.strafe * 0.6; my = ux * e.strafe * 0.6; }
          steer(e, mx, my, c.speed, dt, c.accel);
          e.face = turnToward(e.face, Math.atan2(dy, dx), 8 * dt);
          // lobbed over walls: no line of sight needed
          if (e.fireT <= 0) {
            if (reserveShotSlot(c.castTime)) { e.state = 'cast'; e.t = 0; Sfx.play('windup'); }
            else e.fireT = G.rng.range(0.15, 0.35);
          }
          break;
        }
        case 'cast':
          e.wantsMove = false; brake(e, dt, 12);
          e.face = turnToward(e.face, Math.atan2(dy, dx), 8 * dt);
          if (e.t >= c.castTime) {   // the landing spot is where you stand right now
            G.hazards.push({ src: G.hurtSrc, x: clamp(p.x, FLOOR.x0 + 10, FLOOR.x1 - 10), y: clamp(p.y, FLOOR.y0 + 10, FLOOR.y1 - 10), r: c.lobRadius, t: 0, delay: c.flightTime,
              dmg: c.lobDamage, done: false, kind: 'lob', ...lobStart(e), arc: c.lobArc });
            Sfx.play('lob');
            e.state = 'recover'; e.t = 0; e.fireT = c.fireInterval + G.rng.range(-c.fireJitter, c.fireJitter);
          }
          break;
        case 'recover':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= 0.4) e.state = 'move';
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.staggerTime) { e.state = 'move'; e.fireT = Math.max(e.fireT, 0.6); }
          break;
      }
    },
    onHit(e) { if (e.state === 'cast') { e.state = 'stagger'; e.t = 0; e.fireT = 0.8; } },   // a hit spills the pot
  },

  bulwark: {
    cfg: CONFIG.enemies.bulwark, color: COLORS.bulwark, name: 'Bulwark',
    flavor: 'A furnace door with legs, and it holds the line.',
    init(e) { e.state = 'advance'; e.cd = G.rng.range(0.6, 1.2); e.guardDown = 0; },
    update(e, dt) {
      const c = this.cfg, p = G.player;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, toP = Math.atan2(dy, dx);
      e.guardDown = Math.max(0, e.guardDown - dt);
      switch (e.state) {
        case 'advance':
          e.wantsMove = true; e.cd -= dt;
          e.face = turnToward(e.face, toP, c.turnRate * dt);   // slow turn: the opening is behind it
          steer(e, dx / d, dy / d, c.speed, dt, c.accel);
          if (e.cd <= 0 && d < e.r + c.attackRange + CONFIG.player.hurtRadius && Math.abs(angDiff(e.face, toP)) < 0.5) {
            e.state = 'windup'; e.t = 0; e.dir = e.face; Sfx.play('bruteWindup');
          }
          break;
        case 'windup':
          e.wantsMove = false; brake(e, dt, 14);
          e.zx = e.x; e.zy = e.y;
          if (e.t >= c.windup) { e.state = 'bash'; e.t = 0; e.hitDone = false; }
          break;
        case 'bash': {
          e.wantsMove = false;
          const sp = c.bashDist / c.bashTime;
          e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
          if (!e.hitDone && dist(e.x, e.y, p.x, p.y) < e.r + CONFIG.player.hurtRadius + 10) {
            if (hurtPlayer(c.damage, e.x, e.y)) { e.hitDone = true; p.kvx += Math.cos(e.dir) * 260; p.kvy += Math.sin(e.dir) * 260; }
          }
          if (e.t >= c.bashTime) { e.state = 'recover'; e.t = 0; e.vx *= 0.2; e.vy *= 0.2; Sfx.play('slam'); shake(0.12); }
          break;
        }
        case 'recover':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= c.recovery) { e.state = 'advance'; e.cd = c.attackCooldown; }
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.breakStun) { e.state = 'advance'; e.cd = 0.4; }
          break;
      }
    },
    // Front hits are blocked unless the guard is down. The Blade special, a full-charge arrow or a
    // full-Charge Staff rune breaks the guard; burns, chain lightning, dash strikes and any rune
    // (it erupts under the feet, 0.96) slip past the shield.
    blocks(e, o, kind) {
      const c = this.cfg;
      if (kind === 'burn' || kind === 'chain' || kind === 'dash' || e.guardDown > 0) return false;
      const from = Math.atan2(-(o.ky || 0), -(o.kx || 0));
      if (Math.abs(angDiff(e.face, from)) > c.guardDeg * Math.PI / 180 && !o.rune) return false;   // a rune works from any side
      const breaker = (kind === 'special' && G.weapon === 'blade' && !o.noBreak) || (kind === 'attack' && o.heavy && G.weapon === 'bow') || (o.rune && o.heavy);   // 0.97.74: noBreak = Quick Smoke's ambush, Piercing Lunge's path
      if (breaker) {
        e.guardDown = c.guardDownTime; e.state = 'stagger'; e.t = 0; e.vx = e.vy = 0;
        G.texts.push({ x: e.x, y: e.y - e.r - 14, vx: 0, vy: -50, life: 0.9, max: 0.9, text: 'GUARD BROKEN', color: '#ffd08a', size: 15 });
        sparks(e.x + Math.cos(e.face) * e.r, e.y + Math.sin(e.face) * e.r, e.face, 1.2, 18, 460, '#ffd08a', 0.4, 2.5);
        Sfx.play('guardBreak'); shake(0.2); hitstop(0.05);
        return false;   // the breaking hit still lands
      }
      if (o.rune) return false;   // a rune comes from below: never blocked
      const kb = (o.kb || 0) * c.blockKnockback;
      e.kvx += (o.kx || 0) * kb; e.kvy += (o.ky || 0) * kb;
      e.flash = CONFIG.feel.enemyFlash * 0.5;
      const sx = e.x + Math.cos(e.face) * (e.r + 4), sy = e.y + Math.sin(e.face) * (e.r + 4);
      sparks(sx, sy, from, 0.8, 8, 360, '#ffe2b0', 0.25, 2);
      if (G.time - (e.lastBlockText || -9) > 0.35) { e.lastBlockText = G.time; G.texts.push({ x: sx, y: sy - 12, vx: 0, vy: -40, life: 0.5, max: 0.5, text: 'blocked', color: '#d8cfc6', size: 12 }); }
      Sfx.play('clang'); shake(0.04);
      return true;
    },
  },

  brute: makeBruteDef(CONFIG.enemies.brute, COLORS.brute, 'Brute', 'It does not hurry. It does not need to.', false),
  elite: makeBruteDef(CONFIG.enemies.elite, COLORS.elite, 'Elite Brute', 'Crowned in embers, it shakes the crypt awake.', true),

  swarmer: {
    cfg: CONFIG.enemies.swarmer, color: COLORS.swarmer, name: 'Swarmer',
    flavor: 'Alone, a nuisance. Together, a tide.',
    init(e) { const c = this.cfg; e.state = 'chase'; e.cd = G.rng.range(c.attackCooldown[0], c.attackCooldown[1]); e.orbit = G.rng.chance(0.5) ? 1 : -1; },
    update(e, dt) {
      const c = this.cfg, p = G.player;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      switch (e.state) {
        case 'chase': {
          e.wantsMove = true; e.cd -= dt;
          const orb = d < 160 ? 0.9 : 0.35;   // circle around the player when close
          steer(e, ux - uy * e.orbit * orb, uy + ux * e.orbit * orb, c.speed, dt, c.accel);
          e.face = turnToward(e.face, Math.atan2(dy, dx), 12 * dt);
          if (e.cd <= 0 && d < c.pounceRange && countSwarmersAttacking() < c.maxPouncing && hasLoS(e.x, e.y, p.x, p.y)) {
            e.state = 'crouch'; e.t = 0; e.dir = Math.atan2(dy, dx); e.face = e.dir;
          }
          break;
        }
        case 'crouch':
          e.wantsMove = false; brake(e, dt, 16);
          e.zx = e.x; e.zy = e.y;
          if (e.t >= c.crouch) { e.state = 'pounce'; e.t = 0; e.hitDone = false; Sfx.play('pounce'); }
          break;
        case 'pounce': {
          e.wantsMove = false;
          const sp = c.pounceDist / c.pounceTime;
          e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
          if (!e.hitDone && dist(e.x, e.y, p.x, p.y) < e.r + CONFIG.player.hurtRadius + 3) {
            if (hurtPlayer(c.damage, e.x, e.y)) e.hitDone = true;
          }
          if (e.t >= c.pounceTime) { e.state = 'recover'; e.t = 0; e.vx *= 0.3; e.vy *= 0.3; }
          break;
        }
        case 'recover':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= c.recovery) { e.state = 'chase'; e.cd = G.rng.range(c.attackCooldown[0], c.attackCooldown[1]); e.orbit *= -1; }
          break;
      }
    },
  },

  hexer: {
    cfg: CONFIG.enemies.hexer, color: COLORS.hexer, name: 'Hexer',
    flavor: 'It mutters, and the floor remembers how to bite.',
    init(e) {
      const c = this.cfg;
      e.state = 'move'; e.strafe = G.rng.chance(0.5) ? 1 : -1; e.strafeT = G.rng.range(1.5, 3);
      e.summonT = G.rng.range(c.firstSummon[0], c.firstSummon[1]);
      e.hazardT = G.rng.range(c.firstHazard[0], c.firstHazard[1]);
    },
    update(e, dt) {
      const c = this.cfg, p = G.player;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      switch (e.state) {
        case 'move': {
          e.wantsMove = true; e.summonT -= dt; e.hazardT -= dt; e.strafeT -= dt;
          if (e.strafeT <= 0) { e.strafe *= -1; e.strafeT = G.rng.range(1.5, 3); }
          let mx, my;
          if (d < c.keepMin) { mx = -ux - uy * e.strafe * 0.4; my = -uy + ux * e.strafe * 0.4; }
          else if (d > c.keepMax) { mx = ux; my = uy; }
          else { mx = -uy * e.strafe * 0.5; my = ux * e.strafe * 0.5; }
          steer(e, mx, my, c.speed, dt, c.accel);
          e.face = turnToward(e.face, Math.atan2(dy, dx), 6 * dt);
          if (e.summonT <= 0) {
            if (countType('swarmer') + G.spawns.filter(s => s.type === 'swarmer').length <= CONFIG.enemies.swarmer.maxAlive - c.summonCount) {
              e.state = 'summon'; e.t = 0; Sfx.play('summon');
            } else e.summonT = 1.5;
          } else if (e.hazardT <= 0) { e.state = 'cast'; e.t = 0; }
          break;
        }
        case 'summon':
          e.wantsMove = false; brake(e, dt, 10);
          if (e.t >= c.summonChannel) {
            for (let i = 0; i < c.summonCount; i++) {
              const pos = findSpawnNear(e.x, e.y, CONFIG.enemies.swarmer.radius, 40, 90);
              G.spawns.push({ type: 'swarmer', x: pos.x, y: pos.y, t: -i * 0.1, dur: CONFIG.waves.spawnTelegraph });
            }
            e.state = 'move'; e.summonT = c.summonInterval;
          }
          break;
        case 'cast':
          e.wantsMove = false; brake(e, dt, 10);
          if (e.t >= c.hazardCast) {
            G.hazards.push({ src: G.hurtSrc, x: p.x, y: p.y, r: c.hazardRadius, t: 0, delay: c.hazardDelay, dmg: c.hazardDamage, done: false });
            Sfx.play('hexCast');
            e.state = 'move'; e.hazardT = c.hazardInterval + G.rng.range(-c.hazardJitter, c.hazardJitter);
          }
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.staggerTime) { e.state = 'move'; e.summonT = Math.max(e.summonT, 1); e.hazardT = Math.max(e.hazardT, 0.8); }
          break;
      }
    },
    // heavy hits break the summoning channel
    onHit(e, o) { if (o.heavy && (e.state === 'summon' || e.state === 'cast')) { e.state = 'stagger'; e.t = 0; } },
  },
};

function countType(type) { let n = 0; for (const e of G.enemies) if (e.type === type && !e.dead) n++; return n; }
function countSwarmersAttacking() { let n = 0; for (const e of G.enemies) if (e.type === 'swarmer' && (e.state === 'crouch' || e.state === 'pounce')) n++; return n; }

// Brute and Elite Brute share one behaviour: walk in, telegraphed slam, long punish window.
function makeBruteDef(cfg, color, name, flavor, elite) {
  return {
    cfg, color, name, flavor, elite,
    init(e) { e.state = 'chase'; e.cd = G.rng.range(0.4, 0.9); },
    update(e, dt) {
      const c = this.cfg, p = G.player;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      switch (e.state) {
        case 'chase':
          e.wantsMove = true; e.cd -= dt;
          e.face = turnToward(e.face, Math.atan2(dy, dx), 4 * dt);
          steer(e, dx / d, dy / d, c.speed, dt, c.accel);
          if (e.cd <= 0 && d - e.r - p.r < c.attackRange && hasLoS(e.x, e.y, p.x, p.y)) {
            e.state = 'windup'; e.t = 0; Sfx.play('bruteWindup');
          }
          break;
        case 'windup':
          e.wantsMove = false; brake(e, dt, 12);
          if (e.t >= c.windup) {
            // the slam is centred on the brute; telegraph shows exactly this circle
            if (dist(e.x, e.y, p.x, p.y) < c.slamRadius + CONFIG.player.hurtRadius) hurtGround(c.damage, e.x, e.y);   // 0.97.39
            ringFx(e.x, e.y, 20, c.slamRadius, 0.3, elite ? '#ffb347' : '#ff7a5a', 8);
            smoke(e.x, e.y, 14, 'rgba(70,50,80,0.55)', 16, 160);
            sparks(e.x, e.y, 0, Math.PI, 18, 420, '#ffd2a0', 0.35, 2.5);
            shake(0.45); Sfx.play('slam');
            if (elite) G.rings.push({ src: G.hurtSrc, x: e.x, y: e.y, r: c.slamRadius, speed: c.ringSpeed, maxR: c.ringMaxRadius, thick: c.ringThickness, dmg: c.ringDamage, hit: false });
            e.state = 'recover'; e.t = 0;
          }
          break;
        case 'recover':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= c.recovery) { e.state = 'chase'; e.cd = c.attackCooldown; }
          break;
      }
      // fists follow their target pose through springs (no snapping between states)
      if (!e.fists) e.fists = { L: bruteFistTarget(e, -1), R: bruteFistTarget(e, 1), lv: [0, 0], rv: [0, 0] };
      const slamming = e.state === 'recover' && e.t < 0.45;
      const stiff = slamming ? 700 : e.state === 'windup' ? 90 : 60;
      for (const [key, vk, s] of [['L', 'lv', -1], ['R', 'rv', 1]]) {
        const tg = bruteFistTarget(e, s), f = e.fists[key], v = e.fists[vk];
        for (let i = 0; i < 2; i++) { v[i] += (stiff * (tg[i] - f[i]) - 2 * Math.sqrt(stiff) * 0.7 * v[i]) * dt; f[i] += v[i] * dt; }
      }
    },
  };
}
function bruteFistTarget(e, s) {
  const c = e.def.cfg, r = e.r, st = e.state;
  const k = st === 'windup' ? clamp(e.t / c.windup, 0, 1) : 0;
  const walk = st === 'chase' ? Math.sin(e.age * 6 + e.bob) : 0;
  if (st === 'windup') return [r * 0.05 - k * r * 0.1, s * r * (0.78 - 0.12 * k)];
  if (st === 'recover' && e.t < 0.45) return [r * 1.05, s * r * 0.5];
  return [r * 0.68 + walk * s * r * 0.16, s * r * 0.98];
}

