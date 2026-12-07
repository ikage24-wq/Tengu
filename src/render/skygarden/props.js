// The Mochi Garden's movable pieces, redrawn for the sky island (2026-12-08; the player: "redo the moveable props from
// scratch to match current map"). The mailbox, the vegetable bed and its crops, the bean frame, the two flower beds and
// their flowers, the well and its bucket, the garden lantern, the see-saw, the peach and plum trees, the toy box, the
// big old tree and its swing, the slide, the bouncy mushroom, the picket fence and the lantern string: every one new, at
// the island's soft standard (thin outlines in each thing's own darker tone, never near-black; small detail without
// outlines; rounded tips, never spikes; no rows of identical shapes). Each is drawn about its own foot on the ground
// (0, 0) and planted there; what moves (a flag, a bucket, a board, a cap, a swing seat, a lantern, the flowers) is a
// piece of its own, drawn live by render/garden.js where the Mochi's rides (world/garden-life.js) put it.
import { TAU, poly, ell, lin, rgba, mixHex, ribbon, piece, drawPiece, drawPieceRows, pieceArt } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { soft } from '../glade/pieces.js';
import { SNOW_CAPS, capCanvas } from '../scenery.js';
import { curve, CLAY, CLOUD, WOOD, ROPE, LEAF, WATER, SAKURA, INK } from './pieces.js';

const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
// points along a quadratic from a through c to b (for strokes, which are drawn straight between points)
const bend = (a, c, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n;
  return [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
});
// a tapering stalk or branch as a filled ribbon along `pts`, `w0` wide at its start to `w1` at its end
const stalk = (pts, w0, w1, n = 6) => poly(ribbon(pts, (u) => w0 + (w1 - w0) * u, { n }));
// A soft leafy mass: a scalloped round outline (lobes of uneven size, never points), lit from the top left, a shade
// along its underside and a few leaf curls inside. `pal` [light, mid, deep], `ink` its outline.
function leafMass(P, cx, cy, rx, ry, seed, pal, ink, { lw = 1 } = {}) {
  const r = rng(seed);
  const n = 9 + Math.floor(r() * 3);
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * TAU + seed;
    const k = i % 2 ? 0.86 : 1.04 + r() * 0.08;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  const body = curve(pts);
  P.add(body, lin(cx - rx * 0.6, cy - ry, cx + rx * 0.4, cy + ry, [[0, pal[0]], [0.55, pal[1]], [1, pal[2]]]), true, { lc: ink, lw });
  P.detail(ell(cx + rx * 0.15, cy + ry * 0.75, rx * 0.95, ry * 0.42), rgba(pal[2], 0.45), { clip: body });
  for (let i = 0; i < 3 + Math.floor(rx / 14); i++) {
    const a = -2.4 + r() * 1.6;
    const d = 0.35 + r() * 0.4;
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const s = 3 + r() * 3;
    P.detail(curve([[x - s, y + 1], [x - s * 0.2, y - s * 0.7], [x + s, y - 0.5], [x, y + s * 0.4]]), rgba('#ffffff', 0.28 + r() * 0.12), { clip: body });
  }
  return body;
}

// ---------- drawing them ----------
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
// Snow lying on it (a snowy day in the garden, render/garden-weather.js): the cap scenery.js makes from its picture.
function snowOn(ctx, pc) {
  if (SNOW_CAPS.k <= 0.02) return;
  const T = ctx.getTransform?.();
  const s = T ? Math.hypot(T.a, T.b) : 3;
  const k = [1.5, 3, 6, 12, 20].find((v) => v >= s * 0.92) ?? 20;
  const L = pieceArt(pc, k);
  const cap = L.fill && capCanvas(L.fill, k);
  if (!cap) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, SNOW_CAPS.k);
  ctx.drawImage(cap, L.x, L.y, L.w, L.h);
  ctx.restore();
}
// Standing on the ground at (x, y), planted: cut just under the grass line, so no bottom outline ever shows.
export function stand(ctx, pc, x, y, r = 0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (opts.scale) ctx.scale(opts.scale, opts.scale);
  if (opts.alpha != null) ctx.globalAlpha *= opts.alpha;
  drawPieceRows(ctx, pc, 'line', 0, -1e5, 2);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, 2);
  snowOn(ctx, pc);
  ctx.restore();
}
// Hung or held up (a lantern, a bucket, a board, a cap): drawn whole.
export function hang(ctx, pc, x, y, r = 0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (opts.scale) ctx.scale(opts.scale, opts.scale);
  if (opts.alpha != null) ctx.globalAlpha *= opts.alpha;
  both(ctx, pc);
  snowOn(ctx, pc);
  ctx.restore();
}

// ---------- the mailbox ----------
// A plump cream box with a cloud-puff roof, a round sky-blue door with a heart on it, on a wooden post with a rope bow.
// (Its flag turns on a pin at MAIL_FLAG: down along the side, up while there's post.)
export const MAIL_FLAG = [11, -25];
export function mailboxPiece() {
  return piece('sgp:mailbox', [-16, -42, 16, 6], (P) => {
    P.add(soft([[-2.6, -20], [2.6, -20], [2.6, 6], [-2.6, 6]], 1.4), lin(-2.6, 0, 2.6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    P.stroke([[-3, -12], [3, -11]], ROPE[2], 1.6);
    P.add(curve([[-3, -11.5], [-7, -14], [-7, -9], [-3, -11]]), SAKURA[2], true, { lc: SAKURA[3], lw: 0.7 });
    P.add(curve([[3, -11], [7, -9], [7, -14], [3, -11.5]]), SAKURA[2], true, { lc: SAKURA[3], lw: 0.7 });
    const box = soft([[-12, -32], [12, -32], [12, -18], [-12, -18]], 3);
    P.add(box, lin(0, -32, 0, -18, [[0, '#fffaf2'], [1, '#f2dcc6']]), true, { lc: '#b8988a', lw: 1 });
    P.detail(rectP(6, -32, 6, 14), rgba('#c8a890', 0.25), { clip: box });
    // the roof: three cloud puffs sat along its top
    const roof = new Path2D();
    for (const [x, y, rx, ry] of [[-7, -32, 7, 5.5], [1, -35, 8, 7], [8, -32, 6, 5]]) roof.addPath(ell(x, y, rx, ry));
    P.add(roof, lin(0, -42, 0, -27, [[0, CLOUD[0]], [1, CLOUD[3]]]), true, { lc: INK.cloud, lw: 0.9 });
    P.detail(ell(-3, -37, 5, 2), rgba('#ffffff', 0.9));
    // the door
    P.add(ell(-1.5, -24.5, 5.4, 5), lin(0, -30, 0, -19, [[0, WATER[1]], [1, WATER[3]]]), true, { lc: '#5a9cc4', lw: 0.8 });
    P.detail(curve([[-1.5, -21.5], [-5, -24], [-4.4, -27], [-1.5, -25.6], [1.4, -27], [2, -24]]), '#fff6fa');
    P.detail(ell(3.2, -24.5, 0.9, 0.9), '#ffd86a');
  }, { out: '#b8988a', lw: 1 });
}
export function mailFlagPiece() {
  return piece('sgp:mailflag', [-2, -6, 14, 3], (P) => {
    P.add(soft([[0, -1], [9, -1], [9, 1], [0, 1]], 0.8), WOOD[3], true, { lc: INK.wood, lw: 0.6 });
    P.add(curve([[8, -0.5], [7.5, -4.5], [10, -5.5], [11, -3.6], [12, -5.5], [14.4, -4.5], [13.6, -0.6], [11, 2]]), '#ff8aae', true, { lc: '#d0607e', lw: 0.7 });
    P.detail(ell(9.6, -3.6, 1, 0.7), rgba('#ffffff', 0.7));
    P.add(ell(0, 0, 1.6, 1.6), '#ffd86a', true, { lc: '#c89a40', lw: 0.6 });
  }, { out: '#d0607e', lw: 0.7 });
}

// ---------- the vegetable bed ----------
// A long clay trough, its ends rounded, a painted band of leaves round it and its soil heaped above the rim. The crops
// grow from its soil line (CROP_LINE): mochi rice, red beans, soy and fire peppers, seedlings (0) to ripe (3).
export const CROP_LINE = -11;
export const CROP_AT = [-36, -12, 12, 36];
export function cropBedPiece() {
  return piece('sgp:cropbed', [-54, -16, 54, 6], (P) => {
    const r = rng(41);
    P.add(curve([[-48, -12], [-20, -15.5], [20, -15.5], [48, -12], [44, -8], [-44, -8]]), lin(0, -16, 0, -8, [[0, '#a87a5c'], [1, '#7a5440']]), true, { lc: '#6a4836', lw: 0.9 });
    for (let i = 0; i < 9; i++) P.detail(ell(-40 + i * 10 + (r() - 0.5) * 4, -11.5 - r() * 2, 2.2 + r() * 1.6, 1 + r() * 0.6), rgba('#c89a7a', 0.6));
    const trough = soft([[-50, -10], [50, -10], [47, 6], [-47, 6]], 6);
    P.add(trough, lin(0, -10, 0, 6, [[0, CLAY[2]], [0.6, CLAY[3]], [1, CLAY[4]]]), true, { lc: INK.clay, lw: 1 });
    P.add(soft([[-52, -12], [52, -12], [52, -7], [-52, -7]], 2.5), lin(0, -12, 0, -7, [[0, CLAY[1]], [1, CLAY[2]]]), true, { lc: INK.clay, lw: 1 });
    P.stroke([[-50, -10.8], [50, -10.8]], rgba('#ffffff', 0.6), 0.9);
    // the painted band: a leafy vine running round it, leaves of all sizes, not a row
    const vine = bend([-46, -1], [0, 2.5], [46, -1], 16);
    P.stroke(vine, rgba('#7ab06a', 0.9), 0.9, { clip: trough });
    for (let i = 0; i < 12; i++) {
      const [x, y] = vine[1 + i];
      const s = 1.6 + r() * 1.4;
      const up = i % 2 ? -1 : 1;
      P.detail(ell(x + 1.5, y + up * s * 0.9, s, s * 0.55, up * 0.6), i % 3 ? '#9ed67a' : '#c8eda0', { clip: trough });
    }
    P.detail(rectP(-50, -7, 18, 14), rgba('#ffffff', 0.12), { clip: trough });
    P.detail(rectP(30, -7, 22, 14), rgba('#8a5040', 0.15), { clip: trough });
  }, { out: INK.clay, lw: 1 });
}
const RICE = ['#b8e08a', '#a2d272', '#d8dc7a', '#f2d06a'];
export function cropsPiece(stage) {
  return piece(`sgp:crops:${stage}`, [-50, -36, 50, 2], (P) => {
    const r = rng(stage * 19 + 7);
    if (stage === 0) {
      // seedlings: two round leaves on a stem, of every size
      for (const cx of CROP_AT) {
        for (const dx of [-5, 0, 5]) {
          const h = 3 + r() * 3;
          const x = cx + dx + (r() - 0.5) * 2;
          P.stroke([[x, 1], [x, -h]], '#7ab868', 0.9);
          for (const s of [-1, 1]) P.add(ell(x + s * 2, -h - 0.6, 2 + r() * 0.6, 1.1, s * 0.4), s < 0 ? LEAF[2] : LEAF[1], true, { lc: INK.leaf, lw: 0.6 });
        }
      }
      return;
    }
    // Mochi rice: a clump of soft blades, heavy golden heads nodding over when ripe.
    const rh = [0, 13, 21, 24][stage];
    for (let i = 0; i < 6; i++) {
      const bx = CROP_AT[0] - 7 + i * 2.8;
      const lean = (i - 2.5) * 1.1 + (stage === 3 ? 3 : 0);
      const top = -rh + (i % 2) * 2 + r() * 2;
      const pts = bend([bx, 1], [bx + lean * 0.3, top * 0.55], [bx + lean, top], 6);
      P.add(poly(ribbon(pts, (u) => 1.2 * (1 - u) + 0.35, { n: 4 })), i % 2 ? RICE[stage] : mixHex(RICE[stage], '#6a9a4a', 0.25), true, { lc: '#7a9a4a', lw: 0.5 });
      if (stage >= 2) {
        const [tx, ty] = pts[pts.length - 1];
        const droop = stage === 3 ? 1 : 0.3;
        const head = bend([tx, ty], [tx + 3 * droop + 1, ty - 1], [tx + 4 * droop + 1.5, ty + 6 * droop + 1.5], 5);
        P.add(poly(ribbon(head, (u) => 1.5 * Math.sin(Math.PI * (0.15 + u * 0.7)) + 0.2, { n: 4 })), stage === 3 ? '#ffe08a' : '#d6e48e', true, { lc: stage === 3 ? '#c8a040' : '#8aa850', lw: 0.6 });
      }
    }
    // red beans and soy: low round bushes of three-part leaves; flowers, then pods.
    for (const [ci, leaf, flower, pod] of [[1, ['#c8eda0', '#8cc86a', '#5e9a50'], '#ffe36b', ['#c84858', '#8a2838']], [2, ['#e0f4b0', '#a8d478', '#6ea85a'], '#d4b8f4', ['#e8d48a', '#b89a50']]]) {
      const cx = CROP_AT[ci];
      const h = [0, 9, 13, 14][stage];
      for (const [dx, dy, s] of [[-5, -h * 0.45, 0.8], [5, -h * 0.5, 0.85], [0, -h * 0.85, 1]]) leafMass(P, cx + dx, dy, (5 + stage * 1.2) * s, (3.6 + stage * 0.9) * s, cx + dx * 3 + stage, leaf, INK.leaf, { lw: 0.7 });
      if (stage === 2) for (const [dx, dy] of [[-5, -9], [3, -12], [7, -5]]) P.add(ell(cx + dx, dy, 1.4, 1.2), flower, true, { lc: mixHex(flower, '#806040', 0.4), lw: 0.5 });
      if (stage === 3) {
        for (const [dx, dy] of [[-7, -6], [-2, -10], [3, -5], [7, -9]]) {
          const pts = bend([cx + dx, dy], [cx + dx + 1.8, dy + 2], [cx + dx + 1.2, dy + 5.4], 4);
          P.add(poly(ribbon(pts, (u) => 1.1 * Math.sin(Math.PI * (0.12 + u * 0.76)) + 0.25, { n: 4 })), pod[0], true, { lc: pod[1], lw: 0.6 });
        }
      }
    }
    // fire peppers: a little bush on its stem, white flowers, then red peppers hanging (round-tipped)
    const ph = [0, 12, 17, 18][stage];
    const px = CROP_AT[3];
    P.stroke([[px, 1], [px + 0.4, -ph * 0.5], [px, -ph * 0.65]], '#5e8a42', 1.2);
    leafMass(P, px - 3, -ph * 0.7, 5 + stage, 3.6 + stage * 0.6, 77 + stage, ['#c8eda0', '#7ab85e', '#4e8a44'], INK.leaf, { lw: 0.7 });
    leafMass(P, px + 3.5, -ph * 0.82, 4.6 + stage, 3.4 + stage * 0.5, 91 + stage, ['#d8f4b0', '#8ac868', '#5a9a4c'], INK.leaf, { lw: 0.7 });
    if (stage === 2) for (const [dx, dy] of [[-4, -13], [3, -15], [6, -10]]) P.add(ell(px + dx, dy, 1.3, 1.3), '#ffffff', true, { lc: '#c0b8a8', lw: 0.5 });
    if (stage === 3) {
      for (const [dx, dy, l] of [[-5, -10, 5], [-1, -8, 6], [3, -12, 4.6], [6, -7, 5.4]]) {
        const pts = bend([px + dx, dy], [px + dx + 0.6, dy + l * 0.5], [px + dx - 0.8, dy + l], 4);
        P.add(poly(ribbon(pts, (u) => 1.5 * (1 - u * 0.55), { n: 4 })), '#ff5a4a', true, { lc: '#b8303a', lw: 0.6 });
        P.stroke([[px + dx, dy - 1.2], [px + dx, dy + 0.4]], '#5e8a42', 0.9);
      }
    }
  }, { out: INK.leaf, lw: 0.7 });
}

// ---------- the bean frame ----------
// Three bamboo canes leant into a tepee, tied at the top with a pink bow; a runner bean climbing round them, its
// heart-shaped leaves of every size, scarlet flowers and soft green pods hanging.
export function beanFramePiece() {
  return piece('sgp:beanframe', [-38, -104, 38, 6], (P) => {
    const r = rng(63);
    P.add(curve([[-26, 2], [-14, -3], [14, -3], [26, 2], [20, 6], [-20, 6]]), lin(0, -3, 0, 6, [[0, '#a87a5c'], [1, '#7a5440']]), true, { lc: '#6a4836', lw: 0.9 });
    const cane = (a, b, w) => {
      P.add(stalk([a, b], w, w * 0.8, 2), lin(a[0] - w, 0, a[0] + w, 0, [[0, '#e8e0a0'], [0.5, '#d2c87a'], [1, '#a8a05a']]), true, { lc: '#8a8a4a', lw: 0.8 });
      for (let u = 0.12; u < 0.95; u += 0.2 + r() * 0.06) {
        const x = a[0] + (b[0] - a[0]) * u;
        const y = a[1] + (b[1] - a[1]) * u;
        P.stroke([[x - w * 0.9, y], [x + w * 0.9, y - 0.4]], rgba('#8a8a4a', 0.7), 0.8);
      }
    };
    cane([-24, 4], [4, -98], 1.8);
    cane([24, 4], [-4, -98], 1.8);
    cane([0, 4], [0, -102], 2);
    // the bow at the top
    for (const s of [-1, 1]) P.add(curve([[0, -90], [s * 7, -96], [s * 9, -88], [s * 2, -88]]), SAKURA[2], true, { lc: SAKURA[3], lw: 0.8 });
    for (const s of [-1, 1]) P.add(poly(ribbon(bend([s, -88], [s * 4, -84], [s * 3, -79], 4), (u) => 1.2 - u * 0.4, { n: 3 })), SAKURA[2], true, { lc: SAKURA[3], lw: 0.7 });
    P.add(ell(0, -89, 2, 2), SAKURA[1], true, { lc: SAKURA[3], lw: 0.7 });
    // the vine, winding up round the canes
    const vine = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      vine.push([Math.sin(u * 10.5 + 0.4) * (18 - u * 14), 2 - u * 88]);
    }
    P.stroke(vine, '#5e9a50', 1.2);
    for (let i = 2; i < 40; i += 2 + Math.floor(r() * 2)) {
      const [x, y] = vine[i];
      const s = 3 + r() * 3.4 - i * 0.03;
      const side = r() < 0.5 ? -1 : 1;
      const cx = x + side * s * 0.9;
      const heart = curve([[cx, y + s * 0.9], [cx - s, y], [cx - s * 0.6, y - s * 0.8], [cx, y - s * 0.4], [cx + s * 0.6, y - s * 0.8], [cx + s, y]]);
      P.add(heart, r() < 0.5 ? LEAF[2] : LEAF[3], true, { lc: INK.leaf, lw: 0.7 });
      P.detail(ell(cx - s * 0.3, y - s * 0.3, s * 0.35, s * 0.2, -0.5), rgba('#ffffff', 0.35), { clip: heart });
      if (i % 5 === 1) P.add(ell(x - side * 3, y - 1, 1.7, 1.5), '#ff6a6a', true, { lc: '#c84850', lw: 0.6 });
      if (i % 6 === 3 && y < -16) {
        const pts = bend([x, y + 1], [x + side * 2, y + 6], [x + side, y + 12], 4);
        P.add(poly(ribbon(pts, (u) => 1.2 * Math.sin(Math.PI * (0.1 + u * 0.8)) + 0.3, { n: 4 })), '#a8d878', true, { lc: '#5e9a50', lw: 0.6 });
      }
    }
  }, { out: '#8a8a4a', lw: 0.8 });
}

// ---------- the flower beds ----------
// A low heaped bed of soil held in by a bent-willow edging, hoops of uneven width; its five clumps of flowers are drawn
// on it swaying (FLOWER_AT, from its middle), and they close up at dusk: `shut` 0 open, 1 half shut, 2 buds.
export const FLOWER_AT = (i) => [-36 + i * 18, -7];
export function flowerBedPiece() {
  return piece('sgp:flowerbed', [-52, -12, 52, 6], (P) => {
    const r = rng(83);
    P.add(curve([[-48, -6], [-24, -10.5], [24, -10.5], [48, -6], [46, 2], [-46, 2]]), lin(0, -11, 0, 2, [[0, '#a87a5c'], [1, '#7a5440']]), true, { lc: '#6a4836', lw: 0.9 });
    for (let i = 0; i < 8; i++) P.detail(ell(-40 + i * 11 + (r() - 0.5) * 5, -7 - r() * 2, 2 + r() * 1.5, 0.9), rgba('#c89a7a', 0.55));
    // the willow hoops along the front
    let x = -50;
    while (x < 48) {
      const w = 9 + r() * 6;
      const x1 = Math.min(50, x + w);
      const h = 5 + r() * 2;
      const hoop = bend([x, 4], [(x + x1) / 2, -h * 2 + 4], [x1, 4], 8);
      P.add(poly(ribbon(hoop, () => 1.3, { n: 2, caps: true })), lin(0, -h, 0, 4, [[0, '#f0d8a8'], [1, '#c8a070']]), true, { lc: '#a88458', lw: 0.7 });
      if (x1 >= 50) break;
      x = x1 - 2.5;
    }
  }, { out: '#6a4836', lw: 0.9 });
}
const FLOWER_SETS = [
  [['#ffaecb', '#e886a8', 'cosmos'], ['#fff6e0', '#e8c890', 'daisy'], ['#ffd86a', '#d8a030', 'cup']],
  [['#a8c8f8', '#6a8ad0', 'bell'], ['#d8c0f4', '#a088d0', 'pom'], ['#fff0a0', '#d8c050', 'cosmos']],
];
export function flowerClumpPiece(set, i, shut) {
  return piece(`sgp:flowers:${set}:${i}:${shut}`, [-12, -32, 12, 2], (P) => {
    const r = rng(set * 37 + i * 11 + 3);
    const h0 = [22, 17, 25, 19, 23][i % 5] - shut * 1.5;
    for (const [dx, s] of [[-5, -1], [5, 1], [0, 1]]) P.add(curve([[dx * 0.4, 1], [dx - s * 2, -3], [dx + s * 3, -6], [dx + s * 2, -1]]), s < 0 ? LEAF[3] : LEAF[2], true, { lc: INK.leaf, lw: 0.6 });
    for (const [k, dx, hk] of [[0, -5, 0.75], [1, 0, 1], [2, 5, 0.85]]) {
      const [a, b, kind] = FLOWER_SETS[set][(i + k) % 3];
      const h = h0 * hk;
      const tx = dx * 1.15 + (r() - 0.5);
      const ty = -h + shut * 0.8;
      P.stroke(bend([dx * 0.4, 1], [dx * 0.6, -h * 0.5], [tx, ty], 5), LEAF[3], 1);
      P.detail(ell(tx - 2, ty + h * 0.45, 2, 0.9, 0.5), LEAF[2]);
      if (shut === 2) {
        const bud = curve([[tx, ty - 3.4], [tx + 1.8, ty - 0.6], [tx + 1.2, ty + 1.4], [tx - 1.2, ty + 1.4], [tx - 1.8, ty - 0.6]]);
        P.add(bud, b, true, { lc: mixHex(b, '#504060', 0.35), lw: 0.6 });
        P.detail(curve([[tx - 0.4, ty - 2.6], [tx + 0.6, ty - 0.8], [tx - 0.6, ty + 0.2]]), rgba(a, 0.9), { clip: bud });
        P.add(curve([[tx - 1.8, ty + 0.6], [tx + 1.8, ty + 0.6], [tx + 1, ty + 2.4], [tx - 1, ty + 2.4]]), LEAF[2], true, { lc: INK.leaf, lw: 0.5 });
        continue;
      }
      const half = shut === 1;
      if (kind === 'bell' || kind === 'cup') {
        // a cup or a bell, open to the sky (half shut: narrower)
        const w = half ? 2.2 : 3.4;
        const down = kind === 'bell' ? 1 : -1;
        const cup = curve([[tx - w, ty - 2 * down], [tx - w * 0.7, ty + 1.8 * down], [tx, ty + 2.6 * down], [tx + w * 0.7, ty + 1.8 * down], [tx + w, ty - 2 * down], [tx + w * 0.4, ty - 1 * down], [tx, ty - 1.8 * down], [tx - w * 0.4, ty - 1 * down]]);
        P.add(cup, a, true, { lc: b, lw: 0.6 });
        P.detail(ell(tx - w * 0.35, ty, w * 0.25, 1, 0), rgba('#ffffff', 0.6), { clip: cup });
        continue;
      }
      if (kind === 'pom') {
        const rr = half ? 2.2 : 3.2;
        const pom = new Path2D();
        for (let p = 0; p < 7; p++) pom.addPath(ell(tx + Math.cos(p * 0.9) * rr * 0.55, ty + Math.sin(p * 0.9) * rr * 0.5, rr * (0.5 + 0.1 * (p % 3)), rr * 0.5));
        P.add(pom, a, true, { lc: b, lw: 0.6 });
        P.detail(ell(tx - 1, ty - 1, rr * 0.35, rr * 0.25), rgba('#ffffff', 0.55));
        continue;
      }
      // petals round a heart: cosmos (five broad ones) or a daisy (seven thin ones); half shut, they fold up together
      const n = kind === 'daisy' ? 7 : 5;
      const len = half ? 2.4 : kind === 'daisy' ? 3.6 : 3.2;
      for (let p = 0; p < n; p++) {
        const an = half ? -Math.PI / 2 + (p - (n - 1) / 2) * 0.32 : (p / n) * TAU - Math.PI / 2 + i;
        const wd = kind === 'daisy' ? 0.9 : 1.6;
        const px = tx + Math.cos(an) * len;
        const py = ty + Math.sin(an) * len * 0.85;
        const nx = -Math.sin(an) * wd;
        const ny = Math.cos(an) * wd;
        P.add(curve([[tx + nx * 0.4, ty + ny * 0.4], [px + nx, py + ny], [px + Math.cos(an) * 1.2, py + Math.sin(an) * 1.2], [px - nx, py - ny], [tx - nx * 0.4, ty - ny * 0.4]]), p % 2 ? a : mixHex(a, b, 0.25), true, { lc: b, lw: 0.5 });
      }
      P.add(ell(tx, ty, half ? 1 : 1.3, half ? 1 : 1.2), kind === 'daisy' ? '#ffd86a' : '#fff0b0', true, { lc: '#d8a840', lw: 0.5 });
    }
  }, { out: INK.leaf, lw: 0.6 });
}

// ---------- the well ----------
// A round wall of soft pastel stones (no two alike), sky-blue water showing at its mouth with a cloud in it, two posts
// holding a winch log with its rope wound round, a crank on the right, and a little scalloped pink roof. Its bucket
// hangs from the winch at WELL_WINCH and is wound up while a Mochi turns the crank.
export const WELL_WINCH = -49;
export function wellPiece() {
  return piece('sgp:well', [-38, -84, 38, 6], (P) => {
    const r = rng(29);
    for (const x of [-24, 24]) P.add(soft([[x - 2.4, -64], [x + 2.4, -64], [x + 2.4, -20], [x - 2.4, -20]], 1.4), lin(x - 2.4, 0, x + 2.4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    // the winch: a log across the posts, the rope wound round its middle, the crank
    P.add(soft([[-27, -52], [27, -52], [27, -46], [-27, -46]], 3), lin(0, -52, 0, -46, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    P.add(soft([[-6, -53.5], [6, -53.5], [6, -44.5], [-6, -44.5]], 3), lin(0, -54, 0, -44, [[0, ROPE[0]], [1, ROPE[2]]]), true, { lc: INK.rope, lw: 0.8 });
    for (let x = -4.5; x < 5; x += 2.2) P.stroke([[x, -53], [x + 1.6, -45]], rgba(INK.rope, 0.6), 0.7);
    P.add(stalk([[27, -49], [31, -46], [31, -40]], 1.4, 1.2, 3), WOOD[3], true, { lc: INK.wood, lw: 0.8 });
    P.add(ell(31, -39, 2, 2), SAKURA[2], true, { lc: SAKURA[3], lw: 0.7 });
    // the roof: a pink pitched roof of round scalloped shingles, a ridge knob
    const roof = soft([[-34, -60], [0, -80], [34, -60], [30, -56], [0, -73], [-30, -56]], 3);
    P.add(roof, lin(0, -80, 0, -56, [[0, SAKURA[1]], [1, SAKURA[2]]]), true, { lc: SAKURA[3], lw: 1 });
    // (one row of scallops along each slope, between its ridge and its eave)
    for (let x = -27; x <= 27; x += 6) {
      const y = -80 + (Math.abs(x) / 34) * 20 + 5.6;
      P.stroke(bend([x - 3, y - 1], [x, y + 3], [x + 3, y - 1], 5), rgba(SAKURA[3], 0.55), 0.7, { clip: roof });
    }
    P.detail(curve([[-28, -59], [0, -77], [10, -71], [-22, -57]]), rgba('#ffffff', 0.35), { clip: roof });
    P.add(ell(0, -81, 3, 3), '#ffd86a', true, { lc: '#c89a40', lw: 0.8 });
    // the wall: round stones of every size and shade, mossed here and there
    const wall = soft([[-30, -24], [30, -24], [29, 6], [-29, 6]], 5);
    P.add(wall, '#bcb0c4', true, { lc: '#8e809a', lw: 1 });
    const stones = ['#eee2d8', '#e2d8ea', '#f2e0dc', '#dcdeea', '#e8dccc', '#f0e6ee'];
    for (let y = -21; y < 6; y += 7) {
      let x = -32 + r() * 4;
      while (x < 30) {
        const w = 6 + r() * 6;
        P.add(soft([[x + 0.7, y + 0.5], [x + w - 0.7, y + 0.5], [x + w - 0.7, y + 6], [x + 0.7, y + 6]], 2.6), stones[Math.floor(r() * stones.length)], true, { lc: '#9a8ca6', lw: 0.6, clip: wall });
        P.detail(ell(x + w * 0.4, y + 1.6, w * 0.25, 0.9), rgba('#ffffff', 0.75), { clip: wall });
        x += w;
      }
    }
    P.detail(rectP(12, -24, 22, 32), rgba('#6a5a80', 0.2), { clip: wall });
    for (const [mx, my, s] of [[-24, -2, 4], [18, 3, 5], [-6, 4, 3]]) P.detail(curve([[mx - s, my + 1], [mx - s * 0.4, my - 2], [mx + s * 0.6, my - 1.4], [mx + s, my + 1.6]]), '#9ed67a', { clip: wall });
    // the rim and the water in the mouth
    P.add(ell(0, -24, 32, 6), lin(0, -30, 0, -18, [[0, '#fbf6f2'], [1, '#d8cede']]), true, { lc: '#8e809a', lw: 1 });
    P.detail(ell(0, -24, 26, 3.8), lin(0, -28, 0, -20, [[0, WATER[3]], [1, WATER[1]]]));
    P.detail(curve([[-14, -24], [-10, -26.4], [-4, -26], [-1, -24.4], [-8, -23.2]]), rgba('#ffffff', 0.85));
  }, { out: '#8e809a', lw: 1 });
}
// The bucket, hung from its handle's top (0, 0).
export function bucketPiece() {
  return piece('sgp:bucket', [-8, -2, 8, 16], (P) => {
    P.stroke(bend([-5, 6], [0, -3], [5, 6], 6), '#a8a0a0', 0.9);
    const b = curve([[-6, 5], [6, 5], [5, 15], [-5, 15]]);
    P.add(b, lin(-6, 0, 6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.8 });
    P.stroke([[-6, 8], [6, 8]], ROPE[3], 1);
    P.stroke([[-5.5, 12.5], [5.5, 12.5]], ROPE[3], 1);
    P.add(ell(0, 5, 6, 1.6), WATER[2], true, { lc: INK.wood, lw: 0.7 });
  }, { out: INK.wood, lw: 0.8 });
}

// ---------- the lanterns ----------
// A round paper lantern hung from (0, 0): a wooden cap, the paper ribbed and lit from inside at dusk, its band in `c`,
// a tassel under it.
export function paperLanternPiece(c) {
  return piece(`sgp:lantern:${c}`, [-9, -1, 9, 26], (P) => {
    P.stroke([[0, 0], [0, 4]], WOOD[4], 0.9);
    P.add(soft([[-3.4, 3.4], [3.4, 3.4], [3.4, 6], [-3.4, 6]], 1), WOOD[3], true, { lc: INK.wood, lw: 0.7 });
    const paper = curve([[-3, 5.5], [3, 5.5], [7.4, 9], [8, 13], [6.6, 17.6], [3, 20.4], [-3, 20.4], [-6.6, 17.6], [-8, 13], [-7.4, 9]]);
    P.add(paper, lin(0, 5, 0, 21, [[0, '#fffaf0'], [1, '#ffe0b8']]), true, { lc: mixHex(c, '#906050', 0.45), lw: 0.8 });
    for (const k of [-0.55, 0.55]) P.stroke(bend([k * 3, 5.6], [k * 11, 13], [k * 3, 20.3], 6), rgba(mixHex(c, '#906050', 0.4), 0.45), 0.6, { clip: paper });
    P.detail(rectP(-9, 11.4, 18, 3.4), c, { clip: paper });
    P.detail(ell(-3, 9.6, 1.8, 2.6, 0.3), rgba('#ffffff', 0.75), { clip: paper });
    P.add(soft([[-3, 19.8], [3, 19.8], [3, 22], [-3, 22]], 0.8), WOOD[3], true, { lc: INK.wood, lw: 0.6 });
    P.add(poly(ribbon([[0, 22], [0.3, 25]], (u) => 1.1 - u * 0.3, { n: 2 })), c, true, { lc: mixHex(c, '#906050', 0.45), lw: 0.5 });
  }, { out: '#b89070', lw: 0.8 });
}
export const LANTERN_TOP = 15; // how far down a lantern's light is, from where it hangs
// The garden lantern's post: a wooden shepherd's crook, the lantern hung from its tip at LAMP_HOOK.
export const LAMP_HOOK = [8.5, -46];
export function lampPostPiece() {
  return piece('sgp:lamppost', [-6, -56, 13, 6], (P) => {
    const crook = bend([0, 6], [0, -30], [0, -44], 4).concat(bend([0, -45], [1, -53], [5.4, -52.6], 5).slice(1), bend([5.4, -52.6], [9, -52], [8.6, -47], 4).slice(1));
    P.add(poly(ribbon(crook, (u) => 2.2 - u * 0.9, { n: 3 })), lin(-2, 0, 2, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    P.add(ell(8.5, -46.4, 1.4, 1.4), ROPE[2], true, { lc: INK.rope, lw: 0.6 });
    P.stroke([[-2.4, -14], [2.4, -13]], ROPE[2], 1.8);
    P.add(curve([[2, -13.6], [6, -15], [5.6, -11], [2, -12.8]]), SAKURA[2], true, { lc: SAKURA[3], lw: 0.6 });
  }, { out: INK.wood, lw: 0.9 });
}
// A pole of the lantern string, `h` tall, a round knob on top and the string's ring under it.
export function stringPolePiece(h) {
  return piece(`sgp:stringpole:back:${h}`, [-6, -h - 10, 6, 6], (P) => {
    P.add(soft([[-2.2, -h - 2], [2.2, -h - 2], [2.4, 6], [-2.4, 6]], 1.2), lin(-2.4, 0, 2.4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    P.add(ell(0, -h - 4.5, 3.6, 3.4), '#ffd86a', true, { lc: '#c89a40', lw: 0.8 });
    P.detail(ell(-1.2, -h - 5.6, 1.3, 1), rgba('#ffffff', 0.8));
    P.stroke([[-3, -h + 1], [3, -h + 2]], ROPE[2], 2);
  }, { out: INK.wood, lw: 0.9 });
}

// ---------- the see-saw ----------
// A chunky round stand of mint-painted wood with a gold pin (`pivot` tall), and the board rocking on the pin: a long soft
// plank painted sakura and cream, a cloud cushion and a round-knobbed handle at each end (`half` from the pin).
export function seesawStandPiece(pivot) {
  return piece(`sgp:seesawstand:${pivot}`, [-14, -pivot - 6, 14, 6], (P) => {
    const st = soft([[-11, 6], [-4, -pivot + 1], [4, -pivot + 1], [11, 6]], 3);
    P.add(st, lin(-11, 0, 11, 0, [[0, '#c8f0dc'], [0.5, '#a8e0c4'], [1, '#78c0a0']]), true, { lc: '#5aa084', lw: 1 });
    P.detail(ell(-3, -2, 2.4, 1.6), rgba('#ffffff', 0.5), { clip: st });
    P.add(ell(0, -pivot, 3.4, 3.4), '#ffd86a', true, { lc: '#c89a40', lw: 0.8 });
    P.detail(ell(-1, -pivot - 1, 1.2, 1), rgba('#ffffff', 0.85));
  }, { out: '#5aa084', lw: 1 });
}
export function seesawBoardPiece(half) {
  const L = half + 5;
  return piece(`sgp:seesawboard:${half}`, [-L - 4, -14, L + 4, 6], (P) => {
    const board = soft([[-L, -2.6], [L, -2.6], [L, 2.4], [-L, 2.4]], 2.4);
    P.add(board, '#fff4ea', true, { lc: '#c88aa0', lw: 1 });
    for (let k = 0; k < 4; k++) {
      const x = -L + 6 + k * ((L * 2 - 12) / 3);
      P.detail(curve([[x - 4, -3], [x + 1, -3], [x + 5, 3], [x, 3]]), SAKURA[2], { clip: board });
    }
    P.stroke([[-L + 2, -1.6], [L - 2, -1.6]], rgba('#ffffff', 0.7), 0.8);
    for (const s of [-1, 1]) {
      // the handle: a short post with a round knob, just inboard of the cushion
      const hx = s * (half - 8);
      P.add(soft([[hx - 1.2, -11], [hx + 1.2, -11], [hx + 1.2, -2], [hx - 1.2, -2]], 0.8), WOOD[2], true, { lc: INK.wood, lw: 0.7 });
      P.add(ell(hx, -11.5, 2.2, 2), '#ffd86a', true, { lc: '#c89a40', lw: 0.7 });
      // the cushion: a little cloud on the end
      const cx = s * half;
      const cush = new Path2D();
      for (const [dx, dy, rx, ry] of [[-3.4, -2.4, 3.6, 2], [1, -3.2, 4, 2.6], [4.4, -2.2, 3, 1.8]]) cush.addPath(ell(cx + dx, dy, rx, ry));
      P.add(cush, lin(0, -8, 0, -1, [[0, CLOUD[0]], [1, CLOUD[3]]]), true, { lc: INK.cloud, lw: 0.8 });
    }
  }, { out: '#c88aa0', lw: 1 });
}

// ---------- the fruit trees ----------
// A young fruit tree, leaning a little: a smooth tapering trunk on two flared roots, two boughs, and a crown of soft leaf
// masses with its fruit hung among them (and blossom on the peach and plum). The leaf masses sit where the festival's
// blossom (render/garden-festival.js) expects them: FRUIT_CLUMPS.
const FRUITS = [
  { lean: -3, h: 118, leaf: ['#e4f8c8', '#a8dc84', '#6aa85a'], fruit: ['#ffc8a0', '#ff9a7a', '#d8705a'], blossom: SAKURA[1] },
  { lean: 4, h: 128, leaf: ['#dcf4c0', '#9cd47a', '#64a052'], fruit: ['#ffb070', '#ff8a3a', '#c8602a'], blossom: null },
  { lean: -5, h: 112, leaf: ['#e0f4d0', '#9ed090', '#5e9a64'], fruit: ['#d8a0e0', '#b06ab8', '#80487e'], blossom: '#ffffff' },
  { lean: 3, h: 124, leaf: ['#e8f8c4', '#a4d478', '#68a250'], fruit: ['#ffe48a', '#ffc84a', '#c89a30'], blossom: null },
];
export function fruitClumps(v) {
  const f = FRUITS[v % 4];
  const t = -f.h + 5;
  const out = [[f.lean, t + 26, 40, 26], [f.lean - 24, t + 40, 24, 18], [f.lean + 26, t + 38, 26, 19]];
  if (v % 2) out.push([f.lean + 2, t + 8, 24, 16]);
  return out;
}
export function fruitTreePiece(v) {
  return piece(`sgp:fruittree:${v}`, [-62, -152, 62, 12], (P) => {
    const f = FRUITS[v % 4];
    const r = rng(v * 13 + 5);
    const t = -f.h + 5;
    const bark = (x0, x1) => lin(x0, 0, x1, 0, [[0, WOOD[1]], [0.45, WOOD[2]], [1, WOOD[3]]]);
    for (const s of [-1, 1]) P.add(stalk(bend([0, -6], [s * 6, 0], [s * 13, 4], 4), 4.2, 1.6, 3), bark(-14, 14), true, { lc: INK.wood, lw: 0.9 });
    const trunk = [[0, 6], [-0.5, -24], [f.lean * 0.5, -48], [f.lean, t + 40]];
    P.add(stalk(trunk, 6.2, 3.2, 6), bark(-6, 6), true, { lc: INK.wood, lw: 1 });
    P.add(stalk(bend([f.lean * 0.6, t + 58], [f.lean * 0.6 - 10, t + 52], [f.lean * 0.6 - 22, t + 42], 4), 2.4, 1.2, 3), bark(-20, 0), true, { lc: INK.wood, lw: 0.8 });
    P.add(stalk(bend([f.lean * 0.8, t + 52], [f.lean + 10, t + 46], [f.lean + 20, t + 36], 4), 2.2, 1.1, 3), bark(0, 20), true, { lc: INK.wood, lw: 0.8 });
    P.stroke(bend([-1.6, 4], [-2, -20], [f.lean * 0.5 - 1.6, -44], 6), rgba('#ffffff', 0.4), 1);
    const clumps = fruitClumps(v);
    const order = [1, 2, ...(clumps[3] ? [3] : []), 0];
    for (const i of order) {
      const [cx, cy, rx, ry] = clumps[i];
      leafMass(P, cx, cy, rx, ry, v * 7 + i * 2.3, i === 0 || i === 3 ? f.leaf : [f.leaf[1], mixHex(f.leaf[1], f.leaf[2], 0.4), f.leaf[2]], INK.leaf);
      // (the front mass's lower edge drawn over the ones behind, so the crown reads in layers)
      if (i === 0) P.stroke(Array.from({ length: 13 }, (_, k) => { const a = 0.55 + (k / 12) * 2.05; return [cx + Math.cos(a) * rx * 0.97, cy + Math.sin(a) * ry * 0.97]; }), rgba(INK.leaf, 0.55), 0.9);
    }
    // the fruit, hung among the leaves, each its own size; a leaf on a few, blossom here and there
    for (let i = 0; i < 9; i++) {
      const [cx, cy, rx, ry] = clumps[i % clumps.length];
      const fx = cx + (r() - 0.5) * rx * 1.35;
      const fy = cy + (r() - 0.25) * ry * 0.85;
      const s = 2.6 + r() * 1.2;
      const fr = ell(fx, fy, s, s * 1.06);
      P.add(fr, lin(fx - s, fy - s, fx + s, fy + s, [[0, f.fruit[0]], [0.6, f.fruit[1]], [1, f.fruit[2]]]), true, { lc: mixHex(f.fruit[2], '#604040', 0.3), lw: 0.7 });
      P.detail(ell(fx - s * 0.35, fy - s * 0.4, s * 0.32, s * 0.24), rgba('#ffffff', 0.8));
      if (i % 3 === 0) P.add(ell(fx + 1.6, fy - s - 0.8, 1.8, 0.9, -0.5), f.leaf[1], true, { lc: INK.leaf, lw: 0.5 });
      if (f.blossom && i % 3 === 1) {
        const bx = fx + 4;
        const by = fy - 6;
        for (let p = 0; p < 5; p++) P.add(ell(bx + Math.cos(p * 1.26) * 1.4, by + Math.sin(p * 1.26) * 1.3, 1.2, 1, p * 1.26), f.blossom, true, { lc: rgba(SAKURA[3], 0.7), lw: 0.4 });
        P.detail(ell(bx, by, 0.6, 0.6), '#ffd86a');
      }
    }
  }, { out: INK.leaf, lw: 1 });
}

// ---------- the toy box ----------
// A sky-blue toy chest with cloud panels, its lid propped open behind: a ball, a block and a little drum peeking out. The
// pinwheel stands in it at TOY_PIN (the island's own pinwheel, spun by the breeze).
export const TOY_PIN = [16, -46];
export function toyBoxPiece() {
  return piece('sgp:toybox', [-32, -36, 32, 6], (P) => {
    // the lid, propped open behind: its inside showing, a wooden rim round it
    const lid = soft([[-23, -19], [23, -19], [25, -38], [-21, -38]], 3);
    P.add(lid, lin(0, -38, 0, -19, [[0, '#6a9ad0'], [1, '#4a78b0']]), true, { lc: '#3a6098', lw: 1 });
    P.detail(soft([[-19, -22], [20, -22], [21.6, -35], [-17.4, -35]], 2.4), lin(0, -35, 0, -22, [[0, '#88b4e0'], [1, '#6a98cc']]));
    P.stroke([[-20, -36.4], [23, -36.4]], rgba('#ffffff', 0.45), 0.8);
    // what's inside, heaped up over the rim: a striped ball, a block with a heart, a little drum, a bunny's ears
    for (const s of [-1, 1]) P.add(curve([[-16 + s * 2.2, -20], [-16 + s * 3.4, -30], [-16 + s * 2.4, -33], [-16 + s * 1, -30], [-16 + s * 0.6, -20]]), '#fff8f4', true, { lc: '#c8a0b0', lw: 0.8 });
    P.detail(ell(-17.6, -27, 0.6, 2.4), '#ffc8d8');
    P.detail(ell(-14.4, -27, 0.6, 2.4), '#ffc8d8');
    const blk = P.add(soft([[-11, -29], [-1, -29], [-1, -19], [-11, -19]], 2), lin(0, -29, 0, -19, [[0, '#fff0a0'], [1, '#ffcf5a']]), true, { lc: '#c89a40', lw: 0.9 });
    P.detail(curve([[-6, -21.4], [-9, -24.6], [-7.6, -26.6], [-6, -25.4], [-4.4, -26.6], [-3, -24.6]]), '#ff8aae', { clip: blk });
    const ball = ell(9, -26, 7, 7);
    P.add(ball, '#fffaf2', true, { lc: '#c890a8', lw: 0.9 });
    P.detail(curve([[2, -27], [6, -33], [11, -33], [8, -26], [4, -21]]), '#ff9ab8', { clip: ball });
    P.detail(curve([[12, -32.6], [16, -28], [15, -22], [11, -24], [10, -29]]), '#a8dcf8', { clip: ball });
    P.detail(ell(6.6, -29.6, 2, 1.3, -0.5), rgba('#ffffff', 0.9), { clip: ball });
    P.add(ell(0, -19, 8, 3.4), '#ffb0c4', true, { lc: '#d0607e', lw: 0.8 });
    P.detail(ell(0, -20.2, 6.2, 1.6), '#fff0f4');
    // the chest
    const box = soft([[-24, -20], [24, -20], [23, 6], [-23, 6]], 3);
    P.add(box, lin(0, -20, 0, 6, [[0, '#d4ecfc'], [1, '#98c8ec']]), true, { lc: '#5a8ab8', lw: 1 });
    for (const [x, y, s] of [[-12, -8, 1], [10, -4, 0.8]]) {
      const c = new Path2D();
      for (const [dx, dy, rx, ry] of [[-4, 0, 4, 3], [0.6, -2, 5, 4], [5, 0.4, 3.6, 2.8]]) c.addPath(ell(x + dx * s, y + dy * s, rx * s, ry * s));
      P.detail(c, rgba('#ffffff', 0.9), { clip: box });
    }
    P.add(soft([[-26, -22], [26, -22], [26, -17], [-26, -17]], 2), WOOD[2], true, { lc: INK.wood, lw: 0.9 });
    P.stroke([[-24, -20.8], [24, -20.8]], rgba('#ffffff', 0.6), 0.8);
    P.detail(rectP(12, -17, 14, 24), rgba('#3a5a8a', 0.12), { clip: box });
    P.add(soft([[-3, -14], [3, -14], [3, -9], [-3, -9]], 1.4), '#ffd86a', true, { lc: '#c89a40', lw: 0.8 });
  }, { out: '#5a8ab8', lw: 1 });
}

// ---------- the big old tree ----------
// The garden's great tree: a fat soft trunk flaring into roots, a little round door in its hollow, a long bough out to
// the right that the swing hangs from (its ropes tied at SWING_TIE), one up to the left with a lantern on it (BIG_LAMP),
// and a domed crown of soft leaf masses, lit along its top. (Its leaf masses sit where the festival's blossom does.)
export const SWING_TIE = [80, -126];
export const BIG_LAMP = [-52, -132];
export const BIG_CLUMPS = [
  [-70, -144, 30, 21], [-34, -132, 28, 19], [38, -136, 30, 20], [76, -140, 28, 19],
  [-52, -170, 34, 23], [-2, -146, 34, 22], [52, -168, 33, 22],
  [-22, -186, 36, 24], [22, -188, 34, 23], [0, -208, 30, 20],
];
export function bigTreePiece() {
  return piece('sgp:bigtree', [-108, -232, 112, 30], (P) => {
    const bark = (x0, x1) => lin(x0, 0, x1, 0, [[0, WOOD[1]], [0.4, WOOD[2]], [1, WOOD[3]]]);
    // the roots, flaring out into the grass
    for (const [pts, w] of [[[[-12, -20], [-24, -4], [-38, 5]], 16], [[[12, -20], [24, -4], [38, 5]], 16], [[[-4, -10], [-10, -1], [-16, 6]], 10], [[[6, -10], [13, -1], [19, 6]], 9]]) {
      P.add(stalk(bend(pts[0], pts[1], pts[2], 5), w, 5, 3), bark(-40, 40), true, { lc: INK.wood, lw: 1 });
    }
    // the trunk: wide and sturdy at its foot, narrowing as it goes up, a slow lean
    const trunk = [[-2, 8], [-3, -30], [-1, -66], [2, -100], [-1, -120]];
    const tk = P.add(stalk(trunk, 40, 20, 8), bark(-20, 20), true, { lc: INK.wood, lw: 1.1 });
    P.detail(poly(ribbon(bend([-12, 6], [-13, -50], [-6, -112], 8), (u) => 6 - u * 3, { n: 4 })), rgba('#ffffff', 0.3), { clip: tk });
    P.detail(poly(ribbon(bend([14, 6], [15, -50], [8, -112], 8), (u) => 9 - u * 4, { n: 4 })), rgba('#8a5a3a', 0.22), { clip: tk });
    for (const [x, y0, y1] of [[4, -4, -30], [9, -52, -86], [-9, -64, -94], [12, -10, -24], [-14, -8, -20]]) P.stroke(bend([x, y0], [x + 1.5, (y0 + y1) / 2], [x + 0.5, y1], 5), rgba(INK.wood, 0.45), 0.9, { clip: tk });
    // the hollow, and the little round door in it with its step
    P.add(ell(-4, -38, 8.6, 11), lin(0, -50, 0, -27, [[0, WOOD[3]], [1, WOOD[4]]]), true, { lc: INK.wood, lw: 0.9 });
    const door = curve([[-10, -28], [-10, -40], [-7.4, -45.6], [-4, -47], [-0.6, -45.6], [2, -40], [2, -28]]);
    P.add(door, lin(-10, 0, 2, 0, [[0, '#ffc8d8'], [1, '#f0a0b8']]), true, { lc: '#c87890', lw: 0.8 });
    P.stroke([[-4, -46], [-4, -28.5]], rgba('#c87890', 0.6), 0.7, { clip: door });
    P.detail(ell(-4, -40, 2, 2), rgba('#ffffff', 0.8), { clip: door });
    P.add(ell(-0.4, -34, 1, 1), '#ffd86a', true, { lc: '#c89a40', lw: 0.5 });
    P.add(soft([[-11, -28.6], [3, -28.6], [3, -26], [-11, -26]], 1.2), CLOUD[2], true, { lc: '#a0a0b8', lw: 0.7 });
    // the crown, back masses first, the lit top last
    const deep = ['#c8eda0', '#8cc86a', '#5a9650'];
    const mid = ['#dcf4b8', '#a2d67e', '#68a858'];
    const top = ['#f0fcd8', '#bce698', '#7ab864'];
    BIG_CLUMPS.forEach(([cx, cy, rx, ry], i) => leafMass(P, cx, cy, rx, ry, 11 + i * 3.1, i < 4 ? deep : i < 7 ? mid : top, INK.leaf, { lw: 1.1 }));
    // the boughs, coming out below the leaves: the swing's to the right, the lantern's to the left
    P.add(stalk([[4, -106], [30, -121], [62, -130], [102, -128]], 12, 4.6, 8), lin(0, -136, 0, -104, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
    P.stroke([[8, -113], [36, -125], [64, -132], [98, -130.6]], rgba('#ffffff', 0.45), 1);
    P.add(stalk([[-6, -108], [-26, -127], [-50, -140], [-70, -146]], 10, 3.6, 8), lin(0, -150, 0, -106, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 1 });
    // (the trunk's top laid back over where the boughs leave it, so they grow out of it rather than sit on it)
    P.add(stalk([[-0.6, -90], [2, -100], [-1, -120]], 24.6, 20, 4), bark(-20, 20), true, { lc: INK.wood, lw: 1.1 });
    P.stroke(bend([9, -92], [10, -104], [8, -114], 4), rgba(INK.wood, 0.45), 0.9);
    // a few leaves along the boughs, and the rope knots where the swing is tied
    for (const [x, y, s] of [[94, -132, 5], [46, -132, 4], [-62, -149, 4.6], [-36, -138, 3.6]]) leafMass(P, x, y, s * 1.6, s, x, mid, INK.leaf, { lw: 0.7 });
    for (const dx of [-10, 10]) {
      const x = SWING_TIE[0] + dx;
      const y = SWING_TIE[1] + (dx < 0 ? -2.5 : -2);
      P.add(soft([[x - 2.4, y - 3], [x + 2.4, y - 3], [x + 2.4, y + 3], [x - 2.4, y + 3]], 1.6), ROPE[1], true, { lc: INK.rope, lw: 0.7 });
    }
    P.stroke([[-52, -141], [-52, -132]], WOOD[4], 0.9);
  }, { out: INK.wood, lw: 1 });
}
// The swing's seat, hung from its ropes' bottom (0, 0): a cushioned plank.
export function swingSeatPiece() {
  return piece('sgp:swingseat', [-17, -6, 17, 6], (P) => {
    P.add(soft([[-15, -1], [15, -1], [15, 4], [-15, 4]], 2), lin(0, -1, 0, 4, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    P.add(soft([[-9, -4], [9, -4], [9, 0], [-9, 0]], 2), SAKURA[1], true, { lc: SAKURA[3], lw: 0.8 });
    P.detail(ell(-3, -3, 4, 0.8), rgba('#ffffff', 0.8));
  }, { out: INK.wood, lw: 0.9 });
}

// ---------- the slide ----------
// A wooden ladder up the back to a little deck, a sky-blue chute with cream rails curving down to a cloud cushion at its
// foot, a leg under its middle and a flag on the deck. (A Mochi climbs at x - 37, sits on the deck at -50 and whooshes
// down from (-24, -43) to (42, -2): world/garden-life.js ridePath.)
export function slidePiece() {
  return piece('sgp:slide', [-50, -68, 58, 6], (P) => {
    // the leg under the chute and the ladder's rails and rounded rungs
    P.add(soft([[6, -26], [10, -26], [10, 6], [6, 6]], 1.4), lin(6, 0, 10, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    for (const x of [-44, -30]) P.add(soft([[x - 1.8, -52], [x + 1.8, -52], [x + 1.8, 6], [x - 1.8, 6]], 1.2), lin(x - 2, 0, x + 2, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    for (let k = 0; k < 6; k++) P.add(soft([[-44, -44 + k * 8], [-30, -44 + k * 8], [-30, -41.6 + k * 8], [-44, -41.6 + k * 8]], 1.2), WOOD[2], true, { lc: INK.wood, lw: 0.7 });
    // the chute: down from the deck, easing out flat at the foot
    const line = [[-30, -50.5], [-24, -47], [0, -32], [24, -16], [38, -8], [48, -5]];
    const chute = poly(ribbon(line, () => 3.6, { n: 6, caps: false }));
    P.add(chute, lin(0, -47, 0, -4, [[0, WATER[1]], [1, WATER[3]]]), true, { lc: '#5a9cc4', lw: 1 });
    P.add(poly(ribbon(line.map(([x, y]) => [x, y - 3.4]), () => 1.1, { n: 6 })), '#fff6ea', true, { lc: '#b8988a', lw: 0.7 });
    P.stroke(line.map(([x, y]) => [x, y - 1.6]), rgba('#ffffff', 0.7), 0.9);
    // the cloud cushion it lands you in
    const cush = new Path2D();
    for (const [x, y, rx, ry] of [[44, 0, 7, 5], [51, -2, 6, 5.4], [56, 1.4, 4.4, 3.8]]) cush.addPath(ell(x, y, rx, ry));
    P.add(cush, lin(0, -8, 0, 5, [[0, CLOUD[0]], [1, CLOUD[3]]]), true, { lc: INK.cloud, lw: 0.9 });
    P.detail(ell(47, -3, 3.4, 1.2), rgba('#ffffff', 0.9));
    // the deck and its flag
    P.add(soft([[-47, -54], [-20, -54], [-20, -48], [-47, -48]], 2), lin(0, -54, 0, -48, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lc: INK.wood, lw: 0.9 });
    P.add(soft([[-46, -66], [-44.4, -66], [-44.4, -53], [-46, -53]], 0.8), WOOD[3], true, { lc: INK.wood, lw: 0.6 });
    P.add(curve([[-44.6, -66], [-35, -63], [-44.6, -59]]), '#ffd86a', true, { lc: '#c89a40', lw: 0.8 });
  }, { out: INK.wood, lw: 0.9 });
}

// ---------- the bouncy mushroom ----------
// A fat cream stem with a sleepy smile, and its cap drawn on its own so it can give under a Mochi: a lilac dome spotted
// with little white clouds, its gills showing under the rim. (The cap's top is 36 over the ground: the Mochi land there.)
export const MUSH_CAP = -17;
export function mushStemPiece() {
  return piece('sgp:mushstem', [-14, -24, 14, 6], (P) => {
    const st = curve([[-8, 6], [-7.4, -10], [-6, -20], [6, -20], [7.4, -10], [8, 6], [10, 6], [-10, 6]]);
    P.add(st, lin(-9, 0, 9, 0, [[0, '#fffcf6'], [0.6, '#fff0dc'], [1, '#f0d8bc']]), true, { lc: '#c8a890', lw: 1 });
    P.stroke(bend([-3.4, -9.6], [-2.4, -8.6], [-1.4, -9.6], 3), '#8a6060', 0.8);
    P.stroke(bend([1.4, -9.6], [2.4, -8.6], [3.4, -9.6], 3), '#8a6060', 0.8);
    P.stroke(bend([-1.2, -6.4], [0, -5.4], [1.2, -6.4], 3), '#c06a70', 0.8);
    P.detail(ell(-5, -7, 1.8, 1), rgba('#ffa0b4', 0.7));
    P.detail(ell(5, -7, 1.8, 1), rgba('#ffa0b4', 0.7));
  }, { out: '#c8a890', lw: 1 });
}
export function mushCapPiece() {
  return piece('sgp:mushcap', [-32, -22, 32, 4], (P) => {
    P.add(curve([[-24, -1], [24, -1], [20, 2.6], [-20, 2.6]]), '#f8e4ec', true, { lc: '#c08aa8', lw: 0.8 });
    for (let x = -18; x <= 18; x += 4.5) P.stroke([[x * 0.9, 1.6], [x, -0.6]], rgba('#c08aa8', 0.5), 0.6);
    const cap = curve([[-30, 0], [-27, -12], [-14, -20], [0, -21], [14, -20], [27, -12], [30, 0], [0, 1.4]]);
    P.add(cap, lin(-20, -21, 16, 2, [[0, '#f0dcff'], [0.5, '#d8b8f4'], [1, '#b090dc']]), true, { lc: '#8a6ab8', lw: 1.1 });
    const r = rng(17);
    for (const [x, y, s] of [[-16, -9, 1], [3, -14, 1.25], [18, -8, 0.9], [-5, -5, 0.7], [12, -3, 0.6]]) {
      const c = new Path2D();
      for (const [dx, dy, rx, ry] of [[-3, 0.5, 3, 2.2], [0.5, -1, 3.6, 2.8], [3.6, 0.6, 2.6, 2]]) c.addPath(ell(x + dx * s, y + dy * s, rx * s * (0.9 + r() * 0.2), ry * s));
      P.detail(c, '#ffffff', { clip: cap });
    }
    P.detail(curve([[-24, -10], [-14, -18], [-4, -19], [-16, -13]]), rgba('#ffffff', 0.45), { clip: cap });
  }, { out: '#8a6ab8', lw: 1.1 });
}

// ---------- the picket fence ----------
// A bay of it (FENCE_BAY wide, from its middle): round-topped cream pickets of slightly different heights on two rails, a
// post with a round cap at its left end, and on some bays (v 1, 2) a morning glory climbing it, sky-blue and pink trumpets.
export const FENCE_BAY = 48;
export function fenceBayPiece(v) {
  return piece(`sgp:fence:back:${v}`, [-26, -34, 26, 6], (P) => {
    const r = rng(v * 7 + 2);
    const wood = lin(0, -30, 0, 6, [[0, '#fffaf2'], [1, '#ecdcc8']]);
    for (const y of [-17, -7]) P.add(soft([[-24, y], [24, y], [24, y + 3], [-24, y + 3]], 1.2), '#f0e2d0', true, { lc: '#c0a890', lw: 0.8 });
    for (let i = 0; i < 5; i++) {
      const x = -18 + i * 8.6;
      const h = 23 + r() * 3;
      P.add(curve([[x - 2.6, 6], [x - 2.6, -h + 2], [x, -h - 1], [x + 2.6, -h + 2], [x + 2.6, 6]]), wood, true, { lc: '#c0a890', lw: 0.8 });
      P.stroke([[x + 1.4, -h + 2], [x + 1.4, 4]], rgba('#d8c4ac', 0.6), 0.8);
    }
    P.add(soft([[-26, -26], [-22, -26], [-22, 6], [-26, 6]], 1.2), wood, true, { lc: '#c0a890', lw: 0.8 });
    P.add(ell(-24, -27.5, 3, 2.8), '#fffaf2', true, { lc: '#c0a890', lw: 0.8 });
    if (!v) return;
    const s = v === 1 ? -1 : 1;
    const vine = bend([s * -20, 4], [s * 4, -6], [s * 18, -20], 10);
    P.stroke(vine, '#6aa25c', 1);
    vine.forEach(([x, y], i) => {
      if (i % 2) {
        const z = 2.4 + r() * 1.4;
        P.add(curve([[x, y + z * 0.8], [x - z, y], [x - z * 0.5, y - z * 0.7], [x, y - z * 0.3], [x + z * 0.5, y - z * 0.7], [x + z, y]]), r() < 0.5 ? LEAF[2] : LEAF[3], true, { lc: INK.leaf, lw: 0.6 });
      } else if (i > 1) {
        const c = i % 4 ? ['#b4dcff', '#6a9ad8'] : ['#ffc8dc', '#d87a9a'];
        const tr = curve([[x, y + 2], [x - 3.2, y - 2.4], [x, y - 3.2], [x + 3.2, y - 2.4]]);
        P.add(tr, c[0], true, { lc: c[1], lw: 0.6 });
        P.detail(ell(x, y - 2, 1, 0.8), '#fff6ea');
      }
    });
  }, { out: '#c0a890', lw: 0.8 });
}
export function fenceEndPiece() {
  return piece('sgp:fenceend:back', [-4, -32, 4, 6], (P) => {
    P.add(soft([[-2, -26], [2, -26], [2, 6], [-2, 6]], 1.2), lin(0, -30, 0, 6, [[0, '#fffaf2'], [1, '#ecdcc8']]), true, { lc: '#c0a890', lw: 0.8 });
    P.add(ell(0, -27.5, 3, 2.8), '#fffaf2', true, { lc: '#c0a890', lw: 0.8 });
  }, { out: '#c0a890', lw: 0.8 });
}
