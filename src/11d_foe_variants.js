// =====================================================================================
// §11d FOE VARIANTS — the crypt foes that follow you into later biomes wear that biome's
// colours and name (0.82). Behaviour and numbers are unchanged: only look and name differ.
// Each variant recolours the foe's identity colours (listed per foe) to a new hue, scaled
// saturation and lightness; bone, eyes and outlines keep their crypt colours. `trim` adds a
// small biome detail on top of the body (glowing embers, moss and leaves).
// =====================================================================================
const FOE_KEYS = {   // the colours (hex or 'r,g,b') that carry each foe's identity
  husk: ['#e8d4b2', '#907b63', '#2c221b', '#9d8770', '#3d302b', '#4b3b33', '#6b5a48'],
  bonecaller: ['#cfb0f7', '#7148ae', '#1f0e38', '#4a2a78', '#6a43a6', '#170a2b', '#8a5ac0'],
  brute: ['#a5503a', '#8e412d', '#6b3322', '#e7a08a', '#eab094', '#b9703f', '#a75c30', '#7a3e1c', '#2b1209', '#2a100a',
    '#4f4572', '#342b52', '#8a7fa8', '#8d82b3', '#2a2340', '#cfc6e8', '#8f86a3', '#9a7fae'],
  swarmer: ['#c9a22a', '#6a5010', '#7a5a16', '#4e3a0e', '#3e2f0a', '#ffeb8a', '#fff2a8'],
  hexer: ['#0b2617', '#0c2b1b', '#12402a', '#14472c', '#1c5c3a', '#2a7a4c', '#2a8a55', '#2f9a5e', '#3fa86c', '#7fe8ad', '#d6ffe6', '98,227,154', '#04120a'],
};
FOE_KEYS.elite = FOE_KEYS.brute;

const FOE_VARIANTS = {
  cinder: {   // soot, slag and iron, lit from inside
    husk: { name: 'Ash Husk', hue: 25, sat: 0.25, lit: 0.72, trim: 'ember' },
    bonecaller: { name: 'Ashcaller', hue: 205, sat: 0.45, lit: 0.85, trim: 'ember' },
    brute: { name: 'Slag Brute', hue: 18, sat: 0.55, lit: 0.62, trim: 'ember' },
    elite: { name: 'Elite Slag Brute', hue: 18, sat: 0.55, lit: 0.62, trim: 'ember' },
    swarmer: { name: 'Cinder Mite', hue: 12, sat: 1.0, lit: 0.9, trim: null },
    hexer: { name: 'Soot Hexer', hue: 38, sat: 0.9, lit: 0.95, trim: 'ember' },
  },
  roots: {    // bark, moss and bloom
    husk: { name: 'Mossbound Husk', hue: 95, sat: 0.7, lit: 0.9, trim: 'moss' },
    bonecaller: { name: 'Thorncaller', hue: 345, sat: 0.75, lit: 0.95, trim: 'moss' },
    brute: { name: 'Barkhide Brute', hue: 30, sat: 0.45, lit: 0.8, trim: 'moss' },
    elite: { name: 'Elite Barkhide', hue: 30, sat: 0.45, lit: 0.8, trim: 'moss' },
    swarmer: { name: 'Spore Gnat', hue: 285, sat: 0.7, lit: 1.0, trim: null },
    hexer: { name: 'Bloom Hexer', hue: 320, sat: 0.85, lit: 1.0, trim: 'moss' },
  },
  court: {    // gilt and ash (0.97): pale gold, a cold blue for the hexer
    husk: { name: 'Gilded Husk', hue: 42, sat: 0.45, lit: 1.0, trim: null },
    bonecaller: { name: 'Dawncaller', hue: 40, sat: 0.6, lit: 1.05, trim: null },
    brute: { name: 'Gilded Brute', hue: 40, sat: 0.55, lit: 0.95, trim: null },
    elite: { name: 'Elite Gilded Brute', hue: 40, sat: 0.55, lit: 0.95, trim: null },
    swarmer: { name: 'Ash Moth', hue: 30, sat: 0.3, lit: 1.1, trim: null },
    hexer: { name: 'Eclipse Hexer', hue: 225, sat: 0.7, lit: 1.05, trim: null },
  },
};

function foeVariant(type) { const v = FOE_VARIANTS[biomeDef().id]; return (v && v[type]) || null; }
function foeName(e) { return e.skin ? e.skin.name : e.def.name; }

// --- palette remap used by the crypt foe art (16c): pc('#hex') / pcRgb('r,g,b') -------------
let FOE_SKIN = null, FOE_SKIN_TYPE = null;
const _pcCache = new Map();
function _remap(r, g, b, s) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  sat = clamp(sat * s.sat, 0, 1); const L = clamp(l * s.lit, 0, 1), h = s.hue / 360;
  const q = L < 0.5 ? L * (1 + sat) : L + sat - L * sat, p = 2 * L - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
}
function pc(hex) {
  const s = FOE_SKIN; if (!s || !FOE_KEYS[FOE_SKIN_TYPE].includes(hex)) return hex;
  const k = s.name + hex; let v = _pcCache.get(k);
  if (!v) {
    const n = parseInt(hex.slice(1), 16), [r, g, b] = _remap(n >> 16, (n >> 8) & 255, n & 255, s);
    v = '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); _pcCache.set(k, v);
  }
  return v;
}
function pcRgb(rgb) {
  const s = FOE_SKIN; if (!s || !FOE_KEYS[FOE_SKIN_TYPE].includes(rgb)) return rgb;
  const k = s.name + rgb; let v = _pcCache.get(k);
  if (!v) { const [r, g, b] = rgb.split(',').map(Number); v = _remap(r, g, b, s).join(','); _pcCache.set(k, v); }
  return v;
}
