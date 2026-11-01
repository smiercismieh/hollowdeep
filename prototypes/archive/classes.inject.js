// Prototype (HD-056, 2026-10-31): the look of the player CLASSES (Duelist = blade, Ranger = bow, Occultist = staff; working names).
// Class level only: body, garment and palette. Weapons and variants are untouched (the weapon is the game's own drawing).
// Built on the real game: python prototypes/game-proto.py prototypes/archive/classes.inject.js <out.html> (sizes 1:1, letterbox + devicePixelRatio).
// Shared core of every class (the "this is you" marker): the cyan eye, the cyan hands, the cyan motes and the ground glow.
// Each class has 3 options (A/B/C = one clear element) and 2 palettes; "Today" is the game's own drawPlayer.
// Views: lineup (rest), options grid, motion (recorded from the real sim: attack, dash, special), play (the real game with your
// controls), hub (the class cards). Zoom 2x magnifies the world in logical units (the canvas stays at full resolution).
// Toolbar texts are Polish (Maciej's tool), everything drawn in the game is English. H hides the toolbar.
(() => {
  // Round 4 (Maciej, 2026-10-31): the class is the palette (+ a class element only where it fits every variant: the quiver, the tall cowl);
  // melee variants get their own element instead (Shade's look waits for its rework). Rows are figures: a class or a melee variant.
  const CLS = ['blade', 'maul', 'ranged', 'magic'], WPN = { blade: 'blade', maul: 'blade', ranged: 'bow', magic: 'staff' }, VAR = { maul: 'maul' };
  const CLASS_OF = { blade: 'melee', maul: 'melee', ranged: 'ranged', magic: 'magic' }, CLASSES = ['melee', 'ranged', 'magic'];
  const CNAME = { blade: 'Duelist · Blade', maul: 'Duelist · Maul', ranged: 'Ranger', magic: 'Occultist' }, KNAME = { melee: 'Duelist', ranged: 'Ranger', magic: 'Occultist' };
  const ST = { view: 'line', opt: { blade: 'B1', maul: 'M1', ranged: 'R1', magic: 'R1' }, glow: { melee: 'A', ranged: 'A', magic: 'A' }, accents: true,
    zoom: 1, biome: 0, foes: false, hud: true, face: 1, slow: false, hub: 'A', live: 'blade', bot: false, god: true };

  // ---------------------------------------------------------------- palettes (one per class since round 3) ----------------------------------------
  // Value contrast first (Duelist light, Ranger mid, Occultist dark), hue second; every hue kept out of the enemy telegraph colours
  // (red / pink, orange, gold, saturated green) and away from the foe bodies (Husk tan, Stalker teal, Bonecaller violet).
  const PAL = {
    melee: [
      { name: 'Steel', cloak: ['#f4f7ff', '#bccadf', '#5d7091', '#222c46'], hood: ['#ffffff', '#c6d2e5', '#4e6082'], tat: ['rgba(120,140,185,0.95)', 'rgba(90,110,160,0)'],
        fold: 'rgba(20,30,55,0.45)', rim: 'rgba(255,255,255,0.6)', sleeve: '#8796b8', acc: ['#9fb6ff', '#3f63c9', '#1c2f6e'], acc2: '#eef2fa', metal: ['#ffffff', '#cdd7e8', '#6c7d9e'] },
    ],
    ranged: [
      { name: 'Sage', cloak: ['#e8f0dc', '#a6ba92', '#566f50', '#212e23'], hood: ['#f0f6e6', '#97af87', '#3b5140'], tat: ['rgba(110,140,100,0.95)', 'rgba(80,110,75,0)'],
        fold: 'rgba(20,35,20,0.45)', rim: 'rgba(245,255,235,0.5)', sleeve: '#718b66', acc: ['#c08a5c', '#8a5a36', '#4a2e1a'], acc2: '#efe6cf', metal: ['#ffffff', '#d8d2c0', '#857c66'] },
    ],
    magic: [
      { name: 'Ink', cloak: ['#bdbbee', '#5b57aa', '#29245e', '#0d0a25'], hood: ['#c8c4f2', '#504b9d', '#1a1644'], tat: ['rgba(70,64,150,0.95)', 'rgba(45,40,110,0)'],
        fold: 'rgba(4,3,20,0.55)', rim: 'rgba(210,205,255,0.5)', sleeve: '#3f3a84', acc: ['#e9e3d2', '#bdb49c', '#6e6652'], acc2: '#ece6d4', metal: ['#ffffff', '#cfd2e6', '#6b6f8e'] },
    ],
  };
  const PALOF = c => PAL[CLASS_OF[c]][0];   // round 3: Steel / Sage / Ink stay; the second palettes are gone
  // Round 4: the glow per class (ground glow, motes and, with "accents", the eye and rune glints). T = today's cyan.
  const GLOW = {
    melee: { T: { name: 'Cyan (today)', base: '90,230,255', mote: '150,245,255' }, A: { name: 'Ice white', base: '170,200,255', mote: '220,234,255' }, B: { name: 'Steel blue', base: '80,125,255', mote: '150,180,255' } },
    ranged: { T: { name: 'Cyan (today)', base: '90,230,255', mote: '150,245,255' }, A: { name: 'Seafoam', base: '70,225,175', mote: '160,255,215' }, B: { name: 'Moonlight', base: '185,200,235', mote: '236,242,255' } },
    magic: { T: { name: 'Cyan (today)', base: '90,230,255', mote: '150,245,255' }, A: { name: 'Violet', base: '135,95,255', mote: '196,166,255' }, B: { name: 'Ice blue', base: '95,145,255', mote: '170,200,255' } },
  };
  let RUNE = '120,240,255', GL = GLOW.melee.T;   // the glow of the figure being drawn (set by figure())

  // ---------------------------------------------------------------- small helpers ---------------------------------------------------
  const poly = (pts) => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); };
  const lgrad = (x0, y0, x1, y1, cs) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
  const add = (f) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };

  // ---------------------------------------------------------------- the class options -----------------------------------------------
  // Hooks (body frame: +x forward, +y down, r = player radius, feet at ~0.8r): back (behind the body), overCloak, hood (points),
  // overHood, face (replaces the void + eye), top (after the weapon and arm), cloak (hem points), tatters (count).
  // Round 2 (Maciej, 2026-10-31: Duelist Tabard + Steel, Ranger Quiver + Sage, Occultist Tall cowl + Ink; the Tabard read as an extra arm,
  // the Tall cowl looked odd). R1 = the round-1 drawing for comparison; 1-3 = new takes in that direction. Round-1 A / B / C are in git (c4a2f9e).
  // shared pieces of round 2
  const tabard = (E, P) => {   // round 2: one wide panel, straight bottom, a pale horizontal hem band; no vertical stripes or notch
    // (round 1's narrow strip with a vertical stripe read as an extra arm; vertical side trims read as trouser legs)
    const { r, hw } = E, b = r * 0.96 + hw(0) * 0.6;
    poly([[-r * 0.3, -r * 0.5], [r * 0.4, -r * 0.46], [r * 0.52, b], [-r * 0.3, b + r * 0.02]]);
    ctx.fillStyle = lgrad(0, -r * 0.5, 0, b, P.acc); ctx.fill(); outline(1.6);
    ctx.beginPath(); ctx.moveTo(-r * 0.28, b - r * 0.14); ctx.lineTo(r * 0.5, b - r * 0.16); ctx.strokeStyle = P.acc2; ctx.lineWidth = 1.6; ctx.stroke();
  };
  const collar = (E, P) => {   // round 3: a stiff standing collar in the class colour, under the hood's chin
    const { r } = E;
    smoothShape(ctx, [[-r * 0.2, -r * 0.7], [r * 0.14, -r * 0.62], [r * 0.5, -r * 0.7], [r * 0.52, -r * 0.5], [r * 0.14, -r * 0.42], [-r * 0.22, -r * 0.5]]);
    ctx.fillStyle = lgrad(0, -r * 0.72, 0, -r * 0.42, P.acc); ctx.fill(); outline(1.4);
  };
  const belt = (E, y = 0.06) => {   // a thin belt, no buckle (the round-1 buckle read as a joint)
    const { r } = E;
    ctx.beginPath(); ctx.moveTo(-r * 0.22, r * (y + 0.02)); ctx.quadraticCurveTo(r * 0.12, r * (y + 0.08), r * 0.46, r * y);
    ctx.lineWidth = 3.4; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = '#4a3324'; ctx.stroke();
  };
  const quiverBack = (E, P, o = {}) => {   // the round-1 quiver, parameterised: len, tilt, arrows, fletching colour
    const { r } = E, len = o.len || 1.3, n = o.n || 3;
    ctx.save(); ctx.translate(-r * 0.42, -r * 0.42); ctx.rotate(o.tilt === undefined ? -0.42 : o.tilt);
    for (let i = 0; i < n; i++) {
      const ax = (i - (n - 1) / 2) * r * 0.11, top = -r * (len + (i % 2) * 0.12);
      ctx.beginPath(); ctx.moveTo(ax, -r * 0.7); ctx.lineTo(ax, top + r * 0.1); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#c9a77c'; ctx.lineWidth = 1.2; ctx.stroke();
      poly([[ax, top], [ax + r * 0.12, top + r * 0.3], [ax, top + r * 0.22], [ax - r * 0.12, top + r * 0.3]]);
      ctx.fillStyle = o.cyan === false ? P.acc2 : (i === (n >> 1) ? `rgb(${RUNE})` : P.acc2); ctx.fill(); outline(1);
    }
    const h = r * (len - 0.0), y0 = -r * 0.82;
    roundRectPath(ctx, -r * 0.2, y0, r * 0.4, h, r * 0.12); ctx.fillStyle = lgrad(-r * 0.2, 0, r * 0.2, 0, P.acc); ctx.fill(); outline(1.7);
    for (const by of [y0 + r * 0.16, y0 + h - r * 0.2]) { ctx.beginPath(); ctx.moveTo(-r * 0.2, by); ctx.lineTo(r * 0.2, by); ctx.strokeStyle = P.acc2; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.restore();
  };
  const chestStrap = (E, P) => {
    const { r } = E;
    ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.5); ctx.quadraticCurveTo(r * 0.1, -r * 0.05, -r * 0.42, r * 0.28);
    ctx.lineWidth = 4.4; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = P.acc[1]; ctx.stroke();
  };
  const tallHood = (E, h = 1.72, back = 0.55, droop = 0) => {   // a cloth cowl with a point: height h (r), the point leans back by `back` (r); droop bends it down
    const { r, sway } = E;
    return [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62], [-r * 0.6 - sway, -r * 1.1],
      [-r * (0.42 + back * 0.5) - sway * 1.2, -r * (h - 0.25 - droop * 0.4)], [-r * (0.2 + back) - sway * 1.5, -r * (h - droop)], [-r * 0.02 - sway * 0.6, -r * (h - 0.32)], [r * 0.3, -r * 1.24]];
  };
  const hemRunes = (E) => {   // three cyan rune dots along the hem (replaces the round-1 vertical line, which read as a second staff)
    const { r, t, hw } = E;
    for (let i = 0; i < 3; i++) { const x = r * (0.28 - i * 0.3), y = r * (0.6 + i * 0.03) + hw(i); add(() => glow(x, y, 4.5, RUNE, 0.45 + 0.25 * Math.sin(t * 3 + i * 2)));
      ctx.fillStyle = `rgba(${RUNE},0.95)`; ctx.beginPath(); ctx.arc(x, y, 1.2, 0, TAU); ctx.fill(); }
  };
  const mantle = (E, fill, trim) => {   // a short shoulder cape over the cloak
    const { r, trail, hw } = E;
    smoothShape(ctx, [[r * 0.44, -r * 0.62], [r * 0.5, -r * 0.18], [r * 0.18, -r * 0.02 + hw(1) * 0.5], [-r * 0.3, r * 0.06 + hw(2) * 0.5], [-r * 0.72 - trail * 0.35, -r * 0.08],
      [-r * 0.62 - trail * 0.2, -r * 0.5], [-r * 0.2, -r * 0.7]]);
    ctx.fillStyle = fill; ctx.fill(); outline(1.6);
    if (trim) { ctx.beginPath(); ctx.moveTo(r * 0.47, -r * 0.2); ctx.quadraticCurveTo(r * 0.1, r * 0.06, -r * 0.68 - trail * 0.35, -r * 0.1); ctx.strokeStyle = trim; ctx.lineWidth = 1.3; ctx.stroke(); }
  };
  const SASH = {   // round 3's sash (kept for comparison)
    back(E, P) {
      const { r, t, trail } = E;
      for (const [k, off, col] of [[1, 0, P.acc[1]], [0.75, 1.4, P.acc[2]]]) {
        const len = r * 0.95 * k + trail * 1.3, pts = [];
        for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([-r * 0.32 - u * len, r * 0.06 + u * r * (0.22 + 0.18 * off) + Math.sin(t * 7 + off - u * 4) * (1.6 + trail * 0.12) * u]); }
        ribbonPath(ctx, pts, 5, 2.4); ctx.fillStyle = col; ctx.fill(); outline(1.3);
      }
    },
    overCloak(E, P) {
      const { r } = E;
      smoothShape(ctx, [[-r * 0.42, -r * 0.06], [r * 0.1, -r * 0.02], [r * 0.48, -r * 0.1], [r * 0.5, r * 0.12], [r * 0.1, r * 0.2], [-r * 0.44, r * 0.16]]);
      ctx.fillStyle = lgrad(0, -r * 0.1, 0, r * 0.2, P.acc); ctx.fill(); outline(1.5);
    },
  };
  const plateMantle = (E, P) => {   // round 4, Maul: layered plate over both shoulders, wide past the body on both sides
    const { r, trail } = E;
    smoothShape(ctx, [[r * 0.68, -r * 0.6], [r * 0.72, -r * 0.2], [r * 0.3, r * 0.04], [-r * 0.3, r * 0.08], [-r * 0.92 - trail * 0.25, -r * 0.08], [-r * 0.94, -r * 0.5], [-r * 0.42, -r * 0.84], [r * 0.22, -r * 0.82]]);
    ctx.fillStyle = lgrad(0, -r * 0.84, 0, r * 0.08, ['#e8edf5', '#97a3b8', '#465169']); ctx.fill(); outline(1.8);
    ctx.strokeStyle = 'rgba(20,28,45,0.55)'; ctx.lineWidth = 1.2;
    for (const k of [0.38, 0.7]) { ctx.beginPath(); ctx.moveTo(r * 0.7 - k * r * 0.1, -r * 0.6 + k * r * 0.62); ctx.quadraticCurveTo(-r * 0.1, -r * 0.42 + k * r * 0.62, -r * 0.92, -r * 0.5 + k * r * 0.44); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.78); ctx.quadraticCurveTo(r * 0.1, -r * 0.86, r * 0.6, -r * 0.62); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
  };
  const furCollar = (E) => {   // round 4, Maul: a thick dark fur roll round the neck
    const { r } = E;
    ctx.beginPath(); ctx.ellipse(r * 0.04, -r * 0.62, r * 0.5, r * 0.17, -0.06, 0, TAU); ctx.fillStyle = lgrad(0, -r * 0.8, 0, -r * 0.45, ['#8a7f76', '#4a423d', '#26211f']); ctx.fill(); outline(1.5);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const x = -r * 0.36 + i * r * 0.18; ctx.beginPath(); ctx.moveTo(x, -r * 0.7); ctx.lineTo(x + r * 0.04, -r * 0.56); ctx.stroke(); }
  };
  const OPTS = {
    blade: {   // the base Blade: a balanced fencer
      B0: { name: 'Clean', note: 'only the Steel palette, no element (the baseline: is the palette enough?)', tatters: 4 },
      B1: { name: 'Sallet helm', note: 'the hood becomes a rounded steel helm with a tail flaring over the neck and a dark visor slit; the eye glows through it', tatters: 3,
        hood(E) {
          const { r } = E;
          return [[r * 0.58, -r * 0.92], [r * 0.5, -r * 0.62], [r * 0.12, -r * 0.52], [-r * 0.3, -r * 0.58], [-r * 0.8, -r * 0.6], [-r * 0.56, -r * 1.02], [-r * 0.06, -r * 1.36], [r * 0.4, -r * 1.22]];
        },
        hoodCols: P => P.metal,
        face(E) {
          const { r } = E;
          poly([[r * 0.16, -r * 0.96], [r * 0.6, -r * 0.98], [r * 0.6, -r * 0.84], [r * 0.16, -r * 0.82]]); ctx.fillStyle = '#05101a'; ctx.fill();
          eyeGlow(r * 0.44, -r * 0.9, E.t, 2.4, 1.1);
          ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 1.06); ctx.quadraticCurveTo(-r * 0.05, -r * 1.42, r * 0.42, -r * 1.16); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2; ctx.stroke();
        } },
      B2: { name: 'Coat tails', note: 'the cloak becomes a fitted coat ending at the knees, with two long split tails behind (blue lining), no tatters', tatters: 0,
        cloak(E) {
          const { r, trail } = E;
          return [[0, -r * 0.62], [r * 0.34, -r * 0.46], [r * 0.46, -r * 0.05], [r * 0.44, r * 0.56], [r * 0.12, r * 0.62], [-r * 0.3, r * 0.56], [-r * 0.56 - trail * 0.2, r * 0.3], [-r * 0.6, -r * 0.05], [-r * 0.36, -r * 0.5]];
        },
        back(E, P) {
          const { r, t, trail } = E;
          for (const [k, off] of [[1, 0], [0.8, 1.5]]) {
            const w = u => Math.sin(t * 6 + off - u * 3) * (1.4 + trail * 0.1) * u;
            const tip = [-r * (0.8 + 0.35 * k) - trail * 1.1 * k, r * (1.02 - 0.1 * off) + w(1)];
            smoothShape(ctx, [[-r * 0.05, r * 0.05], [-r * 0.5, r * 0.1], [tip[0], tip[1]], [tip[0] + r * 0.45, tip[1] + r * 0.02], [-r * 0.1, r * 0.55]]);
            ctx.fillStyle = off ? P.acc[2] : lgrad(0, r * 0.15, 0, r, [P.cloak[1], P.cloak[2], P.cloak[3]]); ctx.fill(); outline(1.5);
            if (!off) { ctx.beginPath(); ctx.moveTo(-r * 0.45, r * 0.16); ctx.lineTo(tip[0] + r * 0.08, tip[1] - r * 0.06); ctx.strokeStyle = P.acc[1]; ctx.lineWidth = 2.6; ctx.stroke(); }
          }
        } },
      B3: { name: 'Sash (round 3)', note: 'the round-3 waist sash, for comparison', tatters: 3, back: (E, P) => SASH.back(E, P), overCloak: (E, P) => SASH.overCloak(E, P) },
    },
    maul: {   // the Maul: heavy. Every option is 12% wider in the body (the weapon is not scaled) and has shorter tatters
      M1: { name: 'Broad mantle', note: 'a heavy plate mantle over both shoulders (wide top) + a fur collar', tatters: 2, bodyW: 1.12,
        overCloak(E, P) { plateMantle(E, P); },
        overHood(E) { furCollar(E); } },
      M2: { name: 'Great helm', note: 'a flat-topped bucket helm with a cross slit (square head), plain cloak', tatters: 2, bodyW: 1.12, hoodPoly: true,
        hood(E) { const { r } = E; return [[r * 0.56, -r * 0.6], [r * 0.6, -r * 1.02], [r * 0.54, -r * 1.36], [r * 0.08, -r * 1.42], [-r * 0.44, -r * 1.38], [-r * 0.6, -r * 1.0], [-r * 0.56, -r * 0.6], [0, -r * 0.54]]; },
        hoodCols: P => P.metal,
        face(E) {
          const { r } = E;
          poly([[r * 0.14, -r * 1.0], [r * 0.62, -r * 1.02], [r * 0.62, -r * 0.9], [r * 0.14, -r * 0.88]]); ctx.fillStyle = '#05101a'; ctx.fill();
          poly([[r * 0.4, -r * 0.9], [r * 0.48, -r * 0.9], [r * 0.48, -r * 0.66], [r * 0.4, -r * 0.66]]); ctx.fill();
          eyeGlow(r * 0.5, -r * 0.95, E.t, 2.4, 1.0);
          ctx.beginPath(); ctx.moveTo(-r * 0.44, -r * 1.34); ctx.lineTo(r * 0.5, -r * 1.32); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
        } },
      M3: { name: 'Mantle + great helm', note: 'both: the widest, heaviest silhouette', tatters: 2, bodyW: 1.12, hoodPoly: true,
        hood: E => OPTS.maul.M2.hood(E), hoodCols: P => P.metal, face: (E, P) => OPTS.maul.M2.face(E, P),
        overCloak(E, P) { plateMantle(E, P); } },
    },
    ranged: {
      R1: { name: 'Quiver (round 1)', note: 'a quiver on the back, fletchings above the shoulder + a chest strap', tatters: 3,
        back(E, P) {
          const { r } = E;
          ctx.save(); ctx.translate(-r * 0.42, -r * 0.42); ctx.rotate(-0.42);
          for (let i = 0; i < 3; i++) {
            const ax = (i - 1) * r * 0.11, top = -r * (1.3 + (i % 2) * 0.12);
            ctx.beginPath(); ctx.moveTo(ax, -r * 0.7); ctx.lineTo(ax, top + r * 0.1); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#c9a77c'; ctx.lineWidth = 1.2; ctx.stroke();
            poly([[ax, top], [ax + r * 0.12, top + r * 0.3], [ax, top + r * 0.22], [ax - r * 0.12, top + r * 0.3]]); ctx.fillStyle = i === 1 ? `rgb(${RUNE})` : P.acc2; ctx.fill(); outline(1);
          }
          roundRectPath(ctx, -r * 0.2, -r * 0.82, r * 0.4, r * 1.3, r * 0.12); ctx.fillStyle = lgrad(-r * 0.2, 0, r * 0.2, 0, P.acc); ctx.fill(); outline(1.7);
          for (const by of [-r * 0.66, r * 0.28]) { ctx.beginPath(); ctx.moveTo(-r * 0.2, by); ctx.lineTo(r * 0.2, by); ctx.strokeStyle = P.acc2; ctx.lineWidth = 1.6; ctx.stroke(); }
          ctx.restore();
        },
        overCloak(E, P) {
          const { r } = E;
          ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.5); ctx.quadraticCurveTo(r * 0.1, -r * 0.05, -r * 0.42, r * 0.28);
          ctx.lineWidth = 4.4; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = P.acc[1]; ctx.stroke();
        } },
    },
    magic: {
      R1: { name: 'Tall cowl (round 1)', note: 'a tall cowl curling back + a long robe instead of tatters', tatters: 0,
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
          ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.3); ctx.quadraticCurveTo(r * 0.42, r * 0.3, r * 0.4, r * 0.82); ctx.strokeStyle = `rgba(${RUNE},0.85)`; ctx.lineWidth = 1.6; ctx.stroke();
          for (let i = 0; i < 3; i++) { const y = r * (-0.05 + i * 0.3); add(() => glow(r * 0.37, y, 4, RUNE, 0.5 + 0.3 * Math.sin(t * 3 + i))); }
        },
        overHood(E) { const { r, sway, t } = E; add(() => glow(-r * 0.93 - sway * 1.7, -r * 2.06, 7, RUNE, 0.6 + 0.2 * Math.sin(t * 4))); } },
    },
  };
  const KEYS = c => Object.keys(OPTS[c]);

  // ---------------------------------------------------------------- the body (a copy of drawWraithProfile with hooks) -----------------
  function eyeGlow(x, y, t, rx = 1.8, ry = 1.8) {   // the eye: glow in the figure's accent colour, a white core
    const blink = (t % 4.3) < 0.1 ? 0.25 : 1;
    ctx.globalCompositeOperation = 'lighter'; glow(x - 0.5, y, 8, RUNE, 0.6); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#f4ffff'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry * blink, 0, 0, TAU); ctx.fill();
  }
  function defaultFace(E) {
    const { r, t } = E;
    ctx.beginPath(); ctx.ellipse(r * 0.34, -r * 0.84, r * 0.16, r * 0.23, 0.15, 0, TAU); ctx.fillStyle = '#03121c'; ctx.fill();
    const blink = (t % 4.3) < 0.1 ? 0.25 : 1;
    eyeGlow(r * 0.42, -r * 0.88, t);
    ctx.fillStyle = `rgba(${RUNE},0.55)`; ctx.beginPath(); ctx.ellipse(r * 0.28, -r * 0.86, 1.2, 1.2 * blink, 0, 0, TAU); ctx.fill();
  }
  let SLEEVE = null;   // the arm colour of the class being drawn (limbStroke swaps the game's cyan arm for it)
  function drawClassProfile(p, x, y, vx, vy, sp, L, P) {
    const r = p.r, t = AT, a = p.aim, S = PROFILE_SCALE.player;
    const blade = G.weapon === 'blade', BP = blade ? bladeSidePose(p) : null;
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
    const BG = BP ? bladeSideGeom(BP, r) : null;
    if (BG && BG.behind) drawSideSword(BG.hand[0], BG.hand[1], BG.th, BG.L, BG.k);
    const trail = Math.min(sp, 700) * 0.035;
    const hemWave = i => Math.sin(t * 6 + i * 1.7) * 1.5;
    const sway = Math.sin(t * 3) * 2 + trail * 0.25;
    const E = { r, t, trail, sway, hw: hemWave, fx };
    ctx.save(); if (L.bodyW) ctx.scale(L.bodyW, 1);   // round 4: a wider body (the weapon is drawn after the restore, unscaled)
    if (L.back) L.back(E, P);
    const nT = L.tatters === undefined ? 4 : L.tatters;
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
    const hood = L.hood ? L.hood(E) : [[r * 0.5, -r * 0.98], [r * 0.46, -r * 0.62], [r * 0.12, -r * 0.5], [-r * 0.28, -r * 0.62],
      [-r * 0.6 - sway, -r * 1.12], [-r * 0.12, -r * 1.3], [r * 0.3, -r * 1.24]];
    if (L.hoodPoly) poly(hood); else smoothShape(ctx, hood);
    const HC = L.hoodCols ? L.hoodCols(P) : L.darkHood ? [P.cloak[1], P.cloak[2], P.cloak[3]] : P.hood;   // round 2: a hood of the robe's own dark cloth
    ctx.fillStyle = vGrad(L.darkHood ? -r * 1.8 : -r * 1.3, -r * 0.5, [[0, HC[0]], [0.55, HC[1]], [1, HC[2]]]); ctx.fill(); outline(1.6);
    ctx.strokeStyle = P.fold; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-r * 0.45 - sway * 0.7, -r * 1.05); ctx.quadraticCurveTo(-r * 0.05, -r * 0.95, r * 0.18, -r * 0.82); ctx.stroke();
    if (L.face) L.face(E, P); else defaultFace(E);
    if (L.overHood) L.overHood(E, P);
    ctx.restore();
    SLEEVE = L.sleeve ? L.sleeve(P) : P.sleeve;
    if (BP) drawBladeSide(BP, BG, r);
    else if (G.weapon === 'staff') drawStaffSide(p, r);
    else {
      const ca = Math.abs(Math.cos(a)), sa = Math.sin(a);
      const sh = [r * 0.12, -r * 0.36], hand = [ca * r * 0.92, -r * 0.1 + sa * r * 0.8];
      const el = [(sh[0] + hand[0]) / 2 - r * 0.08, (sh[1] + hand[1]) / 2 + r * 0.14];
      limbStroke(ctx, [sh, el, hand], 5, '#3aa6cc');
      circlePath(ctx, hand[0], hand[1], 2.6); ctx.fillStyle = '#c8f6ff'; ctx.fill(); outline(1);
      markPlayerMuzzle(hand[0], hand[1]);
    }
    SLEEVE = null;
    if (L.top) L.top(E, P);
    ctx.restore();
  }
  // a copy of drawPlayer (16b) that draws the class body; the shared core (glow, armour rim, motes) is unchanged
  function drawClassPlayer(p, x, y, L, P) {
    const r = p.r, t = AT;
    ctx.save();
    if (p.hurtT > 0 && Math.floor(p.hurtT * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.globalCompositeOperation = 'lighter';
    glow(x, y, 56, GL.base, p.invulnT > 0 ? 0.42 : 0.22);
    if (p.hidden > 0) { ctx.globalAlpha *= 0.5; ctx.filter = 'brightness(0.35)'; }
    if (!(p.hidden > 0) && G.player && armorNow(p) < 1) {
      glow(x, y - 16, 34, '235,245,255', 0.28);
      ctx.beginPath(); ctx.ellipse(x, y + 2, r + 10, (r + 10) * 0.42, 0, 0, TAU); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(235,245,255,0.75)'; ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    const vx = p.dash ? p.dash.dx * 600 : p.vx, vy = p.dash ? p.dash.dy * 600 : p.vy;
    drawClassProfile(p, x, y, vx, vy, Math.hypot(vx, vy), L, P);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const oa = t * 1.3 + i * TAU / 3; glow(x + Math.cos(oa) * r * 1.7, y + Math.sin(oa) * r * 1.2 - 3, 4, GL.mote, 0.7); }
    ctx.globalCompositeOperation = 'source-over';
    if (G.weapon === 'bow') drawBow(p, x, y);
    ctx.restore();
  }

  // ---------------------------------------------------------------- game hooks -------------------------------------------------------
  const ORIG_DP = drawPlayer, ORIG_LS = limbStroke, ORIG_DW = drawWorld, ORIG_WA = drawWeaponArt, ORIG_VM = variantMedal;
  limbStroke = function (g, pts, w, color, o) { return ORIG_LS(g, pts, w, SLEEVE && color === '#3aa6cc' ? SLEEVE : color, o); };
  // draw one figure of class c with option k ('T' = today), on a weapon swap (G.weapon / G.variant back afterwards)
  function figure(c, k, p, x, y, gk = ST.glow[CLASS_OF[c]]) {
    const ow = G.weapon, ov = G.variant; G.weapon = WPN[c]; G.variant = VAR[c] || null;
    GL = GLOW[CLASS_OF[c]][gk]; RUNE = ST.accents ? GL.mote : '120,240,255';
    try { if (k === 'T') ORIG_DP(p, x, y); else drawClassPlayer(p, x, y, OPTS[c][k], PALOF(c)); }
    finally { G.weapon = ow; G.variant = ov; }
  }
  const MANUAL = { line: 1, grid: 1, glow: 1, motion: 1 };
  drawPlayer = function (p, x, y) {
    if (p === G.player && MANUAL[ST.view]) return drawScene();
    if (p === G.player && ST.view === 'play') { const c = ST.live; GL = GLOW[CLASS_OF[c]][ST.glow[CLASS_OF[c]]]; RUNE = ST.accents ? GL.mote : '120,240,255';
      return ST.opt[c] === 'T' ? ORIG_DP(p, x, y) : drawClassPlayer(p, x, y, OPTS[c][ST.opt[c]], PALOF(c)); }
    return ORIG_DP(p, x, y);
  };
  drawWorld = function (alpha) {   // zoom: the world magnified around the scene centre (or the player in play), in logical units
    if (ST.zoom === 1 || ST.view === 'hub') return ORIG_DW(alpha);
    const p = G.player, cx = ST.view === 'play' && p ? clamp(p.x, 320, 960) : 640, cy = ST.view === 'play' && p ? clamp(p.y - 20, 180, 540) : 360;
    ctx.save(); ctx.translate(640, 360); ctx.scale(ST.zoom, ST.zoom); ctx.translate(-cx, -cy); ORIG_DW(alpha); ctx.restore();
  };

  // ---------------------------------------------------------------- recorded motion (from the real simulation) -----------------------
  const REC = {}, LOOP = 330;
  const snap = p => { const o = {}; for (const k in p) { const v = p[k]; if (typeof v === 'function') continue; try { o[k] = v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v; } catch (e) { /* skip */ } } return o; };
  function unlockAll() { const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; }   // the Bow and the Staff (in-memory save only)
  function freshRoom(w) {
    unlockAll(); HD.Save.data.weapon = w; HD.Save.data.stats.runs = Math.max(5, HD.Save.data.stats.runs);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.corpses.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;   // an empty floor: nothing in front of the figures
  }
  function record(c) {
    freshRoom(WPN[c]); G.variant = VAR[c] || null;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0;
    const x0 = p.x, y0 = p.y, out = [];
    for (let i = 0; i < LOOP; i++) {
      Input.down.clear(); Input.mouseX = 1000; Input.mouseY = 400;
      if (i >= 30 && i < 100) Input.down.add('Mouse0');                       // attack held 1.2 s (combo / charge / stream)
      if (i === 130) { Input.down.add('KeyD'); Input.dashAt = G.clock; }      // dash forward
      if (i > 130 && i < 136) Input.down.add('KeyD');
      if (i === 165) { Input.down.add('KeyA'); Input.dashAt = G.clock; }      // dash back
      if (i > 165 && i < 171) Input.down.add('KeyA');
      if (i === 120 || i === 215 || i === 310) { const q = G.player; q.x = q.px = x0; q.y = q.py = y0; q.vx = q.vy = 0; }   // back to the mark while idle (a visible hop)
      if (i === 230) { Input.down.add('Mouse2'); Input.specialAt = G.clock; } // special
      if (i > 230 && i < 262) Input.down.add('Mouse2');
      HD.step(1);
      const s = snap(G.player); s._dx = G.player.x - x0; s._dy = G.player.y - y0; out.push(s);
    }
    Input.down.clear(); Input.clear();
    REC[c] = out;
  }
  const PHASE = i => i < 30 ? 'idle' : i < 110 ? 'attack' : i < 130 ? 'idle' : i < 200 ? 'dash' : i < 230 ? 'idle' : i < 290 ? 'special' : 'idle';

  // ---------------------------------------------------------------- the scenes ---------------------------------------------------------
  const Z = () => ST.view === 'play' ? 1 : ST.zoom;
  const at = (dx, dy) => [640 + dx / Z(), 360 + dy / Z()];   // a screen offset from the centre -> world point (stays put under zoom)
  function restSnap(c) { const s = REC[c][20]; const o = Object.assign({}, s); o.aim = ST.face > 0 ? 0 : Math.PI; o.sideFx = ST.face; return o; }
  function label(str, x, y, size, col, w = '800') { text(str, x, y, size / Z(), col, 'center', w); }
  function drawScene() {
    if (!REC.blade) return;
    const z = Z();
    if (ST.view === 'line') {
      CLS.forEach((c, i) => {
        const [x, y] = at((i - 1.5) * 270, 40); figure(c, ST.opt[c], restSnap(c), x, y);
        label(CNAME[c], x, y + 44 / z, 15, '#ffffff');
        label(ST.opt[c] === 'T' ? 'Today' : `${OPTS[c][ST.opt[c]].name} · ${GLOW[CLASS_OF[c]][ST.glow[CLASS_OF[c]]].name}`, x, y + 62 / z, 11, COLORS.uiDim, '700');
      });
    } else if (ST.view === 'grid') {   // every option of each figure, with its class glow
      const cx = [-420, -210, 0, 210, 420], ry = [-215, -75, 65, 205];
      CLS.forEach((c, i) => {
        const [lx, ly] = at(-575, ry[i] - 20); label(CNAME[c], lx, ly, 13, '#ffffff'); label(PALOF(c).name, lx, ly + 17 / z, 11, COLORS.uiDim, '700');
        ['T', ...KEYS(c)].forEach((k, j) => { const [x, y] = at(cx[j], ry[i]); figure(c, k, restSnap(c), x, y);
          label(k === 'T' ? 'Today' : OPTS[c][k].name, x, y + 38 / z, 11, k === ST.opt[c] ? '#ffe08a' : COLORS.uiDim, '700'); });
      });
    } else if (ST.view === 'glow') {   // the chosen option of each figure with each glow of its class
      const cx = [-390, -130, 130, 390], ry = [-215, -75, 65, 205];
      CLS.forEach((c, i) => {
        const [lx, ly] = at(-575, ry[i] - 20); label(CNAME[c], lx, ly, 13, '#ffffff'); label(ST.opt[c] === 'T' ? 'Today' : OPTS[c][ST.opt[c]].name, lx, ly + 17 / z, 11, COLORS.uiDim, '700');
        const k = ST.opt[c] === 'T' ? KEYS(c)[0] : ST.opt[c];
        ['T', 'A', 'B'].forEach((gk, j) => { const [x, y] = at(cx[j + 1], ry[i]); figure(c, k, restSnap(c), x, y, gk);
          label(GLOW[CLASS_OF[c]][gk].name, x, y + 38 / z, 11, gk === ST.glow[CLASS_OF[c]] ? '#ffe08a' : COLORS.uiDim, '700'); });
        const [tx, ty] = at(cx[0], ry[i]); figure(c, 'T', restSnap(c), tx, ty, 'T'); label('Today', tx, ty + 38 / z, 11, COLORS.uiDim, '700');
      });
    } else if (ST.view === 'motion') {
      const f = Math.floor((performance.now() / 1000) * 60 * (ST.slow ? 0.25 : 1)) % LOOP;
      CLS.forEach((c, i) => {
        const s = REC[c][f], [x, y] = at(-420, (i - 1.5) * 140 + 40);   // stacked rows: the dash runs right (~200 px) without hitting a neighbour
        figure(c, ST.opt[c], s, x + s._dx, y + s._dy);
        label(CNAME[c], x - 90 / z, y, 15, '#ffffff');
      });
      const [x, y] = at(0, -250); label(`${PHASE(f)}${ST.slow ? '  (x0.25)' : ''}`, x, y, 14, '#ffe08a');
    }
  }

  // ---------------------------------------------------------------- the hub class cards ------------------------------------------------
  let inPanel = false;
  variantMedal = function (...a) { inPanel = true; try { return ORIG_VM(...a); } finally { inPanel = false; } };
  const ACC_RGB = { melee: '150,175,255', ranged: '170,200,150', magic: '140,130,230' };
  drawWeaponArt = function (id, x, y, s = 1, sel = false, t = AT) {
    if (inPanel || ST.hub === 'T' || G.state !== 'hub' || !REC.blade) return ORIG_WA(id, x, y, s, sel, t);
    const c = CLS.find(q => WPN[q] === id);
    const rgb = ST.hub === 'C' ? ACC_RGB[CLASS_OF[c]] : id === 'staff' ? '190,140,255' : '95,243,255';
    ctx.save(); ctx.translate(x, y);
    const mg = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * s); mg.addColorStop(0, `rgba(${rgb},${sel ? 0.26 : 0.13})`); mg.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 34 * s, 0, TAU); ctx.fill();
    ctx.lineWidth = ST.hub === 'C' ? 1.6 : 1; ctx.strokeStyle = `rgba(${rgb},${sel ? 0.5 : 0.2})`; ctx.beginPath(); ctx.arc(0, 0, 31 * s, 0, TAU); ctx.stroke();
    ctx.restore();
    const ps = Object.assign({}, REC[c][20], { aim: -0.5, sideFx: 1, hurtT: 0, invulnT: 0 });
    if (ST.hub === 'B') {   // bigger figure breaking the medallion's top, the weapon's own art as a small badge
      ctx.save(); ctx.translate(x - 4, y + 24); ctx.scale(1.3, 1.3); figure(c, ST.opt[c], ps, 0, 0); ctx.restore();
      ORIG_WA(id, x + 24, y + 22, 0.36, sel, t);
    } else { ctx.save(); ctx.translate(x - 2, y + 19); figure(c, ST.opt[c], ps, 0, 0); ctx.restore(); }
  };

  // ---------------------------------------------------------------- scene setup ------------------------------------------------------
  function setup() {
    Input.clear();
    if (ST.view === 'hub') {
      HD.setManual(true); HD.setBot(false);
      unlockAll();
      HD.goHub(); return;
    }
    if (ST.view === 'play') {
      unlockAll(); HD.Save.data.weapon = WPN[ST.live]; HD.Save.data.stats.runs = Math.max(5, HD.Save.data.stats.runs);
      HD.newRun(Math.floor(Math.random() * 1e6)); G.variant = VAR[ST.live] || null; G.state = 'play'; G.biome = ST.biome; View.staticDirty = true; G.tutorial = null;
      HD.setGod(ST.god); HD.setBot(ST.bot); HD.setManual(false); return;
    }
    HD.setManual(true); HD.setBot(false);
    freshRoom('blade'); G.biome = ST.biome; View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 470;
    if (ST.foes) {   // a few foes with their telegraphs, to check the palettes against them (positions from the room's own spawns)
      for (const ty of ['hexer', 'bonecaller', 'thrall', 'flarecaster', 'lasher', 'husk', 'stalker']) { try { HD.spawn(ty); } catch (e) { /* not in this build */ } }
      HD.step(150);
      for (const e of G.enemies) e.hp = Math.max(e.hp, 1e6);
      G.player.hp = G.player.maxHp;
    }
    G.banner = null; G.toasts.length = 0; G.tip = null;
  }

  // ---------------------------------------------------------------- toolbar -----------------------------------------------------------
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexDirection: 'column', gap: '4px', font: '600 12px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.92)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550', maxWidth: '96vw' });
  ['mousedown', 'mouseup', 'click', 'contextmenu', 'wheel'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation()));
  function render() {
    bar.innerHTML = '';
    let row;
    const newRow = () => { row = document.createElement('div'); Object.assign(row.style, { display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' }); bar.appendChild(row); };
    const lab = (t, w) => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = 0.7; if (w) s.style.minWidth = w; row.appendChild(s); };
    const btn = (t, on, f, re = true, tip = '') => { const b = document.createElement('button'); b.textContent = t; b.title = tip; Object.assign(b.style, { font: 'inherit', padding: '3px 8px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid ' + (on ? '#5ff3ff' : '#3a3550'), background: on ? '#123a44' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); if (re) setup(); render(); b.blur(); }; row.appendChild(b); };
    newRow(); lab('Widok:');
    [['line', 'Zestawienie (spoczynek)'], ['grid', 'Wszystkie opcje'], ['glow', 'Poświata'], ['motion', 'Ruch: atak, dash, special'], ['play', 'Graj sam'], ['hub', 'Karta w hubie']].forEach(([k, t]) => btn(t, ST.view === k, () => { ST.view = k; }));
    lab('  Zoom:'); [1, 2].forEach(z => btn(z + '×', ST.zoom === z, () => { ST.zoom = z; }, false));
    for (const c of CLS) {
      newRow(); lab(CNAME[c] + ':', '118px');
      btn('Dziś', ST.opt[c] === 'T', () => { ST.opt[c] = 'T'; }, false);
      KEYS(c).forEach(k => btn(OPTS[c][k].name, ST.opt[c] === k, () => { ST.opt[c] = k; }, false, OPTS[c][k].note));
      if (ST.view === 'play') btn('▶ graj tą klasą', ST.live === c, () => { ST.live = c; });
    }
    newRow(); lab('Poświata:');
    for (const k of CLASSES) { lab(' ' + KNAME[k]); ['T', 'A', 'B'].forEach(g => btn(GLOW[k][g].name, ST.glow[k] === g, () => { ST.glow[k] = g; }, false)); }
    btn(ST.accents ? 'oko i runy w kolorze poświaty' : 'oko i runy: cyjan', ST.accents, () => { ST.accents = !ST.accents; }, false);
    newRow();
    if (ST.view !== 'hub') { lab('Biom:'); ['1', '2', '3', '4'].forEach((t, i) => btn(t, ST.biome === i, () => { ST.biome = i; })); }
    if (MANUAL[ST.view]) btn(ST.foes ? 'wrogowie: tak' : 'wrogowie: nie', ST.foes, () => { ST.foes = !ST.foes; });
    if (ST.view === 'line' || ST.view === 'grid' || ST.view === 'glow') btn(ST.face > 0 ? 'twarzą w prawo' : 'twarzą w lewo', true, () => { ST.face = -ST.face; }, false);
    if (ST.view === 'motion') btn(ST.slow ? 'tempo ×0.25' : 'tempo ×1', ST.slow, () => { ST.slow = !ST.slow; }, false);
    if (ST.view !== 'hub') btn(ST.hud ? 'HUD: tak' : 'HUD: nie', ST.hud, () => { ST.hud = !ST.hud; }, false);
    if (ST.view === 'play') { btn(ST.god ? 'nieśmiertelność: tak' : 'nieśmiertelność: nie', ST.god, () => { ST.god = !ST.god; HD.setGod(ST.god); }, false);
      btn(ST.bot ? 'bot gra: tak' : 'bot gra: nie', ST.bot, () => { ST.bot = !ST.bot; HD.setBot(ST.bot); }, false); btn('nowy pokój', false, () => {}); }
    if (ST.view === 'hub') { lab('Karta:'); [['T', 'Dziś (broń)'], ['A', 'A · postać w medalionie'], ['B', 'B · większa postać + plakietka broni'], ['C', 'C · A + kolor klasy']].forEach(([k, t]) => btn(t, ST.hub === k, () => { ST.hub = k; }, false)); }
    lab('   H: ukryj pasek · F11: pełny ekran');
  }
  const ORIG_HUD = drawHUD;
  drawHUD = function (...a) { if (ST.hud) return ORIG_HUD(...a); };
  addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; }, true);
  addEventListener('load', () => {
    for (const c of CLS) record(c);
    setup(); document.body.appendChild(bar); render();
  });
  window.PROTO = { ST, setup, render, REC, OPTS, PAL };
})();
