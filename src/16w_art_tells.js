// =====================================================================================
// §16w TALENT TELLS (0.97.87, HD-076, known issue 162, Maciej's picks on mockups and prototype, prototypes/archive/tells*.inject.js)
// Epicentre B (cracks to a full edge), Footwork Guard A+C (a closing rim + a draining shield), Charge Ward C2 (a glass shell, an arc counts its cooldown),
// Blood Bond C+B (a brand under both bodies + a flash on each hit), Rain Cloak B (a strong edge while it shelters).
// Every tell reads the talent's live state, so it says what the game does: Epicentre's blast is centred on the live body, Rain Cloak shelters from the cast.
// Drawing only: no G.rng, no gameplay number; G.tal null draws nothing. The one clock here (the last Blood Bond hit) is a WeakMap keyed by the player, never on G (the resume check).
// A talent with a tell here is in TELL_RIM_OFF when it replaces the generic armour rim (Epicentre keeps it: the wind-up armour is the Maul's).
// =====================================================================================
const TELL_E = 0.42, TELL_HI = '235,245,255', TELL_MEL = '170,200,255', TELL_RAIN = '95,243,255', TELL_VIO = '135,95,255', TELL_LIL = '217,184,255', TELL_HOT = '255,214,110';
const TELL_BOND_RGB = '255,92,110', TELL_BOND_HOT = '255,190,196';   // HD-076: the brand's colour. Maciej kept red on the prototype; violet (150,120,255 / 217,184,255) was the other option, against the foes' red telegraphs
const TELL_RIM_OFF = ['footworkGuard', 'rainCloak', 'chargeWard', 'bloodBond'];
const TELL_BOND_AT = new WeakMap();
const TELL_FLASH = 0.3;   // s: the Bond's flash and the Ward's shards

function tellBondHit(p) { TELL_BOND_AT.set(p, G.clock); }   // talAfterHurt (10c)
function armorRimOn(p) { return armorNow(p) < 1 && !TELL_RIM_OFF.some(tal); }   // drawLookPlayer (16u): the generic rim, unless the armour has a tell of its own

const tellEll = (x, y, rx, a0 = 0, a1 = TAU) => { ctx.beginPath(); ctx.ellipse(x, y, rx, rx * TELL_E, 0, a0, a1); };
const tellAdd = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
const tellStroke = (w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const tellRim = (x, y, r, rgb, a, w) => { tellEll(x, y + 2, r); tellStroke(w, `rgba(${rgb},${a})`); };

function tellCrack(x, y, a, r0, r1) {
  ctx.beginPath();
  for (let d = r0; d <= r1; d += 9) {
    const o = Math.sin(d * 0.37 + a * 7) * 4 + Math.sin(d * 0.11 + a) * 2.5, X = x + Math.cos(a) * d - Math.sin(a) * o, Y = y + Math.sin(a) * d + Math.cos(a) * o;
    d === r0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
  }
}
function tellEpicentre(p, x, y) {
  const Q = MC().quake, R = Q.radius, k = clamp(p.quake.t / Q.windup, 0, 1), R1 = 16 + (R - 16) * k;
  circlePath(ctx, x, y, R); tellStroke(2.4, `rgba(${TELL_HOT},${0.5 + 0.4 * k})`);
  for (let i = 0; i < 10; i++) {
    const a = 0.2 + i * TAU / 10;
    tellCrack(x, y, a, 16, R1); tellStroke(5, 'rgba(20,12,6,0.7)');
    tellCrack(x, y, a, 16, R1); tellAdd(() => tellStroke(2.2, `rgba(${TELL_HOT},0.95)`));
  }
}
function tellGuardRim(p, x, y) {
  const rr = p.r + 8 + 22 * p.guardT / talN('footworkGuard').dur;
  tellAdd(() => glow(x, y + 2, rr + 12, TELL_MEL, 0.32));
  tellRim(x, y, p.r + 8, TELL_HI, 0.5, 1.6); tellRim(x, y, rr, TELL_HI, 0.95, 3.2);
}
function tellShieldPath(x, y) {
  const s = 1.15; ctx.beginPath(); ctx.moveTo(x, y - 9 * s); ctx.lineTo(x + 7.5 * s, y - 6 * s); ctx.quadraticCurveTo(x + 7 * s, y + 5 * s, x, y + 10 * s); ctx.quadraticCurveTo(x - 7 * s, y + 5 * s, x - 7.5 * s, y - 6 * s); ctx.closePath();
}
function tellGuardShield(p, x, y0) {
  const k = p.guardT / talN('footworkGuard').dur, y = y0 - 68;
  tellShieldPath(x, y); ctx.fillStyle = 'rgba(14,20,38,0.85)'; ctx.fill();
  ctx.save(); tellShieldPath(x, y); ctx.clip(); ctx.fillStyle = `rgb(${TELL_HI})`; ctx.fillRect(x - 12, y + 12 - 24 * k, 24, 24 * k); ctx.restore();
  tellShieldPath(x, y); tellStroke(1.6, `rgba(${TELL_HI},0.95)`);
}
function tellWard(p, x0, y0) {
  const N = talN('chargeWard'), ago = G.clock - (p.wardAt || -1e9), armed = p.staff && p.staff.charge >= CONFIG.staff.chargeMax && ago >= N.cd, x = x0, y = y0 - 14, rx = 29, ry = 42;
  if (armed) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = `rgba(${TELL_VIO},0.2)`; ctx.fill(); tellStroke(2, `rgba(${TELL_LIL},0.95)`);
    ctx.beginPath(); ctx.ellipse(x, y, rx - 6, ry - 6, 0, 3.6, 4.5); tellStroke(2.4, 'rgba(255,255,255,0.8)');
  } else if (ago < TELL_FLASH) {   // the shell breaks
    const u = ago / TELL_FLASH;
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + 0.2, X = x + Math.cos(a) * (rx + 46 * u), Y = y + Math.sin(a) * (ry + 46 * u);
      ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(a + 1.7) * 8, Y + Math.sin(a + 1.7) * 8); ctx.lineTo(X + Math.cos(a - 1.1) * 7, Y + Math.sin(a - 1.1) * 7); ctx.closePath();
      ctx.fillStyle = `rgba(${TELL_LIL},${1 - u})`; ctx.fill();
    }
  } else if (ago < N.cd) {   // a full faint ring, the arc filling it
    tellEll(x0, y0 + 2, p.r + 10); tellStroke(1.6, `rgba(${TELL_LIL},0.3)`);
    tellEll(x0, y0 + 2, p.r + 10, -Math.PI / 2, -Math.PI / 2 + TAU * ago / N.cd); tellStroke(3, `rgba(${TELL_LIL},0.95)`);
  }
}
const tellBondAgo = p => G.clock - (TELL_BOND_AT.has(p) ? TELL_BOND_AT.get(p) : -1e9);
function tellBondBrand(p, x0, y0, alpha) {
  const a = G.allies[0], h = tellBondAgo(p), on = h < TELL_FLASH, k = on ? 1 - h / TELL_FLASH : 0;
  for (const [x, y, r] of [[x0, y0, p.r + 12], [ix(a, alpha), iy(a, alpha), a.r + 12]]) {
    ctx.save(); ctx.setLineDash([9, 6]); tellEll(x, y + 2, r); tellStroke(2.6, `rgba(${TELL_BOND_RGB},0.85)`); ctx.restore();
    if (on) { tellAdd(() => glow(x, y + 2, r + 16, TELL_BOND_RGB, 0.9 * k)); tellEll(x, y + 2, r + 3); tellStroke(3, `rgba(${TELL_BOND_HOT},${k})`); }
  }
}
function tellBondFlash(p, x, y) {
  const h = tellBondAgo(p); if (h >= TELL_FLASH) return;
  const al = G.allies[0], x0 = x, y0 = y - 26, x1 = ix(al, 1), y1 = iy(al, 1) - 20, a = 1 - h / TELL_FLASH, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) { const u = i / 8, e = i === 0 || i === 8 ? 0 : i % 2 ? 7 : -7; i ? ctx.lineTo(x0 + (x1 - x0) * u + nx * e, y0 + (y1 - y0) * u + ny * e) : ctx.moveTo(x0, y0); }
  tellStroke(3, `rgba(${TELL_BOND_HOT},${a})`); tellAdd(() => glow(x1, y1, 26, TELL_BOND_RGB, 0.9 * a));
}
function tellRain(p, x, y) {
  const R = RC(); let under = false;
  for (const q of G.rains || []) {
    if (q.t >= R.delay + R.duration) continue;   // the armour's own rule (talArmor): the cast counts, the rain's fade does not
    const inside = dist(q.x, q.y, p.x, p.y) <= R.radius; under = under || inside;
    // 0.97.88 (decision 026, HD-080, Maciej's pick B): the edge in the rain's colour, no white and no fill (the white edge was the brightest line on the floor)
    circlePath(ctx, q.x, q.y, R.radius); tellStroke(inside ? 2.6 : 2, `rgba(${TELL_RAIN},${inside ? 0.85 : 0.7})`);
  }
  if (under) tellRim(x, y, p.r + 9, TELL_RAIN, 0.95, 2.5);
}

function drawTalentGround(alpha) {   // the floor layer (16h; since 0.97.88 BEFORE the foes' telegraphs, decision 026)
  const p = G.player; if (!p || p.dead) return;
  const x = ix(p, alpha), y = iy(p, alpha);
  ctx.save();
  if (tal('epicentre') && p.quake) tellEpicentre(p, x, y);
  if (tal('footworkGuard') && p.guardT > 0) tellGuardRim(p, x, y);
  if (tal('bloodBond') && G.allies && G.allies.length) tellBondBrand(p, x, y, alpha);
  if (tal('rainCloak')) tellRain(p, x, y);
  ctx.restore();
}
function drawTalentOver(p, x, y) {   // over the figure (drawPlayer, 16b); the hub's figure never comes here
  if (p.dead) return;
  ctx.save();
  if (tal('footworkGuard') && p.guardT > 0) tellGuardShield(p, x, y);
  if (tal('chargeWard')) tellWard(p, x, y);
  if (tal('bloodBond') && G.allies && G.allies.length) tellBondFlash(p, x, y);
  ctx.restore();
}
