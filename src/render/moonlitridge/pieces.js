// Moonlit Ridge's pieces (index.js places them where layout.js says), every one drawn new for the ridge (the player,
// 2026-12-06: "never reuse props and drawings for now, always create new hd ones"): the frosty meadow soil and its
// rime-stiff grass, the den hill, the tor, Howling Rock (its crown the summit, a wolf's head howling off its east end),
// the moon gate, the den's mouth in the hill's foot, the fallen star's crater and its warm ring (and the star-shaped
// pool it cools into), the frosted pines, the marshmallow sign and the bucket of toasting sticks, the doors (the road
// down to Ember Crag, the path up to the Observatory), the ropes, the moon thyme, the foxfire lilies and the warm
// ring's flowers. Each is painted once (bossart/kit.js pieces), at the softer standard: thin soft outlines in each
// thing's own cool tone (never near-black), no blob rows, small detail without outlines.
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';

// the ridge's own colours, light to deep: moonlit violet soil, rime, lavender stone, frosted pine, warm crater light
export const SOIL = ['#d4d2f2', '#a8a4dc', '#8480c4', '#66609e', '#4c4682'];
export const RIME = ['#ffffff', '#f0f6ff', '#d8e6fa', '#b4c8ec', '#8ea4d4'];
export const STONE = ['#e6e2fa', '#aca6dc', '#8a84c4', '#6a64a6', '#4c4686'];
// (the gate's and the den's worked stone, paler than the crag's rock)
export const PALE = ['#f6f4ff', '#dcd8f4', '#bcb6e2', '#9a94c8', '#76709e'];
export const PINE = ['#e4f2f4', '#9cc2d2', '#6e96b4', '#507698', '#3a587a'];
export const WOOD = ['#f4e8e2', '#d0b4a8', '#a8887e', '#806462', '#5e4a50'];
export const GRASS = ['#f0ffe8', '#c4ecb4', '#94d09a', '#68a884', '#4e8670'];
export const WARM = ['#fffbe4', '#ffe6a6', '#ffc27a', '#f4925e', '#c8664a'];
// (the ridge's ink: a soft moonlit violet, never near-black)
export const INK = '#5a5290';
const F = () => (lettersReady() ? 'f' : 'n');
const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

// ---------- the meadow floor ----------
// The frosted turf a floor wears on its top edge (x0 .. x1 at y): rime-silvered turf, its lower edge hanging in uneven
// soft tufts. Shared by the meadow and the hill.
const TURF = ['#eef2ff', '#d2dafa', '#b2bcea', '#8e96d0'];
function turf(P, clip, x0, x1, y, depth, r) {
  const pts = [[x0, y - 2]];
  for (let x = x0; x <= x1; x += 20) pts.push([x, y - 2]);
  const hang = [];
  for (let x = x1; x >= x0; x -= 9 + r() * 10) hang.push([x, y + depth * (0.6 + r() * 0.4) + (r() < 0.18 ? depth * 0.5 : 0)]);
  const t = curve([...pts, ...hang]);
  P.detail(t, lin(0, y, 0, y + depth * 1.4, [[0, TURF[0]], [0.5, TURF[1]], [1, TURF[2]]]), { clip, stroke: rgba(TURF[3], 0.7), slw: 0.9 });
  P.band(t, [[x0, y + 1], [x1, y + 1]], 2.4, rgba('#ffffff', 0.9), { clip });
}
// The soil under the whole floor (no outline of its own: the strips meet seamlessly): the frosted turf on top, soil
// with a soft bed line, stones bedded in it in small clusters, rime on their tops.
export function earthPiece(x0, x1, bottom, gy) {
  return piece(`mr:earth:${x0}:${x1}:${bottom}`, [x0 - 6, gy - 8, x1 + 6, bottom + 2], (P) => {
    const r = rng(x0 + 31);
    const land = rectP(x0 - 5, gy, x1 - x0 + 10, bottom - gy);
    P.add(land, lin(0, gy, 0, bottom, [[0, SOIL[1]], [0.35, SOIL[2]], [1, SOIL[3]]]), false);
    P.band(land, [[x0 - 5, gy + 26], [lerp(x0, x1, 0.5), gy + 24], [x1 + 5, gy + 27]], 3, rgba(SOIL[4], 0.18));
    // stones bedded in the soil: small clusters of two or three, of mixed sizes, rime lying on their tops
    for (let x = x0 + r() * 140; x < x1 - 20; x += 150 + r() * 240) {
      const n = 1 + Math.floor(r() * 3);
      for (let j = 0; j < n; j++) {
        const sx = x + j * (9 + r() * 8);
        const y = gy + 22 + r() * 10;
        const sz = j === 0 ? 5 + r() * 4 : 2.5 + r() * 3;
        const st = soft([[sx - sz * 1.5, y + sz * 0.7], [sx - sz * 1.1, y - sz * 0.7], [sx + sz * 0.5, y - sz], [sx + sz * 1.5, y + sz * 0.1], [sx + sz, y + sz * 0.8]], sz);
        P.detail(st, lin(sx, y - sz, sx, y + sz, [[0, STONE[1]], [1, STONE[3]]]), { stroke: rgba(SOIL[4], 0.5), slw: 0.8 });
        P.band(st, [[sx - sz * 1.4, y - sz * 0.85], [sx + sz * 1.4, y - sz * 0.6]], sz * 0.5, rgba(RIME[0], 0.8));
      }
    }
    turf(P, land, x0 - 5, x1 + 5, gy, 10, r);
  }, { out: INK, lw: 1 });
}

// ---------- the hill, the tor, Howling Rock ----------
// Soft bed lines across a face: each lit along its top, shaded under, at uneven spacing, clipped to the shape.
function strata(P, clip, x0, x1, y0, y1, r) {
  for (let y = y0 + 40 + r() * 20; y < y1 - 24; y += 46 + r() * 60) {
    const tilt = (r() - 0.5) * 10;
    P.band(clip, [[x0 - 10, y], [lerp(x0, x1, 0.45), y + tilt * 0.5], [x1 + 10, y + tilt]], 3, rgba('#ffffff', 0.18));
    P.band(clip, [[x0 - 10, y + 5], [lerp(x0, x1, 0.45), y + 5 + tilt * 0.5], [x1 + 10, y + 5 + tilt]], 5, rgba(SOIL[4], 0.2));
  }
}
// Rime on a floor's edge from x0 to x1 at y (local): a white band with a scalloped lower edge (the floor's stiff grass
// is drawn live along it).
function rimeLip(P, clip, x0, x1, y, r) {
  const pts = [[x0, y - 3]];
  for (let x = x0; x <= x1; x += 18) pts.push([x, y - 3]);
  pts.push([x1, y + 6]);
  for (let x = x1; x >= x0; x -= 14) pts.push([x, y + 7 + Math.sin(x * 0.21) * 2.5]);
  P.detail(poly(pts), lin(0, y - 3, 0, y + 9, [[0, RIME[0]], [1, RIME[2]]]), { clip });
}
// The den hill (its top the shelf, x 0 .. w at y 0, down to h): soft round shoulders flaring to its foot, violet soil,
// strata, stones bedded in it, roots peeping out, the rime lip along its top.
export function hillPiece(w, h, seed) {
  return piece(`mr:hill:${w}:${h}:${seed}`, [-90, -14, w + 90, h + 50], (P) => {
    const r = rng(seed * 17 + 3);
    const shape = curve([[-80, h + 46], [-66, h - 30], [-40, 70], [-12, 10], [10, -1], [w - 10, -1], [w + 12, 10], [w + 40, 70], [w + 66, h - 30], [w + 80, h + 46]]);
    P.add(shape, lin(0, 0, 0, h, [[0, SOIL[1]], [0.4, SOIL[2]], [1, SOIL[3]]]), true, { lw: 1.3, lc: SOIL[4] });
    strata(P, shape, -80, w + 80, 0, h, r);
    // the shoulders in shade, the light from the moon high on the west
    P.band(shape, [[w + 30, 40], [w + 50, h * 0.5], [w + 70, h + 20]], 26, rgba(SOIL[4], 0.18), { blur: 6 });
    P.band(shape, [[-20, 30], [-40, h * 0.5]], 14, rgba('#ffffff', 0.12), { blur: 4 });
    // stones bedded in the slope, in loose clusters of two or three
    for (let k = 0; k < 7; k++) {
      const cx = 60 + r() * (w - 120);
      const cy = 50 + r() * (h - 110);
      for (let j = 0; j < 1 + Math.floor(r() * 3); j++) {
        const x = cx + (r() - 0.5) * 40;
        const y = cy + (r() - 0.5) * 20;
        const s = 6 + r() * 8;
        P.detail(soft([[x - s * 1.4, y + s * 0.5], [x - s, y - s * 0.8], [x + s * 0.7, y - s], [x + s * 1.4, y + s * 0.3], [x + s * 0.6, y + s * 0.9]], s), STONE[2], { clip: shape, stroke: rgba(STONE[4], 0.5), slw: 0.9 });
        P.detail(ell(x - s * 0.2, y - s * 0.5, s * 0.6, s * 0.2), rgba('#ffffff', 0.5), { clip: shape });
      }
    }
    // patches of frost lying in the slope's hollows
    for (let k = 0; k < 5; k++) {
      const x = 40 + r() * (w - 80);
      const y = 60 + r() * (h - 120);
      const fw = 24 + r() * 30;
      P.detail(soft([[x - fw, y + 4], [x - fw * 0.4, y - 3], [x + fw * 0.5, y - 4], [x + fw, y + 3], [x + fw * 0.2, y + 6]], 4), rgba(RIME[1], 0.55), { clip: shape });
    }
    turf(P, shape, -14, w + 14, 0, 16, r);
  }, { out: SOIL[4], lw: 1.3 });
}
// A rock from its top (0 .. w at y 0) down to h: violet stone, its faces stepped by hard bands that stand proud, each
// split into big natural blocks by joints, icicles hanging under the bands, frost lying on their ledges, moss drapes
// off its lip, the moon's side lit and the far side in shade.
function rockBody(P, w, h, r, { flareL = 22, flareR = 22, mossy = true, icefall = 0 } = {}) {
  const L = [];
  const R = [];
  const beds = [];
  for (let y = 50 + r() * 30; y < h - 40; y += 54 + r() * 76) beds.push(y);
  const proud = (y) => (beds.some((b) => y >= b - 4 && y <= b + 14) ? 6 : 0);
  for (let y = 0; y <= h + 40; y += 14) {
    const fl = Math.max(0, y - h + 140) * 0.24;
    const top = y < 20 ? 6 - y * 0.3 : 0;
    L.push([-(r() - 0.3) * 4 - proud(y) - fl * flareL / 22 + top, y]);
    R.push([w + (r() - 0.3) * 4 + proud(y) + fl * flareR / 22 - top, y]);
  }
  const shape = curve([...L.reverse(), ...R]);
  P.add(shape, lin(0, 0, w * 0.5, h, [[0, STONE[1]], [0.5, STONE[2]], [1, STONE[3]]]), true, { lw: 1.3, lc: STONE[4] });
  // the beds: each hard band lit along its top, shaded under, cut into blocks by joints, frost on its ledge, icicles
  let prev = 0;
  for (const y of beds) {
    P.band(shape, [[-30, y], [w * 0.5, y + (r() - 0.5) * 6], [w + 30, y + (r() - 0.5) * 4]], 4, rgba('#ffffff', 0.24));
    P.band(shape, [[-30, y + 12], [w * 0.5, y + 12], [w + 30, y + 13]], 5, rgba(STONE[4], 0.3));
    // the joints cutting the band above into big blocks, never in a grid
    for (let x = 40 + r() * 80; x < w - 30; x += 100 + r() * 140) P.stroke([[x, prev + 12 + r() * 6], [x + (r() - 0.5) * 10, (prev + y) / 2], [x + (r() - 0.5) * 8, y - 2]], rgba(STONE[4], 0.38), 1.4);
    // icicles only here and there: a little cluster or two under some bands, the middle one longest
    if (r() < 0.55) for (let c = 0; c < 1 + Math.floor(r() * 2); c++) {
      const cx = 30 + r() * (w - 60);
      const n = 3 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) {
        const x = cx + (k - (n - 1) / 2) * (7 + r() * 4);
        const len = (6 + r() * 6) * (1.6 - Math.abs(k - (n - 1) / 2) / n * 1.6);
        P.detail(soft([[x - 2.6, y + 12], [x + 2.6, y + 12], [x + 0.5, y + 12 + len], [x - 0.5, y + 12 + len]], 1.4), lin(0, y + 12, 0, y + 12 + len, [[0, '#f4f8ff'], [1, '#b8cdf4']]), { clip: shape });
      }
    }
    for (let x = r() * 80; x < w; x += 110 + r() * 150) P.detail(soft([[x, y - 2], [x + 20 + r() * 26, y - 3], [x + 30, y + 2], [x + 2, y + 3]], 3), rgba(RIME[1], 0.8), { clip: shape });
    prev = y;
  }
  // big soft tone drifts across the face (weathering, never block by block)
  for (let k = 0; k < Math.ceil(h / 160); k++) {
    const y = 60 + r() * (h - 100);
    P.band(shape, [[-20, y - 40], [w * 0.5, y + (r() - 0.5) * 40], [w + 20, y + 30]], 40 + r() * 40, rgba(r() < 0.5 ? '#ffffff' : STONE[4], 0.07), { blur: 16 });
  }
  // one long crack wandering down across the beds, lichen in a few sheltered corners
  {
    const pts = [];
    let x = w * (0.25 + r() * 0.5);
    for (let y = 30; y < h * 0.8; y += 26) {
      pts.push([x, y]);
      x += (r() - 0.5) * 22;
    }
    P.stroke(pts, rgba(STONE[4], 0.45), 1.6);
    P.stroke(pts.map(([px, py]) => [px + 2, py + 1]), rgba('#ffffff', 0.18), 1);
  }
  for (const y of beds) if (r() < 0.4) {
    const x = 20 + r() * (w - 40);
    const lw2 = 14 + r() * 18;
    P.detail(soft([[x - lw2, y - 2], [x - lw2 * 0.5, y - 9], [x + lw2 * 0.3, y - 7], [x + lw2, y - 1], [x, y + 2]], 4), rgba('#a8d0bc', 0.7), { clip: shape });
  }
  if (icefall) {
    // a frozen trickle down the face from a seep under the crown: a pale ribbon widening as it goes, glints down it
    const fx = w * icefall;
    const ice = poly(ribbon([[fx, 14], [fx + 4, h * 0.3], [fx - 6, h * 0.6], [fx + 2, h * 0.92]], (u) => 9 + 9 * u + 4 * Math.sin(u * 9), { caps: true }));
    P.detail(ice, lin(fx - 10, 0, fx + 12, 0, [[0, rgba('#f4f8ff', 0.9)], [0.5, rgba('#c8daf8', 0.85)], [1, rgba('#9ab4e4', 0.85)]]), { clip: shape, stroke: rgba(RIME[4], 0.6), slw: 0.9 });
    P.stroke([[fx - 3, 24], [fx + 1, h * 0.3], [fx - 9, h * 0.6], [fx - 2, h * 0.9]], rgba('#ffffff', 0.8), 1.6);
    P.stroke([[fx + 6, 40], [fx + 9, h * 0.32], [fx + 1, h * 0.62], [fx + 8, h * 0.88]], rgba('#ffffff', 0.4), 1);
  }
  // the moon's side lit, the far side in shade, the foot darker where the meadow's shadow falls
  P.band(shape, [[4, 10], [0, h * 0.6], [-8, h]], 14, rgba('#ffffff', 0.2), { blur: 3 });
  P.band(shape, [[w - 8, 30], [w, h * 0.6], [w + 12, h]], 26, rgba(STONE[4], 0.28), { blur: 5 });
  P.band(shape, [[-60, h - 10], [w + 60, h - 10]], 60, rgba(STONE[4], 0.22), { blur: 10 });
  if (mossy) for (let x = 20 + r() * 40; x < w - 30; x += 90 + r() * 90) {
    const mw = 34 + r() * 34;
    const mh = 18 + r() * 26;
    P.add(curve([[x, 2], [x + mw, 2], [x + mw * 0.85, mh * 0.6], [x + mw * 0.6, mh], [x + mw * 0.45, mh * 0.55], [x + mw * 0.25, mh * 0.9], [x + 2, mh * 0.4]]), lin(0, 0, 0, mh, [[0, '#9ccab8'], [1, '#6a9a98']]), true, { lw: 0.9, lc: '#4e7a82' });
  }
  return shape;
}
export function torPiece(w, h, seed) {
  return piece(`mr:tor:${w}:${h}:${seed}`, [-60, -14, w + 60, h + 50], (P) => {
    const r = rng(seed * 23 + 7);
    const shape = rockBody(P, w, h, r, { flareL: 30, flareR: 10 });
    rimeLip(P, shape, -6, w + 6, 2, r);
  }, { out: STONE[4], lw: 1.3 });
}
// Howling Rock: a tall crag, its crown (0 .. w at y 0) the summit, and off its east end the rock's famous shape: a
// wolf's head thrown back howling at the moon, ears laid back, its long muzzle to the sky and its jaws open, its eye
// shut in the song, a stepped ruff down its throat. It is rock like the rest: bedded, jointed, rime on its ears and
// muzzle. The head stands behind the crown (walkers pass in front of it).
export const HEAD = { x: -200, w: 240, up: 300 };
export function peakPiece(w, h, seed) {
  return piece(`mr:peak:${w}:${h}:${seed}`, [-80, -HEAD.up - 20, w + 120, h + 50], (P) => {
    const r = rng(seed * 29 + 11);
    const hx = w + HEAD.x;
    const at = (pts) => pts.map(([x, y]) => [hx + x, y]);
    const head = curve(at([[-6, 60], [-4, -60], [6, -140], [18, -196], [8, -270], [56, -232], [72, -296], [108, -240], [126, -246], [176, -280], [214, -296], [222, -268], [180, -240], [152, -222], [196, -240], [194, -220], [162, -200], [150, -184], [158, -160], [180, -150], [170, -132], [196, -116], [184, -98], [214, -78], [202, -58], [232, -30], [236, 60]]));
    P.add(head, lin(hx, -HEAD.up, hx + 220, 40, [[0, STONE[1]], [0.55, STONE[2]], [1, STONE[3]]]), true, { lw: 1.4, lc: STONE[4] });
    // bedded like the crag: two bands across the neck, a joint or two
    for (const y of [-40, -120]) {
      P.band(head, [[hx - 20, y], [hx + 240, y + 6]], 3, rgba('#ffffff', 0.2));
      P.band(head, [[hx - 20, y + 6], [hx + 240, y + 12]], 5, rgba(STONE[4], 0.24));
    }
    P.stroke(at([[60, -110], [64, -80], [58, -48]]), rgba(STONE[4], 0.4), 1.4);
    P.stroke(at([[120, -34], [124, -4], [118, 30]]), rgba(STONE[4], 0.4), 1.4);
    // the ears laid back, deeper inside; the shut eye; the nose; the open jaws' shadow; the ruff's steps
    P.detail(soft(at([[24, -236], [44, -226], [50, -214], [30, -214]]), 4), rgba(STONE[4], 0.45), { clip: head });
    P.detail(soft(at([[72, -268], [82, -262], [94, -238], [76, -236]]), 4), rgba(STONE[4], 0.45), { clip: head });
    P.stroke(at([[112, -226], [123, -222], [134, -230]]), rgba(STONE[4], 0.95), 2.8);
    P.detail(soft(at([[198, -284], [212, -282], [210, -268], [198, -270]]), 4), STONE[4], { clip: head });
    P.detail(soft(at([[156, -224], [180, -238], [176, -222], [162, -216]]), 3), rgba(STONE[4], 0.6), { clip: head });
    for (const [x0, y0] of [[170, -150], [186, -114], [204, -78], [222, -40]]) P.stroke(at([[x0 - 10, y0 - 4], [x0 + 4, y0 + 4], [x0 - 6, y0 + 16]]), rgba(STONE[4], 0.38), 1.6);
    // the moon's side lit, the far side and under the jaw in shade
    P.band(head, at([[24, -180], [12, -60], [4, 60]]), 18, rgba('#ffffff', 0.2), { blur: 3 });
    P.band(head, at([[162, -190], [204, -80], [236, 60]]), 26, rgba(STONE[4], 0.3), { blur: 4 });
    // rime along the muzzle's top, on the ear tips and the brow
    P.band(head, at([[118, -240], [170, -272], [206, -288]]), 5, rgba(RIME[0], 0.9));
    P.band(head, at([[20, -250], [32, -238]]), 6, rgba(RIME[0], 0.85));
    P.band(head, at([[74, -276], [84, -262]]), 6, rgba(RIME[0], 0.85));
    // the rock itself
    const shape = rockBody(P, w, h, r, { flareL: 26, flareR: 40, icefall: 0.12 });
    rimeLip(P, shape, -6, w + 6, 2, r);
  }, { out: STONE[4], lw: 1.4 });
}

// ---------- the moon gate ----------
// Two pale standing stones and a lintel across them (its top at y 0, x 0 .. w; the stones' feet h below), the
// moonbeam rising between them (drawn live). A crescent moon carved in each stone, rime on the lintel.
export function gatePiece(w, h) {
  return piece(`mr:gate:${w}:${h}`, [-30, -12, w + 30, h + 8], (P) => {
    const stone = (x) => {
      const s = soft([[x - 28, h + 6], [x - 30, 60], [x - 24, 34], [x + 24, 34], [x + 30, 60], [x + 28, h + 6]], 10);
      P.add(s, lin(x - 30, 0, x + 30, 0, [[0, PALE[0]], [0.55, PALE[1]], [1, PALE[2]]]), true, { lw: 1.2, lc: PALE[4] });
      P.band(s, [[x - 30, 90], [x + 30, 88]], 3, rgba(PALE[3], 0.45));
      P.band(s, [[x - 30, 176], [x + 30, 178]], 3, rgba(PALE[3], 0.4));
      P.band(s, [[x + 24, 40], [x + 28, h]], 10, rgba(PALE[4], 0.22), { blur: 2 });
      // moss creeping up its shaded side in a few soft tongues, a hairline crack, a worn chip off one corner
      const side = x < w / 2 ? 1 : -1;
      P.detail(curve([[x - 34, h + 6], [x - 32, h - 14], [x - 20, h - 22], [x - 6, h - 16], [x + 8, h - 26], [x + 22, h - 18], [x + 34, h - 12], [x + 34, h + 6]]), lin(0, h - 26, 0, h, [[0, '#a8d4c0'], [1, '#6a9a98']]), { clip: s, stroke: rgba('#4e7a82', 0.6), slw: 0.8 });
      P.detail(soft([[x + side * 30, h - 70], [x + side * 18, h - 78], [x + side * 14, h - 64], [x + side * 22, h - 54], [x + side * 30, h - 52]], 5), rgba('#8cc0aa', 0.85), { clip: s });
      P.stroke([[x - side * 10, 60], [x - side * 6, 80], [x - side * 12, 102]], rgba(PALE[4], 0.4), 1.2);
      P.detail(soft([[x - side * 30, 40], [x - side * 18, 36], [x - side * 26, 54]], 3), rgba(PALE[3], 0.5), { clip: s });
      // the carved crescent, glowing faintly blue
      const moon = new Path2D();
      moon.arc(x, 130, 14, 0, TAU);
      moon.arc(x + 6, 126, 11.5, 0, TAU, true);
      P.detail(moon, '#a8c4f8', { rule: 'evenodd' });
      P.detail(ell(x, 130, 18, 18), rad(x, 130, 18, [[0, rgba('#d8e8ff', 0.4)], [1, rgba('#d8e8ff', 0)]]));
    };
    stone(30);
    stone(w - 30);
    const lintel = soft([[-14, 0], [w + 14, 0], [w + 10, 36], [-10, 36]], 12);
    P.add(lintel, lin(0, 0, 0, 36, [[0, PALE[0]], [1, PALE[2]]]), true, { lw: 1.2, lc: PALE[4] });
    P.band(lintel, [[-14, 28], [w + 14, 28]], 6, rgba(PALE[4], 0.25));
    for (const x of [w * 0.34, w * 0.68]) P.stroke([[x, 6], [x + 2, 34]], rgba(PALE[4], 0.4), 1.2);
    const r = rng(w + 5);
    rimeLip(P, lintel, -12, w + 12, 2, r);
  }, { out: PALE[4], lw: 1.2 });
}

// ---------- the den ----------
// The den's mouth dug into the hill's foot (y 0 the floor; planted): an arch of rough frosted stones round a dark
// hollow, a nest of moss and an old knitted blanket inside. The warm glow inside and the sulky wolf are drawn live.
export function denPiece() {
  return piece('mr:den', [-124, -184, 124, 8], (P) => {
    const r = rng(77);
    const hole = curve([[-82, 6], [-84, -70], [-62, -134], [0, -150], [62, -134], [84, -70], [82, 6]]);
    P.add(hole, lin(0, -150, 0, 6, [[0, '#2e2a5a'], [0.6, '#3e3870'], [1, '#56508a']]), true, { lw: 1.2, lc: '#2a2650' });
    // the nest: a round bed of moss, the blanket over its edge in a soft zigzag knit
    const nest = curve([[-66, 6], [-70, -14], [-40, -26], [40, -26], [70, -14], [66, 6]]);
    P.add(nest, lin(0, -26, 0, 6, [[0, '#9ad0a8'], [1, '#5e9a80']]), true, { lw: 1, lc: '#4a7a6a' });
    const blanket = soft([[-50, -24], [-6, -30], [4, -6], [-44, 0]], 8);
    P.add(blanket, '#f4a8c0', true, { lw: 0.9, lc: '#c46a8a' });
    for (let k = 0; k < 4; k++) P.stroke([[-46 + k * 11, -24], [-41 + k * 11, -18], [-36 + k * 11, -24]], rgba('#ffffff', 0.6), 1.2);
    // the stones of the arch, each its own soft block, frost on their tops
    const ring = [];
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI + (k / 10) * Math.PI;
      ring.push([Math.cos(a) * 100, -78 + Math.sin(a) * 96 + (k === 0 || k === 10 ? 74 : 0)]);
    }
    for (const [i, [x, y]] of ring.entries()) {
      const s = 19 + r() * 6;
      const a = Math.atan2(y + 78, x);
      const st = soft([[x - s, y - s * 0.8], [x + s * 0.9, y - s], [x + s, y + s * 0.8], [x - s * 0.9, y + s]].map(([px, py]) => [x + (px - x) * Math.cos(a * 0.2) - (py - y) * Math.sin(a * 0.2), y + (px - x) * Math.sin(a * 0.2) + (py - y) * Math.cos(a * 0.2)]), 7);
      P.add(st, lin(x, y - s, x, y + s, [[0, PALE[1]], [1, PALE[3]]]), true, { lw: 1, lc: PALE[4] });
      if (y < -60 || i === 0 || i === 10) P.detail(soft([[x - s * 0.8, y - s * 0.7], [x + s * 0.7, y - s * 0.85], [x + s * 0.5, y - s * 0.45], [x - s * 0.6, y - s * 0.35]], 4), rgba(RIME[1], 0.95));
    }
  }, { out: STONE[4], lw: 1.1 });
}

// ---------- the crater and its warm ring ----------
// The fallen star's crater on Howling Rock's crown (y 0 the crown; planted): a rim of broken, scorched stone round a
// glowing bowl, and round it the warm ring where the frost has melted: a mat of green grass over the crown's rime.
// Its glow, heat and flowers are drawn live. `pool` (after the star goes home): the bowl cooled into a small
// star-shaped pool of night water.
export const RING = 200;
export function craterPiece(pool) {
  return piece(`mr:crater:${pool ? 1 : 0}`, [-RING - 10, -96, RING + 10, 14], (P) => {
    const r = rng(91);
    // the warm ring: green turf over the rime, fraying to frost at its edges
    const mat = [];
    for (let x = -RING; x <= RING; x += 14) mat.push([x, -3 - (Math.abs(x) > RING - 40 ? 0 : 1.5)]);
    for (let x = RING; x >= -RING; x -= 12) mat.push([x, 9 + Math.sin(x * 0.3) * 1.5]);
    P.add(poly(mat), lin(0, -4, 0, 10, [[0, pool ? GRASS[2] : GRASS[1]], [1, GRASS[3]]]), false);
    for (let x = -RING + 10; x < RING - 8; x += 7 + r() * 9) P.stroke([[x, 1], [x + (r() - 0.5) * 5, -6 - r() * 8]], rgba(GRASS[3], 0.9), 1.5);
    const lump = (x, y, w, hh, front) => {
      const p = soft([[x - w, y + 8], [x - w * 0.9, y - hh * 0.6], [x - w * 0.3, y - hh], [x + w * 0.5, y - hh * 0.9], [x + w, y - hh * 0.3], [x + w * 0.9, y + 8]], 9);
      P.add(p, lin(x - w, y - hh, x + w, y + 8, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
      // scorched warm on the side facing the bowl (or, cooled, a wet sheen)
      const inner = front ? 0 : Math.sign(-x);
      if (front) P.band(p, [[x - w, y - hh * 0.8], [x + w, y - hh * 0.8]], 8, rgba(pool ? '#b8c4f0' : WARM[2], pool ? 0.35 : 0.5), { blur: 3 });
      else P.band(p, [[x + inner * w * 0.7, y - hh], [x + inner * w, y + 8]], 12, rgba(pool ? '#9aa8e0' : WARM[2], pool ? 0.3 : 0.6), { blur: 3 });
      P.detail(ell(x - w * 0.2, y - hh * 0.8, w * 0.4, hh * 0.12), rgba('#ffffff', 0.35));
    };
    // the back of the rim, behind the bowl
    for (const [x, w, hh] of [[-104, 30, 44], [-60, 30, 52], [-14, 30, 46], [34, 32, 56], [80, 30, 48], [116, 28, 38]]) lump(x, -14, w, hh, false);
    // the bowl: glowing like an oven (or the cooled star-shaped pool)
    if (pool) {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i / 10) * TAU;
        const rr = i % 2 ? 0.5 : 1;
        pts.push([Math.cos(a) * 96 * rr, -16 + Math.sin(a) * 22 * rr]);
      }
      P.add(soft(pts, 6), lin(0, -40, 0, 6, [[0, '#2e3a86'], [1, '#4a5aa8']]), true, { lw: 1.2, lc: '#283070' });
      P.stroke([[-40, -18], [-14, -19]], rgba('#ffffff', 0.5), 1.4);
    } else {
      const bowl = ell(0, -12, 100, 24);
      P.add(bowl, lin(0, -36, 0, 12, [[0, WARM[0]], [0.4, WARM[1]], [1, WARM[3]]]), true, { lw: 1.2, lc: WARM[4] });
      // the star's warm heart, half sunk in the bowl: a soft round-tipped star, tilted
      const st = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + 0.3 + (i / 10) * TAU;
        const rr = i % 2 ? 25 : 38;
        st.push([6 + Math.cos(a) * rr, -26 + Math.sin(a) * rr]);
      }
      P.add(soft(st, 12), rad(6, -30, 44, [[0, '#ffffff'], [0.5, '#fff2b8'], [1, WARM[2]]]), true, { lw: 1.2, lc: WARM[3], clip: poly([[-120, -120], [120, -120], [120, -8], [-120, -8]]) });
      P.detail(ell(0, -10, 100, 14), lin(0, -16, 0, 4, [[0, rgba(WARM[2], 0)], [1, rgba(WARM[3], 0.9)]]));
    }
    // the front of the rim, low, in front of the bowl
    for (const [x, w, hh] of [[-120, 32, 26], [-74, 32, 18], [-24, 32, 14], [26, 32, 16], [76, 32, 20], [122, 30, 28]]) lump(x, 4, w, hh, true);
  }, { out: STONE[4], lw: 1.1 });
}
// A flower of the warm ring, from its foot (y 0): a stem, two leaves, a soft bloom (kind 0 pink, 1 butter yellow,
// 2 sky blue); it sways live.
export function flowerPiece(kind, tall) {
  const cols = [['#ffc0d4', '#e87a9a'], ['#fff0a0', '#e8b04a'], ['#c8e4ff', '#6a9ae0']][kind];
  return piece(`mr:flower:${kind}:${tall}`, [-12, -tall - 12, 12, 4], (P) => {
    P.stroke([[0, 2], [1, -tall * 0.5], [0, -tall]], '#6aa884', 1.8);
    P.add(soft([[0, -tall * 0.3], [-9, -tall * 0.42], [-5, -tall * 0.5]], 3), GRASS[2], true, { lw: 0.7, lc: GRASS[4] });
    P.add(soft([[1, -tall * 0.45], [9, -tall * 0.58], [5, -tall * 0.64]], 3), GRASS[2], true, { lw: 0.7, lc: GRASS[4] });
    const petals = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const rr = i % 2 ? 4.2 : 7;
      petals.push([Math.cos(a) * rr, -tall + Math.sin(a) * rr]);
    }
    P.add(soft(petals, 3), cols[0], true, { lw: 0.8, lc: cols[1] });
    P.detail(ell(0, -tall, 2.4, 2.4), '#fff6d8');
  }, { out: GRASS[4], lw: 0.8 });
}

// ---------- the frosted pines ----------
// A pine (y 0 its floor; planted), `s` its size: three soft tiers of boughs, each tipped with rime, a trunk going into
// the ground; `seed` turns each one a little differently.
export function pinePiece(s, seed) {
  const H = 190 * s;
  return piece(`mr:pine:${s}:${seed}`, [-50 * s, -H - 10, 50 * s, 8], (P) => {
    const r = rng(seed * 7 + 1);
    P.add(soft([[-6 * s, 8], [-5 * s, -40 * s], [5 * s, -40 * s], [6 * s, 8]], 3), lin(-6 * s, 0, 6 * s, 0, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1, lc: WOOD[4] });
    for (let i = 0; i < 3; i++) {
      const y0 = -30 * s - i * 46 * s;
      const w = (44 - i * 10) * s * (0.95 + r() * 0.1);
      const top = y0 - (70 - i * 6) * s;
      const lean = (r() - 0.5) * 6 * s;
      const pts = [[-w, y0], [-w * 0.55, y0 - 22 * s], [-w * 0.7, y0 - 20 * s], [-w * 0.3, (y0 + top) / 2 + 4 * s], [-w * 0.42, (y0 + top) / 2 + 6 * s], [lean, top], [w * 0.42, (y0 + top) / 2 + 6 * s], [w * 0.3, (y0 + top) / 2 + 4 * s], [w * 0.7, y0 - 20 * s], [w * 0.55, y0 - 22 * s], [w, y0], [0, y0 + 8 * s]];
      const tier = curve(pts);
      P.add(tier, lin(-w, top, w * 0.6, y0, [[0, PINE[1]], [0.5, PINE[2]], [1, PINE[3]]]), true, { lw: 1.1, lc: PINE[4] });
      P.band(tier, [[w * 0.2, top + 10 * s], [w * 0.8, y0]], 10 * s, rgba(PINE[4], 0.25), { blur: 2 });
      // rime lying on the tier's upper slopes and its tips
      for (const side of [-1, 1]) P.band(tier, [[lean, top + 2], [side * w * 0.35, (y0 + top) / 2], [side * w * 0.9, y0 - 2]], 4 * s, rgba(RIME[1], 0.85));
      for (const side of [-1, 1]) P.detail(soft([[side * w * 0.55, y0 - 8 * s], [side * w * 0.8, y0 - 6 * s], [side * w * 1.02, y0 - 1], [side * w * 0.92, y0 + 2], [side * w * 0.7, y0 - 2 * s]].map(([px, py]) => [px, py]), 2.5 * s), rgba(RIME[0], 0.95));
    }
  }, { out: PINE[4], lw: 1.1 });
}

// ---------- the marshmallow sign and the bucket ----------
// A board on two posts, painted by the pack (y 0 its floor; planted): PLEASE DON'T / TOAST MARSHMALLOWS / ON THE STAR,
// a little drawing of a marshmallow on a stick crossed out, rime along its top.
export function signPiece() {
  return piece(`mr:sign:${F()}`, [-80, -140, 80, 8], (P) => {
    for (const x of [-52, 52]) P.add(soft([[x - 5, 6], [x - 5, -70], [x + 5, -70], [x + 5, 6]], 3), lin(x - 5, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    const b = soft([[-74, -136], [74, -138], [76, -58], [-72, -56]], 10);
    P.add(b, lin(0, -138, 0, -56, [[0, '#fbf6ff'], [1, '#e2dcf4']]), true, { lw: 1.2, lc: '#8a82b8' });
    P.band(b, [[-74, -135], [76, -137]], 4, rgba(RIME[0], 0.95));
    letterWords(P, 0, -121, "PLEASE DON'T", 'mrSign', 116);
    letterWords(P, 0, -101, 'TOAST MARSHMALLOWS', 'mrPlea', 134);
    letterWords(P, -18, -75, 'ON THE STAR', 'mrSign', 88);
    // the crossed-out marshmallow on a stick, in the corner after the last line
    P.stroke([[40, -64], [54, -80]], WOOD[3], 1.6);
    P.add(soft([[50, -88], [59, -90], [61, -81], [52, -79]], 3), '#fff6f6', true, { lw: 0.8, lc: '#c8a0b0' });
    P.stroke([[42, -88], [64, -66]], '#e05a6e', 1.8);
  }, { out: '#8a82b8', lw: 1.2 });
}
// A wooden bucket of toasting sticks (y 0 its floor; planted), a pink bag of marshmallows leaning on it. The sticks
// rattle and the marshmallow on the tallest wobbles live.
export function bucketPiece() {
  return piece('mr:bucket', [-34, -72, 30, 6], (P) => {
    for (const [x, a, len] of [[-8, -0.2, 52], [-2, 0.05, 58], [5, 0.22, 50], [10, 0.1, 44]]) P.stroke([[x, -12], [x + Math.sin(a) * len, -12 - Math.cos(a) * len]], WOOD[2], 2.2);
    const b = soft([[-16, 4], [-18, -30], [18, -30], [16, 4]], 5);
    P.add(b, lin(-18, 0, 18, 0, [[0, WOOD[1]], [0.6, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    for (const y of [-24, -6]) P.band(b, [[-20, y], [20, y]], 3.4, rgba('#8a90b8', 0.9));
    P.band(b, [[-18, -29], [18, -29]], 3, rgba(RIME[0], 0.9));
    // the bag, tipped against it, a marshmallow peeking out
    const bag = soft([[-33, 4], [-34, -14], [-28, -20], [-18, -20], [-13, -12], [-14, 4]], 5);
    P.add(bag, lin(-34, -20, -14, 4, [[0, '#ffe2ec'], [1, '#f4a8c2']]), true, { lw: 0.9, lc: '#c46a8a' });
    P.add(soft([[-29, -20], [-31, -28], [-25, -24], [-22, -29], [-18, -21]], 2), '#ffd0e0', true, { lw: 0.8, lc: '#c46a8a' });
    P.stroke([[-29, -20], [-18, -20]], '#e05a8a', 1.4);
    P.add(soft([[-27, -12], [-20, -13], [-19, -6], [-26, -5]], 2.5), '#fff8f8', true, { lw: 0.7, lc: '#c8a0b0' });
  }, { out: WOOD[4], lw: 1 });
}
// The marshmallow on the tallest stick (its foot at 0,0).
export function mallowPiece() {
  return piece('mr:mallow', [-6, -8, 6, 6], (P) => {
    P.add(soft([[-4.5, -6], [4.5, -6.5], [5, 4], [-4.5, 4.5]], 3), lin(0, -6, 0, 4, [[0, '#ffffff'], [1, '#f0dce4']]), true, { lw: 0.8, lc: '#c8a0b0' });
  }, { out: '#c8a0b0', lw: 0.8 });
}

// ---------- the doors ----------
// The road down to Ember Crag (y 0 its floor; planted): a frosted post, its plank pointing west.
export function roadPiece() {
  return piece(`mr:road:${F()}`, [-20, -128, 116, 8], (P) => {
    P.add(soft([[-4, 6], [-4, -110], [4, -110], [4, 6]], 3), lin(-4, 0, 4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    P.detail(ell(0, -111, 6, 3), rgba(RIME[0], 0.95));
    letterSign(P, 50, -100, '← Ember Crag', 'mrRoad', 96);
    for (const [x, s] of [[30, 12], [-14, 9]]) P.add(soft([[x - s * 1.4, 6], [x - s, -s * 1.1], [x + s * 0.4, -s * 1.4], [x + s * 1.4, -s * 0.2], [x + s * 1.2, 6]], s), lin(0, -s * 1.4, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
  }, { out: WOOD[4], lw: 1 });
}
// The path up to the Observatory (y 0 its floor; planted): a lantern post (its lantern hung live) and a plank
// pointing east, three flat stepping stones leading on.
export function pathPiece() {
  return piece(`mr:path:${F()}`, [-130, -150, 60, 8], (P) => {
    P.add(soft([[-64, 6], [-64, -136], [-56, -136], [-56, 6]], 3), lin(-64, 0, -56, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    P.add(soft([[-62, -135], [-28, -135], [-28, -127], [-62, -127]], 3), WOOD[2], true, { lw: 0.9, lc: WOOD[4] });
    P.add(soft([[-69, -129], [-68, -140], [-60, -143], [-51, -139], [-51, -129]], 4), RIME[0], true, { lw: 0.8, lc: RIME[4] });
    letterSign(P, -64, -100, 'Observatory →', 'mrRoad', 100);
    for (const [x, w] of [[-20, 24], [10, 20], [36, 18]]) P.add(soft([[x - w / 2, 4], [x - w / 2 + 3, -3], [x + w / 2 - 3, -3], [x + w / 2, 4]], 3), STONE[2], true, { lw: 0.9, lc: STONE[4] });
  }, { out: WOOD[4], lw: 1 });
}
// The path's lantern, hung from its arm (its ring at 0,0).
export function lanternPiece() {
  return piece('mr:lantern', [-10, -2, 10, 26], (P) => {
    P.stroke([[0, 0], [0, 5]], '#6a648e', 1.2);
    P.add(soft([[-7, 6], [7, 6], [8, 20], [-8, 20]], 3), lin(0, 6, 0, 20, [[0, '#fff4c8'], [1, '#ffd27a']]), true, { lw: 1, lc: '#8a6a4a' });
    P.add(soft([[-9, 4], [9, 4], [6, 8], [-6, 8]], 2), '#6a648e', true, { lw: 0.8, lc: '#4a4470' });
    P.add(soft([[-8, 19], [8, 19], [6, 23], [-6, 23]], 2), '#6a648e', true, { lw: 0.8, lc: '#4a4470' });
  }, { out: '#4a4470', lw: 1 });
}

// ---------- the ropes ----------
// A knotted rope from an iron peg (the top at y 0) down `len`, a little frost on its knots.
export function ropePiece(len) {
  const knots = [];
  for (let y = 26; y < len - 10; y += 34) knots.push(y);
  const end = len + 12;
  return piece(`mr:rope:${len}`, [-12, -10, 12, end + 4], (P) => {
    // one rope, its knots swellings of the rope itself (never beads laid over it), running on past the floor line
    const sway = (y) => Math.sin(y * 0.02) * 1.2;
    const pts = [];
    for (let y = -3; y <= end; y += 2) pts.push([sway(y), y]);
    const rope = poly(ribbon(pts, (u) => {
      const y = u * end;
      return 4.2 + knots.reduce((m, k) => Math.max(m, 2 * Math.exp(-(((y - k) / 3.6) ** 2))), 0);
    }, { caps: true }));
    P.add(rope, lin(-4, 0, 4, 0, [[0, '#f0dcc0'], [1, '#b8946c']]), true, { lw: 0.9, lc: '#7a5a48' });
    for (const y of knots) {
      P.stroke([[sway(y) - 3.6, y - 1.6], [sway(y) + 3.6, y + 1.6]], rgba('#7a5a48', 0.5), 0.9);
      P.detail(ell(sway(y) - 0.8, y - 2.4, 2.6, 1), rgba(RIME[0], 0.9));
    }
    P.add(soft([[-9, -6], [9, -6], [9, 2], [-9, 2]], 3), lin(0, -6, 0, 2, [[0, '#c8c4e0'], [1, '#7a74a8']]), true, { lw: 0.9, lc: '#4a4470' });
  }, { out: '#7a5a48', lw: 0.9 });
}

// ---------- the gathering spots' places ----------
// Moon thyme (y 0 its floor; planted): a soft silvery clump, sprigs leaning out of it, tiny lilac flowers in two
// small clusters (never a row).
export function thymePiece(seed) {
  return piece(`mr:thyme:${seed}`, [-30, -40, 30, 6], (P) => {
    const r = rng(seed);
    P.add(curve([[-24, 4], [-22, -10], [-10, -20], [6, -22], [20, -12], [24, 4]]), lin(0, -22, 0, 4, [[0, '#e0ecf4'], [1, '#98b4c8']]), true, { lw: 0.9, lc: '#6a8aa4' });
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (r() - 0.5) * 2.2;
      const len = 16 + r() * 14;
      P.stroke([[Math.cos(a) * 8, -10], [Math.cos(a) * len, -10 + Math.sin(a) * len]], '#b8d0e0', 1.6);
    }
    for (const [cx, cy] of [[-10, -30], [12, -28]]) for (let k = 0; k < 4; k++) P.detail(ell(cx + (r() - 0.5) * 10, cy + (r() - 0.5) * 8, 2, 2), ['#d8c8ff', '#c4b0f4', '#efe6ff'][k % 3]);
  }, { out: '#6a8aa4', lw: 0.9 });
}
// Foxfire lilies (y 0 their floor; planted): long leaves and three nodding bells, `open` at night (their glow drawn
// live), shut buds by day.
export function lilyPiece(open) {
  return piece(`mr:lily:${open ? 1 : 0}`, [-26, -56, 26, 6], (P) => {
    // the stems first, from down among the leaves, so the leaves cover where they start
    for (const [x, y] of [[-12, -44], [4, -50], [16, -40]]) P.stroke([[x * 0.2, -6], [x * 0.6, (y - 6) * 0.6], [x, y - 2]], GRASS[3], 2.2);
    for (const [a, len] of [[-0.6, 24], [0.55, 22], [-0.05, 20]]) P.add(poly(ribbon([[0, 2], [Math.sin(a) * len * 0.5, -len * 0.5], [Math.sin(a) * len, -len]], (u) => 4.4 * Math.sin(Math.PI * Math.min(0.8, u * 1.05 + 0.08)) + 2.4, { caps: true })), GRASS[3], true, { lw: 0.8, lc: GRASS[4] });
    for (const [x, y, s] of [[-12, -44, 1], [4, -50, 1.1], [16, -40, 0.9]]) {
      if (open) P.add(soft([[x - 6 * s, y + 6 * s], [x - 5 * s, y - 2 * s], [x, y - 5 * s], [x + 5 * s, y - 2 * s], [x + 6 * s, y + 6 * s], [x + 2 * s, y + 3 * s], [x, y + 7 * s], [x - 2 * s, y + 3 * s]], 2), lin(x, y - 5, x, y + 7, [[0, '#e8f6ff'], [1, '#7ab8f8']]), true, { lw: 0.8, lc: '#4a7ac8' });
      else P.add(soft([[x - 3 * s, y + 4 * s], [x - 3 * s, y - 3 * s], [x, y - 6 * s], [x + 3 * s, y - 3 * s], [x + 3 * s, y + 4 * s]], 3), '#a8c8e0', true, { lw: 0.8, lc: '#5a7a98' });
    }
  }, { out: GRASS[4], lw: 0.8 });
}

export { mixHex };
