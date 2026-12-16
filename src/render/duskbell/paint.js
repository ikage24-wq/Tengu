// What Twilight Ruins is made of: warm stone with the last of the sun on it, plum shadow, ivy and red creeper, brass, the
// Moon Guard's blue; and the castle as it remembers itself, drawn in moonlight. Its words are cut into slabs with a chisel,
// and the slabs have cracked.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted, OWN, ownLine } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
// The player, 2026-12-16: "to much ugly dark outlines". Every piece is lined in the deeper shade of its own colour (kit.js
// OWN), thin; INK is only the line of small strokes, a warm plum, and NIGHT the darkest dark inside rooms and eyes.
export const INK = '#7a5568';
export const NIGHT = '#34203e';
export const edge = ownLine;
// [glint, lit, body, shade, deep, dark]
export const STONE = ['#fff6dc', '#ffe0b4', '#e8b890', '#b98478', '#855a6a', '#573c56'];
// the slabs the words are cut in: a paler, colder stone than the walls
export const SLATE = ['#ffffff', '#eee8ee', '#d0c6d4', '#a296b0', '#75698a', '#4a3f60'];
export const ROOM = ['#c49088', '#a06e74', '#7e5466', '#614258', '#48324a', '#33233a'];
export const IVY = ['#d8f09c', '#9ccc6c', '#5c9c5c', '#3a7456', '#28544c', '#1c3a3c'];
export const CREEP = ['#ffd890', '#ff9c5c', '#e85c48', '#b43c4c', '#742c48'];
export const BLUE = ['#d4ecff', '#86b8e8', '#4c80c0', '#34589a', '#283c72', '#1e2850'];
export const BRASS = ['#fffbd8', '#ffe08c', '#eeb04c', '#b87438', '#7c4838', '#4c2c38'];
export const STEEL = ['#ffffff', '#dce4ec', '#a8b4c8', '#74809c', '#4c5474', '#303450'];
export const OAK = ['#f0c890', '#c48c60', '#946250', '#6c4448', '#4a2e3c'];
export const CLOTH = ['#fff8ec', '#f4dcc8', '#d4a8a0', '#a0747c', '#6c4c60'];
export const SOIL = ['#8c5c64', '#6a4456', '#4e3248', '#38243a', '#281a2e'];
export const MEM = ['#ffffff', '#d4f0ff', '#8ccaff', '#5a94ec'];
export const O = { out: OWN, lw: 1.7 };
export const mod = (v, n) => ((v % n) + n) % n;
export const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };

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
// Courses of blocks laid over the box (x0, y0)-(x1, y1), kept inside `clip`: each its own colour, light along its top, its
// joints sunk. `dim` 0 in the sun, 1 in a room.
export function blocks(P, clip, x0, y0, x1, y1, { C = STONE, row = 22, wide = 40, seed = 1, worn = 0.14, joints = 0.55, light = 0.6 } = {}) {
  // Old render still holds over most of it: the courses show in patches and are lost between them, so a wall is a calm
  // shape first and stones second.
  const bare = (x, y) => clamp(0.5 + 0.42 * Math.sin(x * 0.017 + seed * 1.9) + 0.34 * Math.sin(y * 0.023 - x * 0.009 + seed * 3.1), 0.08, 1);
  for (let y = y0, j = 0; y < y1; y += row, j++) {
    let x = x0 - wide * hash(seed * 3 + j * 1.7);
    for (let i = 0; x < x1; i++) {
      const w = wide * (0.7 + 0.9 * hash(seed + j * 7.1 + i * 2.3));
      const h = hash(seed * 1.3 + j * 5.9 + i * 3.7);
      const b = bare(x + w / 2, y);
      if (h < 0.34) P.detail(soft(x + 0.6, y + 0.6, w - 1.2, row - 1.2, 3.4), rgba(C[3], (0.12 + 0.5 * h) * (0.35 + 0.65 * b)), { clip });
      else if (h > 0.7) P.detail(soft(x + 0.6, y + 0.6, w - 1.2, row - 1.2, 3.4), rgba(C[1], (h - 0.56) * light * 1.1), { clip });
      if (b > 0.3) {
        P.stroke([[x + 4, y + 1.7], [x + w * (0.5 + 0.4 * h), y + 1.7]], rgba(C[0], light * 0.62 * b), 1.2, { clip });
        P.stroke(cr([[x + w, y + 2], [x + w + 0.8 * (h - 0.5), y + row * 0.5], [x + w, y + row - 1]], false, 3), rgba(C[4], joints * 0.8 * b), 1.1, { clip });
        P.stroke([[x + 2, y + row], [x + w - 2, y + row]], rgba(C[4], joints * 0.8 * b), 1.1, { clip });
      }
      // now and then one that has split, no two alike
      const k = hash(seed * 9 + j * 2.3 + i * 11);
      if (k < worn * 0.3) {
        const [a, q, s] = [x + w * (0.25 + 0.5 * h), y + 2, k * 30 > worn ? 1 : -1];
        const n = 3 + Math.floor(4 * h);
        const c = Array.from({ length: n }, (_, e) => [a + s * (e * 3.4 + 5 * (hash(k * 90 + e) - 0.5)), q + e * (4 + 3 * hash(k * 50 + e))]);
        P.stroke(c, rgba(C[4], 0.55), 1.2, { clip }); P.stroke(c.map(([m, o]) => [m + 1, o + 0.8]), rgba(C[0], 0.35), 0.8, { clip });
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
// A wall: `line` its outline (points), lit from the left, coursed. Returns its path.
export function wall(P, line, box, { C = STONE, seed = 1, lw = 2.6, ink = true, from = [-1, 0], ...o } = {}) {
  const [x0, y0, x1, y1] = box;
  void from;
  const b = P.add(poly(line), lin(x0, 0, x1, 0, [[0, C[1]], [0.22, mixHex(C[1], C[2], 0.5)], [0.6, C[2]], [1, mixHex(C[2], C[3], 0.6)]]), ink, { lw: lw * 0.74 });
  blocks(P, b, x0, y0, x1, y1, { C, seed, ...o });
  return b;
}
export const shadeDown = (P, clip, x0, x1, y0, y1, c, a) => P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba(c, 0)], [1, rgba(c, a)]]), { clip });

// ---------- what grew over it ----------
// One ivy leaf, its stalk at (x, y), pointing along `a`: five soft lobes, the light along one side of it, no line round it.
export function leaf(P, x, y, r, a, C, lw = 0) {
  void lw;
  const R = (p, q) => [x + (p * Math.cos(a) - q * Math.sin(a)) * r, y + (p * Math.sin(a) + q * Math.cos(a)) * r];
  const up = Math.cos(a) > 0 ? -1 : 1; // which half of it is on top
  P.detail(poly(cr([R(0.1, 0), R(-0.2, 0.5), R(0.2, 0.92), R(0.62, 0.62), R(1.04, 0.58), R(1.75, 0), R(1.04, -0.58), R(0.62, -0.62), R(0.2, -0.92), R(-0.2, -0.5)], true, 3)), C[3]);
  P.detail(poly(cr([R(0.14, 0.06), R(0, 0.46), R(0.26, 0.78), R(0.64, 0.52), R(1, 0.48), R(1.58, 0), R(1, -0.48), R(0.64, -0.52), R(0.26, -0.78), R(0, -0.46)], true, 3)), C[2]);
  P.detail(poly(cr([R(0.16, 0), R(0.02, up * 0.4), R(0.28, up * 0.72), R(0.64, up * 0.46), R(1, up * 0.42), R(1.5, 0)], true, 3)), C[1]);
}
// A bank of leaves along a line of points: thick where it hangs, with loose ends.
export function growth(P, pts, { C = IVY, r = 6.5, seed = 1, thick = 14, hang = 0.4, gap = 6 } = {}) {
  const c = cr(pts, false, 10);
  const all = [];
  let d = 0;
  for (let i = 1; i < c.length; i++) {
    d += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    while (d > gap) {
      d -= gap;
      const n = all.length;
      const tail = hash(seed * 5 + n * 1.3) < hang ? 1.9 : 1;
      all.push([c[i][0] + thick * 0.5 * (hash(seed + n * 2.1) - 0.5), c[i][1] + thick * tail * hash(seed * 2 + n * 3.3), n]);
    }
  }
  all.sort((a, b) => b[1] - a[1]);
  for (const [x, y, n] of all) { const h = hash(seed * 7 + n); leaf(P, x, y, r * (0.75 + 0.5 * h), 0.6 + 1.9 * hash(seed * 3 + n * 1.1), h > 0.6 ? C : [C[1], C[2], C[3], C[4] ?? C[3], C[4] ?? C[3]]); }
}
// A strand hanging down from (x, y): leaves that get smaller and further apart to its end.
export function strand(P, x, y, len, seed = 1, C = IVY) {
  const c = cr([[x, y], [x + 4 * Math.sin(seed), y + len * 0.4], [x - 3 * Math.cos(seed * 2), y + len * 0.75], [x + 2, y + len]], false, 8);
  P.stroke(c, C[3], 1.5);
  for (let d = 5, k = 0; d < len; k++) {
    const u = d / len;
    const q = c[Math.min(c.length - 1, Math.round(u * (c.length - 1)))];
    const r = (5.6 + 1.6 * hash(seed + k)) * (1 - 0.5 * u);
    leaf(P, q[0], q[1], r, (k % 2 ? 0.55 : 2.6) + 0.5 * (hash(seed * 2 + k) - 0.5), hash(seed * 3 + k) > 0.42 ? C : [C[1], C[2], C[3], C[4] ?? C[3], C[4] ?? C[3]]);
    d += 6 + 5 * u + 4 * hash(seed * 5 + k);
  }
}
// Grass: blades from one root, each tapering, the near ones lit.
export function tuft(P, x, y, seed = 1, C = IVY, s = 1) {
  const n = 5 + Math.floor(3 * hash(seed * 1.9));
  for (let k = 0; k < n; k++) {
    const h = hash(seed * 3.3 + k);
    const a = (k / (n - 1) - 0.5) * 2;
    const [bx, tx, ty] = [x + a * 3.6 * s, x + (a * 9 + 3 * (h - 0.5)) * s, y - (8 + 9 * h) * (1 - 0.35 * Math.abs(a)) * s];
    const mx = lerp(bx, tx, 0.36);
    P.detail(poly([...cr([[bx - 1.3 * s, y + 2], [mx - 1.1 * s, lerp(y, ty, 0.5)], [tx, ty]], false, 4), ...cr([[tx, ty], [mx + 1.1 * s, lerp(y, ty, 0.5)], [bx + 1.3 * s, y + 2]], false, 4)]), [C[3], C[2], C[1]][k % 3]);
  }
}
// Moss: little cushions grown together along a top, `w` wide, and what has run down over the edge from them.
export function moss(P, x, y, w, seed = 1, C = IVY, lean = 0) {
  const Y = (q) => y + (q - x) * lean;
  const n = Math.max(3, Math.round(w / 6));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const fat = Math.sin(Math.PI * u) ** 0.5;
    const q = x + (u - 0.5) * w;
    const l = (3 + 8 * hash(seed * 2 + i * 1.7) ** 2) * fat;
    P.detail(poly(cr([[q - 3.2, Y(q) - 0.4], [q - 2.4, Y(q) + l * 0.6], [q, Y(q) + l], [q + 2.2, Y(q) + l * 0.5], [q + 3.2, Y(q) - 0.4]], false, 3)), i % 2 ? C[3] : C[2]);
  }
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const q = x + (u - 0.5) * w;
    const r = (2.1 + 1.3 * hash(seed + i * 2.3)) * (0.55 + 0.45 * Math.sin(Math.PI * u));
    P.detail(ell(q, Y(q) + 0.4, r + 1.4, r), C[2]);
    P.detail(ell(q - 0.7, Y(q) - 0.5, r + 0.1, r * 0.62), C[1]);
  }
}
// A carved moon, `u` through its month (0 new, 0.5 full).
export function phaseMoon(P, x, y, r, u, lit, dark, o = {}) {
  P.detail(ell(x, y, r, r), dark, o);
  const k = Math.cos(u * TAU); const d = u <= 0.5 ? 1 : -1;
  const A = Array.from({ length: 13 }, (_, i) => -Math.PI / 2 + (i / 12) * Math.PI);
  if (u > 0.02 && u < 0.98) P.detail(poly([...A.map((a) => [x + d * Math.cos(a) * r, y + Math.sin(a) * r]), ...A.slice().reverse().map((a) => [x + d * k * Math.cos(a) * r, y + Math.sin(a) * r])]), lit, o);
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
  run((p, w, straight) => { P.stroke(p, '#4a2a40', w + e * 0.5, o); if (straight && w > W * 0.8) for (const q of p) P.stroke([[q[0] - w * 0.72, q[1]], [q[0] + w * 0.72, q[1]]], '#4a2a40', Math.max(0.9, w * 0.4), o); });
  run((p, w) => P.stroke(p.map(([a, b]) => [a + w * 0.2, b + w * 0.2]), '#8a6484', w * 0.34, o));
}
// A slab with a crack through it: `w` by `h`, its middle at (x, y). `gap` how far the crack has opened (1 as found, 0
// whole). The crack runs at `cut` (0..1 along it), so it can miss the words.
export function slab(P, x, y, w, h, { seed = 1, cut = 0.72, gap = 1, moss = true } = {}) {
  const [X0, X1, Y0, Y1] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2];
  const c = X0 + w * cut;
  const z = (k) => 10 * (hash(seed * 4.3 + k) - 0.5);
  const zig = [[c + z(0) + 2, Y0], [c + z(1) * 0.6, Y0 + h * (0.2 + 0.14 * hash(seed))], [c + z(2) * 0.8, Y0 + h * 0.52], [c + z(3) * 0.7, Y0 + h * (0.7 + 0.1 * hash(seed * 2))], [c + z(4), Y1]];
  const g = 2.6 * gap;
  const side = (pts, dx, dy, r) => {
    const R = pts.map(([a, b]) => [a + dx + (b - y) * r, b + dy - (a - x) * r * 0.5]);
    P.add(poly(R.map(([a, b]) => [a + 1.5, b + 6])), SLATE[4], true, { lw: 1.7 });
    const b = P.add(poly(R), lin(X0, Y0, X1, Y1, [[0, SLATE[1]], [0.5, mixHex(SLATE[1], SLATE[2], 0.6)], [1, mixHex(SLATE[2], SLATE[3], 0.35)]]), true, { lw: 1.7 });
    P.stroke(R.slice(0, 3).map(([a, e]) => [a + 1.5, e + 2.2]), '#ffffff', 2, { clip: b });
    // pits and chips, and a hair crack or two
    for (let k = 0; k < w / 9; k++) { const [px, py, r] = [X0 + w * hash(seed * 3 + k), Y0 + h * hash(seed * 5 + k * 1.7), 0.8 + 0.9 * hash(k + seed)]; P.detail(ell(px + 0.7, py + 0.7, r, r), rgba('#ffffff', 0.8), { clip: b }); P.detail(ell(px, py, r, r), rgba(SLATE[4], 0.45), { clip: b }); }
    for (const [px, py, s] of [[X0 + 1, Y0 + h * 0.4, 1], [X1 - 1, Y0 + h * 0.62, -1]]) P.stroke([[px, py], [px + s * 5, py + 3], [px + s * 7, py + 8]], rgba(SLATE[5], 0.6), 1.2, { clip: b });
    return b;
  };
  const a = side([[X0 + 4, Y0 + 3], [X0 + 9, Y0], [(X0 + c) / 2, Y0 + 1.4], zig[0], ...zig.slice(1), [X0 + w * 0.3, Y1 - 1], [X0 + 5, Y1], [X0, Y1 - 7], [X0 + 1.6, y]], -g * 0.5, 0, 0);
  const b = side([zig[0], [X1 - 12, Y0 + 1], [X1 - 3, Y0 + 6], [X1, y], [X1 - 1, Y1 - 5], [X1 - 7, Y1], ...zig.slice(1).reverse()], g, g * 0.8, 0.012 * gap);
  if (moss) { growth(P, [[X0 + 2, Y1 - 4], [X0 + w * 0.14, Y1 + 1]], { r: 4.6, seed, thick: 7, gap: 5 }); }
  return [a, b];
}
