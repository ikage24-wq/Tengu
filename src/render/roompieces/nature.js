// Nature: plants and rocks for rooms and maps (docs/studio.md, "Generators"), grown from a seed: a hanging vine, a
// moss drape (under a ledge), a flower clump, a mushroom cluster, a fern, a little tree, a boulder, stacked stones,
// pebbles, a ledge's underside. Each is drawn as shapes (as the studio's Art tool draws: render/roompieces/made.js)
// and painted once by the game's own painter into a cached picture, so a room can hold many, every one its own
// variation (its seed), never a stamped copy. Tengu Studio's Art tool drafts the same plants and rocks to finish
// by hand (tools/studio/core/grow.js), and its edge detailer places these along ledges and walls.
import { madeBox, paintMade } from './made.js';
import { inkOf } from './paint.js';

// A seeded random (the studio's rngOf, core/gen.js: the same seed, the same numbers).
export function seeded(seed) {
  let s = (Math.floor(Number(seed) * 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
  const r = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.range = (a, b) => a + r() * (b - a);
  r.pick = (list) => list[Math.floor(r() * list.length)];
  r.chance = (p) => r() < p;
  return r;
}
// A soft wavy line (value noise), about -1..1.
function wave(seed, scale = 1) {
  const r = seeded(seed);
  const knots = Array.from({ length: 64 }, () => r() * 2 - 1);
  const at = (i) => knots[((i % 64) + 64) % 64];
  return (x) => {
    const u = x / scale;
    const i = Math.floor(u);
    const f = u - i;
    const t = f * f * (3 - 2 * f);
    return at(i) + (at(i + 1) - at(i)) * t;
  };
}
// Places along x from x0 to x1 that keep `gap` apart (at most `max`).
function apart(r, x0, x1, gap, max) {
  const xs = [];
  for (let t = 0; t < 240 && xs.length < max; t++) {
    const x = r.range(x0, x1);
    if (xs.every((q) => Math.abs(q - x) >= gap)) xs.push(x);
  }
  return xs;
}

export const DEG = Math.PI / 180;
export const r1 = (v) => Math.round(v * 10) / 10;
const P = (list) => list.map(([x, y]) => [r1(x), r1(y)]);

// A piece being built: its shapes, numbered s1, s2...
export function bench(base) {
  const shapes = [];
  const add = (s) => {
    const o = { id: `s${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = P(o.pts);
    if (o.e) o.e = { cx: r1(o.e.cx), cy: r1(o.e.cy), rx: r1(o.e.rx), ry: r1(o.e.ry), ...(o.e.a ? { a: Math.round(o.e.a) } : {}) };
    shapes.push(o);
    return o;
  };
  return { data: { light: -112, ...base, shapes }, add };
}
// A leaf: a pointed oval from (x, y) `len` long, `w` wide, turned `a` degrees (0 pointing right, -90 up).
export function leafPts(x, y, len, w, a, curl = 0) {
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
// A round lump: an outline round (cx, cy), radii rx, ry, its edge wobbled a little by `wob` (0 smooth).
export function lumpPts(r, cx, cy, rx, ry, wob = 0.08, n = 12, flatBottom = null) {
  const f = wave(Math.floor(r() * 9999), 1.6);
  const off = r() * 10;
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const k = 1 + f(off + i) * wob;
    let y = cy + Math.sin(t) * ry * k;
    if (flatBottom != null) y = Math.min(y, flatBottom);
    out.push([cx + Math.cos(t) * rx * k, y]);
  }
  return out;
}
// The outline round a bunch of circles (a cloud, a clump of leaves): rays out from its middle, as far as a circle
// reaches; the bottom cut flat at `base` if given.
export function unionPts(circles, n = 40, base = null) {
  const cx = circles.reduce((a, c) => a + c.x, 0) / circles.length;
  const cy = circles.reduce((a, c) => a + c.y, 0) / circles.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const dx = Math.cos(t);
    const dy = Math.sin(t);
    let far = 0;
    for (const c of circles) {
      // (where the ray leaves this circle)
      const ox = cx - c.x;
      const oy = cy - c.y;
      const b = ox * dx + oy * dy;
      const q = ox * ox + oy * oy - c.r * c.r;
      const d = b * b - q;
      if (d >= 0) far = Math.max(far, -b + Math.sqrt(d));
    }
    let y = cy + dy * far;
    if (base != null) y = Math.min(y, base);
    out.push([cx + dx * far, y]);
  }
  return out;
}
// A small flower: petals round a middle.
export function flower(add, x, y, rad, n, ramp, r, centre = 'butter') {
  const turn = r() * 360;
  for (let i = 0; i < n; i++) {
    const a = turn + (i * 360) / n;
    add({ name: 'Petal', type: 'ellipse', e: { cx: x + Math.cos(a * DEG) * rad * 0.62, cy: y + Math.sin(a * DEG) * rad * 0.62, rx: rad * 0.62, ry: rad * 0.42, a }, ramp, tone: 0.7 + r() * 0.5, shade: 0.35, rim: 0.3, lw: 0.6 });
  }
  add({ name: 'Middle', type: 'ellipse', e: { cx: x, cy: y, rx: rad * 0.36, ry: rad * 0.34 }, ramp: centre, tone: 1, shade: 0.3, gloss: 0.3, cast: 0.3 });
}

// ---------- plants ----------
export const PLANTS = {
  vine: { name: 'Hanging vine', rests: 'hang', main: 'leaf', accent: 'rose' },
  moss: { name: 'Hanging moss', rests: 'hang', main: 'moss', accent: 'leaf' },
  flowers: { name: 'Flower clump', rests: 'floor', main: 'sage', accent: 'lavender' },
  mushrooms: { name: 'Mushroom cluster', rests: 'floor', main: 'cream', accent: 'coral' },
  sapling: { name: 'Little tree', rests: 'floor', main: 'leaf', accent: 'bark' },
  fern: { name: 'Fern', rests: 'floor', main: 'moss', accent: 'leaf' },
};
export function plantPiece(kind, seed, { main, accent, size = 1 } = {}) {
  const r = seeded(seed);
  const def = PLANTS[kind] ?? PLANTS.vine;
  const m = main ?? def.main;
  const ac = accent ?? def.accent;
  const { data, add } = bench({ name: def.name, rests: def.rests, layer: 'mid', cat: 'Plants', main: m, accent: ac, ...(def.rests === 'floor' ? { contact: { w: 26 * size, a: 0.26 } } : {}) });
  if (kind === 'vine') {
    const len = r.range(46, 92) * size;
    const amp = r.range(3, 7);
    const ph = r() * 6;
    const stem = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      stem.push([Math.sin(ph + t * r.range(4, 6.5)) * amp * t, t * len]);
    }
    add({ name: 'Stem', type: 'line', pts: stem, ramp: 'moss', tone: 2.8, w: 3, taper: true });
    let side = r() < 0.5 ? -1 : 1;
    for (let d = 4; d < len - 3; d += r.range(6, 9)) {
      const t = d / len;
      const x = Math.sin(ph + t * r.range(4, 6.5)) * amp * t;
      const L = r.range(9, 13) * size * (1 - t * 0.3);
      const leaf = (sd) => add({ name: 'Leaf', type: 'path', pts: leafPts(x, d, L, L * 0.42, sd > 0 ? r.range(20, 50) : r.range(130, 160), sd * 0.6), sharp: [0, 4], ramp: 'main', tone: 0.75 + r() * 0.55, shade: 0.5, rim: 0.4, gloss: 0.12, cast: 0.3 });
      leaf(side);
      if (r() < 0.3) leaf(-side);
      if (r() < 0.14) flower(add, x + side * 4, d + 3, 3 * size, 5, 'accent', r);
      side = -side;
    }
    // (a curl at the tip)
    add({ name: 'Tip', type: 'line', pts: [[stem[10][0], len], [stem[10][0] + 2.5, len + 2.5], [stem[10][0] + 4, len + 0.5]], ramp: 'moss', tone: 2.4, w: 1.4, taper: true });
  } else if (kind === 'moss') {
    const w = r.range(30, 62) * size;
    const cushion = [];
    for (let i = 0; i <= 8; i++) cushion.push([-w / 2 + (i / 8) * w, -2 - Math.sin((i / 8) * Math.PI) * r.range(2, 4)]);
    const under = [];
    for (let i = 8; i >= 0; i--) under.push([-w / 2 + (i / 8) * w, 3 + Math.sin((i / 8) * Math.PI) * r.range(3, 6)]);
    // (the fringe first, so the cushion sits over its top)
    const lobes = Math.max(3, Math.round(w / r.range(8, 12)));
    const fringe = [[-w / 2 + 2, 0]];
    for (let i = 0; i < lobes; i++) {
      const xa = -w / 2 + 2 + (i / lobes) * (w - 4);
      const xb = -w / 2 + 2 + ((i + 1) / lobes) * (w - 4);
      const depth = r.range(7, 16) * size * (0.55 + 0.45 * Math.sin(((i + 0.5) / lobes) * Math.PI));
      fringe.push([xa + (xb - xa) * 0.2, depth * 0.7], [(xa + xb) / 2, depth], [xa + (xb - xa) * 0.8, depth * 0.7], [xb, depth * 0.3]);
    }
    fringe.push([w / 2 - 2, 0]);
    add({ name: 'Fringe', type: 'path', pts: fringe, ramp: 'main', tone: 1.5, shade: 0.5, rim: 0.25, texture: 'leaves', seed: r.int(1, 99) });
    add({ name: 'Cushion', type: 'path', pts: [...cushion, ...under], ramp: 'main', tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.1, texture: 'leaves', seed: r.int(1, 99), cast: 0.35 });
    for (let i = 0, n = r.int(2, 4); i < n; i++) {
      const x = r.range(-w * 0.4, w * 0.4);
      const L = r.range(14, 26) * size;
      add({ name: 'Strand', type: 'line', pts: [[x, 6], [x + r.range(-1.5, 1.5), 6 + L * 0.5], [x + r.range(-2.5, 2.5), 6 + L]], ramp: 'main', tone: 1.8, w: 1.3, taper: true });
    }
    // (dew: a sparkle of light here and there, never blobs)
    for (let i = 0, n = r.int(1, 3); i < n; i++) {
      const x = r.range(-w * 0.35, w * 0.35);
      const y = r.range(6, 13);
      const d = r.range(1.4, 2.2);
      add({ name: 'Dew', type: 'path', soft: false, pts: [[x, y - d], [x + d * 0.3, y - d * 0.3], [x + d, y], [x + d * 0.3, y + d * 0.3], [x, y + d], [x - d * 0.3, y + d * 0.3], [x - d, y], [x - d * 0.3, y - d * 0.3]], ramp: 'cream', tone: 0, shade: 0, flat: true, outline: false });
    }
  } else if (kind === 'flowers') {
    const n = r.int(3, 6);
    for (let i = 0; i < r.int(5, 8); i++) {
      const a = -90 + r.range(-62, 62);
      const L = r.range(9, 15) * size;
      add({ name: 'Leaf', type: 'path', pts: leafPts(r.range(-3, 3), 0, L, L * 0.3, a, a < -90 ? -0.6 : 0.6), sharp: [0, 4], ramp: 'main', tone: 1 + r() * 0.6, shade: 0.55, rim: 0.3, cast: 0.2 });
    }
    const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * r.range(4, 6.5) * size);
    for (const x of xs) {
      const h = r.range(14, 27) * size;
      const tip = [x + r.range(-3, 3), -h];
      add({ name: 'Stem', type: 'line', pts: [[x * 0.3, 0], [(x * 0.3 + tip[0]) / 2 + r.range(-1.5, 1.5), -h * 0.55], tip], ramp: 'main', tone: 2.4, w: 1.2 });
      flower(add, tip[0], tip[1], r.range(3, 4.6) * size, r.pick([5, 5, 6]), 'accent', r);
    }
  } else if (kind === 'mushrooms') {
    const n = r.int(2, 5);
    const cap = ac;
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2));
    // (the big one in the middle first, smaller ones round it, each drawn back to front)
    const items = order.map((i, k) => {
      const big = k === 0;
      const h = (big ? r.range(16, 24) : r.range(7, 13)) * size;
      const x = big ? 0 : (i - (n - 1) / 2) * r.range(7, 10) * size + r.range(-2, 2);
      return { x, h, w: h * r.range(0.55, 0.8) };
    }).sort((a, b) => a.h - b.h).reverse();
    for (const m2 of items) {
      const sw = m2.w * 0.24;
      add({ name: 'Stem', type: 'path', pts: [[m2.x - sw, 0], [m2.x - sw * 0.9, -m2.h * 0.66], [m2.x + sw * 0.9, -m2.h * 0.66], [m2.x + sw, 0]], ramp: 'main', tone: 0.6, shade: 0.5, rim: 0.3 });
      const capPts = [];
      for (let i = 0; i <= 8; i++) {
        const t = (i / 8) * Math.PI;
        capPts.push([m2.x - Math.cos(t) * m2.w * 0.5, -m2.h * 0.6 - Math.sin(t) * m2.h * 0.42]);
      }
      capPts.push([m2.x + m2.w * 0.4, -m2.h * 0.56], [m2.x - m2.w * 0.4, -m2.h * 0.56]);
      add({ name: 'Cap', type: 'path', pts: capPts, sharp: [0, 8], ramp: cap, tone: 0.9, shade: 0.55, rim: 0.45, gloss: 0.35, texture: 'speckle', seed: r.int(1, 99), cast: 0.4 });
    }
    data.main = 'cream';
    data.accent = cap;
  } else if (kind === 'sapling') {
    const h = r.range(36, 56) * size;
    const lean = r.range(-3, 3);
    const tw = r.range(3.2, 4.4) * size;
    // (the trunk: a soft column, wider at its foot, a little curved)
    add({ name: 'Trunk', type: 'path', pts: [[0, 0], [-tw * 1.6, 0], [-tw * 0.9, -2.5], [-tw * 0.75 + lean * 0.3, -h * 0.3], [-tw * 0.6 + lean, -h * 0.56], [tw * 0.6 + lean, -h * 0.56], [tw * 0.75 + lean * 0.3, -h * 0.3], [tw * 0.9, -2.5], [tw * 1.6, 0]], sharp: [1, 8], ramp: 'bark', tone: 1.2, shade: 0.6, rim: 0.35, texture: 'grain', seed: r.int(1, 99) });
    const crowns = r.int(2, 4);
    const top = -h * 0.62;
    // (back clumps first, the big front one last, each lit as one crown)
    for (let k = 0; k < crowns; k++) {
      const front = k === crowns - 1;
      const cx = lean + (front ? 0 : (k % 2 ? 1 : -1) * h * r.range(0.14, 0.22));
      const cy = top - h * (front ? 0.1 : r.range(0.12, 0.24));
      const rad = h * (front ? r.range(0.26, 0.32) : r.range(0.17, 0.23));
      const circles = Array.from({ length: 6 }, (_, i) => ({ x: cx + Math.cos(i * 1.05) * rad * 0.55, y: cy + Math.sin(i * 1.05) * rad * 0.35, r: rad * r.range(0.5, 0.66) }));
      circles.push({ x: cx, y: cy, r: rad * 0.7 });
      add({ name: front ? 'Crown' : 'Back leaves', type: 'path', pts: unionPts(circles, 30), ramp: 'main', tone: front ? 0.75 : 1.3, shade: 0.6, rim: 0.45, gloss: front ? 0.14 : 0, texture: 'leaves', seed: r.int(1, 99), cast: front ? 0.5 : 0.3 });
    }
    data.contact = { w: h * 0.6, a: 0.28 };
  } else {
    // fern: fronds arching out of the ground, leaflets along each
    const n = r.int(4, 6);
    const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.abs(q - (n - 1) / 2) - Math.abs(p - (n - 1) / 2));
    // (the outer fronds first, the middle ones over them)
    for (const i of order) {
      const a = -90 + (i - (n - 1) / 2) * r.range(15, 21);
      const L = r.range(20, 30) * size * (1 - Math.abs(i - (n - 1) / 2) * 0.1);
      const bend = (a + 90) * 0.009 * L;
      const spine = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        spine.push([Math.cos(a * DEG) * L * t + bend * t * t, Math.sin(a * DEG) * L * t + Math.abs(bend) * t * t * 0.7]);
      }
      // (both edges: notched, widest a third of the way out, to a point)
      const edge = (sd) => spine.map(([x, y], k) => {
        const t = k / 8;
        const [nx, ny] = spine[Math.min(8, k + 1)];
        const [px2, py2] = spine[Math.max(0, k - 1)];
        const dx = nx - px2;
        const dy = ny - py2;
        const dl = Math.hypot(dx, dy) || 1;
        const wv = L * 0.19 * Math.sin(Math.PI * Math.min(1, t * 1.2)) * (k % 2 ? 1 : 0.55);
        return [x - (dy / dl) * wv * sd, y + (dx / dl) * wv * sd];
      });
      const left = edge(1);
      const right = edge(-1).reverse();
      add({ name: 'Frond', type: 'path', pts: [...left, ...right.slice(1)], sharp: [0, 8], ramp: i % 2 ? 'main' : 'accent', tone: 0.8 + r() * 0.45, shade: 0.55, rim: 0.4, cast: 0.3 });
      add({ name: 'Midrib', type: 'line', pts: spine.slice(0, 7), ramp: 'main', tone: 2.8, w: 0.9, taper: true });
    }
  }
  return data;
}

// ---------- rocks ----------
export const ROCKS = {
  boulder: { name: 'Boulder', rests: 'floor', main: 'stone', accent: 'moss' },
  stack: { name: 'Stacked stones', rests: 'floor', main: 'slate', accent: 'moss' },
  ledge: { name: 'Ledge underside', rests: 'hang', main: 'stone', accent: 'moss' },
  pebbles: { name: 'Pebbles', rests: 'floor', main: 'sand', accent: 'stone' },
};
export function rockPiece(kind, seed, { main, accent, size = 1, moss = 0.5 } = {}) {
  const r = seeded(seed);
  const def = ROCKS[kind] ?? ROCKS.boulder;
  const { data, add } = bench({ name: def.name, rests: def.rests, layer: 'mid', cat: 'Rocks', main: main ?? def.main, accent: accent ?? def.accent });
  const crack = (shape, x0, y0, len) => {
    const a = r.range(60, 120) * DEG;
    add({ name: 'Crack', type: 'line', pts: [[x0, y0], [x0 + Math.cos(a) * len * 0.5 + r.range(-2, 2), y0 + Math.sin(a) * len * 0.5], [x0 + Math.cos(a) * len, y0 + Math.sin(a) * len]], ramp: 'main', tone: 3.3, w: 0.9, taper: true, clip: shape.id });
  };
  const mossCap = (cx, top, w) => {
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([cx - w / 2 + (i / 6) * w, top - 1.5 - Math.sin((i / 6) * Math.PI) * 2.5]);
    for (let i = 6; i >= 0; i--) pts.push([cx - w / 2 + (i / 6) * w, top + 2 + Math.sin((i / 6) * Math.PI) * r.range(1.5, 4) + (i % 2) * 1.5]);
    add({ name: 'Moss', type: 'path', pts, ramp: 'accent', tone: 0.9, shade: 0.45, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), cast: 0.35 });
  };
  if (kind === 'boulder') {
    const w = r.range(26, 46) * size;
    const h = w * r.range(0.55, 0.8);
    const s = add({ name: 'Rock', type: 'path', pts: lumpPts(r, 0, -h / 2, w / 2, h / 2, 0.1, 14, 0), ramp: 'main', tone: 1, shade: 0.65, rim: 0.4, gloss: 0.12, texture: 'speckle', seed: r.int(1, 99), edge: 0.15 });
    for (let i = 0; i < r.int(0, 2); i++) crack(s, r.range(-w * 0.25, w * 0.25), -h * r.range(0.4, 0.8), r.range(5, 10));
    if (r() < moss) mossCap(r.range(-w * 0.1, w * 0.1), -h * 0.98, w * r.range(0.45, 0.7));
    data.contact = { w: w * 1.05, a: 0.3 };
  } else if (kind === 'stack') {
    let y = 0;
    let w = r.range(26, 36) * size;
    let x = 0;
    for (let i = 0, n = r.int(2, 4); i < n; i++) {
      const h = w * r.range(0.42, 0.55);
      add({ name: 'Stone', type: 'path', pts: lumpPts(r, x, y - h / 2, w / 2, h / 2, 0.07, 12, y), ramp: 'main', tone: 0.8 + i * 0.15, shade: 0.6, rim: 0.4, gloss: 0.12, texture: 'speckle', seed: r.int(1, 99), cast: i ? 0.5 : 0 });
      y -= h * 0.88;
      x += r.range(-3, 3);
      w *= r.range(0.62, 0.8);
    }
    if (r() < moss) mossCap(x, y + 2, w * 1.2);
    data.contact = { w: 34 * size, a: 0.3 };
  } else if (kind === 'ledge') {
    // an overhang's underside (hangs from its top edge, y 0): a slab with a soft belly, roots and moss hanging
    const w = r.range(60, 120) * size;
    const top = [];
    const belly = [];
    for (let i = 0; i <= 8; i++) top.push([-w / 2 + (i / 8) * w, 0]);
    for (let i = 8; i >= 0; i--) {
      const t = i / 8;
      belly.push([-w / 2 + t * w, 6 + Math.sin(t * Math.PI) * r.range(8, 14) * size + r.range(-1.5, 1.5)]);
    }
    const s = add({ name: 'Slab', type: 'path', pts: [...top, ...belly], sharp: [0, 8], ramp: 'main', tone: 1.4, shade: 0.7, rim: 0.2, texture: 'blocks', seed: r.int(1, 99) });
    crack(s, r.range(-w * 0.3, w * 0.3), 4, 8);
    for (let i = 0; i < r.int(2, 5); i++) {
      const x = r.range(-w * 0.42, w * 0.42);
      const L = r.range(8, 22);
      const by = 6 + Math.sin(((x + w / 2) / w) * Math.PI) * 10;
      add({ name: r() < 0.5 ? 'Root' : 'Moss strand', type: 'line', pts: [[x, by - 2], [x + r.range(-3, 3), by + L * 0.5], [x + r.range(-4, 4), by + L]], ramp: r() < 0.5 ? 'bark' : 'accent', tone: 1.8, w: r.range(1.6, 2.8), taper: true });
    }
  } else {
    const n = r.int(4, 8);
    const xs = apart(r, -18 * size, 18 * size, 5 * size, n);
    for (const x of xs.sort(() => r() - 0.5)) {
      const w = r.range(5, 10) * size;
      const h = w * r.range(0.5, 0.75);
      add({ name: 'Pebble', type: 'path', pts: lumpPts(r, x, -h / 2, w / 2, h / 2, 0.06, 10, 0), ramp: r() < 0.7 ? 'main' : 'accent', tone: 0.7 + r() * 0.6, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.3 });
    }
    data.contact = { w: 40 * size, a: 0.24 };
  }
  return data;
}

// The pieces: each a kind of plant or rock with its size, its colours and its variation (seed).
const num = (def, min, max, step, label) => ({ type: 'num', def, min, max, step, label });
const seedP = { type: 'seed', def: 1, label: 'Variation' };
const ramp2 = (def, label) => ({ type: 'ramp', def, label });
// (a piece's drawing worked out once per settings: the box is asked for often)
const DRAWN = new Map();
function drawnOf(kind, rock, p) {
  const k = `${kind}|${p.seed}|${p.size}|${p.a}|${p.b}`;
  let d = DRAWN.get(k);
  if (!d) {
    if (DRAWN.size > 600) DRAWN.clear();
    const o = { main: p.a, accent: p.b, size: p.size };
    d = rock ? rockPiece(kind, p.seed, o) : plantPiece(kind, p.seed, o);
    DRAWN.set(k, d);
  }
  return d;
}
const HINTS = {
  vine: 'a leafy vine hanging down, a flower here and there',
  moss: 'a soft drape of moss, hung under a ledge or a beam',
  flowers: 'a clump of little flowers on their stems',
  mushrooms: 'a cluster of round-capped mushrooms',
  fern: 'a fern, its fronds arching up',
  sapling: 'a little round-crowned tree',
  boulder: 'a round boulder, now and then mossy',
  stack: 'smooth stones stacked up',
  pebbles: 'a scatter of pebbles',
  ledge: "an overhang's underside: a slab with roots and moss hanging",
};
export const NATURE = [
  ...Object.entries(PLANTS).map(([kind, d]) => ({ kind, d, rock: false })),
  ...Object.entries(ROCKS).map(([kind, d]) => ({ kind, d, rock: true })),
].map(({ kind, d, rock }) => ({
  id: kind === 'ledge' ? 'overhang' : kind === 'stack' ? 'stones' : kind,
  name: d.name,
  cat: 'Nature',
  rests: d.rests,
  layer: 'mid',
  hint: HINTS[kind],
  params: { size: num(1, 0.5, 1.8, 0.05, 'Size'), a: ramp2(d.main, 'Colour'), b: ramp2(d.accent, 'Second colour'), seed: seedP },
  box: (p) => madeBox(drawnOf(kind, rock, p)),
  ink: (p) => inkOf(p.a),
  lw: 1.1,
  build(P, p) {
    paintMade(P, drawnOf(kind, rock, p), p);
  },
}));
