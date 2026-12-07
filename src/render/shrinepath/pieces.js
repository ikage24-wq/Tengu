// The Fox Shrine Path's pieces (index.js places them where layout.js says), every one drawn new for the hill (the
// player, 2026-12-06: "never reuse props and drawings for now, always create new hd ones"). Leaf Money (2026-12-07):
// to the foxes leaves are money, so the hill's middle is their bank, the Great Maple: its trunk the vault, its four
// boughs the ledges you climb, its crown the bank's whole fortune, forever falling off. The pieces: the hill's earth
// and its stone stair, the stair's one tunnel of red gates, the great gate at the foot, the Great Maple (trunk, boughs
// and vault in one piece), its crown's leaf masses, its vines, the vault's brass door, the exchange booth, the
// reserves, the forgotten Fox Shrine on the summit (its stone lanterns, its fox guardians, its charm seal, its bells),
// the doors and the lamps. Each is painted once (bossart/kit.js pieces), at the softer standard: thin soft outlines in
// each thing's own tone (never near-black), no blob rows, small detail without outlines. Local y 0 is the floor line;
// whatever stands on a floor runs on below it so the painter can plant it (cut at the floor, no bottom outline). The
// light: the sun low in the west at dusk, so west faces and top edges hold a warm rim, east faces rosy-violet shade.
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { SHRINE, GATE, GREAT, TREE } from './layout.js';

// the hill's own colours, light to deep: warm autumn earth, honey granite, moss, the gates' vermilion, black lacquer,
// maple red, cedar wood, paper, straw, pampas gold (gold dusk light, so nothing here goes the Ruins' lilac)
export const EARTH = ['#fff0d8', '#f6d6aa', '#e2b27e', '#bc845c', '#8a5a48'];
export const STONE = ['#fdf7ec', '#ece0cc', '#d0bea4', '#a8947c', '#7c6858'];
export const MOSS = ['#f2f8d0', '#d4e49a', '#a4c47a', '#74985e', '#52704e'];
export const VERM = ['#ffe6d8', '#ffa07c', '#f06a4a', '#c8463c', '#8c303a'];
export const LACQ = ['#8e7c80', '#62525a', '#463a44'];
export const MAPLE = ['#ffe6b8', '#ffbc74', '#f88a50', '#e05c44', '#a83c44'];
export const WOOD = ['#fbe8d6', '#e2c09c', '#bc9270', '#8e6852', '#664a48'];
export const PAPER = ['#fffdf6', '#fff4e4', '#f2dcc8', '#cdb4a8'];
export const STRAW = ['#fff4d0', '#f4d890', '#d8b468', '#a8844e', '#7a6040'];
const PAMPAS = ['#fffaf0', '#f8ead0', '#e8cfa0', '#c4a874'];
export const RIM = '#ffe2b0';
// (the hill's ink: a soft warm plum, never near-black)
export const INK = '#7a5058';
const DINK = '#5e4450';
const F = () => (lettersReady() ? 'f' : 'n');
const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const sideLit = (x0, x1, R, a = 1, b = 3) => lin(x0, 0, x1, 0, [[0, R[a]], [0.55, R[a + 1]], [1, R[b]]]);
const vgrad = (y0, y1, R, a = 1, b = 3) => lin(0, y0, 0, y1, [[0, R[a]], [1, R[b]]]);

// A maple leaf at (x, y), `s` across, turned `a`: five full, rounded lobes (the top one longest, the lowest two small)
// on a deep heart at its stem, no outline: a leaf, never a star.
const LOBES = [[-90, 1], [-38, 0.86], [-142, 0.86], [12, 0.56], [168, 0.56]].sort((p, q) => ((p[0] + 360) % 360) - ((q[0] + 360) % 360));
function mapleLeaf(P, x, y, s, a, col, clip) {
  P.detail(curve(leafPts(x, y, s, a)), col, clip ? { clip } : {});
}
// The maple leaf's outline points (`sy` squashes it, for a leaf lying flat seen from the side).
function leafPts(x, y, s, a, sy = 1) {
  const pts = [];
  const at = (deg, rr) => {
    const u = (deg * Math.PI) / 180 + a;
    return [x + Math.cos(u) * rr * s, y + Math.sin(u) * rr * s * sy];
  };
  for (let i = 0; i < LOBES.length; i++) {
    const [d, l] = LOBES[i];
    const [nd] = LOBES[(i + 1) % LOBES.length];
    const gap = ((nd - d + 360) % 360) || 360;
    pts.push(at(d - 13, l * 0.78), at(d, l), at(d + 13, l * 0.78));
    pts.push(at(d + gap / 2, gap > 100 ? 0.2 : 0.42));
  }
  return pts;
}
// A small leaf (fern leaflet, vine leaf) at (x, y) pointing along `a`, no outline.
function leaf(P, x, y, s, a, col, clip) {
  const c = Math.cos(a);
  const n = Math.sin(a);
  const pt = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
  P.detail(curve([pt(0, 0), pt(0.5, -0.6), pt(1.1, -0.35), pt(1.5, 0), pt(1.1, 0.35), pt(0.5, 0.6)]), col, clip ? { clip } : {});
}
// A fern growing up from (x, y): a few arching fronds, leaflets along each, two greens.
function fern(P, x, y, s, r, clip) {
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42 + (r() - 0.5) * 0.2;
    const len = (18 + r() * 12) * s;
    const bend = (i - (n - 1) / 2) * 0.5;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      const aa = a + bend * u * u;
      pts.push([x + Math.cos(aa) * len * u + bend * 3 * u * u * s, y + Math.sin(aa) * len * u + u * u * 6 * s]);
    }
    P.stroke(pts, rgba(MOSS[4], 0.85), 1.1 * s, clip ? { clip } : {});
    for (let k = 1; k < 6; k++) {
      const [px, py] = pts[k];
      const [qx, qy] = pts[k + 1];
      const d = Math.atan2(qy - py, qx - px);
      const ls = (4.4 - k * 0.5) * s;
      for (const sd of [-1, 1]) leaf(P, px, py, ls, d + sd * 1.05, k % 2 ? MOSS[2] : MOSS[3], clip);
    }
  }
}
// A grass tuft of soft blades from (x, y).
function tuft(P, x, y, h, r, col, clip) {
  for (let k = 0; k < 4; k++) {
    const dx = (k - 1.5) * 2.4;
    const lean = (k - 1.5) * 0.35 + (r() - 0.5) * 0.3;
    P.stroke([[x + dx, y + 1], [x + dx + lean * h * 0.4, y - h * 0.6], [x + dx + lean * h, y - h * (0.85 + r() * 0.3)]], col, 1.3, clip ? { clip } : {});
  }
}

// ---------- the hill ----------
// The hill's height at x on its terrain line `pts`.
export function lineAt(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [bx, by] = pts[i];
    if (x <= bx) {
      const [ax, ay] = pts[i - 1];
      return bx === ax ? Math.min(ay, by) : ay + ((by - ay) * (x - ax)) / (bx - ax);
    }
  }
  return pts[pts.length - 1][1];
}
// The hill's body under its line, from x0 to x1 of the map (`pts` the terrain line, down to `bottom`; `stair` the
// stair's stretch, its stone painted by stairPiece): warm autumn earth in soft strata that follow the surface, a turf
// lip along the level ground with grass leaning over it, stones bedded in it, roots wandering down, ferns and red-leaved
// shrubs along the summit's flank, fallen maple leaves on the turf (thicker under the Great Maple, `tree` its x).
export function hillPiece(x0, x1, bottom, pts, stair, tree) {
  const key = `sp:hill2:${x0}:${x1}:${bottom}:${pts.map((p) => p.join(',')).join(';')}:${tree}`;
  const top = Math.min(lineAt(pts, x0), lineAt(pts, x1), ...pts.filter(([px]) => px > x0 && px < x1).map((p) => p[1]));
  return piece(key, [x0 - 8, top - 30, x1 + 8, bottom + 2], (P) => {
    const r = rng(x0 + 41);
    const at = (x) => lineAt(pts, x);
    const xs = [x0 - 6];
    for (const [px] of pts) if (px > x0 - 6 && px < x1 + 6) xs.push(px);
    xs.push(x1 + 6);
    const line = xs.map((x) => [x, at(x)]);
    const land = poly([...line, [x1 + 6, bottom], [x0 - 6, bottom]]);
    // (the earth lightest just under the turf and deeper the further down, measured from the surface itself, never
    // from this stretch's own top: so the stretches meet without a seam; each layer runs well past the stretch's ends
    // so its soft edge never shows at a join)
    const wide = (d) => {
      const out = [];
      for (let x = x0 - 90; x <= x1 + 90; x += 24) out.push([x, at(x) + d]);
      return out;
    };
    const floor = [[x1 + 90, bottom + 400], [x0 - 90, bottom + 400]];
    P.add(land, EARTH[2], false);
    P.detail(poly([...wide(-30), ...wide(44).reverse()]), rgba(EARTH[1], 0.85), { clip: land, blur: 12 });
    P.detail(poly([...wide(240), ...floor]), rgba(EARTH[3], 0.7), { clip: land, blur: 40 });
    P.detail(poly([...wide(500), ...floor]), rgba(mixHex(EARTH[3], EARTH[4], 0.5), 0.65), { clip: land, blur: 50 });
    // strata following the surface, each a little wavy, light and deep in turn
    const sample = (d, wob) => {
      const out = [];
      for (let x = x0 - 6; x <= x1 + 6; x += 24) out.push([x, at(x) + d + Math.sin(x * 0.011 + wob) * 5 + Math.sin(x * 0.03 + wob * 2) * 2]);
      return out;
    };
    // the strata: bands of earth one under another, each its own warm tone (deeper as they go down), a lit seam along
    // the top of each and a shadow under it, pebbles caught along some seams
    const STRATA = [[26, '#f2c896', 0.5], [62, '#e4ad80', 0.55], [112, '#efbd8c', 0.4], [168, '#d39672', 0.55], [236, '#dfa47c', 0.45], [316, '#c2826a', 0.55], [410, '#b07466', 0.55]];
    for (const [i, [d, col, a]] of STRATA.entries()) {
      const upper = sample(d, i * 1.7);
      const lower = sample(STRATA[i + 1]?.[0] ?? d + 140, (i + 1) * 1.7);
      P.detail(poly([...upper, ...[...lower].reverse()]), rgba(col, a), { clip: land });
      P.band(land, upper.map(([x, y]) => [x, y + 2.4]), 3.4, rgba(EARTH[4], 0.16), { blur: 1.5 });
      P.band(land, upper, 1.5, rgba(RIM, 0.32));
      if (i % 2) for (let k = 0; k < upper.length; k += 2 + Math.floor(r() * 4)) {
        const [qx, qy] = upper[k];
        const ps = 2 + r() * 2.4;
        P.detail(ell(qx + r() * 10, qy + 2 + r() * 3, ps * 1.3, ps), rgba(STONE[r() < 0.5 ? 2 : 3], 0.9), { clip: land, stroke: rgba(STONE[4], 0.5), slw: 0.7 });
      }
    }
    // the stair's stretch is stone: the earth under it a shade deeper
    if (stair) P.detail(poly([[stair.x0, stair.y0 + 30], [stair.x1, stair.y1 + 30], [stair.x1 + 40, stair.y1 + 120], [stair.x0 + 40, stair.y0 + 120]]), rgba(EARTH[4], 0.12), { clip: land, blur: 10 });
    // bedded stones: soft, in twos and threes, never a row
    for (let x = x0 + r() * 120; x < x1 - 40; x += 150 + r() * 200) {
      const y = at(x) + 50 + r() * 140;
      const n = 1 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) {
        const px = x + k * (24 + r() * 18);
        const py = y + (r() - 0.5) * 16;
        const s = (k ? 7 : 11) + r() * (k ? 8 : 12);
        // (wholly inside this stretch, never cut at its end)
        if (px + s * 1.4 > x1 - 2 || px - s * 1.4 < x0 + 2) continue;
        const st = soft([[px - s * 1.3, py + s * 0.5], [px - s, py - s * 0.6], [px + s * 0.8, py - s * 0.7], [px + s * 1.3, py + s * 0.4]], s * 0.7);
        P.add(st, lin(px - s, py - s, px + s, py + s, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.8, lc: STONE[4], clip: land });
        P.band(st, [[px - s, py - s * 0.45], [px + s * 0.6, py - s * 0.55]], 1.4, rgba(RIM, 0.6));
      }
    }
    // roots wandering down out of the turf
    for (let x = x0 + 80 + r() * 200; x < x1 - 60; x += 300 + r() * 260) {
      if ((stair && x > stair.x0 - 20 && x < stair.x1 + 20) || x > x1 - 75) continue;
      const y = at(x) + 10;
      const rp = [[x, y]];
      for (let k = 1; k < 6; k++) rp.push([x + k * 12 + Math.sin(k * 1.7 + x) * 5, y + k * 9]);
      P.band(land, rp, (u) => 3.2 * (1 - u) + 0.6, rgba(WOOD[4], 0.3));
    }
    // the turf lip along the level ground (and the rise up onto the plateau), its blades leaning over the earth
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1];
      const [bx, by] = line[i];
      if (stair && ax >= stair.x0 - 1 && bx <= stair.x1 + 1) continue;
      const lip = [[ax, ay + 3], [bx, by + 3]];
      P.band(land, lip, 7, MOSS[2]);
      P.band(land, [[ax, ay + 0.8], [bx, by + 0.8]], 2.2, rgba(MOSS[0], 0.9));
      P.band(land, [[ax, ay + 7], [bx, by + 7]], 2, rgba(MOSS[4], 0.35));
      // (its grass tufts are drawn live, rippling in the breeze: index.js GRASS; the same draws are spent here so the
      // rest of the hill's scatter stays where it was)
      for (let x = ax + r() * 14; x < bx; x += 9 + r() * 12) for (let k = 0; k < 10; k++) r();
    }
    // the summit's flank (east of the stair, under the summit): ferns, red shrubs and a few boulders on its face
    if (stair) {
      for (let x = Math.max(x0, stair.x1 + 60); x < x1 - 30; x += 110 + r() * 120) {
        const y = stair.y1 + WALL_H + 50 + r() * 240;
        if (r() < 0.45) fern(P, x, y, 1.1 + r() * 0.4, r, land);
        else for (let k = 0; k < 7; k++) mapleLeaf(P, x + (r() - 0.5) * 26, y - r() * 16, 4 + r() * 2, r() * TAU, [MAPLE[2], MAPLE[3], MAPLE[4]][k % 3], land);
      }
    }
    // fallen maple leaves on the turf, thick under the Great Maple, sparse elsewhere
    for (let x = x0 + r() * 30; x < x1; x += 10 + r() * 34) {
      if (stair && x > stair.x0 && x < stair.x1) continue;
      const near = tree == null ? 0 : Math.max(0, 1 - Math.abs(x - tree) / 520);
      if (r() > 0.18 + near * 0.8) continue;
      const [ly, ls, la, lc] = [at(x) + 1 + r() * 2, 2.6 + r() * 1.6, r() * TAU, [MAPLE[1], MAPLE[2], MAPLE[3], '#f4c25a'][Math.floor(r() * 4)]];
      if (x - ls * 1.4 < x0 - 4 || x + ls * 1.4 > x1 + 4) continue;
      mapleLeaf(P, x, ly, ls, la, lc);
    }
  }, { out: INK, lw: 1 });
}

// ---------- the summit's stone wall ----------
// The summit's front (its top's west end at 0,0 on the summit's edge, running `w` east, `WALL_H` down): a shrine's
// dry-stone wall of fitted granite, every stone its own shape (big and small, lit along its top edge, shaded under),
// tight joints with moss in them, a fern from a crack here and there, a few rain stains down its face, the summit's turf
// along its top with grass leaning over and a vine or two trailing down. Then the hill's earth below it.
export const WALL_H = 112;
// Fitted dry-stone courses filling `clip` from y0 down to y1: rows that wander a little, every stone its own width, lit
// along its top and shaded under, a chip here and there, moss in a joint now and then. `span(y, rh)` gives each row's
// x range. (The summit wall and the stair's side are built of the same courses, so they read as one build.)
function masonry(P, r, clip, span, y0, y1) {
  let y = y0;
  while (y < y1 - 4) {
    const rh = Math.min(y1 - y + 2, 15 + r() * 11);
    const [xa, xb] = span(y, rh);
    let x = xa - r() * 24;
    while (x < xb) {
      const sw = (rh > 20 ? 28 : 18) + r() * 30;
      const j = () => (r() - 0.5) * 3;
      const st = soft([[x + 1.5 + j(), y + 1.5 + j()], [x + sw * 0.55, y + 0.8 + j()], [x + sw - 1.5 + j(), y + 1.8 + j()], [x + sw - 1 + j(), y + rh - 1.5 + j()], [x + sw * 0.45, y + rh - 0.6 + j()], [x + 1 + j(), y + rh - 2 + j()]], Math.min(6, rh * 0.35));
      const tone = r();
      const c0 = tone < 0.3 ? STONE[1] : tone < 0.8 ? mixHex(STONE[1], STONE[2], 0.5) : mixHex(STONE[2], EARTH[2], 0.35);
      P.detail(st, lin(x, y, x + sw * 0.4, y + rh, [[0, c0], [1, mixHex(STONE[3], STONE[2], 0.4)]]), { clip, stroke: rgba(STONE[4], 0.6), slw: 1.1 });
      // (its light and shade kept inside the wall, never on a stone's scrap past its edge)
      P.band(clip, [[x + 4, y + 3], [x + sw * 0.6, y + 2.6], [x + sw - 5, y + 3.2]], 1.6, rgba(RIM, 0.6));
      P.band(clip, [[x + 4, y + rh - 3], [x + sw - 4, y + rh - 3]], 3, rgba(STONE[4], 0.22), { blur: 1 });
      if (r() < 0.12) P.detail(ell(x + sw * (0.3 + r() * 0.4), y + rh * 0.5, 2.4, 1.6), rgba(STONE[4], 0.3), { clip });
      // moss in the joint under it
      if (r() < 0.22) P.detail(curve([[x + sw * 0.2, y + rh - 1], [x + sw * 0.45, y + rh - 3.5], [x + sw * 0.75, y + rh - 1], [x + sw * 0.5, y + rh + 2]]), MOSS[2], { clip });
      x += sw;
    }
    y += rh;
  }
}
// The stair's underside: one straight line from under its foot (-26, 66) to under its top (dx + 26, 60 - dy), its
// slope `underK`. The summit wall's west end follows it on down, so the stair and the wall are one mass of stone.
const underK = (dx, dy) => (dy + 6) / (dx + 52);
// The stair's steps: about STEP wide each, every tread a cut slab TREAD thick on top of the build's courses.
export const STEP = 12;
const TREAD = 6;
const stairSteps = (dx) => Math.max(4, Math.round(dx / STEP));
// (the wall and the stair are one build, drawn as one: one family, so the checks see one build, not a seam)
const build = (pc) => ((pc.family = 'sp:stone'), pc);
// `st` {dx, dy, n}: the stair that arrives at the wall's west end (its top at the wall's 0,0), or null. With a stair, the
// wall's courses run on through the stair's whole side under its treads (stairPiece draws the treads; it's drawn first,
// the wall over it), so the stair and the wall are one build of stone: one set of courses, one outline, no seam.
export function wallPiece(w, st = null) {
  const h = WALL_H;
  const k = st ? underK(st.dx, st.dy) : 0;
  // (the stair's underside in the wall's own frame, and where it reaches the wall's foot)
  const yU = (x) => 60 + (26 - x) * k;
  const xb = st ? 26 - (h + 2 - 60) / k : -4;
  const box = st ? [-st.dx - 34, -10, w + 32, Math.max(h + 16, st.dy + 74)] : [-28, -10, w + 32, h + 16];
  return build(piece(`sp:wall3:${w}:${st ? `${st.dx},${st.dy}` : '-'}`, box, (P) => {
    const r = rng(w + 7);
    let face;
    let span = () => [-4, w + 6];
    let bottom = h;
    if (st) {
      // the stair's side under its treads (each tread TREAD thick), up to the summit's edge, the wall, then back down
      // the stair's underside to its foot
      const { dx, dy } = st;
      const n = stairSteps(dx);
      const run = dx / n;
      const rise = dy / n;
      const top = [[-dx - 26, dy + 4 + TREAD]];
      for (let i = 0; i < n; i++) {
        const y = dy - (i + 0.5) * rise + TREAD;
        top.push([i * run - dx, y + rise], [i * run - dx, y], [(i + 1) * run - dx, y]);
      }
      // (its foot a flat footing course just under the ground, the underside rising off it: no block sunk in the earth)
      const xf = 26 - (dy + 16 - 60) / k;
      face = poly([...top, [0, 2], [w + 6, 2], [w + 6, h + 2], [xb, h + 2], [xf, dy + 16], [-dx - 26, dy + 16]]);
      // (each row as wide as the build is there: from the treads' line to the wall's east end, or to the stair's underside
      // below the wall's foot)
      span = (y, rh) => [Math.max(-dx - 30, (-(y + rh) * dx) / dy - 8), y > h ? 26 - (y - 60) / k + 8 : w + 6];
      bottom = dy + 18;
    } else face = soft([[-4, 2], [w + 6, 2], [w + 6, h + 2], [8, h + 6]], 4);
    P.add(face, lin(0, 0, 0, h, [[0, STONE[2]], [1, mixHex(STONE[3], EARTH[4], 0.3)]]), true, { lw: 1, lc: STONE[4] });
    // the stones, row by row
    masonry(P, r, face, span, 6, bottom);
    // rain stains down its face, ferns from its cracks
    for (let x = 30 + r() * 60; x < w - 20; x += 120 + r() * 160) P.band(face, [[x, 6], [x + 2, h * 0.5], [x - 1, h - 6]], (u) => 5 * (1 - u) + 1, rgba(EARTH[4], 0.1), { blur: 2 });
    for (let x = 60 + r() * 80; x < w - 30; x += 190 + r() * 200) fern(P, x, 20 + r() * (h - 50), 0.8 + r() * 0.3, r, face);
    // the summit's turf along its top, grass leaning over its edge, a vine trailing down now and then
    const turf = curve([[-6, -2], [w + 8, -2], [w + 8, 6], [w * 0.5, 8], [-6, 6]]);
    P.add(turf, lin(0, -2, 0, 8, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
    for (let x = r() * 10; x < w; x += 8 + r() * 10) tuft(P, x, 8, 5 + r() * 5, r, r() < 0.5 ? MOSS[2] : MOSS[3]);
    for (let x = 80 + r() * 100; x < w - 30; x += 160 + r() * 220) {
      const len = 30 + r() * 50;
      const vp = [];
      for (let k = 0; k <= 8; k++) vp.push([x + Math.sin(k * 0.9 + x) * 3, 4 + (k / 8) * len]);
      P.stroke(vp, MOSS[4], 1.4);
      for (let k = 1; k <= 8; k++) leaf(P, vp[k][0], vp[k][1], 4 + r() * 1.5, k % 2 ? 0.6 : Math.PI - 0.6, k > 5 ? MAPLE[3] : MOSS[3]);
    }
  }, { out: STONE[4], lw: 1 }));
}

// ---------- the stair ----------
// The stone stair up the hill's flank (its foot at 0,0, its top at dx,-dy), seen from the side. Its body is the summit
// wall's own courses (wallPiece builds it, so the stair and the wall are one build of stone with one outline); this is
// what sits on it: a cut granite tread on every step (lit along its nose, a shadow tucked under it, its nosing on the
// walking line so your feet fall on the steps), a few fallen leaves, a stone landing at its foot and a threshold stone
// where it meets the summit's turf. (Drawn with the wall, every outline first, so the treads' outlines join the
// wall's: index.js.)
export function stairPiece(dx, dy) {
  return build(piece(`sp:stair3:${dx}:${dy}`, [-34, -dy - 24, dx + 38, 14], (P) => {
    const r = rng(dx + dy);
    const n = stairSteps(dx);
    const run = dx / n;
    const rise = dy / n;
    for (let i = 0; i < n; i++) {
      const x = i * run;
      const y = -(i + 0.5) * rise;
      const tread = soft([[x - 1.5, y], [x + run + 0.3, y], [x + run + 0.3, y + TREAD], [x - 1.5, y + TREAD]], 1.6);
      P.add(tread, lin(0, y, 0, y + TREAD, [[0, STONE[1]], [1, mixHex(STONE[1], STONE[2], 0.7)]]), true, { lw: 1, lc: STONE[4] });
      P.band(tread, [[x - 0.5, y + 1.2], [x + run - 1, y + 1.2]], 1.6, rgba(RIM, 0.8));
      P.band(tread, [[x - 1, y + TREAD - 0.4], [x + run, y + TREAD - 0.4]], 1.2, rgba(STONE[4], 0.5));
      // (the shadow it throws on the courses under it)
      P.detail(poly([[x - 1, y + TREAD], [x + run, y + TREAD], [x + run, y + TREAD + 3.5], [x - 1, y + TREAD + 2]]), rgba(mixHex(STONE[4], DINK, 0.3), 0.22), { blur: 1 });
      if (r() < 0.2) mapleLeaf(P, x + run * (0.3 + r() * 0.4), y - 0.5, 2.4 + r(), r() * TAU, r() < 0.5 ? MAPLE[2] : MAPLE[3]);
    }
    // the landing at the foot, the threshold stone at the top
    const foot = soft([[-30, 6], [-28, -6], [12, -7], [16, 6]], 4);
    P.add(foot, lin(0, -7, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
    P.band(foot, [[-26, -5], [12, -6]], 1.6, rgba(RIM, 0.7));
    // (its edge drawn with it: it lies across the stair and the wall's turf, where their shared outline doesn't reach)
    const sill = soft([[dx - 12, -dy + 6], [dx - 10, -dy - 3], [dx + 30, -dy - 3], [dx + 32, -dy + 8]], 4);
    P.detail(sill, lin(0, -dy - 3, 0, -dy + 8, [[0, STONE[1]], [1, STONE[3]]]), { stroke: STONE[4], slw: 1 });
    P.band(sill, [[dx - 8, -dy - 2], [dx + 28, -dy - 2]], 1.6, rgba(RIM, 0.7));
    P.detail(curve([[dx + 14, -dy - 3], [dx + 24, -dy - 6], [dx + 31, -dy - 2], [dx + 22, -dy + 1]]), MOSS[2]);
  }, { out: STONE[4], lw: 1 }));
}

// ---------- the Great Maple ----------
// Its leaf families, light to deep: gold where the sun catches the top, orange, red, wine in the shade underneath.
export const LEAF = {
  gold: ['#fff4cc', '#ffd884', '#f6b452', '#d88a3e', '#a86436'],
  orange: ['#ffe4b8', '#ffb877', '#f48a4c', '#cf5e3e', '#9a443c'],
  red: ['#ffd6c0', '#f89a6c', '#e4624a', '#b44242', '#843240'],
  wine: ['#f6c0b0', '#dc7a68', '#bc4c4c', '#8c3644', '#682a3e'],
};
const BARK = ['#f4dcc4', '#d6a888', '#ae7e66', '#835a5a', '#5e3e4c'];
// How thick a bough is at `u` along it (0 at the trunk, 1 at its tip), below its walking top: its underside, where the
// paper lanterns hang.
export const boughThick = (u) => {
  const k = Math.max(0, Math.min(1, u));
  return lerp(46, 13, Math.pow(k, 0.8)) + Math.sin(k * Math.PI) * 6;
};
export const boughUnder = (b, x) => b.y + boughThick(Math.abs(x - (b.root === 'right' ? b.x1 : b.x0)) / (b.x1 - b.x0));
// A spray of maple leaves at the end of a twig (x, y), `n` leaves in the family `C`, fanned round it.
function spray(P, x, y, n, C, r, s = 1) {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU + r() * 0.6;
    const d = (3 + r() * 7) * s;
    mapleLeaf(P, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, (4.2 + r() * 2.2) * s, a + Math.PI / 2 + (r() - 0.5) * 0.6, [C[1], C[2], C[2], C[3]][k % 4]);
  }
}
// The tree itself (its trunk's foot at 0,0 on the plateau; planted), one piece so the boughs grow out of the trunk with
// one outline: its root flare humping out of the turf and diving under it, the great trunk (lit along its west side by
// the sunset, its east side in rosy shade, deep furrows of bark with lit ridges, knots), splitting at the top into the
// limbs that hold the crown, and its boughs (`boughs`: each `x0`, `x1` its stretch and `y` its walking top, relative to
// the trunk's foot; `root` the side it grows from) reaching out flat-topped (the ledges): each lit along its top and
// shaded under, a bark collar where it leaves the trunk, bark running along it, a knot, its underside gently waved,
// a twig or two drooping from it with a spray of leaves, tapering to a tip that turns up; moss and fallen leaves on
// their tops; the vault's round hollow in the trunk's foot, its brass frame (the door swings on it).
export function greatMaplePiece(boughs, T = TREE) {
  const key = `sp:tree2:${boughs.map((b) => [b.x0, b.x1, b.y, b.root].join(',')).join(';')}`;
  const minX = Math.min(-T.flare, ...boughs.map((b) => b.x0)) - 40;
  const maxX = Math.max(T.flare, ...boughs.map((b) => b.x1)) + 40;
  const minY = Math.min(...boughs.map((b) => b.y)) - 260;
  return piece(key, [minX, minY, maxX, 60], (P) => {
    const r = rng(77);
    const w = T.trunk;
    const ty = minY + 70;
    // the boughs first (the trunk's fill closes over their roots, so each grows out from inside it)
    const bp = [];
    for (const [i, b] of boughs.entries()) {
      const s = b.root === 'right' ? -1 : 1;
      const rootX = s > 0 ? b.x0 : b.x1;
      const tipX = s > 0 ? b.x1 : b.x0;
      const len = Math.abs(tipX - rootX);
      const wav = (u) => Math.sin(u * 7.3 + i * 1.9) * 2.4 * Math.sin(u * Math.PI);
      const pts = [];
      pts.push([rootX - s * 40, b.y - 6]);
      for (let u = 0; u <= 1.0001; u += 0.05) pts.push([rootX + s * len * u, b.y]);
      pts.push([tipX + s * 16, b.y - 6], [tipX + s * 26, b.y - 22], [tipX + s * 22, b.y - 8], [tipX + s * 8, b.y + 9]);
      for (let u = 1; u >= -0.001; u -= 0.05) pts.push([rootX + s * len * u, b.y + boughThick(u) + wav(u)]);
      // (the collar: the bough's root swells into the trunk)
      pts.push([rootX - s * 6, b.y + 66], [rootX - s * 40, b.y + 96]);
      const p = curve(pts);
      bp.push(p);
      P.add(p, lin(0, b.y - 2, 0, b.y + 56, [[0, BARK[1]], [0.22, BARK[2]], [0.62, BARK[3]], [1, BARK[4]]]), true, { lw: 1.3, lc: BARK[4] });
    }
    // the trunk and its flare, the two limbs into the crown
    const trunk = curve([
      [-T.flare - 30, 50], [-T.flare, 6], [-T.flare + 40, -6], [-w - 40, -24], [-w - 8, -90], [-w, -200], [-w + 6, -330],
      [-w - 4, ty + 150], [-w - 60, ty + 40], [-w - 90, ty - 10], [-w - 40, ty - 6], [-14, ty + 90], [26, ty - 4], [w + 70, ty - 20],
      [w + 90, ty + 30], [w + 10, ty + 140], [w - 4, -330], [w + 2, -200], [w + 10, -90], [w + 44, -26], [T.flare - 40, -8], [T.flare, 6], [T.flare + 30, 50],
    ]);
    P.add(trunk, lin(-w - 40, 0, w + 40, 0, [[0, BARK[1]], [0.22, BARK[2]], [0.62, BARK[3]], [1, mixHex(BARK[3], BARK[4], 0.6)]]), true, { lw: 1.3, lc: BARK[4] });
    const all = new Path2D();
    all.addPath(trunk);
    for (const p of bp) all.addPath(p);
    // the sunset along its west side, the shade down its east side
    P.band(trunk, [[-T.flare + 30, -4], [-w - 30, -40], [-w + 4, -140], [-w + 10, -330], [-w + 4, ty + 150], [-w - 50, ty + 40]], 10, rgba(RIM, 0.6), { blur: 2 });
    P.band(trunk, [[w + 20, -40], [w - 8, -140], [w - 12, -330], [w - 8, ty + 150]], 26, rgba(BARK[4], 0.3), { blur: 6 });
    // deep furrows of bark, each with a lit ridge beside it (wandering, splitting and joining, never ruled lines)
    for (let fx = -w + 10; fx < w - 6; fx += 15 + r() * 8) {
      const ph = r() * TAU;
      let y0 = -20 - r() * 40;
      while (y0 > ty + 170) {
        const segLen = 80 + r() * 160;
        const f = [];
        for (let y = y0; y > Math.max(ty + 160, y0 - segLen); y -= 14) f.push([fx + Math.sin(y * 0.013 + ph) * 5 + Math.sin(y * 0.041 + ph * 2) * 1.6, y]);
        if (f.length > 2) {
          const lit = 1 - (fx + w) / (2 * w);
          P.band(trunk, f, (u) => 2.6 * Math.sin(u * Math.PI) + 0.4, rgba(BARK[4], 0.45));
          P.band(trunk, f.map(([x, y]) => [x - 3.2, y]), (u) => 1.6 * Math.sin(u * Math.PI) + 0.2, rgba(BARK[0], 0.18 + lit * 0.3));
        }
        y0 -= segLen + 20 + r() * 40;
      }
    }
    for (const [kx, ky, kr] of [[-30, -250, 10], [34, -430, 8], [-14, -640, 11], [24, ty + 210, 9]]) {
      if (ky < ty + 160) continue;
      P.detail(ell(kx, ky, kr + 4, kr * 1.5 + 4), rgba(BARK[0], 0.25), { clip: trunk });
      P.detail(ell(kx, ky + 1, kr, kr * 1.5), rgba(BARK[4], 0.55), { clip: trunk });
      P.detail(ell(kx + 1, ky + 3, kr * 0.5, kr * 0.8), rgba('#3e2836', 0.6), { clip: trunk });
    }
    // the boughs: a lit top edge, bark along them, a collar where each leaves the trunk, a knot, twigs with leaves
    for (const [i, b] of boughs.entries()) {
      const p = bp[i];
      const s = b.root === 'right' ? -1 : 1;
      const rootX = s > 0 ? b.x0 : b.x1;
      const tipX = s > 0 ? b.x1 : b.x0;
      const along = (u, d) => [lerp(rootX, tipX, u), b.y + d * boughThick(u)];
      P.band(p, [[rootX, b.y + 1.4], [tipX - s * 4, b.y + 1.4]], 2.4, rgba(RIM, 0.85));
      P.band(p, [[rootX, b.y + 4], [tipX - s * 8, b.y + 3]], 3, rgba(BARK[0], 0.3), { blur: 1 });
      for (const [d, a] of [[0.32, 0.42], [0.55, 0.38], [0.78, 0.34]]) {
        const f = [];
        for (let u = 0.02; u <= 0.94; u += 0.04) {
          const q = along(u, d);
          f.push([q[0], q[1] + Math.sin(u * 13 + d * 9 + i) * 1.3]);
        }
        P.band(p, f, (u) => 1.8 * Math.sin(u * Math.PI) + 0.3, rgba(BARK[4], a));
        P.band(p, f.map(([x, y]) => [x, y - 2.6]), (u) => 1 * Math.sin(u * Math.PI) + 0.2, rgba(BARK[0], 0.2));
      }
      // the collar: the bark wrinkling where the bough leaves the trunk
      for (let k = 0; k < 3; k++) {
        const cx = rootX + s * (8 + k * 7);
        P.band(p, [[cx - s * 2, b.y + 4], [cx + s * 3, b.y + 24], [cx - s * 1, b.y + 44]], 1.6, rgba(BARK[4], 0.35));
      }
      P.band(all, [[rootX - s * 4, b.y + 2], [rootX + s * 10, b.y + 30], [rootX + s * 2, b.y + 62]], 10, rgba(BARK[4], 0.25), { blur: 4 });
      // a knot partway out
      const ku = 0.35 + r() * 0.2;
      const [kx, ky] = along(ku, 0.5);
      P.detail(ell(kx, ky, 7, 5.5), rgba(BARK[4], 0.55), { clip: p });
      P.detail(ell(kx - s, ky - 1.5, 3.6, 2.6), rgba(BARK[0], 0.4), { clip: p });
      // a twig or two drooping from its underside, a spray of leaves on each
      for (const tu of [0.62 + r() * 0.1, 0.86]) {
        const [tx, tyy] = along(tu, 1);
        const C = LEAF[['red', 'orange', 'wine'][(i + Math.round(tu * 3)) % 3]];
        const ex = tx + s * (10 + r() * 8);
        const ey = tyy + 16 + r() * 10;
        P.stroke([[tx, tyy - 2], [tx + s * 5, tyy + 8], [ex, ey]], BARK[3], 2.2);
        P.stroke([[tx + s * 5, tyy + 8], [tx + s * 1, tyy + 14]], BARK[3], 1.3);
        spray(P, ex, ey, 9, C, r);
        spray(P, tx + s * 1, tyy + 16, 5, C, r, 0.8);
      }
      // moss and fallen leaves along its top
      for (let x = rootX + s * (20 + r() * 20); s > 0 ? x < tipX - 20 : x > tipX + 20; x += s * (36 + r() * 46)) {
        const mw = 10 + r() * 16;
        const moss = curve([[x - mw, b.y + 1.5], [x - mw * 0.6, b.y - 2.2], [x - mw * 0.1, b.y - 3.2], [x + mw * 0.4, b.y - 2.4], [x + mw, b.y + 1.5], [x, b.y + 4.5]]);
        P.detail(moss, MOSS[3]);
        P.detail(curve([[x - mw * 0.8, b.y - 0.6], [x - mw * 0.2, b.y - 3], [x + mw * 0.5, b.y - 2], [x, b.y]]), MOSS[1], { clip: moss });
        if (r() < 0.7) mapleLeaf(P, x + (r() - 0.5) * 22, b.y - 0.6, 3 + r() * 1.5, r() * TAU, [MAPLE[2], MAPLE[3], '#f4c25a'][Math.floor(r() * 3)]);
      }
    }
    // the root flare: humps of root out of the turf, each lit on top
    for (const [x, wd] of [[-T.flare + 26, 60], [-w - 30, 46], [w + 30, 50], [T.flare - 30, 56]]) {
      P.band(trunk, [[x - wd * 0.5, 2], [x, -12], [x + wd * 0.5, 2]], 2.4, rgba(RIM, 0.65));
      P.band(trunk, [[x - wd * 0.4, 5], [x, -5], [x + wd * 0.4, 5]], 4, rgba(BARK[4], 0.3), { blur: 1 });
    }
    // moss on the flare's north side, a fern in its crook
    P.detail(curve([[T.flare - 70, -2], [T.flare - 40, -12], [T.flare - 10, -2], [T.flare - 40, 4]]), MOSS[2], { clip: trunk });
    fern(P, -T.flare + 52, 2, 0.9, r);
    // the vault's hollow: a round recess in the trunk's foot, dark inside with the money glimpsed, its brass frame
    const vy = -T.vault;
    const hole = ell(0, vy, T.door, T.door + 4);
    P.detail(ell(2, vy + 2, T.door + 16, T.door + 20), rgba(BARK[4], 0.35), { clip: trunk, blur: 3 });
    P.add(ell(0, vy, T.door + 9, T.door + 13), lin(-T.door, vy - T.door, T.door, vy + T.door, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, { lw: 1.1, lc: BRASS[4] });
    P.detail(hole, rad(4, vy + 6, T.door + 6, [[0, '#4a2c34'], [0.75, '#5e3a3e'], [1, '#7a4c48']]));
    for (let k = 0; k < 16; k++) mapleLeaf(P, (r() - 0.5) * T.door * 1.3, vy + 12 + r() * (T.door - 16), 5 + r() * 3, r() * TAU, rgba([MAPLE[2], MAPLE[3], '#f4c25a'][k % 3], 0.75), hole);
    P.detail(hole, rad(0, vy - 10, T.door, [[0, rgba('#2a1820', 0.0)], [1, rgba('#2a1820', 0.45)]]));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      P.detail(ell(Math.cos(a) * (T.door + 4.5), vy + Math.sin(a) * (T.door + 8.5), 2.2, 2.2), BRASS[0]);
    }
  }, { out: BARK[4], lw: 1.3 });
}
// The brass of the vault, light to deep.
export const BRASS = ['#fff4cc', '#f6d47e', '#dcaa4c', '#aa7a3a', '#7a5432'];
// The vault door (its hinge side's middle at 0,0, the door reaching east across the hollow): round brass, a ring of
// rivets, the wheel with its spokes and hub, a leaf-shaped keyhole plate, two hinges. It hangs a crack open.
export function vaultDoorPiece(R) {
  return piece(`sp:vault:${R}`, [-8, -R - 10, R * 2 + 4, R + 10], (P) => {
    const cx = R - 2;
    const door = ell(cx, 0, R - 4, R + 2);
    P.add(door, lin(0, -R, R * 2, R, [[0, BRASS[0]], [0.35, BRASS[1]], [0.75, BRASS[2]], [1, BRASS[3]]]), true, { lw: 1.2, lc: BRASS[4] });
    P.detail(ell(cx, 0, R * 0.78, R * 0.84), rgba(BRASS[3], 0.3), { clip: door, stroke: rgba(BRASS[4], 0.5), slw: 1 });
    P.detail(ell(cx - R * 0.2, -R * 0.25, R * 0.5, R * 0.42), rgba(BRASS[0], 0.4), { clip: door, blur: 2 });
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      P.detail(ell(cx + Math.cos(a) * (R * 0.9), Math.sin(a) * (R * 0.95), 1.5, 1.5), BRASS[4]);
      P.detail(ell(cx - 0.5 + Math.cos(a) * (R * 0.9), -0.5 + Math.sin(a) * (R * 0.95), 0.7, 0.7), BRASS[0]);
    }
    // the wheel: four spokes, its rim and hub
    const wr = R * 0.4;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + 0.3;
      P.stroke([[cx, 0], [cx + Math.cos(a) * wr, Math.sin(a) * wr]], BRASS[4], 3);
      P.stroke([[cx, 0], [cx + Math.cos(a) * wr, Math.sin(a) * wr]], BRASS[1], 1.5);
    }
    P.detail(ell(cx, 0, wr, wr), 'rgba(0,0,0,0)', { stroke: BRASS[4], slw: 3 });
    P.detail(ell(cx, 0, wr, wr), 'rgba(0,0,0,0)', { stroke: BRASS[1], slw: 1.5 });
    P.add(ell(cx, 0, 4, 4), BRASS[2], true, { lw: 0.9, lc: BRASS[4] });
    // the keyhole plate, leaf-shaped, under the wheel
    mapleLeaf(P, cx, R * 0.66, 5.5, 0, BRASS[3]);
    P.detail(ell(cx, R * 0.64, 1.2, 1.9), '#4a2c34');
    // the two hinges on its west edge
    for (const hy of [-R * 0.5, R * 0.5]) P.add(box(-5, hy - 4, 11, 8, 2), lin(-5, 0, 6, 0, [[0, BRASS[2]], [1, BRASS[4]]]), true, { lw: 0.8, lc: BRASS[4] });
  }, { out: BRASS[4], lw: 1.2 });
}

// One of the crown's leaf masses (its middle at 0,0, about `rx` by `ry`), in its leaf family `fam` (LEAF): built of
// leafy clumps (a ring round its edge, a few inside), each a scalloped puff lit along its upper west rim and shaded
// under, the lower clumps over the upper ones so every clump's lit top shows against the shade of the one behind;
// maple leaves thick along each lit rim and scattered through, more standing out of the edge, so the mass reads as
// foliage and never as a blob.
export function crownPiece(rx, ry, fam, seed) {
  return piece(`sp:crown3:${rx}:${ry}:${fam}:${seed}`, [-rx - 30, -ry - 30, rx + 30, ry + 30], (P) => {
    const r = rng(seed * 13 + rx);
    const C = LEAF[fam];
    const m = Math.min(rx, ry);
    const clumps = [];
    const n = Math.max(5, Math.round((rx + ry) / 40));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (r() - 0.5) * 0.5;
      const cr = m * (0.46 + r() * 0.2);
      clumps.push({ x: Math.cos(a) * (rx - cr * 0.8), y: Math.sin(a) * (ry - cr * 0.8), r: cr });
    }
    for (let i = 0; i < Math.max(2, Math.round(n / 2.5)); i++) clumps.push({ x: (r() - 0.5) * rx * 0.7, y: (r() - 0.7) * ry * 0.6, r: m * (0.55 + r() * 0.15) });
    clumps.sort((p, q) => p.y - q.y);
    for (const c of clumps) {
      // a leafy edge: many small soft scallops
      const k = Math.max(12, Math.round(c.r / 2.6));
      const pts = [];
      for (let j = 0; j < k; j++) {
        const a = (j / k) * TAU;
        const bump = j % 2 ? 0.9 + r() * 0.04 : 1 + r() * 0.06;
        pts.push([c.x + Math.cos(a) * c.r * bump, c.y + Math.sin(a) * c.r * bump * 0.86]);
      }
      const p = curve(pts);
      // (higher clumps catch more light; each lit on top, deeper underneath, never darkening into a rim)
      const lift = Math.max(0, Math.min(1, 0.5 - c.y / (ry * 2)));
      const hi = mixHex(C[1], C[0], lift * 0.6);
      const mid = mixHex(C[2], C[1], lift * 0.7);
      const lo = mixHex(C[3], C[2], lift * 0.5);
      P.add(p, lin(c.x - c.r * 0.3, c.y - c.r, c.x + c.r * 0.2, c.y + c.r, [[0, hi], [0.45, mid], [1, lo]]), true, { lw: 1.1, lc: C[4] });
      P.detail(ell(c.x + c.r * 0.2, c.y + c.r * 0.62, c.r * 0.95, c.r * 0.42), rgba(C[4], 0.26), { clip: p, blur: 5 });
      // the leaves: big and bright along its lit rim, smaller and deeper through its body
      for (let j = 0; j < Math.round(c.r / 2.4); j++) {
        const a = -Math.PI * (0.1 + r() * 0.8);
        const d = c.r * (0.55 + r() * 0.38);
        mapleLeaf(P, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.86, 5.5 + r() * 3.5, r() * TAU, rgba(r() < 0.45 ? C[0] : mixHex(C[1], C[0], 0.4), 0.85), p);
      }
      for (let j = 0; j < Math.round(c.r / 3); j++) {
        const a = r() * TAU;
        const d = c.r * Math.sqrt(r()) * 0.85;
        const y = c.y + Math.sin(a) * d * 0.86;
        mapleLeaf(P, c.x + Math.cos(a) * d, y, 5 + r() * 3, r() * TAU, rgba(y > c.y ? C[3] : C[2], 0.8), p);
      }
    }
    // leaves standing out of the mass's edge (its silhouette broken by leaves)
    for (let j = 0; j < n * 4; j++) {
      const c = clumps[Math.floor(r() * n)];
      const a = Math.atan2(c.y, c.x) + (r() - 0.5) * 1.8;
      const x = c.x + Math.cos(a) * c.r * 0.98;
      const y = c.y + Math.sin(a) * c.r * 0.84;
      mapleLeaf(P, x, y, 5.5 + r() * 3, a + Math.PI / 2 + (r() - 0.5) * 0.8, y < 0 ? C[1] : C[3]);
    }
  }, { out: LEAF[fam][4], lw: 1.1 });
}

// A vine hanging off a bough (its top at 0,0 on the bough's top, down `len`): a twining woody stem wrapped round the
// bough at its top, small leaves along it turning red, a curl at its foot. You climb it.
export function vinePiece(len) {
  return piece(`sp:vine:${len}`, [-16, -6, 16, len + 8], (P) => {
    const r = rng(len);
    const stem = [];
    for (let y = 0; y <= len; y += 8) stem.push([Math.sin(y * 0.06) * 3.2, y]);
    const st = poly(ribbonOf(stem, () => 3.2));
    P.add(st, lin(-3, 0, 3, 0, [[0, '#a6b878'], [1, '#6a7a4e']]), true, { lw: 0.9, lc: '#5a6444' });
    const st2 = [];
    for (let y = 4; y <= len - 6; y += 8) st2.push([-Math.sin(y * 0.06 + 1.2) * 3, y]);
    P.stroke(st2, rgba('#7a8a58', 0.8), 1.4);
    // its wrap round the bough's top
    for (const k of [0, 1]) P.add(curve([[-8, 2 + k * 6], [0, -1 + k * 6], [8, 2 + k * 6], [0, 6 + k * 6]]), '#8a9a62', true, { lw: 0.8, lc: '#5a6444' });
    for (let y = 14; y < len - 4; y += 11 + r() * 6) {
      const s = Math.round(y / 13) % 2 ? 1 : -1;
      const red = y / len;
      const col = mixHex(MOSS[2], MAPLE[3], Math.min(1, red * 0.9 + r() * 0.2));
      leaf(P, Math.sin(y * 0.06) * 3, y, 5 + r() * 2, s > 0 ? 0.5 : Math.PI - 0.5, col);
    }
    P.stroke([[Math.sin(len * 0.06) * 3, len], [4, len + 4], [7, len + 1], [5, len - 2]], '#6a7a4e', 1.6);
  }, { out: '#5a6444', lw: 0.9 });
}

// ---------- the exchange ----------
// The exchange booth (its counter's foot at 0,0; planted), in two pieces so its teller stands between them: the back
// (two cedar posts, a curved shingle roof, its black-lacquer signboard: EXCHANGE in gilt, the small print under it)
// and the front (the counter, its lacquer panel with a gold coin and leaf, a balance on it with a gold coin in one pan
// and a leaf in the other, perfectly level: a fair trade; the stamp pad, the stack of stamped leaves).
export const BOOTH = { post: 78, roof: -150, stack: [50, -47], stamp: [16, -47], scale: -46, teller: [2, -24], lamp: [92, -122] };
export function boothBackPiece() {
  return piece(`sp:boothback:${F()}`, [-112, -206, 112, 8], (P) => {
    for (const s of [-1, 1]) P.add(box(s * BOOTH.post - 4, BOOTH.roof, 8, -BOOTH.roof + 6, 2.5), sideLit(s * BOOTH.post - 4, s * BOOTH.post + 4, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    P.add(box(-BOOTH.post - 4, -112, BOOTH.post * 2 + 8, 6, 2), sideLit(-BOOTH.post, BOOTH.post, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    // the roof: shingles in rows, its eaves swept up at the ends
    const roof = curve([[-108, BOOTH.roof - 2], [-96, BOOTH.roof - 10], [-40, BOOTH.roof - 34], [40, BOOTH.roof - 34], [96, BOOTH.roof - 10], [108, BOOTH.roof - 2], [104, BOOTH.roof + 6], [0, BOOTH.roof - 18], [-104, BOOTH.roof + 6]]);
    P.add(roof, lin(0, BOOTH.roof - 34, 0, BOOTH.roof + 6, [[0, '#9a7c8e'], [1, '#6a5466']]), true, { lw: 1.1, lc: '#4e3c4c' });
    for (const k of [0, 1, 2]) P.band(roof, [[-104 + k * 6, BOOTH.roof + 2 - k * 9], [0, BOOTH.roof - 22 - k * 6], [104 - k * 6, BOOTH.roof + 2 - k * 9]], 1.2, rgba('#c8b0c0', 0.6));
    P.band(roof, [[-96, BOOTH.roof - 11], [-40, BOOTH.roof - 33], [40, BOOTH.roof - 33], [96, BOOTH.roof - 11]], 2, rgba(RIM, 0.5));
    // the signboard on the ridge: black lacquer, a gilt rim, its name in gilt, the small print under it
    const sb = soft([[-66, -204], [66, -204], [66, -168], [-66, -168]], 4);
    P.add(sb, lin(0, -204, 0, -168, [[0, LACQ[1]], [1, LACQ[2]]]), true, { lw: 1.1, lc: '#c89450' });
    P.band(sb, [[-62, -201], [62, -201], [62, -171], [-62, -171], [-62, -201]], 1, rgba('#f4d088', 0.7));
    for (const s of [-1, 1]) P.add(box(s * 40 - 2.5, -170, 5, 16, 1.5), WOOD[3], true, { lw: 0.7, lc: WOOD[4] });
    letterWords(P, 0, -191, 'EXCHANGE', 'spBank');
    letterWords(P, 0, -178, '1 gold = 1 leaf · fair rates!', 'spBankSmall');
  }, { out: WOOD[4], lw: 1 });
}
export function boothFrontPiece() {
  return piece(`sp:boothfront:${F()}`, [-100, -80, 100, 8], (P) => {
    const c = soft([[-90, 6], [-90, -38], [90, -38], [90, 6]], 5);
    P.add(c, sideLit(-90, 90, WOOD, 1, 3), true, { lw: 1.1, lc: WOOD[4] });
    const panel = soft([[-74, -32], [74, -32], [74, -6], [-74, -6]], 4);
    P.add(panel, lin(0, -32, 0, -6, [[0, LACQ[1]], [1, LACQ[2]]]), true, { lw: 0.9, lc: '#c89450' });
    // the emblem: a gold coin and a maple leaf side by side, an equals sign between them
    P.add(ell(-20, -19, 8, 8), lin(-26, -25, -14, -13, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 0.9, lc: BRASS[4] });
    P.detail(ell(-20, -19, 4.6, 4.6), 'rgba(0,0,0,0)', { stroke: rgba(BRASS[4], 0.6), slw: 1 });
    for (const y of [-21.5, -16.5]) P.stroke([[-5, y], [5, y]], '#f4d088', 1.6);
    mapleLeaf(P, 20, -18, 8.5, 0, '#f4d088');
    P.band(c, [[-86, 2], [86, 2]], 2.6, rgba(WOOD[4], 0.25));
    // the counter top
    const top = soft([[-98, -38], [-96, -47], [96, -47], [98, -38]], 3);
    P.add(top, lin(0, -47, 0, -38, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1, lc: WOOD[4] });
    P.band(top, [[-94, -45.5], [94, -45.5]], 1.4, rgba(RIM, 0.8));
    // the balance: a post, a level beam, two pans: a gold coin in one, a leaf in the other
    const bx = BOOTH.scale;
    P.add(box(bx - 2, -72, 4, 26, 1.5), sideLit(bx - 2, bx + 2, BRASS), true, { lw: 0.8, lc: BRASS[4] });
    P.add(box(bx - 10, -50, 20, 4, 1.5), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    P.stroke([[bx - 26, -72], [bx + 26, -72]], BRASS[4], 3);
    P.stroke([[bx - 26, -72], [bx + 26, -72]], BRASS[1], 1.6);
    for (const s of [-1, 1]) {
      P.stroke([[bx + s * 24, -72], [bx + s * 30, -60]], rgba(BRASS[4], 0.8), 0.8);
      P.stroke([[bx + s * 24, -72], [bx + s * 18, -60]], rgba(BRASS[4], 0.8), 0.8);
      P.add(curve([[bx + s * 24 - 9, -60], [bx + s * 24 + 9, -60], [bx + s * 24 + 6, -55], [bx + s * 24 - 6, -55]]), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    }
    P.add(ell(bx - 24, -63, 5, 2.6), BRASS[1], true, { lw: 0.7, lc: BRASS[4] });
    mapleLeaf(P, bx + 24, -63, 5, 0.3, MAPLE[2]);
    // the stamp pad
    P.add(box(BOOTH.stamp[0] - 9, -52, 18, 5, 1.5), '#8c3644', true, { lw: 0.7, lc: '#5a2a34' });
  }, { out: WOOD[4], lw: 1.1 });
}
// The teller's stamp (its foot at 0,0): a lacquered handle on a little block.
export function stampPiece() {
  return piece('sp:stamp', [-6, -18, 6, 1], (P) => {
    P.add(box(-5, -5, 10, 5, 1.2), '#c8463c', true, { lw: 0.7, lc: VERM[4] });
    P.add(curve([[-2.4, -5], [-2.2, -13], [-3.6, -17], [3.6, -17], [2.2, -13], [2.4, -5]]), sideLit(-3, 3, LACQ, 0, 2), true, { lw: 0.7, lc: LACQ[2] });
  }, { out: LACQ[2], lw: 0.7 });
}
// One sealed leaf for the stack (lying flat, its middle at 0,0, seen from the side so squashed): a maple leaf in one
// of the bank's tones, its veins, a little red seal on it.
export function stampedLeafPiece(k) {
  const v = ((k % 6) + 6) % 6;
  return piece(`sp:sleaf2:${v}`, [-12, -7, 12, 7], (P) => {
    const col = [MAPLE[2], '#f4b04e', MAPLE[3], '#f6c45a', MAPLE[2], LEAF.red[2]][v];
    const p = curve(leafPts(0, 0, 9.5, v * 1.05 + 0.4, 0.42));
    P.add(p, lin(0, -4, 0, 4, [[0, mixHex(col, '#fff4d8', 0.25)], [1, col]]), true, { lw: 0.7, lc: MAPLE[4] });
    P.stroke([[-6, 0.6], [6, -0.6]], rgba(MAPLE[4], 0.4), 0.6);
    P.detail(ell(1.5, -0.4, 2.6, 1.3), '#c8463c');
  }, { out: MAPLE[4], lw: 0.7 });
}

// ---------- the reserves ----------
// The bank's reserves (its middle at 0,0; planted): a wide, low woven tray heaped with leaves, layered from the rim up
// in every autumn colour (never a blob: each leaf its own shape), a velvet-rope post either side as a proper bank would
// have, and a clerk's tag on a stick: RESERVES. (The Nekomata asleep on top is a live puppet.)
export const HEAP = { top: -44, half: 46 };
export function reservesPiece() {
  return piece(`sp:reserves:${F()}`, [-64, -80, 78, 8], (P) => {
    const r = rng(303);
    const mound = curve([[-46, -8], [-40, -26], [-24, -40], [0, -46], [24, -40], [40, -26], [46, -8], [0, -4]]);
    P.add(mound, lin(0, -46, 0, -6, [[0, MAPLE[2]], [1, MAPLE[3]]]), true, { lw: 1, lc: MAPLE[4] });
    for (let row = 0; row < 6; row++) {
      const y = -10 - row * 6.4;
      const half = 44 - row * row * 1.1 - row * 2;
      for (let x = -half; x <= half; x += 7 + r() * 3) mapleLeaf(P, x + (r() - 0.5) * 3, y + (r() - 0.5) * 3, 4.6 + r() * 1.8, r() * TAU, [MAPLE[1], MAPLE[2], MAPLE[3], '#f4c25a', LEAF.wine[2]][Math.floor(r() * 5)]);
    }
    P.detail(ell(-14, -30, 18, 9), rgba('#fff4d8', 0.25), { clip: mound, blur: 3 });
    // the woven tray
    const tray = soft([[-56, 6], [-54, -12], [54, -12], [56, 6]], 5);
    P.add(tray, sideLit(-56, 56, STRAW, 1, 3), true, { lw: 1, lc: STRAW[4] });
    for (let x = -52; x < 54; x += 7) P.band(tray, [[x, -12], [x + 3, 6]], 1, rgba(STRAW[4], 0.35));
    P.band(tray, [[-54, -10], [54, -10]], 2, rgba(STRAW[0], 0.7));
    // its tag
    P.add(box(48, -60, 3, 66, 1), sideLit(48, 51, WOOD), true, { lw: 0.7, lc: WOOD[4] });
    const tag = soft([[30, -76], [70, -76], [70, -60], [30, -60]], 2.5);
    P.add(tag, lin(0, -76, 0, -60, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.8, lc: PAPER[3] });
    letterWords(P, 50, -68, 'RESERVES', 'spClerk');
  }, { out: MAPLE[4], lw: 1 });
}

// ---------- the gate tunnels ----------
// One gate of a tunnel, seen side-on and a little from the front (its near post's foot at 0,0 on the path's front
// edge, its far post up and to the east at the path's back): two vermilion posts with black-lacquered feet, the tie
// beam and the great top beam slanting between them, its ends swept up. `seed` gives each its own age and tone.
export function tunnelGatePiece(seed) {
  const H = GATE.h;
  const k = seed % 6;
  return piece(`sp:tgate:${k}`, [-16, -H - 12, 30, 8], (P) => {
    // some new and bright, some old and sun-faded
    const fade = k === 2 || k === 5 ? 0.3 : k === 4 ? 0.15 : 0;
    const V = VERM.map((c) => mixHex(c, '#f8d0c0', fade));
    // seen from a little in front: the far post up and east at the path's back, its beams slanting to it
    const FX = 11;
    const FY = -6;
    const slant = (x, y) => [x, y + (x / FX) * FY];
    // the far post, in its own shade, its black foot
    const far = poly([[FX - 2.2, 3 + FY], [FX - 1.9, -H + FY + 8], [FX + 1.9, -H + FY + 8], [FX + 2.2, 3 + FY]]);
    P.add(far, lin(FX - 2, 0, FX + 2, 0, [[0, V[3]], [1, V[4]]]), true, { lw: 0.7, lc: V[4] });
    P.detail(rectP(FX - 3, FY - 10, 6, 14), LACQ[2], { clip: far });
    // the tie beam through both posts, its ends poking out past them
    const ny = -H + 21;
    const nuki = poly([slant(-6, ny), slant(FX + 6, ny), slant(FX + 6, ny + 4), slant(-6, ny + 4)]);
    P.add(nuki, vgrad(ny, ny + 4, V, 2, 3), true, { lw: 0.7, lc: V[4] });
    // the near post: lit on its west face, its black foot, the dark ring under its top
    const near = poly([[-2.9, 4], [-2.4, -H + 9], [2.4, -H + 9], [2.9, 4]]);
    P.add(near, sideLit(-2.9, 2.9, V), true, { lw: 0.8, lc: V[4] });
    P.band(near, [[-1.4, -H + 10], [-1.6, 2]], 1.1, rgba(V[0], 0.6));
    P.detail(rectP(-4, -12, 8, 18), lin(0, -12, 0, 6, [[0, LACQ[1]], [1, LACQ[2]]]), { clip: near });
    P.band(near, [[-4, -12], [4, -12]], 0.9, rgba(LACQ[0], 0.8));
    P.band(near, [[-4, -H + 12], [4, -H + 12]], 1.6, rgba(LACQ[2], 0.55));
    // the great top beam: black-capped, its ends swept up into horns, the vermilion beam under it
    const kt = -H;
    const kas = curve([[-10, kt - 4.5], [-6, kt], ...[0.25, 0.5, 0.75].map((u) => slant(FX * u, kt + 1)), [FX + 5, kt + FY], [FX + 10, kt + FY - 5], [FX + 9, kt + FY + 2.5], [FX + 5, kt + FY + 8], ...[0.75, 0.5, 0.25].map((u) => slant(FX * u, kt + 9)), [-6, kt + 8.5], [-9.5, kt + 2]]);
    P.add(kas, lin(0, kt - 6, 0, kt + 9, [[0, LACQ[1]], [0.38, LACQ[2]], [0.46, V[2]], [1, V[3]]]), true, { lw: 0.8, lc: V[4] });
    P.band(kas, [[-9, kt - 3.6], [-5, kt + 0.5], slant(FX * 0.5, kt + 1.2), [FX + 5, kt + FY + 0.5], [FX + 9, kt + FY - 4]], 1.2, rgba(LACQ[0], 0.7));
    P.band(kas, [[-5, kt + 4.6], slant(FX + 4, kt + 4.6)], 1, rgba(RIM, 0.5));
  }, { out: VERM[4], lw: 0.8 });
}
// The tunnel's inside (x 0 .. len on its row, y 0 its path line): a soft shade behind the gates, deeper in its middle,

// ---------- the great gate ----------
// The great gate at the hill's foot (its foot at 0,0; planted): two great vermilion posts on stone bases with black-
// lacquered feet, the tie beam through them with wedges, the plaque on its strut carrying a gold fox mask, the top
// beam swept up at its ends under a black-lacquered cap. (Its lanterns, its sacred rope and paper zigzags are drawn
// each frame; the Nekomata in the pilgrim's hat on its top beam is a live puppet.)
export function greatGatePiece() {
  const { post, h } = GREAT;
  return piece('sp:greatgate', [-120, -h - 24, 120, 8], (P) => {
    for (const s of [-1, 1]) {
      const x = s * post;
      const p = poly([[x - 8, 6], [x - 6.5, -h + 26], [x + 6.5, -h + 26], [x + 8, 6]]);
      P.add(p, sideLit(x - 8, x + 8, VERM), true, { lw: 1.2, lc: VERM[4] });
      P.band(p, [[x - 4.5, -h + 28], [x - 5.5, 4]], 2.4, rgba(VERM[0], 0.5));
      P.band(p, [[x + 5, -h + 28], [x + 6, 4]], 2.4, rgba(VERM[4], 0.3));
      P.detail(rectP(x - 9, -26, 18, 32), lin(0, -26, 0, 6, [[0, LACQ[1]], [1, LACQ[2]]]), { clip: p });
      P.band(p, [[x - 9, -26], [x + 9, -26]], 1.4, rgba(LACQ[0], 0.8));
      const base = soft([[x - 14, 8], [x - 13, -8], [x + 13, -8], [x + 14, 8]], 4);
      P.add(base, lin(x - 14, 0, x + 14, 0, [[0, STONE[0]], [0.5, STONE[1]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
      P.band(base, [[x - 11, -6], [x + 11, -6]], 2, rgba(RIM, 0.7));
      P.detail(curve([[x - 13, -7], [x - 4, -10], [x + 4, -7], [x - 3, -3], [x - 12, -3]]), MOSS[2], { clip: base });
    }
    // the tie beam through the posts, a wedge where it passes each
    const ny = -h + 44;
    const nuki = box(-post - 26, ny, (post + 26) * 2, 12, 3);
    P.add(nuki, vgrad(ny, ny + 12, VERM, 1, 3), true, { lw: 1.1, lc: VERM[4] });
    P.band(nuki, [[-post - 24, ny + 2], [post + 24, ny + 2]], 1.6, rgba(RIM, 0.6));
    for (const s of [-1, 1]) P.add(box(s * post + s * 9 - 3, ny - 2, 6, 16, 1.5), WOOD[2], true, { lw: 0.8, lc: WOOD[4] });
    // the plaque's strut, the plaque: black lacquer, a gold rim, a gold fox mask
    P.add(box(-5, -h + 16, 10, 30, 2), sideLit(-5, 5, VERM), true, { lw: 0.9, lc: VERM[4] });
    const pl = soft([[-17, -h + 18], [17, -h + 18], [17, -h + 48], [-17, -h + 48]], 3);
    P.add(pl, lin(0, -h + 18, 0, -h + 48, [[0, LACQ[1]], [1, LACQ[2]]]), true, { lw: 1, lc: '#c89450' });
    P.band(pl, [[-14, -h + 21], [14, -h + 21], [14, -h + 45], [-14, -h + 45], [-14, -h + 21]], 1.2, rgba('#f4d088', 0.8));
    foxMask(P, 0, -h + 34, 0.9, '#f4d088', '#c89450');
    // the top beam: its black cap swept up at both ends, the vermilion beam under it
    const top = curve([[-post - 50, -h - 14], [-post - 30, -h - 2], [post + 30, -h - 2], [post + 50, -h - 14], [post + 48, -h - 4], [post + 30, -h + 8], [-post - 30, -h + 8], [-post - 48, -h - 4]]);
    P.add(top, lin(0, -h - 14, 0, -h + 8, [[0, LACQ[0]], [0.3, LACQ[1]], [0.42, VERM[2]], [1, VERM[3]]]), true, { lw: 1.2, lc: VERM[4] });
    P.band(top, [[-post - 46, -h - 11], [-post - 28, -h - 1], [post + 28, -h - 1], [post + 46, -h - 11]], 2, rgba(RIM, 0.55));
    const sub = box(-post - 34, -h + 9, (post + 34) * 2, 10, 2);
    P.add(sub, vgrad(-h + 9, -h + 19, VERM, 2, 3), true, { lw: 1, lc: VERM[4] });
  }, { out: VERM[4], lw: 1.2 });
}
// A fox mask (the Inari fox's face: pointed ears, a long muzzle, sly eyes), centred at (x, y), `s` its size; `c` its
// fill, `d` its lines.
function foxMask(P, x, y, s, c, d) {
  const S = (px, py) => [x + px * s, y + py * s];
  const face = curve([S(-11, -9), S(-9, -16), S(-4, -8), S(4, -8), S(9, -16), S(11, -9), S(8, 2), S(0, 10), S(-8, 2)]);
  P.detail(face, c, { stroke: d, slw: 0.9 });
  for (const sd of [-1, 1]) P.stroke([S(sd * 2.5, -2), S(sd * 6.5, -4)], d, 1.3);
  P.stroke([S(-1.5, 7), S(0, 8.5), S(1.5, 7)], d, 1);
}
// The gate's paper lantern (its cord's top at 0,0): a round white lantern with red bands and a fox mark.
export function gateLanternPiece() {
  return piece('sp:gatelantern', [-12, -2, 12, 38], (P) => {
    P.stroke([[0, 0], [0, 7]], '#7a5a6a', 1.1);
    P.add(box(-6, 6, 12, 3, 1), LACQ[2], true, { lw: 0.6, lc: DINK });
    const body = curve([[-10, 11], [-12, 22], [-10, 31], [0, 33], [10, 31], [12, 22], [10, 11], [0, 9]]);
    P.add(body, rad(-2, 20, 16, [[0, '#fffdf4'], [0.7, '#ffeadc'], [1, '#f6bcae']]), true, { lw: 0.8, lc: VERM[4] });
    for (const y of [16, 22, 28]) P.band(body, [[-12, y], [12, y]], 0.8, rgba(VERM[3], 0.35));
    P.band(body, [[-12, 12], [12, 12]], 2.6, VERM[2]);
    P.band(body, [[-12, 31], [12, 31]], 2.6, VERM[2]);
    foxMask(P, 0, 22, 0.42, rgba(VERM[2], 0.85), rgba(VERM[3], 0.9));
    P.add(box(-6, 32, 12, 3, 1), LACQ[2], true, { lw: 0.6, lc: DINK });
  }, { out: VERM[4], lw: 0.8 });
}
// A paper zigzag (shide) hanging from a sacred rope (its top at 0,0), `n` folds.
export function shidePiece(n = 4) {
  return piece(`sp:shide:${n}`, [-8, -2, 8, n * 7 + 6], (P) => {
    const pts = [[-1.5, 0], [1.5, 0]];
    for (let i = 0; i < n; i++) {
      const y = 3 + i * 7;
      const s = i % 2 ? -1 : 1;
      pts.push([1.5 + s * 3, y], [1.5 + s * 3, y + 6]);
    }
    const left = pts.map(([x, y]) => [x - 3.2, y]);
    const path = poly([...pts.filter((_, i) => i % 2 === 0 || i === 1).map(([x, y]) => [x + 1.6, y]), ...left.filter((_, i) => i % 2 === 0).reverse()]);
    P.add(path, lin(-4, 0, 4, 0, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.7, lc: PAPER[3] });
  }, { out: PAPER[3], lw: 0.7 });
}
// A sacred rope (shimenawa) from (0,0) to (w, 0), sagging `sag`: twisted straw, thicker in its middle.
export function ropePiece(w, sag) {
  return piece(`sp:rope:${w}:${sag}`, [-6, -8, w + 6, sag + 10], (P) => {
    const pts = [];
    for (let u = 0; u <= 1.0001; u += 0.05) pts.push([u * w, Math.sin(u * Math.PI) * sag]);
    const thick = (u) => 3 + Math.sin(u * Math.PI) * 3.4;
    const rope = poly(ribbonOf(pts, thick));
    P.add(rope, lin(0, -4, 0, sag + 6, [[0, STRAW[0]], [0.5, STRAW[1]], [1, STRAW[3]]]), true, { lw: 0.9, lc: STRAW[4] });
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i];
      const t = thick(i / (pts.length - 1));
      P.stroke([[x - 2, y - t], [x + 2.4, y + t]], rgba(STRAW[4], 0.45), 1, { clip: rope });
    }
  }, { out: STRAW[4], lw: 0.9 });
}
function ribbonOf(pts, w) {
  const L = [];
  const R = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / d;
    const ny = (bx - ax) / d;
    const t = w(i / (pts.length - 1)) / 2;
    L.push([x + nx * t, y + ny * t]);
    R.push([x - nx * t, y - ny * t]);
  }
  return [...L, ...R.reverse()];
}

// ---------- the Fox Shrine ----------
// The forgotten shrine (round its doorway at 0,0 on the summit; planted): a stone plinth with steps up its middle, a
// small hall of vermilion posts and white walls, its sliding lattice doors, a deep copper roof gone green with moss on
// it, crossed finials at its ridge ends, the offering box at the steps' foot and the bell rope down from its eaves.
// `lit`: its lanterns relit (story 4.2 done; until then cobwebs in its eaves); the bells, the charm seal, the sacred
// rope and the paper zigzags are drawn each frame.
export const HALL = { half: 100, plinth: 18, wall: 72, eave: 94, roof: 158, door: 28, bell: [0, -80] };
export function shrinePiece(lit) {
  const { half, plinth, wall, eave, roof, door } = HALL;
  const P0 = SHRINE.half;
  return piece(`sp:shrine:${lit ? 1 : 0}`, [-P0 - 30, -roof - 30, P0 + 30, 8], (P) => {
    const r = rng(41);
    // the plinth: big dressed stones, lit along their tops, moss in the joints, steps up its middle
    const pl = soft([[-P0, 6], [-P0 + 4, -plinth], [P0 - 4, -plinth], [P0, 6]], 4);
    P.add(pl, lin(0, -plinth, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    for (let x = -P0 + 40 + r() * 20; x < P0 - 20; x += 56 + r() * 24) P.band(pl, [[x, -plinth + 2], [x + 1, 5]], 1.4, rgba(STONE[4], 0.5));
    P.band(pl, [[-P0 + 6, -plinth + 2], [P0 - 6, -plinth + 2]], 2.4, rgba(RIM, 0.7));
    for (let k = 0; k < 3; k++) {
      const y = -k * 7;
      const sw = 34 - k * 5;
      const st = soft([[-sw, y + 6], [-sw, y - 1], [sw, y - 1], [sw, y + 6]], 2);
      P.add(st, lin(0, y - 1, 0, y + 6, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 0.9, lc: STONE[4] });
    }
    // the hall's walls and posts
    const hy = -plinth;
    const walls = rectP(-half, hy - wall, half * 2, wall);
    P.add(walls, lin(-half, 0, half, 0, [[0, '#fffaf2'], [0.6, '#f2e2dc'], [1, '#dcc4c8']]), true, { lw: 1, lc: VERM[4] });
    P.detail(rectP(-half, hy - 18, half * 2, 18), lin(0, hy - 18, 0, hy, [[0, rgba(WOOD[2], 0.6)], [1, rgba(WOOD[3], 0.8)]]), { clip: walls });
    for (const x of [-half + 6, -door - 8, door + 8, half - 6]) {
      const p = box(x - 5, hy - wall - 2, 10, wall + 4, 1.5);
      P.add(p, sideLit(x - 5, x + 5, VERM), true, { lw: 0.9, lc: VERM[4] });
      P.band(p, [[x - 2.5, hy - wall], [x - 2.5, hy]], 1.2, rgba(VERM[0], 0.5));
    }
    P.add(box(-half - 4, hy - wall - 6, half * 2 + 8, 9, 2), vgrad(hy - wall - 6, hy - wall + 3, VERM), true, { lw: 0.9, lc: VERM[4] });
    // weathering: faded patches, a long crack in the plaster, moss at the walls' foot
    P.detail(curve([[-half + 14, hy - 60], [-half + 50, hy - 64], [-half + 44, hy - 40], [-half + 18, hy - 44]]), rgba('#e8d0cc', 0.45), { clip: walls });
    P.band(walls, [[half - 40, hy - wall + 10], [half - 34, hy - 60], [half - 38, hy - 40]], 1.2, rgba('#b89aa0', 0.6));
    // the sliding lattice doors, dark warm inside
    const dr = rectP(-door, hy - wall + 6, door * 2, wall - 6);
    P.add(dr, lin(0, hy - wall, 0, hy, [[0, '#6a4a62'], [1, '#4e3a54']]), true, { lw: 0.9, lc: WOOD[4] });
    for (let x = -door + 7.5; x < door; x += 7.5) P.band(dr, [[x, hy - wall + 6], [x, hy]], 1.6, rgba(WOOD[2], 0.85));
    for (let y = hy - wall + 14; y < hy; y += 9) P.band(dr, [[-door, y], [door, y]], 1.6, rgba(WOOD[2], 0.85));
    P.band(dr, [[0, hy - wall + 6], [0, hy]], 2.4, WOOD[3]);
    // the roof: deep eaves swept up at the corners, old copper gone green, a ridge with crossed finials
    const ry = hy - wall - 4;
    const rf = curve([[-half - 64, ry + 4], [-half - 40, ry - 8], [-half + 10, ry - 40], [-half + 34, ry - (roof - wall - plinth) + 6], [half - 34, ry - (roof - wall - plinth) + 6], [half - 10, ry - 40], [half + 40, ry - 8], [half + 64, ry + 4], [half + 40, ry + 6], [-half - 40, ry + 6]]);
    P.add(rf, lin(0, -roof, 0, ry + 6, [[0, '#9cc8b4'], [0.5, '#76a894'], [1, '#527e74']]), true, { lw: 1.2, lc: '#3e6060' });
    for (let k = 0; k < 16; k++) {
      const u = (k + 0.5) / 16;
      const bx = lerp(-half - 50, half + 50, u);
      P.band(rf, [[bx * 0.4, -roof + 8], [bx, ry + 4]], 1.3, rgba('#3e6060', 0.3));
    }
    P.band(rf, [[-half - 60, ry + 2], [half + 60, ry + 2]], 4, rgba('#c8e8d8', 0.55));
    P.band(rf, [[-half - 38, ry - 8], [-half + 30, ry - (roof - wall - plinth) + 10]], 3, rgba(RIM, 0.5));
    P.detail(curve([[-40, -roof + 20], [10, -roof + 14], [40, -roof + 30], [-10, -roof + 40]]), rgba(MOSS[2], 0.8), { clip: rf });
    P.detail(curve([[half - 4, ry - 26], [half + 30, ry - 14], [half + 20, ry - 4], [half - 10, ry - 10]]), rgba(MOSS[1], 0.7), { clip: rf });
    const ridge = box(-half + 26, -roof - 4, (half - 26) * 2, 12, 4);
    P.add(ridge, vgrad(-roof - 4, -roof + 8, ['#e0f0e8', '#a8d0bc', '#76a894', '#527e74']), true, { lw: 1, lc: '#3e6060' });
    // the ridge's end tiles: a fox's ears, one at each end, pricked up and out (it's their shrine)
    for (const s of [-1, 1]) {
      const fx = s * (half - 24);
      const ear = curve([[fx - s * 6, -roof + 2], [fx - s * 2, -roof - 12], [fx + s * 5, -roof - 21], [fx + s * 9, -roof - 10], [fx + s * 10, -roof + 2]]);
      P.add(ear, lin(fx - 6, -roof - 21, fx + 10, -roof + 2, [[0, '#c8e8d8'], [0.5, '#8cbca8'], [1, '#527e74']]), true, { lw: 1, lc: '#3e6060' });
      P.detail(curve([[fx - s * 2, -roof - 1], [fx + s * 1, -roof - 10], [fx + s * 4.5, -roof - 15], [fx + s * 6.5, -roof - 7], [fx + s * 6, -roof - 1]]), rgba(VERM[1], 0.75));
    }
    for (const x of [-34, 0, 34]) P.add(box(x - 7, -roof - 12, 14, 8, 3), lin(0, -roof - 12, 0, -roof - 4, [[0, '#a8d0bc'], [1, '#527e74']]), true, { lw: 0.9, lc: '#3e6060' });
    // the bell rope from the eaves to the offering box (its bells drawn each frame once someone hangs them)
    const [bx, by] = HALL.bell;
    const rope = [];
    for (let y = by + 8; y < -16; y += 3) rope.push([bx + Math.sin(y * 0.05) * 1.2, y]);
    P.stroke(rope, VERM[3], 4.2);
    for (let i = 0; i < rope.length; i += 3) P.stroke([[rope[i][0] - 2, rope[i][1]], [rope[i][0] + 2, rope[i][1] + 3]], rgba(PAPER[0], 0.85), 1.6);
    // the offering box: a slatted wooden chest at the steps' foot
    const ob = soft([[-26, 6], [-26, -18], [26, -18], [26, 6]], 2);
    P.add(ob, sideLit(-26, 26, WOOD), true, { lw: 1, lc: WOOD[4] });
    for (let x = -22; x < 24; x += 6) P.band(ob, [[x, -18], [x, -12]], 2, rgba(WOOD[4], 0.6));
    P.band(ob, [[-26, -11], [26, -11]], 1.4, rgba(WOOD[4], 0.5));
    P.band(ob, [[-24, -17], [24, -17]], 1.4, rgba(RIM, 0.6));
    // cobwebs in the eaves' corners until the shrine is cared for again (soft, no spider)
    if (!lit) {
      for (const s of [-1, 1]) {
        const cx = s * (half - 2);
        const cy = ry + 4;
        for (let k = 0; k < 4; k++) P.stroke([[cx, cy], [cx - s * (22 - k * 6), cy + k * 7]], rgba('#ffffff', 0.45), 0.7);
        for (let k = 1; k < 4; k++) P.stroke([[cx - s * k * 6, cy], [cx - s * k * 4.4, cy + k * 4.4], [cx, cy + k * 7]], rgba('#ffffff', 0.4), 0.6);
      }
    }
  }, { out: VERM[4], lw: 1 });
}
// The fox charm sealed across the shrine's doors (its middle at 0,0): a long paper slip with a vermilion fox mask.
export function charmPiece() {
  return piece('sp:charm', [-12, -32, 12, 32], (P) => {
    const slip = soft([[-9, -30], [9, -30], [9, 30], [-9, 30]], 1.5);
    P.add(slip, lin(-9, 0, 9, 0, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.8, lc: PAPER[3] });
    foxMask(P, 0, -8, 0.62, rgba(VERM[2], 0.9), VERM[3]);
    for (const y of [10, 17, 24]) P.stroke([[-5, y], [-1, y - 2], [3, y + 1], [6, y - 1]], rgba(VERM[3], 0.8), 1);
  }, { out: PAPER[3], lw: 0.8 });
}
// The Nekomata's bells on the shrine rope (their ring at 0,0): three round gold bells and a red cord bow.
export function bellsPiece() {
  return piece('sp:bells', [-16, -6, 16, 20], (P) => {
    P.add(curve([[-10, -4], [-2, 0], [-10, 4], [-8, 0]]), VERM[2], true, { lw: 0.7, lc: VERM[4] });
    P.add(curve([[10, -4], [2, 0], [10, 4], [8, 0]]), VERM[2], true, { lw: 0.7, lc: VERM[4] });
    for (const [x, y, s] of [[-7, 9, 5], [7, 9, 5], [0, 13, 6]]) {
      const b = ell(x, y, s, s);
      P.add(b, rad(x - s * 0.4, y - s * 0.4, s * 1.3, [[0, '#fff6cc'], [0.5, '#f4d088'], [1, '#c89450']]), true, { lw: 0.8, lc: '#a87842' });
      P.stroke([[x - s * 0.7, y + 0.6], [x + s * 0.7, y + 0.6]], '#a87842', 0.9);
    }
  }, { out: '#a87842', lw: 0.8 });
}
// A stone lantern (its foot at 0,0; planted): a stepped base, a post, the fire box with its windows (warm when lit,
// cold and dark with old leaves in it until then), a curved cap, a jewel on top.
export const TORO = { box: -50 };
export function toroPiece(lit) {
  return piece(`sp:toro:${lit ? 1 : 0}`, [-22, -86, 22, 8], (P) => {
    const st = (path, a = 0) => P.add(path, lin(-20, 0, 20, 0, [[0, STONE[0]], [0.45, STONE[1 + a]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
    st(soft([[-17, 6], [-16, -6], [16, -6], [17, 6]], 3));
    st(soft([[-12, -5], [-10, -12], [10, -12], [12, -5]], 2));
    st(box(-5, -34, 10, 24, 2));
    st(soft([[-14, -34], [-12, -40], [12, -40], [14, -34]], 2));
    const fb = soft([[-11, -40], [-11, -60], [11, -60], [11, -40]], 2);
    st(fb);
    const win = box(-6, -56, 12, 12, 2);
    P.detail(win, lit ? rad(0, -50, 10, [[0, '#fffbe6'], [0.6, '#ffd890'], [1, '#f4a860']]) : lin(0, -56, 0, -44, [[0, '#5c4a66'], [1, '#76607e']]), { clip: fb });
    P.stroke([[0, -56], [0, -44]], STONE[3], 1.4);
    if (!lit) {
      mapleLeaf(P, -2, -46, 3, 0.4, rgba(MAPLE[3], 0.9), win);
      P.stroke([[-6, -56], [4, -48]], rgba('#ffffff', 0.4), 0.6);
      P.stroke([[-6, -50], [0, -56]], rgba('#ffffff', 0.35), 0.6);
    }
    const cap = curve([[-21, -58], [-12, -64], [0, -70], [12, -64], [21, -58], [12, -60], [-12, -60]]);
    P.add(cap, lin(0, -70, 0, -58, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    P.band(cap, [[-18, -59], [-8, -65], [0, -69]], 1.8, rgba(RIM, 0.7));
    P.add(curve([[-5, -69], [0, -80], [5, -69]]), lin(0, -80, 0, -69, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    P.detail(curve([[-14, -6], [-4, -9], [6, -6], [-2, -3]]), MOSS[2]);
    P.detail(curve([[-18, -59], [-8, -63], [-2, -60], [-12, -58]]), MOSS[2]);
  }, { out: STONE[4], lw: 1 });
}
// A fox guardian (its plinth's foot at 0,0; planted), facing `face` (1 east, -1 west): a stone fox sitting tall on a
// plinth, ears up, its brush curling up its back, a key held in its mouth (its red bib drawn each frame).
export const FOX = { bib: [9, -64] };
export function foxStatuePiece(face) {
  const m = face;
  const X = (x) => x * m;
  return piece(`sp:fox:${face}`, [-34, -124, 34, 8], (P) => {
    const pl = soft([[-24, 6], [-22, -30], [22, -30], [24, 6]], 4);
    P.add(pl, lin(-24, 0, 24, 0, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    P.band(pl, [[-20, -28], [20, -28]], 2.2, rgba(RIM, 0.7));
    P.band(pl, [[-22, -10], [22, -10]], 1.2, rgba(STONE[4], 0.4));
    P.detail(curve([[-22, -2], [-10, -8], [4, -4], [-8, 2]]), MOSS[2], { clip: pl });
    const g = lin(X(-20), -110, X(20), -30, [[0, '#fcf6fa'], [0.5, '#e0d6e4'], [1, '#aea0be']]);
    // the brush curling up behind it
    const tail = curve([[X(-6), -32], [X(-22), -40], [X(-26), -66], [X(-18), -88], [X(-8), -84], [X(-14), -64], [X(-8), -46]]);
    P.add(tail, g, true, { lw: 1.1, lc: STONE[4] });
    P.detail(curve([[X(-18), -88], [X(-10), -92], [X(-6), -84], [X(-12), -80]]), STONE[0]);
    // the body sitting tall, the forelegs straight down
    const body = curve([[X(-14), -30], [X(-14), -56], [X(-6), -74], [X(8), -76], [X(14), -60], [X(14), -30]]);
    P.add(body, g, true, { lw: 1.1, lc: STONE[4] });
    for (const lx of [4, 10]) P.band(body, [[X(lx), -58], [X(lx), -32]], 1.2, rgba(STONE[4], 0.5));
    // the head: long muzzle toward where it faces, ears up
    const head = curve([[X(-4), -76], [X(-6), -92], [X(2), -100], [X(10), -98], [X(24), -88], [X(22), -84], [X(8), -78]]);
    P.add(head, g, true, { lw: 1.1, lc: STONE[4] });
    for (const [ex, et] of [[-2, -118], [8, -116]]) P.add(curve([[X(ex - 4), -97], [X(ex), et], [X(ex + 5), -98]]), g, true, { lw: 1, lc: STONE[4] });
    P.stroke([[X(10), -92], [X(15), -93]], STONE[4], 1.4);
    P.detail(curve([[X(-4), -100], [X(6), -104], [X(10), -98], [X(0), -96]]), MOSS[2], { clip: head });
    // the key in its mouth
    P.stroke([[X(16), -84], [X(30), -82]], '#c89450', 2);
    P.add(ell(X(30), -82, 3, 3), '#f4d088', true, { lw: 0.8, lc: '#a87842' });
  }, { out: STONE[4], lw: 1.1 });
}
// The guardian's red bib (its tie at 0,0): a soft rounded cloth hanging from its neck.
export function bibPiece() {
  return piece('sp:bib', [-12, -4, 12, 22], (P) => {
    const b = curve([[-10, 0], [10, 0], [9, 10], [0, 18], [-9, 10]]);
    P.add(b, lin(-10, 0, 10, 0, [[0, VERM[1]], [0.5, VERM[2]], [1, VERM[3]]]), true, { lw: 0.8, lc: VERM[4] });
    P.band(b, [[-10, 1.5], [10, 1.5]], 2.4, rgba('#fff0e0', 0.7));
  }, { out: VERM[4], lw: 0.8 });
}

// ---------- the maples ----------
// A maple's trunk (its foot at 0,0; planted), `s` its size: a gnarled grey-brown trunk forking into two limbs.
export const MAPLE_H = { crown: -112, trunk: -78 };
export function mapleTrunkPiece(s) {
  return piece(`sp:mtrunk:${s}`, [-40 * s, -120 * s, 40 * s, 8], (P) => {
    const BARK = ['#e2d0bc', '#b49880', '#866a5a', '#5e4a44'];
    const t = curve([[-9 * s, 6], [-6 * s, -40 * s], [-16 * s, -84 * s], [-10 * s, -88 * s], [-1 * s, -56 * s], [6 * s, -92 * s], [13 * s, -88 * s], [6 * s, -40 * s], [10 * s, 6]]);
    P.add(t, lin(-10 * s, 0, 10 * s, 0, [[0, BARK[0]], [0.45, BARK[1]], [1, BARK[2]]]), true, { lw: 1.1, lc: BARK[3] });
    P.band(t, [[-6 * s, 2], [-4 * s, -40 * s], [-12 * s, -82 * s]], 2, rgba(RIM, 0.6));
    P.band(t, [[2 * s, -10 * s], [3 * s, -36 * s]], 1.4, rgba(BARK[3], 0.45));
    P.detail(curve([[-9 * s, 0], [-2 * s, -10 * s], [4 * s, -2 * s], [-4 * s, 4]]), MOSS[2]);
  }, { out: '#5e4a44', lw: 1.1 });
}
// A maple's crown (its middle at 0,0), `s` its size, `seed` its own shape: a Japanese maple's layered canopy, three
// tiers of scalloped leaf spreading like a parasol (gold at the top where the sun is, deepening to red and wine
// underneath), limbs showing dark between the tiers, leaf clumps inside each tier lit along their tops, a few loose
// leaves at its edges (it sways each frame).
export function mapleCrownPiece(s, seed) {
  const R = 64 * s;
  return piece(`sp:mcrown:${s}:${seed % 4}`, [-R * 1.85, -R * 1.2, R * 1.85, R * 0.95], (P) => {
    const r = rng(seed % 4 + 11);
    const lean = (r() - 0.5) * 0.36;
    // a spray: a low dome of a few soft scallops on top, a flat, softly bumped underside
    const spray = (cx, cy, hw, h) => {
      const n = 3 + Math.floor(hw / (14 * s));
      const pts = [[cx - hw, cy + h * 0.2]];
      for (let k = 0; k < n; k++) {
        const u0 = -1 + (2 * k) / n;
        const u1 = -1 + (2 * (k + 1)) / n;
        const um = (u0 + u1) / 2;
        const top = (u) => cy - h * Math.pow(Math.max(0, 1 - u * u), 0.6);
        pts.push([cx + u0 * hw, top(u0) + h * 0.1], [cx + um * hw, top(um) - h * (0.12 + r() * 0.12)]);
      }
      pts.push([cx + hw, cy + h * 0.2], [cx + hw * 0.5, cy + h * 0.36], [cx, cy + h * 0.3], [cx - hw * 0.5, cy + h * 0.38]);
      return curve(pts);
    };
    // the canopy wider than tall, leaning a little its own way: its lowest, deepest sprays first, the sunlit top last
    const layers = [
      { y: 0.36, xs: [-1.08, -0.56, -0.02, 0.5, 1.02], w: [0.36, 0.46], h: 0.26, C: [MAPLE[2], MAPLE[3], MAPLE[4]] },
      { y: -0.06, xs: [-0.78, -0.22, 0.34, 0.86], w: [0.36, 0.46], h: 0.3, C: [MAPLE[1], MAPLE[2], MAPLE[3]] },
      { y: -0.5, xs: [-0.36, 0.26], w: [0.38, 0.46], h: 0.34, C: [MAPLE[0], MAPLE[1], MAPLE[2]] },
    ];
    // the limbs reaching out to the sprays
    const clip = rectP(-R * 2, -R * 2, R * 4, R * 4);
    for (const [x1, y1] of [[-R * 0.8, R * 0.3], [R * 0.75, R * 0.32], [-R * 0.3, -R * 0.1], [R * (0.3 + lean), -R * 0.45]]) {
      P.band(clip, [[0, R * 0.95], [x1 * 0.45, lerp(R * 0.95, y1, 0.6)], [x1, y1]], (u) => 4.5 * s * (1 - u) + 1.4, '#7a6052');
    }
    for (const [li, L] of layers.entries()) {
      for (const fx of L.xs) {
        const cx = R * (fx + lean * (1 - L.y)) + (r() - 0.5) * 6 * s;
        const cy = R * L.y + (r() - 0.5) * 6 * s + Math.abs(fx) * R * 0.08;
        const hw = R * lerp(L.w[0], L.w[1], r());
        const h = R * L.h * (0.85 + r() * 0.3);
        const p = spray(cx, cy, hw, h);
        // the shade it casts on what's under it
        P.band(clip, [[cx - hw * 0.8, cy + h * 0.42], [cx + hw * 0.8, cy + h * 0.42]], h * 0.4, rgba(MAPLE[4], 0.3), { blur: 4 });
        P.add(p, lin(cx - hw * 0.3, cy - h, cx + hw * 0.2, cy + h * 0.4, [[0, L.C[0]], [0.5, L.C[1]], [1, L.C[2]]]), true, { lw: 1, lc: rgba(MAPLE[4], li ? 0.75 : 0.9) });
        // leaf texture: two or three smaller lit scallops inside it, the sun on its top edge
        for (let k = 0; k < 2 + Math.floor(r() * 2); k++) {
          const qx = cx + (r() - 0.5) * hw * 1.1;
          const qy = cy - h * (0.1 + r() * 0.3);
          const qw = hw * (0.22 + r() * 0.14);
          const j = () => 0.8 + r() * 0.4;
          P.detail(curve([[qx - qw, qy + qw * 0.3], [qx - qw * 0.6, qy - qw * 0.35 * j()], [qx - qw * 0.15, qy - qw * 0.55 * j()], [qx + qw * 0.3, qy - qw * 0.3 * j()], [qx + qw * 0.7, qy - qw * 0.5 * j()], [qx + qw, qy + qw * 0.3], [qx, qy + qw * 0.5]]), rgba(L.C[0], 0.38), { clip: p, blur: 1 });
        }
        P.band(p, [[cx - hw * 0.9, cy - h * 0.1], [cx - hw * 0.4, cy - h * 0.85], [cx + hw * 0.2, cy - h * 0.95]], h * 0.22, rgba(MAPLE[0], 0.5), { blur: 2 });
      }
    }
    // a few loose leaves at its edges
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI * (0.05 + r() * 0.9);
      mapleLeaf(P, Math.cos(a) * R * 1.3, R * 0.2 + Math.sin(a) * R * 0.85, 4 + r() * 2, r() * TAU, r() < 0.5 ? MAPLE[2] : MAPLE[3]);
    }
  }, { out: MAPLE[4], lw: 1.1 });
}

// ---------- the doors ----------
// The path back to the Twilight Ruins (its foot at 0,0; planted): a cedar signpost pointing west, its board low (under
// the door's own name tag, which shows over the door while you stand at it), stepping stones.
export function pathDoorPiece() {
  return piece(`sp:pathdoor:${F()}`, [-50, -80, 150, 8], (P) => {
    P.add(box(76, -60, 8, 66, 3), sideLit(76, 84, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    const b = soft([[14, -70], [112, -70], [112, -48], [14, -48], [3, -59]], 3);
    P.add(b, lin(0, -70, 0, -48, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    P.band(b, [[10, -68], [110, -68]], 1.6, rgba(RIM, 0.6));
    letterWords(P, 62, -59, '← Twilight Ruins', 'spRoad');
    for (const [x, w] of [[-30, 22], [6, 26], [44, 20]]) P.add(soft([[x, 6], [x + 2, 1], [x + w, 0], [x + w + 2, 6]], 3), lin(0, 0, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
  }, { out: WOOD[4], lw: 1 });
}
// The road down to the Clockwork Carnival (its foot at 0,0 on the summit; planted): a cedar signpost pointing east
// with bunting from its top, the road's paving.
export function roadDoorPiece() {
  return piece(`sp:roaddoor:${F()}`, [-170, -130, 40, 8], (P) => {
    P.add(box(-94, -104, 8, 110, 3), sideLit(-94, -86, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    const b = soft([[-160, -112], [-34, -112], [-22, -100], [-34, -88], [-160, -88]], 3);
    P.add(b, lin(0, -112, 0, -88, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    letterWords(P, -96, -100, 'Clockwork Carnival →', 'spRoad');
    for (const [x, w] of [[-60, 24], [-28, 22], [2, 26]]) P.add(soft([[x, 6], [x + 2, 1], [x + w, 0], [x + w + 2, 6]], 3), lin(0, 0, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
  }, { out: WOOD[4], lw: 1 });
}
// A lantern pole by the carnival road (its foot at 0,0; planted): a slim post with a crook, its paper lantern hung
// from it each frame.
export const POLE = 74;
export function polePiece() {
  return piece('sp:pole', [-8, -POLE - 10, 22, 8], (P) => {
    P.add(box(-3, -POLE, 6, POLE + 6, 2), sideLit(-3, 3, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    P.stroke([[0, -POLE + 2], [6, -POLE - 4], [14, -POLE - 4], [14, -POLE + 2]], WOOD[3], 2.4);
  }, { out: WOOD[4], lw: 0.8 });
}
export { lerp };
