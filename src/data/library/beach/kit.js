// The water pack's drawing kit (docs/library.md, pack 4 "Water and coast"): what the eleven themes' generators
// (beach, coral_reef, kelp_forest, deep_sea, sunken_ship, harbour, pirate_cove, lighthouse, lakeside,
// waterfall_gorge, rainy_marsh) draw with. It lives in the beach's folder because the pack's session owns only its
// theme folders; the other ten import it from here. Shapes in the studio's piece format, painted by the game's own
// painter (render/roompieces/made.js): soft round shapes, one light from the upper left (cool shade, warm light),
// rim and gloss where they help, textures inside, cast shadows on what's under, soft own-colour ink on the
// silhouette only. Cute, never gross: no eye-like spots, no clusters of little dots, sparkles not specks. Every
// draft is a pure function of its seed (the studio's seeded random, never Math.random).
import { bench, lumpPts, unionPts, leafPts, seeded, r1, DEG } from '../../../render/roompieces/nature.js';
import { madeBox } from '../../../render/roompieces/made.js';
import { rampOf, hsl, hex, familyNotes } from '../../../../tools/studio/core/palettes.js';

export { lumpPts, unionPts, leafPts, seeded, r1, DEG };
const { cos, sin, abs, min, max, hypot, PI, round, sqrt, atan2 } = Math;
export const TAU = PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------- palettes ----------
// A theme's ramps the Colours tool's way (tools/studio/core/palettes.js rampOf): each from one colour, its lights
// warmer and paler, its shades cooler and darker, its deepest a soft ink. Light materials (sand, foam, sails, pale
// stone) keep their lightness (rampOf stops at a mid tone): the same steps, lifted.
const WARM = 48;
const COOL = 262;
const toward = (h, to, by) => {
  const d = ((to - h + 540) % 360) - 180;
  return h + Math.sign(d) * Math.min(Math.abs(d), by);
};
export function rampLight(h, s, l) {
  const L = Math.max(0.6, Math.min(0.86, l));
  return [
    hex([toward(h, WARM, 12), s * 0.7, Math.min(0.97, L + 0.11)]),
    hex([toward(h, WARM, 6), s * 0.85, Math.min(0.93, L + 0.04)]),
    hex([h, s, L - 0.06]),
    hex([toward(h, COOL, 12), s * 0.9, L - 0.25]),
    hex([toward(h, COOL, 22), Math.max(0.18, s * 0.7), Math.max(0.2, L - 0.5)]),
  ];
}
// { role: '#hex' | { c, s, l, light } } -> { <theme>_<role>: [5 colours, lit .. deep] }
export function makePalette(theme, bases) {
  const out = {};
  for (const [role, o] of Object.entries(bases)) {
    const { c, s, l, light } = typeof o === 'string' ? { c: o } : o;
    const [h, s0, l0] = hsl(c);
    const S = s ?? Math.max(0.28, Math.min(0.75, s0));
    out[`${theme}_${role}`] = light ? rampLight(h, S, l ?? l0) : rampOf(h, S, l ?? l0);
  }
  return out;
}
// What's wrong with a palette, in plain words (the Colours tool's own check).
export const paletteNotes = (pal) => familyNotes(Object.entries(pal).map(([role, ramp]) => ({ role, ramp })));

// ---------- seeds and settings ----------
// (a name's own number, so each family's seeds draw their own numbers)
export function hashStr(s) {
  let h = 2166136261;
  for (const ch of String(s)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100000;
}
const isNum = (s) => Array.isArray(s) && s.length === 2 && typeof s[0] === 'number' && typeof s[1] === 'number';
// A family's settings from a seed: numbers within their range (to a hundredth), choices picked.
export function paramsOf(spec, r) {
  const out = {};
  for (const [k, s] of Object.entries(spec)) out[k] = isNum(s) ? round(r.range(s[0], s[1]) * 100) / 100 : r.pick(s);
  return out;
}

// ---------- families ----------
// A family of props, as the studio's Library tool reads one (tools/studio/core/library.js): draft(seed) a new prop,
// draft(seed, params) the same family from given settings (kept on the item: "more like the hearted" breeds them),
// draft(seed, params, { season } | { time: 'night' }) its season or night look. `draw(k)` draws into
// k = { r, rv, q, add, data, seed, season, time, night } (q: its settings; rv: a second random for the touches only a
// season or a night look has, so a variant never shifts the shapes the plain one has) and returns its extras:
// { name, tags, moves, glow, contact, hint, rests, layer, mount, main, accent }.
export function family(theme, id, name, cat, tags, draw, o = {}) {
  const spec = o.spec ?? null;
  return {
    id,
    name,
    kind: 'prop',
    cat,
    tags,
    spec,
    seasons: o.seasons ?? [],
    night: !!o.night,
    draft(seed, params = null, opts = null) {
      const op = opts ?? {};
      const season = op.season ?? 'all';
      const time = op.time ?? null;
      const h = hashStr(`${theme}/${id}`);
      const q = params ?? (spec ? paramsOf(spec, seeded(seed * 7919 + h)) : {});
      const r = seeded(seed * 131 + h);
      const rv = seeded(seed * 977 + h + 1);
      const { data, add } = bench({ name, cat, rests: o.rests ?? 'floor', layer: o.layer ?? 'mid', main: o.main, accent: o.accent, light: o.light ?? -115 });
      const ex = draw({ r, rv, q, add, data, seed, season, time, night: time === 'night', theme }) ?? {};
      return finishProp(data, ex, { theme, id, name, cat, tags, seed, season, time, q, spec });
    },
  };
}
function finishProp(data, ex, { theme, id, name, cat, tags, seed, season, time, q, spec }) {
  if (ex.contact !== undefined) {
    if (ex.contact) data.contact = ex.contact;
    else delete data.contact;
  }
  for (const k of ['main', 'accent', 'rests', 'layer', 'mount']) if (ex[k]) data[k] = ex[k];
  if (ex.glow?.length) data.glow = ex.glow.map((g) => ({ x: r1(g.x), y: r1(g.y), r: round(g.r ?? 50), c: g.c ?? '#ffd890', k: g.k ?? 0.4, ...(g.flicker ? { flicker: g.flicker } : {}) }));
  const [x0, y0, x1, y1] = madeBox(data);
  const pid = `${theme}_${id}_${seed}`;
  const variant = season !== 'all' ? season : time ?? null;
  const nm = ex.name ?? name;
  const out = {
    id: variant ? `${pid}_${variant}` : pid,
    name: nm,
    theme,
    family: id,
    seed,
    ...(spec ? { params: q } : {}),
    cat,
    tags: [...new Set([...tags, ...(ex.tags ?? []), ...(season !== 'all' ? [season] : []), ...(time ? [time] : [])])],
    season,
    ...(time ? { time } : {}),
    ...(variant ? { variantOf: pid } : {}),
    size: [round(x1 - x0), round(y1 - y0)],
    detail: data.shapes.length,
    ...(ex.moves ? { moves: ex.moves } : {}),
    rests: data.rests,
    layer: data.layer,
    ...(data.mount ? { mount: data.mount } : {}),
    hint: ex.hint ?? `${nm}${variant ? ` (${variant})` : ''}: from the art library`,
    main: data.main,
    ...(data.accent ? { accent: data.accent } : {}),
    light: data.light,
    ...(data.contact ? { contact: data.contact } : {}),
    ...(data.glow ? { glow: data.glow } : {}),
    shapes: data.shapes,
  };
  return out;
}

// ---------- geometry ----------
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
// A rounded box's outline (draw it with soft: false: straight sides, its corners rounded by `rad`).
export function rrect(x0, y0, x1, y1, rad = 1.5, n = 3) {
  const rr = min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
  const out = [];
  const corner = (cx, cy, a0) => {
    for (let k = 0; k <= n; k++) {
      const a = (a0 + (k / n) * 90) * DEG;
      out.push([cx + cos(a) * rr, cy + sin(a) * rr]);
    }
  };
  corner(x0 + rr, y0 + rr, 180);
  corner(x1 - rr, y0 + rr, 270);
  corner(x1 - rr, y1 - rr, 0);
  corner(x0 + rr, y1 - rr, 90);
  return out;
}
// Points round an ellipse (a ring for a 'line' when closed is set: its first point again at the end).
export function ovalPts(cx, cy, rx, ry, n = 20, a0 = 0, a1 = 360, closed = false) {
  const out = [];
  const m = closed ? n + 1 : n;
  for (let i = 0; i < m; i++) {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    out.push([cx + cos(a) * rx, cy + sin(a) * ry]);
  }
  return out;
}
// An arc of points from a0 to a1 degrees (inclusive).
export const arcPts = (cx, cy, rx, ry, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + ((a1 - a0) * i) / n) * DEG;
  return [cx + cos(a) * rx, cy + sin(a) * ry];
});
// A left half (top to bottom, x <= cx) made whole by its mirror about x = cx.
export function sym(half, cx = 0) {
  const back = half.slice(1, -1).reverse().map(([x, y]) => [2 * cx - x, y]);
  return [...half, ...back];
}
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
// A closed outline round a line of points, w0 wide at its start and w1 at its end, `bulge` swelling its middle
// (a branch, a blade, a stalk, a trunk). Its tip is the middle index (sp.length - 1).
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
// A line sagging between two points (a rope, a garland, a chain): `sag` px at its middle.
export function sagLine([ax, ay], [bx, by], sag, n = 8) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [lerp(ax, bx, t), lerp(ay, by, t) + sag * 4 * t * (1 - t)];
  });
}
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export function turn(pts, deg, ox = 0, oy = 0) {
  const c = cos(deg * DEG);
  const s = sin(deg * DEG);
  return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
}
export const scale = (pts, kx, ky = kx, ox = 0, oy = 0) => pts.map(([x, y]) => [ox + (x - ox) * kx, oy + (y - oy) * ky]);
export const flipX = (pts, cx = 0) => pts.map(([x, y]) => [2 * cx - x, y]);
// A star's outline (n points, R out, R * k in), soft by default: a starfish, a sparkle, a flower.
export function starPts(x, y, R, k = 0.48, n = 5, rot = -90) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + (i * 180) / n) * DEG;
    const d = i % 2 ? R * k : R;
    out.push([x + cos(a) * d, y + sin(a) * d]);
  }
  return out;
}
// An edge of soft scallops from (x0, y) to (x1, y), `n` bumps `h` deep (downward when h > 0): a parasol's rim,
// an awning's hem, a frill.
export function scallops(x0, x1, y, n, h, k = 3) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n;
    const b = x0 + ((x1 - x0) * (i + 1)) / n;
    for (let j = i ? 1 : 0; j <= k; j++) {
      const t = j / k;
      out.push([lerp(a, b, t), y + h * sin(PI * t)]);
    }
  }
  return out;
}
// The y of a closed outline's top at x (for setting things on a rock or a roof).
export function topAt(pts, x) {
  let best = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    if ((ax - x) * (bx - x) > 0 || ax === bx) continue;
    const y = ay + ((x - ax) / (bx - ax)) * (by - ay);
    best = Math.min(best, y);
  }
  return Number.isFinite(best) ? best : 0;
}
// A tuft of pointed blades as one outline (from x - w/2 to x + w/2 at y0, n blades fanning up to h).
export function tuftPts(r, x, w, h, n, lean = 0, y0 = 0) {
  const pts = [[x - w / 2, y0]];
  const sharp = [0];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const bx = x - w / 2 + t * w;
    const hh = h * (0.55 + 0.45 * sin(PI * t)) * r.range(0.82, 1.12);
    const tip = [bx + (t - 0.5) * w * 0.9 + lean * hh * 0.35 + r.range(-1.2, 1.2), y0 - hh];
    if (i > 0) pts.push([bx - (w / n) * 0.5, y0 - hh * r.range(0.16, 0.3)]);
    pts.push(tip);
    sharp.push(pts.length - 1);
  }
  pts.push([x + w / 2, y0]);
  sharp.push(pts.length - 1);
  return { pts, sharp };
}
// A wavy line across (x0..x1) about y: `amp` high, `waves` humps (a water line, a seam of foam).
export const wavePts = (x0, x1, y, amp, waves, n = 16, ph = 0) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  return [lerp(x0, x1, t), y + sin(t * waves * TAU + ph) * amp];
});

// ---------- painting shorthands ----------
// (a texture's own seed)
const sd = (r) => r.int(1, 99);
// A filled body: soft round outline through its points.
export const body = (add, pts, ramp, o = {}) => add({ name: o.name ?? 'Body', type: 'path', pts, ramp, tone: 1.1, shade: 0.6, rim: 0.4, ...o });
// A filled ellipse.
export const blob = (add, cx, cy, rx, ry, ramp, o = {}) => add({ name: o.name ?? 'Blob', type: 'ellipse', e: { cx, cy, rx, ry, ...(o.a ? { a: o.a } : {}) }, ramp, tone: 1.1, shade: 0.55, rim: 0.4, ...o, a: undefined });
// A stroke.
export const line = (add, pts, ramp, o = {}) => add({ name: o.name ?? 'Line', type: 'line', pts, ramp, tone: 2.8, w: 0.8, ...o });
// A box with straight sides and soft corners.
export const box = (add, x0, y0, x1, y1, ramp, o = {}) => add({ name: o.name ?? 'Box', type: 'path', pts: rrect(x0, y0, x1, y1, o.rad ?? 1.4), soft: false, ramp, tone: 1.1, shade: 0.55, rim: 0.4, ...o, rad: undefined });
// A sparkle shape (a glint on gold, glass or water): four soft points, never a speck.
export const glint = (add, x, y, s, ramp = 'cream', o = {}) => add({ name: 'Glint', type: 'path', pts: starPts(x, y, s, 0.28, 4, 0), ramp, tone: 0, shade: 0, outline: false, gloss: 0.6, ...o });

// ---------- shared bits ----------
// A low mound of sand, mud or moss at a foot (flat underneath), so a thing sits in the ground, not on it.
export function mound(add, r, { x = 0, y = 0, w = 30, h = 5, ramp = 'sand', tone = 0.9, texture = 'speckle', name = 'Sand', shade = 0.4, cast = 0 } = {}) {
  const pts = [[x - w / 2, y + 0.6]];
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    pts.push([x - w / 2 + t * w, y - h * Math.pow(sin(PI * t), 0.8) * r.range(0.85, 1.12)]);
  }
  pts.push([x + w / 2, y + 0.6]);
  return add({ name, type: 'path', pts, sharp: [0, pts.length - 1], ramp, tone, shade, rim: 0.5, texture, seed: sd(r), cast });
}
// A flame from its foot (x, y), `h` tall: a soft outer tongue, a gold heart, a pale core (night lights).
export function flame(add, x, y, h, { w = h * 0.6, outer = 'coral', mid = 'butter', core = 'cream', lean = 0 } = {}) {
  const tongue = (k, ramp, tone) => add({ name: 'Flame', type: 'path', pts: [[x - w * 0.5 * k, y - h * 0.18 * k], [x - w * 0.42 * k, y - h * 0.55 * k], [x + lean * k, y - h * k], [x + w * 0.42 * k, y - h * 0.55 * k], [x + w * 0.5 * k, y - h * 0.18 * k], [x, y + 0.4]], sharp: [2], ramp, tone, shade: 0.15, rim: 0.2, outline: k === 1, gloss: 0.5 });
  return [tongue(1, outer, 1), tongue(0.72, mid, 0.55), tongue(0.42, core, 0.1)];
}
// A wooden post or piling: a soft-topped plank of wood, its grain up the length; rope wrapped round it if asked.
export function post(add, r, { x = 0, y = 0, h = 40, w = 6, ramp = 'oak', tone = 1.2, top = 'round', rope = 0, ropeRamp = 'cream', lean = 0, name = 'Post', cast = 0.3 } = {}) {
  const hw = w / 2;
  const tx = x + lean;
  const pts = [[x - hw, y + 0.5], [lerp(x, tx, 0.5) - hw * 1.02, y - h * 0.5], [tx - hw * 0.96, y - h + (top === 'round' ? hw * 0.7 : 0.6)]];
  if (top === 'round') pts.push([tx - hw * 0.4, y - h - hw * 0.2], [tx + hw * 0.35, y - h - hw * 0.25]);
  else pts.push([tx - hw * 0.3, y - h], [tx + hw * 0.5, y - h - 0.3]);
  pts.push([tx + hw * 0.96, y - h + (top === 'round' ? hw * 0.7 : 0.6)], [lerp(x, tx, 0.5) + hw * 1.02, y - h * 0.5], [x + hw, y + 0.5]);
  const p = add({ name, type: 'path', pts, sharp: top === 'round' ? [0, 7] : [0, 2, 5, 6, 7].filter((i) => i < pts.length), ramp, tone, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), cast });
  if (top !== 'round') add({ name: 'End grain', type: 'ellipse', e: { cx: tx + hw * 0.1, cy: y - h + 0.1, rx: hw * 0.95, ry: min(1.6, hw * 0.4) }, ramp, tone: tone - 0.6, shade: 0.2, outline: false, clip: p.id });
  const ropes = [];
  for (let i = 0; i < rope; i++) {
    const yy = y - h * (0.62 + i * 0.07);
    const xx = lerp(x, tx, (h * (0.62 + i * 0.07)) / h);
    ropes.push(add({ name: 'Rope', type: 'path', pts: [[xx - hw - 0.8, yy - 1.1], [xx, yy - 0.2], [xx + hw + 0.8, yy - 1.4], [xx + hw + 0.8, yy + 0.9], [xx, yy + 1.9], [xx - hw - 0.8, yy + 1.2]], ramp: ropeRamp, tone: 1.2, shade: 0.5, rim: 0.35, texture: 'weave', seed: sd(r), cast: 0.4 }));
  }
  return { post: p, ropes, topY: y - h, topX: tx };
}
// A wooden crate: planks across, battens at its sides and a brace, a painted mark on a paper label if asked.
export function crate(add, r, { x = 0, y = 0, w = 30, h = 24, ramp = 'oak', metal = 'iron', planks = 3, brace = true, label = null, labelRamp = 'paper', tone = 1.15, name = 'Crate' } = {}) {
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  const y0 = y - h;
  const b = box(add, x0, y0, x1, y + 0.4, ramp, { name, tone, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), rad: 1.6 });
  for (let i = 1; i < planks; i++) line(add, [[x0 + 0.6, y0 + (h * i) / planks], [x1 - 0.6, y0 + (h * i) / planks]], ramp, { name: 'Plank seam', tone: 3, w: 0.7, clip: b.id });
  const bw = max(2.4, w * 0.11);
  if (brace) add({ name: 'Brace', type: 'path', pts: [[x0 + bw, y - bw * 0.6], [x0 + bw * 1.9, y], [x1 - bw, y0 + bw * 0.6], [x1 - bw * 1.9, y0]].map(([px, py]) => [px, clamp(py, y0, y)]), soft: false, ramp, tone: tone - 0.15, shade: 0.45, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.45, clip: b.id });
  for (const sx of [x0, x1 - bw]) add({ name: 'Batten', type: 'path', pts: rrect(sx, y0, sx + bw, y + 0.4, 0.8), soft: false, ramp, tone: tone - 0.25, shade: 0.4, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.4 });
  for (const sx of [x0 - 0.3, x1 - 2.6]) for (const sy of [y0 - 0.3, y - 2.6]) add({ name: 'Corner cap', type: 'path', pts: rrect(sx, sy, sx + 2.9, sy + 2.9, 0.7), soft: false, ramp: metal, tone: 1.3, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
  let lab = null;
  if (label) {
    const lw = w * 0.42;
    const lh = h * 0.42;
    lab = add({ name: 'Label', type: 'path', pts: rrect(x - lw / 2, y0 + h * 0.3, x + lw / 2, y0 + h * 0.3 + lh, 1.2), soft: false, ramp: labelRamp, tone: 0.5, shade: 0.35, rim: 0.3, cast: 0.3 });
    label(add, x, y0 + h * 0.3 + lh / 2, min(lw, lh) * 0.42, lab);
  }
  return { body: b, x0, x1, y0, label: lab };
}
// A barrel: bulging staves (grain up them), iron hoops round, its lid; a little tap if asked.
export function barrel(add, r, { x = 0, y = 0, h = 30, w = 0.72, ramp = 'oak', hoop = 'iron', tone = 1.15, tap = false, lid = true, staves = 5, name = 'Barrel' } = {}) {
  const W = h * w;
  const half = [[x, y + 0.5], [x - W * 0.4, y + 0.3], [x - W * 0.5, y - h * 0.5], [x - W * 0.42, y - h + 0.6], [x, y - h]];
  const b = add({ name, type: 'path', pts: sym(half, x), sharp: [1, 3, 5, 7].filter(() => false), ramp, tone, shade: 0.65, rim: 0.45, texture: 'grain', seed: sd(r) });
  for (let i = 1; i < staves; i++) {
    const t = i / staves - 0.5;
    line(add, [[x + t * W * 0.8, y], [x + t * W * 1.0, y - h * 0.5], [x + t * W * 0.84, y - h]], ramp, { name: 'Stave', tone: 2.9, w: 0.6, clip: b.id });
  }
  for (const k of [0.2, 0.8]) {
    const yy = y - h * k;
    const ww = W * (0.5 - 0.08 * abs(k - 0.5) * 2) + 0.6;
    add({ name: 'Hoop', type: 'path', pts: [[x - ww, yy - 1.3], [x, yy - 0.3], [x + ww, yy - 1.3], [x + ww, yy + 1.1], [x, yy + 2.1], [x - ww, yy + 1.1]], ramp: hoop, tone: 1.4, shade: 0.5, rim: 0.5, gloss: 0.35, cast: 0.35 });
  }
  if (lid) add({ name: 'Lid', type: 'ellipse', e: { cx: x, cy: y - h + 0.6, rx: W * 0.41, ry: min(2.6, h * 0.08) }, ramp, tone: tone - 0.5, shade: 0.3, outline: false, clip: b.id });
  if (tap) {
    add({ name: 'Tap', type: 'path', pts: rrect(x - 1.3, y - h * 0.34, x + 1.3, y - h * 0.34 + 4.5, 0.8), soft: false, ramp: 'brass', tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.4 });
    add({ name: 'Tap handle', type: 'path', pts: rrect(x - 2.4, y - h * 0.34 - 1.4, x + 2.4, y - h * 0.34 + 0.2, 0.6), soft: false, ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.3 });
  }
  return { body: b, W };
}
// A coil of rope lying on the ground: three soft rings, the top one with its hole, its loose end trailing.
export function ropeCoil(add, r, { x = 0, y = 0, w = 22, ramp = 'cream', tone = 1.2, rings = 3, name = 'Rope coil' } = {}) {
  const rh = w * 0.13;
  let last = null;
  for (let i = 0; i < rings; i++) {
    const k = 1 - i * 0.07;
    const cy = y - rh * 0.9 - i * rh * 1.05;
    last = add({ name: i ? 'Coil' : name, type: 'ellipse', e: { cx: x + r.range(-0.6, 0.6), cy, rx: (w / 2) * k, ry: rh * 1.3 * k }, ramp, tone: tone + (rings - i) * 0.08, shade: 0.55, rim: 0.4, texture: 'weave', seed: sd(r), cast: i ? 0.45 : 0 });
  }
  const top = last.e;
  add({ name: 'Hole', type: 'ellipse', e: { cx: top.cx + 0.4, cy: top.cy - 0.2, rx: top.rx * 0.5, ry: top.ry * 0.45 }, ramp, tone: 2.6, shade: 0.4, outline: false });
  const ex = x + w * 0.5;
  add({ name: 'Loose end', type: 'path', pts: ribbonOf([[x + w * 0.32, y - rh * 0.6], [ex, y - rh * 0.2], [ex + w * 0.22, y - 0.4], [ex + w * 0.38, y - 1.2]], 2.6, 2), sharp: [], ramp, tone: tone - 0.1, shade: 0.45, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.3 });
  return { top };
}
// A ship's or harbour lantern: a cap and ring, glass panes in a frame, a base. Lit at night (returns its glow).
export function lantern(add, r, { x = 0, y = 0, h = 16, w = 10, metal = 'iron', glass = 'butter', night = false, ring = true, style = 'ship', name = 'Lantern', light = '#ffd890' } = {}) {
  const top = y - h;
  const parts = [];
  if (ring) parts.push(add({ name: 'Ring', type: 'line', pts: ovalPts(x, top - 2.2, 2, 2.1, 12, 0, 360, true), ramp: metal, tone: 2, w: 1 }));
  const capH = h * 0.2;
  parts.push(add({ name: 'Cap', type: 'path', pts: [[x - w * 0.58, top + capH], [x - w * 0.34, top + capH * 0.2], [x, top - 0.6], [x + w * 0.34, top + capH * 0.2], [x + w * 0.58, top + capH]], sharp: [0, 4], ramp: metal, tone: 1.4, shade: 0.5, rim: 0.5, gloss: 0.35 }));
  const g0 = top + capH;
  const g1 = y - h * 0.16;
  const gw = style === 'round' ? w * 0.52 : w * 0.42;
  const glassPts = style === 'round' ? sym([[x, g0], [x - gw * 0.8, g0 + 0.4], [x - gw, (g0 + g1) / 2], [x - gw * 0.8, g1 - 0.4], [x, g1]], x) : rrect(x - gw, g0, x + gw, g1, 1.2);
  const gl = add({ name: 'Glass', type: 'path', pts: glassPts, soft: style === 'round', ramp: night ? 'butter' : glass, tone: night ? 0.1 : 1.3, shade: night ? 0.15 : 0.5, rim: 0.4, gloss: night ? 0.9 : 0.55 });
  parts.push(gl);
  if (night) parts.push(add({ name: 'Flame', type: 'path', pts: [[x, g1 - 1.4], [x - 1.5, g1 - 3.2], [x, (g0 + g1) / 2 - 1.2], [x + 1.5, g1 - 3.2]], sharp: [2], ramp: 'butter', tone: 0, shade: 0, outline: false, gloss: 1 }));
  else parts.push(add({ name: 'Wick', type: 'path', pts: rrect(x - 0.8, g1 - 3.4, x + 0.8, g1 - 0.6, 0.4), soft: false, ramp: 'cream', tone: 1.5, shade: 0.3, outline: false, clip: gl.id }));
  for (const sx of style === 'round' ? [-gw * 0.42, gw * 0.42] : [-gw, 0, gw]) parts.push(line(add, [[x + sx, g0], [x + sx * (style === 'round' ? 1.2 : 1), (g0 + g1) / 2], [x + sx, g1]], metal, { name: 'Frame', tone: 2.2, w: 1.1, clip: style === 'round' ? undefined : undefined }));
  parts.push(add({ name: 'Base', type: 'path', pts: rrect(x - w * 0.5, g1 - 0.4, x + w * 0.5, y, 1), soft: false, ramp: metal, tone: 1.6, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.4 }));
  const glow = night ? [{ x, y: (g0 + g1) / 2, r: 70, c: light, k: 0.55, flicker: 0.12 }] : [];
  return { parts, glow, glassMid: [(g0 + g1) / 2], top: top - 4.2 };
}
// A sea-smoothed rock: a soft lump, its lit top, a crack or two, wet gloss if it's by the water; dressings on top.
export function rock(add, r, { x = 0, y = 0, w = 30, h = 20, ramp = 'stone', tone = 1.2, wob = 0.11, wet = 0.2, cracks = 1, texture = 'speckle', name = 'Rock', cast = 0, shade = 0.65, band = 0, lean = 0 } = {}) {
  // (a boulder's outline: a lump with a flatter top that leans a little, cut flat where it sits)
  const cy = y - h * 0.5;
  const pts = lumpPts(r, x, cy, w / 2, h * 0.58, wob, 14, y + 0.4).map(([px, py]) => [px + (py < cy ? (cy - py) * lean * 0.3 : 0), py < cy ? cy + (py - cy) * 0.86 : py]);
  const b = add({ name, type: 'path', pts, ramp, tone, shade, rim: 0.5, gloss: wet, texture, seed: sd(r), cast });
  add({ name: 'Lit top', type: 'path', pts: lumpPts(r, x - w * 0.12 + lean * 2, y - h * 0.74, w * 0.32, h * 0.2, 0.12, 10), ramp, tone: tone - 0.6, shade: 0.1, outline: false, clip: b.id, alpha: 0.8 });
  if (band > 0) add({ name: 'Wet foot', type: 'path', pts: [...wavePts(x - w, x + w, y - band, 0.7, 3, 12, r.range(0, 6)), [x + w, y + 2], [x - w, y + 2]], ramp, tone: tone + 0.8, shade: 0.3, gloss: 0.45, outline: false, clip: b.id });
  for (let i = 0; i < cracks; i++) {
    const cx = x + r.range(-0.25, 0.25) * w;
    line(add, [[cx, y - h * r.range(0.55, 0.85)], [cx + r.range(-2, 2), y - h * 0.45], [cx + r.range(-3, 3), y - h * r.range(0.1, 0.25)]], ramp, { name: 'Crack', tone: 3.1, w: 0.7, taper: true, clip: b.id });
  }
  return { body: b, pts };
}
// A seashell, `s` across, turned `rot`: scallop (a ribbed fan), conch (a spiral cone), clam (a soft round pair),
// cowrie (a glossy egg), whelk (a twisted cone), sand dollar (a flat round with a soft star). One shape and its marks.
export function shell(add, r, { x = 0, y = 0, s = 8, kind = 'scallop', ramp = 'peach', tone = 0.9, rot = 0, name, cast = 0.35 } = {}) {
  const T = (pts) => (rot ? turn(pts, rot, x, y) : pts);
  if (kind === 'scallop') {
    const fan = [[x - s * 0.18, y], [x - s * 0.5, y - s * 0.32]];
    for (let i = 0; i <= 8; i++) {
      const a = (200 + (i * 140) / 8) * DEG;
      const rr = s * 0.62 * (i % 2 ? 0.95 : 1);
      fan.push([x + cos(a) * rr, y - s * 0.12 + sin(a) * rr * 0.95]);
    }
    fan.push([x + s * 0.5, y - s * 0.32], [x + s * 0.18, y]);
    const b = add({ name: name ?? 'Scallop shell', type: 'path', pts: T(fan), ramp, tone, shade: 0.5, rim: 0.5, gloss: 0.2, cast });
    for (let i = 1; i < 6; i++) {
      const a = (205 + (i * 130) / 6) * DEG;
      line(add, T([[x, y - s * 0.05], [x + cos(a) * s * 0.58, y - s * 0.12 + sin(a) * s * 0.55]]), ramp, { name: 'Rib', tone: tone + 1.3, w: 0.6, taper: true, clip: b.id });
    }
    add({ name: 'Hinge', type: 'path', pts: T([[x - s * 0.24, y + 0.2], [x - s * 0.18, y - s * 0.16], [x + s * 0.18, y - s * 0.16], [x + s * 0.24, y + 0.2]]), ramp, tone: tone + 0.5, shade: 0.3, rim: 0.3 });
    return b;
  }
  if (kind === 'conch' || kind === 'whelk') {
    // lying on its side: the pointed spire up to the left in rings, knobbed shoulders, the flared lip to the right
    // with its soft pink opening
    const L = kind === 'conch' ? s * 1.2 : s * 1.25;
    const W = kind === 'conch' ? s * 0.7 : s * 0.48;
    const pts = T([[x - L * 0.26, y + 0.3], [x - L * 0.4, y - W * 0.3], [x - L * 0.5, y - W * 0.6], [x - L * 0.62, y - W * 0.86], [x - L * 0.42, y - W * 0.8], [x - L * 0.3, y - W * 0.96], [x - L * 0.12, y - W * 0.9], [x + L * 0.04, y - W * 1.04], [x + L * 0.24, y - W * 0.88], [x + L * 0.46, y - W * 0.56], [x + L * 0.56, y - W * 0.18], [x + L * 0.4, y + 0.2]]);
    const b = add({ name: name ?? (kind === 'conch' ? 'Conch shell' : 'Whelk shell'), type: 'path', pts, sharp: [3, 5, 7], ramp, tone, shade: 0.55, rim: 0.5, gloss: 0.3, cast });
    for (const [k, dx] of [[0, -0.5], [1, -0.34], [2, -0.16]]) line(add, T([[x + L * dx, y - W * (0.98 - k * 0.04)], [x + L * (dx - 0.06), y - W * 0.6], [x + L * (dx - 0.02), y - W * 0.3]]), ramp, { name: 'Whorl', tone: tone + 1.3, w: 0.8, taper: true, clip: b.id });
    const lipRamp = kind === 'conch' ? 'coral' : ramp;
    add({ name: 'Opening', type: 'path', pts: T([[x + L * 0.04, y - 0.2], [x + L * 0.1, y - W * 0.62], [x + L * 0.36, y - W * 0.62], [x + L * 0.5, y - W * 0.2], [x + L * 0.36, y - 0.1]]), ramp: lipRamp, tone: kind === 'conch' ? 0.5 : tone + 0.9, shade: 0.35, rim: 0.3, gloss: 0.4, outline: false, clip: b.id });
    return b;
  }
  if (kind === 'cowrie') {
    const b = add({ name: name ?? 'Cowrie shell', type: 'ellipse', e: { cx: x, cy: y - s * 0.32, rx: s * 0.55, ry: s * 0.34, a: rot }, ramp, tone, shade: 0.5, rim: 0.5, gloss: 0.7, cast });
    line(add, T([[x - s * 0.36, y - s * 0.12], [x, y - s * 0.06], [x + s * 0.36, y - s * 0.12]]), ramp, { name: 'Slit', tone: tone + 1.6, w: 0.7, taper: true, clip: b.id });
    return b;
  }
  if (kind === 'dollar') {
    const b = add({ name: name ?? 'Sand dollar', type: 'ellipse', e: { cx: x, cy: y - s * 0.22, rx: s * 0.6, ry: s * 0.24 }, ramp, tone, shade: 0.45, rim: 0.5, cast });
    add({ name: 'Petal mark', type: 'path', pts: starPts(x, y - s * 0.24, s * 0.34, 0.45, 5, -90).map(([px, py]) => [px, y - s * 0.24 + (py - (y - s * 0.24)) * 0.4]), ramp, tone: tone + 0.7, shade: 0.2, outline: false, clip: b.id });
    return b;
  }
  // clam
  const b = add({ name: name ?? 'Clam shell', type: 'path', pts: T(sym([[x, y], [x - s * 0.5, y - s * 0.08], [x - s * 0.56, y - s * 0.4], [x - s * 0.3, y - s * 0.66], [x, y - s * 0.72]], x)), ramp, tone, shade: 0.55, rim: 0.5, gloss: 0.25, cast });
  for (const k of [0.3, 0.5]) line(add, T(arcPts(x, y - s * 0.05, s * k * 1.1, s * k * 1.25, 200, 340, 8)), ramp, { name: 'Growth ring', tone: tone + 1.1, w: 0.6, clip: b.id });
  return b;
}
// A starfish: five soft round arms, a lighter middle, soft ridges to its tips (no spots).
export function starfish(add, r, { x = 0, y = 0, s = 10, ramp = 'coral', tone = 1, rot = -90, flat = 0.55, name = 'Starfish', cast = 0.35 } = {}) {
  const cy = y - s * flat * 0.45;
  const pts = starPts(x, cy, s * 0.55, 0.42, 5, rot).map(([px, py]) => [px, cy + (py - cy) * flat]);
  const b = add({ name, type: 'path', pts, ramp, tone, shade: 0.55, rim: 0.5, gloss: 0.2, cast });
  add({ name: 'Middle', type: 'ellipse', e: { cx: x - s * 0.04, cy: cy - s * 0.04, rx: s * 0.17, ry: s * 0.17 * flat }, ramp, tone: tone - 0.55, shade: 0.2, outline: false, clip: b.id });
  for (let i = 0; i < 5; i++) {
    const a = (rot + i * 72) * DEG;
    line(add, [[x + cos(a) * s * 0.12, cy + sin(a) * s * 0.12 * flat], [x + cos(a) * s * 0.42, cy + sin(a) * s * 0.42 * flat]], ramp, { name: 'Ridge', tone: tone - 0.6, w: 0.9, taper: true, clip: b.id });
  }
  return b;
}
// A tuft of grass or reeds at a foot.
export function tuft(add, r, { x = 0, y = 0, w = 12, h = 10, n, ramp = 'leaf', tone = 1, lean = 0, name = 'Grass', cast = 0.25 } = {}) {
  const t = tuftPts(r, x, w, h, n ?? max(3, round(w / 3)), lean, y);
  return add({ name, type: 'path', pts: t.pts, sharp: t.sharp, ramp, tone, shade: 0.55, rim: 0.4, cast });
}
// A palm frond: a curving midrib with saw-toothed leaflets down both sides, as one soft-pointed shape; the leaflet
// tips sharp, the notches between them soft.
export function frond(add, r, { x = 0, y = 0, len = 30, ang = -30, bend = 40, w = 9, teeth = 7, ramp = 'leaf', tone = 1, name = 'Frond', cast = 0.35, rib = true, shade = 0.55 } = {}) {
  const sp = spine(x, y, len, ang, bend, teeth * 2);
  const n = sp.length;
  const L = [];
  const R = [];
  for (let i = 1; i < n - 1; i++) {
    const [px, py] = sp[i];
    const [ax, ay] = sp[i - 1];
    const [bx, by] = sp[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const d = hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    const t = i / (n - 1);
    const hw = w * (0.3 + 0.7 * sin(PI * min(1, t * 1.08))) * (1 - t * 0.3);
    const tooth = i % 2 === 0;
    const k = tooth ? 1 : 0.42;
    const fwd = tooth ? hw * 0.55 : 0;
    L.push([px - uy * hw * k + ux * fwd, py + ux * hw * k + uy * fwd]);
    R.push([px + uy * hw * k * 0.92 + ux * fwd, py - ux * hw * k * 0.92 + uy * fwd]);
  }
  const m = L.length;
  const pts = [[x, y], ...L, sp[n - 1], ...[...R].reverse()];
  const sharp = [0, m + 1];
  for (let j = 1; j <= m; j++) if (j % 2 === 0) sharp.push(j);
  for (let q = 0; q < m; q++) {
    const i = m - q;
    if (i % 2 === 0) sharp.push(m + 2 + q);
  }
  const f = add({ name, type: 'path', pts, sharp, ramp, tone, shade, rim: 0.4, gloss: 0.1, cast });
  if (rib) line(add, sp.slice(0, -2), ramp, { name: 'Midrib', tone: tone + 1.3, w: 0.8, taper: true, clip: f.id });
  return f;
}
// A pennant or flag hanging from a pole's top (x, y), `w` x `h`, flying right; `wave` how much it ripples.
export function flagCloth(add, r, { x = 0, y = 0, w = 16, h = 10, ramp = 'coral', tone = 1, wave = 1.4, swallow = false, pennant = false, name = 'Flag' } = {}) {
  const top = wavePts(x, x + w, y, wave * 0.6, 1.2, 6, 0.4);
  const bot = wavePts(x, x + w, y + h, wave * 0.6, 1.2, 6, 0.4).reverse();
  let pts;
  if (pennant) pts = [[x, y], ...top.slice(1, 4), [x + w, y + h * 0.5 + wave * 0.3], ...bot.slice(-4, -1), [x, y + h]];
  else if (swallow) pts = [...top, [x + w * 0.78, y + h * 0.5], ...bot];
  else pts = [...top, ...bot];
  const sharp = pennant ? [0, 4, pts.length - 1] : swallow ? [0, top.length - 1, top.length, top.length + 1, pts.length - 1] : [0, top.length - 1, top.length, pts.length - 1];
  return add({ name, type: 'path', pts, sharp, ramp, tone, shade: 0.5, rim: 0.35, texture: 'folds', seed: sd(r), cast: 0.3 });
}
// A life ring: a soft round ring with four bands of colour round it.
export function lifeRing(add, r, { x = 0, y = 0, R = 9, ramp = 'cream', band = 'coral', rope = 'cream', name = 'Life ring', squash = 1 } = {}) {
  const ring = add({ name, type: 'ellipse', e: { cx: x, cy: y, rx: R, ry: R * squash }, ramp, tone: 0.6, shade: 0.55, rim: 0.5, gloss: 0.35, cast: 0.4 });
  for (let i = 0; i < 4; i++) {
    const a0 = 20 + i * 90;
    const pts = [...arcPts(x, y, R + 1, (R + 1) * squash, a0, a0 + 40, 4), ...arcPts(x, y, R * 0.4, R * 0.4 * squash, a0 + 40, a0, 4)];
    add({ name: 'Band', type: 'path', pts, ramp: band, tone: 1, shade: 0.45, rim: 0.3, outline: false, clip: ring.id });
  }
  const hole = add({ name: 'Hole', type: 'ellipse', e: { cx: x + 0.3, cy: y + 0.3, rx: R * 0.45, ry: R * 0.45 * squash }, ramp, tone: 2.2, shade: 0.4, outline: false });
  line(add, ovalPts(x, y, R * 0.72, R * 0.72 * squash, 20, 0, 360, true), rope, { name: 'Grab rope', tone: 1.8, w: 0.8, clip: ring.id });
  return { ring, hole };
}
// A glass bottle lying or standing (`lie`), a paper message curled inside, a cork.
export function bottle(add, r, { x = 0, y = 0, h = 16, ramp = 'sky', paper = 'paper', cork = 'oak', lie = false, name = 'Bottle' } = {}) {
  const w = h * 0.36;
  let pts = sym([[x, y], [x - w * 0.5, y - 0.4], [x - w * 0.52, y - h * 0.58], [x - w * 0.18, y - h * 0.78], [x - w * 0.16, y - h * 0.96], [x, y - h * 0.97]], x);
  const T = (p) => (lie ? turn(p, -78, x, y - w * 0.5).map(([px, py]) => [px, py + w * 0.5 - 0.4]) : p);
  const b = add({ name, type: 'path', pts: T(pts), ramp, tone: 0.9, shade: 0.45, rim: 0.6, gloss: 0.8, alpha: 0.92 });
  add({ name: 'Message', type: 'path', pts: T(rrect(x - w * 0.22, y - h * 0.58, x + w * 0.2, y - h * 0.12, 1)), soft: false, ramp: paper, tone: 0.6, shade: 0.3, outline: false, clip: b.id });
  line(add, T([[x - w * 0.1, y - h * 0.5], [x - w * 0.12, y - h * 0.2]]), 'coral', { name: 'Ribbon', tone: 1.5, w: 0.9, clip: b.id });
  add({ name: 'Cork', type: 'path', pts: T(rrect(x - w * 0.17, y - h * 1.08, x + w * 0.17, y - h * 0.9, 0.6)), soft: false, ramp: cork, tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
  add({ name: 'Shine', type: 'path', pts: T([[x - w * 0.34, y - h * 0.5], [x - w * 0.3, y - h * 0.15], [x - w * 0.22, y - h * 0.15], [x - w * 0.26, y - h * 0.5]]), ramp: 'cream', tone: 0, shade: 0, outline: false, alpha: 0.7, clip: b.id });
  return b;
}
// A treasure chest: a box and a rounded lid in banded wood, a lock plate shaped like a heart; open, gold heaped
// inside with a gem or two and a glint (never a scatter of specks).
export function chest(add, r, { x = 0, y = 0, w = 26, h = 18, ramp = 'oak', band = 'brass', open = false, gold = 'brass', gem = 'coral', gem2 = 'sky', tone = 1.15, name = 'Treasure chest', moss = null } = {}) {
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  const bh = h * 0.58;
  const lidH = h * 0.42;
  const out = { glints: [] };
  if (open) {
    // the lid thrown back, its inside showing
    const lid = add({ name: 'Lid (open)', type: 'path', pts: [[x0 + 0.5, y - bh], [x0 - 0.5, y - bh - lidH * 1.4], [x0 + w * 0.15, y - bh - lidH * 1.9], [x1 - w * 0.15, y - bh - lidH * 1.9], [x1 + 0.5, y - bh - lidH * 1.4], [x1 - 0.5, y - bh]], sharp: [0, 5], ramp, tone: tone + 0.35, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r) });
    add({ name: 'Lid lining', type: 'path', pts: [[x0 + 2, y - bh - 0.5], [x0 + 1.4, y - bh - lidH * 1.25], [x1 - 1.4, y - bh - lidH * 1.25], [x1 - 2, y - bh - 0.5]], ramp: 'coral', tone: 1.6, shade: 0.4, outline: false, clip: lid.id });
    const heap = add({ name: 'Gold', type: 'path', pts: [[x0 + 1, y - bh + 1], [x0 + w * 0.12, y - bh - 3], [x - w * 0.15, y - bh - 5.5], [x + w * 0.05, y - bh - 4.2], [x + w * 0.25, y - bh - 6], [x1 - w * 0.1, y - bh - 3], [x1 - 1, y - bh + 1]], ramp: gold, tone: 0.8, shade: 0.45, rim: 0.6, gloss: 0.6, cast: 0.3 });
    for (const [cx, cy, c] of [[x - w * 0.2, y - bh - 4.6, 0], [x + w * 0.04, y - bh - 3.8, 1], [x + w * 0.27, y - bh - 5.2, 0]]) add({ name: 'Coin', type: 'ellipse', e: { cx, cy, rx: 2.2, ry: 1.5, a: c ? 12 : -8 }, ramp: gold, tone: 0.5, shade: 0.35, rim: 0.5, gloss: 0.5, outline: false, clip: heap.id });
    add({ name: 'Gem', type: 'path', pts: [[x - w * 0.06, y - bh - 6.6], [x - w * 0.06 - 2.4, y - bh - 4.8], [x - w * 0.06, y - bh - 2.6], [x - w * 0.06 + 2.4, y - bh - 4.8]], sharp: [0, 1, 2, 3], ramp: gem, tone: 0.8, shade: 0.4, rim: 0.6, gloss: 0.8, cast: 0.4 });
    add({ name: 'Gem', type: 'ellipse', e: { cx: x + w * 0.3, cy: y - bh - 1.8, rx: 2, ry: 1.7 }, ramp: gem2, tone: 0.8, shade: 0.4, rim: 0.6, gloss: 0.8, cast: 0.4 });
    out.glints.push(glint(add, x + w * 0.16, y - bh - 7.5, 2.6, 'cream'));
  }
  const b = box(add, x0, y - bh, x1, y + 0.4, ramp, { name: 'Chest', tone, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r), rad: 1.6 });
  if (!open) {
    const lid = add({ name: 'Lid', type: 'path', pts: [[x0, y - bh + 0.4], [x0 - 0.4, y - bh - lidH * 0.45], [x0 + w * 0.12, y - bh - lidH * 0.92], [x, y - bh - lidH], [x1 - w * 0.12, y - bh - lidH * 0.92], [x1 + 0.4, y - bh - lidH * 0.45], [x1, y - bh + 0.4]], sharp: [0, 6], ramp, tone: tone - 0.15, shade: 0.55, rim: 0.5, gloss: 0.15, texture: 'grain', seed: sd(r), cast: 0.4 });
    for (const bx of [x0 + w * 0.18, x1 - w * 0.18]) add({ name: 'Lid band', type: 'path', pts: rrect(bx - 1.5, y - bh - lidH - 0.4, bx + 1.5, y - bh + 0.6, 0.6), soft: false, ramp: band, tone: 1.2, shade: 0.4, rim: 0.5, gloss: 0.4, clip: lid.id });
  }
  for (const bx of [x0 + w * 0.18, x1 - w * 0.18]) add({ name: 'Band', type: 'path', pts: rrect(bx - 1.6, y - bh - 0.2, bx + 1.6, y + 0.4, 0.6), soft: false, ramp: band, tone: 1.25, shade: 0.45, rim: 0.5, gloss: 0.4, cast: 0.35 });
  add({ name: 'Trim', type: 'path', pts: rrect(x0 - 0.3, y - bh - 0.4, x1 + 0.3, y - bh + 1.6, 0.7), soft: false, ramp: band, tone: 1.3, shade: 0.4, rim: 0.5, gloss: 0.35, cast: 0.35 });
  // the lock plate: a soft heart (no keyhole: a dark spot reads as an eye)
  const ly = y - bh + 1;
  add({ name: 'Lock', type: 'path', pts: [[x, ly + 5.2], [x - 3.2, ly + 2.2], [x - 3, ly - 0.2], [x - 1.4, ly - 0.8], [x, ly + 0.3], [x + 1.4, ly - 0.8], [x + 3, ly - 0.2], [x + 3.2, ly + 2.2]], sharp: [0, 4], ramp: band, tone: 0.9, shade: 0.4, rim: 0.6, gloss: 0.6, cast: 0.45 });
  if (moss) add({ name: 'Weed', type: 'path', pts: [[x0 - 0.6, y + 0.4], [x0 - 0.2, y - bh * 0.5], [x0 + 2, y - bh * 0.8], [x0 + 3.4, y - bh * 0.4], [x0 + 5, y + 0.4]], ramp: moss, tone: 1.1, shade: 0.5, rim: 0.4, cast: 0.3 });
  out.body = b;
  return out;
}
// An anchor: a ring at its head, a stock across, its shank, two curved arms with soft flukes.
export function anchor(add, r, { x = 0, y = 0, h = 30, ramp = 'iron', tone = 1.3, rope = null, tilt = 0, name = 'Anchor' } = {}) {
  const T = (p) => (tilt ? turn(p, tilt, x, y - h * 0.5) : p);
  const top = y - h;
  const sw = max(2.4, h * 0.09);
  const parts = [];
  parts.push(add({ name: 'Ring', type: 'path', pts: T([...ovalPts(x, top + h * 0.06, h * 0.1, h * 0.1, 14, 0, 360), ...ovalPts(x, top + h * 0.06, h * 0.05, h * 0.05, 14, 360, 0)]), soft: false, ramp, tone, shade: 0.5, rim: 0.5, gloss: 0.3 }));
  for (const side of [-1, 1]) parts.push(add({ name: 'Arm', type: 'path', pts: T([[x, y - h * 0.02], [x + side * h * 0.2, y - h * 0.06], [x + side * h * 0.36, y - h * 0.2], [x + side * h * 0.46, y - h * 0.36], [x + side * h * 0.36, y - h * 0.3], [x + side * h * 0.22, y - h * 0.18], [x, y - h * 0.14]]), sharp: [3], ramp, tone: tone + 0.1, shade: 0.55, rim: 0.5, gloss: 0.25 }));
  parts.push(add({ name: 'Shank', type: 'path', pts: T(rrect(x - sw / 2, top + h * 0.14, x + sw / 2, y - h * 0.04, sw * 0.4)), soft: false, ramp, tone, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.3 }));
  parts.push(add({ name: 'Stock', type: 'path', pts: T(rrect(x - h * 0.26, top + h * 0.2, x + h * 0.26, top + h * 0.2 + sw * 0.9, sw * 0.45)), soft: false, ramp, tone: tone - 0.15, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 }));
  for (const side of [-1, 1]) parts.push(add({ name: 'Fluke', type: 'path', pts: T([[x + side * h * 0.4, y - h * 0.28], [x + side * h * 0.5, y - h * 0.44], [x + side * h * 0.43, y - h * 0.48], [x + side * h * 0.35, y - h * 0.34]]), ramp, tone: tone - 0.1, shade: 0.5, rim: 0.5, cast: 0.3 }));
  if (rope) parts.push(add({ name: 'Rope', type: 'line', pts: T([[x + h * 0.08, top + h * 0.06], [x + h * 0.2, top - h * 0.02], [x + h * 0.26, top + h * 0.2], [x + h * 0.16, top + h * 0.42], [x + h * 0.24, top + h * 0.6]]), ramp: rope, tone: 1.4, w: 1.8 }));
  return parts;
}
// A parasol or umbrella from its foot (x, y): pole up `h`, a canopy `w` wide of `panels` panels in two colours
// taken in turn, a scalloped rim, a finial; `closed`: furled and tied round the pole; `tilt` degrees.
export function parasol(add, r, { x = 0, y = 0, h = 50, w = 50, rampA = 'coral', rampB = 'cream', panels = 6, pole = 'cream', closed = false, tilt = 0, fringe = false, dome = 0.32, name = 'Parasol', poleW = 2 } = {}) {
  const tx = x + sin(tilt * DEG) * h;
  const ty = y - cos(tilt * DEG) * h;
  const parts = { pole: null, canopy: [] };
  parts.pole = add({ name: 'Pole', type: 'path', pts: ribbonOf([[x, y + 0.5], [lerp(x, tx, 0.5), lerp(y, ty, 0.5)], [tx, ty]], poleW, poleW * 0.8), ramp: pole, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  if (closed) {
    const fh = h * 0.42;
    const fw = w * 0.11;
    const fz = (k) => [lerp(x, tx, k), lerp(y, ty, k)];
    const [ax, ay] = fz(0.6);
    const furl = add({ name: 'Furled canopy', type: 'path', pts: [[tx, ty - 3], [tx - fw * 0.6, ty + fh * 0.12], [ax - fw, ay - fh * 0.1 + 2], [ax - fw * 0.5, ay + 3], [ax, ay + 5], [ax + fw * 0.5, ay + 3], [ax + fw, ay - fh * 0.1 + 2], [tx + fw * 0.6, ty + fh * 0.12]], sharp: [0, 4], ramp: rampA, tone: 1.1, shade: 0.6, rim: 0.45, texture: 'folds', seed: sd(r), cast: 0.3 });
    parts.canopy.push(furl);
    for (const k of [0.3, 0.55]) line(add, [[ax - fw * 0.9, lerp(ty, ay, k + 0.25) + 1], [ax + fw * 0.9, lerp(ty, ay, k + 0.25) - 1]], rampB, { name: 'Fold', tone: 0.8, w: 1.3, clip: furl.id });
    const tieY = ay - fh * 0.32;
    add({ name: 'Tie', type: 'path', pts: rrect(ax - fw * 0.9, tieY, ax + fw * 0.9, tieY + 2.2, 0.8), soft: false, ramp: rampB, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Tie end', type: 'path', pts: [[ax + fw * 0.6, tieY + 1.2], [ax + fw * 1.5, tieY + 5], [ax + fw * 1.1, tieY + 6.4], [ax + fw * 0.4, tieY + 2.4]], ramp: rampB, tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.3 });
    for (const sx of [-1, 1]) add({ name: 'Rib tip', type: 'path', pts: [[ax + sx * fw * 0.35, ay + 3], [ax + sx * fw * 0.55, ay + 6.2], [ax + sx * fw * 0.15, ay + 4]], ramp: pole, tone: 1, shade: 0.3, rim: 0.3 });
    add({ name: 'Hub', type: 'path', pts: rrect(lerp(x, tx, 0.42) - 1.8, lerp(y, ty, 0.42) - 2, lerp(x, tx, 0.42) + 1.8, lerp(y, ty, 0.42) + 2, 0.8), soft: false, ramp: pole, tone: 1.4, shade: 0.4, rim: 0.4, gloss: 0.3 });
    add({ name: 'Finial', type: 'ellipse', e: { cx: tx, cy: ty - 3.6, rx: 1.8, ry: 1.8 }, ramp: pole, tone: 0.8, shade: 0.4, gloss: 0.5 });
    return parts;
  }
  // (under the canopy: the runner hub on the pole and two stretchers up to the ribs)
  const hy = lerp(y, ty, 0.82);
  const hx = lerp(x, tx, 0.82);
  for (const sx of [-1, 1]) add({ name: 'Stretcher', type: 'line', pts: [[hx, hy], [tx + sx * w * 0.24, ty + w * 0.06]], ramp: pole, tone: 2, w: 0.9 });
  add({ name: 'Runner hub', type: 'path', pts: rrect(hx - 1.9, hy - 2.2, hx + 1.9, hy + 2.2, 0.8), soft: false, ramp: pole, tone: 1.4, shade: 0.4, rim: 0.4, gloss: 0.3 });
  // the open canopy: panels from the top down to a rim of scallops, seen from a little below its edge
  const cy = ty;
  const R = w / 2;
  const D = R * dome;
  const rimY = cy + D * 0.4;
  const top = [tx, cy - D];
  for (let i = 0; i < panels; i++) {
    const a = -R + (2 * R * i) / panels;
    const b = -R + (2 * R * (i + 1)) / panels;
    const ya = rimY + (1 - (a / R) ** 2) * D * 0.25;
    const yb = rimY + (1 - (b / R) ** 2) * D * 0.25;
    const mid = (a + b) / 2;
    const yd = rimY + (1 - (mid / R) ** 2) * D * 0.25 + D * 0.22;
    const pts = [top, [tx + a * 0.6, cy - D * 0.45 * (1 - (a / R) ** 2) - D * 0.1], [tx + a, ya], [tx + mid, yd], [tx + b, yb], [tx + b * 0.6, cy - D * 0.45 * (1 - (b / R) ** 2) - D * 0.1]];
    parts.canopy.push(add({ name: 'Panel', type: 'path', pts, sharp: [0, 2, 4], ramp: i % 2 ? rampB : rampA, tone: 1 + abs(mid / R) * 0.35, shade: 0.5, rim: 0.4, cast: 0.2 }));
  }
  if (fringe) {
    const fr = scallops(tx - R, tx + R, rimY + D * 0.25, panels * 2, 2.4, 2).map(([px, py]) => [px, py + (1 - ((px - tx) / R) ** 2) * D * 0.25 - D * 0.25]);
    parts.canopy.push(add({ name: 'Fringe', type: 'path', pts: [...fr, [tx + R, rimY - 0.6], [tx - R, rimY - 0.6]], ramp: rampB, tone: 0.9, shade: 0.4, rim: 0.3, outline: true, cast: 0.3 }));
  }
  parts.canopy.push(add({ name: 'Finial', type: 'ellipse', e: { cx: tx, cy: cy - D - 1.6, rx: 1.9, ry: 1.9 }, ramp: pole, tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.5 }));
  return parts;
}
