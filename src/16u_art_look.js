// --- the class look (0.97.81, decision 019 interim + Maciej's picks of 2026-11-01, HD-056 / HD-020) ------------------------------
// ONE figure function, drawLookPlayer, drawn by drawPlayer in a run and by the hub class card (one source of truth).
// Look per variant (LOOKS): class palette + glow (Duelist steel, Ranger sage, Occultist ink; glow ice white / seafoam / violet), the eye and rune glints
// in the class glow; Blade the sallet helm, Maul the great helm (+12% body), every bow the quiver, Staff / Glyphs the tall cowl, Shade and Binder the plain
// hood. Every Duelist (D1): a darker steel, a belt, a pauldron under the sword arm. The Duelist's arms (A3): the sword hand travels a wider, flatter path
// in front of the chest (the fist no longer rests on the face; the blade angles are the game's), the Maul is held in both hands. Shade draws both daggers,
// the hands alternating (prototype B). Drawing only: nothing here touches G.rng, gameplay or the resume state (p.sideFx is the old wraith's field).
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
let TWO_HAND = null;                           // the Maul's far fist, drawn over the haft after the weapon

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
const LOOK_TALLCOWL = {
  tatters: 0,
  hood(E) {
    const { r, sway } = E;
    return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.58 - sway, -r * 1.05],
      [-r * 0.52 - sway * 1.3, -r * 1.62], [-r * 0.95 - sway * 1.7, -r * 2.1], [-r * 0.28 - sway, -r * 1.72], [r * 0.3, -r * 1.24]];
  },
  cloak(E) {
    const { r, trail, hw } = E;
    return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.56, r * 0.82 + hw(0)], [r * 0.2, r * 0.9 + hw(1)], [-r * 0.2, r * 0.86 + hw(2)],
      [-r * 0.66 - trail * 0.35, r * 0.94 + hw(3)], [-r * 0.78 - trail * 0.5, r * 0.5], [-r * 0.66 - trail * 0.2, r * 0.05], [-r * 0.36, -r * 0.5]];
  },
  overCloak(E) {
    const { r, t } = E;
    ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.3); ctx.quadraticCurveTo(r * 0.42, r * 0.3, r * 0.4, r * 0.82); ctx.strokeStyle = `rgba(${LOOK_RUNE},0.85)`; ctx.lineWidth = 1.6; ctx.stroke();
    for (let i = 0; i < 3; i++) { const y = r * (-0.05 + i * 0.3); lookAdd(() => glow(r * 0.37, y, 4, LOOK_RUNE, 0.5 + 0.3 * Math.sin(t * 3 + i))); }
  },
  overHood(E) { const { r, sway, t } = E; lookAdd(() => glow(-r * 0.93 - sway * 1.7, -r * 2.06, 7, LOOK_RUNE, 0.6 + 0.2 * Math.sin(t * 4))); },
};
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
  staff: { cls: 'magic', ...LOOK_TALLCOWL }, glyphs: { cls: 'magic', ...LOOK_TALLCOWL }, summoner: { cls: 'magic' },
};
const lookOf = (w, v) => LOOKS[(v && LOOKS[v]) ? v : w] || LOOKS.blade;

// the Duelist's arms (A3): the shoulder lower, the hand on a wider, flatter path than the blade (hand angle = th * 0.55 + 0.35): at rest the fist
// is in front of the chest, below the face, while the blade keeps the game's angles. The spin and the thrust keep the game's paths (a shorter thrust reach).
const LOOK_ARM = { sh: [0.14, -0.18], rx: 0.72, ry: 0.44, k: 0.55, off: 0.35 };
function lookArmGeom(P, r) {
  const G2 = bladeSideGeom(P, r), M = LOOK_ARM;
  if (P.spin !== null) return G2;
  const sh = [M.sh[0] * r, M.sh[1] * r]; G2.sh = sh;
  if (P.stab !== null) { const d = r * (0.5 + 0.5 * P.stab); G2.hand = [sh[0] + Math.cos(P.th) * d, sh[1] + Math.sin(P.th) * d * 0.6]; return G2; }
  const ha = clamp(P.th * M.k + M.off, -1.0, 1.3);
  G2.hand = [sh[0] + Math.cos(ha) * r * M.rx * P.reach, sh[1] + Math.sin(ha) * r * M.ry * P.reach];
  return G2;
}
function lookDaggerArm(P, G2, r, hot, near) {   // one dagger hand (Shade); the near hand's `behind` dagger was drawn already
  const { sh, hand, th, L, k } = G2;
  if (P.smear) smearArc(sh[0], sh[1], r * 0.5 + L * 0.85, P.smear[0], P.smear[1], 10, '170,245,255', P.smear[2]);
  if (!G2.arm) return;
  limbStroke(ctx, [sh, jointPts(sh, hand, r * 0.36, -1), hand], 5, '#3aa6cc');
  if (!(near && G2.behind)) { SWORD_HOT = hot; drawSideSword(hand[0], hand[1], th, L, k); }
  circlePath(ctx, hand[0], hand[1], 2.8); ctx.fillStyle = '#c8f6ff'; ctx.fill(); outline(1);
}
// the body (the old drawWraithProfile with the look's hooks)
function drawLookProfile(p, x, y, vx, vy, sp, L, P) {
  const r = p.r, t = AT, a = p.aim, S = PROFILE_SCALE.player;
  const blade = G.weapon === 'blade', BP = blade ? bladeSidePose(p) : null;
  // facing: a swing keeps the side it started on; otherwise flip only once the aim is clearly on the other side
  const want = Math.cos(BP ? BP.dir : a);
  if (p.atk || p.spec || !p.sideFx) p.sideFx = want < 0 ? -1 : 1;
  else if (want * p.sideFx < -0.25) p.sideFx = -p.sideFx;
  const fx = p.sideFx;
  ctx.save(); ctx.translate(x, y); PLAYER_BASE = ctx.getTransform();
  ctx.save(); ctx.scale(S, S); profileShadow(r, 0.8); ctx.restore();
  ctx.scale(fx * S, S);
  const fwd = vx * fx, bob = Math.sin(t * 3.2) * 1.6 - (p.dash ? 2 : 0);
  const lean = clamp(fwd / 1400, -0.18, 0.3) + (BP ? BP.lean : 0);
  ctx.translate(BP ? BP.shift * r : 0, bob - r * 0.15); ctx.rotate(lean);
  let BG = BP ? lookArmGeom(BP, r) : null, BP2 = BP, FAR = null;
  const HOT = G.variant === 'rogue' && p.critT > 0 ? clamp(p.critT / (p.critMax || 1), 0.35, 1) : 0;   // 0.97.76: Shade's crit window heats the daggers
  SWORD_HOT = HOT;
  if (G.variant === 'rogue' && BP && BP.spin === null && BP.stab === null) {   // Shade, both daggers: the far hand holds the second one; the second slash is the far hand's
    const rest = bladeSidePose(Object.assign({}, p, { atk: null, spec: null }));
    if (p.atk && p.atk.i === 1) { FAR = { P: BP, G: lookArmGeom(BP, r) }; BP2 = rest; BG = lookArmGeom(rest, r); }
    else { const fp = Object.assign({}, rest, { th: 0.3 }); FAR = { P: fp, G: lookArmGeom(fp, r) }; }
  }
  if (BG && BG.behind) { SWORD_HOT = HOT; drawSideSword(BG.hand[0], BG.hand[1], BG.th, BG.L, BG.k); }   // raised back / far side of the spin: behind the body
  if (FAR) {   // the far arm and dagger: behind the body, a step back and darker
    ctx.save(); ctx.translate(-r * 0.16, r * 0.03); ctx.filter = 'brightness(0.68)';
    SLEEVE = P.sleeve; lookDaggerArm(FAR.P, FAR.G, r, HOT); SLEEVE = null; ctx.restore();
  }
  const trail = Math.min(sp, 700) * 0.035;
  const hemWave = i => Math.sin(t * 6 + i * 1.7) * 1.5;
  const sway = Math.sin(t * 3) * 2 + trail * 0.25;
  const E = { r, t, trail, sway, hw: hemWave, fx };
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
  if (L.twoHand && BG && BG.arm && !BG.behind) {   // the Maul in both hands: the far arm to a grip further up the haft (its fist is drawn over the haft)
    const h2 = [BG.hand[0] + Math.cos(BG.th) * r * 0.34, BG.hand[1] + Math.sin(BG.th) * r * 0.34], s2 = [-r * 0.06, -r * 0.22];
    ctx.save(); ctx.filter = 'brightness(0.7)'; limbStroke(ctx, [s2, jointPts(s2, h2, r * 0.42, -1), h2], 5, '#3aa6cc'); ctx.restore();
    TWO_HAND = h2;
  }
  if (BP) {
    if (FAR) lookDaggerArm(BP2, BG, r, HOT, true); else drawBladeSide(BP, BG, r);   // 0.89: the sword is held in the near hand and swung in the body's plane
    if (TWO_HAND) { circlePath(ctx, TWO_HAND[0], TWO_HAND[1], 2.8); ctx.fillStyle = '#9fc4d6'; ctx.fill(); outline(1); TWO_HAND = null; }
  } else if (G.weapon === 'staff') drawStaffSide(p, r);   // 0.96 (16o)
  else {   // near arm reaching toward the aim (the bow is drawn over it, its grip in this hand since 0.97.57)
    const ca = Math.abs(Math.cos(a)), sa = Math.sin(a);
    const sh = [r * 0.12, -r * 0.36], hand = [ca * r * 0.92, -r * 0.1 + sa * r * 0.8];
    const el = [(sh[0] + hand[0]) / 2 - r * 0.08, (sh[1] + hand[1]) / 2 + r * 0.14];
    limbStroke(ctx, [sh, el, hand], 5, '#3aa6cc');
    circlePath(ctx, hand[0], hand[1], 2.6); ctx.fillStyle = '#c8f6ff'; ctx.fill(); outline(1);
    markPlayerMuzzle(hand[0], hand[1]);   // 0.97.57 (#2): the drawing hand; drawBow puts the string here
  }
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
  if (!o.hub && !(p.hidden > 0) && armorNow(p) < 1) {   // 0.97.74: any armour (swing, wind, talents) shows the rim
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
  const p = { r: CONFIG.player.radius, aim: HUB_AIM[w] || 0, sideFx: 1, vx: 0, vy: 0, hurtT: 0, invulnT: 0, hidden: 0, critT: 0, atk: null, spec: null, dash: null, maul: null, maulRec: 0, comboT: 0, bow: null };
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  try { drawLookPlayer(p, 0, 0, { glowR, hub: true }); } finally { G.weapon = ow; G.variant = ov; ctx.restore(); }
}
// the weapon art as a flat sign in the class colour behind the figure (drawn on a layer, filled inside its shape; mirrored so it leans away from the held weapon)
let SIGN_CV = null;
function drawWeaponSign(w, x, y, s, rgb, a) {
  if (typeof document === 'undefined') return;
  if (!SIGN_CV) SIGN_CV = document.createElement('canvas');
  const sx = SIGN_CV.getContext('2d'), m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1, R = Math.ceil(46 * s * k);
  if (SIGN_CV.width !== 2 * R) SIGN_CV.width = SIGN_CV.height = 2 * R;
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, 2 * R, 2 * R);
  sx.setTransform(k, 0, 0, k, R, R);
  const keep = ctx; ctx = sx; try { ctx.scale(-1, 1); drawWeaponArt(w, 0, 0, s, false, AT, true); } finally { ctx = keep; }
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = `rgb(${rgb})`; sx.fillRect(0, 0, 2 * R, 2 * R);
  ctx.save(); ctx.globalAlpha *= a * (rgb === CLASS_RGB.magic ? 1.6 : 1); ctx.drawImage(SIGN_CV, x - R / k, y - R / k, 2 * R / k, 2 * R / k); ctx.restore();   // violet is dark on the card: 1.6x
}
function drawClassMedallion(w, v, cx, cy, sel) {
  const rgb = CLASS_RGB[weaponClass(w)];
  drawWeaponSign(w, cx + 4, cy - 6, 1.05, rgb, sel ? 0.3 : 0.22);
  drawClassFigure(w, v, cx - 10, cy + 19, 1.12, 30);
}
