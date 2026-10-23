// --- enemy drawing: art scale, weapon tips, the body (side-view art, 16k-16s), tints, corpses ---

const ART_SCALE = { thorn: 1.2, swarmer: 1.15, bonecaller: 1.1, warden: 1.1, kiln: 1.15, flarecaster: 1.15, thrall: 1.1, stoker: 1.1 };   // visual only; hitboxes unchanged
// Side view: where a weapon tip is drawn, in world px from the entity's ground point (0.89).
// Drawing code calls markMuzzle at the bow tip / ladle pot; shots and their aim lines start
// there visually (gameplay still uses the ground point). Stale after 0.25 s.
let PROFILE_BASE = null;
function markMuzzle(e, lx, ly, key = 'muzzle') {   // 0.97.57: key names a second point (the Kiln's chimneys: chimL / chimR)
  if (!PROFILE_BASE || typeof DOMPoint === 'undefined') return;
  const pt = PROFILE_BASE.inverse().multiply(ctx.getTransform()).transformPoint(new DOMPoint(lx, ly));
  e[key] = { x: pt.x, y: pt.y, at: G.time };
}
const freshMuzzle = (e, key = 'muzzle') => e[key] && G.time - e[key].at < 0.25 ? e[key] : null;
function drawEnemyBody(e) {
  PROFILE_BASE = ctx.getTransform();
  const sc = ART_SCALE[e.type];
  if (sc) ctx.scale(sc, sc);
  FOE_SKIN = e.skin || null; FOE_SKIN_TYPE = e.type;   // crypt foes in later biomes: recoloured (11d)
  ctx.save();
  const side = PROFILE_ART[e.type];   // every foe, boss and boss part has side-view art (16k-16s)
  if (side) { ctx.globalAlpha *= profileOcclusion(e); side(e); }
  ctx.restore();
  FOE_SKIN = null;
}
// Silhouette tint (hit flash, frost, burn, dying): render the body offscreen, colour it, composite.
// 0.97.27: back from the outline fill of 0.97.25 (Maciej: visible pixel steps on the edges); exact, but one offscreen pass per tinted body.
const tintCanvas = document.createElement('canvas'), tintCtx = tintCanvas.getContext('2d');
// Side view (0.90): the real outline of a body, so burn flames and frost crystals sit on it
// instead of on a circle. The body is drawn small into a scratch canvas and scanned column by
// column (top / bottom of the opaque pixels), refreshed every 0.1 s per foe. World px, from e.x/e.y.
const SIL_N = 96, silCanvas = document.createElement('canvas'); silCanvas.width = silCanvas.height = SIL_N;
const silCtx = silCanvas.getContext('2d', { willReadFrequently: true });
function bodySilhouette(e) {
  if (e._sil && Math.abs(AT - e._sil.at) < 0.1) return e._sil;
  const half = Math.ceil(Math.max(e.r * 2.6 + 16, y0Top(e) + 24)), k = SIL_N / (half * 2), cols = [];
  const main = ctx; ctx = silCtx; silDrawing = true;
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, SIL_N, SIL_N);
    ctx.setTransform(k, 0, 0, k, half * k, half * k);
    const fl = e.flash; e.flash = 0; drawEnemyBody(e); e.flash = fl;
  } finally { ctx = main; silDrawing = false; }
  const d = silCtx.getImageData(0, 0, SIL_N, SIL_N).data;
  for (let cx = 0; cx < SIL_N; cx++) {
    let top = -1, bot = -1;
    for (let cy = 0; cy < SIL_N; cy++) if (d[(cy * SIL_N + cx) * 4 + 3] > 140) { if (top < 0) top = cy; bot = cy; }
    if (top >= 0) cols.push({ x: (cx + 0.5) / k - half, top: top / k - half, bot: (bot + 1) / k - half });
  }
  e._sil = { at: AT, cols };
  return e._sil;
}
let silDrawing = false;   // 0.97.25: profileOcclusion() ignores the player while the outline is drawn (a see-through body left no outline for flames / crystals)
const y0Top = e => sideArtOn(e) ? -profileTopY(e, 0) : 0;
// n roots spread over the outline's top edge (skipping the thin ends), with the outward normal.
function silhouetteRoots(e, n, inset = 0.1) {
  const c = bodySilhouette(e).cols, out = [];
  if (c.length < 4) return out;
  for (let i = 0; i < n; i++) {
    const j = Math.round(lerp(c.length * inset, c.length * (1 - inset) - 1, n === 1 ? 0.5 : i / (n - 1)));
    const a = c[Math.max(0, j - 2)], b = c[Math.min(c.length - 1, j + 2)], m = c[j];
    const nx = b.top - a.top, ny = -(b.x - a.x), l = Math.hypot(nx, ny) || 1;
    out.push({ x: m.x, y: m.top, bot: m.bot, nx: nx / l, ny: ny / l });
  }
  return out;
}
function drawTinted(e, x, y, color, alpha, style, sc = Math.min(2, View.scale * View.dpr)) {
  if (alpha <= 0.01) return;
  const r = paintTint(tintCanvas, tintCtx, e, y, color, style, sc, true);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.drawImage(tintCanvas, 0, 0, r.S, r.S, x - r.half, y - r.half, r.half * 2, r.half * 2);
  ctx.restore();
}
// The body drawn into cv at scale sc and coloured (source-atop); returns the box: S device px for 2 * half world px.
function paintTint(cv, g, e, y, color, style, sc, grow) {
  const half = Math.ceil(Math.max(e.r * 2.6 + 16, sideArtOn(e) ? y - profileTopY(e, y) + 24 : 0)), S = Math.ceil(half * 2 * sc);   // tall side-view bodies need a taller box
  if (cv.width < S || (!grow && cv.width > S * 1.5)) { cv.width = S; cv.height = S; }
  const main = ctx;
  ctx = g;
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, S, S);
    ctx.setTransform(sc, 0, 0, sc, half * sc, half * sc);
    drawEnemyBody(e);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-atop';
    if (style === 'frost' && sideArtOn(e)) {   // side view: rime, pale at the top of the body, bluer below
      const gr = ctx.createLinearGradient(0, (half - y0Top(e)) * sc, 0, S); gr.addColorStop(0, '#f4fdff'); gr.addColorStop(1, '#7cc2f0'); ctx.fillStyle = gr;
    } else if (style === 'burn' && sideArtOn(e)) {   // side view: the heat glows up from below
      const gr = ctx.createLinearGradient(0, S, 0, (half - y0Top(e)) * sc); gr.addColorStop(0, '#ffb040'); gr.addColorStop(1, '#ff4a1a'); ctx.fillStyle = gr;
    } else ctx.fillStyle = color;
    ctx.fillRect(0, 0, S, S);
    ctx.globalCompositeOperation = 'source-over';
  } finally { ctx = main; }
  return { S, half };
}
// 0.97.28 (#83, Maciej's benches: the exact tint costs on big bodies: Kiln JS p95 1.5 -> 11 ms at 238 Hz, 2560x1440): how the
// frost / burn tint is made, chosen by CONFIG.perf.tintMode (the Lab can override it to compare on one PC):
// 'exact' every frame at full resolution (0.97.24); 'cached' redrawn per foe at most tintHz times a second (exact pixels,
// the pose may lag up to 1/tintHz s); 'half' the offscreen body at tintHalf of the resolution (softer edge); 'cachedHalf' both.
// Hit flash and dissolving corpses always stay exact.
const TINT_MODES = ['exact', 'cached', 'half', 'cachedHalf'];
const tintCache = new Map(), tintFree = [];
let tintSweepAt = 0;
const tintMode = () => (G.lab && G.lab.opts.tint) || CONFIG.perf.tintMode;
function drawStatusTint(e, x, y, color, alpha, style) {
  const mode = tintMode(), P = CONFIG.perf;
  const sc = Math.min(2, View.scale * View.dpr) * (mode === 'half' || mode === 'cachedHalf' ? P.tintHalf : 1);
  if (mode !== 'cached' && mode !== 'cachedHalf') { drawTinted(e, x, y, color, alpha, style, sc); return; }
  if (alpha <= 0.01) return;
  let c = tintCache.get(e);
  if (!c) { c = tintFree.pop(); if (!c) { const cv = document.createElement('canvas'); c = { cv, g: cv.getContext('2d') }; } c.at = -1e9; tintCache.set(e, c); }
  c.used = AT;
  if (AT - c.at >= 1 / P.tintHz || AT < c.at || c.style !== style || c.sc !== sc) {
    const r = paintTint(c.cv, c.g, e, y, color, style, sc, false);
    c.S = r.S; c.half = r.half; c.at = AT; c.style = style; c.sc = sc; RunLog.tintPaint();
  }
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.drawImage(c.cv, 0, 0, c.S, c.S, x - c.half, y - c.half, c.half * 2, c.half * 2);
  ctx.restore();
}
function sweepTintCache() {   // foes no longer tinted (or gone) give their canvas back; a few are kept for reuse
  if (Math.abs(AT - tintSweepAt) < 0.5) return;
  tintSweepAt = AT;
  for (const [e, c] of tintCache) if (AT - c.used > 0.5 || AT < c.used) { tintCache.delete(e); if (tintFree.length < 6) tintFree.push(c); }
}
// Killed enemies dissolve for a moment instead of vanishing.
function drawCorpses() {
  sweepTintCache();   // 0.97.28: once per frame, from the world draw
  for (const c of G.corpses) {
    const k = c.t / c.life, e = c.e;
    ctx.save(); ctx.globalAlpha = (1 - k) * 0.8; ctx.translate(e.x, e.y);
    const s = 1 + 0.25 * k; ctx.scale(s, s);
    drawEnemyBody(e);
    ctx.restore();
    if (k < 0.5) drawTinted(e, e.x, e.y, '#ffffff', (0.5 - k) * 1.5);
  }
}

function drawEnemy(e, x, y) {
  if (e.affixes) drawAffixGround(e, x, y);   // 0.97.23: Anointed rings at the feet (16t)
  drawStatusGround(e, x, y);
  drawStatusBack(e, x, y);
  ctx.save(); ctx.translate(x, y);
  if (e.age < 0.18) { const s = Math.max(0.01, easeOutBack(e.age / 0.18)); ctx.scale(s, s); }
  drawEnemyBody(e);
  ctx.restore();
  if (e.flash > 0) drawTinted(e, x, y, '#ffffff', clamp(e.flash / CONFIG.feel.enemyFlash, 0, 1) * 0.85);
  else if (e.slow && ART_DETAIL) drawStatusTint(e, x, y, '#cdf0ff', 0.42, 'frost');   // crystals keep it readable in crowds; 0.97.28: drawStatusTint (tint mode)
  else if (e.burn && ART_DETAIL) drawStatusTint(e, x, y, '#ff7a2a', 0.16 + 0.06 * Math.sin(AT * 12 + e.id), 'burn');
  drawStatusFx(e, x, y);
  if (e.affixes) drawAffixFront(e, x, y);   // 0.97.23: shield, glyphs, Mortar tell (16t)
  if (e.hp < e.maxHp && !e.def.boss && !(G.duel && e.type === 'champion')) {   // the duel has its own bar at the top
    const w = Math.max(26, e.r * 2), h = 4, bx = x - w / 2, by = sideArtOn(e) ? profileTopY(e, y) - 10 : y - e.r - 14;
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
    ctx.fillStyle = e.type === 'elite' ? '#ffb347' : '#ff4d5e'; ctx.fillRect(bx, by, w * clamp(e.hp / e.maxHp, 0, 1), h);
  }
  if (e.state === 'stagger') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = AT * 6 + i * TAU / 3;
      ctx.fillStyle = 'rgba(255,230,140,0.8)';
      circlePath(ctx, x + Math.cos(a) * 10, (sideArtOn(e) ? profileTopY(e, y) + 2 : y - e.r - 4) + Math.sin(a) * 3, 1.8); ctx.fill();
    }
    ctx.restore();
  }
}

