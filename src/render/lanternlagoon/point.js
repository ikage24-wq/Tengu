// Lighthouse Point: the rock, with a hollow cut in it and a small light set there for every boat that ever came home; the
// lighthouse, which is only the oldest and biggest lantern of the lot; Lark's house under its folded paper hat, and the line
// where the poems hang to dry.
import { cr, piece, poly, ell, lin, rad, rgba, mixHex, lerp, clamp, ribbon } from '../bossart/kit.js';
import { DYE, BAMBOO, BOARD, ROCK, MOSS, SOFT, EDGE, hash, rect, soft, smooth, sumi, paper, hoops, cane, lash } from './paint.js';

// ---------- the rock ----------
// A slice of it, `w` wide: `prof` its top line [x, y] with y up from the water (minus); `x0` where it stands, so the stones
// carry on into the next slice. `cells` its hollows [x, y] (layout.js), `steps` true where the path is cut in steps.
export const FOOT = 12;
// where the rock stops and the last of the boards go on over the deep: boulders, heaped. `h` how high the way stands here;
// (0, 0) the rock's edge at the waterline
export const rockend = (h) => piece(`ll:rockend:${h}`, [-42, -h - 4, 46, FOOT + 12], (P) => {
  // three or four great blocks, the same stone as the rest of the point, the lowest the widest
  const n = Math.max(2, Math.round(h / 36));
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1);
    const ry = (h / n) * 0.66 + 4;
    const [x, y] = [lerp(-10, 2, u) + 5 * (hash(k * 3.3) - 0.5), lerp(-h + ry + 8, 4 - ry * 0.3, u)];
    const rx = lerp(17, 26, u) + 3 * hash(k * 2.1);
    const r = P.add(smooth([[x - rx, y + ry * 0.3], [x - rx * 0.9, y - ry * 0.5], [x - rx * 0.5, y - ry * 0.94], [x + rx * 0.4, y - ry * 0.98], [x + rx * 0.88, y - ry * 0.56], [x + rx, y + ry * 0.3], [x + rx * 0.76, y + ry * 0.9], [x, y + ry], [x - rx * 0.8, y + ry * 0.9]], 6), lin(x - 6, y - ry, x + 6, y + ry, [[0, mixHex(ROCK[0], ROCK[1], 0.5 + 0.4 * u)], [0.42, mixHex(ROCK[1], ROCK[2], 0.5 + 0.4 * u)], [1, mixHex(ROCK[2], ROCK[3], 0.3 + 0.5 * u)]]), true, { lw: 1.4 });
    P.detail(ell(x - rx * 0.1, y - ry * 0.66, rx * 0.5, ry * 0.15, -0.04), rgba('#fff8f4', 0.5), { clip: r, blur: 1.6 });
    P.detail(ell(x + rx * 0.5, y + ry * 0.5, rx * 0.5, ry * 0.5), rgba('#7c68b8', 0.2), { clip: r, blur: 4 });
    if (k === n - 1) P.detail(rect(x - 34, -14, 70, 40), lin(0, -14, 0, 6, [[0, rgba(MOSS[3], 0)], [1, rgba(MOSS[3], 0.7)]]), { clip: r });
  }
}, SOFT);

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
  const deep = (y) => clamp((y - top) / (FOOT - top), 0, 1);
  P.detail(s, lin(0, top, 0, FOOT, [[0, mixHex(ROCK[1], ROCK[2], 0.4)], [0.5, ROCK[2]], [1, ROCK[3]]]));
  // great soft-shouldered blocks, each leaning on the one under it, laid out on one grid for the whole point
  const [gw, gh] = [74, 40];
  for (let j = Math.floor((top - 20) / gh); j <= 1; j++) {
    for (let i = Math.floor((x0 - 110) / gw); i * gw < x0 + w + 110; i++) {
      const q = i * 7.3 + j * 13.7;
      const cx = i * gw + (j % 2 ? gw / 2 : 0) + 26 * (hash(q) - 0.5) - x0;
      const cy = j * gh + 14 * (hash(q + 3) - 0.5);
      const [rx, ry] = [gw * (0.54 + 0.16 * hash(q + 5)), gh * (0.66 + 0.16 * hash(q + 7))];
      const t = hash(q + 9);
      const v = deep(cy);
      const lit = mixHex(mixHex(ROCK[0], ROCK[1], 0.3 + 0.5 * t), ROCK[2], v * 0.6);
      const mid = mixHex(mixHex(ROCK[1], ROCK[2], 0.4 + 0.3 * t), ROCK[3], v * 0.34);
      const low2 = mixHex(ROCK[2], ROCK[3], 0.3 + 0.5 * v);
      const tilt = 0.16 * (hash(q + 11) - 0.5);
      const shape = (k) => smooth([[cx - rx * k, cy + ry * (0.3 - tilt)], [cx - rx * 0.92 * k, cy - ry * (0.5 + tilt) * k], [cx - rx * 0.5 * k, cy - ry * (0.94 + tilt) * k], [cx + rx * 0.4 * k, cy - ry * (0.98 - tilt) * k], [cx + rx * 0.9 * k, cy - ry * (0.6 - tilt) * k], [cx + rx * k, cy + ry * 0.3], [cx + rx * 0.7 * k, cy + ry * k], [cx - rx * 0.7 * k, cy + ry * k]], 6);
      P.detail(shape(1.05), rgba(ROCK[4], 0.3), { clip: s, blur: 2.6 });
      const r = shape(1);
      P.detail(r, lin(cx - rx * 0.3, cy - ry, cx + rx * 0.3, cy + ry, [[0, lit], [0.42, mid], [1, low2]]), { clip: s });
      P.detail(ell(cx - rx * 0.2, cy - ry * 0.62, rx * 0.5, ry * 0.17, -0.04 - tilt), rgba('#fff8f4', 0.5 - 0.3 * v), { clip: [s, r], blur: 2.4 });
      P.detail(ell(cx + rx * 0.5, cy + ry * 0.4, rx * 0.5, ry * 0.5), rgba('#7c68b8', 0.16), { clip: [s, r], blur: 6 });
      // a split in some, with its own lit lip
      if (t > 0.62) {
        const l = cr([[cx + rx * 0.2, cy - ry], [cx + rx * 0.1, cy - ry * 0.4], [cx + rx * 0.28, cy + ry * 0.2]], false, 5);
        P.detail(poly(ribbon(l, (u) => 2.6 * (1 - u * 0.9), { n: 4 })), rgba(ROCK[4], 0.5), { clip: [s, r] });
        P.detail(poly(ribbon(l.map(([x, y]) => [x + 2, y + 0.4]), (u) => 1.4 * (1 - u * 0.9), { n: 4 })), rgba('#fff8f4', 0.5), { clip: [s, r] });
      }
    }
  }
  // moss that has come down over the edge, in hanks, thick here and bare there
  for (const [step, deepest, c0, c1, o] of [[17, 30, MOSS[1], MOSS[2], 0], [13, 19, MOSS[0], MOSS[1], 5]]) {
    const all = new Path2D();
    let any = false;
    for (let i = Math.floor((x0 - 40) / step); i * step < x0 + w + 40; i++) {
      const gx = i * step + o;
      const full = 0.5 + 0.5 * Math.sin(gx * 0.021 + 1.4) + 0.3 * Math.sin(gx * 0.055);
      if (full < 0.5) continue;
      any = true;
      const x = gx + 5 * (hash(i * 1.9 + o) - 0.5) - x0;
      const l = (6 + deepest * hash(i * 2.7 + o)) * clamp((full - 0.4) * 2, 0.2, 1);
      const r = step * 0.62;
      const y = yAt(clamp(x, 0, w)) - 2;
      all.addPath(smooth([[x - r, y], [x - r * 0.96, y + 8 + l * 0.5], [x - r * 0.6, y + 8 + l * 0.9], [x, y + 9 + l], [x + r * 0.6, y + 8 + l * 0.88], [x + r * 0.96, y + 8 + l * 0.46], [x + r, y]], 5));
    }
    if (!any) continue;
    P.detail(all, rgba(ROCK[4], 0.26), { clip: s, blur: 3 });
    P.detail(all, lin(0, top, 0, top + 190, [[0, c0], [0.2, c1], [0.5, c0], [0.8, c1], [1, c1]]), { clip: s });
    // light on the round of every hank
    for (let i = Math.floor((x0 - 40) / step); i * step < x0 + w + 40; i++) {
      const x = i * step + o - x0 - 2;
      P.detail(ell(x, yAt(clamp(x, 0, w)) + 13, step * 0.22, 5), rgba('#f8fff0', 0.42), { clip: [s, all], blur: 1.4 });
    }
  }
  // the hollows: worn smooth, the wick's warmth on the back of each
  for (const [x, y] of cells) {
    const k = 0.9 + 0.2 * hash((x + x0) * 0.7 + y);
    const arch = (m, d) => smooth([[x - m, y + 2.4], [x - m * 1.02, y - 11 * k], [x - m * 0.56, y - (17.4 + d) * k], [x + m * 0.2, y - (18.6 + d) * k], [x + m * 0.84, y - (14 + d) * k], [x + m, y - 6 * k], [x + m, y + 2.4]], 5);
    P.detail(arch(10.6, 3), rgba('#fff4f0', 0.62), { clip: s, blur: 1 });
    const h = arch(8.4, 0);
    P.detail(h, lin(0, y - 20, 0, y + 1, [[0, '#6c5ca4'], [0.55, '#a8749c'], [1, '#ffbc8c']]), { clip: s });
    P.detail(ell(x + 3, y - 17, 9, 5), rgba('#5c4c94', 0.5), { clip: [s, h], blur: 1.6 });
    P.detail(smooth([[x - 12, y + 0.6], [x, y - 0.6], [x + 12, y + 0.4], [x + 10, y + 4], [x - 10, y + 4.2]], 5), lin(0, y, 0, y + 4, [[0, '#fffaf6'], [1, ROCK[1]]]), { clip: s });
    P.detail(smooth([[x - 10, y + 4], [x + 10, y + 4], [x + 7, y + 7], [x - 7, y + 7]], 5), rgba(ROCK[4], 0.3), { clip: s, blur: 1 });
  }
  // wet and green where the tide stands
  P.detail(rect(-8, -20, w + 16, FOOT + 28), lin(0, -20, 0, 6, [[0, rgba(MOSS[3], 0)], [1, rgba(MOSS[3], 0.7)]]), { clip: s });
  const weed = new Path2D();
  const tips = [];
  for (let i = Math.floor((x0 - 20) / 9); i * 9 < x0 + w + 20; i++) {
    const thick = Math.sin(i * 0.33) + 0.6 * Math.sin(i * 0.9);
    if (thick < 0) continue;
    const x = i * 9 - x0;
    const h = 3 + (3 + 6 * hash(i * 2.1)) * Math.min(1, thick);
    weed.addPath(ell(x, 1, 6.4, h + 2));
    tips.push([x, -h]);
  }
  P.detail(weed, lin(0, -11, 0, 6, [[0, MOSS[1]], [0.5, MOSS[2]], [1, MOSS[3]]]), { clip: s });
  for (const [x, y] of tips) P.detail(ell(x - 1, y + 2, 2.6, 1.4), rgba(MOSS[0], 0.55), { clip: [s, weed], blur: 0.6 });
  P.stroke(low.map(([x, y]) => [x, y - 1]), rgba('#e8fff4', 0.75), 1.4, { clip: s });
  // the path along the top: flat stones, worn pale
  const inner = prof.filter(([x], i, a) => !i || x > a[i - 1][0]);
  const path = [[-8, inner[0][1]], ...inner, [w + 8, inner.at(-1)[1]]];
  P.detail(poly([...path, ...path.slice().reverse().map(([x, y]) => [x, y + 8.6])]), lin(0, top, 0, top + 12, [[0, '#fffaf0'], [1, '#ecd8e4']]), { clip: s });
  for (let x = 9 - (x0 % 23); x < w; x += 23) P.stroke([[x, yAt(clamp(x, 0, w))], [x + 1.6, yAt(clamp(x, 0, w)) + 8.4]], rgba(ROCK[3], 0.5), 1.2, { clip: s });
  P.stroke(path.map(([x, y]) => [x, y + 9.6]), rgba(ROCK[4], 0.34), 2.4, { clip: s, blur: 0.8 });
  P.stroke(path, ROCK[3], 1.5);
  P.stroke(path.map(([x, y]) => [x, y + 1.9]), '#ffffff', 1.4, { clip: s });
}, { lw: 0 });
// one light for one boat, its foot at (0, 0): a twist of paper round a wick
export const boatlight = (k) => piece(`ll:boatlight:${k}`, [-7, -15, 7, 2], (P) => {
  const C = DYE[['gold', 'red', 'rose', 'paper', 'teal'][k % 5]];
  const b = poly(cr([[-4.4, 0], [-5.2, -6], [-2.6, -12], [2.6, -12], [5.2, -6], [4.4, 0]], true, 4));
  paper(P, b, C, [-5, -12, 5, 0], { light: [0, -5, 8], lw: 1.6, fibres: 1 });
  P.stroke([[-5, -6], [0, -5], [5, -6]], rgba(C[3], 0.5), 0.8, { clip: b });
}, SOFT);
// sea lavender, in a crack
export const lavender = (k) => piece(`ll:lavender:${k}`, [-16, -26, 16, 3], (P) => {
  for (const [x, r] of [[-6, 4.6], [6, 4.8], [0, 5.4]]) P.detail(ell(x, -1.6, r, r * 0.74), lin(0, -6, 0, 2, [[0, MOSS[1]], [1, MOSS[3]]]));
  for (let j = 0; j < 6; j++) {
    const a = (j - 2.5) * 0.25 + 0.12 * (hash(k * 3 + j) - 0.5);
    const l = 13 + 6 * hash(k + j * 2);
    const q = (u) => [(j - 2.5) * 1.5 + Math.sin(a) * l * u, -2 - Math.cos(a * u) * l * u];
    P.stroke([q(0), q(0.5), q(1)], MOSS[2], 1.2);
    const c = [DYE.violet, DYE.rose, DYE.violet][(j + k) % 3];
    for (let i = 0; i < 5; i++) {
      const [x, y] = q(0.42 + i * 0.15);
      const r = 2.3 - i * 0.28;
      P.detail(ell(x + (i % 2 ? 1.1 : -1.1), y, r, r * 0.9), i % 2 ? c[1] : c[2]);
      P.detail(ell(x + (i % 2 ? 0.7 : -1.6), y - 0.6, r * 0.4, r * 0.34), rgba('#ffffff', 0.8));
    }
  }
  for (const x of [-4, 3]) P.detail(ell(x, -2.6, 2.6, 1.4, x * 0.1), rgba(MOSS[0], 0.9));
}, SOFT);

// ---------- the lighthouse ----------
// (0, 0) the middle of its foot; `h1` the balcony and `h2` the gallery above it, `w1`, `w2` how wide each is. The great
// lantern in its cage is drawn live (it gutters).
export const LIGHT = { door: 0, lamp: -40, r: [31, 33], windows: [[0, -78], [0, -150]] };
export const tower = (h1, h2) => piece(`ll:tower:${h1}:${h2}`, [-58, -h2 - 4, 58, 6], (P) => {
  const b = P.add(poly(cr([[-42, 1], [-38, -h2 * 0.3], [-32, -h2 * 0.7], [-30, -h2]], false, 6).concat(cr([[30, -h2], [32, -h2 * 0.7], [38, -h2 * 0.3], [42, 1]], false, 6))), lin(-42, 0, 42, 0, [[0, '#ffffff'], [0.4, '#fff6ee'], [0.75, '#e8d4e4'], [1, '#b8a0cc']]), true, { lw: 1.8 });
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
    P.stroke(l.map(([x, q]) => [x, q + 17]), rgba(DYE.indigo[4], 0.28), 2.6, { ...cl, blur: 0.8 });
    P.stroke(l.map(([x, q]) => [x, q + 1]), rgba('#ffffff', 0.8), 1.6, cl);
  };
  [-34, -96, -158].forEach((y, k) => wave((y * h2) / 204, k));
  // one red fish that got out of the water
  P.detail(poly(cr([[-20, -h2 * 0.62], [-12, -h2 * 0.66], [-3, -h2 * 0.64], [4, -h2 * 0.68], [4, -h2 * 0.6], [-3, -h2 * 0.615], [-11, -h2 * 0.595]], true, 5)), DYE.red[2], cl);
  P.detail(ell(-15, -h2 * 0.632, 1.3, 1.3), '#ffffff', cl);
  // windows, with sills
  for (const [x, y] of LIGHT.windows) {
    if (-y > h2 - 20) continue;
    P.add(soft(x - 8, y - 11, 16, 21, 8), lin(0, y - 10, 0, y + 10, [[0, '#fff4c0'], [1, '#ffc060']]), true, { lw: 1.8 });
    P.stroke([[x, y - 11], [x, y + 10]], '#c87858', 1.3);
    P.stroke([[x - 8, y], [x + 8, y]], '#c87858', 1.3);
    P.stroke(cr([[x - 5, y - 3], [x - 4, y - 7], [x - 1.6, y - 8.6]], false, 4), '#ffffff', 1.4);
    P.add(soft(x - 11, y + 9, 22, 4.4, 1.6), ROCK[0], true, { lw: 1.8 });
  }
  // the door
  const d = P.add(poly(cr([[-15, 1], [-15, -26], [-9, -37], [0, -40], [9, -37], [15, -26], [15, 1]], false, 5)), lin(-15, 0, 15, 0, [[0, DYE.red[1]], [1, DYE.red[3]]]), true, { lw: 1.8 });
  for (const x of [-7, 0, 7]) P.stroke([[x, 0], [x, -38]], rgba(DYE.red[4], 0.5), 1.3, { clip: d });
  P.add(ell(0, -27, 4.6, 4.6), '#fff0b0', true, { lw: 1.7 });
  P.add(ell(10, -14, 1.9, 1.9), '#ffd060', true, { lw: 1.3 });
  // stones round its foot
  for (const [x, w] of [[-38, 12], [-25, 9], [27, 10], [40, 12]]) P.add(ell(x, -2, w, 5.4), rad(x - 3, -5, w, [[0, ROCK[0]], [1, ROCK[2]]]), true, { lw: 1.8 });
}, SOFT);
// a round walk about the tower: `w` wide, its floor at 0, on brackets; its railing stands behind you
export const walk = (w, half, posts = 9) => piece(`ll:walk:${w}:${half}:${posts}`, [-w / 2 - 6, -28, w / 2 + 6, 34], (P) => {
  const h = w / 2;
  for (const s of [-1, 1]) P.add(poly(cr([[s * (half - 2), 8], [s * (h - 8), 8], [s * (lerp(half, h, 0.5)), 15], [s * (half + 1), 30], [s * (half - 2), 30]], true, 5)), lin(0, 6, 0, 30, [[0, ROCK[0]], [1, ROCK[2]]]), true, { lw: 1.6 });
  for (let k = 0; k < posts; k++) {
    const x = -h + 3 + ((w - 6) * k) / (posts - 1);
    P.stroke([[x, 1], [x, -21]], EDGE, 3.8);
    P.stroke([[x, 1], [x, -21]], DYE.indigo[1], 2.2);
    P.add(ell(x, -23, 3, 3), '#ffd060', true, { lw: 1.5 });
  }
  for (const y of [-20, -10]) {
    P.stroke([[-h + 3, y], [h - 3, y]], EDGE, 3.4);
    P.stroke([[-h + 3, y], [h - 3, y]], DYE.indigo[1], 2);
  }
  const f = P.add(soft(-h - 2, -1, w + 4, 10, 3), lin(0, -1, 0, 9, [[0, '#ffffff'], [0.4, ROCK[0]], [1, ROCK[1]]]), true, { lw: 1.8 });
  for (let x = -h + 12; x < h; x += 18) P.stroke([[x, 0], [x, 9]], rgba(ROCK[3], 0.6), 1.2, { clip: f });
}, SOFT);
// the great lantern: its middle (0, 0); then the cage and the roof that keep the rain off it
export const greatlamp = () => piece('ll:greatlamp', [-36, -38, 36, 38], (P) => {
  const [rx, ry] = LIGHT.r;
  const b = smooth([[-14, -ry], [14, -ry], [rx - 5, -ry * 0.62], [rx, 0], [rx - 5, ry * 0.62], [14, ry], [-14, ry], [-rx + 5, ry * 0.62], [-rx, 0], [-rx + 5, -ry * 0.62]], 6);
  paper(P, b, DYE.gold, [-rx, -ry, rx, ry], { light: [0, 2, 40], lw: 1.8, seed: 21, fibres: 16, fade: 0.6 });
  hoops(P, b, [-24, -16, -8, 0, 8, 16, 24].map((y) => [[-rx - 2, y - 2], [0, y + 3], [rx + 2, y - 2]]), DYE.gold, { a: 0.5, w: 1.4 });
  for (const y of [-ry, ry]) P.add(soft(-16, y - 2.6, 32, 5.4, 2), DYE.red[3], true, { lw: 1.4 });
  // patched, by a careful hand, more than once
  for (const [x, y, a] of [[-15, 11, 0.2], [13, -14, -0.3], [17, 12, 0.5]]) {
    const r = (dx, dy) => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
    P.detail(poly([r(-5, -4), r(5, -4), r(5, 4), r(-5, 4)]), rgba('#fffdf0', 0.85), { clip: b });
    for (const q of [-3, 0, 3]) for (const s of [-4, 4]) P.stroke([r(q, s - 1.4), r(q, s + 1.4)], DYE.red[3], 0.9, { clip: b });
  }
}, SOFT);
export const cage = () => piece('ll:cage', [-46, -76, 46, 38], (P) => {
  for (const x of [-35, 35]) {
    P.stroke([[x, 36], [x, -34]], EDGE, 4.8);
    P.stroke([[x, 36], [x, -34]], DYE.indigo[1], 3);
  }
  P.add(soft(-39, 31, 78, 6, 2), ROCK[0], true, { lw: 1.8 });
  const r = P.add(poly(cr([[-43, -32], [-30, -42], [-13, -57], [0, -66], [13, -57], [30, -42], [43, -32]], false, 6)), lin(-43, 0, 43, 0, [[0, DYE.red[1]], [0.5, DYE.red[2]], [1, DYE.red[3]]]), true, { lw: 1.8 });
  for (const x of [-26, -13, 0, 13, 26]) P.stroke(cr([[x * 0.2, -66], [x * 0.7, -48], [x * 1.3, -32]], false, 4), rgba(DYE.red[4], 0.5), 1.5, { clip: r });
  P.stroke(cr([[-26, -41], [-12, -53], [-3, -61]], false, 5), rgba('#ffffff', 0.7), 2, { clip: r });
  P.add(soft(-45, -35, 90, 6, 2.6), '#ffd060', true, { lw: 1.8 });
  P.add(ell(0, -69, 4.4, 4.4), '#ffd060', true, { lw: 1.8 });
}, SOFT);

// ---------- Lark's house ----------
// White, narrow and shy, under a hat folded out of one enormous page. (0, 0) the middle of its doorstep
export const LARK = { window: [-27, -46], lamp: [25, -54] };
export const larkhouse = () => piece('ll:larkhouse', [-76, -150, 76, 5], (P) => {
  const w = P.add(poly(cr([[-44, 1], [-46, -40], [-45, -80]], false, 4).concat(cr([[45, -80], [46, -40], [44, 1]], false, 4))), lin(-46, 0, 46, 0, [[0, '#ffffff'], [0.5, '#fff4f0'], [1, '#e0cce4']]), true);
  const cl = { clip: w };
  // plaster, put on by hand; the hat's shade across the top of it
  for (let k = 0; k < 7; k++) P.detail(ell(lerp(-40, 40, hash(k * 3)), lerp(-68, -20, hash(k * 5)), 13, 6, -0.2), rgba(k % 2 ? '#ffffff' : '#e8d4e4', 0.4), { ...cl, blur: 3 });
  P.detail(rect(-50, -82, 100, 20), lin(0, -76, 0, -62, [[0, rgba('#9480bc', 0.5)], [1, rgba('#9480bc', 0)]]), cl);
  // the sea goes round its foot, in two blues
  for (const [y, c, d] of [[-15, DYE.teal[1], 0], [-8, DYE.teal[2], 8]]) {
    const l = [];
    for (let x = -50; x <= 50; x += 2.5) l.push([x, y + 2.4 * Math.sin((x + d) * 0.36)]);
    P.detail(poly([...l, [50, 3], [-50, 3]]), c, cl);
    P.stroke(l, rgba('#ffffff', 0.8), 1.2, cl);
  }
  // the round window, its curtain nearly shut
  const [wx, wy] = LARK.window;
  P.add(ell(wx, wy, 14, 14), lin(0, wy - 14, 0, wy + 14, [[0, BOARD[0]], [1, BOARD[2]]]), true);
  const g = P.add(ell(wx, wy, 10.8, 10.8), rad(wx, wy + 3, 13, [[0, '#fff8d0'], [1, '#ffc878']]), true, { lw: 1.3 });
  for (const s of [-1, 1]) {
    const c = poly(cr([[wx + s * 14, wy - 13], [wx + s * 1.4, wy - 13], [wx + s * 2.4, wy - 2], [wx + s * 6.4, wy + 6], [wx + s * 5, wy + 13], [wx + s * 14, wy + 13]], true, 4));
    P.detail(c, lin(wx, 0, wx + s * 12, 0, [[0, '#fdf4ff'], [1, DYE.violet[1]]]), { clip: g });
    for (const q of [5, 8]) P.stroke(cr([[wx + s * q, wy - 12], [wx + s * (q + 0.6), wy], [wx + s * (q + 2), wy + 11]], false, 4), rgba(DYE.violet[2], 0.6), 1, { clip: [g, c] });
  }
  // sea lavender in a box under it
  P.add(soft(wx - 14, wy + 14, 28, 7, 2.4), lin(0, wy + 14, 0, wy + 21, [[0, DYE.red[1]], [1, DYE.red[2]]]), true, { lw: 1.4 });
  for (let k = 0; k < 9; k++) {
    const [x, y] = [wx - 12 + k * 3, wy + 12.4 - 3.4 * hash(k * 3.1)];
    P.detail(ell(x, y + 2, 3, 2.4), MOSS[k % 2 ? 1 : 2]);
    P.detail(ell(x, y - 1, 2.4, 2.2), [DYE.violet[1], DYE.rose[1], DYE.violet[2]][k % 3]);
    P.detail(ell(x - 0.6, y - 1.6, 1, 0.9), rgba('#ffffff', 0.8));
  }
  // the door, round at the top, in two halves
  P.add(poly(cr([[-15.4, 1], [-15.4, -30], [-10, -41], [0, -45], [10, -41], [15.4, -30], [15.4, 1]], false, 5)), lin(0, -45, 0, 0, [[0, BOARD[0]], [1, BOARD[2]]]), true);
  const d = P.add(poly(cr([[-12, 1], [-12, -29], [-8, -38], [0, -41], [8, -38], [12, -29], [12, 1]], false, 5)), lin(-12, 0, 12, 0, [[0, DYE.indigo[1]], [1, DYE.indigo[2]]]), true, { lw: 1.4 });
  for (const x of [-6, 0, 6]) P.stroke([[x, -42], [x, 1]], rgba(DYE.indigo[3], 0.42), 1.1, { clip: d });
  P.stroke([[-13, -18], [13, -18]], rgba(DYE.indigo[3], 0.6), 1.5, { clip: d });
  P.stroke(cr([[-9, -4], [-9.4, -28], [-6, -35]], false, 5), rgba('#ffffff', 0.6), 1.5, { clip: d });
  P.add(ell(7.6, -13, 1.9, 1.9), '#ffd060', true, { lw: 1.2 });
  // one fish on the door, instead of a name
  P.detail(poly(cr([[-6, -29], [-1.6, -32], [3, -29.6], [6.4, -32], [5.6, -28.6], [6.4, -25.4], [3, -27.8], [-1.6, -26]], true, 4)), '#fffaf0', { clip: d });
  P.add(soft(-19, -2.8, 38, 4.8, 2), lin(0, -3, 0, 2, [[0, '#ffffff'], [1, ROCK[1]]]), true, { lw: 1.4 });
  // letters nobody sent, in the box
  P.add(poly([[31, -33], [40, -38], [43, -30], [34, -26]]), '#fffdf2', true, { lw: 1.2 });
  P.add(soft(29, -32, 14, 14, 4), lin(0, -32, 0, -18, [[0, DYE.red[1]], [1, DYE.red[2]]]), true, { lw: 1.5 });
  P.detail(soft(32, -29, 8, 1.8, 0.9), DYE.red[3]);
  // the hat: one sheet, folded the way everybody's was, when they were six
  const shade = '#d4c0e0';
  const peak = P.add(poly([...cr([[-58, -84], [-30, -115], [-1, -144]], false, 4), ...cr([[-1, -144], [30, -114], [58, -84]], false, 4)]), lin(-57, -84, 57, -100, [[0, '#ffffff'], [0.5, '#fff8f2'], [0.5, '#f0e2f0'], [1, shade]]), true);
  // (a fold is a lit edge with its shade beside it)
  const fold = (a, b, c) => {
    P.detail(poly([a, b, [b[0] + 13, b[1]], [a[0] + 4, a[1]]]), lin(b[0], 0, b[0] + 13, 0, [[0, rgba('#a48cc8', 0.34)], [1, rgba('#a48cc8', 0)]]), { clip: c });
    P.stroke([a, b], '#ffffff', 1.3, { clip: c });
  };
  fold([-1, -144], [0, -84], peak);
  fold([-1, -144], [-30, -84], peak);
  P.detail(rect(-60, -101, 120, 9), lin(0, -101, 0, -92, [[0, rgba('#a48cc8', 0)], [1, rgba('#a48cc8', 0.42)]]), { clip: peak });
  // the page was a picture once: a wave and the moon, and the painter's seal
  P.detail(ell(22, -111, 6.4, 6.4), rgba('#ffc890', 0.85), { clip: peak });
  const wave = poly(cr([[-58, -82], [-46, -96], [-33, -108], [-19, -109], [-13, -102], [-19, -103.6], [-24, -99], [-18, -92], [-6, -88], [8, -90], [20, -86], [30, -80]], true, 7));
  P.detail(wave, lin(0, -110, 0, -84, [[0, rgba(DYE.indigo[1], 0.9)], [1, rgba(DYE.indigo[2], 0.7)]]), { clip: peak });
  P.stroke(cr([[-50, -90], [-40, -100], [-29, -106], [-18, -107.4]], false, 6), rgba('#ffffff', 0.9), 1.8, { clip: [peak, wave] });
  P.stroke(cr([[-44, -86], [-35, -96], [-27, -99]], false, 6), rgba('#ffffff', 0.6), 1.3, { clip: [peak, wave] });
  const brim = P.add(poly([...cr([[-71, -72], [-60, -96]], false, 2), [60, -96], [71, -72], ...cr([[71, -72], [0, -70], [-71, -72]], false, 5)]), lin(0, -96, 0, -71, [[0, '#f0e2f0'], [0.24, '#ffffff'], [1, '#ffeede']]), true);
  for (const s of [-1, 1]) {
    P.detail(poly([[s * 62, -97], [s * 46, -70], [s * 74, -70]]), lin(s * 46, 0, s * 72, 0, [[0, rgba(shade, 0.75)], [1, rgba(shade, 0.15)]]), { clip: brim });
    P.stroke([[s * 60, -96], [s * 46, -71]], '#ffffff', 1.2, { clip: brim });
  }
  P.detail(soft(34, -86, 7, 7, 1.6), '#f0706c', { clip: brim });
  P.detail(poly(cr([[35, -82.4], [37, -84.2], [38.4, -82.8], [40, -84], [40, -81], [38.4, -82.2], [37, -81]], true, 4)), '#fff6e8', { clip: brim });
}, SOFT);

// ---------- the line where the poems dry ----------
export const POEMS = { w: 84, up: 52, n: 4 };
export const poemposts = () => piece('ll:poemposts', [-54, -64, 54, 4], (P) => {
  for (const s of [-1, 1]) {
    cane(P, [[s * 42, 1], [s * 43, -28], [s * 42, -58]], 4.8, BAMBOO, { joint: 19 });
    lash(P, s * 42, -POEMS.up, 8, 3);
    P.add(ell(s * 42, -0.8, 7, 3.6), ROCK[1], true, { lw: 1.8 });
  }
}, SOFT);
// a page hung by its top edge: the written side, or its blank back
export const page = (k, back) => piece(`ll:page:${back ? 'back' : k}`, [-9, -3, 9, 25], (P) => {
  const s = P.add(poly([[-7, 0], [7, 0.6], [6.6, 22], [-6.8, 21.4]]), lin(0, 0, 0, 22, back ? [[0, '#f0e4f0'], [1, '#dcd0e8']] : [[0, '#ffffff'], [1, '#fff2e0']]), true, { lw: 1.7 });
  if (!back) {
    const c = [DYE.indigo, DYE.red, DYE.rose, DYE.teal][k % 4][2];
    if (k % 4 === 0) P.detail(poly(cr([[-4.6, 7.4], [-1, 5], [2, 6.8], [4.6, 5], [4.2, 7.6], [4.6, 10], [2, 8.2], [-1, 10]], true, 4)), c, { clip: s });
    else if (k % 4 === 1) P.detail(ell(0, 7.6, 3.2, 3.2), c, { clip: s });
    else if (k % 4 === 2) P.detail(poly(cr([[0, 11], [-3.8, 7.4], [-2.6, 4.8], [0, 6], [2.6, 4.8], [3.8, 7.4]], true, 4)), c, { clip: s });
    else for (const y of [6, 9.4]) P.stroke(cr([[-4.4, y + 1], [-2, y - 1], [0.4, y + 1], [2.8, y - 1], [4.8, y + 0.6]], false, 4), c, 1.3, { clip: s });
    for (const [x, l] of [[-3, 5], [0, 6.2], [3, 4]]) P.detail(poly(ribbon([[x, 13.4], [x + 0.2, 13.4 + l]], (u) => 0.95 - 0.5 * u, { n: 4 })), rgba('#7c6cb4', 0.6), { clip: s });
  }
  P.add(soft(-2, -2.6, 4, 5.4, 1), BAMBOO[1], true, { lw: 1.2 });
}, SOFT);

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
    P.stroke([[x, yAt(x) + 1], [x, hand[i < 0 ? hand.length - 1 : i][1]]], EDGE, 2.4);
    P.stroke([[x, yAt(x) + 1], [x, hand[i < 0 ? hand.length - 1 : i][1]]], BAMBOO[1], 1.3);
  }
  P.stroke(hand, EDGE, 3.4);
  P.stroke(hand, '#ecd4a4', 2);
  // slats of bamboo tied side by side, the gaps showing
  for (let x = 2, k = 0; x < w - 2; x += 8, k++) {
    const a = yAt(x);
    const b = yAt(Math.min(w, x + 7));
    P.add(poly([[x, a - 0.8], [x + 6.6, b - 0.8], [x + 6.6, b + 4.6], [x, a + 4.6]]), lin(0, a, 0, a + 5, [[0, BAMBOO[0]], [1, BAMBOO[k % 5 === 2 ? 2 : 1]]]), true, { lw: 1.5 });
  }
  P.stroke(top.map(([x, y]) => [x, y + 6.4]), EDGE, 2.9);
  P.stroke(top.map(([x, y]) => [x, y + 6.4]), '#bc9468', 1.5);
}, SOFT);
