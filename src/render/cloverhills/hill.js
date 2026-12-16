// The hay hill and the barn it came out of. The barn was filled, and filled again, and burst: the hay poured out of every
// door and window until the barn stood on top of it.
import { piece, cr, poly, ell, lin, rgba, mixHex, ribbon, lerp, clamp } from '../bossart/kit.js';
import { hash, rect, plank, straw, strawEnds, hayFill, trefoil, cloverHead, HAY, WOOD, RED, CREAM, SLATE, IRON, CLOTH } from './paint.js';

// the whole hill, in the map's own places
export const hill = (L, key) => {
  const H = L.HILL;
  const x0 = H.left.at(-1)[0] - 22;
  const x1 = H.right.at(-1)[0] + 22;
  return piece(`ch:hill:${key}`, [x0, H.top - 12, x1, H.foot + 8], (P) => {
    const left = cr(H.left, false, 6);
    const right = cr(H.right, false, 6);
    const s = poly([...left, ...right.slice().reverse()]);
    strawEnds(P, H.left, 90, 3, { a: (x, y) => Math.PI * (0.62 + 0.14 * hash(y)), spread: 0.9, len: 15 });
    strawEnds(P, H.right, 90, 9, { a: (x, y) => Math.PI * (0.38 - 0.14 * hash(y)), spread: 0.9, len: 15 });
    P.add(s, lin(x0, 0, x1, 0, [[0, HAY[2]], [0.35, '#f0b840'], [0.7, HAY[2]], [1, HAY[3]]]), true, { lw: 2.6, lc: HAY[4] });
    const half = (x1 - x0) / 2;
    const light = (x, y) => {
      let t = 0.62 - ((x - H.mid) / half) * 0.3 + 0.1 * Math.sin(x * 0.03 + y * 0.02);
      for (const [a, b, sy] of L.HAY) {
        const d = y - sy;
        if (d > 0 && d < 92 && x > a - 14 && x < b + 14) t -= 0.5 * (1 - d / 92) ** 1.3;
      }
      return t;
    };
    const dir = (x, y) => Math.PI / 2 - clamp((x - H.mid) / half, -1, 1) * 0.95 + Math.sin(x * 0.021 + y * 0.013) * 0.35;
    // soft shade first: under every shelf, and down its far side
    for (const [a, b, y] of L.HAY) P.detail(ell((a + b) / 2, y + 34, (b - a) / 2 + 14, 44), rgba(HAY[4], 0.42), { clip: s, blur: 9 });
    P.detail(poly([[x1 - 90, H.top], [x1, H.top], [x1, H.foot + 10], [x1 - 150, H.foot + 10]]), rgba(HAY[4], 0.26), { clip: s, blur: 24 });
    hayFill(P, s, [x0, H.top, x1, H.foot], 5200, 1, { dir, light, len: 19, w: 1.7 });
    // locks of it, slid down and caught: each a lit hank with its shade under it
    for (let k = 0; k < 34; k++) {
      const y = lerp(H.top + 24, H.foot - 16, hash(k * 3.3));
      const x = lerp(x0 + 60, x1 - 60, hash(k * 5.7 + 1));
      const d = dir(x, y);
      const l = 22 + 26 * hash(k);
      const line = cr([[x - Math.cos(d) * l, y - Math.sin(d) * l], [x + 4 * (hash(k + 3) - 0.5), y], [x + Math.cos(d + 0.3) * l, y + Math.sin(d + 0.3) * l]], false, 6);
      P.band(s, line.map(([a, b]) => [a + 3, b + 5]), (u) => 11 * Math.sin(Math.PI * u) + 1, rgba(HAY[4], 0.3), { n: 1, blur: 2 });
      for (let q = -3; q <= 3; q++) P.stroke(line.map(([a, b], i) => [a + q * 1.7 * Math.sin((Math.PI * i) / (line.length - 1)), b]), rgba(mixHex(HAY[1 + (q > 0 ? 1 : 0)], HAY[0], 0.35 * hash(k + q) * (light(x, y) + 0.4)), 0.5), 1.6, { clip: s });
    }
    // clover and field flowers that came in with it, dried where they lie
    for (let k = 0; k < 20; k++) {
      const y = lerp(H.top + 40, H.foot - 20, hash(k * 4.3 + 2));
      // (between its two sides as they are at that height)
      const edge = (l) => l.reduce((p, q) => (Math.abs(q[1] - y) < Math.abs(p[1] - y) ? q : p))[0];
      const x = lerp(edge(left) + 45, edge(right) - 45, hash(k * 2.9 + 8));
      if (k % 3) cloverHead(P, x, y, 4.6, k % 2 ? ['#ffe8e0', '#f8b4b0', '#d87c8c', '#8c4848'] : ['#f0ecff', '#b4b8f0', '#7c84cc', '#443c74']);
      else trefoil(P, x, y, 5.6, k, { lw: 0.8, C: ['#e8f0a0', '#b8c860', '#8ca048', '#5c7038', '#4c5428'] });
    }
  }, { out: HAY[4], lw: 2.6 });
};
// a shelf of it, `w` long from 0, flat on top, a fringe hanging down its front into the hill
export const shelf = (w, n) => piece(`ch:shelf:${w}:${n}`, [-18, -13, w + 18, 66], (P) => {
  const topL = [];
  for (let x = 4; x <= w - 4; x += 26) topL.push([x, -0.5 - 1.6 * hash(n + x)]);
  const bot = [];
  for (let x = w - 8; x >= 8; x -= 28) bot.push([x, 30 + 15 * hash(n * 3 + x) + 8 * Math.sin((x / w) * Math.PI)]);
  const pts = [[-4, 4], ...topL, [w + 4, 4], [w + 6, 16], [w - 2, 26], ...bot, [2, 26], [-6, 16]];
  const s = poly(cr(pts, true, 5));
  strawEnds(P, topL, Math.round(w / 12), n, { a: -Math.PI / 2, spread: 2.4, len: 7, w: 1.7 });
  strawEnds(P, [[0, 8], [-4, 20]], 7, n + 1, { a: Math.PI * 0.85, spread: 1.1, len: 11 });
  strawEnds(P, [[w, 8], [w + 4, 20]], 7, n + 2, { a: Math.PI * 0.15, spread: 1.1, len: 11 });
  strawEnds(P, bot, Math.round(w / 7), n + 3, { a: Math.PI / 2, spread: 0.8, len: 15 });
  P.add(s, lin(0, -2, 0, 48, [[0, HAY[0]], [0.16, HAY[1]], [0.6, HAY[2]], [1, HAY[3]]]), true, { lw: 2, lc: HAY[4] });
  hayFill(P, s, [-8, -4, w + 8, 52], Math.round(w * 2.4), n * 7, { dir: (x, y) => (y < 9 ? (hash(x) - 0.5) * 0.7 : Math.PI / 2 + Math.sin(x * 0.06 + n) * 0.35), light: (x, y) => 1.02 - y / 48, len: 14, w: 1.6 });
  P.stroke(cr(topL.map(([x, y]) => [x, y + 2]), false, 4), rgba('#fffbd8', 0.85), 1.8, { clip: s });
}, { out: HAY[4], lw: 2, fade: [26, 58, 1] });
// loose ends under a shelf's front, hung from (0, 0): a few long, most short, every one its own way
export const fringe = (n) => piece(`ch:fringe:${n}`, [-36, -14, 36, 44], (P) => {
  for (let k = 0; k < 17; k++) {
    const x = -26 + 52 * hash(n * 7 + k * 1.3);
    const l = 8 + 26 * hash(n * 3 + k * 2) ** 2.2;
    const a = (hash(n + k * 3.7) - 0.5) * 1.5;
    const c = cr([[x - Math.sin(a) * 8, -10], [x + Math.sin(a) * l * 0.35, l * 0.4], [x + Math.sin(a) * l, l * (0.6 + 0.4 * Math.cos(a))]], false, 4);
    P.stroke(c, rgba(HAY[4], 0.42), 2.7);
    P.stroke(c, mixHex(HAY[1], HAY[3], 0.15 + 0.6 * hash(k * 5 + n)), 1.6);
  }
}, { out: HAY[4], lw: 0 });
// loose hay heaped against something standing on it
export const tuck = (w, n) => piece(`ch:tuck:${w}:${n}`, [-w / 2 - 14, -24, w / 2 + 14, 6], (P) => {
  const s = poly(cr([[-w / 2, 5], [-w * 0.3, -6], [-w * 0.08, -12 - 5 * hash(n)], [w * 0.2, -8], [w / 2, 5]], true, 6));
  strawEnds(P, [[-w * 0.44, 0], [-w * 0.1, -12], [w * 0.3, -6], [w * 0.46, 1]], Math.round(w / 5), n, { a: (x) => -Math.PI / 2 + (x / w) * 2.4, spread: 1.2, len: 9, w: 1.7 });
  P.add(s, lin(0, -16, 0, 5, [[0, HAY[0]], [0.5, HAY[1]], [1, HAY[2]]]), true, { lw: 1.6, lc: HAY[4] });
  hayFill(P, s, [-w / 2, -16, w / 2, 5], Math.round(w * 1.4), n, { dir: (x) => -Math.PI / 2 + (x / w) * 2.6, light: (x, y) => 0.55 - y * 0.03, len: 10, w: 1.4 });
}, { out: HAY[4], lw: 1.6 });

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
  P.add(side, lin(f[0], 0, f[0] + D[0], 0, [[0, RED[3]], [0.4, RED[2]], [1, RED[3]]]), true, { lw: 2.2, lc: RED[4] });
  for (let k = 1; k < 6; k++) P.stroke([[f[0] + (D[0] * k) / 6, 0], [f[0] + (D[0] * k) / 6, -w * 0.52]], rgba(RED[4], 0.6), 1.4, { clip: side });
  // its window, the hay shoving out of it
  const [wx, wy] = [f[0] + D[0] * 0.52, -w * 0.27];
  const win = P.add(rect(wx - 14, wy - 15, 28, 30), '#381430', true, { lw: 2, lc: RED[4] });
  hayFill(P, win, [wx - 16, wy - 8, wx + 16, wy + 16], 70, 5, { dir: () => Math.PI / 2 + 0.2, light: () => 0.6, len: 16, w: 2 });
  for (const s of [-1, 1]) plank(P, s > 0 ? wx + 14 : wx - 18, wy - 18, 4, 36, s + 3, { C: CREAM, nails: false, lw: 1.3 });
  plank(P, wx - 18, wy - 20, 36, 5, 4, { C: CREAM, nails: false, lw: 1.3 });
  strawEnds(P, [[wx - 12, wy + 12], [wx, wy + 17], [wx + 12, wy + 12]], 26, 4, { a: Math.PI / 2, spread: 0.9, len: 22, w: 2.4 });
  // the roof going back, steep then shallow, shingle over shingle
  const K = q(FRONT.knee[0], FRONT.knee[1]);
  const T = q(0, FRONT.peak);
  const ev = [e[0] + w * 0.03, e[1] + w * 0.045];
  for (const [a, b, n, t] of [[ev, K, 5, 0.12], [K, T, 4, 0]]) {
    const pl = poly([a, back(a), back(b), b]);
    P.add(pl, lin(b[0], b[1], a[0], a[1], [[0, mixHex(SLATE[1], SLATE[0], 0.3 - t)], [1, mixHex(SLATE[2], SLATE[1], 0.5 - t)]]), true, { lw: 2.2, lc: SLATE[4] });
    for (let r = 0; r < n; r++) {
      const at = (u, v) => {
        const p = [lerp(b[0], a[0], v), lerp(b[1], a[1], v)];
        return [p[0] + D[0] * u, p[1] + D[1] * u];
      };
      for (let k = -1; k < 8; k++) {
        const u = (k + (r % 2) * 0.5) / 7;
        const sh = poly(cr([at(u, r / n), at(u + 0.143, r / n), at(u + 0.143, (r + 0.86) / n), at(u + 0.07, (r + 1.08) / n), at(u, (r + 0.86) / n)], true, 3));
        P.detail(sh, mixHex(SLATE[2], hash(k * 3 + r * 7 + n) > 0.5 ? SLATE[1] : SLATE[3], 0.1 + 0.5 * hash(k + r * 5)), { clip: pl, stroke: rgba(SLATE[4], 0.6), slw: 1 });
      }
    }
    P.stroke([[b[0], b[1] + 1], back([b[0], b[1] + 1])], rgba(SLATE[0], 0.8), 1.8, { clip: pl });
  }
  // a hole in it, patched with somebody's quilt, hay poking out round the edge
  const [hx, hy] = [lerp(K[0], T[0], 0.36) + D[0] * 0.56, lerp(K[1], T[1], 0.36) + D[1] * 0.56];
  strawEnds(P, [[hx - 15, hy + 3], [hx - 2, hy - 10], [hx + 14, hy - 2], [hx + 12, hy + 12]], 22, 12, { a: (x, y) => Math.atan2(y - hy, x - hx), spread: 1, len: 8 });
  const pt = P.add(poly([[hx - 16, hy - 3], [hx + 10, hy - 12], [hx + 18, hy + 7], [hx - 6, hy + 15]]), CLOTH[3][1], true, { lw: 1.6, lc: CLOTH[3][4] });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) P.detail(poly([[hx - 15 + i * 9 + j * 5, hy - 2 - i * 3 + j * 9], [hx - 7 + i * 9 + j * 5, hy - 5 - i * 3 + j * 9], [hx - 3 + i * 9 + j * 5, hy + 3 - i * 3 + j * 9], [hx - 11 + i * 9 + j * 5, hy + 6 - i * 3 + j * 9]]), CLOTH[[1, 2, 4, 5, 1, 0][i * 2 + j]][1], { clip: pt });
  // the gable: upright boards, no two the same red, bellied out by what's behind them
  const g = poly(cr(gable.slice(0, 3), false, 4).concat(gable.slice(3, 6), cr(gable.slice(6), false, 4)));
  P.add(g, RED[1], true, { lw: 2.6, lc: RED[4] });
  const n = 13;
  for (let k = 0; k < n; k++) {
    const x = c - w * 0.38 + (k * w * 0.76) / n;
    const t = hash(k * 4.1 + 2);
    const bd = rect(x, -w, (w * 0.76) / n, w);
    P.detail(bd, lin(0, -w * 0.9, 0, 0, [[0, mixHex(RED[1], RED[0], 0.35 * t)], [0.6, mixHex(RED[1], RED[2], 0.2 + 0.3 * t)], [1, mixHex(RED[2], RED[3], 0.3 * t)]]), { clip: g });
    P.stroke([[x, -w], [x, 0]], rgba(RED[4], 0.7), 1.5, { clip: g });
    P.stroke([[x + 1.7, -w], [x + 1.7, 0]], rgba(RED[0], 0.4), 1, { clip: g });
    if (t > 0.55) for (let j = 0; j < 4; j++) straw(P, x + 1, -w * (0.12 + 0.6 * hash(k + j * 3)), (j % 2 ? 0 : Math.PI) + 0.5, 8, 0.8, { w: 1.5 });
  }
  P.detail(poly(ribbon([[c - w * 0.4, -w * 0.45], [c - w * 0.32, -w * 0.71], [c, -w * 0.86], [c + w * 0.32, -w * 0.71], [c + w * 0.4, -w * 0.45]], () => w * 0.1, { n: 1 })), rgba(RED[4], 0.35), { clip: g, blur: 5 });
  // two boards replaced with whatever was to hand
  for (const [u, y, h, C] of [[-0.31, 0.02, 0.19, SLATE], [0.255, 0.16, 0.16, CLOTH[3]]]) plank(P, c + u * w, -w * (y + h), w * 0.056, w * h, Math.round(u * 90), { C });
  // where its big doors go: dark, and packed with hay to the top
  const dw = DOOR.half * w;
  const dh = DOOR.h * w;
  const dr = P.add(rect(c - dw, -dh, dw * 2, dh + 4), '#381430', true, { lw: 2, lc: RED[4] });
  hayFill(P, dr, [c - dw, -dh, c + dw, 2], 340, 21, { dir: (x) => Math.PI / 2 + (x - c) * 0.012, light: (x, y) => 0.5 + y * 0.002, len: 17, w: 2 });
  plank(P, c - dw - 7, -dh - 8, dw * 2 + 14, 9, 31, { C: CREAM });
  for (const s of [-1, 1]) plank(P, c + s * dw + (s > 0 ? 0 : -7), -dh, 7, dh + 3, 30 + s, { C: CREAM, nails: false });
  // the hayloft door, burst open, the hay coming out of it like dough
  const lw = LOFTDOOR.half * w;
  const sill = -LOFTDOOR.sill * w;
  const lt = sill - LOFTDOOR.h * w;
  P.add(rect(c - lw, lt, lw * 2, sill - lt), '#381430', true, { lw: 2, lc: RED[4] });
  for (const s of [-1, 1]) {
    // its two shutters flung back flat against the wall
    const x = c + s * lw + (s > 0 ? 4 : -4 - lw * 0.9);
    const d = P.add(rect(x, lt + 2, lw * 0.9, sill - lt - 2), RED[2], true, { lw: 1.7, lc: RED[4] });
    P.stroke([[x, lt + 2], [x + lw * 0.9, sill]], CREAM[1], 3.4, { clip: d });
    P.stroke([[x + lw * 0.9, lt + 2], [x, sill]], CREAM[2], 3.4, { clip: d });
    P.detail(rect(x, lt + 2, lw * 0.9, sill - lt - 2), 'rgba(0,0,0,0)', { stroke: CREAM[1], slw: 3 });
  }
  const bulge = poly(cr([[c - lw + 1, sill + 3], [c - lw - 3, sill - 14], [c - lw + 5, lt + 14], [c, lt + 6], [c + lw - 4, lt + 15], [c + lw + 4, sill - 12], [c + lw, sill + 3]], true, 6));
  strawEnds(P, [[c - lw, sill - 12], [c - 8, lt + 8], [c + 10, lt + 9], [c + lw, sill - 10]], 26, 33, { a: (x) => -Math.PI / 2 + (x - c) * 0.06, spread: 1.3, len: 11 });
  P.add(bulge, lin(0, lt, 0, sill, [[0, HAY[0]], [0.5, HAY[1]], [1, HAY[2]]]), true, { lw: 1.8, lc: HAY[4] });
  hayFill(P, bulge, [c - lw - 4, lt, c + lw + 4, sill + 3], 260, 41, { dir: (x, y) => Math.PI / 2 - (x - c) * 0.05, light: (x, y) => 0.85 - (y - lt) * 0.009, len: 13, w: 1.8 });
  // the cream trim, nailed along the roof's edge, and the beam with its pulley over the loft
  const rim = [q(-FRONT.half - 0.035, FRONT.eave - 0.06), q(-FRONT.knee[0], FRONT.knee[1] + 0.012), q(0, FRONT.peak + 0.014), q(FRONT.knee[0], FRONT.knee[1] + 0.012), q(FRONT.half + 0.035, FRONT.eave - 0.06)];
  for (const [a, b] of [[rim[0], rim[1]], [rim[4], rim[3]], [rim[1], rim[2]], [rim[3], rim[2]]]) {
    const bd = P.add(poly(ribbon([a, b], () => w * 0.042, { n: 2, caps: false })), lin(0, -w * 0.9, 0, -w * 0.4, [[0, CREAM[0]], [1, CREAM[2]]]), true, { lw: 2, lc: CREAM[4] });
    P.stroke([[a[0], a[1] + 2], [b[0], b[1] + 2]], rgba(CREAM[3], 0.5), 1.2, { clip: bd });
  }
  for (const p of rim) P.add(ell(p[0], p[1], w * 0.026, w * 0.026), CREAM[1], true, { lw: 1.7, lc: CREAM[4] });
  plank(P, c - 5, lt - 18, 10, 10, 50, { nails: false, tone: 0.1 });
  P.add(ell(c, lt - 3, 6, 6), lin(c - 6, 0, c + 6, 0, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.6, lc: IRON[4] });
  P.detail(ell(c, lt - 3, 2, 2), IRON[4]);
}, { out: RED[4], lw: 2.4 });
// one of its two big doors, hung at (0, 0) its top outer corner, `s` which side
export const barnDoor = (w, s) => piece(`ch:barndoor:${w}:${s}`, [s > 0 ? -w * DOOR.half - 4 : -4, -5, s > 0 ? 4 : w * DOOR.half + 4, w * DOOR.h + 5], (P) => {
  const dw = DOOR.half * w - 1;
  const h = DOOR.h * w;
  const x0 = s > 0 ? -dw : 0;
  const d = rect(x0, 0, dw, h);
  P.add(d, RED[1], true, { lw: 2, lc: RED[4] });
  for (let k = 0; k < 4; k++) P.detail(rect(x0 + (k * dw) / 4, 0, dw / 4 - 1, h), lin(0, 0, 0, h, [[0, mixHex(RED[1], RED[0], 0.3 * hash(k + s))], [1, mixHex(RED[2], RED[1], 0.4 * hash(k + 3))]]), { clip: d });
  for (const [a, b] of [[[x0 + 4, 5], [x0 + dw - 4, h - 5]], [[x0 + dw - 4, 5], [x0 + 4, h - 5]]]) P.add(poly(ribbon([a, b], () => 7.4, { n: 2, caps: false })), CREAM[1], true, { lw: 1.4, lc: CREAM[4], clip: d });
  for (const [x, y, ww, hh] of [[x0, 0, dw, 7], [x0, h - 7, dw, 7], [x0, 0, 7, h], [x0 + dw - 7, 0, 7, h]]) plank(P, x, y, ww, hh, x + y, { C: CREAM, nails: false, lw: 1.3 });
  P.detail(ell(s > 0 ? x0 + 4 : x0 + dw - 4, h * 0.52, 2, 3.4), 'rgba(0,0,0,0)', { stroke: IRON[4], slw: 1.7 });
}, { out: RED[4], lw: 2 });
// the horse on the vane: nothing to point at, so it looks at its feet
export const vane = () => piece('ch:vane', [-26, -50, 26, 6], (P) => {
  P.stroke([[0, 4], [0, -20]], IRON[4], 4);
  P.stroke([[0, 4], [0, -20]], IRON[1], 1.8);
  P.add(poly(ribbon([[-22, -19], [22, -19]], () => 3, { n: 2 })), IRON[1], true, { lw: 1.4, lc: IRON[4] });
  P.add(poly([[22, -24], [26, -19], [22, -14]]), IRON[1], true, { lw: 1.4, lc: IRON[4] });
  P.add(poly(cr([[-15, -21], [-14, -29], [-18, -30], [-21, -22], [-21, -33], [-14, -37], [2, -36], [8, -44], [13, -43], [18, -30], [16, -27], [12, -30], [10, -33], [8, -27], [8, -21], [4, -21], [3, -28], [-8, -28], [-10, -21]], true, 5)), lin(0, -44, 0, -20, [[0, '#ffe8a0'], [1, '#d08838']]), true, { lw: 1.6, lc: '#5c3018' });
}, { out: IRON[4], lw: 1.5 });
export const loft = (w) => piece(`ch:loft:${w}`, [-5, -9, w + 5, 30], (P) => {
  for (const x of [16, w - 16]) P.add(poly([[x - 4, 6], [x + 4, 6], [x + 4, 28], [x - 4, 16]]), lin(0, 6, 0, 28, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.5, lc: WOOD[4] });
  plank(P, 0, 0, w, 7.5, 12);
  strawEnds(P, [[10, 2], [w * 0.5, 2], [w - 24, 2]], 20, 7, { a: Math.PI / 2, spread: 1.2, len: 11 });
  for (let k = 0; k < 26; k++) straw(P, 4 + (w - 20) * hash(k), -1 + 2 * hash(k + 2), (hash(k + 5) - 0.5) * 0.7, 12, 0.5 + 0.5 * hash(k * 3), { w: 1.7 });
}, { out: WOOD[4], lw: 1.5 });

// a round bale on its side, rolled so tight it's a spring: its foot at (0, 0)
export const bale = () => piece('ch:bale', [-27, -40, 27, 5], (P) => {
  strawEnds(P, [[-20, -30], [0, -37], [20, -30], [23, -10]], 20, 6, { a: (x, y) => Math.atan2(y + 18, x), spread: 1, len: 6, w: 1.6 });
  const s = P.add(poly(cr([[-18, 3], [-23, -10], [-21, -26], [-9, -36], [8, -36], [20, -27], [23, -11], [18, 3]], true, 7)), lin(-20, -36, 18, 2, [[0, HAY[0]], [0.4, HAY[1]], [1, HAY[2]]]), true, { lw: 2, lc: HAY[4] });
  const l = [];
  for (let k = 0; k < 52; k++) l.push([Math.cos(k * 0.36) * (20 - k * 0.36), -17 + Math.sin(k * 0.36) * (18 - k * 0.32)]);
  P.stroke(cr(l, false, 2), rgba(HAY[3], 0.85), 2, { clip: s });
  P.stroke(cr(l.map(([x, y]) => [x - 0.8, y - 1.4]), false, 2), rgba(HAY[0], 0.9), 1.2, { clip: s });
  for (let k = 0; k < 60; k++) {
    const a = hash(k) * 7;
    const r = 4 + 17 * hash(k + 3);
    straw(P, Math.cos(a) * r, -17 + Math.sin(a) * r * 0.9, a + 1.57, 7, 0.4 + 0.6 * hash(k * 3), { clip: s, w: 1.1 });
  }
  P.stroke(cr([[-13, 3], [-15, -16], [-12, -36]], false, 6), '#e04858', 2.6, { clip: s });
  P.stroke(cr([[14, 3], [16, -16], [12, -36]], false, 6), '#e04858', 2.6, { clip: s });
}, { out: HAY[4], lw: 2 });

// ---------- things lost in the hay ----------
// two boots: somebody jumped in, and liked it
export const boot = () => piece('ch:boot', [-9, -30, 16, 6], (P) => {
  P.add(poly(cr([[-6, 5], [-5.4, -14], [5.4, -14], [6, 5]], true, 3)), CLOTH[2][2], true, { lw: 1.6, lc: CLOTH[2][4] });
  const b = P.add(poly(cr([[-6.5, -10], [-6, -22], [-5, -27], [4, -28], [13, -25], [14, -20], [6, -18], [6.5, -10]], true, 5)), lin(-6, 0, 10, 0, [[0, '#c07c4c'], [1, '#844634']]), true, { lw: 1.7, lc: '#44202c' });
  P.stroke([[-4, -26.6], [13, -23.6]], '#44202c', 2.6, { clip: b });
  P.stroke([[-6, -12], [6, -12]], '#e8b070', 2, { clip: b });
}, { out: '#44202c', lw: 1.7 });
export const fork = () => piece('ch:fork', [-12, -76, 12, 8], (P) => {
  P.add(poly(ribbon([[0, 6], [1, -70]], () => 5, { n: 4 })), lin(-3, 0, 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.5, lc: WOOD[4] });
  P.add(poly(ribbon([[-7, -71], [8, -72]], () => 5.4, { n: 2 })), WOOD[1], true, { lw: 1.5, lc: WOOD[4] });
}, { out: WOOD[4], lw: 1.5 });
// a cart wheel that never got dug out
export const oldWheel = (r) => piece(`ch:oldwheel:${r}`, [-r - 6, -r - 6, r + 6, r + 6], (P) => {
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    P.add(poly(ribbon([[0, 0], [Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86]], (u) => 4.4 + 1.4 * u, { n: 2 })), lin(0, -r, 0, r, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.4, lc: WOOD[4] });
  }
  const ring = new Path2D();
  ring.arc(0, 0, r, 0, 7);
  ring.arc(0, 0, r * 0.8, 0, 7, true);
  P.add(ring, lin(0, -r, 0, r, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.8, lc: WOOD[4] });
  const iron = new Path2D();
  iron.arc(0, 0, r * 0.99, 0, 7);
  P.add(iron, 'rgba(0,0,0,0)', false, { stroke: IRON[1], slw: 2 });
  P.add(ell(0, 0, r * 0.2, r * 0.2), lin(0, -8, 0, 8, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6, lc: WOOD[4] });
  P.add(ell(0, 0, r * 0.08, r * 0.08), IRON[1], true, { lw: 1.3, lc: IRON[4] });
}, { out: WOOD[4], lw: 1.6 });
export const strawBit = (n) => piece(`ch:strawbit:${n}`, [-8, -3, 8, 3], (P) => {
  P.add(poly(ribbon(cr([[-6, 1], [0, -1 + n * 0.6], [6, 0.6]], false, 4), () => 2)), HAY[n % 3], true, { lw: 0.9, lc: HAY[4] });
}, { out: HAY[4], lw: 0.9 });
