// The Mochi Garden's pieces ("Mind the Edge", 2026-12-07; index.js places them where layout.js says), every one drawn
// new for the floating garden (the player, 2026-12-06: "never reuse props and drawings for now, always create new hd
// ones"): the home island's grass and its hanging clay underside, the Lookout, the cloud dock and the balloon lift down
// to the Market, the rope bridge, the net's basket and signs, the beanstalk, the rainbow slide, the jetty, the cloud
// pool's basin, the cloud bank and steps, the Perch, the egg nest, and the Lookout's telescope, bench, windsock, glide
// board and signs. Painted once each (bossart/kit.js pieces) at the soft standard: thin outlines in each thing's own
// darker tone (never near-black), small detail without outlines, no rows of identical ovals.
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterSign, letterWords, wordsWidth } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { islandBottom } from './layout.js';
import { rainbowAt } from '../../world/garden-shape.js';

// the garden's own colours, light to deep
export const GRASS = ['#f4fce4', '#dcf3b8', '#bde69a', '#97d07c', '#72b066'];
export const CLAY = ['#fff0e0', '#f8d8bc', '#eebc9a', '#d89c80', '#b47a66'];
export const CLOUD = ['#ffffff', '#f8faff', '#eaf0fc', '#d4def4', '#b4c2e2'];
export const WOOD = ['#fff2e0', '#f0d2aa', '#d8aa7c', '#b07e5a', '#86604a'];
export const ROPE = ['#fff4de', '#ecd6aa', '#cdb080', '#a48a64'];
export const LEAF = ['#effbd8', '#c8eda0', '#9ed67a', '#74b85e', '#52924c'];
export const WATER = ['#f0fdff', '#c4f0fa', '#94dcee', '#68bede', '#4a9cc4'];
export const SAKURA = ['#fff4f8', '#ffd6e6', '#ffaecb', '#e886a8'];
export const RAINBOW_BANDS = ['#ffb4b4', '#ffd2a0', '#fff0a4', '#c8f0a8', '#a8dcf8', '#cab8f4'];
// (the inks: each thing's own darker tone)
export const INK = { clay: '#b07a62', grass: '#6aa25c', cloud: '#a8b6d8', wood: '#93694e', leaf: '#5e9a50', rope: '#a88a60' };

// A smooth curve through the midpoints of `pts` (a soft corner at each point, never overshooting).
export function curve(pts, closed = true) {
  const p = new Path2D();
  const N = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) {
    p.moveTo(...mid(pts[N - 1], pts[0]));
    for (let i = 0; i < N; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[(i + 1) % N]));
    p.closePath();
  } else {
    p.moveTo(...pts[0]);
    for (let i = 1; i < N - 1; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[i + 1]));
    p.lineTo(...pts[N - 1]);
  }
  return p;
}
const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
// the ground line at x from the terrain points
export function lineAt(T, x) {
  for (let i = 1; i < T.length; i++) {
    const [x1, y1] = T[i];
    const [x0, y0] = T[i - 1];
    if (x <= x1 && x1 > x0 && x >= x0) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return T[T.length - 1][1];
}

// ---------- the home island ----------
// Its outline: the grass along the terrain (the lake's bowl in it), the side walls straight down past where the net and
// the pool hook on, the clay underside rounding under. One path for the whole island, painted in stretches.
function islandOutline(L) {
  const { x0, x1 } = L.ISLAND;
  const top = L.TERRAIN.filter(([x, y]) => x >= x0 && x <= x1 && y < L.RIM - 4);
  const r = rng(907);
  const under = [];
  for (let x = x1; x >= x0; x -= 40) under.push([x, islandBottom(L, x) + (x === x1 || x === x0 ? 0 : (r() - 0.5) * 10)]);
  const side = L.TOP + L.UNDER.side;
  return [
    ...top,
    // (the sides bulge a little and round off into the underside: never a sharp corner)
    [x1 + 2, L.TOP + 30], [x1 + 6, side - 60], [x1 + 4, side - 28], [x1, side - 8], [x1 - 8, side + 6], [x1 - 22, side + 14],
    ...under.filter(([x]) => x < x1 - 50 && x > x0 + 50),
    [x0 + 22, side + 14], [x0 + 8, side + 6], [x0, side - 8], [x0 - 4, side - 28], [x0 - 6, side - 60], [x0 - 2, L.TOP + 30],
  ];
}
let OUTLINE = null;
let OUTKEY = null;
const outlineOf = (L) => {
  if (OUTKEY !== L.key) {
    OUTKEY = L.key;
    const pts = islandOutline(L);
    // soft round lumps of clay along the bottom (never a point), seeded and spaced unevenly
    const path = new Path2D();
    path.addPath(poly(pts));
    const r = rng(613);
    const lumps = [];
    for (let x = L.ISLAND.x0 + 90; x < L.ISLAND.x1 - 90; x += 70 + r() * 110) {
      const rr = 10 + r() * 18;
      const y = islandBottom(L, x) - rr * 0.35;
      path.addPath(ell(x, y, rr * 1.3, rr));
      lumps.push([x, y, rr]);
    }
    OUTLINE = { pts, path, lumps };
  }
  return OUTLINE;
};
// What's set in the island's clay, laid out once for the whole island (so a stretch draws every one that reaches into
// it, and one lying across two stretches is painted the same by both, never cut): pebble groups, curly roots hanging
// from under the grass, and flower bulbs asleep in the topsoil, their shoots going up to the grass.
let DECO = null;
function decoOf(L) {
  if (DECO?.key === L.key) return DECO;
  const r = rng(4711);
  const { x0, x1 } = L.ISLAND;
  const inLake = (x) => x > L.LAKE.x1 - 20 && x < L.LAKE.x2 + 20;
  const stones = [];
  for (let gx = x0 + 60 + r() * 80; gx < x1 - 40; gx += 110 + r() * 170) {
    const gy = L.TOP + 44 + r() * Math.max(10, islandBottom(L, gx) - L.TOP - 100);
    if (inLake(gx) && gy < L.LAKE.bed + 20) continue;
    for (let i = 0, n = 1 + Math.floor(r() * 4); i < n; i++) {
      const s = i === 0 ? 4 + r() * 5 : 2 + r() * 3.5;
      stones.push([gx + (r() - 0.5) * 34, gy + (r() - 0.5) * 18, s, Math.floor(r() * 3), r()]);
    }
  }
  const roots = [];
  for (let x = x0 + 30 + r() * 40; x < x1 - 20; x += 46 + r() * 90) {
    if (inLake(x)) continue;
    roots.push([x, 14 + r() * 22, r() < 0.5 ? -1 : 1, r()]);
  }
  const bulbs = [];
  for (let x = x0 + 140 + r() * 120; x < x1 - 60; x += 260 + r() * 260) {
    if (inLake(x)) continue;
    bulbs.push([x, L.TOP + 38 + r() * 12, 5 + r() * 2.5, Math.floor(r() * 3)]);
  }
  DECO = { key: L.key, stones, roots, bulbs };
  return DECO;
}
// The soil layers' boundaries: wavy lines at set depths, from the island's own x (the same in every stretch).
const LAYER_DEPTHS = [46, 104, 178, 268, 372];
const layerY = (L, k, x) => L.TOP + LAYER_DEPTHS[k] + Math.sin(x / 170 + k * 1.7) * 7 + Math.sin(x / 53 + k * 2.3) * 2.5;

// One stretch (x0..x1) of the island: clay with soft strata following its underside, pebbles and roots in it, the
// grass on top with its blades, the lake's sandy bed in its bowl.
export function islandPiece(L, s0, s1) {
  const deep = L.TOP + L.UNDER.depth + 40;
  return piece(`sg:island:${L.key.length}:${s0}:${s1}`, [s0, L.TOP - 16, s1, deep], (P) => {
    const r = rng(s0 * 3 + 11);
    const { pts, path, lumps } = outlineOf(L);
    // (the cut reaches past the canvas's own padding, so every detail runs right to the canvas edge, the same as the
    // stretch beside it paints there: a cut inside the canvas left a hairline of bare base colour over the neighbour)
    const box = rectP(s0 - 12, L.TOP - 20, s1 - s0 + 24, deep - L.TOP + 24);
    P.add(path, lin(0, L.TOP, 0, deep, [[0, CLAY[1]], [0.14, CLAY[2]], [0.45, CLAY[3]], [0.8, CLAY[4]], [1, '#9a6658']]), true, { lineClip: box, lc: INK.clay, lw: 1.3 });
    const clip = [path, box];
    // the lumps lit on their upper side, shaded under
    for (const [x, y, rr] of lumps) {
      if (x < s0 - 40 || x > s1 + 40) continue;
      P.detail(ell(x - rr * 0.2, y - rr * 0.35, rr * 0.8, rr * 0.4), rgba('#f6c8a8', 0.35), { clip });
    }
    // a cool shade along the underside's lower edge (light comes from above), deepening toward the bottom
    const low = [];
    for (let x = s0 - 40; x <= s1 + 40; x += 30) low.push([x, islandBottom(L, x) - 18]);
    P.band(clip, low, 26, rgba('#8a6070', 0.16));
    // clusters of pastel crystals here and there, glinting (index.js glints them)
    for (const [cx, cy] of crystalSpots(L)) {
      if (cx < s0 - 30 || cx > s1 + 30) continue;
      crystalCluster(P, cx, cy, clip, cx);
    }
    // the soil in layers like a cake: wavy bands, each its own tone, a lit edge on top of each and a soft shade under
    const xs = [];
    for (let x = s0 - 40; x <= s1 + 40; x += 12) xs.push(x);
    const TINTS = [['#ffe4cc', 0.3], ['#c98a72', 0.16], ['#ffe8d6', 0.22], ['#b8786a', 0.14], ['#f0c8b4', 0.18]];
    for (let k = 0; k < LAYER_DEPTHS.length - 1; k++) {
      const a = xs.map((x) => [x, layerY(L, k, x)]);
      const b = xs.map((x) => [x, layerY(L, k + 1, x)]);
      P.detail(poly([...a, ...b.reverse()]), rgba(...TINTS[k]), { clip });
    }
    for (let k = 0; k < LAYER_DEPTHS.length; k++) {
      const line = xs.map((x) => [x, layerY(L, k, x)]);
      P.band(clip, line.map(([x, y]) => [x, y + 4]), 7, rgba(CLAY[4], 0.18));
      P.stroke(line.map(([x, y]) => [x, y - 0.8]), rgba('#fff4e8', 0.5), 1.2, { clip });
    }
    // a warm light down the west of each stretch's earth, cool shade under
    P.band(clip, [[s0 - 20, L.TOP + 34], [s1 + 20, L.TOP + 30]], 22, rgba('#ffffff', 0.12));
    const D = decoOf(L);
    const near = (x, m = 50) => x > s0 - m && x < s1 + m;
    // stones set in the clay in little groups (one bigger, smaller ones by it), each its own shape, lit on top
    for (const [x, y, s, c, q] of D.stones) {
      if (!near(x)) continue;
      const k = 0.7 + q * 0.6;
      P.detail(soft([[x - s * 1.3 * k, y + s * 0.5], [x - s, y - s * 0.6 * k], [x + s * 0.7, y - s * 0.8], [x + s * 1.4, y + s * 0.3 * k], [x + s * 0.6 * k, y + s * 0.8]], s), ['#f4d4bc', '#e8c0a4', '#fbe2cc'][c], { clip, stroke: rgba(CLAY[4], 0.5), slw: 0.7 });
      P.detail(ell(x - s * 0.25, y - s * 0.42, s * 0.55, s * 0.2, -0.15), rgba('#ffffff', 0.5), { clip });
    }
    // curly roots hanging from under the grass lip, tapering, a branchlet off some
    for (const [x, len, dir, q] of D.roots) {
      if (!near(x)) continue;
      const y = L.TOP + 15;
      const line = [[x, y], [x + dir * 3, y + len * 0.35], [x - dir * 2, y + len * 0.7], [x + dir * 2, y + len], [x + dir * 5, y + len - 3]];
      P.detail(poly(ribbon(line, (u) => 2.2 * (1 - u) + 0.4, { n: 4 })), rgba('#c48e6e', 0.75), { clip });
      if (q < 0.6) P.stroke([[x + dir * 2, y + len * 0.4], [x + dir * 8, y + len * 0.55], [x + dir * 9, y + len * 0.7]], rgba('#c48e6e', 0.6), 0.9, { clip });
    }
    // flower bulbs asleep in the topsoil: a round bulb (pink, cream or violet), its shoot up to the grass, root hairs
    for (const [x, y, s, c] of D.bulbs) {
      if (!near(x)) continue;
      const [c0, c1, c2] = [['#fff0f4', '#f8b8cc', '#d0809a'], ['#fff8e8', '#f4d8a8', '#c8a070'], ['#f4f0ff', '#cfc0f4', '#9a88c8']][c];
      P.stroke([[x, y - s], [x + 1.5, y - s - 8], [x - 0.5, L.TOP + 12]], rgba(GRASS[3], 0.9), 1.3, { clip });
      for (const d of [-3, 0, 3]) P.stroke([[x + d * 0.6, y + s * 0.8], [x + d, y + s + 4], [x + d * 1.6, y + s + 7]], rgba('#c48e6e', 0.6), 0.8, { clip });
      const bulb = curve([[x, y - s * 1.35], [x + s * 0.9, y - s * 0.3], [x + s * 0.8, y + s * 0.7], [x, y + s * 0.9], [x - s * 0.8, y + s * 0.7], [x - s * 0.9, y - s * 0.3]]);
      P.detail(bulb, lin(x - s, y - s, x + s, y + s, [[0, c0], [0.6, c1], [1, c2]]), { clip, stroke: rgba(c2, 0.9), slw: 0.8 });
      P.stroke([[x - s * 0.35, y - s * 0.5], [x - s * 0.45, y + s * 0.3]], rgba('#ffffff', 0.7), 1, { clip: bulb });
      P.stroke([[x + s * 0.2, y - s * 0.9], [x + s * 0.35, y + s * 0.6]], rgba(c2, 0.4), 0.7, { clip: bulb });
    }
    // the lake's bed: pale sand and pebbles down its bowl
    if (L.LAKE && s1 > L.LAKE.x1 && s0 < L.LAKE.x2) {
      const bed = [];
      for (let x = L.LAKE.x1; x <= L.LAKE.x2; x += 8) bed.push([x, lineAt(L.TERRAIN, x)]);
      const bowl = poly([...bed, ...bed.slice().reverse().map(([x, y]) => [x, y + 16])]);
      P.detail(bowl, lin(0, L.TOP, 0, L.LAKE.bed + 16, [[0, '#fff2d8'], [1, '#e8d0b0']]), { clip });
      for (let i = 0; i < 22; i++) {
        const x = L.LAKE.x1 + 20 + r() * (L.LAKE.x2 - L.LAKE.x1 - 40);
        const y = lineAt(L.TERRAIN, x) + 3 + r() * 6;
        const s = 2 + r() * 3;
        P.detail(ell(x, y, s * 1.3, s * 0.8), ['#e8d6bc', '#f6e6cc', '#dcc4a8'][i % 3], { clip });
      }
    }
    // the grass: a thick soft cushion along the top (not down into the lake), its lip hanging over the clay in round
    // scallops of uneven size, a shade cast under the lip, lit along its top edge
    // (each run's scallops laid out from its own start, the same for every stretch, then only this stretch's kept)
    for (const [ra, rb] of grassRuns(pts, L.TOP, -1e9, 1e9)) {
      if (rb < s0 - 40 || ra > s1 + 40) continue;
      const rr = rng(Math.round(ra) * 7 + 1);
      const lip = [];
      for (let x = ra; x < rb; ) {
        const w = 12 + rr() * 18;
        const d = 15 + rr() * 7;
        const fleck = rr();
        if (x + w > s0 - 40 && x < s1 + 40) lip.push([x, d, Math.min(w, rb - x), fleck]);
        x += w;
      }
      if (!lip.length) continue;
      const a = lip[0][0];
      const b = lip[lip.length - 1][0] + lip[lip.length - 1][2];
      const edge = [[a, L.TOP - 1], [b, L.TOP - 1]];
      for (let i = lip.length - 1; i >= 0; i--) {
        const [x, d, w] = lip[i];
        const x2 = x + w;
        edge.push([x2, L.TOP + 11], [x + (x2 - x) * 0.72, L.TOP + d], [x + (x2 - x) * 0.28, L.TOP + d - 1], [x, L.TOP + 11]);
      }
      const cushion = curve(edge);
      // the shade it casts on the clay
      P.detail(cushion, rgba(CLAY[4], 0.32), { clip: [path, box], draw: (g) => {
        g.translate(0, 5);
        g.fillStyle = rgba(CLAY[4], 0.32);
        g.fill(cushion);
      } });
      P.detail(cushion, lin(0, L.TOP, 0, L.TOP + 22, [[0, GRASS[1]], [0.35, GRASS[2]], [0.8, GRASS[3]], [1, GRASS[4]]]), { clip: box });
      // a darker crease along each scallop's bottom, a lighter fleck on its top: round, soft
      for (const [x, d, w, fleck] of lip) {
        const x2 = x + w;
        P.stroke([[x + 2, L.TOP + d - 5], [x + (x2 - x) * 0.5, L.TOP + d - 2.5], [x2 - 2, L.TOP + d - 5]], rgba(GRASS[4], 0.5), 1.1, { clip: cushion });
        if (fleck < 0.5) P.detail(ell(x + w * 0.4, L.TOP + 6 + fleck * 6, w * 0.22, 1.4), rgba('#ffffff', 0.3), { clip: cushion });
      }
      P.stroke([[a, L.TOP + 0.6], [b, L.TOP + 0.6]], rgba(GRASS[0], 0.95), 1.6, { clip: box });
    }
  }, { out: INK.clay, lw: 1.3 });
}
// The runs of grass along the top, cut to x0..x1: [a, b] pairs where the outline runs along the grass line (from
// its segments, not its points: a long flat top has points only at its ends).
function grassRuns(pts, top, x0, x1) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    if (bx <= ax || ay > top + 1 || by > top + 1) continue;
    const a = Math.max(ax, x0);
    const b = Math.min(bx, x1);
    if (b - a < 2) continue;
    const last = out[out.length - 1];
    if (last && a - last[1] < 1) last[1] = b;
    else out.push([a, b]);
  }
  return out;
}

// Where the crystal clusters sit in the island's clay: a handful, spaced unevenly, mid-way down (index.js glints them).
export function crystalSpots(L) {
  const r = rng(733);
  const out = [];
  for (let x = L.ISLAND.x0 + 260 + r() * 200; x < L.ISLAND.x1 - 200; x += 380 + r() * 360) out.push([Math.round(x), Math.round(L.TOP + 70 + r() * Math.max(20, islandBottom(L, x) - L.TOP - 150))]);
  return out;
}
// A cluster of three to five pastel crystals growing out of the clay, a soft rim of clay round their base.
export function crystalCluster(P, cx, cy, clip, seed) {
  const r = rng(seed);
  const c = [['#ffe0f0', '#e8a0c8'], ['#dcecff', '#8ab0e0'], ['#ece4ff', '#a898e0'], ['#fff2cc', '#e0c070']][Math.floor(r() * 4)];
  P.detail(ell(cx, cy + 3, 18, 7), rgba(CLAY[4], 0.4), { clip });
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42 + (r() - 0.5) * 0.15;
    const h = 10 + r() * 12 - Math.abs(i - (n - 1) / 2) * 2;
    const w = 3.5 + r() * 2;
    const bx = cx + (i - (n - 1) / 2) * 5;
    const tx = bx + Math.cos(a) * h;
    const ty = cy + Math.sin(a) * h;
    const px = -Math.sin(a) * w;
    const py = Math.cos(a) * w;
    const shard = soft([[bx - px, cy - py + 2], [bx + px, cy + py + 2], [tx + px * 0.7, ty + py * 0.7], [tx + Math.cos(a) * 3, ty + Math.sin(a) * 3], [tx - px * 0.7, ty - py * 0.7]], 1.6);
    P.detail(shard, lin(bx, cy, tx, ty, [[0, c[1]], [1, c[0]]]), { clip, stroke: rgba(mixHex(c[1], '#6a4a6a', 0.3), 0.8), slw: 0.8 });
    P.detail(poly([[bx - px * 0.3, cy], [tx - px * 0.3, ty], [tx - px * 0.6, ty + 1]]), rgba('#ffffff', 0.55), { clip });
  }
}
// A vine hanging down over the clay from the grass lip (drawn swaying: index.js): a soft green line, leaves by turns.
export function vinePiece(len, k) {
  return piece(`sg:vine:${len}:${k}`, [-12, -4, 12, len + 8], (P) => {
    const r = rng(k * 31 + len);
    const pts = [];
    for (let y = 0; y <= len; y += 6) pts.push([Math.sin(y / 18 + k) * 2.5 * (y / len), y]);
    P.add(poly(ribbon(pts, (u) => 1.5 * (1 - u * 0.5), { n: 4 })), LEAF[3], true, { lc: INK.leaf, lw: 0.8 });
    for (let y = 8, s = 1; y < len - 2; y += 9 + r() * 6, s = -s) {
      const x = Math.sin(y / 18 + k) * 2.5 * (y / len);
      P.add(curve([[x, y], [x + s * 4, y - 3], [x + s * 8, y + 1], [x + s * 4, y + 4]]), r() < 0.5 ? LEAF[2] : LEAF[1], true, { lc: INK.leaf, lw: 0.7 });
    }
    if (r() < 0.4) P.add(ell(pts[pts.length - 1][0], len + 1, 2.4, 2.4), SAKURA[2], true, { lc: SAKURA[3], lw: 0.7 });
  }, { out: INK.leaf, lw: 0.8 });
}

// A tuft of grass blades (planted at its foot), and a flower cluster: drawn swaying (index.js).
export function tuftPiece(k) {
  return piece(`sg:tuft:${k}`, [-12, -22, 12, 2], (P) => {
    const r = rng(k * 13 + 5);
    const n = 5 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const x = -8 + (16 * i) / (n - 1) + (r() - 0.5) * 2;
      const h = 9 + r() * 10;
      const lean = (x / 8) * 4 + (r() - 0.5) * 3;
      const blade = ribbon([[x, 1], [x + lean * 0.5, -h * 0.55], [x + lean, -h]], (u) => 1.8 * (1 - u) + 0.35, { n: 6 });
      P.detail(poly(blade), i % 2 ? GRASS[3] : GRASS[2]);
    }
  }, { out: INK.grass, lw: 0.8 });
}
export function flowerPiece(k) {
  return piece(`sg:flower:${k}`, [-14, -26, 14, 2], (P) => {
    const r = rng(k * 29 + 3);
    const cols = [[SAKURA[1], SAKURA[3]], ['#fff6c8', '#e8c060'], ['#e0ecff', '#8aa8e0'], ['#ffffff', '#e8b0c0']];
    for (let i = 0; i < 3; i++) {
      const x = -8 + i * 8 + (r() - 0.5) * 3;
      const h = 12 + r() * 10;
      P.stroke([[x, 1], [x + (r() - 0.5) * 3, -h * 0.5], [x + (r() - 0.5) * 2, -h]], LEAF[3], 1.2);
      P.detail(ell(x + 2.5, -h * 0.45, 3, 1.4, -0.5), LEAF[2]);
      const [c0, c1] = cols[Math.floor(r() * cols.length)];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU + r() * 0.3;
        P.add(ell(x + Math.cos(a) * 2.6, -h + Math.sin(a) * 2.6, 2.4, 1.8, a), c0, true, { lc: rgba(c1, 0.8), lw: 0.6 });
      }
      P.detail(ell(x, -h, 1.4, 1.4), c1);
    }
  }, { out: INK.grass, lw: 0.8 });
}

// ---------- the Lookout ----------
// A little island of its own, floating over the playground and the lake: flat grass on top, a rounded clay underside
// hanging deepest toward its east end, thin at its west tip where the beanstalk comes up round it.
// How deep the Lookout's underside hangs at u (0 west tip .. 1 east end), without its lumps (index.js hangs its roots
// from it).
export const LOOK_DEPTH = 160;
export const lookoutDepth = (u) => Math.max(10, LOOK_DEPTH * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.8 * (0.55 + 0.45 * u));
export function lookoutPiece(x0, x1) {
  const w = x1 - x0;
  const depth = LOOK_DEPTH;
  return piece(`sg:lookout:${w}`, [-10, -14, w + 10, depth + 20], (P) => {
    const r = rng(311);
    const under = [];
    for (let i = 12; i >= 0; i--) {
      const u = i / 12;
      const d = depth * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.8 * (0.55 + 0.45 * u) + (i && i < 12 ? (r() - 0.5) * 8 : 0);
      under.push([w * u, Math.max(10, d)]);
    }
    const pts = [[-4, 0], [w + 4, 0], [w + 6, 8], ...under.slice(1, -1), [-4, 10]];
    const path = curve(pts);
    P.add(path, lin(0, 0, 0, depth, [[0, CLAY[1]], [0.3, CLAY[2]], [1, CLAY[4]]]), true, { lc: INK.clay, lw: 1.2 });
    // its soil in wavy layers like the home island's, each its own tone, lit on top, shaded under
    const layer = (k, x) => 34 + k * 30 + Math.sin(x / 90 + k * 1.9) * 5;
    const TINTS = [['#ffe4cc', 0.3], ['#c98a72', 0.16], ['#ffe8d6', 0.22], ['#b8786a', 0.14]];
    const xs = [];
    for (let x = -6; x <= w + 6; x += 10) xs.push(x);
    for (let k = 0; k < 4; k++) {
      const a = xs.map((x) => [x, layer(k, x)]);
      const b = xs.map((x) => [x, layer(k + 1, x)]);
      P.detail(poly([...a, ...b.reverse()]), rgba(...TINTS[k]), { clip: path });
    }
    for (let k = 0; k < 5; k++) {
      const line = xs.map((x) => [x, layer(k, x)]);
      P.band(path, line.map(([x, y]) => [x, y + 4]), 6, rgba(CLAY[4], 0.18));
      P.stroke(line.map(([x, y]) => [x, y - 0.8]), rgba('#fff4e8', 0.5), 1.1, { clip: path });
    }
    // a few stones in two or three little groups (one bigger, smaller ones by it), never sprinkled evenly
    for (let g = 0; g < 3; g++) {
      const gx = w * (0.2 + g * 0.28 + r() * 0.1);
      const gy = 30 + r() * Math.max(10, lookoutDepth(gx / w) - 60);
      for (let i = 0, n = 1 + Math.floor(r() * 3); i < n; i++) {
        const s = i === 0 ? 4 + r() * 3 : 2 + r() * 2.5;
        const x = gx + (r() - 0.5) * 26;
        const y = gy + (r() - 0.5) * 12;
        P.detail(soft([[x - s * 1.3, y + s * 0.5], [x - s, y - s * 0.6], [x + s * 0.7, y - s * 0.8], [x + s * 1.4, y + s * 0.3], [x + s * 0.6, y + s * 0.8]], s), ['#f4d4bc', '#fbe2cc', '#e8c0a4'][i % 3], { clip: path, stroke: rgba(CLAY[4], 0.5), slw: 0.7 });
        P.detail(ell(x - s * 0.25, y - s * 0.42, s * 0.55, s * 0.2), rgba('#ffffff', 0.5), { clip: path });
      }
    }
    const band = poly([[-4, -1], [w + 4, -1], [w + 4, 12], [w * 0.5, 14], [-4, 11]]);
    P.detail(band, lin(0, 0, 0, 14, [[0, GRASS[2]], [1, GRASS[4]]]), { clip: path });
    P.stroke([[-3, 0.5], [w + 3, 0.5]], rgba(GRASS[0], 0.9), 1.4);
    for (let x = 4; x < w - 8; x += 10 + r() * 14) {
      const ww = 8 + r() * 10;
      P.detail(curve([[x, 9], [x + ww * 0.5, 14 + r() * 4], [x + ww, 9], [x + ww * 0.5, 7]]), rgba(GRASS[3], 0.95), { clip: path });
    }
  }, { out: INK.clay, lw: 1.2 });
}

// ---------- clouds ----------
// A cloud mass: a body (`pts`, a closed outline) with billows along the edges named in `edges` ([[ax, ay], [bx, by]]
// pairs: billows bulge out to the left of a → b), each billow its own size, spaced unevenly. One outline round the
// whole (the kit strokes every part, then fills over the inside), shaded as one: light from above, lavender low
// down, a few soft crescents of shade under the bigger billows (never one per billow).
export function cloudMass(pts, edges, seed) {
  const r = rng(seed);
  const path = new Path2D();
  path.addPath(poly(pts));
  const billows = [];
  for (const [[ax, ay], [bx, by]] of edges) {
    const len = Math.hypot(bx - ax, by - ay);
    const nx = (by - ay) / len;
    const ny = -(bx - ax) / len;
    for (let d = 10 + r() * 20; d < len - 10; d += 34 + r() * 40) {
      const rr = 18 + r() * 26;
      const x = ax + ((bx - ax) * d) / len + nx * rr * 0.35;
      const y = ay + ((by - ay) * d) / len + ny * rr * 0.35;
      path.addPath(ell(x, y, rr, rr * (0.78 + r() * 0.14)));
      billows.push([x, y, rr, nx, ny]);
    }
  }
  return { path, billows };
}
function shadeCloud(P, M, clip, y0, y1, seed) {
  const r = rng(seed);
  for (const [x, y, rr, nx, ny] of M.billows) {
    if (rr < 30 || r() < 0.4) continue;
    // a crescent of shade on the billow's far side from the light
    const c = new Path2D();
    c.addPath(ell(x + nx * rr * 0.2, y + Math.max(ny, 0.3) * rr * 0.3, rr * 0.9, rr * 0.7));
    P.detail(c, rgba(CLOUD[4], 0.16), { clip: [clip, ell(x + nx * rr * 0.1, y + rr * 0.25, rr, rr * 0.8)] });
  }
  // light along the top, deepening low down
  P.band(clip, [[-1e4, y0 + 10], [1e4, y0 + 10]], 14, rgba('#ffffff', 0.5));
}

// Heaped: the inside of a big cloud mass painted as rows of round puffs, back to front (each row a little lower, so
// it covers the bottoms of the row behind): every puff lit on its cap, going lavender underneath, with a soft shade
// cast on the puffs behind it and a fine contour over its top, the classic cumulus pile. Never a flat slab.
function heapCloud(P, clip, x0, x1, y0, y1, seed) {
  const r = rng(seed);
  let row = 0;
  for (let y = y0 + 34 + r() * 14; y < y1 + 60; y += 40 + r() * 34, row++) {
    const u = Math.min(1, (y - y0) / Math.max(1, y1 - y0));
    const top = mixHex(CLOUD[0], CLOUD[2], u * 0.6);
    const low = mixHex(CLOUD[2], CLOUD[3], 0.3 + u * 0.5);
    for (let x = x0 - 30 + r() * 60; x < x1 + 40; ) {
      // sizes vary a lot (a few big ones among the small), so it never reads as scales
      const big = r() < 0.28;
      const rx = big ? 70 + r() * 40 : 26 + r() * 30;
      const ry = rx * (0.5 + r() * 0.18);
      const cy = y + (r() - 0.5) * 22 + (big ? ry * 0.3 : 0);
      x += rx * (1.1 + r() * 0.9);
      // the shade it casts on the puffs behind
      P.detail(ell(x, cy - 3, rx + 7, ry + 6), rgba(CLOUD[4], 0.16), { clip });
      // the puff itself
      P.detail(ell(x, cy, rx, ry), lin(0, cy - ry, 0, cy + ry, [[0, top], [0.55, mixHex(top, low, 0.5)], [1, low]]), { clip });
      P.detail(ell(x - rx * 0.16, cy - ry * 0.5, rx * 0.55, ry * 0.3), rgba('#ffffff', 0.6 - u * 0.25), { clip });
      // a fine contour over the top of some of them, thick in the middle and tapering out
      if (r() < 0.45) continue;
      const arc = [];
      const a0 = 1.08 + r() * 0.08;
      const a1 = 1.92 - r() * 0.08;
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (a0 + ((a1 - a0) * i) / 12);
        arc.push([x + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
      }
      P.detail(poly(ribbon(arc, (t) => 1.7 * Math.sin(Math.PI * t) + 0.2, { n: 3 })), rgba(INK.cloud, 0.42 - u * 0.15), { clip });
    }
  }
}

// ---------- the cloud dock and the balloon lift ----------
// A big soft cloud pillar at the west end (billowing out east and west, out of sight below), a wooden deck laid on
// it, its pilings going down into the cloud; the long one runs down to where the net is tied.
export function dockPiece(x0, x1, top, netY, bottom) {
  const w = x1 - x0;
  return piece(`sg:dock:${w}:${bottom}:${netY}`, [x0 - 70, top - 30, x1 + 90, bottom + 10], (P) => {
    const r = rng(77);
    const east = (y) => x1 - 4 + Math.sin(y / 90) * 10;
    const pts = [[x0 - 80, top + 4], [x1 - 10, top + 4]];
    for (let y = top + 30; y <= bottom + 30; y += 40) pts.push([east(y), y]);
    pts.push([x0 - 80, bottom + 30]);
    const edges = [];
    for (let y = top + 18; y < bottom; y += 120) edges.push([[east(y), y], [east(y + 120), y + 120]]);
    const M = cloudMass(pts, edges, 77);
    P.add(M.path, lin(0, top, 0, bottom, [[0, CLOUD[0]], [0.3, CLOUD[1]], [0.75, CLOUD[2]], [1, CLOUD[3]]]), true, { lc: INK.cloud, lw: 1.1 });
    shadeCloud(P, M, M.path, top, bottom, 78);
    // piled up out of round puffs, not a flat slab
    heapCloud(P, M.path, x0 - 80, x1 + 30, top, bottom, 79);
    // the pilings (in front of the cloud, going down into it) and the long one the net is tied to
    for (const [px, len] of [[x0 + 60, 70], [x0 + 170, 70], [x1 - 6, netY - top + 8]]) {
      const p = rectP(px - 5, top, 10, len);
      P.add(p, lin(px - 5, 0, px + 5, 0, [[0, WOOD[2]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
      for (let y = top + 20; y < top + len - 6; y += 26 + r() * 10) P.stroke([[px - 3, y], [px + 2, y + 2]], rgba(WOOD[4], 0.35), 0.8);
      if (len > 100) {
        // its rope lashings where the net hangs
        for (const y of [netY - top - 6, netY - top - 1]) P.stroke([[px - 6, top + y], [px + 6, top + y + 2]], ROPE[2], 2);
      } else {
        // sinking into the cloud: a few front puffs over its foot, never a cut end showing
        const fy = top + len - 4;
        for (const [dx, dy, rr] of [[-12, 4, 13], [3, -2, 16], [16, 5, 11]]) {
          const pf = ell(px + dx, fy + dy, rr, rr * 0.72);
          P.add(pf, lin(0, fy + dy - rr, 0, fy + dy + rr, [[0, CLOUD[0]], [1, CLOUD[2]]]), false);
          P.detail(ell(px + dx - rr * 0.2, fy + dy - rr * 0.35, rr * 0.5, rr * 0.2), rgba('#ffffff', 0.7), { clip: pf });
          const arc = [];
          for (let i = 0; i <= 8; i++) {
            const a = Math.PI * (1.12 + (0.76 * i) / 8);
            arc.push([px + dx + Math.cos(a) * rr, fy + dy + Math.sin(a) * rr * 0.72]);
          }
          P.detail(poly(ribbon(arc, (t) => 1.5 * Math.sin(Math.PI * t) + 0.2, { n: 3 })), rgba(INK.cloud, 0.5));
        }
      }
    }
    // the deck: planks side by side, each its own tone, a lit front edge
    const deck = rectP(x0 - 10, top, w + 10, 10);
    P.add(deck, lin(0, top, 0, top + 10, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
    for (let x = x0 - 10 + 18; x < x1; x += 16 + r() * 6) P.stroke([[x, top + 1], [x, top + 9]], rgba(WOOD[4], 0.45), 0.9);
    P.stroke([[x0 - 9, top + 1.5], [x1 - 1, top + 1.5]], rgba('#ffffff', 0.6), 1.2);
  }, { out: INK.cloud, lw: 1.1 });
}
// The lift: a fat wicker basket on the dock (its ropes and the balloon over it are drawn bobbing: index.js): woven
// in and out, a padded rim, a pink cushion peeking over it and a little bell tied on (its sign stands on the dock).
export function basketPiece() {
  return piece('sg:basket', [-32, -44, 32, 7], (P) => {
    // the cushion inside, peeking over the rim
    P.add(curve([[-18, -32], [-14, -40], [0, -42], [14, -40], [18, -32]]), lin(0, -42, 0, -32, [[0, SAKURA[1]], [1, SAKURA[2]]]), true, { lc: SAKURA[3], lw: 1 });
    const body = curve([[-25, -33], [25, -33], [23, -6], [20, 6], [-20, 6], [-23, -6]]);
    P.add(body, lin(0, -33, 0, 1, [[0, '#f8e0b4'], [0.6, '#e2b47c'], [1, '#c08c5c']]), true, { lc: INK.wood, lw: 1.1 });
    // the wicker: bands of slanted strands, each band leaning the other way (a herringbone), a shade line between
    for (let y = -30, k = 0; y < 6; y += 8, k++) {
      const lean = k % 2 ? 3 : -3;
      for (let x = -26; x < 26; x += 3.2) P.stroke([[x - lean, y], [x + lean, y + 7]], rgba('#fff2d6', 0.5), 0.9, { clip: body });
      P.stroke([[-26, y + 7.6], [26, y + 7.6]], rgba('#9a6c44', 0.5), 0.8, { clip: body });
    }
    // round: lit down its left, shaded down its right
    P.detail(curve([[-25, -33], [-14, -33], [-12, 6], [-20, 6], [-23, -6]]), rgba('#ffffff', 0.18), { clip: body });
    P.detail(curve([[14, -33], [25, -33], [23, -6], [20, 6], [12, 6]]), rgba('#8a5a3a', 0.2), { clip: body });
    // the padded rim and its bell
    P.add(soft([[-28, -37], [28, -37], [29, -30], [-29, -30]], 3), lin(0, -37, 0, -30, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
    P.stroke([[-26, -35], [26, -35]], rgba('#ffffff', 0.5), 0.9);
    P.stroke([[18, -31], [19, -25]], ROPE[3], 0.9);
    P.add(curve([[15.5, -21], [16, -26], [19, -27.5], [22, -26], [22.5, -21]]), lin(0, -28, 0, -21, [[0, '#ffe58a'], [1, '#e0a83a']]), true, { lc: '#b88430', lw: 0.9 });
    P.detail(ell(19, -20.5, 1.4, 1.2), '#b88430');
  }, { out: INK.wood, lw: 1.1 });
}
// The lift's lantern, hanging from its top (0, 0): a round paper lantern, a wooden cap and a pink tassel.
export function liftLanternPiece() {
  return piece('sg:liftlantern', [-8, -2, 8, 20], (P) => {
    P.add(rectP(-2.5, 0, 5, 2.5), WOOD[2], true, { lc: INK.wood, lw: 0.8 });
    const paper = curve([[-2, 2.5], [2, 2.5], [6, 6], [6.5, 9], [5, 12.5], [2, 14], [-2, 14], [-5, 12.5], [-6.5, 9], [-6, 6]]);
    P.add(paper, lin(0, 2, 0, 14, [[0, '#fff6e0'], [1, '#ffcf96']]), true, { lc: '#d8a070', lw: 0.8 });
    P.stroke([[-6, 8.5], [6, 8.5]], rgba('#e08a6a', 0.55), 0.8, { clip: paper });
    P.detail(ell(-2.2, 6.5, 1.6, 2.4), rgba('#ffffff', 0.7));
    P.stroke([[0, 14], [0, 18.5]], SAKURA[3], 1.1);
  }, { out: '#d8a070', lw: 0.8 });
}
export function balloonPiece() {
  return piece('sg:balloon', [-34, -78, 34, 4], (P) => {
    const env = curve([[0, -76], [22, -70], [32, -50], [28, -26], [14, -8], [6, 0], [-6, 0], [-14, -8], [-28, -26], [-32, -50], [-22, -70]]);
    P.add(env, lin(-30, 0, 30, 0, [[0, SAKURA[2]], [0.45, SAKURA[1]], [1, SAKURA[2]]]), true, { lc: SAKURA[3], lw: 1.2 });
    // its gores: cream stripes curving round it
    for (const k of [-0.55, 0, 0.55]) {
      const g = curve([[k * 6, -76], [k * 30 + 6, -50], [k * 22 + 4, -16], [k * 6 + 2, 0], [k * 6 - 2, 0], [k * 22 - 4, -16], [k * 30 - 6, -50]]);
      P.detail(g, rgba('#fff8f0', 0.85), { clip: env });
    }
    P.detail(ell(-12, -56, 7, 12, -0.4), rgba('#ffffff', 0.5), { clip: env });
    P.add(rectP(-6, -2, 12, 5), '#f0c890', true, { lc: INK.wood, lw: 0.9 });
  }, { out: SAKURA[3], lw: 1.2 });
}

// ---------- the rope bridge ----------
// Planks on two ropes, a hand rope either side sagging between the posts (drawn swaying: index.js); the posts.
export function plankRowPiece(w) {
  return piece(`sg:planks:${w}`, [-4, -2, w + 4, 12], (P) => {
    const r = rng(w);
    P.stroke([[-2, 3], [w + 2, 3]], ROPE[3], 2);
    for (let x = 0; x < w - 6; x += 13) {
      const pw = 11;
      const c = [WOOD[1], WOOD[2], mixHex(WOOD[1], WOOD[2], 0.5)][Math.floor(r() * 3)];
      P.add(soft([[x, 0], [x + pw, 0], [x + pw, 6], [x, 6]], 1.5), c, true, { lc: INK.wood, lw: 0.9 });
      P.stroke([[x + 1.5, 1.2], [x + pw - 1.5, 1.2]], rgba('#ffffff', 0.55), 0.8);
    }
  }, { out: INK.wood, lw: 0.9 });
}
export function postPiece(h = 36) {
  return piece(`sg:post:${h}`, [-6, -h - 6, 6, 8], (P) => {
    const p = curve([[-4, 10], [-4, -h + 2], [-2.5, -h - 1], [2.5, -h - 1], [4, -h + 2], [4, 10]]);
    P.add(p, lin(-4, 0, 4, 0, [[0, WOOD[2]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
    P.stroke([[-5, -h + 6], [5, -h + 7]], ROPE[2], 2);
  }, { out: INK.wood, lw: 1 });
}

// ---------- signs ----------
// A board on a post (planted), its words in the garden's own hand; `sub` a smaller aside under it.
export function signPiece(key, text, sub, style = 'sgEdge', h = 40, w = 64) {
  // (the board grows to fit its words, lettering.js letterSign: the box is as wide as the board will be, measured, or
  // a generous guess before the fonts are in)
  const half = Math.max(w, (wordsWidth(text, style) ?? text.length * 7.5) + 12) / 2 + 12;
  return piece(`sg:sign:${key}`, [-half, -h - 30, half, 4], (P) => {
    const post = curve([[-2.5, 6], [-2.5, -h + 4], [2.5, -h + 4], [2.5, 6]]);
    P.add(post, lin(-3, 0, 3, 0, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
    letterSign(P, 0, -h - 6, text, style, w);
    if (sub) letterWords(P, 0, -h + 8, sub, 'sgSmall', w + 10);
  }, { out: INK.wood, lw: 1 });
}
// A board hanging from a rope (the net's JUST IN CASE): drawn swinging (index.js).
export function tagPiece(key, text, style = 'sgTag', w = 44) {
  return piece(`sg:tag:${key}`, [-w / 2 - 10, -4, w / 2 + 10, 26], (P) => {
    P.stroke([[-w / 2 + 6, 9], [0, 0], [w / 2 - 6, 9]], ROPE[3], 1);
    letterSign(P, 0, 15, text, style, w);
  }, { out: INK.rope, lw: 1 });
}

// ---------- the net's lost & found ----------
// A basket sitting in the net with what fell off over the years: a ball, a sock, a kite's tail, an egg cosy.
export function lostFoundPiece() {
  return piece('sg:lostfound', [-30, -52, 30, 4], (P) => {
    const body = curve([[-22, -22], [22, -22], [19, -4], [15, 2], [-15, 2], [-19, -4]]);
    // what's in it (behind the front wall)
    P.add(ell(-9, -24, 8, 8), '#ff9ab8', true, { lc: '#d46a8a', lw: 1 });
    P.detail(ell(-11, -27, 3, 2), rgba('#ffffff', 0.6));
    P.add(curve([[4, -22], [6, -34], [12, -36], [14, -30], [10, -26], [10, -22]]), '#a8d8f8', true, { lc: '#6a9ac8', lw: 1 });
    P.stroke([[14, -24], [20, -30], [17, -36], [23, -40]], '#ffb070', 1.4);
    P.add(body, lin(0, -22, 0, 2, [[0, '#f6dcae'], [1, '#c8996a']]), true, { lc: INK.wood, lw: 1.1 });
    for (let y = -17; y < 0; y += 5) P.stroke([[-20, y], [20, y]], rgba('#a87a50', 0.45), 0.8, { clip: body });
    letterSign(P, 0, -44, 'LOST & FOUND', 'sgTag', 46);
    letterWords(P, 0, -10, '(fell off)', 'sgSmall', 30);
  }, { out: INK.wood, lw: 1.1 });
}

// ---------- the beanstalk ----------
// Two green stems twisting round each other from the grass up past the Lookout's west tip, big soft leaves by turns
// all the way up (each a hand- and foot-hold), curled tendrils, and a last big leaf lolling over the Lookout's edge.
export function stalkPiece(h) {
  return piece(`sg:stalk:${h}`, [-40, -h - 30, 40, 12], (P) => {
    const r = rng(h);
    const stem = (ph, w, c) => {
      const line = [];
      for (let y = 4; y >= -h - 6; y -= 8) line.push([Math.sin(y / 34 + ph) * 5, y]);
      P.add(poly(ribbon(line, (u) => w * (1 - u * 0.35), { n: 4 })), c, true, { lc: INK.leaf, lw: 1 });
      // (a round curled bud at its top, never a point)
      const [tx, ty] = line[line.length - 1];
      P.add(ell(tx, ty, w * 0.75, w * 0.85), c, true, { lc: INK.leaf, lw: 1 });
    };
    stem(Math.PI, 5, LEAF[3]);
    stem(0, 6, LEAF[2]);
    // a soft light down the front stem
    const lit = [];
    for (let y = 2; y >= -h; y -= 8) lit.push([Math.sin(y / 34) * 5 - 1.5, y]);
    P.stroke(lit, rgba(LEAF[0], 0.6), 1.4);
    for (let y = -26, k = 0; y > -h + 10; y -= 50 + r() * 14, k++) {
      const side = k % 2 ? 1 : -1;
      const x = Math.sin(y / 34) * 5;
      const len = 26 + r() * 10;
      const tip = [x + side * len, y - 8 - r() * 8];
      const leaf = curve([[x, y], [x + side * len * 0.35, y - 12], [tip[0], tip[1]], [x + side * len * 0.55, y + 6]]);
      P.add(leaf, lin(x, y - 10, tip[0], tip[1], [[0, LEAF[2]], [1, LEAF[1]]]), true, { lc: INK.leaf, lw: 1 });
      P.stroke([[x, y], [x + side * len * 0.5, y - 5], [tip[0] - side * 4, tip[1] + 1]], rgba(LEAF[4], 0.45), 0.9);
      if (r() < 0.55) {
        const tx = x - side * 4;
        P.stroke([[tx, y - 4], [tx - side * 8, y - 10], [tx - side * 11, y - 6], [tx - side * 8, y - 3], [tx - side * 9, y - 7]], LEAF[3], 1.9);
      }
    }
    // the last big leaf, lolling over the Lookout's edge
    P.add(curve([[0, -h + 2], [14, -h - 14], [36, -h - 10], [30, -h + 2], [14, -h + 4]]), lin(0, -h - 14, 0, -h + 4, [[0, LEAF[1]], [1, LEAF[3]]]), true, { lc: INK.leaf, lw: 1 });
    P.stroke([[2, -h], [18, -h - 6], [30, -h - 4]], rgba(LEAF[4], 0.45), 0.9);
  }, { out: INK.leaf, lw: 1 });
}

// ---------- the rainbow slide ----------
// Six soft bands along the slide's curve (world/garden-shape.js rainbowAt), a white rim each side, a cloud puff where
// it leaves the Lookout and a splash-foam ring where it runs into the lake.
export function rainbowPiece() {
  const pts = [];
  for (let i = 0; i <= 40; i++) pts.push(rainbowAt(i / 40));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs) - 30;
  const x1 = Math.max(...xs) + 60;
  const y0 = Math.min(...ys) - 30;
  const y1 = Math.max(...ys) + 14;
  return piece('sg:rainbow', [x0, y0, x1, y1], (P) => {
    const W = 22;
    const whole = poly(ribbon(pts, () => W + 3, { n: 4, caps: false }));
    P.add(whole, rgba('#ffffff', 0.95), true, { lc: rgba('#c8b8e8', 0.9), lw: 1 });
    RAINBOW_BANDS.forEach((c, i) => {
      const off = -W / 2 + 1.5 + (i + 0.5) * ((W - 3) / RAINBOW_BANDS.length);
      // each band a ribbon offset along the curve's normal
      const band = pts.map((p, k) => {
        const q = pts[Math.min(pts.length - 1, k + 1)];
        const o = pts[Math.max(0, k - 1)];
        const dx = q[0] - o[0];
        const dy = q[1] - o[1];
        const d = Math.hypot(dx, dy) || 1;
        return [p[0] - (dy / d) * off, p[1] + (dx / d) * off];
      });
      P.detail(poly(ribbon(band, () => (W - 3) / RAINBOW_BANDS.length + 0.6, { n: 4, caps: false })), c, { clip: whole });
    });
    // a shine along its top edge
    P.stroke(pts.map((p, k) => {
      const q = pts[Math.min(pts.length - 1, k + 1)];
      const o = pts[Math.max(0, k - 1)];
      const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
      return [p[0] + ((q[1] - o[1]) / d) * (W / 2 - 2), p[1] - ((q[0] - o[0]) / d) * (W / 2 - 2)];
    }), rgba('#ffffff', 0.7), 1.4, { clip: whole });
    // the cloud puff at the top, hooking it onto the Lookout's edge
    const [tx, ty] = pts[0];
    const puff = new Path2D();
    for (const [dx, dy, rr] of [[-6, 2, 12], [8, -2, 14], [20, 4, 10]]) puff.addPath(ell(tx + dx, ty + dy, rr, rr * 0.75));
    P.add(puff, lin(0, ty - 14, 0, ty + 12, [[0, CLOUD[0]], [1, CLOUD[3]]]), true, { lc: INK.cloud, lw: 1 });
    // the splash-foam where it runs into the lake: soft white froth heaped over its end, spreading along the water
    const [ex, ey] = pts[pts.length - 1];
    const foam = new Path2D();
    for (const [dx, dy, rx, ry] of [[-30, 3, 12, 5], [-14, -2, 14, 8], [4, -5, 16, 10], [22, -1, 13, 7], [38, 3, 10, 4.5]]) foam.addPath(ell(ex + dx, ey + dy, rx, ry));
    P.add(foam, lin(0, ey - 14, 0, ey + 6, [[0, '#ffffff'], [1, '#d8ecf8']]), true, { lc: rgba('#8ab8dc', 0.8), lw: 1 });
    P.detail(ell(ex - 2, ey - 9, 9, 2.6), rgba('#ffffff', 0.9), { clip: foam });
    for (const [dx, dy, rr] of [[-20, -12, 2.2], [14, -16, 1.8], [30, -9, 1.5]]) P.add(ell(ex + dx, ey + dy, rr, rr), '#ffffff', true, { lc: rgba('#8ab8dc', 0.7), lw: 0.8 });
  }, { out: '#c8b8e8', lw: 1 });
}

// ---------- the jetty ----------
// A little plank jetty out over the lake from its west bank, its posts going down into the lake's bed (each cut at the
// bed's own line: never set down on it).
export function jettyPiece(x0, w, y, bedOf) {
  return piece(`sg:jetty:${x0}:${w}`, [-6, -46, w + 6, 130], (P) => {
    const r = rng(x0);
    for (const px of [6, w * 0.5, w - 8]) {
      const bed = bedOf(x0 + px) - y + 6;
      if (bed < 10) continue;
      const post = poly([[px - 3.5, 4], [px + 3.5, 4], [px + 3.5, bed], [px - 3.5, bed]]);
      P.detail(post, lin(px - 4, 0, px + 4, 0, [[0, WOOD[2]], [1, WOOD[3]]]));
      P.stroke([[px - 3.5, 4], [px - 3.5, bed]], INK.wood, 1);
      P.stroke([[px + 3.5, 4], [px + 3.5, bed]], INK.wood, 1);
    }
    const deck = rectP(0, 0, w, 7);
    P.add(deck, lin(0, 0, 0, 7, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
    for (let x = 12 + r() * 4; x < w - 4; x += 12 + r() * 4) P.stroke([[x, 1], [x, 6]], rgba(WOOD[4], 0.45), 0.9);
    P.stroke([[1, 1.4], [w - 1, 1.4]], rgba('#ffffff', 0.6), 1.1);
    // a bollard at its end, a coil of rope on it
    P.add(curve([[w - 10, 1], [w - 10, -9], [w - 8, -11], [w - 4, -11], [w - 2, -9], [w - 2, 1]]), WOOD[2], true, { lc: INK.wood, lw: 1 });
    P.stroke([[w - 11, -5], [w - 1, -4]], ROPE[2], 2);
  }, { out: INK.wood, lw: 1 });
}

// ---------- the cloud bank ----------
// The cloud mass in the east: the rain-cloud pool's basin against the island's side and the cloud bank beyond, heaped
// down out of sight. Its top is the walked line exactly; it billows out west under the island and down its sides. One
// outline for the whole bank, painted in stretches (each cut exactly to its own strip, so no seams).
let BANKM = null;
function bankMass(L) {
  const key = `${L.key.length}:${L.POOL.x1}`;
  if (BANKM?.key === key) return BANKM;
  // (the pool's bowl and the rim east of it: never the island's east wall, which the terrain runs up at the pool's edge)
  const top = L.TERRAIN.filter(([x, y]) => x >= L.POOL.x1 && y >= L.RIM);
  const bottom = L.H + 40;
  const x0 = L.POOL.x1;
  // (it reaches well in under the island's east end, so the island sits against cloud there, never over a gap of sky)
  const west = [[x0, L.RIM + 6], [x0 - 90, L.RIM + 40], [x0 - 190, L.RIM + 120], [x0 - 160, L.RIM + 230], [x0 - 220, bottom]];
  const pts = [...top, [L.WIDTH + 60, L.RIM], [L.WIDTH + 60, bottom], ...west.slice().reverse()];
  const edges = [[[x0 - 220, bottom], [x0 - 160, L.RIM + 230]], [[x0 - 160, L.RIM + 230], [x0 - 190, L.RIM + 120]], [[x0 - 190, L.RIM + 120], [x0 - 90, L.RIM + 40]]];
  BANKM = { key, ...cloudMass(pts, edges, 515), top };
  return BANKM;
}
export function bankPiece(L, s0, s1) {
  const bottom = L.H + 20;
  // (each stretch reaches 3 px into its neighbours, painting the same there, so no hairline shows where they meet)
  return piece(`sg:bank:${L.key.length}:${s0}:${s1}`, [s0 - 3, L.RIM - 70, s1 + 3, bottom], (P) => {
    const M = bankMass(L);
    const box = rectP(s0 - 12, L.RIM - 30, s1 - s0 + 24, bottom - L.RIM + 40);
    P.add(M.path, lin(0, L.RIM, 0, bottom, [[0, CLOUD[0]], [0.3, CLOUD[1]], [0.7, CLOUD[2]], [1, CLOUD[3]]]), true, { lc: INK.cloud, lw: 1.1, lineClip: box });
    shadeCloud(P, M, M.path, L.RIM, bottom, 516);
    // piled up out of round puffs, not a slab (one heap for the whole bank, so the stretches meet without a seam)
    heapCloud(P, [M.path, box], L.POOL.x1 - 260, L.WIDTH + 40, L.RIM, bottom, 517);
    // the soft lit top along the walked line, and the pool's bowl rimmed in bright white
    P.stroke(M.top.map(([x, y]) => [x, y + 0.6]), rgba('#ffffff', 0.95), 2);
    P.band(M.path, M.top.map(([x, y]) => [x, y + 6]), 5, rgba('#ffffff', 0.5));
  }, { out: INK.cloud, lw: 1.1 });
}
// A cloud step: a small cloud with a flat soft top to stand on, puffed out underneath.
// A cushion cloud to stand on (its top the platform's line, y = 0): a softly domed top, a puff rising at each end,
// billows of uneven size heaped underneath (a big one or two among small ones, never a row of the same), lit on top,
// lavender underneath, a fine contour over the biggest billows. Returns its outline.
function padCloud(P, w, seed, deep) {
  const r = rng(seed);
  const path = new Path2D();
  path.addPath(curve([[-8, 5], [-5, -1.5], [w * 0.5, -2.5], [w + 5, -1.5], [w + 8, 5], [w + 4, deep * 0.45], [-4, deep * 0.45]]));
  path.addPath(ell(-7, 2, 11, 8));
  path.addPath(ell(w + 7, 2.5, 10, 7.5));
  const billows = [];
  for (let x = -2 + r() * 6; x < w + 4; ) {
    const big = r() < 0.35;
    const rr = big ? deep * (0.42 + r() * 0.16) : deep * (0.2 + r() * 0.14);
    const cx = x + rr * 0.6;
    billows.push([cx, deep * 0.36 + (big ? rr * 0.38 : rr * 0.15) + r() * 4, rr]);
    x += rr * (0.9 + r() * 0.5);
  }
  for (const [x, y, rr] of billows) path.addPath(ell(x, y, rr, rr * 0.74));
  P.add(path, lin(0, -6, 0, deep, [[0, CLOUD[0]], [0.45, CLOUD[1]], [1, CLOUD[3]]]), true, { lc: INK.cloud, lw: 1 });
  P.detail(ell(w * 0.4, 3.5, w * 0.34, 3.6), rgba('#ffffff', 0.85), { clip: path });
  P.detail(ell(w * 0.5, deep * 0.78, w * 0.55, deep * 0.2), rgba(CLOUD[4], 0.22), { clip: path });
  for (const [x, y, rr] of billows.slice().sort((a, b) => b[2] - a[2]).slice(0, 2)) {
    const arc = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (1.15 + (0.7 * i) / 10);
      arc.push([x + Math.cos(a) * rr * 0.92, y + Math.sin(a) * rr * 0.7]);
    }
    P.detail(poly(ribbon(arc, (t) => 1.4 * Math.sin(Math.PI * t) + 0.2, { n: 3 })), rgba(INK.cloud, 0.45), { clip: path });
  }
  return path;
}
export function stepPiece(w, k) {
  return piece(`sg:step:${w}:${k}`, [-24, -12, w + 24, 60], (P) => {
    padCloud(P, w, k * 41 + 7, 40);
  }, { out: INK.cloud, lw: 1 });
}
// The Perch: the highest cloud, a fat cushion on it and a pennant (the Mochi who get up here are very proud).
export function perchPiece(w) {
  return piece(`sg:perch:${w}`, [-24, -78, w + 30, 76], (P) => {
    padCloud(P, w, 919, 56);
    // the cushion
    const cx = w * 0.62;
    P.add(curve([[cx - 22, 1], [cx - 24, -8], [cx - 14, -13], [cx + 14, -13], [cx + 24, -8], [cx + 22, 1]]), lin(0, -13, 0, 1, [[0, SAKURA[1]], [1, SAKURA[2]]]), true, { lc: SAKURA[3], lw: 1 });
    P.detail(ell(cx, -7, 3, 2), SAKURA[3]);
    // the pennant on its pole
    const px = w * 0.22;
    P.add(soft([[px - 2.6, -70], [px + 2.6, -70], [px + 2.6, 4], [px - 2.6, 4]], 1.5), lin(px - 2.6, 0, px + 2.6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    P.add(ell(px, -71, 3.4, 3.4), '#ffd86a', true, { lc: '#d8a840', lw: 0.9 });
  }, { out: INK.cloud, lw: 1 });
}
// ---------- the pool's floaties ----------
// A swim ring (pink and cream stripes, a shine) and a beach ball, floating on the rain-cloud pool (index.js bobs and
// drifts them; the water, drawn over their lower halves, sinks them in).
export function swimRingPiece() {
  return piece('sg:swimring', [-24, -12, 24, 12], (P) => {
    const outer = ell(0, 0, 21, 8);
    P.add(outer, lin(0, -8, 0, 8, [[0, '#fff2f6'], [1, '#f4c4d4']]), true, { lc: SAKURA[3], lw: 1 });
    for (const [a, b] of [[-21, -12], [-2, 6], [13, 21]]) P.detail(curve([[a, -9], [b, -9], [b + 2, 9], [a + 2, 9]]), rgba('#ff8aae', 0.8), { clip: outer });
    // (the hole, the pool showing through it)
    P.detail(ell(0, -1, 10, 3.4), '#b4e4f6', { stroke: SAKURA[3], slw: 0.9 });
    P.detail(curve([[-15, -5], [-6, -7.2], [-4, -6], [-13, -3.6]]), rgba('#ffffff', 0.8));
  }, { out: SAKURA[3], lw: 1 });
}
export function beachBallPiece() {
  return piece('sg:beachball', [-12, -12, 12, 12], (P) => {
    const ball = ell(0, 0, 10, 10);
    P.add(ball, '#fffaf2', true, { lc: '#b8a0b8', lw: 1 });
    for (const [c, a] of [['#ffd86a', -1.9], ['#a8dcf8', 0.2], ['#ff9ab8', 2.3]]) {
      const x = Math.cos(a) * 10;
      const y = Math.sin(a) * 10;
      P.detail(curve([[0, 0], [x * 0.6 - y * 0.3, y * 0.6 + x * 0.3], [x - y * 0.25, y + x * 0.25], [x + y * 0.25, y - x * 0.25], [x * 0.6 + y * 0.3, y * 0.6 - x * 0.3]]), c, { clip: ball });
    }
    P.detail(ell(0, 0, 2.2, 2.2), '#ffffff');
    P.detail(ell(-3.6, -4.2, 2.6, 1.6), rgba('#ffffff', 0.85), { clip: ball });
  }, { out: '#b8a0b8', lw: 1 });
}

// ---------- the cloud bank's pinwheels ----------
// A pinwheel's stick, pushed into the cloud (planted: index.js), and its wheel: four curled sails in two colours round
// a button, drawn once and spun (index.js).
const PIN_COLS = [['#ff9ab8', '#ffd86a'], ['#a8dcf8', '#c8f0a8'], ['#cab8f4', '#ffb4c8'], ['#ffd86a', '#a8dcf8']];
export function pinStickPiece(h) {
  return piece(`sg:pinstick:${h}`, [-4, -h - 4, 4, 6], (P) => {
    P.add(soft([[-1.8, -h], [1.8, -h], [1.8, 6], [-1.8, 6]], 1.2), lin(-1.8, 0, 1.8, 0, [[0, '#fff2e0'], [1, '#d8b088']]), true, { lc: INK.wood, lw: 0.8 });
  }, { out: INK.wood, lw: 0.8 });
}
export function pinWheelPiece(k) {
  const [a, b] = PIN_COLS[k % PIN_COLS.length];
  return piece(`sg:pinwheel:${k}`, [-16, -16, 16, 16], (P) => {
    for (let i = 0; i < 4; i++) {
      const t = (i * Math.PI) / 2;
      const rot = (x, y) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
      // a sail: out from the middle, its tip curled back round (soft, never a point)
      const sail = curve([rot(1, -1), rot(4, -12), rot(10, -13), rot(12.5, -9), rot(11, -5), rot(4, -1.5)]);
      P.add(sail, i % 2 ? b : a, true, { lc: mixHex(i % 2 ? b : a, '#6a5a7a', 0.45), lw: 0.9 });
      P.detail(curve([rot(3, -3), rot(6, -10), rot(9, -10.5), rot(6, -4)]), rgba('#ffffff', 0.35), { clip: sail });
    }
    P.add(ell(0, 0, 2.6, 2.6), '#fff6ea', true, { lc: '#b88a64', lw: 0.8 });
  }, { out: '#8a7a9a', lw: 0.9 });
}
// Where the Perch's pennant is tied on (it flutters: index.js), and the pennant itself, from its pole.
export const perchFlagAt = (w) => [w * 0.22 + 2, -68];
export function pennantPiece() {
  return piece('sg:pennant', [-2, -4, 38, 18], (P) => {
    P.add(curve([[0, 0], [32, 5], [0, 15]]), '#ffd86a', true, { lc: '#d8a840', lw: 1 });
    letterWords(P, 11, 5, 'TOP', 'sgSmall', 18);
  }, { out: '#d8a840', lw: 1 });
}
// A drifting cloud seen near (for the life pass), seeded.
export function puffPiece(k) {
  return piece(`sg:puff:${k}`, [-84, -50, 84, 32], (P) => {
    const r = rng(k * 17 + 1);
    const path = new Path2D();
    const n = 3 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) path.addPath(ell(-44 + (88 * i) / (n - 1), (r() - 0.6) * 14, 20 + r() * 12, 16 + r() * 8));
    path.addPath(ell(0, 8, 54, 14));
    P.add(path, lin(0, -30, 0, 24, [[0, CLOUD[0]], [1, CLOUD[2]]]), true, { lc: rgba(INK.cloud, 0.6), lw: 1 });
    P.detail(ell(-10, -10, 26, 8), rgba('#ffffff', 0.7), { clip: path });
  }, { out: INK.cloud, lw: 1 });
}

// ---------- the egg nest ----------
// A low woven nest of soft twigs and straw by the nursery, where the eggs wait (render/garden.js draws the eggs).
export function nestPiece(w) {
  return piece(`sg:nest:${w}`, [-w / 2 - 8, -30, w / 2 + 8, 4], (P) => {
    const r = rng(w);
    const body = curve([[-w / 2 - 4, -6], [-w / 2 + 6, -12], [w / 2 - 6, -12], [w / 2 + 4, -6], [w / 2 - 2, 3], [-w / 2 + 2, 3]]);
    P.add(body, lin(0, -12, 0, 3, [[0, '#f2d8a4'], [1, '#c8a06a']]), true, { lc: '#a88458', lw: 1 });
    for (let i = 0; i < 26; i++) {
      const x = -w / 2 + r() * w;
      const y = -10 + r() * 11;
      P.stroke([[x - 6, y + 1], [x, y - 1 + (r() - 0.5) * 2], [x + 7, y + 1]], rgba(i % 3 ? '#a8804e' : '#fff0c8', 0.6), 0.9, { clip: body });
    }
    for (let i = 0; i < 7; i++) {
      const x = -w / 2 + 6 + r() * (w - 12);
      P.stroke([[x, -11], [x + (r() - 0.5) * 6, -17 - r() * 3]], '#e8c888', 1);
    }
  }, { out: '#a88458', lw: 1 });
}

// ---------- the Lookout's things ----------
export function telescopePiece() {
  return piece('sg:telescope', [-22, -40, 22, 4], (P) => {
    for (const [a, b] of [[[-12, 2], [0, -18]], [[12, 2], [0, -18]], [[0, 2], [0, -18]]]) P.stroke([a, b], WOOD[3], 2);
    const tube = curve([[-14, -28], [16, -34], [17, -29], [-13, -23]]);
    P.add(tube, lin(0, -34, 0, -23, [[0, '#ffe0a0'], [0.5, '#e8b860'], [1, '#c08a3a']]), true, { lc: '#a8783a', lw: 1 });
    P.add(curve([[13, -36], [19, -37], [20, -27], [14, -26]]), '#f4c870', true, { lc: '#a8783a', lw: 1 });
    P.stroke([[-10, -27], [14, -32]], rgba('#ffffff', 0.6), 1);
    P.add(soft([[-18, -28.5], [-12, -29.5], [-11, -22.5], [-17, -21.5]], 1.8), '#c89448', true, { lc: '#a8783a', lw: 1 });
  }, { out: '#a8783a', lw: 1 });
}
export function benchPiece() {
  return piece('sg:bench', [-32, -30, 32, 4], (P) => {
    for (const x of [-22, 22]) P.add(rectP(x - 2.5, -14, 5, 16), WOOD[3], true, { lc: INK.wood, lw: 1 });
    P.add(soft([[-28, -16], [28, -16], [28, -11], [-28, -11]], 2), WOOD[1], true, { lc: INK.wood, lw: 1 });
    P.add(soft([[-26, -27], [26, -27], [26, -21], [-26, -21]], 2), WOOD[2], true, { lc: INK.wood, lw: 1 });
    for (const x of [-18, 18]) P.add(rectP(x - 2, -27, 4, 13), WOOD[3], true, { lc: INK.wood, lw: 0.9 });
    P.stroke([[-27, -15], [27, -15]], rgba('#ffffff', 0.55), 0.9);
  }, { out: INK.wood, lw: 1 });
}
export function windsockPolePiece() {
  return piece('sg:sockpole', [-6, -64, 6, 4], (P) => {
    P.add(soft([[-2.4, -56], [2.4, -56], [2.4, 4], [-2.4, 4]], 1.4), lin(-2.4, 0, 2.4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    P.add(ell(0, -58, 3.6, 3.6), '#ffd86a', true, { lc: '#c89a40', lw: 0.8 });
  }, { out: INK.wood, lw: 0.9 });
}
// The windsock's cloth, `fill` 0 (limp) to 1 (flying straight out): drawn per frame from a few kept shapes.
export function sockPiece(k) {
  const f = k / 4;
  return piece(`sg:sock:${k}`, [-2, -12, 40, 32], (P) => {
    const len = 30;
    const pts = [];
    for (let i = 0; i <= 4; i++) {
      const u = i / 4;
      const a = (1 - f) * 1.3 * u;
      pts.push([Math.sin(Math.PI / 2 - a) * len * u, Math.cos(Math.PI / 2 - a) * len * u]);
    }
    const W = (u) => 6.4 * (1 - u * 0.3);
    const body = poly(ribbon(pts, W, { n: 4 }));
    P.add(body, '#ffffff', true, { lc: '#c89aa8', lw: 1 });
    for (let i = 0; i < 4; i += 2) {
      const seg = pts.slice(i, i + 2);
      P.detail(poly(ribbon(seg, (u) => W((i + u) / 4) + 0.5, { n: 2, caps: false })), '#ff9ab8', { clip: body });
    }
  }, { out: '#c89aa8', lw: 1 });
}
export function glideBoardPiece(w) {
  return piece(`sg:glide:${w}`, [-12, -32, w + 10, 14], (P) => {
    // a springy board jutting out west, its back end bolted into the Lookout's grass under a cleat
    const board = soft([[-8, 0], [w + 4, 0], [w + 4, 6], [-8, 7]], 2.5);
    P.add(board, lin(0, 0, 0, 7, [[0, '#ffe6b8'], [1, '#d8a46a']]), true, { lc: INK.wood, lw: 1 });
    for (let x = 4; x < w; x += 14) P.detail(rectP(x, 2, 7, 2.5), rgba('#ff9ab8', 0.7));
    P.stroke([[-6, 1.2], [w + 2, 1.2]], rgba('#ffffff', 0.6), 1);
    // its little flag at the tip
    P.add(soft([[-7.4, -26], [-2.6, -26], [-2.6, 2], [-7.4, 2]], 1.4), lin(-7.4, 0, -2.6, 0, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.8 });
    P.add(ell(-5, -27, 3, 3), '#ffd86a', true, { lc: '#d8a840', lw: 0.8 });
    P.add(curve([[-3, -25], [13, -21], [-3, -15]]), '#a8dcf8', true, { lc: '#6a9ac8', lw: 0.9 });
    const cleat = soft([[w - 14, -5], [w + 6, -5], [w + 7, 8], [w - 15, 8]], 3);
    P.add(cleat, lin(0, -5, 0, 8, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
    for (const bx of [w - 8, w]) P.add(ell(bx, 1.5, 1.6, 1.6), '#c8b8a8', true, { lc: '#8a7a6a', lw: 0.6 });
  }, { out: INK.wood, lw: 1 });
}
// A kite (on its string from the bench): diamond, a bow tail.
export function kitePiece(k) {
  const c = [['#ffb4c8', '#e07a9a'], ['#b4dcff', '#6a9ad8']][k % 2];
  return piece(`sg:kite:${k}`, [-14, -16, 14, 18], (P) => {
    const body = poly([[0, -14], [11, -1], [0, 14], [-11, -1]]);
    P.add(body, lin(-10, 0, 10, 0, [[0, c[0]], [1, mixHex(c[0], c[1], 0.4)]]), true, { lc: c[1], lw: 1 });
    P.stroke([[0, -14], [0, 14]], rgba(c[1], 0.6), 0.8);
    P.stroke([[-11, -1], [11, -1]], rgba(c[1], 0.6), 0.8);
    P.detail(poly([[0, -12], [9, -1], [0, -1]]), rgba('#ffffff', 0.35));
  }, { out: c[1], lw: 1 });
}
// A lantern on a post (the Lookout's), its paper lit at dusk (index.js glows it).
export function lanternPiece() {
  return piece('sg:lantern', [-10, -58, 10, 4], (P) => {
    P.add(rectP(-1.8, -48, 3.6, 52), WOOD[2], true, { lc: INK.wood, lw: 0.9 });
    P.stroke([[0, -48], [7, -50]], WOOD[3], 1.6);
    const paper = curve([[3, -46], [11, -46], [13, -38], [11, -30], [3, -30], [1, -38]]);
    P.add(paper, lin(0, -46, 0, -30, [[0, '#fff4dc'], [1, '#ffd6a0']]), true, { lc: '#d8a070', lw: 0.9 });
    P.stroke([[2, -38], [12, -38]], rgba('#e08a6a', 0.6), 1);
  }, { out: INK.wood, lw: 0.9 });
}
// The rain-cloud over the pool: a soft grey-blue cloud (its drizzle drawn falling: index.js).
export function rainCloudPiece() {
  return piece('sg:raincloud', [-80, -40, 80, 30], (P) => {
    const path = new Path2D();
    for (const [dx, dy, rr] of [[-48, 4, 22], [-20, -12, 28], [14, -16, 30], [44, -2, 24], [62, 8, 16]]) path.addPath(ell(dx, dy, rr, rr * 0.8));
    path.addPath(ell(4, 12, 66, 13));
    P.add(path, lin(0, -40, 0, 26, [[0, '#f0f4ff'], [1, '#b8c6e4']]), true, { lc: '#9aa8cc', lw: 1.1 });
    P.detail(ell(-12, -18, 30, 9), rgba('#ffffff', 0.7), { clip: path });
    P.detail(ell(10, 18, 60, 8), rgba('#8a98c0', 0.25), { clip: path });
  }, { out: '#9aa8cc', lw: 1.1 });
}
// A root dangling from the underside (drawn swaying: index.js), and a pebble floating under the island.
export function rootPiece(len, k) {
  // (a wavy tendril from a thick root-end tucked into the clay, tapering to a hair-fine curl, two or three rootlets
  // off it; never a straight peg)
  return piece(`sg:root:${len}:${k}`, [-16, -4, 16, len + 8], (P) => {
    const r = rng(k * 7 + len);
    const dir = k % 2 ? 1 : -1;
    const pts = [];
    for (let y = 0; y <= len; y += 4) {
      const u = y / len;
      pts.push([Math.sin(y / 9 + k) * 3.2 * u + dir * u * u * 4, y]);
    }
    // the curl at its tip
    const [tx, ty] = pts[pts.length - 1];
    pts.push([tx + dir * 3, ty + 2.5], [tx + dir * 5, ty], [tx + dir * 4, ty - 2]);
    P.add(poly(ribbon(pts, (u) => 3 * (1 - u) ** 1.3 + 0.45, { n: 5 })), lin(0, 0, 0, len, [[0, '#d09a78'], [1, '#e8bc98']]), true, { lc: '#a87458', lw: 0.7 });
    for (let i = 0, n = 2 + Math.floor(r() * 2); i < n; i++) {
      const [x, y] = pts[Math.floor(pts.length * (0.25 + i * 0.22))];
      const s = (i % 2 ? 1 : -1) * dir;
      P.add(poly(ribbon([[x, y], [x + s * 4, y + 3], [x + s * 6, y + 7 + r() * 3]], (u) => 1.2 * (1 - u) + 0.35, { n: 3 })), '#dcaa86', true, { lc: '#a87458', lw: 0.6 });
    }
    // a light down its upper part
    P.stroke(pts.slice(1, Math.floor(pts.length * 0.5)).map(([x, y]) => [x - 0.6, y]), rgba('#fff0e0', 0.55), 0.7);
  }, { out: '#a87458', lw: 0.7 });
}
export function pebblePiece(k) {
  return piece(`sg:pebble:${k}`, [-16, -12, 16, 14], (P) => {
    const r = rng(k * 23 + 9);
    const s = 6 + r() * 6;
    const p = soft([[-s * 1.2, -s * 0.2], [-s * 0.5, -s * 0.8], [s * 0.8, -s * 0.6], [s * 1.2, s * 0.2], [s * 0.2, s * 0.9], [-s * 0.8, s * 0.6]], s * 0.6);
    P.add(p, lin(0, -s, 0, s, [[0, '#f6dcc4'], [0.5, CLAY[2]], [1, CLAY[3]]]), true, { lc: INK.clay, lw: 1 });
    P.detail(curve([[-s, -s * 0.3], [0, -s * 0.85], [s, -s * 0.4], [0, -s * 0.2]]), GRASS[2], { clip: p });
    P.detail(ell(-s * 0.3, -s * 0.1, s * 0.3, s * 0.18), rgba('#ffffff', 0.5), { clip: p });
  }, { out: INK.clay, lw: 1 });
}
