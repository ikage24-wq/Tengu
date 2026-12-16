// Sprout Village's buildings and props (2026-12-02, the redraw to the Manor's quality; render/sprout/index.js draws
// them). West to east: the Mochi gate up to the palace, the "Sprout Village" welcome arch (the Palace Lawn path),
// Mira's info kiosk, the Coinbridge road's signpost, the farmhouse, Poppy's bakery, Lulu's salon and Pip's goods
// by the river, the windmill on the square with the stove, the fountain, the workshed and Malvina's tower, Posy's
// party board, the Mochi Market gate, Kestrel's archery lodge, the watchtower and the range, the meadow gate.
// Each painted once in world units with the bosses' fine painting kit; the light comes from the morning sun up to
// the left. Only light, water, smoke and the turning sails and wheel are drawn live (index.js).
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, OWN } from '../bossart/kit.js';
import { hash } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { OUT, STONE, GRASS, WOOD, PETAL, SQ, groundY, rng, rect, flower, tuft } from './ground.js';
import { DECK, PLANKS, PORCH, PLACES } from './layout.js';
import { crown } from '../farkit.js';
import { plantedWord, vineWord, THORN } from './words.js';

export const CREAM = { hi: '#fffef4', lt: '#fff4da', base: '#fae0b8', sh: '#eac4a0', deep: '#cc9880' };
export const THATCH = ['#fff4c4', '#fcdc8c', '#f0bc64', '#cc9058', '#a87058'];
export const PINK = ['#fff4f8', '#ffd4e4', '#ffa8c8', '#ec7cac', '#c46498'];
export const MINT = ['#ecfff0', '#b8f0d0', '#80d8b4', '#54b49c', '#448c88'];
export const SKY = ['#f0faff', '#c0e4ff', '#8cc4f4', '#6498dc', '#5c7cb8'];
export const PLUM = ['#ecdcff', '#c8a8f4', '#a080dc', '#785cb8', '#5c4890'];
export const RED = ['#ffe4e0', '#ffb0a8', '#f47c80', '#d05c70', '#a44c64'];
export const GLASS = (x, y, h) => lin(0, y, 0, y + h, [[0, '#f4fbff'], [0.45, '#bfe4fa'], [1, '#8cc0e6']]);
export const WARM = '#ffd99a';

// ---------- Shared bits ----------
// A plaster wall with soft shading at the sides and a lit top, timber trim along its foot.
function wall(P, x, y, w, h, pal = CREAM, o = {}) {
  // (straight sides: a closed spline through square corners bows the walls out)
  const p = poly([[x, y + h], [x, y + 3], [x + 1, y + 1], [x + 3, y], [x + w - 3, y], [x + w - 1, y + 1], [x + w, y + 3], [x + w, y + h]]);
  P.add(p, lin(x, 0, x + w, 0, [[0, pal.hi], [0.35, pal.lt], [0.8, pal.base], [1, pal.sh]]), true, o);
  P.detail(rect(x, y, w, 9), rgba(pal.deep, 0.34), { clip: p, blur: 3 }); // (the eaves' shade)
  P.detail(rect(x + w - 6, y, 8, h), rgba(pal.deep, 0.2), { clip: p, blur: 3 });
  P.detail(rect(x, y + h - 5, w, 7), rgba(pal.deep, 0.22), { clip: p, blur: 2 });
  P.detail(ell(x + w * 0.3, y + h * 0.5, w * 0.2, h * 0.3), 'rgba(255,255,255,0.5)', { clip: p, blur: 6 });
  return p;
}
// A length of squared timber, upright or lying: its corners eased, the light along one side, a little grain.
export function timber(P, x, y, w, h, o = {}) {
  const c = o.c ?? WOOD;
  const b = poly(soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Math.min(1.8, w * 0.3, h * 0.3)));
  const stops = [[0, c[0]], [0.36, c[1]], [1, mixHex(c[2], c[3], 0.35)]];
  P.add(b, w < h ? lin(x, 0, x + w, 0, stops) : lin(0, y, 0, y + h, stops), true, { lw: o.lw ?? 1.3 });
  const [len, th] = [Math.max(w, h), Math.min(w, h)];
  if (th > 3.4) for (let k = 0; k * 26 < len; k++) {
    const a = k * 26 + 16 * hash(x + k * 3 + y);
    const q = th * (0.4 + 0.36 * hash(k * 7 + x));
    const l = 8 + 8 * hash(k + y);
    if (a + l < len - 1) P.stroke(w < h ? [[x + q, y + a], [x + q + 0.4, y + a + l]] : [[x + a, y + q], [x + a + l, y + q + 0.3]], rgba(c[3], 0.45), 0.9, { clip: b });
  }
  return b;
}
// A cloth awning over (x0..x1), `drop` deep, its hem wider by `flare` each side: panels of two colours, each a soft fold
// of its own ending in a round scallop, the fold's shade between them.
export function awning(P, x0, x1, y, drop, flare, n, c) {
  const white = ['#ffffff', '#fff8f6', '#ecdce6'];
  const at = (u, v) => [lerp(lerp(x0, x1, u), lerp(x0 - flare, x1 + flare, u), v), y + drop * v];
  const w = (x1 - x0 + flare * 2) / n;
  for (let k = 0; k < n; k++) {
    const [a, b, d, e] = [at(k / n, 0), at((k + 1) / n, 0), at((k + 1) / n, 1), at(k / n, 1)];
    const p = poly([a, b, d, ...cr([d, [d[0] - w * 0.12, d[1] + w * 0.26], [(d[0] + e[0]) / 2, d[1] + w * 0.4], [e[0] + w * 0.12, e[1] + w * 0.26], e], false, 5)]);
    const q = k % 2 ? white : c;
    P.add(p, lin(0, y, 0, y + drop + w * 0.4, [[0, q[0]], [0.4, q[1]], [1, q[2]]]), true, { lw: 1.5 });
    P.detail(poly(ribbon([b, d], () => w * 0.22, { n: 2, caps: false })), 'rgba(150,90,130,0.2)', { clip: p, blur: 1.2 });
    P.detail(ell((a[0] + e[0]) / 2 + w * 0.36, y + drop * 0.42, w * 0.16, drop * 0.4), 'rgba(255,255,255,0.55)', { clip: p, blur: 1.4 });
  }
  P.detail(poly(ribbon([[x0 + 1, y + 1.6], [x1 - 1, y + 1.6]], () => 2.4, { n: 2 })), 'rgba(255,255,255,0.7)');
}
const cloth = (c) => [mixHex(c, '#ffffff', 0.4), c, mixHex(c, '#b04c84', 0.2)];
// A climbing rose: a round of soft petals folded in on itself, two leaves behind it.
export function rose(P, x, y, r, c, a = 0) {
  for (const s of [-1, 1]) P.detail(ell(x + Math.cos(a) * r * 1.2 * s, y + Math.sin(a) * r * 1.2 * s + r * 0.3, r * 0.8, r * 0.46, a + s * 0.3), s > 0 ? GRASS[3] : GRASS[2]);
  const b = ell(x, y, r * 1.06, r);
  P.add(b, rad(x - r * 0.3, y - r * 0.4, r * 1.5, [[0, mixHex(c, '#ffffff', 0.5)], [0.6, c], [1, mixHex(c, '#b83c80', 0.3)]]), true, { lw: 0.9 });
  P.stroke(cr([[x + r * 0.5, y - r * 0.1], [x, y - r * 0.5], [x - r * 0.45, y], [x, y + r * 0.36], [x + r * 0.22, y]], false, 4), mixHex(c, '#b83c80', 0.4), Math.max(0.6, r * 0.2), { clip: b });
}
// A garland along a line: leaves lapping one over another, flowers sat in it.
export function garland(P, line, size, seed = 1, every = 5) {
  let run = 0;
  let k = 0;
  const blooms = [];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    while (run < d) {
      const [x, y] = [lerp(a[0], b[0], run / d), lerp(a[1], b[1], run / d)];
      const s = k % 2 ? 1 : -1;
      P.add(ell(x - Math.sin(t) * s * size * 0.36, y + Math.cos(t) * s * size * 0.36, size * 0.78, size * 0.42, t + s * 0.6), [GRASS[3], GRASS[2], GRASS[1]][Math.floor(hash(seed + k * 3) * 3)], true, { lw: 0.8 });
      if (k % every === 2) blooms.push([x, y, k]);
      run += size * 0.62;
      k++;
    }
    run -= d;
  }
  for (const [x, y, q] of blooms) flower(P, x, y - size * 0.1, size * 0.62, [PETAL[2], '#ffffff', '#fff2a8'][Math.floor(q / every) % 3]);
}
// A window: a frame, a soft sky glass with a highlight, a cross bar, optional shutters and a flower box under it.
function windowPane(P, x, y, w, h, { arch = false, shutters = null, box = null, frame = WOOD } = {}) {
  const outer = arch ? poly([[x - 2, y + h + 2], ...cr([[x - 2, y + w * 0.5], [x + w * 0.5, y - 2], [x + w + 2, y + w * 0.5]], false, 6), [x + w + 2, y + h + 2]]) : rect(x - 2, y - 2, w + 4, h + 4);
  P.add(outer, lin(x - 2, y - 2, x + w + 2, y + h + 2, [[0, frame[0]], [0.5, frame[1]], [1, frame[2]]]), true, { lw: 1.3 });
  const glass = arch ? poly([[x, y + h], ...cr([[x, y + w * 0.5], [x + w * 0.5, y], [x + w, y + w * 0.5]], false, 6), [x + w, y + h]]) : rect(x, y, w, h);
  P.add(glass, GLASS(x, y, h), false);
  P.detail(poly([[x - 1, y + h * 0.6], [x + w * 0.56, y - 1], [x + w * 0.84, y - 1], [x - 1, y + h * 0.94]]), 'rgba(255,255,255,0.5)', { clip: glass, blur: 0.8 });
  P.detail(rect(x - 1, y - 1, w + 2, 3), 'rgba(90,110,180,0.22)', { clip: glass, blur: 0.8 });
  P.stroke([[x + w / 2, y + 1], [x + w / 2, y + h]], frame[2], 1.6);
  P.stroke([[x, y + h * 0.5], [x + w, y + h * 0.5]], frame[2], 1.6);
  if (shutters) for (const s of [-1, 1]) {
    const sx = s < 0 ? x - 2 - w * 0.42 : x + w + 2;
    const sh = rect(sx, y - 1, w * 0.42, h + 2);
    P.add(sh, lin(sx, 0, sx + w * 0.42, 0, [[0, shutters[1]], [1, shutters[2]]]), true, { lw: 1.2 });
    for (let k = 1; k < 4; k++) P.stroke([[sx + 1.5, y + (h * k) / 4], [sx + w * 0.42 - 1.5, y + (h * k) / 4]], rgba(shutters[3], 0.6), 0.9);
  }
  if (box) flowerBox(P, x - 4, y + h + 2, w + 8, box);
}
export function flowerBox(P, x, y, w, cols = [PINK[2], '#fff2a8', '#ffffff']) {
  const r = rng(Math.round(x * 7 + y));
  for (let i = 0; i < w / 4; i++) {
    const fx = x + 2 + r() * (w - 4);
    P.add(ell(fx, y - 1 - r() * 3, 3.6, 2.8), GRASS[1 + Math.floor(r() * 3)], true, { lw: 0.8 });
  }
  for (let i = 0; i < w / 6; i++) flower(P, x + 3 + r() * (w - 6), y - 3 - r() * 4, 1.6, cols[i % cols.length]);
  timber(P, x, y, w, 6);
}
// A round-topped door with planks, a knob, a little step.
function door(P, x, y, w, h, pal, { knob = '#ffd86a', heart = false } = {}) {
  const d = poly([[x, y + h], ...cr([[x, y + w * 0.5], [x + w * 0.5, y], [x + w, y + w * 0.5]], false, 6), [x + w, y + h]]);
  P.add(d, lin(x, 0, x + w, 0, [[0, pal[1]], [0.6, pal[2]], [1, pal[3]]]), true, { lw: 1.6 });
  for (let k = 1; k < 3; k++) P.stroke([[x + (w * k) / 3, y + 6], [x + (w * k) / 3, y + h - 1]], rgba(pal[4], 0.5), 1, { clip: d });
  P.band(d, cr([[x + 3, y + h], [x + 3, y + w * 0.5], [x + w * 0.45, y + 3]], false, 4), 2, rgba(pal[0], 0.7));
  P.add(ell(x + w - 5, y + h * 0.6, 1.8, 1.8), knob, true, { lw: 0.8 });
  if (heart) heartShape(P, x + w / 2, y + h * 0.36, 3.2, pal[0]);
  P.add(rect(x - 3, y + h, w + 6, 3), STONE.lt, true, { lw: 1.2 });
}
export function heartShape(P, x, y, r, c, o = {}) {
  const h = poly(cr([[x, y + r * 1.1], [x - r * 1.1, y - r * 0.1], [x - r * 0.6, y - r * 0.85], [x, y - r * 0.35], [x + r * 0.6, y - r * 0.85], [x + r * 1.1, y - r * 0.1]], true, 4));
  P.add(h, c, true, { lw: 0.9, ...o });
}
// A pitched roof over (x0..x1) from eave y to ridge yr, an overhang: rows of round-ended tiles, each its own tone, or
// thatch in deep soft courses.
function roof(P, x0, x1, ye, yr, pal, { kind = 'tile', round = 0.25 } = {}) {
  const mx = (x0 + x1) / 2;
  const p = poly(cr([[x0 - 8, ye + 4], [x0 - 4, ye - 2], [mx - (x1 - x0) * round * 0.2, yr], [mx + (x1 - x0) * round * 0.2, yr], [x1 + 4, ye - 2], [x1 + 8, ye + 4]], true, 4));
  P.add(p, lin(0, yr, 0, ye + 4, [[0, pal[1]], [1, pal[2]]]), true, { lw: 1.8 });
  const thatch = kind === 'thatch';
  const rows = Math.max(2, Math.round((ye - yr) / (thatch ? 13 : 8.5)));
  const rh = (ye + 4 - yr) / rows;
  // (from the eaves up, so each row lies over the one under it)
  for (let k = rows - 1; k >= 0; k--) {
    const y = yr + k * rh;
    const tone = k / Math.max(1, rows - 1);
    if (thatch) {
      const hem = [];
      for (let x = x0 - 14; x <= x1 + 14; x += 7) hem.push([x, y + rh + 1.6 * Math.sin(x * 0.4 + k * 2) + 1.4 * hash(x + k * 9)]);
      const c = poly([[x0 - 16, y - 8], [x1 + 16, y - 8], ...cr(hem, false, 4).reverse()]);
      P.detail(poly([[x0 - 16, y], [x1 + 16, y], ...cr(hem, false, 4).map(([a, b]) => [a, b + 3]).reverse()]), rgba(pal[4], 0.34), { clip: p, blur: 1.6 });
      P.detail(c, lin(0, y, 0, y + rh, [[0, mixHex(pal[1], pal[2], tone * 0.5)], [1, mixHex(pal[1], pal[2], 0.45 + tone * 0.4)]]), { clip: p });
      for (let x = x0 - 12; x < x1 + 12; x += 4.6) {
        const h = hash(x * 1.3 + k * 7);
        P.stroke([[x, y + rh * (0.1 + 0.3 * h)], [x + 0.8, y + rh * (0.7 + 0.3 * h)]], h > 0.5 ? rgba(pal[0], 0.5) : rgba(pal[3], 0.4), 1.1, { clip: p });
      }
      continue;
    }
    const w = 12;
    for (let x = x0 - 18 + (k % 2) * (w / 2); x < x1 + 18; x += w) {
      const h = hash(x * 1.7 + k * 5.3);
      const c = mixHex(mixHex(pal[1], pal[2], 0.25 + 0.55 * tone), h > 0.5 ? pal[1] : pal[3], Math.abs(h - 0.5) * 0.4);
      const tile = (d) => poly([[x + 0.3, y - 3], [x + w - 0.3, y - 3], ...cr([[x + w - 0.3, y + rh * 0.55 + d], [x + w * 0.5, y + rh + 1 + d], [x + 0.3, y + rh * 0.55 + d]], false, 5)]);
      P.detail(tile(1.2), rgba(pal[4], 0.4), { clip: p });
      P.detail(tile(0), lin(0, y - 2, 0, y + rh, [[0, mixHex(c, pal[3], 0.16)], [0.5, c], [1, mixHex(c, pal[0], 0.34)]]), { clip: p });
    }
  }
  // the light lying on its near slope, the far side turned away, a fat ridge
  P.detail(ell(lerp(x0, mx, 0.62), lerp(yr, ye, 0.5), (x1 - x0) * 0.16, (ye - yr) * 0.44, 0.7), rgba(pal[0], 0.6), { clip: p, blur: 7 });
  P.detail(poly([[mx + (x1 - x0) * 0.14, yr - 4], [x1 + 16, yr - 4], [x1 + 16, ye + 8], [mx + (x1 - x0) * 0.4, ye + 8]]), rgba(pal[3], 0.3), { clip: p, blur: 8 });
  const rw = Math.max(5, (x1 - x0) * round * 0.2 + 4);
  P.detail(poly(ribbon([[mx - rw, yr + 2.4], [mx, yr + 1.4], [mx + rw, yr + 2.4]], () => 4.4, { n: 5 })), mixHex(pal[0], pal[1], 0.5), { clip: p });
  return p;
}

// ---------- Trees ----------
// A blossom tree, designed as a whole (2026-12-02, the player: the first ones, a heap of loose pink circles, looked
// "horrendous"): a trunk that flares into roots and forks into two limbs, and a crown of a few big soft masses of
// blossom with scalloped edges, one light from up left (pale tops, rosy undersides, a shade where masses tuck under
// each other), a scatter of open flowers on the lit sides. `s`: its scale.
const BARK = ['#f4dccc', '#dcb8a8', '#c09888', '#a47c7c', '#8c6870'];
export function blossomTreePiece(id, s = 1, seed = 1, pal = PETAL) {
  return piece(`sv:tree:${id}`, [-60 * s, -150 * s, 60 * s, 6], (P) => {
    // the ground shade and the roots flaring into it
    P.detail(ell(0, 0, 42 * s, 4.5), rgba('#7a5a6a', 0.18));
    const trunk = poly(cr([
      [-22 * s, 0], [-11 * s, -6 * s], [-8 * s, -34 * s], [-10 * s, -64 * s], [-16 * s, -92 * s], [-30 * s, -116 * s],
      [-22 * s, -120 * s], [-6 * s, -100 * s], [2 * s, -112 * s], [24 * s, -128 * s], [30 * s, -120 * s], [12 * s, -96 * s],
      [8 * s, -64 * s], [9 * s, -34 * s], [12 * s, -6 * s], [24 * s, 0],
    ], true, 5));
    P.add(trunk, lin(-20 * s, 0, 20 * s, 0, [[0, BARK[1]], [0.45, BARK[2]], [1, BARK[3]]]), true, { lw: 1.9 });
    // the bark: the lit left edge, a few soft vertical grooves, a knot
    P.band(trunk, cr([[-12 * s, -4], [-6 * s, -36 * s], [-8 * s, -66 * s], [-14 * s, -94 * s]], false, 4), 2.6 * s, rgba(BARK[0], 0.7));
    for (const dx of [-1, 4]) P.stroke(cr([[dx * s, -6 * s], [(dx + 1) * s, -40 * s], [dx * s, -70 * s]], false, 4), rgba(BARK[4], 0.35), 1.1, { clip: trunk });
    P.detail(ell(3 * s, -48 * s, 2.4 * s, 3.4 * s), rgba(BARK[4], 0.5), { blur: 0.5 });
    P.band(trunk, cr([[10 * s, -4], [7 * s, -40 * s], [9 * s, -80 * s]], false, 4), 3 * s, rgba(BARK[4], 0.25));
    // a few fallen petals round its foot, and a little clover
    const r = rng(seed + 9);
    for (let i = 0; i < 9; i++) P.detail(ell((r() - 0.5) * 84 * s, -1 - r() * 2, 2.4, 1.3, r()), i % 3 ? pal[1] : pal[2]);
  }, { out: OWN, lw: 1.8 });
}

// Its crown, a piece of its own (index.js lets it breathe and sway a touch over the trunk), drawn round the crown's
// foot (0, 0), which sits CROWN_AT * s up the trunk (where the limbs end).
export const CROWN_AT = 110;
export function blossomCrownPiece(id, s = 1, seed = 1, pal = PETAL) {
  return piece(`sv:crown:${id}`, [-118 * s, -140 * s, 118 * s, 40 * s], (P) => {
    const k = (v) => v * s;
    const deep = '#c873ac';
    // the far side of it, in its own shade, showing low down between the limbs
    crown(P, k(2), k(-18), k(78), k(26), 50, k(17), [pal[2], mixHex(pal[2], pal[3], 0.5), mixHex(pal[3], pal[4], 0.3)], seed + 3, { line: true, shade: pal[4], gloss: 0.14 });
    // the limbs reaching up into it
    for (const [x0, y0, x1, y1] of [[-14, 18, -50, -26], [16, 14, 44, -32], [0, 20, 4, -50]]) P.detail(poly(ribbon(cr([[k(x0), k(y0)], [k(lerp(x0, x1, 0.5)) + k(4), k(lerp(y0, y1, 0.5))], [k(x1), k(y1)]], false, 4), (u) => k(8 - u * 5), {})), lin(0, k(20), 0, k(-40), [[0, BARK[2]], [1, mixHex(BARK[3], pal[3], 0.5)]]));
    // three great heaps of blossom, the top one in the light
    const heap = (x, y, rx, ry, n, q, g) => {
      P.detail(ell(k(x + 5), k(y + ry * 0.8), k(rx * 1.02), k(ry * 0.6)), rgba(deep, 0.3), { blur: k(7) });
      return crown(P, k(x), k(y), k(rx), k(ry), n, k(15), [pal[0], q, mixHex(pal[2], pal[3], 0.25)], seed + x, { line: true, shade: deep, gloss: g });
    };
    const heaps = [[[46, -34, 44, 24, 34], mixHex(pal[1], pal[2], 0.5), 0.42], [[-48, -30, 46, 25, 36], mixHex(pal[1], pal[2], 0.3), 0.5], [[-4, -66, 52, 33, 48], mixHex(pal[1], pal[2], 0.16), 0.6]].map(([h, q, g]) => [h, heap(...h, q, g)]);
    // open blossoms caught in the light, and single petals turned over
    const r = rng(seed * 31 + 7);
    for (const [[x, y, rx, ry], all] of heaps) for (let i = 0; i < 16; i++) {
      const a = r() * TAU;
      const d = Math.sqrt(r());
      const [fx, fy] = [k(x + Math.cos(a) * rx * d), k(y + Math.sin(a) * ry * d)];
      if (i < 5) flower(P, fx, fy, Math.max(1.5, 2.6 * s), '#fffafc', all);
      else P.detail(ell(fx, fy, k(2.8), k(1.6), r() * 3), i % 2 ? 'rgba(255,255,255,0.75)' : rgba(pal[3], 0.4), { clip: all });
    }
  }, { out: OWN, lw: 1.6 });
}
// A balloon on its string (the string is drawn live), round its knot (0, 0).
export function balloonPiece(c) {
  return piece(`sv:balloon:${c}`, [-9, -22, 9, 2], (P) => {
    P.add(ell(0, -10, 7, 9), rad(-2, -13, 10, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, { lw: 1.1 });
    P.add(poly([[-2, 0], [2, 0], [0, -2]]), c, true, { lw: 0.8 });
    P.detail(ell(-2.6, -14, 1.6, 2.6, -0.3), rgba('#ffffff', 0.7));
  }, { out: OWN, lw: 1.3 });
}
export const BALLOONS = [[50, -128, PINK[2]], [42, -118, SKY[2]], [54, -112, '#fff2a8']];

// ---------- Gate Lane ----------
// The Mochi gate: two pillars of stacked rice cakes, rose and white and green, dusted with sugar, a salted cherry leaf
// laid between them; a long soft cake lying across the top, its sweet filling showing at the cut ends; three paper
// lanterns under it (lit as you come: doors.js). The whole of it breathes (index.js breatheAt). No faces on it: the Mochi
// themselves have those.
export const GATE_LAMPS = [[-24, -67], [0, -62], [24, -67]];
export function mochiGatePiece(id, x, label) {
  const y = groundY(x);
  return piece(`sv:mochigate:${id}`, [x - 74, y - 160, x + 74, y + 4], (P) => {
    const leaf = (lx, ly, l, a) => {
      const q = (u, v) => [lx + Math.cos(a) * u * l - Math.sin(a) * v * l, ly + Math.sin(a) * u * l + Math.cos(a) * v * l];
      const b = poly(cr([q(0, 0), q(0.28, -0.26), q(0.7, -0.24), q(1.04, 0), q(0.7, 0.24), q(0.28, 0.26)], true, 5));
      P.add(b, lin(...q(0.5, -0.3), ...q(0.5, 0.3), [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.1 });
      P.stroke([q(0.08, 0), q(0.9, 0)], rgba(GRASS[0], 0.7), 0.8);
    };
    const cake = (cx, cy, rx, ry, [hi, base, sh]) => {
      const m = poly(cr([[cx - rx * 0.96, cy + ry * 0.62], [cx - rx * 1.04, cy - ry * 0.06], [cx - rx * 0.76, cy - ry * 0.82], [cx - rx * 0.2, cy - ry * 1.04], [cx + rx * 0.3, cy - ry], [cx + rx * 0.8, cy - ry * 0.78], [cx + rx * 1.04, cy - ry * 0.02], [cx + rx * 0.96, cy + ry * 0.64], [cx + rx * 0.5, cy + ry], [cx - rx * 0.5, cy + ry]], true, 6));
      P.add(m, rad(cx - rx * 0.3, cy - ry * 0.5, rx * 1.7, [[0, hi], [0.5, base], [1, sh]]), true, { lw: 1.4 });
      P.detail(ell(cx + rx * 0.1, cy + ry * 0.8, rx * 0.9, ry * 0.4), rgba(sh, 0.6), { clip: m, blur: 2.4 });
      // the sugar on it, and a thumb's soft dent
      P.detail(ell(cx - rx * 0.2, cy - ry * 0.7, rx * 0.62, ry * 0.34, -0.1), 'rgba(255,255,255,0.85)', { clip: m, blur: 2 });
      for (let k = 0; k < 9; k++) P.detail(ell(cx + (hash(k * 3 + cy) - 0.5) * rx * 1.5, cy - ry * (0.2 + 0.7 * hash(k * 5 + cx)), 0.8, 0.6), 'rgba(255,255,255,0.95)', { clip: m });
      P.detail(ell(cx + rx * 0.42, cy + ry * 0.1, rx * 0.26, ry * 0.3), rgba(sh, 0.4), { clip: m, blur: 2 });
      return m;
    };
    const ROSE = ['#fff0f6', '#ffcadd', '#f09cc0'];
    const WHITE = ['#ffffff', '#fff6f0', '#ecd4d4'];
    const LEAF = ['#f0fce4', '#c4e8b4', '#8cc89c'];
    for (const s of [-1, 1]) {
      const px = x + s * 46;
      cake(px, y - 12, 19, 13, ROSE);
      leaf(px - s * 16, y - 24, 15, s < 0 ? 0.24 : Math.PI - 0.24);
      cake(px + s, y - 35, 17, 12, WHITE);
      cake(px - s, y - 56, 15.4, 11, LEAF);
      cake(px, y - 75, 13.6, 10, ROSE);
    }
    // the long one across the top, sagging a little over them
    const ay = y - 94;
    const arch = poly(cr([[x - 64, ay + 6], [x - 63, ay - 8], [x - 44, ay - 17], [x, ay - 21], [x + 44, ay - 17], [x + 63, ay - 8], [x + 64, ay + 6], [x + 52, ay + 11], [x + 26, ay + 6], [x, ay + 4], [x - 26, ay + 6], [x - 52, ay + 11]], true, 7));
    P.add(arch, lin(0, ay - 21, 0, ay + 12, [[0, '#ffffff'], [0.45, '#fff2f4'], [1, '#f4c8d8']]), true, { lw: 1.6 });
    P.detail(poly(ribbon([[x - 58, ay + 5], [x - 26, ay + 1], [x, ay - 1], [x + 26, ay + 1], [x + 58, ay + 5]], () => 6, { n: 6 })), 'rgba(232,150,184,0.34)', { clip: arch, blur: 3 });
    P.detail(ell(x - 16, ay - 15, 38, 4), 'rgba(255,255,255,0.9)', { clip: arch, blur: 1.6 });
    // rose icing poured over it, running down here and there
    const drip = [];
    for (let k = 0; k < 8; k++) {
      const [a, w] = [x - 47 + k * 11.75, 11.75];
      const b = ay - 10 - 3 * Math.sin(((k + 0.5) / 8) * Math.PI);
      const l = 3 + 7 * hash(k * 2.3 + x);
      drip.push([a, b], [a + w * 0.22, b + l * 0.8], [a + w * 0.5, b + l + 1.4], [a + w * 0.78, b + l * 0.8], [a + w, b]);
    }
    const ice = poly([...cr([[x - 46, ay - 10], [x - 36, ay - 18], [x, ay - 22.6], [x + 36, ay - 18], [x + 46, ay - 10]], false, 6), ...cr(drip.reverse(), false, 5)]);
    P.detail(ice, lin(0, ay - 22, 0, ay + 2, [[0, '#ffdcea'], [0.5, '#ffb4d0'], [1, '#f48cb8']]), { clip: arch });
    P.detail(poly(ribbon([[x - 34, ay - 15.6], [x - 14, ay - 18.4], [x + 6, ay - 19]], (u) => 2.6 * Math.sin(Math.PI * u) + 0.3, { n: 6 })), 'rgba(255,255,255,0.9)', { clip: arch });
    for (let k = 0; k < 14; k++) P.detail(ell(x - 34 + k * 5.2, ay - 12 - 5 * hash(k * 3), 1.2, 0.7, k), ['#ffffff', '#fff0a8', '#c4ecb4'][k % 3], { clip: ice });
    leaf(x - 5, ay - 18, 17, -2.74);
    leaf(x + 5, ay - 18, 17, -0.4);
    // the string of paper lanterns under it
    const line = cr([[x - 40, ay + 8], ...GATE_LAMPS.map(([a, b]) => [x + a, y + b - 8]), [x + 40, ay + 8]], false, 6);
    P.stroke(line, '#b08878', 1.1);
    for (const [k, [a, b]] of GATE_LAMPS.entries()) {
      const c = [['#fff4d8', '#ffc88c'], ['#fff0f4', '#ffa8c4'], ['#fff4d8', '#ffc88c']][k];
      const g = poly(cr([[x + a - 4, y + b - 6], [x + a - 7, y + b], [x + a - 4, y + b + 6], [x + a + 4, y + b + 6], [x + a + 7, y + b], [x + a + 4, y + b - 6]], true, 6));
      P.add(g, rad(x + a - 1, y + b - 1, 9, [[0, c[0]], [1, c[1]]]), true, { lw: 1.1 });
      for (const q of [-3, 0, 3]) P.stroke([[x + a - 6, y + b + q], [x + a + 6, y + b + q]], 'rgba(200,120,120,0.28)', 0.7, { clip: g });
      for (const q of [-6.4, 6.4]) P.detail(poly(soft([[x + a - 3, y + b + q - 1], [x + a + 3, y + b + q - 1], [x + a + 3, y + b + q + 1], [x + a - 3, y + b + q + 1]], 0.6)), '#c08c70');
    }
    if (label) {
      for (const s of [-1, 1]) P.add(poly(ribbon([[x + s * 20, ay - 15], [x + s * 20, ay - 30]], () => 4, { n: 2, caps: false })), lin(x + s * 20 - 2, 0, x + s * 20 + 2, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
      plantedWord(P, label, x, y - 122, 12, { seed: x });
    }
  }, { out: OWN, lw: 1.6 });
}
// The welcome arch over the Palace Lawn path: two dressed-stone pillars with flower wreaths and lamps on top, a curved
// beam of honey wood carrying the village's name, climbing roses and sweet peas.
export function welcomeArchPiece(x) {
  const y = groundY(x);
  return piece('sv:welcomearch', [x - 92, y - 186, x + 92, y + 12], (P) => {
    for (const s of [-1, 1]) {
      const px = x + s * 66;
      // the pillar: courses of dressed stone, each block its own pale tone, a broad foot and cap
      const pil = poly([[px - 14, y], [px - 12.6, y - 60], [px - 12, y - 112], [px + 12, y - 112], [px + 12.6, y - 60], [px + 14, y]]);
      P.add(pil, STONE.base, true, { lw: 1.6 });
      for (let row = 0; row < 8; row++) {
        const by = y - (row + 1) * 14;
        for (const [a, b] of row % 2 ? [[-15, 2], [2, 15]] : [[-15, -4], [-4, 15]]) {
          const h = hash(px + row * 5 + a);
          const bl = poly(soft([[px + a + 0.5, by + 0.6], [px + b - 0.5, by + 0.6], [px + b - 0.5, by + 13.4], [px + a + 0.5, by + 13.4]], 2));
          P.detail(bl, lin(0, by, 0, by + 14, [[0, h > 0.5 ? STONE.hi : mixHex(STONE.hi, '#ffe8f0', 0.6)], [1, h > 0.3 ? STONE.lt : mixHex(STONE.lt, STONE.base, 0.6)]]), { clip: pil });
        }
      }
      P.detail(rect(px + 6, y - 114, 12, 116), rgba(STONE.deep, 0.26), { clip: pil, blur: 4 });
      P.detail(rect(px - 14, y - 114, 5, 116), 'rgba(255,255,255,0.6)', { clip: pil, blur: 2 });
      const slab = (hy, w, h) => P.add(poly(soft([[px - w, hy], [px + w, hy], [px + w, hy + h], [px - w, hy + h]], 2.4)), lin(0, hy, 0, hy + h, [[0, STONE.hi], [1, STONE.base]]), true, { lw: 1.4 });
      slab(y - 119, 17, 8);
      slab(y - 9, 17, 9);
      // the lamp on top
      const lan = poly(cr([[px - 6, y - 119], [px - 8, y - 128], [px - 6, y - 138], [px + 6, y - 138], [px + 8, y - 128], [px + 6, y - 119]], true, 4));
      P.add(lan, rad(px - 1, y - 129, 11, [[0, '#fffdf0'], [1, '#ffdc9c']]), true, { lw: 1.3 });
      for (const q of [-3, 3]) P.stroke([[px + q, y - 137], [px + q * 1.2, y - 120]], rgba(PLUM[2], 0.5), 0.9, { clip: lan });
      P.add(poly(cr([[px - 10, y - 137], [px - 5, y - 144], [px, y - 149], [px + 5, y - 144], [px + 10, y - 137], [px, y - 135.6]], true, 4)), lin(px - 10, 0, px + 10, 0, [[0, PLUM[1]], [1, PLUM[3]]]), true, { lw: 1.3 });
      P.add(ell(px, y - 150, 2, 2), '#ffe49c', true, { lw: 0.9 });
      // a flower wreath slung round the pillar's middle
      garland(P, cr([[px - 13, y - 72], [px - 5, y - 66], [px + 5, y - 66], [px + 13, y - 72]], false, 5), 4.4, px, 3);
      // roses climbing its inner side out of a bed of them
      const vine = cr([0, 1, 2, 3, 4, 5].map((k) => [px - s * (12 + 3 * Math.sin(k * 1.8)), y - 2 - k * 12]), false, 5);
      P.stroke(vine, GRASS[3], 1.7);
      for (let k = 0; k < 7; k++) {
        const [vx, vy] = vine[Math.min(vine.length - 1, 2 + k * 4)];
        P.add(ell(vx - s * 3, vy + 2, 3.8, 2.3, s * 0.6), GRASS[k % 2 ? 1 : 2], true, { lw: 0.8 });
        if (k % 2 === 0) rose(P, vx + s * 1.4, vy - 1, 3 - k * 0.2, k % 4 ? '#ffd8e8' : PINK[2], k);
      }
      for (let k = 0; k < 5; k++) rose(P, px - 12 + k * 6, y - 3.4 - 1.6 * (k % 2), 3.1, [PINK[2], '#ffffff', '#ffe4a4'][k % 3], k * 2);
    }
    // the beam, one great bent timber
    const by = y - 112;
    const line = cr([[x - 82, by - 1], [x - 60, by - 11], [x - 28, by - 17], [x, by - 18.6], [x + 28, by - 17], [x + 60, by - 11], [x + 82, by - 1]], false, 6);
    const beam = poly(ribbon(line, (u) => 13 - 3 * Math.abs(u - 0.5), { n: 3 }));
    P.add(beam, lin(0, by - 26, 0, by + 4, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.7 });
    for (const [d, a] of [[-3.4, 0.5], [0.6, 0.34], [3.4, 0.5]]) P.stroke(line.slice(3, -3).map(([a0, b0]) => [a0, b0 + d + 0.6 * Math.sin(a0 * 0.2 + d)]), d < -3 ? 'rgba(255,255,255,0.75)' : rgba(WOOD[3], a), 1.1, { clip: beam });
    // the village's name, growing along the top of it
    for (const s of [-1, 1]) timber(P, x + s * 34 - 2.5, by - 46, 5, 30);
    plantedWord(P, 'SPROUT VILLAGE', x, by - 47, 10.6, { seed: 5 });
    // and the way's own little box hanging under the beam: up the path to the Palace Lawn
    for (const s of [-1, 1]) P.stroke([[x + s * 24, by - 10], [x + s * 24, by + 4]], '#c8a48c', 1.6);
    plantedWord(P, 'PALACE LAWN', x, by + 13, 6.8, { seed: 2, board: ['#fff4fa', '#ffd8e8'] });
    // a garland of blossom along the beam's top
    garland(P, line.slice(2, -2).map(([a, b]) => [a, b - 6.6]), 5.4, 9, 4);
  }, { out: OWN, lw: 1.6 });
}
// Mira's info kiosk: a little mint-roofed booth with a counter, a map of the village pinned up, a bell, a pot of
// daisies and the "Info" sign.
export function kioskPiece(x) {
  const y = groundY(x);
  return piece('sv:kiosk', [x - 60, y - 130, x + 60, y + 4], (P) => {
    wall(P, x - 40, y - 74, 80, 74);
    // the window/counter opening, the counter shelf
    const hole = rect(x - 30, y - 64, 60, 30);
    P.add(hole, lin(0, y - 64, 0, y - 34, [[0, '#f6e0c4'], [1, '#e2c49e']]), true, { lw: 1.4 });
    // the village map pinned up inside
    const map = rect(x - 22, y - 60, 26, 20);
    P.add(map, '#fffaf0', true, { lw: 1 });
    P.stroke(cr([[x - 20, y - 46], [x - 12, y - 52], [x - 4, y - 48], [x + 2, y - 56]], false, 3), SKY[3], 1.2);
    P.add(ell(x - 12, y - 52, 2, 2), PINK[3], true, { lw: 0.6 });
    P.add(ell(x + 14, y - 52, 5, 5), '#ffd86a', true, { lw: 1 });
    P.detail(rect(x - 31, y - 65, 62, 9), rgba(WOOD[4], 0.4), { clip: hole, blur: 3 });
    timber(P, x - 35, y - 36, 70, 6);
    // a bell and a daisy pot on the counter
    P.add(poly(cr([[x + 16, y - 36], [x + 17, y - 42], [x + 21, y - 45], [x + 25, y - 42], [x + 26, y - 36]], true, 3)), '#ffd86a', true, { lw: 1 });
    P.add(rect(x - 30, y - 44, 9, 8), '#e89a7a', true, { lw: 1 });
    for (let k = 0; k < 3; k++) flower(P, x - 28 + k * 3, y - 47 - (k % 2) * 2, 1.6, '#ffffff');
    // the lower panel: boards with a painted flower
    for (let k = 0; k < 6; k++) timber(P, x - 36 + k * 12, y - 28, 12, 26, { c: [MINT[0], mixHex(MINT[1], MINT[2], 0.2 + 0.4 * hash(k * 3)), MINT[2], MINT[3]], lw: 1.1 });
    P.detail(rect(x - 38, y - 30, 76, 7), rgba(MINT[4], 0.4), { blur: 2.4, clip: rect(x - 36, y - 28, 72, 26) });
    flower(P, x, y - 14, 4.4, PINK[2]);
    // the roof
    roof(P, x - 46, x + 46, y - 74, y - 108, MINT);
    plantedWord(P, 'INFO', x, y - 112, 12, { seed: 3 });
  }, { out: OWN, lw: 1.8 });
}
// The road to Coinbridge: a little picket gate either side of the road, its name over it, a coin on top.
export function roadGatePiece(x) {
  const y = groundY(x);
  return piece('sv:roadgate', [x - 70, y - 130, x + 70, y + 4], (P) => {
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const px = x + s * (34 + k * 10);
        const pk = poly([[px - 3.4, y], ...cr([[px - 3.4, y - 24], [px - 2, y - 29], [px, y - 31], [px + 2, y - 29], [px + 3.4, y - 24]], false, 4), [px + 3.4, y]]);
        P.add(pk, lin(px - 3, 0, px + 3, 0, [[0, '#ffffff'], [0.5, '#fffaf2'], [1, '#ecdcd8']]), true, { lw: 1.2 });
      }
      P.add(rect(x + s * 31 - (s > 0 ? 0 : 26), y - 20, 26, 4), '#f4ece2', true, { lw: 1 });
      // gate posts with a ball on top
      timber(P, x + s * 26 - 4, y - 58, 8, 58);
      P.add(ell(x + s * 26, y - 61, 5, 5), rad(x + s * 26 - 1.6, y - 62.6, 7, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.2 });
    }
    // the coin sign swinging over the road from a crossbar
    timber(P, x - 32, y - 70, 64, 6);
    // the road's name growing along it, and the pin its coin turns on (live: doors.js)
    plantedWord(P, 'COINBRIDGE', x, y - 75, 8, { seed: 4, board: ['#fffbe0', '#ffe4a0'] });
    timber(P, x - 1.4, y - 97, 2.8, 12);
  }, { out: OWN, lw: 1.8 });
}
// The farmhouse: two storeys of cream plaster under a deep golden thatch, timber beams, a chimney, windows with
// shutters and flower boxes, a pink door with a heart, a bench and a watering can by the door.
export function farmhousePiece(x) {
  const y = groundY(x);
  return piece('sv:farmhouse', [x - 136, y - 200, x + 136, y + 4], (P) => {
    // the chimney behind the thatch
    const ch = rect(x + 44, y - 176, 18, 50);
    P.add(ch, '#eca898', true, { lw: 1.4 });
    for (let row = 0; row < 7; row++) for (let k = 0; k < 3; k++) {
      const [bx, by] = [x + 40 + k * 9 + (row % 2) * 4.5, y - 176 + row * 7];
      P.detail(poly(soft([[bx + 0.4, by + 0.4], [bx + 8.6, by + 0.4], [bx + 8.6, by + 6.6], [bx + 0.4, by + 6.6]], 1.4)), mixHex('#ffd4c4', '#f4b0a0', hash(row * 5 + k)), { clip: ch });
    }
    P.detail(rect(x + 55, y - 178, 9, 54), 'rgba(184,96,112,0.3)', { clip: ch, blur: 2.4 });
    P.add(poly(soft([[x + 41, y - 182], [x + 65, y - 182], [x + 65, y - 174], [x + 41, y - 174]], 2)), lin(0, y - 182, 0, y - 174, [[0, '#ffdccc'], [1, '#eca898']]), true, { lw: 1.3 });
    wall(P, x - 92, y - 116, 184, 116);
    // its timber frame: posts, a rail, and a brace in each corner of the upper floor
    const brace = (x0, y0, x1, y1, x2, y2) => P.add(poly(ribbon(cr([[x0, y0], [x1, y1], [x2, y2]], false, 6), () => 4.6, { n: 2, caps: false })), lin(0, Math.min(y0, y2), 0, Math.max(y0, y2), [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.1 });
    for (const s of [-1, 1]) brace(x + s * 27, y - 64, x + s * 16, y - 78, x + s * 4, y - 112);
    for (const s of [-1, 1]) timber(P, x + s * 89.5 - 3.5, y - 116, 7, 116);
    for (const s of [-1, 1]) timber(P, x + s * 30 - 3, y - 116, 6, 116);
    timber(P, x - 95, y - 63, 190, 7);
    // windows: two upstairs, two down
    windowPane(P, x - 72, y - 104, 26, 28, { shutters: SKY, box: [PINK[2], '#ffffff', '#fff2a8'] });
    windowPane(P, x + 46, y - 104, 26, 28, { shutters: SKY, box: [PINK[2], '#ffffff', '#fff2a8'] });
    windowPane(P, x - 72, y - 46, 26, 26, { box: ['#ffffff', PINK[1]] });
    windowPane(P, x + 46, y - 46, 26, 26, { box: ['#fff2a8', PINK[2]] });
    door(P, x - 14, y - 50, 28, 47, PINK, { heart: true });
    // a rose over the door
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const a = (k / 3.4) * 1.5;
      const [rx, ry] = [x + s * (4 + Math.sin(a) * 16), y - 34 - Math.cos(a) * 20];
      P.add(ell(rx + s * 2, ry + 2, 4, 2.4, s * a), GRASS[1 + (k % 3)], true, { lw: 0.8 });
      if (k % 2 === (s > 0 ? 0 : 1)) rose(P, rx, ry, 3, [PINK[2], '#ffd8e8'][k % 2], k);
    }
    // the thatch, deep and soft, with a little dormer window under its own eyebrow of straw
    const th = roof(P, x - 104, x + 104, y - 116, y - 182, THATCH, { kind: 'thatch', round: 0.6 });
    P.detail(ell(x, y - 130, 30, 8), rgba(THATCH[4], 0.34), { clip: th, blur: 4 });
    const face = poly([[x - 15, y - 131], ...cr([[x - 15, y - 146], [x, y - 156], [x + 15, y - 146]], false, 6), [x + 15, y - 131]]);
    P.add(face, lin(x - 15, 0, x + 15, 0, [[0, CREAM.hi], [1, CREAM.base]]), true, { lw: 1.2 });
    windowPane(P, x - 8, y - 150, 16, 16, { arch: true });
    const brow = cr([[x - 27, y - 133], [x - 18, y - 148], [x, y - 160], [x + 18, y - 148], [x + 27, y - 133]], false, 7);
    const bp = poly(ribbon(brow, (u) => 6 + 5 * Math.sin(Math.PI * u), { n: 3 }));
    P.add(bp, lin(0, y - 166, 0, y - 130, [[0, THATCH[0]], [0.5, THATCH[1]], [1, THATCH[2]]]), true, { lw: 1.3 });
    for (let k = 2; k < brow.length - 2; k += 2) P.stroke([[brow[k][0] - (brow[k][0] - x) * 0.1, brow[k][1] - 3], [brow[k][0] + (brow[k][0] - x) * 0.06, brow[k][1] + 4]], rgba(THATCH[3], 0.4), 1, { clip: bp });
    // a bench and a watering can
    for (const lx of [22, 45]) timber(P, x + lx, y - 11, 3.6, 11);
    timber(P, x + 19, y - 14, 33, 4.4);
    const can = poly(cr([[x - 45, y], [x - 46.6, y - 12], [x - 33, y - 12], [x - 31.6, y]], true, 4));
    P.add(poly(ribbon(cr([[x - 45, y - 5], [x - 51, y - 8], [x - 56, y - 15]], false, 4), (u) => 3 - u, {})), SKY[2], true, { lw: 1 });
    P.stroke(cr([[x - 44, y - 11], [x - 39, y - 18], [x - 32.6, y - 8]], false, 5), SKY[3], 1.7);
    P.add(can, lin(x - 46, 0, x - 32, 0, [[0, SKY[0]], [0.5, SKY[1]], [1, SKY[2]]]), true, { lw: 1.1 });
    tuft(P, x - 96, y, 8);
    tuft(P, x + 96, y, 9);
  }, { out: OWN, lw: 1.7 });
}
// Poppy's bakery: a cream shop under a roof shaped like a fresh loaf (scored, glossy), a round strawberry door, a
// striped awning over a window full of bread. (Over it the flour deck: deckPiece.)
export function bakeryPiece(x) {
  const y = groundY(x);
  return piece('sv:bakery', [x - 112, y - 206, x + 112, y + 4], (P) => {
    // a little chimney poking out of the loaf, for the ovens
    P.add(rect(x - 46, y - 196, 18, 70), lin(x - 46, 0, x - 28, 0, [[0, '#ffb49c'], [1, '#b85c58']]), true, { lw: 1.6 });
    P.add(rect(x - 49, y - 202, 24, 8), '#e88474', true, { lw: 1.4 });
    wall(P, x - 76, y - 100, 152, 100, CREAM);
    // the loaf roof
    const loaf = poly(cr([[x - 90, y - 96], [x - 92, y - 118], [x - 70, y - 150], [x, y - 164], [x + 70, y - 150], [x + 92, y - 118], [x + 90, y - 96]], true, 6));
    P.add(loaf, rad(x - 30, y - 152, 128, [[0, '#ffecbc'], [0.4, '#fccc84'], [0.8, '#eca468'], [1, '#cc7c58']]), true, { lw: 1.8 });
    P.detail(poly(ribbon([[x - 92, y - 98], [x, y - 96], [x + 92, y - 98]], () => 18, { n: 6 })), 'rgba(188,92,84,0.36)', { clip: loaf, blur: 6 });
    P.detail(ell(x - 34, y - 148, 40, 8, -0.26), 'rgba(255,255,240,0.7)', { clip: loaf, blur: 6 });
    // the baker's slashes: pale soft crumb opened up, the crust's lip lifted along one side, a little flour
    for (const k of [-2, -1, 0, 1, 2]) {
      const c = cr([[x + k * 31 - 10, y - 110 + Math.abs(k) * 6], [x + k * 30 - 2, y - 130 + Math.abs(k) * 6], [x + k * 29 + 12, y - 146 + Math.abs(k) * 7]], false, 5);
      P.detail(poly(ribbon(c.map(([a, b]) => [a + 2.6, b + 1.6]), (u) => 9 * Math.sin(u * Math.PI) + 0.4, {})), 'rgba(192,104,72,0.5)', { clip: loaf, blur: 1.2 });
      const cut = poly(ribbon(c, (u) => 7.6 * Math.sin(u * Math.PI) + 0.4, {}));
      P.detail(cut, lin(x + k * 30 - 8, 0, x + k * 30 + 12, 0, [[0, '#fff8dc'], [1, '#ffdca4']]), { clip: loaf });
      P.detail(poly(ribbon(c.map(([a, b]) => [a - 2.4, b - 0.8]), (u) => 2 * Math.sin(u * Math.PI) + 0.2, {})), 'rgba(255,255,255,0.8)', { clip: cut });
    }
    for (let k = 0; k < 26; k++) P.detail(ell(x - 70 + 140 * hash(k * 3.1), y - 152 + 26 * hash(k * 5.3) + Math.abs(hash(k * 3.1) - 0.5) * 30, 1.5, 1), 'rgba(255,255,255,0.75)', { clip: loaf });
    // the strawberry door, round, with seeds and a leafy crown
    const dx = x - 2;
    const dr = poly(cr([[dx - 16, y], [dx - 17, y - 30], [dx - 10, y - 46], [dx, y - 50], [dx + 10, y - 46], [dx + 17, y - 30], [dx + 16, y]], true, 5));
    P.add(dr, rad(dx - 5, y - 34, 30, [[0, '#ff9aa6'], [0.6, '#f0606e'], [1, '#c43a52']]), true, { lw: 1.8 });
    for (let k = 0; k < 9; k++) P.add(ell(dx - 10 + (k % 3) * 10, y - 38 + Math.floor(k / 3) * 11, 1.2, 1.8), '#fff2a8', false);
    for (const a of [-0.9, -0.3, 0.3, 0.9]) P.add(ell(dx + Math.sin(a) * 9, y - 50 - Math.cos(a) * 3, 5, 2.4, a), GRASS[2], true, { lw: 1 });
    P.add(ell(dx + 9, y - 22, 2, 2), '#ffd86a', true, { lw: 0.8 });
    P.add(rect(dx - 20, y, 40, 3), STONE.lt, true, { lw: 1.2 });
    // the shop window full of bread under a striped awning
    for (const s of [-1, 1]) {
      const wx = x + s * 48;
      const gl = rect(wx - 18, y - 70, 36, 34);
      timber(P, wx - 21, y - 73, 42, 40);
      P.add(gl, GLASS(wx - 18, y - 70, 34), false);
      // loaves and a cake on shelves
      P.add(rect(wx - 18, y - 50, 36, 3), WOOD[2], false, { clip: gl });
      for (let k = 0; k < 3; k++) P.add(ell(wx - 11 + k * 11, y - 54, 5, 3.4), lin(0, y - 58, 0, y - 50, [[0, '#ffd890'], [1, '#d08a40']]), true, { lw: 0.9, clip: gl, lineClip: gl });
      P.add(rect(wx - 8, y - 46, 16, 8), '#fff0f4', true, { lw: 0.9, clip: gl, lineClip: gl });
      P.add(ell(wx, y - 46, 8, 2.4), PINK[2], true, { lw: 0.8, clip: gl, lineClip: gl });
      P.add(ell(wx, y - 49, 2, 2), RED[2], true, { lw: 0.6, clip: gl, lineClip: gl });
      P.detail(poly([[wx - 18, y - 42], [wx - 4, y - 70], [wx + 5, y - 70], [wx - 11, y - 36]]), 'rgba(255,255,255,0.4)', { clip: gl, blur: 0.8 });
      P.detail(rect(wx - 19, y - 71, 38, 8), 'rgba(90,100,170,0.26)', { clip: gl, blur: 2 });
      awning(P, wx - 23, wx + 23, y - 86, 14, 5, 7, cloth(PINK[2]));
      flowerBox(P, wx - 20, y - 32, 40, ['#ffffff', PINK[2], '#fff2a8']);
    }
  }, { out: OWN, lw: 1.9 });
}

// ---------- Market Lane ----------
// A market stall: a counter on posts, a scalloped striped awning, a sign, its own wares (`kind`: 'salon' Lulu's
// mirror, combs, bows and a hair dryer; 'goods' Pip's potions, bread and a compass).
export function stallPiece(id, x, kind, name, stripe, back) {
  const y = groundY(x);
  const salon = kind === 'salon';
  const C = cloth(stripe);
  return piece(`sv:stall:${id}`, [x - 70, y - 150, x + 70, y + 4], (P) => {
    // the back wall: boards up to the awning, in the awning's shade
    const bw = rect(x - 49, y - 108, 98, 74);
    P.add(bw, back[1], true, { lw: 1.3 });
    for (let k = 0; k < 8; k++) {
      const h = hash(x + k * 3.7);
      P.detail(rect(x - 49 + k * 12.25 + 0.5, y - 108, 11.3, 74), lin(x - 49 + k * 12.25, 0, x - 36.75 + k * 12.25, 0, [[0, back[0]], [1, mixHex(back[0], back[1], 0.4 + 0.5 * h)]]), { clip: bw });
    }
    P.detail(rect(x - 52, y - 110, 104, 24), rgba(salon ? '#a05ca0' : '#a06848', 0.4), { clip: bw, blur: 6 });
    P.detail(rect(x - 52, y - 54, 104, 12), rgba(salon ? '#a05ca0' : '#a06848', 0.2), { clip: bw, blur: 4 });
    for (const s of [-1, 1]) timber(P, x + s * 51 - 3.5, y - 108, 7, 108);
    const shelf = (x0, x1, sy) => {
      P.detail(rect(x0, sy + 3, x1 - x0, 5), 'rgba(120,70,90,0.26)', { clip: bw, blur: 1.6 });
      timber(P, x0, sy, x1 - x0, 3.4, { lw: 1.1 });
    };
    if (salon) {
      // the mirror, in a wreath of shell-pink petals
      const [mx, my] = [x - 24, y - 70];
      P.detail(ell(mx + 2, my + 3, 18, 22), 'rgba(140,70,130,0.26)', { clip: bw, blur: 3 });
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU;
        P.add(ell(mx + Math.cos(a) * 15, my + Math.sin(a) * 19, 4.6, 3.6, a), rad(mx + Math.cos(a) * 14, my + Math.sin(a) * 18 - 1, 6, [[0, '#fff6fa'], [1, k % 2 ? '#ffc4dc' : '#ffb0d0']]), true, { lw: 1.1 });
      }
      const m = ell(mx, my, 13, 17);
      P.add(m, GLASS(mx, my - 17, 34), true, { lw: 1 });
      P.detail(poly([[mx - 14, my + 6], [mx + 2, my - 18], [mx + 8, my - 18], [mx - 10, my + 14]]), 'rgba(255,255,255,0.7)', { clip: m, blur: 0.8 });
      // ribbons and bows on their rail
      timber(P, x - 2, y - 94, 48, 2.8, { lw: 1 });
      [PINK[2], PLUM[1], SKY[2]].forEach((c, k) => {
        const [bx, by] = [x + 6 + k * 16, y - 88];
        const d = mixHex(c, '#8c4c9c', 0.3);
        for (const s of [-1, 1]) {
          P.add(poly(ribbon(cr([[bx, by], [bx + s * 1.4, by + 8], [bx + s * 4, by + 13], [bx + s * 3, by + 19]], false, 4), (u) => 2.6 + u, { n: 2, caps: false })), lin(0, by, 0, by + 19, [[0, d], [0.3, c], [1, mixHex(c, '#ffffff', 0.3)]]), true, { lw: 0.9 });
          P.add(poly(cr([[bx, by], [bx + s * 3.4, by - 4.4], [bx + s * 7, by - 3], [bx + s * 6.6, by + 3], [bx + s * 3, by + 2.6]], true, 5)), rad(bx + s * 4, by - 2, 6, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, { lw: 1 });
        }
        P.add(ell(bx, by, 1.8, 2.1), d, true, { lw: 0.8 });
      });
      // scent bottles and a brush on a shelf, the hair dryer sat on the end of it
      shelf(x - 2, x + 46, y - 59);
      [['#ffc8dc', 0], ['#d4bcfc', 9], ['#b4e0f8', 17]].forEach(([c, dx], k) => {
        const bx = x + 4 + dx;
        P.add(poly(cr([[bx - 2.8, y - 59], [bx - 3.2, y - 63], [bx - 1, y - 65.6], [bx + 1, y - 65.6], [bx + 3.2, y - 63], [bx + 2.8, y - 59]], true, 4)), lin(bx - 3, 0, bx + 3, 0, [[0, '#ffffff'], [0.4, c], [1, mixHex(c, '#9c6cc0', 0.3)]]), true, { lw: 0.9 });
        P.add(ell(bx, y - 67.4 - (k % 2), 1.5, 1.5), '#ffe49c', true, { lw: 0.7 });
      });
      P.add(poly(cr([[x + 29, y - 59], [x + 30, y - 51], [x + 34, y - 51], [x + 34, y - 58]], true, 3)), PINK[2], true, { lw: 1 });
      const dry = poly(cr([[x + 25, y - 57], [x + 27, y - 62.6], [x + 33, y - 63], [x + 38, y - 60.6], [x + 45, y - 61.4], [x + 45, y - 54.6], [x + 38, y - 55.4], [x + 33, y - 53], [x + 27, y - 53]], true, 4));
      P.add(dry, lin(0, y - 63, 0, y - 53, [[0, '#fff0f6'], [0.5, '#ffc4d8'], [1, '#f08cb4']]), true, { lw: 1.1 });
      P.detail(ell(x + 31, y - 60.6, 3.6, 1.2), 'rgba(255,255,255,0.85)', { clip: dry });
      P.stroke([[x + 40.6, y - 61], [x + 40.6, y - 55]], '#ffe49c', 1.4, { clip: dry });
    } else {
      // two kinds of loaf and a jar of sweets on the top shelf
      shelf(x - 47, x + 47, y - 78);
      for (const [bx, w] of [[x - 34, 9], [x - 12, 10], [x + 9, 8.6]]) {
        const l = poly(cr([[bx - w, y - 78], [bx - w * 1.04, y - 82], [bx - w * 0.5, y - 87], [bx + w * 0.4, y - 87.4], [bx + w, y - 83], [bx + w, y - 78]], true, 5));
        P.add(l, rad(bx - 2, y - 86, w * 1.5, [[0, '#fff0c4'], [0.5, '#f8c07c'], [1, '#d48c60']]), true, { lw: 1 });
        for (const q of [-0.44, 0.04, 0.5]) P.stroke([[bx + q * w + 1.6, y - 86], [bx + q * w - 1.4, y - 81.6]], '#fff4d4', 1.5, { clip: l });
      }
      const jar = poly(cr([[x + 26, y - 78], [x + 25, y - 86], [x + 28, y - 90], [x + 38, y - 90], [x + 41, y - 86], [x + 40, y - 78]], true, 4));
      P.add(jar, 'rgba(236,250,255,0.9)', true, { lw: 1 });
      for (let k = 0; k < 10; k++) P.detail(ell(x + 28 + (k % 4) * 3.4 + (k > 3 && k < 8 ? 1.6 : 0), y - 79.8 - Math.floor(k / 4) * 2.8, 1.8, 1.8), ['#ffa4c4', '#fff0a0', '#a4e4c4', '#b4ccfc'][k % 4], { clip: jar });
      P.stroke([[x + 28, y - 88], [x + 27.4, y - 80]], 'rgba(255,255,255,0.9)', 1.4, { clip: jar });
      P.add(poly(soft([[x + 27, y - 93], [x + 39, y - 93], [x + 39, y - 89.6], [x + 27, y - 89.6]], 1)), lin(0, y - 93, 0, y - 90, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 0.9 });
      // potions: round-bellied flasks with a cork, the colour standing two-thirds up
      for (let k = 0; k < 5; k++) {
        const bx = x - 40 + k * 15;
        const c = ['#fc9ca4', '#8cc8f8', '#84dcb4', '#ffc070', '#c8a4f4'][k];
        const tall = k % 2;
        const r = tall ? 4.4 : 5.6;
        const nk = tall ? 66 : 62;
        const b = poly(cr([[bx - r * 0.6, y - 45], [bx - r, y - 49], [bx - r * 0.9, y - 54], [bx - 1.9, y - nk + 4], [bx - 1.9, y - nk], [bx + 1.9, y - nk], [bx + 1.9, y - nk + 4], [bx + r * 0.9, y - 54], [bx + r, y - 49], [bx + r * 0.6, y - 45]], true, 4));
        P.add(b, 'rgba(240,250,255,0.92)', true, { lw: 1.1 });
        P.detail(rect(bx - 7, y - 54.6, 14, 12), lin(bx - r, 0, bx + r, 0, [[0, mixHex(c, '#ffffff', 0.5)], [0.5, c], [1, mixHex(c, '#8c4c9c', 0.2)]]), { clip: b });
        P.detail(ell(bx, y - 54.6, r * 0.9, 0.9), mixHex(c, '#ffffff', 0.6), { clip: b });
        P.stroke([[bx - r * 0.52, y - 53], [bx - r * 0.56, y - 48]], 'rgba(255,255,255,0.9)', 1.3, { clip: b });
        P.add(poly(soft([[bx - 2.2, y - nk - 3], [bx + 2.2, y - nk - 3], [bx + 1.8, y - nk + 0.6], [bx - 1.8, y - nk + 0.6]], 0.8)), lin(0, y - nk - 3, 0, y - nk, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 0.8 });
      }
      // the compass Pip must NOT sell, on a little stand with its tag (its needle's live: index.js)
      P.add(poly(soft([[x + 33, y - 53], [x + 43, y - 53], [x + 44, y - 46], [x + 32, y - 46]], 1)), lin(0, y - 53, 0, y - 46, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1 });
      P.add(ell(x + 38, y - 59, 6.2, 6.2), rad(x + 36, y - 61, 8, [[0, '#fff8d4'], [0.6, '#fcd47c'], [1, '#dca060']]), true, { lw: 1.1 });
      P.add(ell(x + 38, y - 59, 4.2, 4.2), '#fffdf6', true, { lw: 0.8 });
      P.stroke([[x + 43, y - 56], [x + 46, y - 52]], '#b88c78', 0.6);
      P.add(poly([[x + 44, y - 52], [x + 52, y - 50], [x + 51, y - 45], [x + 43, y - 47]]), '#fffaf0', true, { lw: 0.8 });
      for (const s of [-1, 1]) P.stroke([[x + 47.6 - s * 2.4, y - 50], [x + 47.4 + s * 2.4, y - 46.8]], RED[2], 1.4);
    }
    // the counter: a board front, its cloth hanging over it in scallops
    const front = rect(x - 51, y - 39, 102, 36);
    P.add(front, WOOD[2], true, { lw: 1.4 });
    for (let k = 0; k < 8; k++) timber(P, x - 51 + k * 12.75, y - 39, 12.75, 36, { c: [WOOD[0], mixHex(WOOD[0], WOOD[1], 0.4 + 0.5 * hash(k + x)), WOOD[2], WOOD[3]], lw: 1 });
    P.detail(rect(x - 52, y - 40, 104, 20), rgba(WOOD[4], 0.36), { clip: front, blur: 4 });
    for (let k = 0; k < 9; k++) {
      const w = 110 / 9;
      const a = x - 55 + k * w;
      const p = poly([[a, y - 42], [a + w, y - 42], ...cr([[a + w, y - 34], [a + w * 0.84, y - 30.4], [a + w * 0.5, y - 28.6], [a + w * 0.16, y - 30.4], [a, y - 34]], false, 4)]);
      P.add(p, lin(0, y - 42, 0, y - 28, [[0, '#ffffff'], [0.5, '#fff8f4'], [1, mixHex('#ffffff', stripe, 0.4)]]), true, { lw: 1 });
      P.stroke(cr([[a + 1, y - 34.4], [a + w * 0.5, y - 31.4], [a + w - 1, y - 34.4]], false, 4), C[1], 1.1, { clip: p });
    }
    timber(P, x - 56, y - 47, 112, 6);
    timber(P, x - 55, y - 4, 110, 4);
    awning(P, x - 47, x + 47, y - 122, 18, 11, 8, C);
    plantedWord(P, name, x, y - 125, 12, { seed: x, board: salon ? ['#fff4fc', '#f8d0ec'] : ['#fffdf2', '#ffeecb'] });
  }, { out: OWN, lw: 1.6 });
}

// ---------- Windmill Square ----------
// The windmill: a tapering tower of cream plaster over a stone foot, ivy climbing it, round windows, an arched door,
// the balcony round it on its brackets (data/maps/sprout.js), a rosy cap. The sails turn live.
export const MILL = { x: PLACES.mill, hubY: SQ - 242, balcony: SQ - 148 };
export function windmillPiece() {
  const { x } = MILL;
  const y = SQ;
  return piece('sv:windmill', [x - 80, y - 290, x + 80, y + 4], (P) => {
    const tower = poly([[x - 50, y], ...cr([[x - 48, y - 40], [x - 43, y - 110], [x - 36, y - 212]], false, 5), ...cr([[x + 36, y - 212], [x + 43, y - 110], [x + 48, y - 40]], false, 5), [x + 50, y]]);
    P.add(tower, lin(x - 48, 0, x + 48, 0, [[0, '#fffdf4'], [0.4, CREAM.lt], [0.8, CREAM.base], [1, CREAM.sh]]), true, { lw: 1.8 });
    P.detail(ell(x - 20, y - 120, 11, 70, 0.06), 'rgba(255,255,255,0.8)', { clip: tower, blur: 8 });
    P.detail(rect(x - 50, y - 216, 100, 22), rgba(CREAM.deep, 0.4), { clip: tower, blur: 7 });
    P.detail(rect(x - 64, MILL.balcony + 4, 128, 24), rgba(CREAM.deep, 0.36), { clip: tower, blur: 7 });
    // the stone foot: big round river stones, smaller as they go up
    for (let row = 0; row < 4; row++) for (let k = -4; k <= 4; k++) {
      const h = hash(row * 7 + k * 3.1);
      const [bx, by] = [x + k * 13.4 + (row % 2) * 6.7 - 1, y - 12 - row * 10.6];
      if (row === 3 && h < 0.45) continue;
      const st = poly(cr([[bx - 6, by + 1], [bx - 4, by - 0.6], [bx + 4, by], [bx + 6.2, by + 3], [bx + 5.6, by + 9], [bx + 1, by + 11], [bx - 5, by + 10], [bx - 6.6, by + 5]], true, 4));
      P.detail(poly(cr([[bx - 7.4, by + 2], [bx, by - 1.6], [bx + 7.4, by + 3], [bx + 7, by + 11], [bx - 7, by + 12]], true, 4)), rgba(STONE.gap, 0.9), { clip: tower });
      P.detail(st, lin(0, by, 0, by + 11, [[0, mixHex(STONE.hi, '#ffe8f0', h * 0.7)], [1, mixHex(STONE.base, STONE.sh, h)]]), { clip: tower });
    }
    P.detail(poly(ribbon([[x + 34, y - 210], [x + 43, y - 110], [x + 50, y]], () => 22, { n: 4 })), rgba(CREAM.deep, 0.3), { clip: tower, blur: 8 });
    // a timber band round it, and the windows
    P.add(poly(ribbon(cr([[x - 43, y - 101], [x, y - 98], [x + 43, y - 101]], false, 6), () => 4.4, { caps: false })), lin(0, y - 104, 0, y - 96, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.1 });
    windowPane(P, x - 9, y - 196, 18, 18, { arch: true });
    windowPane(P, x - 11, y - 138, 22, 24, { arch: true, box: [PINK[2], '#ffffff'] });
    door(P, x - 15, y - 54, 30, 51, [WOOD[0], WOOD[1], WOOD[2], WOOD[3], WOOD[4]]);
    // ivy up its sunny side: a stem wandering, leaves thinning out to new pale ones at the tip
    const vine = cr([...Array(9)].map((_, k) => [x - 43 + k * 1.1 + 5 * Math.sin(k * 1.4), y - 4 - k * 17]), false, 6);
    P.stroke(vine, GRASS[3], 1.5);
    for (let k = 1; k < vine.length; k++) {
      const u = k / vine.length;
      const q = k % 2 ? 1 : -1;
      if (u > 0.5 && k % 3 === 0) continue;
      const sz = 4.6 - 2 * u;
      P.add(ell(vine[k][0] + q * sz * 0.9, vine[k][1] + 1, sz, sz * 0.66, q * 0.6), u > 0.7 ? GRASS[0] : GRASS[1 + (k % 3)], true, { lw: 0.8 });
    }
    // the cap: a rosy dome in rows of round shingles
    const cap = poly(cr([[x - 45, y - 205], [x - 42, y - 232], [x - 18, y - 260], [x, y - 265], [x + 18, y - 260], [x + 42, y - 232], [x + 45, y - 205], [x, y - 203]], true, 6));
    P.add(cap, lin(0, y - 264, 0, y - 206, [[0, PINK[1]], [1, PINK[2]]]), true, { lw: 1.8 });
    for (let row = 6; row >= 0; row--) {
      const ty = y - 264 + row * 9;
      for (let k = -6; k <= 6; k++) {
        const tx = x + k * 9.4 + (row % 2) * 4.7;
        const h = hash(row * 3.1 + k * 1.7);
        const tile = (d) => poly([[tx - 4.5, ty - 4], [tx + 4.5, ty - 4], ...cr([[tx + 4.5, ty + 5 + d], [tx, ty + 10 + d], [tx - 4.5, ty + 5 + d]], false, 5)]);
        P.detail(tile(1.2), rgba(PINK[4], 0.34), { clip: cap });
        P.detail(tile(0), lin(0, ty - 2, 0, ty + 10, [[0, mixHex(PINK[2], PINK[3], 0.12 + h * 0.24)], [1, mixHex(PINK[1], PINK[2], 0.2 + h * 0.5)]]), { clip: cap });
      }
    }
    P.detail(ell(x - 18, y - 244, 13, 10, -0.7), 'rgba(255,255,255,0.6)', { clip: cap, blur: 5 });
    P.detail(ell(x + 38, y - 218, 14, 28, -0.3), rgba(PINK[4], 0.3), { clip: cap, blur: 7 });
    P.add(ell(x, y - 268, 4.6, 4.6), rad(x - 1.4, y - 269.6, 6.4, [[0, '#fff8d4'], [1, '#f8c878']]), true, { lw: 1.1 });
    // the hub's housing (the sails are drawn live over it)
    P.add(ell(x, MILL.hubY, 14, 14), rad(x - 4, MILL.hubY - 4, 18, [[0, WOOD[0]], [0.6, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    // the balcony on its brackets
    const by = MILL.balcony;
    for (const bx of [-50, -24, 24, 50]) {
      const s = bx < 0 ? 1 : -1;
      P.add(poly([[x + bx - 3, by + 5], [x + bx + 3, by + 5], ...cr([[x + bx + 3 + s * 1, by + 12], [x + bx + s * 8 + 2, by + 22], [x + bx + s * 8 - 3, by + 22], [x + bx - 3, by + 13]], false, 4)]), lin(0, by + 4, 0, by + 22, [[0, WOOD[3]], [1, WOOD[1]]]), true, { lw: 1.1 });
    }
    timber(P, x - 61, by, 122, 6.4);
    for (let bx = x - 58; bx <= x + 58.1; bx += 8.28) timber(P, bx - 1.5, by - 20, 3, 20, { lw: 0.9 });
    timber(P, x - 61, by - 22.6, 122, 4.6);
  }, { out: OWN, lw: 1.8 });
}
// The ladder up to the balcony, on the windmill's west side.
export function ladderPiece(id, x, top, bottom) {
  return piece(`sv:ladder:${id}`, [x - 14, top - 4, x + 14, bottom + 2], (P) => {
    for (let yy = top + 10; yy < bottom - 4; yy += 14) timber(P, x - 9, yy, 18, 3.6, { lw: 1 });
    for (const s of [-1, 1]) timber(P, x + s * 9.4 - 2.3, top, 4.6, bottom - top);
  }, { out: OWN, lw: 1.3 });
}
// The town stove: a round brick oven with a domed top, its fire's arch, a copper pot on it, a wood pile beside.
export function stovePiece(x) {
  const y = groundY(x);
  return piece('sv:stove', [x - 40, y - 86, x + 56, y + 4], (P) => {
    const body = poly([[x - 28, y], ...cr([[x - 29, y - 14], [x - 27, y - 32], [x - 19, y - 48], [x, y - 56], [x + 19, y - 48], [x + 27, y - 32], [x + 29, y - 14]], false, 6), [x + 28, y]]);
    P.add(body, '#e8a08c', true, { lw: 1.6 });
    // its bricks, course by course, hardly two the same
    for (let row = 0; row < 7; row++) for (let k = -3; k <= 3; k++) {
      const bx = x + k * 11 + (row % 2) * 5.5 - 5.5;
      const by = y - 8 - row * 8.4;
      const h = hash(row * 7 + k * 3.3);
      P.detail(poly(soft([[bx + 0.5, by], [bx + 10.5, by], [bx + 10.5, by + 7.4], [bx + 0.5, by + 7.4]], 1.8)), lin(0, by, 0, by + 8, [[0, mixHex('#ffd4c4', '#ffc0ac', h)], [1, mixHex('#f8b8a0', '#e89c8c', h)]]), { clip: body });
    }
    P.detail(ell(x - 12, y - 38, 12, 15, 0.5), 'rgba(255,250,236,0.6)', { clip: body, blur: 6 });
    P.detail(ell(x + 26, y - 18, 10, 30), 'rgba(176,84,104,0.36)', { clip: body, blur: 6 });
    // the mouth, in its ring of pale stones
    const arch = (m) => poly([[x - 11 - m, y], ...cr([[x - 11 - m, y - 13], [x - 7 - m * 0.7, y - 21 - m * 0.7], [x, y - 24 - m], [x + 7 + m * 0.7, y - 21 - m * 0.7], [x + 11 + m, y - 13]], false, 5), [x + 11 + m, y]]);
    const ring = arch(4.6);
    P.add(ring, lin(0, y - 29, 0, y, [[0, STONE.hi], [1, STONE.base]]), true, { lw: 1.2 });
    for (let k = 1; k < 7; k++) {
      const a = Math.PI - (k / 7) * Math.PI;
      P.stroke([[x + Math.cos(a) * 10, y - 11 - Math.sin(a) * 12], [x + Math.cos(a) * 18, y - 11 - Math.sin(a) * 20]], rgba(STONE.deep, 0.5), 1, { clip: ring });
    }
    P.add(arch(0), rad(x, y, 24, [[0, '#a8505c'], [0.5, '#7c3c50'], [1, '#5c3048']]), true, { lw: 1.2 });
    // the pot (its lid rattles live)
    const pot = poly(cr([[x - 13, y - 52], [x - 15, y - 58], [x - 13.4, y - 63], [x + 13.4, y - 63], [x + 15, y - 58], [x + 13, y - 52], [x + 8, y - 48.6], [x - 8, y - 48.6]], true, 4));
    P.add(pot, lin(x - 15, 0, x + 15, 0, [[0, '#ffe0c0'], [0.4, '#f8b88c'], [1, '#cc8074']]), true, { lw: 1.3 });
    P.detail(ell(x - 8, y - 57, 2.2, 4), 'rgba(255,255,255,0.8)', { clip: pot, blur: 0.8 });
    P.add(poly(soft([[x - 17, y - 65], [x + 17, y - 65], [x + 16, y - 61.4], [x - 16, y - 61.4]], 1.4)), lin(0, y - 65, 0, y - 61, [[0, '#ffe4c8'], [1, '#e8a080']]), true, { lw: 1.1 });
    // the wood pile: cut ends, a ring or two in each
    for (const [lx, ly] of [[36, 4.4], [45, 4.4], [40.6, 11.4]]) {
      const b = ell(x + lx, y - ly, 4.6, 4.4);
      P.add(b, lin(0, y - ly - 5, 0, y - ly + 5, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.1 });
      P.detail(ell(x + lx, y - ly, 3.5, 3.3), WOOD[0]);
      P.detail(ell(x + lx + 0.2, y - ly, 2, 1.9), 'rgba(255,255,255,0)', { stroke: rgba(WOOD[3], 0.6), slw: 0.8 });
    }
  }, { out: OWN, lw: 1.5 });
}
export function potLidPiece() {
  return piece('sv:potlid', [-17, -8, 17, 2], (P) => {
    P.add(poly(cr([[-15, 0], [-12, -4], [0, -6], [12, -4], [15, 0]], true, 3)), lin(0, -6, 0, 0, [[0, '#ffd8b0'], [1, '#c87a40']]), true, { lw: 1.2 });
    P.add(ell(0, -6.5, 2.6, 1.8), '#a85a2a', true, { lw: 0.9 });
  }, { out: OWN, lw: 1.4 });
}
// The fountain: a round scalloped basin, a stem, a shell bowl, and on top a stone bud parting round a living sprout
// (Sprout's own). The water is drawn live.
export const FOUNTAIN = { x: 3120 };
export function fountainPiece() {
  const x = FOUNTAIN.x;
  const y = groundY(x);
  const pc = piece('sv:fountain', [x - 70, y - 120, x + 70, y + 4], (P) => {
    // the basin: one great stone flower lying open, its petals the sides of it
    const bowl = poly([...cr([[x - 61, y - 24], [x - 58, y - 12], [x - 48, y - 3], [x - 40, y]], false, 5), ...cr([[x + 40, y], [x + 48, y - 3], [x + 58, y - 12], [x + 61, y - 24]], false, 5)]);
    P.add(bowl, lin(x - 60, 0, x + 60, 0, [[0, STONE.hi], [0.5, STONE.lt], [1, STONE.sh]]), true, { lw: 1.6 });
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9;
      const px = x + Math.sin((u - 0.5) * Math.PI) * 60;
      const w = 4 + 7.6 * Math.cos((u - 0.5) * Math.PI);
      const p = poly(cr([[px - w, y - 25], [px - w * 0.9, y - 12], [x + (px - x) * 0.82, y + 1], [px + w * 0.9, y - 12], [px + w, y - 25]], true, 6));
      P.detail(p, rad(px - w * 0.3, y - 18, 18, [[0, '#ffffff'], [0.6, mixHex(STONE.lt, STONE.base, u)], [1, mixHex(STONE.base, STONE.sh, u)]]), { clip: bowl });
      P.stroke(cr([[px + w * 0.96, y - 24], [px + w * 0.8, y - 10], [x + (px - x) * 0.82, y]], false, 5), rgba(STONE.deep, 0.3), 1.2, { clip: bowl });
    }
    const rim = poly(soft([[x - 64, y - 31], [x + 64, y - 31], [x + 64, y - 22], [x - 64, y - 22]], 4.4, 6));
    P.add(rim, lin(0, y - 31, 0, y - 22, [[0, '#ffffff'], [0.5, STONE.lt], [1, STONE.base]]), true, { lw: 1.5 });
    P.detail(ell(x, y - 28.6, 57, 1.9), lin(0, y - 31, 0, y - 26, [[0, '#d4f0fc'], [1, '#8cd0f0']]), { clip: rim });
    // the stem, a collar of leaves round its middle
    const stem = poly([...cr([[x - 10, y - 29], [x - 6, y - 38], [x - 5, y - 47], [x - 8, y - 56], [x - 12, y - 62]], false, 5), ...cr([[x + 12, y - 62], [x + 8, y - 56], [x + 5, y - 47], [x + 6, y - 38], [x + 10, y - 29]], false, 5)]);
    P.add(stem, lin(x - 10, 0, x + 10, 0, [[0, '#ffffff'], [0.45, STONE.lt], [1, STONE.sh]]), true, { lw: 1.4 });
    for (const q of [-1, 0, 1]) P.add(poly(cr([[x + q * 5.4, y - 42], [x + q * 8 - 2.6, y - 48], [x + q * 9.4, y - 53], [x + q * 8 + 2.6, y - 48]], true, 4)), lin(0, y - 53, 0, y - 42, [[0, '#ffffff'], [1, STONE.base]]), true, { lw: 1 });
    // the upper bowl, fluted like a shell
    const shell = poly([...cr([[x - 35, y - 67], [x - 29, y - 60], [x - 15, y - 54.6], [x, y - 53.4], [x + 15, y - 54.6], [x + 29, y - 60], [x + 35, y - 67]], false, 6)]);
    P.add(shell, lin(x - 34, 0, x + 34, 0, [[0, STONE.hi], [0.5, STONE.lt], [1, STONE.sh]]), true, { lw: 1.4 });
    for (let i = -4; i <= 4; i++) P.detail(poly(ribbon([[x + i * 2.4, y - 53.6], [x + i * 5.4, y - 59], [x + i * 8, y - 67]], (u) => 1 + 3 * u, { n: 3 })), i % 2 ? rgba(STONE.deep, 0.22) : 'rgba(255,255,255,0.7)', { clip: shell, blur: 0.6 });
    P.add(ell(x, y - 67, 35, 4), lin(0, y - 71, 0, y - 63, [[0, '#ffffff'], [1, STONE.base]]), true, { lw: 1.3 });
    P.detail(ell(x, y - 66.8, 30, 2.4), lin(0, y - 69, 0, y - 64, [[0, '#c4ecfc'], [1, '#84ccf0']]));
    // on top a plump stone bud, its petals just parting round a real sprout (Sprout's own)
    const my = y - 68;
    for (const [s, w, h] of [[-1, 9, 15], [1, 9, 15], [-0.5, 8.4, 19], [0.5, 8.4, 19], [0, 8.4, 17]]) {
      const bx = x + s * 7;
      const p = poly(cr([[bx - w * 0.5, my + 1], [bx - w * 0.86 + s * 2, my - h * 0.5], [bx + s * 5, my - h - 1.6], [bx + w * 0.86 + s * 2, my - h * 0.5], [bx + w * 0.5, my + 1]], true, 6));
      P.add(p, rad(bx - 2, my - h * 0.66, 15, [[0, '#ffffff'], [0.55, STONE.lt], [1, s > 0.2 ? STONE.sh : STONE.base]]), true, { lw: 1.2 });
    }
    P.stroke(cr([[x, my - 17], [x + 1.4, my - 26], [x, my - 33]], false, 4), GRASS[3], 2);
    for (const s of [-1, 1]) {
      const l = poly(cr([[x, my - 33], [x + s * 4, my - 38], [x + s * 10, my - 38], [x + s * 12, my - 35], [x + s * 6, my - 31.6]], true, 5));
      P.add(l, lin(0, my - 38, 0, my - 31, [[0, GRASS[s > 0 ? 0 : 1]], [1, GRASS[2]]]), true, { lw: 1.1 });
      P.stroke([[x + s, my - 33.4], [x + s * 9, my - 35.6]], rgba(GRASS[3], 0.6), 0.8, { clip: l });
    }
    // flowers round its foot
    for (let k = 0; k < 12; k++) {
      const fx = x - 58 + k * 10.6;
      P.detail(ell(fx + 4, y - 0.6, 5, 2.6), GRASS[k % 2 ? 2 : 3]);
      flower(P, fx, y - 2 - 1.6 * (k % 2), 2.5, [PINK[2], '#ffffff', '#fff2a8'][k % 3]);
    }
  }, { out: OWN, lw: 1.6 });
  pc.plant = false; // (it ends flat on the paving by itself; planted, the flowers round it were drawn out into stripes)
  return pc;
}
// The workshed: a blue-roofed open shed on posts, tools on pegs on its back wall, a lantern, crates (the craft bench
// stands in it, drawn live).
export function workshedPiece(x) {
  const y = groundY(x);
  return piece('sv:workshed', [x - 88, y - 140, x + 88, y + 4], (P) => {
    const back = rect(x - 60, y - 102, 120, 102);
    P.add(back, '#e8ccac', true, { lw: 1.4 });
    for (let k = 0; k < 10; k++) {
      const h = hash(k * 3.9);
      P.detail(rect(x - 60 + k * 12 + 0.5, y - 102, 11, 102), lin(x - 60 + k * 12, 0, x - 48 + k * 12, 0, [[0, '#fff4e0'], [1, mixHex('#f8e4c8', '#e8c8a8', h)]]), { clip: back });
      if (h > 0.5) P.detail(ell(x - 54 + k * 12, y - 30 - 50 * h, 1.4, 2), 'rgba(188,140,112,0.6)');
    }
    P.detail(rect(x - 62, y - 104, 124, 26), 'rgba(140,96,120,0.4)', { clip: back, blur: 7 });
    P.detail(rect(x - 62, y - 14, 124, 18), 'rgba(160,104,96,0.26)', { clip: back, blur: 6 });
    // a window at the back, the blossom outside it, a pot on its sill
    const [wx, wy] = [x + 12, y - 88];
    timber(P, wx - 2.6, wy - 2.6, 33, 29);
    const gl = rect(wx, wy, 28, 24);
    P.detail(gl, GLASS(wx, wy, 24));
    for (const [a, b, r] of [[22, 4, 7], [29, 9, 7], [16, 1, 5]]) P.detail(ell(wx + a, wy + b, r, r * 0.8), '#ffcce0', { clip: gl, blur: 1 });
    P.detail(poly([[wx - 1, wy + 18], [wx + 12, wy - 1], [wx + 18, wy - 1], [wx + 2, wy + 25]]), 'rgba(255,255,255,0.5)', { clip: gl, blur: 0.8 });
    P.stroke([[wx + 14, wy], [wx + 14, wy + 24]], WOOD[1], 2);
    P.stroke([[wx, wy + 12], [wx + 28, wy + 12]], WOOD[1], 2);
    timber(P, wx - 5, wy + 24, 38, 3.6);
    for (const [a, b, r] of [[22, -9, -0.5], [26, -10, 0.4], [24, -12, 0]]) P.detail(ell(wx + a, wy + 24 + b, 2, 4, r), GRASS[2]);
    P.add(poly(soft([[wx + 19.6, wy + 17], [wx + 28.4, wy + 17], [wx + 27, wy + 24], [wx + 21, wy + 24]], 1)), lin(wx + 20, 0, wx + 28, 0, [[0, '#ffd0b8'], [1, '#e49c8c']]), true, { lw: 1 });
    // the tools hung on their rail: mallet, handsaw, square, a coil of rope
    timber(P, x - 55, y - 87, 60, 3.4);
    const shade = (p) => P.detail(p, 'rgba(120,80,100,0.22)', { clip: back, blur: 1.4 });
    const peg = (px) => P.add(ell(px, y - 85.4, 1.6, 1.6), WOOD[0], true, { lw: 0.8 });
    shade(rect(x - 50, y - 82, 7, 32));
    timber(P, x - 50.4, y - 76, 3.6, 26, { lw: 1 });
    P.add(poly(soft([[x - 56, y - 83], [x - 41, y - 83], [x - 41, y - 74], [x - 56, y - 74]], 2)), lin(0, y - 83, 0, y - 74, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    const saw = [[x - 33, y - 73], [x - 24, y - 73], [x - 26, y - 46], [x - 30, y - 46]];
    shade(poly(saw.map(([a, b]) => [a + 2, b + 2])));
    P.add(poly(saw), lin(x - 33, 0, x - 24, 0, [[0, '#f8fcff'], [1, '#bccce4']]), true, { lw: 1 });
    for (let k = 0; k < 8; k++) P.detail(poly([[x - 33.2 + k * 0.4, y - 72 + k * 3.2], [x - 35 + k * 0.4, y - 70.6 + k * 3.2], [x - 32.8 + k * 0.4, y - 69.4 + k * 3.2]]), '#bccce4');
    const grip = poly(cr([[x - 35, y - 73], [x - 34, y - 83], [x - 23, y - 83], [x - 22, y - 73]], true, 4));
    P.add(grip, lin(0, y - 84, 0, y - 73, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    P.detail(ell(x - 28.5, y - 78.6, 2.8, 2.2), '#f0d8bc');
    shade(ell(x - 8, y - 68, 10, 12));
    for (const [r, c] of [[0, '#f4d8a8'], [1, '#fce8c0'], [2, '#ecc890']]) P.detail(ell(x - 10 + r * 0.4, y - 70 + r * 1.2, 8.6 - r * 1.1, 11.4 - r * 1.1), 'rgba(255,255,255,0)', { stroke: c, slw: 2.6 });
    P.stroke(cr([[x - 14, y - 80], [x - 10, y - 76], [x - 6, y - 80]], false, 4), '#dcb07c', 2.2);
    for (const px of [x - 48.5, x - 28.5, x - 10]) peg(px);
    // the posts and the roof
    for (const s of [-1, 1]) timber(P, x + s * 63 - 4, y - 104, 8, 104);
    roof(P, x - 70, x + 70, y - 100, y - 132, SKY);
    plantedWord(P, 'WORKSHOP', x, y - 112, 9.6, { seed: 8, board: ['#f4fbff', '#c8e8ff'] });
    // crates with their straw, a rolled plan stuck in the top one
    P.add(poly(ribbon([[x + 50, y - 28], [x + 46, y - 46]], () => 4.4, { n: 2 })), lin(x + 44, 0, x + 52, 0, [[0, '#ffffff'], [1, '#d4e4f8']]), true, { lw: 1 });
    for (const [cx, cy, w] of [[x + 46, y, 22], [x + 51, y - 16, 19]]) {
      for (let k = 0; k < 7; k++) P.stroke([[cx - w / 2 + 2 + k * (w / 7), cy - 14], [cx - w / 2 + k * (w / 6.4), cy - 18 - 2 * hash(k + w)]], THATCH[1 + (k % 2)], 1.4);
      const c = rect(cx - w / 2, cy - 15, w, 15);
      P.add(c, '#d8ac8c', true, { lw: 1.2 });
      for (let k = 0; k < 3; k++) timber(P, cx - w / 2, cy - 15 + k * 5, w, 5, { lw: 0.9 });
      for (const s of [-1, 1]) timber(P, cx + s * (w / 2 - 2) - 2, cy - 15, 4, 15, { lw: 0.9 });
    }
  }, { out: OWN, lw: 1.6 });
}
// Malvina's tower: a crooked plum tower with a too-tall pointy hat of a roof, a star on top, round windows with
// curtains, a heavy door, a "KEEP OUT!" sign (with a smaller "please" under it), and spiky potted plants.
export function villainTowerPiece(x) {
  const y = groundY(x);
  return piece('sv:villaintower', [x - 70, y - 220, x + 76, y + 12], (P) => {
    const t = poly(cr([[x - 26, y], [x - 24, y - 60], [x - 20, y - 130], [x + 18, y - 128], [x + 24, y - 60], [x + 28, y]], true, 4));
    P.add(t, lin(x - 26, 0, x + 28, 0, [[0, PLUM[0]], [0.4, PLUM[1]], [1, PLUM[2]]]), true, { lw: 2 });
    // (big soft stones, no course quite level)
    for (let row = 0; row < 9; row++) for (let k = -2; k < 2; k++) {
      const h = hash(row * 5 + k * 2.7);
      const [bx, by] = [x + k * 15 + (row % 2) * 7.5 - 3, y - 14.6 * (row + 1) + k * 0.5];
      P.detail(poly(soft([[bx + 0.6, by + 0.6], [bx + 14.4, by + 1.2], [bx + 14.4, by + 14], [bx + 0.6, by + 13.6]], 3.4)), lin(0, by, 0, by + 14, [[0, mixHex('#f0e4ff', PLUM[1], 0.2 + h * 0.6)], [1, mixHex(PLUM[1], PLUM[2], h * 0.5)]]), { clip: t });
    }
    P.detail(poly(ribbon([[x + 18, y - 130], [x + 25, y - 60], [x + 29, y]], () => 18, { n: 4 })), rgba(PLUM[4], 0.36), { clip: t, blur: 6 });
    P.detail(poly(ribbon([[x - 19, y - 130], [x - 24, y - 60], [x - 26, y]], () => 7, { n: 4 })), 'rgba(255,255,255,0.6)', { clip: t, blur: 3 });
    P.detail(rect(x - 34, y - 130, 70, 16), rgba(PLUM[4], 0.42), { clip: t, blur: 5 });
    windowPane(P, x - 8, y - 108, 16, 18, { arch: true, frame: [PLUM[0], PLUM[3], PLUM[4], PLUM[4], PLUM[4]] });
    const pane = poly([[x - 8, y - 90], ...cr([[x - 8, y - 100], [x, y - 108], [x + 8, y - 100]], false, 6), [x + 8, y - 90]]);
    for (const s of [-1, 1]) P.detail(poly(cr([[x + s * 9, y - 108], [x + s * 1.4, y - 107], [x + s * 4.6, y - 98], [x + s * 8, y - 94], [x + s * 9, y - 96]], true, 5)), lin(0, y - 108, 0, y - 94, [[0, '#f48cac'], [1, '#d0608c']]), { clip: pane });
    for (const s of [-1, 1]) P.detail(poly(cr([[x + s * 9, y - 96], [x + s * 5.4, y - 95], [x + s * 6, y - 89], [x + s * 9, y - 88]], true, 4)), '#e878a0', { clip: pane });
    door(P, x - 11, y - 44, 22, 41, [PLUM[1], PLUM[2], PLUM[3], PLUM[4], PLUM[4]], { knob: '#c8ff6a' });
    // the hat of a roof, bent at its tip
    const hat = poly(cr([[x - 36, y - 126], [x - 22, y - 150], [x - 8, y - 190], [x + 4, y - 206], [x + 18, y - 198], [x + 8, y - 186], [x + 22, y - 150], [x + 36, y - 126]], true, 4));
    P.add(hat, lin(x - 30, 0, x + 30, 0, [[0, PLUM[1]], [0.45, PLUM[2]], [1, PLUM[3]]]), true, { lw: 1.8 });
    P.detail(poly(ribbon(cr([[x - 22, y - 132], [x - 14, y - 156], [x - 3, y - 188], [x + 5, y - 202]], false, 5), (u) => 9 - 6 * u, {})), 'rgba(255,240,255,0.5)', { clip: hat, blur: 3.4 });
    // (the folds it has sagged into)
    for (const [a, b, c] of [[-10, -176, 12], [-16, -158, 18]]) P.detail(poly(ribbon(cr([[x + a, y + b], [x + a + c * 0.6, y + b + 5], [x + a + c * 1.5, y + b + 2]], false, 5), (u) => 3.4 * Math.sin(Math.PI * u), {})), rgba(PLUM[4], 0.4), { clip: hat, blur: 1.2 });
    const band = cr([[x - 40, y - 129], [x - 18, y - 132.6], [x, y - 133.4], [x + 18, y - 132.6], [x + 40, y - 129]], false, 6);
    P.detail(poly(ribbon(band.map(([a, b]) => [a, b + 3]), () => 7, { n: 2, caps: false })), rgba(PLUM[4], 0.34), { clip: hat, blur: 1.6 });
    P.detail(poly(ribbon(band, () => 6.4, { n: 2, caps: false })), lin(0, y - 137, 0, y - 128, [[0, '#fff0a8'], [1, '#f4c068']]), { clip: hat });
    P.add(poly(soft([[x - 6, y - 138.6], [x + 6, y - 138.6], [x + 6, y - 128.4], [x - 6, y - 128.4]], 2.4)), lin(0, y - 139, 0, y - 128, [[0, '#fffbe0'], [1, '#f4c468']]), true, { lw: 1.2 });
    P.detail(poly(soft([[x - 3, y - 135.8], [x + 3, y - 135.8], [x + 3, y - 131.2], [x - 3, y - 131.2]], 1)), PLUM[3]);
    const sx = x + 18;
    const sy = y - 202;
    const star = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU - Math.PI / 2;
      const rr = k % 2 ? 2.6 : 6;
      star.push([sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]);
    }
    P.add(poly(star), '#ffe680', true, { lw: 1.2 });
    // the sign
    timber(P, x + 38, y - 60, 4.4, 60);
    const sg = poly([[x + 14, y - 72], [x + 66, y - 74], [x + 64, y - 54], [x + 16, y - 52]]);
    P.add(sg, '#f6ecd8', true, { lw: 1.4 });
    vineWord(P, 'KEEP OUT!', x + 40, y - 62, 6, { c: THORN, thorns: true, seed: 6 });
    vineWord(P, 'PLEASE', x + 45, y - 55.4, 4, { c: THORN, thorns: true, seed: 7 });
    // spiky potted plants by the door
    // (one pot between the door and the sign post, on the square's flat floor: the first two stood past the square's
    // edge and hung in the air over the ramp)
    for (const px of [x + 20]) {
      P.add(poly(soft([[px - 5.6, y], [px - 7, y - 10], [px + 7, y - 10], [px + 5.6, y]], 2)), lin(px - 7, 0, px + 7, 0, [[0, PLUM[1]], [1, PLUM[3]]]), true, { lw: 1.2 });
      for (const a of [-0.6, -0.2, 0.2, 0.6]) P.add(poly([[px - 2 + a * 4, y - 10], [px + a * 18, y - 30 + Math.abs(a) * 8], [px + 2 + a * 4, y - 10]]), lin(0, y - 30, 0, y - 10, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1 });
    }
  }, { out: OWN, lw: 1.9 });
}
// Posy's party board: a cheerful noticeboard on two legs, posters and a party flyer pinned on it, bunting along its
// top, balloons tied to one leg.
export function boardPiece(x) {
  const y = groundY(x);
  return piece('sv:board', [x - 50, y - 150, x + 56, y + 4], (P) => {
    for (const s of [-1, 1]) timber(P, x + s * 36 - 3.5, y - 100, 7, 100);
    timber(P, x - 45, y - 101, 90, 62);
    const b = rect(x - 40, y - 96, 80, 52);
    P.add(b, lin(0, y - 96, 0, y - 44, [[0, '#f8dcb4'], [1, '#ecc498']]), true, { lw: 1 });
    for (let k = 0; k < 46; k++) P.detail(ell(x - 38 + 76 * hash(k * 3.1), y - 94 + 48 * hash(k * 7.7), 1.1, 0.8), k % 2 ? 'rgba(200,148,112,0.5)' : 'rgba(255,246,220,0.7)', { clip: b });
    P.detail(rect(x - 42, y - 98, 84, 12), 'rgba(168,104,92,0.4)', { clip: b, blur: 4 });
    // the papers pinned to it, each with its little drawing: a cake, a balloon, a flower, a tune
    const paper = (px, py, w, h, c, a, draw) => {
      const q = (u, v) => [px + Math.cos(a) * u - Math.sin(a) * v, py + Math.sin(a) * u + Math.cos(a) * v];
      const pts = [q(0, 0), q(w, 0), q(w, h - 4), q(w - 4, h), q(0, h)];
      P.detail(poly(pts.map(([m, n]) => [m + 1.4, n + 2])), 'rgba(150,96,90,0.36)', { clip: b, blur: 1.4 });
      P.add(poly(pts), lin(0, py, 0, py + h, [[0, '#ffffff'], [1, c]]), true, { lw: 0.9 });
      P.detail(poly([q(w, h - 4), q(w - 4, h), q(w - 4, h - 4)]), mixHex(c, '#a87c9c', 0.3));
      draw(q);
      const [m, n] = q(w / 2, 2.6);
      P.detail(ell(m + 0.6, n + 0.9, 1.9, 1.7), 'rgba(150,80,100,0.4)');
      P.add(ell(m, n, 1.9, 1.9), rad(m - 0.6, n - 0.6, 2.6, [[0, '#ffe0e4'], [1, RED[2]]]), true, { lw: 0.7 });
    };
    const lines = (q, x0, x1, ys) => { for (const v of ys) P.stroke([q(x0, v), q(x1 - 3 * hash(v + x0), v)], 'rgba(148,124,160,0.5)', 0.9); };
    paper(x - 36, y - 87, 22, 34, '#fff0e0', -0.04, (q) => {
      for (const [w, v, c] of [[7, 17, '#ffc4d8'], [5, 12.4, '#fff0c4']]) P.detail(poly(soft([q(11 - w, v), q(11 + w, v), q(11 + w, v + 5), q(11 - w, v + 5)], 1)), c, { stroke: 'rgba(196,108,148,0.7)', slw: 0.7 });
      P.stroke([q(11, 12.2), q(11, 8.6)], '#8cc4f4', 1.3);
      P.detail(ell(...q(11, 7.6), 1, 1.5), '#ffc45c');
      lines(q, 4, 18, [26, 29.4]);
    });
    paper(x - 10, y - 90, 24, 21, '#ffe4f0', 0.03, (q) => {
      for (const [u, v, c] of [[8, 9, '#ff9cc0'], [14.6, 8, '#8cc8f8']]) {
        P.stroke([q(u, v + 3), q(11.4, 17.6)], 'rgba(160,120,160,0.8)', 0.7);
        P.detail(ell(...q(u, v), 3.1, 3.7), c);
        P.detail(ell(...q(u - 1, v - 1.4), 0.9, 1.2), 'rgba(255,255,255,0.85)');
      }
    });
    paper(x + 18, y - 86, 18, 25, '#fff4c4', 0.05, (q) => {
      for (let k = 0; k < 5; k++) P.detail(ell(...q(9 + Math.cos(k * 1.257) * 2.8, 10 + Math.sin(k * 1.257) * 2.8), 1.9, 1.9), '#c8a4f4');
      P.detail(ell(...q(9, 10), 1.6, 1.6), '#ffd468');
      lines(q, 3.4, 15, [17.4, 20.6]);
    });
    paper(x - 10, y - 65, 25, 18, '#dcf0ff', -0.03, (q) => {
      for (const v of [6.6, 9, 11.4, 13.8]) P.stroke([q(3, v), q(22, v)], 'rgba(128,148,200,0.5)', 0.6);
      for (const [u, v] of [[6, 12.4], [11, 9.6], [16, 11.6]]) {
        P.detail(ell(...q(u, v), 1.6, 1.2), '#7c74bc');
        P.stroke([q(u + 1.4, v), q(u + 1.4, v - 5.4)], '#7c74bc', 0.8);
      }
    });
    // bunting slung along its top
    const line = cr([[x - 46, y - 103], [x - 23, y - 97], [x, y - 102], [x + 23, y - 97], [x + 46, y - 103]], false, 8);
    P.stroke(line, '#d8b498', 1.1);
    for (let i = 0; i < 11; i++) {
      const [fx, fy] = line[2 + Math.round((i * (line.length - 5)) / 10.5)];
      const c = [PINK[2], '#ffe88c', MINT[2], SKY[2], PLUM[1]][i % 5];
      P.add(poly(cr([[fx - 3.6, fy - 0.2], [fx + 3.6, fy - 0.2], [fx + 2.2, fy + 5], [fx, fy + 8.6], [fx - 2.2, fy + 5]], true, 4)), lin(fx - 4, 0, fx + 4, 0, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, { lw: 0.9 });
    }
    // (its balloons bob live, index.js: tied to the leg here)
    P.add(ell(x + 37, y - 60, 4.4, 1.6), PINK[2], true, { lw: 0.8 });
    // (its name up on the header, over the bunting, where no one standing in front of it covers it)
    for (const s of [-1, 1]) timber(P, x + s * 22 - 2, y - 118, 4, 18);
    plantedWord(P, 'PARTY', x, y - 120, 11, { seed: 9, board: ['#fff6fb', '#ffd4e6'] });
  }, { out: OWN, lw: 1.6 });
}

// ---------- Archers' Range ----------
// Kestrel's archery lodge: a log cabin with a mossy green roof, a target emblem over the door.
export function lodgePiece(x) {
  const y = groundY(x);
  return piece('sv:lodge', [x - 112, y - 166, x + 112, y + 4], (P) => {
    const w = rect(x - 70, y - 86, 140, 86);
    P.add(w, WOOD[2], true, { lw: 1.6 });
    for (let k = 0; k < 8; k++) {
      const ly = y - 86 + k * 10.75;
      const t = hash(k * 4.3);
      P.detail(poly(soft([[x - 74, ly + 0.3], [x + 74, ly + 0.3], [x + 74, ly + 10.5], [x - 74, ly + 10.5]], 4)), lin(0, ly, 0, ly + 10.75, [[0, mixHex(WOOD[0], '#ffffff', 0.2)], [0.45, mixHex(WOOD[0], WOOD[1], 0.5 + 0.5 * t)], [1, mixHex(WOOD[2], WOOD[3], 0.5)]]), { clip: w });
      for (let j = 0; j < 4; j++) P.stroke([[x - 60 + j * 34 + 20 * hash(k * 3 + j), ly + 4 + 3 * hash(j + k)], [x - 48 + j * 34 + 20 * hash(k * 3 + j), ly + 4.4 + 3 * hash(j + k)]], rgba(WOOD[3], 0.5), 0.9, { clip: w });
      // the ends, crossing at the corners: rings in the cut
      for (const s of [-1, 1]) {
        P.add(ell(x + s * 71, ly + 5.4, 5.6, 5.4), rad(x + s * 71 - 2, ly + 3.4, 7, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1 });
        P.detail(ell(x + s * 71, ly + 5.4, 3.2, 3), 'rgba(255,255,255,0)', { stroke: rgba(WOOD[3], 0.5), slw: 0.9 });
        P.detail(ell(x + s * 71, ly + 5.4, 1, 1), rgba(WOOD[3], 0.5));
      }
    }
    P.detail(rect(x - 78, y - 88, 156, 14), rgba(WOOD[4], 0.46), { clip: w, blur: 4 });
    windowPane(P, x - 52, y - 66, 24, 24, { shutters: MINT, box: ['#ffffff', '#fff2a8'] });
    windowPane(P, x + 28, y - 66, 24, 24, { shutters: MINT, box: [PINK[2], '#ffffff'] });
    door(P, x - 13, y - 48, 26, 45, MINT);
    roof(P, x - 82, x + 82, y - 86, y - 136, MINT, { round: 0.1 });
    // the target emblem over the door
    const tx = x;
    const ty = y - 104;
    P.detail(ell(tx + 1, ty + 2.4, 13, 13), rgba(MINT[4], 0.5), { blur: 2 });
    P.add(ell(tx, ty, 13, 13), rad(tx - 4, ty - 4, 17, [[0, '#fff4c8'], [1, '#ecc088']]), true, { lw: 1.2 });
    for (const [rr, c, d] of [[10.6, '#ffffff', '#f8e8e8'], [7.8, '#ff9c9c', '#f07c88'], [5, '#ffffff', '#fce8ec'], [2.5, '#fc8c90', '#e46478']]) P.detail(ell(tx, ty, rr, rr), rad(tx - 2, ty - 2, rr * 1.7, [[0, c], [1, d]]));
    P.stroke([[tx + 14, ty - 8], [tx + 2, ty]], WOOD[4], 1.6);
    P.add(poly([[tx + 14, ty - 8], [tx + 19, ty - 13], [tx + 16, ty - 6]]), PINK[2], true, { lw: 0.8 });
    plantedWord(P, 'KESTREL', x, y - 142, 11, { seed: 10, board: ['#f8fff0', '#d4f4c8'] });
  }, { out: OWN, lw: 1.9 });
}
// The watchtower: four timber legs with cross braces, the deck (data/maps/sprout.js), a
// little peaked roof with a pennant, a lantern.
export const TOWER = { x: PLACES.tower, deck: groundY(PLACES.tower) - 160 };
export function watchtowerPiece() {
  const { x, deck } = TOWER;
  const y = groundY(x);
  return piece('sv:watchtower', [x - 76, deck - 116, x + 76, y + 4], (P) => {
    const leg = (a, b, w, d = 0) => P.add(poly(ribbon([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], () => w, { n: 4, caps: false })), lin(Math.min(a[0], b[0]) - w / 2, 0, Math.max(a[0], b[0]) + w / 2, 0, [[0, mixHex(WOOD[0], WOOD[2], d)], [0.5, mixHex(WOOD[1], WOOD[2], d)], [1, WOOD[3]]]), true, { lw: 1.2 });
    for (let k = 0; k < 3; k++) {
      const [y0, y1] = [lerp(y, deck, k / 3), lerp(y, deck, (k + 1) / 3)];
      const [w0, w1] = [lerp(46, 36, k / 3), lerp(46, 36, (k + 1) / 3)];
      leg([x + w0, y0 - 5], [x - w1, y1 + 7], 3.6, 0.7);
      leg([x - w0, y0 - 5], [x + w1, y1 + 7], 3.6, 0.3);
    }
    for (const s of [-1, 1]) {
      P.add(poly([[x + s * 46 - 4, y], [x + s * 36 - 3.6, deck], [x + s * 36 + 3.6, deck], [x + s * 46 + 4, y]]), lin(x + s * 41 - 8, 0, x + s * 41 + 8, 0, [[0, WOOD[0]], [0.45, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.5 });
      for (let k = 0; k < 4; k++) P.stroke([[x + s * (44 - k * 2.4) + 1, y - 14 - k * 38], [x + s * (43.4 - k * 2.4) + 1, y - 30 - k * 38]], rgba(WOOD[3], 0.5), 1);
    }
    for (let k = 1; k < 3; k++) timber(P, x - lerp(46, 36, k / 3) - 4, lerp(y, deck, k / 3) - 2, lerp(46, 36, k / 3) * 2 + 8, 5);
    timber(P, x - 48, deck, 96, 7.6);
    for (let bx = x - 44; bx <= x + 44; bx += 8) timber(P, bx - 1.5, deck - 20, 3, 20, { lw: 0.9 });
    timber(P, x - 47, deck - 23, 94, 4.6);
    for (const s of [-1, 1]) timber(P, x + s * 40 - 2.6, deck - 66, 5.2, 46);
    roof(P, x - 48, x + 48, deck - 64, deck - 96, MINT, { round: 0.05 });
    timber(P, x - 1.2, deck - 116, 2.4, 22, { lw: 1 });
  }, { out: OWN, lw: 1.6 });
}
// An archery target on its easel.
export function targetPiece() {
  return piece('sv:target', [-22, -60, 22, 2], (P) => {
    for (const [a, b] of [[[0, 0], [0, -30]], [[-12, 0], [-4, -42]], [[12, 0], [4, -42]]]) P.add(poly(ribbon([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], () => 3.4, { n: 3, caps: false })), lin(a[0] - 4, 0, a[0] + 4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    // a round of coiled straw, its face painted on
    const hay = ell(0, -34, 17.4, 17.4);
    P.add(hay, rad(-5, -40, 24, [[0, '#fff8cc'], [0.6, '#fce0a0'], [1, '#e0ac74']]), true, { lw: 1.4 });
    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * TAU;
      P.stroke([[Math.cos(a) * 14, -34 + Math.sin(a) * 14], [Math.cos(a + 0.14) * 17, -34 + Math.sin(a + 0.14) * 17]], 'rgba(204,148,92,0.55)', 1.1, { clip: hay });
    }
    for (const [rr, c, d] of [[13.4, '#ffffff', '#f8e8e8'], [10.2, '#ff9c9c', '#f07c88'], [6.8, '#ffffff', '#fce8ec'], [3.5, '#fc8c90', '#e46478']]) P.detail(ell(0, -34, rr, rr), rad(-3, -38, rr * 1.8, [[0, c], [1, d]]));
    P.detail(ell(-5, -40, 7, 4.4, -0.6), 'rgba(255,255,255,0.4)', { blur: 2, clip: hay });
  }, { out: OWN, lw: 1.4 });
}
// The bow rack at the shooting line, a hay bale, the range's pennant poles.
export function rangeBitsPiece(x0, x1) {
  return piece('sv:rangebits', [x0 - 30, groundY(x0) - 130, x1 + 50, groundY(x0) + 4], (P) => {
    // the bow rack: four bows, no two bent alike, their grips wrapped
    const bx = x0;
    const y = groundY(x0);
    for (const s of [-1, 1]) timber(P, bx + s * 23 - 2.4, y - 46, 4.8, 46);
    timber(P, bx - 27, y - 41, 54, 4.6);
    for (let k = 0; k < 4; k++) {
      const kx = bx - 16 + k * 10;
      const [h, c] = [[25, WOOD[2]], [28, '#e49c8c'], [24, WOOD[3]], [27, '#a8b48c']][k];
      const my = y - 30;
      P.stroke([[kx, my - h * 0.9], [kx, my + h * 0.9]], '#fff6e8', 0.8);
      P.add(poly(ribbon(cr([[kx - 0.6, my - h], [kx + 1.4, my - h * 0.82], [kx + 6, my - h * 0.36], [kx + 5, my], [kx + 6, my + h * 0.36], [kx + 1.4, my + h * 0.82], [kx - 0.6, my + h]], false, 6), (u) => 1.2 + 2 * Math.sin(Math.PI * u), { n: 2 })), lin(kx, 0, kx + 7, 0, [[0, mixHex(c, '#ffffff', 0.45)], [1, c]]), true, { lw: 1 });
      P.add(poly(soft([[kx + 3.4, my - 3.6], [kx + 7.4, my - 3.6], [kx + 7.4, my + 3.6], [kx + 3.4, my + 3.6]], 1)), [PINK[2], MINT[2], '#ffe08c', PLUM[1]][k], true, { lw: 0.9 });
    }
    timber(P, bx - 27, y - 12, 54, 4.6);
    // the hay bale at the far end: plump, two turns of twine biting into it, loose straws round its foot
    const hx = x1;
    const hay = poly(cr([[hx - 25, y - 1], [hx - 28, y - 8], [hx - 28, y - 22], [hx - 23, y - 29], [hx - 12, y - 30.6], [hx - 10, y - 29.6], [hx - 6, y - 31], [hx + 8, y - 31], [hx + 11, y - 29.6], [hx + 14, y - 30.6], [hx + 24, y - 28.6], [hx + 28, y - 21], [hx + 28, y - 8], [hx + 25, y - 1]], true, 5));
    P.add(hay, lin(0, y - 31, 0, y, [[0, '#fff8d0'], [0.5, '#fce0a0'], [1, '#e8b880']]), true, { lw: 1.5 });
    for (let k = 0; k < 70; k++) {
      const [a, b] = [hx - 27 + 54 * hash(k * 3.1), y - 29 + 27 * hash(k * 5.7)];
      const l = 3 + 5 * hash(k * 1.3);
      P.stroke([[a, b], [a + l, b + 2.4 * (hash(k * 9) - 0.5)]], k % 3 ? 'rgba(212,156,96,0.5)' : 'rgba(255,255,236,0.9)', 1, { clip: hay });
    }
    P.detail(ell(hx + 24, y - 10, 9, 20), 'rgba(200,120,92,0.3)', { clip: hay, blur: 5 });
    for (const q of [-10, 11]) P.stroke(cr([[hx + q, y - 31], [hx + q + 1.6, y - 16], [hx + q, y]], false, 5), '#d08c7c', 1.6, { clip: hay });
    for (let k = 0; k < 9; k++) P.stroke([[hx - 33 + k * 8, y - 0.4], [hx - 30 + k * 8, y - 2.8 - 2 * hash(k)]], THATCH[1 + (k % 2)], 1.3);
    // the range's pennant pole (its pennant, and the watchtower's, hang live: index.js drawPennant)
    timber(P, (x0 + x1) / 2 + 8.2, y - 110, 3.6, 110);
    P.add(ell((x0 + x1) / 2 + 10, y - 112, 2.8, 2.8), '#ffe49c', true, { lw: 1 });
  }, { out: OWN, lw: 1.5 });
}
// The meadow gate at the east end: a rose trellis arch over the road out to Petal Meadow.
export function trellisPiece(x) {
  const y = groundY(x);
  return piece('sv:trellis', [x - 72, y - 162, x + 72, y + 4], (P) => {
    const W = ['#ffffff', '#fffaf6', '#f4e4e4', '#d8bcc8'];
    const slat = (pts, w = 3) => P.add(poly(ribbon(pts, () => w, { n: 4, caps: false })), lin(0, Math.min(...pts.map((p) => p[1])) - 2, 0, Math.max(...pts.map((p) => p[1])) + 2, [[0, W[0]], [1, W[2]]]), true, { lw: 1 });
    // two lattice sides: thin crossed slats between white uprights
    for (const s of [-1, 1]) {
      const px = x + s * 46;
      for (let k = 0; k < 6; k++) {
        const [a, b] = [y - 4 - k * 16, y - 20 - k * 16];
        slat([[px - 7, a], [px + 7, b]], 2);
        slat([[px + 7, a], [px - 7, b]], 2);
      }
      for (const q of [-8, 8]) timber(P, px + q - 2.2, y - 102, 4.4, 102, { c: W, lw: 1.1 });
    }
    // the arch over, two hoops with rungs between
    const hoop = (r, h) => cr([...Array(9)].map((_, i) => { const a = Math.PI * (1 - i / 8); return [x + Math.cos(a) * r, y - 100 - Math.sin(a) * h]; }), false, 5);
    const [o, n] = [hoop(54, 40), hoop(38, 26)];
    for (let k = 3; k < o.length - 2; k += 4) slat([n[k], [(n[k][0] + o[k][0]) / 2, (n[k][1] + o[k][1]) / 2], o[k]], 2);
    for (const l of [o, n]) P.add(poly(ribbon(l, () => 4, { n: 2, caps: false })), lin(0, y - 142, 0, y - 100, [[0, W[0]], [1, W[2]]]), true, { lw: 1.1 });
    // the roses growing up it: a stem winding up each side, leaves, heads nodding in threes
    const mid = hoop(46, 33);
    for (const s of [-1, 1]) {
      const vine = cr([...Array(8)].map((_, k) => [x + s * (46 + 7 * Math.sin(k * 1.9 + s)), y - k * 14.4]), false, 6);
      P.stroke(vine, GRASS[3], 1.8);
      for (let k = 2; k < vine.length; k += 3) {
        const q = k % 2 ? 1 : -1;
        P.add(ell(vine[k][0] + q * 3.6, vine[k][1], 4.4, 2.6, q * 0.5), GRASS[1 + (k % 3)], true, { lw: 0.8 });
      }
      for (let k = 1; k < 6; k++) {
        const [vx, vy] = vine[k * 7];
        const c = [PINK[2], '#ffd0e0', '#ffffff'][(k + (s > 0 ? 1 : 0)) % 3];
        rose(P, vx - 3.4, vy + 2, 3.2, mixHex(c, PINK[2], 0.2), k);
        rose(P, vx + 2.8, vy - 1, 3.9, c, k + 1);
      }
    }
    for (let k = 1; k < mid.length - 1; k++) {
      const q = k % 2 ? 1 : -1;
      P.add(ell(mid[k][0], mid[k][1] + q * 3.4, 4.8, 2.8, (k / mid.length - 0.5) * 2.4 + q * 0.5), GRASS[1 + (k % 3)], true, { lw: 0.8 });
    }
    plantedWord(P, 'PETAL MEADOW', x, y - 145, 8, { seed: 11, board: ['#fff6fb', '#ffd4e6'] });
  }, { out: OWN, lw: 1.5 });
}
// A street lamp: a slim curled post, a lantern with a soft cap.
export function lampPiece() {
  return piece('sv:lamp', [-16, -92, 16, 2], (P) => {
    const V = ['#efe2ff', '#ccb4f4', '#a88ce0', '#8468bc'];
    const at = (w0, w1, y0, y1) => poly(cr([[-w0, y0], [-(w0 + w1) * 0.42, (y0 + y1) / 2], [-w1, y1], [w1, y1], [(w0 + w1) * 0.42, (y0 + y1) / 2], [w0, y0]], true, 4));
    // a little scroll on each side holding the lantern up
    for (const s of [-1, 1]) P.add(poly(ribbon(cr([[s * 1, -50], [s * 6, -54], [s * 8.4, -60], [s * 5.4, -63], [s * 3.6, -60]], false, 5), (u) => 2 - 0.6 * u, { n: 2 })), V[2], true, { lw: 0.9 });
    P.add(poly([[-2.6, 0], [-1.8, -66], [1.8, -66], [2.6, 0]]), lin(-2.6, 0, 2.6, 0, [[0, V[0]], [0.4, V[1]], [1, V[3]]]), true, { lw: 1.1 });
    P.add(at(6.4, 3, 0, -9), lin(-6, 0, 6, 0, [[0, V[0]], [0.4, V[1]], [1, V[3]]]), true, { lw: 1.1 });
    P.add(poly(soft([[-3.6, -49], [3.6, -49], [3.6, -46], [-3.6, -46]], 1.2)), V[1], true, { lw: 1 });
    const lan = poly(cr([[-5, -66], [-7.6, -73], [-6.4, -80], [6.4, -80], [7.6, -73], [5, -66]], true, 4));
    P.add(lan, rad(-1, -73, 9, [[0, '#fffef2'], [0.6, '#fff0c0'], [1, '#ffd898']]), true, { lw: 1.2 });
    for (const s of [-1, 1]) P.stroke([[s * 2.6, -80], [s * 2.8, -66]], rgba(V[2], 0.6), 0.9, { clip: lan });
    P.add(poly(soft([[-7, -67.6], [7, -67.6], [6, -64.4], [-6, -64.4]], 1.2)), V[1], true, { lw: 1 });
    P.add(poly(cr([[-10, -79], [-6, -84], [0, -88.6], [6, -84], [10, -79], [0, -77.6]], true, 5)), lin(-9, 0, 9, 0, [[0, V[0]], [0.4, V[1]], [1, V[3]]]), true, { lw: 1.2 });
    P.add(ell(0, -89.4, 1.7, 1.7), '#ffe49c', true, { lw: 0.9 });
  }, { out: OWN, lw: 1.3 });
}
// An empty Mochi cushion on a doorstep (the Mochi blew away on festival night).
export function cushionPiece(c) {
  return piece(`sv:cushion:${c}`, [-17, -13, 17, 2], (P) => {
    const col = [PINK, MINT, SKY, PLUM][c % 4];
    const cu = poly(cr([[-13, 0.4], [-15, -4], [-12, -8.4], [0, -10], [12, -8.4], [15, -4], [13, 0.4], [0, 1]], true, 5));
    P.add(cu, rad(-4, -8, 20, [[0, col[0]], [0.5, col[1]], [1, col[2]]]), true, { lw: 1.2 });
    // the dent somebody small has slept into it, a piped edge, a button, its tassels
    P.detail(ell(0, -6.6, 7, 2.2), rgba(col[3], 0.4), { clip: cu, blur: 1.2 });
    P.stroke(cr([[-14, -3], [-6, -1.6], [6, -1.6], [14, -3]], false, 5), 'rgba(255,255,255,0.7)', 1.1, { clip: cu });
    P.detail(ell(0, -6.8, 1.2, 0.8), '#ffe49c');
    for (const s of [-1, 1]) {
      P.add(poly(cr([[s * 13.6, -3.4], [s * 16, -1.6], [s * 15.6, 1], [s * 13, 1]], true, 3)), '#ffe08c', true, { lw: 0.8 });
      P.detail(ell(s * 13.8, -3.6, 1.3, 1.2), '#fff4c4');
    }
  }, { out: OWN, lw: 1.2 });
}
// ---------- The capsule machine and the craft bench ----------
// Sprout's capsule machine (2026-12-02, painted to match the town; its capsules still tumble live, render/gacha.js
// drawGlobe): a flowerpot-shaped pedestal in mint and pink with a scalloped rim, a brass collar holding the round
// glass globe, a sprout of two leaves on its cap, the coin slot and its little sign, the chute's round door, the
// crank's housing (its handle turns live). Round its foot (0, 0); the globe's middle at GLOBE.
export const GLOBE = { y: -74, r: 23 };
export function gachaBodyPiece() {
  return piece('sv:gacha:body', [-34, -128, 34, 4], (P) => {
    // the pedestal: a flowerpot, wider at its rim
    const pot = poly([[-22, 0], ...cr([[-25, -44], [-24, -48]], false, 2), [24, -48], [25, -44], [22, 0]]);
    P.add(pot, lin(-25, 0, 25, 0, [[0, MINT[1]], [0.45, MINT[2]], [1, MINT[3]]]), true, { lw: 1.8 });
    P.band(pot, [[-20, -4], [-22, -42]], 3, rgba(MINT[0], 0.7));
    for (const y of [-14, -30]) P.stroke([[-23, y], [23, y]], rgba(MINT[4], 0.35), 1.2, { clip: pot });
    // its scalloped pink rim
    const rim = [];
    for (let i = 0; i <= 10; i++) rim.push([lerp(-28, 28, i / 10), -48 + (i % 2 ? 3 : 0)]);
    const rp = poly([...rim, [28, -54], [-28, -54]]);
    P.add(rp, lin(0, -54, 0, -45, [[0, PINK[1]], [1, PINK[3]]]), true, { lw: 1.6 });
    // the chute's round door, the coin slot with its tiny sign
    P.add(ell(0, -20, 8, 8), lin(0, -28, 0, -12, [[0, '#fff6fa'], [1, PINK[2]]]), true, { lw: 1.4 });
    P.add(ell(0, -20, 4.5, 4.5), PINK[3], true, { lw: 1 });
    P.add(poly(soft([[-15, -41], [-4, -41], [-4, -34.6], [-15, -34.6]], 1.4)), '#fff8d8', true, { lw: 1 });
    P.detail(poly(soft([[-12.4, -38.8], [-6.6, -38.8], [-6.6, -36.8], [-12.4, -36.8]], 0.8)), '#8c7090');
    heartShape(P, 10, -38, 3, PINK[2]);
    // the brass collar the globe sits in
    const collar = poly(cr([[-20, -50], [-16, -57], [16, -57], [20, -50]], false, 3).concat([[20, -48], [-20, -48]]));
    P.add(collar, lin(0, -57, 0, -48, [[0, '#fff8d0'], [0.5, '#fcd888'], [1, '#dca46c']]), true, { lw: 1.4 });
    // the crank's housing on its right
    P.add(ell(23, -34, 6, 6), lin(0, -40, 0, -28, [[0, '#fff0b0'], [1, '#c8942e']]), true, { lw: 1.3 });
    // the cap over the globe and its sprout
    const cap = poly(cr([[-12, -95], [-8, -101], [8, -101], [12, -95]], false, 3).concat([[12, -93], [-12, -93]]));
    P.add(cap, lin(0, -101, 0, -93, [[0, PINK[1]], [1, PINK[3]]]), true, { lw: 1.4 });
    P.stroke(cr([[0, -101], [1, -108], [0, -114]], false, 3), GRASS[3], 2);
    P.add(ell(-6, -114, 6, 3, -0.4), lin(0, -117, 0, -111, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.1 });
    P.add(ell(6, -116, 6, 3, 0.4), lin(0, -119, 0, -113, [[0, GRASS[0]], [1, GRASS[2]]]), true, { lw: 1.1 });
  }, { out: OWN, lw: 1.8 });
}
// The globe's glass rim and back (the capsules and the glass's shine are drawn live between them).
export function gachaGlassPiece() {
  const { y, r } = GLOBE;
  return piece('sv:gacha:glass', [-r - 3, y - r - 3, r + 3, y + r + 3], (P) => {
    P.add(ell(0, y, r, r), rad(-6, y - 8, r * 1.3, [[0, 'rgba(240,250,255,0.55)'], [1, 'rgba(190,220,240,0.45)']]), true, { lw: 1.8 });
  }, { out: OWN, lw: 1.8 });
}
// The crank's handle (rotated live round its hub).
export function crankPiece() {
  return piece('sv:gacha:crank', [-3, -3, 14, 12], (P) => {
    P.add(poly(ribbon([[0, 0], [10, 0]], () => 1.6, {})), '#c8942e', true, { lw: 1 });
    P.add(ell(10, 4, 2.6, 4), PINK[2], true, { lw: 1 });
  }, { out: OWN, lw: 1.2 });
}
// Sprout's craft bench, in the workshop: a stout bench of honey wood, a vise at one end, planks and curls of shavings,
// a saw and a mallet laid on it, and a little anvil block at the other end (its sparks are live).
export const ANVIL_AT = [24, -42];
export function benchPiece() {
  return piece('sv:bench', [-46, -60, 46, 4], (P) => {
    for (const lx of [-36, 30]) timber(P, lx, -30, 7, 30);
    timber(P, -38, -12, 74, 4.4);
    timber(P, -45, -36, 90, 8);
    // the vise
    P.add(rect(-46, -42, 9, 14), '#b8c4d4', true, { lw: 1.2 });
    P.stroke([[-50, -36], [-37, -36]], '#8a96a8', 1.6);
    // a plank, shavings, the saw and the mallet
    P.add(rect(-34, -40, 34, 4), lin(0, -40, 0, -36, [[0, '#fff0d4'], [1, WOOD[1]]]), true, { lw: 1 });
    for (const [sx, sy] of [[-6, -38], [2, -37], [-10, -9]]) P.stroke(cr([[sx, sy], [sx + 3, sy - 3], [sx + 6, sy], [sx + 4, sy + 2]], false, 3), '#f6dcb0', 1.2);
    P.add(poly([[-2, -37], [16, -37], [16, -40], [2, -41]]), '#d8e2ee', true, { lw: 1 });
    P.add(rect(14, -41, 5, 5), WOOD[3], true, { lw: 1 });
    // the anvil block
    const [ax, ay] = ANVIL_AT;
    P.add(poly(cr([[ax - 10, ay + 6], [ax - 12, ay], [ax - 7, ay - 4], [ax + 9, ay - 4], [ax + 12, ay - 1], [ax + 8, ay + 6]], true, 2)), lin(0, ay - 4, 0, ay + 6, [[0, '#c8d0de'], [1, '#7a8498']]), true, { lw: 1.4 });
  }, { out: OWN, lw: 1.6 });
}

// ---------- Over the roofs ----------
// The flour deck on the bakery's loaf, where the sacks land; the planks across; the hen porch on the farmhouse's ridge.
const board = (P, x0, x1, y, seed) => {
  const deck = rect(x0, y - 1, x1 - x0, 8);
  P.add(deck, WOOD[2], true, { lw: 1.7 });
  for (let k = 0, x = x0; x < x1; k++) {
    const w = 11 + 5 * hash(seed + k);
    const c = mixHex(WOOD[1], hash(seed + k * 3) > 0.5 ? WOOD[0] : WOOD[2], 0.5 * hash(seed + k * 7));
    P.detail(rect(x + 0.6, y - 1, w - 1.2, 8), lin(0, y - 1, 0, y + 7, [[0, mixHex(c, WOOD[0], 0.5)], [1, mixHex(c, WOOD[3], 0.45)]]), { clip: deck });
    x += w;
  }
  P.band(deck, [[x0, y], [x1, y]], 1.4, rgba('#ffffff', 0.7));
};
const prop = (P, x0, y0, x1, y1, w = 5) => P.add(poly(ribbon([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], () => w, { n: 3, caps: false })), lin(Math.min(x0, x1) - 3, 0, Math.max(x0, x1) + 3, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.5 });
export const deckPiece = () => {
  const { x, w, y } = DECK;
  return piece('sv:deck', [x - 6, y - 34, x + w + 6, y + 60], (P) => {
    prop(P, x + w - 10, y + 6, x + w - 44, y + 40);
    prop(P, x + 14, y + 6, x + 14, y + 34);
    board(P, x, x + w, y, 3);
    // yesterday's loaves, put out to cool where nobody could possibly reach them
    P.add(poly(soft([[x + 22, y - 14], [x + 72, y - 14], [x + 70, y], [x + 24, y]], 2)), lin(0, y - 14, 0, y, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
    for (const [k, dx] of [32, 47, 62].entries()) {
      P.add(poly(cr([[x + dx - 8, y - 14], [x + dx - 8, y - 20], [x + dx - 3, y - 24 - k % 2], [x + dx + 4, y - 24], [x + dx + 8, y - 20], [x + dx + 8, y - 14]], true, 4)), lin(0, y - 25, 0, y - 14, [[0, '#ffe49c'], [0.5, '#f4a44c'], [1, '#b8602c']]), true, { lw: 1.4 });
      for (const q of [-3, 1, 5]) P.stroke([[x + dx + q, y - 22.6], [x + dx + q - 2, y - 19]], '#fff4c8', 1.2);
    }
  }, { out: OWN, lw: 1.7 });
};
export const planksPiece = () => {
  const { x, w, y } = PLANKS;
  return piece('sv:planks', [x - 6, y - 26, x + w + 6, y + 14], (P) => {
    board(P, x - 3, x + w + 3, y, 11);
    P.add(rect(x - 3, y + 6, w + 6, 3.4), WOOD[3], true, { lw: 1.3 });
    // a rope rail, knotted to thin posts
    const n = 5;
    for (let k = 0; k <= n; k++) P.add(rect(x + 2 + (k / n) * (w - 4) - 1.6, y - 22, 3.2, 22), WOOD[1], true, { lw: 1.2 });
    for (let k = 0; k < n; k++) {
      const [a, b] = [x + 2 + (k / n) * (w - 4), x + 2 + ((k + 1) / n) * (w - 4)];
      const l = cr([[a, y - 20], [(a + b) / 2, y - 15], [b, y - 20]], false, 5);
      P.stroke(l, '#6c3c44', 3.4);
      P.stroke(l, '#f0cc90', 2);
    }
  }, { out: OWN, lw: 1.6 });
};
export const porchPiece = () => {
  const { x, w, y } = PORCH;
  return piece('sv:porch', [x - 12, y - 46, x + w + 6, y + 60], (P) => {
    prop(P, x + 10, y + 6, x + 22, y + 48);
    prop(P, x + w - 8, y + 6, x + w - 18, y + 34);
    board(P, x, x + w, y, 7);
    // the hens' own house: a heart over the door, straw coming out of it
    const b = poly(soft([[x + 10, y - 22], [x + 46, y - 22], [x + 46, y], [x + 10, y]], 2));
    P.add(b, lin(x + 10, 0, x + 46, 0, [[0, RED[1]], [0.5, RED[2]], [1, RED[3]]]), true, { lw: 1.6 });
    for (const q of [19, 28, 37]) P.stroke([[x + q, y - 21], [x + q, y - 1]], rgba(RED[4], 0.45), 1, { clip: b });
    P.add(poly(cr([[x + 21, y], [x + 21, y - 10], [x + 28, y - 16], [x + 35, y - 10], [x + 35, y]], true, 4)), '#4c2438', true, { lw: 1.3 });
    P.add(poly(soft([[x + 4, y - 20], [x + 28, y - 38], [x + 52, y - 20], [x + 48, y - 17], [x + 28, y - 32], [x + 8, y - 17]], 2)), lin(0, y - 38, 0, y - 17, [[0, '#fffaf0'], [1, '#e8ccb4']]), true, { lw: 1.6 });
    heartShape(P, x + 28, y - 22.5, 3.6, '#fff4d8');
    for (let k = 0; k < 9; k++) P.stroke([[x + 17 + k * 2.6, y - 0.6], [x + 14 + k * 3.4, y - 4 - 3 * hash(k)]], THATCH[k % 2 ? 1 : 2], 1.5);
    for (const [dx, dy] of [[24, -3.4], [31, -3]]) P.add(ell(x + dx, y + dy, 3.4, 4), '#fff6e8', true, { lw: 1.1 });
  }, { out: OWN, lw: 1.7 });
};
