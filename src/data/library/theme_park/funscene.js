// Pack 13's shared scenery and effects kit (docs/library.md, "A background set", "A library effect"): background
// sets for the Fun places, drafted from a seed. A set is a sky for every hour (dawn, day, golden hour, dusk, night;
// stars at night, or none indoors), its layers far to near (each a row of shapes in the piece format tiling sideways
// every `w`: the same height at both ends, so tiles meet without a seam; far layers paler and simpler, the most detail
// in the middle and near), soft fog between, a dark foreground framing the play, its lights by hour (the hour's tint
// and glow, and lamps in its layers that come on at dusk and glow at night), and its seasons (ramps swapped, snow
// added). And the library's effects: the studio's effect format with the library's fields, from a few layer makers.
// Pure functions of a seed (funkit.js), never Math.random.
import { seeded, r1, unionPts, lumpPts, DEG } from '../../../render/roompieces/nature.js';
import { hashStr, rrect, rect, arc, band, tube, smoothLine, sagLine, starPts, sparklePts, lerp, clamp } from './funkit.js';

export const VIEW = { w: 640, h: 360 };
export const HOURS = ['dawn', 'day', 'golden', 'dusk', 'night'];

// A layer's own shapes being built: ids l1, l2... (a layer is painted as one piece, so its clips stay inside it).
export function layerBench() {
  const shapes = [];
  const add = (s) => {
    const o = { id: `l${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [r1(x), r1(y)]);
    if (o.e) o.e = { cx: r1(o.e.cx), cy: r1(o.e.cy), rx: r1(o.e.rx), ry: r1(o.e.ry), ...(o.e.a ? { a: Math.round(o.e.a) } : {}) };
    shapes.push(o);
    return o;
  };
  return { shapes, add };
}
// A soft wavy height across [0, w] that meets itself at both ends (whole waves only): amp up and down about 0.
export function ridge(seed, w, amp, waves = [1, 2, 3, 5]) {
  const r = seeded(seed);
  const parts = waves.map((k, i) => ({ k, ph: r() * Math.PI * 2, a: (1 / (1 + i * 0.7)) * r.range(0.6, 1) }));
  const sum = parts.reduce((s, p) => s + p.a, 0);
  return (x) => (parts.reduce((s, p) => s + p.a * Math.sin((p.k * 2 * Math.PI * x) / w + p.ph), 0) / sum) * amp;
}
export function lineOf(f, w, step = 8) {
  const n = Math.max(8, Math.round(w / step));
  return Array.from({ length: n + 1 }, (_, i) => [(w * i) / n, f((w * i) / n)]);
}
// A body under a top line down to `bottom`, with a lit band along its top and a soft shade band lower down.
export function groundBody(add, f, w, { ramp, tone = 1.2, bottom = 140, name = 'Ground', lit = true, texture = null, seed = 1, band: bnd = true, step = 8 }) {
  const top = lineOf(f, w, step);
  const g = add({ name, type: 'path', soft: false, pts: [...top, [w, bottom], [0, bottom]], ramp, tone, shade: 0, flat: true, outline: false, ...(texture ? { texture, seed } : {}) });
  if (lit) add({ name: 'Lit top', type: 'path', soft: false, pts: [...top.map(([x, y]) => [x, y - 1]), ...top.slice().reverse().map(([x, y]) => [x, y + 5])], ramp, tone: tone - 0.45, flat: true, shade: 0, outline: false, alpha: 0.75, clip: g.id, blur: 0.8 });
  if (bnd) add({ name: 'Shade band', type: 'path', soft: false, pts: [...top.map(([x, y]) => [x, y + 16]), [w, bottom], [0, bottom]], ramp, tone: tone + 0.5, flat: true, shade: 0, outline: false, alpha: 0.4, clip: g.id, blur: 3 });
  add({ name: 'Edge', type: 'line', pts: top, ramp, tone: tone + 1.3, w: 1, alpha: 0.5 });
  return g;
}
// Places along [0, w) that keep `gap` apart, also across the wrap (a tile's two ends are neighbours).
export function spots(r, w, n, gap, margin = 0) {
  const xs = [];
  for (let t = 0; t < n * 60 && xs.length < n; t++) {
    const x = r.range(margin, w - margin);
    if (xs.every((q) => Math.min(Math.abs(q - x), w - Math.abs(q - x)) >= gap)) xs.push(x);
  }
  return xs.sort((a, b) => a - b);
}
// Puffy round clouds with flat soft bottoms, lit on top (the Fun places' sky: cartoon clouds).
export function cloudsLayer(seed, { id = 'clouds', depth = 0.04, scroll = 0.12, y = 120, w = 640, n = 4, ramp = 'cream', under = 'sky', scale = 1, haze = 0.15, yr = [-60, 10] }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (const x of spots(r, w, n, 120 * scale, 20)) {
    const cy = r.range(yr[0], yr[1]);
    const s = r.range(0.75, 1.2) * scale;
    const cs = [];
    const k = r.int(3, 5);
    for (let i = 0; i < k; i++) {
      const u = i / (k - 1) - 0.5;
      cs.push({ x: x + u * 56 * s, y: cy - (1 - Math.abs(u) * 1.6) * 9 * s - r.range(0, 4) * s, r: (12 - Math.abs(u) * 6 + r.range(0, 4)) * s });
    }
    const base = cy + 7 * s;
    const pts = unionPts(cs, 40, base);
    const c = add({ name: 'Cloud', type: 'path', pts, ramp, tone: 0.2, shade: 0.35, rim: 0.4, outline: false });
    add({ name: 'Cloud underside', type: 'path', soft: false, pts: [[x - 60 * s, base - 5 * s], [x + 60 * s, base - 5 * s], [x + 60 * s, base + 2], [x - 60 * s, base + 2]], ramp: under, tone: 0.6, flat: true, alpha: 0.5, outline: false, clip: c.id, blur: 1.6 });
  }
  return { id, name: 'Clouds', depth, scroll, y, w, haze, ink: 0, shapes };
}
// A body of water to the horizon: a band, soft lighter wave lines, a few sparkles (sparkles, never specks).
export function seaLayer(seed, { id = 'sea', depth = 0.2, scroll = 0.25, y = 230, w = 640, ramp, haze = 0.2, lines = 6, sparkle = 'cream', bottom = 160 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const sea = add({ name: 'Sea', type: 'path', soft: false, pts: rect(0, 0, w, bottom), ramp, tone: 1.1, flat: true, outline: false, shade: 0 });
  add({ name: 'Horizon light', type: 'path', soft: false, pts: rect(0, 0, w, 6), ramp, tone: 0.4, flat: true, outline: false, alpha: 0.7, clip: sea.id, blur: 1.5 });
  add({ name: 'Deeper water', type: 'path', soft: false, pts: rect(0, 30, w, bottom), ramp, tone: 1.7, flat: true, outline: false, alpha: 0.5, clip: sea.id, blur: 6 });
  for (let i = 0; i < lines; i++) {
    const yy = 6 + i * 8 + r.range(-2, 2);
    for (const x of spots(r, w, 4, 70, 0)) add({ name: 'Wave line', type: 'line', pts: [[x - 14 - i * 3, yy], [x, yy - 1], [x + 14 + i * 3, yy]], ramp, tone: 0.35, w: 1 + i * 0.12, alpha: 0.55, clip: sea.id });
  }
  for (const x of spots(r, w, 6, 70, 0)) add({ name: 'Glint', type: 'path', soft: false, pts: sparklePts(x, r.range(4, 26), r.range(1.6, 2.6), 0.28), ramp: sparkle, tone: 0, flat: true, outline: false, alpha: 0.85 });
  return { id, name: 'Sea', depth, scroll, y, w, haze, ink: 0, shapes };
}
// Rolling hills: a soft ridge with its body, a few round trees along its top (drawn by `tree`), their shade.
export function hillsLayer(seed, { id = 'hills', name = 'Hills', depth = 0.3, scroll = 0.35, y = 250, w = 640, ramp, tone = 1.2, amp = 18, haze = 0.3, ink = 0, trees = 0, treeRamp = ramp, treeSize = 1, extra = null, waves = [1, 2, 3, 5] }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = ridge(seed + 7, w, amp, waves);
  if (trees) {
    for (const x of spots(r, w, trees, 34 * treeSize, 0)) {
      const s = r.range(0.75, 1.2) * treeSize;
      const ty = f(x) + 3;
      add({ name: 'Far tree', type: 'path', pts: unionPts([{ x: x - 5 * s, y: ty - 9 * s, r: 7 * s }, { x: x + 5 * s, y: ty - 10 * s, r: 7.5 * s }, { x, y: ty - 16 * s, r: 8 * s }], 22, ty), ramp: treeRamp, tone: tone + 0.15, shade: 0.4, rim: 0.3, texture: depth > 0.4 ? 'leaves' : undefined, seed: r.int(1, 99), outline: depth > 0.4 });
    }
  }
  extra?.(add, r, f);
  groundBody(add, f, w, { ramp, tone, band: depth > 0.3, texture: depth > 0.45 ? 'leaves' : null, seed: r.int(1, 99) });
  return { id, name, depth, scroll, y, w, haze, ink, shapes };
}
// A row of things standing on flat ground (a midway, a skyline, cabins): `draw(add, r, x, i)` at each spot, then the
// ground under them.
export function rowLayer(seed, { id, name, depth, scroll, y, w = 640, haze, ink = 0, n = 4, gap = 120, margin = 0, draw, ground = null, groundTone = 1.2, amp = 0, lamps = null, back = null }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  back?.(add, r);
  const xs = spots(r, w, n, gap, margin);
  xs.forEach((x, i) => draw(add, r, x, i, lamps));
  if (ground) groundBody(add, amp ? ridge(seed + 3, w, amp, [1, 2, 3]) : () => 0, w, { ramp: ground, tone: groundTone, band: depth > 0.3 });
  return { id, name, depth, scroll, y, w, haze, ink, shapes };
}
// A layer from a list of things placed by hand (x in the tile), each drawn by its maker.
export function handLayer({ id, name, depth, scroll, y, w = 640, haze, ink = 0, draw }) {
  const { shapes, add } = layerBench();
  draw(add);
  return { id, name, depth, scroll, y, w, haze, ink, shapes };
}
// The dark foreground framing the play: a few clumps along a wide tile (sparse, at the screen's edges as it scrolls).
export function frameLayer(seed, { id = 'frame', scroll = 1.35, y = 360, w = 1100, n = 3, gap = 300, ramp, draw = null }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (const x of spots(r, w, n, gap, 40)) {
    if (draw) {
      draw(add, r, x);
      continue;
    }
    const s = r.range(0.9, 1.3);
    const cs = [];
    for (let i = 0; i < 5; i++) cs.push({ x: x + (i - 2) * 16 * s + r.range(-4, 4), y: 18 - (2 - Math.abs(i - 2)) * 10 * s - r.range(0, 8), r: (18 - Math.abs(i - 2) * 3) * s });
    add({ name: 'Bush', type: 'path', pts: unionPts(cs, 36, 40), ramp, tone: 2.2, shade: 0.4, rim: 0.3, texture: 'leaves', seed: r.int(1, 99) });
  }
  return { id, scroll, y, w, ink: 0.4, shapes };
}

// ---------- skies ----------
// Each hour's sky (top to horizon), its sun or moon, stars at night: in a few moods. Interiors have no sun or stars.
const sky5 = (o) => o;
export const SKIES = {
  bright: sky5({
    dawn: { stops: ['#9a9ee0', '#f2b6d2', '#ffe2c4'], sun: { x: 0.18, y: 0.74, r: 24, c: '#ffd8b8' } },
    day: { stops: ['#62bcf4', '#a8dcfa', '#fff4dc'], sun: { x: 0.8, y: 0.15, r: 22, c: '#fff4c8' } },
    golden: { stops: ['#7aa6e2', '#f4c4a0', '#ffe2a2'], sun: { x: 0.84, y: 0.6, r: 28, c: '#ffd890' } },
    dusk: { stops: ['#4e4a9c', '#c47cb4', '#ffb894'], sun: { x: 0.5, y: 0.84, r: 30, c: '#ffb48e' } },
    night: { stops: ['#232660', '#3c3c86', '#7262a8'], moon: { x: 0.76, y: 0.17, r: 15, c: '#f6f0ff' }, stars: 40 },
  }),
  tropic: sky5({
    dawn: { stops: ['#8ea6e6', '#f6b8c8', '#ffe6c0'], sun: { x: 0.2, y: 0.76, r: 24, c: '#ffd8b8' } },
    day: { stops: ['#3ab4f4', '#8ad8fa', '#e8fbff'], sun: { x: 0.78, y: 0.14, r: 24, c: '#fff6cc' } },
    golden: { stops: ['#64a4e4', '#ffc49a', '#ffe6a0'], sun: { x: 0.82, y: 0.58, r: 30, c: '#ffd48a' } },
    dusk: { stops: ['#3e4aa0', '#e27aa8', '#ffc08a'], sun: { x: 0.55, y: 0.86, r: 32, c: '#ffae86' } },
    night: { stops: ['#1e2c64', '#2e4486', '#58609e'], moon: { x: 0.72, y: 0.16, r: 15, c: '#f4f6ff' }, stars: 44 },
  }),
  country: sky5({
    dawn: { stops: ['#a2a8dc', '#f4c2c8', '#ffe8c4'], sun: { x: 0.2, y: 0.76, r: 24, c: '#ffdab4' } },
    day: { stops: ['#78c0f0', '#b8e2f8', '#fff8e0'], sun: { x: 0.24, y: 0.16, r: 22, c: '#fff4cc' } },
    golden: { stops: ['#8aa8dc', '#f6c88e', '#ffe4a0'], sun: { x: 0.8, y: 0.62, r: 30, c: '#ffd48a' } },
    dusk: { stops: ['#584c9a', '#cc80a4', '#ffbc8a'], sun: { x: 0.82, y: 0.86, r: 30, c: '#ffb68a' } },
    night: { stops: ['#222a5e', '#363c80', '#6a5e9e'], moon: { x: 0.26, y: 0.18, r: 15, c: '#f8f2ff' }, stars: 48 },
  }),
  forest: sky5({
    dawn: { stops: ['#94a2d8', '#eebccc', '#ffe6cc'], sun: { x: 0.22, y: 0.72, r: 24, c: '#ffdcbc' } },
    day: { stops: ['#6ab6ea', '#acdaf6', '#eefaf4'], sun: { x: 0.72, y: 0.14, r: 22, c: '#fff6d0' } },
    golden: { stops: ['#7c9ed6', '#f0c294', '#ffe2a4'], sun: { x: 0.78, y: 0.6, r: 28, c: '#ffd48c' } },
    dusk: { stops: ['#4a4692', '#b87aa8', '#f8b48c'], sun: { x: 0.6, y: 0.84, r: 30, c: '#ffb08a' } },
    night: { stops: ['#1c2456', '#2c3878', '#4e5a94'], moon: { x: 0.7, y: 0.16, r: 16, c: '#f4f2ff' }, stars: 60 },
  }),
  city: sky5({
    dawn: { stops: ['#9a9ad6', '#f0b4cc', '#ffdcc0'], sun: { x: 0.16, y: 0.72, r: 24, c: '#ffd6b8' } },
    day: { stops: ['#6cb8ee', '#acd8f6', '#f6f4ea'], sun: { x: 0.74, y: 0.15, r: 22, c: '#fff2c8' } },
    golden: { stops: ['#829ed8', '#f2bc98', '#ffdca0'], sun: { x: 0.86, y: 0.58, r: 28, c: '#ffd08a' } },
    dusk: { stops: ['#4c4494', '#c278b0', '#ffae90'], sun: { x: 0.4, y: 0.84, r: 30, c: '#ffaa8c' } },
    night: { stops: ['#24245c', '#3e347e', '#8a5c9c'], moon: { x: 0.82, y: 0.15, r: 14, c: '#f6f0ff' }, stars: 26 },
  }),
};
// An interior's "sky": its back wall or water, lit by the hour through its windows (no sun, no stars).
export function roomSky(day, { dawn, golden, dusk, night }) {
  return { dawn: { stops: dawn, stars: 0 }, day: { stops: day, stars: 0 }, golden: { stops: golden, stars: 0 }, dusk: { stops: dusk, stars: 0 }, night: { stops: night, stars: 0 } };
}
// The hour's own light over the layers (a tint and a soft wash), outdoors.
export const OUTDOOR_LIGHT = {
  dawn: { tint: '#c8a8d8', a: 0.2, glow: '#ffc8a8', ga: 0.18 },
  day: { tint: '#ffffff', a: 0, glow: '#fff6dc', ga: 0.06 },
  golden: { tint: '#f4c08c', a: 0.2, glow: '#ffd48a', ga: 0.24 },
  dusk: { tint: '#9a7cc4', a: 0.36, glow: '#ff9ab4', ga: 0.16 },
  night: { tint: '#464a8e', a: 0.58, glow: '#8a96e0', ga: 0.06 },
};
// Indoors: the hour shows only a little (through windows), the lamps do the rest.
export const INDOOR_LIGHT = {
  dawn: { tint: '#d8c0e0', a: 0.08, glow: '#ffd8c0', ga: 0.06 },
  day: { tint: '#ffffff', a: 0, glow: '#fff6e4', ga: 0.04 },
  golden: { tint: '#f4c890', a: 0.1, glow: '#ffd890', ga: 0.1 },
  dusk: { tint: '#8a74b8', a: 0.18, glow: '#ff9ac0', ga: 0.08 },
  night: { tint: '#463e86', a: 0.3, glow: '#a08ae0', ga: 0.06 },
};
// A whole background set. `lamps`: [{ layer, x, y, r, c, k }] that come on at dusk (softly) and glow at night.
export function bgSet({ theme, id, name, tags = [], sky, layers, fog = [], foreground = [], lamps = [], light = OUTDOOR_LIGHT, seasons = null, hint, seed, glows = [] }) {
  const lights = {};
  for (const h of HOURS) {
    const base = { ...light[h] };
    if (h === 'night' && lamps.length) base.lamps = lamps;
    if (h === 'dusk' && lamps.length) base.lamps = lamps.filter((_, i) => i % 2 === 0).map((l) => ({ ...l, k: l.k * 0.55 }));
    lights[h] = base;
  }
  const out = { id, name, theme, tags, season: 'all', seed, family: id, w: VIEW.w, h: VIEW.h, hint: hint ?? name, sky, layers, fog, foreground, lights, glows };
  if (seasons) out.seasons = seasons;
  return out;
}
export function bgFamily(theme, id, name, draw, { seasons = [] } = {}) {
  return { id, name, kind: 'background', seasons, draft: (seed) => draw(seed * 31 + hashStr(`${theme}/${id}`), seed) };
}
// Seasons by swapping ramps (leaves to autumn, grass and roofs to snow), and winter's extra snow shapes per layer.
export function seasonSwaps({ spring = null, autumn = null, winter = null, winterAdd = null }) {
  const out = {};
  if (spring) out.spring = { swap: spring };
  if (autumn) out.autumn = { swap: autumn };
  if (winter) out.winter = { swap: winter, ...(winterAdd ? { layers: Object.fromEntries(Object.entries(winterAdd).map(([k, v]) => [k, { add: v }])) } : {}) };
  return out;
}

// ---------- silhouettes the fun places share (for far and middle layers) ----------
// A ferris wheel standing on the ground at x: its rim, spokes, cars round it, legs; lamps round its rim.
export function ferrisSil(add, x, R, { ramp, car, tone = 1.3, cars = 8, lamps = null, layer = null, lampC = '#ffe6a8', legs = true }) {
  const cy = -R - 8;
  if (legs) for (const sx of [-1, 1]) add({ name: 'Wheel leg', type: 'path', pts: tube([[x + sx * R * 0.55, 0], [x, cy]], 1.8), ramp, tone: tone + 0.2, shade: 0.3 });
  add({ name: 'Wheel rim', type: 'path', pts: band(x, cy, R - 2.2, R, -90, 90, 16), ramp, tone, shade: 0.3, rim: 0.3 });
  add({ name: 'Wheel rim', type: 'path', pts: band(x, cy, R - 2.2, R, 90, 270, 16), ramp, tone, shade: 0.3, rim: 0.3 });
  for (let i = 0; i < cars; i++) {
    const a = (i * 360) / cars;
    add({ name: 'Spoke', type: 'line', pts: [[x, cy], [x + Math.cos(a * DEG) * (R - 2), cy + Math.sin(a * DEG) * (R - 2)]], ramp, tone: tone + 0.3, w: 0.9 });
  }
  for (let i = 0; i < cars; i++) {
    const a = (i * 360) / cars + 22;
    const px = x + Math.cos(a * DEG) * R;
    const py = cy + Math.sin(a * DEG) * R;
    add({ name: 'Car', type: 'path', soft: false, pts: rrect(px - 3.4, py + 1, px + 3.4, py + 7, 2), ramp: car, tone: tone - 0.1, shade: 0.3 });
    if (lamps) lamps.push({ layer, x: r1(x + Math.cos(((i * 360) / cars) * DEG) * R), y: r1(cy + Math.sin(((i * 360) / cars) * DEG) * R), r: 10, c: lampC, k: 0.6 });
  }
  add({ name: 'Hub', type: 'ellipse', e: { cx: x, cy, rx: 3.4, ry: 3.4 }, ramp: car, tone, shade: 0.3 });
  if (lamps) lamps.push({ layer, x, y: cy, r: R * 1.1, c: lampC, k: 0.22 });
}
// A big-top tent: striped peaked roof on a round wall, a flag.
export function tentSil(add, x, w, h, { a, b, tone = 1.2, lamps = null, layer = null, lampC = '#ffe2a0' }) {
  const hw = w / 2;
  const wall = add({ name: 'Tent wall', type: 'path', soft: false, pts: rrect(x - hw * 0.86, -h * 0.45, x + hw * 0.86, 0, 2), ramp: a, tone: tone + 0.15, shade: 0.4 });
  for (let i = 0; i < 6; i++) add({ name: 'Wall stripe', type: 'path', soft: false, pts: rect(x - hw + (w * i) / 6, -h, x - hw + (w * (i + 0.5)) / 6, 2), ramp: b, tone: tone, flat: true, outline: false, clip: wall.id });
  add({ name: 'Door', type: 'path', pts: [[x - 5, 0], [x - 4, -h * 0.3], [x, -h * 0.36], [x + 4, -h * 0.3], [x + 5, 0]], ramp: a, tone: tone + 1.2, flat: true, outline: false });
  const roof = add({ name: 'Tent roof', type: 'path', pts: [[x, -h], [x - hw * 0.5, -h * 0.72], [x - hw, -h * 0.42], [x + hw, -h * 0.42], [x + hw * 0.5, -h * 0.72]], sharp: [0, 2, 3], ramp: a, tone, shade: 0.4, rim: 0.3 });
  for (let i = 1; i < 8; i += 2) add({ name: 'Roof stripe', type: 'path', soft: false, pts: [[x, -h - 1], [x - hw + (w * (i + 1)) / 8, -h * 0.4], [x - hw + (w * i) / 8, -h * 0.4]], ramp: b, tone, flat: true, outline: false, clip: roof.id });
  add({ name: 'Flag', type: 'path', pts: [[x, -h - 9], [x + 7, -h - 7], [x, -h - 5]], sharp: [0, 1, 2], ramp: b, tone, shade: 0.3 });
  add({ name: 'Flag pole', type: 'line', pts: [[x, -h], [x, -h - 9]], ramp: a, tone: tone + 1, w: 0.8 });
  if (lamps) for (let i = 0; i < 5; i++) lamps.push({ layer, x: r1(x - hw + (w * (i + 0.5)) / 5), y: r1(-h * 0.42 + 1), r: 9, c: lampC, k: 0.5 });
}
// A roller coaster's track rising and dipping across a stretch, on round-topped supports; a loop if asked.
export function coasterSil(add, x0, x1, { ramp, rail = ramp, tone = 1.25, hi = 90, lo = 20, loop = false, lamps = null, layer = null, lampC = '#fff0b8', seed = 1, thick = 2.2 }) {
  const r = seeded(seed);
  const pts = [];
  const n = 5;
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), i === 0 || i === n ? -lo : i % 2 ? -hi * r.range(0.65, 1) : -lo - r.range(0, 18)]);
  const track = smoothLine(pts, 6);
  for (let i = 1; i < track.length - 1; i += 4) {
    const [tx, ty] = track[i];
    if (-ty > 6) add({ name: 'Support', type: 'path', soft: false, pts: rect(tx - thick * 0.6, ty, tx + thick * 0.6, 4), ramp, tone: tone + 0.3, flat: true, outline: false });
  }
  add({ name: 'Track', type: 'path', pts: tube(track, thick), ramp: rail, tone, shade: 0.3, rim: 0.3 });
  add({ name: 'Rail', type: 'line', pts: track.map(([x, y]) => [x, y - thick * 0.9]), ramp: 'cream', tone: 0.4, w: Math.max(0.8, thick * 0.4), alpha: 0.9 });
  if (loop) {
    const lx = lerp(x0, x1, 0.62);
    const ly = -lo - 34;
    add({ name: 'Loop', type: 'path', pts: band(lx, ly, 22, 26, 0, 180, 14), ramp: rail, tone, shade: 0.3 });
    add({ name: 'Loop', type: 'path', pts: band(lx, ly, 22, 26, 180, 360, 14), ramp: rail, tone, shade: 0.3 });
    add({ name: 'Loop leg', type: 'path', soft: false, pts: rect(lx - 1.4, ly + 24, lx + 1.4, 4), ramp, tone: tone + 0.3, flat: true, outline: false });
  }
  if (lamps) for (let i = 2; i < track.length - 2; i += 5) lamps.push({ layer, x: r1(track[i][0]), y: r1(track[i][1]), r: 8, c: lampC, k: 0.55 });
  return track;
}
// A round-topped park tree silhouette (middle layers).
export function treeSil(add, x, s, { ramp, trunk, tone = 1.3, y = 0, texture = true, seed = 1 }) {
  add({ name: 'Trunk', type: 'path', soft: false, pts: rect(x - 1.6 * s, y - 14 * s, x + 1.6 * s, y + 2), ramp: trunk, tone: tone + 0.3, flat: true, outline: false });
  return add({ name: 'Tree', type: 'path', pts: unionPts([{ x: x - 7 * s, y: y - 18 * s, r: 9 * s }, { x: x + 7 * s, y: y - 19 * s, r: 9.5 * s }, { x, y: y - 27 * s, r: 10.5 * s }], 26), ramp, tone, shade: 0.45, rim: 0.4, ...(texture ? { texture: 'leaves', seed } : {}) });
}
// A pine silhouette.
export function pineSil(add, x, s, { ramp, tone = 1.4, y = 0, snow = null }) {
  const p = add({ name: 'Pine', type: 'path', pts: [[x, y - 40 * s], [x - 6 * s, y - 28 * s], [x - 3.5 * s, y - 28 * s], [x - 10 * s, y - 16 * s], [x - 6 * s, y - 16 * s], [x - 13 * s, y - 2 * s], [x + 13 * s, y - 2 * s], [x + 6 * s, y - 16 * s], [x + 10 * s, y - 16 * s], [x + 3.5 * s, y - 28 * s], [x + 6 * s, y - 28 * s]], sharp: [0, 1, 3, 5, 6, 8, 10], ramp, tone, shade: 0.4, rim: 0.3 });
  add({ name: 'Pine trunk', type: 'path', soft: false, pts: rect(x - 1.6 * s, y - 2.5 * s, x + 1.6 * s, y + 2), ramp, tone: tone + 0.8, flat: true, outline: false });
  void snow;
  return p;
}
// A palm silhouette.
export function palmSil(add, x, s, { ramp, trunk, tone = 1.3, lean = 6, y = 0 }) {
  const top = [x + lean * s, y - 46 * s];
  add({ name: 'Palm trunk', type: 'path', pts: tube(smoothLine([[x, y + 2], [x + lean * 0.3 * s, y - 24 * s], top], 4), 2.2 * s, 1.4 * s), ramp: trunk, tone: tone + 0.2, shade: 0.3 });
  for (let i = 0; i < 7; i++) {
    const a = (-165 + i * 25) * DEG;
    const L = (16 + (i % 2) * 4) * s;
    const tip = [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L * 0.5 + (Math.abs(i - 3) > 1 ? 7 * s : 1)];
    add({ name: 'Frond', type: 'path', pts: tube(smoothLine([top, [top[0] + Math.cos(a) * L * 0.5, top[1] + Math.sin(a) * L * 0.45 - 4 * s], tip], 3), 2.6 * s, 0.5), ramp, tone: tone - 0.1 + (i % 2) * 0.15, shade: 0.3 });
  }
}
// A simple building silhouette (a skyline): a box with a roof line and rows of windows (lamps at night).
export function buildingSil(add, x, w, h, { ramp, tone = 1.3, win = 'cream', roof = 'flat', lamps = null, layer = null, lampC = '#ffe0a0', r = null }) {
  const b = add({ name: 'Building', type: 'path', soft: false, pts: roof === 'peak' ? [[x - w / 2, 2], [x - w / 2, -h], [x, -h - w * 0.35], [x + w / 2, -h], [x + w / 2, 2]] : rrect(x - w / 2, -h, x + w / 2, 4, 1.5), ramp, tone, shade: 0.35, rim: 0.3 });
  const cols = Math.max(1, Math.floor((w - 6) / 9));
  const rows = Math.max(1, Math.floor((h - 8) / 12));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const wx = x - w / 2 + 5 + i * ((w - 10) / Math.max(1, cols - 1 || 1)) - (cols === 1 ? -w / 2 + 5 : 0);
      const wy = -h + 6 + j * 12;
      add({ name: 'Window', type: 'path', soft: false, pts: rrect(wx - 2.2, wy, wx + 2.2, wy + 5, 0.8), ramp: win, tone: 1.1, flat: true, outline: false, clip: b.id });
      if (lamps && r && r() < 0.55) lamps.push({ layer, x: r1(wx), y: r1(wy + 2.5), r: 7, c: lampC, k: 0.55 });
    }
  }
  return b;
}

// ---------- effects ----------
// A library effect: the studio's effect format plus the library's fields.
export function fxOf(theme, id, name, { cat, element = 'none', size = 'hit', loop = false, dur, tags = [], layers }) {
  return { id: `${theme}_${id}`, name, theme, tags: [...new Set([cat, element, ...tags].filter((t) => t && t !== 'none'))], cat, element, size, loop, dur, layers: layers.map((l, i) => ({ id: `l${i + 1}`, ...l })) };
}
// Layer makers (each a plain layer of the effect format; the painter draws its kind).
export const L = {
  drift: (o) => ({ name: 'Drifting', kind: 'drift', t0: 0, t1: o.dur ?? 6, x: 0, y: -80, s0: 4, s1: 4, a0: 0.9, a1: 0.9, n: 14, w: 320, h: 180, cycles: 1, xcycles: 0, sway: 8, swayK: 2, ink: true, ...o }),
  emit: (o) => ({ name: 'Rising', kind: 'emit', t0: 0, t1: o.dur ?? 4, x: 0, y: -10, s0: 3, s1: 4, a0: 1, a1: 1, n: 8, w: 30, h: 6, cycles: 2, rise: 40, sway: 4, ...o }),
  icons: (o) => ({ name: 'Burst', kind: 'icons', t0: 0, t1: 0.8, x: 0, y: -20, s0: 4, s1: 4, a0: 1, a1: 1, n: 8, spread0: 2, spread1: 34, stagger: 0.15, rise: 0, fall: 16, ...o }),
  glyph: (o) => ({ name: 'Pop', kind: 'glyph', t0: 0, t1: 0.8, x: 0, y: -30, s0: 2, s1: 9, a0: 1, a1: 0, ease: 'pop', ...o }),
  glow: (o) => ({ name: 'Glow', kind: 'glow', t0: 0, t1: 0.4, x: 0, y: -20, s0: 6, s1: 30, a0: 0.9, a1: 0, add: true, ease: 'out', ...o }),
  ring: (o) => ({ name: 'Ring', kind: 'ring', t0: 0, t1: 0.5, x: 0, y: -20, s0: 4, s1: 34, a0: 0.9, a1: 0, thick: 4, ...o }),
  sparkles: (o) => ({ name: 'Sparkles', kind: 'sparkles', t0: 0.05, t1: 0.9, x: 0, y: -20, n: 6, s0: 3, s1: 2, a0: 1, a1: 0.2, spread0: 4, spread1: 30, rise: 6, seed: 3, ...o }),
  text: (o) => ({ name: 'Word', kind: 'text', t0: 0, t1: 1, x: 0, y: -40, s0: 10, s1: 12, a0: 1, a1: 0, ease: 'pop', wave: 1, waveK: 1, ...o }),
  ripples: (o) => ({ name: 'Ripples', kind: 'ripples', t0: 0, t1: 1.2, x: 0, y: 0, s0: 4, s1: 30, a0: 0.8, a1: 0, n: 3, squash: 0.35, stagger: 0.3, ...o }),
  rays: (o) => ({ name: 'Light shafts', kind: 'rays', t0: 0, t1: o.dur ?? 6, x: 0, y: -120, s0: 18, s1: 18, a0: 0.5, a1: 0.5, n: 4, w: 300, h: 240, angle: 70, cycles: 1, ...o }),
  wisps: (o) => ({ name: 'Mist', kind: 'wisps', t0: 0, t1: o.dur ?? 8, x: 0, y: -20, s0: 18, s1: 18, a0: 0.4, a1: 0.4, n: 5, w: 320, h: 40, xcycles: 1, stretch: 2.4, ...o }),
  puffs: (o) => ({ name: 'Puffs', kind: 'puffs', t0: 0, t1: 0.6, x: 0, y: -4, s0: 4, s1: 10, a0: 0.8, a1: 0, n: 6, spread0: 2, spread1: 20, ...o }),
  bubbles: (o) => ({ name: 'Bubbles', kind: 'bubbles', t0: 0, t1: 1.2, x: 0, y: -10, s0: 2.6, s1: 3.4, a0: 0.9, a1: 0.5, n: 8, seed: 5, spread0: 2, spread1: 20, rise: 50, sway: 5, swayHz: 1, stagger: 0.5, ...o }),
  halo: (o) => ({ name: 'Halo', kind: 'halo', t0: 0, t1: o.dur ?? 3, x: 0, y: -4, s0: 30, s1: 30, a0: 0.4, a1: 0.4, squash: 0.3, pulse: 0.2, cycles: 2, rim: true, ...o }),
  orbit: (o) => ({ name: 'Circling', kind: 'orbit', t0: 0, t1: o.dur ?? 2, x: 0, y: -40, s0: 3.6, s1: 3.6, a0: 1, a1: 1, n: 3, spread1: 14, squash: 0.35, spin: 1, ...o }),
  streaks: (o) => ({ name: 'Streaks', kind: 'streaks', t0: 0, t1: o.dur ?? 1, x: 0, y: -60, s0: 1, s1: 1, a0: 0.7, a1: 0.7, n: 12, len: 14, thick: 1.4, angle: 90, w: 300, h: 200, cycles: 2, ...o }),
};
