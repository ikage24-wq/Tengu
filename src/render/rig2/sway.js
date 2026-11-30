// Rig 2 (docs/rigging.md section 11): the physics for loose parts (hair locks, tails, ears, ribbons, capes,
// charms) and soft masses (a belly, a bust, cheeks), on a fixed clock. Built from Live2D's pendulum physics
// (length, ease of swing, reaction, convergence) and Spine's physics constraints (inertia, strength,
// damping, mass, wind, gravity, mix), as angles and offsets only: a part's picture is never redrawn, its
// bone just turns (the speed rules).
//
//   const sw = makeSway({ lock: { segs: [6, 6, 5], strength: 160, damping: 11, inertia: 1, hang: 30,
//                                 limit: 0.5, react: [1, 1.15, 1.3], hit: 1.5, collide: ['head'] },
//                         belly: { kind: 'jiggle', strength: 260, damping: 16, inertia: 0.6, limit: 1.4 } });
//   each frame:
//     sw.step(dt, {
//       lock:  { root: [x, y], pose: [a0, a1, a2], hold: [h0, h1, h2] },   // world space; pose/hold: each
//                                                                           // segment's world angle drawn,
//                                                                           // and the one gravity hangs it to
//       belly: { root: [x, y] },
//       colliders: { head: [x, y, r] },                                    // circles, world space
//       wind: 0,                                                           // the room's wind (px/s^2)
//     });
//     sw.out('lock')  -> each segment's added turn (radians), to lay on its drawn angle
//     sw.out('belly') -> [dx, dy] (px)
//
// A chain is a pendulum per segment, each hanging from the tip of the one before (multi-stage: a child
// reacts to its parent's swing). Forces on segment i (angle th: its turn off the drawn pose):
//   strength  pulls it back to the drawn pose (high: pinned hair that only stirs; the player's rule)
//   hang      pulls its world angle toward `hold` (gravity: hair keeps hanging when the head tilts)
//   inertia   how much its base's real acceleration swings it (the body's walk, a jump, a knockback)
//   react     per segment: how much more a child reacts than its parent (Live2D's reaction time)
//   damping   calms it (and `dampFast` calms fast swings most: Spine's damping)
//   wind      the room's wind on it, times the chain's `wind` (0..1)
//   limit     how far it may turn off its pose (radians; it never swings out: Live2D's output past 100%)
//   hit, collide  its tip kept out of the named circles, grown by `hit` (spring bones' hit radius)
//   mix       how much of the swing is shown (keyable: stiffen during a big move)
// Fixed 120 Hz steps, the frame's time clamped (a lag spike never blows it up), inputs eased across the
// steps, the output eased between the last two steps (smooth at 30, 60 or 144 frames a second). A jump of
// the root bigger than `teleport` resets the chain instead of flinging it. Deterministic: no randomness.
// Baking: sw.record() starts keeping every step; sw.bake() returns the take; sw.play(take) plays it back
// (cutscenes, films) and sw.play(null) goes back to live physics; sw.preroll(frame, s) settles it first.

export const STEP = 1 / 120;
// (how fast a felt acceleration catches up: a time constant of 1/30 s, a frame at 30 frames a second)
const SMOOTH = 1 - Math.exp(-STEP * 30);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const wrap = (d) => {
  d %= TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};

const CHAIN = { strength: 140, damping: 10, dampFast: 0.015, inertia: 1, hang: 0, wind: 0.5, limit: 0.6, hit: 0, mix: 1, teleport: 160 };
const JIGGLE = { strength: 240, damping: 15, inertia: 0.6, limit: 2, mix: 1, teleport: 160, gravity: 0 };

export function makeSway(defs) {
  const C = {};
  for (const [name, d0] of Object.entries(defs)) {
    if (d0.kind === 'jiggle') {
      C[name] = { name, kind: 'jiggle', d: { ...JIGGLE, ...d0 }, s: { x: 0, y: 0, vx: 0, vy: 0 }, px: 0, py: 0, hist: null };
      continue;
    }
    const d = { ...CHAIN, ...d0 };
    const n = d.segs.length;
    const arr = (v, def) => Array.from({ length: n }, (_, i) => (Array.isArray(v) ? v[i] ?? v[v.length - 1] : v ?? def));
    d.limits = arr(d.limit, 0.6);
    d.reacts = arr(d.react, 1);
    C[name] = { name, kind: 'chain', d, th: new Float64Array(n), om: new Float64Array(n), prev: new Float64Array(n), hist: null };
  }
  let acc = 0;
  let last = null;
  let take = null;
  let playing = null;
  let kPlay = 0;
  const mixes = {};

  // A frame's inputs at s (0: the last frame's, 1: this one's), so the steps between move smoothly.
  const lerpIn = (a, b, s) => {
    if (!a) return b;
    const out = {};
    for (const [k, v] of Object.entries(b)) {
      const u = a[k];
      if (k === 'colliders') {
        out[k] = {};
        for (const [ck, cv] of Object.entries(v)) {
          const cu = u?.[ck];
          out[k][ck] = cu ? cv.map((x, i) => cu[i] + (x - cu[i]) * s) : cv;
        }
      } else if (k === 'wind') out[k] = (u ?? v) + (v - (u ?? v)) * s;
      else if (v && typeof v === 'object' && v.root) {
        if (!u?.root) {
          out[k] = v;
          continue;
        }
        const o = { root: [u.root[0] + (v.root[0] - u.root[0]) * s, u.root[1] + (v.root[1] - u.root[1]) * s] };
        for (const key of ['pose', 'hold']) if (v[key]) o[key] = v[key].map((x, i) => (u[key]?.[i] == null ? x : u[key][i] + wrap(x - u[key][i]) * s));
        out[k] = o;
      } else out[k] = v;
    }
    return out;
  };

  function stepChain(c, f, colliders, wind) {
    const { d, th, om, prev } = c;
    const n = d.segs.length;
    prev.set(th);
    if (!f?.root || !f.pose) return;
    // Each segment's base, from the root along the chain as it hangs now.
    const bases = [];
    let bx = f.root[0];
    let by = f.root[1];
    for (let i = 0; i < n; i++) {
      bases.push([bx, by]);
      const a = f.pose[i] + th[i];
      bx += Math.cos(a) * d.segs[i];
      by += Math.sin(a) * d.segs[i];
    }
    // (Their accelerations, from where each base was the last two steps, smoothed over a few steps: a
    // frame's motion arrives in one lump at 30 frames a second and spread out at 144, and the swing
    // must look the same either way.)
    const h = c.hist;
    const raw = bases.map((b, i) => (h && h[1] ? [(b[0] - 2 * h[0][i][0] + h[1][i][0]) / (STEP * STEP), (b[1] - 2 * h[0][i][1] + h[1][i][1]) / (STEP * STEP)] : [0, 0]));
    c.hist = [bases, h ? h[0] : null];
    c.acc ??= raw.map(() => [0, 0]);
    const accel = raw.map((r, i) => {
      const s = c.acc[i];
      s[0] += (r[0] - s[0]) * SMOOTH;
      s[1] += (r[1] - s[1]) * SMOOTH;
      return s;
    });
    for (let i = 0; i < n; i++) {
      const a = f.pose[i] + th[i];
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const l = Math.max(1, d.segs[i]);
      const [ax, ay] = accel[i];
      // (A pendulum on an accelerating base swings the other way: u x (-A) over its length.)
      let alpha = (d.inertia * d.reacts[i] * (uy * ax - ux * ay)) / l;
      alpha -= d.strength * th[i];
      if (d.hang && f.hold) alpha -= d.hang * wrap(a - f.hold[i]);
      alpha -= (uy * wind * d.wind) / l;
      alpha -= d.damping * om[i] + d.dampFast * om[i] * Math.abs(om[i]);
      om[i] += alpha * STEP;
      th[i] += om[i] * STEP;
      const lim = d.limits[i];
      if (th[i] > lim) {
        th[i] = lim;
        if (om[i] > 0) om[i] *= -0.15;
      } else if (th[i] < -lim) {
        th[i] = -lim;
        if (om[i] < 0) om[i] *= -0.15;
      }
    }
    // (Kept out of the circles it may not pass: its tip turned away about its base, a little at a time.)
    if (d.collide?.length && colliders) {
      let cx = f.root[0];
      let cy = f.root[1];
      for (let i = 0; i < n; i++) {
        const tip = (t) => [cx + Math.cos(f.pose[i] + t) * d.segs[i], cy + Math.sin(f.pose[i] + t) * d.segs[i]];
        for (const name of d.collide) {
          const col = colliders[name];
          if (!col) continue;
          const [ox, oy, r0] = col;
          const r = r0 + (d.hit ?? 0);
          const inside = (t) => {
            const [x, y] = tip(t);
            return Math.hypot(x - ox, y - oy) < r;
          };
          if (!inside(th[i])) continue;
          // (turn away from the circle's middle: the side its tip already leans to)
          const [x, y] = tip(th[i]);
          const a = f.pose[i] + th[i];
          const side = Math.cos(a) * (y - oy) - Math.sin(a) * (x - ox) > 0 ? 1 : -1;
          let t = th[i];
          for (let k = 0; k < 24 && inside(t); k++) t += side * 0.04;
          th[i] = clamp(t, -d.limits[i], d.limits[i]);
          if (om[i] * side < 0) om[i] = 0;
        }
        const a = f.pose[i] + th[i];
        cx += Math.cos(a) * d.segs[i];
        cy += Math.sin(a) * d.segs[i];
      }
    }
  }

  function stepJiggle(c, f) {
    const { d, s } = c;
    c.px = s.x;
    c.py = s.y;
    if (!f?.root) return;
    const h = c.hist;
    const raw = h && h[1] ? [(f.root[0] - 2 * h[0][0] + h[1][0]) / (STEP * STEP), (f.root[1] - 2 * h[0][1] + h[1][1]) / (STEP * STEP)] : [0, 0];
    c.hist = [[f.root[0], f.root[1]], h ? h[0] : null];
    const A = (c.acc ??= [0, 0]);
    A[0] += (raw[0] - A[0]) * SMOOTH;
    A[1] += (raw[1] - A[1]) * SMOOTH;
    const ax = -d.inertia * A[0] - d.strength * s.x - d.damping * s.vx;
    const ay = -d.inertia * A[1] - d.strength * s.y - d.damping * s.vy + d.gravity;
    s.vx += ax * STEP;
    s.vy += ay * STEP;
    s.x += s.vx * STEP;
    s.y += s.vy * STEP;
    const r = Math.hypot(s.x, s.y);
    if (r > d.limit) {
      s.x *= d.limit / r;
      s.y *= d.limit / r;
      const out = (s.vx * s.x + s.vy * s.y) / (d.limit * d.limit);
      if (out > 0) {
        s.vx -= out * s.x * 1.15;
        s.vy -= out * s.y * 1.15;
      }
    }
  }

  function resetOne(c) {
    if (c.kind === 'jiggle') {
      Object.assign(c.s, { x: 0, y: 0, vx: 0, vy: 0 });
      c.px = 0;
      c.py = 0;
    } else {
      c.th.fill(0);
      c.om.fill(0);
      c.prev.fill(0);
    }
    c.hist = null;
    c.acc = null;
  }

  function fixedStep(f) {
    const colliders = f.colliders;
    const wind = f.wind ?? 0;
    for (const c of Object.values(C)) {
      const fi = f[c.name];
      if (c.kind === 'jiggle') stepJiggle(c, fi);
      else stepChain(c, fi, colliders, wind);
    }
    if (take) take.push(snapshot());
  }
  const snapshot = () => {
    const o = {};
    for (const c of Object.values(C)) o[c.name] = c.kind === 'jiggle' ? [c.s.x, c.s.y] : Array.from(c.th);
    return o;
  };

  const sw = {
    STEP,
    chains: C,
    // One frame: as many fixed steps as the time asks (at most 0.1 s of them), the inputs eased in.
    step(dt, frame) {
      acc += Math.min(Math.max(0, dt), 0.1);
      const steps = Math.floor(acc / STEP + 1e-9);
      acc -= steps * STEP;
      if (playing) {
        kPlay += steps;
        return;
      }
      // (a teleport, a respawn, a scene cut: that chain starts afresh where it is now, not eased there)
      let from = last;
      if (last) {
        for (const c of Object.values(C)) {
          const a = last[c.name]?.root;
          const b = frame[c.name]?.root;
          if (a && b && Math.hypot(b[0] - a[0], b[1] - a[1]) > c.d.teleport) {
            resetOne(c);
            from = { ...from, [c.name]: frame[c.name] };
          }
        }
      }
      for (let k = 1; k <= steps; k++) fixedStep(lerpIn(from, frame, k / steps));
      last = frame;
    },
    // A chain's swing now: per segment turns (radians), or a jiggle's [dx, dy]; eased between steps.
    out(name) {
      const c = C[name];
      if (!c) return null;
      const mix = mixes[name] ?? c.d.mix;
      if (playing) {
        // (the same one-step lag and easing as live, so a take plays back exactly as it was recorded)
        const end = playing.length - 1;
        const i1 = Math.min(end, kPlay);
        const i0 = kPlay > end ? end : Math.max(0, i1 - 1);
        const u = acc / STEP;
        const a = playing[i0][name];
        const b = playing[i1][name];
        return a.map((v, j) => (v + (b[j] - v) * u) * mix);
      }
      const u = acc / STEP;
      if (c.kind === 'jiggle') return [(c.px + (c.s.x - c.px) * u) * mix, (c.py + (c.s.y - c.py) * u) * mix];
      return Array.from(c.th, (v, i) => (c.prev[i] + (v - c.prev[i]) * u) * mix);
    },
    // How much of a chain's swing shows (a move can stiffen it), eased by the caller.
    setMix(name, v) {
      mixes[name] = v;
    },
    reset(name) {
      for (const c of Object.values(C)) if (!name || c.name === name) resetOne(c);
      acc = 0;
      last = null;
    },
    // Settle before a scene starts: `s` seconds of steps on this frame's inputs.
    preroll(frame, s = 1.5) {
      last = frame;
      for (let k = 0; k < Math.round(s / STEP); k++) fixedStep(frame);
    },
    record() {
      take = [snapshot()];
    },
    bake() {
      const t = take;
      take = null;
      return t;
    },
    play(t) {
      playing = t;
      kPlay = 0;
      acc = 0;
    },
    // Everything at rest? (the settle check: every turn and speed under a hair's breadth)
    settled(eps = 0.002) {
      for (const c of Object.values(C)) {
        if (c.kind === 'jiggle') {
          if (Math.hypot(c.s.x, c.s.y) > eps * 20 || Math.hypot(c.s.vx, c.s.vy) > eps * 60) return false;
        } else if (c.th.some((v) => Math.abs(v) > eps) || c.om.some((v) => Math.abs(v) > eps * 10)) return false;
      }
      return true;
    },
  };
  return sw;
}
