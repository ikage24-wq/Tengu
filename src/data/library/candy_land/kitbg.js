// The Whimsy pack's backgrounds kit (docs/library.md, "A background set"): tiling ridge lines, scattered far
// things, puffy clouds, layers far to near, skies for every hour and each set's light. Layers tile across their `w`
// (ridges meet at both ends, scattered things wrap round), far ones paler, simpler and slower, near ones fuller,
// the foreground a dark frame scrolling faster than the play. Pure and seeded, like the props (./kit.js).
import { builder, rngOf, puffs, lerp, r1, TAU } from './kit.js';

const { sin, cos, max, min, round, abs, PI } = Math;

// A tiling ridge's top line: from x 0 to w, `base` above the baseline (negative is up), its waves whole cycles
// across the tile ([k, amp, phase]: k cycles, amp px) so y(0) == y(w).
export function ridgeTop(w, base, waves, n = 56) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = (w * i) / n;
    let y = base;
    for (const [k, a, ph = 0] of waves) y -= a * sin((x / w) * TAU * k + ph);
    return [x, y];
  });
}
// Random waves for a ridge from a seed: `parts` waves of falling size.
export function wavesOf(seed, amp, parts = 3, k0 = 1) {
  const r = rngOf(seed);
  return Array.from({ length: parts }, (_, i) => [k0 + i + (i > 0 ? r.int(0, 1) : 0), (amp / (1 + i * 0.9)) * (0.75 + r() * 0.5), r() * TAU]);
}
// The ground under a top line, reaching `bottom` below the baseline (nothing shows under a hill): { pts, sharp }.
export function stripUnder(top, bottom = 140) {
  const [x0] = top[0];
  const [x1] = top[top.length - 1];
  const pts = [...top, [x1, bottom], [x0, bottom]];
  return { pts, sharp: [0, top.length - 1, top.length, top.length + 1] };
}
// A band hanging under a top line, `thick` deep, with round drips where `drips` says (frosting over a hill, foam on
// a ridge, a paper fold's shadow): { pts, sharp }.
export function bandUnder(top, thick, drips = [], lift = 0.6) {
  const up = top.map(([x, y]) => [x, y - lift]);
  const down = [];
  for (let i = top.length - 1; i >= 0; i--) {
    const [x, y] = top[i];
    let d = thick;
    for (const dr of drips) {
      const u = (x - dr.x) / (dr.w / 2);
      if (abs(u) < 1) d = max(d, thick + dr.len * Math.pow(cos((u * PI) / 2), 0.8));
    }
    down.push([x, y + d]);
  }
  return { pts: [...up, ...down], sharp: [0, top.length - 1, top.length, up.length + down.length - 1] };
}
// The height of a top line at x (between its points).
export function topAt(top, x) {
  for (let i = 1; i < top.length; i++) {
    if (x <= top[i][0]) {
      const [ax, ay] = top[i - 1];
      const [bx, by] = top[i];
      return lerp(ay, by, (x - ax) / max(1e-6, bx - ax));
    }
  }
  return top[top.length - 1][1];
}
// Places along a tile `w` wide that keep `gap` apart, wrapping round its ends: n of them at most (fewer when full).
export function placesAlong(w, n, gap, seed, margin = 0) {
  const r = rngOf(seed);
  const out = [];
  for (let t = 0; t < n * 20 && out.length < n; t++) {
    const x = margin + r() * (w - margin * 2);
    if (out.some((p) => min(abs(p - x), w - abs(p - x)) < gap)) continue;
    out.push(x);
  }
  return out.sort((a, b) => a - b);
}
// Draws a thing at each place, kept off the tile's ends (`halfW` its half width): a thing cut by the tile's end
// would show a hairline where the tiles meet, so places too near an end are nudged in.
export function wrapEach(w, xs, halfW, draw) {
  xs.forEach((x, i) => draw(Math.max(halfW + 2, Math.min(w - halfW - 2, x)), i));
}
// A mountain range's top line: peaks [[cx, h, r]] (h tall, r its half width) over `base`, measured round the tile
// (so a peak near one end rises at the other too) and soft at the top, so they tile.
export function peaksTop(w, base, peaks, n = 72) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = (w * i) / n;
    let y = base;
    for (const [cx, h, r] of peaks) {
      const d = Math.min(Math.abs(x - cx), w - Math.abs(x - cx)) / r;
      if (d < 1) y = Math.min(y, base - h * Math.pow(1 - d * d, 1.6));
    }
    return [x, y];
  });
}
// Caps over each peak (snow, icing, foam): a blanket following the slopes down from the top, thickest at the peak and
// thinning to nothing where it ends `depth` below it, with a few round drips. [{ pts, sharp }].
export function capsOf(top, peaks, base, depth, seed = 1) {
  const r = rngOf(seed);
  const out = [];
  for (const [cx, h, rr] of peaks) {
    const peakY = base - h;
    const lim = peakY + depth;
    const seg = top.filter(([x, y]) => y < lim && Math.abs(x - cx) < rr);
    if (seg.length < 3) continue;
    const x0 = seg[0][0];
    const x1 = seg[seg.length - 1][0];
    const low = [];
    for (let i = seg.length - 1; i >= 0; i--) {
      const [x, y] = seg[i];
      const u = (x - x0) / Math.max(1e-6, x1 - x0);
      const k = Math.sin(u * Math.PI);
      const drip = i > 0 && i < seg.length - 1 && i % 3 === 1 ? depth * (0.15 + r() * 0.25) * k : 0;
      low.push([x, y + depth * 0.45 * Math.pow(k, 0.7) + drip]);
    }
    out.push({ pts: [...seg.map(([x, y]) => [x, y - 0.6]), ...low], sharp: [0, seg.length - 1] });
  }
  return out;
}
// A soft cloud as a shape (puffs round an ellipse, a flatter underside).
export function cloudShape(B, cx, cy, rx, ry, seed, o = {}) {
  const c = puffs(cx, cy, rx, ry, o.n ?? 7, o.puff ?? 0.3, { flat: true, seed });
  return B.path(o.name ?? 'Cloud', c, { ramp: o.ramp ?? 'cream', tone: o.tone ?? 0.25, shade: o.shade ?? 0.35, rim: o.rim ?? 0.5, outline: false, ...(o.alpha ? { alpha: o.alpha } : {}) });
}
// A layer from a builder's shapes.
export function layerOf(id, name, B, { depth, scroll, y, w = 640, haze, ink, main, accent } = {}) {
  return { id, name, depth, scroll, y, w, ...(haze != null ? { haze } : {}), ...(ink != null ? { ink } : {}), ...(main ? { main } : {}), ...(accent ? { accent } : {}), shapes: B.shapes };
}
export const freshLayer = () => builder();
// The hours' light by mood: soft by day, rosy at dawn, gold before sunset, violet at dusk, blue at night; `night`
// glow is the set's own lamps' colour.
export function lightsOf({ dawn = '#ffc8b8', golden = '#ffd890', dusk = '#ff9ab8', night = '#5a5aa8', nightTint = '#4a4a8a', day = '#fff8e8' } = {}) {
  return {
    dawn: { tint: '#c8b0d8', a: 0.2, glow: dawn, ga: 0.2 },
    day: { tint: '#ffffff', a: 0, glow: day, ga: 0.06 },
    golden: { tint: '#f0c890', a: 0.18, glow: golden, ga: 0.26 },
    dusk: { tint: '#9a80c0', a: 0.36, glow: dusk, ga: 0.18 },
    night: { tint: nightTint, a: 0.58, glow: night, ga: 0.12 },
  };
}
// A sky from five hours' colours (top .. horizon) and where its sun and moon sit.
export function skyOf({ dawn, day, golden, dusk, night }, { sun = '#fff4d0', moon = '#f4f0ff', stars = 40, moonAt = [0.74, 0.18] } = {}) {
  return {
    dawn: { stops: dawn, sun: { x: 0.2, y: 0.78, r: 24, c: '#ffd8b8' } },
    day: { stops: day, sun: { x: 0.24, y: 0.16, r: 22, c: sun } },
    golden: { stops: golden, sun: { x: 0.8, y: 0.62, r: 30, c: '#ffd890' } },
    dusk: { stops: dusk, sun: { x: 0.84, y: 0.86, r: 30, c: '#ffb090' } },
    night: { stops: night, moon: { x: moonAt[0], y: moonAt[1], r: 15, c: moon }, stars },
  };
}
export { r1, round };
