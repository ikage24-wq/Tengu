// The figure standing at rest (render/figure/): breathing and a slow shift of weight, as a pose for
// any moment `t` (seconds). Only what moves is named; the rest stays as the build rests (skeleton.js).
//   - a breath fills the ribs and lifts the chest and the shoulders a little; the head stays level and
//     the hips and feet stay where they are (never the whole body bobbing);
//   - the weight drifts from one foot to the other: the hips slide over that foot and the other hip
//     drops, the waist and chest lean back the other way so the shoulders tip against the hips and the
//     head stays over the feet; the feet never move, so the knees give as the hips shift.

import { TAU } from './vec.js';

export function idlePose(t) {
  const b = 0.5 - 0.5 * Math.cos((t * TAU) / 3.8);
  const s = Math.sin((t * TAU) / 7.4);
  return {
    breath: 0.04 * b,
    spinePitch: -1 - 0.25 * b,
    chestPitch: -1.5 - 0.8 * b,
    neckPitch: 3 + 0.6 * b,
    headPitch: -1 + 0.45 * b,
    shrugL: 1.8 * b,
    shrugR: 1.8 * b,
    armOutL: 7 + 0.6 * b,
    armOutR: 7 + 0.6 * b,
    pelvisX: 0.24 * s,
    pelvisRoll: -1.4 * s,
    spineRoll: 1.0 * s,
    chestRoll: 0.6 * s,
    neckRoll: -0.1 * s,
  };
}
