// The Towns and homes pack's drawing kit (docs/library.md, "Themes", pack 6): the shapes, materials and shared
// bits the pack's sixteen themes draft their props from (planks, posts, knobs, window glass lit at night,
// curtains, flower boxes, potted plants, books, jars, baskets, bunting, snow on what's outdoors). kithome.js has
// the outdoor families (cottages, shop fronts, wells, stalls, barns...), kitroom.js the indoor ones (walls,
// floors, windows, doors, furniture), kitbg.js the backgrounds, kitfx.js the effects. Every family is a pure
// function of its seed (the studio's seeded random, never Math.random) and draws in the studio's piece format,
// painted by the game's own painter (render/roompieces/made.js): soft round shapes, one light from the upper
// left, cool shade and warm light, rim and gloss where they help, textures inside, cast shadows on what's under,
// soft own-colour ink on the silhouette only. Cute and lived-in, never gross: no eye-like spots, no clusters of
// little dots, sparkles not specks. It lives in the village's folder because the pack's session owns only its
// theme folders; the other fifteen towns themes import it from here. Plants borrow the greens pack's kit (its
// blooms, leaves and trees), so a flower box blooms like the meadow does.
import { seeded, bench, leafPts, lumpPts, unionPts, DEG, r1 } from '../../../render/roompieces/nature.js';
import { rampOf, hsl, familyNotes } from '../../../../tools/studio/core/palettes.js';
import { bloom, leaf, rosette, snowOn, snowMound, footTuft, litter } from '../meadow/kit.js';

export { seeded, leafPts, lumpPts, unionPts, DEG, r1, bloom, leaf, rosette, snowOn, snowMound, footTuft, litter };
export const TAU = Math.PI * 2;
const { cos, sin, abs, min, max, PI, round, hypot } = Math;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// A seed for a shape's own texture.
export const sd = (r) => r.int(1, 99);

// ---------- palettes ----------
// A theme's ramps the Colours tool's way (tools/studio/core/palettes.js rampOf): each from a colour, lit warm and
// shaded cool, its deepest step a soft ink. `spec` is { role: '#hex' | [h, s, l] }; ramps are named <prefix>_<role>.
export function paletteOf(prefix, spec) {
  const out = {};
  for (const [role, c] of Object.entries(spec)) {
    const [h, s, l] = typeof c === 'string' ? hsl(c) : c;
    out[`${prefix}_${role}`] = rampOf(h, max(0.2, min(0.85, s)), l);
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
// Points round part of an ellipse, from a0 to a1 degrees (0 right, 90 down, -90 up).
export const arcPts = (cx, cy, rx, ry, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + ((a1 - a0) * i) / n) * DEG;
  return [cx + cos(a) * rx, cy + sin(a) * ry];
});
// A closed loop of points round an ellipse, for a 'line' shape (a ring, a rim).
export const loop = (cx, cy, rx, ry, n = 20) => arcPts(cx, cy, rx, ry, 0, 360, n);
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
// A closed outline round a spine, w0 wide at its start and w1 at its end; `bulge` swells its middle.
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
// A rounded box's outline (straight sides, corners rounded by `rad`): draw it with soft: false.
export function rrect(x0, y0, x1, y1, rad = 1.5) {
  const rr = max(0, min(rad, (x1 - x0) / 2, (y1 - y0) / 2));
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
// A box with a round top (a door, an arched window): straight sides from y1 up to where the arch starts, then a
// half ellipse `ah` tall over its width. Draw with soft: false.
export function archRect(x0, y0, x1, y1, ah, rad = 1) {
  const cx = (x0 + x1) / 2;
  const rx = (x1 - x0) / 2;
  const top = y0 + ah;
  const out = [[x0 + rad, y1], [x0, y1 - rad], [x0, top]];
  out.push(...arcPts(cx, top, rx, ah, 180, 360, 12).slice(1, -1));
  out.push([x1, top], [x1, y1 - rad], [x1 - rad, y1]);
  return out;
}
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const turn = (pts, deg, ox = 0, oy = 0) => {
  const c = cos(deg * DEG);
  const s = sin(deg * DEG);
  return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
};
export const flipX = (pts) => pts.map(([x, y]) => [-x, y]);
export const scale = (pts, kx, ky = kx, ox = 0, oy = 0) => pts.map(([x, y]) => [ox + (x - ox) * kx, oy + (y - oy) * ky]);
// A hanging line from (x0, y0) to (x1, y1) sagging `dip` in the middle, n+1 points.
export const sag = (x0, y0, x1, y1, dip, n = 10) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  return [lerp(x0, x1, t), lerp(y0, y1, t) + dip * 4 * t * (1 - t)];
});
// Where a sagging line is at x (for hanging things along it).
export const sagAt = (x0, y0, x1, y1, dip, x) => {
  const t = clamp((x - x0) / (x1 - x0 || 1), 0, 1);
  return lerp(y0, y1, t) + dip * 4 * t * (1 - t);
};
// A scalloped lower edge from x1 back to x0 at y (an awning's hem, a valance): `n` round scallops `depth` deep.
export function scallops(x0, x1, y, n, depth) {
  const out = [];
  const w = (x1 - x0) / n;
  for (let i = n - 1; i >= 0; i--) {
    const a = x0 + (i + 1) * w;
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      out.push([a - t * w, y + sin(PI * t) * depth]);
    }
  }
  return out;
}
// A soft five-pointed star (a nursery star, a toy, a sign): its outline, points rounded by the painter.
export function starPts(cx, cy, ro, ri = ro * 0.5, n = 5, rot = -90) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + (i * 180) / n) * DEG;
    const d = i % 2 ? ri : ro;
    out.push([cx + cos(a) * d, cy + sin(a) * d]);
  }
  return out;
}
// A heart (a shutter's cut-out, a cushion, a sign), point down.
export function heartPts(cx, cy, w, h = w * 0.9) {
  const out = [];
  for (let i = 0; i <= 24; i++) {
    const t = (i / 24) * TAU;
    const x = 16 * sin(t) ** 3;
    const y = -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t));
    out.push([cx + (x / 32) * w, cy + (y / 30) * h]);
  }
  return out.slice(0, -1);
}
// A crescent moon (a night light, a mobile, a sign).
export function moonPts(cx, cy, R, k = 0.62, rot = -20) {
  const out = [];
  for (let i = 0; i <= 14; i++) out.push([cos((-90 + (i / 14) * 180) * DEG) * R, sin((-90 + (i / 14) * 180) * DEG) * R]);
  for (let i = 13; i >= 1; i--) out.push([cos((-90 + (i / 14) * 180) * DEG) * R * k - R * 0.22, sin((-90 + (i / 14) * 180) * DEG) * R * 0.92]);
  return turn(out.map(([x, y]) => [cx - x, cy + y]), rot, cx, cy);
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
export function start(seed, name, { cat = 'Town', rests = 'floor', layer = 'mid', main, accent, light = -116 } = {}) {
  const { data, add } = bench({ name, cat, rests, layer, main, accent, light });
  return { data, add, r: seeded(seed) };
}
// Its library fields: its size [w, h] in game px, how detailed (its shape count), and anything else given.
export function finish(data, extra = {}) {
  const pts = data.shapes.flatMap(cornersOf);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  data.size = [round(max(...xs) - min(...xs)), round(max(...ys) - min(...ys))];
  data.detail = data.shapes.length;
  for (const [k, v] of Object.entries(extra)) if (v !== undefined) data[k] = v;
  return data;
}
// A light it gives (its glow, for the room's light pass and the night look).
export const glowAt = (x, y, rad, c = '#ffd890', k = 0.5, flicker = 0) => ({ x: r1(x), y: r1(y), r: rad, c, k, ...(flicker ? { flicker } : {}) });
export const LIT = '#ffe2a0';
export const LIT_HOT = '#fff4d8';

// ---------- materials ----------
// A plank (a board seen face on): its grain, a soft top light.
export function plank(add, r, x0, y0, x1, y1, ramp, { tone = 1, rad = 1, cast = 0, name = 'Plank', clip, shade = 0.55, rim = 0.4, texture = 'grain', gloss } = {}) {
  return add({ name, type: 'path', pts: rrect(x0, y0, x1, y1, rad), soft: false, ramp, tone, shade, rim, gloss, texture, seed: texture ? r.int(1, 99) : undefined, cast, clip });
}
// A soft rounded box (a cushion, a cabinet body, a sign board): no texture unless asked.
export function block(add, x0, y0, x1, y1, ramp, { rad = 2, tone = 1, shade = 0.55, rim = 0.4, gloss, cast = 0, name = 'Box', clip, texture, seed, alpha, outline } = {}) {
  return add({ name, type: 'path', pts: rrect(x0, y0, x1, y1, rad), soft: false, ramp, tone, shade, rim, gloss, cast, clip, texture, seed, alpha, outline });
}
// A round post (a peg, a pole, a leg), its top rounded, pointed or flat.
export function post(add, r, x, w, h, ramp, { top = 'round', tone = 1.1, cast = 0, name = 'Post', y0 = 0, texture = 'grain', rim = 0.45 } = {}) {
  const pts = top === 'point'
    ? [[x - w / 2, y0], [x - w / 2, y0 - h + w * 0.6], [x, y0 - h], [x + w / 2, y0 - h + w * 0.6], [x + w / 2, y0]]
    : top === 'flat'
      ? [[x - w / 2, y0], [x - w / 2, y0 - h], [x + w / 2, y0 - h], [x + w / 2, y0]]
      : [[x - w / 2, y0], [x - w / 2, y0 - h + w * 0.45], [x - w * 0.3, y0 - h + w * 0.08], [x, y0 - h], [x + w * 0.3, y0 - h + w * 0.08], [x + w / 2, y0 - h + w * 0.45], [x + w / 2, y0]];
  return add({ name, type: 'path', pts, sharp: top === 'point' ? [0, 2, 4] : top === 'flat' ? [0, 1, 2, 3] : [0, pts.length - 1], soft: top !== 'flat', ramp, tone, shade: 0.6, rim, texture, seed: texture ? r.int(1, 99) : undefined, cast });
}
// A leg that tapers to its foot (a table's, a chair's), from y0 down to the floor.
export function leg(add, r, x, y0, w, ramp, { tone = 1.2, foot = 0.75, turned = false, name = 'Leg', cast = 0.3 } = {}) {
  const h = -y0;
  const pts = turned
    ? [[x - w / 2, y0], [x - w * 0.36, y0 + h * 0.2], [x - w * 0.55, y0 + h * 0.32], [x - w * 0.3, y0 + h * 0.45], [x - w * foot * 0.5, -0.2], [x + w * foot * 0.5, -0.2], [x + w * 0.3, y0 + h * 0.45], [x + w * 0.55, y0 + h * 0.32], [x + w * 0.36, y0 + h * 0.2], [x + w / 2, y0]]
    : [[x - w / 2, y0], [x - w * foot * 0.5, -0.2], [x + w * foot * 0.5, -0.2], [x + w / 2, y0]];
  return add({ name, type: 'path', pts, sharp: turned ? [0, 4, 5, 9] : [0, 1, 2, 3], soft: !turned ? false : undefined, ramp, tone, shade: 0.6, rim: 0.4, texture: 'grain', seed: r.int(1, 99), cast });
}
// A nail head, a rivet (a small soft round, its glint).
export const nail = (add, x, y, ramp = 'iron', rr = 0.9) => add({ name: 'Nail', type: 'ellipse', e: { cx: x, cy: y, rx: rr, ry: rr }, ramp, tone: 1.3, shade: 0.4, gloss: 0.6, outline: false });
// A knob or a handle (round, glossy).
export const knob = (add, x, y, rr, ramp = 'brass', { cast = 0.4, name = 'Knob' } = {}) => add({ name, type: 'ellipse', e: { cx: x, cy: y, rx: rr, ry: rr }, ramp, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.7, cast });
// A soft line (a seam, a groove, a string).
export const seam = (add, pts, ramp, { tone = 2.8, w = 0.7, clip, name = 'Seam', taper = false, alpha } = {}) => add({ name, type: 'line', pts, ramp, tone, w, clip, taper, alpha });
// A soft shade laid inside a shape (the shadow under a lip, a foot shade), no ink.
export const shadeIn = (add, pts, ramp, clip, { tone = 3, alpha = 0.35, blur = 1, name = 'Shade' } = {}) => add({ name, type: 'path', pts, ramp, tone, shade: 0, alpha, outline: false, blur, clip });
// A soft glint (a gloss streak on glass or glaze).
export const glint = (add, x0, y0, x1, y1, clip, { w = 1.2, alpha = 0.7, name = 'Glint' } = {}) => add({ name, type: 'line', pts: [[x0, y0], [x1, y1]], color: '#ffffff', w, alpha, clip, taper: true });

// ---------- window glass ----------
// Glass in a frame's opening (a box or an arch): a cool sky in it by day with a soft streak of light; warm and
// glowing at night, a curtain's soft shape inside. Returns the glass shape.
export function glassIn(add, pts, { night = false, glass = 'sky', curtain, tone = 0.7, name = 'Glass' } = {}) {
  if (night) {
    const g = add({ name: `${name} (lit)`, type: 'path', pts, soft: false, ramp: 'butter', tone: 0.15, shade: 0.25, rim: 0.2, gloss: 0.5 });
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)];
    add({ name: 'Lamp glow', type: 'ellipse', e: { cx: (x0 + x1) / 2, cy: lerp(y0, y1, 0.62), rx: (x1 - x0) * 0.42, ry: (y1 - y0) * 0.36 }, color: LIT_HOT, flat: true, alpha: 0.85, outline: false, blur: 1.6, clip: g.id });
    if (curtain) add({ name: 'Curtain (lit from behind)', type: 'path', pts: [[x0 - 1, y0 - 1], [x1 + 1, y0 - 1], [x1 + 1, lerp(y0, y1, 0.3)], ...scallops(x0 - 1, x1 + 1, lerp(y0, y1, 0.3), max(2, round((x1 - x0) / 6)), 2.2)], ramp: curtain, tone: 0.9, shade: 0.3, alpha: 0.8, outline: false, clip: g.id });
    return g;
  }
  const g = add({ name, type: 'path', pts, soft: false, ramp: glass, tone, shade: 0.5, rim: 0.3, gloss: 0.45 });
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)];
  if (curtain) add({ name: 'Curtain', type: 'path', pts: [[x0 - 1, y0 - 1], [x1 + 1, y0 - 1], [x1 + 1, lerp(y0, y1, 0.28)], ...scallops(x0 - 1, x1 + 1, lerp(y0, y1, 0.28), max(2, round((x1 - x0) / 6)), 2.2)], ramp: curtain, tone: 1, shade: 0.45, rim: 0.3, outline: false, clip: g.id, cast: 0.3 });
  add({ name: 'Streak of light', type: 'path', pts: [[lerp(x0, x1, 0.18), y1], [lerp(x0, x1, 0.42), y1], [lerp(x0, x1, 0.86), y0], [lerp(x0, x1, 0.62), y0]], color: '#ffffff', flat: true, alpha: 0.32, outline: false, clip: g.id });
  return g;
}

// ---------- shared outdoor and indoor bits ----------
// Snow lying along an edge (its points left to right): a soft cap, a drip or two.
export const snowCap = (add, r, edge, ramp, o = {}) => snowOn(add, r, edge, { ramp, th: 2.4, drips: 1, ...o });
// A small potted plant (a sill's, a shelf's, a counter's): its pot (`pot` ramp) and a plant of a kind: round (a
// bushy herb), trail (ivy spilling over), bloom (a few flowers), cactus (a chubby one with a flower), sprout
// (two leaves), fern (fronds). Stands on (x, y) (its pot's foot).
export function pottedPlant(add, r, x, y, size, { pot = 'peach', leafR = 'leaf', bloomR = 'rose', kind = 'round', season = 'all', snowR = 'sky' } = {}) {
  const W = 9 * size;
  const H = 8 * size;
  const p = add({ name: 'Pot', type: 'path', pts: [[x - W * 0.36, y], [x - W / 2, y - H * 0.8], [x + W / 2, y - H * 0.8], [x + W * 0.36, y]], sharp: [0, 3], ramp: pot, tone: 1, shade: 0.6, rim: 0.4, gloss: 0.2, cast: 0.35 });
  add({ name: 'Pot rim', type: 'path', pts: rrect(x - W * 0.56, y - H, x + W * 0.56, y - H * 0.72, 1), soft: false, ramp: pot, tone: 0.7, shade: 0.4, rim: 0.5, cast: 0.4 });
  void p;
  const top = y - H;
  if (season === 'winter' && kind !== 'cactus') {
    for (const s of [-1, 1]) leaf(add, x + s, top, 6 * size, 2 * size, s < 0 ? -128 : -52, leafR, { tone: 1.6, rib: false, cast: 0.25 });
    add({ name: 'Snow in the pot', type: 'path', pts: [[x - W * 0.56, top + 0.6], [x - W * 0.3, top - 1.6 * size], [x + W * 0.2, top - 1.8 * size], [x + W * 0.56, top + 0.6]], ramp: snowR, tone: 0.15, shade: 0.4, rim: 0.6, cast: 0.25 });
    return;
  }
  if (kind === 'trail') {
    for (const s of [-1, 1]) {
      const sp = spine(x + s * W * 0.4, top, 9 * size, s < 0 ? 120 : 60, s * -30, 4);
      add({ name: 'Trailing stem', type: 'line', pts: sp, ramp: leafR, tone: 2.4, w: 0.9 });
      for (let k = 1; k < 5; k++) leaf(add, sp[k][0], sp[k][1], 4.2 * size, 1.8 * size, s < 0 ? 160 - k * 10 : 20 + k * 10, leafR, { tone: 0.8 + (k % 2) * 0.3, rib: false, cast: 0.25 });
    }
    for (let k = 0; k < 3; k++) leaf(add, x + (k - 1) * 2.5 * size, top, 5.5 * size, 2.2 * size, -90 + (k - 1) * 35, leafR, { tone: 0.75, rib: false, cast: 0.3 });
  } else if (kind === 'cactus') {
    const c = add({ name: 'Cactus', type: 'path', pts: lumpPts(r, x, top - 5 * size, 3.6 * size, 5.6 * size, 0.04, 12), ramp: leafR, tone: 1, shade: 0.6, rim: 0.45, gloss: 0.15, cast: 0.3 });
    seam(add, [[x, top - 10 * size], [x - 0.4, top - 5 * size], [x, top]], leafR, { tone: 2.4, w: 0.6, clip: c.id });
    add({ name: 'Arm', type: 'path', pts: ribbonOf(spine(x + 3 * size, top - 4 * size, 4 * size, -40, -50, 3), 2.6 * size, 2.2 * size), ramp: leafR, tone: 1.1, shade: 0.55, rim: 0.4, cast: 0.35 });
    bloom(add, r, x - 0.5, top - 10.6 * size, 2.4 * size, 'wild', bloomR, { tone: 0.5, plain: true, cast: 0.3 });
  } else if (kind === 'sprout') {
    add({ name: 'Stem', type: 'line', pts: [[x, top], [x + 0.4, top - 4 * size], [x, top - 7 * size]], ramp: leafR, tone: 2, w: 1.1 });
    leaf(add, x, top - 6 * size, 5.5 * size, 2.6 * size, -150, leafR, { tone: 0.8, rib: true, cast: 0.3 });
    leaf(add, x, top - 6.6 * size, 5.5 * size, 2.6 * size, -30, leafR, { tone: 0.6, rib: true, cast: 0.3 });
  } else if (kind === 'fern') {
    for (let k = 0; k < 5; k++) {
      const a = -90 + (k - 2) * 32;
      const sp = spine(x, top, 10 * size * (1 - abs(k - 2) * 0.12), a, (k - 2) * 14, 4);
      add({ name: 'Frond', type: 'path', pts: ribbonOf(sp, 3.6 * size, 0.6, 1.2 * size), sharp: [4], ramp: leafR, tone: 0.8 + abs(k - 2) * 0.2, shade: 0.55, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
    }
  } else {
    // round (a bushy herb), or bloom (the same with flowers on top)
    const cs = [];
    for (let k = 0; k < 5; k++) cs.push({ x: x + (k - 2) * 2.4 * size, y: top - 4.5 * size - sin((k / 4) * PI) * 3 * size, r: 3.4 * size });
    add({ name: 'Leaves', type: 'path', pts: unionPts(cs, 30, top + 0.5), ramp: leafR, tone: 1, shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd(r), cast: 0.35 });
    if (kind === 'bloom') for (let k = 0; k < 3; k++) bloom(add, r, x + (k - 1) * 3.4 * size, top - 7 * size - (k === 1 ? 2.4 * size : 0), 2.6 * size, 'wild', bloomR, { tone: 0.5, plain: true, cast: 0.35 });
  }
}
// A row of books standing on a shelf (x0..x1 at y): spines of different heights and widths in the given ramps,
// a band on some, one leaning; `stack` lays a few flat instead.
export function books(add, r, x0, x1, y, ramps, { hMax = 13, stack = false } = {}) {
  if (stack) {
    let yy = y;
    const n = r.int(3, 4);
    for (let k = 0; k < n; k++) {
      const w = (x1 - x0) * r.range(0.78, 1);
      const cx = (x0 + x1) / 2 + r.range(-1.5, 1.5);
      const h = r.range(2.6, 3.4);
      const b = block(add, cx - w / 2, yy - h, cx + w / 2, yy, ramps[k % ramps.length], { rad: 0.8, tone: 0.9 + (k % 2) * 0.2, cast: 0.35, name: 'Book' });
      add({ name: 'Pages', type: 'path', pts: rrect(cx + w / 2 - 1.6, yy - h + 0.6, cx + w / 2 - 0.3, yy - 0.6, 0.3), soft: false, ramp: 'paper', tone: 0.4, shade: 0.2, outline: false, clip: b.id });
      yy -= h;
    }
    return yy;
  }
  let x = x0;
  let k = 0;
  while (x < x1 - 2.5) {
    const w = min(x1 - x, r.range(2.6, 4.4));
    const h = hMax * r.range(0.68, 1);
    const lean = k > 0 && r() < 0.14 && x1 - x > 8;
    const ramp = ramps[(k + r.int(0, 1)) % ramps.length];
    const pts = lean ? [[x, y], [x + h * 0.32, y - h * 0.95], [x + h * 0.32 + w, y - h * 0.95 + 0.6], [x + w + 0.4, y]] : rrect(x, y - h, x + w, y, 0.7);
    const b = add({ name: 'Book', type: 'path', pts, soft: false, ramp, tone: 0.8 + (k % 3) * 0.25, shade: 0.55, rim: 0.35, cast: 0.3 });
    if (!lean && h > 7) {
      const by = y - h * r.range(0.62, 0.78);
      add({ name: 'Band', type: 'path', pts: rrect(x - 0.5, by, x + w + 0.5, by + 1.1, 0.2), soft: false, ramp: 'brass', tone: 0.9, shade: 0.3, outline: false, clip: b.id });
    }
    x += lean ? w + h * 0.34 + 0.4 : w + 0.25;
    k++;
  }
  return y - hMax;
}
// A glass jar (sweets, flour, jam, cookies): its glass, what's in it, its lid.
export function jar(add, r, x, y, w, h, { glass = 'sky', fill = 'butter', lid = 'coral', fillTo = 0.65, round: rd = false, label } = {}) {
  const body = rd
    ? add({ name: 'Jar', type: 'path', pts: lumpPts(r, x, y - h * 0.45, w / 2, h * 0.45, 0.01, 16, y), ramp: glass, tone: 0.4, shade: 0.35, rim: 0.4, gloss: 0.6, alpha: 0.9 })
    : add({ name: 'Jar', type: 'path', pts: rrect(x - w / 2, y - h * 0.9, x + w / 2, y, w * 0.22), soft: false, ramp: glass, tone: 0.4, shade: 0.35, rim: 0.4, gloss: 0.6, alpha: 0.9 });
  add({ name: 'In the jar', type: 'path', pts: rrect(x - w / 2 - 1, y - h * 0.9 * fillTo, x + w / 2 + 1, y + 1, 1), soft: false, ramp: fill, tone: 0.9, shade: 0.45, rim: 0.2, texture: fill === 'cream' || fill === 'paper' ? undefined : 'speckle', seed: sd(r), clip: body.id });
  glint(add, x - w * 0.26, y - h * 0.15, x - w * 0.26, y - h * 0.72, body.id, { w: 0.9, alpha: 0.6 });
  if (label) add({ name: 'Label', type: 'path', pts: rrect(x - w * 0.34, y - h * 0.5, x + w * 0.34, y - h * 0.26, 0.6), soft: false, ramp: label, tone: 0.3, shade: 0.3, outline: false, clip: body.id });
  add({ name: 'Lid', type: 'path', pts: rrect(x - w * 0.42, y - h - 1, x + w * 0.42, y - h * 0.86, 1), soft: false, ramp: lid, tone: 0.9, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.35 });
  return body;
}
// A woven basket (a laundry basket, a bread basket, a fruit basket): its body, rim, handle; what's in it is drawn
// by the caller between `under` and `rim` (returns { body, top }).
export function basket(add, r, x, y, w, h, ramp, { handle = true, rimTone = 0.7, flare = 0.12, tone = 1 } = {}) {
  const body = add({ name: 'Basket', type: 'path', pts: [[x - w / 2 * (1 - flare), y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 * (1 - flare), y]], sharp: [0, 3], ramp, tone, shade: 0.6, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.35 });
  const top = y - h;
  return {
    body,
    top,
    rim() {
      add({ name: 'Basket rim', type: 'path', pts: rrect(x - w / 2 - 1, top - 1.2, x + w / 2 + 1, top + 1.6, 1.2), soft: false, ramp, tone: rimTone, shade: 0.4, rim: 0.5, texture: 'weave', seed: sd(r), cast: 0.4 });
      if (handle) add({ name: 'Handle', type: 'path', pts: ribbonOf(arcPts(x, top, w * 0.36, h * 0.9, 180, 360, 10), 1.8, 1.8), ramp, tone: rimTone + 0.2, shade: 0.4, rim: 0.45, texture: 'weave', seed: sd(r) });
    },
  };
}
// Bunting: little flags hanging from a sagging string between (x0, y0) and (x1, y1), in turn through `ramps`.
export function bunting(add, r, x0, y0, x1, y1, dip, ramps, { n = 7, size = 1, shape = 'tri' } = {}) {
  const line = sag(x0, y0, x1, y1, dip, 12);
  add({ name: 'String', type: 'line', pts: line, ramp: 'cream', tone: 2.6, w: 0.7 });
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, (k + 0.5) / n);
    const y = sagAt(x0, y0, x1, y1, dip, x);
    const fw = 3.6 * size;
    const fh = 6 * size;
    const pts = shape === 'round'
      ? [[x - fw, y], [x - fw, y + fh * 0.6], ...arcPts(x, y + fh * 0.6, fw, fh * 0.42, 180, 0, 6).slice(1, -1), [x + fw, y + fh * 0.6], [x + fw, y]]
      : [[x - fw, y], [x, y + fh], [x + fw, y]];
    add({ name: 'Flag', type: 'path', pts, sharp: shape === 'round' ? [0, pts.length - 1] : [0, 1, 2], ramp: ramps[k % ramps.length], tone: 0.8, shade: 0.45, rim: 0.4, cast: 0.25 });
  }
  return line;
}
// A sign's picture (no letters: a picture reads in any language): bread, cup, mug, flower, star, heart, key,
// bed, duck, apple, teapot, scissors-free ribbon bow, a book, a fish-free bowl. Centred on (x, y), r across.
export function signIcon(add, r, x, y, s, kind, ramps) {
  const [a, b] = ramps;
  if (kind === 'bread') {
    const loaf = add({ name: 'Loaf', type: 'path', pts: lumpPts(r, x, y, s * 0.95, s * 0.55, 0.03, 14), ramp: a, tone: 0.8, shade: 0.5, rim: 0.4, gloss: 0.2 });
    for (const dx of [-0.4, 0, 0.4]) seam(add, [[x + dx * s - s * 0.12, y - s * 0.32], [x + dx * s + s * 0.12, y + s * 0.18]], a, { tone: 2.8, w: 0.8, clip: loaf.id });
  } else if (kind === 'cup' || kind === 'mug') {
    add({ name: 'Cup handle', type: 'path', pts: ribbonOf(arcPts(x + s * 0.55, y - s * 0.05, s * 0.32, s * 0.3, -90, 90, 8), s * 0.16, s * 0.16), ramp: a, tone: 1, shade: 0.4 });
    add({ name: 'Cup', type: 'path', pts: kind === 'mug' ? rrect(x - s * 0.6, y - s * 0.6, x + s * 0.55, y + s * 0.55, s * 0.18) : [[x - s * 0.7, y - s * 0.45], [x + s * 0.7, y - s * 0.45], [x + s * 0.45, y + s * 0.4], [x - s * 0.45, y + s * 0.4]], soft: false, ramp: a, tone: 0.6, shade: 0.45, rim: 0.4, gloss: 0.3 });
    if (kind === 'mug') add({ name: 'Froth', type: 'path', pts: unionPts([{ x: x - s * 0.35, y: y - s * 0.62, r: s * 0.25 }, { x, y: y - s * 0.72, r: s * 0.3 }, { x: x + s * 0.32, y: y - s * 0.6, r: s * 0.24 }], 20, y - s * 0.45), ramp: 'cream', tone: 0.2, shade: 0.3, rim: 0.4 });
    else for (const dx of [-0.2, 0.2]) add({ name: 'Steam', type: 'line', pts: [[x + dx * s, y - s * 0.6], [x + dx * s + s * 0.12, y - s * 0.85], [x + dx * s - s * 0.05, y - s * 1.1]], ramp: b, tone: 0.6, w: 0.9, taper: true });
  } else if (kind === 'flower') {
    bloom(add, r, x, y, s * 0.8, 'wild', a, { centre: b, tone: 0.5, plain: true, cast: 0.2 });
  } else if (kind === 'star') {
    add({ name: 'Star', type: 'path', pts: starPts(x, y, s * 0.85, s * 0.42), ramp: a, tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.4 });
  } else if (kind === 'heart') {
    add({ name: 'Heart', type: 'path', pts: heartPts(x, y, s * 1.5, s * 1.35), ramp: a, tone: 0.7, shade: 0.45, rim: 0.4, gloss: 0.4 });
  } else if (kind === 'key') {
    add({ name: 'Key bow', type: 'ellipse', e: { cx: x - s * 0.45, cy: y, rx: s * 0.36, ry: s * 0.36 }, ramp: a, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.4 });
    add({ name: 'Key shaft', type: 'path', pts: [[x - s * 0.15, y - s * 0.1], [x + s * 0.8, y - s * 0.1], [x + s * 0.8, y + s * 0.32], [x + s * 0.62, y + s * 0.32], [x + s * 0.62, y + s * 0.1], [x - s * 0.15, y + s * 0.1]], soft: false, ramp: a, tone: 0.8, shade: 0.4, rim: 0.3 });
  } else if (kind === 'apple') {
    add({ name: 'Apple', type: 'path', pts: unionPts([{ x: x - s * 0.28, y: y + s * 0.05, r: s * 0.52 }, { x: x + s * 0.28, y: y + s * 0.05, r: s * 0.52 }], 24), ramp: a, tone: 0.7, shade: 0.5, rim: 0.4, gloss: 0.6 });
    leaf(add, x + s * 0.05, y - s * 0.45, s * 0.6, s * 0.24, -40, b, { tone: 0.7, rib: false, cast: 0.2 });
  } else if (kind === 'bed') {
    add({ name: 'Bed', type: 'path', pts: rrect(x - s * 0.9, y - s * 0.1, x + s * 0.9, y + s * 0.4, s * 0.1), soft: false, ramp: a, tone: 0.8, shade: 0.4, rim: 0.4 });
    add({ name: 'Pillow', type: 'ellipse', e: { cx: x - s * 0.55, cy: y - s * 0.22, rx: s * 0.32, ry: s * 0.18 }, ramp: b, tone: 0.3, shade: 0.3, rim: 0.4 });
    add({ name: 'Headboard', type: 'path', pts: rrect(x - s * 1, y - s * 0.6, x - s * 0.8, y + s * 0.5, s * 0.08), soft: false, ramp: a, tone: 1.2, shade: 0.4 });
  } else if (kind === 'duck') {
    add({ name: 'Duck body', type: 'path', pts: unionPts([{ x: x + s * 0.1, y: y + s * 0.2, r: s * 0.5 }, { x: x - s * 0.3, y: y + s * 0.25, r: s * 0.4 }], 24, y + s * 0.55), ramp: a, tone: 0.5, shade: 0.45, rim: 0.45, gloss: 0.3 });
    add({ name: 'Duck head', type: 'ellipse', e: { cx: x - s * 0.35, cy: y - s * 0.35, rx: s * 0.32, ry: s * 0.3 }, ramp: a, tone: 0.45, shade: 0.4, rim: 0.45, gloss: 0.3 });
    add({ name: 'Beak', type: 'ellipse', e: { cx: x - s * 0.72, cy: y - s * 0.3, rx: s * 0.18, ry: s * 0.09 }, ramp: b, tone: 0.8, shade: 0.4 });
    add({ name: 'Happy eye', type: 'line', pts: arcPts(x - s * 0.36, y - s * 0.36, s * 0.08, s * 0.07, 200, 340, 4), ramp: 'plum', tone: 3.4, w: 0.8 });
  } else if (kind === 'book') {
    add({ name: 'Book', type: 'path', pts: [[x - s, y - s * 0.4], [x, y - s * 0.2], [x + s, y - s * 0.4], [x + s, y + s * 0.5], [x, y + s * 0.7], [x - s, y + s * 0.5]], soft: false, ramp: a, tone: 0.7, shade: 0.4, rim: 0.4 });
    add({ name: 'Pages', type: 'path', pts: [[x - s * 0.85, y - s * 0.3], [x, y - s * 0.1], [x + s * 0.85, y - s * 0.3], [x + s * 0.85, y + s * 0.36], [x, y + s * 0.56], [x - s * 0.85, y + s * 0.36]], soft: false, ramp: 'paper', tone: 0.3, shade: 0.3, outline: false });
    seam(add, [[x, y - s * 0.1], [x, y + s * 0.56]], a, { tone: 2.6, w: 0.8 });
  } else if (kind === 'bow') {
    for (const sgn of [-1, 1]) add({ name: 'Bow loop', type: 'path', pts: [[x, y], [x + sgn * s * 0.85, y - s * 0.5], [x + sgn * s * 0.95, y + s * 0.3]], ramp: a, tone: 0.7, shade: 0.45, rim: 0.4 });
    for (const sgn of [-1, 1]) add({ name: 'Ribbon tail', type: 'path', pts: [[x, y + s * 0.05], [x + sgn * s * 0.5, y + s * 0.85], [x + sgn * s * 0.25, y + s * 0.9]], sharp: [1, 2], ramp: a, tone: 1, shade: 0.4 });
    add({ name: 'Knot', type: 'ellipse', e: { cx: x, cy: y, rx: s * 0.22, ry: s * 0.24 }, ramp: a, tone: 0.9, shade: 0.4, rim: 0.4 });
  } else if (kind === 'teapot') {
    add({ name: 'Spout', type: 'path', pts: ribbonOf(spine(x + s * 0.5, y + s * 0.15, s * 0.6, -35, -20, 3), s * 0.3, s * 0.14), ramp: a, tone: 0.9, shade: 0.4 });
    add({ name: 'Teapot', type: 'path', pts: lumpPts(r, x, y + s * 0.1, s * 0.62, s * 0.48, 0.02, 14), ramp: a, tone: 0.6, shade: 0.45, rim: 0.45, gloss: 0.4 });
    add({ name: 'Lid knob', type: 'ellipse', e: { cx: x, cy: y - s * 0.42, rx: s * 0.16, ry: s * 0.12 }, ramp: b, tone: 0.8, shade: 0.4 });
  } else if (kind === 'pot') {
    add({ name: 'Pot', type: 'path', pts: rrect(x - s * 0.7, y - s * 0.3, x + s * 0.7, y + s * 0.5, s * 0.2), soft: false, ramp: a, tone: 0.7, shade: 0.45, rim: 0.45, gloss: 0.3 });
    add({ name: 'Lid', type: 'path', pts: [[x - s * 0.78, y - s * 0.3], [x, y - s * 0.62], [x + s * 0.78, y - s * 0.3]], ramp: a, tone: 0.5, shade: 0.4, rim: 0.45 });
  } else {
    add({ name: 'Round', type: 'ellipse', e: { cx: x, cy: y, rx: s * 0.7, ry: s * 0.7 }, ramp: a, tone: 0.7, shade: 0.45, rim: 0.4, gloss: 0.4 });
  }
}
