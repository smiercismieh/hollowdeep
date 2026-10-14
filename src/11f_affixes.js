// =====================================================================================
// §11f ANOINTED (0.97.23, Pact modifier 'anointed') — affixes on elites and chosen foes.
// Every affix is a readable threat with its own colour: a ring at the feet, a glyph over the
// health bar (16t). Numbers: CONFIG.pact.affix; who gets them: CONFIG.pact.anointed.
// Only runs with Anointed rank >= 1 ever call G.rng here (rank 0 = the plain game).
// =====================================================================================
const AFFIXES = {
  volatile: { name: 'Volatile', rgb: '255,106,61', desc: 'When it dies, a ring opens under it and blasts a moment later.' },
  swift: { name: 'Swift', rgb: '125,255,176', desc: 'Faster on its feet and quicker to recover after an attack. Wind-ups stay the same.' },
  warded: { name: 'Warded', rgb: '143,216,255', desc: 'A shield takes damage first and returns after a few seconds untouched. A heavy hit breaks it.' },
  mortar: { name: 'Mortar', rgb: '255,122,217', desc: 'Lobs a shot at the spot where you stand every few seconds. Its glyph flares before each shot.' },
};
const AFFIX_IDS = Object.keys(AFFIXES);
function affixOptions(type) {
  const c = CONFIG.enemies[type] || (ENEMY_DEFS[type] && ENEMY_DEFS[type].cfg) || {};
  return AFFIX_IDS.filter(id => !(id === 'mortar' && c.ranged) && !(id === 'swift' && !(c.speed > 0)));   // a shooter gets no mortar; a rooted foe no Swift
}
function rollAffixes(type, n) {
  const opts = affixOptions(type), out = [];
  while (out.length < n && opts.length) out.push(opts.splice(Math.floor(G.rng.next() * opts.length), 1)[0]);
  return out;
}
// The affixes of one wave: elites always (by rank), plus foes of the chamber's last wave. null = none.
function affixPlan(list, lastWave) {
  const r = pr('anointed'); if (!r) return null;
  const A = CONFIG.pact.anointed, plan = list.map(() => null);
  list.forEach((t, i) => { if (t === 'elite') plan[i] = rollAffixes(t, A.elite[r - 1]); });
  if (lastWave) {
    const cand = []; list.forEach((t, i) => { if (t !== 'elite' && t !== 'swarmer') cand.push(i); });
    for (let k = 0; k < A.extra[r - 1] && cand.length; k++) { const i = cand.splice(Math.floor(G.rng.next() * cand.length), 1)[0]; plan[i] = rollAffixes(list[i], 1); }
  }
  return plan;
}
function championAffixes() { const r = pr('anointed'); return r ? rollAffixes('champion', CONFIG.pact.anointed.champion[r - 1]) : null; }
function applyAffixes(e, ids) {
  if (!ids || !ids.length) return;
  const X = CONFIG.pact.affix;
  e.affixes = ids.slice();
  if (ids.includes('swift')) e.swiftMult = X.swift.move;
  if (ids.includes('warded')) { e.wardMax = Math.round(e.maxHp * X.warded.frac); e.ward = e.wardMax; e.wardT = 0; e.wardHit = 0; }
  if (ids.includes('mortar')) { e.mortarT = G.rng.range(X.mortar.first[0], X.mortar.first[1]); e.mortarCharge = 0; }
}
function affixUpdate(e, dt) {
  const X = CONFIG.pact.affix;
  if (e.wardMax) {
    e.wardT += dt; e.wardHit = Math.max(0, e.wardHit - dt);
    if (e.wardT >= X.warded.regenDelay && e.ward < e.wardMax) e.ward = Math.min(e.wardMax, e.ward + e.wardMax * dt / X.warded.regenTime);
  }
  if (e.mortarT !== undefined) {
    const M = X.mortar;
    if (e.state === 'stagger') { if (e.mortarCharge > 0) { e.mortarCharge = 0; e.mortarT = 1.2; } return; }   // a stagger snuffs the shot
    if (e.mortarCharge > 0) { e.mortarCharge -= dt; if (e.mortarCharge <= 0) fireMortar(e); }
    else {
      e.mortarT -= dt;
      if (e.mortarT <= 0) {
        if (reserveShotSlot(M.charge)) { e.mortarCharge = M.charge; Sfx.play('windup'); }
        else e.mortarT = G.rng.range(0.15, 0.35);
      }
    }
  }
}
function fireMortar(e) {
  const p = G.player, M = CONFIG.pact.affix.mortar; if (!p || p.dead) { e.mortarT = M.interval; return; }
  const top = sideArtOn(e) ? Math.max(0, e.y - profileTopY(e, e.y)) : e.r;
  G.hazards.push({ src: foeName(e) + ': mortar', x: clamp(p.x, FLOOR.x0 + 10, FLOOR.x1 - 10), y: clamp(p.y, FLOOR.y0 + 10, FLOOR.y1 - 10), r: M.radius, t: 0, delay: M.flight,
    dmg: M.damage, done: false, kind: 'lob', look: 'mortar', sx: e.x, sy: e.y, h0: top, arc: M.arc });
  Sfx.play('lob'); RunLog.ev('affix:mortar');
  e.mortarT = M.interval + G.rng.range(-0.4, 0.4);
}
// hitEnemy: the ward takes damage first; a heavy hit (Blade finisher / special, full Bow charge, full rune) breaks it
function wardAbsorb(e, dmg, o, isBurn) {
  if (!(e.ward > 0)) return dmg;
  e.wardT = 0;
  if (o.heavy && !isBurn) {
    e.ward = 0; e.wardHit = 0.3; RunLog.ev('affix:wardBroken');
    ringFx(e.x, e.y, e.r, e.r * 2.6, 0.35, '#8fd8ff', 6); sparks(e.x, e.y, -Math.PI / 2, Math.PI, 14, 380, '#cdf0ff', 0.35, 2.5);
    return dmg;
  }
  const a = Math.min(e.ward, dmg); e.ward -= a; e.wardHit = 0.15; e.wardAbs = a;
  return dmg - a;
}
// killEnemy: Volatile leaves its blast; the log counts affixed kills
function affixOnDeath(e) {
  for (const id of e.affixes) RunLog.ev('kill:' + id);
  if (e.affixes.includes('volatile')) {
    const V = CONFIG.pact.affix.volatile;
    G.hazards.push({ src: foeName(e) + ': volatile blast', x: e.x, y: e.y, r: V.radius, t: 0, delay: V.delay, dmg: V.damage, done: false, kind: 'blast' });
    Sfx.play('hazard');
  }
}
