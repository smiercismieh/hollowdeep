// =====================================================================================
// §11c ROOTBOUND VAULT FOES — Sporecap, Vinelasher, Stalker (numbers in CONFIG.enemies)
// =====================================================================================
const stalkerVisible = e => e.state !== 'prowl' || e.revealT > 0 || !!e.burn || !!e.slow;

Object.assign(ENEMY_DEFS, {
  sporecap: {
    cfg: CONFIG.enemies.sporecap, color: COLORS.sporecap, name: 'Sporecap',
    flavor: 'Hit it, then hold your breath.',
    init(e) { const c = this.cfg; e.state = 'walk'; e.cd = G.rng.range(c.firstDelay[0], c.firstDelay[1]); },
    update(e, dt) {
      const c = this.cfg, p = G.player, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      switch (e.state) {
        case 'walk':
          e.wantsMove = true; e.cd -= dt;
          steer(e, dx / d, dy / d, c.speed, dt, c.accel);
          e.face = turnToward(e.face, Math.atan2(dy, dx), 4 * dt);
          if (e.cd <= 0 && d < c.triggerRange) { e.state = 'swell'; e.t = 0; Sfx.play('hexCast'); }
          break;
        case 'swell':
          e.wantsMove = false; brake(e, dt, 12);
          if (e.t >= c.swell) {
            G.firePools.push({ src: G.hurtSrc, kind: 'spore', x: e.x, y: e.y, r: c.cloudRadius, t: 0, life: c.cloudLife, dmg: c.cloudDamage, seed: fxRand(0, 1000) });
            Sfx.play('hazard'); shake(0.12);
            e.state = 'recover'; e.t = 0; e.cd = c.cooldown;
          }
          break;
        case 'recover':
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= c.recovery) e.state = 'walk';
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.staggerTime) { e.state = 'walk'; e.cd = Math.max(e.cd, 1); }
          break;
      }
    },
    onHit(e, o) { if (o.heavy && e.state === 'swell') { e.state = 'stagger'; e.t = 0; } },
    onDeath(e) {   // a last puff, after a beat (t starts negative: the ring shows first)
      const c = this.cfg;
      G.firePools.push({ src: G.hurtSrc, kind: 'spore', x: e.x, y: e.y, r: c.deathRadius, t: -c.deathDelay, life: c.deathLife, dmg: c.deathDamage, seed: fxRand(0, 1000) });
    },
  },

  lasher: {
    cfg: CONFIG.enemies.lasher, color: COLORS.lasher, name: 'Vinelasher',
    flavor: 'Rooted to the spot. Its reach is not.',
    init(e) { const c = this.cfg; e.state = 'idle'; e.cd = G.rng.range(c.firstDelay[0], c.firstDelay[1]); e.vine = 0; e.aimDir = e.face; },
    update(e, dt) {
      const c = this.cfg, p = G.player, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, toP = Math.atan2(dy, dx);
      e.wantsMove = false; e.vx = 0; e.vy = 0;
      switch (e.state) {
        case 'idle':
          e.cd -= dt; e.face = turnToward(e.face, toP, 5 * dt);
          if (d < c.biteRange + e.r) { e.state = 'bite_w'; e.t = 0; e.dir = toP; Sfx.play('windup'); }
          else if (e.cd <= 0 && d < c.range && hasLoS(e.x, e.y, p.x, p.y)) {
            if (reserveShotSlot(c.aimTime)) { e.state = 'aim'; e.t = 0; e.aimDir = toP; Sfx.play('windup'); }
            else e.cd = G.rng.range(0.15, 0.35);
          }
          break;
        case 'aim':   // tracks you, then locks: the line on the floor is exactly where the vine goes
          if (e.t < c.aimTime - c.aimLockTime) e.aimDir = turnToward(e.aimDir, toP, 6 * dt);
          e.face = e.aimDir;
          if (e.t >= c.aimTime) {
            const ox = e.x + Math.cos(e.aimDir) * e.r, oy = e.y + Math.sin(e.aimDir) * e.r;
            e.vineMax = c.range * raycastT(ox, oy, ox + Math.cos(e.aimDir) * c.range, oy + Math.sin(e.aimDir) * c.range);
            e.state = 'lash'; e.t = 0; e.vine = 0; e.hitDone = false; Sfx.play('swing');
          }
          break;
        case 'lash': {
          e.vine = Math.min(e.vineMax, e.vine + c.vineSpeed * dt);
          const ca = Math.cos(e.aimDir), sa = Math.sin(e.aimDir), rx = p.x - e.x, ry = p.y - e.y;
          const along = clamp(rx * ca + ry * sa, 0, e.r + e.vine), perp = Math.hypot(rx - ca * along, ry - sa * along);
          if (!e.hitDone && !p.dead && !p.dash && perp < c.vineWidth + CONFIG.player.hurtRadius) {
            if (hurtPlayer(c.damage, e.x + ca * along, e.y + sa * along)) {   // caught: dragged towards the plant
              e.hitDone = true; p.kvx = p.kvy = 0;
              p.pull = { x: e.x, y: e.y, t: c.pullTime, speed: c.pullSpeed, stop: e.r + CONFIG.player.hurtRadius + c.pullStop };
            }
          }
          if (e.vine >= e.vineMax || e.hitDone) { e.state = 'retract'; e.t = 0; e.vineFrom = e.vine; }
          break;
        }
        case 'retract':
          e.vine = e.vineFrom * Math.max(0, 1 - e.t / c.retract);
          if (e.t >= c.retract) { e.vine = 0; e.state = 'idle'; e.cd = G.rng.range(c.cooldown[0], c.cooldown[1]); }
          break;
        case 'bite_w':
          e.face = turnToward(e.face, e.dir, 8 * dt);
          if (e.t >= c.biteWindup) {
            if (!p.dead && dist(e.x, e.y, p.x, p.y) < e.r + c.biteRange * 0.6 + CONFIG.player.hurtRadius && Math.abs(angDiff(e.dir, toP)) < 1.0) hurtPlayer(c.biteDamage, e.x, e.y);
            e.state = 'bite_r'; e.t = 0;
          }
          break;
        case 'bite_r':
          if (e.t >= c.biteRecovery) { e.state = 'idle'; e.cd = Math.max(e.cd, 0.6); }
          break;
        case 'stagger':
          if (e.t >= c.staggerTime) { e.state = 'idle'; e.cd = Math.max(e.cd, 0.8); }
          break;
      }
    },
    onHit(e, o) { if (o.heavy && (e.state === 'aim' || e.state === 'bite_w')) { e.state = 'stagger'; e.t = 0; e.vine = 0; } },
  },

  stalker: {
    cfg: CONFIG.enemies.stalker, color: COLORS.stalker, name: 'Stalker',
    flavor: 'You will see it twice: when it shimmers, and when it leaps.',
    init(e) { const c = this.cfg; e.state = 'prowl'; e.cd = G.rng.range(c.cooldown[0], c.cooldown[1]); e.orbit = G.rng.chance(0.5) ? 1 : -1; e.revealT = 0; },
    update(e, dt) {
      const c = this.cfg, p = G.player, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      e.revealT = Math.max(0, e.revealT - dt);
      switch (e.state) {
        case 'prowl': {
          e.wantsMove = true; e.cd -= dt;
          const orb = d < c.stalkRange + 30 ? 0.95 : 0.3, inw = d > c.stalkRange ? 1 : -0.25;
          steer(e, ux * inw - uy * e.orbit * orb, uy * inw + ux * e.orbit * orb, c.speed, dt, c.accel);
          e.face = turnToward(e.face, Math.atan2(dy, dx), 10 * dt);
          if (e.cd <= 0 && d < c.stalkRange + 50 && hasLoS(e.x, e.y, p.x, p.y) && G.enemies.filter(o => o.type === 'stalker' && (o.state === 'reveal' || o.state === 'pounce')).length < c.maxPouncing) {
            e.state = 'reveal'; e.t = 0; e.dir = Math.atan2(dy, dx); Sfx.play('windup');
          }
          break;
        }
        case 'reveal':   // visible, crouched, eyes lit; tracks you until the last moment
          e.wantsMove = false; brake(e, dt, 16);
          if (e.t < c.revealTime - c.revealLock) e.dir = turnToward(e.dir, Math.atan2(dy, dx), 8 * dt);
          e.face = e.dir; e.zx = e.x; e.zy = e.y;
          if (e.t >= c.revealTime) { e.state = 'pounce'; e.t = 0; e.hitDone = false; Sfx.play('pounce'); }
          break;
        case 'pounce': {
          e.wantsMove = false;
          const sp = c.pounceDist / c.pounceTime;
          e.vx = Math.cos(e.dir) * sp; e.vy = Math.sin(e.dir) * sp;
          if (!e.hitDone && dist(e.x, e.y, p.x, p.y) < e.r + CONFIG.player.hurtRadius + 4) { if (hurtPlayer(c.damage, e.x, e.y)) e.hitDone = true; }
          if (e.t >= c.pounceTime) { e.state = 'exposed'; e.t = 0; e.vx *= 0.3; e.vy *= 0.3; }
          break;
        }
        case 'exposed':   // the punish window
          e.wantsMove = false; brake(e, dt, 8);
          if (e.t >= c.exposedTime) { e.state = 'prowl'; e.cd = G.rng.range(c.cooldown[0], c.cooldown[1]); e.orbit *= -1; }
          break;
        case 'stagger':
          e.wantsMove = false; brake(e, dt, 6);
          if (e.t >= c.staggerTime) { e.state = 'prowl'; e.cd = Math.max(e.cd, 0.6); }
          break;
      }
    },
    onHit(e, o) {
      e.revealT = this.cfg.hitReveal;
      if (o.heavy && e.state === 'reveal') { e.state = 'stagger'; e.t = 0; }
    },
  },
});
