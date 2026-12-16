// What people put in Windy Canyon (paint.js): the gate, the ticket booth, the cacti with their hats, the cloud park, the
// forecast, the stall, the windmill, the road to Ember Crag. Each piece stands on (0, 0).
import { ST, INK, SIGN, ROPE, SOCK, WOOD, TEAL, BLUE, GOLD, GREEN, CLOUD, hash, rect, soft, smooth, board, pole, gust, wordWide, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, piece, TAU } from './paint.js';

// striped cloth filling a shape: round under its light, deeper toward its hem
function stripes(P, shape, [x0, y0, x1, y1], n, C = SOCK, { lean = 0, lw = 2 } = {}) {
  P.add(shape, lin(0, y0, 0, y1, [[0, '#ffffff'], [1, mixHex(C[0], '#e8d4ec', 0.6)]]), true, { lw });
  const w = (x1 - x0) / n;
  for (let k = 0; k < n; k += 2) P.detail(poly([[x0 + k * w, y0], [x0 + (k + 1) * w, y0], [x0 + (k + 1) * w + lean, y1], [x0 + k * w + lean, y1]]), lin(0, y0, 0, y1, [[0, mixHex(C[1], C[0], 0.2)], [0.5, C[1]], [1, C[2]]]), { clip: shape });
  P.detail(ell((x0 + x1) / 2, y0 + (y1 - y0) * 0.3, (x1 - x0) * 0.4, (y1 - y0) * 0.16), rgba('#ffffff', 0.36), { clip: shape, blur: 3 });
}
// round scallops along a hem, from x1 back to x0
const hem = (x0, x1, y, n, d) => {
  const out = [];
  for (let k = 0; k < n; k++) for (let i = 0; i <= 8; i++) out.push([x1 - ((x1 - x0) * (k + i / 8)) / n, y + d * Math.sin((i / 8) * Math.PI) ** 0.7]);
  return out;
};

// ---------- the gate from Petal Meadow ----------
export const CHIMES = [[-24, 15], [-12, 21], [0, 17], [12, 23], [24, 14]];
// two driftwood posts, and over them a branch the wind wound up at both ends
export const gate = () => piece('sw:gate', [-74, -144, 76, 8], (P) => {
  const wooden = (l, w, seed) => {
    const c = cr(l, false, 8);
    const b = P.add(poly(ribbon(l, w, { n: 8 })), lin(0, -116, 0, 8, [[0, mixHex(WOOD[1], WOOD[0], 0.4)], [1, WOOD[1]]]), true, { lw: 2.2 });
    const off = (k) => c.map(([x, y], i) => { const a = c[Math.max(0, i - 1)]; const d = c[Math.min(c.length - 1, i + 1)]; const m = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1; return [x - ((d[1] - a[1]) / m) * k, y + ((d[0] - a[0]) / m) * k]; });
    P.stroke(off(seed > 1 ? 3 : -3), rgba(WOOD[3], 0.4), 4, { clip: b, blur: 1.2 });
    P.stroke(off(seed > 1 ? -2.6 : 2.6), rgba('#ffffff', 0.6), 2, { clip: b, blur: 0.6 });
    for (const k of [-1, 1.2]) P.stroke(off(k).slice(4, -3), rgba(WOOD[3], 0.3), 0.9, { clip: b });
    return b;
  };
  for (const s of [-1, 1]) {
    const b = wooden([[s * 40, 8], [s * 42, -40], [s * 38, -82], [s * 30, -108]], (u) => 12 - 3.4 * u, s);
    for (const y of [-26, -64]) {
      P.detail(poly([[s * 41 - 8, y - 2], [s * 41 + 8, y - 4], [s * 41 + 8, y + 3], [s * 41 - 8, y + 5]]), lin(s * 41 - 6, 0, s * 41 + 6, 0, [[0, '#ffb49c'], [0.5, SOCK[1]], [1, SOCK[2]]]), { clip: b });
    }
  }
  const wind = (cx, cy, s) => Array.from({ length: 12 }, (_, i) => [cx + s * Math.sin(i * 0.52) * (10.5 - i * 0.62), cy - Math.cos(i * 0.52) * (10.5 - i * 0.62)]);
  wooden([...wind(-56, -96, -1).reverse(), [-40, -108], [-14, -113], [14, -112], [40, -107], ...wind(58, -96, 1)], (u) => 3.4 + 6.4 * Math.sin(Math.PI * u) ** 0.7, 2);
  for (const x of [-30, 32]) P.stroke([[x, -118], [x, -110]], WOOD[3], 2);
  const s = board(P, -48, -138, 96, 20, TEAL, { seed: 2, planks: 1 });
  gust(P, 'PETAL MEADOW', 1, -123.6, 8.4, '#fffdf0', { clip: s, edge: TEAL[4], fat: 0.2, streaks: false });
});
export const chime = (h, k) => piece(`sw:chime:${h}:${k}`, [-4, -2, 4, h + 10], (P) => {
  P.stroke([[0, 0], [0, 6]], WOOD[3], 1);
  const b = P.add(soft(-2.2, 5, 4.4, h, 2), lin(-2, 0, 2, 0, [[0, '#ffffff'], [0.5, ['#a8e4e0', '#ffd08c', '#ffb0b8'][k % 3]], [1, ['#4c98a8', '#d8884c', '#d0607c'][k % 3]]]), true, { lw: 1.3 });
  P.detail(ell(0, 8, 0.8, 0.8), INK, { clip: b });
});
// the meadow, through the gate: its own morning, its pink hills, tulips by the path
export const beyond = () => piece('sw:beyond', [-42, -110, 42, 6], (P) => {
  P.add(rect(-44, -112, 88, 120), lin(0, -110, 0, -20, [[0, '#9cd8f4'], [0.5, '#e4f4ec'], [0.8, '#fff0dc'], [1, '#ffdce4']]), false);
  P.detail(ell(16, -66, 20, 20), rad(16, -66, 20, [[0, rgba('#fffbe0', 0.95)], [0.4, rgba('#fff4cc', 0.5)], [1, rgba('#fff4cc', 0)]]));
  P.detail(smooth([[-50, 10], [-44, -36], [-18, -44], [8, -34], [30, -42], [52, -36], [52, 10]], 6), lin(0, -46, 0, 0, [[0, '#f4c8e4'], [1, '#e8b4dc']]));
  P.detail(smooth([[-50, 10], [-40, -26], [-14, -30], [14, -22], [52, -30], [52, 10]], 6), lin(0, -32, 0, 4, [[0, '#d4f0b8'], [1, '#9cdcae']]));
  P.detail(smooth([[-50, 10], [-30, -10], [4, -17], [34, -9], [52, 10]], 6), lin(0, -16, 0, 6, [[0, '#b8ecb0'], [1, '#84d0a4']]));
  P.detail(poly([[-4, -17], [1, -17], [13, 8], [-12, 8]]), rgba('#fff0d4', 0.9), { blur: 0.8 });
  for (let k = 0; k < 11; k++) {
    const [x, y] = [-36 + k * 7.2 + 3 * hash(k * 3), -5 - 8 * hash(k) + (Math.abs(k - 5) < 1 ? 10 : 0)];
    P.stroke([[x, y], [x, y + 5]], '#6cbc94', 1);
    P.detail(smooth([[x - 2, y - 2.6], [x, y - 1.4], [x + 2, y - 2.6], [x + 1.6, y + 1], [x - 1.6, y + 1]], 4), ['#ff9cbc', '#fff0a8', '#ffffff', '#ffb48c'][k % 4]);
  }
});

// ---------- the ticket booth ----------
export const booth = () => piece('sw:booth', [-56, -140, 56, 8], (P) => {
  // sky-blue boards between two cream corner posts
  const b = P.add(poly(cr([[-35, 8], [-35, -82], [35, -82], [35, 8]], false, 1)), lin(-35, 0, 35, 0, [[0, mixHex(BLUE[1], '#ffffff', 0.4)], [0.5, BLUE[1]], [1, mixHex(BLUE[1], BLUE[2], 0.8)]]), true, { lw: 2.3 });
  for (let x = -25; x < 30; x += 10) {
    P.stroke([[x, -84], [x, 8]], rgba(BLUE[3], 0.34), 1.1, { clip: b });
    P.stroke([[x + 1.4, -84], [x + 1.4, 8]], rgba('#ffffff', 0.5), 1, { clip: b });
  }
  P.detail(rect(-40, -2, 80, 12), lin(0, -6, 0, 8, [[0, rgba(BLUE[4], 0)], [1, rgba(BLUE[4], 0.3)]]), { clip: b });
  for (const s of [-1, 1]) {
    const q = P.add(soft(s * 34 - 4, -84, 8, 93, 2), lin(s * 34 - 4, 0, s * 34 + 4, 0, [[0, '#ffffff'], [0.5, '#fff0dc'], [1, '#e8c8b4']]), true, { lw: 1.7 });
    void q;
  }
  P.detail(rect(-40, -84, 80, 12), lin(0, -82, 0, -70, [[0, rgba('#7c64b0', 0.42)], [1, rgba('#7c64b0', 0)]]));
  // the window: a round-headed one in a cream frame, its shelf on two curls
  P.add(soft(-27, -76, 54, 38, 7), lin(0, -76, 0, -38, [[0, '#ffffff'], [1, '#f4d8bc']]), true, { lw: 1.8 });
  const w = P.add(soft(-22, -73, 44, 32, 4), lin(0, -73, 0, -41, [[0, '#8468a8'], [1, '#d898b0']]), false);
  P.detail(rect(-24, -75, 48, 12), lin(0, -73, 0, -63, [[0, rgba('#503c84', 0.5)], [1, rgba('#503c84', 0)]]), { clip: w });
  P.detail(ell(0, -42, 20, 8), rgba('#ffe0b8', 0.5), { clip: w, blur: 4 });
  for (const s of [-1, 1]) P.stroke(Array.from({ length: 12 }, (_, i) => [s * (24 - Math.sin(i * 0.5) * (5 - i * 0.36)), -31 - Math.cos(i * 0.5) * (5 - i * 0.36)]), '#e8c4a4', 2.2);
  // a roll of tickets nobody has torn
  P.add(ell(16, -46, 5.4, 5.4), rad(14, -48, 8, [[0, '#ffb8a0'], [1, SOCK[2]]]), true, { lw: 1.5 });
  P.detail(ell(16, -46, 2, 2), '#fff4e4');
  P.add(soft(-31, -41, 62, 6.4, 3), lin(0, -41, 0, -35, [[0, '#ffffff'], [1, '#ecccac']]), true, { lw: 1.9 });
  // the roof: sewn gores of sock cloth, full as a sail that still remembers
  const eave = hem(-47, 47, -82, 8, 5.4);
  const top = cr([[-47, -82], [-38, -99], [-16, -112], [0, -117], [16, -112], [38, -99], [47, -82]], false, 8);
  const r = P.add(poly([...top, ...eave]), lin(0, -117, 0, -78, [[0, '#ffffff'], [1, '#f0dcec']]), true, { lw: 2.3 });
  for (let k = 0; k < 8; k += 2) {
    const e = (u) => cr([[0, -119], [u * 26, -110], [u * 41, -96], [u * 47, -74]], false, 6);
    P.detail(poly([...e(-1 + k / 4), ...e(-1 + (k + 1) / 4).reverse()]), lin(0, -117, 0, -76, [[0, '#ffa890'], [0.5, SOCK[1]], [1, SOCK[2]]]), { clip: r });
  }
  P.detail(ell(-16, -105, 18, 5, -0.4), rgba('#ffffff', 0.6), { clip: r, blur: 2.4 });
  P.detail(rect(-50, -90, 100, 16), lin(0, -90, 0, -76, [[0, rgba('#a85090', 0)], [1, rgba('#a85090', 0.24)]]), { clip: r });
  P.add(ell(0, -121, 4.6, 4.6), rad(-1.4, -122.6, 6, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 1.6 });
  const s = board(P, -39, -106, 78, 21, GOLD, { seed: 6, planks: 1 });
  gust(P, 'TICKETS', 4, -89.6, 12, SIGN, { clip: s, edge: '#fffdec' });
  // and under the shelf, on a string
  for (const x of [-18, 18]) P.stroke([[x, -35], [x, -26]], WOOD[3], 1.2);
  const n = board(P, -29, -28, 58, 23, ['#ffffff', '#fffaf0', '#f4e0cc', '#d0a8a4'], { seed: 9, planks: 1, lw: 1.7 });
  gust(P, 'OPEN', 1, -18.2, 7.4, SOCK[2], { clip: n, streaks: false });
  gust(P, 'WHEN WINDY', 0, -8.6, 6, BLUE[4], { clip: n, streaks: false });
});
export const blind = () => piece('sw:blind', [-23, -2, 23, 34], (P) => {
  const b = P.add(soft(-21, 0, 42, 30, 2), GOLD[1], true, { lw: 1.6 });
  for (let y = 5; y < 30; y += 5) P.stroke([[-21, y], [21, y]], rgba(GOLD[3], 0.6), 1.1, { clip: b });
  P.stroke([[-21, 1.4], [21, 1.4]], GOLD[0], 1.4, { clip: b });
});

// the ticket that comes out: it reads NO WIND, but nobody has ever got near enough to see
export const slip = () => piece('sw:slip', [-3, -4, 25, 12], (P) => {
  const b = P.add(poly([[0, 0], [20, 0.6], [20, 9], [0, 8.4]]), '#fffdf2', true, { lw: 1.5 });
  P.detail(rect(-1, -1, 5, 12), SOCK[1], { clip: b });
  for (const y of [3, 5.8]) P.stroke([[7, y], [y > 4 ? 14 : 17, y + 0.2]], rgba(SOCK[3], 0.5), 1, { clip: b });
});

// ---------- cacti in hats ----------
export const CACTUS = [{ h: 64, arm: 1, at: 34 }, { h: 52, arm: -1, at: 26 }, { h: 70, arm: 1, at: 40 }, { h: 56, arm: 1, at: 30 }, { h: 74, arm: -1, at: 44 }];
const pad = (P, pts, w) => {
  const l = cr(pts, false, 8);
  const N = l.length - 1;
  const side = (q) => l.map(([x, y], i) => { const a = l[Math.max(0, i - 1)]; const d = l[Math.min(N, i + 1)]; const m = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1; const k = q * w * (i > N - 4 ? 0.5 + 0.5 * ((N - i) / 4) : 1); return [x - ((d[1] - a[1]) / m) * k, y + ((d[0] - a[0]) / m) * k]; });
  const b = P.add(poly(ribbon(pts, (u) => w * (0.88 + 0.12 * Math.sin(Math.PI * u)), { n: 8, caps: 12 })), lin(-w / 2 + pts[0][0], 0, w / 2 + pts[0][0], 0, [[0, mixHex(GREEN[1], GREEN[0], 0.5)], [0.4, GREEN[1]], [1, GREEN[2]]]), true, { lw: 2.1 });
  // its ribs: each a soft furrow with light standing beside it
  for (const q of w > 12 ? [-0.3, 0, 0.3] : [0.02]) {
    P.stroke(side(q), rgba(GREEN[3], 0.4), w * 0.12, { clip: b, blur: w * 0.05 });
    P.stroke(side(q + 0.11), rgba(GREEN[0], 0.75), w * 0.07, { clip: b, blur: 0.4 });
  }
  P.detail(poly(ribbon(side(-0.42), () => w * 0.22, { n: 2 })), rgba('#ffffff', 0.4), { clip: b, blur: w * 0.07 });
  P.detail(poly(ribbon(side(0.46), () => w * 0.3, { n: 2 })), rgba('#5c8cb4', 0.36), { clip: b, blur: w * 0.09 });
  // and its prickles, in little cream stars
  for (let i = 5, n = 0; i < N - 2; i += w > 12 ? 7 : 9, n++) for (const q of w > 12 ? (n % 2 ? [-0.14, 0.17] : [-0.34, 0.02, 0.36]) : [0.02]) {
    const [x, y] = side(q)[i];
    for (const a of [0.3, 1.35, 2.4]) P.stroke([[x - Math.cos(a) * 1.5, y - Math.sin(a) * 1.5], [x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5]], rgba('#fffce8', 0.9), 0.7);
  }
  return b;
};
export const cactus = (k) => piece(`sw:cactus:${k}`, [-30, -CACTUS[k].h - 8, 30, 8], (P) => {
  const { h, arm } = CACTUS[k];
  // the arm it keeps down
  pad(P, [[0, -h * 0.34], [-arm * 13, -h * 0.36], [-arm * 17, -h * 0.5], [-arm * 17, -h * 0.64]], 8);
  pad(P, [[0, 8], [0.6, -h * 0.4], [0, -h + 10]], 20);
  if (k % 2 === 0) {
    const [fx, fy] = [-arm * 17, -h * 0.64 - 5.4];
    for (let j = 0; j < 6; j++) P.add(ell(fx + Math.cos(j * 1.047) * 3, fy + Math.sin(j * 1.047) * 2.4, 2.6, 1.9, j * 1.047), j % 2 ? '#ffb4cc' : '#ff98bc', true, { lw: 1.1 });
    P.detail(ell(fx, fy, 1.7, 1.5), '#fff0a0');
  }
});
// the arm that lifts the hat: turned about its shoulder (0, 0)
export const cactusarm = (k) => piece(`sw:cactusarm:${k}`, [-24, -34, 24, 8], (P) => {
  const { arm } = CACTUS[k];
  pad(P, [[0, 0], [arm * 13, -1], [arm * 17, -11], [arm * 15.4, -24]], 8);
});
const HATS = [
  // a straw hat with a ribbon
  (P) => {
    P.add(ell(0, 0, 19, 5), lin(0, -5, 0, 5, [[0, '#fff0b0'], [1, '#e8b858']]), true, { lw: 1.9 });
    const c = P.add(smooth([[-10, 0], [-9, -11], [0, -14], [9, -11], [10, 0], [0, 2.4]], 6), lin(-10, 0, 10, 0, [[0, '#fff4c0'], [1, '#e0a850']]), true, { lw: 1.9 });
    P.stroke([[-11, -2.4], [0, -0.4], [11, -2.4]], SOCK[1], 4, { clip: c });
    for (const y of [-11, -7.6]) P.stroke(cr([[-10, y + 1.4], [0, y + 3], [10, y + 1.4]], false, 5), rgba('#c88c50', 0.45), 1, { clip: c });
    P.detail(ell(-4, -10, 4, 2.4, -0.4), rgba('#ffffff', 0.7), { clip: c, blur: 1 });
  },
  // a top hat, dented
  (P) => {
    P.add(ell(0, 0, 14, 3.8), '#9c84d0', true, { lw: 1.9 });
    const c = P.add(smooth([[-9, 0], [-10, -10], [-8, -20], [2, -22], [10, -19], [8, -9], [9, 0], [0, 2]], 5), lin(-9, 0, 9, 0, [[0, '#d8c8f8'], [0.4, '#ac94e0'], [1, '#8068bc']]), true, { lw: 1.9 });
    P.stroke([[-10, -3.4], [0, -1.6], [10, -3.4]], GOLD[1], 3.6, { clip: c });
  },
  // a bobble hat
  (P) => {
    const c = P.add(smooth([[-12, 1], [-11, -9], [-3, -16], [5, -15], [11, -8], [12, 1], [0, 3]], 6), '#7cd0c8', true, { lw: 1.9 });
    for (const y of [-11, -5.5]) P.stroke([[-13, y], [0, y - 2], [13, y]], '#fff6e8', 2.4, { clip: c });
    P.add(soft(-13, -2, 26, 6.6, 3), '#fff6e8', true, { lw: 1.8 });
    for (let x = -10; x <= 10; x += 4) P.stroke([[x, -1], [x, 4]], rgba(TEAL[3], 0.4), 1);
    P.add(ell(2, -18, 5, 5), SOCK[1], true, { lw: 1.8 });
  },
  // a sailor's cap
  (P) => {
    const c = P.add(smooth([[-11, 0], [-13, -8], [-6, -13], [7, -13], [13, -8], [11, 0], [0, 2]], 6), lin(0, -13, 0, 0, [[0, '#ffffff'], [1, '#d4dcf0']]), true, { lw: 1.9 });
    P.stroke([[-12, -1.4], [0, 0.4], [12, -1.4]], BLUE[3], 4.4, { clip: c });
    P.add(ell(0, -14, 3.2, 2.8), SOCK[1], true, { lw: 1.5 });
  },
  // somebody's bonnet, flowers and all
  (P) => {
    P.add(ell(0, 0, 17, 5.4), '#ffc0d0', true, { lw: 1.9 });
    P.add(smooth([[-10, 0], [-10, -9], [0, -13], [10, -9], [10, 0], [0, 2.6]], 6), lin(-10, 0, 10, 0, [[0, '#fff0f2'], [1, '#f496b4']]), true, { lw: 1.9 });
    for (const [x, y, c] of [[-8, -1.6, '#fff2a0'], [-2, -0.2, '#ffffff'], [4, -0.4, '#a8dcf8'], [9, -2, '#fff2a0']]) {
      for (let j = 0; j < 5; j++) P.detail(ell(x + Math.cos(j * 1.257) * 2, y + Math.sin(j * 1.257) * 2, 1.5, 1.5), c);
      P.detail(ell(x, y, 1.1, 1.1), '#f08c5c');
    }
  },
];
export const hat = (k) => piece(`sw:hat:${k}`, [-22, -28, 22, 8], (P) => HATS[k % HATS.length](P));

// ---------- the cloud park ----------
// A cloud that has come down for want of a push: flat enough on top to stand on (its top at 0), heavy underneath.
export const cloud = (w, seed) => piece(`sw:cloud:${w}:${seed}`, [-w / 2 - 14, -16, w / 2 + 14, 42], (P) => {
  const n = 7;
  const shape = new Path2D();
  const puffs = [];
  for (let k = 0; k < n; k++) {
    const u = (k / (n - 1)) * 2 - 1;
    const r = (w / n) * (0.86 + 0.34 * hash(seed + k * 1.3)) * (1 - 0.22 * Math.abs(u) ** 3);
    puffs.push([u * (w / 2 - 4), 5 + r * 0.46 + 6 * Math.abs(u) ** 3, r, r * 0.78]);
  }
  for (let k = 0; k < 5; k++) puffs.push([((k / 4) * 2 - 1) * w * 0.34, 20 + 3 * hash(seed + k), w * 0.15, 9 + 3 * hash(seed + k * 2)]);
  for (const [x, y, a, b] of puffs) shape.addPath(ell(x, y, a, b));
  shape.addPath(soft(-w * 0.42, 4, w * 0.84, 20, 10));
  P.add(shape, lin(0, -8, 0, 32, [[0, '#ffffff'], [0.4, CLOUD[1]], [0.78, CLOUD[2]], [1, mixHex(CLOUD[2], CLOUD[3], 0.5)]]), true, { lw: 2.2 });
  // (light on each shoulder, shade tucked under it, all melting together)
  puffs.forEach(([x, y, a, b], k) => {
    P.detail(ell(x + a * 0.24, y + b * 0.62, a * 0.92, b * 0.5), rgba(CLOUD[3], k < n ? 0.34 : 0.3), { clip: shape, blur: a * 0.2 });
    if (k < n) P.detail(ell(x - a * 0.14, y - b * 0.34, a * 0.72, b * 0.42, -0.2), rgba('#ffffff', 0.95), { clip: shape, blur: a * 0.14 });
  });
  P.detail(ell(0, 31, w * 0.4, 6), rgba('#ffc8d8', 0.5), { clip: shape, blur: 4 });
  // the strap round its middle, and its ring
  const s = P.add(poly(ribbon([[-5, -3], [-6, 12], [-3, 32]], () => 7, { n: 6, caps: false })), SOCK[1], false, { clip: shape });
  P.stroke(cr([[-2.6, -3], [-3.4, 12], [-0.6, 32]], false, 6), rgba(SOCK[3], 0.5), 1.4, { clip: [shape, s] });
  P.add(ell(-3, 32, 3.4, 3.4), GOLD[1], true, { lw: 1.6 });
  P.detail(ell(-3, 32, 1.4, 1.4), GOLD[4]);
});
export const ticket = () => piece('sw:ticket', [-8, -2, 8, 16], (P) => {
  const b = P.add(poly([[-5, 0], [5.4, 0.6], [5, 12.6], [-5.4, 12]]), '#fffdf0', true, { lw: 1.4 });
  P.detail(rect(-6, -1, 12, 4), SOCK[1], { clip: b });
  for (const y of [5, 7.4, 9.8]) P.stroke([[-3, y], [y === 9.8 ? 1 : 3.4, y + 0.2]], rgba(BLUE[4], 0.6), 0.9, { clip: b });
});
export const peg = () => piece('sw:peg', [-8, -14, 8, 10], (P) => {
  pole(P, 0, 8, 2, -9, 4.4, WOOD, { lw: 1.5 });
  P.stroke([[-2, -5], [4, -6]], WOOD[4], 3);
  P.stroke([[-2, -5], [4, -6]], WOOD[0], 1.6);
});
export const meter = () => piece('sw:meter', [-42, -88, 42, 8], (P) => {
  pole(P, 0, 8, 0, -40, 5, ['#ffffff', '#c4d0e8', '#8494c0', '#4c5890', '#242a58']);
  const b = P.add(soft(-10, -66, 20, 28, 9), lin(-10, 0, 10, 0, [[0, TEAL[0]], [0.4, TEAL[1]], [1, TEAL[2]]]), true, { lw: 2 });
  P.detail(soft(-3, -46, 6, 2, 1), TEAL[4], { clip: b });
  P.add(ell(0, -56, 7, 7), '#fffdf0', true, { lw: 1.4 });
  P.detail(poly([[0, -56], [5.8, -59], [5.8, -53]]), SOCK[1]);
  const s = board(P, -36, -82, 72, 15, BLUE, { seed: 3, planks: 1, lw: 1.8 });
  gust(P, 'CLOUD PARK', 1, -71, 7.4, '#ffffff', { clip: s, edge: BLUE[4], fat: 0.2, streaks: false });
});

// ---------- the forecast ----------
export const DIAL = [-26, -38, 22];
export const forecast = (wind) => piece(`sw:forecast:${wind ? 1 : 0}`, [-64, -108, 64, 8], (P) => {
  for (const x of [-44, 44]) pole(P, x, 8, x, -94, 7, WOOD, { wrap: SOCK[1] });
  const b = board(P, -56, -94, 112, 68, BLUE, { seed: 1, planks: 4, lw: 2.4 });
  gust(P, 'WIND TODAY', 6, -78, 10.4, '#ffffff', { clip: b, edge: BLUE[4] });
  // the dial: a fan of four fields, from nothing to your hat
  const [cx, cy, r] = DIAL;
  P.add(poly(Array.from({ length: 25 }, (_, i) => [cx + Math.cos(Math.PI + (i / 24) * Math.PI) * (r + 3.4), cy + 2.6 + Math.sin(Math.PI + (i / 24) * Math.PI) * (r + 6)])), '#fffdf2', true, { lw: 1.8 });
  ['#f4ecfc', TEAL[1], GOLD[1], SOCK[1]].forEach((c, k) => {
    const a = Math.PI + (k / 4) * Math.PI;
    P.add(poly([[cx, cy], ...Array.from({ length: 6 }, (_, i) => [cx + Math.cos(a + (i / 5) * Math.PI * 0.25) * r, cy + Math.sin(a + (i / 5) * Math.PI * 0.25) * r])]), c, false);
    P.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], '#fffdf2', 1.6);
  });
  gust(P, 'TOMORROW', 27, -38.6, 5.6, BLUE[0], { clip: b, streaks: false, fat: 0.2 });
  gust(P, wind ? 'HATS OFF' : 'ALSO NONE', 27, -30, 5.6, GOLD[1], { clip: b, streaks: false, fat: 0.2 });
});
export const card = (wind) => piece(`sw:card:${wind ? 1 : 0}`, [-26, -3, 26, 24], (P) => {
  for (const x of [-12, 12]) P.stroke([[x, 5], [0, -1]], INK, 1.1);
  const b = P.add(poly([[-23, 4], [23, 5], [22, 21], [-22, 20]]), '#fffdf2', true, { lw: 1.7 });
  gust(P, wind ? 'WINDY!' : 'NONE', 1, 16.8, wind ? 9 : 10.4, SOCK[2], { clip: b, streaks: false });
});
export const needle = () => piece('sw:needle', [-24, -5, 6, 5], (P) => {
  P.add(poly([[-20, 0], [0, -2.6], [2, 0], [0, 2.6]]), SOCK[2], true, { lw: 1.4 });
  P.add(ell(0, 0, 3.2, 3.2), GOLD[1], true, { lw: 1.4 });
});

// ---------- the stall ----------
export const JARS = [[-42, 0], [-24, 1], [-6, 2], [12, 3], [30, 4]];
export const JARSHELF = -51;
export const stall = () => piece('sw:stall', [-72, -124, 72, 8], (P) => {
  for (const x of [-54, 54]) pole(P, x, 8, x, -86, 6, WOOD);
  P.add(rect(-52, -80, 104, 42), lin(0, -80, 0, -38, [[0, '#b084ac'], [0.5, '#d8a0b4'], [1, '#f0c0b8']]), true, { lw: 1.8 });
  P.add(soft(-56, -51, 112, 5, 2), WOOD[0], true, { lw: 1.7 });
  // the counter: crates, one per size of wind
  const c = P.add(soft(-62, -36, 124, 44, 3), lin(0, -36, 0, 8, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2.4 });
  for (const y of [-24, -12, 0]) P.stroke([[-62, y], [62, y]], rgba(WOOD[3], 0.6), 1.2, { clip: c });
  for (const x of [-21, 21]) P.stroke([[x, -34], [x, 8]], WOOD[3], 2, { clip: c });
  P.add(soft(-66, -40, 132, 7, 3), WOOD[0], true, { lw: 2 });
  const tag = (x, word, col) => {
    const t = P.add(poly([[x - 16, -27], [x + 16, -28], [x + 16, -15], [x - 16, -14]]), '#fffdf0', true, { lw: 1.5 });
    gust(P, word, x, -17.6, 6.6, col, { clip: t, streaks: false });
  };
  tag(-42, 'PUFF', TEAL[3]);
  tag(0, 'GUST', BLUE[3]);
  tag(42, 'GALE', SOCK[2]);
  // the awning, and over it the name
  P.detail(rect(-52, -80, 104, 16), lin(0, -78, 0, -62, [[0, rgba('#7c4c90', 0.4)], [1, rgba('#7c4c90', 0)]]));
  const frill = hem(-66, 66, -76, 16, 5);
  stripes(P, poly([[-66, -78], [-58, -92], [58, -92], [66, -78], ...frill]), [-66, -92, 66, -70], 16, [SOCK[0], TEAL[1], TEAL[2], TEAL[4]], { lw: 2.2 });
  const s = board(P, -62, -116, 124, 25, GOLD, { seed: 8, planks: 2, lw: 2.2 });
  gust(P, 'BOTTLED WIND', 6, -97.6, 11.6, SIGN, { clip: s, edge: '#fffdec' });
});
export const jar = (k) => piece(`sw:jar:${k}`, [-9, -22, 9, 3], (P) => {
  const C = [TEAL, BLUE, GOLD, ['#fff0f8', '#ffc0dc', '#f088b4', '#b04c84', '#58204c'], TEAL][k % 5];
  const b = P.add(soft(-7, -17, 14, 17, 4), '#f0fbf8', true, { lw: 1.6 });
  P.detail(rect(-8, -7, 16, 8), rgba(C[1], 0.45), { clip: b });
  P.stroke([[-4.4, -14], [-4.4, -5]], '#ffffff', 1.6, { clip: b });
});
export const cork = () => piece('sw:cork', [-7, -7, 7, 2], (P) => {
  P.add(poly([[-4.6, 0], [-5.4, -5], [5.4, -5], [4.6, 0]]), WOOD[1], true, { lw: 1.4 });
});
export const stalllamp = () => piece('sw:stalllamp', [-8, -4, 8, 20], (P) => {
  P.stroke([[0, -3], [0, 3]], INK, 1.2);
  P.add(soft(-5.4, 3, 10.8, 13, 4), rad(0, 10, 9, [[0, '#fffbe0'], [1, '#ffc868']]), true, { lw: 1.6 });
  P.add(soft(-4, 1, 8, 3, 1.4), GOLD[2], true, { lw: 1.4 });
  P.add(soft(-4, 15, 8, 3, 1.4), GOLD[2], true, { lw: 1.4 });
});

// ---------- the windmill ----------
export const MILL = { hub: [0, -128], wheel: [-62, -38], r: 34 };
export const mill = () => piece('sw:mill', [-50, -168, 50, 8], (P) => {
  const b = P.add(smooth([[-36, 8], [-33, -20], [-24, -70], [-21, -112], [0, -118], [21, -112], [24, -70], [33, -20], [36, 8]], 6), lin(-30, 0, 30, 0, [[0, WOOD[0]], [0.4, '#ffe0b4'], [1, WOOD[2]]]), true, { lw: 2.6 });
  for (const x of [-0.72, -0.4, -0.08, 0.26, 0.62]) P.stroke([[x * 20, -116], [x * 25, -60], [x * 36, 10]], rgba(WOOD[3], 0.45), 1.3, { clip: b });
  for (const [y, w] of [[-28, 34], [-84, 24]]) P.stroke(cr([[-w, y - 3], [0, y + 3], [w, y - 3]], false, 6), SOCK[1], 6, { clip: b });
  // patches, where the planks gave up
  for (const [x, y, r] of [[-14, -54, 0.12], [16, -46, -0.1]]) {
    P.add(poly([[x - 7, y - 5 + r * 8], [x + 7, y - 6 - r * 8], [x + 8, y + 5], [x - 6, y + 6]]), TEAL[1], true, { lw: 1.4 });
    for (const [a, c] of [[-4.6, -3], [5, -3.6], [5.4, 3], [-4, 3.6]]) P.detail(ell(x + a, y + c, 0.8, 0.8), '#fffdf0');
  }
  const w = P.add(soft(-7, -76, 14, 17, 7), lin(0, -76, 0, -59, [[0, '#8468a8'], [1, '#ecaca4']]), true, { lw: 1.8 });
  P.stroke([[0, -76], [0, -59]], WOOD[1], 1.6, { clip: w });
  P.stroke([[-7, -67], [7, -67]], WOOD[1], 1.6, { clip: w });
  const d = P.add(poly([[-10, 8], [-10, -20], [-6, -28], [6, -28], [10, -20], [10, 8]]), lin(0, -28, 0, 8, [[0, SOCK[1]], [1, SOCK[2]]]), true, { lw: 2 });
  P.stroke([[0, -28], [0, 8]], rgba(SOCK[3], 0.6), 1.2, { clip: d });
  P.detail(ell(6, -9, 1.5, 1.5), GOLD[1]);
  // its cap: a swirl of shingle
  const cap = P.add(smooth([[-27, -108], [-24, -128], [-6, -146], [12, -156], [20, -150], [14, -144], [25, -126], [27, -108], [0, -103]], 7), lin(0, -156, 0, -104, [[0, TEAL[1]], [1, TEAL[2]]]), true, { lw: 2.4 });
  for (const y of [-136, -126, -116]) P.stroke(Array.from({ length: 23 }, (_, i) => [-30 + i * 2.75, y + 3 * Math.abs(Math.sin(i * 0.9))]), rgba(TEAL[4], 0.4), 1.3, { clip: cap });
  P.stroke(cr([[-20, -126], [-5, -141], [12, -151]], false, 6), rgba('#ffffff', 0.7), 2.4, { clip: cap });
});
const QUILT = [SOCK[1], GOLD[1], TEAL[1], '#ffb8cc', BLUE[1], '#fff4dc'];
export const sails = () => piece('sw:sails', [-82, -82, 82, 82], (P) => {
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU;
    const q = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const cloth = P.add(poly([q(15, 3), q(72, 4), q(70, 24), q(17, 18)]), '#fff4dc', true, { lw: 2 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) P.detail(poly([q(14 + i * 15, 2 + j * 11), q(29 + i * 15, 2 + j * 11), q(29 + i * 15, 13 + j * 11), q(14 + i * 15, 13 + j * 11)]), QUILT[(i * 2 + j * 3 + k) % 6], { clip: cloth });
    for (let i = 1; i < 4; i++) P.stroke([q(14 + i * 15, 2), q(14 + i * 15, 25)], '#fffdf0', 1, { clip: cloth, dash: [2, 1.6] });
    P.stroke([q(14, 13), q(74, 13)], '#fffdf0', 1, { clip: cloth, dash: [2, 1.6] });
    P.add(poly([q(0, -2.6), q(76, -1.6), q(76, 2.4), q(0, 3)]), WOOD[1], true, { lw: 1.8 });
  }
  P.add(ell(0, 0, 8, 8), rad(-2, -2, 9, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 2 });
  P.detail(ell(0, 0, 2.4, 2.4), GOLD[4]);
});
export const millwheel = () => piece('sw:millwheel', [-40, -40, 40, 40], (P) => {
  const r = MILL.r;
  const l = Array.from({ length: 49 }, (_, i) => [Math.cos((i / 48) * TAU) * r, Math.sin((i / 48) * TAU) * r]);
  P.stroke(l, WOOD[3], 7.4);
  P.stroke(l, WOOD[1], 5);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * TAU;
    P.stroke([[Math.cos(a) * (r - 2), Math.sin(a) * (r - 2)], [Math.cos(a) * (r + 2), Math.sin(a) * (r + 2)]], k % 3 ? WOOD[3] : SOCK[1], k % 3 ? 1.2 : 2.6);
  }
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI;
    const q = [[Math.cos(a) * (r - 3), Math.sin(a) * (r - 3)], [-Math.cos(a) * (r - 3), -Math.sin(a) * (r - 3)]];
    P.stroke(q, WOOD[3], 2.8);
    P.stroke(q, WOOD[1], 1.4);
  }
});
export const wheelstand = () => piece('sw:wheelstand', [-30, -46, 30, 8], (P) => {
  for (const s of [-1, 1]) pole(P, s * 20, 8, s * 2, -38, 5, WOOD, { lw: 1.7 });
  P.add(ell(0, -38, 4, 4), GOLD[2], true, { lw: 1.5 });
});

// ---------- the road to Ember Crag ----------
export const road = () => piece('sw:road', [-54, -112, 50, 12], (P) => {
  // a cairn of round stones with the post wedged in it
  pole(P, 0, 2, -3, -92, 7, WOOD);
  for (const [x, y, rx, ry, c] of [[-17, 1, 12, 8, ST.coral], [16, 1, 13, 8, ST.apricot], [0, -1, 11, 8, ST.rose], [-8, -11, 9, 6, ST.cream], [9, -11, 9, 6, ST.coral]]) {
    const b = P.add(ell(x, y, rx, ry), rad(x - rx * 0.3, y - ry * 0.4, rx * 1.3, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, { lw: 2 });
    P.stroke([[x - rx, y + ry * 0.3], [x, y + ry * 0.6], [x + rx, y + ry * 0.3]], rgba(ST.deep, 0.24), 2.4, { clip: b });
  }
  const s = P.add(poly([[-42, -88], [30, -91], [44, -79], [31, -68], [-41, -67]]), lin(0, -90, 0, -67, [[0, '#ffb48c'], [1, SOCK[1]]]), true, { lw: 2.3 });
  P.stroke([[-40, -86], [29, -88.6]], rgba('#ffffff', 0.6), 1.4, { clip: s });
  gust(P, 'EMBER CRAG', -5, -74.6, 8.8, '#fffdf0', { clip: s, edge: '#b84c64', fat: 0.2, streaks: false });
});
// ---------- a rope ladder: every fourth rung tied on with a strip of sock ----------
export const ladder = (h) => piece(`sw:ladder:${h}`, [-16, -14, 16, h + 4], (P) => {
  for (const s of [-1, 1]) {
    const l = [];
    for (let y = -11; y <= h; y += 4) l.push([s * 8 + 0.5 * Math.sin(y * 0.14 + s), y]);
    const b = P.add(poly(ribbon(l, () => 4.4, { n: 2 })), lin(s * 8 - 2.2, 0, s * 8 + 2.2, 0, [[0, ROPE[0]], [0.45, ROPE[1]], [1, ROPE[2]]]), true, { lw: 1.7 });
    for (let y = -12; y < h; y += 4.4) P.stroke([[s * 8 - 2.6, y + 2.6], [s * 8 + 2.6, y]], rgba('#b48474', 0.42), 1, { clip: b });
  }
  for (let y = 5, k = 0; y < h - 3; y += 11.5, k++) {
    P.add(soft(-11.4, y - 1.9, 22.8, 3.9, 1.9), lin(0, y - 2, 0, y + 2, [[0, '#fff0d0'], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.5 });
    for (const s of [-1, 1]) {
      if (k % 4 === 1) {
        P.add(soft(s * 8 - 3.2, y - 3.2, 6.4, 6.4, 2.6), lin(0, y - 3, 0, y + 3, [[0, '#ffb09c'], [1, SOCK[2]]]), true, { lw: 1.4 });
        if (s > 0) P.add(smooth([[8, y + 2], [11, y + 3], [13.4, y + 10], [9.6, y + 8.4]], 4), SOCK[1], true, { lw: 1.2 });
      } else for (const d of [-1.3, 1.3]) P.stroke([[s * 8 - 2.8, y + d + 0.8], [s * 8 + 2.8, y + d - 0.8]], ROPE[0], 1.5);
    }
  }
});
export { wordWide };
