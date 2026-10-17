// =====================================================================================
// §10b WEAPON VARIANTS (0.97.31, night decision 002, build F): one per weapon, rules not numbers
// =====================================================================================
// G.variant is null for the base weapons, and every hook below returns early then, so the plain game is untouched.
//   Blade · Bastion (0.97.53, replaced Riposte): hold RMB for a shield in front; a perfect guard bursts, staggers, reflects; the next swing crits.
//   Bow · Volley: no charge; arrows stay planted where they land (max 6); RMB calls them back through foes.
//   Staff · Glyphs: RMB sets a trap rune (max 3) that erupts when a foe steps in.
const VARIANTS = [
  { id: 'bastion', weapon: 'blade', name: 'Bastion', line: 'Hold RMB: shield. Raise it just in time: riposte.', long: 'Hold RMB to raise a shield in front: blows deal a quarter, shots stop; not from behind, not ground marks or blasts (red crossed circle). A blow in the first moment of raising is a perfect guard: a burst, the foe reels, shots fly back, the next swing crits.' },
  { id: 'volley', weapon: 'bow', name: 'Volley', line: 'No charge; RMB calls landed arrows back.', long: 'No charged shot: quick arrows stay where they land (up to 6); RMB calls them all back through foes.' },
  { id: 'glyphs', weapon: 'staff', name: 'Glyphs', line: 'RMB sets up to 3 trap runes.', long: 'RMB sets a trap rune (up to 3) that arms, then erupts when a foe steps in; it fades after a while.' },
];
const VARIANT_BY_ID = Object.fromEntries(VARIANTS.map(v => [v.id, v]));
const VARIANT_ALIAS = { riposte: 'bastion' };   // 0.97.53: a saved Riposte choice reads as Bastion
const variantOf = w => VARIANTS.find(v => v.weapon === w && !(CONFIG.variants.hidden || []).includes(v.id)) || null;   // 0.97.54: hidden variants do not exist for the hub, the Lab or the goals
const VC = () => CONFIG.variants;
function variantUnlocked(w) {   // a victory with that weapon (base or variant) at Pact >= unlockPact
  if (!VC().on || !Pact.data) return false;
  const v = variantOf(w); if (!v) return false;
  const b = Pact.data.best[w], bv = (Pact.data.bestV || {})[v.id];
  return Math.max(b ? b.lv : -1, bv ? bv.lv : -1) >= VC().unlockPact;
}
function chosenVariant(w) {   // what the hub has selected for this weapon (null = base)
  const id = Save.data && Save.data.variants ? Save.data.variants[w] : null;
  return id && VARIANT_BY_ID[id] && VARIANT_BY_ID[id].weapon === w && variantUnlocked(w) ? id : null;
}
function setVariant(w, id) {
  if (!Save.data) return;
  if (id && !variantUnlocked(w)) { Sfx.play('block'); return; }
  (Save.data.variants || (Save.data.variants = {}))[w] = id || null;
  Save.write(); Sfx.play('ui');
}

// RMB for a variant: true when handled (startSpecial then does nothing else)
function variantSpecial(p, inp) {
  if (G.variant === 'bastion') { raiseGuard(p); return true; }
  if (G.variant === 'volley') { startRecall(p); return true; }
  if (G.variant === 'glyphs') { castGlyph(p, inp); return true; }
  return false;
}

// --- Bastion (0.97.53, decision 010; replaced Riposte) ----------------------------------
// p.parry = the raised shield { t, used }. Held while RMB is down; a dash drops it; lowering starts the re-raise cooldown (specialCd).
function raiseGuard(p) {
  p.parry = { t: 0, used: false }; p.atk = null; p.comboT = 0;
  RunLog.ev('guard'); Sfx.play('swing');
}
function lowerGuard(p) { p.parry = null; p.specialCd = VC().bastion.reraise * G.stats.specCdMult; }
function updateVariantPlayer(p, dt, inp) {
  if (G.variant !== 'bastion') return;
  if (p.riposteT > 0) p.riposteT = Math.max(0, p.riposteT - dt);
  if (!p.parry) return;
  p.parry.t += dt;
  if (p.dash || p.dead || !(inp && inp.rmb)) lowerGuard(p);
}
const parryBusy = p => !!p.parry;   // no attack while the shield is up (the dash stays free and drops it)
let parriedNow = false;   // set by a perfect guard inside hurtPlayer, read once by the projectile that caused it (reflect)
let hurtByShot = false;   // 0.97.53: set by updateProjectiles around its hurtPlayer call (a blocked shot stops completely)
// called from hurtPlayer: true = the hit is fully handled (perfect guard, a blocked shot), a number < 1 = chip damage factor, 1 = not blocked
function variantGuard(p, sx, sy) {
  parriedNow = false;
  if (G.variant !== 'bastion' || !p.parry || G.noParry || !Number.isFinite(sx)) return 1;
  const B = VC().bastion, d = dist(p.x, p.y, sx, sy);
  if (d > 3 && Math.abs(angDiff(p.aim, Math.atan2(sy - p.y, sx - p.x))) > B.arcDeg * Math.PI / 360) return 1;   // from behind / the side: not blocked
  if (p.parry.t <= B.perfect && !p.parry.used) { perfectGuard(p, sx, sy); return true; }
  const a = Math.atan2(sy - p.y, sx - p.x);
  sparks(p.x + Math.cos(a) * 20, p.y + Math.sin(a) * 20, a, 0.7, 8, 360, '#dfe9ff', 0.2, 2);
  Sfx.play('block');
  if (hurtByShot) { RunLog.ev('blockShot'); return true; }
  RunLog.ev('block');
  return B.chip;
}
function perfectGuard(p, sx, sy) {
  const B = VC().bastion;
  p.parry.used = true; p.riposteT = B.strikeT; p.invulnT = Math.max(p.invulnT, B.okInvuln);
  augOnSpecial(p); boonOnSpecial(p);   // the Special slot answers a perfect guard, not a pressed button (once per raise)
  if (B.burst) { const cd = p.specialCd; spinBurst(p); p.specialCd = cd; }   // the base lunge's spin (35, r 90)
  if (B.stagger > 0) {   // the foe whose blow was guarded reels (never a boss)
    let best = null, bd = 1e9;
    for (const e of G.enemies) { if (e.dead || e.def.boss || e.def.part) continue; const dd = dist(e.x, e.y, sx, sy) - e.r; if (dd < bd) { bd = dd; best = e; } }
    if (best && bd < 40) { best.parryStun = B.stagger; best.vx = best.vy = 0; RunLog.ev('parryStun'); }
  }
  parriedNow = true;
  RunLog.ev('parryBy:' + (G.hurtSrc || '?'));
  const a = Math.atan2(sy - p.y, sx - p.x);
  ringFx(p.x, p.y, 8, 46, 0.22, '#ffe08a', 5);
  sparks(p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, a, 0.8, 16, 520, '#fff1a8', 0.28, 2.4);
  Sfx.play('block'); hitstop(0.08); shake(0.2);
  RunLog.ev('parry');
}
// 0.97.49: a parried shot flies back along its path as the player's Special hit
function reflectParried(pr) {
  if (!parriedNow) return; parriedNow = false;
  const R = VC().bastion; if (!(R.reflect > 0)) return;
  const sp = Math.hypot(pr.vx, pr.vy) || 1, ux = -pr.vx / sp, uy = -pr.vy / sp;
  G.arrows.push({ x: pr.x, y: pr.y, px: pr.x, py: pr.y, vx: ux * R.reflectSpeed, vy: uy * R.reflectSpeed, dmg: R.reflect, kind: 'special', life: 0.8, pierce: 0, full: false, kb: 150, hit: new Set(), age: 0, refl: true });
  RunLog.ev('reflect');
}
// 0.97.49 (decision 008): attacks that a guard can never meet, by foe type and state; a red crossed circle shows over the foe while Bastion is equipped
const NO_PARRY_STATES = { warden: { stomp_w: 1, leap_c: 1, leap_air: 1, slams_w: 1 }, kiln: { exhaust_w: 1, vent_w: 1, overheat_w: 1 }, thorn: { ring_w: 1 }, king: { spin_w: 1 } };
function noParryTell(e) {
  if (e.dead) return false;
  const m = NO_PARRY_STATES[e.type]; if (m) return !!m[e.state];
  return !!(e.def.cfg && e.def.cfg.slamRadius && e.state === 'windup');   // Brutes: the slam round the body
}
function drawNoParryMarks(alpha) {
  if (G.variant !== 'bastion') return;
  drawShield(alpha);
  ctx.save();
  for (const e of G.enemies) {
    if (!noParryTell(e)) continue;
    const x = ix(e, alpha), y = profileTopY(e, iy(e, alpha)) - 16, r = 9;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(40,6,14,0.75)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ff4060'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.6); ctx.lineTo(x + r * 0.6, y + r * 0.6); ctx.stroke();
  }
  ctx.restore();
}
// 0.97.53: the shield, drawn after the bodies: raised in front of the aim (bright in the perfect window), or small on the back when lowered
function drawShield(alpha) {
  const p = G.player; if (!p || p.dead) return;
  const x = ix(p, alpha), y = iy(p, alpha), up = !!p.parry, a = p.aim, B = VC().bastion;
  const fwd = up ? 18 : -10, s = up ? 1 : 0.62, cx = x + Math.cos(a) * fwd, cy = y - 20 + Math.sin(a) * fwd * 0.5;
  const perfect = up && p.parry.t <= B.perfect && !p.parry.used;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(Math.cos(a) < 0 ? -s : s, s);
  ctx.beginPath(); ctx.moveTo(-9, -15); ctx.lineTo(9, -15); ctx.lineTo(9, 2); ctx.quadraticCurveTo(9, 12, 0, 17); ctx.quadraticCurveTo(-9, 12, -9, 2); ctx.closePath();
  ctx.fillStyle = up ? '#8fa3c4' : '#6d7f9e'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = perfect ? '#fff1a8' : '#ffd36b'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, 12); ctx.moveTo(-6, -3); ctx.lineTo(6, -3); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,224,138,0.8)'; ctx.stroke();
  ctx.restore();
  if (perfect) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(cx, cy, 26, '255,236,160', 0.45); ctx.restore(); }
}
// a ground mark (ring, zone, pool, hazard, root line, fissure, lava) can never be parried
function hurtGround(dmg, x, y) { G.noParry = true; const r = hurtPlayer(dmg, x, y); G.noParry = false; return r; }

// --- Volley --------------------------------------------------------------------------------
function updateVolleyInput(p, inp, dt) {
  const V = VC().volley;
  p.bowCd = Math.max(0, (p.bowCd || 0) - dt);
  if (p.dash || p.spec || p.bowCd > 0) return;
  if (inp.lmb || G.clock - inp.attackAt <= CONFIG.blade.inputBuffer) {
    inp.attackAt = -1e9;
    spawnArrow(p, p.aim, V.damage * augAttackStart(p), 'attack', 0, false, V.knockback);
    G.arrows[G.arrows.length - 1].plant = true;
    p.bowCd = V.interval / atkSpeedNow();
    p.kvx -= Math.cos(p.aim) * 30; p.kvy -= Math.sin(p.aim) * 30;
    Sfx.play('bowShot');
  }
}
function plantArrow(a) {   // from updateArrows when a Volley arrow stops (hit, wall, end of flight)
  const F = CONFIG.arena.floor, V = VC().volley;
  const sp = Math.hypot(a.vx, a.vy) || 1;
  let x = a.x, y = a.y;
  for (let k = 0; k < 8 && pointInRects(x, y); k++) { x -= a.vx / sp * 6; y -= a.vy / sp * 6; }
  G.planted.push({ x: clamp(x, F.x0 + 6, F.x1 - 6), y: clamp(y, F.y0 + 6, F.y1 - 6), a: Math.atan2(a.vy, a.vx), t: 0, life: V.life });
  if (G.planted.length > V.maxPlanted) G.planted.shift();
}
function startRecall(p) {
  if (!G.planted.length) return;   // nothing to call back: no cooldown spent
  const V = VC().volley;
  augOnSpecial(p); boonOnSpecial(p);
  for (const q of G.planted) G.recalls.push({ x: q.x, y: q.y, px: q.x, py: q.y, t: -V.lift, hit: new Set() });
  G.planted.length = 0;
  p.specialCd = V.cooldown * G.stats.specCdMult;
  RunLog.ev('recall');
  Sfx.play('bowFan');
}
function updateVolley(dt) {
  if (!G.planted || (!G.planted.length && !G.recalls.length)) return;
  const V = VC().volley, p = G.player;
  let w = 0;
  for (const q of G.planted) { q.t += dt; if (q.t < q.life) G.planted[w++] = q; }
  G.planted.length = w;
  w = 0;
  for (const r of G.recalls) {
    r.px = r.x; r.py = r.y; r.t += dt;
    if (r.t < 0 || !p) { G.recalls[w++] = r; continue; }   // the telegraph line first
    const dx = p.x - r.x, dy = p.y - r.y, d = Math.hypot(dx, dy) || 1, step = V.recallSpeed * dt;
    const ux = dx / d, uy = dy / d;
    let done = d <= step + p.r;
    for (let s = 0; s < 2; s++) {
      r.x += ux * step / 2; r.y += uy * step / 2;
      for (const e of G.enemies) {
        if (e.dead || e.untargetable || e.airborne || r.hit.has(e.id)) continue;
        if (dist2(r.x, r.y, e.x, e.y) < (e.r + V.hitR) ** 2) { r.hit.add(e.id); hitEnemy(e, V.recallDamage, { kind: 'special', kx: ux, ky: uy, kb: V.knockback, shake: 0.04 }); }
      }
    }
    r.ux = ux; r.uy = uy;
    if (!done && r.t < 3) G.recalls[w++] = r;
  }
  G.recalls.length = w;
}
function drawVariantFx(alpha) {   // floor layer: planted arrows, recalls, the Riposte guard
  const p = G.player;
  if (p && !p.dead && (p.parry || p.riposteT > 0)) {   // the shield's cone while guarding; a gold glint on the blade while the strike is ready
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (p.parry) { const h = VC().bastion.arcDeg * Math.PI / 360; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, p.r + 26, p.aim - h, p.aim + h); ctx.closePath(); ctx.fillStyle = 'rgba(255,224,138,0.12)'; ctx.fill(); ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 26, p.aim - h, p.aim + h); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,224,138,0.8)'; ctx.stroke(); }   // 0.97.53: the shield's cone on the floor (facing counts now)
    else glow(p.x, p.y - 20, 26, '255,224,138', 0.35 + 0.2 * Math.sin(AT * 12));
    ctx.restore();
  }
  if (!G.planted || (!G.planted.length && !G.recalls.length)) return;
  const V = VC().volley;
  ctx.save(); ctx.lineCap = 'round';
  for (const q of G.planted) {   // stands upright in the floor: white shaft, cyan fletching, a soft floor ring (never red: not a foe's shot)
    const fade = clamp((q.life - q.t) / 1, 0.25, 1), lean = Math.cos(q.a) * 7;
    ctx.globalAlpha = fade;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, 9, 4, 0, 0, TAU); ctx.fillStyle = 'rgba(120,235,255,0.22)'; ctx.fill();
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - lean, q.y - 22); ctx.stroke();
    ctx.strokeStyle = '#f4feff'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = '#5ff3ff'; ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q.x - lean * 0.85, q.y - 18); ctx.lineTo(q.x - lean + s * 4, q.y - 25); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  for (const r of G.recalls) {
    if (r.t < 0 && p) {   // telegraph: a thin line to you
      ctx.strokeStyle = `rgba(160,245,255,${0.35 + 0.4 * (1 + r.t / V.lift)})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(r.x, r.y - 12); ctx.lineTo(p.x, p.y - 12); ctx.stroke();
      continue;
    }
    const x = ix(r, alpha), y = iy(r, alpha) - 12, ux = r.ux || 0, uy = r.uy || 0;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(140,240,255,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * 30, y - uy * 30); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * 20, y - uy * 20); ctx.stroke();
    ctx.strokeStyle = '#f4feff'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  ctx.restore();
}

// --- Glyphs --------------------------------------------------------------------------------
function castGlyph(p, inp) {
  const R = CONFIG.staff.rune, Gl = VC().glyphs, f = staffState(p), at = runeSpot(p, inp.aimX, inp.aimY), rs = runeStats(f.charge);
  augOnSpecial(p); boonOnSpecial(p);
  const mine = G.runes.filter(u => u.glyph);
  if (mine.length >= Gl.max) G.runes.splice(G.runes.indexOf(mine[0]), 1);   // the oldest makes room
  G.runes.push({ x: at.x, y: at.y, t: 0, delay: Gl.arm, life: Gl.life, glyph: true, charge: f.charge, r: rs.r, dmg: rs.dmg, full: rs.full, seed: fxRand(0, TAU) });
  f.charge = 0; f.n = 0; f.cd = Math.max(f.cd, CONFIG.staff.recovery * 0.5); f.castT = 0.28;
  p.specialCd = Gl.cooldown * G.stats.specCdMult;
  ringFx(at.x, at.y, rs.r * 0.3, rs.r, 0.25, rs.full ? '#f0e0ff' : '#b88cff', 3);
  RunLog.ev('glyph');
  Sfx.play('runeCast');
}
// from updateRunes: true = keep the glyph
function updateGlyph(u, dt) {
  u.t += dt;
  if (u.t >= u.life) { RunLog.ev('glyphFade'); return false; }
  if (u.t < u.delay) return true;
  const tr = u.r * VC().glyphs.trigger;
  for (const e of G.enemies) {
    if (e.dead || e.airborne || e.untargetable || e.def.part) continue;
    if (dist2(u.x, u.y, e.x, e.y) < (tr + e.r) ** 2) { runeBlast(u, CONFIG.staff.rune); RunLog.ev('glyphBlast'); return false; }
  }
  return true;
}
