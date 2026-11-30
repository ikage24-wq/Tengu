// The dry pack's drawing kit (docs/library.md, pack 2 "Dry, hot and high"): what the nine themes' generators
// (desert, oasis, canyon, savanna, volcano, hot_springs, alpine, highlands, fossil_badlands) draw with. Shapes in
// the studio's piece format, painted by the game's own painter (render/roompieces/made.js): soft round shapes, one
// light from the upper left, soft own-colour ink on the silhouette only, sparkles never specks. Every draft is a
// pure function of its seed (the studio's rngOf: render/roompieces/nature.js `seeded`), never Math.random.
import { bench, lumpPts, unionPts, leafPts, seeded, r1, DEG } from '../../../render/roompieces/nature.js';
import { madeBox } from '../../../render/roompieces/made.js';

export { lumpPts, unionPts, leafPts, seeded, r1, DEG };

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
// A family of props: draft(seed, { season, time }) gives a whole library prop (the piece format plus the library's
// fields). `draw(k)` draws into k = { r, rv, add, data, seed, season, time, night } (rv: a second random for the
// variant-only touches, so a season or a night look never shifts the shapes the plain one has) and returns its
// extras: { name, tags, moves, glow, contact, hint, rests, layer, mount }.
export function family(theme, id, name, cat, tags, draw, base = {}) {
  return {
    id,
    name,
    cat,
    tags,
    seasons: base.seasons ?? [],
    times: base.times ?? [],
    draft(seed, o = {}) {
      const season = o.season ?? 'all';
      const time = o.time ?? null;
      const r = seeded(seed * 131 + hashStr(`${theme}/${id}`));
      const rv = seeded(seed * 977 + hashStr(`${theme}/${id}/v`));
      const { data, add } = bench({ name, cat, rests: base.rests ?? 'floor', layer: base.layer ?? 'mid', main: base.main, accent: base.accent, light: -115 });
      const ex = draw({ r, rv, add, data, seed, season, time, night: time === 'night', theme }) ?? {};
      return finish(data, { theme, id, name, cat, tags, seed, season, time, ex, base });
    },
  };
}
function finish(data, { theme, id, name, cat, tags, seed, season, time, ex, base }) {
  const variant = season !== 'all' ? season : time ?? null;
  if (ex.contact) data.contact = ex.contact;
  if (ex.glow?.length) data.glow = ex.glow;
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
  out.rests = ex.rests ?? base.rests ?? 'floor';
  out.layer = ex.layer ?? base.layer ?? 'mid';
  if (ex.mount) out.mount = ex.mount;
  out.hint = ex.hint ?? `${name.toLowerCase()}, ${theme.replace(/_/g, ' ')}`;
  out.main = data.main;
  out.accent = data.accent;
  out.light = data.light;
  if (data.contact) out.contact = data.contact;
  if (data.glow?.length) out.glow = data.glow;
  if (ex.moves) out.moves = ex.moves;
  out.shapes = data.shapes;
  return out;
}

// ---------- geometry ----------
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
// A rounded box (use with soft: false: its corners are already round).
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
// Points along an ellipse's arc, a0 to a1 in degrees (0 right, 90 down).
export const arc = (cx, cy, rx, ry, a0, a1, n = 8) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
// A symmetric outline round x = cx from its left half (top middle, down the left side, to the bottom middle):
// { pts, sharp } with each corner kept on both sides.
export function sym(half, cx = 0, sharpHalf = []) {
  const n = half.length;
  const pts = [...half.map(([x, y]) => [cx + x, y]), ...half.slice(1, -1).reverse().map(([x, y]) => [cx - x, y])];
  const sharp = [];
  for (const i of sharpHalf) {
    sharp.push(i);
    if (i > 0 && i < n - 1) sharp.push(n + (n - 2 - i));
  }
  return { pts, sharp };
}
// The outline round a thick line (a cactus arm, a bone, a trunk): widths r0 to r1 along it, round ends (a flat
// start when round0 is false: points 0 and the last are its corners).
export function tube(line, r0, r1 = r0, { round0 = true, round1 = true, widths = null } = {}) {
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
    const w = widths ? widths[i] : r0 + (r1 - r0) * (i / Math.max(1, n - 1));
    L.push([line[i][0] - dy * w, line[i][1] + dx * w]);
    R.push([line[i][0] + dy * w, line[i][1] - dx * w]);
  }
  // (a round cap: points round the end from one side to the other)
  const cap = (i, j, w, phis) => {
    const a = line[i];
    const b = line[j];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    const t = [(a[0] - b[0]) / d, (a[1] - b[1]) / d];
    const nl = [-t[1], t[0]];
    return phis.map((ph) => [a[0] + w * (Math.cos(ph * DEG) * t[0] + Math.sin(ph * DEG) * nl[0]), a[1] + w * (Math.cos(ph * DEG) * t[1] + Math.sin(ph * DEG) * nl[1])]);
  };
  const w1 = widths ? widths[n - 1] : r1;
  const w0 = widths ? widths[0] : r0;
  const out = [...L];
  if (round1) out.push(...cap(n - 1, n - 2, w1, [50, 0, -50]));
  out.push(...R.reverse());
  if (round0) out.push(...cap(0, 1, w0, [50, 0, -50]));
  return out;
}
// A smooth line through a few points (for tubes and ropes): Catmull-Rom, `k` points between each pair.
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
// A line moved sideways by d (to its left as it runs): ribs along a cactus arm, a stripe along a trunk.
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
// A small four-pointed sparkle star (a sky's stars, a glint): soft: false.
export function sparklePts(x, y, s, thin = 0.3) {
  const t = s * thin;
  return [[x, y - s], [x + t, y - t], [x + s, y], [x + t, y + t], [x, y + s], [x - t, y + t], [x - s, y], [x - t, y - t]];
}
// A star with n points (a painted star, a sign's star): soft: false.
export function starPts(x, y, R, k = 0.48, n = 5, rot = -90) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (rot + (i * 180) / n) * DEG;
    const d = i % 2 ? R * k : R;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  });
}
// An arrow from S to E: a shaft `w` wide and a head `hl` long, `hw` wide (soft: false).
export function arrowPts([sx, sy], [ex, ey], w = 4, hl = 7, hw = 11) {
  const L = Math.hypot(ex - sx, ey - sy) || 1;
  const ux = (ex - sx) / L;
  const uy = (ey - sy) / L;
  const nx = -uy;
  const ny = ux;
  const bx = ex - ux * hl;
  const by = ey - uy * hl;
  return [[sx + (nx * w) / 2, sy + (ny * w) / 2], [bx + (nx * w) / 2, by + (ny * w) / 2], [bx + (nx * hw) / 2, by + (ny * hw) / 2], [ex, ey], [bx - (nx * hw) / 2, by - (ny * hw) / 2], [bx - (nx * w) / 2, by - (ny * w) / 2], [sx - (nx * w) / 2, sy - (ny * w) / 2]];
}
// A crescent moon (outer arc and the inner bite).
export function crescentPts(x, y, R) {
  return [...arcPts(x, y, R, R, 50, 310, 14), ...arcPts(x + R * 0.48, y - R * 0.16, R * 0.78, R * 0.78, 292, 68, 12)];
}
function arcPts(cx, cy, rx, ry, a0, a1, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}
// A wheel: its rim, spokes and hub (a cart, a wagon, a well's crank).
export function wheel(add, { x, y, R, ramp = 'oak', hub = 'iron', spokes = 8, w = 2.2, tone = 1.6, turnDeg = 0 }) {
  const ids = [];
  ids.push(add({ name: 'Wheel rim', type: 'line', pts: arcPts(x, y, R, R, 0, 360, 28), ramp, tone, w }).id);
  for (let i = 0; i < spokes / 2; i++) {
    const a = (turnDeg + (i * 360) / spokes) * DEG;
    ids.push(add({ name: 'Spoke', type: 'line', pts: [[x + Math.cos(a) * R, y + Math.sin(a) * R], [x - Math.cos(a) * R, y - Math.sin(a) * R]], ramp, tone: tone + 0.3, w: w * 0.55 }).id);
  }
  ids.push(add({ name: 'Hub', type: 'ellipse', e: { cx: x, cy: y, rx: R * 0.22 + 0.8, ry: R * 0.22 + 0.8 }, ramp: hub, tone: 1.1, shade: 0.4, gloss: 0.35, rim: 0.4 }).id);
  return ids;
}
// A rope or a string hanging between two points, sagging by `sag`.
export function sagLine(a, b, sag, n = 6) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * sag];
  });
}
// Moved and turned: points turned `deg` about (ox, oy).
export function turn(pts, deg, ox = 0, oy = 0) {
  const c = Math.cos(deg * DEG);
  const s = Math.sin(deg * DEG);
  return pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
}
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
// The highest crossing of a closed outline at x (null when x misses it).
export function topAt(pts, x) {
  let best = null;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    if ((ax <= x && bx >= x) || (bx <= x && ax >= x)) {
      const y = ax === bx ? Math.min(ay, by) : ay + ((by - ay) * (x - ax)) / (bx - ax);
      best = best == null ? y : Math.min(best, y);
    }
  }
  return best;
}
// A line across [0, w] that tiles (the same height at both ends): a few waves, each a whole number of times
// across, for the background layers that repeat sideways.
export function ridge(r, w, { base = 0, amp = 20, waves = [1, 2, 3], n = 60, jag = 0 } = {}) {
  const terms = waves.map((k, i) => ({ k, a: (amp * r.range(0.55, 1)) / (i ? 1 + i * r.range(0.6, 1.1) : 1), ph: r() * Math.PI * 2 }));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = (w * i) / n;
    let y = 0;
    for (const t of terms) y += t.a * Math.sin((2 * Math.PI * t.k * x) / w + t.ph);
    if (jag) y += Math.abs(Math.sin((2 * Math.PI * 7 * x) / w + terms[0].ph)) * jag;
    pts.push([x, base - y]);
  }
  return pts;
}

// ---------- painted parts ----------
// A flame: three soft teardrops (warm outside, gold, a cream heart), no ink; `h` tall from its foot (x, y).
export function flame(add, x, y, h, w = h * 0.55, { cols = ['#ff9448', '#ffc85a', '#fff4c8'], lean = 0 } = {}) {
  const drop = (k, col, dy) => {
    const H = h * k;
    const W = w * k * 0.5;
    const half = [[lean * H * 0.3, y - H + dy], [-W * 0.35 + lean * H * 0.15, y - H * 0.62 + dy], [-W, y - H * 0.26 + dy], [-W * 0.8, y - H * 0.04 + dy], [0, y + dy]];
    const { pts } = sym(half, x);
    return add({ name: k === 1 ? 'Flame' : k > 0.6 ? 'Flame (gold)' : 'Flame (heart)', type: 'path', pts, color: col, flat: true, outline: false, blur: k === 1 ? 0.6 : 0.35 });
  };
  drop(1, cols[0], 0);
  drop(0.7, cols[1], -h * 0.02);
  drop(0.42, cols[2], -h * 0.04);
}
export const glowAt = (x, y, r = 50, c = '#ffc878', k = 0.3, flicker = 0) => ({ x: Math.round(x), y: Math.round(y), r, c, k, ...(flicker ? { flicker } : {}) });
// A lit window or panel at night: a warm light colour, flat, its own soft glow drawn by the room's light.
export const LIT = '#ffe6a8';

// An outline made a little irregular: each point nudged (worn stone, a rock's ledges).
export function wobble(r, pts, amt = 1.2) {
  return pts.map(([x, y]) => [x + r.range(-amt, amt), y + r.range(-amt, amt)]);
}
// A rock's strata: wavy bands across it in turn, clipped inside it.
export function strata(add, r, clip, { x0, x1, y0, y1, n = 3, ramp, ramp2 = null, tone = 1.6, wave = 1.4, alpha = 0.8 }) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const yc = y0 + ((i + 0.5) / n) * (y1 - y0) + r.range(-1.2, 1.2);
    const th = ((y1 - y0) / n) * r.range(0.3, 0.46);
    const ph = r() * 6;
    const top = [];
    const bot = [];
    for (let k = 0; k <= 12; k++) {
      const x = x0 - 2 + ((x1 - x0 + 4) * k) / 12;
      top.push([x, yc - th / 2 + Math.sin(k * 0.8 + ph) * wave]);
      bot.push([x, yc + th / 2 + Math.sin(k * 0.8 + ph + 0.9) * wave]);
    }
    ids.push(add({ name: 'Rock band', type: 'path', pts: [...top, ...bot.reverse()], ramp: i % 2 && ramp2 ? ramp2 : ramp, tone: tone + (i % 2) * 0.3, shade: 0.25, outline: false, clip, alpha }).id);
  }
  return ids;
}
// A cel band of shade on the side away from the light, clipped inside a shape.
export function shadeSide(add, clip, { cx, cy, rx, ry, ramp, tone = 2.6, alpha = 0.42, a = 0 }) {
  return add({ name: 'Shade side', type: 'ellipse', e: { cx, cy, rx, ry, a }, ramp, tone, flat: true, outline: false, clip, alpha, blur: 1.4 });
}
// A boulder or a stone: a soft lump, its strata or speckle, a lit top, its shade side, a crack or two.
export function rock(add, r, { x = 0, y = 0, w = 30, h = 20, ramp = 'stone', ramp2 = null, tone = 1.3, texture = 'speckle', wob = 0.1, n = 14, top = true, cracks = 1, name = 'Rock', shade = 0.65, bands = 0, cel = true, cast = 0 } = {}) {
  const pts = lumpPts(r, x, y - h / 2, w / 2, h / 2, wob, n, y);
  const s = add({ name, type: 'path', pts, ramp, tone, shade, rim: 0.45, gloss: 0.08, texture: texture ?? undefined, seed: r.int(1, 99), edge: 0.12, ...(cast ? { cast } : {}) });
  if (bands) strata(add, r, s.id, { x0: x - w / 2, x1: x + w / 2, y0: y - h * 0.82, y1: y - h * 0.08, n: bands, ramp, ramp2, tone: tone + 0.35, wave: Math.min(1.6, h * 0.05) });
  if (cel) shadeSide(add, s.id, { cx: x + w * 0.42, cy: y - h * 0.25, rx: w * 0.36, ry: h * 0.75, ramp, tone: tone + 1.4, alpha: 0.4 });
  if (top) add({ name: `${name} (lit top)`, type: 'path', pts: lumpPts(r, x - w * 0.12, y - h * 0.86, w * 0.3, h * 0.16, 0.12, 10), ramp, tone: tone - 0.75, shade: 0.2, outline: false, clip: s.id, blur: 1, alpha: 0.7 });
  for (let i = 0; i < cracks; i++) {
    const cx = x + r.range(-w * 0.25, w * 0.25);
    const cy = y - h * r.range(0.3, 0.7);
    const L = Math.min(w, h) * r.range(0.25, 0.4);
    add({ name: 'Crack', type: 'line', pts: [[cx, cy], [cx + r.range(-2, 2), cy + L * 0.5], [cx + r.range(-3, 3), cy + L]], ramp, tone: tone + 2, w: 0.9, taper: true, clip: s.id });
  }
  return s;
}
// A clay pot, jug, amphora or urn: its body (left half mirrored), lip and mouth, a painted band and pattern,
// handles, a lid or a cloth tied over.
export function pot(add, r, { x = 0, y = 0, h = 26, w = 0.7, kind = 'jug', ramp = 'peach', band = null, pattern = null, handles = 'none', lid = null, cloth = null, tone = 1.2, texture = null, name = 'Pot' } = {}) {
  const W = h * w;
  const top = y - h;
  let half;
  let sharpH;
  let neck;
  if (kind === 'amphora') {
    neck = W * 0.16;
    half = [[0, top], [-neck - 1, top], [-neck, top + h * 0.1], [-neck * 1.1, top + h * 0.2], [-W / 2, top + h * 0.42], [-W * 0.46, top + h * 0.66], [-W * 0.2, y - h * 0.08], [-W * 0.12, y], [0, y]];
    sharpH = [1, 7];
  } else if (kind === 'urn') {
    neck = W * 0.34;
    half = [[0, top], [-neck - 1.5, top], [-neck, top + 2.5], [-W * 0.42, top + h * 0.3], [-W / 2, top + h * 0.55], [-W * 0.4, y - h * 0.18], [-W * 0.26, y - 2], [-W * 0.3, y], [0, y]];
    sharpH = [1, 7];
  } else if (kind === 'round') {
    neck = W * 0.3;
    half = [[0, top], [-neck - 1, top], [-neck, top + 2], [-W * 0.46, top + h * 0.3], [-W / 2, top + h * 0.58], [-W * 0.4, y - h * 0.1], [-W * 0.22, y], [0, y]];
    sharpH = [1, 6];
  } else if (kind === 'tall') {
    neck = W * 0.3;
    half = [[0, top], [-neck - 1.4, top], [-neck, top + 2.4], [-W * 0.4, top + h * 0.22], [-W / 2, top + h * 0.5], [-W * 0.42, y - h * 0.12], [-W * 0.3, y], [0, y]];
    sharpH = [1, 6];
  } else {
    // jug: a narrow neck on a round belly
    neck = W * 0.2;
    half = [[0, top], [-neck - 1.2, top], [-neck, top + 2], [-neck * 1.15, top + h * 0.26], [-W / 2, top + h * 0.56], [-W * 0.4, y - h * 0.1], [-W * 0.24, y], [0, y]];
    sharpH = [1, 6];
  }
  const { pts, sharp } = sym(half, x, sharpH);
  const body = add({ name, type: 'path', pts, sharp, ramp, tone, shade: 0.65, rim: 0.45, gloss: 0.28, texture: texture ?? undefined, seed: r.int(1, 99) });
  if (band) {
    const by = top + h * band.at;
    add({ name: 'Painted band', type: 'path', pts: [[x - W, by - band.h / 2], [x, by - band.h / 2 + 1.2], [x + W, by - band.h / 2], [x + W, by + band.h / 2], [x, by + band.h / 2 + 1.2], [x - W, by + band.h / 2]], ramp: band.ramp, tone: band.tone ?? 1.2, shade: 0.5, outline: false, clip: body.id });
    if (pattern === 'zigzag') {
      const zz = [];
      for (let i = 0; i <= 10; i++) zz.push([x - W / 2 + (i / 10) * W, by + (i % 2 ? -1 : 1) * band.h * 0.22 + 0.6]);
      add({ name: 'Zigzag', type: 'line', soft: false, pts: zz, ramp: band.pat ?? 'cream', tone: 0.4, w: 0.9, clip: body.id });
    } else if (pattern === 'waves') {
      const wv = [];
      for (let i = 0; i <= 16; i++) wv.push([x - W / 2 + (i / 16) * W, by + Math.sin(i * 1.2) * band.h * 0.2 + 0.6]);
      add({ name: 'Waves', type: 'line', pts: wv, ramp: band.pat ?? 'cream', tone: 0.4, w: 0.9, clip: body.id });
    } else if (pattern === 'dots') {
      // (a few soft painted rounds, well apart: a pattern, never a cluster)
      for (let i = -1; i <= 1; i++) add({ name: 'Painted round', type: 'ellipse', e: { cx: x + i * W * 0.26, cy: by + 0.6, rx: band.h * 0.26, ry: band.h * 0.24 }, ramp: band.pat ?? 'cream', tone: 0.5, shade: 0.2, outline: false, clip: body.id });
    }
  }
  const lip = add({ name: 'Lip', type: 'ellipse', e: { cx: x, cy: top, rx: neck + 1.6, ry: Math.max(1.4, neck * 0.32) }, ramp, tone: tone - 0.4, shade: 0.4, rim: 0.45, cast: 0.45 });
  if (!lid && !cloth) add({ name: 'Mouth', type: 'ellipse', e: { cx: x, cy: top - 0.1, rx: neck - 0.2, ry: Math.max(0.8, neck * 0.22) }, ramp, tone: 3.6, shade: 0, outline: false, clip: lip.id });
  if (lid) {
    const { pts: lp } = sym([[0, top - 4.2], [-neck * 0.7, top - 3.6], [-neck - 1.6, top - 0.6], [0, top - 0.2]], x);
    add({ name: 'Lid', type: 'path', pts: lp, ramp: lid, tone: 1, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.4 });
    add({ name: 'Knob', type: 'ellipse', e: { cx: x, cy: top - 5, rx: 1.8, ry: 1.5 }, ramp: lid, tone: 0.8, gloss: 0.4, cast: 0.3 });
  }
  if (cloth) {
    const { pts: cp } = sym([[0, top - 3.4], [-neck - 1.2, top - 2.4], [-neck - 3.4, top + 3.2], [-neck - 1.6, top + 4.6], [-neck - 0.4, top + 1.6], [0, top + 1.8]], x);
    add({ name: 'Cloth', type: 'path', pts: cp, ramp: cloth, tone: 1, shade: 0.5, rim: 0.3, texture: 'folds', seed: r.int(1, 99), cast: 0.35 });
    add({ name: 'String', type: 'line', pts: [[x - neck - 0.8, top + 1.2], [x, top + 1.8], [x + neck + 0.8, top + 1.2]], ramp: 'bark', tone: 2.2, w: 1 });
  }
  if (handles === 'ears') {
    for (const sx of [-1, 1]) add({ name: 'Ear', type: 'path', pts: tube([[x + sx * W * 0.36, top + h * 0.3], [x + sx * (W / 2 + 2.6), top + h * 0.36], [x + sx * W * 0.46, top + h * 0.5]], 1.2, 1.2), ramp, tone: tone + 0.2, shade: 0.5, rim: 0.3 });
  } else if (handles === 'loops') {
    for (const sx of [-1, 1]) add({ name: 'Handle', type: 'line', pts: [[x + sx * neck * 1.1, top + h * 0.08], [x + sx * (neck + W * 0.28), top + h * 0.05], [x + sx * W * 0.42, top + h * 0.34]], ramp, tone: tone + 0.9, w: 1.7 });
  } else if (handles === 'one') {
    add({ name: 'Handle', type: 'line', pts: [[x + neck * 1.1, top + h * 0.12], [x + neck + W * 0.36, top + h * 0.16], [x + W * 0.44, top + h * 0.44]], ramp, tone: tone + 0.9, w: 1.8 });
  }
  return { body, W, top };
}
// A barrel: belly, staves, hoops, a lid; a tap now and then.
export function barrel(add, r, { x = 0, y = 0, h = 30, w = 0.72, ramp = 'oak', hoop = 'iron', tap = false, staves = 5, tone = 1.15, name = 'Barrel' } = {}) {
  const W = h * w;
  const top = y - h;
  const { pts, sharp } = sym([[0, top], [-W * 0.44, top], [-W / 2, top + h * 0.5], [-W * 0.44, y], [0, y]], x, [1, 3]);
  const body = add({ name, type: 'path', pts, sharp, ramp, tone, shade: 0.6, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
  for (let i = 1; i < staves; i++) {
    const u = -1 + (2 * i) / staves;
    add({ name: 'Stave', type: 'line', pts: [[x + u * W * 0.44, top], [x + u * W * 0.5, top + h * 0.5], [x + u * W * 0.44, y]], ramp, tone: tone + 2, w: 0.7, clip: body.id });
  }
  for (const at of [0.16, 0.84]) {
    const hy = top + h * at;
    const hw = W * (0.47 + 0.03 * Math.sin(Math.PI * at));
    add({ name: 'Hoop', type: 'path', pts: [[x - hw - 1, hy - 1.6], [x, hy - 0.8], [x + hw + 1, hy - 1.6], [x + hw + 1, hy + 1.6], [x, hy + 2.4], [x - hw - 1, hy + 1.6]], ramp: hoop, tone: 1.3, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.4, clip: body.id, outline: false });
  }
  const lid = add({ name: 'Lid', type: 'ellipse', e: { cx: x, cy: top, rx: W * 0.44, ry: Math.max(1.6, W * 0.12) }, ramp, tone: tone - 0.3, shade: 0.4, rim: 0.4, texture: 'grain', seed: r.int(1, 99), cast: 0.3 });
  if (tap) {
    add({ name: 'Tap', type: 'path', soft: false, pts: rect(x + W * 0.12, y - h * 0.32, x + W * 0.3, y - h * 0.26), ramp: 'brass', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.4 });
    add({ name: 'Spout', type: 'path', soft: false, pts: rect(x + W * 0.25, y - h * 0.27, x + W * 0.3, y - h * 0.2), ramp: 'brass', tone: 1.3, shade: 0.3, cast: 0.3 });
  }
  return { body, lid, W, top };
}
// A crate: planks, corner battens, a rope or a strap, a painted mark.
export function crate(add, r, { x = 0, y = 0, w = 30, h = 24, ramp = 'oak', accent = 'iron', planks = 3, battens = true, rope = false, mark = null, tone = 1.15, name = 'Crate' } = {}) {
  const box = add({ name, type: 'path', soft: false, pts: rect(x - w / 2, y - h, x + w / 2, y), ramp, tone, shade: 0.55, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
  for (let i = 1; i < planks; i++) add({ name: 'Seam', type: 'line', pts: [[x - w / 2, y - (h * i) / planks], [x + w / 2, y - (h * i) / planks]], ramp, tone: tone + 2.2, w: 0.8, clip: box.id });
  if (battens) {
    for (const sx of [-1, 1]) add({ name: 'Batten', type: 'path', soft: false, pts: rect(x + sx * (w / 2) - (sx > 0 ? 4 : 0), y - h, x + sx * (w / 2) + (sx > 0 ? 0 : 4), y), ramp, tone: tone - 0.25, shade: 0.4, rim: 0.3, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
    add({ name: 'Brace', type: 'path', soft: false, pts: [[x - w / 2 + 4, y - 3], [x - w / 2 + 4, y - 0.6], [x + w / 2 - 4, y - h + 3], [x + w / 2 - 4, y - h + 0.6]], ramp, tone: tone - 0.15, shade: 0.4, rim: 0.3, cast: 0.35, clip: box.id });
  }
  if (rope) {
    const ry = y - h * 0.55;
    add({ name: 'Rope', type: 'path', soft: false, pts: rect(x - w / 2 - 0.6, ry - 1.3, x + w / 2 + 0.6, ry + 1.3), ramp: 'paper', tone: 2, shade: 0.4, rim: 0.4, texture: 'weave', cast: 0.4 });
    add({ name: 'Knot', type: 'ellipse', e: { cx: x + w * 0.18, cy: ry, rx: 2.4, ry: 2 }, ramp: 'paper', tone: 1.6, shade: 0.4, rim: 0.4, cast: 0.4 });
  }
  if (mark) add({ name: 'Painted mark', ...mark(x, y - h * 0.5), outline: false, clip: box.id, alpha: 0.85 });
  return { box };
}
// A cloth sack, slumped, tied at the neck; open and spilling now and then.
export function sack(add, r, { x = 0, y = 0, h = 20, w = 18, ramp = 'paper', tie = 'bark', open = false, fill = 'butter', tone = 1.4, name = 'Sack' } = {}) {
  const lean = r.range(-2, 2);
  const neckY = y - h * 0.78;
  const pts = [[x - w * 0.5, y], [x - w * 0.56, y - h * 0.3], [x - w * 0.44, y - h * 0.62], [x - w * 0.18 + lean, neckY], [x - w * 0.22 + lean, y - h], [x + lean, y - h * 1.04], [x + w * 0.22 + lean, y - h], [x + w * 0.18 + lean, neckY], [x + w * 0.46, y - h * 0.6], [x + w * 0.56, y - h * 0.28], [x + w * 0.48, y]];
  const body = add({ name, type: 'path', pts, sharp: [0, 10], ramp, tone, shade: 0.6, rim: 0.4, texture: 'weave', seed: r.int(1, 99) });
  add({ name: 'Fold', type: 'line', pts: [[x - w * 0.1 + lean, neckY + 2], [x - w * 0.18, y - h * 0.4], [x - w * 0.12, y - h * 0.12]], ramp, tone: tone + 1.6, w: 1, taper: true, clip: body.id });
  add({ name: 'Fold', type: 'line', pts: [[x + w * 0.14 + lean, neckY + 3], [x + w * 0.22, y - h * 0.36], [x + w * 0.3, y - h * 0.1]], ramp, tone: tone + 1.3, w: 0.9, taper: true, clip: body.id });
  shadeSide(add, body.id, { cx: x + w * 0.45, cy: y - h * 0.35, rx: w * 0.32, ry: h * 0.6, ramp, tone: tone + 1.3, alpha: 0.35 });
  if (r() < 0.6) {
    const px = x + r.range(-w * 0.2, w * 0.05);
    const py = y - h * r.range(0.25, 0.45);
    const pt = add({ name: 'Patch', type: 'path', soft: false, pts: turn(rect(px - 3.2, py - 3, px + 3.2, py + 3), r.range(-12, 12), px, py), ramp: r() < 0.5 ? 'rose' : 'sky', tone: 1.5, shade: 0.3, outline: false, clip: body.id, texture: 'weave' });
    add({ name: 'Stitches', type: 'line', soft: false, pts: turn([[px - 3.6, py - 3.4], [px - 2.4, py - 2.6], [px - 1.2, py - 3.4], [px, py - 2.6], [px + 1.2, py - 3.4], [px + 2.4, py - 2.6], [px + 3.6, py - 3.4]], 0, px, py), ramp: 'cream', tone: 0.4, w: 0.6, clip: body.id });
    void pt;
  }
  add({ name: 'Tie', type: 'path', pts: [[x - w * 0.24 + lean, neckY - 1.4], [x + w * 0.24 + lean, neckY - 1.4], [x + w * 0.22 + lean, neckY + 1.2], [x - w * 0.22 + lean, neckY + 1.2]], ramp: tie, tone: 1.4, shade: 0.4, rim: 0.4, cast: 0.4 });
  if (open) {
    add({ name: 'Grain', type: 'ellipse', e: { cx: x + lean, cy: y - h * 0.98, rx: w * 0.2, ry: 2 }, ramp: fill, tone: 1, shade: 0.4, rim: 0.4, outline: false });
  }
  return { body };
}
// A wooden post: a board with grain and a round-cut top.
export function post(add, r, { x = 0, y = 0, h = 40, w = 5, ramp = 'oak', tone = 1.3, cap = true, name = 'Post' } = {}) {
  const pts = cap ? [[x - w / 2, y], [x - w / 2, y - h + w * 0.4], [x - w * 0.3, y - h], [x + w * 0.3, y - h], [x + w / 2, y - h + w * 0.4], [x + w / 2, y]] : rect(x - w / 2, y - h, x + w / 2, y);
  return add({ name, type: 'path', soft: false, pts, ramp, tone, shade: 0.55, rim: 0.35, texture: 'grain', seed: r.int(1, 99) });
}
// A lantern hung from (x, y): a ring and a short chain, a cap, glass panes, a base; lit at night.
// Returns its glow and its moving parts' ids.
export function hangLantern(add, r, { x = 0, y = 0, h = 14, w = 9, metal = 'brass', glass = 'butter', night = false, chain = 4, dome = true, name = 'Lantern' } = {}) {
  const ids = [];
  const keep = (s) => (ids.push(s.id), s);
  keep(add({ name: 'Chain', type: 'line', pts: [[x, y], [x, y + chain]], ramp: metal, tone: 2.2, w: 1 }));
  const top = y + chain;
  const capH = h * 0.28;
  const { pts: cap } = sym(dome ? [[0, top], [-w * 0.2, top + capH * 0.3], [-w * 0.5, top + capH], [0, top + capH]] : [[0, top], [-w * 0.55, top + capH], [0, top + capH]], x, dome ? [2] : []);
  keep(add({ name: `${name} cap`, type: 'path', pts: cap, soft: dome, ramp: metal, tone: 1.1, shade: 0.5, rim: 0.5, gloss: 0.3 }));
  const g0 = top + capH;
  const g1 = top + h * 0.82;
  const { pts: gp, sharp } = sym([[0, g0], [-w * 0.36, g0], [-w * 0.46, (g0 + g1) / 2], [-w * 0.34, g1], [0, g1]], x, [1, 3]);
  const gl = keep(add({ name: `${name} glass`, type: 'path', pts: gp, sharp, ramp: glass, tone: night ? 0.1 : 0.9, shade: night ? 0.1 : 0.4, gloss: 0.5, rim: 0.3, ...(night ? { color: LIT, flat: true } : {}) }));
  keep(add({ name: 'Frame', type: 'line', pts: [[x, g0], [x, g1]], ramp: metal, tone: 2, w: 0.9, clip: gl.id }));
  if (night) keep(add({ name: 'Flame', type: 'ellipse', e: { cx: x, cy: (g0 + g1) / 2 + 0.5, rx: w * 0.14, ry: h * 0.14 }, color: '#fff8e0', flat: true, outline: false, blur: 0.5 }));
  const { pts: bp } = sym([[0, g1 - 0.4], [-w * 0.44, g1 - 0.4], [-w * 0.3, g1 + h * 0.18], [0, g1 + h * 0.2]], x, [1]);
  keep(add({ name: `${name} base`, type: 'path', pts: bp, ramp: metal, tone: 1.3, shade: 0.5, rim: 0.4, gloss: 0.2, cast: 0.3 }));
  return { ids, glow: glowAt(x, (g0 + g1) / 2, night ? 60 : 34, '#ffc878', night ? 0.4 : 0.2, 0.12), bottom: g1 + h * 0.2 };
}
// A striped awning: its cloth (stripes clipped in), a scalloped front edge, a shade line under it.
export function awning(add, r, { x0, x1, y0, y1, ramp = 'rose', ramp2 = 'cream', stripes = 6, scallops = 5, depth = 3.2, name = 'Awning' } = {}) {
  const W = x1 - x0;
  const edge = [];
  for (let i = 0; i <= scallops; i++) {
    const xa = x0 + (i / scallops) * W;
    edge.push([xa, y1]);
    if (i < scallops) edge.push([xa + W / scallops / 2, y1 + depth]);
  }
  const pts = [[x0 + 2, y0], [x1 - 2, y0], [x1 + 1, y1], ...edge.reverse().slice(1, -1), [x0 - 1, y1]];
  const cloth = add({ name, type: 'path', pts, ramp, tone: 1.1, shade: 0.55, rim: 0.4, texture: 'folds', seed: r.int(1, 99) });
  for (let i = 0; i < stripes; i += 2) {
    const a = x0 + (i / stripes) * W;
    const b = x0 + ((i + 1) / stripes) * W;
    add({ name: 'Stripe', type: 'path', soft: false, pts: [[a + (y1 - y0) * 0.05, y0 - 1], [b + (y1 - y0) * 0.05, y0 - 1], [b, y1 + depth + 1], [a, y1 + depth + 1]], ramp: ramp2, tone: 0.9, shade: 0.45, outline: false, clip: cloth.id });
  }
  return { cloth };
}
// A snow cap following an outline's top: thick in the middle, thin at the ends, a soft drip or two.
export function snowCap(add, r, pts, { thick = 3, inset = 0.04, ramp = 'cream', drips = 2, name = 'Snow', lift = 1.2 } = {}) {
  const xs = pts.map((p) => p[0]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const W = x1 - x0;
  const a = x0 + W * inset;
  const b = x1 - W * inset;
  const n = Math.max(6, Math.min(24, Math.round(W / 4)));
  const top = [];
  const bot = [];
  const dripAt = Array.from({ length: drips }, () => r.range(0.2, 0.8));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = a + (b - a) * u;
    const y = topAt(pts, x);
    if (y == null) continue;
    top.push([x, y - lift]);
    const edge = Math.pow(Math.sin(Math.PI * u), 0.6);
    let t = thick * (0.3 + 0.7 * edge) * (0.85 + 0.3 * r());
    for (const d of dripAt) t += Math.max(0, 1 - Math.abs(u - d) * 14) * thick * 0.9;
    bot.push([x, y + t]);
  }
  if (top.length < 3) return null;
  return add({ name, type: 'path', pts: [...top, ...bot.reverse()], ramp, tone: 0.25, shade: 0.35, rim: 0.6, cast: 0.3 });
}
// A grass tuft: a fan of soft blades from one root.
export function tuft(add, r, { x = 0, y = 0, h = 14, n = 6, ramp = 'leaf', spread = 50, tone = 1.2, w = 1.6, name = 'Grass' } = {}) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const a = -90 + (u - 0.5) * spread * 2 + r.range(-6, 6);
    const L = h * (0.6 + 0.4 * Math.sin(Math.PI * u)) * r.range(0.85, 1.1);
    const s = add({ name, type: 'path', pts: leafPts(x + (u - 0.5) * 3, y, L, w, a, (u - 0.5) * 2), ramp, tone: tone + r.range(-0.3, 0.4), shade: 0.5, rim: 0.3 });
    ids.push(s.id);
  }
  return ids;
}
// A rope coil, a rug, a cushion: small soft goods.
export function cushion(add, r, { x = 0, y = 0, w = 14, h = 7, ramp = 'rose', tone = 1, name = 'Cushion' } = {}) {
  const c = add({ name, type: 'path', pts: [[x - w / 2, y], [x - w / 2 - 1, y - h * 0.6], [x - w * 0.3, y - h], [x + w * 0.3, y - h], [x + w / 2 + 1, y - h * 0.6], [x + w / 2, y]], ramp, tone, shade: 0.55, rim: 0.45, gloss: 0.15, texture: 'folds', seed: r.int(1, 99) });
  add({ name: 'Tassel', type: 'ellipse', e: { cx: x - w / 2 - 0.6, cy: y - h * 0.62, rx: 1.3, ry: 1.6 }, ramp: 'butter', tone: 1, shade: 0.4, outline: false, cast: 0.3 });
  return c;
}

// ---------- trees the pack shares ----------
// A palm: a gently curved ringed trunk, a crown of arched fronds (each with its rib and leaflet lines), date
// bunches under the crown. Returns the fronds' ids (they sway) and the crown's place.
export function palm(add, r, { x = 0, y = 0, h = 90, lean = 10, R = 4.6, trunk = 'bark', frond = 'leaf', frond2 = null, n = 9, len = 30, dates = 'coral', fan = false, name = 'Palm' } = {}) {
  const line = smoothLine([[x, y], [x + lean * 0.12, y - h * 0.35], [x + lean * 0.5, y - h * 0.7], [x + lean, y - h]], 4);
  const T = tube(line, R * 1.18, R * 0.78, { round0: false });
  const tr = add({ name: `${name} trunk`, type: 'path', pts: T, sharp: [0, T.length - 1], ramp: trunk, tone: 1.35, shade: 0.6, rim: 0.4, texture: 'scales', seed: r.int(1, 99) });
  for (let k = 2; k < line.length - 2; k += 3) {
    const [px, py] = line[k];
    const [qx, qy] = line[k + 1];
    const d = Math.hypot(qx - px, qy - py) || 1;
    const nx = -(qy - py) / d;
    const ny = (qx - px) / d;
    const w = R * 1.3;
    add({ name: 'Trunk ring', type: 'line', pts: [[px - nx * w, py - ny * w], [px + (qx - px) * 0.3, py + (qy - py) * 0.3 + 1.2], [px + nx * w, py + ny * w]], ramp: trunk, tone: 2.6, w: 0.8, clip: tr.id });
  }
  const [cx, cy] = line[line.length - 1];
  const ids = [];
  const fr = [];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const a = fan ? -180 + u * 180 : -200 + u * 220 + r.range(-8, 8);
    const droop = Math.cos(a * DEG);
    const L = len * r.range(0.8, 1.08) * (fan ? 0.7 : 1);
    fr.push({ a, L, curl: fan ? 0 : droop * 1.6 + (a > -90 ? 0.6 : -0.6) * 0.5, back: Math.abs(u - 0.5) < 0.22 ? 0 : 1 });
  }
  // (the fronds behind first, darker; then the ones in front)
  for (const back of [0, 1]) {
    for (const f of fr.filter((q) => q.back === back)) {
      const w = fan ? f.L * 0.32 : Math.max(3.4, f.L * 0.15);
      const pts = leafPts(cx, cy, f.L, w, f.a, f.curl);
      const s = add({ name: fan ? 'Fan leaf' : 'Frond', type: 'path', pts, ramp: back ? frond : frond2 ?? frond, tone: back ? 1.15 + r.range(-0.1, 0.1) : 1.75, shade: 0.55, rim: 0.45, cast: back ? 0.35 : 0 });
      ids.push(s.id);
      const rib = leafPts(cx, cy, f.L * 0.92, w * 0.1, f.a, f.curl).slice(0, 5);
      add({ name: 'Rib', type: 'line', pts: rib, ramp: back ? frond : frond2 ?? frond, tone: 2.6, w: 0.9, taper: true, clip: s.id });
      for (const k of back ? [] : [1, 3]) {
        const [px, py] = rib[k];
        const ang = (f.a + (fan ? 0 : 60)) * DEG;
        ids.push(add({ name: 'Leaflets', type: 'line', pts: [[px - Math.cos(ang) * w, py - Math.sin(ang) * w], [px, py], [px + Math.cos(ang - 2 * 60 * DEG) * w, py + Math.sin(ang - 2 * 60 * DEG) * w]], ramp: back ? frond : frond2 ?? frond, tone: 0.5, w: 0.7, clip: s.id, alpha: 0.7 }).id);
      }
    }
  }
  if (dates) {
    for (const side of [-1, 1]) {
      const bx = cx + side * R * 1.2;
      const by = cy + 5;
      const circles = Array.from({ length: 6 }, (_, k) => ({ x: bx + side * (k % 3) * 1.6, y: by + Math.floor(k / 3) * 2.6 + (k % 3) * 1.2, r: 2.1 }));
      add({ name: 'Stem', type: 'line', pts: [[cx, cy + 1], [bx + side * 1.4, by + 1]], ramp: trunk, tone: 1.6, w: 1 });
      add({ name: 'Date bunch', type: 'path', pts: unionPts(circles, 26), ramp: dates, tone: 1.4, shade: 0.5, rim: 0.4, gloss: 0.35, cast: 0.3 });
    }
  }
  add({ name: 'Crown', type: 'ellipse', e: { cx, cy: cy + 1, rx: R * 1.3, ry: R }, ramp: trunk, tone: 1.6, shade: 0.5, rim: 0.4, texture: 'scales', seed: r.int(1, 99) });
  return { ids, crown: [cx, cy] };
}
