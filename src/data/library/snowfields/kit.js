// The Cold, sky and night pack's drawing kit (docs/library.md, "Themes", pack 3): the snow, ice, pines, lanterns,
// windows, flags, crystals, clouds, stars and moons the pack's nine themes (snowfields, ice caves, glacier, aurora
// tundra, sky islands, cloud kingdom, observatory hill, the moon, the celestial palace) draft their props from. Each
// theme's own gen.js has its palette and its families; kitbg.js has the backgrounds, kitfx.js the effects. It lives
// in the snowfields' folder because the pack's session owns only its theme folders; the other eight import it.
// Every family is a pure function of its seed (the studio's seeded random, never Math.random) and draws in the
// studio's piece format, painted by the game's own painter (render/roompieces/made.js): soft round shapes, one light
// from the upper left, cool shade and warm light, rim and gloss where they help, textures inside, cast shadows on
// what's under, soft own-colour ink on the silhouette only. Cute, never gross: no eye-like spots, no clusters of
// little dots, sparkles not specks.
import { seeded, bench, leafPts, lumpPts, unionPts, DEG, r1 } from '../../../render/roompieces/nature.js';
import { rampOf, hsl, familyNotes } from '../../../../tools/studio/core/palettes.js';

export { seeded, leafPts, lumpPts, unionPts, DEG, r1 };
export const TAU = Math.PI * 2;
const { cos, sin, abs, min, max, hypot, PI, round, sqrt, acos } = Math;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// A lit pane at night (a window, a lantern's glass), and its warm heart.
export const LIT = '#ffe6a8';
export const LIT_CORE = '#fff8e2';
export const WARM = '#ffd38a';

// ---------- palettes ----------
// A theme's ramps, the Colours tool's way (tools/studio/core/palettes.js rampOf): each from a colour, lit warm and
// shaded cool, its deepest step a soft ink. `spec` is { role: '#hex' | [h, s, l] }; ramps are named <prefix>_<role>.
export function paletteOf(prefix, spec) {
  const out = {};
  for (const [role, c] of Object.entries(spec)) {
    const [h, s, l] = typeof c === 'string' ? hsl(c) : c;
    out[`${prefix}_${role}`] = rampOf(h, max(0.12, min(0.85, s)), l);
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
// A loop of points round an ellipse for a 'line' shape (a ring, a rim), from `from` to `to` of a turn.
export const loop = (cx, cy, rx, ry, n = 20, from = 0, to = 1) => Array.from({ length: n + 1 }, (_, i) => {
  const t = (from + ((to - from) * i) / n) * TAU;
  return [cx + cos(t) * rx, cy + sin(t) * ry];
});
// Points along an ellipse's arc, a0 to a1 in degrees (0 right, 90 down, -90 up).
export const arc = (cx, cy, rx, ry, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + ((a1 - a0) * i) / n) * DEG;
  return [cx + cos(a) * rx, cy + sin(a) * ry];
});
// Points along a flat edge (for snow to lie on).
export const edge = (x0, x1, y, n = 6) => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), y]);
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
// A rounded box's outline (corners rounded by `rad`).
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
// A box with a round top (a window's arch, a door, a tombstone-shaped sign), `rad` corners at the foot.
export function archPts(x0, y0, x1, y1, rad = 0.8) {
  const w = x1 - x0;
  const out = [[x0 + rad, y1], [x0, y1 - rad]];
  out.push(...arc((x0 + x1) / 2, y0 + w / 2, w / 2, w / 2, 180, 360, 10));
  out.push([x1, y1 - rad], [x1 - rad, y1]);
  return out;
}
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const turn = (pts, deg, ox = 0, oy = 0) => {
  const c = cos(deg * DEG);
  const s = sin(deg * DEG);
  return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
};
export const flipX = (pts, ox = 0) => pts.map(([x, y]) => [2 * ox - x, y]);
export const scalePts = (pts, sx, sy = sx, ox = 0, oy = 0) => pts.map(([x, y]) => [ox + (x - ox) * sx, oy + (y - oy) * sy]);
// A sagging line between two points (a rope, a garland, a cable).
export function sag(a, b, s, n = 8) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + s * 4 * t * (1 - t)];
  });
}
// A star: n points out to `ro`, the valleys in at `ri`; its tips kept pointed, its valleys soft. -> { pts, sharp }
export function starPts(cx, cy, ro, ri, n = 5, rot = -90) {
  const pts = [];
  const sharp = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + (i * 180) / n) * DEG;
    const rr = i % 2 ? ri : ro;
    pts.push([cx + cos(a) * rr, cy + sin(a) * rr]);
    if (i % 2 === 0) sharp.push(i);
  }
  return { pts, sharp };
}
// A four-pointed sparkle (long thin points): a glint on ice, a star's twinkle.
export function sparklePts(cx, cy, s, thin = 0.26) {
  return starPts(cx, cy, s, s * thin, 4, -90);
}
// A crescent moon: inside a circle R round (cx, cy), outside the same circle moved `d` along `rot` degrees (0: the
// bite on the right). -> { pts, sharp }
export function crescentPts(cx, cy, R, d = R * 0.7, rot = 0, n = 14) {
  const ph = acos(clamp(d / (2 * R), 0, 0.999));
  const outer = [];
  for (let i = 0; i <= n; i++) {
    const a = -ph - (i / n) * (TAU - 2 * ph);
    outer.push([cx + cos(a) * R, cy + sin(a) * R]);
  }
  const inner = [];
  for (let i = 1; i < n; i++) {
    const a = PI + ph - (i / n) * 2 * ph;
    inner.push([cx + d + cos(a) * R, cy + sin(a) * R]);
  }
  const pts = turn([...outer, ...inner], rot, cx, cy);
  return { pts, sharp: [0, n] };
}
// A heart (cute, round lobes), s across.
export function heartPts(cx, cy, s) {
  const out = [];
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * TAU;
    const x = 16 * sin(t) ** 3;
    const y = -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t));
    out.push([cx + (x / 32) * s, cy + (y / 32) * s]);
  }
  return out;
}
// A soft puffy outline (a cloud, a bush, a snow heap): round lumps across `w`, `h` tall, a flatter foot at `base`.
export function puffPts(r, cx, cy, w, h, { n, base = null, lift = 0.25, k = 40 } = {}) {
  const N = n ?? max(3, round(w / (h * 0.8)));
  const cs = [];
  for (let i = 0; i < N; i++) {
    const t = N === 1 ? 0.5 : i / (N - 1);
    const bump = sin(PI * (0.15 + 0.7 * t));
    cs.push({ x: cx - w / 2 + w * (0.16 + 0.68 * t) + r.range(-1, 1), y: cy - h * lift * bump + r.range(-0.6, 0.6), r: h * (0.34 + 0.2 * bump) * r.range(0.9, 1.1) });
  }
  cs.push({ x: cx + r.range(-w * 0.08, w * 0.08), y: cy - h * 0.18, r: h * 0.5 });
  return unionPts(cs, k, base);
}

// ---------- a piece ----------
// Every point a shape covers (an ellipse by its corners), for a piece's size.
function cornersOf(s) {
  if (s.type === 'ellipse') {
    const { cx, cy, rx, ry, a = 0 } = s.e;
    const c = cos(a * DEG);
    const sn = sin(a * DEG);
    const hw = Math.hypot(rx * c, ry * sn);
    const hh = Math.hypot(rx * sn, ry * c);
    return [[cx - hw, cy - hh], [cx + hw, cy + hh]];
  }
  const pts = s.pts ?? [];
  return s.mirror ? [...pts, ...flipX(pts)] : pts;
}
const isNum = (s) => Array.isArray(s) && s.length === 2 && typeof s[0] === 'number' && typeof s[1] === 'number';
// Settings from a family's spec, from its seed: numbers in their ranges, a choice from each list.
function paramsFrom(spec, r) {
  const out = {};
  for (const [k, s] of Object.entries(spec ?? {})) out[k] = isNum(s) ? round(r.range(s[0], s[1]) * 100) / 100 : r.pick(s);
  return out;
}
const SEASON_WORD = { spring: 'spring', summer: 'summer', autumn: 'autumn', winter: 'winter' };
// A family of props (what the Library tool reads in a theme's gen.js FAMILIES): `draw(k)` draws one into `k.add`
// from `k.r` (its seed's random, the same in every season and at night), `k.q` (its settings, from `spec`),
// `k.season` and `k.night` (k.r2 is a second random for what only a season or the night adds, so the rest stays
// put), and gives back { moves, glow, contact, tags, name }.
export function family(theme, def, draw) {
  const { id, name, cat, spec = {}, seasons = [], night = false, tags = [], rests = 'floor', layer = 'mid', main, accent, light = -116, mount } = def;
  // (each family's settings drawn from its own stream: seed 1 of one family is not seed 1 of another)
  const salt = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
  return {
    id, name, cat, kind: 'prop', spec, seasons, night,
    draft(seed, params = null, opts = {}) {
      const q = { ...(params ?? paramsFrom(spec, seeded(seed * 31 + 7 + salt))) };
      const season = opts?.season ?? 'all';
      const lit = opts?.time === 'night';
      const { data, add } = bench({ name, cat, rests, layer, main, accent, light, ...(mount ? { mount } : {}) });
      data.light = light;
      const k = { add, r: seeded(seed), r2: seeded(seed * 7 + 13), q, season, night: lit, seed, data };
      const extra = draw(k) ?? {};
      const base = `${id}_${seed}`;
      const variant = season !== 'all' ? season : lit ? 'night' : null;
      const pts = data.shapes.flatMap(cornersOf);
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const out = {
        id: variant ? `${base}_${variant}` : base,
        light,
        name: `${extra.name ?? name}${variant ? ` (${variant === 'night' ? 'night' : SEASON_WORD[variant]})` : ''}`,
        cat, rests, layer,
        ...(mount ? { mount } : {}),
        main, accent,
        ...(extra.contact !== undefined ? (extra.contact ? { contact: extra.contact } : {}) : rests === 'floor' ? { contact: { w: round(min(70, (max(...xs) - min(...xs)) * 0.7)), a: 0.24 } } : {}),
        ...(extra.glow?.length ? { glow: extra.glow } : {}),
        size: [round(max(...xs) - min(...xs)), round(max(...ys) - min(...ys))],
        detail: data.shapes.length,
        season,
        ...(lit ? { time: 'night' } : {}),
        ...(extra.moves ? { moves: extra.moves } : {}),
        theme,
        tags: [...new Set([cat.toLowerCase(), ...id.split('_'), theme.replace(/_/g, ' '), ...tags, ...(extra.tags ?? []), ...(season !== 'all' ? [season] : []), ...(lit ? ['night', 'lit'] : [])])],
        ...(variant ? { variantOf: base } : {}),
        family: id,
        seed,
        params: q,
        shapes: data.shapes,
      };
      return out;
    },
  };
}

// ---------- light ----------
// A soft light where a lamp glows (the room's light pool in the game).
export const glowAt = (x, y, r = 70, c = WARM, k = 0.45, flicker = 0) => ({ x: r1(x), y: r1(y), r, c, k, ...(flicker ? { flicker } : {}) });
// A soft halo painted with the piece (only at night: its light round a lamp).
export function halo(add, x, y, R, { c = WARM, core = LIT_CORE, a = 0.22 } = {}) {
  add({ name: 'Halo', type: 'ellipse', e: { cx: x, cy: y, rx: R, ry: R }, color: c, flat: true, alpha: a, blur: 3.5, outline: false });
  add({ name: 'Halo heart', type: 'ellipse', e: { cx: x, cy: y, rx: R * 0.55, ry: R * 0.55 }, color: core, flat: true, alpha: min(1, a * 1.4), blur: 2.2, outline: false });
}
// Glass: by day pale and glossy (its ramp), at night lit warm and flat.
export function glass(add, shape, { night, ramp, tone = 0.5, lit = LIT, name = 'Glass', clip } = {}) {
  return night
    ? add({ name: `${name} (lit)`, ...shape, color: lit, flat: true, gloss: 0.15, clip })
    : add({ name, ...shape, ramp, tone, shade: 0.35, rim: 0.45, gloss: 0.75, clip });
}
// A flame: three soft drops, gold outside, cream at its heart (no ink).
export function flame(add, x, y, h, { w = h * 0.56, cols = ['#ffa860', '#ffd27a', '#fff4d0'], clip } = {}) {
  const drop = (k, col, dy) => {
    const H = h * k;
    const W = w * k * 0.5;
    const pts = [[x, y - H + dy], [x - W * 0.42, y - H * 0.6 + dy], [x - W, y - H * 0.24 + dy], [x - W * 0.74, y - H * 0.02 + dy], [x, y + dy], [x + W * 0.74, y - H * 0.02 + dy], [x + W, y - H * 0.24 + dy], [x + W * 0.42, y - H * 0.6 + dy]];
    return add({ name: k === 1 ? 'Flame' : 'Flame heart', type: 'path', pts, sharp: [0], color: col, flat: true, outline: false, blur: k === 1 ? 0.5 : 0.3, clip });
  };
  drop(1, cols[0], 0);
  drop(0.68, cols[1], -h * 0.02);
  drop(0.4, cols[2], -h * 0.04);
}
// A glint: a small four-pointed sparkle (flat, light, no ink).
export function glint(add, x, y, s, { c = '#ffffff', a = 0.9, clip } = {}) {
  const sp = sparklePts(x, y, s);
  return add({ name: 'Glint', type: 'path', pts: sp.pts, sharp: sp.sharp, color: c, flat: true, outline: false, alpha: a, clip });
}

// ---------- snow and ice ----------
// Snow lying along a top edge (its points left to right): a soft cap, fuller in the middle, its ends rounding over
// the edge, a drip or two hanging below.
export function snowCap(add, r, pts, { th = 3, ramp, tone = 0.12, drips = 1, drip = 2.4, over = 1, clip, name = 'Snow', rim = 0.6, gloss = 0.15, cast = 0.3, lump = 0.15 } = {}) {
  const n = pts.length;
  const top = pts.map(([x, y], i) => {
    const t = n > 1 ? i / (n - 1) : 0.5;
    return [x, y - th * (0.4 + 0.6 * sin(PI * t)) * (1 + r.range(-lump, lump))];
  });
  const [lx, ly] = pts[0];
  const [rx, ry] = pts[n - 1];
  const out = [[lx - over, ly + 0.8], ...top, [rx + over, ry + 0.8]];
  const at = new Set();
  for (let k = 0; k < drips; k++) at.add(r.int(1, max(1, n - 2)));
  for (let i = n - 1; i >= 0; i--) {
    const [x, y] = pts[i];
    out.push([x, y + 0.9]);
    if (at.has(i) && i > 0 && i < n - 1) out.push([x - 1, y + 0.9 + drip * r.range(0.75, 1.2)], [x - 2, y + 0.9]);
  }
  return add({ name, type: 'path', pts: out, ramp, tone, shade: 0.35, rim, gloss, clip, cast });
}
// Snow lying on a shape's top: a band clipped inside it, from `top` (above it) down to a soft line of droops round
// `y` (`amp` deep, `waves` of them), lit on top, a soft deep edge below.
export function snowBand(add, r, clip, { x0, x1, y, top, amp = 1.8, waves = 3, ramp, tone = 0.12, name = 'Snow', edge: ed = 0.35, rim = 0.6, gloss = 0.12, tilt = 0 } = {}) {
  const n = max(8, round(waves * 5));
  const ph = r.range(0, PI);
  const low = [];
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    low.push([lerp(x0, x1, t), y + tilt * (t - 0.5) + amp * abs(sin(PI * t * waves + ph)) * r.range(0.8, 1.1)]);
  }
  const pts = [[x0 - 4, top], [x1 + 4, top], [x1 + 4, low[0][1]], ...low, [x0 - 4, low[low.length - 1][1]]];
  return add({ name, type: 'path', pts, sharp: [0, 1, 2, pts.length - 1], ramp, tone, shade: 0.3, rim, gloss, edge: ed, clip });
}
// A drift of snow on the ground across `w` round x, `h` tall: a soft mound with a lump or two.
export function drift(add, r, { x = 0, y = 0, w = 30, h = 6, ramp, tone = 0.18, name = 'Snow drift', lumps = 2, cast = 0.25, gloss = 0.1 } = {}) {
  const pts = [[x - w / 2, y + 1]];
  const n = 10;
  const ph = r.range(0, 6);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const bump = sin(PI * t) ** 0.7 * (1 + 0.16 * sin(t * PI * 2 * lumps + ph));
    pts.push([x - w / 2 + t * w, y - h * bump]);
  }
  pts.push([x + w / 2, y + 1]);
  return add({ name, type: 'path', pts, sharp: [0, pts.length - 1], ramp, tone, shade: 0.45, rim: 0.55, gloss, cast });
}
// A row of icicles hanging from y (x0 to x1): one shape, its points tapering down, long and short by turns.
export function icicles(add, r, x0, x1, y, { n, len = 7, ramp, tone = 0.3, name = 'Icicles', gloss = 0.6, clip } = {}) {
  const N = n ?? max(2, round((x1 - x0) / 6.5));
  const pts = [[x0, y - 1.2]];
  const sharp = [0];
  const step = (x1 - x0) / N;
  for (let i = 0; i < N; i++) {
    const a = x0 + i * step;
    const L = len * r.range(0.4, 1.05) * (i % 3 === 1 ? 0.55 : 1);
    pts.push([a + step * 0.2, y]);
    pts.push([a + step * 0.5 + r.range(-0.4, 0.4), y + L]);
    sharp.push(pts.length - 1);
    pts.push([a + step * 0.8, y]);
  }
  pts.push([x1, y - 1.2]);
  sharp.push(pts.length - 1);
  return add({ name, type: 'path', pts, sharp, ramp, tone, shade: 0.3, rim: 0.6, gloss, clip });
}
// A tuft of grass blades as one shape, `w` across at its foot, up to `h` tall.
export function tuft(add, r, { x = 0, y = 0, w = 12, h = 8, n, ramp, tone = 0.9, lean = 0, name = 'Grass', cast = 0.25 } = {}) {
  const N = n ?? max(3, round(w / 3.2));
  const pts = [[x - w / 2, y + 0.5]];
  const sharp = [0];
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N;
    const bx = x - w / 2 + t * w;
    const hh = h * (0.55 + 0.45 * sin(PI * t)) * r.range(0.82, 1.12);
    if (i > 0) pts.push([bx - (w / N) * 0.5, y - hh * r.range(0.14, 0.28)]);
    pts.push([bx + (t - 0.5) * w * 0.6 + lean * hh * 0.35, y - hh]);
    sharp.push(pts.length - 1);
  }
  pts.push([x + w / 2, y + 0.5]);
  sharp.push(pts.length - 1);
  return add({ name, type: 'path', pts, sharp, ramp, tone, shade: 0.55, rim: 0.4, cast });
}
// A soft lump (a snowball, a snow tuft, a puff).
export function lump(add, r, cx, cy, rx, ry, o = {}) {
  return add({ name: o.name ?? 'Snow', type: 'path', pts: lumpPts(r, cx, cy, rx, ry, o.wob ?? 0.08, o.n ?? 14, o.flat ?? null), ramp: o.ramp, tone: o.tone ?? 0.15, shade: o.shade ?? 0.45, rim: o.rim ?? 0.55, gloss: o.gloss ?? 0.15, cast: o.cast ?? 0.3, clip: o.clip, texture: o.texture, seed: o.texture ? r.int(1, 99) : undefined, edge: o.edge });
}
// A crystal: a prism with a pointed tip from its foot (x, y) along `ang` (-90 up), `len` long and `w` wide; its
// facet toward the light lit, the other deep, a bright edge, a glint at its tip; `core` a glow inside it.
export function crystal(add, r, { x, y, len, w, ang = -90, ramp, tone = 0.7, tip = 0.3, gloss = 0.5, core = null, name = 'Crystal', cast = 0.35, glinted = true, alpha } = {}) {
  const ux = cos(ang * DEG);
  const uy = sin(ang * DEG);
  const nx = -uy;
  const ny = ux;
  const P = (a, b) => [x + ux * a + nx * b, y + uy * a + ny * b];
  const hw = w / 2;
  const tl = len * tip;
  const body = add({ name, type: 'path', pts: [P(-1, -hw * 1.04), P(len - tl, -hw), P(len, 0), P(len - tl, hw), P(-1, hw * 1.04)], sharp: [0, 1, 2, 3, 4], ramp, tone, shade: 0.45, rim: 0.55, gloss, cast, alpha });
  const side = nx * -0.44 + ny * -0.9 > 0 ? 1 : -1;
  add({ name: 'Lit facet', type: 'path', pts: [P(-2, side * hw * 1.1), P(len - tl, side * hw), P(len + 0.3, 0), P(len - tl * 1.15, side * hw * 0.16), P(-2, side * hw * 0.2)], sharp: [0, 1, 2, 3, 4], ramp, tone: max(0, tone - 0.55), shade: 0.15, alpha: 0.85, outline: false, clip: body.id });
  add({ name: 'Deep facet', type: 'path', pts: [P(-2, -side * hw * 1.1), P(len - tl, -side * hw), P(len + 0.3, 0), P(len - tl * 1.15, -side * hw * 0.32), P(-2, -side * hw * 0.36)], sharp: [0, 1, 2, 3, 4], ramp, tone: tone + 0.75, shade: 0.2, alpha: 0.55, outline: false, clip: body.id });
  if (core) add({ name: 'Inner light', type: 'ellipse', e: { cx: P(len * 0.42, 0)[0], cy: P(len * 0.42, 0)[1], rx: hw * 0.7, ry: hw * 0.7 }, color: core, flat: true, alpha: 0.55, blur: 1.6, outline: false, clip: body.id });
  add({ name: 'Bright edge', type: 'line', pts: [P(len * 0.1, side * hw * 0.62), P(len * 0.62, side * hw * 0.55)], color: '#ffffff', w: max(0.6, hw * 0.16), alpha: 0.7, taper: true, clip: body.id });
  if (glinted && len > 10) glint(add, ...P(len - tl * 0.6, side * hw * 0.25), max(1.6, hw * 0.55), { a: 0.85 });
  return body;
}

// ---------- plants and rocks ----------
// A pine in tiers (the widest at the bottom), each tier's boughs drooping in soft scallops, snow lying on each tier
// (a band clipped inside it), a tuft on its top; `snow` 0 (none) .. 1 (laden).
export function pine(add, r, { x = 0, y = 0, h = 80, w = 46, tiers = 4, ramp, snowRamp, trunkRamp, snow = 1, lean = 0, tone = 1, trunkH, name = 'Pine', droops = 3, texture = 'leaves' } = {}) {
  const tH = trunkH ?? h * 0.12;
  const tw = max(2.6, w * 0.12);
  add({ name: 'Trunk', type: 'path', pts: [[x - tw * 0.8, y + 0.5], [x - tw * 0.5, y - tH - 5], [x + tw * 0.5, y - tH - 5], [x + tw * 0.8, y + 0.5]], sharp: [0, 3], ramp: trunkRamp, tone: 1.5, shade: 0.7, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
  const crownH = h - tH;
  const Ht = crownH * (1 - (0.78 * (tiers - 1)) / tiers);
  const tiersOut = [];
  for (let i = 0; i < tiers; i++) {
    const yb = y - tH - crownH * (i / tiers) * 0.78;
    const yt = yb - Ht * (i === tiers - 1 ? 1 : r.range(0.94, 1.04));
    const W = w * (1 - (i / tiers) * 0.7) * r.range(0.94, 1.06);
    const cx = x + lean * (h - (y - yb)) * 0.02;
    const tx = x + lean * (h - (y - yt)) * 0.02;
    const D = max(2, droops - (i >= tiers - 1 ? 1 : 0));
    const pts = [[tx, yt], [cx - W * 0.26, yt + Ht * 0.5], [cx - W / 2, yb - Ht * 0.06]];
    const sharp = [2];
    for (let j = 0; j < D; j++) {
      const a = cx - W / 2 + (W * (j + 0.5)) / D;
      pts.push([a, yb + Ht * 0.07 * r.range(0.8, 1.2)]);
      if (j < D - 1) {
        pts.push([cx - W / 2 + (W * (j + 1)) / D, yb - Ht * 0.07]);
        sharp.push(pts.length - 1);
      }
    }
    pts.push([cx + W / 2, yb - Ht * 0.06]);
    sharp.push(pts.length - 1);
    pts.push([cx + W * 0.26, yt + Ht * 0.5]);
    if (i === tiers - 1) sharp.push(0);
    const tier = add({ name: 'Boughs', type: 'path', pts, sharp, ramp, tone: tone + (tiers - 1 - i) * 0.12, shade: 0.7, rim: 0.4, gloss: 0.04, ...(texture ? { texture, seed: r.int(1, 99) } : {}), cast: 0.55 });
    tiersOut.push({ tier, yb, yt, W, cx, tx });
    if (snow > 0) snowBand(add, r, tier.id, { x0: cx - W / 2, x1: cx + W / 2, y: lerp(yt, yb, 0.22 + 0.42 * snow), top: yt - 6, amp: Ht * 0.16, waves: D + 0.5, ramp: snowRamp, tone: 0.1 });
  }
  // (the top tuft's outline is drawn from the random numbers either way, so a lighter snow keeps the rest the same)
  const t = tiersOut[tiers - 1];
  const tp = lumpPts(r, t.tx, t.yt + 1.6, 2.6 + w * 0.03, 2.2, 0.08, 14);
  if (snow > 0.4) add({ name: 'Snow', type: 'path', pts: tp, ramp: snowRamp, tone: 0.1, shade: 0.45, rim: 0.55, gloss: 0.15, cast: 0.2 });
  return tiersOut;
}
// A rock: a lumpy stone, its lit top, a crack or two; snow on it if asked.
export function rock(add, r, { x = 0, y = 0, w = 30, h = 20, ramp, tone = 1.2, wob = 0.1, texture = 'speckle', snow = 0, snowRamp, cracks = 1, name = 'Rock', cast = 0.3 } = {}) {
  const body = add({ name, type: 'path', pts: lumpPts(r, x, y - h / 2, w / 2, h / 2, wob, 14, y + 0.5), ramp, tone, shade: 0.65, rim: 0.45, gloss: 0.08, texture, seed: r.int(1, 99), cast });
  add({ name: 'Rock shade', type: 'ellipse', e: { cx: x + w * 0.14, cy: y - h * 0.18, rx: w * 0.42, ry: h * 0.36 }, ramp, tone: tone + 1.1, shade: 0, alpha: 0.35, blur: 1.4, outline: false, clip: body.id });
  for (let i = 0; i < cracks; i++) {
    const cx = x + r.range(-w * 0.2, w * 0.25);
    add({ name: 'Crack', type: 'line', pts: [[cx, y - h * r.range(0.55, 0.75)], [cx + r.range(-2, 2), y - h * 0.38], [cx + r.range(-1, 3), y - h * 0.16]], ramp, tone: tone + 1.7, w: 0.8, taper: true, clip: body.id });
  }
  if (snow > 0) snowBand(add, r, body.id, { x0: x - w / 2, x1: x + w / 2, y: y - h * (1 - 0.32 * snow), top: y - h - 6, amp: h * 0.1, waves: 2.5, ramp: snowRamp });
  const tp = lumpPts(r, x - w * 0.06, y - h + 0.8, w * 0.3, 2.6, 0.08, 14);
  if (snow > 0.5) add({ name: 'Snow', type: 'path', pts: tp, ramp: snowRamp, tone: 0.1, shade: 0.45, rim: 0.55, gloss: 0.15, cast: 0.15 });
  return body;
}
// A round bush: a soft clump (leafy), its underside deep, snow lying on it if asked, a few round berries.
export function bush(add, r, { x = 0, y = 0, w = 34, h = 22, ramp, tone = 1.15, snow = 0, snowRamp, berries = 0, berryRamp, texture = 'leaves', name = 'Bush' } = {}) {
  const body = add({ name, type: 'path', pts: puffPts(r, x, y - h * 0.46, w, h * 0.92, { base: y + 0.5, lift: 0.3 }), ramp, tone, shade: 0.7, rim: 0.4, gloss: 0.05, texture, seed: r.int(1, 99), cast: 0.4 });
  add({ name: 'Underside', type: 'ellipse', e: { cx: x + w * 0.06, cy: y - h * 0.08, rx: w * 0.56, ry: h * 0.3 }, ramp, tone: tone + 1.3, shade: 0, alpha: 0.4, blur: 1.6, outline: false, clip: body.id });
  if (snow > 0) snowBand(add, r, body.id, { x0: x - w / 2, x1: x + w / 2, y: y - h * (0.98 - 0.36 * snow), top: y - h - 8, amp: h * 0.1, waves: 3, ramp: snowRamp });
  const berry = [];
  for (let i = 0; i < berries; i++) {
    const bx = x + r.range(-w * 0.32, w * 0.32);
    const by = y - h * r.range(0.3, 0.55);
    for (const [dx, dy] of [[0, 0], [2.6, 0.8], [1.1, 2.3]]) berry.push(add({ name: 'Berry', type: 'ellipse', e: { cx: bx + dx, cy: by + dy, rx: 1.6, ry: 1.6 }, ramp: berryRamp, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.6, cast: 0.4 }));
  }
  return body;
}

// ---------- made things ----------
// A wooden post (grain along it), its top rounded, a cap if asked.
export function post(add, r, { x = 0, y = 0, h = 30, w = 4, ramp, tone = 1.25, cap = false, capRamp, name = 'Post', texture = 'grain' } = {}) {
  const p = add({ name, type: 'path', pts: rrect(x - w / 2, y - h, x + w / 2, y + 0.4, min(w * 0.4, 1.6)), ramp, tone, shade: 0.6, rim: 0.4, texture, seed: r.int(1, 99) });
  if (cap) add({ name: `${name} cap`, type: 'path', pts: rrect(x - w * 0.72, y - h - 2.4, x + w * 0.72, y - h + 0.6, 1.2), ramp: capRamp ?? ramp, tone: tone - 0.2, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.35 });
  return p;
}
// A plank or board across (grain along it).
export function plank(add, r, x0, y0, x1, y1, { ramp, tone = 1.15, name = 'Plank', rad = 0.9, cast = 0.3, texture = 'grain' } = {}) {
  return add({ name, type: 'path', pts: rrect(x0, y0, x1, y1, rad), ramp, tone, shade: 0.55, rim: 0.4, texture, seed: r.int(1, 99), cast });
}
// A window: its frame, its glass (by day pale and glossy, at night lit warm with a halo), its bars, a sill with
// snow on it if asked. -> { frame, glass }
export function windowAt(add, r, { x, y, w, h, frame, glassRamp, night = false, arch = false, bars = 'cross', sill = true, sillRamp, snowRamp, shutters = null, name = 'Window' } = {}) {
  const fo = arch ? archPts(x - w / 2 - 1.4, y - h / 2 - 1.4, x + w / 2 + 1.4, y + h / 2 + 1.4) : rrect(x - w / 2 - 1.4, y - h / 2 - 1.4, x + w / 2 + 1.4, y + h / 2 + 1.4, 1.2);
  const fr = add({ name: `${name} frame`, type: 'path', pts: fo, ramp: frame, tone: 1, shade: 0.5, rim: 0.45, cast: 0.35 });
  const gp = arch ? archPts(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.4) : rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.8);
  const gl = glass(add, { type: 'path', pts: gp }, { night, ramp: glassRamp, tone: 0.55, name: 'Pane' });
  if (!night) add({ name: 'Reflection', type: 'path', pts: [[x - w / 2, y - h * 0.05], [x - w * 0.05, y - h / 2], [x + w * 0.2, y - h / 2], [x - w / 2, y + h * 0.3]], color: '#ffffff', flat: true, alpha: 0.35, outline: false, clip: gl.id });
  else add({ name: 'Warm heart', type: 'ellipse', e: { cx: x, cy: y + h * 0.15, rx: w * 0.4, ry: h * 0.35 }, color: LIT_CORE, flat: true, alpha: 0.7, blur: 1.6, outline: false, clip: gl.id });
  if (bars === 'cross' || bars === 'v') add({ name: 'Bar', type: 'line', pts: [[x, y - h / 2 - (arch ? w / 2 : 0)], [x, y + h / 2]], ramp: frame, tone: 1.4, w: max(0.9, w * 0.09), clip: gl.id });
  if (bars === 'cross' || bars === 'h') add({ name: 'Bar', type: 'line', pts: [[x - w / 2, y + (arch ? h * 0.08 : 0)], [x + w / 2, y + (arch ? h * 0.08 : 0)]], ramp: frame, tone: 1.4, w: max(0.9, w * 0.09), clip: gl.id });
  if (shutters) for (const sd of [-1, 1]) add({ name: 'Shutter', type: 'path', pts: rrect(x + sd * (w / 2 + 1.6) - (sd < 0 ? w * 0.42 : 0), y - h / 2 - 1, x + sd * (w / 2 + 1.6) + (sd > 0 ? w * 0.42 : 0), y + h / 2 + 1, 0.8), ramp: shutters, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'stripes', seed: r.int(1, 99), cast: 0.3 });
  if (sill) {
    add({ name: 'Sill', type: 'path', pts: rrect(x - w / 2 - 3, y + h / 2 + 0.6, x + w / 2 + 3, y + h / 2 + 3, 0.8), ramp: sillRamp ?? frame, tone: 0.9, shade: 0.5, rim: 0.5, cast: 0.4 });
    if (snowRamp) snowCap(add, r, edge(x - w / 2 - 2.6, x + w / 2 + 2.6, y + h / 2 + 0.6, 5), { th: 2, ramp: snowRamp, drips: 1 });
  }
  return { frame: fr, glass: gl };
}
// A flag on a pole: the pole, a ball on top, the cloth waving out (banner, pennant or swallowtail). -> its cloth.
export function flag(add, r, { x = 0, y = 0, h = 40, w = 18, fh = 11, cloth, pole, ball, kind = 'banner', wave = 1.6, poleW = 1.8, stripe, dir = 1 } = {}) {
  add({ name: 'Pole', type: 'path', pts: rrect(x - poleW / 2, y - h, x + poleW / 2, y + 0.4, poleW / 2), ramp: pole, tone: 1, shade: 0.55, rim: 0.5, gloss: 0.3 });
  add({ name: 'Finial', type: 'ellipse', e: { cx: x, cy: y - h - 1.2, rx: poleW * 0.95, ry: poleW * 0.95 }, ramp: ball ?? pole, tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.6, cast: 0.3 });
  const x0 = x + (dir * poleW) / 2;
  const top = y - h + 1.5;
  const n = 6;
  const T = [];
  const B = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const wv = sin(t * PI * 1.6 + 0.4) * wave * t;
    const hh = kind === 'pennant' ? fh * (1 - t * 0.86) : fh;
    T.push([x0 + dir * w * t, top + wv]);
    B.push([x0 + dir * w * t, top + wv + hh]);
  }
  let pts;
  let sharp;
  if (kind === 'swallow') {
    const end = T[n];
    pts = [...T, [end[0] - dir * w * 0.22, end[1] + fh / 2], ...B.reverse()];
    sharp = [0, n, n + 1, n + 2, pts.length - 1];
  } else if (kind === 'pennant') {
    pts = [...T.slice(0, n), [T[n][0], T[n][1] + fh * 0.07], ...B.slice(0, n).reverse()];
    sharp = [0, n, pts.length - 1];
  } else {
    pts = [...T, ...B.reverse()];
    sharp = [0, n, n + 1, pts.length - 1];
  }
  const c = add({ name: 'Cloth', type: 'path', pts, sharp, ramp: cloth, tone: 0.9, shade: 0.55, rim: 0.45, texture: 'folds', seed: r.int(1, 99), cast: 0.3 });
  if (stripe) add({ name: 'Stripe', type: 'path', pts: [[x0, top + fh * 0.36], [x0 + dir * w * 1.1, top + fh * 0.36 + wave * 0.6], [x0 + dir * w * 1.1, top + fh * 0.62 + wave * 0.6], [x0, top + fh * 0.62]], sharp: [0, 1, 2, 3], ramp: stripe, tone: 0.7, shade: 0.4, outline: false, clip: c.id });
  return c;
}
// A cloud: round puffs on a flatter foot, its lit top, a cool underside (clipped), a soft rim.
export function cloud(add, r, { cx, cy, w, h, ramp, under, tone = 0.12, n, alpha, name = 'Cloud', base, cast = 0.3, gloss = 0.08 } = {}) {
  const pts = puffPts(r, cx, cy, w, h, { n, base: base ?? cy + h * 0.32, lift: 0.3 });
  const body = add({ name, type: 'path', pts, ramp, tone, shade: 0.35, rim: 0.65, gloss, alpha, cast });
  add({ name: `${name} underside`, type: 'ellipse', e: { cx: cx + w * 0.04, cy: cy + h * 0.32, rx: w * 0.56, ry: h * 0.3 }, ramp: under ?? ramp, tone: 1.1, shade: 0, alpha: 0.42, blur: 1.6, outline: false, clip: body.id });
  return body;
}
// A star shape (soft valleys, pointed tips) with a light heart.
export function starShape(add, cx, cy, ro, { ri = ro * 0.5, n = 5, rot = -90, ramp, tone = 0.4, name = 'Star', gloss = 0.5, cast = 0.3, heart = true, color } = {}) {
  const st = starPts(cx, cy, ro, ri, n, rot);
  const s = add({ name, type: 'path', pts: st.pts, sharp: st.sharp, ...(color ? { color } : { ramp }), tone, shade: 0.4, rim: 0.55, gloss, cast });
  if (heart) add({ name: `${name} heart`, type: 'ellipse', e: { cx: cx - ro * 0.1, cy: cy - ro * 0.12, rx: ri * 0.6, ry: ri * 0.6 }, color: '#fffbe8', flat: true, alpha: 0.5, blur: 1, outline: false, clip: s.id });
  return s;
}
// A wheel: tyre, rim, spokes, hub.
export function wheel(add, r, { x, y, R, ramp, hub, spokes = 6, tone = 1.3, name = 'Wheel' } = {}) {
  const w = add({ name, type: 'ellipse', e: { cx: x, cy: y, rx: R, ry: R }, ramp, tone, shade: 0.6, rim: 0.4, gloss: 0.15, cast: 0.35 });
  add({ name: 'Wheel hollow', type: 'ellipse', e: { cx: x, cy: y, rx: R * 0.72, ry: R * 0.72 }, ramp, tone: tone + 0.9, shade: 0.2, alpha: 0.7, outline: false, clip: w.id });
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU + 0.3;
    add({ name: 'Spoke', type: 'line', pts: [[x, y], [x + cos(a) * R * 0.75, y + sin(a) * R * 0.75]], ramp, tone: tone - 0.2, w: max(0.8, R * 0.14), clip: w.id });
  }
  add({ name: 'Hub', type: 'ellipse', e: { cx: x, cy: y, rx: R * 0.24, ry: R * 0.24 }, ramp: hub ?? ramp, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
  return w;
}
// A rope or a cord along points.
export const rope = (add, pts, { ramp, tone = 1.6, w = 1, name = 'Rope', clip, alpha } = {}) => add({ name, type: 'line', pts, ramp, tone, w, clip, alpha });
// A small round knob, nail or rivet (a lit dot of metal, never an eye: bright, not dark).
export const knob = (add, x, y, rr, { ramp, tone = 0.6, name = 'Knob', gloss = 0.7 } = {}) => add({ name, type: 'ellipse', e: { cx: x, cy: y, rx: rr, ry: rr }, ramp, tone, shade: 0.4, rim: 0.4, gloss, cast: 0.3 });
