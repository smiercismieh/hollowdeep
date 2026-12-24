// =====================================================================================
// §6 ARENA — walls, obstacle templates, collision
// =====================================================================================
const FLOOR = CONFIG.arena.floor;
const WALL_RECTS = [
  { x: 0, y: 0, w: 1280, h: FLOOR.y0, wall: true },
  { x: 0, y: FLOOR.y1, w: 1280, h: 720 - FLOOR.y1, wall: true },
  { x: 0, y: 0, w: FLOOR.x0, h: 720, wall: true },
  { x: FLOOR.x1, y: 0, w: 1280 - FLOOR.x1, h: 720, wall: true },
];
// Obstacle templates: footprints inside the floor. Keep gaps >= ~70 px so nothing jams.
const OBSTACLE_TEMPLATES = [
  { name: 'Four Pillars', rects: [
    { x: 300, y: 196, w: 60, h: 60 }, { x: 920, y: 196, w: 60, h: 60 },
    { x: 300, y: 470, w: 60, h: 60 }, { x: 920, y: 470, w: 60, h: 60 } ] },
  { name: 'Broken Altar', rects: [
    { x: 570, y: 300, w: 140, h: 72 },
    { x: 220, y: 170, w: 48, h: 48 }, { x: 1012, y: 170, w: 48, h: 48 },
    { x: 220, y: 520, w: 48, h: 48 }, { x: 1012, y: 520, w: 48, h: 48 } ] },
  { name: 'Collapsed Halls', rects: [
    { x: 200, y: 250, w: 220, h: 44 }, { x: 860, y: 250, w: 220, h: 44 },
    { x: 520, y: 460, w: 240, h: 44 } ] },
  { name: 'Crypt Teeth', rects: [
    { x: 250, y: 160, w: 44, h: 44 }, { x: 500, y: 250, w: 44, h: 44 },
    { x: 736, y: 250, w: 44, h: 44 }, { x: 986, y: 160, w: 44, h: 44 },
    { x: 370, y: 470, w: 44, h: 44 }, { x: 866, y: 470, w: 44, h: 44 } ] },
];
// The Gloaming Court (0.97) has its own layouts: open floors, a few tall columns standing close to the walls
// (in side view they are drawn upright and sorted with the bodies, see 16p), sometimes a fallen one lying low.
// Columns are 40 x 40 footprints; keep them off the entry (640, 610) and the door lanes.
const COURT_TEMPLATES = [
  { name: 'Open Court', rects: [{ x: 150, y: 330, w: 40, h: 40, column: true }, { x: 1090, y: 330, w: 40, h: 40, column: true }] },
  { name: 'Colonnade', rects: [
    { x: 190, y: 150, w: 40, h: 40, column: true }, { x: 1050, y: 150, w: 40, h: 40, column: true },
    { x: 190, y: 500, w: 40, h: 40, column: true }, { x: 1050, y: 500, w: 40, h: 40, column: true } ] },
  { name: 'Broken Nave', rects: [
    { x: 340, y: 200, w: 40, h: 40, column: true }, { x: 900, y: 200, w: 40, h: 40, column: true }, { x: 620, y: 430, w: 40, h: 40, column: true } ] },
  { name: 'Fallen Colonnade', rects: [
    { x: 180, y: 190, w: 40, h: 40, column: true }, { x: 1060, y: 450, w: 40, h: 40, column: true },
    { x: 520, y: 290, w: 240, h: 34, fallen: true } ] },
];
// The Cinderworks (0.97.94, HD-098, Maciej's picks): the same 84 x 56 blocks, only 1-4 of them, so the floor stays open; the room's own
// danger is in the walls: vents = steam nozzles [x, y, direction the jet blows] (13c). Keep lanes off the entry (640, 610) and the blocks.
const cinderBlock = (cx, cy) => ({ x: cx - 42, y: cy - 28, w: 84, h: 56 });
const CINDER_TEMPLATES = [
  { name: 'Diagonal', rects: [cinderBlock(340, 250), cinderBlock(940, 460)], vents: [[1240, 250, 'w'], [40, 460, 'e']] },
  { name: 'Flanks', rects: [cinderBlock(210, 360), cinderBlock(1070, 360)], vents: [[545, 64, 's'], [735, 64, 's']] },
  { name: 'Center Post', rects: [cinderBlock(640, 340)], vents: [[40, 230, 'e'], [1240, 490, 'w']] },
  { name: 'Four Corners', rects: [cinderBlock(230, 210), cinderBlock(1050, 210), cinderBlock(230, 500), cinderBlock(1050, 500)], vents: [[545, 64, 's']] },
];
// The Crypt and the Vault (experiment, HD-100): 1-4 blocks a room, the working part in the walls (13h).
// flows = sluices in the back wall [x]; thorns = brambles on a side wall [side, y0, y1]. Keep both off the entry, the doors and the blocks.
const blockAt = (cx, cy, w, h) => ({ x: cx - w / 2, y: cy - h / 2, w, h });
const CRYPT_TEMPLATES = [
  { name: 'Three Graves', rects: [blockAt(640, 250, 52, 52), blockAt(330, 380, 52, 52), blockAt(950, 380, 52, 52)], flows: [545] },
  { name: 'Fallen Nave', rects: [blockAt(390, 240, 140, 44), blockAt(890, 450, 140, 44)], flows: [735] },
  { name: 'Inner Pillars', rects: [blockAt(430, 260, 52, 52), blockAt(850, 260, 52, 52), blockAt(430, 450, 52, 52), blockAt(850, 450, 52, 52)], flows: [545, 735] },
  { name: 'Lone Altar', rects: [blockAt(860, 300, 140, 66)], flows: [545] },
];
const ROOTS_TEMPLATES = [
  { name: 'Landslip', rects: [blockAt(350, 280, 150, 44), blockAt(930, 440, 60, 60)], thorns: [['w', 330, 590], ['e', 130, 360]] },
  { name: 'Clearing', rects: [blockAt(270, 250, 52, 52), blockAt(1010, 250, 52, 52), blockAt(640, 440, 60, 52)], thorns: [['w', 160, 400], ['e', 160, 400]] },
  { name: 'Root Gate', rects: [blockAt(440, 350, 44, 104), blockAt(840, 350, 44, 104)], thorns: [['w', 90, 290], ['w', 410, 630]] },
  { name: 'Lone Boulder', rects: [blockAt(800, 290, 110, 66)], thorns: [['w', 120, 330], ['e', 400, 620]] },
];
const BIOME_TEMPLATES = { court: COURT_TEMPLATES, cinder: CINDER_TEMPLATES, crypt: CRYPT_TEMPLATES, roots: ROOTS_TEMPLATES };
const templatesOf = id => CONFIG[id] && CONFIG[id].own === false ? OBSTACLE_TEMPLATES : BIOME_TEMPLATES[id] || OBSTACLE_TEMPLATES;
const TORCHES = [
  { x: 232, y: 42 }, { x: 470, y: 42 }, { x: 810, y: 42 }, { x: 1058, y: 42 },   // between the HUD corners and the doors (300 / 400, 880 / 980)
  { x: 22, y: 300 }, { x: 22, y: 520 }, { x: 1258, y: 300 }, { x: 1258, y: 520 },
];

// --- biomes -----------------------------------------------------------------------------
const biomeDef = () => CONFIG.biomes[G.biome || 0];
const TOTAL_CHAMBERS = CONFIG.biomes.reduce((n, b) => n + b.chambers, 0);
const TOTAL_DEPTH = CONFIG.biomes.reduce((n, b) => n + b.chambers + (b.boss ? 1 : 0), 0);   // chambers + bosses
// Visual identity per biome (static layer, props, lights, ambience, door stones). Visual only.
const BIOME_LOOK = {
  crypt: {
    brick: [250, 14, 18, 8, 14, 5], floorGrad: ['#120e22', '#1b1532'], tile: [248, 16, 17, 10, 9.5, 4.5],
    crack: 'rgba(5,3,12,0.55)', crackGlow: 'rgba(95,243,255,0.25)', crackGlowChance: 0.025, pools: 'water',
    rune: '95,243,255', ledge: '#4b4076', wallFill: '#2c2446',
    obstacle: { top: '#4d4170', bottom: '#231c3a', bevel: 'rgba(170,150,235,0.38)', rubble: '#322a4c', rubbleHi: 'rgba(160,140,220,0.25)', moss: 'rgba(70,150,120,0.35)', glyph: '120,245,255', iron: false },
    light: '255,150,70', sconce: 'torch', fog: [['110,80,190', 0.12], ['60,170,200', 0.07]], ambient: 'motes',
    door: { stones: ['#3b3160', '#342b55', '#40356a'], key: '#4a3f78', sill: '#4b4076', edge: 'rgba(170,150,230,0.35)', sillHi: 'rgba(200,185,255,0.25)' },
  },
  cinder: {
    brick: [12, 12, 17, 8, 12, 5], floorGrad: ['#150c0a', '#211410'], tile: [14, 12, 13, 8, 8.5, 4],
    crack: 'rgba(6,3,2,0.6)', crackGlow: 'rgba(255,120,40,0.5)', crackGlowChance: 0.03, pools: 'magma', floor: 'basalt',
    rune: '255,130,60', ledge: '#6a4535', wallFill: '#2e1f1b',
    obstacle: { top: '#56403a', bottom: '#1d1310', bevel: 'rgba(255,190,140,0.3)', rubble: '#3a2822', rubbleHi: 'rgba(255,170,120,0.2)', moss: 'rgba(12,8,6,0.55)', glyph: '255,140,60', iron: true },
    light: '255,115,40', sconce: 'brazier', fog: [['170,60,25', 0.1], ['110,35,15', 0.09]], ambient: 'cinders',
    door: { stones: ['#4a352f', '#3f2d28', '#553c33'], key: '#6e4b3c', sill: '#6a4535', edge: 'rgba(255,190,150,0.3)', sillHi: 'rgba(255,200,170,0.25)' },
  },
  roots: {   // overgrown underground temple: mossy green stone, roots, bioluminescent teal
    brick: [150, 10, 14, 6, 13, 5], floorGrad: ['#0b1412', '#111d19'], tile: [148, 14, 16, 8, 9, 4],
    crack: 'rgba(3,8,6,0.55)', crackGlow: 'rgba(90,255,190,0.32)', crackGlowChance: 0.035, pools: 'roots',
    rune: '90,255,190', ledge: '#3c5a4c', wallFill: '#1a2722',
    obstacle: { top: '#5c7a68', bottom: '#1c2c25', bevel: 'rgba(200,255,225,0.45)', rubble: '#33473d', rubbleHi: 'rgba(170,250,210,0.3)', moss: 'rgba(80,210,120,0.6)', glyph: '120,255,205', iron: false },   // lighter than the floor so cover reads at a glance
    light: '110,255,200', sconce: 'glowcap', fog: [['40,170,120', 0.1], ['20,90,130', 0.08]], ambient: 'spores',
    door: { stones: ['#2f4038', '#2a3a32', '#36493f'], key: '#3e5a4c', sill: '#3c5a4c', edge: 'rgba(150,240,200,0.3)', sillHi: 'rgba(180,255,220,0.25)' },
  },
  court: {   // a dying sun-king's hall: pale gold-veined marble, gilded trim, ash falling through the broken roof, a cold moon behind it all
    brick: [36, 12, 22, 8, 16, 5], floorGrad: ['#2a2420', '#1d1917'], tile: [38, 10, 30, 8, 13, 4],
    crack: 'rgba(10,8,6,0.5)', crackGlow: 'rgba(255,210,130,0.3)', crackGlowChance: 0.03, pools: 'ash', floor: 'marble', mosaic: true, columns: true,
    rune: '255,214,140', ledge: '#8a7240', wallFill: '#241e1b',
    obstacle: { top: '#d8ccb4', bottom: '#6e6352', bevel: 'rgba(255,240,210,0.5)', rubble: '#8a7e6a', rubbleHi: 'rgba(255,236,200,0.35)', moss: 'rgba(60,52,44,0.5)', glyph: '255,210,130', iron: false },
    light: '255,206,140', sconce: 'sunlamp', fog: [['255,180,100', 0.07], ['130,150,220', 0.08]], ambient: 'ashfall',
    door: { stones: ['#5a4e40', '#4e4337', '#655746'], key: '#9a7c46', sill: '#8a7240', edge: 'rgba(255,225,170,0.35)', sillHi: 'rgba(255,235,190,0.3)' },
  },
};
const look = () => BIOME_LOOK[biomeDef().id];
// Best progress as a label for the hub record ("Crypt 4 / 6", "The Warden slain", ...).
function progressLabel(d) {
  if (d <= 0) return '—';
  if (d >= TOTAL_DEPTH) return 'Escaped the deep';
  for (const b of CONFIG.biomes) {
    if (d <= b.chambers) return `${b.short} ${d} / ${b.chambers}`;
    d -= b.chambers;
    if (b.boss) { if (d === 1) return `${b.bossName} slain`; d -= 1; }
  }
  return 'Escaped the deep';
}

function buildArena(rng) {
  const t = rng.pick(templatesOf(biomeDef().id));
  const obstacles = t.rects.map(r => ({ x: r.x, y: r.y, w: r.w, h: r.h, glyph: rng.int(0, 3), column: !!r.column, fallen: !!r.fallen }));
  const A = { template: t.name, obstacles, rects: WALL_RECTS.concat(obstacles) };
  if (t.vents) A.vents = t.vents;   // 0.97.94 (13c)
  if (t.flows) A.flows = t.flows; if (t.thorns) A.thorns = t.thorns;   // HD-100 (13h)
  return A;
}

// Push a circle entity out of an AABB. Returns true if it collided.
function resolveCircleRect(e, r, rad) {
  const cx = clamp(e.x, r.x, r.x + r.w), cy = clamp(e.y, r.y, r.y + r.h);
  const dx = e.x - cx, dy = e.y - cy, d2 = dx * dx + dy * dy;
  if (d2 >= rad * rad) return false;
  if (d2 > 1e-8) {
    const d = Math.sqrt(d2), push = rad - d;
    e.x += (dx / d) * push; e.y += (dy / d) * push;
  } else {
    // centre inside the rect: leave through the nearest face
    const l = e.x - r.x, rr = r.x + r.w - e.x, t = e.y - r.y, b = r.y + r.h - e.y;
    const m = Math.min(l, rr, t, b);
    if (m === l) e.x = r.x - rad; else if (m === rr) e.x = r.x + r.w + rad;
    else if (m === t) e.y = r.y - rad; else e.y = r.y + r.h + rad;
  }
  return true;
}
function collideWorld(e, rad) {
  let hit = false;
  for (let pass = 0; pass < 2; pass++) {
    for (const r of G.arena.rects) if (resolveCircleRect(e, r, rad)) hit = true;
  }
  e.x = clamp(e.x, FLOOR.x0 + rad, FLOOR.x1 - rad);
  e.y = clamp(e.y, FLOOR.y0 + rad, FLOOR.y1 - rad);
  return hit;
}
function circleFree(x, y, rad, margin = 0) {
  if (x - rad < FLOOR.x0 + margin || x + rad > FLOOR.x1 - margin || y - rad < FLOOR.y0 + margin || y + rad > FLOOR.y1 - margin) return false;
  for (const r of G.arena.obstacles) {
    const cx = clamp(x, r.x, r.x + r.w), cy = clamp(y, r.y, r.y + r.h);
    if (dist2(x, y, cx, cy) < (rad + margin) * (rad + margin)) return false;
  }
  return true;
}
function pointInRects(x, y, pad = 0) {
  for (const r of G.arena.rects) if (x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad) return true;
  return false;
}

