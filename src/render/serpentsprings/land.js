// The cliff itself: the white limestone the springs have laid down, basin under basin; the kerbs of the tiled terraces;
// the bare ledges in the east; the snow the falls come from; and the water in every bath.
import { piece, ribbon } from '../bossart/kit.js';
import { C, hash, box, up, poly, cr, lin, rgba, mixHex } from './paint.js';

const R = C.rock;
const INK = R[4];
const soft = (c, k) => mixHex(c, '#eef1ea', k);

// ---- the cliff behind: a soft white face with basins of every size hung on it, each with threads of water over its rim.
// Where they are is the world's own, so every stretch painted agrees with the next. ----
const ROW = 64;
const bulge = (y, s) => Math.sin(y * 0.011 + s) * 26 + Math.sin(y * 0.027 + s * 2) * 12;
function facesOf(L) {
  const low = (y) => Math.max(0, (y - L.GY + 320) / 320);
  return [
    { y0: L.GRAND.y + 24, l: (y) => L.PIERS[0].x - 150 + bulge(y, 1) - low(y) * 60, r: (y) => L.BRIDGE.x0 - 190 + bulge(y, 4) + low(y) * 60 },
    { y0: L.SNOW.y + 20, l: (y) => L.WIDTH - 140 + bulge(y, 2) - low(y) * 30, r: () => L.WIDTH + 60 },
    { y0: L.OWN.y + 20, l: () => -60, r: (y) => 112 + bulge(y, 3) * 0.7 + low(y) * 26 },
  ];
}
export function basinsOf(L) {
  const out = [];
  facesOf(L).forEach((f, q) => {
    for (let y = f.y0 + 98, n = q * 100; y < L.GY - 4; y += ROW, n++) {
      const x1 = f.r(y) + 26;
      for (let x = f.l(y) - 26 + hash(n, 1) * 70, k = 0; x < x1; k++) {
        const z = hash(n, k + 2);
        const w = z > 0.72 ? 150 + hash(k, n) * 60 : 58 + z * 92;
        const m = Math.max(f.l(y) + w * 0.3, Math.min(f.r(y) - w * 0.3, x + w / 2));
        if (hash(k + 7, n) > 0.26 && Math.abs(m - x - w / 2) < w * 0.5) out.push({ x: m, y: y + (hash(k, n + 5) - 0.5) * 44, w, h: 30 + w * (0.34 + hash(k + 3, n) * 0.16), s: n * 31 + k });
        x += w * (0.86 + hash(n + 9, k) * 0.4);
      }
    }
  });
  return out.sort((a, b) => a.y - b.y);
}
// the face they hang on: folds where water has run, soft bands, moss on the odd shoulder
function facePaint(P, L, ox, oy) {
  facesOf(L).forEach((f, q) => {
    if (f.y0 > oy + TILE || f.r(oy + TILE / 2) < ox - 60 || f.l(oy + TILE / 2) > ox + TILE + 60) return;
    const l = [];
    const r = [];
    for (let y = Math.max(f.y0, oy - 30); y <= Math.min(L.GY + 20, oy + TILE + 30); y += 10) {
      l.push([f.l(y) - ox, y - oy]);
      r.push([f.r(y) - ox, y - oy]);
    }
    if (l.length < 2) return;
    const b = poly([...l, ...r.reverse()]);
    P.detail(b, lin(f.l(oy) - ox, 0, f.r(oy) - ox, 0, [[0, '#fffaf2'], [0.35, '#fbf0e2'], [1, '#f1dfcd']]));
    for (let k = Math.floor((ox - 40) / 23); k < (ox + TILE + 40) / 23; k++) for (let j = Math.floor(oy / 190) - 1; j < (oy + TILE) / 190 + 1; j++) {
      const x = k * 23 + hash(k, j + q) * 16 - ox;
      const y = j * 190 + hash(j, k) * 110 - oy;
      const e = 60 + hash(k, j + 4) * 90;
      P.stroke([[x, y], [x + Math.sin(k) * 4, y + e * 0.5], [x + Math.sin(k * 2) * 5, y + e]], rgba((k + j) % 2 ? '#ffffff' : soft(R[3], 0.2), (k + j) % 2 ? 0.42 : 0.15), 2.4 + hash(k, 2) * 3, { clip: b });
    }
  });
}
function basin(P, b, ox, oy) {
  const x = b.x - ox;
  const y = b.y - oy;
  const h = b.w / 2;
  const pts = [[x - h, y], [x - h * 0.98, y + 10], [x - h * 0.74, y + b.h * 0.5], [x - h * 0.4, y + b.h * 0.86], [x, y + b.h], [x + h * 0.44, y + b.h * 0.84], [x + h * 0.76, y + b.h * 0.46], [x + h * 0.98, y + 9], [x + h, y]];
  const body = poly(cr(pts, true, 5));
  P.detail(body, lin(0, y - 4, 0, y + b.h, [[0, '#fffdf8'], [0.35, soft(R[1], 0.2)], [1, soft(R[2], 0.42)]]));
  // its folds, where the water ran
  for (let k = 0; k < 7; k++) {
    const u = -0.86 + (k + hash(b.s, k) * 0.7) * 0.27;
    const l = b.h * (0.35 + hash(k, b.s) * 0.5) * (1 - Math.abs(u) * 0.45);
    P.stroke([[x + u * h, y + 7], [x + u * h * 0.92, y + 7 + l * 0.5], [x + u * h * 0.8, y + 7 + l]], rgba(k % 2 ? '#ffffff' : soft(R[3], 0.2), k % 2 ? 0.5 : 0.2), k % 2 ? 2.6 : 2.2, { clip: body });
  }
  P.detail(poly(ribbon([[x - h, y + 12], [x, y + 22], [x + h, y + 12]], () => 11, { n: 6 })), rgba(soft(R[3], 0.3), 0.2), { clip: body, blur: 3 });
  if (hash(b.s, 9) > 0.55) for (let k = 0; k < 5; k++) {
    const u = -0.8 + hash(b.s, k + 20) * 1.6;
    const t = 9 + hash(k, b.s) * 9;
    P.detail(poly(ribbon([[x + u * h, y + 5], [x + u * h + 2, y + 5 + t * 0.6], [x + u * h, y + 5 + t]], (q) => 6 * (1 - q) + 1.4, { n: 4 })), soft(k % 2 ? '#a9d09a' : '#8fc096', 0.34));
  }
  // the rim, and the water standing in it
  const rim = new Path2D();
  const t = Math.min(8, 4 + b.w * 0.028);
  rim.ellipse(x, y, h, t, 0, 0, Math.PI * 2);
  P.detail(rim, soft('#ffffff', 0.1));
  const w = new Path2D();
  w.ellipse(x, y - 0.6, h - 5, t - 2.8, 0, 0, Math.PI * 2);
  P.detail(w, lin(x - h, 0, x + h, 0, [[0, soft(C.water[1], 0.3)], [0.5, soft(C.water[0], 0.1)], [1, soft(C.water[2], 0.45)]]));
}
const TILE = 260;
export function cliffPieces(L) {
  const all = basinsOf(L);
  const out = [];
  for (let x = -TILE; x < L.WIDTH + TILE; x += TILE) for (let y = 0; y < L.H; y += TILE) {
    const here = all.filter((b) => b.x + b.w / 2 > x - 4 && b.x - b.w / 2 < x + TILE + 4 && b.y + b.h > y - 4 && b.y - 10 < y + TILE + 4);
    if (!here.length && !facesOf(L).some((f) => f.y0 < y + TILE && f.l(y + 130) < x + TILE + 40 && f.r(y + 130) > x - 40)) continue;
    const pc = piece(`ss:b:cliff:${x}:${y}`, [0, 0, TILE, TILE], (P) => {
      facePaint(P, L, x, y);
      for (const b of here) basin(P, b, x, y);
      const cut = box(0, 0, TILE, TILE);
      for (const it of P.items) it.clip = it.clip ? [cut, it.clip] : cut;
    }, { lw: 0 });
    pc.plant = false;
    out.push({ x, y, x1: x + TILE, y1: y + TILE, pc });
  }
  return out;
}

// ---- a kerb of rounded limestone blocks: the edge you walk on over a tiled wall ----
export const kerbPiece = (w, h, s, open = 0) => piece(`ss:kerb:${w}:${h}:${s}:${open}`, [-5, -4, w + 5, h + 3], (P) => {
  let x = open ? -20 : -4;
  const end = open ? w + 20 : w + 4;
  for (let k = 0; x < end - 1; k++) {
    let b = Math.min(end, x + 40 + hash(s, k) * 34);
    if (end - b < 24) b = end;
    const c = mixHex(R[0], R[1], hash(k, s) * 0.7);
    const p = box(x + 0.4, -1, b - 0.4, h, 3.4);
    P.add(p, up(-1, h, [c, mixHex(R[0], R[1], 0.5), R[2]]), true);
    P.stroke([[x + 4, 1], [b - 5, 1]], rgba('#ffffff', 0.9), 1.2, { clip: p });
    // it's been wet a long time: a lime run at a joint
    if (hash(k + 9, s) > 0.5) P.detail(box(b - 12, h - 5, b - 4, h + 2, 3), rgba('#ffffff', 0.5), { clip: p });
    x = b;
  }
}, { out: INK, lw: 1.5 });
// the sill under a terrace's tiles, hung with lime drips (they never reach far)
export const sillPiece = (w, s) => piece(`ss:sill:${w}:${s}`, [-6, -3, w + 6, 24], (P) => {
  for (let x = 14 + hash(s, 1) * 20, k = 0; x < w - 14; x += 24 + hash(s, k) * 46, k++) {
    const l = 5 + hash(k, s + 1) * 11;
    const q = 4 + hash(k, s + 2) * 3;
    const p = poly(cr([[x - q - 2, 3], [x - q * 0.7, 6 + l * 0.4], [x - q * 0.36, 6 + l], [x + q * 0.36, 6 + l], [x + q * 0.7, 6 + l * 0.4], [x + q + 2, 3]], true, 4));
    P.add(p, up(4, 8 + l, [R[1], R[0], R[1]]));
  }
  const b = box(-4, 0, w + 4, 8, 3);
  P.add(b, up(0, 8, [R[1], R[2], R[3]]));
  P.stroke([[0, 1.6], [w, 1.6]], rgba('#ffffff', 0.7), 1, { clip: b });
}, { out: INK, lw: 1.5 });
// the corner stones either end of a tiled wall
export const quoinPiece = (h, s) => piece(`ss:quoin:${h}:${s}`, [-8, -2, 8, h + 2], (P) => {
  const n = Math.max(1, Math.round(h / 22));
  for (let k = 0; k < n; k++) {
    const y0 = (h * k) / n;
    const p = box(-6 - (k % 2), y0, 6 + (k % 2), (h * (k + 1)) / n - 0.4, 2.6);
    P.add(p, lin(-7, 0, 7, 0, [[0, R[0]], [0.5, mixHex(R[1], R[0], hash(k, s))], [1, R[2]]]));
  }
}, { out: INK, lw: 1.5 });

// ---- a bare ledge: a shelf of the same white stone, its underside hung with the pale curtains the drips have built ----
export const deepAt = (w, x) => 30 + 52 * Math.max(0, Math.min(1, x / w)) ** 1.5 + 5 * Math.sin(x * 0.05);
export const rockPiece = (w, s, snow = false) => piece(`ss:rock:${w}:${s}:${snow}`, [-14, -12, w + 4, 124], (P) => {
  // curtain by curtain along the underside, each a fat rounded hanging of its own width
  const low = [];
  const folds = [];
  for (let x = 4, k = 0; x < w + 30; k++) {
    const q = 20 + hash(k, s) * 34;
    const d = deepAt(w, x + q / 2) + (hash(s, k) - 0.5) * 26;
    low.push([x + q * 0.06, d - 12], [x + q * 0.28, d - 1], [x + q * 0.5, d + 2], [x + q * 0.74, d - 2], [x + q * 0.95, d - 13]);
    folds.push([x, q, d]);
    x += q;
  }
  const body = poly([[w + 30, -1], [4, -1], [-5, 3], [-9, 11], [-6, 19], ...cr(low, false, 4), [w + 30, 60]]);
  const c = snow ? ['#eef3fb', '#d3dcf0', '#a9b6d8', '#8a96c2'] : [R[0], mixHex(R[0], R[1], 0.7), mixHex(R[1], R[2], 0.6), R[3]];
  P.add(body, lin(0, 0, 0, 100, [[0, c[0]], [0.35, c[1]], [1, c[2]]]), true, { lineClip: box(-20, -20, w, 140) });
  for (const [x, q, d] of folds) {
    // each curtain is round: lit on its left, in shade where it meets the next
    P.detail(poly(ribbon([[x + q * 0.96, 12], [x + q * 0.97, d * 0.6], [x + q * 0.94, d - 6]], (u) => 2 + u * 6, { n: 5 })), rgba(c[3], 0.3), { clip: body });
    P.detail(poly(ribbon([[x + q * 0.3, 14], [x + q * 0.28, d * 0.6], [x + q * 0.34, d - 8]], (u) => 3 + u * q * 0.12, { n: 5 })), rgba('#ffffff', 0.55), { clip: body });
  }
  P.detail(poly(ribbon([[-8, 13], [w * 0.5, 14], [w + 8, 13]], () => 8, { n: 6 })), rgba(c[3], 0.26), { clip: body, blur: 2.5 });
  if (!snow) {
    const cap = [];
    for (let x = -9; x <= w + 12; x += 26) cap.push([x, 8 + hash(Math.round(x), s) * 4]);
    const top = poly([[w + 12, -1.4], [4, -1.4], [-8, 1.5], ...cr(cap, false, 5)]);
    P.add(top, up(-2, 11, ['#ffffff', R[0], R[1]]), true, { lineClip: box(-20, -20, w, 5) });
    // moss where the seeps are
    for (let x = 18 + hash(s, 3) * 40, k = 0; x < w - 20; x += 60 + hash(s, k) * 110, k++) for (let j = 0; j < 4; j++) {
      const t = 9 + hash(k, j + s) * 14;
      P.detail(poly(ribbon([[x + j * 6, 3], [x + j * 6 + 1, 3 + t * 0.6], [x + j * 6 - 1, 3 + t]], (q) => 7 * (1 - q) + 1.6, { n: 4 })), j % 2 ? '#a3cf95' : '#7fb98a', { clip: body });
    }
  } else {
    const cap = [];
    for (let x = -10; x <= w + 12; x += 17) cap.push([x, 11 + hash(Math.round(x), s) * 12]);
    const top = poly([[w + 12, -2], [10, -2], [-6, -1], [-12, 5], ...cr(cap, false, 4)]);
    P.add(top, up(-3, 22, [C.snow[0], C.snow[1], C.snow[2]]), true, { lc: C.snow[3], lineClip: box(-20, -20, w, 40) });
    for (let k = 0; k < w / 34; k++) P.detail(box(12 + k * 34 + hash(k, s) * 16, 3 + hash(s, k) * 4, 24 + k * 34 + hash(k, s) * 16, 4.4 + hash(s, k) * 4, 1), rgba('#ffffff', 0.9), { clip: top });
  }
}, { out: snow ? '#6f7aa6' : INK, lw: 1.6 });

// ---- the water in a bath ----
// behind who's in it: the back rim and the water's top (the surface is `h` over the floor)
export const FILL = {
  hot: ['#eafff8', '#9fe9dc', '#63cdc6'], grand: ['#f2fffa', '#aef0e0', '#6ad6cb'], deep: ['#c8f2ec', '#5cc0bf', '#2b8897'], foam: ['#ffffff', '#f6ecff', '#e2d6f4'],
};
export const rimPiece = (w, s) => piece(`ss:rim:${w}:${s}`, [-10, -26, w + 10, 2], (P) => {
  P.add(box(-7, -21, w + 7, 1, 6), up(-21, 0, [R[0], R[1], R[2]]));
  for (let x = 30 + hash(s) * 20; x < w; x += 42 + hash(s, x) * 20) P.stroke([[x, -20], [x + 1, -12]], rgba(R[3], 0.4), 1);
  P.stroke([[-2, -19], [w + 2, -19]], rgba('#ffffff', 0.9), 1.4);
}, { out: INK, lw: 1.5 });
// the near rim, tiled in the jade and gold that always stay warm (the bath's right behind them), in front of their feet
export const frontRimPiece = (w, how) => piece(`ss:front:${w}:${how}`, [-12, -8, w + 12, 12], (P) => {
  const cold = how === 'cold';
  const b = box(-8, -5, w + 8, 10, 4.5);
  P.add(b, up(-5, 10, [R[0], R[1], R[2]]));
  const n = Math.round((w + 6) / 6.6);
  const s = (w + 6) / n;
  for (let k = 0; k < n; k++) {
    const c = cold ? C.pale[k % 3] : [C.jade[1], C.jade[2], C.jade[1], C.gold[1]][k % 4];
    const x = -3 + k * s;
    P.detail(box(x + 0.4, 0.2, x + s - 0.4, 6.4, 1.2), mixHex(c, '#ffffff', hash(k, w) * 0.22));
    P.detail(box(x + 1, 0.8, x + s - 1, 1.8, 0.5), rgba('#ffffff', 0.55));
  }
  P.stroke([[-4, -3.2], [w + 4, -3.2]], rgba('#ffffff', 0.95), 1.5, { clip: b });
}, { out: INK, lw: 1.5 });
