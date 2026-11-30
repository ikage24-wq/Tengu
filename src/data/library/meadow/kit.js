// The Nature greens pack's drawing kit (docs/library.md, "Themes", pack 1): the trees, bushes, flowers, grasses,
// rocks, logs, mushrooms and water plants the pack's ten themes draft their props from (each theme's own gen.js
// picks the shapes, its palette and its own special families; kitmade.js has the made things, kitbg.js the
// backgrounds, kitfx.js the effects). Every family is a pure function of its seed (the studio's seeded random,
// never Math.random) and draws in the studio's piece format, painted by the game's own painter
// (render/roompieces/made.js): soft round shapes, one light from the upper left, cool shade and warm light, rim
// and gloss where they help, textures inside, cast shadows on what's under, soft own-colour ink on the
// silhouette only. Cute, never gross: no eye-like spots, no clusters of little dots, sparkles not specks.
// It lives in the meadow's folder because the pack's sessions own only their theme folders; the other nine
// greens themes import it from here.
import { seeded, bench, leafPts, lumpPts, unionPts, DEG, r1, plantPiece } from '../../../render/roompieces/nature.js';
import { rampOf, hsl, familyNotes } from '../../../../tools/studio/core/palettes.js';

export { seeded, bench, leafPts, lumpPts, unionPts, DEG, r1 };
export const TAU = Math.PI * 2;
const { cos, sin, abs, min, max, hypot, PI, round, sqrt } = Math;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------- palettes ----------
// A theme's ramps, the Colours tool's way (tools/studio/core/palettes.js rampOf): each from a colour, lit warm and
// shaded cool, its deepest step a soft ink. `spec` is { role: '#hex' | [h, s, l] }; ramps are named <prefix>_<role>.
export function paletteOf(prefix, spec) {
  const out = {};
  for (const [role, c] of Object.entries(spec)) {
    const [h, s, l] = typeof c === 'string' ? hsl(c) : c;
    out[`${prefix}_${role}`] = rampOf(h, Math.max(0.2, Math.min(0.85, s)), l);
  }
  return out;
}
// What's wrong with a palette, in plain words (the Colours tool's own check: steps even, ink reads, ramps apart).
export const paletteNotes = (pal) => familyNotes(Object.entries(pal).map(([role, ramp]) => ({ role, ramp })));

// ---------- geometry ----------
export const oval = (cx, cy, rx, ry, n = 18, a0 = 0) => Array.from({ length: n }, (_, i) => {
  const t = a0 + (i / n) * TAU;
  return [cx + cos(t) * rx, cy + sin(t) * ry];
});
// A closed loop of points round an ellipse, for a 'line' shape (a ring, a rim, a ripple).
export const loop = (cx, cy, rx, ry, n = 20, from = 0, to = 1) => Array.from({ length: n + 1 }, (_, i) => {
  const t = (from + ((to - from) * i) / n) * TAU;
  return [cx + cos(t) * rx, cy + sin(t) * ry];
});
// A curving line from (x0, y0), `len` long, heading `ang` degrees (-90 up), turning `bend` degrees along it.
export function spine(x0, y0, len, ang, bend = 0, n = 6) {
  const out = [[x0, y0]];
  let a = ang - bend / (2 * n);
  let x = x0;
  let y = y0;
  for (let i = 1; i <= n; i++) {
    a += bend / n;
    x += (cos(a * DEG) * len) / n;
    y += (sin(a * DEG) * len) / n;
    out.push([x, y]);
  }
  return out;
}
// A closed outline round a spine, w0 wide at its start and w1 at its end (a branch, a blade, a stem, a root);
// `bulge` swells its middle. Its last point index is the tip (mark it sharp for a point).
export function ribbonOf(sp, w0, w1 = w0, bulge = 0) {
  const n = sp.length;
  const L = [];
  const R = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = sp[i];
    const [ax, ay] = sp[max(0, i - 1)];
    const [bx, by] = sp[min(n - 1, i + 1)];
    const dx = bx - ax;
    const dy = by - ay;
    const d = hypot(dx, dy) || 1;
    const t = i / (n - 1);
    const hw = (lerp(w0, w1, t) + bulge * sin(PI * t)) / 2;
    L.push([x - (dy / d) * hw, y + (dx / d) * hw]);
    R.push([x + (dy / d) * hw, y - (dx / d) * hw]);
  }
  return [...L, ...R.reverse()];
}
// A rounded box's outline (soft: false keeps its straight sides; its corners rounded by `rad`).
export function rrect(x0, y0, x1, y1, rad = 1.5) {
  const rr = min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
  const out = [];
  const corner = (cx, cy, a0) => {
    for (let k = 0; k <= 3; k++) {
      const a = (a0 + (k / 3) * 90) * DEG;
      out.push([cx + cos(a) * rr, cy + sin(a) * rr]);
    }
  };
  corner(x0 + rr, y0 + rr, 180);
  corner(x1 - rr, y0 + rr, 270);
  corner(x1 - rr, y1 - rr, 0);
  corner(x0 + rr, y1 - rr, 90);
  return out;
}
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const turn = (pts, deg, ox = 0, oy = 0) => {
  const c = cos(deg * DEG);
  const s = sin(deg * DEG);
  return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
};
export const flipX = (pts) => pts.map(([x, y]) => [-x, y]);
// The outline of a flower's petals as one shape: n petals round (cx, cy), out to `ro`, the gaps between them in to
// `ri`, `wide` how broad each petal is (0..1), seen tilted (`sq` 1 face on, less from the side).
export function rosette(cx, cy, ro, ri, n, rot = 0, sq = 1, wide = 0.6) {
  const pts = [];
  const sharp = [];
  const h = PI / n;
  for (let i = 0; i < n; i++) {
    const a = rot * DEG + (i / n) * TAU;
    const at = (ang, rad) => [cx + cos(ang) * rad, cy + sin(ang) * rad * sq];
    pts.push(at(a - h, ri));
    sharp.push(pts.length - 1);
    pts.push(at(a - h * wide, ro * 0.84));
    pts.push(at(a, ro));
    pts.push(at(a + h * wide, ro * 0.84));
  }
  return { pts, sharp };
}
// A tuft of grass blades as one shape: from x - w/2 to x + w/2 at y0, n pointed blades fanning out up to h.
export function tuftPts(r, x, w, h, n, lean = 0, y0 = 0) {
  const pts = [[x - w / 2, y0]];
  const sharp = [0];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const bx = x - w / 2 + t * w;
    const hh = h * (0.5 + 0.5 * sin(PI * t)) * r.range(0.82, 1.12);
    const tip = [bx + (t - 0.5) * w * 0.9 + lean * hh * 0.35 + r.range(-1.2, 1.2), y0 - hh];
    if (i > 0) pts.push([bx - (w / n) * 0.5, y0 - hh * r.range(0.16, 0.3)]);
    pts.push(tip);
    sharp.push(pts.length - 1);
  }
  pts.push([x + w / 2, y0]);
  sharp.push(pts.length - 1);
  return { pts, sharp };
}
// Every point a shape covers (an ellipse by its corners), for a piece's size.
function cornersOf(s) {
  if (s.type === 'ellipse') {
    const { cx, cy, rx, ry } = s.e;
    const m = max(rx, ry);
    return [[cx - m, cy - m], [cx + m, cy + m]];
  }
  const pts = s.pts ?? [];
  return s.mirror ? [...pts, ...flipX(pts)] : pts;
}

// ---------- a piece ----------
// A piece being drawn: { data, add, r } (add numbers its shapes s1, s2...).
export function start(seed, name, { cat = 'Nature', rests = 'floor', layer = 'mid', main, accent, light = -116 } = {}) {
  const { data, add } = bench({ name, cat, rests, layer, main, accent, light });
  return { data, add, r: seeded(seed) };
}
// Its library fields: what it is, its size [w, h] in game px, how detailed (its shape count), how it moves.
export function finish(data, extra = {}) {
  const pts = data.shapes.flatMap(cornersOf);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  data.size = [round(max(...xs) - min(...xs)), round(max(...ys) - min(...ys))];
  data.detail = data.shapes.length;
  for (const [k, v] of Object.entries(extra)) if (v !== undefined) data[k] = v;
  return data;
}
// A seed for a shape's texture (its own grain, its own leaves).
const sd = (r) => r.int(1, 99);

// ---------- shared bits ----------
// Snow lying along an edge (its points left to right): a soft cap, thicker in the middle, a drip or two hanging.
export function snowOn(add, r, edge, { th = 2.6, ramp = 'sky', drips = 1, clip, name = 'Snow' } = {}) {
  const n = edge.length;
  const top = edge.map(([x, y], i) => {
    const t = i / (n - 1);
    return [x, y - th * (0.35 + 0.65 * sin(PI * t)) * r.range(0.85, 1.15)];
  });
  const under = [];
  const dripAt = new Set(Array.from({ length: drips }, () => r.int(1, max(1, n - 2))));
  for (let i = n - 1; i >= 0; i--) {
    const [x, y] = edge[i];
    under.push([x, y + 0.7]);
    if (dripAt.has(i) && i > 0 && i < n - 1) under.push([x - 0.6, y + r.range(1.6, 2.8)]);
  }
  return add({ name, type: 'path', pts: [...top, ...under], sharp: [0, n - 1], ramp, tone: 0.12, shade: 0.4, rim: 0.6, clip });
}
// A little grass tuft at a foot (where a trunk, a post or a stone meets the ground).
export function footTuft(add, r, x, w, h, ramp, { lean = 0, tone = 0.9, name = 'Grass' } = {}) {
  const t = tuftPts(r, x, w, h, max(3, round(w / 3.2)), lean);
  return add({ name, type: 'path', pts: t.pts, sharp: t.sharp, ramp, tone, shade: 0.55, rim: 0.4, cast: 0.25 });
}
// A leaf: a pointed oval with its midrib.
export function leaf(add, x, y, len, w, ang, ramp, { tone = 0.9, curl = 0, rib = true, cast = 0.3, rim = 0.4, gloss = 0.1, name = 'Leaf' } = {}) {
  const s = add({ name, type: 'path', pts: leafPts(x, y, len, w, ang, curl), sharp: [0, 4], ramp, tone, shade: 0.55, rim, gloss, cast });
  if (rib && len > 6) add({ name: 'Midrib', type: 'line', pts: [[x, y], [x + cos(ang * DEG) * len * 0.5, y + sin(ang * DEG) * len * 0.5], [x + cos(ang * DEG) * len * 0.82, y + sin(ang * DEG) * len * 0.82]], ramp, tone: 2.6, w: 0.6, taper: true, clip: s.id });
  return s;
}
// A flower head: its petals (one shape), a soft shade toward its heart, its middle. Kinds: daisy, cosmos, poppy,
// star (five-petalled), sun (many petals round a big disc), wild (a simple five-petal rose).
export function bloom(add, r, x, y, rad, kind, ramp, { centre = 'butter', sq = 0.82, rot, tone = 0.6, cast = 0.35, plain = false } = {}) {
  const K = {
    daisy: { n: r.int(10, 12), ri: 0.3, wide: 0.42, c: 0.32 },
    cosmos: { n: 8, ri: 0.28, wide: 0.78, c: 0.24 },
    poppy: { n: r.int(4, 5), ri: 0.2, wide: 1, c: 0.26 },
    star: { n: 5, ri: 0.36, wide: 0.66, c: 0.3 },
    sun: { n: r.int(14, 16), ri: 0.56, wide: 0.5, c: 0.56 },
    wild: { n: 5, ri: 0.42, wide: 0.95, c: 0.34 },
  }[kind] ?? { n: 6, ri: 0.3, wide: 0.7, c: 0.3 };
  const ro = rad;
  const ros = rosette(x, y, ro, ro * K.ri, K.n, rot ?? r.range(0, 360), sq, K.wide);
  const head = add({ name: 'Petals', type: 'path', pts: ros.pts, sharp: ros.sharp, ramp, tone, shade: 0.5, rim: 0.45, gloss: 0.12, cast });
  if (!plain) add({ name: 'Petal shade', type: 'ellipse', e: { cx: x + 0.4, cy: y + 0.3, rx: ro * (K.c + 0.22), ry: ro * (K.c + 0.22) * sq }, ramp, tone: 2.2, shade: 0, alpha: 0.4, outline: false, blur: 0.5, clip: head.id });
  const mid = add({ name: 'Middle', type: 'ellipse', e: { cx: x, cy: y, rx: ro * K.c, ry: ro * K.c * sq }, ramp: centre, tone: kind === 'poppy' ? 2.6 : 1, shade: 0.5, gloss: 0.35, rim: 0.3, cast: 0.3, texture: kind === 'sun' ? 'scales' : plain ? undefined : 'speckle', seed: sd(r) });
  return { head, mid };
}

// ---------- trees ----------
// A leafy crown: a mass of round clumps (its silhouette, deeper underneath), then distinct round leaf puffs in
// rows, the bottom row first and deepest, each row above lighter and casting its soft shadow on the row below (the
// light from above), the upper-left ones lightest; a few leaves breaking its outline. Returns the mass, its
// circles and its outline.
export function crown(add, r, { cx, cy, rx, ry, ramp, ramp2, tone = 1, puffs = 1, tips = 3, tipRamp, under = true, alt = null }) {
  const circles = [];
  const n = r.int(8, 10);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r.range(-0.25, 0.25);
    const d = r.range(0.5, 0.66);
    circles.push({ x: cx + cos(a) * rx * d, y: cy + sin(a) * ry * d * (sin(a) > 0 ? 0.82 : 1), r: min(rx, ry) * r.range(0.46, 0.56) });
  }
  circles.push({ x: cx, y: cy, r: min(rx, ry) * 0.78 });
  const outline = unionPts(circles, 44);
  const mass = add({ name: 'Crown', type: 'path', pts: outline, ramp, tone: tone + 0.75, shade: 0.75, rim: 0.25, texture: 'leaves', seed: r.int(1, 99) });
  if (under) add({ name: 'Crown underside', type: 'ellipse', e: { cx: cx + rx * 0.1, cy: cy + ry * 0.78, rx: rx * 1.05, ry: ry * 0.5 }, ramp, tone: 3.2, shade: 0, alpha: 0.4, outline: false, blur: 1.6, clip: mass.id });
  // (the half-width of the crown at a height, from its outline)
  const halfAt = (y) => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < outline.length; i++) {
      const [x1, y1] = outline[i];
      const [x2, y2] = outline[(i + 1) % outline.length];
      if ((y1 - y) * (y2 - y) <= 0 && y1 !== y2) {
        const x = x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
        lo = min(lo, x);
        hi = max(hi, x);
      }
    }
    return lo < hi ? [lo, hi] : [cx - rx * 0.5, cx + rx * 0.5];
  };
  if (puffs) {
    const rows = ry > rx * 1.3
      ? [[0.5, 2, 0.4, 0.4], [0.12, 2, 0.42, 0.15], [-0.26, 2, 0.4, -0.05], [-0.6, 1, 0.38, -0.25]]
      : [[0.36, 3, 0.36, 0.38], [-0.02, 3, 0.37, 0.12], [-0.4, 2, 0.35, -0.12]];
    for (const [k, [fy, cnt, size, dt]] of rows.entries()) {
      const y = cy + ry * fy;
      const [lo, hi] = halfAt(y);
      const span = (hi - lo) * 0.78;
      for (let i = 0; i < cnt; i++) {
        const t = cnt === 1 ? 0.42 : i / (cnt - 1);
        const x = (lo + hi) / 2 - span / 2 + t * span + r.range(-1.5, 1.5) - (cnt === 1 ? 0 : 0);
        const R0 = min(rx, ry) * size * r.range(0.9, 1.08);
        const litSide = (cx - x) / rx;
        const rp = alt ? alt[(i + k) % alt.length] : ramp2 && (i + k) % 2 ? ramp2 : ramp;
        add({ name: 'Leaf puff', type: 'path', pts: lumpPts(r, x, y + r.range(-1, 1), R0, R0 * 0.84, 0.07, 14), ramp: rp, tone: Math.max(0.95, tone + 0.12 + dt - litSide * 0.15), shade: 0.6, rim: 0.4, gloss: 0.05, texture: 'leaves', seed: r.int(1, 99), cast: 0.5 });
      }
    }
  }
  // (leaves breaking the outline, where the outline really is)
  for (let k = 0; k < tips; k++) {
    const a = (-160 + (k / max(1, tips - 1)) * 140 + r.range(-10, 10)) * DEG;
    let best = outline[0];
    let bd = -Infinity;
    for (const p of outline) {
      const d = (p[0] - cx) * cos(a) + (p[1] - cy) * sin(a);
      if (d > bd) {
        bd = d;
        best = p;
      }
    }
    const ang = a / DEG + r.range(-20, 20);
    add({ name: 'Leaf tip', type: 'path', pts: leafPts(best[0] - cos(a) * 2.5, best[1] - sin(a) * 2.5, r.range(6.5, 8.5), r.range(2.6, 3.2), ang, r.range(-0.6, 0.6)), sharp: [0, 4], ramp: tipRamp ?? ramp, tone: tone + 0.3, shade: 0.5, rim: 0.4, cast: 0.2 });
  }
  return { mass, circles, outline };
}
// A trunk from the ground up to `top` (negative y), `w` wide at the foot, leaning; its root flare, bark lines
// and two forks reaching into the crown. Returns { trunk, tip } (tip: where the crown sits).
export function trunk(add, r, { x = 0, top, w, lean = 0, ramp, tone = 1.1, forks = 2, bark = 2, roots = true, texture = 'grain' }) {
  const L = [[x - w * 1.45, 0], [x - w * 0.62, -w * 0.7], [x - w * 0.5 + lean * 0.35, top * 0.45], [x - w * 0.4 + lean, top]];
  const R = [[x + w * 0.4 + lean, top], [x + w * 0.5 + lean * 0.35, top * 0.45], [x + w * 0.62, -w * 0.6], [x + w * 1.5, 0]];
  const t = add({ name: 'Trunk', type: 'path', pts: [...L, ...R], sharp: [0, 7], ramp, tone, shade: 0.7, rim: 0.4, texture, seed: r.int(1, 99) });
  for (let k = 0; k < bark; k++) {
    const bx = x + lerp(-w * 0.3, w * 0.25, (k + 0.5) / bark) + lean * 0.2;
    const y0 = top * r.range(0.15, 0.3);
    add({ name: 'Bark line', type: 'line', pts: [[bx, y0], [bx + lean * 0.15 + r.range(-0.6, 0.6), y0 + top * 0.22], [bx + lean * 0.25, y0 + top * 0.42]], ramp, tone: 3, w: 0.9, taper: true, clip: t.id });
  }
  if (roots) {
    for (const s of [-1, 1]) add({ name: 'Root', type: 'path', pts: ribbonOf(spine(x + s * w * 0.55, -w * 0.5, w * r.range(1.3, 1.8), s > 0 ? 18 : 162, s > 0 ? 30 : -30, 4), w * 0.62, 0.7), sharp: [4], ramp, tone: tone + 0.15, shade: 0.6, rim: 0.3 });
  }
  const tip = [x + lean, top];
  for (let k = 0; k < forks; k++) {
    const s = k % 2 ? 1 : -1;
    const sp = spine(x + lean * 0.9 + s * w * 0.15, top * 0.9, abs(top) * r.range(0.3, 0.42), -90 + s * r.range(28, 42), -s * 12, 4);
    add({ name: 'Branch', type: 'path', pts: ribbonOf(sp, w * 0.5, w * 0.22), ramp, tone: tone + 0.1, shade: 0.6, rim: 0.3, texture, seed: r.int(1, 99) });
  }
  return { trunk: t, tip };
}
// Bare winter branches: main limbs out of the trunk's top, each with a twig or two, snow along their tops.
// Bare winter branches: chunky limbs fanning out of the trunk's top into a rounded shape (the summer crown's
// outline, bare), each forking into two twigs; snow lying along the limbs that lean out (never on upright ones)
// and in their forks.
export function bareLimbs(add, r, { x, y, w, span, h, ramp, tone = 1.15, snow = 'sky', n = 3, droop = 0, twigRamp }) {
  const limbs = [];
  for (let k = 0; k < n; k++) {
    const t = n === 1 ? 0.5 : k / (n - 1);
    const ang = lerp(-138, -42, t) + r.range(-7, 7);
    const len = h * r.range(0.5, 0.6) * (1 - abs(t - 0.5) * 0.2);
    const bend = (ang < -90 ? 1 : -1) * r.range(14, 22) + (ang < -90 ? -droop : droop);
    const sp = spine(x + (t - 0.5) * w * 0.5, y + 3, len, ang, bend, 6);
    add({ name: 'Limb', type: 'path', pts: ribbonOf(sp, w * 0.56, w * 0.24), ramp, tone, shade: 0.6, rim: 0.45, texture: 'grain', seed: r.int(1, 99) });
    limbs.push({ sp, ang, len });
  }
  for (const { sp, ang, len } of limbs) {
    const end = sp[6];
    const dir = Math.atan2(end[1] - sp[5][1], end[0] - sp[5][0]) / DEG;
    for (const s of [-1, 1]) {
      const tw = spine(end[0], end[1], len * r.range(0.45, 0.6), dir + s * r.range(22, 32), -s * 10, 4);
      add({ name: 'Twig', type: 'path', pts: ribbonOf(tw, w * 0.26, 1.1), ramp: twigRamp ?? ramp, tone: twigRamp ? 1.2 : tone + 0.1, shade: 0.5, rim: 0.4 });
    }
    // (a short side twig on the outer side, low on the limb)
    const at = sp[2];
    const out = ang < -90 ? -1 : 1;
    const st = spine(at[0], at[1], len * 0.35, (ang < -90 ? -150 : -30) + r.range(-10, 10), out * 15, 3);
    add({ name: 'Side twig', type: 'path', pts: ribbonOf(st, w * 0.22, 1), ramp: twigRamp ?? ramp, tone: twigRamp ? 1.25 : tone + 0.15, shade: 0.5, rim: 0.4 });
  }
  if (snow) {
    for (const { sp, ang } of limbs) {
      if (abs(ang + 90) < 22) continue;
      snowOn(add, r, sp.slice(1, 6).map(([px, py]) => [px, py - w * 0.24]), { th: 2.6, ramp: snow, drips: 1, name: 'Snow on a limb' });
    }
    snowOn(add, r, [[x - w * 0.6, y + 1], [x, y - 0.6], [x + w * 0.6, y + 1]], { th: 2.4, ramp: snow, drips: 0, name: 'Snow in the fork' });
  }
  return limbs;
}
// A winter sprig: two holly leaves and three round berries (a touch of colour on snow).
export function hollySprig(add, r, x, y, { leaf: lr = 'leaf', berry = 'coral' } = {}) {
  add({ name: 'Holly leaf', type: 'path', pts: leafPts(x, y, 7, 2.6, -150 + r.range(-10, 10), 0.5), sharp: [0, 4], ramp: lr, tone: 1.3, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  add({ name: 'Holly leaf', type: 'path', pts: leafPts(x, y, 7, 2.6, -30 + r.range(-10, 10), -0.5), sharp: [0, 4], ramp: lr, tone: 1.1, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  for (const [dx, dy] of [[-1.4, -1], [1.3, -1.2], [0, -2.9]]) add({ name: 'Winter berry', type: 'ellipse', e: { cx: x + dx, cy: y + dy, rx: 1.6, ry: 1.55 }, ramp: berry, tone: 0.7, shade: 0.5, rim: 0.3, gloss: 0.7, cast: 0.35 });
}
// Leaves lying on the ground round a foot (autumn), flat ovals in two colours.
export function litter(add, r, x, w, ramps, n = 5) {
  for (let k = 0; k < n; k++) {
    const lx = x + r.range(-w / 2, w / 2);
    const a = r.pick([-10, 0, 10, 170, 180, 190]) + r.range(-15, 15);
    add({ name: 'Fallen leaf', type: 'path', pts: leafPts(lx, r.range(-1.2, 0.6), r.range(5, 7), r.range(1.6, 2.2), a, 0.4).map(([px, py]) => [px, py * 0.55 + r.range(-0.3, 0.3)]), sharp: [0, 4], ramp: ramps[k % ramps.length], tone: r.range(0.5, 1.2), shade: 0.4, rim: 0.4, cast: 0.25 });
  }
}
// A snow mound round a foot (winter).
export function snowMound(add, r, x, w, ramp = 'sky', h = 3.2) {
  const pts = [[x - w / 2, 0.8]];
  for (let k = 1; k < 6; k++) pts.push([x - w / 2 + (k / 6) * w, -h * sin((k / 6) * PI) * r.range(0.8, 1.15)]);
  pts.push([x + w / 2, 0.8]);
  return add({ name: 'Snow drift', type: 'path', pts, sharp: [0, 6], ramp, tone: 0.15, shade: 0.45, rim: 0.6, cast: 0.3 });
}
// Round fruit hung in a crown (apples, plums, berries big enough to read), each with its shine.
export function fruit(add, r, spots, ramp, { rad = 2.8, leafRamp } = {}) {
  for (const [x, y] of spots) {
    const f = rad * r.range(0.9, 1.12);
    add({ name: 'Fruit', type: 'ellipse', e: { cx: x, cy: y, rx: f, ry: f * 0.95 }, ramp, tone: 0.8, shade: 0.6, rim: 0.35, gloss: 0.7, cast: 0.4 });
    if (leafRamp && r() < 0.5) add({ name: 'Fruit leaf', type: 'path', pts: leafPts(x + 0.5, y - f * 0.9, f * 1.3, f * 0.45, -40 + r.range(-15, 15), 0.4), sharp: [0, 4], ramp: leafRamp, tone: 0.8, shade: 0.4, rim: 0.3 });
  }
}
// Blossoms on a crown (spring): open five-petal flowers spread over its face, each big enough to read as a flower,
// never a cluster of dots.
export function blossoms(add, r, { cx, cy, rx, ry, ramp, n = 5, centre = 'butter', size = 1 }) {
  const spots = [];
  for (let t = 0; t < 60 && spots.length < n; t++) {
    const a = r.range(-175, 25) * DEG;
    const d = r.range(0.3, 0.78);
    const x = cx + cos(a) * rx * d;
    const y = cy + sin(a) * ry * d + ry * 0.08;
    if (spots.every(([px, py]) => Math.hypot(px - x, py - y) > 10 * size)) spots.push([x, y]);
  }
  for (const [x, y] of spots) bloom(add, r, x, y, r.range(4.6, 5.4) * size, 'wild', ramp, { centre, tone: 0.5, sq: r.range(0.8, 0.95), plain: true, cast: 0.45 });
}

// A leafy tree in a season. Shapes: round (an oak), tall (a poplar), wide (spreading), apple (fruit in summer),
// birch (a pale trunk, airy clumps), blossom (pink in spring). `pal`: { leaf, fresh, deep, autumn, autumn2, wood,
// bloom, fruit, snow, grass, birch, mark }.
export function tree(seed, { shape = 'round', season = 'all', pal, h, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Tree', { cat: 'Trees', main: pal.leaf, accent: pal.wood });
  const H = h ?? r.range(88, 106);
  const dims = {
    round: [0.37, 0.31, 0.085],
    tall: [0.21, 0.42, 0.07],
    wide: [0.5, 0.27, 0.09],
    apple: [0.38, 0.29, 0.08],
    birch: [0.27, 0.34, 0.06],
    blossom: [0.42, 0.28, 0.085],
  }[shape] ?? [0.37, 0.31, 0.085];
  const rx = H * dims[0];
  const ry = H * dims[1];
  const tw = H * dims[2];
  const cy = -H + ry + 1;
  const lean = r.range(-3, 3);
  const top = cy + ry * (shape === 'tall' ? 0.2 : 0.35);
  const woodRamp = shape === 'birch' ? pal.birch ?? 'cream' : pal.wood;
  const winter = season === 'winter';
  const leafR = season === 'autumn' ? pal.autumn : season === 'spring' ? pal.fresh ?? pal.leaf : season === 'summer' ? pal.deep ?? pal.leaf : pal.leaf;
  const leafR2 = season === 'autumn' ? pal.autumn2 ?? pal.autumn : null;
  data.main = winter ? woodRamp : leafR;
  data.accent = woodRamp;
  const { trunk: tk } = trunk(add, r, { x: 0, top: winter ? top * 0.82 : top, w: tw, lean, ramp: woodRamp, tone: shape === 'birch' ? 0.5 : 1.1, forks: winter ? 0 : 2, bark: shape === 'birch' ? 0 : 2, texture: shape === 'birch' ? undefined : 'grain' });
  if (shape === 'birch') {
    for (let k = 0; k < 6; k++) {
      const y = top * (0.1 + k * 0.15) + r.range(-2, 2);
      const x0 = k % 2 ? -tw * 0.55 : r.range(-tw * 0.1, tw * 0.15);
      add({ name: 'Birch mark', type: 'line', pts: [[x0 + lean * (y / top), y], [x0 + tw * r.range(0.45, 0.7) + lean * (y / top), y + r.range(-0.6, 0.6)]], ramp: pal.mark ?? 'slate', tone: 3, w: r.range(1.4, 1.9), taper: true, clip: tk.id });
    }
  }
  if (winter) {
    bareLimbs(add, r, { x: lean * 0.8, y: top * 0.82, w: shape === 'birch' ? tw * 1.35 : tw, twigRamp: shape === 'birch' ? pal.twig ?? pal.wood : undefined, span: rx * 2, h: abs(cy - top * 0.82) + ry * 0.75, ramp: woodRamp, tone: shape === 'birch' ? 0.5 : 1.15, snow: pal.snow ?? 'sky', n: shape === 'tall' || shape === 'birch' ? 3 : 4 });
    snowMound(add, r, 0, tw * 6, pal.snow ?? 'sky');
    hollySprig(add, r, tw * 2.2, -1.5, { leaf: pal.holly ?? pal.deep ?? pal.leaf, berry: pal.berry ?? 'coral' });
    return finish(data, { season });
  }
  if (shape === 'birch') {
    // (airy: three separate clumps on little branches)
    const spots = [[lean - rx * 0.42, cy + ry * 0.3, 0.6], [lean + rx * 0.48, cy + ry * 0.12, 0.58], [lean - rx * 0.02, cy - ry * 0.32, 0.72]];
    for (const [x, y, k] of spots) {
      const sp = spine(lean * 0.9, top * 0.95, hypot(x - lean, y - top) * 0.8, (Math.atan2(y - top, x - lean) / DEG), 0, 3);
      add({ name: 'Branch', type: 'path', pts: ribbonOf(sp, tw * 0.4, 1), ramp: woodRamp, tone: 0.6, shade: 0.5, rim: 0.3 });
    }
    for (const [x, y, k] of spots) crown(add, r, { cx: x, cy: y, rx: rx * k, ry: ry * k * 0.72, ramp: leafR, ramp2: leafR2, tone: 1, puffs: 0, tips: 2, under: true });
    for (const [x, y, k] of spots) {
      const R0 = rx * k * 0.42;
      add({ name: 'Leaf puff', type: 'path', pts: lumpPts(r, x - R0 * 0.35, y - R0 * 0.3, R0, R0 * 0.82, 0.07, 12), ramp: leafR2 ?? leafR, tone: 1.2, shade: 0.55, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.5 });
    }
  } else {
    const blossomTree = shape === 'blossom';
    const crownR = blossomTree && season === 'spring' ? pal.bloom : leafR;
    crown(add, r, { cx: lean, cy, rx, ry, ramp: crownR, ramp2: blossomTree && season === 'spring' ? pal.bloom2 ?? null : leafR2, tone: blossomTree && season === 'spring' ? 0.75 : 1, tips: blossomTree && season === 'spring' ? 0 : 3 });
    if (season === 'spring' && !blossomTree) blossoms(add, r, { cx: lean, cy, rx, ry, ramp: pal.bloom ?? 'rose', n: 4 });
    if (blossomTree && season === 'spring') blossoms(add, r, { cx: lean, cy, rx, ry, ramp: pal.bloomLight ?? 'cream', n: 4, centre: pal.bloomMid ?? 'butter' });
    if (blossomTree && season === 'all') blossoms(add, r, { cx: lean, cy, rx, ry, ramp: pal.bloom, n: 3 });
    if (shape === 'apple' && (season === 'summer' || season === 'all' || season === 'autumn')) {
      const spots = [];
      for (let k = 0; k < 4; k++) {
        const a = (10 + k * 48 + r.range(-10, 10)) * DEG;
        spots.push([lean + cos(a) * rx * r.range(0.42, 0.62), cy + sin(a) * ry * r.range(0.25, 0.5)]);
      }
      fruit(add, r, spots, pal.fruit ?? 'coral', { rad: 3.7, leafRamp: leafR });
    }
  }
  if (season === 'autumn') litter(add, r, lean * 0.3, tw * 8, [pal.autumn, pal.autumn2 ?? pal.autumn]);
  footTuft(add, r, r.range(-2, 2), tw * 2.6, tw * 1.4, pal.grass ?? leafR, { tone: 0.8 });
  return finish(data, { season });
}

// A pine (an evergreen): tiers of drooping boughs, each lit on its upper face and casting on the tier below;
// snow on every tier in winter.
export function pine(seed, { season = 'all', pal, h, name, tiers } = {}) {
  const { data, add, r } = start(seed, name ?? 'Pine', { cat: 'Trees', main: pal.pine ?? pal.deep ?? pal.leaf, accent: pal.wood });
  const H = h ?? r.range(92, 112);
  const n = tiers ?? r.int(4, 5);
  const baseW = H * r.range(0.3, 0.36);
  const tw = H * 0.06;
  const ramp = pal.pine ?? pal.deep ?? pal.leaf;
  add({ name: 'Trunk', type: 'path', pts: [[-tw * 1.3, 0], [-tw * 0.55, -tw * 0.6], [-tw * 0.45, -H * 0.3], [tw * 0.45, -H * 0.3], [tw * 0.55, -tw * 0.6], [tw * 1.3, 0]], sharp: [0, 5], ramp: pal.wood, tone: 1.1, shade: 0.7, rim: 0.35, texture: 'grain', seed: sd(r) });
  const tierPts = [];
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    const yb = -H * lerp(0.2, 0.78, t);
    const w = baseW * lerp(1, 0.38, t);
    const ht = H * lerp(0.3, 0.26, t);
    const scal = r.int(3, 4);
    const bottom = [];
    for (let i = 0; i <= scal; i++) {
      const u = i / scal;
      bottom.push([lerp(w, -w, u), yb + (i % 1 === 0 ? 0 : 0) + sin(PI * u) * 2]);
      if (i < scal) bottom.push([lerp(w, -w, u + 0.5 / scal), yb - r.range(2.2, 3.6)]);
    }
    const pts = [[0, yb - ht], ...bottom.reverse().map(([x, y]) => [-x, y])];
    const sharp = [0];
    for (let i = 1; i < pts.length; i += 2) sharp.push(i);
    tierPts.push({ pts, yb, w, ht });
    add({ name: 'Boughs', type: 'path', pts, sharp: [0, 1, pts.length - 1], ramp, tone: lerp(1.25, 0.75, t), shade: 0.7, rim: 0.5, gloss: 0.06, texture: 'leaves', seed: sd(r), cast: k ? 0.5 : 0 });
    add({ name: 'Bough shade', type: 'path', pts: [[-w, yb], [w, yb], [w * 0.5, yb - ht * 0.35], [-w * 0.6, yb - ht * 0.2]], ramp, tone: 2.8, shade: 0, alpha: 0.35, outline: false, blur: 1.2, clip: `s${data.shapes.length}` });
    if (season === 'winter') {
      const edge = [[-w * 0.92, yb - 1.4], [-w * 0.5, yb - ht * 0.42], [0, yb - ht + 1.2], [w * 0.5, yb - ht * 0.42], [w * 0.92, yb - 1.4]];
      snowOn(add, r, edge, { th: 2.4 + (1 - t) * 1.2, ramp: pal.snow ?? 'sky', drips: 2, name: 'Snow on the boughs' });
    }
  }
  if (season === 'winter') snowMound(add, r, 0, baseW * 1.4, pal.snow ?? 'sky');
  else footTuft(add, r, 0, tw * 3, tw * 1.6, pal.grass ?? pal.leaf, { tone: 0.8 });
  return finish(data, { season });
}

// A weeping tree (a willow): a dome, then long leafy curtains hanging almost to the ground.
export function weeping(seed, { season = 'all', pal, h, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Weeping willow', { cat: 'Trees', main: pal.willow ?? pal.leaf, accent: pal.wood });
  const H = h ?? r.range(92, 108);
  const rx = H * 0.42;
  const ry = H * 0.24;
  const cy = -H + ry;
  const tw = H * 0.08;
  const leafR = season === 'autumn' ? pal.autumn : season === 'spring' ? pal.fresh ?? pal.willow ?? pal.leaf : pal.willow ?? pal.leaf;
  trunk(add, r, { x: 0, top: cy + ry * 0.5, w: tw, lean: r.range(-2, 2), ramp: pal.wood, forks: 2 });
  const winter = season === 'winter';
  // (the curtains behind first, the dome, then the ones in front)
  const strands = [];
  const n = r.int(7, 9);
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    const x0 = lerp(-rx * 0.95, rx * 0.95, t) + r.range(-2, 2);
    const y0 = cy + ry * (0.55 - 0.3 * sin(PI * t));
    const len = (-(y0) - r.range(6, 16)) * (0.8 + 0.2 * sin(PI * t));
    strands.push({ x0, y0, len, back: k % 2 === 1 });
  }
  const strand = (s, front) => {
    const sp = winter ? spine(s.x0, s.y0, s.len * 0.55, 90 + (s.x0 < 0 ? 4 : -4), (s.x0 < 0 ? 1 : -1) * 6, 8) : spine(s.x0, s.y0, s.len, 90 + (s.x0 < 0 ? 6 : -6), (s.x0 < 0 ? 1 : -1) * r.range(10, 22), 8);
    if (winter) return add({ name: 'Bare strand', type: 'path', pts: ribbonOf(sp.map(([x, y], i) => [x + sin(i * 1.3) * 1.2, y]), 2, 0.8), ramp: pal.twig ?? pal.wood, tone: 0.8, shade: 0.4, rim: 0.4 });
    // (a hanging string of soft leaf clumps, fullest near the top, swaying a little side to side)
    const clumps = sp.map(([x, y], i) => ({ x: x + (i % 2 ? 1.6 : -1.6), y, r: lerp(4.4, 2, i / 8) * (front ? 1 : 0.9) }));
    return add({ name: front ? 'Hanging leaves' : 'Hanging leaves behind', type: 'path', pts: unionPts(clumps, 40), ramp: leafR, tone: front ? 0.8 : 1.4, shade: 0.6, rim: front ? 0.45 : 0.2, texture: 'leaves', seed: sd(r), cast: front ? 0.35 : 0 });
  };
  for (const s of strands.filter((q) => q.back && (!winter || r() < 0.5))) strand(s, false);
  if (!winter) crown(add, r, { cx: 0, cy, rx, ry, ramp: leafR, tone: 0.9, clumps: 3, tips: 0 });
  else {
    bareLimbs(add, r, { x: 0, y: cy + ry * 0.5, w: tw, span: rx * 2, h: ry * 1.8, ramp: pal.wood, snow: pal.snow ?? 'sky', n: 4, droop: 20 });
  }
  for (const s of strands.filter((q) => !q.back)) strand(s, true);
  if (winter) snowMound(add, r, 0, tw * 6, pal.snow ?? 'sky');
  else if (season === 'autumn') litter(add, r, 0, tw * 8, [pal.autumn, pal.autumn2 ?? pal.autumn]);
  return finish(data, { season });
}

// ---------- bushes ----------
// A round bush: its mound, lit clumps, leaves at its edge; flowers (spring), berries (summer), its autumn colour,
// a cap of snow in winter. `kind`: flowering, berry, hedge (a clipped box).
export function bush(seed, { season = 'all', pal, kind = 'flowering', w, name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bush', { cat: 'Bushes', main: pal.leaf, accent: pal.bloom });
  const W = w ?? r.range(40, 54);
  const H = W * r.range(0.62, 0.74);
  const leafR = season === 'autumn' ? pal.autumn : season === 'winter' ? pal.winterLeaf ?? pal.deep ?? pal.leaf : season === 'spring' ? pal.fresh ?? pal.leaf : season === 'summer' ? pal.deep ?? pal.leaf : pal.leaf;
  data.main = leafR;
  let circles;
  if (kind === 'hedge') {
    circles = null;
    const body = add({ name: 'Hedge', type: 'path', pts: rrect(-W / 2, -H, W / 2, 0, 6), soft: false, ramp: leafR, tone: 1, shade: 0.7, rim: 0.45, texture: 'leaves', seed: sd(r) });
    add({ name: 'Hedge top', type: 'path', pts: rrect(-W / 2 + 1, -H, W / 2 - 1, -H * 0.62, 5), soft: false, ramp: leafR, tone: 0.55, shade: 0.3, rim: 0.4, alpha: 0.8, outline: false, clip: body.id, texture: 'leaves', seed: sd(r) });
    add({ name: 'Hedge foot', type: 'path', pts: rrect(-W / 2, -H * 0.22, W / 2, 0, 3), soft: false, ramp: leafR, tone: 2.6, shade: 0, alpha: 0.4, outline: false, blur: 1.2, clip: body.id });
    for (const x of [-W * 0.3, W * 0.12]) add({ name: 'Clipped tuft', type: 'path', pts: lumpPts(r, x, -H - 1.4, 5, 2.6, 0.1, 10), ramp: leafR, tone: 0.7, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.35 });
  } else {
    circles = [];
    const n = r.int(6, 8);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      circles.push({ x: lerp(-W * 0.36, W * 0.36, t), y: -H * (0.32 + 0.22 * sin(PI * t)) + r.range(-2, 2), r: H * (0.32 + 0.16 * sin(PI * t)) * r.range(0.9, 1.08) });
    }
    circles.push({ x: 0, y: -H * 0.5, r: H * 0.5 });
    add({ name: 'Bush', type: 'path', pts: unionPts(circles, 44, 0), ramp: leafR, tone: 1.35, shade: 0.75, rim: 0.3, texture: 'leaves', seed: sd(r) });
    add({ name: 'Underside', type: 'path', pts: [[-W / 2, 0], [W / 2, 0], [W / 2, -H * 0.3], [-W / 2, -H * 0.24]], ramp: leafR, tone: 3, shade: 0, alpha: 0.4, outline: false, blur: 1.4, clip: 's1' });
    for (let k = 0; k < 3; k++) {
      const x = lerp(-W * 0.3, W * 0.22, k / 2) + r.range(-2, 2);
      const y = -H * r.range(0.55, 0.72) + (k === 1 ? -H * 0.08 : 0);
      const R0 = H * r.range(0.24, 0.3);
      add({ name: 'Leaf clump', type: 'path', pts: unionPts([{ x, y, r: R0 }, { x: x - R0 * 0.7, y: y + R0 * 0.3, r: R0 * 0.7 }, { x: x + R0 * 0.7, y: y + R0 * 0.25, r: R0 * 0.7 }], 26), ramp: leafR, tone: 0.75 - k * 0.1, shade: 0.55, rim: 0.55, gloss: 0.08, texture: 'leaves', seed: sd(r), cast: 0.45 });
    }
    for (let k = 0; k < 3; k++) {
      const a = -160 + k * 70 + r.range(-12, 12);
      add({ name: 'Leaf tip', type: 'path', pts: leafPts(cos(a * DEG) * W * 0.42, -H * 0.5 + sin(a * DEG) * H * 0.48, 6.5, 2.6, a, 0.4), sharp: [0, 4], ramp: leafR, tone: 1, shade: 0.5, rim: 0.4, cast: 0.2 });
    }
  }
  if (season === 'winter') {
    const edge = [];
    for (let i = 0; i <= 8; i++) {
      const x = lerp(-W * 0.44, W * 0.44, i / 8);
      let y = kind === 'hedge' ? -H : -H * 0.08;
      if (circles) for (const c of circles) if (abs(x - c.x) < c.r) y = min(y, c.y - sqrt(c.r * c.r - (x - c.x) ** 2));
      edge.push([x, y + 1.2]);
    }
    snowOn(add, r, edge, { th: 4.2, ramp: pal.snow ?? 'sky', drips: 2 });
    snowMound(add, r, 0, W * 1.05, pal.snow ?? 'sky', 2.4);
    hollySprig(add, r, W * 0.36, -2, { leaf: pal.holly ?? pal.deep ?? pal.leaf, berry: pal.berry ?? 'coral' });
  } else if (season === 'summer' || kind === 'berry') {
    if (kind !== 'hedge' || season === 'summer') {
      for (let k = 0; k < 3; k++) {
        const x = lerp(-W * 0.28, W * 0.26, k / 2) + r.range(-2, 2);
        const y = -H * r.range(0.36, 0.62);
        for (let j = 0; j < 3; j++) add({ name: 'Berry', type: 'ellipse', e: { cx: x + [0, 2.6, 1.2][j], cy: y + [0, 0.6, 2.4][j], rx: 2.1, ry: 2 }, ramp: pal.berry ?? pal.fruit ?? 'coral', tone: 0.7, shade: 0.6, rim: 0.3, gloss: 0.75, cast: 0.4 });
      }
    }
  } else if (season === 'autumn') {
    litter(add, r, 0, W, [pal.autumn, pal.autumn2 ?? pal.autumn], 4);
  } else if (kind !== 'berry') {
    const flowers = season === 'spring' ? 5 : 3;
    for (let k = 0; k < flowers; k++) {
      const t = (k + 0.5) / flowers;
      const x = lerp(-W * 0.36, W * 0.34, t) + r.range(-2, 2);
      const y = kind === 'hedge' ? -H * r.range(0.4, 0.8) : -H * (0.4 + 0.35 * sin(PI * t)) + r.range(-2, 2);
      bloom(add, r, x, y, r.range(3, 3.8), season === 'spring' ? 'wild' : 'cosmos', pal.bloom, { tone: 0.5, sq: 0.85 });
    }
  }
  data.contact = { w: W * 1.05, a: 0.3 };
  return finish(data, { season });
}

// ---------- flowers and grasses ----------
// A clump of flowers on their stems, leaves at the foot. Kinds: daisy, cosmos, poppy, star, sun, wild (rosettes);
// tulip (cups); bell (bells on an arching stem); spike (a tall spike of buds, lavender-like); puff (a seed puff).
export function flowers(seed, { kind = 'daisy', pal, n, petal, name, season = 'all', h } = {}) {
  const pr = petal ?? pal.bloom;
  const { data, add, r } = start(seed, name ?? 'Flowers', { cat: 'Flowers', main: pal.leaf, accent: pr });
  const heads = n ?? (kind === 'sun' ? r.int(1, 2) : kind === 'spike' ? r.int(4, 5) : r.int(3, 4));
  const H = h ?? (kind === 'sun' ? r.range(40, 52) : kind === 'spike' ? r.range(24, 30) : r.range(18, 26));
  const leafR = pal.leaf;
  // (leaves at the foot, outer ones first)
  const nl = kind === 'sun' ? 4 : 5;
  for (let k = 0; k < nl; k++) {
    const a = -90 + (k - (nl - 1) / 2) * r.range(26, 34);
    const L = (kind === 'sun' ? 13 : kind === 'tulip' ? 12 : 9) * r.range(0.85, 1.15);
    leaf(add, r.range(-1.5, 1.5), 0, L, L * (kind === 'tulip' ? 0.26 : 0.34), a, leafR, { tone: 0.8 + abs(k - 2) * 0.15, curl: a < -90 ? -0.8 : 0.8, rib: kind === 'sun' });
  }
  const xs = Array.from({ length: heads }, (_, i) => (i - (heads - 1) / 2) * (kind === 'sun' ? 12 : 6.2) + r.range(-1.2, 1.2));
  const tips = [];
  for (const [i, x] of xs.entries()) {
    const hh = H * (heads === 1 ? 1 : lerp(0.72, 1, sin(PI * ((i + 0.5) / heads)))) * r.range(0.9, 1.08);
    const tip = [x * 1.15 + r.range(-2, 2), -hh];
    const bend = kind === 'bell' ? 7 : r.range(-1.5, 1.5);
    add({ name: 'Stem', type: 'line', pts: [[x * 0.25, 0], [(x * 0.25 + tip[0]) / 2 + bend * 0.5, -hh * 0.55], [tip[0] + bend, tip[1] + (kind === 'bell' ? 3 : 0)]], ramp: leafR, tone: 2.2, w: kind === 'sun' ? 2.2 : 1.3, taper: false });
    if (kind === 'sun') leaf(add, (x * 0.25 + tip[0]) / 2, -hh * 0.5, 11, 4, x > 0 ? -20 : -160, leafR, { tone: 0.9, curl: 0.6 });
    tips.push([tip[0] + bend, tip[1]]);
  }
  for (const [x, y] of tips) {
    if (season === 'autumn' && kind !== 'puff') {
      // (gone over: a seed head where the flower was)
      add({ name: 'Seed head', type: 'ellipse', e: { cx: x, cy: y, rx: 2.6, ry: 3 }, ramp: pal.dry ?? 'sand', tone: 1, shade: 0.6, rim: 0.4, texture: 'scales', seed: sd(r), cast: 0.3 });
      continue;
    }
    if (kind === 'tulip') {
      const w = r.range(4.2, 5);
      const hh = w * 1.5;
      const cup = add({ name: 'Tulip', type: 'path', pts: [[x, y + hh * 0.5], [x - w, y], [x - w * 0.95, y - hh * 0.55], [x - w * 0.45, y - hh * 0.3], [x, y - hh * 0.72], [x + w * 0.45, y - hh * 0.3], [x + w * 0.95, y - hh * 0.55], [x + w, y]], sharp: [2, 4, 6], ramp: pr, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.35, cast: 0.35 });
      add({ name: 'Middle petal', type: 'path', pts: [[x - w * 0.45, y + hh * 0.2], [x - w * 0.5, y - hh * 0.25], [x, y - hh * 0.72], [x + w * 0.5, y - hh * 0.25], [x + w * 0.45, y + hh * 0.2]], sharp: [2], ramp: pr, tone: 0.4, shade: 0.4, rim: 0.4, outline: false, clip: cup.id, cast: 0.3 });
    } else if (kind === 'bell') {
      for (let j = 0; j < 2; j++) {
        const bx = x + j * 3.2;
        const by = y + j * 4.2;
        const w = 2.9 - j * 0.3;
        add({ name: 'Bell', type: 'path', pts: [[bx, by - w * 0.6], [bx - w * 0.75, by + w * 0.1], [bx - w * 0.85, by + w * 1.1], [bx - w * 1.15, by + w * 1.55], [bx, by + w * 1.3], [bx + w * 1.15, by + w * 1.55], [bx + w * 0.85, by + w * 1.1], [bx + w * 0.75, by + w * 0.1]], sharp: [3, 5], ramp: pr, tone: 0.75, shade: 0.6, rim: 0.45, gloss: 0.25, cast: 0.3 });
      }
    } else if (kind === 'spike') {
      const L = r.range(9, 12);
      const sp = add({ name: 'Flower spike', type: 'path', pts: ribbonOf(spine(x, y + L * 0.5, L, -90 + r.range(-6, 6), 0, 5), 3.4, 1.4, 1), sharp: [5], ramp: pr, tone: 0.8, shade: 0.55, rim: 0.5, texture: 'scales', seed: sd(r), cast: 0.3 });
      void sp;
    } else if (kind === 'puff') {
      const R0 = r.range(5, 6);
      add({ name: 'Seed puff', type: 'path', pts: lumpPts(r, x, y, R0, R0, 0.12, 14), ramp: pal.puff ?? 'cream', tone: 0.15, shade: 0.35, rim: 0.6, alpha: 0.92, cast: 0.25 });
      add({ name: 'Puff heart', type: 'ellipse', e: { cx: x + 0.3, cy: y + 0.4, rx: R0 * 0.35, ry: R0 * 0.35 }, ramp: pal.puff ?? 'cream', tone: 1.8, shade: 0, alpha: 0.5, outline: false, blur: 0.8, clip: `s${data.shapes.length}` });
    } else {
      bloom(add, r, x, y, kind === 'sun' ? r.range(8.5, 10) : r.range(4.2, 5.2), kind, pr, { tone: kind === 'poppy' ? 0.95 : 0.6, centre: kind === 'sun' ? pal.disc ?? 'walnut' : kind === 'poppy' ? pal.poppyMid ?? 'plum' : pal.centre ?? 'butter', sq: kind === 'sun' ? 0.92 : r.range(0.72, 0.9) });
    }
  }
  data.contact = { w: max(18, heads * 7), a: 0.24 };
  return finish(data, { season });
}

// Tall grass: three tufts (behind, middle, in front), each lighter than the one behind; seed heads or a flower or
// two; golden in autumn, frosted in winter.
export function grass(seed, { pal, season = 'all', w, h, extra = 'seeds', name } = {}) {
  const ramp = season === 'autumn' ? pal.dry ?? 'sand' : season === 'spring' ? pal.fresh ?? pal.grass ?? pal.leaf : season === 'winter' ? pal.frost ?? 'sage' : pal.grass ?? pal.leaf;
  const { data, add, r } = start(seed, name ?? 'Tall grass', { cat: 'Grasses', main: ramp, accent: pal.bloom });
  const W = w ?? r.range(30, 42);
  const H = h ?? r.range(20, 28);
  const lean = r.range(-0.5, 0.5);
  const back = tuftPts(r, r.range(-3, 3), W * 0.9, H * 1.05, r.int(6, 8), lean);
  add({ name: 'Grass behind', type: 'path', pts: back.pts, sharp: back.sharp, ramp, tone: 1.6, shade: 0.6, rim: 0.25 });
  const mid = tuftPts(r, r.range(-4, 4), W * 0.75, H * 0.85, r.int(5, 7), lean);
  add({ name: 'Grass', type: 'path', pts: mid.pts, sharp: mid.sharp, ramp, tone: 1, shade: 0.55, rim: 0.45, cast: 0.35 });
  if ((extra === 'seeds' || (extra === 'flowers' && season === 'autumn')) && season !== 'winter') {
    for (let k = 0; k < 3; k++) {
      const x = lerp(-W * 0.3, W * 0.3, k / 2) + r.range(-2, 2);
      const hh = H * r.range(1, 1.3);
      add({ name: 'Seed stalk', type: 'line', pts: [[x * 0.4, 0], [x * 0.8, -hh * 0.6], [x + lean * 4, -hh]], ramp, tone: 2, w: 0.9 });
      add({ name: 'Seed head', type: 'path', pts: ribbonOf(spine(x + lean * 4, -hh, 7, -90 + (x > 0 ? 18 : -18), x > 0 ? 25 : -25, 4), 2.6, 0.8, 0.8), sharp: [4], ramp: pal.dry ?? 'sand', tone: 0.6, shade: 0.5, rim: 0.5, texture: 'scales', seed: sd(r), cast: 0.25 });
    }
  } else if (extra === 'flowers' && season !== 'winter' && season !== 'autumn') {
    for (let k = 0; k < 2; k++) {
      const x = r.range(-W * 0.3, W * 0.3);
      const hh = H * r.range(0.8, 1.05);
      add({ name: 'Stem', type: 'line', pts: [[x * 0.5, 0], [x * 0.8, -hh * 0.5], [x, -hh]], ramp, tone: 2.2, w: 1 });
      bloom(add, r, x, -hh, r.range(3, 3.6), r.pick(['star', 'daisy', 'cosmos']), pal.bloom, { tone: 0.5 });
    }
  }
  if (season === 'winter') {
    for (let k = 0; k < 3; k++) {
      const x = lerp(-W * 0.3, W * 0.3, k / 2) + r.range(-2, 2);
      const hh = H * r.range(0.95, 1.2);
      add({ name: 'Dry stalk', type: 'line', pts: [[x * 0.4, 0], [x * 0.8, -hh * 0.6], [x, -hh]], ramp: pal.dry ?? 'sand', tone: 1.6, w: 1 });
      add({ name: 'Snowy seed head', type: 'path', pts: ribbonOf(spine(x, -hh, 6, -90 + (x > 0 ? 15 : -15), 0, 3), 3, 1.4, 0.6), ramp: pal.snow ?? 'sky', tone: 0.15, shade: 0.4, rim: 0.5, cast: 0.25 });
    }
  }
  const side = tuftPts(r, W * 0.38 * (r() < 0.5 ? -1 : 1), W * 0.3, H * 0.45, 3, lean);
  add({ name: 'Grass at the side', type: 'path', pts: side.pts, sharp: side.sharp, ramp, tone: 0.8, shade: 0.5, rim: 0.45, cast: 0.3 });
  const front = tuftPts(r, r.range(-3, 3), W * 0.55, H * 0.62, r.int(4, 6), lean);
  add({ name: 'Grass in front', type: 'path', pts: front.pts, sharp: front.sharp, ramp, tone: 0.55, shade: 0.5, rim: 0.55, gloss: 0.06, cast: 0.4 });
  if (season === 'winter') {
    snowMound(add, r, 0, W * 0.9, pal.snow ?? 'sky', 3.6);
    snowOn(add, r, front.pts.filter((_, i) => front.sharp.includes(i)).slice(1, -1).map(([x, y]) => [x, y + 2.4]), { th: 1.6, ramp: pal.snow ?? 'sky', drips: 0, name: 'Frost on the tips' });
  }
  data.contact = { w: W, a: 0.22 };
  return finish(data, { season });
}

// ---------- rocks ----------
// A boulder (lit facet, shaded facet, a crack, a moss cap, a sprout at its foot), a rock pile, a standing stone,
// stepping stones; snow on top in winter.
export function rock(seed, { kind = 'boulder', pal, season = 'all', w, name, moss = true } = {}) {
  const { data, add, r } = start(seed, name ?? 'Rock', { cat: 'Rocks', main: pal.stone, accent: pal.moss ?? pal.leaf });
  const stoneR = pal.stone;
  const one = (cx, W, H, tone = 1, cast = 0) => {
    const s = add({ name: 'Stone', type: 'path', pts: lumpPts(r, cx, -H / 2, W / 2, H / 2, 0.1, 14, 0), ramp: stoneR, tone, shade: 0.7, rim: 0.45, gloss: 0.12, texture: 'speckle', seed: sd(r), cast });
    add({ name: 'Lit face', type: 'path', pts: [[cx - W * 0.5, -H * 0.55], [cx - W * 0.15, -H * 1.05], [cx + W * 0.3, -H * 0.95], [cx + W * 0.05, -H * 0.62], [cx - W * 0.3, -H * 0.38]], ramp: stoneR, tone: 0.2, shade: 0.2, alpha: 0.55, outline: false, blur: 0.6, clip: s.id });
    add({ name: 'Shade face', type: 'path', pts: [[cx + W * 0.1, 0], [cx + W * 0.55, -H * 0.2], [cx + W * 0.5, -H * 0.7], [cx + W * 0.25, -H * 0.45], [cx - W * 0.1, -H * 0.15]], ramp: stoneR, tone: 2.6, shade: 0, alpha: 0.45, outline: false, blur: 0.8, clip: s.id });
    return s;
  };
  let top = [];
  let W = w ?? r.range(34, 46);
  if (kind === 'boulder') {
    const H = W * r.range(0.6, 0.75);
    const s = one(0, W, H);
    add({ name: 'Crack', type: 'line', pts: [[W * 0.05, -H * 0.95], [W * 0.12, -H * 0.7], [W * 0.02, -H * 0.5], [W * 0.1, -H * 0.32]], ramp: stoneR, tone: 3.2, w: 1, taper: true, clip: s.id });
    top = [[-W * 0.32, -H * 0.86], [-W * 0.15, -H * 0.98], [W * 0.05, -H * 1.0], [W * 0.25, -H * 0.92], [W * 0.38, -H * 0.76]];
    one(W * 0.48, W * 0.36, W * 0.24, 0.9, 0.45);
  } else if (kind === 'pile') {
    one(-W * 0.22, W * 0.62, W * 0.42, 1.2);
    one(W * 0.26, W * 0.5, W * 0.34, 1, 0.45);
    const s3 = add({ name: 'Top stone', type: 'path', pts: lumpPts(r, -W * 0.02, -W * 0.52, W * 0.22, W * 0.15, 0.08, 12), ramp: stoneR, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.15, texture: 'speckle', seed: sd(r), cast: 0.5 });
    void s3;
    top = [[-W * 0.45, -W * 0.36], [-W * 0.3, -W * 0.42], [-W * 0.15, -W * 0.38]];
    for (const [px, pw] of [[W * 0.56, 5], [-W * 0.6, 4]]) add({ name: 'Pebble', type: 'path', pts: lumpPts(r, px, -pw * 0.35, pw / 2, pw * 0.35, 0.06, 10, 0), ramp: stoneR, tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.3 });
  } else if (kind === 'standing') {
    const H = W * r.range(1.3, 1.6);
    const s = add({ name: 'Standing stone', type: 'path', pts: [[-W * 0.42, 0], [-W * 0.46, -H * 0.5], [-W * 0.36, -H * 0.9], [-W * 0.1, -H], [W * 0.2, -H * 0.96], [W * 0.38, -H * 0.8], [W * 0.44, -H * 0.4], [W * 0.4, 0]], sharp: [0, 7], ramp: stoneR, tone: 1, shade: 0.7, rim: 0.45, gloss: 0.1, texture: 'speckle', seed: sd(r) });
    add({ name: 'Lit face', type: 'path', pts: [[-W * 0.46, -H * 0.2], [-W * 0.4, -H * 0.9], [-W * 0.12, -H * 0.98], [-W * 0.18, -H * 0.4]], ramp: stoneR, tone: 0.25, shade: 0.2, alpha: 0.5, outline: false, blur: 0.6, clip: s.id });
    if (pal.rune) add({ name: 'Carved swirl', type: 'line', pts: loop(0, -H * 0.55, W * 0.16, W * 0.16, 14, 0, 0.85).map(([x, y], i) => [x + i * 0.12, y + i * 0.1]), ramp: pal.rune, tone: 0.6, w: 1.5, clip: s.id });
    top = [[-W * 0.34, -H * 0.9], [-W * 0.1, -H * 1.0], [W * 0.2, -H * 0.96], [W * 0.36, -H * 0.8]];
    W *= 1;
  } else {
    // stepping stones: three flat round stones in a row, each with its lit top face; tufts between them
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * W * 0.36 + r.range(-1.5, 1.5);
      const sw = W * r.range(0.3, 0.35);
      const sh = r.range(4.2, 5.4);
      const st = add({ name: 'Stepping stone', type: 'path', pts: lumpPts(r, x, -sh / 2, sw / 2, sh / 2 + 0.6, 0.05, 14, 0.6), ramp: stoneR, tone: 1 - k * 0.05, shade: 0.65, rim: 0.5, gloss: 0.15, texture: 'speckle', seed: sd(r) });
      add({ name: 'Stone top', type: 'ellipse', e: { cx: x - 0.6, cy: -sh + 1.4, rx: sw * 0.4, ry: 1.5 }, ramp: stoneR, tone: 0.25, shade: 0, alpha: 0.65, outline: false, blur: 0.4, clip: st.id });
      if (k === 1 && pal.moss && season !== 'winter') add({ name: 'Moss', type: 'path', pts: [[x - sw * 0.42, -sh * 0.7], [x - sw * 0.2, -sh - 0.6], [x + sw * 0.05, -sh - 0.2], [x - sw * 0.1, -sh * 0.55], [x - sw * 0.35, -sh * 0.3]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    }
    if (season === 'winter') {
      for (const k of [-1, 0, 1]) snowOn(add, r, [[k * W * 0.36 - W * 0.13, -4], [k * W * 0.36, -5.6], [k * W * 0.36 + W * 0.13, -4]], { th: 1.8, ramp: pal.snow ?? 'sky', drips: 0 });
      hollySprig(add, r, W * 0.52, -2, { leaf: pal.holly ?? pal.deep ?? pal.leaf, berry: pal.berry ?? 'coral' });
    }
    else {
      for (const k of [-0.5, 0.5]) footTuft(add, r, k * W * 0.36, 7, 6, pal.grass ?? pal.leaf, { tone: 0.75 });
      if (pal.bloom) bloom(add, r, W * 0.52, -4.5, 2.4, 'star', pal.bloom, { tone: 0.5 });
    }
    top = [];
  }
  if (season === 'winter' && top.length) {
    snowOn(add, r, top.map(([x, y]) => [x, y + 0.6]), { th: 3.2, ramp: pal.snow ?? 'sky', drips: 1 });
    snowMound(add, r, -W * 0.1, W * 1.1, pal.snow ?? 'sky', 2.4);
    hollySprig(add, r, -W * 0.42, -2, { leaf: pal.holly ?? pal.deep ?? pal.leaf, berry: pal.berry ?? 'coral' });
  }
  else if (moss && top.length && pal.moss) {
    const pts = [...top.map(([x, y]) => [x, y - 1.2]), ...top.slice().reverse().map(([x, y], i) => [x, y + 2 + (i % 2) * 1.8])];
    add({ name: 'Moss', type: 'path', pts, ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.35 });
  }
  if (kind !== 'stepping' && season !== 'winter') footTuft(add, r, -W * 0.42, 9, 7, pal.grass ?? pal.leaf, { tone: 0.75 });
  if (kind === 'boulder' && season !== 'winter' && pal.bloom) bloom(add, r, -W * 0.46, -7.5, 2.6, 'star', pal.bloom, { tone: 0.5 });
  data.contact = { w: W * 1.15, a: 0.32 };
  return finish(data, { season });
}

// ---------- logs, stumps ----------
// A fallen log (its bark, its cut end with rings, a broken branch, moss, little mushrooms, a sprout) or a stump.
export function log(seed, { kind = 'log', pal, season = 'all', w, name, shrooms = true } = {}) {
  const { data, add, r } = start(seed, name ?? (kind === 'stump' ? 'Stump' : 'Log'), { cat: 'Logs', main: pal.wood, accent: pal.moss ?? pal.leaf });
  const woodR = pal.wood;
  const endR = pal.cut ?? 'oak';
  let snowEdge;
  let mossEdge;
  if (kind === 'log') {
    const W = w ?? r.range(56, 70);
    const D = W * r.range(0.3, 0.36);
    const x1 = W / 2 - D * 0.25;
    const body = add({ name: 'Log', type: 'path', pts: [[-W / 2 + D * 0.3, 0], [-W / 2, -D * 0.5], [-W / 2 + D * 0.3, -D], [x1, -D], [x1, 0]], sharp: [3, 4], ramp: woodR, tone: 1.1, shade: 0.7, rim: 0.45, texture: 'grain', seed: sd(r) });
    for (let k = 0; k < 3; k++) {
      const y = -D * (0.25 + k * 0.25) + r.range(-1, 1);
      add({ name: 'Bark ridge', type: 'line', pts: [[-W * 0.4 + r.range(0, 6), y], [0, y + r.range(-0.8, 0.8)], [x1 - r.range(2, 8), y + r.range(-0.6, 0.6)]], ramp: woodR, tone: 2.9, w: 0.9, taper: true, clip: body.id });
    }
    const end = add({ name: 'Cut end', type: 'ellipse', e: { cx: x1, cy: -D / 2, rx: D * 0.3, ry: D * 0.5 }, ramp: endR, tone: 0.55, shade: 0.45, rim: 0.4, cast: 0.3 });
    add({ name: 'Rings', type: 'line', pts: loop(x1 + 0.2, -D / 2 + 0.3, D * 0.18, D * 0.32, 16), ramp: endR, tone: 2.2, w: 0.7, clip: end.id });
    add({ name: 'Heart', type: 'ellipse', e: { cx: x1 + 0.3, cy: -D / 2 + 0.4, rx: D * 0.07, ry: D * 0.12 }, ramp: endR, tone: 2.4, shade: 0, outline: false, clip: end.id });
    add({ name: 'Broken branch', type: 'path', pts: ribbonOf(spine(-W * 0.12, -D * 0.85, D * 0.55, -70, 8, 3), D * 0.32, D * 0.22), ramp: woodR, tone: 0.95, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.4 });
    snowEdge = [[-W / 2 + D * 0.3, -D], [-W * 0.2, -D - 0.4], [0, -D], [x1 - 3, -D]];
    mossEdge = [[-W * 0.38, -D * 0.98], [-W * 0.28, -D * 1.06], [-W * 0.18, -D * 1.02]];
    if (shrooms && season !== 'winter') mushroomBits(add, r, [[W * 0.12, 0], [W * 0.2, 0]], pal);
  } else {
    const W = w ?? r.range(34, 42);
    const H = W * r.range(0.62, 0.78);
    const body = add({ name: 'Stump', type: 'path', pts: [[-W * 0.56, 0], [-W * 0.48, -W * 0.08], [-W * 0.44, -H * 0.45], [-W * 0.45, -H], [W * 0.45, -H], [W * 0.44, -H * 0.45], [W * 0.48, -W * 0.08], [W * 0.57, 0]], sharp: [0, 3, 4, 7], ramp: woodR, tone: 1.1, shade: 0.7, rim: 0.4, texture: 'grain', seed: sd(r) });
    add({ name: 'Bark ridge', type: 'line', pts: [[-W * 0.2, -H * 0.9], [-W * 0.22, -H * 0.5], [-W * 0.28, -H * 0.08]], ramp: woodR, tone: 2.9, w: 1, taper: true, clip: body.id });
    add({ name: 'Bark ridge', type: 'line', pts: [[W * 0.15, -H * 0.88], [W * 0.17, -H * 0.45], [W * 0.26, -H * 0.06]], ramp: woodR, tone: 2.9, w: 1, taper: true, clip: body.id });
    const topE = add({ name: 'Cut top', type: 'ellipse', e: { cx: 0, cy: -H, rx: W * 0.44, ry: W * 0.14 }, ramp: endR, tone: 0.5, shade: 0.45, rim: 0.45, cast: 0.2 });
    add({ name: 'Rings', type: 'line', pts: loop(0.4, -H + 0.2, W * 0.28, W * 0.085, 18), ramp: endR, tone: 2.1, w: 0.7, clip: topE.id });
    add({ name: 'Rings', type: 'line', pts: loop(0.6, -H + 0.3, W * 0.13, W * 0.04, 14), ramp: endR, tone: 2.3, w: 0.6, clip: topE.id });
    for (const s of [-1, 1]) add({ name: 'Root', type: 'path', pts: ribbonOf(spine(s * W * 0.36, -W * 0.13, W * 0.34, s > 0 ? 25 : 155, s * 22, 4), W * 0.24, W * 0.1), ramp: woodR, tone: 1.2, shade: 0.6, rim: 0.35, texture: 'grain', seed: sd(r), cast: 0.3 });
    add({ name: 'Root', type: 'path', pts: ribbonOf(spine(W * 0.08, -W * 0.06, W * 0.2, 80, 10, 3), W * 0.2, W * 0.1), ramp: woodR, tone: 1, shade: 0.6, rim: 0.35, cast: 0.3 });
    snowEdge = [[-W * 0.44, -H], [-W * 0.2, -H - W * 0.12], [W * 0.2, -H - W * 0.12], [W * 0.44, -H]];
    mossEdge = [[-W * 0.46, -H * 0.55], [-W * 0.47, -H * 0.3], [-W * 0.5, -H * 0.1]];
    if (shrooms && season !== 'winter') mushroomBits(add, r, [[W * 0.5, 0], [W * 0.62, 0]], pal);
  }
  if (season === 'winter') {
    snowOn(add, r, snowEdge, { th: 3.2, ramp: pal.snow ?? 'sky', drips: 2 });
    hollySprig(add, r, kind === 'log' ? -(w ?? 60) * 0.3 : (w ?? 38) * 0.5, -1.5, { leaf: pal.holly ?? pal.deep ?? pal.leaf, berry: pal.berry ?? 'coral' });
    snowMound(add, r, kind === 'log' ? 4 : 0, kind === 'log' ? 40 : 30, pal.snow ?? 'sky', 2.2);
  } else if (pal.moss) {
    const pts = [...mossEdge.map(([x, y]) => [x - 1, y - 1.2]), ...mossEdge.slice().reverse().map(([x, y], i) => [x + 1.6, y + 2 + (i % 2)])];
    add({ name: 'Moss', type: 'path', pts, ramp: pal.moss, tone: 0.8, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.35 });
  }
  if (season === 'autumn') litter(add, r, 0, 30, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 3);
  else if (season !== 'winter') footTuft(add, r, kind === 'log' ? -6 : -14, 8, 6.5, pal.grass ?? pal.leaf, { tone: 0.8 });
  data.contact = { w: kind === 'log' ? (w ?? 60) * 1.05 : (w ?? 38) * 1.3, a: 0.32 };
  return finish(data, { season });
}
// Little mushrooms at a log's foot (two, a big and a small).
export function mushroomBits(add, r, spots, pal) {
  for (const [i, [x, y]] of spots.entries()) {
    const h = i ? 5.5 : 8;
    const w = h * 0.95;
    add({ name: 'Mushroom stem', type: 'path', pts: [[x - w * 0.2, y], [x - w * 0.16, y - h * 0.65], [x + w * 0.16, y - h * 0.65], [x + w * 0.22, y]], ramp: pal.stem ?? 'cream', tone: 0.5, shade: 0.5, rim: 0.3 });
    add({ name: 'Mushroom cap', type: 'path', pts: [[x - w * 0.55, y - h * 0.55], [x - w * 0.42, y - h * 0.88], [x, y - h * 1.05], [x + w * 0.42, y - h * 0.88], [x + w * 0.55, y - h * 0.55]], sharp: [0, 4], ramp: pal.cap ?? 'coral', tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.45, cast: 0.4 });
  }
}

// ---------- mushrooms ----------
// A cluster of mushrooms: a big one and smaller ones round it, caps with soft pale patches (a few, big and
// uneven: never eye-like), the gills' shade under each cap; `glow` makes them softly lit (and a night look).
export function mushrooms(seed, { pal, n, style = 'dome', glow = false, name, season = 'all', h } = {}) {
  const { data, add, r } = start(seed, name ?? 'Mushrooms', { cat: 'Mushrooms', main: pal.cap ?? 'coral', accent: pal.stem ?? 'cream' });
  const count = n ?? r.int(2, 3);
  const items = [];
  for (let k = 0; k < count; k++) {
    const big = k === 0;
    const hh = (big ? (h ?? r.range(22, 28)) : r.range(10, 15)) * r.range(0.92, 1.08);
    const x = big ? 0 : (k % 2 ? 1 : -1) * r.range(11, 15) + r.range(-1, 1);
    items.push({ x, h: hh, w: hh * (style === 'flat' ? 1.25 : style === 'cone' ? 0.8 : 1.02), big });
  }
  // (the small ones behind first, the big one in front)
  for (const m of items.slice().sort((a, b) => a.h - b.h)) {
    const sw = m.w * 0.17;
    const capY = -m.h * (style === 'flat' ? 0.72 : 0.62);
    const stem = add({ name: 'Stem', type: 'path', pts: [[m.x - sw * 1.25, 0], [m.x - sw * 0.95, capY * 0.55], [m.x - sw * 0.85, capY], [m.x + sw * 0.85, capY], [m.x + sw, capY * 0.55], [m.x + sw * 1.3, 0]], sharp: [0, 5], ramp: pal.stem ?? 'cream', tone: 0.55, shade: 0.6, rim: 0.4 });
    void stem;
    if (m.big) add({ name: 'Ring', type: 'path', pts: [[m.x - sw * 1.4, capY * 0.72], [m.x, capY * 0.66], [m.x + sw * 1.4, capY * 0.72], [m.x + sw * 1.1, capY * 0.6], [m.x, capY * 0.56], [m.x - sw * 1.1, capY * 0.6]], ramp: pal.stem ?? 'cream', tone: 0.3, shade: 0.45, rim: 0.4, cast: 0.35 });
    let capPts;
    if (style === 'cone') capPts = [[m.x - m.w * 0.5, capY + 1], [m.x - m.w * 0.36, capY - m.h * 0.18], [m.x - m.w * 0.1, capY - m.h * 0.38], [m.x + m.w * 0.1, capY - m.h * 0.38], [m.x + m.w * 0.36, capY - m.h * 0.18], [m.x + m.w * 0.5, capY + 1], [m.x, capY + 2]];
    else if (style === 'flat') capPts = [[m.x - m.w * 0.5, capY + 1], [m.x - m.w * 0.46, capY - m.h * 0.12], [m.x - m.w * 0.2, capY - m.h * 0.22], [m.x + m.w * 0.2, capY - m.h * 0.22], [m.x + m.w * 0.46, capY - m.h * 0.12], [m.x + m.w * 0.5, capY + 1], [m.x, capY + 2.2]];
    else capPts = [[m.x - m.w * 0.52, capY + 1.2], [m.x - m.w * 0.46, capY - m.h * 0.2], [m.x - m.w * 0.24, capY - m.h * 0.37], [m.x, capY - m.h * 0.41], [m.x + m.w * 0.24, capY - m.h * 0.37], [m.x + m.w * 0.46, capY - m.h * 0.2], [m.x + m.w * 0.52, capY + 1.2], [m.x, capY + 2.6]];
    const capR = glow ? pal.glowCap ?? pal.cap ?? 'coral' : pal.cap ?? 'coral';
    add({ name: 'Gills', type: 'path', pts: [[m.x - m.w * 0.48, capY + 0.8], [m.x, capY + 3.4], [m.x + m.w * 0.48, capY + 0.8], [m.x, capY - 0.4]], ramp: pal.stem ?? 'cream', tone: 2.1, shade: 0.3, outline: true });
    const cap = add({ name: 'Cap', type: 'path', pts: capPts, sharp: [0, capPts.length - 2], ramp: capR, tone: glow ? 0.4 : 0.85, shade: 0.65, rim: 0.55, gloss: 0.45, cast: 0.45 });
    if (pal.patch !== false) {
      const spots = m.big ? 3 : 2;
      for (let k = 0; k < spots; k++) {
        const px = m.x + lerp(-m.w * 0.28, m.w * 0.22, (k + 0.3) / spots) + r.range(-1, 1);
        const py = capY - m.h * (style === 'flat' ? 0.12 : 0.24) + r.range(-m.h * 0.08, m.h * 0.06) - (k === 1 ? m.h * 0.06 : 0);
        const pr = m.w * r.range(0.07, 0.12) * (k === 0 ? 1.2 : 1);
        add({ name: 'Cap patch', type: 'path', pts: lumpPts(r, px, py, pr * 1.3, pr * 0.85, 0.22, 9), ramp: pal.patchRamp ?? pal.stem ?? 'cream', tone: 0.15, shade: 0.2, outline: false, clip: cap.id, alpha: 0.92 });
      }
    }
  }
  add({ name: 'Moss', type: 'path', pts: lumpPts(r, 2, -0.8, 16, 2, 0.12, 12, 0.6), ramp: pal.moss ?? pal.leaf, tone: 1, shade: 0.4, rim: 0.4, texture: 'leaves', seed: sd(r) });
  add({ name: 'Pebble', type: 'path', pts: lumpPts(r, 17, -1.4, 3, 2, 0.06, 10, 0), ramp: pal.stone ?? 'stone', tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.3 });
  if (season === 'autumn') litter(add, r, 0, 34, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 3);
  else footTuft(add, r, r.range(-10, -6), 9, 6, pal.grass ?? pal.leaf, { tone: 0.8 });
  data.contact = { w: 36, a: 0.3 };
  if (glow) data.glow = [{ x: 0, y: -round((h ?? 25) * 0.7), r: 46, c: pal.glowColour ?? '#ffb8d8', k: 0.28, flicker: 0.05 }];
  return finish(data, { season });
}

// ---------- water plants ----------
// Lily pads on a patch of still water: round pads with their notch and veins, a water lily open on the big one
// (pointed petals round a golden heart), a bud on another, a ripple; golden pads in autumn, under ice in winter.
export function lilies(seed, { pal, name, season = 'all' } = {}) {
  const { data, add, r } = start(seed, name ?? 'Lily pads', { cat: 'Water plants', main: pal.lily ?? pal.leaf, accent: pal.bloom });
  data.rests = 'water';
  const waterR = pal.water ?? 'sky';
  const winter = season === 'winter';
  add({ name: 'Still water', type: 'path', pts: oval(2, 0.8, 34, 6.4, 24), ramp: waterR, tone: winter ? 0.5 : 1.3, shade: 0.3, rim: 0.4, gloss: 0.35, alpha: 0.85 });
  add({ name: 'Ripple', type: 'line', pts: loop(4, 1.2, 26, 4.2, 22, 0.05, 0.42), ramp: waterR, tone: 0.2, w: 0.9, alpha: 0.8 });
  const padR = season === 'autumn' ? pal.autumn2 ?? 'butter' : pal.lily ?? pal.leaf;
  const pads = [[-12, 0.2, 13.5], [9, -0.8, 11], [22, 1.6, 7]];
  for (const [i, [x, y, rad]] of pads.entries()) {
    const notch = r.range(-70, -35);
    const pts = [];
    for (let k = 0; k <= 18; k++) {
      const a = (notch + 18 + (k / 18) * 324) * DEG;
      pts.push([x + cos(a) * rad, y + sin(a) * rad * 0.42]);
    }
    pts.push([x + cos((notch + 0) * DEG) * rad * 0.1, y]);
    const pad = add({ name: 'Lily pad', type: 'path', pts, sharp: [0, 18, 19], ramp: i === 1 && season === 'autumn' ? pal.autumn ?? 'peach' : padR, tone: 0.85 + i * 0.12, shade: 0.55, rim: 0.55, gloss: 0.35, cast: 0.35, alpha: winter ? 0.55 : 1 });
    for (const da of [-50, 40, 140]) add({ name: 'Vein', type: 'line', pts: [[x, y], [x + cos(da * DEG) * rad * 0.75, y + sin(da * DEG) * rad * 0.3]], ramp: padR, tone: 2.3, w: 0.6, clip: pad.id });
  }
  if (!winter && season !== 'autumn') {
    const fx = -11;
    const fy = -2.6;
    const outer = rosette(fx, fy, 8, 2.4, 8, -90, 0.5, 0.42);
    add({ name: 'Water lily', type: 'path', pts: outer.pts, sharp: [...outer.sharp, ...outer.pts.map((_, i) => i).filter((i) => i % 4 === 2)], ramp: pal.bloom, tone: 0.55, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.45 });
    const inner = rosette(fx, fy - 2.8, 5.4, 1.6, 6, -90, 0.62, 0.45);
    add({ name: 'Lily cup', type: 'path', pts: inner.pts, sharp: [...inner.sharp, ...inner.pts.map((_, i) => i).filter((i) => i % 4 === 2)], ramp: pal.bloom, tone: 0.25, shade: 0.4, rim: 0.45, cast: 0.4 });
    add({ name: 'Lily heart', type: 'ellipse', e: { cx: fx, cy: fy - 3.6, rx: 1.8, ry: 1.2 }, ramp: pal.centre ?? 'butter', tone: 0.7, gloss: 0.4, shade: 0.3, cast: 0.3 });
    add({ name: 'Bud', type: 'path', pts: [[9, -1], [7.2, -3.6], [9, -8.4], [10.8, -3.6]], sharp: [2], ramp: pal.bloom, tone: 0.9, shade: 0.55, rim: 0.45, gloss: 0.3, cast: 0.4 });
  }
  if (season === 'autumn') add({ name: 'Floating leaf', type: 'path', pts: leafPts(-2, 2.6, 7, 2.4, -12, 0.3).map(([x, y]) => [x, 2.6 + (y - 2.6) * 0.5]), sharp: [0, 4], ramp: pal.autumn ?? 'peach', tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.3 });
  if (winter) {
    add({ name: 'Ice', type: 'path', pts: oval(2, 0.4, 34.5, 6.8, 24), ramp: pal.snow ?? 'sky', tone: 0.2, shade: 0.35, rim: 0.6, gloss: 0.6, alpha: 0.6 });
    add({ name: 'Ice crack', type: 'line', pts: [[-6, -2], [0, 0.6], [4, 0], [11, 3]], ramp: pal.snow ?? 'sky', tone: 1.6, w: 0.7 });
    snowMound(add, r, -22, 16, pal.snow ?? 'sky', 2.4);
    snowMound(add, r, 26, 12, pal.snow ?? 'sky', 2);
  }
  return finish(data, { season, moves: { kind: 'bob', amp: 0.6, period: 3.4 } });
}
// Reeds and cattails at a water's edge: long blades and soft brown heads on tall stalks.
export function reeds(seed, { pal, name, season = 'all', heads = true } = {}) {
  const ramp = season === 'autumn' ? pal.dry ?? 'sand' : pal.reed ?? pal.grass ?? pal.leaf;
  const { data, add, r } = start(seed, name ?? 'Cattails', { cat: 'Water plants', main: ramp, accent: pal.wood });
  const H = r.range(42, 52);
  const n = heads ? r.int(5, 6) : r.int(7, 8);
  add({ name: 'Root mound', type: 'path', pts: lumpPts(r, 0, -1, 13, 2.6, 0.1, 12, 0.6), ramp: pal.mud ?? pal.moss ?? pal.leaf, tone: 1.2, shade: 0.4, rim: 0.35, texture: 'leaves', seed: sd(r) });
  for (const a of [-160, -20]) add({ name: 'Low blade', type: 'path', pts: ribbonOf(spine(0, -1, 14, a, a < -90 ? 30 : -30, 4), 2.6, 0.4), sharp: [4], ramp, tone: 1.1, shade: 0.5, rim: 0.4, cast: 0.25 });
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    const x = lerp(-9, 9, t) + r.range(-1.5, 1.5);
    const a = -90 + (t - 0.5) * 34 + r.range(-6, 6);
    const L = H * r.range(0.7, 1.0) * (1 - abs(t - 0.5) * 0.4);
    add({ name: 'Reed blade', type: 'path', pts: ribbonOf(spine(x * 0.4, 0, L, a, (t - 0.5) * 50, 6), 3.4, 0.4), sharp: [6], ramp, tone: k % 2 ? 1.3 : 0.8, shade: 0.55, rim: 0.45, cast: k % 2 ? 0 : 0.3 });
  }
  if (heads && season !== 'winter') {
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * 6 + r.range(-1, 1);
      const hh = H * r.range(0.82, 1.05);
      add({ name: 'Stalk', type: 'line', pts: [[x * 0.3, 0], [x * 0.8, -hh * 0.5], [x, -hh - 6]], ramp, tone: 2, w: 1.1 });
      add({ name: 'Cattail', type: 'path', pts: rrect(x - 2.2, -hh, x + 2.2, -hh + 11, 2.2), ramp: pal.cattail ?? 'walnut', tone: 1, shade: 0.6, rim: 0.4, gloss: 0.15, texture: 'speckle', seed: sd(r), cast: 0.35 });
    }
  }
  if (season === 'winter') {
    snowMound(add, r, 0, 26, pal.snow ?? 'sky', 2.6);
    snowOn(add, r, [[-8, -2.6], [0, -4], [8, -2.6]], { th: 1.6, ramp: pal.snow ?? 'sky', drips: 0, name: 'Frost' });
  }
  data.contact = { w: 26, a: 0.24 };
  return finish(data, { season, moves: { kind: 'bend', amp: 7, stiff: 0.45 } });
}

// ---------- ferns and big leaves ----------
// A fern: fronds arching out of the ground, notched leaflets along each (the game's own Nature fern, grown from
// its seed), with a soft foot; curled fiddleheads in spring, gold in autumn, snow at its foot in winter.
export function fern(seed, { pal, season = 'all', name, size = 1.15 } = {}) {
  const main = season === 'autumn' ? pal.autumn2 ?? pal.autumn : pal.fern ?? pal.leaf;
  const accent = season === 'autumn' ? pal.autumn : pal.fern2 ?? pal.moss ?? pal.leaf;
  const d = plantPiece('fern', seed, { main, accent, size });
  const { data, add, r } = start(seed + 500, name ?? 'Fern', { cat: 'Ferns', main, accent });
  for (const s of d.shapes) add({ ...s, id: undefined });
  data.shapes.forEach((s, i) => (s.id = `s${i + 1}`));
  for (const a of [-165, -15]) add({ name: 'Low frond', type: 'path', pts: ribbonOf(spine(0, -1, 13, a, a < -90 ? 25 : -25, 5), 4, 0.6), sharp: [5], ramp: accent, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), cast: 0.25 });
  if (season === 'spring') for (const x of [-4, 5]) add({ name: 'Fiddlehead', type: 'line', pts: loop(x, -14, 2.4, 2.4, 10, 0, 0.8).concat([[x + 2.4, -6]]), ramp: pal.fresh ?? main, tone: 1, w: 1.6 });
  if (season === 'winter') snowMound(add, r, 0, 30, pal.snow ?? 'sky', 3);
  else footTuft(add, r, 0, 12, 6, pal.moss ?? pal.leaf, { tone: 0.8 });
  data.contact = { w: 28, a: 0.24 };
  return finish(data, { season, moves: { kind: 'bend', amp: 5, stiff: 0.5 } });
}
// Big heart-shaped leaves on long stalks (an elephant-ear plant): each leaf lit, its veins, its edge rolled; `glow`
// gives its veins a soft light (enchanted).
export function bigLeaves(seed, { pal, n, season = 'all', name, glow = false } = {}) {
  const ramp = season === 'autumn' ? pal.autumn : pal.bigLeaf ?? pal.leaf;
  const { data, add, r } = start(seed, name ?? 'Elephant ears', { cat: 'Plants', main: ramp, accent: pal.vein ?? ramp });
  const count = n ?? r.int(3, 4);
  const items = Array.from({ length: count }, (_, k) => ({ a: -90 + (k - (count - 1) / 2) * r.range(24, 32), L: r.range(26, 36) * (1 - abs(k - (count - 1) / 2) * 0.1), k }));
  items.sort((p, q) => abs(q.a + 90) - abs(p.a + 90));
  for (const it of items) {
    const sp = spine(0, 0, it.L, it.a, (it.a + 90) * 0.6, 5);
    add({ name: 'Stalk', type: 'path', pts: ribbonOf(sp, 2.4, 1.6), ramp, tone: 1.4, shade: 0.5, rim: 0.3 });
    const [tx, ty] = sp[5];
    const dir = Math.atan2(ty - sp[4][1], tx - sp[4][0]) / DEG;
    const len = r.range(16, 20);
    const ang = dir + (it.a < -90 ? -50 : it.a > -90 ? 50 : 70);
    const c = cos(ang * DEG);
    const s = sin(ang * DEG);
    const P = (u, v) => [tx + c * u - s * v, ty + s * u + c * v];
    const pts = [P(0, 0), P(-2, -len * 0.3), P(len * 0.2, -len * 0.48), P(len * 0.62, -len * 0.4), P(len, 0), P(len * 0.62, len * 0.4), P(len * 0.2, len * 0.48), P(-2, len * 0.3)];
    const lf = add({ name: 'Big leaf', type: 'path', pts, sharp: [0, 4], ramp, tone: 0.75 + (it.k % 2) * 0.25, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.45 });
    add({ name: 'Midrib', type: 'line', pts: [P(0, 0), P(len * 0.5, 0), P(len * 0.92, 0)], ramp: glow ? pal.vein ?? ramp : ramp, tone: glow ? 0.2 : 2.4, w: 1, clip: lf.id });
    for (const v of [-1, 1]) add({ name: 'Vein', type: 'line', pts: [P(len * 0.3, 0), P(len * 0.48, v * len * 0.26)], ramp: glow ? pal.vein ?? ramp : ramp, tone: glow ? 0.3 : 2.4, w: 0.7, clip: lf.id });
  }
  if (season === 'winter') snowMound(add, r, 0, 30, pal.snow ?? 'sky', 3);
  else footTuft(add, r, 0, 14, 7, pal.moss ?? pal.leaf, { tone: 0.8 });
  data.contact = { w: 34, a: 0.26 };
  return finish(data, { season, moves: { kind: 'bend', amp: 4, stiff: 0.6 } });
}
