// =====================================================================================
// §13h ROOM ENVIRONMENT of the Crypt and the Vault (experiment, HD-100). Rules only, drawing in 16z.
//   Crypt  a sluice in the back wall lets the water go: a strip of current shoves everybody down the room. No damage.
//          G.flows = { cd, next, list: [{ x, state, t }] } | null, the same turn-taking as the steam nozzles (13c); states flow_w / flow_a.
//   Vault  brambles along parts of the side walls (G.arena.thorns = [[side, y0, y1]]): always there, always visible. They cut the player on
//          touch and a foe that is THROWN into them (its own steps never hurt it, or the AI would look stupid).
// =====================================================================================
function inFlow(f, x, y, pad) { const F = CONFIG.crypt.flow; return Math.abs(x - f.x) < F.width / 2 + pad && y > FLOOR.y0 - pad && y < FLOOR.y0 + F.length + pad; }
function initRoomEnv() {
  G.flows = null;
  if (G.room.kind !== 'combat' || !G.arena.flows) return;
  const F = CONFIG.crypt.flow;
  G.flows = { cd: G.rng.range(F.firstDelay[0], F.firstDelay[1]), next: 0, list: G.arena.flows.map(x => ({ x, state: 'idle', t: F.fade })) };
}
function updateFlows(dt) {
  const F = CONFIG.crypt.flow, N = G.flows, p = G.player, active = G.room.phase === 'fighting' || G.room.phase === 'intro';
  if (active && N.list.every(f => f.state === 'idle') && (N.cd -= dt) <= 0) {
    const f = N.list[N.next++ % N.list.length]; f.state = 'flow_w'; f.t = 0; N.cd = G.rng.range(F.idle[0], F.idle[1]); Sfx.play('windup');
  }
  for (const f of N.list) {
    f.t += dt;
    if (f.state === 'flow_w') { if (!active) { f.state = 'idle'; f.t = F.fade; } else if (f.t >= F.warn) { f.state = 'flow_a'; f.t = 0; Sfx.play('hazard'); } }
    if (f.state !== 'flow_a') continue;
    const shove = (o, k) => { const left = FLOOR.y0 + F.length - o.y; o.y += F.push * k * clamp(left / 90, 0, 1) * dt; };
    if (!p.dead && !p.dash && inFlow(f, p.x, p.y, 0)) shove(p, F.playerMult);
    for (const e of G.enemies) if (!e.dead && !e.airborne && !e.untargetable && !e.def.boss && !e.def.part && inFlow(f, e.x, e.y, 0)) shove(e, 1 - (e.def.cfg.kbResist || 0) * 0.6);
    if (f.t >= F.flow || !active) { f.state = 'idle'; f.t = 0; }
  }
}
function thornRect([side, a, b]) { const D = CONFIG.roots.thorns.depth; return { x: side === 'w' ? FLOOR.x0 : FLOOR.x1 - D, y: a, w: D, h: b - a }; }
function inThorns(x, y, r) {
  for (const t of G.arena.thorns) { const q = thornRect(t), cx = clamp(x, q.x, q.x + q.w), cy = clamp(y, q.y, q.y + q.h); if (dist2(x, y, cx, cy) < r * r) return t; }
  return null;
}
function updateThorns(dt) {
  const T = CONFIG.roots.thorns, p = G.player; if (G.room.phase !== 'fighting') return;   // a won room does not cut
  p.thornT = Math.max(0, (p.thornT || 0) - dt);
  if (!p.dead && !p.dash && !(p.thornT > 0)) {
    const t = inThorns(p.x, p.y, CONFIG.player.hurtRadius);
    if (t) { G.hurtSrc = T.src; if (hurtGround(T.damage, t[0] === 'w' ? FLOOR.x0 : FLOOR.x1, p.y)) p.thornT = T.again; }
  }
  for (const e of G.enemies) {
    if (e.thornT > 0) e.thornT -= dt;
    if (e.dead || e.untargetable || e.airborne || e.def.boss || e.def.part || e.thornT > 0 || Math.hypot(e.kvx, e.kvy) < T.thrown) continue;
    if (!inThorns(e.x, e.y, e.r + 2)) continue;
    e.thornT = T.again; envDamage(e, T.foeDamage, '#ff9aa6'); RunLog.ev(e.dead ? 'thornKill' : 'thornFoe');
  }
}
