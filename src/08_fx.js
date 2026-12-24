// =====================================================================================
// §8 FX — particles, damage numbers, shake, hit-stop, banners, toasts
// =====================================================================================
const MAX_PARTICLES = 700;
let FX_FOE = false;   // 0.97.88 (decision 026): true while foes and their shots / marks update; their particles keep full light (16h bigBurst)
function addP(p) { if (G.particles.length < MAX_PARTICLES) { p.max = p.life; if (FX_FOE) p.foe = 1; G.particles.push(p); } }
function sparks(x, y, ang, spread, n, speed, color, life = 0.3, size = 2) {
  for (let i = 0; i < n; i++) {
    const a = ang + fxRand(-spread, spread), s = speed * fxRand(0.35, 1.1);
    addP({ type: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * fxRand(0.6, 1.2), size, color, drag: 7 });
  }
}
function dots(x, y, n, speed, color, life = 0.5, size = 3, grav = 0) {
  for (let i = 0; i < n; i++) {
    const a = fxRand(0, TAU), s = speed * fxRand(0.2, 1);
    addP({ type: 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * fxRand(0.6, 1.2), size: size * fxRand(0.6, 1.2), color, drag: 4, grav });
  }
}
function smoke(x, y, n, color, size = 10, speed = 40) {
  for (let i = 0; i < n; i++) {
    const a = fxRand(0, TAU), s = speed * fxRand(0.2, 1);
    addP({ type: 'smoke', x: x + fxRand(-4, 4), y: y + fxRand(-4, 4), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, life: fxRand(0.35, 0.7), size: size * fxRand(0.7, 1.3), color, drag: 3 });
  }
}
// '#rrggbb' -> 'r,g,b' for rgba() strings (anything else falls back to a warm orange)
function rgbFromHex(color) {
  const n = /^#[0-9a-f]{6}$/i.test(color) ? parseInt(color.slice(1), 16) : 0xffaa6e;
  return `${n >> 16},${(n >> 8) & 255},${n & 255}`;
}
function ringFx(x, y, r0, r1, life, color, width) {
  addP({ type: 'ring', x, y, r0, r1, life, color, width });
  if (width >= 6 && r1 >= 60 && typeof depthBurst === 'function') depthBurst(x, y, r1 * 0.5, rgbFromHex(color), color);   // side view: slams and blasts get height (0.88)
}
function slashFx(x, y, ang, arc, rIn, rOut, life, heavy) { addP({ type: 'slash', x, y, ang, arc, rIn, rOut, life, heavy }); }
function dmgText(x, y, amount, crit, color, size) {   // 0.97.58: size (optional): bigger in a boss's open window, smaller into armour   // 0.97.55: one decimal at most (a Warded shield refills by fractions, so what got past it showed 7.428571…)
  if (!opt('damageNumbers')) return;
  G.texts.push({ x, y, vx: fxRand(-20, 20), vy: -70, life: 0.75, max: 0.75, text: String(Math.round(amount * 10) / 10), color: color || (crit ? '#ffd84d' : '#ffffff'), size: crit ? Math.max(28, size || 0) : size || 18 });
}
// Gameplay code must not truncate these arrays directly: it can run inside their own
// update loops, whose in-place compaction (arr.length = w) would then re-extend the array
// with holes and crash the next pass. Requests are applied between passes by flushClears().
function clearHostiles(rings = true) { G.clearReq = (G.clearReq || 0) | (rings ? 3 : 1); }
function flushClears() {
  if (!G.clearReq) return;
  G.projectiles.length = 0; G.hazards.length = 0; G.firePools.length = 0; G.zones.length = 0;
  if (G.clearReq & 2) G.rings.length = 0;
  if (G.echoLines) G.echoLines.length = 0;   // 0.97.32
  G.clearReq = 0;
}
const mateTurn = () => !!G.coop && G.coop.cur !== (G.coop.local || 0);   // HD-099: the partner's hits do not stop or shake your screen
function shake(a) { G.trauma = Math.min(1, G.trauma + (mateTurn() ? a * 0.3 : a)); }
// Small hit-stops share a budget per short window, so a dash through a crowd (many hits and
// kills on consecutive steps) does not chain dozens of pauses into a felt freeze.
// Big moments (>= 0.1 s: boss death, player death) always play in full.
function hitstop(s) {
  if (mateTurn()) return;
  if (s < 0.1) {
    const F = CONFIG.feel;
    if (G.clock - (G.hsWindow || -1e9) > F.hitstopWindow) { G.hsWindow = G.clock; G.hsSpent = 0; }
    s = Math.min(s, F.hitstopBudget - G.hsSpent);
    if (s <= 0.002) return;
    G.hsSpent += Math.max(0, s - Math.max(0, G.hitstop));
  }
  G.hitstop = Math.max(G.hitstop, s);
}
function banner(text, sub, dur = 1.6) { G.banner = { text, sub, t: 0, dur }; }
function toast(text) { G.toasts.push({ text, t: 0, dur: 2.2 }); if (G.toasts.length > 4) G.toasts.shift(); }

function updateFx(dt) {
  let w = 0;
  for (const p of G.particles) {
    p.life -= dt; if (p.life <= 0) continue;
    if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
    if (p.grav) p.vy += p.grav * dt;
    if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; }
    G.particles[w++] = p;
  }
  G.particles.length = w;
  w = 0;
  for (const t of G.texts) { t.life -= dt; if (t.life <= 0) continue; t.x += t.vx * dt; t.y += t.vy * dt; t.vy *= Math.exp(-3 * dt); G.texts[w++] = t; }
  G.texts.length = w;
  w = 0;
  for (const g of G.ghosts) { g.life -= dt; if (g.life > 0) G.ghosts[w++] = g; }
  G.ghosts.length = w;
  w = 0;
  for (const c of G.corpses) { c.t += dt; if (c.t < c.life) G.corpses[w++] = c; }
  G.corpses.length = w;
}

