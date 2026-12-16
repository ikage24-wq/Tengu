// What's painted behind the harbor: cloud banks, two headlands, and one way of drawing a ship (hull, masts, hung and furled
// canvas, rigging) used for the big ones moored behind the street and, small, for the ones out on the water.
// Nothing here has an outline and nobody is in it: it is there to be looked past (2026-12-16).
import { piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, clamp, ribbon } from '../bossart/kit.js';
import { TAR, PAINTS, hash, rect } from './paint.js';

const HAZE = '#f2cfd4';
export const haze = (c, k) => mixHex(c, HAZE, k);

// ---------- the sky ----------
// a heap of fair-weather cloud: many round puffs, small at the ends and big in the middle, each lit from the upper left,
// the foot melting into the warm air
const bank = (P, x, y, w, h, seed, a = 1) => {
  const N = 11;
  const puffs = Array.from({ length: N }, (_, k) => {
    const u = (k + 0.5) / N;
    const e = Math.sin(Math.PI * u) ** 0.8 * (0.62 + 0.5 * hash(seed + k * 1.7));
    const r = (w / N) * (0.5 + 0.95 * e);
    return [x + (u - 0.5) * (w - r * 1.6), y - Math.max(0, h * e - r), r];
  });
  const [l, r1] = [Math.min(...puffs.map(([cx, , r]) => cx - r)), Math.max(...puffs.map(([cx, , r]) => cx + r))];
  const top = [];
  for (let k = 0; k <= 160; k++) {
    const px = lerp(l, r1, k / 160);
    let t = y;
    for (const [cx, cy, r] of puffs) { const d = (px - cx) / r; if (Math.abs(d) < 1) t = Math.min(t, cy - r * Math.sqrt(1 - d * d)); }
    top.push([px, t]);
  }
  const b = poly([...top, [r1, y + 1], [l, y + 1]]);
  P.detail(b, lin(0, y - h, 0, y, [[0, rgba('#fffaf6', 0.95 * a)], [0.4, rgba('#ffe6e6', 0.8 * a)], [0.75, rgba('#f8cede', 0.4 * a)], [1, rgba('#f4c4dc', 0)]]), { blur: 0.8 });
  for (const [cx, cy, r] of puffs) {
    P.detail(ell(cx + r * 0.3, cy + r * 0.2, r, r * 0.9), rad(cx + r * 0.3, cy + r * 0.3, r, [[0, rgba('#d8a8d8', 0.3 * a)], [0.6, rgba('#d8a8d8', 0.16 * a)], [1, rgba('#d8a8d8', 0)]]), { clip: b });
    P.detail(ell(cx - r * 0.24, cy - r * 0.4, r * 0.7, r * 0.56), rad(cx - r * 0.24, cy - r * 0.4, r * 0.7, [[0, rgba('#ffffff', 0.6 * a * clamp(r / (w / N) - 0.75, 0, 1))], [1, rgba('#ffffff', 0)]]), { clip: b });
  }
};
export const sky = (w, h) => piece(`hb:sky2:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h * 0.66, [[0, '#7ea4e6'], [0.3, '#b4b2ec'], [0.56, '#f0c0d8'], [0.78, '#ffd6bc'], [1, '#ffeccc']]));
  // high up, a few long brushed wisps
  for (let k = 0; k < 6; k++) {
    const x = w * (0.04 + k * 0.19 + 0.08 * hash(k));
    const y = h * (0.04 + 0.13 * hash(k * 2.9 + 1));
    const l = 70 + 90 * hash(k * 3.7);
    P.detail(poly(ribbon(cr([[x - l, y + 5], [x - l * 0.3, y], [x + l * 0.4, y + 1.6], [x + l, y - 4]], false, 9), (u) => 5 * Math.sin(Math.PI * u) ** 1.4 + 0.2, { n: 1 })), rgba('#ffffff', 0.34), { blur: 1.6 });
  }
  // lower, banks of it standing over the sea, the far ones small
  for (const [u, v, s, a] of [[0.12, 0.4, 0.7, 0.5], [0.47, 0.4, 0.56, 0.45], [0.86, 0.4, 0.7, 0.5], [0.3, 0.33, 1, 0.85], [0.79, 0.28, 1.12, 0.9]]) bank(P, w * u, h * v, 150 * s, 44 * s, u * 37 + 2, a);
}, { lw: 0 });

// ---------- the headlands ----------
export const COTTAGE = 0.17;
export const landAt = (u) => {
  const west = Math.max(0, 1 - u / 0.36);
  const east = Math.max(0, (u - 0.62) / 0.38);
  return 34 * Math.sin(west * 1.5) + 4 * Math.sin(u * 46) * Math.min(1, west * 6) + 40 * Math.sin(east * 1.5) + 4 * Math.sin(u * 39) * Math.min(1, east * 6);
};
export const lands = (w) => piece(`hb:lands2:${w}:far`, [-4, -74, w + 4, 4], (P) => {
  const ridge = (k, dy, u0, u1) => {
    const o = [];
    for (let x = u0 * w; x <= u1 * w; x += 5) o.push([x, 0.5 - Math.max(0, landAt(x / w) * k + dy * Math.min(1, landAt(x / w) / 12))]);
    return o;
  };
  // the Clover Hills side: one hill behind another, each paler, hedges running over them
  const west = ridge(1, 0, 0, 0.37);
  const hb = poly([[0, 1], ...west, [0.37 * w, 1]]);
  P.detail(hb, lin(0, -38, 0, 0, [[0, haze('#cfe09a', 0.3)], [0.6, haze('#b4d49c', 0.4)], [1, haze('#e8dcb0', 0.5)]]));
  for (let k = 0; k < 7; k++) {
    const u = 0.02 + 0.042 * k;
    const y = -landAt(u);
    P.detail(poly(ribbon(cr([[u * w - 4, y + 1], [u * w + 12, y + 9], [u * w + 16, y + 19], [u * w + 34, y + 30]], false, 8), (q) => 1 + 1.6 * q, { n: 1 })), rgba(haze('#7cb48c', 0.3), 0.6), { clip: hb });
    P.detail(poly(cr([[u * w + 2, y + 5], [u * w + 22, y + 3], [u * w + 34, y + 14], [u * w + 17, y + 16]], true, 6)), rgba(['#fbe49c', '#f4c4c0', '#d4ecb0'][k % 3], 0.4), { clip: hb, blur: 1 });
  }
  const fore = [];
  for (let x = 0; x <= 0.34 * w; x += 5) { const u = x / w; fore.push([x, 0.5 - 13 * Math.sin(Math.min(1, (0.34 - u) / 0.2) * 1.5) * (0.75 + 0.25 * Math.sin(u * 30 + 1))]); }
  P.detail(poly([[0, 1], ...fore, [0.34 * w, 1]]), lin(0, -14, 0, 0, [[0, haze('#a8cc94', 0.28)], [1, haze('#dcd8ac', 0.45)]]));
  // one house up there, with its light on
  const [cx, cy] = [COTTAGE * w, -landAt(COTTAGE)];
  P.detail(poly([[cx - 5, cy + 3], [cx - 5, cy - 4], [cx + 4, cy - 4], [cx + 4, cy + 3]]), lin(cx - 5, 0, cx + 4, 0, [[0, '#fff6ea'], [1, '#ecd0d4']]));
  P.detail(poly([[cx - 6.6, cy - 3.4], [cx - 3.6, cy - 8.6], [cx + 3, cy - 8.6], [cx + 5.6, cy - 3.4]]), lin(0, cy - 9, 0, cy - 3, [[0, '#f0b0a4'], [1, '#d88c94']]));
  P.detail(rect(cx + 1.4, cy - 11, 1.8, 4), '#c890a0');
  P.detail(rect(cx - 1.6, cy - 1.6, 2, 2.4), '#ffe08c');
  // the Mossy Woods side: a wood, not a row of trees; crown behind crown, the light on the sea side
  for (const [k, dy, c0, c1, hz, sz, o] of [[1, 11, '#8cbcaa', '#78a8a4', 0.46, 8, 3], [0.8, 6, '#7cb09c', '#64988f', 0.36, 9, 11], [0.5, 4, '#70a890', '#588c84', 0.27, 10, 23]]) {
    const crowns = [];
    for (let x = 0.63 * w; x < w + 12; x += sz * (0.9 + 0.5 * hash(x + o))) crowns.push([x, sz * (0.8 + 0.6 * hash(x * 1.3 + o))]);
    const base = (x) => Math.max(0, landAt(x / w) * k) + dy * clamp((x / w - 0.63) / 0.05, 0, 1);
    const line = [];
    for (let x = 0.62 * w; x <= w + 4; x += 1.5) {
      let up = base(x) * 0.8;
      for (const [cx2, r] of crowns) { const d = (x - cx2) / r; if (Math.abs(d) < 1) up = Math.max(up, base(cx2) * 0.82 + r * 0.8 * Math.sqrt(1 - d * d) * clamp((cx2 / w - 0.63) / 0.04, 0.15, 1)); }
      line.push([x, 0.5 - up]);
    }
    const wood = poly([[0.62 * w, 1], ...line, [w + 4, 1]]);
    P.detail(wood, lin(0, -50 * k - dy, 0, 0, [[0, haze(c0, hz)], [1, haze(c1, hz + 0.08)]]));
    for (const [cx2, r] of crowns) P.detail(ell(cx2 - r * 0.3, 0.5 - base(cx2) * 0.82 - r * 0.42, r * 0.55, r * 0.34, -0.3), rgba('#fff0cc', 0.24), { clip: wood, blur: 1.2 });
  }
  P.detail(rect(0, -10, w, 11), lin(0, -10, 0, 1, [[0, rgba('#ffeccc', 0)], [1, rgba('#ffeccc', 0.7)]]));
}, { lw: 0 });

// ---------- a ship ----------
// Bow to the right, (0, 0) her waterline amidships, about 250 long at K 1. `q` how far into the haze; `masts` [x, height];
// `loose(i, j)` whether that yard's sail hangs or is furled; `C` her new paint.
const HULL = [[-121, -80], [-92, -75], [-88, -62], [-56, -57], [-51, -47], [-10, -42.5], [40, -45], [62, -50], [66, -59], [104, -66], [112, -61], [107, -42], [98, -18], [90, 6], [-104, 6], [-113, -18], [-119, -40], [-127, -66]];
const ship = (P, { K = 1, f = 1, q = 0.6, C, masts, loose, fine = true, seed = 1 }) => {
  const D = (c, k = q) => haze(c, k);
  const m = (p) => p.map(([x, y]) => [x * K * f, y * K]);
  const T = [D(TAR[0]), D(TAR[1]), D(TAR[2]), D(TAR[3])];
  const rope = rgba(T[2], fine ? 0.5 : 0.6);
  const across = (a, b, s) => lin(Math.min(a * f, b * f) * K, 0, Math.max(a * f, b * f) * K, 0, s); // (the light comes from the same side whichever way she lies)
  const CLOTH = [D('#ffffff', q * 0.55), D('#fff2e6', q * 0.7), D('#e6c4d4', q * 0.8)];
  // the bowsprit, and the stays that run down to it
  P.detail(poly(ribbon(m([[88, -56], [128, -76], [163, -93]]), (u) => (4.6 - 3 * u) * K, { n: 4 })), T[1]);
  const [fx, fh] = masts.at(-1);
  P.stroke(m([[fx, -fh * 0.97], [160, -92]]), rope, 0.9);
  P.stroke(m([[fx, -fh * 0.62], [130, -77]]), rope, 0.9);
  if (fine) for (let k = 1; k < masts.length; k++) P.stroke(cr(m([[masts[k - 1][0], -masts[k - 1][1] * 0.96], [(masts[k - 1][0] + masts[k][0]) / 2, -(masts[k - 1][1] + masts[k][1]) * 0.36], [masts[k][0], -masts[k][1] * 0.6]]), false, 8), rope, 0.9);
  // a jib slack on its stay
  if (loose(9, 0)) {
    const on = (u) => [lerp(fx, 160, u), -lerp(fh * 0.97, 92, u)]; // (its long edge lies along the stay itself)
    const [a, b, c] = [on(0.3), on(0.9), [fx + 24, -76]];
    const j = poly([a, b, ...cr(m([b, [(b[0] + c[0]) / 2, -72], c]), false, 6).map(([x, y]) => [x / f / K, y / K]), [lerp(c[0], a[0], 0.5) + 5, lerp(c[1], a[1], 0.5)]].map(([x, y]) => [x * K * f, y * K]));
    P.detail(j, across(fx, 146, [[0, CLOTH[0]], [1, CLOTH[2]]]));
  }
  masts.forEach(([x, h], i) => {
    // shrouds fanning from the top down to the rail, rungs across them
    if (fine) for (const s of [-1, 1]) {
      for (const e of [13, 20, 27]) P.stroke(m([[x + s * 2, -h * 0.5], [x + s * e, -46]]), rope, 0.9);
      for (let k = 1; k < 6; k++) { const u = k / 6; P.stroke(m([[x + s * lerp(2, 13, u), -lerp(h * 0.5, 46, u)], [x + s * lerp(2, 27, u), -lerp(h * 0.5, 46, u)]]), rope, 0.7); }
    }
    P.detail(poly(m([[x - 3.6, -40], [x - 2.6, -h * 0.52], [x + 2.6, -h * 0.52], [x + 3.6, -40]])), across(x - 4, x + 4, [[0, T[0]], [1, T[2]]]));
    P.detail(poly(m([[x - 2, -h * 0.48], [x - 0.9, -h], [x + 0.9, -h], [x + 2, -h * 0.48]])), across(x - 3, x + 3, [[0, T[0]], [1, T[2]]]));
    if (fine) P.detail(poly(cr(m([[x - 9, -h * 0.52], [x + 9, -h * 0.52], [x + 6, -h * 0.485], [x - 6, -h * 0.485]]), true, 3)), T[1]);
    // three yards to a mast, the canvas under them
    for (const [j, v, w] of [[2, 0.9, 20], [1, 0.72, 29], [0, 0.46, 36]]) {
      const y = -h * v;
      const foot = -h * [0.2, 0.485, 0.74][j] - (j ? 0 : 8);
      const ww = w * (0.8 + 0.2 * (h / 230)) * (i === 1 || masts.length === 1 ? 1.08 : 0.92);
      if (loose(i, j)) {
        // hung and forgotten: wider at the foot, the foot drawn up in the middle, its weight in soft folds
        const s = poly([...cr(m([[x - ww * 0.88, y + 1], [x, y + 2.6], [x + ww * 0.88, y + 1]]), false, 6), ...cr(m([[x + ww * 0.88, y + 1], [x + ww * 0.9, lerp(y, foot, 0.5)], [x + ww, foot]]), false, 6), ...cr(m([[x + ww, foot], [x + ww * 0.5, foot - 6], [x, foot - 8.4], [x - ww * 0.5, foot - 6], [x - ww, foot]]), false, 6), ...cr(m([[x - ww, foot], [x - ww * 0.9, lerp(y, foot, 0.5)], [x - ww * 0.88, y + 1]]), false, 6)]);
        P.detail(s, across(x - ww, x + ww, [[0, CLOTH[0]], [0.55, CLOTH[1]], [1, CLOTH[2]]]));
        P.detail(s, lin(0, y * K, 0, foot * K, [[0, rgba(T[2], 0.2)], [0.22, rgba(T[2], 0)], [0.8, rgba('#ffffff', 0)], [1, rgba('#ffffff', 0.25)]]));
        if (fine) for (const [a, b] of [[-0.62, 5], [-0.2, 4], [0.26, 6], [0.66, 5]]) P.detail(poly(ribbon(m([[x + ww * a, y + 3], [x + ww * a * 1.05 + 1.5, lerp(y, foot, 0.5)], [x + ww * a * 1.16, foot]]), (u) => b * K * (0.3 + u), { n: 7 })), rgba(CLOTH[2], 0.6), { clip: s, blur: 1.6 });
      } else {
        // furled: a soft roll along the yard, gathered at its ties
        const t = [];
        for (let k = 0; k <= 48; k++) { const u = k / 48; t.push([x + (u * 2 - 1) * ww * 0.92, y + 1 + (4.6 + 1.9 * Math.abs(Math.sin(u * Math.PI * 4)) ** 0.7 + 0.8 * hash(seed + i + Math.floor(u * 4))) * Math.sqrt(Math.min(1, u * 6, (1 - u) * 6))]); }
        P.detail(poly(m([[x - ww * 0.92, y], ...t, [x + ww * 0.92, y]])), lin(0, y * K, 0, (y + 8) * K, [[0, CLOTH[1]], [0.4, CLOTH[0]], [1, CLOTH[2]]]));
      }
      P.detail(poly(ribbon(m([[x - ww, y], [x, y - 0.6], [x + ww, y]]), (u) => (1.4 + 2.2 * Math.sin(Math.PI * u)) * K, { n: 6 })), T[1]);
    }
  });
  // the hull: dark below, new paint above, one long cream line following her sheer
  const hull = poly(cr(m(HULL), true, 8));
  P.detail(poly(cr(m([[100, -62], [118, -68], [136, -71], [122, -56], [104, -42]]), true, 6)), T[1]);
  P.detail(hull, lin(0, -70 * K, 0, 6 * K, [[0, T[1]], [0.7, T[2]], [1, D(TAR[2], q + 0.12)]]));
  const sheer = (d) => [[-130, -66 + d], [-90, -56 + d], [-50, -45 + d], [0, -40 + d], [50, -43 + d], [90, -52 + d], [124, -64 + d]];
  const upper = poly([...cr(m(sheer(24)), false, 8), ...m([[134, -100], [-140, -100]])]);
  P.detail(upper, lin(0, -78 * K, 0, -18 * K, [[0, D(C[0], q * 0.86)], [0.5, D(C[1], q * 0.86)], [1, D(C[2], q * 0.86)]]), { clip: hull });
  if (fine) for (const d of [9, 16.5, 32, 38]) P.stroke(cr(m(sheer(d)), false, 8), rgba(d > 24 ? T[3] : D(C[3]), 0.34), 1, { clip: hull });
  P.stroke(cr(m(sheer(24)), false, 8), D('#fff0d4', q * 0.7), fine ? 2.6 : 1, { clip: hull });
  P.stroke(cr(m([[-122, -79], [-92, -74.4], [-87.4, -61.6], [-56, -56.4], [-50.6, -46.4], [-10, -42], [40, -44.4], [62, -49.6], [66.4, -58.4], [104, -65]]), false, 4), D('#fff0d4', q * 0.62), fine ? 2.4 : 1.1);
  if (fine) {
    // her great cabin: three lit windows under a moulding, and ports along the side
    for (let k = 0; k < 3; k++) {
      const x = -113 + k * 10.6;
      const pane = new Path2D();
      const [a, b, r] = [x * f * K, -58 * K + k * 1.4, 3.4 * K];
      pane.moveTo(a - r, b + 6 * K); pane.lineTo(a - r, b); pane.arc(a, b, r, Math.PI, 0); pane.lineTo(a + r, b + 6 * K); pane.closePath();
      P.detail(pane, lin(0, b - r, 0, b + 6 * K, [[0, D('#fff2bc', q * 0.4)], [1, D('#ffcf94', q * 0.5)]]));
    }
    for (let k = 0; k < 5; k++) P.detail(poly(cr(m([[-57 + k * 27, -31 + Math.abs(k - 2)], [-50 + k * 27, -31 + Math.abs(k - 2)], [-50 + k * 27, -24.6 + Math.abs(k - 2)], [-57 + k * 27, -24.6 + Math.abs(k - 2)]]), true, 2)), rgba(T[2], 0.75), { clip: hull });
  }
  P.detail(hull, across(-128, 112, [[0, rgba('#ffffff', 0.2)], [0.35, rgba('#ffffff', 0)], [1, rgba(T[3], 0.22)]]));
  P.detail(poly(m([[-140, -16], [140, -16], [140, 8], [-140, 8]])), lin(0, -16 * K, 0, 5 * K, [[0, rgba('#ffe0d4', 0)], [1, rgba('#ffe0d4', 0.6)]]), { clip: hull });
};

// the ones moored behind the town; n 0..5
const MOORED = [
  { C: PAINTS.sky, f: 1, masts: [[-64, 176], [2, 226], [66, 190]], sails: ['1:1'] },
  { C: PAINTS.pink, f: -1, masts: [[-46, 188], [44, 222]], sails: ['1:0'] },
  { C: PAINTS.lilac, f: 1, masts: [[-40, 214], [48, 190]], sails: ['0:1'] },
  { C: PAINTS.mint, f: -1, masts: [[-64, 168], [2, 214], [66, 182]], sails: ['0:0', '2:1'] },
  { C: PAINTS.butter, f: 1, masts: [[-46, 196], [44, 232]], sails: ['0:1'] },
  { C: PAINTS.coral, f: -1, masts: [[-40, 220], [48, 186]], sails: ['1:1'] },
];
export const moored = (n) => piece(`hb:moored2:${n}:mid`, [-170, -240, 170, 8], (P) => {
  const s = MOORED[n % 6];
  ship(P, { ...s, q: 0.64, seed: n * 7 + 1, loose: (i, j) => s.sails.includes(`${i}:${j}`) });
}, { lw: 0 });
// the ones that can't sail, out on the glass with everything hung up; n 0..7
export const farship = (n) => piece(`hb:farship2:${n}:far`, [-54, -82, 58, 4], (P) => {
  const C = [PAINTS.pink, PAINTS.mint, PAINTS.butter, PAINTS.lilac, PAINTS.sky][n % 5];
  const masts = n % 3 === 1 ? [[-44, 196], [46, 222]] : [[-64, 190], [2, 232], [66, 200]];
  ship(P, { K: 0.32, q: 0.4, C, masts, fine: false, seed: n, loose: (i, j) => (i === 9 ? n % 2 === 0 : !(n % 4 === 2 && j === 2)) });
}, { lw: 0 });
