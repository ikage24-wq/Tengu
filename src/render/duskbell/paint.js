// What Twilight Ruins is made of: peach stone with the last of the sun on it, mauve in its shade, heaps of ivy and red
// creeper, brass, the Moon Guard's blue; and the castle as it remembers itself, drawn in moonlight. Its words are cut into
// slabs with a chisel, and the slabs have cracked. Each thing's outline is its own colour, deeper (bossart/kit.js OWN).
import { TAU, OWN, piece as anyPiece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';

export { TAU, OWN, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
// (a little room is left round each for the leaves that stick out; a `tight` one is a tile, and ends where its box does)
export const piece = (key, [x0, y0, x1, y1], build, { tight = false, ...o } = {}) => { const m = tight ? 0 : 12; return anyPiece(key, [x0 - m, y0 - m, x1 + m, y1 + m], build, { lw: 2, ...o, out: OWN }); };
// (a soft plum, for the edge of a thin line and what's written small: never round a thing)
export const INK = '#8e6690';
// [glint, lit, body, shade, deep, dark]
export const STONE = ['#fffaf0', '#ffecd4', '#f9d5b8', '#e2b09e', '#bd8896', '#976a84'];
// the slabs the words are cut in: a paler, colder stone than the walls
export const SLATE = ['#ffffff', '#f9f5fa', '#e8dfee', '#c8bcd9', '#a194bc', '#7d70a0'];
// indoors, and under the courtyard
export const ROOM = ['#e6bcb8', '#c99aa6', '#a98098', '#8f6d90', '#776086', '#65547c'];
export const IVY = ['#f2fbc8', '#cdeca4', '#9fd598', '#74b792', '#57998c', '#477c82'];
export const CREEP = ['#ffedc4', '#ffc898', '#fb9f86', '#e47c84', '#b4607e', '#8c5074'];
export const BLUE = ['#eef8ff', '#bfe0fa', '#8fbeee', '#6c96d6', '#5876b6', '#4c6296'];
export const BRASS = ['#fffdec', '#fff2bc', '#fcd88a', '#e8ab70', '#bd8068', '#92626a'];
export const STEEL = ['#ffffff', '#f2f5fc', '#d6dff0', '#adb9d8', '#8592bc', '#6a74a2'];
export const OAK = ['#ffead0', '#f0c8a8', '#d3a18a', '#ac7c7c', '#866274'];
export const CLOTH = ['#fffdf9', '#fff2e8', '#f5d8d0', '#d3a8b0', '#a07c96'];
export const SOIL = ['#dcaaa0', '#c4909a', '#aa7a92', '#916a88', '#7a5c7e'];
export const MEM = ['#ffffff', '#dcf3ff', '#9ed2ff', '#74a8f0'];
export const O = { lw: 2.2 };
export const mod = (v, n) => ((v % n) + n) % n;
export const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };

// a colour's own deep edge, and a thin thing drawn as one line: its edge, its colour, a little light down it
export const own = (c) => mixHex(c, '#6c4470', 0.46);
export function thread(P, pts, w, C, o = {}) {
  P.stroke(pts, own(C), w + 1.5, o);
  P.stroke(pts, C, w, o);
  if (w > 1.8) P.stroke(pts.map(([x, y]) => [x - w * 0.2, y - w * 0.16]), rgba(mixHex(C, '#ffffff', 0.6), 0.7), w * 0.3, o);
}
// The Moon Guard's crescent, as points: its back to the left, `r` big, its middle at (x, y).
export const crescent = (x, y, r, tilt = -0.35) => {
  const out = [];
  const put = (a, b) => out.push([x + r * (a * Math.cos(tilt) - b * Math.sin(tilt)), y + r * (a * Math.sin(tilt) + b * Math.cos(tilt))]);
  for (let i = 0; i <= 18; i++) { const a = lerp(1.02, TAU - 1.02, i / 18); put(Math.cos(a), Math.sin(a)); }
  for (let i = 1; i < 14; i++) { const a = lerp(TAU - 1.45, 1.45, i / 14); put(0.42 + 0.86 * Math.cos(a), 0.86 * Math.sin(a)); }
  return out;
};

const plant = (ctx, pc, x, y, h, r, sx, sy) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, h);
  ctx.restore();
};
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => plant(ctx, pc, x, y, 1.5, r, sx, sy);
// something whose origin is its top, its foot `h` down
export const drop = (ctx, pc, x, y, h) => plant(ctx, pc, x, y, h + 1.5, 0, 1, 1);

// ---------- stone ----------
// Courses of blocks laid over the box (x0, y0)-(x1, y1), kept inside `clip`. They show in patches and the wall is smooth
// between, worn down; never a crack or a pit in it. `light` how bright its lit edges are, `joints` how deep the rest.
export function blocks(P, clip, x0, y0, x1, y1, { C = STONE, row = 22, wide = 40, seed = 1, joints = 0.5, light = 0.6 } = {}) {
  for (let y = y0, j = 0; y < y1; y += row, j++) {
    let x = x0 - wide * hash(seed * 3 + j * 1.7);
    for (let i = 0; x < x1; i++) {
      const w = wide * (0.8 + 0.7 * hash(seed + j * 7.1 + i * 2.3));
      const h = hash(seed * 1.3 + j * 5.9 + i * 3.7);
      const m = x + w / 2;
      const worn = Math.sin(m * 0.021 + seed * 1.7 + y * 0.008) + Math.sin(y * 0.027 + seed * 2.9 - m * 0.006);
      const k = clamp(worn * 0.9 + 0.55, 0, 1);
      if (k > 0.04) {
        const [a, b, c, d] = [x + 1.4, y + 1.4, x + w - 1.4, y + row - 1.4];
        if (h < 0.34) P.detail(soft(a, b, c - a, d - b, 4), rgba(C[3], k * (0.12 + 0.5 * h)), { clip });
        else if (h > 0.66) P.detail(soft(a, b, c - a, d - b, 4), rgba(C[1], k * (h - 0.5) * light), { clip });
        P.stroke([[a + 3, b + 0.7], [c - 4, b + 0.7]], rgba(C[0], k * light * 0.8), 1.5, { clip });
        // (a joint goes round two sides of it and fades off)
        P.stroke(cr([[a + 4, d + 1], [c - 3, d + 1], [c + 0.8, d - 2], [c + 1, b + 5]], false, 3), rgba(C[4], k * joints * (0.5 + 0.5 * h)), 1.5, { clip });
      }
      x += w;
    }
  }
}
// The top of something broken, west to east: whole blocks gone, so it goes in steps, every corner worn round.
export function broken(x0, x1, y, { deep = 40, step = 24, seed = 1, row = 20 } = {}) {
  const out = [];
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / step));
  for (let i = 0; i < n; i++) {
    const [a, b] = [lerp(x0, x1, i / n), lerp(x0, x1, (i + 1) / n)];
    const h = y + Math.round((deep * hash(seed * 2.7 + i * 1.9)) / row) * row;
    const s = Math.sign(b - a) * 3;
    out.push([a, h + 4], [a + s, h + 0.6], [(a + b) / 2, h - 1 + 2 * hash(seed + i)], [b - s, h + 0.6], [b, h + 4]);
  }
  return out;
}
// A shape's corners worn round, `r` each.
export const worn = (pts, r = 4) => pts.flatMap((p, i) => {
  const [a, b] = [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]];
  const step = (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const k = Math.min(r, d * 0.45) / d; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
  const [u, v] = [step(a), step(b)];
  return [u, [(u[0] + v[0] + p[0] * 2) / 4, (u[1] + v[1] + p[1] * 2) / 4], v];
});
// A wall: `line` its outline (points), lit from the left, coursed. Returns its path.
export function wall(P, line, box, { C = STONE, seed = 1, lw = 2.4, ink = true, ...o } = {}) {
  const [x0, y0, x1, y1] = box;
  const b = P.add(poly(worn(line, 3.4)), lin(x0, 0, x1, 0, [[0, C[1]], [0.3, mixHex(C[1], C[2], 0.6)], [0.66, C[2]], [1, mixHex(C[2], C[3], 0.55)]]), ink, { lw });
  // (a big soft patch or two of light and of shade, so no wall is one flat colour)
  const n = Math.max(1, Math.round(((x1 - x0) * (y1 - y0)) / 26000));
  for (let k = 0; k < n; k++) {
    const [x, y] = [lerp(x0, x1, hash(seed * 3.1 + k * 1.7)), lerp(y0, y1, hash(seed * 1.9 + k * 2.3))];
    P.detail(ell(x, y, 46 + 40 * hash(k + seed), 26 + 24 * hash(k * 3 + seed)), rgba(k % 2 ? C[3] : C[0], k % 2 ? 0.22 : 0.34), { clip: b, blur: 14 });
  }
  blocks(P, b, x0, y0, x1, y1, { C, seed, ...o });
  return b;
}
export const shadeDown = (P, clip, x0, x1, y0, y1, c, a) => P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba(c, 0)], [1, rgba(c, a)]]), { clip });

// One of the guard's helmets, seen from in front: (x, y) under its chin, `s` its size (1: 24 tall), `C` its feather's
// colours. Its brow band keeps the moon; its visor is its own (`visor`), so it can look round.
export function headpiece(P, x, y, s = 1, C = CREEP, look = 0) {
  const q = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const pl = P.add(poly(cr(q([[-2.4, -22], [-4, -30], [-1, -37], [7, -40], [14, -36], [17, -28], [12.6, -30], [12, -25.6], [8, -27.6], [5.6, -23.4], [2.6, -21]]), true, 5)), lin(x, y - 40 * s, x + 8 * s, y - 22 * s, [[0, C[1]], [0.6, C[2]], [1, C[3]]]), true, { lw: 1.9 });
  P.stroke(cr(q([[0, -23], [1.4, -30], [8, -35.6]]), false, 5), rgba(C[0], 0.9), 1.9 * s, { clip: pl });
  const b = P.add(poly(cr(q([[-9, 0], [-12, -7], [-12.4, -13], [-8.6, -20.4], [0, -24], [8.6, -20.4], [12.4, -13], [12, -7], [9, 0], [0, 2.4]]), true, 5)), lin(x - 12 * s, y - 14 * s, x + 13 * s, y - 6 * s, [[0, STEEL[0]], [0.4, STEEL[1]], [0.72, STEEL[2]], [1, STEEL[3]]]), true, { lw: 2.1 });
  P.detail(ell(x + 8 * s, y + 1 * s, 12 * s, 7 * s), rgba(STEEL[4], 0.34), { clip: b, blur: 3 * s });
  P.stroke(cr(q([[-13, -14.4], [0, -11.6], [13, -14.4]]), false, 6), BRASS[3], 4.2 * s, { clip: b });
  P.stroke(cr(q([[-13, -15], [0, -12.2], [13, -15]]), false, 6), BRASS[1], 2.6 * s, { clip: b });
  P.stroke(cr(q([[-8.6, -17.4], [-5, -20.6], [-1, -22]]), false, 4), '#ffffff', 2.2 * s, { clip: b });
  if (look != null) visor(P, x + look * s, y, s, b);
  return b;
}
// what it sees out of: one soft slot under the band, and the cheek plates meeting below it
export function visor(P, x, y, s = 1, clip = null) {
  const o = clip ? { clip } : {};
  P.detail(poly(cr([[-8, -7.6], [0, -6.2], [8, -7.6], [7.6, -3.8], [0, -2.6], [-7.6, -3.8]].map(([a, b]) => [x + a * s, y + (b - 1.4) * s]), true, 4)), '#7c76a4', o);
  P.stroke(cr([[-7.4, -5], [0, -3.6], [7.4, -5]].map(([a, b]) => [x + a * s, y + b * s]), false, 4), rgba('#ffffff', 0.8), 1.2 * s, o);
  P.stroke([[x, y - 2.6 * s], [x, y + 2 * s]], rgba(STEEL[4], 0.6), 1.2 * s, o);
}
// ---------- what grew over it ----------
// One ivy leaf, its stalk at (x, y), pointing along `a`: three soft lobes, the middle one long.
export function leaf(P, x, y, r, a, C, lw = 1.5) {
  const R = (p, q) => [x + (p * Math.cos(a) - q * Math.sin(a)) * r, y + (p * Math.sin(a) + q * Math.cos(a)) * r];
  const b = P.add(poly(cr([R(0.04, 0), R(-0.04, 0.5), R(0.46, 0.86), R(0.78, 0.52), R(1.2, 0.34), R(1.86, 0), R(1.2, -0.34), R(0.78, -0.52), R(0.46, -0.86), R(-0.04, -0.5)], true, 4)), lin(...R(0.4, -0.9), ...R(0.5, 0.9), [[0, C[1]], [0.55, mixHex(C[1], C[2], 0.6)], [1, C[2]]]), lw > 0, { lw });
  P.stroke(cr([R(0.16, 0), R(0.8, 0.04), R(1.4, 0)], false, 4), rgba(C[0], 0.75), r * 0.14, { clip: b });
}
// A bank of it along a line of points: one soft heap, light on top and shade tucked under, with leaves standing out round
// its edge and a few lying on it.
export function growth(P, pts, { C = IVY, r = 6.5, seed = 1, thick = 14, lie = true } = {}) {
  P.heapAt ??= P.items.length; // (what hangs down out of a heap goes in behind it)
  const c = cr(pts, false, 12);
  // going up a wall, or only thin: leaf over leaf over leaf, the top ones last
  const [p0, p1] = [pts[0], pts.at(-1)];
  if (thick < 19 || Math.abs(p1[1] - p0[1]) > Math.abs(p1[0] - p0[0]) * 1.2) {
    const on = []; let d = 0;
    let len = 0; for (let i = 1; i < c.length; i++) len += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    const step = r * 0.72; let went = 0;
    for (let i = 1; i < c.length; i++) {
      const s = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
      went += s; d += s; if (d < step) continue; d = 0;
      const w = thick * 0.62 * Math.sin(Math.PI * clamp(went / len, 0.04, 0.96)) ** 0.6;
      const n = on.length; const h = hash(seed * 3 + n * 1.7);
      on.push([c[i][0] + w * (n % 2 ? 1 : -1) * (0.3 + 0.75 * h), c[i][1] + 3 * (hash(n + seed) - 0.5), n % 2 ? 0.95 + 0.4 * h : 2.2 - 0.4 * h, h, n]);
      if (w > 5) on.push([c[i][0] + w * 0.5 * (hash(seed + n * 2.3) - 0.5), c[i][1] - 2, 1.2 + 0.8 * hash(n * 3.1 + seed), 1 - h, n + 0.5]);
    }
    on.sort((a, b) => b[1] - a[1]);
    for (const [x, y, a, h, n] of on) leaf(P, x, y, r * (0.98 + 0.34 * h), a, Math.floor(n * 2) % 3 === 0 ? [C[0], mixHex(C[0], C[1], 0.5), C[2]] : Math.floor(n * 2) % 3 === 1 ? [C[0], C[1], C[2]] : [C[0], C[2], mixHex(C[2], C[3], 0.6)], 1.6);
    return;
  }
  const R = r * 0.62 + thick * 0.3;
  const all = new Path2D();
  const on = [];
  let d = R;
  let len = 0;
  for (let i = 1; i < c.length; i++) len += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
  let went = 0;
  for (let i = 1; i < c.length; i++) {
    const s = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    d += s; went += s;
    if (d < R * 0.8) continue;
    d = 0;
    const n = on.length;
    const u = Math.sin(Math.PI * clamp(went / len, 0.03, 0.97)) ** 0.45; // (thin at both its ends)
    const q = R * (0.8 + 0.45 * hash(seed * 3 + n * 1.7)) * (0.5 + 0.5 * u);
    on.push([c[i][0] + R * 0.3 * (hash(seed + n * 2.1) - 0.5), c[i][1] + thick * 0.42 * hash(seed * 2 + n * 3.3), q]);
  }
  // (the ones round the edge first, so the heap lies over their stalks)
  on.forEach(([x, y, q], n) => {
    const h = hash(seed * 7 + n);
    const a = n % 2 ? 0.5 + 2.1 * h : -0.7 - 1.7 * h;
    if (h > 0.2) leaf(P, x + Math.cos(a) * q * 0.62, y + Math.sin(a) * q * 0.56, r * (0.86 + 0.34 * h), a, n % 2 ? [C[0], C[2], C[3]] : [C[0], C[1], C[2]], 1.7);
  });
  for (const [x, y, q] of on) all.addPath(ell(x, y, q * 1.12, q * 0.94));
  const ys = on.map((q) => q[1]);
  const [y0, y1] = [Math.min(...ys) - R, Math.max(...ys) + R];
  P.add(all, lin(0, y0, 0, y1, [[0, C[1]], [0.45, C[2]], [1, mixHex(C[2], C[3], 0.8)]]), true, { lw: 1.9 });
  on.forEach(([x, y, q], n) => {
    P.detail(ell(x + q * 0.2, y + q * 0.62, q, q * 0.56), rgba(C[4] ?? C[3], 0.26), { clip: all, blur: q * 0.24 });
    if (n % 2 === 0) P.detail(ell(x - q * 0.2, y - q * 0.44, q * 0.8, q * 0.4, -0.2), rgba(C[0], 0.5), { clip: all, blur: q * 0.16 });
  });
  if (lie) on.forEach(([x, y, q], n) => { if (n % 3 === 1) leaf(P, x - q * 0.3, y - q * 0.2, r * 0.78, 0.7 + 1.5 * hash(seed + n * 1.3), [C[0], mixHex(C[0], C[1], 0.6), mixHex(C[1], C[2], 0.6)], 0); });
}
// A strand hanging down from (x, y).
export function strand(P, x, y, len, seed = 1, C = IVY) {
  const c = cr([[x, y], [x + 4 * Math.sin(seed), y + len * 0.4], [x - 3 * Math.cos(seed * 2), y + len * 0.75], [x + 2, y + len]], false, 8);
  const from = P.items.length;
  thread(P, c, 1.5, C[2]);
  const n = Math.max(2, Math.round(len / 12));
  for (let k = 1; k <= n; k++) { const q = c[Math.min(c.length - 1, Math.round((k / n) * (c.length - 1)))]; const last = k === n; leaf(P, q[0], q[1] - (last ? 2 : 0), 6.6 - 2.6 * (k / n) + 1.2 * hash(seed + k), last ? 1.5 : k % 2 ? 0.45 + 0.3 * hash(k) : 2.7 - 0.3 * hash(k), k % 2 ? [C[0], C[1], C[2]] : [C[0], C[2], C[3]], 1.6); }
  if (P.heapAt != null) P.items.splice(P.heapAt, 0, ...P.items.splice(from));
}
// blades of grass, each thick at its foot and drawn out to a point
export function tuft(P, x, y, seed = 1, C = IVY, s = 1) {
  for (let k = 0; k < 5; k++) {
    const h = hash(seed * 3.3 + k);
    const l = [[x + (k - 2) * 1.8 * s, y + 0.4], [x + (k - 2) * 2.5 * s, y - 5 * s], [x + ((k - 2) * 4 + 3 * (h - 0.5)) * s, y - (8 + 7 * h) * s]];
    P.detail(poly(ribbon(l, (u) => 3.4 * s * (1 - 0.86 * u), { n: 5, caps: false })), lin(0, y - 14 * s, 0, y + 2, [[0, h > 0.5 ? C[1] : mixHex(C[1], C[2], 0.5)], [1, mixHex(C[1], C[2], 0.75)]]));
  }
}
// A cushion of moss lying on an edge, from x0 to x1 at y, hanging over it in drips.
export function cushion(P, x0, x1, y, seed = 1, C = IVY, deep = 8, up = 3) {
  const w = x1 - x0;
  const at0 = typeof y === 'function' ? y : () => y;
  const top = Array.from({ length: 9 }, (_, i) => { const u = i / 8; const x = x0 + w * u; return [x, at0(x) - up * Math.sin(Math.PI * u) ** 0.6 - 0.2]; });
  const n = Math.max(2, Math.round(w / 10));
  const low = [];
  for (let k = 0; k < n; k++) { const e = Math.sin(Math.PI * ((k + 0.5) / n)) ** 0.5; const d = deep * e * (0.45 + 0.55 * hash(seed * 3 + k * 1.7)); for (const [u, v] of [[0.2, d * 0.5], [0.5, d], [0.8, d * 0.5]]) { const x = x1 - ((k + u) / n) * w; low.push([x, at0(x) + v]); } }
  const b = P.add(poly(cr([...top, ...low], true, 4)), lin(0, at0(x0 + w / 2) - up, 0, at0(x0 + w / 2) + deep, [[0, C[1]], [0.4, C[2]], [1, mixHex(C[2], C[3], 0.7)]]), true, { lw: 1.6 });
  P.stroke(top.slice(1, -1).map(([x, q]) => [x, q + 1.3]), rgba(C[0], 0.8), 1.7, { clip: b });
  return b;
}

// ---------- the castle as it remembers itself ----------
// Closed outlines in moonlight: a soft wide line, a bright thin one, hardly anything between them.
export function ghostly(P, shapes, { fill = 0.16, w = 2 } = {}) {
  for (const s of shapes) {
    const open = s.open;
    const pts = open ? s.open : [...s, s[0]];
    if (!open && fill) P.detail(poly(s), lin(0, Math.min(...s.map((q) => q[1])), 0, Math.max(...s.map((q) => q[1])), [[0, rgba(MEM[1], fill * 1.7)], [1, rgba(MEM[2], fill * 0.6)]]));
    P.stroke(pts, rgba(MEM[2], 0.34), w * 4.6, { blur: 3 });
    P.stroke(pts, rgba(MEM[1], 0.96), w);
  }
}

// ---------- words ----------
// Each letter by its strokes, 1 high: [how wide, [line, line...]], a line of two points straight and of more a curve. The
// first stroke of a pair is the thick one, as a chisel does it.
const LET = {
  A: [0.74, [[0.02, 0, 0.35, -1, 0.5], [0.35, -1, 0.72, 0, 1], [0.15, -0.34, 0.58, -0.34, 0.5]]],
  B: [0.58, [[0.1, 0, 0.1, -1, 1], { c: [[0.1, -0.98], [0.42, -0.96], [0.5, -0.76], [0.4, -0.55], [0.1, -0.53]], w: 0.8 }, { c: [[0.1, -0.53], [0.46, -0.5], [0.57, -0.27], [0.44, -0.03], [0.1, -0.02]], w: 0.9 }]],
  C: [0.72, [{ c: [[0.68, -0.84], [0.42, -1], [0.12, -0.82], [0.04, -0.5], [0.12, -0.18], [0.42, 0], [0.69, -0.16]], w: 0.95 }]],
  D: [0.74, [[0.1, 0, 0.1, -1, 1], { c: [[0.1, -0.98], [0.46, -0.95], [0.7, -0.74], [0.72, -0.5], [0.7, -0.26], [0.46, -0.04], [0.1, -0.02]], w: 0.9 }]],
  E: [0.54, [[0.1, 0, 0.1, -1, 1], [0.1, -0.98, 0.5, -0.98, 0.6], [0.1, -0.52, 0.42, -0.52, 0.6], [0.1, -0.02, 0.52, -0.02, 0.6]]],
  F: [0.52, [[0.1, 0, 0.1, -1, 1], [0.1, -0.98, 0.5, -0.98, 0.6], [0.1, -0.52, 0.42, -0.52, 0.6]]],
  G: [0.76, [{ c: [[0.68, -0.84], [0.42, -1], [0.12, -0.82], [0.04, -0.5], [0.12, -0.18], [0.42, 0], [0.68, -0.12]], w: 0.95 }, [0.68, -0.04, 0.68, -0.44, 0.9], [0.48, -0.44, 0.76, -0.44, 0.5]]],
  H: [0.74, [[0.1, 0, 0.1, -1, 1], [0.64, 0, 0.64, -1, 1], [0.1, -0.52, 0.64, -0.52, 0.6]]],
  I: [0.2, [[0.1, 0, 0.1, -1, 1]]],
  J: [0.4, [{ c: [[0.3, -1], [0.3, -0.24], [0.22, 0.02], [0.02, 0.06]], w: 1 }]],
  K: [0.66, [[0.1, 0, 0.1, -1, 1], [0.58, -1, 0.14, -0.46, 0.55], [0.24, -0.56, 0.66, 0, 1]]],
  L: [0.52, [[0.1, 0, 0.1, -1, 1], [0.1, -0.02, 0.5, -0.02, 0.6]]],
  M: [0.88, [[0.08, 0, 0.14, -1, 0.6], [0.14, -1, 0.44, -0.12, 1], [0.44, -0.12, 0.74, -1, 0.6], [0.74, -1, 0.8, 0, 1]]],
  N: [0.76, [[0.1, 0, 0.1, -1, 0.6], [0.1, -1, 0.66, 0, 1], [0.66, 0, 0.66, -1, 0.6]]],
  O: [0.8, [{ c: [[0.4, -1], [0.12, -0.84], [0.04, -0.5], [0.12, -0.16], [0.4, 0], [0.68, -0.16], [0.76, -0.5], [0.68, -0.84], [0.4, -1]], w: 0.9 }]],
  P: [0.56, [[0.1, 0, 0.1, -1, 1], { c: [[0.1, -0.98], [0.44, -0.96], [0.55, -0.72], [0.44, -0.47], [0.1, -0.46]], w: 0.9 }]],
  Q: [0.8, [{ c: [[0.4, -1], [0.12, -0.84], [0.04, -0.5], [0.12, -0.16], [0.4, 0], [0.68, -0.16], [0.76, -0.5], [0.68, -0.84], [0.4, -1]], w: 0.9 }, [0.44, -0.2, 0.8, 0.14, 0.8]]],
  R: [0.66, [[0.1, 0, 0.1, -1, 1], { c: [[0.1, -0.98], [0.44, -0.96], [0.54, -0.74], [0.44, -0.5], [0.1, -0.48]], w: 0.9 }, [0.3, -0.48, 0.66, 0, 1]]],
  S: [0.54, [{ c: [[0.47, -0.86], [0.26, -1], [0.06, -0.86], [0.1, -0.62], [0.42, -0.42], [0.49, -0.18], [0.28, 0], [0.04, -0.14]], w: 0.95 }]],
  T: [0.64, [[0.32, 0, 0.32, -1, 1], [0.02, -0.98, 0.62, -0.98, 0.6]]],
  U: [0.72, [{ c: [[0.1, -1], [0.1, -0.3], [0.2, -0.04], [0.36, 0], [0.54, -0.06], [0.62, -0.3], [0.62, -1]], w: 0.9 }]],
  V: [0.72, [[0.02, -1, 0.37, 0, 1], [0.37, 0, 0.7, -1, 0.5]]],
  W: [1.02, [[0.02, -1, 0.28, 0, 1], [0.28, 0, 0.52, -0.9, 0.5], [0.52, -0.9, 0.76, 0, 1], [0.76, 0, 1, -1, 0.5]]],
  X: [0.68, [[0.04, -1, 0.64, 0, 1], [0.62, -1, 0.04, 0, 0.5]]],
  Y: [0.66, [[0.02, -1, 0.33, -0.48, 1], [0.64, -1, 0.33, -0.48, 0.5], [0.33, -0.48, 0.33, 0, 1]]],
  Z: [0.6, [[0.06, -0.98, 0.56, -0.98, 0.6], [0.56, -0.98, 0.04, -0.02, 1], [0.04, -0.02, 0.58, -0.02, 0.6]]],
  0: [0.66, [{ c: [[0.33, -1], [0.08, -0.8], [0.04, -0.5], [0.08, -0.2], [0.33, 0], [0.58, -0.2], [0.62, -0.5], [0.58, -0.8], [0.33, -1]], w: 0.9 }]],
  1: [0.36, [[0.22, 0, 0.22, -1, 1], [0.22, -0.98, 0.04, -0.82, 0.6]]],
  2: [0.58, [{ c: [[0.05, -0.8], [0.26, -1], [0.5, -0.78], [0.4, -0.46], [0.05, -0.02]], w: 0.9 }, [0.05, -0.02, 0.56, -0.02, 0.7]]],
  3: [0.56, [{ c: [[0.06, -0.88], [0.3, -1], [0.48, -0.78], [0.24, -0.54]], w: 0.85 }, { c: [[0.24, -0.54], [0.52, -0.34], [0.46, -0.06], [0.2, 0], [0.03, -0.12]], w: 0.95 }]],
  4: [0.64, [[0.46, 0, 0.46, -1, 1], [0.46, -1, 0.04, -0.32, 0.6], [0.04, -0.3, 0.62, -0.3, 0.6]]],
  5: [0.56, [[0.12, -0.98, 0.5, -0.98, 0.7], [0.12, -0.98, 0.09, -0.56, 0.8], { c: [[0.09, -0.56], [0.4, -0.6], [0.53, -0.32], [0.4, -0.04], [0.05, -0.04]], w: 0.95 }]],
  6: [0.6, [{ c: [[0.46, -0.98], [0.16, -0.72], [0.05, -0.34], [0.2, -0.02], [0.44, -0.06], [0.55, -0.32], [0.4, -0.56], [0.14, -0.46]], w: 0.9 }]],
  7: [0.56, [[0.03, -0.98, 0.54, -0.98, 0.7], [0.54, -0.98, 0.2, 0, 1]]],
  8: [0.6, [{ c: [[0.3, -0.54], [0.09, -0.76], [0.3, -1], [0.5, -0.76], [0.3, -0.54], [0.05, -0.27], [0.3, 0], [0.55, -0.27], [0.3, -0.54]], w: 0.85 }]],
  9: [0.6, [{ c: [[0.46, -0.54], [0.2, -0.44], [0.05, -0.68], [0.16, -0.94], [0.4, -0.98], [0.55, -0.66], [0.44, -0.28], [0.14, -0.02]], w: 0.9 }]],
  '!': [0.2, [[0.1, -1, 0.1, -0.32, 1.1], [0.1, -0.05, 0.11, -0.02, 1.3]]],
  '?': [0.5, [{ c: [[0.04, -0.82], [0.22, -1], [0.46, -0.8], [0.36, -0.54], [0.22, -0.32]], w: 0.95 }, [0.22, -0.05, 0.23, -0.02, 1.3]]],
  "'": [0.16, [[0.1, -1, 0.06, -0.76, 0.8]]],
  '.': [0.18, [[0.09, -0.05, 0.1, -0.02, 1.2]]],
  ':': [0.18, [[0.09, -0.05, 0.1, -0.02, 1.2], [0.09, -0.6, 0.1, -0.57, 1.2]]],
  ',': [0.18, [[0.1, -0.04, 0.05, 0.14, 0.9]]],
};
export const LETTERS = LET;
const CUT = '#66507f';
const GAP = 0.13;
const SPACE = 0.36;
export const wordWidth = (s, h) => [...s].reduce((w, c) => w + (c === ' ' ? SPACE : (LET[c]?.[0] ?? 0.4) + GAP), -GAP) * h;
// `s` cut into stone, its middle at (x, y) (y its foot), `h` high. A chisel cut: one side of it in shadow, the other in
// light. `lit`: full of moonlight instead.
export function word(P, s, x, y, h, { lit = false, clip = null } = {}) {
  let u = x - wordWidth(s, h) / 2;
  const o = clip ? { clip } : {};
  const W = h * 0.165;
  const run = (f) => { let q = u; for (const c of s) { if (c === ' ') { q += SPACE * h; continue; } const g = LET[c]; if (!g) { q += 0.4 * h; continue; } for (const k of g[1]) f(k.c ? cr(k.c.map(([a, b]) => [q + a * h, y + b * h]), false, 6) : [[q + k[0] * h, y + k[1] * h], [q + k[2] * h, y + k[3] * h]], (k.c ? k.w : k[4]) * W, !k.c); q += (g[0] + GAP) * h; } };
  if (lit) {
    run((p, w) => P.stroke(p, rgba(MEM[2], 0.6), w + h * 0.34, { blur: 3, ...o }));
    run((p, w) => P.stroke(p, MEM[0], w * 1.02, o));
    return;
  }
  const e = h * 0.055;
  run((p, w) => P.stroke(p.map(([a, b]) => [a + e * 1.4, b + e * 1.4]), '#ffffff', w + e * 0.8, o));
  run((p, w, straight) => { P.stroke(p, CUT, w + e * 0.5, o); if (straight && w > W * 0.8) for (const q of p) P.stroke([[q[0] - w * 0.72, q[1]], [q[0] + w * 0.72, q[1]]], CUT, Math.max(0.9, w * 0.4), o); });
  run((p, w) => P.stroke(p.map(([a, b]) => [a + w * 0.2, b + w * 0.2]), '#a98cc0', w * 0.34, o));
}
// A slab with a crack through it: `w` by `h`, its middle at (x, y). `gap` how far the crack has opened (1 as found, 0
// whole). The crack runs at `cut` (0..1 along it), so it can miss the words. Its face is smooth: only words are cut in it.
export function slab(P, x, y, w, h, { seed = 1, cut = 0.72, gap = 1, moss = true } = {}) {
  const [X0, X1, Y0, Y1] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2];
  const c = X0 + w * cut;
  const zig = [[c + 4, Y0], [c - 1, Y0 + h * 0.3], [c + 3, Y0 + h * 0.55], [c - 3, Y0 + h * 0.8], [c + 1, Y1]];
  const g = 2 * gap;
  const side = (pts, dx, dy, r, big) => {
    const R = worn(pts.map(([a, b]) => [a + dx + (b - y) * r, b + dy - (a - x) * r * 0.5]), big ? 3 : 2);
    P.add(poly(R.map(([a, b]) => [a + 1, b + 4.6])), SLATE[3], true, { lw: 2.3 });
    const b = P.add(poly(R), lin(X0, Y0, X1, Y1, [[0, SLATE[0]], [0.45, SLATE[1]], [1, SLATE[2]]]), true, { lw: 2.3 });
    P.stroke([[X0 + 8, Y0 + 2.6], [X1 - 8, Y0 + 2.8]].map(([a, e]) => [a + dx, e + dy]), '#ffffff', 2.2, { clip: b });
    P.detail(ell(X0 + w * 0.7, Y1, w * 0.5, h * 0.34), rgba(SLATE[3], 0.4), { clip: b, blur: 5 });
    return b;
  };
  const a = side([[X0 + 4, Y0 + 3], [X0 + 9, Y0], [(X0 + c) / 2, Y0 + 1], zig[0], ...zig.slice(1), [X0 + w * 0.3, Y1 - 1], [X0 + 5, Y1], [X0, Y1 - 7], [X0 + 1.2, y]], -g * 0.5, 0, 0, cut > 0.5);
  const b = side([zig[0], [X1 - 12, Y0 + 1], [X1 - 3, Y0 + 5], [X1, y], [X1 - 1, Y1 - 5], [X1 - 7, Y1], ...zig.slice(1).reverse()], g, g * 0.8, 0.012 * gap, cut < 0.5);
  if (moss) { growth(P, [[X0 - 1, Y1 - 6], [X0 + w * 0.06, Y1 + 1], [X0 + w * 0.2, Y1 + 2]], { r: 4.6, seed, thick: 7 }); void seed; }
  return [a, b];
}
