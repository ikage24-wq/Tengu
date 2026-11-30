// The City life pack's drawing kit (docs/library.md, "Themes", pack 12: downtown, fun city, mini city, suburbs,
// rooftops at night, subway, airport, construction site, office, mall, supermarket, apartment block). The core:
// palettes (the Colours tool's way), shapes, a piece being drawn and its library fields, families drafted from a
// seed (with settings the Library tool can breed), and the shared bits every city thing is made of: glass with its
// shine, wheels, poles, snow lying on tops, the light a lit thing gives at night, sign lettering drawn as strokes,
// pictograms for signs and billboards (no faces, no eyes: cute, never gross), pots and the plants in them, street
// trees through the seasons. kitstreet.js draws the street's things, kitroom.js the indoor things, kitbg.js the
// backgrounds and kitfx.js the effects. It lives in downtown's folder because the pack's session owns only its
// theme folders; the other eleven city themes import it from here. Every family is a pure function of its seed
// (the studio's seeded random, never Math.random), painted by the game's own painter
// (render/roompieces/made.js): one light from the upper left, cool shade and warm light, rim and gloss where they
// help, textures inside, cast shadows on what's under, soft own-colour ink on the silhouette only.
import { seeded, bench, DEG, r1, lumpPts } from '../../../render/roompieces/nature.js';
import { rampOf, hsl, hex, familyNotes } from '../../../../tools/studio/core/palettes.js';

export { seeded, DEG, r1, lumpPts };
export const TAU = Math.PI * 2;
const { cos, sin, min, max, PI, round } = Math;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------- palettes ----------
// A theme's ramps, the Colours tool's way (tools/studio/core/palettes.js rampOf): each from a colour, lit warm and
// shaded cool, its deepest step a soft ink. `spec` is { role: '#hex' | [h, s, l] | { pale: '#hex' } | [5 colours] };
// a pale one (tiles, white walls, snow) keeps its light steps light. Ramps are named <prefix>_<role>.
const WARM = 48;
const COOL = 262;
const toward = (h, to, by) => {
  const d = ((to - h + 540) % 360) - 180;
  return h + Math.sign(d) * Math.min(Math.abs(d), by);
};
export function paleRamp(h, s) {
  return [
    hex([toward(h, WARM, 12), s * 0.5, 0.97]),
    hex([toward(h, WARM, 6), s * 0.75, 0.885]),
    hex([h, s, 0.8]),
    hex([toward(h, COOL, 10), s * 0.85, 0.64]),
    hex([toward(h, COOL, 20), max(0.18, s * 0.7), 0.41]),
  ];
}
export function paletteOf(prefix, spec) {
  const out = {};
  for (const [role, c] of Object.entries(spec)) {
    const key = `${prefix}_${role}`;
    if (Array.isArray(c) && c.length === 5 && typeof c[0] === 'string') out[key] = c;
    else if (c && typeof c === 'object' && !Array.isArray(c) && c.pale) {
      const [h, s] = hsl(c.pale);
      out[key] = paleRamp(h, clamp(s, 0.12, 0.6));
    } else {
      const [h, s, l] = typeof c === 'string' ? hsl(c) : c;
      out[key] = rampOf(h, clamp(s, 0.2, 0.85), l);
    }
  }
  return out;
}
// What's wrong with a palette, in plain words (the Colours tool's own check).
export const paletteNotes = (pal) => familyNotes(Object.entries(pal).map(([role, ramp]) => ({ role, ramp })));

// ---------- shapes ----------
// A rounded box's outline (draw it with soft: false: straight sides, corners rounded by `rad`).
export function rrect(x0, y0, x1, y1, rad = 1.5) {
  const rr = max(0, min(rad, (x1 - x0) / 2, (y1 - y0) / 2));
  if (rr < 0.05) return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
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
// A box rounded only at its top corners (its foot square on the ground).
export function rtop(x0, y0, x1, y1, rad = 2) {
  const rr = max(0, min(rad, (x1 - x0) / 2, y1 - y0));
  const out = [[x0, y1]];
  for (let k = 0; k <= 3; k++) {
    const a = (180 + (k / 3) * 90) * DEG;
    out.push([x0 + rr + cos(a) * rr, y0 + rr + sin(a) * rr]);
  }
  for (let k = 0; k <= 3; k++) {
    const a = (270 + (k / 3) * 90) * DEG;
    out.push([x1 - rr + cos(a) * rr, y0 + rr + sin(a) * rr]);
  }
  out.push([x1, y1]);
  return out;
}
// An arch-topped box (a door, a window): straight sides, a round top.
export function archPts(x0, y0, x1, y1, n = 10) {
  const rx = (x1 - x0) / 2;
  const ry = min(rx, y1 - y0);
  return [[x0, y1], ...arc((x0 + x1) / 2, y0 + ry, rx, ry, 180, 360, n), [x1, y1]];
}
export const oval = (cx, cy, rx, ry, n = 20, a0 = 0) => Array.from({ length: n }, (_, i) => {
  const t = a0 + (i / n) * TAU;
  return [cx + cos(t) * rx, cy + sin(t) * ry];
});
// Points along an ellipse from d0 to d1 degrees (0 is right, 90 down: the screen's way).
export const arc = (cx, cy, rx, ry, d0, d1, n = 10) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (d0 + ((d1 - d0) * i) / n) * DEG;
  return [cx + cos(a) * rx, cy + sin(a) * ry];
});
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const flipX = (pts, ox = 0) => pts.map(([x, y]) => [2 * ox - x, y]);
export const turnPts = (pts, deg, ox = 0, oy = 0) => {
  const c = cos(deg * DEG);
  const s = sin(deg * DEG);
  return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
};
export const scalePts = (pts, kx, ky = kx, ox = 0, oy = 0) => pts.map(([x, y]) => [ox + (x - ox) * kx, oy + (y - oy) * ky]);
// A pill (fully round ends), lying or standing as it's longer.
export function capsule(x0, y0, x1, y1, n = 6) {
  const w = x1 - x0;
  const h = y1 - y0;
  if (w >= h) {
    const r = h / 2;
    return [...arc(x0 + r, y0 + r, r, r, 90, 270, n), ...arc(x1 - r, y0 + r, r, r, 270, 450, n)];
  }
  const r = w / 2;
  return [...arc(x0 + r, y0 + r, r, r, 180, 360, n), ...arc(x0 + r, y1 - r, r, r, 0, 180, n)];
}
export function starPts(cx, cy, ro, ri, n = 5, rot = -90) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + (i * 180) / n) * DEG;
    const rr = i % 2 ? ri : ro;
    out.push([cx + cos(a) * rr, cy + sin(a) * rr]);
  }
  return out;
}
// A heart `s` tall round (cx, cy): its dip and its tip kept sharp (sharp: [0, 8]).
export function heartPts(cx, cy, s) {
  const k = s / 30;
  return Array.from({ length: 16 }, (_, i) => {
    const t = (i / 16) * TAU;
    return [cx + 16 * sin(t) ** 3 * k, cy + (-(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) - 2.5) * k];
  });
}
// A closed outline round a line of points (a tube, an arm, a strap), w0 wide at its start and w1 at its end.
export function ribbon(sp, w0, w1 = w0) {
  const n = sp.length;
  const L = [];
  const R = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = sp[i];
    const [ax, ay] = sp[max(0, i - 1)];
    const [bx, by] = sp[min(n - 1, i + 1)];
    const dx = bx - ax;
    const dy = by - ay;
    const d = Math.hypot(dx, dy) || 1;
    const hw = lerp(w0, w1, n > 1 ? i / (n - 1) : 0) / 2;
    L.push([x - (dy / d) * hw, y + (dx / d) * hw]);
    R.push([x + (dy / d) * hw, y - (dx / d) * hw]);
  }
  return [...L, ...R.reverse()];
}
// A tube between two points as a soft-cornered band (a bike's frame, a leg, a brace): its four corners kept.
export function tube(add, a, b, w, ramp, o = {}) {
  return add({ name: 'Tube', type: 'path', pts: ribbon([a, b], w), soft: false, ramp, tone: 1, shade: 0.5, rim: 0.45, gloss: 0.25, ...o });
}
export function bounds(pts) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

// ---------- a piece ----------
// A piece being drawn: { data, add, r, sd } (add numbers its shapes s1, s2...; sd gives a texture its own seed).
export function start(seed, name, { cat = 'City', rests = 'floor', layer = 'mid', main = 'iron', accent = 'cream', light = -116, mount, hint } = {}) {
  const { data, add } = bench({ name, cat, rests, layer, main, accent, ...(mount ? { mount } : {}), ...(hint ? { hint } : {}) });
  data.light = light;
  const r = seeded(seed);
  return { data, add, r, sd: () => r.int(1, 99) };
}
function cornersOf(s) {
  if (s.type === 'ellipse') {
    const { cx, cy, rx, ry } = s.e;
    const m = max(rx, ry);
    return [[cx - m, cy - m], [cx + m, cy + m]];
  }
  const pts = s.pts ?? [];
  return s.mirror ? [...pts, ...flipX(pts)] : pts;
}
// Its library fields: its size [w, h] in game px (glows and shines left out), how detailed (its shape count), a
// contact shadow where a standing piece meets the floor, and anything else (season, time, moves...).
export function finish(data, extra = {}) {
  const solid = data.shapes.filter((s) => !s.hidden && !(s.outline === false && (s.alpha ?? 1) < 0.6));
  const pts = solid.flatMap(cornersOf);
  const [x0, y0, x1, y1] = bounds(pts);
  data.size = [round(x1 - x0), round(y1 - y0)];
  data.detail = data.shapes.length;
  if (data.rests === 'floor' && extra.contact !== false && !data.contact) {
    const feet = pts.filter(([, y]) => y > -3.5);
    if (feet.length) {
      const [a, , b] = bounds(feet);
      data.contact = { ...(abs1((a + b) / 2) > 1 ? { x: round((a + b) / 2) } : {}), w: max(8, round((b - a) * 0.96)), a: 0.3 };
    }
  }
  for (const [k, v] of Object.entries(extra)) if (v !== undefined && !(k === 'contact' && v === false)) data[k] = v;
  return data;
}
const abs1 = (v) => (v < 0 ? -v : v);

// A family: drafts a piece from a seed (the same seed, the same piece), from settings (`spec`: each setting's
// [min, max] or its choices; a draft keeps its settings as `params`, so the Library tool can breed the hearted
// ones), in a season or its night look (`opts`: { season }, { time: 'night' }).
export function family(theme, id, name, cat, draw, { spec = {}, seasons = [], night = false, tags = [] } = {}) {
  const f = {
    id,
    name,
    cat,
    spec,
    tags,
    draft(seed, params = null, opts = {}) {
      const q = { ...defaults(spec, seed), ...(params ?? {}) };
      const o = opts ?? {};
      const season = o.season ?? 'all';
      const isNight = o.time === 'night';
      const p = draw(seed, q, { season, night: isNight });
      p.theme = theme;
      p.tags = [...new Set([...tags, ...(p.tags ?? []), ...(season !== 'all' ? [season] : []), ...(isNight ? ['night', 'lit'] : [])])];
      p.season = season;
      if (isNight) p.time = 'night';
      p.family = id;
      p.seed = seed;
      if (Object.keys(q).length) p.params = q;
      return p;
    },
  };
  if (seasons.length) f.seasons = seasons;
  if (night) f.night = true;
  return f;
}
function defaults(spec, seed) {
  const r = seeded(seed * 31 + 7);
  const out = {};
  for (const [k, s] of Object.entries(spec)) {
    if (Array.isArray(s) && s.length === 2 && typeof s[0] === 'number' && typeof s[1] === 'number') out[k] = round((s[0] + r() * (s[1] - s[0])) * 100) / 100;
    else if (Array.isArray(s) && s.length) out[k] = s[Math.floor(r() * s.length)];
  }
  return out;
}

// ---------- shared bits ----------
// Snow lying along an edge (its points left to right): a soft cap, thicker in the middle, a drip or two hanging.
export function snowOn(add, r, edge, { th = 2.4, ramp = 'cream', drips = 1, clip, name = 'Snow' } = {}) {
  const n = edge.length;
  const top = edge.map(([x, y], i) => {
    const t = n > 1 ? i / (n - 1) : 0.5;
    return [x, y - th * (0.4 + 0.6 * sin(PI * t)) * r.range(0.85, 1.15)];
  });
  const under = [];
  const dripAt = new Set(Array.from({ length: drips }, () => r.int(1, max(1, n - 2))));
  for (let i = n - 1; i >= 0; i--) {
    const [x, y] = edge[i];
    under.push([x, y + 0.6]);
    if (dripAt.has(i) && i > 0 && i < n - 1) under.push([x - 0.5, y + r.range(1.4, 2.4)]);
  }
  return add({ name, type: 'path', pts: [...top, ...under], sharp: [0, n - 1], ramp, tone: 0.1, shade: 0.4, rim: 0.6, ...(clip ? { clip } : {}) });
}
// The light a lit thing gives at night: a soft halo and its warm heart (never inked), and its glow for the room.
export function halo(add, x, y, rad, c = '#ffd890', k = 1) {
  add({ name: 'Halo', type: 'ellipse', e: { cx: x, cy: y, rx: rad, ry: rad }, color: c, flat: true, alpha: round(0.22 * k * 100) / 100, blur: 3.5, outline: false });
  add({ name: 'Halo heart', type: 'ellipse', e: { cx: x, cy: y, rx: rad * 0.5, ry: rad * 0.5 }, color: '#fff6dc', flat: true, alpha: round(0.3 * k * 100) / 100, blur: 2.2, outline: false });
}
export const glowAt = (x, y, r, c = '#ffd890', k = 0.45, flicker = 0.06) => ({ x: round(x), y: round(y), r: round(r), c, k, flicker });
// Glass: clear in the day (a body light, a gloss and a slanting shine), glowing warm at night (`night`).
export function glass(add, pts, { ramp = 'sky', night = false, lit = '#ffe2a0', tone = 0.55, name = 'Glass', shine = true, clip, soft = false } = {}) {
  const [x0, y0, x1, y1] = bounds(pts);
  const g = add({ name, type: 'path', pts, soft, ramp, tone: night ? 0.1 : tone, shade: night ? 0.1 : 0.4, gloss: night ? 0.15 : 0.55, rim: 0.25, ...(night ? { color: lit } : {}), ...(clip ? { clip } : {}) });
  if (shine && !night && x1 - x0 > 3) {
    const w = x1 - x0;
    add({ name: 'Shine', type: 'path', pts: [[x0 + w * 0.1, y1 + 1], [x0 + w * 0.3, y1 + 1], [x0 + w * 0.68, y0 - 1], [x0 + w * 0.48, y0 - 1]], soft: false, color: '#ffffff', flat: true, alpha: 0.3, outline: false, clip: g.id });
  }
  return g;
}
// A wheel: its tyre, its hub and the hub's cap catching the light.
export function wheel(add, x, y, rad, { tyre = 'iron', hub = 'slate', tone = 1.55, name = 'Wheel', cap = true } = {}) {
  const t = add({ name, type: 'ellipse', e: { cx: x, cy: y, rx: rad, ry: rad }, ramp: tyre, tone, shade: 0.55, rim: 0.3, cast: 0.3 });
  add({ name: 'Hub', type: 'ellipse', e: { cx: x, cy: y, rx: rad * 0.56, ry: rad * 0.56 }, ramp: hub, tone: 0.55, shade: 0.5, rim: 0.45, gloss: 0.45 });
  if (cap) add({ name: 'Hub cap', type: 'ellipse', e: { cx: x - rad * 0.07, cy: y - rad * 0.08, rx: rad * 0.2, ry: rad * 0.2 }, ramp: hub, tone: 0.15, shade: 0.3, gloss: 0.6 });
  return t;
}
// A post or pole from y0 (its foot) up to y1, `w` wide.
export function pole(add, x, y0, y1, w, ramp, o = {}) {
  return add({ name: 'Pole', type: 'path', pts: rrect(x - w / 2, y1, x + w / 2, y0, min(w / 2, 1.2)), soft: false, ramp, tone: 1, shade: 0.6, rim: 0.5, gloss: 0.25, ...o });
}
// A box (a soft-cornered block): the shape most city things are made of.
export function box(add, x0, y0, x1, y1, ramp, o = {}) {
  const { rad = 1.5, ...rest } = o;
  return add({ name: 'Box', type: 'path', pts: rrect(x0, y0, x1, y1, rad), soft: false, ramp, tone: 1, shade: 0.55, rim: 0.4, ...rest });
}

// ---------- sign lettering ----------
// Letters drawn as strokes (a line shape each, its corners kept): the lettering a sign is painted with, readable at
// the game's size when it's big enough (a cap height of 5 px or more).
const A = (cx, cy, rx, ry, d0, d1, n = 10) => arc(cx, cy, rx, ry, d0, d1, n);
const GLYPH = {
  A: [0.62, [[0, 1], [0.14, 0.6], [0.48, 0.6], [0.14, 0.6], [0.31, 0], [0.62, 1]]],
  B: [0.58, [[0, 1], [0, 0], [0.3, 0], ...A(0.3, 0.24, 0.22, 0.24, -90, 90, 8), [0, 0.48], [0.34, 0.48], ...A(0.34, 0.74, 0.24, 0.26, -90, 90, 8), [0, 1]]],
  C: [0.62, A(0.34, 0.5, 0.32, 0.5, -42, -318, 14)],
  D: [0.62, [[0, 0], [0, 1], [0.24, 1], ...A(0.24, 0.5, 0.36, 0.5, 90, -90, 12), [0, 0]]],
  E: [0.54, [[0.54, 0], [0, 0], [0, 0.5], [0.42, 0.5], [0, 0.5], [0, 1], [0.54, 1]]],
  F: [0.52, [[0.52, 0], [0, 0], [0, 0.5], [0.4, 0.5], [0, 0.5], [0, 1]]],
  G: [0.64, [...A(0.34, 0.5, 0.32, 0.5, -42, -318, 14), [0.64, 0.56], [0.4, 0.56]]],
  H: [0.6, [[0, 0], [0, 1], [0, 0.5], [0.6, 0.5], [0.6, 0], [0.6, 1]]],
  I: [0.2, [[0.1, 0], [0.1, 1]]],
  J: [0.5, [[0.48, 0], [0.48, 0.7], ...A(0.26, 0.7, 0.22, 0.3, 0, 180, 8)]],
  K: [0.58, [[0, 0], [0, 1], [0, 0.6], [0.56, 0], [0.2, 0.4], [0.58, 1]]],
  L: [0.5, [[0, 0], [0, 1], [0.5, 1]]],
  M: [0.78, [[0, 1], [0, 0], [0.39, 0.64], [0.78, 0], [0.78, 1]]],
  N: [0.62, [[0, 1], [0, 0], [0.62, 1], [0.62, 0]]],
  O: [0.7, A(0.35, 0.5, 0.35, 0.5, -90, 270, 18)],
  P: [0.56, [[0, 1], [0, 0], [0.3, 0], ...A(0.3, 0.26, 0.24, 0.26, -90, 90, 8), [0, 0.52]]],
  R: [0.58, [[0, 1], [0, 0], [0.3, 0], ...A(0.3, 0.26, 0.24, 0.26, -90, 90, 8), [0, 0.52], [0.26, 0.52], [0.58, 1]]],
  S: [0.56, [[0.54, 0.14], [0.42, 0.02], [0.22, 0], [0.07, 0.08], [0.03, 0.24], [0.14, 0.4], [0.42, 0.54], [0.55, 0.7], [0.52, 0.88], [0.36, 0.99], [0.14, 0.98], [0, 0.86]]],
  T: [0.6, [[0, 0], [0.6, 0], [0.3, 0], [0.3, 1]]],
  U: [0.6, [[0, 0], [0, 0.68], ...A(0.3, 0.68, 0.3, 0.32, 180, 0, 10), [0.6, 0]]],
  V: [0.62, [[0, 0], [0.31, 1], [0.62, 0]]],
  W: [0.82, [[0, 0], [0.19, 1], [0.41, 0.32], [0.63, 1], [0.82, 0]]],
  X: [0.58, [[0, 0], [0.58, 1], [0.29, 0.5], [0.58, 0], [0, 1]]],
  Y: [0.6, [[0, 0], [0.3, 0.5], [0.6, 0], [0.3, 0.5], [0.3, 1]]],
  Z: [0.56, [[0, 0], [0.56, 0], [0, 1], [0.56, 1]]],
  0: [0.56, A(0.28, 0.5, 0.28, 0.5, -90, 270, 16)],
  1: [0.4, [[0.04, 0.2], [0.24, 0], [0.24, 1]]],
  2: [0.56, [[0.03, 0.22], [0.13, 0.06], [0.3, 0], [0.47, 0.07], [0.54, 0.23], [0.48, 0.42], [0, 1], [0.56, 1]]],
  3: [0.54, [[0.03, 0.09], [0.22, 0], [0.42, 0.04], [0.52, 0.2], [0.45, 0.38], [0.24, 0.48], [0.47, 0.56], [0.55, 0.76], [0.47, 0.94], [0.26, 1], [0.03, 0.92]]],
  4: [0.58, [[0.42, 1], [0.42, 0], [0, 0.68], [0.58, 0.68]]],
  5: [0.54, [[0.52, 0], [0.08, 0], [0.04, 0.44], [0.26, 0.38], [0.46, 0.44], [0.55, 0.64], [0.51, 0.86], [0.32, 1], [0.1, 0.98], [0, 0.9]]],
  6: [0.56, [[0.5, 0.04], [0.32, 0], [0.12, 0.12], [0.02, 0.4], [0.02, 0.7], [0.12, 0.92], [0.3, 1], [0.48, 0.92], [0.56, 0.74], [0.5, 0.55], [0.3, 0.47], [0.12, 0.53], [0.02, 0.68]]],
  7: [0.54, [[0, 0], [0.54, 0], [0.18, 1]]],
  8: [0.56, [...A(0.28, 0.25, 0.22, 0.25, 90, 450, 12), ...A(0.28, 0.73, 0.27, 0.27, -90, 270, 12)]],
  9: [0.56, [[0.54, 0.32], [0.46, 0.47], [0.27, 0.53], [0.09, 0.45], [0.02, 0.26], [0.1, 0.07], [0.28, 0], [0.46, 0.07], [0.56, 0.3], [0.54, 0.6], [0.44, 0.86], [0.24, 1], [0.06, 0.96]]],
  '!': [0.2, [[0.1, 0], [0.1, 0.66]]],
  '-': [0.42, [[0.04, 0.55], [0.38, 0.55]]],
  '+': [0.56, [[0.28, 0.22], [0.28, 0.78], [0.28, 0.5], [0, 0.5], [0.56, 0.5]]],
  '>': [0.5, [[0.04, 0.2], [0.46, 0.5], [0.04, 0.8]]],
  '<': [0.5, [[0.46, 0.2], [0.04, 0.5], [0.46, 0.8]]],
  ' ': [0.34, null],
};
export const textWidth = (text, size, track = 0.2) => {
  let w = 0;
  for (const ch of String(text).toUpperCase()) w += ((GLYPH[ch] ?? GLYPH[' '])[0] + track) * size;
  return max(0, w - track * size);
};
// `text` lettered `size` tall, its middle at (x, y) (align 'center', or its left at x: 'left'); a stroke a letter.
export function word(add, text, x, y, size, { ramp = 'cream', tone = 0.15, color, w, align = 'center', track = 0.2, clip, name = 'Letter', slant = 0 } = {}) {
  const lw = w ?? max(0.7, size * 0.17);
  const total = textWidth(text, size, track);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const top = y - size / 2;
  for (const ch of String(text).toUpperCase()) {
    const [gw, pts] = GLYPH[ch] ?? GLYPH[' '];
    if (pts) {
      add({ name: `${name} ${ch}`, type: 'line', soft: false, pts: pts.map(([gx, gy]) => [cx + gx * size + (0.5 - gy) * slant * size, top + gy * size]), ...(color ? { color } : { ramp, tone }), w: lw, ...(clip ? { clip } : {}) });
      if (ch === '!') add({ name: 'Letter dot', type: 'ellipse', e: { cx: cx + 0.1 * size, cy: top + 0.92 * size, rx: lw * 0.62, ry: lw * 0.62 }, ...(color ? { color, flat: true } : { ramp, tone, flat: true }), outline: false, ...(clip ? { clip } : {}) });
    }
    cx += (gw + track) * size;
  }
  return total;
}

// ---------- pictograms ----------
// Little pictures for signs, posters and billboards, `s` tall round (cx, cy), in a sign's flat-ish painted look:
// `ramp` the picture's colour, `ramp2` and `ramp3` its others, `back` the sign's own colour (a donut's hole).
// Never faces or eyes: things, food, arrows, shapes.
export const PICTS = ['heart', 'star', 'arrow', 'cup', 'donut', 'icecream', 'burger', 'toast', 'pizza', 'bolt', 'note', 'balloon', 'bag', 'cart', 'bus', 'train', 'plane', 'walker', 'leaf', 'snowflake', 'sun', 'moon', 'suitcase', 'cutlery', 'info', 'warning', 'drop', 'apple', 'cherries', 'pillow', 'sock', 'horn', 'gift', 'flower', 'cloud', 'bread', 'milk', 'phone', 'hardhat', 'gear', 'crown', 'shoe', 'ticket', 'carrot', 'banana', 'pretzel', 'noodles', 'tooth'];
export function pict(add, kind, cx, cy, s, o = {}) {
  const P1 = o.ramp ?? 'cream';
  const P2 = o.ramp2 ?? 'coral';
  const P3 = o.ramp3 ?? 'butter';
  const back = o.back ?? 'slate';
  const t = o.tone ?? 0.4;
  const f = { shade: o.shade ?? 0.3, rim: o.rim ?? 0.25, ...(o.clip ? { clip: o.clip } : {}) };
  const k = s;
  const X = (v) => cx + v * k;
  const Y = (v) => cy + v * k;
  const P = (list) => list.map(([a, b]) => [X(a), Y(b)]);
  const E = (ex, ey, rx, ry, a) => ({ cx: X(ex), cy: Y(ey), rx: rx * k, ry: ry * k, ...(a ? { a } : {}) });
  const L = (list, w, ramp, tone = t, extra = {}) => add({ name: 'Stroke', type: 'line', pts: P(list), ramp, tone, w: w * k, ...f, ...extra });
  const dir = o.dir ?? 0;
  switch (kind) {
    case 'heart':
      return add({ name: 'Heart', type: 'path', pts: heartPts(cx, cy, k), sharp: [0, 8], ramp: P2, tone: t, ...f, gloss: 0.3 });
    case 'star':
      return add({ name: 'Star', type: 'path', pts: starPts(cx, cy, k * 0.52, k * 0.26, 5, -90), ramp: P3, tone: t, ...f, gloss: 0.3 });
    case 'arrow': {
      const pts = turnPts(P([[-0.48, -0.14], [0.04, -0.14], [0.04, -0.36], [0.5, 0], [0.04, 0.36], [0.04, 0.14], [-0.48, 0.14]]), dir, cx, cy);
      return add({ name: 'Arrow', type: 'path', pts, soft: false, ramp: P1, tone: t, ...f });
    }
    case 'cup':
      add({ name: 'Saucer', type: 'ellipse', e: E(0, 0.4, 0.42, 0.08), ramp: P1, tone: t + 0.3, ...f });
      L([[0.22, -0.16], [0.4, -0.14], [0.42, 0.04], [0.24, 0.12]], 0.08, P1, t + 0.2);
      add({ name: 'Cup', type: 'path', pts: P([[-0.32, -0.26], [0.32, -0.26], [0.26, 0.26], [0.16, 0.36], [-0.16, 0.36], [-0.26, 0.26]]), sharp: [0, 1], ramp: P1, tone: t, ...f });
      add({ name: 'Band', type: 'path', pts: P([[-0.3, -0.06], [0.3, -0.06], [0.28, 0.06], [-0.28, 0.06]]), soft: false, ramp: P2, tone: t, ...f });
      return L([[-0.04, -0.36], [0.06, -0.46], [-0.04, -0.56], [0.06, -0.66]], 0.06, P1, t, { alpha: 0.85 });
    case 'donut':
      add({ name: 'Donut', type: 'ellipse', e: E(0, 0.04, 0.48, 0.38), ramp: o.dough ?? 'sand', tone: 0.9, ...f });
      add({ name: 'Icing', type: 'path', pts: P([[-0.42, -0.02], [-0.36, -0.22], [-0.18, -0.32], [0.06, -0.33], [0.3, -0.26], [0.42, -0.08], [0.4, 0.08], [0.32, 0.12], [0.26, 0.22], [0.18, 0.14], [0, 0.2], [-0.16, 0.16], [-0.24, 0.24], [-0.32, 0.12], [-0.4, 0.1]]), ramp: P2, tone: t, ...f, gloss: 0.35 });
      add({ name: 'Hole', type: 'ellipse', e: E(0, -0.04, 0.14, 0.09), ramp: back, tone: o.backTone ?? 1, shade: 0.2 });
      for (const [a, b, c, d, rr] of [[-0.28, -0.14, -0.2, -0.18, P1], [0.14, -0.24, 0.22, -0.2, P3], [0.22, 0.02, 0.3, -0.04, P1], [-0.12, 0.08, -0.04, 0.1, P3]]) L([[a, b], [c, d]], 0.06, rr, 0.2);
      return null;
    case 'icecream':
      add({ name: 'Cone', type: 'path', pts: P([[-0.24, -0.02], [0.24, -0.02], [0.02, 0.52], [-0.02, 0.52]]), sharp: [0, 1], ramp: 'oak', tone: 0.6, texture: 'weave', seed: 7, ...f });
      add({ name: 'Scoop', type: 'path', pts: P([[-0.3, 0.02], [-0.34, -0.16], [-0.22, -0.32], [0, -0.36], [0.22, -0.32], [0.34, -0.16], [0.3, 0.02], [0.18, 0.08], [0.06, 0.02], [-0.08, 0.08], [-0.2, 0.06]]), ramp: P2, tone: t, ...f, gloss: 0.3 });
      add({ name: 'Top scoop', type: 'ellipse', e: E(0.02, -0.4, 0.2, 0.17), ramp: P3, tone: t, ...f, gloss: 0.3 });
      return add({ name: 'Cherry', type: 'ellipse', e: E(0.04, -0.6, 0.08, 0.08), ramp: 'coral', tone: 0.6, ...f, gloss: 0.5 });
    case 'burger':
      add({ name: 'Bun', type: 'path', pts: P([[-0.42, 0.24], [0.42, 0.24], [0.4, 0.4], [-0.4, 0.4]]), soft: false, ramp: 'oak', tone: 0.6, ...f });
      add({ name: 'Patty', type: 'path', pts: rrect(X(-0.46), Y(0.02), X(0.46), Y(0.24), 0.1 * k), soft: false, ramp: 'heart', tone: 0.8, ...f });
      add({ name: 'Cheese', type: 'path', pts: P([[-0.44, -0.02], [0.44, -0.02], [0.3, 0.12], [0.18, 0.04], [0.02, 0.14], [-0.16, 0.04], [-0.3, 0.12]]), soft: false, ramp: P3, tone: 0.3, ...f });
      add({ name: 'Lettuce', type: 'line', pts: P([[-0.44, -0.04], [-0.3, 0.02], [-0.16, -0.04], [0, 0.02], [0.16, -0.04], [0.3, 0.02], [0.44, -0.04]]), ramp: 'leaf', tone: 0.8, w: 0.1 * k });
      return add({ name: 'Bun top', type: 'path', pts: P([[-0.44, -0.06], [-0.4, -0.24], [-0.22, -0.4], [0, -0.44], [0.22, -0.4], [0.4, -0.24], [0.44, -0.06]]), sharp: [0, 6], ramp: 'oak', tone: 0.5, ...f, gloss: 0.3 });
    case 'toast':
      add({ name: 'Crust', type: 'path', pts: P([[-0.38, 0.44], [-0.38, -0.12], [-0.48, -0.28], [-0.38, -0.44], [-0.14, -0.46], [0, -0.38], [0.14, -0.46], [0.38, -0.44], [0.48, -0.28], [0.38, -0.12], [0.38, 0.44]]), sharp: [0, 10], ramp: 'oak', tone: 0.9, ...f });
      add({ name: 'Bread', type: 'path', pts: P([[-0.3, 0.36], [-0.3, -0.1], [-0.38, -0.26], [-0.3, -0.36], [-0.12, -0.37], [0, -0.3], [0.12, -0.37], [0.3, -0.36], [0.38, -0.26], [0.3, -0.1], [0.3, 0.36]]), sharp: [0, 10], ramp: 'sand', tone: 0.2, ...f });
      return add({ name: 'Butter', type: 'path', pts: turnPts(rrect(X(-0.14), Y(-0.06), X(0.14), Y(0.12), 0.04 * k), -12, cx, cy), soft: false, ramp: 'butter', tone: 0.15, ...f, gloss: 0.6 });
    case 'pizza':
      add({ name: 'Slice', type: 'path', pts: P([[-0.42, -0.36], [0.42, -0.36], [0, 0.5]]), sharp: [2], ramp: P3, tone: 0.3, ...f });
      add({ name: 'Crust', type: 'path', pts: P([[-0.46, -0.46], [0.46, -0.46], [0.42, -0.3], [-0.42, -0.3]]), ramp: 'oak', tone: 0.6, ...f });
      for (const [a, b] of [[-0.14, -0.14], [0.14, -0.1], [0, 0.14]]) add({ name: 'Topping', type: 'ellipse', e: E(a, b, 0.08, 0.08), ramp: 'coral', tone: 0.8, ...f });
      return null;
    case 'bolt':
      return add({ name: 'Bolt', type: 'path', pts: P([[0.1, -0.5], [-0.26, 0.06], [-0.02, 0.06], [-0.12, 0.5], [0.28, -0.08], [0.02, -0.08]]), soft: false, ramp: P3, tone: t, ...f });
    case 'note':
      add({ name: 'Note head', type: 'ellipse', e: E(-0.14, 0.32, 0.17, 0.13, -20), ramp: P1, tone: t, ...f });
      add({ name: 'Stem', type: 'path', pts: rrect(X(-0.02), Y(-0.44), X(0.06), Y(0.3), 0.03 * k), soft: false, ramp: P1, tone: t, ...f });
      return add({ name: 'Flag', type: 'path', pts: P([[0.04, -0.44], [0.28, -0.3], [0.3, -0.1], [0.2, 0], [0.22, -0.16], [0.04, -0.24]]), ramp: P1, tone: t, ...f });
    case 'balloon':
      L([[0, 0.24], [0.06, 0.34], [-0.04, 0.42], [0.02, 0.52]], 0.04, P1, 1);
      add({ name: 'Knot', type: 'path', pts: P([[0, 0.18], [-0.06, 0.26], [0.06, 0.26]]), soft: false, ramp: P2, tone: t + 0.2, ...f });
      return add({ name: 'Balloon', type: 'path', pts: P([[0, 0.2], [-0.2, 0.08], [-0.3, -0.14], [-0.26, -0.36], [-0.1, -0.48], [0.1, -0.48], [0.26, -0.36], [0.3, -0.14], [0.2, 0.08]]), ramp: P2, tone: t, ...f, gloss: 0.5 });
    case 'bag':
      L(A(0, -0.16, 0.16, 0.22, 180, 360, 8), 0.07, P1, t + 0.4);
      add({ name: 'Bag', type: 'path', pts: P([[-0.36, -0.16], [0.36, -0.16], [0.42, 0.44], [-0.42, 0.44]]), soft: false, ramp: P2, tone: t, ...f });
      return add({ name: 'Bag fold', type: 'path', pts: P([[-0.36, -0.16], [0.36, -0.16], [0.35, -0.08], [-0.35, -0.08]]), soft: false, ramp: P2, tone: t + 0.5, ...f });
    case 'cart':
      add({ name: 'Basket', type: 'path', pts: P([[-0.46, -0.32], [0.46, -0.32], [0.36, 0.14], [-0.3, 0.14]]), soft: false, ramp: P1, tone: t, ...f });
      L([[-0.5, -0.46], [-0.4, -0.46], [-0.3, 0.24], [0.36, 0.24]], 0.07, P1, t + 0.3);
      add({ name: 'Wheel', type: 'ellipse', e: E(-0.22, 0.38, 0.09, 0.09), ramp: P1, tone: t + 0.4, ...f });
      return add({ name: 'Wheel', type: 'ellipse', e: E(0.26, 0.38, 0.09, 0.09), ramp: P1, tone: t + 0.4, ...f });
    case 'bus':
      add({ name: 'Bus', type: 'path', pts: rrect(X(-0.5), Y(-0.34), X(0.5), Y(0.24), 0.12 * k), soft: false, ramp: P2, tone: t, ...f });
      add({ name: 'Windows', type: 'path', pts: rrect(X(-0.42), Y(-0.24), X(0.42), Y(-0.04), 0.05 * k), soft: false, ramp: P1, tone: 0.2, ...f });
      add({ name: 'Wheel', type: 'ellipse', e: E(-0.26, 0.26, 0.12, 0.12), ramp: 'iron', tone: 1.4, ...f });
      return add({ name: 'Wheel', type: 'ellipse', e: E(0.28, 0.26, 0.12, 0.12), ramp: 'iron', tone: 1.4, ...f });
    case 'train':
      add({ name: 'Train', type: 'path', pts: P([[-0.5, 0.24], [-0.5, -0.28], [0.2, -0.28], [0.42, -0.16], [0.5, 0.02], [0.5, 0.24]]), sharp: [0, 1, 5], ramp: P2, tone: t, ...f });
      add({ name: 'Windows', type: 'path', pts: rrect(X(-0.42), Y(-0.18), X(0.22), Y(-0.02), 0.04 * k), soft: false, ramp: P1, tone: 0.2, ...f });
      return L([[-0.56, 0.34], [0.56, 0.34]], 0.06, P1, t + 0.4);
    case 'plane': {
      const half = [[0.5, 0], [0.42, -0.06], [0.08, -0.06], [-0.12, -0.46], [-0.24, -0.46], [-0.1, -0.06], [-0.36, -0.06], [-0.44, -0.2], [-0.52, -0.2], [-0.47, -0.02]];
      const pts = turnPts(P([...half, ...half.slice(1).reverse().map(([a, b]) => [a, -b])]), dir, cx, cy);
      return add({ name: 'Plane', type: 'path', pts, soft: false, ramp: P1, tone: t, ...f });
    }
    case 'walker':
      add({ name: 'Head', type: 'ellipse', e: E(0.04, -0.38, 0.11, 0.11), ramp: P1, tone: t, ...f });
      L([[0.02, -0.22], [-0.02, 0.06]], 0.17, P1);
      L([[-0.02, 0.04], [-0.18, 0.24], [-0.26, 0.46]], 0.12, P1);
      L([[-0.02, 0.04], [0.14, 0.24], [0.26, 0.42]], 0.12, P1);
      L([[0.02, -0.18], [-0.16, -0.02], [-0.22, 0.12]], 0.1, P1);
      return L([[0.02, -0.18], [0.16, -0.04], [0.26, 0.06]], 0.1, P1);
    case 'leaf':
      add({ name: 'Leaf', type: 'path', pts: P([[-0.3, 0.42], [-0.36, 0.06], [-0.2, -0.28], [0.1, -0.46], [0.38, -0.46], [0.34, -0.14], [0.14, 0.2], [-0.12, 0.38]]), sharp: [0, 4], ramp: P1, tone: t, ...f });
      return L([[-0.3, 0.42], [-0.06, 0.04], [0.32, -0.42]], 0.05, P1, t + 1);
    case 'snowflake':
      for (const a of [0, 60, 120]) {
        const c = cos(a * DEG) * 0.46;
        const sn = sin(a * DEG) * 0.46;
        L([[-c, -sn], [c, sn]], 0.09, P1);
      }
      return null;
    case 'sun':
      add({ name: 'Rays', type: 'path', pts: starPts(cx, cy, k * 0.5, k * 0.34, 10, -90), soft: false, ramp: P3, tone: t + 0.2, ...f });
      return add({ name: 'Sun', type: 'ellipse', e: E(0, 0, 0.3, 0.3), ramp: P3, tone: t - 0.1, ...f, gloss: 0.3 });
    case 'moon':
      return add({ name: 'Moon', type: 'path', pts: [...arc(cx, cy, k * 0.44, k * 0.44, -60, 200, 12), ...arc(cx + k * 0.18, cy - k * 0.12, k * 0.34, k * 0.34, 180, -40, 10)], ramp: P3, tone: t, ...f });
    case 'suitcase':
      L(A(0, -0.26, 0.14, 0.12, 180, 360, 6), 0.07, P1, t + 0.5);
      add({ name: 'Case', type: 'path', pts: rrect(X(-0.44), Y(-0.26), X(0.44), Y(0.4), 0.1 * k), soft: false, ramp: P2, tone: t, ...f });
      L([[-0.2, -0.26], [-0.2, 0.4]], 0.06, P1, t + 0.3);
      return L([[0.2, -0.26], [0.2, 0.4]], 0.06, P1, t + 0.3);
    case 'cutlery':
      L([[-0.18, -0.46], [-0.18, 0.46]], 0.1, P1);
      L([[-0.28, -0.46], [-0.28, -0.16], [-0.08, -0.16], [-0.08, -0.46]], 0.06, P1);
      add({ name: 'Knife', type: 'path', pts: P([[0.14, 0.46], [0.14, -0.46], [0.3, -0.3], [0.28, 0.02], [0.2, 0.06], [0.2, 0.46]]), soft: false, ramp: P1, tone: t, ...f });
      return null;
    case 'info':
      add({ name: 'Dot', type: 'ellipse', e: E(0, -0.32, 0.11, 0.11), ramp: P1, tone: t, ...f });
      return add({ name: 'Stem', type: 'path', pts: rrect(X(-0.09), Y(-0.12), X(0.09), Y(0.42), 0.04 * k), soft: false, ramp: P1, tone: t, ...f });
    case 'warning':
      add({ name: 'Sign', type: 'path', pts: P([[0, -0.46], [0.5, 0.42], [-0.5, 0.42]]), ramp: P3, tone: 0.3, ...f });
      add({ name: 'Mark', type: 'path', pts: rrect(X(-0.05), Y(-0.18), X(0.05), Y(0.14), 0.03 * k), soft: false, ramp: P1, tone: 1.6, ...f });
      return add({ name: 'Mark dot', type: 'ellipse', e: E(0, 0.26, 0.06, 0.06), ramp: P1, tone: 1.6, ...f });
    case 'drop':
      return add({ name: 'Drop', type: 'path', pts: P([[0, -0.5], [0.3, -0.02], [0.32, 0.18], [0.18, 0.4], [0, 0.46], [-0.18, 0.4], [-0.32, 0.18], [-0.3, -0.02]]), sharp: [0], ramp: P1, tone: t, ...f, gloss: 0.5 });
    case 'apple':
      add({ name: 'Apple', type: 'path', pts: P([[0, -0.24], [0.2, -0.34], [0.38, -0.24], [0.44, 0], [0.34, 0.3], [0.14, 0.44], [0, 0.4], [-0.14, 0.44], [-0.34, 0.3], [-0.44, 0], [-0.38, -0.24], [-0.2, -0.34]]), sharp: [0], ramp: P2, tone: t, ...f, gloss: 0.45 });
      L([[0, -0.24], [0.04, -0.46]], 0.07, 'bark', 1);
      return add({ name: 'Leaf', type: 'path', pts: P([[0.04, -0.38], [0.16, -0.5], [0.32, -0.48], [0.2, -0.38]]), ramp: 'leaf', tone: 0.6, ...f });
    case 'cherries':
      L([[-0.2, 0.18], [-0.02, -0.2], [0.16, -0.46]], 0.05, 'leaf', 1.2);
      L([[0.2, 0.22], [0.14, -0.12], [0.16, -0.46]], 0.05, 'leaf', 1.2);
      add({ name: 'Cherry', type: 'ellipse', e: E(-0.2, 0.28, 0.17, 0.16), ramp: P2, tone: t, ...f, gloss: 0.5 });
      return add({ name: 'Cherry', type: 'ellipse', e: E(0.2, 0.3, 0.17, 0.16), ramp: P2, tone: t + 0.15, ...f, gloss: 0.5 });
    case 'pillow':
      return add({ name: 'Pillow', type: 'path', pts: P([[-0.5, -0.3], [0, -0.22], [0.5, -0.3], [0.42, 0], [0.5, 0.3], [0, 0.22], [-0.5, 0.3], [-0.42, 0]]), sharp: [0, 2, 4, 6], ramp: P1, tone: t, ...f, texture: 'folds', seed: 3 });
    case 'sock':
      add({ name: 'Sock', type: 'path', pts: P([[-0.16, -0.46], [0.18, -0.46], [0.18, 0.08], [0.42, 0.18], [0.46, 0.36], [0.3, 0.46], [-0.06, 0.4], [-0.18, 0.22]]), sharp: [0, 1], ramp: P2, tone: t, ...f });
      add({ name: 'Cuff', type: 'path', pts: P([[-0.18, -0.48], [0.2, -0.48], [0.2, -0.3], [-0.18, -0.3]]), soft: false, ramp: P1, tone: t, ...f });
      return add({ name: 'Stripe', type: 'path', pts: P([[-0.18, -0.14], [0.18, -0.14], [0.18, -0.04], [-0.18, -0.04]]), soft: false, ramp: P3, tone: t, ...f });
    case 'horn':
      add({ name: 'Bell', type: 'path', pts: P([[-0.1, -0.06], [0.3, -0.32], [0.48, -0.36], [0.48, 0.36], [0.3, 0.32], [-0.1, 0.06]]), sharp: [0, 5], ramp: P3, tone: t, ...f, gloss: 0.5 });
      return add({ name: 'Bulb', type: 'ellipse', e: E(-0.28, 0, 0.22, 0.2), ramp: P2, tone: t, ...f, gloss: 0.4 });
    case 'gift':
      add({ name: 'Box', type: 'path', pts: rrect(X(-0.4), Y(-0.16), X(0.4), Y(0.44), 0.05 * k), soft: false, ramp: P2, tone: t, ...f });
      add({ name: 'Lid', type: 'path', pts: rrect(X(-0.46), Y(-0.28), X(0.46), Y(-0.12), 0.05 * k), soft: false, ramp: P2, tone: t - 0.15, ...f });
      add({ name: 'Ribbon', type: 'path', pts: rrect(X(-0.07), Y(-0.28), X(0.07), Y(0.44), 0.02 * k), soft: false, ramp: P3, tone: t, ...f });
      add({ name: 'Bow', type: 'path', pts: P([[0, -0.28], [-0.3, -0.48], [-0.32, -0.3], [0, -0.28], [0.32, -0.3], [0.3, -0.48]]), sharp: [0, 3], ramp: P3, tone: t, ...f });
      return null;
    case 'flower': {
      add({ name: 'Stem', type: 'line', pts: P([[0, 0.1], [0.04, 0.5]]), ramp: 'leaf', tone: 1, w: 0.08 * k });
      add({ name: 'Petals', type: 'path', pts: starPts(cx, Y(-0.1), k * 0.44, k * 0.24, 5, -90), ramp: P2, tone: t, ...f });
      return add({ name: 'Middle', type: 'ellipse', e: E(0, -0.1, 0.14, 0.14), ramp: P3, tone: 0.3, ...f });
    }
    case 'cloud':
      return add({ name: 'Cloud', type: 'path', pts: P([[-0.46, 0.2], [-0.48, 0.02], [-0.32, -0.08], [-0.24, -0.3], [0, -0.36], [0.18, -0.24], [0.36, -0.2], [0.48, 0], [0.44, 0.2]]), sharp: [0, 8], ramp: P1, tone: t, ...f });
    case 'bread':
      add({ name: 'Loaf', type: 'path', pts: P([[-0.5, 0.3], [-0.46, -0.08], [-0.3, -0.3], [0, -0.36], [0.3, -0.3], [0.46, -0.08], [0.5, 0.3]]), sharp: [0, 6], ramp: 'oak', tone: 0.6, ...f, gloss: 0.25 });
      for (const a of [-0.2, 0.04, 0.28]) L([[a - 0.08, -0.04], [a + 0.08, -0.22]], 0.06, 'sand', 0.2);
      return null;
    case 'milk':
      add({ name: 'Carton', type: 'path', pts: P([[-0.3, 0.46], [-0.3, -0.18], [0, -0.44], [0.3, -0.18], [0.3, 0.46]]), soft: false, ramp: P1, tone: 0.1, ...f });
      return add({ name: 'Label', type: 'path', pts: rrect(X(-0.3), Y(0.02), X(0.3), Y(0.28), 0.02 * k), soft: false, ramp: P2, tone: t, ...f });
    case 'phone':
      add({ name: 'Phone', type: 'path', pts: rrect(X(-0.28), Y(-0.46), X(0.28), Y(0.46), 0.1 * k), soft: false, ramp: P2, tone: t + 0.4, ...f });
      return add({ name: 'Screen', type: 'path', pts: rrect(X(-0.2), Y(-0.36), X(0.2), Y(0.28), 0.04 * k), soft: false, ramp: P1, tone: 0.1, ...f, gloss: 0.5 });
    case 'hardhat':
      add({ name: 'Brim', type: 'path', pts: rrect(X(-0.5), Y(0.14), X(0.5), Y(0.28), 0.06 * k), soft: false, ramp: P3, tone: t + 0.2, ...f });
      return add({ name: 'Hat', type: 'path', pts: P([[-0.38, 0.16], [-0.34, -0.12], [-0.16, -0.32], [0.16, -0.32], [0.34, -0.12], [0.38, 0.16]]), sharp: [0, 5], ramp: P3, tone: t, ...f, gloss: 0.5 });
    case 'gear':
      add({ name: 'Gear', type: 'path', pts: starPts(cx, cy, k * 0.5, k * 0.38, 8, -90), soft: false, ramp: P1, tone: t, ...f });
      return add({ name: 'Middle', type: 'ellipse', e: E(0, 0, 0.16, 0.16), ramp: back, tone: o.backTone ?? 1, shade: 0.2 });
    case 'crown':
      return add({ name: 'Crown', type: 'path', pts: P([[-0.44, 0.3], [-0.48, -0.3], [-0.22, -0.04], [0, -0.42], [0.22, -0.04], [0.48, -0.3], [0.44, 0.3]]), sharp: [0, 1, 2, 3, 4, 5, 6], ramp: P3, tone: t, ...f, gloss: 0.5 });
    case 'shoe':
      add({ name: 'Shoe', type: 'path', pts: P([[-0.5, 0.2], [-0.44, -0.26], [-0.18, -0.3], [-0.06, -0.08], [0.3, 0], [0.5, 0.14], [0.5, 0.26]]), sharp: [0, 6], ramp: P2, tone: t, ...f });
      add({ name: 'Sole', type: 'path', pts: rrect(X(-0.52), Y(0.18), X(0.52), Y(0.34), 0.06 * k), soft: false, ramp: P1, tone: 0.2, ...f });
      return add({ name: 'Star patch', type: 'path', pts: starPts(X(-0.24), Y(-0.06), k * 0.13, k * 0.06, 5, -90), ramp: P3, tone: 0.2, ...f });
    case 'ticket':
      add({ name: 'Ticket', type: 'path', pts: P([[-0.5, -0.26], [0.5, -0.26], [0.5, -0.08], [0.42, 0], [0.5, 0.08], [0.5, 0.26], [-0.5, 0.26], [-0.5, 0.08], [-0.42, 0], [-0.5, -0.08]]), soft: false, ramp: P3, tone: t, ...f });
      return L([[0.2, -0.26], [0.2, 0.26]], 0.04, P2, 0.6);
    case 'carrot':
      add({ name: 'Leaves', type: 'path', pts: P([[0.18, -0.3], [0.2, -0.5], [0.3, -0.36], [0.42, -0.48], [0.4, -0.3], [0.5, -0.22], [0.3, -0.18]]), ramp: 'leaf', tone: 0.6, ...f });
      return add({ name: 'Carrot', type: 'path', pts: P([[0.3, -0.24], [0.12, -0.32], [-0.46, 0.46], [0.36, -0.06]]), sharp: [2], ramp: 'peach', tone: 0.9, ...f });
    case 'banana':
      return add({ name: 'Banana', type: 'path', pts: P([[-0.46, -0.3], [-0.36, 0.1], [-0.08, 0.34], [0.3, 0.36], [0.5, 0.2], [0.26, 0.2], [-0.04, 0.12], [-0.28, -0.12], [-0.38, -0.32]]), sharp: [0, 4], ramp: 'butter', tone: 0.3, ...f, gloss: 0.3 });
    case 'pretzel':
      return L([[-0.3, 0.38], [0.1, -0.1], [0.2, -0.34], [0, -0.44], [-0.2, -0.34], [-0.1, -0.1], [0.3, 0.38], [0.44, 0.1], [0.36, -0.2], [0.2, -0.34], [-0.2, -0.34], [-0.36, -0.2], [-0.44, 0.1], [-0.3, 0.38]], 0.14, 'oak', 0.7, { soft: true });
    case 'noodles':
      add({ name: 'Bowl', type: 'path', pts: P([[-0.48, -0.06], [0.48, -0.06], [0.36, 0.3], [0.14, 0.42], [-0.14, 0.42], [-0.36, 0.3]]), sharp: [0, 1], ramp: P2, tone: t, ...f });
      L([[-0.3, -0.06], [-0.2, -0.2], [-0.1, -0.06], [0, -0.2], [0.1, -0.06], [0.2, -0.2], [0.3, -0.06]], 0.06, 'butter', 0.3);
      L([[0.12, -0.12], [0.44, -0.52]], 0.05, 'oak', 0.6);
      return L([[0.2, -0.1], [0.5, -0.46]], 0.05, 'oak', 0.6);
    case 'tooth':
      return add({ name: 'Tooth', type: 'path', pts: P([[-0.36, -0.36], [-0.14, -0.42], [0, -0.34], [0.14, -0.42], [0.36, -0.36], [0.38, -0.08], [0.26, 0.42], [0.12, 0.42], [0, 0.12], [-0.12, 0.42], [-0.26, 0.42], [-0.38, -0.08]]), ramp: P1, tone: 0.05, ...f, gloss: 0.5 });
    default:
      return add({ name: 'Star', type: 'path', pts: starPts(cx, cy, k * 0.5, k * 0.25, 5, -90), ramp: P3, tone: t, ...f });
  }
}

// ---------- pots and plants ----------
// A pot standing at (x, y) `w` wide, `h` tall: round (bellied, with a rim), tapered (a flower pot), square (a
// concrete box), trough (a long planter), bucket (a tin bucket). Returns the soil line's y.
export function pot(add, r, { x = 0, y = 0, w = 14, h = 12, kind = 'tapered', ramp = 'peach', tone = 0.9, texture, sd = 5 } = {}) {
  const hw = w / 2;
  if (kind === 'round') {
    add({ name: 'Pot', type: 'path', pts: [[x - hw * 0.62, y], [x - hw, y - h * 0.45], [x - hw * 0.86, y - h * 0.82], [x + hw * 0.86, y - h * 0.82], [x + hw, y - h * 0.45], [x + hw * 0.62, y]], sharp: [0, 5], ramp, tone, shade: 0.6, rim: 0.45, gloss: 0.35, ...(texture ? { texture, seed: sd } : {}) });
    add({ name: 'Rim', type: 'path', pts: rrect(x - hw * 0.94, y - h - 0.6, x + hw * 0.94, y - h * 0.78, 1.2), soft: false, ramp, tone: tone - 0.25, shade: 0.45, rim: 0.5, gloss: 0.35, cast: 0.35 });
    return y - h + 0.4;
  }
  if (kind === 'square' || kind === 'trough') {
    add({ name: kind === 'trough' ? 'Planter' : 'Planter box', type: 'path', pts: rrect(x - hw, y - h, x + hw, y, 1.4), soft: false, ramp, tone, shade: 0.6, rim: 0.4, texture: texture ?? 'speckle', seed: sd });
    add({ name: 'Lip', type: 'path', pts: rrect(x - hw - 0.8, y - h - 1.2, x + hw + 0.8, y - h + 1.6, 1), soft: false, ramp, tone: tone - 0.3, shade: 0.4, rim: 0.5, cast: 0.35, ...(texture === 'grain' ? { texture: 'grain', seed: sd + 3 } : {}) });
    return y - h;
  }
  if (kind === 'bucket') {
    add({ name: 'Bucket', type: 'path', pts: [[x - hw * 0.8, y], [x - hw, y - h], [x + hw, y - h], [x + hw * 0.8, y]], soft: false, ramp, tone, shade: 0.55, rim: 0.5, gloss: 0.45 });
    add({ name: 'Band', type: 'line', pts: [[x - hw * 0.93, y - h * 0.62], [x + hw * 0.93, y - h * 0.62]], ramp, tone: tone + 0.8, w: 0.8 });
    add({ name: 'Rim', type: 'path', pts: rrect(x - hw - 0.5, y - h - 1, x + hw + 0.5, y - h + 1, 0.9), soft: false, ramp, tone: tone - 0.3, rim: 0.5, gloss: 0.4, cast: 0.3 });
    return y - h;
  }
  add({ name: 'Pot', type: 'path', pts: [[x - hw * 0.72, y], [x - hw * 0.9, y - h * 0.8], [x + hw * 0.9, y - h * 0.8], [x + hw * 0.72, y]], soft: false, ramp, tone, shade: 0.6, rim: 0.4, ...(texture ? { texture, seed: sd } : {}) });
  add({ name: 'Rim', type: 'path', pts: rrect(x - hw, y - h, x + hw, y - h * 0.76, 1), soft: false, ramp, tone: tone - 0.25, shade: 0.45, rim: 0.5, cast: 0.35 });
  return y - h + 0.5;
}
// A plant growing from (x, y) (the soil), about `s` tall. Kinds: ball (a clipped topiary ball), cone (a clipped
// cone), shrub, palm, snake (striped sword leaves), monstera (big split leaves), cactus, tulips, daisies, fern,
// herbs, grass. `pal`: { leaf, leaf2, bloom, bloom2, autumn, snow, wood }. Seasons change the deciduous ones.
export function plant(add, r, { x = 0, y = 0, kind = 'shrub', s = 16, pal, season = 'all', sd = 7 } = {}) {
  const leafR = pal.leaf ?? 'leaf';
  const leaf2 = pal.leaf2 ?? leafR;
  const evergreen = ['cone', 'snake', 'cactus', 'palm', 'monstera'].includes(kind);
  const foliage = season === 'autumn' && !evergreen ? pal.autumn ?? 'peach' : season === 'spring' && !evergreen ? pal.fresh ?? leafR : leafR;
  const snowy = season === 'winter';
  const top = [];
  if (kind === 'ball' || kind === 'shrub') {
    const ball = kind === 'ball';
    if (ball) add({ name: 'Stem', type: 'path', pts: rrect(x - 0.9, y - s * 0.42, x + 0.9, y + 0.5, 0.5), soft: false, ramp: pal.wood ?? 'bark', tone: 1.2, shade: 0.5 });
    const cy = ball ? y - s * 0.62 : y - s * 0.4;
    const rx = ball ? s * 0.38 : s * 0.62;
    const ry = ball ? s * 0.38 : s * 0.42;
    const crown = add({ name: ball ? 'Topiary ball' : 'Shrub', type: 'path', pts: lumpPts(r, x, cy, rx, ry, 0.07, 14, ball ? null : y + 0.4), ramp: snowy && !ball ? leaf2 : foliage, tone: 0.9, shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd, cast: 0.3 });
    if (season === 'spring' || season === 'summer') {
      const bl = pal.bloom ?? 'rose';
      for (let i = 0; i < (ball ? 3 : 4); i++) {
        const a = r.range(-150, -30) * DEG;
        const bx = x + cos(a) * rx * r.range(0.35, 0.75);
        const by = cy + sin(a) * ry * r.range(0.3, 0.7);
        add({ name: 'Blossom', type: 'path', pts: starPts(bx, by, 1.6, 0.9, 5, r.range(0, 70)), ramp: i % 2 ? pal.bloom2 ?? bl : bl, tone: 0.35, shade: 0.3, rim: 0.3, clip: crown.id });
      }
    }
    if (snowy) snowOn(add, r, arc(x, cy, rx * 0.92, ry * 0.92, 200, 340, 6), { ramp: pal.snow ?? 'cream', th: 2.4 });
    top.push(cy - ry);
  } else if (kind === 'cone') {
    add({ name: 'Stem', type: 'path', pts: rrect(x - 0.9, y - 3, x + 0.9, y + 0.5, 0.5), soft: false, ramp: pal.wood ?? 'bark', tone: 1.2 });
    add({ name: 'Clipped cone', type: 'path', pts: [[x, y - s], [x + s * 0.12, y - s * 0.8], [x + s * 0.3, y - s * 0.28], [x + s * 0.26, y - s * 0.16], [x, y - s * 0.12], [x - s * 0.26, y - s * 0.16], [x - s * 0.3, y - s * 0.28], [x - s * 0.12, y - s * 0.8]], sharp: [0], ramp: leaf2, tone: 0.9, shade: 0.65, rim: 0.45, texture: 'leaves', seed: sd, cast: 0.3 });
    if (snowy) snowOn(add, r, [[x - s * 0.22, y - s * 0.5], [x - s * 0.1, y - s * 0.8], [x, y - s * 0.97], [x + s * 0.1, y - s * 0.8], [x + s * 0.22, y - s * 0.5]], { ramp: pal.snow ?? 'cream', th: 1.6 });
    top.push(y - s);
  } else if (kind === 'palm') {
    add({ name: 'Trunk', type: 'path', pts: [[x - 1.6, y], [x - 1.1, y - s * 0.55], [x + 0.2, y - s * 0.62], [x + 1.3, y - s * 0.56], [x + 1.6, y]], ramp: pal.wood ?? 'bark', tone: 0.9, shade: 0.5, rim: 0.4, texture: 'stripes', seed: sd });
    const n = 6;
    for (let i = 0; i < n; i++) {
      const a = lerp(-165, -15, i / (n - 1)) + r.range(-8, 8);
      const len = s * r.range(0.42, 0.55);
      const ox = x;
      const oy = y - s * 0.62;
      const tip = [ox + cos(a * DEG) * len, oy + sin(a * DEG) * len * 0.7 + len * 0.25];
      const mid = [ox + cos(a * DEG) * len * 0.55, oy + sin(a * DEG) * len * 0.55 - 2];
      const nx = -sin(a * DEG) * 2.4;
      const ny = cos(a * DEG) * 2.4;
      add({ name: 'Frond', type: 'path', pts: [[ox, oy], [mid[0] + nx, mid[1] + ny], tip, [mid[0] - nx, mid[1] - ny]], sharp: [0, 2], ramp: i % 2 ? leafR : leaf2, tone: 0.85, shade: 0.55, rim: 0.45, cast: 0.3 });
    }
    top.push(y - s);
  } else if (kind === 'snake') {
    const n = 6;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const bx = x + (t - 0.5) * s * 0.42;
      const hh = s * (0.62 + 0.38 * sin(PI * t)) * r.range(0.85, 1.05);
      const lean = (t - 0.5) * s * 0.2;
      add({ name: 'Sword leaf', type: 'path', pts: [[bx - 1.6, y], [bx - 1.9 + lean * 0.5, y - hh * 0.6], [bx + lean, y - hh], [bx + 1.9 + lean * 0.5, y - hh * 0.6], [bx + 1.6, y]], sharp: [0, 2, 4], ramp: i % 2 ? leafR : leaf2, tone: 0.8 + (i % 3) * 0.15, shade: 0.55, rim: 0.4, texture: 'stripes', seed: sd + i, cast: 0.25 });
    }
    top.push(y - s);
  } else if (kind === 'monstera') {
    const n = 4;
    for (let i = 0; i < n; i++) {
      const a = lerp(-150, -30, i / (n - 1)) + r.range(-10, 10);
      const len = s * r.range(0.5, 0.7);
      const tx = x + cos(a * DEG) * len * 0.75;
      const ty = y + sin(a * DEG) * len * 0.75;
      add({ name: 'Leaf stem', type: 'line', pts: [[x, y], [x + cos(a * DEG) * len * 0.4, y + sin(a * DEG) * len * 0.45], [tx, ty]], ramp: leaf2, tone: 1.2, w: 0.9 });
      const lr = s * 0.22;
      const leafPts = [];
      for (let k = 0; k <= 12; k++) {
        const u = (k / 12) * TAU;
        const notch = k % 3 === 1 && k > 1 && k < 11 ? 0.62 : 1;
        leafPts.push([tx + cos(u) * lr * notch, ty + sin(u) * lr * 0.82 * notch]);
      }
      add({ name: 'Split leaf', type: 'path', pts: leafPts, ramp: i % 2 ? leafR : leaf2, tone: 0.75, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.35 });
      add({ name: 'Vein', type: 'line', pts: [[tx - lr * 0.7, ty + lr * 0.3], [tx, ty], [tx + lr * 0.7, ty - lr * 0.3]], ramp: leafR, tone: 0.2, w: 0.5, alpha: 0.6 });
    }
    top.push(y - s * 0.8);
  } else if (kind === 'cactus') {
    const w = s * 0.2;
    add({ name: 'Cactus', type: 'path', pts: capsule(x - w, y - s, x + w, y + 1), ramp: leaf2, tone: 0.8, shade: 0.6, rim: 0.45, texture: 'stripes', seed: sd });
    const side = r.chance(0.5) ? 1 : -1;
    add({ name: 'Arm', type: 'path', pts: [[x + side * w * 0.6, y - s * 0.42], [x + side * w * 2.1, y - s * 0.46], [x + side * w * 2.4, y - s * 0.75], [x + side * w * 1.5, y - s * 0.8], [x + side * w * 1.4, y - s * 0.56], [x + side * w * 0.6, y - s * 0.54]], ramp: leaf2, tone: 0.95, shade: 0.55, rim: 0.4, cast: 0.3 });
    add({ name: 'Flower', type: 'path', pts: starPts(x, y - s - 0.6, 2.2, 1.1, 5, -90), ramp: pal.bloom ?? 'rose', tone: 0.35, shade: 0.3, rim: 0.3, cast: 0.3 });
    top.push(y - s);
  } else if (kind === 'tulips' || kind === 'daisies' || kind === 'herbs' || kind === 'grass' || kind === 'fern') {
    const n = kind === 'fern' ? 7 : kind === 'herbs' || kind === 'grass' ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0.5;
      const bx = x + (t - 0.5) * s * 0.8;
      const hh = s * r.range(0.62, 1);
      const lean = (t - 0.5) * 6;
      if (kind === 'fern' || kind === 'grass' || kind === 'herbs' || snowy) {
        const ang = -90 + (t - 0.5) * 80;
        const len = hh * (kind === 'fern' ? 0.9 : 0.75);
        add({ name: kind === 'fern' ? 'Frond' : 'Leaf', type: 'path', pts: [[bx, y], [bx + cos((ang - 14) * DEG) * len * 0.5, y + sin((ang - 14) * DEG) * len * 0.5], [bx + cos(ang * DEG) * len, y + sin(ang * DEG) * len], [bx + cos((ang + 14) * DEG) * len * 0.5, y + sin((ang + 14) * DEG) * len * 0.5]], sharp: [0, 2], ramp: i % 2 ? leafR : leaf2, tone: snowy ? 1.2 : 0.8, shade: 0.55, rim: 0.4, ...(kind === 'fern' ? { texture: 'leaves', seed: sd + i } : {}), cast: 0.25 });
        continue;
      }
      add({ name: 'Stem', type: 'line', pts: [[bx, y], [bx + lean * 0.5, y - hh * 0.5], [bx + lean, y - hh]], ramp: leafR, tone: 1, w: 1 });
      if (i % 2 === 0) add({ name: 'Leaf', type: 'path', pts: [[bx, y], [bx - 3, y - hh * 0.4], [bx - 0.4, y - hh * 0.55]], sharp: [0, 2], ramp: leaf2, tone: 0.9, shade: 0.5, rim: 0.4 });
      const bl = i % 2 ? pal.bloom2 ?? pal.bloom ?? 'rose' : pal.bloom ?? 'rose';
      if (kind === 'tulips') add({ name: 'Tulip', type: 'path', pts: [[bx + lean - 2.4, y - hh - 1], [bx + lean - 2.6, y - hh - 4.2], [bx + lean - 1.2, y - hh - 3], [bx + lean, y - hh - 5], [bx + lean + 1.2, y - hh - 3], [bx + lean + 2.6, y - hh - 4.2], [bx + lean + 2.4, y - hh - 1], [bx + lean, y - hh + 0.6]], sharp: [1, 3, 5], ramp: bl, tone: 0.5, shade: 0.5, rim: 0.4, gloss: 0.25, cast: 0.3 });
      else {
        add({ name: 'Daisy', type: 'path', pts: starPts(bx + lean, y - hh - 1.6, 3, 1.5, 7, r.range(0, 50)), ramp: bl, tone: 0.3, shade: 0.4, rim: 0.3, cast: 0.3 });
        add({ name: 'Middle', type: 'ellipse', e: { cx: bx + lean, cy: y - hh - 1.6, rx: 1.1, ry: 1.1 }, ramp: pal.bloom3 ?? 'butter', tone: 0.6, shade: 0.4 });
      }
    }
    if (snowy) snowOn(add, r, [[x - s * 0.4, y - 0.5], [x, y - 1], [x + s * 0.4, y - 0.5]], { ramp: pal.snow ?? 'cream', th: 1.8 });
    top.push(y - s);
  }
  return top[0] ?? y - s;
}
// A city street tree: a round crown (or bare branches in winter), its trunk, a grate at its foot and maybe a
// railing round it. `pal`: { leaf, leaf2, autumn, bloom, wood, metal, snow }; `lights`: fairy lights (lit at night).
export function streetTree(add, r, { x = 0, h = 70, pal, season = 'all', guard = true, lights = false, night = false, sd = 9, kind = 'round' } = {}) {
  const wood = pal.wood ?? 'bark';
  const metal = pal.metal ?? 'iron';
  const tw = max(3, h * 0.07);
  add({ name: 'Grate', type: 'path', pts: rrect(x - tw * 3.4, -2.4, x + tw * 3.4, 0.4, 1), soft: false, ramp: metal, tone: 1.4, shade: 0.4, rim: 0.3, texture: 'weave', seed: sd });
  add({ name: 'Trunk', type: 'path', pts: [[x - tw * 0.75, 0], [x - tw * 0.5, -h * 0.4], [x - tw * 0.95, -h * 0.55], [x - tw * 0.3, -h * 0.52], [x, -h * 0.62], [x + tw * 0.3, -h * 0.52], [x + tw * 0.95, -h * 0.58], [x + tw * 0.5, -h * 0.4], [x + tw * 0.75, 0]], sharp: [0, 8], ramp: wood, tone: 1, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd + 1 });
  const cy = -h * 0.66;
  const rx = kind === 'tall' ? h * 0.24 : h * 0.36;
  const ry = kind === 'tall' ? h * 0.36 : h * 0.3;
  let crown = null;
  if (season === 'winter') {
    for (const [a, len] of [[-120, 0.36], [-95, 0.42], [-62, 0.38], [-145, 0.22], [-35, 0.24]]) {
      const ex = x + cos(a * DEG) * h * len;
      const ey = -h * 0.55 + sin(a * DEG) * h * len;
      add({ name: 'Branch', type: 'line', pts: [[x, -h * 0.5], [lerp(x, ex, 0.5) + r.range(-1.5, 1.5), lerp(-h * 0.5, ey, 0.5)], [ex, ey]], ramp: wood, tone: 1.1, w: 1.8, taper: true });
      snowOn(add, r, [[ex - 2.6, ey + 0.8], [ex, ey - 0.2], [ex + 2.6, ey + 0.8]], { ramp: pal.snow ?? 'cream', th: 1.4, drips: 0 });
    }
  } else {
    const foliage = season === 'autumn' ? pal.autumn ?? 'peach' : season === 'spring' ? pal.bloom ?? 'rose' : pal.leaf ?? 'leaf';
    const foliage2 = season === 'autumn' ? pal.autumn2 ?? pal.autumn ?? 'butter' : season === 'spring' ? pal.bloom2 ?? pal.bloom ?? 'rose' : pal.leaf2 ?? pal.leaf ?? 'leaf';
    crown = add({ name: 'Crown', type: 'path', pts: lumpPts(r, x, cy, rx, ry, 0.09, 16), ramp: foliage, tone: season === 'spring' ? 0.55 : 0.95, shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd + 2 });
    for (const [dx, dy, k] of [[-0.42, 0.18, 0.5], [0.4, 0.12, 0.55], [0.02, -0.38, 0.5]]) add({ name: 'Leaf clump', type: 'path', pts: lumpPts(r, x + dx * rx, cy + dy * ry, rx * k, ry * k, 0.1, 12), ramp: foliage2, tone: season === 'spring' ? 0.4 : 0.75, shade: 0.55, rim: 0.5, texture: 'leaves', seed: sd + 3, cast: 0.35, clip: crown.id });
  }
  if (lights) {
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      pts.push([x - rx * 0.86 + t * rx * 1.72, cy + ry * 0.12 + sin(t * PI * 2) * ry * 0.18]);
    }
    add({ name: 'Light string', type: 'line', pts, ramp: metal, tone: 1.6, w: 0.5 });
    for (const [i, [lx, ly]] of pts.entries()) {
      if (i % 2) continue;
      add({ name: 'Fairy light', type: 'ellipse', e: { cx: lx, cy: ly + 0.8, rx: 1, ry: 1.2 }, ...(night ? { color: '#fff2b8', flat: true } : { ramp: 'butter', tone: 0.6 }), shade: 0.2, gloss: 0.5, outline: !night });
      if (night) add({ name: 'Fairy glow', type: 'ellipse', e: { cx: lx, cy: ly + 0.8, rx: 3.4, ry: 3.4 }, color: '#ffe7a0', flat: true, alpha: 0.35, blur: 1.8, outline: false });
    }
  }
  if (!guard && season !== 'winter') {
    add({ name: 'Roots', type: 'path', pts: [[x - tw * 2, 0.2], [x - tw * 0.8, -2.6], [x, -1.6], [x + tw * 0.8, -2.6], [x + tw * 2, 0.2]], sharp: [0, 4], ramp: wood, tone: 1.1, shade: 0.5, rim: 0.3 });
    for (const [dx, k] of [[-tw * 2.6, 'bloom'], [tw * 2.4, 'bloom2']]) {
      add({ name: 'Flower tuft', type: 'path', pts: lumpPts(r, x + dx, -1.8, 4.2, 2.4, 0.15, 10, 0.3), ramp: pal.leaf ?? 'leaf', tone: 0.85, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd + 5 });
      add({ name: 'Flower', type: 'path', pts: starPts(x + dx, -4, 2.2, 1.1, 5, 30), ramp: pal[k] ?? 'rose', tone: 0.4, shade: 0.4, rim: 0.4 });
    }
  }
  if (guard) {
    add({ name: 'Guard post', type: 'path', pts: rrect(x - tw * 3, -14, x - tw * 3 + 1.8, 0, 0.8), soft: false, ramp: metal, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3 });
    add({ name: 'Guard post', type: 'path', pts: rrect(x + tw * 3 - 1.8, -14, x + tw * 3, 0, 0.8), soft: false, ramp: metal, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3 });
    add({ name: 'Guard hoop', type: 'line', pts: arc(x, -12.5, tw * 3 - 0.9, 3.2, 180, 360, 10), ramp: metal, tone: 0.9, w: 1.6 });
    add({ name: 'Guard rail', type: 'line', pts: [[x - tw * 3 + 0.9, -6], [x + tw * 3 - 0.9, -6]], ramp: metal, tone: 1, w: 1.3 });
    if (season === 'winter') snowOn(add, r, [[x - tw * 3 - 0.4, -14.6], [x - tw * 3 + 0.9, -15.2], [x - tw * 3 + 2.2, -14.6]], { ramp: pal.snow ?? 'cream', th: 1.2, drips: 0 });
  }
  return { cy, rx, ry, crown };
}
