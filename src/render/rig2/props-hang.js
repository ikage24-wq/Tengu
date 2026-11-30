// Rig 2's world toolkit: hanging things (docs/rigging.md sections 10b and 17): signs on chains, lanterns,
// bells, wind chimes, mobiles, hanging plants and charms. Each is pendulums (props.js makeHanger) with
// periods kept away from the walk's step, kicked by the wind, hits and doors slamming (W.shake), calming
// slowly; never a looping sine. On the world's fixed clock.
import { STEP, clamp, lerp, hash, noise1, track, finite, makeHanger } from './props.js';

const all = (list) => ({
  save() {
    for (const h of list) h.save();
  },
  reset() {
    for (const h of list) h.reset();
  },
  settled(eps) {
    return list.every((h) => h.settled(eps));
  },
  finite() {
    return list.every((h) => h.finite());
  },
});

// A sign on two chains from a bracket at (x, y): the chains swing as a pendulum and keep the board level
// (two chains of a length make a parallelogram), the board tilting only a little as the swing speeds up
// and slows. o: { x, y, len (chains), w, h (board), period, zeta, sail }
//   pose() -> { hooks: [[x, y], [x, y]], ends: [[x, y], [x, y]] (where the chains meet the board),
//               board: { x, y (its middle), a (tilt) }, swing }
export function makeSign(o) {
  const w = o.w ?? 22;
  const hb = o.h ?? 13;
  const L = o.len ?? 9;
  const h = makeHanger({ x: o.x, y: o.y, segs: [{ len: L, period: o.period ?? 1.55, zeta: o.zeta ?? 0.08, sail: o.sail ?? (0.45 * w * hb) / 280, limit: 0.95 }] });
  const tilt = track(1);
  let tv = 0;
  const S = {
    kind: 'sign',
    x: o.x,
    y: o.y,
    ...all([h]),
    save() {
      h.save();
      tilt.save();
    },
    step(W) {
      const om0 = h.om[0];
      h.step(W);
      const acc = (h.om[0] - om0) / STEP;
      const wt = 2 * Math.PI * 2.1;
      tv += (-wt * wt * tilt.cur[0] - 2 * 0.22 * wt * tv - 0.012 * acc) * STEP;
      tilt.cur[0] = clamp(tilt.cur[0] + tv * STEP, -0.35, 0.35);
    },
    kick(p, fx) {
      h.kick(p, fx);
      tv += p * 0.004 * (Math.sign(o.x - (fx ?? o.x - 1)) || 1);
    },
    pose(u = S.W?.u ?? 0) {
      const p = h.pose(u);
      const sw = p.ang[0];
      const a = tilt.at(0, u);
      const dx = Math.sin(sw) * L;
      const dy = Math.cos(sw) * L;
      const hooks = [[o.x - w / 3, o.y], [o.x + w / 3, o.y]];
      const bx = o.x + dx;
      const by = o.y + dy + hb / 2;
      const ends = [-w / 3, w / 3].map((ox) => [bx + Math.cos(a) * ox + Math.sin(a) * (hb / 2), by + Math.sin(a) * ox - Math.cos(a) * (hb / 2)]);
      return { hooks, ends, board: { x: bx, y: by, a, w, h: hb }, swing: sw };
    },
    reset() {
      h.reset();
      tilt.zero();
      tv = 0;
    },
    settled(eps) {
      return h.settled(eps) && Math.abs(tv) < eps * 4;
    },
    finite() {
      return h.finite() && Number.isFinite(tilt.cur[0]);
    },
  };
  return S;
}

// A lantern on a short chain from a hook at (x, y): the chain swings, the lantern body hangs on below it,
// mostly in line, a little behind. Its light flickers from its own flame (noise on the clock, and it
// gutters when swung hard). o: { x, y, chain, body, period, seed }
//   pose() -> { hook, top (where the body hangs from), a (body angle), glow (0..1) }
export function makeLantern(o) {
  const seed = o.seed ?? 21;
  const h = makeHanger({ x: o.x, y: o.y, pivot: o.pivot, segs: [{ len: o.chain ?? 7, period: o.period ?? 1.3, zeta: 0.09, sail: 0.5 }, { len: (o.body ?? 10) / 2, period: 0.62, zeta: 0.3, sail: 0.3, follow: 1.4, limit: 1.4 }] });
  const L = {
    kind: 'lantern',
    x: o.x,
    y: o.y,
    ...all([h]),
    step(W) {
      h.step(W);
    },
    kick: (p, fx) => h.kick(p, fx),
    pose(u = L.W?.u ?? 0) {
      const p = h.pose(u);
      const t = L.W?.t ?? 0;
      const swing = Math.abs(h.om[0]) + Math.abs(h.om[1]) * 0.5;
      const glow = clamp(0.84 + 0.1 * noise1(seed, t * 5.3) + 0.05 * noise1(seed + 1, t * 13) - Math.min(0.25, swing * 0.05), 0, 1);
      return { hook: p.pts[0], top: p.pts[1], a: p.ang[1], chainA: p.ang[0], glow };
    },
  };
  return L;
}

// A bell on a yoke at (x, y) with its clapper inside: two pendulums from the one pivot, the clapper quicker;
// when it reaches the rim it rings (`ring`: 1 at the strike, fading) and bounces back off.
//   pose() -> { pivot, a (bell), c (clapper), ring, rings (how many so far) }
export function makeBell(o) {
  const len = o.len ?? 9;
  const bell = makeHanger({ x: o.x, y: o.y, segs: [{ len, period: o.period ?? 1.25, zeta: 0.06, sail: o.sail ?? 0.7, limit: 1.1 }] });
  const clap = makeHanger({ x: o.x, y: o.y, segs: [{ len: len * 1.25, period: (o.period ?? 1.25) * 0.72, zeta: 0.05, sail: 0.05, limit: 1.4 }] });
  const rim = o.rim ?? 0.42;
  const ring = track(1);
  let rings = 0;
  const B = {
    kind: 'bell',
    x: o.x,
    y: o.y,
    ...all([bell, clap]),
    save() {
      bell.save();
      clap.save();
      ring.save();
    },
    step(W) {
      bell.step(W);
      clap.step(W);
      const rel = clap.th[0] - bell.th[0];
      const rv = clap.om[0] - bell.om[0];
      if (Math.abs(rel) > rim && rel * rv > 0) {
        const s = Math.sign(rel);
        clap.th[0] = bell.th[0] + s * rim;
        // (the strike: the clapper bounces back, the bell takes a little of its swing)
        clap.om[0] = bell.om[0] - rv * 0.45;
        bell.om[0] += rv * 0.08;
        if (Math.abs(rv) > 0.35) {
          ring.cur[0] = Math.max(ring.cur[0], clamp(Math.abs(rv) / 3, 0.3, 1));
          rings++;
        }
      }
      ring.cur[0] *= Math.exp(-STEP / 0.45);
    },
    kick(p, fx) {
      bell.kick(p, fx);
      clap.kick(p * 0.3, fx);
    },
    pose(u = B.W?.u ?? 0) {
      const b = bell.pose(u);
      const c = clap.pose(u);
      return { pivot: b.pts[0], a: b.ang[0], c: c.ang[0], len, ring: ring.at(0, u), rings };
    },
  };
  return B;
}

// Wind chimes from a hook at (x, y): a little ring on a string, tubes of different lengths hanging around
// it, and a striker with a wind-catcher below in the middle; when the striker swings into a tube, they
// bounce apart and the tube sings (`ting` on it: 1 at the touch, fading).
//   pose() -> { hook, ring: { x, y, a }, tubes: [{ top, bottom, a, len, ting }], striker: { x, y }, sail }
export function makeChimes(o) {
  const n = o.tubes ?? 5;
  const top = makeHanger({ x: o.x, y: o.y, segs: [{ len: o.string ?? 7, period: 1.75, zeta: 0.1, sail: 0.25 }] });
  const ringR = o.r ?? 9;
  const ringAt = () => {
    const a = top.th[0];
    return [o.x + Math.sin(a) * top.segs[0].len, o.y + Math.cos(a) * top.segs[0].len, a];
  };
  const tubes = [];
  for (let k = 0; k < n; k++) {
    const ox = lerp(-ringR, ringR, n === 1 ? 0.5 : k / (n - 1)) * 0.95;
    if (Math.abs(ox) < ringR * 0.2) continue;
    const len = (o.long ?? 16) * lerp(0.62, 1, hash(o.seed ?? 6, k));
    tubes.push({
      ox,
      len,
      ting: track(1),
      h: makeHanger({
        pivot: () => {
          const [x, y, a] = ringAt();
          return [x + Math.cos(a) * ox, y - Math.sin(a) * ox];
        },
        segs: [
          { len: 4, period: 0.95 + 0.1 * k, zeta: 0.06, sail: 0.15 },
          { len: len / 2, period: 0.7 + 0.08 * k, zeta: 0.1, sail: 0.35, follow: 2.5 },
        ],
      }),
    });
  }
  const striker = makeHanger({
    pivot: () => ringAt(),
    segs: [
      { len: (o.long ?? 16) * 0.85, period: 1.3, zeta: 0.07, sail: 1.4 },
      { len: 7, period: 0.9, zeta: 0.15, sail: 2.6, follow: 0.6 },
    ],
  });
  const parts = [top, striker, ...tubes.map((t) => t.h)];
  const C = {
    kind: 'chimes',
    x: o.x,
    y: o.y,
    ...all(parts),
    save() {
      for (const p of parts) p.save();
      for (const t of tubes) t.ting.save();
    },
    step(W) {
      top.step(W);
      for (const t of tubes) t.h.step(W);
      striker.step(W);
      const sp = striker.pose(1);
      const [sx, sy] = sp.pts[1];
      for (const t of tubes) {
        const tp = t.h.pose(1);
        const [bx, by] = tp.pts[2];
        // (the tube's lower half against the striker's disc)
        const mx = lerp(tp.pts[1][0], bx, 0.7);
        const my = lerp(tp.pts[1][1], by, 0.7);
        const dx = sx - mx;
        if (Math.abs(sy - my) < t.len * 0.4 && Math.abs(dx) < 2.6) {
          const vs = striker.om[0] * striker.segs[0].len;
          const vt = t.h.om[1] * t.len * 0.5 + t.h.om[0] * 4;
          const rv = (vs - vt) * Math.sign(dx || 1);
          if (rv < 0) {
            const j = -rv * 0.75;
            striker.om[0] += (j * Math.sign(dx || 1)) / striker.segs[0].len;
            t.h.om[1] -= (j * Math.sign(dx || 1)) / (t.len * 0.5);
            t.ting.cur[0] = Math.max(t.ting.cur[0], clamp(-rv / 30, 0.25, 1));
          }
        }
        t.ting.cur[0] *= Math.exp(-STEP / 0.6);
      }
    },
    kick(p, fx) {
      top.kick(p * 0.5, fx);
      striker.kick(p, fx);
      for (const t of tubes) t.h.kick(p * 0.6, fx);
    },
    pose(u = C.W?.u ?? 0) {
      const tp = top.pose(u);
      const a = tp.ang[0];
      const sp = striker.pose(u);
      return {
        hook: tp.pts[0],
        ring: { x: tp.pts[1][0], y: tp.pts[1][1], a, r: ringR },
        tubes: tubes.map((t) => {
          const q = t.h.pose(u);
          return { top: q.pts[1], bottom: q.pts[2].map((v, i) => v + (q.pts[2][i] - q.pts[1][i])), a: q.ang[1], len: t.len, ting: t.ting.at(0, u), pivot: q.pts[0] };
        }),
        striker: { x: sp.pts[1][0], y: sp.pts[1][1] },
        sail: { x: sp.pts[2][0], y: sp.pts[2][1], a: sp.ang[1] },
      };
    },
  };
  return C;
}

// A mobile from the ceiling at (x, y): a beam on a string that tips and turns back on a spring, with
// things hanging off both ends and its middle, each on its own string and period.
//   pose() -> { hook, beam: { x, y, a, half }, items: [{ pivot, x, y, a, i }] }
export function makeMobile(o) {
  const half = o.half ?? 14;
  const top = makeHanger({ x: o.x, y: o.y, segs: [{ len: o.string ?? 10, period: 2.1, zeta: 0.08, sail: 0.3 }] });
  const tilt = track(1);
  let tv = 0;
  const beamAt = () => {
    const a = top.th[0];
    return [o.x + Math.sin(a) * top.segs[0].len, o.y + Math.cos(a) * top.segs[0].len, tilt.cur[0]];
  };
  const spots = o.items ?? [{ at: -1, len: 10 }, { at: 1, len: 13 }, { at: 0.05, len: 18 }];
  const items = spots.map((s, k) =>
    makeHanger({
      pivot: () => {
        const [x, y, a] = beamAt();
        return [x + Math.cos(a) * s.at * half, y + Math.sin(a) * s.at * half];
      },
      segs: [{ len: s.len, period: 0.95 + 0.17 * k, zeta: 0.07, sail: 0.6 }],
    }),
  );
  const M = {
    kind: 'mobile',
    x: o.x,
    y: o.y,
    ...all([top, ...items]),
    save() {
      top.save();
      tilt.save();
      for (const h of items) h.save();
    },
    step(W) {
      top.step(W);
      // (the beam tips toward the end whose thing swings outward, and the air nudges it)
      let tq = 0;
      items.forEach((h, k) => {
        tq += spots[k].at * Math.sin(h.th[0]) * 0.8;
      });
      const wb = 2 * Math.PI * 0.85;
      tv += (-wb * wb * (tilt.cur[0] - tq * 0.15) - 2 * 0.12 * wb * tv + W.windAt(o.x, o.y + 10) * 0.004) * STEP;
      tilt.cur[0] = clamp(tilt.cur[0] + tv * STEP, -0.5, 0.5);
      for (const h of items) h.step(W);
    },
    kick(p, fx) {
      top.kick(p * 0.5, fx);
      tv += p * 0.01;
      for (const h of items) h.kick(p, fx);
    },
    pose(u = M.W?.u ?? 0) {
      const tp = top.pose(u);
      const [bx, by] = tp.pts[1];
      const a = tilt.at(0, u);
      return {
        hook: tp.pts[0],
        beam: { x: bx, y: by, a, half },
        items: items.map((h, i) => {
          const q = h.pose(u);
          return { pivot: q.pts[0], x: q.pts[1][0], y: q.pts[1][1], a: q.ang[0], i };
        }),
      };
    },
    reset() {
      top.reset();
      tilt.zero();
      tv = 0;
      for (const h of items) h.reset();
    },
    settled(eps) {
      return top.settled(eps) && Math.abs(tv) < eps * 4 && items.every((h) => h.settled(eps));
    },
  };
  return M;
}

// A hanging plant: a pot on strings from a hook at (x, y), its trailing stems hanging off the rim, each a
// short chain swinging on its own. pose() -> { hook, pot: { x, y, a }, vines: [[x, y] ...] ... }
export function makeHangingPlant(o) {
  const pot = makeHanger({ x: o.x, y: o.y, segs: [{ len: o.len ?? 16, period: o.period ?? 1.75, zeta: 0.08, sail: 0.4 }] });
  const potAt = (dx) => {
    const a = pot.th[0];
    const L = pot.segs[0].len;
    return [o.x + Math.sin(a) * L + Math.cos(a) * dx, o.y + Math.cos(a) * L - Math.sin(a) * dx + 4];
  };
  const vines = [-5, 1, 5].map((dx, k) =>
    makeHanger({
      pivot: () => potAt(dx),
      segs: Array.from({ length: 3 + (k % 2) }, (_, i) => ({ len: 4.5, period: 0.75 + 0.12 * k + 0.05 * i, zeta: 0.12, sail: 0.45, follow: 0.45, limit: 1 })),
    }),
  );
  const P = {
    kind: 'plant',
    x: o.x,
    y: o.y,
    ...all([pot, ...vines]),
    step(W) {
      pot.step(W);
      for (const v of vines) v.step(W);
    },
    kick(p, fx) {
      pot.kick(p, fx);
      for (const v of vines) v.kick(p * 0.7, fx);
    },
    pose(u = P.W?.u ?? 0) {
      const q = pot.pose(u);
      return { hook: q.pts[0], pot: { x: q.pts[1][0], y: q.pts[1][1], a: q.ang[0] }, vines: vines.map((v) => v.pose(u).pts) };
    },
  };
  return P;
}

// A charm or a key on a string, riding something (pivot) or hung at (x, y).
export const makeCharm = (o) => makeHanger({ kind: 'charm', ...o, segs: [{ len: o.len ?? 5, period: o.period ?? 0.72, zeta: 0.4, sail: 0.3, limit: 1 }] });

