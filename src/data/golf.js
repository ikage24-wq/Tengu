// Fireball Golf, the Mage's second hotbar skill (2026-12-05, the player picked it, then "Bounces
// along", "Proper golf swing" and "Big burst at the end"). One clock for the gameplay (world/golf.js)
// and the drawing (render/moves.js mggolf, render/mage-fx.js the ball, its splashes and burst), in
// seconds from the start.
export const GOLF = {
  address: 0.1, // she steps up to it, the staff head down by the ball (a fireball sizzles up on the floor)
  waggle: 0.3, // two little waggles of the staff, tongue out, sizing it up
  top: 0.52, // the backswing: wound right up, the staff high behind her
  impact: 0.62, // the downswing whips through: THWACK
  finish: 0.78, // follow-through, the staff wrapped round over her shoulder
  free: 0.72, // from here walking or jumping lets her go (the ball flies on anyway)
  dur: 1.12, // up on her toes in the finish, shading her eyes to watch it, then a smug little nod
  tee: 32, // the ball sits this far ahead of her, px (where the staff's head rests behind it)
  r: 9, // the ball's radius
  // Its three bounces: each this share of the whole reach and this high (px), the last landing in
  // the big burst. (Skipping on, each a little lower and shorter.)
  hops: [[0.42, 46], [0.33, 34], [0.25, 24]],
  speed: 520, // px a second along the floor at first (each bounce a little slower)
  slow: 0.86,
  splash: 34, // a bounce's fire splash reaches this far round where it lands
};
