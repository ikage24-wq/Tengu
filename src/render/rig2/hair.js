// Rig 2 (docs/rigging.md section 8): the hair rig. A hairdo is a list of locks, each a chain of segments
// rooted on the scalp (inside the hairline, so a lock never leaves its root), each group with its own feel
// (Live2D's pendulum settings per group, Spine's physics names): bangs stiff and pinned, side locks
// medium, back hair slow and heavy, long hair and ponytails multi-stage and heavy at the tip, braids
// rope-like, an ahoge springy. They run on rig2/sway.js's fixed clock, fed the head's real motion through
// the world, and hang back toward world-down when the head tilts (`hang`). Side locks are kept out of the
// face (a circle they can't swing into); bangs lie over the face by design and only stir.
//
//   const hair = makeHairRig(locks, { R })   R: the head's radius (px); a lock's numbers are in head radii
//     lock: { name, kind, root: [x, y] (head space: centre 0, 0, radius 1, y down), dir (radians, the
//             lock's first segment's way at rest, head space), segs: [lengths], curl: [turn per joint],
//             width: [at the root, at the tip], side: -1 | 1, layer: 'back' | 'front' }
//   each frame: hair.step(dt, head, wind)   head: { x, y, ang, flip } the head's centre in the world, turn
//   hair.points(name, head) -> the lock's joints in the head's drawing space (for its drawer)
//   hair.bake() / hair.play(take) / hair.preroll(head) / hair.reset(): as rig2/sway.js

import { makeSway } from './sway.js';

export const HAIR_FEEL = {
  front: { strength: 280, damping: 17, inertia: 0.5, hang: 8, limit: 0.16, react: [1, 1.2, 1.4], wind: 0.25 },
  side: { strength: 150, damping: 12, inertia: 0.85, hang: 26, limit: 0.34, react: [1, 1.15, 1.3, 1.45], wind: 0.45 },
  back: { strength: 120, damping: 12, inertia: 0.7, hang: 34, limit: 0.22, react: [1, 1.1, 1.2], wind: 0.35 },
  long: { strength: 62, damping: 7.5, inertia: 1, hang: 46, limit: 0.5, react: [1, 1.08, 1.16, 1.24, 1.32, 1.4, 1.5], wind: 0.6 },
  braid: { strength: 85, damping: 10, inertia: 0.9, hang: 52, limit: 0.36, react: [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3], wind: 0.3 },
  ahoge: { strength: 230, damping: 8, inertia: 1.25, hang: 0, limit: 0.45, react: [1, 1.6], wind: 0.5 },
  strand: { strength: 170, damping: 10, inertia: 1.1, hang: 14, limit: 0.42, react: [1, 1.3], wind: 0.6 },
};

export function makeHairRig(locks, { R }) {
  const defs = {};
  for (const L of locks) {
    const feel = { ...HAIR_FEEL[L.kind], ...(L.feel ?? {}) };
    defs[L.name] = { ...feel, segs: L.segs.map((s) => s * R), collide: L.kind === 'side' || L.kind === 'strand' ? ['face'] : [], hit: (L.width?.[1] ?? 0.08) * R * 0.5 };
  }
  const sw = makeSway(defs);
  // (a head-space point in the world, and a head-space angle as a world angle)
  const toWorld = (head, [x, y]) => {
    const c = Math.cos(head.ang);
    const s = Math.sin(head.ang);
    const lx = x * R * (head.flip ? -1 : 1);
    const ly = y * R;
    return [head.x + c * lx - s * ly, head.y + s * lx + c * ly];
  };
  const wAng = (head, a) => (head.flip ? Math.PI - a : a) + head.ang;
  // (each segment's way at rest, head space: the lock's first way, then each joint's curl)
  const restWays = (L) => {
    const out = [];
    let a = L.dir;
    for (let i = 0; i < L.segs.length; i++) {
      if (i) a += L.curl?.[i - 1] ?? 0;
      out.push(a);
    }
    return out;
  };
  const frameOf = (head, wind) => {
    const f = { wind, colliders: { face: [...toWorld(head, [0.08, 0.18]), R * 0.62] } };
    for (const L of locks) {
      const ways = restWays(L);
      const pose = ways.map((a) => wAng(head, a));
      // (hang: the way it falls with the head upright, so tipping the head it keeps hanging down)
      const hold = ways.map((a) => (head.flip ? Math.PI - a : a));
      f[L.name] = { root: toWorld(head, L.root), pose, hold };
    }
    return f;
  };
  return {
    sw,
    locks,
    step(dt, head, wind = 0) {
      sw.step(dt, frameOf(head, wind));
    },
    preroll(head, s = 1.5) {
      sw.preroll(frameOf(head, 0), s);
    },
    reset: () => sw.reset(),
    record: () => sw.record(),
    bake: () => sw.bake(),
    play: (take) => sw.play(take),
    // The lock's joints in head space (radius 1), its swing laid on its rest ways (mirrored when the head
    // faces left, since the drawing is mirrored too).
    points(name) {
      const L = locks.find((l) => l.name === name);
      const swing = sw.out(name) ?? [];
      const ways = restWays(L);
      const pts = [[L.root[0], L.root[1]]];
      let [x, y] = L.root;
      // (the world swing is mirrored back into the head's own drawing space by the caller's flip)
      for (let i = 0; i < ways.length; i++) {
        const a = ways[i] + (swing[i] ?? 0) * (this.flip ? -1 : 1);
        x += Math.cos(a) * L.segs[i];
        y += Math.sin(a) * L.segs[i];
        pts.push([x, y]);
      }
      return pts;
    },
    flip: false,
  };
}
