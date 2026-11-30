// The Cold, sky and night pack's backgrounds (docs/library.md, "A background set"): a sky for every hour (dawn, day,
// golden hour, dusk, night: its colours top to horizon, its sun or moon, stars at night, an aurora's glow where it
// fits), layers far to near that scroll slower the farther they are (far ones paler, flatter-lit and simpler, the most
// detail in the middle and near), soft fog between them, dark silhouettes framing the play in front, the light's
// colour by hour, and season looks. Every layer's shapes are in the studio's piece format (painted by the game's
// painter) and tile across its width `w`: its outline repeats exactly (waves made of whole turns), and anything
// crossing an edge is drawn again on the other side. Shared by the pack's nine themes (kit.js has the props).
import { seeded, unionPts, lumpPts, leafPts, ribbonOf, spine, rrect, lerp, oval, arc, starPts, sparklePts, puffPts, crescentPts, pine } from './kit.js';

const { sin, cos, PI, max, min, round, abs } = Math;
const TAU = PI * 2;
const R1 = (v) => round(v * 10) / 10;
const P = (pts) => pts.map(([x, y]) => [R1(x), R1(y)]);
export const DEEP = 160;

// A wave that repeats every `w` (whole turns only), about -1..1, softer the higher its turns.
export function pwave(r, w, K = 4, fall = 0.55) {
  const parts = Array.from({ length: K }, (_, i) => ({ k: i + 1, a: fall ** i * r.range(0.6, 1), ph: r() * TAU }));
  const tot = parts.reduce((s, p) => s + p.a, 0);
  return (x) => parts.reduce((s, p) => s + p.a * sin((TAU * p.k * x) / w + p.ph), 0) / tot;
}
// A layer under way: its shapes, numbered.
export function layerBench() {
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
export const wrapXs = (x, half, w) => [x, ...(x - half < 0 ? [x + w] : []), ...(x + half > w ? [x - w] : [])];
// (the distance between two places on a tile that wraps)
const wd = (a, b, w) => {
  const d = abs(a - b) % w;
  return min(d, w - d);
};
// A ground filled down below the view from a top line y(x) across the tile.
function groundPts(top, w, step = 8) {
  const pts = [[0, DEEP]];
  for (let x = 0; x <= w + 0.1; x += step) pts.push([x, top(x)]);
  pts.push([w, DEEP]);
  return pts;
}
// A soft band of snow (or anything) clipped inside a shape from above `top` down to y(x) in soft droops.
function capBand(add, clip, { w, line, top = -400, ramp, tone = 0.1, alpha, name = 'Snow', step = 8, rim = 0.5, edge = 0.25 }) {
  const pts = [[-6, top], [w + 6, top]];
  for (let x = w + 6; x >= -6.1; x -= step) pts.push([x, line(x)]);
  return add({ name, type: 'path', pts, sharp: [0, 1], ramp, tone, shade: 0.25, rim, edge, alpha, clip });
}

// ---------- mountains, hills, woods ----------
// Mountains: a ridge of peaks across the tile (meeting itself at both ends), snow above a snowline (its lower edge in
// soft drips), each peak's far flank in cool shade (the light from the upper left).
export function peaks(seed, { w = 640, base = 40, amp = 80, n = 5, ramp, snowRamp, tone = 0.8, snowline = 0.45, jag = 4, alpha, shadeK = 0.3 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const pk = Array.from({ length: n }, (_, i) => ({ x: ((i + r.range(0.2, 0.8)) / n) * w, h: base + amp * r.range(0.45, 1), s: r.range(0.55, 0.9) }));
  // (a shoulder beside each peak, lower, so the ridge isn't a row of plain triangles)
  for (const p of [...pk]) pk.push({ x: (p.x + (r() < 0.5 ? -1 : 1) * (w / n) * r.range(0.22, 0.34) + w) % w, h: base + (p.h - base) * r.range(0.45, 0.7), s: r.range(0.35, 0.55) });
  const noise = pwave(r, w, 8, 0.8);
  const ridge = (x) => -max(base * 0.6, ...pk.map((p) => p.h - (p.h / ((w / n) * p.s)) * wd(x, p.x, w) * 1.4)) - noise(x) * jag;
  const m = add({ name: 'Mountains', type: 'path', pts: groundPts(ridge, w, 5), sharp: [0], ramp, tone, shade: 0.35, rim: 0.4, alpha });
  for (const p of pk.slice(0, n)) {
    for (const xx of wrapXs(p.x, (w / n) * 0.9, w)) {
      add({ name: 'Far flank', type: 'path', pts: [[xx, -p.h - 2], [xx + (w / n) * p.s * 0.72, -base * 0.4], [xx + (w / n) * 0.1, DEEP], [xx - 1, DEEP]], sharp: [0, 1, 2, 3], ramp, tone: tone + 1, alpha: shadeK, outline: false, clip: m.id });
    }
  }
  if (snowRamp) {
    const sl = base + amp * snowline;
    const drip = pwave(r, w, 6, 0.9);
    capBand(add, m.id, { w, line: (x) => -sl + abs(drip(x)) * amp * 0.18 + 4, top: -base - amp - 40, ramp: snowRamp, tone: 0.1, name: 'Snowcaps', step: 5 });
  }
  return shapes;
}
// Rolling hills of snow: a soft outline across the tile, blue hollows in its dips, little pines dotted on it.
export function snowHills(seed, { w = 640, base = 30, amp = 16, K = 3, ramp, tone = 0.25, rim = 0.5, trees = 0, treeRamp, treeSnow, treeH = 18, alpha, texture, glints = 0 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = pwave(r, w, K);
  const top = (x) => -base - amp * f(x);
  const hill = add({ name: 'Snow hills', type: 'path', pts: groundPts(top, w), sharp: [0], ramp, tone, shade: 0.4, rim, texture, seed: r.int(1, 99), alpha });
  // (blue hollows where the hills dip)
  for (let x = 0; x < w; x += w / 8) {
    const y = top(x);
    if (f(x) > -0.2) continue;
    add({ name: 'Hollow', type: 'ellipse', e: { cx: x, cy: y + 10, rx: w / 10, ry: 9 }, ramp, tone: tone + 1.2, alpha: 0.22, blur: 3, outline: false, clip: hill.id });
  }
  for (let i = 0; i < trees; i++) {
    const x = ((i + r.range(0.1, 0.9)) / trees) * w;
    const h = treeH * r.range(0.75, 1.2);
    for (const xx of wrapXs(x, h * 0.4, w)) tinyPine(add, r, xx, top(xx) + 2, h, treeRamp, treeSnow, alpha);
  }
  for (let i = 0; i < glints; i++) {
    const x = r.range(0, w);
    const sp = sparklePts(x, top(x) + r.range(6, 20), r.range(1.6, 2.6));
    add({ name: 'Glint', type: 'path', pts: sp.pts, sharp: sp.sharp, color: '#ffffff', flat: true, alpha: 0.8, outline: false });
  }
  return shapes;
}
// A little far pine: stacked tiers as one silhouette, snow lying on it.
function tinyPine(add, r, x, y, h, ramp, snowRamp, alpha) {
  const tiers = 3;
  const pts = [[x, y - h]];
  for (let i = 1; i <= tiers; i++) {
    const yy = y - h + (h * i) / tiers - 1;
    const ww = (h * 0.42 * i) / tiers;
    pts.push([x - ww, yy], [x - ww * 0.45, yy - h * 0.06]);
  }
  pts.pop();
  pts.push([x - h * 0.1, y], [x + h * 0.1, y]);
  const right = pts.slice(1, -2).map(([px, py]) => [2 * x - px, py]).reverse();
  const all = [...pts.slice(0, -2), ...pts.slice(-2), ...right];
  const t = add({ name: 'Pine', type: 'path', pts: all, sharp: all.map((_, i) => i), ramp, tone: 1.1, shade: 0.4, rim: 0.3, alpha });
  if (snowRamp) add({ name: 'Snow', type: 'path', pts: [[x - h, y - h - 4], [x + h, y - h - 4], [x + h, y - h * 0.55], [x + h * 0.2, y - h * 0.62], [x, y - h * 0.5], [x - h * 0.2, y - h * 0.62], [x - h, y - h * 0.55]], ramp: snowRamp, tone: 0.1, shade: 0.2, alpha, clip: t.id });
  return t;
}
// A wood's edge: a row of pines across the tile on a ground of snow, each its own height, snow on its tiers; the
// nearer (detail) ones with trunks and fuller boughs.
export function pineRow(seed, { w = 640, n = 12, h = 50, hv = 0.35, ramp, snowRamp, trunkRamp, groundRamp, ground = 12, tone = 1, detail = 1, alpha, gap = 1 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const trees = Array.from({ length: n }, (_, i) => ({ x: ((i + r.range(0.15, 0.85) * gap) / n) * w, h: h * r.range(1 - hv, 1 + hv * 0.6), t: r.range(-0.1, 0.25) }));
  trees.sort((a, b) => a.h - b.h);
  for (const tr of trees) {
    for (const xx of wrapXs(tr.x, tr.h * 0.4, w)) {
      const H = tr.h;
      if (detail >= 1) {
        pine(add, r, { x: xx, y: 3, h: H, w: H * 0.6, tiers: detail > 1 ? 4 : 3, ramp, snowRamp, trunkRamp: trunkRamp ?? ramp, snow: snowRamp ? 1 : 0, tone: tone + tr.t, texture: detail > 1 ? 'leaves' : null, droops: detail > 1 ? 3 : 2 });
        continue;
      }
      const tiers = 3;
      const pts = [[xx, -H]];
      for (let i = 1; i <= tiers; i++) {
        const yy = -H * 0.12 - ((tiers - i) / tiers) * H * 0.8;
        const ww = H * (0.12 + (0.24 * i) / tiers);
        pts.push([xx - ww, yy], [xx - ww * 0.4, yy - H * 0.05]);
      }
      pts.pop();
      const half = pts.slice(1);
      const all = [pts[0], ...half, ...half.map(([px, py]) => [2 * xx - px, py]).reverse()];
      const t = add({ name: 'Pine', type: 'path', pts: all, sharp: all.map((_, i) => i), ramp, tone: tone + tr.t, shade: 0.5, rim: 0.35, alpha });
      if (snowRamp) {
        const sp = [[xx - H, -H - 6], [xx + H, -H - 6]];
        for (let k = 8; k >= 0; k--) {
          const u = k / 8;
          sp.push([xx - H * 0.5 + u * H, -H * 0.56 - abs(sin(u * PI * 3)) * H * 0.07]);
        }
        add({ name: 'Snow on the top', type: 'path', pts: sp, sharp: [0, 1], ramp: snowRamp, tone: 0.1, shade: 0.25, alpha, clip: t.id });
      }
    }
  }
  if (ground) {
    const f = pwave(r, w, 3);
    add({ name: 'Snow ground', type: 'path', pts: groundPts((x) => -ground * 0.4 - f(x) * ground * 0.3, w), sharp: [0], ramp: groundRamp ?? snowRamp, tone: 0.2, shade: 0.35, rim: 0.45, alpha });
  }
  return shapes;
}
// A frozen lake across the tile: a flat sheet of ice, its sheen and the far shore's reflection, cracks, a snowy lip.
export function frozenLake(seed, { w = 640, h = 22, ramp, snowRamp, tone = 0.45, alpha }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = pwave(r, w, 2);
  const ice = add({ name: 'Frozen lake', type: 'path', pts: groundPts((x) => -h + f(x) * 2, w), sharp: [0], ramp, tone, shade: 0.2, rim: 0.4, gloss: 0.3, alpha });
  for (let i = 0; i < 4; i++) {
    const x = ((i + r.range(0.2, 0.8)) / 4) * w;
    for (const xx of wrapXs(x, 60, w)) add({ name: 'Sheen', type: 'path', pts: [[xx - 50, -h * 0.55], [xx + 40, -h * 0.68], [xx + 52, -h * 0.55], [xx - 40, -h * 0.42]], color: '#ffffff', flat: true, alpha: 0.32, outline: false, clip: ice.id });
  }
  for (let i = 0; i < 5; i++) {
    const x = r.range(0, w);
    add({ name: 'Crack', type: 'line', pts: [[x, -h * 0.3], [x + r.range(8, 16), -h * 0.2], [x + r.range(18, 30), -h * 0.28], [x + r.range(30, 44), -h * 0.12]], ramp, tone: tone + 1.3, w: 0.8, alpha: 0.7, clip: ice.id });
  }
  if (snowRamp) {
    const g = pwave(r, w, 4);
    add({ name: 'Snowy shore', type: 'path', pts: groundPts((x) => -2 - abs(g(x)) * 6, w, 6), sharp: [0], ramp: snowRamp, tone: 0.15, shade: 0.35, rim: 0.5, alpha });
  }
  return shapes;
}
// The near ground of snow along the play's floor: soft drifts, blue hollows, glints (sparkles, never specks).
export function snowGround(seed, { w = 640, h = 22, ramp, tone = 0.15, drifts = 5, glints = 6, alpha, tufts = 0, tuftRamp }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = pwave(r, w, 4);
  const top = (x) => -h * 0.55 - f(x) * h * 0.3;
  for (let i = 0; i < tufts; i++) {
    const x = r.range(0, w);
    for (const xx of wrapXs(x, 8, w)) {
      const y = top(xx) + 3;
      const pts = [[xx - 6, y + 3]];
      for (let k = 0; k < 5; k++) pts.push([xx - 5 + k * 2.5 + r.range(-0.8, 0.8), y - r.range(8, 15)], [xx - 3.8 + k * 2.5, y - 1]);
      pts.pop();
      pts.push([xx + 6, y + 3]);
      add({ name: 'Dry grass', type: 'path', pts, sharp: pts.map((_, k) => k), ramp: tuftRamp, tone: 1.2, shade: 0.4, rim: 0.3, alpha });
    }
  }
  const g = add({ name: 'Snow', type: 'path', pts: groundPts(top, w, 6), sharp: [0], ramp, tone, shade: 0.35, rim: 0.5, alpha });
  for (let i = 0; i < drifts; i++) {
    const x = ((i + r.range(0.1, 0.9)) / drifts) * w;
    const dw = r.range(40, 90);
    for (const xx of wrapXs(x, dw / 2, w)) {
      const pts = [[xx - dw / 2, top(xx - dw / 2) + 2]];
      for (let k = 1; k < 8; k++) {
        const t = k / 8;
        pts.push([xx - dw / 2 + t * dw, top(xx - dw / 2 + t * dw) - sin(PI * t) * r.range(4, 8)]);
      }
      pts.push([xx + dw / 2, top(xx + dw / 2) + 2]);
      add({ name: 'Drift', type: 'path', pts, sharp: [0, pts.length - 1], ramp, tone: tone - 0.05, shade: 0.4, rim: 0.6, gloss: 0.1, alpha });
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = r.range(0, w);
    add({ name: 'Blue hollow', type: 'ellipse', e: { cx: x, cy: top(x) + 10, rx: r.range(30, 50), ry: 4 }, ramp, tone: tone + 1.3, alpha: 0.2, blur: 2.4, outline: false, clip: g.id });
  }
  for (let i = 0; i < glints; i++) {
    const x = r.range(8, w - 8);
    const sp = sparklePts(x, top(x) + r.range(4, 14), r.range(1.8, 3));
    add({ name: 'Glint', type: 'path', pts: sp.pts, sharp: sp.sharp, color: '#ffffff', flat: true, alpha: 0.85, outline: false });
  }
  return shapes;
}
// Little houses far off (cabins, huts): walls, a roof with snow, a lit window each; { shapes, lamps } (the lamps in
// the layer's units, for its dusk and night lights).
export function hamlet(seed, { w = 640, n = 3, s = 1, wall, roof, snowRamp, glassRamp, ground = 0, layer, alpha }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const lamps = [];
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.2, 0.8)) / n) * w;
    const W = r.range(22, 30) * s;
    const H = r.range(12, 16) * s;
    const RH = W * r.range(0.32, 0.42);
    add({ name: 'Wall', type: 'path', pts: rrect(x - W / 2, -ground - H, x + W / 2, -ground + 6, 0.6), ramp: wall, tone: 1.1, shade: 0.4, rim: 0.3, texture: 'grain', seed: r.int(1, 99), alpha });
    add({ name: 'Roof', type: 'path', pts: [[x - W / 2 - 3, -ground - H + 1], [x, -ground - H - RH], [x + W / 2 + 3, -ground - H + 1]], sharp: [0, 1, 2], ramp: roof, tone: 1.2, shade: 0.4, rim: 0.3, alpha });
    if (snowRamp) add({ name: 'Snow on the roof', type: 'path', pts: [[x - W / 2 - 3.6, -ground - H + 0.4], [x, -ground - H - RH - 2], [x + W / 2 + 3.6, -ground - H + 0.4], [x + W / 2 + 1, -ground - H + 2.6], [x, -ground - H - RH + 3], [x - W / 2 - 1, -ground - H + 2.6]], sharp: [0, 2, 3, 5], ramp: snowRamp, tone: 0.1, shade: 0.25, alpha });
    const wy = -ground - H * 0.55;
    add({ name: 'Window', type: 'path', pts: rrect(x - W * 0.16, wy - 3 * s, x + W * 0.04, wy + 2.4 * s, 0.5), ramp: glassRamp, tone: 1, shade: 0.2, alpha });
    lamps.push({ layer, x: R1(x - W * 0.06), y: R1(wy), r: 16 * s, c: '#ffd890', k: 0.55 });
  }
  return { shapes, lamps };
}
// Clouds across the tile: round puffs on flatter feet, a cool underside, soft rims.
export function clouds(seed, { w = 640, n = 4, y = -120, size = 1, ramp, under, alpha = 0.95, spread = 30, tone = 0.1 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let k = 0; k < n; k++) {
    const x = ((k + r.range(0.1, 0.9)) / n) * w;
    const cy = y + r.range(-spread, spread);
    const W = r.range(60, 120) * size;
    const H = W * r.range(0.34, 0.46);
    for (const xx of wrapXs(x, W * 0.7, w)) {
      const c = add({ name: 'Cloud', type: 'path', pts: puffPts(r, xx, cy, W, H, { base: cy + H * 0.3, lift: 0.3 }), ramp, tone, shade: 0.3, rim: 0.6, alpha, outline: false });
      add({ name: 'Cloud underside', type: 'ellipse', e: { cx: xx + W * 0.04, cy: cy + H * 0.34, rx: W * 0.56, ry: H * 0.32 }, ramp: under ?? ramp, tone: 1.1, alpha: 0.42, blur: 1.6, outline: false, clip: c.id });
    }
  }
  return shapes;
}
// An invisible veil the size of the sky (a layer to hang lights on: an aurora's glow, a city's sparkle) and the lamps
// of an aurora: soft glows along waving bands, green and violet (shown at dusk and night).
export function veil(w = 640, top = -300) {
  return [{ id: 's1', name: 'Sky veil', type: 'path', pts: [[0, top], [w, top], [w, 0], [0, 0]], sharp: [0, 1, 2, 3], color: '#ffffff', flat: true, alpha: 0.004, outline: false }];
}
export function auroraLamps(seed, { w = 640, layer, y = -150, amp = 30, n = 26, cols = ['#5af0b8', '#7af0d0', '#b88af0'], k = 0.32, rad = 46 }) {
  const r = seeded(seed);
  const f = pwave(r, w, 3);
  const g = pwave(r, w, 2);
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = (i / n) * w + r.range(-6, 6);
    const band = i % 3 === 2 ? 1 : 0;
    out.push({ layer, x: R1(x), y: R1(y + f(x) * amp - band * 46 + g(x) * 12), r: R1(rad * r.range(0.8, 1.25)), c: cols[(i + band) % cols.length], k: R1(k * r.range(0.75, 1.15) * 100) / 100 });
  }
  return out;
}

// ---------- framing in front ----------
// Dark silhouettes in front of the play (they scroll faster than the play), by kind:
//   pine      a snowy bough reaching in from a top corner, snow mounds with dry grass in the bottom corners
//   drifts    soft mounds and dry grass in the bottom corners
//   icicles   an icy ledge across the top with icicles hanging, ice humps below
//   crystals  crystal clusters rising from the bottom corners
//   clouds    big cloud puffs in the bottom corners and one drifting across the top
//   rocks     rounded boulders in the bottom corners
//   pillars   a column at each side with a curtain of stars between
export function frame(seed, { w = 640, kind = 'pine', ramp, tone = 2.6, alpha = 1 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const corners = [[r.range(10, 60), 1.2], [w - r.range(10, 60), 1.05]];
  const mound = (x, s) => {
    for (const xx of wrapXs(x, 70 * s, w)) {
      add({ name: 'Mound', type: 'path', pts: [[xx - 70 * s, 12], ...arc(xx, 6, 68 * s, 30 * s, 180, 360, 12), [xx + 70 * s, 12]], sharp: [0, 14], ramp, tone, shade: 0.3, rim: 0.15, alpha });
    }
  };
  const grass = (x, s) => {
    const tp = [[x - 26 * s, 6]];
    for (let i = 0; i < 7; i++) {
      if (i) tp.push([x - 22 * s + i * 7 * s - 3.4 * s, -r.range(8, 14) * s]);
      tp.push([x - 22 * s + i * 7 * s + (i - 3) * 2 * s, -r.range(26, 40) * s]);
    }
    tp.push([x + 26 * s, 6]);
    add({ name: 'Dry grass', type: 'path', pts: tp, sharp: tp.map((_, i) => i).filter((i) => i % 2 === 1 || i === 0 || i === tp.length - 1), ramp, tone: tone - 0.2, shade: 0.3, rim: 0.15, alpha });
  };
  if (kind === 'pine' || kind === 'drifts') {
    for (const [x, s] of corners) {
      grass(x + 20 * s, s * 0.9);
      mound(x, s);
    }
    if (kind === 'pine') {
      const sp = spine(-6, -352, 170, 12, 16, 8);
      add({ name: 'Bough', type: 'path', pts: ribbonOf(sp, 10, 3), ramp, tone: tone + 0.2, shade: 0.3, alpha });
      for (let i = 1; i < 8; i++) {
        const [bx, by] = sp[i];
        const L = 26 - i * 1.8;
        const pts = [[bx - 1, by]];
        for (let k = 0; k < 5; k++) pts.push([bx - L * 0.4 + k * L * 0.2, by + L * (0.75 + 0.25 * sin((k / 4) * PI))], [bx - L * 0.3 + k * L * 0.2, by + L * 0.55]);
        pts.pop();
        pts.push([bx + 1, by]);
        add({ name: 'Needles', type: 'path', pts, sharp: pts.map((_, k) => k), ramp, tone: tone - (i % 2) * 0.2, shade: 0.3, rim: 0.1, alpha });
        add({ name: 'Snow on the bough', type: 'path', pts: [[bx - L * 0.45, by - 1], ...arc(bx, by - 1, L * 0.45, L * 0.2, 180, 360, 6), [bx + L * 0.45, by - 1]], ramp, tone: tone - 1.2, shade: 0.2, alpha });
      }
    }
  } else if (kind === 'icicles') {
    const f = pwave(r, w, 5);
    const ledge = [[0, -400]];
    for (let x = 0; x <= w + 0.1; x += 10) ledge.push([x, -330 + f(x) * 8]);
    ledge.push([w, -400]);
    add({ name: 'Icy ledge', type: 'path', pts: ledge, sharp: [0, ledge.length - 1], ramp, tone, shade: 0.3, alpha });
    for (let x = 8; x < w; x += r.range(14, 26)) {
      const y = -332 + f(x) * 8;
      const L = r.range(14, 46);
      add({ name: 'Icicle', type: 'path', pts: [[x - 4, y - 2], [x + r.range(-1, 1), y + L], [x + 4, y - 2]], sharp: [1], ramp, tone: tone - 0.2, shade: 0.3, alpha });
    }
    for (const [x, s] of corners) mound(x, s * 0.8);
  } else if (kind === 'crystals') {
    for (const [x, s] of corners) {
      for (let i = 0; i < 5; i++) {
        const a = -90 + (i - 2) * 22 + r.range(-6, 6);
        const L = r.range(40, 80) * s * (i === 2 ? 1.3 : 1);
        const ww = L * 0.3;
        const ux = cos((a * PI) / 180);
        const uy = sin((a * PI) / 180);
        const P2 = (u, v) => [x + (i - 2) * 9 * s + ux * u - uy * v, 12 + uy * u + ux * v];
        add({ name: 'Crystal', type: 'path', pts: [P2(0, -ww / 2), P2(L * 0.72, -ww / 2), P2(L, 0), P2(L * 0.72, ww / 2), P2(0, ww / 2)], sharp: [0, 1, 2, 3, 4], ramp, tone: tone - (i % 2) * 0.3, shade: 0.3, rim: 0.2, alpha });
      }
    }
  } else if (kind === 'clouds') {
    for (const [x, s] of corners) {
      for (const xx of wrapXs(x, 90 * s, w)) add({ name: 'Cloud', type: 'path', pts: puffPts(r, xx, -14 * s, 170 * s, 64 * s, { base: 20, lift: 0.35 }), ramp, tone, shade: 0.3, rim: 0.2, alpha });
    }
    const x = r.range(w * 0.3, w * 0.7);
    add({ name: 'Cloud wisp', type: 'path', pts: puffPts(r, x, -336, 150, 44, { base: -318, lift: 0.3 }), ramp, tone: tone - 0.4, shade: 0.3, rim: 0.2, alpha: alpha * 0.9 });
  } else if (kind === 'rocks') {
    for (const [x, s] of corners) {
      for (const xx of wrapXs(x, 70 * s, w)) {
        add({ name: 'Boulder', type: 'path', pts: lumpPts(r, xx, -16 * s, 60 * s, 36 * s, 0.12, 16, 12), ramp, tone, shade: 0.35, rim: 0.2, alpha });
        add({ name: 'Small boulder', type: 'path', pts: lumpPts(r, xx + 52 * s, -2, 26 * s, 16 * s, 0.14, 14, 12), ramp, tone: tone - 0.2, shade: 0.35, rim: 0.2, alpha });
      }
    }
  } else if (kind === 'pillars') {
    for (const x of [24, w - 24]) {
      add({ name: 'Pillar', type: 'path', pts: rrect(x - 20, -380, x + 20, 20, 4), ramp, tone, shade: 0.3, rim: 0.2, alpha });
      add({ name: 'Pillar foot', type: 'path', pts: rrect(x - 28, -36, x + 28, 20, 4), ramp, tone: tone - 0.2, shade: 0.3, alpha });
      add({ name: 'Pillar crown', type: 'path', pts: rrect(x - 28, -330, x + 28, -312, 4), ramp, tone: tone - 0.2, shade: 0.3, alpha });
    }
    const top = [[0, -400], [w, -400], [w, -350]];
    for (let i = 8; i >= 0; i--) top.push([(w * i) / 8, -350 + abs(sin((i * PI) / 2)) * 22]);
    add({ name: 'Drape', type: 'path', pts: top, sharp: [0, 1], ramp, tone: tone - 0.3, shade: 0.3, alpha, texture: 'folds', seed: 3 });
  }
  return shapes;
}

// ---------- sets ----------
// The sky for every hour: { stops: [top, middle, horizon] (or more stops), sun or moon, stars }.
export function skies({ dawn, day, golden, dusk, night }, { sun = '#fff4d8', moon = '#f4f0ff', stars = 40, starsAll = false, moonAt = [0.74, 0.18], sunAt = null } = {}) {
  const st = (o) => (starsAll ? { stars: Math.round(stars * 0.6) } : {});
  return {
    dawn: { stops: dawn, sun: { x: 0.2, y: 0.78, r: 26, c: '#ffd8c0' }, ...st() },
    day: { stops: day, sun: { x: sunAt?.[0] ?? 0.24, y: sunAt?.[1] ?? 0.16, r: 22, c: sun }, ...st() },
    golden: { stops: golden, sun: { x: 0.8, y: 0.6, r: 30, c: '#ffd898' }, ...st() },
    dusk: { stops: dusk, sun: { x: 0.84, y: 0.86, r: 30, c: '#ffb8a0' }, ...st() },
    night: { stops: night, moon: { x: moonAt[0], y: moonAt[1], r: 16, c: moon }, stars },
  };
}
// The light by hour for the cold themes: a cool tint over the scene (snow turns blue at night), a soft glow from
// the sun's side.
export const COLD_LIGHTS = {
  dawn: { tint: '#d0b8e0', a: 0.18, glow: '#ffd0c8', ga: 0.18 },
  day: { tint: '#ffffff', a: 0, glow: '#f4faff', ga: 0.06 },
  golden: { tint: '#f0d0a8', a: 0.16, glow: '#ffd8a0', ga: 0.24 },
  dusk: { tint: '#8a7ac8', a: 0.34, glow: '#ffa8c0', ga: 0.18 },
  night: { tint: '#34428a', a: 0.52, glow: '#8aa8e8', ga: 0.08 },
};
// A background set: its sky, layers far to near (depth 0 sky .. 1 play; scroll slower the farther), fog bands,
// foreground framing, lights, season looks. Each layer's ink softer the farther it is.
// (lit from straight above, so a strip as wide as its tile is shaded the same at both ends and the tiles meet
// without a seam)
export function bgSet({ id, name, theme, tags = [], w = 640, h = 360, sky, layers, fog = [], foreground = [], lights = COLD_LIGHTS, seasons = {}, glows = [] }) {
  const inked = layers.map((l) => ({ ink: l.depth < 0.3 ? 0 : l.depth < 0.6 ? 0.45 : 0.8, ...l }));
  return { id, name, theme, tags, w, h, sky, layers: inked, fog, foreground: foreground.map((f) => ({ ink: 0.6, ...f })), lights, seasons, glows };
}
// (the moon and stars as shapes, for skies that need them drawn: a crescent, sparkle stars)
export { crescentPts, starPts };

// ---------- caves ----------
// A cave's back wall over the whole view: dark rock, big rounded bulges of it, veins of ice running down, pockets of
// crystals (their glows given back as lamps for the set's lights). -> { shapes, lamps }
export function caveWall(seed, { w = 640, top = -420, ramp, veinRamp, crystalRamps = [], tone = 1.7, n = 7, veins = 5, pockets = 4, layer, cols = [] }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const lamps = [];
  const wall = add({ name: 'Cave wall', type: 'path', pts: [[0, top], [w, top], [w, DEEP], [0, DEEP]], sharp: [0, 1, 2, 3], ramp, tone, shade: 0.2, rim: 0 });
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.1, 0.9)) / n) * w;
    const y = r.range(top * 0.75, -40);
    const rx = r.range(50, 90);
    const ry = r.range(40, 80);
    for (const xx of wrapXs(x, rx * 1.1, w)) add({ name: 'Rock bulge', type: 'path', pts: lumpPts(r, xx, y, rx, ry, 0.12, 16), ramp, tone: tone - r.range(0.15, 0.45), shade: 0.5, rim: 0.25, texture: 'speckle', seed: r.int(1, 99), clip: wall.id });
  }
  for (let i = 0; i < veins; i++) {
    const x = r.range(0, w);
    const pts = [[x, top * r.range(0.5, 0.9)]];
    for (let k = 1; k < 6; k++) pts.push([x + r.range(-18, 18), pts[0][1] + (k * (-pts[0][1] + 10)) / 5]);
    add({ name: 'Ice vein', type: 'line', pts, ramp: veinRamp, tone: 0.5, w: r.range(1.6, 2.8), taper: true, alpha: 0.75, clip: wall.id });
  }
  for (let i = 0; i < pockets; i++) {
    const x = ((i + r.range(0.2, 0.8)) / pockets) * w;
    const y = r.range(top * 0.55, -60);
    const ramp2 = crystalRamps[i % max(1, crystalRamps.length)];
    for (const xx of wrapXs(x, 20, w)) {
      for (let k = 0; k < 3; k++) {
        const a = (-90 + (k - 1) * 30 + r.range(-8, 8)) * (PI / 180);
        const L = r.range(16, 28) * (k === 1 ? 1.3 : 1);
        const ux = cos(a);
        const uy = sin(a);
        const Q = (u, v) => [xx + (k - 1) * 5 + ux * u - uy * v, y + uy * u + ux * v];
        add({ name: 'Crystal', type: 'path', pts: [Q(0, -4), Q(L * 0.7, -4), Q(L, 0), Q(L * 0.7, 4), Q(0, 4)], sharp: [0, 1, 2, 3, 4], ramp: ramp2, tone: 0.4, shade: 0.4, rim: 0.5, gloss: 0.5 });
      }
    }
    lamps.push({ layer, x: R1(x), y: R1(y - 10), r: 34, c: cols[i % max(1, cols.length)] ?? '#a8e8ff', k: 0.45 });
  }
  return { shapes, lamps };
}
// Ice hanging from a cave's ceiling across the tile: a ragged ceiling band at the top of the view, long icicles and
// short ones (the layer's baseline is the view's top: its shapes reach down, y positive).
export function ceilingIce(seed, { w = 640, depth = 34, n = 20, len = [18, 70], ramp, iceRamp, alpha, tone = 1.6 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const f = pwave(r, w, 5);
  const edgeY = (x) => depth + f(x) * 10;
  const pts = [[0, -60], [w, -60]];
  for (let x = w; x >= -0.1; x -= 8) pts.push([x, edgeY(x)]);
  add({ name: 'Ceiling', type: 'path', pts, sharp: [0, 1], ramp, tone, shade: 0.3, rim: 0.2, texture: 'speckle', seed: r.int(1, 99), alpha });
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.1, 0.9)) / n) * w;
    const L = r.range(len[0], len[1]) * (i % 3 === 0 ? 1 : 0.6);
    const hw = r.range(3, 6) * (L > 40 ? 1.4 : 1);
    for (const xx of wrapXs(x, hw + 2, w)) {
      const y = edgeY(xx) - 2;
      add({ name: 'Icicle', type: 'path', pts: [[xx - hw, y], [xx - hw * 0.55, y + L * 0.45], [xx + r.range(-1.2, 1.2), y + L], [xx + hw * 0.55, y + L * 0.45], [xx + hw, y]], sharp: [2], ramp: iceRamp, tone: 0.45, shade: 0.4, rim: 0.55, gloss: 0.4, alpha });
    }
  }
  return shapes;
}
// Ice spires (stalagmites) rising from a floor across the tile, tall and short, on a floor of ice.
export function spires(seed, { w = 640, n = 9, h = [30, 90], ramp, floorRamp, ground = 10, alpha, tone = 0.5 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.1, 0.9)) / n) * w;
    const H = r.range(h[0], h[1]);
    const W = H * r.range(0.22, 0.32);
    for (const xx of wrapXs(x, W, w)) {
      const s = add({ name: 'Ice spire', type: 'path', pts: [[xx - W / 2, 4], [xx - W * 0.42, -H * 0.3], [xx - W * 0.2, -H * 0.72], [xx, -H], [xx + W * 0.22, -H * 0.7], [xx + W * 0.44, -H * 0.32], [xx + W / 2, 4]], sharp: [0, 3, 6], ramp, tone: tone + r.range(-0.1, 0.25), shade: 0.5, rim: 0.5, gloss: 0.35, alpha });
      add({ name: 'Lit side', type: 'path', pts: [[xx - W / 2, 6], [xx - W * 0.4, -H * 0.3], [xx - W * 0.16, -H * 0.72], [xx, -H], [xx - W * 0.06, -H * 0.4], [xx - W * 0.12, 6]], color: '#ffffff', flat: true, alpha: 0.22, outline: false, clip: s.id });
    }
  }
  if (ground) {
    const f = pwave(r, w, 3);
    add({ name: 'Ice floor', type: 'path', pts: groundPts((x) => -ground * 0.5 - f(x) * ground * 0.3, w), sharp: [0], ramp: floorRamp ?? ramp, tone: 0.35, shade: 0.3, rim: 0.4, gloss: 0.2, alpha });
  }
  return shapes;
}
// Beds of crystals along a floor across the tile (clusters of three to five), their glows given back as lamps.
export function crystalBeds(seed, { w = 640, n = 6, size = 1, ramps, cols = [], layer, ground = 8, floorRamp, floorTone = 1.2, alpha }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const lamps = [];
  if (ground) {
    const f = pwave(r, w, 4);
    add({ name: 'Floor', type: 'path', pts: groundPts((x) => -ground * 0.5 - f(x) * ground * 0.3, w), sharp: [0], ramp: floorRamp, tone: floorTone, shade: 0.35, rim: 0.3, texture: 'speckle', seed: r.int(1, 99), alpha });
  }
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.15, 0.85)) / n) * w;
    const ramp = ramps[i % ramps.length];
    const m = r.int(3, 5);
    for (const xx of wrapXs(x, 30 * size, w)) {
      for (let k = 0; k < m; k++) {
        const t = m > 1 ? k / (m - 1) - 0.5 : 0;
        const a = (-90 + t * 70 + r.range(-6, 6)) * (PI / 180);
        const L = r.range(16, 30) * size * (1 - abs(t) * 0.6);
        const hw = L * 0.16;
        const ux = cos(a);
        const uy = sin(a);
        const Q = (u, v) => [xx + t * 12 * size + ux * u - uy * v, 2 + uy * u + ux * v];
        const c = add({ name: 'Crystal', type: 'path', pts: [Q(-1, -hw), Q(L * 0.72, -hw), Q(L, 0), Q(L * 0.72, hw), Q(-1, hw)], sharp: [0, 1, 2, 3, 4], ramp, tone: 0.5, shade: 0.45, rim: 0.5, gloss: 0.45, alpha });
        add({ name: 'Facet', type: 'path', pts: [Q(-1, -hw), Q(L * 0.72, -hw), Q(L, 0), Q(-1, -hw * 0.1)], color: '#ffffff', flat: true, alpha: 0.25, outline: false, clip: c.id });
      }
    }
    lamps.push({ layer, x: R1(x), y: R1(-14 * size), r: R1(30 * size), c: cols[i % max(1, cols.length)] ?? '#a8e8ff', k: 0.42 });
  }
  return { shapes, lamps };
}
// Frozen waterfalls in a cave's wall: curtains of ice pouring from ledges, rippled, a pool of ice at each foot.
export function frozenFalls(seed, { w = 640, n = 2, h = 160, ramp, rockRamp, alpha }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  for (let i = 0; i < n; i++) {
    const x = ((i + r.range(0.3, 0.7)) / n) * w;
    const W = r.range(50, 80);
    for (const xx of wrapXs(x, W, w)) {
      add({ name: 'Ledge', type: 'path', pts: lumpPts(r, xx, -h, W * 0.8, 16, 0.15, 14), ramp: rockRamp, tone: 1.2, shade: 0.5, rim: 0.3, texture: 'speckle', seed: r.int(1, 99), alpha });
      const pts = [[xx - W / 2, -h + 6]];
      for (let k = 1; k <= 6; k++) pts.push([xx - W / 2 - k * 2 + r.range(-2, 2), -h + 6 + (k * h) / 6]);
      pts.push([xx + W / 2 + 12, 6]);
      for (let k = 5; k >= 1; k--) pts.push([xx + W / 2 + k * 2 + r.range(-2, 2), -h + 6 + (k * h) / 6]);
      pts.push([xx + W / 2, -h + 6]);
      const fall = add({ name: 'Frozen fall', type: 'path', pts, ramp, tone: 0.35, shade: 0.45, rim: 0.55, gloss: 0.4, alpha });
      for (let k = 0; k < 5; k++) {
        const fx = xx - W * 0.4 + (k * W * 0.8) / 4 + r.range(-3, 3);
        add({ name: 'Ripple', type: 'line', pts: [[fx, -h + 10], [fx + r.range(-4, 4), -h * 0.6], [fx + r.range(-5, 5), -h * 0.25], [fx + r.range(-4, 6), 0]], color: '#ffffff', w: r.range(1.2, 2.4), alpha: 0.35, taper: true, clip: fall.id });
      }
      add({ name: 'Ice pool', type: 'path', pts: lumpPts(r, xx + 4, 2, W * 0.9, 10, 0.1, 16, 6), ramp, tone: 0.25, shade: 0.3, rim: 0.6, gloss: 0.5, alpha });
    }
  }
  return shapes;
}
// A cave's mouth: rock all round an arched opening in the middle of the tile (the world outside seen through it),
// icicles hanging from its lip, frost on its edge.
export function caveMouth(seed, { w = 640, x0 = 170, x1 = 470, top = -250, ramp, iceRamp, frostRamp, alpha, tone = 1.5 }) {
  const r = seeded(seed);
  const { shapes, add } = layerBench();
  const cx = (x0 + x1) / 2;
  const rx = (x1 - x0) / 2;
  const open = [];
  for (let k = 0; k <= 20; k++) {
    const a = PI + (k / 20) * PI;
    const wob = k > 0 && k < 20 ? r.range(-6, 6) : 0;
    open.push([cx + cos(a) * (rx + wob), top * 0.42 + sin(a) * (-top * 0.58 + wob)]);
  }
  const rim = [...open];
  const pts = [[0, DEEP], [0, -420], [w, -420], [w, DEEP], [x1, DEEP], [x1 + r.range(-4, 4), -20], ...open.reverse(), [x0 + r.range(-4, 4), -20], [x0, DEEP]];
  add({ name: 'Cave rock', type: 'path', pts, sharp: [0, 1, 2, 3, 4, pts.length - 1], ramp, tone, shade: 0.4, rim: 0.3, texture: 'speckle', seed: r.int(1, 99), alpha });
  for (let k = 2; k < 19; k += 2) {
    const [x, y] = rim[k];
    const L = r.range(12, 34) * (k % 4 === 0 ? 1.4 : 0.8);
    add({ name: 'Icicle', type: 'path', pts: [[x - 4, y - 3], [x + r.range(-1, 1), y + L], [x + 4, y - 3]], sharp: [1], ramp: iceRamp, tone: 0.4, shade: 0.35, rim: 0.5, gloss: 0.4, alpha });
  }
  if (frostRamp) add({ name: 'Frost on the lip', type: 'line', pts: rim.slice(1, -1), ramp: frostRamp, tone: 0.2, w: 4, alpha: 0.9 });
  return shapes;
}
