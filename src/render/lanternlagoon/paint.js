// Lantern Lagoon's own paints: thick white paper over bamboo hoops, dyed while it was wet, scales drawn in melted wax (the
// dye runs off them), big black brush lines, and a light inside that shows every rib; grey sea-washed boards lashed with
// rope; one red lacquered bridge; and water so still it is only ever the colour of something else.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, piece } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, stand, glow, cord, brushWord, wordWide } from '../harbor/paint.js';

export { hash, rect, soft, smooth, both, at, stand, glow, cord, brushWord, wordWide };
export const INK = '#231a44';
// dyes: [lit from inside, body, full strength, deepest, its ink]
export const DYE = {
  indigo: ['#d8f0f4', '#7cb4d8', '#3c6cb0', '#283c80', '#1c1c4c'],
  teal: ['#e4fbe8', '#8cdccc', '#3ca8a8', '#23707c', '#173c54'],
  red: ['#fff0c8', '#ffa878', '#ec5c4c', '#ac2e4c', '#551a40'],
  gold: ['#fffce0', '#ffe07c', '#f4ac3c', '#c06c2c', '#5e3034'],
  rose: ['#fff6ec', '#ffc8cc', '#f08ca4', '#b0507c', '#54285a'],
  violet: ['#fbf0ff', '#d8bcf4', '#a07cdc', '#6448a4', '#33235c'],
  paper: ['#fffdf0', '#fff2d8', '#f4d8bc', '#c8a098', '#5c4460'],
};
export const BAMBOO = ['#fff4c8', '#ecd48c', '#c8a058', '#8a6440', '#402a40'];
export const BOARD = ['#f8ecec', '#d4c0c8', '#a890a4', '#70607e', '#352a4e'];
export const LACQ = ['#ffd0a8', '#f87c5c', '#d83c40', '#8c2444', '#43163a'];
export const ROCK = ['#dcd4ec', '#a8a0cc', '#7c74ac', '#504a84', '#2a2454'];
export const SAND = ['#fffaea', '#ffeccc', '#f4d0a8', '#d09c8c', '#6c4860'];
export const SHELL = ['#ffffff', '#fff0e0', '#ffcab0', '#e0908c', '#6a3c5c'];
export const ROPE = ['#fff6dc', '#ecd4a4', '#bc9468', '#785450', '#3c2842'];
export const WARM = '#ffd078';

// A stroke of a big soft brush, loaded: fat where it lands, thin where it leaves.
export function sumi(P, pts, w, o = {}) {
  P.detail(poly(ribbon(pts, (u) => w * (0.35 + 0.75 * Math.sin(Math.PI * clamp(0.16 + u * 0.8, 0, 1))) * (u > 0.86 ? Math.max(0.12, (1 - u) / 0.14) : 1), { n: 6 })), o.c ?? INK, o);
}
// Paper stretched over hoops and lit from inside. `shape` a Path2D, [x0, y0, x1, y1] its box, `light` [x, y, r] where the
// lamp sits in it.
export function paper(P, shape, C, [x0, y0, x1, y1], { light = null, lw = 2.6, line = true, seed = 1, fibres = 14, clip = null, fade = 0.9 } = {}) {
  const [lx, ly, lr] = light ?? [(x0 + x1) / 2, lerp(y0, y1, 0.55), Math.max(x1 - x0, y1 - y0) * 0.62];
  const cl = clip ? [].concat(clip, shape) : shape;
  P.add(shape, rad(lx, ly, lr, [[0, mixHex(C[0], '#ffffff', 0.35)], [0.38, mixHex(C[0], C[1], 0.45)], [0.74, C[1]], [1, mixHex(C[1], C[2], fade)]]), line, { lw, lc: C[4], ...(clip ? { clip } : {}) });
  // the dye pools along the underside
  P.detail(rect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8), lin(0, lerp(y0, y1, 0.5), 0, y1, [[0, rgba(C[2], 0)], [1, rgba(C[3], 0.34)]]), { clip: cl });
  for (let k = 0; k < fibres; k++) {
    const x = lerp(x0, x1, hash(seed + k * 1.7));
    const y = lerp(y0, y1, hash(seed + k * 2.9));
    const a = hash(seed + k * 4.3) * Math.PI;
    const l = 5 + 9 * hash(seed + k * 5.1);
    P.stroke(cr([[x, y], [x + Math.cos(a) * l * 0.5 + 1.5, y + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], false, 3), rgba(k % 3 ? '#ffffff' : C[3], k % 3 ? 0.42 : 0.2), 0.8, { clip: cl });
  }
}
// The hoops, seen through the paper: each a dark line with light standing next to it.
export function hoops(P, clip, lines, C, { a = 0.5, w = 1.5 } = {}) {
  for (const l of lines) {
    const c = cr(l, false, 8);
    P.stroke(c, rgba(C[3], a), w, { clip });
    P.stroke(c.map(([x, y]) => [x + w * 0.9, y + w * 0.5]), rgba(C[0], a * 0.9), w * 0.8, { clip });
  }
}
// Wax scales: rows of little white arcs the dye ran off. `rows` of [x0, x1, y]
export function wax(P, clip, rows, r, { c = '#ffffff', a = 0.8, w = 1.4, bow = null } = {}) {
  rows.forEach(([x0, x1, y], j) => {
    for (let x = x0 + (j % 2 ? r : 0); x < x1; x += r * 2) {
      const dy = bow ? bow(x) : 0;
      P.stroke(cr([[x - r * 0.86, y + dy - r * 0.2], [x, y + dy + r * 0.62], [x + r * 0.86, y + dy - r * 0.2]], false, 5), rgba(c, a), w, { clip });
    }
  });
}
// An eye as the float painters do them: a white disc, a ring of dye, a fat black middle, one spark.
export function eye(P, x, y, r, C = DYE.gold, { look = [0, 0], lw = 2 } = {}) {
  const s = P.add(ell(x, y, r, r), '#fffdf2', true, { lw, lc: INK });
  P.detail(ell(x + look[0] * 0.6, y + look[1] * 0.6, r * 0.74, r * 0.74), rad(x, y, r, [[0, C[1]], [1, C[2]]]), { clip: s });
  P.detail(ell(x + look[0], y + look[1], r * 0.46, r * 0.5), INK, { clip: s });
  P.detail(ell(x + look[0] - r * 0.2, y + look[1] - r * 0.24, r * 0.17, r * 0.2), '#ffffff', { clip: s });
  return s;
}
// a bamboo cane along points, its joints showing
export function cane(P, pts, w = 4, C = BAMBOO, { joint = 17, lw = 1.5 } = {}) {
  const l = cr(pts, false, 10);
  const b = poly(ribbon(l, () => w, { n: 1 }));
  P.add(b, C[1], true, { lw, lc: C[4] });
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
    P.stroke([q(-w / 2, o + 0.5), q(w / 2, o - 0.5)], C[4], 2.9);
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
  const h = P.add(poly(hem), lin(0, 4, 0, 13, [[0, C[2]], [1, C[1]]]), true, { lw: 1.7, lc: C[4] });
  for (let k = 0; k < n; k++) P.detail(ell(1 + ((w - 2) * (k + 0.5)) / n, 9, 1.5, 1.5), '#fffdf0', { clip: h });
  // the canes run along, the ends of the cross-pieces poke out underneath
  for (let k = 0; k < Math.round(w / 22) + 1; k++) P.add(ell(6 + ((w - 12) * k) / Math.round(w / 22), 5.2, 2.6, 2.6), BAMBOO[2], true, { lw: 1.4, lc: BAMBOO[4] });
  const top = P.add(soft(-5, -1, w + 10, 5.6, 2.6), lin(0, -1, 0, 4.6, [[0, BAMBOO[0]], [0.45, BAMBOO[1]], [1, BAMBOO[2]]]), true, { lw: 1.9, lc: BAMBOO[4] });
  P.stroke([[-5, 1.9], [w + 5, 1.9]], rgba(BAMBOO[3], 0.7), 1, { clip: top });
  for (let x = 9 + 7 * hash(seed); x < w; x += 19) P.stroke([[x, -1], [x, 5]], BAMBOO[3], 1.1, { clip: top });
  for (const x of [1.5, w - 1.5]) lash(P, x, 1.8, 8, 2, Math.PI / 2);
}, { out: INK });
// A bamboo ladder `h` high, its top at 0; its canes lean a little and every rung is tied on.
export const ladder = (h, seed = 1) => piece(`ll:ladder:${h}:${seed}`, [-14, -16, 14, h + 4], (P) => {
  for (const s of [-1, 1]) cane(P, [[s * 7.4, -12], [s * 8 + 0.7 * hash(seed + s), h * 0.5], [s * 8.4, h - 1]], 3.6, BAMBOO, { joint: 24 });
  for (let y = 7, k = 0; y < h - 3; y += 11.5, k++) {
    P.stroke([[-10.4, y + 0.9 * (hash(seed + k) - 0.5)], [10.4, y - 0.9 * (hash(seed + k * 2) - 0.5)]], BAMBOO[4], 4.6);
    P.stroke([[-10, y], [10, y]], k % 4 === 1 ? DYE.red[1] : BAMBOO[0], 2.5);
    for (const s of [-1, 1]) lash(P, s * 8, y, 5.4, 1);
  }
}, { out: INK });
export { TAU };
