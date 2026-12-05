// Shadow Dash, the Thief's fourth hotbar skill (2026-12-05, the player picked it: an 8-way dash, in
// the air too, after-images, no damage, NO cooldown, the player's rule for moves that only get her
// somewhere). One clock for the gameplay (world/sdash.js) and the drawing (render/moves.js tfsdash,
// tfsdashair, tfsdashdown), in seconds from the press.
export const SDASH = {
  go: 0.05, // a flick of a crouch, then she's off
  zip: 0.14, // the dash itself, fast out and easing in
  free: 0.3, // from here walking, jumping or another skill cuts the rest short
  dur: 0.46, // her skid (or flip, or landing) and settle
  side: 190, // how far, px, straight sideways (an ellipse: less straight up or down)
  up: 130, // how far straight up or down
  safe: 0.16, // untouchable this long from the moment she's off
  images: 4, // after-images left along the way
  slide: 150, // px a second she slides on after a dash along the floor
  float: 70, // px a second she's popped up by after one ending in the air
};
