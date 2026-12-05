// Ricochet Arrow, the Archer's fifth hotbar skill (2026-12-05, the player picked it from the second
// round of trick arrows: "a rubber-tipped arrow that pings from monster to monster, up to 5 bounces,
// a star at each hit"). One clock for the gameplay (world/ricochet.js) and the drawing
// (render/moves.js qvricochet, render/archer-fx.js the arrow, its hops and its pings), in seconds.
export const RICOCHET = {
  reach: 0.05, // her hand flicks to the quiver
  pluck: 0.13, // out comes an arrow with a round pink rubber ball for a tip
  nock: 0.2, // on the string, a squeeze of the ball: boing
  drawn: 0.3,
  loose: 0.34, // TWANG: level and quick
  free: 0.5, // from here walking or jumping lets her go
  dur: 1.05, // her head bobbing after it, ping, ping, ping, then a happy little hop
  speed: 900, // the first flight, px a second
  range: 320, // how far it flies looking for its first one
  jump: 230, // it hops on to the nearest new one within this far
  bounces: 5, // hits in all
  hop: [0.14, 0.26], // a hop takes this long (short hops quick, long ones a touch longer)
  arc: 26, // how high a hop arcs (plus a little more for longer hops)
};
