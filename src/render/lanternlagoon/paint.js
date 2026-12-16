// Lantern Lagoon's own paints: thick white paper over bamboo hoops, dyed while it was wet, scales drawn in melted wax (the
// dye runs off them), big black brush lines, and a light inside that shows every rib; grey sea-washed boards lashed with
// rope; one red lacquered bridge; and water so still it is only ever the colour of something else.
import { TAU, OWN, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, piece } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, stand, glow, cord } from '../harbor/paint.js';
import { nibShapes, nibWide } from '../nibletters.js';

export { hash, rect, soft, smooth, both, at, stand, glow, cord };
export const INK = '#4c3c7c'; // the brush's: names, smiles, gills. Never an outline
export const SOFT = { out: OWN, lw: 1.8 }; // each thing's outline is its own colour, deeper
export const EDGE = '#8c74a8'; // the same, for what's drawn live
// dyes: [lit from inside, body, full strength, deepest, its ink]
export const DYE = {
  indigo: ['#e0f8fc', '#90ccf0', '#5494dc', '#3c68b4', '#345490'],
  teal: ['#ecffec', '#a0ecd8', '#58c8bc', '#38949c', '#2c7084'],
  red: ['#fff4cc', '#ffb88c', '#fc8068', '#cc5064', '#983c5c'],
  gold: ['#fffde4', '#ffe890', '#fcc454', '#dc8c3c', '#a46444'],
  rose: ['#fffaf0', '#ffd6d6', '#fc9eb2', '#cc6c94', '#985884'],
  violet: ['#fdf4ff', '#e2cafa', '#b692ee', '#7e64c4', '#5e4c98'],
  paper: ['#fffef4', '#fff6e0', '#fce0c6', '#dcb2a8', '#a8848c'],
};
export const BAMBOO = ['#fffbdc', '#f6e2a0', '#dcb86c', '#ac8450', '#8c6854'];
export const BOARD = ['#fff2e6', '#f2d6c8', '#d4aca8', '#a07c94', '#74608c'];
export const LACQ = ['#ffdcb4', '#ff9070', '#ec5860', '#b84460', '#943858'];
export const ROCK = ['#fff0f0', '#e2d2ee', '#bcacdc', '#9486c6', '#7468a8'];
export const MOSS = ['#dcf6cc', '#a4e0bc', '#6cc0a8', '#489c9c'];
export const SAND = ['#fffcee', '#fff0d4', '#fadcb4', '#e4b49c', '#bc9098'];
export const SHELL = ['#ffffff', '#fff4e6', '#ffd4bc', '#ec9c98', '#bc7c94'];
export const ROPE = ['#fff8e2', '#f6deb0', '#d4ac7c', '#ac8068', '#8c6868'];
export const WARM = '#ffd078';

// A stroke of a big soft brush, loaded: fat where it lands, thin where it leaves.
export function sumi(P, pts, w, o = {}) {
  P.detail(poly(ribbon(pts, (u) => w * 0.74 * (0.35 + 0.75 * Math.sin(Math.PI * clamp(0.16 + u * 0.8, 0, 1))) * (u > 0.86 ? Math.max(0.12, (1 - u) / 0.14) : 1), { n: 6 })), o.c ?? rgba('#5868ac', 0.62), o);
}
// Paper stretched over hoops and lit from inside. `shape` a Path2D, [x0, y0, x1, y1] its box, `light` [x, y, r] where the
// lamp sits in it.
export function paper(P, shape, C, [x0, y0, x1, y1], { light = null, lw = 2.6, line = true, seed = 1, fibres = 14, clip = null, fade = 0.9 } = {}) {
  const [lx, ly, lr] = light ?? [(x0 + x1) / 2, lerp(y0, y1, 0.55), Math.max(x1 - x0, y1 - y0) * 0.62];
  const cl = clip ? [].concat(clip, shape) : shape;
  P.add(shape, rad(lx, ly, lr, [[0, mixHex(C[0], '#ffffff', 0.35)], [0.38, mixHex(C[0], C[1], 0.45)], [0.74, C[1]], [1, mixHex(C[1], C[2], fade)]]), line, { lw, ...(clip ? { clip } : {}) });
  // the dye pools along the underside
  P.detail(rect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8), lin(0, lerp(y0, y1, 0.5), 0, y1, [[0, rgba(C[2], 0)], [1, rgba(C[3], 0.34)]]), { clip: cl });
  // (sheet laid over sheet, soft at their edges; the odd long fibre)
  for (let k = 0; k < Math.ceil(fibres / 3); k++) {
    const [x, y] = [lerp(x0, x1, hash(seed + k * 1.7)), lerp(y0, y1, hash(seed + k * 2.9))];
    const w = (x1 - x0) * (0.14 + 0.1 * hash(seed + k * 3.7));
    P.detail(ell(x, y, w, w * 0.6, hash(seed + k * 4.3) * 3), rgba(k % 2 ? '#ffffff' : C[1], 0.16), { clip: cl, blur: w * 0.12 });
  }
  // light along its upper shoulder
  P.detail(ell(lerp(x0, x1, 0.3), lerp(y0, y1, 0.16), (x1 - x0) * 0.2, (y1 - y0) * 0.075, -0.2), rgba('#ffffff', 0.6), { clip: cl, blur: Math.min(5, (x1 - x0) * 0.03) });
}
// The hoops, seen through the paper: each a dark line with light standing next to it.
export function hoops(P, clip, lines, C, { a = 0.5, w = 1.5 } = {}) {
  for (const l of lines) {
    const c = cr(l, false, 8);
    P.stroke(c, rgba(C[3], a * 0.16), w * 5, { clip, blur: w });
    P.stroke(c, rgba(mixHex(C[2], C[3], 0.6), a * 0.8), w, { clip });
    P.stroke(c.map(([x, y]) => [x + w * 1.2, y + w * 0.4]), rgba('#ffffff', a * 0.9), w * 1.1, { clip });
  }
}
// Scales in melted wax: rows of soft crescents the dye ran off, fat in the middle, fading out toward the ends of a row.
// `rows` of [x0, x1, y]
export function wax(P, clip, rows, r, { c = '#ffffff', a = 0.8, w = 1.4, bow = null } = {}) {
  rows.forEach(([x0, x1, y], j) => {
    for (let x = x0 + (j % 2 ? r : 0); x < x1; x += r * 2) {
      const u = (x - x0) / (x1 - x0);
      const dy = y + (bow ? bow(x) : 0);
      const at2 = (k, d) => [x - Math.cos(k * Math.PI) * r * 0.94, dy + Math.sin(k * Math.PI) * d - r * 0.16];
      const t = [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1];
      P.detail(poly([...t.map((k) => at2(k, r * 0.78)), ...t.slice().reverse().map((k) => at2(k, r * 0.78 - w * 1.5))]), rgba(c, a * 0.8 * Math.min(1, 0.3 + 3 * Math.min(u, 1 - u))), { clip });
    }
  });
}
// An eye as the float painters do them: one round drop of ink, its colour coming up at the foot of it, two sparks.
export function eye(P, x, y, r, C = DYE.gold, { look = [0, 0] } = {}) {
  P.detail(ell(x, y, r * 1.16, r * 1.16), rgba('#fffdf2', 0.95));
  const s = P.add(ell(x, y, r * 0.94, r), lin(0, y - r, 0, y + r, [[0, '#3c2c64'], [0.55, '#5c4490'], [1, mixHex(C[2], '#5c4490', 0.2)]]), true, { lw: 1.2 });
  P.detail(ell(x, y + r * 0.62, r * 0.6, r * 0.34), rgba(C[1], 0.7), { clip: s, blur: r * 0.12 });
  P.detail(ell(x + look[0] * 0.5 - r * 0.26, y + look[1] * 0.3 - r * 0.36, r * 0.34, r * 0.36), '#ffffff', { clip: s });
  P.detail(ell(x + r * 0.36, y + r * 0.22, r * 0.15, r * 0.15), rgba('#ffffff', 0.9), { clip: s });
  return s;
}
// A name in the lagoon's hand: a big soft brush, loaded with ink, every stroke fat going down and thin going across, done
// in one go; and the painter's seal after it, a small red fish.
const HAND = { thick: 0.27, thin: 0.085, lean: 0.1, serif: 'flare', bounce: 0.06, gap: 0.13, blunt: 0.9 };
export const wordWide = (word, size) => nibWide(word, size, HAND);
export function inkWord(P, word, cx, y, size, { c = INK, seed = 1, clip = null, seal = false } = {}) {
  const o = clip ? { clip } : {};
  const { shapes } = nibShapes(word, cx, y, size, HAND, seed);
  for (const s of shapes) {
    const p = new Path2D();
    for (const pts of s.inner ? [s.pts, s.inner] : [s.pts]) {
      pts.forEach(([x, yy], i) => (i ? p.lineTo(x, yy) : p.moveTo(x, yy)));
      p.closePath();
    }
    P.detail(p, lin(0, y - size, 0, y, [[0, mixHex(c, '#8c7cc8', 0.16)], [0.5, c], [1, c]]), { ...o, rule: s.inner ? 'evenodd' : 'nonzero' });
  }
  if (seal) {
    const x = cx + wordWide(word, size) / 2 + size * 0.5;
    P.detail(soft(x - size * 0.26, y - size * 0.6, size * 0.56, size * 0.56, size * 0.12), '#f0605c', o);
    P.detail(poly(cr([[x - size * 0.16, y - size * 0.32], [x, y - size * 0.45], [x + size * 0.1, y - size * 0.34], [x + size * 0.2, y - size * 0.44], [x + size * 0.2, y - size * 0.2], [x + size * 0.1, y - size * 0.3], [x, y - size * 0.18]], true, 4)), '#fff6e8', o);
  }
}
// a bamboo cane along points, its joints showing
export function cane(P, pts, w = 4, C = BAMBOO, { joint = 17, lw = 1.5 } = {}) {
  const l = cr(pts, false, 10);
  const b = poly(ribbon(l, () => w, { n: 1 }));
  P.add(b, C[1], true, { lw: Math.min(lw, 1.5) });
  P.stroke(l.map(([x, y]) => [x + w * 0.22, y + w * 0.22]), rgba(C[2], 0.85), w * 0.4, { clip: b });
  P.stroke(l.map(([x, y]) => [x - w * 0.2, y - w * 0.2]), rgba(C[0], 0.9), w * 0.2, { clip: b });
  let d = joint * 0.5;
  for (let i = 1; i < l.length; i++) {
    d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    if (d < joint) continue;
    d = 0;
    const a = Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]) + Math.PI / 2;
    P.stroke([[l[i][0] - Math.cos(a) * w, l[i][1] - Math.sin(a) * w], [l[i][0] + Math.cos(a) * w, l[i][1] + Math.sin(a) * w]], C[3], 1.2, { clip: b });
  }
  return b;
}
// a few turns of rope round something at (x, y), `w` across
export function lash(P, x, y, w, n = 3, a = 0, C = ROPE) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  for (let k = 0; k < n; k++) {
    const o = (k - (n - 1) / 2) * 2.2;
    const q = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    P.stroke([q(-w / 2, o + 0.5), q(w / 2, o - 0.5)], C[3], 2.9);
    P.stroke([q(-w / 2 + 0.4, o + 0.5), q(w / 2 - 0.4, o - 0.5)], C[1], 1.7);
  }
}
// A floor of split bamboo lashed over something: `w` long, its top at 0, both ends plain to see. `cloth` hangs under its edge.
export const slats = (w, dye = 'red', seed = 1) => piece(`ll:slats:${w}:${dye}:${seed}`, [-8, -5, w + 8, 17], (P) => {
  const C = DYE[dye];
  // a short hem of dyed cloth, scalloped
  const n = Math.max(2, Math.round(w / 13));
  const hem = [[1, 4]];
  for (let k = 0; k < n; k++) for (let j = 0; j <= 10; j++) hem.push([1 + ((w - 2) * (k + 0.5 - 0.5 * Math.cos((j / 10) * Math.PI))) / n, 7.6 + 5.4 * Math.sin((j / 10) * Math.PI)]);
  hem.push([w - 1, 4]);
  const h = P.add(poly(hem), lin(0, 4, 0, 13, [[0, C[2]], [1, C[1]]]), true, { lw: 1.7 });
  for (let k = 0; k < n; k++) P.detail(ell(1 + ((w - 2) * (k + 0.5)) / n, 9, 1.5, 1.5), '#fffdf0', { clip: h });
  // the canes run along, the ends of the cross-pieces poke out underneath
  for (let k = 0; k < Math.round(w / 22) + 1; k++) P.add(ell(6 + ((w - 12) * k) / Math.round(w / 22), 5.2, 2.6, 2.6), BAMBOO[2], true, { lw: 1.4 });
  const top = P.add(soft(-5, -1, w + 10, 5.6, 2.6), lin(0, -1, 0, 4.6, [[0, BAMBOO[0]], [0.45, BAMBOO[1]], [1, BAMBOO[2]]]), true, { lw: 1.8 });
  P.stroke([[-5, 1.9], [w + 5, 1.9]], rgba(BAMBOO[3], 0.7), 1, { clip: top });
  for (let x = 9 + 7 * hash(seed); x < w; x += 19) P.stroke([[x, -1], [x, 5]], BAMBOO[3], 1.1, { clip: top });
  for (const x of [1.5, w - 1.5]) lash(P, x, 1.8, 8, 2, Math.PI / 2);
}, SOFT);
// A bamboo ladder `h` high, its top at 0; its canes lean a little and every rung is tied on.
export const ladder = (h, seed = 1) => piece(`ll:ladder:${h}:${seed}`, [-14, -16, 14, h + 4], (P) => {
  for (const s of [-1, 1]) cane(P, [[s * 7.4, -12], [s * 8 + 0.7 * hash(seed + s), h * 0.5], [s * 8.4, h - 1]], 3.6, BAMBOO, { joint: 24 });
  for (let y = 7, k = 0; y < h - 3; y += 11.5, k++) {
    P.stroke([[-10.4, y + 0.9 * (hash(seed + k) - 0.5)], [10.4, y - 0.9 * (hash(seed + k * 2) - 0.5)]], BAMBOO[3], 4.4);
    P.stroke([[-10, y], [10, y]], k % 4 === 1 ? DYE.red[1] : BAMBOO[0], 2.5);
    for (const s of [-1, 1]) lash(P, s * 8, y, 5.4, 1);
  }
}, SOFT);
export { TAU };
