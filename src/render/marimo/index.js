// The Marimo (marimo, 2026-12-11): the Sky Garden's pond moss ball, made from scratch the way Lady Fubuki, Yuki-onna
// and the Snow Girl were. Its base is its own copy of the veggie root base (./base.js, of render/mobs/blankveggie.js:
// one round body that is head and torso together, short tucked feet, nub arms, a crown on springs), made a perfect
// ball; its ball, face and leaves are painted in head.js (its face picked by the player, "b"), its walk, roll, idle
// act, moves and effects are its own in motion.js. Studio-only until the player approves it and it's swapped in.
import { VEGGIE_ARTS, VEGGIE_DEFS, OWN } from './base.js';
import { drawBall, drawLeaves } from './head.js';
import { pose, step, sway, under, fx, MARIMO_MOVES } from './motion.js';

OWN.body = (ctx, a, mode, bk) => drawBall(ctx, a, mode, bk);
OWN.crown = (ctx, a, mode, bk) => drawLeaves(ctx, a, mode, bk);
OWN.pose = pose;
OWN.step = step;
OWN.sway = sway;
OWN.under = under;
OWN.fx = fx;
OWN.moves = MARIMO_MOVES;

const art = VEGGIE_ARTS.blank_marimo;
const def = VEGGIE_DEFS.marimo;
// Its part checks (tools/partcheck.html): its far arm, far foot and leaves under its ball; each arm and sock one shape;
// its ball (face and all), its near arm and its leaves always seen while calm. (Every outline first, every fill over
// them: only its outer edge is outlined.)
const CHECKS = {
  lines: 'outer',
  under: [['armF', ['body']], ['legF', ['body', 'legN']], ['stems', ['body']]],
  oneOf: [['armN'], ['armF'], ['legN'], ['legF']],
  visible: [['body', 0.9, 'calm'], ['armN', 0.5, 'calm'], ['stems', 0.5, 'calm']],
};
// (noHop: it floats on its own bubbles when pleased, never the shared happy hops)
export const MARIMO_ART = { ...art, noHop: true, checks: CHECKS };
export const MARIMO_SIZE = { w: def.w, h: def.h, speed: def.speed };
