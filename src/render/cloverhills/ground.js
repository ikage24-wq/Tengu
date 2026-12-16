// The earth of Clover Hills, cut open like a cake: turf thick with clover, soil with a farm's lost things in it, the
// cellar dug under the field with the roots of its crops coming through the roof, and the pond under its plank bridge.
import { piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, OWN } from '../bossart/kit.js';
import { hash, rect, plank, root, rootLong, sprout, straw, lock, trefoil, cloverHead, SOFT, CLOVER, SOIL, WOOD, OLDWOOD, IRON, VEG, CLOTH } from './paint.js';

// the cellar's hollow, its walls and roof dug by hand
const wave = (x) => Math.sin(x * 0.021) * 4 + Math.sin(x * 0.053 + 2) * 3 + Math.sin(x * 0.11) * 1.4;
function hollow(C) {
  const top = [];
  for (let x = C.x0; x <= C.x1; x += 20) top.push([x, C.top + wave(x)]);
  const side = (x, s) => [0.2, 0.4, 0.6, 0.8].map((u) => [x + s * (2 + 3 * hash(u * 9 + x)), lerp(C.top, C.floor, u)]);
  return poly([[C.x0 + 4, C.floor], ...side(C.x0, 1).reverse(), ...top.slice(1, -1), ...side(C.x1, -1), [C.x1 - 4, C.floor]]);
}
// the pond's bed
function bed(Q) {
  const w = Q.x2 - Q.x1;
  const at = (u, d) => [Q.x1 + w * u, Q.water + d];
  return cr([at(-0.02, -14), at(0.01, 14), at(0.05, 60), at(0.16, 116), at(0.36, 142), at(0.6, 136), at(0.8, 112), at(0.94, 62), at(0.99, 16), at(1.02, -14)], false, 8);
}
const turfLine = (gy, x0, x1, step = 8) => {
  const out = [];
  for (let x = x0; x < x1; x += step) out.push([x, gy(x)]);
  out.push([x1, gy(x1)]);
  return out;
};

// one chunk of it, x0..x1, down to `floor`
export const earth = (n, x0, x1, L, floor, key) => {
  const pad = 12;
  let top = 9999;
  for (let x = x0 - pad; x <= x1 + pad; x += 10) top = Math.min(top, L.groundY(x));
  return piece(`ch:earth:${key}:${n}`, [x0, top - 10, x1, floor], (P) => {
    const gy = L.groundY;
    const [a, b] = [x0 - pad, x1 + pad];
    const solid = new Path2D();
    const line = turfLine(gy, a, b);
    solid.addPath(poly([...line, [b, floor + 20], [a, floor + 20]]));
    const C = L.CELLAR && L.CELLAR.x0 < b && L.CELLAR.x1 > a ? L.CELLAR : null;
    const Q = L.POND && L.POND.x1 < b && L.POND.x2 > a ? L.POND : null;
    const hole = C ? hollow(C) : null;
    const pool = Q ? poly(bed(Q)) : null;
    if (hole) solid.addPath(hole);
    if (pool) solid.addPath(pool);
    P.add(solid, lin(0, 940, 0, floor, [[0, '#d28c5c'], [0.2, SOIL[1]], [0.5, SOIL[2]], [0.82, SOIL[3]], [1, '#5e405c']]), false, { rule: 'evenodd' });
    // (everything in the soil is clipped to it: the painter's clip is nonzero, so it is drawn and the hollows cut out after)
    // broad soft beds, one long swell under the next, each lit along its top
    for (let k = 0; k < 4; k++) {
      const d = 40 + k * 84;
      const l = turfLine((x) => lerp(gy(x), 980, 0.4 + 0.2 * k) + d + Math.sin(x * 0.0085 + k * 2) * 15 + Math.sin(x * 0.021 + k) * 5, a, b, 14);
      P.detail(poly([...l, ...l.map(([x, y]) => [x, y + 60]).reverse()]), lin(0, 1000 + d - 20, 0, 1000 + d + 60, [[0, rgba(k % 2 ? '#f0b48c' : '#a4687c', 0.3)], [1, rgba(k % 2 ? '#f0b48c' : '#a4687c', 0)]]), { blur: 3 });
      P.stroke(l.map(([x, y]) => [x, y + 1]), rgba('#ffd4a4', 0.26 - k * 0.04), 3, { blur: 1.4 });
    }
    const free = (x, y, r) => {
      if (y < gy(x) + 26 + r || y > floor) return false;
      if (C && x > C.x0 - r - 5 && x < C.x1 + r + 5 && y > C.top - r - 14 && y < C.floor + r + 6) return false;
      if (Q && x > Q.x1 - r - 6 && x < Q.x2 + r + 6 && y < Q.water + 150 + r) return false;
      return true;
    };
    for (let k = 0; k < 16; k++) {
      const x = a + (b - a) * hash(n * 31 + k);
      const y = top + 34 + (floor - top) * hash(n * 17 + k * 3) ** 1.2;
      const r = 3.4 + 9 * hash(n + k * 7) ** 2;
      // (none across the edge of this strip: the next strip has its own stones, so it would show half of one)
      if (x - r * 1.3 - 2 < x0 || x + r * 1.3 + 2 > x1 || !free(x, y, r)) continue;
      const s = poly(cr([[x - r * 1.3, y + r * 0.3], [x - r * 0.6, y - r * 0.8], [x + r * 0.5, y - r * 0.9], [x + r * 1.3, y], [x + r * 0.5, y + r * 0.8], [x - r * 0.7, y + r * 0.8]], true, 5));
      P.add(s, lin(0, y - r, 0, y + r, [[0, '#ffdcb8'], [0.5, '#dca48c'], [1, '#b07c80']]), false, { alpha: 0.5 + 0.3 * (y < 1120 ? 1 : 0) });
      P.detail(ell(x - r * 0.3, y - r * 0.4, r * 0.6, r * 0.24, -0.2), rgba('#fff0d8', 0.6), { blur: r * 0.08 });
    }
    // what a farm loses: a spoon, a horseshoe, a button, one boot
    const lost = [(x, y) => {
      const l = cr([[x - 10, y + 8], [x - 12, y - 5], [x, y - 14], [x + 12, y - 5], [x + 10, y + 8]], false, 8);
      P.add(poly(ribbon(l, (u) => 5 + 2.4 * Math.sin(Math.PI * u), { n: 1 })), lin(0, y - 14, 0, y + 8, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.5 });
      for (const [u, v] of [[-11, 1], [-7.6, -9], [7.6, -9], [11, 1]]) P.detail(ell(x + u, y + v, 1.1, 1.1), IRON[3]);
    }, (x, y) => {
      P.add(poly(ribbon([[x - 15, y + 10], [x + 4, y - 4]], (u) => 4.6 - 1.6 * u, { n: 6 })), IRON[1], true, { lw: 1.4 });
      P.add(ell(x + 10, y - 9, 9, 6.2, -0.6), lin(x, y - 14, x + 14, y, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.4 });
      P.detail(ell(x + 9, y - 10, 5, 2.6, -0.6), rgba('#ffffff', 0.7));
    }, (x, y) => {
      P.add(ell(x, y, 10, 10), rad(x - 3, y - 3, 13, [[0, CLOTH[2][0]], [1, CLOTH[2][2]]]), true, { lw: 1.5 });
      P.detail(ell(x, y, 6.6, 6.6), rgba(CLOTH[2][3], 0.3));
      for (const [u, v] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) P.detail(ell(x + u, y + v, 1.4, 1.4), CLOTH[2][4]);
    }];
    const lx = lerp(x0 + 40, x1 - 40, hash(n * 5.1));
    const ly = gy(lx) + 64 + 30 * hash(n * 2.2);
    if (free(lx, ly, 16)) lost[((n % 3) + 3) % 3](lx, ly);
    // the turf, thick as a mattress, its soft edge hanging over the soil in tufts
    // (counted along the whole field, so what crosses a join is drawn the same on both sides of it)
    const hang = [];
    for (let q = Math.floor(a / 13) - 1; q * 13 < b + 13; q++) {
      const x = q * 13 + 7 * hash(q * 3.9);
      const w = (q + 1) * 13 + 7 * hash((q + 1) * 3.9) - x;
      const d = 14 + 15 * hash(q * 7.3 + 3) ** 2.6 + 4 * Math.sin(x * 0.023);
      for (const [u, v] of [[0, 11], [0.2, d * 0.86], [0.46, d], [0.74, d * 0.9]]) hang.push([x + u * w, gy(clamp(x + u * w, a, b)) + v]);
    }
    const turf = poly([...line, ...cr(hang.filter(([x]) => x > a - 6 && x < b + 6), false, 3).reverse()]);
    P.detail(poly([...line, ...cr(hang, false, 3).reverse()].map(([x, y], i) => [x, i < line.length ? y : y + 5])), rgba('#8a5468', 0.4), { blur: 3 });
    P.detail(turf, CLOVER[3]);
    P.detail(poly([...line, ...line.map(([x, y]) => [x, y + 14 + 2.6 * Math.sin(x * 0.07) + 2 * Math.sin(x * 0.031 + 1)]).reverse()]), CLOVER[2], { clip: turf, blur: 1.5 });
    P.detail(poly([...line, ...line.map(([x, y]) => [x, y + 7 + 1.6 * Math.sin(x * 0.05)]).reverse()]), CLOVER[1], { clip: turf, blur: 1 });
    P.stroke(line.map(([x, y]) => [x, y + 1.4]), CLOVER[0], 3, { clip: turf });
    // clover leaves lying over its edge, two or three together, with room between
    for (let q = Math.floor((a - 40) / 96); q * 96 < b + 40; q++) {
      const x = q * 96 + 60 * hash(q * 2.3);
      if (Q && x > Q.x1 - 26 && x < Q.x2 + 26) continue;
      const m = 2 + Math.floor(2 * hash(q * 4.1));
      for (let j = 0; j < m; j++) {
        const cx = x + (j - (m - 1) / 2) * 12;
        trefoil(P, cx, gy(clamp(cx, a, b)) + 10 + 5 * hash(q * 3 + j), 7 + 1.6 * hash(q + j * 7), -Math.PI / 2 + (hash(q * 3.1 + j) - 0.5) * 1.6, { lw: 0.9 });
      }
    }
    // the hollows, cut out again, with a lip of light soil round them
    if (hole || pool) {
      for (const h of [hole, pool]) {
        if (!h) continue;
        P.detail(h, '#000', { comp: 'destination-out' });
        P.items.push({ path: h, line: false, strokeOnly: rgba('#8a5468', 0.5), slw: 7, comp: 'source-atop', blur: 1.5 });
        P.items.push({ path: h, line: false, strokeOnly: h === pool ? '#c8a08c' : '#f4c49c', slw: 3, comp: 'source-atop' });
      }
    }
    // the cellar's floor: trodden clay with straw on it
    if (C) {
      const [f0, f1] = [Math.max(a, C.x0 + 4), Math.min(b, C.x1 - 4)];
      P.detail(rect(f0, C.floor, f1 - f0, 20), lin(0, C.floor, 0, C.floor + 20, [[0, '#ffe0b4'], [0.24, '#f0bc90'], [1, rgba('#b88074', 0)]]));
      P.stroke([[f0, C.floor + 1], [f1, C.floor + 1]], '#fff0d0', 2);
      for (let q = Math.floor(f0 / 54) + 1; q * 54 < f1 - 24; q++) straw(P, q * 54 + 20 * hash(q), C.floor + 5 + 3 * hash(q * 3), (hash(q + 4) - 0.5) * 0.7, 14, 0.6 + 0.4 * hash(q), { w: 2.2 });
    }
  }, { out: OWN, lw: 1 });
};

// ---------- the cellar ----------
// one chunk of its back wall
export const wall = (n, x0, x1, L, key) => piece(`ch:wall:${key}:${n}`, [x0, L.CELLAR.top - 14, x1, L.CELLAR.floor + 4], (P) => {
  const C = L.CELLAR;
  const [a, b] = [x0 - 12, x1 + 12];
  const r = rect(a, C.top - 20, b - a, C.floor - C.top + 30);
  P.detail(r, lin(0, C.top, 0, C.floor, [[0, '#a87078'], [0.3, '#cc8c7c'], [0.7, '#e8b08c'], [1, '#f6cca0']]));
  // broad soft beds of clay, the light of the lanterns lying on them
  for (let k = 0; k < 4; k++) {
    const y = C.top + 44 + k * 66;
    const l = turfLine((x) => y + Math.sin(x * 0.009 + k * 1.7) * 14 + Math.sin(x * 0.023 + k) * 5, a, b, 14);
    P.detail(poly([...l, ...l.map(([x, yy]) => [x, yy + 46]).reverse()]), lin(0, y - 16, 0, y + 50, [[0, rgba(k % 2 ? '#fff0c8' : '#a86878', 0.28)], [1, rgba(k % 2 ? '#fff0c8' : '#a86878', 0)]]), { clip: r, blur: 3 });
  }
  // (everything is counted along the whole wall, so what crosses a join is drawn on both sides of it)
  const along = (step, fn) => {
    for (let q = Math.floor((x0 - 40) / step); q * step < x1 + 40; q++) fn(q, (q + hash(q * 1.37 + step)) * step);
  };
  // a few pale stones, and a curled shell from when all this was sea
  along(96, (q, x) => {
    const y = C.top + 70 + (C.floor - C.top - 130) * hash(q * 9.3);
    const s = 8 + 8 * hash(q * 2.9);
    if (((q % 5) + 5) % 5 === 2) {
      P.detail(ell(x, y, s * 1.1, s), rad(x - 3, y - 3, s * 1.5, [[0, '#fff0dc'], [1, '#e0b0a0']]), { alpha: 0.85 });
      const l = [];
      for (let j = 0; j < 20; j++) l.push([x + Math.cos(j * 0.6) * s * (1 - j * 0.046), y + Math.sin(j * 0.6) * s * (0.9 - j * 0.042)]);
      P.stroke(cr(l, false, 3), rgba('#c08888', 0.6), 1.8);
    } else P.detail(poly(cr([[x - s, y + 1], [x - s * 0.5, y - s * 0.6], [x + s * 0.5, y - s * 0.56], [x + s, y + 1], [x, y + s * 0.6]], true, 6)), lin(0, y - s, 0, y + s, [[0, '#ffe4c8'], [1, '#d09c90']]), { alpha: 0.6 });
  });
}, SOFT);
// fine roots feeling their way down out of the cellar's roof, hung from (0, 0)
export const rootlet = (n) => piece(`ch:rootlet:${n}`, [-16, -6, 16, 74], (P) => {
  const l = [30, 62, 44, 24, 54][n];
  P.add(poly(ribbon(cr([[0, -4], [5 * (hash(n) - 0.5), l * 0.5], [14 * (hash(n + 1) - 0.5), l]], false, 6), (u) => 4 * (1 - u) + 0.6)), '#fadcb8', true, { lw: 1.1 });
  if (l > 40) P.add(poly(ribbon(cr([[0, l * 0.4], [7 * (n % 2 ? 1 : -1), l * 0.56], [9 * (n % 2 ? 1 : -1), l * 0.76]], false, 5), (u) => 2.6 * (1 - u) + 0.5)), '#f0c8a4', true, { lw: 1 });
}, { out: OWN, lw: 1 });
// the turf's own roots, loose under its edge
export const turfRoot = (n) => piece(`ch:turfroot:${n}`, [-14, -8, 14, 42], (P) => {
  const l = 16 + 20 * hash(n * 3);
  const s = n % 2 ? 1 : -1;
  P.detail(poly(ribbon(cr([[0, -6], [s * 3, l * 0.4], [-s * 2, l * 0.74], [s * 3, l]], false, 6), (u) => 3.6 * (1 - u) + 0.6, { n: 1 })), '#f2cca4');
  if (l > 24) P.detail(poly(ribbon(cr([[s * 2, l * 0.4], [s * 7, l * 0.54], [s * 9, l * 0.7]], false, 5), (u) => 2.2 * (1 - u) + 0.5, { n: 1 })), '#ecc098');
}, SOFT);
// a root hanging through the roof, and its little top in the field above
export const crop = (veg, r) => piece(`ch:root:${veg}:${r}`, [-r * 1.5 - 8, -8, r * 1.5 + 8, rootLong(veg, r) + 10], (P) => root(P, veg, r), SOFT);
export const top = (veg, h) => piece(`ch:top:${veg}:${h}`, [-h - 6, -h - 10, h + 6, 5], (P) => {
  P.add(poly(cr([[-12, 4], [-8, -2], [0, -4], [8, -2], [12, 4]], true, 5)), lin(0, -4, 0, 4, [[0, SOIL[0]], [1, SOIL[2]]]), true, { lw: 1.3 });
  if (veg === 'turnip' || veg === 'beet') P.add(poly(cr([[-7, 1], [-6, -5], [0, -7], [6, -5], [7, 1]], true, 5)), VEG[veg][2], true, { lw: 1.2 });
  if (veg === 'carrot' || veg === 'daikon') P.add(poly(cr([[-5, 1], [-4.6, -5], [0, -7], [4.6, -5], [5, 1]], true, 5)), VEG[veg][1], true, { lw: 1.2 });
  sprout(P, veg, h);
}, { out: OWN, lw: 1.2 });
// a timber holding the roof up
export const prop = (h) => piece(`ch:prop:${h}`, [-34, -h - 6, 34, 4], (P) => {
  for (const s of [-1, 1]) P.add(poly(ribbon([[s * 6, -h + 46], [s * 26, -h + 10]], () => 8, { n: 2, caps: false })), WOOD[3], true, { lw: 1.6 });
  plank(P, -8, -h + 6, 16, h - 6, 3, { tone: 0.14 });
  plank(P, -32, -h - 2, 64, 11, 8, { tone: 0.05 });
  P.add(poly(cr([[-13, 3], [-11, -6], [11, -6], [13, 3]], true, 3)), lin(0, -6, 0, 3, [[0, '#d09078'], [1, '#7c4850']]), true, { lw: 1.4 });
}, { out: OWN, lw: 1.6 });
// a hole in the wall for jars, each pickled in its own colour
export const niche = () => piece('ch:niche', [-42, -66, 42, 8], (P) => {
  const n = poly(cr([[-36, 0], [-37, -34], [-22, -58], [0, -63], [22, -58], [37, -34], [36, 0]], false, 8));
  P.add(n, lin(0, -62, 0, 0, [[0, '#945c6c'], [1, '#c88878']]), true, { lw: 1.9 });
  P.stroke(cr([[-35, -2], [-35, -34], [-21, -56], [0, -61]], false, 8), rgba('#ffe0b8', 0.6), 2.4);
  const jar = (x, y, c, h) => {
    const g = poly(cr([[x - 8, y], [x - 8.4, y - h + 5], [x - 5, y - h], [x + 5, y - h], [x + 8.4, y - h + 5], [x + 8, y]], true, 4));
    P.add(g, lin(x - 8, 0, x + 8, 0, [[0, mixHex(c[1], c[0], 0.5)], [0.5, c[1]], [1, c[2]]]), true, { lw: 1.3 });
    for (const [u, v] of [[-2, -6], [3, -11]]) P.detail(ell(x + u, y + v, 4.6, 4), rgba(c[2], 0.5), { clip: g, blur: 0.6 });
    P.band(g, [[x - 5.4, y - 3], [x - 5.4, y - h + 4]], 2, rgba('#ffffff', 0.7));
    P.add(poly(cr([[x - 7, y - h + 2], [x - 6, y - h - 3], [x + 6, y - h - 3], [x + 7, y - h + 2]], true, 3)), CLOTH[1][1], true, { lw: 1.1 });
  };
  jar(-20, -27, VEG.beet, 20);
  jar(0, -27, VEG.onion, 25);
  jar(20, -27, CLOVER, 20);
  plank(P, -37, -27, 74, 5, 4, { lw: 1.2, nails: false });
  jar(-22, 0, VEG.carrot, 21);
  jar(-2, 0, CLOVER, 17);
  jar(18, 0, VEG.radish, 21);
  plank(P, -42, 0, 84, 6, 5, { lw: 1.4 });
}, { out: OWN, lw: 1.9 });
// a hatch: the shaft's light, its frame, and its two doors thrown back
export const HATCH = 21;
export const shaft = (h) => piece(`ch:shaft:${h}`, [-HATCH - 8, -4, HATCH + 8, h + 16], (P) => {
  P.detail(rect(-HATCH, -2, HATCH * 2, h + 16), lin(0, 0, 0, h, [[0, '#a87078'], [0.5, '#b87c7c'], [1, '#b47880']]));
  for (const s of [-1, 1]) {
    plank(P, s * HATCH - (s > 0 ? 0 : 7), 0, 7, h + 10, 5 + s, { tone: 0.1, nails: false });
    P.detail(rect(s > 0 ? HATCH - 7 : -HATCH, 0, 7, h + 14), lin(s > 0 ? HATCH - 7 : -HATCH, 0, s > 0 ? HATCH : -HATCH + 7, 0, s > 0 ? [[0, rgba('#7c4860', 0)], [1, rgba('#7c4860', 0.5)]] : [[0, rgba('#7c4860', 0.5)], [1, rgba('#7c4860', 0)]]));
  }
}, { out: OWN, lw: 1.4 });
export const hatchDoors = () => piece('ch:hatch', [-HATCH - 40, -44, HATCH + 40, 5], (P) => {
  for (const s of [-1, 1]) {
    const q = (u, v) => [s * (HATCH + 2 + u * 27), 1 - u * 33 + v * 4];
    const d = poly([q(0, 0), q(1, 0), [q(1, 0)[0] + s * 6, q(1, 0)[1] + 3], [q(0, 0)[0] + s * 9, 2]]);
    P.add(d, lin(s * HATCH, 0, s * (HATCH + 34), 0, [[0, WOOD[2]], [1, WOOD[1]]]), true, { lw: 1.6 });
    P.stroke([[s * (HATCH + 5), 0], [s * (HATCH + 31), -31]], rgba(WOOD[0], 0.8), 1.4, { clip: d });
    P.detail(ell(s * (HATCH + 24), -20, 3, 3.6), 'rgba(0,0,0,0)', { stroke: IRON[3], slw: 1.8 });
  }
  plank(P, -HATCH - 6, -3, 9, 7, 2, { nails: false, lw: 1.3 });
  plank(P, HATCH - 3, -3, 9, 7, 6, { nails: false, lw: 1.3 });
}, { out: OWN, lw: 1.6 });
export const ladder = (h, w = 11) => piece(`ch:ladder:${h}:${w}`, [-w - 5, -14, w + 5, h + 3], (P) => {
  for (let y = 8; y < h - 4; y += 15) P.add(poly(cr([[-w, y - 2], [0, y - 1.4 + hash(y) * 1.6], [w, y - 2 + hash(y + 2) * 2], [w, y + 2.6], [0, y + 3], [-w, y + 2.6]], true, 3)), lin(0, y - 2, 0, y + 3, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.3 });
  for (const s of [-1, 1]) {
    plank(P, s * w - 2.6, -11, 5.2, h + 11, 4 + s, { nails: false, lw: 1.4 });
    for (let y = 8; y < h - 4; y += 30) P.add(rect(s * w - 3.6, y - 3, 7.2, 5), '#fce4b0', true, { lw: 1 });
  }
}, { out: OWN, lw: 1.4 });

// ---------- the pond ----------
export const water = (L, key) => {
  const Q = L.POND;
  return piece(`ch:water:${key}`, [Q.x1 - 12, Q.water - 16, Q.x2 + 12, Q.water + 150], (P) => {
    const b = poly(bed(Q));
    P.detail(b, lin(0, Q.water, 0, Q.water + 146, [[0, '#c4f8e8'], [0.16, '#8ce4e0'], [0.55, '#54b8cc'], [1, '#4488b4']]));
    const mid = (Q.x1 + Q.x2) / 2;
    for (let k = 0; k < 5; k++) {
      const x = Q.x1 + 30 + k * 46;
      P.detail(poly([[x, Q.water], [x + 16 + 8 * hash(k), Q.water], [x - 10 + 8 * k, Q.water + 130], [x - 44 + 8 * k, Q.water + 130]]), lin(0, Q.water, 0, Q.water + 130, [[0, rgba('#f8fff0', 0.5)], [1, rgba('#f8fff0', 0)]]), { clip: b, blur: 3 });
    }
    // mud and round stones on the bed
    P.detail(poly(cr([[Q.x1 - 4, Q.water + 90], [Q.x1 + 50, Q.water + 112], [mid, Q.water + 128], [Q.x2 - 50, Q.water + 104], [Q.x2 + 4, Q.water + 84], [Q.x2 + 4, Q.water + 170], [Q.x1 - 4, Q.water + 170]], true, 8)), lin(0, Q.water + 90, 0, Q.water + 146, [[0, '#8cb4b4'], [1, '#6484a4']]), { clip: b });
    for (let k = 0; k < 8; k++) {
      const x = Q.x1 + 40 + (Q.x2 - Q.x1 - 80) * hash(k * 3.3);
      const y = Q.water + 112 + 20 * hash(k) - Math.abs(x - mid) * 0.12;
      const r = 8 + 8 * hash(k + 5);
      P.add(poly(cr([[x - r, y + 2], [x - r * 0.5, y - r * 0.6], [x + r * 0.6, y - r * 0.6], [x + r, y + 2], [x, y + r * 0.5]], true, 5)), lin(0, y - r, 0, y + r, [[0, '#d4f0e0'], [1, '#80a8b4']]), true, { lw: 1.2, clip: b, lineClip: b });
    }
  }, { out: OWN, lw: 1 });
};
export const weed = (h, n) => piece(`ch:weed:${h}:${n}`, [-18, -h - 6, 18, 4], (P) => {
  for (const [a, l] of [[-0.18, 0.7], [0.2, 0.8], [0, 1]]) {
    const line = cr([[0, 3], [Math.sin(a) * h * 0.3 + 4, -h * l * 0.4], [Math.sin(a) * h * l - 4, -h * l * 0.75], [Math.sin(a) * h * l, -h * l]], false, 6);
    P.add(poly(ribbon(line, (u) => 6 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.86)), { n: 1 })), lin(0, -h, 0, 0, [[0, '#ccf4a4'], [1, '#54a894']]), true, { lw: 1.3 });
  }
}, { out: OWN, lw: 1.3 });
// the carp as big as a door: old, fat and patched with gold
const KOI = ['#fffcec', '#ffe4a8', '#ffb468', '#ec8050', '#b05c54'];
export const carp = () => piece('ch:carp', [-56, -31, 48, 30], (P) => {
  const add = (pts, f, o = {}) => P.add(poly(cr(pts, true, 7)), f, true, { lw: 1.9, ...o });
  add([[-4, -15], [-16, -29], [6, -29], [18, -17]], lin(0, -29, 0, -14, [[0, KOI[2]], [1, KOI[3]]]));
  const body = add([[46, 2], [38, -9], [18, -18], [-8, -18], [-30, -8], [-42, -2], [-42, 4], [-30, 9], [-8, 20], [18, 21], [37, 13]], lin(0, -18, 0, 21, [[0, KOI[2]], [0.45, KOI[1]], [1, KOI[0]]]));
  for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) {
    const [x, y] = [-26 + k * 10 + (j % 2) * 5, -8 + j * 8];
    P.stroke(cr([[x + 2, y - 4.4], [x - 3, y], [x + 2, y + 4.4]], false, 4), rgba(KOI[3], 0.36), 1.5, { clip: body });
  }
  for (const [x, y, rx, ry] of [[-14, -12, 13, 8], [10, -14, 9, 5], [-34, 1, 8, 7]]) P.detail(ell(x, y, rx, ry, 0.2), rgba('#ff9860', 0.8), { clip: body });
  const head = poly(cr([[46, 2], [38, -9], [24, -16], [20, 2], [26, 17], [37, 13]], true, 7));
  P.detail(head, lin(0, -16, 0, 17, [[0, KOI[1]], [1, KOI[0]]]), { clip: body });
  P.stroke(cr([[24, -15], [19, 0], [26, 16]], false, 6), rgba(KOI[3], 0.8), 1.6, { clip: body });
  P.add(ell(33, -3, 4.4, 4.6), '#fffdf0', true, { lw: 1.2 });
  P.detail(ell(34, -2.6, 2.8, 3.1), '#5c3c54');
  P.detail(ell(35, -4, 1, 1), '#ffffff');
  P.stroke(cr([[28, -2], [29, -8], [34, -9.4]], false, 5), rgba(KOI[3], 0.7), 1.5);
  P.stroke(cr([[45.6, 4], [42, 7], [38, 7]], false, 5), KOI[4], 1.6);
  for (const [dx, l] of [[41, 13], [44, 10]]) P.stroke(cr([[dx, 8], [dx + 3, 8 + l * 0.5], [dx - 1, 8 + l]], false, 6), KOI[4], 1.5);
  add([[12, 10], [2, 14], [-6, 26], [8, 25], [18, 17]], lin(0, 10, 0, 26, [[0, KOI[1]], [1, KOI[2]]]));
}, { out: OWN, lw: 1.9 });
export const carpTail = () => piece('ch:carptail', [-32, -24, 6, 24], (P) => {
  const t = P.add(poly(cr([[4, -4], [-12, -8], [-28, -22], [-25, -4], [-20, 0], [-25, 6], [-28, 21], [-11, 9], [4, 5]], true, 7)), lin(-28, 0, 4, 0, [[0, KOI[1]], [1, KOI[2]]]), true, { lw: 1.9 });
  for (const y of [-14, -7, 7, 14]) P.stroke([[-4, y * 0.2], [-25, y]], rgba(KOI[3], 0.6), 1.2, { clip: t });
}, { out: OWN, lw: 1.9 });
// and coming at you, as it turns round
export const carpFront = () => piece('ch:carpfront', [-24, -30, 24, 34], (P) => {
  P.add(poly(cr([[-3, -18], [0, -29], [3, -18]], true, 5)), KOI[2], true, { lw: 1.7 });
  for (const s of [-1, 1]) P.add(poly(cr([[s * 12, 9], [s * 23, 16], [s * 20, 25], [s * 10, 17]], true, 6)), KOI[2], true, { lw: 1.7 });
  const f = P.add(poly(cr([[0, -19], [12, -15], [17, 0], [14, 15], [0, 22], [-14, 15], [-17, 0], [-12, -15]], true, 7)), lin(0, -19, 0, 22, [[0, KOI[2]], [0.4, KOI[1]], [1, KOI[0]]]), true, { lw: 1.9 });
  P.detail(ell(0, -15, 8, 5), '#ff9860', { clip: f });
  for (const s of [-1, 1]) {
    P.add(ell(s * 11.5, -2, 3.2, 4.4), '#fffdf0', true, { lw: 1.2 });
    P.detail(ell(s * 11.7, -1.6, 2, 3), '#5c3c54');
    P.stroke(cr([[s * 6, 10], [s * 9, 18], [s * 6, 25]], false, 6), KOI[4], 1.5);
  }
  P.add(ell(0, 8, 5, 3), KOI[3], true, { lw: 1.4 });
}, { out: OWN, lw: 1.9 });
// the plank bridge over it, `w` long from 0, its legs going down into the water
export const bridge = (w, d) => piece(`ch:bridge:${w}:${d}`, [-14, -6, w + 14, d + 92], (P) => {
  for (const u of [0.14, 0.38, 0.62, 0.86]) {
    const x = w * u;
    P.add(poly([[x - 5, 6], [x + 5, 6], [x + 5, d + 1], [x - 5, d + 1]]), lin(x - 5, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.5 });
    // under the water it only goes fainter, down into the deep
    P.detail(poly([[x - 5, d], [x + 5, d], [x + 4, d + 88], [x - 4, d + 88]]), lin(0, d, 0, d + 88, [[0, rgba('#7aa89c', 0.85)], [0.4, rgba('#68a4a8', 0.5)], [1, rgba('#5ca4b8', 0)]]));
    P.detail(poly([[x - 5, d], [x - 2.4, d], [x - 2, d + 70], [x - 4, d + 70]]), lin(0, d, 0, d + 70, [[0, rgba('#d8f4d8', 0.6)], [1, rgba('#c8f0e8', 0)]]));
    P.stroke([[x - 6, d + 1], [x + 6, d + 1]], rgba('#e8fff0', 0.8), 1.6);
  }
  plank(P, -12, 5, w + 24, 5, 9, { tone: 0.24, nails: false });
  const n = Math.round((w + 20) / 21);
  for (let k = 0; k < n; k++) plank(P, -10 + (k * (w + 20)) / n + 0.5, -1.5 + hash(k) * 0.8, (w + 20) / n - 1.2, 7.4, k + 20, { lw: 1.3 });
}, { out: OWN, lw: 1.4 });
export const jetty = (w) => piece(`ch:jetty:${w}`, [-6, -6, w + 6, 12], (P) => {
  for (const x of [10, w - 16]) plank(P, x, 4, 7, 7, x, { nails: false, tone: 0.2 });
  for (let k = 0; k < 4; k++) plank(P, (k * w) / 4 + 0.6, -1, w / 4 - 1.2, 6.4, k + 40, { C: OLDWOOD, lw: 1.3 });
}, { out: OWN, lw: 1.4 });

// ---------- what grows on the field ----------
export const tuft = (n) => {
  const pc = piece(`ch:tuft:${n}`, [-28, -42, 28, 6], (P) => {
    const blade = (x, h, lean, w = 4) => P.add(poly(ribbon(cr([[x, 3], [x + lean * 0.35, -h * 0.55], [x + lean, -h]], false, 5), (u) => w * (1 - u) ** 0.7 + 0.3)), lin(0, -h, 0, 0, [[0, CLOVER[0]], [0.6, CLOVER[1]], [1, CLOVER[2]]]), true, { lw: 1.2 });
    for (let k = 0; k < 4; k++) blade(-9 + k * 6, 7 + 7 * hash(n * 7 + k), (hash(n + k * 3) - 0.5) * 8);
    // each leaf on its own stem, with air between them, or it's broccoli
    const flower = n % 2 === 0;
    [[-14, 13], [1, flower ? 31 : 24], [15, 15]].forEach(([x, h0], k) => {
      const h = h0 + 4 * (hash(n + k * 5) - 0.5);
      const x1 = x + 4 * (hash(n * 3 + k) - 0.5);
      P.add(poly(ribbon(cr([[x * 0.3, 3], [x1 * 0.8, -h * 0.6], [x1, -h]], false, 5), () => 2.2, { n: 1 })), CLOVER[2], true, { lw: 1.1 });
      if (flower && k === 1) cloverHead(P, x1, -h, 7.6, n % 4 ? undefined : ['#ffffff', '#fff6e4', '#f0dcc4', '#c8a890']);
      else trefoil(P, x1, -h - 2, 9.6, -Math.PI / 2 + (hash(n + k) - 0.5) * 0.5, { lw: 1.2 });
    });
  }, { ...SOFT, lw: 1.3 });
  pc.plant = false;
  return pc;
};
// seedlings and straw for the strawberry bed
export const berryBed = () => piece('ch:berries', [-46, -22, 46, 6], (P) => {
  for (let k = 0; k < 13; k++) lock(P, -44 + 5.6 * k, -2 + 2 * hash(k + 4), (hash(k + 2) - 0.5) * 0.7, 20, 6, 0.5 + 0.4 * hash(k * 2), { line: true, lw: 1.1 });
  for (let k = 0; k < 6; k++) {
    const x = -35 + k * 14;
    for (const [a, r] of [[-0.8, 8], [0.8, 8], [0, 9]]) P.add(poly(cr([[x, 1], [x + Math.sin(a) * 4 - 4, -r], [x + Math.sin(a) * 11, -r * 1.5], [x + Math.sin(a) * 6 + 4, -r * 0.7]], true, 5)), lin(0, -14, 0, 0, [[0, CLOVER[1]], [1, CLOVER[3]]]), true, { lw: 1.1 });
  }
}, { out: OWN, lw: 1.1 });
export const berry = () => piece('ch:berry', [-6, -3, 6, 11], (P) => {
  const b = P.add(poly(cr([[-4.4, 1], [0, -0.6], [4.4, 1], [3.8, 5.4], [0, 9], [-3.8, 5.4]], true, 6)), lin(-4, 0, 4, 0, [[0, '#ff9c8c'], [1, '#ec4c5c']]), true, { lw: 1.2 });
  for (const [x, y] of [[-2, 3], [1.6, 3.4], [-0.4, 6]]) P.detail(ell(x, y, 0.6, 0.9), '#ffe890', { clip: b });
  P.add(poly(cr([[-4, 0.6], [0, -2.4], [4, 0.6], [0, 1.6]], true, 4)), CLOVER[2], true, { lw: 0.9 });
}, { out: OWN, lw: 1.2 });
