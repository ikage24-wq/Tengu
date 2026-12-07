// The Tanuki Tea Terraces' pieces (index.js places them where layout.js says), every one drawn new for the mountain
// (the player, 2026-12-06: "never reuse props and drawings for now, always create new hd ones"). Hot at the Top
// (2026-12-07): a tea mountain whose summit hut, the Grand Kettle's giant teapot, boils over forever and pours down a
// chain of pools, the tea cooling as it falls: hot, warm, cool, and iced at the bottom. The pieces: the mountain's
// face (tiles of it: red tea-field earth under rows of round tea hedges following the slope, wet rock behind each
// fall, the Crystal Cave's lilac mountain at the east edge), the ground and the iced pond's basin, the terraces (the
// tea rows' stone-walled steps, the pools' stone basins, the summit), the tea hedges on the rows, the teapot hut and
// its lid, Sencha's iced tea stall, the temperature signs, the stone lanterns, the bendy straw, the ice cubes and the
// lemon slice, the bamboo ladders, the kettle lid, the doors and the row lanterns. Each is painted once (bossart/kit.js
// pieces), at the softer standard: thin soft outlines in each thing's own tone (never near-black), no blob rows,
// small detail without outlines. Local y 0 is the floor line; whatever stands on a floor runs on below it so the
// painter can plant it. The light: a high morning sun in the east, so tops and east faces hold a warm rim, west faces
// a cool green shade.
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, piece, cr } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { HUT, STALL, RISER, RIM_OUT, groundY } from './layout.js';

// the mountain's own colours, light to deep: tea leaf and hedge greens, the red tea-field earth, cream granite,
// young bamboo, cedar, the hut's glazed indigo, copper, paper, the Crystal Cave's lilac rock
export const LEAF = ['#f2f9d8', '#cfe8a2', '#9acb72', '#66a25a', '#467c4e'];
export const HEDGE = ['#e6f4c0', '#b6da86', '#82bb62', '#5a9452', '#3e6c46'];
export const SOIL = ['#f6dcc4', '#dfae88', '#bb8262', '#93604c', '#6c4640'];
export const STONE = ['#fffaf0', '#f2e6d0', '#dccaac', '#b6a286', '#887660'];
export const BAMBOO = ['#f6fadc', '#dcecaa', '#b2ce7a', '#82a65c', '#5a804e'];
export const WOOD = ['#fbe8d6', '#e6c49e', '#c09470', '#926a52', '#684c46'];
export const GLAZE = ['#e8eeff', '#aabaf2', '#7688ce', '#54629e', '#3c4678'];
export const COPPER = ['#ffe8d0', '#f4b888', '#d8865a', '#a85e44', '#7a4438'];
export const PAPER = ['#fffdf6', '#fff4e4', '#f2dcc8', '#cdb4a8'];
export const LILAC = ['#f4f0ff', '#dcd2f4', '#b8aae0', '#8e80c0', '#665a96'];
export const CRYSTAL = ['#ffffff', '#d8f6ff', '#9ee2f6', '#6ab8e0'];
// the tea itself, by how hot it is: deep amber at the top, gold, pale gold-green, pale iced green at the bottom
export const TEA = {
  hot: ['#ffd4a0', '#ec9a58', '#cc6a3a', '#98472e'],
  warm: ['#fff0c0', '#f4c870', '#dc9e4a', '#a8703a'],
  cool: ['#fbf8d4', '#e8e0a0', '#c8c27a', '#94945c'],
  iced: ['#f8fff0', '#e0f0c8', '#bcdca4', '#86b484'],
};
export const RIM = '#fff8dc';
const SHADE = '#4e7a6a';
const F = () => (lettersReady() ? 'f' : 'n');
const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const sideLit = (x0, x1, R, a = 1, b = 3) => lin(x0, 0, x1, 0, [[0, R[b]], [0.45, R[a + 1]], [1, R[a]]]);
const vgrad = (y0, y1, R, a = 1, b = 3) => lin(0, y0, 0, y1, [[0, R[a]], [1, R[b]]]);
// a short stable hash of a long key (the layout's)
export const hashOf = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};

// A small leaf at (x, y) pointing along `a`, no outline.
function leaf(P, x, y, s, a, col, o = {}) {
  const c = Math.cos(a);
  const n = Math.sin(a);
  const pt = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
  P.detail(curve([pt(0, 0), pt(0.5, -0.55), pt(1.1, -0.32), pt(1.55, 0), pt(1.1, 0.32), pt(0.5, 0.55)]), col, o);
}
// A grass tuft of soft blades from (x, y).
function tuft(P, x, y, h, r, col, o = {}) {
  for (let k = 0; k < 4; k++) {
    const dx = (k - 1.5) * 2.3;
    const lean = (k - 1.5) * 0.32 + (r() - 0.5) * 0.3;
    P.stroke([[x + dx, y + 1], [x + dx + lean * h * 0.4, y - h * 0.6], [x + dx + lean * h, y - h * (0.85 + r() * 0.3)]], col, 1.25, o);
  }
}
// A trimmed tea hedge's top edge from x0 to x1 along `yAt` (its floor line), `h` tall: smooth and rounded the way a
// picked row is, a gentle swell along it (never a row of bumps), each row its own rhythm.
function hedgeEdge(x0, x1, yAt, h, seed, step = 10) {
  const top = [];
  const n = Math.max(2, Math.ceil((x1 - x0) / step));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const end = Math.min(1, (x - x0) / 14, (x1 - x) / 14);
    const swell = 1.4 * Math.sin(x * 0.071 + seed) + 0.9 * Math.sin(x * 0.19 + seed * 2.3);
    top.push([x, yAt(x) - (h + swell) * (0.35 + 0.65 * Math.sqrt(Math.max(0, end)))]);
  }
  return top;
}
// One hedge (a trimmed row of tea) from x0 to x1 along `yAt`: its rounded crown lit from above, the leaf mass shading
// down into the dark gap under it, a few leaf glints and white tea flowers. `c` its greens [light, crown, body, deep].
function hedge(P, x0, x1, yAt, h, seed, c, o = {}) {
  const top = hedgeEdge(x0, x1, yAt, h, seed);
  const foot = top.map(([x]) => [x, yAt(x) + 3]).reverse();
  const body = soft([...top, ...foot], 3);
  const clip = o.clip ? [body, o.clip] : body;
  P.add(body, c[2], o.line ?? false, { lw: 0.9, lc: c[4] ?? c[3], ...(o.clip ? { clip: o.clip, lineClip: o.clip } : {}) });
  // the crown's light: a broad soft band under the top edge, a bright thin one right along it
  const crown = top.map(([x, y]) => [x, y + h * 0.32]);
  P.band(clip, crown, h * 0.55, rgba(c[1], 0.9), { blur: 1.2, n: 2 });
  P.band(clip, top.map(([x, y]) => [x, y + 1.6]), 1.8, rgba(c[0], 0.85), { n: 2 });
  // the shade gathering at its foot
  P.band(clip, top.map(([x]) => [x, yAt(x) + 1]), h * 0.5, rgba(c[3], 0.75), { blur: 1.6, n: 2 });
  // leaf glints and the odd white tea flower
  const r = rng(Math.round(seed * 1000) + Math.round(x0));
  for (let x = x0 + 8 + r() * 20; x < x1 - 8; x += 26 + r() * 34) {
    const y = yAt(x) - h * (0.55 + r() * 0.25);
    leaf(P, x, y, 2.4, -0.4 + r() * 0.8, rgba(c[0], 0.7), { clip });
    if (o.flowers && r() < o.flowers) teaFlower(P, x + 8 + r() * 6, yAt(x) - h * (0.35 + r() * 0.3), 2.2, clip);
  }
}
// A tea flower: five round white petals, a gold heart.
function teaFlower(P, x, y, s, clip) {
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU - Math.PI / 2;
    P.detail(ell(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.6, s * 0.55, s * 0.55), '#fffdf4', { clip });
  }
  P.detail(ell(x, y, s * 0.4, s * 0.4), '#ffd860', { clip });
}
// the face's tea greens, three of them so the rows aren't all one: [light, crown, body, deep]
const ROWC = [
  ['#dcf0a4', '#a2d070', '#7ab45e', '#4a7e4e'],
  ['#e6f4ac', '#acd676', '#82ba62', '#4e8450'],
  ['#d2eaa0', '#96c86c', '#70ac5a', '#46784c'],
];
const GAP = ['#5e9258', '#467a4e'];

// ---------- the mountain's face ----------
// The face is painted in square tiles (only those in view are ever painted): `L` the layout (its silhouette, floors,
// falls, the cave), the tile at (tx, ty), TILE on a side.
export const TILE = 520;
// The mountain's outline as one closed shape (the summit's top, down the west side, along the foot, up the east), its
// banks between floors bulging out like a hill's shoulders.
export function silPath(L, bottom) {
  const side = (pts) => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (i && i % 2 === 0 && pts[i - 1]) {
        // (the bank from the last riser's foot down to this rim, an easing curve)
        const [ax, ay] = out[out.length - 1];
        for (let k = 1; k < 10; k++) {
          const u = k / 10;
          out.push([ax + (x - ax) * (1 - (1 - u) ** 1.25), ay + (y - ay) * u]);
        }
      }
      out.push([x, y]);
    }
    return out;
  };
  const W = side(L.SIL.west);
  const E = side(L.SIL.east);
  return { west: W, east: E, shape: poly([...W, [W[W.length - 1][0], bottom], [E[E.length - 1][0], bottom], ...[...E].reverse()]) };
}
// The Crystal Cave's mountain at the east edge: lilac rock rising past the cave road's floor into a peak off the map,
// crystal veins glinting in it.
export function cavePath(L) {
  const c = L.CAVE;
  if (!c) return null;
  const x = c.x;
  const y = c.y;
  return [[x - 260, y + 30], [x - 210, y - 40], [x - 150, y - 150], [x - 70, y - 250], [x + 20, y - 330], [x + 140, y - 400], [x + 260, y - 430], [x + 260, y + 400], [x - 260, y + 400]];
}
// The rows of tea run along the mountain the way contour lines do: level in its middle, dipping a little toward its
// sides, so it reads round.
const SAG = 34;
// [x, y, rx, ry, colour, alpha] soft patches of sun and shade across the face
const FIELDS = (() => {
  const r = rng(5);
  const out = [];
  for (let y = 300; y < 2100; y += 170) for (let x = r() * 200; x < 2700; x += 260 + r() * 260) out.push([x, y + (r() - 0.5) * 80, 120 + r() * 140, 60 + r() * 60, r() < 0.55 ? '#fff4b0' : '#1e4a30', 0.1 + r() * 0.08]);
  return out;
})();
const rowCurve = (L) => {
  const cx = L.SUMMIT ? (L.SUMMIT.x0 + L.SUMMIT.x1) / 2 : L.WIDTH / 2;
  const half = Math.max(cx, L.WIDTH - cx);
  return (x, y) => y + SAG * ((x - cx) / half) ** 2;
};
// The gorge each fall has cut down the mountain: a channel of mossy boulders either side of the wet rock it runs down,
// so the cascade has its own rocky bed between the tea fields. Each { x, top, bottom, half } and its wobbly sides.
const GORGE = 104;
export function gorgesOf(L) {
  return L.FALLS.map((f) => ({ x: f.x + (f.kind === 'pour' ? 6 : 0), top: f.kind === 'pour' ? f.top + 150 : f.top + RISER - 10, bottom: f.bottom + 4, half: f.kind === 'pour' ? GORGE * 0.8 : GORGE }));
}
const gorgeSide = (g, y, s) => g.x + s * (g.half + 12 * Math.sin(y * 0.021 + g.x * 0.3 + (s > 0 ? 2 : 0)) + 7 * Math.sin(y * 0.057 + g.x));
function gorgeShape(g) {
  const W = [];
  const E = [];
  for (let y = g.top; y <= g.bottom; y += 12) {
    const u = Math.min(1, (y - g.top) / 60);
    const pinch = 0.35 + 0.65 * Math.sqrt(u);
    W.push([g.x + (gorgeSide(g, y, -1) - g.x) * pinch, y]);
    E.push([g.x + (gorgeSide(g, y, 1) - g.x) * pinch, y]);
  }
  return { W, E, shape: curve([[g.x, g.top - 16], ...E, [g.x, g.bottom + 10], ...W.reverse()]) };
}
export const inGorge = (gs, x, y) => gs.some((g) => y > g.top - 14 && y < g.bottom + 8 && x > gorgeSide(g, y, -1) - 4 && x < gorgeSide(g, y, 1) + 4 && (y > g.top + 40 || Math.abs(x - g.x) < (g.half + 10) * (0.4 + 0.6 * Math.sqrt(Math.max(0, (y - g.top + 14) / 60)))));
function paintGorge(P, g, clip) {
  const { W, E, shape } = gorgeShape(g);
  const both = [shape, clip];
  const r = rng(Math.round(g.x * 3 + g.top));
  P.detail(shape, lin(g.x - g.half, 0, g.x + g.half, 0, [[0, '#6c7a68'], [0.5, '#8e9a86'], [1, '#7e8c78']]), { clip });
  // boulders stacked down both sides, lit on top, moss on some, a fern now and then
  for (let y = g.top + 6; y < g.bottom + 10; y += 26 + r() * 10) {
    for (let x = g.x - g.half - 10 + r() * 16; x < g.x + g.half + 10; x += 30 + r() * 18) {
      if (Math.abs(x - g.x) < 30) continue;
      const s = 12 + r() * 9;
      const pts = [];
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU;
        pts.push([x + Math.cos(a) * s * (0.85 + r() * 0.3), y + Math.sin(a) * s * 0.72 * (0.85 + r() * 0.3)]);
      }
      const b = curve(pts);
      const t = r();
      P.detail(b, lin(x, y - s, x + s * 0.4, y + s, [[0, mixHex(STONE[1], '#b8c4ae', 0.35 + t * 0.2)], [1, mixHex(STONE[3], '#6e7c6a', 0.4)]]), { clip: both });
      P.band(both, [[x - s * 0.7, y + s * 0.62], [x + s * 0.7, y + s * 0.62]], 3.2, rgba('#3a4a3c', 0.35), { blur: 1.2 });
      P.band([b, clip], [[x - s * 0.55, y - s * 0.42], [x + s * 0.4, y - s * 0.5]], 1.6, rgba(RIM, 0.7));
      if (r() < 0.4) P.detail(curve([[x - s * 0.8, y - s * 0.2], [x - s * 0.3, y - s * 0.78], [x + s * 0.5, y - s * 0.7], [x + s * 0.85, y - s * 0.1], [x, y - s * 0.4]]), r() < 0.5 ? LEAF[2] : LEAF[3], { clip: both });
      if (r() < 0.14) fern(P, x + (r() - 0.5) * s, y - s * 0.5, 8 + r() * 5, x < g.x ? -1 : 1, both);
    }
  }
  // the rows of tea overhang its edges a little: a soft shade along each side
  P.band(both, W, 10, rgba('#2a3a2e', 0.3), { blur: 4, n: 2 });
  P.band(both, E, 10, rgba('#2a3a2e', 0.22), { blur: 4, n: 2 });
}
// A fern sprig: a curved stem with soft paired leaflets, leaning out (`s` -1 west, 1 east).
function fern(P, x, y, l, s, clip) {
  const pts = [];
  for (let k = 0; k <= 6; k++) {
    const u = k / 6;
    pts.push([x + s * u * l * 0.9, y - Math.sin(u * 1.6) * l * 0.9]);
  }
  P.stroke(pts, LEAF[3], 1.2, { clip });
  for (let k = 1; k < 6; k++) {
    const [px, py] = pts[k];
    const sz = (1 - k / 7) * 3.4 + 1;
    for (const side of [-1, 1]) P.detail(ell(px + side * 1.2, py + side * sz * 0.6, sz, sz * 0.45, side * 0.7 - s * 0.3), k % 2 ? LEAF[2] : LEAF[3], { clip });
  }
}
export function facePiece(L, tx, ty, bottom) {
  const key = `tt:face2:${(L.HASH ??= hashOf(L.key))}:${tx}:${ty}:${bottom}`;
  const x0 = tx * TILE;
  const y0 = ty * TILE;
  return piece(key, [x0, y0, x0 + TILE, y0 + TILE], (P) => {
    const S = silPath(L, bottom);
    const cave = cavePath(L);
    const rowY = rowCurve(L);
    // the Crystal Cave's mountain behind: lilac rock in big soft facets, lit on its east, crystals in it
    if (cave && x0 + TILE > cave[0][0] - 40 && y0 < L.CAVE.y + 120) {
      const cp = curve(cave);
      const cx = L.CAVE.x;
      const cy = L.CAVE.y;
      P.add(cp, lin(cx - 260, 0, cx + 200, 0, [[0, LILAC[3]], [0.5, LILAC[2]], [1, LILAC[1]]]), true, { lw: 1.4, lc: LILAC[4] });
      // facets: a few broad planes, the ones facing west in shade, the ones facing up lit
      for (const [pts, c] of [
        [[[cx - 150, cy - 150], [cx - 70, cy - 250], [cx - 40, cy - 120], [cx - 120, cy - 40]], rgba(LILAC[4], 0.22)],
        [[[cx + 20, cy - 330], [cx + 140, cy - 400], [cx + 120, cy - 250], [cx + 40, cy - 200]], rgba(LILAC[0], 0.3)],
        [[[cx - 40, cy - 120], [cx + 40, cy - 200], [cx + 120, cy - 120], [cx + 30, cy - 60]], rgba(LILAC[1], 0.35)],
        [[[cx + 120, cy - 250], [cx + 260, cy - 300], [cx + 260, cy - 120], [cx + 120, cy - 120]], rgba(LILAC[4], 0.14)],
      ]) P.detail(soft(pts, 16), c, { clip: cp, blur: 2 });
      for (const [dx, dy, s] of CAVE_CRYSTALS) crystal(P, cx + dx, cy + dy, s, cp);
    }
    // the tea mountain: the dark green of the gaps between its rows
    const clip = S.shape;
    P.add(S.shape, lin(0, L.SIL.top, 0, L.GY, [[0, GAP[0]], [1, GAP[1]]]), false);
    // the gorge each fall runs down, and the wet rock right behind the fall: dark and glossy
    const gs = gorgesOf(L);
    for (const g of gs) if (g.x + g.half + 40 > x0 && g.x - g.half - 40 < x0 + TILE && g.bottom > y0 - 20 && g.top < y0 + TILE + 20) paintGorge(P, g, clip);
    for (const f of L.FALLS.filter((q) => q.x + 60 > x0 && q.x - 60 < x0 + TILE && q.bottom > y0 && q.top < y0 + TILE)) {
      const fx = f.x + (f.kind === 'pour' ? 6 : 0);
      const streak = curve([[fx - 22, f.top + 6], [fx - 27, (f.top + f.bottom) / 2], [fx - 21, f.bottom + 4], [fx + 21, f.bottom + 4], [fx + 27, (f.top + f.bottom) / 2], [fx + 22, f.top + 6]]);
      P.detail(streak, lin(fx - 28, 0, fx + 28, 0, [[0, '#46564c'], [0.5, '#64746a'], [1, '#4e5e54']]), { clip, blur: 1.5 });
      P.band([streak, clip], [[fx + 12, f.top + 10], [fx + 14, f.bottom]], 3, rgba('#e8f4e8', 0.25), { blur: 1 });
    }
    const isWet = (x, y) => inGorge(gs, x, y);
    // the rows of tea, one under the next, parting round the falls and the paths
    const PITCH = 25;
    const first = Math.ceil((Math.max(y0 - 30, L.SIL.top + 18) - 10) / PITCH) * PITCH + 10;
    const xa = x0 - 30;
    const xb = x0 + TILE + 30;
    for (let y = first; y < Math.min(y0 + TILE + 40, L.GY + 30); y += PITCH) {
      const k = Math.round(y / PITCH);
      const c = ROWC[((k % 3) + 3) % 3];
      const yAt = (x) => rowY(x, y);
      // runs between the falls and paths
      let s = xa;
      for (let x = xa; x <= xb + 4; x += 4) {
        const stop = x >= xb || isWet(x, yAt(x) - 6);
        if (!stop) continue;
        if (x - s > 24) hedge(P, s, x, yAt, 20 + ((k * 7) % 3), k * 1.7, c, { clip, flowers: 0.05 });
        s = x + 4;
      }
    }
    // whole fields a little sunnier or shadier than the next, so the rows aren't one even weave
    for (const [px, py, rx, ry, c, a] of FIELDS) {
      if (px + rx < x0 || px - rx > x0 + TILE || py + ry < y0 || py - ry > y0 + TILE) continue;
      P.detail(ell(px, py, rx, ry), rgba(c, a), { clip, blur: 30 });
    }
    // the shade under each terrace: its riser throws a soft shadow on the rows below it
    for (const f of [L.SUMMIT, ...L.POOLS, ...L.ROWS].filter(Boolean)) {
      if (f.x1 + 40 < x0 || f.x0 - 40 > x0 + TILE || f.y + RISER > y0 + TILE + 20 || f.y + RISER + 40 < y0) continue;
      P.band(clip, [[f.x0 - 20, f.y + RISER + 8], [f.x1 + 20, f.y + RISER + 8]], 22, rgba('#24402e', 0.4), { blur: 7 });
    }
    // the light: a warm rim along the mountain's sunny east outline, a cool shade down its west
    P.band(clip, S.east, 12, rgba(RIM, 0.3), { blur: 4 });
    P.band(clip, S.west, 18, rgba('#24402e', 0.25), { blur: 5 });
    P.stroke(S.west, '#3a6446', 1.5, {});
    P.stroke(S.east, '#3a6446', 1.5, {});
  });
}
// A rock bedded in the earth, its top lit.
function rock(P, x, y, s, r, clip) {
  const pts = [[x - s, y + s * 0.3], [x - s * 0.8, y - s * 0.4], [x - s * 0.2, y - s * 0.7], [x + s * 0.6, y - s * 0.5], [x + s, y + s * 0.2], [x + s * 0.6, y + s * 0.55], [x - s * 0.5, y + s * 0.55]];
  const pc = curve(pts.map(([px, py]) => [px + (r() - 0.5) * 3, py + (r() - 0.5) * 2]));
  P.add(pc, lin(x - s, y - s, x + s, y + s, [[0, STONE[1]], [1, STONE[3]]]), true, { clip, lineClip: clip, lw: 1, lc: STONE[4] });
  P.band([pc, clip], [[x - s * 0.6, y - s * 0.4], [x + s * 0.5, y - s * 0.35]], 2, rgba(RIM, 0.6));
}
// A crystal cluster: three or four soft-ended prisms, pale blue, a white glint.
// the crystals on the cave's rock round its mouth (from the cave's floor middle; size), and round its arch: the life
// layer glints them
export const CAVE_CRYSTALS = [[-120, -110, 1], [-30, -230, 1.3], [60, -170, 0.9], [150, -330, 1.2], [-200, -20, 0.8], [200, -60, 1]];
export const ARCH_CRYSTALS = [[-58, -45.6, 0.6], [56, -53.2, 0.7], [-15.6, -90, 0.55]];
function crystal(P, x, y, s, clip) {
  for (const [a, h, w] of [[-0.4, 22, 6], [0.05, 30, 7], [0.45, 20, 5.5], [0.8, 13, 4.5]]) {
    const c = Math.cos(a - Math.PI / 2);
    const n = Math.sin(a - Math.PI / 2);
    const px = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
    const pc = soft([px(0, -w), px(h * 0.82, -w * 0.9), px(h, 0), px(h * 0.82, w * 0.9), px(0, w)], 2.4);
    P.add(pc, lin(x - 8 * s, y, x + 8 * s, y, [[0, CRYSTAL[2]], [0.5, CRYSTAL[1]], [1, CRYSTAL[3]]]), true, { clip, lineClip: clip, lw: 0.8, lc: LILAC[4] });
    P.band([pc, clip], [px(2, -w * 0.3), px(h * 0.78, -w * 0.3)], 1.4, rgba(CRYSTAL[0], 0.85));
  }
}

// ---------- the ground and the iced pond's basin ----------
// The floor from x0 to x1 of the map, down to `bottom`: the earth under the turf in soft strata, a turf lip with grass
// along it, the pond's banks of cream pebbles sloping into its bed.
export function groundPiece(L, x0, x1, bottom) {
  const key = `tt:ground:${(L.HASH ??= hashOf(L.key))}:${x0}:${x1}:${bottom}`;
  return piece(key, [x0 - 8, L.GY - 30, x1 + 8, bottom + 2], (P) => {
    const r = rng(x0 + 17);
    const at = (x) => groundY(L, x);
    const xs = [x0 - 6];
    for (const [px] of L.TERRAIN) if (px > x0 - 6 && px < x1 + 6) xs.push(px);
    xs.push(x1 + 6);
    const line = xs.map((x) => [x, at(x)]);
    const land = poly([...line, [x1 + 6, bottom], [x0 - 6, bottom]]);
    // the iced pond's far bank, seen through its water: cool damp earth, a few pebbles bedded in it
    const PB = L.POND;
    // (this strip's own stretch: the pond's things straddling two strips are drawn half by each, the same in both)
    const strip = poly([[x0 - 6, L.GY - 40], [x1 + 6, L.GY - 40], [x1 + 6, bottom], [x0 - 6, bottom]]);
    if (PB && PB.x1 > x0 - 40 && PB.x0 < x1 + 40) {
      const wall = soft([[PB.x0 - 4, L.GY - 3], [PB.x1 + 4, L.GY - 3], [PB.x1 + 4, PB.bed + 6], [PB.x0 - 4, PB.bed + 6]], 4);
      P.add(wall, lin(0, L.GY - 3, 0, PB.bed, [[0, mixHex(SOIL[3], TEA.iced[3], 0.45)], [1, mixHex(SOIL[4], TEA.iced[3], 0.3)]]), false, { clip: strip });
      // (the pond's own draw, the same in every strip it falls in: where two strips meet, their pebbles line up)
      const pr = rng(Math.round(PB.x0) * 7 + 3);
      for (let x = PB.x0 + 6 + pr() * 10; x < PB.x1 - 6; x += 18 + pr() * 26) P.detail(ell(x, L.GY + 8 + pr() * 18, 3 + pr() * 3, 2 + pr() * 1.5), rgba(STONE[2], 0.55), { clip: [wall, strip] });
      P.band([wall, strip], [[PB.x0, L.GY - 1], [PB.x1, L.GY - 1]], 4, rgba(LEAF[3], 0.5), { blur: 1 });
    }
    P.add(land, lin(0, L.GY, 0, bottom, [[0, SOIL[2]], [1, SOIL[3]]]), false);
    // soft strata following the surface
    for (const d of [20, 46, 80, 120]) {
      const band = [];
      for (let x = x0 - 40; x <= x1 + 40; x += 24) band.push([x, at(x) + d + Math.sin(x * 0.013 + d) * 4]);
      P.band(land, band, 6, rgba(d % 40 ? SOIL[1] : SOIL[3], 0.28), { blur: 3 });
    }
    // stones bedded in the earth
    for (let x = x0 + 14 + r() * 60; x < x1 - 14; x += 70 + r() * 120) {
      const y = at(x) + 30 + r() * 60;
      if (y > bottom - 10) continue;
      rock(P, x, y, 7 + r() * 6, r, land);
    }
    // the pond's banks: cream pebbles down its slopes and along its bed
    const P0 = L.POND;
    if (P0 && P0.x1 > x0 - 40 && P0.x0 < x1 + 40) {
      const pr = rng(Math.round(P0.x0) * 11 + 5);
      for (let x = P0.x0 - 14; x < P0.x1 + 14; x += 9 + pr() * 8) {
        const y = at(x) + 2 + pr() * 3;
        const s = 4 + pr() * 4;
        P.add(ell(x, y, s, s * 0.6), lin(0, y - s, 0, y + s, [[0, STONE[1]], [1, STONE[3]]]), true, { clip: land, lineClip: land, lw: 0.8, lc: STONE[4] });
      }
    }
    // the turf lip along the dry floor, its grass leaning over the edge
    const dry = (x) => !(P0 && x > P0.x0 - 8 && x < P0.x1 + 8);
    const turf = [];
    for (let x = x0 - 6; x <= x1 + 6; x += 6) turf.push([x, at(x) + 3]);
    for (const seg of runsOf(turf, ([x]) => dry(x))) {
      P.band(land, seg, 8, LEAF[2], {});
      P.band(land, seg.map(([x, y]) => [x, y - 2]), 3, rgba(LEAF[1], 0.9), {});
      P.band(land, seg.map(([x, y]) => [x, y + 4]), 3, rgba(LEAF[4], 0.4), { blur: 1 });
    }
    for (let x = x0 + r() * 10; x < x1; x += 7 + r() * 10) if (dry(x)) tuft(P, x, at(x) + 1, 5 + r() * 5, r, r() < 0.5 ? LEAF[3] : LEAF[2]);
  });
}
// The bed heaped round the straw's foot where it's pushed in (drawn on the map over the straw's cut, in the bed's own
// earth with its cream pebbles half sunk in it: no outline of its own, it is the bed. The player 2026-12-07, the
// straw's flat end sitting on the pebbles: "not merged").
export function strawFootPiece(L, bottom) {
  const { x } = L.STRAW;
  const at = (u) => groundY(L, u);
  const y = at(x);
  return piece(`tt:strawfoot:${(L.HASH ??= hashOf(L.key))}:${bottom}`, [x - 26, y - 8, x + 26, y + 12], (P) => {
    const mound = curve([[x - 20, at(x - 20) + 2.5], [x - 10, y - 1.2], [x - 2, y - 3.6], [x + 6, y - 2.8], [x + 13, y - 0.6], [x + 20, at(x + 20) + 2.5], [x + 18, y + 9], [x - 18, y + 9]]);
    P.add(mound, lin(0, L.GY, 0, bottom, [[0, SOIL[2]], [1, SOIL[3]]]), false);
    for (const [px, py, s] of [[x - 9, y + 0.2, 4.4], [x + 8, y + 0.8, 3.6], [x - 1, y + 2.2, 2.8]]) {
      P.add(ell(px, py, s, s * 0.6), lin(0, py - s, 0, py + s, [[0, STONE[1]], [1, STONE[3]]]), true, { clip: mound, lineClip: mound, lw: 0.8, lc: STONE[4] });
    }
  });
}
function runsOf(pts, ok) {
  const out = [];
  let cur = [];
  for (const p of pts) {
    if (ok(p)) cur.push(p);
    else if (cur.length) {
      if (cur.length > 1) out.push(cur);
      cur = [];
    }
  }
  if (cur.length > 1) out.push(cur);
  return out;
}
// The iced pond's water (its surface at 0, local x from its west end, `w` wide, its bed `bed` below the surface): pale
// iced jade, deeper toward its middle, the sky's light on it. Drawn over the bed, under whoever wades.
export function pondPiece(w, bed, bankL, bankR) {
  return piece(`tt:pond2:${w}:${bed}:${bankL}:${bankR}`, [-4, -8, w + 4, bed + 8], (P) => {
    const water = curve([[0, 0], [w * 0.5, 0], [w, 0], [w - bankR * 0.35, bed * 0.55], [w - bankR, bed + 2], [w * 0.5, bed + 3], [bankL, bed + 2], [bankL * 0.35, bed * 0.55]]);
    P.detail(water, lin(0, 0, 0, bed, [[0, rgba(TEA.iced[1], 0.6)], [0.35, rgba(TEA.iced[2], 0.72)], [1, rgba(TEA.iced[3], 0.9)]]));
    // a cold blue in its depths toward the middle
    P.detail(ell(w * 0.5, bed * 0.85, w * 0.42, bed * 0.5), rgba('#8cc4d0', 0.25), { clip: water, blur: 6 });
    // the sky's light along the surface, and long soft streaks below it
    P.band(water, [[2, 1.2], [w - 2, 1.2]], 2.4, rgba('#ffffff', 0.85));
    P.band(water, [[2, 4], [w - 2, 4]], 4, rgba(TEA.iced[0], 0.35), { blur: 1.5 });
    for (const [u, v, l] of [[0.12, 10, 0.1], [0.38, 15, 0.16], [0.66, 9, 0.12], [0.86, 13, 0.06]]) P.band(water, [[w * u, v], [w * (u + l), v + 1]], 1.6, rgba(TEA.iced[0], 0.55), { blur: 0.8 });
  });
}

// ---------- the terraces ----------
// A floor's stone riser under its line, from x0 to x1 (local), RISER deep: cream granite courses, varied stones,
// their tops lit, moss in a few joints; rounded ends that tuck into the mountain.
function riser(P, r, x0, x1, deep = RISER) {
  const wall = soft([[x0, -1], [x1, -1], [x1 - 4, deep * 0.6], [x1 - 14, deep], [x0 + 14, deep], [x0 + 4, deep * 0.6]], 10);
  P.add(wall, lin(0, 0, 0, deep, [[0, STONE[2]], [1, STONE[3]]]), true, { lw: 1.2, lc: STONE[4] });
  let y = 4;
  while (y < deep - 6) {
    const rh = Math.min(deep - y, 13 + r() * 7);
    let x = x0 - r() * 30;
    while (x < x1) {
      const sw = 22 + r() * 30;
      const j = () => (r() - 0.5) * 2.4;
      const st = soft([[x + 1.4 + j(), y + 1.2 + j()], [x + sw * 0.5, y + 0.6 + j()], [x + sw - 1.4 + j(), y + 1.6 + j()], [x + sw - 1 + j(), y + rh - 1.4 + j()], [x + sw * 0.5, y + rh - 0.6 + j()], [x + 1 + j(), y + rh - 1.8 + j()]], Math.min(5, rh * 0.32));
      const t = r();
      const c0 = t < 0.35 ? STONE[1] : t < 0.85 ? mixHex(STONE[1], STONE[2], 0.55) : mixHex(STONE[2], SOIL[2], 0.3);
      P.detail(st, lin(x, y, x + sw * 0.3, y + rh, [[0, c0], [1, mixHex(STONE[3], STONE[2], 0.45)]]), { clip: wall, stroke: rgba(STONE[4], 0.5), slw: 0.9 });
      P.band(wall, [[x + 4, y + 2.6], [x + sw - 4, y + 2.4]], 1.4, rgba(RIM, 0.55));
      if (r() < 0.16) P.detail(curve([[x + sw * 0.2, y + rh - 1], [x + sw * 0.5, y + rh - 3.4], [x + sw * 0.8, y + rh - 1], [x + sw * 0.5, y + rh + 2]]), LEAF[2], { clip: wall });
      x += sw;
    }
    y += rh;
  }
  // its shade under the floor's lip and the light on its east end
  P.band(wall, [[x0, 3], [x1, 3]], 6, rgba(STONE[4], 0.25), { blur: 2 });
  P.band(wall, [[x1 - 6, 4], [x1 - 8, deep - 8]], 6, rgba(RIM, 0.3), { blur: 2 });
  return wall;
}
// A turf lip along a floor line from x0 to x1: grass leaning over the riser's top, a few tufts.
function turfLip(P, r, x0, x1, clip) {
  const lip = soft([[x0 - 2, -4], [x1 + 2, -4], [x1 + 2, 5], [x0 - 2, 5]], 4);
  P.add(lip, lin(0, -4, 0, 5, [[0, LEAF[1]], [0.5, LEAF[2]], [1, LEAF[3]]]), true, { lw: 1, lc: LEAF[4], ...(clip ? { clip } : {}) });
  P.band(lip, [[x0 + 2, -2.5], [x1 - 2, -2.5]], 1.6, rgba(LEAF[0], 0.8));
  for (let x = x0 + 4 + r() * 6; x < x1 - 4; x += 6 + r() * 8) P.stroke([[x, 4], [x + (r() - 0.5) * 3, 8 + r() * 4]], rgba(LEAF[3], 0.9), 1.2);
  for (let x = x0 + 6 + r() * 20; x < x1 - 6; x += 22 + r() * 30) tuft(P, x, -2, 4 + r() * 4, r, r() < 0.5 ? LEAF[3] : LEAF[2]);
}
// A tea-row terrace `w` long (local x 0..w), its outer end `side` (-1 west, 1 east) rounding into the mountain: the
// turf lip, the stone riser under it.
export function rowsPiece(w, side) {
  return piece(`tt:rows:${w}:${side}`, [-RIM_OUT - 6, -12, w + RIM_OUT + 6, RISER + 6], (P) => {
    const r = rng(w * 3 + (side > 0 ? 7 : 1));
    const a = side < 0 ? -RIM_OUT : -8;
    const b = side > 0 ? w + RIM_OUT : w + 8;
    riser(P, r, a, b);
    turfLip(P, r, a, b);
  }, { out: STONE[4], lw: 1.2 });
}
// The summit, `w` across: the turf lip, a deep riser of big stones, its two ends rounding into the peak.
export function summitPiece(w) {
  return piece(`tt:summit:${w}`, [-RIM_OUT - 6, -12, w + RIM_OUT + 6, RISER + 6], (P) => {
    const r = rng(w + 5);
    riser(P, r, -RIM_OUT, w + RIM_OUT);
    turfLip(P, r, -RIM_OUT, w + RIM_OUT);
  }, { out: STONE[4], lw: 1.2 });
}
// A pool terrace `w` long, its pool from b0 to b1 (local), spilling at `spill`, its tea `temp`: the stone basin's
// back rim behind the water, the tea brimming level with the floor line, a thin stone lip in front of it, the dry
// rims either end with their turf, the notch its tea spills through and the wet streak down the riser under it.
// (a pool's tea: its surface `surf` above the floor line, its body down to `lip` below it, over the riser's top, so
// it reads as a pool you wade in; the back rim's stones rise to `back`)
export const POOL = { back: -26, surf: -13, lip: 1 };
export function poolPiece(w, b0, b1, spill, temp) {
  return piece(`tt:pool2:${w}:${b0}:${b1}:${spill}:${temp}`, [-RIM_OUT - 6, -34, w + RIM_OUT + 6, RISER + 6], (P) => {
    const r = rng(w + b0 * 3);
    const T = TEA[temp];
    const wall = riser(P, r, -RIM_OUT * 0.6, w + RIM_OUT * 0.6);
    // the back rim: a course of rounded stones behind the pool, rising out of the tea
    for (let x = b0 - 4; x < b1 + 4;) {
      const sw = 20 + r() * 22;
      const hh = POOL.back + (r() - 0.5) * 4;
      const st = soft([[x, hh + 3], [x + sw * 0.5, hh - 1], [x + sw, hh + 3], [x + sw, POOL.surf + 4], [x, POOL.surf + 4]], 6);
      P.add(st, lin(0, hh - 2, 0, POOL.surf + 4, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
      P.band(st, [[x + 4, hh + 1.5], [x + sw - 4, hh + 1.5]], 1.6, rgba(RIM, 0.75));
      if (r() < 0.3) P.detail(curve([[x + sw * 0.2, hh + 2], [x + sw * 0.5, hh - 0.6], [x + sw * 0.8, hh + 2], [x + sw * 0.5, hh + 4.5]]), LEAF[2], { clip: st });
      x += sw + 1;
    }
    // the tea, brimming: clear at its top (the back stones show through it a little), deeper below, a bright
    // line of sky along its surface; a wet dark stain where it laps the stones
    const tea = soft([[b0, POOL.surf], [b1, POOL.surf], [b1, POOL.lip + 2], [b0, POOL.lip + 2]], 4);
    P.detail(soft([[b0, POOL.surf - 2.5], [b1, POOL.surf - 2.5], [b1, POOL.surf + 1], [b0, POOL.surf + 1]], 2), rgba(STONE[4], 0.45));
    P.add(tea, lin(0, POOL.surf, 0, POOL.lip + 2, [[0, rgba(T[1], 0.55)], [0.45, rgba(T[1], 0.5)], [1, rgba(T[2], 0.3)]]), false);
    // its skin: the sky's light along the surface, broken here and there by a ripple; soft light streaks under it
    for (let x = b0 + 2; x < b1 - 2;) {
      const l = 30 + r() * 90;
      const e = Math.min(b1 - 2, x + l);
      P.band(tea, [[x, POOL.surf + 1.6], [e, POOL.surf + 1.6]], 2.6, rgba(mixHex(T[0], '#ffffff', 0.5), 0.9));
      x = e + 4 + r() * 8;
    }
    for (let x = b0 + 20 + r() * 30; x < b1 - 20; x += 40 + r() * 60) P.band(tea, [[x, POOL.surf + 6 + r() * 4], [x + 10 + r() * 18, POOL.surf + 6 + r() * 4]], 1.2, rgba('#ffffff', 0.4));
    // its ends: a rounded stone either side holding it in
    for (const [x, s] of [[b0, -1], [b1, 1]]) {
      const st = soft([[x - 9, POOL.lip + 3], [x - 10, POOL.surf - 2], [x - 4, POOL.surf - 8], [x + 4, POOL.surf - 8], [x + 10, POOL.surf - 2], [x + 9, POOL.lip + 3]], 6);
      P.add(st, sideLit(x - 10, x + 10, STONE), true, { lw: 0.9, lc: STONE[4] });
      P.band(st, [[x - 5, POOL.surf - 6], [x + 5, POOL.surf - 6]], 1.4, rgba(RIM, 0.7));
      void s;
    }
    // where it spills: a smooth worn dip in the riser's top edge, the riser below stained with tea
    if (spill > b0 && spill < b1) {
      P.detail(curve([[spill - 12, POOL.lip + 1], [spill + 12, POOL.lip + 1], [spill + 9, RISER - 4], [spill - 9, RISER - 4]]), lin(0, 0, 0, RISER, [[0, rgba(T[3], 0.55)], [1, rgba(T[3], 0.12)]]), { clip: wall, blur: 1.5 });
    }
    // the dry rims at either end: turf over the riser
    turfLip(P, r, -RIM_OUT * 0.6, b0 - 10);
    turfLip(P, r, b1 + 10, w + RIM_OUT * 0.6);
  }, { out: STONE[4], lw: 1.2 });
}
// A row of tea hedges along a floor, `len` long (local 0..len), planted.
export function hedgePiece(len, seed) {
  return piece(`tt:hedge2:${len}:${seed}`, [-4, -34, len + 4, 12], (P) => {
    const c = ROWC[seed % 3];
    hedge(P, 0, len, () => 0, 23, seed * 2.1, [...c, mixHex(c[3], '#24402e', 0.3)], { line: true, flowers: 0.18 });
  }, { out: '#3a6446', lw: 0.9 });
}

// ---------- the teapot hut ----------
const H_TOP = 214;
// The Grand Kettle's hut (its foot's middle at 0,0, planted): a giant teapot of indigo glaze, round and a bit squat,
// a white band round its shoulder with a painted plum branch, its arched cedar door with a noren, a round window, a
// loop handle of bamboo-wrapped glaze on its west side and a long curving spout on its east, boiling over: the tea
// runs out of its tip. (Its lid is a piece of its own: it lifts when he snores.)
export function hutPiece() {
  const { half } = HUT;
  return piece(`tt:hut3:${F()}`, [-half - 12, -H_TOP, HUT.spout[0] + 20, 14], (P) => {
    const H = -HUT.lid;
    const body = curve([[-half * 0.62, 10], [-half * 0.98, -H * 0.18], [-half * 1.02, -H * 0.55], [-half * 0.86, -H * 0.86], [-half * 0.52, -H * 1.02], [0, -H * 1.05], [half * 0.52, -H * 1.02], [half * 0.86, -H * 0.86], [half * 1.02, -H * 0.55], [half * 0.98, -H * 0.18], [half * 0.62, 10]]);
    // the handle: a big loop on the west side, wrapped in bamboo cane
    // the handle: a bamboo arch over the lid, from ear to ear (the old iron kettles' way)
    const arch = [[-half * 0.76, -H * 0.86], [-half * 0.8, -H * 1.14], [-half * 0.5, -H * 1.42], [0, -H * 1.5], [half * 0.5, -H * 1.42], [half * 0.8, -H * 1.14], [half * 0.76, -H * 0.86]];
    const bail = poly(ribbonOf(arch, () => 9));
    P.add(bail, lin(0, -H * 1.62, 0, -H * 0.9, [[0, BAMBOO[1]], [0.5, BAMBOO[2]], [1, BAMBOO[3]]]), true, { lw: 1.2, lc: BAMBOO[4] });
    const ac = cr(arch, false, 10);
    P.band(bail, ac.map(([x, y]) => [x, y - 2.6]), 2, rgba(BAMBOO[0], 0.85));
    for (let i = 6; i < ac.length - 4; i += 9) {
      const a0 = ac[i - 1];
      const a1 = ac[i + 1];
      const n = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) + Math.PI / 2;
      const [x, y] = ac[i];
      P.stroke([[x - Math.cos(n) * 5.4, y - Math.sin(n) * 5.4], [x + Math.cos(n) * 5.4, y + Math.sin(n) * 5.4]], BAMBOO[4], 1.6, { clip: bail });
    }
    // its ears: little glaze loops on the shoulder the arch is tied into, with cord
    for (const sx of [-1, 1]) {
      const ex = sx * half * 0.76;
      const ey = -H * 0.86;
      P.add(ell(ex, ey + 2, 8, 7), lin(0, ey - 6, 0, ey + 9, [[0, GLAZE[2]], [1, GLAZE[4]]]), true, { lw: 1.1, lc: GLAZE[4] });
      P.detail(ell(ex, ey + 2, 3.4, 3), GLAZE[4]);
      for (const k of [-3, 0, 3]) P.stroke([[ex - 4, ey - 5 + k], [ex + 4, ey - 3 + k]], '#e8c888', 1.4);
    }
    // the spout: out of the east side low, curving up and out to its tip
    const sp = [[half * 0.78, -H * 0.28], [half * 1.15, -H * 0.27], [half * 1.39, -H * 0.4], [HUT.spout[0] - 11, HUT.spout[1] + 16], HUT.spout];
    const spout = poly(ribbonOf(sp, (u) => lerp(34, 13, Math.sqrt(u))));
    P.add(spout, lin(half * 0.8, 0, HUT.spout[0], 0, [[0, GLAZE[3]], [0.6, GLAZE[2]], [1, GLAZE[3]]]), true, { lw: 1.4, lc: GLAZE[4] });
    P.band(spout, sp.map(([x, y]) => [x, y - 6]), 2.4, rgba(GLAZE[0], 0.55));
    // its tip: a lip, wet with tea
    P.add(ell(HUT.spout[0], HUT.spout[1], 8, 4.4, -0.5), lin(0, HUT.spout[1] - 4, 0, HUT.spout[1] + 4, [[0, GLAZE[1]], [1, GLAZE[3]]]), true, { lw: 1.2, lc: GLAZE[4] });
    P.detail(ell(HUT.spout[0], HUT.spout[1] + 0.5, 5.2, 2.4, -0.5), TEA.hot[2]);
    // the body
    P.add(body, lin(-half, 0, half, 0, [[0, GLAZE[4]], [0.35, GLAZE[3]], [0.75, GLAZE[2]], [1, GLAZE[3]]]), true, { lw: 1.6, lc: GLAZE[4] });
    P.detail(ell(half * 0.38, -H * 0.72, half * 0.34, H * 0.16, -0.3), rgba(GLAZE[0], 0.38), { clip: body, blur: 3 });
    P.detail(ell(half * 0.5, -H * 0.8, half * 0.1, H * 0.05, -0.3), rgba('#ffffff', 0.5), { clip: body, blur: 1 });
    P.band(body, [[-half * 0.98, -H * 0.4], [-half * 0.9, -H * 0.1], [-half * 0.6, 4]], 16, rgba(GLAZE[4], 0.4), { blur: 5 });
    // the white band round its shoulder, a plum branch painted on it
    const bandY = -H * 0.86;
    const band = curve([[-half * 0.9, bandY + 4], [0, bandY - 2], [half * 0.9, bandY + 4], [half * 0.98, bandY + 20], [0, bandY + 14], [-half * 0.98, bandY + 20]]);
    P.detail(band, lin(0, bandY, 0, bandY + 20, [[0, '#f8f6ff'], [1, '#d8dcf4']]), { clip: body });
    P.stroke([[-half * 0.6, bandY + 12], [-half * 0.3, bandY + 6], [0, bandY + 9], [half * 0.32, bandY + 5]], rgba('#6a5a7a', 0.7), 1.4, { clip: body });
    for (const [bx, by] of [[-half * 0.42, bandY + 7], [-half * 0.1, bandY + 7], [half * 0.22, bandY + 6], [half * 0.48, bandY + 9]]) blossom(P, bx, by, 3.4, body);
    // the round window, its paper glowing warm, a cross of cedar
    const [wx, wy] = HUT.win;
    P.add(ell(wx, wy, 18, 18), lin(0, wy - 18, 0, wy + 18, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.2, lc: WOOD[4] });
    P.detail(ell(wx, wy, 14, 14), rad(wx, wy, 14, [[0, '#fff6d8'], [1, '#f6dca8']]));
    P.stroke([[wx - 14, wy], [wx + 14, wy]], WOOD[3], 1.6);
    P.stroke([[wx, wy - 14], [wx, wy + 14]], WOOD[3], 1.6);
    // the door: arched cedar, a short green noren over its top, a little brass ring
    const dx = HUT.door;
    const door = soft([[dx - 25, 2], [dx - 25, -54], [dx - 18, -70], [dx, -76], [dx + 18, -70], [dx + 25, -54], [dx + 25, 2]], 8);
    P.add(door, lin(dx - 25, 0, dx + 25, 0, [[0, WOOD[3]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.3, lc: WOOD[4] });
    for (const k of [-12, 0, 12]) P.stroke([[dx + k, -60 + Math.abs(k) * 0.4], [dx + k, 0]], rgba(WOOD[4], 0.4), 1);
    P.add(ell(dx + 15, -32, 3.4, 3.4), COPPER[2], true, { lw: 0.8, lc: COPPER[4] });
    const noren = soft([[dx - 29, -72], [dx + 29, -72], [dx + 29, -50], [dx + 1, -50], [dx + 1, -56], [dx - 1, -56], [dx - 1, -50], [dx - 29, -50]], 2);
    P.add(noren, lin(0, -72, 0, -50, [[0, LEAF[2]], [1, LEAF[3]]]), true, { lw: 1, lc: LEAF[4] });
    leaf(P, dx - 14, -61, 5, -0.5, rgba(LEAF[0], 0.85));
    leaf(P, dx + 14, -61, 5, -2.6, rgba(LEAF[0], 0.85));
    // a little step of stone at the door, and the stone wedge of rocks it sits on, moss at its foot
    P.add(soft([[dx - 30, -2], [dx + 30, -2], [dx + 34, 8], [dx - 34, 8]], 4), lin(0, -2, 0, 8, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
    const rr = rng(9);
    for (let x = -half * 0.7; x < half * 0.7; x += 14 + rr() * 12) if (Math.abs(x - dx) > 38) P.detail(curve([[x - 8, 6], [x - 4, 0], [x + 4, -1], [x + 9, 6]]), rgba(LEAF[3], 0.85));
  }, { out: GLAZE[4], lw: 1.6 });
}
// The hut's lid (its rim's middle at 0,0): a low dome of the same glaze with a gold rim line, a vent hole, and a round
// knob on top like a chimney.
export function lidPiece() {
  const w = HUT.half * 0.62;
  return piece('tt:hutlid', [-w - 8, -52, w + 8, 8], (P) => {
    const dome = curve([[-w, 4], [-w * 0.92, -10], [-w * 0.6, -24], [0, -29], [w * 0.6, -24], [w * 0.92, -10], [w, 4]]);
    P.add(dome, lin(-w, 0, w, 0, [[0, GLAZE[3]], [0.6, GLAZE[2]], [1, GLAZE[3]]]), true, { lw: 1.4, lc: GLAZE[4] });
    P.band(dome, [[-w * 0.9, 1], [w * 0.9, 1]], 2.2, rgba('#ffd98a', 0.9));
    P.detail(ell(w * 0.3, -18, w * 0.3, 5, -0.15), rgba(GLAZE[0], 0.45), { clip: dome, blur: 2 });
    P.add(ell(-w * 0.45, -12, 4, 2.6), GLAZE[4], false);
    // the knob
    const knob = curve([[-9, -26], [-12, -36], [-7, -46], [0, -48], [7, -46], [12, -36], [9, -26]]);
    P.add(knob, lin(-12, 0, 12, 0, [[0, GLAZE[3]], [0.6, GLAZE[1]], [1, GLAZE[3]]]), true, { lw: 1.2, lc: GLAZE[4] });
    P.detail(ell(3, -42, 3, 2), rgba('#ffffff', 0.55));
  }, { out: GLAZE[4], lw: 1.4 });
}
// A tea flower let go (the life layer drops them): five round cream petals, a gold heart, its middle at 0,0.
export function looseFlowerPiece() {
  return piece('tt:looseflower', [-6, -6, 6, 6], (P) => {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      P.add(ell(Math.cos(a) * 2.3, Math.sin(a) * 2.3, 2.05, 2.05), rad(Math.cos(a) * 2.3, Math.sin(a) * 2.3 - 0.6, 2.4, [[0, '#ffffff'], [1, '#fbf2dc']]), true);
    }
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2 + TAU / 10;
      P.stroke([[Math.cos(a) * 1.3, Math.sin(a) * 1.3], [Math.cos(a) * 3, Math.sin(a) * 3]], rgba('#d8c8a4', 0.8), 0.45);
    }
    P.detail(ell(0, 0, 1.35, 1.35), '#ffd25a');
    P.detail(ell(-0.35, -0.4, 0.5, 0.45), rgba('#fff4c0', 0.9));
  }, { out: '#b4a284', lw: 0.75 });
}
// A plum blossom painted on glaze: five round petals, a gold heart.
function blossom(P, x, y, s, clip) {
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU - Math.PI / 2;
    P.detail(ell(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.52, s * 0.52), '#f4a6c0', { clip });
  }
  P.detail(ell(x, y, s * 0.32, s * 0.32), '#ffd98a', { clip });
}
// a ribbon's outline along a line of points, its half width w(u)
function ribbonOf(pts, w) {
  // (smoothed through the points, Catmull-Rom; its normals from its neighbours)
  const c = cr(pts, false, 10);
  const N = c.length;
  const L = [];
  const R = [];
  for (let i = 0; i < N; i++) {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(N - 1, i + 1)];
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
    const ww = w(i / (N - 1)) / 2;
    L.push([c[i][0] + Math.cos(an) * ww, c[i][1] + Math.sin(an) * ww]);
    R.push([c[i][0] - Math.cos(an) * ww, c[i][1] - Math.sin(an) * ww]);
  }
  return [...L, ...R.reverse()];
}

// ---------- Sencha's iced tea stall ----------
// (its middle at 0,0, planted) Bamboo posts, a little board roof with a green noren hanging from its eave, a counter of
// pale cedar with a tea-leaf crest, the sign on its roof (ICED TEA, ancient recipe (new)), a big glass jar of iced tea
// with ice and lemon, a row of glass cups, a price card. Its lantern hangs from the eave (drawn each frame).
export function stallPiece() {
  const h = STALL.h;
  const w = STALL.half;
  return piece(`tt:stall:${F()}`, [-w - 14, -h - 40, w + 14, 10], (P) => {
    // the posts
    for (const s of [-1, 1]) {
      const x = s * (w - 10);
      P.add(box(x - 4, -h + 8, 8, h + 2, 3), sideLit(x - 4, x + 4, BAMBOO), true, { lw: 0.9, lc: BAMBOO[4] });
      for (let y = -h + 30; y < -10; y += 30) P.stroke([[x - 4, y], [x + 4, y]], rgba(BAMBOO[4], 0.6), 1.2);
    }
    // the roof: a curved board roof, its eave a little upturned
    const roof = curve([[-w - 12, -h + 12], [-w + 10, -h - 2], [0, -h - 8], [w - 10, -h - 2], [w + 12, -h + 12], [w + 8, -h + 18], [0, -h + 6], [-w - 8, -h + 18]]);
    P.add(roof, lin(0, -h - 8, 0, -h + 18, [[0, LEAF[3]], [1, LEAF[4]]]), true, { lw: 1.2, lc: mixHex(LEAF[4], '#2e4a3a', 0.3) });
    P.band(roof, [[-w - 4, -h + 6], [0, -h - 4], [w + 4, -h + 6]], 2, rgba(LEAF[1], 0.8));
    // the noren: three short green panels under the eave, a white leaf on the middle one
    for (const k of [-1, 0, 1]) {
      const x = k * 46;
      const nr = soft([[x - 21, -h + 14], [x + 21, -h + 14], [x + 21, -h + 40], [x - 21, -h + 40]], 3);
      P.add(nr, lin(0, -h + 14, 0, -h + 40, [[0, mixHex(LEAF[2], LEAF[3], 0.4)], [1, LEAF[3]]]), true, { lw: 0.9, lc: LEAF[4] });
      if (!k) leaf(P, x - 6, -h + 27, 7, -0.4, rgba('#ffffff', 0.85));
    }
    // the sign on the roof: a cream board on two little legs
    const sb = soft([[-60, -h - 38], [60, -h - 38], [60, -h - 10], [-60, -h - 10]], 5);
    for (const s of [-1, 1]) P.stroke([[s * 40, -h - 12], [s * 40, -h - 4]], WOOD[3], 3);
    P.add(sb, lin(0, -h - 38, 0, -h - 10, [[0, '#fffdf2'], [1, '#f0e6cc']]), true, { lw: 1.1, lc: mixHex(LEAF[4], WOOD[4], 0.4) });
    P.band(sb, [[-56, -h - 35], [56, -h - 35]], 1.4, rgba(LEAF[2], 0.7));
    letterWords(P, 0, -h - 28, 'ICED TEA', 'ttStall');
    letterWords(P, 0, -h - 17, 'ancient recipe (new)', 'ttStallSmall');
    // the counter
    const ctr = soft([[-w + 2, -46], [w - 2, -46], [w - 4, 8], [-w + 4, 8]], 4);
    P.add(ctr, lin(-w, 0, w, 0, [[0, WOOD[2]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.2, lc: WOOD[4] });
    for (let x = -w + 16; x < w - 8; x += 20) P.stroke([[x, -40], [x, 6]], rgba(WOOD[3], 0.35), 1);
    P.add(soft([[-w - 4, -52], [w + 4, -52], [w + 4, -44], [-w - 4, -44]], 3), lin(0, -52, 0, -44, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    // its crest: a round tea leaf badge
    P.add(ell(0, -22, 13, 13), lin(0, -35, 0, -9, [[0, LEAF[1]], [1, LEAF[3]]]), true, { lw: 1, lc: LEAF[4] });
    leaf(P, -6, -18, 9, -0.9, rgba('#ffffff', 0.9));
    // the jar: a big glass jar of iced tea, ice and a lemon slice in it, a wooden lid
    const jx = -46;
    const jar = soft([[jx - 15, -52], [jx - 16, -80], [jx - 12, -86], [jx + 12, -86], [jx + 16, -80], [jx + 15, -52]], 6);
    P.add(jar, rgba(TEA.iced[0], 0.6), true, { lw: 1, lc: rgba(TEA.iced[3], 0.9) });
    P.detail(soft([[jx - 14, -52], [jx - 15, -76], [jx + 15, -76], [jx + 14, -52]], 5), lin(0, -76, 0, -52, [[0, rgba(TEA.cool[1], 0.9)], [1, rgba(TEA.warm[2], 0.85)]]), { clip: jar });
    for (const [x, y, a] of [[jx - 6, -70, 0.2], [jx + 6, -64, -0.3], [jx - 2, -58, 0.5]]) P.detail(soft([[x - 4, y - 4], [x + 4, y - 4], [x + 4, y + 4], [x - 4, y + 4]].map(([px, py]) => [x + (px - x) * Math.cos(a) - (py - y) * Math.sin(a), y + (px - x) * Math.sin(a) + (py - y) * Math.cos(a)]), 2), rgba('#ffffff', 0.7), { clip: jar });
    P.detail(ell(jx + 8, -73, 4.6, 4.6), rgba('#ffe680', 0.9), { clip: jar });
    P.band(jar, [[jx - 11, -82], [jx - 12, -56]], 2.4, rgba('#ffffff', 0.6));
    P.add(soft([[jx - 13, -92], [jx + 13, -92], [jx + 13, -85], [jx - 13, -85]], 3), sideLit(jx - 13, jx + 13, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    // the cups: small glasses of iced green tea, each a different fill
    for (const [i, x] of [6, 24, 42, 60].entries()) {
      const cup = soft([[x - 6, -52], [x - 7, -66], [x + 7, -66], [x + 6, -52]], 2);
      P.add(cup, rgba(TEA.iced[0], 0.5), true, { lw: 0.8, lc: rgba(TEA.iced[3], 0.9) });
      P.detail(soft([[x - 6, -52], [x - 6.6, -60 + i], [x + 6.6, -60 + i], [x + 6, -52]], 2), rgba(TEA.cool[2], 0.85), { clip: cup });
      P.detail(soft([[x - 3, -61 + i], [x + 2, -61 + i], [x + 2, -57 + i], [x - 3, -57 + i]], 1.4), rgba('#ffffff', 0.75), { clip: cup });
      P.band(cup, [[x - 4.5, -64], [x - 4.5, -55]], 1.2, rgba('#ffffff', 0.6));
    }
    // the price card, pinned to the counter's side
    const pc = soft([[w - 30, -40], [w + 6, -40], [w + 6, -24], [w - 30, -24]], 2);
    P.add(pc, PAPER[1], true, { lw: 0.8, lc: PAPER[3] });
    letterWords(P, w - 12, -32, '1 cup · 50g', 'ttPrice');
  }, { out: WOOD[4], lw: 1.2 });
}

// ---------- the temperature signs ----------
// (its post's foot at 0,0, planted; a bamboo post, a board in the tea's own temper, a little glass thermometer on the
// post, its bead drawn each frame at BEAD[temp])
export const SIGN = { h: 66, board: [-22, -66, 22, -44], tube: [14, -40, -10] };
const BOARDS = {
  hot: { c: ['#ffb08a', '#e8604a', '#a83a30'], word: 'HOT', style: 'ttHot' },
  warm: { c: ['#ffe4a8', '#f0b060', '#b47a3a'], word: 'warm', style: 'ttWarm' },
  cool: { c: ['#e6f6c8', '#9ccc8a', '#5a8a62'], word: 'cool', style: 'ttCool' },
  iced: { c: ['#eef8ff', '#a6d4ec', '#5a94b4'], word: 'ICED', style: 'ttIced' },
};
export const BEAD = { hot: 0.92, warm: 0.62, cool: 0.36, iced: 0.08 };
export function signPiece(temp) {
  const B = BOARDS[temp];
  return piece(`tt:sign:${temp}:${F()}`, [-30, -78, 30, 12], (P) => {
    P.add(box(-3, -50, 6, 58, 2.5), sideLit(-3, 3, BAMBOO), true, { lw: 0.8, lc: BAMBOO[4] });
    const [x0, y0, x1, y1] = SIGN.board;
    const bd = soft([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], temp === 'cool' || temp === 'warm' ? 8 : 4);
    P.add(bd, lin(0, y0, 0, y1, [[0, B.c[0]], [1, B.c[1]]]), true, { lw: 1.1, lc: B.c[2] });
    P.band(bd, [[x0 + 3, y0 + 2.5], [x1 - 3, y0 + 2.5]], 1.4, rgba('#ffffff', 0.6));
    if (temp === 'hot') for (const k of [-10, 0, 10]) P.stroke([[k, y0 - 2], [k - 2, y0 - 6], [k + 1, y0 - 9], [k - 1, y0 - 12]], rgba('#ffffff', 0.7), 1.3);
    if (temp === 'iced') {
      // frost along its top edge: soft round drips, never spikes
      for (const [k, l] of [[-16, 4], [-8, 6], [-1, 3.6], [7, 5.4], [15, 4.2]]) P.detail(curve([[k - 2.6, y0 + 0.5], [k + 2.6, y0 + 0.5], [k + 1.6, y0 + l], [k, y0 + l + 1.6], [k - 1.6, y0 + l]]), rgba('#ffffff', 0.9), { clip: bd });
    }
    letterWords(P, 0, (y0 + y1) / 2 + 1, B.word, B.style);
    // the thermometer: a glass tube on the post with a round bulb
    const [tx, ty0, ty1] = SIGN.tube;
    P.add(box(tx - 3, ty0, 6, ty1 - ty0 + 3, 3), rgba('#ffffff', 0.7), true, { lw: 0.8, lc: '#8a96a8' });
    P.add(ell(tx, ty1 + 4, 4.4, 4.4), rgba('#ffffff', 0.8), true, { lw: 0.8, lc: '#8a96a8' });
    P.detail(ell(tx, ty1 + 4, 2.8, 2.8), temp === 'iced' ? '#6ab0e0' : '#e8604a');
    P.stroke([[tx - 7, -8], [-3, -8]], BAMBOO[3], 1.6);
  }, { out: BAMBOO[4], lw: 0.9 });
}

// ---------- the stone lanterns by the pond ----------
// (its foot at 0,0, planted) A snow-viewing lantern: a wide umbrella cap with a little bud on top, its paper-windowed
// firebox, three bowed legs; moss on the cap's top.
export const TORO = { box: -34 };
export function toroPiece() {
  return piece('tt:toro', [-30, -64, 30, 10], (P) => {
    for (const x of [-12, 0, 12]) P.add(soft([[x - 3, 6], [x - 3 + Math.sign(x) * 2, -16], [x + 3 + Math.sign(x) * 2, -16], [x + 3, 6]], 2.5), sideLit(x - 3, x + 3, STONE), true, { lw: 0.9, lc: STONE[4] });
    P.add(soft([[-15, -22], [15, -22], [15, -16], [-15, -16]], 3), lin(0, -22, 0, -16, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
    const fb = soft([[-11, -42], [11, -42], [11, -22], [-11, -22]], 3);
    P.add(fb, lin(-11, 0, 11, 0, [[0, STONE[3]], [0.6, STONE[2]], [1, STONE[1]]]), true, { lw: 0.9, lc: STONE[4] });
    P.detail(soft([[-6, -38], [6, -38], [6, -26], [-6, -26]], 2), PAPER[1]);
    P.stroke([[0, -38], [0, -26]], rgba(STONE[4], 0.6), 1);
    const cap = curve([[-27, -42], [-18, -50], [0, -56], [18, -50], [27, -42], [22, -39], [0, -45], [-22, -39]]);
    P.add(cap, lin(0, -56, 0, -39, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
    P.detail(curve([[-14, -51], [0, -56.5], [14, -51], [0, -53]]), rgba(LEAF[2], 0.85), { clip: cap });
    P.add(curve([[-4, -54], [-3.5, -60], [0, -63], [3.5, -60], [4, -54]]), lin(0, -63, 0, -54, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
  }, { out: STONE[4], lw: 0.9 });
}

// ---------- the iced pond's things ----------
// The giant bendy straw (its foot at 0,0 on the pond's bed, the water drawn over its foot): pink and white stripes, the
// accordion bend, its mouth turned west.
export const STRAW_H = 132;
export const STRAW_TUBE = [[0, 6], [0, -STRAW_H + 30], [-4, -STRAW_H + 12], [-16, -STRAW_H + 2], [-38, -STRAW_H - 4]];
export function strawPiece() {
  return piece('tt:straw', [-46, -STRAW_H - 22, 16, 8], (P) => {
    const tube = STRAW_TUBE;
    const shape = poly(ribbonOf(tube, () => 13));
    P.add(shape, '#fffafc', true, { lw: 1.1, lc: '#c87a94' });
    // the stripes, spiralling (slanted bands)
    for (let y = 4; y > -STRAW_H + 26; y -= 13) P.detail(poly([[-8, y], [8, y - 5], [8, y - 11], [-8, y - 6]]), '#f6a2bc', { clip: shape });
    // the bend's ridges
    for (let k = 0; k < 5; k++) {
      const u = k / 5;
      const a = -Math.PI / 2 - u * 1.0;
      const cx = -4 - u * 10;
      const cy = -STRAW_H + 24 - u * 16;
      P.stroke([[cx + Math.cos(a + Math.PI / 2) * 7, cy + Math.sin(a + Math.PI / 2) * 7], [cx - Math.cos(a + Math.PI / 2) * 7, cy - Math.sin(a + Math.PI / 2) * 7]], rgba('#c87a94', 0.6), 1.1, { clip: shape });
    }
    P.band(shape, [[4, 0], [4, -STRAW_H + 30]], 2.4, rgba('#ffffff', 0.7));
    P.add(ell(-38, -STRAW_H - 4, 3.2, 6.2, 0.35), '#f0d4dc', true, { lw: 1, lc: '#c87a94' });
  }, { out: '#c87a94', lw: 1.1 });
}
// An ice cube floating (its top at 0, its middle at x 0, `w` wide): clear blue-white, rounded, its top face seen a
// little, light in it. (The water is drawn over its lower part.)
export function icePiece(w) {
  return piece(`tt:ice2:${w}`, [-w / 2 - 4, -12, w / 2 + 4, 34], (P) => {
    const h = 30;
    const side = soft([[-w / 2, -2], [w / 2, -2], [w / 2 - 1, h], [-w / 2 + 1, h]], 5.5);
    P.add(side, lin(-w / 2, 0, w / 2, 0, [[0, rgba('#b8dcf0', 0.95)], [0.4, rgba('#e8f7ff', 0.92)], [1, rgba('#a8d0ea', 0.95)]]), true, { lw: 1.1, lc: '#6aa4c8' });
    // its frosty top seen a little from above
    const top = soft([[-w / 2 + 4, -9], [w / 2 - 2, -9], [w / 2 - 1, 0], [-w / 2 + 1, 0]], 3.5);
    P.add(top, lin(0, -8, 0, 0, [[0, '#ffffff'], [1, '#e4f4fc']]), true, { lw: 0.9, lc: '#6aa4c8' });
    P.band(top, [[-w / 2 + 6, -5.5], [w / 2 - 8, -6]], 1.6, rgba('#ffffff', 0.95));
    // the light through it: a long bright streak down its west face, a soft one across, a crack and a few bubbles
    P.band(side, [[-w / 2 + 6, 3], [-w / 2 + 7, h - 6]], 3.4, rgba('#ffffff', 0.85));
    P.band(side, [[-w / 2 + 12, 8], [w / 2 - 6, 18]], 5, rgba('#ffffff', 0.3), { blur: 1.5 });
    P.stroke([[2, 4], [6, 10], [4, 16], [9, 22]], rgba('#ffffff', 0.7), 0.9, { clip: side });
    for (const [x, y, r] of [[-4, 20, 1.6], [10, 9, 1.2], [-10, 12, 1]]) P.detail(ell(x, y, r, r), rgba('#ffffff', 0.7), { clip: side });
    P.band(side, [[w / 2 - 4, 2], [w / 2 - 5, h - 4]], 4, rgba('#5a8eb4', 0.25), { blur: 1 });
  }, { out: '#6aa4c8', lw: 1.1 });
}
// A lemon slice afloat (its top at 0, local x 0..w): its round top seen nearly edge-on, the yellow rind, the segments.
export function lemonPiece(w) {
  return piece(`tt:lemon:${w}`, [-4, -8, w + 4, 12], (P) => {
    const top = ell(w / 2, 0, w / 2, 6);
    const rindSide = curve([[0, 0], [w / 2, 6], [w, 0], [w - 2, 5], [w / 2, 11], [2, 5]]);
    P.add(rindSide, lin(0, 0, 0, 11, [[0, '#ffe066'], [1, '#e8b830']]), true, { lw: 1, lc: '#b8902a' });
    P.add(top, '#fff4a8', true, { lw: 1, lc: '#c8a02a' });
    P.detail(ell(w / 2, 0, w / 2 - 3, 4), '#fff9d6', { clip: top });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      P.stroke([[w / 2, 0], [w / 2 + Math.cos(a) * (w / 2 - 5), Math.sin(a) * 3.2]], rgba('#f2d460', 0.9), 1.4, { clip: top });
    }
    P.detail(ell(w / 2, 0, 2.6, 1.2), '#fffdf0');
  }, { out: '#b8902a', lw: 1 });
}

// ---------- climbs and the kettle lid ----------
// A bamboo ladder `h` tall (its top at 0, its foot at h): two poles with their nodes, rungs lashed on with twine, the
// pole ends poking up past the top floor.
export function ladderPiece(h) {
  return piece(`tt:ladder:${h}`, [-16, -14, 16, h + 6], (P) => {
    for (const s of [-1, 1]) {
      const x = s * 10;
      P.add(box(x - 3, -10, 6, h + 12, 3), sideLit(x - 3, x + 3, BAMBOO), true, { lw: 0.9, lc: BAMBOO[4] });
      for (let y = 22; y < h; y += 44) P.stroke([[x - 3, y], [x + 3, y]], rgba(BAMBOO[4], 0.7), 1.4);
    }
    for (let y = 12; y < h - 4; y += 20) {
      P.add(box(-11, y - 2, 22, 4, 2), lin(0, y - 2, 0, y + 2, [[0, BAMBOO[1]], [1, BAMBOO[3]]]), true, { lw: 0.8, lc: BAMBOO[4] });
      for (const s of [-1, 1]) P.stroke([[s * 10 - 3, y - 2.6], [s * 10 + 3, y + 2.6]], rgba(STRAW[2], 0.95), 1.3);
    }
  }, { out: BAMBOO[4], lw: 0.9 });
}
const STRAW = ['#fff4d0', '#f4d890', '#d8b468', '#a8844e'];
// The kettle lid set in the floor (its middle at 0,0): a big copper lid, dome and knob, its rim shining.
export function kettleLidPiece() {
  return piece('tt:kettlelid', [-30, -26, 30, 8], (P) => {
    const dome = curve([[-26, 2], [-22, -7], [-10, -13], [0, -14], [10, -13], [22, -7], [26, 2]]);
    P.add(dome, lin(-26, 0, 26, 0, [[0, COPPER[3]], [0.55, COPPER[2]], [1, COPPER[1]]]), true, { lw: 1.2, lc: COPPER[4] });
    P.band(dome, [[-18, -8], [0, -12.5], [16, -9]], 2, rgba(COPPER[0], 0.7));
    P.add(soft([[-28, 0], [28, 0], [28, 4], [-28, 4]], 2), lin(0, 0, 0, 4, [[0, COPPER[1]], [1, COPPER[3]]]), true, { lw: 1, lc: COPPER[4] });
    P.add(curve([[-5, -13], [-6, -19], [0, -22], [6, -19], [5, -13]]), lin(0, -22, 0, -13, [[0, COPPER[1]], [1, COPPER[3]]]), true, { lw: 1, lc: COPPER[4] });
  }, { out: COPPER[4], lw: 1.2 });
}
// A paper lantern on a bamboo post (its foot at 0,0, planted), its crook to the east; the lantern is drawn each frame.
export const POST = 62;
export function postPiece() {
  return piece('tt:post', [-8, -POST - 10, 24, 8], (P) => {
    P.add(box(-3, -POST, 6, POST + 6, 2.5), sideLit(-3, 3, BAMBOO), true, { lw: 0.8, lc: BAMBOO[4] });
    for (let y = -POST + 20; y < 0; y += 24) P.stroke([[-3, y], [3, y]], rgba(BAMBOO[4], 0.7), 1.2);
    P.stroke([[0, -POST + 2], [6, -POST - 4], [14, -POST - 4], [14, -POST + 2]], BAMBOO[3], 2.4);
  }, { out: BAMBOO[4], lw: 0.8 });
}
// A paper lantern (hung from 0,0): a round lantern of tea-green paper with cedar caps and a leaf mark.
export function lanternPiece() {
  return piece('tt:lantern', [-12, -2, 12, 30], (P) => {
    P.stroke([[0, 0], [0, 5]], WOOD[3], 1.2);
    const body = curve([[-8, 7], [-11, 16], [-8, 25], [8, 25], [11, 16], [8, 7]]);
    P.add(body, lin(-11, 0, 11, 0, [[0, '#e8f2c8'], [0.5, '#fbfde8'], [1, '#d8e8b0']]), true, { lw: 0.9, lc: LEAF[4] });
    for (const y of [11, 16, 21]) P.stroke([[-10, y], [10, y]], rgba(LEAF[3], 0.35), 0.8, { clip: body });
    leaf(P, -3, 17, 4.4, -0.5, rgba(LEAF[3], 0.8));
    for (const y of [5, 25]) P.add(box(-6, y - 1.5, 12, 3.4, 1.4), WOOD[3], true, { lw: 0.7, lc: WOOD[4] });
  }, { out: LEAF[4], lw: 0.9 });
}

// ---------- the doors ----------
// The road back to the Twilight Ruins (its foot at 0,0; planted): a mossy stone road marker, a signpost pointing west,
// flat stepping stones along the floor.
export function roadDoorPiece() {
  return piece(`tt:roaddoor:${F()}`, [-50, -124, 160, 8], (P) => {
    P.add(box(76, -104, 8, 110, 3), sideLit(76, 84, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    const b = soft([[14, -112], [148, -112], [148, -86], [14, -86], [2, -99]], 3);
    P.add(b, lin(0, -112, 0, -86, [[0, LEAF[2]], [1, LEAF[3]]]), true, { lw: 1, lc: LEAF[4] });
    P.band(b, [[10, -110], [146, -110]], 1.4, rgba(LEAF[0], 0.7));
    letterWords(P, 80, -99, '← Twilight Ruins', 'ttRoad');
    // the marker: a rounded stone with a moss cap
    const m = curve([[100, 4], [98, -26], [104, -36], [114, -38], [122, -34], [126, -24], [124, 4]]);
    P.add(m, lin(98, 0, 126, 0, [[0, STONE[3]], [0.6, STONE[2]], [1, STONE[1]]]), true, { lw: 1, lc: STONE[4] });
    P.detail(curve([[100, -28], [108, -38], [120, -37], [126, -27], [114, -31]]), LEAF[2], { clip: m });
    for (const [x, w] of [[-30, 24], [2, 26], [38, 22]]) P.add(soft([[x, 6], [x + 2, 1], [x + w, 0], [x + w + 2, 6]], 3), lin(0, 0, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
  }, { out: WOOD[4], lw: 1 });
}
// The road into the Crystal Cave (its floor's middle at 0,0; planted): the tunnel's mouth in the lilac rock, a rough
// arch, dark blue inside, crystals round its lip; a signpost pointing east.
export const MOUTH = { w: 52, h: 76 };
export function caveDoorPiece() {
  const { w, h } = MOUTH;
  return piece(`tt:cavedoor:${F()}`, [-204, -h - 40, w + 40, 10], (P) => {
    const arch = curve([[-w - 14, 6], [-w - 18, -h * 0.5], [-w * 0.6, -h - 18], [0, -h - 26], [w * 0.6, -h - 18], [w + 18, -h * 0.5], [w + 14, 6]]);
    P.add(arch, lin(-w, 0, w, 0, [[0, LILAC[3]], [0.5, LILAC[2]], [1, LILAC[1]]]), true, { lw: 1.3, lc: LILAC[4] });
    const hole = curve([[-w + 4, 6], [-w, -h * 0.5], [-w * 0.5, -h + 4], [0, -h - 2], [w * 0.5, -h + 4], [w, -h * 0.5], [w - 4, 6]]);
    P.add(hole, lin(0, -h, 0, 6, [[0, '#3e3268'], [1, '#2a2450']]), true, { lw: 1.1, lc: LILAC[4] });
    P.detail(ell(0, -h * 0.4, w * 0.5, h * 0.4), rgba('#8ad8f0', 0.18), { clip: hole, blur: 6 });
    for (const [dx, dy, s] of ARCH_CRYSTALS) crystal(P, dx, dy, s, arch);
    P.add(box(-130, -96, 8, 102, 3), sideLit(-130, -122, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    const b = soft([[-194, -104], [-70, -104], [-58, -91], [-70, -78], [-194, -78]], 3);
    P.add(b, lin(0, -104, 0, -78, [[0, LILAC[2]], [1, LILAC[3]]]), true, { lw: 1, lc: LILAC[4] });
    P.band(b, [[-190, -101.5], [-72, -101.5]], 1.4, rgba(LILAC[0], 0.6));
    letterWords(P, -128, -91, 'Crystal Cave →', 'ttCave');
  }, { out: LILAC[4], lw: 1.2 });
}
export { lerp, groundY as groundAtL };
