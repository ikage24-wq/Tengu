// Mother Alder's nursery (2026-12-15, the player: "heavily polished art effects and animations fitting their own unique
// style"): what her casts are made of (looks.js). She's the oldest tree in the Hollow and it has always been her job to
// mind the little ones, so her attacks are the things a very old tree would mind them with, all of it grown or knitted:
// a moss mitten, a leaf for a cradle, a patchwork quilt too short for her own toes, strings of autumn leaves, a
// dandelion to blow. Her music is cherries: a pair of them on their stalks is a note already. All painted once as
// pieces (bossart/kit.js) in her own colours and only moved. World pixels, each standing or hanging on (0, 0).
import { TAU, cr, poly, ell, ribbon, along, sideOf, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';
import { L } from './tones.js';

export const GREEN = ['#f0f8c4', '#c2e07c', '#8cbc4c', '#5b8c34', '#33551f'];
export const MOSSY = ['#e2efb2', '#b4d07a', '#86ab54', '#587e38', '#36521f'];
export const HONEY = ['#fffbe2', '#ffeaa6', '#ffcf6e', '#e8a03e', '#94581c'];
export const WOOD = ['#f6dcae', '#dcb27a', '#b5824c', '#7e542e', '#452a16'];
export const ROSY = ['#fff2f5', '#ffd2de', '#f59cb6', '#d2688a', '#8e3a58'];
export const CREAM = ['#ffffff', '#fdf6e6', '#efe0c4', '#cbb086', '#86694a'];
// her autumns: gold, amber, rose-red, russet
export const FALLS = [['#fff2b8', '#ffd86a', '#f0ae3a', '#b87420', '#6e4212'], ['#ffe2b0', '#fbb45e', '#ea8638', '#ac5620', '#642e10'], ['#ffd2c4', '#f4907c', '#d95c54', '#9c3638', '#5a1c22'], ['#f6d4ac', '#d89a60', '#b26c3a', '#7a4422', '#462410']];
const OUT = L.barkInk;
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// points round a circle, its edge puffed into `n` soft rounds
const puffy = (x, y, r, n, a, ry = r, ph = 0, m = 72) => Array.from({ length: m }, (_, i) => {
  const t = (i / m) * TAU;
  const k = 1 + a * Math.abs(Math.sin((t * n) / 2 + ph));
  return [x + Math.cos(t) * r * k, y + Math.sin(t) * ry * k];
});
const turn = (pts, a, x = 0, y = 0, k = 1) => {
  const c = Math.cos(a) * k;
  const s = Math.sin(a) * k;
  return pts.map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]);
};

// ---------- Leaves ----------
// An alder leaf `len` long from its stem at (x, y) along `ang`: round-shouldered, its edge in soft scallops, a lit half, a
// midrib and side veins. `fine` for a big one seen close.
function leafOn(P, x, y, len, ang, C, { wide = 0.39, big = false, line = true, clip } = {}) {
  const M = 26;
  const side = (s) => Array.from({ length: M + 1 }, (_, i) => {
    const t = i / M;
    const w = Math.sin(Math.PI * t ** 0.86) ** 0.78 * (1 + (big ? 0.07 : 0.1) * Math.abs(Math.sin(t * Math.PI * (big ? 7 : 4))));
    return [t * len, s * w * len * wide];
  });
  const up = side(-1);
  const dn = side(1).reverse();
  const s = poly(turn([...up, ...dn], ang, x, y));
  const T = (u, v) => turn([[u * len, v * len * wide]], ang, x, y)[0];
  P.add(s, lin(...T(0, -1), ...T(1, 1), [[0, C[1]], [0.55, C[2]], [1, mixHex(C[2], C[3], 0.6)]]), line, { clip });
  const half = poly(turn([...up, [len, 0], [len * 0.5, len * 0.03], [0, 0]], ang, x, y));
  P.detail(half, rgba(C[0], 0.42), { clip: s });
  const veins = big ? [0.16, 0.3, 0.44, 0.58, 0.72] : [0.26, 0.5, 0.72];
  for (const u of veins) for (const v of [-1, 1]) {
    P.detail(poly(ribbon([T(u, 0), T(u + 0.1, v * 0.42), T(u + 0.15, v * 0.82)], (q) => len * (big ? 0.016 : 0.03) * (1 - q * 0.7), { n: 5 })), rgba(C[3], 0.6), { clip: s });
    if (big) P.detail(poly(ribbon([T(u + 0.03, v * 0.06), T(u + 0.12, v * 0.44), T(u + 0.17, v * 0.8)], (q) => len * 0.012 * (1 - q * 0.6), { n: 5 })), rgba(C[0], 0.5), { clip: s });
  }
  P.detail(poly(ribbon([T(-0.1, 0.02), T(0.5, 0.05), T(0.97, 0)], (q) => len * 0.04 * (1 - q * 0.75), { n: 6 })), C[0], {});
  P.detail(poly(ribbon([T(0.18, -0.5), T(0.42, -0.72), T(0.66, -0.58)], (q) => len * 0.05 * Math.sin(Math.PI * q), { n: 5 })), 'rgba(255,255,255,0.5)', { clip: s, blur: len * 0.012 });
  return s;
}
const COLS = { g: GREEN, m: MOSSY, a0: FALLS[0], a1: FALLS[1], a2: FALLS[2], a3: FALLS[3] };
// a small leaf, its middle on (0, 0), its tip up: 'g' green, 'm' moss, 'a0'..'a3' her autumns
export const leafPiece = (c = 'g') => piece(`aln:leaf-${c}`, [-9, -12, 9, 13], (P) => leafOn(P, 0, 9, 19, -Math.PI / 2, COLS[c]), { out: COLS[c][4], lw: 1.3 });
// this way: two slim leaves meeting at their tips, pointing right, the point at (9, 0)
export const arrowPiece = (c = 'g') => piece(`aln:arrow-${c}`, [-12, -15, 13, 15], (P) => {
  for (const s of [-1, 1]) leafOn(P, -8, s * 11.6, 20.4, -s * 0.6, COLS[c], { wide: 0.19 });
}, { out: COLS[c][4], lw: 1.6 });
// a great one lying flat along the floor
export const flatLeafPiece = () => piece('aln:flatleaf', [-42, -12, 44, 12], (P) => leafOn(P, -34, 0, 70, 0, GREEN, { wide: 0.12, big: true }), { out: GREEN[4], lw: 1.8 });
// a shoot: two round seed leaves on a bowed stalk, standing on (0, 0)
export const shootPiece = () => piece('aln:shoot', [-12, -20, 12, 4], (P) => {
  P.add(poly(ribbon([[0, 2], [-0.8, -5], [0.4, -11]], (u) => 2.6 - u, { n: 6 })), GREEN[2]);
  leafOn(P, 0.2, -10.6, 9.6, -2.6, GREEN, { wide: 0.5 });
  leafOn(P, 0.4, -10.6, 9.6, -0.6, GREEN, { wide: 0.5 });
}, { out: GREEN[4], lw: 1.5 });

// ---------- A daisy, and the wild rose ----------
export const daisyPiece = (pink = 0) => piece(`aln:daisy${pink}`, [-9, -9, 9, 9], (P) => {
  const all = [];
  for (let i = 0; i < 11; i++) all.push(poly(turn(cr([[1, 0], [4, -1.5], [7, -1.4], [7.8, 0], [7, 1.4], [4, 1.5]], true, 4), (i / 11) * TAU)));
  for (const p of all) P.add(p, pink ? rad(0, 0, 8, [[0, '#ffffff'], [0.55, '#fff2f6'], [1, ROSY[2]]]) : rad(0, 0, 8, [[0, '#e8e4f0'], [0.4, '#ffffff'], [1, '#ffffff']]), true, { stroke: 'rgba(150,130,150,0.35)', slw: 0.4 });
  P.detail(ell(0, 0, 2.9, 2.8), rad(-0.8, -0.9, 3.8, [[0, HONEY[1]], [0.6, HONEY[2]], [1, HONEY[3]]]), { stroke: rgba(HONEY[4], 0.6), slw: 0.5 });
}, { out: '#6a5a62', lw: 1.3 });
// the bud: shut, fat, in its green sepals, standing on (0, 0)
export const budPiece = () => piece('aln:bud', [-13, -26, 13, 5], (P) => {
  const b = poly(cr([[0, 0], [-8, -4], [-9.6, -12], [-5, -20], [0, -23.4], [5, -20], [9.6, -12], [8, -4]], true, 7));
  P.add(b, lin(-9, -20, 9, 0, [[0, ROSY[1]], [0.5, ROSY[2]], [1, ROSY[3]]]));
  P.detail(poly(ribbon([[-4, -2], [-3, -12], [1.4, -23]], (u) => 5 * Math.sin(Math.PI * (0.15 + u * 0.8)), { n: 7 })), rgba(ROSY[0], 0.5), { clip: b });
  P.detail(poly(ribbon([[2, -22], [5.4, -13], [3, -2]], (u) => 1.1 * Math.sin(Math.PI * u) + 0.2, { n: 7 })), rgba(ROSY[4], 0.55), { clip: b });
  P.detail(poly(ribbon([[-1.4, -22], [-6, -13], [-5, -4]], (u) => 1 * Math.sin(Math.PI * u) + 0.2, { n: 7 })), rgba(ROSY[4], 0.4), { clip: b });
  for (const [a, l] of [[-2.35, 13], [-0.8, 13], [-1.57, 11]]) leafOn(P, 0, 1, l, a, GREEN, { wide: 0.26 });
}, { out: ROSY[4], lw: 1.6 });
// one petal of it, blown off, its middle on (0, 0)
export const petalPiece = (v = 0) => piece(`aln:petal${v}`, [-8, -6, 8, 6], (P) => {
  const s = poly(cr([[-6, 0.4], [-3.4, -3.4], [1.6, -4.2], [5.6, -2.2], [5, 0.2], [5.8, 2.4], [1.4, 4], [-3.4, 3]], true, 6));
  P.add(s, lin(-6, 0, 6, 0, [[0, ROSY[2]], [0.6, v ? ROSY[0] : ROSY[1]], [1, ROSY[0]]]));
  P.detail(poly(ribbon([[-4, 0], [0, -0.8], [4, -0.4]], (u) => 1.2 * Math.sin(Math.PI * u), { n: 5 })), 'rgba(255,255,255,0.8)', { clip: s });
}, { out: ROSY[4], lw: 1.1 });
// and wide open: three rounds of petals, far too big for its stalk
export const bloomPiece = () => piece('aln:bloom', [-36, -34, 36, 34], (P) => {
  const petal = (r, w) => cr([[2, 0], [r * 0.45, -w * 0.82], [r * 0.86, -w], [r, -w * 0.42], [r * 0.93, 0], [r, w * 0.42], [r * 0.86, w], [r * 0.45, w * 0.82]], true, 6);
  const round = (n, r, w, ph, c0, c1, c2) => {
    for (let i = 0; i < n; i++) {
      const a = ph + (i / n) * TAU;
      const s = poly(turn(petal(r, w), a));
      P.add(s, rad(0, 0, r, [[0, c2], [0.45, c1], [1, c0]]), true, { stroke: rgba(ROSY[4], 0.4), slw: 0.8 });
      P.detail(poly(turn(ribbon([[r * 0.36, -w * 0.3], [r * 0.66, -w * 0.52], [r * 0.92, -w * 0.4]], (u) => w * 0.3 * Math.sin(Math.PI * u), { n: 6 }), a)), 'rgba(255,255,255,0.6)', { clip: s, blur: 0.8 });
      for (const v of [-0.22, 0.04, 0.3]) P.detail(poly(turn(ribbon([[r * 0.24, v * w * 0.5], [r * 0.5, v * w], [r * 0.78, v * w * 1.4]], (u) => 0.9 * (1 - u), { n: 5 }), a)), rgba(ROSY[3], 0.45), { clip: s });
    }
  };
  round(7, 31, 14, 0.2, ROSY[1], ROSY[2], ROSY[3]);
  P.detail(ell(0, 0, 21, 20), rgba(ROSY[4], 0.2), { blur: 3 });
  round(6, 23, 11, 0.62, ROSY[0], ROSY[1], ROSY[3]);
  P.detail(ell(0, 0, 13, 12.4), rgba(ROSY[4], 0.22), { blur: 2.4 });
  round(5, 14.6, 8, 0.1, '#ffffff', ROSY[1], ROSY[2]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.2;
    const r = 6.2 + (i % 2) * 1.4;
    P.stroke([[Math.cos(a) * 2, Math.sin(a) * 2], [Math.cos(a) * r, Math.sin(a) * r]], HONEY[3], 0.8);
    P.detail(ell(Math.cos(a) * r, Math.sin(a) * r, 1.25, 1.25), HONEY[1], { stroke: rgba(HONEY[4], 0.5), slw: 0.4 });
  }
  P.detail(ell(0, 0, 3.6, 3.5), rad(-1, -1, 4.6, [[0, GREEN[0]], [1, GREEN[2]]]), { stroke: rgba(GREEN[4], 0.5), slw: 0.5 });
}, { out: ROSY[4], lw: 1.9 });

// ---------- There, There: the mitten the little ones knitted her, moss-green, its cuff at (0, 0), fingers down ----------
export const MITT = 60; // how far its fingertips hang below its cuff
export const mittenPiece = () => piece('aln:mitten', [-34, -12, 30, 66], (P) => {
  const thumb = poly(cr([[-13, 17], [-21, 18], [-28.4, 24], [-29.6, 33], [-25, 38.4], [-19, 35.4], [-13.4, 33]], true, 8));
  P.add(thumb, lin(-30, 18, -12, 38, [[0, MOSSY[1]], [0.6, MOSSY[2]], [1, MOSSY[3]]]));
  const hand = poly(cr([[-13, 6], [-17.4, 16], [-19, 30], [-18.6, 44], [-13, 55], [-3, 60], [8, 59.4], [17, 52], [20, 40], [19, 26], [16, 14], [12.6, 6]], true, 8));
  P.add(hand, lin(-19, 8, 19, 52, [[0, MOSSY[1]], [0.5, MOSSY[2]], [1, MOSSY[3]]]));
  // the knitting: row on row of little v's, darker at the root of each stitch
  for (const s of [thumb, hand]) for (let r = 0; r < 14; r++) for (let c = -7; c < 5; c++) {
    const x = c * 4.6 + 2.2;
    const y = 6 + r * 4.2;
    P.stroke([[x - 2, y - 1.7], [x, y + 1.5], [x + 2, y - 1.7]], rgba(MOSSY[3], 0.5), 1, { clip: s });
    P.stroke([[x - 1.7, y - 2.6], [x - 0.1, y + 0.2]], rgba(MOSSY[0], 0.6), 0.9, { clip: s });
  }
  // a band of rose knitted round it, and a daisy sewn on
  const bnd = poly(ribbon([[-21, 45], [0, 48.6], [22, 44]], () => 6, { n: 8 }));
  P.detail(bnd, rgba(ROSY[2], 0.85), { clip: hand });
  for (let i = -4; i < 5; i++) P.stroke([[i * 4.8 - 2, 44.6 + (4 - Math.abs(i)) * 0.6], [i * 4.8, 48 + (4 - Math.abs(i)) * 0.5], [i * 4.8 + 2, 44.6 + (4 - Math.abs(i)) * 0.6]], rgba(ROSY[4], 0.5), 1, { clip: hand });
  P.detail(ell(13, 40, 13, 26), rgba(MOSSY[4], 0.3), { clip: hand, blur: 6 });
  P.detail(ell(-9, 22, 7, 13, 0.1), rgba(MOSSY[0], 0.35), { clip: hand, blur: 4 });
  P.detail(poly(ribbon([[-13, 18], [-15.4, 27], [-13.4, 35]], () => 1.3, { n: 6 })), rgba(MOSSY[4], 0.6), { clip: hand });
  for (let i = 0; i < 9; i++) P.detail(poly(turn(cr([[1, 0], [4, -1.8], [7.4, -1.6], [8.4, 0], [7.4, 1.6], [4, 1.8]], true, 4), (i / 9) * TAU, 1.6, 28)), '#ffffff', { stroke: rgba(MOSSY[4], 0.55), slw: 0.7 });
  P.detail(ell(1.6, 28, 3, 3), HONEY[2], { stroke: rgba(HONEY[4], 0.7), slw: 0.7 });
  // the cuff, ribbed, cream, turned up
  const cuff = poly(cr([[-17, -7], [-8, -8.6], [0, -9], [8, -8.6], [17, -7], [18.4, 1], [16.6, 8.6], [8, 10.4], [0, 11], [-8, 10.4], [-16.6, 8.6], [-18.4, 1]], true, 6));
  P.add(cuff, lin(0, -9, 0, 11, [[0, CREAM[0]], [0.55, CREAM[1]], [1, CREAM[2]]]));
  for (let i = -4; i <= 4; i++) P.detail(poly(ribbon([[i * 3.9, -9], [i * 4.1, 1], [i * 3.8, 11]], () => 1.5, { n: 5 })), rgba(CREAM[3], 0.65), { clip: cuff });
  P.detail(ell(11, 4, 8, 10), rgba(CREAM[4], 0.22), { clip: cuff, blur: 3 });
}, { out: '#2c4020', lw: 2.1 });

// ---------- Seed Sowing ----------
// the seed, an acorn, its middle on (0, 0), point down
export const acornPiece = () => piece('aln:acorn', [-10, -15, 10, 13], (P) => {
  const b = poly(cr([[-6.4, -3], [-6.8, 2], [-4.4, 7], [0, 10.8], [4.4, 7], [6.8, 2], [6.4, -3]], true, 7));
  P.add(b, rad(-2, 0, 13, [[0, HONEY[0]], [0.4, HONEY[2]], [1, HONEY[3]]]));
  P.detail(ell(-3, 2.6, 1.3, 3, 0.2), 'rgba(255,255,255,0.8)', { clip: b });
  P.add(poly(ribbon([[0, -8], [0.4, -11], [1.8, -13]], () => 2, { n: 5 })), WOOD[3]);
  const c = poly(cr([[-8.2, -3], [-7, -7.4], [0, -9.8], [7, -7.4], [8.2, -3], [4, -1.4], [0, -1], [-4, -1.4]], true, 6));
  P.add(c, lin(-8, -9, 8, -1, [[0, WOOD[1]], [0.6, WOOD[2]], [1, WOOD[3]]]));
  for (const [y, n, o] of [[-6.8, 3, 0], [-4, 4, 0.5]]) for (let i = -n; i <= n; i++) P.stroke(cr([[(i + o) * 3 - 1.4, y - 0.8], [(i + o) * 3, y + 0.8], [(i + o) * 3 + 1.4, y - 0.8]], false, 4), rgba(WOOD[4], 0.5), 0.8, { clip: c });
  P.detail(ell(-3.4, -6.4, 2.6, 1.2, -0.3), rgba(WOOD[0], 0.8), { clip: c, blur: 0.4 });
}, { out: OUT, lw: 1.6 });
// the turned earth it's tucked into, its foot on the floor
export const moundPiece = () => piece('aln:mound', [-30, -15, 30, 6], (P) => {
  const m = poly(cr([[-26, 1], [-22, -4], [-13, -8], [-4, -11], [5, -10.6], [14, -7.6], [22, -4], [26, 1], [14, 3.4], [0, 4], [-14, 3.4]], true, 7));
  P.add(m, lin(0, -11, 0, 4, [[0, '#a87a50'], [0.5, '#80563a'], [1, '#553622']]));
  P.detail(poly(ribbon([[-18, -5], [-4, -9.6], [8, -8.6]], (u) => 2.6 * Math.sin(Math.PI * u), { n: 7 })), 'rgba(224,180,132,0.75)', { clip: m, blur: 0.8 });
  for (const [x, y, r] of [[-12, -2.4, 2.3], [3, -3.6, 2.8], [13, -2, 2.1], [-3, 0.6, 1.8]]) {
    P.detail(ell(x, y, r, r * 0.76), '#936846', { clip: m, stroke: 'rgba(66,38,22,0.5)', slw: 0.7 });
    P.detail(ell(x - 0.5, y - 0.6, r * 0.5, r * 0.3), 'rgba(236,200,156,0.75)', { clip: m });
  }
}, { out: OUT, lw: 1.6 });
// her watering can: an acorn's cup with a twig for a handle and a lily for a rose; it hangs on (0, 0), pouring to the left
export const SPOUT = [-25, -1];
export const canPiece = () => piece('aln:can', [-31, -18, 24, 18], (P) => {
  P.add(poly(ribbon([[9, -7], [17, -11], [20.4, -2], [16, 7], [8, 8]], (u) => 3.2 - Math.sin(Math.PI * u) * 0.6, { n: 8 })), lin(8, -10, 20, 8, [[0, WOOD[1]], [1, WOOD[3]]]));
  P.add(poly(ribbon([[-8, 7], [-15, 5], [-20, 0]], (u) => 5 - u * 1.8, { n: 8 })), lin(-8, 8, -20, 0, [[0, GREEN[3]], [1, GREEN[1]]]));
  const r = poly(cr([[-19, -5], [-26.4, -6.6], [-28, -1], [-25, 4.4], [-19, 3.6], [-17.4, -0.8]], true, 6));
  P.add(r, rad(-24, -2, 8, [[0, ROSY[0]], [0.6, ROSY[1]], [1, ROSY[2]]]));
  for (const [x, y] of [[-25, -3], [-24.4, 1], [-22, -1]]) P.detail(ell(x, y, 0.8, 1), ROSY[4], { clip: r });
  const b = poly(cr([[-11.6, -8], [-12, 1], [-8.6, 10], [0, 13.4], [8.6, 10], [12, 1], [11.6, -8]], true, 7));
  P.add(b, lin(-12, 0, 12, 0, [[0, WOOD[3]], [0.4, WOOD[2]], [0.75, WOOD[1]], [1, WOOD[2]]]));
  for (const [y, n, o] of [[-3, 4, 0], [2, 4, 0.5], [7, 3, 0]]) for (let i = -n; i <= n; i++) {
    const x = (i + o) * 4.6;
    P.stroke(cr([[x - 2.2, y - 1.6], [x, y + 1.8], [x + 2.2, y - 1.6]], false, 4), rgba(WOOD[4], 0.5), 0.9, { clip: b });
    P.stroke(cr([[x - 1.3, y - 1.4], [x, y + 0.4], [x + 1.3, y - 1.4]], false, 4), rgba(WOOD[0], 0.45), 0.8, { clip: b });
  }
  P.add(ell(0, -8, 12.2, 3.6), WOOD[2]);
  P.detail(ell(0, -7.6, 9.6, 2.4), lin(0, -10, 0, -5, [[0, '#4a8ea0'], [1, '#a4e0e4']]));
  P.detail(ell(-3, -7.8, 3.6, 0.7), 'rgba(255,255,255,0.8)');
}, { out: OUT, lw: 1.7 });

// ---------- Falling Leaves: rock-a-bye. A great leaf curled up into a cradle, an acorn asleep in it ----------
export const cradlePiece = () => piece('aln:cradle', [-50, -24, 50, 22], (P) => {
  // the far side of the leaf, seen inside
  const back = poly(cr([[-36, -12], [-20, -7.6], [0, -6.4], [20, -7.6], [38, -13], [30, 3], [0, 10], [-28, 3]], true, 7));
  P.add(back, lin(0, -12, 0, 8, [[0, GREEN[3]], [1, GREEN[4]]]));
  // who's in it: its cap on the moss pillow, its blanket up to its chin
  const pil = poly(cr(puffy(-19, -5, 11, 9, 0.1, 6), true, 2));
  P.add(pil, rad(-21, -8, 13, [[0, CREAM[0]], [0.6, CREAM[1]], [1, CREAM[2]]]));
  const ac = poly(cr([[-16, -14.6], [-4, -16.4], [8, -12], [12, -5], [2, 0], [-14, -1]], true, 7));
  P.add(ac, lin(0, -17, 0, 0, [[0, HONEY[1]], [0.6, HONEY[2]], [1, HONEY[3]]]));
  const cap = poly(cr([[-12, -17.4], [-19, -17.6], [-25, -13], [-25.4, -7], [-20, -2.4], [-12.6, -1.6], [-10.6, -9]], true, 7));
  P.add(cap, lin(-25, -16, -10, -2, [[0, WOOD[1]], [0.6, WOOD[2]], [1, WOOD[3]]]));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) P.stroke(cr([[-13.4 - i * 4, -16 + j * 4.2 + (i % 2) * 2], [-15.6 - i * 4, -14 + j * 4.2 + (i % 2) * 2], [-13.4 - i * 4, -12 + j * 4.2 + (i % 2) * 2]], false, 4), rgba(WOOD[4], 0.5), 0.9, { clip: cap });
  P.add(poly(ribbon([[-24.6, -10.6], [-28.6, -11.4], [-30.4, -14]], () => 2.2, { n: 5 })), WOOD[3]);
  const bl = poly(cr([[-3, -18.4], [8, -16.6], [22, -10], [27, -4], [20, 3], [-2, 4], [-5.4, -4], [-5, -12]], true, 7));
  P.add(bl, lin(0, -18, 10, 4, [[0, ROSY[1]], [0.6, ROSY[2]], [1, ROSY[3]]]));
  for (const [x, y] of [[5, -11], [13, -7], [4, -3], [20, -4]]) for (let i = 0; i < 5; i++) P.detail(ell(x + Math.cos((i / 5) * TAU) * 1.7, y + Math.sin((i / 5) * TAU) * 1.7, 1.1, 1.1), 'rgba(255,255,255,0.85)', { clip: bl });
  P.detail(poly(ribbon([[-3.6, -18], [-5.4, -9], [-3.4, 3]], () => 4.6, { n: 7 })), CREAM[0], { clip: bl, stroke: rgba(ROSY[4], 0.3), slw: 0.6 });
  // the near side of the leaf, curling over at both ends, its veins running up out of the keel
  const front = poly(cr([[-46, -15], [-41, -13.6], [-34, -5.6], [-20, -1.6], [0, -0.4], [20, -1.8], [34, -6.4], [42, -16], [47, -18.4], [45.4, -11], [38, 2], [22, 12.6], [0, 17], [-22, 12.6], [-37, 2.4]], true, 8));
  P.add(front, lin(0, -14, 0, 17, [[0, GREEN[1]], [0.5, GREEN[2]], [1, GREEN[3]]]));
  for (const x of [-30, -18, -6, 6, 18, 30]) {
    P.detail(poly(ribbon([[x * 0.55, 17], [x * 0.9, 8], [x * 1.1, -3]], (u) => 1.6 * (1 - u * 0.7), { n: 6 })), rgba(GREEN[4], 0.45), { clip: front });
    P.detail(poly(ribbon([[x * 0.55 + 1.4, 17], [x * 0.9 + 1.4, 8], [x * 1.1 + 1.4, -3]], (u) => 1.2 * (1 - u * 0.7), { n: 6 })), rgba(GREEN[0], 0.6), { clip: front });
  }
  P.detail(poly(ribbon([[-42, -13], [-33, -5], [-18, -0.6], [0, 0.6], [18, -0.8], [33, -5.4], [43, -16]], () => 2.2, { n: 8 })), rgba(GREEN[0], 0.95), { clip: front });
  P.detail(poly(ribbon([[-34, 5], [-18, 13], [0, 16], [18, 13], [34, 5]], () => 4, { n: 8 })), rgba(GREEN[4], 0.35), { clip: front, blur: 2 });
}, { out: GREEN[4], lw: 2 });

// ---------- Her music ----------
const cherry = (P, x, y, r, C) => {
  const s = ell(x, y, r, r * 0.95);
  P.add(s, rad(x - r * 0.3, y - r * 0.35, r * 1.5, [[0, C[1]], [0.5, C[2]], [1, C[3]]]));
  P.detail(ell(x + r * 0.25, y + r * 0.5, r * 0.6, r * 0.3, -0.5), rgba(C[4], 0.3), { clip: s, blur: r * 0.16 });
  P.detail(ell(x - r * 0.36, y - r * 0.4, r * 0.26, r * 0.17, -0.6), 'rgba(255,255,255,0.95)', {});
};
const stalk = (P, pts, w = 2) => P.add(poly(ribbon(pts, (u) => w * (0.8 + 0.35 * u), { n: 7 })), GREEN[2]);
const CHERRY = [['#ffe0e2', '#ff9a9c', '#ea5064', '#b42c4a', '#66142c'], ['#fff2d0', '#ffd98a', '#f6ae42', '#c4761e', '#6e3c10'], ['#f4e0f6', '#dca4da', '#b062b0', '#7a3a80', '#451e4c']];
// a pair of cherries is two notes joined, a leaf along the top for their beam; one on its own has a leaf for its tail
// (their middle on (0, 0)); `c` 0 red, 1 gold, 2 plum
export const pairPiece = (c = 0) => piece(`aln:pair${c}`, [-18, -20, 18, 18], (P) => {
  stalk(P, [[-6.6, 8], [-5, 0], [-5.8, -12]]);
  stalk(P, [[11.4, 5], [12.4, -3], [11, -14.4]]);
  leafOn(P, -8, -11.6, 22, -0.14, GREEN, { wide: 0.2 });
  cherry(P, -9.4, 10, 5.6, CHERRY[c]);
  cherry(P, 8.4, 7.2, 5.6, CHERRY[c]);
}, { out: CHERRY[c][4], lw: 1.5 });
export const notePiece = (c = 0) => piece(`aln:note${c}`, [-11, -20, 15, 16], (P) => {
  stalk(P, [[0.6, 7], [2.2, -1], [1.2, -14]]);
  leafOn(P, 1, -13.6, 13, 0.75, GREEN, { wide: 0.34 });
  cherry(P, -2.6, 8.6, 5.6, CHERRY[c]);
}, { out: CHERRY[c][4], lw: 1.5 });
// the ladybird who keeps the beat, standing on (0, 0), facing right
export const ladybirdPiece = () => piece('aln:ladybird', [-9, -13, 11, 3], (P) => {
  for (const x of [-4, 0, 4]) P.add(poly(ribbon([[x, -2], [x + 0.6, 0], [x + 1.6, 1]], () => 1.4, { n: 4 })), '#3a2430');
  const h = ell(6, -4.4, 3.3, 3.2);
  P.add(h, '#453040');
  P.detail(ell(7.2, -5, 1.1, 1.3), '#ffffff');
  P.detail(ell(7.6, -4.9, 0.55, 0.75), '#221420');
  for (const [x, y] of [[8.2, -10.6], [5, -11]]) P.add(poly(ribbon([[6, -7], [6.6, -9], [x, y]], () => 0.9, { n: 5 })), '#453040', true, { lw: 0.6 });
  const b = poly(cr([[-7.6, -0.6], [-7.4, -6], [-2.6, -10.4], [3, -9], [5.4, -4], [4.8, -0.6]], true, 6));
  P.add(b, rad(-3, -8, 12, [[0, '#ffb0a0'], [0.4, '#f0584c'], [1, '#b02c34']]));
  P.detail(poly(ribbon([[2.6, -9.6], [-1.6, -5], [-3.4, 0]], () => 0.9, { n: 6 })), rgba('#4a1420', 0.7), { clip: b });
  for (const [x, y, r] of [[-4.4, -5.8, 1.5], [1.8, -3.4, 1.6], [-0.2, -8, 1.1], [-5, -1.8, 1.1]]) P.detail(ell(x, y, r, r), '#3a1a26', { clip: b });
  P.detail(ell(-2.8, -8.4, 1.8, 0.8, -0.5), 'rgba(255,255,255,0.85)', { clip: b });
}, { out: '#3a1620', lw: 1.3 });

// ---------- Growth Rings: the tree cut across, as you'd see it on a log, its middle at (0, 0), R out to the bark ----------
export const SLICE = 140;
export const slicePiece = () => piece('aln:slice', [-SLICE - 2, -SLICE - 2, SLICE + 2, 3], (P) => {
  const all = new Path2D();
  all.arc(0, 0, SLICE, Math.PI, TAU);
  all.lineTo(SLICE, 2);
  all.lineTo(-SLICE, 2);
  all.closePath();
  P.add(all, rad(0, 0, SLICE, [[0, '#f2c282'], [0.4, '#e6ac68'], [0.78, '#efc88e'], [0.93, '#fbe6bc'], [1, '#f6d8a4']]), false);
  // a ring a year: some years good, some thin, none quite round
  const rs = [13, 22, 35, 43, 58, 66, 80, 88, 101, 112, 121, 131];
  rs.forEach((r, i) => {
    const pts = Array.from({ length: 41 }, (_, k) => {
      const a = Math.PI + (k / 40) * Math.PI;
      const q = r * (1 + 0.016 * Math.sin(a * 3 + i * 1.7) + 0.012 * Math.sin(a * 7 + i));
      return [Math.cos(a) * q, Math.sin(a) * q];
    });
    P.detail(poly(ribbon(pts, (u) => 5 + 2 * Math.sin(u * 8 + i), { n: 1, caps: false })), rgba('#c98a4c', 0.28), { clip: all, blur: 1.4 });
    P.detail(poly(ribbon(pts, (u) => 1.5 + 0.8 * Math.sin(u * 9 + i * 2), { n: 1, caps: false })), rgba('#8f5a2c', 0.8), { clip: all });
    P.detail(poly(ribbon(pts.map(([x, y]) => [x * (1 - 2 / r), y * (1 - 2 / r)]), () => 1, { n: 1, caps: false })), rgba('#fff2d4', 0.75), { clip: all });
  });
  // the cracks a log gets drying, out from the middle
  for (const [a, r0, r1] of [[3.5, 10, 62], [4.32, 8, 38], [5.5, 16, 84]]) P.detail(poly(ribbon([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a + 0.03) * (r0 + r1) * 0.5, Math.sin(a + 0.03) * (r0 + r1) * 0.5], [Math.cos(a) * r1, Math.sin(a) * r1]], (u) => 2.6 * (1 - u) + 0.2, { n: 8 })), rgba('#7a4822', 0.6), { clip: all });
  // what a little one cut in it once: a heart, an A and a Y
  const cut = (pts, w) => {
    P.stroke(pts.map(([x, y]) => [x + 0.8, y + 0.9]), '#fff0cc', w);
    P.stroke(pts, '#6e4020', w);
  };
  const hx = 78;
  const hy = -56;
  const heart = cr([[0, 14], [-11, 4], [-14, -5], [-8, -11], [0, -6], [8, -11], [14, -5], [11, 4]], true, 7);
  cut([...heart, heart[0]].map(([x, y]) => [hx + x * 1.15, hy + y * 1.15]), 2.4);
  cut([[-8.6, 4], [-5, -6], [-1.4, 4]].map(([x, y]) => [hx + x, hy + y]), 1.8);
  cut([[-7.2, 0.6], [-2.8, 0.6]].map(([x, y]) => [hx + x, hy + y]), 1.5);
  cut([[1.8, -6], [5, -1], [8.2, -6]].map(([x, y]) => [hx + x, hy + y]), 1.8);
  cut([[5, -1], [5, 4.4]].map(([x, y]) => [hx + x, hy + y]), 1.8);
}, { out: WOOD[4], lw: 0 });
// the snail who was asleep on the bark: its shell, and its foot (standing on (0, 0), going right)
export const snailPiece = () => piece('aln:snail', [-16, -24, 18, 3], (P) => {
  const b = poly(cr([[-14, 0.6], [-8, -3], [2, -4], [8, -8], [13.4, -11], [16, -7.4], [13.6, -1.4], [8, 1]], true, 7));
  P.add(b, lin(0, -11, 0, 1, [[0, '#fbeccc'], [0.6, '#ecd0a0'], [1, '#c9a070']]));
  const s = poly(cr(puffy(-2, -11.4, 9.8, 1, 0, 9.6), true, 2));
  P.add(s, rad(-5, -16, 18, [[0, ROSY[0]], [0.4, ROSY[2]], [1, ROSY[3]]]));
  const sp = Array.from({ length: 34 }, (_, i) => {
    const u = i / 33;
    const a = 1.1 - u * 12;
    const r = 9.4 * (1 - u) ** 0.8;
    return [-2 + Math.cos(a) * r, -11.4 + Math.sin(a) * r];
  });
  P.detail(poly(ribbon(sp, (u) => 2 - u, { n: 2 })), rgba(ROSY[4], 0.75), { clip: s });
  P.detail(poly(ribbon(sp.map(([x, y]) => [x - 0.9, y - 1.2]), (u) => 1.2 - u * 0.6, { n: 2 })), 'rgba(255,255,255,0.65)', { clip: s });
  P.detail(poly(ribbon([[11.6, -4.6], [13, -3.8], [14.4, -4.8]], (u) => 0.9 * Math.sin(Math.PI * u) + 0.2, { n: 5 })), '#8a5840');
}, { out: '#5e3038', lw: 1.5 });
// the new wood standing floor to roof: one board of it, its grain running up (an hundred across), no ink of its own
export const BOARD = { w: 100, h: 400 };
export const boardPiece = (v = 0) => piece(`aln:board${v}`, [-1, -BOARD.h, BOARD.w + 1, 6], (P) => {
  const s = poly([[0, -BOARD.h], [BOARD.w, -BOARD.h], [BOARD.w, 5], [0, 5]]);
  P.add(s, lin(0, 0, BOARD.w, 0, [[0, '#f3d09a'], [0.5, '#e9ba7c'], [1, '#f3d09a']]), false);
  const kx = v ? 34 : 64;
  const ky = v ? -250 : -130;
  for (let i = 0; i < 9; i++) {
    const x0 = (i + 0.5) * (BOARD.w / 9);
    const pts = Array.from({ length: 15 }, (_, k) => {
      const y = 5 - (k / 14) * (BOARD.h + 5);
      const d = (y - ky) / 46;
      const off = (x0 - kx) / 12;
      // (the grain goes round the knot)
      return [x0 + Math.sign(off || 1) * 13 * Math.exp(-d * d) * Math.exp(-Math.abs(off) * 0.35) + Math.sin(y * 0.018 + i + v * 2) * 1.6, y];
    });
    P.detail(poly(ribbon(pts, (u) => 4 + 2 * Math.sin(u * 14 + i), { n: 3, caps: false })), rgba('#c98a4c', 0.3), { clip: s, blur: 1.2 });
    P.detail(poly(ribbon(pts, (u) => 1.3 + 0.7 * Math.sin(u * 17 + i * 2), { n: 3, caps: false })), rgba('#8f5a2c', 0.75), { clip: s });
    P.detail(poly(ribbon(pts.map(([x, y]) => [x + 1.7, y]), () => 0.9, { n: 3, caps: false })), rgba('#fff2d4', 0.7), { clip: s });
  }
  for (const [r, c] of [[9, '#9c6434'], [6.4, '#c88a50'], [3.6, '#7a4822']]) P.detail(ell(kx, ky, r, r * 1.9), c, { clip: s });
});
// and its bark edge, where the hollow in it starts: the bark to the right of 0, moss and shoots hanging in on the left
export const LIP = 24;
export const lipPiece = () => piece('aln:lip', [-16, -BOARD.h, LIP + 4, 8], (P) => {
  const N = 20;
  const edge = Array.from({ length: N + 1 }, (_, i) => [2.4 * Math.sin(i * 1.9) + 1.4 * Math.sin(i * 0.7), 5 - (i / N) * (BOARD.h + 5)]);
  const back = edge.map(([, y], i) => [LIP - 2 + 2 * Math.sin(i * 1.3 + 1), y]).reverse();
  const s = poly([...cr(edge, false, 5), ...cr(back, false, 5)]);
  P.add(s, lin(0, 0, LIP, 0, [[0, WOOD[2]], [0.35, WOOD[1]], [0.7, WOOD[2]], [1, WOOD[3]]]));
  for (let j = 0; j < 4; j++) P.detail(poly(ribbon(edge.map(([x, y], i) => [x + 5 + j * 4.6 + Math.sin(i * 1.4 + j * 2) * 1.5, y]), (u) => 1.3 + Math.sin(u * 30 + j), { n: 4, caps: false })), rgba(WOOD[4], 0.6), { clip: s });
  P.detail(poly(ribbon(edge.map(([x, y]) => [x + 3, y]), () => 1.6, { n: 4, caps: false })), rgba(WOOD[0], 0.85), { clip: s });
  for (let i = 0; i < 8; i++) {
    const y = -18 - i * 48 - hash(i) * 14;
    const m = poly(cr(puffy(1, y, 6.4, 8, 0.12, 10 + hash(i * 3) * 4), true, 2));
    P.add(m, rad(-2, y - 4, 14, [[0, MOSSY[0]], [0.5, MOSSY[2]], [1, MOSSY[3]]]));
    if (i % 2) leafOn(P, -2, y, 12, Math.PI + 0.5, GREEN, { wide: 0.42 });
  }
}, { out: OUT, lw: 1.9 });

// ---------- Tuck In ----------
// the quilt lying on the floor, one strip of it: two patches deep and a frill along its hem (QW across, its left at 0)
export const QW = 42;
const patchArt = (P, k, x, y, w, h, clip) => {
  // what's sewn on it: a moon, a toadstool, a leaf, an acorn, or a check
  const cx = x + w / 2;
  const cy = y + h / 2;
  const st = (p, c, lc) => P.detail(p, c, { clip, stroke: rgba(lc, 0.75), slw: 0.8 });
  if (k === 0) {
    const m = [];
    for (let i = 0; i <= 12; i++) m.push([cx + Math.cos(0.8 + (i / 12) * 4.7) * 5.6, cy + Math.sin(0.8 + (i / 12) * 4.7) * 4.6]);
    for (let i = 12; i >= 0; i--) m.push([cx + 2.2 + Math.cos(1 + (i / 12) * 4.3) * 4, cy + Math.sin(1 + (i / 12) * 4.3) * 3.4]);
    st(poly(m), HONEY[1], HONEY[4]);
  } else if (k === 1) {
    st(poly(cr([[cx - 1.8, cy], [cx - 2, cy + 4.6], [cx + 2, cy + 4.6], [cx + 1.8, cy]], true, 4)), CREAM[1], CREAM[4]);
    st(poly(cr([[cx - 7, cy + 0.6], [cx - 4.6, cy - 4], [cx, cy - 5.6], [cx + 4.6, cy - 4], [cx + 7, cy + 0.6], [cx, cy + 1.4]], true, 5)), '#e86c78', '#7a2434');
    for (const [a, b] of [[-3.4, -1.6], [0.6, -3.4], [3.6, -1.2]]) P.detail(ell(cx + a, cy + b, 1.1, 0.9), '#fff6ee', { clip });
  } else if (k === 2) {
    const q = poly(cr([[cx - 7, cy + 2.6], [cx - 3, cy - 3.6], [cx + 4, cy - 4], [cx + 7, cy - 2.6], [cx + 4, cy + 3], [cx - 2, cy + 4]], true, 6));
    st(q, GREEN[1], GREEN[4]);
    P.stroke([[cx - 6, cy + 2.4], [cx, cy], [cx + 6, cy - 2.2]], rgba(GREEN[4], 0.7), 0.8, { clip });
  } else if (k === 3) {
    st(poly(cr([[cx - 3.6, cy - 0.6], [cx - 2.8, cy + 3], [cx, cy + 5], [cx + 2.8, cy + 3], [cx + 3.6, cy - 0.6]], true, 5)), HONEY[2], HONEY[4]);
    st(poly(cr([[cx - 5, cy - 0.4], [cx - 3.6, cy - 4], [cx, cy - 5], [cx + 3.6, cy - 4], [cx + 5, cy - 0.4]], true, 5)), WOOD[2], WOOD[4]);
  } else {
    for (let i = 0; i < 5; i++) P.detail(poly([[x + i * 4.6 + 1, y], [x + i * 4.6 + 3, y], [x + i * 4.6 + 3, y + h], [x + i * 4.6 + 1, y + h]]), 'rgba(255,255,255,0.5)', { clip });
    for (let i = 0; i < 4; i++) P.detail(poly([[x, y + i * 4], [x + w, y + i * 4], [x + w, y + i * 4 + 1.6], [x, y + i * 4 + 1.6]]), 'rgba(255,255,255,0.4)', { clip });
  }
};
const CLOTH = [[MOSSY[1], MOSSY[2]], [ROSY[1], ROSY[2]], [CREAM[1], CREAM[2]], ['#cfe6dc', '#8fbfae'], [HONEY[1], HONEY[2]]];
export const quiltPiece = (v = 0) => piece(`aln:quilt${v}`, [-3, -34, QW + 3, 14], (P) => {
  const h = QW / 2;
  // the frill along the hem, gathered
  const fr = [[0, 2]];
  for (let i = 0; i <= 24; i++) fr.push([(i / 24) * QW, 7.4 + 1.7 * Math.abs(Math.sin((i / 24) * Math.PI * 4))]);
  fr.push([QW, 2]);
  const frill = poly(fr);
  P.add(frill, lin(0, 2, 0, 9, [[0, CREAM[2]], [0.5, CREAM[1]], [1, CREAM[0]]]));
  for (let i = 0; i < 8; i++) P.stroke([[(i + 0.5) * (QW / 8), 3], [(i + 0.5) * (QW / 8) + 0.6, 7]], rgba(CREAM[4], 0.45), 0.8, { clip: frill });
  // two rows of patches, each stuffed and round
  const cols = [[0, 1, 4, 2], [3, 2, 0, 1], [1, 4, 2, 3]][v];
  const art = [[2, 4, 3, 0], [4, 1, 2, 4], [0, 3, 4, 1]][v];
  const body = poly(cr([[-0.6, -26], [h * 0.5, -28.4], [h, -26.4], [h * 1.5, -28.4], [QW + 0.6, -26], [QW + 0.6, -10], [QW + 0.6, 4], [h, 5], [-0.6, 4], [-0.6, -10]], true, 6));
  P.add(body, MOSSY[2]);
  [[0, -28, h, 14, 0], [h, -28, h, 14, 1], [0, -14, h, 18.4, 2], [h, -14, h, 18.4, 3]].forEach(([x, y, w, hh, i]) => {
    const p = poly(cr([[x + 1, y + 1], [x + w / 2, y + 0.2], [x + w - 1, y + 1], [x + w - 0.4, y + hh / 2], [x + w - 1, y + hh - 1], [x + w / 2, y + hh - 0.2], [x + 1, y + hh - 1], [x + 0.4, y + hh / 2]], true, 6));
    const [a, b] = CLOTH[cols[i]];
    P.detail(p, rad(x + w * 0.4, y + hh * 0.3, w * 0.8, [[0, mixHex(a, '#ffffff', 0.35)], [0.5, a], [1, b]]), { clip: body, stroke: rgba(OUT, 0.4), slw: 0.9 });
    patchArt(P, art[i], x, y, w, hh, [body, p]);
    // the running stitch round it
    for (let k = 0; k < 4; k++) {
      P.stroke([[x + 3.4 + k * 4.2, y + 2.2], [x + 5.4 + k * 4.2, y + 2.1]], 'rgba(255,255,255,0.9)', 0.9, { clip: p });
      P.stroke([[x + 3.4 + k * 4.2, y + hh - 2.2], [x + 5.4 + k * 4.2, y + hh - 2.1]], 'rgba(255,255,255,0.9)', 0.9, { clip: p });
    }
  });
  P.detail(poly(ribbon([[-1, -24.6], [h * 0.5, -27], [h, -25], [h * 1.5, -27], [QW + 1, -24.6]], () => 2.4, { n: 7 })), 'rgba(255,255,255,0.4)', { clip: body, blur: 0.8 });
  P.detail(poly(ribbon([[-1, 3.4], [h, 4.4], [QW + 1, 3.4]], () => 3, { n: 6 })), rgba(OUT, 0.22), { clip: body, blur: 1 });
}, { out: OUT, lw: 1.7 });
// the rest of it still rolled up, seen end on: its middle on (0, 0)
export const rollPiece = () => piece('aln:roll', [-23, -23, 23, 23], (P) => {
  const s = poly(cr(puffy(0, 0, 19.6, 9, 0.05), true, 2));
  P.add(s, rad(-5, -7, 30, [[0, CREAM[0]], [0.6, CREAM[1]], [1, CREAM[2]]]));
  const sp = (o) => Array.from({ length: 60 }, (_, i) => {
    const u = i / 59;
    const a = 0.6 + u * 15.4;
    const r = 18.6 * (1 - u * 0.94) - o;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  // each turn of it a different patch
  const c = sp(0);
  for (let i = 0; i < 56; i += 4) P.detail(poly(ribbon(c.slice(i, i + 5), () => 4.2, { n: 2, caps: false })), CLOTH[(i / 4) % 5][1], { clip: s });
  P.detail(poly(ribbon(sp(2.2), () => 1.1, { n: 2 })), rgba(OUT, 0.6), { clip: s });
  P.detail(poly(ribbon(sp(-1.4), () => 0.9, { n: 2 })), 'rgba(255,255,255,0.75)', { clip: s });
  P.detail(ell(6, 9, 15, 10), rgba(OUT, 0.2), { clip: s, blur: 4 });
}, { out: OUT, lw: 1.9 });
// one of her root hands, a round bark paw: its wrist at (0, 0), reaching left, three soft fingers hooked over what it pulls
export const rootHandPiece = () => piece('aln:roothand', [-30, -18, 12, 18], (P) => {
  const bark = lin(0, -14, 0, 14, [[0, L.bark[0]], [0.55, L.bark[1]], [1, L.bark[2]]]);
  P.add(poly(ribbon([[-5, 3], [-9, 8], [-12, 11]], () => 8, { n: 6, caps: 8 })), bark);
  const p = poly(cr([[-17, -9], [-8, -13], [4, -10], [9, -4], [9, 4], [2, 8], [-8, 8], [-17, 3]], true, 8));
  P.add(p, bark);
  for (const [x, y, y2] of [[-19, -8, 4], [-20.4, -2.4, 8.6], [-17, 3, 12]]) {
    const f = poly(ribbon([[x + 7, y], [x - 1, y - 0.6], [x - 4, (y + y2) / 2], [x - 2.4, y2]], (u) => 8.6 - u * 1.2, { n: 7, caps: 8 }));
    P.add(f, bark, true, { stroke: rgba(OUT, 0.55), slw: 1 });
    P.detail(poly(ribbon([[x + 5, y - 2], [x - 1, y - 2.4], [x - 5, (y + y2) / 2 - 1]], (u) => 1.9 * Math.sin(Math.PI * u), { n: 7 })), rgba('#f3dcbc', 0.8), { clip: f });
  }
  for (const y of [-6, -1, 4]) P.detail(poly(ribbon([[-9, y], [0, y - 1.2], [8, y]], (u) => 1.2 * Math.sin(Math.PI * u) + 0.2, { n: 6 })), rgba(L.bark[3], 0.55), { clip: p });
  leafOn(P, 5, -8, 11, -1.2, GREEN, { wide: 0.42 });
}, { out: OUT, lw: 1.8 });
// her feet sticking out from under it, soles to you, toes up: a pair, standing on (0, 0)
export const toesPiece = () => piece('aln:toes', [-21, -27, 21, 4], (P) => {
  for (const s of [-1, 1]) {
    const X = (v) => s * (9.6 + v);
    // (the big toe on the inside)
    [[-5.4, -18.6, 3.5], [-0.4, -19.6, 2.9], [3.9, -18.2, 2.6], [7, -15.4, 2.3]].forEach(([x, y, r]) => {
      const t = ell(X(x), y, r, r * 1.08);
      P.add(t, rad(X(x) - 0.8, y - 1, r * 1.8, [[0, '#f0d6b4'], [0.6, L.bark[0]], [1, L.bark[1]]]));
    });
    const f = poly(cr([[-7.4, -3], [-8, -10], [-6, -15.6], [0, -17], [6, -14.4], [7.4, -9], [6.4, -3], [3.4, 1], [-3.6, 1.2]].map(([x, y]) => [X(x), y]), true, 7));
    P.add(f, rad(X(-1), -11, 17, [[0, '#e6c8a4'], [0.6, L.bark[0]], [1, L.bark[1]]]));
    P.detail(ell(X(-0.6), -12, 5, 3), 'rgba(250,228,200,0.7)', { clip: f, blur: 1 });
    P.detail(ell(X(0), -3, 4, 2.6), 'rgba(250,228,200,0.55)', { clip: f, blur: 0.8 });
    P.detail(poly(ribbon([[X(-4), -7], [X(0), -6], [X(4), -7.6]], (u) => 1.1 * Math.sin(Math.PI * u), { n: 6 })), rgba(L.bark[2], 0.5), { clip: f });
  }
}, { out: OUT, lw: 1.6 });

// ---------- Undergrowth: a bramble patch, BW across, standing on (0, 0); where its berries hang ----------
export const BW = 118;
export const BERRIES = [
  [[-38, -36], [-17, -50], [4, -33], [25, -47], [43, -29]],
  [[-43, -28], [-21, -42], [1, -53], [21, -35], [42, -41]],
];
export const bramblePiece = (v = 0) => piece(`aln:bramble${v}`, [-68, -70, 68, 10], (P) => {
  const C = [[[-52, 2], [-50, -26], [-34, -46], [-12, -44], [2, -24]], [[-30, 2], [-26, -38], [-2, -62], [20, -56], [32, -34]], [[6, 2], [14, -30], [34, -52], [52, -40], [58, -18]], [[40, 2], [34, -22], [14, -40], [-8, -38], [-22, -18]]];
  const canes = v ? C.map((c) => c.map(([x, y]) => [-x, y])) : C;
  canes.forEach((c, i) => {
    const s = P.add(poly(ribbon(c, (u) => 5.6 * (1 - u * 0.62), { n: 10 })), lin(0, -60, 0, 0, [[0, GREEN[2]], [0.5, GREEN[3]], [1, '#4a6a2a']]));
    P.detail(poly(ribbon(sideOf(c, () => 4, 0.4), (u) => 1.5 * Math.sin(Math.PI * u), { n: 1 })), rgba(GREEN[0], 0.7), { clip: s });
    // its leaves, in threes
    for (const u of [0.2, 0.44, 0.66, 0.88]) {
      const { p, d } = along(c, u);
      const base = Math.atan2(d[1], d[0]) + (i % 2 ? 1 : -1) * 1.5;
      const C2 = (i + Math.round(u * 10)) % 3 ? GREEN : MOSSY;
      for (const [da, l] of [[-0.95, 11], [0.95, 11], [0, 14.6]]) leafOn(P, p[0], p[1], l * (1.08 - u * 0.14), base + da, C2, { wide: 0.44 });
    }
  });
  // the stalks the berries hang from
  for (const [x, y] of BERRIES[v]) P.add(poly(ribbon([[x - 2.4, y - 10], [x - 0.6, y - 7], [x, y - 3]], () => 1.7, { n: 5 })), GREEN[3]);
  // moss at its foot
  const m = poly(cr([[-62, 4], [-56, -5], [-44, -2], [-34, -8], [-22, -3], [-8, -8.6], [6, -3], [18, -8], [32, -3], [46, -7.6], [56, -3], [62, 4], [0, 6]], true, 6));
  P.add(m, lin(0, -8, 0, 6, [[0, MOSSY[1]], [0.5, MOSSY[2]], [1, MOSSY[3]]]));
  for (let i = 0; i < 15; i++) P.detail(ell(-56 + i * 8, -1.6 - (i % 3) * 1.1, 2.6, 1), rgba(MOSSY[0], 0.6), { clip: m });
}, { out: GREEN[4], lw: 1.8 });
const BERRY = [['#f6f8c8', '#d6e48c', '#a8c258', '#76903a', '#42541e'], ['#ffd8cc', '#fb9684', '#e2505a', '#a62e46', '#5c1628'], ['#cdbcea', '#8a74bc', '#564486', '#382a60', '#1c1438']];
// a berry hanging from (0, 0): 0 green, 1 red, 2 ripe
export const berryPiece = (c = 0) => piece(`aln:berry${c}`, [-9, -5, 9, 17], (P) => {
  const B = BERRY[c];
  const s = poly(cr(puffy(0, 6.4, 6, 8, 0.1, 7.2), true, 2));
  P.add(s, B[3]);
  for (const [y, n, r] of [[1.6, 3, 2.6], [5, 4, 2.7], [8.6, 3, 2.7], [11.6, 2, 2.1]]) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 3.4;
    P.detail(ell(x, y, r, r), rad(x - 0.8, y - 0.9, r * 1.5, [[0, B[0]], [0.4, B[1]], [1, B[2]]]), { clip: s, stroke: rgba(B[4], 0.5), slw: 0.5 });
    P.detail(ell(x - 0.8, y - 1, 0.7, 0.5), 'rgba(255,255,255,0.9)', { clip: s });
  }
  for (const a of [2.6, 2.1, 0.5, 1]) P.add(poly(turn(cr([[0, -1.3], [3.4, -1.5], [6.6, 0], [3.4, 1.5], [0, 1.3]], true, 4), a, 0, -0.6)), GREEN[1], true, { lw: 1 });
}, { out: BERRY[c][4], lw: 1.5 });

// ---------- The Last Leaves: a string of them, hung from the roof (0, 0) down to the floor (GAR) ----------
export const GAR = { h: 388, step: 31 };
export const garlandPiece = (v = 0) => piece(`aln:garland${v}`, [-22, -4, 22, GAR.h + 10], (P) => {
  const line = Array.from({ length: 14 }, (_, i) => [Math.sin(i * 1.25 + v * 2.1) * 3.4, (i / 13) * (GAR.h - 20)]);
  P.add(poly(ribbon(line, () => 2.2, { n: 6 })), lin(0, 0, 4, 0, [[0, '#f2dcae'], [1, '#c8a468']]), true, { lw: 1.2 });
  for (let i = 0; i * GAR.step < GAR.h - 34; i++) {
    const { p } = along(line, (i * GAR.step + 12) / (GAR.h - 20));
    const s = (i + v) % 2 ? 1 : -1;
    leafOn(P, p[0], p[1], 18.6 + hash(i * 3 + v) * 3, Math.PI / 2 - s * (0.8 + hash(i + v) * 0.3), FALLS[(i * 3 + v) % 4], { wide: 0.43 });
    P.detail(ell(p[0], p[1], 1.5, 1.5), CREAM[1], { stroke: rgba(WOOD[4], 0.6), slw: 0.7 });
  }
  // an acorn tied on the end to keep it straight
  const e = line[13];
  P.add(poly(cr([[e[0] - 5, e[1] + 5], [e[0] - 4.4, e[1] + 11], [e[0], e[1] + 16], [e[0] + 4.4, e[1] + 11], [e[0] + 5, e[1] + 5]], true, 6)), rad(e[0] - 1, e[1] + 7, 10, [[0, HONEY[1]], [0.5, HONEY[2]], [1, HONEY[3]]]), true, { lc: OUT });
  P.add(poly(cr([[e[0] - 6.4, e[1] + 5.4], [e[0] - 5, e[1] + 0.6], [e[0], e[1] - 1], [e[0] + 5, e[1] + 0.6], [e[0] + 6.4, e[1] + 5.4], [e[0], e[1] + 6.6]], true, 6)), WOOD[2], true, { lc: OUT });
}, { out: FALLS[3][4], lw: 1.5 });

// ---------- Hush: a dandelion gone to seed ----------
// one seed of it on its little umbrella, the seed at the bottom, its middle on (0, 0)
export const fluffPiece = () => piece('aln:fluff', [-14, -15, 14, 16], (P) => {
  P.add(poly(ribbon([[0, -2], [0.5, 5], [0, 10]], () => 1.1, { n: 6 })), '#d8c8a0', true, { lw: 0.8 });
  P.add(poly(cr([[0, 14.6], [-1.7, 11.4], [0, 8.8], [1.7, 11.4]], true, 5)), WOOD[2], true, { lw: 0.9 });
  const fan = poly(cr([[0, -1], [-7, -4], [-12, -9.6], [-7, -12.6], [0, -13.4], [7, -12.6], [12, -9.6], [7, -4]], true, 6));
  P.add(fan, rad(0, -3, 13, [[0, 'rgba(255,255,255,0.95)'], [0.6, 'rgba(250,250,255,0.6)'], [1, 'rgba(255,255,255,0.85)']]), true, { lw: 0.8, lc: 'rgba(136,128,150,0.75)' });
  for (let i = -4; i <= 4; i++) P.stroke(cr([[0, -1.4], [i * 1.2, -6.4], [i * 2.7, -11.4 + Math.abs(i) * 0.5]], false, 4), 'rgba(168,160,186,0.75)', 0.6, { clip: fan });
}, { out: '#88809a', lw: 0.9 });
// the clock, whole: a round ball of them, its middle on (0, 0)
export const CLOCK = 34;
export const clockPiece = () => piece('aln:clock', [-42, -42, 42, 42], (P) => {
  const s = poly(cr(puffy(0, 0, CLOCK + 2, 20, 0.07), true, 2));
  P.add(s, rad(-8, -10, 48, [[0, '#ffffff'], [0.55, 'rgba(250,250,255,0.82)'], [1, 'rgba(226,224,242,0.92)']]), true, { lc: 'rgba(124,116,146,0.85)', lw: 1.3 });
  const seeds = [];
  for (let i = 0; i < 64; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt((i + 0.5) / 64) * (CLOCK - 5);
    seeds.push([a, r]);
  }
  for (const [a, r] of seeds) {
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    P.stroke([[x * 0.2, y * 0.2], [x, y]], 'rgba(196,184,160,0.5)', 0.6, { clip: s });
    const f = 5.4 + (r / CLOCK) * 1.4;
    for (let k = -2; k <= 2; k++) P.stroke(cr([[x, y], [x + Math.cos(a + k * 0.5) * f * 0.6, y + Math.sin(a + k * 0.5) * f * 0.6], [x + Math.cos(a + k * 0.62) * f, y + Math.sin(a + k * 0.62) * f]], false, 4), 'rgba(160,152,184,0.6)', 0.65, { clip: s });
    P.detail(ell(x + Math.cos(a) * f * 0.8, y + Math.sin(a) * f * 0.8, 2.6, 2.6), 'rgba(255,255,255,0.75)', { clip: s, blur: 0.6 });
  }
  P.detail(ell(10, 14, 24, 18), 'rgba(160,150,196,0.24)', { clip: s, blur: 7 });
  P.detail(ell(0, 0, 5, 5), WOOD[2], { stroke: rgba(WOOD[4], 0.7), slw: 0.9 });
  P.detail(ell(-1.4, -1.6, 2, 1.6), WOOD[0]);
}, { out: '#88809a', lw: 1.3 });
// and blown bare: its middle on (0, 0)
export const barePiece = () => piece('aln:bare', [-10, -10, 10, 10], (P) => {
  const s = ell(0, 0, 6.6, 6);
  P.add(s, rad(-2, -2, 9, [[0, WOOD[0]], [0.6, WOOD[1]], [1, WOOD[2]]]));
  for (let i = 0; i < 14; i++) P.detail(ell(Math.cos(i * 2.4) * Math.sqrt(i) * 1.35, Math.sin(i * 2.4) * Math.sqrt(i) * 1.2, 0.62, 0.62), rgba(WOOD[4], 0.65), { clip: s });
}, { out: OUT, lw: 1.5 });

// ---------- Sing Her to Sleep: a seat of mossy stone with a note cut in it, and the bluebell that chimes over it ----------
export const stonePiece = () => piece('aln:stone', [-38, -22, 38, 8], (P) => {
  const s = poly(cr([[-30, 2], [-31, -7], [-24, -14], [-10, -17], [8, -17.4], [23, -14.4], [31, -7], [30, 2], [14, 5], [-14, 5]], true, 7));
  P.add(s, lin(-10, -17, 10, 5, [[0, '#e0e2d8'], [0.5, '#b4bab0'], [1, '#7e887e']]));
  P.detail(poly(ribbon([[-24, -11], [-6, -15], [16, -14]], (u) => 3.4 * Math.sin(Math.PI * u), { n: 7 })), 'rgba(255,255,255,0.7)', { clip: s, blur: 1.2 });
  P.detail(ell(8, 4, 28, 6), 'rgba(52,64,58,0.36)', { clip: s, blur: 3 });
  for (const [x0, y0, x1, y1] of [[-17, -15, -15, -8], [20, -13, 17, -6]]) P.stroke(cr([[x0, y0], [(x0 + x1) / 2 + 1.4, (y0 + y1) / 2], [x1, y1]], false, 4), 'rgba(70,82,76,0.5)', 1, { clip: s });
  for (const [x, r, ry] of [[-25, 9, 6], [25, 10, 6.4], [-15, 6, 4]]) {
    const m = poly(cr(puffy(x, 0.4, r, 9, 0.1, ry), true, 2));
    P.add(m, rad(x - 2, -3, r * 1.5, [[0, MOSSY[0]], [0.5, MOSSY[2]], [1, MOSSY[3]]]));
  }
}, { out: '#3c4840', lw: 1.9 });
// the note cut in it, filled with light as it comes to chime (drawn over the stone)
export const cutNotePiece = (lit = 0) => piece(`aln:cutnote${lit}`, [-10, -18, 12, 4], (P) => {
  const C = lit ? [HONEY[0], HONEY[2]] : ['#5c6860', '#465048'];
  P.add(ell(-2.4, -3, 4, 3, -0.4), C[lit ? 1 : 0], lit === 1, { lc: rgba(HONEY[3], 0.9) });
  P.add(poly(ribbon([[0.8, -4], [1, -9], [1, -14]], () => 1.9, { n: 4 })), C[lit ? 1 : 0], lit === 1, { lc: rgba(HONEY[3], 0.9) });
  P.add(poly(ribbon([[1, -13.6], [4.6, -11.6], [6, -7.6]], (u) => 2.8 * (1 - u * 0.7), { n: 6 })), C[lit ? 1 : 0], lit === 1, { lc: rgba(HONEY[3], 0.9) });
  if (lit) P.detail(ell(-3.2, -3.8, 1.7, 1.1, -0.4), C[0]);
}, { out: '#3c4840', lw: 1.3 });
// the bell, hanging from (0, 0); `lit` the honey light in it
export const bellPiece = (lit = 0) => piece(`aln:bell${lit}`, [-17, -4, 17, 32], (P) => {
  const B = lit ? ['#ffffff', '#fff0c0', '#ffcf7e', '#d88a52', '#7c3c50'] : ['#eef0ff', '#c2c8f6', '#8e96dc', '#5f64ac', '#343668'];
  const s = poly(cr([[0, 0], [-6, 2.4], [-9, 9], [-9.4, 16], [-14.4, 23], [-9, 22], [-5, 27.4], [0, 22.6], [5, 27.4], [9, 22], [14.4, 23], [9.4, 16], [9, 9], [6, 2.4]], true, 7));
  P.add(poly(ribbon([[0, 18], [0.4, 24], [0, 28]], (u) => 1.6 + u * 2.2, { n: 5 })), HONEY[2], true, { lc: HONEY[4], lw: 1.2 });
  P.add(s, lin(-10, 0, 10, 24, [[0, B[0]], [0.35, B[1]], [0.75, B[2]], [1, B[3]]]));
  for (const x of [-5.4, 0, 5.4]) P.detail(poly(ribbon([[x * 0.3, 1], [x, 10], [x * 1.1, 21]], (u) => 1.3 * Math.sin(Math.PI * (0.1 + u * 0.8)), { n: 6 })), rgba(B[3], 0.6), { clip: s });
  P.detail(poly(ribbon([[-5, 4], [-6.8, 10], [-7, 16]], (u) => 2 * Math.sin(Math.PI * u), { n: 6 })), 'rgba(255,255,255,0.9)', { clip: s });
  for (const a of [2.5, 1.57, 0.64]) P.add(poly(turn(cr([[0, -1.6], [4, -1.8], [7.6, 0], [4, 1.8], [0, 1.6]], true, 4), a, 0, -0.4)), GREEN[2], true, { lc: GREEN[4], lw: 1.1 });
}, { out: lit ? '#7c3c50' : '#343668', lw: 1.6 });
