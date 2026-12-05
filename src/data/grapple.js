// Grapple Arrow, the Archer's third hotbar skill (2026-12-05, the player picked it from the trick
// arrows: a rope arrow that zips her to a ledge or up for a getaway; movement only, no damage, and
// no cooldown, like the Mage's Thunder Blink). One clock for the gameplay (world/grapple.js) and the
// drawing (render/moves.js qvgrapple, render/archer-fx.js the rope arrow and its rope), in seconds.
export const GRAPPLE = {
  loose: 0.12, // a snap aim and TWANG: the rope arrow away, the rope paying out behind it
  stick: 0.26, // it bites in at the end of its reach, a little sparkle
  zip: 0.32, // a yank on the rope, and she's reeled in along it
  arrive: 0.58, // there: the rope lets go and she's flung on past it, free
  dur: 0.9, // a tumble and a star in the air, then she drops like any jump
  reach: 230, // how far the arrow flies along the aim, px
  fling: 330, // px a second she carries on along the rope's way as it lets go
  // The aim, degrees up from level: none or up+forward, up, forward alone.
  aims: { none: 55, up: 90, upFwd: 50, fwd: 22 },
  safe: 0.24, // untouchable through the zip
};
