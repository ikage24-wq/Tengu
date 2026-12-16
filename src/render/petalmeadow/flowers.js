// The giant flowers of Petal Meadow, each piece painted about its own foot or its own standing line (y 0 = where you
// stand or where it grows out of the petals). Nothing here knows where it stands: index.js places them all.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp, ribbon } from '../bossart/kit.js';
import { hash, petal, stalk, INK, INKG, STEM, LEAF, POPPY, ROSE, BUTTER, CREAM, HONEY, TWIG } from './paint.js';

const O = { out: INK, lw: 1.8 };
const OG = { out: INKG, lw: 1.8 };
const CUPS = [POPPY, ROSE, BUTTER];

// ---------- the poppies: a cup of petals you stand in ----------
const frill = (pts, n = 7) => poly(cr(pts, true, n));
export const poppyBack = (w, c) => piece(`pm:poppyback:${w}:${c}`, [-w / 2 - 22, -54, w / 2 + 22, 66], (P) => {
  const C = CUPS[c];
  const h = w / 2;
  const one = (pts, tone) => {
    const p = frill(pts);
    P.add(p, lin(0, -44, 0, 50, [[0, mixHex(C[0], C[1], tone)], [0.4, mixHex(C[1], C[2], 0.25 + tone)], [1, C[3]]]), true, { lc: C[4] });
    return p;
  };
  const l = one([[-8, 56], [-h * 0.62, 34], [-h - 12, -6], [-h - 6, -28], [-h * 0.72, -34], [-h * 0.5, -42], [-h * 0.22, -30], [-h * 0.06, 0]], 0.25);
  const r = one([[8, 56], [h * 0.62, 34], [h + 12, -6], [h + 8, -24], [h * 0.78, -36], [h * 0.52, -38], [h * 0.24, -30], [h * 0.06, 0]], 0.3);
  const m = one([[0, 50], [-h * 0.42, 20], [-h * 0.5, -20], [-h * 0.34, -44], [-h * 0.1, -40], [h * 0.06, -48], [h * 0.34, -42], [h * 0.5, -18], [h * 0.4, 20]], 0);
  for (const [p, x] of [[l, -h * 0.62], [r, h * 0.62], [m, 0]]) {
    for (let k = -3; k <= 3; k++) P.stroke(cr([[x * 0.2 + k * 2, 46], [x * 0.8 + k * h * 0.06, 6], [x + k * h * 0.1, -34]], false, 5), rgba(C[3], 0.26), 1.1, { clip: p });
    P.glow(p, x, -30, h * 0.5, C[0], 0.75);
  }
  // the dark heart and its ring of dusty stamens
  P.detail(ell(0, 10, h * 0.46, 15), rgba('#5a2048', 0.75), { blur: 2 });
  for (let k = 0; k < 26; k++) {
    const a = Math.PI + (k / 25) * Math.PI;
    const x = Math.cos(a) * h * 0.46;
    const y = 4 + Math.sin(a) * 12 - 2 * hash(k);
    P.stroke([[x * 0.5, 14], [x, y]], '#6a2c50', 1);
    P.detail(ell(x, y, 2.3, 1.7, hash(k + 7)), k % 3 ? HONEY[1] : HONEY[2]);
  }
}, O);
export const poppyFront = (w, c) => piece(`pm:poppyfront:${w}:${c}`, [-w / 2 - 22, -8, w / 2 + 22, 80], (P) => {
  const C = CUPS[c];
  const h = w / 2;
  const L = frill([[2, 66], [-h * 0.46, 56], [-h * 0.92, 26], [-h - 10, 2], [-h * 0.98, -2], [-h * 0.8, 2], [-h * 0.56, 0], [-h * 0.3, 3], [-h * 0.04, 1], [h * 0.1, 8], [h * 0.06, 40]]);
  const R = frill([[-2, 66], [h * 0.46, 56], [h * 0.92, 26], [h + 10, 2], [h * 0.98, -2], [h * 0.8, 1], [h * 0.54, 3], [h * 0.26, 0], [h * 0.02, 2], [-h * 0.16, 10], [-h * 0.1, 40]]);
  for (const [p, s] of [[L, -1], [R, 1]]) {
    P.add(p, lin(0, -2, 0, 66, [[0, C[0]], [0.14, C[1]], [0.55, C[2]], [1, C[3]]]), true, { lc: C[4] });
    for (let k = 0; k < 8; k++) P.stroke(cr([[s * (2 + k), 64], [s * (h * 0.1 + k * h * 0.1), 40], [s * k * h * 0.135, 6]], false, 5), rgba(C[3], 0.24), 1.1, { clip: p });
    P.glow(p, s * h * 0.62, 14, h * 0.4, C[0], 0.55);
    P.detail(ell(s * h * 0.5, 62, h * 0.6, 14), rgba(C[4], 0.28), { clip: p, blur: 3 });
  }
  P.stroke(cr([[h * 0.02, 4], [-h * 0.1, 18], [-h * 0.06, 50]], false, 6), rgba(C[4], 0.6), 1.4);
  // the lip you stand on, the sun catching its edge
  P.stroke(cr([[-h - 6, 2], [-h * 0.8, 4], [-h * 0.56, 2], [-h * 0.3, 5], [-h * 0.08, 3]], false, 6), rgba('#fffbe8', 0.85), 1.6);
  P.stroke(cr([[h + 6, 2], [h * 0.8, 3], [h * 0.54, 5], [h * 0.26, 2], [h * 0.04, 4]], false, 6), rgba('#fffbe8', 0.85), 1.6);
  // the green cup it grows from
  for (const s of [-1, 1]) P.add(poly(cr([[0, 76], [s * 16, 70], [s * 26, 52], [s * 8, 60]], true, 5)), lin(0, 50, 0, 76, [[0, LEAF[1]], [1, LEAF[3]]]), true, { lc: LEAF[4], lw: 1.5 });
  P.add(ell(0, 70, 15, 8), lin(-15, 0, 15, 0, [[0, STEM[1]], [1, STEM[3]]]), true, { lc: INKG, lw: 1.5 });
}, O);
// any flower's stem, `h` tall from its foot (0, 0) up, leaning `lean` at its middle, `n` small leaves on it
export const stem = (h, lean, w0, w1, n = 1) => piece(`pm:stem:${h}:${lean}:${w0}:${w1}:${n}`, [-64 - Math.abs(lean), -h - 6, 64 + Math.abs(lean), 10], (P) => {
  const xAt = (u) => lean * Math.sin(Math.PI * Math.min(1, u * 1.05)) * 0.9;
  const line = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => [xAt(u), -h * u + (u === 0 ? 1 : 0)]);
  for (let k = 0; k < n; k++) {
    const s = k % 2 ? 1 : -1;
    const u = 0.22 + k * 0.2;
    petal(P, xAt(u), -h * u, s > 0 ? -0.7 : Math.PI + 0.7, 48, 18, LEAF, { curl: s * 0.14, veins: 1 });
  }
  // fine soft hairs, only where the light catches them
  for (let k = 1; k < h / 9; k++) {
    const u = (k * 9) / h;
    const x = xAt(u) - lerp(w0, w1, u) / 2;
    P.stroke([[x + 1, -h * u], [x - 4, -h * u - 3]], rgba(STEM[2], 0.75), 0.9);
  }
  stalk(P, line, w0, w1);
}, OG);

// ---------- the Sleeper's leaves: seen a little from above, you walk along the middle rib ----------
export const bigLeaf = (len, hole = null) => piece(`pm:leaf:${len}:${hole}`, [-14, -22, len + 46, 66], (P) => {
  const L = len;
  const near = [[L + 8, 18], [L * 0.86, 30], [L * 0.76, 27], [L * 0.62, 37], [L * 0.5, 32], [L * 0.36, 38], [L * 0.24, 30], [L * 0.12, 26], [0, 12]];
  const far = [[-4, 2], [L * 0.1, -8], [L * 0.28, -13], [L * 0.4, -11], [L * 0.56, -14], [L * 0.72, -11], [L * 0.88, -9], [L + 8, -3]];
  // the underside, curling back into the shade
  const under = poly(cr([[0, 10], [L * 0.14, 34], [L * 0.36, 50], [L * 0.6, 49], [L * 0.8, 40], [L + 6, 26], [L * 0.8, 14], [L * 0.3, 14]], true, 7));
  P.add(under, lin(0, 14, 0, 52, [[0, LEAF[3]], [1, LEAF[4]]]), true, { lc: INKG });
  for (let k = 1; k < 9; k++) P.stroke([[L * k * 0.1, 22], [L * (k * 0.1 + 0.05), 48]], rgba(LEAF[2], 0.35), 1.2, { clip: under });
  // its face
  const top = poly(cr([...far, [L + 30, 8], [L + 38, 34], [L + 22, 22], ...near], true, 6));
  P.add(top, lin(0, -14, 0, 38, [[0, LEAF[0]], [0.3, LEAF[1]], [0.62, LEAF[2]], [1, mixHex(LEAF[2], LEAF[3], 0.75)]]), true, { lc: INKG });
  for (let k = 0; k < 10; k++) {
    const x = L * (0.04 + k * 0.095);
    P.stroke(cr([[x, 2], [x + 14, -6], [x + 30, -13]], false, 4), rgba(LEAF[3], 0.4), 1.3, { clip: top });
    P.stroke(cr([[x, 3], [x + 18, 16], [x + 42, 38]], false, 4), rgba(LEAF[3], 0.45), 1.5, { clip: top });
    P.stroke(cr([[x + 1, 4], [x + 20, 17], [x + 44, 39]], false, 4), rgba(LEAF[0], 0.4), 0.8, { clip: top });
    P.glow(top, x + 34, 15, 15, LEAF[0], 0.34);
  }
  P.stroke(cr([[-6, 5], [L * 0.3, 3], [L * 0.7, 2], [L + 12, 4], [L + 34, 26]], false, 7), LEAF[3], 4.4, { clip: top });
  P.stroke(cr([[-6, 4], [L * 0.3, 2], [L * 0.7, 1], [L + 12, 3], [L + 33, 24]], false, 7), LEAF[0], 2.4, { clip: top });
  P.stroke(cr(near.slice(0, 8).map(([x, y]) => [x, y - 1.6]), false, 6), rgba(LEAF[0], 0.6), 1.3, { clip: top });
  // the hole the bees nibbled, dark, its rim bitten in little scallops
  if (hole != null) {
    const rim = [];
    for (let k = 0; k < 22; k++) rim.push([hole + Math.cos((k / 22) * TAU) * (21 + (k % 2) * 3), 5 + Math.sin((k / 22) * TAU) * (7 + (k % 2) * 1.4)]);
    P.add(poly(cr(rim, true, 4)), lin(0, -3, 0, 13, [[0, '#8a4a20'], [1, '#f8b040']]), true, { lc: LEAF[4], lw: 1.6 });
    P.stroke(cr([[hole - 20, 8], [hole, 13], [hole + 20, 8]], false, 5), rgba(LEAF[0], 0.9), 1.4);
  }
  // drops of dew that never blew off
  for (let k = 0; k < 3; k++) {
    const x = L * (0.2 + 0.28 * k + 0.1 * hash(k + L));
    if (hole != null && Math.abs(x - hole) < 34) continue;
    const y = 13 + 6 * hash(k + 3);
    const r = 3.4 + 2 * hash(k + L);
    P.detail(ell(x + 1.5, y + r * 0.7, r * 1.1, r * 0.5), rgba(LEAF[4], 0.4), { blur: 0.8 });
    P.detail(ell(x, y, r, r * 0.82), rad(x, y, r, [[0, rgba('#ffffff', 0.5)], [0.75, rgba('#d8ffe8', 0.6)], [1, rgba('#4ca078', 0.75)]]));
    P.detail(ell(x - r * 0.3, y - r * 0.3, r * 0.26, r * 0.2), '#ffffff');
  }
}, OG);

// ---------- the foxglove ----------
const FOX = ['#ffe0f4', '#f8a4dc', '#dc68c0', '#a03c9c', '#5c2464'];
// a bell lying out from the stem, `len` of it to stand on, its freckled mouth turned a little to us
export const bell = (len, stemAt) => piece(`pm:bell:${len}:${stemAt}`, [-stemAt - 6, -14, len + 34, 92], (P) => {
  const L = len;
  const st = cr([[-stemAt, 22], [-stemAt * 0.7, 8], [-8, 10]], false, 6);
  P.stroke(st, INKG, 9.4);
  P.stroke(st, STEM[2], 6.4);
  P.stroke(st.map(([x, y]) => [x, y - 1.6]), STEM[0], 1.6);
  const b = poly(cr([[-8, 2], [8, -1], [L * 0.4, 0], [L * 0.8, 0], [L + 4, -5], [L + 12, 8], [L + 6, 50], [L - 8, 78], [L - 22, 72], [L * 0.52, 58], [L * 0.2, 44], [-6, 24], [-12, 12]], true, 7));
  P.add(b, lin(0, -4, 0, 78, [[0, FOX[0]], [0.16, FOX[1]], [0.56, FOX[2]], [1, FOX[3]]]), true, { lc: FOX[4] });
  for (let k = 1; k < 6; k++) P.stroke(cr([[-4, 4 + k * 4], [L * 0.45, k * 10], [L - 4, 2 + k * 13]], false, 6), rgba(FOX[3], 0.26), 1.2, { clip: b });
  P.glow(b, L * 0.62, 22, 36, FOX[0], 0.6);
  P.stroke(cr([[4, 2], [L * 0.4, 3], [L * 0.8, 3], [L + 2, -1]], false, 6), rgba('#ffffff', 0.85), 1.8, { clip: b });
  // the mouth
  const m = poly(cr([[L + 4, -5], [L + 16, 2], [L + 21, 24], [L + 17, 54], [L + 4, 80], [L - 9, 79], [L - 8, 58], [L - 3, 24], [L - 1, 4]], true, 7));
  P.add(m, lin(0, -4, 0, 80, [[0, '#8c2c84'], [0.35, '#c864b4'], [0.7, '#ffcfe8'], [1, '#fff4f6']]), true, { lc: FOX[4] });
  for (const [x, y, r] of [[10, 34, 1.6], [5, 42, 2.1], [12, 46, 1.8], [3, 53, 2.5], [10, 58, 2.2], [0, 65, 2.4], [5, 72, 1.9]]) {
    P.detail(ell(L + x, y, r + 1.1, (r + 1.1) * 1.3), '#ffffff', { clip: m });
    P.detail(ell(L + x, y, r * 0.8, r * 1.1), '#8c2070', { clip: m });
  }
  P.stroke(cr([[L + 5, -3], [L + 15, 4], [L + 19, 24], [L + 15, 54], [L + 3, 78]], false, 6), rgba('#ffffff', 0.7), 1.3, { clip: m });
  // the green star it hangs from
  for (const [x, y, a] of [[-10, 4, -0.5], [-8, 14, 0.1], [-10, 22, 0.6]]) petal(P, x, y, a, 28, 10, LEAF, { veins: 1, lw: 1.4 });
  P.add(ell(-11, 13, 8, 12), lin(-18, 0, 0, 0, [[0, STEM[0]], [1, STEM[3]]]), true, { lc: INKG, lw: 1.5 });
}, { out: FOX[4], lw: 1.8 });
// its tip: the buds not open yet, smaller and smaller, from (0, 0) at the deck up to its point
export const foxTip = (h) => piece(`pm:foxtip:${h}`, [-40, -h - 14, 40, 12], (P) => {
  stalk(P, [[0, 6], [2, -h * 0.5], [6, -h]], 12, 5);
  for (let k = 0; k < 11; k++) {
    const u = k / 11;
    const y = -h * (0.14 + u * 0.82);
    const s = k % 2 ? 1 : -1;
    const l = lerp(27, 8, u);
    petal(P, 2 + s * 3, y, s > 0 ? 0.55 : Math.PI - 0.55, l, l * 0.56, k > 6 ? LEAF : FOX, { veins: k > 6 ? 0 : 2, curl: s * 0.12, lw: 1.3 });
    P.add(ell(2 + s * 4, y, 4 - u * 2, 3.4 - u * 1.4), STEM[2], true, { lc: INKG, lw: 1.1 });
  }
  P.add(ell(6, -h - 2, 4, 6), STEM[1], true, { lc: INKG, lw: 1.2 });
}, OG);
// the deck the villagers lashed round it: split twigs, `w` wide, its middle at x 0, twig legs down to the stem
const BARK = '#4a2a30';
export const deck = (w) => piece(`pm:deck:${w}`, [-w / 2 - 12, -10, w / 2 + 12, 76], (P) => {
  const h = w / 2;
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * (h - 26), 12], [s * h * 0.4, 34], [s * 7, 60]], () => 6, { n: 6 })), lin(0, 10, 0, 62, [[0, TWIG[1]], [1, TWIG[3]]]), true, { lc: BARK });
    P.stroke([[s * (h - 30), 12], [s * h * 0.4, 32], [s * 9, 56]], rgba(TWIG[0], 0.6), 1.2);
  }
  P.add(poly(ribbon([[-h + 6, 13], [0, 14], [h - 6, 13]], () => 6, { n: 4 })), TWIG[2], true, { lc: BARK });
  const n = Math.round(w / 13);
  for (let k = 0; k < n; k++) {
    const x = -h + (k + 0.5) * (w / n);
    const q = poly(cr([[x - 6.2, -1], [x, -2], [x + 6.2, -1], [x + 6, 10 + hash(k) * 3], [x, 12 + hash(k + 2) * 3], [x - 6, 10 + hash(k + 4) * 3]], true, 4));
    P.add(q, lin(0, -2, 0, 13, [[0, TWIG[0]], [0.35, mixHex(TWIG[0], TWIG[1], 0.4 + 0.5 * hash(k + 9))], [1, TWIG[2]]]), true, { lc: '#5a3434', lw: 1.3 });
    P.stroke([[x - 2, 2], [x - 1.6, 9]], rgba(TWIG[3], 0.4), 0.8);
  }
  for (const x of [-h + 18, h - 18, -9, 9]) for (const d of [-2, 0.6, 3.2]) P.stroke([[x + d, -2], [x + d + 1, 14]], '#f8ecc8', 1.6);
  // where the legs are tied to the stem
  for (let k = 0; k < 4; k++) P.stroke(cr([[-11, 54 + k * 3.2], [0, 57 + k * 3.2], [11, 54 + k * 3.2]], false, 4), k % 2 ? '#e8d4a4' : '#f8ecc8', 2.4);
}, { out: BARK, lw: 1.7 });

// ---------- the Sleeper ----------
const S = ['#fff0d8', '#ffc0b4', '#fc84a0', '#d4508c', '#742858'];
// her stem, along the line the map gives it (its foot at (0, 0))
export const sleeperStem = (line, key) => piece(`pm:sleeperstem:${key}`, [Math.min(...line.map((p) => p[0])) - 24, Math.min(...line.map((p) => p[1])) - 20, Math.max(...line.map((p) => p[0])) + 24, 14], (P) => {
  stalk(P, line, 34, 17, { lw: 2, joints: [0.13, 0.27, 0.4, 0.53] });
}, OG);
// a ring of her petals: `n` of them, `r` long
export const ring = (n, r0, r, tone, off) => piece(`pm:ring:${n}:${r}:${off}`, [-r - 14, -r - 8, r + 14, r + 14], (P) => {
  const order = [...Array(n).keys()].sort((a, b) => Math.sin(((a + off) / n) * TAU) - Math.sin(((b + off) / n) * TAU));
  for (const k of order) {
    const a = ((k + off) / n) * TAU;
    const down = Math.sin(a);
    // (her head hangs toward us: the petals above are foreshortened, the ones below hang long)
    const l = r * (down < 0 ? 1 + 0.18 * down : 1 + 0.02 * down) * (0.93 + 0.08 * hash(k * 2.1 + n));
    petal(P, Math.cos(a) * r0, Math.sin(a) * r0 * 0.94, a, l - r0, r * 0.42, S, { tone, veins: 3, curl: 0.1 * (hash(k + n) - 0.5) + 0.05 * Math.cos(a), lw: 1.7, notch: 0.05 });
  }
}, { out: S[4], lw: 1.8 });
export const face = () => piece('pm:face', [-56, -54, 56, 56], (P) => {
  P.add(ell(0, 0, 50, 47), rad(-10, -14, 66, [[0, '#fff0a0'], [0.5, '#ffd04c'], [0.85, '#f49c34'], [1, '#c86428']]), true, { lc: '#743418', lw: 2 });
  // the seeds round the edge, set in turning rows; the middle smooth and soft
  for (let k = 0; k < 130; k++) {
    const a = k * 2.39996;
    const r = 30 + (k / 130) * 18;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * 0.94;
    const s = 1.6 + 0.9 * ((r - 30) / 18);
    P.detail(ell(x + 0.6, y + 1, s * 1.15, s), rgba('#a84c1c', 0.6));
    P.detail(ell(x, y, s, s * 0.86), mixHex('#ffe888', '#f08c2c', hash(k) * 0.5 + (y > 0 ? 0.35 : 0)));
  }
  P.detail(ell(0, 1, 33, 29), rad(-6, -8, 36, [[0, rgba('#fff8c0', 0.95)], [0.7, rgba('#ffe078', 0.8)], [1, rgba('#ffd060', 0)]]));
  P.detail(ell(-17, 9, 8.5, 5.4), rgba('#ff7c70', 0.5), { blur: 1.6 });
  P.detail(ell(19, 9, 7.6, 5.4), rgba('#ff7c70', 0.5), { blur: 1.6 });
}, { out: '#743418', lw: 2 });
const BROWN = '#6c3020';
// her eyes: shut | peek (one open a little) | open (awake, smiling) | tight (about to sneeze)
export const eyes = (k) => piece(`pm:eyes:${k}`, [-30, -24, 34, 14], (P) => {
  const shut = (x, w, s, d = 4.6) => {
    P.stroke(cr([[x - w, -2], [x - w * 0.4, -2 + d], [x + w * 0.4, -2 + d], [x + w, -2]], false, 6), BROWN, 2.2);
    for (const u of [0, 0.55, 1.05]) P.stroke([[x + s * w * (1 - u * 0.6), -1 + u * 2.6], [x + s * (w + 4.2 - u * 4.6), 2.4 + u * 3.2]], BROWN, 1.5);
  };
  const open = (x, h) => {
    const e = ell(x, -1, 7, h);
    P.detail(ell(x, -1, 8.2, h + 1.2), BROWN);
    P.detail(e, lin(0, -h, 0, h, [[0, '#4a2048'], [0.6, '#a04078'], [1, '#ff9cb0']]));
    P.detail(ell(x - 2, -1 - h * 0.42, 2.6, Math.min(3, h * 0.36)), '#ffffff', { clip: e });
    P.detail(ell(x + 2.6, -1 + h * 0.4, 1.3, 1.2), '#ffffff', { clip: e });
  };
  if (k === 'shut') {
    shut(-14, 8, -1);
    shut(16, 7.4, 1);
  } else if (k === 'peek') {
    shut(-14, 8, -1);
    open(16, 4.6);
    P.stroke(cr([[8, -4], [16, -8], [25, -3]], false, 6), BROWN, 2.4);
    P.stroke([[24, -4], [29, -7]], BROWN, 1.6);
  } else if (k === 'open') for (const [x, s] of [[-14, -1], [16, 1]]) {
    open(x, 9);
    P.stroke(cr([[x - 8, -4.4], [x - 5, -9.6], [x, -11.6], [x + 5, -9.6], [x + 8, -4.4]], false, 6), BROWN, 2.2);
    for (const u of [0, 1]) P.stroke([[x + s * (7.4 - u * 2), -5.4 - u * 3], [x + s * (11.4 - u * 2.4), -7.4 - u * 4.6]], BROWN, 1.4);
    P.stroke(cr([[x - 5, -17.4], [x, -19.4], [x + 5, -17.4]], false, 4), rgba(BROWN, 0.6), 1.6);
  } else for (const [x, s] of [[-14, 1], [16, -1]]) P.stroke([[x - s * 7, -7], [x + s * 5, -1], [x - s * 7, 4]], BROWN, 2.4);
}, { lw: 0.01 });
export const mouth = (k) => piece(`pm:mouth:${k}`, [-14, -12, 14, 14], (P) => {
  if (k === 'smile') {
    const m = poly(cr([[-8, -2], [0, 0.4], [8, -2], [5, 6.4], [0, 8], [-5, 6.4]], true, 6));
    P.add(m, '#a43c48', true, { lc: BROWN, lw: 1.8 });
    P.detail(ell(0, 7, 4.4, 2.6), '#ff9090', { clip: m });
  } else if (k === 'shut') P.stroke(cr([[-4.6, -1], [-2, 1.6], [0, 0], [2, 1.6], [4.6, -1]], false, 5), BROWN, 1.9);
  else {
    const r = { small: 2.6, round: 4.6, wide: 8 }[k];
    const m = ell(0, 1, r, r * 1.12);
    P.add(m, '#a43c48', true, { lc: BROWN, lw: 1.8 });
    if (k !== 'small') P.detail(ell(0, 1 + r * 0.8, r * 0.7, r * 0.5), '#ff9090', { clip: m });
  }
}, { lw: 1.8, out: BROWN });
// the forked twig under her neck (`h` tall, leaning `dx` at the top), her neck tied into the fork with grass
export const crutch = (h, dx) => piece(`pm:crutch:${h}:${dx}`, [Math.min(0, dx) - 26, -h - 28, Math.max(0, dx) + 26, 10], (P) => {
  const bark = lin(-8, 0, 60, 0, [[0, TWIG[1]], [1, TWIG[2]]]);
  const line = [[0, 1], [dx * 0.26, -h * 0.34], [dx * 0.6, -h * 0.66], [dx, -h]];
  for (const s of [-1, 1]) P.add(poly(ribbon([[dx, -h + 6], [dx + s * 9, -h - 4], [dx + s * 13, -h - 20]], (u) => 7 - u * 1.6, { n: 6 })), bark, true, { lc: BARK });
  const b = poly(ribbon(line, (u) => 11 - u * 2.6, { n: 10 }));
  P.add(b, bark, true, { lc: BARK });
  for (let k = 0; k < h / 16; k++) {
    const u = (k * 16) / h;
    const x = lerp(0, dx, u) + (hash(k) - 0.5) * 5;
    P.stroke([[x, -u * h], [x + 1 + hash(k + 3) * 2, -u * h - 7 - hash(k + 8) * 6]], rgba(TWIG[3], 0.5), 1, { clip: b });
  }
  for (const u of [0.3, 0.58]) P.add(poly(cr([[lerp(0, dx, u) + 3, -u * h - 4], [lerp(0, dx, u) + 11, -u * h - 12], [lerp(0, dx, u) + 12, -u * h - 8], [lerp(0, dx, u) + 4, -u * h + 4]], true, 4)), TWIG[1], true, { lc: BARK, lw: 1.4 });
}, { out: BARK, lw: 1.8 });
export const tie = () => piece('pm:tie', [-20, -14, 20, 16], (P) => {
  for (let k = 0; k < 4; k++) P.stroke(cr([[-13, -5 + k * 3.4], [0, -2 + k * 3.4], [13, -6 + k * 3.4]], false, 4), k % 2 ? '#f0f4b0' : '#cfe08a', 3);
  P.stroke(cr([[2, 6], [9, 10], [13, 8]], false, 4), '#cfe08a', 2);
}, { lw: 1 });

// ---------- the hive ----------
export const hive = (h) => piece(`pm:hive:${h}`, [-58, -14, 58, h + 10], (P) => {
  const C = HONEY;
  const B = (u) => 16 + 34 * Math.sin(Math.PI * (0.16 + u * 0.8)) ** 0.8;
  const n = 6;
  // (the wax they stuck it up with, spread out over the leaf's underside)
  P.add(poly(cr([[-34, -8], [-18, -11], [0, -9], [20, -12], [36, -8], [30, 2], [22, 12], [-20, 12], [-30, 2]], true, 6)), lin(0, -12, 0, 12, [[0, C[1]], [1, C[2]]]), true, { lc: C[4] });
  const body = [];
  for (let k = 0; k <= 24; k++) body.push([B(k / 24) + 1.6 * Math.abs(Math.sin((k / 24) * n * Math.PI)), (k / 24) * h]);
  const b = poly([...body, ...body.slice().reverse().map(([x, y]) => [-x, y])]);
  P.add(b, lin(-46, 0, 50, 0, [[0, C[1]], [0.3, C[0]], [0.62, C[2]], [1, C[3]]]), true, { lc: C[4], lw: 2 });
  // rolls of pressed wax, each with rows of little cells
  for (let k = 1; k < n; k++) {
    const y = (k / n) * h;
    P.stroke(cr([[-B(k / n) - 3, y - 2], [0, y + 5], [B(k / n) + 3, y - 2]], false, 8), rgba(C[4], 0.5), 2.2, { clip: b });
    P.stroke(cr([[-B(k / n) - 3, y + 1], [0, y + 8], [B(k / n) + 3, y + 1]], false, 8), rgba(C[0], 0.75), 1.6, { clip: b });
  }
  for (let r = 0; r < n; r++) for (let k = -4; k <= 4; k++) {
    const x = k * 10 + (r % 2) * 5;
    const y = ((r + 0.5) / n) * h + 4 - (x * x) / 560;
    if (Math.abs(x) > B((r + 0.5) / n) - 7 || hash(r * 9 + k + 60) < 0.34) continue;
    const hex = (dx, dy) => poly([0, 1, 2, 3, 4, 5].map((q) => [x + dx + Math.cos((q / 6) * TAU + 0.52) * 3.4, y + dy + Math.sin((q / 6) * TAU + 0.52) * 3.4]));
    P.detail(hex(0, 0), rgba(C[4], 0.42));
    P.detail(hex(0.3, 1), hash(r * 5 + k) > 0.5 ? C[2] : C[1]);
  }
  // the door, a warm light deep inside
  P.add(ell(2, h * 0.56, 12, 11), rad(2, h * 0.6, 13, [[0, '#ffc040'], [0.5, '#a04c18'], [1, '#54201c']]), true, { lc: C[4], lw: 1.6 });
  P.stroke(cr([[-9, h * 0.56 + 6], [2, h * 0.56 + 12], [13, h * 0.56 + 6]], false, 5), C[0], 2.2);
  // honey run out from under the door and over the rolls
  const run = poly(cr([[-6, h * 0.56 + 10], [10, h * 0.56 + 10], [9, h * 0.8], [6, h * 0.94], [4, h * 0.8], [1, h * 0.84], [-1, h * 0.76], [-5, h * 0.78]], true, 5));
  P.detail(run, lin(0, h * 0.6, 0, h, [[0, '#ffb428'], [1, '#ffdf6a']]), { stroke: rgba(C[3], 0.8), slw: 1 });
  P.stroke([[-2.6, h * 0.56 + 13], [-2.2, h * 0.72]], rgba('#ffffff', 0.85), 1.4);
}, { out: HONEY[4], lw: 1.9 });

// ---------- the flowers you walk under ----------
const TULIPS = [['#fff0c8', '#ffc078', '#f8784c', '#c03c54', '#702040'], ROSE];
// a giant tulip's closed bud, its foot (the top of the stem) at (0, 0): the back petals, then the two in front, which
// part a crack when it peeks
export const tulipBack = (c) => piece(`pm:tulipback:${c}`, [-46, -100, 46, 10], (P) => {
  const C = TULIPS[c];
  petal(P, -8, 0, -Math.PI / 2 - 0.18, 90, 50, C, { tone: 0.3, veins: 2 });
  petal(P, 8, 0, -Math.PI / 2 + 0.18, 90, 50, C, { tone: 0.3, veins: 2 });
  petal(P, 0, 0, -Math.PI / 2, 92, 46, C, { tone: 0.12, veins: 3 });
}, O);
export const tulipSide = (c, s) => piece(`pm:tulipside:${c}:${s}`, [-48, -96, 48, 14], (P) => {
  const C = TULIPS[c];
  const p = poly(cr([[0, 4], [s * 24, -4], [s * 37, -32], [s * 31, -64], [s * 9, -88], [s * 2, -70], [-s * 7, -40], [-s * 8, -12]], true, 7));
  P.add(p, lin(0, -88, 0, 4, [[0, C[0]], [0.35, C[1]], [0.75, C[2]], [1, C[3]]]), true, { lc: C[4] });
  for (let k = 0; k < 5; k++) P.stroke(cr([[s * (2 + k * 3), 0], [s * (2 + k * 8), -36], [s * (6 + k * 3), -80]], false, 6), rgba(C[3], 0.25), 1.2, { clip: p });
  P.glow(p, s * 20, -52, 28, C[0], 0.6);
  P.band(p, cr([[s * 35, -30], [s * 29, -62], [s * 10, -85]], false, 6), 3, rgba('#ffffff', 0.5));
}, O);
// the bluebell's arched stem (`h` high, reaching `dx` over), and one bell hanging from (0, 0)
const archLine = (h, dx) => [[0, 6], [-8, -h * 0.46], [6, -h * 0.84], [dx * 0.42, -h], [dx * 0.8, -h * 0.9], [dx, -h * 0.72]];
export const arch = (h, dx) => piece(`pm:arch:${h}:${dx}`, [-70, -h - 14, dx + 24, 12], (P) => {
  for (const [a, l] of [[-1.9, 96], [-2.3, 70]]) petal(P, -2, 4, a, l, 15, LEAF, { curl: -0.16, veins: 1 });
  stalk(P, archLine(h, dx), 13, 4);
}, OG);
// (where the bells hang from: points along the arch)
export const hang = (h, dx) => {
  const l = cr(archLine(h, dx), false, 8);
  return [0.6, 0.7, 0.8, 0.9, 1].map((u) => l[Math.round(u * (l.length - 1))]);
};
const BLUE = ['#eaf0ff', '#a8b8ff', '#7c80ec', '#5450b8', '#2c2c70'];
export const blueBell = () => piece('pm:bluebell', [-22, -4, 22, 48], (P) => {
  P.stroke([[0, 0], [0, 9]], INKG, 4.6);
  P.stroke([[0, 0], [0, 9]], STEM[2], 2.6);
  const b = poly(cr([[-5, 7], [5, 7], [11, 16], [11, 28], [18, 40], [10, 37], [6, 43], [0, 37], [-6, 43], [-10, 37], [-18, 40], [-11, 28], [-11, 16]], true, 5));
  P.add(b, lin(-12, 8, 12, 40, [[0, BLUE[0]], [0.4, BLUE[1]], [1, BLUE[2]]]), true, { lc: BLUE[4], lw: 1.5 });
  for (const x of [-5, 0, 5]) P.stroke(cr([[x * 0.5, 10], [x, 24], [x * 1.6, 38]], false, 4), rgba(BLUE[3], 0.4), 1, { clip: b });
  P.stroke(cr([[-7, 14], [-8, 26], [-12, 36]], false, 4), rgba('#ffffff', 0.7), 1.6, { clip: b });
  P.add(ell(0, 8, 6.4, 3.4), STEM[2], true, { lc: INKG, lw: 1.2 });
}, { out: BLUE[4], lw: 1.5 });

// ---------- dandelion clocks ----------
// one seed about its own seed-end (0, 0), its parasol up
export const seed = (s) => piece(`pm:seed:${s}`, [-14 * s, -25 * s, 14 * s, 5 * s], (P) => {
  P.stroke([[0, 0], [0, -15 * s]], '#c89868', s);
  P.detail(ell(0, 0, 1.4 * s, 2.8 * s), '#8c5438');
  for (let k = -4; k <= 4; k++) P.stroke(cr([[0, -15 * s], [k * 1.6 * s, -19 * s], [k * 2.7 * s, -(22 - Math.abs(k) * 0.9) * s]], false, 3), 'rgba(255,255,250,0.95)', 0.9 * s);
}, { lw: 0.01 });
export const globe = (r) => piece(`pm:globe:${r}`, [-r - 8, -r - 8, r + 8, r + 8], (P) => {
  P.detail(ell(0, 0, r, r), rad(-r * 0.2, -r * 0.24, r * 1.2, [[0, rgba('#fffdf0', 0.5)], [0.7, rgba('#ffeccc', 0.42)], [0.96, rgba('#ffd8b0', 0.6)], [1, rgba('#ffffff', 0)]]));
  for (let k = 0; k < 92; k++) {
    const z = 1 - (2 * (k + 0.5)) / 92;
    const a = k * 2.39996;
    const q = Math.sqrt(1 - z * z);
    const [x, y] = [Math.cos(a) * q, Math.sin(a) * q];
    const R = r * 0.84;
    P.stroke([[x * 5, y * 5], [x * R, y * R]], rgba(z > 0 ? '#c48c60' : '#dcb48c', z > 0 ? 0.55 : 0.3), 0.8);
    const an = Math.atan2(y, x);
    for (let j = -3; j <= 3; j++) P.stroke([[x * R, y * R], [x * R + Math.cos(an + j * 0.44) * r * 0.2 * (0.5 + q * 0.5) - z * j * 0.6, y * R + Math.sin(an + j * 0.44) * r * 0.2 * (0.5 + q * 0.5) - z * Math.abs(j) * 0.8]], rgba('#ffffff', z > 0 ? 0.95 : 0.6), 0.9);
  }
  P.add(ell(0, 0, 8, 7.4), rad(-2, -3, 10, [[0, '#f0d898'], [1, '#a87048']]), true, { lc: '#70443c', lw: 1.3 });
}, { lw: 0.01 });

// ---------- lamps, the bush, vines, the lily pad ----------
// a snowdrop bowing over, its bell a lamp: foot at (0, 0); the bell hangs at LAMP_BELL
export const LAMP_BELL = [13, -44];
export const lampStem = () => piece('pm:lampstem', [-28, -66, 26, 10], (P) => {
  for (const [a, l] of [[-1.1, 34], [-2.2, 34]]) petal(P, 0, 4, a, l, 8, LEAF, { veins: 1, lw: 1.3, curl: a < -1.6 ? -0.2 : 0.2 });
  stalk(P, [[0, 5], [-3, -28], [0, -52], [8, -59], [13, -50], [13, -43]], 5.4, 3, { lw: 1.5 });
}, OG);
export const lampBell = () => piece('pm:lampbell', [-15, -5, 15, 28], (P) => {
  P.add(ell(0, 1, 4, 3.4), STEM[2], true, { lc: INKG, lw: 1.2 });
  for (const s of [-1, 1]) petal(P, s * 1.5, 3, Math.PI / 2 - s * 0.36, 20, 11, CREAM, { veins: 1, lw: 1.4 });
  petal(P, 0, 3, Math.PI / 2, 21, 11, CREAM, { veins: 1, lw: 1.4 });
  P.stroke(cr([[-3, 20], [0, 17.6], [3, 20]], false, 4), '#88c46c', 1.6);
}, { out: CREAM[4], lw: 1.4 });
// clover heads and leaves heaped round: a soft bush you can't see behind
export const bush = () => piece('pm:bush', [-48, -52, 48, 12], (P) => {
  const ball = (x, y, r, t) => P.add(ell(x, y, r, r * 0.9), rad(x - r * 0.3, y - r * 0.5, r * 1.5, [[0, LEAF[0]], [0.35, LEAF[1]], [0.75, mixHex(LEAF[2], LEAF[3], t)], [1, LEAF[4]]]), true, { lc: INKG });
  ball(-21, -14, 19, 0.5);
  ball(21, -13, 19, 0.6);
  ball(0, -25, 22, 0.2);
  P.detail(poly(cr([[-38, 6], [-34, -8], [0, -12], [34, -8], [38, 6]], true, 5)), rgba(LEAF[3], 0.65), { blur: 3 });
  const leaf3 = (x, y, r, a) => { for (let k = 0; k < 3; k++) petal(P, x, y, a + (k / 3) * TAU, r, r * 0.92, LEAF, { veins: 1, lw: 1, notch: 0.12 }); };
  for (const [x, y, r, a] of [[-26, -18, 9, 0.2], [-9, -32, 9, 1], [11, -22, 10, 0.5], [28, -14, 9, 1.4], [-14, -10, 10, 0.9], [6, -5, 9, 0.1], [-32, -2, 8, 0.6], [24, 0, 9, 0.3]]) leaf3(x, y, r, a);
  for (const [x, y, r] of [[-20, -32, 7], [15, -38, 7.4], [32, -24, 6], [0, -15, 6.6]]) {
    for (let k = 0; k < 13; k++) petal(P, x, y, (k / 13) * TAU + r, r + 1.4 * hash(k + r), 3.4, ROSE, { veins: 0, lw: 0.9 });
    P.detail(ell(x, y, r * 0.45, r * 0.4), rgba(ROSE[3], 0.55), { blur: 0.8 });
  }
}, OG);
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
    P.stroke(curl, INKG, 2.8);
    P.stroke(curl, STEM[1], 1.5);
  }
  stalk(P, line, 6.4, 5.4, { lw: 1.5 });
}, OG);
// the great lily pad, its rim turned up, its notch toward us; a lily open beside where you fish
export const pad = (w) => piece(`pm:pad:${w}`, [-w / 2 - 20, -12, w / 2 + 22, 22], (P) => {
  const h = w / 2 + 14;
  P.add(poly(cr([[-h, 2], [-h + 4, 10], [-h * 0.5, 16], [0, 17.6], [h * 0.5, 16], [h - 4, 10], [h, 2], [0, 8]], true, 7)), lin(0, 0, 0, 18, [[0, '#3c9470'], [1, '#1f5c58']]), true, { lc: '#1c4c4c' });
  const top = poly(cr([[-h, 0], [-h * 0.7, -5.6], [0, -8], [h * 0.7, -5.6], [h, 0], [h * 0.62, 8.4], [h * 0.22, 10.6], [h * 0.06, 1.6], [-h * 0.04, 10.8], [-h * 0.62, 8.4]], true, 7));
  P.add(top, lin(-h, 0, h, 0, [[0, '#d8f49c'], [0.4, '#8cd08c'], [1, '#4ca484']]), true, { lc: '#1c5c50' });
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * TAU + 1.8;
    P.stroke([[h * 0.02, 0], [Math.cos(a) * h, Math.sin(a) * 10]], rgba('#f0ffc0', 0.45), 1, { clip: top });
  }
  P.stroke(cr([[-h + 2, 0], [-h * 0.7, -4.6], [0, -7], [h * 0.7, -4.6], [h - 2, 0]], false, 7), rgba('#ffffe0', 0.8), 1.3);
}, { out: '#1c5c50', lw: 1.7 });
export const lily = () => piece('pm:lily', [-28, -28, 28, 12], (P) => {
  for (const [a, l, t] of [[-2.9, 20, 0.2], [-0.24, 20, 0.2], [-2.5, 22, 0.1], [-0.64, 22, 0.1], [-2.06, 23, 0], [-1.08, 23, 0], [-1.57, 24, 0]]) petal(P, 0, 3, a, l, 10, CREAM, { veins: 1, tone: t, lw: 1.3 });
  for (const [a, l] of [[-2.7, 15], [-0.44, 15], [-2.1, 14], [-1.04, 14], [-1.57, 13]]) petal(P, 0, 5, a, l, 9, ROSE, { veins: 1, lw: 1.2 });
  P.detail(ell(0, -1, 4.6, 3), HONEY[1]);
}, { out: CREAM[4], lw: 1.3 });
