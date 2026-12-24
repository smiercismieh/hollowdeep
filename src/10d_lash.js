// =====================================================================================
// §10d CHAIN LASH (experiment, HD-094, decision 029): the Binder's own LMB, a chain whip at mid range instead of the Staff's bolts.
//   Hold LMB: wind-up, lash, recovery, again. An arc in front, at most `targets` foes (the nearest); each hit builds Charge; the first light foe
//   (knockback resistance under kbMax) is dragged toward you. You move at half speed while lashing (slower than a Husk), and the drag brings the danger in: that is the price.
//   CONFIG.variants.summoner.lash.on = false gives the bolts back (0.97.94). State: p.staff.lash = { t, dir, hit, mult, side } | null; p.staff.n is 1
//   while it runs, so everything that asks "is the Staff firing?" (pose, Windrunner, calibration) keeps working. No G.rng draw of its own (only hitEnemy's crit roll).
// Tier I with it: Marking Lash (the demon goes for the foe you last lashed), Long Lash (reach up, damage down). The ids stay those of the bolts' talents.
// =====================================================================================
const lashOn = () => G.variant === 'summoner' && CONFIG.variants.summoner.lash.on;
const LC = () => SC().lash;   // talent copy (10c)
function updateLash(p, inp, dt) {
  const L = LC(), f = staffState(p), as = atkSpeedNow();
  f.flash = Math.max(0, f.flash - dt); f.castT = Math.max(0, f.castT - dt);
  if (p.dash || p.spec) { f.lash = null; f.n = 0; return; }   // a dash cuts it short
  if (!f.lash) {
    if (!(inp.lmb || G.clock - inp.attackAt <= CONFIG.blade.inputBuffer)) return;
    inp.attackAt = -1e9; f.lashSide = -(f.lashSide || 1);
    f.lash = { t: 0, dir: p.aim, hit: false, mult: augAttackStart(p), side: f.lashSide }; f.n = 1; Sfx.play('swing');
  }
  const l = f.lash; l.t += dt * as;
  if (!l.hit) { l.dir = p.aim; if (l.t >= L.windup) { l.hit = true; lashHit(p, l, L); } }   // it follows the cursor until the blow
  if (l.t >= L.windup + L.active + L.recovery) { f.lash = null; f.n = 0; }
}
function lashTargets(p, dir, L) {   // the nearest foes in the arc, the same reach and arc test as the Blade's swing (bladeHit)
  const half = L.arc * Math.PI / 360, out = [];
  for (const e of G.enemies) {
    if (e.dead || e.untargetable || e.airborne) continue;
    const d = dist(p.x, p.y, e.x, e.y); if (d > L.reach + e.r || !hasLoS(p.x, p.y, e.x, e.y)) continue;
    const a = Math.atan2(e.y - p.y, e.x - p.x);
    if (Math.abs(angDiff(dir, a)) > half + Math.atan2(e.r, Math.max(d, 1)) && d > p.r + e.r + 4) continue;
    out.push({ e, d, a });
  }
  return out.sort((q, r) => q.d - r.d).slice(0, L.targets);
}
function lashHit(p, l, L) {
  let pulled = false, any = false;
  for (const { e, d, a } of lashTargets(p, l.dir, L)) {
    const res = e.def.cfg.kbResist || 0, light = !pulled && !e.def.boss && !e.def.part && res < L.kbMax;
    const room = Math.max(0, d - p.r - e.r - 14), pull = light ? Math.min(L.drag, room) * 10 / (1 - res) : 0;   // a push decays at 10/s: v / 10 = the way
    const dealt = hitEnemy(e, L.dmg * l.mult, { kind: 'attack', kx: -Math.cos(a), ky: -Math.sin(a), kb: pull, shake: 0.05 });
    if (!(dealt > 0)) continue;   // a shield gives no Charge
    any = true; if (light) pulled = true;
    lashCharge(p, L.charge); dots(e.x, e.y, 5, 150, '#cfa8ff', 0.3, 2.4); RunLog.ev(d < 102 ? 'lash:near' : d < 115 ? 'lash:mid' : 'lash:far');   // bands of decision 029: inside a Brute's slam, inside a Husk's bite, outside both
    if (tal('markingBolts')) TAL_FX.mark = e;
  }
  if (any) { hitstop(CONFIG.feel.hitstopLight); Sfx.play('hazard'); }
  p.staff.flash = 0.09;
}
function lashCharge(p, n) {   // as boltImpact (10)
  const W = CONFIG.staff, f = staffState(p), was = f.charge; f.charge = Math.min(W.chargeMax, f.charge + n);
  if (was < W.chargeMax && f.charge >= W.chargeMax) { f.fullT = 0.5; Sfx.play('bowReady'); ringFx(p.x, p.y, 8, 30, 0.22, '#d9b8ff', 3); }
}
// --- drawing: a chain from the staff's head, swept over the arc; pure in p.staff.lash -------------------------------------------
function drawLash(alpha) {
  const p = G.player, l = p && !p.dead && p.staff && p.staff.lash; if (!l || !lashOn()) return;
  const L = LC(), half = L.arc * Math.PI / 360, x = ix(p, alpha), y = iy(p, alpha), m = playerMuzzle(), ox = x + (m ? m.x : 0), oy = y + (m ? m.y : -10);
  const w = clamp(l.t / L.windup, 0, 1), sw = clamp((l.t - L.windup) / L.active, 0, 1), rec = clamp((l.t - L.windup - L.active) / L.recovery, 0, 1);
  const reach = l.hit ? L.reach * (1 - 0.75 * rec * rec) : L.reach * (0.25 + 0.2 * w), back = l.dir - l.side * (half + 0.5 * (1 - w));
  const at = l.hit ? l.dir + l.side * half * (2 * sw - 1) : back, tx = x + Math.cos(at) * reach, ty = y + Math.sin(at) * reach - 6 * (1 - sw);
  const lag = l.side * (l.hit ? -0.55 * (1 - rec * 0.6) : 0.9), mx = (ox + tx) / 2 + Math.sin(at) * reach * lag * 0.45, my = (oy + ty) / 2 - Math.cos(at) * reach * lag * 0.45;
  const q = t => [(1 - t) * (1 - t) * ox + 2 * t * (1 - t) * mx + t * t * tx, (1 - t) * (1 - t) * oy + 2 * t * (1 - t) * my + t * t * ty];
  ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = l.hit ? 1 - rec * 0.85 : 0.6 + 0.4 * w;
  if (l.hit && rec < 0.6) {   // the swept arc, thin: it must not cover a telegraph
    const a0 = l.dir - l.side * half; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (1 - rec / 0.6);
    ctx.strokeStyle = 'rgba(190,140,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, L.reach, Math.min(a0, at), Math.max(a0, at)); ctx.stroke(); ctx.restore();
  }
  const n = Math.max(5, Math.round(Math.hypot(tx - ox, ty - oy) / 8));
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
  for (let i = 0; i < n; i++) {   // links: flat and edge-on in turn
    const [ax, ay] = q((i + 0.1) / n), [bx, by] = q((i + 0.9) / n);
    ctx.strokeStyle = i % 2 ? '#8b7fb0' : '#d9d2ee'; ctx.lineWidth = i % 2 ? 1.8 : 3.2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  const ha = Math.atan2(ty - my, tx - mx); ctx.translate(tx, ty); ctx.rotate(ha);   // the hook that drags
  ctx.fillStyle = '#e9dcff'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(8, -1); ctx.quadraticCurveTo(13, 6, 5, 9); ctx.quadraticCurveTo(8, 4, 3, 3); ctx.lineTo(-3, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (l.hit && rec < 0.3) glow(4, 2, 14, STAFF_RGB, 0.5);
  ctx.restore();
}
if (CONFIG.variants.summoner.lash.on) {   // texts that name the attack
  TALENT_TEXT.markingBolts = ['Marking Lash', 'The demon goes for your mark', ['It attacks the foe you last lashed', 'Lash damage **20 → 18**']];
  TALENT_TEXT.spikeBolts = ['Long Lash', 'A longer chain', ['Reach **130 → 160**', 'Lash damage **20 → 17**']];
  Object.assign(VARIANTS.find(v => v.id === 'summoner'), { atkNote: 'A chain whip; hits build Charge and drag a light foe in.', line: 'LMB: a chain that drags foes in. RMB: call a demon.',
    long: 'Hold LMB to lash a chain in front at mid range: up to two foes, each hit builds Charge, and the first light foe is dragged toward you. You move at half speed while lashing. RMB spends all Charge to call a demon that fights beside you for a while: more Charge, a longer and harder-hitting demon. Its blows are your Special (Special boons apply). Nearby foes go for it; each blow it takes shortens its time.' });
}
