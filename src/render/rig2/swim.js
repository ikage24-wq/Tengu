// Rig 2 for the bodies without legs, the soft sea critters, the shells and the veggie critters
// (docs/rigging.md sections 9b and 11, 2026-11-30): the pieces the fish, tentacle, mermaid, shell and veggie
// bases (render/mobs/blank<family>.js) are rebuilt on. Pure helpers over Rig 2's own engine (makerig.js's
// makeRig, sway.js's physics); no drawing of a body here.
//
//   bone(name, parent)       a bone: a makeRig part with no picture, placed each frame from the family's posed
//                            skeleton, `a.r2b[name] = { at: [x, y], rot }` (its joint in its parent's frame and
//                            its turn on its parent, radians). The family's drawing then reads every bone's
//                            place back from makeRig (`matOf`), so the skin follows the bones.
//   layChain(B, name, ...)   a chain's bones from its world angles: `${name}${i}`, each on the end of the one
//                            before, and a tip marker `${name}Tip`
//   M helpers                jointOf(M), angleOf(M), apply(M, p)
//   makeLoose(stages)        the loose parts' physics: rig2/sway.js chains, stepped on its fixed 120 Hz clock, in
//                            the rig's own space with the body's travel through the world added (so a turn round
//                            never flings anything and a teleport starts it afresh), a stage at a time (a fin on a
//                            physics tail is stepped after the tail); writes each segment's swing (radians off
//                            its posed angle) to `st.r2ph` and its length to `st.r2len` for the checks
//   relSwing(out)            a chain's world swings as turns on each parent (to lay on the bones)
//   lagChain(st, key, x, taus, dt)  follow-the-leader on the fixed clock: a cascade of eased lags, each link
//                            following the one before it (a turn of the head runs down a fish's body and the
//                            tail comes round after it: a chain bending into a turn, never turned whole)
//   followAngles(st, key, goal, tau, dt)  angles eased toward their goals on the fixed clock (a pose that
//                            changes all at once arrives over a few hundredths of a second instead)
//   arcPoint(root, a1, a2, len)  a shape laid along a two-bone loose part: (along, across) -> a point, the shape
//                            bending smoothly as the two bones' angles part (fins, tail fans, leaves)
//   drawBones(ctx, matOf, list, loose)  dev only: the bones over the body (m.r2show), physics in teal
import { makeSway, STEP } from './sway.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ZERO = Object.freeze([0, 0]);

// ---------- Bones ----------
export function bone(name, parent = null) {
  return {
    name,
    parent,
    at: (S, a) => a.r2b?.[name]?.at ?? ZERO,
    rot: (S, a) => a.r2b?.[name]?.rot ?? 0,
  };
}
// (a chain's bones from its posed world angles: the first on its parent's angle `pa`, each after on the one
// before, `lens` apart; the tip marker at the end)
export function layChain(B, name, root, pa, angs, lens, tip = true) {
  let prev = pa;
  for (let i = 0; i < angs.length; i++) {
    B[`${name}${i}`] = { at: i ? [lens[i - 1], 0] : root, rot: angs[i] - prev };
    prev = angs[i];
  }
  if (tip) B[`${name}Tip`] = { at: [lens[angs.length - 1], 0], rot: 0 };
}
export const jointOf = (M) => [M[4], M[5]];
export const angleOf = (M) => Math.atan2(M[1], M[0]);
export const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];

// ---------- Physics ----------
// stages: { stageName: { chainName: sway.js def, ... }, ... }. Per rig instance its state lives in the rig's
// own memory (`st`): the sway systems, the travel, the outputs.
export function makeLoose(stages) {
  const lens = {};
  for (const defs of Object.values(stages)) {
    for (const [name, d] of Object.entries(defs)) {
      if (d.kind === 'jiggle') lens[`${name}0`] = lens[`${name}1`] = d.len ?? 1;
      else d.segs.forEach((l, i) => (lens[`${name}${i}`] = l));
    }
  }
  return {
    // Once a frame, before any stage: how far the body has gone through the world, in its own facing (a
    // turn round keeps going forward, so nothing is flung; a jump of more than 40 px is a teleport).
    begin(st, m, a) {
      const sx = a.flip ? -1 : 1;
      const mx = m.x ?? 0;
      const my = m.y ?? 0;
      const T = (st.r2tr ??= { x: 0, y: 0, mx, my, sx });
      const dx = mx - T.mx;
      const dy = my - T.my;
      T.mx = mx;
      T.my = my;
      T.jump = Math.hypot(dx, dy) > 40;
      if (!T.jump) {
        T.x += sx * dx;
        T.y += dy;
      }
      T.sx = sx;
      T.reset = T.jump ? {} : null;
      st.r2len = lens;
      st.r2ph ??= {};
    },
    // One stage: `chains` { name: { root: [x, y], pose: [...], hold?: [...], mix?: number | [...] } } in the
    // rig's space (a jiggle: { root }); returns each chain's swings (world, radians; a jiggle's [dx, dy]).
    step(st, a, stage, chains, { wind = 0, colliders = null } = {}) {
      const sw = ((st.r2sw ??= {})[stage] ??= makeSway(stages[stage]));
      const T = st.r2tr;
      if (T?.reset && !T.reset[stage]) {
        sw.reset();
        T.reset[stage] = true;
      }
      const ox = T?.x ?? 0;
      const oy = T?.y ?? 0;
      const frame = { wind: (T?.sx ?? 1) * wind };
      for (const [name, c] of Object.entries(chains)) frame[name] = { root: [c.root[0] + ox, c.root[1] + oy], pose: c.pose, hold: c.hold };
      if (colliders) frame.colliders = Object.fromEntries(Object.entries(colliders).map(([k, v]) => [k, [v[0] + ox, v[1] + oy, v[2]]]));
      sw.step(clamp(a.dt ?? 0, 0, 0.1), frame);
      const out = {};
      const ph = st.r2ph;
      for (const [name, c] of Object.entries(chains)) {
        const o = sw.out(name) ?? [];
        const k = c.mix;
        const v = o.map((x, i) => x * (Array.isArray(k) ? k[i] ?? 1 : k ?? 1));
        out[name] = v;
        // (a jiggle's offset as a turn of its length, so the checks read every loose part alike)
        const L = stages[stage][name].kind === 'jiggle' ? stages[stage][name].len ?? 1 : 1;
        for (let i = 0; i < v.length; i++) ph[`${name}${i}`] = v[i] / L;
      }
      return out;
    },
  };
}
// A chain's swings (each segment's turn off its posed world angle) as turns on each parent.
export const relSwing = (out) => out.map((v, i) => v - (i ? out[i - 1] : 0));

// ---------- Follow-the-leader on the fixed clock ----------
export function lagChain(st, key, x, taus, dt) {
  const n = taus.length;
  let s = st[key];
  if (!s || s.v.length !== n || !Number.isFinite(s.v[0])) s = st[key] = { v: new Array(n).fill(x), p: new Array(n).fill(x), acc: 0, last: x, k: taus.map((t) => 1 - Math.exp(-STEP / Math.max(1e-4, t))) };
  s.acc += clamp(dt ?? 0, 0, 0.1);
  const steps = Math.floor(s.acc / STEP + 1e-9);
  s.acc -= steps * STEP;
  for (let j = 1; j <= steps; j++) {
    for (let i = 0; i < n; i++) s.p[i] = s.v[i];
    let prev = s.last + (x - s.last) * (j / steps);
    for (let i = 0; i < n; i++) {
      s.v[i] += (prev - s.v[i]) * s.k[i];
      prev = s.v[i];
    }
  }
  s.last = x;
  const u = s.acc / STEP;
  return s.v.map((v, i) => s.p[i] + (v - s.p[i]) * u);
}

// A list of angles following their goals on the fixed clock, each eased toward its goal (the short way
// round) with time constant `tau` (one for all, or one each): a pose that changes all at once (a step's
// shape swapping over, a role handed on) arrives over a few hundredths of a second instead, the same at any
// frame rate.
export function followAngles(st, key, goal, tau, dt) {
  const n = goal.length;
  let s = st[key];
  if (!s || s.v.length !== n || !s.v.every(Number.isFinite)) s = st[key] = { v: goal.slice(), p: goal.slice(), last: goal.slice(), acc: 0 };
  const kOf = (i) => 1 - Math.exp(-STEP / Math.max(1e-4, Array.isArray(tau) ? tau[i] ?? tau[tau.length - 1] : tau));
  const wrapD = (d) => Math.atan2(Math.sin(d), Math.cos(d));
  s.acc += clamp(dt ?? 0, 0, 0.1);
  const steps = Math.floor(s.acc / STEP + 1e-9);
  s.acc -= steps * STEP;
  for (let j = 1; j <= steps; j++) {
    for (let i = 0; i < n; i++) {
      s.p[i] = s.v[i];
      const g = s.last[i] + wrapD(goal[i] - s.last[i]) * (j / steps);
      s.v[i] += wrapD(g - s.v[i]) * kOf(i);
    }
  }
  for (let i = 0; i < n; i++) s.last[i] = goal[i];
  const u = s.acc / STEP;
  return s.v.map((v, i) => {
    const out = s.p[i] + (v - s.p[i]) * u;
    return goal[i] + wrapD(out - goal[i]);
  });
}

// ---------- Shapes on chains ----------
// A shape along a two-bone loose part as one smooth arc from its root: at `s` px along it and `v` px across
// (+ to its left, the bone's local +y), the arc's start and bend chosen so its two halves lie along the two
// bones (a fin's tip lagging bends the whole fin softly, never kinks it).
export function arcPoint(root, a1, a2, len) {
  const d = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
  const k = (2 * d) / Math.max(1e-6, len);
  const th = a1 - d / 2;
  return (s, v) => {
    const an = th + k * s;
    const c = Math.abs(k) < 1e-5 ? [root[0] + Math.cos(th) * s, root[1] + Math.sin(th) * s] : [root[0] + (Math.sin(an) - Math.sin(th)) / k, root[1] - (Math.cos(an) - Math.cos(th)) / k];
    return [c[0] - Math.sin(an) * v, c[1] + Math.cos(an) * v];
  };
}

// ---------- Dev only: the bones drawn over the body ----------
export function drawBones(ctx, matOf, list, loose = new Set(), z = 0.5) {
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.lineCap = 'round';
  for (const [name, parent] of list) {
    let M;
    let Mp;
    try {
      M = matOf(name);
      Mp = parent ? matOf(parent) : null;
    } catch {
      continue;
    }
    if (!M) continue;
    const soft = loose.has(name);
    if (Mp) {
      ctx.strokeStyle = soft ? '#13a89e' : '#ff4f8b';
      ctx.lineWidth = z * 1.1;
      ctx.beginPath();
      ctx.moveTo(Mp[4], Mp[5]);
      ctx.lineTo(M[4], M[5]);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(M[4], M[5], z * (soft ? 1.3 : 1.1), 0, Math.PI * 2);
    ctx.fillStyle = soft ? '#bff3ec' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = z * 0.6;
    ctx.strokeStyle = soft ? '#0b6e66' : '#7a2a55';
    ctx.stroke();
  }
  ctx.restore();
}
