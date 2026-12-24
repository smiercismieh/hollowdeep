// =====================================================================================
// §11g WRATHFUL LORDS III: ECHOES (0.97.32, night decision 003, build D.2)
// =====================================================================================
// At Wrathful Lords rank 3 every boss borrows one attack of another boss ("echo"). The echo REPLACES one of the host's
// own attack choices: it starts only when the host is idle and about to pick an attack, holds the host's pick until it is
// over (the host keeps walking), never in a phase transition, never right after you were hit, and never in the King's
// phase 3. It is built from shared systems (lobs, ground slams, a ring of orbs, root lines), drawn in the donor's colours,
// with a cue under the host (a floor ring in the donor colour) and the donor's name under the boss bar.
// Below rank 3 nothing here runs and nothing draws from G.rng (the plain game and Lords I-II are untouched).
const ECHO_DONOR = { warden: 'The Hollow Warden', kiln: 'The Kiln Colossus', thorn: 'The Thornmother', king: 'The Eclipsed King' };
const ECHO_RGB = { kiln: '255,150,70', warden: '255,106,122', thorn: '150,210,90', king: '255,214,110' };
const echoCfg = e => CONFIG.pact.lords.echo[e.type] || null;
function echoOn(e) { return pr('lords') >= 3 && e.def.boss && !!echoCfg(e); }
function updateEcho(e, dt) {
  const C = echoCfg(e), L = CONFIG.pact.lords.echo;
  if (e.echoPh !== e.phase) { e.echoPh = e.phase; e.echoT = Math.max(e.echoT || 0, L.afterPhase); }   // a new phase: a breath first
  const p = G.player;
  if (e.echo) { echoStep(e, C, dt); return; }
  if (!C.phases.includes(e.phase)) return;
  if (e.echoT > 0) { e.echoT -= dt; return; }
  if (e.state !== 'idle' || e.idleT > 0.12 || !p || p.dead || p.hurtT > 0) return;   // not right after you were hit (hurt i-frames)
  e.echo = { t: 0, n: 0, next: 0, cue: L.cue };
  e.idleT = L.cue + C.hold;   // the host's own pick waits until the echo is over
  RunLog.ev('echo:' + C.donor);
  Sfx.play('bossGrowl');
}
function echoSrc(e, C) { return `${ECHO_DONOR[e.type]}: echo of ${ECHO_DONOR[C.donor].replace('The ', 'the ')}'s ${C.what}`; }
function echoStep(e, C, dt) {
  const E = e.echo, p = G.player, L = CONFIG.pact.lords.echo;
  E.t += dt;
  if (e.state !== 'idle' || !p) { e.echo = null; e.echoT = L.every; return; }   // the host was interrupted (guard, phase): the echo is dropped
  if (E.t < E.cue) return;
  const src = echoSrc(e, C), keep = G.hurtSrc; G.hurtSrc = src;
  if (C.kind === 'rain') {   // the Kiln's rain: lobs at you, then around you
    const K = CONFIG.kiln.rain;
    E.next -= dt;
    if (E.next <= 0 && E.n < C.count) {
      E.next = K.interval; E.n++;
      let tx = p.x, ty = p.y;
      if (E.n > 1) { const a = G.rng.range(0, TAU), r = G.rng.range(40, K.spread); tx = p.x + Math.cos(a) * r; ty = p.y + Math.sin(a) * r; }
      tx = clamp(tx, FLOOR.x0 + L.wallPad, FLOOR.x1 - L.wallPad); ty = clamp(ty, FLOOR.y0 + L.wallPad, FLOOR.y1 - L.wallPad);
      G.hazards.push({ src, x: tx, y: ty, r: K.radius, t: 0, delay: K.flight + L.extraTell, dmg: K.damage, done: false, kind: 'lob', sx: e.x, sy: e.y - e.r * 0.6, arc: K.arc });
      Sfx.play('lob');
    }
    if (E.n >= C.count) { e.echo = null; e.echoT = L.every; }
  } else if (C.kind === 'slams') {   // the Warden's march of slams, from the host's edge towards you
    const S = CONFIG.boss.slams, dir = Math.atan2(p.y - e.y, p.x - e.x);
    for (let i = 0; i < S.count; i++) {
      const dd = e.r + 50 + i * S.spacing;
      const hx = clamp(e.x + Math.cos(dir) * dd, FLOOR.x0 + 30, FLOOR.x1 - 30), hy = clamp(e.y + Math.sin(dir) * dd, FLOOR.y0 + 30, FLOOR.y1 - 30);
      G.hazards.push({ src, x: hx, y: hy, r: S.radius, t: -i * S.interval, delay: S.delay + L.extraTell, dmg: S.damage, done: false, kind: 'slam' });
    }
    e.echo = null; e.echoT = L.every;
  } else if (C.kind === 'burst') {   // the Warden's ring of orbs (fly through a gap)
    const n = CONFIG.boss.burst.count, off = G.rng.range(0, TAU);
    for (let i = 0; i < n; i++) spawnBossProjectile(e, off + i * TAU / n);
    ringFx(e.x, e.y, e.r, e.r * 2.2, 0.3, '#ff6a7a', 6); shake(0.2); Sfx.play('burst');
    e.echo = null; e.echoT = L.every;
  } else if (C.kind === 'roots') {   // the Thornmother's root lines, from the host through the hall
    const T = CONFIG.thorn.roots, base = Math.atan2(p.y - e.y, p.x - e.x), n = C.count;
    for (let i = 0; i < n; i++) G.echoLines.push({ src, x: e.x, y: e.y, a: base + (i - (n - 1) / 2) * T.spread, len: T.length, w: T.width, t: 0, tell: T.windup + L.extraTell, active: T.active, dmg: T.damage, hit: false });
    Sfx.play('bossGrowl');
    e.echo = null; e.echoT = L.every;
  }
  G.hurtSrc = keep;
}
function inEchoLine(l, x, y, pad) {
  const dx = x - l.x, dy = y - l.y, along = dx * Math.cos(l.a) + dy * Math.sin(l.a), perp = Math.abs(-dx * Math.sin(l.a) + dy * Math.cos(l.a));
  return along > 0 && along < l.len + pad && perp < l.w / 2 + pad;
}
function updateEchoLines(dt) {
  if (!G.echoLines || !G.echoLines.length) return;
  const hr = CONFIG.player.hurtRadius;
  let w = 0;
  for (const l of G.echoLines) {
    l.t += dt;
    eachHero((p, i) => { const k = i ? 'hitB' : 'hit'; if (l.t >= l.tell && !l[k] && p && !p.dead && !p.dash && inEchoLine(l, p.x, p.y, hr * 0.6)) { G.hurtSrc = l.src; if (hurtGround(l.dmg, l.x, l.y)) l[k] = true; } });
    if (l.t < l.tell + l.active) G.echoLines[w++] = l;
  }
  G.echoLines.length = w;
}
// floor layer: the cue under the host, the root lines (telegraph strip, then thorns)
function drawEchoes() {
  const b = G.room && G.room.kind === 'boss' ? G.enemies.find(o => o.def.boss && o.echo) : null;
  if (b && echoCfg(b)) {
    const rgb = ECHO_RGB[echoCfg(b).donor], k = clamp(b.echo.t / CONFIG.pact.lords.echo.cue, 0, 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.ellipse(b.x, b.y + 4, b.r * (1.1 + 0.6 * k), b.r * (0.55 + 0.3 * k), 0, 0, TAU); ctx.lineWidth = 3 + 3 * k; ctx.strokeStyle = `rgba(${rgb},${0.35 + 0.5 * k})`; ctx.stroke();
    ctx.restore();
  }
  if (!G.echoLines || !G.echoLines.length) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0); ctx.clip();   // the lines stop at the walls (the HUD stays clear)
  for (const l of G.echoLines) {
    const ex = l.x + Math.cos(l.a) * l.len, ey = l.y + Math.sin(l.a) * l.len, live = l.t >= l.tell, k = clamp(l.t / l.tell, 0, 1);
    ctx.lineCap = 'round';
    ctx.strokeStyle = live ? 'rgba(120,80,40,0.95)' : `rgba(150,210,90,${0.18 + 0.3 * k})`; ctx.lineWidth = l.w * (live ? 1 : 0.4 + 0.6 * k);
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(ex, ey); ctx.stroke();
    if (!live) { ctx.strokeStyle = `rgba(190,240,120,${0.5 + 0.4 * k})`; ctx.lineWidth = 1.6; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]); }
    else {   // thorns along the line
      ctx.fillStyle = '#d8f27a';
      for (let d = 30; d < l.len; d += 46) { const x = l.x + Math.cos(l.a) * d, y = l.y + Math.sin(l.a) * d; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x, y - 16); ctx.lineTo(x + 5, y); ctx.closePath(); ctx.fill(); }
    }
  }
  ctx.restore();
}
// under the boss bar while an echo runs: whose attack it is
function drawEchoLabel(e, y) {
  if (!e.echo || !echoCfg(e)) return;
  const C = echoCfg(e);
  text(`Echo of ${ECHO_DONOR[C.donor]}`, 640, y, 11, `rgb(${ECHO_RGB[C.donor]})`, 'center', '800');
}
