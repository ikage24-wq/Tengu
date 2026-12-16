// The Practice Field's far view (index.js drawFieldBack; layout.js BACK lists it for the checks): a clear morning over
// the isle, tall clouds standing on the sea with the beach's arch at one end and Sunny Dock's lighthouse at the other;
// soft hills with blossom trees along them and a thread of smoke going straight up; then bamboo behind the dojo, and
// sunflowers behind the cubs' meadow. Cool green, then pink, then gold, as you walk through it.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { cloudTower, wood, house, lighthouse, softTree } from '../farkit.js';
import { BACK } from './layout.js';

const [, FAR, SEA, MID, NEAR] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;

// ---------- Clouds: tall and quiet, standing on the sea ----------
const TOWERS = [
  [98, 98, [-0.46, 0.54, 0.32], [0.06, 1, 0.34], [0.58, 0.46, 0.28]],
  [116, 52, [-0.66, 0.56, 0.26], [-0.14, 0.86, 0.32], [0.44, 1, 0.32]],
  [60, 34, [-0.3, 1, 0.42], [0.46, 0.62, 0.34]],
];
const cloudPiece = (v) => piece(`pf:back:tower${v}`, [-136, -116, 136, 8], (P) => cloudTower(P, TOWERS[v], v + 4, { tones: ['#ffffff', '#f8fdff', '#d8eefa', '#b4daf0'], shade: '140,192,228', light: '255,255,255', thin: 0.36, dark: 0.12, lit: 0.42 }), { lw: 0 });

// ---------- Across the sea ----------
const AIR = '#cdebf2';
const air = (c, k) => mixHex(c, AIR, k);
// the beach's rock arch, far off and pale, its turf on
const archPiece = () => piece('pf:back:arch2', [-44, -60, 48, 8], (P) => {
  const b = poly([...cr([[-35, 5], [-33, -20], [-24, -42], [-4, -52], [18, -48], [32, -30], [38, 5]], false, 8), ...cr([[21, 5], [18, -12], [9, -26], [-4, -28], [-13, -16], [-15, 5]], false, 7)]);
  P.detail(b, lin(-35, 0, 38, 0, [[0, air('#f4c4ac', 0.2)], [0.5, air('#d8a4a4', 0.24)], [1, air('#b494b4', 0.28)]]));
  for (const y of [-38, -24, -10]) P.detail(poly(ribbon(cr([[-40, y + 3], [-10, y - 2], [40, y + 4]], false, 5), () => 3, { n: 4 })), 'rgba(255,240,224,0.32)', { clip: b, blur: 1 });
  P.detail(poly([...cr([[-29, -33], [-22, -44], [-4, -54], [18, -50], [31, -34]], false, 6), ...cr([[31, -34], [24, -36], [14, -42], [4, -41], [-6, -45], [-16, -38], [-22, -34], [-29, -29]], false, 4)]), lin(0, -54, 0, -32, [[0, air('#b4dca0', 0.16)], [1, air('#7cb89c', 0.24)]]));
}, { lw: 0 });
// Sunny Dock's lighthouse, on its own green cape
const lightPiece = () => piece('pf:back:cape', [-96, -92, 96, 10], (P) => {
  const cape = poly([...cr([[-94, 6], [-62, -6], [-30, -18], [-4, -28], [22, -27], [44, -14], [66, 6]], false, 8)]);
  P.detail(cape, lin(0, -30, 0, 6, [[0, air('#b8e0a8', 0.2)], [1, air('#88c4ac', 0.36)]]));
  P.detail(ell(-12, -19, 34, 7, -0.34), 'rgba(255,252,220,0.42)', { clip: cape, blur: 3 });
  P.detail(poly([...cr([[26, -26], [44, -14], [66, 6]], false, 6), [34, 6], [30, -8]]), lin(26, 0, 66, 0, [[0, air('#d8b8b4', 0.2)], [1, air('#b49cb4', 0.3)]]), { clip: cape, blur: 2 });
  P.detail(poly([[-96, -4], [96, -4], [96, 10], [-96, 10]]), lin(0, -4, 0, 5, [[0, rgba(AIR, 0)], [1, rgba(AIR, 0.7)]]), { comp: 'source-atop' });
  wood(P, [[-70, -1], [-48, -9], [-26, -17]], 5, air('#94cc94', 0.2), air('#78b4a0', 0.3), 5, { foot: 5 });
  house(P, -9, -27, 9, air('#f0b468', 0.12), 1);
  lighthouse(P, 10, -28, 1.12, AIR, { band: ['#e08888', '#f8a49c'], wall: ['#dcd8e4', '#fffaf2', '#ffffff'], rock: false });
}, { lw: 0 });

// ---------- The hills of the isle ----------
// green downs, blossom orchards lying along them in drifts, a lane up to a farm
const PINK = [['#ffeaf2', '#ffc8dc', '#f0a4c4'], ['#fff4f8', '#ffd8e6', '#f4b4d0']];
const LEAFY = ['#cdeeb0', '#9cd89c', '#74bc94'];
const hillPiece = (v) => piece(`pf:back:down${v}`, [-330, -112, 330, 206], (P) => {
  const ridge = v ? [[-330, 0], [-250, -24], [-160, -34], [-70, -18], [20, -38], [120, -52], [220, -30], [330, 0]] : [[-330, 0], [-230, -44], [-130, -70], [-40, -50], [50, -26], [150, -46], [240, -24], [330, 0]];
  const top = cr(ridge, false, 8);
  const yAt = (x) => {
    for (let i = 1; i < top.length; i++) if (x <= top[i][0]) return top[i - 1][1] + ((top[i][1] - top[i - 1][1]) * (x - top[i - 1][0])) / (top[i][0] - top[i - 1][0] || 1);
    return 0;
  };
  const b = poly([...top, [330, 212], [-330, 212]]);
  P.detail(b, lin(0, -72, 0, 60, [[0, air('#b4e09c', 0.2)], [0.45, air('#94d494', 0.2)], [1, air('#84c898', 0.3)]]));
  // long folds of the land: the sun on one side, the blue of the air in the next
  const folds = v ? [[-210, 2, 92, 20, 0.2, 1], [-60, 18, 96, 18, -0.2, 0], [90, -24, 80, 16, -0.14, 1], [210, 14, 90, 20, 0.26, 0]] : [[-190, -26, 74, 20, -0.5, 1], [-70, -16, 92, 22, 0.42, 0], [60, 12, 110, 18, 0.1, 1], [180, -12, 74, 16, -0.3, 1], [250, 22, 80, 18, 0.24, 0]];
  for (const [x, y, rx, ry, r, lit] of folds) P.detail(ell(x, y, rx, ry, r), lit ? 'rgba(252,252,196,0.42)' : 'rgba(104,178,164,0.22)', { clip: b, blur: 9 });
  // the lane
  const lane = v ? [[40, 70], [10, 40], [44, 14], [96, -8], [112, -36]] : [[-30, 72], [-60, 44], [-20, 18], [-58, -8], [-104, -30], [-112, -50]];
  P.detail(poly(ribbon(cr(lane, false, 8), (u) => 8 - 6.4 * u, { n: 4 })), 'rgba(255,250,222,0.7)', { clip: b });
  // orchards: drifts of blossom following the slope, a few trees standing out of each
  const orchard = (x0, x1, dy, size, pink, seed) => {
    const line = [];
    for (let x = x0; x <= x1; x += 12) line.push([x, yAt(x) * (1 - dy / 110) + dy]);
    const c = pink ? PINK[seed % 2] : LEAFY;
    wood(P, line, size, air(c[0], 0.1), air(c[2], 0.16), seed, { light: '#ffffff', shade: pink ? '#c078a8' : '#4c9484', foot: size * 0.7 });
    for (let k = 0; k < 2; k++) {
      const x = x0 + (x1 - x0) * (0.2 + 0.5 * hash(seed * 3 + k) + k * 0.16);
      softTree(P, x, yAt(x) * (1 - dy / 110) + dy + size * 0.4, size * 1.35, c.map((q) => air(q, 0.08)), '#b0949c', seed + k);
    }
  };
  if (v) {
    orchard(-262, -186, 6, 6, 1, 3); orchard(-40, 34, 10, 6.4, 1, 4); orchard(150, 226, 8, 6, 0, 5);
    orchard(-170, -84, 34, 8, 1, 6); orchard(96, 206, 42, 8.6, 1, 7);
  } else {
    orchard(-236, -170, 10, 6, 1, 8); orchard(-40, 30, 8, 5.6, 0, 9); orchard(120, 196, 8, 6, 1, 10);
    orchard(20, 120, 36, 8.6, 1, 11); orchard(-240, -130, 40, 8.4, 0, 12);
    // the farm on its step, its chimney going
    for (const [x, w, c, s] of [[-126, 13, '#b8a0cc', 1], [-100, 10, '#f0a08c', 0], [-86, 8.6, '#f0c078', 1]]) house(P, x, yAt(x) + 9, w, air(c, 0.06), s);
    P.detail(poly([[-123, yAt(-124) - 8], [-119, yAt(-124) - 8], [-119, yAt(-124) - 1], [-123, yAt(-124) - 1]]), '#d8b4b4');
    softTree(P, -142, yAt(-142) + 10, 8, LEAFY.map((q) => air(q, 0.08)), '#b0949c', 3);
    softTree(P, -74, yAt(-74) + 10, 8.4, PINK[0], '#b0949c', 5);
  }
  // and down to the bank: wide fields, each edged with a hedge, so there's an isle to look down on from the top of the tree
  for (const [k, y0] of [[0, 78], [1, 118], [2, 160]]) {
    const hy = (x) => y0 + 9 * Math.sin((x / 330) * Math.PI * (k + 1)) * (k % 2 ? -1 : 1);
    const line = [];
    for (let x = -330; x <= 330; x += 22) line.push([x, hy(x)]);
    P.detail(poly([...line, [330, y0 + 46], [-330, y0 + 46]]), lin(0, y0 - 9, 0, y0 + 44, [[0, air(['#b8e4a0', '#d0eca4', '#a8dca4'][k], 0.16)], [1, 'rgba(148,208,164,0)']]));
    for (const [a, c, pink] of [[-250, -120, k === 1], [60, 230, k === 0]]) {
      const l = line.filter(([x]) => x >= a + k * 24 && x <= c + k * 16);
      const q = pink ? PINK[k % 2] : LEAFY;
      if (l.length > 1) wood(P, l, 8 + k, air(q[0], 0.1), air(q[2], 0.14), k * 5 + v, { light: '#ffffff', shade: pink ? '#c078a8' : '#4c9484', foot: 6 });
    }
  }
  // (its fields thin out to the plain green at its ends, so one hill runs on into the next)
  for (const s of [-1, 1]) P.detail(poly([[s * 262, -44], [s * 334, -44], [s * 334, 214], [s * 262, 214]]), lin(s * 262, 0, s * 326, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
}, { lw: 0 });

// ---------- Bamboo behind the dojo ----------
// v 0-3 the near canes, 4-6 the ones deeper in the grove: thinner, paler, bluer
const stalkPiece = (v) => piece(`pf:near:cane${v}`, [-64, -290, 66, 12], (P) => {
  const deep = v > 3;
  const h = 226 + 46 * hash(v * 3);
  const lean = (hash(v * 5) - 0.5) * 30;
  const C = deep ? ['#d4f0d4', '#b4e0c4', '#9cd0bc'] : ['#d8f0b0', '#a4d89c', '#74b88c'];
  const w = deep ? 5.4 : 8.6;
  const line = cr([[0, 8], [lean * 0.12, -h * 0.4], [lean * 0.46, -h * 0.76], [lean * 1.3, -h]], false, 10);
  const on = (u) => line[Math.min(line.length - 1, Math.round(u * (line.length - 1)))];
  const b = poly(ribbon(line, (u) => w * (1 - 0.62 * u), { n: 3 }));
  P.detail(b, lin(-5, 0, 5 + lean * 0.4, 0, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
  // its joints: a pale ring and the shade under it
  for (let u = 0.07, k = 0; u < 0.94; u += 0.085 + 0.03 * hash(v + k), k++) {
    const [x, y] = on(u);
    const r = (w * (1 - 0.62 * u)) / 2 + 0.6;
    P.stroke(cr([[x - r, y], [x, y + 0.8], [x + r, y]], false, 3), rgba('#fffff0', deep ? 0.5 : 0.8), 1.2);
    P.stroke(cr([[x - r, y + 1.6], [x, y + 2.4], [x + r, y + 1.6]], false, 3), rgba('#4c9484', deep ? 0.26 : 0.42), 1.3);
  }
  // leaves in hanging sprays, each off its own thin twig, thick at the head of the cane and few below
  const spray = (u, s, size, seed) => {
    const [x, y] = on(u);
    const tip = [x + s * size * 1.1, y - size * 0.34];
    P.stroke(cr([[x, y], [x + s * size * 0.6, y - size * 0.4], tip], false, 4), C[2], deep ? 0.9 : 1.2);
    for (let i = 0; i < 6; i++) {
      const t = 0.4 + 0.6 * (i / 5);
      const p = [x + (tip[0] - x) * t, y + (tip[1] - y) * t - size * 0.08 * Math.sin(t * 3)];
      const a = (s > 0 ? 0 : Math.PI) + s * (0.2 + 1.0 * hash(seed + i * 3)) * 1;
      const l = size * (0.8 + 0.5 * hash(seed * 2 + i));
      const q = [p[0] + Math.cos(a) * l, p[1] + Math.abs(Math.sin(a)) * l];
      P.detail(poly(ribbon([p, [(p[0] + q[0]) / 2 + s * 1.4, (p[1] + q[1]) / 2 - l * 0.1], q], (k) => size * 0.2 * Math.sin(Math.PI * (0.08 + 0.9 * k)) ** 0.8, { n: 6 })), lin(p[0], p[1], q[0], q[1], [[0, C[2]], [0.4, C[i % 2]], [1, C[0]]]));
    }
  };
  let s = v % 2 ? 1 : -1;
  for (const [u, z] of [[0.34, 15], [0.5, 19], [0.6, 21], [0.69, 23], [0.77, 24], [0.84, 23], [0.91, 21], [0.97, 18]]) {
    if (hash(v * 7 + u * 50) < (u < 0.55 ? 0.6 : 0.1)) continue;
    spray(u, s, z * (deep ? 0.8 : 1), v * 11 + u * 30);
    s = -s;
  }
}, { lw: 0 });
// what grows at the canes' feet: low green, running together
const underPiece = (v) => piece(`pf:near:under${v}`, [-70, -30, 70, 24], (P) => {
  wood(P, [[-60, 2], [-30, -5 - 4 * hash(v)], [4, -3], [34, -8 * hash(v * 3) - 2], [60, 3]], 8, v % 2 ? '#b8e49c' : '#a8dca0', '#7cc494', v * 7 + 2, { light: '#ffffe0', shade: '#4c9484', foot: 9 });
}, { lw: 0 });

// ---------- Sunflowers behind the meadow ----------
// one sunflower, its face turned a little: two rings of petals, one soft heart (never a field of seeds), broad leaves
const flowerHead = (P, x, y, r, turn, seed, pale) => {
  const c = (q) => mixHex(q, '#fff4cc', pale);
  for (const [n, k, l, a0] of [[15, 1, '#f8c04c', 0.2], [13, 0.86, '#ffdc70', 0]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + a0 + 0.1 * hash(seed + i);
    const R = r * k * (0.92 + 0.16 * hash(seed * 2 + i));
    const f = ([u, w]) => [x + (Math.cos(a) * u - Math.sin(a) * w) * (1 - 0.2 * Math.abs(turn)), y + Math.sin(a) * u + Math.cos(a) * w];
    P.detail(poly(cr([[r * 0.3, 0], [R * 0.66, -r * 0.16], [R, 0], [R * 0.66, r * 0.16]].map(f), true, 4)), rad(x, y, r, [[0.3, c('#f0a43c')], [0.7, c(l)], [1, c('#ffeca0')]]));
  }
  const [hx, hy] = [x + turn * r * 0.1, y];
  P.detail(ell(hx, hy, r * 0.42 * (1 - 0.16 * Math.abs(turn)), r * 0.42), rad(hx, hy, r * 0.44, r > 9 ? [[0, c('#a87450')], [0.6, c('#c08854')], [1, c('#e0ac64')]] : [[0, c('#e0a05c')], [1, c('#f0b860')]], hx - r * 0.1, hy - r * 0.12));
  if (r > 9) P.stroke(cr([[hx - r * 0.3, hy + r * 0.04], [hx - r * 0.25, hy - r * 0.17], [hx - r * 0.06, hy - r * 0.3]], false, 6), rgba('#fff0c0', 0.55), r * 0.07);
};
const sunPiece = (v) => piece(`pf:near:sunflower${v}`, [-34, -112, 34, 8], (P) => {
  const h = 62 + 24 * hash(v * 3 + 1);
  const turn = [-0.8, 0.5, -0.2, 0.9, 0][v];
  const stem = cr([[0, 8], [turn * 3, -h * 0.5], [turn * 1.4, -h + 2]], false, 7);
  P.detail(poly(ribbon(stem, () => 3.6, { n: 3 })), lin(-2, 0, 3, 0, [[0, '#b4dc90'], [1, '#78bc88']]));
  for (const [s, u, l] of [[-1, 0.24, 22], [1, 0.4, 20], [-1, 0.6, 15]]) {
    const [x, y] = stem[Math.round(u * (stem.length - 1))];
    const lf = poly(cr([[x, y], [x + s * l * 0.34, y - l * 0.5], [x + s * l * 0.8, y - l * 0.36], [x + s * l * 1.14, y + l * 0.16], [x + s * l * 0.6, y + l * 0.12]], true, 5));
    P.detail(lf, lin(x, y - l * 0.5, x, y + l * 0.2, [[0, '#c8ec9c'], [1, '#80c48c']]));
    P.stroke(cr([[x, y], [x + s * l * 0.5, y - l * 0.16], [x + s * l, y + l * 0.1]], false, 4), 'rgba(255,255,224,0.6)', 0.9, { clip: lf });
  }
  flowerHead(P, turn * 1.4, -h - 4, 15 + 3 * hash(v * 5), turn, v * 9, 0.22);
}, { lw: 0 });
// the rest of the field, going back over the bank: their heads run together and shrink to gold
const fieldPiece = (v) => piece(`pf:near:gold${v}`, [-134, -60, 134, 26], (P) => {
  const up = (x) => 26 * (1 - (x / 130) ** 2) + 5 * Math.sin(x * 0.05 + v * 2);
  const l = [];
  for (let x = -124; x <= 124; x += 10) l.push([x, -up(x)]);
  wood(P, l, 6, '#c0e49c', '#8ccc94', v + 20, { light: '#ffffd8', shade: '#5ca08c', foot: 26 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 13 + r * 2; k++) {
    const x = -116 + ((k + 0.2 + 0.6 * hash(k * 3 + r * 7 + v)) / (13 + r * 2)) * 232;
    const y = -up(x) * (1 - r * 0.26) - 5 + r * 3 + 4 * hash(k * 5 + r + v);
    const q = 3 + r * 1.2;
    if (r < 2) {
      // (far off a head is only a dab of gold: no dark middles, or the bank fills with little holes)
      P.detail(ell(x, y, q * 1.25, q * 0.72, 0.5 * (hash(k * 7 + r) - 0.5)), k % 2 ? '#ffe49c' : '#ffd888');
    } else flowerHead(P, x, y, q + 0.6, hash(k) - 0.5, k + r, 0.42);
  }
}, { lw: 0 });
const bankPiece = () => piece('pf:near:bank2', [-350, -34, 350, 160], (P) => {
  const b = poly([...cr([[-350, 6], [-260, -10], [-170, -16], [-80, -6], [10, -14], [110, -20], [220, -8], [350, 6]], false, 8), [350, 164], [-350, 164]]);
  P.detail(b, lin(0, -18, 0, 60, [[0, '#c4e8a0'], [0.4, '#a4dc9c'], [1, '#88cc98']]));
  for (const [x, y, rx, ry, lit] of [[-230, 10, 80, 12, 1], [-90, 24, 90, 14, 0], [60, 6, 90, 12, 1], [220, 22, 90, 14, 0]]) P.detail(ell(x, y, rx, ry, 0.08), lit ? 'rgba(252,252,200,0.4)' : 'rgba(92,172,140,0.2)', { clip: b, blur: 7 });
}, { lw: 0 });

const CLOUDS = [[60, 34, 1, 1.1], [290, 4, 0, 1.2], [500, 70, 2, 0.9], [660, 22, 1, 1.15], [-70, 92, 2, 0.8]];
// where the canes stand: in clumps, with gaps you see the isle through; [x, which, how far back, size]
const CANES = [];
for (const [cx, n] of [[-30, 3], [58, 2], [128, 4], [226, 2], [300, 3], [392, 4], [482, 2]]) for (let k = 0; k < n; k++) CANES.push([cx + (k - (n - 1) / 2) * 17 + 8 * hash(cx + k * 3), Math.floor(hash(cx * 2 + k * 5) * 4), hash(cx + k) * 10, 0.94 + 0.14 * hash(cx + k * 7)]);
const DEEP = Array.from({ length: 17 }, (_, k) => [-50 + k * 35 + hash(k * 5) * 22, 4 + (k % 3), 0.84 + 0.16 * hash(k * 9)]);
const SUNS = [];
for (const [cx, n] of [[850, 2], [946, 4], [1064, 3], [1196, 5], [1318, 2], [1414, 4], [1530, 3]]) for (let k = 0; k < n; k++) SUNS.push([cx + (k - (n - 1) / 2) * 25 + 7 * hash(cx + k * 3), Math.floor(hash(cx * 3 + k * 5) * 5), hash(cx + k * 2) * 15, 0.84 + 0.26 * hash(cx + k * 7)]);

export function drawBack(ctx, cam, width, height, time, layerY, map, L, you) {
  const night = clamp(map.night ?? 0, 0, 1);
  const hy = layerY(104, 0.1);
  const sunX = width * 0.24 - cam.x * 0.015;
  const sunY = hy - 150;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  const sky = ctx.createLinearGradient(0, hy - 330, 0, hy);
  for (const [o, d, n] of [[0, '#3c9ce8', '#10183c'], [0.42, '#6cc4f4', '#202c5c'], [0.78, '#b4ecf4', '#44508c'], [1, '#fdf8d0', '#6c70a8']]) sky.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 70; i++) {
    const y = hash(i * 3) * (hy - 30);
    ctx.fillStyle = rgba(i % 4 ? '#ffffff' : '#ffe6b0', clamp(night * (0.35 + 0.45 * Math.sin(time * (0.8 + hash(i)) + i * 2)), 0, 1));
    ctx.beginPath();
    ctx.arc(hash(i * 7) * width, y, 0.6 + hash(i * 5) * 0.9, 0, TAU);
    ctx.fill();
  }
  const breathe = 0.5 + 0.5 * Math.sin(time * 0.5);
  glow(ctx, sunX, sunY, 130 + 8 * breathe, mixHex('#fff6c0', '#9c9cf0', night), 0.7 - 0.3 * night);
  glow(ctx, sunX, sunY, 44, mixHex('#fffdec', '#d8d4ff', night), 0.8);
  ctx.fillStyle = mixHex('#fffdec', '#f4f0ff', night);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 19 + 0.5 * breathe, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1 - 0.55 * night;
  for (const [x, up, v, s] of CLOUDS) {
    const px = pmod(x - cam.x * FAR + time * 0.3 + 180, width + 360) - 180;
    at(ctx, cloudPiece(v), px, hy - up + 12, 0, s);
  }
  ctx.globalAlpha = 1;
  // the sea, the light on it
  const sea = ctx.createLinearGradient(0, hy, 0, hy + 80);
  for (const [o, d, n] of [[0, '#c4ecec', '#4c5c9c'], [0.3, '#84d4e0', '#2c4484'], [1, '#68c8d4', '#2a5490']]) sea.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sea;
  ctx.fillRect(0, hy, width, height - hy + 2);
  for (let i = 0; i < 34; i++) {
    const y = hy + 2 + hash(i * 3.3) * 34;
    const tw = Math.max(0, Math.sin(time * (1.2 + hash(i * 5)) + i * 2.4));
    ctx.fillStyle = rgba('#ffffff', tw * 0.8);
    ctx.beginPath();
    ctx.ellipse(pmod(hash(i * 9) * (width + 60) - cam.x * SEA, width + 60) - 30, y, 4 + 7 * hash(i), 0.9, 0, 0, TAU);
    ctx.fill();
  }
  at(ctx, archPiece(), 70 - cam.x * SEA, hy + 7);
  const lx = 470 - cam.x * SEA;
  at(ctx, lightPiece(), lx, hy + 4);
  const turn = Math.cos(time * 0.7);
  const bg = ctx.createLinearGradient(lx + 10, 0, lx + 10 + 110 * turn, 0);
  bg.addColorStop(0, rgba('#fff8c8', 0.4 + 0.3 * night));
  bg.addColorStop(1, rgba('#fff8c8', 0));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(lx + 10, hy - 65);
  ctx.lineTo(lx + 10 + 110 * turn, hy - 77);
  ctx.lineTo(lx + 10 + 110 * turn, hy - 53);
  ctx.fill();
  glow(ctx, lx + 10, hy - 65, 12, '#fff2a8', 0.6 + 0.4 * night);

  // ---------- the isle's hills ----------
  const my = layerY(76, 0.22);
  const span = 560;
  // (their feet, all one green, as far down as you can climb up to see)
  ctx.fillStyle = air('#84c898', 0.3);
  ctx.fillRect(0, my + 6, width, height);
  for (let i = -1; i < 4; i++) {
    const px = i * span + 120 - cam.x * MID;
    if (px < -340 || px > width + 340) continue;
    at(ctx, hillPiece(pmod(i, 2)), px, my + (pmod(i, 2) ? 8 : 0));
    if (pmod(i, 2) === 0) {
      // the smoke: no wind, so it goes straight up, and only slowly comes apart
      for (let k = 0; k < 9; k++) {
        const u = (time * 0.05 + k / 9) % 1;
        glow(ctx, px - 121 + 2.4 * Math.sin(u * 9 + time * 0.3), my - 78 - u * 76, 3.4 + u * 7, '#ffffff', 0.62 * Math.sin(Math.min(1, u * 3) * 1.57) * (1 - u));
      }
      if (night > 0.2) glow(ctx, px - 124, my - 63, 10, '#ffd88c', night);
    }
  }
  // ---------- the near bank, what grows on it ----------
  const ny = layerY(34, 0.5);
  const heroX = you ? you.x - cam.x : -999;
  for (let i = -1; i < 4; i++) {
    const px = i * 620 + 200 - cam.x * NEAR;
    if (px > -350 && px < width + 350) at(ctx, bankPiece(), px, ny);
  }
  const here = (x, r) => x > -r && x < width + r;
  for (const [x0, v, z] of DEEP) if (here(x0 - cam.x * NEAR, 80)) at(ctx, stalkPiece(v), x0 - cam.x * NEAR, ny + 2, 0.005 * Math.sin(time * 0.5 + x0), z);
  for (const [x0, v, d, z] of CANES) if (here(x0 - cam.x * NEAR, 80)) at(ctx, stalkPiece(v), x0 - cam.x * NEAR, ny + 8 + d, 0.006 * Math.sin(time * 0.6 + x0 * 0.4), z);
  for (let k = 0; k < 6; k++) if (here(-40 + k * 104 - cam.x * NEAR, 80)) at(ctx, underPiece(k % 3), -40 + k * 104 - cam.x * NEAR, ny + 15 + (k % 2) * 4);
  for (let k = 0; k < 4; k++) if (here(870 + k * 214 - cam.x * NEAR, 150)) at(ctx, fieldPiece(k % 3), 870 + k * 214 - cam.x * NEAR, ny + 4);
  for (const [x0, v, d, z] of SUNS) {
    const x = x0 - cam.x * NEAR;
    if (here(x, 44)) at(ctx, sunPiece(v), x, ny + 8 + d, 0.02 * Math.sin(time * 0.8 + x0) + 0.06 * clamp((heroX - x) / 260, -1, 1), z);
  }
  // (air between it and the field, so nothing back there sits as near as you do)
  const haze = ctx.createLinearGradient(0, ny - 120, 0, ny + 70);
  haze.addColorStop(0, rgba(mixHex('#e8fbf0', '#38407c', night), 0));
  haze.addColorStop(1, rgba(mixHex('#f4ffe8', '#38407c', night), 0.5));
  ctx.fillStyle = haze;
  ctx.fillRect(0, ny - 120, width, height - ny + 124);
  ctx.restore();
}
