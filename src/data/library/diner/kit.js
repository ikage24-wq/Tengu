// The food pack's drawing kit (docs/library.md, pack 14 "Food and treats"): what the twelve themes' generators
// (diner, ramen_shop, sushi_bar, pizza_place, ice_cream, bubble_tea, donut_shop, food_trucks, candy_factory,
// chocolate_factory, farmers_market, tea_party) draw with. Shapes in the studio's piece format, painted by the game's
// own painter (render/roompieces/made.js): soft round shapes, one light from the upper left, soft own-colour ink on
// the silhouette only, gloss on anything shiny, sparkles never specks. Food is drawn chubby and glossy, never with
// faces, never as clusters of little dots (pearls, seeds and sprinkles stay few, big and soft). Every draft is a pure
// function of its seed (render/roompieces/nature.js `seeded`, the studio's rngOf), never Math.random. Nothing here
// uses the painter's `mirror` (a mirrored shape can't be moved into a background layer): symmetric outlines are
// built whole.
import { bench, seeded, r1, DEG, unionPts, lumpPts, leafPts } from '../../../render/roompieces/nature.js';
import { madeBox } from '../../../render/roompieces/made.js';
import { letters, lettersWidth } from '../../../render/roompieces/paint.js';

export { seeded, r1, DEG, unionPts, lumpPts, leafPts, lettersWidth };

// (a name's own number, so each family's seeds draw their own numbers)
export function hashStr(s) {
  let h = 2166136261;
  for (const ch of String(s)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100000;
}

// ---------- families ----------
// Settings from a family's `spec` ([min, max] numbers, or a list to pick from), drawn from a seed.
export function paramsFrom(spec, r) {
  const q = {};
  for (const [k, s] of Object.entries(spec ?? {})) {
    if (Array.isArray(s) && s.length === 2 && typeof s[0] === 'number' && typeof s[1] === 'number') q[k] = Math.round(r.range(s[0], s[1]) * 100) / 100;
    else if (Array.isArray(s) && s.length) q[k] = r.pick(s);
  }
  return q;
}
// A family of props (the Library tool's way: core/library.js draftOne): draft(seed) a new one, draft(seed, params)
// from given settings, draft(seed, params, { season } | { time: 'night' }) its season or night look. `draw(k)` draws
// into k = { r, rv, add, q, seed, season, time, night, data } (q: its settings; rv: a second random for touches only a
// variant has, so a season or a night look never shifts the shapes the plain one has) and returns its extras:
// { name, tags, moves, glow, contact, hint, rests, layer, mount }.
export function family(theme, id, name, cat, tags, draw, o = {}) {
  return {
    id,
    name,
    kind: 'prop',
    cat,
    tags,
    spec: o.spec ?? null,
    seasons: o.seasons ?? [],
    night: Boolean(o.night),
    draft(seed, params = null, opts = null) {
      const season = opts?.season ?? 'all';
      const time = opts?.time ?? null;
      const h = hashStr(`${theme}/${id}`);
      const q = { ...paramsFrom(o.spec, seeded(seed * 7 + h)), ...(params && typeof params === 'object' ? params : {}) };
      const r = seeded(seed * 131 + h);
      const rv = seeded(seed * 977 + h + 5);
      const { data, add } = bench({ name, cat, rests: o.rests ?? 'floor', layer: o.layer ?? 'mid', main: o.main, accent: o.accent, light: -115 });
      const ex = draw({ r, rv, add, q, seed, season, time, night: time === 'night', theme, data }) ?? {};
      return finish(data, { theme, id, name, cat, tags, seed, season, time, ex, o, q });
    },
  };
}
function finish(data, { theme, id, name, cat, tags, seed, season, time, ex, o, q }) {
  const variant = season !== 'all' ? season : time ?? null;
  if (ex.contact !== undefined) data.contact = ex.contact;
  else if ((ex.rests ?? o.rests ?? 'floor') === 'floor') {
    const [a, , b] = madeBox(data);
    data.contact = { x: r1((a + b) / 2), w: r1((b - a) * 0.9), a: 0.3 };
  }
  if (ex.glow?.length) data.glow = ex.glow.map((g) => ({ ...g, x: r1(g.x), y: r1(g.y) }));
  const [x0, y0, x1, y1] = madeBox(data);
  const pid = `${theme}_${id}_${seed}`;
  const out = {
    id: variant ? `${pid}_${variant}` : pid,
    name: ex.name ?? name,
    theme,
    family: id,
    seed,
    cat,
    tags: [...new Set([...tags, ...(ex.tags ?? []), ...(season !== 'all' ? [season] : []), ...(time ? [time] : [])])],
    season,
  };
  if (variant) out.variantOf = pid;
  if (time) out.time = time;
  out.size = [Math.round(x1 - x0), Math.round(y1 - y0)];
  out.detail = data.shapes.length;
  out.rests = ex.rests ?? o.rests ?? 'floor';
  out.layer = ex.layer ?? o.layer ?? 'mid';
  if (ex.mount ?? o.mount) out.mount = ex.mount ?? o.mount;
  out.hint = ex.hint ?? `${(ex.name ?? name).toLowerCase()}, ${theme.replace(/_/g, ' ')}`;
  out.main = data.main;
  out.accent = data.accent;
  out.light = data.light;
  if (data.contact) out.contact = data.contact;
  if (data.glow?.length) out.glow = data.glow;
  if (ex.moves) out.moves = ex.moves;
  if (Object.keys(q).length) out.params = q;
  out.shapes = data.shapes;
  return out;
}

// Shapes added through a move: shifted by (dx, dy), scaled by k, flipped left-right (flip), with `extra` laid over
// each (a far layer's flat, inkless fills). Lets a background layer draw a prop's own drawing where it stands.
export function moved(add, dx, dy, k = 1, extra = null, flip = false) {
  const fx = flip ? -1 : 1;
  return (s) => {
    const o = { ...s, ...(extra ?? {}) };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [dx + x * k * fx, dy + y * k]);
    if (o.e) o.e = { ...o.e, cx: dx + o.e.cx * k * fx, cy: dy + o.e.cy * k, rx: o.e.rx * k, ry: o.e.ry * k, ...(o.e.a ? { a: o.e.a * fx } : {}) };
    if (o.w != null) o.w = Math.max(0.5, o.w * k);
    if (o.blur) o.blur *= k;
    return add(o);
  };
}

// A prop's shapes drawn into another picture (a background layer) through `add` (and a move): each a new id, its
// clip kept pointing at its own shape.
export function copyShapes(add, shapes) {
  const map = {};
  for (const s of shapes) {
    const { id, clip, ...rest } = s;
    const o = add({ ...rest, ...(clip && map[clip] ? { clip: map[clip] } : {}) });
    map[id] = o.id;
  }
}

// ---------- geometry ----------
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
// A rounded box's outline (draw with soft: false: its corners are already round).
export function rrect(x0, y0, x1, y1, rad = 2, n = 3) {
  const R = Math.max(0.1, Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2));
  const out = [];
  const corner = (cx, cy, a0) => {
    for (let i = 0; i <= n; i++) {
      const a = (a0 + (90 * i) / n) * DEG;
      out.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
    }
  };
  corner(x0 + R, y0 + R, 180);
  corner(x1 - R, y0 + R, 270);
  corner(x1 - R, y1 - R, 0);
  corner(x0 + R, y1 - R, 90);
  return out;
}
// A box rounded only at its top corners (an arched cabinet, a sign's top), flat at the bottom.
export function archTop(x0, y0, x1, y1, rad, n = 5) {
  const R = Math.min(rad, (x1 - x0) / 2, y1 - y0);
  return [[x0, y1], ...arc(x0 + R, y0 + R, R, R, 180, 270, n), ...arc(x1 - R, y0 + R, R, R, 270, 360, n), [x1, y1]];
}
// Points along an ellipse's arc, a0 to a1 in degrees (0 right, 90 down).
export const arc = (cx, cy, rx, ry, a0, a1, n = 8) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
// A whole outline from its left half (top middle down the left side to the bottom middle), round x = cx.
export function sym(half, cx = 0) {
  return [...half.map(([x, y]) => [cx + x, y]), ...half.slice(1, -1).reverse().map(([x, y]) => [cx - x, y])];
}
// A vessel's outline (a cup, a glass, a tub, a vat): from its top (y0, half-width rt) to its foot (y1, rb), the
// foot's corners rounded `round`, its sides bellied out by `belly`. Open at the top (straight across). soft: false.
export function vessel(cx, y0, y1, rt, rb, { round = 2, belly = 0, n = 6 } = {}) {
  const rr = Math.max(0.2, Math.min(round, rb * 0.9, (y1 - y0) * 0.45));
  const side = (sg) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const w = rt + (rb - rt) * t + belly * Math.sin(Math.PI * t);
    return [cx + sg * w, y0 + (y1 - rr - y0) * t];
  });
  const L = side(-1);
  const R = side(1).reverse();
  const bl = arc(cx - rb + rr, y1 - rr, rr, rr, 180, 90, 3).slice(1);
  const br = arc(cx + rb - rr, y1 - rr, rr, rr, 90, 0, 3).slice(0, -1);
  return [...L, ...bl, ...br, ...R];
}
// An upper half dome (a lid, a cloche, a scoop's top): from (cx - rx, y) over the top to (cx + rx, y), flat under.
export const domePts = (cx, y, rx, ry, n = 10) => arc(cx, y, rx, ry, 180, 360, n);
// A lower half bowl: from (cx - rx, y) down round the bottom to (cx + rx, y), flat across the top.
export const bowlPts = (cx, y, rx, ry, n = 10) => arc(cx, y, rx, ry, 180, 0, n);
// A scalloped edge from x0 to x1 at y (n scallops `d` deep, hanging down): an awning's hem, a doily, icing.
export function scallops(x0, x1, y, n, d) {
  const out = [];
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) out.push(...arc(x0 + w * (i + 0.5), y, w / 2, d, 180, 0, 6).slice(i ? 1 : 0));
  return out;
}
// A dripping edge from x0 to x1 at y: drips of different lengths (icing, syrup, chocolate), round at the tips.
export function drips(r, x0, x1, y, n, len, { min = 0.25, w = null } = {}) {
  const out = [[x0, y]];
  const span = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const c = x0 + span * (i + 0.5) + r.range(-0.18, 0.18) * span;
    const dw = (w ?? span * 0.42) * r.range(0.75, 1.1);
    const L = len * r.range(min, 1);
    out.push([c - dw * 1.3, y + 0.4], [c - dw * 0.62, y + L * 0.55], ...arc(c, y + L - dw * 0.55, dw * 0.62, dw * 0.62, 180, 0, 4), [c + dw * 0.62, y + L * 0.55], [c + dw * 1.3, y + 0.4]);
  }
  out.push([x1, y]);
  return out;
}
// The outline round a thick line (a straw, a handle, a pipe, a stem): widths r0 to r1 along it, round ends.
export function tube(line, r0, r1 = r0, { cap0 = true, cap1 = true } = {}) {
  const n = line.length;
  const Ls = [];
  const Rs = [];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1;
    dx /= d;
    dy /= d;
    const w = r0 + (r1 - r0) * (i / Math.max(1, n - 1));
    Ls.push([line[i][0] - dy * w, line[i][1] + dx * w]);
    Rs.push([line[i][0] + dy * w, line[i][1] - dx * w]);
  }
  const cap = (i, j, w) => {
    const a = line[i];
    const b = line[j];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    const t = [(a[0] - b[0]) / d, (a[1] - b[1]) / d];
    const nl = [-t[1], t[0]];
    return [60, 25, 0, -25, -60].map((ph) => [a[0] + w * (Math.cos(ph * DEG) * t[0] + Math.sin(ph * DEG) * nl[0]), a[1] + w * (Math.cos(ph * DEG) * t[1] + Math.sin(ph * DEG) * nl[1])]);
  };
  const out = [...Ls];
  if (cap1) out.push(...cap(n - 1, n - 2, r1));
  out.push(...Rs.reverse());
  if (cap0) out.push(...cap(0, 1, r0));
  return out;
}
// A smooth line through a few points (Catmull-Rom, `k` points between each pair).
export function smooth(pts, k = 4) {
  if (pts.length < 3) return pts;
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
// A sagging line between two points (a wire, a garland), `sag` px at its middle.
export function sag([x0, y0], [x1, y1], s, n = 10) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + s * 4 * t * (1 - t)];
  });
}
// A star with n points (soft: false).
export function starPts(x, y, R, k = 0.48, n = 5, rot = -90) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (rot + (i * 180) / n) * DEG;
    const d = i % 2 ? R * k : R;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  });
}
// A four-pointed sparkle (soft: false).
export function sparklePts(x, y, s, thin = 0.3) {
  const t = s * thin;
  return [[x, y - s], [x + t, y - t], [x + s, y], [x + t, y + t], [x, y + s], [x - t, y + t], [x - s, y], [x - t, y - t]];
}
// A chubby heart round (x, y), r across its lobes.
export function heartPts(x, y, r) {
  return [[x, y + r * 0.95], [x - r * 0.55, y + r * 0.45], [x - r, y - r * 0.05], [x - r * 0.85, y - r * 0.62], [x - r * 0.42, y - r * 0.8], [x, y - r * 0.42], [x + r * 0.42, y - r * 0.8], [x + r * 0.85, y - r * 0.62], [x + r, y - r * 0.05], [x + r * 0.55, y + r * 0.45]];
}
// A flat ellipse ring as a line (a foot ring, a rim): its points round, closed.
export const ringLine = (cx, cy, rx, ry, n = 18) => arc(cx, cy, rx, ry, 0, 360, n);
// A wavy line across from x0 to x1 at y (`amp` high, `waves` bumps): a noodle, a ribbon, a frosting swirl.
export function wavy(x0, x1, y, amp, waves, n = 16, ph = 0) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [x0 + (x1 - x0) * t, y + Math.sin(ph + t * Math.PI * 2 * waves) * amp];
  });
}

// ---------- materials (how each paints: the painter's tone, shade, rim, gloss, texture) ----------
export const MAT = {
  vinyl: { tone: 1, shade: 0.6, rim: 0.45, gloss: 0.45 },
  chrome: { tone: 0.6, shade: 0.75, rim: 0.65, gloss: 0.75 },
  enamel: { tone: 0.8, shade: 0.5, rim: 0.45, gloss: 0.35 },
  wood: { tone: 1.2, shade: 0.55, rim: 0.3, gloss: 0.05, texture: 'grain' },
  paint: { tone: 1, shade: 0.5, rim: 0.35, gloss: 0.15 },
  glass: { tone: 0.2, shade: 0.25, rim: 0.55, gloss: 0.75, alpha: 0.55 },
  cloth: { tone: 1, shade: 0.5, rim: 0.25, texture: 'folds' },
  paper: { tone: 0.5, shade: 0.35, rim: 0.2 },
  food: { tone: 1, shade: 0.55, rim: 0.4, gloss: 0.25 },
  glaze: { tone: 0.8, shade: 0.45, rim: 0.5, gloss: 0.6 },
  cream: { tone: 0.3, shade: 0.4, rim: 0.4, gloss: 0.2 },
  flat: { flat: true, shade: 0, outline: false },
};
// A style: a material's settings with the shape's own laid over.
export const M = (mat, o = {}) => ({ ...MAT[mat], ...o });

// ---------- painting helpers (each adds its shapes through `add` and returns the main one) ----------
export const box = (add, x0, y0, x1, y1, o = {}) => {
  const { rad = 2, ...st } = o;
  return add({ name: 'Box', type: 'path', soft: false, pts: rrect(x0, y0, x1, y1, rad), tone: 1, shade: 0.55, rim: 0.35, ...st });
};
export const oval = (add, cx, cy, rx, ry, o = {}) => {
  const { a, ...st } = o;
  return add({ name: 'Round', type: 'ellipse', e: { cx, cy, rx, ry, ...(a ? { a } : {}) }, tone: 1, shade: 0.5, rim: 0.35, ...st });
};
export const line = (add, pts, o = {}) => add({ name: 'Line', type: 'line', pts, w: 1, tone: 3, ...o });
export const shape = (add, pts, o = {}) => add({ name: 'Shape', type: 'path', pts, tone: 1, shade: 0.5, rim: 0.35, ...o });
export const hard = (add, pts, o = {}) => add({ name: 'Shape', type: 'path', soft: false, pts, tone: 1, shade: 0.5, rim: 0.35, ...o });
// A soft shine streak on something glossy (a light curved stroke, no ink).
export const shine = (add, pts, o = {}) => add({ name: 'Shine', type: 'line', pts, w: 1.2, color: '#fffdf6', alpha: 0.7, taper: true, ...o });
// A soft shadow lying on what's under (an item on a counter, a pot on a shelf).
export const softShadow = (add, cx, cy, rx, ry, o = {}) => add({ name: 'Shadow', type: 'ellipse', e: { cx, cy, rx, ry }, color: '#5a4660', flat: true, shade: 0, outline: false, alpha: 0.22, blur: 1.2, ...o });

// Words as hand-painted strokes (the game's own sign lettering, render/roompieces/paint.js letters): each stroke a
// line shape, `size` tall, centred on x unless `align` says. Returns its width.
export function words(add, text, x, y, size, o = {}) {
  const strokes = [];
  const w = letters({ stroke: (pts, col, lw) => strokes.push({ pts, lw }) }, text, x, y, size, '#000000', { w: o.w ?? null, track: o.track ?? 0.18, align: o.align ?? 'center', wobble: o.wobble ?? 0.03, seed: o.seed ?? 3 });
  const { name = 'Letter', w: _w, track, align, wobble, seed, ...st } = o;
  for (const s of strokes) add({ name, type: 'line', soft: false, pts: s.pts.map(([px, py]) => [r1(px), r1(py)]), w: s.lw, tone: 3, ...st });
  return w;
}
// Neon tube writing: a soft glow under a bright core, both strokes of the words. Lit at night (`on`), a pale tube
// by day. Returns the glows for the piece's light: [{ x, y, r, c, k, flicker }].
export function neonWords(add, text, x, y, size, col, on, o = {}) {
  const lw = o.w ?? Math.max(0.9, size * 0.16);
  words(add, text, x, y, size, { name: 'Neon glow', color: col, w: lw * (on ? 3 : 2.2), alpha: on ? 0.45 : 0.18, blur: on ? 1.4 : 0.8, track: o.track, align: o.align, seed: o.seed });
  words(add, text, x, y, size, { name: 'Neon tube', color: on ? mixHex(col, '#ffffff', 0.55) : mixHex(col, '#fff4f0', 0.35), w: lw, track: o.track, align: o.align, seed: o.seed });
  const wd = lettersWidth(text, size, o.track ?? 0.18);
  const cx = (o.align ?? 'center') === 'center' ? x : x + wd / 2;
  return on ? [{ x: cx, y: y + size / 2, r: Math.max(40, wd * 1.6), c: col, k: 0.42, flicker: 0.12 }] : [];
}
// A neon tube along a line (an arrow, a star, a border): the same two strokes.
export function neonLine(add, pts, col, on, o = {}) {
  const w = o.w ?? 1.1;
  add({ name: 'Neon glow', type: 'line', pts, color: col, w: w * (on ? 3 : 2.2), alpha: on ? 0.45 : 0.18, blur: on ? 1.4 : 0.8, soft: o.soft });
  return add({ name: o.name ?? 'Neon tube', type: 'line', pts, color: on ? mixHex(col, '#ffffff', 0.55) : mixHex(col, '#fff4f0', 0.35), w, soft: o.soft });
}
export function mixHex(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  const u = Math.max(0, Math.min(1, t));
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * u).toString(16).padStart(2, '0')).join('')}`;
}

// ---------- shared parts ----------
// A glass or cup: its body (y0 top, y1 foot), its contents to `fill` (0..1 of its height) in `liquid`, the rim, a
// shine. Glass is see-through (`glass`: true) or a solid cup. Returns { body, rimY, top }.
export function cup(add, cx, y0, y1, rt, rb, o = {}) {
  const { ramp = 'main', liquid = null, fill = 0.8, glass = false, belly = 0, round = 2, bands = [], tone = 1 } = o;
  const H = y1 - y0;
  const body = hard(add, vessel(cx, y0, y1, rt, rb, { round, belly }), glass ? { name: 'Glass', ramp, ...MAT.glass, alpha: 0.5 } : { name: 'Cup', ramp, tone, shade: 0.55, rim: 0.45, gloss: 0.3 });
  const ly = y1 - H * fill;
  if (liquid) {
    const lr = rt + (rb - rt) * ((ly - y0) / H);
    hard(add, vessel(cx, ly, y1 - 0.8, lr - 0.6, rb - 0.8, { round: Math.max(0.5, round - 0.5), belly }), { name: 'Drink', ramp: liquid, tone: 1, shade: 0.6, rim: 0.2, gloss: 0.15, clip: body.id, outline: false });
    if (glass) oval(add, cx, ly, lr - 0.6, Math.max(0.8, (lr - 0.6) * 0.22), { name: 'Drink top', ramp: liquid, tone: 0.5, shade: 0.2, rim: 0, gloss: 0.3, clip: body.id, outline: false });
  }
  for (const b of bands) hard(add, rect(cx - rt - rb, y0 + H * b.at - (b.h ?? 2) / 2, cx + rt + rb, y0 + H * b.at + (b.h ?? 2) / 2), { name: b.name ?? 'Band', ramp: b.ramp, tone: b.tone ?? 1, shade: 0.3, rim: 0, gloss: 0.2, clip: body.id, outline: false });
  // the rim: a flat ring across the top
  oval(add, cx, y0, rt, Math.max(0.9, rt * 0.2), { name: 'Rim', ramp: glass ? ramp : ramp, tone: glass ? 0.2 : Math.max(0, tone - 0.4), shade: 0.2, rim: 0.3, gloss: glass ? 0.6 : 0.2, alpha: glass ? 0.7 : 1, outline: !glass });
  shine(add, [[cx - rt * 0.62, y0 + H * 0.2], [cx - rt * 0.68 - (rb - rt) * 0.3, y0 + H * 0.55], [cx - rb * 0.6, y0 + H * 0.82]], { w: Math.max(0.9, rt * 0.14), alpha: glass ? 0.75 : 0.45, clip: body.id });
  return { body, top: y0, ly };
}
// A straw: a striped tube from (x, y) leaning `lean`, `len` long, poking out of a cup.
export function straw(add, x, y, len, lean, ramp, o = {}) {
  const pts = [[x, y], [x + lean * 0.7, y - len * 0.75], [x + lean, y - len]];
  if (o.bend) pts.push([x + lean + o.bend, y - len - Math.abs(o.bend) * 0.5]);
  const s = hard(add, tube(pts, o.r ?? 1.1, o.r ?? 1.1), { name: 'Straw', ramp, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.3 });
  if (o.stripe) for (let i = 1; i < 5; i++) line(add, [[x + lean * (i / 5) - 1.6, y - len * (i / 5) + 1.2], [x + lean * (i / 5) + 1.6, y - len * (i / 5) - 0.4]], { name: 'Straw stripe', ramp: o.stripe, tone: 1.2, w: 0.9, clip: s.id });
  return s;
}
// A cherry on top: a glossy round with a curved stem.
export function cherry(add, x, y, r = 2.4, o = {}) {
  line(add, [[x + 0.2, y - r * 0.6], [x + r * 0.5, y - r * 1.6], [x + r * 1.3, y - r * 2.3]], { name: 'Stem', ramp: o.stem ?? 'leaf', tone: 2.6, w: 0.8 });
  const c = oval(add, x, y, r, r * 0.94, { name: 'Cherry', ramp: o.ramp ?? 'coral', tone: 1.4, shade: 0.6, rim: 0.4, gloss: 0.8, cast: 0.4 });
  shine(add, [[x - r * 0.5, y - r * 0.15], [x - r * 0.2, y - r * 0.55]], { w: 0.8, clip: c.id, alpha: 0.9 });
  return c;
}
// A swirl of whipped cream or soft serve: stacked soft rolls, smaller to a curled tip.
export function swirl(add, cx, y, w, h, ramp, o = {}) {
  const tiers = o.tiers ?? 3;
  let top = null;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const rw = w * (1 - t * 0.55) * 0.5;
    const yy = y - (h * i) / tiers;
    const rh = (h / tiers) * 0.62;
    top = shape(add, [[cx - rw, yy], ...arc(cx - rw * 0.1, yy - rh * 0.5, rw * 0.92, rh * 0.95, 180, 290, 4).slice(1), [cx + rw * 0.4, yy - rh * 1.05], [cx + rw, yy - rh * 0.4], [cx + rw * 0.92, yy + rh * 0.12], [cx, yy + rh * 0.32], [cx - rw * 0.9, yy + rh * 0.12]], { name: i ? 'Swirl' : 'Swirl base', ramp, ...MAT.cream, tone: 0.25 + i * 0.05, cast: i ? 0.35 : 0, edge: 0.25 });
  }
  const tipY = y - h * ((tiers - 1) / tiers) - (h / tiers) * 0.8;
  shape(add, [[cx - w * 0.08, tipY + 1], [cx - w * 0.02, tipY - h * 0.2], [cx + w * 0.12, tipY - h * 0.26], [cx + w * 0.1, tipY - h * 0.12], [cx + w * 0.08, tipY + 1]], { name: 'Swirl tip', ramp, ...MAT.cream, tone: 0.2, cast: 0.3 });
  return top;
}
// A plate seen from the front and a little above: its rim and its well.
export function plate(add, cx, y, rx, o = {}) {
  const ry = rx * (o.flat ?? 0.26);
  const p = oval(add, cx, y, rx, ry, { name: 'Plate', ramp: o.ramp ?? 'cream', tone: 0.4, shade: 0.45, rim: 0.4, gloss: 0.35 });
  oval(add, cx, y - ry * 0.05, rx * 0.68, ry * 0.62, { name: 'Plate well', ramp: o.ramp ?? 'cream', tone: 0.9, shade: 0.3, rim: 0, gloss: 0, outline: false, edge: 0.18 });
  if (o.band) line(add, ringLine(cx, y, rx * 0.86, ry * 0.84), { name: 'Plate band', ramp: o.band, tone: 1.2, w: 0.7, alpha: 0.9 });
  return p;
}
// A bowl: a round belly under a rim ellipse; the inside shows above the rim's far half.
export function bowl(add, cx, y, rx, depth, o = {}) {
  const ry = rx * (o.flat ?? 0.28);
  const foot = box(add, cx - rx * 0.36, y + depth - 1.2, cx + rx * 0.36, y + depth + 1.6, { name: 'Bowl foot', ramp: o.ramp ?? 'main', tone: 1.4, rad: 1, shade: 0.5, rim: 0.2 });
  const b = hard(add, [...arc(cx, y, rx, depth, 180, 0, 12)], { name: 'Bowl', ramp: o.ramp ?? 'main', tone: o.tone ?? 1, shade: 0.6, rim: 0.45, gloss: 0.35 });
  const inside = oval(add, cx, y, rx, ry, { name: 'Bowl inside', ramp: o.inside ?? o.ramp ?? 'main', tone: 1.6, shade: 0.4, rim: 0, gloss: 0, edge: 0.2 });
  return { bowl: b, inside, foot, ry };
}
// A stool: a cushion (or a wooden seat) on a pole and a foot ring, on a round foot.
export function stool(add, cx, h, o = {}) {
  const { seat = 'main', metal = 'chrome', r = 9, wood = false } = o;
  softShadow(add, cx, -0.4, r * 0.8, 1.6);
  oval(add, cx, -1.6, r * 0.62, 1.9, { name: 'Foot', ramp: metal, ...MAT.chrome, tone: 1.2 });
  box(add, cx - 1.5, -h + 3, cx + 1.5, -1.6, { name: 'Pole', ramp: metal, ...MAT.chrome, rad: 1.2 });
  line(add, ringLine(cx, -h * 0.4, r * 0.55, 1.6), { name: 'Foot ring', ramp: metal, tone: 1.4, w: 1.1 });
  const side = box(add, cx - r, -h - 1.5, cx + r, -h + 3.4, { name: wood ? 'Seat' : 'Cushion', ramp: seat, rad: 2.4, ...(wood ? MAT.wood : MAT.vinyl), tone: 1.3 });
  const top = oval(add, cx, -h - 1.5, r, 2.4, { name: wood ? 'Seat top' : 'Cushion top', ramp: seat, ...(wood ? MAT.wood : MAT.vinyl), tone: 0.6, cast: 0 });
  if (!wood) line(add, [[cx - r + 0.6, -h + 0.6], [cx + r - 0.6, -h + 0.6]], { name: 'Piping', ramp: metal, tone: 0.6, w: 0.9, alpha: 0.9 });
  return { side, top };
}
// An awning: a roof of stripes in two ramps from x0 to x1, its top at y, `h` deep, with a scalloped hem.
export function awning(add, x0, x1, y, h, n, rampA, rampB, o = {}) {
  const slope = o.slope ?? 3;
  const sc = o.scallop ?? Math.min(3.2, h * 0.3);
  const pts = [[x0 + slope, y], [x1 - slope, y], [x1, y + h], ...scallops(x0, x1, y + h, n, sc).reverse(), [x0, y + h]];
  const a = hard(add, pts, { name: 'Awning', ramp: rampA, tone: 0.9, shade: 0.45, rim: 0.4, gloss: 0.1, texture: o.texture ?? 'folds', seed: o.seed ?? 2 });
  const w = (x1 - x0) / n;
  for (let i = 1; i < n; i += 2) hard(add, rect(x0 + w * i, y - 1, x0 + w * (i + 1), y + h + sc + 1), { name: 'Awning stripe', ramp: rampB, tone: 0.9, shade: 0.45, rim: 0.2, clip: a.id, outline: false });
  line(add, [[x0 + slope, y + 0.4], [x1 - slope, y + 0.4]], { name: 'Awning rail', ramp: o.rail ?? rampA, tone: 2.4, w: 1.2 });
  return a;
}
// String lights: a sagging wire from a to b with round bulbs hanging off it (lit at night: glows).
export function stringLights(add, a, b, s, n, cols, on, o = {}) {
  const pts = sag(a, b, s, 16);
  line(add, pts, { name: 'Wire', ramp: o.wire ?? 'iron', tone: 2.6, w: 0.8 });
  const glows = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t + s * 4 * t * (1 - t);
    const c = cols[i % cols.length];
    const r = o.r ?? 1.9;
    box(add, x - r * 0.5, y, x + r * 0.5, y + r * 0.8, { name: 'Bulb cap', ramp: o.wire ?? 'iron', tone: 1.6, rad: 0.4, shade: 0.3, rim: 0 });
    oval(add, x, y + r * 1.8, r * 0.85, r, on ? { name: 'Bulb', color: mixHex(c, '#ffffff', 0.5), flat: true, shade: 0, outline: false } : { name: 'Bulb', color: mixHex(c, '#ffffff', 0.25), tone: 0.5, shade: 0.4, rim: 0.3, gloss: 0.6 });
    if (on) {
      oval(add, x, y + r * 1.8, r * 1.8, r * 1.9, { name: 'Bulb glow', color: c, flat: true, shade: 0, outline: false, alpha: 0.35, blur: 1.4 });
      if (i % 2 === 0) glows.push({ x, y: y + r * 1.8, r: 26, c, k: 0.22, flicker: 0.1 });
    }
  }
  return glows;
}
// A paper lantern: a round ribbed body between two caps, a tassel; glowing inside at night.
export function paperLantern(add, cx, cy, rx, ry, ramp, on, o = {}) {
  const cap = o.cap ?? 'iron';
  box(add, cx - rx * 0.42, cy - ry - 2.4, cx + rx * 0.42, cy - ry + 0.8, { name: 'Top cap', ramp: cap, tone: 1.4, rad: 0.8, rim: 0.3 });
  const body = oval(add, cx, cy, rx, ry, on ? { name: 'Lantern', ramp, tone: 0.2, shade: 0.25, rim: 0.2, gloss: 0.2 } : { name: 'Lantern', ramp, tone: 1, shade: 0.55, rim: 0.4, gloss: 0.2 });
  if (on) oval(add, cx, cy + ry * 0.05, rx * 0.72, ry * 0.75, { name: 'Lantern light', color: '#fff6d0', flat: true, shade: 0, outline: false, alpha: 0.75, blur: 2, clip: body.id });
  for (const k of [-0.72, -0.36, 0.36, 0.72]) {
    // (a rib round the lantern: half an ellipse from its top to its bottom, bowing out to its own side)
    line(add, arc(cx, cy, Math.abs(k) * rx, ry, -90, 90, 8).map(([x, y]) => [cx + (x - cx) * Math.sign(k), y]), { name: 'Rib', ramp, tone: on ? 1.2 : 2.6, w: 0.7, alpha: 0.7, clip: body.id });
  }
  for (const yy of [-0.55, 0, 0.55]) line(add, arc(cx, cy + ry * yy, rx * Math.sqrt(1 - yy * yy), ry * 0.12, 0, 180, 8), { name: 'Rib', ramp, tone: on ? 1.2 : 2.4, w: 0.6, alpha: 0.6, clip: body.id });
  if (o.mark) o.mark(body);
  box(add, cx - rx * 0.42, cy + ry - 0.8, cx + rx * 0.42, cy + ry + 2.2, { name: 'Bottom cap', ramp: cap, tone: 1.4, rad: 0.8, rim: 0.3 });
  if (o.tassel !== false) {
    line(add, [[cx, cy + ry + 2.2], [cx, cy + ry + 5]], { name: 'Cord', ramp: o.tasselRamp ?? ramp, tone: 1.6, w: 0.9 });
    hard(add, [[cx - 1.3, cy + ry + 4.6], [cx + 1.3, cy + ry + 4.6], [cx + 1.8, cy + ry + 10.5], [cx - 1.8, cy + ry + 10.5]], { name: 'Tassel', ramp: o.tasselRamp ?? ramp, tone: 1.3, shade: 0.5, rim: 0.2, texture: 'folds' });
  }
  return { body, glows: on ? [{ x: cx, y: cy, r: rx * 9, c: '#ffc878', k: 0.34, flicker: 0.16 }] : [] };
}
// A crate of slats (or a basket weave), its top open.
export function crate(add, x0, y0, x1, y1, o = {}) {
  const { ramp = 'oak', slats = 3, basket = false } = o;
  const b = box(add, x0, y0, x1, y1, { name: basket ? 'Basket' : 'Crate', ramp, rad: basket ? 3 : 1.2, ...(basket ? { tone: 1.1, shade: 0.55, rim: 0.35, texture: 'weave' } : MAT.wood), seed: o.seed ?? 3 });
  if (!basket) {
    for (let i = 1; i < slats; i++) {
      const y = y0 + ((y1 - y0) * i) / slats;
      line(add, [[x0 + 0.6, y], [x1 - 0.6, y]], { name: 'Slat gap', ramp, tone: 3.2, w: 0.9, clip: b.id });
    }
    for (const x of [x0 + 1.6, x1 - 1.6]) box(add, x - 1.4, y0 - 0.2, x + 1.4, y1 + 0.2, { name: 'Corner post', ramp, tone: 1.5, rad: 0.6, shade: 0.6, rim: 0.3, texture: 'grain', clip: b.id });
  } else {
    box(add, x0 - 0.6, y0 - 1.2, x1 + 0.6, y0 + 1.6, { name: 'Basket rim', ramp, tone: 0.9, rad: 1.4, shade: 0.4, rim: 0.4, texture: 'weave' });
  }
  return b;
}
// A round fruit or veg (an apple, a tomato, an orange, a peach...): glossy, with a stem and a leaf.
export function fruit(add, x, y, r, ramp, o = {}) {
  const f = add({ name: o.name ?? 'Fruit', type: 'path', pts: lumpPts(o.r ?? seeded(Math.round(x * 13 + y * 7)), x, y, r, r * (o.squash ?? 0.92), o.wob ?? 0.05, 12), ramp, tone: o.tone ?? 1, shade: 0.6, rim: 0.4, gloss: o.gloss ?? 0.5, cast: o.cast ?? 0.35, texture: o.texture, seed: o.seed });
  if (o.dimple !== false) line(add, [[x - r * 0.18, y - r * 0.78], [x, y - r * 0.68], [x + r * 0.2, y - r * 0.8]], { name: 'Dimple', ramp, tone: 2.4, w: 0.7, alpha: 0.6, clip: f.id });
  if (o.stem !== false) line(add, [[x, y - r * 0.7], [x + r * 0.15, y - r * 1.15]], { name: 'Stem', ramp: o.stemRamp ?? 'bark', tone: 2, w: 0.9 });
  if (o.leaf) add({ name: 'Leaf', type: 'path', pts: leafPts(x + r * 0.15, y - r * 1.05, r * 0.95, r * 0.36, -25 + (o.leafTurn ?? 0)), ramp: o.leaf, tone: 1, shade: 0.5, rim: 0.3, cast: 0.2 });
  return f;
}
// A wooden table (or a formica one) on legs: its top `y` up from the floor, a cloth when asked.
export function table(add, x0, x1, h, o = {}) {
  const { top = 'main', legs = 'chrome', thick = 3, metal = true } = o;
  const lx = [x0 + (x1 - x0) * 0.16, x1 - (x1 - x0) * 0.16];
  for (const x of lx) box(add, x - 1.4, -h + thick, x + 1.4, -0.6, { name: 'Leg', ramp: legs, ...(metal ? MAT.chrome : MAT.wood), rad: 0.8 });
  if (metal) for (const x of lx) oval(add, x, -0.8, 3, 1.1, { name: 'Leg foot', ramp: legs, ...MAT.chrome, tone: 1.2 });
  const t = box(add, x0, -h - 1, x1, -h + thick, { name: 'Table top', ramp: top, rad: 1.4, ...(o.wood ? MAT.wood : MAT.enamel), tone: o.tone ?? 0.8 });
  if (metal && !o.cloth) box(add, x0 - 0.4, -h + thick - 1.4, x1 + 0.4, -h + thick + 0.4, { name: 'Edge trim', ramp: legs, ...MAT.chrome, rad: 0.7 });
  return t;
}
// A chalkboard or menu board: a framed board with lines of hand writing (soft scribbles in chalk), a heading word.
export function board(add, x0, y0, x1, y1, o = {}) {
  const { frame = 'oak', face = 'slate', chalk = '#f6f0e6', title = null, rows = 3, r = seeded(5) } = o;
  box(add, x0, y0, x1, y1, { name: 'Frame', ramp: frame, rad: 1.6, ...MAT.wood, tone: 1.3 });
  const f = box(add, x0 + 2, y0 + 2, x1 - 2, y1 - 2, { name: 'Board', ramp: face, rad: 0.8, tone: o.faceTone ?? 2.6, shade: 0.35, rim: 0.1, gloss: 0 });
  let y = y0 + 4.5;
  if (title) {
    const size = Math.min(o.titleSize ?? 4.4, (y1 - y0) * 0.22);
    words(add, title, (x0 + x1) / 2, y, size, { color: o.titleColor ?? chalk, w: size * 0.17, clip: f.id });
    y += size + 3;
  }
  const lh = Math.max(3, (y1 - 3 - y) / rows);
  for (let i = 0; i < rows; i++) {
    const yy = y + lh * i + lh * 0.4;
    const len = (x1 - x0 - 8) * r.range(0.55, 0.8);
    line(add, wavy(x0 + 4, x0 + 4 + len, yy, 0.45, r.range(2.5, 4.5), 14, r() * 6), { name: 'Chalk writing', color: chalk, w: 0.8, alpha: 0.8, clip: f.id });
    if (o.prices !== false) line(add, [[x1 - 7, yy], [x1 - 4.5, yy]], { name: 'Price', color: o.priceColor ?? '#ffe28a', w: 1, alpha: 0.9, clip: f.id });
  }
  shine(add, [[x0 + 3, y1 - 4], [x0 + 6, y0 + 4]], { w: 1.2, alpha: 0.12, clip: f.id });
  return f;
}
// A round wall clock (chrome or wooden rim, its hands at a time from the seed).
export function clock(add, cx, cy, R, o = {}) {
  const r = o.r ?? seeded(3);
  const rimR = oval(add, cx, cy, R, R, { name: 'Clock rim', ramp: o.rim ?? 'chrome', ...MAT.chrome });
  const face = oval(add, cx, cy, R * 0.8, R * 0.8, { name: 'Clock face', ramp: o.face ?? 'cream', tone: 0.3, shade: 0.3, rim: 0.2, gloss: 0.2 });
  for (let i = 0; i < 12; i += 3) {
    const a = (i * 30 - 90) * DEG;
    line(add, [[cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62], [cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72]], { name: 'Tick', ramp: o.hands ?? 'iron', tone: 2.6, w: 0.9 });
  }
  const hA = r.range(0, 360) * DEG;
  const mA = r.range(0, 360) * DEG;
  line(add, [[cx, cy], [cx + Math.cos(hA) * R * 0.38, cy + Math.sin(hA) * R * 0.38]], { name: 'Hour hand', ramp: o.hands ?? 'iron', tone: 2.8, w: 1.1 });
  line(add, [[cx, cy], [cx + Math.cos(mA) * R * 0.6, cy + Math.sin(mA) * R * 0.6]], { name: 'Minute hand', ramp: o.hands ?? 'iron', tone: 2.6, w: 0.8 });
  oval(add, cx, cy, 0.9, 0.9, { name: 'Pin', ramp: o.accentRamp ?? 'coral', tone: 1, shade: 0.2, rim: 0, outline: false });
  return { rim: rimR, face };
}
// A potted plant (indoors): a pot and a round leafy top or a tall leafy one; season looks for outdoor tubs.
export function pottedPlant(add, cx, o = {}) {
  const r = o.r ?? seeded(9);
  const { pot = 'peach', leaf = 'leaf', h = 14, w = 7, season = 'all', flower = null } = o;
  hard(add, vessel(cx, -h * 0.42, 0, w * 0.62, w * 0.46, { round: 1.4 }), { name: 'Pot', ramp: pot, tone: 1.1, shade: 0.6, rim: 0.4, gloss: 0.15 });
  box(add, cx - w * 0.7, -h * 0.42 - 2, cx + w * 0.7, -h * 0.42 + 0.6, { name: 'Pot rim', ramp: pot, tone: 0.9, rad: 0.9, shade: 0.4, rim: 0.4 });
  const leafRamp = season === 'autumn' ? 'coral' : leaf;
  const circles = Array.from({ length: 5 }, (_, i) => ({ x: cx + (i - 2) * w * 0.28 + r.range(-1, 1), y: -h * 0.42 - w * 0.55 - Math.abs(i - 2) * -0.6 * w * 0.25 - (i === 2 ? w * 0.3 : 0), r: w * r.range(0.42, 0.55) }));
  const top = shape(add, unionPts(circles, 28, -h * 0.42 - 1), { name: 'Leaves', ramp: leafRamp, tone: 1, shade: 0.6, rim: 0.4, texture: 'leaves', seed: 4, cast: 0.3 });
  if (season === 'winter') shape(add, unionPts(circles.map((c) => ({ ...c, y: c.y - c.r * 0.35, r: c.r * 0.75 })), 24, circles[2].y), { name: 'Snow', ramp: 'cream', tone: 0.1, shade: 0.3, rim: 0.3, clip: top.id, outline: false });
  if (flower && season !== 'winter') {
    for (let i = 0; i < 3; i++) {
      const c = circles[1 + i];
      oval(add, c.x + r.range(-1, 1), c.y - c.r * 0.4, 1.6, 1.5, { name: 'Bloom', ramp: flower, tone: 0.6, shade: 0.3, rim: 0.3, gloss: 0.2 });
    }
  }
  return top;
}

// ---------- palettes (the Colours tool's way: tools/studio/core/palettes.js rampOf) ----------
// Each ramp from one colour: lit and light warmer and paler, shade and deep cooler and darker, the deepest a soft
// ink. Light materials (white enamel, cream, chrome, sugar) keep their lightness: the same steps, lifted.
function hslOf(hex) {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hexOf([h, s, l]) {
  const hh = (((h % 360) + 360) % 360) / 360;
  const f = (p, q, t) => {
    const u = ((t % 1) + 1) % 1;
    return u < 1 / 6 ? p + (q - p) * 6 * u : u < 1 / 2 ? q : u < 2 / 3 ? p + (q - p) * (2 / 3 - u) * 6 : p;
  };
  const S = Math.max(0, Math.min(1, s));
  const L = Math.max(0, Math.min(1, l));
  const q = L < 0.5 ? L * (1 + S) : L + S - L * S;
  const p = 2 * L - q;
  return `#${[f(p, q, hh + 1 / 3), f(p, q, hh), f(p, q, hh - 1 / 3)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;
}
const toward = (h, to, by) => {
  const d = ((to - h + 540) % 360) - 180;
  return h + Math.sign(d) * Math.min(Math.abs(d), by);
};
const WARM = 48;
const COOL = 262;
export function rampOf(h, s, l) {
  const L = Math.max(0.42, Math.min(0.66, l));
  return [
    hexOf([toward(h, WARM, 12), s * 0.72, Math.min(0.93, L + 0.3)]),
    hexOf([toward(h, WARM, 6), s * 0.88, Math.min(0.85, L + 0.15)]),
    hexOf([h, s, L]),
    hexOf([toward(h, COOL, 10), s * 0.92, L - 0.17]),
    hexOf([toward(h, COOL, 20), Math.max(0.18, s * 0.7), Math.max(0.16, L - 0.36)]),
  ];
}
export function rampLight(h, s, l) {
  const L = Math.max(0.6, Math.min(0.86, l));
  return [
    hexOf([toward(h, WARM, 12), s * 0.7, Math.min(0.97, L + 0.11)]),
    hexOf([toward(h, WARM, 6), s * 0.85, Math.min(0.93, L + 0.04)]),
    hexOf([h, s, L - 0.06]),
    hexOf([toward(h, COOL, 12), s * 0.9, L - 0.25]),
    hexOf([toward(h, COOL, 22), Math.max(0.18, s * 0.7), Math.max(0.2, L - 0.5)]),
  ];
}
// A theme's palette from its base colours: { key: '#hex' | { c, s, l, light } } -> { key: [5 colours] }.
export function paletteFrom(bases) {
  const out = {};
  for (const [k, v] of Object.entries(bases)) {
    const { c, s, l, light } = typeof v === 'string' ? { c: v } : v;
    const [h, s0, l0] = hslOf(c);
    const S = s ?? Math.max(0.28, Math.min(0.75, s0));
    out[k] = light ? rampLight(h, S, l ?? l0) : rampOf(h, S, l ?? l0);
  }
  return out;
}

// ---------- background layers' building blocks ----------
// A layer's own shapes being built: ids l1, l2... (a layer is painted as one piece).
export function layerBench() {
  const shapes = [];
  const add = (s) => {
    const o = { id: `l${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [r1(x), r1(y)]);
    if (o.e) o.e = { cx: r1(o.e.cx), cy: r1(o.e.cy), rx: r1(o.e.rx), ry: r1(o.e.ry), ...(o.e.a ? { a: Math.round(o.e.a) } : {}) };
    if (o.w != null) o.w = r1(o.w);
    shapes.push(o);
    return o;
  };
  return { shapes, add };
}
