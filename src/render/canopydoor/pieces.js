// The Canopy Door's painted pieces (render/canopydoor/): the cut branches in the wall, the limbs, shelf fungus and
// leaf you stand on, the trumpets, the sap well and its roots, the root door out. Each painted once. (Its plants, nest
// and hanging moss: plants.js.)
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { BARK, HEART, MOSS, SAP, hash, mossCarpet, mossAlong, woodLimb } from './paint.js';
import { DOOR, OUT, WELL } from './layout.js';

export const blob = (x, y, rx, ry, seed, amp = 0.05, n = 40) => {
  const o = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const w = 1 + amp * Math.sin(a * 3 + seed) + amp * 0.6 * Math.sin(a * 7 + seed * 2);
    o.push([x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w]);
  }
  return o;
};

// ---------- A cut branch in the wall: its sawn face, bark round it, a short stub under it ----------
export function ringPiece(r, seed) {
  return piece(`cd:ring${r}`, [-r - 20, -r - 18, r + 28, r + 32], (P) => {
    P.detail(poly(blob(4, 9, r + 9, r + 8, seed)), 'rgba(28,10,12,0.42)', { blur: 5 });
    // the stub's bark, seen a little from below
    const stub = poly(blob(0, 5, r + 5, r + 6, seed, 0.03));
    P.add(stub, lin(0, -r, 0, r + 12, [[0, BARK[1]], [0.6, BARK[2]], [1, BARK[4]]]), true, { lw: 1.8 });
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * Math.PI;
      P.stroke([[Math.cos(a) * (r + 2), 2 + Math.sin(a) * (r + 1)], [Math.cos(a) * (r + 8), 8 + Math.sin(a) * (r + 7)]], rgba(k % 2 ? BARK[4] : BARK[0], 0.4), 1.3, { clip: stub });
    }
    const bark = poly(blob(0, 0, r + 4, r + 3, seed, 0.035));
    P.detail(bark, lin(0, -r, 0, r, [[0, '#a8764c'], [1, '#6a4128']]), { stroke: rgba(BARK[4], 0.8), slw: 1.2 });
    const face = poly(blob(0, 0, r - 1, r - 2, seed, 0.025));
    P.detail(face, rad(-r * 0.3, -r * 0.35, r * 1.6, [[0, HEART[0]], [0.45, HEART[1]], [1, HEART[2]]]), { stroke: rgba(HEART[4], 0.6), slw: 1.2 });
    // its years, round a heart a little off its middle
    for (let k = 1; k < 9; k++) {
      const f = k / 9;
      const L = blob(-r * 0.1 * (1 - f), r * 0.06 * (1 - f), r * f, r * f * 0.97, seed + k * 0.2, 0.03 + 0.03 * (1 - f));
      P.stroke([...L, L[0]], rgba(HEART[3], k % 3 === 0 ? 0.5 : 0.26), k % 3 === 0 ? 1.5 : 1, { clip: face });
    }
    for (const a of [0.5 + seed, 2.6 + seed]) P.stroke(cr([[Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62], [Math.cos(a + 0.06) * r * 0.8, Math.sin(a + 0.06) * r * 0.8], [Math.cos(a) * r, Math.sin(a) * r]], false, 4), rgba(HEART[4], 0.5), 1.4, { clip: face });
    P.detail(ell(-r * 0.32, -r * 0.5, r * 0.46, r * 0.2, -0.5), 'rgba(255,250,230,0.34)', { clip: face, blur: 3 });
    P.detail(ell(r * 0.3, r * 0.55, r * 0.7, r * 0.3, -0.4), rgba(HEART[3], 0.22), { clip: face, blur: 5 });
  }, { out: BARK[4], lw: 1.8 });
}

// ---------- A great limb grown out of the trunk's west wall (drawn mirrored on the east) ----------
// x 0..w is the floor; it thickens into the wall left of 0, and ends in a sawn face.
export function flower(P, x, y, r, c) {
  P.stroke([[x, y], [x + 0.6, 1]], MOSS[3], 1.1);
  for (let p = 0; p < 5; p++) {
    const a = (p * TAU) / 5 - 0.3;
    P.detail(ell(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.68, r * 0.5, a), c, { stroke: 'rgba(120,90,130,0.35)', slw: 0.5 });
  }
  P.detail(ell(x, y, r * 0.42, r * 0.42), '#ffc84a');
}
export function limbPiece(w, seed) {
  return piece(`cd:limb${w}`, [-74, -46, w + 12, 92], (P) => {
    const end = w - 4;
    const deep = (x) => 27 + 5 * Math.sin(x / 70 + seed) + 14 * (1 - Math.max(0, x) / w) ** 2 + (x < 0 ? -x * 0.55 : 0);
    const top = cr([[-72, -42], [-52, -30], [-30, -10], [-8, -2], [20, 0], [w * 0.5, 0.5], [end, 0]], false, 8);
    const under = [];
    for (let x = end; x > 30; x -= 46) under.push([x, deep(x) + 3 * Math.sin(x / 23)]);
    const bot = cr([...under, [4, 47], [-26, 62], [-52, 78], [-72, 90]], false, 8);
    const body = poly([...top, ...bot]);
    P.add(body, lin(0, -4, 0, 46, [[0, BARK[1]], [0.3, BARK[2]], [0.75, BARK[3]], [1, BARK[4]]]), true, { lw: 1.9 });
    // its bark: long plates along it, each lit on its upper edge
    for (let k = 0; k < 7; k++) {
      const f = (k + 0.6) / 7.4;
      let x = -66 + hash(k + seed) * 60;
      let i = 0;
      while (x < end - 20) {
        const len = 46 + hash(k * 9 + i + seed) * 120;
        const L = [];
        for (let q = x; q <= Math.min(end - 3, x + len); q += 9) L.push([q, (q < 0 ? -(q * q) / 130 : 0) + 4 + f * deep(q) + Math.sin(q / 17 + k * 2) * 1.5]);
        if (L.length > 2) {
          P.band(body, L, (u) => 0.4 + 2.6 * Math.sin(Math.PI * u), rgba(BARK[4], 0.5), { n: 4 });
          P.stroke(cr(L, false, 4).map(([a, b]) => [a, b + 2]), rgba(BARK[0], 0.24), 1.1, { clip: body });
        }
        x += len + 8 + hash(i + k) * 22;
        i++;
      }
    }
    // a knot or two, and light coming back up from the sap far below
    for (const u of [0.24, 0.68]) {
      const x = w * u + hash(seed + u * 10) * 40;
      for (let k = 3; k >= 0; k--) P.detail(ell(x, 19, 3 + k * 3, 2.2 + k * 2, 0.1), k % 2 ? rgba(BARK[0], 0.28) : rgba(BARK[4], 0.5), { clip: body });
    }
    P.stroke(bot.map(([x, y]) => [x, y - 2]), 'rgba(255,178,92,0.26)', 2.4, { clip: body });
    // its sawn end
    const cut = poly(blob(end, 13.5, 6.5, 14.5, seed, 0.03, 28));
    P.add(cut, lin(end - 6, 0, end + 6, 28, [[0, HEART[0]], [1, HEART[2]]]), true, { lw: 1.6 });
    for (let k = 1; k < 4; k++) P.stroke(blob(end, 13.5, 6.5 * (k / 4), 14.5 * (k / 4), seed, 0.03, 28), rgba(HEART[3], 0.5), 0.9, { clip: cut });
    mossCarpet(P, -34, end - 5, 0, seed * 13 + 3);
    // little shelf mushrooms on its side
    const n = Math.round(w / 190);
    for (let k = 0; k < n; k++) {
      const x = 70 + ((w - 140) * (k + hash(seed * 5 + k))) / n;
      for (const [dx, dy, r] of [[0, 21, 8], [10, 26, 5.6], [-8, 28, 4.6]]) {
        const c = poly(cr([[x + dx - r, dy], [x + dx - r * 0.7, dy - r * 0.46], [x + dx, dy - r * 0.62], [x + dx + r * 0.7, dy - r * 0.46], [x + dx + r, dy], [x + dx + r * 0.5, dy + 2], [x + dx - r * 0.5, dy + 2]], true, 4));
        P.detail(c, lin(0, dy - r * 0.6, 0, dy + 2, [[0, '#fff0d0'], [0.6, '#f0b878'], [1, '#c87a4a']]), { stroke: rgba('#5a2c18', 0.75), slw: 1 });
      }
    }
    // and small flowers in the moss, in twos and threes
    for (let x = 40, k = 0; x < end - 30; x += 90 + hash(seed + k) * 110, k++) {
      for (let q = 0; q < 2 + Math.round(hash(k + seed * 3)); q++) flower(P, x + q * 8 + hash(q + k) * 3, -5 - hash(q * 3 + k) * 5, 2.5 + hash(q + k * 2) * 0.8, (k + seed) % 2 ? '#ffffff' : '#ffd6e6');
    }
  }, { out: BARK[4], lw: 1.9 });
}

// ---------- Shelf fungus: overlapping brackets grown out of the wall, banded like turkey tail ----------
export function fungusPiece(w, seed) {
  return piece(`cd:fungus${w}`, [-8, -14, w + 8, 66], (P) => {
    const n = Math.max(1, Math.round(w / 150));
    const caps = [];
    for (let i = 0; i < n; i++) {
      const a = i === 0 ? 0 : (w * i) / n - 20 - hash(seed + i) * 14;
      const b = i === n - 1 ? w : (w * (i + 1)) / n + 18 + hash(seed + i * 3) * 12;
      caps.push([a, b, 23 + hash(seed * 2 + i) * 8, i % 2]);
    }
    caps.sort((p, q) => p[3] - q[3]);
    for (const [a, b, d, up] of caps) {
      const m = (a + b) / 2;
      const hw = (b - a) / 2;
      const y0 = up ? -2.5 : -1.5;
      const edge = (k) => {
        const o = [];
        for (let i = 0; i <= 26; i++) {
          const t = Math.PI * (1 - i / 26);
          const c = Math.cos(t);
          const s = Math.max(0, Math.sin(t));
          o.push([m + Math.sign(c) * Math.abs(c) ** 0.5 * hw * (1 - 0.015 * s * (1 - Math.sin(i * 2 + seed))), 5 + s ** 0.62 * (d - 4) * k + Math.sin(i * 1.3 + a) * 0.9 * k * s]);
        }
        return o;
      };
      // the pale gills under its rim
      const under = poly([...edge(1.28), [b - 12, 0], [a + 12, 0]]);
      P.add(under, lin(0, d * 0.6, 0, d * 1.34, [[0, '#8a5a44'], [0.6, '#d8ac84'], [1, '#f0d2aa']]), true, { lw: 1.6 });
      for (let k = 0; k < (b - a) / 6; k++) {
        const u = (k + 0.5) / ((b - a) / 6) - 0.5;
        P.stroke([[m + u * hw * 1.2, d * 0.7], [m + u * hw * 2.1, d * 1.5]], rgba('#7a4630', 0.4), 0.9, { clip: under });
      }
      const cap = poly([...cr([[a + 0.3, 4.6], [a + 2.4, y0 + 2], [a + 7, y0 + 0.4], [a + 18, y0 - 0.6], [m, y0 - 1.6], [b - 18, y0 - 0.6], [b - 7, y0 + 0.4], [b - 2.4, y0 + 2], [b - 0.3, 4.6]], false, 5), ...edge(1).reverse()]);
      P.add(cap, lin(0, y0, 0, d + 1, [[0, '#8a5444'], [0.18, '#b0674a'], [0.42, '#d88c50'], [0.68, '#f0bc72'], [0.88, '#ffe6b4'], [1, '#fff4d8']]), true, { lw: 1.6 });
      for (const [k, c, lw] of [[0.22, '#6a3a3c', 2.2], [0.4, '#ffd89a', 1.4], [0.55, '#9a5038', 2], [0.74, '#fff0c8', 1.3], [0.86, '#c87c4a', 1.4]]) P.stroke(cr(edge(k), false, 2), rgba(c, 0.5), lw, { clip: cap });
      P.detail(ell(m - hw * 0.35, 5, hw * 0.4, 3.4), 'rgba(255,246,220,0.3)', { clip: cap, blur: 2 });
      P.stroke(edge(0.985), 'rgba(255,252,236,0.75)', 1.3, { clip: cap });
    }
    // moss crept over it here and there
    for (let k = 0; k < n; k++) {
      const x = 22 + (w - 90) * ((k + 0.2 + 0.6 * hash(seed * 7 + k)) / n);
      mossCarpet(P, x, x + 34 + hash(k + seed) * 44, -1.5, seed * 9 + k, { drape: 6, lift: 2.4 });
    }
  }, { out: '#4a2418', lw: 1.6 });
}

// ---------- The drifting leaf ----------
export function leafPiece(w) {
  return piece(`cd:leaf${w}`, [-26, -26, w + 18, 34], (P) => {
    // its stalk, curled at the end
    const st = cr([[6, 3], [-8, -2], [-17, -10], [-16, -19], [-9, -20], [-8, -14]], false, 8);
    P.add(poly(ribbon(st, (u) => 4.4 - u * 2, { n: 2 })), '#7cb456', true, { lw: 1.4 });
    const edge = [[0, 2], [w * 0.14, 13], [w * 0.34, 21], [w * 0.56, 23], [w * 0.78, 17], [w * 0.93, 7], [w + 3, -5], [w + 6, -11], [w + 1, -12], [w * 0.94, -3], [w * 0.8, -0.5], [w * 0.5, -1.2], [w * 0.2, -0.6], [w * 0.05, 0]];
    const body = poly(cr(edge, true, 8));
    P.add(body, lin(0, -4, 0, 24, [[0, '#d6f29c'], [0.22, '#9cd86c'], [0.62, '#5cae58'], [1, '#378050']]), true, { lw: 1.8 });
    P.detail(poly(cr([[4, 0.5], [w * 0.2, -0.4], [w * 0.5, -0.9], [w * 0.8, 0], [w * 0.95, -3], [w * 0.82, 4], [w * 0.5, 4.6], [w * 0.18, 4.4]], true, 6)), 'rgba(246,255,206,0.55)', { clip: body, blur: 0.8 });
    P.stroke(cr([[0, 3], [w * 0.3, 9], [w * 0.6, 9], [w * 0.86, 3], [w + 2, -8]], false, 8), 'rgba(228,250,176,0.9)', 2);
    for (let k = 0; k < 8; k++) {
      const x = w * (0.1 + k * 0.1);
      const y = 5 + 5 * Math.sin(Math.PI * (0.12 + k * 0.11));
      P.stroke(cr([[x, y], [x + 9, y + 6], [x + 14, y + 15]], false, 4), 'rgba(224,248,180,0.55)', 1.1, { clip: body });
    }
    P.stroke(cr([[w * 0.14, 11], [w * 0.34, 19], [w * 0.56, 21], [w * 0.78, 15]], false, 6), 'rgba(255,196,110,0.4)', 1.6, { clip: body, blur: 0.5 });
  }, { out: '#2a5f3c', lw: 1.8 });
}
export const bugPiece = () => piece('cd:bug', [-8, -9, 9, 2], (P) => {
  P.add(ell(5, -3, 2.6, 2.6), '#4a3040', true, { lw: 1 });
  const s = ell(-0.5, -3.6, 5.6, 4.6);
  P.add(s, lin(0, -8, 0, 1, [[0, '#ff9a80'], [0.5, '#f0604e'], [1, '#b83a40']]), true, { lw: 1 });
  P.stroke([[-0.4, -8], [0.2, 1]], rgba('#6a2430', 0.7), 0.8, { clip: s });
  for (const [x, y] of [[-3, -5], [2.6, -5.4], [-2.4, -1.8], [2.8, -2]]) P.detail(ell(x, y, 1, 0.9), '#5a2434', { clip: s });
  P.detail(ell(-2, -6.4, 1.8, 0.8, -0.4), 'rgba(255,255,255,0.7)', { clip: s });
  P.stroke([[4.4, -3], [5.8, -2.6]], '#ffe8d8', 0.8);
}, { out: '#5a2430', lw: 1 });

// ---------- The knothole door's mat, for the visitors who never come ----------
export const matPiece = () => piece('cd:mat', [-46, -7, 46, 6], (P) => {
  const m = poly(cr([[-42, -4], [0, -4.6], [42, -4], [44, -1], [42, 3], [0, 3.6], [-42, 3], [-44, -1]], true, 5));
  P.add(m, lin(0, -5, 0, 4, [[0, '#e8c88a'], [1, '#b88a50']]), true, { lw: 1.3 });
  for (let k = 0; k < 34; k++) P.stroke([[-41 + k * 2.45, -5], [-41.6 + k * 2.45, 4]], rgba('#8a5e30', 0.3), 0.7, { clip: m });
  P.stroke(cr([[-38, -2.6], [0, -3], [38, -2.6], [39, -0.8], [38, 1.6], [0, 2], [-38, 1.6], [-39, -0.8], [-38, -2.6]], false, 4), rgba('#7aa860', 0.85), 1);
}, { out: '#6a4626', lw: 1.3 });

// ---------- Outside the knothole door: the night over the canopy ----------
export const nightPiece = () => piece('cd:night', [-110, -124, 110, 124], (P) => {
  const R = new Path2D();
  R.rect(-110, -124, 220, 248);
  P.detail(R, lin(0, -120, 0, 110, [[0, '#26255e'], [0.45, '#474c96'], [0.75, '#8a7cbc'], [1, '#d09ab8']]));
  for (let i = 0; i < 40; i++) P.detail(ell(-100 + hash(i) * 200, -116 + hash(i + 50) * 130, 0.5 + hash(i + 7) * 0.7, 0.5 + hash(i + 7) * 0.7), rgba('#fffbe8', 0.35 + 0.5 * hash(i + 3)));
  P.detail(ell(-20, -44, 46, 46), rad(-20, -44, 46, [[0, 'rgba(255,246,214,0.5)'], [1, 'rgba(255,246,214,0)']]));
  P.detail(ell(-20, -44, 23, 23), rad(-27, -52, 34, [[0, '#fffdf0'], [0.7, '#fff0c4'], [1, '#f2d8a4']]));
  for (const [x, y, r] of [[-12, -50, 4], [-26, -38, 5.5], [-14, -33, 2.8], [-30, -54, 2.4]]) P.detail(ell(x, y, r, r * 0.86), 'rgba(226,194,140,0.4)');
}, { lw: 0 });
export const cloudPiece = (v) => piece(`cd:cloud${v}`, [-44, -18, 44, 12], (P) => {
  const c = cr(v ? [[-38, 6], [-30, -3], [-16, -5], [-6, -13], [10, -12], [18, -4], [32, -4], [38, 6], [0, 8]] : [[-30, 5], [-22, -5], [-8, -7], [4, -4], [18, -6], [28, 4], [0, 7]], true, 6);
  P.detail(poly(c), lin(0, -13, 0, 8, [[0, 'rgba(255,240,250,0.92)'], [1, 'rgba(176,160,214,0.55)']]), { blur: 0.7 });
}, { lw: 0 });
// a row of treetops (0 far, 1 near)
export const treesPiece = (v) => piece(`cd:trees${v}`, [-120, -48, 120, 70], (P) => {
  const pts = [[-120, 70]];
  for (let x = -120; x <= 120; x += 4) pts.push([x, (v ? 4 : -8) - 12 * Math.sqrt(Math.abs(Math.sin(x / (v ? 24 : 17) + v * 2))) - 9 * Math.sin(x / 61 + v)]);
  pts.push([120, 70]);
  const s = poly(pts);
  P.detail(s, v ? lin(0, -30, 0, 60, [[0, '#4a6a78'], [1, '#22304e']]) : lin(0, -40, 0, 50, [[0, '#8a86b8'], [1, '#5a5a92']]));
  for (let x = -112, k = 0; x < 112; x += 14, k++) P.detail(ell(x, (v ? -4 : -18) + 6 * Math.sin(k * 2), 6, 2.4, -0.3), v ? 'rgba(168,212,190,0.2)' : 'rgba(224,206,236,0.25)', { clip: s, blur: 0.8 });
}, { lw: 0 });
export const DOORLIP = { id: 'door', x: DOOR.x, y: DOOR.y, rx: DOOR.rx, ry: DOOR.ry };

// ---------- A Listening Trumpet: a bark horn grown out of the wall ----------
export const trumpetPiece = () => piece('cd:trumpet', [-44, -70, 62, 12], (P) => {
  P.detail(poly(cr([[-34, -44], [-20, -2], [6, -12], [34, -10], [56, -34], [52, -56], [30, -30], [0, -34]], true, 6)), 'rgba(28,10,12,0.34)', { blur: 4 });
  const line = [[43, -62], [50, -47], [43, -31], [26, -25], [6, -27], [-14, -30], [-24, -30]];
  const W = (u) => 8.5 + 4 * u + 100 * Math.max(0, u - 0.42) ** 1.6;
  const b = ribbon(line, W, { n: 12, caps: false });
  const horn = poly(b);
  P.add(horn, lin(0, -56, 0, -4, [[0, '#c8925c'], [0.45, '#95623c'], [1, '#54321f']]), true, { lw: 1.7 });
  // growth rings round the horn, its back lit
  const half = Math.floor(b.length / 2);
  for (let k = 0; k < 9; k++) {
    const j = Math.min(half - 1, Math.floor((0.12 + k * 0.095) * half));
    const [p, q] = [b[j], b[b.length - 1 - j]];
    P.stroke(cr([p, [(p[0] + q[0]) / 2 + (j / half > 0.45 ? -4 : 2), (p[1] + q[1]) / 2], q], false, 5), rgba(BARK[4], 0.45), 1.3, { clip: horn });
  }
  P.stroke(cr([[47, -50], [40, -34], [22, -30], [0, -35], [-17, -47]], false, 8), 'rgba(255,220,168,0.55)', 2, { clip: horn, blur: 0.6 });
  // the bell: a rolled lip round a warm deep throat
  const lip = ell(-24, -30, 11, 29);
  P.add(lip, lin(0, -58, 0, -2, [[0, '#f0c48a'], [0.5, '#c88c52'], [1, '#8a5432']]), true, { lw: 1.6 });
  const throat = ell(-25, -30, 7.6, 24);
  P.detail(throat, rad(-21, -28, 25, [[0, '#4a2416'], [0.55, '#8a4e2a'], [1, '#d8984e']]), { stroke: rgba('#5a3018', 0.7), slw: 1 });
  P.stroke(cr([[-33.5, -40], [-34.6, -30], [-33, -18]], false, 5), 'rgba(255,244,214,0.8)', 1.5);
  mossAlong(P, line, W, 0.34, 0.8, 5, 7);
  for (const [x, y, a] of [[40, -64, -0.5], [47, -62, 0.5]]) P.detail(ell(x, y, 5.4, 2.6, a), MOSS[1], { stroke: rgba(MOSS[4], 0.7), slw: 0.8 });
}, { out: BARK[4], lw: 1.7 });

// ---------- The sap well ----------
export const spoutPiece = () => piece('cd:spout', [-44, -40, 44, 36], (P) => {
  P.detail(poly(blob(2, 5, 36, 29, 2, 0.06)), 'rgba(30,12,10,0.4)', { blur: 4 });
  P.add(poly(blob(0, 0, 33, 25, 2, 0.06)), lin(0, -26, 0, 26, [[0, '#c08a56'], [0.5, '#85562f'], [1, '#5a3520']]), true, { lw: 1.6 });
  for (let k = 0; k < 3; k++) P.stroke(blob(0, 1, 28 - k * 5, 21 - k * 4.4, 2 + k, 0.06).slice(0, 34), rgba(k % 2 ? '#e8b878' : '#3a1c0e', 0.45), 1.4);
  P.detail(poly(blob(0, 3, 17, 12, 1, 0.05)), rad(0, 6, 18, [[0, SAP[0]], [0.4, SAP[1]], [0.8, SAP[3]], [1, '#6a2c10']]), { stroke: rgba('#4a200c', 0.8), slw: 1.5 });
  mossAlong(P, [[-30, -10], [-12, -24], [12, -24], [30, -10]], () => 4, 0, 1, 8, 8);
}, { out: BARK[4], lw: 1.6 });
// the fall itself: thick honeyed sap, widening to the pool (its length `h`)
export const fallPiece = (h) => piece(`cd:fall${h}`, [-34, -4, 34, h + 8], (P) => {
  const L = [];
  const R = [];
  for (let y = 0; y <= h; y += y < 12 ? 3 : 8) {
    const u = y / h;
    const w = (9 + 2.4 * Math.sin(y / 21) + 12 * u ** 5 + (1 - u) ** 6 * 4) * (y < 12 ? Math.sqrt(1 - ((12 - y) / 12.5) ** 2) : 1);
    const c = 2.4 * Math.sin(y / 46);
    L.push([c - w, y]);
    R.push([c + w, y]);
  }
  const mid = L.map(([lx, y], i) => [(lx + R[i][0]) / 2, y]);
  const s = poly([...cr(L, false, 4), ...cr(R.slice().reverse(), false, 4)]);
  P.detail(s, lin(-14, 0, 14, 0, [[0, SAP[3]], [0.22, SAP[2]], [0.45, SAP[1]], [0.75, SAP[2]], [1, SAP[4]]]), { stroke: rgba('#8a3f10', 0.55), slw: 1.2 });
  for (const [x, w, a] of [[-4, 2.6, 0.75], [1.5, 1.2, 0.5], [6, 1.4, 0.25]]) P.stroke(cr(mid.map(([mx, y]) => [mx + x, y]), false, 3), rgba(SAP[0], a), w, { clip: s, blur: 0.4 });
}, { lw: 0 });
export const poolPiece = () => piece('cd:pool', [-WELL.rx - 24, -26, WELL.rx + 24, 34], (P) => {
  const rx = WELL.rx;
  const rim = [];
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * TAU;
    rim.push([Math.cos(a) * (rx + 9 + 3 * Math.sin(i * 1.7)), 1 + Math.sin(a) * (17 + 1.6 * Math.sin(i * 2.3))]);
  }
  P.detail(poly(rim), lin(0, -18, 0, 20, [[0, '#6e452a'], [1, '#4a2c1a']]), { stroke: rgba(BARK[4], 0.8), slw: 1.6 });
  const pool = ell(0, 0, rx, 13.5);
  P.detail(pool, lin(0, -14, 0, 14, [[0, '#d8741e'], [0.3, SAP[2]], [0.65, SAP[1]], [1, SAP[2]]]), { stroke: rgba('#7a3410', 0.75), slw: 1.6 });
  P.detail(ell(8, -1, rx * 0.62, 7), rgba(SAP[0], 0.4), { clip: pool, blur: 4 });
  P.stroke(cr([[-rx * 0.86, 4], [-rx * 0.5, 10], [0, 12], [rx * 0.5, 10], [rx * 0.86, 4]], false, 8), rgba(SAP[0], 0.75), 1.5, { clip: pool });
  P.stroke(cr([[-rx * 0.9, -4], [-rx * 0.5, -10.4], [0, -12], [rx * 0.5, -10.4], [rx * 0.9, -4]], false, 8), 'rgba(110,44,10,0.45)', 3, { clip: pool, blur: 1 });
  // stones of different sizes and cushions of moss along its brim
  for (const [u, s, k] of [[-0.97, 11, 0], [-0.83, 7, 1], [-0.46, 8, 2], [0.38, 7, 1], [0.8, 10, 0], [0.95, 8, 2]]) {
    const y = u < -0.6 || u > 0.6 ? 9 : 16;
    const st = poly(blob(u * (rx + 6), y, s * 1.25, s * 0.72, k + u, 0.06, 20));
    P.detail(st, lin(0, y - s, 0, y + s, [[0, ['#c8b09a', '#b09a90', '#d0b68e'][k]], [1, ['#7a6058', '#6a5654', '#84664c'][k]]]), { stroke: rgba('#3e2820', 0.7), slw: 1.2 });
    P.detail(ell(u * (rx + 6) - s * 0.3, y - s * 0.36, s * 0.5, s * 0.16, -0.1), 'rgba(255,240,214,0.5)', { clip: st });
  }
  for (const [a, b] of [[-rx - 14, -rx + 34], [-112, -84], [-40, 34], [78, 116], [rx - 24, rx + 16]]) mossCarpet(P, a, b, 14 - 8 * Math.abs((a + b) / 2 / rx) ** 3, Math.round(a + 300), { drape: 6, lift: 3.6 });
}, { lw: 0 });

// ---------- The great roots, running down out of the wall into the well ----------
const ROOTS = [
  { line: [[-562, -222], [-520, -150], [-430, -78], [-310, -46], [-210, -30], [-150, -6]], w: [46, 15], moss: [[0.3, 0.52], [0.66, 0.84]] },
  { line: [[-428, -226], [-404, -140], [-350, -74], [-290, -32], [-236, -14], [-196, 2]], w: [26, 10], moss: [[0.42, 0.62]] },
  { line: [[-860, -226], [-750, -120], [-640, -58], [-540, -24], [-450, -8], [-390, 4]], w: [42, 12], moss: [[0.3, 0.48], [0.66, 0.84]] },
  { line: [[596, -232], [530, -150], [410, -84], [300, -52], [214, -30], [156, -6]], w: [44, 15], moss: [[0.28, 0.5], [0.62, 0.82]] },
  { line: [[420, -228], [392, -140], [342, -74], [276, -32], [226, -12], [192, 2]], w: [24, 10], moss: [[0.44, 0.64]] },
];
export const ROOT_N = ROOTS.length;
export function rootPiece(i) {
  const R = ROOTS[i];
  const xs = R.line.map((p) => p[0]);
  const top = Math.min(...R.line.map((p) => p[1])) - 30;
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  return piece(`cd:root${i}`, [x0 - 40, top, x1 + 40, 8], (P) => {
    const W = (u) => R.w[0] + (R.w[1] - R.w[0]) * u ** 0.7;
    P.detail(poly(ribbon(R.line.map(([x, y]) => [x + 3, y + 8]), (u) => W(u) + 4, { n: 10 })), 'rgba(28,10,10,0.36)', { blur: 5 });
    woodLimb(P, R.line, W, { seed: i + 2, lines: 5 });
    for (const [a, b] of R.moss) mossAlong(P, R.line, W, a, b, i * 7 + 3, 9);
    // (its top comes down from behind the floor above; its end is cut at the floor)
    const cut = new Path2D();
    cut.rect(x0 - 44, 3, x1 - x0 + 88, 12);
    P.detail(cut, '#000', { comp: 'destination-out' });
  }, { lw: 0 });
}

// ---------- The trunk's floor (four stretches, so none repeats beside itself) ----------
export function floorPiece(v) {
  const w = 400;
  return piece(`cd:floor${v}`, [0, -12, w, 92], (P) => {
    const R = new Path2D();
    R.rect(-0.5, 0, w + 1, 94);
    // (the grain ends exactly where the next stretch's begins, or it shows twice over there)
    const R1 = new Path2D();
    R1.rect(0, 0, w, 94);
    P.detail(R, lin(0, 0, 0, 92, [[0, '#7a4c2c'], [0.35, '#5a3520'], [1, '#341c14']]));
    for (let k = 0; k < 9; k++) {
      const y = 14 + k * 8.6;
      const L = [];
      for (let x = -4; x <= w + 4; x += 25) L.push([x, y + 3 * Math.sin((x / w) * TAU + k * 2 + 1) + (x < 10 || x > w - 10 ? 0 : 2 * Math.sin(x / 31 + v * 3 + k))]);
      P.stroke(cr(L, false, 5), rgba(k % 2 ? '#24100c' : '#c08a56', k % 2 ? 0.45 : 0.2), k % 2 ? 2.4 : 1.3, { clip: R1 });
    }
    // roots breaking through, pebbles, a seam of sap glinting
    for (let k = 0; k < 2; k++) {
      const x = 96 + (k + hash(v * 5 + k)) * 104; // (whole inside its stretch)
      const f = hash(v * 3 + k * 7) < 0.5 ? -1 : 1;
      const q = 0.6 + hash(v + k * 5) * 0.4;
      const L = [[-92, 52], [-58, 38], [-20, 33], [18, 41], [54, 37], [94, 50]].map(([a, b]) => [x + a * f * q, b + k * 19]);
      P.band(R, L, (u) => 8 * Math.sin(Math.PI * u) ** 0.7 + 0.4, '#6e452b', { n: 8 });
      P.band(R, L.map(([a, b]) => [a, b - 2.2]), (u) => 2.2 * Math.sin(Math.PI * u) + 0.2, rgba('#b98a5c', 0.5), { n: 8 });
    }
    for (let k = 0; k < 13; k++) {
      const x = 16 + hash(v * 17 + k * 3) * (w - 32);
      const y = 18 + hash(v * 11 + k) * 58;
      const s = 2 + hash(k + v) * 4;
      P.detail(poly(blob(x, y, s * 1.4, s * 0.9, k, 0.06, 16)), k % 2 ? '#a08674' : '#8a6c5c', { stroke: rgba('#2a1410', 0.5), slw: 1, clip: R });
    }
    const sx = 120 + hash(v + 4) * 180;
    P.stroke(cr([[sx - 30, 30], [sx - 8, 26], [sx + 12, 31], [sx + 36, 27]], false, 5), SAP[2], 2, { clip: R });
    P.stroke(cr([[sx - 26, 29.4], [sx - 8, 25.6], [sx + 10, 30]], false, 5), SAP[0], 0.8, { clip: R });
    // its moss runs on past both ends, so the stretches join
    mossCarpet(P, -14, w + 14, 0, 40 + v * 9, { drape: 9, lift: 3.6 });
    for (let x = 30, k = 0; x < w - 30; x += 110 + hash(v + k) * 90, k++) for (let q = 0; q < 2; q++) flower(P, x + q * 9, -5 - hash(q + k + v) * 4, 2.8, (k + v) % 2 ? '#ffe9a8' : '#ffffff');
  }, { lw: 0 });
}

// ---------- The root door out ----------
const archPts = (hw, h) => {
  const o = [[-hw, 4]];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * (1 - i / 24);
    o.push([Math.cos(a) * hw, -h + hw - Math.sin(a) * hw]);
  }
  o.push([hw, 4]);
  return o;
};
export const outPath = () => poly(archPts(OUT.hw, OUT.h));
// what shows through it: a warm earth passage, and the Kitchen Garden's lamps at the far end
export const peekPiece = () => piece('cd:peek', [-OUT.hw - 4, -OUT.h - 4, OUT.hw + 4, 6], (P) => {
  const s = poly(archPts(OUT.hw + 3, OUT.h + 3));
  P.detail(s, rad(6, -40, 66, [[0, '#ffdf94'], [0.3, '#e8a04e'], [0.7, '#7a4426'], [1, '#3a1e18']]));
  P.detail(poly(archPts(19, 60).map(([x, y]) => [x + 5, y - 5])), rad(6, -34, 40, [[0, '#fff2c0'], [0.6, '#ffc870'], [1, '#c87c38']]), { stroke: rgba('#5a2e18', 0.6), slw: 2 });
  P.detail(poly(cr([[-36, 8], [-20, -8], [4, -11], [24, -9], [38, 8]], true, 5)), '#5a3420', { clip: s });
  for (const [x, y, k] of [[-4, -10, 1], [5, -11, 1.3], [14, -10, 0.9]]) {
    P.detail(poly([[x - 1.2 * k, y + 1], [x + 1.2 * k, y + 1], [x + 1.6 * k, y - 6 * k], [x - 1.6 * k, y - 6 * k]]), '#fff0c8');
    P.detail(poly(cr([[x - 5 * k, y - 8 * k], [x, y - 7 * k], [x + 5 * k, y - 8 * k], [x + 2 * k, y - 4 * k], [x - 2 * k, y - 4 * k]], true, 4)), '#f0a83c', { stroke: rgba('#8a4a1a', 0.6), slw: 0.8 });
  }
  P.stroke([[5, -67], [5, -54]], '#5a3420', 1);
  P.detail(ell(5, -50, 4, 4.6), '#fff6c8', { stroke: '#a85c2a', slw: 1 });
}, { lw: 0 });
export const archPiece = () => piece('cd:arch', [-92, -158, 92, 12], (P) => {
  const { hw, h } = OUT;
  P.detail(poly(ribbon([[-hw - 16, 0], [-hw - 18, -60], [-hw - 4, -h - 8], [0, -h - 32], [hw + 4, -h - 8], [hw + 18, -60], [hw + 16, 0]].map(([x, y]) => [x + 2, y + 5]), () => 34, { n: 8 })), 'rgba(28,10,12,0.4)', { blur: 6 });
  // the back pair of roots, then the front pair crossing over them at the crown
  for (const s of [-1, 1]) woodLimb(P, [[s * (hw + 32), 6], [s * (hw + 26), -34], [s * (hw + 25), -74], [s * (hw + 6), -h - 24], [s * -18, -h - 44]], (u) => 25 - 15 * u, { seed: 4 + s, lines: 4, C: ['#a87a50', '#805434', '#5e3c26', '#42281a', '#2c180f'] });
  for (const s of [1, -1]) woodLimb(P, [[s * (hw + 15), 6], [s * (hw + 9), -30], [s * (hw + 8), -60], [s * (hw - 5), -h + 4], [s * 8, -h - 15], [s * -24, -h - 24], [s * -40, -h - 46]], (u) => 21 - 13 * u, { seed: 7 + s, lines: 4 });
  mossAlong(P, [[-hw - 2, -h - 8], [-18, -h - 24], [0, -h - 26], [20, -h - 24], [hw + 4, -h - 8]], () => 12, 0, 1, 12, 11);
  for (const s of [-1, 1]) mossCarpet(P, s < 0 ? -hw - 46 : hw + 4, s < 0 ? -hw - 4 : hw + 46, 1, 60 + s, { drape: 5, lift: 5 });
}, { lw: 0 });
// one root of the weave across it (v 0..5)
const WEAVE = [[[-38, -78], [-12, -62], [10, -44], [38, -30]], [[38, -82], [14, -60], [-10, -40], [-38, -22]], [[-38, -48], [-8, -36], [12, -16], [38, -6]], [[38, -54], [8, -30], [-14, -14], [-38, -2]], [[-16, -104], [-6, -70], [-9, -34], [-14, 6]], [[16, -104], [8, -70], [11, -34], [15, 6]]];
export const WEAVE_N = WEAVE.length;
export const weavePiece = (v) => piece(`cd:weave${v}`, [-48, -112, 48, 14], (P) => {
  woodLimb(P, WEAVE[v], (u) => 9.5 - 2.5 * Math.abs(u - 0.5), { seed: v + 20, lines: 2 });
  if (v < 2) mossAlong(P, WEAVE[v], () => 8, 0.3, 0.62, v + 3, 5);
}, { lw: 0 });
export const beadPiece = (lit) => piece(`cd:bead${lit ? 1 : 0}`, [-9, -10, 9, 9], (P) => {
  P.add(ell(0, 0, 6.6, 7.4), lit ? rad(-1.5, -2, 9, [[0, '#fffbe0'], [0.45, SAP[1]], [1, SAP[3]]]) : rad(-1.5, -2, 9, [[0, '#a8744a'], [1, '#5a3020']]), true, { lw: 1.5 });
  P.detail(ell(-2, -3, 2, 2.6, 0.5), lit ? 'rgba(255,255,255,0.9)' : 'rgba(255,226,190,0.35)');
}, { out: '#42200f', lw: 1.5 });
