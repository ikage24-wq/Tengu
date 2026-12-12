// Lady Fubuki's own legs (2026-12-12): her copy of the blank bases' gait (render/mobs/blankgait.js), the same strut
// (its heel strike, toe peel, lift and swing curves, her heels' small roll), with feet of her own that never slide.
// The player, 2026-12-12: "it did a moonwalk" (a monster turning round mid-walk), and yes to rebuilding her feet. The
// shared gait worked out where each foot is from one walking phase run on by an eased speed; turning round, that phase
// ran on while the game held her still, and the turn kit folded her stride up to plant her feet (a.strideW), so her far
// foot swept along the ground (131 px/s) as her turn began. Here (tests/moonwalk.test.js; recipe in
// render/snowgirl/index.js walkOf):
//   - each foot has its own phase, run on by the ground she really covers (m.odo), so on a straight walk each is
//     exactly where the shared gait put it, and held still to turn round, a foot on the ground stays put;
//   - a foot on the ground is pinned: it moves back under her by exactly the ground she covers, the way she is
//     drawn facing; a lifted one swings (the shared swing curve) to a step ahead, or back down at its own place while
//     she is held on the spot, and always finishes its step, held or not;
//   - when her drawing changes sides, her feet trade places mirrored, each where it stood, with their phases;
//   - after a step taken while held, the two ease back to half a stride apart (only the one in the air hurries or
//     waits), so she never has both off the ground;
//   - her stride is never folded up for a turn (`a.strideW` is ignored: her feet are planted already).
// The same interface as the shared gait: step(m, a) first in her pose; bob, sink, headBob for the body; parts.

import { clamp } from '../mobs/rig.js';

const D2R = Math.PI / 180;
const ease01 = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
const wrap = (u) => ((u % 1) + 1) % 1;

// (`turn`: her turn round's seconds, the rig's spec.turn)
export function fubukiGait(K, { stride = 15, kick = 3, key = 'bg', walkSpeed = 20, run = 1.75, lean = null, roll = 1, turn = 0 } = {}) {
  const { rel, pv } = K;
  const LT = (K.J('kneeN')[1] - K.J('hipN')[1]) * K.SC;
  const LS = (K.J('ankN')[1] - K.J('kneeN')[1]) * K.SC;
  const L = LT + LS;
  const U = `${key}U`;
  const R = `${key}R`;
  const SK = `${key}K`;
  // (where each foot is: [x off its rest, lift, roll], set by step)
  const FK = `${key}Feet`;
  const par = (r, k = 1) => {
    const duty = 0.52 - 0.17 * r;
    const st = stride * k * (1 + (run - 1) * r);
    return { duty, reach: (st * duty) / 2, kk: kick * (1 + 1.3 * r), strike: (16 + 8 * r) * roll, peel: (30 + 22 * r) * roll, st };
  };
  // (the shared gait's foot, as it was: [x off its rest, lift, roll] at phase u (+ ph))
  function footAt(u, ph, r = 0, k = 1) {
    const { duty, reach, kk, strike, peel } = par(r, k);
    const q = wrap(u + ph);
    if (q < duty) {
      const s = q / duty;
      const pl = s > 0.7 ? (s - 0.7) / 0.3 : 0;
      return [reach - 2 * reach * s, 0.6 * pl * (kk / 3), s < 0.15 ? -strike * (1 - s / 0.15) : peel * pl];
    }
    const v = (q - duty) / (1 - duty);
    const lift = kk * Math.sin(Math.PI * ease01(v ** (0.7 - 0.2 * r))) + 0.6 * (kk / 3) * (1 - ease01(v / 0.25));
    return [-reach + 2 * reach * (0.5 - 0.5 * Math.cos(Math.PI * v)), lift, peel * (1 - v) ** 2 - strike * v ** 3];
  }
  const bobWalk = (u, lag = 0) => {
    const w = wrap(2 * u - 0.08 - lag);
    const tri = 1 - Math.abs(w - 0.5) * 2;
    return tri * tri * (3 - 2 * tri) * 0.4 + tri * 0.6;
  };
  const bobRun = (u, lag = 0) => 0.5 - 0.5 * Math.cos(Math.PI * 4 * (u - 0.18 - lag / 2) + Math.PI);
  const bobAt = (u, r, lag = 0) => bobWalk(u, lag) * (1 - r) + bobRun(u, lag) * r;
  const feetOf = (a) => a[FK] ?? { N: footAt(a[U] ?? 0, 0, a[R] ?? 0, a[SK] ?? 1), F: footAt(a[U] ?? 0, 0.5, a[R] ?? 0, a[SK] ?? 1) };
  // (how far her hips sink to let her planted feet reach the ground where they are)
  const sinkOf = (a) => {
    let s = 0;
    const ft = feetOf(a);
    for (const k of ['N', 'F']) {
      const [dx, lift] = ft[k];
      if (lift > 0.05) continue;
      s = Math.max(s, L - Math.sqrt(Math.max(0, L * L - dx * dx)));
    }
    return s;
  };
  const socketOf = (S, k) => {
    const [hx, hy] = rel('hip');
    const [ox, oy] = rel(`hip${k}`, 'hip');
    const r = (lean ? lean(S) : (S.tilt ?? 0)) * D2R;
    return [hx + (S.x ?? 0) + ox * Math.cos(r) - oy * Math.sin(r), hy - (S.lift ?? 0) - (S.hop ?? 0) + ox * Math.sin(r) + oy * Math.cos(r)];
  };
  const goalOf = (S, a, k) => {
    const [dx, lift] = feetOf(a)[k];
    const [x, y] = rel(`ank${k}`);
    const w = a.walkW ?? 0;
    return [x + dx * w + (S.x ?? 0) * 0.4 * (1 - w) + (S[`fx${k}`] ?? 0), y - lift * w - (S.hop ?? 0) - (S[`fy${k}`] ?? 0)];
  };
  function legOf(S, a, k) {
    const hip = socketOf(S, k);
    const goal = goalOf(S, a, k);
    const dx = goal[0] - hip[0];
    const dy = goal[1] - hip[1];
    const d0 = Math.hypot(dx, dy) || 1;
    const s0 = L * 0.96;
    const d = Math.max(0.4, d0 <= s0 ? d0 : s0 + (L - 0.001 - s0) * (1 - Math.exp(-(d0 - s0) / (L - s0))));
    const ankle = [hip[0] + (dx / d0) * d, hip[1] + (dy / d0) * d];
    const phi = Math.atan2(dy, dx);
    const ang = Math.acos(clamp((LT * LT + d * d - LS * LS) / (2 * LT * d), -1, 1));
    return { hip, knee: [hip[0] + LT * Math.cos(phi - ang), hip[1] + LT * Math.sin(phi - ang)], ankle };
  }
  const legsOf = (S, a) => {
    const c = a[`${key}Legs`];
    if (c?.S === S) return c;
    return (a[`${key}Legs`] = { S, F: legOf(S, a, 'F'), N: legOf(S, a, 'N') });
  };
  const aim = (p, q) => Math.atan2(-(q[0] - p[0]), q[1] - p[1]);

  return {
    L,
    footAt,
    // Her feet and the walking phase, from the ground she really covers. Call first.
    step(m, a) {
      const st = (a.mo.rig ??= {});
      const odo = (m.odo ?? 0) / (a.gaitScale ?? 1);
      const roam = (m.def?.speed ?? 0) / (a.gaitScale ?? 1);
      const k = clamp(roam / (stride * 2.6), 1, 1.5);
      // (no time passed (a paused game, the same moment drawn again for a check): all stays where it is)
      if (!(a.dt > 0) && st[U] != null && odo === st[`${key}Odo`]) {
        a[U] = st[U];
        a[R] = st[R];
        a[SK] = k;
        if (st[FK]) a[FK] = st[FK];
        return st[U];
      }
      const dt = Math.max(1e-3, a.dt);
      const ground = Math.abs(odo - (st[`${key}Odo`] ?? odo));
      const raw = Math.min(400, ground / dt);
      st[`${key}Odo`] = odo;
      st[`${key}V`] = (st[`${key}V`] ?? 0) + (raw - (st[`${key}V`] ?? 0)) * Math.min(1, dt * 5);
      const v = st[`${key}V`];
      const ws = Math.max(walkSpeed, roam / 1.15);
      const goal = a.moving ? clamp((v - ws * 1.2) / (ws * 0.55), 0, 1) : 0;
      st[R] = (st[R] ?? 0) + (goal - (st[R] ?? 0)) * Math.min(1, dt * 4);
      const r = st[R];
      const P = par(r, k);
      const D = P.duty;
      const reach = P.reach;
      // (the ground covered this frame, never more than half a stride: a teleport is not a step)
      const d = Math.min(P.st * 0.5, ground);
      const W = (st[`${key}Ft`] ??= { ph: { N: st[U] ?? 0, F: wrap((st[U] ?? 0) + 0.5) }, ft: {} });
      const PH = W.ph;
      const FT = W.ft;
      // (the way she is drawn facing, +1, and the way she goes along it: +1 forward, -1 back)
      const sx = a.turnSx ?? (a.flip ? -1 : 1);
      const dxw = (m.x ?? 0) - (W.px ?? m.x ?? 0);
      W.px = m.x ?? 0;
      if (Math.abs(dxw) > 1e-4) W.dir = Math.sign(dxw) * sx;
      const dir = W.dir ?? 1;
      // (how much she's really going somewhere: none while the game holds her on the spot to turn round)
      const pace = Math.max(1, roam || ws);
      W.go = (W.go ?? 1) + (Math.min(1, d / dt / pace) - (W.go ?? 1)) * Math.min(1, dt * 12);
      const go = W.go;
      // (her drawing changes sides: her feet trade places mirrored, each where it stood, their steps with them)
      if (W.sx !== undefined && W.sx !== sx) {
        const rN = rel('ankN')[0];
        const rF = rel('ankF')[0];
        [PH.N, PH.F] = [PH.F, PH.N];
        const n = FT.N;
        const f = FT.F;
        FT.N = f && { ...f, x: -(rF + f.x) - rN, lx: -(rF + f.lx) - rN };
        FT.F = n && { ...n, x: -(rN + n.x) - rF, lx: -(rN + n.lx) - rF };
        W.dirS = -(W.dirS ?? 1);
        // (her body's beat shifts with them, half a stride, so her swing stays in step with the foot now near)
        if (W.ub != null) W.ub = wrap(W.ub + 0.5);
      }
      W.sx = sx;
      W.dirS = clamp((W.dirS ?? 1) + (dir - (W.dirS ?? 1)) * Math.min(1, dt * 14), -1, 1);
      const dirS = W.dirS;
      // (each foot's step run on by the ground; one in the air always finishes its step, at least at her walking
      // pace, even held on the spot; one on the ground waits for ground. Square to us she pivots on her feet: the
      // lifted one hurries down and the planted one waits, so both are down as her drawing changes sides, never a
      // bent knee swapping over with the mirror)
      const piv = ease01(((a.turnF ?? 0) - 0.6) / 0.35);
      const du = d / P.st;
      const air = Math.max(du * (1 + 2 * piv), ((dt * 0.9 * pace) / P.st) * (1 + 3 * piv));
      // (and a foot in the air as her turn begins comes down by the moment her drawing changes sides, a quick little
      // step: the rig's turn clock `_tu` runs 0 to 1 over `turn` seconds, the sides changing at its middle)
      const tu = st._tu;
      const goalTu = a.flip ? 1 : 0;
      const left = turn > 0 && tu != null && tu !== goalTu ? (goalTu ? 0.5 - tu : tu - 0.5) * turn : 0;
      const frames = left > 0 ? Math.max(1, Math.floor(left / dt)) : 0;
      // (walking, never both feet off the ground: one in the air comes down before the other has to lift, its phase
      // or its place too far behind; on a straight walk the other has time to spare, and this never hurries a step)
      const budget = (O) => {
        const s0 = FT[O];
        if (!(PH[O] < D) || !s0) return Infinity;
        return Math.max(0, Math.min((D - PH[O]) * P.st, s0.x * dirS + reach * 1.15));
      };
      for (const X of ['N', 'F']) {
        const q = PH[X];
        if (q < D) PH[X] = wrap(q + du * (1 - piv));
        else {
          const g = r < 0.5 && d > 0 ? budget(X === 'N' ? 'F' : 'N') : Infinity;
          const soon = g < Infinity ? (d * (1 - q)) / Math.max(g, 1e-6) : 0;
          const up = q + Math.max(air, frames ? (1 - q) / frames : 0, soon);
          PH[X] = up >= 1 ? 0 : up;
        }
      }
      const still = (a.walkW ?? 0) < 0.02;
      const far = reach * 1.6;
      const out = {};
      for (const X of ['N', 'F']) {
        const s0 = (FT[X] ??= { x: footAt(PH[X], 0, r, k)[0], lx: 0, down: PH[X] < D });
        // (a planted foot left too far behind steps now)
        if (!still && PH[X] < D && s0.x * dirS < -reach * 1.15) PH[X] = D;
        const q = PH[X];
        const [dx, lift, rl] = footAt(q, 0, r, k);
        if (still) Object.assign(s0, { x: dx, lx: dx, down: q < D });
        else if (q < D) {
          s0.down = true;
          s0.x = clamp(s0.x - d * dir, -far, far);
        } else {
          if (s0.down) Object.assign(s0, { down: false, lx: s0.x });
          const u = (q - D) / (1 - D);
          s0.x = s0.lx + (dirS * reach * go - s0.lx) * (0.5 - 0.5 * Math.cos(Math.PI * u));
        }
        out[X] = [s0.x, lift, rl * Math.max(0, dirS)];
      }
      // (after a step taken while held, the two ease back to half a stride apart: only the one in the air moves)
      const gap = wrap(PH.F - PH.N) - 0.5;
      if (Math.abs(gap) > 1e-4 && du > 0) {
        const fix = clamp(gap, -du * 0.6, du * 0.6);
        if (PH.F >= D) PH.F = wrap(PH.F - fix);
        else if (PH.N >= D) PH.N = wrap(PH.N + fix);
      }
      // (her body's walking beat: her near foot's, run on by the ground and eased back into step with it after an early
      // or a quick step, never jolted)
      const near = wrap(PH.N - (W.ub ?? PH.N) + 0.25) - 0.25;
      W.ub = wrap((W.ub ?? PH.N) + du + clamp(near, -du * 0.5, du * 0.5));
      if (still) W.ub = PH.N;
      st[U] = W.ub;
      st[R] = r;
      st[FK] = out;
      a[U] = st[U];
      a[R] = r;
      a[SK] = k;
      a[FK] = out;
      a.gait = { run: r, v, walkSpeed: ws, k, cadence: v / P.st };
      return st[U];
    },
    bob: (a, lag = 0) => bobAt(a[U] ?? 0, a[R] ?? 0, lag),
    sink: (a) => sinkOf(a),
    headBob: (a) => bobAt(a[U] ?? 0, a[R] ?? 0) - bobAt(a[U] ?? 0, a[R] ?? 0, 0.14),
    legsOf,
    ankle: (S, a, k) => legsOf(S, a)[k].ankle,
    planted: (a, k) => feetOf(a)[k][1] < 0.05,
    parts() {
      return ['F', 'N'].flatMap((k) => [
        { name: `thigh${k}`, parent: null, s: (a, S, b) => K.piece(`thigh${k}`, null, b), pivot: pv(`hip${k}`), at: (S, a) => legsOf(S, a)[k].hip, rot: (S, a) => aim(legsOf(S, a)[k].hip, legsOf(S, a)[k].knee) },
        { name: `shin${k}`, parent: null, s: (a, S, b) => K.piece(`shin${k}`, null, b), pivot: pv(`knee${k}`), at: (S, a) => legsOf(S, a)[k].knee, rot: (S, a) => aim(legsOf(S, a)[k].knee, legsOf(S, a)[k].ankle) },
        { name: `foot${k}`, parent: null, s: (a, S, b) => K.piece(`foot${k}`, null, b), pivot: pv(`ank${k}`), at: (S, a) => legsOf(S, a)[k].ankle, rot: (S, a) => (feetOf(a)[k][2] * (a.walkW ?? 0) + (S[`toe${k}`] ?? 0)) * D2R },
      ]);
    },
  };
}
