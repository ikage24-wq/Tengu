// The figure's skeleton (render/figure/): a real one, in three dimensions. A pose is a plain list of
// numbers (how far each joint is turned, where each foot stands); `solve` turns it into where every bone
// is and which way it points. The body (body.js) is hung on these bones and the painter (draw.js) looks
// at the result from the side, the front or anywhere between, so a turn is a real turn and an arm
// swinging toward us really comes toward us.
//
// Space: x to the figure's left, y up, z the way it faces; lengths in game pixels; the ground at y = 0.
// Angles in a pose are degrees, each named for what it does:
//   pelvisX/Y/Z      the hips moved from where they rest (the whole upper body rides on them)
//   <part>Yaw        turned to its left        (pelvis, spine, chest, neck, head)
//   <part>Pitch      bent forward
//   <part>Roll       leaned to its left
//   shrugL/R         the shoulder lifted;  reachL/R  the shoulder brought forward
//   armFwdL/R        the upper arm swung forward (back when negative)
//   armOutL/R        lifted out to the side;  armTwL/R  turned inward along its own length
//   elbowL/R         the elbow bent;  pronL/R  the forearm turned (palm back)
//   wristL/R         the hand bent toward its palm;  wristDevL/R  toward its thumb
//   curlL/R          the fingers curled (0 flat .. 1 a fist);  thumbL/R  the thumb folded in
//   spreadL/R        the fingers fanned apart
//   footXL/R, footYL/R, footZL/R   where the ankle is (the legs reach it by themselves: thigh and shin
//                    are worked out from the hip and the ankle, the knee pointing the way the foot does)
//   footYawL/R       the toes turned out;  footPitchL/R  the toes pointed down (the heel lifting)
//   footRollL/R      the foot rolled onto its outer edge;  toeL/R  the toes bent up
//   kneeL/R          the knee turned further out
// A pose may leave anything out: what it leaves out stays as it rests (REST).

import { D2R, add, sub, mul, dot, cross, len, norm, mv, mm, mm3, rotX, rotY, rotZ, fromAxes, clamp } from './vec.js';

export const SIDES = [['L', 1], ['R', -1]];
const FINGERS = ['index', 'middle', 'ring', 'pinky'];

// How a build rests: standing easy, arms hanging a little out from the body with a soft bend, feet a
// little apart and turned out, knees not locked.
export function restOf(B) {
  const R = {
    pelvisX: 0, pelvisY: -0.06, pelvisZ: 0, pelvisYaw: 0, pelvisPitch: 0, pelvisRoll: 0,
    spineYaw: 0, spinePitch: -1, spineRoll: 0, chestYaw: 0, chestPitch: -1.5, chestRoll: 0,
    neckYaw: 0, neckPitch: 3, neckRoll: 0, headYaw: 0, headPitch: -1, headRoll: 0,
    breath: 0,
  };
  for (const [S] of SIDES) {
    Object.assign(R, {
      [`shrug${S}`]: 0, [`reach${S}`]: 0, [`armFwd${S}`]: 1, [`armOut${S}`]: 7, [`armTw${S}`]: 8, [`elbow${S}`]: 13, [`pron${S}`]: 6,
      [`wrist${S}`]: 4, [`wristDev${S}`]: 0, [`curl${S}`]: 0.26, [`thumb${S}`]: 0.2, [`spread${S}`]: 0.15,
      [`footY${S}`]: B.leg.ankle, [`footZ${S}`]: 0, [`footYaw${S}`]: 9, [`footPitch${S}`]: 0, [`footRoll${S}`]: 0, [`toe${S}`]: 0, [`knee${S}`]: 0,
    });
  }
  R.footXL = B.stance;
  R.footXR = -B.stance;
  return R;
}

// Two bones reaching from `h` to `a` (lengths l1, l2), the joint between them pushed toward `pole`:
// where that joint is. A target out of reach is brought in to the bones' full length (they never stretch).
export function twoBone(h, a, l1, l2, pole) {
  const D = sub(a, h);
  const far = (l1 + l2) * 0.9995;
  const near = Math.abs(l1 - l2) + 1e-3;
  const d0 = len(D) || 1e-6;
  const d = clamp(d0, near, far);
  const e1 = mul(D, 1 / d0);
  let e2 = sub(pole, mul(e1, dot(pole, e1)));
  if (len(e2) < 1e-5) e2 = sub([0, 0, 1], mul(e1, e1[2]));
  e2 = norm(e2);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const joint = add(h, add(mul(e1, along), mul(e2, out)));
  const end = add(h, mul(e1, d));
  return { joint, end, e1, e2, reached: d0 <= far + 1e-6 };
}

// A bone's frame from where it starts and ends, hanging down its own -y, its hinge along `hinge`.
function hangFrame(from, to, hinge) {
  const y = norm(sub(from, to));
  let x = sub(hinge, mul(y, dot(hinge, y)));
  x = norm(x);
  return { R: fromAxes(x, y, cross(x, y)), p: from };
}

// Every bone of the figure for a pose: { name: { R, p } } (R: which way it points, p: where it starts).
export function solve(B, pose) {
  const rest = B.rest;
  const g = (k) => pose[k] ?? rest[k] ?? 0;
  const J = B.J;
  const F = {};
  const up = (n) => mm3(rotY(g(`${n}Yaw`) * D2R), rotX(g(`${n}Pitch`) * D2R), rotZ(-g(`${n}Roll`) * D2R));
  const child = (par, restPar, restSelf, Rloc) => ({ R: mm(par.R, Rloc), p: add(par.p, mv(par.R, sub(restSelf, restPar))) });

  // The spine: hips, waist, chest, neck, head.
  F.pelvis = { R: up('pelvis'), p: add(J.hip, [g('pelvisX'), g('pelvisY'), g('pelvisZ')]) };
  F.spine = child(F.pelvis, J.hip, J.spine, up('spine'));
  F.chest = child(F.spine, J.spine, J.chest, up('chest'));
  F.neck = child(F.chest, J.chest, J.neck, up('neck'));
  F.head = child(F.neck, J.neck, J.head, up('head'));

  for (const [S, s] of SIDES) {
    const mir = ([x, y, z]) => [x * s, y, z];
    // The arm: the collarbone carries the shoulder (up, forward); the upper arm keeps its own angle
    // to the chest, so a lifted shoulder doesn't swing the arm out.
    const clav = add(F.chest.p, mv(F.chest.R, sub(mir(J.clav), J.chest)));
    const Rclav = mm3(F.chest.R, rotY(-s * g(`reach${S}`) * D2R), rotZ(s * g(`shrug${S}`) * D2R));
    const shoulder = add(clav, mv(Rclav, sub(mir(J.shoulder), mir(J.clav))));
    F[`clav${S}`] = { R: Rclav, p: clav };
    const arm = { R: mm(F.chest.R, mm3(rotX(-g(`armFwd${S}`) * D2R), rotZ(s * g(`armOut${S}`) * D2R), rotY(-s * g(`armTw${S}`) * D2R))), p: shoulder };
    const fore = { R: mm(arm.R, mm(rotX(-g(`elbow${S}`) * D2R), rotY(-s * g(`pron${S}`) * D2R))), p: add(arm.p, mv(arm.R, [0, -B.arm.upper, 0])) };
    const hand = { R: mm(fore.R, mm(rotZ(-s * g(`wrist${S}`) * D2R), rotX(-g(`wristDev${S}`) * D2R))), p: add(fore.p, mv(fore.R, [0, -B.arm.fore, 0])) };
    F[`arm${S}`] = arm;
    F[`fore${S}`] = fore;
    F[`hand${S}`] = hand;
    // The fingers: two bones each, curling toward the palm (it faces the body), the little finger most.
    const curl = g(`curl${S}`);
    const spread = g(`spread${S}`);
    FINGERS.forEach((name, i) => {
      const f = B.hand.fingers[i];
      const c1 = curl * f.curl[0];
      const c2 = curl * f.curl[1];
      const prox = { R: mm(hand.R, mm(rotX(-(f.fan * spread) * D2R), rotZ(-s * c1 * D2R))), p: add(hand.p, mv(hand.R, [f.at[0] * s, f.at[1], f.at[2]])) };
      const dist = { R: mm(prox.R, rotZ(-s * c2 * D2R)), p: add(prox.p, mv(prox.R, [0, -f.len[0], 0])) };
      F[`${name}${S}1`] = prox;
      F[`${name}${S}2`] = dist;
    });
    const t = B.hand.thumb;
    const th = g(`thumb${S}`);
    const th1 = { R: mm(hand.R, mm(rotX(-t.fwd * D2R), rotZ(-s * (t.in + th * t.curl[0]) * D2R))), p: add(hand.p, mv(hand.R, [t.at[0] * s, t.at[1], t.at[2]])) };
    const th2 = { R: mm(th1.R, rotZ(-s * th * t.curl[1] * D2R)), p: add(th1.p, mv(th1.R, [0, -t.len[0], 0])) };
    F[`thumb${S}1`] = th1;
    F[`thumb${S}2`] = th2;

    // The leg reaches its ankle from the hip: the knee points between the way the hips face and the
    // way the foot does.
    const hip = add(F.pelvis.p, mv(F.pelvis.R, sub(mir(J.socket), J.hip)));
    const ankleWant = [g(`footX${S}`), g(`footY${S}`), g(`footZ${S}`)];
    const yaw = (s * g(`footYaw${S}`) * 0.55 + g('pelvisYaw') * 0.45 + s * g(`knee${S}`)) * D2R;
    const pole = [Math.sin(yaw), 0, Math.cos(yaw)];
    const ik = twoBone(hip, ankleWant, B.leg.thigh, B.leg.shin, pole);
    const hinge = cross(ik.e2, ik.e1);
    F[`thigh${S}`] = hangFrame(hip, ik.joint, hinge);
    F[`shin${S}`] = hangFrame(ik.joint, ik.end, hinge);
    // (kept beside the bones: whether each foot's place was within the leg's reach)
    Object.defineProperty(F, `reached${S}`, { value: ik.reached, enumerable: false });
    const foot = { R: mm3(rotY(s * g(`footYaw${S}`) * D2R), rotX(g(`footPitch${S}`) * D2R), rotZ(-s * g(`footRoll${S}`) * D2R)), p: ik.end };
    F[`foot${S}`] = foot;
    F[`toe${S}`] = { R: mm(foot.R, rotX(-g(`toe${S}`) * D2R)), p: add(foot.p, mv(foot.R, [B.foot.ball[0] * s, B.foot.ball[1], B.foot.ball[2]])) };
  }
  return F;
}
