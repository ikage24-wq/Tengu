// Earthsplitter, the Warrior's one big blow (2026-12-04, the player picked "Big single hit", then:
// nothing knocks her out of it, a crater with a little shockwave, and the sword gets stuck in the
// floor and she tugs it out). One clock for the gameplay (world/split.js) and the drawing
// (render/moves.js wrsplit), in seconds from the start.
// (Redone 2026-12-14, the player: "earthsplitter needs a redo on animation hold flame erupts a bit
// then explodes". She drives the blade into the floor and holds it there, shoving it deeper, while
// flame starts to lick up out of the crack; then the floor explodes under the one in front of her
// (the blow lands there now, not as the blade goes in) and the blast throws her sword out and her
// back a hop. The stuck sword she had to tug out is gone with it.)
export const SPLIT = {
  dip: 0.08, // a quick crouch, gathering herself
  top: 0.3, // up on a little hop, the sword hauled right up over her head in both hands
  glint: 0.24, // its tip glints as it gets there
  plant: 0.5, // down: the blade driven into the floor (nothing is hit yet)
  tug: [0.66, 0.84], // held there: two shoves deeper, the flames coming up a little more with each
  chop: 0.98, // BOOM: the floor explodes (the blow lands)
  armor: 1.02, // nothing knocks her back until just after it lands (she still takes the damage)
  yank: 1.0, // the blast throws the sword out and her back a hop
  free: 1.16, // from here walking or jumping cuts the rest short
  dur: 1.56,
};
