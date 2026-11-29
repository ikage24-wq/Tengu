// A boss's parts rig (2026-11-29, the player: "rig pretty much everything for easier animations").
//
// Every loose piece of a boss (ears, tufts, side locks, fringe, glasses, a bow or cravat, tails, coat tails,
// props, a lantern's swing, an effect's strength) is a named part: one number (an angle in radians about the
// part's own pivot, or an offset / strength where its doc says so) driven by its own spring, so it lags,
// overshoots a touch and settles (follow-through) after the body moves.
//
// How a boss uses it:
//   const PARTS = makeParts({ tuftL: { k: 160, z: 0.45, doc: 'left ear tuft, + leans out' }, ... });
//   in pose():  const goal = { tuftL: -q.jig * 0.3, ... };   // the follow-through the body asks for
//               a.parts = PARTS.step(m, a, st, goal, dt);    // springs every part, applies overrides
//   in drawing: rotate about the pivot by a.parts.tuftL.
//
// How an animation moves a part (no drawing code needed):
//   - inside the boss's pose():   goal.tuftL = 0.4           (the spring eases it there)
//   - from outside (moves, cutscenes, fights):  m.parts = { tuftL: 0.4, lamp: -0.6 }  (held while set)
//   - a quick jolt:               PARTS.kick(st, 'tuftL', 6) (adds speed; the spring brings it home)
//   - sheets and tests:           m.partTest = { tuftL: 0.4 } (set straight, no spring)
// PARTS.list() gives every part's name, range and doc, for tools and pose sheets.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeParts(defs) {
  const names = Object.keys(defs);
  return {
    names,
    defs,
    list: () => names.map((n) => ({ name: n, ...defs[n] })),
    kick(st, name, v) {
      const key = `pt_${name}V`;
      st[key] = (st[key] ?? 0) + v;
    },
    step(m, a, st, goal, dt) {
      const out = {};
      const over = m?.parts ?? null;
      const test = m?.partTest ?? null;
      for (const n of names) {
        const d = defs[n];
        let g = goal[n] ?? d.rest ?? 0;
        if (over && over[n] != null) g = over[n];
        if (d.min != null || d.max != null) g = clamp(g, d.min ?? -Infinity, d.max ?? Infinity);
        const k = d.k ?? 120;
        // (z: the damping ratio; low = springy, 1 = no overshoot)
        const c = 2 * Math.sqrt(k) * (d.z ?? 0.5);
        const key = `pt_${n}`;
        const x = Number.isFinite(st[key]) ? st[key] : g;
        const v = (st[key + 'V'] ?? 0) + ((g - x) * k - (st[key + 'V'] ?? 0) * c) * dt;
        st[key + 'V'] = v;
        st[key] = x + v * dt;
        out[n] = test && test[n] != null ? test[n] : st[key];
      }
      return out;
    },
  };
}

// Rotate the drawing about a pivot by an angle (for a part's draw).
export function aboutPivot(ctx, px, py, ang) {
  if (!ang) return;
  ctx.translate(px, py);
  ctx.rotate(ang);
  ctx.translate(-px, -py);
}
