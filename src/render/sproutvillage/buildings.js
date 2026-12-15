// Sprout Village's buildings and props (2026-12-02, the redraw to the Manor's quality; render/sprout/index.js draws
// them). West to east: the Mochi gate up to the palace, the "Sprout Village" welcome arch (the Palace Lawn path),
// Mira's info kiosk, the Coinbridge road's signpost, the farmhouse, Poppy's bakery, Lulu's salon and Pip's goods
// by the river, the windmill on the square with the stove, the fountain, the workshed and Malvina's tower, Posy's
// party board, the Mochi Market gate, Kestrel's archery lodge, the watchtower and the range, the meadow gate.
// Each painted once in world units with the bosses' fine painting kit; the light comes from the morning sun up to
// the left. Only light, water, smoke and the turning sails and wheel are drawn live (index.js).
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { hash } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { OUT, STONE, GRASS, WOOD, PETAL, SQ, groundY, rng, rect, flower, tuft } from './ground.js';
import { DECK, PLANKS, PORCH, PLACES } from './layout.js';
import { plantedWord, vineWord, THORN } from './words.js';

export const CREAM = { hi: '#fffef4', lt: '#fff4da', base: '#fae0b8', sh: '#e4b48c', deep: '#b87c68' };
export const THATCH = ['#fff2a8', '#fccc54', '#e89c34', '#b8682c', '#743c30'];
export const PINK = ['#fff0f6', '#ffc4dc', '#ff8cb8', '#e45494', '#98306c'];
export const MINT = ['#e4ffe8', '#a4f0c4', '#5cd0a0', '#2c9c84', '#1c5c60'];
export const SKY = ['#ecf8ff', '#acdcff', '#68b0f4', '#3c7cd0', '#284c8c'];
export const PLUM = ['#e4ccff', '#b084f0', '#7c50cc', '#50309c', '#301c60'];
export const RED = ['#ffdcd8', '#ff9c94', '#f45058', '#c02c4c', '#7c1c40'];
export const GLASS = (x, y, h) => lin(0, y, 0, y + h, [[0, '#f4fbff'], [0.45, '#bfe4fa'], [1, '#8cc0e6']]);
export const WARM = '#ffd99a';

// ---------- Shared bits ----------
// A plaster wall with soft shading at the sides and a lit top, timber trim along its foot.
function wall(P, x, y, w, h, pal = CREAM, o = {}) {
  // (straight sides: a closed spline through square corners bows the walls out)
  const p = poly([[x, y + h], [x, y + 3], [x + 1, y + 1], [x + 3, y], [x + w - 3, y], [x + w - 1, y + 1], [x + w, y + 3], [x + w, y + h]]);
  P.add(p, lin(x, 0, x + w, 0, [[0, pal.hi], [0.35, pal.lt], [0.8, pal.base], [1, pal.sh]]), true, o);
  P.band(p, [[x + w - 3, y + 4], [x + w - 3, y + h]], 5, rgba(pal.deep, 0.18));
  P.band(p, [[x + 2, y + h - 3], [x + w - 2, y + h - 3]], 5, rgba(pal.deep, 0.2));
  return p;
}
// A window: a frame, a soft sky glass with a highlight, a cross bar, optional shutters and a flower box under it.
function windowPane(P, x, y, w, h, { arch = false, shutters = null, box = null, frame = WOOD } = {}) {
  const outer = arch ? poly([[x - 2, y + h + 2], ...cr([[x - 2, y + w * 0.5], [x + w * 0.5, y - 2], [x + w + 2, y + w * 0.5]], false, 6), [x + w + 2, y + h + 2]]) : rect(x - 2, y - 2, w + 4, h + 4);
  P.add(outer, frame[1], true, { lw: 1.4 });
  const glass = arch ? poly([[x, y + h], ...cr([[x, y + w * 0.5], [x + w * 0.5, y], [x + w, y + w * 0.5]], false, 6), [x + w, y + h]]) : rect(x, y, w, h);
  P.add(glass, GLASS(x, y, h), false);
  P.detail(poly([[x + 2, y + h * 0.55], [x + w * 0.5, y + 2], [x + w * 0.72, y + 2], [x + 2, y + h * 0.85]]), rgba('#ffffff', 0.55), { clip: glass });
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
    P.add(ell(fx, y - 1 - r() * 3, 3.4, 2.6), GRASS[2 + Math.floor(r() * 2)], true, { lw: 0.8, lc: GRASS[4] });
  }
  for (let i = 0; i < w / 6; i++) flower(P, x + 3 + r() * (w - 6), y - 3 - r() * 4, 1.6, cols[i % cols.length]);
  const b = rect(x, y, w, 6);
  P.add(b, lin(0, y, 0, y + 6, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.3 });
  P.band(b, [[x + 1, y + 1], [x + w - 1, y + 1]], 1, rgba(WOOD[0], 0.9));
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
// A pitched roof over (x0..x1) from eave y to ridge yr, with tiles or thatch drawn in rows, an overhang.
function roof(P, x0, x1, ye, yr, pal, { kind = 'tile', round = 0.25 } = {}) {
  const mx = (x0 + x1) / 2;
  const p = poly(cr([[x0 - 8, ye + 4], [x0 - 4, ye - 2], [mx - (x1 - x0) * round * 0.2, yr], [mx + (x1 - x0) * round * 0.2, yr], [x1 + 4, ye - 2], [x1 + 8, ye + 4]], true, 4));
  P.add(p, lin(0, yr, 0, ye + 4, [[0, pal[1]], [0.6, pal[2]], [1, pal[3]]]), true, { lw: 2 });
  const rows = Math.max(2, Math.round((ye - yr) / (kind === 'thatch' ? 9 : 8)));
  for (let k = 1; k <= rows; k++) {
    const y = lerp(yr, ye + 3, k / rows);
    const half = lerp((x1 - x0) * round * 0.2, (x1 - x0) / 2 + 6, k / rows);
    if (kind === 'thatch') {
      const pts = [];
      for (let i = 0; i <= 16; i++) pts.push([lerp(mx - half, mx + half, i / 16), y + (i % 2) * 1.6]);
      P.stroke(pts, rgba(pal[4], 0.5), 1.2, { clip: p });
      for (let i = 0; i < half / 3; i++) {
        const sx = mx - half + (i * 2 * half) / (half / 3);
        P.stroke([[sx, y - 7], [sx + 1, y - 1]], rgba(pal[3], 0.45), 0.8, { clip: p });
      }
    } else {
      P.stroke([[mx - half, y], [mx + half, y]], rgba(pal[4], 0.45), 1.2, { clip: p });
      for (let sx = mx - half + (k % 2) * 6; sx < mx + half; sx += 12) P.stroke([[sx, y - (ye - yr) / rows + 1], [sx, y]], rgba(pal[4], 0.3), 0.9, { clip: p });
    }
  }
  // the light along the near slope, the shade under the far eave
  P.band(p, [[x0 - 2, ye], [mx - 6, yr + 4]], 5, rgba(pal[0], 0.45));
  P.band(p, [[mx + 8, yr + 6], [x1 + 4, ye + 1]], 6, rgba(pal[4], 0.2));
  return p;
}
// A blossom crown: overlapping soft pink puffs, lit up left, a few petals and white flowers in them.
function blossoms(P, cx, cy, rx, ry, seed, pal = PETAL, clip = null) {
  const r = rng(seed);
  const n = Math.round((rx * ry) / 70);
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < n / 3; i++) {
      const a = r() * TAU;
      const d = Math.sqrt(r()) * (1 - layer * 0.18);
      const x = cx + Math.cos(a) * rx * d;
      const y = cy + Math.sin(a) * ry * d - layer * 3;
      const s = 7 + r() * 6 - layer;
      const up = (cy - y) / ry;
      const c = layer === 0 ? pal[3] : layer === 1 ? pal[2] : mixHex(pal[1], pal[2], 0.3 - up * 0.3);
      const b = ell(x, y, s, s * 0.85);
      P.add(b, rad(x - s * 0.4, y - s * 0.4, s * 1.3, [[0, mixHex(c, pal[0], 0.35)], [1, c]]), true, { lw: 1, lc: pal[4], clip });
    }
  }
  for (let i = 0; i < n / 5; i++) flower(P, cx + (r() - 0.5) * rx * 1.6, cy + (r() - 0.5) * ry * 1.4, 1.4, '#ffffff', clip);
}

// ---------- Trees ----------
// A blossom tree, designed as a whole (2026-12-02, the player: the first ones, a heap of loose pink circles, looked
// "horrendous"): a trunk that flares into roots and forks into two limbs, and a crown of a few big soft masses of
// blossom with scalloped edges, one light from up left (pale tops, rosy undersides, a shade where masses tuck under
// each other), a scatter of open flowers on the lit sides. `s`: its scale.
const BARK = ['#ecd0c0', '#c9a090', '#a87a6c', '#86585a', '#5e3e48'];
// A soft scalloped mass round (cx, cy): `n` bumps on a round edge, a little squashed.
function scallop(cx, cy, rx, ry, n, seed, depth = 0.07) {
  const r = rng(seed);
  const ph = r() * TAU;
  const pts = [];
  const m = n * 3;
  for (let i = 0; i < m; i++) {
    const a = (i / m) * TAU;
    const bump = 1 + depth * (0.5 + 0.5 * Math.cos(a * n + ph)) - depth * 0.5;
    pts.push([cx + Math.cos(a) * rx * bump, cy + Math.sin(a) * ry * bump]);
  }
  return cr(pts, true, 3);
}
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
    P.add(ell(3 * s, -48 * s, 2.6 * s, 3.4 * s), BARK[3], true, { lw: 1 });
    P.band(trunk, cr([[10 * s, -4], [7 * s, -40 * s], [9 * s, -80 * s]], false, 4), 3 * s, rgba(BARK[4], 0.25));
    // a few fallen petals round its foot, and a little clover
    const r = rng(seed + 9);
    for (let i = 0; i < 9; i++) P.detail(ell((r() - 0.5) * 84 * s, -1 - r() * 2, 2.4, 1.3, r()), i % 3 ? pal[1] : pal[2]);
  }, { out: OUT, lw: 1.8 });
}

// Its crown, a piece of its own (index.js lets it breathe and sway a touch over the trunk), drawn round the crown's
// foot (0, 0), which sits CROWN_AT * s up the trunk (where the limbs end).
export const CROWN_AT = 110;
export function blossomCrownPiece(id, s = 1, seed = 1, pal = PETAL) {
  return piece(`sv:crown:${id}`, [-110 * s, -130 * s, 110 * s, 34 * s], (P) => {
    const r = rng(seed * 31 + 7);
    const k = (v) => v * s;
    // the masses: back ones first (deeper, in the crown's shade), then the front ones (lit)
    const back = [[-58, -26, 44, 34], [56, -22, 42, 32], [0, -70, 56, 40]];
    const front = [[-36, -50, 46, 36], [34, -54, 44, 34], [-64, -6, 36, 26], [62, -4, 34, 26], [0, -12, 50, 34]];
    // the whole silhouette behind, so the crown reads as one shape
    const all = new Path2D();
    for (const [cx, cy, rx, ry] of [...back, ...front]) {
      const m = poly(scallop(k(cx), k(cy), k(rx) + 3, k(ry) + 3, 7, seed + cx));
      all.addPath(m);
      P.add(m, pal[3], true, { lw: 2 });
    }
    // the limbs reaching up into it, between the masses
    for (const [x0, y0, x1, y1] of [[-14, 18, -44, -34], [16, 14, 40, -40], [0, 20, 4, -60]]) {
      P.add(poly(ribbon(cr([[k(x0), k(y0)], [k(lerp(x0, x1, 0.5)) + k(4), k(lerp(y0, y1, 0.5))], [k(x1), k(y1)]], false, 4), (u) => k(7 - u * 4.5), {})), lin(0, 0, k(10), 0, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 1.4 });
    }
    const mass = ([cx, cy, rx, ry], lit) => {
      const x = k(cx);
      const y = k(cy);
      // the soft shade it casts down and right onto the masses behind it, so each mass stands out from the next
      P.detail(poly(scallop(x + k(6), y + k(9), k(rx), k(ry), 7, seed + cx * 3 + cy)), rgba(pal[4], 0.28), { clip: all });
      const m = poly(scallop(x, y, k(rx), k(ry), 7, seed + cx * 3 + cy));
      const top = mixHex(pal[1], pal[0], lit ? 0.45 : 0.1);
      P.add(m, rad(x - k(rx) * 0.35, y - k(ry) * 0.5, k(rx) * 1.5, [[0, top], [0.45, lit ? pal[1] : mixHex(pal[1], pal[2], 0.5)], [0.85, pal[2]], [1, mixHex(pal[2], pal[3], 0.5)]]), true, { lw: 1.4, lc: pal[4] });
      // the rosy underside where it tucks under, and soft light bumps along its upper left edge
      P.band(m, cr([[x - k(rx) * 0.8, y + k(ry) * 0.55], [x, y + k(ry) * 0.85], [x + k(rx) * 0.8, y + k(ry) * 0.5]], false, 4), k(ry) * 0.28, rgba(pal[3], 0.45));
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * (1.05 + i * 0.16);
        const bx = x + Math.cos(a) * k(rx) * 0.68;
        const by = y + Math.sin(a) * k(ry) * 0.66;
        P.detail(ell(bx, by, k(rx) * 0.2, k(ry) * 0.15, a + Math.PI / 2), rgba('#ffffff', lit ? 0.4 : 0.22), { clip: m });
      }
      // little clusters of blossom texture: tiny cupped flower shapes, more on the lit side
      for (let i = 0; i < 7; i++) {
        const a = r() * TAU;
        const d = Math.sqrt(r()) * 0.8;
        const fx = x + Math.cos(a) * k(rx) * d;
        const fy = y + Math.sin(a) * k(ry) * d;
        const litHere = fx - x < k(rx) * 0.3 && fy - y < 0;
        P.add(ell(fx, fy, 2.6, 2.1), litHere ? pal[0] : pal[1], true, { lw: 0.7, lc: rgba(pal[4], 0.8), clip: m, lineClip: m });
        P.detail(ell(fx, fy + 0.6, 0.9, 0.8), rgba(pal[3], 0.8), { clip: m });
      }
    };
    for (const b of back) mass(b, false);
    for (const f of front) mass(f, true);
    // open flowers on the lit sides, the crown's sparkle
    for (let i = 0; i < 9; i++) {
      const f = front[i % front.length];
      const a = Math.PI * (1 + r() * 0.8);
      flower(P, k(f[0]) + Math.cos(a) * k(f[2]) * 0.5 * r(), k(f[1]) + Math.sin(a) * k(f[3]) * 0.6 * r(), 1.8 * Math.max(0.8, s), '#ffffff');
    }
  }, { out: OUT, lw: 1.8 });
}
// A balloon on its string (the string is drawn live), round its knot (0, 0).
export function balloonPiece(c) {
  return piece(`sv:balloon:${c}`, [-9, -22, 9, 2], (P) => {
    P.add(ell(0, -10, 7, 9), rad(-2, -13, 10, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, { lw: 1.1 });
    P.add(poly([[-2, 0], [2, 0], [0, -2]]), c, true, { lw: 0.8 });
    P.detail(ell(-2.6, -14, 1.6, 2.6, -0.3), rgba('#ffffff', 0.7));
  }, { out: OUT, lw: 1.3 });
}
export const BALLOONS = [[50, -128, PINK[2]], [42, -118, SKY[2]], [54, -112, '#fff2a8']];

// ---------- Gate Lane ----------
// The Mochi gate: two pillars of stacked mochi (pink, white and green, soft and squashy, each with a sleepy face),
// a fat mochi arch between them, a rope of little flags. The portal turns in its opening.
export function mochiGatePiece(id, x, label) {
  const y = groundY(x);
  return piece(`sv:mochigate:${id}`, [x - 70, y - 156, x + 70, y + 4], (P) => {
    const cols = [[PINK, -1], ['#fffaf6', 0], [MINT, 1]];
    const mochi = (cx, cy, rx, ry, c) => {
      const pal = Array.isArray(c) ? c : ['#ffffff', '#fffaf6', '#f4ece6', '#dcd0ca', '#a8949a'];
      const m = poly(cr([[cx - rx, cy + ry * 0.7], [cx - rx * 1.02, cy - ry * 0.1], [cx - rx * 0.7, cy - ry], [cx + rx * 0.7, cy - ry], [cx + rx * 1.02, cy - ry * 0.1], [cx + rx, cy + ry * 0.7], [cx + rx * 0.6, cy + ry], [cx - rx * 0.6, cy + ry]], true, 4));
      P.add(m, rad(cx - rx * 0.4, cy - ry * 0.5, rx * 1.6, [[0, pal[0]], [0.55, pal[1]], [1, pal[3]]]), true, { lw: 1.6 });
      P.band(m, [[cx - rx * 0.6, cy - ry * 0.55], [cx - rx * 0.1, cy - ry * 0.8]], 2.4, rgba('#ffffff', 0.8));
      return m;
    };
    const face = (cx, cy, k) => {
      P.stroke(cr([[cx - 6, cy], [cx - 4, cy + 1.6], [cx - 2, cy]], false, 3), OUT, 1.1);
      P.stroke(cr([[cx + 2, cy], [cx + 4, cy + 1.6], [cx + 6, cy]], false, 3), OUT, 1.1);
      P.detail(ell(cx - 7, cy + 3, 2.2, 1.2), rgba(PINK[3], 0.5));
      P.detail(ell(cx + 7, cy + 3, 2.2, 1.2), rgba(PINK[3], 0.5));
      if (k) P.stroke(cr([[cx - 1.4, cy + 4], [cx, cy + 5], [cx + 1.4, cy + 4]], false, 3), OUT, 0.9);
    };
    for (const s of [-1, 1]) {
      const px = x + s * 46;
      let cy = y - 12;
      cols.forEach(([c], i) => {
        const rx = 17 - i * 2;
        mochi(px, cy, rx, 12 - i, c);
        if (i === 1) face(px, cy - 1, s > 0);
        cy -= 21 - i;
      });
      P.add(ell(px, cy + 6, 4, 3), GRASS[2], true, { lw: 1 });
      P.add(poly(cr([[px, cy + 4], [px + 6 * s, cy - 2], [px + 9 * s, cy + 2], [px + 3 * s, cy + 6]], true, 3)), GRASS[1], true, { lw: 1 });
    }
    // the arch: a long squashy mochi bridging the pillars
    const ay = y - 86;
    const arch = poly(cr([[x - 60, ay + 12], [x - 58, ay - 4], [x - 30, ay - 18], [x + 30, ay - 18], [x + 58, ay - 4], [x + 60, ay + 12], [x + 40, ay + 8], [x, ay + 2], [x - 40, ay + 8]], true, 5));
    P.add(arch, lin(0, ay - 18, 0, ay + 12, [[0, '#ffffff'], [0.5, PINK[1]], [1, PINK[2]]]), true, { lw: 1.8 });
    P.band(arch, [[x - 44, ay - 6], [x + 20, ay - 14]], 3, rgba('#ffffff', 0.8));
    face(x, ay - 6, true);
    // a strawberry leaf on top and a rope of flags under the arch
    P.add(poly(cr([[x - 10, ay - 16], [x, ay - 28], [x + 10, ay - 16], [x, ay - 19]], true, 3)), GRASS[2], true, { lw: 1.2 });
    const flags = [];
    for (let i = 0; i <= 10; i++) flags.push([lerp(x - 40, x + 40, i / 10), ay + 12 + Math.sin((i / 10) * Math.PI) * 10]);
    P.stroke(cr(flags, false, 3), WOOD[3], 1);
    for (let i = 1; i < 10; i += 2) {
      const [fx, fy] = flags[i];
      P.add(poly([[fx - 4, fy], [fx + 4, fy], [fx, fy + 8]]), [PINK[2], '#fff2a8', MINT[2], SKY[2], PLUM[1]][(i >> 1) % 5], true, { lw: 0.9 });
    }
    if (label) {
      for (const s of [-1, 1]) P.stroke([[x + s * 16, ay - 12], [x + s * 16, ay - 32]], WOOD[3], 3);
      plantedWord(P, label, x, ay - 36, 12, { seed: x });
    }
  }, { out: OUT, lw: 1.8 });
}
// The welcome arch over the Palace Lawn path: two dressed-stone pillars with flower wreaths and lamps on top, a curved
// beam of honey wood carrying the village's name, climbing roses and sweet peas.
export function welcomeArchPiece(x) {
  const y = groundY(x);
  return piece('sv:welcomearch', [x - 92, y - 186, x + 92, y + 12], (P) => {
    for (const s of [-1, 1]) {
      const px = x + s * 66;
      const pil = poly(cr([[px - 13, y], [px - 12, y - 108], [px - 15, y - 112], [px + 15, y - 112], [px + 12, y - 108], [px + 13, y]], true, 3));
      P.add(pil, lin(px - 14, 0, px + 14, 0, [[0, STONE.hi], [0.45, STONE.lt], [1, STONE.sh]]), true, { lw: 1.8 });
      for (let k = 1; k < 7; k++) P.stroke([[px - 12, y - k * 16], [px + 12, y - k * 16]], rgba(STONE.deep, 0.35), 1, { clip: pil });
      P.add(rect(px - 16, y - 118, 32, 7), STONE.lt, true, { lw: 1.6 });
      P.add(rect(px - 15, y - 8, 30, 8), STONE.base, true, { lw: 1.6 });
      // the lamp on top
      const lan = poly(cr([[px - 7, y - 118], [px - 8, y - 132], [px - 5, y - 140], [px + 5, y - 140], [px + 8, y - 132], [px + 7, y - 118]], true, 3));
      P.add(lan, rad(px, y - 128, 11, [[0, '#fffbe6'], [1, '#ffd890']]), true, { lw: 1.4 });
      P.add(poly(cr([[px - 9, y - 139], [px, y - 148], [px + 9, y - 139]], true, 3)), PLUM[2], true, { lw: 1.4 });
      P.stroke([[px - 7, y - 128], [px + 7, y - 128]], rgba(WOOD[3], 0.6), 1);
      // a flower wreath round the pillar's middle
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI;
        flower(P, px - Math.cos(a) * 13, y - 70 + Math.sin(a) * 3, 2.4, [PINK[2], '#ffffff', '#fff2a8'][k % 3]);
      }
      // roses climbing its inner side
      for (let k = 0; k < 6; k++) {
        const ry = y - 10 - k * 15;
        P.stroke(cr([[px - s * 12, ry + 15], [px - s * 15, ry + 6], [px - s * 12, ry]], false, 3), GRASS[3], 1.6);
        P.add(ell(px - s * 14, ry + 4, 3.4, 2.6), GRASS[2], true, { lw: 0.8 });
        P.add(ell(px - s * 11, ry + 2, 2.8, 2.6), k % 2 ? PINK[2] : PINK[1], true, { lw: 0.8 });
      }
    }
    // the beam, curving up in the middle, with the name painted on it
    const by = y - 112;
    const beam = poly(cr([[x - 82, by + 2], [x - 80, by - 10], [x - 40, by - 24], [x + 40, by - 24], [x + 80, by - 10], [x + 82, by + 2], [x + 40, by - 10], [x - 40, by - 10]], true, 5));
    P.add(beam, lin(0, by - 24, 0, by + 2, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.8 });
    P.band(beam, [[x - 70, by - 12], [x - 30, by - 22], [x + 30, by - 22]], 1.8, rgba('#ffffff', 0.6));
    // the village's name, growing along the top of it
    for (const s of [-1, 1]) P.add(rect(x + s * 34 - 2.5, by - 46, 5, 26), WOOD[2], true, { lw: 1.3 });
    plantedWord(P, 'SPROUT VILLAGE', x, by - 47, 10.6, { seed: 5 });
    // and the way's own little box hanging under the beam: up the path to the Palace Lawn
    for (const s of [-1, 1]) P.stroke([[x + s * 24, by - 12], [x + s * 24, by + 4]], WOOD[3], 1.6);
    plantedWord(P, 'PALACE LAWN', x, by + 13, 6.8, { seed: 2, board: ['#fff4fa', '#ffd8e8'] });
    // a garland of blossoms along the beam's top
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const gx = lerp(x - 78, x + 78, u);
      const gy = by - 10 - Math.sin(u * Math.PI) * 14 - 10;
      P.add(ell(gx, gy, 4.2, 3.2), GRASS[2 + (i % 2)], true, { lw: 0.8, lc: GRASS[4] });
      if (i % 2 === 0) flower(P, gx, gy - 2, 2.2, [PINK[2], '#ffffff', '#fff2a8'][(i / 2) % 3]);
    }
  }, { out: OUT, lw: 1.8 });
}
// Mira's info kiosk: a little mint-roofed booth with a counter, a map of the village pinned up, a bell, a pot of
// daisies and the "Info" sign.
export function kioskPiece(x) {
  const y = groundY(x);
  return piece('sv:kiosk', [x - 60, y - 130, x + 60, y + 4], (P) => {
    const w = wall(P, x - 40, y - 74, 80, 74);
    // the window/counter opening, the counter shelf
    const hole = rect(x - 30, y - 64, 60, 30);
    P.add(hole, lin(0, y - 64, 0, y - 34, [[0, '#f6e0c4'], [1, '#e2c49e']]), true, { lw: 1.4 });
    P.detail(rect(x - 30, y - 64, 60, 6), rgba(WOOD[3], 0.3), { clip: hole });
    // the village map pinned up inside
    const map = rect(x - 22, y - 60, 26, 20);
    P.add(map, '#fffaf0', true, { lw: 1 });
    P.stroke(cr([[x - 20, y - 46], [x - 12, y - 52], [x - 4, y - 48], [x + 2, y - 56]], false, 3), SKY[3], 1.2);
    P.add(ell(x - 12, y - 52, 2, 2), PINK[3], true, { lw: 0.6 });
    P.add(ell(x + 14, y - 52, 5, 5), '#ffd86a', true, { lw: 1 });
    P.add(rect(x - 34, y - 36, 68, 6), lin(0, y - 36, 0, y - 30, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    // a bell and a daisy pot on the counter
    P.add(poly(cr([[x + 16, y - 36], [x + 17, y - 42], [x + 21, y - 45], [x + 25, y - 42], [x + 26, y - 36]], true, 3)), '#ffd86a', true, { lw: 1 });
    P.add(rect(x - 30, y - 44, 9, 8), '#e89a7a', true, { lw: 1 });
    for (let k = 0; k < 3; k++) flower(P, x - 28 + k * 3, y - 47 - (k % 2) * 2, 1.6, '#ffffff');
    // the lower panel: boards with a painted flower
    P.add(rect(x - 36, y - 28, 72, 26), lin(x - 36, 0, x + 36, 0, [[0, MINT[1]], [1, MINT[2]]]), true, { lw: 1.4 });
    for (let k = 1; k < 6; k++) P.stroke([[x - 36 + k * 12, y - 27], [x - 36 + k * 12, y - 3]], rgba(MINT[4], 0.35), 1);
    flower(P, x, y - 15, 4, PINK[2]);
    // the roof
    roof(P, x - 46, x + 46, y - 74, y - 108, MINT);
    plantedWord(P, 'INFO', x, y - 112, 12, { seed: 3 });
  }, { out: OUT, lw: 1.8 });
}
// The road to Coinbridge: a little picket gate either side of the road, its name over it, a coin on top.
export function roadGatePiece(x) {
  const y = groundY(x);
  return piece('sv:roadgate', [x - 70, y - 130, x + 70, y + 4], (P) => {
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const px = x + s * (34 + k * 10);
        const pk = poly(cr([[px - 3, y], [px - 3, y - 26], [px, y - 31], [px + 3, y - 26], [px + 3, y]], true, 3));
        P.add(pk, lin(px - 3, 0, px + 3, 0, [[0, '#ffffff'], [1, '#e6dccf']]), true, { lw: 1.2 });
      }
      P.add(rect(x + s * 31 - (s > 0 ? 0 : 26), y - 20, 26, 4), '#f4ece2', true, { lw: 1 });
      // gate posts with a ball on top
      const gp = rect(x + s * 26 - 4, y - 58, 8, 58);
      P.add(gp, lin(0, 0, 8, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
      P.add(ell(x + s * 26, y - 61, 5, 5), WOOD[1], true, { lw: 1.2 });
    }
    // the coin sign swinging over the road from a crossbar
    P.add(rect(x - 30, y - 70, 60, 6), lin(0, y - 70, 0, y - 64, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    // the road's name growing along it, and the pin its coin turns on (live: doors.js)
    plantedWord(P, 'COINBRIDGE', x, y - 75, 8, { seed: 4, board: ['#fffbe0', '#ffe4a0'] });
    P.stroke([[x, y - 87], [x, y - 96]], '#9c5024', 2.4);
  }, { out: OUT, lw: 1.8 });
}
// The farmhouse: two storeys of cream plaster under a deep golden thatch, timber beams, a chimney, windows with
// shutters and flower boxes, a pink door with a heart, a bench and a watering can by the door.
export function farmhousePiece(x) {
  const y = groundY(x);
  return piece('sv:farmhouse', [x - 136, y - 200, x + 136, y + 4], (P) => {
    // the chimney behind the thatch
    P.add(rect(x + 44, y - 176, 18, 50), lin(x + 44, 0, x + 62, 0, [[0, '#f0b8a6'], [1, '#c48474']]), true, { lw: 1.6 });
    P.add(rect(x + 41, y - 182, 24, 8), '#e6a490', true, { lw: 1.4 });
    wall(P, x - 92, y - 116, 184, 116);
    // timber beams
    for (const bx of [-92, -30, 30, 86]) P.add(rect(x + bx, y - 116, 6, 116), lin(0, 0, 6, 0, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.2 });
    P.add(rect(x - 94, y - 62, 188, 6), lin(0, y - 62, 0, y - 56, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.2 });
    // windows: two upstairs, one down
    windowPane(P, x - 72, y - 104, 26, 28, { shutters: SKY, box: [PINK[2], '#ffffff', '#fff2a8'] });
    windowPane(P, x + 48, y - 104, 26, 28, { shutters: SKY, box: [PINK[2], '#ffffff', '#fff2a8'] });
    windowPane(P, x - 72, y - 46, 26, 26, { box: ['#ffffff', PINK[1]] });
    windowPane(P, x + 48, y - 46, 26, 26, { box: ['#fff2a8', PINK[2]] });
    door(P, x - 14, y - 50, 28, 47, PINK, { heart: true });
    // the thatch, deep and soft, with a little dormer window
    const th = roof(P, x - 104, x + 104, y - 116, y - 182, THATCH, { kind: 'thatch', round: 0.6 });
    const dm = poly(cr([[x - 16, y - 132], [x - 16, y - 150], [x, y - 162], [x + 16, y - 150], [x + 16, y - 132]], true, 4));
    P.add(dm, THATCH[1], true, { lw: 1.6 });
    windowPane(P, x - 8, y - 150, 16, 16, { arch: true });
    P.band(th, [[x - 100, y - 112], [x + 100, y - 112]], 4, rgba(THATCH[4], 0.25));
    // a bench and a watering can
    P.add(rect(x + 20, y - 14, 30, 4), WOOD[1], true, { lw: 1.2 });
    for (const lx of [22, 46]) P.add(rect(x + lx, y - 10, 3, 10), WOOD[3], true, { lw: 1 });
    const can = poly(cr([[x - 44, y], [x - 46, y - 12], [x - 34, y - 12], [x - 32, y]], true, 3));
    P.add(can, lin(0, 0, 10, 0, [[0, SKY[1]], [1, SKY[3]]]), true, { lw: 1.2 });
    P.stroke([[x - 46, y - 8], [x - 54, y - 14]], SKY[3], 2);
    tuft(P, x - 96, y, 8);
    tuft(P, x + 96, y, 9);
  }, { out: OUT, lw: 1.9 });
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
    P.add(loaf, rad(x - 30, y - 150, 120, [[0, '#ffe6b0'], [0.45, '#f4b866'], [0.85, '#d88a3e'], [1, '#b06a2a']]), true, { lw: 2 });
    for (const k of [-2, -1, 0, 1, 2]) P.add(poly(ribbon(cr([[x + k * 30 - 8, y - 112 + Math.abs(k) * 8], [x + k * 30, y - 136 + Math.abs(k) * 6], [x + k * 30 + 10, y - 146 + Math.abs(k) * 6]], false, 3), (u) => 2.6 * Math.sin(u * Math.PI) + 0.4, {})), '#fff2cc', true, { lw: 1 });
    P.band(loaf, [[x - 70, y - 130], [x - 30, y - 154], [x + 10, y - 160]], 5, rgba('#fff6e0', 0.6));
    P.band(loaf, [[x - 88, y - 100], [x + 88, y - 100]], 5, rgba('#8a4a1e', 0.25));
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
      P.add(rect(wx - 21, y - 73, 42, 40), WOOD[1], true, { lw: 1.4 });
      P.add(gl, GLASS(wx - 18, y - 70, 34), false);
      // loaves and a cake on shelves
      P.add(rect(wx - 18, y - 50, 36, 3), WOOD[2], false, { clip: gl });
      for (let k = 0; k < 3; k++) P.add(ell(wx - 11 + k * 11, y - 54, 5, 3.4), lin(0, y - 58, 0, y - 50, [[0, '#ffd890'], [1, '#d08a40']]), true, { lw: 0.9, clip: gl, lineClip: gl });
      P.add(rect(wx - 8, y - 46, 16, 8), '#fff0f4', true, { lw: 0.9, clip: gl, lineClip: gl });
      P.add(ell(wx, y - 46, 8, 2.4), PINK[2], true, { lw: 0.8, clip: gl, lineClip: gl });
      P.add(ell(wx, y - 49, 2, 2), RED[2], true, { lw: 0.6, clip: gl, lineClip: gl });
      P.detail(poly([[wx - 16, y - 40], [wx - 4, y - 70], [wx + 4, y - 70], [wx - 10, y - 40]]), rgba('#ffffff', 0.35), { clip: gl });
      // the awning
      const aw = poly([[wx - 24, y - 84], [wx + 24, y - 84], [wx + 28, y - 70], [wx - 28, y - 70]]);
      P.add(aw, '#ffffff', true, { lw: 1.4 });
      for (let k = 0; k < 7; k += 2) P.detail(poly([[wx - 24 + k * 6.9, y - 84], [wx - 24 + (k + 1) * 6.9, y - 84], [wx - 28 + (k + 1) * 8, y - 70], [wx - 28 + k * 8, y - 70]]), PINK[2], { clip: aw });
      for (let k = 0; k < 7; k++) P.add(ell(wx - 24 + k * 8 + 4, y - 70, 4, 2.6, 0), k % 2 ? '#ffffff' : PINK[2], true, { lw: 1 });
      flowerBox(P, wx - 20, y - 32, 40, ['#ffffff', PINK[2], '#fff2a8']);
    }
  }, { out: OUT, lw: 1.9 });
}

// ---------- Market Lane ----------
// A market stall: a counter on posts, a scalloped striped awning, a sign, its own wares (`kind`: 'salon' Lulu's
// mirror, combs, bows and a hair dryer; 'goods' Pip's potions, bread and a compass).
export function stallPiece(id, x, kind, name, stripe, back) {
  const y = groundY(x);
  return piece(`sv:stall:${id}`, [x - 70, y - 150, x + 70, y + 4], (P) => {
    // the back wall of the stall (lattice), the posts
    const bw = rect(x - 48, y - 94, 96, 60);
    P.add(bw, lin(0, y - 94, 0, y - 34, [[0, back[0]], [1, back[1]]]), true, { lw: 1.4 });
    for (let k = 1; k < 8; k++) P.stroke([[x - 48 + k * 12, y - 94], [x - 48 + k * 12, y - 34]], rgba(WOOD[3], 0.25), 1, { clip: bw });
    for (const s of [-1, 1]) P.add(rect(x + s * 50 - 3, y - 104, 6, 104), lin(0, 0, 6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    // the wares
    if (kind === 'salon') {
      const m = ell(x - 20, y - 66, 13, 17);
      P.add(ell(x - 20, y - 66, 16, 20), '#f6d6ff', true, { lw: 1.4 });
      P.add(m, GLASS(x - 20, y - 84, 34), true, { lw: 1 });
      P.detail(poly([[x - 30, y - 58], [x - 22, y - 80], [x - 17, y - 80], [x - 26, y - 56]]), rgba('#ffffff', 0.6), { clip: m });
      for (let k = 0; k < 3; k++) {
        const bx = x + 8 + k * 14;
        heartShape(P, bx, y - 72, 4, [PINK[2], PLUM[1], SKY[2]][k]);
        P.add(rect(bx - 1, y - 68, 2, 8), [PINK[3], PLUM[2], SKY[3]][k], true, { lw: 0.7 });
      }
      // a hair dryer on a hook, a comb
      P.add(poly(cr([[x + 22, y - 58], [x + 34, y - 58], [x + 38, y - 54], [x + 34, y - 50], [x + 22, y - 50]], true, 3)), PINK[1], true, { lw: 1.1 });
      P.add(rect(x + 24, y - 50, 4, 8), PINK[2], true, { lw: 0.9 });
    } else {
      for (let k = 0; k < 5; k++) {
        const bx = x - 40 + k * 16;
        const c = [RED[2], SKY[2], MINT[2], RED[2], PLUM[1]][k];
        const b = poly(cr([[bx - 4, y - 46], [bx - 5, y - 54], [bx - 2, y - 60], [bx - 2, y - 66], [bx + 2, y - 66], [bx + 2, y - 60], [bx + 5, y - 54], [bx + 4, y - 46]], true, 3));
        P.add(b, lin(bx - 5, 0, bx + 5, 0, [[0, mixHex(c, '#ffffff', 0.4)], [1, c]]), true, { lw: 1.1 });
        P.add(rect(bx - 2.4, y - 69, 4.8, 3), WOOD[2], true, { lw: 0.8 });
        P.band(b, [[bx - 2.6, y - 56], [bx - 2.4, y - 49]], 1.2, rgba('#ffffff', 0.7));
      }
      P.add(rect(x - 46, y - 80, 92, 3), WOOD[2], true, { lw: 1 });
      for (let k = 0; k < 4; k++) P.add(ell(x - 30 + k * 20, y - 85, 7, 4.4), lin(0, y - 90, 0, y - 80, [[0, '#ffd890'], [1, '#c88a40']]), true, { lw: 1 });
      // the compass Pip must NOT sell, on a little stand with its tag
      P.add(rect(x + 33, y - 52, 10, 6), WOOD[2], true, { lw: 1 });
      P.add(ell(x + 38, y - 59, 6, 6), lin(0, y - 65, 0, y - 53, [[0, '#fff0b0'], [1, '#d8a030']]), true, { lw: 1.1 });
      P.add(ell(x + 38, y - 59, 4, 4), '#fffaf0', true, { lw: 0.8 });
      // (its needle's live: index.js)
      P.stroke([[x + 43, y - 56], [x + 46, y - 52]], OUT, 0.6);
      P.add(poly([[x + 44, y - 52], [x + 52, y - 50], [x + 51, y - 45], [x + 43, y - 47]]), '#fffaf0', true, { lw: 0.8 });
      for (const s of [-1, 1]) P.stroke([[x + 47.6 - s * 2.4, y - 50], [x + 47.4 + s * 2.4, y - 46.8]], RED[2], 1.4);
    }
    // the counter
    const ct = rect(x - 54, y - 46, 108, 8);
    P.add(ct, lin(0, y - 46, 0, y - 38, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
    const front = rect(x - 50, y - 38, 100, 36);
    P.add(front, lin(x - 54, 0, x + 54, 0, [[0, WOOD[1]], [0.6, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.6 });
    for (let k = 1; k < 8; k++) P.stroke([[x - 50 + k * 12.5, y - 37], [x - 50 + k * 12.5, y - 3]], rgba(WOOD[4], 0.35), 1);
    P.add(rect(x - 54, y - 4, 108, 4), WOOD[3], true, { lw: 1.2 });
    // the awning: stripes, a scalloped hem
    const top = y - 120;
    const aw = poly([[x - 46, top], [x + 46, top], [x + 58, top + 18], [x - 58, top + 18]]);
    P.add(aw, '#ffffff', true, { lw: 1.6 });
    for (let k = 0; k < 8; k += 2) P.detail(poly([[x - 46 + k * 11.5, top], [x - 46 + (k + 1) * 11.5, top], [x - 58 + (k + 1) * 14.5, top + 18], [x - 58 + k * 14.5, top + 18]]), stripe, { clip: aw });
    for (let k = 0; k < 8; k++) P.add(ell(x - 50.75 + k * 14.5, top + 18, 7.25, 4.2), k % 2 ? '#ffffff' : stripe, true, { lw: 1.2 });
    P.band(aw, [[x - 44, top + 2], [x + 44, top + 2]], 2, rgba('#ffffff', 0.6));
    plantedWord(P, name, x, top - 5, 12, { seed: x, board: kind === 'salon' ? ['#fff4fc', '#f8d0ec'] : ['#fffdf2', '#ffeecb'] });
  }, { out: OUT, lw: 1.8 });
}

// ---------- Windmill Square ----------
// The windmill: a tapering tower of cream plaster over a stone foot, ivy climbing it, round windows, an arched door,
// the balcony round it on its brackets (data/maps/sprout.js), a rosy cap. The sails turn live.
export const MILL = { x: PLACES.mill, hubY: SQ - 242, balcony: SQ - 148 };
export function windmillPiece() {
  const { x } = MILL;
  const y = SQ;
  return piece('sv:windmill', [x - 80, y - 290, x + 80, y + 4], (P) => {
    const tower = poly(cr([[x - 50, y], [x - 46, y - 80], [x - 36, y - 210], [x + 36, y - 210], [x + 46, y - 80], [x + 50, y]], true, 3));
    P.add(tower, lin(x - 50, 0, x + 50, 0, [[0, CREAM.hi], [0.4, CREAM.lt], [0.8, CREAM.base], [1, CREAM.sh]]), true, { lw: 2 });
    // the stone foot
    const foot = poly([[x - 50, y], [x - 48, y - 40], [x + 48, y - 40], [x + 50, y]]);
    P.detail(foot, STONE.gap, { clip: tower });
    const r = rng(91);
    for (let row = 0; row < 3; row++) for (let k = -4; k <= 4; k++) {
      const bx = x + k * 13 + (row % 2) * 6;
      const by = y - 38 + row * 13;
      const st = poly(cr([[bx - 5, by], [bx + 5, by], [bx + 6, by + 6], [bx + 5, by + 11], [bx - 5, by + 11], [bx - 6, by + 6]], true, 3));
      P.detail(st, lin(0, by, 0, by + 11, [[0, mixHex(STONE.lt, STONE.hi, r() * 0.6)], [1, STONE.sh]]), { clip: foot });
    }
    P.band(tower, [[x + 30, y - 200], [x + 44, y - 20]], 8, rgba(CREAM.deep, 0.22));
    // timber bands round it
    for (const by of [y - 100, y - 170]) P.add(poly(ribbon([[x - 46 + (y - by) * 0.055, by], [x + 46 - (y - by) * 0.055, by]], () => 3, { caps: false })), WOOD[2], true, { lw: 1.2 });
    windowPane(P, x - 9, y - 196, 18, 18, { arch: true });
    windowPane(P, x - 11, y - 140, 22, 24, { arch: true, box: [PINK[2], '#ffffff'] });
    door(P, x - 15, y - 54, 30, 54, [WOOD[0], WOOD[1], WOOD[2], WOOD[3], WOOD[4]]);
    // ivy up its sunny side
    for (let k = 0; k < 14; k++) {
      const iy = y - 14 - k * 10;
      const ix = x - 40 + k * 0.6 + Math.sin(k * 1.3) * 4;
      P.add(ell(ix, iy, 4, 3, 0.4), GRASS[2 + (k % 2)], true, { lw: 0.9, lc: GRASS[4] });
    }
    // the cap
    const cap = poly(cr([[x - 44, y - 206], [x - 40, y - 236], [x - 14, y - 262], [x + 14, y - 262], [x + 40, y - 236], [x + 44, y - 206]], true, 5));
    P.add(cap, lin(0, y - 262, 0, y - 206, [[0, PINK[1]], [0.6, PINK[2]], [1, PINK[3]]]), true, { lw: 2 });
    for (let k = 1; k < 4; k++) P.stroke(cr([[x - 42 + k * 2, y - 206 - k * 13], [x, y - 210 - k * 15], [x + 42 - k * 2, y - 206 - k * 13]], false, 4), rgba(PINK[4], 0.35), 1.2, { clip: cap });
    P.band(cap, [[x - 36, y - 220], [x - 14, y - 252]], 4, rgba('#ffffff', 0.5));
    P.add(ell(x, y - 266, 5, 5), '#ffd86a', true, { lw: 1.2 });
    // the hub's housing (the sails are drawn live over it)
    P.add(ell(x, MILL.hubY, 13, 13), WOOD[2], true, { lw: 1.6 });
    // the balcony on its brackets
    const by = MILL.balcony;
    for (const bx of [-50, -20, 20, 50]) P.add(poly([[x + bx - 3, by + 4], [x + bx + 3, by + 4], [x + bx + (bx < 0 ? 8 : -8), by + 22]]), WOOD[3], true, { lw: 1.2 });
    P.add(rect(x - 60, by, 120, 6), lin(0, by, 0, by + 6, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
    for (let bx = x - 58; bx <= x + 58; bx += 8) P.add(rect(bx - 1.2, by - 20, 2.4, 20), WOOD[1], true, { lw: 0.9 });
    P.add(rect(x - 60, by - 22, 120, 4), WOOD[1], true, { lw: 1.4 });
  }, { out: OUT, lw: 2 });
}
// The ladder up to the balcony, on the windmill's west side.
export function ladderPiece(id, x, top, bottom) {
  return piece(`sv:ladder:${id}`, [x - 14, top - 4, x + 14, bottom + 2], (P) => {
    for (const s of [-1, 1]) P.add(rect(x + s * 9 - 2, top, 4, bottom - top), lin(0, 0, 4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2 });
    for (let yy = top + 10; yy < bottom - 4; yy += 14) P.add(rect(x - 8, yy, 16, 3), WOOD[1], true, { lw: 1 });
  }, { out: OUT, lw: 1.4 });
}
// The town stove: a round brick oven with a domed top, its fire's arch, a copper pot on it, a wood pile beside.
export function stovePiece(x) {
  const y = groundY(x);
  return piece('sv:stove', [x - 40, y - 86, x + 40, y + 4], (P) => {
    const body = poly(cr([[x - 26, y], [x - 28, y - 30], [x - 20, y - 50], [x, y - 56], [x + 20, y - 50], [x + 28, y - 30], [x + 26, y]], true, 5));
    P.add(body, rad(x - 8, y - 40, 44, [[0, '#ffc8b0'], [0.6, '#e8957a'], [1, '#c06a58']]), true, { lw: 1.8 });
    const r = rng(17);
    for (let row = 0; row < 4; row++) for (let k = -3; k <= 3; k++) {
      const bx = x + k * 9 + (row % 2) * 4;
      const by = y - 12 - row * 11;
      P.stroke([[bx - 3, by], [bx + 3, by]], rgba('#a05040', 0.35 + r() * 0.2), 1, { clip: body });
    }
    P.band(body, [[x - 20, y - 40], [x - 4, y - 52]], 4, rgba('#ffe6d8', 0.6));
    const arch = poly(cr([[x - 11, y], [x - 12, y - 14], [x, y - 24], [x + 12, y - 14], [x + 11, y]], true, 4));
    P.add(arch, lin(0, y - 24, 0, y, [[0, '#5a2a2e'], [1, '#3a1a22']]), true, { lw: 1.4 });
    // the pot (its lid rattles live)
    const pot = poly(cr([[x - 13, y - 52], [x - 14, y - 62], [x + 14, y - 62], [x + 13, y - 52], [x + 8, y - 48], [x - 8, y - 48]], true, 3));
    P.add(pot, lin(x - 14, 0, x + 14, 0, [[0, '#ffcfa0'], [0.5, '#e0904e'], [1, '#a85a2a']]), true, { lw: 1.4 });
    P.add(rect(x - 16, y - 64, 32, 3), '#c87a40', true, { lw: 1 });
    // the wood pile
    for (let k = 0; k < 5; k++) {
      const lx = x + 30 + (k % 3) * 7;
      const ly = y - 4 - Math.floor(k / 3) * 7;
      P.add(ell(lx, ly, 4, 4), lin(0, ly - 4, 0, ly + 4, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1 });
      P.add(ell(lx, ly, 2, 2), WOOD[0], false);
    }
  }, { out: OUT, lw: 1.8 });
}
export function potLidPiece() {
  return piece('sv:potlid', [-17, -8, 17, 2], (P) => {
    P.add(poly(cr([[-15, 0], [-12, -4], [0, -6], [12, -4], [15, 0]], true, 3)), lin(0, -6, 0, 0, [[0, '#ffd8b0'], [1, '#c87a40']]), true, { lw: 1.2 });
    P.add(ell(0, -6.5, 2.6, 1.8), '#a85a2a', true, { lw: 0.9 });
  }, { out: OUT, lw: 1.4 });
}
// The fountain: a round scalloped basin, a stem, a shell bowl, and on top a little stone mochi holding up a sprout
// (Sprout's own). The water is drawn live.
export const FOUNTAIN = { x: 3120 };
export function fountainPiece() {
  const x = FOUNTAIN.x;
  const y = groundY(x);
  return piece('sv:fountain', [x - 70, y - 120, x + 70, y + 4], (P) => {
    const bowl = poly(cr([[x - 60, y - 26], [x + 60, y - 26], [x + 56, y - 6], [x + 48, y], [x - 48, y], [x - 56, y - 6]], true, 3));
    P.add(bowl, lin(x - 60, 0, x + 60, 0, [[0, STONE.hi], [0.4, STONE.lt], [1, STONE.sh]]), true, { lw: 1.8 });
    for (let i = 1; i < 8; i++) {
      const px = lerp(x - 50, x + 50, i / 8);
      P.add(ell(px, y - 14, 4, 6), rgba(STONE.deep, 0.18), false, { clip: bowl });
    }
    const rim = poly(cr([[x - 62, y - 30], [x + 62, y - 30], [x + 64, y - 26], [x + 62, y - 22], [x - 62, y - 22], [x - 64, y - 26]], true, 3));
    P.add(rim, lin(0, y - 30, 0, y - 22, [[0, STONE.hi], [1, STONE.lt]]), true, { lw: 1.6 });
    P.detail(ell(x, y - 28, 56, 2.6), lin(0, y - 31, 0, y - 26, [[0, '#dff4ff'], [1, '#8ccaf0']]));
    const stem = poly(cr([[x - 8, y - 28], [x - 5, y - 46], [x - 9, y - 62], [x + 9, y - 62], [x + 5, y - 46], [x + 8, y - 28]], true, 3));
    P.add(stem, lin(x - 9, 0, x + 9, 0, [[0, STONE.hi], [0.5, STONE.lt], [1, STONE.sh]]), true, { lw: 1.6 });
    const shell = poly(cr([[x - 34, y - 66], [x - 30, y - 58], [x - 14, y - 54], [x + 14, y - 54], [x + 30, y - 58], [x + 34, y - 66]], true, 4));
    P.add(shell, lin(0, y - 66, 0, y - 54, [[0, STONE.lt], [1, STONE.sh]]), true, { lw: 1.6 });
    for (let i = 1; i < 7; i++) P.stroke([[x + (i - 3.5) * 4, y - 55], [x + (i - 3.5) * 9, y - 65]], rgba(STONE.deep, 0.45), 0.9, { clip: shell });
    P.add(ell(x, y - 66, 34, 4), lin(0, y - 70, 0, y - 62, [[0, STONE.hi], [1, STONE.lt]]), true, { lw: 1.4 });
    P.detail(ell(x, y - 66, 29, 2.2), '#a8dcf6');
    // the little stone mochi on top, holding up a sprout
    const my = y - 70;
    const m = poly(cr([[x - 13, my], [x - 14, my - 10], [x - 9, my - 18], [x + 9, my - 18], [x + 14, my - 10], [x + 13, my]], true, 4));
    P.add(m, rad(x - 4, my - 12, 18, [[0, STONE.hi], [0.6, STONE.lt], [1, STONE.sh]]), true, { lw: 1.4 });
    P.stroke(cr([[x - 6, my - 9], [x - 4, my - 7.6], [x - 2, my - 9]], false, 3), STONE.deep, 1);
    P.stroke(cr([[x + 2, my - 9], [x + 4, my - 7.6], [x + 6, my - 9]], false, 3), STONE.deep, 1);
    P.detail(ell(x - 7, my - 5.4, 2, 1.1), rgba(PINK[3], 0.45));
    P.detail(ell(x + 7, my - 5.4, 2, 1.1), rgba(PINK[3], 0.45));
    P.stroke(cr([[x, my - 18], [x + 1, my - 26], [x, my - 32]], false, 3), GRASS[3], 1.8);
    P.add(ell(x - 5, my - 32, 5, 2.6, -0.4), GRASS[2], true, { lw: 1 });
    P.add(ell(x + 5, my - 33, 5, 2.6, 0.4), GRASS[1], true, { lw: 1 });
    // flowers round its foot
    for (let k = 0; k < 10; k++) flower(P, x - 58 + k * 13, y - 1, 2, [PINK[2], '#ffffff', '#fff2a8'][k % 3]);
  }, { out: OUT, lw: 1.8 });
}
// The workshed: a blue-roofed open shed on posts, tools on pegs on its back wall, a lantern, crates (the craft bench
// stands in it, drawn live).
export function workshedPiece(x) {
  const y = groundY(x);
  return piece('sv:workshed', [x - 88, y - 140, x + 88, y + 4], (P) => {
    const back = rect(x - 58, y - 96, 116, 96);
    P.add(back, lin(0, y - 96, 0, y, [[0, '#f6e6cc'], [1, '#dcc09c']]), true, { lw: 1.6 });
    for (let k = 1; k < 10; k++) P.stroke([[x - 58 + k * 11.6, y - 95], [x - 58 + k * 11.6, y - 1]], rgba(WOOD[3], 0.25), 1, { clip: back });
    // the tools on their pegs
    P.add(rect(x - 46, y - 82, 92, 3), WOOD[3], true, { lw: 1 });
    const tool = (tx, kind) => {
      P.stroke([[tx, y - 80], [tx, y - 54]], WOOD[3], 2.4);
      if (kind === 0) P.add(poly([[tx - 7, y - 56], [tx + 7, y - 56], [tx + 5, y - 50], [tx - 5, y - 50]]), '#c8d4e0', true, { lw: 1 });
      if (kind === 1) P.add(poly(cr([[tx - 3, y - 80], [tx + 8, y - 82], [tx + 10, y - 76], [tx - 3, y - 74]], true, 3)), '#b8c4d4', true, { lw: 1 });
      if (kind === 2) P.add(poly([[tx - 4, y - 58], [tx + 4, y - 58], [tx + 6, y - 46], [tx - 6, y - 46]]), '#d8e2ee', true, { lw: 1 });
    };
    tool(x - 36, 1);
    tool(x - 22, 0);
    tool(x - 8, 2);
    P.add(ell(x + 22, y - 70, 9, 9), 'rgba(0,0,0,0)', true, { lw: 2.2, lc: '#c8a060' });
    P.add(ell(x + 38, y - 66, 7, 9), '#e6d2a8', true, { lw: 1.2 });
    // the posts and the roof
    for (const s of [-1, 1]) P.add(rect(x + s * 62 - 3, y - 104, 6, 104), lin(0, 0, 6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    roof(P, x - 70, x + 70, y - 100, y - 132, SKY);
    plantedWord(P, 'WORKSHOP', x, y - 112, 9.6, { seed: 8, board: ['#f4fbff', '#c8e8ff'] });
    // crates
    for (const [cx, cy] of [[x + 44, y], [x + 54, y - 14]]) {
      const c = rect(cx - 10, cy - 14, 20, 14);
      P.add(c, lin(0, cy - 14, 0, cy, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.2 });
      P.stroke([[cx - 9, cy - 13], [cx + 9, cy - 1]], rgba(WOOD[4], 0.5), 1);
    }
  }, { out: OUT, lw: 1.8 });
}
// Malvina's tower: a crooked plum tower with a too-tall pointy hat of a roof, a star on top, round windows with
// curtains, a heavy door, a "KEEP OUT!" sign (with a smaller "please" under it), and spiky potted plants.
export function villainTowerPiece(x) {
  const y = groundY(x);
  return piece('sv:villaintower', [x - 70, y - 220, x + 76, y + 12], (P) => {
    const t = poly(cr([[x - 26, y], [x - 24, y - 60], [x - 20, y - 130], [x + 18, y - 128], [x + 24, y - 60], [x + 28, y]], true, 4));
    P.add(t, lin(x - 26, 0, x + 28, 0, [[0, PLUM[0]], [0.4, PLUM[1]], [1, PLUM[2]]]), true, { lw: 2 });
    for (let k = 1; k < 9; k++) P.stroke([[x - 24, y - k * 15], [x + 24, y - k * 15 + 1.5]], rgba(PLUM[4], 0.25), 1, { clip: t });
    P.band(t, [[x + 18, y - 120], [x + 22, y - 10]], 6, rgba(PLUM[4], 0.25));
    windowPane(P, x - 8, y - 108, 16, 18, { arch: true, frame: [PLUM[0], PLUM[3], PLUM[4], PLUM[4], PLUM[4]] });
    P.add(poly([[x - 8, y - 104], [x - 3, y - 104], [x - 6, y - 91], [x - 8, y - 91]]), RED[2], false);
    door(P, x - 11, y - 44, 22, 41, [PLUM[1], PLUM[2], PLUM[3], PLUM[4], PLUM[4]], { knob: '#c8ff6a' });
    // the hat of a roof, bent at its tip
    const hat = poly(cr([[x - 36, y - 126], [x - 22, y - 150], [x - 8, y - 190], [x + 4, y - 206], [x + 18, y - 198], [x + 8, y - 186], [x + 22, y - 150], [x + 36, y - 126]], true, 4));
    P.add(hat, lin(0, y - 206, 0, y - 126, [[0, PLUM[2]], [1, PLUM[4]]]), true, { lw: 2 });
    P.add(poly(ribbon([[x - 34, y - 130], [x + 34, y - 130]], () => 4, { caps: false })), '#ffd86a', true, { lw: 1.2 });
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
    P.stroke([[x + 30, y], [x + 30, y - 56]], WOOD[3], 3);
    const sg = poly([[x + 14, y - 72], [x + 66, y - 74], [x + 64, y - 54], [x + 16, y - 52]]);
    P.add(sg, '#f6ecd8', true, { lw: 1.4 });
    vineWord(P, 'KEEP OUT!', x + 40, y - 62, 6, { c: THORN, thorns: true, seed: 6 });
    vineWord(P, 'PLEASE', x + 45, y - 55.4, 4, { c: THORN, thorns: true, seed: 7 });
    // spiky potted plants by the door
    // (one pot between the door and the sign post, on the square's flat floor: the first two stood past the square's
    // edge and hung in the air over the ramp)
    for (const px of [x + 20]) {
      P.add(poly([[px - 6, y], [px - 7, y - 10], [px + 7, y - 10], [px + 6, y]]), '#8a6aa8', true, { lw: 1.2 });
      for (const a of [-0.6, -0.2, 0.2, 0.6]) P.add(poly([[px - 2 + a * 4, y - 10], [px + a * 18, y - 30 + Math.abs(a) * 8], [px + 2 + a * 4, y - 10]]), '#6aa87a', true, { lw: 1 });
    }
  }, { out: OUT, lw: 1.9 });
}
// Posy's party board: a cheerful noticeboard on two legs, posters and a party flyer pinned on it, bunting along its
// top, balloons tied to one leg.
export function boardPiece(x) {
  const y = groundY(x);
  return piece('sv:board', [x - 50, y - 150, x + 56, y + 4], (P) => {
    for (const s of [-1, 1]) P.add(rect(x + s * 34 - 3, y - 92, 6, 92), lin(0, 0, 6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    const b = rect(x - 40, y - 96, 80, 54);
    P.add(b, lin(0, y - 96, 0, y - 42, [[0, '#f6dcb8'], [1, '#e2bc92']]), true, { lw: 1.6 });
    P.add(rect(x - 44, y - 100, 88, 6), PINK[2], true, { lw: 1.4 });
    const r = rng(23);
    for (const [px, py, w, h, c] of [[x - 34, y - 88, 22, 28, '#fffaf2'], [x - 8, y - 90, 26, 20, PINK[0]], [x + 20, y - 86, 16, 22, '#fff6c8'], [x - 6, y - 66, 20, 18, SKY[0]]]) {
      const pp = poly([[px, py], [px + w, py + (r() - 0.5) * 2], [px + w, py + h], [px, py + h]]);
      P.add(pp, c, true, { lw: 1 });
      P.add(ell(px + w / 2, py + 2, 1.6, 1.6), RED[2], false);
      for (let k = 1; k < 4; k++) P.stroke([[px + 3, py + (h * k) / 4], [px + w - 3, py + (h * k) / 4]], rgba(OUT, 0.25), 0.8);
    }
    heartShape(P, x + 5, y - 80, 4, PINK[2]);
    // bunting
    const bt = [];
    for (let i = 0; i <= 10; i++) bt.push([lerp(x - 44, x + 44, i / 10), y - 100 + Math.sin((i / 10) * Math.PI) * 6]);
    for (let i = 0; i < 10; i++) {
      const [fx, fy] = bt[i];
      P.add(poly([[fx + 1, fy], [fx + 8, fy], [fx + 4.5, fy + 8]]), [PINK[2], '#fff2a8', MINT[2], SKY[2], PLUM[1]][i % 5], true, { lw: 0.9 });
    }
    // (its balloons bob live, index.js: tied to the leg here)
    P.add(ell(x + 37, y - 60, 2, 1.4), PINK[3], true, { lw: 0.8 });
    // (its name up on the header, over the bunting, where no one standing in front of it covers it)
    P.stroke([[x - 12, y - 119], [x - 12, y - 104]], WOOD[3], 1);
    P.stroke([[x + 12, y - 119], [x + 12, y - 104]], WOOD[3], 1);
    plantedWord(P, 'PARTY', x, y - 120, 11, { seed: 9, board: ['#fff6fb', '#ffd4e6'] });
  }, { out: OUT, lw: 1.8 });
}

// ---------- Archers' Range ----------
// Kestrel's archery lodge: a log cabin with a mossy green roof, a target emblem over the door, a quiver and a bow
// hanging by it.
export function lodgePiece(x) {
  const y = groundY(x);
  return piece('sv:lodge', [x - 112, y - 166, x + 112, y + 4], (P) => {
    const w = rect(x - 70, y - 86, 140, 86);
    P.add(w, WOOD[1], true, { lw: 1.8 });
    for (let k = 0; k < 8; k++) {
      const ly = y - 86 + k * 10.75;
      const lg = rect(x - 72, ly, 144, 10);
      P.detail(lg, lin(0, ly, 0, ly + 10, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), { clip: w });
      P.add(ell(x - 70, ly + 5, 5, 5), lin(0, ly, 0, ly + 10, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1 });
      P.add(ell(x + 70, ly + 5, 5, 5), lin(0, ly, 0, ly + 10, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1 });
    }
    windowPane(P, x - 52, y - 66, 24, 24, { shutters: MINT, box: ['#ffffff', '#fff2a8'] });
    windowPane(P, x + 28, y - 66, 24, 24, { shutters: MINT, box: [PINK[2], '#ffffff'] });
    door(P, x - 13, y - 48, 26, 45, MINT);
    roof(P, x - 82, x + 82, y - 86, y - 136, MINT, { round: 0.1 });
    // the target emblem over the door
    const tx = x;
    const ty = y - 104;
    for (const [rr, c] of [[11, '#ffffff'], [8, RED[2]], [5, '#ffffff'], [2.4, RED[3]]]) P.add(ell(tx, ty, rr, rr), c, true, { lw: 1 });
    P.stroke([[tx + 14, ty - 8], [tx + 2, ty]], WOOD[4], 1.6);
    P.add(poly([[tx + 14, ty - 8], [tx + 19, ty - 13], [tx + 16, ty - 6]]), PINK[2], true, { lw: 0.8 });
    // a bow and a quiver by the door
    P.stroke(cr([[x + 22, y - 44], [x + 28, y - 26], [x + 22, y - 8]], false, 4), WOOD[3], 2.4);
    P.stroke([[x + 22, y - 44], [x + 22, y - 8]], '#fff6e0', 0.8);
    plantedWord(P, 'KESTREL', x, y - 142, 11, { seed: 10, board: ['#f8fff0', '#d4f4c8'] });
  }, { out: OUT, lw: 1.9 });
}
// The watchtower: four timber legs with cross braces, the deck (data/maps/sprout.js), a
// little peaked roof with a pennant, a lantern.
export const TOWER = { x: PLACES.tower, deck: groundY(PLACES.tower) - 160 };
export function watchtowerPiece() {
  const { x, deck } = TOWER;
  const y = groundY(x);
  return piece('sv:watchtower', [x - 76, deck - 116, x + 76, y + 4], (P) => {
    for (const s of [-1, 1]) {
      P.add(poly([[x + s * 46 - 3, y], [x + s * 36 - 3, deck], [x + s * 36 + 3, deck], [x + s * 46 + 3, y]]), lin(0, 0, 1, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
    }
    for (let k = 0; k < 3; k++) {
      const y0 = lerp(y, deck, k / 3);
      const y1 = lerp(y, deck, (k + 1) / 3);
      const wx0 = lerp(46, 36, k / 3);
      const wx1 = lerp(46, 36, (k + 1) / 3);
      P.stroke([[x - wx0, y0 - 4], [x + wx1, y1 + 6]], WOOD[2], 3.2);
      P.stroke([[x + wx0, y0 - 4], [x - wx1, y1 + 6]], WOOD[3], 3.2);
      P.add(rect(x - wx1 - 2, y1 + 2, wx1 * 2 + 4, 4), WOOD[2], true, { lw: 1 });
    }
    P.add(rect(x - 46, deck, 92, 7), lin(0, deck, 0, deck + 7, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
    for (let bx = x - 44; bx <= x + 44; bx += 8) P.add(rect(bx - 1.2, deck - 20, 2.4, 20), WOOD[1], true, { lw: 0.9 });
    P.add(rect(x - 46, deck - 22, 92, 4), WOOD[1], true, { lw: 1.4 });
    for (const s of [-1, 1]) P.add(rect(x + s * 40 - 2, deck - 66, 4, 46), WOOD[2], true, { lw: 1.2 });
    roof(P, x - 48, x + 48, deck - 64, deck - 96, MINT, { round: 0.05 });
    P.stroke([[x, deck - 96], [x, deck - 116]], WOOD[4], 1.6);
  }, { out: OUT, lw: 1.8 });
}
// An archery target on its easel.
export function targetPiece() {
  return piece('sv:target', [-22, -60, 22, 2], (P) => {
    P.stroke([[-12, 0], [-4, -40]], WOOD[3], 3);
    P.stroke([[12, 0], [4, -40]], WOOD[3], 3);
    P.stroke([[0, 0], [0, -30]], WOOD[4], 2.4);
    const hay = ell(0, -34, 17, 17);
    P.add(hay, rad(-4, -38, 20, [[0, '#fff0b0'], [1, '#e2b050']]), true, { lw: 1.6 });
    for (const [rr, c] of [[13, '#ffffff'], [10, RED[2]], [6.5, '#ffffff'], [3.4, RED[3]]]) P.add(ell(0, -34, rr, rr), c, true, { lw: 1 });
  }, { out: OUT, lw: 1.6 });
}
// The bow rack at the shooting line, a hay bale, the range's pennant poles.
export function rangeBitsPiece(x0, x1) {
  return piece('sv:rangebits', [x0 - 30, groundY(x0) - 130, x1 + 50, groundY(x0) + 4], (P) => {
    // the bow rack
    const bx = x0;
    const y = groundY(x0);
    P.add(rect(bx - 24, y - 40, 48, 5), WOOD[1], true, { lw: 1.2 });
    P.add(rect(bx - 24, y - 16, 48, 4), WOOD[1], true, { lw: 1.2 });
    for (const s of [-1, 1]) P.add(rect(bx + s * 22 - 2, y - 44, 4, 44), WOOD[2], true, { lw: 1.2 });
    for (let k = 0; k < 4; k++) {
      const kx = bx - 15 + k * 10;
      P.stroke(cr([[kx, y - 46], [kx + 5, y - 28], [kx, y - 8]], false, 4), WOOD[3], 2.2);
      P.stroke([[kx, y - 46], [kx, y - 8]], '#fff6e0', 0.7);
    }
    // the hay bale at the far end
    const hx = x1;
    const hay = poly(cr([[hx - 26, y], [hx - 27, y - 22], [hx - 22, y - 28], [hx + 22, y - 28], [hx + 27, y - 22], [hx + 26, y]], true, 3));
    P.add(hay, lin(0, y - 28, 0, y, [[0, THATCH[0]], [1, THATCH[2]]]), true, { lw: 1.6 });
    for (let k = 0; k < 10; k++) P.stroke([[hx - 22 + k * 4.6, y - 26], [hx - 21 + k * 4.6, y - 2]], rgba(THATCH[4], 0.35), 0.9, { clip: hay });
    P.stroke([[hx - 26, y - 10], [hx + 26, y - 10]], WOOD[3], 1.4);
    // the range's pennant pole (its pennant, and the watchtower's, hang live: index.js drawPennant)
    P.stroke([[(x0 + x1) / 2 + 10, y], [(x0 + x1) / 2 + 10, y - 110]], WOOD[4], 3.6);
    P.stroke([[(x0 + x1) / 2 + 10, y], [(x0 + x1) / 2 + 10, y - 110]], WOOD[2], 1.8);
  }, { out: OUT, lw: 1.8 });
}
// The meadow gate at the east end: a rose trellis arch over the road out to Petal Meadow.
export function trellisPiece(x) {
  const y = groundY(x);
  return piece('sv:trellis', [x - 72, y - 162, x + 72, y + 4], (P) => {
    for (const s of [-1, 1]) {
      const px = x + s * 44;
      P.add(rect(px - 5, y - 100, 10, 100), lin(0, 0, 10, 0, [[0, '#ffffff'], [1, '#e6dccf']]), true, { lw: 1.4 });
      for (let k = 1; k < 8; k++) P.stroke([[px - 4, y - k * 12], [px + 4, y - k * 12 - 6]], rgba(WOOD[3], 0.35), 1);
    }
    const arch = poly(ribbon(cr([[x - 44, y - 100], [x - 30, y - 124], [x, y - 132], [x + 30, y - 124], [x + 44, y - 100]], false, 6), () => 6, { caps: false }));
    P.add(arch, '#fffaf2', true, { lw: 1.4 });
    const r = rng(31);
    for (let i = 0; i < 26; i++) {
      const u = r();
      const side = r() < 0.5 ? -1 : 1;
      const onArch = r() < 0.55;
      const fx = onArch ? x + Math.cos(Math.PI * u) * 42 : x + side * 44 + (r() - 0.5) * 10;
      const fy = onArch ? y - 100 - Math.sin(Math.PI * u) * 30 : y - 20 - r() * 80;
      P.add(ell(fx + 2, fy + 2, 3.4, 2.6), GRASS[2], true, { lw: 0.8, lc: GRASS[4] });
      P.add(ell(fx, fy, 3, 2.8), [PINK[2], PINK[1], '#ffffff', PINK[3]][i % 4], true, { lw: 0.8 });
    }
    plantedWord(P, 'PETAL MEADOW', x, y - 139, 8, { seed: 11, board: ['#fff6fb', '#ffd4e6'] });
  }, { out: OUT, lw: 1.8 });
}
// A street lamp: a slim curled post, a lantern with a soft cap.
export function lampPiece() {
  return piece('sv:lamp', [-14, -82, 14, 2], (P) => {
    P.add(rect(-2, -66, 4, 66), lin(-2, 0, 2, 0, [[0, PLUM[1]], [1, PLUM[3]]]), true, { lw: 1.2 });
    P.add(rect(-5, -6, 10, 6), PLUM[2], true, { lw: 1.2 });
    P.stroke(cr([[2, -40], [8, -44], [6, -50]], false, 3), PLUM[2], 1.6);
    const lan = poly(cr([[-6, -66], [-7, -76], [7, -76], [6, -66]], true, 2));
    P.add(lan, rad(0, -71, 8, [[0, '#fffbe6'], [1, '#ffd890']]), true, { lw: 1.2 });
    P.add(poly(cr([[-9, -76], [0, -84], [9, -76]], true, 3)), PLUM[2], true, { lw: 1.2 });
    P.add(rect(-7, -67, 14, 2.4), PLUM[2], true, { lw: 0.9 });
  }, { out: OUT, lw: 1.4 });
}
// An empty Mochi cushion on a doorstep (the Mochi blew away on festival night).
export function cushionPiece(c) {
  return piece(`sv:cushion:${c}`, [-15, -10, 15, 2], (P) => {
    const col = [PINK, MINT, SKY, PLUM][c % 4];
    const cu = poly(cr([[-13, 0], [-14, -5], [-8, -9], [8, -9], [14, -5], [13, 0]], true, 4));
    P.add(cu, lin(0, -9, 0, 0, [[0, col[0]], [1, col[2]]]), true, { lw: 1.2 });
    P.add(ell(0, -6, 5, 1.8), rgba(col[3], 0.4), false);
    for (const s of [-1, 1]) P.add(ell(s * 13, -2, 2, 2), '#ffd86a', true, { lw: 0.7 });
  }, { out: OUT, lw: 1.3 });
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
    P.add(rect(-14, -40, 9, 4), '#5a4a5e', true, { lw: 1 });
    heartShape(P, 10, -38, 3, PINK[2]);
    // the brass collar the globe sits in
    const collar = poly(cr([[-20, -50], [-16, -57], [16, -57], [20, -50]], false, 3).concat([[20, -48], [-20, -48]]));
    P.add(collar, lin(0, -57, 0, -48, [[0, '#fff0b0'], [0.5, '#e8b850'], [1, '#b8842a']]), true, { lw: 1.4 });
    // the crank's housing on its right
    P.add(ell(23, -34, 6, 6), lin(0, -40, 0, -28, [[0, '#fff0b0'], [1, '#c8942e']]), true, { lw: 1.3 });
    // the cap over the globe and its sprout
    const cap = poly(cr([[-12, -95], [-8, -101], [8, -101], [12, -95]], false, 3).concat([[12, -93], [-12, -93]]));
    P.add(cap, lin(0, -101, 0, -93, [[0, PINK[1]], [1, PINK[3]]]), true, { lw: 1.4 });
    P.stroke(cr([[0, -101], [1, -108], [0, -114]], false, 3), GRASS[3], 2);
    P.add(ell(-6, -114, 6, 3, -0.4), lin(0, -117, 0, -111, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.1 });
    P.add(ell(6, -116, 6, 3, 0.4), lin(0, -119, 0, -113, [[0, GRASS[0]], [1, GRASS[2]]]), true, { lw: 1.1 });
  }, { out: OUT, lw: 1.8 });
}
// The globe's glass rim and back (the capsules and the glass's shine are drawn live between them).
export function gachaGlassPiece() {
  const { y, r } = GLOBE;
  return piece('sv:gacha:glass', [-r - 3, y - r - 3, r + 3, y + r + 3], (P) => {
    P.add(ell(0, y, r, r), rad(-6, y - 8, r * 1.3, [[0, 'rgba(240,250,255,0.55)'], [1, 'rgba(190,220,240,0.45)']]), true, { lw: 1.8 });
  }, { out: OUT, lw: 1.8 });
}
// The crank's handle (rotated live round its hub).
export function crankPiece() {
  return piece('sv:gacha:crank', [-3, -3, 14, 12], (P) => {
    P.add(poly(ribbon([[0, 0], [10, 0]], () => 1.6, {})), '#c8942e', true, { lw: 1 });
    P.add(ell(10, 4, 2.6, 4), PINK[2], true, { lw: 1 });
  }, { out: OUT, lw: 1.2 });
}
// Sprout's craft bench, in the workshop: a stout bench of honey wood, a vise at one end, planks and curls of shavings,
// a saw and a mallet laid on it, and a little anvil block at the other end (its sparks are live).
export const ANVIL_AT = [24, -42];
export function benchPiece() {
  return piece('sv:bench', [-46, -60, 46, 4], (P) => {
    for (const lx of [-36, 30]) P.add(rect(lx, -30, 7, 30), lin(lx, 0, lx + 7, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    P.add(rect(-38, -12, 74, 4), WOOD[2], true, { lw: 1.2 });
    const top = rect(-44, -36, 88, 8);
    P.add(top, lin(0, -36, 0, -28, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
    P.band(top, [[-42, -35], [42, -35]], 1.2, rgba('#ffffff', 0.7));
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
  }, { out: OUT, lw: 1.6 });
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
  }, { out: OUT, lw: 1.7 });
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
  }, { out: OUT, lw: 1.6 });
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
  }, { out: OUT, lw: 1.7 });
};
