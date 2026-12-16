// The hay hill and the barn it came out of. The barn was filled, and filled again, and burst: the hay poured out of every
// door and window until the barn stood on top of it.
import { piece, cr, poly, ell, lin, rgba, mixHex, ribbon, lerp, clamp, OWN } from '../bossart/kit.js';
import { hash, rect, plank, lock, strawEnds, hayFill, trefoil, cloverHead, SOFT, HAY, WOOD, RED, CREAM, SLATE, IRON, CLOTH } from './paint.js';

// The whole hill, in the map's own places. It lies behind you: broad soft drifts of hay run down over each other from the
// top, quiet enough that the shelves in front of it read at once.
export const hill = (L, key) => {
  const H = L.HILL;
  const x0 = H.left.at(-1)[0] - 22;
  const x1 = H.right.at(-1)[0] + 22;
  const pc = piece(`ch:hill:${key}`, [x0 - 8, H.top - 14, x1 + 8, H.foot + 8], (P) => {
    const left = cr(H.left, false, 6);
    const right = cr(H.right, false, 6);
    const s = poly([...left, ...right.slice().reverse()]);
    strawEnds(P, H.left, 70, 3, { a: (x, y) => Math.PI * (0.64 + 0.1 * hash(y)), spread: 0.6, len: 13, w: 4.4 });
    strawEnds(P, H.right, 70, 9, { a: (x, y) => Math.PI * (0.36 - 0.1 * hash(y)), spread: 0.6, len: 13, w: 4.4 });
    P.add(s, lin(x0, H.top, x1, H.foot, [[0, '#ffd878'], [0.4, '#fcca60'], [0.75, HAY[2]], [1, '#e89c50']]), true);
    const half = (x1 - x0) / 2;
    const under = (x, y) => {
      let t = 0;
      for (const [a, b, sy] of L.HAY) {
        const d = y - sy;
        if (d > 0 && d < 100) t = Math.max(t, (1 - d / 100) ** 1.4 * clamp((x - a + 26) / 46, 0, 1) * clamp((b + 26 - x) / 46, 0, 1));
      }
      return t;
    };
    const light = (x, y) => 0.6 - ((x - H.mid) / half) * 0.2 + 0.1 * Math.sin(x * 0.016 + y * 0.011) - 0.42 * under(x, y);
    const dir = (x, y) => Math.PI / 2 - clamp((x - H.mid) / half, -1, 1) * 0.8 + Math.sin(x * 0.012 + y * 0.009) * 0.26;
    hayFill(P, s, [x0, H.top, x1, H.foot], 19, 1, { dir, light, len: 92, w: 17, alpha: 0.55 });
    // soft shade under every shelf, and down its far side; light on its shoulders
    for (const [a, b, y] of L.HAY) P.detail(ell((a + b) / 2, y + 40, (b - a) / 2 + 10, 34), rgba('#b8683c', 0.4), { clip: s, blur: 16 });
    P.detail(poly([[x1 - 70, H.top], [x1 + 10, H.top], [x1 + 10, H.foot + 10], [x1 - 120, H.foot + 10]]), rgba('#c87c60', 0.22), { clip: s, blur: 30 });
    for (const [a, b, y] of L.HAY) P.detail(ell((a + b) / 2 - (b - a) * 0.2, y - 26, (b - a) * 0.34, 18), rgba('#fff4b4', 0.4), { clip: s, blur: 14 });
    // clover and field flowers that came in with it, a few, where they lie
    for (let k = 0; k < 9; k++) {
      const y = lerp(H.top + 50, H.foot - 30, (k + 0.5 * hash(k * 4.3 + 2)) / 9);
      // (between its two sides as they are at that height)
      const edge = (l) => l.reduce((p, q) => (Math.abs(q[1] - y) < Math.abs(p[1] - y) ? q : p))[0];
      const x = lerp(edge(left) + 45, edge(right) - 45, hash(k * 2.9 + 8));
      if (k % 2) cloverHead(P, x, y, 6.4, ['#fff0ec', '#ffd0cc', '#f4a8ac', '#cc8488']);
      else trefoil(P, x, y, 7.4, k, { C: ['#f2f8c0', '#d4e08c', '#acc074', '#849c68', '#64805c'] });
    }
  }, SOFT);
  pc.plant = false;
  return pc;
};
// A shelf of it, `w` long from 0: flat on top where you walk, and down its front one thick fringe of locks, like the edge
// of a thatched roof.
export const shelf = (w, n) => piece(`ch:shelf:${w}:${n}`, [-24, -13, w + 24, 70], (P) => {
  const topL = [];
  for (let x = 6; x <= w - 6; x += 30) topL.push([x, -0.4 - 1.4 * hash(n + x)]);
  strawEnds(P, topL, Math.round(w / 26), n, { a: -Math.PI / 2, spread: 2, len: 6, w: 2.6 });
  // the fringe, three rows of it, the lowest first
  const belly = (x) => Math.sin(Math.PI * clamp(x / w, 0, 1)) ** 0.5;
  for (let r = 2; r >= 0; r--) {
    const step = 8.5;
    for (let x = -4 + (r % 2) * 8, k = 0; x <= w + 4; x += step, k++) {
      const q = hash(n * 9 + k * 3.1 + r * 17);
      const out = clamp((x / w) * 2 - 1, -1, 1) ** 5;
      const l = (24 + 10 * r + 22 * q * q) * (0.66 + 0.4 * belly(x));
      lock(P, clamp(x, 2, w - 2), 2 + r * 5 * belly(x), Math.PI / 2 - out * 0.9 + (hash(q * 50 + 1) - 0.5) * 0.34, l, 10 + 3.4 * q, 0.82 - r * 0.22 + 0.16 * hash(q * 30), { line: r === 2, lw: 1.3, bend: (q - 0.5) * 0.4 });
    }
  }
  // the mat on top, its light edge
  const mat = P.add(poly(cr([[-9, 5], [-4, 0.5], ...topL, [w + 4, 0.5], [w + 9, 5], [w + 3, 11], [w * 0.75, 12], [w * 0.5, 13.5], [w * 0.25, 12], [-3, 11]], true, 5)), lin(0, -2, 0, 14, [[0, '#fffbdc'], [0.5, HAY[0]], [1, HAY[1]]]), true, { lw: 1.5 });
  for (let x = 4, k = 0; x < w - 20; x += 19, k++) lock(P, x, 7 + 3 * hash(k + n), (hash(k * 2 + n) - 0.5) * 0.36, 30 + 12 * hash(k), 5.4, 0.5 + 0.3 * hash(k * 3 + n), { clip: mat, alpha: 0.6 });
  P.stroke(cr(topL.map(([x, y]) => [x, y + 2]), false, 4), '#fffdec', 2.4, { clip: mat });
}, SOFT);
// long loose locks under a shelf's front, hung from (0, 0): they stir a little
export const fringe = (n) => piece(`ch:fringe:${n}`, [-30, -14, 30, 46], (P) => {
  for (let k = 0; k < 3; k++) {
    const q = hash(n * 3 + k * 2);
    lock(P, -13 + k * 13, -10, Math.PI / 2 + (hash(n + k * 3.7) - 0.5) * 0.5, 34 + 18 * q, 10 + 4 * q, 0.14 + 0.16 * q, { line: true, lw: 1.3, bend: (q - 0.5) * 0.3 });
  }
}, SOFT);
// loose hay heaped against something standing on it
export const tuck = (w, n) => {
  const pc = piece(`ch:tuck:${w}:${n}`, [-w / 2 - 14, -26, w / 2 + 14, 8], (P) => {
    const m = Math.max(5, Math.round(w / 7));
    for (let r = 0; r < 2; r++) for (let k = 0; k < m; k++) {
      const u = ((k + (r ? 0.5 : 0)) / (m - 1)) * 2 - 1;
      if (Math.abs(u) > 1) continue;
      const q = hash(n * 5 + k * 2.3 + r * 11);
      const h = 12 * (1 - Math.abs(u) ** 1.6) + 5;
      lock(P, u * w * 0.12, 2 - h * (r ? 0.7 : 1), Math.PI / 2 - u * 1.36 + (q - 0.5) * 0.2, (Math.abs(u) * w * 0.4 + h) * (0.92 + 0.14 * q), 10 + 4 * q, 0.5 + 0.3 * q + r * 0.12, { line: true, lw: 1.3, bend: u * 0.12 });
    }
  }, { ...SOFT, lw: 1.4, fade: [3, 7, 1] });
  pc.plant = false;
  return pc;
};

// ---------- the barn ----------
// Its gable faces you, its side goes back to the right. (0, 0) is the middle of its foot; `w` as wide as it all is.
export const FRONT = { c: -0.14, half: 0.36, eave: 0.472, knee: [0.28, 0.744], peak: 0.904 };
export const DOOR = { half: 0.176, h: 0.35 };
export const LOFTDOOR = { sill: 0.56, half: 0.096, h: 0.19 };
const shape = (w) => {
  const c = FRONT.c * w;
  const q = (x, y) => [c + x * w, -y * w];
  return { c, q, D: [0.28 * w, -0.05 * w], gable: [q(-FRONT.half, 0), q(-FRONT.half - 0.016, 0.24), q(-FRONT.half, FRONT.eave), q(-FRONT.knee[0], FRONT.knee[1]), q(0, FRONT.peak), q(FRONT.knee[0], FRONT.knee[1]), q(FRONT.half, FRONT.eave), q(FRONT.half + 0.016, 0.24), q(FRONT.half, 0)] };
};
export const barn = (w) => piece(`ch:barn:${w}`, [-w * 0.56, -w * 1.06, w * 0.56, 6], (P) => {
  const { c, q, D, gable } = shape(w);
  const back = ([x, y]) => [x + D[0], y + D[1]];
  // the side wall, in shade
  const [e, f] = [q(FRONT.half, FRONT.eave), q(FRONT.half, 0)];
  const side = poly([f, [f[0] + D[0], f[1]], back(e), e]);
  P.add(side, lin(f[0], 0, f[0] + D[0], 0, [[0, mixHex(RED[2], RED[3], 0.7)], [0.4, RED[2]], [1, mixHex(RED[2], RED[3], 0.5)]]), true, { lw: 1.9 });
  for (let k = 1; k < 5; k++) P.stroke([[f[0] + (D[0] * k) / 5, 0], [f[0] + (D[0] * k) / 5, -w * 0.56]], rgba(RED[4], 0.3), 1.6, { clip: side });
  P.detail(poly([e, back(e), [e[0] + D[0], e[1] + D[1] + 24], [e[0], e[1] + 24]]), rgba(RED[4], 0.34), { clip: side, blur: 6 });
  // its window, the hay shoving out of it
  const [wx, wy] = [f[0] + D[0] * 0.52, -w * 0.27];
  const win = P.add(rect(wx - 14, wy - 15, 28, 30), '#a8625c', true, { lw: 1.9 });
  hayFill(P, win, [wx - 16, wy - 8, wx + 16, wy + 16], 9, 5, { dir: () => Math.PI / 2 + 0.1, light: () => 0.55, len: 20, w: 8 });
  for (const s of [-1, 1]) plank(P, s > 0 ? wx + 14 : wx - 18, wy - 18, 4, 36, s + 3, { C: CREAM, nails: false, lw: 1.3 });
  plank(P, wx - 18, wy - 20, 36, 5, 4, { C: CREAM, nails: false, lw: 1.3 });
  strawEnds(P, [[wx - 12, wy + 12], [wx, wy + 17], [wx + 12, wy + 12]], 12, 4, { a: Math.PI / 2, spread: 0.5, len: 20, w: 5 });
  // the roof going back, steep then shallow, shingle over shingle
  const K = q(FRONT.knee[0], FRONT.knee[1]);
  const T = q(0, FRONT.peak);
  const ev = [e[0] + w * 0.03, e[1] + w * 0.045];
  for (const [a, b, n, t] of [[ev, K, 5, 0.12], [K, T, 4, 0]]) {
    const pl = poly([a, back(a), back(b), b]);
    P.add(pl, lin(b[0], b[1], a[0], a[1], [[0, mixHex(SLATE[1], SLATE[0], 0.3 - t)], [1, mixHex(SLATE[2], SLATE[1], 0.5 - t)]]), true, { lw: 1.9 });
    const at = (u, v) => {
      const p = [lerp(b[0], a[0], v), lerp(b[1], a[1], v)];
      return [p[0] + D[0] * u, p[1] + D[1] * u];
    };
    // (row over row, the lowest first, each row's round ends lying on the one below)
    for (let r = n - 1; r >= 0; r--) {
      const m = 6;
      for (let k = -1; k < m + 1; k++) {
        const u = (k + (r % 2) * 0.5) / m;
        const sh = (d) => poly(cr([at(u + 0.004, (r - 0.2) / n), at(u + 1 / m - 0.004, (r - 0.2) / n), at(u + 1 / m - 0.004, (r + 0.8 + d) / n), at(u + 0.5 / m, (r + 1.1 + d) / n), at(u + 0.004, (r + 0.8 + d) / n)], true, 4));
        P.detail(sh(0.1), rgba(SLATE[4], 0.36), { clip: pl });
        P.detail(sh(0), mixHex(SLATE[1], hash(k * 3 + r * 7 + n) > 0.6 ? SLATE[0] : SLATE[2], 0.12 + 0.4 * hash(k + r * 5) + t), { clip: pl });
      }
    }
    P.stroke([[b[0], b[1] + 1], back([b[0], b[1] + 1])], rgba(SLATE[0], 0.8), 1.8, { clip: pl });
  }
  // a hole in it, patched with somebody's quilt, hay poking out round the edge
  const [hx, hy] = [lerp(K[0], T[0], 0.36) + D[0] * 0.56, lerp(K[1], T[1], 0.36) + D[1] * 0.56];
  strawEnds(P, [[hx - 15, hy + 3], [hx - 2, hy - 10], [hx + 14, hy - 2], [hx + 12, hy + 12]], 14, 12, { a: (x, y) => Math.atan2(y - hy, x - hx), spread: 0.6, len: 6, w: 4 });
  const pt = P.add(poly([[hx - 16, hy - 3], [hx + 10, hy - 12], [hx + 18, hy + 7], [hx - 6, hy + 15]]), CLOTH[3][1], true, { lw: 1.6 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) P.detail(poly([[hx - 15 + i * 9 + j * 5, hy - 2 - i * 3 + j * 9], [hx - 7 + i * 9 + j * 5, hy - 5 - i * 3 + j * 9], [hx - 3 + i * 9 + j * 5, hy + 3 - i * 3 + j * 9], [hx - 11 + i * 9 + j * 5, hy + 6 - i * 3 + j * 9]]), CLOTH[[1, 2, 4, 5, 1, 0][i * 2 + j]][1], { clip: pt });
  // the gable: upright boards, no two the same red, bellied out by what's behind them
  const g = poly(cr(gable.slice(0, 3), false, 4).concat(gable.slice(3, 6), cr(gable.slice(6), false, 4)));
  P.add(g, RED[1], true, { lw: 1.9 });
  const n = 9;
  for (let k = 0; k < n; k++) {
    const x = c - w * 0.38 + (k * w * 0.76) / n;
    const t = hash(k * 4.1 + 2);
    P.detail(rect(x, -w, (w * 0.76) / n + 0.6, w), lin(0, -w * 0.9, 0, 0, [[0, mixHex(RED[1], RED[0], 0.3 + 0.3 * t)], [0.6, mixHex(RED[1], RED[2], 0.1 + 0.24 * t)], [1, mixHex(RED[1], RED[2], 0.5 + 0.3 * t)]]), { clip: g });
    if (k) P.stroke([[x, -w], [x, 0]], rgba(RED[3], 0.5), 1.8, { clip: g });
    if (k) P.stroke([[x + 2, -w], [x + 2, 0]], rgba(RED[0], 0.4), 1.2, { clip: g });
  }
  // the light on its left shoulder, the shade down its right and under the roof's edge
  P.detail(ell(c - w * 0.2, -w * 0.5, w * 0.16, w * 0.3), rgba('#ffe0c0', 0.3), { clip: g, blur: 14 });
  P.detail(rect(c + w * 0.22, -w, w * 0.2, w), rgba(RED[3], 0.26), { clip: g, blur: 12 });
  P.detail(poly(ribbon([[c - w * 0.4, -w * 0.45], [c - w * 0.32, -w * 0.71], [c, -w * 0.86], [c + w * 0.32, -w * 0.71], [c + w * 0.4, -w * 0.45]], () => w * 0.1, { n: 1 })), rgba(RED[4], 0.32), { clip: g, blur: 6 });
  // where its big doors go: dark, and packed with hay to the top
  const dw = DOOR.half * w;
  const dh = DOOR.h * w;
  const dr = P.add(rect(c - dw, -dh, dw * 2, dh + 4), '#a8625c', true, { lw: 1.9 });
  hayFill(P, dr, [c - dw, -dh, c + dw, 2], 13, 21, { dir: (x) => Math.PI / 2 + (x - c) * 0.01, light: (x, y) => 0.6 + y * 0.002, len: 32, w: 13 });
  plank(P, c - dw - 7, -dh - 8, dw * 2 + 14, 9, 31, { C: CREAM });
  for (const s of [-1, 1]) plank(P, c + s * dw + (s > 0 ? 0 : -7), -dh, 7, dh + 3, 30 + s, { C: CREAM, nails: false });
  // the hayloft door, burst open, the hay coming out of it like dough
  const lw = LOFTDOOR.half * w;
  const sill = -LOFTDOOR.sill * w;
  const lt = sill - LOFTDOOR.h * w;
  P.add(rect(c - lw, lt, lw * 2, sill - lt), '#a8625c', true, { lw: 1.9 });
  for (const s of [-1, 1]) {
    // its two shutters flung back flat against the wall
    const x = c + s * lw + (s > 0 ? 4 : -4 - lw * 0.9);
    const d = P.add(rect(x, lt + 2, lw * 0.9, sill - lt - 2), RED[2], true, { lw: 1.7 });
    P.stroke([[x, lt + 2], [x + lw * 0.9, sill]], CREAM[1], 3.4, { clip: d });
    P.stroke([[x + lw * 0.9, lt + 2], [x, sill]], CREAM[2], 3.4, { clip: d });
    P.detail(rect(x, lt + 2, lw * 0.9, sill - lt - 2), 'rgba(0,0,0,0)', { stroke: CREAM[1], slw: 3 });
  }
  const bulge = poly(cr([[c - lw + 1, sill + 3], [c - lw - 3, sill - 14], [c - lw + 5, lt + 14], [c, lt + 6], [c + lw - 4, lt + 15], [c + lw + 4, sill - 12], [c + lw, sill + 3]], true, 6));
  strawEnds(P, [[c - lw, sill - 12], [c - 8, lt + 8], [c + 10, lt + 9], [c + lw, sill - 10]], 16, 33, { a: (x) => -Math.PI / 2 + (x - c) * 0.05, spread: 0.6, len: 9, w: 5 });
  P.add(bulge, lin(0, lt, 0, sill, [[0, HAY[0]], [0.5, HAY[1]], [1, HAY[2]]]), true, { lw: 1.8 });
  hayFill(P, bulge, [c - lw - 4, lt, c + lw + 4, sill + 3], 8, 41, { dir: (x, y) => Math.PI / 2 - (x - c) * 0.045, light: (x, y) => 0.96 - (y - lt) * 0.01, len: 28, w: 7 });
  // the cream trim, nailed along the roof's edge, and the beam with its pulley over the loft
  const rim = [q(-FRONT.half - 0.035, FRONT.eave - 0.06), q(-FRONT.knee[0], FRONT.knee[1] + 0.012), q(0, FRONT.peak + 0.014), q(FRONT.knee[0], FRONT.knee[1] + 0.012), q(FRONT.half + 0.035, FRONT.eave - 0.06)];
  const bent = [];
  rim.forEach((p, i) => {
    if (!i || i === rim.length - 1) return bent.push(p);
    for (const [o, u] of [[rim[i - 1], 0.16], [rim[i - 1], 0.05], [rim[i + 1], 0.05], [rim[i + 1], 0.16]]) bent.push([lerp(p[0], o[0], u), lerp(p[1], o[1], u)]);
  });
  const trim = P.add(poly(ribbon(bent, () => w * 0.052, { n: 1 })), lin(0, -w * 0.92, 0, -w * 0.4, [[0, CREAM[0]], [0.6, CREAM[1]], [1, CREAM[2]]]), true);
  P.stroke(bent.map(([x, y]) => [x, y + w * 0.018]), rgba(CREAM[3], 0.5), 2, { clip: trim });
  plank(P, c - 5, lt - 18, 10, 10, 50, { nails: false, tone: 0.1 });
  P.add(ell(c, lt - 3, 6, 6), lin(c - 6, 0, c + 6, 0, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.6 });
  P.detail(ell(c, lt - 3, 2, 2), IRON[3]);
}, { out: OWN, lw: 1.9 });
// one of its two big doors, hung at (0, 0) its top outer corner, `s` which side
export const barnDoor = (w, s) => piece(`ch:barndoor:${w}:${s}`, [s > 0 ? -w * DOOR.half - 4 : -4, -5, s > 0 ? 4 : w * DOOR.half + 4, w * DOOR.h + 5], (P) => {
  const dw = DOOR.half * w - 1;
  const h = DOOR.h * w;
  const x0 = s > 0 ? -dw : 0;
  const d = rect(x0, 0, dw, h);
  P.add(d, RED[1], true, { lw: 1.9 });
  for (let k = 0; k < 3; k++) P.detail(rect(x0 + (k * dw) / 3, 0, dw / 3 - 1.4, h), lin(0, 0, 0, h, [[0, mixHex(RED[1], RED[0], 0.3 * hash(k + s))], [1, mixHex(RED[2], RED[1], 0.4 * hash(k + 3))]]), { clip: d });
  for (const [a, b] of [[[x0 + 4, 5], [x0 + dw - 4, h - 5]], [[x0 + dw - 4, 5], [x0 + 4, h - 5]]]) P.add(poly(ribbon([a, b], () => 7.4, { n: 2, caps: false })), CREAM[1], true, { lw: 1.4, clip: d });
  for (const [x, y, ww, hh] of [[x0, 0, dw, 7], [x0, h - 7, dw, 7], [x0, 0, 7, h], [x0 + dw - 7, 0, 7, h]]) plank(P, x, y, ww, hh, x + y, { C: CREAM, nails: false, lw: 1.3 });
  P.detail(ell(s > 0 ? x0 + 4 : x0 + dw - 4, h * 0.52, 2, 3.4), 'rgba(0,0,0,0)', { stroke: IRON[3], slw: 1.7 });
}, { out: OWN, lw: 1.9 });
// the horse on the vane: nothing to point at, so it looks at its feet
export const vane = () => piece('ch:vane', [-26, -50, 26, 6], (P) => {
  P.add(poly(ribbon([[0, 4], [0, -20]], () => 3.4, { n: 2 })), IRON[1], true, { lw: 1.4 });
  P.add(poly(ribbon([[-22, -19], [22, -19]], () => 3, { n: 2 })), IRON[1], true, { lw: 1.4 });
  P.add(poly([[22, -24], [26, -19], [22, -14]]), IRON[1], true, { lw: 1.4 });
  P.add(poly(cr([[-15, -21], [-14, -29], [-18, -30], [-21, -22], [-21, -33], [-14, -37], [2, -36], [8, -44], [13, -43], [18, -30], [16, -27], [12, -30], [10, -33], [8, -27], [8, -21], [4, -21], [3, -28], [-8, -28], [-10, -21]], true, 5)), lin(0, -44, 0, -20, [[0, '#fff0b8'], [1, '#f0b060']]), true, { lw: 1.6 });
}, { out: OWN, lw: 1.5 });
export const loft = (w) => piece(`ch:loft:${w}`, [-5, -9, w + 5, 30], (P) => {
  for (const x of [16, w - 16]) P.add(poly([[x - 4, 6], [x + 4, 6], [x + 4, 28], [x - 4, 16]]), lin(0, 6, 0, 28, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.5 });
  plank(P, 0, 0, w, 7.5, 12);
  strawEnds(P, [[10, 2], [w * 0.5, 2], [w - 24, 2]], 14, 7, { a: Math.PI / 2, spread: 0.7, len: 9, w: 5 });
}, { out: OWN, lw: 1.5 });

// a round bale on its side, rolled so tight it's a spring: its foot at (0, 0)
export const bale = () => {
  const pc = piece('ch:bale', [-30, -44, 30, 6], (P) => {
    strawEnds(P, [[-20, -30], [0, -37], [20, -30], [23, -10]], 16, 6, { a: (x, y) => Math.atan2(y + 18, x), spread: 0.6, len: 4, w: 4 });
    const s = P.add(poly(cr([[-18, 3], [-24, -10], [-22, -26], [-10, -37], [9, -37], [21, -27], [24, -11], [18, 3]], true, 7)), lin(-22, -36, 18, 2, [[0, HAY[0]], [0.45, HAY[1]], [1, HAY[2]]]), true);
    // rolled up: one long mat of hay, round and round
    const l = [];
    for (let k = 0; k < 64; k++) l.push([Math.cos(k * 0.3) * (21 - k * 0.31), -17 + Math.sin(k * 0.3) * (18.5 - k * 0.27)]);
    P.detail(poly(ribbon(l, (u) => 3.4 - 1.6 * u, { n: 1 })), rgba(HAY[3], 0.5), { clip: s });
    P.stroke(l.map(([x, y]) => [x - 0.6, y - 2.2]), rgba('#fffbe0', 0.85), 1.7, { clip: s });
    for (const x of [-14, 14]) P.add(poly(ribbon(cr([[x * 0.9, 4], [x * 1.12, -16], [x * 0.84, -38]], false, 6), () => 3.4, { n: 1 })), '#f06c6c', true, { lw: 1.2, clip: s, lineClip: s });
    P.detail(ell(16, -8, 10, 18), rgba('#d88050', 0.24), { clip: s, blur: 4 });
  }, SOFT);
  pc.plant = false;
  return pc;
};

// ---------- things lost in the hay ----------
// two boots: somebody jumped in, and liked it
export const boot = () => piece('ch:boot', [-9, -30, 16, 6], (P) => {
  P.add(poly(cr([[-6, 5], [-5.4, -14], [5.4, -14], [6, 5]], true, 3)), CLOTH[2][2], true, { lw: 1.6 });
  const b = P.add(poly(cr([[-6.5, -10], [-6, -22], [-5, -27], [4, -28], [13, -25], [14, -20], [6, -18], [6.5, -10]], true, 5)), lin(-6, 0, 10, 0, [[0, '#d89c70'], [1, '#a86c5c']]), true, { lw: 1.7 });
  P.stroke([[-4, -26.6], [13, -23.6]], '#8c5450', 3, { clip: b });
  P.stroke([[-6, -12], [6, -12]], '#f8d8a0', 2.4, { clip: b });
}, { out: OWN, lw: 1.7 });
export const fork = () => piece('ch:fork', [-12, -76, 12, 8], (P) => {
  P.add(poly(ribbon([[0, 6], [1, -70]], () => 5, { n: 4 })), lin(-3, 0, 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.5 });
  P.add(poly(ribbon([[-7, -71], [8, -72]], () => 5.4, { n: 2 })), WOOD[1], true, { lw: 1.5 });
}, { out: OWN, lw: 1.5 });
// a cart wheel that never got dug out
export const oldWheel = (r) => piece(`ch:oldwheel:${r}`, [-r - 6, -r - 6, r + 6, r + 6], (P) => {
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    P.add(poly(ribbon([[0, 0], [Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86]], (u) => 4.4 + 1.4 * u, { n: 2 })), lin(0, -r, 0, r, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.4 });
  }
  const ring = new Path2D();
  ring.arc(0, 0, r, 0, 7);
  ring.arc(0, 0, r * 0.8, 0, 7, true);
  P.add(ring, lin(0, -r, 0, r, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.8 });
  const iron = new Path2D();
  iron.arc(0, 0, r * 0.99, 0, 7);
  P.add(iron, 'rgba(0,0,0,0)', false, { stroke: IRON[1], slw: 2 });
  P.add(ell(0, 0, r * 0.2, r * 0.2), lin(0, -8, 0, 8, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
  P.add(ell(0, 0, r * 0.08, r * 0.08), IRON[1], true, { lw: 1.3 });
}, { out: OWN, lw: 1.6 });
export const strawBit = (n) => piece(`ch:strawbit:${n}`, [-8, -3, 8, 3], (P) => {
  P.add(poly(ribbon(cr([[-6, 1], [0, -1 + n * 0.6], [6, 0.6]], false, 4), () => 2)), HAY[n % 3], true, { lw: 0.9 });
}, { out: OWN, lw: 0.9 });
