// Lighthouse Point: the rock, with a hollow cut in it and a small light set there for every boat that ever came home; the
// lighthouse, which is only the oldest and biggest lantern of the lot; Lark's house under its folded paper hat, and the line
// where the poems hang to dry.
import { cr, piece, poly, ell, lin, rad, rgba, mixHex, lerp, clamp } from '../bossart/kit.js';
import { INK, DYE, BAMBOO, BOARD, ROCK, hash, rect, soft, smooth, sumi, paper, hoops, cane, lash } from './paint.js';

// ---------- the rock ----------
// A slice of it, `w` wide: `prof` its top line [x, y] with y up from the water (minus); `x0` where it stands, so the stones
// carry on into the next slice. `cells` its hollows [x, y] (layout.js), `steps` true where the path is cut in steps.
export const FOOT = 12;
// where the rock stops and the last of the boards go on over the deep: boulders, heaped. `h` how high the way stands here;
// (0, 0) the rock's edge at the waterline
export const rockend = (h) => piece(`ll:rockend:${h}`, [-30, -h - 4, 40, FOOT + 6], (P) => {
  const n = Math.round(h / 21);
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    const [x, y] = [lerp(-7, 9, u ** 0.7) + 5 * (hash(k * 3.3) - 0.5), lerp(-h + 19, -1, u)];
    const [rx, ry] = [17 + 5 * u, 13.5 + 2 * hash(k)];
    const r = P.add(smooth([[x - rx, y + 2], [x - rx * 0.7, y - ry * 0.8], [x, y - ry], [x + rx * 0.8, y - ry * 0.66], [x + rx, y + 1], [x + rx * 0.7, y + ry * 0.8], [x - rx * 0.2, y + ry], [x - rx * 0.84, y + ry * 0.7]], 5), lin(0, y - ry, 0, y + ry, [[0, mixHex(ROCK[0], ROCK[1], 0.3 + 0.5 * u)], [0.5, mixHex(ROCK[1], ROCK[2], 0.3 + 0.7 * u)], [1, ROCK[3]]]), true, { lw: 2, lc: ROCK[4] });
    P.detail(ell(x + 2, y - ry * 0.5, rx * 0.36, 1.7, -0.1), rgba('#ffffff', 0.45), { clip: r });
    if (k === n) P.detail(rect(x - 30, y - 5, 60, 30), lin(0, y - 5, 0, y + 8, [[0, rgba(DYE.teal[3], 0)], [1, rgba(DYE.teal[3], 0.7)]]), { clip: r });
  }
}, { out: ROCK[4] });

export const rock = (w, prof, x0, cells, roof) => piece(`ll:rock:${w}:${x0}:${roof}:${prof.flat().join(',')}:${cells.flat().join(',')}`, [-3, Math.min(...prof.map((p) => p[1])) - 10, w + 3, FOOT + 6], (P) => {
  const yAt = (x) => {
    const i = clamp(prof.findIndex((p) => p[0] >= x), 1, prof.length - 1);
    const [a, b] = [prof[i - 1], prof[i]];
    return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1), 0, 1));
  };
  // (painted past its box on both sides, so that the slices meet on a clean cut)
  const low = [];
  for (let x = w + 8; x >= -8; x -= 6) low.push([x, FOOT - 5 + 3.4 * Math.sin((x + x0) * 0.037) + 2 * Math.sin((x + x0) * 0.093)]);
  const s = poly([[-8, prof[0][1]], ...prof, [w + 8, prof.at(-1)[1]], ...low]);
  // (`roof`: the top of the whole point, so that the slices shade as one)
  const top = roof;
  P.detail(s, lin(0, top, 0, FOOT, [[0, ROCK[1]], [0.45, ROCK[2]], [1, ROCK[3]]]));
  // stones: big, rounded, fitted to each other by the sea; laid out on one grid for the whole point
  const [gw, gh] = [46, 30];
  for (let j = Math.floor((top - 10) / gh); j <= 1; j++) {
    for (let i = Math.floor((x0 - 40) / gw); i * gw < x0 + w + 50; i++) {
      const q = i * 7.3 + j * 13.7;
      const cx = i * gw + (j % 2 ? gw / 2 : 0) + 10 * (hash(q) - 0.5) - x0;
      const cy = j * gh + 8 * (hash(q + 3) - 0.5);
      const [rx, ry] = [gw * (0.5 + 0.1 * hash(q + 5)), gh * (0.52 + 0.08 * hash(q + 7))];
      const t = hash(q + 9);
      const c = mixHex(mixHex(ROCK[1], ROCK[2], t), ROCK[3], clamp((cy - top) / (FOOT - top), 0, 1) * 0.55);
      const r = smooth([[cx - rx, cy + ry * 0.2], [cx - rx * 0.8, cy - ry * 0.7], [cx - rx * 0.1, cy - ry], [cx + rx * 0.76, cy - ry * 0.76], [cx + rx, cy + ry * 0.1], [cx + rx * 0.7, cy + ry * 0.84], [cx - rx * 0.2, cy + ry], [cx - rx * 0.86, cy + ry * 0.8]], 4);
      P.detail(r, rgba(ROCK[4], 0.5), { clip: s });
      P.detail(smooth([[cx - rx * 0.93, cy + ry * 0.16], [cx - rx * 0.74, cy - ry * 0.64], [cx - rx * 0.1, cy - ry * 0.92], [cx + rx * 0.7, cy - ry * 0.7], [cx + rx * 0.93, cy + ry * 0.06], [cx + rx * 0.62, cy + ry * 0.74], [cx - rx * 0.2, cy + ry * 0.9], [cx - rx * 0.8, cy + ry * 0.7]], 4), lin(0, cy - ry, 0, cy + ry, [[0, mixHex(c, ROCK[0], 0.42)], [0.4, c], [1, mixHex(c, ROCK[3], 0.4)]]), { clip: s });
      if (t > 0.6) P.detail(ell(cx - rx * 0.2, cy - ry * 0.56, rx * 0.34, ry * 0.14, -0.1), rgba('#ffffff', 0.4), { clip: s });
      if (t < 0.14 && cy < -34) for (let k = 0; k < 3; k++) sumi(P, [[cx + rx * 0.6 + k * 3, cy + ry * 0.4], [cx + rx * 0.6 + k * 6 - 4, cy - 4], [cx + rx * 0.6 + k * 8 - 9, cy - 11]], 2.4, { c: k % 2 ? DYE.teal[2] : DYE.teal[3], clip: s });
    }
  }
  // the hollows
  for (const [x, y] of cells) {
    P.detail(smooth([[x - 10, y + 2], [x - 10, y - 12], [x - 6, y - 20], [x, y - 23], [x + 6, y - 20], [x + 10, y - 12], [x + 10, y + 2]], 5), ROCK[4], { clip: s });
    P.detail(smooth([[x - 7.6, y], [x - 7.6, y - 12], [x - 4.6, y - 18], [x, y - 20], [x + 4.6, y - 18], [x + 7.6, y - 12], [x + 7.6, y]], 5), '#352c68', { clip: s });
    P.detail(soft(x - 12, y - 0.5, 24, 5, 2), ROCK[4], { clip: s });
    P.detail(soft(x - 10.8, y + 0.3, 21.6, 3.2, 1.4), ROCK[0], { clip: s });
  }
  // dark and furred with weed where the tide stands
  P.detail(rect(-3, -15, w + 6, FOOT + 22), lin(0, -15, 0, 4, [[0, rgba(DYE.teal[3], 0)], [1, rgba(DYE.teal[3], 0.75)]]), { clip: s });
  for (let x = 6 - (x0 % 17); x < w; x += 17) {
    const h = 5 + 8 * hash(x + x0);
    sumi(P, [[x, -7 - h * 0.4], [x + 2, -2], [x - 1, h * 0.5]], 4.4, { c: hash(x + x0 + 1) > 0.5 ? DYE.teal[2] : '#2c8078', clip: s });
  }
  P.stroke(low, ROCK[4], 2);
  // the path along the top: flat stones, worn pale
  const inner = prof.filter(([x], i, a) => !i || x > a[i - 1][0]);
  const path = [[-8, inner[0][1]], ...inner, [w + 8, inner.at(-1)[1]]];
  P.detail(poly([...path, ...path.slice().reverse().map(([x, y]) => [x, y + 8.6])]), lin(0, top, 0, top + 12, [[0, '#fff4ec'], [1, '#e0cce0']]), { clip: s });
  for (let x = 9 - (x0 % 23); x < w; x += 23) P.stroke([[x, yAt(clamp(x, 0, w))], [x + 1.6, yAt(clamp(x, 0, w)) + 8.4]], rgba(ROCK[4], 0.65), 1.4, { clip: s });
  P.stroke(path.map(([x, y]) => [x, y + 9]), rgba(ROCK[4], 0.8), 1.6, { clip: s });
  P.stroke(path, ROCK[4], 2.3);
  P.stroke(path.map(([x, y]) => [x, y + 1.9]), '#ffffff', 1.4, { clip: s });
}, { lw: 0 });
// one light for one boat, its foot at (0, 0): a twist of paper round a wick
export const boatlight = (k) => piece(`ll:boatlight:${k}`, [-7, -15, 7, 2], (P) => {
  const C = DYE[['gold', 'red', 'rose', 'paper', 'teal'][k % 5]];
  const b = poly(cr([[-4.4, 0], [-5.2, -6], [-2.6, -12], [2.6, -12], [5.2, -6], [4.4, 0]], true, 4));
  paper(P, b, C, [-5, -12, 5, 0], { light: [0, -5, 8], lw: 1.6, fibres: 1 });
  P.stroke([[-5, -6], [0, -5], [5, -6]], rgba(C[3], 0.5), 0.8, { clip: b });
}, { out: INK });
// sea lavender, in a crack
export const lavender = (k) => piece(`ll:lavender:${k}`, [-14, -20, 14, 3], (P) => {
  for (let j = 0; j < 5; j++) {
    const a = (j - 2) * 0.28 + 0.1 * (hash(k * 3 + j) - 0.5);
    const l = 12 + 5 * hash(k + j * 2);
    const tip = [Math.sin(a) * l, -Math.cos(a) * l];
    P.stroke(cr([[j - 2, 1], [tip[0] * 0.4, tip[1] * 0.6], tip], false, 4), '#173c54', 3);
    P.stroke(cr([[j - 2, 1], [tip[0] * 0.4, tip[1] * 0.6], tip], false, 4), DYE.teal[2], 1.6);
    for (const [dx, dy, r] of [[0, 0, 3.2], [-2.6, 3, 2.4], [2.6, 3.4, 2.4]]) P.add(ell(tip[0] + dx, tip[1] + dy, r, r * 0.86), [DYE.violet[1], DYE.violet[2], DYE.rose[1]][(j + Math.round(dy)) % 3], true, { lw: 1.3, lc: DYE.violet[4] });
  }
}, { out: INK });

// ---------- the lighthouse ----------
// (0, 0) the middle of its foot; `h1` the balcony and `h2` the gallery above it, `w1`, `w2` how wide each is. The great
// lantern in its cage is drawn live (it gutters).
export const LIGHT = { door: 0, lamp: -40, r: [31, 33], windows: [[0, -78], [0, -150]] };
export const tower = (h1, h2) => piece(`ll:tower:${h1}:${h2}`, [-58, -h2 - 4, 58, 6], (P) => {
  const b = P.add(poly(cr([[-42, 1], [-38, -h2 * 0.3], [-32, -h2 * 0.7], [-30, -h2]], false, 6).concat(cr([[30, -h2], [32, -h2 * 0.7], [38, -h2 * 0.3], [42, 1]], false, 6))), lin(-42, 0, 42, 0, [[0, '#ffffff'], [0.4, '#fff6ee'], [0.75, '#e8d4e4'], [1, '#b8a0cc']]), true, { lw: 3, lc: INK });
  const cl = { clip: b };
  // a wave climbing it, brushed round and round by sixty years of keepers with one pot of blue
  const wave = (y, k) => {
    const l = cr([[-50, y + 20], [-22, y + 14], [8, y + 2], [50, y - 20]], false, 8);
    P.detail(poly([...l, ...l.slice().reverse().map(([x, q]) => [x, q + 17])]), lin(-44, 0, 44, 0, [[0, DYE.indigo[1]], [0.7, DYE.indigo[2]], [1, DYE.indigo[3]]]), cl);
    for (let j = 0; j < 5; j++) {
      const x = -34 + j * 17;
      const q = y + 12 - j * 7.4 + (j > 2 ? -3 : 0);
      sumi(P, [[x - 8, q + 7], [x - 5, q - 3], [x + 2, q - 5], [x + 4, q + 0.6], [x, q + 2]], 3.4, { c: k % 2 ? '#ffffff' : '#fffdf4', ...cl });
    }
    P.stroke(l, INK, 1.8, cl);
  };
  [-34, -96, -158].forEach((y, k) => wave((y * h2) / 204, k));
  // one red fish that got out of the water
  P.detail(poly(cr([[-20, -h2 * 0.62], [-12, -h2 * 0.66], [-3, -h2 * 0.64], [4, -h2 * 0.68], [4, -h2 * 0.6], [-3, -h2 * 0.615], [-11, -h2 * 0.595]], true, 5)), DYE.red[2], cl);
  P.detail(ell(-15, -h2 * 0.632, 1.3, 1.3), '#ffffff', cl);
  // windows, with sills
  for (const [x, y] of LIGHT.windows) {
    if (-y > h2 - 20) continue;
    P.add(soft(x - 8, y - 11, 16, 21, 8), lin(0, y - 10, 0, y + 10, [[0, '#fff4c0'], [1, '#ffc060']]), true, { lw: 2.1, lc: INK });
    P.stroke([[x, y - 11], [x, y + 10]], INK, 1.5);
    P.stroke([[x - 8, y], [x + 8, y]], INK, 1.5);
    P.add(soft(x - 11, y + 9, 22, 4.4, 1.6), ROCK[0], true, { lw: 1.8, lc: INK });
  }
  // the door
  const d = P.add(poly(cr([[-15, 1], [-15, -26], [-9, -37], [0, -40], [9, -37], [15, -26], [15, 1]], false, 5)), lin(-15, 0, 15, 0, [[0, DYE.red[1]], [1, DYE.red[3]]]), true, { lw: 2.6, lc: INK });
  for (const x of [-7, 0, 7]) P.stroke([[x, 0], [x, -38]], rgba(DYE.red[4], 0.5), 1.3, { clip: d });
  P.add(ell(0, -27, 4.6, 4.6), '#fff0b0', true, { lw: 1.7, lc: INK });
  P.add(ell(10, -14, 1.9, 1.9), '#ffd060', true, { lw: 1.3, lc: INK });
  // stones round its foot
  for (const [x, w] of [[-38, 12], [-25, 9], [27, 10], [40, 12]]) P.add(ell(x, -2, w, 5.4), rad(x - 3, -5, w, [[0, ROCK[0]], [1, ROCK[2]]]), true, { lw: 2, lc: INK });
}, { out: INK });
// a round walk about the tower: `w` wide, its floor at 0, on brackets; its railing stands behind you
export const walk = (w, half, posts = 9) => piece(`ll:walk:${w}:${half}:${posts}`, [-w / 2 - 6, -28, w / 2 + 6, 34], (P) => {
  const h = w / 2;
  for (const s of [-1, 1]) P.add(poly(cr([[s * (half - 2), 8], [s * (h - 8), 8], [s * (lerp(half, h, 0.5)), 15], [s * (half + 1), 30], [s * (half - 2), 30]], true, 5)), lin(0, 6, 0, 30, [[0, ROCK[1]], [1, ROCK[3]]]), true, { lw: 2.2, lc: INK });
  for (let k = 0; k < posts; k++) {
    const x = -h + 3 + ((w - 6) * k) / (posts - 1);
    P.stroke([[x, 1], [x, -21]], INK, 4.4);
    P.stroke([[x, 1], [x, -21]], DYE.indigo[1], 2.2);
    P.add(ell(x, -23, 3, 3), '#ffd060', true, { lw: 1.5, lc: INK });
  }
  for (const y of [-20, -10]) {
    P.stroke([[-h + 3, y], [h - 3, y]], INK, 4);
    P.stroke([[-h + 3, y], [h - 3, y]], DYE.indigo[1], 2);
  }
  const f = P.add(soft(-h - 2, -1, w + 4, 10, 3), lin(0, -1, 0, 9, [[0, '#ffffff'], [0.4, ROCK[0]], [1, ROCK[1]]]), true, { lw: 2.4, lc: INK });
  for (let x = -h + 12; x < h; x += 18) P.stroke([[x, 0], [x, 9]], rgba(ROCK[3], 0.6), 1.2, { clip: f });
}, { out: INK });
// the great lantern: its middle (0, 0); then the cage and the roof that keep the rain off it
export const greatlamp = () => piece('ll:greatlamp', [-36, -38, 36, 38], (P) => {
  const [rx, ry] = LIGHT.r;
  const b = smooth([[-14, -ry], [14, -ry], [rx - 5, -ry * 0.62], [rx, 0], [rx - 5, ry * 0.62], [14, ry], [-14, ry], [-rx + 5, ry * 0.62], [-rx, 0], [-rx + 5, -ry * 0.62]], 6);
  paper(P, b, DYE.gold, [-rx, -ry, rx, ry], { light: [0, 2, 40], lw: 2.8, seed: 21, fibres: 16, fade: 0.6 });
  hoops(P, b, [-24, -16, -8, 0, 8, 16, 24].map((y) => [[-rx - 2, y - 2], [0, y + 3], [rx + 2, y - 2]]), DYE.gold, { a: 0.5, w: 1.4 });
  for (const y of [-ry, ry]) P.add(soft(-16, y - 2.6, 32, 5.4, 2), INK, true, { lw: 1.4 });
  // patched, by a careful hand, more than once
  for (const [x, y, a] of [[-15, 11, 0.2], [13, -14, -0.3], [17, 12, 0.5]]) {
    const r = (dx, dy) => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
    P.detail(poly([r(-5, -4), r(5, -4), r(5, 4), r(-5, 4)]), rgba('#fffdf0', 0.85), { clip: b });
    for (const q of [-3, 0, 3]) for (const s of [-4, 4]) P.stroke([r(q, s - 1.4), r(q, s + 1.4)], DYE.red[3], 0.9, { clip: b });
  }
}, { out: INK });
export const cage = () => piece('ll:cage', [-46, -76, 46, 38], (P) => {
  for (const x of [-35, 35]) {
    P.stroke([[x, 36], [x, -34]], INK, 5.6);
    P.stroke([[x, 36], [x, -34]], DYE.indigo[1], 3);
  }
  P.add(soft(-39, 31, 78, 6, 2), ROCK[0], true, { lw: 2.1, lc: INK });
  const r = P.add(poly(cr([[-43, -32], [-30, -42], [-13, -57], [0, -66], [13, -57], [30, -42], [43, -32]], false, 6)), lin(-43, 0, 43, 0, [[0, DYE.red[1]], [0.5, DYE.red[2]], [1, DYE.red[3]]]), true, { lw: 2.8, lc: INK });
  for (const x of [-26, -13, 0, 13, 26]) P.stroke(cr([[x * 0.2, -66], [x * 0.7, -48], [x * 1.3, -32]], false, 4), rgba(DYE.red[4], 0.5), 1.5, { clip: r });
  P.stroke(cr([[-26, -41], [-12, -53], [-3, -61]], false, 5), rgba('#ffffff', 0.7), 2, { clip: r });
  P.add(soft(-45, -35, 90, 6, 2.6), '#ffd060', true, { lw: 2.1, lc: INK });
  P.add(ell(0, -69, 4.4, 4.4), '#ffd060', true, { lw: 1.9, lc: INK });
}, { out: INK });

// ---------- Lark's house ----------
// White, narrow and shy, under a hat folded out of one enormous page. (0, 0) the middle of its doorstep
export const LARK = { window: [-27, -46], lamp: [25, -54] };
export const larkhouse = () => piece('ll:larkhouse', [-76, -150, 76, 5], (P) => {
  const w = P.add(poly([[-45, 1], [-47, -78], [47, -78], [45, 1]]), lin(-46, 0, 46, 0, [[0, '#ffffff'], [0.55, '#fbf0f4'], [1, '#ccbcdc']]), true, { lw: 2.8, lc: INK });
  for (const x of [-46, 46]) P.detail(rect(x - 3.4, -80, 6.8, 82), BOARD[2], { clip: w });
  P.detail(rect(-48, -15, 96, 17), DYE.teal[1], { clip: w });
  for (let k = 0; k < 8; k++) sumi(P, [[-46 + k * 12.4, -9], [-41 + k * 12.4, -14], [-35 + k * 12.4, -12], [-36 + k * 12.4, -8]], 2.4, { c: DYE.indigo[2], clip: w });
  // the round window, its curtain nearly shut
  const [wx, wy] = LARK.window;
  const g = P.add(ell(wx, wy, 11.4, 11.4), '#ffd888', true, { lw: 2.4, lc: INK });
  P.detail(poly([[wx - 13, wy - 13], [wx - 1, wy - 13], [wx - 3, wy + 13], [wx - 13, wy + 13]]), DYE.violet[1], { clip: g });
  P.detail(poly([[wx + 13, wy - 13], [wx + 4, wy - 13], [wx + 3, wy + 13], [wx + 13, wy + 13]]), DYE.violet[1], { clip: g });
  for (const x of [-9, -5, 7]) P.stroke([[wx + x, wy - 12], [wx + x - 0.6, wy + 12]], rgba(DYE.violet[3], 0.5), 1.1, { clip: g });
  // the door
  const d = P.add(soft(-12.5, -42, 25, 44, 6), lin(-12, 0, 12, 0, [[0, DYE.indigo[1]], [1, DYE.indigo[2]]]), true, { lw: 2.5, lc: INK });
  P.stroke([[0, -40], [0, 1]], rgba(DYE.indigo[4], 0.5), 1.3, { clip: d });
  P.add(ell(7.6, -18, 1.9, 1.9), '#ffd060', true, { lw: 1.3, lc: INK });
  const n = P.add(rect(-8, -35, 16, 10), '#fffdf2', true, { lw: 1.4, lc: INK });
  for (const y of [-32.4, -30, -27.6]) P.stroke([[-5.6, y], [y === -30 ? 5.6 : 3, y]], INK, 0.9, { clip: n });
  P.add(soft(-17, -2.6, 34, 4.4, 1.6), ROCK[0], true, { lw: 1.9, lc: INK });
  // letters nobody sent, in the box
  P.add(soft(30, -32, 12, 15, 3), DYE.red[1], true, { lw: 1.9, lc: INK });
  P.add(poly([[32, -33], [40, -37], [42, -31], [34, -29]]), '#fffdf2', true, { lw: 1.4, lc: INK });
  // the hat
  const page = (s) => {
    for (let k = 0; k < 13; k++) {
      const y = -140 + k * 5.2;
      for (let x = -60 + 8 * hash(k); x < 60; ) {
        const l = 4 + 9 * hash(k * 5 + x);
        P.stroke(cr([[x, y], [x + l * 0.4, y - 1], [x + l, y + 0.4]], false, 2), rgba('#5c5494', 0.5), 1, { clip: s });
        x += l + 3.4;
      }
    }
  };
  const peak = P.add(poly([[-57, -84], [-1, -143], [57, -84]]), lin(-57, -84, 57, -100, [[0, '#ffffff'], [0.49, '#fff6ea'], [0.51, '#e8d8ea'], [1, '#d0bcdc']]), true, { lw: 2.8, lc: INK });
  page(peak);
  P.stroke([[-1, -142], [0, -84]], rgba(INK, 0.55), 1.4, { clip: peak });
  const brim = P.add(poly([[-70, -73], [-60, -95], [60, -95], [70, -73]]), lin(0, -95, 0, -73, [[0, '#f0e0ec'], [0.3, '#ffffff'], [1, '#fff0e4']]), true, { lw: 2.7, lc: INK });
  page(brim);
  for (const s of [-1, 1]) P.stroke([[s * 60, -95], [s * 47, -73]], rgba(INK, 0.5), 1.4, { clip: brim });
}, { out: INK });

// ---------- the line where the poems dry ----------
export const POEMS = { w: 84, up: 52, n: 4 };
export const poemposts = () => piece('ll:poemposts', [-54, -64, 54, 4], (P) => {
  for (const s of [-1, 1]) {
    cane(P, [[s * 42, 1], [s * 43, -28], [s * 42, -58]], 4.8, BAMBOO, { joint: 19 });
    lash(P, s * 42, -POEMS.up, 8, 3);
    P.add(ell(s * 42, -0.8, 7, 3.6), ROCK[1], true, { lw: 1.8, lc: INK });
  }
}, { out: INK });
// a page hung by its top edge: the written side, or its blank back
export const page = (k, back) => piece(`ll:page:${back ? 'back' : k}`, [-9, -3, 9, 25], (P) => {
  const s = P.add(poly([[-7, 0], [7, 0.6], [6.6, 22], [-6.8, 21.4]]), lin(0, 0, 0, 22, back ? [[0, '#f0e4f0'], [1, '#dcd0e8']] : [[0, '#ffffff'], [1, '#fff2e0']]), true, { lw: 1.7, lc: INK });
  if (!back) {
    for (let j = 0; j < 5; j++) P.stroke(cr([[-4.6, 4.4 + j * 3.2], [-1, 3.6 + j * 3.2], [1 + 4 * hash(k * 3 + j), 4.6 + j * 3.2]], false, 3), j === 4 && k === 1 ? DYE.red[2] : '#5c5494', 1);
    if (k === 2) sumi(P, [[-3, 18], [0, 15], [3, 18], [0, 20], [-3, 18]], 1.2, { c: DYE.red[2], clip: s });
  }
  P.add(soft(-2, -2.6, 4, 5.4, 1), BAMBOO[1], true, { lw: 1.2, lc: INK });
}, { out: INK });

// ---------- the long bridge of lamps ----------
export const lampline = (pts) => piece(`ll:lampline:${pts.flat().join(',')}`, [-6, -30, pts.at(-1)[0] + 6, Math.max(...pts.map((p) => p[1])) + 12], (P) => {
  const top = cr(pts, false, 6);
  const w = pts.at(-1)[0];
  const yAt = (x) => {
    const i = Math.max(1, top.findIndex((p) => p[0] >= x));
    return lerp(top[i - 1][1], top[i][1], clamp((x - top[i - 1][0]) / (top[i][0] - top[i - 1][0] || 1), 0, 1));
  };
  // the far hand-rope and its ties
  const hand = top.map(([x, y]) => [x, y - 21 + 2.6 * Math.abs(Math.sin((x / w) * Math.PI * 9))]);
  for (let k = 0; k <= 18; k++) {
    const x = (w * k) / 18;
    const i = clamp(hand.findIndex((p) => p[0] >= x), 0, hand.length - 1);
    P.stroke([[x, yAt(x) + 1], [x, hand[i < 0 ? hand.length - 1 : i][1]]], INK, 2.8);
    P.stroke([[x, yAt(x) + 1], [x, hand[i < 0 ? hand.length - 1 : i][1]]], BAMBOO[1], 1.3);
  }
  P.stroke(hand, INK, 4);
  P.stroke(hand, '#ecd4a4', 2);
  // slats of bamboo tied side by side, the gaps showing
  for (let x = 2, k = 0; x < w - 2; x += 8, k++) {
    const a = yAt(x);
    const b = yAt(Math.min(w, x + 7));
    P.add(poly([[x, a - 0.8], [x + 6.6, b - 0.8], [x + 6.6, b + 4.6], [x, a + 4.6]]), lin(0, a, 0, a + 5, [[0, BAMBOO[0]], [1, BAMBOO[k % 5 === 2 ? 2 : 1]]]), true, { lw: 1.5, lc: BAMBOO[4] });
  }
  P.stroke(top.map(([x, y]) => [x, y + 6.4]), INK, 3.4);
  P.stroke(top.map(([x, y]) => [x, y + 6.4]), '#bc9468', 1.5);
}, { out: INK });
