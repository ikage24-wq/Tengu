// Sword Boomerang, the Warrior's ranged attack (2026-12-04, the player: "Need a ranged attack";
// picked: the sword boomerang, through everything, free to run while it's out, a cool catch that
// sometimes bonks her on the head). One clock for the gameplay (world/boomer.js) and the drawing
// (render/moves.js wrthrow, wrcatch, wrcatchbonk; render/boomer-fx.js the sword in flight), seconds.
export const BOOMER = {
  coil: 0.16, // wound back, the sword cocked over her shoulder
  release: 0.22, // it leaves her hand
  free: 0.3, // from here she can walk and jump (the sword is still out)
  dur: 0.5, // the throw's follow-through
  out: 0.5, // its flight out, fast and slowing to a hang
  speed: 600, // px a second at its fastest on the way back
  ramp: 0.3, // seconds to get up to it
  spin: 3.4, // turns a second
  hitR: 26, // how far round its middle it cuts (px)
  catchR: 20, // how close to her hand it's caught
  late: 3, // a sword still out this long is back in her hand anyway
  bonk: 0.2, // the chance a catch bonks her on the head first
  catchDur: 0.5,
  bonkDur: 0.95,
};

// Where she throws from and catches at: her sword hand, up off her feet.
export const HAND_Y = 26;
