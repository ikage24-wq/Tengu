// The Warrior's spin skill (2026-12-04, the player: "I want a crazy spin skill" and picked: hold the
// key to keep spinning, a slow drift with the arrows, a clean stop). One clock for all of it, so the
// drawing (render/moves.js wrwhirl), its ribbon (render/effects.js) and its blows (world/whirl.js)
// always agree on where the blade is.
//
// Turns are counted from her facing as she starts (0 = blade out ahead of her); a whole number of
// turns brings her round to the same facing. Seen side on, a quarter turn has the blade coming at
// the camera, in front of her body; three quarters, going away behind her.
export const WHIRL = {
  wind: 0.2, // the wind-up: she coils down low, blade cocked back behind her hip (Link's spin)
  back: -0.32, // how far round she twists back, blade cocked behind her (turns)
  ramp: 0.22, // how long the spin takes to come up to speed
  speed: 2.6, // turns a second once up to speed
  // Held on, it winds up into a tornado (2026-12-04, the player: "the spin gets faster and larger
  // overtime"): faster by `accel` turns a second each second up to `top`, and its reach, ribbon and
  // wind grow up to `grow` times as big over `growIn` seconds of spinning.
  accel: 0.8,
  top: 4.2,
  grow: 1.45,
  growIn: 2.2,
  fin: 0.42, // the last turn: it whips round faster and stops dead out in front
  hold: 0.12, // held out in front where it stopped
  end: 0.5, // the bouncy settle back to standing (she can act again from its start: a clean stop)
  tap: 1, // turns at full speed on a tap, before the last one
  most: 3, // the longest a held spin goes on (seconds, wind-up and spinning)
  // She really turns round (2026-12-04, the player: "I dont want her to squish and spin like that,
  // look how link spins"): never narrowed, she's drawn from each side in turn. Where round she is
  // (a share of a turn): facing ahead until the blade comes at the camera, then the other way round
  // (a mirror), then her back while the blade goes away behind her, then ahead again.
  turnAt: 0.25,
  backFrom: 0.63,
  backTo: 0.84,
  // The blade's circle seen from a little above: how squashed (near the camera it dips, far away
  // it rises behind her), and so how short the blade is drawn pointing at or away from the camera.
  k: 0.34,
};

// Turns covered `u` seconds after the ramp, speeding up from `speed` to `top` (and its speed then).
function wound(u) {
  const W = WHIRL;
  const tT = (W.top - W.speed) / W.accel;
  if (u <= tT) return { turns: W.speed * u + (W.accel * u * u) / 2, v: W.speed + W.accel * u };
  return { turns: W.speed * tT + (W.accel * tT * tT) / 2 + W.top * (u - tT), v: W.top };
}

// Where the spin is `e` seconds in, for a spin `dur` long all told (see whirlDur): turns, a number.
export function whirlTurns(e, dur) {
  const W = WHIRL;
  const ts = dur - W.fin - W.hold - W.end;
  const run = (t) => {
    const u = t - W.wind;
    if (u <= 0) return { a: W.back * (1 - (1 - Math.max(0, t) / W.wind) ** 2), v: 0 };
    if (u < W.ramp) return { a: W.back + (W.speed * u * u) / (2 * W.ramp), v: (W.speed * u) / W.ramp };
    const w = wound(u - W.ramp);
    return { a: W.back + (W.speed * W.ramp) / 2 + w.turns, v: w.v };
  };
  if (e < ts) return run(e).a;
  // The last turn: on from its speed then round to a whole turn (at least 0.7 of one more), slowing
  // to a dead stop there (a Hermite curve: its speed at the start is the spin's own, so nothing
  // jumps; never more than 3 times the way left, or it would overshoot and come back).
  const { a: a0, v } = run(ts);
  const to = Math.ceil(a0 + 0.7);
  const u = Math.min(1, (e - ts) / W.fin);
  const m0 = Math.min(v * W.fin, 3 * (to - a0));
  return a0 * (2 * u ** 3 - 3 * u ** 2 + 1) + m0 * (u ** 3 - 2 * u ** 2 + u) + to * (-2 * u ** 3 + 3 * u ** 2);
}

// How big the spin has grown `e` seconds in (1 at first, up to WHIRL.grow): its reach, ribbon and
// wind. It keeps its size through the last turn.
export function whirlSize(e, dur) {
  const W = WHIRL;
  const ts = dur - W.fin - W.hold - W.end;
  const k = Math.max(0, Math.min(1, (Math.min(e, ts) - W.wind - W.ramp) / W.growIn));
  return 1 + (W.grow - 1) * k * k * (3 - 2 * k);
}

// How long, all told, a spin is that spins at full speed until `spun` seconds in (the key let go, or
// a tap's own turns) before its last turn: from then on the last turn, the hold and the stop.
export const whirlDur = (spun) => spun + WHIRL.fin + WHIRL.hold + WHIRL.end;
// A tap's length: the wind-up, the ramp and its turns.
export const WHIRL_TAP = WHIRL.wind + WHIRL.tap / WHIRL.speed + WHIRL.ramp / 2;
