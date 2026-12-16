// Dawnlight Beach's far view (index.js drawDawnBack; layout.js BACK lists it for the checks): the sun just up over the
// sea, its light fanned across towers of cloud; the mainland with Sprout Village on its hill and Sunny Dock's lighthouse;
// the glitter on the water, two sailboats with no wind; an islet and a rock arch in their surf; the shallows,
// the waves rolling in one behind another.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { BACK } from './layout.js';

const [, FAR, SEA, MID, NEAR] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;

// ---------- Clouds: morning towers, heaped, their tops in the light, their bellies in the blue, the sun warming their feet ----------
// the edge is many puffs run together; inside it light and shade melt into each other, so no puff ever reads as a ball
const TOWERS = [
  // [how wide, how tall, [where a tower stands -1..1, how tall of it, how broad]...]
  [104, 92, [-0.5, 0.5, 0.3], [0.08, 1, 0.34], [0.56, 0.62, 0.28]],
  [108, 54, [-0.62, 0.6, 0.26], [-0.12, 1, 0.34], [0.5, 0.74, 0.3]],
  [58, 42, [-0.24, 1, 0.44], [0.46, 0.6, 0.34]],
];
const cloudPiece = (v) => piece(`db:back:tower${v}`, [-126, -108, 126, 8], (P) => {
  const [W, H, ...tops] = TOWERS[v];
  const puffs = [];
  const high = (u) => H * Math.max(...tops.map(([c, k, b]) => k * Math.max(0, 1 - Math.abs((u - c) / (b * 1.9)) ** 2.2)), 0.14 * (1 - u * u));
  for (let k = 0; k < 64; k++) {
    const u = -1 + (2 * (k + 0.5)) / 64;
    const r = H * (0.1 + 0.1 * hash(k * 3.7 + v)) * (1 - 0.35 * Math.abs(u)) + 3;
    puffs.push([u * W, -Math.max(2, high(u) - r * (0.7 + 0.5 * hash(k * 7.1))), r]);
  }
  for (let k = 0; k < 46; k++) {
    const u = (hash(k * 5.3 + v) * 2 - 1) * 0.9;
    const t = high(u) * (0.15 + 0.6 * hash(k * 2.9 + v));
    puffs.push([u * W, -t, H * (0.12 + 0.1 * hash(k * 9.1))]);
  }
  puffs.sort((a, b) => a[1] - b[1]);
  const all = new Path2D();
  for (const [x, y, r] of puffs) all.addPath(ell(x, y, r * 1.1, r));
  all.addPath(poly(Array.from({ length: 41 }, (_, i) => [(-1 + i / 20) * W, -high(-1 + i / 20) * 0.8]).concat([[W, 0], [-W, 0]])));
  P.detail(all, lin(0, -H, 0, 2, [[0, '#fff8ee'], [0.34, '#ffe6da'], [0.66, '#f6cad0'], [1, '#e4b0cc']]));
  for (const [x, y, r] of puffs) {
    P.detail(ell(x + r * 0.5, y + r * 0.62, r * 1.3, r * 1.1), rad(x + r * 0.5, y + r * 0.62, r * 1.3, [[0, 'rgba(214,160,196,0.2)'], [1, 'rgba(214,160,196,0)']]), { clip: all });
    P.detail(ell(x - r * 0.2, y - r * 0.24, r, r * 0.9), rad(x - r * 0.3, y - r * 0.4, r, [[0, 'rgba(255,252,242,0.62)'], [1, 'rgba(255,246,232,0)']]), { clip: all });
  }
  // (thinning away underneath into the warm air)
  P.detail(poly([[-130, -H * 0.42], [130, -H * 0.42], [130, 40], [-130, 40]]), lin(0, -H * 0.42, 0, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
}, { lw: 0 });
// the sun's light fanned up through the haze: two sets of soft beams, breathing one against the other
const beamsPiece = (v) => piece(`db:back:beams${v}`, [-330, -330, 330, 10], (P) => {
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI * (0.08 + ((k * 2 + v + 0.3 * hash(k + v * 9)) / 12) * 0.84);
    const w = 0.05 + 0.04 * hash(k * 3 + v);
    P.detail(poly([[0, 0], [Math.cos(a - w) * 320, Math.sin(a - w) * 320], [Math.cos(a + w) * 320, Math.sin(a + w) * 320]]), rad(0, 0, 320, [[0, 'rgba(255,236,190,0.3)'], [0.5, 'rgba(255,232,190,0.14)'], [1, 'rgba(255,232,190,0)']]), { blur: 9 });
  }
}, { lw: 0 });

// the sun's road on the water
const roadPiece = () => piece('db:back:road', [-110, -2, 110, 150], (P) => {
  P.detail(poly([[-16, 0], [16, 0], [62, 120], [-62, 120]]), lin(0, 0, 0, 124, [[0, 'rgba(255,240,184,0.75)'], [1, 'rgba(255,240,184,0)']]), { blur: 9 });
}, { lw: 0 });

const deepPiece = (c) => piece(`db:back:deep${c}`, [-112, -14, 112, 14], (P) => {
  P.detail(poly(cr([[-96, 0], [-60, -6], [-14, -4], [30, -8], [70, -3], [98, 1], [60, 6], [16, 4], [-30, 8], [-70, 4]], true, 6)), c, { blur: 2.4 });
}, { lw: 0 });

// ---------- The mainland ----------
const AIR = '#f0ccd0';
const haze = (c, k) => mixHex(c, AIR, k);
// a wood seen from the sea: its crowns run together along a line, lit on the sun's side
const wood = (P, line, size, c0, c1, seed) => {
  const top = [];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    for (let x = a[0]; x < b[0]; x += size * (0.8 + 0.5 * hash(seed + x))) top.push([x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]), size * (0.75 + 0.6 * hash(seed + x * 1.7))]);
  }
  const all = new Path2D();
  for (const [x, y, r] of top) all.addPath(ell(x, y - r * 0.3, r, r * 0.86));
  all.addPath(poly([...line, [line.at(-1)[0], 6], [line[0][0], 6]]));
  const y0 = Math.min(...line.map((q) => q[1])) - size;
  P.detail(all, lin(0, y0, 0, 4, [[0, c0], [1, c1]]));
  for (const [x, y, r] of top) {
    P.detail(ell(x + r * 0.3, y - r * 0.5, r * 0.6, r * 0.42), rgba('#fff2cc', 0.3), { clip: all, blur: 0.8 });
    P.detail(ell(x - r * 0.4, y + r * 0.3, r * 0.6, r * 0.5), rgba('#6c7ca0', 0.16), { clip: all, blur: 0.8 });
  }
};
// a house: its gable or its long side to the sea, wall, shade, roof, a lit window
const house = (P, x, y, w, c, side) => {
  const h = w * 0.62;
  const r = w * 0.56;
  P.detail(poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y + 2], [x - w / 2, y + 2]]), lin(x - w / 2, 0, x + w / 2, 0, [[0, '#e8ccd2'], [0.45, '#fff0e0'], [1, '#fff8ec']]));
  const roof = side ? poly([[x - w * 0.62, y - h + 0.6], [x - w * 0.4, y - h - r], [x + w * 0.4, y - h - r], [x + w * 0.62, y - h + 0.6]]) : poly([[x - w * 0.62, y - h + 0.6], [x, y - h - r * 1.25], [x + w * 0.62, y - h + 0.6]]);
  P.detail(roof, lin(x - w * 0.6, 0, x + w * 0.6, 0, [[0, mixHex(c, '#8c6c94', 0.3)], [1, mixHex(c, '#ffe8c8', 0.24)]]));
  // (a door, and one window with the lamp still on)
  P.detail(poly([[x - w * 0.26, y + 2], [x - w * 0.26, y - h * 0.5], [x - w * 0.04, y - h * 0.5], [x - w * 0.04, y + 2]]), '#c8949c');
  P.detail(poly([[x + w * 0.12, y - h * 0.3], [x + w * 0.12, y - h * 0.64], [x + w * 0.32, y - h * 0.64], [x + w * 0.32, y - h * 0.3]]), '#ffd48c');
};
const mainlandPiece = () => piece('db:back:mainland2', [-230, -86, 232, 8], (P) => {
  const ridge = (pts, c0, c1) => {
    const l = cr(pts, false, 8);
    const p = poly([...l, [l.at(-1)[0], 6], [l[0][0], 6]]);
    P.detail(p, lin(0, Math.min(...pts.map((q) => q[1])), 0, 4, [[0, c0], [1, c1]]));
    return p;
  };
  // the far hills, one behind another into the light
  ridge([[-228, 4], [-190, -18], [-150, -36], [-118, -46], [-86, -42], [-52, -58], [-20, -66], [14, -54], [52, -34], [92, -24], [130, -10], [176, 4]], haze('#b4a4dc', 0.36), haze('#e0c0dc', 0.62));
  const m = ridge([[-214, 4], [-176, -12], [-140, -24], [-100, -30], [-60, -44], [-24, -46], [16, -34], [64, -20], [112, -10], [160, 4]], haze('#9cb4c4', 0.34), haze('#d4ccc4', 0.5));
  for (const [x, y, l] of [[-100, -27, 34], [-30, -40, 40], [40, -24, 36]]) P.detail(ell(x + 8, y + 9, l, 7, 0.3), rgba('#fff0cc', 0.3), { clip: m, blur: 4 });
  // Sprout Village's hill: green slopes, the lane up, the roofs among their trees
  const h = ridge([[-190, 5], [-150, -6], [-112, -19], [-76, -29], [-44, -34], [-12, -30], [28, -17], [78, -8], [132, 5]], haze('#b4d48c', 0.22), haze('#a4c8a0', 0.4));
  P.detail(ell(-8, -22, 42, 10, 0.42), rgba('#fff2c0', 0.4), { clip: h, blur: 5 });
  P.detail(poly(ribbon(cr([[16, 4], [-4, -6], [-34, -9], [-50, -17], [-40, -24], [-30, -31]], false, 8), (u) => 3.6 - 2.4 * u, { n: 4 })), rgba('#fff0d4', 0.85), { clip: h });
  wood(P, [[-184, 3], [-140, -8], [-112, -12], [-92, -7], [-74, 4]], 6, haze('#84b494', 0.26), haze('#6ca094', 0.36), 3);
  const R = ['#f08c80', '#f0b468', '#ec8ca4', '#90a8dc'];
  for (const [x, y, w, c, s] of [[-66, -27.6, 8, 1, 1], [-20, -28, 8.4, 0, 0], [-80, -20, 9, 0, 0], [-56, -21.4, 9, 3, 1], [-13, -19, 9, 2, 1], [-70, -12, 10.4, 2, 1], [-24, -13, 9.6, 1, 0], [-50, -8.6, 10, 0, 0], [6, -9, 10, 3, 1]]) house(P, x, y, w, haze(R[c], 0.14), s);
  for (const [x, y, r] of [[-90, -15, 5], [-73, -22, 3.6], [-60, -14, 4.4], [-35, -20, 4.6], [-38, -8, 5], [-8, -11, 4.6], [-13, -24, 3.6], [20, -8, 5.4], [-82, -7, 5]]) {
    P.detail(ell(x, y, r, r * 0.9), lin(x - r, 0, x + r, 0, [[0, haze('#6ca48c', 0.2)], [1, haze('#a8cc94', 0.16)]]));
  }
  // its mill, the sails stopped where the wind left them
  P.detail(poly(cr([[-49, -30], [-46.6, -47], [-41.4, -47], [-39, -30]], true, 2)), lin(-49, 0, -39, 0, [[0, '#e4c8d0'], [0.6, '#fff6e8'], [1, '#fffaf0']]));
  P.detail(poly(cr([[-48.2, -46], [-47, -50], [-44, -53], [-41, -50], [-39.8, -46]], false, 5)), lin(-48, 0, -40, 0, [[0, '#b87c84'], [1, '#ec9c8c']]));
  for (let k = 0; k < 4; k++) {
    const a = 0.42 + (k * TAU) / 4;
    const [c, q] = [Math.cos(a), Math.sin(a)];
    const at2 = (u, v) => [-43.4 + c * u - q * v, -47.6 + q * u + c * v];
    P.detail(poly([at2(3, 0), at2(14, 0), at2(14, 3.2), at2(3, 2.4)]), rgba('#fffaf0', 0.9));
    P.stroke([at2(0, 0), at2(14.4, 0)], haze('#a47c8c', 0.1), 1);
  }
  wood(P, [[12, 4], [40, -4], [78, -2], [106, 4]], 5.4, haze('#8cbc94', 0.24), haze('#74a898', 0.34), 8);
  // Sunny Dock: the long quay on its piles, its sheds, the light at the end of it
  P.detail(poly([[92, -4.6], [196, -4.6], [196, -1.8], [92, -1.8]]), lin(0, -5, 0, -1, [[0, haze('#e8c4a8', 0.1)], [1, haze('#a8849c', 0.2)]]));
  for (let x = 98; x < 196; x += 12) P.stroke([[x, -2], [x, 5]], haze('#a07c94', 0.2), 1.5);
  house(P, 116, -4, 12, haze('#90a8dc', 0.16), 1);
  house(P, 134, -4, 9, haze('#f0b468', 0.16), 0);
  P.detail(poly(cr([[164, 4], [167, -5], [176, -8], [188, -5], [192, 4]], true, 4)), haze('#b498a8', 0.2));
  const tower = poly([[170.4, -6], [173, -38], [181, -38], [183.6, -6]]);
  P.detail(tower, lin(170, 0, 184, 0, [[0, '#e0c0cc'], [0.5, '#fff6ec'], [1, '#fffaf2']]));
  for (const [a, b] of [[-14, -21], [-29, -35]]) P.detail(poly(cr([[166, a], [177, a + 1], [188, a], [188, b], [177, b + 1], [166, b]], true, 2)), lin(170, 0, 184, 0, [[0, '#d07c88'], [1, '#f8a094']]), { clip: tower });
  P.detail(poly([[170.6, -38], [183.4, -38], [183.4, -39.8], [170.6, -39.8]]), haze('#a47c90', 0.1));
  P.detail(poly([[173.4, -39.8], [180.6, -39.8], [180.6, -45.6], [173.4, -45.6]]), '#fff0b4');
  P.detail(poly(cr([[171.8, -45.4], [174, -49], [177, -51], [180, -49], [182.2, -45.4]], false, 5)), '#d8808c');
  // the haze it all stands in
  P.detail(poly([[-230, -14], [232, -14], [232, 8], [-230, 8]]), lin(0, -14, 0, 4, [[0, rgba('#ffe8cc', 0)], [1, rgba('#ffe8cc', 0.62)]]), { comp: 'source-atop' });
}, { lw: 0 });
const sailPiece = () => piece('db:back:sail2', [-22, -42, 22, 20], (P) => {
  // a little gaff boat going nowhere: main and jib hung slack, every fold straight down
  P.stroke([[-1, -2], [-1, -37]], '#b08c94', 1.3);
  P.stroke([[-1, -35], [15, -4]], rgba('#b08c94', 0.5), 0.6);
  const main = poly([...cr([[-2, -29], [-9, -34], [-13, -33]], false, 4), ...cr([[-13, -33], [-12, -22], [-14.4, -12], [-14, -5]], false, 5), ...cr([[-14, -5], [-8, -3.6], [-2, -5]], false, 4)]);
  P.detail(main, lin(-14, 0, -2, 0, [[0, '#f0d0d8'], [0.6, '#fff8ee'], [1, '#fffcf4']]));
  for (const x of [-10.4, -6.4]) P.detail(poly(ribbon([[x, -32], [x + 0.8, -18], [x - 0.6, -4]], (u) => 0.8 + 1.6 * u, { n: 6 })), rgba('#d8a8bc', 0.4), { clip: main });
  const jib = poly([...cr([[0.4, -32], [6, -18], [13.6, -5]], false, 5), ...cr([[13.6, -5], [8, -6], [2, -5]], false, 4)]);
  P.detail(jib, lin(0, 0, 13, 0, [[0, '#fff8ee'], [1, '#f4d8d8']]));
  P.detail(poly([...cr([[-16, -4], [-8, -2.4], [4, -2.4], [16, -5]], false, 5), ...cr([[16, -5], [12, 1], [8, 3.4], [-11, 3.4], [-15, 1], [-16, -4]], false, 4)]), lin(0, -4, 0, 4, [[0, '#f0a898'], [1, '#b8808c']]));
  P.stroke(cr([[-16, -4], [-8, -2.4], [4, -2.4], [16, -5]], false, 5), '#fff4e0', 1);
  // and herself in the water
  P.detail(poly(cr([[-12, 4], [11, 4], [8, 7.6], [-9, 7.6]], true, 4)), rgba('#b8808c', 0.24));
  P.detail(poly([[-12, 8], [8, 8], [5, 18], [-9, 18]]), lin(0, 8, 0, 18, [[0, 'rgba(255,248,238,0.34)'], [1, 'rgba(255,248,238,0)']]), { blur: 0.8 });
}, { lw: 0 });

// ---------- The islet and the arch ----------
const ROCK = ['#fcd8b4', '#eab49c', '#c08c98', '#947094'];
const PALM = ['#c4e09c', '#8cc494', '#5c9c90', '#4c8488'];
// a palm out there: a crown of feathers, the near ones lit, the far ones in shade
function farPalm(P, x, y, h, lean, seed) {
  const top = [x + lean, y - h];
  P.detail(poly(ribbon([[x, y + 2], [x + lean * 0.16, y - h * 0.46], top], (u) => 3.4 - 1.5 * u, { n: 8 })), lin(x - 2, 0, x + 3, 0, [[0, '#a88494'], [1, '#e4bc9c']]));
  // each feather arches out and over, its leaflets hanging from it
  const feather = (dx, dy, l, c) => {
    const L = cr([top, [top[0] + dx * l * 0.5, top[1] + dy * l * 0.9 - l * 0.12], [top[0] + dx * l, top[1] + dy * l * 0.7 + l * 0.2]], false, 10);
    const up = [];
    const dn = [];
    L.forEach(([px, py], i) => {
      const u = i / (L.length - 1);
      const w = l * 0.2 * Math.sin(Math.PI * (0.08 + 0.9 * u)) ** 0.7;
      up.push([px, py - w * 0.4]);
      dn.push([px + dx * w * 0.5, py + w * (i % 2 ? 1.15 : 0.7)]);
    });
    P.detail(poly([...up, ...dn.reverse()]), c);
  };
  for (const [dx, dy, l, c] of [[-0.8, 0.14, 20, 3], [0.8, 0.14, 20, 3], [-0.46, -0.6, 19, 2], [0.5, -0.6, 19, 2], [-1, -0.12, 23, 1], [1, -0.1, 23, 1], [-0.86, -0.42, 23, 0], [0.88, -0.4, 23, 0], [0.1, -0.8, 14, 1]]) feather(dx, dy + 0.1 * (hash(seed + l + dx) - 0.5), l * (0.92 + 0.16 * hash(seed + dx * 5)), PALM[c]);
}
// low bushes run together along a line
const scrub = (P, pts, seed) => {
  const all = new Path2D();
  const q = [];
  for (const [x0, x1, y, r] of pts) for (let x = x0; x <= x1; x += r * 0.9) q.push([x, y - r * 0.3 * hash(seed + x), r * (0.7 + 0.5 * hash(seed + x * 3))]);
  for (const [x, y, r] of q) all.addPath(ell(x, y, r, r * 0.76));
  P.detail(all, lin(0, Math.min(...q.map((k) => k[1] - k[2])), 0, Math.max(...q.map((k) => k[1] + 2)), [[0, PALM[0]], [0.5, PALM[1]], [1, PALM[2]]]));
  for (const [x, y, r] of q) P.detail(ell(x + r * 0.2, y - r * 0.34, r * 0.5, r * 0.26), rgba('#fff6cc', 0.36), { clip: all, blur: 0.8 });
};
const boulder = (P, pts, x0, x1) => {
  const b = poly(cr(pts, true, 5));
  P.detail(b, lin(x0, 0, x1, 0, [[0, ROCK[2]], [0.55, ROCK[1]], [1, ROCK[0]]]));
  return b;
};
const isletPiece = () => piece('db:back:islet2', [-116, -92, 116, 12], (P) => {
  farPalm(P, -40, -8, 44, -12, 1);
  farPalm(P, 14, -12, 60, 12, 5);
  farPalm(P, 36, -8, 38, 16, 9);
  boulder(P, [[-84, 6], [-78, -8], [-66, -15], [-54, -11], [-48, 6]], -84, -48);
  scrub(P, [[-46, -14, -11, 6], [2, 34, -13, 5.4], [46, 60, -6, 4.4]], 4);
  const b = poly([...cr([[-114, 9], [-100, 4], [-76, -3], [-40, -9], [0, -13], [40, -9], [78, -2], [102, 4], [114, 9]], false, 8)]);
  P.detail(b, lin(0, -13, 0, 9, [[0, '#fff6dc'], [0.5, '#fce0b8'], [1, '#e8b8a8']]));
  P.detail(poly(ribbon(cr([[-90, 5], [-30, 1], [30, 1], [92, 5]], false, 8), (u) => 5 * Math.sin(Math.PI * u), { n: 4 })), rgba('#d8a08c', 0.3), { clip: b, blur: 1.4 });
}, { lw: 0 });
const archPiece = () => piece('db:back:arch2', [-96, -122, 116, 16], (P) => {
  const out = [[-74, 9], [-70, -16], [-73, -40], [-62, -66], [-52, -86], [-30, -101], [-4, -107], [22, -103], [42, -90], [58, -68], [64, -44], [74, -20], [84, 9]];
  const hole = [[40, 9], [36, -14], [34, -34], [24, -52], [8, -63], [-10, -60], [-22, -46], [-27, -26], [-26, -8], [-30, 9]];
  const b = poly([...cr(out, false, 7), ...cr(hole, false, 7)]);
  P.detail(b, lin(-74, 0, 84, 0, [[0, ROCK[3]], [0.3, ROCK[2]], [0.62, ROCK[1]], [1, ROCK[0]]]));
  // its thickness, inside the hole on the far side, and the shade under the crown
  P.detail(poly([...cr(hole.slice(4), false, 7), ...cr([[-36, 9], [-34, -10], [-36, -30], [-30, -52], [-14, -68], [8, -70]], false, 7)]), rgba('#7c5c88', 0.4), { clip: b, blur: 1.4 });
  P.detail(poly(ribbon(cr([[-20, -56], [4, -66], [26, -56], [38, -34]], false, 8), () => 8, { n: 4 })), rgba('#ffe4c4', 0.36), { clip: b, blur: 2 });
  // beds of stone, worn back by turns, following its lean
  for (let k = 0; k < 8; k++) {
    const y = -92 + k * 13 + 3 * hash(k);
    P.detail(poly(ribbon(cr([[-84, y + 7], [-44, y + 2], [0, y - 1], [44, y - 3], [92, y - 6]], false, 8), (u) => 3 + 4 * hash(k * 3 + Math.round(u * 7)), { n: 3 })), k % 2 ? rgba('#fff0d4', 0.3) : rgba('#9c6c8c', 0.24), { clip: b, blur: 0.7 });
  }
  // turf over its back, thick on top and thinning down its shoulders
  const back = cr(out.slice(3, 10), false, 9);
  const turf = poly([...back.map(([x, y]) => [x * 1.03, y - 4]), ...back.map(([x, y], i) => [x * 0.93, y + 3 + 13 * Math.sin((Math.PI * i) / (back.length - 1)) * (0.55 + 0.45 * hash(Math.floor(i / 3) * 3.3)) + (i % 3) * 1.4]).reverse()]);
  P.detail(turf, lin(0, -108, 0, -70, [[0, PALM[0]], [0.5, PALM[1]], [1, PALM[2]]]), { clip: b });
  const r = boulder(P, [[84, 9], [86, -10], [94, -20], [104, -12], [110, 9]], 84, 110);
  P.detail(ell(98, -14, 7, 2.6), rgba(PALM[1], 0.8), { clip: r });
  P.detail(poly([[-96, -8], [116, -8], [116, 12], [-96, 12]]), lin(0, -8, 0, 9, [[0, rgba('#8ce0d8', 0)], [1, rgba('#8ce0d8', 0.5)]]), { comp: 'source-atop' });
}, { lw: 0 });

// ---------- Who passes ----------
// (a soft shape with two long wings that fold as they come down)
function pelican(ctx, x, y, s, f) {
  ctx.fillStyle = 'rgba(150,118,160,0.8)';
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x - 1.6 * s, y);
    ctx.quadraticCurveTo(x + d * 4 * s, y - (2 + 4.4 * f) * s, x + d * 10.5 * s, y - 3.4 * s * f + 0.8 * s);
    ctx.quadraticCurveTo(x + d * 5 * s, y - (0.2 + 2.6 * f) * s, x + 1.8 * s, y + 1.1 * s);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(x, y + 0.4 * s, 3.4 * s, 1.3 * s, -0.1, 0, TAU);
  ctx.ellipse(x + 3.8 * s, y - 0.7 * s, 1.3 * s, 1 * s, 0, 0, TAU);
  ctx.moveTo(x + 4.6 * s, y - 1.2 * s);
  ctx.lineTo(x + 8 * s, y + 0.5 * s);
  ctx.lineTo(x + 4.2 * s, y + 0.2 * s);
  ctx.fill();
}
// the surf round something's foot, breathing
function surf(ctx, x, y, w, time, a = 0.9) {
  for (let k = 0; k < 2; k++) {
    const b = 0.5 + 0.5 * Math.sin(time * 0.9 + k * 2.4 + x * 0.01);
    ctx.fillStyle = rgba('#ffffff', a * (k ? 0.4 : 0.8) * (0.6 + 0.4 * b));
    ctx.beginPath();
    ctx.ellipse(x, y + 1 + k * 2.4 + b * 1.4, w * (1 + 0.05 * b + k * 0.08), 1.6 + 0.8 * b, 0, 0, TAU);
    ctx.fill();
  }
}

// [x on the screen at the map's west end, how high, cloud, size, its drift a second] (no wind: they hardly move)
const CLOUDS = [[110, 58, 1, 1.1], [275, 18, 2, 0.8], [440, 64, 0, 1.1], [660, 34, 1, 0.9], [868, 52, 0, 1]];

export function drawBack(ctx, cam, width, height, time, layerY, map, L) {
  const night = clamp(map.night ?? 0, 0, 1);
  const hy = layerY(120, 0.1);
  const sunX = width * 0.62 - cam.x * 0.02;
  const sunY = hy - 40;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  // the sky
  const sky = ctx.createLinearGradient(0, hy - 330, 0, hy);
  for (const [o, d, n] of [[0, '#86b4ea', '#141440'], [0.4, '#b8c8ee', '#262660'], [0.68, '#ffcfc0', '#4a3c86'], [0.88, '#ffe0b0', '#7a5aa0'], [1, '#fff2cc', '#a880b4']]) sky.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 70; i++) {
    const y = hash(i * 3) * (hy - 30);
    ctx.fillStyle = rgba(i % 4 ? '#ffffff' : '#ffe6b0', night * (0.35 + 0.45 * Math.sin(time * (0.8 + hash(i)) + i * 2)) * (1 - y / hy * 0.6));
    ctx.beginPath();
    ctx.arc(hash(i * 7) * width, y, 0.6 + hash(i * 5) * 0.9, 0, TAU);
    ctx.fill();
  }
  // the sun and its fan of light (the moon by night)
  const breathe = 0.5 + 0.5 * Math.sin(time * 0.5);
  glow(ctx, sunX, sunY, 250, mixHex('#fff0b8', '#8c8cf0', night), 0.75 - 0.35 * night);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const v of [0, 1]) {
    ctx.globalAlpha = (0.62 + 0.38 * Math.sin(time * 0.32 + v * Math.PI)) * (1 - 0.88 * night);
    at(ctx, beamsPiece(v), sunX, sunY, 0.014 * Math.sin(time * 0.17 + v * 2));
  }
  ctx.restore();
  glow(ctx, sunX, sunY, 46, mixHex('#fffdf0', '#dcd8ff', night), 0.8);
  ctx.fillStyle = mixHex('#fffdf0', '#f4f0ff', night);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 21 + 0.5 * breathe, 0, TAU);
  ctx.fill();
  // the clouds, hardly moving
  ctx.globalAlpha = 1 - 0.45 * night;
  for (const [x, up, v, s] of CLOUDS) {
    const px = pmod(x - cam.x * FAR + time * 0.35 + 180, width + 360) - 180;
    at(ctx, cloudPiece(v), px, hy - up - 14 + 0.8 * Math.sin(time * 0.3 + x), 0, s);
  }
  ctx.globalAlpha = 1;
  // pelicans going over, one behind another
  if (night < 0.6) {
    const u = (time * 13) % (width + 520);
    for (let k = 0; k < 3; k++) {
      const x = u - 60 - k * 19;
      const beat = Math.max(-0.4, Math.sin(time * 4.4 - k * 0.6)) * (Math.sin(time * 0.45 - k * 0.3) > -0.2 ? 1 : 0.15);
      pelican(ctx, x, hy - 104 + 5 * Math.sin(time * 0.5 - k * 0.5) + k * 3.4, 0.9, beat);
    }
  }
  // the mainland, its lighthouse turning
  const mx = 196 - cam.x * FAR;
  const turn = time * 0.7;
  const beam = Math.cos(turn);
  const lx = mx + 177;
  const beamW = 120 * beam;
  const bg = ctx.createLinearGradient(lx, 0, lx + beamW, 0);
  bg.addColorStop(0, rgba('#fff4b8', 0.3 + 0.35 * night));
  bg.addColorStop(1, rgba('#fff4b8', 0));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(lx, hy - 42);
  ctx.lineTo(lx + beamW, hy - 54);
  ctx.lineTo(lx + beamW, hy - 30);
  ctx.fill();
  at(ctx, mainlandPiece(), mx, hy + 1);
  glow(ctx, lx, hy - 42, 9 + 5 * Math.max(0, Math.sin(turn)), '#fff2a8', 0.7 + 0.3 * Math.max(0, Math.sin(turn)));
  if (night > 0.2) for (const [x, y] of [[-66, -30], [-80, -22], [-56, -24], [-13, -21], [-70, -14], [-24, -15], [-50, -11], [6, -12], [116, -7]]) glow(ctx, mx + x, hy + y, 4, '#ffdf90', night);

  // ---------- the sea ----------
  const sea = ctx.createLinearGradient(0, hy, 0, hy + 190);
  for (const [o, d, n] of [[0, '#ffe2b8', '#8c74b8'], [0.06, '#b8e0dc', '#4c5aa4'], [0.3, '#6cccd8', '#2c4a92'], [0.62, '#58d4d0', '#2a5c9c'], [1, '#a4f0dc', '#4a8cb8']]) sea.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sea;
  ctx.fillRect(0, hy, width, height - hy + 2);
  // the sun's road on it
  ctx.globalAlpha = 1 - 0.35 * night;
  at(ctx, roadPiece(), sunX, hy + 1);
  ctx.globalAlpha = 1;
  for (let i = 0; i < 46; i++) {
    const d = hash(i * 3.3);
    const y = hy + 2 + d * d * 118;
    const w = 5 + d * 13;
    const tw = Math.max(0, Math.sin(time * (1.4 + hash(i * 5)) + i * 2.4));
    ctx.fillStyle = rgba('#fffbe0', tw * (0.95 - 0.4 * d));
    ctx.beginPath();
    ctx.ellipse(sunX + (hash(i * 9) - 0.5) * (34 + d * 120) + 3 * Math.sin(time * 0.8 + i), y, w * (0.5 + 0.5 * tw), 0.7 + d * 0.9, 0, 0, TAU);
    ctx.fill();
  }
  // where it runs deep and where it runs over sand: long soft patches, each sliding at its own depth
  for (const [x, dep, w, h, f, c, al] of [[60, 20, 150, 5, 0.09, '#3fa8c8', 0.4], [360, 27, 190, 6, 0.1, '#b4f4e4', 0.4], [620, 40, 170, 8, 0.13, '#34a4c4', 0.4], [180, 52, 200, 9, 0.16, '#a8f4e0', 0.36], [470, 66, 210, 11, 0.19, '#36a8c0', 0.36], [760, 60, 180, 10, 0.17, '#b0f6e4', 0.36], [40, 84, 190, 12, 0.22, '#3cacc0', 0.32]]) {
    const px = pmod(x - cam.x * f + 6 * Math.sin(time * 0.2 + x) + 220, width + 440) - 220;
    ctx.globalAlpha = al * (1 - 0.6 * night);
    at(ctx, deepPiece(c), px, hy + dep, 0, w / 100, (h / 10) * (1 + 0.08 * Math.sin(time * 0.5 + x)));
  }
  ctx.globalAlpha = 1;
  // the swell: crests sliding by, closer and longer the nearer they are
  for (let r = 0; r < 11; r++) {
    const d = (r + 1) / 11;
    const y = hy + 5 + d * d * 128;
    const f = 0.06 + d * 0.34;
    const step = 62 + d * 92;
    const off = pmod(-cam.x * f - time * (2 + d * 5) * (r % 2 ? 1 : -0.6) + r * 37, step);
    for (let x = off - step; x < width + step; x += step) {
      const k = hash(Math.round((x - off) / step) * 3 + r * 17);
      const l = (10 + d * 24) * (0.5 + k * 0.8);
      const b = 0.5 + 0.5 * Math.sin(time * 1.1 + k * 9 + r);
      ctx.strokeStyle = rgba(r % 3 ? '#ffffff' : '#2f9cb8', (r % 3 ? 0.5 : 0.26) * (0.35 + 0.65 * b) * (1 - 0.5 * night));
      ctx.lineWidth = 0.8 + d * 1.2;
      ctx.beginPath();
      ctx.moveTo(x - l, y + k * 4);
      ctx.quadraticCurveTo(x - l * 0.4, y + k * 4 - 1.6 - d * 1.6, x, y + k * 4 - 0.4);
      ctx.quadraticCurveTo(x + l * 0.5, y + k * 4 + 1 + d, x + l, y + k * 4 - 0.4);
      ctx.stroke();
    }
  }
  // two sailboats, going nowhere
  for (const [x, dep, s, ph] of [[96, 13, 0.8, 0], [452, 22, 1.15, 2]]) at(ctx, sailPiece(), x - cam.x * SEA * 0.6, hy + dep + 0.8 * Math.sin(time * 0.9 + ph), 0.03 * Math.sin(time * 0.7 + ph), s);
  // ---------- the islet and the arch ----------
  const my = layerY(82, 0.14);
  for (const [x, art, w] of [[60, isletPiece, 92], [620, archPiece, 70], [980, isletPiece, 92]]) {
    const px = x - cam.x * MID;
    if (px < -130 || px > width + 130) continue;
    ctx.fillStyle = rgba('#2c8ca8', 0.24);
    ctx.beginPath();
    ctx.ellipse(px, my + 8, w * 1.1, 6, 0, 0, TAU);
    ctx.fill();
    at(ctx, art(), px, my);
    if (art === archPiece) for (const [dx, q] of [[-50, 27], [62, 28]]) surf(ctx, px + dx, my + 6, q, time);
    else surf(ctx, px, my + 5, w * 1.12, time);
  }
  // ---------- the shallows: waves rolling in, breaking, running out to lace ----------
  const s0 = layerY(62, 0.18);
  const s1 = layerY(-26, 0.3);
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.085 + k / 4) % 1;
    const y = s0 + (s1 - s0) * (u * u * 0.6 + u * 0.4);
    const a = Math.min(1, u * 4) * Math.min(1, (1 - u) * 5) * (1 - 0.4 * night);
    const amp = 1.4 + u * 4;
    const X = (x) => y + amp * Math.sin((x + cam.x * NEAR) * 0.021 + k * 2.1) + amp * 0.5 * Math.sin((x + cam.x * NEAR) * 0.053 - k * 3 + time * 0.3);
    // (its dark face, then its crest)
    const face = ctx.createLinearGradient(0, y - 4, 0, y + 10 + u * 8);
    face.addColorStop(0, rgba('#2aa4b4', 0.4 * a));
    face.addColorStop(1, rgba('#2aa4b4', 0));
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.moveTo(-10, X(-10));
    for (let x = 0; x <= width + 16; x += 16) ctx.lineTo(x, X(x));
    ctx.lineTo(width + 16, y + 26);
    ctx.lineTo(-10, y + 26);
    ctx.fill();
    // (the foam: a soft line with round laps hanging off it, long and short, sliding along as it comes)
    ctx.fillStyle = rgba('#ffffff', 0.92 * a);
    ctx.beginPath();
    ctx.moveTo(-10, X(-10) - 0.6);
    for (let x = 0; x <= width + 16; x += 8) ctx.lineTo(x, X(x) - 0.6 - u * 0.8);
    for (let x = width + 16; x >= -12; x -= 4) {
      const q = x + cam.x * NEAR;
      const lap = 0.5 + 0.28 * Math.sin(q * 0.11 + k * 4 + time * 0.25) + 0.22 * Math.sin(q * 0.047 - k * 2);
      ctx.lineTo(x, X(x) + 0.7 + u * 5.4 * Math.max(0, lap) ** 1.5);
    }
    ctx.fill();
  }
  ctx.restore();
}
