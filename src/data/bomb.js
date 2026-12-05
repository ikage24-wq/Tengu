// Bomb Arrow, the Archer's first hotbar skill (2026-12-05, the player picked it from the trick arrows).
// One clock for the gameplay (world/bomb.js) and the drawing (render/moves.js qvbomb, render/archer-fx.js
// the bomb arrow, its fuse and its pop), in seconds.
export const BOMB = {
  reach: 0.08, // her hand dips back to the quiver
  pluck: 0.2, // out comes the bomb arrow (a round cartoon bomb on its tip, a little fuse lit)
  nock: 0.3, // up onto the string; a peek at the sizzling fuse, a gulp
  drawn: 0.4, // drawn back, the bow tipped up a little for the lob
  loose: 0.44, // TWANG: away it goes in a lazy arc
  free: 0.6, // from here walking or jumping lets her go (it flies on anyway)
  dur: 0.92, // fingers in her ears, squinting, waiting for the bang (cut short by moving)
  speed: 560, // px a second ahead as it leaves the bow
  rise: -120, // and up, px a second (a low lob: it hits the first one in front, even a short one)
  gravity: 600, // px a second squared: lands ~290 px ahead on flat floor
  fuse: 0.75, // it sticks, fizzes and blinks this long, then POP
  r: 6.4, // the bomb's radius
  radius: 90, // the pop reaches this far round it, px
};
