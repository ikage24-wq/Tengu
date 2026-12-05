// Lightning Rod, the Mage's third hotbar skill (2026-12-05, the player picked it, then: "Stays at the
// rod" (a lightning rod left standing in the floor, a little storm cloud over it zapping anything
// that comes near while she walks away), "Chains to 3" (each bolt jumps on to two more, weaker each
// jump) and "Plant it, thunk" (the staff stabbed into the floor, sparks running up it, the cloud
// gathering)). One clock for the gameplay (world/rod.js) and the drawing (render/moves.js mgrod,
// render/mage-fx.js the rod, its cloud and its bolts), in seconds.
export const ROD = {
  lift: 0.2, // a little hop, the giant staff swung up upright overhead in both hands
  plant: 0.3, // THUNK: slammed down onto its foot; the little rod springs up out of the floor ahead
  free: 0.46, // from here walking or jumping lets her go (the rod stays)
  dur: 0.82, // leaning on it, grinning up at the cloud gathering; then the staff back on her shoulder
  ahead: 48, // the rod stands this far ahead of her, px (clear of her staff as she leans on it)
  tall: 36, // the rod's height to its collar's top, px (its glass ball sits just over it)
  high: 86, // the cloud floats this high over the floor, px
  gather: 0.45, // the cloud takes this long to gather over it before the first zap
  life: 6, // seconds it zaps for, then the cloud drifts apart and the rod sinks back down
  every: 0.6, // a zap this often (only when something's in reach)
  chainR: 100, // each bolt jumps on to another this near the last
  fall: [1, 0.75, 0.55], // each jump's share of the hit
};
