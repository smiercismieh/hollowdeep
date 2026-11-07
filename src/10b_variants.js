// =====================================================================================
// §10b WEAPON VARIANTS (0.97.31, night decision 002, build F): one per weapon, rules not numbers
// =====================================================================================
// G.variant is null for the base weapons, and every hook below returns early then, so the plain game is untouched.
//   Blade · Bastion (0.97.53, replaced Riposte): hold RMB for a shield in front; a perfect guard bursts, staggers, reflects; the next swing crits.
//   Bow · Volley: no charge; arrows stay planted where they land (max 6); RMB calls them back through foes.
//   Staff · Glyphs: RMB sets a trap rune (max 3) that erupts when a foe steps in.
const VARIANTS = [   // slot 2 / 3 (decision 014): a class has a base (slot 1, G.variant null) and up to two variants
  { id: 'bastion', weapon: 'blade', slot: 2, def: 'shield', name: CONFIG.variants.names.bastion, line: 'Hold RMB: shield. Raise it just in time: riposte.', long: 'Hold RMB to raise a shield in front: blows deal a quarter, shots stop; not from behind, not ground marks or blasts (red crossed circle). A blow in the first moment of raising is a perfect guard: a burst, the foe reels, shots fly back, the next swing crits.' },
  { id: 'maul', weapon: 'blade', slot: 3, def: 'heavy', name: CONFIG.variants.names.maul, atkNote: 'Tap: jab. Hold: slam that staggers.', line: 'Tap: jab. Hold: slam that staggers. RMB: quake.', long: 'Tap LMB for a quick jab. Hold LMB to wind a slam (you take half damage while winding); at full wind it lands by itself: a heavy blow in front that makes Brutes and other foes reel (then they shrug off staggers for a while). RMB: three ground bursts in a line.' },
  { id: 'summoner', weapon: 'staff', slot: 3, def: 'ally', name: CONFIG.variants.names.summoner, line: 'RMB: spend Charge to call a demon; its blows are your Special.', long: 'Bolts as the Staff, building Charge. RMB spends all Charge to call a demon that fights beside you for a while: more Charge, a longer and harder-hitting demon. Its blows are your Special (Special boons apply). Nearby foes go for it; each blow it takes shortens its time.' },
  { id: 'rain', weapon: 'bow', slot: 3, def: 'area', name: CONFIG.variants.names.rain, line: 'RMB: arrows rain on a spot after a moment.', long: 'Shoots as the Bow (tap, or hold for a piercing shot). RMB marks a spot near the cursor: after a short delay arrows rain there for a moment, hurting every foe inside the ring.' },
  { id: 'volley', weapon: 'bow', slot: 2, def: 'range', name: CONFIG.variants.names.volley, atkNote: 'Quick shots stay where they land.', line: 'No charge; RMB calls landed arrows back.', long: 'No charged shot: quick arrows stay where they land (up to 6); RMB calls them all back through foes.' },
  { id: 'rogue', weapon: 'blade', slot: 2, def: 'decoy', name: CONFIG.variants.names.rogue, atkNote: 'Alternating dagger slashes.', line: 'Two daggers. RMB: vanish; striking out of it opens a crit window.', long: 'Two fast daggers, no swing armour; hits from behind a foe deal x1.5. RMB: vanish into smoke. Nearby foes go for the decoy you leave; shots, blasts and ground marks still hit you. Your first swing out of the shadow is a crit and counts as your Special (Special boons apply to it); it opens a 1.5 s window in which every slash crits.' },
  { id: 'glyphs', weapon: 'staff', slot: 2, def: 'traps', name: CONFIG.variants.names.glyphs, line: 'RMB sets up to 3 trap runes.', long: 'RMB sets a trap rune (up to 3) that arms, then erupts when a foe steps in; it fades after a while.' },
];
const VARIANT_BY_ID = Object.fromEntries(VARIANTS.map(v => [v.id, v]));
const VARIANT_ALIAS = { riposte: 'bastion' };   // 0.97.53: a saved Riposte choice reads as Bastion
const VC = () => CONFIG.variants;
const VO = () => talCfg('volley');   // 0.97.74: Volley / Glyphs numbers through the talent copy (10c)
const GLC = () => talCfg('glyphs');
const attackNote = (H, V) => (V && V.atkNote) || H.atkNote;   // 0.97.71 (decision 016, B1): a variant's own Attack note (Volley, Shade, Maul)
const DASH_NOTE = 'Untouchable, passes through foes.';   // 0.97.71 (decision 016, B3): decision 013's keyword, not "invulnerable"
// --- classes (0.97.64, decision 014): stable ids melee / ranged / magic over today's weapons -----------------------------
const CLASS_IDS = () => CONFIG.classes.order;
const classWeapon = c => CONFIG.classes.weapon[c];
const weaponClass = w => CLASS_IDS().find(c => CONFIG.classes.weapon[c] === w) || 'melee';
const className = c => CONFIG.classes.names[c] || c;
// ?unlock=all (decision 014, point 7): every variant can be picked without the Pact win or the Embers, for Maciej's test runs.
// Nothing is bought or written; the run log tags such runs (`trial: 1`). Without the flag in the URL nothing changes.
const TRIAL_ON = typeof URLP !== 'undefined' && URLP.get('unlock') === 'all' && !WIKI_MODE;
const variantHidden = id => (CONFIG.variants.hidden || []).includes(id);
const variantsOf = w => VARIANTS.filter(v => v.weapon === w && !variantHidden(v.id)).sort((a, b) => a.slot - b.slot);   // 0.97.54: hidden variants do not exist for the hub, the Lab or the goals
const variantOf = w => variantsOf(w)[0] || null;   // the first visible variant (slot 2), kept for older callers
const variantInSlot = (w, slot) => variantsOf(w).find(v => v.slot === slot) || null;
function classBest(w) {   // the class's best victory level over its base and every variant (hidden ones too), -1 = none
  if (!Pact.data) return -1;
  let b = Pact.data.best[w] ? Pact.data.best[w].lv : -1;
  for (const v of VARIANTS) if (v.weapon === w && Pact.data.bestV && Pact.data.bestV[v.id]) b = Math.max(b, Pact.data.bestV[v.id].lv);
  return b;
}
const variantGate = id => { const v = VARIANT_BY_ID[id]; return Object.assign({}, VC().unlock[v.slot] || VC().unlock[2], (VC().free || []).includes(id) ? { price: 0 } : null); };
const variantEligible = id => !!VARIANT_BY_ID[id] && classBest(VARIANT_BY_ID[id].weapon) >= variantGate(id).pact;   // the Pact part of the gate
const variantBought = id => !!(Save.data && Save.data.vbought && Save.data.vbought[id]);
function variantOpen(id) {   // can be picked in the hub
  if (!VC().on || !VARIANT_BY_ID[id] || variantHidden(id)) return false;
  if (TRIAL_ON) return true;
  return variantEligible(id) && (variantGate(id).price === 0 || variantBought(id));
}
function variantUnlocked(w) { return variantsOf(w).some(v => variantOpen(v.id)); }   // any variant of the weapon is open (older callers)
function buyVariant(id) {   // spend Embers once to open an eligible variant
  const D = Save.data, g = VARIANT_BY_ID[id] && variantGate(id);
  if (!D || !g || variantOpen(id) || TRIAL_ON || !variantEligible(id) || D.embers < g.price) { Sfx.play('block'); return false; }
  D.embers -= g.price; (D.vbought || (D.vbought = {}))[id] = true;
  Save.write(); Sfx.play('buy');
  return true;
}
function variantLockText(id) {   // one line for a locked card (Ola)
  const v = VARIANT_BY_ID[id], g = variantGate(id), c = className(weaponClass(v.weapon));
  if (!variantEligible(id)) return g.price ? `Win at Pact ${g.pact} as ${c}, then ${g.price} Embers` : `Win at Pact ${g.pact} as ${c}`;
  return `Unlock for ${g.price} Embers`;
}
function chosenVariant(w) {   // what the hub has selected for this weapon (null = base)
  const id = Save.data && Save.data.variants ? Save.data.variants[w] : null;
  return id && VARIANT_BY_ID[id] && VARIANT_BY_ID[id].weapon === w && variantOpen(id) ? id : null;
}
function setVariant(w, id) {
  if (!Save.data) return;
  if (id && !variantOpen(id)) { Sfx.play('block'); return; }
  (Save.data.variants || (Save.data.variants = {}))[w] = id || null;
  Save.write(); Sfx.play('ui');
}
// per-variant progress (decision 014: data for the later talent tree, HD-045): key = variant id, or the weapon id for the base
const progKey = (w, v) => v || w;
function variantProg(w, v) { const P = Save.data && Save.data.vprog; return (P && P[progKey(w, v)]) || { runs: 0, wins: 0 }; }
function recordVariantProg(victory) {   // normal runs only (not Lab / Weekly / bot / god), called from bankRun
  if (!Save.data || G.bot || G.god || G.lab || G.week) return;
  const P = Save.data.vprog || (Save.data.vprog = {}), k = progKey(G.weapon, G.variant), r = P[k] || (P[k] = { runs: 0, wins: 0 });
  r.runs++; if (victory) r.wins++;
}

// RMB for a variant: true when handled (startSpecial then does nothing else)
function variantSpecial(p, inp) {
  if (G.variant === 'bastion') { raiseGuard(p); return true; }
  if (G.variant === 'rogue') { startVanish(p); return true; }   // 0.97.65
  if (G.variant === 'maul') { startQuake(p); return true; }   // 0.97.66
  if (G.variant === 'summoner') { summonDemon(p, inp); return true; }   // 0.97.67
  if (G.variant === 'rain') { castRain(p, inp); return true; }   // 0.97.68
  if (G.variant === 'volley') { startRecall(p, inp); return true; }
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
  if (G.variant === 'rogue') { updateRogue(p, dt); return; }   // 0.97.65
  if (G.variant === 'maul') { updateMaul(p, dt); return; }   // 0.97.66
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
  if (G.variant === 'rogue') { drawRogueMarks(alpha); return; }   // 0.97.65: "?" / "!" / the backstab notch
  if (G.variant === 'summoner') { drawDemonMarks(alpha); return; }   // 0.97.77: foes that go for the demon
  if (G.variant === 'maul') { drawMaulMarks(alpha); return; }   // 0.97.66: stagger immunity rings (the slam area moved to the floor layer in 0.97.88: drawMaulArea)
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
  const V = VO();
  p.bowCd = Math.max(0, (p.bowCd || 0) - dt);
  if (p.dash || p.spec || p.bowCd > 0) return;
  if (inp.lmb || G.clock - inp.attackAt <= CONFIG.blade.inputBuffer) {
    inp.attackAt = -1e9;
    spawnArrow(p, p.aim, V.damage * augAttackStart(p), 'attack', V.pierce || 0, false, V.knockback);
    const na = G.arrows[G.arrows.length - 1]; na.plant = true; if (V.flight) na.life = V.flight;   // 0.97.74: Close Quarters / Through-Shot (10c)
    p.bowCd = V.interval / atkSpeedNow();
    p.kvx -= Math.cos(p.aim) * 30; p.kvy -= Math.sin(p.aim) * 30;
    Sfx.play('bowShot');
  }
}
function plantArrow(a) {   // from updateArrows when a Volley arrow stops (hit, wall, end of flight)
  const F = CONFIG.arena.floor, V = VO();
  const sp = Math.hypot(a.vx, a.vy) || 1;
  let x = a.x, y = a.y;
  for (let k = 0; k < 8 && pointInRects(x, y); k++) { x -= a.vx / sp * 6; y -= a.vy / sp * 6; }
  G.planted.push({ x: clamp(x, F.x0 + 6, F.x1 - 6), y: clamp(y, F.y0 + 6, F.y1 - 6), a: Math.atan2(a.vy, a.vx), t: 0, life: V.life });
  if (G.planted.length > V.maxPlanted) G.planted.shift();
}
function startRecall(p, inp) {
  if (!G.planted.length) return;   // nothing to call back: no cooldown spent
  const V = VO();
  augOnSpecial(p); boonOnSpecial(p);
  const foc = V.focal && inp ? { x: inp.aimX, y: inp.aimY } : null;   // 0.97.74: Focal Recall flies to the cursor spot
  for (const q of G.planted) G.recalls.push({ x: q.x, y: q.y, px: q.x, py: q.y, t: -V.lift, hit: new Set(), tx: foc ? foc.x : undefined, ty: foc ? foc.y : undefined });
  G.planted.length = 0;
  p.specialCd = V.cooldown * G.stats.specCdMult;
  RunLog.ev('recall');
  Sfx.play('bowFan');
}
function updateVolley(dt) {
  if (!G.planted || (!G.planted.length && !G.recalls.length)) return;
  if (G.tal) talVolleyTick();   // 0.97.74: Tripwire, Shaft breaks (10c)
  const V = VO(), p = G.player;
  let w = 0;
  for (const q of G.planted) { q.t += dt; if (q.t < q.life) G.planted[w++] = q; }
  G.planted.length = w;
  w = 0;
  for (const r of G.recalls) {
    r.px = r.x; r.py = r.y; r.t += dt;
    if (r.t < 0 || !p) { G.recalls[w++] = r; continue; }   // the telegraph line first
    const gx = r.tx !== undefined ? r.tx : p.x, gy = r.ty !== undefined ? r.ty : p.y;   // 0.97.74: Focal Recall
    const dx = gx - r.x, dy = gy - r.y, d = Math.hypot(dx, dy) || 1, step = V.recallSpeed * dt;
    const ux = dx / d, uy = dy / d;
    let done = d <= step + (r.tx !== undefined ? 8 : p.r);
    for (let s = 0; s < 2; s++) {
      r.x += ux * step / 2; r.y += uy * step / 2;
      for (const e of G.enemies) {
        if (e.dead || e.untargetable || e.airborne || r.hit.has(e.id)) continue;
        if (dist2(r.x, r.y, e.x, e.y) < (e.r + V.hitR) ** 2) { r.hit.add(e.id); hitEnemy(e, V.recallDamage, { kind: 'special', kx: ux, ky: uy, kb: V.knockback, shake: 0.04 }); if (V.barbed) { done = true; break; } }   // 0.97.74: Barbed Return stops in its first foe
      }
    }
    r.ux = ux; r.uy = uy;
    if (!done && r.t < 3) G.recalls[w++] = r;
  }
  G.recalls.length = w;
}
function drawVariantFx(alpha) {   // floor layer: planted arrows, recalls, the Riposte guard
  const p = G.player;
  if (G.decoy) drawDecoy();   // 0.97.65: the rogue's decoy
  if (G.rains && G.rains.length) drawRains();   // 0.97.68: the rain of arrows
  if (G.variant === 'maul') drawQuakeFx();   // 0.97.79 (HD-057): the Quake's preview and fault line
  if (p && !p.dead && (p.parry || p.riposteT > 0)) {   // the shield's cone while guarding; a gold glint on the blade while the strike is ready
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (p.parry) { const h = VC().bastion.arcDeg * Math.PI / 360; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, p.r + 26, p.aim - h, p.aim + h); ctx.closePath(); ctx.fillStyle = 'rgba(255,224,138,0.12)'; ctx.fill(); ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 26, p.aim - h, p.aim + h); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,224,138,0.8)'; ctx.stroke(); }   // 0.97.53: the shield's cone on the floor (facing counts now)
    else glow(p.x, p.y - 20, 26, '255,224,138', 0.35 + 0.2 * Math.sin(AT * 12));
    ctx.restore();
  }
  if (!G.planted || (!G.planted.length && !G.recalls.length)) return;
  const V = VO();
  if (tal('tripwire')) talDrawTripwires();   // 0.97.74 (10c)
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
    if (r.t < 0 && p) {   // telegraph: a thin line to you (or to the Focal Recall spot)
      const lx = r.tx !== undefined ? r.tx : p.x, ly = r.ty !== undefined ? r.ty : p.y;
      ctx.strokeStyle = `rgba(160,245,255,${0.35 + 0.4 * (1 + r.t / V.lift)})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(r.x, r.y - 12); ctx.lineTo(lx, ly - 12); ctx.stroke();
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
  const R = CONFIG.staff.rune, Gl = GLC(), f = staffState(p), at = runeSpot(p, inp.aimX, inp.aimY), rs = runeStats(f.charge);
  augOnSpecial(p); boonOnSpecial(p);
  const mine = G.runes.filter(u => u.glyph);
  if (mine.length >= Gl.max) G.runes.splice(G.runes.indexOf(mine[0]), 1);   // the oldest makes room
  G.runes.push({ x: at.x, y: at.y, t: 0, delay: Gl.arm, life: Gl.life, glyph: true, charge: f.charge, r: rs.r * (Gl.radius || 1), dmg: rs.dmg, full: rs.full, seed: fxRand(0, TAU) });   // 0.97.74: Mine Field radius
  if (tal('fleetGlyphs')) talBoost(p, talN('fleetGlyphs').move, talN('fleetGlyphs').dur);
  f.charge = 0; f.n = 0; f.cd = Math.max(f.cd, CONFIG.staff.recovery * 0.5); f.castT = 0.28;
  p.specialCd = Gl.cooldown * G.stats.specCdMult;
  ringFx(at.x, at.y, rs.r * 0.3, rs.r, 0.25, rs.full ? '#f0e0ff' : '#b88cff', 3);
  RunLog.ev('glyph');
  Sfx.play('runeCast');
}
// from updateRunes: true = keep the glyph
function updateGlyph(u, dt) {
  u.t += dt;
  if (u.broken) { RunLog.ev('glyphWard'); return false; }   // 0.97.74: Warding Glyphs (broken by a shot, no eruption)
  if (u.t >= u.life) { RunLog.ev('glyphFade'); return false; }
  if (u.t < u.delay) return true;
  if (u.fuse !== undefined) { u.fuse -= dt; if (u.fuse <= 0) { runeBlast(u, CONFIG.staff.rune); RunLog.ev('glyphChain'); return false; } return true; }   // 0.97.74: Chain Glyphs
  const tr = u.r * GLC().trigger;
  for (const e of G.enemies) {
    if (e.dead || e.airborne || e.untargetable || e.def.part) continue;
    if (dist2(u.x, u.y, e.x, e.y) < (tr + e.r) ** 2) { runeBlast(u, CONFIG.staff.rune); RunLog.ev('glyphBlast'); if (tal('chainGlyphs')) talChainGlyphs(u); return false; }
  }
  return true;
}

// --- Shade, the rogue (0.97.65, decision 014, HD-020) -------------------------------------------------------------------
// Two daggers (CONFIG.variants.rogue.combo, no swing armour). Backstab: x1.5 on a foe facing away. Vanish (RMB): a decoy stays where you stood;
// every non-boss foe within `radius` acts on it for `dur` s (it walks to it, attacks it, shoots at it): while such a foe thinks, G.player is a
// proxy whose position is the decoy's (decoySwap in updateEnemy). A boss never walks to the decoy, but a wind-up (state *_w / *_c) it starts while
// the decoy stands aims at it for that whole wind-up. You are a shadow (move x1.15), not invulnerable: shots, ground marks, blasts and pools test
// the real you; an attack that lands on the decoy reaches you only when you stand as close to its source and, for a blow, in its cone (decoyHurt).
// Taking damage ends the shadow and every foe finds you after `notice` s; a foe you hit finds you after `notice` s; the others keep the decoy.
// The first swing out of the shadow (or within ambushWindow after it ran out) is an ambush: a Special crit, never also a backstab.
// 0.97.76 (decision 020): the ambush opens a crit window (vanish.window s, p.critT): every slash in it is an Attack crit (the larger of crit and
// backstab, never both); Shadow Run makes them x1.5 instead. Taking damage does not end it (council 5 : 2). Proc limits while Shade: rogueProcOk.
const RG = () => talCfg('rogue');   // 0.97.74: the talent copy (10c); CONFIG.variants.rogue when no talent is picked
let DECOY_PROXY = null;
const DECOY_KEYS = { x: 1, y: 1, px: 1, py: 1, vx: 2, vy: 2 };
const DECOY_PROXY_H = {
  get(t, k) {
    const D = G.decoy, P = G.decoyPass;
    if (D && P && DECOY_KEYS[k] && decoyAim(P.e)) return DECOY_KEYS[k] === 2 ? 0 : (k === 'x' || k === 'px') ? D.x : D.y;
    return t[k];
  },
  set(t, k, v) { const P = G.decoyPass; if (P && (k === 'pull' || k === 'kvx' || k === 'kvy') && decoyAim(P.e)) return true; t[k] = v; return true; },   // a grab or a shove of the decoy does not move you
};
const isWindState = s => typeof s === 'string' && /_(w|c)$/.test(s);
function decoyAim(e) {   // does this foe act on the decoy right now
  const D = G.decoy; if (!D) return false;
  if (e.def.boss) return (D.live && isWindState(e.state)) || (!!e.decoyState && e.decoyState === e.state);
  return e.decoyT > 0;
}
function startVanish(p) {
  const V = RG().vanish;
  augOnSpecial(p); boonOnSpecial(p);   // the Special slot answers the vanish (the ambush swing is a Special hit too)
  G.decoy = { x: p.x, y: p.y, t: 0, dur: V.dur, live: true, aim: p.aim };
  DECOY_PROXY = new Proxy(p, DECOY_PROXY_H);
  p.hidden = V.dur; p.ambushT = 0; p.atk = null; p.comboT = 0;
  p.specialCd = V.cooldown * G.stats.specCdMult;
  let n = 0;
  for (const e of G.enemies) {
    if (e.dead || e.def.boss || e.def.part) continue;
    if (dist(e.x, e.y, p.x, p.y) > V.radius + e.r) continue;
    e.decoyT = V.dur + V.notice; e.decoyState = null; n++;
  }
  RunLog.ev('vanish'); if (n) RunLog.ev('vanishFoes', n);
  dots(p.x, p.y - 16, 28, 150, '#a8acc4', 0.7, 5, -30); ringFx(p.x, p.y, 10, 64, 0.32, '#c9cce0', 4);
  Sfx.play('dash');
}
function endVanish(p, why) {   // the shadow ends: 'time' (the ambush window opens), 'attack' (the ambush swing), 'hurt' (every foe finds you)
  if (!(p.hidden > 0)) return;
  p.hidden = 0;
  if (why === 'time') p.ambushT = RG().vanish.ambushWindow;
  if (why === 'hurt') for (const e of G.enemies) if (e.decoyT > RG().vanish.notice) { e.decoyT = RG().vanish.notice; e.alertAt = G.clock; }
}
function updateRogue(p, dt) {
  if (p.ambushT > 0) p.ambushT = Math.max(0, p.ambushT - dt);
  if (p.critT > 0) p.critT = Math.max(0, p.critT - dt);   // 0.97.76: the crit window
  if (p.hidden > 0) { p.hidden -= dt; if (p.hidden <= 0) { p.hidden = 1e-9; endVanish(p, 'time'); } }
  const D = G.decoy;
  if (D) { D.t += dt; if (D.live && D.t >= D.dur) D.live = false; if (!D.live && D.t >= D.dur + 0.4 && !G.enemies.some(e => decoyAim(e))) G.decoy = null; }
}
function rogueAttackStart(p, atk) {
  if (p.hidden > 0 || p.ambushT > 0) {
    atk.ambush = true; p.ambushT = 0; if (p.hidden > 0) endVanish(p, 'attack'); RunLog.ev('ambush');
    const W = RG().vanish.window; if (W > 0) { p.critT = W; p.critMax = W; }   // 0.97.76: the crit window opens with the ambush swing
    return;
  }
  if (p.critT > 0) { atk.window = true; RunLog.ev('windowSwing'); }
}
function rogueHitMult(p, e) {
  if (e.decoyT > RG().vanish.notice) { e.decoyT = RG().vanish.notice; e.alertAt = G.clock; }   // a foe you hit finds you (the others keep the decoy)
  if (p.atk && p.atk.ambush) return 1;   // the ambush crit, never also a backstab (decision 014)
  if (p.atk && p.atk.window && !tal('shadowRun')) return 1;   // 0.97.76: a window crit (x2) is larger than a backstab: never both
  if (rogueBehind(e, p)) { RunLog.ev('backstab'); e.backAt = G.clock; return RG().backstab; }
  return 1;
}
// 0.97.76 (decision 020): crit-on-hit procs while playing Shade (augOnHit, 09d): Spark Gap at most once per swing, the crit leech at most once per leechGap s.
// Its clock lives in a WeakMap on the player object (never on G: the resume check); every other variant passes.
const PROC_FX = new WeakMap();
function rogueProcOk(kind) {
  const p = G.player; if (G.variant !== 'rogue' || !p) return true;
  const P = RG().procs; let f = PROC_FX.get(p); if (!f) { f = { leech: -1e9, swing: null }; PROC_FX.set(p, f); }
  if (kind === 'leech') { if (G.clock - f.leech < P.leechGap) return false; f.leech = G.clock; return true; }
  if (kind === 'chain') { if (!p.atk) return true; if (f.swing === p.atk) return false; f.swing = p.atk; return true; }
  return true;
}
const rogueBehind = (e, p) => Math.abs(angDiff(e.face || 0, Math.atan2(p.y - e.y, p.x - e.x))) > RG().backDeg * Math.PI / 180;
// updateEnemy: run a foe that acts on the decoy against the proxy
function decoySwap(e, dt) {
  if (G.variant === 'summoner') return demonSwap(e);   // 0.97.77: Binder's demon draws foes (decision 020)
  if (e.decoyT > 0) {
    e.decoyT -= dt;
    if (e.decoyT <= 0 && e.state === 'windup') e.t = 0;   // it found you: a wind-up it had aimed at the decoy starts over (Marta)
    if (e.decoyT <= 0) e.alertAt = G.clock;
  }
  const D = G.decoy;
  if (!D || !DECOY_PROXY || !(e.decoyT > 0 || (e.def.boss && (D.live || e.decoyState)))) return null;
  const real = G.player; G.decoyPass = { e, real }; G.player = DECOY_PROXY;
  return real;
}
function decoyRestore(real, e) {
  if (!real) return;
  G.player = real; G.decoyPass = null;
  if (e.def.boss) { if (G.decoy && G.decoy.live && isWindState(e.state)) e.decoyState = e.state; else if (e.decoyState !== e.state) e.decoyState = null; }
}
// hurtPlayer during a decoy pass: did the attack that met the decoy also reach the real player?
function decoyHurt(dmg, sx, sy) {
  if (G.decoyPass.demon) return demonHurt(dmg, sx, sy);   // 0.97.77
  const P = G.decoyPass, real = P.real, D = G.decoy, V = RG().vanish;
  G.decoyPass = null; G.player = real;
  let r;
  if (!D || !decoyAim(P.e) || !Number.isFinite(sx)) r = hurtPlayer(dmg, sx, sy);
  else {
    const d0 = dist(sx, sy, D.x, D.y), d1 = dist(sx, sy, real.x, real.y);
    const cone = G.noParry || d0 < 8 || Math.abs(angDiff(Math.atan2(D.y - sy, D.x - sx), Math.atan2(real.y - sy, real.x - sx))) <= V.coneDeg * Math.PI / 360;
    if (d1 <= d0 + V.hitPad && cone) { RunLog.ev('decoyReach'); r = hurtPlayer(dmg, sx, sy); }
    else { RunLog.ev('decoyHit'); dots(D.x, D.y - 18, 10, 120, '#a8acc4', 0.4, 4, -20); r = true; }
  }
  G.decoyPass = P; G.player = DECOY_PROXY;
  return r;
}
function drawDecoy() {
  const D = G.decoy, p = G.player; if (!D || !p) return;
  const k = D.live ? 1 : clamp(1 - (D.t - D.dur) / 0.4, 0, 1); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.55 * k; ctx.filter = 'grayscale(1) brightness(0.8)';
  drawPlayer(Object.assign({}, p, { x: D.x, y: D.y, aim: D.aim, atk: null, spec: null, dash: null, parry: null, comboT: 0, hurtT: 0, invulnT: 0, hidden: 0, critT: 0, vx: 0, vy: 0 }), D.x, D.y);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.beginPath(); ctx.ellipse(D.x, D.y + 2, 26, 10, 0, 0, TAU); ctx.strokeStyle = '#c9cce0'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.restore();
}
function drawRogueMarks(alpha) {   // "?" over a foe that acts on the decoy, "!" when one finds you, a gold notch when you stand behind a foe (Ola)
  const p = G.player; if (!p || p.dead) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const e of G.enemies) {
    if (e.dead || e.def.part) continue;
    const x = ix(e, alpha), y = profileTopY(e, iy(e, alpha)) - 16;
    if (G.decoy && decoyAim(e)) { ctx.font = `800 15px ${FONT_UI}`; ctx.fillStyle = 'rgba(200,204,224,0.9)'; ctx.fillText('?', x, y); continue; }
    if (e.alertAt !== undefined && G.clock - e.alertAt < 0.6) { ctx.font = `900 17px ${FONT_UI}`; ctx.fillStyle = '#ff8a5c'; ctx.fillText('!', x, y); continue; }
    if (!e.def.boss && dist(p.x, p.y, e.x, e.y) < RG().combo[0].range + e.r + 30 && rogueBehind(e, p)) {
      ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fillStyle = '#ffd36b'; ctx.fill();
    }
  }
  ctx.restore();
}

// --- the Maul (0.97.66, decision 014: melee III, the council's B2) --------------------------------------------------------
// Tap LMB: a jab (the jab table rides the Blade's attack code). Hold: p.maul winds; at full wind the slam lands by itself (heavy: interrupts
// wind-ups like hit 3) and a non-boss foe reels `stagger` s (e.parryStun, a wind-up starts over), then is immune `immune` s (e.maulImm, a ring).
// Released before full: a half slam (x0.6, not heavy). Damage taken x0.5 while winding (hurtPlayer). Special: Quake, bursts in a line ahead.
const MC = () => talCfg('maul');   // 0.97.74: talent copy (10c)
function updateMaulInput(p, inp, dt) {
  const M = MC();
  if (p.maulRec > 0) return;
  if (p.dash || p.spec || p.atk) { if (p.maul && p.dash) p.maul = null; return; }   // a dash cancels the wind
  if (p.maul) {
    p.maul.t += dt * atkSpeedNow();   // attack speed boons shorten the wind
    if (p.maul.t >= M.wind) { maulSlam(p, true); return; }
    if (!inp.lmb) { if (p.maul.t < M.tapMax) { p.maul = null; startAttack(p, 0); } else maulSlam(p, false); }
    return;
  }
  if (inp.lmb || G.clock - inp.attackAt <= CONFIG.blade.inputBuffer) { p.maul = { t: 0 }; inp.attackAt = -1e9; Sfx.play('windup'); }
}
function maulStagger(e) {   // a full slam (or Epicentre): a non-boss foe reels, then shrugs off staggers for a while
  const M = MC();
  if (e.dead || e.def.boss || e.def.part || e.maulImm > G.clock) return;
  e.parryStun = M.stagger; e.vx = e.vy = 0; if (e.state === 'windup') e.t = 0;
  e.maulImm = G.clock + M.stagger + M.immune; RunLog.ev('stagger');
}
function maulSlam(p, full) {
  const M = MC(), S = M.slam, dir = p.aim, cx = p.x + Math.cos(dir) * S.ahead, cy = p.y + Math.sin(dir) * S.ahead;
  let any = false;
  for (const e of G.enemies.slice()) {
    if (e.dead) continue;
    const d = dist(cx, cy, e.x, e.y);
    if (d > S.radius + e.r || !hasLoS(p.x, p.y, e.x, e.y)) continue;
    const a = Math.atan2(e.y - cy, e.x - cx);
    hitEnemy(e, S.dmg * (full ? 1 : S.halfMult), { kind: 'attack', kx: Math.cos(a), ky: Math.sin(a), kb: full ? S.knockback : S.halfKnockback, shake: full ? S.shake : 0.15, hitstop: full ? S.hitstop : 0, heavy: full && !S.light });   // 0.97.74: Quick Wind's slam is not heavy (decision 017)
    any = true;
    if (full) maulStagger(e);
  }
  ringFx(cx, cy, 12, S.radius, 0.3, full ? '#ffe6b0' : '#bfefff', full ? 9 : 5);
  if (full) depthBurst(cx, cy, S.radius * 0.8, '255,230,176');
  dots(cx, cy, full ? 22 : 10, 260, '#d8c8a8', 0.5, 3, 300);
  shake(full ? S.shake : 0.15); Sfx.play('swingHeavy');
  RunLog.ev(full ? 'slam' : 'halfSlam');
  p.maul = null; p.maulRec = S.recovery;
  if (any && full) hitstop(S.hitstop);
}
function startQuake(p) {
  const Q = MC().quake;
  augOnSpecial(p); boonOnSpecial(p);
  p.maul = null;
  p.quake = { t: 0, x: p.x, y: p.y, dir: p.aim, n: 0 };
  if (!Q.epicentre) QUAKE_FX.push({ x: p.x, y: p.y, dir: p.aim, c0: G.clock });   // 0.97.79 (HD-057, Maciej picked prototype B): the fault line is drawn from this
  p.specialCd = Q.cooldown * G.stats.specCdMult;
  RunLog.ev('quake'); Sfx.play('swingHeavy');
}
function updateMaul(p, dt) {
  if (p.maulRec > 0) p.maulRec = Math.max(0, p.maulRec - dt);
  const q = p.quake; if (!q) return;
  const Q = MC().quake;
  q.t += dt;
  if (Q.epicentre) { if (q.t >= Q.windup) { talEpicentre(p, Q); p.quake = null; } return; }   // 0.97.74: Epicentre (10c)
  while (q.n < Q.count && q.t >= q.n * Q.delay) {
    const k = Q.first + q.n * Q.gap, x = q.x + Math.cos(q.dir) * k, y = q.y + Math.sin(q.dir) * k, heavy = q.n === Q.count - 1;
    for (const e of G.enemies.slice()) {
      if (e.dead || dist(x, y, e.x, e.y) > Q.radius + e.r) continue;
      const a = Math.atan2(e.y - y, e.x - x);
      hitEnemy(e, Q.dmg, { kind: 'special', kx: Math.cos(a), ky: Math.sin(a), kb: heavy ? 520 : 160, shake: 0.06, heavy });
    }
    depthBurst(x, y, Q.radius * 0.7, heavy ? '255,214,110' : '230,210,170', '#cdb48a'); dots(x, y, heavy ? 16 : 9, 240, '#cdb48a', 0.45, 3, 300); shake(0.12);   // 0.97.79: the rings are drawn by drawQuakeFx (the fault line)
    q.n++;
  }
  if (q.n >= Q.count) p.quake = null;
}
// --- 0.97.79 (HD-057, prototype B "fault line", Maciej 2026-11-01): the Quake's aim preview and its crack -------------------------
// Drawing only: QUAKE_FX holds the casts (position, aim, G.clock at the cast), never on G (the resume check). The preview (RMB ready, not the bot):
// a dashed path and the far burst's circle. On the cast a crack runs along the ground and reaches each burst circle as it erupts; the circles
// wait dashed, then flash (the heavy last one double-rimmed). Numbers from MC().quake, so Fault Line (5 bursts) draws itself; Epicentre keeps its own ring.
const QUAKE_FX = [];
const QK_GOLD = '255,230,176', QK_HOT = '255,214,110';
function qkRing(x, y, R, a, w, rgb, dash) { ctx.save(); if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = -AT * 20; } circlePath(ctx, x, y, R); ctx.lineWidth = w; ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.stroke(); ctx.restore(); }
function qkAt(q, i) { const Q = MC().quake, k = Q.first + i * Q.gap; return [q.x + Math.cos(q.dir) * k, q.y + Math.sin(q.dir) * k]; }
function qkCrack(q, reach, a) {   // a jagged fissure from the cast point toward `reach` px (deterministic jags, no fxRand)
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.dir); ctx.beginPath(); ctx.moveTo(18, 0);
  for (let d = 18; d < reach; d += 12) ctx.lineTo(d, Math.sin(d * 0.37 + q.c0 * 7) * 5 + Math.sin(d * 0.11) * 3);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = 5; ctx.strokeStyle = `rgba(20,12,6,${0.7 * a})`; ctx.stroke();
  ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${QK_HOT},${0.85 * a})`; ctx.stroke();
  ctx.restore();
}
function drawQuakeFx() {
  const Q = MC().quake, p = G.player;
  if (!Q.epicentre) for (let j = QUAKE_FX.length - 1; j >= 0; j--) {
    const q = QUAKE_FX[j], age = G.clock - q.c0, n = Q.count, R = Q.radius, end = (n - 1) * Q.delay + 0.45;
    if (age < 0 || age > end) { QUAKE_FX.splice(j, 1); continue; }
    const fade = clamp((end - age) / 0.2, 0, 1), far = Q.first + (n - 1) * Q.gap;
    qkCrack(q, Math.min(Q.first + clamp(age / Q.delay, 0, n - 1) * Q.gap, far), fade);
    for (let i = 0; i < n; i++) {
      const [x, y] = qkAt(q, i), tb = i * Q.delay, heavy = i === n - 1;
      if (age < tb) { qkRing(x, y, R, 0.3, 1.2, heavy ? QK_HOT : QK_GOLD, [4, 6]); continue; }
      const u = clamp((age - tb) / 0.3, 0, 1); if (u >= 1) continue;
      const k = 1 - u, rgb = heavy ? QK_HOT : QK_GOLD;
      circlePath(ctx, x, y, R * (0.6 + 0.4 * u)); ctx.fillStyle = `rgba(${rgb},${0.28 * k})`; ctx.fill();
      qkRing(x, y, R * (0.85 + 0.25 * u), 0.9 * k, heavy ? 4 : 3, rgb);
      if (heavy) qkRing(x, y, R * (1.05 + 0.3 * u), 0.7 * k, 2, QK_HOT);
    }
  }
  if (!p || p.dead || G.bot || p.specialCd > 0 || p.quake || G.state !== 'play') return;   // the aim preview: RMB ready
  if (Q.epicentre) { qkRing(p.x, p.y, Q.radius, 0.35, 1.4, QK_HOT, [5, 8]); return; }
  const q = { x: p.x, y: p.y, dir: p.aim }, [fx, fy] = qkAt(q, Q.count - 1);
  ctx.save(); ctx.setLineDash([4, 9]); ctx.lineDashOffset = -AT * 20; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(q.dir) * 20, p.y + Math.sin(q.dir) * 20); ctx.lineTo(fx, fy);
  ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${QK_GOLD},0.35)`; ctx.stroke(); ctx.restore();
  qkRing(fx, fy, Q.radius, 0.4, 1.4, QK_HOT, [5, 8]);
}
function drawMaulMarks(alpha) {
  const p = G.player; if (!p) return;
  ctx.save();
  for (const e of G.enemies) {   // a pale ring under a foe that shrugs off staggers for now
    if (e.dead || !(e.maulImm > G.clock)) continue;
    const x = ix(e, alpha), y = iy(e, alpha), k = clamp((e.maulImm - G.clock) / MC().immune, 0, 1);
    ctx.beginPath(); ctx.ellipse(x, y + 2, e.r + 8, (e.r + 8) * 0.42, 0, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(230,236,255,${0.25 + 0.45 * k})`; ctx.stroke();
  }
  ctx.restore();
}
function drawMaulArea(alpha) {   // 0.97.88 (decision 026): the slam's area, now in the floor layer under the foes' telegraphs (16h drawWorld); it fills as the wind grows
  const p = G.player; if (!p || !p.maul || p.dead) return;
  const M = MC(), S = M.slam, u = clamp(p.maul.t / M.wind, 0, 1), x = ix(p, alpha) + Math.cos(p.aim) * S.ahead, y = iy(p, alpha) + Math.sin(p.aim) * S.ahead;
  ctx.save();
  circlePath(ctx, x, y, S.radius); ctx.lineWidth = 2;   // a true circle, as the hit test (0.97.75, HD-053); white when it is about to land
  ctx.strokeStyle = u >= 0.85 ? 'rgba(255,255,255,0.9)' : 'rgba(255,230,176,0.55)'; ctx.stroke();   // #180: a mid-line comment had swallowed this line since 0.97.75
  circlePath(ctx, x, y, S.radius * u); ctx.fillStyle = `rgba(255,230,176,${0.10 + 0.18 * u})`; ctx.fill();
  ctx.restore();
}

// --- Binder, the summoner (0.97.67, decision 014, HD-022): magic III ---------------------------------------------------------
// The demon is an ally in G.allies (none outside this variant): it seeks the nearest foe (boss parts too) within `seek` of you, walks to it,
// winds `windup` s, strikes, rests. It never blocks you or foes, foes ignore it, it takes no damage and leaves when its time is up.
// Its blows go through allyHit (no boons, crits, on-hit effects; bosses x bossMult); a kill by it sets lastKind 'ally', so killEnemy drops the
// Embers but skips heals and on-kill boons. No G.rng draw (the target is the nearest; ties keep list order).
// 0.97.77 (decision 020): with demon.special, blows go through demonStrike: a Special hit (Special boons and augments apply), crits from a per-demon
// meter (your crit chance added per blow, a crit at 1: no G.rng draw), the first blow with Bound Strikes a forced heavy crit; kills by it run the on-kill
// effects for at most demon.healCap kills per summon (allyKillOk). With aggro.on, a non-boss foe near it and nearer to it than to you acts on it (demonSwap:
// the Shade's proxy trick, its own handler); a blow that lands on it drains its life (demonHurt). Bosses never.
const SC = () => talCfg('summoner');   // 0.97.74: talent copy (10c)
function summonDemon(p, inp) {
  const S = SC(), D = S.demon, f = staffState(p), c = f.charge || 0;
  augOnSpecial(p); boonOnSpecial(p);   // the Special slot answers the call
  const a = Math.atan2(inp.aimY - p.y, inp.aimX - p.x), d = Math.min(S.place, dist(p.x, p.y, inp.aimX, inp.aimY));
  let x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
  const F = CONFIG.arena.floor; x = clamp(x, F.x0 + 20, F.x1 - 20); y = clamp(y, F.y0 + 20, F.y1 - 20);
  if (!hasLoS(p.x, p.y, x, y)) { x = p.x; y = p.y; }
  G.allies = G.allies || []; G.allies.length = 0;   // one demon at a time: a new call replaces it
  G.allies.push({ x, y, px: x, py: y, vx: 0, vy: 0, r: D.radius, life: D.life + D.lifePerCharge * c, t: 0, dmg: D.dmg + D.dmgPerCharge * c, state: 'seek', st: 0, face: a, target: null, ally: true, bound: !!D.bound });
  f.charge = 0; f.fullT = 0;
  p.specialCd = S.cooldown * G.stats.specCdMult;
  RunLog.ev('summon'); RunLog.ev('summonCharge', c);
  ringFx(x, y, 6, 60, 0.4, '#c4a6ff', 5); dots(x, y - 14, 24, 200, '#d8c4ff', 0.6, 4, -40); Sfx.play('windup');
}
function allyTarget(a) {
  const p = G.player, D = SC().demon; let best = null, bd = 1e9;
  const m = TAL_FX.mark;   // 0.97.74: Marking Bolts (10c): the foe your bolts last hit, if it is within the leash
  if (m && tal('markingBolts') && !m.dead && !m.untargetable && !m.airborne && G.enemies.includes(m) && dist(p.x, p.y, m.x, m.y) <= D.seek + m.r) return m;
  for (const e of G.enemies) {
    if (e.dead || e.untargetable || e.airborne) continue;
    if (dist(p.x, p.y, e.x, e.y) > D.seek + e.r) continue;
    const d = dist(a.x, a.y, e.x, e.y); if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function demonStrike(e, dmg, kx, ky, a) {   // 0.97.77: a demon blow as a Special hit (decision 020)
  if (e.dead || e.untargetable) return;
  const D = SC().demon, s = G.stats;
  if (D.heavy && !e.def.boss && !e.def.part && !(e.demonImm > G.clock) && e.def.onHit) { e.demonImm = G.clock + talN('greaterDemon').immune; e.def.onHit(e, { heavy: true, kx, ky, kb: 0 }); }   // Greater Demon
  a.critAcc = (a.critAcc || 0) + s.critChance + (e.slow ? s.slowCrit : 0);
  let crit = false; if (a.critAcc >= 1) { a.critAcc -= 1; crit = true; }
  const first = !!a.bound; if (first) { a.bound = false; crit = true; RunLog.ev('boundStrike'); }   // Bound Strikes: a forced heavy crit
  hitEnemy(e, dmg * (e.def.boss ? D.bossMult : 1), { kind: 'special', ally: true, crit, noRoll: true, kx, ky, kb: D.knockback, shake: 0.06, heavy: first && !e.def.boss && !e.def.part });
}
function allyKillOk() {   // killEnemy: may this kill by the demon run the on-kill effects (heals, refunds)? at most healCap per summon
  const a = G.allies && G.allies[0]; if (!a) return false;
  if ((a.kills || 0) >= SC().demon.healCap) return false;
  a.kills = (a.kills || 0) + 1; return true;
}
// --- 0.97.77: foes go for the demon (decision 020) ---
let DEMON_PROXY = null, DEMON_FOR = null;
const DEMON_PROXY_H = {
  get(t, k) { const P = G.decoyPass; if (P && P.demon && DECOY_KEYS[k]) return DECOY_KEYS[k] === 2 ? 0 : (k === 'x' || k === 'px') ? P.demon.x : P.demon.y; return t[k]; },
  set(t, k, v) { const P = G.decoyPass; if (P && P.demon && (k === 'pull' || k === 'kvx' || k === 'kvy')) return true; t[k] = v; return true; },
};
const demonAggroOn = () => G.variant === 'summoner' && SC().aggro.on && !!G.allies && G.allies.length > 0;
function demonLost(e) { e.onDemon = false; if (e.state === 'windup') e.t = 0; e.alertAt = G.clock; }   // a wind-up aimed at the demon starts over (fair to you)
function demonSwap(e) {
  const A = SC().aggro, a = G.allies && G.allies[0], p = G.player;
  if (!A.on || !a || !p || p.dead || e.def.boss || e.def.part || !A.types.includes(e.type)) { if (e.onDemon) demonLost(e); return null; }   // 0.97.78: melee foe types only
  const dd = dist(e.x, e.y, a.x, a.y), on = e.onDemon ? dd <= A.radius + A.keep + e.r : dd <= A.radius + e.r && dd < dist(e.x, e.y, p.x, p.y);
  if (!on) { if (e.onDemon) demonLost(e); return null; }
  if (!e.onDemon) { e.onDemon = true; RunLog.ev('demonAggro'); }
  if (DEMON_FOR !== p) { DEMON_PROXY = new Proxy(p, DEMON_PROXY_H); DEMON_FOR = p; }
  G.decoyPass = { e, real: p, demon: a }; G.player = DEMON_PROXY;
  return p;
}
function demonHurt(dmg, sx, sy) {   // hurtPlayer during a demon pass: the blow lands on the demon unless you stand in it too
  const P = G.decoyPass, real = P.real, a = P.demon, A = SC().aggro;
  G.decoyPass = null; G.player = real;
  let r;
  if (!G.allies || !G.allies.includes(a) || !Number.isFinite(sx)) r = hurtPlayer(dmg, sx, sy);
  else {
    const d0 = dist(sx, sy, a.x, a.y), d1 = dist(sx, sy, real.x, real.y);
    const cone = G.noParry || d0 < 8 || Math.abs(angDiff(Math.atan2(a.y - sy, a.x - sx), Math.atan2(real.y - sy, real.x - sx))) <= A.coneDeg * Math.PI / 360;
    if (d1 <= d0 + A.hitPad && cone) { RunLog.ev('demonReach'); r = hurtPlayer(dmg, sx, sy); }
    else { a.t += dmg / A.drain; RunLog.ev('demonHit'); dots(a.x, a.y - 18, 10, 120, '#c9a8ff', 0.4, 4, -20); r = true; }
  }
  G.decoyPass = P; G.player = DEMON_PROXY;
  return r;
}
function drawDemonMarks(alpha) {   // a small violet chevron over a foe that goes for the demon (provisional tell)
  ctx.save();
  for (const e of G.enemies) {
    if (e.dead || !e.onDemon) continue;
    const x = ix(e, alpha), y = profileTopY(e, iy(e, alpha)) - 14;
    ctx.beginPath(); ctx.moveTo(x - 5, y - 3); ctx.lineTo(x, y + 2); ctx.lineTo(x + 5, y - 3); ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(201,168,255,0.9)'; ctx.stroke();
  }
  ctx.restore();
}
function allyHit(e, dmg, kx, ky, a) {   // like envDamage (no boons, crits, on-hit effects), logged as 'ally'
  if (e.dead || e.untargetable) return;
  if (a && a.bound) { a.bound = false; RunLog.ev('boundStrike'); hitEnemy(e, dmg, { kind: 'special', kx, ky, kb: SC().demon.knockback, shake: 0.06 }); return; }   // 0.97.74: Bound Strikes: the first blow is your Special
  if (SC().demon.heavy && !e.def.boss && !e.def.part && !(e.demonImm > G.clock) && e.def.onHit) { e.demonImm = G.clock + talN('greaterDemon').immune; e.def.onHit(e, { heavy: true, kx, ky, kb: 0 }); }   // 0.97.74: Greater Demon
  dmg = Math.max(1, Math.round(dmg * (e.def.boss ? SC().demon.bossMult : 1)));
  e.hp -= dmg; e.flash = CONFIG.feel.enemyFlash; e.hurtT = 1.2; e.lastKind = 'ally';
  if (!e.def.boss && !e.def.part) { const kb = SC().demon.knockback * (1 - (e.def.cfg.kbResist || 0)); e.kvx += kx * kb; e.kvy += ky * kb; }
  RunLog.dealt(e, dmg, 'ally', {}, 1);
  dmgText(e.x + fxRand(-6, 6), sideArtOn(e) ? lerp(profileTopY(e, e.y), e.y, 0.25) : e.y - e.r - 8, dmg, false, '#d8c4ff');
  sparks(e.x - kx * e.r * 0.4, e.y - ky * e.r * 0.4, Math.atan2(ky, kx), 0.7, 7, 380, '#d8c4ff', 0.24, 2);
  Sfx.play('hit');
  if (e.def.boss) onBossDamaged(e);
  if (e.hp <= 0) killEnemy(e, Math.atan2(ky, kx));
}
function updateAllies(dt) {
  const D = SC().demon, p = G.player;
  for (let i = G.allies.length - 1; i >= 0; i--) {
    const a = G.allies[i];
    a.px = a.x; a.py = a.y; a.t += dt; a.st += dt;
    if (a.t >= a.life || !p || p.dead) { dots(a.x, a.y - 14, 18, 160, '#c4a6ff', 0.5, 3, -40); G.allies.splice(i, 1); for (const e of G.enemies) if (e.onDemon) demonLost(e); continue; }   // 0.97.77: its foes come back to you
    if (!a.target || a.target.dead || dist(p.x, p.y, a.target.x, a.target.y) > D.seek + a.target.r + 60) { a.target = allyTarget(a); if (a.state !== 'rest') { a.state = 'seek'; a.st = 0; } }
    const e = a.target;
    let tx = 0, ty = 0;
    if (a.state === 'wind') {
      if (e) a.face = Math.atan2(e.y - a.y, e.x - a.x);
      if (a.st >= D.windup) {
        if (e && !e.dead && dist(a.x, a.y, e.x, e.y) <= D.reach + e.r + a.r + 8) { const ang = Math.atan2(e.y - a.y, e.x - a.x); (D.special ? demonStrike : allyHit)(e, a.dmg, Math.cos(ang), Math.sin(ang), a); }   // 0.97.77: Special hits
        a.state = 'rest'; a.st = 0; a.swipe = 0.18;
      }
    } else if (a.state === 'rest') { if (a.st >= D.rest) { a.state = 'seek'; a.st = 0; } }
    if (a.state === 'seek' || a.state === 'rest') {
      const goal = e || p, want = e ? D.reach + e.r + a.r - 4 : D.follow, dx = goal.x - a.x, dy = goal.y - a.y, d = Math.hypot(dx, dy) || 1;
      if (d > want) { tx = dx / d * D.speed; ty = dy / d * D.speed; a.face = Math.atan2(dy, dx); }
      if (e && a.state === 'seek' && d <= D.reach + e.r + a.r) { a.state = 'wind'; a.st = 0; }
    }
    const k = 1 - Math.exp(-12 * dt);
    a.vx += (tx - a.vx) * k; a.vy += (ty - a.vy) * k;
    a.x += a.vx * dt; a.y += a.vy * dt;
    collideWorld(a, a.r);
    if (a.swipe > 0) a.swipe -= dt;
  }
}
// 0.97.80 (HD-058, Maciej picked prototype C2, 2026-11-01): the Hollow Familiar with chains. A floating hooded wraith in dark ink, a bone mask with two small
// horns, long bone claws, a binding sigil on the chest and shackles whose chains sag to the floor; every mark (eyes, sigil, shackles, chains, swipe, the
// time-left arc) in the Occultist's class colour (decision 019: eye and runes in the class colour). Drawing only (AT, no fxRand); state from the ally.
const DM = { ink0: '#5a4a8c', ink1: '#2a2148', ink2: '#120e22', bone: '#e9dfcc', bone2: '#b9ab92', mark: '196,166,255' };
function dmClaws(len, open, col) {   // three claws from the origin, pointing +x
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const q = i * (0.28 + 0.25 * open);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(q) * len * 0.7, Math.sin(q) * len * 0.7 - 1.5, Math.cos(q + 0.35) * len, Math.sin(q + 0.35) * len);
    ctx.lineWidth = 3.2; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = col; ctx.stroke();
  }
}
function dmBand(x, y, w, h, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = `rgba(${DM.mark},0.9)`; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, w * 1.6, DM.mark, 0.35); ctx.restore(); }
function drawDemon(a, x, y) {
  const M = DM.mark, sp = Math.hypot(a.vx || 0, a.vy || 0), walk = sp > 25 ? 1 : 0;
  const wind = a.state === 'wind' ? clamp(a.st / SC().demon.windup, 0, 1) : 0, hit = a.swipe > 0 ? a.swipe / 0.18 : 0, left = a.life - a.t, fade = clamp(left, 0, 1);
  const s = a.r / 13, fx = Math.cos(a.face) < 0 ? -1 : 1, hov = 7 + Math.sin(AT * 4 + a.r) * 2;
  ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * fade; ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 1, 12 * s, 3.6 * s, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -24 * s, 38 * s, M, 0.14); ctx.restore();
  ctx.scale(fx * s, s); ctx.translate(0, -hov);
  const lean = 0.15 * walk + 0.15 * wind - 0.25 * hit, wrists = [];
  const arm = far => {
    const ang = far ? -0.2 - 1.6 * wind + 1.2 * hit : 0.2 - 2.2 * wind + 2.1 * hit, sh = [far ? -1 : 3, -27];
    ctx.save(); ctx.translate(sh[0], sh[1]);
    const ex = Math.cos(ang) * 8, ey = Math.sin(ang) * 8 + 5, hx = ex + Math.cos(ang + 0.4) * 9, hy = ey + Math.sin(ang + 0.4) * 9;
    limbStroke(ctx, [[0, 0], [ex, ey], [hx, hy]], far ? 2.6 : 3, far ? DM.ink2 : DM.ink1);
    dmBand((ex + hx) / 2, (ey + hy) / 2, 4.6, 2.2, ang + 0.4);
    wrists.push([sh[0] + (ex + hx) / 2, sh[1] + (ey + hy) / 2, far]);
    ctx.translate(hx, hy); ctx.rotate(ang + 0.5); dmClaws(far ? 8 : 10, wind, far ? DM.bone2 : DM.bone); ctx.restore();
  };
  arm(true);
  ctx.save(); ctx.rotate(lean);
  const sway = Math.sin(AT * 3) * 2 - walk * 3;
  smoothShape(ctx, [[-7, -30], [3, -33], [9, -24], [7, -10], [2 + sway * 0.5, -2], [-4 + sway, 4], [-6 + sway * 0.6, -6], [-10, -18]]);
  ctx.fillStyle = vGrad(-33, 4, [[0, DM.ink0], [0.45, DM.ink1], [1, 'rgba(18,14,34,0.25)']]); ctx.fill(); outline(2);
  for (let i = 0; i < 3; i++) { const u = (AT * 1.3 + i / 3) % 1; ctx.beginPath(); ctx.arc(-6 - u * 12 + sway, 2 + u * 2, 3.5 * (1 - u * 0.5), 0, TAU); ctx.fillStyle = `rgba(42,33,72,${0.6 * (1 - u)})`; ctx.fill(); }
  ctx.save(); ctx.translate(1, -18); ctx.rotate(AT * -1.2); ctx.globalCompositeOperation = 'lighter';   // the binding sigil on the chest
  ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, TAU); ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(${M},0.85)`; ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 3; i++) { const q = i * TAU / 3; ctx.moveTo(Math.cos(q) * 1.3, Math.sin(q) * 1.3); ctx.lineTo(Math.cos(q) * 3.6, Math.sin(q) * 3.6); } ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(4, -32);   // the hood, its tip falling back, the bone mask with two small horns, one glowing eye
  smoothShape(ctx, [[-9, 2], [-8, -6], [-2, -11], [6, -8], [9, -1], [6, 4], [-4, 5]]); ctx.fillStyle = vGrad(-11, 5, [[0, DM.ink0], [1, DM.ink1]]); ctx.fill(); outline(1.8);
  ctx.beginPath(); ctx.moveTo(-8, -6); ctx.quadraticCurveTo(-14, -9, -17, -4); ctx.quadraticCurveTo(-12, -5, -9, -1); ctx.closePath(); ctx.fillStyle = DM.ink1; ctx.fill(); outline(1.1);
  smoothShape(ctx, [[0, -5], [6, -4], [7, 1], [3, 3], [0, 1]]); ctx.fillStyle = vGrad(-5, 3, [[0, DM.bone], [1, DM.bone2]]); ctx.fill(); outline(1.2);
  ctx.beginPath(); ctx.moveTo(1, -6); ctx.quadraticCurveTo(-1, -12, -5, -13); ctx.quadraticCurveTo(-2, -10, -1, -5); ctx.closePath(); ctx.moveTo(5, -6); ctx.quadraticCurveTo(5, -12, 2, -15); ctx.quadraticCurveTo(4, -11, 3, -5); ctx.closePath(); ctx.fillStyle = DM.bone; ctx.fill(); outline(1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(4.5, -2, 5.2, M, 0.5); ctx.restore();
  ctx.fillStyle = '#f2ecff'; ctx.beginPath(); ctx.arc(4.5, -2, 1.3, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();
  arm(false);
  for (const [wx, wy, far] of wrists) {   // the chains: from each shackle, sagging to the floor and trailing behind
    const gx = wx - 14 - walk * 6, gy = hov + 1, n = 7;
    for (let i = 1; i <= n; i++) {
      const u = i / n, cx = wx + (gx - wx) * u, cy = wy + (gy - wy) * u + Math.sin(u * Math.PI) * 6 + Math.sin(AT * 5 + i) * 0.6;
      ctx.beginPath(); ctx.ellipse(cx, cy, 1.9, 1.2, i % 2 ? 0.6 : -0.6, 0, TAU); ctx.lineWidth = 1.1; ctx.strokeStyle = `rgba(${M},${far ? 0.45 : 0.8})`; ctx.stroke();
    }
  }
  ctx.restore();
  if (a.swipe > 0) {   // the strike: a claw arc in the class colour
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a.swipe / 0.18;
    const f = Math.cos(a.face) < 0 ? Math.PI : 0, R = 30 * s, ly = y - 26 * s;
    ctx.beginPath(); ctx.arc(x, ly, R, f - 0.9, f + 0.9); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(${M},0.55)`; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, ly, R - 4, f - 0.75, f + 0.75); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(245,240,255,0.9)'; ctx.stroke();
    ctx.restore();
  }
  // its time left, a thin arc at the feet
  ctx.save(); ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.ellipse(x, y + 2, a.r + 8, (a.r + 8) * 0.42, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left / a.life, 0, 1)); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${M},0.8)`; ctx.stroke(); ctx.restore();
}

// --- Downpour, the rain of arrows (0.97.68, decision 014, HD-021): ranged III -------------------------------------------------
// RMB marks a spot (the cursor, capped at `range`); after `delay` arrows rain there for `duration`: every `tick` each foe inside `radius`
// takes a Special hit (boons and crits as any Special hit). G.rains holds the marks (none outside this variant); no G.rng draw.
const RC = () => talCfg('rain');   // 0.97.74: talent copy (10c)
function castRain(p, inp) {
  const R = RC();
  augOnSpecial(p); boonOnSpecial(p);
  const a = Math.atan2(inp.aimY - p.y, inp.aimX - p.x), d = Math.min(R.range, dist(p.x, p.y, inp.aimX, inp.aimY)), F = CONFIG.arena.floor;
  const x = clamp(p.x + Math.cos(a) * d, F.x0 + 10, F.x1 - 10), y = clamp(p.y + Math.sin(a) * d, F.y0 + 10, F.y1 - 10);
  (G.rains || (G.rains = [])).push({ x, y, t: 0, next: R.delay, n: 0 });
  if (tal('stormrunner')) talBoost(p, talN('stormrunner').move, talN('stormrunner').dur);   // 0.97.74 (10c)
  p.specialCd = R.cooldown * G.stats.specCdMult;
  RunLog.ev('rain'); Sfx.play('bowFan');
}
function updateRains(dt) {
  const R = RC();
  for (let i = G.rains.length - 1; i >= 0; i--) {
    const q = G.rains[i];
    q.t += dt;
    if (R.homing && q.tgt !== undefined) talHomeRain(q, R, dt);   // 0.97.74: Homing Storm follows its prey (10c)
    while (q.t >= q.next && q.next < R.delay + R.duration - 1e-6) {
      for (const e of G.enemies.slice()) {
        if (e.dead || e.airborne || dist(q.x, q.y, e.x, e.y) > R.radius + e.r) continue;
        const ang = Math.atan2(e.y - q.y, e.x - q.x);
        hitEnemy(e, R.damage, { kind: 'special', kx: Math.cos(ang), ky: Math.sin(ang), kb: R.knockback, shake: 0.03 });
        if (R.homing && q.tgt === undefined && !e.dead && !e.def.part) q.tgt = e.id;
        q.n++;
      }
      q.next += R.tick;
    }
    if (q.t >= R.delay + R.duration + 0.25) G.rains.splice(i, 1);
  }
}
function drawRains() {
  const R = RC();
  ctx.save();
  for (const q of G.rains) {
    const pre = q.t < R.delay, u = pre ? q.t / R.delay : 1, k = q.t > R.delay + R.duration ? clamp(1 - (q.t - R.delay - R.duration) / 0.25, 0, 1) : 1;
    ctx.globalAlpha = k;
    circlePath(ctx, q.x, q.y, R.radius); ctx.lineWidth = 2; ctx.strokeStyle = pre ? 'rgba(191,249,255,0.75)' : 'rgba(191,249,255,0.45)'; ctx.setLineDash(pre ? [7, 6] : []); ctx.stroke(); ctx.setLineDash([]);
    if (pre) { circlePath(ctx, q.x, q.y, R.radius * u); ctx.fillStyle = 'rgba(95,243,255,0.12)'; ctx.fill(); continue; }
    ctx.fillStyle = 'rgba(95,243,255,0.08)'; circlePath(ctx, q.x, q.y, R.radius); ctx.fill();   // 0.97.75 (HD-053): true circles, as the hit test (were 0.42 ellipses)
    if (q.t <= R.delay + R.duration) {   // falling shafts (visual only: fxRand)
      ctx.strokeStyle = 'rgba(230,252,255,0.85)'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let j = 0; j < 9; j++) { const a = fxRand(0, TAU), rr = Math.sqrt(fxRand(0, 1)) * R.radius, x = q.x + Math.cos(a) * rr, y = q.y + Math.sin(a) * rr, h = fxRand(10, 70); ctx.moveTo(x, y - h - 18); ctx.lineTo(x, y - h); }
      ctx.stroke();
    }
  }
  ctx.restore();
}
