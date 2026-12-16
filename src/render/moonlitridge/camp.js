// The big things of the camp, each painted once with its own light in it: the star and the frame over it, the plain fire that
// takes its place, the den's great pot, the pines, the stew line, the bridge, and the two ways out.
import { C, lit, poly, cr, lin, rad, rgba, mixHex, ribbon, swell, box, ell, hash, down, round, flat } from './paint.js';
import { write } from './letters.js';
import { pawPath, moonPath, starPath } from './stalls.js';

const cr2 = (pts, n = 4) => poly(cr(pts, true, n));
const STAR_L = [[0, -50, 190, '#ffb45c', 1], [0, -70, 110, '#ffd488', 0.9]];
// A shape that stands: smooth all the way round from one foot to the other, and straight across between them (a closed
// curve bulges out under its corners, and that bulge hangs below the floor).
const standing = (pts, n) => {
  const i = pts.findIndex((q, k) => q[1] > 0 && pts.at(k - 1)[1] > 0);
  return poly(cr([...pts.slice(i), ...pts.slice(0, i)], false, n));
};
const trunk = (P, pts, w, c = C.wood) => {
  const foot = pts[0][1] > 0 && pts[1][1] < -10 ? pts[0][1] : Infinity; // (one that stands ends flat)
  const me = P.add(poly(ribbon(pts, typeof w === 'function' ? w : () => w, { n: 6 }).map(([x, y]) => [x, Math.min(y, foot)])), c[1]);
  const off = (d) => pts.map(([x, y]) => [x + d, y]);
  const W = typeof w === 'function' ? w(0.5) : w;
  P.band(me, off(-W * 0.22), () => W * 0.3, rgba(c[0], 0.85), { blur: 0.6 });
  P.band(me, off(W * 0.3), () => W * 0.36, rgba(c[2], 0.85), { blur: 0.8 });
  return me;
};

// ---------- the star ----------
// A plump star that came down on one point and stuck. It is still warm: pale at the heart, deep gold at the tips.
const TILT = 0.16;
const starOut = (r, inner = 0.6) => Array.from({ length: 10 }, (_, i) => { const g = TILT - Math.PI / 2 + (i / 10) * Math.PI * 2; const q = (i % 2 ? r * inner : r) * (i === 2 ? 1.06 : i === 8 ? 0.97 : 1); return [Math.cos(g) * q, -48 + Math.sin(g) * q]; });
const starShape = (r) => { const p = starOut(r); const q = []; p.forEach(([x, y], i) => { if (i % 2) return q.push([x, y]); const l = Math.hypot(x, y + 48); const [tx, ty] = [-(y + 48) / l, x / l]; const k = r * 0.115; return q.push([x * 0.985 - tx * k, -48 + (y + 48) * 0.985 - ty * k], [x * 0.985 + tx * k, -48 + (y + 48) * 0.985 + ty * k]); }); return poly(cr(q, true, 6)); };
export const starPiece = () => flat(lit('mr:star', [-70, -118, 70, 18], (P) => {
  P.add(starShape(60), '#f5b04a');
}, { lamps: STAR_L, amb: '#ffffff', glow: (P) => {
  const me = P.add(starShape(60), rad(-4, -52, 66, [[0, '#fffbe0'], [0.36, '#fff0b0'], [0.7, '#ffd268'], [1, '#f7a84c']]));
  // each arm is two soft planes meeting along its middle
  const o = starOut(60);
  for (let i = 0; i < 10; i += 2) {
    const n = o[(i + 1) % 10];
    P.detail(poly([[0, -48], o[i], n]), rgba('#f09a44', 0.22), { clip: me, blur: 2.2 });
    P.band(me, [[0, -48], [o[i][0] * 0.55, -48 + (o[i][1] + 48) * 0.55], o[i]], (u) => 3 * (1 - u) + 0.8, rgba('#fffdf0', 0.6), { blur: 1.1 });
  }
  // where it hit: a couple of cooled, darker dents
  for (const [x, y, r] of [[25, -62, 4.2], [-12, -28, 3.2]]) {
    P.detail(ell(x, y, r, r * 0.8, 0.3), rgba('#eea04a', 0.6), { clip: me });
    P.detail(ell(x - 0.6, y + r * 0.34, r * 0.8, r * 0.44, 0.3), rgba('#fff6cc', 0.75), { clip: me });
  }
  P.detail(ell(-20, -64, 12, 4, -0.7), rgba('#ffffff', 0.75), { clip: me, blur: 1 });
} }));
// the ring of stones it sits in, in two halves: behind it and in front
export const ringPiece = (front, home) => lit(`mr:ring:${front ? 'f' : 'b'}:${home ? 1 : 0}`, [-98, -24, 98, 8], (P) => {
  const n = front ? 9 : 8;
  if (front) P.detail(cr2([[-80, 3], [-50, -6], [50, -6], [80, 3], [40, 6], [-40, 6]]), rgba(home ? '#8a6a78' : '#ffbe6a', 0.9), { blur: 1.5 });
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const x = -84 + u * 168;
    const y = (front ? 1.5 : -8) + (front ? -5 : 3) * (2 * u - 1) ** 2;
    const w = 11 + hash(k, front ? 3 : 4) * 3;
    const h = (front ? 12 : 11) + hash(k, 9) * 5;
    const c = mixHex(C.stone[0], C.stone[1], hash(k, 5));
    const me = P.add(cr2([[x - w, y + 2], [x - w * 0.94, y - h * 0.56], [x - w * 0.42, y - h], [x + w * 0.5, y - h * 0.94], [x + w * 0.98, y - h * 0.42], [x + w, y + 2]], 5), lin(x - w, y - h, x + w * 0.3, y + 3, [[0, mixHex(c, '#ffffff', 0.4)], [0.5, c], [1, C.stone[2]]]));
    P.detail(poly([[x + w * 0.1, y - h], [x + w * 1.2, y - h], [x + w * 1.2, y + 4], [x + w * 0.4, y + 4]]), rgba(C.stone[3], 0.26), { clip: me });
    // the side that faces the star has gone pink from the heat
    P.detail(ell(x - Math.sign(x) * w * 0.7, y - h * 0.7, w * 0.8, h * 0.6), rgba('#ffb088', home ? 0.2 : 0.55), { clip: me, blur: 2 });
  }
}, { lamps: STAR_L });
export const framePiece = () => lit('mr:frame', [-112, -156, 112, 6], (P) => {
  for (const s of [-1, 1]) {
    trunk(P, [[s * 104, 2], [s * 100, -70], [s * 98, -148]], (u) => 9 - 2 * u);
    trunk(P, [[s * 109, -150], [s * 101, -134]], 6);
  }
  trunk(P, [[-110, -134], [-40, -139], [40, -139], [110, -134]], 8);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) P.add(poly(ribbon([[s * 98 - 6, -141 + k * 3], [s * 98 + 6, -138 + k * 3]], () => 2.6, { n: 2 })), k % 2 ? C.cream[1] : C.cream[2], k === 0);
}, { lamps: STAR_L });
// a stew pot on its chain, hung from (0, 0)
export const hangPot = () => flat(lit('mr:hangpot', [-22, -2, 22, 52], (P) => {
  P.add(poly(ribbon([[0, 0], [0, 14]], () => 1.8, { n: 3 })), C.iron[1]);
  P.stroke(cr([[-15, 26], [-9, 15], [0, 12.6], [9, 15], [15, 26]], false, 6), C.iron[1], 1.8);
  const me = P.add(cr2([[-16, 25], [-18.6, 34], [-13, 45], [0, 48], [13, 45], [18.6, 34], [16, 25]]), round(-18, 18, C.iron));
  P.add(ell(0, 25.4, 17, 3.8), C.iron[0]);
  P.add(ell(0, 25.4, 14.4, 2.8), '#f2a04e', false);
  P.detail(ell(0, 47, 15, 7), rgba('#ffb05c', 0.75), { clip: me, blur: 2 });
}, { lamps: [[0, 60, 90, '#ffb45c', 1]] }));
export const stickPiece = () => flat(lit('mr:stick', [-4, -52, 14, 3], (P) => {
  trunk(P, [[0, 2], [2, -26], [7, -44]], 2);
  for (const [x, y] of [[5.6, -38], [8, -46]]) P.add(cr2([[x - 4, y - 3], [x + 3, y - 4.4], [x + 4.4, y + 2.4], [x - 2.6, y + 4]]), rad(x - 1, y - 1, 6, [[0, '#ffffff'], [1, '#f2dccb']]));
}, { lamps: [[10, -40, 90, '#ffc070', 1]] }));
export const toastPiece = () => flat(lit('mr:toast', [-4, -52, 14, 3], (P) => {
  for (const [x, y] of [[5.6, -38], [8, -46]]) P.detail(cr2([[x - 4, y - 3], [x + 3, y - 4.4], [x + 4.4, y + 2.4], [x - 2.6, y + 4]]), rad(x + 2, y + 1, 7, [[0, '#d88a48'], [1, '#f0b878']]));
}, { lamps: [[10, -40, 90, '#ffc070', 1]] }));
// the logs of the plain fire, after the star has gone home
export const logsPiece = () => lit('mr:logs', [-46, -26, 46, 6], (P) => {
  for (const [a, b] of [[[-36, 0], [20, -13]], [[36, 1], [-20, -13]], [[-24, 3], [26, 3]]]) {
    trunk(P, [a, b], 10);
    P.add(ell(a[0], a[1], 5, 5.4), rad(a[0], a[1], 6, [[0, C.wood[0]], [1, C.wood[1]]]));
    P.stroke(cr([[a[0] - 2.4, a[1]], [a[0], a[1] - 2.6], [a[0] + 2.4, a[1]], [a[0], a[1] + 2.4]], true, 4), C.wood[2], 0.8);
  }
}, { lamps: [[0, -20, 90, '#ff9c4a', 1]] });
// one tongue of flame, root at (0, 0), 40 high
export const flamePiece = (k) => flat(lit(`mr:flame:${k}`, [-16, -44, 16, 4], (P) => P.add(ell(0, 0, 0.1), '#ffffff', false), { glow: (P) => {
  const T = [(s) => [[0, 2], [-11 * s, -4], [-11 * s, -15 * s], [-4 * s, -25 * s], [-1, -40 * s], [5 * s, -27 * s], [10 * s, -17 * s], [11 * s, -5]], (s) => [[0, 2], [-10 * s, -5], [-8 * s, -17 * s], [2 * s, -26 * s], [5, -36 * s], [8 * s, -24 * s], [11 * s, -13 * s], [9 * s, -3]]][k];
  P.detail(cr2(T(1), 6), lin(0, 2, 0, -40, [[0, '#ffb04a'], [0.6, '#f98248'], [1, '#e8605a']]));
  P.detail(cr2(T(0.62), 6), lin(0, 2, 0, -26, [[0, '#fff0b0'], [1, '#ffc050']]));
} }));

// ---------- the den's pot ----------
// The biggest pot the pack has, on its coals in the mouth of the den. Its lid is a piece of its own: you jump on it.
export const bigPot = (h, w) => lit(`mr:bigpot:${h}:${w}`, [-w / 2 - 18, -h - 6, w / 2 + 18, 8], (P) => {
  const r = w / 2;
  // logs and coals
  for (const [a, b] of [[[-r - 4, 1], [10, 2]], [[r + 4, 1], [-10, 2]]]) trunk(P, [a, b], 9);
  for (let k = 0; k < 7; k++) P.detail(cr2([[-30 + k * 10 - 6, 3], [-30 + k * 10 - 4, -4 - hash(k, 2) * 3], [-30 + k * 10 + 4, -4], [-30 + k * 10 + 6, 3]]), k % 2 ? '#ffb454' : '#f47c4c');
  const me = P.add(cr2([[-r + 4, -h + 4], [-r - 2, -h * 0.62], [-r + 3, -h * 0.28], [-r * 0.55, -8], [0, -5], [r * 0.55, -8], [r - 3, -h * 0.28], [r + 2, -h * 0.62], [r - 4, -h + 4]], 7), round(-r, r, C.iron));
  P.detail(cr2([[-r + 6, -h + 12], [-r + 4, -h * 0.5], [-r * 0.6, -h * 0.2], [-r * 0.45, -h * 0.5], [-r * 0.6, -h + 12]], 5), rgba('#ffffff', 0.2), { clip: me, blur: 2.4 });
  P.detail(ell(0, -2, r * 0.9, h * 0.34), rgba('#ff9a50', 0.6), { clip: me, blur: 5 });
  // the pack's paw, chalked on
  P.detail(pawPath(1, -h * 0.5, 2.5), rgba(C.cream[0], 0.85), { clip: me });
  for (const s of [-1, 1]) P.stroke(cr([[s * (r - 1), -h * 0.74], [s * (r + 10), -h * 0.76], [s * (r + 11), -h * 0.52], [s * (r + 1), -h * 0.5]], false, 6), C.iron[2], 4);
  const rim = P.add(box(-r + 1, -h, r - 1, -h + 7, 3.4), down(-h, -h + 7, [C.iron[0], C.iron[1], C.iron[2]]));
  P.detail(box(-r, -h, r, -h + 1.8), rgba('#ffffff', 0.4), { clip: rim });
}, { lamps: [[0, 2, 120, '#ffa050', 1], [0, -h, 90, '#ffbe7a', 0.8]] });
// its lid: you stand on its top (y = 0)
export const bigLid = (w) => flat(lit(`mr:biglid:${w}`, [-w / 2 - 4, -12, w / 2 + 4, 10], (P) => {
  const r = w / 2;
  for (const s of [-1, 1]) P.stroke(cr([[s * 11, 1], [s * 9, -6], [0, -8.6]], false, 6), C.wood[1], 3.6);
  const me = P.add(cr2([[-r, 5], [-r * 0.9, 1], [-r * 0.5, 0], [r * 0.5, 0], [r * 0.9, 1], [r, 5], [r * 0.9, 8], [-r * 0.9, 8]], 5), down(0, 8, [C.iron[0], C.iron[1], C.iron[2]]));
  P.detail(box(-r, 0, r, 1.6), rgba('#ffffff', 0.55), { clip: me });
}, { lamps: [[0, 0, 100, '#ffc07a', 1]] }));

// ---------- pines ----------
// Skirts of drooping boughs one over the other, the moon on the west side of each and the snow lying on its shoulders.
// Each skirt is a piece, so the tree bends from its foot: [half width, where its tips hang, how tall].
export const TIERS = [[46, -24, 44], [39, -50, 40], [31, -74, 36], [23, -96, 32], [14.5, -116, 30]];
export const pineTrunk = () => lit('mr:pine:trunk', [-16, -60, 16, 5], (P) => {
  trunk(P, [[0, 1.6], [0.5, -20], [0, -58]], (u) => 11 - 4 * u);
  P.add(standing([[-15, 1.6], [-9, -2.2], [-2, -4.8], [6, -3.8], [15, 1.6]], 5), down(-5, 4, [C.snow[0], C.snow[2]]));
}, { amb: C.moon });
export const pineTier = (k, v) => flat(lit(`mr:pine:${k}:${v}`, [-54, -56, 54, 16], (P) => {
  const [w, , h] = TIERS[k];
  // the two sides sweep out from the point; the hem is a row of bough tips, longest at the sides, each a soft blunt point
  const side = (s) => [[s * 2, -h], [s * w * 0.3, -h * 0.62], [s * w * 0.62, -h * 0.28], [s * w * 0.97, -1]];
  const n = [7, 6, 5, 4, 3][k];
  const hem = [];
  const tips = [];
  for (let i = 0; i < n; i++) {
    const at = (u) => [(-1 + 2 * u) * w * 0.95, 4.5 * (1 - (2 * u - 1) ** 2)];
    const [x0, y0] = at(i / n);
    const [x1] = at((i + 1) / n);
    const m = (x0 + x1) / 2 + (x0 + x1) * 0.03 + (hash(i, k * 3 + v) - 0.5) * 3;
    const deep = 7 + hash(i, k * 5 + v) * 4;
    const ym = at((i + 0.5) / n)[1] + deep;
    if (i) hem.push([x0, y0 - 1.5]);
    hem.push([m - (x1 - x0) * 0.24, ym - 4], [m, ym], [m + (x1 - x0) * 0.24, ym - 4]);
    tips.push([m, ym]);
  }
  const me = P.add(poly([...cr(side(-1), false, 6), ...cr([[-w * 0.97, -1], ...hem, [w * 0.97, -1]], false, 4), ...cr(side(1), false, 6).reverse()]), lin(-w, 0, w, 0, [[0, C.pine[0]], [0.3, mixHex(C.pine[0], C.pine[1], 0.65)], [0.62, C.pine[1]], [1, C.pine[2]]]));
  P.detail(box(-60, -h - 6, 60, 20), lin(0, -h, 0, 12, [[0, rgba(C.pine[3], 0.6)], [0.45, rgba(C.pine[3], 0.16)], [0.8, rgba(C.pine[3], 0)]]), { clip: me });
  // between the boughs, the shade; down each bough, one long soft light
  tips.forEach(([x, y], i) => {
    const r = [x * 0.16, -h * 0.8];
    const mid = [x * 0.62, -h * 0.3];
    P.band(me, [r, mid, [x - 2, y - 4]], swell(4.2, 0.1), rgba(C.pine[0], 0.34 - 0.2 * Math.max(0, x / w)), { blur: 1 });
    if (i) {
      const X = (x + tips[i - 1][0]) / 2;
      P.band(me, [[X * 0.3, -h * 0.55], [X * 0.75, -h * 0.2], [X, 3]], (u) => 0.6 + 2.6 * u, rgba(C.pine[3], 0.45), { blur: 0.7 });
    }
  });
  // snow on its shoulders, the west one heavier, melting into two or three soft drips
  for (const s of [-1, 1]) {
    const big = s < 0 ? 1 : 0.74;
    const e = cr(side(s), false, 6);
    const top = e.slice(Math.floor(e.length * (s < 0 ? 0.3 : 0.42)), Math.floor(e.length * 0.96));
    const m = top.length - 1;
    const low = top.map(([x, y], i) => { const u = i / m; return [x - s * (2 + 3 * Math.sin(u * Math.PI)) * big, y + (3.4 + 4.6 * Math.sin(u * Math.PI) + 2.2 * Math.sin(u * 13 + k + v)) * big * (0.6 + w / 80)]; });
    P.detail(poly([...top.map(([x, y]) => [x + s * 2, y - 3]), ...low.reverse()]), lin(0, -h * 0.6, 0, 4, [[0, C.snow[0]], [0.6, C.snow[1]], [1, C.snow[2]]]), { clip: me });
  }
  if (k === 4) P.add(cr2([[-5.4, -h + 9], [-3.4, -h + 1], [0, -h - 8], [3.4, -h + 1], [5, -h + 8], [1.6, -h + 11], [-2, -h + 8.6]], 5), down(-h - 8, -h + 10, [C.snow[0], C.snow[2]]));
}, { amb: C.moon }));

// ---------- the stew line ----------
export const stewPost = (say) => lit('mr:stewpost', [-44, -124, 44, 5], (P) => {
  trunk(P, [[6, 2], [5, -50], [4, -94]], 8.5);
  trunk(P, [[14, -66], [-6, -66], [-25, -63]], 5.5);
  trunk(P, [[5, -44], [-13, -62]], 4);
  P.add(ell(-22, -56, 5.4), rad(-23, -58, 8, [[0, C.iron[0]], [1, C.iron[2]]]));
  P.add(ell(-22, -56, 1.8), C.iron[0], false);
  const b = P.add(cr2([[-34, -113], [0, -116], [40, -113], [42, -103], [39, -91], [2, -93], [-34, -91], [-37, -102]], 4), down(-116, -91, [C.coral[0], C.coral[1], C.coral[2]]));
  P.stroke(cr([[-31, -110], [2, -112.6], [37, -110], [38.6, -103], [36, -94], [2, -96], [-31, -94], [-33, -102]], true, 4), C.gold[0], 1, { clip: b });
  write(P, 3, -103, say, 11, ['#ffffff', C.cream[0], C.coral[3]], { max: 62, clip: b });
}, { lamps: [[0, -90, 110, '#ffc890', 1]] });
// its landing: a post with a fat straw sack tied to it
export const landPost = () => lit('mr:landpost', [-26, -66, 24, 5], (P) => {
  trunk(P, [[0, 2], [0, -60]], 8);
  const me = P.add(cr2([[-17, 2], [-20, -16], [-16, -34], [0, -40], [16, -34], [20, -16], [17, 2]], 6), rad(-5, -26, 34, [[0, C.cream[0]], [0.6, C.cream[1]], [1, C.cream[2]]]));
  for (const y of [-29, -9]) P.band(me, [[-22, y - 2], [0, y + 1.5], [22, y - 2]], () => 2.6, C.coral[1]);
  P.detail(pawPath(0, -19, 1.2), C.coral[2], { clip: me });
}, { lamps: [] });
// the pail that goes down it, hung from (0, 0)
export const pailPiece = () => flat(lit('mr:pail', [-13, -2, 13, 32], (P) => {
  P.stroke(cr([[-9, 13], [-5, 4], [0, 1], [5, 4], [9, 13]], false, 5), C.iron[1], 1.5);
  const me = P.add(cr2([[-10, 12], [-8, 27], [8, 27], [10, 12]], 3), round(-10, 10, C.wood));
  P.detail(box(-11, 17, 11, 19.4), C.iron[1], { clip: me });
  P.add(cr2([[-11, 12.6], [-7, 8.6], [0, 7.4], [7, 8.6], [11, 12.6]], 4), down(7, 13, [C.cream[0], C.coral[1]]));
}, { lamps: [[0, 10, 60, '#ffc890', 0.9]] }));

// ---------- the bridge ----------
export const plankPiece = (k) => flat(lit(`mr:plank:${k}`, [-11, -2, 11, 8], (P) => {
  const me = P.add(box(-8.6, 0, 8.6, 5, 1.6), down(0, 5, [C.wood[0], mixHex(C.wood[1], C.wood[2], k * 0.3), C.wood[2]]));
  P.stroke([[-5, 2.4], [2 + k, 2.8]], rgba(C.wood[3], 0.45), 0.7, { clip: me });
}, { lamps: [[0, -10, 60, '#ffc890', 0.6]] }));

// ---------- the ways out ----------
const stoneFill = (c, a, b) => lin(0, a, 0, b, [[0, mixHex(c, '#ffffff', 0.35)], [0.3, c], [1, C.stone[3]]]);
// West, down to Ember Crag: two stones that lean on one another, and the forges' light far down the road between them.
export const roadDoor = () => lit('mr:door:road', [-70, -134, 70, 6], (P) => {
  const gap = standing([[-34, 3], [-34, -40], [-24, -78], [2, -98], [22, -86], [34, -40], [36, 3]], 6);
  P.detail(gap, lin(0, -80, 0, 4, [[0, '#6a4a86'], [0.42, '#c8687a'], [0.72, '#f79a62'], [1, '#ffcf86']]));
  // the crag and its chimneys, small, then the road winding down
  P.detail(poly([[-30, -20], [-20, -30], [-14, -44], [-9, -44], [-7, -33], [2, -38], [7, -52], [12, -52], [14, -36], [24, -26], [32, -18], [32, 4], [-30, 4]]), '#a0526e', { clip: gap });
  for (const [x, y] of [[-12, -27], [3, -25], [11, -31]]) P.detail(box(x - 1.6, y - 2, x + 1.6, y + 2, 0.8), '#ffe08c', { clip: gap });
  P.detail(poly([...cr([[-22, 5], [-8, -5], [7, -10], [0, -15], [-2, -19]], false, 6), ...cr([[1, -19], [6, -15], [15, -10], [12, -3], [24, 5]], false, 6)]), '#ffc88a', { clip: gap });
  const rock = (pts, seed) => {
    const me = P.add(standing(pts, 3), stoneFill(C.stone[1], -120, 4));
    for (let k = 0; k < 4; k++) P.band(me, [[-70, -104 + k * 30 + seed * 5], [0, -100 + k * 30 + seed * 9], [70, -108 + k * 30 + seed * 5]], swell(3, 0.5), rgba(C.stone[3], 0.32), { blur: 0.7 });
    P.detail(poly(pts.map(([x, y]) => [x * 0.8 - 8, y * 0.92 - 6])), rgba(C.stone[0], 0.22), { clip: me, blur: 3 });
    return me;
  };
  rock([[-58, 3], [-60, -40], [-50, -84], [-30, -112], [2, -122], [12, -112], [4, -90], [-16, -68], [-27, -34], [-27, 3]], 1);
  rock([[30, 3], [29, -32], [19, -62], [4, -84], [6, -106], [24, -112], [44, -90], [56, -48], [56, 3]], 2);
  P.add(cr2([[-58, -62], [-50, -86], [-31, -113], [2, -123], [26, -113], [45, -90], [36, -94], [22, -104], [2, -112], [-26, -103], [-42, -80]], 5), down(-124, -62, [C.snow[0], C.snow[1], C.snow[2]]));
  // the sign, on a plank hung across
  const b = P.add(cr2([[-50, -66], [0, -69], [50, -65], [53, -55], [50, -44], [0, -46], [-50, -45], [-53, -56]], 4), down(-69, -44, [C.plum[1], C.plum[2], C.plum[3]]));
  write(P, 0, -56.6, 'EMBER CRAG', 11, ['#fff8dc', C.gold[0], C.plum[3]], { max: 90, clip: b });
}, { lamps: [[0, -14, 92, '#ffa060', 1], [0, -54, 70, '#ffc890', 0.8]], glow: (P) => {
  P.glow(box(-25, -42, 26, 4), 0, 0, 40, '#ffb05c', 0.5);
} });
// East, up to the Observatory: the first steps of its stair, and a gate with the sky in its ring.
export const stepsDoor = () => lit('mr:door:steps', [-72, -150, 72, 6], (P) => {
  const ring = ell(0, -58, 44, 56);
  P.detail(ring, lin(0, -114, 0, 0, [[0, '#2c3a86'], [0.6, '#6a6ec0'], [1, '#c8a8d8']]));
  // the dome, far up, its slit lit, and the stair going to it
  P.detail(poly([...cr([[10, -72], [11, -84], [19, -92], [27, -84], [28, -72]], false, 6)]), '#e8e0ff', { clip: ring });
  P.detail(poly([[18, -90], [21.4, -90], [22.6, -72], [17, -72]]), '#ffe08c', { clip: ring });
  P.detail(poly([[-40, -26], [-10, -46], [8, -72], [32, -72], [46, -50], [46, 4], [-44, 4]]), '#7a78bc', { clip: ring });
  for (let k = 0; k < 9; k++) {
    const u = k / 9;
    const [x, y, w] = [4 * Math.sin(u * 5) + 13 * u, -2 - 66 * u ** 0.86, 25 * (1 - u) + 4];
    const me = P.detail(box(x - w, y - 1, x + w, y + 8 * (1 - u) + 2), mixHex('#cfcaf0', '#9a94d0', u), { clip: ring });
    P.detail(box(x - w, y - 1, x + w, y + 0.8), rgba('#ffffff', 0.7 - u * 0.4), { clip: [ring, me] });
  }
  // the ring itself, cut stone with the months on it
  const N = 15;
  for (let k = 0; k < N; k++) {
    const [a, b] = [0.62 + (k / N) * 5.04 + 0.012 + Math.PI / 2, 0.62 + ((k + 1) / N) * 5.04 - 0.012 + Math.PI / 2];
    const at = (g, r) => [Math.cos(g) * (44 + r), -58 + Math.sin(g) * (56 + r)];
    const c = mixHex(C.stone[0], C.stone[1], hash(k, 41) * 0.6);
    const q = [at(a, 0), at((a + b) / 2, 0.6), at(b, 0), at(b, 13), at((a + b) / 2, 14), at(a, 13)];
    const ys = q.map((p) => p[1]);
    const me = P.add(poly(q), lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, mixHex(c, '#ffffff', 0.4)], [0.5, c], [1, C.stone[2]]]));
    const [mx, my] = at((a + b) / 2, 7);
    if (k % 4 === 1) P.detail(starPath(mx, my, 4), rgba(C.gold[1], 0.95), { clip: me });
    else if (k % 4 === 3) P.detail(moonPath(mx, my, 3.8), rgba(C.gold[1], 0.95), { clip: me });
  }
  // its feet
  for (const s of [-1, 1]) {
    const me = P.add(standing([[s * 30, 3], [s * 31, -9], [s * 60, -10], [s * 63, 3]], 3), stoneFill(C.stone[1], -10, 5));
    P.detail(box(-70, -10, 70, -8), rgba('#ffffff', 0.4), { clip: me });
  }
  const b = P.add(cr2([[-46, -134], [0, -137], [46, -134], [49, -125], [46, -115], [0, -117], [-46, -115], [-49, -125]], 4), down(-137, -115, [C.plum[1], C.plum[2], C.plum[3]]));
  write(P, 0, -126, 'OBSERVATORY', 10, ['#fff8dc', C.gold[0], C.plum[3]], { max: 84, clip: b });
}, { lamps: [[0, -30, 110, '#ffe0a0', 0.9], [0, -126, 80, '#ffd8a0', 0.9]] });
