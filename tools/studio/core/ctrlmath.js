// Tengu Studio's control rigs (docs/rigging.md section 20): the small 2D maths the core (core/ctrl.js) and every rig
// type share. Points [x, y] in a rig's own space (game px, y down, the feet's ground point at 0, 0); angles in radians
// unless a name says degrees (control values are kept in degrees, as the rigs' channels are); a frame { x, y, r } is
// a place and a turn: a point p given in the frame lies at (x, y) + p turned by r.

export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const wrapDeg = (d) => {
  const v = (((d + 180) % 360) + 360) % 360;
  return v - 180;
};
// the short way round from a to b (radians)
export const angDiff = (a, b) => wrap(b - a);
// an angle in degrees brought within half a turn of `near` (so a key or a sample never spins the long way round)
export const nearDeg = (d, near) => near + wrapDeg(d - near);
export const rot = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
export const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const scale = (p, k) => [p[0] * k, p[1] * k];
export const len = (p) => Math.hypot(p[0], p[1]);
export const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const lerp = (a, b, u) => a + (b - a) * u;
export const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
export const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
export const unit = (p) => {
  const l = Math.hypot(p[0], p[1]);
  return l > 1e-12 ? [p[0] / l, p[1] / l] : [1, 0];
};

export const IDENT = Object.freeze({ x: 0, y: 0, r: 0 });
// a point in frame F out into the space F lies in, and back
export const toFrame = (F, p) => {
  const q = rot(p, F.r);
  return [F.x + q[0], F.y + q[1]];
};
export const fromFrame = (F, p) => rot([p[0] - F.x, p[1] - F.y], -F.r);
// frame B (given in A) as a frame in A's own outer space
export const compose = (A, B) => {
  const o = toFrame(A, [B.x, B.y]);
  return { x: o[0], y: o[1], r: A.r + B.r };
};
// a part's matrix [a, b, c, d, e, f] (the rig's own: render/mobs/rig.js) as a frame, a point through it, its turn
export const frameOfMat = (M) => ({ x: M[4], y: M[5], r: Math.atan2(M[1], M[0]) });
export const apply = (M, p) => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
export const matAng = (M) => Math.atan2(M[1], M[0]);
// a bone's turn from hanging straight down (the legs' own way of measuring: render/mobs/blankrigs.js), and back
export const aimDown = (p, q) => Math.atan2(-(q[0] - p[0]), q[1] - p[1]);
export const downBy = (th, L) => [-Math.sin(th) * L, Math.cos(th) * L];
// a 0..1 ease in and out
export const smooth01 = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
