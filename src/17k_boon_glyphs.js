// --- a glyph per boon and combo (0.97.61, HD-042; approved in the HUD prototypes, prototypes/hud-glyphs.template.html) ---
// Each glyph is a Path2D in a 44-unit box around (0, 0): p = filled (rule = fill rule), s = lines of width w.
// boonGlyph (17c) paints it in the caller's fill / stroke style, so cards, the Codex, the summary, the Forge and the HUD all share it.
// A new boon needs an entry here (the regression check 'boon glyphs' lists the missing ones). Drawing only: no game state.
const BOON_GLYPHS = (() => {
  const MT = (a = 0, tx = 0, ty = 0, sc = 1) => new DOMMatrix().translate(tx, ty).rotate(a).scale(sc, sc);
  function P(svg, mat) { const p = new Path2D(svg); if (!mat) return p; const q = new Path2D(); q.addPath(p, mat); return q; }
  function B(build, mat) { const p = new Path2D(); build(p); if (!mat) return p; const q = new Path2D(); q.addPath(p, mat); return q; }
  function J(...parts) { const q = new Path2D(); for (const [p, m] of parts) q.addPath(p, m || new DOMMatrix()); return q; }
  const S = {   // shapes
    flame: P('M0,-15 C3,-8 10,-5 10,4 C10,11 5,15 0,15 C-6,15 -10,11 -10,4 C-10,-1 -6,-3 -5,-8 C-3,-4 -2,-3 -1,-3 C-1,-8 -2,-11 0,-15 Z'),
    flameCore: P('M0,3 C2,6 4,7 4,10 C4,12.5 2,13.5 0,13.5 C-2.5,13.5 -4,12 -4,10 C-4,7.5 -1.5,6 0,3 Z'),
    bolt: P('M4,-15 L-9,2 L-1.5,2 L-5,15 L9,-3.5 L1.5,-3.5 L6,-15 Z'),
    heart: P('M0,13 C-15,3 -15,-10 -6.5,-10.5 C-2.5,-10.5 0,-7 0,-5.5 C0,-7 2.5,-10.5 6.5,-10.5 C15,-10 15,3 0,13 Z'),
    drop: P('M0,-15 C5,-7 11,-1 11,5 C11,11.5 6,15 0,15 C-6,15 -11,11.5 -11,5 C-11,-1 -5,-7 0,-15 Z'),
    shield: P('M0,-14 L12,-9.5 L11,3 C10,9 4.5,12.5 0,15 C-4.5,12.5 -10,9 -11,3 L-12,-9.5 Z'),
    wing: P('M-14,9 C-8,-6 3,-13 15,-13 C10,-9 10,-7 14,-5.5 C8,-3 8,-1 11.5,0.5 C5.5,2.5 4.5,5 7,6.5 C0,8.5 -7,10 -14,9 Z'),
    shard: P('M-2,-15 L8,-6 L3,0 L10,6 L-1,15 L-9,4 L-3,-1.5 L-9,-7 Z'),
    sword: P('M-3,6 L-3,-13 L0,-18.5 L3,-13 L3,6 Z M-9.5,6 L9.5,6 L8.5,9.2 L-8.5,9.2 Z M-1.9,9.2 L1.9,9.2 L1.9,15 L-1.9,15 Z M0,15.6 m-2.7,0 a2.7,2.7 0 1,0 5.4,0 a2.7,2.7 0 1,0 -5.4,0'),
    chevrons: P('M-5,-12 L4,0 L-5,12 L0,12 L9,0 L0,-12 Z M5,-12 L14,0 L5,12 L10,12 L19,0 L10,-12 Z'),
    chevron: P('M-6,-12 L4,0 L-6,12 L0,12 L10,0 L0,-12 Z'),
    star4: P('M0,-15 L3.2,-3.2 L15,0 L3.2,3.2 L0,15 L-3.2,3.2 L-15,0 L-3.2,-3.2 Z'),
    ring: B(p => { p.arc(0, 0, 15, 0, TAU); p.moveTo(12, 0); p.arc(0, 0, 12, TAU, 0, true); }),
    snow: B(p => { for (let i = 0; i < 6; i++) { const q = new Path2D(); q.rect(-1.4, -15, 2.8, 15); q.moveTo(-1.4, -9); q.lineTo(-6, -13.5); q.lineTo(-4.4, -15); q.lineTo(-0.2, -10.8); q.closePath(); q.moveTo(1.4, -9); q.lineTo(6, -13.5); q.lineTo(4.4, -15); q.lineTo(0.2, -10.8); q.closePath(); p.addPath(q, MT(i * 60)); } p.moveTo(3.4, 0); p.arc(0, 0, 3.4, 0, TAU); }),
    burst: B(p => { const n = 8; for (let i = 0; i <= 2 * n; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? 6.5 : 15; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); }),
    feather: P('M-13,14 L-9,10 C-8,0 0,-10 12,-15 C14,-11 12,-3 6,3 C1,8 -4,10 -9,10 Z M-9,10 L5,-6 L5.8,-5.2 L-8.2,10.8 Z'),
    hammer: P('M-3,-4 L3,-4 L3,15 L-3,15 Z M-12,-15 L12,-15 L13,-5 L-13,-5 Z M-14,-13 L-12,-13 L-12,-7 L-14,-7 Z'),
    scythe: P('M-12,15 L-9.5,16 L7,-12 L4.5,-13 Z M5,-13 C-2,-17 -12,-14 -16,-6 C-10,-10 -3,-11 2,-8 Z'),
    skull: P('M0,-14 C9,-14 13,-8 13,-1 C13,4 10,6.5 8,7.5 L8,12 L-8,12 L-8,7.5 C-10,6.5 -13,4 -13,-1 C-13,-8 -9,-14 0,-14 Z M-6.5,-3 m-3.6,0 a3.6,3.6 0 1,0 7.2,0 a3.6,3.6 0 1,0 -7.2,0 M6.5,-3 m-3.6,0 a3.6,3.6 0 1,0 7.2,0 a3.6,3.6 0 1,0 -7.2,0 M0,2 L2.2,6 L-2.2,6 Z M-4,9 L-2.5,9 L-2.5,12 L-4,12 Z M2.5,9 L4,9 L4,12 L2.5,12 Z'),
    wisp: P('M0,-14 C8,-14 11,-7 11,0 C11,7 7,11 4,12 C6,9 2,9 1,12 C-1,9 -4,10 -5,13 C-6,9 -11,7 -11,0 C-11,-7 -8,-14 0,-14 Z M-5,-3 m-2.4,0 a2.4,3.2 0 1,0 4.8,0 a2.4,3.2 0 1,0 -4.8,0 M5,-3 m-2.4,0 a2.4,3.2 0 1,0 4.8,0 a2.4,3.2 0 1,0 -4.8,0'),
    battery: P('M-13,-8 L11,-8 L11,8 L-13,8 Z M-10.5,-5.5 L8.5,-5.5 L8.5,5.5 L-10.5,5.5 Z M11,-3.5 L15,-3.5 L15,3.5 L11,3.5 Z M1,-5 L-5,1 L-0.5,1 L-2.5,5 L4,-1 L-0.5,-1 Z'),
    banner: P('M-11,-15 L-8.5,-15 L-8.5,15 L-11,15 Z M-8.5,-14 L12,-14 L7,-7 L12,0 L-8.5,0 Z'),
    eye: P('M-4.5,2 C-2,-1 2,-1 4.5,2 C2,5 -2,5 -4.5,2 Z'),
    icicles: B(p => { for (const [x, l] of [[-8, 22], [0, 28], [8, 22]]) { p.moveTo(x - 3.2, -14); p.lineTo(x + 3.2, -14); p.lineTo(x, -14 + l); p.closePath(); } }),
    zigArrow: P('M-16,4 L-4,-5 L-3,1 L8,-7 L7,-11 L17,-7 L12,2 L10,-2 L-1,6 L-2,0 L-14,8 Z'),
    upArrow: P('M0,-16 L10,-4 L4,-4 L4,6 L-4,6 L-4,-4 L-10,-4 Z'),
    dot: B(p => p.arc(0, 0, 1, 0, TAU)),
    spin: B(p => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; p.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); p.arc(0, 0, 15, a, a + 1.75); p.arc(0, 0, 9, a + 1.55, a + 0.25, true); p.closePath(); } p.moveTo(3.5, 0); p.arc(0, 0, 3.5, 0, TAU); }),
  };
  const stroke = (build, w = 2.6) => ({ s: B(build), w });
  const G = {};   // id -> { p (fill), rule, s (lines), w }; local, not the game state
  const fill = (p, rule) => ({ p, rule });
  // Ember
  G.searing_edge = fill(J([S.sword, MT(45, -3, 3, 0.85)], [S.flame, MT(0, 8, -7, 0.5)]));
  G.blazing_wake = fill(J([S.chevrons, MT(0, 2, 0, 0.78)], [S.flame, MT(-90, -10, -6.5, 0.3)], [S.flame, MT(-90, -13, 0, 0.34)], [S.flame, MT(-90, -10, 6.5, 0.3)]));
  G.cinder_burst = fill(J([S.burst, MT(0, 0, 0, 0.82)], [B(p => p.arc(0, 0, 4.2, 0, TAU))], [B(p => { p.arc(13, -12, 1.6, 0, TAU); }) ], [B(p => { p.arc(-13, 11, 1.4, 0, TAU); })]), 'evenodd');
  G.kindled_spirit = fill(J([S.flame], [S.eye, MT(0, 0, 3.5, 1.05)]), 'evenodd');
  // Rime
  G.frostbite = fill(J([S.icicles, MT(-18, 1, 1, 0.9)]));
  G.glacial_step = fill(J([S.chevrons, MT(0, 3, 0, 0.78)], [S.snow, MT(0, -10, 0, 0.42)]));
  G.brittle = fill(J([S.shard], [P('M-2,-15 L0,-6 L-4,0 L1,7 L-1,15 L-0.2,15 L1.8,7 L-3,0 L1,-6 L-1.2,-15 Z')]), 'evenodd');
  G.hoarfrost = fill(S.snow);
  G.ice_ward = fill(J([S.shield], [S.snow, MT(0, 0, 0.5, 0.42)]), 'evenodd');
  // Volt
  G.static_strike = fill(J([S.sword, MT(45, -4, 4, 0.78)], [S.bolt, MT(0, 8, -6, 0.48)]));
  G.overcharge = fill(S.battery, 'evenodd');
  G.dash_strike = fill(S.zigArrow);
  G.live_wire = fill(J([S.star4, MT(0, -2, 2, 0.95)], [S.star4, MT(0, 10, -10, 0.38)]));
  // Zephyr
  G.fleet_foot = fill(S.wing);
  G.updraft = { p: J([S.upArrow, MT(0, 2, -2, 0.95)]), s: B(p => { p.moveTo(-13, 12); p.bezierCurveTo(-8, 8, -6, 14, -1, 10); p.moveTo(3, 13); p.bezierCurveTo(8, 9, 10, 14, 15, 10); }), w: 2.2 };
  G.featherlight = fill(S.feather, 'evenodd');
  // Wraith
  G.vitality = fill(S.heart);
  G.bloodletting = fill(J([S.drop], [P('M-7,4 L7,-1 L7.6,1 L-6.4,6 Z')]), 'evenodd');
  G.heavy_hand = fill(J([S.hammer, MT(-35, 2, 1, 0.92)]));
  G.reaping = fill(S.scythe);
  G.soul_drain = fill(S.wisp, 'evenodd');
  G.last_stand = fill(S.banner);
  // Combos (two families: the glyph lights in the first, the hairline in the second)
  G.thermal_shock = fill(J([S.flame, MT(0, -6, 1, 0.68)], [S.snow, MT(0, 7, -3, 0.55)]));
  G.arc_furnace = fill(J([S.flame, MT(0, 0, 0, 1.08)], [S.bolt, MT(0, 0, 4, 0.62)]), 'evenodd');
  G.superconductor = fill(J([S.snow, MT(0, -3, 2, 0.8)], [S.bolt, MT(0, 9, -8, 0.42)]));
  G.frozen_heart = fill(J([S.heart], [S.snow, MT(0, 0, -0.5, 0.38)]), 'evenodd');
  G.slipstream = { p: J([S.bolt, MT(0, 4, 0, 0.8)]), s: B(p => { p.moveTo(-16, -6); p.lineTo(-6, -6); p.moveTo(-17, 0); p.lineTo(-7, 0); p.moveTo(-16, 6); p.lineTo(-8, 6); }), w: 2.4 };
  G.bloodrush = fill(J([S.drop, MT(0, 4, 0, 0.8)], [S.chevron, MT(0, -11, 0, 0.42)], [S.chevron, MT(0, -16, 0, 0.42)]));
  G.funeral_pyre = fill(J([S.skull, MT(0, 0, 4, 0.72)], [S.flame, MT(0, 0, -10, 0.42)]), 'evenodd');
  // Gale Force: option A of prototype 2; Second Wind: D1 of prototype 4 (the dash glyph of 17j over two charges)
  const DASH_P = P('M-5,-12 L4,0 L-5,12 L0,12 L9,0 L0,-12 Z M5,-12 L14,0 L5,12 L10,12 L19,0 L10,-12 Z M-15,-6 L-8,-6 L-7,-3.5 L-14,-3.5 Z M-17,-1.3 L-7,-1.3 L-7,1.3 L-17,1.3 Z M-15,3.5 L-7,3.5 L-8,6 L-15,6 Z');   // the dash skill glyph in 17j (chevrons + speed lines), centred by MT(0, -1.5, 0)
  const DIA = B(p => { p.moveTo(0, -6); p.lineTo(6, 0); p.lineTo(0, 6); p.lineTo(-6, 0); p.closePath(); });
  G.gale_force = { p: J([S.sword, MT(45, 3, -2, 0.8)]), s: B(p => { p.moveTo(-16, -3); p.lineTo(-7, -3); p.moveTo(-17, 3); p.lineTo(-4, 3); p.moveTo(-15, 9); p.lineTo(-1, 9); p.moveTo(-12, 15); p.lineTo(-6, 15); }), w: 2.2 };
  G.second_wind = fill(J([DASH_P, MT(0, -1, -5, 0.72)], [DIA, MT(0, -6, 10, 0.75)], [DIA, MT(0, 6, 10, 0.75)]));
  return G;
})();
function paintBoonGlyph(id, r) {   // the glyph of boon id, fitted to radius r, in the current fill / stroke style
  const g = BOON_GLYPHS[id]; if (!g) return false;
  const k = r * 2 / 44 * 0.9; ctx.save(); ctx.scale(k, k);
  if (g.p) ctx.fill(g.p, g.rule || 'nonzero');
  if (g.s) { ctx.lineWidth = g.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(g.s); }
  ctx.restore(); return true;
}
