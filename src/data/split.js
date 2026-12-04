// Earthsplitter, the Warrior's one big blow (2026-12-04, the player picked "Big single hit", then:
// nothing knocks her out of it, a crater with a little shockwave, and the sword gets stuck in the
// floor and she tugs it out). One clock for the gameplay (world/split.js) and the drawing
// (render/moves.js wrsplit), in seconds from the start.
export const SPLIT = {
  dip: 0.08, // a quick crouch, gathering herself
  top: 0.3, // up on a little hop, the sword hauled right up over her head in both hands
  glint: 0.24, // its tip glints as it gets there
  chop: 0.52, // CHOP: down onto the floor (the blow lands)
  armor: 0.56, // nothing knocks her back until just after it lands (she still takes the damage)
  free: 0.72, // from here walking or jumping cuts the rest short (she yanks it straight out)
  tug: [0.8, 1.02], // stuck! two tugs at it
  yank: 1.2, // out it pops, and she stumbles back
  dur: 1.6,
};
