// Rig 2 (docs/rigging.md): inverse kinematics for 2D cut-out rigs. Pure maths, no drawing, no state.
// Angles in radians, the canvas's space (x right, y down, so a positive angle turns clockwise on screen).
//
//   twoBone(root, target, l1, l2, { bend, soft })  an arm or a leg reaching a point, solved exactly
//       (the law of cosines, never iterated). `bend` +1 or -1 picks the side the elbow or knee folds to
//       (Maya's rotate-plane pole: it never flips); `soft` eases the last of the reach (Spine's softness)
//       so the limb never snaps straight. No stretch, ever (the player's no squash/stretch rule).
//       -> { a1, a2, mid, end, d, reached }: a1 the first bone's angle, a2 the second's turn on it.
//   bendFrom(root, mid, end)                       the bend side an FK pose already has (for snapping).
//   blendAngles(fk, ik, w)                         FK to IK per bone, the short way round.
//   fkEnd(root, a1, a2, l1, l2)                    where an FK pose puts the hand (IK target to snap to).
//   fabrik(points, lengths, target, { iters, limits, rest })  a longer chain (a neck, a tail, a tentacle)
//       reaching a point: FABRIK, root fixed, each joint kept inside its limit; returns new points.
//   chainAngles(points)                            a chain's points as [first angle, then each turn].
//   lookShares(turn, shares, limits)               one look shared down a chain (eyes, head, neck,
//       chest), each taking its share up to its own limit, what a part can't take passed to the next.

export const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// The short way round from a to b.
export const angDiff = (a, b) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};

export function twoBone(root, target, l1, l2, { bend = 1, soft = 0.04 } = {}) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  let d = Math.hypot(dx, dy);
  const L = l1 + l2;
  const base = d > 1e-9 ? Math.atan2(dy, dx) : 0;
  // (Softness: inside L - s the reach is exact; past it the reach eases toward L and never gets there.)
  const s = Math.max(0, soft) * L;
  let reached = true;
  if (s > 0 && d > L - s) {
    const x = d - (L - s);
    d = L - s + s * (1 - Math.exp(-x / s));
    reached = false;
  } else if (d > L) {
    d = L;
    reached = false;
  }
  // (Too close to fold that far: kept just outside the shortest the two bones can make.)
  const dmin = Math.abs(l1 - l2) + 1e-6;
  if (d < dmin) {
    d = dmin;
    reached = false;
  }
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const cosB = clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1);
  const alpha = Math.acos(cosA);
  const beta = Math.acos(cosB);
  const sgn = bend >= 0 ? 1 : -1;
  const a1 = base - sgn * alpha;
  const a2 = sgn * (Math.PI - beta);
  const mid = [root[0] + Math.cos(a1) * l1, root[1] + Math.sin(a1) * l1];
  const end = [mid[0] + Math.cos(a1 + a2) * l2, mid[1] + Math.sin(a1 + a2) * l2];
  return { a1, a2, mid, end, d, reached };
}

// Which side a pose's middle joint folds to: +1 or -1 (as twoBone's `bend`).
export function bendFrom(root, mid, end) {
  const cross = (mid[0] - root[0]) * (end[1] - root[1]) - (mid[1] - root[1]) * (end[0] - root[0]);
  return cross >= 0 ? 1 : -1;
}

export function fkEnd(root, a1, a2, l1, l2) {
  const mid = [root[0] + Math.cos(a1) * l1, root[1] + Math.sin(a1) * l1];
  return { mid, end: [mid[0] + Math.cos(a1 + a2) * l2, mid[1] + Math.sin(a1 + a2) * l2] };
}

// FK to IK, each bone's angle eased the short way round (w 0: all FK, 1: all IK).
export function blendAngles(fk, ik, w) {
  return fk.map((a, i) => a + angDiff(a, ik[i]) * w);
}

// A chain's points as angles: the first bone's own, then each joint's turn on the one before.
export function chainAngles(pts) {
  const out = [];
  let prev = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
    out.push(i === 1 ? a : angDiff(prev, a));
    prev = a;
  }
  return out;
}

// FABRIK: the chain's root stays put, its tip reaches for the target (or as near as it can), every bone
// keeping its length; `limits[i]` (radians) is how far joint i may turn from `rest[i]` (that joint's turn
// at rest, from chainAngles), so a neck or a tail can't kink. Deterministic: a fixed number of passes.
export function fabrik(points, lengths, target, { iters = 10, limits = null, rest = null, tol = 0.01 } = {}) {
  const n = points.length;
  const p = points.map((q) => [q[0], q[1]]);
  const root = [p[0][0], p[0][1]];
  const total = lengths.reduce((s, l) => s + l, 0);
  const far = Math.hypot(target[0] - root[0], target[1] - root[1]) >= total;
  const put = (from, toward, len) => {
    const dx = toward[0] - from[0];
    const dy = toward[1] - from[1];
    const d = Math.hypot(dx, dy) || 1e-9;
    return [from[0] + (dx / d) * len, from[1] + (dy / d) * len];
  };
  const limit = () => {
    if (!limits) return;
    let prev = null;
    for (let i = 1; i < n; i++) {
      const a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]);
      if (i === 1) {
        prev = a;
        continue;
      }
      const lim = limits[i - 1] ?? Infinity;
      const r0 = rest?.[i - 1] ?? 0;
      const turn = clamp(angDiff(prev, a) - r0, -lim, lim) + r0;
      const na = prev + turn;
      p[i] = [p[i - 1][0] + Math.cos(na) * lengths[i - 1], p[i - 1][1] + Math.sin(na) * lengths[i - 1]];
      prev = na;
    }
  };
  if (far && !limits) {
    for (let i = 1; i < n; i++) p[i] = put(p[i - 1], target, lengths[i - 1]);
    return p;
  }
  for (let it = 0; it < iters; it++) {
    p[n - 1] = [target[0], target[1]];
    for (let i = n - 2; i >= 0; i--) p[i] = put(p[i + 1], p[i], lengths[i]);
    p[0] = [root[0], root[1]];
    for (let i = 1; i < n; i++) p[i] = put(p[i - 1], p[i], lengths[i - 1]);
    limit();
    if (Math.hypot(p[n - 1][0] - target[0], p[n - 1][1] - target[1]) < tol) break;
  }
  return p;
}

// One look shared down a chain: `turn` (radians) split by `shares` (summing to about 1), each part
// capped at its `limits[i]`; whatever a part can't take goes on to the next one down.
export function lookShares(turn, shares, limits) {
  const out = [];
  let carry = 0;
  for (let i = 0; i < shares.length; i++) {
    const want = turn * shares[i] + carry;
    const lim = limits?.[i] ?? Infinity;
    out.push(clamp(want, -lim, lim));
    carry = want - out[i];
  }
  return out;
}
