// Dawnlight Beach's land, each stretch painted once: the sand and what's buried in it, the crabs' burrow under their
// castle, the headland and the grotto through its foot, its shelves.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, join, piece, OWN } from '../bossart/kit.js';
import { SAND, ROCK, LEAF, hash, fan, whelk, drift } from './paint.js';
import { groundY } from './layout.js';

export const STRIP = 600;
// ---------- The sand ----------
export const sandPiece = (L, x0) => piece(`db:sand${x0}`, [x0, L.GY - 60, x0 + STRIP, L.H + 70], (P) => {
  const X1 = L.TOP.x + 70;
  const top = [];
  for (let x = -20; x <= X1; x += 6) top.push([x, groundY(L, x) - 0.6 + 0.8 * Math.sin(x * 0.09) * (hash(Math.round(x / 40)) - 0.3)]);
  // (it runs out thin over the grotto's rock)
  const b = poly([...top, ...cr([[X1, L.GY + 1], [X1 - 22, L.GY + 8], [X1 - 44, L.GY + 24], [X1 - 58, L.GY + 50], [X1 - 84, L.GY + 70], [X1 - 96, L.H], [X1 - 116, L.H + 84]], false, 6), [-20, L.H + 84]]);
  P.add(b, lin(0, L.GY - 46, 0, L.H + 10, [[0, SAND[0]], [0.34, SAND[1]], [0.6, SAND[2]], [0.86, SAND[3]], [1, SAND[4]]]), true, { lw: 1.6 });
  const line = (dy, x2 = X1) => top.filter(([x]) => x <= x2).map(([x, y]) => [x, y + dy]);
  // layers the tides have left: broad soft bands, each following the ground less the deeper it lies
  for (let k = 0; k < 4; k++) {
    const y = L.GY + 26 + k * 25;
    const pts = [];
    for (let x = -20; x <= X1; x += 20) pts.push([x, y + (groundY(L, x) - L.GY) * Math.max(0, 0.8 - k * 0.2) + 5 * Math.sin(x * 0.011 + k * 1.7) + 2 * Math.sin(x * 0.037 + k)]);
    P.detail(poly(ribbon(pts, (u) => 7 + 5 * Math.sin(u * 23 + k * 2) + 3 * Math.sin(u * 61 + k), { n: 3, caps: false })), k % 2 ? rgba(SAND[0], 0.34) : rgba(SAND[4], 0.17), { clip: b, blur: 1.6 });
  }
  // speckle
  for (let k = 0; k < 260; k++) {
    const x = hash(k * 3.1) * X1;
    const d = 8 + hash(k * 7.3) ** 0.8 * 110;
    P.detail(ell(x, groundY(L, x) + d, 1.2 + hash(k) * 1.2, 0.8 + hash(k + 9) * 0.6), k % 3 ? rgba(SAND[4], 0.42) : rgba(SAND[0], 0.75), { clip: b });
  }
  // wet where the sea has been: darker, shining
  const wet = poly(ribbon(line(5, 470).slice(2), (u) => 13 * (u < 0.86 ? 1 : (1 - u) / 0.14) + 0.2, { n: 1, caps: false }));
  P.detail(wet, lin(330, 0, 470, 0, [[0, 'rgba(176,118,104,0.5)'], [1, 'rgba(176,118,104,0.12)']]), { clip: b, blur: 1.4 });
  // the sunlit skin, and the ripples in it
  P.stroke(line(2.2), '#fffdf0', 3.4, { clip: b });
  P.stroke(line(6.4), rgba(SAND[2], 0.55), 2.2, { clip: b, blur: 0.8 });
  for (let x = 400; x < X1; x += 17 + hash(x) * 22) {
    const y = groundY(L, x) + 8.6 + hash(x * 3) * 4;
    P.stroke(cr([[x, y], [x + 5, y - 1.4], [x + 11, y]], false, 4), rgba(SAND[3], 0.6), 1.1, { clip: b });
  }
  // what's buried, in little drifts where a wave dropped it, with clean sand between
  for (const [cx, d, n] of [[96, 40, 3], [430, 44, 4], [730, 62, 3], [1120, 50, 4], [1470, 46, 3], [1640, 70, 3]]) for (let k = 0; k < n; k++) {
    const x = cx + (k - (n - 1) / 2) * 13 + 4 * hash(cx + k);
    const y = groundY(L, x) + d + 9 * hash(cx * 3 + k);
    const r = (k === 1 ? 5.4 : 3.2) + hash(k * 9 + cx);
    if (k === 2) whelk(P, x, y, r, cx + k, 1);
    else fan(P, x, y, r, (hash(k * 2 + cx) - 0.5) * 3, Math.round(cx / 7) + k, 1);
  }
  // your anchor: it went in deep, and the sand has had it since
  {
    const [x, y] = [566, 842];
    const bits = [];
    const iron = (l, w) => bits.push(poly(ribbon(l, w, { n: 8 })));
    const line = cr([[x + 1, y - 23], [x + 16, y - 17], [x + 32, y - 24], [x + 50, y - 17], [x + 66, y - 23]], false, 7);
    P.stroke(line, '#c8986c', 3.4, { clip: b });
    P.stroke(line, '#f4dcb0', 2, { clip: b });
    iron(cr([[x - 15, y + 5], [x - 10, y + 16], [x + 3, y + 20], [x + 16, y + 14], [x + 20, y + 2]], false, 7), (u) => 3 + 4 * Math.sin(Math.PI * u));
    for (const [a, c, r] of [[-16, 4, -0.5], [21, 1, 0.36]]) iron([[x + a - 4 * Math.cos(r), y + c + 5], [x + a, y + c - 6]], (u) => 8.5 * (1 - u) + 0.6);
    iron([[x - 1, y - 15], [x + 3.4, y + 18]], () => 5);
    iron([[x - 9, y - 8], [x + 9, y - 11]], () => 3.8);
    // (one piece of old iron: paler along every top edge, rust-warm where the damp sat)
    const all = join(...bits);
    P.detail(all, 'rgba(0,0,0,0)', { stroke: '#a87c78', slw: 2.2 });
    const metal = lin(x - 16, y - 18, x + 14, y + 22, [[0, '#e8d8d4'], [0.5, '#c8aeb0'], [1, '#a88890']]);
    P.detail(all, metal);
    for (const p of bits) {
      P.detail(p, 'rgba(255,250,240,0.75)');
      const m = new Path2D();
      m.addPath(p, new DOMMatrix([1, 0, 0, 1, 0.9, 1.2]));
      P.detail(m, metal, { clip: p });
    }
    P.detail(all, lin(0, y + 8, 0, y + 22, [[0, 'rgba(120,76,96,0)'], [1, 'rgba(120,76,96,0.4)']]));
    const ring = cr([[x - 1, y - 14], [x - 5, y - 19], [x - 1.6, y - 24.6], [x + 3, y - 22], [x + 2.4, y - 16.6]], true, 6);
    P.stroke([...ring, ring[0]], '#a87c78', 3.4);
    P.stroke([...ring, ring[0]], '#d8c4c0', 1.8);
    for (const [q, r, l] of [[1, 2, 3], [4, 10, 2.4], [-6, 14, 2.6]]) P.detail(ell(x + q, y + r, l, l * 0.6, 0.3), 'rgba(226,140,104,0.55)', { clip: b, blur: 0.6 });
  }
  // a letter in a bottle nobody's found
  const [bx, by] = [876, 846];
  const bot = poly(cr([[bx - 13, by - 4], [bx + 4, by - 7], [bx + 9, by - 4], [bx + 18, by - 3], [bx + 18, by + 2], [bx + 9, by + 3], [bx + 4, by + 5], [bx - 13, by + 3]], true, 4));
  P.add(bot, 'rgba(160,232,214,0.85)', true, { lw: 1.4 });
  P.detail(poly(cr([[bx - 9, by - 3], [bx + 3, by - 4.4], [bx + 3, by + 2.6], [bx - 9, by + 1.8]], true, 3)), '#fff4d8', { stroke: '#c89c70', slw: 0.7 });
  P.detail(ell(bx + 18, by - 0.4, 2, 2.6), '#c08c60');
  P.stroke([[bx - 10, by - 3.6], [bx + 2, by - 5.4]], 'rgba(255,255,255,0.9)', 1);
}, { out: OWN, lw: 1.6 });

// the dune's bones: a great log the sand has heaped against
export const logPiece = () => piece('db:log', [-76, -26, 84, 14], (P) => {
  drift(P, [[-64, 4], [-30, -3], [10, -7], [52, -12], [70, -20]], (u) => 20 - 7 * u, 3, { lw: 1.7 });
  drift(P, [[30, -9], [38, -20], [50, -24]], (u) => 8 - 3 * u, 5);
  const c = [-63, 4];
  P.add(ell(c[0], c[1], 6, 10, -0.16), rad(c[0], c[1], 10, [[0, '#e8cca8'], [1, '#c0987c']]), true, { lw: 1.5 });
  for (const k of [0.3, 0.58, 0.82]) P.detail(ell(c[0], c[1], 6 * k, 10 * k, -0.16), 'rgba(0,0,0,0)', { stroke: 'rgba(126,86,76,0.6)', slw: 0.9 });
}, { out: OWN, lw: 1.7 });

// ---------- The headland ----------
// an old sea-creature's coil set in stone, the stone's own colours: the whorl winds in, ribbed, each turn under the last
function ammonite(P, cx, cy, r, [hi, mid, lo], clip, alpha = 1) {
  const R = (t) => r * Math.exp(-t * 0.1);
  P.detail(ell(cx + 1, cy + 2, r * 1.1, r * 1.04), rgba('#402c50', 0.16 * alpha), { clip, blur: 2 });
  for (let turn = 0; turn < 3; turn++) {
    const l = [];
    for (let k = 0; k <= 40; k++) {
      const t = turn * TAU + (k / 40) * TAU;
      l.push([cx + Math.cos(t) * R(t) * 0.8, cy + Math.sin(t) * R(t) * 0.77]);
    }
    // (the newest turn narrows to its own mouth, so the coil ends instead of stopping)
    const w = (u) => R(turn * TAU + u * TAU) * 0.58 * (turn ? 1 : 0.45 + 0.55 * Math.min(1, u * 7));
    const body = poly(ribbon(l, w, { n: 1 }));
    P.detail(body, rad(cx, cy, R(turn * TAU) * 1.05, [[0, lo], [0.5, lo], [0.78, hi], [1, mid]], cx - r * 0.1, cy - r * 0.12), { clip, alpha, stroke: rgba(lo, 0.9), slw: 1 });
    for (let k = 0; k < 22 - turn * 4; k++) {
      const t = turn * TAU + (k / (22 - turn * 4)) * TAU;
      const q = (m, d) => [cx + Math.cos(t + d) * R(t) * m, cy + Math.sin(t + d) * R(t) * m * 0.96];
      P.stroke([q(0.56, 0), q(0.76, 0.05), q(1, 0.16)], rgba(lo, 0.5 * alpha), 1.1, { clip: body });
    }
  }
}
// turf's edge: a soft fringe of blades in tufts, hanging over, long here and short there (right to left)
function fringe(x1, x0, y, deep, seed, short = () => false) {
  const out = [];
  for (let lx = x1, k = 0; lx > x0; k++) {
    const w = 9 + 10 * hash(k * 3 + seed);
    const d = short(lx) ? 5 : deep * (0.4 + 0.6 * hash(k * 7 + seed) ** 1.6);
    out.push([lx - w * 0.16, y + d * 0.62], [lx - w * 0.3, y + d * 0.5], [lx - w * 0.48, y + d], [lx - w * 0.62, y + d * 0.52], [lx - w * 0.8, y + d * 0.7], [lx - w, y + 3.4]);
    lx -= w;
  }
  return out;
}
// the line of the rock's underside, from its face down round the mouth and along the grotto's roof to the map's end
export const faceLine = (L) => {
  const x = L.TOP.x;
  const y = L.TOP.y;
  return [[x - 2, y + 2], [x - 9, y + 30], [x - 3, y + 62], [x + 8, y + 96], [x + 2, y + 132], [x + 8, y + 172], [x + 22, y + 202], [x + 44, y + 206], [x + 60, y + 178], [x + 78, y + 146], [x + 116, y + 126], [x + 152, y + 130], [x + 190, y + 112], [x + 234, y + 118], [x + 286, y + 102], [x + 340, y + 110], [x + 392, y + 100]];
};
const roofRest = (L) => {
  const x = L.TOP.x;
  const y = L.TOP.y;
  return [[x + 476, y + 102], [x + 516, y + 122], [x + 548, y + 152], [x + 572, y + 214], [x + 586, y + 284], [x + 600, y + 320]];
};
export const SHAFT = (L) => [L.NET.x - 32, L.NET.x + 34]; // the skylight, over the net
// the hole in the back of it, on to the bay
export const windowOf = (L) => {
  const at = [L.TOP.x + 238, L.GY - 72];
  return { at, pts: cr([[-50, 33], [-57, 4], [-44, -30], [-16, -50], [16, -47], [36, -25], [54, 4], [51, 34], [17, 39], [-20, 35]].map(([a, b]) => [at[0] + a, at[1] + b]), true, 6) };
};
// the morning down the skylight and across on to the pool: one soft shaft, brighter down its middle
export const shaftPiece = (L) => {
  const [s0, s1] = SHAFT(L);
  const px = (L.POOL.x1 + L.POOL.x2) / 2;
  return piece('db:shaft', [px - 110, L.TOP.y, s1 + 30, L.GY + 20], (P) => {
    for (const [k, a, blur] of [[1, 0.42, 9], [0.5, 0.3, 7]]) {
      const [m0, m1] = [(s0 + s1) / 2, px];
      const [h0, h1] = [((s1 - s0) / 2 - 8) * k, 60 * k];
      P.detail(poly([[m0 - h0, L.TOP.y + 6], [m0 + h0, L.TOP.y + 6], [m1 + h1, L.GY + 4], [m1 - h1, L.GY + 4]]), lin(m0, L.TOP.y, m1, L.GY, [[0, rgba('#fff0c0', a)], [0.55, rgba('#ffeac8', a * 0.5)], [1, rgba('#c8fff0', 0.04)]]), { blur });
    }
  }, { lw: 0 });
};
export const grottoPiece = (L) => piece('db:grotto', [L.TOP.x - 70, L.TOP.y - 4, L.W + 40, L.H + 70], (P) => {
  const { x, y } = L.TOP;
  const [s0, s1] = SHAFT(L);
  // its back wall, deep teal, lit from the pool below and the skylight above
  const wall = poly(cr([[x - 46, L.GY + 8], [x - 40, L.GY - 40], [x - 18, L.GY - 92], [x + 10, L.GY - 130], [x + 50, y + 60], [x + 160, y + 22], [x + 260, y + 10], [x + 340, y + 9], [x + 420, y + 9], [x + 520, y + 9], [x + 600, y + 14], [L.W + 60, y + 60], [L.W + 60, L.GY + 30], [x + 300, L.GY + 40]], true, 6));
  P.add(wall, lin(x, 0, L.W, 0, [[0, '#8c6c84'], [0.14, '#54627c'], [0.4, '#2c6478'], [0.75, '#2f5c78'], [1, '#33406a']]), true, { lw: 1.7 });
  P.detail(wall, lin(0, y + 60, 0, L.GY, [[0, 'rgba(24,20,56,0.6)'], [0.5, 'rgba(24,20,56,0)'], [1, 'rgba(110,240,220,0.22)']]), { clip: wall });
  P.glow(wall, (L.POOL.x1 + L.POOL.x2) / 2, L.GY, 190, '#6cf0dc', 0.55);
  P.glow(wall, (s0 + s1) / 2, y + 70, 120, '#ffe8b8', 0.6);
  // its walls: big soft planes of rock, one turned to the light, the next away
  for (const [a, c, rx, ry, r, t] of [[60, 210, 60, 34, 0.5, 1], [150, 168, 70, 26, -0.2, 0], [330, 176, 60, 34, 0.3, 1], [430, 236, 70, 36, -0.3, 0], [520, 190, 46, 50, 0.2, 1], [120, 262, 80, 20, 0.1, 0]]) P.detail(ell(x + a, y + c, rx, ry, r), t ? 'rgba(150,226,220,0.13)' : 'rgba(24,26,70,0.2)', { clip: wall, blur: 9 });
  // stone let down from the roof drop by drop: out of wide folds, narrowing to a tip; and grown up to meet it
  const tooth = (tx, ty, w, l, c, lit, up) => {
    const q = up ? -1 : 1;
    const side = (s) => cr([[tx + s * w * 1.9, ty - 8 * q], [tx + s * w * 1.05, ty + l * 0.06 * q], [tx + s * w * 0.62, ty + l * 0.26 * q], [tx + s * w * 0.36, ty + l * 0.56 * q], [tx + s * w * (up ? 0.26 : 0.1), ty + l * 0.95 * q]], false, 7);
    const t = poly([...side(-1), [tx, ty + l * q], ...side(1).reverse()]);
    P.detail(t, lin(tx - w, 0, tx + w, 0, [[0, c[0]], [0.62, c[1]], [1, c[0]]]), { clip: wall });
    P.detail(t, lin(0, ty, 0, ty + l * q, [[0, 'rgba(30,40,80,0.5)'], [0.5, 'rgba(30,40,80,0)']]), { clip: wall });
    P.detail(poly(ribbon(side(1).slice(5).map(([a, d]) => [a - w * 0.14, d]), (u) => 2.6 * Math.sin(Math.PI * u) + 0.2, { n: 2 })), lit, { clip: t, blur: 0.5 });
  };
  const A = ['#305874', '#3f7488'];
  const B = ['#366c80', '#58a0a8'];
  // (in families: a long one with its young, then clear roof)
  for (const [dx, w, l] of [[84, 15, 64], [120, 10, 34], [196, 13, 50], [300, 17, 78], [338, 10, 40], [368, 10, 52], [520, 16, 66]]) tooth(x + dx, y + 104, w, l, A, 'rgba(170,236,230,0.3)');
  for (const [dx, w, l] of [[102, 12, 48], [160, 9, 26], [318, 12, 52], [356, 8, 26], [496, 12, 48]]) tooth(x + dx, y + 104, w, l, B, 'rgba(214,255,248,0.55)');
  for (const [tx, w, l] of [[-8, 17, 48], [20, 11, 26], [176, 11, 26], [372, 12, 34], [392, 8, 18], [562, 17, 52], [586, 12, 32]]) tooth(x + tx, L.GY + 3, w, l, B, 'rgba(214,255,248,0.5)', true);
  // ferns and runners let down the skylight after the sun
  const vine = (vx, vy, l, seed, deep) => {
    const run = cr([[vx, vy], [vx + 3 * Math.sin(seed), vy + l * 0.4], [vx - 3 * Math.cos(seed), vy + l * 0.75], [vx + 2, vy + l]], false, 8);
    P.stroke(run, deep ? '#2f7c70' : '#58a878', 1.6);
    for (let k = 1; k < l / 6; k++) {
      const [a, d] = run[Math.min(run.length - 1, Math.round((k / (l / 6)) * (run.length - 1)))];
      const s = k % 2 ? 1 : -1;
      const z = 5.4 * (1 - (k / (l / 6)) * 0.5);
      P.add(poly(cr([[a, d], [a + s * z * 0.7, d - z * 0.3], [a + s * z * 1.25, d + z * 0.7], [a + s * z * 0.4, d + z * 0.6]], true, 4)), lin(a - z, d, a + z, d, deep ? [[0, '#3c8c78'], [1, '#58ac84']] : [[0, '#7cc880'], [1, '#c4ec98']]), true, { lw: 1 });
    }
  };
  for (const [vx, l, sd, deep] of [[s0 - 22, 34, 2, 1], [s0 - 9, 62, 1, 0], [s0 + 3, 30, 4, 0], [s1 - 2, 48, 3, 0], [s1 + 11, 76, 5, 0], [s1 + 24, 32, 6, 1]]) vine(vx, y + 96, l, sd, deep);
  // where the back of it has fallen in: the bay, and the morning on it
  const { at: W0, pts: win } = windowOf(L);
  // (the rock's own thickness, seen round its near side)
  const lip = win.map(([a, b]) => [W0[0] - 5 + (a - W0[0]) * 1.1, W0[1] + 3 + (b - W0[1]) * 1.1]);
  P.glow(wall, W0[0], W0[1], 100, '#ffe8c0', 0.6);
  P.detail(poly(lip), lin(W0[0] - 60, 0, W0[0] + 56, 0, [[0, '#c4ccb4'], [0.4, '#6ca4a4'], [1, '#2c5c74']]), { clip: wall });
  P.detail(poly(lip), lin(0, W0[1] - 60, 0, W0[1] + 50, [[0, 'rgba(24,50,84,0.4)'], [0.4, 'rgba(24,50,84,0)'], [0.8, 'rgba(255,240,206,0)'], [1, 'rgba(255,240,206,0.5)']]), { clip: wall });
  P.detail(poly(win), '#000', { comp: 'destination-out' });
  P.stroke([...win, win[0]], '#5c8c98', 1.1);
  // its floor
  const floor = [];
  for (let fx = x - 50; fx <= L.W + 20; fx += 8) floor.push([fx, groundY(L, fx) - 0.4]);
  const f = poly([...floor, [L.W + 60, L.GY], [L.W + 60, L.H + 84], [x - 64, L.H + 84], [x - 50, L.GY + 20]]);
  P.add(f, lin(0, L.GY - 4, 0, L.H + 10, [[0, '#c4dccc'], [0.12, '#7ca8ac'], [0.5, '#456888'], [1, '#2c345c']]), true, { lw: 1.6 });
  P.stroke(floor.map(([a, b]) => [a, b + 2]), 'rgba(240,255,244,0.85)', 2.6, { clip: f });
  // its own layers, older and colder than the beach's, with light caught in them
  for (let k = 0; k < 6; k++) {
    const pts = [];
    for (let fx = x - 60; fx <= L.W + 30; fx += 20) pts.push([fx, L.GY + 15 + k * 17 + (groundY(L, fx) - L.GY) * Math.max(0, 0.9 - k * 0.2) + 3.4 * Math.sin(fx * 0.017 + k * 1.9) + 2 * hash(Math.round(fx / 60) + k * 7)]);
    P.stroke(cr(pts, false, 3), k % 2 ? 'rgba(150,220,214,0.22)' : 'rgba(22,26,66,0.36)', k % 2 ? 2 : 3.2, { clip: f });
  }
  for (let k = 0; k < 60; k++) {
    const a = x + 40 + hash(k * 3) * 600;
    P.detail(ell(a, groundY(L, a) + 10 + hash(k * 7) * 90, 1.4 + hash(k) * 1.6, 1 + hash(k * 5)), k % 2 ? 'rgba(20,24,64,0.45)' : 'rgba(180,240,230,0.4)', { clip: f });
  }
  // two pockets where the rock has grown its own light
  for (const [ca, cb, r, v] of [[x + 92, L.GY + 64, 1.15, 0], [x + 424, L.GY + 66, 1.3, 1]]) {
    const c = v ? ['#f8f0ff', '#c8b0f8', '#9478d4', '#7860b8'] : ['#ecfffa', '#94ece0', '#50bcc4', '#3c90a8'];
    P.glow(f, ca, cb - 6, 46 * r, c[1], 0.5);
    P.detail(poly(cr([[ca - 26 * r, cb + 3], [ca - 14 * r, cb - 8 * r], [ca + 4 * r, cb - 11 * r], [ca + 20 * r, cb - 6 * r], [ca + 28 * r, cb + 4], [ca + 8 * r, cb + 11 * r], [ca - 14 * r, cb + 10 * r]], true, 6)), rgba('#1c2454', 0.5), { clip: f, blur: 2.4 });
    for (const [u, l, w, dx] of [[-0.62, 15, 4, -9], [0.66, 14, 4, 11], [-0.26, 22, 5, -4], [0.34, 19, 4.6, 6], [0.04, 27, 5.6, 1]]) {
      const [sn, cs] = [Math.sin(u), Math.cos(u)];
      const q = (a, h) => [ca + dx * r + sn * h * r + cs * a * r, cb + 6 * r - cs * h * r + sn * a * r];
      // (each rises out of the rock it grew from: its foot the rock's own colour)
      const foot = [[0, '#3c6084'], [0.2, '#3c6084']];
      P.detail(poly([q(-w, -3), q(-w, l * 0.74), q(-w * 0.1, l), q(w, l * 0.8), q(w, -3)]), lin(...q(0, 0), ...q(0, l), [...foot, [0.62, c[2]], [1, c[2]]]), { clip: f });
      P.detail(poly([q(-w, -3), q(-w, l * 0.74), q(-w * 0.1, l), q(-w * 0.16, l * 0.66), q(-w * 0.16, -3)]), lin(...q(0, 0), ...q(0, l), [...foot, [0.58, c[1]], [1, c[0]]]), { clip: f });
      P.detail(poly([q(-w * 0.16, l * 0.66), q(-w * 0.1, l), q(w, l * 0.8)]), rgba(c[0], 0.8));
    }
  }
  // a great coil of something that lived here before there was a beach
  ammonite(P, x + 236, L.GY + 62, 25, ['#a8ccd0', '#6c9cb0', '#4c7898'], f, 0.8);
  // the pool's bed, pale with sand and shells
  for (let k = 0; k < 9; k++) {
    const a = L.POOL.x1 + 14 + k * 14;
    (k % 3 ? fan : whelk)(P, a, groundY(L, a) - 1.6, 2.6 + hash(k) * 1.4, k % 3 ? hash(k) * 2 - 1 : k, k, 0.8);
  }
}, { out: OWN, lw: 1.7 });

export const headlandPiece = (L) => piece('db:headland', [L.TOP.x - 34, L.TOP.y - 14, L.W + 40, L.GY + 60], (P) => {
  const { x, y } = L.TOP;
  const [s0, s1] = SHAFT(L);
  const line = cr(faceLine(L), false, 6);
  const rest = cr([[s1 + 2, y + 98], ...roofRest(L)], false, 6);
  const e = L.W + 60;
  const left = [[s0, y - 2], ...cr([[s0 - 1, y + 14], [s0 + 5, y + 40], [s0 - 2, y + 70], [s0 - 10, y + 100]], false, 5)];
  const right = [...rest.slice().reverse(), ...cr([[s1 + 2, y + 98], [s1 - 5, y + 66], [s1 + 3, y + 36], [s1 - 1, y + 12]], false, 5), [s1, y - 2]];
  // two masses, the skylight's shaft between them; the turf runs over both
  const a = poly([[x - 2, y - 1], ...line.filter(([lx]) => lx < s0 - 12), ...left.slice().reverse()]);
  const b = poly([[e, y - 1], [e, L.GY + 70], ...right]);
  const fill = lin(0, y, 0, L.GY, [[0, ROCK[0]], [0.14, ROCK[1]], [0.4, ROCK[2]], [0.72, ROCK[3]], [1, '#7c4858']]);
  for (const s of [a, b]) P.add(s, fill, true, { lw: 1.8 });
  for (const s of [a, b]) {
    // beds of stone, warm and pale by turns, tilted as the sea left them
    for (let k = 0; k < 13; k++) {
      const by = y + 20 + k * 21;
      const pts = [];
      for (let lx = x - 30; lx <= e; lx += 34) pts.push([lx, by + (lx - x) * 0.035 + 4 * Math.sin(lx * 0.018 + k * 1.3) + 3 * hash(k * 5 + Math.round(lx / 34))]);
      P.detail(poly(ribbon(pts, () => 7 + 5 * hash(k * 3), { n: 4, caps: false })), k % 3 === 0 ? 'rgba(255,238,206,0.4)' : k % 3 === 1 ? 'rgba(150,72,84,0.24)' : 'rgba(255,196,160,0.3)', { clip: s });
      P.stroke(cr(pts.map(([u, v]) => [u, v + 5]), false, 4), 'rgba(122,60,76,0.4)', 1.3, { clip: s });
    }
    // cracks between blocks
  }
  // what the rock remembers
  ammonite(P, x + 104, y + 70, 21, ['#ffe0bc', '#f0b890', '#cc8c74'], a, 0.9);
  for (const [dx, dy, r, v] of [[206, 58, 4.6, 0], [220, 65, 3.4, 4], [496, 74, 4.4, 1], [510, 66, 3.2, 0]]) fan(P, x + dx, y + dy, r, dx, v, 0.9);
  // the light on the face, and the deep under the roof
  P.stroke(line.slice(0, 40).map(([u, v]) => [u + 3.4, v]), 'rgba(255,244,214,0.75)', 4, { clip: a, blur: 1.2 });
  P.stroke(line.map(([u, v]) => [u + 1, v - 4]), 'rgba(70,30,70,0.5)', 10, { clip: a, blur: 4 });
  P.stroke(rest.map(([u, v]) => [u + 4, v - 5]), 'rgba(50,26,70,0.55)', 12, { clip: b, blur: 4 });
  for (const s of [a, b]) P.stroke([...(s === a ? line.filter(([u]) => u > x + 60 && u < s0 - 12) : rest)].map(([u, v]) => [u + (s === b ? 2 : 0), v - 1.4]), 'rgba(140,240,226,0.5)', 2, { clip: s });
  for (const [sh, dir, c] of [[s0, 1, a], [s1, -1, b]]) P.stroke([[sh - 2 * dir, y + 8], [sh + 2 * dir, y + 44], [sh - 4 * dir, y + 90]], 'rgba(255,238,190,0.8)', 4, { clip: c, blur: 1 });
  // the turf along the top: one long mat, hanging over the edge in soft lobes
  const mat = [];
  const hem = [];
  for (let lx = x - 12; lx <= e; lx += 7) mat.push([lx, y - 1 - 2.4 * hash(Math.round(lx) * 3)]);
  hem.push(...fringe(e, x - 10, y + 3, 19, 1, (lx) => lx > s0 - 6 && lx < s1 + 14));
  const g = poly([...mat, ...cr(hem, false, 3), [x - 15, y + 5]]);
  P.add(g, lin(0, y - 4, 0, y + 24, [[0, LEAF[0]], [0.3, LEAF[1]], [0.75, LEAF[2]], [1, LEAF[3]]]), true, { lw: 1.6 });
  for (let i = 0; i < 190; i++) {
    const lx = x - 8 + i * 3.4;
    P.stroke([[lx, y + 4 + 3 * hash(i)], [lx + 1.6 - 3 * hash(i * 3), y - 2 - 2 * hash(i * 5)]], rgba(i % 3 ? LEAF[0] : LEAF[3], 0.55), 1.1, { clip: g });
    if (hash(i * 11) < 0.07) P.detail(ell(lx, y + 6 + 5 * hash(i * 2), 1.7, 1.7), ['#ffffff', '#ffd0e0', '#fff0a0'][i % 3], { clip: g });
  }
  // the skylight's rim: lashed driftwood you step across
  drift(P, [[s0 - 10, y + 5], [(s0 + s1) / 2, y + 4], [s1 + 12, y + 5]], 8, 12);
}, { out: OWN, lw: 1.8 });

// a shelf out of the headland's face, its root run in under the rock
export const shelfPiece = (w, v) => piece(`db:shelf${w},${v}`, [-12, -12, w + 46, 50], (P) => {
  const b = poly(cr([[-4, 1], [0, -1], [w * 0.4, -1.4], [w + 40, -1], [w + 42, 34], [w * 0.86, 38], [w * 0.6, 26], [w * 0.36, 22], [w * 0.14, 12], [-3, 7]], true, 6));
  P.add(b, lin(0, 0, 0, 40, [[0, ROCK[0]], [0.3, ROCK[1]], [0.7, ROCK[2]], [1, ROCK[3]]]), true, { lw: 1.8 });
  for (let k = 0; k < 3; k++) P.stroke(cr([[-4, 9 + k * 9], [w * 0.4, 11 + k * 9 + 2 * hash(v + k)], [w + 40, 9 + k * 10]], false, 5), k % 2 ? 'rgba(255,232,200,0.5)' : 'rgba(122,60,76,0.4)', 1.8, { clip: b });
  P.detail(b, lin(w - 16, 0, w + 40, 0, [[0, 'rgba(90,40,64,0)'], [1, 'rgba(90,40,64,0.4)']]), { clip: b });
  const mat = [];
  for (let x = -4; x <= w + 30; x += 7) mat.push([x, -1.4 - 2.2 * hash(x + v)]);
  const hem = fringe(w + 30, -4, 2, 11, v + 3);
  const g = poly([...mat, ...cr(hem, false, 3)]);
  P.add(g, lin(0, -4, 0, 13, [[0, LEAF[0]], [0.4, LEAF[1]], [1, LEAF[2]]]), true, { lw: 1.5 });
  for (let i = 0; i < w / 4; i++) P.stroke([[i * 4, 3], [i * 4 + 1 - 2 * hash(i), -2 - 2 * hash(i * 5)]], rgba(i % 3 ? LEAF[0] : LEAF[3], 0.5), 1, { clip: g });
}, { out: OWN, lw: 1.8 });
