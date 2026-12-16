// Petal Meadow's floor and its three ways out: the deep drifts of fallen petals, the grass that pokes up through them,
// the bowing snowdrops, the leaning clovers, the twig gate with its chimes, and the words laid in petals on a leaf.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon } from '../bossart/kit.js';
import { hash, petal, stalk, blade, petalWord, wordWide, SOFT, STEM, LEAF, ROSE, CREAM, HONEY, TWIG, DRIFT } from './paint.js';


// West: two giant snowdrops bowing to each other over the path; one stem each, the bells hang and swing.
export const bow = (h, s) => piece(`pm:bow:${h}:${s}`, [-76, -h - 14, 76, 12], (P) => {
  for (const [a, l, w] of [[-1.2, 92, 17], [-1.95, 104, 18], [-0.86, 58, 13]]) petal(P, 0, 4, a, l, w, LEAF, { veins: 1, curl: a > -1.57 ? 0.2 : -0.2 });
  stalk(P, [[0, 6], [-s * 10, -h * 0.4], [-s * 8, -h * 0.76], [s * 8, -h], [s * 26, -h * 0.94], [s * 30, -h * 0.82]], 12, 6);
}, SOFT);
export const bigBell = () => piece('pm:bigbell', [-34, -8, 34, 58], (P) => {
  P.add(ell(0, 3, 8, 7), lin(-8, 0, 8, 0, [[0, STEM[0]], [1, STEM[3]]]), true, { lw: 1.5 });
  petal(P, 0, 12, Math.PI / 2, 30, 24, [CREAM[0], '#e8f8c8', '#c0e4a4', '#94c494', CREAM[4]], { veins: 1 });
  for (const s of [-1, 1]) petal(P, s * 3, 7, Math.PI / 2 - s * 0.42, 45, 25, CREAM, { veins: 3 });
  petal(P, 0, 7, Math.PI / 2, 47, 25, CREAM, { veins: 3 });
}, SOFT);
// East: two clovers leaning together, one great three-part leaf each, its pale ring across it.
export const cloverStem = (h, s) => piece(`pm:cloverstem:${h}:${s}`, [-34, -h - 8, 34, 12], (P) => {
  stalk(P, [[0, 6], [-s * 8, -h * 0.4], [0, -h * 0.8], [s * 16, -h]], 11, 7);
}, SOFT);
export const cloverLeaf = (r) => piece(`pm:cloverleaf:${r}`, [-r * 1.25, -r * 1.25, r * 1.25, r * 1.1], (P) => {
  for (const a of [Math.PI * 0.86, Math.PI * 0.14, -Math.PI / 2]) {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const q = (u, v) => [c * u * r - s * v * r, s * u * r + c * v * r];
    const p = poly(cr([q(0.02, -0.05), q(0.4, -0.42), q(0.86, -0.5), q(1.08, -0.26), q(0.98, 0), q(1.08, 0.26), q(0.86, 0.5), q(0.4, 0.42), q(0.02, 0.05)], true, 7));
    P.add(p, rad(0, 0, r * 1.1, [[0, LEAF[3]], [0.5, LEAF[2]], [1, LEAF[1]]]), true);
    P.stroke(cr([q(0.5, -0.42), q(0.74, -0.14), q(0.74, 0.14), q(0.5, 0.42)], false, 7), rgba('#f4ffd0', 0.75), r * 0.12, { clip: p });
    P.stroke([q(0.05, 0), q(0.96, 0)], rgba(LEAF[0], 0.7), 1.4, { clip: p });
    for (const v of [-0.3, 0.3]) P.stroke([q(0.2, v * 0.3), q(0.92, v)], rgba(LEAF[3], 0.4), 1, { clip: p });
  }
}, SOFT);
// North, up on the deck: two twig posts and a bar, hazel cups and reeds hung from it to chime
export const gate = () => piece('pm:gate', [-50, -96, 50, 10], (P) => {
  const bark = lin(0, -90, 0, 6, [[0, TWIG[0]], [0.5, TWIG[1]], [1, TWIG[2]]]);
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * 34, 5], [s * 35, -40], [s * 32, -84]], (u) => 8 - u * 1.4, { n: 8 })), bark, true);
    for (let k = 0; k < 5; k++) P.stroke([[s * 34 - 1, -8 - k * 15], [s * 34, -15 - k * 15]], rgba(TWIG[3], 0.5), 1);
  }
  P.add(poly(ribbon([[-42, -76], [0, -84], [42, -76]], () => 7.4, { n: 8 })), bark, true);
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * 33 - 6, -82], [s * 33, -78], [s * 33 + 6, -74]], () => 7.6, { n: 4 })), lin(s * 33 - 6, -84, s * 33 + 6, -72, [[0, LEAF[0]], [1, LEAF[2]]]), true, { lw: 1.3 });
    for (let k = 0; k < 3; k++) P.stroke([[s * 33 - 4 + k * 4, -84 + k * 2.4], [s * 33 - 5 + k * 4, -77 + k * 2.4]], rgba(LEAF[3], 0.55), 1);
  }
}, SOFT);
export const chime = (k) => piece(`pm:chime:${k}`, [-9, -3, 9, 44], (P) => {
  const l = [24, 30, 20, 27][k % 4];
  P.stroke([[0, 0], [0, 10]], '#f8ecc8', 1.2);
  if (k % 2) P.add(poly(ribbon([[0, 9], [0, 9 + l]], () => 6, { n: 2 })), lin(-3, 0, 3, 0, [[0, '#f0f4b0'], [1, '#88b860']]), true, { lw: 1.3 });
  else {
    P.add(poly(cr([[-5.6, 18], [-4, 10], [4, 10], [5.6, 18], [0, 19.6]], true, 5)), lin(-5, 0, 5, 0, [[0, TWIG[0]], [1, TWIG[2]]]), true, { lw: 1.3 });
    P.stroke([[0, 19], [0, l]], '#f8ecc8', 1);
    P.detail(ell(0, l + 1, 2.4, 2.6), HONEY[2]);
  }
}, { ...SOFT, lw: 1.5 });
export const signHalf = (word, size) => wordWide(word, size) / 2 + size * 1.1;
export const sign = (word, size) => piece(`pm:sign:${word}:${size}`, [-signHalf(word, size) * 1.3 - 4, -size * 1.9, signHalf(word, size) * 1.3 + 4, size * 1.1], (P) => {
  petalWord(P, word, 0, 0, size, { C: ROSE });
}, SOFT);

// ---------- the petals on the ground ----------
const HEAP = [DRIFT, ROSE, ['#fff6e0', '#ffe4bc', '#fdc8a0', '#f09c94', '#c87890'], ['#fffaf4', '#ffeee8', '#fbd4d4', '#e8acc0', '#c084a4'], ['#fcf0ff', '#ecd8f6', '#d4b8e8', '#b494d0', '#8c74b4']];
const heapColour = (n) => HEAP[[0, 0, 1, 0, 3, 2, 0, 3, 4, 1][Math.floor(hash(n) * 10)]];
// (the bank's colours come in broad patches, wherever a kind of flower stood over it, never petal by petal)
const patch = (x, s) => HEAP[Math.sin(x * 0.0071 + 1) + 0.35 * hash(s) > 0.78 ? 2 : Math.sin(x * 0.0113 + 4) + 0.4 * hash(s + 1) > 0.94 ? 4 : hash(s + 2) > 0.72 ? 3 : hash(s + 2) > 0.36 ? 0 : 1];
const DEEP = ['#f69cb0', '#e088ae', '#c07cb4', '#a070b0'];
// one chunk of the bank of fallen petals, x0..x1, `y` the ground's line, down to `floor`
export const drift = (n, x0, x1, y, floor, key) => {
  let top = 9999;
  for (let x = x0; x <= x1; x += 10) top = Math.min(top, y(x));
  const pc = piece(`pm:drift:${key}:${n}`, [x0 - 1, top - 14, x1 + 1, floor], (P) => {
    const line = [];
    for (let x = x0 - 30; x <= x1 + 30; x += 10) line.push([x, y(x)]);
    const cut = poly([[x0 - 0.6, -9999], [x1 + 0.6, -9999], [x1 + 0.6, 9999], [x0 - 0.6, 9999]]);
    const body = poly([...line.map(([a, b]) => [a, b + 3]), [x1 + 30, floor + 9], [x0 - 30, floor + 9]]);
    P.detail(body, lin(0, 896, 0, floor, DEEP.map((c, i) => [i / 3, c])), { clip: cut });
    // far down, only the shapes of petals long buried, soft and few
    for (let k = Math.floor((x0 - 90) / 62); k * 62 < x1 + 90; k++) for (const r of [0, 1]) {
      const s = k * 3.3 + r * 41;
      const [x, py] = [k * 62 + 40 * hash(s), y(k * 62) + 62 + r * 44 + 26 * hash(s + 1)];
      P.detail(ell(x, py, 26 + 12 * hash(s + 2), 11 + 5 * hash(s + 3), (hash(s + 4) - 0.5) * 0.9), rgba(r ? '#dcb4d4' : '#f8c4d0', 0.36), { clip: cut, blur: 5 });
    }
    // the bank itself: big petals lying over each other like tiles, each with the shade of the one above on it, less and
    // less to see the deeper they lie
    for (let r = 7; r >= 0; r--) {
      const d = 2 + r * 9 + r * r * 1.1;
      const step = 21;
      const dim = Math.min(1, (r / 7.2) ** 0.85);
      for (let k = Math.floor((x0 - 70) / step); k * step < x1 + 70; k++) {
        const s = k * 7.13 + r * 131.7;
        const x = k * step + (hash(s) - 0.5) * step * 0.7 + (r % 2) * step * 0.5;
        const py = y(x) + d + (hash(s + 1) - 0.5) * (r ? 6 : 2);
        const under = d < 45 ? mixHex(DEEP[0], DEEP[1], d / 45) : mixHex(DEEP[1], DEEP[2], Math.min(1, (d - 45) / 45));
        const c = patch(x, s + 2).map((v) => mixHex(v, under, dim));
        const left = hash(s + 5) > 0.5 ? -1 : 1;
        const a = (hash(s + 3) - 0.45) * (r ? 1.05 : 0.34) + Math.atan((y(x + 8) - y(x - 8)) / 16) * left;
        const l = (r ? 37 : 31) * (0.8 + 0.4 * hash(s + 4));
        const [ca, sa] = [Math.cos(a), Math.sin(a)];
        const at = (ox, oy) => (u, v) => [x + ox + (u * ca - v * sa) * l * left, py + oy + (u * sa + v * ca) * l];
        const leafOf = (q) => poly(cr([q(-0.56, 0.02), q(-0.28, -0.13), q(0.08, -0.25), q(0.38, -0.24), q(0.53, -0.1), q(0.5, 0.01), q(0.54, 0.12), q(0.36, 0.26), q(0.04, 0.25), q(-0.3, 0.14)], true, 5));
        const q = at(0, 0);
        const p = leafOf(q);
        P.detail(leafOf(at(0.6, 2)), rgba(mixHex(DEEP[1], DEEP[2], Math.min(1, r / 5)), 0.36 * (1 - dim)), { clip: cut });
        P.detail(p, lin(...q(-0.5, 0.1), ...q(0.5, -0.12), [[0, mixHex(c[2], c[3], 0.35)], [0.42, mixHex(c[1], c[2], 0.65)], [0.78, c[1]], [1, c[0]]]), { clip: cut, alpha: r > 3 ? (8 - r) / 5 : 1 });
        // (its near edge turned up to the light)
        if (r < 4) P.detail(poly(ribbon(cr([q(-0.06, -0.17), q(0.2, -0.215), q(0.42, -0.17), q(0.49, -0.07)], false, 4), (u) => (1.9 - r * 0.3) * Math.sin(Math.PI * u) + 0.1, { n: 1 })), rgba('#ffffff', 0.66 - r * 0.15), { clip: cut });
      }
    }
    // the light lying along the top of it, and the cool far down
    P.stroke(line.map(([a, b]) => [a, b + 3]), rgba('#fff8ec', 0.4), 7, { clip: cut, blur: 3 });
    P.detail(body, lin(0, 950, 0, floor, [[0, rgba('#b488bc', 0)], [1, rgba('#a078b0', 0.5)]]), { clip: cut });
  }, { lw: 0.01 });
  pc.plant = false;
  return pc;
};
// a little heap that settles round a foot: `w` wide, the petals piled a few px up
export const heap = (w, n) => {
  const pc = piece(`pm:heap:${w}:${n}`, [-w / 2 - 14, -22, w / 2 + 14, 18], (P) => {
    const m = Math.round(w / 9);
    for (let r = 0; r < 2; r++) for (let k = 0; k < m; k++) {
      const u = (k + 0.5) / m;
      const h = Math.sin(Math.PI * u) * (9 - r * 7);
      const a = (hash(n + k + r * 9) - 0.5) * 1.1;
      petal(P, (u - 0.5) * w - Math.cos(a) * 11, 5 - h - Math.sin(a) * 11, a, 22, 12, heapColour(n * 17 + k * 3.3 + r * 40), { veins: 0, lw: 1.3 });
    }
  }, { out: SOFT.out, lw: 1.4, fade: [6, 13, 1] }); // (its underside melts into the petals it lies on)
  pc.plant = false;
  return pc;
};
// a tuft of grass poking up out of the petals
export const tuft = (n) => {
  const pc = piece(`pm:tuft:${n}`, [-28, -36, 28, 10], (P) => {
    for (let k = 0; k < 6; k++) blade(P, (k - 2.5) * 3.2, -2, 11 + 17 * hash(n * 5 + k), (k - 2.5) * 3.4 + (hash(n + k * 3) - 0.5) * 7, 3.6);
    // the petals it has pushed up through
    for (let k = 0; k < 5; k++) petal(P, (k - 2) * 6 - 7, 4 - Math.sin(Math.PI * (k + 0.5) / 5) * 3, (hash(n * 3 + k) - 0.5) * 0.8, 14, 8, heapColour(n * 31 + k * 7), { veins: 1, lw: 1 });
  }, { out: SOFT.out, lw: 1.3, fade: [5, 11, 1] });
  pc.plant = false;
  return pc;
};
// one loose petal, for the ones that fall and the ones your feet kick up
export const loose = (c) => piece(`pm:loose:${c}`, [-9, -7, 9, 7], (P) => petal(P, -6, 0, 0, 12, 8, HEAP[c], { veins: 1, lw: 1 }), { ...SOFT, lw: 1.3 });
// a lilypad-small clover leaf for gathering patches
export const sprig = (n) => piece(`pm:sprig:${n}`, [-18, -22, 18, 8], (P) => {
  for (let j = 0; j < 2; j++) {
    const x = (j - 0.5) * 12;
    const y = -8 - 5 * hash(n + j);
    P.stroke([[x * 0.5, -1], [x, y]], STEM[3], 1.9);
    for (let k = 0; k < 3; k++) petal(P, x, y, (k / 3) * TAU - 1.57, 6.4, 6, LEAF, { veins: 0, lw: 0.9, notch: 0.12 });
  }
  for (let k = 0; k < 3; k++) petal(P, (k - 1) * 8 - 6, 2 - (k === 1 ? 1.5 : 0), (hash(n * 5 + k) - 0.5) * 0.7, 12, 7, heapColour(n * 23 + k * 7), { veins: 1, lw: 0.9 });
}, { ...SOFT, lw: 1.2 });
