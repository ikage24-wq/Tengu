// Rig 2 for the four-legged walker bases (docs/rigging.md sections 2, 3, 9b, 11 and 14; 2026-11-30): the bones of
// the dog/wolf/fox (render/mobs/blankbeast.js), cat/tiger cub/lynx (blankcat.js) and lamb/foal/kid goat
// (blankhoof.js) bases. Each family keeps its own look and its own maths for where things go (its gait, its spine's
// bend, its moves); this turns that into a skeleton of parented makeRig parts placed on a standing-square rest pose,
// and the family's drawing reads its shapes back off the bones:
//
//   spine  pelvis (the root, at the hip joints' centre) -> loin (from the lumbosacral joint) -> ribs (from the
//          waist, the barrel's middle, where the back bends); the body's outline skinned to the loin and the ribs,
//          blended across the waist (linear blend skinning), and near the near legs to their upper bones
//   neck   two bones from the neck's root inside the chest (C7: behind and under where the drawn neck leaves the
//          body) up to the skull's base, bending a little along their length as the neck turns
//   head   the skull, turning about its base (under and behind the ears), so a nod turns the face without
//          sliding the head; the jaw hinged under the ear; the ears rooted inside the head; horns rigid on it
//   legs   a shoulder blade sliding on the ribs with its foreleg, then three bones and the paw (or the pastern
//          and hoof): upper arm or thigh, forearm or shank, the long foot bone (metacarpus, metatarsus; a hoofed
//          leg's cannon); the upper two placed by two-bone IK (rig2/ik.js: the elbow folding back, the knee
//          forward, eased at full reach, never stretched) to reach the joint above the foot where the gait or the
//          pose puts it; the paw's own angle is its roll (flat while it carries weight, peeling over its toes)
//   tail   a base bone rooted inside the rump, then a chain on the physics (rig2/sway.js, the fixed 120 Hz clock)
//   ears   each a pendulum on the physics over the pose the family's ear controls give it
//   bind   the rest pose (m.pose = 'bind'): standing square, each leg straight under its shoulder or hip, the back
//          level, the neck 40 degrees up, the head level, the tail straight back, the ears at rest: every bone's
//          zero, for checking the rig. Play never shows it; the family's standing drawing is the first pose over it.
//
//   const Q = quadRig(spec)        once per kind (see the spec below)
//   Q.bones                        the bones, as makeRig parts (no picture: they're never drawn themselves)
//   Q.place(m, a, matOf, pose)     each frame, in the rig's `under`: lays the pose on the bones (the legs by IK, the
//                                  tail and ears through the physics) -> the view (rig space): org(bone), spine(p),
//                                  leg(k), tail(), hp, ha, M(bone)
//   Q.head(pivot, aT, na, ha)      where the head's middle goes for a pose (the same sum the bones make), for a
//                                  family's own solves (a nose to the ground, a paw to the mouth)
//   Q.show(ctx, a, matOf)          dev only (m.r2show): the bones, joints and physics drawn over the body
//   pawRoll(g, curl, o)            a paw's roll through the gait's step
//
// The pose, in the rig's space (feet at y 0, y down, facing right; radians, + clockwise on screen):
//   { pivot, aL, aT,                   the body's middle and the loin's and the ribs' angles
//     na, ha, jaw,                     the drawn neck's angle (the neck bones follow it), the head's, the jaw's open
//     scap: { foreN: [slide, up] },    each shoulder blade slid along the ribs and lifted (px)
//     legs: { foreN: { paw, a3, roll } },  the joint above the foot (the paw's knuckle; a hoof's fetlock), the long
//                                      foot bone's slant (from straight down, + the foot ahead), the paw's angle
//     ears: { N, F },                  each ear's turn on the head before its swing
//     tail: [angles],                  each tail piece's angle before its swing
//     bind }                           the rest pose: the physics held still

import { twoBone } from './ik.js';
import { makeSway } from './sway.js';

const D2R = Math.PI / 180;
const TAU = Math.PI * 2;
const wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const turn = ([x, y], r) => {
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [x * c - y * s, x * s + y * c];
};
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
const angleOf = (M) => Math.atan2(M[1], M[0]);

export const LEGS = ['hindF', 'foreF', 'hindN', 'foreN'];
// The neck's angle in the rest pose (docs/rigging.md section 2: 35-45 degrees up).
export const NECK_BIND = -40 * D2R;

// A paw's roll through the step (radians, + the heel up): flat while it carries the weight, then peeling up over
// its toes as the body passes over it (the toe pivot: the paw's knuckle rises, the toes stay down), on into the
// swing, where the family's own curl (`curl`, the paw's angle in the swing) takes over, and flat again to land.
export function pawRoll(g, curl, { peel = 0.42, from = 0.6 } = {}) {
  if (g.v < 0) return peel * smooth((g.s - from) / (1 - from));
  const into = smooth(g.v / 0.45);
  const land = 1 - smooth((g.v - 0.78) / 0.22);
  return lerp(peel, curl, into) * land;
}
// Where the paw's knuckle goes as the paw rolls `roll` about its toe pivot `tp` (from the knuckle, the paw flat).
export const rollAbout = (P, tp, roll) => add(add(P, tp), turn([-tp[0], -tp[1]], roll));

// ---------- Control rigs (opt-in, the studio's four-legged control rig, tools/studio/core/ctrlquad.js) ----------
// A control rig holding a four-legged base (a.r2ctrlW, 0..1, set by rig2/makerig.js) places each paw itself, by
// channels the game's moves can bake: q{x,y}<leg> the paw (the rig's space, px), qa<leg> its foot bone's slant and
// qr<leg> the paw's roll (degrees). Nothing changes while nothing holds the rig (the weight is 0).
export function heldLegs(legs, S, a, bind) {
  const cw = bind ? 0 : Math.min(1, Math.max(0, a?.r2ctrlW ?? 0));
  if (cw <= 0) return legs;
  for (const k of Object.keys(legs)) {
    const l = legs[k];
    if (!Number.isFinite(S[`qx${k}`]) || !Number.isFinite(S[`qy${k}`])) continue;
    legs[k] = {
      ...l,
      paw: [lerp(l.paw[0], S[`qx${k}`], cw), lerp(l.paw[1], S[`qy${k}`], cw)],
      a3: lerp(l.a3, Number.isFinite(S[`qa${k}`]) ? S[`qa${k}`] * D2R : l.a3, cw),
      roll: lerp(l.roll, Number.isFinite(S[`qr${k}`]) ? S[`qr${k}`] * D2R : l.roll, cw),
    };
  }
  return legs;
}
// What a family hands the control rig (its art's r2 info): its channels, its pose for any channels (the stand-in
// clock and state: still, standing, held), the head's place for a pose, its sizes.
export function quadCtrlInfo({ family, CH, posed, Q, H, hb, half, LF }) {
  const stub = () => ({ t: 0, dt: 1 / 60, walkW: 0, mo: { rig: {} }, r2ctrlW: 1, bkTwitch: [0, 0], now: 0 });
  const zero = () => Object.fromEntries(CH.map((c) => [c, 0]));
  return {
    quad: {
      family,
      CH,
      H,
      hb,
      half,
      LF,
      legs: [...LEGS],
      // (the standing pose, every channel at zero, the paws where the family puts them)
      rest: () => posed(zero(), { ...stub(), r2ctrlW: 0 }, false),
      pose: (S) => posed({ ...zero(), ...S }, stub(), false),
      head: (z) => Q.head(z.pivot, z.aT, z.na, z.ha),
    },
  };
}

// The spec (body units, about the barrel's middle, x forward, y down, unless px):
//   sc            body units -> px;  hb  the standing height of the barrel's middle (px)
//   waistK(x)     how much a body point at x (px) goes with the ribs (0: the loin), across the waist
//   hip, loin     the pelvis's origin (the hip joints' centre) and the lumbosacral joint
//   legs          the four legs at rest (blankquad.js legDefs: top, lens (px), hind, far)
//   scap          { len, ang }: the shoulder blade's length and slope (degrees below level, top behind)
//   neck          { base, len, ang }: the drawn neck (where it leaves the body, its length, its standing angle)
//   skullBase     the skull's base from the head's middle (head units)
//   jaw           its hinge (head units) or null;  horns { N: { root, ang }, F } or null
//   tail          { base (inside the rump), root (where the drawn tail starts), segs (px each) }
//   ears          { N: { root (head units), len (px), dir (radians: the tip, in the ear's own frame) }, F }
//   phys          { tail, ear, earN?, earF?, mane? }: sway.js settings
export function quadRig(spec) {
  const { sc, legs: LD } = spec;
  const px = (p) => [sc(p[0]), sc(p[1])];
  const HIP = px(spec.hip);
  const LOIN = px(spec.loin);
  const SB = px(spec.skullBase);
  const NSB = [-SB[0], -SB[1]];
  // (the neck's bones run alongside the drawn neck, from its root inside the chest to the skull's base, so the
  // standing pose puts the head exactly where the family draws it)
  const NROOT = add(px(spec.neck.base), SB);
  const NLEN = sc(spec.neck.len);
  const NANG = spec.neck.ang * D2R;
  const NL = [NLEN / 2, NLEN / 2];
  const SCAP = {};
  for (const k of ['foreN', 'foreF']) {
    const ang = spec.scap.ang * D2R;
    const len = sc(spec.scap.len);
    SCAP[k] = { top: sub(px(LD[k].top), [Math.cos(ang) * len, Math.sin(ang) * len]), ang, len };
  }
  const HIPAT = {};
  for (const k of ['hindN', 'hindF']) HIPAT[k] = sub(px(LD[k].top), HIP);
  const TL = spec.tail;
  const TB = px(TL.base);
  const TR = px(TL.root);
  const TBLEN = Math.hypot(TR[0] - TB[0], TR[1] - TB[1]);
  const TBANG = Math.atan2(TR[1] - TB[1], TR[0] - TB[0]);
  const TSEG = TL.segs;
  const NT = TSEG.length;
  const EARS = spec.ears;
  const EARAT = {};
  for (const k of ['N', 'F']) if (EARS[k]) EARAT[k] = add(NSB, px(EARS[k].root));
  const HORNS = spec.horns ?? null;
  const JAW = spec.jaw ? add(NSB, px(spec.jaw)) : null;
  // (the bones at the rest pose, before the first frame places them)
  const restAt = { pelvis: [HIP[0], HIP[1] - spec.hb] };

  // ---------- The bones (makeRig parts with no picture; `a.q` holds this frame's turns and moving roots) ----------
  const bones = [];
  const bone = (name, parent, at, rot) => {
    const at0 = typeof at === 'function' ? null : at;
    bones.push({
      name,
      parent,
      pivot: [0, 0],
      at: at0 ? () => at0 : (S, a) => a?.q?.[`${name}@`] ?? at(),
      rot: (S, a) => a?.q?.[name] ?? rot,
    });
  };
  bone('pelvis', null, () => restAt.pelvis, 0);
  bone('loin', 'pelvis', sub(LOIN, HIP), 0);
  bone('ribs', 'loin', [-LOIN[0], -LOIN[1]], 0);
  bone('neck1', 'ribs', NROOT, NANG);
  bone('neck2', 'neck1', [NL[0], 0], 0);
  bone('skull', 'neck2', [NL[1], 0], -NANG);
  if (JAW) bone('jaw', 'skull', JAW, 0);
  for (const k of ['F', 'N']) if (EARAT[k]) bone(`ear${k}`, 'skull', EARAT[k], 0);
  if (HORNS) for (const k of ['F', 'N']) bone(`horn${k}`, 'skull', add(NSB, px(HORNS[k].root)), HORNS[k].ang * D2R);
  bone('tail0', 'pelvis', sub(TB, HIP), TBANG);
  for (let i = 1; i <= NT; i++) bone(`tail${i}`, `tail${i - 1}`, [i === 1 ? TBLEN : TSEG[i - 2], 0], i === 1 ? Math.PI - TBANG : 0);
  for (const k of LEGS) {
    const L = LD[k];
    let par = 'pelvis';
    if (!L.hind) {
      bone(`${k}Scap`, 'ribs', () => SCAP[k].top, SCAP[k].ang);
      par = `${k}Scap`;
    }
    bone(`${k}Up`, par, L.hind ? HIPAT[k] : [SCAP[k].len, 0], 0);
    bone(`${k}Mid`, `${k}Up`, [L.lens[0], 0], 0);
    bone(`${k}Low`, `${k}Mid`, [L.lens[1], 0], 0);
    bone(`${k}Paw`, `${k}Low`, [L.lens[2], 0], 0);
  }

  // ---------- The physics: the tail and the ears (and a foal's mane) on the fixed clock ----------
  const PH = {};
  if (NT) PH.tail = { segs: TSEG, ...spec.phys.tail };
  for (const k of ['N', 'F']) if (EARS[k]) PH[`ear${k}`] = { segs: [EARS[k].len], ...spec.phys.ear, ...spec.phys[`ear${k}`] };
  if (spec.phys.mane) PH.mane = { kind: 'jiggle', ...spec.phys.mane };
  const ground = spec.tailFloor ?? null;
  function physics(m, a, matOf, z, q) {
    const st = (a.mo.rig ??= {});
    const sx = a.flip ? -1 : 1;
    const Mt0 = matOf('tail0');
    const tailA = z.tail.slice();
    const earT = { N: 0, F: 0 };
    let mane = [0, 0];
    const ph = {};
    if (z.bind) {
      // (the rest pose: nothing swings; leaving it, the physics starts afresh)
      st.r2sw?.reset();
    } else {
      const sw = (st.r2sw ??= makeSway(PH));
      const world = ([x, y]) => [(m.x ?? 0) + sx * x, (m.y ?? 0) + y];
      const wA = (r) => (sx > 0 ? r : Math.PI - r);
      const f = { wind: m.r2wind ?? 0 };
      if (NT) {
        const pose = z.tail.map(wA);
        f.tail = { root: world(apply(Mt0, [TBLEN, 0])), pose, hold: z.tailHold ? z.tailHold.map(wA) : pose };
      }
      const Ms = matOf('skull');
      for (const k of ['N', 'F']) {
        if (!EARS[k]) continue;
        const ang = angleOf(Ms) + z.ears[k] + EARS[k].dir;
        f[`ear${k}`] = { root: world(apply(Ms, EARAT[k])), pose: [wA(ang)], hold: [wA(EARS[k].hang ?? ang)] };
      }
      if (PH.mane) {
        const Mn = matOf('neck2');
        f.mane = { root: world([Mn[4], Mn[5]]) };
      }
      sw.step(a.dt ?? 1 / 60, f);
      if (NT) {
        const th = sw.out('tail');
        for (let i = 0; i < NT; i++) {
          tailA[i] += sx * th[i];
          ph[`tail${i + 1}`] = sx * th[i];
        }
      }
      for (const k of ['N', 'F']) {
        if (!EARS[k]) continue;
        earT[k] = sx * sw.out(`ear${k}`)[0];
        ph[`ear${k}`] = earT[k];
      }
      if (PH.mane) {
        const o = sw.out('mane');
        mane = [sx * o[0], o[1]];
        ph.mane = mane[1] / Math.max(1, NLEN);
      }
    }
    st.r2ph = ph;
    // The tail's pieces: each turned on the one before (a family's own flourish, `tailOver`, laid on after the
    // swing: a flick played on the tip); one that would dip through the ground lies along it.
    let p = apply(Mt0, [TBLEN, 0]);
    let prev = angleOf(Mt0);
    for (let i = 0; i < NT; i++) {
      let A = tailA[i] + (z.tailOver?.[i] ?? 0);
      if (ground != null) {
        const floor = -ground[i] - p[1];
        if (Math.sin(A) * TSEG[i] > floor) {
          const s = Math.max(-1, Math.min(1, floor / TSEG[i]));
          A = Math.cos(A) >= 0 ? Math.asin(s) : Math.PI - Math.asin(s);
        }
      }
      q[`tail${i + 1}`] = wrap(A - prev);
      p = add(p, [Math.cos(A) * TSEG[i], Math.sin(A) * TSEG[i]]);
      prev = A;
    }
    for (const k of ['N', 'F']) if (EARS[k]) q[`ear${k}`] = z.ears[k] + earT[k];
    q.mane = mane;
  }

  // ---------- A pose laid on the bones ----------
  function place(m, a, matOf, z) {
    const q = (a.q = {});
    q['pelvis@'] = add(z.pivot, turn(HIP, z.aL));
    q.pelvis = z.aL;
    q.loin = 0;
    q.ribs = z.aT - z.aL;
    // (the neck's two bones follow the drawn neck, the upper one turning a little more, so it curves)
    const d = z.bind ? 0 : wrap(z.na - (z.aT + NANG));
    const n1 = z.na - 0.15 * d;
    const n2 = z.na + 0.15 * d;
    q.neck1 = wrap(n1 - z.aT);
    q.neck2 = wrap(n2 - n1);
    q.skull = wrap(z.ha - n2);
    if (JAW) q.jaw = z.jaw ?? 0;
    for (const k of ['foreN', 'foreF']) {
      const [sl, up] = z.scap?.[k] ?? [0, 0];
      q[`${k}Scap@`] = [SCAP[k].top[0] + sl, SCAP[k].top[1] - up];
      q[`${k}Scap`] = SCAP[k].ang;
    }
    // The legs: the upper two bones by IK to the joint above the foot, the long foot bone at its slant.
    for (const k of LEGS) {
      const L = LD[k];
      const t = z.legs[k];
      const Mp = matOf(L.hind ? 'pelvis' : `${k}Scap`);
      const T = apply(Mp, L.hind ? HIPAT[k] : [SCAP[k].len, 0]);
      const [l1, l2, l3] = L.lens;
      const J2t = [t.paw[0] - Math.sin(t.a3) * l3, t.paw[1] - Math.cos(t.a3) * l3];
      const ik = twoBone(T, J2t, l1, l2, { bend: L.hind ? 1 : -1, soft: 0.04 });
      const th3 = Math.atan2(Math.cos(t.a3), Math.sin(t.a3));
      q[`${k}Up`] = wrap(ik.a1 - angleOf(Mp));
      q[`${k}Mid`] = wrap(ik.a2);
      q[`${k}Low`] = wrap(th3 - ik.a1 - ik.a2);
      q[`${k}Paw`] = wrap((t.roll ?? 0) - th3);
    }
    q.tail0 = wrap(TBANG);
    physics(m, a, matOf, z, q);
    return view(a, matOf);
  }

  // ---------- What the drawing reads off the bones ----------
  function view(a, matOf) {
    const org = (n) => {
      const M = matOf(n);
      return [M[4], M[5]];
    };
    const Ml = matOf('loin');
    const Mr = matOf('ribs');
    const Ms = matOf('skull');
    // (a body point, at the rest pose, where the loin and the ribs carry it now)
    const spine = (p) => {
      const x = sc(p[0]);
      const y = sc(p[1]);
      const k = spec.waistK(x);
      const A = apply(Ml, [x - LOIN[0], y - LOIN[1]]);
      const B = apply(Mr, [x, y]);
      return [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
    };
    const leg = (k) => ({ T: org(`${k}Up`), J1: org(`${k}Mid`), J2: org(`${k}Low`), P: org(`${k}Paw`), up: angleOf(matOf(`${k}Up`)), roll: angleOf(matOf(`${k}Paw`)) });
    const tail = () => {
      const pts = [apply(matOf('tail0'), [TBLEN, 0])];
      for (let i = 1; i <= NT; i++) pts.push(apply(matOf(`tail${i}`), [TSEG[i - 1], 0]));
      return pts;
    };
    return { M: matOf, org, spine, leg, tail, hp: apply(Ms, NSB), ha: angleOf(Ms), mane: a.q?.mane ?? [0, 0] };
  }

  // Where the head's middle goes for a pose: the neck's root on the ribs, its two bones, the skull's base.
  function head(pivot, aT, na, ha) {
    const R = add(pivot, turn(NROOT, aT));
    const d = wrap(na - (aT + NANG));
    const n1 = na - 0.15 * d;
    const n2 = na + 0.15 * d;
    const B = add(R, [Math.cos(n1) * NL[0] + Math.cos(n2) * NL[1], Math.sin(n1) * NL[0] + Math.sin(n2) * NL[1]]);
    return { R, B, hp: add(B, turn(NSB, ha)), len: NLEN };
  }

  // ---------- Dev only (m.r2show): the rig over the body ----------
  // Each bone a line from its parent's joint to its own, the joints as rings, the skull's base a cross, the loose
  // parts (tail, ears) in teal with their roots.
  const LOOSE = new Set([...Array.from({ length: NT }, (_, i) => `tail${i + 1}`), 'earN', 'earF']);
  function show(ctx, a, matOf) {
    const z = 0.55;
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    const org = (n) => {
      const M = matOf(n);
      return [M[4], M[5]];
    };
    for (const b of bones) {
      if (!b.parent) continue;
      const p0 = org(b.parent);
      const p1 = org(b.name);
      ctx.strokeStyle = LOOSE.has(b.name) ? '#13a89e' : '#ff4f8b';
      ctx.lineWidth = z * 1.1;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
    }
    // (the ends: the paws' toes, the tail's tip, the ears' tips)
    const ends = [...LEGS.map((k) => [`${k}Paw`, [sc(2.4), 0]]), ...(NT ? [[`tail${NT}`, [TSEG[NT - 1], 0]]] : [])];
    for (const k of ['N', 'F']) if (EARS[k]) ends.push([`ear${k}`, turn([EARS[k].len, 0], EARS[k].dir)]);
    for (const [n, p] of ends) {
      const p0 = org(n);
      const p1 = apply(matOf(n), p);
      ctx.strokeStyle = LOOSE.has(n) ? '#13a89e' : '#ff4f8b';
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
    }
    for (const b of bones) {
      const p = org(b.name);
      ctx.beginPath();
      ctx.arc(p[0], p[1], z * (LOOSE.has(b.name) ? 1.1 : 0.85), 0, TAU);
      ctx.fillStyle = LOOSE.has(b.name) ? '#bff3ec' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = z * 0.5;
      ctx.strokeStyle = LOOSE.has(b.name) ? '#0b6e66' : '#7a2a55';
      ctx.stroke();
    }
    const B = org('skull');
    ctx.strokeStyle = '#7a2a55';
    ctx.lineWidth = z * 0.6;
    ctx.beginPath();
    ctx.moveTo(B[0] - z * 2, B[1] - z * 2);
    ctx.lineTo(B[0] + z * 2, B[1] + z * 2);
    ctx.moveTo(B[0] + z * 2, B[1] - z * 2);
    ctx.lineTo(B[0] - z * 2, B[1] + z * 2);
    ctx.stroke();
    ctx.restore();
  }

  return { bones, place, head, show, PH, EARS, NROOT, NSB, NANG, NLEN, SCAP, HIP, LOIN };
}
