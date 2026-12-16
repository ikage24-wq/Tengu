// The summer room in Frozen Peak, the one place the day still runs: a cut in the ice with a whole summer's noon in it.
// The view out over the bay at its back, the lawn and the warm pond, the paper sun hung from the ceiling, what the snow
// women keep in there, and its two doors. Painted once in the map's own frame (props with their foot on 0, 0);
// index.js moves what moves.
import { piece } from '../bossart/kit.js';
import { letterWords, lettersReady } from '../lettering.js';
import { ROOM, POND, HALF } from './layout.js';
import { rgba, mixHex, lin, rad, poly, ell, soft, curve, rng, box, CORAL, LEMON, WOOD } from './paint.js';

const WOODLINE = '#7a5344';
const words = (key) => `${key}:${lettersReady() ? 1 : 0}`;
const GRASS = ['#d8f0a0', '#a6d97c', '#6fb868', '#4a8f62'];

// the cut itself, its top corners round (`d` inside it)
export function roomPath(L, d = 0) {
  const { x0, x1, top, y } = L.ROOM;
  const a = ROOM.arch;
  const p = new Path2D();
  p.moveTo(x0 + d, y + ROOM.turf);
  p.lineTo(x0 + d, top + a);
  p.quadraticCurveTo(x0 + d + 4, top + d + 4, x0 + a + 10, top + d);
  p.lineTo(x1 - a - 10, top + d);
  p.quadraticCurveTo(x1 - d - 4, top + d + 4, x1 - d, top + a);
  p.lineTo(x1 - d, y + ROOM.turf);
  p.closePath();
  return p;
}
export const HORIZON = 92; // the sea's line over the floor
export const RTILE = 400;
export const roomTiles = (L) => {
  const out = [];
  for (let x = L.ROOM.x0; x < L.ROOM.x1; x += RTILE) out.push([x, Math.min(L.ROOM.x1, x + RTILE)]);
  return out;
};
// the view: a noon sky, the bay, the headland with the snow women's favourite beach on it, the dunes
export const viewPiece = (L, a, b) => piece(`fp:room:view:${L.id}:${a}`, [a, L.ROOM.top - 2, b, L.ROOM.y + 2], (P) => {
  const { x0, x1, top, y } = L.ROOM;
  const c = roomPath(L);
  const w = x1 - x0;
  const sea = y - HORIZON;
  P.detail(poly([[x0, top], [x1, top], [x1, sea + 2], [x0, sea + 2]]), lin(0, top, 0, sea, [[0, '#8fd6f2'], [0.55, '#c9eef4'], [1, '#fff3d2']]), { clip: c });
  if (L.SUN) P.detail(poly([[x0, top], [x1, top], [x1, y], [x0, y]]), rad(L.SUN.x, top + 52, 420, [[0, rgba('#fff6cc', 0.95)], [0.3, rgba('#fff0bc', 0.5)], [1, rgba('#fff0bc', 0)]]), { clip: c });
  P.detail(poly([[x0, sea], [x1, sea], [x1, y], [x0, y]]), lin(0, sea, 0, y - 24, [[0, '#8fdde4'], [0.5, '#5fc6d8'], [1, '#a8ead8']]), { clip: c });
  P.stroke([[x0, sea], [x1, sea]], rgba('#ffffff', 0.7), 1.4, { clip: c });
  // the headland in the west of it, one small hut on it, and a low island in the east
  const head = curve([[x0 - 30, sea + 26], [x0 - 30, sea - 50], [x0 + w * 0.06, sea - 62], [x0 + w * 0.14, sea - 46], [x0 + w * 0.2, sea - 22], [x0 + w * 0.27, sea - 8], [x0 + w * 0.31, sea + 6], [x0 + w * 0.22, sea + 16]]);
  P.detail(head, lin(0, sea - 60, 0, sea + 20, [[0, '#b9e0a0'], [0.6, '#8ecb96'], [1, '#e8dcae']]), { clip: c });
  P.band(c, [[x0, sea - 40], [x0 + w * 0.1, sea - 36], [x0 + w * 0.2, sea - 10]], () => 10, rgba('#ffffff', 0.22), { blur: 3 });
  const hx = x0 + w * 0.105;
  P.detail(box(hx - 9, sea - 68, hx + 9, sea - 53, 2), '#fff8ea', { clip: c });
  P.detail(soft([[hx - 13, sea - 66], [hx, sea - 79], [hx + 13, sea - 66]], 3), '#f59a84', { clip: c });
  P.detail(curve([[x1 - w * 0.2, sea + 4], [x1 - w * 0.15, sea - 12], [x1 - w * 0.09, sea - 17], [x1 - w * 0.03, sea - 8], [x1 + 10, sea + 5], [x1 - w * 0.08, sea + 9]]), lin(0, sea - 18, 0, sea + 8, [[0, '#a9d8a8'], [1, '#dfe2b4']]), { clip: c });
  // the near shore and its dunes, the lawn's far edge
  P.detail(curve([[x0 - 20, y + 10], [x0 - 20, y - 44], [x0 + w * 0.12, y - 48], [x0 + w * 0.27, y - 36], [x0 + w * 0.45, y - 30], [x0 + w * 0.62, y - 34], [x0 + w * 0.8, y - 46], [x1 + 20, y - 52], [x1 + 20, y + 10]]), lin(0, y - 50, 0, y, [[0, '#fff0c8'], [1, '#f0dba0']]), { clip: c });
  const r = rng(19);
  for (let i = 0; i < 46; i++) {
    const x = x0 + ((i + r()) / 46) * w;
    const k = r();
    if (x < a - 20 || x > b + 20) continue;
    const gy = y - 22 - k * 8;
    for (const q of [-1, 0, 1]) P.stroke([[x + q * 3, gy + 6], [x + q * 5, gy - 4 - k * 5], [x + q * 8.5, gy - 8 - k * 7]], i % 3 ? '#9dcf86' : '#c0dc8e', 1.6, { clip: c });
  }
  P.detail(curve([[x0 - 20, y + 20], [x0 - 20, y - 18], [x0 + w * 0.2, y - 22], [x0 + w * 0.5, y - 14], [x0 + w * 0.78, y - 21], [x1 + 20, y - 17], [x1 + 20, y + 20]]), lin(0, y - 22, 0, y, [[0, GRASS[0]], [1, GRASS[1]]]), { clip: c });
});
// the floor: a lawn laid over the ice, daisies in it, the warm pond sunk in its stretch
export const lawnPiece = (L, a, b) => piece(`fp:room:lawn:${L.id}:${a}`, [a, L.ROOM.y - 26, b, L.ROOM.y + 46], (P) => {
  const { x0, x1, y } = L.ROOM;
  const F = L.FLOOR;
  const r = rng(31);
  const under = poly([[x0 - 2, y - 1], [x1 + 2, y - 1], [x1 + 2, y + 34], [x0 - 2, y + 34]]);
  P.detail(under, lin(0, y, 0, y + 36, [[0, GRASS[2]], [0.2, '#c99f74'], [0.42, '#b98a68'], [0.5, '#f2fbfd'], [0.62, rgba('#d8eff7', 0.9)], [1, rgba('#b4dcec', 0)]]));
  const turf = [];
  for (let x = x1 + 10; x >= x0 - 10; x -= 9) turf.push([x, y + 8 + r() * 6]);
  P.detail(curve([[x0 - 12, y - 1], [(x0 + x1) / 2, y - 1], [x1 + 12, y - 1], ...turf]), lin(0, y - 2, 0, y + 14, [[0, '#b9e68a'], [0.5, GRASS[1]], [1, GRASS[2]]]));
  for (let i = 0; i < 190; i++) {
    const x = x0 + ((i + r()) / 190) * (x1 - x0);
    const h = 3.6 + r() * 4.4;
    const t = r();
    if (x < a - 8 || x > b + 8 || (x > F.b0 - 4 && x < F.b1 + 4)) continue;
    P.stroke([[x, y + 2], [x + 0.8, y - h * 0.5], [x + (t - 0.4) * 5, y - h]], t < 0.5 ? GRASS[1] : '#c4e88c', 1.5);
    if (i % 9 === 4) {
      const c = ['#ffffff', '#ffd8e2', '#fff0a0'][Math.floor(t * 3)];
      for (let k = 0; k < 5; k++) P.detail(ell(x + Math.cos(k * 1.257) * 1.9, y - h - 1 + Math.sin(k * 1.257) * 1.7, 1.3, 1.2), c);
      P.detail(ell(x, y - h - 1, 1, 1), '#ffc24e');
    }
  }
  if (F.b1 > a - 20 && F.b0 < b + 20) {
    // the pond: a ring of smooth stones, warm water to its brim
    const m = (F.b0 + F.b1) / 2;
    const h = (F.b1 - F.b0) / 2;
    P.detail(ell(m, y - 4, h + 4, 15), lin(0, y - 20, 0, y + 10, [[0, '#f2e4cc'], [1, '#cfb695']]));
    P.detail(ell(m, y - 5, h - 4, 11.6), lin(0, y - 17, 0, y + 6, [[0, '#8be0dc'], [0.6, '#5cc7d2'], [1, '#b4f0e2']]));
    P.detail(ell(m - 30, y - 10, h * 0.5, 2.4), rgba('#ffffff', 0.5));
    const n = 24;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const sx = m + Math.cos(t) * (h + 1);
      const sy = y - 4 + Math.sin(t) * 13;
      const s = 7 + r() * 4;
      P.add(ell(sx, sy, s, s * 0.62), lin(0, sy - 6, 0, sy + 6, [[0, '#fff8ea'], [1, '#dcc7aa']]), true, { lc: '#a98a70', lw: 1.1 });
    }
  }
});
// the ice round the cut: a soft rounded rim, melting where the warmth reaches it
export const rimPiece = (L, a, b) => piece(`fp:room:rim:${L.id}:${a}`, [a, L.ROOM.top - 30, b, L.ROOM.y + 22], (P) => {
  const { x0, x1, top, y } = L.ROOM;
  const r = rng(53);
  const outer = new Path2D();
  outer.rect(x0 - 40, top - 40, x1 - x0 + 80, y - top + 100);
  const hole = roomPath(L, 8);
  const ring = new Path2D();
  ring.addPath(roomPath(L, -16));
  ring.addPath(hole);
  P.detail(ring, lin(0, top - 16, 0, y, [[0, '#f2fbff'], [0.3, '#cfeaf6'], [1, '#a7d4ea']]), { rule: 'evenodd' });
  P.items.push({ path: hole, line: false, strokeOnly: '#5f93b8', slw: 1.5 });
  P.items.push({ path: roomPath(L, 4), line: false, strokeOnly: rgba('#ffffff', 0.85), slw: 2.2 });
  P.items.push({ path: roomPath(L, 11), line: false, strokeOnly: rgba('#ffd9a0', 0.6), slw: 4, blur: 1.5 });
  // drips along its ceiling, rounded, a bead on some
  for (let x = x0 + 78; x < x1 - 70; x += 17 + r() * 24) {
    const h = 5 + r() * 12;
    const w = 4 + r() * 3;
    if (x < a - 16 || x > b + 16) continue;
    P.detail(curve([[x - w, top + 6], [x + w, top + 6], [x + w * 0.66, top + 8 + h * 0.6], [x, top + 10 + h], [x - w * 0.66, top + 8 + h * 0.6]]), lin(0, top + 6, 0, top + 10 + h, [[0, '#e6f6fc'], [1, '#b4dcee']]));
    P.detail(ell(x - 1, top + 8 + h * 0.5, 0.9, h * 0.24), rgba('#ffffff', 0.9));
  }
});
// where its drips hang (a few, for the drops that fall off them)
export const roomDrips = (L) => [0.08, 0.19, 0.36, 0.62, 0.74, 0.91].map((u) => [L.ROOM.x0 + (L.ROOM.x1 - L.ROOM.x0) * u, L.ROOM.top + 20]);

// the paper sun: cut and pasted, hung on a cord, a light in it
export const SUNLIGHT = { r: 26, y: 52 };
export const sunRays = () => piece('fp:sun:rays', [-46, -46, 46, 46], (P) => {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const t = (l, o) => [Math.cos(a) * l - Math.sin(a) * o, Math.sin(a) * l + Math.cos(a) * o];
    P.add(curve([t(20, -7), t(31, -6.4), t(i % 2 ? 41 : 37, 0), t(31, 6.4), t(20, 7)]), i % 2 ? '#ffd166' : '#ffb85c', true, { lc: '#c47f3c', lw: 1.2 });
  }
});
export const sunPiece = () => piece('fp:sun', [-30, -30, 30, 30], (P) => {
  const b = ell(0, 0, 26, 26);
  P.add(b, rad(-5, -6, 36, [[0, '#fffdf0'], [0.5, '#fff0ae'], [1, '#ffd25e']]), true, { lc: '#c47f3c', lw: 1.5 });
  for (const k of [-16, -8, 0, 8, 16]) P.stroke([0, 1, 2, 3, 4, 5, 6].map((i) => [k * Math.sin((i / 6) * Math.PI), -26 + (i / 6) * 52]), rgba('#e8a648', 0.45), 1, { clip: b });
});
export const paperPiece = (k) => piece(`fp:paper:${k}`, [-14, -20, 14, 22], (P) => {
  const c = ['#ffb1a4', '#ffe08c', '#a8e4d0', '#d2bcf8'][k % 4];
  const b = curve([[-5, -14], [5, -14], [11, -7], [12, 0], [11, 7], [5, 14], [-5, 14], [-11, 7], [-12, 0], [-11, -7]]);
  P.add(b, rad(0, 0, 17, [[0, '#fffbe6'], [0.5, mixHex(c, '#ffffff', 0.35)], [1, c]]), true, { lc: mixHex(c, '#8a4a52', 0.5), lw: 1.3 });
  for (const y of [-8, 0, 8]) P.stroke([[-12, y - 1], [0, y + 1.4], [12, y - 1]], rgba(mixHex(c, '#8a4a52', 0.5), 0.3), 0.9, { clip: b });
  P.add(box(-5, -17, 5, -12.6, 1.4), WOOD[1], true, { lc: WOODLINE, lw: 1 });
  P.stroke([[0, 14], [0, 20]], mixHex(c, '#8a4a52', 0.3), 1.6);
});

// ---------- what they keep in there ----------
export const deckChair = () => piece('fp:deckchair', [-36, -48, 36, 4], (P) => {
  const o = { lc: WOODLINE, lw: 1.3 };
  P.add(poly([[-30, 1], [-26.6, 1], [15, -43], [12, -45]]), WOOD[1], true, o);
  P.add(poly([[26, 1], [29.6, 1], [-12, -27], [-15, -25]]), WOOD[0], true, o);
  const c = curve([[14, -43], [18, -40], [6, -20], [-6, -13], [-24, -19], [-26, -22], [-22, -23.6], [-6, -18.6], [2, -24]]);
  P.add(c, '#fff8ea', true, { lc: '#3f8f8c', lw: 1.3 });
  for (const [p, q] of [[[12, -38], [7, -30]], [[2, -24], [-2, -14]], [[-12, -22], [-14, -14]]]) P.band(c, [p, [(p[0] + q[0]) / 2 + 1, (p[1] + q[1]) / 2], q], 5, '#8fd8cc');
  P.add(box(-29, -2, 30, 1.2, 1.6), WOOD[0], true, o);
});
export const chairTowel = () => piece('fp:deckchair:towel', [-9, -3, 10, 24], (P) => {
  const t = soft([[-7, 0], [8, -1], [7.4, 19], [1, 21], [-6.6, 19.4]], 2.4);
  P.add(t, '#ffd6de', true, { lc: '#b0607e', lw: 1.2 });
  for (const y of [5, 11]) P.detail(box(-10, y - 1.3, 11, y + 1.3, 1), '#ffffff', { clip: t });
});
// Lady Fubuki's own lounger: its seat 22 over the lawn and its back raised to her 50 degrees (render/fubuki: lounge), her
// feet to the west, a fringed shade of her own colours over its cushion
export const loungerPiece = () => piece('fp:lounger', [-80, -76, 70, 6], (P) => {
  const a = (50 * Math.PI) / 180;
  const q = (t, o) => [6 + Math.sin(a) * t + Math.cos(a) * o, -20 - Math.cos(a) * t + Math.sin(a) * o];
  const o = { lc: '#6f7cae', lw: 1.3 };
  const W = lin(0, -20, 0, 2, [[0, '#ffffff'], [1, '#cfd9f0']]);
  for (const x of [-62, -24, 12, 36]) P.add(curve([[x - 2.4, 2], [x - 1.8, -8], [x - 2.4, -17], [x + 2.4, -17], [x + 1.8, -8], [x + 2.4, 2]]), W, true, o);
  P.add(box(-70, -19, 14, -13.6, 2.6), W, true, o);
  P.add(poly([q(-2, 3), q(58, 3), q(58, 8), q(-2, 8)]), '#e6ecfa', true, o);
  P.add(poly([q(36, 6), q(32, 6), [34, -15], [38, -15]]), '#d4dcf2', true, { ...o, lw: 1.1 });
  const c = curve([[-70, -19], [-72, -22], [-69, -25], [-30, -24.6], [0, -24.4], q(4, -2), q(30, -1.4), q(58, -1.6), q(62, 2), q(58, 5), q(28, 5), q(2, 5), [-4, -18.6], [-36, -18.6]]);
  P.add(c, lin(0, -60, 0, -18, [[0, '#fff3f6'], [1, '#ffd2dc']]), true, { lc: '#a8566a', lw: 1.4 });
  for (let k = 0; k < 7; k++) P.band(c, [[-64 + k * 10, -27], [-64 + k * 10, -17]], 3.2, '#ff9db0');
  for (let k = 0; k < 5; k++) P.band(c, [q(7 + k * 11, -4), q(7 + k * 11, 8)], 3.2, '#ff9db0');
  const h = q(56, -3);
  P.add(ell(h[0], h[1], 6.6, 4.3, a - Math.PI / 2 + 0.35), '#ffffff', true, { lc: '#8fa0d0', lw: 1.1 });
});
export const CANOPY = { y: -92, w: 62 };
export const parasolPole = () => piece('fp:parasol:pole', [-6, -100, 6, 4], (P) => {
  P.add(box(-2, -98, 2, 2, 1.6), lin(-2, 0, 2, 0, [[0, '#ffffff'], [1, '#d9cbb4']]), true, { lc: WOODLINE, lw: 1.2 });
});
export const parasolTop = () => piece('fp:parasol:top', [-68, -34, 68, 14], (P) => {
  const w = CANOPY.w;
  const n = 7;
  const hem = [];
  for (let i = n; i >= 0; i--) {
    const u = (i / n) * 2 - 1;
    hem.push([u * w, 4 - 4 * (1 - u * u)]);
    if (i) hem.push([(((i - 0.5) / n) * 2 - 1) * w, 9 - 3 * (1 - (((i - 0.5) / n) * 2 - 1) ** 2)]);
  }
  const c = curve([[-w, 2], [-w * 0.8, -12], [-w * 0.42, -24], [0, -29], [w * 0.42, -24], [w * 0.8, -12], [w, 2], ...hem.slice(1, -1)]);
  P.add(c, lin(0, -29, 0, 8, [[0, '#fffdf4'], [1, '#ffe7c6']]), true, { lc: '#b0575a', lw: 1.5 });
  for (const [u0, u1] of [[-1, -0.7], [-0.4, -0.12], [0.14, 0.42], [0.7, 1]]) P.detail(curve([[0, -31], [w * u0 * 0.66, -18], [w * u0, 12], [w * (u0 + u1) * 0.5, 14], [w * u1, 12], [w * u1 * 0.66, -18]]), '#ff8f80', { clip: c });
  P.detail(curve([[-w * 0.7, -10], [-w * 0.3, -23], [0, -27], [w * 0.1, -24], [-w * 0.2, -18], [-w * 0.5, -6]]), rgba('#ffffff', 0.4), { clip: c, blur: 1.5 });
  P.add(ell(0, -30, 3.4, 3), LEMON, true, { lc: '#a8793a', lw: 1.1 });
});
// sunflowers: [x, height, size, which way they lean]
export const SUNFLOWERS = [[-21, -62, 1, -1], [-5, -76, 1.15, 0], [12, -56, 0.9, 1], [23, -68, 1, 1]];
export const stalksPiece = () => piece('fp:flowers:stalks', [-34, -78, 36, 4], (P) => {
  for (const [x, h, , d] of SUNFLOWERS) {
    const pts = [[x * 0.6, 2], [x * 0.75 + d, h * 0.5], [x, h]];
    P.stroke(pts, '#4a8f62', 4.4);
    P.stroke(pts, '#8fcf7c', 2.6);
    for (const [u, s] of [[0.36, 1], [0.6, -1]]) {
      const X = x * (0.6 + 0.3 * u);
      const Y = h * u;
      P.add(curve([[X, Y], [X + s * 7, Y - 8], [X + s * 15, Y - 5], [X + s * 13, Y + 1], [X + s * 6, Y + 3]]), '#a0da86', true, { lc: '#4a8f62', lw: 1.1 });
    }
  }
});
export const flowerHead = () => piece('fp:flowers:head', [-17, -17, 17, 17], (P) => {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    P.add(ell(Math.cos(a) * 10, Math.sin(a) * 10, 5.6, 3.6, a), i % 2 ? '#ffd45e' : '#ffe07a', true, { lc: '#b9853a', lw: 1 });
  }
  P.add(ell(0, 0, 7.4, 7.2), rad(-2, -2, 9, [[0, '#d99a62'], [1, '#a5673f']]), true, { lc: '#7a4a34', lw: 1.1 });
  P.detail(ell(-2, -2.4, 2.4, 1.8), rgba('#ffe0b4', 0.5));
});
export const STALL_CONES = [[-30, -50, 0], [-12, -50, 1], [6, -50, 2]];
export const stallPiece = () => piece(words('fp:stall'), [-66, -112, 66, 4], (P) => {
  const o = { lc: '#8a5f52', lw: 1.5 };
  for (const x of [-52, 52]) P.add(box(x - 2.6, -90, x + 2.6, 1, 1.6), WOOD[0], true, { ...o, lw: 1.3 });
  P.add(box(-58, -38, 58, 2, 4), lin(0, -38, 0, 2, [[0, '#fff3dc'], [1, '#f2d3ac']]), true, o);
  for (const x of [-38, -19, 0, 19, 38]) P.stroke([[x, -33], [x, 0]], rgba('#c99a70', 0.45), 1.2);
  P.add(box(-62, -44, 62, -36, 3), WOOD[0], true, o);
  letterWords(P, 0, -21, 'SNOW CONES', 'fpStall', 100);
  letterWords(P, 0, -9, '(warm)', 'fpStallSmall', 60);
  // bottles of syrup
  for (const [x, c] of [[26, '#ff8fa0'], [35, '#ffd45e'], [44, '#8fd8cc']]) {
    P.add(curve([[x - 3.6, -44], [x - 3.6, -55], [x - 1.4, -60], [x + 1.4, -60], [x + 3.6, -55], [x + 3.6, -44]]), c, true, { lc: mixHex(c, '#7a4a52', 0.5), lw: 1 });
    P.detail(ell(x - 1.4, -52, 0.9, 3.4), rgba('#ffffff', 0.8));
  }
  const A = curve([[-64, -86], [-56, -101], [0, -107], [56, -101], [64, -86], [53, -80], [42, -86], [32, -80], [21, -86], [11, -80], [0, -86], [-11, -80], [-21, -86], [-32, -80], [-42, -86], [-53, -80]]);
  P.add(A, '#fffaf0', true, o);
  for (const x of [-53, -11, 32]) P.detail(ell(x, -93, 10, 20), CORAL, { clip: A });
  for (const x of [-32, 11, 53]) P.detail(ell(x, -93, 10, 20), '#ffd98a', { clip: A });
}, { out: '#8a5f52', lw: 1.5 });
export const snowCone = (k) => piece(`fp:stall:cone:${k}`, [-8, -14, 8, 12], (P) => {
  const c = ['#ff9db0', '#ffdc72', '#9fe0d2'][k];
  P.add(soft([[-5.4, -2], [5.4, -2], [0, 10]], 2), '#fff6ea', true, { lc: '#a98a70', lw: 1.1 });
  P.add(curve([[-6.6, -1.6], [-6, -9], [0, -12.4], [6, -9], [6.6, -1.6], [0, 0]]), lin(0, -12, 0, 0, [[0, '#ffffff'], [1, c]]), true, { lc: mixHex(c, '#7a4a52', 0.5), lw: 1.1 });
});

// ---------- its doors ----------
export const DOOR = { w: 46, h: 74 };
const arch = (w, h, x = 0, y = 2) => {
  const p = new Path2D();
  p.moveTo(x - w / 2, y);
  p.lineTo(x - w / 2, -h + w * 0.4);
  p.quadraticCurveTo(x - w / 2, -h, x, -h);
  p.quadraticCurveTo(x + w / 2, -h, x + w / 2, -h + w * 0.4);
  p.lineTo(x + w / 2, y);
  p.closePath();
  return p;
};
export const doorFrame = () => piece('fp:rdoor:frame', [-HALF.door, -92, HALF.door, 4], (P) => {
  P.add(arch(DOOR.w + 18, DOOR.h + 12), lin(0, -88, 0, 2, [[0, '#ffffff'], [0.5, '#dff1f9'], [1, '#a9d2e8']]), true, { lc: '#4a7ca4', lw: 1.6 });
  P.add(arch(DOOR.w, DOOR.h), lin(0, -74, 0, 2, [[0, '#fff0c0'], [1, '#ffcf8c']]), true, { lc: '#b07a4a', lw: 1.3 });
  P.detail(curve([[-34, -62], [-30, -84], [0, -90], [30, -84], [34, -62], [22, -76], [0, -82], [-22, -76]]), '#ffffff');
});
// its leaf, hinged on x = 0 and lying out to +x (drawn narrower as it opens)
export const doorLeaf = () => piece(words('fp:rdoor:leaf'), [-3, -DOOR.h - 2, DOOR.w + 3, 4], (P) => {
  const w = DOOR.w;
  const d = arch(w - 3, DOOR.h - 2, w / 2);
  P.add(d, lin(0, -72, 0, 2, [[0, '#8fd8cc'], [0.6, '#63bcb6'], [1, '#4a9fa4']]), true, { lc: '#2f6f7c', lw: 1.5 });
  for (const x of [12, 23, 34]) P.stroke([[x, -66], [x, 0]], rgba('#2f6f7c', 0.3), 1.2, { clip: d });
  P.stroke([[4, -50], [5, -4]], rgba('#ffffff', 0.5), 2, { clip: d });
  // its porthole, warm
  P.add(ell(w / 2, -54, 8.6, 8.6), rad(w / 2, -54, 9, [[0, '#fffbe0'], [1, '#ffcf7c']]), true, { lc: '#2f6f7c', lw: 1.4 });
  P.stroke([[w / 2 - 8, -54], [w / 2 + 8, -54]], '#eafaf6', 1.6);
  P.stroke([[w / 2, -62], [w / 2, -46]], '#eafaf6', 1.6);
  // its board
  P.stroke([[w / 2 - 12, -40], [w / 2, -44.6], [w / 2 + 12, -40]], '#fff4dc', 1.2);
  P.add(box(5, -40, w - 5, -20, 3), '#fffaf0', true, { lc: '#b0575a', lw: 1.2 });
  letterWords(P, w / 2, -34.6, 'MEMBERS', 'fpTag', w - 13);
  letterWords(P, w / 2, -26, 'ONLY', 'fpTag', w - 13);
  P.add(ell(w - 8, -14, 2.6, 2.6), '#ffd86a', true, { lc: '#a8793a', lw: 1 });
  // frost grown in from its edges
  P.detail(curve([[0, 2], [0, -14], [6, -7], [14, -3], [24, -2], [34, -4], [w, -12], [w, 2]]), rgba('#ffffff', 0.9), { clip: d });
}, { out: '#2f6f7c', lw: 1.5 });

// the pond's near edge, in front of whoever wades in it
export const pondLip = (L) => piece(`fp:pond:lip:${L.id}`, [L.FLOOR.b0 - 12, L.FLOOR.y - 14, L.FLOOR.b1 + 12, L.FLOOR.y + 16], (P) => {
  const F = L.FLOOR;
  const m = (F.b0 + F.b1) / 2;
  const h = (F.b1 - F.b0) / 2;
  const r = rng(66);
  P.detail(curve([[F.b0 + 8, F.y + POND.surf + 2], [m, F.y + POND.surf + 5], [F.b1 - 8, F.y + POND.surf + 2], [F.b1 - 24, F.y + 6], [m, F.y + 10], [F.b0 + 24, F.y + 6]]), lin(0, F.y - 8, 0, F.y + 9, [[0, rgba('#8be6e0', 0.5)], [1, rgba('#6fd0d6', 0.85)]]));
  for (let i = 0; i <= 11; i++) {
    const t = 0.06 + (i / 11) * (Math.PI - 0.12);
    const s = 7.4 + r() * 3.6;
    const sy = F.y - 4 + Math.sin(t) * 13;
    P.add(ell(m + Math.cos(t) * (h + 1), sy, s, s * 0.62), lin(0, sy - 6, 0, sy + 6, [[0, '#fff8ea'], [1, '#dcc7aa']]), true, { lc: '#a98a70', lw: 1.1 });
  }
});
export const bathDuck = () => piece('fp:pond:duck', [-11, -16, 12, 5], (P) => {
  const o = { lc: '#b07f36', lw: 1.2 };
  P.add(curve([[-9, -2], [-3, -6], [4, -5], [11, -8], [9, 1], [1, 3.4], [-6, 3]]), '#ffd95e', true, o);
  P.add(ell(-4, -9, 5, 4.8), '#ffe27a', true, o);
  P.add(curve([[-8, -9.4], [-11, -8], [-8, -6.6]]), '#ff9350', true, { ...o, lw: 0.9 });
  P.detail(ell(-5.2, -10, 0.9, 1.1), '#5a4a3a');
  // (its sunglasses: she lent it a pair)
  P.stroke([[-8, -10.4], [-2.6, -10.2]], '#4a4486', 2.2);
});
export const sailPiece = () => piece('fp:room:sail:far', [-16, -26, 16, 7], (P) => {
  P.detail(curve([[-13, -1], [0, 0], [13, -1], [9, 4], [-8, 4]]), '#fff8ea');
  P.detail(soft([[-1, -23], [-1, -3], [-12, -3]], 3), '#ffffff');
  P.detail(soft([[2, -18], [2, -3], [11, -3]], 3), '#ffb8a6');
});
export const puffCloud = (k) => piece(`fp:room:cloud:far:${k}`, [-40, -18, 40, 12], (P) => {
  const at = k ? [[-20, 3, 9], [-6, -3, 12], [10, -1, 10], [23, 4, 7]] : [[-26, 4, 8], [-12, -2, 11], [5, -6, 13], [20, 0, 10], [31, 5, 6]];
  for (const [x, y, s] of at) P.detail(ell(x, y, s * 1.16, s * 0.84), lin(0, -18, 0, 12, [[0, '#ffffff'], [1, '#eaf6f8']]));
});
export const butterfly = (k) => piece(`fp:room:butterfly:${k}`, [0, -8, 9, 7], (P) => {
  // one side of it: a wing, folded live
  const c = k ? '#ffd26a' : '#ffa6c4';
  P.add(curve([[0.4, 0], [3, -6.6], [8, -6], [7, -1], [0.8, 0.4]]), c, true, { lc: mixHex(c, '#7a4a72', 0.5), lw: 0.9 });
  P.add(curve([[0.4, 0.4], [6, 0.6], [6.4, 4.6], [2.6, 5.4]]), mixHex(c, '#ffffff', 0.3), true, { lc: mixHex(c, '#7a4a72', 0.5), lw: 0.9 });
});

export const roomPieces = (L) => [
  ...roomTiles(L).flatMap(([a, b]) => [viewPiece(L, a, b), lawnPiece(L, a, b), rimPiece(L, a, b)]), sunRays(), sunPiece(), ...[0, 1, 2, 3].map(paperPiece), deckChair(), chairTowel(), loungerPiece(), parasolPole(), parasolTop(), stalksPiece(), flowerHead(),
  stallPiece(), ...[0, 1, 2].map(snowCone), doorFrame(), doorLeaf(), pondLip(L), bathDuck(), sailPiece(), puffCloud(0), puffCloud(1), butterfly(0), butterfly(1),
];
