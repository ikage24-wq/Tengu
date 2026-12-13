// Frozen Peak's pieces (index.js places them where layout.js says), every one drawn new for the Peak (the player,
// 2026-12-06: "never reuse props and drawings for now, always create new hd ones"). Summer, Kept Inside (2026-12-08):
// a blizzard outside, and cut into the mountain's middle the snow women's summer holiday home. The pieces: the
// mountain (lavender-blue rock under a snow mantle, snow ribs down its faces, the warmth leaking rose-gold out of the
// rock round the room), the summer room (a painted summer-sea mural on its back wall, real grass hills in front of
// it, the warm pond's beach, its rock rim), its two doors standing open, the blizzard ledges, the flat summit's ice
// cap and its mirror pool, the cloud step, the ice ladders, the snowy foot and its frozen pond, the two ways out, and
// the props (signs, holiday luggage, pines, deck chairs, parasol, sunflowers, the snow-cone stall and its deck, the gem
// sun and gem lamps, the swim ring, the ice lanterns). Each is painted once (bossart/kit.js pieces) at the softer
// standard: thin soft outlines in each thing's own tone (never near-black), small detail without outlines, every end a
// blunt round nose. Local y 0 is the floor line; whatever stands on a floor runs on below it so the painter can plant
// it. The light: cold daylight from the upper west outside, warm rose-gold gem light inside.
import { TAU, poly, ell, lin, rad, rgba, mixHex, piece, cr, ribbon } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { LEDGE, ROOM, POND, CAP, groundY, ledgeDeep, faceX } from './layout.js';

// the Peak's own colours, light to deep
export const SNOW = ['#ffffff', '#f3f6ff', '#e2e9fa', '#c8d2ee', '#a8b4dc', '#8a96c6'];
export const ROCK = ['#dcdcf2', '#bbbde2', '#9c9ed0', '#8182ba', '#6a699e', '#53517e'];
export const ICE = ['#f6fdff', '#d8f2fc', '#b0e0f4', '#84c6e8', '#5ea6d0', '#4886b2'];
export const WARM = ['#fffaea', '#ffeac6', '#ffd49e', '#f8b676', '#e8945c', '#c8724a'];
export const GRASS = ['#e8fab6', '#bee68a', '#90cc66', '#6aae54', '#4c8e48', '#3a7040'];
export const GEM = ['#fff6f4', '#ffdae2', '#ffb0c6', '#f484a0', '#d25e80', '#a44262'];
export const WOOD = ['#fff0da', '#f2d2a2', '#d8aa76', '#b2844e', '#88623e', '#664830'];
export const SAND = ['#fffae8', '#faeac2', '#ecd09a', '#ceac78', '#a88a62'];
export const WATER = ['#f0fffc', '#c0f2ec', '#86dcd6', '#52bcc2', '#3898a8', '#2a7a8e'];
export const PINE = ['#cfe8d6', '#8cc0a6', '#5e9c86', '#457e70', '#33625a'];
export const STRIPE = ['#fff8f0', '#ffaaa0', '#ec6e66', '#c4504e'];
export const SKYM = ['#c8eafc', '#a6dcf6', '#7ec4ea', '#5aa6d6'];
export const SUNC = ['#fffbe4', '#ffeaa0', '#ffd060', '#f4a83a'];
export const F = () => (lettersReady() ? 'f' : 'n');
export const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
export const sideLit = (x0, x1, R, a = 1, b = 3) => lin(x0, 0, x1, 0, [[0, R[a]], [0.55, R[a + 1]], [1, R[b]]]);
// a short stable hash of a long key (the layout's)
export const hashOf = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
const H = (L) => (L.HASH ??= hashOf(L.key));
// a hanging icicle: round shoulders, a long taper and a blunt round nose (never a point)
function icicle(P, x, y, w, l, C = ICE) {
  const p = new Path2D();
  p.moveTo(x - w / 2, y - 1);
  p.bezierCurveTo(x - w / 2, y + l * 0.35, x - w * 0.16, y + l * 0.8, x - w * 0.12, y + l - w * 0.12);
  p.quadraticCurveTo(x, y + l + w * 0.1, x + w * 0.12, y + l - w * 0.12);
  p.bezierCurveTo(x + w * 0.16, y + l * 0.8, x + w / 2, y + l * 0.35, x + w / 2, y - 1);
  p.closePath();
  P.add(p, lin(x - w / 2, 0, x + w / 2, 0, [[0, C[0]], [0.5, C[2]], [1, C[3]]]), true, { lw: 0.8, lc: C[4] });
  P.detail(ell(x - w * 0.18, y + l * 0.3, w * 0.12, l * 0.22), rgba('#ffffff', 0.8));
}
// A little signpost board on a post (planted, from the floor up to the board), the words on it, an arrow nose.
function signBoard(P, b0, y0, b1, y1, side, C, lc) {
  const tip = side < 0 ? [[b0 - 9, (y0 + y1) / 2]] : [];
  const tipE = side > 0 ? [[b1 + 9, (y0 + y1) / 2]] : [];
  const b = soft([[b0, y0], [b1, y0], ...tipE, [b1, y1], [b0, y1], ...tip], 5);
  P.add(b, lin(0, y0, 0, y1, [[0, C[0]], [1, C[1]]]), true, { lw: 1, lc });
  return b;
}
// a soft snow cap over a board or a roof: a rounded pillow along [x0, x1] at y, drooping over both ends
function snowCap(P, x0, x1, y, t = 6) {
  const p = curve([[x0 - 3, y + 2], [x0 - 2, y - t * 0.6], [x0 + (x1 - x0) * 0.3, y - t], [x0 + (x1 - x0) * 0.7, y - t * 0.9], [x1 + 2, y - t * 0.5], [x1 + 3, y + 3], [x1 - 6, y + 2], [x0 + 6, y + 3]]);
  P.add(p, lin(0, y - t, 0, y + 3, [[0, SNOW[0]], [1, SNOW[2]]]), true, { lw: 0.9, lc: SNOW[4] });
  return p;
}

// ---------- the mountain ----------
// The mountain is painted in tiles this size (index.js), each building the whole silhouette and clipping to its own
// square, so neighbouring tiles paint the very same pixels where they meet.
// The mountain is painted in rows the whole map wide (its faces run down across the rows' edges, never along them),
// each row's edge where nothing stands close to it: just under the summer room's floor, and a little under a ledge's tip
// (MTILE.under) every MTILE.h or so going up. MTILE.lap: how far a row paints above its top edge.
export const MTILE = { h: 470, under: 36, sink: 8, lap: 1, top: 40, foot: 240 };
export function mountRows(L) {
  const M = L.MOUNT;
  if (!M) return [];
  // (the lowest a little under the room's floor line: under its turf and the door ledges' snow)
  const cuts = [L.FLOOR ? L.FLOOR.y + MTILE.sink : L.GY];
  const tips = [...new Set(L.LEDGES.map((f) => f.y))].map((y) => y + LEDGE.tip + MTILE.under);
  for (;;) {
    const want = cuts[cuts.length - 1] - MTILE.h;
    const next = tips.filter((y) => y < cuts[cuts.length - 1] - 120).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
    if (next == null || next < M.top + 120) break;
    cuts.push(next);
  }
  const ys = [M.top - MTILE.top, ...cuts.reverse(), L.GY + MTILE.foot];
  return ys.slice(1).map((y1, i) => [ys[i], y1]);
}
// how far a face wanders off its straight line at height y (a soft wobble, calmer near the summit and the foot)
export const wob = (L, side, y) => {
  const M = L.MOUNT;
  const u = Math.max(0, Math.min(1, (y - M.top) / 140));
  return (16 * Math.sin(y * 0.0105 + (side < 0 ? 1.3 : 4.1)) + 7 * Math.sin(y * 0.033 + (side < 0 ? 0.4 : 2.2))) * u;
};
export const edgeX = (L, side, y) => faceX(L, side, Math.min(y, L.GY)) + wob(L, side, y) * side * -1;
function mountPath(L) {
  const M = L.MOUNT;
  const pts = [];
  const foot = L.GY + 240;
  // (its flat top tucked a little down inside the summit's snow cap, so its outline never shows on the summit)
  const top = M.top + 12;
  for (let y = foot; y > top; y -= 18) pts.push([edgeX(L, -1, y), y]);
  pts.push([M.t0, top]);
  pts.push([M.t1, top]);
  for (let y = top + 18; y <= foot; y += 18) pts.push([edgeX(L, 1, y), y]);
  return { pts, path: poly(pts) };
}
// (The mountain's shadings are clipped to the whole mountain. Clipped to that alone, the graphics card worked out the
// mountain's edge, and each blur, over the whole 9,000-pixel-wide row for every one of them: the first entry into
// Frozen Peak froze the game for about 1.8 s on it (the engine check, 2026-12-13). So in the mountain a band or a glow
// is clipped first to a box around its own shape, wide enough for its soft edge: the same picture, worked out only
// where it's drawn.)
function boxed(P) {
  const box = (pts, m) => {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y] of pts) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    const p = new Path2D();
    p.rect(x0 - m, y0 - m, x1 - x0 + m * 2, y1 - y0 + m * 2);
    return p;
  };
  const edge = (o) => (o.blur ?? 0) * 5 + 2;
  const B = Object.create(P);
  B.band = (clip, line, w, col, o = {}) => {
    if (line.length < 2) return P.band(clip, line, w, col, o);
    // (the band's own outline, as Painter.band draws it)
    const pts = ribbon(line, typeof w === 'function' ? w : () => w, { n: o.n ?? 6 });
    return P.band(clip, line, w, col, { ...o, clip: [box(pts, edge(o)), ...[].concat(o.clip ?? clip)] });
  };
  B.glow = (clip, x, y, r, col, a, o = {}) => {
    const c = [box([[x - r, y - r], [x + r, y + r]], edge(o)), ...[].concat(o.clip ?? clip)];
    return P.glow(c, x, y, r, col, a, { ...o, clip: c });
  };
  return B;
}
export function mountainPiece(L, row) {
  const M = L.MOUNT;
  const [y0, y1] = mountRows(L)[row];
  const xa = M.x0 - 60;
  const xb = M.x1 + 60;
  const key = `fp:mount:${H(L)}:${row}`;
  return piece(key, [xa, y0 - 4, xb, y1 + 4], (P0) => {
    const P = boxed(P0);
    const { path: mt } = mountPath(L);
    // (each row paints a little above its top edge, the same pixels as the row above, and is drawn after it, over
    // them: so no seam shows where they meet, and each row ends exactly on its bottom edge, the cut index.js draws it
    // to, which the tips check knows is a cut and not a thin point where a face runs down across it)
    const o = MTILE.lap;
    const tile = poly([[xa, y0 - o], [xb, y0 - o], [xb, y1], [xa, y1]]);
    const clip = [mt, tile];
    // the rock, lit from the upper west: pale on the west face, deep lavender on the east
    P.add(mt, lin(M.x0, 0, M.x1, 0, [[0, ROCK[1]], [0.3, ROCK[2]], [0.55, ROCK[3]], [1, ROCK[4]]]), true, { lw: 1.6, lc: ROCK[5], lineClip: tile, clip: tile });
    // higher up the rock is paler with frost, deeper down it is bluer
    P.detail(mt, lin(0, M.top, 0, L.GY, [[0, rgba(SNOW[1], 0.4)], [0.5, rgba(SNOW[2], 0)], [1, rgba(ROCK[5], 0.22)]]), { clip });
    // the strata: soft bands running across the faces, dipping toward each side (light tops, a shade under)
    const r = rng(311);
    const mid = (M.x0 + M.x1) / 2;
    for (let y = M.top + 120; y < L.GY + 80; y += 84 + r() * 30) {
      const line = [];
      for (let x = M.x0 - 40; x <= M.x1 + 40; x += 40) line.push([x, y + Math.abs(x - mid) * 0.16 + Math.sin(x * 0.006 + y) * 10]);
      P.band(mt, line, 9, rgba(ROCK[0], 0.2), { clip, blur: 3 });
      P.band(mt, line.map(([x, yy]) => [x, yy + 12]), 7, rgba(ROCK[5], 0.13), { clip, blur: 3 });
    }
    // the snow streaks: soft tapering white streaks lying along each face, a little way in from its edge, running down
    // its slope (snow caught on the ridges), a cool shade under each
    const rr = rng(97);
    for (let k = 0; k < 22; k++) {
      const side = k % 2 ? 1 : -1;
      const yA = M.top + 80 + rr() * (L.GY - M.top - 260);
      const inset = 24 + rr() * 150;
      const len = 110 + rr() * 220;
      const pts = [];
      for (let u = 0; u <= 1.001; u += 0.1) {
        const y = yA + u * len;
        pts.push([faceX(L, side, y) - side * (inset + Math.sin(u * 2.6 + k) * 10 + u * 12), y]);
      }
      P.band(mt, pts, (u) => 7 * Math.sin(Math.min(1, u * 1.4 + 0.12) * Math.PI) * (1 - u * 0.5) + 0.8, rgba(SNOW[0], 0.34), { clip, blur: 2.4 });
      P.band(mt, pts.map(([x, y]) => [x - side * 6, y + 4]), (u) => 3.4 * Math.sin(Math.min(1, u * 1.4 + 0.12) * Math.PI), rgba(ROCK[5], 0.12), { clip, blur: 2 });
    }
    // cracks in the rock: short strokes with a pale lip under the light
    for (let k = 0; k < 40; k++) {
      const y = M.top + 140 + rr() * (L.GY - M.top - 100);
      const side = rr() < 0.5 ? -1 : 1;
      const x = faceX(L, side, y) - side * (30 + rr() * (Math.abs(faceX(L, side, y) - mid) - 30));
      const l = 14 + rr() * 26;
      const pts = [[x, y], [x + 4 * side, y + l * 0.5], [x + (rr() - 0.5) * 8, y + l]];
      P.band(mt, pts, (u) => 2.2 * (1 - u) + 0.5, rgba(ROCK[5], 0.32), { clip });
      P.band(mt, pts.map(([a, b]) => [a - 2, b]), (u) => 1.2 * (1 - u), rgba(ROCK[0], 0.4), { clip });
    }
    // the snow mantle over the top: down the shoulders, its lower edge in soft round tongues
    {
      const depth = 240;
      const pts = [];
      // (its sides run well out past the faces, cut by the mountain, so the face's own outline is its only edge there)
      for (let y = M.top + depth; y > M.top; y -= 12) pts.push([edgeX(L, -1, y) - 10, y]);
      pts.push([M.t0 - 10, M.top - 2], [M.t1 + 10, M.top - 2]);
      for (let y = M.top + 12; y <= M.top + depth + 30; y += 12) pts.push([edgeX(L, 1, y) + 10, y]);
      const xa = edgeX(L, 1, M.top + depth + 30);
      const xb = edgeX(L, -1, M.top + depth);
      const n = 9;
      for (let i = 1; i < n; i++) {
        const u = i / n;
        const x = xa + (xb - xa) * u;
        const base = M.top + depth + 30 - u * 30;
        const tongue = (i % 3 === 1 ? 70 : i % 3 === 2 ? 24 : 46) + Math.sin(i * 2.3) * 12;
        pts.push([x + 26, base - 6], [x, base + tongue], [x - 26, base - 8]);
      }
      const mant = curve(pts);
      P.add(mant, lin(M.x0, 0, M.x1, 0, [[0, SNOW[0]], [0.5, SNOW[1]], [1, SNOW[3]]]), true, { lw: 1.1, lc: SNOW[4], clip: [mt, tile], lineClip: mt });
      for (let i = 0; i < 4; i++) {
        const y = M.top + 40 + i * 50;
        P.band(mant, [[edgeX(L, -1, y), y], [mid, y + 24], [edgeX(L, 1, y), y]], 8, rgba(SNOW[3], 0.28), { clip: [mant, mt, tile], blur: 3 });
      }
      P.band(mant, [[edgeX(L, -1, M.top + 30) + 8, M.top + 30], [M.t0 + 10, M.top + 8]], 6, rgba('#ffffff', 0.9), { clip: [mant, mt, tile], blur: 1.4 });
    }
    // the warmth leaking out of the rock round the summer room: a rose-gold glow and a few glowing veins
    if (L.ROOM) {
      const R = L.ROOM;
      const cx = (R.x0 + R.x1) / 2;
      const cy = (R.top + R.y) / 2;
      P.glow(clip, cx, cy, (R.x1 - R.x0) * 0.62, GEM[2], 0.2);
      const vr = rng(57);
      for (let k = 0; k < 14; k++) {
        const top = k < 8;
        const x = top ? R.x0 + 60 + vr() * (R.x1 - R.x0 - 120) : k % 2 ? R.x0 : R.x1;
        const y = top ? R.top : R.top + 60 + vr() * (R.h - 120);
        const dx = top ? (vr() - 0.5) * 50 : (k % 2 ? -1 : 1) * (40 + vr() * 50);
        const dy = top ? -(36 + vr() * 70) : (vr() - 0.5) * 50;
        const pts = [[x, y], [x + dx * 0.5 + (vr() - 0.5) * 14, y + dy * 0.5], [x + dx, y + dy]];
        P.band(mt, pts, (u) => 2.6 * (1 - u) + 0.6, rgba(GEM[2], 0.55), { clip, blur: 1.4 });
        P.band(mt, pts, (u) => 1 * (1 - u) + 0.3, rgba(GEM[0], 0.8), { clip });
      }
      // the snow woman's crest, carved in the face over her summer room: a big snowflake in a ring, frost caught in
      // its grooves (each stroke a shade on its lower edge, a pale lip on its upper, frost along it)
      {
        const C = crestOf(L);
        const carve = (pts, w) => {
          P.band(mt, pts.map(([a, b]) => [a + 1.3, b + 1.6]), w + 1.2, rgba(ROCK[5], 0.32), { clip, blur: 0.8 });
          P.band(mt, pts, w, rgba(SNOW[2], 0.62), { clip });
          P.band(mt, pts.map(([a, b]) => [a - 0.9, b - 1]), w * 0.45, rgba('#ffffff', 0.6), { clip });
        };
        P.glow(clip, C.x, C.y, C.r * 1.25, SNOW[1], 0.22);
        const ring = [];
        for (let a = 0; a <= TAU + 0.01; a += TAU / 72) ring.push([C.x + Math.cos(a) * C.r, C.y + Math.sin(a) * C.r]);
        carve(ring, 3.6);
        carve(ring.map(([a, b]) => [C.x + (a - C.x) * 0.9, C.y + (b - C.y) * 0.9]), 1.6);
        // frost beads in the ring's band, between the arms
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 + ((k + 0.5) * TAU) / 6;
          const [bx, by] = [C.x + Math.cos(a) * C.r * 0.95, C.y + Math.sin(a) * C.r * 0.95];
          P.detail(ell(bx + 0.8, by + 1, 3.2, 3.2), rgba(ROCK[5], 0.25));
          P.detail(ell(bx, by, 2.8, 2.8), rgba(SNOW[1], 0.8));
        }
        const arm = C.r * 0.76;
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 + (k * TAU) / 6;
          const at = (d) => [C.x + Math.cos(a) * d, C.y + Math.sin(a) * d];
          carve([at(12), at(arm * 0.5), at(arm)], 5.6);
          for (const [u, l] of [[0.42, 0.3], [0.68, 0.2]]) {
            const [bx, by] = at(arm * u);
            for (const s of [-1, 1]) {
              const b = a + s * 0.85;
              carve([[bx, by], [bx + Math.cos(b) * arm * l * 0.55, by + Math.sin(b) * arm * l * 0.55], [bx + Math.cos(b) * arm * l, by + Math.sin(b) * arm * l]], 3.6);
            }
          }
          // a round frost bead at each arm's tip
          const [tx, ty] = at(arm + 6);
          P.detail(ell(tx + 1, ty + 1.2, 5, 5), rgba(ROCK[5], 0.28));
          P.detail(ell(tx, ty, 4.6, 4.6), rgba(SNOW[1], 0.75));
          P.detail(ell(tx - 1.2, ty - 1.4, 1.8, 1.8), rgba('#ffffff', 0.85));
        }
        // its heart: a little hexagon
        const hex = [];
        for (let k = 0; k <= 6; k++) hex.push([C.x + Math.cos(-Math.PI / 2 + (k * TAU) / 6) * 11, C.y + Math.sin(-Math.PI / 2 + (k * TAU) / 6) * 11]);
        carve(hex, 3);
      }
      // under its floor, over the bottom floor: summer getting through the rock. The floor's warmth glowing in the
      // stone, the turf's grass roots poking out under it, warm veins running down, and the pond leaking: its warm
      // water freezing on the way down into a little icefall that ends in the snow.
      const Fl = L.FLOOR;
      const below = R.y + ROOM.turf;
      P.glow(clip, cx, below + 30, (R.x1 - R.x0) * 0.42, WARM[2], 0.16);
      const ur = rng(83);
      // the roots (none under the pond: it sits in a stone basin)
      for (let x = R.x0 + 40 + ur() * 30; x < R.x1 - 40; x += 34 + ur() * 46) {
        if (Fl && x > Fl.b0 - 30 && x < Fl.b1 + 30) continue;
        const l = 14 + ur() * 30;
        const sw = (ur() - 0.5) * 10;
        const pts = [[x, below - 3], [x + sw * 0.4, below + l * 0.4], [x - sw * 0.3, below + l * 0.75], [x + sw * 0.5, below + l]];
        P.band(mt, pts, (u) => 2.6 * (1 - u) + 0.35, rgba(WOOD[4], 0.7), { clip });
        P.band(mt, pts.map(([a, b]) => [a - 0.8, b]), (u) => 0.9 * (1 - u), rgba(WOOD[1], 0.55), { clip });
        if (ur() < 0.5) {
          const [bx, by] = pts[1];
          const s = ur() < 0.5 ? -1 : 1;
          P.band(mt, [[bx, by], [bx + s * 6, by + 5], [bx + s * 9, by + 11]], (u) => 1.3 * (1 - u) + 0.2, rgba(WOOD[4], 0.6), { clip });
        }
      }
      // short warm veins wandering down from the floor, a soft glow at each end
      for (let k = 0; k < 8; k++) {
        const x = R.x0 + 70 + ((k + 0.3 + ur() * 0.4) / 8) * (R.x1 - R.x0 - 140);
        if (Fl && x > Fl.b0 - 40 && x < Fl.b1 + 40) continue;
        const dy = 30 + ur() * 44;
        const s = ur() < 0.5 ? -1 : 1;
        const pts = [[x, below - 1], [x + s * 7, below + dy * 0.35], [x - s * 3, below + dy * 0.7], [x + s * 6, below + dy]];
        P.band(mt, pts, (u) => 3 * (1 - u) + 0.8, rgba(GEM[2], 0.42), { clip, blur: 1.6 });
        P.band(mt, pts, (u) => 1.2 * (1 - u) + 0.3, rgba(GEM[0], 0.7), { clip });
        P.glow(clip, x + s * 6, below + dy, 9, GEM[1], 0.3);
      }
      // the leak: a wet dark crack under the pond, a drip freezing on its lip, then the icefall down to the snow:
      // three strands twisting round each other, rippled where each drip froze, and an ice mound at its foot
      if (Fl) {
        const { x: lx, top, foot } = leakOf(L);
        const crack = [[lx - 10, below - 2], [lx + 4, below + 9], [lx - 3, below + 17], [lx, top + 2]];
        P.band(mt, crack, (u) => 3.6 * (1 - u * 0.4), rgba(ROCK[5], 0.6), { clip });
        P.band(mt, crack.map(([a, b]) => [a - 2, b]), (u) => 1.2 * (1 - u), rgba(ROCK[0], 0.5), { clip });
        P.glow(clip, lx, top, 30, WARM[1], 0.3);
        const n = Math.ceil((foot - top) / 8);
        const strands = [[-1, 9, 20, 0.4, ICE[3]], [1, 8, 18, 2.6, ICE[3]], [0, 10, 26, 4.4, ICE[2]]];
        for (const [side, w0, w1, ph, deep] of strands) {
          const L0 = [];
          const R0 = [];
          for (let i = 0; i <= n; i++) {
            const u = i / n;
            const y = top + (foot - top) * u;
            // (the side strands wind round the middle one: out and back, crossing behind it)
            const c = lx + side * Math.sin(u * 5.2 + ph) * (4 + u * 15) + Math.sin(u * 3 + ph) * 2;
            const w = (w0 + (w1 - w0) * u * u) * (1 + 0.16 * Math.sin(u * 26 + ph));
            L0.push([c - w / 2, y]);
            R0.push([c + w / 2, y]);
          }
          const strand = curve([[lx, top - 5], ...R0, ...L0.slice().reverse()]);
          P.add(strand, lin(lx - 16, 0, lx + 16, 0, [[0, ICE[0]], [0.4, ICE[1]], [1, deep]]), true, { lw: 1, lc: ICE[4], clip: [mt] });
          P.band(strand, L0.map(([a, b]) => [a + 2.8, b]), (u) => 2 * Math.sin(Math.min(1, u * 1.1) * Math.PI) + 0.4, rgba('#ffffff', 0.85), { clip: [strand, mt], blur: 0.6 });
          // the ripples: where each drip froze, a soft pale ring across it
          for (let i = 2; i < n - 1; i += 3) {
            const [a, y] = L0[i];
            const b = R0[i][0];
            P.band(strand, [[a, y], [(a + b) / 2, y + 2.4], [b, y]], 1.6, rgba(ICE[0], 0.55), { clip: [strand, mt], blur: 0.5 });
          }
        }
        // the drip on the crack's lip, and the ice mound at the foot (the snow drawn over its lower half)
        P.add(curve([[lx - 5, top - 6], [lx + 5, top - 6], [lx + 6, top + 2], [lx, top + 9], [lx - 6, top + 2]]), lin(lx - 6, 0, lx + 6, 0, [[0, ICE[0]], [1, ICE[2]]]), true, { lw: 0.9, lc: ICE[4] });
        const mound = curve([[lx - 54, foot + 12], [lx - 36, foot - 10], [lx - 12, foot - 22], [lx + 14, foot - 21], [lx + 38, foot - 9], [lx + 58, foot + 12]]);
        P.add(mound, lin(0, foot - 22, 0, foot + 10, [[0, ICE[0]], [0.5, ICE[1]], [1, ICE[3]]]), true, { lw: 1, lc: ICE[4], clip: [mt] });
        P.band(mound, [[lx - 32, foot - 8], [lx - 10, foot - 17], [lx + 16, foot - 16]], 2.4, rgba('#ffffff', 0.85), { clip: [mound, mt], blur: 0.6 });
      }
    }
  }, { out: ROCK[5], lw: 1.4 });
}

// The snow woman's crest carved over the summer room: centred in the plain face between the room's rim and the
// nearest ledges above it (index.js runs a frost glint round it now and then).
export function crestOf(L) {
  const R = L.ROOM;
  const up = L.LEDGES.filter((f) => !f.door && f.y < R.top - 120 && f.x1 > R.x0 && f.x0 < R.x1).reduce((m, f) => Math.max(m, f.y), R.top - 300);
  const top = up + 40;
  const bot = R.top - ROOM.rim - 34;
  const r = Math.max(30, Math.min(84, (bot - top) / 2));
  return { x: (R.x0 + R.x1) / 2, y: (top + bot) / 2, r };
}
// The pond's leak under the summer room (index.js lets a drop form on the crack's lip and fall, and glints run down
// the icefall): the crack's x, where the icefall starts under it, and its foot in the snow.
export function leakOf(L) {
  const Fl = L.FLOOR;
  const R = L.ROOM;
  if (!Fl || !R) return null;
  const top = R.y + ROOM.turf + 22;
  return { x: Fl.b0 + (Fl.b1 - Fl.b0) * 0.62, top, foot: L.GY + 6, mound: L.GY - 16 };
}

// ---------- the summer room ----------
// The cut's outline: its floor-line corners square, its top corners round.
export function roomPath(R, pad = 0) {
  const a = ROOM.arch + pad;
  const x0 = R.x0 - pad;
  const x1 = R.x1 + pad;
  const t = R.top - pad;
  const b = R.y + ROOM.turf;
  const p = new Path2D();
  p.moveTo(x0, b);
  p.lineTo(x0, t + a);
  p.quadraticCurveTo(x0, t, x0 + a, t);
  p.lineTo(x1 - a, t);
  p.quadraticCurveTo(x1, t, x1, t + a);
  p.lineTo(x1, b);
  p.closePath();
  return p;
}
// The horizon of the painted sea on the back wall, and the grass hills in front of it.
export const MURAL = { sea: 150, shore: 96 };
// One half of the room (`a`..`b`, absolute x): the mural (a summer sky and sea, painted a little wobbly, the gem sun's
// light warming it), the grass hills, the floor's turf, the warm pond's beach and the water's back, the rim.
export function roomPiece(L, a, b) {
  const R = L.ROOM;
  const Fl = L.FLOOR;
  const key = `fp:room:${H(L)}:${a}:${b}`;
  return piece(key, [a - 6, R.top - ROOM.rim - 6, b + 6, R.y + ROOM.turf + 12], (P) => {
    const cut = roomPath(R);
    // (the two halves overlap a little with the same pixels, so no seam shows where they meet)
    const half = poly([[a - 3, R.top - 60], [b + 3, R.top - 60], [b + 3, R.y + 60], [a - 3, R.y + 60]]);
    const clip = [cut, half];
    const sunX = L.SUN?.x ?? (R.x0 + R.x1) / 2;
    // the mural: a summer sky, deep at the top and pale down to the painted sea
    P.add(cut, lin(0, R.top, 0, R.y, [[0, SKYM[2]], [0.45, SKYM[1]], [0.72, SKYM[0]], [1, WARM[1]]]), false, { clip: half });
    // painted clouds, flat and a little wobbly, a brushy lighter top on each
    const r = rng(61);
    for (let x = R.x0 + 90 + r() * 60; x < R.x1 - 80; x += 190 + r() * 120) {
      const y = R.top + 70 + r() * 80;
      const w = 60 + r() * 50;
      const c = curve([[x - w, y + 8], [x - w * 0.7, y - 8], [x - w * 0.3, y - 14], [x - w * 0.1, y - 24], [x + w * 0.3, y - 18], [x + w * 0.6, y - 10], [x + w, y + 6], [x, y + 12]]);
      P.detail(c, rgba('#ffffff', 0.85), { clip });
      P.band(c, [[x - w * 0.6, y - 6], [x, y - 16], [x + w * 0.5, y - 8]], 4, rgba('#ffffff', 0.9), { clip: [c, half], blur: 1 });
      P.band(c, [[x - w * 0.8, y + 6], [x + w * 0.8, y + 6]], 4, rgba(SKYM[1], 0.5), { clip: [c, half], blur: 1.4 });
    }
    // the painted sea: a band of blue to the horizon, brushed wave strokes on it
    const sy = R.y - MURAL.sea;
    const sea = poly([[R.x0 - 4, sy], [R.x1 + 4, sy], [R.x1 + 4, R.y - MURAL.shore + 30], [R.x0 - 4, R.y - MURAL.shore + 30]]);
    P.detail(sea, lin(0, sy, 0, R.y - MURAL.shore + 30, [[0, SKYM[3]], [1, SKYM[1]]]), { clip });
    P.band(sea, [[R.x0, sy + 1], [R.x1, sy + 1]], 2, rgba('#ffffff', 0.8), { clip });
    for (let x = R.x0 + 30 + r() * 40; x < R.x1 - 20; x += 60 + r() * 70) {
      const y = sy + 8 + r() * 28;
      P.band(sea, [[x, y], [x + 7, y - 2], [x + 14, y]], 1.4, rgba('#ffffff', 0.7), { clip });
    }
    // the gem sun's warm light over everything, strongest under it
    P.glow(clip, sunX, R.top + 30, (R.x1 - R.x0) * 0.6, WARM[2], 0.5);
    P.glow(clip, sunX, R.top + 30, 220, GEM[1], 0.32);
    // the grass hills: two rows of soft mounds, the farther paler, blades along their crests (none of them under the
    // floor line: the turf's round ends under the doorways show the rock there, never a square of hill)
    const up = poly([[R.x0 - 60, R.top - 80], [R.x1 + 60, R.top - 80], [R.x1 + 60, R.y + 2], [R.x0 - 60, R.y + 2]]);
    for (const [row, base, hi, C0, C1] of [[0, R.y - MURAL.shore + 34, 46, GRASS[1], GRASS[2]], [1, R.y + 2, 54, GRASS[2], GRASS[3]]]) {
      const pts = [[R.x0 - 10, R.y + 40]];
      for (let x = R.x0 - 10; x <= R.x1 + 10; x += 16) pts.push([x, base - hi * (0.45 + 0.4 * Math.sin(x * 0.009 + row * 2.2) + 0.15 * Math.sin(x * 0.031 + row))]);
      pts.push([R.x1 + 10, R.y + 40]);
      const hill = poly(pts);
      P.add(hill, lin(0, base - hi, 0, base, [[0, C0], [1, C1]]), true, { lw: 1, lc: GRASS[4], clip: [cut, half, up], lineClip: cut });
      P.band(hill, pts.slice(1, -1).map(([x, y]) => [x, y + 7]), 6, rgba(GRASS[0], 0.4), { clip: [hill, cut, half, up], blur: 2 });
      const br = rng(17 + row);
      for (let i = 1; i < pts.length - 1; i += 1) {
        if (br() < 0.45) continue;
        const [x, y] = pts[i];
        const l = 5 + br() * 7;
        const lean = (br() - 0.5) * 5;
        P.stroke([[x, y + 3], [x + lean * 0.5, y - l * 0.5], [x + lean, y - l]], rgba(GRASS[row ? 4 : 3], 0.7), 1.2, { clip: [cut, half] });
      }
    }
    // the floor's turf: the walking line, grass blades lipping over its front, the rock showing under it
    {
      // (its ends round off under each doorway into the rock, never a square block of grass under the door)
      const d = ROOM.turf;
      const t = soft([[R.x0 - 2, R.y - 3], [R.x1 + 2, R.y - 3], [R.x1 + 2, R.y + d * 0.2], [R.x1 - d * 1.6, R.y + d], [R.x0 + d * 1.6, R.y + d], [R.x0 - 2, R.y + d * 0.2]], d * 0.8);
      P.add(t, lin(0, R.y - 3, 0, R.y + ROOM.turf, [[0, GRASS[2]], [0.45, GRASS[4]], [1, mixHex(GRASS[5], ROCK[4], 0.5)]]), false, { clip });
      const br = rng(29);
      for (let x = R.x0 + 4; x < R.x1; x += 5 + br() * 6) {
        if (Fl && x > Fl.b0 - 8 && x < Fl.b1 + 8) continue;
        const l = 3 + br() * 6;
        P.stroke([[x, R.y + 1], [x + (br() - 0.5) * 4, R.y - l]], rgba(br() < 0.5 ? GRASS[3] : GRASS[1], 0.85), 1.3, { clip });
      }
    }
    // the warm pond: its sandy beach dipping in at both ends, the water's back from its far rim
    if (Fl) {
      const b0 = Fl.b0;
      const b1 = Fl.b1;
      const beach = curve([[b0 - 40, R.y + 1], [b0 - 22, R.y - 4], [b0 + 6, R.y + POND.back + 6], [b0 + 30, R.y + POND.back], [b1 - 30, R.y + POND.back], [b1 - 6, R.y + POND.back + 6], [b1 + 22, R.y - 4], [b1 + 40, R.y + 1], [b1 + 40, R.y + ROOM.turf], [b0 - 40, R.y + ROOM.turf]]);
      P.add(beach, lin(0, R.y + POND.back, 0, R.y + ROOM.turf, [[0, SAND[1]], [1, SAND[3]]]), true, { lw: 1, lc: SAND[4], clip: half });
      const back = curve([[b0 + 4, R.y + POND.surf], [b0 + 26, R.y + POND.back + 4], [b1 - 26, R.y + POND.back + 4], [b1 - 4, R.y + POND.surf], [b1 - 8, R.y + POND.lip + 6], [b0 + 8, R.y + POND.lip + 6]]);
      P.detail(back, lin(0, R.y + POND.back, 0, R.y + POND.lip, [[0, WATER[2]], [1, WATER[4]]]), { clip: half });
      P.band(back, [[b0 + 30, R.y + POND.back + 5], [b1 - 30, R.y + POND.back + 5]], 2, rgba('#ffffff', 0.7), { clip: [back, half] });
    }
    // the rim: the cut's edge, shaded inside along its top and sides, warm where the gem light reaches it
    const inner = [[R.x0 + 1, R.y], [R.x0 + 1, R.top + ROOM.arch], [R.x0 + ROOM.arch * 0.3, R.top + ROOM.arch * 0.3], [R.x0 + ROOM.arch, R.top + 1], [R.x1 - ROOM.arch, R.top + 1], [R.x1 - ROOM.arch * 0.3, R.top + ROOM.arch * 0.3], [R.x1 - 1, R.top + ROOM.arch], [R.x1 - 1, R.y]];
    P.band(cut, inner, 22, rgba(ROCK[4], 0.3), { clip: [cut, half], blur: 6 });
    P.band(cut, inner, 6, rgba(mixHex(ROCK[3], WARM[3], 0.4), 0.6), { clip: [cut, half], blur: 1.4 });
    // the frame: a ring of carved ice blocks round the cut (the snow women's own work), frost on its outer edge, the
    // gem light warming its inner edge
    {
      const rim = ROOM.rim;
      const ring = new Path2D();
      ring.addPath(roomPath(R, rim));
      ring.addPath(cut);
      const above = poly([[a - 2, R.top - rim - 8], [b + 2, R.top - rim - 8], [b + 2, R.y + 1], [a - 2, R.y + 1]]);
      P.add(ring, lin(0, R.top - rim, 0, R.y, [[0, ICE[1]], [0.5, ICE[2]], [1, ICE[3]]]), true, { lw: 1.2, lc: ICE[5], clip: [half, above], lineClip: above, rule: 'evenodd' });
      // the joints between the blocks, radial round the corners
      const ar = ROOM.arch;
      const joints = [];
      for (const [x, s] of [[R.x0, -1], [R.x1, 1]]) {
        for (let y = R.y - 46; y > R.top + ar; y -= 52) joints.push([[x, y], [x + s * rim, y]]);
        const cx = x - s * ar;
        const cy = R.top + ar;
        for (const t of [0.22, 0.5, 0.78]) {
          const an = s < 0 ? Math.PI + t * Math.PI / 2 : -t * Math.PI / 2;
          const ux = Math.cos(an);
          const uy = Math.sin(an);
          joints.push([[cx + ux * ar, cy + uy * ar], [cx + ux * (ar + rim), cy + uy * (ar + rim)]]);
        }
      }
      for (let x = R.x0 + ar + 50; x < R.x1 - ar - 20; x += 64) joints.push([[x, R.top], [x, R.top - rim]]);
      for (const [p, q] of joints) {
        P.band(ring, [p, q], 1.6, rgba(ICE[5], 0.55), { clip: [ring, half], rule: 'evenodd' });
        P.band(ring, [[p[0] + 2, p[1] + 1], [q[0] + 2, q[1] + 1]], 1.2, rgba('#ffffff', 0.5), { clip: [ring, half] });
      }
      const outer = [[R.x0 - rim + 3, R.y], [R.x0 - rim + 3, R.top + ar], [R.x0 + ar * 0.25 - rim * 0.7, R.top + ar * 0.25 - rim * 0.7], [R.x0 + ar, R.top - rim + 3], [R.x1 - ar, R.top - rim + 3], [R.x1 - ar * 0.25 + rim * 0.7, R.top + ar * 0.25 - rim * 0.7], [R.x1 + rim - 3, R.top + ar], [R.x1 + rim - 3, R.y]];
      P.band(ring, outer, 4, rgba('#ffffff', 0.75), { clip: [roomPath(R, rim), half, above], blur: 1 });
      P.band(ring, inner, 5, rgba(WARM[2], 0.55), { clip: [roomPath(R, rim), half, above], blur: 1.6 });
    }
  }, { out: ROCK[5], lw: 1.2 });
}

// One of the room's doors standing open in its wall (`side` -1 the west wall, 1 the east): an arched wooden frame, its
// snow cap on the outside, a warm door mat inside, a little snow blown in across it (nobody ever shuts the door).
export const DOOR = { w: 56, h: 82 };
export function roomDoorPiece(side) {
  return piece(`fp:rdoor:${side}`, [-60, -DOOR.h - 26, 60, 10], (P) => {
    const w = DOOR.w;
    const h = DOOR.h;
    // the doorway: warm light from the room
    const hole = soft([[-w / 2, 0], [-w / 2, -h + 22], [-w / 2 + 6, -h + 6], [0, -h], [w / 2 - 6, -h + 6], [w / 2, -h + 22], [w / 2, 0]], 10);
    P.add(hole, lin(0, -h, 0, 0, [[0, WARM[2]], [1, WARM[1]]]), false);
    // the frame: two posts and an arched lintel, wood with a warm lit edge on the room side
    const frame = (x0, x1) => soft([[x0, 2], [x0, -h + 18], [x1, -h + 18], [x1, 2]], 2);
    for (const x of [-w / 2 - 7, w / 2]) P.add(frame(x, x + 7), sideLit(x, x + 7, WOOD, 2, 4), true, { lw: 1, lc: WOOD[5] });
    const arch = new Path2D();
    arch.moveTo(-w / 2 - 8, -h + 20);
    arch.quadraticCurveTo(-w / 2 - 6, -h - 6, 0, -h - 9);
    arch.quadraticCurveTo(w / 2 + 6, -h - 6, w / 2 + 8, -h + 20);
    arch.lineTo(w / 2 + 1, -h + 22);
    arch.quadraticCurveTo(w / 2 - 2, -h + 2, 0, -h);
    arch.quadraticCurveTo(-w / 2 + 2, -h + 2, -w / 2 - 1, -h + 22);
    arch.closePath();
    P.add(arch, lin(0, -h - 9, 0, -h + 22, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[5] });
    // snow piled on the arch's outside shoulder (the blizzard side)
    const s = side;
    P.add(curve([[s * 2, -h - 9], [s * 18, -h - 14], [s * (w / 2 + 6), -h - 4], [s * (w / 2 + 12), -h + 14], [s * (w / 2 + 4), -h + 10], [s * 16, -h - 5]]), lin(0, -h - 14, 0, -h + 12, [[0, SNOW[0]], [1, SNOW[2]]]), true, { lw: 0.9, lc: SNOW[4] });
    // the door mat inside (the room side) and the snow blown in across the sill, in a soft tongue onto the grass
    P.add(soft([[-s * 4, -1], [-s * 34, -1], [-s * 34, 3], [-s * 4, 3]], 1.5), STRIPE[2], true, { lw: 0.7, lc: STRIPE[3] });
    P.detail(soft([[-s * 8, 0], [-s * 30, 0], [-s * 30, 1.6], [-s * 8, 1.6]], 0.8), rgba(STRIPE[0], 0.7));
    P.add(curve([[s * 30, 1], [s * 10, -4], [-s * 8, -4.6], [-s * 30, -2], [-s * 40, 1], [-s * 10, 2]]), lin(0, -5, 0, 2, [[0, SNOW[0]], [1, SNOW[2]]]), true, { lw: 0.7, lc: SNOW[4] });
  }, { out: WOOD[5], lw: 1 });
}
// The door leaf, standing open on the snow side: a plank door with a round top, seen nearly edge on (index.js swings
// it a touch as someone passes). Its hinge at x 0.
export function doorLeafPiece(side) {
  return piece(`fp:leaf:${side}`, [-40, -DOOR.h - 6, 40, 10], (P) => {
    const w = 22 * side;
    const h = DOOR.h - 2;
    // (its foot runs on a little under the floor, where it's planted)
    const leaf = soft([[0, 6], [0, -h + 16], [w * 0.2, -h + 3], [w * 0.6, -h - 1], [w, -h + 6], [w, 6]], 6);
    P.add(leaf, lin(0, 0, w, 0, [[0, WOOD[3]], [1, WOOD[2]]]), true, { lw: 1, lc: WOOD[5] });
    for (const u of [0.33, 0.66]) P.band(leaf, [[w * u, -h + 6], [w * u, 0]], 1.2, rgba(WOOD[5], 0.35), { clip: leaf });
    P.detail(ell(w * 0.75, -h * 0.48, 2, 2.4), WOOD[5]);
    P.band(leaf, [[0, -6], [w, -8]], 3, rgba(SNOW[1], 0.8), { clip: leaf, blur: 0.8 });
  }, { out: WOOD[5], lw: 1 });
}

// ---------- the ledges, the summit, the cloud step ----------
// A blizzard ledge (local x 0 its west end, y 0 its floor): a snow pillow over a shelf of the mountain's rock that
// grows deeper toward the mountain, its tip rounded, icicles hanging under the tip.
export function ledgePiece(f) {
  const len = f.x1 - f.x0;
  const key = `fp:ledge:${len}:${f.wall}`;
  const most = ledgeDeep({ x0: 0, x1: len, wall: f.wall }, f.wall < 0 ? 0 : len);
  return piece(key, [-18, -16, len + 18, most + 30], (P) => {
    const g = { x0: 0, x1: len, wall: f.wall };
    const tip = f.wall < 0 ? len : 0;
    const out = f.wall < 0 ? 1 : -1;
    // the rock under it
    const under = [];
    for (let x = 0; x <= len; x += 12) under.push([x, ledgeDeep(g, x) + Math.sin(x * 0.07) * 3]);
    const rk = poly([[0, 4], [len, 4], ...under.slice().reverse()]);
    // (toward the mountain the shelf's rock melts into the face: its fill fades out and its outline stops short, so
    // there is never a hard straight edge where it meets the mountain)
    const wallX = f.wall < 0 ? 0 : len;
    const fadeA = wallX + (f.wall < 0 ? 1 : -1) * len * 0.62;
    const fade = lin(fadeA, 0, wallX, 0, [[0, 'rgba(0,0,0,0)'], [0.86, 'rgba(0,0,0,0.94)'], [1, 'rgba(0,0,0,1)']]);
    const keep = f.wall < 0 ? poly([[len * 0.3, -20], [len + 30, -20], [len + 30, most + 40], [len * 0.3, most + 40]]) : poly([[-30, -20], [len * 0.7, -20], [len * 0.7, most + 40], [-30, most + 40]]);
    P.add(rk, lin(0, 0, 0, most, [[0, ROCK[2]], [0.6, ROCK[3]], [1, ROCK[4]]]), true, { lw: 1.2, lc: ROCK[5], lineClip: keep });
    P.band(rk, [[0, 10], [len, 10]], 6, rgba(ROCK[0], 0.35), { clip: rk, blur: 2 });
    const r = rng(len * 7 + (f.wall < 0 ? 3 : 1));
    for (let x = 20 + r() * 30; x < len - 16; x += 40 + r() * 40) {
      // (none in the end that fades into the mountain: half faded, a crack there reads as a faint seam in the rock)
      if (Math.abs(x - wallX) < len * 0.36) continue;
      const d = ledgeDeep(g, x);
      P.band(rk, [[x, 14], [x + 3, d * 0.5], [x - 2, d - 6]], (u) => 2.4 * (1 - u) + 0.6, rgba(ROCK[5], 0.25), { clip: rk });
      P.band(rk, [[x - 3, 14], [x - 1, d * 0.4]], (u) => 1.6 * (1 - u), rgba(SNOW[1], 0.45), { clip: rk });
    }
    P.detail(rk, fade, { comp: 'destination-out' });
    // the snow pillow on top: soft, overhanging the tip in a round lip, thinner toward the mountain
    const lip = tip + out * 10;
    const pts = [[lip, 6], [lip, -3], [tip + out * 2, -9], [len / 2, -8], [len - tip - out * 6, -6], [len - tip + out * -2, 2], [len - tip, 8], [len / 2, 10], [tip, 12]];
    const pillow = curve(pts);
    // (its outline stops short toward the mountain as well: up in the snow mantle it melts into the mantle's snow)
    const keepP = f.wall < 0 ? poly([[len * 0.14, -20], [len + 30, -20], [len + 30, 30], [len * 0.14, 30]]) : poly([[-30, -20], [len * 0.86, -20], [len * 0.86, 30], [-30, 30]]);
    P.add(pillow, lin(0, -9, 0, 12, [[0, SNOW[0]], [0.6, SNOW[1]], [1, SNOW[3]]]), true, { lw: 1, lc: SNOW[4], lineClip: keepP });
    P.band(pillow, [[tip + out * 4, -5], [len / 2, -6], [len - tip, -4]], 3, rgba('#ffffff', 0.95), { clip: pillow, blur: 0.8 });
    // icicles under the tip, of different lengths
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const x = tip - out * (6 + i * 13 + r() * 5);
      icicle(P, x, 9, 4.5 + r() * 2.5, 9 + r() * 16);
    }
  }, { out: ROCK[5], lw: 1.2 });
}
// the icicle tips under a ledge (where index.js lets drops fall), local to the ledge
export const ledgeDrips = (f) => {
  const len = f.x1 - f.x0;
  const tip = f.wall < 0 ? len : 0;
  const out = f.wall < 0 ? 1 : -1;
  return [tip - out * 8, tip - out * 22];
};

// The flat summit (local x 0 its west end): an ice cap over the mountain's top, a round cornice off each end, and the
// mirror pool set in it: dark polished ice holding the night sky's reflection (the Tail Star shines up out of it).
export function summitPiece(S) {
  const len = S.x1 - S.x0;
  const p0 = S.p0 - S.x0;
  const p1 = S.p1 - S.x0;
  // (the summit's cap is the mountain's own snow cap, one build with the mountain for the checks: fp:mount)
  return mountain(piece(`fp:summit:${len}:${p0}:${p1}`, [-40, -20, len + 40, CAP.deep + 20], (P) => {
    const cap = curve([[-26, 6], [-24, -6], [-8, -10], [len / 2, -11], [len + 8, -10], [len + 24, -6], [len + 26, 6], [len + 12, 16], [len - 30, 30 + 10], [len * 0.7, CAP.deep - 8], [len * 0.5, CAP.deep], [len * 0.3, CAP.deep - 10], [30, 40], [-12, 16]]);
    // (its belly lies on the mountain's own snow mantle: outlined only along its top and round its cornices, so it melts
    // into the snow under it with no line between)
    const rim = poly([[-60, -30], [len + 60, -30], [len + 60, 18], [-60, 18]]);
    P.add(cap, lin(0, -11, 0, CAP.deep, [[0, SNOW[0]], [0.5, SNOW[1]], [1, SNOW[3]]]), true, { lw: 1.2, lc: SNOW[4], lineClip: rim });
    P.band(cap, [[-20, -4], [len / 2, -7], [len + 20, -4]], 3, rgba('#ffffff', 0.95), { clip: cap, blur: 0.8 });
    P.band(cap, [[0, 22], [len * 0.5, CAP.deep - 16], [len, 22]], 10, rgba(SNOW[3], 0.4), { clip: cap, blur: 4 });
    // the mirror pool: a flat oval of dark polished ice in the snow, a pale rim
    const cx = (p0 + p1) / 2;
    const rx = (p1 - p0) / 2;
    P.add(ell(cx, 1.5, rx + 3, 7.5), lin(0, -6, 0, 9, [[0, ICE[1]], [1, ICE[3]]]), true, { lw: 1, lc: ICE[5] });
    P.detail(ell(cx, 1.5, rx - 2, 5.2), lin(0, -4, 0, 7, [[0, '#2c3470'], [0.6, '#46468c'], [1, '#6a5a9e']]));
    P.detail(ell(cx - rx * 0.4, 0.2, rx * 0.3, 1), rgba('#ffffff', 0.35));
  }, { out: SNOW[4], lw: 1.1 }));
}
const mountain = (pc) => ((pc.family = 'fp:mount'), pc);
// where the Tail Star's reflection sits in the pool, local to the summit
export const STAR_AT = (S) => [(S.p0 + S.p1) / 2 - S.x0 + (S.p1 - S.p0) * 0.12, 1];

// The cloud step (local x 0 its west end): a soft fat cloud, flat where you stand on it.
// (the cloud step and the Sky Garden's cloud arch on it are one build: one family for the checks)
const cloudy = (pc) => ((pc.family = 'fp:cloud'), pc);
export function cloudPiece(len) {
  return cloudy(piece(`fp:cloud:${len}`, [-24, -16, len + 24, 46], (P) => {
    const pts = [[-14, 4], [-10, -6], [len * 0.2, -9], [len * 0.5, -10], [len * 0.8, -9], [len + 10, -6], [len + 16, 6], [len + 4, 20], [len * 0.82, 30], [len * 0.62, 36], [len * 0.4, 32], [len * 0.2, 36], [0, 24]];
    const c = curve(pts);
    P.add(c, lin(0, -10, 0, 36, [[0, '#ffffff'], [0.6, SNOW[1]], [1, SNOW[3]]]), true, { lw: 1, lc: SNOW[4] });
    for (const [x, y, r] of [[len * 0.22, 22, 14], [len * 0.55, 24, 16], [len * 0.82, 18, 12]]) P.band(c, [[x - r, y], [x, y + r * 0.4], [x + r, y]], 4, rgba(SNOW[3], 0.4), { clip: c, blur: 2 });
    P.band(c, [[-6, -4], [len / 2, -7], [len + 6, -4]], 3, rgba('#ffffff', 1), { clip: c, blur: 1 });
  }, { out: SNOW[4], lw: 1 }));
}

// ---------- the ice ladders ----------
// An ice ladder `h` tall (local x 0 its middle, y 0 its top): two carved ice rails and ice rungs, frost on their tops,
// a little icicle under some rungs.
export const RUNG = 22;
export function ladderPiece(h) {
  return piece(`fp:ladder:${h}`, [-16, -18, 16, h + 4], (P) => {
    const r = rng(h);
    for (const x of [-10, 10]) {
      const rail = box(x - 2.8, -14, 5.6, h + 18, 2.8);
      P.add(rail, lin(x - 2.8, 0, x + 2.8, 0, [[0, ICE[1]], [0.5, ICE[2]], [1, ICE[4]]]), true, { lw: 0.9, lc: ICE[5] });
      P.band(rail, [[x - 1, -12], [x - 1, h]], 1.1, rgba('#ffffff', 0.75), { clip: rail });
    }
    P.add(curve([[-14, -14], [-10, -19], [-6, -14], [-10, -11]]), SNOW[0], true, { lw: 0.8, lc: SNOW[4] });
    P.add(curve([[6, -14], [10, -19], [14, -14], [10, -11]]), SNOW[0], true, { lw: 0.8, lc: SNOW[4] });
    for (let y = 8; y < h - 4; y += RUNG) {
      const rung = box(-9, y - 2, 18, 4.2, 2);
      P.add(rung, lin(0, y - 2, 0, y + 2.2, [[0, ICE[1]], [1, ICE[3]]]), true, { lw: 0.8, lc: ICE[5] });
      P.detail(box(-8, y - 2.6, 16, 1.6, 0.8), rgba(SNOW[0], 0.9));
      if (r() < 0.3) icicle(P, -4 + r() * 8, y + 2, 2.6, 5 + r() * 6);
    }
  }, { out: ICE[5], lw: 0.9 });
}

// ---------- the snowy foot and its frozen pond ----------
export const STRIP = 660;
// One stretch of the ground [x0, x1] (absolute) down to `bottom`: deep snow, soft drift swells, wind ripples on it,
// the pond's ice sunk in it (cracks, snow dust, the fishing hole).
export function groundPiece(L, x0, x1, bottom) {
  const key = `fp:ground:${H(L)}:${x0}:${x1}:${bottom}`;
  return piece(key, [x0 - 8, L.GY - 30, x1 + 8, bottom + 2], (P) => {
    const at = (x) => groundY(L, x);
    const E0 = x0 - 40;
    const E1 = x1 + 40;
    const xs = [E0];
    for (const [px] of L.TERRAIN) if (px > E0 && px < E1) xs.push(px);
    xs.push(E1);
    // the snow's top: the walk line, with a soft bump or two of drift on it (never more than a few px)
    // (a sunk hollow's banks drop straight, the walls of the step in the terrain, each lip rounded over and each foot
    // filleted into the floor below; s: -1 the high side is west of the wall)
    const steps = [];
    for (let i = 1; i < L.TERRAIN.length; i++) {
      const [ax, ay] = L.TERRAIN[i - 1];
      const [bx, by] = L.TERRAIN[i];
      if (ax === bx && ay !== by && ax > E0 && ax < E1) steps.push({ x: ax, hi: Math.min(ay, by), lo: Math.max(ay, by), s: by > ay ? -1 : 1 });
    }
    const nearStep = (x) => steps.some((w) => Math.abs(x - w.x) < 7);
    const line = [];
    for (let x = E0; x <= E1; x += 10) {
      if (nearStep(x)) continue;
      const onIce = L.ICE && x > L.ICE.x0 - 2 && x < L.ICE.x1 + 2;
      const bump = onIce ? 0 : 2.4 * Math.max(0, Math.sin(x * 0.021)) * Math.max(0, Math.sin(x * 0.0057 + 1));
      line.push([x, at(x) - bump]);
    }
    for (const px of xs) if (!nearStep(px) && !line.some(([x]) => x === px)) line.push([px, at(px)]);
    for (const w of steps) {
      const d = Math.min(8, (w.lo - w.hi) / 3);
      for (const [dx, y] of [[6, w.hi + 0.4], [3, w.hi + 1.5], [1, w.hi + d * 0.5], [0, w.hi + d], [0, w.lo - 3], [-1.2, w.lo - 0.8], [-3, w.lo]]) line.push([w.x + w.s * dx, y]);
    }
    line.sort((p, q) => p[0] - q[0] || (q[1] - p[1]) * (steps.find((w) => Math.abs(w.x - p[0]) < 7)?.s ?? 1));
    const land = poly([...line, [E1, bottom], [E0, bottom]]);
    P.add(land, lin(0, L.GY - 4, 0, bottom, [[0, SNOW[0]], [0.12, SNOW[1]], [0.5, SNOW[3]], [1, SNOW[5]]]), true, { lw: 1.1, lc: SNOW[4] });
    // the drifts: soft lighter swells under the top, a cool shade under each
    for (const d of [16, 40, 70]) {
      const band = [];
      for (let x = Math.floor(E0 / 20) * 20 - 20; x <= E1 + 20; x += 20) band.push([x, at(x) + d + Math.sin(x * 0.009 + d) * 6]);
      P.band(land, band, 8, rgba(d === 40 ? SNOW[0] : SNOW[4], d === 40 ? 0.5 : 0.18), { blur: 3 });
    }
    // wind ripples on the snow's face: short curved strokes in little groups
    const r = rng(x0 * 3 + 7);
    for (let x = x0 + 30 + r() * 50; x < x1 - 20; x += 70 + r() * 90) {
      if (L.ICE && x > L.ICE.x0 - 30 && x < L.ICE.x1 + 30) continue;
      const y = at(x) + 22 + r() * 34;
      const n = 1 + Math.floor(r() * 3);
      for (let j = 0; j < n; j++) P.band(land, [[x + j * 9, y + j * 6], [x + 10 + j * 9, y - 2 + j * 6], [x + 20 + j * 9, y + j * 6]], 1.4, rgba(SNOW[4], 0.35));
    }
    // the pond's ice: flat and pale blue, sunk in the snow, its banks softly rounded down onto it
    const I = L.ICE;
    if (I && I.x1 > x0 - 40 && I.x0 < x1 + 40) {
      const ice = poly([[I.x0 - 2, I.y], [I.x1 + 2, I.y], [I.x1 + 2, I.y + 26], [I.x0 - 2, I.y + 26]]);
      P.add(ice, lin(0, I.y, 0, I.y + 26, [[0, ICE[1]], [0.3, ICE[2]], [1, ICE[4]]]), false, { clip: land });
      P.band(land, [[I.x0, I.y + 1.5], [I.x1, I.y + 1.5]], 2, rgba('#ffffff', 0.9), { clip: ice });
      const cr = rng(I.x0);
      for (let k = 0; k < 5; k++) {
        const x = I.x0 + 20 + cr() * (I.x1 - I.x0 - 40);
        const y = I.y + 6 + cr() * 14;
        P.band(ice, [[x, y], [x + 10, y + 3], [x + 18, y + 1], [x + 26, y + 5]], 0.9, rgba(ICE[5], 0.5), { clip: [land, ice] });
      }
      P.band(ice, [[I.x0 + 14, I.y + 12], [I.x0 + 40, I.y + 14]], 5, rgba(SNOW[0], 0.6), { clip: [land, ice], blur: 2 });
      // the fishing hole: dark water in a pale rim of cut ice
      if (L.HOLE) {
        const hx = L.HOLE.x;
        P.add(ell(hx, I.y + 2, 15, 4.6), lin(0, I.y - 3, 0, I.y + 7, [[0, ICE[0]], [1, ICE[3]]]), true, { lw: 0.9, lc: ICE[5] });
        P.detail(ell(hx, I.y + 2.4, 11, 3), lin(0, I.y, 0, I.y + 5, [[0, WATER[4]], [1, '#1c4a64']]));
      }
    }
  }, { out: SNOW[4], lw: 1.1 });
}

// ---------- the ways out ----------
// The warm road down to Serpent Springs: a deep snowbank at the map's west edge with a round tunnel mouth into it,
// amber light inside (the springs' warmth comes up it), a little paper lantern at its shoulder, the road's signpost.
export function springsDoorPiece() {
  return piece('fp:door:springs', [-120, -170, 170, 12], (P) => {
    const bank = curve([[-120, 10], [-120, -120], [-70, -150], [0, -146], [56, -120], [86, -70], [96, -20], [100, 10]]);
    P.add(bank, lin(-120, 0, 100, 0, [[0, SNOW[0]], [0.6, SNOW[1]], [1, SNOW[3]]]), true, { lw: 1.2, lc: SNOW[4] });
    P.band(bank, [[-110, -128], [-40, -148], [40, -126], [80, -70]], 6, rgba('#ffffff', 0.9), { clip: bank, blur: 1.6 });
    const mouth = soft([[-40, 4], [-40, -54], [-28, -78], [0, -88], [28, -78], [40, -54], [40, 4]], 18);
    P.add(mouth, rad(0, -20, 90, [[0, WARM[1]], [0.5, WARM[3]], [1, WARM[5]]], 0, -60), true, { lw: 1.4, lc: mixHex(SNOW[5], WARM[5], 0.4) });
    P.band(mouth, [[-40, -50], [-26, -76], [0, -86], [26, -76], [40, -50]], 8, rgba(SNOW[5], 0.4), { clip: mouth, blur: 3 });
    // steps going down inside, warm-lit
    for (let k = 0; k < 3; k++) P.detail(soft([[-30 + k * 4, -6 - k * 10], [30 - k * 4, -6 - k * 10], [30 - k * 4, -2 - k * 10], [-30 + k * 4, -2 - k * 10]], 1), rgba(WARM[4], 0.55 - k * 0.12), { clip: mouth });
    // the lantern at its shoulder
    P.stroke([[50, -98], [50, -86]], WOOD[4], 1.2);
    P.add(soft([[43, -86], [57, -86], [58, -64], [42, -64]], 5), lin(0, -86, 0, -64, [[0, WARM[0]], [1, WARM[2]]]), true, { lw: 1, lc: WARM[5] });
    P.detail(box(44, -88, 12, 3, 1), WOOD[4]);
    P.detail(box(44, -65, 12, 3, 1), WOOD[4]);
    // the road's signpost, east of the mouth
    P.add(box(86, -76, 7, 86, 3), sideLit(86, 93, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
    const b = signBoard(P, 30, -98, 150, -72, -1, [WOOD[1], WOOD[2]], WOOD[5]);
    P.band(b, [[33, -95.5], [147, -95.5]], 1.4, rgba(WOOD[0], 0.6));
    snowCap(P, 34, 148, -98, 5);
    letterWords(P, 90, -84.5, 'Serpent Springs', 'fpRoad', 108);
  }, { out: SNOW[4], lw: 1.1 });
}
// The way up to the Sky Garden off the cloud step: a soft cloud arch, its signpost (the column of cloud rising from it
// is drawn live, index.js).
export function skyDoorPiece() {
  return cloudy(piece('fp:door:sky', [-160, -170, 80, 10], (P) => {
    const arch = new Path2D();
    const puffs = [[-44, -10, 18], [-48, -40, 17], [-42, -70, 17], [-26, -94, 18], [0, -104, 20], [26, -94, 18], [42, -70, 17], [48, -40, 17], [44, -10, 18]];
    for (const [x, y, r] of puffs) arch.addPath(ell(x, y, r, r * 0.9));
    P.add(arch, lin(0, -120, 0, 10, [[0, '#ffffff'], [1, SNOW[2]]]), true, { lw: 1, lc: SNOW[4], rule: 'nonzero' });
    P.detail(soft([[-30, 6], [-30, -60], [0, -86], [30, -60], [30, 6]], 24), rad(0, -40, 70, [[0, rgba('#ffffff', 0.9)], [1, rgba(SKYM[0], 0.5)]]));
    for (const [x, y, r] of puffs) P.detail(ell(x - r * 0.3, y - r * 0.35, r * 0.45, r * 0.3), rgba('#ffffff', 0.9));
    // its signpost, west of it, planted in the cloud
    P.add(box(-96, -76, 7, 86, 3), sideLit(-96, -89, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
    const b = signBoard(P, -150, -98, -40, -72, 1, [ICE[0], ICE[1]], ICE[5]);
    P.band(b, [[-147, -95.5], [-43, -95.5]], 1.4, rgba('#ffffff', 0.7));
    snowCap(P, -146, -44, -98, 5);
    letterWords(P, -101, -84.5, 'Sky Garden', 'fpRoad', 84);
    arrow(P, -50, -85, -1, ICE[5]);
  }, { out: SNOW[4], lw: 1 }));
}

// A small painted arrow (`dir` -1 up, 0 east, 1 down), round-ended, never a font's glyph.
function arrow(P, x, y, dir, c) {
  const pts = dir === -1 ? [[x, y - 4.5], [x + 4, y], [x + 1.4, y], [x + 1.4, y + 4], [x - 1.4, y + 4], [x - 1.4, y], [x - 4, y]] : [[x + 4.5, y], [x, y - 4], [x, y - 1.4], [x - 4, y - 1.4], [x - 4, y + 1.4], [x, y + 1.4], [x, y + 4]];
  P.add(soft(pts, 0.8), c, false);
}

// ---------- the props ----------
// A sign: a frosty board on a post with a snow cap, or one of the snow women's warm summer boards.
const SIGNS = {
  members: { words: ['SUMMER', 'snow women only'], warm: true, w: 62, arrow: -1 },
  summer: { words: ['SUMMER.', 'KEEP DOOR SHUT.'], warm: true, w: 62 },
  winter: { words: ['WINTER', 'shut it behind you'], warm: true, w: 62, arrow: 0 },
  star: { words: ['THE TAIL STAR', '(look down)'], warm: false, w: 66 },
};
export function signPiece(say) {
  const S = SIGNS[say] ?? SIGNS.members;
  return piece(`fp:sign:${say}`, [-44, -84, 44, 12], (P) => {
    const w = S.w;
    P.add(box(-3.5, -46, 7, 58, 3), sideLit(-3.5, 3.5, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
    const C = S.warm ? [STRIPE[0], mixHex(STRIPE[0], WARM[2], 0.4)] : [ICE[0], ICE[1]];
    const b = soft([[-w / 2, -76], [w / 2, -76], [w / 2, -42], [-w / 2, -42]], 6);
    P.add(b, lin(0, -76, 0, -42, [[0, C[0]], [1, C[1]]]), true, { lw: 1, lc: S.warm ? STRIPE[3] : ICE[5] });
    if (S.warm) P.band(b, [[-w / 2 + 3, -45], [w / 2 - 3, -45]], 2.4, rgba(STRIPE[2], 0.7), { clip: b });
    snowCap(P, -w / 2 + 2, w / 2 - 2, -76, 6);
    const ax = S.arrow != null ? 6 : 0;
    letterWords(P, -ax, -63, S.words[0], S.warm ? 'fpSummer' : 'fpStar', w - 8 - ax * 2);
    if (S.arrow != null) arrow(P, w / 2 - 9, -63.5, S.arrow, STRIPE[3]);
    letterWords(P, 0, -51, S.words[1], 'fpSmall', w - 8);
  }, { out: WOOD[5], lw: 1 });
}
// The snow women's holiday luggage: a big pale-blue case, a pink one on it and a round hatbox on top, stickers and
// tags, snow on the top.
export function luggagePiece() {
  return piece('fp:luggage', [-46, -82, 46, 12], (P) => {
    const big = box(-38, -32, 76, 34, 6);
    P.add(big, lin(0, -32, 0, 2, [[0, ICE[1]], [1, ICE[3]]]), true, { lw: 1.1, lc: ICE[5] });
    for (const x of [-22, 22]) P.add(box(x - 3, -34, 6, 36, 2), WOOD[3], true, { lw: 0.8, lc: WOOD[5] });
    P.stroke([[-10, -32], [-10, -38], [-7, -41], [7, -41], [10, -38], [10, -32]], WOOD[4], 2.2);
    // its stickers: a sun, a heart, SUMMER
    P.add(ell(-8, -16, 6, 6), SUNC[1], true, { lw: 0.7, lc: SUNC[3] });
    P.add(soft([[2, -22], [18, -22], [18, -12], [2, -12]], 2), '#ffffff', true, { lw: 0.6, lc: STRIPE[2] });
    letterWords(P, 10, -17, 'SUMMER', 'fpTag', 15);
    const mid = box(-28, -56, 54, 24, 5);
    P.add(mid, lin(0, -56, 0, -32, [[0, GEM[1]], [1, GEM[3]]]), true, { lw: 1, lc: GEM[5] });
    P.detail(box(-26, -46, 50, 3, 1.5), rgba(GEM[4], 0.5));
    P.add(ell(-14, -45, 4, 4), GEM[0], true, { lw: 0.6, lc: GEM[4] });
    const hat = curve([[-18, -56], [-18, -66], [-4, -70], [10, -68], [14, -60], [14, -55]]);
    P.add(hat, lin(0, -70, 0, -55, [[0, SUNC[0]], [1, SUNC[2]]]), true, { lw: 1, lc: SUNC[3] });
    P.band(hat, [[-18, -60], [14, -60]], 3, rgba(STRIPE[2], 0.8), { clip: hat });
    snowCap(P, -18, 12, -68, 5);
    snowCap(P, -38, -18, -32, 4);
  }, { out: ICE[5], lw: 1 });
}
// its tags (index.js flutters them), hung from the big case's handle
export const LUGGAGE_TAGS = [[-20, -30], [26, -54]];

// A snowy pine at the mountain's foot: a straight trunk, four tiers of boughs, snow on each tier's top.
export function pinePiece() {
  return piece('fp:pine', [-40, -132, 40, 12], (P) => {
    P.add(box(-4, -30, 8, 42, 3), sideLit(-4, 4, WOOD, 3, 5), true, { lw: 0.9, lc: WOOD[5] });
    const tiers = [[-24, 34], [-54, 28], [-82, 22], [-106, 14]];
    tiers.forEach(([y, w], i) => {
      const h = 34 - i * 3;
      const t = curve([[-w, y + 4], [-w * 0.5, y - h * 0.45], [0, y - h], [w * 0.5, y - h * 0.45], [w, y + 4], [w * 0.4, y + 8], [0, y + 5], [-w * 0.4, y + 8]]);
      P.add(t, lin(-w, 0, w, 0, [[0, PINE[2]], [0.5, PINE[3]], [1, PINE[4]]]), true, { lw: 1, lc: PINE[4] });
      const s = curve([[-w * 0.78, y], [-w * 0.4, y - h * 0.4], [0, y - h + 3], [w * 0.35, y - h * 0.45], [w * 0.6, y - 2], [w * 0.2, y - 6], [-w * 0.3, y - 2]]);
      P.add(s, lin(0, y - h, 0, y, [[0, SNOW[0]], [1, SNOW[2]]]), true, { lw: 0.8, lc: SNOW[4] });
    });
  }, { out: PINE[4], lw: 1 });
}
// A deck chair (`flip`: facing west): a wooden frame, a striped canvas sling, a towel over its back.
export function chairPiece(flip) {
  const s = flip ? -1 : 1;
  return piece(`fp:chair:${s}`, [-40, -52, 40, 12], (P) => {
    // the frame: back legs leaning, the seat rail, front legs
    for (const [a, b] of [[[-28 * s, 2], [-13 * s, -40]], [[-6 * s, 2], [10 * s, -18]], [[26 * s, 2], [12 * s, -18]]]) {
      P.add(soft([[a[0] - 2, a[1]], [a[0] + 2, a[1]], [b[0] + 2, b[1]], [b[0] - 2, b[1]]], 1.5), WOOD[3], true, { lw: 0.8, lc: WOOD[5] });
    }
    // the sling: from the top of the back down to the front rail, sagging
    const sling = curve([[-15 * s, -46], [-10 * s, -46], [-2 * s, -24], [14 * s, -16], [24 * s, -18], [22 * s, -12], [6 * s, -10], [-10 * s, -26], [-20 * s, -42]]);
    P.add(sling, lin(-20 * s, 0, 24 * s, 0, [[0, STRIPE[0]], [1, STRIPE[1]]]), true, { lw: 1, lc: STRIPE[3] });
    for (const u of [0.25, 0.5, 0.75]) P.band(sling, [[(-20 + 44 * u) * s - 6 * s, -50], [(-20 + 44 * u) * s + 2 * s, -6]], 4, rgba(STRIPE[2], 0.75), { clip: sling });
  }, { out: WOOD[5], lw: 1 });
}
// Lady Fubuki's own sun lounger (scenery chair `queen`; render/frozenpeak/residents.js lays her out on it): long and
// low, a white frame on four short legs, a long striped cushion with a roll pillow at the head, its back raised at her
// lounge's angle (render/fubuki/index.js LOUNGE_BACK, 50 degrees from upright) from just behind where her hip rests
// (x 0, LOUNGER.hip over the floor). `flip`: its back to the east.
export const LOUNGER = { hip: 22, back: 50 };
export function loungerPiece(flip) {
  const s = flip ? -1 : 1;
  return piece(`fp:lounger:${s}`, [-70, -76, 80, 12], (P) => {
    const a = (LOUNGER.back * Math.PI) / 180;
    // (along her back: up and back from her hip; and out from it, under her)
    const ux = -Math.sin(a) * s;
    const uy = -Math.cos(a);
    const px = -Math.cos(a) * s;
    const py = Math.sin(a);
    const at = (t, o) => [-6 * s + ux * t + px * o, -20 + uy * t + py * o];
    const frame = ['#ffffff', '#eef2fa', '#d4dcec', '#a8b4cc', '#7c88a6', '#5a6482'];
    // its legs, four short white posts to the grass
    for (const x of [-34, -12, 30, 62]) P.add(soft([[x * s - 2, 4], [x * s - 2, -16], [x * s + 2, -16], [x * s + 2, 4]], 1.2), sideLit(x * s - 2, x * s + 2, frame, 2, 4), true, { lw: 0.8, lc: frame[5] });
    // the frame: the seat and leg rest in one long rail, the raised back
    P.add(soft([[-10 * s, -19], [68 * s, -19], [68 * s, -14], [-10 * s, -14]], 2), lin(0, -19, 0, -14, [[0, frame[1]], [1, frame[3]]]), true, { lw: 0.9, lc: frame[5] });
    const b0 = at(-2, 2);
    const b1 = at(60, 2);
    const b2 = at(60, 7);
    const b3 = at(-2, 7);
    P.add(soft([b0, b1, b2, b3], 2), lin(b0[0], b0[1], b3[0], b3[1], [[0, frame[1]], [1, frame[3]]]), true, { lw: 0.9, lc: frame[5] });
    // the back's prop down to the rail
    P.add(soft([[at(34, 5)[0] - 1.6, at(34, 5)[1]], [at(34, 5)[0] + 1.6, at(34, 5)[1]], [-30 * s + 1.6, -17], [-30 * s - 1.6, -17]], 1), frame[3], true, { lw: 0.7, lc: frame[5] });
    // the cushion: one long striped pad over seat, leg rest and back, rounded at both ends
    const c0 = at(58, -1);
    const c1 = at(58, 4.4);
    const cush = curve([[66 * s, -19.4], [66 * s, -24.2], [4 * s, -24.2], at(2, -1), c0, at(62, 1.6), c1, at(4, 4.4), [-2 * s, -19.4]]);
    P.add(cush, lin(0, -25, 0, -19, [[0, STRIPE[0]], [1, mixHex(STRIPE[0], STRIPE[1], 0.4)]]), true, { lw: 1, lc: STRIPE[3] });
    for (let k = 0; k < 7; k++) P.band(cush, [[(6 + k * 9) * s, -26], [(6 + k * 9) * s, -18]], 3.2, rgba(STRIPE[1], 0.85), { clip: cush });
    for (let k = 0; k < 5; k++) {
      const q0 = at(6 + k * 11, -3);
      const q1 = at(6 + k * 11, 7);
      P.band(cush, [q0, q1], 3.2, rgba(STRIPE[1], 0.85), { clip: cush });
    }
    // the roll pillow at the head
    const pc = at(56, -2.6);
    P.add(ell(pc[0], pc[1], 6.4, 4.2, -s * (Math.PI / 2 - a)), lin(0, pc[1] - 4, 0, pc[1] + 4, [[0, '#ffffff'], [1, ICE[1]]]), true, { lw: 0.9, lc: ICE[4] });
    P.detail(ell(pc[0] - s, pc[1] - 1.2, 2.6, 1.2, -s * (Math.PI / 2 - a)), rgba('#ffffff', 0.9));
    // its shadow on the grass
    P.add(ell(14 * s, 3, 52, 3), rgba(GRASS[4], 0.3), false);
  }, { out: STRIPE[3], lw: 1 });
}
// A shut door in the summer room's doorway (while the room is shut, data/maps.js peak `shut`): a round-topped plank door
// filling it, iron straps and a ring, warm light leaking round its edges, a little board hung on it.
export function shutDoorPiece(side) {
  return piece(`fp:shutdoor:${side}`, [-34, -DOOR.h - 4, 34, 6], (P) => {
    const w = DOOR.w - 2;
    const h = DOOR.h - 1;
    const door = soft([[-w / 2, 2], [-w / 2, -h + 22], [-w / 2 + 6, -h + 6], [0, -h], [w / 2 - 6, -h + 6], [w / 2, -h + 22], [w / 2, 2]], 10);
    P.add(door, lin(-w / 2, 0, w / 2, 0, [[0, WOOD[3]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[5] });
    for (const x of [-w / 4, 0, w / 4]) P.band(door, [[x, -h], [x, 2]], 1.1, rgba(WOOD[5], 0.4), { clip: door });
    for (const y of [-h + 24, -18]) P.band(door, [[-w / 2, y], [w / 2, y]], 3.4, rgba('#5a6482', 0.85), { clip: door });
    for (const y of [-h + 24, -18]) for (const x of [-w / 2 + 5, w / 2 - 5]) P.detail(ell(x, y, 1, 1), rgba('#c8d0e0', 0.9));
    // warm light round its edges, from the room behind it
    P.stroke(cr([[-w / 2 + 1, 0], [-w / 2 + 1, -h + 22], [-w / 2 + 7, -h + 6], [0, -h + 1], [w / 2 - 7, -h + 6], [w / 2 - 1, -h + 22], [w / 2 - 1, 0]], false, 8), rgba(WARM[1], 0.6), 1.2);
    // its ring
    P.stroke(Array.from({ length: 13 }, (_, k) => [side * -14 + 3.2 * Math.cos((k / 12) * TAU), -38 + 3.2 * Math.sin((k / 12) * TAU)]), '#5a6482', 1.1);
    // the board hung on it from a nail
    P.stroke([[-7, -58], [0, -64], [7, -58]], rgba(WOOD[5], 0.9), 0.6);
    const b = soft([[-15, -58], [15, -58], [15, -48], [-15, -48]], 2.5);
    P.add(b, lin(0, -58, 0, -48, [[0, STRIPE[0]], [1, mixHex(STRIPE[0], WARM[2], 0.4)]]), true, { lw: 0.8, lc: STRIPE[3] });
    letterWords(P, 0, -53, 'MEMBERS ONLY', 'fpSmall', 26);
    P.add(soft([[-w / 2, -2], [w / 2, -2], [w / 2, 3], [-w / 2, 3]], 1.4), rgba(SNOW[1], 0.9), false);
  }, { out: WOOD[5], lw: 1 });
}
// The towel over a deck chair's back (its own piece so it can sway: index.js hangs it at TOWEL off the chair, local
// 0,0 where it folds over the back's top).
export const TOWEL = { x: -13, y: -48 };
export function towelPiece(flip) {
  const s = flip ? -1 : 1;
  return piece(`fp:towel:${s}`, [-10, -4, 10, 26], (P) => {
    const towel = curve([[-4 * s, 0], [4 * s, -1], [6 * s, 12], [3 * s, 22], [-1 * s, 20], [-2 * s, 10]]);
    P.add(towel, lin(0, -1, 0, 22, [[0, ICE[0]], [1, ICE[2]]]), true, { lw: 0.8, lc: ICE[4] });
    P.band(towel, [[-2 * s, 14], [5 * s, 14]], 1.6, rgba(GEM[3], 0.7), { clip: towel });
    P.band(towel, [[-1 * s, 17], [4 * s, 17]], 1, rgba(GEM[3], 0.5), { clip: towel });
  }, { out: ICE[4], lw: 0.8 });
}
// A beach parasol: its pole planted in the grass (the canopy is its own piece, index.js lets it ripple).
export function parasolPolePiece() {
  return piece('fp:parasol:pole', [-10, -96, 10, 12], (P) => {
    P.add(box(-2, -92, 4, 104, 2), sideLit(-2, 2, WOOD, 1, 3), true, { lw: 0.8, lc: WOOD[5] });
    P.add(ell(0, -1, 9, 3), rgba(GRASS[4], 0.5), false);
  }, { out: WOOD[5], lw: 0.8 });
}
export const CANOPY = { y: -92, w: 46 };
export function parasolCanopyPiece() {
  return piece('fp:parasol:canopy', [-54, -30, 54, 18], (P) => {
    const w = CANOPY.w;
    const pts = [[-w, 6], [-w * 0.6, -14], [0, -24], [w * 0.6, -14], [w, 6]];
    // the scalloped hem
    const hem = [];
    const n = 7;
    for (let i = n; i >= 0; i--) {
      const x = -w + (2 * w * i) / n;
      hem.push([x, 6], [x - w / n, 12]);
    }
    const can = curve([...pts, ...hem.slice(0, -1)]);
    P.add(can, lin(-w, 0, w, 0, [[0, STRIPE[0]], [1, STRIPE[1]]]), true, { lw: 1, lc: STRIPE[3] });
    for (let i = 0; i < n; i += 2) {
      const xa = -w + (2 * w * i) / n;
      const xb = -w + (2 * w * (i + 1)) / n;
      P.detail(poly([[0, -24], [xa, 12], [xb, 12]]), rgba(STRIPE[2], 0.85), { clip: can });
    }
    P.add(ell(0, -25, 3.2, 3.2), WOOD[2], true, { lw: 0.7, lc: WOOD[5] });
    P.band(can, [[-w * 0.6, -10], [-w * 0.2, -20]], 3, rgba('#ffffff', 0.6), { clip: can, blur: 1 });
  }, { out: STRIPE[3], lw: 1 });
}
// Sunflowers: three stems with leaves (their heads are their own piece, index.js nods them toward the gem sun).
export const SUNFLOWERS = [[-16, -60], [2, -76], [18, -50]];
export function flowerStemsPiece() {
  return piece('fp:flowers:stems', [-34, -82, 34, 12], (P) => {
    SUNFLOWERS.forEach(([x, top], i) => {
      P.add(box(x - 2, top, 4, -top + 6, 2), lin(x - 2, 0, x + 2, 0, [[0, GRASS[2]], [1, GRASS[4]]]), true, { lw: 0.7, lc: GRASS[5] });
      for (const [dy, s] of [[0.45, -1], [0.7, 1]]) {
        const y = top * (1 - dy) + 2;
        const lf = curve([[x, y], [x + s * 8, y - 6], [x + s * 15, y - 2], [x + s * 8, y + 3]]);
        P.add(lf, lin(x, 0, x + s * 15, 0, [[0, GRASS[3]], [1, GRASS[1]]]), true, { lw: 0.7, lc: GRASS[5] });
      }
      void i;
    });
    P.add(ell(0, 0, 26, 3.4), rgba(GRASS[5], 0.35), false);
  }, { out: GRASS[5], lw: 0.8 });
}
export function sunflowerHeadPiece(r) {
  return piece(`fp:flowers:head:${r}`, [-r * 2, -r * 2, r * 2, r * 2], (P) => {
    const pet = new Path2D();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      pet.addPath(ell(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, r * 0.62, r * 0.26, a));
    }
    P.add(pet, rad(0, 0, r * 1.7, [[0, SUNC[2]], [1, SUNC[1]]]), true, { lw: 0.7, lc: SUNC[3], rule: 'nonzero' });
    P.add(ell(0, 0, r * 0.62, r * 0.62), rad(-r * 0.15, -r * 0.15, r * 0.7, [[0, WOOD[3]], [1, WOOD[5]]]), true, { lw: 0.7, lc: WOOD[5] });
    P.detail(ell(-r * 0.2, -r * 0.22, r * 0.2, r * 0.14), rgba(WOOD[1], 0.6));
  }, { out: SUNC[3], lw: 0.8 });
}
// The snow-cone stall on its deck: a little counter, a scalloped awning on two poles, its board (SNOW CONES (warm)),
// three cones on the counter, the shaved ice heaped pink, blue and gold.
export const CONES = [[-28, -36], [-12, -36], [4, -36]];
export function stallPiece() {
  return piece('fp:stall', [-66, -128, 66, 12], (P) => {
    // the poles and the awning
    for (const x of [-52, 52]) P.add(box(x - 2.5, -104, 5, 106, 2.5), sideLit(x - 2.5, x + 2.5, WOOD, 1, 3), true, { lw: 0.8, lc: WOOD[5] });
    const aw = [];
    const n = 8;
    aw.push([-60, -108], [-50, -116], [50, -116], [60, -108]);
    for (let i = n; i >= 0; i--) {
      const x = -60 + (120 * i) / n;
      aw.push([x, -96], [x - 120 / n / 2, -90]);
    }
    const awn = curve(aw.slice(0, -1));
    P.add(awn, lin(0, -116, 0, -90, [[0, STRIPE[0]], [1, mixHex(STRIPE[0], STRIPE[1], 0.3)]]), true, { lw: 1, lc: STRIPE[3] });
    for (let i = 0; i < n; i += 2) P.detail(poly([[-60 + (120 * i) / n, -118], [-60 + (120 * (i + 1)) / n, -118], [-60 + (120 * (i + 1)) / n - 6, -88], [-60 + (120 * i) / n - 6, -88]]), rgba(GEM[3], 0.8), { clip: awn });
    // its board under the awning
    const b = soft([[-44, -88], [44, -88], [44, -64], [-44, -64]], 5);
    P.add(b, lin(0, -88, 0, -64, [[0, '#ffffff'], [1, GEM[0]]]), true, { lw: 1, lc: GEM[4] });
    letterWords(P, 0, -80, 'SNOW CONES', 'fpStall', 80);
    letterWords(P, 0, -69.5, '(warm)', 'fpStallSmall', 60);
    // the counter
    const c = box(-50, -30, 100, 32, 4);
    P.add(c, lin(0, -30, 0, 2, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[5] });
    P.detail(box(-50, -32, 100, 5, 2.5), WOOD[0]);
    for (const x of [-30, 0, 30]) P.band(c, [[x, -26], [x, 2]], 1.4, rgba(WOOD[4], 0.35), { clip: c });
    // the cones and their shaved ice
    CONES.forEach(([x, y], i) => {
      P.add(poly([[x - 5, y], [x + 5, y], [x, y + 10]]), lin(0, y, 0, y + 10, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.7, lc: WOOD[5] });
      const ice = curve([[x - 6.5, y + 1], [x - 6, y - 5], [x, y - 9], [x + 6, y - 5], [x + 6.5, y + 1]]);
      P.add(ice, [GEM[2], ICE[3], SUNC[1]][i], true, { lw: 0.7, lc: [GEM[4], ICE[5], SUNC[3]][i] });
      P.detail(ell(x - 2, y - 5, 2, 1.4), rgba('#ffffff', 0.8));
    });
    // a little flag on top
    P.stroke([[0, -116], [0, -128]], WOOD[4], 1.2);
    P.add(poly([[0, -128], [12, -124], [0, -120]]), GEM[3], true, { lw: 0.7, lc: GEM[5] });
  }, { out: WOOD[5], lw: 1 });
}

// The gem sun: a big cluster of rose-gold gem crystals hanging from the ceiling (the warmth they kept back), its
// glow drawn live (index.js). Local y 0 the ceiling.
export function sunPiece() {
  return piece('fp:sun', [-90, -10, 90, 96], (P) => {
    const crystals = [[0, 0, 22, 84, 0], [-26, 0, 16, 62, -0.32], [26, 0, 16, 64, 0.3], [-48, 0, 12, 42, -0.6], [48, 0, 12, 44, 0.58], [-12, 0, 13, 52, -0.14], [14, 0, 12, 48, 0.16]];
    // (back ones first)
    for (const [x, y, w, l, a] of crystals.slice().sort((p, q) => p[3] - q[3])) {
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const T = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
      const pts = [T(-w / 2, -6), T(w / 2, -6), T(w / 2, l * 0.7), T(0, l), T(-w / 2, l * 0.7)];
      const c = soft(pts, 3);
      P.add(c, lin(x - w / 2, 0, x + w / 2, 0, [[0, GEM[0]], [0.45, GEM[2]], [1, GEM[4]]]), true, { lw: 1, lc: GEM[5] });
      P.band(c, [T(-w * 0.2, -2), T(-w * 0.2, l * 0.75)], w * 0.16, rgba('#ffffff', 0.7), { clip: c });
      P.band(c, [T(w * 0.22, 2), T(w * 0.1, l * 0.85)], w * 0.12, rgba(GEM[5], 0.3), { clip: c });
    }
    P.add(curve([[-60, -6], [-40, 8], [0, 12], [40, 8], [60, -6], [0, -10]]), lin(0, -10, 0, 12, [[0, ROCK[3]], [1, ROCK[4]]]), true, { lw: 1, lc: ROCK[5] });
  }, { out: GEM[5], lw: 1 });
}
export const SUN_GLOW = [0, 48];
// A gem lamp: a little cluster of gem crystals on a thin chain from the ceiling (`drop` how far below it).
export function gemLampPiece(drop) {
  return piece(`fp:gem:${drop}`, [-14, -drop - 4, 14, 26], (P) => {
    P.stroke([[0, -drop], [0, -2]], rgba(WOOD[5], 0.8), 1);
    for (const [x, w, l, a] of [[-6, 7, 16, -0.3], [6, 7, 15, 0.3], [0, 9, 22, 0]]) {
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const T = (u, v) => [x + u * ca - v * sa, v * ca + u * sa];
      const c = soft([T(-w / 2, -2), T(w / 2, -2), T(w / 2, l * 0.7), T(0, l), T(-w / 2, l * 0.7)], 2);
      P.add(c, lin(x - w / 2, 0, x + w / 2, 0, [[0, GEM[0]], [0.5, GEM[2]], [1, GEM[4]]]), true, { lw: 0.8, lc: GEM[5] });
      P.band(c, [T(-w * 0.2, 0), T(-w * 0.2, l * 0.7)], 1.4, rgba('#ffffff', 0.75), { clip: c });
    }
    P.add(ell(0, -2, 6, 2.6), WOOD[3], true, { lw: 0.7, lc: WOOD[5] });
  }, { out: GEM[5], lw: 0.8 });
}
// The swim ring floating on the warm pond (index.js bobs it; the water's front hides its lower half).
export function ringPiece() {
  return piece('fp:ring', [-24, -12, 24, 12], (P) => {
    const ring = new Path2D();
    ring.addPath(ell(0, 0, 20, 7.5));
    ring.addPath(ell(0, -0.5, 9, 3.2));
    P.add(ring, lin(0, -8, 0, 8, [[0, '#ffffff'], [1, STRIPE[0]]]), true, { lw: 1, lc: STRIPE[3], rule: 'evenodd' });
    for (const a of [0.35, 1.9, 3.5, 5.05]) P.detail(poly([[0, 0], [Math.cos(a - 0.4) * 30, Math.sin(a - 0.4) * 12], [Math.cos(a + 0.4) * 30, Math.sin(a + 0.4) * 12]]), rgba(STRIPE[2], 0.9), { clip: [ring], rule: 'evenodd' });
    P.detail(ell(-8, -4.4, 5, 1.4), rgba('#ffffff', 0.8));
  }, { out: STRIPE[3], lw: 1 });
}
// An ice lantern: a carved block of clear ice, a candle inside (index.js flickers its flame), snow on its top.
export function iceLanternPiece() {
  return piece('fp:lantern', [-14, -40, 14, 10], (P) => {
    const b = soft([[-10, 2], [-11, -24], [-7, -30], [7, -30], [11, -24], [10, 2]], 4);
    P.add(b, lin(-10, 0, 10, 0, [[0, rgba(ICE[0], 0.95)], [0.5, rgba(ICE[2], 0.8)], [1, rgba(ICE[3], 0.9)]]), true, { lw: 0.9, lc: ICE[5] });
    P.detail(soft([[-5, -6], [-5, -20], [5, -20], [5, -6]], 2.4), rgba(WARM[1], 0.75));
    P.detail(box(-1.6, -12, 3.2, 7, 1.2), '#fffaf0');
    P.band(b, [[-7, -26], [-8, -2]], 1.6, rgba('#ffffff', 0.85), { clip: b });
    snowCap(P, -9, 9, -30, 4);
  }, { out: ICE[5], lw: 0.9 });
}
export const FLAME = [0, -14];
