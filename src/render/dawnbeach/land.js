// Dawnlight Beach's land, each stretch painted once: the sand and what's buried in it, the crabs' burrow under their
// castle, the headland and the grotto through its foot, its shelves.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { SAND, ROCK, WOOD, LEAF, hash, fan, whelk, starfish, drift } from './paint.js';
import { groundY } from './layout.js';

export const STRIP = 600;
// ---------- The sand ----------
export const sandPiece = (L, x0) => piece(`db:sand${x0}`, [x0, L.GY - 60, x0 + STRIP, L.H + 70], (P) => {
  const X1 = L.TOP.x + 70;
  const top = [];
  for (let x = -20; x <= X1; x += 6) top.push([x, groundY(L, x) - 0.6 + 0.8 * Math.sin(x * 0.09) * (hash(Math.round(x / 40)) - 0.3)]);
  // (it runs out thin over the grotto's rock)
  const b = poly([...top, ...cr([[X1, L.GY + 1], [X1 - 22, L.GY + 8], [X1 - 44, L.GY + 24], [X1 - 58, L.GY + 50], [X1 - 84, L.GY + 70], [X1 - 96, L.H], [X1 - 116, L.H + 84]], false, 6), [-20, L.H + 84]]);
  P.add(b, lin(0, L.GY - 46, 0, L.H + 10, [[0, SAND[0]], [0.34, SAND[1]], [0.6, SAND[2]], [0.86, SAND[3]], [1, SAND[4]]]), true, { lw: 1.6, lc: '#a8765c' });
  const line = (dy, x2 = X1) => top.filter(([x]) => x <= x2).map(([x, y]) => [x, y + dy]);
  // layers the tides have left, each following the ground less the deeper it lies
  for (let k = 0; k < 6; k++) {
    const y = L.GY + 18 + k * 15;
    const pts = [];
    for (let x = -20; x <= X1; x += 20) pts.push([x, y + (groundY(L, x) - L.GY) * Math.max(0, 0.8 - k * 0.14) + 3 * Math.sin(x * 0.013 + k * 1.7) + 1.6 * Math.sin(x * 0.041 + k)]);
    P.stroke(cr(pts, false, 3), k % 2 ? rgba(SAND[0], 0.55) : rgba(SAND[4], 0.34), k % 2 ? 2.2 : 3, { clip: b });
  }
  // speckle
  for (let k = 0; k < 420; k++) {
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
  // what's buried: shells, a starfish, a bottle, an old anchor, somebody's lost bucket, a giant's tooth of coral
  for (let k = 0; k < 40; k++) {
    const x = 30 + k * 45 + hash(k * 5) * 26;
    const d = 24 + hash(k * 3 + 1) * 66;
    const y = groundY(L, x) + d;
    const r = 3.4 + hash(k * 9) * 3;
    if (k % 4 === 0) whelk(P, x, y, r, k, 1);
    else if (k % 4 === 3) starfish(P, x, y, r + 1.4, hash(k) * 3, k % 8 === 3 ? undefined : ['#ffe8b0', '#f8c060', '#d89040', '#94582c']);
    else fan(P, x, y, r, hash(k * 2) * 5, k, 1);
  }
  const anchor = [[566, 838]];
  for (const [x, y] of anchor) {
    const C = '#8c7488';
    for (const [w, c] of [[6.4, '#54405c'], [3.6, C]]) {
      P.stroke([[x, y - 14], [x + 6, y + 18]], c, w);
      P.stroke([[x - 8, y - 5], [x + 12, y - 9]], c, w * 0.8);
      P.stroke(cr([[x - 14, y + 8], [x - 8, y + 19], [x + 6, y + 19], [x + 18, y + 12], [x + 21, y + 1]], false, 6), c, w);
      P.stroke(cr([[x, y - 14], [x - 5, y - 19], [x - 2, y - 25], [x + 3, y - 22], [x, y - 14]], false, 5), c, w * 0.6);
    }
    P.stroke(cr([[x + 1, y - 20], [x + 18, y - 14], [x + 32, y - 22], [x + 50, y - 14], [x + 64, y - 20]], false, 6), '#e8d4b4', 3.2);
    P.stroke(cr([[x + 1, y - 20], [x + 18, y - 14], [x + 32, y - 22], [x + 50, y - 14], [x + 64, y - 20]], false, 6), 'rgba(140,96,84,0.7)', 1);
  }
  // a letter in a bottle nobody's found
  const [bx, by] = [876, 846];
  const bot = poly(cr([[bx - 13, by - 4], [bx + 4, by - 7], [bx + 9, by - 4], [bx + 18, by - 3], [bx + 18, by + 2], [bx + 9, by + 3], [bx + 4, by + 5], [bx - 13, by + 3]], true, 4));
  P.add(bot, 'rgba(160,232,214,0.85)', true, { lw: 1.4, lc: '#4c9490' });
  P.detail(poly(cr([[bx - 9, by - 3], [bx + 3, by - 4.4], [bx + 3, by + 2.6], [bx - 9, by + 1.8]], true, 3)), '#fff4d8', { stroke: '#c89c70', slw: 0.7 });
  P.detail(ell(bx + 18, by - 0.4, 2, 2.6), '#c08c60');
  P.stroke([[bx - 10, by - 3.6], [bx + 2, by - 5.4]], 'rgba(255,255,255,0.9)', 1);
}, { out: '#a8765c', lw: 1.6 });

// the dune's bones: a great log the sand has heaped against
export const logPiece = () => piece('db:log', [-76, -26, 84, 14], (P) => {
  drift(P, [[-64, 4], [-30, -3], [10, -7], [52, -12], [70, -20]], (u) => 20 - 7 * u, 3, { lw: 1.7 });
  drift(P, [[30, -9], [38, -20], [50, -24]], (u) => 8 - 3 * u, 5);
  const c = [-63, 4];
  P.add(ell(c[0], c[1], 6, 10, -0.16), rad(c[0], c[1], 10, [[0, '#e8cca8'], [1, '#c0987c']]), true, { lw: 1.5, lc: WOOD[4] });
  for (const k of [0.3, 0.58, 0.82]) P.detail(ell(c[0], c[1], 6 * k, 10 * k, -0.16), 'rgba(0,0,0,0)', { stroke: 'rgba(126,86,76,0.6)', slw: 0.9 });
}, { out: WOOD[4], lw: 1.7 });

// ---------- The headland ----------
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
export const grottoPiece = (L) => piece('db:grotto', [L.TOP.x - 70, L.TOP.y - 4, L.W + 40, L.H + 70], (P) => {
  const { x, y } = L.TOP;
  const [s0, s1] = SHAFT(L);
  // its back wall, deep teal, lit from the pool below and the skylight above
  const wall = poly(cr([[x - 46, L.GY + 8], [x - 40, L.GY - 40], [x - 18, L.GY - 92], [x + 10, L.GY - 130], [x + 50, y + 60], [x + 160, y + 22], [x + 260, y + 10], [x + 340, y + 9], [x + 420, y + 9], [x + 520, y + 9], [x + 600, y + 14], [L.W + 60, y + 60], [L.W + 60, L.GY + 30], [x + 300, L.GY + 40]], true, 6));
  P.add(wall, lin(x, 0, L.W, 0, [[0, '#8c6c84'], [0.14, '#54627c'], [0.4, '#2c6478'], [0.75, '#2f5c78'], [1, '#33406a']]), true, { lw: 1.7, lc: '#4a3450' });
  P.detail(wall, lin(0, y + 60, 0, L.GY, [[0, 'rgba(24,20,56,0.6)'], [0.5, 'rgba(24,20,56,0)'], [1, 'rgba(110,240,220,0.22)']]), { clip: wall });
  P.glow(wall, (L.POOL.x1 + L.POOL.x2) / 2, L.GY, 190, '#6cf0dc', 0.55);
  P.glow(wall, (s0 + s1) / 2, y + 70, 120, '#ffe8b8', 0.6);
  // teeth of stone hanging at the back, rank behind rank, and others growing up to meet them
  const tooth = (tx, ty, w, l, c, lit, up) => {
    const q = up ? -1 : 1;
    const t = up ? poly(cr([[tx - w, ty + 6], [tx - w * 0.84, ty - l * 0.34], [tx - w * 0.46, ty - l * 0.8], [tx - w * 0.04, ty - l], [tx + w * 0.4, ty - l * 0.82], [tx + w * 0.82, ty - l * 0.3], [tx + w, ty + 6]], true, 6)) : poly(cr([[tx - w, ty - 6 * q], [tx - w * 0.72, ty + l * 0.3 * q], [tx - w * 0.28, ty + l * 0.74 * q], [tx + w * 0.04, ty + l * q], [tx + w * 0.34, ty + l * 0.7 * q], [tx + w * 0.7, ty + l * 0.26 * q], [tx + w, ty - 6 * q]], true, 5));
    P.detail(t, lin(tx - w, 0, tx + w, 0, [[0, c[0]], [0.55, c[1]], [1, c[0]]]), { clip: wall });
    if (up) {
      P.stroke(cr([[tx + w * 0.84, ty - l * 0.22], [tx + w * 0.5, ty - l * 0.76], [tx + w * 0.1, ty - l * 0.96]], false, 4), lit, 1.8, { clip: wall });
      for (const u of [0.3, 0.56]) P.stroke(cr([[tx - w, ty - l * u], [tx, ty - l * u + 4], [tx + w, ty - l * u]], false, 4), 'rgba(14,30,60,0.2)', 2, { clip: t });
      return;
    }
    P.stroke(cr([[tx + w * 0.62, ty + l * 0.2 * q], [tx + w * 0.3, ty + l * 0.66 * q], [tx + w * 0.08, ty + l * 0.94 * q]], false, 4), lit, 1.6, { clip: wall });
    for (const u of [0.22, 0.4, 0.58]) P.stroke(cr([[tx - w * (0.8 - u * 0.8), ty + l * u * q], [tx, ty + (l * u + 3) * q], [tx + w * (0.8 - u * 0.8), ty + l * u * q]], false, 4), 'rgba(14,30,60,0.22)', 1.3, { clip: wall });
  };
  for (let k = 0; k < 13; k++) tooth(x + 60 + k * 44 + 18 * hash(k * 3), y + 100, 17 + 9 * hash(k * 5), 44 + 62 * hash(k * 7), ['#284c68', '#346a80'], 'rgba(150,230,224,0.3)');
  for (let k = 0; k < 9; k++) tooth(x + 78 + k * 62 + 20 * hash(k * 11), y + 100, 13 + 8 * hash(k * 13), 34 + 46 * hash(k * 17 + 1), ['#2e6076', '#4c94a0'], 'rgba(196,255,244,0.5)');
  for (const [tx, w, l] of [[-12, 22, 46], [22, 14, 26], [182, 15, 30], [372, 15, 34], [394, 10, 18], [560, 22, 52], [586, 18, 34]]) tooth(x + tx, L.GY + 4, w, l, ['#2e6076', '#4c94a0'], 'rgba(196,255,244,0.5)', true);
  // where the back of it has fallen in: the bay, and the morning on it
  const W0 = [x + 238, L.GY - 72];
  const win = cr([[-50, 33], [-57, 4], [-44, -30], [-16, -50], [16, -47], [36, -25], [54, 4], [51, 34], [17, 39], [-20, 35]].map(([a, b]) => [W0[0] + a, W0[1] + b]), true, 6);
  // (the rock's own thickness, seen round its near side)
  const lip = win.map(([a, b]) => [W0[0] - 5 + (a - W0[0]) * 1.1, W0[1] + 3 + (b - W0[1]) * 1.1]);
  P.glow(wall, W0[0], W0[1], 100, '#ffe8c0', 0.6);
  P.detail(poly(lip), lin(W0[0] - 60, 0, W0[0] + 56, 0, [[0, '#c4ccb4'], [0.4, '#6ca4a4'], [1, '#2c5c74']]), { clip: wall, stroke: '#1c3c58', slw: 1.8 });
  for (const [a, b, l] of [[-58, -6, 9], [-50, -28, 8], [-57, 14, 8]]) P.stroke([[W0[0] + a, W0[1] + b], [W0[0] + a + l, W0[1] + b + 2]], 'rgba(28,60,88,0.5)', 1.3);
  P.detail(poly(win), '#000', { comp: 'destination-out' });
  P.stroke([...win, win[0]], '#1c3c58', 1.6);
  // shells set in the wall in swirls, as if somebody once had all the time in the world
  const C = [[x + 136, L.GY - 92], [x + 388, L.GY - 98], [x + 498, L.GY - 74]];
  C.forEach(([a, b], j) => {
    const n = [26, 30, 18][j];
    for (let k = 0; k < n; k++) {
      const u = k / n;
      const t = u * TAU * (j === 2 ? 1.7 : 2.2);
      const r = 5 + u * [34, 38, 24][j];
      P.detail(ell(a + Math.cos(t) * r, b + Math.sin(t) * r * 0.92, 2.6 + u, 2.2 + u * 0.8, t), k % 4 === 0 ? '#ffd0d8' : k % 4 === 2 ? '#ffeec4' : '#d4f4ec', { stroke: 'rgba(30,50,80,0.55)', slw: 0.8, clip: wall });
    }
    fan(P, a, b + 1, 6, 0, j, 1);
  });
  // its floor
  const floor = [];
  for (let fx = x - 50; fx <= L.W + 20; fx += 8) floor.push([fx, groundY(L, fx) - 0.4]);
  const f = poly([...floor, [L.W + 60, L.GY], [L.W + 60, L.H + 84], [x - 64, L.H + 84], [x - 50, L.GY + 20]]);
  P.add(f, lin(0, L.GY - 4, 0, L.H + 10, [[0, '#c4dccc'], [0.12, '#7ca8ac'], [0.5, '#456888'], [1, '#2c345c']]), true, { lw: 1.6, lc: '#2c345c' });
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
  for (const [ca, cb, r, v] of [[x + 112, L.GY + 52, 1, 0], [x + 306, L.GY + 74, 1.25, 1], [x + 432, L.GY + 44, 0.9, 0], [x + 560, L.GY + 66, 1.1, 1]]) {
    const c = v ? ['#f0e4ff', '#b49cf0', '#5c4c9c'] : ['#e0fff8', '#70e0d4', '#2c7c94'];
    P.glow(f, ca, cb, 34 * r, c[1], 0.5);
    for (const [u, l] of [[-0.9, 11], [0.8, 12], [-0.35, 17], [0.25, 20]]) {
      const tip = [ca + Math.sin(u) * l * r, cb - Math.cos(u) * l * r];
      const [nx, ny] = [Math.cos(u) * 3.4 * r, Math.sin(u) * 3.4 * r];
      const m = [ca + Math.sin(u) * l * r * 0.72, cb - Math.cos(u) * l * r * 0.72];
      P.add(poly([[ca - nx, cb - ny], [m[0] - nx, m[1] - ny], tip, [m[0] + nx, m[1] + ny], [ca + nx, cb + ny]]), lin(ca - nx, 0, ca + nx, 0, [[0, c[0]], [1, c[1]]]), true, { lw: 1.2, lc: c[2] });
    }
  }
  // a great coil of something that lived here before there was a beach
  const [gx, gy] = [x + 208, L.GY + 62];
  const coil = [];
  for (let t = 0; t < TAU * 2.4; t += 0.25) coil.push([gx + Math.cos(t) * 24 * (1 - t * 0.06), gy + Math.sin(t) * 21 * (1 - t * 0.06)]);
  P.stroke(cr(coil, false, 3), 'rgba(22,26,66,0.55)', 7);
  P.stroke(cr(coil, false, 3), '#a4ccd0', 3.8);
  for (let t = 0.2; t < TAU * 2; t += 0.42) P.stroke([[gx + Math.cos(t) * 26 * (1 - t * 0.06), gy + Math.sin(t) * 23 * (1 - t * 0.06)], [gx + Math.cos(t) * 21 * (1 - t * 0.06), gy + Math.sin(t) * 18 * (1 - t * 0.06)]], 'rgba(50,80,120,0.6)', 1);
  // the pool's bed, pale with sand and shells
  for (let k = 0; k < 9; k++) {
    const a = L.POOL.x1 + 14 + k * 14;
    (k % 3 ? fan : whelk)(P, a, groundY(L, a) - 1.6, 2.6 + hash(k) * 1.4, k % 3 ? hash(k) * 2 - 1 : k, k, 0.8);
  }
}, { out: '#4a3450', lw: 1.7 });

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
  for (const s of [a, b]) P.add(s, fill, true, { lw: 1.8, lc: ROCK[4] });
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
    for (let k = 0; k < 24; k++) {
      const cx = x + 16 + hash(k * 3.7) * 600;
      const cy = y + 34 + hash(k * 5.3) * 170;
      P.stroke([[cx, cy], [cx + 3 - 6 * hash(k), cy + 9], [cx + 1, cy + 17 + 6 * hash(k + 2)]], 'rgba(106,52,70,0.5)', 1.5, { clip: s });
      P.stroke([[cx + 1.6, cy], [cx + 4.6 - 6 * hash(k), cy + 9], [cx + 2.6, cy + 16]], 'rgba(255,232,200,0.5)', 1, { clip: s });
    }
  }
  // what the rock remembers: an ammonite, a fish, a fern of the sea, shells
  const amm = (cx, cy, r) => {
    P.detail(ell(cx, cy, r, r * 0.94), rad(cx - 3, cy - 4, r * 1.4, [[0, '#fff0d4'], [1, '#dca488']]), { clip: a, stroke: 'rgba(116,56,70,0.7)', slw: 1.4 });
    const sp = [];
    for (let t = 0; t < TAU * 2.6; t += 0.3) sp.push([cx + Math.cos(t) * r * (0.94 - t * 0.054), cy + Math.sin(t) * r * (0.88 - t * 0.05)]);
    P.stroke(cr(sp, false, 3), 'rgba(140,70,80,0.75)', 1.5);
    for (let k = 0; k < 16; k++) {
      const t = (k / 16) * TAU;
      P.stroke([[cx + Math.cos(t) * r * 0.66, cy + Math.sin(t) * r * 0.62], [cx + Math.cos(t + 0.1) * r * 0.92, cy + Math.sin(t + 0.1) * r * 0.86]], 'rgba(140,70,80,0.5)', 1.2);
    }
  };
  amm(x + 100, y + 72, 19);
  const fish = [x + 266, y + 62];
  P.stroke(cr([[fish[0] - 26, fish[1]], [fish[0], fish[1] - 3], [fish[0] + 24, fish[1] + 1]], false, 5), 'rgba(255,244,222,0.9)', 2.2);
  for (let k = 0; k < 9; k++) {
    const u = k / 8;
    const h = 9 * Math.sin(Math.PI * (0.16 + u * 0.8));
    P.stroke(cr([[fish[0] - 20 + u * 38 - 3, fish[1] - h], [fish[0] - 20 + u * 38, fish[1] - 2], [fish[0] - 20 + u * 38 - 3, fish[1] + h]], false, 4), 'rgba(255,244,222,0.8)', 1.4);
  }
  P.detail(poly(cr([[fish[0] + 22, fish[1] - 8], [fish[0] + 36, fish[1] - 3], [fish[0] + 38, fish[1] + 3], [fish[0] + 22, fish[1] + 8]], true, 5)), 'rgba(255,244,222,0.85)');
  P.detail(ell(fish[0] + 30, fish[1] - 1.4, 1.8, 1.8), 'rgba(116,56,70,0.8)');
  P.detail(poly(cr([[fish[0] - 24, fish[1]], [fish[0] - 37, fish[1] - 9], [fish[0] - 33, fish[1]], [fish[0] - 37, fish[1] + 9]], true, 4)), 'rgba(255,244,222,0.75)');
  for (let k = 0; k < 9; k++) if (k !== 1 && k !== 3 && k !== 4) fan(P, x + 40 + k * 64 + 20 * hash(k), y + 112 - 70 * hash(k * 3 + 2), 3.6 + 2 * hash(k), hash(k * 7) * 5, 4, 0.9);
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
  let k = 0;
  for (let lx = e; lx > x - 10; k++) {
    const w = 13 + 15 * hash(k * 3 + 1);
    const over = lx > s0 - 6 && lx < s1 + 14;
    const d = over ? 6 : 8 + 14 * hash(k * 7 + 2) ** 1.5;
    hem.push([lx - w * 0.28, y + d * 0.86], [lx - w * 0.52, y + d], [lx - w * 0.78, y + d * 0.84], [lx - w, y + 5]);
    lx -= w;
  }
  const g = poly([...mat, ...cr(hem, false, 3), [x - 15, y + 5]]);
  P.add(g, lin(0, y - 4, 0, y + 24, [[0, LEAF[0]], [0.3, LEAF[1]], [0.75, LEAF[2]], [1, LEAF[3]]]), true, { lw: 1.6, lc: LEAF[4] });
  for (let i = 0; i < 190; i++) {
    const lx = x - 8 + i * 3.4;
    P.stroke([[lx, y + 4 + 3 * hash(i)], [lx + 1.6 - 3 * hash(i * 3), y - 2 - 2 * hash(i * 5)]], rgba(i % 3 ? LEAF[0] : LEAF[3], 0.55), 1.1, { clip: g });
    if (hash(i * 11) < 0.16) P.detail(ell(lx, y + 6 + 5 * hash(i * 2), 1.7, 1.7), ['#ffffff', '#ffd0e0', '#fff0a0'][i % 3], { clip: g });
  }
  // the skylight's rim: lashed driftwood you step across
  drift(P, [[s0 - 10, y + 5], [(s0 + s1) / 2, y + 4], [s1 + 12, y + 5]], 8, 12);
}, { out: ROCK[4], lw: 1.8 });

// a shelf out of the headland's face, its root run in under the rock
export const shelfPiece = (w, v) => piece(`db:shelf${w},${v}`, [-12, -12, w + 46, 50], (P) => {
  const b = poly(cr([[-4, 1], [0, -1], [w * 0.4, -1.4], [w + 40, -1], [w + 42, 34], [w * 0.86, 38], [w * 0.6, 26], [w * 0.36, 22], [w * 0.14, 12], [-3, 7]], true, 6));
  P.add(b, lin(0, 0, 0, 40, [[0, ROCK[0]], [0.3, ROCK[1]], [0.7, ROCK[2]], [1, ROCK[3]]]), true, { lw: 1.8, lc: ROCK[4] });
  for (let k = 0; k < 3; k++) P.stroke(cr([[-4, 9 + k * 9], [w * 0.4, 11 + k * 9 + 2 * hash(v + k)], [w + 40, 9 + k * 10]], false, 5), k % 2 ? 'rgba(255,232,200,0.5)' : 'rgba(122,60,76,0.4)', 1.8, { clip: b });
  P.detail(b, lin(w - 16, 0, w + 40, 0, [[0, 'rgba(90,40,64,0)'], [1, 'rgba(90,40,64,0.4)']]), { clip: b });
  const mat = [];
  for (let x = -4; x <= w + 30; x += 7) mat.push([x, -1.4 - 2.2 * hash(x + v)]);
  const hem = [];
  for (let x = w + 30, k = 0; x > -4; k++) {
    const q = 11 + 11 * hash(k * 3 + v);
    const d = 5 + 8 * hash(k * 7 + v);
    hem.push([x - q * 0.3, d * 0.9], [x - q * 0.55, d], [x - q * 0.8, d * 0.86], [x - q, 3]);
    x -= q;
  }
  const g = poly([...mat, ...cr(hem, false, 3)]);
  P.add(g, lin(0, -4, 0, 13, [[0, LEAF[0]], [0.4, LEAF[1]], [1, LEAF[2]]]), true, { lw: 1.5, lc: LEAF[4] });
  for (let i = 0; i < w / 4; i++) P.stroke([[i * 4, 3], [i * 4 + 1 - 2 * hash(i), -2 - 2 * hash(i * 5)]], rgba(i % 3 ? LEAF[0] : LEAF[3], 0.5), 1, { clip: g });
}, { out: ROCK[4], lw: 1.8 });
