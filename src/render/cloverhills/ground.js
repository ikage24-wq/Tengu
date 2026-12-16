// The earth of Clover Hills, cut open like a cake: turf thick with clover, soil with a farm's lost things in it, the
// cellar dug under the field with the roots of its crops coming through the roof, and the pond under its plank bridge.
import { piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp } from '../bossart/kit.js';
import { hash, rect, plank, root, rootLong, sprout, straw, trefoil, cloverHead, CLOVER, SOIL, WOOD, OLDWOOD, IRON, VEG, CLOTH } from './paint.js';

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
    P.add(solid, lin(0, 940, 0, floor, [[0, SOIL[1]], [0.16, SOIL[1]], [0.4, SOIL[2]], [0.75, SOIL[3]], [1, SOIL[4]]]), false, { rule: 'evenodd' });
    // (everything in the soil is clipped to it: the painter's clip is nonzero, so it is drawn and the hollows cut out after)
    const soil = [];
    for (let k = 0; k < 4; k++) {
      const d = 46 + k * 78;
      const l = turfLine((x) => lerp(gy(x), 980, 0.4 + 0.2 * k) + d + Math.sin(x * 0.012 + k * 2) * 11 + Math.sin(x * 0.04 + k) * 4, a, b, 14);
      soil.push(() => P.detail(poly(ribbon(l, () => 15 - k * 2, { n: 1 })), rgba(k % 2 ? '#d88c58' : '#3c1c34', 0.2)));
      soil.push(() => P.stroke(l.map(([x, y]) => [x, y - 7 + k]), rgba('#f8b878', 0.18), 1.4));
    }
    for (const f of soil) f();
    const free = (x, y, r) => {
      if (y < gy(x) + 26 + r || y > floor) return false;
      if (C && x > C.x0 - r - 5 && x < C.x1 + r + 5 && y > C.top - r - 14 && y < C.floor + r + 6) return false;
      if (Q && x > Q.x1 - r - 6 && x < Q.x2 + r + 6 && y < Q.water + 150 + r) return false;
      return true;
    };
    for (let k = 0; k < 46; k++) {
      const x = a + (b - a) * hash(n * 31 + k);
      const y = top + 34 + (floor - top) * hash(n * 17 + k * 3) ** 1.2;
      const r = 2 + 8 * hash(n + k * 7) ** 3;
      // (none across the edge of this strip: the next strip has its own stones, so it would show half of one)
      if (x - r * 1.3 - 2 < x0 || x + r * 1.3 + 2 > x1 || !free(x, y, r)) continue;
      const s = poly(cr([[x - r * 1.3, y + r * 0.3], [x - r * 0.6, y - r * 0.8], [x + r * 0.5, y - r * 0.9], [x + r * 1.3, y], [x + r * 0.5, y + r * 0.8], [x - r * 0.7, y + r * 0.8]], true, 5));
      P.add(s, lin(0, y - r, 0, y + r, [[0, '#e8b48c'], [0.5, '#b07860'], [1, '#744850']]), r > 4, { lw: 1.1, lc: SOIL[4], alpha: r > 4 ? 1 : 0.6 });
      P.detail(ell(x - r * 0.4, y - r * 0.4, r * 0.4, r * 0.2, -0.3), rgba('#ffe8c8', 0.6));
    }
    // what a farm loses: a spoon, a horseshoe, a button, one boot
    const lost = [(x, y) => {
      P.stroke(cr([[x - 9, y + 6], [x - 10, y - 5], [x, y - 12], [x + 10, y - 5], [x + 9, y + 6]], false, 8), IRON[4], 6.4);
      P.stroke(cr([[x - 9, y + 6], [x - 10, y - 5], [x, y - 12], [x + 10, y - 5], [x + 9, y + 6]], false, 8), IRON[1], 4);
      for (const [u, v] of [[-9.6, 1], [-7, -8], [7, -8], [9.6, 1]]) P.detail(ell(x + u, y + v, 0.9, 0.9), IRON[4]);
    }, (x, y) => {
      P.stroke([[x - 12, y + 8], [x + 4, y - 4]], IRON[4], 4.6);
      P.stroke([[x - 12, y + 8], [x + 4, y - 4]], IRON[0], 2.4);
      P.add(ell(x + 10, y - 8, 7.4, 5, -0.6), lin(x, y - 12, x + 12, y, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.3, lc: IRON[4] });
    }, (x, y) => {
      P.add(ell(x, y, 8, 8), CLOTH[2][1], true, { lw: 1.4, lc: CLOTH[2][4] });
      P.stroke(cr([[x - 4, y - 4], [x, y - 5.6], [x + 4, y - 4]], false, 4), CLOTH[2][0], 1.2);
      for (const [u, v] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) P.detail(ell(x + u, y + v, 1.1, 1.1), CLOTH[2][4]);
    }];
    const lx = lerp(x0 + 40, x1 - 40, hash(n * 5.1));
    const ly = gy(lx) + 64 + 30 * hash(n * 2.2);
    if (free(lx, ly, 16)) lost[((n % 3) + 3) % 3](lx, ly);
    // the turf, thick as a mattress, its roots feathering down into the soil
    const under = line.map(([x, y]) => [x, y + 15 + 4 * Math.sin(x * 0.07) + 5 * hash(Math.round(x / 8) * 1.9)]);
    for (let k = 0; k < (b - a) / 7; k++) {
      const x = a + k * 7 + 4 * hash(k + n * 9);
      const y = gy(x) + 13;
      P.stroke(cr([[x, y], [x + 2 * (hash(k) - 0.5), y + 5], [x + 5 * (hash(k + 2) - 0.5), y + 8 + 9 * hash(k * 1.7 + n)]], false, 4), k % 2 ? CLOVER[3] : '#8c6c48', 1.3);
    }
    const turf = poly([...line, ...cr(under, false, 3).reverse()]);
    P.add(turf, rgba(CLOVER[3], 1), false);
    P.detail(poly([...line, ...line.map(([x, y]) => [x, y + 9 + 2.6 * Math.sin(x * 0.16) + 2 * Math.sin(x * 0.07 + 1)]).reverse()]), CLOVER[2], { clip: turf });
    P.detail(poly([...line, ...line.map(([x, y]) => [x, y + 4.4 + 1.6 * Math.sin(x * 0.23)]).reverse()]), CLOVER[1], { clip: turf });
    P.stroke(line.map(([x, y]) => [x, y + 0.8]), CLOVER[0], 1.8, { clip: turf });
    // clover leaves pressed all along its edge
    for (let k = 0; k < (b - a) / 15; k++) {
      const x = a + k * 15 + 8 * hash(k * 2.3 + n);
      trefoil(P, x, gy(x) + 8 + 5 * hash(k + n * 4), 4.2 + 2 * hash(k + 8), hash(k * 3.1) * 2, { lw: 0.7 });
    }
    P.stroke(line.map(([x, y]) => [x, y - 0.4]), CLOVER[4], 1.5);
    // the hollows, cut out again, with a lip of light soil round them
    if (hole || pool) {
      for (const h of [hole, pool]) {
        if (!h) continue;
        P.detail(h, '#000', { comp: 'destination-out' });
        P.items.push({ path: h, line: false, strokeOnly: SOIL[4], slw: 4.5, comp: 'source-atop' });
      }
      if (C) P.stroke(turfLine((x) => C.top + wave(x) - 5, Math.max(a, C.x0 + 4), Math.min(b, C.x1 - 4), 12), rgba('#e09868', 0.35), 2);
    }
    // the cellar's floor: trodden clay with straw on it
    if (C) {
      const [f0, f1] = [Math.max(a, C.x0 + 4), Math.min(b, C.x1 - 4)];
      P.detail(rect(f0, C.floor, f1 - f0, 8), lin(0, C.floor, 0, C.floor + 8, [[0, '#f0b078'], [0.3, '#c87c54'], [1, rgba('#965040', 0)]]));
      P.stroke([[f0, C.floor], [f1, C.floor]], '#ffd09c', 1.4);
      for (let k = 0; k < (f1 - f0 - 22) / 16; k++) straw(P, f0 + k * 16 + 12 * hash(k + n), C.floor + 1 + 5 * hash(k * 3 + n), (hash(k + 4) - 0.5) * 0.7, 9, 0.3 + 0.5 * hash(k), { w: 1.2 });
    }
  }, { out: SOIL[4], lw: 1 });
};

// ---------- the cellar ----------
// one chunk of its back wall
export const wall = (n, x0, x1, L, key) => piece(`ch:wall:${key}:${n}`, [x0, L.CELLAR.top - 14, x1, L.CELLAR.floor + 4], (P) => {
  const C = L.CELLAR;
  const [a, b] = [x0 - 12, x1 + 12];
  const r = rect(a, C.top - 20, b - a, C.floor - C.top + 30);
  P.detail(r, lin(0, C.top, 0, C.floor, [[0, '#4c2444'], [0.3, '#78384c'], [0.68, '#a8584c'], [1, '#c07450']]));
  for (let k = 0; k < 6; k++) {
    const y = C.top + 30 + k * 44;
    const l = turfLine((x) => y + Math.sin(x * 0.011 + k * 1.7) * 12 + Math.sin(x * 0.033 + k) * 4, a, b, 14);
    P.detail(poly(ribbon(l, (u) => 12 + 6 * Math.sin((a + u * (b - a)) * 0.024 + k), { n: 1 })), rgba(k % 2 ? '#5c2848' : '#e08c5c', 0.2), { clip: r });
    P.stroke(l.map(([x, yy]) => [x, yy - 7]), rgba('#f8b080', 0.13), 1.2, { clip: r });
  }
  // spade marks: short scoops, each with its lit lower lip
  // (everything is counted along the whole wall, so what crosses a join is drawn on both sides of it)
  const along = (step, fn) => {
    for (let q = Math.floor((x0 - 40) / step); q * step < x1 + 40; q++) fn(q, (q + hash(q * 1.37 + step)) * step);
  };
  along(9, (q, x) => {
    const y = C.top + 24 + (C.floor - C.top - 40) * hash(q * 7.7 + 2.3);
    const w = 7 + 10 * hash(q * 3.1);
    P.stroke(cr([[x - w, y - 2], [x, y + 3], [x + w, y - 2]], false, 5), rgba('#401c3c', 0.3), 3);
    P.stroke(cr([[x - w * 0.8, y + 1.4], [x, y + 5], [x + w * 0.8, y + 1.4]], false, 5), rgba('#f8b484', 0.26), 1.4);
  });
  // pale stones and a curled shell from when all this was sea
  along(40, (q, x) => {
    const y = C.top + 50 + (C.floor - C.top - 80) * hash(q * 9.3);
    const s = 4 + 7 * hash(q * 2.9);
    if (((q % 9) + 9) % 9 === 4) {
      P.add(ell(x, y, s * 1.3, s * 1.2), rad(x - 3, y - 3, s * 1.6, [[0, '#f8d4b0'], [1, '#b07468']]), true, { lw: 1.2, lc: '#5c2c40' });
      const l = [];
      for (let j = 0; j < 22; j++) l.push([x + Math.cos(j * 0.6) * s * (1.2 - j * 0.05), y + Math.sin(j * 0.6) * s * (1.1 - j * 0.046)]);
      P.stroke(cr(l, false, 3), rgba('#7c4450', 0.8), 1.2);
    } else P.add(poly(cr([[x - s, y + 1], [x - s * 0.4, y - s * 0.7], [x + s * 0.6, y - s * 0.6], [x + s, y + 1], [x, y + s * 0.7]], true, 5)), lin(0, y - s, 0, y + s, [[0, '#dca080'], [1, '#8c5054']]), true, { lw: 1.1, lc: rgba('#5c2c40', 1) });
  });
}, { out: '#5c2c40', lw: 1 });
// fine roots feeling their way down out of the cellar's roof, hung from (0, 0)
export const rootlet = (n) => piece(`ch:rootlet:${n}`, [-16, -6, 16, 74], (P) => {
  const l = [30, 62, 44, 24, 54][n];
  P.add(poly(ribbon(cr([[0, -4], [5 * (hash(n) - 0.5), l * 0.5], [14 * (hash(n + 1) - 0.5), l]], false, 6), (u) => 2.8 * (1 - u) + 0.5)), '#e8b890', true, { lw: 0.9, lc: '#5c2c40' });
  if (l > 40) P.add(poly(ribbon(cr([[0, l * 0.4], [7 * (n % 2 ? 1 : -1), l * 0.56], [9 * (n % 2 ? 1 : -1), l * 0.76]], false, 5), (u) => 1.9 * (1 - u) + 0.4)), '#dca47c', true, { lw: 0.8, lc: '#5c2c40' });
}, { out: '#5c2c40', lw: 1 });
// the turf's own roots, loose under its edge
export const turfRoot = (n) => piece(`ch:turfroot:${n}`, [-14, -4, 14, 38], (P) => {
  for (let k = 0; k < 3; k++) {
    const x = -7 + k * 7;
    const l = 15 + 17 * hash(n * 3 + k);
    P.stroke(cr([[x, -2], [x + 5 * (hash(n + k) - 0.5), l * 0.5], [x + 12 * (hash(n + k * 2) - 0.5), l]], false, 5), k === 1 ? '#b87c58' : CLOVER[3], 1.8);
  }
}, { out: CLOVER[4], lw: 0 });
// a root hanging through the roof, and its little top in the field above
export const crop = (veg, r) => piece(`ch:root:${veg}:${r}`, [-r * 1.5 - 8, -8, r * 1.5 + 8, rootLong(veg, r) + 10], (P) => root(P, veg, r), { lw: 2.4 });
export const top = (veg, h) => piece(`ch:top:${veg}:${h}`, [-h - 6, -h - 10, h + 6, 5], (P) => {
  P.add(poly(cr([[-12, 4], [-8, -2], [0, -4], [8, -2], [12, 4]], true, 5)), lin(0, -4, 0, 4, [[0, SOIL[0]], [1, SOIL[2]]]), true, { lw: 1.3, lc: SOIL[4] });
  if (veg === 'turnip' || veg === 'beet') P.add(poly(cr([[-7, 1], [-6, -5], [0, -7], [6, -5], [7, 1]], true, 5)), VEG[veg][2], true, { lw: 1.2, lc: VEG[veg][4] });
  if (veg === 'carrot' || veg === 'daikon') P.add(poly(cr([[-5, 1], [-4.6, -5], [0, -7], [4.6, -5], [5, 1]], true, 5)), VEG[veg][1], true, { lw: 1.2, lc: VEG[veg][4] });
  sprout(P, veg, h);
}, { out: CLOVER[4], lw: 1.2 });
// a timber holding the roof up
export const prop = (h) => piece(`ch:prop:${h}`, [-34, -h - 6, 34, 4], (P) => {
  for (const s of [-1, 1]) P.add(poly(ribbon([[s * 6, -h + 46], [s * 26, -h + 10]], () => 8, { n: 2, caps: false })), WOOD[3], true, { lw: 1.6, lc: WOOD[4] });
  plank(P, -8, -h + 6, 16, h - 6, 3, { tone: 0.14 });
  plank(P, -32, -h - 2, 64, 11, 8, { tone: 0.05 });
  P.add(poly(cr([[-13, 3], [-11, -6], [11, -6], [13, 3]], true, 3)), lin(0, -6, 0, 3, [[0, '#d09078'], [1, '#7c4850']]), true, { lw: 1.4, lc: SOIL[4] });
}, { out: WOOD[4], lw: 1.6 });
// a hole in the wall for jars, each pickled in its own colour
export const niche = () => piece('ch:niche', [-42, -66, 42, 8], (P) => {
  const n = poly(cr([[-36, 0], [-37, -34], [-22, -58], [0, -63], [22, -58], [37, -34], [36, 0]], false, 8));
  P.add(n, lin(0, -62, 0, 0, [[0, '#30142c'], [1, '#6c2c40']]), true, { lw: 2.4, lc: '#4c2038' });
  P.stroke(cr([[-35, -2], [-35, -34], [-21, -56], [0, -61]], false, 8), rgba('#f8b484', 0.4), 1.8);
  const jar = (x, y, c, h) => {
    const g = poly(cr([[x - 8, y], [x - 8.4, y - h + 5], [x - 5, y - h], [x + 5, y - h], [x + 8.4, y - h + 5], [x + 8, y]], true, 4));
    P.add(g, lin(x - 8, 0, x + 8, 0, [[0, mixHex(c[1], c[0], 0.5)], [0.5, c[1]], [1, c[2]]]), true, { lw: 1.3, lc: c[4] });
    for (let k = 0; k < 4; k++) P.detail(ell(x - 4 + (k % 2) * 7, y - 5 - k * 4, 3.4, 2.8), rgba(c[2], 0.6), { clip: g });
    P.band(g, [[x - 5.4, y - 3], [x - 5.4, y - h + 4]], 2, rgba('#ffffff', 0.7));
    P.add(poly(cr([[x - 7, y - h + 2], [x - 6, y - h - 3], [x + 6, y - h - 3], [x + 7, y - h + 2]], true, 3)), CLOTH[1][1], true, { lw: 1.1, lc: CLOTH[1][4] });
  };
  jar(-20, -27, VEG.beet, 20);
  jar(0, -27, VEG.onion, 25);
  jar(20, -27, CLOVER, 20);
  plank(P, -37, -27, 74, 5, 4, { lw: 1.2, nails: false });
  jar(-22, 0, VEG.carrot, 21);
  jar(-2, 0, CLOVER, 17);
  jar(18, 0, VEG.radish, 21);
  plank(P, -42, 0, 84, 6, 5, { lw: 1.4 });
}, { out: '#4c2038', lw: 2 });
// a hatch: the shaft's light, its frame, and its two doors thrown back
export const HATCH = 21;
export const shaft = (h) => piece(`ch:shaft:${h}`, [-HATCH - 8, -4, HATCH + 8, h + 16], (P) => {
  P.detail(rect(-HATCH, -2, HATCH * 2, h + 16), lin(0, 0, 0, h, [[0, '#4c2444'], [0.5, '#7c3c4c'], [1, '#78384c']]));
  for (const s of [-1, 1]) {
    plank(P, s * HATCH - (s > 0 ? 0 : 7), 0, 7, h + 10, 5 + s, { tone: 0.1, nails: false });
    P.detail(rect(s > 0 ? HATCH - 7 : -HATCH, 0, 7, h + 14), lin(s > 0 ? HATCH - 7 : -HATCH, 0, s > 0 ? HATCH : -HATCH + 7, 0, s > 0 ? [[0, rgba('#240c28', 0)], [1, rgba('#240c28', 0.5)]] : [[0, rgba('#240c28', 0.5)], [1, rgba('#240c28', 0)]]));
  }
}, { out: SOIL[4], lw: 1.4 });
export const hatchDoors = () => piece('ch:hatch', [-HATCH - 40, -44, HATCH + 40, 5], (P) => {
  for (const s of [-1, 1]) {
    const q = (u, v) => [s * (HATCH + 2 + u * 27), 1 - u * 33 + v * 4];
    const d = poly([q(0, 0), q(1, 0), [q(1, 0)[0] + s * 6, q(1, 0)[1] + 3], [q(0, 0)[0] + s * 9, 2]]);
    P.add(d, lin(s * HATCH, 0, s * (HATCH + 34), 0, [[0, WOOD[2]], [1, WOOD[1]]]), true, { lw: 1.6, lc: WOOD[4] });
    P.stroke([[s * (HATCH + 5), 0], [s * (HATCH + 31), -31]], rgba(WOOD[0], 0.8), 1.4, { clip: d });
    P.detail(ell(s * (HATCH + 24), -20, 3, 3.6), 'rgba(0,0,0,0)', { stroke: IRON[4], slw: 1.8 });
  }
  plank(P, -HATCH - 6, -3, 9, 7, 2, { nails: false, lw: 1.3 });
  plank(P, HATCH - 3, -3, 9, 7, 6, { nails: false, lw: 1.3 });
}, { out: WOOD[4], lw: 1.6 });
export const ladder = (h, w = 11) => piece(`ch:ladder:${h}:${w}`, [-w - 5, -14, w + 5, h + 3], (P) => {
  for (let y = 8; y < h - 4; y += 15) P.add(poly(cr([[-w, y - 2], [0, y - 1.4 + hash(y) * 1.6], [w, y - 2 + hash(y + 2) * 2], [w, y + 2.6], [0, y + 3], [-w, y + 2.6]], true, 3)), lin(0, y - 2, 0, y + 3, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.3, lc: WOOD[4] });
  for (const s of [-1, 1]) {
    plank(P, s * w - 2.6, -11, 5.2, h + 11, 4 + s, { nails: false, lw: 1.4 });
    for (let y = 8; y < h - 4; y += 30) P.add(rect(s * w - 3.6, y - 3, 7.2, 5), '#f0d090', true, { lw: 1, lc: WOOD[4] });
  }
}, { out: WOOD[4], lw: 1.4 });

// ---------- the pond ----------
export const water = (L, key) => {
  const Q = L.POND;
  return piece(`ch:water:${key}`, [Q.x1 - 12, Q.water - 16, Q.x2 + 12, Q.water + 150], (P) => {
    const b = poly(bed(Q));
    P.detail(b, lin(0, Q.water, 0, Q.water + 146, [[0, '#8cecd8'], [0.2, '#48c4cc'], [0.6, '#2484ac'], [1, '#1c4c84']]));
    const mid = (Q.x1 + Q.x2) / 2;
    for (let k = 0; k < 5; k++) {
      const x = Q.x1 + 30 + k * 46;
      P.detail(poly([[x, Q.water], [x + 16 + 8 * hash(k), Q.water], [x - 10 + 8 * k, Q.water + 130], [x - 44 + 8 * k, Q.water + 130]]), lin(0, Q.water, 0, Q.water + 130, [[0, rgba('#e8ffe0', 0.4)], [1, rgba('#e8ffe0', 0)]]), { clip: b });
    }
    // mud and round stones on the bed
    P.detail(poly(cr([[Q.x1 - 4, Q.water + 90], [Q.x1 + 50, Q.water + 112], [mid, Q.water + 128], [Q.x2 - 50, Q.water + 104], [Q.x2 + 4, Q.water + 84], [Q.x2 + 4, Q.water + 170], [Q.x1 - 4, Q.water + 170]], true, 8)), lin(0, Q.water + 90, 0, Q.water + 146, [[0, '#4c7c88'], [1, '#2c4470']]), { clip: b });
    for (let k = 0; k < 11; k++) {
      const x = Q.x1 + 40 + (Q.x2 - Q.x1 - 80) * hash(k * 3.3);
      const y = Q.water + 112 + 20 * hash(k) - Math.abs(x - mid) * 0.12;
      const r = 5 + 7 * hash(k + 5);
      P.add(poly(cr([[x - r, y + 2], [x - r * 0.5, y - r * 0.6], [x + r * 0.6, y - r * 0.6], [x + r, y + 2], [x, y + r * 0.5]], true, 5)), lin(0, y - r, 0, y + r, [[0, '#a8d4c8'], [1, '#48708c']]), true, { lw: 1.2, lc: '#1c3868', clip: b, lineClip: b });
    }
  }, { out: '#1c3868', lw: 1 });
};
export const weed = (h, n) => piece(`ch:weed:${h}:${n}`, [-18, -h - 6, 18, 4], (P) => {
  for (const [a, l] of [[-0.18, 0.7], [0.2, 0.8], [0, 1]]) {
    const line = cr([[0, 3], [Math.sin(a) * h * 0.3 + 4, -h * l * 0.4], [Math.sin(a) * h * l - 4, -h * l * 0.75], [Math.sin(a) * h * l, -h * l]], false, 6);
    P.add(poly(ribbon(line, (u) => 6 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.86)), { n: 1 })), lin(0, -h, 0, 0, [[0, '#a8e484'], [1, '#2c7c74']]), true, { lw: 1.3, lc: '#1c4860' });
  }
}, { out: '#1c4860', lw: 1.3 });
// the carp as big as a door: old, fat and patched with gold
const KOI = ['#fff8e0', '#ffd888', '#f89c48', '#c85c34', '#5c2430'];
export const carp = () => piece('ch:carp', [-56, -31, 48, 30], (P) => {
  const add = (pts, f, o = {}) => P.add(poly(cr(pts, true, 7)), f, true, { lw: 1.9, lc: KOI[4], ...o });
  add([[-4, -15], [-16, -29], [6, -29], [18, -17]], lin(0, -29, 0, -14, [[0, KOI[2]], [1, KOI[3]]]));
  const body = add([[46, 2], [38, -9], [18, -18], [-8, -18], [-30, -8], [-42, -2], [-42, 4], [-30, 9], [-8, 20], [18, 21], [37, 13]], lin(0, -18, 0, 21, [[0, KOI[2]], [0.45, KOI[1]], [1, KOI[0]]]));
  for (let j = 0; j < 4; j++) for (let k = 0; k < 7; k++) {
    const [x, y] = [-30 + k * 7.6 + (j % 2) * 3.8, -11 + j * 7];
    P.stroke(cr([[x + 1.6, y - 3.4], [x - 2.6, y], [x + 1.6, y + 3.4]], false, 4), rgba(KOI[3], 0.42), 1.1, { clip: body });
  }
  for (const [x, y, rx, ry] of [[-14, -12, 13, 8], [10, -14, 9, 5], [-34, 1, 8, 7]]) P.detail(ell(x, y, rx, ry, 0.2), rgba('#f87838', 0.8), { clip: body });
  const head = poly(cr([[46, 2], [38, -9], [24, -16], [20, 2], [26, 17], [37, 13]], true, 7));
  P.detail(head, lin(0, -16, 0, 17, [[0, KOI[1]], [1, KOI[0]]]), { clip: body });
  P.stroke(cr([[24, -15], [19, 0], [26, 16]], false, 6), rgba(KOI[3], 0.8), 1.6, { clip: body });
  P.add(ell(33, -3, 4.4, 4.6), '#fffdf0', true, { lw: 1.2, lc: KOI[4] });
  P.detail(ell(34, -2.6, 2.8, 3.1), '#3c1830');
  P.detail(ell(35, -4, 1, 1), '#ffffff');
  P.stroke(cr([[28, -2], [29, -8], [34, -9.4]], false, 5), rgba(KOI[3], 0.7), 1.5);
  P.stroke(cr([[45.6, 4], [42, 7], [38, 7]], false, 5), KOI[4], 1.6);
  for (const [dx, l] of [[41, 13], [44, 10]]) P.stroke(cr([[dx, 8], [dx + 3, 8 + l * 0.5], [dx - 1, 8 + l]], false, 6), KOI[4], 1.5);
  add([[12, 10], [2, 14], [-6, 26], [8, 25], [18, 17]], lin(0, 10, 0, 26, [[0, KOI[1]], [1, KOI[2]]]));
}, { out: KOI[4], lw: 1.9 });
export const carpTail = () => piece('ch:carptail', [-32, -24, 6, 24], (P) => {
  const t = P.add(poly(cr([[4, -4], [-12, -8], [-28, -22], [-25, -4], [-20, 0], [-25, 6], [-28, 21], [-11, 9], [4, 5]], true, 7)), lin(-28, 0, 4, 0, [[0, KOI[1]], [1, KOI[2]]]), true, { lw: 1.9, lc: KOI[4] });
  for (const y of [-14, -7, 7, 14]) P.stroke([[-4, y * 0.2], [-25, y]], rgba(KOI[3], 0.6), 1.2, { clip: t });
}, { out: KOI[4], lw: 1.9 });
// and coming at you, as it turns round
export const carpFront = () => piece('ch:carpfront', [-24, -30, 24, 34], (P) => {
  P.add(poly(cr([[-3, -18], [0, -29], [3, -18]], true, 5)), KOI[2], true, { lw: 1.7, lc: KOI[4] });
  for (const s of [-1, 1]) P.add(poly(cr([[s * 12, 9], [s * 23, 16], [s * 20, 25], [s * 10, 17]], true, 6)), KOI[2], true, { lw: 1.7, lc: KOI[4] });
  const f = P.add(poly(cr([[0, -19], [12, -15], [17, 0], [14, 15], [0, 22], [-14, 15], [-17, 0], [-12, -15]], true, 7)), lin(0, -19, 0, 22, [[0, KOI[2]], [0.4, KOI[1]], [1, KOI[0]]]), true, { lw: 1.9, lc: KOI[4] });
  P.detail(ell(0, -15, 8, 5), '#f87838', { clip: f });
  for (const s of [-1, 1]) {
    P.add(ell(s * 11.5, -2, 3.2, 4.4), '#fffdf0', true, { lw: 1.2, lc: KOI[4] });
    P.detail(ell(s * 11.7, -1.6, 2, 3), '#3c1830');
    P.stroke(cr([[s * 6, 10], [s * 9, 18], [s * 6, 25]], false, 6), KOI[4], 1.5);
  }
  P.add(ell(0, 8, 5, 3), KOI[3], true, { lw: 1.4, lc: KOI[4] });
}, { out: KOI[4], lw: 1.9 });
// the plank bridge over it, `w` long from 0, its legs going down into the water
export const bridge = (w, d) => piece(`ch:bridge:${w}:${d}`, [-14, -6, w + 14, d + 40], (P) => {
  for (const u of [0.14, 0.38, 0.62, 0.86]) {
    const x = w * u;
    P.add(poly([[x - 5, 6], [x + 5, 6], [x + 4.4, d + 34], [x - 4.4, d + 34]]), lin(x - 5, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.5, lc: WOOD[4] });
    P.detail(rect(x - 5, d, 10, 40), rgba('#48c4cc', 0.5));
    P.stroke([[x - 6, d + 1], [x + 6, d + 1]], rgba('#e8fff0', 0.8), 1.6);
  }
  plank(P, -12, 5, w + 24, 5, 9, { tone: 0.24, nails: false });
  const n = Math.round((w + 20) / 21);
  for (let k = 0; k < n; k++) plank(P, -10 + (k * (w + 20)) / n + 0.5, -1.5 + hash(k) * 0.8, (w + 20) / n - 1.2, 7.4, k + 20, { lw: 1.3 });
}, { out: WOOD[4], lw: 1.4 });
export const jetty = (w) => piece(`ch:jetty:${w}`, [-6, -6, w + 6, 12], (P) => {
  for (const x of [10, w - 16]) plank(P, x, 4, 7, 7, x, { nails: false, tone: 0.2 });
  for (let k = 0; k < 4; k++) plank(P, (k * w) / 4 + 0.6, -1, w / 4 - 1.2, 6.4, k + 40, { C: OLDWOOD, lw: 1.3 });
}, { out: WOOD[4], lw: 1.4 });

// ---------- what grows on the field ----------
export const tuft = (n) => piece(`ch:tuft:${n}`, [-26, -34, 26, 6], (P) => {
  const blade = (x, h, lean, w = 3) => P.add(poly(ribbon(cr([[x, 3], [x + lean * 0.35, -h * 0.55], [x + lean, -h]], false, 5), (u) => w * (1 - u) ** 0.7 + 0.3)), lin(0, -h, 0, 0, [[0, CLOVER[0]], [0.6, CLOVER[1]], [1, CLOVER[2]]]), true, { lw: 1, lc: CLOVER[4] });
  for (let k = 0; k < 4; k++) blade(-9 + k * 6, 6 + 6 * hash(n * 7 + k), (hash(n + k * 3) - 0.5) * 8, 2.4);
  // each leaf on its own stem, with air between them, or it's broccoli
  const flower = n % 2 === 0;
  [[-13, 12], [1, flower ? 27 : 21], [14, 13]].forEach(([x, h0], k) => {
    const h = h0 + 4 * (hash(n + k * 5) - 0.5);
    const x1 = x + 4 * (hash(n * 3 + k) - 0.5);
    P.stroke(cr([[x * 0.3, 3], [x1 * 0.8, -h * 0.6], [x1, -h]], false, 5), CLOVER[4], 2.8);
    P.stroke(cr([[x * 0.3, 3], [x1 * 0.8, -h * 0.6], [x1, -h]], false, 5), CLOVER[2], 1.5);
    if (flower && k === 1) cloverHead(P, x1, -h, 6.4, n % 4 ? undefined : ['#ffffff', '#fff4d8', '#e4d4b0', '#6c6048']);
    else trefoil(P, x1, -h - 2, 8.6, -Math.PI / 2 + (hash(n + k) - 0.5) * 0.5);
  });
}, { out: CLOVER[4], lw: 1 });
// seedlings and straw for the strawberry bed
export const berryBed = () => piece('ch:berries', [-46, -22, 46, 6], (P) => {
  for (let k = 0; k < 46; k++) straw(P, -42 + 80 * hash(k), -1 - 5 * hash(k + 4), (hash(k + 2) - 0.5) * 0.9, 13, 0.3 + 0.6 * hash(k * 2));
  for (let k = 0; k < 6; k++) {
    const x = -35 + k * 14;
    for (const [a, r] of [[-0.8, 8], [0.8, 8], [0, 9]]) P.add(poly(cr([[x, 1], [x + Math.sin(a) * 4 - 4, -r], [x + Math.sin(a) * 11, -r * 1.5], [x + Math.sin(a) * 6 + 4, -r * 0.7]], true, 5)), lin(0, -14, 0, 0, [[0, CLOVER[1]], [1, CLOVER[3]]]), true, { lw: 1.1, lc: CLOVER[4] });
  }
}, { out: CLOVER[4], lw: 1.1 });
export const berry = () => piece('ch:berry', [-6, -3, 6, 11], (P) => {
  const b = P.add(poly(cr([[-4.4, 1], [0, -0.6], [4.4, 1], [3.8, 5.4], [0, 9], [-3.8, 5.4]], true, 6)), lin(-4, 0, 4, 0, [[0, '#ff7c6c'], [1, '#d4243c']]), true, { lw: 1.2, lc: '#701828' });
  for (const [x, y] of [[-2, 3], [1.6, 3.4], [-0.4, 6]]) P.detail(ell(x, y, 0.6, 0.9), '#ffe890', { clip: b });
  P.add(poly(cr([[-4, 0.6], [0, -2.4], [4, 0.6], [0, 1.6]], true, 4)), CLOVER[2], true, { lw: 0.9, lc: CLOVER[4] });
}, { out: '#701828', lw: 1.2 });
