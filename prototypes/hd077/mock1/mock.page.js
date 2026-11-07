// HD-077 mockups: option hooks on top of aud.page.js (load after it). Nothing in src/ changes; every option is a draw-order or blend change
// applied while one still frame is rendered, plus two colour swaps copied from 16w / 09_combat.
(() => {
  const A = window.AUD, M = window.MOCK = { floorTop: false, shotsTop: false, bondRgb: null };
  // drawWorld (16h, 0.97.87) with two switches: foe floor telegraphs after the player's floor marks; foe shots and aim lines after particles and numbers
  window.drawWorld = function (alpha) {
    drawBackdrop(); drawDoors(); drawFountain(); drawShrine(); drawForgeObj(); drawFires();
    const foeFloor = () => { drawZones(); drawFirePools(); drawShaftPools(); drawSpawns(); drawHazardsAndRings(alpha); drawBossTelegraphs(alpha); drawGroundTelegraphs(alpha); drawEchoes(); };
    const plFloor = () => { if (G.tal) drawTalentGround(alpha); drawRunes(); drawRunePreview(); if (G.variant) drawVariantFx(alpha); };
    if (M.floorTop) { plFloor(); foeFloor(); } else { foeFloor(); plFloor(); }
    drawPickups(alpha); drawAimMarker(alpha); drawEntities(alpha);
    if (G.variant) drawNoParryMarks(alpha);
    drawShaftBeams();
    if (M.shotsTop) { drawArrows(alpha); drawParticles(); drawTexts(); drawLineTelegraphs(alpha); drawProjectiles(alpha); }
    else { drawLineTelegraphs(alpha); drawProjectiles(alpha); drawArrows(alpha); drawParticles(); drawTexts(); }
    drawScreenOverlays();
  };
  // Blood Bond (16w) with its colour as a parameter: today red 255,92,110 / 255,190,196; the HD-076 alternative violet 150,120,255 / 217,184,255
  const bondCol = () => M.bondRgb || ['255,92,110', '255,190,196'];
  window.tellBondBrand = function (p, x0, y0, alpha) {
    const [RGB, HOT] = bondCol(), a = G.allies[0], h = tellBondAgo(p), on = h < TELL_FLASH, k = on ? 1 - h / TELL_FLASH : 0;
    for (const [x, y, r] of [[x0, y0, p.r + 12], [ix(a, alpha), iy(a, alpha), a.r + 12]]) {
      ctx.save(); ctx.setLineDash([9, 6]); tellEll(x, y + 2, r); tellStroke(2.6, `rgba(${RGB},0.85)`); ctx.restore();
      if (on) { tellAdd(() => glow(x, y + 2, r + 16, RGB, 0.9 * k)); tellEll(x, y + 2, r + 3); tellStroke(3, `rgba(${HOT},${k})`); }
    }
  };
  window.tellBondFlash = function (p, x, y) {
    const [RGB, HOT] = bondCol(), h = tellBondAgo(p); if (h >= TELL_FLASH) return;
    const al = G.allies[0], x0 = x, y0 = y - 26, x1 = ix(al, 1), y1 = iy(al, 1) - 20, a = 1 - h / TELL_FLASH, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) { const u = i / 8, e = i === 0 || i === 8 ? 0 : i % 2 ? 7 : -7; i ? ctx.lineTo(x0 + (x1 - x0) * u + nx * e, y0 + (y1 - y0) * u + ny * e) : ctx.moveTo(x0, y0); }
    tellStroke(3, `rgba(${HOT},${a})`); tellAdd(() => glow(x1, y1, 26, RGB, 0.9 * a));
  };
  // kill burst in a neutral colour: recolour the particles a kill just made (ring + dots in the foe's colour) -> bone white
  A.neutralKill = (foeColor, to = '#efe6d6') => { for (const q of G.particles) if (q.color === foeColor && (q.type === 'ring' || q.type === 'dot' || q.type === 'spark')) q.color = to; };

  // one still: 1:1 (device px of the real frame) or zoom (the world re-drawn at zoom x in logical units, never scaled up)
  // spec: { off: [groups], blend: { group, a } }   blend = the frame without that group, then the frame with it at alpha a
  const cvs = () => document.getElementById('game');
  function frameTo(zoom, win, off) {
    const np = G.particles.length; G.trauma = 0; G.hurtFlash = 0; A.setOff(off);
    if (zoom === 1) { HD.renderOnce(); G.particles.length = np; const g = A.grab(win).d, c = document.createElement('canvas'); c.width = g.width; c.height = g.height; c.getContext('2d').putImageData(g, 0, 0); return c; }
    const S = View.scale * View.dpr * zoom, cv = cvs();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(S, 0, 0, S, -win.x * S, -win.y * S);
    ctx.save(); ctx.beginPath(); ctx.rect(win.x, win.y, win.w, win.h); ctx.clip(); ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x, win.y, win.w, win.h);
    try { drawWorld(1); } finally { ctx.restore(); G.particles.length = np; }
    const o = document.createElement('canvas'); o.width = Math.round(win.w * S); o.height = Math.round(win.h * S);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return o;
  }
  A.shot = (win, zoom, spec = {}) => {
    const off = spec.off || [];
    let c = frameTo(zoom, win, off);
    if (spec.blend) {
      let without;
      if (spec.blend.group === 'BIG') { const keep = G.particles; G.particles = keep.filter(q => !A.isBig(q)); try { without = frameTo(zoom, win, off); } finally { G.particles = keep; } }
      else without = frameTo(zoom, win, off.concat([spec.blend.group]));
      const withIt = c;
      c = document.createElement('canvas'); c.width = withIt.width; c.height = withIt.height; const x = c.getContext('2d');
      x.drawImage(without, 0, 0); x.globalAlpha = spec.blend.a; x.drawImage(withIt, 0, 0);
    }
    return c.toDataURL('image/png');
  };
})();
(() => {
  const A = window.AUD, M = window.MOCK;
  // the big bursts: Special / slam / blast rings (width >= 6, or the stacked "wall of light" >= 4 with a big radius), side-view pillars, heavy smears
  A.isBig = q => q.type === 'pillar' || (q.type === 'ring' && (q.width >= 6 || q.r1 >= 60)) || (q.type === 'slash' && q.heavy) || q.type === 'frostnova';
  // Rain Cloak options (16w tellRain with the look switched): 'T' today; 'A' feet rim only; 'B' the circle in rain colour, no white, no fill; 'C' B + a dashed inner edge
  M.rain = null;
  const realRain = window.tellRain;
  window.tellRain = function (p, x, y) {
    if (!M.rain) return realRain(p, x, y);
    const R = RC(); let under = false;
    for (const q of G.rains || []) {
      if (q.t >= R.delay + R.duration) continue;
      const inside = dist(q.x, q.y, p.x, p.y) <= R.radius; under = under || inside;
      if (M.rain === 'B' || M.rain === 'C') { circlePath(ctx, q.x, q.y, R.radius); tellStroke(inside ? 2.6 : 2, `rgba(${TELL_RAIN},${inside ? 0.85 : 0.7})`); }
      if (M.rain === 'C' && inside) { ctx.save(); ctx.setLineDash([6, 8]); circlePath(ctx, q.x, q.y, R.radius - 7); tellStroke(1.6, `rgba(${TELL_RAIN},0.7)`); ctx.restore(); }
    }
    if (under) tellRim(x, y, p.r + 9, TELL_RAIN, 0.95, 2.5);
  };
})();
