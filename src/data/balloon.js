// Balloon Arrow, the Archer's fourth hotbar skill (2026-12-05, the player picked it from the trick
// arrows: "ties a balloon on the monster and lifts it into the air for a juggle; a launch, floating
// down slowly, never held in place"). One clock for the gameplay (world/balloon.js) and the drawing
// (render/moves.js qvballoon, render/archer-fx.js the arrow, its balloon and the pop), in seconds.
export const BALLOON = {
  reach: 0.06, // her hand dips to the quiver
  pluck: 0.15, // out comes an arrow with a flat little balloon tied on its tail
  nock: 0.24, // on the string, a cheeky wink
  drawn: 0.36,
  loose: 0.4, // TWANG: level and quick
  free: 0.56, // from here walking or jumping lets her go
  dur: 0.95, // a giggle and a little wave bye-bye as it floats off
  speed: 900, // the arrow's speed, px a second
  range: 300, // how far it flies before it gives up (its balloon puffs up and floats away alone)
  inflate: 0.22, // stuck in one: the balloon puffs up round, tugging
  rise: 0.5, // up it goes, the monster dangling
  lift: 95, // this high, px
  float: 1.9, // hanging up there, drifting down gently, bobbing, the balloon going soft (player 2026-12-05: "they fall too fast")
  low: 68, // POP still well up: only then does it drop (like any launch)
  // A monster stays on its feet (2026-12-12, the player: monsters only flinch, never go up or down): the balloon
  // puffs up and tugs at it the whole float, and it plods along at this share of its pace till the POP. (Only the
  // duel's fighter is still carried up.)
  slow: 0.35,
};
