// =====================================================================================
// §15 UPDATE — one fixed simulation step
// =====================================================================================
function separateBodies() {
  const es = G.enemies, p = G.player;
  for (let i = 0; i < es.length; i++) {
    const a = es[i];
    if (a.airborne) continue;
    const wa = a.def.boss || a.def.part ? 0 : 0.5;   // the boss (and its parts, 0.97.04) is never shoved
    for (let j = i + 1; j < es.length; j++) {
      const b = es[j];
      if (b.airborne) continue;
      const wb = b.def.boss || b.def.part ? 0 : 0.5, wsum = (wa + wb) || 1;
      const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
      if (d2 < min * min && d2 > 1e-8) {
        const d = Math.sqrt(d2), push = (min - d), nx = dx / d, ny = dy / d;
        a.x -= nx * push * wa / wsum; a.y -= ny * push * wa / wsum; b.x += nx * push * wb / wsum; b.y += ny * push * wb / wsum;
      }
    }
    // player body: dashing passes through enemies
    if (!p.dead && !p.dash && !a.def.ghost) {   // ghost parts (pods, petals) do not block you
      const dx = a.x - p.x, dy = a.y - p.y, min = a.r + p.r, d2 = dx * dx + dy * dy;
      if (d2 < min * min && d2 > 1e-8) {
        const d = Math.sqrt(d2), push = (min - d), nx = dx / d, ny = dy / d, wp = a.def.boss || a.def.part ? 1 : 0.5;
        p.x -= nx * push * wp; p.y -= ny * push * wp; a.x += nx * push * (1 - wp); a.y += ny * push * (1 - wp);
      }
    }
  }
}

const NO_INPUT = { mx: 0, my: 0, aimX: 640, aimY: 0, lmb: false, attackAt: -1e9, specialAt: -1e9, dashAt: -1e9 };
function update(dt) {
  G.clock += dt;
  if (G.state === 'boon' && G.bot) pickBoon(botBoonPick());   // autopilot: the first card that keeps its slots (14_bot)
  if (G.state === 'play') {
    G.time += dt; G.runTime += dt;
    let inp = G.bot ? Bot.think(dt) : readHumanInput();
    if (G.exit) { NO_INPUT.aimX = inp.aimX; NO_INPUT.aimY = inp.aimY; inp = NO_INPUT; }
    const p = G.player;
    p.px = p.x; p.py = p.y;
    for (const e of G.enemies) { e.px = e.x; e.py = e.y; }
    if (!p.dead) updatePlayer(dt, inp);   // HD-099: a fallen hero 0 waits while the partner fights (the plain game leaves 'play' then)
    if (G.coop) coopMate(dt);
    flushClears();
    if (G.state === 'play') {
      FX_FOE = true;   // 0.97.88: particles made here are the foes' own (08_fx, 16h bigBurst)
      for (const e of G.enemies) if (!e.dead) { G.hurtSrc = hurtSrcOf(e); Calib.foe = e; if (G.coop) coopFoe(e, dt); else updateEnemy(e, dt); }
      FX_FOE = false;
      Calib.foe = null;   // 0.97.56: shots, marks and pools hurt without a foe (07g matches them by source name)
      flushClears();
      separateBodies();
      collideWorld(p, p.r);
      if (G.coop) coopBodies();
      for (const e of G.enemies) if (!e.airborne) collideWorld(e, e.r);
      FX_FOE = true; updateProjectiles(dt); FX_FOE = false; flushClears();
      updateArrows(dt); flushClears();
      if (G.variant === 'volley') updateVolley(dt);   // 0.97.31 (10b)
      if (G.allies && G.allies.length) { updateAllies(dt); flushClears(); }   // 0.97.67: the summoner's demon (10b)
      if (G.rains && G.rains.length) updateRains(dt);   // 0.97.68: the rain of arrows (10b)
      updateRunes(dt); flushClears();
      if (G.coop) { coopShots(dt); flushClears(); }   // HD-099
      FX_FOE = true;
      updateHazards(dt); flushClears();
      updateRings(dt); flushClears();
      updateFires(dt); flushClears();
      updateFirePools(dt); flushClears();
      updateZones(dt); flushClears();
      updateEchoLines(dt);
      FX_FOE = false;   // 0.97.32 (11g)
      updateShafts(dt); flushClears();   // the court's sunshafts (16p)
      if (G.vents) { updateVents(dt); flushClears(); }   // 0.97.94: the Cinderworks' steam nozzles (13c)
    }
    let w = 0;
    for (const e of G.enemies) if (!e.dead) G.enemies[w++] = e;
    G.enemies.length = w;
    if (G.state === 'play') { updateSpawns(dt); updatePickups(dt); flushClears(); }
    if (G.state === 'play') updateRoom(dt);
    if (G.coop && G.state === 'play') coopTick();
    if (G.state === 'play') Calib.tick(dt);   // 0.97.56: log only (07g)
    flushClears();
  } else if (G.state === 'dead' || G.state === 'complete') {
    G.time += dt; G.deathT += dt;
    if (G.state === 'dead') { // the crypt keeps moving, in slow motion, behind the death screen
      const sdt = dt * 0.35;
      for (const e of G.enemies) { e.px = e.x; e.py = e.y; if (!e.dead) updateEnemy(e, sdt); }
      for (const e of G.enemies) collideWorld(e, e.r);
      updateProjectiles(sdt); flushClears();
    }
  }
  flushClears();
  updateFx(dt);
}

