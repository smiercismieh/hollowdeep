// --- the class look (0.97.81, decision 019 interim + Maciej's picks of 2026-11-01, HD-056 / HD-020) ------------------------------
// ONE figure function, drawLookPlayer, drawn by drawPlayer in a run and by the hub class card (one source of truth).
// Look per variant (LOOKS): class palette + glow (Duelist steel, Ranger sage, Occultist ink; glow ice white / seafoam / violet), the eye and rune glints
// in the class glow; Blade the sallet helm, Maul the great helm (+12% body), every bow the quiver, Shade the plain hood; the Occultist's own look per
// variant since 0.97.89 (HD-086): Staff Shards, Glyphs Rune stones, Binder Horns + Heavy chain (see LOOK_SHARDS). Every Duelist (D1): a darker steel, a belt, a pauldron under the sword arm. The Duelist's arms (A3): the sword hand travels a wider, flatter path
// in front of the chest (the fist no longer rests on the face; the blade angles are the game's), the Maul is held in both hands. Shade draws both daggers,
// the hands alternating (prototype B). 0.97.82 (HD-060): arms and weapons from the rig (16v). Drawing only: nothing here touches G.rng, gameplay or the resume state.
// The hands, dash ghosts and weapon effects stay cyan. Prototype history: prototypes/classcard.inject.js.
const LOOK_PAL = {
  melee: { cloak: ['#d6deee', '#8e9cba', '#46536f', '#1b2337'], hood: ['#eef2fa', '#a9b6cf', '#47556f'], tat: ['rgba(90,108,150,0.95)', 'rgba(60,78,120,0)'],
    fold: 'rgba(12,18,36,0.5)', rim: 'rgba(255,255,255,0.45)', sleeve: '#5f6f92', acc: ['#9fb6ff', '#3f63c9', '#1c2f6e'], acc2: '#eef2fa', metal: ['#c9d3e6', '#7d8aa6', '#39445e'] },
  ranged: { cloak: ['#e8f0dc', '#a6ba92', '#566f50', '#212e23'], hood: ['#f0f6e6', '#97af87', '#3b5140'], tat: ['rgba(110,140,100,0.95)', 'rgba(80,110,75,0)'],
    fold: 'rgba(20,35,20,0.45)', rim: 'rgba(245,255,235,0.5)', sleeve: '#718b66', acc: ['#c08a5c', '#8a5a36', '#4a2e1a'], acc2: '#efe6cf', metal: ['#ffffff', '#d8d2c0', '#857c66'] },
  magic: { cloak: ['#bdbbee', '#5b57aa', '#29245e', '#0d0a25'], hood: ['#c8c4f2', '#504b9d', '#1a1644'], tat: ['rgba(70,64,150,0.95)', 'rgba(45,40,110,0)'],
    fold: 'rgba(4,3,20,0.55)', rim: 'rgba(210,205,255,0.5)', sleeve: '#3f3a84', acc: ['#e9e3d2', '#bdb49c', '#6e6652'], acc2: '#ece6d4', metal: ['#ffffff', '#cfd2e6', '#6b6f8e'] },
};
const LOOK_GLOW = { melee: { base: '170,200,255', mote: '220,234,255' }, ranged: { base: '70,225,175', mote: '160,255,215' }, magic: { base: '135,95,255', mote: '196,166,255' } };
const CLASS_RGB = { melee: '170,200,255', ranged: '70,225,175', magic: '135,95,255' };   // the class colour = its glow (hub card bar, tint, weapon sign)
let LOOK_RUNE = '120,240,255', SLEEVE = null;   // the accent of the figure being drawn; the arm colour (limbStroke swaps the cyan arm for it)

function lookPoly(pts) { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); }
function lookGrad(x0, y0, x1, y1, cs) { const g = ctx.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; }
function lookAdd(f) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); }
function lookEye(x, y, t, rx = 1.8, ry = 1.8) {
  const blink = (t % 4.3) < 0.1 ? 0.25 : 1;
  ctx.globalCompositeOperation = 'lighter'; glow(x - 0.5, y, 8, LOOK_RUNE, 0.6); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#f4ffff'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry * blink, 0, 0, TAU); ctx.fill();
}
function lookFace(E) {   // the hood's face: a void, the near eye, a fainter far one (in the class accent)
  const { r, t } = E;
  ctx.beginPath(); ctx.ellipse(r * 0.34, -r * 0.84, r * 0.16, r * 0.23, 0.15, 0, TAU); ctx.fillStyle = '#03121c'; ctx.fill();
  const blink = (t % 4.3) < 0.1 ? 0.25 : 1;
  lookEye(r * 0.42, -r * 0.88, t);
  ctx.fillStyle = `rgba(${LOOK_RUNE},0.55)`; ctx.beginPath(); ctx.ellipse(r * 0.28, -r * 0.86, 1.2, 1.2 * blink, 0, 0, TAU); ctx.fill();
}
const LOOK_SALLET = {
  hood(E) { const { r } = E; return [[r * 0.58, -r * 0.92], [r * 0.5, -r * 0.62], [r * 0.12, -r * 0.52], [-r * 0.3, -r * 0.58], [-r * 0.8, -r * 0.6], [-r * 0.56, -r * 1.02], [-r * 0.06, -r * 1.36], [r * 0.4, -r * 1.22]]; },
  hoodCols: P => P.metal,
  face(E) {
    const { r } = E;
    lookPoly([[r * 0.16, -r * 0.96], [r * 0.6, -r * 0.98], [r * 0.6, -r * 0.84], [r * 0.16, -r * 0.82]]); ctx.fillStyle = '#05101a'; ctx.fill();
    lookEye(r * 0.44, -r * 0.9, E.t, 2.4, 1.1);
    ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 1.06); ctx.quadraticCurveTo(-r * 0.05, -r * 1.42, r * 0.42, -r * 1.16); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2; ctx.stroke();
  },
};
const LOOK_GREATHELM = {
  hoodPoly: true,
  hood(E) { const { r } = E; return [[r * 0.56, -r * 0.6], [r * 0.6, -r * 1.02], [r * 0.54, -r * 1.36], [r * 0.08, -r * 1.42], [-r * 0.44, -r * 1.38], [-r * 0.6, -r * 1.0], [-r * 0.56, -r * 0.6], [0, -r * 0.54]]; },
  hoodCols: P => P.metal,
  face(E) {
    const { r } = E;
    lookPoly([[r * 0.14, -r * 1.0], [r * 0.62, -r * 1.02], [r * 0.62, -r * 0.9], [r * 0.14, -r * 0.88]]); ctx.fillStyle = '#05101a'; ctx.fill();
    lookPoly([[r * 0.4, -r * 0.9], [r * 0.48, -r * 0.9], [r * 0.48, -r * 0.66], [r * 0.4, -r * 0.66]]); ctx.fill();
    lookEye(r * 0.5, -r * 0.95, E.t, 2.4, 1.0);
    ctx.beginPath(); ctx.moveTo(-r * 0.44, -r * 1.34); ctx.lineTo(r * 0.5, -r * 1.32); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
  },
};
const LOOK_QUIVER = {
  back(E, P) {
    const { r } = E;
    ctx.save(); ctx.translate(-r * 0.42, -r * 0.42); ctx.rotate(-0.42);
    for (let i = 0; i < 3; i++) {
      const ax = (i - 1) * r * 0.11, top = -r * (1.3 + (i % 2) * 0.12);
      ctx.beginPath(); ctx.moveTo(ax, -r * 0.7); ctx.lineTo(ax, top + r * 0.1); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#c9a77c'; ctx.lineWidth = 1.2; ctx.stroke();
      lookPoly([[ax, top], [ax + r * 0.12, top + r * 0.3], [ax, top + r * 0.22], [ax - r * 0.12, top + r * 0.3]]); ctx.fillStyle = i === 1 ? `rgb(${LOOK_RUNE})` : P.acc2; ctx.fill(); outline(1);
    }
    roundRectPath(ctx, -r * 0.2, -r * 0.82, r * 0.4, r * 1.3, r * 0.12); ctx.fillStyle = lookGrad(-r * 0.2, 0, r * 0.2, 0, P.acc); ctx.fill(); outline(1.7);
    for (const by of [-r * 0.66, r * 0.28]) { ctx.beginPath(); ctx.moveTo(-r * 0.2, by); ctx.lineTo(r * 0.2, by); ctx.strokeStyle = P.acc2; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.restore();
  },
  overCloak(E, P) {
    const { r } = E;
    ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.5); ctx.quadraticCurveTo(r * 0.1, -r * 0.05, -r * 0.42, r * 0.28);
    ctx.lineWidth = 4.4; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = P.acc[1]; ctx.stroke();
  },
};
// --- the Occultist's own look per variant (0.97.89, HD-086; Maciej's picks 2026-11-10, prototypes/hd086/): Staff Shards, Glyphs Rune stones, Binder Horns +
// Heavy chain. At rest the weapon and the near arm cover the front of the torso, so each look lives on the head, the back and the hem. Every dangling part
// reads E.drag (signed, sprung: lookDrag), never the unsigned E.trail, so it swings forward when the figure backpedals (Maciej's prototype-2 note).
const LOOK_IRON = ['#c3c9de', '#6c7592', '#262b40'], LOOK_STONE = ['#a9a4b8', '#6a6578', '#2e2a38'];
function lookFill(pts, fill, lw = 1.2, smooth = false) { if (smooth) smoothShape(ctx, pts); else lookPoly(pts); ctx.fillStyle = fill; ctx.fill(); if (lw) outline(lw); }
const lookS = (r, a) => a.map(([x, y]) => [x * r, y * r]);
function lookSpark(x0, y0, x1, y1, a) {   // a jagged violet arc between two points (inside lookAdd)
  glow((x0 + x1) / 2, (y0 + y1) / 2, 6, LOOK_RUNE, a * 0.7);
  ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.lineTo(lerp(x0, x1, 0.35) - 1.2, lerp(y0, y1, 0.35) - 1.2); ctx.lineTo(lerp(x0, x1, 0.65) + 1.2, lerp(y0, y1, 0.65) + 1.0); ctx.lineTo(x1, y1); ctx.stroke();
}
// iron links along a polyline: a FIXED count laid by arc length (a count from the segment lengths made a swinging chain gain and lose links: HD-086 2c)
function lookChain(pts, link, n) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1];
  for (let j = 0; j < n; j++) {
    const d = (j + 0.5) / n * tot; let i = 1; while (i < pts.length - 1 && L[i] < d) i++;
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], u = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
    ctx.save(); ctx.translate(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
    if (j % 2 === 0) { ctx.beginPath(); ctx.ellipse(0, 0, link * 0.62, link * 0.42, 0, 0, TAU); ctx.lineWidth = link * 0.95; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = link * 0.45; ctx.strokeStyle = LOOK_IRON[0]; ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(-link * 0.6, 0); ctx.lineTo(link * 0.6, 0); ctx.lineCap = 'round'; ctx.lineWidth = link; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = link * 0.48; ctx.strokeStyle = '#9aa3bf'; ctx.stroke(); }
    ctx.restore();
  }
}
function lookShackle(x, y, R) { ctx.beginPath(); ctx.arc(x, y, R, -0.3, Math.PI * 1.3); ctx.lineCap = 'round'; ctx.lineWidth = R * 0.95 + 1.6; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = R * 0.5; ctx.strokeStyle = LOOK_IRON[0]; ctx.stroke(); }
function lookRuneStone(x, y, s, t, ph) {   // a dark stone with a lit carved glyph (Glyphs' traps)
  lookFill([[x - s, y - s * 0.6], [x - s * 0.3, y - s * 1.1], [x + s * 0.8, y - s * 0.8], [x + s, y + s * 0.4], [x + s * 0.2, y + s * 1.1], [x - s * 0.9, y + s * 0.7]], lookGrad(x - s, y - s, x + s, y + s, LOOK_STONE), 1.1, true);
  lookAdd(() => glow(x, y, s * 1.4, LOOK_RUNE, 0.3));
  const g = s * 0.55; ctx.strokeStyle = `rgba(214,196,255,${0.75 + 0.2 * Math.sin(t * 3 + ph)})`; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - g); ctx.lineTo(x + g * 0.7, y); ctx.lineTo(x, y + g); ctx.lineTo(x - g * 0.7, y); ctx.closePath(); ctx.moveTo(x - g, y); ctx.lineTo(x + g, y); ctx.stroke();
}
function lookHorn(r, dx, dy, col) {   // Binder's bone horn, sweeping back from the hood
  ctx.save(); ctx.translate(dx, dy);
  lookFill(lookS(r, [[0.06, -1.14], [-0.16, -1.36], [-0.46, -1.6], [-0.86, -1.62], [-1.06, -1.44], [-0.86, -1.5], [-0.52, -1.42], [-0.26, -1.22], [-0.12, -1.06]]), col, 1.1, true);
  ctx.strokeStyle = 'rgba(90,78,58,0.85)'; ctx.lineWidth = 0.7;
  for (const [x, y] of [[-0.16, -1.24], [-0.36, -1.42], [-0.6, -1.54]]) { ctx.beginPath(); ctx.moveTo(x * r, y * r - 2); ctx.lineTo(x * r + 1.2, y * r + 1.4); ctx.stroke(); }
  ctx.restore();
}
const lookHoodRound = E => { const { r, sway } = E; return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]]; };
const lookRobeKnee = E => { const { r, trail, hw } = E; return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hw(0)], [r * 0.12, r * 0.74 + hw(1)], [-r * 0.16, r * 0.62 + hw(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hw(3)], [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]]; };
const lookRobeFloor = E => { const { r, trail, hw } = E; return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.56, r * 0.82 + hw(0)], [r * 0.2, r * 0.9 + hw(1)], [-r * 0.2, r * 0.86 + hw(2)], [-r * 0.66 - trail * 0.35, r * 0.94 + hw(3)], [-r * 0.78 - trail * 0.5, r * 0.5], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]]; };
const LOOK_SHARDS = {   // Staff: a round hood, a studded shoulder mantle, a knee robe; three iron shards float behind the head and the back, a faint spark chains them
  tatters: 2, cloak: lookRobeKnee, hood: lookHoodRound,
  overCloak(E, P) {
    const { r, trail } = E;
    lookFill(lookS(r, [[-0.02, -0.66], [0.4, -0.5], [0.56, -0.12], [0.3, -0.04], [-0.1, -0.02], [-0.5, 0.02], [-0.8 - trail * 0.02, -0.02], [-0.62, -0.42], [-0.34, -0.6]]), lookGrad(0, -r * 0.6, 0, 0, [P.cloak[1], P.cloak[2], P.cloak[3]]), 1.6, true);
    lookFill(lookS(r, [[0.0, -0.66], [0.36, -0.52], [0.46, -0.3], [0.1, -0.24], [-0.36, -0.26], [-0.62, -0.3], [-0.5, -0.52], [-0.28, -0.64]]), lookGrad(0, -r * 0.66, 0, -r * 0.24, [P.hood[1], P.hood[2]]), 1.3, true);
    for (const [x, y] of [[0.36, -0.12], [0.02, -0.06], [-0.4, -0.04]]) { circlePath(ctx, x * r, y * r, 1.2); ctx.fillStyle = LOOK_IRON[0]; ctx.fill(); outline(0.8); }
  },
  back(E) {
    const { r, t } = E, sw = Math.sin(t * 3) * 2 + E.drag * 0.25;
    const sh = [[-1.0, -1.58, -0.5], [-1.42, -1.12, -1.0], [-1.32, -0.62, -1.45]].map(([x, y, a], i) => [x * r - sw * 0.6, y * r + Math.sin(t * 2.2 + i * 1.9) * 1.2, a]);
    lookAdd(() => { sh.forEach(([x, y]) => glow(x, y, 6, LOOK_RUNE, 0.4)); for (let i = 0; i < 2; i++) lookSpark(sh[i][0], sh[i][1], sh[i + 1][0], sh[i + 1][1], 0.22 + 0.12 * Math.sin(t * 7 + i * 2)); });
    sh.forEach(([x, y, a]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); lookFill([[0, -6.4], [2.5, -0.8], [0, 5.2], [-2.5, -0.8]], lookGrad(-2.5, 0, 2.5, 0, LOOK_IRON), 1.3); ctx.restore(); });
  },
};
const LOOK_RUNESTONES = {   // Glyphs (no paper: the scroll is its weapon): a hood with a long drooping tip carrying a rune stone, three stones on cords at the back hip, a floor robe
  tatters: 2, cloak: lookRobeFloor,
  hood(E) {
    const { r, sway } = E, s = Math.sin(E.t * 3) * 2 + E.drag * 0.32, lift = Math.max(0, -E.drag) * 0.3;   // backpedalling swings the tip forward and lifts it
    return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.62 - sway, -r * 1.06], [-r * 1.0 - s * 1.5, -r * 1.22 - lift * 0.6],
      [-r * 1.3 - s * 1.9, -r * 1.0 - lift], [-r * 0.9 - s * 1.3, -r * 1.36 - lift * 0.6], [-r * 0.2, -r * 1.34], [r * 0.3, -r * 1.24]];
  },
  overHood(E) { const { r, t } = E, s = Math.sin(t * 3) * 2 + E.drag * 0.32, lift = Math.max(0, -E.drag) * 0.3; lookRuneStone(-r * 1.32 - s * 1.9, -r * 0.88 - lift, 3.4, t, 0); },
  overCloak(E) {
    const { r, t } = E;
    ctx.beginPath(); ctx.moveTo(-r * 0.66, r * 0.12); ctx.quadraticCurveTo(-r * 0.05, r * 0.22, r * 0.46, r * 0.08); ctx.lineCap = 'round'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3.8; ctx.stroke(); ctx.strokeStyle = '#3a2f5c'; ctx.lineWidth = 1.8; ctx.stroke();
    [[-0.56, 0.42, 0], [-0.38, 0.56, 1.3], [-0.2, 0.44, 2.6]].forEach(([x, len, ph]) => {
      const sw = Math.sin(t * 3 + ph) * 1.2 - E.drag * 0.4, x0 = x * r, y0 = r * 0.15, x1 = x0 + sw, y1 = y0 + len * r;
      ctx.strokeStyle = '#1a1033'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1 - 3); ctx.stroke();
      lookRuneStone(x1, y1, 2.8, t, ph);
    });
  },
};
const LOOK_HORNCHAIN = {   // Binder: bone horns sweeping back from the hood, ragged tatters, thick links round the waist, a long end hanging from the back hip with a shackle
  tatters: 5, cloak: lookRobeKnee, hood: lookHoodRound,
  overCloak2(E, P) { lookHorn(E.r, -2.2 - E.sway * 0.3, 1.2, P.acc[2]); },   // the far horn, behind the hood
  overHood(E, P) { lookHorn(E.r, -E.sway * 0.3, 0, lookGrad(0, -E.r * 1.6, 0, -E.r * 1.1, [P.acc[0], P.acc[1]])); },
  overCloak(E) {
    const { r, t } = E, sw = Math.sin(t * 3) * 1.4 - E.drag * 0.5;
    lookChain(lookS(r, [[-0.66, 0.06], [-0.26, 0.16], [0.16, 0.16], [0.46, 0.06]]), 3.8, 5);
    lookChain([[-r * 0.5, r * 0.12], [-r * 0.56 + sw * 0.4, r * 0.46], [-r * 0.62 + sw, r * 0.8]], 3.8, 3);
    lookShackle(-r * 0.62 + sw, r * 0.8 + 3.6, 3.1);
  },
};
// the signed, sprung drag of dangling parts (body units): + moving forward (parts stream back), - backpedalling (they swing forward); a damped spring so a
// part lags and overshoots a little when the direction flips. State in a WeakMap keyed by the figure, on the simulation clock (G.clock): nothing on G or
// the player, a tick drawn twice gets dt 0, a paused game holds still; the hub card's figure (a new object each frame, vx 0) gets 0.
const LOOK_DRAG = new WeakMap();
function lookDrag(p, vx, fx) {
  let S = LOOK_DRAG.get(p); if (!S) { LOOK_DRAG.set(p, S = { clk: G.clock, x: 0, v: 0 }); return 0; }
  const dt = clamp(G.clock - S.clk, 0, 0.05); S.clk = G.clock;
  const f = vx * fx, tgt = Math.sign(f) * Math.min(Math.abs(f), 700) * 0.035;
  if (dt > 0) { S.v += (70 * (tgt - S.x) - 10 * S.v) * dt; S.x += S.v * dt; }
  return S.x;
}
function lookBelt(E, P) {   // every Duelist (D1)
  const { r } = E;
  ctx.beginPath(); ctx.moveTo(-r * 0.58, r * 0.14); ctx.quadraticCurveTo(-r * 0.05, r * 0.22, r * 0.44, r * 0.1);
  ctx.lineWidth = 4.2; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#3a3245'; ctx.stroke();
  roundRectPath(ctx, r * 0.1, r * 0.08, r * 0.18, r * 0.15, 2); ctx.fillStyle = P.metal[1]; ctx.fill(); outline(1);
}
function lookPauldron(r, P) {   // every Duelist (D1): a plate on the sword shoulder, the arm comes out from under it
  ctx.save(); ctx.translate(r * 0.02, -r * 0.2); ctx.rotate(0.5);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.27, r * 0.18, 0, Math.PI * 1.02, Math.PI * 2.0); ctx.quadraticCurveTo(r * 0.05, r * 0.2, -r * 0.27, 0.5); ctx.closePath();
  ctx.fillStyle = lookGrad(0, -r * 0.18, 0, r * 0.15, P.metal); ctx.fill(); outline(1.6);
  ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * 0.18, r * 0.09, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}
const LOOK_DUEL = { overCloak2: lookBelt, pauldron: true };
// one look per variant id (null = the base weapon)
const LOOKS = {
  blade: { cls: 'melee', tatters: 3, ...LOOK_SALLET, ...LOOK_DUEL }, rogue: { cls: 'melee', ...LOOK_DUEL }, maul: { cls: 'melee', tatters: 2, bodyW: 1.12, ...LOOK_GREATHELM, ...LOOK_DUEL, twoHand: true },
  bow: { cls: 'ranged', tatters: 3, ...LOOK_QUIVER }, volley: { cls: 'ranged', tatters: 3, ...LOOK_QUIVER }, rain: { cls: 'ranged', tatters: 3, ...LOOK_QUIVER },
  staff: { cls: 'magic', ...LOOK_SHARDS }, glyphs: { cls: 'magic', ...LOOK_RUNESTONES }, summoner: { cls: 'magic', ...LOOK_HORNCHAIN },   // 0.97.89 (HD-086)
};
const lookOf = (w, v) => LOOKS[(v && LOOKS[v]) ? v : w] || LOOKS.blade;

// the body (the old drawWraithProfile with the look's hooks); since 0.97.82 the Duelist's and the Ranger's arms and weapons come from the rig (16v)
function drawLookProfile(p, x, y, vx, vy, sp, L, P) {
  const r = p.r, t = AT, a = p.aim, S = PROFILE_SCALE.player;
  const blade = G.weapon === 'blade', BP = blade ? bladeSidePose(p) : null;
  if (BP) rigQuakePose(p, BP);   // 0.97.82: the Maul's Quake strike (drawing only)
  const fx = lookFacing(p, Math.cos(BP ? BP.dir : a));   // 0.97.82: kept in a WeakMap (was p.sideFx)
  ctx.save(); ctx.translate(x, y); PLAYER_BASE = ctx.getTransform();
  ctx.save(); ctx.scale(S, S); profileShadow(r, 0.8); ctx.restore();
  ctx.scale(fx * S, S);
  const BX = G.weapon === 'bow' ? rigBowSpecPose(p) : null;   // 0.97.82: the bow Specials' follow-through
  const fwd = vx * fx, bob = Math.sin(t * 3.2) * 1.6 - (p.dash ? 2 : 0);
  const lean = clamp(fwd / 1400, -0.18, 0.3) + (BP ? BP.lean : 0) + (BX ? BX.lean : 0);
  ctx.translate(BP ? BP.shift * r : 0, bob - r * 0.15); ctx.rotate(lean);
  const HOT = G.variant === 'rogue' && p.critT > 0 ? clamp(p.critT / (p.critMax || 1), 0.35, 1) : 0;   // 0.97.76: Shade's crit window heats the daggers
  const RL = { back: [], mid: [], front: [] };   // the rig's layers: before the body, between the cloak and the hood, after the body
  if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'bow') rigBow(p, r, P, fx, lean, RL, BX); else if (G.weapon === 'staff') rigOccult(p, r, P, RL, fx);   // 0.97.83: the Occultist on the rig
  for (const f of RL.back) f();
  const trail = Math.min(sp, 700) * 0.035;
  const hemWave = i => Math.sin(t * 6 + i * 1.7) * 1.5;
  const sway = Math.sin(t * 3) * 2 + trail * 0.25;
  const E = { r, t, trail, sway, hw: hemWave, fx, drag: lookDrag(p, vx, fx) };   // 0.97.89: drag = the signed trail for dangling parts (lookDrag)
  ctx.save(); if (L.bodyW) ctx.scale(L.bodyW, 1);   // the Maul: a wider body (the weapon is drawn after the restore, unscaled)
  if (L.back) L.back(E, P);
  const nT = L.tatters === undefined ? 4 : L.tatters;   // tatters off the hem, streaming back
  for (let i = 0; i < nT; i++) {
    const x0 = -r * 0.55 + i * r * 0.28 * (4 / Math.max(nT, 1)) * 0.75, y0 = r * 0.58, len = r * (0.55 + 0.25 * ((i * 7) % 3)) + trail;
    const pts = [];
    for (let k = 0; k <= 4; k++) { const u = k / 4; pts.push([x0 - u * (r * 0.35 + trail * 0.9), y0 + u * len * 0.6 + Math.sin(t * 8 + i * 1.9 - u * 3) * 2.4 * u]); }
    ribbonPath(ctx, pts, 7, 0.6);
    const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[4][0], pts[4][1]); g.addColorStop(0, P.tat[0]); g.addColorStop(1, P.tat[1]);
    ctx.fillStyle = g; ctx.fill();
  }
  const cloak = L.cloak ? L.cloak(E) : [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.4, r * 0.6 + hemWave(0)],
    [r * 0.12, r * 0.74 + hemWave(1)], [-r * 0.16, r * 0.62 + hemWave(2)], [-r * 0.44 - trail * 0.3, r * 0.8 + hemWave(3)],
    [-r * 0.72 - trail * 0.5, r * 0.52], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]];
  smoothShape(ctx, cloak);
  ctx.fillStyle = vGrad(-r * 0.7, r * 0.9, [[0, P.cloak[0]], [0.3, P.cloak[1]], [0.7, P.cloak[2]], [1, P.cloak[3]]]); ctx.fill(); outline(2);
  ctx.strokeStyle = P.fold; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (const s of [0, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.05 - s * r * 0.25, -r * 0.3); ctx.quadraticCurveTo(-r * 0.2 - s * r * 0.3, r * 0.2, -r * 0.3 - s * r * 0.3 - trail * 0.2, r * 0.6 + hemWave(s)); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.62, -2.3, -1.1); ctx.strokeStyle = P.rim; ctx.lineWidth = 1.6; ctx.stroke();
  if (L.overCloak) L.overCloak(E, P);
  if (L.overCloak2) L.overCloak2(E, P);
  if (RL.mid.length) { ctx.save(); if (L.bodyW) ctx.scale(1 / L.bodyW, 1); for (const f of RL.mid) f(); ctx.restore(); }   // over the torso, under the hood
  const hood = L.hood ? L.hood(E) : [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62],
    [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]];
  if (L.hoodPoly) lookPoly(hood); else smoothShape(ctx, hood);
  const HC = L.hoodCols ? L.hoodCols(P) : P.hood;
  ctx.fillStyle = vGrad(-r * 1.3, -r * 0.5, [[0, HC[0]], [0.55, HC[1]], [1, HC[2]]]); ctx.fill(); outline(1.6);
  ctx.strokeStyle = P.fold; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(-r * 0.45 - sway * 0.7, -r * 1.05); ctx.quadraticCurveTo(-r * 0.05, -r * 0.95, r * 0.18, -r * 0.82); ctx.stroke();
  if (L.face) L.face(E, P); else lookFace(E);
  if (L.overHood) L.overHood(E, P);
  ctx.restore();
  SLEEVE = P.sleeve;
  if (L.pauldron && BP) lookPauldron(r, P);
  for (const f of RL.front) f();
  SLEEVE = null; SWORD_HOT = 0;
  ctx.restore();
}
// THE figure: drawPlayer in a run and the hub card. Reads G.weapon / G.variant (the hub sets them for the card it draws).
// o.glowR: the ground glow's radius; o.hub: a figure without a run (no armour rim).
function drawLookPlayer(p, x, y, o = {}) {
  const L = lookOf(G.weapon, G.variant), P = LOOK_PAL[L.cls], GL = LOOK_GLOW[L.cls], r = p.r, t = AT;
  LOOK_RUNE = GL.mote;
  ctx.save();
  if (p.hurtT > 0 && Math.floor(p.hurtT * 18) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.globalCompositeOperation = 'lighter';
  glow(x, y, o.glowR || 56, GL.base, p.invulnT > 0 ? 0.42 : 0.22);
  if (p.hidden > 0) { ctx.globalAlpha *= 0.5; ctx.filter = 'brightness(0.35)'; }   // 0.97.65: the rogue's shadow (dark, see-through)
  if (!o.hub && !(p.hidden > 0) && armorRimOn(p)) {   // 0.97.74: any armour (swing, wind, talents) shows the rim; 0.97.87 (16w): unless a talent tell says it
    glow(x, y - 16, 34, '235,245,255', 0.28);
    ctx.beginPath(); ctx.ellipse(x, y + 2, r + 10, (r + 10) * 0.42, 0, 0, TAU); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(235,245,255,0.75)'; ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  const vx = p.dash ? p.dash.dx * 600 : p.vx, vy = p.dash ? p.dash.dy * 600 : p.vy;
  drawLookProfile(p, x, y, vx, vy, Math.hypot(vx, vy), L, P);
  ctx.globalCompositeOperation = 'lighter';   // drifting motes
  for (let i = 0; i < 3; i++) { const oa = t * 1.3 + i * TAU / 3; glow(x + Math.cos(oa) * r * 1.7, y + Math.sin(oa) * r * 1.2 - 3, 4, GL.mote, 0.7); }
  ctx.globalCompositeOperation = 'source-over';
  if (G.weapon === 'bow') drawBow(p, x, y);
  ctx.restore();
}

// --- the hub class card's figure (layout B2 with the smaller sign, Maciej 2026-11-01) --------------------------------------------
const HUB_AIM = { blade: 0.55, bow: 0.25, staff: 0.35 };   // the run's idle pose, aimed a little down (keeps the raised blade off the class name)
function drawClassFigure(w, v, x, y, s, glowR) {
  const ow = G.weapon, ov = G.variant; G.weapon = w; G.variant = v;
  const p = { r: CONFIG.player.radius, aim: HUB_AIM[w] || 0, vx: 0, vy: 0, hurtT: 0, invulnT: 0, hidden: 0, critT: 0, atk: null, spec: null, dash: null, maul: null, maulRec: 0, comboT: 0, bow: null };
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  try { drawLookPlayer(p, 0, 0, { glowR, hub: true }); } finally { G.weapon = ow; G.variant = ov; ctx.restore(); }
}
// the class rune behind the figure (0.97.89, HD-086, Maciej's pick A 2026-11-10; replaced the weapon art, #176): a ring with four ticks and the class glyph,
// white strokes on a layer, then filled with the class colour. 0.8 of the sign size keeps the ring (41 units with the ticks) inside the 82 px card; line art
// is thinner than the old filled weapon, so 1.3x alpha (the violet 1.6x as before)
const CLASS_GLYPH = {
  melee(g) { g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 21); g.moveTo(-12, 7); g.lineTo(12, 7); g.moveTo(-7, -13); g.lineTo(0, -22); g.lineTo(7, -13); g.stroke(); },   // an upright blade with a crossguard
  ranged(g) { const a0 = Math.PI * 0.62, a1 = Math.PI * 1.38; g.beginPath(); g.arc(9, 0, 22, a0, a1); g.lineTo(9 + 22 * Math.cos(a0), 22 * Math.sin(a0)); g.moveTo(-19, 0); g.lineTo(21, 0); g.moveTo(13, -7); g.lineTo(21, 0); g.lineTo(13, 7); g.stroke(); },   // a bow with an arrow
  magic(g) { g.beginPath(); g.moveTo(0, -21); g.lineTo(14, 0); g.lineTo(0, 21); g.lineTo(-14, 0); g.closePath(); g.moveTo(-21, 0); g.lineTo(21, 0); g.stroke(); },   // the diamond with its bar
};
let SIGN_CV = null;
function drawClassRune(cls, x, y, s, rgb, a) {
  if (typeof document === 'undefined') return;
  if (!SIGN_CV) SIGN_CV = document.createElement('canvas');
  const sx = SIGN_CV.getContext('2d'), m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1, R = Math.ceil(46 * s * k);
  if (SIGN_CV.width !== 2 * R) SIGN_CV.width = SIGN_CV.height = 2 * R;
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, 2 * R, 2 * R);
  sx.setTransform(k * s * 0.8, 0, 0, k * s * 0.8, R, R);
  sx.lineCap = 'round'; sx.lineJoin = 'round'; sx.strokeStyle = '#fff';
  sx.lineWidth = 4.5; sx.beginPath(); sx.arc(0, 0, 30, 0, TAU); sx.stroke();
  sx.lineWidth = 4; for (let i = 0; i < 4; i++) { const q = Math.PI / 4 + i * Math.PI / 2; sx.beginPath(); sx.moveTo(Math.cos(q) * 34, Math.sin(q) * 34); sx.lineTo(Math.cos(q) * 41, Math.sin(q) * 41); sx.stroke(); }
  sx.lineWidth = 5; (CLASS_GLYPH[cls] || CLASS_GLYPH.magic)(sx);
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = `rgb(${rgb})`; sx.fillRect(0, 0, 2 * R, 2 * R);
  ctx.save(); ctx.globalAlpha *= a * (cls === 'magic' ? 1.6 : 1.3); ctx.drawImage(SIGN_CV, x - R / k, y - R / k, 2 * R / k, 2 * R / k); ctx.restore();
}
function drawClassMedallion(w, v, cx, cy, sel) {   // the caller clips to its card (17b, 0.97.89): the shards, the Glyphs stone and Binder's shackle reach past it
  const cls = weaponClass(w);
  drawClassRune(cls, cx + 4, cy - 6, 1.05, CLASS_RGB[cls], sel ? 0.3 : 0.22);
  drawClassFigure(w, v, cx - 10, cy + 19, 1.12, 30);
}
