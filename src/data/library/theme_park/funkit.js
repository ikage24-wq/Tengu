// Pack 13's shared kit (docs/library.md, "Fun places"): what the pack's twelve themes (theme_park, water_park, zoo,
// aquarium, bowling, roller_disco, skate_park, boardwalk, mini_golf, summer_camp, county_fair, playground) draw their
// props with. A family of props (draft(seed, params, { season, time }): a whole library prop, the same for the same
// seed, its settings in `spec` so the Library tool can breed them), a theme's palette made the Colours tool's way, the
// shapes the pack keeps drawing (rounded boxes, bands, tubes, stars, hearts, scallops), and the parts it keeps
// building: posts, striped awnings and tents, bulb strings lit at night, pennants, wheels, signs with little icons,
// snow caps, fallen leaves, spring tufts. Everything round and friendly, lit from the upper left, soft own-colour ink;
// pure functions of a seed, never Math.random.
import { bench, unionPts, leafPts, lumpPts, seeded, r1, DEG } from '../../../render/roompieces/nature.js';
import { madeBox } from '../../../render/roompieces/made.js';
import { rampOf, hsl, familyNotes } from '../../../../tools/studio/core/palettes.js';

export { unionPts, leafPts, lumpPts, seeded, r1, DEG };

export function hashStr(s) {
  let h = 2166136261;
  for (const ch of String(s)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100000;
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- palettes ----------
// A theme's colours as ramps named `<theme>_<name>`: each colour made into five steps the Colours tool's way
// (core/palettes.js rampOf: lit warmer and paler, shaded cooler and deeper, a soft ink at the bottom), or a ramp given
// as it is (five colours, lit to deep).
export function paletteOf(theme, cols) {
  const out = {};
  for (const [k, c] of Object.entries(cols)) {
    if (Array.isArray(c)) out[`${theme}_${k}`] = c;
    else {
      const [h, s, l] = hsl(c);
      out[`${theme}_${k}`] = rampOf(h, clamp(s, 0.1, 0.84), l);
    }
  }
  return out;
}
// What's wrong with a palette, in plain words (the Colours tool's own check: steps too alike, ink not standing out,
// two ramps too alike).
export const paletteNotes = (pal) => familyNotes(Object.entries(pal).map(([role, ramp]) => ({ role, ramp })));

// ---------- families ----------
const isNum = (s) => Array.isArray(s) && s.length === 2 && typeof s[0] === 'number' && typeof s[1] === 'number';
// Settings from a seed: numbers within their range (to a hundredth), choices picked.
export function paramsOf(spec, r) {
  const out = {};
  for (const [k, s] of Object.entries(spec ?? {})) out[k] = isNum(s) ? Math.round(r.range(s[0], s[1]) * 100) / 100 : r.pick(s);
  return out;
}
// A family of props. `draw(k)` draws into k = { q (its settings), r (its own random: the same for every look of one
// draft), rv (a random for a season's or night's own touches), add, data, seed, season, time, night, winter } and
// returns its extras: { name, tags, moves, glow, contact, hint, rests, layer, mount }. Season and night looks keep every
// shape the plain one has (their touches drawn with rv, after or instead of the plain ones).
export function family({ theme, id, name, cat, tags = [], spec = {}, seasons = [], night = false, rests = 'floor', layer = 'mid', main, accent, draw }) {
  return {
    id,
    name,
    kind: 'prop',
    cat,
    tags,
    spec,
    seasons,
    night,
    draft(seed, params = null, opts = {}) {
      const season = opts?.season ?? 'all';
      const time = opts?.time ?? null;
      const r0 = seeded(seed * 131 + hashStr(`${theme}/${id}`));
      const q = { ...paramsOf(spec, r0), ...(params ?? {}) };
      const r = seeded(seed * 977 + hashStr(`${theme}/${id}/d`));
      const rv = seeded(seed * 313 + hashStr(`${theme}/${id}/v/${season}/${time}`));
      const { data, add } = bench({ name, cat, rests, layer, main, accent, light: -115 });
      const k = { q, r, rv, add, data, seed, season, time, night: time === 'night', winter: season === 'winter', theme };
      const ex = draw(k) ?? {};
      return finish(data, { theme, id, name, cat, tags, seed, season, time, ex, q, rests, layer });
    },
  };
}
function finish(data, { theme, id, name, cat, tags, seed, season, time, ex, q, rests, layer }) {
  const variant = season !== 'all' ? season : time ?? null;
  if (ex.contact) data.contact = ex.contact;
  if (ex.glow?.length) data.glow = ex.glow;
  const [x0, y0, x1, y1] = madeBox(data);
  const pid = `${id}_${seed}`;
  const out = { id: variant ? `${pid}_${variant}` : pid, name: ex.name ?? name, theme, family: id, seed, params: q, cat };
  out.tags = [...new Set([...tags, ...(ex.tags ?? []), ...(season !== 'all' ? [season] : []), ...(time ? [time] : [])])];
  out.season = season;
  if (variant) out.variantOf = pid;
  if (time) out.time = time;
  out.size = [Math.round(x1 - x0), Math.round(y1 - y0)];
  out.detail = data.shapes.length;
  out.rests = ex.rests ?? rests;
  out.layer = ex.layer ?? layer;
  if (ex.mount) out.mount = ex.mount;
  out.hint = ex.hint ?? `${(ex.name ?? name).toLowerCase()}, ${theme.replace(/_/g, ' ')}`;
  out.main = ex.main ?? data.main;
  out.accent = ex.accent ?? data.accent;
  out.light = data.light;
  if (data.contact) out.contact = data.contact;
  if (data.glow?.length) out.glow = data.glow;
  if (ex.moves) out.moves = ex.moves;
  out.shapes = data.shapes;
  return out;
}

// ---------- geometry ----------
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
// A rounded box (soft: false; its corners already round).
export function rrect(x0, y0, x1, y1, rad = 2, n = 3) {
  const R = Math.max(0.1, Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2));
  const out = [];
  const corner = (cx, cy, a0) => {
    for (let i = 0; i <= n; i++) {
      const a = (a0 + (90 * i) / n) * DEG;
      out.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
    }
  };
  corner(x1 - R, y0 + R, -90);
  corner(x1 - R, y1 - R, 0);
  corner(x0 + R, y1 - R, 90);
  corner(x0 + R, y0 + R, 180);
  return out;
}
// Points along an ellipse's arc, a0 to a1 degrees (0 right, 90 down, -90 up).
export const arc = (cx, cy, rx, ry, a0, a1, n = 8) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
// A thick arc (a wheel's rim, a loop of track, a rainbow): between radii r0 and r1 from a0 to a1 degrees.
export const band = (cx, cy, r0, r1, a0, a1, n = 12, sq = 1) => [...arc(cx, cy, r1, r1 * sq, a0, a1, n), ...arc(cx, cy, r0, r0 * sq, a1, a0, n)];
// The outline round a thick line (a rail, a slide's tube, a pipe): half-widths w0 to w1 along it, round ends.
export function tube(line, w0, w1 = w0, { round0 = true, round1 = true } = {}) {
  const n = line.length;
  const L = [];
  const R = [];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1;
    dx /= d;
    dy /= d;
    const w = w0 + (w1 - w0) * (i / Math.max(1, n - 1));
    L.push([line[i][0] - dy * w, line[i][1] + dx * w]);
    R.push([line[i][0] + dy * w, line[i][1] - dx * w]);
  }
  const cap = (i, j, w) => {
    const a = line[i];
    const b = line[j];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    const t = [(a[0] - b[0]) / d, (a[1] - b[1]) / d];
    const nl = [-t[1], t[0]];
    return [50, 0, -50].map((ph) => [a[0] + w * (Math.cos(ph * DEG) * t[0] + Math.sin(ph * DEG) * nl[0]), a[1] + w * (Math.cos(ph * DEG) * t[1] + Math.sin(ph * DEG) * nl[1])]);
  };
  const out = [...L];
  if (round1) out.push(...cap(n - 1, n - 2, w1));
  out.push(...R.reverse());
  if (round0) out.push(...cap(0, 1, w0));
  return out;
}
// A smooth line through a few points (Catmull-Rom), `k` points between each pair.
export function smoothLine(pts, k = 4) {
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
// A line moved sideways by d (to its left as it runs).
export function offsetLine(line, d) {
  const n = line.length;
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1;
    return [p[0] - (dy / L) * d, p[1] + (dx / L) * d];
  });
}
// A rope or a wire hanging between two points (it sags `sag` in the middle).
export const sagLine = (a, b, sag, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(Math.PI * t) * sag];
});
// A star with round points (soft: true rounds it), `n` points, inner radius k of the outer.
export function starPts(x, y, R, k = 0.5, n = 5, rot = -90) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (rot + (i * 180) / n) * DEG;
    const d = i % 2 ? R * k : R;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  });
}
// A four-pointed sparkle (soft: false).
export const sparklePts = (x, y, s, thin = 0.3) => starPts(x, y, s, thin, 4, -90);
// A plump heart (soft: true).
export function heartPts(x, y, s) {
  return [[x, y + s * 0.95], [x - s * 0.62, y + s * 0.35], [x - s * 0.98, y - s * 0.18], [x - s * 0.78, y - s * 0.72], [x - s * 0.3, y - s * 0.78], [x, y - s * 0.42], [x + s * 0.3, y - s * 0.78], [x + s * 0.78, y - s * 0.72], [x + s * 0.98, y - s * 0.18], [x + s * 0.62, y + s * 0.35]];
}
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export function turnPts(pts, deg, ox = 0, oy = 0) {
  const c = Math.cos(deg * DEG);
  const s = Math.sin(deg * DEG);
  return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
}
// A symmetric outline round x = cx from its left half (top middle, down the left side, to the bottom middle).
export function sym(half, cx = 0) {
  return [...half.map(([x, y]) => [cx + x, y]), ...half.slice(1, -1).reverse().map(([x, y]) => [cx - x, y])];
}
// The highest y of an outline's top at x (null when x is off it).
export function topAt(pts, x) {
  let best = null;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue;
    const t = (x - a[0]) / (b[0] - a[0]);
    const y = a[1] + (b[1] - a[1]) * t;
    if (best == null || y < best) best = y;
  }
  return best;
}
// A scalloped edge from x0 to x1 at y, `n` round scallops hanging `depth` (points left to right).
export function scallopEdge(x0, x1, y, n, depth, k = 5) {
  const out = [];
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < k; j++) out.push([x0 + w * i + (w * j) / k, y + Math.sin((Math.PI * j) / k) * depth]);
  }
  out.push([x1, y]);
  return out;
}

// ---------- materials (a shape's paint, ready to spread into a shape) ----------
// Painted wood, glossy plastic, metal, cloth, glass, stone: the pack's usual settings for each.
export const M = {
  wood: (ramp, r, tone = 1.1) => ({ ramp, tone, shade: 0.55, rim: 0.35, texture: 'grain', seed: r.int(1, 99) }),
  paint: (ramp, tone = 1) => ({ ramp, tone, shade: 0.55, rim: 0.45, gloss: 0.18 }),
  plastic: (ramp, tone = 0.95) => ({ ramp, tone, shade: 0.6, rim: 0.5, gloss: 0.45 }),
  metal: (ramp, tone = 1.1) => ({ ramp, tone, shade: 0.6, rim: 0.55, gloss: 0.55 }),
  cloth: (ramp, r, tone = 1) => ({ ramp, tone, shade: 0.55, rim: 0.35, texture: 'folds', seed: r.int(1, 99) }),
  glass: (ramp, tone = 0.7) => ({ ramp, tone, shade: 0.35, rim: 0.6, gloss: 0.7, alpha: 0.82 }),
  stone: (ramp, r, tone = 1.1) => ({ ramp, tone, shade: 0.6, rim: 0.35, texture: 'speckle', seed: r.int(1, 99) }),
  soft: (ramp, tone = 1) => ({ ramp, tone, shade: 0.5, rim: 0.4, gloss: 0.12 }),
};
// A light spot: the light a lit thing gives off in the room (its glow list).
export const glowAt = (x, y, r = 40, c = '#ffe2a0', k = 0.35, flicker = 0) => ({ x: Math.round(x), y: Math.round(y), r: Math.round(r), c, k, ...(flicker ? { flicker } : {}) });

// ---------- parts ----------
// A post from y0 (its foot) up to y1, w wide, its cap a ball, a cone, a flat top, a star or none.
export function post(add, r, { x = 0, y0 = 0, y1 = -40, w = 4, ramp, tone = 1.1, cap = 'ball', capRamp = ramp, capTone = tone - 0.25, name = 'Post', wood = false, gloss = 0.2 } = {}) {
  const p = add({ name, type: 'path', soft: false, pts: rrect(x - w / 2, y1, x + w / 2, y0, Math.min(1.4, w / 2.4)), ...(wood ? M.wood(ramp, r, tone) : { ramp, tone, shade: 0.55, rim: 0.45, gloss }) });
  let c = null;
  if (cap === 'ball') c = add({ name: 'Cap', type: 'ellipse', e: { cx: x, cy: y1 - w * 0.5, rx: w * 0.78, ry: w * 0.74 }, ramp: capRamp, tone: capTone, shade: 0.5, rim: 0.45, gloss: 0.5, cast: 0.3 });
  else if (cap === 'cone') c = add({ name: 'Cap', type: 'path', pts: [[x - w * 0.85, y1 + 0.5], [x - w * 0.3, y1 - w * 1.1], [x, y1 - w * 1.9], [x + w * 0.3, y1 - w * 1.1], [x + w * 0.85, y1 + 0.5]], sharp: [2], ramp: capRamp, tone: capTone, shade: 0.55, rim: 0.4, gloss: 0.25, cast: 0.3 });
  else if (cap === 'flat') c = add({ name: 'Cap', type: 'path', soft: false, pts: rrect(x - w * 0.8, y1 - 2.2, x + w * 0.8, y1 + 0.6, 0.9), ramp: capRamp, tone: capTone, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.3 });
  else if (cap === 'star') c = add({ name: 'Star', type: 'path', pts: starPts(x, y1 - w * 1.2, w * 1.25, 0.52), ramp: capRamp, tone: capTone, shade: 0.45, rim: 0.5, gloss: 0.45, cast: 0.3 });
  return { post: p, cap: c };
}

// A striped awning: its top edge at y0 (narrower by `slant` each side: it leans out toward you), its scalloped hem at
// y1 hanging `depth`, stripes of b over a.
export function awning(add, r, { x0, x1, y0, y1, a, b, stripes = 7, scallops = 6, depth = 3.4, slant = 2.5, name = 'Awning', trim = null }) {
  const hem = scallopEdge(x0, x1, y1, scallops, depth);
  const cloth = add({ name, type: 'path', soft: false, pts: [[x0 + slant, y0], [x1 - slant, y0], [x1 + 0.6, y1], ...hem.slice().reverse().slice(1, -1), [x0 - 0.6, y1]], ramp: a, tone: 0.95, shade: 0.5, rim: 0.45, gloss: 0.1, cast: 0.45 });
  for (let i = 1; i < stripes; i += 2) {
    const ta = lerp(x0 + slant, x1 - slant, i / stripes);
    const tb = lerp(x0 + slant, x1 - slant, (i + 1) / stripes);
    const ba = lerp(x0, x1, i / stripes);
    const bb = lerp(x0, x1, (i + 1) / stripes);
    add({ name: 'Stripe', type: 'path', soft: false, pts: [[ta, y0 - 1], [tb, y0 - 1], [bb, y1 + depth + 1], [ba, y1 + depth + 1]], ramp: b, tone: 0.75, shade: 0.4, outline: false, clip: cloth.id });
  }
  add({ name: 'Fold shade', type: 'path', soft: false, pts: [[x0 - 1, lerp(y0, y1, 0.62)], [x1 + 1, lerp(y0, y1, 0.62)], [x1 + 1, y1 + depth + 1], [x0 - 1, y1 + depth + 1]], ramp: a, tone: 2.4, shade: 0, flat: true, alpha: 0.28, outline: false, clip: cloth.id, blur: 0.6 });
  if (trim) add({ name: 'Trim', type: 'line', pts: [[x0 + slant, y0 + 0.4], [x1 - slant, y0 + 0.4]], ramp: trim, tone: 0.8, w: 1.6 });
  return cloth;
}
// A peaked tent roof: from its peak at (x, yTop) out to eaves w wide at yEave, a scalloped hem, stripes from the peak.
export function tentRoof(add, r, { x = 0, yTop, yEave, w, a, b, stripes = 8, scallops = 7, depth = 3, bulge = 0.18, name = 'Tent roof', flag = null, pole = 'iron' }) {
  const hw = w / 2;
  const side = (s) => smoothLine([[x, yTop], [x + s * hw * 0.42, lerp(yTop, yEave, 0.42) - (yEave - yTop) * bulge * 0.3], [x + s * hw, yEave]], 4);
  const hem = scallopEdge(x - hw, x + hw, yEave, scallops, depth);
  const roof = add({ name, type: 'path', soft: false, pts: [...side(-1).reverse(), ...side(1).slice(1), ...hem.slice().reverse().slice(1, -1)], ramp: a, tone: 0.95, shade: 0.55, rim: 0.45, gloss: 0.12, cast: 0.45 });
  for (let i = 1; i < stripes; i += 2) {
    const u0 = i / stripes;
    const u1 = (i + 1) / stripes;
    add({ name: 'Stripe', type: 'path', soft: false, pts: [[x, yTop - 1], [x - hw + u1 * w, yEave + depth + 1], [x - hw + u0 * w, yEave + depth + 1]], ramp: b, tone: 0.75, shade: 0.4, outline: false, clip: roof.id });
  }
  add({ name: 'Roof shade', type: 'ellipse', e: { cx: x + hw * 0.4, cy: yEave, rx: hw * 0.9, ry: (yEave - yTop) * 0.55 }, ramp: a, tone: 2.6, flat: true, shade: 0, alpha: 0.25, outline: false, clip: roof.id, blur: 1.2 });
  let fl = null;
  if (flag) {
    add({ name: 'Flag pole', type: 'line', pts: [[x, yTop + 1], [x, yTop - 9]], ramp: pole, tone: 1.4, w: 1.1 });
    fl = add({ name: 'Flag', type: 'path', pts: [[x + 0.4, yTop - 9.4], [x + 7, yTop - 8.2], [x + 6, yTop - 6.4], [x + 7.4, yTop - 4.8], [x + 0.4, yTop - 5]], sharp: [0, 4], ramp: flag, tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.2 });
    add({ name: 'Pole knob', type: 'ellipse', e: { cx: x, cy: yTop - 9.6, rx: 1.2, ry: 1.2 }, ramp: 'brass', tone: 0.8, gloss: 0.6, shade: 0.4 });
  }
  return { roof, flag: fl };
}
// A round dome roof (a kiosk's, a carousel's) from (x, yBase) w wide and h tall, stripes curving to its top, a finial.
export function domeRoof(add, r, { x = 0, yBase, w, h, a, b, stripes = 6, onion = 0, name = 'Dome', finial = 'brass', star = false }) {
  const hw = w / 2;
  const prof = [[x, yBase - h], [x - hw * (0.42 + onion * 0.25), yBase - h * 0.82], [x - hw * (0.86 + onion * 0.1), yBase - h * 0.42], [x - hw, yBase - h * 0.06], [x - hw + 0.6, yBase], [x, yBase]];
  const dome = add({ name, type: 'path', pts: sym(prof.map(([px, py]) => [px - x, py]), x), sharp: [], ramp: a, tone: 0.95, shade: 0.6, rim: 0.5, gloss: 0.25, cast: 0.4 });
  for (let i = 1; i < stripes; i += 2) {
    const u0 = i / stripes - 0.5;
    const u1 = (i + 1) / stripes - 0.5;
    const curve = (u) => smoothLine([[x, yBase - h - 1], [x + u * w * 0.55, yBase - h * 0.75], [x + u * w * 0.95, yBase - h * 0.3], [x + u * w, yBase + 1]], 3);
    add({ name: 'Stripe', type: 'path', soft: false, pts: [...curve(u0), ...curve(u1).reverse()], ramp: b, tone: 0.78, shade: 0.4, outline: false, clip: dome.id });
  }
  add({ name: 'Dome rim', type: 'path', soft: false, pts: rrect(x - hw - 1, yBase - 1.6, x + hw + 1, yBase + 1.4, 1.2), ramp: finial, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.3 });
  if (star) add({ name: 'Star', type: 'path', pts: starPts(x, yBase - h - 4.6, 4.2, 0.5), ramp: finial, tone: 0.75, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.3 });
  else {
    add({ name: 'Finial stem', type: 'path', soft: false, pts: rrect(x - 0.8, yBase - h - 4.5, x + 0.8, yBase - h + 1, 0.4), ramp: finial, tone: 1.2, shade: 0.5 });
    add({ name: 'Finial', type: 'ellipse', e: { cx: x, cy: yBase - h - 5.2, rx: 2, ry: 2 }, ramp: finial, tone: 0.75, shade: 0.4, rim: 0.4, gloss: 0.6, cast: 0.3 });
  }
  return dome;
}
// A string of bulbs along a line (on a roof's edge, between posts): the wire, then the bulbs; lit at night (and
// their light added to `glow`). Returns the bulbs' ids.
export function bulbs(add, { pts, n, ramp = 'butter', night = false, glow = null, r0 = 1.25, wire = 'iron', colours = null, glowC = '#ffe2a0', every = 2, k = 0.3 }) {
  add({ name: 'Bulb wire', type: 'line', pts, ramp: wire, tone: 2.2, w: 0.7, alpha: 0.8 });
  const L = [];
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const at = (d) => {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc + s >= d) return [lerp(pts[i - 1][0], pts[i][0], (d - acc) / s), lerp(pts[i - 1][1], pts[i][1], (d - acc) / s)];
      acc += s;
    }
    return pts[pts.length - 1];
  };
  const ids = [];
  for (let i = 0; i < n; i++) {
    const [bx, by] = at(n === 1 ? len / 2 : (len * (i + 0.5)) / n);
    const rp = colours ? colours[i % colours.length] : ramp;
    const b = add({ name: 'Bulb', type: 'ellipse', e: { cx: bx, cy: by + r0 * 0.9, rx: r0, ry: r0 * 1.15 }, ramp: rp, tone: night ? 0.05 : 1.3, shade: night ? 0.1 : 0.45, rim: 0.4, gloss: night ? 0.9 : 0.5, outline: !night });
    ids.push(b.id);
    if (night && glow && i % every === 0) glow.push(glowAt(bx, by + r0, 16 + r0 * 4, glowC, k));
    L.push(b);
  }
  return ids;
}
// Pennants on a sagging line from a to b (bunting): little round-ended flags in turn of the given ramps.
export function pennants(add, { a, b, sag = 4, n = 6, ramps, size = 4.4, cloth = false }) {
  const line = sagLine(a, b, sag, 24);
  add({ name: 'Bunting string', type: 'line', pts: line, ramp: 'cream', tone: 2.6, w: 0.7 });
  const ids = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = lerp(a[0], b[0], t);
    const y = lerp(a[1], b[1], t) + Math.sin(Math.PI * t) * sag;
    const p = add({ name: 'Pennant', type: 'path', pts: [[x - size * 0.62, y - 0.3], [x + size * 0.62, y - 0.3], [x + size * 0.12, y + size * 1.25], [x, y + size * 1.4], [x - size * 0.12, y + size * 1.25]], sharp: [0, 1], ramp: ramps[i % ramps.length], tone: 0.85, shade: 0.45, rim: 0.4, cast: 0.25, ...(cloth ? { texture: 'folds', seed: i + 3 } : {}) });
    ids.push(p.id);
  }
  return ids;
}
// A wheel: tyre, rim, hub and spokes.
export function wheel(add, { x, y, R, tyre, rim, hub = rim, spokes = 6, rot = 0, name = 'Wheel' }) {
  const t = add({ name, type: 'ellipse', e: { cx: x, cy: y, rx: R, ry: R }, ramp: tyre, tone: 1.6, shade: 0.55, rim: 0.4, gloss: 0.2, cast: 0.3 });
  add({ name: 'Wheel rim', type: 'ellipse', e: { cx: x, cy: y, rx: R * 0.68, ry: R * 0.68 }, ramp: rim, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.35, outline: false });
  for (let i = 0; i < spokes; i++) {
    const a = (rot + (i * 360) / spokes) * DEG;
    add({ name: 'Spoke', type: 'line', pts: [[x, y], [x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62]], ramp: rim, tone: 2.2, w: Math.max(0.6, R * 0.12) });
  }
  add({ name: 'Hub', type: 'ellipse', e: { cx: x, cy: y, rx: R * 0.24, ry: R * 0.24 }, ramp: hub, tone: 0.7, shade: 0.4, gloss: 0.6, outline: false });
  return t;
}

// ---------- little icons (on signs, stall fronts, flags) ----------
// Each drawn round (x, y) about `s` across, in round chunky shapes: what a sign says without words.
export function icon(add, kind, x, y, s, { ramp = 'coral', ramp2 = 'cream', ramp3 = 'butter', tone = 0.9 } = {}) {
  const h = s / 2;
  const P = { shade: 0.4, rim: 0.4, gloss: 0.25, cast: 0.25 };
  switch (kind) {
    case 'star':
      return add({ name: 'Star', type: 'path', pts: starPts(x, y + h * 0.08, h, 0.5), ramp, tone, ...P, gloss: 0.45 });
    case 'heart':
      return add({ name: 'Heart', type: 'path', pts: heartPts(x, y, h * 0.95), ramp, tone, ...P, gloss: 0.45 });
    case 'ticket': {
      const t = add({ name: 'Ticket', type: 'path', soft: false, pts: [[x - h, y - h * 0.55], [x + h, y - h * 0.55], [x + h, y - h * 0.18], ...arc(x + h, y, h * 0.18, h * 0.18, -90, -270, 4).slice(1, -1), [x + h, y + h * 0.18], [x + h, y + h * 0.55], [x - h, y + h * 0.55], [x - h, y + h * 0.18], ...arc(x - h, y, h * 0.18, h * 0.18, 90, -90, 4).slice(1, -1), [x - h, y - h * 0.18]], ramp, tone, ...P });
      add({ name: 'Ticket star', type: 'path', pts: starPts(x, y, h * 0.36, 0.5), ramp: ramp3, tone: 0.7, shade: 0.3, outline: false, clip: t.id });
      return t;
    }
    case 'popcorn': {
      add({ name: 'Popcorn', type: 'path', pts: unionPts([{ x: x - h * 0.42, y: y - h * 0.38, r: h * 0.34 }, { x: x + h * 0.4, y: y - h * 0.36, r: h * 0.34 }, { x, y: y - h * 0.62, r: h * 0.38 }, { x: x - h * 0.1, y: y - h * 0.3, r: h * 0.3 }], 22), ramp: ramp3, tone: 0.35, shade: 0.4, rim: 0.4, cast: 0.2 });
      const tub = add({ name: 'Popcorn tub', type: 'path', soft: false, pts: [[x - h * 0.7, y - h * 0.3], [x + h * 0.7, y - h * 0.3], [x + h * 0.48, y + h], [x - h * 0.48, y + h]], ramp: ramp2, tone: 0.5, ...P });
      for (const u of [-0.42, 0, 0.42]) add({ name: 'Tub stripe', type: 'path', soft: false, pts: [[x + u * h - h * 0.12, y - h * 0.4], [x + u * h + h * 0.12, y - h * 0.4], [x + u * h * 0.7 + h * 0.09, y + h * 1.1], [x + u * h * 0.7 - h * 0.09, y + h * 1.1]], ramp, tone: 0.9, shade: 0.3, outline: false, clip: tub.id });
      return tub;
    }
    case 'floss': {
      add({ name: 'Cone', type: 'path', soft: false, pts: [[x - h * 0.2, y + h * 0.05], [x + h * 0.2, y + h * 0.05], [x + h * 0.06, y + h], [x - h * 0.06, y + h]], ramp: ramp2, tone: 0.6, ...P });
      return add({ name: 'Candy floss', type: 'path', pts: unionPts([{ x: x - h * 0.35, y: y - h * 0.25, r: h * 0.42 }, { x: x + h * 0.35, y: y - h * 0.28, r: h * 0.42 }, { x, y: y - h * 0.58, r: h * 0.44 }], 24), ramp, tone: 0.5, shade: 0.4, rim: 0.5, texture: 'speckle', seed: 5, cast: 0.25 });
    }
    case 'icecream': {
      add({ name: 'Cone', type: 'path', soft: false, pts: [[x - h * 0.5, y - h * 0.05], [x + h * 0.5, y - h * 0.05], [x, y + h]], ramp: 'oak', tone: 0.7, shade: 0.4, rim: 0.3, texture: 'weave', seed: 3 });
      const sc = add({ name: 'Scoop', type: 'path', pts: unionPts([{ x, y: y - h * 0.4, r: h * 0.5 }, { x: x - h * 0.38, y: y - h * 0.08, r: h * 0.22 }, { x: x + h * 0.38, y: y - h * 0.08, r: h * 0.22 }, { x, y: y - h * 0.06, r: h * 0.24 }], 22), ramp, tone: 0.7, ...P, gloss: 0.35 });
      add({ name: 'Cherry', type: 'ellipse', e: { cx: x + h * 0.06, cy: y - h * 0.95, rx: h * 0.17, ry: h * 0.17 }, ramp: 'coral', tone: 1, shade: 0.4, gloss: 0.7, cast: 0.3 });
      return sc;
    }
    case 'balloon': {
      add({ name: 'Balloon string', type: 'line', pts: [[x, y + h * 0.42], [x - h * 0.15, y + h * 0.7], [x + h * 0.08, y + h]], ramp: ramp2, tone: 2.2, w: 0.6 });
      add({ name: 'Knot', type: 'path', pts: [[x - h * 0.12, y + h * 0.48], [x, y + h * 0.36], [x + h * 0.12, y + h * 0.48]], ramp, tone: tone + 0.3, shade: 0.3, outline: false });
      return add({ name: 'Balloon', type: 'ellipse', e: { cx: x, cy: y - h * 0.12, rx: h * 0.5, ry: h * 0.6 }, ramp, tone, shade: 0.5, rim: 0.5, gloss: 0.6, cast: 0.25 });
    }
    case 'note': {
      add({ name: 'Note stem', type: 'path', soft: false, pts: rrect(x + h * 0.16, y - h * 0.9, x + h * 0.36, y + h * 0.5, 0.4), ramp, tone: tone + 0.2, shade: 0.4 });
      add({ name: 'Note flag', type: 'path', pts: [[x + h * 0.3, y - h * 0.92], [x + h * 0.85, y - h * 0.62], [x + h * 0.75, y - h * 0.25], [x + h * 0.34, y - h * 0.5]], ramp, tone: tone + 0.1, shade: 0.4, rim: 0.3 });
      return add({ name: 'Note head', type: 'ellipse', e: { cx: x - h * 0.08, cy: y + h * 0.55, rx: h * 0.46, ry: h * 0.34, a: -20 }, ramp, tone, ...P, gloss: 0.4 });
    }
    case 'beachball': {
      const b = add({ name: 'Beach ball', type: 'ellipse', e: { cx: x, cy: y, rx: h, ry: h }, ramp: ramp2, tone: 0.3, ...P, gloss: 0.55 });
      add({ name: 'Ball panel', type: 'path', pts: [[x, y - h - 1], [x - h * 0.55, y - h * 0.6], [x - h * 0.7, y], [x - h * 0.4, y + h * 0.7], [x, y + h + 1], [x - h * 0.15, y]], ramp, tone, shade: 0.3, outline: false, clip: b.id });
      add({ name: 'Ball panel', type: 'path', pts: [[x, y - h - 1], [x + h * 0.4, y - h * 0.62], [x + h * 0.5, y], [x + h * 0.3, y + h * 0.7], [x, y + h + 1], [x + h * 0.15, y]], ramp: ramp3, tone, shade: 0.3, outline: false, clip: b.id });
      add({ name: 'Ball cap', type: 'ellipse', e: { cx: x, cy: y - h * 0.86, rx: h * 0.2, ry: h * 0.14 }, ramp: ramp2, tone: 0.2, outline: false, clip: b.id });
      return b;
    }
    case 'pin': {
      const pin = add({ name: 'Pin', type: 'path', pts: sym([[0, y - h], [-h * 0.22, y - h * 0.9], [-h * 0.24, y - h * 0.55], [-h * 0.14, y - h * 0.3], [-h * 0.38, y + h * 0.3], [-h * 0.3, y + h * 0.85], [-h * 0.16, y + h], [0, y + h]].map(([px, py]) => [px, py]), x), ramp: ramp2, tone: 0.25, ...P, gloss: 0.5 });
      add({ name: 'Pin stripe', type: 'path', soft: false, pts: rect(x - h, y - h * 0.48, x + h, y - h * 0.4), ramp, tone, outline: false, clip: pin.id });
      add({ name: 'Pin stripe', type: 'path', soft: false, pts: rect(x - h, y - h * 0.34, x + h, y - h * 0.26), ramp, tone, outline: false, clip: pin.id });
      return pin;
    }
    case 'paw': {
      const pad = add({ name: 'Paw pad', type: 'path', pts: unionPts([{ x, y: y + h * 0.3, r: h * 0.42 }, { x: x - h * 0.28, y: y + h * 0.48, r: h * 0.26 }, { x: x + h * 0.28, y: y + h * 0.48, r: h * 0.26 }], 20), ramp, tone, ...P });
      for (const [dx, dy] of [[-0.58, -0.18], [-0.2, -0.52], [0.2, -0.52], [0.58, -0.18]]) add({ name: 'Toe', type: 'ellipse', e: { cx: x + dx * h, cy: y + dy * h, rx: h * 0.21, ry: h * 0.26, a: dx * 30 }, ramp, tone, shade: 0.4, rim: 0.4, gloss: 0.3 });
      return pad;
    }
    case 'drop':
      return add({ name: 'Drop', type: 'path', pts: [[x, y - h], [x + h * 0.3, y - h * 0.4], [x + h * 0.62, y + h * 0.18], [x + h * 0.48, y + h * 0.7], [x, y + h * 0.92], [x - h * 0.48, y + h * 0.7], [x - h * 0.62, y + h * 0.18], [x - h * 0.3, y - h * 0.4]], sharp: [0], ramp, tone, ...P, gloss: 0.6 });
    case 'sun': {
      for (let i = 0; i < 8; i++) {
        const a = (i * 45) * DEG;
        add({ name: 'Sun ray', type: 'path', pts: [[x + Math.cos(a - 0.22) * h * 0.55, y + Math.sin(a - 0.22) * h * 0.55], [x + Math.cos(a) * h, y + Math.sin(a) * h], [x + Math.cos(a + 0.22) * h * 0.55, y + Math.sin(a + 0.22) * h * 0.55]], ramp, tone: tone + 0.2, shade: 0.3, rim: 0.3 });
      }
      return add({ name: 'Sun', type: 'ellipse', e: { cx: x, cy: y, rx: h * 0.56, ry: h * 0.56 }, ramp, tone, ...P, gloss: 0.4 });
    }
    case 'moon':
      return add({ name: 'Moon', type: 'path', pts: [...arc(x, y, h, h, -120, 140, 10), ...arc(x + h * 0.45, y - h * 0.18, h * 0.72, h * 0.72, 150, -110, 8)], ramp, tone, ...P, gloss: 0.4 });
    case 'flower': {
      for (let i = 0; i < 5; i++) {
        const a = (-90 + i * 72) * DEG;
        add({ name: 'Petal', type: 'ellipse', e: { cx: x + Math.cos(a) * h * 0.52, cy: y + Math.sin(a) * h * 0.52, rx: h * 0.42, ry: h * 0.32, a: -90 + i * 72 }, ramp, tone, shade: 0.35, rim: 0.4 });
      }
      return add({ name: 'Flower heart', type: 'ellipse', e: { cx: x, cy: y, rx: h * 0.32, ry: h * 0.32 }, ramp: ramp3, tone: 0.8, shade: 0.3, gloss: 0.4 });
    }
    case 'leaf': {
      const l = add({ name: 'Leaf', type: 'path', pts: leafPts(x - h * 0.75, y + h * 0.55, h * 2, h * 0.55, -40, 0.4), ramp, tone, ...P });
      add({ name: 'Leaf vein', type: 'line', pts: [[x - h * 0.6, y + h * 0.42], [x + h * 0.5, y - h * 0.5]], ramp, tone: tone + 1.2, w: 0.6, clip: l.id });
      return l;
    }
    case 'crown':
      return add({ name: 'Crown', type: 'path', pts: [[x - h, y + h * 0.6], [x - h, y - h * 0.5], [x - h * 0.5, y], [x, y - h * 0.8], [x + h * 0.5, y], [x + h, y - h * 0.5], [x + h, y + h * 0.6]], sharp: [0, 1, 3, 5, 6], ramp, tone, ...P, gloss: 0.5 });
    case 'flag': {
      add({ name: 'Flag stick', type: 'path', soft: false, pts: rrect(x - h * 0.62, y - h, x - h * 0.46, y + h, 0.3), ramp: ramp2, tone: 1.2, shade: 0.4 });
      return add({ name: 'Flag', type: 'path', pts: [[x - h * 0.5, y - h], [x + h * 0.8, y - h * 0.62], [x - h * 0.5, y - h * 0.12]], sharp: [0, 1, 2], ramp, tone, ...P });
    }
    case 'arrow':
      return add({ name: 'Arrow', type: 'path', pts: [[x - h, y - h * 0.25], [x + h * 0.1, y - h * 0.25], [x + h * 0.1, y - h * 0.65], [x + h, y], [x + h * 0.1, y + h * 0.65], [x + h * 0.1, y + h * 0.25], [x - h, y + h * 0.25]], sharp: [0, 1, 2, 3, 4, 5, 6], ramp, tone, ...P });
    case 'trophy': {
      add({ name: 'Trophy foot', type: 'path', soft: false, pts: rrect(x - h * 0.5, y + h * 0.62, x + h * 0.5, y + h, 0.6), ramp: ramp2, tone: 1.4, shade: 0.4 });
      add({ name: 'Trophy stem', type: 'path', soft: false, pts: [[x - h * 0.12, y + h * 0.2], [x + h * 0.12, y + h * 0.2], [x + h * 0.2, y + h * 0.66], [x - h * 0.2, y + h * 0.66]], ramp, tone: tone + 0.3, shade: 0.4 });
      for (const sx of [-1, 1]) add({ name: 'Trophy handle', type: 'path', pts: tube(arc(x + sx * h * 0.55, y - h * 0.35, h * 0.32, h * 0.3, sx > 0 ? -80 : -100, sx > 0 ? 80 : 260, 6), h * 0.08), ramp, tone, shade: 0.4, rim: 0.4 });
      return add({ name: 'Trophy cup', type: 'path', pts: [[x - h * 0.62, y - h * 0.78], [x + h * 0.62, y - h * 0.78], [x + h * 0.5, y - h * 0.2], [x, y + h * 0.28], [x - h * 0.5, y - h * 0.2]], sharp: [0, 1], ramp, tone, ...P, gloss: 0.6 });
    }
    case 'rosette': {
      for (const sx of [-1, 1]) add({ name: 'Ribbon tail', type: 'path', pts: [[x + sx * h * 0.12, y + h * 0.1], [x + sx * h * 0.5, y + h * 1.05], [x + sx * h * 0.3, y + h * 0.9], [x + sx * h * 0.18, y + h * 1.1], [x - sx * h * 0.1, y + h * 0.2]], sharp: [1, 2, 3], ramp, tone: tone + 0.15, shade: 0.4, rim: 0.3 });
      const ro = add({ name: 'Rosette', type: 'path', pts: starPts(x, y - h * 0.2, h * 0.72, 0.8, 12), ramp, tone, shade: 0.45, rim: 0.4, texture: 'folds', seed: 7 });
      add({ name: 'Rosette middle', type: 'ellipse', e: { cx: x, cy: y - h * 0.2, rx: h * 0.36, ry: h * 0.36 }, ramp: ramp3, tone: 0.75, shade: 0.4, gloss: 0.5 });
      return ro;
    }
    case 'shell': {
      const sh = add({ name: 'Shell', type: 'path', pts: [[x, y + h * 0.75], [x - h * 0.85, y - h * 0.1], [x - h * 0.6, y - h * 0.68], [x, y - h * 0.9], [x + h * 0.6, y - h * 0.68], [x + h * 0.85, y - h * 0.1]], sharp: [0], ramp, tone, ...P });
      for (const u of [-0.5, -0.17, 0.17, 0.5]) add({ name: 'Shell rib', type: 'line', pts: [[x, y + h * 0.7], [x + u * h * 1.3, y - h * 0.7]], ramp, tone: tone + 0.9, w: 0.6, clip: sh.id });
      return sh;
    }
    case 'lolly': {
      add({ name: 'Lolly stick', type: 'path', soft: false, pts: rrect(x - h * 0.08, y, x + h * 0.08, y + h, 0.2), ramp: ramp2, tone: 0.4, shade: 0.4 });
      const lo = add({ name: 'Lollipop', type: 'ellipse', e: { cx: x, cy: y - h * 0.3, rx: h * 0.66, ry: h * 0.66 }, ramp, tone, ...P, gloss: 0.5 });
      const sw = [];
      for (let i = 0; i <= 18; i++) {
        const a = i * 0.62;
        const d = (i / 18) * h * 0.62;
        sw.push([x + Math.cos(a) * d, y - h * 0.3 + Math.sin(a) * d]);
      }
      add({ name: 'Swirl', type: 'line', pts: sw, ramp: ramp2, tone: 0.3, w: h * 0.16, clip: lo.id });
      return lo;
    }
    case 'pie': {
      add({ name: 'Pie dish', type: 'path', soft: false, pts: [[x - h, y], [x + h, y], [x + h * 0.82, y + h * 0.45], [x - h * 0.82, y + h * 0.45]], ramp: ramp2, tone: 0.9, ...P });
      const p = add({ name: 'Pie crust', type: 'path', pts: [[x - h * 1.02, y + 0.2], ...arc(x, y + 0.2, h * 1.02, h * 0.6, 180, 360, 8).slice(1, -1), [x + h * 1.02, y + 0.2]], ramp: 'oak', tone: 0.6, shade: 0.45, rim: 0.4, texture: 'weave', seed: 2, cast: 0.25 });
      return p;
    }
    case 'anchor': {
      add({ name: 'Anchor ring', type: 'line', pts: arc(x, y - h * 0.78, h * 0.2, h * 0.2, 0, 360, 10), ramp, tone, w: h * 0.12 });
      add({ name: 'Anchor shank', type: 'path', soft: false, pts: rrect(x - h * 0.1, y - h * 0.6, x + h * 0.1, y + h * 0.85, 0.4), ramp, tone, shade: 0.4, rim: 0.3 });
      add({ name: 'Anchor stock', type: 'path', soft: false, pts: rrect(x - h * 0.45, y - h * 0.45, x + h * 0.45, y - h * 0.3, 0.4), ramp, tone, shade: 0.4 });
      return add({ name: 'Anchor arms', type: 'path', pts: tube(arc(x, y + h * 0.2, h * 0.72, h * 0.7, 20, 160, 8), h * 0.1), ramp, tone, ...P });
    }
    case 'ring': {
      const ring = add({ name: 'Float ring', type: 'path', pts: band(x, y, h * 0.42, h, -90, 270, 18), ramp, tone, ...P, gloss: 0.5 });
      for (let i = 0; i < 4; i++) add({ name: 'Ring stripe', type: 'path', soft: false, pts: band(x, y, h * 0.4, h + 1, i * 90 + 20, i * 90 + 52, 4), ramp: ramp2, tone: 0.3, outline: false, clip: ring.id });
      return ring;
    }
    case 'golfball': {
      const b = add({ name: 'Golf ball', type: 'ellipse', e: { cx: x, cy: y - h * 0.15, rx: h * 0.62, ry: h * 0.62 }, ramp: ramp2, tone: 0.2, ...P, gloss: 0.6 });
      add({ name: 'Golf tee', type: 'path', soft: false, pts: [[x - h * 0.32, y + h * 0.48], [x + h * 0.32, y + h * 0.48], [x + h * 0.08, y + h * 0.62], [x + h * 0.06, y + h], [x - h * 0.06, y + h], [x - h * 0.08, y + h * 0.62]], ramp, tone, shade: 0.4, rim: 0.3 });
      return b;
    }
    case 'skate': {
      add({ name: 'Skate boot', type: 'path', pts: [[x - h * 0.45, y - h * 0.9], [x + h * 0.1, y - h * 0.9], [x + h * 0.2, y - h * 0.15], [x + h * 0.9, y + h * 0.05], [x + h * 0.95, y + h * 0.42], [x - h * 0.6, y + h * 0.42], [x - h * 0.55, y - h * 0.2]], sharp: [0, 1, 4, 5], ramp, tone, ...P });
      for (const wx of [-0.38, 0.62]) add({ name: 'Skate wheel', type: 'ellipse', e: { cx: x + wx * h, cy: y + h * 0.72, rx: h * 0.24, ry: h * 0.24 }, ramp: ramp3, tone: 0.8, shade: 0.4, gloss: 0.5 });
      return null;
    }
    case 'tent':
      return add({ name: 'Tent', type: 'path', pts: [[x - h, y + h * 0.7], [x, y - h * 0.9], [x + h, y + h * 0.7]], sharp: [0, 1, 2], ramp, tone, ...P });
    case 'wave': {
      const w = add({ name: 'Wave', type: 'path', pts: [[x - h, y + h * 0.6], [x - h * 0.9, y], [x - h * 0.4, y - h * 0.6], [x + h * 0.3, y - h * 0.72], [x + h * 0.82, y - h * 0.3], [x + h * 0.5, y - h * 0.05], [x + h * 0.2, y - h * 0.32], [x - h * 0.15, y], [x + h, y + h * 0.6]], sharp: [0, 8], ramp, tone, ...P });
      return w;
    }
    default:
      return add({ name: 'Dot', type: 'ellipse', e: { cx: x, cy: y, rx: h * 0.6, ry: h * 0.6 }, ramp, tone, ...P });
  }
}
// A sign board: a rounded board on its frame, an icon (or two) on it; returns the board.
export function signBoard(add, r, { x, y, w, h, board, frame, icon: ic = null, icon2 = null, iconRamp = 'coral', iconRamp2 = 'cream', rad = 2.4, wood = false, scallop = false }) {
  const fr = add({ name: 'Sign frame', type: 'path', soft: false, pts: rrect(x - w / 2 - 1.3, y - h / 2 - 1.3, x + w / 2 + 1.3, y + h / 2 + 1.3, rad + 1), ...(wood ? M.wood(frame, r, 1.3) : M.paint(frame, 1.1)), cast: 0.4 });
  const b = add({ name: 'Sign board', type: 'path', soft: false, pts: rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, rad), ramp: board, tone: 0.55, shade: 0.45, rim: 0.5, gloss: 0.15, outline: false });
  if (scallop) add({ name: 'Board trim', type: 'line', pts: rrect(x - w / 2 + 1.6, y - h / 2 + 1.6, x + w / 2 - 1.6, y + h / 2 - 1.6, rad - 0.6), ramp: iconRamp, tone: 1, w: 0.7, alpha: 0.7 });
  if (ic) icon(add, ic, icon2 ? x - w * 0.22 : x, y, Math.min(h * 0.72, w * 0.5), { ramp: iconRamp, ramp2: iconRamp2 });
  if (icon2) icon(add, icon2, x + w * 0.22, y, Math.min(h * 0.6, w * 0.4), { ramp: iconRamp2 === 'cream' ? iconRamp : iconRamp2, ramp2: 'cream' });
  return { frame: fr, board: b };
}

// ---------- seasons ----------
// Snow on an outline's top (a roof, a seat, a sign): thick in the middle, thin at the ends, a soft drip or two.
export function snowCap(add, rv, pts, { thick = 2.8, inset = 0.03, ramp = 'cream', drips = 1, name = 'Snow', lift = 1.1 } = {}) {
  const xs = pts.map((p) => p[0]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const W = x1 - x0;
  if (W < 3) return null;
  const a = x0 + W * inset;
  const b = x1 - W * inset;
  const n = clamp(Math.round(W / 3.2), 5, 28);
  const top = [];
  const bot = [];
  const dripAt = Array.from({ length: drips }, () => rv.range(0.25, 0.75));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = a + (b - a) * u;
    const y = topAt(pts, x);
    if (y == null) continue;
    const edge = Math.pow(Math.sin(Math.PI * u), 0.55);
    top.push([x, y - lift - thick * 0.55 * edge * (0.85 + 0.3 * rv())]);
    let t = thick * 0.35 * (0.4 + 0.6 * edge);
    for (const d of dripAt) t += Math.max(0, 1 - Math.abs(u - d) * 12) * thick * 0.8;
    bot.push([x, y + t]);
  }
  if (top.length < 3) return null;
  return add({ name, type: 'path', pts: [...top, ...bot.reverse()], ramp, tone: 0.15, shade: 0.4, rim: 0.6, cast: 0.3 });
}
// A few fallen leaves on the ground about the foot (autumn): leaf shapes, never a sprinkle of dots.
export function leafLitter(add, rv, { x0, x1, n = 4, ramps, y = 0 }) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + 0.2 + rv() * 0.6) / n);
    add({ name: 'Fallen leaf', type: 'path', pts: leafPts(x - 2.6, y - 0.6 - rv() * 0.8, rv.range(4.6, 6.2), rv.range(1.6, 2.1), rv.range(-30, 30), 0.3), ramp: ramps[i % ramps.length], tone: rv.range(0.8, 1.3), shade: 0.4, rim: 0.35, cast: 0.2 });
  }
}
// A spring tuft at the foot: a few blades and two or three little flowers (spring) or blades alone.
export function springTuft(add, rv, { x, leaf = 'leaf', petal = 'rose', h = 7, flowers = 2 }) {
  for (let i = 0; i < 5; i++) {
    const u = i / 4;
    add({ name: 'Grass blade', type: 'path', pts: leafPts(x + (u - 0.5) * 3, 0, h * (0.6 + 0.4 * Math.sin(Math.PI * u)) * rv.range(0.85, 1.1), 1.3, -90 + (u - 0.5) * 80, (u - 0.5) * 2), ramp: leaf, tone: rv.range(0.9, 1.4), shade: 0.5, rim: 0.3 });
  }
  for (let i = 0; i < flowers; i++) {
    const fx = x + (i - (flowers - 1) / 2) * 3.6 + rv.range(-0.6, 0.6);
    const fy = -h * rv.range(0.7, 0.95);
    for (let k = 0; k < 5; k++) {
      const a = (rv() * 72 + k * 72) * DEG;
      add({ name: 'Petal', type: 'ellipse', e: { cx: fx + Math.cos(a) * 1.2, cy: fy + Math.sin(a) * 1.2, rx: 1.25, ry: 0.9, a: (a / DEG) }, ramp: petal, tone: 0.7, shade: 0.3, rim: 0.3, outline: k === 0 });
    }
    add({ name: 'Flower heart', type: 'ellipse', e: { cx: fx, cy: fy, rx: 0.75, ry: 0.75 }, ramp: 'butter', tone: 0.8, shade: 0.2, gloss: 0.4, outline: false });
  }
}
// A round leafy ball (a topiary, a bush in a planter, a tree's crown): clumps lit on their upper left; in autumn its
// ramp turns, in winter snow on top, in spring a few blossoms. Returns its outline.
export function leafBall(add, r, rv, { x, y, rx, ry, leaf, season = 'all', autumn = leaf, snow = 'cream', blossom = 'rose', lumps = 5, name = 'Leaves' }) {
  const ramp = season === 'autumn' ? autumn : leaf;
  const cs = [];
  for (let i = 0; i < lumps; i++) {
    const a = (-90 + (i - (lumps - 1) / 2) * (300 / lumps)) * DEG;
    cs.push({ x: x + Math.cos(a) * rx * 0.48, y: y + Math.sin(a) * ry * 0.45, r: Math.min(rx, ry) * r.range(0.52, 0.62) });
  }
  cs.push({ x, y, r: Math.min(rx, ry) * 0.7 });
  const out = unionPts(cs.map((c) => ({ ...c, y: y + (c.y - y) * (ry / rx) })), 36);
  const ball = add({ name, type: 'path', pts: out, ramp, tone: 1.15, shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
  add({ name: 'Leaf clump', type: 'ellipse', e: { cx: x - rx * 0.28, cy: y - ry * 0.3, rx: rx * 0.48, ry: ry * 0.4 }, ramp, tone: 0.75, shade: 0.3, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), outline: false, clip: ball.id });
  add({ name: 'Shade inside', type: 'ellipse', e: { cx: x + rx * 0.35, cy: y + ry * 0.4, rx: rx * 0.7, ry: ry * 0.45 }, ramp, tone: 2.6, flat: true, shade: 0, alpha: 0.35, outline: false, clip: ball.id, blur: 1.2 });
  if (season === 'winter') snowCap(add, rv, out, { thick: Math.max(2.2, ry * 0.22), ramp: snow, drips: 1 });
  if (season === 'spring') {
    for (let i = 0; i < 4; i++) {
      const a = rv.range(-160, -20) * DEG;
      const bx = x + Math.cos(a) * rx * rv.range(0.35, 0.75);
      const by = y + Math.sin(a) * ry * rv.range(0.35, 0.75);
      icon(add, 'flower', bx, by, Math.max(3.2, rx * 0.22), { ramp: blossom });
    }
  }
  return ball;
}

// ---------- climbing ----------
// A ladder from y0 (its foot) up to y1: two rails and round rungs.
export function ladder(add, { x, y0, y1, w = 8, ramp, rungRamp = ramp, rungs = null, tone = 1.1, lean = 0 }) {
  const n = rungs ?? Math.max(2, Math.round((y0 - y1) / 6));
  for (const sx of [-1, 1]) add({ name: 'Ladder rail', type: 'path', pts: tube([[x + sx * w / 2, y0], [x + sx * w / 2 + lean, y1]], 0.95), ramp, tone, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.25 });
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const y = lerp(y0, y1, t);
    add({ name: 'Rung', type: 'path', soft: false, pts: rrect(x - w / 2 + lean * t, y - 0.7, x + w / 2 + lean * t, y + 0.7, 0.6), ramp: rungRamp, tone: tone + 0.2, shade: 0.4, gloss: 0.3, outline: false });
  }
}
// A flight of steps rising to the right from (x0, 0) to (x1, y1) with a handrail.
export function stairs(add, r, { x0, x1, y1, ramp, rail, n = null, wood = true }) {
  const k = n ?? Math.max(3, Math.round(-y1 / 6));
  const dx = (x1 - x0) / k;
  const dy = y1 / k;
  for (let i = 0; i < k; i++) add({ name: 'Step', type: 'path', soft: false, pts: rrect(x0 + i * dx, (i + 1) * dy, x0 + (i + 1) * dx + 1, (i + 1) * dy + 2.4, 0.6), ...(wood ? M.wood(ramp, r, 0.9 + i * 0.04) : M.paint(ramp, 0.9)), cast: 0.3 });
  add({ name: 'Stair stringer', type: 'path', pts: [[x0, 0], [x0 + dx * 0.5, 0], [x1 + 1, y1 + 2.4], [x1 + 1, y1 + 5], [x0 + 1, 2]], sharp: [0, 1, 2, 3, 4], ...(wood ? M.wood(ramp, r, 1.4) : M.paint(ramp, 1.3)) });
  add({ name: 'Handrail', type: 'path', pts: tube([[x0 + 1, -12], [x1 + 1, y1 - 12]], 0.8), ...M.metal(rail, 1) });
  for (const t of [0, 0.5, 1]) add({ name: 'Rail post', type: 'path', soft: false, pts: rrect(lerp(x0 + 1, x1 + 1, t) - 0.6, lerp(0, y1, t) - 12, lerp(x0 + 1, x1 + 1, t) + 0.6, lerp(0, y1, t) + (t ? 0 : 0), 0.3), ...M.metal(rail, 1.2) });
}
// Water: a surface with a lit edge and soft ripple lines (a pool, a splash pool, a bucket's spill).
export function waterPool(add, { x0, x1, y, depth = 6, ramp, ripples = 2 }) {
  const w = add({ name: 'Water', type: 'path', soft: false, pts: rrect(x0, y - 1.6, x1, y + depth, 1.4), ramp, tone: 0.75, shade: 0.4, rim: 0.6, gloss: 0.45, alpha: 0.9 });
  for (let i = 0; i < ripples; i++) {
    const cx = lerp(x0, x1, (i + 0.5) / ripples);
    add({ name: 'Ripple', type: 'line', pts: [[cx - 5, y + 1.4], [cx, y + 0.6], [cx + 5, y + 1.4]], ramp: 'cream', tone: 0.1, w: 0.8, alpha: 0.8, clip: w.id });
  }
  return w;
}
