// =====================================================================================
// §18 DEBUG — overlay, hitboxes, cheat keys (only with ?debug=1)
// =====================================================================================
let fps = 60, lastSteps = 0;
function killAll() { for (const e of G.enemies) killEnemy(e, 0); }
function debugSpawn(type) { queueSpawn(type, 0); }
function debugKey(c) {
  if (c === 'KeyJ') { Save.data.embers += 100; Save.write(); toast('+100 Embers banked (debug)'); return; }
  if (G.state !== 'play') return;
  switch (c) {
    case 'KeyK': killAll(); toast('Debug: killed all enemies'); break;
    case 'KeyG': G.god = !G.god; toast('God mode ' + (G.god ? 'ON' : 'OFF')); break;
    case 'KeyH': G.hitboxes = !G.hitboxes; break;
    case 'KeyB': openBoonPick(null); break;
    case 'KeyN': // skip to the boss door
      killAll(); G.spawns.length = 0; G.pickups.length = 0;
      G.combatCleared += biomeDef().chambers - G.biomeCleared; G.chamber = G.biomeCleared = biomeDef().chambers;
      G.room = { kind: 'combat', reward: null, phase: 'open', t: 0 };
      G.doors = makeDoors(); openDoors(); toast('Debug: skipped to the end of ' + biomeDef().name); break;
    case 'KeyU': // jump to the next biome's Threshold
      if (G.biome < CONFIG.biomes.length - 1) { killAll(); G.spawns.length = 0; G.pickups.length = 0; G.combatCleared += biomeDef().chambers - G.biomeCleared; if (biomeDef().boss) { G.bossesSlain++; G.bossTimes.push(null); } enterRoom({ kind: 'interlude' }); toast('Debug: next biome'); }
      break;
    case 'Digit1': debugSpawn('husk'); break;
    case 'Digit2': debugSpawn('bonecaller'); break;
    case 'Digit3': debugSpawn('brute'); break;
    case 'Digit4': queuePack(0); break;
    case 'Digit5': debugSpawn('hexer'); break;
    case 'Digit6': debugSpawn('elite'); break;
    case 'Digit7': debugSpawn('thrall'); break;
    case 'Digit8': debugSpawn('flarecaster'); break;
    case 'Digit9': debugSpawn('bulwark'); break;
    case 'Digit0': debugSpawn('sporecap'); break;
    case 'Minus': debugSpawn('lasher'); break;
    case 'Equal': debugSpawn('stalker'); break;
    case 'KeyO': G.bot = !G.bot; toast('Autopilot ' + (G.bot ? 'ON' : 'OFF')); break;
    case 'KeyT': G.timeScale = G.timeScale === 1 ? 0.25 : 1; toast('Time x' + G.timeScale); break;
    case 'BracketRight':
      if (G.room.kind !== 'combat' || (G.room.phase !== 'fighting' && G.room.phase !== 'intro')) break;
      killAll(); G.spawns.length = 0; G.wave = G.waveCount; G.room.phase = 'fighting'; toast('Debug: chamber skipped'); break;
  }
}
function drawHitboxes(alpha) {
  ctx.save(); ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(120,255,120,0.8)';
  for (const r of G.arena.rects) ctx.strokeRect(r.x, r.y, r.w, r.h);
  const p = G.player;
  if (p && !p.dead) {
    const x = ix(p, alpha), y = iy(p, alpha);
    ctx.strokeStyle = 'rgba(120,255,120,0.9)'; circlePath(ctx, x, y, p.r); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,80,80,0.9)'; circlePath(ctx, x, y, CONFIG.player.hurtRadius); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,230,90,0.9)';
  for (const e of G.enemies) { circlePath(ctx, ix(e, alpha), iy(e, alpha), e.r); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,1)';
  for (const pr of G.projectiles) { circlePath(ctx, ix(pr, alpha), iy(pr, alpha), pr.hitR); ctx.stroke(); }
  ctx.restore();
}
function drawDebug() {
  const lines = [
    `FPS ${fps.toFixed(0)}  steps/frame ${lastSteps}`,
    `enemies ${G.enemies.length}  spawns ${G.spawns.length}  proj ${G.projectiles.length}/${CONFIG.ranged.maxEnemyProjectiles}  particles ${G.particles.length}`,
    `chamber ${G.chamber}  budget ${G.budget.toFixed(1)}  wave ${G.wave}/${G.waveCount}  carry ${G.carry.toFixed(1)}  ranged cap ${rangedCap(G.chamber)}`,
    `room ${G.room.kind}/${G.room.phase}  reward ${G.room.reward || '-'}  boons ${G.boons.length}  rerolls ${G.rerolls}  hazards ${G.hazards.length}`,
    `seed ${G.seed}  layout "${G.arena ? G.arena.template : '-'}"`,
    `god ${G.god ? 'ON' : 'off'}  bot ${G.bot ? 'ON' : 'off'}  time x${G.timeScale}  embers ${G.embers}`,
    `K kill · G god · H hitbox · J embers · B boon · N boss · 1-6 spawn · O bot · T slow · ] skip`,
  ];
  ctx.save();
  ctx.font = `600 11px ui-monospace, Consolas, monospace`;
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 16;
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(1280 - w - 10, 76, w, lines.length * 15 + 10);
  ctx.fillStyle = '#9dff9d'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, 1280 - w - 2, 82 + i * 15));
  ctx.restore();
}

