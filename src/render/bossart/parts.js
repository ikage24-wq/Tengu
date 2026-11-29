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
        const v0 = st[key + 'V'] ?? 0;
        const v = v0 + ((g - x) * k - v0 * c) * dt;
        st[key + 'V'] = v;
        st[key] = x + v * dt;
        out[n] = test && test[n] != null ? test[n] : st[key];
        // A chain (d.chain: how many joints, the first being the part itself): each joint further out has its
        // own softer spring about its parent, and when its parent's swing speeds up or slows it is thrown the
        // other way (d.lag: how much), so it trails behind and whips through after: a tail, a lock of hair, an
        // ear's tip, a ribbon. Its goal: goal['name#i'] (0, straight on from its parent, if none); its turn
        // is relative to its parent's. out['nameChain'] = [root, j1, j2, ...] (each relative to the last).
        if (d.chain > 1) {
          const chain = [out[n]];
          let dvParent = v - v0;
          for (let i = 1; i < d.chain; i++) {
            const ki = k * (d.soften ?? 0.82) ** i;
            const ci = 2 * Math.sqrt(ki) * (d.z ?? 0.5);
            const kk = `pt_${n}#${i}`;
            let gi = goal[`${n}#${i}`] ?? 0;
            if (over && over[`${n}#${i}`] != null) gi = over[`${n}#${i}`];
            const lim = d.seg ?? (d.max != null ? Math.abs(d.max) * 0.7 : 0.6);
            gi = clamp(gi, -lim, lim);
            const xi = Number.isFinite(st[kk]) ? st[kk] : gi;
            const vi0 = st[kk + 'V'] ?? 0;
            const vi = vi0 + ((gi - xi) * ki - vi0 * ci) * dt - dvParent * (d.lag ?? 0.6);
            st[kk + 'V'] = vi;
            st[kk] = clamp(xi + vi * dt, -lim * 1.6, lim * 1.6);
            chain.push(test && test[`${n}#${i}`] != null ? test[`${n}#${i}`] : st[kk]);
            dvParent = vi - vi0;
          }
          out[`${n}Chain`] = chain;
        }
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

// Bending things along a chain of joints (2026-11-29, the player: "the rig is very simple, it needs to have waaay
// more bones that can cover each body part"). The chain runs from `root` along `dir` (a unit vector); `cuts` is
// each joint's distance from the root (the first 0); `angles` each joint's turn on top of the joints before it.
//
// bendMap(...) -> (p) => p': for a live drawing: each of its points carried round every joint before it, each
// joint's turn eased in over a short stretch about it (`soft`), so the shape bends smoothly with no seam.
export function bendMap(root, dir, cuts, angles, soft = 3) {
  const [dx, dy] = dir;
  const n = Math.min(cuts.length, angles.length);
  const J = cuts.map((c) => [root[0] + dx * c, root[1] + dy * c]);
  const ss = (u) => {
    const v = Math.max(0, Math.min(1, u));
    return v * v * (3 - 2 * v);
  };
  return ([px, py]) => {
    const s = (px - root[0]) * dx + (py - root[1]) * dy;
    let x = px;
    let y = py;
    for (let k = n - 1; k >= 0; k--) {
      const w = k === 0 ? 1 : ss((s - (cuts[k] - soft / 2)) / soft);
      const an = angles[k] * w;
      if (!an) continue;
      const c = Math.cos(an);
      const sn = Math.sin(an);
      const ox = x - J[k][0];
      const oy = y - J[k][1];
      x = J[k][0] + ox * c - oy * sn;
      y = J[k][1] + ox * sn + oy * c;
    }
    return [x, y];
  };
}
// bendDraw(...): for a picture (a piece) or any drawing that can't be bent point by point: `draw()` draws it
// whole and straight; it is drawn in thin bands across its length, each joint's turn spread over several bands
// about it (so no band turns more than a hair from the next and no step shows), each band carried round every
// joint before it. The bands overlap a little (`ov`).
export function bendDraw(ctx, root, dir, cuts, angles, draw, { ov = 0.6, far = 160, steps = 4, soft = 3 } = {}) {
  const [dx, dy] = dir;
  const nx = -dy;
  const ny = dx;
  const n = Math.min(cuts.length, angles.length);
  ctx.save();
  aboutPivot(ctx, root[0] + dx * cuts[0], root[1] + dy * cuts[0], angles[0] ?? 0);
  // (a chain always drawn in its bands, even lying straight: the same drawing every frame, so nothing about
  // it changes as it starts or stops bending)
  if (n <= 1) {
    draw();
    ctx.restore();
    return;
  }
  // each joint's turn split into `steps` small turns over `soft` about it
  const sub = [];
  for (let k = 1; k < n; k++) for (let j = 0; j < steps; j++) sub.push([cuts[k] - soft / 2 + (soft * (j + 0.5)) / steps, angles[k] / steps]);
  const P = (s, t) => [root[0] + dx * s + nx * t, root[1] + dy * s + ny * t];
  for (let i = 0; i <= sub.length; i++) {
    ctx.save();
    for (let k = 0; k < i; k++) {
      const [jx, jy] = P(sub[k][0], 0);
      aboutPivot(ctx, jx, jy, sub[k][1]);
    }
    const s0 = i === 0 ? -far : sub[i - 1][0] - ov;
    const s1 = i === sub.length ? far : sub[i][0] + ov;
    ctx.beginPath();
    ctx.moveTo(...P(s0, -far));
    ctx.lineTo(...P(s1, -far));
    ctx.lineTo(...P(s1, far));
    ctx.lineTo(...P(s0, far));
    ctx.closePath();
    ctx.clip();
    draw();
    ctx.restore();
  }
  ctx.restore();
}

// bendPiece(...): a piece (a picture) bent along a chain that runs up or down it (a lock of hair, an ear): drawn
// in thin rows across it, each row a slice of its picture (no clipping: cheap), each row carried round every
// joint above it. `joints`: each joint's point [x, y] in the piece's units, in order from the root (the first)
// along the chain; `angles`: each joint's turn on top of those before it. Each joint's turn is spread over a
// few rows about it (`soft`, `steps`) so no step shows; the turn's pivot follows the chain's centre line.
// `rows(y0, y1)` draws those rows of the piece (kit.js drawPieceRows); `top`, `bottom` its whole height.
export function bendPiece(ctx, rows, joints, angles, top, bottom, { soft = 3, steps = 3, ov = 0.35 } = {}) {
  const n = Math.min(joints.length, angles.length);
  const [rx, ry] = joints[0];
  ctx.save();
  aboutPivot(ctx, rx, ry, angles[0] ?? 0);
  if (n <= 1) {
    rows(top, bottom);
    ctx.restore();
    return;
  }
  const down = joints[n - 1][1] >= ry ? 1 : -1;
  const xAt = (y) => {
    for (let i = 0; i < n - 1; i++) {
      const [x0, y0] = joints[i];
      const [x1, y1] = joints[i + 1];
      if ((y - y0) * down >= 0 && (y - y1) * down <= 0) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0 || 1);
    }
    return (y - ry) * down < 0 ? joints[0][0] : joints[n - 1][0];
  };
  // the small turns, in order along the chain: [y, angle]
  const sub = [];
  for (let k = 1; k < n; k++) for (let j = 0; j < steps; j++) sub.push([joints[k][1] + down * (-soft / 2 + (soft * (j + 0.5)) / steps), angles[k] / steps]);
  const ends = [down > 0 ? top : bottom, ...sub.map((q) => q[0]), down > 0 ? bottom : top];
  for (let i = 0; i <= sub.length; i++) {
    ctx.save();
    for (let k = 0; k < i; k++) aboutPivot(ctx, xAt(sub[k][0]), sub[k][0], sub[k][1]);
    const a = ends[i] - down * (i === 0 ? 0 : ov);
    const b = ends[i + 1] + down * (i === sub.length ? 0 : ov);
    rows(Math.min(a, b), Math.max(a, b));
    ctx.restore();
  }
  ctx.restore();
}
