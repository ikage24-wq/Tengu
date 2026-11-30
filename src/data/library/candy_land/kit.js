// The Whimsy pack's drawing kit (docs/library.md, "Themes", pack 8: candy land, cake town, toy world, carnival, music
// land, dreamscape, mirror world, storybook, balloon fair, bubble bath). Every theme's gen.js drafts its props from
// these: soft round outlines (ovals, rounded boxes, domes, puffs, hearts, stars, drips, scallops, spirals, ribbons
// round a spine), a piece builder that writes the studio's piece format (docs/studio.md "Art"; painted by the game's
// own painter, render/roompieces/made.js: one light from the upper left, cool shade and warm light, rim and gloss,
// textures inside, cast shadows on what's under, soft own-colour ink on the silhouette only), palettes the Colours
// tool's way, and families with settings (`spec`) the Library tool breeds. Every draft is a pure function of its
// seed (the studio's seeded random, never Math.random). It lives in candy_land's folder because the pack's session
// owns only its theme folders; the other nine whimsy themes import it from here.
import { rampOf, hsl, hex, familyNotes } from '../../../../tools/studio/core/palettes.js';
import { rngOf } from '../../../../tools/studio/core/gen.js';

export { rngOf, hsl, hex };
export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;
const { cos, sin, abs, min, max, hypot, PI, round, sqrt, pow } = Math;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const r1 = (v) => round(v * 10) / 10;
const r2 = (v) => round(v * 100) / 100;

// ---------- palettes ----------
// A ramp from a colour, the Colours tool's way (core/palettes.js rampOf): lit warmer and paler, shaded cooler and
// darker, its deepest a soft ink. `light` ramps (icing, foam, paper, glass) sit higher: the same turns of hue, but a
// near-white lit step and a mid-tone deep one.
export function rampLight(h, s, l = 0.8) {
  const toward = (a, to, by) => {
    const d = ((to - a + 540) % 360) - 180;
    return a + Math.sign(d) * Math.min(abs(d), by);
  };
  const L = clamp(l, 0.7, 0.86);
  return [
    hex([toward(h, 48, 10), s * 0.8, min(0.98, L + 0.14)]),
    hex([toward(h, 48, 5), s * 0.9, min(0.93, L + 0.075)]),
    hex([h, s, L]),
    hex([toward(h, 262, 10), s * 0.85, L - 0.16]),
    hex([toward(h, 262, 20), max(0.16, s * 0.6), L - 0.38]),
  ];
}
// A theme's ramps from { role: '#hex' | [h, s, l] | { c, light, s, l } }: named <prefix>_<role>. A light ramp's
// saturation is its own `s` (a white's HSL saturation says little: icing, foam and paper stay soft, not candy pink).
export function paletteOf(prefix, spec) {
  const out = {};
  for (const [role, v] of Object.entries(spec)) {
    const c = v && typeof v === 'object' && !Array.isArray(v) ? v.c : v;
    const [h, s, l] = typeof c === 'string' ? hsl(c) : c;
    const S = clamp(s, 0.18, 0.9);
    out[`${prefix}_${role}`] = v?.light ? rampLight(h, v.s ?? 0.3, v.l ?? 0.84) : rampOf(h, S, l);
  }
  return out;
}
// What's wrong with a palette, in plain words (the Colours tool's own check: steps even, ink reads, ramps apart).
export const paletteNotes = (pal) => familyNotes(Object.entries(pal).map(([role, ramp]) => ({ role, ramp })));

// ---------- outlines ----------
export const oval = (cx, cy, rx, ry, n = 20, a0 = 0) => Array.from({ length: n }, (_, i) => {
  const t = a0 + (i / n) * TAU;
  return [cx + cos(t) * rx, cy + sin(t) * ry];
});
// An arc of an ellipse, from a0 to a1 degrees (0 right, 90 down), n steps: for lines and open edges.
export const arc = (cx, cy, rx, ry, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + ((a1 - a0) * i) / n) * DEG;
  return [cx + cos(a) * rx, cy + sin(a) * ry];
});
// A rounded box (give it soft: false, its sides stay straight).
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
// A box with only its top corners rounded (a slab on the ground, a door): soft: false.
export function topRound(x0, y0, x1, y1, rad = 3) {
  const rr = min(rad, (x1 - x0) / 2, y1 - y0);
  return [[x0, y1], ...arc(x0 + rr, y0 + rr, rr, rr, 180, 270, 4), ...arc(x1 - rr, y0 + rr, rr, rr, 270, 360, 4), [x1, y1]];
}
// An arch-topped box (a door, a window, a gravestone-free tombstone shape): round top of its full width.
export function archBox(x0, y0, x1, y1) {
  const r = (x1 - x0) / 2;
  return [[x0, y1], [x0, y0 + r], ...arc(x0 + r, y0 + r, r, r, 180, 360, 10).slice(1, -1), [x1, y0 + r], [x1, y1]];
}
// A dome on a flat foot (a gumdrop, a hill, a jelly): from x - w/2 to x + w/2 at y, h high, `bell` how much its
// shoulders stand out (0 a plain half-ellipse, 0.4 a gumdrop).
export function dome(x, y, w, h, bell = 0.25, n = 12) {
  const out = [];
  const p = clamp(1 - bell, 0.35, 1.4);
  for (let i = 0; i <= n; i++) {
    const t = PI - (i / n) * PI;
    const c = cos(t);
    const s = sin(t);
    // (fuller shoulders the more `bell`: a gumdrop's sides stand up before they round over)
    out.push([x + Math.sign(c) * pow(abs(c), p) * (w / 2), y - pow(s, 0.85) * h]);
  }
  return out;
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
// A spiral line (a lollipop's swirl, a dream swirl, a snail-free curl): from radius r0 out to r1 over `turns`.
export function spiral(cx, cy, r0, r1, turns = 2, a0 = 0, n = 0, sq = 1) {
  const N = n || max(12, round(turns * 16));
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const a = a0 * DEG + t * turns * TAU;
    const r = lerp(r0, r1, t);
    return [cx + cos(a) * r, cy + sin(a) * r * sq];
  });
}
// A star's outline (rounded by the painter's smoothing unless its points are marked sharp).
export function star(cx, cy, ro, ri, n = 5, rot = -90, sq = 1) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + (i * 180) / n) * DEG;
    const r = i % 2 ? ri : ro;
    out.push([cx + cos(a) * r, cy + sin(a) * r * sq]);
  }
  return out;
}
// A heart, `w` wide, `h` tall, its point at the bottom (cy is its middle).
export function heart(cx, cy, w, h) {
  const out = [];
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * TAU;
    const x = 16 * pow(sin(t), 3);
    const y = -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t));
    out.push([cx + (x / 32) * w, cy + (y / 30) * h + h * 0.08]);
  }
  return out;
}
// A puffy cloud's outline: `n` round puffs round an ellipse (rx, ry), each bulging `puff` of the size, the dips
// between them marked sharp: { pts, sharp }. `flat`: a flat underside (a cloud bank, foam on water).
export function puffs(cx, cy, rx, ry, n = 7, puff = 0.28, { flat = false, seed = 1, rot = 0 } = {}) {
  const r = rngOf(seed);
  const pts = [];
  const sharp = [];
  const k = 5;
  const sizes = Array.from({ length: n }, () => 0.75 + r() * 0.5);
  for (let i = 0; i < n; i++) {
    const a0 = rot * DEG + (i / n) * TAU;
    const a1 = rot * DEG + ((i + 1) / n) * TAU;
    for (let j = 0; j < k; j++) {
      const u = j / k;
      const a = lerp(a0, a1, u);
      const b = sin(u * PI) * puff * sizes[i];
      let x = cx + cos(a) * rx * (1 + b);
      let y = cy + sin(a) * ry * (1 + b);
      if (flat && y > cy + ry * 0.35) y = cy + ry * 0.35 + (y - cy - ry * 0.35) * 0.15;
      if (j === 0) sharp.push(pts.length);
      pts.push([x, y]);
    }
  }
  return { pts, sharp };
}
// A scalloped line from x0 to x1 at y: n round bumps `depth` deep, bulging up (dir -1) or down (dir 1).
export function scallops(x0, x1, y, depth, n, dir = -1, k = 6) {
  const out = [];
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < k; j++) {
      const u = j / k;
      out.push([x0 + w * (i + u), y + dir * sin(u * PI) * depth]);
    }
  }
  out.push([x1, y]);
  return out;
}
// A band hanging under the straight edge p0 -> p1 (a roof's edge, a shelf's lip), `thick` deep, its lower edge in n
// round scallops (icing piped along it, a border of beads, a fringe of foam): { pts, sharp }.
export function edgeBand(p0, p1, thick, n = 6, bulge = 0.6) {
  const [x0, y0] = p0;
  const [x1, y1] = p1;
  const L = hypot(x1 - x0, y1 - y0);
  const a = Math.atan2(y1 - y0, x1 - x0);
  const low = scallops(0, L, thick, thick * bulge, n, 1).reverse();
  const pts = [[0, 0], [L, 0], ...low].map(([x, y]) => [x0 + x * cos(a) - y * sin(a), y0 + x * sin(a) + y * cos(a)]);
  return { pts, sharp: [0, 1, 2, pts.length - 1] };
}
// Icing's lower edge from x1 back to x0 at y: drips hanging down where `drips` says ([{ x, len, w }]), the rest a
// gentle wave. Points run right to left (to close a shape drawn left to right along its top).
export function dripEdge(x0, x1, y, drips, wave = 0.6) {
  const out = [];
  const N = max(8, round((x1 - x0) / 1.6));
  for (let i = N; i >= 0; i--) {
    const x = x0 + ((x1 - x0) * i) / N;
    let d = wave * sin(i * 0.9);
    for (const dr of drips) {
      const u = (x - dr.x) / (dr.w / 2);
      if (abs(u) < 1) d = max(d, dr.len * pow(cos((u * PI) / 2), 0.7) * (1 - 0.15 * u * u));
    }
    out.push([x, y + d]);
  }
  return out;
}
// A wavy line from x0 to x1 at y (waves whole cycles across): for ribbons, ground lines, water.
export const wave = (x0, x1, y, amp, waves = 2, phase = 0, n = 0) => {
  const N = n || max(8, round(waves * 8));
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    return [lerp(x0, x1, t), y + sin(t * waves * TAU + phase) * amp];
  });
};
// A rounded tube between two points (a stick, a cane, a rod), w wide, round-ended.
export function rod(x0, y0, x1, y1, w, n = 5) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const r = w / 2;
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = a + PI / 2 + (i / n) * PI;
    out.push([x0 + cos(t) * r, y0 + sin(t) * r]);
  }
  for (let i = 0; i <= n; i++) {
    const t = a - PI / 2 + (i / n) * PI;
    out.push([x1 + cos(t) * r, y1 + sin(t) * r]);
  }
  return out;
}
// A grass-like tuft (candy grass, paper grass, foam fronds) as one shape: n chubby rounded blades on a soft mound,
// fanning a little (`spread`) up to h; `fat` how much of its share of the width each blade takes.
export function tuft(r, x, w, h, n, lean = 0, y0 = 0, round0 = true, { fat = 0.86, spread = 0.3 } = {}) {
  const pts = [[x - w / 2, y0]];
  const sharp = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const bx = x - w / 2 + u * w;
    const hh = h * (0.68 + r() * 0.32) * (1 - abs(u - 0.5) * 0.6);
    const tipx = bx + (u - 0.5) * w * spread + lean * hh * 0.3;
    const bw = (w / n) * fat * 0.5;
    pts.push([bx - bw, y0 - hh * 0.32]);
    if (round0) {
      pts.push([tipx - bw * 0.8, y0 - hh * 0.84]);
      pts.push([tipx, y0 - hh]);
      pts.push([tipx + bw * 0.8, y0 - hh * 0.84]);
    } else {
      pts.push([tipx, y0 - hh]);
      sharp.push(pts.length - 1);
    }
    pts.push([bx + bw, y0 - hh * 0.32]);
  }
  pts.push([x + w / 2, y0]);
  sharp.push(0, pts.length - 1);
  return { pts, sharp };
}
// A flower's petals as one outline: n petals round (cx, cy) out to ro, in to ri between, seen tilted (sq).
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
// A soft blob: an ellipse whose edge wobbles a little (a rock, a hill, a lump of foam), seeded.
export function blob(cx, cy, rx, ry, seed = 1, wob = 0.12, n = 14, flatBottom = false) {
  const r = rngOf(seed);
  const ph = [r() * TAU, r() * TAU, r() * TAU];
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU;
    const k = 1 + wob * (sin(t * 2 + ph[0]) * 0.5 + sin(t * 3 + ph[1]) * 0.35 + sin(t * 5 + ph[2]) * 0.15);
    let y = cy + sin(t) * ry * k;
    if (flatBottom && y > cy) y = cy + (y - cy) * 0.25;
    return [cx + cos(t) * rx * k, y];
  });
}
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const scale = (pts, kx, ky = kx, ox = 0, oy = 0) => pts.map(([x, y]) => [ox + (x - ox) * kx, oy + (y - oy) * ky]);
export const turn = (pts, deg, ox = 0, oy = 0) => {
  const c = cos(deg * DEG);
  const s = sin(deg * DEG);
  return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
};
export const flipX = (pts) => pts.map(([x, y]) => [-x, y]);
export const boundsOf = (pts) => {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = min(x0, x);
    y0 = min(y0, y);
    x1 = max(x1, x);
    y1 = max(y1, y);
  }
  return [x0, y0, x1, y1];
};

// ---------- the piece builder ----------
const P1 = (pts) => pts.map(([x, y]) => [r1(x), r1(y)]);
// Builds a piece's shapes in order (painted first to last): `path`, `ell` (ellipse), `line`; each returns its id
// (for `clip`). `done(meta)` gives the piece with its size and detail counted.
export function builder() {
  const shapes = [];
  const add = (s) => {
    const id = `s${shapes.length + 1}`;
    shapes.push({ id, ...s });
    return id;
  };
  const B = {
    shapes,
    path(name, pts, o = {}) {
      const { sharp, ...rest } = o;
      const P = Array.isArray(pts) ? pts : pts.pts;
      const sh = sharp ?? (Array.isArray(pts) ? undefined : pts.sharp);
      return add({ name, type: 'path', pts: P1(P), ...(sh?.length ? { sharp: [...new Set(sh)].sort((a, b) => a - b) } : {}), ...rest });
    },
    ell(name, cx, cy, rx, ry, o = {}) {
      const { a, ...rest } = o;
      return add({ name, type: 'ellipse', e: { cx: r1(cx), cy: r1(cy), rx: r1(max(0.3, rx)), ry: r1(max(0.3, ry)), ...(a ? { a: r1(a) } : {}) }, ...rest });
    },
    line(name, pts, o = {}) {
      return add({ name, type: 'line', pts: P1(pts), ...o });
    },
    // (the last shape's settings changed: B.last({ cast: 0.3 }))
    last(o) {
      Object.assign(shapes[shapes.length - 1], o);
    },
    done(meta) {
      const all = [];
      for (const s of shapes) {
        // (a shape clipped inside another never reaches past it)
        if (s.clip) continue;
        if (s.type === 'ellipse') {
          const { cx, cy, rx, ry } = s.e;
          const R = s.e.a ? max(rx, ry) : 0;
          all.push([cx - (R || rx), cy - (R || ry)], [cx + (R || rx), cy + (R || ry)]);
        } else {
          for (const [x, y] of s.pts) {
            all.push([x, y]);
            if (s.mirror) all.push([-x, y]);
          }
        }
      }
      const [x0, y0, x1, y1] = boundsOf(all);
      return { ...meta, size: [round(x1 - x0), round(max(0, y1) - y0)], detail: shapes.length, shapes };
    },
  };
  return B;
}

// ---------- families ----------
const isNum = (s) => Array.isArray(s) && s.length === 2 && typeof s[0] === 'number' && typeof s[1] === 'number';
// A family's settings: given ones kept, the rest drawn from the seed (numbers in their [min, max], or one of a list).
export function settle(spec, r, given) {
  const q = {};
  for (const [k, s] of Object.entries(spec ?? {})) {
    if (given && given[k] != null) q[k] = given[k];
    else if (isNum(s)) q[k] = s[1] - s[0] < 3 ? r2(r.range(s[0], s[1])) : r1(r.range(s[0], s[1]));
    else q[k] = s[Math.floor(r() * s.length)];
  }
  return q;
}
// A prop family: `make(B, q, r, o)` draws into the builder B with settings q, the seeded random r (after the
// settings were drawn) and the look o ({ season, night }); it returns the piece's fields (name, cat, main...).
// draft(seed, params, opts) as the Library tool calls it: opts { season } or { time: 'night' }.
export function propFamily({ id, name, cat, theme, spec = {}, seasons = [], night = false, tags = [], make }) {
  return {
    id,
    name,
    cat,
    kind: 'prop',
    spec,
    seasons,
    night,
    draft(seed = 1, params = null, opts = {}) {
      const r = rngOf(seed * 7 + 3);
      const q = settle(spec, r, params);
      const o = { season: opts?.season ?? 'all', night: opts?.time === 'night' || opts?.night === true };
      const B = builder();
      const meta = make(B, q, rngOf(seed * 13 + 5), o) ?? {};
      const it = B.done({
        light: -116,
        rests: 'floor',
        layer: 'mid',
        ...meta,
        theme,
        family: id,
        seed,
        params: q,
      });
      it.tags = [...new Set([...(meta.tags ?? []), ...tags])];
      if (o.season !== 'all') it.season = o.season;
      if (o.night) it.time = 'night';
      return it;
    },
  };
}
// The season a draft is drawn for: `snowy` (winter), `blossomy` (spring), `golden` (autumn).
export const isWinter = (o) => o.season === 'winter';
export const isSpring = (o) => o.season === 'spring';
export const isAutumn = (o) => o.season === 'autumn';

// ---------- common little things ----------
// A soft snow cap over a top edge (points along the top, left to right): a lumpy white blanket a few px thick,
// hanging in round drips. Returns its outline.
export function snowCap(top, thick = 2.6, seed = 1) {
  const r = rngOf(seed);
  const up = top.map(([x, y]) => [x, y - thick * 0.45]);
  const down = [];
  for (let i = top.length - 1; i >= 0; i--) {
    const [x, y] = top[i];
    const d = thick * (0.65 + r() * 0.5) + (i % 3 === 1 ? thick * 0.5 * r() : 0);
    down.push([x, y + d]);
  }
  return [...up, ...down];
}
// A sparkle star (4 points) as a path: for glints on glass, sugar, frost (sparkles, never specks).
export const glint = (cx, cy, r) => star(cx, cy, r, r * 0.3, 4, -90);
// Sprinkles: a few fat rounded rods (never a cluster of dots), placed apart round (cx, cy) within rx, ry.
export function sprinkles(B, r, cx, cy, rx, ry, n, rampsList, o = {}) {
  const placed = [];
  for (let i = 0; i < n * 6 && placed.length < n; i++) {
    const x = cx + (r() * 2 - 1) * rx;
    const y = cy + (r() * 2 - 1) * ry;
    if ((x - cx) ** 2 / (rx * rx) + (y - cy) ** 2 / (ry * ry) > 1) continue;
    if (placed.some(([px, py]) => hypot(px - x, py - y) < (o.gap ?? 3.4))) continue;
    placed.push([x, y]);
    const a = r() * PI;
    const L = (o.len ?? 1.6) * (0.8 + r() * 0.4);
    B.line('Sprinkle', [[x - cos(a) * L, y - sin(a) * L], [x + cos(a) * L, y + sin(a) * L]], { ramp: rampsList[placed.length % rampsList.length], tone: o.tone ?? 1.2, w: o.w ?? 1.25, ...(o.clip ? { clip: o.clip } : {}) });
  }
  return placed.length;
}
// Stripes inside a shape (a candy cane's, a tent's, an awning's): bands `bw` wide every `gap`, at `ang` degrees
// across the box [x0, y0, x1, y1], as ONE clipped shape: a comb whose teeth are the stripes and whose back lies
// outside the box (so only the teeth show inside the clip).
export function stripesIn(B, clip, [x0, y0, x1, y1], { bw = 3, gap = 7, ang = -35, ramp, tone = 1, name = 'Stripes', o = {} } = {}) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const R = hypot(x1 - x0, y1 - y0) / 2 + bw;
  const pts = [];
  let d = -R;
  for (; d <= R; d += gap) pts.push([d, -R], [d + bw, -R], [d + bw, R + 0.01], [d + gap, R + 0.01]);
  pts.length -= 1;
  pts.push([pts[pts.length - 1][0], R + 3], [-R, R + 3]);
  return B.path(name, turn(shift(pts, cx, cy), ang + 90, cx, cy), { soft: false, ramp, tone, shade: 0.3, outline: false, clip, ...o });
}
// A bow (ribbon tied in two loops with tails) at (x, y), w wide.
export function bow(B, x, y, w, ramp, o = {}) {
  const h = w * 0.42;
  B.path('Bow tail', [[x - 0.6, y], [x - w * 0.22, y + h * 1.5], [x - w * 0.12, y + h * 1.3], [x, y + h * 0.3]], { ramp, tone: 1.4, shade: 0.5, ...o });
  B.path('Bow tail', [[x + 0.6, y], [x + w * 0.24, y + h * 1.45], [x + w * 0.13, y + h * 1.25], [x, y + h * 0.3]], { ramp, tone: 1.5, shade: 0.5, ...o });
  B.path('Bow loop', [[x, y], [x - w * 0.5, y - h], [x - w * 0.52, y + h * 0.7]], { ramp, tone: 0.9, shade: 0.5, rim: 0.4, ...o });
  B.path('Bow loop', [[x, y], [x + w * 0.5, y - h], [x + w * 0.52, y + h * 0.7]], { ramp, tone: 1, shade: 0.5, rim: 0.4, ...o });
  B.ell('Bow knot', x, y, w * 0.13, h * 0.5, { ramp, tone: 0.8, gloss: 0.3, ...o });
}
// A lamp's glow for night looks: [{ x, y, r, c, k, flicker }].
export const glowAt = (x, y, r = 60, c = '#ffe0a0', k = 0.5, flicker = 0.12) => [{ x: r1(x), y: r1(y), r, c, k, flicker }];
