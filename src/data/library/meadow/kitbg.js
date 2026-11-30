// The Nature greens pack's backgrounds (docs/library.md, "A background set"): a sky for every hour (dawn, day,
// golden hour, dusk, night: its colours top to horizon, its sun or moon, stars at night), layers far to near that
// scroll slower the farther they are (far ones paler, flatter-lit and simpler, the most detail in the middle and
// near), soft fog between them, dark silhouettes framing the play in front, the light's colour by hour, and
// season looks (ramps swapped: autumn leaves, winter snow). Every layer's shapes are in the studio's piece format
// (painted by the game's painter) and tile across its width `w`: its outline repeats exactly (a wave made of whole
// turns), and anything crossing an edge is drawn again on the other side.
import { seeded, unionPts, leafPts, lumpPts, ribbonOf, spine, rrect, lerp, oval } from './kit.js';

const { sin, cos, PI, max, min, round, abs } = Math;
const TAU = PI * 2;
const R1 = (v) => round(v * 10) / 10;
const P = (pts) => pts.map(([x, y]) => [R1(x), R1(y)]);

// A wave that repeats every `w` (whole turns only), about -1..1, softer the higher its turns.
export function pwave(r, w, K = 4, fall = 0.55) {
  const parts = Array.from({ length: K }, (_, i) => ({ k: i + 1, a: fall ** i * r.range(0.6, 1), ph: r() * TAU }));
  const tot = parts.reduce((s, p) => s + p.a, 0);
  return (x) => parts.reduce((s, p) => s + p.a * sin((TAU * p.k * x) / w + p.ph), 0) / tot;
}
// A layer under way: its shapes, numbered.
function layerBench() {
  const shapes = [];
  const add = (s) => {
    const o = { id: `s${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = P(o.pts);
    if (o.e) o.e = { cx: R1(o.e.cx), cy: R1(o.e.cy), rx: R1(o.e.rx), ry: R1(o.e.ry), ...(o.e.a ? { a: round(o.e.a) } : {}) };
    shapes.push(o);
    return o;
  };
  return { shapes, add };
}
// (something at x drawn again a tile over when it crosses an edge, so the layer tiles without a seam)
const wrapXs = (x, half, w) => [x, ...(x - half < 0 ? [x + w] : []), ...(x + half > w ? [x - w] : [])];
const DEEP = 160;

// Rolling hills: a soft outline across the whole tile, filled down below the view; trees dotted on top if asked.
export function hills(seed, { w = 640, base = 40, amp = 22, ramp, tone = 1, shade = 0.4, rim = 0.3, K = 3, texture, trees = 0, treeRamp, treeTone = 1, alpha, look = 'round', fields = 0, hedgeRamp, patches = [] }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = pwave(r, w, K);
  const top = (x) => -base - amp * f(x);
  const pts = [[0, DEEP]];
  for (let x = 0; x <= w + 0.1; x += 8) pts.push([x, top(x)]);
  pts.push([w, DEEP]);
  const hill = add({ name: 'Hills', type: 'path', pts, sharp: [0, pts.length - 1], ramp, tone, shade, rim, texture, seed: r.int(1, 99), alpha });
  // (field edges: soft lines following the hill down its face, a hedgerow along some; flower patches in the fields)
  for (let k = 0; k < fields; k++) {
    const x0 = r.range(0, w * 0.6);
    const x1 = Math.min(w, x0 + r.range(w * 0.25, w * 0.5));
    const d = 10 + k * r.range(9, 14);
    const line = [];
    for (let x = x0; x <= x1; x += 10) line.push([x, top(x) + d + Math.sin(x * 0.03) * 2]);
    if (line.length < 2) continue;
    if (hedgeRamp && k % 2 === 0) {
      const cs = line.map(([x, y]) => ({ x: x + r.range(-2, 2), y: y - 2.6, r: r.range(3.2, 4.6) }));
      add({ name: 'Hedgerow', type: 'path', pts: unionPts(cs, Math.max(24, cs.length * 6), line[0][1] + 1.5), ramp: hedgeRamp, tone: tone + 0.5, shade: 0.4, rim: 0.35, alpha, clip: hill.id });
    } else add({ name: 'Field edge', type: 'line', pts: line, ramp, tone: tone + 0.7, w: 1.1, alpha: 0.6, clip: hill.id });
  }
  for (const [k, pr] of patches.entries()) {
    const x = r.range(20, w - 20);
    add({ name: 'Flower patch', type: 'ellipse', e: { cx: x, cy: top(x) + 14 + k * 6, rx: r.range(16, 30), ry: r.range(3, 5) }, ramp: pr, tone: 0.6, shade: 0, alpha: 0.55, outline: false, blur: 1.4, clip: hill.id });
  }
  // (far trees on the ridge: small round lollipops, flat-lit, a few in groups)
  for (let k = 0; k < trees; k++) {
    const x = r.range(0, w);
    const s = r.range(0.8, 1.3);
    for (const xx of wrapXs(x, 12 * s, w)) {
      const y = top(xx) + 3;
      if (look === 'pine') add({ name: 'Far pine', type: 'path', pts: [[xx - 5 * s, y], [xx, y - 22 * s], [xx + 5 * s, y]], sharp: [0, 1, 2], ramp: treeRamp ?? ramp, tone: treeTone, shade: 0.3, rim: 0.2, alpha });
      else add({ name: 'Far tree', type: 'path', pts: unionPts([{ x: xx, y: y - 12 * s, r: 7 * s }, { x: xx - 5 * s, y: y - 8 * s, r: 5 * s }, { x: xx + 5 * s, y: y - 8 * s, r: 5 * s }], 24, y), ramp: treeRamp ?? ramp, tone: treeTone, shade: 0.3, rim: 0.25, alpha });
    }
  }
  return shapes;
}
// Mountains: peaks across the tile (whole-turn waves, sharpened), snow on the tops, filled down below the view.
export function mountains(seed, { w = 640, base = 70, amp = 60, ramp, tone = 0.6, snowRamp = 'sky', alpha, snow = true }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = pwave(r, w, 6, 0.7);
  const top = (x) => -base - amp * (0.5 + 0.5 * f(x)) ** 1.6;
  const pts = [[0, DEEP]];
  for (let x = 0; x <= w + 0.1; x += 6) pts.push([x, top(x)]);
  pts.push([w, DEEP]);
  const m = add({ name: 'Mountains', type: 'path', pts, sharp: [0, pts.length - 1], ramp, tone, shade: 0.35, rim: 0.25, alpha });
  if (snow) {
    const line = -base - amp * 0.62;
    const sp = [[0, line]];
    for (let x = 0; x <= w + 0.1; x += 6) sp.push([x, min(top(x) + 6, line + 4 * sin(x * 0.11))]);
    sp.push([w, line]);
    sp.push([w, -base - amp * 2], [0, -base - amp * 2]);
    add({ name: 'Snow caps', type: 'path', pts: sp, soft: false, ramp: snowRamp, tone: 0.15, shade: 0.25, rim: 0.4, clip: m.id, outline: false, alpha });
  }
  return shapes;
}
// A tree line (a wood's edge): round crowns of different heights overlapping, trunks showing at its foot here and
// there, lit clumps on the near layers.
export function treeline(seed, { w = 640, base = 30, h = 40, ramp, tone = 1, trunkRamp, alpha, detail = 0, pines = 0.15, texture }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const circles = [];
  const peaks = [];
  for (let x = 0; x < w; x += r.range(14, 22)) {
    if (r() < pines) peaks.push({ x, y: -base - h * r.range(1.1, 1.5), w: r.range(9, 13) });
    else circles.push({ x, y: -base - h * r.range(0.45, 0.85), r: r.range(11, 17) });
  }
  const wrapC = circles.flatMap((c) => wrapXs(c.x, c.r, w).map((x) => ({ ...c, x })));
  const wrapP = peaks.flatMap((p) => wrapXs(p.x, p.w, w).map((x) => ({ ...p, x })));
  const topAt = (x) => {
    let y = -base * 0.7;
    for (const c of wrapC) {
      const d = x - c.x;
      if (abs(d) < c.r) y = min(y, c.y - Math.sqrt(c.r * c.r - d * d));
    }
    for (const p of wrapP) {
      const d = abs(x - p.x);
      if (d < p.w) y = min(y, p.y + (d / p.w) * (-base - p.y) * 0.9);
    }
    return y;
  };
  const pts = [[0, DEEP]];
  for (let x = 0; x <= w + 0.1; x += 4) pts.push([x, topAt(x)]);
  pts.push([w, DEEP]);
  const body = add({ name: 'Wood', type: 'path', pts, soft: false, ramp, tone, shade: 0.45, rim: 0.3, texture, seed: r.int(1, 99), alpha });
  if (trunkRamp) {
    for (let k = 0; k < 7; k++) {
      const x = r.range(0, w);
      add({ name: 'Trunk', type: 'path', pts: rrect(x - 2.2, -base * 0.75, x + 2.2, -base * 0.2, 1), soft: false, ramp: trunkRamp, tone: tone + 0.8, shade: 0.3, outline: false, clip: body.id, alpha });
    }
  }
  // (lit clumps on the sunny side of the nearer woods)
  for (let k = 0; k < detail; k++) {
    const c = r.pick(circles);
    for (const x of wrapXs(c.x - c.r * 0.25, c.r, w)) add({ name: 'Lit crown', type: 'path', pts: unionPts([{ x, y: c.y - c.r * 0.2, r: c.r * 0.55 }, { x: x - c.r * 0.35, y: c.y + c.r * 0.1, r: c.r * 0.4 }], 22), ramp, tone: tone - 0.45, shade: 0.4, rim: 0.4, outline: false, clip: body.id, texture: 'leaves', seed: r.int(1, 99), alpha });
  }
  return shapes;
}
// A grove of separate trees (the middle and near layers): kinds round, pine, tall, blossom; each its own trunk,
// crown and lit clumps, on a ground strip with tufts.
export function grove(seed, { w = 640, n = 7, h = 90, ramp, ramp2, trunkRamp, groundRamp, tone = 1, kind = 'round', alpha, gap = 0.6, ground = 14, extras = [] }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const trees = [];
  for (let k = 0; k < n; k++) trees.push({ x: ((k + r.range(0.2, 0.8)) / n) * w, s: r.range(0.75, 1.15) });
  trees.sort((a, b) => a.s - b.s);
  for (const t of trees) {
    for (const x of wrapXs(t.x, 40 * t.s, w)) {
      const H = h * t.s;
      const tw = H * 0.075;
      if (kind === 'pine') {
        add({ name: 'Trunk', type: 'path', pts: rrect(x - tw * 0.6, -H * 0.3, x + tw * 0.6, 4, 1), soft: false, ramp: trunkRamp, tone: tone + 0.2, shade: 0.5, rim: 0.3, alpha });
        for (let i = 0; i < 4; i++) {
          const u = i / 3;
          const yb = -H * lerp(0.18, 0.72, u);
          const ww = H * lerp(0.3, 0.12, u);
          add({ name: 'Boughs', type: 'path', pts: [[x - ww, yb], [x, yb - H * 0.3], [x + ww, yb], [x + ww * 0.5, yb - 2.5], [x, yb + 1], [x - ww * 0.5, yb - 2.5]], sharp: [0, 1, 2], ramp, tone: tone + 0.3 - u * 0.4, shade: 0.55, rim: 0.45, texture: 'leaves', seed: r.int(1, 99), alpha, cast: i ? 0.4 : 0 });
        }
      } else {
        const rx = H * (kind === 'tall' ? 0.2 : 0.32);
        const ry = H * (kind === 'tall' ? 0.38 : 0.27);
        const cy = -H + ry;
        add({ name: 'Trunk', type: 'path', pts: [[x - tw * 1.3, 4], [x - tw * 0.55, -tw], [x - tw * 0.4, cy + ry * 0.4], [x + tw * 0.4, cy + ry * 0.4], [x + tw * 0.55, -tw], [x + tw * 1.3, 4]], sharp: [0, 5], ramp: trunkRamp, tone: tone + 0.15, shade: 0.6, rim: 0.35, texture: 'grain', seed: r.int(1, 99), alpha });
        const cs = [];
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          cs.push({ x: x + cos(a) * rx * 0.55, y: cy + sin(a) * ry * 0.5, r: min(rx, ry) * r.range(0.45, 0.6) });
        }
        cs.push({ x, y: cy, r: min(rx, ry) * 0.75 });
        const m = add({ name: 'Crown', type: 'path', pts: unionPts(cs, 36), ramp: ramp2 && r() < 0.35 ? ramp2 : ramp, tone: tone + 0.55, shade: 0.65, rim: 0.3, texture: 'leaves', seed: r.int(1, 99), alpha });
        const R0 = min(rx, ry);
        for (const [dx, dy, s, dt] of [[-0.3, 0.32, 0.42, 0.3], [0.32, 0.3, 0.4, 0.38], [-0.12, -0.12, 0.46, 0.05], [-0.4, -0.4, 0.34, -0.1]]) add({ name: 'Leaf puff', type: 'path', pts: lumpPts(r, x + dx * rx, cy + dy * ry, R0 * s, R0 * s * 0.86, 0.07, 12), ramp: m.ramp, tone: tone + dt, shade: 0.55, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), alpha, cast: 0.45 });
        if (kind === 'blossom') add({ name: 'Blossom', type: 'path', pts: unionPts([{ x: x + rx * 0.2, y: cy - ry * 0.1, r: min(rx, ry) * 0.3 }, { x: x - rx * 0.4, y: cy + ry * 0.3, r: min(rx, ry) * 0.24 }], 22), ramp: ramp2 ?? ramp, tone: tone - 0.4, shade: 0.4, rim: 0.5, alpha, cast: 0.3 });
      }
    }
  }
  if (ground) {
    const f = pwave(r, w, 3);
    const pts = [[0, DEEP]];
    for (let x = 0; x <= w + 0.1; x += 8) pts.push([x, -ground * (0.5 + 0.5 * f(x)) + 2]);
    pts.push([w, DEEP]);
    add({ name: 'Ground', type: 'path', pts, sharp: [0, pts.length - 1], ramp: groundRamp ?? ramp, tone: tone + 0.1, shade: 0.35, rim: 0.35, alpha });
    for (const extra of extras) for (let k = 0; k < extra.n; k++) {
      const x = r.range(10, w - 10);
      const y = -ground * (0.5 + 0.5 * f(x)) + 3;
      extra.draw(add, r, x, y);
    }
  }
  void gap;
  return shapes;
}
// The near ground: a band of meadow with tufts along its top and flowers in it.
export function meadowBand(seed, { w = 640, h = 22, ramp, tone = 0.9, flowers = 0, flowerRamps = [], alpha }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = pwave(r, w, 4);
  const pts = [[0, DEEP]];
  for (let x = 0; x <= w + 0.1; x += 5) {
    const y = -h * (0.6 + 0.4 * f(x));
    pts.push([x, y]);
  }
  pts.push([w, DEEP]);
  const band = add({ name: 'Meadow', type: 'path', pts, sharp: [0, pts.length - 1], ramp, tone, shade: 0.45, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), alpha });
  void band;
  for (let k = 0; k < round(w / 34); k++) {
    const x = r.range(0, w);
    for (const xx of wrapXs(x, 10, w)) {
      const y = -h * (0.6 + 0.4 * f(xx)) + 2;
      const tips = [];
      for (let i = 0; i < 5; i++) tips.push([xx - 7 + i * 3.5 + r.range(-1, 1), y - r.range(6, 11)]);
      const tp = [[xx - 9, y + 2]];
      tips.forEach((t, i) => {
        if (i) tp.push([xx - 7 + i * 3.5 - 1.7, y - 2]);
        tp.push(t);
      });
      tp.push([xx + 9, y + 2]);
      add({ name: 'Tuft', type: 'path', pts: tp, sharp: tp.map((_, i) => i).filter((i) => i % 2 === 1 || i === 0 || i === tp.length - 1), ramp, tone: tone - 0.3, shade: 0.45, rim: 0.45, alpha, cast: 0.3 });
    }
  }
  for (let k = 0; k < flowers; k++) {
    const x = r.range(4, w - 4);
    const y = -h * (0.6 + 0.4 * f(x)) + r.range(4, 10);
    add({ name: 'Flower', type: 'ellipse', e: { cx: x, cy: y, rx: 2.4, ry: 1.9 }, ramp: r.pick(flowerRamps), tone: 0.4, shade: 0.3, rim: 0.4, alpha });
  }
  return shapes;
}
// Clouds: soft puffs across the sky, their undersides shaded.
export function clouds(seed, { w = 640, n = 5, y = -150, ramp = 'cream', under = 'sky', alpha = 0.92, size = 1 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let k = 0; k < n; k++) {
    const x = ((k + r.range(0.1, 0.9)) / n) * w;
    const cy = y + r.range(-30, 30);
    const W = r.range(60, 120) * size;
    for (const xx of wrapXs(x, W, w)) {
      const cs = [];
      const b = r.int(4, 6);
      for (let i = 0; i < b; i++) {
        const t = i / (b - 1);
        cs.push({ x: xx - W / 2 + t * W, y: cy - W * 0.12 * (1 - abs(t - 0.5) * 1.4), r: (W / b) * (0.75 + (1 - abs(t - 0.5) * 2) * 0.6) });
      }
      const c = add({ name: 'Cloud', type: 'path', pts: unionPts(cs, 40, cy + W * 0.05), ramp, tone: 0.2, shade: 0.3, rim: 0.5, alpha, outline: false });
      add({ name: 'Cloud underside', type: 'path', pts: unionPts(cs.map((q) => ({ ...q, y: q.y + q.r * 0.6, r: q.r * 0.75 })), 32, cy + W * 0.06), ramp: under, tone: 1.1, shade: 0.2, alpha: 0.5, outline: false, clip: c.id, blur: 1.4 });
    }
  }
  return shapes;
}
// Dark framing in front of the play (it scrolls faster than the play): tufts and leaves rising from the bottom
// corners, a hanging bough or two from the top, all in the deep shade colour.
export function frame(seed, { w = 640, ramp, tone = 3.2, kind = 'grass', hang = true, alpha = 1 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const clumps = [[r.range(10, 60), 1.2], [r.range(w * 0.4, w * 0.6), 0.7], [w - r.range(10, 60), 1.1]];
  for (const [x, s] of clumps) {
    for (const xx of wrapXs(x, 50 * s, w)) {
      if (kind === 'leaves' || kind === 'ferns') {
        for (let i = 0; i < 5; i++) {
          const a = -90 + (i - 2) * 26 + r.range(-8, 8);
          add({ name: 'Leaf', type: 'path', pts: leafPts(xx + (i - 2) * 6 * s, 6, r.range(34, 48) * s, r.range(9, 13) * s, a, a < -90 ? -0.8 : 0.8), sharp: [0, 4], ramp, tone: tone - (i % 2) * 0.3, shade: 0.3, rim: 0.15, alpha });
        }
      } else if (kind === 'reeds') {
        for (let i = 0; i < 7; i++) {
          const a = -90 + (i - 3) * 9 + r.range(-4, 4);
          add({ name: 'Reed', type: 'path', pts: ribbonOf(spine(xx + (i - 3) * 5 * s, 8, r.range(50, 80) * s, a, (i - 3) * 6, 5), 5 * s, 0.6), sharp: [5], ramp, tone: tone - (i % 2) * 0.3, shade: 0.3, rim: 0.15, alpha });
        }
      } else {
        const tp = [[xx - 34 * s, 10]];
        for (let i = 0; i < 9; i++) {
          if (i) tp.push([xx - 30 * s + i * 7.5 * s - 3.7 * s, -r.range(6, 14) * s]);
          tp.push([xx - 30 * s + i * 7.5 * s + (i - 4) * 2.4 * s, -r.range(26, 44) * s * (1 - abs(i - 4) * 0.08)]);
        }
        tp.push([xx + 34 * s, 10]);
        add({ name: 'Grass', type: 'path', pts: tp, sharp: tp.map((_, i) => i).filter((i) => i % 2 === 1 || i === 0 || i === tp.length - 1), ramp, tone, shade: 0.3, rim: 0.15, alpha });
      }
    }
  }
  if (hang) {
    // (a bough reaching in from the top corner, leaves hanging from it)
    const sp = spine(w + 6, -350, 150, 172, -22, 8);
    add({ name: 'Bough', type: 'path', pts: ribbonOf(sp, 9, 3), ramp, tone: tone + 0.2, shade: 0.3, alpha });
    for (let i = 1; i < 8; i++) {
      const [bx, by] = sp[i];
      for (const s of [-1, 1]) {
        if (r() < 0.25) continue;
        const a = 90 + s * r.range(10, 40) + (i - 4) * 3;
        add({ name: 'Hanging leaf', type: 'path', pts: leafPts(bx, by + 2, r.range(20, 30) * (1 - i * 0.04), r.range(6.5, 8.5), a, s * 0.6), sharp: [0, 4], ramp, tone: tone - (i % 2) * 0.25, shade: 0.3, rim: 0.15, alpha });
      }
    }
  }
  return shapes;
}
// Little things in a layer that glow at night (fireflies, lit windows, glowing caps): points for the light pass.
export const glowPoints = (seed, { w = 640, n = 8, y0 = -60, y1 = -10, c = '#fff2a8', r: rad = 10 }) => {
  const r = seeded(seed);
  return Array.from({ length: n }, () => ({ x: R1(r.range(0, w)), y: R1(r.range(y0, y1)), r: rad, c }));
};

// The sky for every hour from the theme's own colours: { stops: [top, middle, horizon], sun or moon, stars }.
export function skies({ dawn, day, golden, dusk, night }, { sun = '#fff4d0', moon = '#f4f0ff', stars = 40 } = {}) {
  return {
    dawn: { stops: dawn, sun: { x: 0.2, y: 0.78, r: 26, c: '#ffd8b0' } },
    day: { stops: day, sun: { x: 0.24, y: 0.16, r: 22, c: sun } },
    golden: { stops: golden, sun: { x: 0.8, y: 0.62, r: 30, c: '#ffd890' } },
    dusk: { stops: dusk, sun: { x: 0.84, y: 0.86, r: 30, c: '#ffb890' } },
    night: { stops: night, moon: { x: 0.74, y: 0.18, r: 16, c: moon }, stars },
  };
}
// The light by hour: the colour laid over the whole scene (multiplied), how strong, and a warm glow from the sun's
// side (screened).
export const LIGHTS = {
  dawn: { tint: '#c8b0d8', a: 0.22, glow: '#ffc8a8', ga: 0.22 },
  day: { tint: '#ffffff', a: 0, glow: '#fff6dc', ga: 0.08 },
  golden: { tint: '#f0c890', a: 0.2, glow: '#ffd890', ga: 0.28 },
  dusk: { tint: '#9a80c0', a: 0.38, glow: '#ff9ab0', ga: 0.2 },
  night: { tint: '#4a4a8a', a: 0.62, glow: '#8a9ae0', ga: 0.08 },
};
// A background set: its sky, layers far to near (depth 0 sky .. 1 play; scroll slower the farther), fog bands,
// foreground framing, lights, season looks.
// (each layer's outline takes a softer step of its own ramp the farther it is: `ink` 2 far, 3 middle, 4 near)
export function bgSet({ id, name, theme, tags = [], w = 640, h = 360, sky, layers, fog = [], foreground = [], lights = LIGHTS, seasons = {}, glows = [] }) {
  const inked = layers.map((l) => ({ ink: l.depth < 0.35 ? 2 : l.depth < 0.75 ? 3 : 4, ...l }));
  return { id, name, theme, tags, w, h, sky, layers: inked, fog, foreground: foreground.map((f) => ({ ink: 4, ...f })), lights, seasons, glows };
}
// (rrect and oval are used by the themes' own layers)
export { rrect, oval };
