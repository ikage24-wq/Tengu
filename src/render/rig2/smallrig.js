// Rig 2 for the small animal and bird bases (docs/rigging.md sections 3, 9b, 11 and 14; 2026-11-30): what the
// bunny, rodent and bird bases (render/mobs/blankbunny.js, blankrodent.js, blankbird.js) share now they're
// built on real bones. Nothing here draws a picture; each base keeps its own look and works out its own pose.
//
//   boneParts(list)        a skeleton [{ name, parent, soft }] (parents first) as makeRig parts: a bone carries no
//                          picture, it only places what hangs from it; a `soft` bone is a loose part swinging on
//                          makeRig's fixed-clock soft layer (rig2/makerig.js), carrying everything on it
//   localOf(list, W)       where each bone is this frame in the rig's space (W[name] = { p: its joint, a: its
//                          angle }) as its place on its parent (`at`, `rot`), so the engine composes the
//                          hierarchy itself: a parent carries its children, a loose part's swing carries its tip
//   frameOf(matOf, list)   the bones as the engine placed them: F.J(name) its joint, F.A(name) its angle,
//                          F.pt(name, [x, y]) a point in its frame (what every shape is drawn from)
//   leg3(T, paw, a3, lens, bend)  a three-bone animal leg reaching its foot: the lowest bone (a paw's, a foot's,
//                          a bird's shank) at its slant, the upper two to it by Rig 2's two-bone IK (rig2/ik.js:
//                          `bend` +1 folds the middle joint forward, a knee; -1 back, an elbow; the last of the
//                          reach eased, never stretched)
//   keepReach(T, paw, a3, l3, dMin)  a long hind foot's roll onto its toes held back so the leg extends as it
//                          pushes (never folding shut and whipping its knee round)
//   follower(store, dt)    a part following its goal a beat behind and settling (the body over its legs, the
//                          head over the body), stepped finely with its goal eased across the steps, so it moves
//                          the same at 30, 60 or 144 frames a second (`.angle` the short way round)
//   chainSet(defs)         long loose chains (a squirrel's plume, a mouse's tail) on rig2/sway.js, fed the bones'
//                          pose and the body's travel through the world; their swing laid on the bones the same
//                          frame, and shown to the checks (`a.mo.rig.r2ph`)
//   stillFor(st, active, now)  how long it has stood still: idle fidgets (an ear's twitch, a glance, a tail's
//                          flick) wait until it has settled a moment, so its loose parts come to rest first
//   drawBones(ctx, list, F, o)  (dev, `m.r2show`) the skeleton over the body: pink bones and joints, loose parts
//                          and physics teal, what they may not pass through dashed

import { twoBone } from './ik.js';
import { makeSway } from './sway.js';
import { springStep } from '../animator.js';

const TAU = Math.PI * 2;
const rotv = ([x, y], r) => {
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [x * c - y * s, x * s + y * c];
};
export const wrapPi = (x) => x - TAU * Math.round(x / TAU);

export function boneParts(list) {
  return list.map((b) => {
    const part = {
      name: b.name,
      parent: b.parent ?? null,
      pivot: [0, 0],
      at: (S, a) => a.bk?.L?.[b.name]?.at ?? [0, 0],
      rot: (S, a) => a.bk?.L?.[b.name]?.rot ?? 0,
    };
    if (b.soft) part.soft = b.soft;
    return part;
  });
}

export function localOf(list, W) {
  const L = {};
  for (const b of list) {
    const w = W[b.name];
    const q = b.parent ? W[b.parent] : null;
    if (!w) L[b.name] = { at: [0, 0], rot: 0 };
    else if (!q) L[b.name] = { at: [w.p[0], w.p[1]], rot: w.a };
    else L[b.name] = { at: rotv([w.p[0] - q.p[0], w.p[1] - q.p[1]], -q.a), rot: wrapPi(w.a - q.a) };
  }
  return L;
}

export function frameOf(matOf, list) {
  const M = {};
  for (const b of list) M[b.name] = matOf(b.name) ?? [1, 0, 0, 1, 0, 0];
  return {
    M,
    J: (n) => [M[n][4], M[n][5]],
    A: (n) => Math.atan2(M[n][1], M[n][0]),
    pt: (n, [x, y]) => {
      const m = M[n];
      return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    },
  };
}

export function leg3(T, paw, a3, [l1, l2, l3], bend, soft = 0.04) {
  const s3 = Math.sin(a3);
  const c3 = Math.cos(a3);
  const r = twoBone(T, [paw[0] - s3 * l3, paw[1] - c3 * l3], l1, l2, { bend, soft });
  const P = [r.end[0] + s3 * l3, r.end[1] + c3 * l3];
  return { T, J1: r.mid, J2: r.end, P, a1: r.a1, a2: r.a1 + r.a2, a3: Math.atan2(c3, s3), up: r.a1 };
}

// A long hind foot rolling up onto its toes to push (its slant `a3` from straight down, + its toe ahead of its
// heel) turned back toward flat, the toe staying put, just as far as keeps its heel `dMin` from the leg's top
// joint T: so the leg extends as it pushes. (Rolled further, a rabbit's or a squirrel's leg folded shut at every
// push-off and its knee whipped round the hip in a frame.)
// (Solved exactly: the heel sits on a circle round the toe, on the line from the toe to the top joint at slant
// `psi`; it's far enough once its slant is at least `need` past that line on the flat side. The other side of
// the line would fold the leg the wrong way, so the slant is only ever held on the flat side: no release point,
// nothing to jump.)
export function keepReach(T, paw, a3, l3, dMin) {
  const dx = paw[0] - T[0];
  const dy = paw[1] - T[1];
  const R = Math.max(1e-6, Math.hypot(dx, dy));
  const c = (R * R + l3 * l3 - dMin * dMin) / (2 * l3 * R);
  const need = c >= 1 ? 0 : c <= -1 ? Math.PI : Math.acos(c);
  const psi = Math.atan2(dx, dy);
  return wrapPi(a3 - psi) < need ? psi + need : a3;
}

export function follower(store, dt) {
  const n = Math.max(1, Math.ceil(dt * 240 - 1e-9));
  const h = dt / n;
  const fo = (key, goal, k, c) => {
    const f = (store[key] ??= { x: goal, v: 0, g: goal });
    for (let i = 1; i <= n; i++) [f.x, f.v] = springStep(f.x, f.v, f.g + (goal - f.g) * (i / n), k, c, h);
    f.g = goal;
    return f.x;
  };
  fo.angle = (key, goal, k, c) => {
    const f = store[key];
    return fo(key, f ? f.x + wrapPi(goal - f.x) : goal, k, c);
  };
  return fo;
}

// (the rig's space to the world's: a body facing left is the mirror of one facing right, so a chain's pose is
// mirrored out into the world and its swing mirrored back)
export function chainSet(defs) {
  return {
    defs,
    // frame: { [chain]: { root: [x, y], pose: [angles], hold?: [angles] } } and colliders { name: [x, y, r] },
    // all in the rig's space; returns each chain's swing per segment (radians, the rig's space).
    step(st, m, a, frame, colliders = null) {
      st.r2sw ??= makeSway(defs);
      const sx = a.flip ? -1 : 1;
      const W = ([x, y]) => [(m.x ?? 0) + sx * x, (m.y ?? 0) + y];
      const wa = (ang) => (sx > 0 ? ang : Math.PI - ang);
      const f = { wind: m.r2wind ?? 0 };
      for (const [n, c] of Object.entries(frame)) f[n] = { root: W(c.root), pose: c.pose.map(wa), ...(c.hold ? { hold: c.hold.map(wa) } : {}) };
      if (colliders) f.colliders = Object.fromEntries(Object.entries(colliders).map(([k, [x, y, r]]) => [k, [...W([x, y]), r]]));
      st.r2sw.step(a.dt ?? 0, f);
      const out = {};
      for (const n of Object.keys(defs)) out[n] = (st.r2sw.out(n) ?? []).map((v) => v * sx);
      return out;
    },
  };
}

export function stillFor(st, active, now) {
  if (active) st.r2still = now;
  else st.r2still ??= -99;
  return now - st.r2still;
}

// The dev overlay: each bone a line from its parent's joint to its own, the joints as rings; a loose part (a
// soft bone, or one on a physics chain) and its line in teal, with a stub along the way it hangs; collision
// circles dashed. In the rig's space, drawn over the body.
export function drawBones(ctx, list, F, { loose = new Set(), circles = [], z = 0.55 } = {}) {
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.lineCap = 'round';
  ctx.setLineDash([z * 2, z * 2]);
  ctx.lineWidth = z * 0.7;
  ctx.strokeStyle = '#13a89e';
  for (const [x, y, r] of circles) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const b of list) {
    if (!b.parent) continue;
    const A = F.J(b.parent);
    const B = F.J(b.name);
    ctx.strokeStyle = loose.has(b.name) ? '#13a89e' : '#ff4f8b';
    ctx.lineWidth = z * 1.1;
    ctx.beginPath();
    ctx.moveTo(A[0], A[1]);
    ctx.lineTo(B[0], B[1]);
    ctx.stroke();
  }
  for (const b of list) {
    const P = F.J(b.name);
    const soft = loose.has(b.name);
    ctx.beginPath();
    ctx.arc(P[0], P[1], z * (soft ? 1.4 : 1.1), 0, TAU);
    ctx.fillStyle = soft ? '#bff3ec' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = z * 0.6;
    ctx.strokeStyle = soft ? '#0b6e66' : '#7a2a55';
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Control rigs (opt-in, the studio's control rig, tools/studio/core/ctrlquad.js) ----------
// A control rig holding a bunny, rodent or bird base (a.r2ctrlW, 0..1, set by rig2/makerig.js) places each foot
// itself, by channels the game's moves can bake: q{x,y}<leg> the foot (the rig's space, px), qa<leg> its lowest
// bone's slant (degrees). Called with the family's own foot just before its leg's IK; nothing changes while
// nothing holds the base. (A stand-in clock with `__feet` collects the feet, for the control rig's own maths.)
export function heldFoot(k, foot, a3, S, a, bind) {
  const cw = bind ? 0 : Math.min(1, Math.max(0, a?.r2ctrlW ?? 0));
  let f = foot;
  let s = a3;
  if (cw > 0 && Number.isFinite(S[`qx${k}`]) && Number.isFinite(S[`qy${k}`])) {
    f = [foot[0] + (S[`qx${k}`] - foot[0]) * cw, foot[1] + (S[`qy${k}`] - foot[1]) * cw];
    if (Number.isFinite(S[`qa${k}`])) s = a3 + ((S[`qa${k}`] * Math.PI) / 180 - a3) * cw;
  }
  if (a?.__feet) a.__feet[k] = { paw: f, a3: s, roll: 0 };
  return [f, s];
}
// What a small family hands the control rig (its art's r2 info), shaped as the four-legged one's: its channels,
// its pose for any channels as the control rig reads it (the body's middle, the hips' and chest's angles, the
// neck's and head's, each foot, the tail), the head's place, its sizes. `solve(S, a)` is the family's own.
export function smallCtrlInfo({ family, CH, solve, H, legs }) {
  const zero = () => Object.fromEntries(CH.map((c) => [c, 0]));
  const run = (S, w) => {
    const a = { t: 0, dt: 1 / 60, walkW: 0, mo: { rig: {} }, r2ctrlW: w, now: 0, __feet: {} };
    const sol = solve({ ...zero(), ...S }, a);
    return { W: sol.W, feet: a.__feet };
  };
  const toZ = ({ W, feet }) => {
    const body = W.body;
    const hips = W.hips ?? W.loin ?? body;
    const chest = W.chest ?? W.shoulders ?? W.withers ?? body;
    const neck = W.neck ?? W.withers ?? chest;
    const head = W.head ?? chest;
    const tail = W.tail0 ?? W.tail;
    return {
      pivot: body.p,
      aL: hips.a,
      aT: chest.a,
      na: neck.a,
      ha: head.a,
      legs: Object.fromEntries(legs.map((k) => [k, feet[k] ?? { paw: body.p, a3: 0, roll: 0 }])),
      tail: [tail?.a ?? Math.PI],
      _neck: neck.p,
      _head: head.p,
      _tail: tail?.p ?? null,
      _hips: hips.p,
      _chest: chest.p,
    };
  };
  const R = toZ(run({}, 0));
  return {
    quad: {
      family,
      CH,
      H,
      hb: -R.pivot[1],
      half: Math.max(2, Math.hypot(R._chest[0] - R._hips[0], R._chest[1] - R._hips[1]) * 0.8),
      legs,
      rest: () => toZ(run({}, 0)),
      pose: (S) => toZ(run(S, 1)),
      head: (z) => ({ R: z._neck, hp: z._head }),
    },
  };
}
