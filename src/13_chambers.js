// =====================================================================================
// §13 CHAMBERS — run structure, doors, rewards, waves, spawn telegraphs
// =====================================================================================
function rangedCap(ch) {
  for (const [last, cap] of biomeDef().rangedCap) if (ch <= last) return cap;
  return 3;
}

// --- rooms -------------------------------------------------------------------------
// door: { kind: 'combat'|'fountain'|'boss'|'interlude'|'exit', reward: 'boon'|'maxhp'|'heal'|'embers'|null }
function enterRoom(door, resumed) {
  const p = G.player;
  if (!resumed) RunLog.leaveRoom(door);   // 0.97.46: a resumed room was left in the log before the snapshot (07f)
  if (door.kind === 'exit') { G.exit = null; G.fade = 0; runComplete(); return; }   // last biome without a boss: the way out
  if (!resumed) Suspend.save(door);   // 0.97.46: the run snapshot, before the room draws anything (07f)
  clearRoomEntities(); G.duel = false;
  if (G.decoy) G.decoy = null; if (p && p.hidden) p.hidden = 0; if (p && p.ambushT) p.ambushT = 0; if (p && p.critT) p.critT = 0;   // 0.97.65: the rogue's decoy and shadow end with the room
  if (p && (p.maul || p.quake || p.maulRec)) { p.maul = null; p.quake = null; p.maulRec = 0; }   // 0.97.66: the Maul's wind and quake end with the room
  if (G.allies && G.allies.length) G.allies.length = 0;   // 0.97.67: the summoner's demon stays behind
  if (G.rains && G.rains.length) G.rains.length = 0;   // 0.97.68: a rain still falling ends with the room
  if (door.kind === 'interlude') { G.biome++; G.biomeCleared = 0; G.fountainsUsed = 0; initAmbient(); }
  G.exit = null; G.fade = 1;
  G.room = { kind: door.kind, reward: door.reward || null, phase: 'intro', t: 0 };
  if (door.risk) G.room.risk = door.risk;   // 13i
  G.tip = null;   // 0.97.19: a panel tip lasts until the room is left
  weekRoom();   // 0.97.36: the Weekly Descent reseeds its room streams (07e; nothing outside a weekly run)
  if (door.kind === 'fountain') G.arena = { template: 'Rest Fountain', obstacles: [], rects: WALL_RECTS.slice() };
  else if (door.kind === 'interlude') G.arena = { template: 'The Threshold', obstacles: [], rects: WALL_RECTS.slice() };
  else if (door.kind === 'boss') {
    const A = ENEMY_DEFS[biomeDef().boss].arena();
    const obstacles = A.rects.map((r, i) => ({ ...r, glyph: i % 4 }));
    G.arena = { template: A.name, obstacles, rects: WALL_RECTS.concat(obstacles), boss: true };
  } else G.arena = buildArena(G.week ? G.ws.map : G.rng);   // 0.97.36: the week's room stream (07e)
  View.staticDirty = true;
  // entry point: bottom centre
  p.x = p.px = 640; p.y = p.py = FLOOR.y1 - 46;
  if (!circleFree(p.x, p.y, p.r, 4)) { const q = findFreeNear(640, FLOOR.y1 - 46, p.r); p.x = p.px = q.x; p.y = p.py = q.y; }
  p.vx = p.vy = p.kvx = p.kvy = 0; p.dash = null; p.atk = null; p.spec = null; p.aim = -Math.PI / 2;
  if (door.kind === 'combat') {
    G.chamber = G.biomeCleared + 1;
    startChamber();
  } else if (door.kind === 'interlude') {   // between biomes: a fountain and a boon, then the next biome
    const midY = (FLOOR.y0 + FLOOR.y1) / 2;
    G.fountain = { x: 400, y: midY, r: 52, used: false };
    G.shrine = { x: 640, y: midY + 80, r: 34, hold: 0, used: false };   // bank the carried Embers here
    makeForge(midY);   // 0.97.30: the Forge (13b)
    if (pr('scarce') >= CONFIG.pact.scarce.thresholdBoon) { G.room.reward = null; G.room.phase = 'open'; banner(biomeDef().name, 'Catch your breath. Go on.', 2.2); }   // 0.97.23: Scarce Gifts, no gift here
    else {
      G.room.reward = 'boon'; G.room.phase = 'reward';
      G.pickups.push({ kind: 'boon', reward: true, x: 880, y: midY, px: 880, py: midY, vx: 0, vy: 0, t: 0 });
      banner(biomeDef().name, 'Catch your breath. Take a gift. Go on.', 2.2);
    }
  } else if (door.kind === 'fountain') {
    G.fountainsUsed++;
    G.fountain = { x: 640, y: (FLOOR.y0 + FLOOR.y1) / 2, r: 52, used: false };
    G.room.phase = 'open';
    banner('Rest Fountain', 'Drink, and go on.', 1.6);
  } else if (door.kind === 'boss') {
    G.room.phase = 'boss';
    startBossFight();
  }
  // boss room: the way on is there from the start, sealed by its portcullis until the boss falls (0.90)
  initShafts();   // 0.97: the court's sunshafts (none elsewhere)
  initRoomEnv();   // HD-100: the Crypt's sluices (13h)
  initVents();   // 0.97.94: the Cinderworks' steam nozzles (none elsewhere, 13c)
  G.doors = door.kind === 'boss' ? [{ x: CONFIG.arena.bossDoorX, kind: G.biome >= CONFIG.biomes.length - 1 ? 'exit' : 'interlude', reward: null, sealed: true }] : rollRisk(withWs('map', makeDoors));   // 0.97.36: the week's room stream (07e)
  RunLog.enterRoom();
  if (G.room.kind === 'interlude' && G.shrine) {   // 0.97.19: the first Threshold explains carried Embers; 0.97.37: the Forge once for those who saw that before
    if (tipOn('shrine')) { showTip('shrine'); markTip('forge'); }
    else if (G.forge) showTip('forge');
  }
}

function makeDoors() {
  const R = CONFIG.run;
  const B = biomeDef(), nextCombat = G.room.kind === 'combat' ? G.chamber + 1 : G.biomeCleared + 1;
  if (nextCombat > B.chambers) return [{ x: 640, kind: B.boss ? 'boss' : 'exit', reward: null }];
  const n = G.rng.chance(R.door3Chance) ? 3 : 2;
  const xs = n === 2 ? [400, 880] : [300, 640, 980];
  const doors = [];
  const used = new Set();
  const p = G.player;
  let fountainSlot = -1;
  if (G.room.kind !== 'fountain' && G.room.kind !== 'interlude' && nextCombat >= R.fountainFromChamber && G.fountainsUsed < R.maxFountains && G.rng.chance(R.fountainChance)) {
    fountainSlot = G.rng.int(0, n - 1);
  }
  for (let i = 0; i < n; i++) {
    if (i === fountainSlot) { doors.push({ x: xs[i], kind: 'fountain', reward: null }); continue; }
    const weights = [];
    for (const k in R.rewardWeights) {
      let wgt = R.rewardWeights[k];
      if (k === 'boon' && pr('scarce') >= 2) wgt = CONFIG.pact.scarce.boonWeight;   // 0.97.23: Scarce Gifts
      if (k === 'heal' && p.hp > p.maxHp * 0.85) wgt = R.healWeightWhenHealthy;
      if (used.has(k)) wgt *= 0.15;     // prefer distinct rewards per door set
      weights.push([k, wgt]);
    }
    let r = G.rng.weighted(weights);
    used.add(r);
    // 0.97.72 (HD-026): a boon door may be an upgrade door (only once enough owned boons can rise; no extra draw before that)
    const D = CONFIG.boons.doors;
    if (r === 'boon' && D.on && upgradableOwned().length >= D.minOwned && G.rng.chance(D.upShare)) r = 'upgrade';
    doors.push({ x: xs[i], kind: 'combat', reward: r });
  }
  return doors;
}

function updateRoom(dt) {
  const room = G.room, p = G.player;
  room.t += dt;
  if (G.pactLevel) updateDeadline(dt);   // 0.97.23: Deadline
  if (room.phase === 'intro') {
    if (room.t >= CONFIG.waves.introDelay && !tutorialHolds()) room.phase = 'fighting';   // 0.97.61: the first wave of the first run waits for the hints (17i)
  } else if (room.phase === 'fighting') {
    if (G.goal) updateGoal(dt); else updateWaves(dt);   // HD-101 (13g)
  }
  const f = G.fountain;   // fountains work in the Threshold before its boon is taken, too
  if (f && !f.used && (room.phase === 'open' || room.phase === 'reward') && dist(p.x, p.y, f.x, f.y) < f.r + p.r * 0.5) {
    f.used = true;
    healPlayer(Math.round(p.maxHp * CONFIG.run.fountainHealPct));
    ringFx(f.x, f.y, 20, 120, 0.6, '#7ff0ff', 6);
  }
  const sh = G.shrine;   // the Threshold shrine: stand on it to bank
  if (sh && !sh.used && p && !p.dead) {
    if (G.runEmbers > 0 && dist(p.x, p.y, sh.x, sh.y) < sh.r + p.r * 0.3) {
      sh.hold += dt;
      if (sh.hold >= CONFIG.run.shrineHold) { sh.used = true; sh.banked = G.runEmbers; bankAtShrine(); ringFx(sh.x, sh.y, 10, 110, 0.5, '#ffc56b', 7); }
    } else sh.hold = Math.max(0, sh.hold - dt * 2);
  }
  updateForge(dt);   // 0.97.30 (13b)
  if (room.phase === 'open') {
    // doors: touching an open door's threshold leaves the room
    if (!G.exit && !p.dead) {
      for (const d of G.doors) {
        if (Math.abs(p.x - d.x) < 34 && p.y - p.r <= FLOOR.y0 + 6) {
          G.exit = { door: d, t: 0 }; Sfx.play('door');
          break;
        }
      }
    }
  } else if (room.phase === 'boss') {
    if (G.bossDefeatT >= 0) {
      G.bossDefeatT += dt;
      if (G.bossDefeatT >= 3.0 && G.state === 'play') {
        applyBossEmberBonus();
        if (G.biome >= CONFIG.biomes.length - 1) runComplete();
        else { G.bossDefeatT = -1; G.doors = [{ x: CONFIG.arena.bossDoorX, kind: 'interlude', reward: null, lift: 0 }]; openDoors(); }   // the way up: the sealed door opens
      }
    }
    else G.bossTime += dt;
  }
  if (G.exit) {
    G.exit.t += dt;
    G.fade = Math.min(1, G.exit.t / 0.35);
    if (G.exit.t >= 0.4) enterRoom(G.exit.door);
  } else if (G.fade > 0) G.fade = Math.max(0, G.fade - dt / 0.35);
}

function chamberCleared() {
  G.biomeCleared = G.chamber; G.combatCleared++;
  RunLog.cleared();
  augChamberCleared();   // Fortify
  gainShards(shardsForClear());   // 0.97.30: the Forge's currency (13b)
  for (const k of G.pickups) if (k.kind === 'ember') k.vacuum = true;   // collect every ember at once
  G.room.phase = 'reward';
  banner('Chamber Cleared', G.room.reward ? 'Claim your reward' : '', 1.4);
  Sfx.play('clear');
  const pos = findFreeNear(clamp(G.lastKillX, FLOOR.x0 + 60, FLOOR.x1 - 60), clamp(G.lastKillY, FLOOR.y0 + 60, FLOOR.y1 - 60), 18);
  if (G.room.reward) G.pickups.push({ kind: G.room.reward, reward: true, x: pos.x, y: pos.y, px: pos.x, py: pos.y, vx: 0, vy: 0, t: 0 });
  else openDoors();
}
function openDoors() {
  G.room.phase = 'open';
  if (G.room.kind === 'combat' && G.doors.length > 1) showTip('doors');   // 0.97.19: the first door choice
  clearHostiles();
  Sfx.play('doorsOpen');
}

function applyReward(kind) {
  const R = CONFIG.run, p = G.player, Q = G.room.risk ? CONFIG.risk : { maxhp: 1, heal: 1, embers: 1 };   // 13i: a risk door pays more
  switch (kind) {
    case 'boon': openBoonPick(openDoors); return;
    case 'upgrade': openBoonPick(openDoors, 'upgrade'); return;   // 0.97.72 (HD-026)
    case 'maxhp': { const n = R.maxHpGain * Q.maxhp; G.bonusMaxHp = (G.bonusMaxHp || 0) + n; recalcStats(); healPlayer(n, false, true); toast(`+${n} max HP`); break; }
    case 'heal': healPlayer(Math.round(p.maxHp * R.healPct * Q.heal)); break;
    case 'embers': { const n = Math.round((R.embersBonusBase + R.embersBonusPerChamber * G.combatCleared) * Q.embers); G.runEmbers += n; toast(`+${n} Embers`); Sfx.play('pickup'); break; }
  }
  openDoors();
}

function updatePickups(dt) {
  const p = G.player, R = CONFIG.run;
  let w = 0;
  for (const k of G.pickups) {
    k.t += dt; k.px = k.x; k.py = k.y;
    const isEmber = k.kind === 'ember';
    const d = dist(k.x, k.y, p.x, p.y) || 1;
    // embers rest on the floor and are pulled in when you get close or the room is cleared;
    // rewards fly to you after a short delay
    const homing = !p.dead && (isEmber ? (k.vacuum || (d < R.emberMagnetRadius && k.t > R.emberMagnetDelay)) : k.t > R.pickupMagnetDelay);
    if (homing) {
      // steer the velocity straight at the player (no orbiting), speeding up over time
      k.ht = (k.ht || 0) + dt;
      const sp = Math.min(isEmber ? 1100 : 800, 260 + k.ht * 1500), kk = 1 - Math.exp(-16 * dt);
      k.vx += ((p.x - k.x) / d * sp - k.vx) * kk; k.vy += ((p.y - k.y) / d * sp - k.vy) * kk;
    } else { const kk = Math.exp(-6 * dt); k.vx *= kk; k.vy *= kk; }
    k.x += k.vx * dt; k.y += k.vy * dt;
    if (!isEmber || !homing) { k.x = clamp(k.x, FLOOR.x0 + 8, FLOOR.x1 - 8); k.y = clamp(k.y, FLOOR.y0 + 8, FLOOR.y1 - 8); }
    const reached = d < R.pickupRadius || (homing && k.ht > 1.2);
    if (!p.dead && reached && (isEmber || k.t > 0.25)) {
      if (isEmber) { G.runEmbers += k.value; Sfx.play('ember'); dots(p.x, p.y, 2 + k.value, 90, COLORS.amber, 0.3, 2); }
      else { Sfx.play('pickup'); ringFx(k.x, k.y, 8, 40, 0.3, '#ffffff', 3); applyReward(k.kind); }
      continue;
    }
    G.pickups[w++] = k;
  }
  G.pickups.length = w;
}

function runComplete() {
  G.state = 'complete'; G.deathT = 0; G.banner = null;
  bankRun(true);
  G.summary = makeSummary(true);
  Sfx.play('clear');
}
function makeSummary(victory) {
  return {
    victory, chambers: G.combatCleared, kills: G.kills, time: G.runTime,
    boons: G.boons.slice(), embers: G.runEmbers + G.embersShrine, kept: G.embersKept, lost: G.embersLost, shrine: G.embersShrine, seed: G.seed,
    bossReached: G.room.kind === 'boss', bossTime: G.bossTime || 0, bank: Save.data.embers,
    biomeName: biomeDef().name, bossName: biomeDef().bossName, bossTimes: G.bossTimes.slice(), bosses: G.bossesSlain,
    bossHp: (() => { const b = bossOf(); return b ? b.hp / b.maxHp : 0; })(),
    pactLevel: G.pactLevel || 0, pactEmbers: G.embersPact || 0, pactRecord: !!G.pactRecord, weapon: G.weapon, recVariant: G.pactRecord && G.variant ? G.variant : null,   // 0.97.41: the record was the variant's   // 0.97.23
    variant: G.variant, variantFirst: !!G.variantFirst, variantNew: G.variantNew,   // 0.97.31
  };
}

// --- waves -------------------------------------------------------------------------
function startChamber() {
  const W = CONFIG.waves, B = biomeDef();
  G.budget = pactBudget(B.budgetBase + B.budgetPerChamber * G.chamber);   // 0.97.23: Horde
  if (risk('swarm')) G.budget *= CONFIG.risk.swarm;   // 13i
  const n = G.budget >= W.threeWaveBudget ? 3 : 2;
  const shares = n === 2 ? [0.55, 0.45] : [0.4, 0.33, 0.27];
  G.waveBudgets = shares.map(s => G.budget * s);
  G.wave = 0; G.waveCount = n; G.carry = 0;
  G.eliteWave = B.eliteChambers.includes(G.chamber) ? n - 1 : -1;
  G.waveDelay = 0; G.waveTimer = 0;
  G.duel = (B.duelChambers || []).includes(G.chamber);   // 0.97: the court's duel: one wave, the Champion alone
  if (G.duel) { G.waveCount = 1; G.waveBudgets = [0]; G.eliteWave = -1; }
  initGoal();   // HD-101 (13g)
  banner('Chamber ' + G.chamber + ' / ' + B.chambers, G.goal ? GOAL_BANNER[G.goal.kind] : G.duel ? CONFIG.court.duel.banner : G.eliteWave >= 0 ? 'Something heavy stirs below' : B.name, 1.5);
}
function composeWave(budget, withElite) {
  const W = CONFIG.waves, E = CONFIG.enemies, B = biomeDef(), cap = rangedCap(G.chamber);
  // caps count foes that are still alive or spawning from the previous (overlapping) wave
  let ranged = 0, hexers = 0;
  for (const e of G.enemies) { if (E[e.type].ranged) ranged++; if (e.type === 'hexer') hexers++; }
  for (const sp of G.spawns) { if (E[sp.type].ranged) ranged++; if (sp.type === 'hexer') hexers++; }
  const list = []; let b = budget, packs = 0, guard = 0;
  if (withElite) { list.push('elite'); b -= E.elite.cost; }
  while (guard++ < 40) {
    const opts = [];
    for (const t in B.typeWeights) {
      const c = E[t];
      if (c.cost > b || G.chamber < (B.unlockChamber[t] || 1)) continue;
      if (c.ranged && ranged >= cap) continue;
      if (t === 'hexer' && hexers >= CONFIG.ranged.maxHexers) continue;
      if (t === 'swarmer' && packs >= W.maxPacksPerWave) continue;
      opts.push([t, B.typeWeights[t]]);
    }
    if (!opts.length) break;
    const t = G.rng.weighted(opts);
    list.push(t); b -= E[t].cost;
    if (E[t].ranged) ranged++;
    if (t === 'hexer') hexers++;
    if (t === 'swarmer') packs++;
  }
  if (!list.length) list.push('husk');
  return { list, left: b };
}
function findSpawnPos(rad) {
  const p = G.player, W = CONFIG.waves;
  let best = null, bestD = -1;
  for (let i = 0; i < 150; i++) {
    const x = G.rng.range(FLOOR.x0 + rad + 12, FLOOR.x1 - rad - 12);
    const y = G.rng.range(FLOOR.y0 + rad + 12, FLOOR.y1 - rad - 12);
    if (!circleFree(x, y, rad, 10)) continue;
    let crowd = false;
    for (const s of G.spawns) if (dist2(x, y, s.x, s.y) < (rad * 2 + 26) ** 2) { crowd = true; break; }
    if (!crowd) for (const e of G.enemies) if (dist2(x, y, e.x, e.y) < (rad + e.r + 16) ** 2) { crowd = true; break; }
    if (crowd) continue;
    const d = dist(x, y, p.x, p.y);
    if (d >= W.minSpawnDistFromPlayer) return { x, y };
    if (d > bestD) { bestD = d; best = { x, y }; }
  }
  return best || { x: 640, y: 140 };
}
// A free spot within [minR, maxR] of (x,y); falls back to any free spot.
function findSpawnNear(x, y, rad, minR, maxR) {
  for (let i = 0; i < 40; i++) {
    const a = G.rng.range(0, TAU), d = G.rng.range(minR, maxR);
    const tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d;
    if (circleFree(tx, ty, rad, 6) && dist(tx, ty, G.player.x, G.player.y) > 120) return { x: tx, y: ty };
  }
  return findSpawnPos(rad);
}
function findFreeNear(x, y, rad) {
  if (circleFree(x, y, rad, 6)) return { x, y };
  for (let ring = 1; ring < 30; ring++) {
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * TAU, tx = x + Math.cos(a) * ring * 16, ty = y + Math.sin(a) * ring * 16;
      if (circleFree(tx, ty, rad, 6)) return { x: tx, y: ty };
    }
  }
  return { x: 640, y: 380 };
}
function queueSpawn(type, delay = 0, affixes = null) {
  const pos = findSpawnPos(CONFIG.enemies[type].radius);
  G.spawns.push({ type, x: pos.x, y: pos.y, t: -delay, dur: CONFIG.waves.spawnTelegraph, affixes });
}
function queuePack(delay) {
  const c = CONFIG.enemies.swarmer;
  const centre = findSpawnPos(c.radius * 3);
  const n = G.rng.int(c.packMin, c.packMax);
  for (let i = 0; i < n; i++) {
    const pos = i === 0 ? centre : findSpawnNear(centre.x, centre.y, c.radius, 22, 48);
    G.spawns.push({ type: 'swarmer', x: pos.x, y: pos.y, t: -delay - i * 0.04, dur: CONFIG.waves.spawnTelegraph });
  }
}
function spawnWave(budget, withElite) {
  if (G.duel) {   // the Champion steps out at the far end of the hall, facing you
    G.spawns.push({ type: 'champion', x: 640, y: FLOOR.y0 + 150, t: 0, dur: CONFIG.waves.spawnTelegraph * 1.6, affixes: championAffixes() });   // 0.97.23: Anointed rank 3
    Sfx.play('spawn'); return;
  }
  const { list, left } = composeWave(budget + G.carry, withElite);
  G.carry = Math.max(0, left);
  const plan = riskAffixes(list, affixPlan(list, G.wave === G.waveCount - 1));   // 0.97.23: Anointed (null at rank 0)
  list.forEach((t, i) => {
    const delay = i * CONFIG.waves.spawnStagger;
    if (t === 'swarmer') queuePack(delay); else queueSpawn(t, delay, plan && plan[i]);
  });
  Sfx.play('spawn');
}
function updateSpawns(dt) {
  let w = 0;
  for (const s of G.spawns) {
    s.t += dt;
    if (s.t >= s.dur) {
      const e = makeEnemy(s.type, s.x, s.y);
      if (s.affixes) applyAffixes(e, s.affixes);   // 0.97.23: Anointed
      if (G.goal) goalSpawned(e, s);   // HD-101 (13g)
      collideWorld(e, e.r);
      e.px = e.x; e.py = e.y;
      G.enemies.push(e);
      smoke(s.x, s.y, 8, 'rgba(40,22,70,0.55)', 12, 90);   // it climbs out of the rift: a puff of dark dust and a ring
      ringFx(s.x, s.y, 8, CONFIG.enemies[s.type].radius * 1.5 + 10, 0.3, e.def.color, 3);
      sparks(s.x, s.y, -Math.PI / 2, Math.PI, 6, 180, e.def.color, 0.3, 2);
      continue;
    }
    G.spawns[w++] = s;
  }
  G.spawns.length = w;
}
function updateWaves(dt) {
  const W = CONFIG.waves;
  G.waveTimer = (G.waveTimer || 0) + dt;
  const alive = G.enemies.length + G.spawns.length;
  if (G.wave < G.waveCount) {
    // waves overlap: stragglers of the previous wave are still around when the next one lands
    const ready = alive === 0 || (G.wave > 0 && alive <= pactOverlap(W.overlapRemaining) && G.waveTimer >= W.minWaveTime);   // 0.97.23: Horde rank 3
    if (ready) {
      G.waveDelay -= dt;
      if (G.waveDelay <= 0) {
        withWs('waves', () => spawnWave(G.waveBudgets[G.wave], G.wave === G.eliteWave));   // 0.97.36: the week's wave stream (07e)
        G.wave++; G.waveDelay = W.waveGap; G.waveTimer = 0;
      }
    }
  } else if (alive === 0) chamberCleared();
}

