// Mossy Woods' pieces (index.js places them where layout.js says): the two mossy giant trees (trunk, crown, branches,
// canopy decks), the weeping willow (trunk with its sobbing face, its crown, top limb and side limbs), the rope bridges,
// the gecko's twig, the trunk ladders, the root arches and the views through them, the poetry sign, the floor's marks
// and each gathering spot's own place. Each is painted once (bossart/kit.js pieces), at the softer standard: thin soft
// outlines in each thing's own tone (never near-black), no blob rows, small detail without outlines.
import { TAU, lerp, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { rng, rect } from '../sproutvillage/ground.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';

// the woods' own colours
export const LEAF = ['#eefadf', '#c4eaa6', '#94d28a', '#66b67a', '#468c64'];
export const BARK = ['#e8d6c2', '#c6a48c', '#a07e6c', '#7c5e54', '#5a4444'];
export const MOSS = ['#e8f8c4', '#bce48e', '#90cc6e', '#66aa5e', '#4a8650'];
export const WILL = ['#f2fbe4', '#d2ecb6', '#aedc9e', '#84c496', '#5e9e86'];
export const ROPE = ['#f4e6c8', '#dcc49a', '#b89c74', '#8a7058'];
export const PLANK = ['#f0d8b8', '#d4b08a', '#b08a6a', '#86684e'];
// (the woods' ink: a soft mossy plum, never near-black; the player: "too much black outlines and blops")
export const INK = '#7a6670';
const F = () => (lettersReady() ? 'f' : 'n');

// the sadness thickens toward the Glade: the leaves turn paler and bluer to the east (0 west .. 1 east)
export const blueOf = (x, width) => Math.max(0, Math.min(1, (x / width - 0.45) / 0.55));
export const tint = (pal, k) => pal.map((c, i) => mixHex(c, ['#f0f6ff', '#cfe0f4', '#a8c8e8', '#82aad6', '#6084b4'][i], k * 0.45));

// A soft bumpy mass round (cx, cy) (a crown's lump of leaves): `n` bumps, a little irregular.
export function lump(cx, cy, rx, ry, n, seed, depth = 0.08) {
  const r = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU;
    const a1 = ((i + 1) / n) * TAU;
    const j = 1 + (r() - 0.5) * 0.08;
    for (let k = 0; k < 4; k++) {
      const a = lerp(a0, a1, k / 4);
      const bump = 1 + depth * Math.sin((k / 4) * Math.PI);
      pts.push([cx + Math.cos(a) * rx * j * bump, cy + Math.sin(a) * ry * j * bump]);
    }
  }
  return poly(pts);
}
// One crown mass, lit from up left, with a soft shade under it and a few leaf marks (no outlines on the small ones).
function mass(P, cx, cy, rx, ry, pal, seed, lit = true, clip = null) {
  const m = lump(cx, cy, rx, ry, 9, seed);
  P.add(m, rad(cx - rx * 0.35, cy - ry * 0.5, rx * 1.6, [[0, mixHex(pal[1], pal[0], lit ? 0.5 : 0.1)], [0.45, lit ? pal[1] : mixHex(pal[1], pal[2], 0.5)], [0.85, pal[2]], [1, mixHex(pal[2], pal[3], 0.6)]]), true, { lw: 1.2, lc: pal[4], ...(clip ? { clip } : {}) });
  P.band(m, cr([[cx - rx * 0.8, cy + ry * 0.5], [cx, cy + ry * 0.85], [cx + rx * 0.8, cy + ry * 0.45]], false, 4), ry * 0.3, rgba(pal[3], 0.4));
  const r = rng(seed + 5);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1.05 + i * 0.16);
    P.detail(ell(cx + Math.cos(a) * rx * 0.66, cy + Math.sin(a) * ry * 0.62, rx * 0.17, ry * 0.12, a + Math.PI / 2), rgba('#ffffff', lit ? 0.35 : 0.18), { clip: m });
  }
  for (let i = 0; i < 6; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r()) * 0.75;
    const lx = cx + Math.cos(a) * rx * d;
    const ly = cy + Math.sin(a) * ry * d;
    P.detail(poly(cr([[lx, ly - 4], [lx + 3, ly], [lx, ly + 3], [lx - 3, ly]], true, 3)), rgba(pal[ly < cy ? 0 : 3], 0.45), { clip: m });
  }
  return m;
}

// ---------- the mossy giant trees ----------
// The trunk round its foot (0, 0), `h` tall (up to its canopy deck), `s` its size: buttress roots, moss creeping up,
// a knothole with a soggy drip (index.js drips it: it sniffles along with the willow), bark lines.
export function oakTrunkPiece(h, s, seed, half) {
  return piece(`wd:oak:${h}:${s}:${seed}:${half}`, [-half * 2.4, -h - 30, half * 2.4, 10], (P) => {
    const r = rng(seed);
    const w0 = half * s;
    const w1 = half * 0.68 * s;
    P.detail(ell(0, 3, w0 * 2.1, 6), rgba('#4a5a48', 0.18));
    const trunk = poly(cr([[-w0 * 1.9, 3], [-w0 * 1.85, -5], [-w0 * 1.2, -12], [-w0, -40], [-w1 * 1.04, -h * 0.5], [-w1, -h + 12], [w1, -h + 12], [w1 * 1.04, -h * 0.5], [w0, -40], [w0 * 1.25, -11], [w0 * 1.95, -5], [w0 * 2, 3], [w0 * 1.4, 3.5], [w0 * 0.5, 4], [-w0 * 0.5, 4], [-w0 * 1.4, 3.5]], true, 6)); // (points along its foot: one long bottom edge made the curve swing out into thin toes)
    P.add(trunk, lin(-w0, 0, w0, 0, [[0, BARK[1]], [0.4, BARK[2]], [1, BARK[3]]]), true, { lw: 1.6 });
    // bark: long soft grooves, a light edge on the west side
    P.band(trunk, cr([[-w0 * 0.8, -6], [-w1 * 0.85, -h * 0.5], [-w1 * 0.8, -h]], false, 4), 4, rgba(BARK[0], 0.55));
    for (let i = 0; i < 5; i++) {
      const dx = lerp(-0.6, 0.6, i / 4) * w1;
      P.stroke(cr([[dx * 1.2, -20], [dx + (r() - 0.5) * 6, -h * 0.45], [dx * 0.95, -h * 0.9]], false, 4), rgba(BARK[4], 0.22), 1.1, { clip: trunk });
    }
    // the buttress roots
    for (const sd of [-1, 1]) P.add(poly(cr([[sd * w0 * 0.6, -30], [sd * w0 * 1.45, -9], [sd * w0 * 2.05, -5], [sd * w0 * 2.15, 3], [sd * w0 * 1.6, 3.5], [sd * w0 * 1.1, 3]], true, 4)), lin(0, -30, 0, 2, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 1.2 });
    // moss creeping up from the roots (a soft cushion with a scalloped top) and in patches on the west, lit side
    const cushion = poly(cr([[-w0 * 2.2, 3], [-w0 * 2, -6], [-w0 * 1.3, -16], [-w0 * 0.9, -34], [-w0 * 0.4, -28], [0, -46], [w0 * 0.5, -30], [w0 * 0.9, -38], [w0 * 1.3, -14], [w0 * 2.05, -6], [w0 * 2.3, 3]], true, 5));
    P.add(cushion, lin(0, -46, 0, 3, [[0, MOSS[1]], [0.5, MOSS[2]], [1, MOSS[3]]]), true, { lw: 1, lc: MOSS[4], clip: trunk, lineClip: trunk }); // (its outline cut by the trunk too: it lay on the grass as a thin tail)
    P.band(cushion, cr([[-w0 * 1.2, -18], [-w0 * 0.5, -30], [0, -40], [w0 * 0.6, -30]], false, 4), 4, rgba(MOSS[0], 0.6));
    for (const [py, pr] of [[-h * 0.6, 0.5], [-h * 0.82, 0.4]]) {
      const patch = lump(-w1 * 0.45, py, w1 * pr, 14 + pr * 10, 7, seed + Math.round(py));
      P.add(patch, lin(0, py - 20, 0, py + 20, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4], clip: trunk, lineClip: trunk });
    }
    // the knothole (its drip is index.js's)
    const ky = -h * 0.38;
    P.add(ell(w1 * 0.2, ky, 9 * s, 12 * s), '#5e4448', true, { lw: 1.2, lc: BARK[4] });
    P.detail(ell(w1 * 0.2 - 2, ky - 3, 4 * s, 5 * s), rgba('#ffffff', 0.08));
    P.add(poly(cr([[w1 * 0.2 - 12 * s, ky - 10], [w1 * 0.2, ky - 15 * s], [w1 * 0.2 + 12 * s, ky - 10], [w1 * 0.2, ky - 12]], true, 3)), MOSS[2], true, { lw: 0.9, lc: MOSS[4] });
  }, { out: INK, lw: 1.3 });
}
// The crown of a giant tree, round the trunk's top at its canopy deck (0, 0) (the deck's own painting is
// canopyDeckPiece): masses rising behind the walkers above the deck, and masses hanging below it hiding the trunk's
// top, `w` its deck's width, `blue` how far the Glade's sadness has reached it.
export function crownPiece(a, b, seed, blue) {
  const w = b - a;
  return piece(`wd:crown:${a}:${b}:${seed}:${blue.toFixed(2)}`, [a - 90, -250, b + 90, 130], (P) => {
    const pal = tint(LEAF, blue);
    const r = rng(seed * 7 + 3);
    const mid = (a + b) / 2;
    const back = [];
    for (let i = 0; i < 5; i++) back.push([lerp(a + 20, b - 20, i / 4) + (r() - 0.5) * 20, -70 - Math.sin((i / 4) * Math.PI) * 60 - r() * 14, w * 0.17 + r() * 10, 50 + r() * 10]);
    for (const [i, [cx, cy, rx, ry]] of back.entries()) mass(P, cx, cy, rx, ry, pal, seed + i * 11, cy < -100);
    mass(P, mid, -150, w * 0.18, 44, pal, seed + 91, true);
    // under the deck: masses hanging down round the trunk's top
    for (let i = 0; i < 4; i++) mass(P, lerp(a + 30, b - 30, i / 3) + (r() - 0.5) * 16, 46 + Math.sin((i / 3) * Math.PI) * 22, w * 0.15, 38, pal, seed + 40 + i, false);
  }, { out: INK, lw: 1.2 });
}
// The canopy deck itself (round the map's origin: its ends a..b at y): a broad mossy bough the leaves grow round,
// its top the floor, leaf tufts curling over its edge.
export function canopyDeckPiece(a, b, y, blue) {
  return piece(`wd:deck:${a}:${b}:${y}:${blue.toFixed(2)}`, [a - 30, y - 24, b + 30, y + 40], (P) => {
    const pal = tint(LEAF, blue);
    // (round log ends, each its own short curve, the top and bottom straight between: one curve through the whole deck
    // overshot at its ends into slivers)
    const deck = poly([...cr([[a + 4, y + 22], [a - 4, y + 18], [a - 8, y + 10], [a - 5, y + 1], [a + 2, y - 2]], false, 4), ...cr([[b - 2, y - 2], [b + 5, y + 1], [b + 8, y + 10], [b + 4, y + 18], [b - 4, y + 22]], false, 4)]);
    P.add(deck, lin(0, y, 0, y + 22, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.3 });
    const top = [];
    for (let x = a - 4; x <= b + 4; x += 18) top.push([x, y + 1 + Math.sin(x * 0.07) * 1.2]);
    P.band(deck, top, 9, MOSS[2]);
    P.band(deck, top.map(([x, yy]) => [x, yy - 2]), 3, rgba(MOSS[0], 0.7));
    const r = rng(a + b);
    for (let x = a + 6; x < b - 6; x += 22 + r() * 18) {
      const lw = 8 + r() * 6;
      P.add(poly(cr([[x - lw, y + 6], [x, y + 10 + r() * 10], [x + lw, y + 6], [x, y + 2]], true, 3)), pal[2 + (r() < 0.5 ? 0 : 1)], true, { lw: 0.8, lc: pal[4] });
    }
  }, { out: INK, lw: 1.2 });
}
// A branch growing from its trunk at t and reaching across a..b at y (its top the floor): thick at the trunk, thinner
// to its far tip, moss along its top, a leaf tuft at the tip.
export function branchPiece(a, b, y, t, pal = LEAF, bark = BARK, key = 'br') {
  return piece(`wd:${key}:${a}:${b}:${y}:${t}:${pal[2]}`, [a - 50, y - 40, b + 50, y + 34], (P) => {
    const far = Math.abs(a - t) > Math.abs(b - t) ? a : b;
    const near = far === a ? b : a;
    const sd = Math.sign(far - t) || 1;
    // the bough: a ribbon from just past the trunk to the far tip, thinning out
    const line = [[near + sd * -6, y + 10], [lerp(t, far, 0.5), y + 9], [far, y + 8]];
    const shape = poly(ribbon(line, (u) => lerp(22, 12, u)));
    P.add(shape, lin(0, y - 2, 0, y + 22, [[0, bark[1]], [0.5, bark[2]], [1, bark[3]]]), true, { lw: 1.3 });
    P.band(shape, line.map(([x, yy]) => [x, yy - 7]), 4, rgba(MOSS[2], 0.9));
    P.band(shape, line.map(([x, yy]) => [x, yy - 9]), 1.6, rgba(MOSS[0], 0.7));
    P.stroke(line.map(([x, yy]) => [x, yy + 3]), rgba(bark[4], 0.22), 1);
    // the leaf tuft at the tip, and a little one partway
    const r = rng(a * 3 + y);
    for (const [cx, k] of [[far + sd * 6, 1], [lerp(t, far, 0.55), 0.6]]) {
      for (let i = 0; i < 5 * k + 2; i++) {
        const lx = cx + (r() - 0.3) * 30 * k * sd;
        const ly = y + 6 + (r() - 0.6) * 26 * k;
        const ang = r() * TAU;
        P.add(poly(cr([[lx, ly - 7], [lx + 5 * Math.cos(ang), ly], [lx, ly + 6], [lx - 5 * Math.cos(ang), ly]], true, 3)), pal[1 + (i % 3)], true, { lw: 0.8, lc: pal[4] });
      }
    }
  }, { out: INK, lw: 1.2 });
}
// The ladder's rungs nailed up a trunk between two floors (round its top, (0, 0)), and the rope it's tied with.
export function rungsPiece(h) {
  return piece(`wd:rungs:${h}`, [-20, -6, 20, h + 4], (P) => {
    for (const x of [-11, 11]) P.stroke([[x, -4], [x, h]], rgba(ROPE[3], 0.6), 1.6);
    for (let y = 14; y < h - 4; y += 22) {
      P.add(poly(cr([[-15, y - 3], [15, y - 4], [15, y + 2], [-15, y + 3]], true, 2)), lin(0, y - 4, 0, y + 3, [[0, PLANK[1]], [1, PLANK[3]]]), true, { lw: 1 });
      for (const x of [-11, 11]) P.detail(ell(x, y - 0.5, 1.3, 1.3), '#9a90a4');
    }
  }, { out: INK, lw: 1.1 });
}

// ---------- the weeping willow ----------
// Its trunk round its foot (0, 0) up to its top limb `h` above: a stout old bole leaning a little, roots like toes,
// its sobbing face (index.js draws the eyes and mouth: they move), the furrows of its bark.
export const FACE_Y = 0.42;
export function willowTrunkPiece(h, half) {
  return piece(`wd:willow:${h}:${half}`, [-half * 2.6, -h - 30, half * 2.6, 10], (P) => {
    const w0 = half;
    const w1 = half * 0.72;
    P.detail(ell(0, 3, w0 * 2.2, 6), rgba('#4a5a48', 0.18));
    const trunk = poly(cr([[-w0 * 2, 3], [-w0 * 1.95, -5], [-w0 * 1.1, -15], [-w0 * 0.95, -h * 0.3], [-w1 * 1.1, -h * 0.7], [-w1 * 0.9, -h + 12], [w1 * 0.9, -h + 12], [w1 * 1.05, -h * 0.68], [w0 * 0.92, -h * 0.3], [w0 * 1.1, -13], [w0 * 2.05, -5], [w0 * 2.1, 3], [w0 * 1.4, 3.5], [w0 * 0.5, 4], [-w0 * 0.5, 4], [-w0 * 1.4, 3.5]], true, 6));
    P.add(trunk, lin(-w0, 0, w0, 0, [[0, '#d8c8b4'], [0.45, '#b4a08e'], [1, '#8a7670']]), true, { lw: 1.6 });
    for (let i = 0; i < 6; i++) {
      const dx = lerp(-0.7, 0.7, i / 5) * w1;
      P.stroke(cr([[dx * 1.3, -10], [dx * 1.05 + Math.sin(i) * 5, -h * 0.5], [dx * 0.9, -h]], false, 4), rgba('#6a5a5a', 0.2), 1.2, { clip: trunk });
    }
    for (const sd of [-1, 1]) for (const k of [0.7, 1.5]) P.add(poly(cr([[sd * w0 * 0.5 * k, -20], [sd * w0 * (0.9 + 0.5 * k), -7], [sd * w0 * (0.95 + 0.7 * k), -4], [sd * w0 * (1 + 0.7 * k), 3], [sd * w0 * 0.6 * k, 3]], true, 4)), '#a8968a', true, { lw: 1.1 });
    // moss at its roots, and a damp darker patch under its face where the tears run
    P.band(trunk, [[-w0 * 1.6, -14], [0, -24], [w0 * 1.6, -14]], 18, rgba(MOSS[2], 0.6));
    const fy = -h * FACE_Y;
    P.detail(poly(cr([[-w1 * 0.7, fy + 8], [w1 * 0.7, fy + 8], [w1 * 0.5, -10], [-w1 * 0.5, -10]], true, 4)), rgba('#6a7a9a', 0.12), { clip: trunk });
    // the blush of a good cry
    for (const sd of [-1, 1]) P.detail(ell(sd * w1 * 0.55, fy + 10, 10, 5), rgba('#ff9fb8', 0.35));
  }, { out: INK, lw: 1.3 });
}
// Its crown over the top limb (round the trunk's top at the limb's height (0, 0)): a dome of drooping leaves.
export function willowCrownPiece(a, b, seed) {
  return piece(`wd:wcrown:${a}:${b}:${seed}`, [a - 100, -240, b + 100, 50], (P) => {
    const r = rng(seed);
    const mid = (a + b) / 2;
    const w = b - a;
    for (let i = 0; i < 6; i++) mass(P, lerp(a + 10, b - 10, i / 5) + (r() - 0.5) * 18, -50 - Math.sin((i / 5) * Math.PI) * 70, w * 0.16, 44, WILL, seed + i * 5, true);
    mass(P, mid, -150, w * 0.2, 40, WILL, seed + 77, true);
  }, { out: INK, lw: 1.2 });
}
// One of its hanging strands, drawn each frame by index.js (it sways); here the leaves along a strand of length `len`.
export function strandLeavesPiece(len, seed, climb) {
  return piece(`wd:strand:${len}:${seed}:${climb ? 1 : 0}`, [-14, -2, 14, len + 10], (P) => {
    const r = rng(seed);
    if (climb) {
      // a climbable strand: three strands braided, thick enough to hold you
      for (const ph of [0, 2.1, 4.2]) {
        const pts = [];
        for (let y = 0; y <= len; y += 8) pts.push([Math.sin(y * 0.09 + ph) * 3, y]);
        P.stroke(pts, ph ? WILL[3] : WILL[4], 2.4);
      }
    } else P.stroke([[0, 0], [0, len]], WILL[3], 1.4);
    for (let y = 6; y < len; y += 9 + r() * 6) {
      const sd = r() < 0.5 ? -1 : 1;
      P.add(poly(cr([[0, y], [sd * 7, y + 3], [sd * 3, y + 10], [0, y + 4]], true, 3)), WILL[1 + Math.floor(r() * 3)], true, { lw: 0.7, lc: WILL[4] });
    }
  }, { out: INK, lw: 0.9 });
}

// ---------- the rope bridges ----------
// A rope bridge from a to b at y (its planks the floor): posts at both ends lashed to the crowns' decks, hand ropes
// sagging between them, planks on two ropes.
export function bridgePiece(a, b, y) {
  return piece(`wd:bridge:${a}:${b}:${y}`, [a - 16, y - 60, b + 16, y + 30], (P) => {
    const r = rng(a);
    for (const x of [a + 4, b - 4]) {
      P.add(poly(cr([[x - 4, y + 14], [x - 4, y - 46], [x + 4, y - 47], [x + 4, y + 14]], true, 2)), lin(x - 4, 0, x + 4, 0, [[0, PLANK[1]], [1, PLANK[3]]]), true, { lw: 1.1 });
      P.add(ell(x, y - 47, 5, 3), PLANK[2], true, { lw: 0.9 });
      P.stroke([[x - 5, y - 20], [x + 5, y - 22], [x - 5, y - 16], [x + 5, y - 18]], ROPE[2], 1.2);
    }
    // the hand ropes, sagging, with drops tied every so often
    for (const top of [y - 40, y - 22]) {
      const pts = [];
      for (let x = a + 4; x <= b - 4; x += 20) {
        const u = (x - a) / (b - a);
        pts.push([x, top + Math.sin(u * Math.PI) * 14]);
      }
      P.stroke(pts, ROPE[3], 2.2);
      P.stroke(pts.map(([x, yy]) => [x, yy - 0.8]), ROPE[1], 1);
    }
    for (let x = a + 30; x < b - 20; x += 34) {
      const u = (x - a) / (b - a);
      P.stroke([[x, y - 40 + Math.sin(u * Math.PI) * 14], [x, y]], rgba(ROPE[3], 0.8), 1.2);
    }
    // the planks (the floor: their tops at y), each a little different
    for (let x = a; x < b; x += 13) {
      const pw = 11 + r() * 1.5;
      const tilt = (r() - 0.5) * 1.2;
      P.add(poly(cr([[x, y + tilt], [x + pw, y - tilt], [x + pw, y + 7], [x, y + 7]], true, 2)), lin(0, y, 0, y + 7, [[0, PLANK[0]], [0.4, PLANK[1]], [1, PLANK[2]]]), true, { lw: 0.9 });
    }
    for (const yy of [y + 2, y + 5]) P.stroke([[a, yy], [b, yy]], rgba(ROPE[3], 0.55), 1.1);
  }, { out: INK, lw: 1.1 });
}

// ---------- the fishing dock ----------
// A little plank dock from the pond's east bank out over the water (its planks the floor, a..b at y), on posts standing
// in the pond, a bucket and a folded hanky on its end.
export function dockPiece(a, b, y, bed) {
  return piece(`wd:dock:${a}:${b}:${y}:${bed}`, [a - 10, y - 30, b + 10, bed + 10], (P) => {
    for (const x of [a + 8, (a + b) / 2, b - 10]) P.add(poly(cr([[x - 4, y + 6], [x - 4, bed + 4], [x + 4, bed + 4], [x + 4, y + 6]], true, 2)), lin(x - 4, 0, x + 4, 0, [[0, PLANK[1]], [1, PLANK[3]]]), true, { lw: 1 });
    const r = rng(a);
    for (let x = a; x < b; x += 12) {
      const pw = 10.5 + r();
      P.add(poly(cr([[x, y], [x + pw, y], [x + pw, y + 7], [x, y + 7]], true, 2)), lin(0, y, 0, y + 7, [[0, PLANK[0]], [0.4, PLANK[1]], [1, PLANK[2]]]), true, { lw: 0.9 });
    }
    P.band(rect(a, y, b - a, 7), [[a, y + 1], [a + 30, y + 1]], 3, rgba(MOSS[2], 0.7));
    // a bucket and a folded hanky at its end (someone's been crying into the pond here too)
    P.add(poly(cr([[a + 10, y], [a + 8, y - 14], [a + 22, y - 14], [a + 20, y]], true, 2)), lin(0, y - 14, 0, y, [[0, '#c8d8e8'], [1, '#8aa0b8']]), true, { lw: 0.9 });
    P.stroke(cr([[a + 8, y - 14], [a + 15, y - 22], [a + 22, y - 14]], false, 4), '#7a8aa0', 1);
    P.add(poly([[a + 26, y], [a + 40, y], [a + 38, y - 4], [a + 28, y - 4]]), '#ffe0ec', true, { lw: 0.7, lc: '#c8a0b8' });
  }, { out: INK, lw: 1 });
}

// ---------- the gecko's twig ----------
// A slim twig growing out past the east crown (its top at y, a..b), a few leaves round it: the gecko's sunny perch.
export function twigPiece(a, b, y, root, blue) {
  return piece(`wd:twig:${a}:${b}:${y}:${root}`, [Math.min(a, root) - 20, y - 30, b + 30, y + 40], (P) => {
    const pal = tint(LEAF, blue);
    const line = [[root, y + 26], [lerp(root, a, 0.6), y + 10], [a + 6, y + 3], [b + 8, y + 2]];
    P.add(poly(ribbon(line, (u) => lerp(9, 4, u))), lin(0, y, 0, y + 10, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1 });
    P.band(poly(ribbon(line, (u) => lerp(9, 4, u))), line.map(([x, yy]) => [x, yy - 2.5]), 2, rgba(MOSS[1], 0.9));
    for (const [lx, ly, s] of [[b + 12, y - 4, 1], [b - 6, y + 10, 0.8], [lerp(a, root, 0.4), y + 18, 0.9], [a + 10, y - 6, 0.7]]) {
      P.add(poly(cr([[lx - 7 * s, ly], [lx, ly - 6 * s], [lx + 8 * s, ly], [lx, ly + 5 * s]], true, 3)), pal[2], true, { lw: 0.8, lc: pal[4] });
      P.stroke([[lx - 6 * s, ly], [lx + 6 * s, ly]], rgba(pal[4], 0.4), 0.6);
    }
  }, { out: INK, lw: 1.1 });
}

// ---------- the root arches (the woods' doors) ----------
// Round the doorway's foot (0, 0). On the floor two great roots arch over the way, moss hanging off them, a carved
// way-sign; up in a crown it's an arch of woven boughs. Two moss-lanterns hang at its shoulders (index.js lights them:
// they brighten as you come).
export const LANTERN_AT = [[-36, -78], [36, -78]];
export function rootArchPiece(d, up) {
  return piece(`wd:arch:${d.peek}:${up ? 1 : 0}:${F()}`, [-70, -130, 70, 10], (P) => {
    const [x0, y0, x1] = d.open;
    const top = y0 - (d.arch ?? 0);
    const bark = up ? ['#dcc8b0', '#b89a80', '#947866', '#6e5650'] : BARK;
    // the two arching roots (boughs up in a crown), meeting over the opening
    for (const sd of [-1, 1]) {
      const line = up
        ? [[sd * 40, 4], [sd * 36, -40], [sd * 26, top + 4], [sd * 2, top - 12]]
        : [[sd * 52, 6], [sd * 40, -30], [sd * 34, top + 10], [sd * 12, top - 12], [-sd * 6, top - 16]];
      const shape = poly(ribbon(line, (u) => lerp(up ? 14 : 24, up ? 8 : 12, u)));
      P.add(shape, lin(sd * 50, 0, sd * 20, 0, [[0, bark[3]], [1, bark[1]]]), true, { lw: 1.3 });
      P.band(shape, line.map(([x, y]) => [x - sd * 3, y - 3]), 4, rgba(MOSS[2], 0.8));
      P.stroke(line.map(([x, y]) => [x + sd * 2, y + 2]), rgba(bark[3], 0.3), 1);
    }
    // the opening's dark edge (the view itself is index.js's, clipped to openingPath)
    P.stroke([[x0, 0], [x0, y0 + (d.arch ?? 0)]], rgba(bark[3], 0.4), 2);
    P.stroke([[x1, 0], [x1, y0 + (d.arch ?? 0)]], rgba(bark[3], 0.4), 2);
    // moss hanging off the arch in soft curtains, leaves on the woven boughs
    const r = rng(x0 + (up ? 9 : 3));
    for (let i = 0; i < 7; i++) {
      const mx = lerp(-34, 34, i / 6);
      const my = top - 2 + Math.abs(mx) * 0.6;
      const len = 8 + r() * 12;
      P.add(poly(cr([[mx - 4, my], [mx + 4, my], [mx + 2, my + len], [mx, my + len + 3], [mx - 2, my + len]], true, 3)), MOSS[1 + (i % 2)], true, { lw: 0.7, lc: MOSS[4] });
    }
    if (up) for (let i = 0; i < 8; i++) {
      const a = Math.PI * (1.1 + i * 0.1);
      const lx = Math.cos(a) * 44;
      const ly = top + 20 + Math.sin(a) * 40;
      P.add(poly(cr([[lx - 6, ly], [lx, ly - 6], [lx + 6, ly], [lx, ly + 5]], true, 3)), LEAF[2 + (i % 2)], true, { lw: 0.7, lc: LEAF[4] });
    }
    // the lanterns' hooks (their glow is index.js's)
    for (const [lx, ly] of LANTERN_AT) {
      P.stroke([[lx, ly - 10], [lx, ly - 4]], ROPE[3], 1);
      P.add(ell(lx, ly, 5, 6), rad(lx - 1, ly - 2, 6, [[0, '#f6ffd8'], [1, '#b8e08a']]), true, { lw: 0.8, lc: MOSS[4] });
      P.add(ell(lx, ly - 5.5, 4, 1.6), MOSS[3], true, { lw: 0.6 });
    }
    // (no sign of its own: the game labels every way, `signed`; a second one doubled it)
  }, { out: INK, lw: 1.3 });
}
// The view through each doorway, round the doorway's foot.
const PEEKS = {
  harbor: (P) => {
    P.detail(rect(-60, -110, 120, 112), lin(0, -100, 0, 0, [[0, '#bfe4ff'], [0.6, '#e2f4ff'], [1, '#fff1df']]));
    P.detail(rect(-60, -30, 120, 32), lin(0, -30, 0, 0, [[0, '#7cc8e8'], [1, '#4ea6c8']]));
    P.detail(poly([[-30, -30], [-30, -70], [-6, -32]]), '#ffffff');
    P.detail(poly([[-38, -28], [0, -28], [-6, -22], [-32, -22]]), PLANK[2]);
    for (const [x, c] of [[14, '#ffc8d8'], [30, '#c8e4ff']]) {
      P.detail(rect(x - 7, -50, 14, 22), c);
      P.detail(poly([[x - 9, -50], [x, -60], [x + 9, -50]]), '#e88a8a');
    }
  },
  grove: (P) => {
    P.detail(rect(-60, -110, 120, 112), lin(0, -100, 0, 0, [[0, '#4a4a8a'], [0.6, '#7a6ab0'], [1, '#b8a8d8']]));
    P.detail(ell(22, -78, 10, 10), '#fff6d8');
    for (const [x, h] of [[-36, 60], [-10, 80], [30, 54]]) {
      P.detail(rect(x - 3, -h * 0.4, 6, h * 0.4), '#5a4a7a');
      P.detail(ell(x, -h * 0.55, 16, h * 0.3), '#7a8ac0');
    }
    P.detail(rect(-60, -10, 120, 12), '#6a7aa8');
  },
  manor: (P) => {
    // Manor Hill at dusk: a violet sky with a big moon, the manor on its hill with lit windows, the garden path
    P.detail(rect(-60, -110, 120, 112), lin(0, -100, 0, 0, [[0, '#6a5aa8'], [0.6, '#a898d8'], [1, '#e8dcf4']]));
    P.detail(ell(-10, -84, 12, 12), '#fff6e0');
    P.detail(ell(-6, -88, 10, 10), rgba('#6a5aa8', 0.9));
    for (const [x, y] of [[14, -96], [-18, -66], [20, -70]]) P.detail(ell(x, y, 1, 1), '#ffffff');
    P.detail(poly(cr([[-60, -8], [-30, -30], [10, -34], [60, -12], [60, 2], [-60, 2]], true, 4)), '#8a7ab8');
    P.detail(rect(-8, -56, 18, 24), '#e0d8ee');
    P.detail(poly([[-11, -56], [1, -68], [13, -56]]), '#5a4a8a');
    P.detail(rect(12, -64, 7, 32), '#d4cae6');
    P.detail(poly([[10, -64], [15.5, -74], [21, -64]]), '#5a4a8a');
    for (const [x, y] of [[-4, -48], [4, -48], [14, -54]]) P.detail(rect(x, y, 3, 4), '#ffe6a0');
    P.stroke(cr([[0, 0], [4, -14], [1, -30]], false, 4), '#c8b8e0', 3);
  },
  // (the Whispering Glade's theatre, remade 2026-12-06: the stage tree's pale drooping crown, the pink catwalk valance
  // with its gold tassels, the leaf curtains drawn back, the warm stage)
  glade: (P) => {
    P.detail(rect(-60, -110, 120, 112), lin(0, -100, 0, 0, [[0, '#dcecf8'], [1, '#f4f6ff']]));
    P.detail(ell(0, -92, 54, 30), '#c4e0e6');
    for (let x = -50; x <= 50; x += 12) P.detail(poly(cr([[x - 5, -84], [x + 5, -84], [x + 4, -58 + Math.abs(x) * 0.2], [x - 4, -58 + Math.abs(x) * 0.2]], true, 3)), '#aad4da');
    P.detail(rect(-6, -70, 12, 60), '#d8c8c0');
    P.detail(rect(-60, -56, 120, 5), '#eed6ba');
    for (let x = -56; x < 60; x += 14) P.detail(ell(x + 7, -50, 7, 4), '#f6b0c8');
    for (let x = -50; x < 60; x += 14) P.detail(ell(x, -44, 1.6, 2.2), '#dcb460');
    for (const s of [-1, 1]) P.detail(poly(cr([[s * 60, -51], [s * 28, -51], [s * 40, -30], [s * 46, -8], [s * 60, -8]], true, 4)), '#a8d6b4');
    P.detail(rect(-60, -10, 120, 12), '#d6b294');
    P.detail(rect(-60, -10, 120, 2), '#f4dcc4');
    for (const x of [-20, 0, 20]) P.detail(ell(x, -12, 3, 4), rgba('#fff2c8', 0.9));
  },
};
export function peekPiece(kind) {
  return piece(`wd:peek:${kind}`, [-60, -110, 60, 4], (P) => (PEEKS[kind] ?? PEEKS.grove)(P), { out: INK, lw: 0 });
}
export const openingPath = (d, x, y) => {
  const [x0, y0, x1] = d.open;
  const p = new Path2D();
  p.moveTo(x + x0, y);
  p.lineTo(x + x0, y + y0 + (d.arch ?? 0));
  if (d.arch) p.quadraticCurveTo(x + (x0 + x1) / 2, y + y0 - d.arch, x + x1, y + y0 + d.arch);
  else p.lineTo(x + x1, y + y0);
  p.lineTo(x + x1, y);
  p.closePath();
  return p;
};

// ---------- the poetry sign ----------
// Round its foot (0, 0): a carved board on a mossy post, "SAD POETRY READINGS NIGHTLY", a soggy poem pinned under it
// (index.js flutters the poem), a little stool in front for the reader, a wilted flower in a jar on the stool.
export function poetrySignPiece() {
  return piece(`wd:poetry:${F()}`, [-56, -100, 56, 6], (P) => {
    for (const x of [-30, 30]) P.add(poly(cr([[x - 4, 2], [x - 3.4, -76], [x + 3.4, -76], [x + 4, 2]], true, 2)), lin(x - 4, 0, x + 4, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.1 });
    P.band(rect(-34, -40, 68, 42), [[-34, -2], [34, -2]], 6, rgba(MOSS[2], 0.7));
    letterSign(P, 0, -82, 'SAD POETRY', 'poetry', 92);
    letterSign(P, 0, -64, 'readings nightly', 'poetry', 84);
    // the reader's stool, a wilted flower drooping in its jar
    P.add(rect(28, -16, 22, 4), PLANK[2], true, { lw: 0.9 });
    for (const x of [31, 47]) P.add(rect(x - 1.5, -12, 3, 13), PLANK[3], true, { lw: 0.7 });
    P.add(poly(cr([[35, -16], [34, -26], [44, -26], [43, -16]], true, 2)), rgba('#d8ecff', 0.8), true, { lw: 0.8, lc: '#8aa8c8' });
    P.stroke(cr([[39, -26], [40, -38], [46, -40]], false, 4), MOSS[3], 1.2);
    P.add(ell(47, -38, 3.4, 2.4, 0.9), '#c8a8d8', true, { lw: 0.6 });
  }, { out: INK, lw: 1.2 });
}
export function poemPiece() {
  return piece(`wd:poem:${F()}`, [-14, -2, 14, 22], (P) => {
    P.add(poly([[-11, 0], [11, 0.6], [10, 19], [-10, 20]]), lin(0, 0, 0, 20, [[0, '#fbf6ee'], [1, '#e6dce8']]), true, { lw: 0.7, lc: '#a89ab0' });
    for (let k = 0; k < 4; k++) P.stroke([[-7, 5 + k * 3.6], [6 - (k % 2) * 4, 5 + k * 3.6]], rgba('#6a7ab0', 0.5), 0.7);
    P.detail(ell(4, 14, 3, 2), rgba('#8aa8d8', 0.35));
    P.add(ell(0, 1, 1.4, 1.4), '#d86a7a', true, { lw: 0.5 });
  }, { out: INK, lw: 0.8 });
}

// ---------- the floor's marks and each spot's place ----------
export function floorBitPiece(kind, seed) {
  return piece(`wd:bit:${kind}:${seed}`, [-50, -40, 50, 10], (P) => {
    const r = rng(seed);
    if (kind === 'moss') for (let i = 0; i < 3; i++) P.add(lump(-18 + i * 18, -4, 14 + r() * 6, 7, 7, seed + i), lin(0, -12, 0, 2, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
    else if (kind === 'leaves') for (let i = 0; i < 7; i++) {
      const x = -30 + r() * 60;
      const a = r() * TAU;
      P.add(poly(cr([[x - 5 * Math.cos(a), -2 - 5 * Math.sin(a) * 0.3], [x, -5], [x + 5 * Math.cos(a), -2 + 5 * Math.sin(a) * 0.3], [x, 1]], true, 3)), ['#f0c070', '#e89a7a', LEAF[2], '#d8b8e0'][i % 4], true, { lw: 0.6, lc: '#9a7a6a' });
    }
    else if (kind === 'toadstool') for (const [dx, s] of [[-10, 1], [8, 0.7], [20, 0.5]]) {
      P.add(rect(dx - 2.4 * s, -12 * s, 4.8 * s, 12 * s), '#fbf2e6', true, { lw: 0.8 });
      P.add(poly(cr([[dx - 11 * s, -11 * s], [dx, -20 * s], [dx + 11 * s, -11 * s]], true, 4)), lin(0, -20 * s, 0, -11 * s, [[0, '#ffb0c0'], [1, '#e87a96']]), true, { lw: 0.9 });
      for (const [ox, oy] of [[-4, -15], [3, -16], [6, -12.5]]) P.detail(ell(dx + ox * s, oy * s, 1.4 * s, 1.1 * s), '#fff6f6');
    }
    else if (kind === 'stones') for (const [dx, w, h] of [[-14, 12, 8], [4, 9, 6], [18, 6, 4]]) {
      P.add(lump(dx, -h * 0.6, w, h, 6, seed + dx), lin(0, -h * 1.4, 0, 0, [[0, '#e4e0ea'], [1, '#aaa4b8']]), true, { lw: 0.9, lc: '#8a84a0' });
      P.band(lump(dx, -h * 0.6, w, h, 6, seed + dx), [[dx - w, -h], [dx + w, -h]], h * 0.5, rgba(MOSS[2], 0.6));
    }
    else if (kind === 'puddle') {
      P.add(ell(0, 0, 30, 4), lin(0, -4, 0, 4, [[0, '#d8ecff'], [1, '#9ac0e8']]), true, { lw: 0.8, lc: '#7a9ac8' });
      P.detail(ell(-8, -1, 10, 1), rgba('#ffffff', 0.6));
    }
  }, { out: INK, lw: 1 });
}
// The bed each gathering spot sits in (the spot itself is gathering.js's): a moss mound for a mushroom or the moonbell,
// leaf litter for a tree, silkmoss threads hanging off a branch for fibre, a honey drip and a little bracket for honey.
export function placePiece(kind, seed) {
  return piece(`wd:place:${kind}:${seed}`, [-40, -20, 40, 34], (P) => {
    const r = rng(seed);
    if (kind === 'herb' || kind === 'bell') {
      P.add(lump(0, -1, 20, 6, 8, seed), lin(0, -8, 0, 4, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
      if (kind === 'bell') for (const dx of [-12, 10]) P.add(ell(dx, -4, 2.2, 2.2), '#d8e8ff', true, { lw: 0.6, lc: '#8aa8d8' });
    } else if (kind === 'wood') {
      for (let i = 0; i < 6; i++) {
        const x = -28 + r() * 56;
        P.add(ell(x, -1, 5, 2, r() - 0.5), ['#e8a86a', '#d88a6a', '#c8b070'][i % 3], true, { lw: 0.6, lc: '#9a7a6a' });
      }
    } else if (kind === 'fiber') {
      for (let i = 0; i < 5; i++) {
        const x = -24 + i * 12;
        const len = 12 + r() * 14;
        P.stroke(cr([[x, 14], [x + 2, 14 + len * 0.5], [x - 1, 14 + len]], false, 4), rgba('#e8f4e0', 0.9), 1.6);
      }
    } else if (kind === 'honey') {
      P.add(poly(cr([[-8, 14], [8, 14], [4, 20], [0, 26], [-4, 20]], true, 3)), '#ffc850', true, { lw: 0.8, lc: '#c8902a' });
    }
  }, { out: INK, lw: 0.9 });
}
// The leaves in front of the gecko's twig (index.js draws them over it, swaying): it only peeks out.
export function twigLeavesPiece(blue) {
  return piece(`wd:twigleaves:${blue.toFixed(2)}`, [-50, -40, 40, 40], (P) => {
    const pal = tint(LEAF, blue);
    mass(P, -18, 4, 30, 22, pal, 71, true);
    mass(P, 8, 14, 22, 16, pal, 73, false);
    for (const [lx, ly, a] of [[14, -6, 0.4], [-34, -10, -0.6], [-2, -14, 0.1]]) P.add(poly(cr([[lx - 7, ly], [lx, ly - 6 + a * 3], [lx + 8, ly], [lx, ly + 5]], true, 3)), pal[2], true, { lw: 0.8, lc: pal[4] });
  }, { out: INK, lw: 1.1 });
}
// A firefly jar round its hook (0, 0) (index.js puts the fireflies in it).
export function jarPiece() {
  return piece('wd:jar', [-10, -2, 10, 26], (P) => {
    P.add(poly(cr([[-7, 6], [-8, 22], [8, 22], [7, 6]], true, 3)), rgba('#e8f6ff', 0.55), true, { lw: 0.9, lc: '#8aa8c8' });
    P.add(rect(-6, 3, 12, 4), PLANK[2], true, { lw: 0.8 });
    P.stroke([[0, 0], [0, 3]], ROPE[3], 1);
    P.detail(ell(-3.4, 14, 1.4, 5), rgba('#ffffff', 0.5));
  }, { out: INK, lw: 0.9 });
}
export { letterWords };
