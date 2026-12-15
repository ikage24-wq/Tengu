// The Root Gate's wall (render/rootgate/): her roots, woven. Every one of them runs out from behind the door, like rays,
// and ring after ring of others is plaited through them, over one and under the next: the whole room is one basket with
// the heart in the middle. Painted in tiles, all from the same lines, so nothing breaks where two tiles meet.
import { TAU, poly, lin, ribbon, piece, lerp } from '../bossart/kit.js';
import { hash, at, litNormals } from '../canopydoor/paint.js';
import { SIZE } from './layout.js';

const TILE = { w: 400, h: 378 };
const C = [800, 300];
const RAYS = 32;
const RINGS = [250, 352, 462, 580, 706, 842, 990, 1150];
const ray = (k, r) => {
  const a = (k / RAYS) * TAU + (hash(k * 3.7) - 0.5) * 0.09 + 0.075 * Math.sin(r / 150 + k * 2.3) + 0.04 * Math.sin(r / 61 + k);
  return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
};
const ringR = (j, a) => RINGS[j] + 13 * Math.sin(a * 5 + j * 2.1) + 8 * Math.sin(a * 11 + j * 4);
// a limb's shapes, worked out once along its whole length, so each tile draws the very same ones
function limb(line, w, seed) {
  const N = line.length - 1;
  const nm = litNormals(line);
  const off = (k) => line.map((p, i) => [p[0] + nm[i][0] * (w(i / N) / 2) * k, p[1] + nm[i][1] * (w(i / N) / 2) * k]);
  const R = (l, f) => poly(ribbon(l, f, { n: 1, caps: false }));
  const xs = line.map((p) => p[0]);
  const ys = line.map((p) => p[1]);
  return {
    box: [Math.min(...xs) - 60, Math.min(...ys) - 60, Math.max(...xs) + 60, Math.max(...ys) + 60],
    cast: R(line.map(([x, y]) => [x + 2, y + 7]), (u) => w(u) + 6),
    edge: R(line, (u) => w(u) + 3),
    body: R(line, w),
    wide: R(line, (u) => w(u) + 7),
    deep: R(off(-0.55), (u) => w(u) * 0.5),
    lit: R(off(0.45), (u) => w(u) * 0.46),
    back: R(off(0.72), (u) => w(u) * 0.13 + 0.4),
    furrows: [0, 1, 2].map((k) => off(-0.5 + k * 0.46).map(([x, y], i) => [x, y + 1.6 * Math.sin(i * 0.5 + k * 2 + seed)])),
  };
}
let W = null;
function weave() {
  if (W) return W;
  const rays = [];
  for (let k = 0; k < RAYS; k++) {
    const pts = [];
    for (let r = 120; r <= 1260; r += 14) pts.push(ray(k, r));
    const f = 0.75 + 0.6 * hash(k * 5.1);
    rays.push(limb(pts, (u) => lerp(17, 50, u) * f * (1 + 0.07 * Math.sin(u * 40 + k)), k));
  }
  const rings = RINGS.map((_, j) => {
    // (all the way round in one, from the top, and a little past where it began, so it has no end to see)
    const n = Math.round((TAU * RINGS[j]) / 14);
    const line = [...Array(n + 5)].map((_, i) => {
      const a = -TAU / 4 + (i / n) * TAU;
      const r = ringR(j, a);
      return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
    });
    const L = limb(line, () => 20 + j * 2.4, j * 40);
    // where it goes over a ray instead of under: the same limb drawn again there, so no join shows
    const over = [];
    for (let k = j % 2; k < RAYS; k += 2) {
      const [x, y] = ray(k, RINGS[j]);
      const h = Math.min(78, (RINGS[j] * TAU) / RAYS / 2 + 4);
      const [p, q] = [Math.atan2(y - C[1], x - C[0]), 46];
      const t = (u, v) => [x + Math.cos(p) * u - Math.sin(p) * v, y + Math.sin(p) * u + Math.cos(p) * v];
      over.push({ ray: k, box: [x - 90, y - 90, x + 90, y + 90], at: poly([t(-q, -h), t(q, -h), t(q, h), t(-q, h)]) });
    }
    return { limb: L, over };
  });
  W = { rays, rings };
  return W;
}
const G = (stops) => lin(0, 0, 0, SIZE.h, stops);
const BODY = G([[0, '#4a3038'], [0.3, '#5c3a34'], [0.62, '#7a4a30'], [1, '#93582e']]);
const RING = G([[0, '#43293a'], [0.3, '#523236'], [0.62, '#6c4030'], [1, '#844e2c']]);

function tilePiece(X, Y) {
  return piece(`rg:wall${X},${Y}`, [X, Y, X + TILE.w, Y + TILE.h], (P) => {
    const rect = poly([[X - 1, Y - 1], [X + TILE.w + 1, Y - 1], [X + TILE.w + 1, Y + TILE.h + 1], [X - 1, Y + TILE.h + 1]]);
    // what glows behind it: deep plum up in the dark, the sap's amber below
    P.detail(rect, G([[0, '#2a1a30'], [0.32, '#4a2a34'], [0.62, '#9a5630'], [0.86, '#e0913e'], [1, '#ffbe5c']]));
    const D = (p, c, o = {}) => P.detail(p, c, { ...o, clip: [rect].concat(o.clip ?? []) });
    const out = (b) => b[2] < X || b[0] > X + TILE.w || b[3] < Y || b[1] > Y + TILE.h;
    const draw = (L, fill, on = null) => {
      if (out(L.box)) return;
      const D = (p, c, o = {}) => P.detail(p, c, { ...o, clip: [rect].concat(on ? [on.at, on.wide] : [], o.clip ?? []) });
      D(L.cast, 'rgba(26,8,18,0.26)', on ? { clip: on.body } : {});
      D(L.edge, G([[0, '#1e1020'], [0.6, '#3a1e18'], [1, '#502a16']]));
      D(L.body, fill);
      D(L.deep, 'rgba(26,8,18,0.24)', { clip: L.body });
      D(L.lit, 'rgba(255,206,146,0.1)', { clip: L.body });
      D(L.back, 'rgba(255,222,168,0.2)', { clip: L.body });
      for (const f of L.furrows) P.stroke(f, 'rgba(26,8,18,0.26)', 1.3, { clip: [rect, L.body].concat(on ? [on.at, on.wide] : []) });
    };
    const { rays, rings } = weave();
    for (const R of rings) draw(R.limb, RING);
    // (a ring goes over its ray before the next ray's laid, so where two rays meet the nearer still covers it)
    rays.forEach((r, k) => {
      draw(r, BODY);
      for (const R of rings) for (const o of R.over) if (o.ray === k && !out(o.box)) draw(R.limb, RING, { at: o.at, body: r.edge, wide: r.wide });
    });
    // the dark gathers in the corners and up in the roof
    D(rect, lin(0, 0, 260, 0, [[0, 'rgba(22,8,20,0.5)'], [1, 'rgba(22,8,20,0)']]));
    D(rect, lin(SIZE.w, 0, SIZE.w - 260, 0, [[0, 'rgba(22,8,20,0.5)'], [1, 'rgba(22,8,20,0)']]));
    D(rect, lin(0, 0, 0, 300, [[0, 'rgba(22,10,30,0.55)'], [1, 'rgba(22,10,30,0)']]));
  }, { lw: 0 });
}
export function drawWeave(ctx, cam, width, height) {
  const x0 = Math.max(0, Math.floor(cam.x / TILE.w));
  const y0 = Math.max(0, Math.floor(cam.y / TILE.h));
  for (let j = y0; j * TILE.h < Math.min(SIZE.h + 60, cam.y + height); j++) for (let i = x0; i * TILE.w < Math.min(SIZE.w, cam.x + width); i++) at(ctx, tilePiece(i * TILE.w, j * TILE.h), 0, 0);
}
