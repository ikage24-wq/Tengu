// The fishing spots' own little things, painted (2026-12-16, with the rest of what every map shares): the sign that says you
// can fish here, a fish cut out of a board and hung from a bent post; the grass at its foot (by plain water); the lily pad on a pond.
// Drawn by fishing.js, each from its foot (or its middle) at (0, 0).
import { piece, drawPiece, drawPlanted, cr, poly, ell, lin, rad, rgba, ribbon, OWN } from './bossart/kit.js';

const WOOD = ['#ffe6bc', '#e8b884', '#c48a62'];
// [light, body, shade] of the fish on the board, and what it's for
const FISH = { water: ['#c4ecfa', '#84c8ee', '#5c9cd0'], ice: ['#f0faff', '#b8dcf4', '#88b0dc'], sky: ['#ece0ff', '#bea8f0', '#9080cc'] };

export const POST = { hook: [3, -33] }; // where the fish hangs from
const post = (kind) => piece(`fishing:post:${kind}`, [-14, -44, 16, 6], (P) => {
  // one bent branch, its tip curling over
  P.add(poly(ribbon(cr([[-7, 5], [-7.6, -18], [-6, -33], [1, -38], [8, -35]], false, 8), (u) => 5.6 - 2.6 * u, { n: 1 })), lin(-10, 0, -3, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6 });
  P.stroke([[-8.4, -4], [-8.8, -18]], rgba('#fff8e4', 0.7), 1.3);
  if (kind === 'ice') P.add(poly(cr([[-9, -33], [-5, -39], [2, -42], [9, -38], [7, -35.6], [1, -37], [-5, -33]], true, 6)), '#ffffff', true, { lw: 1.2 });
}, { out: OWN, lw: 1.6 });
const board = (kind) => piece(`fishing:fish:${kind}`, [-16, -4, 16, 18], (P) => {
  const C = FISH[kind] ?? FISH.water;
  P.stroke([[0, -1], [0, 4]], '#c8a078', 1.5);
  const b = P.add(poly(cr([[-13, 10], [-8, 4.4], [0, 2.6], [6, 5.4], [8.4, 8], [14, 3.4], [13, 9.6], [14.4, 15], [8.4, 11.6], [5, 14.4], [-2, 16], [-9, 14.4]], true, 6)), lin(0, 2, 0, 16, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw: 1.7 });
  P.detail(poly(cr([[-13, 10], [-8, 4.4], [-5, 4], [-4, 9], [-6, 14.6], [-9, 14.4]], true, 5)), rgba('#ffffff', 0.4), { clip: b });
  for (const x of [0, 4]) P.stroke(cr([[x, 6], [x + 2, 9.4], [x, 12.8]], false, 4), rgba('#ffffff', 0.6), 1.3, { clip: b });
  P.detail(ell(-8.4, 8.8, 1.5, 1.6), '#54506c');
  P.detail(ell(-8.9, 8.2, 0.5, 0.5), '#ffffff');
  if (kind === 'sky') {
    const s = [];
    for (let k = 0; k < 10; k++) s.push([2 + Math.sin(k * 0.628) * (k % 2 ? 1.6 : 3.6), 9.4 - Math.cos(k * 0.628) * (k % 2 ? 1.6 : 3.6)]);
    P.detail(poly(s), '#fff4a8');
  }
}, { out: OWN, lw: 1.7 });
const reeds = () => piece('fishing:reeds', [-12, -20, 12, 5], (P) => {
  for (const [x, h, l] of [[-4, 11, -4], [4, 12, 5], [0, 15, 1]]) P.add(poly(ribbon(cr([[x * 0.6, 3], [x + l * 0.3, -h * 0.5], [x + l, -h]], false, 5), (u) => 3 * (1 - u) + 0.6, { n: 1 })), lin(0, -h, 0, 0, [[0, '#c4ec98'], [1, '#6cb48c']]), true, { lw: 1.1 });
}, { out: OWN, lw: 1.2 });
const pad = () => piece('fishing:pad', [-13, -7, 13, 6], (P) => {
  const b = P.add(poly(cr([[0, 0.6], [9, -2.6], [10, 1.4], [4, 4], [-5, 4], [-10.6, 0.8], [-7, -2.8], [1, -3.6], [5, -3]], true, 5)), lin(0, -4, 0, 4, [[0, '#c8f0a0'], [1, '#78c494']]), true, { lw: 1.3 });
  for (const a of [[-8, 1], [-3, 3.4], [-4, -2.6]]) P.stroke([[0, 0.4], a], rgba('#f4ffd8', 0.7), 0.9, { clip: b });
  for (const [x, y, c] of [[-5, -2.4, '#ffd0e0'], [-1.8, -2.6, '#ffd0e0'], [-3.4, -4, '#fff0f6']]) P.detail(ell(x, y, 2.2, 1.7), c);
  P.detail(ell(-3.4, -2.8, 1, 0.8), '#ffe49c');
}, { out: OWN, lw: 1.2 });

const put = (ctx, pc, x, y, r = 0) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
};
// the sign, standing on (x, y): the fish on it turns a little on its string
export function drawFishSign(ctx, kind, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  drawPlanted(ctx, post(kind), 1);
  ctx.restore();
  put(ctx, board(kind), x + 8 - 1, y - 35, Math.sin(time * 1.3 + x * 0.01) * 0.09);
}
export function drawFishReeds(ctx, x, y, lean) {
  put(ctx, reeds(), x, y, lean);
}
export const drawFishPad = (ctx, x, y) => put(ctx, pad(), x, y);
