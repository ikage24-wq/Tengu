// Rig 2's lighting and shading maths (docs/rigging.md section 19, 2026-11-30; the player: "learn lighting and
// shading for characters and maps"). Pure functions, no canvas, so the tests can check every one: the
// character pass (rig2/lightchar.js) and the map pass (rig2/lightmap.js) take all their colours and numbers
// from here.
//
// Colours are worked in OKLab / OKLCh (Bjorn Ottosson's perceptual space: a step of lightness looks the same
// size in any hue, and a hue turns without the colour going muddy), then mapped back into sRGB by lowering only
// the chroma, so a shifted colour always stays a real colour of the same lightness and hue.
//
//   KEY                        the one key light: from the upper left (the bases are drawn lit that way), a
//                              little toward the viewer; every area may add its own lights
//   ramp(base, { skin })       the bands of one colour: deep (the core shadow), shade, term (the terminator:
//                              where light turns to shade, warmer and more saturated, most on skin), base,
//                              light, high (the highlight), and its ink: ink, inkLit (lighter on the lit side),
//                              inkShade (deeper in the shade). Shadows turn cool toward violet and blue and
//                              never go grey or black; lights turn warm toward gold.
//   falloff(d, R, core)        a light's strength at distance d: the inverse square, softened inside `core`
//                              and windowed to reach 0 smoothly at R (Unreal's falloff)
//   flicker(kind, seed, t)     a light's flicker, 1 at full: seeded smooth noise (never Math.random, never the
//                              real clock: the same seed and time always give the same value); 'magic' glows
//                              pulse slowly instead
//   gradeAt(hour, { weather, area })   the hour's colour grade (Graveyard Keeper's per-hour looks): dawn, day,
//                              golden hour, dusk, night keys blended smoothly; rain darker and cooler, snow
//                              brighter and cooler; cached in sixteenths of an hour. Its brightness (`amb`,
//                              multiplied, near neutral in the warm hours so greens and pinks never go to mud)
//                              and its colour (`tint`, laid on softly) are kept apart
//   graded(grade, col, k)      a colour as the grade leaves it (far layers take their colours this way, no
//                              canvas pass); exposure(grade) how bright the art reads under it
//   windowLit(hour, seed), lampLit(hour, seed)   each window lights up at its own moment at dusk (and some
//                              go dark late at night); street lamps come on one after another
//   atmos(col, depth, grade)   a far layer's colour: toward the sky's haze, with less contrast
//   charLightAt(grade, lights, x, y, h, t, opts)   the light a character takes where it stands: its ambient
//                              (never darker than READ_FLOOR, so it always reads), the shade and terminator
//                              tints, the key, rim and bounce lights, its feet's darkening, the nearest local
//                              lights (each its direction and strength) and its contact shadow

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};

// ---------- Colour ----------

export function hexRgb(c) {
  if (Array.isArray(c)) return c;
  let h = String(c).trim();
  if (h.startsWith('rgb')) return h.replace(/[^\d.,]/g, '').split(',').slice(0, 3).map(Number);
  h = h.replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbHex = (rgb) => `#${rgb.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')}`;
export const rgba = (c, a) => {
  const [r, g, b] = hexRgb(c);
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${clamp(a, 0, 1).toFixed(3)})`;
};
const lin = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const gam = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.sign(c) * Math.abs(c) ** (1 / 2.4) - 0.055);

// sRGB (0-255) to OKLab [L 0-1, a, b].
export function toLab(c) {
  const [r, g, b] = hexRgb(c).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
// OKLab back to sRGB (0-255, not clamped: out of range means out of gamut).
export function labRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
}
const fits = (rgb) => rgb.every((v) => v >= -0.5 && v <= 255.5);
// [L, C (chroma), h (hue, degrees)].
export function toLch(c) {
  const [L, a, b] = toLab(c);
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}
// OKLCh to a hex colour: the chroma lowered (never the lightness or the hue) until it's a real sRGB colour.
export function lchHex([L, C, h]) {
  const Lc = clamp(L, 0, 1);
  const r = (h * Math.PI) / 180;
  const at = (c) => labRgb([Lc, c * Math.cos(r), c * Math.sin(r)]);
  let rgb = at(Math.max(0, C));
  if (!fits(rgb)) {
    let lo = 0;
    let hi = Math.max(0, C);
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (fits(at(mid))) lo = mid;
      else hi = mid;
    }
    rgb = at(lo);
  }
  return rgbHex(rgb);
}
// Two colours mixed in OKLab (u 0 = a, 1 = b).
export function mix(a, b, u) {
  const p = toLab(a);
  const q = toLab(b);
  const k = clamp(u, 0, 1);
  return rgbHex(labRgb([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]));
}
export const lum = (c) => toLab(c)[0];
// The signed shortest turn from hue a to hue b (degrees, -180..180).
export const hueTurn = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;
// A hue turned toward `target` by at most `deg` degrees, the short way round.
export function hueToward(h, target, deg) {
  const d = hueTurn(h, target);
  return (h + Math.sign(d) * Math.min(Math.abs(d), deg) + 360) % 360;
}
// Multiply and screen, as the canvas blends do them (sRGB, per channel), for working out what a pass gives.
export const mulRgb = (a, b) => hexRgb(a).map((v, i) => (v * hexRgb(b)[i]) / 255);
export const screenRgb = (a, b, k = 1) => hexRgb(a).map((v, i) => 255 - ((255 - v) * (255 - hexRgb(b)[i] * k)) / 255);

// ---------- The key light and the bands ----------

// Toward the light: up and to the left on screen, a little toward the viewer (z).
export const KEY = { dir: [-0.6, -0.8], z: 0.6 };
// The hues things shift toward (OKLCh degrees): shade to blue-violet, lights to warm yellow-gold, the
// terminator to a warm red-orange (light glowing under skin), the ink to plum.
export const HUES = { shade: 285, warm: 100, term: 32, ink: 345 };
// The floors: a shade never darker than this (unless its base already is), never greyer than this chroma; an
// ink never nearer black than INK_L.
export const FLOOR = { shadeL: 0.2, minL: 0.12, shadeC: 0.05, lightC: 0.012, inkL: 0.3 };

// The hue wheel split between the warm hue and the shade hue: a colour on the cool arc (greens, cyans, blues)
// shades upward toward violet and lights downward toward yellow; one on the warm arc (violets, pinks, reds,
// oranges) shades downward toward violet through magenta and lights upward toward yellow. So a colour's shade
// and its light always turn opposite ways, each along its own arc, never past its target (yellow shades to
// orange, never to olive; blue lights to cyan, never to purple).
export function shadeTurn(h, deg) {
  const W = HUES.warm;
  const S = HUES.shade;
  if (h >= W && h <= S) return h + Math.min(deg, S - h);
  const u = h < W ? h + 360 : h;
  return (u - Math.min(deg, u - S) + 360) % 360;
}
export function warmTurn(h, deg) {
  const W = HUES.warm;
  const S = HUES.shade;
  if (h >= W && h <= S) return h - Math.min(deg, h - W);
  const u = h < W ? h + 360 : h;
  return (u + Math.min(deg, W + 360 - u)) % 360;
}

const RAMPS = new Map();
export function ramp(base, opts = {}) {
  const skin = clamp(opts.skin ?? 0, 0, 1);
  const key = `${base}|${skin.toFixed(2)}`;
  const kept = RAMPS.get(key);
  if (kept) return kept;
  const [L, C, h] = toLch(base);
  // (a grey has no hue of its own: its shade simply takes the cool hue, its light the warm one)
  const grey = C < 0.02;
  const cool = (deg) => (grey ? HUES.shade : shadeTurn(h, deg));
  const warm = (deg) => (grey ? HUES.warm : warmTurn(h, deg));
  const turn = (tgt, deg) => (grey ? tgt : hueToward(h, tgt, deg));
  // (a dark base steps down less: never below 62% of its own lightness, never black)
  const lowL = (dl) => Math.max(L - dl, L * 0.62, Math.min(L * 0.85, FLOOR.shadeL), FLOOR.minL);
  const deepL = lowL(0.1 + 0.17 * L);
  const shadeL = lowL(0.06 + 0.1 * L);
  const termL = lowL(0.03 + 0.05 * L);
  const lightL = Math.max(L, Math.min(0.975, L + 0.03 + 0.05 * (1 - L)));
  const highL = Math.max(lightL, Math.min(0.985, L + 0.5 * (0.985 - L)));
  const r = {
    deep: lchHex([deepL, Math.max(C * 1.2 + 0.02, FLOOR.shadeC + 0.012), cool(32)]),
    shade: lchHex([shadeL, Math.max(C * 1.15 + 0.014, FLOOR.shadeC), cool(22)]),
    // (the terminator: warmer and richer than the base and the shade either side of it, most on skin)
    term: lchHex([termL, Math.max(Math.min(C * (1.25 + 0.25 * skin) + 0.012 + 0.01 * skin, C + 0.035 + 0.015 * skin), FLOOR.shadeC), turn(HUES.term, 9 + 10 * skin)]),
    base: base,
    light: lchHex([lightL, Math.max(C * 0.96, FLOOR.lightC + 0.006), warm(10)]),
    high: lchHex([highL, Math.max(C * 0.6, FLOOR.lightC), warm(18)]),
  };
  // The ink: the part's own colour, deeper, with a touch of plum; lighter on the lit side, deeper in shade.
  const inkL = clamp(L * 0.55, FLOOR.inkL + 0.05, 0.58);
  const inkH = turn(HUES.ink, 26);
  const inkC = Math.max(C * 1.2, 0.065);
  r.ink = lchHex([inkL, inkC, inkH]);
  r.inkLit = lchHex([Math.min(0.72, inkL + 0.1), inkC * 0.9, hueToward(inkH, HUES.term, 8)]);
  r.inkShade = lchHex([Math.max(FLOOR.inkL - 0.02, inkL - 0.08), inkC * 1.08, hueToward(inkH, HUES.shade, 12)]);
  if (RAMPS.size > 4096) RAMPS.clear();
  RAMPS.set(key, r);
  return r;
}

// The key light's direction in a part's own frame (its matrix [a, b, c, d, ...], mirrored or turned), so a part
// drawn in its bone's frame shades its lit side toward the real light whichever way the bone points.
export function lightIn(M, dir = KEY.dir) {
  const [a, b, c, d] = M;
  const det = a * d - b * c || 1;
  // (a direction goes through the inverse of the frame's linear part)
  const x = (d * dir[0] - c * dir[1]) / det;
  const y = (-b * dir[0] + a * dir[1]) / det;
  const n = Math.hypot(x, y) || 1;
  return [x / n, y / n];
}

// ---------- Falloff, flicker, pulse ----------

// A light's strength at distance d (0..1): 1 / ((d / core)^2 + 1), the inverse square softened inside its core,
// times a window that brings it smoothly to 0 at its reach R (no hard rim to the pool).
export function falloff(d, R, core = R * 0.3) {
  if (d >= R) return 0;
  const w = clamp(1 - (d / R) ** 4, 0, 1);
  return (w * w) / ((d / Math.max(1e-6, core)) ** 2 + 1);
}

// A seeded hash (0..1) of two whole numbers.
export function hash(seed, i) {
  let x = (Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul((i | 0) + 0x632be5ab, 0x85ebca77)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) >>> 0;
  x = Math.imul(x ^ (x >>> 12), 0x297a2d39) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  return x / 4294967296;
}
// Smooth value noise (0..1) along t: seeded values at whole steps, joined by a quintic ease (no kinks).
export function noise(seed, t) {
  const i = Math.floor(t);
  const f = t - i;
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  const a = hash(seed, i);
  return a + (hash(seed, i + 1) - a) * u;
}
// Each kind of light's flicker: how deep it dips, and its layers of noise (rate a second, weight).
export const FLICKER = {
  steady: { depth: 0 },
  lamp: { depth: 0.05, oct: [[0.9, 0.7], [3.7, 0.3]] },
  window: { depth: 0.05, oct: [[0.6, 0.6], [2.1, 0.4]] },
  candle: { depth: 0.14, oct: [[1.7, 0.6], [4.3, 0.3], [9.7, 0.1]] },
  torch: { depth: 0.24, oct: [[3.1, 0.5], [7.3, 0.35], [13.7, 0.15]] },
  fire: { depth: 0.28, oct: [[2.3, 0.5], [5.9, 0.3], [11.1, 0.2]] },
  magic: { depth: 0.3, period: [3.2, 4.4] },
};
// A light's strength from its flicker (1 at full, down to 1 - depth); `t` is the game's own time, never the
// real clock, so a frame drawn twice is the same.
export function flicker(kind, seed, t) {
  const F = FLICKER[kind] ?? FLICKER.steady;
  if (!F.depth) return 1;
  if (F.period) return pulse(seed, t, F.period, F.depth);
  let n = 0;
  let w = 0;
  F.oct.forEach(([rate, weight], k) => {
    n += weight * noise(seed * 31 + k * 101, t * rate);
    w += weight;
  });
  return 1 - F.depth * (n / w);
}
// A slow breathing glow (magic): its own period within [lo, hi] seconds from its seed, eased in and out, with a
// faint shimmer so two crystals never breathe in step.
export function pulse(seed, t, [lo, hi] = [3.2, 4.4], depth = 0.3) {
  const period = lo + (hi - lo) * hash(seed, 7);
  const ph = hash(seed, 11) * Math.PI * 2;
  const wave = 0.5 - 0.5 * Math.cos((t / period) * Math.PI * 2 + ph);
  const shimmer = noise(seed * 17 + 3, t * 0.8);
  return 1 - depth * clamp(wave * 0.88 + shimmer * 0.12, 0, 1);
}

// ---------- The hour's grade ----------

// The keys of the day (the game's clock, world/daytime.js: the sun up 6:00-18:00, dusk 18:00-19:30, night until
// 4:30, dawn by 6:00). Each key: the sky (top, middle, horizon); the grade over the map in two parts, as the game's
// hour tint already is a filter (the player, 2026-11-24: "all daytime nighttime things just add a filter"):
// `amb`, how bright the light is (multiplied: white is the art as drawn; nearly neutral, so greens and pinks never
// meet and go to mud), and `tint`, the hour's colour laid on softly (soft light, `tintAmt`), so the art keeps
// its own colours; the key light (the sun or the moon, always from the upper left) and its strength, the rim
// light, the shadows' colour and strength, the haze (fog colour and how much far layers take it), and how far on
// the lamps, windows and stars are. `len` is how long a big thing's cast shadow runs (in its own heights; long
// when the sun is low).
const NIGHT = {
  name: 'night', sky: ['#161c46', '#2a3066', '#43407a'], amb: '#7a80c4', tint: '#4a66c8', tintAmt: 0.24, key: '#b8c6ff', keyAmt: 0.24, rim: '#a8c0ff', rimAmt: 0.78,
  shadow: '#2a2a66', shadowAmt: 0.32, len: 0.3, fog: '#555a98', haze: 0.32, lamps: 1, windows: 1, stars: 1, lift: '#4c58b0', liftAmt: 0.06,
};
export const GRADE_KEYS = [
  { h: 0, ...NIGHT },
  { h: 4.4, ...NIGHT },
  {
    h: 5.4, name: 'dawn', sky: ['#6c70b6', '#cb9cc2', '#ffc6a6'], amb: '#e8d8dc', tint: '#ff9a8a', tintAmt: 0.5, key: '#ffb69c', keyAmt: 0.5, rim: '#ffc8b6', rimAmt: 0.6,
    shadow: '#5d4f9a', shadowAmt: 0.36, len: 1.3, fog: '#efc8d2', haze: 0.36, lamps: 0.45, windows: 0.55, stars: 0.12, lift: '#ffd6e0', liftAmt: 0.05,
  },
  {
    h: 6.6, name: 'morning', sky: ['#8ec2f4', '#c2e1fa', '#f3f6ee'], amb: '#f4f2f6', tint: '#ffe8d8', tintAmt: 0.12, key: '#fff1dc', keyAmt: 0.85, rim: '#fff6e8', rimAmt: 0.36,
    shadow: '#7f7cc0', shadowAmt: 0.42, len: 1.0, fog: '#e5edf8', haze: 0.3, lamps: 0, windows: 0.05, stars: 0, lift: '#ffffff', liftAmt: 0,
  },
  {
    h: 12, name: 'day', sky: ['#7dbcf5', '#b3dbfb', '#e8f4fd'], amb: '#ffffff', tint: '#ffffff', tintAmt: 0, key: '#fffaf0', keyAmt: 1, rim: '#ffffff', rimAmt: 0.3,
    shadow: '#8284c8', shadowAmt: 0.48, len: 0.45, fog: '#dbebfa', haze: 0.24, lamps: 0, windows: 0, stars: 0, lift: '#ffffff', liftAmt: 0,
  },
  {
    h: 15.4, name: 'afternoon', sky: ['#80bbf0', '#bcdcf6', '#f3f1e2'], amb: '#fffaf2', tint: '#ffe2a8', tintAmt: 0.12, key: '#fff0d4', keyAmt: 1, rim: '#fff6e6', rimAmt: 0.34,
    shadow: '#8080c2', shadowAmt: 0.46, len: 0.75, fog: '#e4ecf2', haze: 0.28, lamps: 0, windows: 0, stars: 0, lift: '#ffffff', liftAmt: 0,
  },
  {
    h: 16.9, name: 'golden hour', sky: ['#88aee6', '#f2c8a2', '#ffd890'], amb: '#f8ecda', tint: '#ff9a30', tintAmt: 0.46, key: '#ffc46c', keyAmt: 0.95, rim: '#ffd27c', rimAmt: 0.56,
    shadow: '#8566ae', shadowAmt: 0.44, len: 1.45, fog: '#f5d8b0', haze: 0.4, lamps: 0, windows: 0.08, stars: 0, lift: '#ffe6b8', liftAmt: 0.04,
  },
  {
    h: 18, name: 'sunset', sky: ['#686ebe', '#e692a0', '#ffae7a'], amb: '#e4cccc', tint: '#ff8a6a', tintAmt: 0.42, key: '#ff9c6e', keyAmt: 0.7, rim: '#ffb08c', rimAmt: 0.62,
    shadow: '#634c98', shadowAmt: 0.38, len: 1.6, fog: '#e4a8b3', haze: 0.46, lamps: 0.35, windows: 0.4, stars: 0.05, lift: '#ffc0b0', liftAmt: 0.03,
  },
  {
    h: 19, name: 'dusk', sky: ['#2e3174', '#78589c', '#cf89a6'], amb: '#a49cc6', tint: '#c46ad8', tintAmt: 0.34, key: '#c99cd8', keyAmt: 0.36, rim: '#c4a8ff', rimAmt: 0.72,
    shadow: '#38306f', shadowAmt: 0.34, len: 0.8, fog: '#8577b2', haze: 0.4, lamps: 0.9, windows: 0.95, stars: 0.5, lift: '#b4a0ff', liftAmt: 0,
  },
  { h: 19.8, ...NIGHT },
];
const NUMS = ['keyAmt', 'rimAmt', 'shadowAmt', 'len', 'haze', 'lamps', 'windows', 'stars', 'liftAmt', 'tintAmt'];
const COLS = ['amb', 'tint', 'key', 'rim', 'shadow', 'fog', 'lift'];
// The weathers: what each does to the hour's grade. Rain darker and cooler (a blue-grey veil, the sun hidden,
// more haze); snow brighter and cooler (a cool white veil lifted over everything, light thrown up from the
// snow); cloud a softer, flatter day.
export const WEATHER = {
  clear: null,
  cloud: { amb: ['#d7dbea', 0.22], dim: 0.94, key: 0.55, tint: ['#c8d0e2', 0.4, 0.1], rim: ['#e6ecff', 0.3], sky: ['#b8c2d8', 0.45], fog: ['#c8d0e2', 0.4], haze: 0.12, lift: ['#eef2ff', 0.02] },
  rain: { amb: ['#9aa8d0', 0.34], dim: 0.88, key: 0.32, tint: ['#7a8cc4', 0.6, 0.22], rim: ['#bcd0ff', 0.4], sky: ['#7f8bab', 0.62], fog: ['#8f9bbd', 0.55], haze: 0.24, lift: ['#aab8e0', 0] },
  snow: { amb: ['#eef2ff', 0.3], dim: 1, key: 0.6, tint: ['#cfe0ff', 0.6, 0.16], rim: ['#e8f0ff', 0.45], sky: ['#d6e0f2', 0.55], fog: ['#e4ecf8', 0.55], haze: 0.06, lift: ['#eef4ff', 0.06] },
};
const GRADES = new Map();
// The grade at a game hour (0-24), in sixteenths of an hour (it changes only in those steps: the speed rules'
// stepped colour blends), for a weather and an area's own tint ({ tint, amt }: a forest a little greener...).
export function gradeAt(hour, { weather = 'clear', area = null } = {}) {
  const step = ((Math.round(hour * 16) % 384) + 384) % 384;
  const key = `${step}|${weather}|${area ? `${area.tint}:${area.amt}` : ''}`;
  const kept = GRADES.get(key);
  if (kept) return kept;
  const h = step / 16;
  let i = GRADE_KEYS.length - 2;
  while (i > 0 && GRADE_KEYS[i].h > h) i--;
  const A = GRADE_KEYS[i];
  const B = GRADE_KEYS[i + 1];
  const u = smooth((h - A.h) / (B.h - A.h));
  const g = { hour: h, step, weather, name: u < 0.5 ? A.name : B.name };
  for (const k of NUMS) g[k] = A[k] + (B[k] - A[k]) * u;
  for (const k of COLS) g[k] = mix(A[k], B[k], u);
  // (a key with no tint fades its tint's colour in as well as its strength)
  if (!A.tintAmt) g.tint = B.tint;
  else if (!B.tintAmt) g.tint = A.tint;
  g.sky = A.sky.map((c, j) => mix(c, B.sky[j], u));
  // (how dark it is, 0 day to 1 night, as the game's nightOf reads it)
  g.night = clamp((0.98 - lum(g.amb)) / (0.98 - lum(NIGHT.amb)), 0, 1);
  const W = WEATHER[weather];
  if (W) {
    g.amb = mix(g.amb, W.amb[0], W.amb[1]);
    if (W.dim !== 1) g.amb = scaleL(g.amb, W.dim);
    g.tint = g.tintAmt > 0.01 ? mix(g.tint, W.tint[0], W.tint[1]) : W.tint[0];
    g.tintAmt = Math.max(g.tintAmt, W.tint[2]);
    g.keyAmt *= W.key;
    g.rim = mix(g.rim, W.rim[0], W.rim[1]);
    g.sky = g.sky.map((c) => mix(c, W.sky[0], W.sky[1]));
    g.fog = mix(g.fog, W.fog[0], W.fog[1]);
    g.haze = clamp(g.haze + W.haze, 0, 0.9);
    g.lift = mix(g.lift, W.lift[0], 0.7);
    g.liftAmt = Math.max(g.liftAmt, W.lift[1]);
    g.len *= W.key;
    g.shadowAmt *= 0.55 + 0.45 * W.key;
  }
  if (area?.tint) g.amb = mix(g.amb, area.tint, area.amt ?? 0.15);
  if (GRADES.size > 4096) GRADES.clear();
  GRADES.set(key, g);
  return g;
}
// (a colour's lightness scaled, its hue and chroma kept as far as they fit)
function scaleL(c, k) {
  const [L, C, h] = toLch(c);
  return lchHex([L * k, C, h]);
}
// The soft-light blend (as the canvas does it), one channel, 0..1.
export function softLight(cb, cs) {
  if (cs <= 0.5) return cb - (1 - 2 * cs) * cb * (1 - cb);
  const d = cb <= 0.25 ? ((16 * cb - 12) * cb + 4) * cb : Math.sqrt(cb);
  return cb + (2 * cs - 1) * (d - cb);
}
// A colour as the grade leaves it (k: how much of the grade, 1 all): multiplied by the ambient, the hour's tint
// laid on softly, then lifted by the veil. The far layers take their colours this way (no canvas pass), the tests
// judge a grade by it.
export function graded(g, c, k = 1) {
  const a = hexRgb(mix('#ffffff', g.amb, k)).map((x) => x / 255);
  const t = hexRgb(g.tint).map((x) => x / 255);
  const l = hexRgb(g.lift).map((x) => (x / 255) * g.liftAmt * k);
  const out = hexRgb(c).map((v, i) => {
    let x = (v / 255) * a[i];
    x += (softLight(x, t[i]) - x) * g.tintAmt * k;
    return 1 - (1 - x) * (1 - l[i]);
  });
  return rgbHex(out.map((v) => v * 255));
}
// How bright the art reads under a grade: a mid-grey pixel graded (0..1 luminance, sRGB weights).
export function exposure(g, v = 0.5) {
  const [r, gg, b] = hexRgb(graded(g, rgbHex([v * 255, v * 255, v * 255]))).map((x) => x / 255);
  return 0.2126 * r + 0.7152 * gg + 0.0722 * b;
}

// Each window's light on the clock: on at its own moment at dusk (17:36 to 19:00 by its seed), off at its own
// moment in the morning (5:12 to 6:24); a third of them go dark late at night (their people asleep).
export function windowLit(hour, seed) {
  const h = ((hour % 24) + 24) % 24;
  const on = 17.6 + hash(seed, 1) * 1.4;
  const off = 5.2 + hash(seed, 2) * 1.2;
  const ramp = 0.2;
  let v;
  if (h >= on) v = smooth((h - on) / ramp);
  else if (h < off) v = 1 - smooth((h - (off - ramp)) / ramp);
  else v = 0;
  if (hash(seed, 3) < 0.33) {
    const sleep = 22 + hash(seed, 4) * 2.5;
    const hs = h < 12 ? h + 24 : h;
    if (hs >= sleep) v *= 1 - smooth((hs - sleep) / ramp);
  }
  return v;
}
// Street lamps: on together at dusk give or take a few minutes each (so a street lights up one lamp after
// another), off at dawn.
export function lampLit(hour, seed = 0) {
  const h = ((hour % 24) + 24) % 24;
  const on = 18.1 + hash(seed, 5) * 0.3;
  const off = 5.5 + hash(seed, 6) * 0.3;
  if (h >= on) return smooth((h - on) / 0.15);
  if (h < off) return 1 - smooth((h - (off - 0.15)) / 0.15);
  return 0;
}

// A far layer's colour (depth 0 near .. 1 farthest): toward the haze, its contrast lowered.
export function atmos(col, depth, g) {
  return mix(col, g.fog, clamp(depth, 0, 1) * g.haze * 1.25);
}

// ---------- A character's light where it stands ----------

// The lowest a character's ambient may go (OKLab lightness): it always reads against the map, however dark.
export const READ_FLOOR = 0.72;
// lights: [{ x, y, r (reach), col, amt, kind, seed, on }]; x, y the character's feet, h its height (same units);
// opts.ground: the ground's colour (for the bounce light); opts.skin: how much of it is bare skin.
// How much of the area's ambient tint a character takes (Broken Age's character tinting): enough to sit in the
// scene, not so much that it loses its own colours.
export const CHAR_TINT = 0.7;
export function charLightAt(g, lights = [], x = 0, y = 0, h = 40, t = 0, opts = {}) {
  // The ambient: the scene's, a little toward white, never darker than the floor (the hue kept, the lightness
  // raised).
  let amb = mix('#ffffff', g.amb, opts.tint ?? CHAR_TINT);
  // (and the hour's colour, a little: the figure sits in the same evening as the street)
  if (g.tintAmt > 0.01) amb = mix(amb, g.tint, g.tintAmt * 0.22);
  const [aL, aC, aH] = toLch(amb);
  if (aL < READ_FLOOR) amb = lchHex([READ_FLOOR, aC * 0.85, aH]);
  // The local lights: each lamp's strength at the character's chest, the two strongest kept.
  const cy = y - h * 0.55;
  const locals = [];
  for (const L of lights) {
    const on = L.on ?? 1;
    if (on <= 0) continue;
    const dx = L.x - x;
    const dy = L.y - cy;
    const d = Math.hypot(dx, dy);
    // (a figure catches a lamp's light over a softer core than the ground's pool: it reads from further off)
    const amt = (L.amt ?? 1) * on * falloff(d, L.r, Math.max(L.core ?? 0, L.r * 0.45)) * flicker(L.kind ?? 'steady', L.seed ?? 0, t);
    if (amt < 0.02) continue;
    const n = d || 1;
    locals.push({ dir: [dx / n, dy / n], col: L.col, amt: Math.min(1, amt), d });
  }
  locals.sort((p, q) => q.amt - p.amt);
  locals.length = Math.min(2, locals.length);
  // (a lamp near by lifts the whole figure too, toward its colour)
  for (const l of locals) amb = rgbHex(screenRgb(amb, l.col, l.amt * 0.32));
  const night = g.night;
  const ground = opts.ground ?? '#9fc489';
  return {
    amb,
    // the shade side: a cool violet multiply, bluer at night, more violet at dusk; never grey
    shade: lchHex([0.78 - 0.05 * night, 0.105 + 0.02 * night, hueToward(HUES.shade + 4, toLch(g.shadow)[2], 12)]),
    shadeAmt: 0.36 + 0.28 * g.keyAmt,
    deep: lchHex([0.72 - 0.06 * night, 0.09, HUES.shade + 4]),
    // the terminator: a warm rosy band, stronger on skin
    term: lchHex([0.86, 0.085 + 0.03 * (opts.skin ?? 0.4), HUES.term]),
    // (the terminator is where a real key light turns to shade: under the moon or in a cave it all but goes)
    termAmt: (0.3 + 0.25 * (opts.skin ?? 0.4)) * smooth((g.keyAmt - 0.2) / 0.6),
    key: g.key,
    keyAmt: 0.34 * g.keyAmt,
    rim: g.rim,
    rimAmt: clamp(g.rimAmt, 0, 0.9),
    bounce: mix(ground, '#ffffff', 0.35),
    bounceAmt: 0.22 + 0.12 * (1 - night),
    feetAmt: 0.24 + 0.08 * night,
    locals,
    contact: { col: g.shadow, amt: 0.5 + 0.2 * (1 - night) },
    night,
  };
}
