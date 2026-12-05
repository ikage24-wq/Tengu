// Whirl Dance, the Thief's fifth hotbar skill (2026-12-05, the player picked it, then "whirl dance
// is a hold down skill"; remade: "she stands in place spinning so fast, and throws multiple daggers
// around her, shes a bit blur'd cuz of how fast she is"). One clock for the gameplay
// (world/whirldance.js) and the drawing (render/moves.js tfwhirl). Seconds.
//
// Turns are counted from her facing as she starts (0 = facing ahead); a whole number of turns brings
// her round to the same facing.
export const WDANCE = {
  rise: 0.24, // a dip, then up onto the ball of her foot, both daggers swept up over her head
  ramp: 0.42, // how long the spin takes to wind up to speed (her first turns seen turning)
  speed: 6.5, // turns a second: a blur
  fin: 0.5, // let go: she winds down like a top over a turn or two, slowing to face ahead
  end: 0.5, // the ring of daggers, a pose, and the settle (she can act again from its start)
  tap: 0.7, // seconds of spinning on a tap
  most: 3, // the longest a held dance goes on (seconds, rise and spinning)
  // She really turns round (as the Whirligig does): facing ahead, then the other way round (a
  // mirror), then her back, then ahead again, by where round she is (a share of a turn).
  turnAt: 0.25,
  backFrom: 0.63,
  backTo: 0.84,
};

// The dance's length for `spun` seconds of spinning (rise and spinning together).
export const wdanceDur = (spun) => Math.max(WDANCE.rise + WDANCE.tap, spun) + WDANCE.fin + WDANCE.end;

// Turns spun `u` seconds into the spin (wound up to speed), and its speed then (turns a second).
const spunBy = (u) => {
  const R = WDANCE.ramp;
  const v = WDANCE.speed;
  if (u <= 0) return { a: 0, v: 0 };
  if (u < R) return { a: (v * u * u) / (2 * R), v: (v * u) / R };
  return { a: v * (u - R / 2), v };
};

// The wind-down from `a0` turns going `v0` turns a second: over `fin` seconds to the next whole turn
// a turn or so on, slowing smoothly to a stop (a curve that starts at her speed and ends at rest).
const woundDown = (a0, v0, u) => {
  const D = Math.ceil(a0 + Math.max(0.6, (v0 * WDANCE.fin) / 3)) - a0;
  const m = Math.min(v0 * WDANCE.fin, 3 * D);
  return { a: a0 + m * (u * u * u - 2 * u * u + u) + D * (3 * u * u - 2 * u * u * u), v: (m * (3 * u * u - 4 * u + 1) + D * (6 * u - 6 * u * u)) / WDANCE.fin };
};

// Where round she is `e` seconds in, for a dance `dur` long: turns, a number.
export function wdanceTurns(e, dur) {
  return wdanceSpin(e, dur).a;
}

// Where round she is and how fast she's turning (turns a second), `e` seconds in.
export function wdanceSpin(e, dur) {
  const W = WDANCE;
  const ts = dur - W.fin - W.end;
  if (e <= ts) return spunBy(e - W.rise);
  const { a, v } = spunBy(ts - W.rise);
  const u = Math.min(1, (e - ts) / W.fin);
  return woundDown(a, v, u);
}

// When the ring of daggers bursts, `dur` long all told.
export const wdanceFling = (dur) => dur - WDANCE.end;
