// Bull Rush, the Warrior's charge (2026-12-04, the player picked it, then: hold to keep going, the
// monsters pile up and get flung off at the end, and running into a wall or a boss crashes them
// into it and bounces her back). One clock for the gameplay (world/rush.js) and the drawing
// (render/moves.js wrrush, wrrushfling, wrrushbonk).
export const RUSH = {
  wind: 0.36, // the wind-up: she drops her head and scrapes the floor with her back foot, twice
  tap: 0.4, // the shortest charge (a tap)
  most: 2, // the longest a held charge runs (seconds of running)
  speed: 420, // px a second, flat out
  ramp: 0.14, // seconds to get up to it
  stride: 4.2, // strides a second running (a step with each foot)
  fling: 0.56, // the stop and heave at the end
  flingFree: 0.32, // free to act this far into it
  bonk: 1, // the crash, the bounce back and the dizzy wobble
  bonkFree: 0.62, // free to act this far into it (shaking it off)
  bounce: 52, // how far the crash bounces her back (px)
  pile: 6, // the most monsters she can carry along
};

// The charge's pose length for `ran` seconds of running.
export const rushDur = (ran) => RUSH.wind + Math.max(RUSH.tap, ran);
