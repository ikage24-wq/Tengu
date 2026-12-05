// Twin Boomerang, the Thief's third hotbar skill (2026-12-05, the player picked it: "both daggers
// flung spinning out, cut through, curve back"). One clock for the gameplay (world/twinboom.js) and
// the drawing (render/moves.js tfboom, tfcatch; render/thief-fx.js the daggers in flight), seconds.
export const TWIN = {
  coil: 0.14, // both daggers cocked back, the front one up over her shoulder, the back one low behind
  release: 0.2, // both let go at once: one overhand, one underhand
  free: 0.3, // from here she can walk and jump (the daggers are still out)
  dur: 0.52, // the throw's follow-through
  flight: 1.05, // their loop out and back
  hang: 0.6, // how much they slow at the far end (0 even, 1 stopped)
  up: 44, // the high one's loop above her hand, px
  down: 17, // the low one's below it (skimming the floor)
  hitR: 22, // how far round each one it cuts, px
  spin: 4.2, // turns a second
  late: 2.5, // still out this long: back in her hands anyway
  catchDur: 0.56,
};

// Where she throws from and catches at: her hands, up off her feet.
export const TWIN_HAND_Y = 26;

// Where along its loop a dagger is at `e` seconds into its flight (0-1): fast out of her hand,
// hanging a moment at the far end, zipping home.
export const loopAt = (e) => {
  const t = Math.max(0, Math.min(1, e / TWIN.flight));
  return t + (TWIN.hang * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
};

// A dagger's place on its loop at `u` (0-1), from where it was thrown, `side` 1 the high one, -1
// the low one: out ahead on its own curve, crossing the other at the far end, home on the other's.
export function loopPoint(u, side, dir, reach) {
  const s = Math.sin(2 * Math.PI * u) * side;
  return [dir * reach * (1 - Math.cos(2 * Math.PI * u)) / 2, -s * (s > 0 ? TWIN.up : TWIN.down)];
}
