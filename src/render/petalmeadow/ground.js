// Petal Meadow's floor and its three ways out: the deep drifts of fallen petals, the grass that pokes up through them,
// the bowing snowdrops, the leaning clovers, the twig gate with its chimes, and the words laid in petals on a leaf.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon } from '../bossart/kit.js';
import { hash, petal, stalk, blade, petalWord, wordWide, INK, INKG, STEM, LEAF, ROSE, CREAM, HONEY, TWIG, DRIFT } from './paint.js';

const OG = { out: INKG, lw: 1.8 };
const BARK = '#4a2a30';

// West: two giant snowdrops bowing to each other over the path; one stem each, the bells hang and swing.
export const bow = (h, s) => piece(`pm:bow:${h}:${s}`, [-76, -h - 14, 76, 12], (P) => {
  for (const [a, l, w] of [[-1.2, 92, 17], [-1.95, 104, 18], [-0.86, 58, 13]]) petal(P, 0, 4, a, l, w, LEAF, { veins: 1, curl: a > -1.57 ? 0.2 : -0.2 });
  stalk(P, [[0, 6], [-s * 10, -h * 0.4], [-s * 8, -h * 0.76], [s * 8, -h], [s * 26, -h * 0.94], [s * 30, -h * 0.82]], 12, 6);
}, OG);
export const bigBell = () => piece('pm:bigbell', [-34, -8, 34, 58], (P) => {
  P.add(ell(0, 3, 8, 7), lin(-8, 0, 8, 0, [[0, STEM[0]], [1, STEM[3]]]), true, { lc: INKG, lw: 1.5 });
  petal(P, 0, 12, Math.PI / 2, 30, 24, [CREAM[0], '#dcf4b0', '#a8d488', '#6ca468', CREAM[4]], { veins: 1 });
  for (const s of [-1, 1]) petal(P, s * 3, 7, Math.PI / 2 - s * 0.42, 45, 25, CREAM, { veins: 3 });
  petal(P, 0, 7, Math.PI / 2, 47, 25, CREAM, { veins: 3 });
}, { out: CREAM[4], lw: 1.8 });
// East: two clovers leaning together, one great three-part leaf each, its pale ring across it.
export const cloverStem = (h, s) => piece(`pm:cloverstem:${h}:${s}`, [-34, -h - 8, 34, 12], (P) => {
  stalk(P, [[0, 6], [-s * 8, -h * 0.4], [0, -h * 0.8], [s * 16, -h]], 11, 7);
}, OG);
export const cloverLeaf = (r) => piece(`pm:cloverleaf:${r}`, [-r * 1.25, -r * 1.25, r * 1.25, r * 1.1], (P) => {
  for (const a of [Math.PI * 0.86, Math.PI * 0.14, -Math.PI / 2]) {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const q = (u, v) => [c * u * r - s * v * r, s * u * r + c * v * r];
    const p = poly(cr([q(0.02, -0.05), q(0.4, -0.42), q(0.86, -0.5), q(1.08, -0.26), q(0.98, 0), q(1.08, 0.26), q(0.86, 0.5), q(0.4, 0.42), q(0.02, 0.05)], true, 7));
    P.add(p, rad(0, 0, r * 1.1, [[0, LEAF[3]], [0.5, LEAF[2]], [1, LEAF[1]]]), true, { lc: INKG });
    P.stroke(cr([q(0.5, -0.42), q(0.74, -0.14), q(0.74, 0.14), q(0.5, 0.42)], false, 7), rgba('#f4ffd0', 0.75), r * 0.12, { clip: p });
    P.stroke([q(0.05, 0), q(0.96, 0)], rgba(LEAF[0], 0.7), 1.4, { clip: p });
    for (const v of [-0.3, 0.3]) P.stroke([q(0.2, v * 0.3), q(0.92, v)], rgba(LEAF[3], 0.4), 1, { clip: p });
  }
}, OG);
// North, up on the deck: two twig posts and a bar, hazel cups and reeds hung from it to chime
export const gate = () => piece('pm:gate', [-50, -96, 50, 10], (P) => {
  const bark = lin(0, -90, 0, 6, [[0, TWIG[0]], [0.5, TWIG[1]], [1, TWIG[2]]]);
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * 34, 5], [s * 35, -40], [s * 32, -84]], (u) => 8 - u * 1.4, { n: 8 })), bark, true, { lc: BARK });
    for (let k = 0; k < 5; k++) P.stroke([[s * 34 - 1, -8 - k * 15], [s * 34, -15 - k * 15]], rgba(TWIG[3], 0.5), 1);
  }
  P.add(poly(ribbon([[-42, -76], [0, -84], [42, -76]], () => 7.4, { n: 8 })), bark, true, { lc: BARK });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) P.stroke([[s * 33 - 5, -80 + k * 3], [s * 33 + 5, -76 + k * 3]], '#f8ecc8', 1.8);
}, { out: BARK, lw: 1.7 });
export const chime = (k) => piece(`pm:chime:${k}`, [-9, -3, 9, 44], (P) => {
  const l = [24, 30, 20, 27][k % 4];
  P.stroke([[0, 0], [0, 10]], '#f8ecc8', 1.2);
  if (k % 2) P.add(poly(ribbon([[0, 9], [0, 9 + l]], () => 6, { n: 2 })), lin(-3, 0, 3, 0, [[0, '#f0f4b0'], [1, '#88b860']]), true, { lc: INKG, lw: 1.3 });
  else {
    P.add(poly(cr([[-5.6, 18], [-4, 10], [4, 10], [5.6, 18], [0, 19.6]], true, 5)), lin(-5, 0, 5, 0, [[0, TWIG[0]], [1, TWIG[2]]]), true, { lc: BARK, lw: 1.3 });
    P.stroke([[0, 19], [0, l]], '#f8ecc8', 1);
    P.detail(ell(0, l + 1, 2.4, 2.6), HONEY[2]);
  }
}, { out: BARK, lw: 1.3 });
export const signHalf = (word, size) => wordWide(word, size) / 2 + size * 1.1;
export const sign = (word, size) => piece(`pm:sign:${word}:${size}`, [-signHalf(word, size) * 1.3 - 4, -size * 1.9, signHalf(word, size) * 1.3 + 4, size * 1.1], (P) => {
  petalWord(P, word, 0, 0, size, { C: ROSE });
}, OG);

// ---------- the petals on the ground ----------
const HEAP = [DRIFT, ROSE, ['#fff0d0', '#ffd49c', '#fcac78', '#d87c6c', '#9c5064'], ['#fff8f0', '#ffe4dc', '#f8c0c4', '#dc90ac', '#a06080'], ['#f8e4ff', '#e0bcf0', '#bc94dc', '#946cb8', '#644880']];
const heapColour = (n) => HEAP[[0, 0, 1, 2, 0, 3, 2, 4, 0, 3][Math.floor(hash(n) * 10)]];
// one chunk of the bank of fallen petals, x0..x1, `y` the ground's line, down to `floor`
export const drift = (n, x0, x1, y, floor, key) => {
  let top = 9999;
  for (let x = x0; x <= x1; x += 10) top = Math.min(top, y(x));
  const pc = piece(`pm:drift:${key}:${n}`, [x0 - 1, top - 14, x1 + 1, floor], (P) => {
    const line = [];
    for (let x = x0 - 30; x <= x1 + 30; x += 10) line.push([x, y(x)]);
    const cut = poly([[x0 - 0.6, -9999], [x1 + 0.6, -9999], [x1 + 0.6, 9999], [x0 - 0.6, 9999]]);
    const body = poly([...line.map(([a, b]) => [a, b + 2]), [x1 + 30, floor + 9], [x0 - 30, floor + 9]]);
    P.detail(body, lin(0, 890, 0, floor, [[0, '#f890a4'], [0.22, '#c8608c'], [0.55, '#84407c'], [1, '#48285c']]), { clip: cut });
    // petals, the deepest first, every one lying the way it fell: a narrow root, a broad soft tip with a little nick in
    // it, its near edge curled up to the light
    for (let r = 15; r >= 0; r--) {
      const d = 1 + r * 7 + r * r * 0.42;
      const step = 11 + r * 0.7;
      for (let k = Math.floor((x0 - 60) / step); k * step < x1 + 60; k++) {
        const s = k * 7.13 + r * 131.7;
        const x = k * step + (hash(s) - 0.5) * step;
        const py = y(x) + d + (hash(s + 1) - 0.5) * (r ? 12 : 4);
        if (py > floor + 20) continue;
        const dim = Math.min(0.94, (d / 190) ** 0.8);
        const c = heapColour(s + 2).map((v) => mixHex(v, r > 8 ? '#48285c' : '#a0447c', dim));
        // (the sun lies along the top of the drift)
        if (r < 2) for (let i = 0; i < 4; i++) c[i] = mixHex(c[i], '#fff6e0', 0.26 - r * 0.12);
        const left = hash(s + 5) > 0.5 ? -1 : 1;
        const a = (hash(s + 3) - 0.42) * (r ? 1.1 : 0.42) + Math.atan((y(x + 8) - y(x - 8)) / 16) * left;
        const l = (r ? 23 : 19) * (0.7 + 0.75 * hash(s + 4));
        const [ca, sa] = [Math.cos(a), Math.sin(a)];
        const q = (u, v) => [x + (u * ca - v * sa) * l * left, py + (u * sa + v * ca) * l];
        const p = poly(cr([q(-0.56, 0.02), q(-0.28, -0.11), q(0.08, -0.25), q(0.38, -0.24), q(0.54, -0.09), q(0.47, 0.01), q(0.55, 0.12), q(0.36, 0.25), q(0.04, 0.23), q(-0.3, 0.12)], true, 4));
        P.detail(p, lin(...q(-0.5, 0), ...q(0.55, 0), [[0, mixHex(c[2], c[3], 0.5)], [0.4, c[2]], [0.75, c[1]], [1, c[0]]]), { clip: cut, stroke: rgba(c[4], 0.42), slw: 0.8 });
        if (r < 8) {
          for (const v of [-0.1, 0.03, 0.14]) P.stroke(cr([q(-0.4, v * 0.2), q(0.05, v), q(0.4, v * 1.2)], false, 3), rgba(c[3], 0.3), 0.7, { clip: cut });
          P.stroke(cr([q(-0.1, -0.17), q(0.16, -0.23), q(0.4, -0.2), q(0.5, -0.09)], false, 3), rgba('#fffaf0', 0.62 * (1 - dim)), 1, { clip: cut });
        }
      }
    }
    // what's under it all: deep, dark and cool, so your eye stays up on the path
    P.detail(body, lin(0, 940, 0, floor, [[0, rgba('#6c3470', 0)], [0.5, rgba('#5c2c68', 0.42)], [1, rgba('#3c2050', 0.8)]]), { clip: cut });
  }, { lw: 0.01 });
  pc.plant = false;
  return pc;
};
// a little heap that settles round a foot: `w` wide, the petals piled a few px up
export const heap = (w, n) => {
  const pc = piece(`pm:heap:${w}:${n}`, [-w / 2 - 14, -22, w / 2 + 14, 18], (P) => {
    const m = Math.round(w / 6);
    for (let r = 0; r < 2; r++) for (let k = 0; k < m; k++) {
      const u = (k + 0.5) / m;
      const h = Math.sin(Math.PI * u) * (9 - r * 7);
      const a = (hash(n + k + r * 9) - 0.5) * 1.1;
      petal(P, (u - 0.5) * w - Math.cos(a) * 8, 5 - h - Math.sin(a) * 8, a, 16, 9, heapColour(n * 17 + k * 3.3 + r * 40), { veins: 1, lw: 1.1 });
    }
  }, { out: INK, lw: 1.1, fade: [6, 13, 1] }); // (its underside melts into the petals it lies on)
  pc.plant = false;
  return pc;
};
// a tuft of grass poking up out of the petals
export const tuft = (n) => {
  const pc = piece(`pm:tuft:${n}`, [-28, -36, 28, 10], (P) => {
    for (let k = 0; k < 6; k++) blade(P, (k - 2.5) * 3.2, -2, 11 + 17 * hash(n * 5 + k), (k - 2.5) * 3.4 + (hash(n + k * 3) - 0.5) * 7, 3.6);
    // the petals it has pushed up through
    for (let k = 0; k < 5; k++) petal(P, (k - 2) * 6 - 7, 4 - Math.sin(Math.PI * (k + 0.5) / 5) * 3, (hash(n * 3 + k) - 0.5) * 0.8, 14, 8, heapColour(n * 31 + k * 7), { veins: 1, lw: 1 });
  }, { out: INK, lw: 1, fade: [5, 11, 1] });
  pc.plant = false;
  return pc;
};
// one loose petal, for the ones that fall and the ones your feet kick up
export const loose = (c) => piece(`pm:loose:${c}`, [-9, -7, 9, 7], (P) => petal(P, -6, 0, 0, 12, 8, HEAP[c], { veins: 1, lw: 1 }), { out: INK, lw: 1 });
// a lilypad-small clover leaf for gathering patches
export const sprig = (n) => piece(`pm:sprig:${n}`, [-18, -22, 18, 8], (P) => {
  for (let j = 0; j < 2; j++) {
    const x = (j - 0.5) * 12;
    const y = -8 - 5 * hash(n + j);
    P.stroke([[x * 0.5, -1], [x, y]], INKG, 2.4);
    P.stroke([[x * 0.5, -1], [x, y]], STEM[1], 1.3);
    for (let k = 0; k < 3; k++) petal(P, x, y, (k / 3) * TAU - 1.57, 6.4, 6, LEAF, { veins: 0, lw: 0.9, notch: 0.12 });
  }
  for (let k = 0; k < 3; k++) petal(P, (k - 1) * 8 - 6, 2 - (k === 1 ? 1.5 : 0), (hash(n * 5 + k) - 0.5) * 0.7, 12, 7, heapColour(n * 23 + k * 7), { veins: 1, lw: 0.9 });
}, { out: INKG, lw: 0.9 });
