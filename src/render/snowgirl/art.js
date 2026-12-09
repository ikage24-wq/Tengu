// The Snow Girl's parts (2026-12-09, Frozen Peak's snow women: concept tv/studio/concept/peak-lineup.png). A little
// snow woman who secretly loves summer: a wide straw kasa with a cap of snow on its tip and a pink cocktail umbrella
// stuck in it, a pink cord under her chin; a pale lilac bob; a mint puffer coat printed with snowflakes, a white
// fluffy collar, cuffs and hem, a coral lining and two wooden toggles; tights and short brown boots with fluffy
// tops; a shaved ice in a waffle cone, pink and blue syrup, always in her near hand. Her head: ./head.js.
//
// Every part is a piece of the bosses' kit, in design units: the kid base's own (a third of a game pixel), the
// ground at y 0, her middle at x 0, y up negative, facing +x (turned three-quarters to the front). The painter
// (index.js) puts each on its bone. Her outlines are soft inks, outer edges only.
import { lerp, clamp, cr, poly, smooth, ell, ribbon, swell, rgba, lin, rad, piece, Painter } from '../bossart/kit.js';

// her joints at rest (the kid base's, measured: its joints less [80, 146])
// (her head on her neck: moved back over her spine and up off her collar from where it was first drawn, 2026-12-09,
// the player: "She's hunched over")
export const HEAD_LIFT = [-3.6, -2.4];
export const JD = {
  hip: [0, -38], navel: [0, -42.6], ribs: [0, -47.4], stern: [0, -60.2], neck: [1, -63], crown: [1, -109],
  shF: [-13, -55], elF: [-15, -45], wrF: [-15, -37], shN: [13, -55], elN: [15, -45], wrN: [15, -37],
  hipF: [-7, -38], kneeF: [-7, -23], ankF: [-7, -8], hipN: [7, -38], kneeN: [7, -23], ankN: [7, -8],
};
export const C = {
  skin: '#ffe9df', skinL: '#fff6f1', skinD: '#f6cdbf', skinDD: '#e6ab9c', skinInk: '#c48c86', blush: '#ff9fb6',
  hair: '#cfd3f7', hairL: '#eceeff', hairD: '#a9b0ea', hairDD: '#8c93d8', hairInk: '#7179bd',
  iris: '#2f45a8', irisL: '#5f86e6', irisD: '#1b2468', brow: '#8c93d8', mouth: '#7a2f4c', tongue: '#ff8eab', tongueD: '#ec6a8a',
  coat: '#94dfc3', coatL: '#c4f2df', coatD: '#62c3a2', coatDD: '#47a787', coatInk: '#3d8a72',
  lining: '#ff8d7c', liningD: '#e2645f', liningInk: '#b9504f',
  fluff: '#ffffff', fluffD: '#e0e6f6', fluffDD: '#c6cfea', fluffInk: '#98a3c8',
  toggle: '#c98d55', toggleD: '#9c6635', toggleInk: '#7a4d2a',
  tights: '#f2f0ff', tightsD: '#d6d4f2', tightsInk: '#9a98c8',
  boot: '#bd8650', bootL: '#dbaa71', bootD: '#93633a', bootInk: '#6e4a2c',
  straw: '#eac57d', strawL: '#f8e0aa', strawD: '#cb9d55', strawDD: '#ad7f3e', strawInk: '#a07339',
  snow: '#ffffff', snowD: '#dfe7f7', snowInk: '#9fabcf',
  umb: '#ff86a6', umbL: '#ffc2d2', umbD: '#e5607f', umbInk: '#c04d6c', stick: '#fff0c8', cord: '#ff8fb2', cordD: '#e46990',
  cone: '#e8b46b', coneL: '#f6d397', coneD: '#c98c45', coneInk: '#9a6a32', icePink: '#ffb6cb', iceBlue: '#a6d8ff', ice: '#ffffff',
};
const LW = 1.25;
const oval = (x, y, rx, ry, n = 16, a0 = 0) => Array.from({ length: n }, (_, i) => {
  const t = a0 + (i / n) * Math.PI * 2;
  return [x + Math.cos(t) * rx, y + Math.sin(t) * ry];
});
const shade = (P, clip, line, w, a, col) => P.band(clip, line, swell(w, 0.2), rgba(col, a), { blur: 0.9 });
const ink = (P, path, col, w, o = {}) => P.items.push({ path, line: false, strokeOnly: col, slw: w, ...o });
const curve = (pts) => {
  const p = new Path2D();
  const c = cr(pts, false, 6);
  c.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  return p;
};
// a little snowflake: six soft arms with round ends and a nub on each, at x, y, size s, turned r
function flake(P, x, y, s, r, col, clip, w = 0.55) {
  const p = new Path2D();
  for (let i = 0; i < 6; i++) {
    const a = r + (i / 6) * Math.PI * 2;
    const [cx, cy] = [Math.cos(a), Math.sin(a)];
    p.moveTo(x, y);
    p.lineTo(x + cx * s, y + cy * s);
    // (a little V near each tip)
    const bx = x + cx * s * 0.6;
    const by = y + cy * s * 0.6;
    for (const d of [-0.7, 0.7]) {
      p.moveTo(bx, by);
      p.lineTo(bx + Math.cos(a + d) * s * 0.3, by + Math.sin(a + d) * s * 0.3);
    }
  }
  ink(P, p, col, w, { clip });
}
// a scalloped fluffy band along a line (her collar, cuffs, hem, boot tops): `w` its depth, `bumps` round bulges
export function fluffBand(line, w, bumps) {
  const c = cr(line, false, 8);
  const acc = [0];
  for (let i = 1; i < c.length; i++) acc.push(acc[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const L = acc.at(-1) || 1;
  const at = (s) => {
    let j = 0;
    while (j < c.length - 2 && acc[j + 1] < s) j++;
    const u = (s - acc[j]) / (acc[j + 1] - acc[j] || 1);
    const a = c[j];
    const b = c[j + 1];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), -(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  };
  const M = bumps * 6;
  const top = [];
  const bot = [];
  for (let i = 0; i <= M; i++) {
    const [x, y, nx, ny] = at((i / M) * L);
    const k = Math.abs(Math.sin((Math.PI * i) / 6)) ** 0.55;
    const h = w * 0.5 + w * 0.22 * k;
    top.push([x + nx * h, y + ny * h]);
    bot.push([x - nx * h, y - ny * h]);
  }
  return poly([...top, ...bot.reverse()]);
}
function fluffShade(P, clip, line, w) {
  P.band(clip, line, swell(w * 0.5, 0.2), rgba(C.fluffDD, 0.55), { blur: 0.7 });
}

// (her head, face and hair: ./head.js)

// ---------- the kasa ----------
// A wide straw cone over her head, the brim's middle at HAT.c; its weave in rings and spokes; a cap of snow on its
// tip (drawn with it); a dark underside under the front of its brim. Its cocktail umbrella and chin cord are their
// own parts.
export const HAT = { c: [4, -102.2], rx: 33, ry: 6.4, tip: [5.6, -129.2] };
export const HAT_TIP = [5.6, -131];
export function hatPiece() {
  const { c, rx, ry, tip } = HAT;
  return piece('sg:hat', [c[0] - rx - 4, tip[1] - 8, c[0] + rx + 4, c[1] + ry + 4], (P) => {
    // (the brim's far edge and the cone: one shape; the brim's near half hangs below as its front lip)
    const rim = (t) => [c[0] + Math.cos(t) * rx, c[1] + Math.sin(t) * ry];
    const pts = [];
    for (let i = 0; i <= 24; i++) pts.push(rim(Math.PI * (i / 24)));
    const cone = poly([...pts, rim(Math.PI), [c[0] - rx * 0.62, c[1] - 9], [tip[0] - 4.6, tip[1] + 4.6], tip, [tip[0] + 4.6, tip[1] + 4.6], [c[0] + rx * 0.62, c[1] - 9]].reverse());
    const hat = smooth([rim(0), rim(0.3), rim(0.8), rim(Math.PI / 2), rim(Math.PI - 0.8), rim(Math.PI - 0.3), rim(Math.PI), [c[0] - rx * 0.64, c[1] - 8.6], [tip[0] - 4, tip[1] + 4.4], tip, [tip[0] + 4, tip[1] + 4.4], [c[0] + rx * 0.64, c[1] - 8.6]], 6);
    P.add(hat, lin(c[0] + 10, tip[1], c[0] - 10, c[1] + ry, [[0, C.strawL], [0.5, C.straw], [1, C.strawD]]));
    void cone;
    // the brim's underside: the dark lip across its front where it curls under
    const under = poly(ribbon(Array.from({ length: 17 }, (_, i) => rim(Math.PI * (0.08 + 0.84 * (i / 16)))), (u) => 1.6 + 1.4 * Math.sin(Math.PI * u), { n: 2 }));
    P.detail(under, C.strawD, { clip: hat });
    // the weave: rings round the cone and spokes from its tip, soft and lighter than ink
    for (const q of [0.28, 0.52, 0.76]) {
      const yq = lerp(tip[1] + 4, c[1] - 2, q);
      const wq = lerp(4, rx * 0.92, q);
      const ring = [];
      for (let i = 0; i <= 12; i++) {
        const t = Math.PI * (i / 12);
        ring.push([lerp(tip[0], c[0], q) + Math.cos(t) * wq, yq + Math.sin(t) * ry * q * 0.9]);
      }
      ink(P, curve(ring), rgba(C.strawDD, 0.55), 0.55, { clip: hat });
    }
    for (let i = 1; i < 12; i++) {
      const t = Math.PI * (i / 12);
      const b = rim(t);
      ink(P, curve([[tip[0] + (b[0] - tip[0]) * 0.12, tip[1] + (b[1] - tip[1]) * 0.12], b]), rgba(C.strawDD, 0.32), 0.45, { clip: hat });
    }
    // light down its front, shade down its far side
    P.band(hat, [[tip[0] + 2, tip[1] + 5], [c[0] + 12, c[1] - 6], [c[0] + 22, c[1] + 1]], swell(5, 0.4), rgba('#ffffff', 0.35), { blur: 1.2 });
    P.band(hat, [[tip[0] - 3, tip[1] + 6], [c[0] - 18, c[1] - 5], [c[0] - 28, c[1] + 1]], swell(5, 0.4), rgba(C.strawDD, 0.4), { blur: 1.2 });
  }, { out: C.strawInk, lw: LW });
}
// the cap of snow on its tip (squashes as she lands: the painter scales it about its foot)
export const SNOW_FOOT = [5.6, -125.6];
export function snowCapPiece() {
  const [x, y] = SNOW_FOOT;
  return piece('sg:snowcap', [x - 11, y - 12, x + 11, y + 6], (P) => {
    const s = smooth([[x - 8.6, y + 0.6], [x - 9, y - 3], [x - 6, y - 7.4], [x - 1, y - 9.4], [x + 4.6, y - 8.6], [x + 8.4, y - 5], [x + 9, y - 0.4], [x + 7, y + 2], [x + 5.6, y + 4.2], [x + 4, y + 1.8], [x + 1, y + 2.4], [x - 2.4, y + 3.6], [x - 4, y + 1.6], [x - 7, y + 2]], 5);
    P.add(s, lin(x + 2, y - 9, x - 2, y + 3, [[0, '#ffffff'], [0.6, C.snow], [1, C.snowD]]));
    shade(P, s, [[x - 8, y], [x - 2, y + 2.2], [x + 6, y + 1]], 2, 0.6, C.snowD);
    P.glow(s, x + 2, y - 6, 4, '#ffffff', 0.9);
  }, { out: C.snowInk, lw: 1.05 });
}
// the cocktail umbrella stuck in the snow: its root at 0, 0 (it turns about there on its own spring), leaning to
// the front; `open` 1 open, 0 folded shut
export function umbrellaPiece(open0 = 1) {
  // (in sixteenths, so an opening umbrella reuses a handful of cached pictures)
  const open = Math.round(clamp(open0, 0, 1.25) * 16) / 16;
  return piece(`sg:umb:${open}`, [-14, -26, 16, 2], (P) => {
    const top = [3.6, -16];
    P.add(poly(ribbon([[0, 0], [1.8, -8], top], () => 0.9, { n: 2 })), C.stick, true, { lc: C.toggleInk, lw: 0.55 });
    const w = lerp(2.2, 10, open);
    const h = lerp(8, 4.6, open);
    const ang = -0.26;
    const R = (u, v) => [top[0] + u * Math.cos(ang) - v * Math.sin(ang), top[1] + u * Math.sin(ang) + v * Math.cos(ang)];
    const can = smooth([R(-w, 1.6), R(-w * 0.7, -h * 0.55), R(0, -h), R(w * 0.7, -h * 0.55), R(w, 1.6), R(w * 0.5, 0.6), R(0, 1.4), R(-w * 0.5, 0.6)], 5);
    P.add(can, lin(...R(0, -h), ...R(0, 2), [[0, C.umbL], [0.5, C.umb], [1, C.umbD]]), true, { lc: C.umbInk, lw: 0.8 });
    for (const u of [-0.5, 0, 0.5]) ink(P, curve([R(0, -h), R(u * w * 0.9, 1)]), rgba(C.umbInk, 0.5), 0.4, { clip: can });
    P.band(can, [R(-w * 0.5, -h * 0.35), R(0, -h * 0.75)], swell(1.2, 0.2), rgba('#ffffff', 0.7), { blur: 0.3 });
    P.detail(ell(...R(0, -h - 0.6), 0.9, 0.9), C.stick, true);
  }, { out: C.umbInk, lw: 0.8 });
}

// ---------- the coat ----------
// Its top half on her chest: shoulders round with padding, a channel of quilting across, the front edge (her
// coral lining showing a sliver down it), two wooden toggles on loops, snowflakes; its fluffy collar is its own part.
// (its lower corners tucked in: the skirt's sides run on past them, so they sit inside her coat, never poking out)
const TOP = () => [[-11.4, -60.6], [-15.6, -58], [-17.2, -53], [-17.2, -46.4], [-16.4, -42.2], [-6, -41.4], [6, -41.2], [18.4, -42.2], [19.8, -47.4], [19.4, -53], [17.4, -58], [13, -60.8], [1, -62]];
export const FRONT_X = 7.4;
// (one coat, one light: its top and its skirt share one gradient, laid in the top's frame (on her chest), so the colour
// runs on across her waist with no band where one piece stops and the next begins; and the skirt's sides start up on
// the top's sides, so her outline runs from her chest to her hem in one curve: the part check's garment rule)
export const COAT_GRAD = [[14, -62], [-10, -12]];
// (an A-line: from under her arms her sides lean out in one easing curve to the hem, no waist kink: up on the
// top's sides, then on through the waist's ends (index.js WAIST) and a little bow to the hem's ends)
export const COAT_SIDES = [[[-17.2, -53], [-17.96, -47.8]], [[19.4, -53], [20.2, -47.8]]];
// (where the front edge runs across the waist, as a share of the waist at rest: one line from the top's edge down)
export const FRONT_W = (FRONT_X + 18.6) / (20.9 + 18.6);
const coatFill = ([[x0, y0], [x1, y1]]) => lin(x0, y0, x1, y1, [[0, C.coatL], [0.3, C.coat], [1, C.coatD]]);
export function coatTopPiece() {
  return piece('sg:coat:top', [-22, -66, 24, -38], (P) => {
    const b = smooth(TOP(), 6);
    P.add(b, coatFill(COAT_GRAD));
    // quilting: one puffed channel line across, bowing down
    ink(P, curve([[-18, -50.2], [-4, -48.6], [FRONT_X, -48.4], [20, -49.8]]), rgba(C.coatDD, 0.55), 0.6, { clip: b });
    P.band(b, [[-18, -51.6], [0, -50], [20, -51.2]], swell(1.6, 0.2), rgba(C.coatDD, 0.3), { blur: 0.6 });
    // (its light and its far side's shade kept off her shoulders' seams, where the sleeves come out of it in the same
    // light: they'd print the seam)
    P.band(b, [[-8.4, -56], [0, -54.6], [8.4, -55.4]], swell(2.4, 0.2), rgba('#ffffff', 0.35), { blur: 0.8 });
    // far side in shade, from under her far arm down
    P.band(b, [[-17.6, -53], [-18, -48], [-17.6, -43]], (u) => 4 * ease01(0, 0.45)(u) + 0.01, rgba(C.coatDD, 0.45), { blur: 0.9 });
    for (const [x, y, s, r] of [[-10, -54.6, 2.2, 0.2], [14.6, -45.8, 1.8, 0.5], [-4.6, -45, 1.4, 0.9], [2.8, -57.6, 1.2, 0.4]]) flake(P, x, y, s, r, rgba('#ffffff', 0.85), b, 0.55);
  }, { out: C.coatInk, lw: LW });
}
// Its front edge and toggles, drawn live over the top at `x` (FRONT_X turned three-quarters; as she turns round to
// face us, index.js slides it to her middle, so it's in the same place either way round when her drawing changes sides)
export function coatFront(x = FRONT_X) {
  const P = new Painter({ out: C.coatInk, lw: LW });
  const b = smooth(TOP(), 6);
  P.detail(poly(ribbon([[x - 0.2, -61], [x + 0.6, -50], [x + 0.6, -41]], () => 1.6, { n: 2 })), C.lining, { clip: b });
  ink(P, curve([[x - 1, -61], [x - 0.2, -50], [x - 0.2, -41]]), rgba(C.coatInk, 0.8), 0.6, { clip: b });
  for (const y of [-55.4, -46.8]) toggle(P, x + 0.4, y);
  return P;
}
function toggle(P, x, y) {
  ink(P, curve([[x - 2.4, y - 1], [x, y + 0.4], [x + 2.4, y - 1]]), C.toggleInk, 0.5);
  const t = poly(ribbon([[x - 2.2, y + 0.2], [x + 2.2, y + 0.2]], (u) => 1.5 + 0.5 * Math.sin(Math.PI * u), { n: 3 }));
  P.add(t, lin(x, y - 1, x, y + 1.6, [[0, C.toggle], [1, C.toggleD]]), true, { lc: C.toggleInk, lw: 0.5 });
  P.detail(ell(x - 0.6, y - 0.3, 1, 0.4), rgba('#ffffff', 0.5));
}
// her fluffy collar, round her neck over the top of the coat
export function collarPiece() {
  return piece('sg:collar', [-16, -68, 22, -54], (P) => {
    const line = [[-12, -60.6], [-6, -59.4], [1, -58.8], [8, -59], [14.6, -60.4], [17.2, -61.4]];
    const c = fluffBand(line, 4.6, 7);
    P.add(c, lin(0, -63, 0, -57, [[0, C.fluff], [1, C.fluffD]]));
    fluffShade(P, c, [[-12, -59], [1, -57.4], [16, -59.6]], 2.4);
    P.band(c, [[-8, -62], [2, -61.6], [12, -62.4]], swell(1.4, 0.2), rgba('#ffffff', 0.9), { blur: 0.4 });
  }, { out: C.fluffInk, lw: LW });
}
// The coat's skirt, built live each frame from where its waist sits and its hem has swung to (index.js): `W` the
// waist's two ends, `hem` its points across (far to near, at the hem's front edge), `open` how far the hem's
// opening shows (its far edge above the front one: her lining inside), `back` the opening's far edge points.
// Two painters, drawn apart: the lining inside (under her legs) and the skirt itself (over them).
export function skirtLining(hem0, back0) {
  const P = new Painter({ out: C.liningInk, lw: LW });
  // (its ends tucked in from the hem's corners, where the fluffy trim rounds off: the lining only ever shows inside
  // the hem's opening, never poking out beside the trim)
  const tuck = (l) => l.map(([x, y], i) => {
    const e = i === 0 ? 1 : i === l.length - 1 ? -1 : 0;
    return [x + e * 2.2, y - Math.abs(e) * 0.8];
  });
  const hem = tuck(hem0);
  const back = tuck(back0);
  const shape = poly(cr([...hem, ...[...back].reverse()], true, 4));
  const [x0, y0] = hem[0];
  P.add(shape, lin(x0, y0 - 6, x0, y0 + 2, [[0, C.liningD], [1, C.lining]]));
  P.band(shape, back.map(([x, y]) => [x, y + 1.6]), swell(2.6, 0.3), rgba('#7a2f3c', 0.35), { blur: 0.8 });
  return P;
}
export function skirtPainter(W, hem, seed = 0, { sides = COAT_SIDES, grad = COAT_GRAD, front = [[FRONT_X, -46], [FRONT_X, -41.2]], fw: fw0 = FRONT_W } = {}) {
  const P = new Painter({ out: C.coatInk, lw: LW });
  const [wl, wr] = W;
  // (its sides: from up on the coat top's sides (`sides`, where they sit now), through the waist's ends, out to the
  // hem's ends, bowing out a little: one curve, so her side never kinks where the two pieces meet)
  const [[uf, uf2], [un, un2]] = sides;
  // (one side, top down: from up on the top's side through the waist to the hem's end. Where the hem flares out past
  // the line of the top's side, the side holds that line on through the waist and bends out lower down, by her knees,
  // where cloth draped over them would: never a hollow at the waist. Where it tapers in, it turns at the waist, half
  // above and half below (an outward corner, no hollow). `outX`: which way is outward, -1 or 1.)
  const sideOf = (u0, u1, w, h, outX) => {
    const unit = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
    const herm = (p, q, tp, tq, n, a = 1 / 3, b = 1 / 3) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const c1 = [p[0] + tp[0] * L * a, p[1] + tp[1] * L * a];
      const c2 = [q[0] - tq[0] * L * b, q[1] - tq[1] * L * b];
      const r = [];
      for (let i = 1; i <= n; i++) {
        const t = i / n, m = 1 - t;
        r.push([0, 1].map((k) => m * m * m * p[k] + 3 * m * m * t * c1[k] + 3 * m * t * t * c2[k] + t * t * t * q[k]));
      }
      return r;
    };
    const dIn = unit(u0, w);
    const dOut = unit(w, h);
    const flares = (dOut[0] - dIn[0]) * outX > 0;
    if (flares) return [u0, ...herm(u0, w, dIn, dIn, 6), ...herm(w, h, dIn, dOut, 16, 0.75, 0.2)];
    const tw = unit([0, 0], [dIn[0] + dOut[0], dIn[1] + dOut[1]]);
    return [u0, ...herm(u0, u1, dIn, dIn, 3), ...herm(u1, w, dIn, tw, 5), ...herm(w, h, tw, dOut, 14)];
  };
  const sideL = sideOf(uf, uf2, wl, hem[0], -1);
  const sideR = sideOf(un, un2, wr, hem.at(-1), 1).reverse();
  const outline = [...sideL, ...cr(hem, false, 5).slice(1), ...sideR.slice(1), [lerp(un[0], uf[0], 0.5), Math.min(uf[1], un[1]) - 1.4]];
  const sk = poly(outline);
  const yB = Math.max(...hem.map((p) => p[1]));
  P.add(sk, coatFill(grad));
  // quilting: channels across that follow the hem's swing (each a blend of the waist and the hem)
  const across = (q) => hem.map(([x, y], i) => {
    const w = i / (hem.length - 1);
    const top = [lerp(wl[0], wr[0], w), lerp(wl[1], wr[1], w) + 1];
    return [lerp(top[0], x, q), lerp(top[1], y, q)];
  });
  // (spaced on from the top's channel; the first cell's puff light is left off: it straddles the waist, where the
  // top piece ends, and would print the seam)
  for (const q of [0.25, 0.52, 0.78]) {
    const l = across(q);
    ink(P, curve(l), rgba(C.coatDD, 0.5), 0.6, { clip: sk });
    P.band(sk, l.map(([x, y]) => [x, y - 1.2]), swell(1.5, 0.2), rgba(C.coatDD, 0.28), { blur: 0.6 });
    if (q > 0.3) P.band(sk, across(q - 0.18), swell(1.8, 0.2), rgba('#ffffff', 0.28), { blur: 0.7 });
  }
  // her far side in shade, a crease from the waist down where the coat folds (the folds follow the hem)
  P.band(sk, [wl, ...across(0.5).slice(0, 1), hem[0]].map(([x, y]) => [x + 1.8, y]), swell(4.4, 0.3), rgba(C.coatDD, 0.45), { blur: 1 });
  for (const i of [2, Math.max(3, hem.length - 3)]) {
    const t = across(0.15)[i];
    P.band(sk, [t, across(0.6)[i], hem[i]].map(([x, y]) => [x - 0.6, y]), (u) => 2.2 * u + 0.2, rgba(C.coatDD, 0.3), { blur: 0.7 });
  }
  // the front edge carries on down from the top, the lining a sliver along it
  // (it carries on from the top's front edge: `front` its last stretch, where it sits now (under the top, then out at
  // the top's lower edge), so the line runs straight on out of it and only then bends to the hem: never a jog)
  const fw = fw0;
  const fi = fw * (hem.length - 1);
  const i0 = Math.floor(fi);
  const fh = [lerp(hem[i0][0], hem[Math.min(i0 + 1, hem.length - 1)][0], fi - i0), lerp(hem[i0][1], hem[Math.min(i0 + 1, hem.length - 1)][1], fi - i0)];
  const [f0, f1] = front;
  const fl = sideOf(f0, [lerp(f0[0], f1[0], 0.5), lerp(f0[1], f1[1], 0.5)], f1, fh, 1);
  P.detail(poly(ribbon(fl.map(([x, y]) => [x + 0.6, y]), () => 1.6, { n: 3 })), C.lining, { clip: sk });
  ink(P, curve(fl.map(([x, y]) => [x - 0.2, y])), rgba(C.coatInk, 0.8), 0.6, { clip: sk });
  // snowflakes printed on it, riding with the cloth (placed by blends of the waist and hem)
  const at = (w, q) => {
    const l = across(q);
    const k = w * (l.length - 1);
    const j = Math.min(l.length - 2, Math.floor(k));
    return [lerp(l[j][0], l[j + 1][0], k - j), lerp(l[j][1], l[j + 1][1], k - j)];
  };
  for (const [w, q, s, r] of [[0.2, 0.3, 2, 0.3], [0.72, 0.22, 1.6, 0.8], [0.42, 0.62, 2.3, 0.1], [0.86, 0.66, 1.5, 0.5], [0.1, 0.8, 1.3, 1.1]]) flake(P, ...at(w, q), s, r + seed, rgba('#ffffff', 0.85), sk, 0.55);
  // the fluffy hem
  const hb = fluffBand(hem.map(([x, y]) => [x, y - 1.4]), 4.4, Math.max(5, Math.round(Math.hypot(hem.at(-1)[0] - hem[0][0], hem.at(-1)[1] - hem[0][1]) / 6.4)));
  P.add(hb, lin(0, yB - 4, 0, yB + 2, [[0, C.fluff], [1, C.fluffD]]), true, { lc: C.fluffInk, lw: LW });
  P.band(hb, hem.map(([x, y]) => [x, y]), swell(1.6, 0.2), rgba(C.fluffDD, 0.55), { clip: hb, blur: 0.6 });
  return { P, path: sk };
}

// ---------- arms ----------
// Puffy sleeves: the upper arm's (round at the shoulder, one quilting channel) and the forearm's (with its fluffy
// cuff at the wrist), each sleeve one shape with its hand; a round at the elbow so a bent arm stays whole.
const along = (a, b) => (u, v) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const t = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  return [a[0] + t[0] * u * d - t[1] * v, a[1] + t[1] * u * d + t[0] * v];
};
// (each built live every frame in the coat's own light: `g` the coat's gradient brought into the sleeve's frame as it
// sits now (index.js gradIn), so coat and sleeves are one cloth in one light and no piece's edge ever shows as a step
// of shade (the part check's cloth rule, 2026-12-09: "color mismatch on both hands clothing"). Their own form shading
// fades out before any seam: off at the shoulder's end (where the sleeve meets the coat) and, on the upper piece, before
// the elbow (where the forearm's round end lies over it); the forearm's runs from its own round end.)
const ease01 = (a, b) => (u) => {
  const t = clamp((u - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
// (a live piece's whole shape for the hit flash: its outline and its round at the elbow, one path wound one way, so the
// flash covers both once, never leaving the round unflashed as an arc)
function wholeOf(pts, discs) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    area += x0 * y1 - x1 * y0;
  }
  const p = new Path2D();
  p.addPath(smooth(pts, 6));
  for (const [x, y, r] of discs) {
    p.moveTo(x + r, y);
    p.ellipse(x, y, r, r, 0, 0, Math.PI * 2, area < 0);
  }
  return p;
}
export function upperSleevePainter(k, g0) {
  const near = k === 'N';
  const sh = JD[`sh${k}`];
  const el = JD[`el${k}`];
  const P = new Painter({ out: C.coatInk, lw: LW });
  const A = along(sh, el);
  const pts = [A(-0.2, -4.6), A(0.2, -6), A(0.7, -6.2), A(1.08, -5.2), A(1.14, 0), A(1.08, 5.2), A(0.7, 6.2), A(0.2, 6), A(-0.2, 4.6), A(-0.36, 0)];
  const s = smooth(pts, 6);
  const g = coatFill(g0);
  P.add(s, g);
  // (the round at the elbow in the same light, so it never shows as a flat disc)
  P.add(ell(...el, 5.8, 5.8), g);
  ink(P, curve([A(0.56, -6), A(0.62, 0), A(0.56, 6)]), rgba(C.coatDD, 0.5), 0.6, { clip: s });
  const inOut = (u) => ease01(0.12, 0.42)(u) * (1 - ease01(0.62, 0.86)(u));
  P.band(s, [A(0, near ? -5 : 5), A(0.5, near ? -5.2 : 5.2), A(1, near ? -5.4 : 5.4)], (u) => 3 * inOut(u) + 0.01, rgba(C.coatDD, 0.32), { blur: 0.9 });
  P.band(s, [A(0.2, near ? 3 : -3), A(0.6, near ? 3.6 : -3.6)], (u) => 2 * Math.sin(Math.PI * u) + 0.01, rgba('#ffffff', near ? 0.3 : 0.12), { blur: 0.7 });
  return { live: P, path: wholeOf(pts, [[...el, 5.8]]) };
}
export function foreSleevePainter(k, g0) {
  const near = k === 'N';
  const el = JD[`el${k}`];
  const wr = JD[`wr${k}`];
  const P = new Painter({ out: C.coatInk, lw: LW });
  {
    const A = along(el, wr);
    const pts = [A(-0.16, -5.4), A(0.4, -6), A(0.86, -5.8), A(0.9, 0), A(0.86, 5.8), A(0.4, 6), A(-0.16, 5.4), A(-0.3, 0)];
    const s = smooth(pts, 6);
    const g = coatFill(g0);
    P.add(s, g);
    P.add(ell(...el, 5.6, 5.6), g);
    // (starting well down from its round end: a blurred band cut off by the piece's edge would print that edge)
    P.band(s, [A(0.2, near ? -5 : 5), A(0.55, near ? -5 : 5), A(0.9, near ? -5 : 5)], (u) => 3 * ease01(0, 0.4)(u) + 0.01, rgba(C.coatDD, 0.32), { blur: 0.9 });
    flake(P, ...A(0.4, near ? 1 : -1), 1.4, 0.4, rgba('#ffffff', 0.8), s, 0.5);
    // the cuff
    const cf = fluffBand([A(0.86, -6.4), A(0.92, 0), A(0.86, 6.4)], 3.6, 3);
    P.add(cf, lin(...A(0.8, 0), ...A(1, 0), [[0, C.fluff], [1, C.fluffD]]), true, { lc: C.fluffInk, lw: LW });
    fluffShade(P, cf, [A(0.92, -5), A(0.96, 0), A(0.92, 5)], 1.6);
    return { live: P, path: wholeOf(pts, [[...el, 5.6]]) };
  }
}
// Her hands (on the hand bone, from the wrist out of the cuff), each a named shape, four little fingers and a thumb
// told apart by soft creases:
//   rest   relaxed, the fingers together, curling a little
//   grip   closed round her cone (or a snowball)
//   open   spread (a wave, a shove, a flap)
//   fist   balled up tight (a shiver, a stomp)
export const HANDS = ['rest', 'grip', 'open', 'fist'];
export function handPiece(k, shape) {
  const near = k === 'N';
  const el = JD[`el${k}`];
  const wr = JD[`wr${k}`];
  const A = along(el, wr);
  const L = Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  const s = near ? -1 : 1;
  const H = (u, v) => A(1 + (u + 0.6) / L, v * s);
  return piece(`sg:hand:${k}:${shape}`, [wr[0] - 10, wr[1] - 6, wr[0] + 10, wr[1] + 12], (P) => {
    const fill = lin(wr[0] + 3, wr[1], wr[0] - 3, wr[1] + 7, [[0, near ? C.skinL : C.skin], [1, near ? C.skin : C.skinD]]);
    const crease = rgba(C.skinDD, 0.85);
    let palm;
    const thumb = (pts, w) => {
      const th = poly(ribbon(pts, w, { n: 3 }));
      P.add(th, fill);
      P.band(th, pts, swell(0.8, 0.1), rgba(C.skinDD, 0.4));
    };
    if (shape === 'grip' || shape === 'fist') {
      const f = shape === 'fist' ? 0.85 : 1;
      palm = smooth([H(0, -2.6 * f), H(1.4, -3.4 * f), H(4.2, -3.2 * f), H(5.6, -1.4), H(5.6, 1.4), H(4.2, 3), H(1.2, 3), H(0, 2.4)], 3);
      P.add(palm, fill);
      for (let i = 0; i < 3; i++) P.band(palm, [H(3.8, -1.3 + i * 1.3), H(5.6, -1.1 + i * 1.3)], swell(0.45, 0.05), crease);
      thumb([H(1.2, -3), H(3.4, -3.6), H(4.8, -2.4)], swell(1.9, 0.9));
    } else if (shape === 'open') {
      palm = smooth([H(0, -2.6), H(2, -3), H(4.2, -2.8), H(4.6, 0), H(4.2, 2.8), H(1.8, 3), H(0, 2.4)], 3);
      for (const [ang, len] of [[-0.42, 3.8], [-0.12, 4.4], [0.16, 4.2], [0.44, 3.4]]) {
        const b = H(3.4, Math.sin(ang) * 3.6);
        const tip = H(3.8 + Math.cos(ang) * len, Math.sin(ang) * (3.8 + len));
        P.add(poly(ribbon([b, tip], (q) => 1.7 - q * 0.3, { n: 2 })), fill);
      }
      P.add(poly(ribbon([H(1, -2.6), H(2.6, -5.4), H(3.4, -6.6)], (q) => 1.9 - q * 0.4, { n: 3 })), fill);
      P.add(palm, fill);
    } else {
      palm = smooth([H(0, -2.6), H(1.8, -3.2), H(4.8, -2.8), H(6.6, -1.1), H(6.9, 0.8), H(5.7, 2.4), H(2, 3), H(0, 2.4)], 3);
      P.add(palm, fill);
      for (const v of [-1.3, 0, 1.3]) P.band(palm, [H(4.4, v), H(6.4, v + 0.2)], swell(0.45, 0.05), crease);
      thumb([H(1, -2.7), H(3.1, -3.8), H(4.5, -3.3)], (q) => 1.8 - q * 0.4);
    }
    P.glow(palm, ...H(2.4, -1), 3, '#ffffff', near ? 0.4 : 0.15);
  }, { out: C.skinInk, lw: 1.1 });
}

// ---------- legs ----------
// Tights (mostly under her coat: they show as she flops and kicks) and short brown boots with fluffy tops.
export function thighPiece(k) {
  const near = k === 'N';
  const h = JD[`hip${k}`];
  const kn = JD[`knee${k}`];
  return piece(`sg:thigh:${k}`, [h[0] - 7, h[1] - 3, h[0] + 7, kn[1] + 6], (P) => {
    const A = along(h, kn);
    const t = smooth([A(-0.1, -4.4), A(0.5, -4.4), A(1.05, -3.8), A(1.18, 0), A(1.05, 3.8), A(0.5, 4.4), A(-0.1, 4.4)], 5);
    P.add(t, lin(...A(0, 4), ...A(0, -4), [[0, near ? C.tights : C.tightsD], [1, C.tightsD]]));
    P.add(ell(...kn, 3.9, 3.9), near ? C.tights : C.tightsD);
    shade(P, t, [A(0, near ? -3.6 : 3.6), A(1, near ? -3.2 : 3.2)], 2.2, 0.4, C.tightsInk);
  }, { out: C.tightsInk, lw: 1.1 });
}
export const BOOT_TOP = -15.6;
export function shinPiece(k) {
  const near = k === 'N';
  const kn = JD[`knee${k}`];
  const an = JD[`ank${k}`];
  return piece(`sg:shin:${k}`, [kn[0] - 8, kn[1] - 4, kn[0] + 8, an[1] + 6], (P) => {
    const A = along(kn, an);
    const t = smooth([A(-0.06, -3.8), A(0.6, -3.6), A(1.1, -3.6), A(1.1, 3.6), A(0.6, 3.6), A(-0.06, 3.8), A(-0.16, 0)], 5);
    P.add(t, near ? C.tights : C.tightsD);
    // the boot's shaft from BOOT_TOP down
    const q = (BOOT_TOP - kn[1]) / (an[1] - kn[1]);
    const b = smooth([A(q, -4.4), A(1.2, -4.6), A(1.36, 0), A(1.2, 4.6), A(q, 4.4)], 4);
    P.add(b, lin(...A(q, near ? 4 : -4), ...A(q, near ? -4 : 4), [[0, near ? C.bootL : C.boot], [1, C.bootD]]), true, { lc: C.bootInk, lw: LW });
    P.band(b, [A(q + 0.1, near ? 2.4 : -2.4), A(1.1, near ? 2.6 : -2.6)], swell(1.2, 0.2), rgba('#ffffff', near ? 0.35 : 0.15), { blur: 0.4 });
    const cf = fluffBand([A(q, -5.4), A(q - 0.02, 0), A(q, 5.4)], 3.8, 3);
    P.add(cf, lin(...A(q - 0.1, 0), ...A(q + 0.12, 0), [[0, C.fluff], [1, C.fluffD]]), true, { lc: C.fluffInk, lw: 1.1 });
    fluffShade(P, cf, [A(q + 0.04, -4), A(q + 0.06, 4)], 1.4);
  }, { out: C.tightsInk, lw: 1.1 });
}
export function footPiece(k) {
  const near = k === 'N';
  const [x, y] = JD[`ank${k}`];
  return piece(`sg:foot:${k}`, [x - 7, y - 4, x + 11, 2], (P) => {
    const b = smooth([[x - 4.6, y - 1], [x + 3, y - 0.6], [x + 7.6, y + 3.4], [x + 8.6, y + 6.4], [x + 6.6, y + 8], [x - 1, y + 8], [x - 5, y + 7.4], [x - 5.6, y + 3]], 5);
    P.add(b, lin(x + 2, y, x, y + 8, [[0, near ? C.bootL : C.boot], [1, C.bootD]]));
    // the sole, darker, and a little shine on the toe
    P.band(b, [[x - 5.4, y + 7.2], [x + 2, y + 7.8], [x + 8.4, y + 6.6]], swell(1.6, 0.6), rgba(C.bootInk, 0.5));
    P.glow(b, x + 4.6, y + 3, 2.4, '#ffffff', near ? 0.5 : 0.25);
  }, { out: C.bootInk, lw: LW });
}

// ---------- her shaved ice ----------
// The waffle cone, its tip in her grip at 0, 0, pointing down along her hand (it stands up out of her fist); the ice
// on top its own part (it lobs off as a syrup snowball). In its own frame: up is -y.
export const CONE_TOP = [0, -13.6];
export function conePiece() {
  return piece('sg:cone', [-8, -17, 8, 3], (P) => {
    const c = smooth([[-6, -13.6], [6, -13.6], [1, 1.4], [0, 2.2], [-1, 1.4]], 3);
    P.add(c, lin(-4, -12, 4, 0, [[0, C.coneL], [0.5, C.cone], [1, C.coneD]]));
    for (let i = -3; i <= 3; i++) {
      ink(P, curve([[i * 2.2 - 3, -14], [i * 2.2 + 3, 0]]), rgba(C.coneD, 0.7), 0.45, { clip: c });
      ink(P, curve([[i * 2.2 + 3, -14], [i * 2.2 - 3, 0]]), rgba(C.coneD, 0.7), 0.45, { clip: c });
    }
    P.detail(poly(ribbon([[-6.4, -13], [0, -12.4], [6.4, -13]], () => 1.6, { n: 2 })), C.coneD, { clip: c });
    P.band(c, [[3, -12], [1, -2]], swell(1.6, 0.2), rgba('#ffffff', 0.4), { blur: 0.4 });
  }, { out: C.coneInk, lw: 1.05 });
}
// the ice: a round heap, pink syrup over the front, blue over the back, a drip; at its own foot 0, 0; `bite` 0..1
// how much is licked away (a scoop off its front)
export function icePiece(bite = 0) {
  const b = Math.round(bite * 4) / 4;
  // (licked down: the heap lower and flatter on top, a smooth lick groove across its front)
  const h = 1 - b * 0.32;
  return piece(`sg:ice:${b}`, [-9, -14, 9, 3], (P) => {
    const heap = smooth([[-7, 0.6], [-7.6, -4 * h], [-5.4, -9.4 * h], [-0.6, -11.6 * h], [4.6, -10.4 * h + b * 1.4], [7.4, -6 * h + b * 0.8], [7.2, -1], [4, 1.4], [0, 1.6], [-4, 1.4]], 5);
    P.add(heap, lin(0, -12, 0, 1, [[0, C.ice], [1, '#e5eefc']]));
    // the syrups: blue over the back, pink over the front
    P.detail(smooth([[-7.8, -6 * h], [-5, -10 * h], [0, -12 * h], [2, -8 * h], [-1, -4.6 * h], [-5, -2.6], [-8, -2]], 4), rgba(C.iceBlue, 0.95), { clip: heap });
    P.detail(smooth([[0.6, -11.4 * h], [5, -10.6 * h], [8, -5.4 * h], [7.6, -0.8], [5, -0.6], [3.6, 2.6], [2.2, -0.8], [-0.6, -3.6 * h], [-0.4, -7.6 * h]], 4), rgba(C.icePink, 0.95), { clip: heap });
    // little ice crystals: soft white dots
    for (const [x, y] of [[-3, -8.6], [2.6, -6], [-5, -4.4], [5.4, -4], [0, -2]]) P.detail(ell(x, y * h, 0.7, 0.6), rgba('#ffffff', 0.9), { clip: heap });
    P.glow(heap, 1, -9 * h, 3.6, '#ffffff', 0.8);
    if (b > 0) P.band(heap, [[0.6, -9.6 * h], [4.4, -7.6 * h], [7, -4.4 * h]], swell(1.4 + b * 2, 0.3), rgba('#c9daf6', 0.9), { blur: 0.4 });
  }, { out: '#9ab0d6', lw: 1 });
}
// a syrup snowball, thrown (its own frame, round about 0, 0, `r` its size)
export function syrupBallPiece() {
  return piece('sg:ball', [-7, -7, 7, 7], (P) => {
    const b = smooth(oval(0, 0, 5.4, 5.1, 12), 4);
    P.add(b, rad(-1.4, -1.8, 6.4, [[0, '#ffffff'], [1, '#e2ebfa']]));
    P.detail(smooth([[-5, -1], [-2, -4.6], [3, -4.2], [5.2, 0], [3, 2], [0, 1], [-3, 2.4]], 4), rgba(C.icePink, 0.95), { clip: b });
    P.detail(smooth([[1, 1.4], [4.6, 0.6], [3.6, 4], [0, 5.2], [-2, 3.6]], 4), rgba(C.iceBlue, 0.95), { clip: b });
    P.glow(b, -1.6, -2.4, 2.4, '#ffffff', 0.9);
  }, { out: '#9ab0d6', lw: 1 });
}
export { clamp };
// her neck, under her collar and chin (on the neck bone)
export function neckPiece() {
  // (up to under her chin where her head now sits, HEAD_LIFT)
  const [lx, ly] = HEAD_LIFT;
  return piece('sg:neck', [-6 + Math.min(0, lx), -70 + ly, 12, -56], (P) => {
    const n = smooth([[-1.4 + lx, -68 + ly], [8.2 + lx, -68 + ly], [8.4 + lx * 0.4, -62], [8.6, -58], [4, -57], [-1.8, -58], [-1.6 + lx * 0.5, -62]], 3);
    P.add(n, lin(0, -68 + ly, 0, -58, [[0, C.skinDD], [1, C.skinD]]));
  }, { out: C.skinInk, lw: LW });
}
