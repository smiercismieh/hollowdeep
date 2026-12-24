// =====================================================================================
// §13c STEAM NOZZLES (0.97.94, HD-098): the Cinderworks' working environment. Rules only, drawing in 16x.
// Each room of CINDER_TEMPLATES (06) names 1-2 nozzles in its walls. While foes are in the room they blow in turn, never two at
// once: a warning along the whole lane (CONFIG.cinder.vents.warn), then a jet that hurts the player and the foes once per blow.
// Same idea as the court's sunshafts (16p), but the place never moves: a foe can be led into it on purpose.
// G.vents = { cd, next, list: [{ x, y, d, state, t, hit }] } | null (null outside those rooms). State names follow the foes'
// `_w` / `_a` pairs, so the bot's personas count a warning and its jet as one telegraph.
// =====================================================================================
const VENT_DIR = { e: [1, 0], w: [-1, 0], s: [0, 1] };
function inVentLane(v, x, y, pad) {
  const V = CONFIG.cinder.vents, [dx, dy] = VENT_DIR[v.d], rx = x - v.x, ry = y - v.y;
  const along = rx * dx + ry * dy, side = Math.abs(rx * dy - ry * dx);
  return along > V.off - pad && along < V.off + V.lane[v.d] + pad && side < V.width / 2 + pad;
}
function initVents() {
  G.vents = null;
  if (G.room.kind !== 'combat' || !G.arena.vents) return;
  const V = CONFIG.cinder.vents;
  G.vents = { cd: G.rng.range(V.firstDelay[0], V.firstDelay[1]), next: 0,
    list: G.arena.vents.map(([x, y, d]) => ({ x, y, d, state: 'idle', t: V.fade, hit: new Set() })) };
}
function updateVents(dt) {
  const V = CONFIG.cinder.vents, N = G.vents;
  const active = G.room.phase === 'fighting' || G.room.phase === 'intro';
  if (active && N.list.every(v => v.state === 'idle') && (N.cd -= dt) <= 0) {
    const v = N.list[N.next++ % N.list.length];
    v.state = 'blow_w'; v.t = 0;
    N.cd = G.rng.range(V.idle[0], V.idle[1]);
    Sfx.play('windup');
  }
  for (const v of N.list) {
    v.t += dt;
    if (v.state === 'blow_w') {
      if (!active) { v.state = 'idle'; v.t = V.fade; }   // the room is won: no jet after the last foe
      else if (v.t >= V.warn) { v.state = 'blow_a'; v.t = 0; v.hit.clear(); Sfx.play('hazard'); shake(0.12); }
    }
    if (v.state !== 'blow_a') continue;
    if (active) ventHits(v, V);
    if (v.t >= V.blow) { v.state = 'idle'; v.t = 0; }
  }
}
function ventHits(v, V) {
  const [dx, dy] = VENT_DIR[v.d];
  eachHero(p => {
    if (p.dead || v.hit.has(p) || !inVentLane(v, p.x, p.y, CONFIG.player.hurtRadius)) return;
    G.hurtSrc = V.src;
    if (hurtGround(V.damage, p.x - dx * 40, p.y - dy * 40)) v.hit.add(p);
  });
  for (const e of G.enemies) {
    if (e.dead || e.untargetable || e.airborne || v.hit.has(e) || !inVentLane(v, e.x, e.y, e.r * 0.5)) continue;
    v.hit.add(e); envDamage(e, V.foeDamage, '#e8ecf4');
    RunLog.ev(e.dead ? 'steamKill' : 'steamFoe');
  }
}
