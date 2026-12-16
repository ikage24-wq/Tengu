// The Practice Field's land, each stretch painted once: turf over warm layered earth, Kuro's raked yard let into it, the
// great tree's roots going down, and the honey the cubs have hidden under their own meadow.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece, OWN } from '../bossart/kit.js';
import { GRASS, SOIL, YARD, BARK, HONEY, hash, honeyRun, paw } from './paint.js';
import { fringe } from '../farkit.js';
import { groundY } from './layout.js';

export const STRIP = 560;
export const groundPiece = (L, x0) => piece(`pf:land${x0}`, [x0, L.GY - 44, Math.min(x0 + STRIP, L.W + 30), L.H + 70], (P) => {
  const X1 = L.W + 30;
  const G = (x) => groundY(L, x);
  const near = (x, r) => x + r > x0 && x - r < x0 + STRIP;
  const top = [];
  for (let x = -24; x <= X1; x += 6) top.push([x, G(x)]);
  const b = poly([...top, [X1, L.H + 84], [-24, L.H + 84]]);
  P.add(b, lin(0, L.GY - 30, 0, L.H + 30, [[0, SOIL[0]], [0.3, SOIL[1]], [0.58, SOIL[2]], [0.84, SOIL[3]], [1, SOIL[4]]]), true, { lw: 1.7 });
  // layers: broad soft beds, each following the ground less the deeper it lies
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let x = -24; x <= X1; x += 20) pts.push([x, L.GY + 34 + k * 23 + (G(x) - L.GY) * Math.max(0, 0.8 - k * 0.2) + 5 * Math.sin(x * 0.011 + k * 2.1) + 2 * Math.sin(x * 0.037 + k)]);
    P.detail(poly(ribbon(pts, (u) => 8 + 5 * Math.sin(u * 31 + k * 2) + 3 * Math.sin(u * 83 + k), { n: 3, caps: false })), k % 2 ? 'rgba(255,224,180,0.2)' : 'rgba(96,48,64,0.16)', { clip: b, blur: 1.8 });
  }
  // stones, rounded, in loose company rather than rows
  for (const [cx, d, n] of [[60, 40, 3], [250, 62, 2], [560, 46, 3], [900, 74, 2], [1330, 58, 3], [1570, 40, 2], [2090, 52, 3], [2330, 38, 2], [2500, 66, 3]]) for (let k = 0; k < n; k++) {
    const x = cx + (k - (n - 1) / 2) * 17 + 6 * hash(cx + k);
    if (!near(x, 20)) continue;
    const y = G(x) + d + 10 * hash(cx * 2 + k);
    const r = k === 1 ? 7.4 : 3.4 + 2 * hash(k + cx);
    const st = poly(cr([0, 1, 2, 3, 4, 5].map((i) => [x + Math.cos(i * 1.047) * r * (0.9 + 0.35 * hash(cx + k + i)), y + Math.sin(i * 1.047) * r * 0.66 * (0.9 + 0.35 * hash(cx + k * 2 + i))]), true, 6));
    P.detail(ell(x + 1, y + 2, r * 1.16, r * 0.8), 'rgba(84,40,56,0.24)', { clip: b, blur: 1.2 });
    P.detail(st, lin(x - r, y - r, x + r * 0.6, y + r, [[0, '#f4dccc'], [0.5, '#cca89c'], [1, '#a07c80']]));
    P.detail(ell(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.16, -0.3), 'rgba(255,255,255,0.5)', { clip: st, blur: 0.5 });
  }
  // the great tree's roots, feeling their way down and paling into the earth
  if (near(L.TREE, 330)) {
    const ROOTS = [
      [[[-110, 28], [-140, 60], [-132, 92]], 7], [[[150, 28], [176, 62], [214, 84]], 7], [[[-50, 60], [-30, 84], [-38, 112]], 5], [[[92, 56], [86, 84], [98, 108]], 5],
      [[[-38, -6], [-70, 22], [-130, 34], [-190, 62], [-262, 70]], 20], [[[-16, 0], [-34, 40], [-60, 74], [-96, 120]], 16], [[[8, 0], [14, 44], [4, 88], [20, 130]], 17],
      [[[28, 0], [52, 34], [98, 58], [128, 98]], 16], [[[40, -6], [86, 20], [150, 30], [214, 60], [284, 66]], 19],
    ];
    const [tx, ty] = [L.TREE, G(L.TREE)];
    for (const [l, w] of ROOTS) {
      const line = cr(l.map(([a, c]) => [tx + a, ty + c]), false, 8);
      const path = (k, dy) => poly(ribbon(line.map(([a, c]) => [a, c + dy]), (u) => w * k * (1 - u * 0.86) ** 1.1 + 0.5, { n: 2 }));
      P.detail(path(1.3, 2.4), 'rgba(72,32,52,0.2)', { clip: b, blur: 1.6 });
      const r = path(1, 0);
      P.detail(r, rad(tx, ty, 290, [[0, BARK[1]], [0.45, '#a87468'], [1, SOIL[2]]]), { clip: b });
      P.detail(path(0.4, -w * 0.16), rad(tx, ty, 260, [[0, rgba(BARK[0], 0.75)], [1, rgba(SOIL[0], 0.1)]]), { clip: [b, r], blur: 0.7 });
      P.detail(path(0.42, w * 0.27), 'rgba(96,52,72,0.28)', { clip: [b, r], blur: 0.8 });
    }
  }
  // the cubs' larder: hollows in the earth under their meadow, wax hung from the roof of each in soft
  // folded tongues, run over with honey (smooth: no cells, a crowd of little holes is hard to look at)
  for (const [cx, cy, w, T] of [[1726, 846, 58, [[-34, 34, 13], [-8, 48, 17], [22, 38, 15], [43, 22, 9]]], [1944, 852, 40, [[-18, 30, 12], [8, 42, 15], [28, 22, 9]]]]) if (near(cx, 100)) {
    P.detail(ell(cx, cy + 24, w * 1.06, 34), 'rgba(255,184,84,0.5)', { clip: b, blur: 14 });
    const cave = poly(cr([[cx - w, cy + 16], [cx - w * 0.82, cy - 2], [cx - w * 0.3, cy - 7], [cx + w * 0.3, cy - 5], [cx + w * 0.86, cy], [cx + w, cy + 20], [cx + w * 0.8, cy + 44], [cx + w * 0.2, cy + 55], [cx - w * 0.4, cy + 54], [cx - w * 0.86, cy + 42]], true, 8));
    P.detail(cave, lin(0, cy - 8, 0, cy + 56, [[0, '#8c4c40'], [0.5, '#a8603c'], [1, '#d08840']]), { clip: b });
    P.glow(cave, cx, cy + 50, w, '#ffc45c', 0.5);
    for (const [dx, l, r] of T) {
      const [x, y] = [cx + dx, cy - 8];
      const t = poly(cr([[x - r, y], [x - r * 1.02, y + l * 0.5], [x - r * 0.6, y + l * 0.9], [x, y + l], [x + r * 0.6, y + l * 0.9], [x + r * 1.02, y + l * 0.5], [x + r, y]], true, 7));
      P.detail(ell(x + 3, y + l * 0.6, r, l * 0.5), 'rgba(90,36,32,0.3)', { clip: cave, blur: 2 });
      P.detail(t, lin(x - r, y, x + r, y + l, [[0, '#fff0b0'], [0.45, HONEY[1]], [1, '#f0a03c']]), { clip: cave });
      // (the folds it was laid down in, each with its lit lip)
      for (let q = 1; q * 11 < l - 4; q++) {
        const f = (d) => cr([[x - r - 2, y + q * 11 - 2 + d], [x - r * 0.2, y + q * 11 + 3.4 + d], [x + r + 2, y + q * 11 - 1 + d]], false, 7);
        P.detail(poly(ribbon(f(0), () => 3, { n: 1 })), 'rgba(206,116,36,0.36)', { clip: [cave, t], blur: 0.9 });
        P.detail(poly(ribbon(f(2.8), () => 2.2, { n: 1 })), 'rgba(255,252,220,0.75)', { clip: [cave, t], blur: 0.5 });
      }
      // (honey run down the front of it)
      const z = x - r * 0.3;
      const run = poly(cr([[z - r * 0.42, y - 2], [z + r * 0.46, y - 2], [z + r * 0.4, y + l * 0.3], [z + r * 0.2, y + l * 0.42], [z + r * 0.16, y + l * 0.62], [z - r * 0.06, y + l * 0.7], [z - r * 0.24, y + l * 0.58], [z - r * 0.3, y + l * 0.34]], true, 6));
      P.detail(run, lin(0, y, 0, y + l * 0.7, [[0, '#ffb838'], [1, '#ffd45c']]), { clip: [cave, t] });
      P.stroke(cr([[z - r * 0.2, y + 3], [z - r * 0.16, y + l * 0.3], [z - r * 0.08, y + l * 0.52]], false, 5), 'rgba(255,255,240,0.8)', 1.2, { clip: [cave, t] });
      P.detail(t, lin(x - r, 0, x + r, 0, [[0, 'rgba(255,255,230,0.3)'], [0.4, 'rgba(255,255,230,0)'], [1, 'rgba(196,96,40,0.34)']]), { clip: cave });
      // (and a drop let down off it)
      P.detail(poly(ribbon([[x + r * 0.1, y + l - 2], [x + r * 0.1, y + l + 7]], (u) => 2 + 2.4 * u * u, { n: 4 })), lin(0, y + l, 0, y + l + 8, [[0, HONEY[1]], [1, HONEY[2]]]), { clip: cave });
    }
    // the pool it has made
    P.detail(poly([...cr([[cx - w, cy + 46], [cx - w * 0.3, cy + 47.4], [cx + w * 0.4, cy + 46], [cx + w, cy + 47]], false, 5), [cx + w, cy + 60], [cx - w, cy + 60]]), lin(0, cy + 45, 0, cy + 56, [[0, '#ffe078'], [1, '#f0a030']]), { clip: cave });
    P.stroke([[cx - w * 0.5, cy + 47.6], [cx + w * 0.1, cy + 47.8]], 'rgba(255,255,240,0.85)', 1.3, { clip: cave });
  }
  // under the yard: two of Kuro's, that went in deep
  if (x0 < 900) for (const [x, y, a] of [[452, 848, 0.62], [668, 856, 2.3]]) {
    const q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    P.detail(poly([q(-16, 2.4), q(16, 2.4), q(16, 4), q(-16, 4)]), 'rgba(84,40,56,0.2)', { blur: 1 });
    P.detail(poly([q(-15, -1.1), q(13, -1.1), q(13, 1.1), q(-15, 1.1)]), lin(...q(0, -1.4), ...q(0, 1.4), [[0, '#f4dcb4'], [1, '#b88c70']]));
    P.detail(poly([q(11, -3.2), q(19, 0), q(11, 3.2), q(12.6, 0)]), lin(...q(0, -3), ...q(0, 3), [[0, '#f0ecf0'], [1, '#a89cb0']]));
    for (const s of [-1, 1]) P.detail(poly(cr([q(-7, s * 0.8), q(-11, s * 4), q(-18, s * 4.4), q(-15, s * 0.8)], true, 3)), s > 0 ? '#e08c78' : '#ffb8a0');
  }

  // ---------- The yard: trodden sand, raked ----------
  const [y0, y1] = L.YARD;
  if (near((y0 + y1) / 2, 300)) {
    const s = poly(cr([[y0 - 18, L.GY - 3], [y1 + 18, L.GY - 3], [y1 + 4, L.GY + 8], [y1 - 34, L.GY + 17], [y1 - 130, L.GY + 21], [y0 + 220, L.GY + 19], [y0 + 90, L.GY + 22], [y0 + 22, L.GY + 14]], true, 8));
    P.detail(s, lin(0, L.GY, 0, L.GY + 22, [[0, YARD[0]], [0.5, YARD[1]], [1, YARD[2]]]), { clip: b });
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
    const hem = fringe(c, a + 6, (x) => G(x) + 3, 17, Math.round(a) + 5);
    const up = top.filter(([q]) => q >= a && q <= c);
    const turf = poly([...up, ...cr([[c, G(c) + 3], ...hem, [a, G(a) + 4]], false, 3)]);
    P.detail(turf, lin(0, L.GY - 30, 0, L.GY + 18, [[0, GRASS[1]], [0.6, GRASS[2]], [1, '#54ac5c']]), { clip: b });
    P.stroke(up.map(([q, y]) => [q, y + 1.9]), GRASS[0], 2.8, { clip: b });
    P.stroke(up.map(([q, y]) => [q, y + 5]), rgba(GRASS[1], 0.8), 2.6, { clip: turf });
    for (let q = a + 5; q < c - 4; q += 5 + hash(q) * 11) {
      const y = G(q);
      const l = 4 + hash(q * 3) * 7;
      P.stroke(cr([[q, y + 5], [q + 0.6, y + 5 + l * 0.5], [q + (hash(q * 5) - 0.5) * 4, y + 5 + l]], false, 4), rgba(hash(q * 7) > 0.5 ? GRASS[3] : GRASS[0], 0.5), 1.2, { clip: turf });
      // (short blades standing up off it)
      if (hash(q * 11) > 0.35) {
        const h = 2.4 + hash(q * 13) * 4;
        P.add(poly(ribbon([[q, y + 1], [q + (hash(q) - 0.5) * 5, y - h]], (u) => 2 * (1 - u * 0.7), { n: 4 })), hash(q * 2) > 0.5 ? GRASS[1] : GRASS[2], true, { lw: 1 });
      }
    }
  }
  // petals fallen under the tree, lying on the turf and over its edge
  for (let k = 0; k < 120; k++) {
    const x = L.TREE + (hash(k * 3.3) + hash(k * 5.9) - 1) * 360;
    if (x < y1 + 4 && k % 3) continue;
    P.detail(ell(x, G(x) + hash(k * 7) * 9, 2.4, 1.3, (hash(k) - 0.5) * 1.2), ['#ffd0e2', '#ffb0cc', '#fff0f6'][k % 3], { clip: b });
  }
}, { out: OWN, lw: 1.7 });

// the hollow log the cubs live in: its top is a ledge at y 0, `w` long, its foot `h` below
export const denPiece = (w, h) => piece(`pf:den${w},${h}`, [-22, -30, w + 22, h + 8], (P) => {
  // (a limb it once had, snapped off short, leaves still coming)
  P.add(poly(ribbon([[6, 34], [-12, 22], [-19, 8]], (u) => 15 - 5 * u, { n: 6 })), lin(-20, 8, 4, 34, [[0, '#d8a888'], [1, '#8c5c5c']]), true, { lw: 1.6 });
  P.detail(ell(-19.4, 8, 5, 2.6, 0.5), '#f0cca0');
  const b = poly(cr([[-4, 8], [4, 1], [w * 0.3, 0], [w * 0.7, 0], [w - 4, 2], [w + 8, 12], [w + 12, h * 0.6], [w + 8, h + 6], [-14, h + 6], [-9, h * 0.78], [-12, h * 0.5], [-7, h * 0.3]], true, 8));
  P.add(b, lin(0, 0, 0, h + 4, [[0, '#d8a888'], [0.3, '#b07c68'], [0.75, '#845058'], [1, '#6c4860']]), true, { lw: 1.8 });
  // bark running along it
  for (let k = 0; k < 11; k++) {
    const l = [];
    for (let x = -14; x <= w + 14; x += 16) l.push([x, 6 + k * 6.6 + 2.6 * Math.sin(x * 0.05 + k * 1.7) + 1.4 * hash(k * 3 + x)]);
    P.stroke(cr(l, false, 4), k % 2 ? 'rgba(255,220,184,0.3)' : 'rgba(96,52,72,0.26)', k % 2 ? 1.6 : 2.2, { clip: b });
  }
  // its sawn end, rings and all
  const e = [w + 2, h * 0.52];
  P.add(ell(e[0], e[1], 13, h * 0.47), rad(e[0], e[1], h * 0.5, [[0, '#f8dcb0'], [0.7, '#e0b488'], [1, '#b88868']]), true, { lw: 1.8 });
  for (const k of [0.28, 0.5, 0.74]) P.detail(ell(e[0], e[1], 13 * k, h * 0.47 * k), 'rgba(0,0,0,0)', { stroke: 'rgba(150,96,76,0.65)', slw: 1.1 });
  // the cubs' round door: gnawed, not cut, warm inside
  const [dx, dy] = [w * 0.5, h - 25];
  const hole = (k) => poly(cr([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [dx + Math.cos(i * 0.698) * 24 * k * (0.95 + 0.1 * hash(i)), dy + Math.sin(i * 0.698) * 25 * k * (0.95 + 0.1 * hash(i + 4))]), true, 5));
  P.detail(hole(1.16), lin(0, dy - 28, 0, dy + 28, [[0, '#f4cc9c'], [1, '#c08860']]), { stroke: BARK[4], slw: 1.6, clip: b });
  P.detail(hole(0.94), rad(dx, dy + 14, 34, [[0, '#f8a838'], [0.5, '#a45428'], [1, '#4c2438']]), { stroke: BARK[4], slw: 1.6, clip: b });
  // and what they've got in there: a honey pot, somebody's straw hat
  const inD = hole(0.92);
  P.detail(ell(dx - 8, dy + 18, 9, 9), lin(dx - 17, 0, dx + 1, 0, [[0, '#e8906c'], [1, '#a04c44']]), { clip: inD, stroke: '#a4605a', slw: 1.2 });
  P.detail(ell(dx - 8, dy + 10, 6, 2), HONEY[1], { clip: inD, stroke: '#a4605a', slw: 1 });
  P.detail(poly(cr([[dx + 1, dy + 19], [dx + 9, dy + 8], [dx + 14, dy + 6], [dx + 18, dy + 9], [dx + 25, dy + 20]], true, 5)), '#f4d888', { clip: inD, stroke: '#a4605a', slw: 1.2 });
  P.stroke([[dx + 8, dy + 13], [dx + 19, dy + 13]], '#e8504c', 2, { clip: inD });
  // moss over its back
  const m = fringe(w + 2, 2, 3, 15, 9);
  P.add(poly([...cr([[-5, 5], [4, -1], [w * 0.5, -1.6], [w - 4, -0.6], [w + 5, 5]], false, 6), ...cr([...m, [-5, 5]], false, 3)]), lin(0, -2, 0, 16, [[0, GRASS[0]], [0.3, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.5 });
  // honey down its front, and who brought it
  honeyRun(P, w * 0.17, w * 0.34, 5, [9, 26, 14, 36, 10]);
  honeyRun(P, w * 0.7, w * 0.8, 5, [12, 24, 9]);
  for (const [a, c, r] of [[0.14, 0.72, -0.3], [0.24, 0.84, 0.2], [0.78, 0.66, 0.3]]) paw(P, w * a, h * c, 5.2, r);
}, { out: OWN, lw: 2 });
