// The cliff itself: the white limestone the springs have laid down, basin under basin; the kerbs of the tiled terraces;
// the bare ledges in the east; the snow the falls come from; and the water in every bath.
import { piece } from '../bossart/kit.js';
import { C, INK, LW, hash, box, ell, up, round, leaf, poly, cr, lin, rgba, mixHex, ribbon } from './paint.js';

const R = C.rock;
const STONE = { out: INK.stone, lw: LW };
const soft = (c, k) => mixHex(c, '#eef1ea', k);

// ---- the cliff behind: a soft white face with basins of every size hung on it, each with threads of water over its rim.
// Where they are is the world's own, so every stretch painted agrees with the next. ----
const ROW = 104;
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
        const w = z > 0.5 ? 190 + hash(k, n) * 90 : 110 + z * 120;
        const m = Math.max(f.l(y) + w * 0.3, Math.min(f.r(y) - w * 0.3, x + w / 2));
        if (hash(k + 7, n) > 0.2 && Math.abs(m - x - w / 2) < w * 0.5) out.push({ x: m, y: y + (hash(k, n + 5) - 0.5) * 44, w, h: 46 + w * (0.26 + hash(k + 3, n) * 0.12), s: n * 31 + k, q });
        x += w * (0.86 + hash(n + 9, k) * 0.4);
      }
    }
  });
  return out.sort((a, b) => a.y - b.y);
}
const faceFill = (f, ox, oy) => lin(f.l(oy) - ox, 0, f.r(oy) - ox, 0, [[0, '#fdf3e6'], [0.35, '#f6e7d6'], [1, '#e8d2bf']]);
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
    P.detail(b, faceFill(f, ox, oy));
    // wide soft folds, lit on their left
    for (let k = Math.floor((ox - 90) / 74); k < (ox + TILE + 90) / 74; k++) {
      const x = k * 74 + hash(k, q) * 34 - ox;
      const line = [];
      for (let y = -20; y <= TILE + 20; y += 40) line.push([x + Math.sin((y + oy) * 0.012 + k) * 13, y]);
      P.detail(poly(ribbon(line, () => 26, { n: 3, caps: false })), rgba('#ffffff', 0.34), { clip: b, blur: 8 });
      P.detail(poly(ribbon(line.map(([a, c]) => [a + 25, c]), () => 22, { n: 3, caps: false })), rgba(R[2], 0.3), { clip: b, blur: 8 });
    }
  });
}
const under = (x, y, h, d) => cr([[x + h, y], [x + h * 0.97, y + d * 0.34], [x + h * 0.8, y + d * 0.8], [x + h * 0.3, y + d * 1.14], [x - h * 0.34, y + d * 1.08], [x - h * 0.82, y + d * 0.8], [x - h * 0.97, y + d * 0.34], [x - h, y]], false, 6);
const bowl = (b, ox, oy) => poly(under(b.x - ox, b.y - oy, b.w / 2, b.h));
// a basin the water has built out of the face: a scalloped lip, its front running down into the rock it grew from
function basin(P, b, ox, oy) {
  const x = b.x - ox;
  const y = b.y - oy;
  const h = b.w / 2;
  const n = Math.max(3, Math.round(b.w / 44));
  const lip = [];
  for (let k = 0; k <= n * 2; k++) {
    const u = (k / (n * 2)) * 2 - 1;
    lip.push([x + u * h, y + Math.sqrt(Math.max(0, 1 - u * u)) * 9 + (k % 2 ? 2.4 : 0)]);
  }
  const front = cr(lip, false, 5);
  const low = under(x, y, h, b.h);
  const body = poly([...front, ...low]);
  P.detail(body, lin(0, y, 0, y + b.h * 1.14, [[0, '#fffaf2'], [0.2, '#faeddd'], [0.55, rgba('#efdcca', 0.75)], [1, rgba('#e8d2bf', 0)]]));
  // its front falls in soft pleats, deepest near the lip, gone before its foot
  for (let k = 0; k < n; k++) {
    const u = ((k + 0.1 + hash(k, b.s) * 0.5) / n) * 2 - 1;
    const len = b.h * (0.5 + hash(b.s, k) * 0.3) * (1 - u * u * 0.5);
    P.detail(poly(ribbon([[x + u * h * 0.95, y + 9], [x + u * h * 0.92, y + len * 0.5], [x + u * h * 0.86, y + len]], (q) => 13 * (1 - q) + 0.5, { n: 5 })), rgba('#cfae9e', 0.2), { clip: body, blur: 5 });
  }
  // the water standing in it, full to the lip
  const back = cr([[x + h, y], [x + h * 0.6, y - 4.4], [x, y - 6], [x - h * 0.6, y - 4.4], [x - h, y]], false, 6);
  P.detail(poly([...front, ...back]), '#fffefa');
  P.detail(poly([...front.map(([a, c]) => [x + (a - x) * 0.955, y + (c - y) * 0.6 - 0.6]), ...back.map(([a, c]) => [x + (a - x) * 0.955, y + (c - y) * 0.6])]), lin(x - h, 0, x + h, 0, [[0, soft(C.water[1], 0.34)], [0.45, soft(C.water[0], 0.1)], [1, soft(C.water[2], 0.44)]]));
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
      // (one that reaches out past the face has its own solid rock under it, in the face's colour)
      for (const b of here) {
        const f = facesOf(L)[b.q];
        if (b.x - b.w / 2 < f.l(b.y + 40) || b.x + b.w / 2 > f.r(b.y + 40)) P.detail(bowl(b, x, y), faceFill(f, x, y));
      }
      for (const b of here) basin(P, b, x, y);
      const cut = box(0, 0, TILE, TILE);
      for (const it of P.items) it.clip = it.clip ? [cut, it.clip] : cut;
    }, { lw: 0 });
    pc.plant = false;
    out.push({ x, y, x1: x + TILE, y1: y + TILE, pc });
  }
  return out;
}

// ---- the edge you walk on over a tiled wall: long worn stones, their joints almost gone ----
export const kerbPiece = (w, h, s, open = 0) => piece(`ss:kerb:${w}:${h}:${s}:${open}`, [-5, -4, w + 5, h + 3], (P) => {
  const b = open ? box(-20, -1, w + 20, h) : box(-5, -1, w + 5, h, 4.5);
  P.add(b, up(-1, h, ['#fffdf8', R[0], R[2]]));
  P.detail(box(-20, 0.2, w + 20, 2), rgba('#ffffff', 0.9), { clip: b });
  for (let x = 60 + hash(s, 1) * 70, k = 0; x < w - 24; x += 92 + hash(s, k + 2) * 70, k++) {
    P.detail(box(x - 0.6, 1.4, x + 0.6, h, 0.6), rgba(R[3], 0.5), { clip: b });
    P.detail(box(x + 0.6, 1.4, x + 2.4, h, 0.6), rgba('#ffffff', 0.5), { clip: b });
    P.detail(box(x - 26, -1, x, h), lin(x - 26, 0, x, 0, [[0, rgba(R[2], 0)], [1, rgba(R[2], 0.3)]]), { clip: b });
  }
}, STONE);
// the sill under a terrace's tiles: one rounded moulding, and the shade it throws under itself
export const sillPiece = (w, s) => piece(`ss:sill:${w}:${s}`, [-6, -3, w + 6, 12], (P) => {
  const b = box(-5, 0, w + 5, 9, 4.5);
  P.add(b, up(0, 9, [R[0], R[1], R[2]]));
  P.detail(box(-2, 1.2, w + 2, 2.8, 0.8), rgba('#ffffff', 0.75), { clip: b });
}, STONE);
// the smooth post either end of a tiled wall
export const quoinPiece = (h, s) => piece(`ss:quoin:${h}:${s}`, [-9, -2, 9, h + 2], (P) => {
  const b = box(-6.4, -1, 6.4, h + 1, 3);
  P.add(b, round(-6.4, 6.4, ['#fffdf8', R[0], R[2]]));
}, STONE);

// ---- a bare ledge: a shelf of the same white stone, its underside hung with the pale curtains the drips have built ----
export const deepAt = (w, x) => 30 + 52 * Math.max(0, Math.min(1, x / w)) ** 1.5 + 5 * Math.sin(x * 0.05);
export const rockPiece = (w, s, snow = false) => piece(`ss:rock:${w}:${s}:${snow}`, [-14, -12, w + 4, 124], (P) => {
  // the rock under it: a few broad soft swells, deeper toward the cliff it grows out of
  const low = [];
  const folds = [];
  for (let x = -2, k = 0; x < w + 40; k++) {
    const q = 66 + hash(k, s) * 58;
    const d = deepAt(w, x + q / 2) + (hash(s, k) - 0.5) * 16;
    low.push([x + q * 0.14, d - 5], [x + q * 0.5, d + 2], [x + q * 0.86, d - 4]);
    folds.push([x, q, d]);
    x += q;
  }
  const body = poly([[w + 30, -1], ...cr([[12, -1], [1, 0], [-6, 4], [-8.6, 11], [-6, 19], ...low], false, 7), [w + 40, 60]]);
  const c = snow ? ['#f4f7fd', '#dbe4f4', '#bccae6', '#9aa9d0'] : ['#fffaf2', '#f7e9d9', '#e6cfbd', '#c8a596'];
  P.add(body, lin(0, 0, 0, 96, [[0, c[0]], [0.4, c[1]], [1, c[2]]]), true, { lineClip: box(-20, -20, w, 140) });
  for (const [x, q, d] of folds) {
    P.detail(poly(ribbon([[x + q * 0.96, 14], [x + q, d * 0.6], [x + q * 0.96, d + 2]], (u) => 5 + u * 12, { n: 5 })), rgba(c[3], 0.24), { clip: body, blur: 6 });
    P.detail(poly(ribbon([[x + q * 0.36, 12], [x + q * 0.34, d * 0.5], [x + q * 0.4, d - 10]], (u) => 8 + u * q * 0.12, { n: 5 })), rgba('#ffffff', 0.5), { clip: body, blur: 6 });
  }
  P.detail(poly(ribbon([[-8, 14], [w * 0.5, 15], [w + 8, 14]], () => 8, { n: 6 })), rgba(c[3], 0.24), { clip: body, blur: 3 });
  if (!snow) {
    const cap = [];
    for (let x = -9; x <= w + 12; x += 26) cap.push([x, 8 + hash(Math.round(x), s) * 4]);
    const top = poly([[w + 12, -1.4], [4, -1.4], [-8, 1.5], ...cr(cap, false, 5)]);
    P.detail(top, up(-2, 11, ['#ffffff', R[0], R[1]]), { clip: body });
    // something green has rooted in its edge, in one or two places, and hangs over
    for (const [x, n] of [[w * (0.2 + hash(s, 3) * 0.16), 9], ...(w > 260 ? [[w * (0.64 + hash(s, 4) * 0.2), 6]] : [])]) {
      for (let j = 0; j < 2; j++) for (let k = 0; k < n; k++) {
        const u = (k + 0.5 + j * 0.4) / n - 0.5;
        const l = 6 + 11 * (1 - u * u * 3.2) * (0.45 + hash(k, s + j * 7) * 0.75);
        leaf(P, x + u * n * 4.6, 4 + (j ? 0 : 6 * (1 - u * u * 3)) + hash(s, k + j) * 2, l, Math.PI / 2 - u * 1.1 + (hash(k + 5, s) - 0.5) * 0.5, j ? ['#c4e2a8', '#97c993', '#74ae8b'] : ['#8fc48f', '#74ae8b', '#5f9c80']);
      }
    }
  } else {
    const cap = [];
    for (let x = -10; x <= w + 12; x += 34) cap.push([x, 12 + hash(Math.round(x), s) * 9]);
    const top = poly([[w + 12, -2], [10, -2], [-6, -1], [-12, 5], ...cr(cap, false, 4)]);
    P.detail(top, up(-3, 22, [C.snow[0], C.snow[1], C.snow[2]]), { clip: body });
    P.detail(poly(ribbon([[4, 2.4], [w * 0.5, 2], [w, 2.4]], () => 2.6, { n: 6 })), rgba('#ffffff', 0.95), { clip: top, blur: 0.8 });
  }
}, { out: snow ? INK.snow : INK.stone, lw: LW });

// ---- the water in a bath ----
// behind who's in it: the back rim and the water's top (the surface is `h` over the floor)
export const FILL = {
  hot: ['#eafff8', '#9fe9dc', '#63cdc6'], grand: ['#f2fffa', '#aef0e0', '#6ad6cb'], deep: ['#c8f2ec', '#5cc0bf', '#2b8897'], foam: ['#ffffff', '#f6ecff', '#e2d6f4'],
};
export const rimPiece = (w, s) => piece(`ss:rim:${w}:${s}`, [-10, -26, w + 10, 2], (P) => {
  const b = box(-7, -21, w + 7, 1, 6);
  P.add(b, up(-21, 0, ['#fffdf8', R[0], R[2]]));
  P.detail(box(-3, -19.6, w + 3, -18, 0.8), rgba('#ffffff', 0.9), { clip: b });
}, STONE);
// the near rim, tiled in the jade and gold that always stay warm (the bath's right behind them), in front of their feet
export const frontRimPiece = (w, how) => piece(`ss:front:${w}:${how}`, [-12, -8, w + 12, 12], (P) => {
  const cold = how === 'cold';
  const b = box(-8, -5, w + 8, 10, 4.8);
  P.add(b, up(-5, 10, ['#fffdf8', R[0], R[2]]));
  // one band let into it, jade with a gold tile now and then
  const n = Math.round((w + 4) / 12);
  const s = (w + 4) / n;
  const [a, m, g] = cold ? [C.pale[2], C.pale[1], C.pale[0]] : [C.jade[1], mixHex(C.jade[1], C.jade[0], 0.5), C.gold[1]];
  for (let k = 0; k < n; k++) {
    const x = -2 + k * s;
    P.detail(box(x + 0.5, 0.4, x + s - 0.5, 6.4, 1.8), k % 5 === 2 ? g : mixHex(a, m, hash(k, w)));
  }
  P.detail(box(-2, 0.6, w + 2, 2.2, 0.8), rgba('#ffffff', 0.36), { clip: b });
  P.detail(box(-4, -4, w + 4, -2.4, 0.8), rgba('#ffffff', 0.9), { clip: b });
}, STONE);

// the rock the Rose Grotto is in: the falls land on its back and run off both shoulders. `BACKLINE` is its outline from
// the middle of its top down its right side (and, mirrored, its left), measured from its foot.
export const BACKLINE = cr([[0, -206], [34, -203], [68, -188], [91, -158], [101, -112], [104, -60], [108, 6]], false, 8);
export const grottoRockPiece = () => {
  const pc = piece('ss:grottorock', [-122, -220, 122, 10], (P) => {
    const b = poly([...BACKLINE.slice().reverse(), ...BACKLINE.map(([x, y]) => [-x, y])]);
    P.add(b, lin(-100, -160, 100, 0, [[0, '#fff8ee'], [0.4, '#f3e2d2'], [1, '#d9bdb0']]));
    for (const [pts, w] of [[[[-64, -184], [-78, -120], [-74, -50], [-84, 10]], 15], [[[-22, -206], [-34, -170], [-30, -140]], 12], [[[48, -198], [58, -150], [70, -90], [66, 10]], 14]]) {
      P.detail(poly(ribbon(pts.map(([x, y]) => [x + 16, y]), (u) => w * (0.5 + u * 0.6), { n: 8 })), rgba('#c09a96', 0.3), { clip: b, blur: 7 });
      P.detail(poly(ribbon(pts, (u) => w * (0.5 + u * 0.5), { n: 8 })), rgba('#ffffff', 0.5), { clip: b, blur: 6 });
    }
    // the door's own shade on it
    P.detail(ell(6, -52, 64, 78), rgba('#a57a86', 0.3), { clip: b, blur: 12 });
  }, STONE);
  pc.plant = false;
  return pc;
};
