// Meteor Bonk, the Mage's first hotbar skill (2026-12-04, the player picked it, then: "Big dramatic
// summon", "Fixed spot ahead", "Pops them up + crater"). One clock for the gameplay (world/meteor.js)
// and the drawing (render/moves.js mgsummon, render/mage-meteor-fx.js), in seconds from the start.
export const METEOR = {
  gather: 0.2, // she draws the giant staff in to her chest in both hands, eyes shut
  circle: 0.26, // a ring of fire starts drawing itself in the sky
  raise: 0.46, // up on her toes, the staff held high overhead in both hands, robes billowing
  drop: 0.66, // out of the ring comes the meteor
  point: 0.76, // she brings the staff down to point at the spot: GO
  free: 0.84, // from here walking or jumping lets her go (it comes down anyway)
  land: 1.12, // BOOM (a 0.46 s fall: long enough to see it come)
  dur: 1.78,
  ahead: 150, // where it lands, px ahead of her
  // One magic circle over the spot, this high (the player, after a tower of them: "do the same with
  // the summon circle just keep 1").
  high: 150,
  // Held (the player: "need to hold down the skill for a stronger attack"; this skill alone, never a
  // rule for others): up with the staff, every `charge` seconds the circle grows, another ring of
  // light drawing itself round it, up to `extra` more; each makes the hit harder, the blast wider and
  // the meteor bigger.
  charge: 0.35,
  extra: 3,
  power: 0.35, // the hit, per extra circle
  grow: 0.15, // the blast's reach, per extra circle
};
// How many extra circles a hold of `held` seconds has stacked.
export const meteorLevel = (held) => Math.min(METEOR.extra, Math.floor(held / METEOR.charge + 1e-6));
