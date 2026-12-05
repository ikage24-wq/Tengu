// Phantom Rush, the Thief's first hotbar skill (2026-12-05, the player picked it: "zig-zags back and
// forth through the group 3-4 times in a blur, cutting on every pass, then skids to a stop"). One
// clock for the gameplay (world/phantom.js) and the drawing (render/moves.js tfphantom), in seconds.
export const PHANTOM = {
  crouch: 0.1, // a flick of a crouch, eyes narrowed on them
  pass: 0.12, // each pass through the group, a blur
  turn: 0.07, // the skid and spin round at each end
  passes: 3, // through, back, and through again: she ends past them
  settle: 0.42, // skidding to a stop, a dagger twirl, a grin (cut short by moving)
  reach: 230, // how far ahead she looks for them, px
  past: 40, // how far past the end ones each pass runs, px
  span: 150, // the shortest pass, with nobody there, px
  last: 1.5, // the last pass cuts this much harder, and knocks them away
};
// When pass `i` starts, and when the last one ends (seconds from the start), and the whole move.
export const passAt = (i) => PHANTOM.crouch + i * (PHANTOM.pass + PHANTOM.turn);
export const PHANTOM_RUN = passAt(PHANTOM.passes - 1) + PHANTOM.pass;
export const PHANTOM_DUR = PHANTOM_RUN + PHANTOM.settle;
