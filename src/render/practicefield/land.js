// The Practice Field's land, each stretch painted once: turf over warm layered earth, Kuro's raked yard let into it, the
// great tree's roots going down, and the honeycomb the cubs have filled under their own meadow.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { GRASS, SOIL, YARD, BARK, HONEY, WOOD, hash, honeyRun, paw } from './paint.js';
import { groundY } from './layout.js';

export const STRIP = 560;
export const groundPiece = (L, x0) => piece(`pf:land${x0}`, [x0, L.GY - 44, Math.min(x0 + STRIP, L.W + 30), L.H + 70], (P) => {
  const X1 = L.W + 30;
  const G = (x) => groundY(L, x);
  const near = (x, r) => x + r > x0 && x - r < x0 + STRIP;
  const top = [];
  for (let x = -24; x <= X1; x += 6) top.push([x, G(x)]);
  const b = poly([...top, [X1, L.H + 84], [-24, L.H + 84]]);
  P.add(b, lin(0, L.GY - 30, 0, L.H + 30, [[0, SOIL[0]], [0.3, SOIL[1]], [0.58, SOIL[2]], [0.84, SOIL[3]], [1, SOIL[4]]]), true, { lw: 1.7, lc: GRASS[4] });
  // layers, each following the ground less the deeper it lies
  for (let k = 0; k < 5; k++) {
    const pts = [];
    for (let x = -24; x <= X1; x += 20) pts.push([x, L.GY + 30 + k * 18 + (G(x) - L.GY) * Math.max(0, 0.8 - k * 0.16) + 4 * Math.sin(x * 0.011 + k * 2.1) + 2 * Math.sin(x * 0.037 + k)]);
    P.stroke(cr(pts, false, 3), k % 2 ? 'rgba(255,226,180,0.2)' : 'rgba(84,44,60,0.2)', k % 2 ? 2.4 : 6, { clip: b });
  }
  // stones, each its own shape, in loose company rather than rows
  for (let k = 0; k < 46; k++) {
    const x = hash(k * 3.7) * X1;
    if (!near(x, 20)) continue;
    const y = G(x) + 34 + hash(k * 5.3) * 78;
    const r = 2.4 + hash(k * 9.1) ** 2 * 8;
    const st = poly(cr([0, 1, 2, 3, 4, 5].map((i) => [x + Math.cos(i * 1.047) * r * (0.9 + 0.35 * hash(k + i)), y + Math.sin(i * 1.047) * r * 0.66 * (0.9 + 0.35 * hash(k * 2 + i))]), true, 5));
    P.detail(st, lin(0, y - r, 0, y + r, [[0, '#e8c8b4'], [1, '#9c7478']]), { stroke: 'rgba(84,48,64,0.65)', slw: 1 });
  }
  // the great tree's roots
  if (near(L.TREE, 330)) {
    const ROOTS = [
      [[[-38, -6], [-70, 22], [-130, 34], [-190, 62], [-262, 70]], 19], [[[-16, 0], [-34, 40], [-60, 74], [-96, 128]], 16], [[[8, 0], [14, 44], [4, 88], [20, 140]], 17],
      [[[28, 0], [52, 34], [98, 58], [128, 104]], 16], [[[40, -6], [86, 20], [150, 30], [214, 60], [284, 66]], 18], [[[-110, 28], [-140, 60], [-132, 92]], 7], [[[150, 28], [176, 62], [214, 84]], 7],
    ];
    for (const [l, w] of ROOTS) {
      const line = l.map(([a, c]) => [L.TREE + a, G(L.TREE) + c]);
      const r = poly(ribbon(line, (u) => w * (1 - u * 0.82), { n: 8 }));
      P.detail(r, BARK[2], { stroke: BARK[4], slw: 1.6, clip: b });
      P.stroke(cr(line.map(([a, c]) => [a - w * 0.1, c - w * 0.16]), false, 8), rgba(BARK[1], 0.85), w * 0.24, { clip: [b, r] });
    }
  }
  // the cubs' comb: cells in the earth under the meadow, some capped, some full and glowing
  for (const [cx, cy, n] of [[1690, 846, 5], [1840, 854, 4], [1960, 842, 3]]) if (near(cx, 80)) {
    const gx = cx - 26 + (n - 1) * 7.5;
    P.detail(ell(gx, cy + 12, 24 + n * 10, 34), rad(gx, cy + 12, 24 + n * 10, [[0, 'rgba(255,190,70,0.55)'], [1, 'rgba(255,170,60,0)']]), { clip: b });
    const R = 8.4;
    for (let r = 0; r < 3; r++) for (let q = 0; q < n - (r === 1 ? 0 : 1); q++) {
      if (hash(cx + r * 7 + q * 3) < 0.12) continue;
      const x = cx - 26 + q * R * 1.78 + (r === 1 ? 0 : R * 0.89);
      const y = cy + r * R * 1.54;
      const h = poly([0, 1, 2, 3, 4, 5].map((i) => [x + Math.sin(i * 1.047) * R * 0.94, y - Math.cos(i * 1.047) * R * 0.94]));
      const full = hash(cx * 3 + r * 5 + q) > 0.34;
      P.detail(h, full ? rad(x, y, R * 1.2, [[0, HONEY[0]], [0.4, HONEY[1]], [1, HONEY[2]]], x - 2, y - 3) : lin(0, y - R, 0, y + R, [[0, '#a85c24'], [1, '#d88c34']]), { stroke: HONEY[4], slw: 1.5 });
      if (full) P.detail(ell(x - 2.4, y - 3, 1.8, 1.1, -0.5), 'rgba(255,255,240,0.95)');
    }
  }
  // what's turned up under the yard: lost arrows, a broken pot
  if (x0 < 900) {
    for (const [x, y, a] of [[430, 846, 0.5], [512, 864, 2.4], [690, 850, 1.1], [614, 878, 0.2]]) {
      const q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
      P.stroke([q(-13, 0), q(12, 0)], WOOD[4], 3.2);
      P.stroke([q(-13, 0), q(12, 0)], WOOD[1], 1.6);
      P.detail(poly([q(11, -3.6), q(18, 0), q(11, 3.6)]), '#c8ccd8', { stroke: WOOD[4], slw: 1 });
      for (const s of [-1, 1]) P.detail(poly([q(-14, 0), q(-9, 0), q(-12, s * 4.4), q(-17, s * 4.4)]), '#ff9c84', { stroke: WOOD[4], slw: 0.8 });
    }
    const [px, py] = [760, 862];
    P.detail(poly(cr([[px - 15, py - 6], [px - 8, py - 10], [px - 3, py - 5], [px + 3, py - 11], [px + 14, py - 7], [px + 16, py + 4], [px + 6, py + 13], [px - 8, py + 12], [px - 16, py + 3]], true, 4)), lin(px - 16, 0, px + 16, 0, [[0, '#a8c4d8'], [1, '#5c7494']]), { stroke: '#38405c', slw: 1.6 });
    P.stroke(cr([[px - 14, py + 1], [px, py + 5], [px + 15, py]], false, 5), 'rgba(255,255,255,0.6)', 1.8);
  }

  // and under the way to the dock, what the sea left: an old anchor
  if (near(2372, 40)) {
    const [x, y, a] = [2372, 856, 0.5];
    const q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    const bar = [q(0, -15), q(0, 17)];
    const arms = cr([q(-17, 5), q(-12, 14), q(0, 18), q(12, 14), q(17, 5)], false, 6);
    const stock = [q(-9, -9), q(9, -9)];
    for (const [c, w] of [['#38405c', 7], ['#7c94b0', 4.2], ['rgba(220,236,248,0.5)', 1.2]]) for (const l of [bar, arms, stock]) P.stroke(l, c, w);
    P.detail(ell(...q(0, -19), 5, 5), 'rgba(0,0,0,0)', { stroke: '#38405c', slw: 4.4 });
    P.detail(ell(...q(0, -19), 5, 5), 'rgba(0,0,0,0)', { stroke: '#7c94b0', slw: 2 });
  }

  // ---------- The yard: trodden sand, raked ----------
  const [y0, y1] = L.YARD;
  if (near((y0 + y1) / 2, 300)) {
    const s = poly(cr([[y0 - 18, L.GY - 3], [y1 + 18, L.GY - 3], [y1 + 4, L.GY + 8], [y1 - 34, L.GY + 17], [y1 - 130, L.GY + 21], [y0 + 220, L.GY + 19], [y0 + 90, L.GY + 22], [y0 + 22, L.GY + 14]], true, 8));
    P.detail(s, lin(0, L.GY, 0, L.GY + 22, [[0, YARD[0]], [0.5, YARD[1]], [1, YARD[2]]]), { clip: b, stroke: rgba(YARD[3], 0.8), slw: 1.3 });
    for (let k = 0; k < 3; k++) {
      const l = [];
      for (let x = y0 + 10 + k * 14; x < y1 - 8 - k * 16; x += 14) l.push([x, L.GY + 5.4 + k * 4.4 + 0.9 * Math.sin(x * 0.07 + k)]);
      P.stroke(cr(l, false, 3), rgba(YARD[3], 0.5), 1.2, { clip: [b, s] });
    }
    P.stroke([[y0 + 2, L.GY + 1.6], [y1 - 2, L.GY + 1.6]], '#fffef2', 2.4, { clip: b });
  }

  // ---------- The turf ----------
  for (const [a, c] of [[-24, y0], [y1, X1]]) {
    if (c < x0 - 20 || a > x0 + STRIP + 20) continue;
    // its hem hangs over the earth in lobes, no two alike
    const hem = [];
    let x = c;
    let k = 0;
    while (x > a + 6) {
      const w = 12 + hash(a + k * 3.3) * 20;
      const d = 7 + 10 * hash(a + k * 7.1) ** 1.3;
      hem.push([x, G(x) + 6], [x - w * 0.3, G(x) + d], [x - w * 0.7, G(x) + d * 0.94]);
      x -= w;
      k++;
    }
    const up = top.filter(([q]) => q >= a && q <= c);
    const turf = poly([...up, ...cr([[c, G(c) + 3], ...hem, [a, G(a) + 4]], false, 4)]);
    P.detail(turf, lin(0, L.GY - 30, 0, L.GY + 18, [[0, GRASS[1]], [0.6, GRASS[2]], [1, '#54ac5c']]), { clip: b, stroke: rgba(GRASS[4], 0.7), slw: 1.2 });
    P.stroke(up.map(([q, y]) => [q, y + 1.9]), GRASS[0], 2.8, { clip: b });
    P.stroke(up.map(([q, y]) => [q, y + 5]), rgba(GRASS[1], 0.8), 2.6, { clip: turf });
    for (let q = a + 5; q < c - 4; q += 5 + hash(q) * 11) {
      const y = G(q);
      const l = 4 + hash(q * 3) * 7;
      P.stroke(cr([[q, y + 5], [q + 0.6, y + 5 + l * 0.5], [q + (hash(q * 5) - 0.5) * 4, y + 5 + l]], false, 4), rgba(hash(q * 7) > 0.5 ? GRASS[3] : GRASS[0], 0.5), 1.2, { clip: turf });
      // (short blades standing up off it)
      if (hash(q * 11) > 0.35) {
        const h = 2.4 + hash(q * 13) * 4;
        P.add(poly(ribbon([[q, y + 1], [q + (hash(q) - 0.5) * 5, y - h]], (u) => 2 * (1 - u * 0.7), { n: 4 })), hash(q * 2) > 0.5 ? GRASS[1] : GRASS[2], true, { lw: 1, lc: GRASS[4] });
      }
    }
  }
  // petals fallen under the tree, lying on the turf and over its edge
  for (let k = 0; k < 120; k++) {
    const x = L.TREE + (hash(k * 3.3) + hash(k * 5.9) - 1) * 360;
    if (x < y1 + 4 && k % 3) continue;
    P.detail(ell(x, G(x) + hash(k * 7) * 9, 2.4, 1.3, (hash(k) - 0.5) * 1.2), ['#ffd0e2', '#ffb0cc', '#fff0f6'][k % 3], { clip: b });
  }
}, { out: GRASS[4], lw: 1.7 });

// the hollow log the cubs live in: its top is a ledge at y 0, `w` long, its foot `h` below
export const denPiece = (w, h) => piece(`pf:den${w},${h}`, [-22, -30, w + 22, h + 8], (P) => {
  const b = poly(cr([[-6, 8], [4, 1], [w * 0.3, 0], [w * 0.7, 0], [w - 4, 2], [w + 8, 12], [w + 12, h * 0.6], [w + 8, h + 6], [-8, h + 6], [-12, h * 0.6]], true, 8));
  P.add(b, lin(0, 0, 0, h + 4, [[0, '#d8a888'], [0.3, '#b07c68'], [0.75, '#845058'], [1, '#5c3850']]), true, { lw: 2, lc: BARK[4] });
  // bark running along it
  for (let k = 0; k < 11; k++) {
    const l = [];
    for (let x = -14; x <= w + 14; x += 16) l.push([x, 6 + k * 6.6 + 2.6 * Math.sin(x * 0.05 + k * 1.7) + 1.4 * hash(k * 3 + x)]);
    P.stroke(cr(l, false, 4), k % 2 ? 'rgba(255,220,184,0.3)' : 'rgba(64,32,56,0.36)', k % 2 ? 1.6 : 2.2, { clip: b });
  }
  // its sawn end, rings and all
  const e = [w + 2, h * 0.52];
  P.add(ell(e[0], e[1], 13, h * 0.47), rad(e[0], e[1], h * 0.5, [[0, '#f8dcb0'], [0.7, '#e0b488'], [1, '#b88868']]), true, { lw: 1.8, lc: BARK[4] });
  for (const k of [0.28, 0.5, 0.74]) P.detail(ell(e[0], e[1], 13 * k, h * 0.47 * k), 'rgba(0,0,0,0)', { stroke: 'rgba(150,96,76,0.65)', slw: 1.1 });
  // the cubs' round door: gnawed, not cut, warm inside
  const [dx, dy] = [w * 0.5, h - 25];
  const hole = (k) => poly(cr([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [dx + Math.cos(i * 0.698) * 24 * k * (0.95 + 0.1 * hash(i)), dy + Math.sin(i * 0.698) * 25 * k * (0.95 + 0.1 * hash(i + 4))]), true, 5));
  P.detail(hole(1.16), lin(0, dy - 28, 0, dy + 28, [[0, '#f4cc9c'], [1, '#c08860']]), { stroke: BARK[4], slw: 1.6, clip: b });
  P.detail(hole(0.94), rad(dx, dy + 14, 34, [[0, '#f8a838'], [0.5, '#a45428'], [1, '#4c2438']]), { stroke: BARK[4], slw: 1.6, clip: b });
  // and what they've got in there: a honey pot, somebody's straw hat
  const inD = hole(0.92);
  P.detail(ell(dx - 8, dy + 18, 9, 9), lin(dx - 17, 0, dx + 1, 0, [[0, '#e8906c'], [1, '#a04c44']]), { clip: inD, stroke: '#54243c', slw: 1.2 });
  P.detail(ell(dx - 8, dy + 10, 6, 2), HONEY[1], { clip: inD, stroke: '#54243c', slw: 1 });
  P.detail(poly(cr([[dx + 1, dy + 19], [dx + 9, dy + 8], [dx + 14, dy + 6], [dx + 18, dy + 9], [dx + 25, dy + 20]], true, 5)), '#f4d888', { clip: inD, stroke: '#54243c', slw: 1.2 });
  P.stroke([[dx + 8, dy + 13], [dx + 19, dy + 13]], '#e8504c', 2, { clip: inD });
  // moss over its back
  const m = [];
  let x = w + 2;
  let k = 0;
  while (x > 4) {
    const s = 13 + hash(k * 3 + 5) * 18;
    const d = 5 + 11 * hash(k * 7 + 2) ** 1.5;
    m.push([x, 3], [x - s * 0.3, d], [x - s * 0.7, d * 0.9]);
    x -= s;
    k++;
  }
  P.add(poly([...cr([[-5, 5], [4, -1], [w * 0.5, -1.6], [w - 4, -0.6], [w + 5, 5]], false, 6), ...cr([...m, [-5, 5]], false, 4)]), lin(0, -2, 0, 16, [[0, GRASS[0]], [0.3, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.5, lc: GRASS[4] });
  // honey down its front, and who brought it
  honeyRun(P, w * 0.17, w * 0.34, 5, [9, 26, 14, 36, 10]);
  honeyRun(P, w * 0.7, w * 0.8, 5, [12, 24, 9]);
  for (const [a, c, r] of [[0.14, 0.72, -0.3], [0.24, 0.84, 0.2], [0.78, 0.66, 0.3]]) paw(P, w * a, h * c, 5.2, r);
}, { out: BARK[4], lw: 2 });
