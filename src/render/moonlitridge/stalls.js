// The market's stalls and tents, and the lanterns over them. Each piece is painted once with its own lamp's light in it
// (paint.js lit); whatever moves on it is a piece of its own, drawn live in its place (index.js).
//   stallPiece(s, part)   'back': the booth, its shelf and posts; 'front': the counter and the awning; 'hem': the awning's edge
//   signPiece(sells)      the round picture sign, for customers with paws
//   WARES                 what each stall sells, the parts that move
//   tentPiece, flapPiece, pennantPiece, lanternPiece, bellPiece, postPiece, clothSign
import { C, lit, poly, cr, lin, rad, rgba, mixHex, ribbon, swell, box, ell, down, round, piece, flat, OWN, LW } from './paint.js';
import { write } from './letters.js';

// ---------- small pictures, used all over the market ----------
export const pawPath = (x, y, s) => {
  const p = new Path2D();
  p.addPath(ell(x, y + 2.2 * s, 3.5 * s, 2.8 * s));
  for (const [dx, dy, r] of [[-4.1, -1.2, 1.35], [-1.5, -3.4, 1.5], [1.5, -3.4, 1.5], [4.1, -1.2, 1.35]]) p.addPath(ell(x + dx * s, y + dy * s, r * s, r * 1.25 * s));
  return p;
};
export const moonPath = (x, y, r) => {
  const a = [];
  for (let i = 0; i <= 14; i++) { const g = -2.1 + (i / 14) * 4.2; a.push([x - r * 0.1 + Math.cos(g + Math.PI) * r, y + Math.sin(g) * r]); }
  const b = [];
  for (let i = 14; i >= 0; i--) { const g = -2.1 + (i / 14) * 4.2; b.push([x + r * 0.36 + Math.cos(g + Math.PI) * r * 0.82, y + Math.sin(g) * r * 0.86]); }
  return poly([...a, ...b]);
};
export const starPts = (x, y, r, turn = 0, inner = 0.56) => Array.from({ length: 10 }, (_, i) => { const g = turn - Math.PI / 2 + (i / 10) * 6.283; const q = i % 2 ? r * inner : r; return [x + Math.cos(g) * q, y + Math.sin(g) * q]; });
export const starPath = (x, y, r, turn = 0) => poly(cr(starPts(x, y, r, turn), true, 4));

const wood = (P, x, y0, y1, w, c = C.wood) => {
  const me = P.add(poly(cr([[x - w / 2, y1], [x - w * 0.46, (y0 + y1) / 2], [x - w / 2, y0 + 1.5], [x, y0], [x + w / 2, y0 + 1.5], [x + w * 0.47, (y0 + y1) / 2], [x + w / 2, y1]], false, 4)), round(x - w / 2, x + w / 2, c));
  P.stroke([[x - w * 0.12, y0 + 5], [x - w * 0.2, (y0 + y1) / 2], [x - w * 0.06, y1 - 3]], rgba(c[2], 0.45), 0.8, { clip: me });
  return me;
};
const cr2 = (pts) => poly(cr(pts, true, 3));
// rope wound round a post
const bind = (P, x, y, w, c = C.cream) => {
  for (let k = 0; k < 3; k++) P.add(box(x - w / 2 - 1, y + k * 2.5, x + w / 2 + 1, y + k * 2.5 + 2.8, 1.3), down(y + k * 2.5, y + k * 2.5 + 2.8, [c[0], c[2]]), k === 0);
};

// ---------- the stalls ----------
const TOP = { counter: -25, hem: -61, ridge: -84 };
const lampOf = (s) => [[0, -56, 128, '#ffb468', 1], [-s.w * 0.32, -46, 62, '#ffc27a', 0.75], [s.w * 0.32, -46, 62, '#ffc27a', 0.75]];
const PATCH = ['coral', 'cream', 'teal', 'gold', 'plum'];
export function stallPiece(s, part) {
  const c = C[s.hue];
  const h = s.w / 2;
  const key = `mr:stall:${part}:${s.sells}:${s.hue}:${s.top ?? 'stripe'}:${s.w}`;
  const lamps = lampOf(s);
  if (part === 'back') return lit(key, [-h - 6, -96, h + 6, 4], (P) => {
    // the cloth at the back, hanging in folds from the pole
    const me = P.add(poly([[-h + 5, -70], [h - 5, -70], [h - 5, 0], [-h + 5, 0]]), down(-70, 0, [mixHex(C.wood[2], c[2], 0.35), mixHex(C.wood[1], c[1], 0.3), C.wood[2]]));
    for (let k = 0; k < 7; k++) {
      const x = -h + 10 + (k / 6) * (s.w - 20);
      P.band(me, [[x, -70], [x + 2, -40], [x - 1, 0]], (u) => 5 + 3 * u, rgba(c[3], 0.2), { blur: 1.6 });
      P.band(me, [[x + 5, -70], [x + 7, -40], [x + 5, 0]], () => 2.4, rgba(C.gold[0], 0.2), { blur: 1 });
    }
    // the shelf along it
    P.add(box(-h + 7, -45, h - 7, -41.5, 1), down(-45, -41.5, [C.wood[0], C.wood[2]]));
    P.detail(box(-h + 7, -41.5, h - 7, -37), rgba(c[3], 0.35), { clip: me, blur: 1.5 });
    shelf(P, s, me, h);
    // two posts, each bound with cord
    for (const x of [-h + 5, h - 5]) {
      wood(P, x, -80, 0, 6.6);
      bind(P, x, -34, 6.6);
    }
  }, { lamps, glow: (P) => P.glow(box(-h + 8, -66, h - 8, -22), 0, -52, h * 1.05, '#ffcf80', 0.5) });
  if (part === 'front') return lit(key, [-h - 12, -112, h + 12, 5], (P) => {
    // the counter: a thick board and a cloth with a paw on every fold
    const w = h - 1;
    const n = Math.max(4, Math.round(s.w / 24));
    const hem = [];
    for (let k = 0; k <= n * 4; k++) { const u = k / (n * 4); hem.push([-w + 2 + u * (w * 2 - 4), -4.5 + 2.6 * Math.abs(Math.sin(u * n * Math.PI)) ** 0.6]); }
    const cloth = P.add(poly([[-w + 2, TOP.counter + 3], [w - 2, TOP.counter + 3], ...hem.reverse()]), down(TOP.counter, 0, [c[2], c[1], mixHex(c[1], c[2], 0.5)]));
    for (let k = 0; k <= n; k++) {
      const x = -w + 2 + (k / n) * (w * 2 - 4);
      P.band(cloth, [[x, -22], [x - 1, -12], [x, -1]], (u) => 2 + 4 * u, rgba(c[3], 0.42), { blur: 1.2 });
      P.band(cloth, [[x + 5, -22], [x + 6, -12], [x + 7, -1]], (u) => 1.5 + 2.6 * u, rgba(c[0], 0.5), { blur: 1 });
      if (k < n) P.detail(pawPath(x + (w * 2 - 4) / n / 2, -12.5, 0.92), rgba(C.cream[0], 0.92), { clip: cloth });
    }
    P.band(cloth, hem.map(([x, y]) => [x, y - 2.4]), () => 1.5, rgba(C.gold[0], 0.9), { n: 1 });
    P.detail(box(-w, TOP.counter + 2, w, TOP.counter + 6), rgba(c[3], 0.5), { clip: cloth, blur: 1.2 });
    const board = P.add(box(-h - 3, TOP.counter - 2, h + 3, TOP.counter + 3.4, 2), down(TOP.counter - 2, TOP.counter + 3.4, [C.wood[0], C.wood[1], C.wood[2]]));
    P.detail(box(-h - 3, TOP.counter - 2, h + 3, TOP.counter - 0.6), rgba('#fff4dc', 0.6), { clip: board });
    for (const x of [-h * 0.45, h * 0.2]) P.stroke([[x, TOP.counter + 1], [x + 16, TOP.counter + 1.4]], rgba(C.wood[3], 0.4), 0.7, { clip: board });
    awning(P, s, c, h);
  }, { lamps });
  // the hem: the scallops that stir
  return lit(key, [-h - 12, -66, h + 12, -46], (P) => {
    const e = h + 8;
    const n = Math.max(6, Math.round((e * 2) / 13));
    for (let k = 0; k < n; k++) {
      const [x0, x1] = [-e + (k / n) * e * 2, -e + ((k + 1) / n) * e * 2];
      const col = s.top === 'patch' ? C[PATCH[(k * 2 + 1) % 5]] : k % 2 ? C.cream : c;
      const m = (x0 + x1) / 2;
      const me = P.add(cr2([[x0 + 0.3, TOP.hem - 2], [x1 - 0.3, TOP.hem - 2], [x1 - 0.6, TOP.hem + 4.5], [m, TOP.hem + 11], [x0 + 0.6, TOP.hem + 4.5]]), down(TOP.hem - 2, TOP.hem + 10, [mixHex(col[1], col[2], 0.35), col[1], col[0]]));
      P.detail(box(x0, TOP.hem - 3, x1, TOP.hem + 1), rgba(col[3], 0.4), { clip: me, blur: 1 });
    }
  }, { lamps });
}
function awning(P, s, c, h) {
  const e = h + 8;
  if (s.top === 'peak') {
    // a little pointed roof with a ball on top, its stripes running down from the point
    const apex = -106;
    const side = (u, v) => [u * (4 + (e - 4) * v ** 1.75), apex + (TOP.hem - apex) * (1 - (1 - v) ** 1.1)];
    const n = 8;
    const edge = (u) => Array.from({ length: 9 }, (_, i) => side(u, i / 8));
    const all = P.add(poly([...edge(-1), ...edge(1).reverse()]), c[1]);
    for (let k = 0; k < n; k++) {
      const [a, b] = [-1 + (k / n) * 2, -1 + ((k + 1) / n) * 2];
      const col = k % 2 ? C.cream : c;
      P.detail(poly([...edge(a), ...edge(b).reverse()]), down(apex, TOP.hem, [col[0], col[1], mixHex(col[1], col[2], 0.5)]), { clip: all });
      P.band(all, edge(a), (u) => 0.5 + 1.6 * u, rgba(c[3], 0.32), { n: 2, blur: 0.4 });
    }
    P.detail(poly([...edge(0.15), [e + 10, TOP.hem], [e + 10, apex]]), rgba(c[3], 0.2), { clip: all, blur: 5 });
    P.add(ell(0, apex - 1, 3.6), rad(-1, apex - 2, 5, [[0, C.gold[0]], [1, C.gold[2]]]));
    return;
  }
  const t = h - 7;
  const at = (u, v) => [(-1 + 2 * u) * (t + (e - t) * v), TOP.ridge + (TOP.hem - TOP.ridge) * v + 2.4 * Math.sin(v * Math.PI)];
  const outline = [...Array.from({ length: 7 }, (_, i) => at(i / 6, 0)).map(([x, y], i) => [x, y - 1.2 * Math.sin((i / 6) * Math.PI)]), ...Array.from({ length: 6 }, (_, i) => at(1, (i + 1) / 6)), ...Array.from({ length: 7 }, (_, i) => at(0, 1 - i / 6))];
  const all = P.add(poly(outline), c[1]);
  if (s.top === 'patch') {
    const n = Math.round((e * 2) / 19);
    for (let r = 0; r < 2; r++) for (let k = 0; k < n; k++) {
      const col = C[PATCH[(k * 2 + r * 3 + s.hue.length) % 5]];
      const q = [at(k / n, r / 2), at((k + 1) / n, r / 2), at((k + 1) / n, (r + 1) / 2), at(k / n, (r + 1) / 2)];
      const me = P.detail(poly(q), down(TOP.ridge, TOP.hem, [col[0], mixHex(col[0], col[1], 0.5), col[1]]), { clip: all });
      const [x, y] = at((k + 0.5) / n, (r + 0.5) / 2);
      const pic = (k + r * 2) % 4;
      if (pic < 3) P.detail([moonPath, starPath, (a, b, z) => pawPath(a, b, z * 0.2)][pic](x, y, 3.7), rgba(col === C.cream ? C.coral[2] : C.cream[0], 0.75), { clip: me });
      // the seam, in big plain stitches
      P.stroke([q[0], q[3]], rgba(C.cream[0], 0.8), 0.8, { dash: [2.2, 2], clip: all });
      if (r) P.stroke([q[0], q[1]], rgba(C.cream[0], 0.8), 0.8, { dash: [2.2, 2], clip: all });
    }
  } else {
    const n = Math.max(6, Math.round((e * 2) / 13));
    for (let k = 0; k < n; k++) {
      const col = k % 2 ? C.cream : c;
      P.detail(poly([at(k / n, 0), at((k + 1) / n, 0), at((k + 1) / n, 0.5), at((k + 1) / n, 1), at(k / n, 1), at(k / n, 0.5)]), down(TOP.ridge, TOP.hem, [col[0], mixHex(col[0], col[1], 0.6), mixHex(col[1], col[2], 0.35)]), { clip: all });
    }
  }
  P.detail(poly([at(0, 0), at(1, 0), at(1, 0.16), at(0, 0.16)]), rgba('#ffffff', 0.35), { clip: all, blur: 1.6 });
  P.detail(poly([at(0, 0.78), at(1, 0.78), at(1, 1.1), at(0, 1.1)]), rgba(c[3], 0.28), { clip: all, blur: 2 });
}
// what stands still on the shelf behind each counter
function shelf(P, s, clip, h) {
  const y = -45;
  const jar = (x, w, t, col) => {
    const me = P.add(cr2([[x - w / 2, y], [x - w / 2 - 0.6, y - t * 0.55], [x - w * 0.32, y - t * 0.86], [x + w * 0.32, y - t * 0.86], [x + w / 2 + 0.6, y - t * 0.55], [x + w / 2, y]]), round(x - w / 2, x + w / 2, col));
    P.add(box(x - w * 0.36, y - t, x + w * 0.36, y - t * 0.8, 1), C.cream[1]);
    P.detail(box(x - w * 0.4, y - t * 0.5, x + w * 0.4, y - t * 0.22), rgba(C.cream[0], 0.8), { clip: me });
  };
  if (s.sells === 'stew') {
    [[-h + 18, 9, 12, C.coral], [-h + 29, 8, 10, C.gold], [h - 30, 8, 13, C.teal], [h - 19, 9, 10, C.plum]].forEach((q) => jar(...q));
    // onions on a string, and bowls in a stack
    for (let k = 0; k < 4; k++) P.add(ell(-9 + (k % 2) * 4.6, y - 13 + k * 3.6, 3, 2.8), rad(-10 + (k % 2) * 4.6, y - 14 + k * 3.6, 5, [[0, C.cream[0]], [1, C.gold[2]]]));
    for (let k = 0; k < 4; k++) P.add(cr2([[6, y - k * 2.6 - 3.6], [21, y - k * 2.6 - 3.6], [18, y - k * 2.6], [9, y - k * 2.6]]), down(y - k * 2.6 - 4, y - k * 2.6, [C.cream[0], C.cream[2]]));
  } else if (s.sells === 'buns') {
    for (const [x, n] of [[-h + 24, 2], [h - 24, 3]]) for (let k = 0; k < n; k++) {
      const me = P.add(box(x - 11, y - 6 - k * 6, x + 11, y - k * 6, 1.6), down(y - 6 - k * 6, y - k * 6, [C.wood[0], C.wood[1], C.wood[2]]));
      for (let i = -2; i <= 2; i++) P.stroke([[x + i * 4, y - 6 - k * 6], [x + i * 4, y - k * 6]], rgba(C.wood[3], 0.35), 0.8, { clip: me });
    }
  } else if (s.sells === 'blankets') {
    const cols = [C.coral, C.teal, C.gold, C.plum, C.cream, C.teal, C.coral];
    const n = Math.floor((s.w - 26) / 14);
    for (let k = 0; k < n; k++) {
      const x = -h + 20 + k * 14;
      const g = cols[k % 7];
      for (const r of k % 2 ? [0] : [0, 1]) {
        P.add(ell(x, y - 5 - r * 9.4, 6, 5), rad(x - 2, y - 7 - r * 9.4, 9, [[0, g[0]], [1, g[2]]]));
        P.stroke(cr([[x - 3.4, y - 5 - r * 9.4], [x - 0.6, y - 8 - r * 9.4], [x + 3, y - 5.4 - r * 9.4], [x + 0.4, y - 2.6 - r * 9.4], [x - 1, y - 5 - r * 9.4]], false, 5), rgba(g === C.cream ? C.coral[1] : C.cream[0], 0.9), 1.1);
      }
    }
  } else if (s.sells === 'bows') {
    // arrows in a pot, their feathers up
    for (const x of [-h + 20, h - 20]) {
      for (let k = 0; k < 5; k++) {
        const a = (k - 2) * 2.6;
        P.stroke([[x + a * 0.5, y - 4], [x + a, y - 19]], C.wood[1], 1.2);
        P.add(cr2([[x + a - 1.9, y - 16], [x + a - 2.2, y - 22], [x + a, y - 24], [x + a + 2.2, y - 22], [x + a + 1.9, y - 16]]), [C.coral, C.gold, C.cream, C.plum, C.coral][k][1]);
      }
      jar(x, 13, 10, C.wood);
    }
  } else if (s.sells === 'charms') {
    for (const [x, r] of [[-h + 20, 5.4], [h - 20, 6]]) {
      P.add(box(x - 5, y - 3, x + 5, y, 1), C.wood[1]);
      P.add(ell(x, y - 3 - r, r), rad(x - 2, y - 5 - r, r * 1.7, [[0, '#ffffff'], [0.5, C.plum[0]], [1, C.plum[1]]]));
      P.detail(moonPath(x, y - 3 - r, r * 0.5), rgba('#ffffff', 0.9));
    }
  } else {
    for (const [x, g] of [[-h + 20, C.gold], [h - 20, C.coral]]) jar(x, 11, 13, g);
  }
  void clip;
}

// The picture on the sign, for customers who can't read.
export const signPiece = (sells) => lit(`mr:stallsign:${sells}`, [-14, -2, 14, 34], (P) => {
  wood(P, 0, 22, 34, 4);
  P.add(ell(0, 12, 12.6), rad(-4, 7, 20, [[0, C.wood[0]], [1, C.wood[2]]]));
  const me = P.add(ell(0, 12, 10), rad(-3, 8, 15, [[0, '#ffffff'], [1, C.cream[1]]]), false);
  const ink = C.coral[2];
  const d = (p, o) => P.detail(p, ink, { clip: me, ...o });
  if (sells === 'stew') {
    d(cr2([[-7, 12.4], [7, 12.4], [5, 18], [0, 19.4], [-5, 18]]));
    for (const x of [-3, 2]) P.stroke(cr([[x, 10.4], [x + 1.4, 8], [x - 0.4, 6], [x + 0.8, 4.2]], false, 4), ink, 1.4);
  } else if (sells === 'buns') {
    d(cr2([[-7, 16.6], [-6.4, 11.6], [0, 7.4], [6.4, 11.6], [7, 16.6]]));
    P.stroke([[0, 8], [0, 10.6]], C.cream[0], 1.1);
    P.stroke([[-2.6, 9], [-1.6, 11]], C.cream[0], 1.1);
    P.stroke([[2.6, 9], [1.6, 11]], C.cream[0], 1.1);
  } else if (sells === 'lanterns') {
    d(box(-2.4, 4.8, 2.4, 6.6, 0.6));
    d(ell(0, 12, 5.2, 5.8));
    d(box(-2.4, 17.4, 2.4, 19.2, 0.6));
    for (const x of [-2, 2]) P.stroke([[x, 7.2], [x * 1.3, 12], [x, 16.8]], C.cream[0], 0.9);
  } else if (sells === 'blankets') {
    d(cr2([[-6.4, 6.4], [6.4, 6.4], [6.4, 17.4], [3.2, 16.2], [0, 17.8], [-3.2, 16.2], [-6.4, 17.4]]));
    P.detail(starPath(0, 11.4, 3.4), C.cream[0]);
  } else if (sells === 'bows') {
    P.stroke(cr([[-2.6, 4.2], [3.6, 7.4], [4.8, 12], [3.6, 16.6], [-2.6, 19.8]], false, 5), ink, 2);
    P.stroke([[-2.6, 4.4], [-2.6, 19.6]], ink, 0.9);
    P.stroke([[-6.4, 12], [6.6, 12]], ink, 1.2);
  } else {
    d(moonPath(-1.4, 12, 6.2));
    d(starPath(4, 10, 2.8));
  }
}, { lamps: [[0, 12, 60, '#ffd08a', 1]] });

// ---------- what they sell, the parts that move ----------
const W = (key, b, build, o = {}) => flat(lit(`mr:ware:${key}`, b, build, { lamps: [[0, -20, 130, '#ffb468', 1]], ...o }));
export const ware = {
  pot: () => W('pot', [-26, -24, 26, 2], (P) => {
    const me = P.add(cr2([[-20, -20], [-22, -11], [-15, -1], [0, 1], [15, -1], [22, -11], [20, -20]]), round(-22, 22, C.iron));
    P.detail(cr2([[-18, -14], [-12, -5], [-2, -2], [-8, -8], [-14, -16]]), rgba('#ffffff', 0.18), { clip: me, blur: 1.6 });
    for (const s of [-1, 1]) P.stroke(cr([[s * 21, -15], [s * 25, -14], [s * 24.4, -9], [s * 20, -9]], false, 4), C.iron[2], 2.2);
    P.add(ell(0, -20, 21, 4.8), C.iron[1]);
    P.add(ell(0, -20, 18, 3.6), rad(-3, -21, 20, [[0, '#ffdf9a'], [0.7, '#f5a552'], [1, '#c9733f']]), false);
    for (const [x, y, r, c] of [[-9, -20.6, 2.6, C.coral[1]], [-1, -19, 2.2, C.frost[1]], [7, -20.8, 2.8, C.coral[0]], [12, -19.6, 1.7, C.frost[2]]]) P.detail(ell(x, y, r, r * 0.55), c);
  }, { glow: (P) => P.detail(ell(0, -20, 17, 3.2), rgba('#ffd27a', 0.4)) }),
  potlid: () => W('potlid', [-23, -12, 23, 4], (P) => {
    const me = P.add(cr2([[-21, 0], [-15, -5], [0, -7.4], [15, -5], [21, 0], [12, 2.4], [-12, 2.4]]), down(-8, 3, [C.iron[0], C.iron[1], C.iron[2]]));
    P.band(me, [[-15, -3], [-6, -5.4], [4, -5.8]], swell(2, 0.2), rgba('#ffffff', 0.55), { blur: 0.4 });
    P.add(ell(0, -9, 3, 2.4), C.wood[1]);
  }),
  ladle: () => W('ladle', [-5, -34, 7, 5], (P) => {
    P.add(poly(ribbon([[0, 0], [0.6, -16], [1, -27], [4, -31]], () => 2.2, { n: 5 })), C.wood[1]);
    P.add(cr2([[-4.6, -1], [4.6, -1], [3, 3.6], [-3, 3.6]]), down(-1, 4, [C.iron[0], C.iron[2]]));
  }),
  bowls: () => W('bowls', [-12, -18, 12, 2], (P) => {
    for (const [x, y] of [[-4.6, 0], [5, 0], [0.4, -6]]) {
      const me = P.add(cr2([[x - 5.8, y - 5.6], [x + 5.8, y - 5.6], [x + 3.6, y], [x - 3.6, y]]), down(y - 6, y, [C.cream[0], C.cream[1], C.cream[2]]));
      P.detail(box(x - 6, y - 4.2, x + 6, y - 3.1), C.coral[1], { clip: me });
      P.detail(ell(x, y - 5.6, 5, 1.2), C.gold[1]);
    }
  }),
  basket: () => W('basket', [-17, -15, 17, 2], (P) => {
    for (const [x, c] of [[-7, 0], [6.4, 0], [0, -2.6]]) P.add(cr2([[x - 6, c - 7], [x - 4.6, c - 11.4], [x, c - 13.6], [x + 4.6, c - 11.4], [x + 6, c - 7]]), rad(x - 2, c - 12, 10, [[0, '#ffffff'], [1, C.cream[2]]]));
    const me = P.add(box(-15, -8, 15, 0, 2), down(-8, 0, [C.wood[0], C.wood[1], C.wood[2]]));
    for (let i = -3; i <= 3; i++) P.stroke([[i * 4.4, -8], [i * 4.4, 0]], rgba(C.wood[3], 0.32), 0.9, { clip: me });
    P.detail(box(-15, -3.4, 15, -2), rgba(C.wood[3], 0.4), { clip: me });
  }),
  basketlid: () => W('basketlid', [-17, -11, 17, 2], (P) => {
    const me = P.add(cr2([[-15.6, 0], [-13, -4.6], [0, -7.6], [13, -4.6], [15.6, 0], [8, 1], [-8, 1]]), down(-8, 1, [C.wood[0], C.wood[1], C.wood[2]]));
    for (let i = -3; i <= 3; i++) P.stroke([[i * 2, -8], [i * 4.6, 1]], rgba(C.wood[3], 0.3), 0.8, { clip: me });
    P.add(ell(0, -8.2, 2.6, 1.8), C.wood[2]);
  }),
  hanging: (k) => W(`blanket${k}`, [-18, -2, 18, 34], (P) => {
    const me = P.add(cr2([[-15, 0], [15, 0], [16, 16], [15, 30], [5, 28.4], [-5, 30.6], [-16, 28.6], [-15, 14]]), C.cream[1]);
    const cols = k ? ['teal', 'gold', 'cream', 'coral'] : ['coral', 'cream', 'plum', 'gold'];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const g = C[cols[(a + b * 2) % 4]];
      P.detail(box(-16 + a * 10.8, b * 10.4, -5 + a * 10.8, 10.6 + b * 10.4), down(b * 10, 10 + b * 10, [g[0], g[1]]), { clip: me });
      const [x, y] = [-10.4 + a * 10.6, 5.2 + b * 10.2];
      if ((a + b) % 2 === 0) P.detail([starPath, moonPath][b % 2](x, y, 3), rgba(g === C.cream ? C.plum[1] : C.cream[0], 0.9), { clip: me });
    }
    for (const q of [[[-5.2, 0], [-5.2, 31]], [[5.6, 0], [5.6, 31]], [[-16, 10.4], [16, 10.4]], [[-16, 20.8], [16, 20.8]]]) P.stroke(q, rgba(C.cream[0], 0.9), 0.8, { dash: [2.2, 1.8], clip: me });
    P.band(me, [[-9, 0], [-7, 16], [-9, 30]], () => 4, rgba(C.plum[3], 0.16), { blur: 1.4 });
    P.band(me, [[9, 0], [11, 16], [9, 30]], () => 5, rgba(C.plum[3], 0.2), { blur: 1.6 });
  }),
  bow: (k) => W(`bow${k}`, [-4, -18, 14, 18], (P) => {
    const c = [C.wood, C.coral, C.teal][k];
    const l = [[-1, -15.6], [3.6, -13.6], [8, -7], [9.4, 0], [8, 7], [3.6, 13.6], [-1, 15.6]];
    const me = P.add(poly(ribbon(cr(l, false, 5), (u) => 1.8 + 2.6 * Math.sin(u * Math.PI), { n: 1 })), lin(0, 0, 11, 0, [[0, c[0]], [1, c[2]]]));
    P.detail(box(4, -3.4, 14, 3.4), C.cream[1], { clip: me });
    for (const y of [-2, 0, 2]) P.stroke([[4, y], [14, y]], rgba(C.cream[3], 0.6), 0.6, { clip: me });
  }),
  moon: () => W('moon', [-9, -2, 9, 18], (P) => { P.add(moonPath(0, 9, 7.2), rad(-3, 6, 12, [[0, '#ffffff'], [0.5, C.gold[0]], [1, C.gold[1]]])); }, { glow: (P) => P.detail(moonPath(0, 9, 6.6), rgba('#fff2c0', 0.35)) }),
  star: () => W('charmstar', [-9, -2, 9, 18], (P) => { P.add(starPath(0, 9, 7.4), rad(-2, 6, 12, [[0, '#fff8dc'], [1, C.gold[1]]])); }, { glow: (P) => P.detail(starPath(0, 9, 5), rgba('#fff8d8', 0.5)) }),
};

// ---------- lanterns ----------
const PAPER = { gold: ['#fff2c4', '#ffce6e', '#e89a48'], coral: ['#ffdcc0', '#ff9a78', '#d8685c'], teal: ['#e2fff0', '#8edcc4', '#4c9e98'], cream: ['#fffdf0', '#ffe8bc', '#e0b07c'] };
// `shape` 0 round, 1 long, 2 wide; hung from (0, 0); lit, or not
export const lanternPiece = (shape, hue, on = true) => flat(piece(`mr:lantern:${shape}:${hue}:${on ? 1 : 0}`, [-12, -1, 12, 30], (P) => {
  const dim = (c) => (on ? c : mixHex(c, C.night, 0.62));
  const [a, b] = [[9.4, 8.6], [6.8, 10.4], [10.8, 7]][shape];
  const y = 5 + b;
  const c = PAPER[hue].map(dim);
  P.stroke([[0, 0], [0, 4]], dim(C.wood[2]), 1.1);
  P.add(box(-3.6, 3, 3.6, 5.6, 1), dim(C.wood[2]));
  const me = P.add(cr2([[-3.6, 5], [-a, y - b * 0.3], [-a, y + b * 0.3], [-3.6, y + b], [3.6, y + b], [a, y + b * 0.3], [a, y - b * 0.3], [3.6, 5]]), rad(0, y + 1, a * 1.25, [[0, c[0]], [0.55, c[1]], [1, c[2]]]));
  for (const u of [-0.62, 0, 0.62]) P.stroke(cr([[u * 3.4, 5], [u * a, y], [u * 3.4, y + b]], false, 6), rgba(c[2], 0.5), 0.8, { clip: me });
  P.add(box(-3.4, y + b - 0.6, 3.4, y + b + 1.6, 0.8), dim(C.wood[2]));
  P.stroke([[0, y + b + 1.6], [0, y + b + 6.4]], dim(C.coral[2]), 1.5);
}, { out: OWN, lw: LW }));
// the light round one: drawn over everything, added to what's there
export const haloPiece = (c = '255,196,110') => flat(piece(`mr:halo:${c}`, [-40, -40, 40, 40], (P) => {
  P.detail(ell(0, 0, 40), rad(0, 0, 40, [[0, `rgba(${c},0.62)`], [0.22, `rgba(${c},0.3)`], [0.55, `rgba(${c},0.09)`], [1, `rgba(${c},0)`]]));
}, { out: OWN, lw: LW }));
// a post for a string of them, with the dinner bell's little bracket on it
export const postPiece = (bell) => lit(`mr:post:${bell ? 1 : 0}`, [-9, -112, 20, 4], (P) => {
  wood(P, 0, -106, 2, 5.4);
  bind(P, 0, -100, 5.4);
  bind(P, 0, -20, 5.4, C.coral);
  P.add(cr2([[-4, -105], [0, -110.4], [4, -105]]), C.wood[2]);
  if (bell) P.add(poly(ribbon([[1, -86], [9, -88], [13, -84]], () => 2.4, { n: 4 })), C.iron[1]);
}, { lamps: [[14, -80, 90, '#ffb865', 0.8]] });
export const bellPiece = () => flat(lit('mr:bell', [-8, -1, 8, 16], (P) => {
  P.add(ell(0, 12.6, 1.9), C.iron[2]);
  const me = P.add(cr2([[-2, 1], [-4.4, 5], [-6.4, 11.6], [6.4, 11.6], [4.4, 5], [2, 1]]), round(-6.4, 6.4, C.gold));
  P.detail(box(-7, 9, 7, 10.2), rgba(C.gold[3], 0.5), { clip: me });
}, { lamps: [[0, 6, 60, '#ffd08a', 1]] }));

// ---------- tents ----------
// A round canvas tent, patched, with a lamp on inside; its door cloth and its pennant are separate, for moving.
export const tentPiece = (hue, sulk = false) => lit(`mr:tent:${hue}:${sulk ? 1 : 0}`, [-80, -98, 80, 5], (P) => {
  const c = C[hue];
  const edge = (u) => Array.from({ length: 11 }, (_, i) => { const v = i / 10; return [u * (2 + 60 * v ** 1.25 + 4 * Math.sin(v * Math.PI)), -86 + 86 * v ** 0.94]; });
  // its ropes and pegs
  for (const s of [-1, 1]) {
    P.stroke([[s * 34, -42], [s * 73, 0]], C.cream[2], 1.2);
    P.add(box(s * 73 - 1.8, -5, s * 73 + 1.8, 2, 0.8), C.wood[1]);
  }
  wood(P, 0, -95, -80, 3.6);
  const all = P.add(poly([...edge(-1), [0, 1.5], ...edge(1).reverse()]), c[1]);
  const n = 8;
  for (let k = 0; k < n; k++) {
    const [a, b] = [-1 + (k / n) * 2, -1 + ((k + 1) / n) * 2];
    P.detail(poly([...edge(a), ...edge(b).reverse()]), down(-86, 0, k % 2 ? [c[0], mixHex(c[0], c[1], 0.7), c[1]] : [mixHex(c[0], c[1], 0.6), c[1], c[2]]), { clip: all });
    P.band(all, edge(a), (u) => 0.6 + 2 * u, rgba(c[3], 0.36), { n: 2, blur: 0.5 });
  }
  P.detail(poly([...edge(0.35), [80, 4], [80, -90]]), rgba(c[3], 0.24), { clip: all, blur: 7 });
  // a woven band round its foot
  const band = (v0, v1) => [...Array.from({ length: 9 }, (_, i) => { const u = -1 + i / 4; const e = edge(u); return lerpAt(e, v0); }), ...Array.from({ length: 9 }, (_, i) => { const u = 1 - i / 4; return lerpAt(edge(u), v1); })];
  const bd = P.detail(poly(band(0.8, 0.9)), C.cream[1], { clip: all });
  for (let k = 0; k < 11; k++) { const [x, y] = lerpAt(edge(-0.92 + (k / 10) * 1.84), 0.85); P.detail(k % 2 ? starPath(x, y, 3) : moonPath(x, y, 2.6), c === C.gold ? C.coral[2] : c[2], { clip: [all, bd] }); }
  // two patches sewn on where it tore
  for (const [x, y, w, g, r] of [[-25, -33, 12, c === C.teal ? C.gold : C.teal, -0.2], [24, -46, 10, C.cream, 0.25]]) {
    const q = [[-1, -0.9], [1, -1], [0.9, 1], [-1, 0.9]].map(([a, b]) => [x + (a * Math.cos(r) - b * Math.sin(r)) * w * 0.5, y + (a * Math.sin(r) + b * Math.cos(r)) * w * 0.5]);
    P.detail(poly(q), g[1], { clip: all });
    P.stroke([...q, q[0]], C.cream[0], 0.8, { dash: [1.9, 1.6], clip: all });
  }
  // the doorway: dark cloth folded back, the warm inside
  const door = cr2([[-21, 2], [-17.5, -20], [-7.6, -44], [0, -53], [7.6, -44], [17.5, -20], [21, 2]]);
  P.add(door, down(-52, 2, ['#b8603e', '#f2a052', '#ffd884']));
  if (sulk) {
    // a hot-water bottle and a very large blanket
    P.detail(cr2([[-14, 2], [-11, -9], [-2, -13], [8, -10], [14, 2]]), down(-13, 2, [C.plum[0], C.plum[2]]), { clip: door });
  } else {
    P.detail(cr2([[-12, 2], [-10, -5], [10, -5], [12, 2]]), down(-5, 2, [C.cream[0], C.coral[1]]), { clip: door });
  }
}, { lamps: [[0, -24, 128, '#ffae5c', 1], [0, -62, 70, '#ffb468', 0.7]], glow: (P) => {
  const door = cr2([[-20, 1], [-16.8, -20], [-7, -43], [0, -52], [7, -43], [16.8, -20], [20, 1]]);
  P.glow(door, 0, -16, 46, '#ffe092', 0.95);
} });
const lerpAt = (e, v) => { const f = v * (e.length - 1); const i = Math.min(e.length - 2, Math.floor(f)); return [e[i][0] + (e[i + 1][0] - e[i][0]) * (f - i), e[i][1] + (e[i + 1][1] - e[i][1]) * (f - i)]; };
// one side of its door cloth, hung from the top of the doorway (0, 0) and drawn shut; index.js folds it back toward its edge
export const DOORWAY = [21, 53];
export const flapPiece = (hue, side) => flat(lit(`mr:flap:${hue}:${side}`, [-28, -2, 28, 58], (P) => {
  const c = C[hue];
  const s = side;
  const me = P.add(cr2([[0, 0], [s * 5, 8], [s * 14, 29], [s * 24, 53], [s * 12, 55], [s * -1, 54], [s * -0.8, 28]]), lin(0, 0, s * 22, 8, [[0, c[0]], [0.5, c[1]], [1, c[2]]]));
  P.band(me, [[s * 2.4, 8], [s * 8, 30], [s * 13, 55]], (u) => 1 + 4 * u, rgba(c[3], 0.28), { blur: 1 });
  P.band(me, [[s * 0.6, 2], [s * 0.9, 28], [s * 1, 54]], () => 1.8, rgba(C.gold[0], 0.85));
}, { lamps: [[0, 30, 70, '#ffb868', 1]] }));
export const PENNANT = { coral: '#ffd070', gold: '#f07d68', teal: '#ffd070', plum: '#a8e6d4' };

// ---------- signs ----------
// A patched cloth on two loops, its words in wool. Hung from (0, 0).
export const clothSign = (say, { w = 74, h = 32, size = 10, hue = 'cream' } = {}) => flat(lit(`mr:cloth:${say}:${w}`, [-w / 2 - 4, -6, w / 2 + 4, h + 5], (P) => {
  const c = C[hue];
  for (const x of [-w * 0.34, w * 0.34]) P.add(poly(ribbon([[x - 1, -5], [x, 2], [x + 1, 6]], () => 4, { n: 3 })), C.coral[1]);
  const me = P.add(cr2([[-w / 2, 0], [-w / 4, 1], [w / 4, 0.4], [w / 2, 0], [w / 2 + 0.8, h * 0.5], [w / 2 - 0.6, h], [w / 4, h + 1.2], [-w / 4, h - 0.2], [-w / 2 + 0.4, h + 0.6], [-w / 2 - 0.6, h * 0.5]]), down(0, h, [c[0], c[1], mixHex(c[1], c[2], 0.5)]));
  const pt = P.detail(poly([[w / 2 - 15, h - 11], [w / 2 + 3, h - 13], [w / 2 + 3, h + 3], [w / 2 - 14, h + 3]]), C.teal[0], { clip: me });
  P.stroke([[w / 2 + 2, h - 12.6], [w / 2 - 15, h - 11], [w / 2 - 14, h + 2]], C.teal[2], 0.9, { dash: [2, 1.7], clip: [me, pt] });
  P.stroke([[-w / 2 + 2.6, 3], [w / 2 - 2.6, 3], [w / 2 - 2.4, h - 2.8], [-w / 2 + 2.6, h - 2.6], [-w / 2 + 2.6, 3]], rgba(C.coral[1], 0.75), 0.8, { dash: [2.4, 2], clip: me });
  const rows = say.split('|');
  const step = (h - 7) / rows.length;
  rows.forEach((r, i) => write(P, 0, 3.6 + step * (i + 0.5), r, Math.min(size, step - 2), [C.plum[1], C.plum[3], '#3f2c5c'], { max: w - 13, clip: me }));
}, { lamps: [[0, h / 2, w * 1.3, '#ffcf98', 1]] }));
export const signPost = () => lit('mr:signpost', [-46, -76, 46, 4], (P) => {
  wood(P, 0, -72, 2, 6);
  const me = P.add(box(-41, -66, 41, -61, 2.2), down(-66, -61, [C.wood[0], C.wood[1], C.wood[2]]));
  P.detail(box(-41, -66, 41, -64.8), rgba('#fff4dc', 0.5), { clip: me });
  bind(P, 0, -68, 6);
}, { lamps: [[0, -50, 90, '#ffc890', 0.9]] });

// The gate over the foot of the street: two trunks, and a board the whole pack signed.
export const archPiece = (say) => lit('mr:arch', [-92, -152, 92, 5], (P) => {
  for (const x of [-70, 70]) {
    const me = wood(P, x, -118, 3, 11);
    bind(P, x, -74, 11);
    bind(P, x, -30, 11, C.coral);
    // claw marks: it was somebody's scratching post first
    for (const k of [0, 1, 2]) P.stroke([[x - 3 + k * 3, -58], [x - 4 + k * 3, -47]], rgba(C.wood[3], 0.7), 1.2, { clip: me });
  }
  const bar = P.add(cr2([[-88, -112], [-40, -116], [0, -117.4], [40, -116], [88, -112], [87, -105], [40, -108.6], [0, -110], [-40, -108.6], [-87, -105]]), down(-118, -104, [C.wood[0], C.wood[1], C.wood[2]]));
  P.band(bar, [[-80, -112], [0, -116], [80, -112]], () => 1.4, rgba('#fff4dc', 0.6));
  // the board
  const b = P.add(cr2([[-66, -138], [-30, -143], [0, -144.6], [30, -143], [66, -138], [69, -126], [65, -111], [30, -114], [0, -115], [-30, -114], [-65, -111], [-69, -126]]), down(-145, -111, [C.plum[1], C.plum[2], C.plum[3]]));
  P.stroke(cr([[-62, -135], [0, -141], [62, -135], [64, -126], [61, -114.6], [0, -118.4], [-61, -114.6], [-64, -126]], true, 5), C.gold[1], 1.2, { clip: b });
  write(P, 0, -128, say, 14, ['#fff8dc', C.gold[0], C.plum[3]], { max: 112, clip: b });
  // the moon over it, with a nose mark
  P.add(ell(0, -147, 0.1), C.gold[1], false);
  for (const x of [-54, 54]) P.add(poly(ribbon([[x, -108], [x, -100]], () => 1.6, { n: 2 })), C.iron[1]);
}, { lamps: [[-54, -88, 90, '#ffb865', 0.9], [54, -88, 90, '#ffb865', 0.9], [0, -120, 100, '#ffc27a', 1]] });

// a crate or two, cushions, and the rug
// The crumb crates: what came off the star when it was carried up, kept for seasoning. Three crates, the biggest with a
// lid that's only resting on it.
const planks = (P, x0, y0, x1, y1) => {
  const me = P.add(box(x0, y0, x1, y1, 2), down(y0, y1, [C.wood[0], C.wood[1], C.wood[2]]));
  const n = Math.round((y1 - y0) / 9);
  for (let k = 1; k < n; k++) P.stroke([[x0, y0 + (k * (y1 - y0)) / n], [(x0 + x1) / 2, y0 + (k * (y1 - y0)) / n + 0.7], [x1, y0 + (k * (y1 - y0)) / n]], rgba(C.wood[3], 0.5), 1, { clip: me });
  for (const x of [x0 + 4, x1 - 4]) {
    const q = P.add(box(x - 3.2, y0 - 1, x + 3.2, y1 + 1, 1), down(y0, y1, [C.wood[0], C.wood[1]]));
    for (const y of [y0 + 4, y1 - 4]) P.detail(ell(x, y, 1), C.wood[3], { clip: q });
  }
  return me;
};
export const cratePiece = (part) => lit(`mr:crate:${part}`, [-56, -66, 56, 6], (P) => {
  if (part === 'in') {
    const me = P.add(box(-30, -40, 22, -20, 2), down(-40, -20, ['#7a4a52', '#c8783a', '#ffd070']));
    for (let k = 0; k < 9; k++) P.detail(starPath(-26 + k * 5.6, -33 + 3 * Math.sin(k * 2.3), 5 + (k % 3)), ['#fff0b0', '#ffd76a', '#ffe696'][k % 3], { clip: me });
    return;
  }
  planks(P, 27, -22, 53, 1);
  P.detail(pawPath(40, -8, 0.9), C.coral[2]);
  planks(P, 31, -42, 51, -23);
  planks(P, -32, -34, 24, 1);
}, { lamps: [[-4, -44, 90, '#ffd070', 0.9]], amb: part === 'in' ? '#ffffff' : C.dusk });
export const crateLid = () => lit('mr:cratelid', [-4, -8, 66, 5], (P) => {
  const me = P.add(box(0, -5.4, 60, 1.4, 2), down(-5.4, 1.4, [C.wood[0], C.wood[1], C.wood[2]]));
  P.stroke([[2, -2], [30, -1.6], [58, -2]], rgba(C.wood[3], 0.4), 0.9, { clip: me });
  for (const x of [8, 52]) P.add(box(x - 3, -6.6, x + 3, 2, 1), C.wood[1]);
}, { lamps: [[30, 10, 60, '#ffd070', 0.7]] });
export const rugPiece = (w) => lit(`mr:rug:${w}`, [-w / 2 - 6, -18, w / 2 + 6, 8], (P) => {
  const me = P.add(cr2([[-w / 2, 0.5], [-w / 4, -1.4], [w / 4, -1.4], [w / 2, 0.5], [w / 2 - 3, 4.6], [0, 5.6], [-w / 2 + 3, 4.6]]), down(-2, 6, [C.coral[0], C.coral[1], C.coral[2]]));
  for (let k = 0; k < 9; k++) P.detail(ell(-w * 0.42 + k * w * 0.105, 1.6, 3, 1.3), k % 2 ? C.gold[0] : C.cream[0], { clip: me });
  for (const [x, g, r] of [[-w * 0.3, C.teal, 15], [w * 0.02, C.gold, 14], [w * 0.31, C.plum, 15]]) {
    const q = P.add(cr2([[x - r, -1.4], [x - r * 0.94, -6], [x - r, -11.4], [x - r * 0.4, -10.8], [x, -12.2], [x + r * 0.4, -10.8], [x + r, -11.4], [x + r * 0.94, -6], [x + r, -1.4], [x, 1]]), rad(x - 4, -10, r * 1.6, [[0, g[0]], [0.5, g[1]], [1, g[2]]]));
    for (const s of [-1, 1]) {
      P.band(q, [[x, -6], [x + s * r * 0.5, -8], [x + s * r * 0.9, -10.6]], (u) => 1.6 * (1 - u) + 0.3, rgba(g[3], 0.45), { blur: 0.5 });
      P.band(q, [[x, -6], [x + s * r * 0.5, -4], [x + s * r * 0.9, -2]], (u) => 1.6 * (1 - u) + 0.3, rgba(g[3], 0.45), { blur: 0.5 });
      for (const y of [-11.6, -1.2]) P.add(ell(x + s * (r + 0.6), y, 1.5), C.cream[1]);
    }
    P.add(starPath(x, -6, 2.6), C.cream[0], false);
  }
}, { lamps: [[w * 0.8, -20, 190, '#ffb060', 1]] });
