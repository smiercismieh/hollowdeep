// =====================================================================================
// §11e THE GLOAMING COURT FOES (biome 4, 0.97): Oathknight, Dusk Lancer, Crescent Adept and the
// Sunsworn Champion (chamber 3's duel). Numbers in CONFIG.enemies. Art in 16q.
// The court is about duelling: fewer foes, each with a clear tell and a clear punish window.
// The guard (Oathknight, Champion) is a stance you can read (it raises its blade, a gold glint):
// attacking into it from the front gets parried and answered with a riposte. Heavy hits (Blade
// special, full-charge arrow) break it; hits from the side or back, burns, chains, dash strikes,
// runes and sunshafts ignore it. It teaches what the final boss will ask of you.
// =====================================================================================
const COURT_MELEE = { oathknight: 1, lancer: 1, champion: 1 };
const COURT_ATTACK_STATES = { cut_w: 1, cut: 1, riposte_w: 1, riposte: 1, aim: 1, thrust: 1, lunge_w: 1, lunge: 1, sweep_w: 1, flare_w: 1 };
// knights and lancers take turns: at most `max` of them winding up or striking at once
function courtTurnFree(e, max) {
  let n = 0;
  for (const o of G.enemies) if (o !== e && !o.dead && COURT_MELEE[o.type] && COURT_ATTACK_STATES[o.state]) n++;
  return n < max;
}
// Is the player pressing this foe right now? (a swing / special nearby, or a shot flying at it)
function pressedBy(e, near) {
  const p = G.player;
  if (!p || p.dead) return false;
  const d = dist(p.x, p.y, e.x, e.y);
  if ((p.atk || p.spec) && d < near) return true;
  if (p.bow && p.bow.charging && p.bow.t > 0.25 && d < 520 && Math.abs(angDiff(p.aim, Math.atan2(e.y - p.y, e.x - p.x))) < 0.25) return true;
  for (const a of G.arrows) {
    const ax = e.x - a.x, ay = e.y - a.y, ad = Math.hypot(ax, ay) || 1, sp = Math.hypot(a.vx, a.vy) || 1;
    if (ad < 240 && (ax * a.vx + ay * a.vy) / (ad * sp) > 0.93) return true;
  }
  return false;
}
// Guard check shared by the Oathknight and the Champion. Returns true when the hit is parried.
function courtGuardBlocks(e, o, kind, c) {
  if (e.state !== 'guard' || e.t < c.guardRaise) return false;
  if (kind !== 'attack' && kind !== 'special') return false;    // burn, chain, dash, combo effects slip past
  if (o.rune) return false;                                       // runes erupt from below
  const from = Math.atan2(-(o.ky || 0), -(o.kx || 0));
  if (Math.abs(angDiff(e.face, from)) > c.guardDeg * Math.PI / 180) return false;   // side or back
  const breaker = (kind === 'special' && G.weapon === 'blade' && !o.noBreak) || (kind === 'attack' && o.heavy && G.weapon === 'bow');   // 0.97.74: noBreak = Quick Smoke's ambush, Piercing Lunge's path
  if (breaker) {
    e.state = 'stagger'; e.t = 0; e.stunT = c.breakStun; e.vx = e.vy = 0; e.guardCd = c.guardCooldown;
    G.texts.push({ x: e.x, y: (sideArtOn(e) ? profileTopY(e, e.y) : e.y - e.r) - 16, vx: 0, vy: -50, life: 0.9, max: 0.9, text: 'GUARD BROKEN', color: '#ffd08a', size: 15 });
    sparks(e.x + Math.cos(e.face) * e.r, e.y + Math.sin(e.face) * e.r, e.face, 1.2, 18, 460, '#ffd08a', 0.4, 2.5);
    Sfx.play('guardBreak'); shake(0.2); hitstop(0.05);
    return false;   // the breaking hit lands
  }
  // parried: a ring of sparks off the blade, and the answer comes fast if you are close
  const sx = e.x + Math.cos(e.face) * e.r * 1.1, sy = e.y + Math.sin(e.face) * e.r * 1.1;
  sparks(sx, sy - (sideArtOn(e) ? e.r * 1.2 : 0), from, 1.0, 14, 420, '#fff0c0', 0.3, 2.2);
  if (!e.parryTextT || e.parryTextT <= 0) {
    G.texts.push({ x: e.x, y: (sideArtOn(e) ? profileTopY(e, e.y) : e.y - e.r) - 16, vx: 0, vy: -45, life: 0.7, max: 0.7, text: 'PARRIED', color: '#ffe6a0', size: 14 });
    e.parryTextT = 0.4;
  }
  e.parried = (e.parried || 0) + 1;
  Sfx.play('block'); hitstop(0.03);
  const p = G.player;
  if (p && !p.dead && !o.ally && dist(p.x, p.y, e.x, e.y) < c.riposteRange) { e.state = 'riposte_w'; e.t = 0; e.dir = Math.atan2(p.y - e.y, p.x - e.x); }
  return true;
}
// Melee duellist brain shared by the Oathknight and the Champion (the Champion adds moves on top).
function duelistUpdate(e, dt, c, extra) {
  const p = G.player, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, toP = Math.atan2(dy, dx), reach = e.r + CONFIG.player.hurtRadius;
  e.guardCd = Math.max(0, (e.guardCd || 0) - dt);
  e.parryTextT = Math.max(0, (e.parryTextT || 0) - dt);
  const tryGuard = () => {
    if (e.guardCd > 0 || d > c.engageRange || !pressedBy(e, c.engageRange)) return false;
    e.guardCd = c.guardCooldown;
    if (!G.rng.chance(c.guardChance)) return false;
    e.state = 'guard'; e.t = 0; Sfx.play('windup');
    return true;
  };
  switch (e.state) {
    case 'stalk': {
      e.wantsMove = true; e.cd -= dt;
      e.face = turnToward(e.face, toP, 7 * dt);
      if (tryGuard()) break;
      if (extra && extra.stalk && extra.stalk(e, d, toP)) break;
      const far = d > c.engageRange, close = d < c.attackRange + reach;
      const orb = far ? 0.15 : 0.6, inw = far ? 1 : close ? -0.2 : 0.55;   // circle in, step in to strike
      steer(e, dx / d * inw - dy / d * e.orbit * orb, dy / d * inw + dx / d * e.orbit * orb, c.speed * (far ? 1 : 0.7), dt, c.accel);
      if (e.cd <= 0 && d < c.attackRange + reach + 10 && courtTurnFree(e, c.maxAttacking)) { e.state = 'cut_w'; e.t = 0; e.cut = 0; e.dir = toP; Sfx.play('windup'); }
      break;
    }
    case 'guard':   // the stance: no movement, turns to keep you in front
      e.wantsMove = false; brake(e, dt, 14);
      e.face = turnToward(e.face, toP, c.guardTurn * dt);
      if (e.t >= c.guardRaise + c.guardTime) { e.state = 'stalk'; e.cd = Math.min(e.cd, 0.25); e.orbit *= -1; }
      break;
    case 'cut_w': {   // wind-up of cut n: it tracks you for the first 60%, then the arc is locked
      e.wantsMove = false; brake(e, dt, 12);
      const cut = c.cuts[e.cut];
      if (e.t < cut.windup * 0.6) e.dir = turnToward(e.dir, toP, 6 * dt);
      e.face = e.dir;
      if (e.t >= cut.windup) { e.state = 'cut'; e.t = 0; e.hitDone = false; e.zx = e.x; e.zy = e.y; Sfx.play('swing'); }
      break;
    }
    case 'cut': {
      e.wantsMove = false;
      const cut = c.cuts[e.cut], last = e.cut === c.cuts.length - 1;
      e.vx = Math.cos(e.dir) * cut.step / cut.active; e.vy = Math.sin(e.dir) * cut.step / cut.active;
      if (!e.hitDone) {
        e.hitDone = true;
        if (extra && extra.cutHit && extra.cutHit(e, e.cut)) { /* the Champion's overhead */ }
        else if (!p.dead && d < c.reach + reach && Math.abs(angDiff(e.dir, toP)) < c.arcDeg * Math.PI / 360) hurtPlayer(c.damage, e.x, e.y);
      }
      if (e.t >= cut.active) {
        e.vx *= 0.2; e.vy *= 0.2;
        if (!last) { e.cut++; e.state = 'cut_w'; e.t = 0; e.dir = turnToward(e.dir, toP, 0.8); }
        else { e.state = 'recover'; e.t = 0; e.recT = c.recovery; }
      }
      break;
    }
    case 'riposte_w':   // the answer to a parry: a short tell, then a thrust (a lane on the floor)
      e.wantsMove = false; brake(e, dt, 16);
      if (e.t < c.riposteWindup - 0.12) e.dir = turnToward(e.dir, toP, 8 * dt);
      e.face = e.dir; e.zx = e.x; e.zy = e.y;
      if (e.t >= c.riposteWindup) { e.state = 'riposte'; e.t = 0; e.hitDone = false; Sfx.play('pounce'); }
      break;
    case 'riposte': {
      e.wantsMove = false;
      const sp = c.riposteDist / c.riposteTime;
      e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
      if (!e.hitDone && !p.dead && dist(e.x, e.y, p.x, p.y) < reach + 8) { if (hurtPlayer(c.riposteDamage, e.x, e.y)) e.hitDone = true; }
      if (e.t >= c.riposteTime) { e.state = 'recover'; e.t = 0; e.recT = c.riposteRecovery; e.vx *= 0.2; e.vy *= 0.2; }
      break;
    }
    case 'recover':   // the punish window
      e.wantsMove = false; brake(e, dt, 8);
      if (e.t >= (e.recT || c.recovery)) { e.state = 'stalk'; e.cd = G.rng.range(c.attackCooldown[0], c.attackCooldown[1]); tryGuard(); }
      break;
    case 'stagger':
      e.wantsMove = false; brake(e, dt, 6);
      if (e.t >= (e.stunT || c.staggerTime)) { e.state = 'stalk'; e.stunT = 0; e.cd = Math.max(e.cd, 0.5); }
      break;
    default:
      if (extra && extra.states) extra.states(e, dt, d, toP);
  }
}

Object.assign(ENEMY_DEFS, {
  oathknight: {
    cfg: CONFIG.enemies.oathknight, color: COLORS.oathknight, name: 'Oathknight',
    flavor: 'Sworn to a sun that no longer rises.',
    init(e) { const c = this.cfg; e.state = 'stalk'; e.cd = G.rng.range(c.firstDelay[0], c.firstDelay[1]); e.orbit = G.rng.chance(0.5) ? 1 : -1; e.guardCd = 0.8; e.cut = 0; },
    update(e, dt) { duelistUpdate(e, dt, this.cfg, null); },
    onHit(e, o) { if (o.heavy && e.state === 'cut_w') { e.state = 'stagger'; e.t = 0; e.stunT = this.cfg.staggerTime; } },
    blocks(e, o, kind) { return courtGuardBlocks(e, o, kind, this.cfg); },
  },

  champion: {
    cfg: CONFIG.enemies.champion, color: COLORS.champion, name: 'Sunsworn Champion',
    flavor: 'The last of the court who still keeps the oath.',
    init(e) { const c = this.cfg; e.state = 'stalk'; e.cd = G.rng.range(c.firstDelay[0], c.firstDelay[1]); e.orbit = 1; e.guardCd = 1.5; e.cut = 0; e.lungeCd = 2.5; e.flareCd = 0; e.champion = true; },
    update(e, dt) {
      const c = this.cfg, p = G.player;
      e.lungeCd = Math.max(0, e.lungeCd - dt); e.flareCd = Math.max(0, e.flareCd - dt);
      duelistUpdate(e, dt, c, {
        stalk(e, d, toP) {
          if (e.hp < e.maxHp * c.flare.below && e.flareCd <= 0 && d < c.flare.radius + 30) {   // the sun flare: everything near it burns
            e.state = 'flare_w'; e.t = 0; e.flareCd = c.flare.cooldown;
            G.hazards.push({ kind: 'slam', src: 'Sunsworn Champion: sun flare', x: e.x, y: e.y, r: c.flare.radius, t: 0, delay: c.flare.windup, dmg: c.flare.damage });
            Sfx.play('bruteWindup'); return true;
          }
          if (d > c.lunge.trigger && e.lungeCd <= 0 && hasLoS(e.x, e.y, p.x, p.y) && courtTurnFree(e, c.maxAttacking)) { e.state = 'lunge_w'; e.t = 0; e.dir = toP; Sfx.play('windup'); return true; }
          return false;
        },
        cutHit(e, n) {   // the last cut is an overhead: a circle in front and a line of light along the floor
          if (n !== c.cuts.length - 1) return false;
          const O = c.overhead, fx = e.x + Math.cos(e.dir) * (e.r + O.radius * 0.6), fy = e.y + Math.sin(e.dir) * (e.r + O.radius * 0.6);
          const hr = CONFIG.player.hurtRadius;
          let hit = !p.dead && dist(fx, fy, p.x, p.y) < O.radius + hr;
          if (!hit && !p.dead) {
            const ca = Math.cos(e.dir), sa = Math.sin(e.dir), rx = p.x - e.x, ry = p.y - e.y, along = rx * ca + ry * sa, perp = Math.abs(-rx * sa + ry * ca);
            hit = along > 0 && along < e.r + O.waveLen && perp < O.waveWidth / 2 + hr;
          }
          if (hit) hurtPlayer(O.damage, fx, fy);
          ringFx(fx, fy, 10, O.radius, 0.3, '#ffd27a', 6); depthBurst(fx, fy, O.radius * 0.8, '255,215,140');
          Sfx.play('slam'); shake(0.25);
          return true;
        },
        states(e, dt, d, toP) {
          if (e.state === 'lunge_w') {
            e.wantsMove = false; brake(e, dt, 14);
            if (e.t < c.lunge.windup - c.lunge.lockTime) e.dir = turnToward(e.dir, toP, 5 * dt);
            e.face = e.dir; e.zx = e.x; e.zy = e.y;
            e.lungeMax = c.lunge.dist * raycastT(e.x, e.y, e.x + Math.cos(e.dir) * c.lunge.dist, e.y + Math.sin(e.dir) * c.lunge.dist);
            if (e.t >= c.lunge.windup) { e.state = 'lunge'; e.t = 0; e.hitDone = false; Sfx.play('pounce'); }
          } else if (e.state === 'lunge') {
            e.wantsMove = false;
            const sp = e.lungeMax / c.lunge.time;
            e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
            if (!e.hitDone && !p.dead && dist(e.x, e.y, p.x, p.y) < e.r + CONFIG.player.hurtRadius + c.lunge.width / 2) { if (hurtPlayer(c.lunge.damage, e.x, e.y)) e.hitDone = true; }
            if (e.t >= c.lunge.time) { e.state = 'recover'; e.t = 0; e.recT = c.lunge.recovery; e.vx *= 0.2; e.vy *= 0.2; e.lungeCd = c.lunge.cooldown; }
          } else if (e.state === 'flare_w') {
            e.wantsMove = false; brake(e, dt, 16);
            if (e.t >= c.flare.windup) {
              if (!p.dead && dist(e.x, e.y, p.x, p.y) < c.flare.radius + CONFIG.player.hurtRadius) { const l = d || 1; p.kvx += (p.x - e.x) / l * c.flare.knockback; p.kvy += (p.y - e.y) / l * c.flare.knockback; }
              depthBurst(e.x, e.y, c.flare.radius, '255,220,140');
              e.state = 'recover'; e.t = 0; e.recT = c.flare.recovery;
            }
          }
        },
      });
    },
    onHit(e, o) { if (o.heavy && e.state === 'lunge_w') { e.state = 'stagger'; e.t = 0; e.stunT = 0.6; } },
    blocks(e, o, kind) { return courtGuardBlocks(e, o, kind, this.cfg); },
  },

  lancer: {
    cfg: CONFIG.enemies.lancer, color: COLORS.lancer, name: 'Dusk Lancer',
    flavor: 'It measures the room once, then crosses it.',
    init(e) { const c = this.cfg; e.state = 'move'; e.cd = G.rng.range(c.firstDelay[0], c.firstDelay[1]); e.orbit = G.rng.chance(0.5) ? 1 : -1; e.sweepCd = 0; },
    update(e, dt) {
      const c = this.cfg, p = G.player, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, toP = Math.atan2(dy, dx);
      e.sweepCd = Math.max(0, e.sweepCd - dt);
      switch (e.state) {
        case 'move': {
          e.wantsMove = true; e.cd -= dt;
          const inw = d < c.keepMin ? -0.9 : d > c.keepMax ? 1 : 0;
          steer(e, ux * inw - uy * e.orbit * 0.7, uy * inw + ux * e.orbit * 0.7, c.speed, dt, c.accel);
          e.face = turnToward(e.face, toP, 8 * dt);
          if (d < c.sweepTrigger + e.r && e.sweepCd <= 0) { e.state = 'sweep_w'; e.t = 0; e.sweepCd = 2; Sfx.play('windup'); break; }
          if (e.cd <= 0 && d < c.thrustDist + 30 && hasLoS(e.x, e.y, p.x, p.y) && courtTurnFree(e, CONFIG.enemies.oathknight.maxAttacking)) { e.state = 'aim'; e.t = 0; e.dir = toP; Sfx.play('windup'); }
          break;
        }
        case 'aim':   // the lane on the floor tracks you, then locks
          e.wantsMove = false; brake(e, dt, 14);
          if (e.t < c.aimTime - c.aimLockTime) e.dir = turnToward(e.dir, toP, 5 * dt);
          e.face = e.dir; e.zx = e.x; e.zy = e.y;
          e.thrustMax = c.thrustDist * raycastT(e.x, e.y, e.x + Math.cos(e.dir) * c.thrustDist, e.y + Math.sin(e.dir) * c.thrustDist);
          if (e.t >= c.aimTime) { e.state = 'thrust'; e.t = 0; e.hitDone = false; Sfx.play('pounce'); }
          break;
        case 'thrust': {
          e.wantsMove = false;
          const sp = e.thrustMax / c.thrustTime;
          e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
          if (!e.hitDone && !p.dead && dist(e.x, e.y, p.x, p.y) < e.r + CONFIG.player.hurtRadius + c.width / 2) { if (hurtPlayer(c.damage, e.x, e.y)) e.hitDone = true; }
          if (e.t >= c.thrustTime) { e.state = 'exposed'; e.t = 0; e.vx *= 0.15; e.vy *= 0.15; }
          break;
        }
        case 'exposed':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= c.exposedTime) { e.state = 'move'; e.cd = G.rng.range(c.cooldown[0], c.cooldown[1]); e.orbit *= -1; }
          break;
        case 'sweep_w':
          e.wantsMove = false; brake(e, dt, 14); e.face = turnToward(e.face, toP, 4 * dt);
          if (e.t >= c.sweepWindup) {
            if (!p.dead && d < c.sweepRadius + CONFIG.player.hurtRadius && hurtPlayer(c.sweepDamage, e.x, e.y)) { p.kvx += ux * c.sweepKnockback; p.kvy += uy * c.sweepKnockback; }
            ringFx(e.x, e.y, 10, c.sweepRadius, 0.25, '#ffb070', 5); Sfx.play('swing');
            e.state = 'sweep_r'; e.t = 0;
          }
          break;
        case 'sweep_r':
          e.wantsMove = false; brake(e, dt, 10);
          if (e.t >= c.sweepRecovery) { e.state = 'move'; e.cd = Math.max(e.cd, 0.4); }
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.staggerTime) { e.state = 'move'; e.cd = Math.max(e.cd, 0.8); }
          break;
      }
    },
    onHit(e, o) { if (o.heavy && (e.state === 'aim' || e.state === 'sweep_w')) { e.state = 'stagger'; e.t = 0; } },
  },

  adept: {
    cfg: CONFIG.enemies.adept, color: COLORS.adept, name: 'Crescent Adept',
    flavor: 'What it throws always comes home.',
    init(e) { const c = this.cfg; e.state = 'move'; e.cd = G.rng.range(c.firstDelay[0], c.firstDelay[1]); e.orbit = G.rng.chance(0.5) ? 1 : -1; e.aimDir = e.face; },
    update(e, dt) {
      const c = this.cfg, p = G.player, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, toP = Math.atan2(dy, dx);
      const out = G.projectiles.some(pr => pr.kind === 'crescent' && pr.owner === e.id);
      switch (e.state) {
        case 'move': {
          e.wantsMove = true; if (!out) e.cd -= dt;
          const inw = d < c.keepMin ? -1 : d > c.keepMax ? 1 : 0;
          steer(e, ux * inw - uy * e.orbit * 0.6, uy * inw + ux * e.orbit * 0.6, c.speed, dt, c.accel);
          e.face = turnToward(e.face, toP, 6 * dt);
          if (e.cd <= 0 && !out && d < c.range + 80 && hasLoS(e.x, e.y, p.x, p.y)) {
            if (reserveShotSlot(c.castTime)) { e.state = 'aim'; e.t = 0; e.aimDir = toP; Sfx.play('windup'); }
            else e.cd = G.rng.range(0.15, 0.35);
          }
          break;
        }
        case 'aim':   // raises the crescent; its path out and back shows on the floor, then locks
          e.wantsMove = false; brake(e, dt, 12);
          if (e.t < c.castTime - c.castLockTime) e.aimDir = turnToward(e.aimDir, toP, 5 * dt);
          e.face = e.aimDir;
          if (e.t >= c.castTime) { throwCrescent(e, c); e.state = 'recover'; e.t = 0; }
          break;
        case 'recover':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= 0.45) { e.state = 'move'; e.cd = G.rng.range(c.cooldown[0], c.cooldown[1]); e.orbit *= -1; }
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.staggerTime) { e.state = 'move'; e.cd = Math.max(e.cd, 0.8); }
          break;
      }
    },
    onHit(e, o) { if (e.state === 'aim' && (o.heavy || o.kb >= CONFIG.blade.staggerKnockback)) { e.state = 'stagger'; e.t = 0; } },
  },
});

// The crescent: flies out along the shown line (turns back early at a wall or column), then homes
// back to the thrower and vanishes in its hand. It passes through you (hurt i-frames keep it to one
// hit per pass). If the thrower falls, it flies on and fades.
function crescentLength(e, c, dir) {
  const ox = e.x + Math.cos(dir) * (e.r + 6), oy = e.y + Math.sin(dir) * (e.r + 6);
  return c.range * raycastT(ox, oy, ox + Math.cos(dir) * c.range, oy + Math.sin(dir) * c.range);
}
function throwCrescent(e, c) {
  if (aliveEnemyProjectiles() >= CONFIG.ranged.maxEnemyProjectiles) return;
  const a = e.aimDir, ox = e.x + Math.cos(a) * (e.r + 6), oy = e.y + Math.sin(a) * (e.r + 6);
  G.projectiles.push({ src: G.hurtSrc, kind: 'crescent', owner: e.id, x: ox, y: oy, px: ox, py: oy, vx: Math.cos(a) * c.outSpeed, vy: Math.sin(a) * c.outSpeed,
    hitR: c.hitRadius, vr: c.visualRadius, dmg: c.damage, life: c.maxLife, age: 0, pierce: true, ghost: true, out: true, len: crescentLength(e, c, a), went: 0, spin: 0, move: crescentMove });
  Sfx.play('shoot');
}
function crescentMove(pr, dt) {
  const c = CONFIG.enemies.adept;
  pr.spin += dt * 14;
  if (pr.out) {
    const k = clamp(pr.went / Math.max(1, pr.len), 0, 1), sp = c.outSpeed * (1 - 0.65 * k * k);   // slows as it reaches the turn
    const l = Math.hypot(pr.vx, pr.vy) || 1; pr.vx = pr.vx / l * sp; pr.vy = pr.vy / l * sp;
    pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.went += sp * dt;
    if (pr.went >= pr.len) { pr.out = false; pr.ghost = true; }
    return;
  }
  const o = G.enemies.find(e => e.id === pr.owner && !e.dead);
  if (o) {
    const dx = o.x - pr.x, dy = o.y - pr.y, d = Math.hypot(dx, dy) || 1;
    pr.vx = lerp(pr.vx, dx / d * c.backSpeed, Math.min(1, dt * 6)); pr.vy = lerp(pr.vy, dy / d * c.backSpeed, Math.min(1, dt * 6));
    if (d < o.r + 8) { pr.caught = true; return; }
  } else pr.life = Math.min(pr.life, 0.6);
  pr.x += pr.vx * dt; pr.y += pr.vy * dt;
}
