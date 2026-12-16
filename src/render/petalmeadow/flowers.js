// The giant flowers of Petal Meadow, each piece painted about its own foot or its own standing line (y 0 = where you
// stand or where it grows out of the petals). Nothing here knows where it stands: index.js places them all.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp, ribbon } from '../bossart/kit.js';
import { crown } from '../farkit.js';
import { hash, petal, stalk, SOFT, STEM, LEAF, POPPY, ROSE, BUTTER, CREAM, HONEY, TWIG } from './paint.js';

const CUPS = [POPPY, ROSE, BUTTER];

// ---------- the poppies: a cup of petals you stand in ----------
const frill = (pts, n = 7) => poly(cr(pts, true, n));
// a crinkled petal's soft pleats: broad, fanning out from its foot, light and shade melting into each other
const pleats = (P, p, from, to, n, light, shade, w) => {
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const end = [lerp(to[0][0], to[1][0], u), lerp(to[0][1], to[1][1], u)];
    const mid = [lerp(from[0], end[0], 0.6), lerp(from[1], end[1], 0.5)];
    P.detail(poly(ribbon(cr([from, mid, end], false, 5), (v) => w * (0.2 + 0.8 * v), { n: 1 })), k % 2 ? light : shade, { clip: p, blur: w * 0.22 });
  }
};
export const poppyBack = (w, c) => piece(`pm:poppyback:${w}:${c}`, [-w / 2 - 22, -58, w / 2 + 22, 66], (P) => {
  const C = CUPS[c];
  const h = w / 2;
  const one = (pts, tone, x) => {
    const p = frill(pts);
    P.add(p, lin(0, -50, 0, 44, [[0, mixHex(C[0], C[1], 0.25 + tone)], [0.45, mixHex(C[1], C[2], 0.2 + tone)], [1, mixHex(C[2], C[3], 0.7)]]), true);
    pleats(P, p, [x * 0.3, 50], [[x - h * 0.42, -44], [x + h * 0.42, -44]], 6, rgba(C[0], 0.5), rgba(C[3], 0.22), h * 0.17);
    P.detail(ell(x, -34, h * 0.36, 9), rgba('#ffffff', 0.4), { clip: p, blur: 4 });
  };
  one([[-8, 56], [-h * 0.62, 34], [-h - 10, -4], [-h - 9, -24], [-h * 0.84, -34], [-h * 0.66, -33], [-h * 0.46, -41], [-h * 0.22, -30], [-h * 0.06, 0]], 0.2, -h * 0.62);
  one([[8, 56], [h * 0.62, 34], [h + 10, -4], [h + 10, -21], [h * 0.86, -32], [h * 0.7, -32], [h * 0.48, -39], [h * 0.24, -30], [h * 0.06, 0]], 0.28, h * 0.62);
  one([[0, 50], [-h * 0.44, 18], [-h * 0.54, -22], [-h * 0.38, -45], [-h * 0.2, -43], [-h * 0.04, -52], [h * 0.16, -45], [h * 0.36, -47], [h * 0.54, -20], [h * 0.42, 18]], 0, 0);
  // the glow at its heart, and the stamens standing round the seed head, dusty with pollen
  P.detail(ell(0, 8, h * 0.6, 17), rgba(C[4], 0.4), { blur: 5 });
  P.detail(ell(0, 6, h * 0.36, 11), rgba('#fff0b0', 0.55), { blur: 5 });
  for (const r of [1, 0]) for (let k = 0; k < 17; k++) {
    const a = Math.PI * (1.04 + (0.92 * (k + 0.5 * r)) / 17);
    const l = (r ? 1 : 0.7) * (0.9 + 0.2 * hash(k + r * 30));
    const [x, y] = [Math.cos(a) * h * 0.5 * l, 3 + Math.sin(a) * 19 * l];
    P.stroke(cr([[x * 0.3, 14], [x * 0.75, y + 5], [x, y]], false, 4), rgba(mixHex(C[4], '#ffe0c0', 0.3), 0.75), 1.1);
    P.detail(ell(x, y, 2.9, 2.1, a + 1.57), r ? HONEY[2] : HONEY[1]);
    P.detail(ell(x - 0.7, y - 0.7, 1.2, 0.8, a + 1.57), HONEY[0]);
  }
  P.add(ell(0, 6, 9, 8), rad(-3, 1, 12, [[0, LEAF[0]], [0.6, LEAF[1]], [1, LEAF[2]]]), true, { lw: 1.4 });
}, SOFT);
export const poppyFront = (w, c) => piece(`pm:poppyfront:${w}:${c}`, [-w / 2 - 22, -10, w / 2 + 22, 80], (P) => {
  const C = CUPS[c];
  const h = w / 2;
  const Le = [[-h - 11, 0], [-h * 0.98, -3], [-h * 0.8, 1], [-h * 0.6, -1], [-h * 0.36, 2], [-h * 0.1, 0], [h * 0.14, 5]];
  const Re = [[h + 11, 0], [h * 0.98, -3], [h * 0.8, 0], [h * 0.56, 2], [h * 0.3, -1], [h * 0.06, 1], [-h * 0.16, 6]];
  const L = frill([[4, 67], [-h * 0.4, 59], [-h * 0.86, 30], ...Le, [h * 0.08, 40]]);
  const R = frill([[-4, 67], [h * 0.4, 59], [h * 0.86, 30], ...Re, [-h * 0.12, 42]]);
  for (const [p, s, e] of [[L, -1, Le], [R, 1, Re]]) {
    P.add(p, lin(0, -2, 0, 68, [[0, mixHex(C[0], C[1], 0.5)], [0.3, C[1]], [0.72, C[2]], [1, mixHex(C[2], C[3], 0.75)]]), true);
    pleats(P, p, [s * 4, 70], [[s * h * 0.02, 0], [s * h * 1.04, 4]], 7, rgba(C[0], 0.46), rgba(C[3], 0.2), h * 0.17);
    P.detail(ell(s * h * 0.62, 18, h * 0.34, 15, -s * 0.4), rgba(C[0], 0.6), { clip: p, blur: 6 });
    P.detail(ell(s * h * 0.36, 66, h * 0.6, 17), rgba(C[3], 0.5), { clip: p, blur: 6 });
    // its lip rolled over toward you, the sun catching it: what you stand on
    const lip = poly(ribbon(cr(e.map(([x, y]) => [x, y + 3.2]), false, 6), (u) => 7.4 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.95)) ** 0.5, { n: 1 }));
    P.detail(poly(ribbon(cr(e.map(([x, y]) => [x, y + 8.4]), false, 6), () => 5, { n: 1 })), rgba(C[3], 0.3), { clip: p, blur: 2 });
    P.detail(lip, lin(0, -3, 0, 9, [[0, '#ffffff'], [0.4, mixHex('#ffffff', C[0], 0.7)], [1, mixHex(C[0], C[1], 0.6)]]), { clip: p });
  }
  // the green cup it grows from
  P.add(ell(0, 70, 15, 8), lin(-15, 0, 15, 0, [[0, STEM[1]], [1, STEM[3]]]), true);
  for (const s of [-1, 1]) petal(P, s * 4, 74, s > 0 ? -0.62 : Math.PI + 0.62, 27, 17, LEAF, { curl: s * -0.2, veins: 1, lw: 1.6, tone: 0.1 });
}, SOFT);
// any flower's stem, `h` tall from its foot (0, 0) up, leaning `lean` at its middle, `n` small leaves on it
export const stem = (h, lean, w0, w1, n = 1) => piece(`pm:stem:${h}:${lean}:${w0}:${w1}:${n}`, [-64 - Math.abs(lean), -h - 6, 64 + Math.abs(lean), 10], (P) => {
  const xAt = (u) => lean * Math.sin(Math.PI * Math.min(1, u * 1.05)) * 0.9;
  const line = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => [xAt(u), -h * u + (u === 0 ? 1 : 0)]);
  for (let k = 0; k < n; k++) {
    const s = k % 2 ? 1 : -1;
    const u = 0.22 + k * 0.2;
    petal(P, xAt(u), -h * u, s > 0 ? -0.7 : Math.PI + 0.7, 48, 18, LEAF, { curl: s * 0.14, veins: 1 });
  }
  stalk(P, line, w0, w1);
}, SOFT);

// ---------- the Sleeper's leaves: seen a little from above, you walk along the middle rib ----------
export const bigLeaf = (len, hole = null) => piece(`pm:leaf:${len}:${hole}`, [-14, -22, len + 46, 70], (P) => {
  const L = len;
  const near = [[L + 10, 18], [L * 0.9, 27], [L * 0.76, 33], [L * 0.6, 37], [L * 0.46, 37], [L * 0.3, 35], [L * 0.15, 27], [0, 12]];
  const far = [[-4, 2], [L * 0.1, -7], [L * 0.26, -12], [L * 0.42, -12], [L * 0.58, -14], [L * 0.74, -12], [L * 0.89, -9], [L + 8, -3]];
  // the underside, hanging below its near edge, the light coming through it
  const under = poly(cr([[0, 10], [L * 0.12, 33], [L * 0.32, 50], [L * 0.5, 53], [L * 0.7, 48], [L * 0.88, 37], [L + 8, 22], [L * 0.8, 14], [L * 0.3, 14]], true, 8));
  P.add(under, lin(0, 20, 0, 56, [[0, mixHex(LEAF[3], LEAF[2], 0.4)], [1, mixHex(LEAF[2], LEAF[1], 0.5)]]), true);
  for (let k = 1; k < 9; k++) P.detail(poly(ribbon(cr([[L * k * 0.1, 26], [L * (k * 0.1 + 0.03), 42], [L * (k * 0.1 + 0.07), 56]], false, 4), () => 2, { n: 1 })), rgba(LEAF[3], 0.35), { clip: under, blur: 0.6 });
  // its face
  const top = poly(cr([...far, [L + 30, 8], [L + 38, 34], [L + 22, 22], ...near], true, 8));
  P.detail(poly(cr(near.map(([x, y]) => [x, y + 5]).concat([[0, 8], [L, 8]]), true, 6)), rgba(LEAF[4], 0.34), { clip: under, blur: 3 });
  P.add(top, lin(0, -14, 0, 38, [[0, LEAF[0]], [0.3, LEAF[1]], [0.7, mixHex(LEAF[1], LEAF[2], 0.8)], [1, LEAF[2]]]), true);
  // between its ribs the leaf puffs up softly, as a quilt does; the ribs themselves are only the dips
  const ribs = Math.max(6, Math.round(L / 34));
  for (let k = 0; k < ribs; k++) {
    const g = L / ribs;
    const x = g * (k + 0.3);
    P.detail(ell(x + g * 0.8, 16, g * 0.42, 10, 0.42), rgba(LEAF[0], 0.62), { clip: top, blur: 4 });
    P.detail(ell(x + g * 0.62, -7, g * 0.4, 3.6, -0.2), rgba('#ffffff', 0.4), { clip: top, blur: 2 });
    P.detail(poly(ribbon(cr([[x, 3], [x + g * 0.42, 15], [x + g * 1.04, 38]], false, 5), (u) => 2.6 * (1 - u * 0.6), { n: 1 })), rgba(LEAF[3], 0.5), { clip: top, blur: 0.7 });
    P.detail(poly(ribbon(cr([[x, 2], [x + g * 0.34, -5], [x + g * 0.8, -13]], false, 5), (u) => 1.8 * (1 - u * 0.6), { n: 1 })), rgba(LEAF[3], 0.36), { clip: top, blur: 0.5 });
  }
  // the middle rib you walk along
  P.detail(poly(ribbon(cr([[-6, 5.4], [L * 0.3, 4], [L * 0.7, 3], [L + 12, 5], [L + 35, 27]], false, 8), (u) => 6.4 * (1 - u * 0.7), { n: 1 })), rgba(LEAF[3], 0.55), { clip: top, blur: 0.8 });
  P.detail(poly(ribbon(cr([[-6, 3.6], [L * 0.3, 2], [L * 0.7, 1], [L + 12, 3], [L + 34, 25]], false, 8), (u) => 4.4 * (1 - u * 0.7), { n: 1 })), '#fcffdc', { clip: top });
  // the sun along its near edge
  P.detail(poly(ribbon(cr(near.slice(0, 8).map(([x, y]) => [x, y - 2]), false, 7), (u) => 2.6 * Math.sin(Math.PI * u) + 0.4, { n: 1 })), rgba('#fbffd8', 0.75), { clip: top });
  // the hole the bees nibbled, the warm light of the hive coming up through it
  if (hole != null) {
    const rim = [];
    for (let k = 0; k < 22; k++) rim.push([hole + Math.cos((k / 22) * TAU) * (21 + (k % 2) * 3), 5 + Math.sin((k / 22) * TAU) * (7 + (k % 2) * 1.4)]);
    P.add(poly(cr(rim, true, 4)), lin(0, -3, 0, 13, [[0, '#dc9450'], [1, '#ffd884']]), true, { lw: 1.6 });
    P.stroke(cr([[hole - 20, 8], [hole, 13], [hole + 20, 8]], false, 5), '#fbffd8', 1.7);
  }
  // drops of dew that never blew off
  for (let k = 0; k < 2; k++) {
    const x = L * (0.26 + 0.42 * k + 0.1 * hash(k + L));
    if (hole != null && Math.abs(x - hole) < 34) continue;
    const y = 15 + 6 * hash(k + 3);
    const r = 4.4 + 2 * hash(k + L);
    P.detail(ell(x + 2, y + r * 0.8, r * 1.1, r * 0.5), rgba(LEAF[4], 0.4), { blur: 1 });
    P.detail(ell(x, y, r, r * 0.84), rad(x + r * 0.2, y + r * 0.4, r * 1.2, [[0, rgba('#ffffff', 0.85)], [0.6, rgba('#e4fff0', 0.6)], [1, rgba('#84c8a4', 0.75)]]));
    P.detail(ell(x - r * 0.34, y - r * 0.34, r * 0.26, r * 0.2), '#ffffff');
  }
}, SOFT);

// ---------- the foxglove ----------
const FOX = ['#ffeaf8', '#fcbce8', '#ee8cd6', '#c464bc', '#94489c'];
// a bell lying out from the stem, `len` of it to stand on, its freckled mouth turned a little to us
export const bell = (len, stemAt) => piece(`pm:bell:${len}:${stemAt}`, [-stemAt - 6, -16, len + 38, 96], (P) => {
  const L = len;
  const st = cr([[-stemAt, 24], [-stemAt * 0.7, 9], [-8, 11]], false, 8);
  P.add(poly(ribbon(st, () => 7.6, { n: 1 })), lin(0, 4, 0, 22, [[0, STEM[1]], [1, STEM[3]]]), true);
  // the bell: narrow where it hangs from, swelling, drawn in again, then flaring at its mouth
  const b = poly(cr([[-10, 4], [6, -1], [L * 0.34, -1], [L * 0.72, 0], [L + 2, -6], [L + 11, 8], [L + 4, 54], [L - 12, 82], [L - 22, 76], [L * 0.66, 64], [L * 0.4, 58], [L * 0.16, 44], [-6, 25], [-13, 13]], true, 8));
  P.add(b, lin(0, -4, L * 0.12, 80, [[0, FOX[0]], [0.22, FOX[1]], [0.62, FOX[2]], [1, FOX[3]]]), true);
  for (let k = 1; k < 5; k++) P.detail(poly(ribbon(cr([[-4, 5 + k * 4], [L * 0.45, k * 13 - 2], [L - 6, 4 + k * 16]], false, 7), (u) => 3 + 5 * u, { n: 1 })), k % 2 ? rgba(FOX[3], 0.24) : rgba(FOX[0], 0.34), { clip: b, blur: 2 });
  P.detail(ell(L * 0.46, 20, L * 0.36, 11, 0.1), rgba('#ffffff', 0.5), { clip: b, blur: 6 });
  P.detail(ell(L * 0.5, 70, L * 0.5, 14, 0.3), rgba(FOX[4], 0.34), { clip: b, blur: 6 });
  P.detail(poly(ribbon(cr([[-4, 3.4], [L * 0.34, 2], [L * 0.72, 3], [L + 1, -2]], false, 7), () => 3.4, { n: 1 })), rgba('#ffffff', 0.85), { clip: b });
  // the mouth: five soft lobes rolled back, the lowest the longest, and the freckles down its throat
  const m = poly(cr([[L + 2, -6], [L + 11, -7], [L + 19, 2], [L + 20, 12], [L + 25, 22], [L + 22, 36], [L + 25, 50], [L + 18, 62], [L + 16, 78], [L + 4, 88], [L - 8, 86], [L - 14, 76], [L - 9, 56], [L - 4, 24], [L - 2, 4]], true, 7));
  P.add(m, lin(L - 10, 0, L + 24, 30, [[0, mixHex(FOX[1], FOX[2], 0.4)], [0.45, mixHex(FOX[0], FOX[1], 0.7)], [0.8, FOX[0]], [1, '#ffffff']]), true);
  P.detail(ell(L + 2, 84, 20, 12, 0.3), rgba(FOX[2], 0.4), { clip: m, blur: 4 });
  const throat = poly(cr([[L + 5, 2], [L + 13, 8], [L + 16, 26], [L + 13, 50], [L + 4, 70], [L - 6, 74], [L - 6, 56], [L - 1, 26], [L + 1, 8]], true, 7));
  P.detail(throat, lin(0, 0, 0, 76, [[0, FOX[4]], [0.4, FOX[3]], [0.8, FOX[1]], [1, FOX[0]]]), { clip: m, blur: 1.4 });
  for (const [x, y, r] of [[8, 37, 1.9], [4, 45, 2.4], [10, 50, 2], [2, 57, 2.8], [8, 62, 2.2], [-1, 68, 2.2]]) {
    P.detail(ell(L + x, y, r + 1.2, (r + 1.2) * 1.25), '#fff4fb', { clip: m });
    P.detail(ell(L + x, y, r * 0.8, r * 1.05), '#b850a0', { clip: m });
  }
  // the green star it hangs from
  for (const [x, y, a] of [[-12, 5, -0.42], [-9, 15, 0.08], [-12, 24, 0.58]]) petal(P, x, y, a, 30, 12, LEAF, { veins: 1, lw: 1.6 });
  P.add(ell(-13, 14, 8, 11.6), lin(-20, 0, -2, 0, [[0, STEM[0]], [1, STEM[2]]]), true, { lw: 1.6 });
}, SOFT);
// its tip: the buds not open yet, smaller and smaller, from (0, 0) at the deck up to its point
export const foxTip = (h) => piece(`pm:foxtip:${h}`, [-40, -h - 14, 40, 12], (P) => {
  stalk(P, [[0, 6], [2, -h * 0.5], [6, -h]], 12, 5);
  for (let k = 0; k < 11; k++) {
    const u = k / 11;
    const y = -h * (0.14 + u * 0.82);
    const s = k % 2 ? 1 : -1;
    const l = lerp(27, 8, u);
    petal(P, 2 + s * 3, y, s > 0 ? 0.55 : Math.PI - 0.55, l, l * 0.56, k > 6 ? LEAF : FOX, { veins: k > 6 ? 0 : 2, curl: s * 0.12, lw: 1.3 });
    P.add(ell(2 + s * 4, y, 4 - u * 2, 3.4 - u * 1.4), STEM[2], true, { lw: 1.2 });
  }
  P.add(ell(6, -h - 2, 4, 6), STEM[1], true, { lw: 1.2 });
}, SOFT);
// the deck the villagers lashed round it: split twigs, `w` wide, its middle at x 0, twig legs down to the stem
export const deck = (w) => piece(`pm:deck:${w}`, [-w / 2 - 12, -10, w / 2 + 12, 76], (P) => {
  const h = w / 2;
  const wood = (t) => lin(0, -2, 0, 14, [[0, TWIG[0]], [0.5, mixHex(TWIG[0], TWIG[1], 0.4 + 0.5 * t)], [1, mixHex(TWIG[1], TWIG[2], 0.5)]]);
  for (const s of [-1, 1]) {
    const leg = poly(ribbon([[s * (h - 26), 12], [s * h * 0.4, 34], [s * 7, 60]], (u) => 8 - u, { n: 8 }));
    P.add(leg, lin(0, 10, 0, 62, [[0, TWIG[1]], [1, TWIG[2]]]), true);
    P.stroke(cr([[s * (h - 30), 11], [s * h * 0.4, 32], [s * 9, 56]], false, 6), rgba(TWIG[0], 0.7), 2, { clip: leg });
  }
  P.add(poly(ribbon([[-h + 6, 13], [0, 14.6], [h - 6, 13]], () => 7, { n: 4 })), TWIG[2], true);
  // split twigs laid side by side, their ends uneven, the cut grain pale
  const n = Math.round(w / 17);
  for (let k = 0; k < n; k++) {
    const x = -h + (k + 0.5) * (w / n);
    const r = w / n / 2 - 0.4;
    const d = 10 + hash(k) * 4;
    const q = poly(cr([[x - r, 0], [x - r * 0.5, -2], [x + r * 0.5, -2], [x + r, 0], [x + r, d - 2], [x + r * 0.4, d + 1.4], [x - r * 0.4, d + 1], [x - r, d - 2]], true, 5));
    P.add(q, wood(hash(k + 9)), true, { lw: 1.5 });
    P.detail(ell(x - r * 0.2, 0.6, r * 0.6, 1.4), rgba('#ffffff', 0.55), { clip: q });
  }
  // tied down at four places with braided grass
  for (const x of [-h + 20, h - 20]) {
    P.add(poly(ribbon([[x, -3], [x + 0.6, 6], [x, 16]], () => 6.4, { n: 4 })), lin(x - 3, 0, x + 3, 0, [[0, LEAF[0]], [1, LEAF[2]]]), true, { lw: 1.3 });
    for (let k = 0; k < 4; k++) P.stroke([[x - 3, 0.5 + k * 4.4], [x + 3, -1.6 + k * 4.4]], rgba(LEAF[3], 0.6), 1);
  }
  // where the legs are tied to the stem
  for (let k = 0; k < 4; k++) P.stroke(cr([[-11, 54 + k * 3.2], [0, 57 + k * 3.2], [11, 54 + k * 3.2]], false, 4), k % 2 ? LEAF[1] : LEAF[0], 3);
}, SOFT);

// ---------- the Sleeper ----------
const S = ['#fff0e4', '#ffc2c8', '#fc88ac', '#dc609c', '#a84888'];
// her stem, along the line the map gives it (its foot at (0, 0))
export const sleeperStem = (line, key) => piece(`pm:sleeperstem:${key}`, [Math.min(...line.map((p) => p[0])) - 24, Math.min(...line.map((p) => p[1])) - 20, Math.max(...line.map((p) => p[0])) + 24, 14], (P) => {
  stalk(P, line, 34, 17, { lw: 2.1, joints: [0.13, 0.27, 0.4, 0.53] });
}, SOFT);
// a ring of her petals: `n` of them, `r` long
export const ring = (n, r0, r, tone, off) => piece(`pm:ring:${n}:${r}:${off}`, [-r - 14, -r - 8, r + 14, r + 14], (P) => {
  const order = [...Array(n).keys()].sort((a, b) => Math.sin(((a + off) / n) * TAU) - Math.sin(((b + off) / n) * TAU));
  for (const k of order) {
    const a = ((k + off) / n) * TAU;
    const down = Math.sin(a);
    // (her head hangs toward us: the petals above are foreshortened, the ones below hang long)
    const l = r * (down < 0 ? 1 + 0.18 * down : 1 + 0.02 * down) * (0.93 + 0.08 * hash(k * 2.1 + n));
    petal(P, Math.cos(a) * r0, Math.sin(a) * r0 * 0.94, a, l - r0, r * 0.42, S, { tone, veins: 3, curl: 0.1 * (hash(k + n) - 0.5) + 0.05 * Math.cos(a), lw: 1.9, notch: 0.05 });
  }
}, SOFT);
// her heart, golden and dusty, the seeds set in turning rows: hidden while she sleeps
export const heart = () => piece('pm:heart', [-56, -54, 56, 56], (P) => {
  P.add(ell(0, 0, 47, 44), rad(-10, -14, 62, [[0, '#fff6c4'], [0.5, '#ffdc7c'], [0.85, '#fab85c'], [1, '#e8945c']]), true);
  for (let k = 6; k < 170; k++) {
    const a = k * 2.39996;
    const r = 44 * Math.sqrt(k / 172);
    const [x, y] = [Math.cos(a) * r, Math.sin(a) * r * 0.94];
    const z = 1.5 + 1.2 * (r / 44);
    P.detail(ell(x + 0.5, y + 1, z * 1.1, z), rgba('#d8824c', 0.45));
    P.detail(ell(x, y, z, z * 0.88), mixHex('#fff2b0', '#fbb458', hash(k) * 0.4 + (r / 44) * 0.3 + (y > 0 ? 0.2 : 0)));
  }
  P.detail(ell(-10, -14, 24, 18), rgba('#fffbe0', 0.5), { blur: 8 });
}, SOFT);
// one of the petals folded in over it like a blanket: rooted at her rim (0, 0), its tip lying at her middle (toward +x)
export const LID = { n: 8, r: 47 };
export const lidShape = (k) => {
  const l = 56 + 3 * hash(k);
  return poly(cr([[-4, -14], [10, -25], [32, -27], [l - 8, -17], [l, -3], [l - 3, 9], [l - 16, 21], [26, 27], [8, 22], [-4, 13]], true, 7));
};
export const lid = (k) => piece(`pm:lid:${k}`, [-10, -36, 66, 36], (P) => {
  const l = 56 + 3 * hash(k);
  const p = lidShape(k);
  P.add(p, lin(-4, 0, l, 0, [[0, mixHex(S[2], S[3], 0.3)], [0.35, S[2]], [0.75, S[1]], [1, S[0]]]), true, { lw: 1.8 });
  for (const [v, w] of [[-13, 5], [2, 6], [14, 5]]) P.detail(poly(ribbon(cr([[0, v * 0.6], [l * 0.45, v], [l * 0.9, v * 0.5]], false, 6), (u) => w * (1 - u * 0.5), { n: 1 })), rgba(S[3], 0.16), { clip: p, blur: 1.6 });
  P.detail(ell(l * 0.6, 14, l * 0.36, 8, -0.3), rgba(S[3], 0.3), { clip: p, blur: 4 });
  P.detail(poly(ribbon(cr([[16, -24], [34, -24.6], [l - 8, -14.6], [l - 1.6, -2]], false, 6), (u) => 3.8 * Math.sin(Math.PI * u) + 0.2, { n: 1 })), rgba('#ffffff', 0.8), { clip: p });
}, SOFT);
// the forked twig under her neck (`h` tall, leaning `dx` at the top), her neck tied into the fork with grass
export const crutch = (h, dx) => piece(`pm:crutch:${h}:${dx}`, [Math.min(0, dx) - 26, -h - 28, Math.max(0, dx) + 26, 10], (P) => {
  const bark = lin(-8, 0, 60, 0, [[0, TWIG[0]], [0.4, TWIG[1]], [1, TWIG[2]]]);
  const line = [[0, 1], [dx * 0.26, -h * 0.34], [dx * 0.6, -h * 0.66], [dx, -h]];
  for (const s of [-1, 1]) P.add(poly(ribbon([[dx, -h + 6], [dx + s * 9, -h - 4], [dx + s * 13, -h - 20]], (u) => 7.6 - u * 1.6, { n: 8 })), bark, true);
  const b = poly(ribbon(line, (u) => 11 - u * 2.6, { n: 10 }));
  P.add(b, bark, true);
  P.detail(poly(ribbon(line.map(([x, y]) => [x - 3, y]), () => 2.4, { n: 10 })), rgba('#fff4d8', 0.5), { clip: b, blur: 0.8 });
  P.detail(poly(ribbon(line.map(([x, y]) => [x + 4, y]), () => 3.4, { n: 10 })), rgba(TWIG[3], 0.4), { clip: b, blur: 1 });
  for (const u of [0.3, 0.58]) P.add(poly(cr([[lerp(0, dx, u) + 3, -u * h - 4], [lerp(0, dx, u) + 11, -u * h - 12], [lerp(0, dx, u) + 12, -u * h - 8], [lerp(0, dx, u) + 4, -u * h + 4]], true, 4)), TWIG[1], true, { lw: 1.6 });
}, SOFT);
export const tie = () => piece('pm:tie', [-20, -14, 20, 16], (P) => {
  for (let k = 0; k < 4; k++) P.stroke(cr([[-13, -5 + k * 3.4], [0, -2 + k * 3.4], [13, -6 + k * 3.4]], false, 4), k % 2 ? LEAF[0] : LEAF[1], 3.4);
  P.stroke(cr([[2, 6], [9, 10], [13, 8]], false, 4), LEAF[1], 2.4);
}, { lw: 1 });

// ---------- the hive ----------
export const hive = (h) => piece(`pm:hive:${h}`, [-58, -14, 58, h + 10], (P) => {
  const C = HONEY;
  const B = (u) => (16 + 34 * Math.sin(Math.PI * (0.16 + u * 0.8)) ** 0.8) * (u > 0.8 ? Math.sqrt(Math.max(0, 1 - ((u - 0.8) / 0.2) ** 2.6)) : 1);
  const n = 6;
  // (the wax they stuck it up with, spread out over the leaf's underside)
  P.add(poly(cr([[-34, -8], [-18, -11], [0, -9], [20, -12], [36, -8], [30, 2], [22, 12], [-20, 12], [-30, 2]], true, 6)), lin(0, -12, 0, 12, [[0, C[1]], [1, C[2]]]), true);
  const body = [];
  for (let k = 0; k <= 48; k++) body.push([B(k / 48) + (k < 44 ? 1.6 * Math.abs(Math.sin((k / 48) * n * Math.PI)) : 0), (k / 48) * h]);
  const b = poly([...body, ...body.slice().reverse().map(([x, y]) => [-x, y])]);
  P.add(b, lin(-46, 0, 50, 0, [[0, C[1]], [0.3, C[0]], [0.66, mixHex(C[1], C[2], 0.8)], [1, mixHex(C[2], C[3], 0.6)]]), true, { lw: 2.1 });
  // rolls of pressed wax, each with rows of little cells
  for (let k = 1; k < n; k++) {
    const y = (k / n) * h;
    const roll = (d) => cr([[-B(k / n) - 3, y - 2 + d], [0, y + 5 + d], [B(k / n) + 3, y - 2 + d]], false, 8);
    P.detail(poly(ribbon(roll(-1), () => 5, { n: 1 })), rgba(C[4], 0.36), { clip: b, blur: 1.4 });
    P.detail(poly(ribbon(roll(4), () => 3.6, { n: 1 })), rgba('#fffbe0', 0.7), { clip: b, blur: 0.8 });
  }
  for (let r = 0; r < n; r++) for (let k = -4; k <= 4; k++) {
    const x = k * 10 + (r % 2) * 5;
    const y = ((r + 0.5) / n) * h + 4 - (x * x) / 560;
    if (Math.abs(x) > B((r + 0.5) / n) - 7 || hash(r * 9 + k + 60) < 0.34) continue;
    const hex = (dx, dy) => poly([0, 1, 2, 3, 4, 5].map((q) => [x + dx + Math.cos((q / 6) * TAU + 0.52) * 3.4, y + dy + Math.sin((q / 6) * TAU + 0.52) * 3.4]));
    P.detail(hex(0, 0), rgba(C[4], 0.34), { clip: b });
    P.detail(hex(0.3, 1), hash(r * 5 + k) > 0.5 ? C[2] : C[1], { clip: b });
  }
  // the door, a warm light deep inside
  P.add(ell(2, h * 0.56, 12, 11), rad(2, h * 0.6, 13, [[0, '#ffe090'], [0.5, '#e08c40'], [1, '#a85c48']]), true, { lw: 1.7 });
  P.stroke(cr([[-9, h * 0.56 + 6], [2, h * 0.56 + 12], [13, h * 0.56 + 6]], false, 5), C[0], 2.2);
  // honey run out from under the door and over the rolls
  const run = poly(cr([[-6, h * 0.56 + 10], [10, h * 0.56 + 10], [9, h * 0.8], [6, h * 0.94], [4, h * 0.8], [1, h * 0.84], [-1, h * 0.76], [-5, h * 0.78]], true, 5));
  P.detail(run, lin(0, h * 0.6, 0, h, [[0, '#ffb428'], [1, '#ffdf6a']]), { stroke: rgba(C[3], 0.6), slw: 0.9 });
  P.stroke([[-2.6, h * 0.56 + 13], [-2.2, h * 0.72]], rgba('#ffffff', 0.85), 1.4);
}, SOFT);
// a small round bee, all fuzz, its wings drawn apart so they can beat
export const bee = () => piece('pm:bee', [-9, -7, 9, 7], (P) => {
  const b = ell(0, 0, 6, 4.8, 0.08);
  P.add(b, rad(-1, -2, 8, [[0, '#fff0a8'], [0.6, '#ffcf60'], [1, '#f4a850']]), true, { lw: 1.4 });
  for (const [x, w] of [[-2.6, 1.9], [1, 2]]) P.detail(poly(ribbon([[x, -5], [x - 0.9, 0], [x, 5]], () => w, { n: 5 })), '#8c5c58', { clip: b });
  P.detail(ell(4.4, -0.8, 0.9, 1.1), '#6c4450');
  P.detail(ell(-1, -3, 3, 1.1), rgba('#ffffff', 0.6), { clip: b });
}, SOFT);
export const beeWing = () => piece('pm:beewing', [-4, -10, 4, 1], (P) => P.add(poly(cr([[0, 0], [-2.8, -4.6], [0, -8.6], [2.8, -4.6]], true, 5)), lin(0, -8, 0, 0, [[0, rgba('#ffffff', 0.95)], [1, rgba('#dcecff', 0.8)]]), true, { lw: 1, lc: '#a8b4d0' }), SOFT);

// ---------- the flowers you walk under ----------
const TULIPS = [['#fff4d0', '#ffcc8c', '#fc9064', '#e46470', '#a84a74'], ROSE];
// a giant tulip's closed bud, its foot (the top of the stem) at (0, 0): the back petals, then the two in front, which
// part a crack when it peeks
export const tulipBack = (c) => piece(`pm:tulipback:${c}`, [-46, -100, 46, 10], (P) => {
  const C = TULIPS[c];
  petal(P, -8, 0, -Math.PI / 2 - 0.18, 90, 50, C, { tone: 0.3, veins: 2 });
  petal(P, 8, 0, -Math.PI / 2 + 0.18, 90, 50, C, { tone: 0.3, veins: 2 });
  petal(P, 0, 0, -Math.PI / 2, 92, 46, C, { tone: 0.12, veins: 3 });
}, SOFT);
export const tulipSide = (c, s) => piece(`pm:tulipside:${c}:${s}`, [-48, -96, 48, 14], (P) => {
  const C = TULIPS[c];
  const p = poly(cr([[0, 4], [s * 24, -4], [s * 37, -32], [s * 31, -64], [s * 9, -88], [s * 2, -70], [-s * 7, -40], [-s * 8, -12]], true, 7));
  P.add(p, lin(0, -88, 0, 4, [[0, C[0]], [0.35, C[1]], [0.75, C[2]], [1, mixHex(C[2], C[3], 0.8)]]), true);
  for (let k = 0; k < 4; k++) P.detail(poly(ribbon(cr([[s * (2 + k * 3), 0], [s * (2 + k * 10), -36], [s * (6 + k * 3), -82]], false, 6), (u) => 6 * Math.sin(Math.PI * u) + 0.4, { n: 1 })), k % 2 ? rgba(C[0], 0.4) : rgba(C[3], 0.24), { clip: p, blur: 1.6 });
  P.detail(ell(s * 14, 0, 26, 18), rgba(C[3], 0.4), { clip: p, blur: 5 });
  P.detail(ell(s * 20, -50, 9, 22, s * 0.16), rgba('#ffffff', 0.5), { clip: p, blur: 4 });
  P.band(p, cr([[s * 35, -30], [s * 29, -62], [s * 10, -85]], false, 6), 3, rgba('#ffffff', 0.6));
}, SOFT);
// the bluebell's arched stem (`h` high, reaching `dx` over), and one bell hanging from (0, 0)
const archLine = (h, dx) => [[0, 6], [-8, -h * 0.46], [6, -h * 0.84], [dx * 0.42, -h], [dx * 0.8, -h * 0.9], [dx, -h * 0.72]];
export const arch = (h, dx) => piece(`pm:arch:${h}:${dx}`, [-70, -h - 14, dx + 24, 12], (P) => {
  for (const [a, l] of [[-1.9, 96], [-2.3, 70]]) petal(P, -2, 4, a, l, 15, LEAF, { curl: -0.16, veins: 1 });
  stalk(P, archLine(h, dx), 13, 4);
}, SOFT);
// (where the bells hang from: points along the arch)
export const hang = (h, dx) => {
  const l = cr(archLine(h, dx), false, 8);
  return [0.6, 0.7, 0.8, 0.9, 1].map((u) => l[Math.round(u * (l.length - 1))]);
};
const BLUE = ['#eef2ff', '#bcc8ff', '#909af6', '#6c6cd0', '#5454a0'];
export const blueBell = () => piece('pm:bluebell', [-22, -4, 22, 48], (P) => {
  P.add(poly(ribbon([[0, -1], [0, 9]], () => 3, { n: 2 })), STEM[2], true, { lw: 1.3 });
  const b = poly(cr([[-5, 7], [5, 7], [11, 16], [11, 28], [18, 40], [10, 37], [6, 43], [0, 37], [-6, 43], [-10, 37], [-18, 40], [-11, 28], [-11, 16]], true, 5));
  P.add(b, lin(-12, 8, 12, 40, [[0, BLUE[0]], [0.45, BLUE[1]], [1, BLUE[2]]]), true, { lw: 1.7 });
  for (const x of [-4, 5]) P.detail(poly(ribbon(cr([[x * 0.5, 10], [x, 24], [x * 1.8, 40]], false, 4), (u) => 1.6 + 2 * u, { n: 1 })), rgba(BLUE[3], 0.34), { clip: b, blur: 0.7 });
  P.detail(ell(-6, 24, 3, 11, 0.12), rgba('#ffffff', 0.7), { clip: b, blur: 1.2 });
  P.detail(ell(8, 34, 7, 10, -0.3), rgba(BLUE[3], 0.3), { clip: b, blur: 2 });
  P.add(ell(0, 8, 6.4, 3.4), STEM[2], true, { lw: 1.3 });
}, SOFT);

// ---------- dandelion clocks ----------
// one seed about its own seed-end (0, 0), its parasol up
export const seed = (s) => piece(`pm:seed:${s}`, [-14 * s, -25 * s, 14 * s, 5 * s], (P) => {
  P.stroke([[0, 0], [0, -15 * s]], '#d8b48c', s);
  P.detail(ell(0, 0, 1.4 * s, 2.8 * s), '#b88060');
  for (let k = -4; k <= 4; k++) P.stroke(cr([[0, -15 * s], [k * 1.6 * s, -19 * s], [k * 2.7 * s, -(22 - Math.abs(k) * 0.9) * s]], false, 3), 'rgba(255,255,250,0.95)', 0.9 * s);
}, { lw: 0.01 });
export const globe = (r) => piece(`pm:globe:${r}`, [-r - 10, -r - 10, r + 10, r + 10], (P) => {
  P.detail(ell(0, 0, r * 1.02, r * 1.02), rad(-r * 0.2, -r * 0.24, r * 1.24, [[0, rgba('#ffffff', 0.62)], [0.7, rgba('#fff4e0', 0.5)], [0.95, rgba('#ffe4cc', 0.5)], [1, rgba('#ffffff', 0)]]), { blur: 1.4 });
  // the seeds all round it, the far ones first: each a fine stalk and a parasol of down, so close they make one soft ball
  for (let k = 0; k < 118; k++) {
    const z = -1 + (2 * (k + 0.5)) / 118;
    const a = k * 2.39996 + (hash(k) - 0.5) * 0.5; // (a little out of step, or they'd fall into rings)
    const q = Math.sqrt(1 - z * z);
    const [x, y] = [Math.cos(a) * q, Math.sin(a) * q];
    const R = r * (0.74 + 0.1 * hash(k + 5));
    const an = Math.atan2(y, x);
    const f = (z + 1) / 2;
    P.stroke([[x * 6, y * 6], [x * R, y * R]], rgba('#e4c8a4', 0.12 + 0.22 * f), 0.7);
    P.detail(ell(x * R * 1.08, y * R * 1.08, r * 0.15, r * 0.13, an), rgba('#ffffff', 0.12 + 0.12 * f), { blur: 1.2 });
    for (let j = -4; j <= 4; j++) P.stroke([[x * R, y * R], [x * R + Math.cos(an + j * 0.36) * r * 0.22 * (0.45 + q * 0.55), y * R + Math.sin(an + j * 0.36) * r * 0.22 * (0.45 + q * 0.55)]], rgba('#ffffff', 0.4 + 0.5 * f), 0.8);
  }
  P.add(ell(0, 0, 8, 7.4), rad(-2, -3, 10, [[0, '#fbecbc'], [1, '#d4a078']]), true, { lw: 1.4 });
}, SOFT);

// ---------- lamps, the bush, vines, the lily pad ----------
// a snowdrop bowing over, its bell a lamp: foot at (0, 0); the bell hangs at LAMP_BELL
export const LAMP_BELL = [13, -44];
export const lampStem = () => piece('pm:lampstem', [-28, -66, 26, 10], (P) => {
  for (const [a, l] of [[-1.1, 34], [-2.2, 34]]) petal(P, 0, 4, a, l, 8, LEAF, { veins: 1, lw: 1.3, curl: a < -1.6 ? -0.2 : 0.2 });
  stalk(P, [[0, 5], [-3, -28], [0, -52], [8, -59], [13, -50], [13, -43]], 5.4, 3, { lw: 1.5 });
}, SOFT);
export const lampBell = () => piece('pm:lampbell', [-15, -5, 15, 28], (P) => {
  P.add(ell(0, 1, 4, 3.4), STEM[2], true, { lw: 1.3 });
  for (const s of [-1, 1]) petal(P, s * 1.5, 3, Math.PI / 2 - s * 0.36, 20, 11, CREAM, { veins: 1, lw: 1.4 });
  petal(P, 0, 3, Math.PI / 2, 21, 11, CREAM, { veins: 1, lw: 1.4 });
  P.stroke(cr([[-3, 20], [0, 17.6], [3, 20]], false, 4), '#88c46c', 1.6);
}, { ...SOFT, lw: 1.6 });
// clover heads and leaves heaped round: a soft bush you can't see behind
export const bush = () => piece('pm:bush', [-48, -52, 48, 12], (P) => {
  crown(P, 0, -23, 32, 13, 18, 13, [LEAF[0], mixHex(LEAF[1], LEAF[2], 0.4), mixHex(LEAF[2], LEAF[3], 0.7)], 3, { line: true, shade: LEAF[4] });
  const leaf3 = (x, y, r, a) => { for (let k = 0; k < 3; k++) petal(P, x, y, a + (k / 3) * TAU, r, r * 0.92, LEAF, { veins: 0, lw: 1.3, notch: 0.12 }); };
  for (const [x, y, r, a] of [[-26, -18, 9, 0.2], [-9, -32, 9, 1], [11, -22, 10, 0.5], [28, -14, 9, 1.4], [-14, -10, 10, 0.9], [6, -5, 9, 0.1], [-32, -2, 8, 0.6], [24, 0, 9, 0.3]]) leaf3(x, y, r, a);
  for (const [x, y, r] of [[-20, -32, 7], [15, -38, 7.4], [32, -24, 6], [0, -15, 6.6]]) {
    for (let k = 0; k < 13; k++) petal(P, x, y, (k / 13) * TAU + r, r + 1.4 * hash(k + r), 3.4, ROSE, { veins: 0, lw: 1.1 });
    P.detail(ell(x, y, r * 0.45, r * 0.4), rgba(ROSE[3], 0.55), { blur: 0.8 });
  }
}, SOFT);
// a climbing tendril `h` long hanging from (0, 0), a round turn at every grip
export const tendril = (h) => piece(`pm:tendril:${h}`, [-26, -6, 26, h + 10], (P) => {
  const line = [];
  for (let k = 0; k <= h / 12; k++) line.push([Math.sin(k * 0.9) * 2.6, k * 12]);
  line.push([0, h + 4]);
  for (let k = 1; k < h / 30; k++) {
    const s = k % 2 ? 1 : -1;
    const y = k * 30 - 8;
    petal(P, s * 2, y, s > 0 ? 0.5 : Math.PI - 0.5, 17, 11, LEAF, { veins: 1, lw: 1.2, curl: s * 0.1 });
    const curl = cr([[s * -2, y + 8], [s * -10, y + 5], [s * -11, y - 2], [s * -6, y - 2], [s * -7.6, y + 2]], false, 5);
    P.stroke(curl, STEM[3], 2.4);
    P.stroke(curl, STEM[1], 1.3);
  }
  stalk(P, line, 6.4, 5.4, { lw: 1.5 });
}, SOFT);
// the great lily pad, its rim turned up, its notch toward us; a lily open beside where you fish
export const pad = (w) => piece(`pm:pad:${w}`, [-w / 2 - 20, -12, w / 2 + 22, 22], (P) => {
  const h = w / 2 + 14;
  P.add(poly(cr([[-h, 2], [-h + 4, 10], [-h * 0.5, 16], [0, 17.6], [h * 0.5, 16], [h - 4, 10], [h, 2], [0, 8]], true, 7)), lin(0, 0, 0, 18, [[0, '#78c098'], [1, '#54a08c']]), true);
  const top = poly(cr([[-h, 0], [-h * 0.7, -5.6], [0, -8], [h * 0.7, -5.6], [h, 0], [h * 0.62, 8.4], [h * 0.22, 10.6], [h * 0.06, 1.6], [-h * 0.04, 10.8], [-h * 0.62, 8.4]], true, 7));
  P.add(top, lin(-h, 0, h, 0, [[0, '#ecfcb8'], [0.45, '#b8e69c'], [1, '#84cc9c']]), true);
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * TAU + 1.8;
    P.stroke([[h * 0.02, 0], [Math.cos(a) * h, Math.sin(a) * 10]], rgba('#fbffdc', 0.55), 1.4, { clip: top });
  }
  P.stroke(cr([[-h + 2, 0], [-h * 0.7, -4.6], [0, -7], [h * 0.7, -4.6], [h - 2, 0]], false, 7), rgba('#ffffe0', 0.8), 1.3);
}, SOFT);
export const lily = () => piece('pm:lily', [-28, -28, 28, 12], (P) => {
  for (const [a, l, t] of [[-2.9, 20, 0.2], [-0.24, 20, 0.2], [-2.5, 22, 0.1], [-0.64, 22, 0.1], [-2.06, 23, 0], [-1.08, 23, 0], [-1.57, 24, 0]]) petal(P, 0, 3, a, l, 10, CREAM, { veins: 1, tone: t, lw: 1.3 });
  for (const [a, l] of [[-2.7, 15], [-0.44, 15], [-2.1, 14], [-1.04, 14], [-1.57, 13]]) petal(P, 0, 5, a, l, 9, ROSE, { veins: 1, lw: 1.2 });
  P.detail(ell(0, -1, 4.6, 3), HONEY[1]);
}, { ...SOFT, lw: 1.6 });
// (these two sit on their floor whole: never "planted", their sides carried straight down into it)
const whole = (pc) => {
  pc.plant = false;
  return pc;
};
// the double daisy you bounce on: a fat cushion of petals on a collar of leaves, its foot at (0, 0)
export const puffLeaves = () => whole(piece('pm:puffleaves', [-36, -18, 36, 8], (P) => {
  for (const [a, l] of [[-2.8, 30], [-0.34, 30], [-3.1, 27], [-0.04, 27]]) petal(P, 0, 1, a, l, 13, LEAF, { veins: 1, curl: a < -1.6 ? -0.12 : 0.12 });
}, SOFT));
export const puff = () => whole(piece('pm:puff', [-34, -38, 34, 8], (P) => {
  const tones = (t) => [ROSE[0], mixHex(ROSE[1], ROSE[0], t * 0.6), mixHex(ROSE[2], ROSE[1], 0.2 + t * 0.6), ROSE[3]];
  // the far petals, standing up behind its crown
  for (let k = 0; k < 9; k++) {
    const u = (k / 8) * 2 - 1;
    petal(P, u * 7, -22, -Math.PI / 2 + u * 1.15, 13 + 2 * hash(k), 8, tones(0.5), { veins: 0, lw: 1.3, notch: 0.06, tone: 0.1 });
  }
  // the near ones in rows hanging over each other like a thatch, every row up its dome shorter and paler
  for (let r = 0; r < 5; r++) {
    const m = 9 - r;
    const w = 20 * Math.sqrt(1 - (r / 5.4) ** 2);
    const order = [...Array(m).keys()].sort((x, y) => Math.abs(y - (m - 1) / 2) - Math.abs(x - (m - 1) / 2));
    for (const k of order) {
      const u = (k / (m - 1)) * 2 - 1;
      petal(P, u * w * 0.62, -12.5 - r * 4.3 + u * u * 2.4, Math.PI / 2 - u * 1.22, 13.6 - r * 1.1 + 1.6 * hash(k + r * 11), 8.8 - r * 0.6, tones(r / 5), { veins: 0, lw: 1.3, notch: 0.06 });
    }
  }
  P.detail(ell(-6, -27, 13, 6, -0.2), rgba('#ffffff', 0.45), { blur: 4, comp: 'source-atop' });
}, SOFT));
