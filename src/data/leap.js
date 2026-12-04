// Leap Slam, the Warrior's big hop (2026-12-04, the player picked it, then: the arrow keys steer
// it, the landing pops everything near it up into the air, and the cannonball pose). One clock for
// the gameplay (world/leap.js) and the drawing (render/moves.js wrleap, wrleapfall, wrleapland).
export const LEAP = {
  crouch: 0.18, // down into a deep crouch, then up she springs
  rise: 0.5, // the takeoff pose's length (crouch and the spring up)
  fall: 3, // the cannonball's longest (it ends on landing)
  land: 0.5, // the landing: THUD, then up off it
  landFree: 0.2, // free to act this far into the landing
  // The three leaps (px a second): Up held, high (onto a ledge); forward held, far; neither, between.
  arcs: { high: [140, 830], far: [380, 620], mid: [240, 690] },
  drift: 90, // how far the arrows nudge her in the air (px a second)
  dive: 1100, // extra pull down once she's past the top (px a second squared): she drops like a stone
  most: 1050, // her fastest fall in it
};
