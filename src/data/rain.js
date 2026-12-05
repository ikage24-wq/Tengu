// Arrow Rain, the Archer's second hotbar skill (2026-12-05, the player picked it from the trick
// arrows). One clock for the gameplay (world/rain.js) and the drawing (render/moves.js qvrain,
// render/archer-fx.js the arrow going up, its burst and the shower), in seconds.
export const RAIN = {
  reach: 0.06, // her hand dips back to the quiver
  pluck: 0.16, // one arrow plucked, twirled up onto the string
  nock: 0.26,
  drawn: 0.4, // the bow swung up steep at the sky, drawn right back, up on her toes
  loose: 0.44, // TWANG: up it goes
  free: 0.62, // from here walking or jumping lets her go (the rain falls on anyway)
  dur: 1.05, // shading her eyes to watch it burst, then a little cheer as it rains
  ahead: 150, // the shower is centred this far ahead of her, px
  high: 210, // it bursts this high over the floor there, px
  up: 0.3, // the arrow's climb to the burst
  fall: 0.24, // each arrow's drop from the burst cloud to the floor
  shower: 1.2, // arrows keep raining this long after the first lands
  every: 0.2, // everything under it is hit this often while it rains
  width: 170, // the shower's spread on the floor, px
  arrows: 34, // how many fall
};
