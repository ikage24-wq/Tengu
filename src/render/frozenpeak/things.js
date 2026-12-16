// The big built things of Frozen Peak: the cannonball's splash, the lemonade and its pour, the slab the sunset is kept in,
// what you climb, the washing line's posts, the hatch, the two ways out and the fireworks. (What was left out for the
// holiday is in props.js, and comes with this.) Each piece stands with its foot on (0, 0); index.js puts it where the
// layout says and moves what moves.
import { piece, join } from '../bossart/kit.js';
import { iceWord } from './letters.js';
import { WOODLINE, propPieces } from './props.js';
import { rgba, mixHex, lin, rad, poly, ell, soft, curve, rng, clamp, box, sheen, CORAL, WOOD } from './paint.js';
import { slice } from './ice.js';

export * from './props.js';

// ---------- what's stopped in the blocks ----------
// the water a cannonball threw up: a bowl of it, its rim pulled out into five soft tongues leaning away, drops gone on
export const crownPiece = () => piece('fp:held:crown', [-92, -104, 92, 12], (P) => {
  const o = { lc: '#62a6bd', lw: 1.4 };
  const tips = [[-74, -44], [-47, -70], [-8, -84], [33, -74], [70, -50]];
  const feet = [[-60, -14], [-40, -24], [-17, -30], [11, -30], [37, -25], [58, -14]];
  // the far side of the bowl
  P.add(curve([[-56, 2], [-58, -22], [-40, -36], [-26, -26], [-14, -42], [4, -30], [18, -44], [32, -28], [46, -36], [56, -20], [56, 2]]), lin(0, -44, 0, 4, [[0, '#d8f5f2'], [1, '#6cc2cd']]), true, { ...o, lw: 1.1 });
  const pts = [[-50, 6], [-62, -2]];
  tips.forEach(([x, y], i) => {
    const [a, b] = [feet[i], feet[i + 1]];
    const l = (p, q, u) => p + (q - p) * u;
    pts.push(a, [l(a[0], x, 0.55) + 2, l(a[1], y, 0.5)], [x - 3.6, y + 5], [x - 1, y - 2], [x + 3.4, y + 4], [l(b[0], x, 0.55) - 2, l(b[1], y, 0.46)]);
  });
  pts.push(feet[5], [62, -2], [50, 6], [0, 11]);
  const b = curve(pts);
  P.add(b, lin(0, -84, 0, 10, [[0, '#ffffff'], [0.45, '#d3f5f1'], [1, '#7dced5']]), true, o);
  tips.forEach(([x, y], i) => {
    const m = [(feet[i][0] + feet[i + 1][0]) / 2, (feet[i][1] + feet[i + 1][1]) / 2];
    P.band(b, [[m[0], 2], [(m[0] + x) / 2, (m[1] + y) / 2 + 4], [x, y + 4]], (u) => 5.4 * (1 - u * 0.7), rgba('#ffffff', 0.75), { blur: 0.8 });
    P.band(b, [[m[0] + 8, 4], [(m[0] + x) / 2 + 5, (m[1] + y) / 2 + 8]], () => 3, rgba('#4fb0c4', 0.35), { blur: 1.2 });
    P.add(ell(x * 1.1, y - 13 - (i % 2) * 4, 3.4 - (i % 2), 4 - (i % 2)), '#e4fbf8', true, { ...o, lw: 1.1 });
    P.detail(ell(x * 1.1 - 1, y - 14 - (i % 2) * 4, 0.9, 1.1), '#ffffff');
  });
  // foam where it stands
  P.add(curve([[-66, 6], [-52, 2.6], [-34, 4.4], [-14, 1.8], [8, 4.2], [30, 2], [50, 4], [66, 6.4], [46, 9.4], [20, 8.4], [-6, 10.4], [-34, 8.6], [-54, 9.6]]), '#ffffff', false);
}, { out: '#62a6bd', lw: 1.4 });

// ---------- the lemonade ----------
export const GLASS = { w: 30, h: 92 };
export const glassPiece = () => piece('fp:glass', [-40, -118, 40, 4], (P) => {
  const { w, h } = GLASS;
  const o = { lc: '#8c7a9e', lw: 1.5 };
  P.stroke([[12, -20], [22, -h - 4], [34, -h - 20]], '#b0575a', 6.4);
  P.stroke([[12, -20], [22, -h - 4], [34, -h - 20]], '#fff6ea', 4.4);
  for (const [a, b] of [[[17, -56], [18.4, -66]], [[20, -80], [21.4, -90]], [[26.4, -105], [30, -112]]]) P.stroke([a, b], CORAL, 4.4);
  const g = soft([[-w, -h], [w, -h], [w - 5, 1], [-w + 5, 1]], 6);
  P.add(g, rgba('#f2fbff', 0.55), true, o);
  const drink = soft([[-w + 2.6, -h + 22], [w - 2.6, -h + 22], [w - 7, -3], [-w + 7, -3]], 5);
  P.detail(drink, lin(0, -h + 22, 0, 0, [[0, '#fff0a0'], [0.5, '#ffd95e'], [1, '#ffb84e']]), { clip: g });
  P.detail(ell(0, -h + 22, w - 3, 4), '#fff8cc', { clip: g });
  slice(P, g, -11, -h + 40, 11);
  for (const [x, y, a] of [[10, -34, 0.3], [-9, -22, -0.2]]) {
    const c = box(x - 9, y - 8, x + 9, y + 8, 4);
    P.detail(c, rgba('#ffffff', 0.5), { clip: g });
    P.stroke([[x - 5, y - 5 + a * 4], [x + 1, y - 5]], '#ffffff', 1.6);
  }
  sheen(P, g, [[-w + 7, -h + 6], [-w + 9, -h * 0.5], [-w + 12, -8]], 6, rgba('#ffffff', 0.8));
  P.stroke([[w - 5, -h + 10], [w - 9, -10]], rgba('#ffffff', 0.7), 1.5);
  P.detail(ell(0, -1, w, 2.8), '#ffffff');
}, { out: '#8c7a9e', lw: 1.5 });
// the jug, tipped over a heap of snow, its lip to the west
export const JUG_LIP = [-38, -42];
export const jugPiece = () => piece('fp:jug', [-48, -68, 44, 5], (P) => {
  const o = { lc: '#8c7a9e', lw: 1.6 };
  P.add(curve([[-34, 2], [-26, -9], [-8, -15], [14, -14], [32, -8], [40, 2]]), lin(0, -15, 0, 2, [[0, '#ffffff'], [1, '#cbdcf4']]), true, { lc: '#7f8cba', lw: 1.4 });
  // (its own frame: standing up, then turned about its middle)
  const a = -0.98;
  const q = (x, y) => [2 + x * Math.cos(a) - y * Math.sin(a), -34 + x * Math.sin(a) + y * Math.cos(a)];
  P.stroke([q(19, -18), q(33, -16), q(35, 2), q(30, 14), q(18, 14)], '#8c7a9e', 7);
  P.stroke([q(19, -18), q(33, -16), q(35, 2), q(30, 14), q(18, 14)], '#eef7ff', 4.2);
  const g = curve([q(-28, -31), q(-18, -27), q(0, -28), q(19, -28), q(18, -10), q(22, 12), q(18, 28), q(0, 30), q(-18, 28), q(-22, 12), q(-18, -10), q(-20, -22)]);
  P.add(g, rgba('#f2fbff', 0.62), true, o);
  // the lemonade lying level in it, run up to the lip
  P.detail(curve([[-44, -44], [-30, -47], [0, -44], [40, -42], [44, 6], [-30, 4], [-34, -26]]), lin(0, -46, 0, -8, [[0, '#fff0a0'], [0.5, '#ffd95e'], [1, '#ffbe54']]), { clip: g });
  slice(P, g, 0, -29, 10);
  sheen(P, g, [q(-12, -20), q(-14, 4), q(-11, 24)], 6, rgba('#ffffff', 0.75));
}, { out: '#8c7a9e', lw: 1.6 });
// the pour between them, in the map's own frame
export function pourLine(L) {
  const J = L.P.jug;
  const G = L.P.glass;
  const a = [J.x + JUG_LIP[0], J.y + JUG_LIP[1]];
  const b = [G.x + 4, G.y - GLASS.h + 22];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    pts.push([a[0] + dx * (1 - (1 - u) ** 1.7), a[1] - 10 * Math.sin(Math.PI * Math.min(1, u * 3)) * (u < 0.34 ? 1 : 0) + dy * u ** 1.5]);
  }
  return pts;
}
export const POUR_W = (u) => 11 - 4 * u + 2.5 * Math.sin(u * 9);
export const pourPiece = (L) => {
  const pts = pourLine(L);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return piece(`fp:pour:${L.id}`, [Math.min(...xs) - 20, Math.min(...ys) - 18, Math.max(...xs) + 18, Math.max(...ys) + 8], (P) => {
    const edge = (d) => pts.map(([x, y], i) => {
      const [x0, y0] = pts[Math.max(0, i - 1)];
      const [x1, y1] = pts[Math.min(pts.length - 1, i + 1)];
      const l = Math.hypot(x1 - x0, y1 - y0) || 1;
      const w = POUR_W(i / (pts.length - 1)) * d;
      return [x - ((y1 - y0) / l) * w, y + ((x1 - x0) / l) * w];
    });
    const s = curve([...edge(1), ...edge(-1).reverse()]);
    P.add(s, lin(xs.at(-1), 0, xs[0], 0, [[0, '#ffc95c'], [0.5, '#ffe07c'], [1, '#fff2b4']]), true, { lc: '#b98a3e', lw: 1.5 });
    P.band(s, edge(0.45), (u) => 3.4 * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), rgba('#ffffff', 0.75), { n: 2 });
    P.band(s, edge(-0.55), (u) => 3 * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), rgba('#f2a23e', 0.5), { n: 2 });
    for (const [u, d, r] of [[0.28, 22, 3.2], [0.4, 26, 2.2], [0.56, -24, 2.8], [0.72, -19, 2]]) {
      const [x, y] = pts[Math.round(u * 14)];
      P.add(ell(x + d * 0.7, y + d * 0.5, r, r * 1.1), '#ffe894', true, { lc: '#b98a3e', lw: 1 });
    }
  });
};

// ---------- the evening ----------
// the slab the sunset is kept in: its picture (the sun and the glitter on its sea go in live), then its glaze
export const SLAB = { w: 66, h: 124, sea: -44 };
const slabPath = (d = 0) => soft([[-SLAB.w + d, -SLAB.h + 12 + d], [-SLAB.w + 26, -SLAB.h + d], [SLAB.w - 20, -SLAB.h + 3 + d], [SLAB.w - d, -SLAB.h + 20], [SLAB.w - 2 - d, 2], [-SLAB.w + 3 + d, 2]], 16);
export const slabPicture = () => slabPath(6);
export const slabBack = () => piece('fp:slab', [-SLAB.w - 4, -SLAB.h - 5, SLAB.w + 4, 5], (P) => {
  P.add(slabPath(), lin(0, -SLAB.h, 0, 0, [[0, '#f3e9ff'], [0.5, '#f8d6e2'], [1, '#c8b0e4']]), true, { lc: '#7a5592', lw: 1.8 });
  const p = slabPath(6);
  P.detail(p, lin(0, -SLAB.h, 0, SLAB.sea, [[0, '#8f86d8'], [0.35, '#e59ac4'], [0.7, '#ffb48e'], [1, '#ffe3a0']]));
  for (const [x, y, w] of [[-30, -94, 22], [24, -104, 26], [34, -78, 17], [-18, -72, 14]]) P.detail(curve([[x - w, y + 2], [x - w * 0.4, y - 4], [x + w * 0.3, y - 3], [x + w, y + 2], [x + w * 0.2, y + 4], [x - w * 0.5, y + 4]]), rgba('#ffd7d0', 0.7), { clip: p, blur: 0.5 });
});
export const slabSea = () => piece('fp:slab:sea', [-SLAB.w - 4, SLAB.sea - 4, SLAB.w + 4, 5], (P) => {
  const p = slabPath(6);
  P.detail(poly([[-SLAB.w, SLAB.sea], [SLAB.w, SLAB.sea], [SLAB.w, 6], [-SLAB.w, 6]]), lin(0, SLAB.sea, 0, 0, [[0, '#ffb79a'], [0.25, '#d98ab8'], [1, '#7a70c8']]), { clip: p });
  P.stroke([[-SLAB.w, SLAB.sea], [SLAB.w, SLAB.sea]], rgba('#fff3cf', 0.8), 1.2, { clip: p });
});
export const slabGlaze = () => piece('fp:slab:glaze', [-SLAB.w - 4, -SLAB.h - 5, SLAB.w + 4, 5], (P) => {
  const p = slabPath();
  sheen(P, p, [[-20, -SLAB.h + 4], [-36, -70], [-54, -14]], 13, rgba('#ffffff', 0.34), { blur: 0.8 });
  sheen(P, p, [[-6, -SLAB.h + 6], [-18, -80], [-28, -46]], 4.4, rgba('#ffffff', 0.4), { blur: 0.5 });
  P.stroke([[SLAB.w - 5, -SLAB.h + 28], [SLAB.w - 6, -12]], rgba('#ffffff', 0.8), 2, { clip: p });
  P.detail(curve([[-SLAB.w + 2, -SLAB.h + 16], [-SLAB.w + 24, -SLAB.h + 1], [SLAB.w - 22, -SLAB.h + 3], [SLAB.w - 3, -SLAB.h + 20], [SLAB.w - 20, -SLAB.h + 12], [6, -SLAB.h + 9], [-SLAB.w + 26, -SLAB.h + 10]]), '#ffffff');
});

// ---------- what you climb ----------
// where the bulbs hang on a string of lights `h` long: [how far down, which side], one side and then the other
export const bulbsOf = (h) => {
  const out = [];
  for (let y = 14; y < h - 22; y += 36) out.push([y, out.length % 2 ? -1 : 1]);
  return out;
};
// A climb's art between its top and its foot, on x = 0 from 0 down to `h`.
export const climbPiece = (kind, h, k = 0) => piece(`fp:climb:${kind}:${h}:${k}`, [-18, -10, 18, h + 4], (P) => {
  if (kind === 'hose') {
    const pts = [];
    for (let y = -6; y <= h; y += 8) pts.push([Math.sin(y / 26) * 3, y]);
    P.stroke(pts, '#3e7f68', 8.4);
    P.stroke(pts, '#7fd0a0', 5.8);
    P.stroke(pts.map(([x, y]) => [x - 1.4, y]), '#c4f2cf', 1.7);
    // the loops it's knotted in, one to a hand
    for (let y = 18; y < h - 14; y += 26) {
      const x = Math.sin(y / 26) * 3;
      P.add(ell(x, y, 8, 4.6), '#7fd0a0', true, { lc: '#3e7f68', lw: 1.3 });
      P.detail(ell(x, y, 3.8, 1.5), '#3e7f68');
      P.detail(ell(x - 3, y - 2.4, 2.6, 0.9), '#dcf8e0');
    }
    P.add(curve([[-16, h + 2], [-13, h - 7], [0, h - 10], [13, h - 7], [16, h + 2], [0, h + 4]]), '#7fd0a0', true, { lc: '#3e7f68', lw: 1.4 });
    P.stroke([[-10, h - 3.6], [0, h - 5.4], [10, h - 3.6]], '#3e7f68', 1.3);
  } else if (kind === 'kite') {
    P.stroke([[0, -8], [0, h - 20], [-4, h]], '#9a6a94', 3);
    P.stroke([[0, -8], [0, h - 20], [-4, h]], '#fff8ee', 1.6);
    const C = ['#ff9fae', '#ffd87c', '#9fdcf0', '#c4a8f4'];
    let i = 0;
    for (let y = 16; y < h - 16; y += 24, i++) {
      const c = C[i % 4];
      const o = { lc: mixHex(c, '#6a3a72', 0.55), lw: 1.1 };
      P.add(curve([[0, y], [-10, y - 6], [-13, y], [-10, y + 6]]), c, true, o);
      P.add(curve([[0, y], [10, y - 6], [13, y], [10, y + 6]]), mixHex(c, '#ffffff', 0.25), true, o);
      P.add(ell(0, y, 3, 3), '#ffffff', true, o);
    }
  } else if (kind === 'lights') {
    const pts = [];
    for (let y = -6; y <= h - 4; y += 8) pts.push([Math.sin(y / 20 + k) * 4, y]);
    P.stroke(pts, '#54407e', 3.6);
    P.stroke(pts, '#8a74bc', 1.8);
    for (const [y, s] of bulbsOf(h)) {
      const x = Math.sin(y / 20 + k) * 4;
      P.add(box(x + s * 4 - 4, y - 2, x + s * 4 + 4, y + 2.6, 1.6), '#6f5aa4', true, { lc: '#54407e', lw: 1 });
      P.add(ell(x + s * 10, y + 2, 4.6, 5.2), '#ffe6a4', true, { lc: '#b5793e', lw: 1.1 });
      P.detail(ell(x + s * 8.8, y, 1.4, 1.7), '#ffffff');
    }
    const end = pts.at(-1);
    P.add(box(end[0] - 3.4, end[1] - 3, end[0] + 3.4, end[1] + 4, 2), '#6f5aa4', true, { lc: '#54407e', lw: 1 });
  } else {
    // a rocket's trail: one soft rope of smoke, widening on the way down, its gold still running up the middle of it
    const mid = [];
    for (let y = -6; y <= h - 8; y += 12) mid.push([Math.sin(y / 38 + k) * 3, y]);
    mid.push([0, h + 2]);
    const w = (y, s) => 6 + (y / h) * 4.4 + 1.5 * Math.sin(y / 11 + s * 2 + k);
    const b = curve([...mid.map(([x, y]) => [x - w(y, 0), y]), ...mid.slice().reverse().map(([x, y]) => [x + w(y, 1.3), y])]);
    P.add(b, lin(0, 0, 0, h, [[0, '#fff3dc'], [0.4, '#f6ebff'], [1, '#cfc4f6']]), true, { lc: '#7a6cc0', lw: 1.3 });
    P.band(b, mid.map(([x, y]) => [x + w(y, 1.3) * 0.62, y]), () => 4.6, rgba('#a596e6', 0.42), { n: 1, blur: 1.4 });
    P.band(b, mid, () => 4.2, '#ffe9b4', { n: 1, blur: 1.6 });
    P.band(b, mid, () => 1.8, '#fffdf2', { n: 1, blur: 0.5 });
    // where it left the ground: the smoke rolled out on the snow
    const foot = join(...[[-11, 4.6], [-4.6, 6.6], [4, 7], [11, 4.8]].map(([x, s]) => ell(x, h - s * 0.5 + 1, s, s * 0.8)));
    P.add(foot, lin(0, h - 8, 0, h + 3, [[0, '#f3ecff'], [1, '#d4caf6']]), true, { lc: '#7a6cc0', lw: 1.3 });
  }
}, { out: '#6f62b8', lw: 1.4 });

// ---------- the washing line ----------
export const postPiece = (h, top) => piece(`fp:post:${h}:${top ? 1 : 0}`, [-14, -h - 12, 14, 4], (P) => {
  const o = { lc: WOODLINE, lw: 1.4 };
  P.add(poly([[-3.4, 2], [3.4, 2], [2.6, -h - 6], [-2.6, -h - 6]]), lin(-4, 0, 4, 0, [[0, WOOD[0]], [1, WOOD[1]]]), true, o);
  P.add(box(-10, -h - 4, 10, -h + 1, 2), WOOD[0], true, o);
  P.detail(curve([[-11, -h - 3], [0, -h - 9], [11, -h - 3], [0, -h - 2]]), '#ffffff');
  P.detail(ell(0, 0, 9, 2.4), '#ffffff');
  if (top) P.add(ell(0, -h - 0.6, 3, 3), '#ffd86a', true, { lc: '#a8793a', lw: 1.1 });
});
// the trolley: a clothes peg big enough to hang from
export const trolleyPiece = () => piece('fp:trolley', [-8, -9, 8, 19], (P) => {
  const o = { lc: WOODLINE, lw: 1.3 };
  P.add(box(-5, -7, -0.4, 16, 2), WOOD[0], true, o);
  P.add(box(0.4, -7, 5, 16, 2), WOOD[1], true, o);
  P.add(ell(0, 3, 4.4, 2.6), '#e6ecfa', true, { lc: '#7f8cba', lw: 1.1 });
});

// ---------- the hatch ----------
export const HATCH = { w: 27, h: 9 };
export const hatchFrame = () => piece('fp:hatch', [-32, -12, 32, 12], (P) => {
  const o = { lc: '#a86a52', lw: 1.5 };
  P.detail(box(-23, -3, 23, 8, 3), lin(0, -3, 0, 8, [[0, '#fffbe0'], [1, '#ffd07c']]));
  P.add(poly([[-28, 2], [-25, -7], [-21, -7], [-21, 2]]), '#fff3dc', true, o);
  P.add(poly([[28, 2], [25, -7], [21, -7], [21, 2]]), '#fff3dc', true, o);
});
// its lid, hinged at (0, 0), lying out to the east
export const hatchLid = () => piece('fp:hatch:lid', [-4, -9, 50, 4], (P) => {
  const o = { lc: '#a86a52', lw: 1.5 };
  P.add(box(-1, -7, 47, 0, 3), lin(0, -7, 0, 0, [[0, '#ffc08a'], [1, '#f08a68']]), true, o);
  P.detail(box(5, -5.4, 21, -2, 1.4), '#fff2c4');
  P.detail(box(25, -5.4, 41, -2, 1.4), '#fff2c4');
  P.add(ell(0, -3, 2.8, 2.8), '#ffd86a', true, { lc: '#a8793a', lw: 1.1 });
});
// the broom that hooks it shut
export const broomPiece = () => piece('fp:broom', [-12, -44, 12, 40], (P) => {
  P.add(box(-1.7, -20, 1.7, 40, 1.4), WOOD[0], true, { lc: WOODLINE, lw: 1.2 });
  const b = curve([[-4, -18], [4, -18], [9, -38], [0, -42], [-9, -38]]);
  P.add(b, lin(0, -42, 0, -18, [[0, '#ffe3a0'], [1, '#f0b45e']]), true, { lc: '#a8743a', lw: 1.3 });
  for (const x of [-4, 0, 4]) P.stroke([[x * 0.5, -20], [x * 1.5, -37]], rgba('#b57a3a', 0.55), 1);
  P.stroke([[-5, -22], [5, -22]], '#f2708a', 2.6);
});

// ---------- the ways out ----------
// Serpent Springs: a beach windbreak with a doorway in it, the warm road going down between its poles.
export const springsDoor = () => piece('fp:door:springs', [-62, -120, 126, 5], (P) => {
  const o = { lc: '#8c6a72', lw: 1.6 };
  const inside = curve([[-30, 3], [-30, -62], [-18, -78], [4, -82], [26, -76], [36, -60], [36, 3]]);
  P.add(curve([[-48, 3], [-46, -66], [-30, -92], [4, -100], [38, -90], [52, -64], [54, 3]]), lin(0, -100, 0, 3, [[0, '#ffffff'], [0.5, '#dff3f2'], [1, '#a9dcdc']]), true, { lc: '#5b9aac', lw: 1.7 });
  P.add(inside, lin(0, -80, 0, 3, [[0, '#ffe6cc'], [0.5, '#f9c7b0'], [1, '#d59aa0']]), true, { lc: '#5b9aac', lw: 1.4 });
  // down it: steps of warm stone, a lantern, the springs' far glow
  P.glow(inside, 2, -40, 44, '#fff8e0', 0.95);
  for (const [y, w] of [[-4, 31], [-13, 25], [-21, 20], [-28, 15]]) P.detail(curve([[2 - w, y + 5], [2 - w, y - 1], [2, y - 3], [2 + w, y - 1], [2 + w, y + 5]]), mixHex('#e8b8a8', '#fff0dc', (-y) / 34), { clip: inside });
  // the windbreak's canvas either side, striped, frost along its top
  for (const [x0, x1, h0, h1] of [[-58, -34, 48, 56], [42, 62, 54, 48]]) {
    const c = poly([[x0, 2], [x0, -h0], [x1, -h1], [x1, 2]]);
    P.add(c, '#fff8ee', true, o);
    for (let k = 0; k < 3; k++) P.detail(box(x0 + 2 + k * 8, -70, x0 + 6 + k * 8, 4, 1), k % 2 ? '#8fd0da' : '#ff9d8c', { clip: c });
    P.detail(curve([[x0 - 1, -h0 + 3], [x0, -h0 - 3], [x1, -h1 - 3], [x1 + 1, -h1 + 3], [(x0 + x1) / 2, -(h0 + h1) / 2 + 5]]), '#ffffff');
  }
  for (const x of [-60, 64]) P.add(box(x - 2, -60, x + 2, 2, 1.6), WOOD[0], true, { lc: WOODLINE, lw: 1.2 });
  // its board, hung over the way out on the side you come from
  for (const x of [38, 108]) P.stroke([[x, -114], [x, -104]], '#8c6a72', 1.6);
  P.add(poly([[4, -117], [118, -117], [118, -113], [4, -113]]), WOOD[0], true, { lc: WOODLINE, lw: 1.2 });
  P.add(soft([[28, -107], [119, -107], [124, -97], [119, -87], [28, -87]], 5), lin(0, -107, 0, -87, [[0, '#ffffff'], [1, '#d9f2f0']]), true, { lc: '#5b9aac', lw: 1.5 });
  iceWord(P, 'SERPENT SPRINGS', 73, -92.4, 9.4, { c: '#2f8296', max: 84 });
  P.detail(curve([[28, -105], [60, -109], [100, -108.6], [120, -105], [100, -104], [60, -104.6]]), '#ffffff');
}, { out: '#8c6a72', lw: 1.6 });
// The Sky Garden: a ring of cloud with the garden's light in it, paper streamers at its foot.
export const skyDoor = () => piece('fp:door:sky', [-62, -118, 62, 6], (P) => {
  const r = rng(12);
  const at = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (-0.08 + (1.16 * i) / 14);
    const s = 11 + r() * 5;
    at.push([-Math.cos(a) * 37, -38 - Math.sin(a) * 38, s]);
  }
  const inner = curve([[-30, 3], [-31, -36], [-20, -62], [0, -70], [20, -62], [31, -36], [30, 3]]);
  P.add(join(...at.map(([x, y, s]) => ell(x, y, s, s * 0.94)), ell(-36, -6, 14, 10), ell(36, -6, 14, 10)), lin(0, -92, 0, 4, [[0, '#ffffff'], [0.5, '#f4f0ff'], [1, '#c7bff0']]), true, { lc: '#7a76c0', lw: 1.6 });
  P.detail(inner, lin(0, -70, 0, 3, [[0, '#a8dcff'], [0.5, '#dff4ff'], [1, '#fff8e6']]));
  P.glow(inner, 0, -34, 34, '#ffffff', 0.9);
  // the garden up there, a little way off: an island with a tree on it
  P.detail(curve([[-13, -36], [0, -39], [13, -36], [8, -28], [0, -23], [-8, -28]]), '#b7a3dc', { clip: inner });
  P.detail(curve([[-14, -36], [-4, -41], [8, -40], [14, -36], [0, -33.6]]), '#8fd6a0', { clip: inner });
  P.detail(ell(3, -46, 7, 6.4), '#a6e4b0', { clip: inner });
  P.detail(ell(0.6, -48, 2.6, 2), rgba('#ffffff', 0.6), { clip: inner });
  for (const [x, y, s] of at) P.stroke([0, 1, 2, 3, 4].map((k) => [x + Math.cos(0.7 + k * 0.4) * s * 0.7, y + Math.sin(0.7 + k * 0.4) * s * 0.64]), rgba('#a9a1e4', 0.55), 1.4);
  // its board
  P.add(box(-46, -112, 46, -92, 7), lin(0, -112, 0, -92, [[0, '#ffffff'], [1, '#e4e0ff']]), true, { lc: '#7a76c0', lw: 1.5 });
  iceWord(P, 'SKY GARDEN', 0, -97, 10.4, { c: '#6f6cc0', max: 80 });
}, { out: '#7a76c0', lw: 1.6 });

// ---------- the fireworks ----------
// One burst, stopped at its fullest: petals of sparks, each a soft streak bending over under its own weight to a round
// drop of light. (k: its colours; n petals, r their reach)
export const BURSTS = [['#ffe9a8', '#ffb35e', '#ff8a6a'], ['#ffe0ec', '#ff9fc4', '#e070b8'], ['#e2fff4', '#8fe8cc', '#4fc0c8'], ['#efe6ff', '#bda0ff', '#8a78ee'], ['#e4f6ff', '#94d4ff', '#6a9cf4']];
export const burstPiece = (k, R, n) => piece(`fp:burst:far:${k}:${R}:${n}`, [-R * 1.2, -R * 1.16, R * 1.2, R * 1.36], (P) => {
  const [hi, mid, low] = BURSTS[k];
  P.detail(ell(0, 0, R * 1.1, R * 1.1), rad(0, 0, R * 1.1, [[0, rgba(mid, 0.42)], [0.5, rgba(low, 0.16)], [1, rgba(low, 0)]]));
  // a streak is thickest two thirds of the way out, then runs out to nothing: no round drops on the ends
  const ring = (m, r0, r1, w, a0, c) => {
    for (let i = 0; i < m; i++) {
      const a = a0 + (i / m) * Math.PI * 2;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const pts = [];
      for (let q = 0; q <= 8; q++) {
        const u = q / 8;
        const l = r0 + (r1 - r0) * u;
        pts.push([dx * l, dy * l + R * 0.2 * u * u]);
      }
      P.band(null, pts, (u) => w * (u < 0.68 ? 0.2 + 0.8 * (u / 0.68) ** 1.4 : Math.max(0.06, 1 - ((u - 0.68) / 0.32) ** 2)), lin(dx * r0, dy * r0, dx * r1, dy * r1, [[0, rgba(hi, 0.1)], [0.45, rgba(c, 0.85)], [0.75, hi], [1, rgba(c, 0.9)]]), { n: 4 });
    }
  };
  ring(n, R * 0.2, R, 5, 0.1, mid);
  ring(n, R * 0.12, R * 0.6, 3.6, 0.1 + Math.PI / n, low);
  P.detail(ell(0, 0, R * 0.2, R * 0.2), rad(0, 0, R * 0.2, [[0, '#ffffff'], [0.35, rgba('#ffffff', 0.8)], [1, rgba(hi, 0)]]));
});

export const thingPieces = (L) => [
  ...propPieces(L), crownPiece(), glassPiece(), jugPiece(), pourPiece(L), slabBack(), slabSea(), slabGlaze(), ...['hose', 'kite', 'lights', 'trail'].map((k) => climbPiece(k, 240)), postPiece(47, true), trolleyPiece(),
  hatchFrame(), hatchLid(), broomPiece(), springsDoor(), skyDoor(), ...BURSTS.map((_, k) => burstPiece(k, 60, 16)),
];
