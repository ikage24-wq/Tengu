// The figure's body (render/figure/): a build's rings (build.js) made into solid parts hung on the
// skeleton's bones (skeleton.js). A part is one of:
//   tube   rings along a bone (or along several: the trunk follows the hips, waist, chest, neck and head
//          at once, each ring following the bones near it, so a bent back is one curve with no joins);
//          a limb's tube is closed with a round end at each joint, which sits inside its neighbour;
//   ball   one oval lump (an ear).
// A build may be dressed (`build.dress`, see dressOf below): parts left out, parts in their own colours
// or in bands of colour along their length (a sleeve, a bare arm, a glove), marks that lie on a part's
// surface (a bib, a bow, a button), and a tail.
// Everything is worked out once here and kept as plain rows of numbers, so the painter (draw.js) only
// has to place the rings for a pose and draw them. Nothing here draws.
//
// makeBody(build, fine): `fine` true for a close look (smoother curves, more rings), false for the
// game's own size (fewer rings: the same shapes at a third of the work).

import { smooth, clamp } from './vec.js';
import { restOf, SIDES } from './skeleton.js';

const FINGERS = ['index', 'middle', 'ring', 'pinky'];

// Rows eased into each other (a smooth curve through them), `sub` rings to each span.
function eased(rows, sub) {
  const out = [];
  const n = rows.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = rows[Math.max(0, i - 1)];
    const p1 = rows[i];
    const p2 = rows[i + 1];
    const p3 = rows[Math.min(n - 1, i + 2)];
    for (let j = 0; j < sub; j++) {
      const t = j / sub;
      const t2 = t * t;
      const t3 = t2 * t;
      const row = p1.map((_, k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
      // (a curve through uneven rows can dip under a row's own size near a sharp change: never thinner than both)
      row[1] = clamp(row[1], Math.min(p1[1], p2[1]), Math.max(p1[1], p2[1]));
      row[2] = clamp(row[2], Math.min(p1[2], p2[2]), Math.max(p1[2], p2[2]));
      out.push([...row, (i + t) / (n - 1)]);
    }
  }
  out.push([...rows[n - 1], 1]);
  return out;
}

// A limb's rings on one bone: the rows eased, a round end before the first and after the last.
// `along` 1: rows run down the bone's length ([y, half-width, half-depth, off to the side, off forward]);
// `along` 2: rows run forward along a foot ([z, half-width, half-height, off to the side, height]).
function limbRings(bone, rows, s, { sub = 3, along = 1, capAt = [30, 58, 82] } = {}) {
  const mid = eased(rows, sub).map(([p, ra, rb, ca, cb, u]) => ({ bone, local: along === 1 ? [ca * s, p, cb] : [ca * s, cb, p], a: ra, b: rb, u, cap: -1, pos: p }));
  const dome = (ring, dir, end) => capAt.map((deg) => {
    const th = (deg * Math.PI) / 180;
    const local = ring.local.slice();
    local[along] += dir * Math.min(ring.a, ring.b) * Math.sin(th);
    return { bone, local, a: Math.max(0.02, ring.a * Math.cos(th)), b: Math.max(0.02, ring.b * Math.cos(th)), u: end, cap: end, pos: ring.pos };
  });
  const first = mid[0];
  const last = mid[mid.length - 1];
  const dir = Math.sign(first.local[along] - last.local[along]) || 1;
  return [...dome(first, dir, 0).reverse(), ...mid, ...dome(last, -dir, 1)];
}

const MODES = 5; // how a part's edge line fades along it: see `w` below

// One part's rings as rows of numbers.
function pack(o, rings, boneIndex) {
  const n = rings.length;
  const part = {
    kind: 'tube', vcol: 2, bias: 0, kappa: 0, tone: 0.22, melt: false, tiny: false, freeB: false, guides: null, ...o, n,
    bone: new Int16Array(n),
    l: new Float32Array(n * 3),
    a: new Float32Array(n),
    b: new Float32Array(n),
    u: new Float32Array(n),
    cap: new Int8Array(n),
    // (dark: forced into shade, the neck under the head; breath: how much a breath fills it; fade: how
    // much of its shade shows, none where a limb grows out of the body; y0: its height in the build)
    dark: new Float32Array(n),
    breath: new Float32Array(n),
    fade: new Float32Array(n),
    y0: new Float32Array(n),
    // (pos: where each ring is along the part, in the build's own measure: a height on the trunk, a
    // place down the bone on a limb)
    pos: new Float32Array(n),
    blend: null,
    // The edge line's weight along the part, for each way it can fade:
    //   0 the whole edge   1 nothing where it grows out of the body   2 nothing at its first joint
    //   3 nothing at its last joint   4 the whole edge but the round ends that sit inside a neighbour
    w: Array.from({ length: MODES }, () => new Float32Array(n)),
    root: 0,
  };
  rings.forEach((r, k) => {
    if (r.blend) {
      part.blend ??= new Array(n).fill(null);
      part.blend[k] = Float32Array.from(r.blend.flatMap(({ bone, w, local }) => [boneIndex(bone), w, ...local]));
      part.bone[k] = -1;
    } else {
      part.bone[k] = boneIndex(r.bone);
      part.l.set(r.local, k * 3);
    }
    part.a[k] = r.a;
    part.b[k] = r.b;
    part.u[k] = r.u;
    part.cap[k] = r.cap ?? -1;
    part.dark[k] = r.dark ?? 0;
    part.breath[k] = r.breath ?? 0;
    part.y0[k] = r.y ?? 0;
    part.pos[k] = r.pos ?? r.y ?? 0;
    const cap = part.cap[k];
    const buried = (cap === 0 && !part.freeA) || (cap === 1 && !part.freeB);
    // (no shade on a round end that sits inside a neighbour, nor where a limb grows out of the body)
    part.fade[k] = (buried ? 0 : part.melt ? smooth((r.u - 0.04) / 0.32) : 1) * (r.fade ?? 1);
    part.w[0][k] = 1;
    part.w[1][k] = buried ? 0 : smooth((r.u - 0.1) / 0.4);
    part.w[2][k] = buried ? 0 : smooth((r.u - 0.04) / 0.45);
    part.w[3][k] = buried ? 0 : smooth((0.96 - r.u) / 0.45);
    part.w[4][k] = buried ? 0 : 1;
  });
  part.root = Math.max(0, part.cap.findIndex((c) => c === -1));
  // (bands of colour along it: each runs from where the one before ended to the first ring at or past
  // its `to`; `at` is the ring each ends on)
  if (part.bands) {
    const dir = part.pos[n - 1] >= part.pos[0] ? 1 : -1;
    let k = 0;
    part.bands = part.bands.map((b, i, all) => {
      if (i === all.length - 1 || b.to == null) k = n - 1;
      else while (k < n - 1 && (part.pos[k] - b.to) * dir < -1e-4) k++;
      return { ...b, at: k };
    });
  }
  return part;
}

export function makeBody(B, fine = true) {
  B.rest ??= restOf(B);
  const J = B.J;
  const names = [];
  const boneIndex = (name) => {
    let i = names.indexOf(name);
    if (i < 0) i = names.push(name) - 1;
    return i;
  };
  const parts = [];
  const dress = B.dress ?? null;
  // (how a part is dressed: named for itself, or without its side for both arms or legs)
  const worn = (name) => dress?.wear?.[name] ?? dress?.wear?.[name.replace(/[LR](\d?)$/, '$1')] ?? null;
  const add = (o, rings) => {
    if (dress?.hide?.includes(o.name)) return;
    parts.push(pack({ ...o, ...worn(o.name) }, rings, boneIndex));
  };
  const addBall = (o) => {
    if (dress?.hide?.includes(o.name)) return;
    parts.push({ ...o, ...worn(o.name) });
  };
  const sub = fine ? 3 : 2;
  const capAt = fine ? [30, 58, 82] : [40, 74];

  // The trunk: each ring follows the bones near its height, shared across a joint.
  const chain = ['pelvis', 'spine', 'chest', 'neck', 'head'];
  const at = [J.hip, J.spine, J.chest, J.neck, J.head];
  const d = 1.3;
  const [n0, n1] = B.neckShade;
  add({ name: 'torso', chain: 'trunk', seg: 0, guides: { front: [0.08, 0.72], back: [0.3, 0.7] } }, eased(B.torso, sub).map(([y, rx, rz, cx, cz, u]) => {
    const us = at.slice(1).map((j) => smooth((y - (j[1] - d)) / (2 * d)));
    const w = chain.map((_, k) => (k === 0 ? 1 : us[k - 1]) * (k === chain.length - 1 ? 1 : 1 - us[k]));
    const blend = chain.map((bone, k) => (w[k] > 1e-4 ? { bone, w: w[k], local: [cx - at[k][0], y - at[k][1], cz - at[k][2]] } : null)).filter(Boolean);
    // (how much a breath fills this ring: the ribs most, nothing at the hips or the neck)
    // (and its shade fades out at the bottom, where the legs grow out of it)
    return { blend, a: rx, b: rz, u, y, breath: Math.max(0, 1 - Math.abs(y - 32.2) / 3.4), dark: smooth((y - n0) / (n1 - n0)), fade: smooth((y - 20.6) / 2.6) };
  }));

  // The head on its own bone; the ears on it.
  add({ name: 'head', chain: 'head', seg: 0, bias: 3, kappa: 0.3, tone: 0.2, guides: { front: [0.16, 0.97], eye: B.eyeLine } }, eased(B.head, sub).map(([y, rx, rz, cx, cz, u]) => ({ bone: 'head', local: [cx, y, cz], a: rx, b: rz, u, y })));
  // (`j`: how far each has swung from its place this frame, set by whoever animates the figure)
  if (B.breast?.slope) for (const [S, s] of SIDES) addBall({ name: `slope${S}`, kind: 'ball', soft: true, pad: true, side: s > 0 ? 0 : 1, amt: 0.35, chain: 'trunk', seg: 1, bias: 0.1, n: 16, bone: boneIndex('chest'), c: [B.breast.slope.at[0] * s, B.breast.slope.at[1], B.breast.slope.at[2]], j: [0, 0, 0], r: B.breast.slope.r, tiny: false, melt: false });
  if (B.breast) for (const [S, s] of SIDES) addBall({ name: `breast${S}`, kind: 'ball', soft: true, side: s > 0 ? 0 : 1, amt: 1, chain: 'trunk', seg: 1, bias: 0.2, n: 16, bone: boneIndex('chest'), c: [B.breast.at[0] * s, B.breast.at[1], B.breast.at[2]], j: [0, 0, 0], r: B.breast.r, tiny: false, melt: false });
  for (const [S, s] of SIDES) addBall({ name: `ear${S}`, kind: 'ball', chain: 'head', seg: 1, bias: 0, n: 14, bone: boneIndex('head'), c: [B.ear.at[0] * s, B.ear.at[1], B.ear.at[2]], r: B.ear.r, tiny: false, melt: false });
  // (a dressed build's own lumps: a mass of hair, an animal's ears ...: each on a bone, painted in its own colour)
  for (const b of dress?.balls ?? []) addBall({ kind: 'ball', chain: 'head', seg: 1, bias: 0, n: 18, tiny: false, melt: false, ...b, bone: boneIndex(b.on), c: b.at });

  for (const [S, s] of SIDES) {
    // The arm: shoulder to elbow, elbow to wrist, the palm, four fingers and a thumb.
    const arm = `arm${S}`;
    add({ name: `upper${S}`, chain: arm, seg: 0, melt: true, bias: 0.25, rootOn: 'chest' }, limbRings(`arm${S}`, B.upperArm, s, { sub, capAt }));
    add({ name: `fore${S}`, chain: arm, seg: 1, bias: 0.3 }, limbRings(`fore${S}`, B.foreArm, s, { sub, capAt }));
    add({ name: `palm${S}`, chain: arm, seg: 2, bias: 0.35 }, limbRings(`hand${S}`, B.hand.palm, s, { sub: fine ? 2 : 1, capAt }));
    const fsub = fine ? 2 : 1;
    const fcap = fine ? [35, 70] : [55];
    FINGERS.forEach((name, i) => {
      const f = B.hand.fingers[i];
      add({ name: `${name}${S}1`, chain: arm, seg: 3, tiny: true, finger: i, bias: 0.36 + i * 0.002 }, limbRings(`${name}${S}1`, [[0, f.r, f.r, 0, 0], [-f.len[0], f.r * 0.94, f.r * 0.94, 0, 0]], s, { sub: fsub, capAt: fcap }));
      add({ name: `${name}${S}2`, chain: arm, seg: 4, tiny: true, finger: i, freeB: true, bias: 0.37 + i * 0.002 }, limbRings(`${name}${S}2`, [[0, f.r * 0.94, f.r * 0.94, 0, 0], [-f.len[1], f.r * 0.8, f.r * 0.8, 0, 0]], s, { sub: fsub, capAt: fcap }));
    });
    const t = B.hand.thumb;
    add({ name: `thumb${S}1`, chain: arm, seg: 3, tiny: true, finger: 4, bias: 0.38 }, limbRings(`thumb${S}1`, [[0, t.r, t.r, 0, 0], [-t.len[0], t.r * 0.92, t.r * 0.92, 0, 0]], s, { sub: fsub, capAt: fcap }));
    add({ name: `thumb${S}2`, chain: arm, seg: 4, tiny: true, finger: 4, freeB: true, bias: 0.39 }, limbRings(`thumb${S}2`, [[0, t.r * 0.92, t.r * 0.92, 0, 0], [-t.len[1], t.r * 0.78, t.r * 0.78, 0, 0]], s, { sub: fsub, capAt: fcap }));

    // The leg: hip to knee, knee to ankle, the foot and its toes.
    const leg = `leg${S}`;
    add({ name: `thigh${S}`, chain: leg, seg: 0, melt: true, bias: 0.1, rootOn: 'pelvis' }, limbRings(`thigh${S}`, B.thigh, s, { sub, capAt }));
    add({ name: `shin${S}`, chain: leg, seg: 1, bias: 0.12 }, limbRings(`shin${S}`, B.shin, s, { sub, capAt }));
    add({ name: `foot${S}`, chain: leg, seg: 2, bias: 0.14, vcol: 1, tone: 0.3 }, limbRings(`foot${S}`, B.foot.heel, s, { sub, capAt, along: 2 }));
    add({ name: `toes${S}`, chain: leg, seg: 3, bias: 0.15, vcol: 1, tone: 0.3, freeB: true }, limbRings(`toe${S}`, B.foot.toes, s, { sub, capAt, along: 2 }));
  }
  // A tail: one shape down a chain of bones (tail0, tail1 ...: whoever animates the figure places them),
  // each ring following the bones near it so it bends along itself with no joins.
  if (B.tail) {
    const T = B.tail;
    const seg = T.length / T.bones;
    add({ name: 'tail', chain: 'tail', seg: 0, bias: T.bias ?? 0, tone: 0.24, freeB: true }, (() => {
      const rows = eased(T.rows, sub).map(([d, ra, rb, ca, cb, u]) => {
        const k = Math.min(T.bones - 1, Math.floor(d / seg));
        const t = k < T.bones - 1 ? smooth((d - (k + 0.5) * seg) / seg) : 0;
        const one = (i, w) => ({ bone: `tail${i}`, w, local: [ca, -(d - i * seg), cb] });
        return { blend: t > 1e-4 ? [one(k, 1 - t), one(k + 1, t)] : [one(k, 1)], a: ra, b: rb, u, pos: d, cap: -1 };
      });
      // (a round tip)
      const last = rows[rows.length - 1];
      const tip = capAt.map((deg) => {
        const th = (deg * Math.PI) / 180;
        return { ...last, blend: last.blend.map((b) => ({ ...b, local: [b.local[0], b.local[1] - Math.min(last.a, last.b) * Math.sin(th), b.local[2]] })), a: Math.max(0.02, last.a * Math.cos(th)), b: Math.max(0.02, last.b * Math.cos(th)), cap: 1 };
      });
      return [...rows, ...tip];
    })());
  }
  // Marks that lie on a part's surface: each point a place along the part and an angle round it (90 its
  // front, 0 its left side, 270 its back), so a mark turns with the body and goes round its edge.
  for (const part of parts) part.marks = null;
  for (const m of dress?.marks ?? []) {
    for (const [S, s] of m.both ? SIDES : [['', 1]]) {
      const part = parts.find((q) => q.name === m.on + S);
      if (!part || part.kind !== 'tube') continue;
      (part.marks ??= []).push({ ...m, pts: Float32Array.from(m.pts.flatMap(([at, deg]) => [at, s > 0 ? deg : 180 - deg])) });
    }
  }
  // (the bone a limb's root is judged against, for what is in front of what)
  for (const p of parts) p.rootOn = p.rootOn ? boneIndex(p.rootOn) : -1;
  const rings = parts.reduce((a, p) => a + p.n, 0);
  return { build: B, fine, parts, bones: names, rings, bf: new Float64Array(names.length * 12), pieces: parts.map((part) => ({ part, off: 0, n: part.n, depth: 0, x0: 0, y0: 0, x1: 0, y1: 0, fore: false, any0: false, any1: false, rx: 0, ry: 0, r1: 0, r2: 0, rot: 0, tint: 0, lines: false })) };
}
