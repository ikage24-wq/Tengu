// The clothes kit (2026-12-09, the player: helpers, so a monster or boss at the high standard doesn't take forever).
// How a garment MOVES and takes the light, worked out on the Snow Girl's coat; mechanics only, every garment's cut,
// colours and folds stay its own.
//
// Using it:
//   skirts, hems, capes, coat tails: a row of weights along the hem, each on its own 2D spring.
//      const K = rippleK(n)                      stiffer in the middle, looser at the corners: a swing starts in
//                                                the middle and ripples out
//      target = where it hangs this frame (carried by the hips/chest, drawn towards straight down), plus
//               kneePush(x, knees) where a knee pushes into it, plus your flare and wind
//      hemWeight(S[i], tx, ty, dt, K[i])        springs it there, caught softly on a leash, so a hit or a teleport
//                                                can't fling it off or fold the garment in at the waist
//   sleeves: sleevePuff(st, key, armAng, foreAng, chestY, dt) → { up: { sx, sy, rot }, fore: { sx, sy } }: a puff
//      squashes as the arm swings and settles a beat behind (put its springs in turnState's list: `${key}r`).
//   one light: putM(M, xf) a piece's whole transform; gradIn(F, G) a gradient laid across the whole body (G its two
//      ends, rig space) brought into that piece, so every part of one garment (sleeves, body, skirt) is lit as one
//      cloth, never each piece its own light (the garments check, 2026-12-09).
import { spring, velOf } from './sway.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- transforms ----------
export const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
export const angOf = (M) => Math.atan2(M[1], M[0]);
export const mulM = (A, Q) => [A[0] * Q[0] + A[2] * Q[1], A[1] * Q[0] + A[3] * Q[1], A[0] * Q[2] + A[2] * Q[3], A[1] * Q[2] + A[3] * Q[3], A[0] * Q[4] + A[2] * Q[5] + A[4], A[1] * Q[4] + A[3] * Q[5] + A[5]];
export function invM(F) {
  const det = F[0] * F[3] - F[1] * F[2];
  return [F[3] / det, -F[1] / det, -F[2] / det, F[0] / det, (F[2] * F[5] - F[3] * F[4]) / det, (F[1] * F[4] - F[0] * F[5]) / det];
}
// (a piece's whole transform: its bone M, then xf's offset dx/dy, and turn rot and squash sx/sy about `about`)
export function putM(M, xf) {
  let F = mulM(M, [1, 0, 0, 1, xf?.dx ?? 0, xf?.dy ?? 0]);
  if (xf?.about) {
    F = mulM(F, [1, 0, 0, 1, xf.about[0], xf.about[1]]);
    if (xf.rot) F = mulM(F, [Math.cos(xf.rot), Math.sin(xf.rot), -Math.sin(xf.rot), Math.cos(xf.rot), 0, 0]);
    F = mulM(F, [xf.sx ?? 1, 0, 0, xf.sy ?? 1, 0, 0]);
    F = mulM(F, [1, 0, 0, 1, -xf.about[0], -xf.about[1]]);
  }
  return F;
}
// A linear gradient laid in the rig's space by its two ends G, brought into a piece's frame F: the same colour at
// every point on screen, however the piece is turned or squashed. Returns the gradient's two ends in F's space.
export function gradIn(F, G) {
  const p0 = apply(invM(F), G[0]);
  const D = [G[1][0] - G[0][0], G[1][1] - G[0][1]];
  const D2 = D[0] ** 2 + D[1] ** 2;
  const v = [(F[0] * D[0] + F[1] * D[1]) / D2, (F[2] * D[0] + F[3] * D[1]) / D2];
  const v2 = v[0] ** 2 + v[1] ** 2;
  return [p0, [p0[0] + v[0] / v2, p0[1] + v[1] / v2]];
}

// ---------- hems ----------
// Each weight's stiffness along a hem of n: `mid` in the middle, `edge` at the corners.
export const rippleK = (n, mid = 95, edge = 57) => Array.from({ length: n }, (_, i) => mid - (mid - edge) * Math.abs(i / (n - 1) - 0.5) * 2);

// How far the knees push a hem weight at x: each knee { x, d: [dx, dy] } (how far it has moved from rest), pushing
// the weights near it (`reach`: the bell's width², in its units) out its way, and up but never down.
export function kneePush(x, knees, { reach = 90, side = 0.9, up = 0.7 } = {}) {
  let px = 0;
  let py = 0;
  for (const k of knees) {
    const g = Math.exp(-((x - k.x) ** 2) / reach);
    px += k.d[0] * side * g;
    py += Math.min(0, k.d[1]) * up * g;
  }
  return [px, py];
}

// One hem weight `s` ({ x, y, vx, vy }, made at its target the first time) sprung to (tx, ty): stiffness k, damping
// `ratio` of critical. Never further than `leash` + `give` from it: past `leash` it's caught softly, so a hit swings
// it far but never folds the garment in.
export function hemWeight(s, tx, ty, dt, k, { ratio = 0.55, leash = 4.5, give = 2.5 } = {}) {
  if (!(dt > 0)) return s;
  const n = Math.min(4, Math.ceil(dt / 0.016));
  const h = Math.min(dt, 0.1) / n;
  const d = 2 * ratio * Math.sqrt(k);
  for (let j = 0; j < n; j++) {
    s.vx += ((tx - s.x) * k - s.vx * d) * h;
    s.vy += ((ty - s.y) * k - s.vy * d) * h;
    s.x += s.vx * h;
    s.y += s.vy * h;
  }
  const dd = Math.hypot(s.x - tx, s.y - ty);
  const soft = leash + give * Math.tanh(Math.max(0, dd - leash) / give);
  if (dd > soft) {
    s.x = tx + ((s.x - tx) * soft) / dd;
    s.y = ty + ((s.y - ty) * soft) / dd;
  }
  return s;
}
// (a hem's weights, kept in st[key]: made at their targets the first time)
export const hemState = (st, key, i, tx, ty) => ((st[key] ??= [])[i] ??= { x: tx, y: ty, vx: 0, vy: 0 });

// ---------- sleeves ----------
// A puffed sleeve's squash and swing from how fast the upper arm and forearm turn (their angles) and the chest
// bobs (chestY): the upper puff widens and swings back against the arm's swing, the cuff puff widens; each a beat
// behind. Springs kept as `${key}q`, `${key}r` (the swing: list it in turnState), `${key}f`.
export function sleevePuff(st, key, armAng, foreAng, chestY, dt, { squash = 0.012, bob = 0.0006, swing = 0.025, cuff = 0.01 } = {}) {
  const av = velOf(st, `${key}a`, armAng, dt);
  const fv = velOf(st, `${key}b`, foreAng, dt);
  const cy = velOf(st, `${key}c`, chestY, dt);
  const q = spring(st, `${key}q`, clamp(Math.abs(av) * squash + cy * bob, -0.08, 0.1), dt, 130, 14, 0.12);
  const r = spring(st, `${key}r`, clamp(-av * swing, -0.14, 0.14), dt, 110, 13, 0.2);
  const qf = spring(st, `${key}f`, clamp(Math.abs(fv) * cuff, 0, 0.09), dt, 140, 15, 0.12);
  return { up: { sx: 1 + q, sy: 1 - q * 0.6, rot: r }, fore: { sx: 1 + qf, sy: 1 - qf * 0.5 } };
}
