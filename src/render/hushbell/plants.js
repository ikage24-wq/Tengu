// The Whispering Glade's flowers, each painted once (bossart/kit.js pieces): the whisperers and their trumpets, the fern
// you walk out on, the stalk with three bells, the ear, the Go-Between, the puddle kids' parasols, bluebells, climbs.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, smooth, INK, BLUE, GREEN, PLUM, CREAM, ROSE, GOLD, APRI, LILAC, BUTTER, walk, curl, stem, leaf, bluebell, trumpet, word, petal } from './paint.js';

const O = { out: INK, lw: 2 };
const near0 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---------- bluebells ----------
// One stem of them, its foot at (0, 0), bowing over under its own bells. `k` which.
export const SPRIGS = 6;
export const sprig = (k) => piece(`gl:sprig:${k}`, [-26, -50, 30, 6], (P) => {
  const h = 27 + 4.2 * (k % 4) + 3 * hash(k);
  const d = k % 2 ? 1 : -1;
  for (const [a, l] of [[-2.1, 18], [-1.05, 20], [-1.5, 15]]) leaf(P, 0, 2, l + 3 * hash(k + a), 4.6, a, { veins: false, lw: 1.3, bend: a < -1.5 ? -0.5 : 0.5 });
  const c = cr([[0, 2], [d * 1.5, -h * 0.5], [d * 6, -h * 0.92], [d * 14, -h * 0.94], [d * 19, -h * 0.76]], false, 8);
  P.stroke(c, INK, 3.6);
  P.stroke(c, GREEN[4], 2.2);
  P.stroke(c.map(([x, y]) => [x - 0.4, y - 0.4]), GREEN[2], 0.9);
  const C = [BLUE, LILAC, BLUE, BLUE.map((q, i) => mixHex(q, ['#ffffff', '#e6f0ff', '#b4ccff', '#80a0f0', '#4a5cb8', '#28306c'][i], 0.55)), BLUE, LILAC][k];
  for (const [u, s] of [[0.5, 0.8], [0.64, 0.92], [0.78, 1], [0.9, 0.94], [1, 0.8]]) { const q = c[Math.round(u * (c.length - 1))]; bluebell(P, q[0], q[1] + 1, 10.5 * s, { C, a: d * -0.12, lw: 1.1, stamens: false }); }
}, { ...O, lw: 1.3 });
// a low tuft, for in front of the feet
export const tuft = (k) => piece(`gl:tuft:${k}`, [-16, -16, 16, 4], (P) => {
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.36; leaf(P, (i - 2.5) * 1.8, 2, 8 + 5 * hash(k * 5 + i), 3, a, { veins: false, lw: 1, bend: (i - 2.5) * 0.14 }); }
  for (let i = 0; i < 2; i++) bluebell(P, -5 + i * 10 + k, -10 - 2 * hash(k + i), 7, { lw: 1, stamens: false, C: k % 2 ? LILAC : BLUE });
}, { ...O, lw: 1.1 });

// ---------- the whisperers ----------
export const KIND = {
  tall: { h: 92, l: 44, r: 19, C: LILAC, D: ROSE, n: 6, w: 7, neck: 4.5, lean: 8 },
  round: { h: 48, l: 36, r: 27, C: APRI, D: ROSE, n: 8, w: 10, neck: 8, lean: -4 },
  frill: { h: 66, l: 38, r: 25, C: CREAM, D: BLUE, n: 11, w: 8, neck: 5, lean: 6 },
  twins: { h: 56, l: 30, r: 16, C: BUTTER, D: APRI, n: 6, w: 6, neck: 4, lean: -12 },
  crier: { h: 62, l: 52, r: 34, C: ROSE, D: ROSE, n: 7, w: 10, neck: 7, lean: -6 },
};
// where the neck is, from the foot; `b` the second of the twins
export const neckOf = (art, b = false) => { const k = KIND[art]; return art === 'twins' ? (b ? [14, -k.h - 20] : [-13, -k.h]) : [k.lean, -k.h]; };
export const teller = (art) => piece(`gl:teller:${art}`, [-58, -120, 58, 8], (P) => {
  const k = KIND[art];
  const rise = (b) => { const [x, y] = neckOf(art, b); return cr([[b ? 5 : art === 'twins' ? -4 : 0, 4], [x * -0.5, y * 0.36], [x * 0.5, y * 0.74], [x, y]], false, 8); };
  // (the leaf it cups behind its ear comes from low on the stem)
  for (const [a, l, w, b] of [[-2.7, 44, 17, 0.7], [-0.44, 46, 18, -0.7], [-2.15, 30, 12, -0.5], [-0.98, 32, 12, 0.5]]) leaf(P, 0, 2, l * (k.h / 78) ** 0.5, w, a, { bend: b });
  for (const b of art === 'twins' ? [true, false] : [false]) {
    const c = rise(b);
    stem(P, c, k.w, k.w * 0.7, GREEN, { smoothed: true });
    const q = c[Math.round(c.length * 0.5)];
    const s = curl(q[0] + 2, q[1], 6.5, -0.3, b ? 1 : -1, 1.3, 16);
    P.stroke(s, INK, 3.8);
    P.stroke(s, GREEN[2], 2);
  }
}, O);
// its trumpet, pointing up from the neck; the crier's and the twins' are their own
export const horn = (art, b = false) => piece(`gl:horn:${art}:${b ? 1 : 0}`, [-50, -78, 50, 14], (P) => {
  const k = KIND[art];
  for (const d of [-1, 1]) leaf(P, 0, 2, 15 + k.neck, 8, -Math.PI / 2 + d * 0.95, { veins: false, bend: d * 0.7, lw: 1.5 });
  trumpet(P, k.l * (b ? 0.9 : 1), k.r * (b ? 0.94 : 1), { C: b ? ROSE : k.C, D: b ? LILAC : k.D, n: k.n, neck: k.neck, flare: art === 'frill' ? 1.5 : 1, seed: b ? 3 : 1 });
  P.add(smooth([[-k.neck * 1.3, -2], [0, -7], [k.neck * 1.3, -2], [k.neck * 0.8, 6], [-k.neck * 0.8, 6]]), GREEN[3], true, { lw: 1.6 });
  P.detail(ell(-k.neck * 0.4, -2, k.neck * 0.6, 1.8), rgba(GREEN[0], 0.7));
}, O);
// what it says, on a breath: [a petal-pale puff with the words of vine on it], its tail to the lower `d`
export const SAID = 9.5;
const wide = new Map();
export const said = (text, d = 1, loud = false) => {
  const size = loud ? 13 : SAID;
  const key = `gl:said:${text}:${d}:${loud ? 1 : 0}`;
  let W = wide.get(key);
  if (!W) wide.set(key, (W = Math.max(40, [...text].length * size * 0.82)));
  return piece(key, [-W / 2 - 40, -size - 24, W / 2 + 40, 34], (P) => {
    const h = size + 15;
    const n = 9;
    const top = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [(u - 0.5) * (W + 16), -size * 0.5 - h / 2 - 2.6 * Math.abs(Math.sin(u * Math.PI * 3)) + 1]; });
    const bot = Array.from({ length: n + 1 }, (_, i) => { const u = 1 - i / n; return [(u - 0.5) * (W + 12), -size * 0.5 + h / 2 + 2 * Math.abs(Math.sin(u * Math.PI * 2.5))]; });
    const tail = curl(d * W * 0.24, h / 2 - size * 0.5 + 3, 9, Math.PI / 2 + d * 0.3, -d, 0.95, 18);
    P.add(poly(ribbon(tail, (u) => 8 * (1 - 0.75 * u), { n: 1 })), CREAM[1], true, { lw: 1.6, lc: '#7a6cb8' });
    const b = P.add(smooth([...top, [W / 2 + 18, -size * 0.5], ...bot, [-W / 2 - 18, -size * 0.5]], 4), lin(0, -h, 0, h * 0.6, [[0, '#ffffff'], [0.6, '#fffaf0'], [1, loud ? '#ffd8cc' : '#e8dcff']]), true, { lw: 1.8, lc: '#7a6cb8' });
    P.detail(poly(ribbon(tail, (u) => 6 * (1 - 0.8 * u), { n: 1 })), CREAM[1], { clip: b });
    word(P, text, 0, 0, size, text.length, { flourish: false, C: loud ? [ROSE[1], ROSE[3], ROSE[4], INK] : undefined });
  }, { ...O, lw: 1.8 });
};

// ---------- the flower that whispers straight up ----------
export const upbase = () => piece('gl:upbase', [-64, -60, 64, 8], (P) => {
  for (const [a, l, w, b] of [[-2.85, 52, 20, 0.8], [-0.3, 54, 20, -0.8], [-2.3, 42, 16, -0.5], [-0.86, 42, 16, 0.5]]) leaf(P, 0, 2, l, w, a, { bend: b });
  P.add(smooth([[-17, 5], [-21, -12], [-12, -28], [0, -33], [12, -28], [21, -12], [17, 5]]), rad(-6, -16, 30, [[0, GREEN[1]], [0.6, GREEN[3]], [1, GREEN[4]]]), true);
  for (const d of [-0.6, 0, 0.6]) P.stroke(cr([[d * 22, 3], [d * 26, -14], [d * 10, -31]], false, 6), rgba(GREEN[0], 0.5), 1.3);
}, O);
export const uphorn = () => piece('gl:uphorn', [-56, -86, 56, 12], (P) => {
  trumpet(P, 58, 37, { C: BLUE.map((q, i) => mixHex(q, CREAM[Math.min(i, 4)], i < 3 ? 0.35 : 0)), D: GOLD.concat(GOLD[4]), n: 8, neck: 9, seed: 2 });
  for (const d of [-1, 1]) leaf(P, 0, 3, 24, 11, -Math.PI / 2 + d * 0.8, { veins: false, bend: d * 0.7 });
}, O);

// ---------- the fern ----------
// Leaflets down one rib of it, from (x, y) out along `a`
function pinna(P, x, y, l, a, C, o = {}) {
  const n = Math.max(4, Math.round(l / 4.6));
  const at = (u) => [x + Math.cos(a + 0.35 * u) * l * u, y + Math.sin(a + 0.35 * u) * l * u];
  const pts = Array.from({ length: n + 1 }, (_, i) => at(i / n));
  const R = l * (l > 30 ? 0.14 : 0.2);
  // (its own shadow on the one behind, so a row of them reads as leaves and not a wall)
  if (l > 16) P.detail(poly(ribbon(pts.map(([q, r]) => [q + 2.2, r + 1]), (u) => R * 2.5 * Math.sin(Math.PI * (0.12 + 0.86 * u)) + 1.5, { n: 1 })), rgba(C[3], 0.7), o);
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const s = R * Math.sin(Math.PI * (0.2 + 0.8 * u)) + 1.6;
    for (const d of [-1, 1]) { const t = a + 0.35 * u + d * 1.05; P.detail(ell(pts[i][0] + Math.cos(t) * s * 0.6, pts[i][1] + Math.sin(t) * s * 0.6, s * 0.8, s * 0.4, t), u < 0.3 ? (d * Math.cos(a) < 0 ? C[2] : mixHex(C[2], C[3], 0.6)) : d * Math.cos(a) < 0 ? C[1] : C[2], o); }
  }
  P.stroke(pts, rgba(C[3], 0.9), 1.1, o);
}
// `pts` its top line, from its own left end; its stalk comes up out of the floor `root` away from there
export const fern = (pts, root) => piece(`gl:fern:${pts.join(';')}`, [Math.min(...pts.map((p) => p[0])) - 70, Math.min(...pts.map((p) => p[1])) - 46, pts.at(-1)[0] + 12, Math.max(root[1], ...pts.map((p) => p[1])) + 72], (P) => {
  const down = pts.map(([x, y]) => [x, y + 6]);
  const c = cr([[root[0], root[1] + 8], [root[0] + 3, root[1] - 18], ...down], false, 10);
  const W = walk(c, 12);
  const len = W.at(-1)[4];
  const shape = (d) => Math.sin(Math.PI * clamp((d / len - 0.07) / 0.97, 0, 1)) ** 0.7;
  // the row behind stands up a little; the rows in front hang, the far ones first
  for (const [x, y, nx, , d] of W) if (d > 46) pinna(P, x, y - 2, 6 + 14 * shape(d), -Math.PI / 2 - 0.5 + nx * 0.4, [GREEN[2], GREEN[3], GREEN[3], GREEN[4]]);
  for (const [x, y, nx, , d] of W) if (d > 40) pinna(P, x + 5, y + 3, 12 + 46 * shape(d), Math.PI / 2 + 0.34 + nx * 0.5, [GREEN[3], GREEN[4], GREEN[4], GREEN[5]]);
  for (const [x, y, nx, , d] of W) if (d > 46) pinna(P, x, y + 3, 10 + 42 * shape(d), Math.PI / 2 - 0.16 + nx * 0.5, GREEN);
  const b = P.add(poly(ribbon(c, (u) => 17 - 6 * u, { n: 1 })), lin(0, 0, 0, 90, [[0, GREEN[2]], [1, GREEN[4]]]), true, { lw: 2 });
  P.stroke(c.map(([x, y]) => [x, y + 4.4]), rgba(GREEN[5], 0.55), 4, { clip: b });
  P.stroke(c.map(([x, y]) => [x, y - 3.6]), GREEN[1], 3, { clip: b });
  P.stroke(c.map(([x, y]) => [x, y - 5]), rgba(GREEN[0], 0.85), 1.4, { clip: b });
  // the brown scales at its foot
  for (let i = 0; i < 9; i++) { const [x, y] = c[Math.min(c.length - 1, 1 + i * 2)]; P.add(smooth([[x - 7 + (i % 3) * 6, y + 4], [x - 4 + (i % 3) * 6, y - 6], [x + 1 + (i % 3) * 6, y + 4]]), i % 2 ? PLUM[1] : APRI[3], true, { lw: 1.1 }); }
}, O);
// its tip, still wound up: hung from (0, 0), going on the way the fern was going
export const ferntip = () => piece('gl:ferntip', [-64, -40, 100, 100], (P) => {
  const c = [[-8, -4], [0, 0], ...curl(6, 2.4, 25, 0.46, 1, 1.75, 44)];
  for (const [x, y, nx, ny, d] of walk(c, 5)) if (d > 8 && d < 150) pinna(P, x + nx * 3, y + ny * 3, 12 * (1 - d / 175), Math.atan2(ny, nx), GREEN);
  const b = P.add(poly(ribbon(c, (u) => 11 - 5.5 * u, { n: 1 })), GREEN[3], true, { lw: 2 });
  P.stroke(c.map(([x, y]) => [x - 0.6, y - 1.8]), rgba(GREEN[1], 0.95), 2.4, { clip: b });
}, O);

// ---------- three bells ----------
// The stalk: up from its foot at (0, 0), over, and down past each bell (`bells` their hanging points from the foot).
export const stalkLine = (bells) => {
  const s = [...bells].sort((a, b) => b[0] - a[0]);
  const hi = s[0];
  return cr([[0, 6], [9, hi[1] * 0.3], [12, hi[1] * 0.68], [-4, hi[1] * 0.96], [hi[0] * 0.5 + 4, hi[1] * 1.045], ...s.map(([x, y]) => [x, y])], false, 12);
};
export const stalk = (bells) => {
  const lo = bells.reduce((a, b) => (b[0] < a[0] ? b : a));
  const hi = Math.min(...bells.map((b) => b[1]));
  return piece(`gl:stalk:${bells.join(';')}`, [lo[0] - 66, hi - 50, 90, 10], (P) => {
    const c = stalkLine(bells);
    const t = Math.atan2(lo[1] - c.at(-6)[1], lo[0] - c.at(-6)[0]);
    const end = curl(lo[0], lo[1], 17, t, -1, 1.5, 34);
    for (const [a, l, w, b] of [[-2.6, 74, 17, 0.9], [-0.5, 78, 18, -0.9], [-1.95, 92, 16, -0.4], [-1.12, 86, 16, 0.5]]) leaf(P, 0, 4, l, w, a, { bend: b });
    stem(P, [...c, ...end.slice(1)], 13, 3.4, GREEN, { smoothed: true, lw: 2.1 });
    // a bract where each bell hangs
    for (const [x, y] of bells) { leaf(P, x + 2, y, 30, 8, -2.4, { veins: false, bend: -0.5 }); leaf(P, x, y - 1, 17, 6, -0.9, { veins: false, bend: 0.5 }); }
    for (const [x, y, d] of [[10, hi * 0.5, 1], [4, hi * 0.8, -1]]) { const q = curl(x + d * 4, y, 10, d > 0 ? -0.5 : Math.PI + 0.5, d, 1.4, 18); P.stroke(q, INK, 4); P.stroke(q, GREEN[2], 2.2); }
  }, O);
};
// One of the bells, `w` across: you stand on its cap (its top at y 0). Its string goes up from there.
export const HANG = 42;
export const bigbell = (w, k) => piece(`gl:bigbell:${w}:${k}`, [-w / 2 - 26, -HANG - 6, w / 2 + 26, 108], (P) => {
  const C = [BLUE, LILAC, BLUE][k % 3];
  const q = w / 2;
  P.stroke(cr([[3, -HANG], [5, -22], [0, 0]], false, 8), INK, 7.4);
  P.stroke(cr([[3, -HANG], [5, -22], [0, 0]], false, 8), GREEN[3], 4.6);
  P.stroke(cr([[2, -HANG], [4, -22], [-1, 0]], false, 8), GREEN[1], 1.6);
  // what rings
  for (const [d, l] of [[-11, 92], [0, 99], [12, 93]]) { P.stroke(cr([[d * 0.5, 50], [d, l - 6]], false, 4), INK, 4.4); P.stroke([[d * 0.5, 50], [d, l - 6]], GOLD[1], 2.4); P.add(ell(d, l, 4.6, 5.2), rad(d - 1, l - 2, 6, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.6 }); }
  const in0 = P.add(ell(0, 76, q * 1.1, 11), lin(0, 66, 0, 88, [[0, C[5]], [1, C[4]]]), true);
  void in0;
  const side = (d) => [[d * q * 0.86, 1], [d * q * 1.02, 12], [d * q * 0.98, 34], [d * q * 0.94, 54], [d * q * 1.06, 70], [d * q * 1.32, 80]];
  const hem = [];
  for (let i = 0; i < 5; i++) { const u0 = 1 - (2 * i) / 5; const u1 = 1 - (2 * (i + 1)) / 5; const m = (u0 + u1) / 2; if (i) hem.push([u0 * q * 1.22, 72 - 4 * (1 - u0 * u0)]); hem.push([lerp(u0, m, 0.5) * q * 1.22, 84 + 5 * (1 - m * m)], [m * q * 1.22, 90 + 5 * (1 - m * m)], [lerp(m, u1, 0.5) * q * 1.22, 84 + 5 * (1 - m * m)]); }
  const b = P.add(poly([...cr(side(1), false, 8), ...cr(hem, false, 4), ...cr(side(-1).reverse(), false, 8)]), lin(0, 0, 0, 92, [[0, C[3]], [0.5, C[2]], [1, C[1]]]), true, { lw: 2.2 });
  for (const u of [-0.6, -0.2, 0.2, 0.6]) { P.stroke(cr([[u * q * 0.8, 2], [u * q * 0.96, 36], [u * q * 1.2, 74]], false, 8), rgba(C[4], 0.5), 2.2, { clip: b }); P.stroke(cr([[u * q * 0.8 - 2, 2], [u * q * 0.96 - 2, 36], [u * q * 1.2 - 2, 74]], false, 8), rgba(C[0], 0.4), 1.1, { clip: b }); }
  P.band(b, cr([[q * 0.7, 0], [q * 0.82, 36], [q * 1.08, 82]], false, 6), q * 0.6, rgba(C[4], 0.46));
  P.band(b, cr([[-q * 0.74, 10], [-q * 0.8, 36], [-q * 0.96, 74]], false, 6), q * 0.22, rgba('#ffffff', 0.55));
  for (let i = 0; i < 5; i++) { const m = 0.8 - (2 * i) / 5; P.stroke([[m * q * 1.22 + 7, 82], [m * q * 1.22, 88 + 4 * (1 - m * m)], [m * q * 1.22 - 7, 82]], rgba(C[0], 0.8), 1.6, { clip: b }); }
  // its cap: green, and flat enough to stand on
  const cap = P.add(poly([...cr([[-q, 5], [-q * 0.9, 0], [-q * 0.5, 0], [0, 0], [q * 0.5, 0], [q * 0.9, 0], [q, 5]], false, 4), ...cr([[q * 0.9, 17], [q * 0.66, 10], [q * 0.4, 24], [q * 0.16, 12], [-q * 0.12, 27], [-q * 0.38, 12], [-q * 0.64, 22], [-q * 0.84, 10]], false, 4)]), lin(0, 0, 0, 26, [[0, GREEN[1]], [0.4, GREEN[2]], [1, GREEN[4]]]), true);
  P.stroke([[-q * 0.9, 1.6], [q * 0.9, 1.6]], GREEN[0], 2, { clip: cap });
}, O);

// ---------- the ear ----------
export const ear = (w) => piece(`gl:ear:${w}`, [-w / 2 - 14, -20, w / 2 + 14, 62], (P) => {
  const q = w / 2;
  // its underside, its ribs all running to the stem
  const un = P.add(smooth([[-q, 5], [-q * 0.84, 17], [-q * 0.5, 30], [-q * 0.14, 43], [6, 50], [q * 0.2, 42], [q * 0.56, 28], [q * 0.86, 16], [q, 5], [0, 0]], 6), lin(0, 4, 0, 50, [[0, GREEN[3]], [1, GREEN[5]]]), true, { lw: 2.2 });
  for (let k = 0; k <= 10; k++) { const u = -0.94 + (1.88 * k) / 10; P.stroke(cr([[u * q, 8], [u * q * 0.5 + 2, 30], [6, 49]], false, 6), rgba(GREEN[1], 0.42), 1.5, { clip: un }); }
  // its face, with the round dent you'd whisper into
  const rim = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * TAU; const b = 1 + 0.022 * Math.sin(a * 9); return [Math.cos(a) * q * b, 5 + Math.sin(a) * 13 * (1 + 0.1 * Math.sin(a * 9 + 1))]; });
  const f = P.add(smooth(rim, 4), lin(0, -8, 0, 18, [[0, GREEN[2]], [0.45, GREEN[1]], [1, mixHex(GREEN[1], GREEN[0], 0.5)]]), true, { lw: 2.2 });
  P.detail(ell(14, 4, q * 0.36, 5.4), rgba(GREEN[3], 0.5), { clip: f });
  P.detail(ell(14, 5, q * 0.2, 3), rgba(GREEN[4], 0.6), { clip: f });
  for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU + 0.1; P.stroke([[14 + Math.cos(a) * q * 0.2, 5 + Math.sin(a) * 3], [Math.cos(a) * q * 0.97, 5 + Math.sin(a) * 12]], rgba(GREEN[0], 0.8), 1.3, { clip: f }); }
  P.stroke(cr(rim.filter((p) => p[1] > 8).sort((a, b) => a[0] - b[0]), false, 4), GREEN[0], 1.8, { clip: f });
}, O);
// its stem, down from under it to a floor `h` below, `dx` across
export const earstem = (h, dx) => piece(`gl:earstem:${h}:${dx}`, [Math.min(0, dx) - 62, -6, Math.max(0, dx) + 62, h + 8], (P) => {
  const c = cr([[dx, h + 4], [dx - 12, h * 0.66], [8, h * 0.3], [0, 0]], false, 10);
  for (const [a, l] of [[-2.5, 46], [-0.6, 50], [-1.9, 30]]) leaf(P, dx, h + 2, l, 15, a, { bend: a < -1.5 ? -0.6 : 0.6 });
  stem(P, c, 13, 9, GREEN, { smoothed: true });
}, O);

// the broad leaf out over the pool, `w` long: (0, 0) its bank end, flat along the top, its tip wound up
export const hushleaf = (w) => piece(`gl:hushleaf:${w}`, [-40, -30, w + 34, 40], (P) => {
  const tip = curl(w - 4, 1, 11, -0.1, -1, 1.25, 26);
  const under = cr([[-26, 12], [-6, 14], [w * 0.4, 17], [w * 0.8, 13], [w, 5]], false, 8);
  const b = P.add(poly([[-30, 5], [-16, 1], [0, 0], [w * 0.5, 0], [w - 2, 0], [w + 4, 3], ...under.slice().reverse()]), lin(0, 0, 0, 17, [[0, GREEN[1]], [0.4, GREEN[2]], [1, GREEN[4]]]), true, { lw: 2.2 });
  P.stroke(tip, INK, 8); P.stroke(tip, GREEN[2], 4.4); P.stroke(tip.map(([x, y]) => [x - 0.6, y - 1]), GREEN[0], 1.4);
  P.stroke([[-20, 2], [w, 1.4]], GREEN[0], 2.4, { clip: b });
  for (let x = -14; x < w; x += 11) { P.stroke(cr([[x, 3], [x + 7, 8], [x + 11, 17]], false, 4), rgba(GREEN[4], 0.6), 1.5, { clip: b }); P.stroke(cr([[x - 2, 3], [x + 5, 8], [x + 9, 17]], false, 4), rgba(GREEN[0], 0.45), 1, { clip: b }); }
  for (const [x, r] of [[w * 0.28, 2.6], [w * 0.72, 3.2]]) { P.detail(ell(x, 3.6, r, r * 0.7), rgba('#ffffff', 0.6)); P.detail(ell(x - 0.8, 3, 0.9, 0.7), '#ffffff'); }
}, O);

// ---------- the Go-Between ----------
// Its head, you stand on it: a ring of petals round a gold middle, seen from the side. (0, 0) the middle of its top.
export const gohead = (w) => piece(`gl:gohead:${w}`, [-w / 2 - 30, -16, w / 2 + 30, 48], (P) => {
  const q = w / 2;
  const pet = (u, l, C, lw) => {
    const x = u * q * 0.62;
    const tip = [u * (q + 12), l];
    const s = 11 * (1 - 0.35 * Math.abs(u));
    const b = P.add(smooth([[x - s * 0.5, 3], [lerp(x, tip[0], 0.5) - s, lerp(3, tip[1], 0.34)], [tip[0] - s * 0.5, tip[1]], [tip[0] + s * 0.4, tip[1] + 1], [lerp(x, tip[0], 0.5) + s, lerp(3, tip[1], 0.34)], [x + s * 0.5, 3]]), lin(0, 0, 0, 34, [[0, C[3]], [0.4, C[2]], [1, C[1]]]), true, { lw });
    P.stroke([[x, 4], [lerp(x, tip[0], 0.6), lerp(3, tip[1], 0.5)], [tip[0], tip[1]]], rgba(C[4], 0.45), 1.2, { clip: b });
  };
  // under it: the green cup
  P.add(smooth([[-20, 6], [-14, 22], [0, 32], [14, 22], [20, 6], [0, 2]]), lin(-18, 0, 18, 0, [[0, GREEN[2]], [1, GREEN[4]]]), true);
  for (const u of [-1, -0.72, -0.4, 0.4, 0.72, 1, 0]) pet(u, Math.abs(u) > 0.9 ? 12 : 26 - 10 * Math.abs(u), APRI.map((c) => mixHex(c, APRI[4], 0.22)), 1.7);
  for (const u of [-0.88, 0.88, -0.56, 0.56, -0.2, 0.2]) pet(u, 20 - 11 * Math.abs(u), APRI, 1.7);
  // its face: flat, gold, soft to stand on
  const f = P.add(ell(0, 3, q * 0.98, 7.4), lin(0, -4, 0, 10, [[0, APRI[1]], [0.5, APRI[0]], [1, APRI[2]]]), true);
  const g = P.add(ell(0, 2.4, q * 0.62, 5), lin(0, -2, 0, 7, [[0, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.4, lc: GOLD[3] });
  for (let k = 0; k < 40; k++) P.detail(ell((hash(k) - 0.5) * q * 1.16, 2.4 + (hash(k * 3) - 0.5) * 7, 1.6, 0.9), k % 2 ? GOLD[0] : GOLD[3], { clip: g });
  for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; P.stroke([[Math.cos(a) * q * 0.66, 3 + Math.sin(a) * 5], [Math.cos(a) * q * 0.95, 3 + Math.sin(a) * 7]], rgba(APRI[3], 0.55), 1, { clip: f }); }
}, O);
export const goleaf = (k) => piece(`gl:goleaf:${k}`, [-10, -26, 66, 26], (P) => leaf(P, 0, 0, 56, 18, k ? 0.1 : -0.1, { bend: k ? 0.6 : -0.5 }), O);
export const gofoot = () => piece('gl:gofoot', [-44, -34, 44, 8], (P) => { for (const [a, l, b] of [[-2.7, 38, 0.6], [-0.4, 40, -0.6], [-2.0, 30, -0.4], [-1.1, 30, 0.4]]) leaf(P, 0, 4, l, 14, a, { bend: b }); }, O);

// ---------- the puddle kids' parasols ----------
const SHADE = [GREEN, LILAC, BUTTER];
export const parasol = (w, h, k, dx = 0) => piece(`gl:parasol:${w}:${h}:${k}:${dx}`, [-w / 2 - 12, -8, w / 2 + 12, h + 8], (P) => {
  const C = SHADE[k % 3];
  const q = w / 2;
  const c = cr([[dx, h + 4], [dx * 0.8 + 4, h * 0.55], [2, 24], [0, 8]], false, 10);
  if (h > 110) for (const [a, l] of [[-2.5, 30], [-0.7, 32]]) leaf(P, dx, h + 2, l, 11, a, { bend: a < -1.5 ? -0.6 : 0.6 });
  if (h > 110) for (const [u, s] of [[0.42, 1], [0.62, -1], [0.82, 1]]) { const [x, y] = c[Math.round(u * (c.length - 1))]; if (y < 46) continue; leaf(P, x, y, 22, 9, s > 0 ? -0.5 : Math.PI + 0.5, { bend: s * 0.5, lw: 1.5 }); const q = curl(x - s * 3, y - 10, 6.4, s > 0 ? Math.PI + 0.5 : -0.5, -s, 1.3, 16); P.stroke(q, INK, 3.4); P.stroke(q, PLUM[1], 1.7); }
  stem(P, c, 8, 6, PLUM, { smoothed: true });
  // the underside, then the top, its hem in scallops
  const hem = [];
  for (let i = 0; i < 6; i++) { const u0 = 1 - i / 3; const u1 = 1 - (i + 1) / 3; hem.push([u0 * q, 15 + 5 * Math.abs(u0)], [((u0 + u1) / 2) * q, 25 - 5 * Math.abs((u0 + u1) / 2)]); }
  hem.push([-q, 20]);
  const b = P.add(poly([...cr([[-q, 20], [-q * 0.97, 8], [-q * 0.84, 1], [-q * 0.4, 0], [0, 0], [q * 0.4, 0], [q * 0.84, 1], [q * 0.97, 8], [q, 20]], false, 5), ...cr(hem, false, 4)]), lin(0, 0, 0, 25, [[0, C[1]], [0.45, C[2]], [1, C[3]]]), true, { lw: 2.1 });
  for (let i = 1; i < 6; i++) { const u = 1 - i / 3; P.stroke(cr([[u * q * 0.24, 0], [u * q * 0.82, 6], [u * q, 17]], false, 5), rgba(C[4], 0.6), 1.5, { clip: b }); P.stroke(cr([[u * q * 0.24 - 2, 0], [u * q * 0.82 - 2, 6], [u * q - 2, 17]], false, 5), rgba(C[0], 0.7), 1, { clip: b }); }
  P.stroke([[-q * 0.84, 2], [q * 0.84, 2]], C[0], 2.2, { clip: b });
  // dew on it
  for (const [x, y, r] of [[-q * 0.62, 9, 3], [q * 0.3, 11, 2.4], [q * 0.7, 9, 3.2]]) { P.detail(ell(x, y, r, r * 0.8), rgba('#ffffff', 0.5)); P.detail(ell(x - r * 0.3, y - r * 0.3, r * 0.34, r * 0.26), '#ffffff'); }
}, O);

// ---------- climbs ----------
export const runner = (l) => piece(`gl:runner:${l}`, [-18, -8, 18, l + 12], (P) => {
  const n = Math.max(4, Math.round(l / 26));
  const c = cr(Array.from({ length: n + 1 }, (_, i) => [3.4 * Math.sin(i * 1.9), -4 + ((l + 8) * i) / n]), false, 8);
  stem(P, c, 5.6, 4.4, GREEN, { smoothed: true, lw: 1.9 });
  for (const [x, y, , , d] of walk(c, 23)) if (d > 8 && d < l - 6) { const s = Math.round(d / 23) % 2 ? 1 : -1; leaf(P, x, y, 15, 10, s > 0 ? -0.35 : Math.PI + 0.35, { bend: s * 0.5, lw: 1.5 }); }
  for (const [x, y, , , d] of walk(c, 69)) if (d > 30 && d < l - 20) for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; P.add(ell(x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 2.7, 2.7), CREAM[0], i === 0, { lw: 1 }); if (i === 4) P.detail(ell(x, y, 2, 2), GOLD[1]); }
}, O);
// a thorn vine with the points gone soft: good to climb
export const briar = (l) => piece(`gl:briar:${l}`, [-18, -10, 18, l + 12], (P) => {
  const n = Math.max(4, Math.round(l / 34));
  const c = cr(Array.from({ length: n + 1 }, (_, i) => [4.4 * Math.sin(i * 2.2), -6 + ((l + 10) * i) / n]), false, 8);
  for (const [x, y, , , d] of walk(c, 17)) { const s = Math.round(d / 17) % 2 ? 1 : -1; P.add(smooth([[x, y - 4], [x + s * 8, y - 3], [x + s * 8.6, y + 0.5], [x, y + 4]], 4), PLUM[1], true, { lw: 1.5 }); }
  stem(P, c, 7, 5.4, PLUM, { smoothed: true, lw: 1.9 });
  for (const [x, y, , , d] of walk(c, 58)) if (d > 20 && d < l - 24) { const s = Math.round(d / 58) % 2 ? 1 : -1; leaf(P, x, y, 14, 9, s > 0 ? -0.5 : Math.PI + 0.5, { bend: s * 0.4, lw: 1.4 }); if (Math.round(d / 58) % 3 === 1) { P.add(ell(x - s * 3, y + 5, 4.6, 5), ROSE[3], true, { lw: 1.4 }); P.stroke(curl(x - s * 3, y + 2, 2.6, 0, 1, 1.2, 10), ROSE[1], 1.1); } }
}, O);
// the fairies' rope: every lace, ribbon and scarf they could knot together
export const lootrope = (l) => piece(`gl:lootrope:${l}`, [-18, -8, 18, l + 14], (P) => {
  const seg = 44;
  const n = Math.max(2, Math.round((l + 4) / seg));
  const C = [[ROSE[2], ROSE[4], 5], [BLUE[2], BLUE[4], 3.4], [BUTTER[2], BUTTER[4], 6.6], [GREEN[2], GREEN[4], 4.2], [LILAC[2], LILAC[4], 5.6], [CREAM[1], CREAM[4], 3.6]];
  const Y = (i) => -4 + ((l + 6) * i) / n;
  for (let i = 0; i < n; i++) {
    const [a, b, w] = C[(i * 5 + 1) % 6];
    const s = cr([[0, Y(i)], [1.8 * Math.sin(i * 2), (Y(i) + Y(i + 1)) / 2], [0, Y(i + 1)]], false, 8);
    const q = P.add(poly(ribbon(s, () => w, { n: 1 })), a, true, { lw: 1.8 });
    if (i % 3 === 2) for (const [x, y] of walk(s, 8)) P.stroke([[x - w, y - 2], [x + w, y + 2]], b, 2.6, { clip: q });
    else if (i % 3 === 1) for (const [x, y] of walk(s, 5)) P.stroke([[x - w, y + 2], [x + w, y - 2]], rgba(b, 0.7), 1, { clip: q });
    else P.stroke(s.map(([x, y]) => [x - w * 0.2, y]), rgba('#ffffff', 0.6), w * 0.24, { clip: q });
  }
  for (let i = 1; i < n; i++) {
    const [a] = C[(i * 5 + 1) % 6];
    const s = i % 2 ? 1 : -1;
    for (const d of [-1, 1]) P.stroke(cr([[0, Y(i)], [d * 7, Y(i) + 2], [d * 9 + s, Y(i) + 9]], false, 4), INK, 4.4);
    for (const d of [-1, 1]) P.stroke(cr([[0, Y(i)], [d * 7, Y(i) + 2], [d * 9 + s, Y(i) + 9]], false, 4), a, 2.4);
    P.add(ell(0, Y(i), 5.4, 4.2), a, true, { lw: 1.7 });
    P.detail(ell(-1.4, Y(i) - 1.2, 1.8, 1.1), rgba('#ffffff', 0.7));
  }
}, O);
// the leaf on top of the spring
export const coilpad = () => piece('gl:coilpad', [-30, -8, 30, 14], (P) => {
  const b = P.add(smooth([[-24, 1], [-12, -3], [0, -3.6], [12, -3], [24, 1], [13, 7], [0, 9], [-13, 7]], 5), lin(0, -4, 0, 9, [[0, GREEN[0]], [0.5, GREEN[1]], [1, GREEN[3]]]), true);
  for (const d of [-14, -5, 5, 14]) P.stroke([[d * 0.3, 8], [d, -2]], rgba(GREEN[4], 0.5), 1, { clip: b });
}, O);

// ---------- the one that isn't telling ----------
export const keeperbody = () => piece('gl:keeper', [-46, -66, 46, 8], (P) => {
  for (const [a, l, b] of [[-2.7, 36, 0.6], [-0.44, 38, -0.6], [-2.1, 28, -0.4], [-1, 28, 0.4]]) leaf(P, 0, 2, l, 14, a, { bend: b });
  stem(P, [[0, 4], [5, -22], [-2, -44], [0, -58]], 9, 7);
}, O);
// its head: shut, tied round with a bow. (0, 0) the neck
export const keeperhead = () => piece('gl:keeperhead', [-36, -70, 36, 16], (P) => {
  for (const d of [-1, 1]) leaf(P, 0, 0, 20, 9, -Math.PI / 2 + d * 1.1, { veins: false, bend: d * 0.6 });
  const b = P.add(smooth([[-8, 2], [-24, -12], [-25, -32], [-10, -44], [-5, -50], [-8, -62], [0, -57], [8, -63], [5, -50], [10, -44], [25, -32], [24, -12], [8, 2]], 5), rad(-8, -30, 42, [[0, LILAC[0]], [0.4, LILAC[1]], [0.8, LILAC[2]], [1, LILAC[3]]]), true, { lw: 2.2 });
  for (const d of [-0.8, -0.3, 0.3, 0.8]) P.stroke(cr([[d * 6, 2], [d * 25, -20], [d * 10, -44], [d * 8, -60]], false, 8), rgba(LILAC[4], 0.5), 1.4, { clip: b });
  P.detail(ell(-11, -30, 5, 9, 0.2), rgba('#ffffff', 0.7), { clip: b });
  P.stroke([[-12, -46], [0, -44], [12, -46]], INK, 7);
  P.stroke([[-11, -46], [0, -44], [11, -46]], ROSE[3], 4.4);
  for (const d of [-1, 1]) { P.add(smooth([[0, -45], [d * 12, -53], [d * 18, -46], [d * 12, -40]]), ROSE[2], true, { lw: 1.7 }); P.stroke(cr([[d * 2, -43], [d * 8, -35], [d * 6, -27]], false, 4), INK, 4.8); P.stroke(cr([[d * 2, -43], [d * 8, -35], [d * 6, -27]], false, 4), ROSE[3], 2.8); }
  P.add(ell(0, -45, 4, 4), ROSE[4], true, { lw: 1.6 });
}, O);
export const keepersign = () => piece('gl:keepersign', [-44, -8, 44, 32], (P) => {
  petal(P, 0, 12, 58, 27, { seed: 2, curls: false });
  word(P, 'I KNOW', 0, 11, 7.6, 3, { flourish: false, leaves: false });
  word(P, 'NOTHING', 0, 22, 7.6, 5, { flourish: false, leaves: false });
}, O);

export const plantPieces = (L) => {
  const out = [...Array.from({ length: SPRIGS }, (_, k) => sprig(k)), tuft(0), tuft(1), tuft(2), upbase(), uphorn(), ferntip(), coilpad(), goleaf(0), goleaf(1), gofoot(), keeperbody(), keeperhead(), keepersign()];
  for (const t of L.TELLERS) { out.push(teller(t.art), horn(t.art)); if (t.art === 'twins') out.push(horn('twins', true)); }
  return out;
};
void [TAU, rad, rect, near0, rgba];
