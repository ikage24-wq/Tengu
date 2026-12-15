// The Bramble Tunnels' earth: the burrows' back wall (scooped out by paws, warm above, cool below) and in front of it
// the soil under each floor, cut through: its layers, its stones, what's been lost in it, small passages. One field for
// the whole room, so no tile shows its edge.
import { TAU, cr, poly, ell, rgba, lin, rad, piece } from '../bossart/kit.js';
import { hash, at } from '../canopydoor/paint.js';
import { SIZE, GROUND, SOIL, PASSAGES, LOST, ceilY, passY } from './layout.js';

const TILE = { w: 360, h: 290 };
let probe = null;
const PROBE = () => (probe ??= document.createElement('canvas').getContext('2d'));
// one stretch of soil under a floor: flat on top, its ends rounded, its underside uneven
function soilPts([x0, x1, y, l]) {
  const b = (x) => ceilY(l, x);
  const R = cr([[x1 - 6, y + 2], [x1 - 1, y + 10], [x1 + 2, y + 30], [x1 - 3, y + 52], [x1 - 14, b(x1) - 7], [x1 - 34, b(x1 - 34)]], false, 6);
  const L = cr([[x0 + 34, b(x0 + 34)], [x0 + 14, b(x0) - 7], [x0 + 3, y + 52], [x0 - 2, y + 30], [x0 + 1, y + 10], [x0 + 6, y + 2]], false, 6);
  const under = [];
  for (let x = x1 - 52; x > x0 + 48; x -= 18) under.push([x, b(x) + 2.2 * Math.sin(x / 11)]);
  return [...R, ...under, ...L];
}
const roofPts = () => {
  const o = [[-40, -60], [SIZE.w + 40, -60], [SIZE.w + 40, GROUND + 10]];
  for (let y = GROUND + 10; y > 110; y -= 22) o.push([SIZE.w - 9 + 5 * Math.sin(y / 37) + 2 * Math.sin(y / 13), y]);
  o.push([SIZE.w - 14, 92], [SIZE.w - 34, 66]);
  for (let x = SIZE.w - 60; x > 50; x -= 18) o.push([x, ceilY(0, x) + 2.2 * Math.sin(x / 11)]);
  o.push([34, 66], [14, 92]);
  for (let y = 110; y <= GROUND + 10; y += 22) o.push([9 + 5 * Math.sin(y / 33) + 2 * Math.sin(y / 14), y]);
  o.push([-40, GROUND + 10]);
  return o;
};
const floorPts = () => [[-40, GROUND + 2], [SIZE.w + 40, GROUND + 2], [SIZE.w + 40, GROUND + 160], [-40, GROUND + 160]];
let ALL = null;
const all = () => (ALL ??= [roofPts(), ...SOIL.map(soilPts), floorPts()]);

// only the edges you'd see: where two stretches of soil run into each other, neither's outline is drawn
let edges = null;
function EDGES() {
  if (edges) return edges;
  edges = [];
  const paths = all().map((pts) => poly(pts));
  all().forEach((pts, i) => {
    let run = [];
    const end = () => {
      if (run.length > 1) edges.push(run);
      run = [];
    };
    const fine = [...pts, pts[0]].flatMap(([x, y], k, A) => {
      const [p, q] = A[k + 1] ?? [x, y];
      const n = Math.max(1, Math.round(Math.hypot(p - x, q - y) / 2));
      return Array.from({ length: n }, (_, t) => [x + ((p - x) * t) / n, y + ((q - y) * t) / n]);
    });
    for (const [x, y] of fine) {
      if (paths.some((p, j) => j !== i && PROBE().isPointInPath(p, x, y))) end();
      else run.push([x, y]);
    }
    end();
  });
  return edges;
}
// what's been lost down here
function lost(P, kind, x, y, r, U) {
  const o = (c) => ({ clip: U, stroke: c, slw: 1 });
  if (kind === 0) {
    // a curled shell of stone
    P.detail(ell(x, y, 8, 7.4, r), lin(x, y - 8, x, y + 8, [[0, '#e8d4b4'], [1, '#a8886c']]), o('rgba(60,34,24,0.7)'));
    const L = [];
    for (let i = 0; i <= 30; i++) L.push([x + Math.cos(r + i * 0.42) * 7 * (1 - i / 32), y + Math.sin(r + i * 0.42) * 6.4 * (1 - i / 32)]);
    P.stroke(L, 'rgba(96,62,44,0.65)', 1.2, { clip: U });
  } else if (kind === 1) {
    // a button
    P.detail(ell(x, y, 5.6, 5.4), lin(x, y - 5, x, y + 5, [[0, '#f0a8b8'], [1, '#b8607c']]), o('rgba(80,30,44,0.7)'));
    P.stroke([...Array(13)].map((_, i) => [x + Math.cos((i / 12) * TAU) * 3.8, y + Math.sin((i / 12) * TAU) * 3.7]), 'rgba(255,226,232,0.6)', 0.8, { clip: U });
    for (const [a, b] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) P.detail(ell(x + a, y + b, 0.7, 0.7), 'rgba(70,24,40,0.85)', { clip: U });
  } else if (kind === 2) {
    // a marble
    P.detail(ell(x, y, 5, 5), lin(x, y - 5, x, y + 5, [[0, '#c8f0f4'], [1, '#4a8ab0']]), o('rgba(26,52,76,0.7)'));
    P.stroke(cr([[x - 3.4, y + 1], [x, y - 1.6], [x + 3.4, y + 1.2]], false, 4), 'rgba(255,214,120,0.95)', 1.5, { clip: U });
    P.detail(ell(x - 1.6, y - 2, 1.3, 1), 'rgba(255,255,255,0.9)', { clip: U });
  } else {
    // a teaspoon
    const [c, s] = [Math.cos(r * 0.3), Math.sin(r * 0.3)];
    P.stroke([[x - 9 * c, y - 9 * s], [x + 5 * c, y + 5 * s]], 'rgba(58,40,44,0.8)', 3.2, { clip: U });
    P.stroke([[x - 9 * c, y - 9 * s], [x + 5 * c, y + 5 * s]], '#d8d0d4', 1.8, { clip: U });
    P.detail(ell(x + 8 * c, y + 8 * s, 5, 3.4, r * 0.3), lin(x, y - 4, x, y + 4, [[0, '#f4eef0'], [1, '#a098a4']]), o('rgba(58,40,44,0.8)'));
  }
}
function earthPiece(tx, ty) {
  const [X, Y] = [tx * TILE.w, ty * TILE.h];
  return piece(`bt:earth${tx},${ty}`, [0, 0, TILE.w, TILE.h], (P) => {
    const R = new Path2D();
    R.rect(-1, -1, TILE.w + 2, TILE.h + 2);
    const G = (stops) => lin(0, -Y, 0, SIZE.h - Y, stops);
    // ---- the hollow's back wall
    P.detail(R, G([[0, '#7a5238'], [0.12, '#9a6c48'], [0.26, '#8a5c40'], [0.35, '#94643e'], [0.49, '#9c6a44'], [0.57, '#6a4856'], [0.66, '#5f4470'], [0.74, '#54406c'], [0.8, '#384466'], [0.9, '#34587a'], [1, '#34687e']]));
    // light and dark patches, soft
    for (let gy = Math.floor((Y - 160) / 150); gy * 150 < Y + TILE.h + 160; gy++) for (let gx = Math.floor((X - 200) / 190); gx * 190 < X + TILE.w + 200; gx++) {
      const n = gx * 4.3 + gy * 8.9;
      const [x, y, r] = [gx * 190 + hash(n) * 110 - X, gy * 150 + hash(n + 1) * 90 - Y, 80 + hash(n + 2) * 70];
      P.detail(R, rad(x, y, r, hash(n + 3) < 0.5 ? [[0, 'rgba(30,12,26,0.17)'], [1, 'rgba(30,12,26,0)']] : [[0, 'rgba(255,220,180,0.1)'], [1, 'rgba(255,220,180,0)']]));
    }
    // the marks of the paws that dug it: here a scoop, there three claws' worth, long stretches smooth
    for (let gy = Math.floor((Y - 60) / 46); gy * 46 < Y + TILE.h + 60; gy++) for (let gx = Math.floor((X - 80) / 84); gx * 84 < X + TILE.w + 80; gx++) {
      const n = gx * 5.7 + gy * 17.3;
      const q = hash(n);
      if (q > 0.62) continue;
      const [x, y] = [gx * 84 + hash(n + 1) * 60 - X, gy * 46 + hash(n + 2) * 30 - Y];
      const a = (hash(n + 3) - 0.5) * 1.1;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const tr = (L) => cr(L.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]), false, 5);
      if (q < 0.34) {
        const w = 12 + hash(n + 4) * 22;
        const L = tr([[-w, 5], [-w * 0.5, -3], [w * 0.4, -4], [w, 4]]);
        P.band(R, L, (u) => 4.6 * Math.sin(Math.PI * u) + 0.1, 'rgba(28,12,22,0.13)', { n: 2 });
        P.band(R, L.map(([p, r]) => [p, r + 5]), (u) => 3.6 * Math.sin(Math.PI * u) + 0.1, 'rgba(255,220,176,0.11)', { n: 2 });
      } else for (let k = 0; k < 3; k++) {
        const w = 8 + hash(n + 5 + k) * 8;
        const L = tr([[-w, k * 6 + 2], [0, k * 6 - 1], [w, k * 6 + 1]]);
        P.band(R, L, (u) => 2.3 * Math.sin(Math.PI * u) + 0.1, 'rgba(28,12,22,0.2)', { n: 2 });
        P.band(R, L.map(([p, r]) => [p, r + 2]), (u) => 1.6 * Math.sin(Math.PI * u) + 0.1, 'rgba(255,220,176,0.14)', { n: 2 });
      }
    }
    // stones set in it
    for (let gy = Math.floor((Y - 30) / 96); gy * 96 < Y + TILE.h + 30; gy++) for (let gx = Math.floor((X - 30) / 124); gx * 124 < X + TILE.w + 30; gx++) {
      const n = gx * 9.1 + gy * 3.3;
      if (hash(n) < 0.45) continue;
      const [x, y] = [gx * 124 + hash(n + 1) * 90 - X, gy * 96 + hash(n + 2) * 70 - Y];
      const s = 6 + hash(n + 3) * 8;
      P.detail(poly(cr([[x - s * 1.2, y + 1], [x - s * 0.7, y - s * 0.7], [x + s * 0.5, y - s * 0.75], [x + s * 1.25, y], [x + s * 0.6, y + s * 0.6], [x - s * 0.7, y + s * 0.6]], true, 5)), lin(x, y - s, x, y + s, [[0, 'rgba(255,228,200,0.26)'], [1, 'rgba(34,18,34,0.26)']]), { stroke: 'rgba(34,16,24,0.24)', slw: 1.2 });
    }
    // ---- the soil in front, cut through
    const U = new Path2D();
    for (const pts of all()) {
      pts.forEach(([x, y], i) => (i ? U.lineTo(x - X, y - Y) : U.moveTo(x - X, y - Y)));
      U.closePath();
    }
    const SH = new Path2D();
    for (const pts of all()) {
      pts.forEach(([x, y], i) => (i ? SH.lineTo(x - X + 1, y - Y + 4) : SH.moveTo(x - X + 1, y - Y + 4)));
      SH.closePath();
    }
    // (its shadow in steps, not blurred: a blur fades at a picture's edge, and every edge would show)
    for (let w = 60; w > 4; w -= 4) P.detail(SH, 'rgba(0,0,0,0)', { clip: R, stroke: 'rgba(24,8,20,0.042)', slw: w });
    P.detail(U, G([[0, '#54321f'], [0.3, '#5c3826'], [0.52, '#543428'], [0.72, '#40283a'], [1, '#2c2040']]));
    for (const L of EDGES()) P.stroke(L.map(([x, y]) => [x - X, y - Y]), 'rgba(30,14,16,0.9)', 2.6);
    // its layers
    const ly = (k, x) => k * 19 + 6 * Math.sin(x / 110 + k * 0.8) + 3 * Math.sin(x / 43 + k * 1.9);
    for (let k = Math.floor((Y - 40) / 19); k * 19 < Y + TILE.h + 40; k++) {
      const a = [];
      for (let x = X - 24; x <= X + TILE.w + 24; x += 12) a.push([x, ly(k, x)]);
      const v = hash(k * 2.7);
      const b = a.map(([x]) => [x, ly(k + 1, x)]).reverse();
      P.detail(poly([...a, ...b].map(([x, y]) => [x - X, y - Y])), v < 0.5 ? `rgba(26,10,14,${0.05 + v * 0.3})` : `rgba(255,206,150,${(v - 0.5) * 0.22})`, { clip: U });
      if (hash(k * 5.1) < 0.4) P.stroke(a.map(([x, y]) => [x - X, y - Y]), 'rgba(24,10,14,0.22)', 1.6, { clip: U });
    }
    // its stones (whole ones only: none is cut off by the soil's edge)
    const whole = (x, y, s) => [[-s, 0], [s, 0], [0, -s], [0, s]].every(([p, q]) => PROBE().isPointInPath(U, x + p, y + q));
    for (let gy = Math.floor((Y - 40) / 25); gy * 25 < Y + TILE.h + 20; gy++) for (let gx = Math.floor((X - 46) / 38); gx * 38 < X + TILE.w + 20; gx++) {
      const n = gx * 3.9 + gy * 11.7;
      const [wx, wy] = [gx * 38 + hash(n + 1) * 26, gy * 25 + hash(n + 2) * 14];
      const [x, y] = [wx - X, wy - Y];
      if (hash(n) < 0.42 || LOST.some(([a, c]) => Math.hypot(a - wx, c - wy) < 18)) continue;
      const s = 1.8 + hash(n + 3) ** 2 * 6;
      if (!whole(x, y, s * 1.25 + 3)) continue;
      const c = ['#a88a74', '#8c6e64', '#c0a084'][Math.floor(hash(n + 4) * 3)];
      P.detail(ell(x, y, s * 1.25, s * 0.85, hash(n + 7) * 2), rgba(c, 0.62), { stroke: 'rgba(28,12,14,0.4)', slw: 0.9 });
      if (s > 3) P.detail(ell(x - s * 0.3, y - s * 0.35, s * 0.6, s * 0.24, -0.3), 'rgba(255,238,214,0.3)');
    }
    for (const [x, y, k] of LOST) if (x > X - 16 && x < X + TILE.w + 16 && y > Y - 16 && y < Y + TILE.h + 16) lost(P, k, x - X, y - Y, x * 1.7, U);
    // small passages through it
    for (const p of PASSAGES) {
      if (p.y + 20 < Y || p.y - 20 > Y + TILE.h || p.x1 < X - 20 || p.x0 > X + TILE.w + 20) continue;
      const L = [];
      for (let x = p.x0; x <= p.x1; x += 8) L.push([x - X, passY(p, x) - Y]);
      P.stroke(L, 'rgba(22,8,12,0.85)', 15, { clip: U });
      P.stroke(L, p.y > 800 ? '#54436a' : '#7a5238', 12, { clip: U });
      P.stroke(L.map(([x, y]) => [x, y - 4]), 'rgba(26,10,16,0.35)', 4, { clip: U });
      P.stroke(L.map(([x, y]) => [x, y + 4.6]), 'rgba(255,220,170,0.22)', 2, { clip: U });
    }
    // light on its edges: warm above, the pools' glow on the undersides below
    for (const L of EDGES()) P.stroke(L.map(([x, y]) => [x - X, y - Y]), Y > 560 ? 'rgba(150,226,226,0.2)' : 'rgba(255,206,150,0.2)', 5, { clip: U });
  }, { lw: 0 });
}
export function drawEarth(ctx, cam, width, height) {
  for (let ty = Math.floor(cam.y / TILE.h); ty * TILE.h < cam.y + height; ty++) for (let tx = Math.floor(cam.x / TILE.w); tx * TILE.w < cam.x + width; tx++) at(ctx, earthPiece(tx, ty), tx * TILE.w, ty * TILE.h);
}
