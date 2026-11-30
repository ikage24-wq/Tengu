// The dry pack's scenery kit (docs/library.md, "A background set"): background sets drafted from a seed, their
// layers far to near, each a row of shapes in the piece format that tiles sideways every `w` (the same height at
// both ends, flat fills with their light and shade drawn as shapes of their own, so tiles meet without a seam), and
// the library's effects. Shared by the pack's nine themes (desert, oasis, canyon, savanna, volcano, hot_springs,
// alpine, highlands, fossil_badlands). Pure functions of a seed, never Math.random.
import { seeded, r1, lumpPts, unionPts, DEG } from '../../../render/roompieces/nature.js';
import { sparklePts, hashStr } from './kit.js';

export const VIEW = { w: 480, h: 270 };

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
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
// (the nearest copy of x0 to x on a ring w wide: things near a tile's edge reach into the next)
const wrapD = (x, x0, w) => {
  let d = x - x0;
  d -= Math.round(d / w) * w;
  return d;
};

// A top line across [0, w] from a height function, sampled every `step` (the same at both ends when f tiles).
export function lineOf(f, w, step = 6) {
  const n = Math.max(8, Math.round(w / step));
  return Array.from({ length: n + 1 }, (_, i) => [(w * i) / n, f((w * i) / n)]);
}
// A body under a top line, down to `bottom` (flat, no ink: tiles meet without a seam).
export function bodyUnder(add, top, w, bottom, o) {
  return add({ type: 'path', soft: false, pts: [...top, [w, bottom], [0, bottom]], flat: true, outline: false, shade: 0, ...o });
}
// A soft edge line along a top (the layer's ink, in its own deep colour).
export function edgeLine(add, top, o) {
  return add({ name: 'Edge', type: 'line', pts: top, w: 1.1, alpha: 0.55, ...o });
}

// ---------- sky things ----------
// Sparkle stars for the night sky (few, soft, four-pointed: sparkles, never specks).
export function skyStars(seed, w, { n = 26, y0 = -150, y1 = -20, cols = ['#fff6d8', '#ffffff', '#e8e0ff'] } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const placed = [];
  for (let t = 0; t < n * 30 && placed.length < n; t++) {
    const x = r.range(4, w - 4);
    const y = r.range(y0, y1);
    if (placed.some(([px, py]) => Math.hypot(wrapD(px, x, w), py - y) < 22)) continue;
    placed.push([x, y]);
    const s = r() < 0.2 ? r.range(2.6, 3.6) : r.range(1.2, 2);
    add({ name: 'Star', type: 'path', soft: false, pts: sparklePts(x, y, s, 0.28), color: r.pick(cols), flat: true, outline: false, alpha: r.range(0.7, 1) });
  }
  return shapes;
}
// Soft clouds in a band (flat, their shaded undersides drawn on).
export function cloudBand(seed, w, { n = 3, y = -90, scale = 1, ramp = 'cream', under = 'sky', alpha = 0.92, flat = 0.5 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < n; i++) {
    const cx = ((i + r.range(0.1, 0.9)) / n) * w;
    const cy = y + r.range(-18, 18) * scale;
    const W = r.range(50, 90) * scale;
    const bumps = r.int(4, 6);
    const circles = [];
    for (let k = 0; k < bumps; k++) {
      const t = k / (bumps - 1);
      const mid = 1 - Math.abs(t - 0.5) * 1.4;
      const rad = (W / bumps) * r.range(0.8, 1.05) * (0.7 + mid * 0.7);
      circles.push({ x: cx - W / 2 + t * W, y: cy - rad * r.range(0.3, 0.6) * flat * 2, r: rad });
    }
    const c = add({ name: 'Cloud', type: 'path', pts: unionPts(circles, 40, cy), ramp, tone: 0.25, flat: true, outline: false, alpha });
    add({ name: 'Cloud underside', type: 'path', pts: unionPts(circles.map((q) => ({ ...q, y: q.y + q.r * 0.6, r: q.r * 0.78 })), 32, cy + 1), ramp: under, tone: 0.9, flat: true, outline: false, clip: c.id, alpha: 0.5 });
  }
  return shapes;
}

// ---------- land layers ----------
// Dunes: soft windward slopes lit, steep slip faces in shade, ripples on the lit side.
export function duneLayer(seed, w, { n = 3, amp = 26, base = 0, ramp, lit = 1.2, dark = 2.3, ripples = 3, bottom = 160, edge = 3.2, wave = 4 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const dunes = Array.from({ length: n }, (_, i) => ({ c: ((i + 0.5 + r.range(-0.18, 0.18)) / n) * w, h: amp * r.range(0.6, 1.1), a: (w / n) * r.range(0.6, 0.85), b: (w / n) * r.range(0.24, 0.34) }));
  const ph = r() * Math.PI * 2;
  const bump = (d, x) => {
    const dx = wrapD(x, d.c, w);
    if (dx < 0) return dx < -d.a ? 0 : d.h * Math.sin((Math.PI / 2) * (1 + dx / d.a)) ** 2;
    return dx > d.b ? 0 : d.h * (1 - dx / d.b) ** 1.8;
  };
  const f = (x) => base - Math.max(0, ...dunes.map((d) => bump(d, x))) - wave * (0.5 + 0.5 * Math.sin((2 * Math.PI * 2 * x) / w + ph));
  const top = lineOf(f, w, 4);
  bodyUnder(add, top, w, bottom, { name: 'Dunes', ramp, tone: lit });
  for (const d of dunes) {
    // (the slip face: from the crest down the steep side, its shadow edge curving back under)
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const x = d.c + (d.b * 1.05 * k) / 8;
      pts.push([x, f(x) - 0.3]);
    }
    const foot = f(d.c + d.b * 1.05);
    for (let k = 8; k >= 0; k--) {
      const t = k / 8;
      const x = d.c + d.b * 1.05 * t * 0.35 + d.b * 0.7 * t * t;
      const y = foot - (foot - (f(d.c) + 2)) * (1 - t) ** 1.4;
      pts.push([x, y + 1.5]);
    }
    add({ name: 'Slip face', type: 'path', pts, ramp, tone: dark, flat: true, outline: false });
    for (let k = 0; k < ripples; k++) {
      const x0 = d.c - d.a * r.range(0.25, 0.85);
      const len = d.a * r.range(0.16, 0.3);
      const y0 = f(x0) + r.range(3, 9);
      add({ name: 'Ripple', type: 'line', pts: [[x0, y0], [x0 + len * 0.5, y0 - 1.6], [x0 + len, y0 - 0.4]], ramp, tone: lit + 0.9, w: 0.9, taper: true, alpha: 0.8 });
    }
  }
  edgeLine(add, top, { ramp, tone: edge });
  return { shapes, top: f, add };
}
// Flat-topped mesas and buttes with banded layers, their caprock darker, their right sides in shade.
export function mesaLayer(seed, w, { n = 3, h = 60, base = 0, ramp, cap = null, tone = 1.3, dark = 2.3, bands = 3, bottom = 160, edge = 3.1, flatland = 0 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const ms = Array.from({ length: n }, (_, i) => {
    const c = ((i + 0.5 + r.range(-0.15, 0.15)) / n) * w;
    const top = (w / n) * r.range(0.18, 0.42);
    return { c, top, foot: top / 2 + r.range(14, 26), h: h * r.range(0.55, 1) };
  });
  const prof = (m, x) => {
    const d = Math.abs(wrapD(x, m.c, w));
    if (d <= m.top / 2) return m.h;
    if (d >= m.foot) return 0;
    const t = (d - m.top / 2) / (m.foot - m.top / 2);
    return m.h * (1 - Math.pow(t, 0.55)) * (1 - t * 0.15);
  };
  const ph = r() * Math.PI * 2;
  const f = (x) => base - Math.max(flatland * (0.5 + 0.5 * Math.sin((2 * Math.PI * 3 * x) / w + ph)), ...ms.map((m) => prof(m, x)));
  const top = lineOf(f, w, 3);
  const body = bodyUnder(add, top, w, bottom, { name: 'Mesas', ramp, tone });
  for (const m of ms) {
    // (the shaded right face, from the top's right corner down the slope)
    const xs = Array.from({ length: 9 }, (_, k) => m.c + m.top / 2 - 2 + ((m.foot - m.top / 2 + 4) * k) / 8);
    const face = xs.map((x) => [x, f(x) - 0.2]);
    face.push([m.c + m.foot + 2, base + 2], [m.c + m.top * 0.18, base + 2], [m.c + m.top * 0.22, f(m.c) + m.h * 0.3]);
    add({ name: 'Shaded face', type: 'path', soft: false, pts: face, ramp, tone: dark, flat: true, outline: false, clip: body.id });
    if (cap) add({ name: 'Caprock', type: 'path', soft: false, pts: [[m.c - m.top / 2 - 2, f(m.c) - 1], [m.c + m.top / 2 + 2, f(m.c) - 1], [m.c + m.top / 2 + 4, f(m.c) + 4.5], [m.c - m.top / 2 - 4, f(m.c) + 4.5]], ramp: cap, tone: tone + 0.4, flat: true, outline: false, clip: body.id });
  }
  for (let k = 0; k < bands; k++) {
    const y = base - h * (0.18 + (k * 0.62) / Math.max(1, bands)) + r.range(-3, 3);
    add({ name: 'Rock band', type: 'path', soft: false, pts: [[0, y - 1.6], [w, y - 1.6], [w, y + 1.6], [0, y + 1.6]], ramp, tone: tone + 0.7 + (k % 2) * 0.3, flat: true, outline: false, clip: body.id, alpha: 0.6 });
  }
  edgeLine(add, top, { ramp, tone: edge });
  return { shapes, top: f, add };
}
// Mountains: soft peaks, their left slopes lit, right slopes in shade, snow on the tallest when asked.
export function mountainLayer(seed, w, { peaks = 4, h = 90, base = 0, ramp, tone = 1, dark = 2, snow = null, snowLine = 0.62, bottom = 160, edge = 2.8, round = 0.4 } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const ps = Array.from({ length: peaks }, (_, i) => ({ c: ((i + 0.5 + r.range(-0.2, 0.2)) / peaks) * w, h: h * r.range(0.55, 1), s: (w / peaks) * r.range(0.55, 0.85) }));
  const pk = (p, x) => {
    const d = Math.abs(wrapD(x, p.c, w)) / p.s;
    if (d >= 1) return 0;
    const tri = 1 - d;
    const rd = Math.cos((d * Math.PI) / 2);
    return p.h * (tri * (1 - round) + rd * rd * round);
  };
  const f = (x) => base - Math.max(0, ...ps.map((p) => pk(p, x)));
  const top = lineOf(f, w, 3);
  const body = bodyUnder(add, top, w, bottom, { name: 'Mountains', ramp, tone });
  for (const p of ps) {
    const xs = Array.from({ length: 10 }, (_, k) => p.c + (p.s * k) / 9);
    const face = xs.map((x) => [x, f(x) - 0.2]);
    face.push([p.c + p.s * 0.45, base + 2], [p.c + p.s * 0.08, f(p.c) + p.h * 0.55]);
    add({ name: 'Shaded slope', type: 'path', soft: false, pts: face, ramp, tone: dark, flat: true, outline: false, clip: body.id });
    if (snow && p.h > h * snowLine) {
      const cut = f(p.c) + p.h * 0.3;
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const x = p.c - p.s * 0.42 + (p.s * 0.84 * k) / 10;
        pts.push([x, f(x) - 0.6]);
      }
      for (let k = 10; k >= 0; k--) {
        const x = p.c - p.s * 0.42 + (p.s * 0.84 * k) / 10;
        pts.push([x, Math.max(f(x), cut + Math.sin(k * 1.7) * 3 + (k % 2) * 2.4)]);
      }
      add({ name: 'Snow', type: 'path', pts, ramp: snow, tone: 0.3, flat: true, outline: false, clip: body.id });
      add({ name: 'Snow shade', type: 'path', soft: false, pts: [[p.c, f(p.c) - 1], ...xs.slice(0, 6).map((x) => [x, f(x) - 0.4]), [p.c + p.s * 0.2, cut + 6], [p.c + 1, cut + 3]], ramp: snow, tone: 1.6, flat: true, outline: false, clip: body.id, alpha: 0.6 });
    }
  }
  edgeLine(add, top, { ramp, tone: edge });
  return { shapes, top: f, add };
}
// Rolling hills: a soft wave, lit tops, a few soft bands.
export function hillLayer(seed, w, { amp = 22, base = 0, ramp, tone = 1.2, dark = 2, waves = [1, 2, 3], bottom = 160, edge = 3, shadeBand = true } = {}) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const terms = waves.map((k, i) => ({ k, a: (amp * r.range(0.6, 1)) / (1 + i * 0.8), ph: r() * Math.PI * 2 }));
  const f = (x) => base - amp * 0.6 - terms.reduce((a, t) => a + t.a * Math.sin((2 * Math.PI * t.k * x) / w + t.ph), 0);
  const top = lineOf(f, w, 4);
  const body = bodyUnder(add, top, w, bottom, { name: 'Hills', ramp, tone });
  if (shadeBand) {
    const lower = top.map(([x, y]) => [x, y + 9 + 3 * Math.sin(x / 23)]);
    add({ name: 'Hill shade', type: 'path', soft: false, pts: [...lower, [w, bottom], [0, bottom]], ramp, tone: dark, flat: true, outline: false, clip: body.id, alpha: 0.55 });
  }
  edgeLine(add, top, { ramp, tone: edge });
  return { shapes, top: f, add };
}

// Things stood along a layer's top (cacti, palms, pines, poles): `draw(add, x, y, r)` at spots kept apart.
export function alongTop(layer, seed, w, { n = 4, gap = 50, draw, margin = 0, filter = () => true }) {
  const r = seeded(seed);
  const xs = [];
  for (let t = 0; t < n * 40 && xs.length < n; t++) {
    const x = r.range(margin, w - margin);
    if (!filter(x)) continue;
    if (xs.every((q) => Math.abs(wrapD(q, x, w)) >= gap)) xs.push(x);
  }
  xs.sort((a, b) => a - b);
  for (const x of xs) draw(layer.add, x, layer.top(x), r);
  return xs;
}

// ---------- a background set ----------
// Assembles a set in the shape the studio's Library tool reads (tools/studio/core/library.js skyAt, bgIn,
// hourLight): its sky by hour ({ stops, sun or moon, stars }), its layers far to near, fog, the foreground, its
// light by hour ({ tint, a, lamps: [{ layer, x, y, r, c, k }] }), and each season's shapes added to its layers.
export const HOURS = ['dawn', 'day', 'golden', 'dusk', 'night'];
export function bgSet({ theme, id, name, tags, sky, layers, fog = [], foreground = [], lights = {}, seasons = {}, seed, hint, stars = 30 }) {
  const skyOut = {};
  const lightOut = {};
  for (const h of HOURS) {
    const { sun, moon, glows, lamps, ...rest } = lights[h] ?? {};
    skyOut[h] = { stops: sky[h], ...(sun ? { sun } : {}), ...(moon ? { moon } : {}), ...(h === 'night' ? { stars } : h === 'dusk' ? { stars: Math.round(stars / 3) } : {}) };
    const lp = lamps ?? glows;
    lightOut[h] = { ...rest, ...(lp?.length ? { lamps: lp } : {}) };
  }
  const out = { id: `${theme}_${id}_${seed}`, name, theme, tags, season: 'all', seed, family: id, w: VIEW.w, h: VIEW.h, hint, sky: skyOut, layers, fog, foreground, lights: lightOut };
  const sv = {};
  for (const [sn, v] of Object.entries(seasons)) {
    sv[sn] = { layers: Object.fromEntries(Object.entries(v.layers ?? {}).filter(([, a]) => a?.length).map(([lid, a]) => [lid, { add: a }])) };
  }
  if (Object.keys(sv).length) out.seasons = sv;
  return out;
}
// A background family: draft(seed) gives a whole set.
export function bgFamily(theme, id, name, draw) {
  return { id, name, draft: (seed) => draw(seed * 31 + hashStr(`${theme}/${id}`), seed) };
}

// ---------- effects ----------
// A library effect (the studio's effect format plus the library's fields).
export function fxOf(theme, id, name, { cat, element, size = 'hit', loop = false, dur, tags = [], layers }) {
  return { id: `${theme}_${id}`, name, theme, tags: [...new Set([cat, element, ...tags].filter(Boolean))], cat, element, size, loop, dur, layers: layers.map((l, i) => ({ id: `l${i + 1}`, ...l })) };
}
export { DEG, lumpPts };

// ---------- silhouettes for the far and middle layers (flat, no ink) ----------
// A palm: a curved trunk and a crown of arched fronds.
export function palmSil(add, x, y, h, { ramp, tone = 2.2, lean = 8, n = 7, len = null, seed = 1 } = {}) {
  const r = seeded(seed);
  const L = len ?? h * 0.42;
  const pts = [[x, y + 2], [x + lean * 0.15, y - h * 0.4], [x + lean * 0.6, y - h * 0.8], [x + lean, y - h]];
  const R = Math.max(1.2, h * 0.035);
  const left = pts.map(([px, py], i) => [px - R * (1.2 - i * 0.12), py]);
  const right = pts.map(([px, py], i) => [px + R * (1.2 - i * 0.12), py]).reverse();
  add({ name: 'Palm trunk', type: 'path', pts: [...left, ...right], sharp: [0, left.length * 2 - 1], ramp, tone, flat: true, outline: false });
  const cx = x + lean;
  const cy = y - h;
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const a = -200 + u * 220 + r.range(-8, 8);
    const droop = Math.cos(a * DEG);
    add({ name: 'Palm frond', type: 'path', pts: leafFlat(cx, cy, L * r.range(0.8, 1.05), Math.max(1.6, L * 0.14), a, droop * 1.5), ramp, tone, flat: true, outline: false });
  }
}
// A cypress or a pine: a soft tall cone.
export function coneSil(add, x, y, h, { ramp, tone = 2.2, w = null, tiers = 0, seed = 1 } = {}) {
  const r = seeded(seed);
  const W = w ?? h * 0.3;
  if (!tiers) {
    add({ name: 'Cypress', type: 'path', pts: [[x, y - h], [x - W * 0.3, y - h * 0.75], [x - W * 0.5, y - h * 0.35], [x - W * 0.42, y], [x + W * 0.42, y], [x + W * 0.5, y - h * 0.35], [x + W * 0.3, y - h * 0.75]], ramp, tone, flat: true, outline: false });
    return;
  }
  add({ name: 'Trunk', type: 'path', soft: false, pts: [[x - W * 0.07, y + 2], [x - W * 0.07, y - h * 0.2], [x + W * 0.07, y - h * 0.2], [x + W * 0.07, y + 2]], ramp, tone: tone + 0.2, flat: true, outline: false });
  for (let k = 0; k < tiers; k++) {
    const t0 = k / tiers;
    const yb = y - h * 0.12 - h * 0.8 * t0 * 0.92;
    const hw = (W / 2) * (1 - t0 * 0.7) * r.range(0.92, 1.06);
    const ht = h * 0.36;
    add({ name: 'Pine tier', type: 'path', pts: [[x, yb - ht], [x - hw * 0.5, yb - ht * 0.45], [x - hw, yb], [x - hw * 0.4, yb - ht * 0.08], [x, yb + 1], [x + hw * 0.4, yb - ht * 0.08], [x + hw, yb], [x + hw * 0.5, yb - ht * 0.45]], ramp, tone, flat: true, outline: false });
  }
}
function leafFlat(x, y, len, w, a, curl) {
  const c = Math.cos(a * DEG);
  const s = Math.sin(a * DEG);
  const out = [];
  const half = (t, side) => {
    const lx = t * len;
    const ly = side * w * Math.pow(Math.sin(Math.PI * t), 0.85) + curl * Math.sin(Math.PI * t) * len * 0.12;
    out.push([x + lx * c - ly * s, y + lx * s + ly * c]);
  };
  for (const t of [0, 0.22, 0.5, 0.78, 1]) half(t, -1);
  for (const t of [0.75, 0.45, 0.2]) half(t, 1);
  return out;
}
