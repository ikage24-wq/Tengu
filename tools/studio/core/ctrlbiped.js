// Tengu Studio's two-legged control rig (docs/rigging.md section 20), for the 12 human-style bases
// (render/mobs/blankrigs.js) and the taurs' upper bodies (their horse halves wait for the four-legged rig).
// The models: Blender Rigify's human (its IK/FK limbs with snapping, the torso/hips/chest spine, the foot roll) and
// Advanced Skeleton's biped (its foot roll pivots, its finger masters). The shape every rig type follows is in
// core/ctrl.js; this file is one: the controls as data (CONTROLS), the sets and layers, and make(rig): the maths
// that turns the controls' values into the base's own channels, exactly, and reads any pose back into controls.
//
// The base's channels it sets (all of them, every frame, after the springs: what the controls say is what's drawn):
//   x, lift            the hips' place (hop and tilt held at 0: the body control and the spine carry both)
//   pelvis             the hips' turn; waist, chest the spine (the base splits waist 0.55 / 0.45 between its two
//                      bones, so the IK spine's bend is turned back into that split exactly)
//   neckR, head        the neck's turn on the chest, the head's on the neck (about the skull's base)
//   turnC, turnP       the chest and the hips turned round toward or away (2.5D: their lines slide round)
//   shrug<k>, reach<k> the collarbones; sh<k>, el<k>, hw<k> the arms (from the standing hang)
//   lt<k>, ls<k>, lf<k> the legs by angle (the base's legs, held: a.r2ctrlW), fx/fy/toe held at 0
//   f<k>_<finger><j>   the fingers (bones on a copy with drawn fingers: blankRig(kind, { fingers: true }))
//   eyeBallX/Y, gazeLX/LY/RX/RY, jawDrop, jawSide   the face's controls (rig2/face.js) for a face drawn on a copy
//   wing, wisp, tailW  the winged base's wings, the spirit's wisp, the serpent's tail
// <k> is N (the near side, in front) or F (the far side, behind). Angles in degrees; places in game px.
import { twoBone } from '../../../src/render/rig2/ik.js';
import { D2R, R2D, clamp, wrap, wrapDeg, nearDeg, rot, add, sub, len, dist, cross, unit, IDENT, toFrame, fromFrame, compose, frameOfMat, apply, matAng, aimDown, downBy } from './ctrlmath.js';

const SIDES = ['N', 'F'];
export const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'];
// (every channel the base reads, at 0: a probe always gets a whole set, so no part ever turns by a missing one)
const BASE_CH = ['x', 'lift', 'hop', 'pitch', 'paw', 'tilt', 'pelvis', 'waist', 'chest', 'neckR', 'shrugN', 'shrugF', 'reachN', 'reachF', 'hwN', 'hwF', 'turnC', 'turnP', 'head', 'shF', 'elF', 'shN', 'elN', 'wa', 'fxN', 'fyN', 'fxF', 'fyF', 'toeN', 'toeF', 'wing', 'wisp', 'tailW', 'ltN', 'lsN', 'lfN', 'ltF', 'lsF', 'lfF'];
const ZERO = Object.freeze(Object.fromEntries(BASE_CH.map((c) => [c, 0])));
// (the finger master: how far each joint curls at curl 1, how far joint 1 fans at spread 1, the fist's pose)
const CURL = { thumb: [25, 40, 45], index: [80, 95, 65], middle: [82, 98, 66], ring: [80, 96, 64], pinky: [78, 92, 60] };
const SPREAD = { thumb: -14, index: -12, middle: -3, ring: 7, pinky: 15 };
const FIST = { thumb: [38, 52, 58], index: [88, 104, 72], middle: [90, 106, 74], ring: [90, 104, 72], pinky: [88, 100, 68] };
const SOFT_ARM = 0.03;
const SOFT_LEG = 0.04;
// (an arm raised past the shoulder lifts its collarbone: the base's own amount, 16 degrees from 55 up to 180)
const raise = (v) => {
  const u = clamp((Math.abs(v) - 55) / 125, 0, 1);
  return u * u * (3 - 2 * u);
};

// ---------- the controls (data) ----------
// Each: id, name, kind (root | body | ik | fk | pole | aim | master | jaw), side (C | N | F), shape, layer, size (of
// the body's height), move / turn (what dragging does), spaces (the first is where it starts), attrs (sliders on
// the panel: [id, name, min, max, step, default]), limits ({ r: [min, max] } on its turn), mirror (its other side),
// limb (the limb it belongs to) and mode ('ik' or 'fk': shown while its limb is in that mode).
const ARM_SPACES = ['chest', 'body', 'root', 'world', 'head'];
const LEG_SPACES = ['root', 'world', 'body'];
function controlsOf(info) {
  const c = info.ctrl;
  const legs = c.legs;
  const out = [
    { id: 'root', name: 'Root', kind: 'root', side: 'C', shape: 'root', layer: 'body', size: 0.4, move: true, turn: true },
    { id: 'body', name: 'Body (centre of gravity)', kind: 'body', side: 'C', shape: 'diamond', layer: 'body', size: 0.2, move: true, turn: true, spaces: ['root', 'world'] },
    { id: 'hips', name: 'Hips', kind: 'fk', side: 'C', shape: 'hips', layer: 'spine', size: 0.17, turn: true, limits: { r: [-45, 45] },
      attrs: [['turn', 'Turned round', -0.6, 0.6, 0.01, 0], ...(info.spirit ? [['wisp', 'Wisp', -40, 60, 0.5, 0]] : []), ...(info.serpent ? [['tail', 'Tail whip', -1.5, 1.5, 0.01, 0]] : [])] },
    { id: 'chest', name: 'Chest (IK spine)', kind: 'ik', side: 'C', shape: 'box', layer: 'spine', size: 0.14, move: true, turn: true, spaces: ['body', 'root', 'world'], limits: { r: [-60, 60] },
      attrs: [['turn', 'Turned round', -0.85, 0.85, 0.01, 0]] },
    { id: 'waist', name: 'Waist (FK)', kind: 'fk', side: 'C', shape: 'circle', layer: 'spine', size: 0.1, turn: true, limits: { r: [-45, 45] } },
    { id: 'chestFK', name: 'Chest (FK)', kind: 'fk', side: 'C', shape: 'circle', layer: 'spine', size: 0.12, turn: true, limits: { r: [-45, 45] } },
    { id: 'neck', name: 'Neck', kind: 'fk', side: 'C', shape: 'circle', layer: 'head', size: 0.06, turn: true, limits: { r: [-40, 40] } },
    { id: 'head', name: 'Head', kind: 'fk', side: 'C', shape: 'halo', layer: 'head', size: 0.16, turn: true, spaces: ['chest', 'body', 'root', 'world'], limits: { r: [-120, 120] } },
    { id: 'eyes', name: 'Eye aim (both)', kind: 'aim', side: 'C', shape: 'eyes', layer: 'face', size: 0.05, move: true, turn: true, spaces: ['head', 'body', 'root', 'world'] },
    { id: 'eyeN', name: 'Near eye aim', kind: 'aim', side: 'N', shape: 'ring', layer: 'face', size: 0.026, move: true, mirror: 'eyeF', parentCtl: 'eyes' },
    { id: 'eyeF', name: 'Far eye aim', kind: 'aim', side: 'F', shape: 'ring', layer: 'face', size: 0.026, move: true, mirror: 'eyeN', parentCtl: 'eyes' },
    { id: 'jaw', name: 'Jaw', kind: 'jaw', side: 'C', shape: 'jaw', layer: 'face', size: 0.05, move: true, attrs: [['open', 'Open', 0, 1.5, 0.01, 0], ['side', 'Sideways', -1, 1, 0.01, 0]] },
  ];
  if (c.wings) out.push({ id: 'wings', name: 'Wings', kind: 'master', side: 'C', shape: 'gear', layer: 'body', size: 0.05, attrs: [['spread', 'Spread', -30, 60, 0.5, 0]] });
  for (const k of SIDES) {
    const o = k === 'N' ? 'F' : 'N';
    const nm = k === 'N' ? 'Near' : 'Far';
    out.push(
      { id: `cla${k}`, name: `${nm} collarbone`, kind: 'fk', side: k, shape: 'cla', layer: 'arms', size: 0.05, turn: true, sign: k === 'N' ? -1 : 1, mirror: `cla${o}`, limits: { r: [-12, 30] },
        attrs: [['reach', 'Forward / back', -6, 6, 0.05, 0], ['auto', 'Auto-shrug', 0, 1, 0.05, 1]] },
      { id: `arm${k}`, name: `${nm} arm`, kind: 'master', side: k, shape: 'gear', layer: 'arms', size: 0.04, mirror: `arm${o}`, limb: `arm${k}`, attrs: [['ikfk', 'FK  ⟷  IK', 0, 1, 0.01, 0]] },
      { id: `hand${k}`, name: `${nm} hand (IK)`, kind: 'ik', side: k, shape: 'box', layer: 'armsIK', size: 0.075, move: true, turn: true, spaces: ARM_SPACES, mirror: `hand${o}`, limb: `arm${k}`, mode: 'ik' },
      { id: `elbow${k}`, name: `${nm} elbow pole`, kind: 'pole', side: k, shape: 'sphere', layer: 'armsIK', size: 0.03, move: true, spaces: ARM_SPACES, mirror: `elbow${o}`, limb: `arm${k}`, mode: 'ik', joint: `el${k}` },
      { id: `sh${k}`, name: `${nm} shoulder (FK)`, kind: 'fk', side: k, shape: 'circle', layer: 'armsFK', size: 0.07, turn: true, mirror: `sh${o}`, limb: `arm${k}`, mode: 'fk' },
      { id: `el${k}`, name: `${nm} elbow (FK)`, kind: 'fk', side: k, shape: 'circle', layer: 'armsFK', size: 0.06, turn: true, mirror: `el${o}`, limb: `arm${k}`, mode: 'fk', limits: { r: [-150, 150] } },
      { id: `wr${k}`, name: `${nm} wrist (FK)`, kind: 'fk', side: k, shape: 'circle', layer: 'armsFK', size: 0.05, turn: true, mirror: `wr${o}`, limb: `arm${k}`, mode: 'fk', limits: { r: [-90, 90] } },
      { id: `fingers${k}`, name: `${nm} fingers`, kind: 'master', side: k, shape: 'gear', layer: 'fingers', size: 0.035, mirror: `fingers${o}`, attrs: [['curl', 'Curl', -0.3, 1, 0.01, 0], ['spread', 'Spread', -1, 1, 0.01, 0], ['fist', 'Fist', 0, 1, 0.01, 0]] },
      ...FINGERS.flatMap((n) => [1, 2, 3].map((j) => ({ id: `f${k}_${n}${j}`, name: `${nm} ${n} ${j}`, kind: 'fk', side: k, shape: 'dot', layer: 'fingers', size: 0.016, turn: true, sign: k === 'N' ? 1 : -1, mirror: `f${o}_${n}${j}`, limits: { r: [-25, 115] }, finger: [n, j] }))),
    );
    if (legs)
      out.push(
        { id: `leg${k}`, name: `${nm} leg`, kind: 'master', side: k, shape: 'gear', layer: 'legs', size: 0.04, mirror: `leg${o}`, limb: `leg${k}`, attrs: [['ikfk', 'FK  ⟷  IK', 0, 1, 0.01, 1]] },
        { id: `foot${k}`, name: `${nm} foot (IK)`, kind: 'ik', side: k, shape: 'foot', layer: 'legsIK', size: 0.08, move: true, turn: true, spaces: LEG_SPACES, mirror: `foot${o}`, limb: `leg${k}`, mode: 'ik',
          attrs: [['roll', 'Roll (rock heel to toe)', -60, 100, 0.5, 0], ['rollBreak', 'Roll: ball to toe at', 5, 80, 0.5, 35], ['heel', 'Heel pivot', -60, 60, 0.5, 0], ['ball', 'Ball pivot', -10, 70, 0.5, 0], ['toe', 'Toe pivot', -10, 70, 0.5, 0], ['bank', 'Rock side to side (bank)', -30, 30, 0.5, 0]] },
        { id: `knee${k}`, name: `${nm} knee pole`, kind: 'pole', side: k, shape: 'arrow', layer: 'legsIK', size: 0.035, move: true, spaces: LEG_SPACES, mirror: `knee${o}`, limb: `leg${k}`, mode: 'ik', joint: `knee${k}` },
        { id: `thigh${k}`, name: `${nm} thigh (FK)`, kind: 'fk', side: k, shape: 'circle', layer: 'legsFK', size: 0.08, turn: true, mirror: `thigh${o}`, limb: `leg${k}`, mode: 'fk' },
        { id: `shin${k}`, name: `${nm} knee (FK)`, kind: 'fk', side: k, shape: 'circle', layer: 'legsFK', size: 0.07, turn: true, mirror: `shin${o}`, limb: `leg${k}`, mode: 'fk', limits: { r: [-5, 165] } },
        { id: `ankle${k}`, name: `${nm} ankle (FK)`, kind: 'fk', side: k, shape: 'circle', layer: 'legsFK', size: 0.055, turn: true, mirror: `ankle${o}`, limb: `leg${k}`, mode: 'fk', limits: { r: [-70, 70] } },
      );
  }
  return out;
}

// The layers (shown or hidden as groups) and the selection sets a rig starts with.
const LAYERS = [
  ['body', 'Root and body'], ['spine', 'Spine'], ['head', 'Neck and head'], ['face', 'Eyes and jaw'], ['arms', 'Collarbones and arm switches'],
  ['armsIK', 'Arms IK'], ['armsFK', 'Arms FK'], ['fingers', 'Fingers'], ['legs', 'Leg switches'], ['legsIK', 'Legs IK'], ['legsFK', 'Legs FK'],
  ['hooves', 'Horse legs (IK)'],
].map(([id, name]) => ({ id, name }));
function setsOf(defs) {
  const ids = (f) => defs.filter(f).map((d) => d.id);
  const side = (k, re) => ids((d) => d.side === k && re.test(d.id));
  return {
    Everything: ids(() => true),
    'Body and spine': ids((d) => ['body', 'spine'].includes(d.layer)),
    'Head and face': ids((d) => ['head', 'face'].includes(d.layer)),
    'Near arm': side('N', /^(cla|arm|hand|elbow|sh|el|wr)/),
    'Far arm': side('F', /^(cla|arm|hand|elbow|sh|el|wr)/),
    'Hands and fingers': ids((d) => /^(hand|fingers|f[NF]_)/.test(d.id)),
    'Near leg': side('N', /^(leg|foot|knee|thigh|shin|ankle)/),
    'Far leg': side('F', /^(leg|foot|knee|thigh|shin|ankle)/),
    'IK controls': ids((d) => d.kind === 'ik' || d.kind === 'pole'),
    'FK controls': ids((d) => d.kind === 'fk' && !d.finger),
  };
}

// ---------- the maths for one rig ----------
// `rig`: { info, spec } (the base's r2 info, render/mobs/blankrigs.js, and its rig's spec, rig2/makerig.js).
function make({ info, spec }) {
  const { J, SC, H } = info;
  const C = info.ctrl;
  const legs = Boolean(C.legs);
  const HG = C.hang;
  const byName = {};
  for (const p of spec.parts) byName[p.name] ??= p;
  const loc = (j, pivot) => [(J[j][0] - J[pivot][0]) * SC, (J[j][1] - J[pivot][1]) * SC];
  const relJ = (j) => [(J[j][0] - C.CX) * SC, (J[j][1] - C.G) * SC];
  // A probe: the base's own parts placed for channels S, exactly as its rig places them in play (no physics: the
  // loose parts aren't controls). cw: how far the control rig holds the legs (1: by angle; 0: the base's own).
  const probeA = (cw) => ({ t: 0, now: 0, dt: 0, flip: false, walkW: 0, r2ctrlW: cw, mo: { rig: {} } });
  function probe(S0, cw = 1) {
    const a = probeA(cw);
    const S = { ...ZERO, ...S0 };
    const memo = {};
    const matOf = (name) => {
      if (memo[name]) return memo[name];
      const p = byName[name];
      if (!p) return null;
      const base = p.parent ? matOf(p.parent) ?? [1, 0, 0, 1, 0, 0] : [1, 0, 0, 1, 0, 0];
      const [x, y] = p.at ? p.at(S, a) : [0, 0];
      const r = p.rot ? p.rot(S, a) : 0;
      const c = Math.cos(r);
      const s = Math.sin(r);
      const [A, B, Cc, D, E, F] = base;
      return (memo[name] = [A * c + Cc * s, B * c + D * s, -A * s + Cc * c, -B * s + D * c, A * x + Cc * y + E, B * x + D * y + F]);
    };
    return matOf;
  }
  // (a channel turning a part by one degree a degree, from the turn wanted: probed at 0, so the base's own offsets
  // (the arms' hang from the T-pose, a shrug kept out of the arm) come out of the base itself)
  const chanOf = (part, name, want, S) => wrapDeg((want - byName[part].rot({ ...ZERO, ...S, [name]: 0 }, probeA(1))) * R2D);

  // The rest geometry (the T-pose's joints: render/mobs/blankrigs.js bindPose).
  const restHip = relJ('hip');
  const vNavel = loc('navel', 'hip');
  const vRibs = loc('ribs', 'navel');
  const vChest = [loc('stern', 'ribs')[0] / 2, loc('stern', 'ribs')[1] / 2];
  const ARM = {};
  for (const k of SIDES) {
    const u = loc(`el${k}`, `sh${k}`);
    const f = loc(`wr${k}`, `el${k}`);
    ARM[k] = { l1: len(u), l2: len(f), phiU: Math.atan2(u[1], u[0]), phiF: Math.atan2(f[1], f[0]), hand: loc(`hand${k}`, `wr${k}`) };
  }
  const LEG = {};
  if (legs)
    for (const k of SIDES) {
      const P = info.pivots[k];
      LEG[k] = { lt: C.LT[k], ls: C.LS[k], socket: loc(`hip${k}`, 'hip'), heel: P.heel, ball: P.ball, toe: [P.ball[0] / 0.9, P.ball[1]], mid: P.mid };
    }
  const SOFT = {};
  const FACE = C.face;
  const eyeMid = [(FACE.eyeL[0] + FACE.eyeR[0]) / 2, (FACE.eyeL[1] + FACE.eyeR[1]) / 2];
  const eyeOf = { N: FACE.eyeL, F: FACE.eyeR };
  const DEPTH = FACE.R * 2;

  // A space's frame for a control in it: the rig's own (world), the root, the body, a bone (chest, head).
  const frameIn = (s, F) => F[s] ?? IDENT;

  // A limb reaching `target` from `root`, the elbow or knee on the pole's side: a pole near the line swings it
  // through (the two folds blended), so dragging a pole across never pops. -> { a1, a2 } (radians, twoBone's)
  function reach(root, target, l1, l2, pole, soft) {
    const d = sub(target, root);
    const D = Math.max(len(d), 1e-6);
    const b = clamp(cross(sub(pole, root), d) / (D * 0.12 * (l1 + l2)), -1, 1);
    if (b >= 1 || b <= -1) {
      const r = twoBone(root, target, l1, l2, { bend: b, soft });
      return { a1: r.a1, a2: r.a2 };
    }
    const rp = twoBone(root, target, l1, l2, { bend: 1, soft });
    const rm = twoBone(root, target, l1, l2, { bend: -1, soft });
    const u = (b + 1) / 2;
    return { a1: rm.a1 + wrap(rp.a1 - rm.a1) * u, a2: rm.a2 + (rp.a2 - rm.a2) * u };
  }
  // (where an IK target goes so that a soft reach lands on `d` from the root: the softness turned back)
  function unsoft(d, L, softK) {
    const s = softK * L;
    if (s <= 0 || d <= L - s) return d;
    const y = (d - (L - s)) / s;
    if (y >= 1 - 1e-9) return L + 5 * s;
    return L - s - s * Math.log(1 - y);
  }
  // A foot's roll (Rigify's and Advanced Skeleton's pivots) on its IK box: the box is the foot standing flat (its ankle
  // and its turn); the roll rocks it back onto the heel (below 0) or forward onto the ball, and past `rollBreak` on up
  // onto the toe tip; heel, ball and toe turn it about each pivot on their own; bank rocks it onto an edge (side to
  // side: in the three-quarter view, the ankle rises over the edge). -> { ankle, ang } (rig space, radians)
  function footRoll(k, box, Fs) {
    const L = LEG[k];
    let fo = toFrame(Fs, [box.x, box.y]);
    let fr = Fs.r + box.r * D2R;
    const about = (p, ang) => {
      if (!ang) return;
      const pw = add(fo, rot(p, fr));
      fo = add(pw, rot(sub(fo, pw), ang));
      fr += ang;
    };
    const roll = box.roll ?? 0;
    const brk = Math.max(1, box.rollBreak ?? 35);
    const bank = (box.bank ?? 0) * D2R;
    if (bank) fo = [fo[0], fo[1] - Math.abs(Math.sin(bank)) * (L.ball[0] - L.heel[0]) * 0.2];
    // (in the order a foot does it: back on the heel; or up off the heel about the ball, then on up about the toe tip
    // where the ball left it)
    about(L.heel, -(Math.max(0, -roll) + (box.heel ?? 0)) * D2R);
    about(L.ball, (clamp(roll, 0, brk) + (box.ball ?? 0)) * D2R);
    about(L.toe, (Math.max(0, roll - brk) + (box.toe ?? 0)) * D2R);
    return { ankle: fo, ang: fr };
  }

  // ---------- solve: the controls' values -> the base's channels ----------
  // V: { id: value }. -> { ch, frames, bones, at }: the channels; the spaces' frames; the bones (rig space) for
  // reading back and drawing; `at` where each IK target and pole wants its joint (drawn as the controls).
  function solve(V) {
    const ch = {};
    const F = { world: IDENT };
    const at = {};
    F.root = { x: V.root.x ?? 0, y: V.root.y ?? 0, r: (V.root.r ?? 0) * D2R };
    F.body = compose(frameIn(V.body.s ?? 'root', F), { x: V.body.x, y: V.body.y, r: (V.body.r ?? 0) * D2R });
    ch.x = F.body.x - restHip[0];
    ch.lift = -(F.body.y - restHip[1]);
    ch.hop = 0;
    ch.tilt = 0;
    const pelvisW = F.body.r + (V.hips.r ?? 0) * D2R;
    ch.pelvis = pelvisW * R2D;
    ch.turnP = V.hips.turn ?? 0;
    if (info.spirit) ch.wisp = V.hips.wisp ?? 0;
    if (info.serpent) ch.tailW = V.hips.tail ?? 0;
    if (C.wings) ch.wing = V.wings?.spread ?? 0;
    // the spine: the chest box places the chest (the waist bends as it can toward it), the FK circles on top
    let M = probe(ch);
    const navel = apply(M('torso'), vNavel);
    const Fc = frameIn(V.chest.s ?? 'body', F);
    const T = toFrame(Fc, [V.chest.x, V.chest.y]);
    let thC = Fc.r + (V.chest.r ?? 0) * D2R;
    at.chest = { p: T, r: thC };
    const Q = sub(T, rot(vChest, thC));
    let thW = Math.atan2(Q[1] - navel[1], Q[0] - navel[0]) - Math.atan2(vRibs[1], vRibs[0]);
    thW += (V.waist.r ?? 0) * D2R;
    thC += ((V.waist.r ?? 0) + (V.chestFK.r ?? 0)) * D2R;
    ch.waist = (wrap(thW - pelvisW) * R2D) / 0.55;
    ch.chest = wrap(thC - thW) * R2D - 0.45 * ch.waist;
    ch.turnC = V.chest.turn ?? 0;
    ch.neckR = V.neck.r ?? 0;
    M = probe(ch);
    F.chest = frameOfMat(M('chest'));
    const neckW = matAng(M('neckB'));
    // the head: its turn in its space (following the chest: the neck carries it)
    const hs = V.head.s ?? 'chest';
    const headSpaceR = hs === 'chest' ? neckW : frameIn(hs, F).r;
    ch.head = clamp(wrapDeg((headSpaceR + (V.head.r ?? 0) * D2R - neckW) * R2D), -75, 75);
    M = probe(ch);
    F.head = frameOfMat(M('head'));
    F.hips = frameOfMat(M('torso'));
    // the collarbones and the arms (IK or FK, eased by the arm's switch), each collarbone shrugging as its arm rises
    for (const k of SIDES) {
      const cla = V[`cla${k}`];
      ch[`reach${k}`] = cla.reach ?? 0;
      const fk = { sh: V[`sh${k}`].r ?? 0, el: V[`el${k}`].r ?? 0, hw: V[`wr${k}`].r ?? 0 };
      const w = clamp(V[`arm${k}`].ikfk ?? 0, 0, 1);
      let shrug = (cla.r ?? 0) + (cla.auto ?? 1) * 16 * raise(fk.sh);
      let res = fk;
      for (let it = 0; it < 12; it++) {
        ch[`shrug${k}`] = shrug;
        res = fk;
        if (w > 0) {
          const ik = armIK(k, ch, V, F);
          res = { sh: fk.sh + wrapDeg(ik.sh - fk.sh) * w, el: fk.el + wrapDeg(ik.el - fk.el) * w, hw: fk.hw + wrapDeg(ik.hw - fk.hw) * w };
          if (it === 0) at[`hand${k}`] = ik.at;
        }
        const next = (cla.r ?? 0) + (cla.auto ?? 1) * 16 * raise(res.sh);
        const done = Math.abs(next - shrug) < 1e-10;
        shrug = next;
        if (done || w <= 0) break;
      }
      ch[`shrug${k}`] = shrug;
      ch[`sh${k}`] = res.sh;
      ch[`el${k}`] = clamp(res.el, -150, 150);
      ch[`hw${k}`] = res.hw;
      if (!at[`hand${k}`]) at[`hand${k}`] = armTarget(k, V, F);
    }
    // the fingers: the hand's master (curl, spread, fist), each joint's own turn on top
    for (const k of SIDES) {
      const m = V[`fingers${k}`];
      for (const n of FINGERS)
        for (let j = 1; j <= 3; j++) {
          let v = (V[`f${k}_${n}${j}`]?.r ?? 0) + (m.curl ?? 0) * CURL[n][j - 1] + (j === 1 ? (m.spread ?? 0) * SPREAD[n] : 0);
          v += (FIST[n][j - 1] - v) * clamp(m.fist ?? 0, 0, 1);
          ch[`f${k}_${n}${j}`] = v;
        }
    }
    // the legs (IK with the foot roll, or FK), eased by each leg's switch
    if (legs) {
      for (const k of SIDES) {
        const w = clamp(V[`leg${k}`].ikfk ?? 1, 0, 1);
        const fk = { lt: V[`thigh${k}`].r ?? 0, ls: V[`shin${k}`].r ?? 0, lf: V[`ankle${k}`].r ?? 0 };
        let res = fk;
        const ik = legIK(k, ch, V, F, pelvisW);
        at[`foot${k}`] = ik.at;
        if (w > 0) res = { lt: fk.lt + wrapDeg(ik.lt - fk.lt) * w, ls: fk.ls + wrapDeg(ik.ls - fk.ls) * w, lf: fk.lf + wrapDeg(ik.lf - fk.lf) * w };
        ch[`lt${k}`] = res.lt;
        ch[`ls${k}`] = res.ls;
        ch[`lf${k}`] = res.lf;
        ch[`fx${k}`] = 0;
        ch[`fy${k}`] = 0;
        ch[`toe${k}`] = 0;
      }
    }
    // the eyes: each looking at its own target (riding the eye aim), the gaze -1..1 each way as the face rig takes it
    const Fe = frameIn(V.eyes.s ?? 'head', F);
    const Te = toFrame(Fe, [V.eyes.x, V.eyes.y]);
    F.eyes = { x: Te[0], y: Te[1], r: Fe.r + (V.eyes.r ?? 0) * D2R };
    const gaze = {};
    for (const k of SIDES) {
      const tgt = toFrame(F.eyes, [V[`eye${k}`].x, V[`eye${k}`].y]);
      const eye = toFrame(F.head, eyeOf[k]);
      const g = rot(sub(tgt, eye), -F.head.r);
      const d = Math.hypot(g[0], g[1], DEPTH);
      gaze[k] = [clamp(g[0] / d, -1, 1), clamp(-g[1] / d, -1, 1)];
      at[`eye${k}`] = { p: tgt, eye };
    }
    // (the face's left eye is the near one: on the screen's right as it faces you)
    ch.gazeLX = gaze.N[0];
    ch.gazeLY = gaze.N[1];
    ch.gazeRX = gaze.F[0];
    ch.gazeRY = gaze.F[1];
    ch.eyeBallX = (gaze.N[0] + gaze.F[0]) / 2;
    ch.eyeBallY = (gaze.N[1] + gaze.F[1]) / 2;
    ch.jawDrop = clamp(V.jaw.open ?? 0, 0, 1.5);
    ch.jawSide = clamp(V.jaw.side ?? 0, -1, 1);
    const bones = bonesOf(ch);
    return { ch, frames: F, bones, at };
  }
  // the arm's IK target, its pole, in the rig's space
  function armTarget(k, V, F) {
    const h = V[`hand${k}`];
    const Fs = frameIn(h.s ?? 'chest', F);
    return { p: toFrame(Fs, [h.x, h.y]), r: Fs.r + (h.r ?? 0) * D2R };
  }
  function armIK(k, ch, V, F) {
    const M = probe(ch);
    const shoulder = apply(M(`arm${k}u`), [0, 0]);
    const claA = matAng(M(`cla${k}`));
    const tg = armTarget(k, V, F);
    const pv = V[`elbow${k}`];
    const pole = toFrame(frameIn(pv.s ?? 'chest', F), [pv.x, pv.y]);
    const A = ARM[k];
    const { a1, a2 } = reach(shoulder, tg.p, A.l1, A.l2, pole, SOFT[`arm${k}`]);
    const uF = a1 - A.phiU;
    const fF = a1 + a2 - A.phiF;
    const S1 = { ...ch };
    S1[`sh${k}`] = chanOf(`arm${k}u`, `sh${k}`, uF - claA, S1);
    S1[`el${k}`] = chanOf(`arm${k}f`, `el${k}`, fF - uF, S1);
    const hw = chanOf(`hand${k}`, `hw${k}`, tg.r - fF, S1);
    return { sh: S1[`sh${k}`], el: S1[`el${k}`], hw, at: { ...tg, pole } };
  }
  function legIK(k, ch, V, F, pelvisW) {
    const M = probe(ch);
    const socket = apply(M('torso'), LEG[k].socket);
    const box = V[`foot${k}`];
    const Fs = frameIn(box.s ?? 'root', F);
    const { ankle, ang } = footRoll(k, box, Fs);
    const kp = V[`knee${k}`];
    const pole = toFrame(frameIn(kp.s ?? 'root', F), [kp.x, kp.y]);
    const { a1, a2 } = reach(socket, ankle, LEG[k].lt, LEG[k].ls, pole, SOFT[`leg${k}`]);
    const knee = add(socket, [Math.cos(a1) * LEG[k].lt, Math.sin(a1) * LEG[k].lt]);
    const end = add(knee, [Math.cos(a1 + a2) * LEG[k].ls, Math.sin(a1 + a2) * LEG[k].ls]);
    const thW = aimDown(socket, knee);
    const shW = aimDown(knee, end);
    return { lt: wrapDeg((thW - pelvisW) * R2D), ls: wrapDeg((shW - thW) * R2D), lf: wrapDeg((ang - shW) * R2D), at: { p: toFrame(Fs, [box.x, box.y]), r: Fs.r + (box.r ?? 0) * D2R, ankle, ang, pole } };
  }
  // The bones a pose makes (rig space): joints and turns, for reading a pose back into controls and for drawing.
  function bonesOf(ch, cw = 1) {
    const M = probe(ch, cw);
    const B = { M, ch };
    B.hips = apply(M('torso'), [0, 0]);
    B.pelvis = matAng(M('torso'));
    B.navel = apply(M('waistB'), [0, 0]);
    B.waist = matAng(M('waistB'));
    B.ribs = apply(M('chest'), [0, 0]);
    B.chest = matAng(M('chest'));
    B.chestC = apply(M('chest'), vChest);
    B.stern = apply(M('neckB'), [0, 0]);
    B.neck = matAng(M('neckB'));
    B.headO = apply(M('head'), [0, 0]);
    B.head = matAng(M('head'));
    B.skull = apply(M('head'), loc('skull', 'neck'));
    B.headC = apply(M('head'), FACE.mid);
    B.crown = apply(M('head'), loc('crown', 'neck'));
    for (const k of SIDES) {
      const mu = M(`arm${k}u`);
      const mf = M(`arm${k}f`);
      const mh = M(`hand${k}`);
      B[`cla${k}`] = { p: B.stern, q: apply(mu, [0, 0]), r: matAng(M(`cla${k}`)) };
      B[`arm${k}`] = { sh: apply(mu, [0, 0]), el: apply(mf, [0, 0]), wr: apply(mh, [0, 0]), hand: apply(mh, ARM[k].hand), u: matAng(mu), f: matAng(mf), h: matAng(mh) };
      // (the fingers: on the base's layout, turned by their channels, whether the rig has the bones or not)
      const fl = C.fingers?.[k];
      if (fl) {
        B[`fingers${k}`] = {};
        for (const n of FINGERS) {
          const fg = fl[n];
          let p = apply(mh, fg.at);
          let r = matAng(mh) + fg.rest;
          const pts = [p];
          for (let j = 1; j <= 3; j++) {
            r += fg.dir * (ch[`f${k}_${n}${j}`] ?? 0) * D2R;
            p = add(p, rot([fg.dir * fg.segs[j - 1], 0], r));
            pts.push(p);
          }
          B[`fingers${k}`][n] = pts;
        }
      }
      if (legs) {
        const mt = M(`thigh${k}`);
        const ms = M(`shin${k}`);
        const mfoot = M(`foot${k}`);
        B[`leg${k}`] = { socket: apply(mt, [0, 0]), knee: apply(ms, [0, 0]), ankle: apply(mfoot, [0, 0]), foot: matAng(mfoot), heel: apply(mfoot, LEG[k].heel), ball: apply(mfoot, LEG[k].ball), toe: apply(mfoot, LEG[k].toe) };
      }
    }
    return B;
  }

  // ---------- read: a pose (its channels) back into controls ----------
  // Writes into V the values of `ids` that make the same pose (frames F of the spaces from that pose's solve):
  // FK controls are the channels; IK targets go where the joints are (the softness turned back, so the soft reach
  // lands exactly there), poles off the bend; the spine and head as they stand.
  function read(V, ch, F, ids) {
    const B = bonesOf(ch);
    const want = new Set(ids);
    const put = (id, patch) => {
      if (want.has(id)) V[id] = { ...V[id], ...patch };
    };
    const posIn = (id, p) => fromFrame(frameIn(V[id].s ?? defsById[id].spaces?.[0] ?? 'world', F), p);
    const angIn = (id, r, near) => nearDeg((r - frameIn(V[id].s ?? defsById[id].spaces?.[0] ?? 'world', F).r) * R2D, near ?? 0);
    if (want.has('body')) {
      const p = posIn('body', B.hips);
      put('body', { x: p[0], y: p[1] });
    }
    put('hips', { r: nearDeg((B.pelvis - (F.body?.r ?? 0)) * R2D, V.hips.r ?? 0), turn: ch.turnP ?? 0 });
    if (want.has('chest')) {
      const p = posIn('chest', B.chestC);
      put('chest', { x: p[0], y: p[1], r: angIn('chest', B.chest, V.chest.r), turn: ch.turnC ?? 0 });
    }
    put('waist', { r: 0 });
    put('chestFK', { r: 0 });
    put('neck', { r: ch.neckR ?? 0 });
    if (want.has('head')) {
      const s = V.head.s ?? 'chest';
      const base = s === 'chest' ? B.neck : frameIn(s, F).r;
      put('head', { r: nearDeg((B.head - base) * R2D, V.head.r ?? 0) });
    }
    for (const k of SIDES) {
      const cla = V[`cla${k}`];
      put(`cla${k}`, { r: (ch[`shrug${k}`] ?? 0) - (cla.auto ?? 1) * 16 * raise(ch[`sh${k}`] ?? 0), reach: ch[`reach${k}`] ?? 0 });
      put(`sh${k}`, { r: nearDeg(ch[`sh${k}`] ?? 0, V[`sh${k}`].r ?? 0) });
      put(`el${k}`, { r: nearDeg(ch[`el${k}`] ?? 0, V[`el${k}`].r ?? 0) });
      put(`wr${k}`, { r: nearDeg(ch[`hw${k}`] ?? 0, V[`wr${k}`].r ?? 0) });
      const A = B[`arm${k}`];
      if (want.has(`hand${k}`)) {
        const L = ARM[k].l1 + ARM[k].l2;
        const d = dist(A.sh, A.wr);
        const tgt = add(A.sh, rot([unsoft(d, L, SOFT[`arm${k}`]), 0], Math.atan2(A.wr[1] - A.sh[1], A.wr[0] - A.sh[0])));
        const p = posIn(`hand${k}`, tgt);
        put(`hand${k}`, { x: p[0], y: p[1], r: angIn(`hand${k}`, A.h, V[`hand${k}`].r) });
      }
      if (want.has(`elbow${k}`)) put(`elbow${k}`, poleAt(`elbow${k}`, A.sh, A.el, A.wr, ARM[k].l1, V, F));
      for (const n of FINGERS) for (let j = 1; j <= 3; j++) put(`f${k}_${n}${j}`, { r: ch[`f${k}_${n}${j}`] ?? 0 });
      put(`fingers${k}`, { curl: 0, spread: 0, fist: 0 });
      if (legs) {
        const Lg = B[`leg${k}`];
        put(`thigh${k}`, { r: nearDeg(ch[`lt${k}`] ?? 0, V[`thigh${k}`].r ?? 0) });
        put(`shin${k}`, { r: nearDeg(ch[`ls${k}`] ?? 0, V[`shin${k}`].r ?? 0) });
        put(`ankle${k}`, { r: nearDeg(ch[`lf${k}`] ?? 0, V[`ankle${k}`].r ?? 0) });
        if (want.has(`foot${k}`)) {
          const L = LEG[k].lt + LEG[k].ls;
          const d = dist(Lg.socket, Lg.ankle);
          const tgt = add(Lg.socket, rot([unsoft(d, L, SOFT[`leg${k}`]), 0], Math.atan2(Lg.ankle[1] - Lg.socket[1], Lg.ankle[0] - Lg.socket[0])));
          const p = posIn(`foot${k}`, tgt);
          put(`foot${k}`, { x: p[0], y: p[1], r: angIn(`foot${k}`, Lg.foot, V[`foot${k}`].r), roll: 0, heel: 0, ball: 0, toe: 0, bank: 0 });
        }
        if (want.has(`knee${k}`)) put(`knee${k}`, poleAt(`knee${k}`, Lg.socket, Lg.knee, Lg.ankle, LEG[k].lt, V, F));
      }
    }
    return V;
  }
  // a pole off a bent joint: out from the line root-end through the joint, about the upper bone's length away
  // (a straight limb keeps the side its pole was on)
  function poleAt(id, root, mid, end, l1, V, F) {
    const d = sub(end, root);
    const u = unit(d);
    const along = (mid[0] - root[0]) * u[0] + (mid[1] - root[1]) * u[1];
    const foot = add(root, [u[0] * along, u[1] * along]);
    let n = sub(mid, foot);
    if (len(n) < 1e-6 * Math.max(1, l1)) {
      const now = toFrame(frameIn(V[id].s ?? defsById[id].spaces[0], F), [V[id].x, V[id].y]);
      const side = cross(sub(now, root), d) >= 0 ? 1 : -1;
      n = side > 0 ? [u[1], -u[0]] : [-u[1], u[0]];
    }
    const p = add(mid, rot([unit(n)[0] * l1 * 0.9, unit(n)[1] * l1 * 0.9], 0));
    const q = fromFrame(frameIn(V[id].s ?? defsById[id].spaces[0], F), p);
    return { x: q[0], y: q[1] };
  }

  // ---------- the rest pose, the T-pose ----------
  const defs = controlsOf(info);
  const defsById = Object.fromEntries(defs.map((d) => [d.id, d]));
  function blank() {
    const V = {};
    for (const d of defs) {
      const v = { x: 0, y: 0, r: 0 };
      if (d.spaces?.length) v.s = d.spaces[0];
      for (const [id, , , , , def] of d.attrs ?? []) v[id] = def;
      if (!d.move || d.kind === 'jaw') {
        delete v.x;
        delete v.y;
      }
      if (!d.turn && d.kind !== 'root') delete v.r;
      V[d.id] = v;
    }
    return V;
  }
  // (a pose given as channels (the rest is the base's own standing pose) read into every control)
  function fromChannels(ch, base = blank()) {
    const V = base;
    // the root at the feet, the body at the hips, the eyes on the face, the jaw shut
    V.body = { ...V.body, x: restHip[0], y: restHip[1] };
    const s0 = solve(V);
    read(V, ch, s0.frames, defs.map((d) => d.id));
    // (the eye aim between the eyes, each eye's own target on its eye: looking straight ahead)
    V.eyes = { ...V.eyes, x: eyeMid[0], y: eyeMid[1] };
    V.eyeN = { x: FACE.eyeL[0] - eyeMid[0], y: FACE.eyeL[1] - eyeMid[1] };
    V.eyeF = { x: FACE.eyeR[0] - eyeMid[0], y: FACE.eyeR[1] - eyeMid[1] };
    // and read once more where spaces hang on parts placed in the first read (the chest's frame for the hands)
    const s1 = solve(V);
    read(V, ch, s1.frames, defs.filter((d) => d.mode === 'ik' || d.id === 'head').map((d) => d.id));
    return V;
  }
  // (each limb's softness: only the reach past how it stands as drawn eases in, so it never snaps straight, while
  // anything as bent as standing, or more, is reached exactly: a planted foot never creeps, a pinned hand never drifts)
  const restBend = {};
  const restCh = (() => {
    const S = {};
    // (the base standing as drawn: its own legs at rest, read back as angles)
    if (legs) {
      const M = probe({ x: 0, lift: 0, hop: 0, tilt: 0, pelvis: 0 }, 0);
      for (const k of SIDES) {
        const hip = apply(M(`thigh${k}`), [0, 0]);
        const knee = apply(M(`shin${k}`), [0, 0]);
        const ank = apply(M(`foot${k}`), [0, 0]);
        const th = aimDown(hip, knee);
        const sh = aimDown(knee, ank);
        S[`lt${k}`] = th * R2D;
        S[`ls${k}`] = (sh - th) * R2D;
        S[`lf${k}`] = (matAng(M(`foot${k}`)) - sh) * R2D;
        restBend[`leg${k}`] = sh - th;
      }
    }
    return S;
  })();
  const softFor = (l1, l2, bend, max) => {
    const L = l1 + l2;
    const d = Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(bend));
    return clamp((L - d) / L - 0.002, 0.002, max);
  };
  for (const k of SIDES) {
    SOFT[`arm${k}`] = softFor(ARM[k].l1, ARM[k].l2, HG[`${k}f`] ?? 0, SOFT_ARM);
    if (legs) SOFT[`leg${k}`] = softFor(LEG[k].lt, LEG[k].ls, restBend[`leg${k}`] ?? 0, SOFT_LEG);
  }
  const REST = (() => {
    const V = fromChannels({ x: 0, lift: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, ...restCh });
    for (const k of SIDES) V[`arm${k}`] = { ikfk: 0 };
    if (legs) for (const k of SIDES) V[`leg${k}`] = { ikfk: 1 };
    return V;
  })();
  const BIND = (() => {
    const ch = { x: 0, lift: 0, pelvis: 0, waist: 0, chest: 0, neckR: 0, head: 0, ...restCh };
    for (const k of SIDES) {
      ch[`sh${k}`] = -HG[`${k}u`] * R2D;
      ch[`el${k}`] = -HG[`${k}f`] * R2D;
      ch[`hw${k}`] = -HG[`${k}h`] * R2D;
    }
    const V = fromChannels(ch);
    for (const k of SIDES) V[`arm${k}`] = { ikfk: 0 };
    if (legs) for (const k of SIDES) V[`leg${k}`] = { ikfk: 1 };
    return V;
  })();

  // ---------- mirror ----------
  // 'swap': the near and far sides trade poses (the arms reflected across the body, as a mirror shows them; the legs
  // keep stepping the way they face: both feet point the way the base faces, so a step forward stays forward), the
  // spine and head's turns and tilts reflected. 'nearToFar' / 'farToNear': one side's pose copied onto the other
  // the same way, the middle left as it is. Exact: the arms' bones come out at the reflected turns, worked back into
  // channels; IK controls are snapped to the result; mirroring twice gives the pose back.
  function mirror(V0, mode = 'swap') {
    const V = structuredClone(V0);
    const s = solve(V0);
    const ch0 = s.ch;
    const B0 = s.bones;
    const from = mode === 'nearToFar' ? ['N'] : mode === 'farToNear' ? ['F'] : ['N', 'F'];
    const other = (k) => (k === 'N' ? 'F' : 'N');
    const centre = mode === 'swap';
    const ch = { ...ch0 };
    if (centre) {
      V.root = { ...V.root, r: -(V.root.r ?? 0) };
      V.body = { ...V.body, r: -(V.body.r ?? 0) };
      V.hips = { ...V.hips, r: -(V.hips.r ?? 0), turn: -(V.hips.turn ?? 0) };
      V.chest = { ...V.chest, r: -(V.chest.r ?? 0), turn: -(V.chest.turn ?? 0) };
      for (const id of ['waist', 'chestFK', 'neck', 'head']) V[id] = { ...V[id], r: -(V[id].r ?? 0) };
      V.jaw = { ...V.jaw, side: -(V.jaw.side ?? 0) };
      // (the eye aim reflected across the face's middle, wherever its space: its place on the head flipped side to side)
      const Fe = s.frames[V0.eyes.s ?? 'head'] ?? IDENT;
      const onHead = fromFrame(s.frames.head, toFrame(Fe, [V0.eyes.x, V0.eyes.y]));
      const back = fromFrame(Fe, toFrame(s.frames.head, [2 * eyeMid[0] - onHead[0], onHead[1]]));
      V.eyes = { ...V.eyes, x: back[0], y: back[1], r: -(V0.eyes.r ?? 0) };
      for (const name of ['pelvis', 'waist', 'chest', 'neckR', 'head', 'turnC', 'turnP']) ch[name] = -(ch0[name] ?? 0);
    }
    // (the side pairs: values traded, the eyes' own aims reflected across the face)
    const swapped = {};
    for (const k of from) {
      const o = other(k);
      for (const d of defs.filter((x) => x.side === k && x.mirror)) {
        const src = V0[d.id];
        let v = structuredClone(src);
        if (d.id.startsWith('eye')) v = { x: -src.x, y: src.y };
        else if (/^(foot|knee)/.test(d.id)) {
          // (a foot's box and its knee's pole step the same way on the other side: kept off that side's own rest)
          const r0 = REST[d.id];
          const r1 = REST[d.mirror];
          v = { ...src, x: r1.x + (src.x - r0.x), y: r1.y + (src.y - r0.y), s: src.s };
        }
        swapped[d.mirror] = v;
      }
      ch[`shrug${o}`] = ch0[`shrug${k}`];
      ch[`reach${o}`] = ch0[`reach${k}`];
      for (const n of FINGERS) for (let j = 1; j <= 3; j++) ch[`f${o}_${n}${j}`] = ch0[`f${k}_${n}${j}`];
      if (legs) for (const c of ['lt', 'ls', 'lf']) ch[`${c}${o}`] = ch0[`${c}${k}`];
    }
    for (const [id, v] of Object.entries(swapped)) V[id] = v;
    // the arms: each bone of the new side at the reflection of the old side's turn (across the upright line: the
    // middle is reflected too; across the chest's own upright line when only one side is copied), worked back into
    // channels in order down the arm
    for (const k of from) {
      const o = other(k);
      const A = B0[`arm${k}`];
      const reflU = centre ? -A.u : 2 * B0.chest - A.u;
      const reflF = centre ? -A.f : 2 * B0.chest - A.f;
      const reflH = centre ? -A.h : 2 * B0.chest - A.h;
      const M = probe(ch);
      const claA = matAng(M(`cla${o}`));
      ch[`sh${o}`] = chanOf(`arm${o}u`, `sh${o}`, reflU - claA, ch);
      ch[`el${o}`] = chanOf(`arm${o}f`, `el${o}`, reflF - reflU, ch);
      ch[`hw${o}`] = chanOf(`hand${o}`, `hw${o}`, reflH - reflF, ch);
    }
    // FK controls take the new channels; the clavicles keep their auto-shrug and their manual part is read back
    for (const k of SIDES) {
      if (!from.includes(other(k))) continue;
      V[`sh${k}`] = { r: ch[`sh${k}`] };
      V[`el${k}`] = { r: ch[`el${k}`] };
      V[`wr${k}`] = { r: ch[`hw${k}`] };
      if (legs) {
        V[`thigh${k}`] = { r: ch[`lt${k}`] };
        V[`shin${k}`] = { r: ch[`ls${k}`] };
        V[`ankle${k}`] = { r: ch[`lf${k}`] };
      }
    }
    // the IK hands and the elbow poles snapped onto the mirrored arms (the legs' IK traded above, already exact)
    const s1 = solve({ ...V, ...Object.fromEntries(SIDES.map((k) => [`arm${k}`, { ikfk: 0 }])) });
    const ids = SIDES.filter((k) => from.includes(other(k))).flatMap((k) => [`hand${k}`, `elbow${k}`, `cla${k}`]);
    read(V, { ...s1.ch, ...Object.fromEntries(SIDES.flatMap((k) => [[`shrug${k}`, ch[`shrug${k}`]]])) }, s1.frames, ids);
    return V;
  }

  // ---------- spaces and where each control is drawn ----------
  // A control's space as a frame in the rig's space, at a solved pose (the head's "chest" space is the neck it rides;
  // each eye's own aim rides the eye aim).
  function frameFor(id, s, sol) {
    const F = sol.frames;
    if (id === 'eyeN' || id === 'eyeF') return F.eyes;
    if (id === 'head' && (s ?? 'chest') === 'chest') return { ...F.chest, r: sol.bones.neck };
    return F[s ?? defsById[id].spaces?.[0] ?? 'world'] ?? IDENT;
  }
  // Each control's place on the drawing (rig space): at, r (its turn, radians), size (px), and its own extras: a pole's
  // line to its joint, an FK circle's bone direction, a foot box's pivots, each eye's line from the eye.
  function place(sol, V) {
    const B = sol.bones;
    const F = sol.frames;
    const out = {};
    const put = (id, o) => {
      if (defsById[id]) out[id] = { size: defsById[id].size * H, ...o };
    };
    const dirOf = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    put('root', { at: [F.root.x, F.root.y], r: F.root.r });
    put('body', { at: [F.body.x, F.body.y], r: F.body.r });
    put('hips', { at: B.hips, r: B.pelvis });
    put('chest', { at: sol.at.chest.p, r: sol.at.chest.r });
    put('waist', { at: B.navel, r: B.waist, dir: dirOf(B.navel, B.ribs) });
    put('chestFK', { at: B.ribs, r: B.chest, dir: dirOf(B.ribs, B.stern) });
    put('neck', { at: B.stern, r: B.neck, dir: dirOf(B.stern, B.headO) });
    const up = rot([0, -FACE.R * 0.55], B.head);
    put('head', { at: add(B.crown, up), r: B.head });
    put('eyes', { at: [F.eyes.x, F.eyes.y], r: F.eyes.r, eyes: SIDES.map((k) => sol.at[`eye${k}`].p) });
    for (const k of SIDES) put(`eye${k}`, { at: sol.at[`eye${k}`].p, r: F.eyes.r, line: [sol.at[`eye${k}`].eye, sol.at[`eye${k}`].p] });
    const chin = toFrame(frameOfMat(B.M('head')), [FACE.chin[0] + (V.jaw.side ?? 0) * FACE.R * 0.35, FACE.chin[1] + (V.jaw.open ?? 0) * FACE.R * 0.45]);
    put('jaw', { at: chin, r: B.head, line: [toFrame(frameOfMat(B.M('head')), FACE.mouth), chin] });
    if (C.wings) put('wings', { at: add(B.stern, rot([-0.16 * H, -0.06 * H], B.chest)), r: B.chest });
    for (const k of SIDES) {
      const out1 = k === 'N' ? 1 : -1;
      const A = B[`arm${k}`];
      put(`cla${k}`, { at: [(B.stern[0] + A.sh[0]) / 2, (B.stern[1] + A.sh[1]) / 2], r: dirOf(B.stern, A.sh), line: [B.stern, A.sh] });
      put(`arm${k}`, { at: add(A.sh, rot([out1 * 0.13 * H, -0.05 * H], B.chest)), r: 0 });
      const tg = sol.at[`hand${k}`];
      put(`hand${k}`, { at: tg.p, r: tg.r });
      const pv = V[`elbow${k}`];
      const pole = toFrame(frameFor(`elbow${k}`, pv.s, sol), [pv.x, pv.y]);
      put(`elbow${k}`, { at: pole, r: 0, line: [A.el, pole] });
      put(`sh${k}`, { at: A.sh, r: A.u, dir: dirOf(A.sh, A.el) });
      put(`el${k}`, { at: A.el, r: A.f, dir: dirOf(A.el, A.wr) });
      put(`wr${k}`, { at: A.wr, r: A.h, dir: dirOf(A.wr, A.hand) });
      const fg = B[`fingers${k}`];
      put(`fingers${k}`, { at: add(A.hand, rot([out1 * 0.07 * H, 0.06 * H], 0)), r: 0, fingers: fg });
      if (fg) for (const n of FINGERS) for (let j = 1; j <= 3; j++) put(`f${k}_${n}${j}`, { at: fg[n][j - 1], r: dirOf(fg[n][j - 1], fg[n][j]), dir: dirOf(fg[n][j - 1], fg[n][j]), seg: [fg[n][j - 1], fg[n][j]] });
      if (legs) {
        const Lg = B[`leg${k}`];
        put(`leg${k}`, { at: add(Lg.knee, [out1 * 0.12 * H, 0]), r: 0 });
        const ft = sol.at[`foot${k}`];
        const Fb = { x: ft.p[0], y: ft.p[1], r: ft.r };
        put(`foot${k}`, { at: ft.p, r: ft.r, heel: toFrame(Fb, LEG[k].heel), ball: toFrame(Fb, LEG[k].ball), toe: toFrame(Fb, LEG[k].toe), sole: [toFrame(Fb, [LEG[k].heel[0] * 1.15, LEG[k].heel[1]]), toFrame(Fb, [LEG[k].toe[0] * 1.08, LEG[k].toe[1]])] });
        const kp = V[`knee${k}`];
        const kpole = toFrame(frameFor(`knee${k}`, kp.s, sol), [kp.x, kp.y]);
        put(`knee${k}`, { at: kpole, r: dirOf(kpole, Lg.knee), line: [Lg.knee, kpole] });
        put(`thigh${k}`, { at: Lg.socket, r: aimDown(Lg.socket, Lg.knee), dir: dirOf(Lg.socket, Lg.knee) });
        put(`shin${k}`, { at: Lg.knee, r: aimDown(Lg.knee, Lg.ankle), dir: dirOf(Lg.knee, Lg.ankle) });
        put(`ankle${k}`, { at: Lg.ankle, r: Lg.foot, dir: dirOf(Lg.ankle, Lg.toe) });
      }
    }
    return out;
  }

  return {
    defs,
    defsById,
    frameFor,
    place,
    rest: () => structuredClone(REST),
    bind: () => structuredClone(BIND),
    blank,
    solve,
    read,
    mirror,
    bonesOf,
    probe,
    H,
    // (for drawing: each finger's joints, the eyes, the jaw, the feet's pivots)
    face: FACE,
    eyeOf,
    legs,
    restHip,
  };
}

// A taur's horse legs (the centaur's, the deertaur's): an IK box on each hoof, nudging it from where the base's own
// gait puts it (rig2/smallrig.js heldFoot reads q{x,y,a}<leg>); its slider slants the cannon. Only on the taurs.
const HOOF_NAMES = { foreN: 'Near forehoof', foreF: 'Far forehoof', hindN: 'Near hind hoof', hindF: 'Far hind hoof' };
function withHooves(sv, info) {
  const HV = info?.ctrl?.hooves;
  if (!HV) return sv;
  const keys = Object.keys(HV);
  const other = (k) => k.slice(0, -1) + (k.endsWith('N') ? 'F' : 'N');
  const hoofDefs = keys.map((k) => ({ id: `hoof${k}`, name: HOOF_NAMES[k] ?? k, kind: 'ik', side: k.endsWith('N') ? 'N' : 'F', shape: 'box', layer: 'hooves', size: 0.06, move: true, spaces: ['root'], mirror: `hoof${other(k)}`, attrs: [['slant', 'Cannon slant', -120, 120, 0.5, Math.round(HV[k].a3 * R2D * 2) / 2]] }));
  const defs = [...sv.defs, ...hoofDefs];
  const defsById = { ...sv.defsById, ...Object.fromEntries(hoofDefs.map((d) => [d.id, d])) };
  const restHoof = (k) => ({ x: HV[k].x, y: HV[k].y, r: 0, s: 'root', slant: Math.round(HV[k].a3 * R2D * 2) / 2 });
  const addRest = (V) => ({ ...V, ...Object.fromEntries(keys.map((k) => [`hoof${k}`, restHoof(k)])) });
  const rootOf = (sol) => sol.frames.root ?? IDENT;
  return {
    ...sv,
    defs,
    defsById,
    rest: () => addRest(sv.rest()),
    bind: () => addRest(sv.bind()),
    solve(V) {
      const s = sv.solve(V);
      const ch = { ...s.ch };
      for (const k of keys) {
        const h = V[`hoof${k}`] ?? restHoof(k);
        const p = toFrame(rootOf(s), [h.x, h.y]);
        ch[`qx${k}`] = p[0];
        ch[`qy${k}`] = p[1];
        ch[`qa${k}`] = h.slant ?? HV[k].a3 * R2D;
      }
      return { ...s, ch };
    },
    read(V, ch, F, ids) {
      sv.read(V, ch, F, ids.filter((id) => !id.startsWith('hoof')));
      for (const k of keys) {
        if (!ids.includes(`hoof${k}`) || !Number.isFinite(ch[`qx${k}`])) continue;
        const q = fromFrame(F.root ?? IDENT, [ch[`qx${k}`], ch[`qy${k}`]]);
        V[`hoof${k}`] = { ...V[`hoof${k}`], x: q[0], y: q[1], slant: ch[`qa${k}`] ?? V[`hoof${k}`]?.slant };
      }
      return V;
    },
    mirror(V, mode) {
      const out = sv.mirror(V, mode);
      // (the near and far hooves of a pair trade their moves from rest)
      for (const k of keys.filter((q) => q.endsWith('N'))) {
        const f = other(k);
        const off = (q) => ({ dx: V[`hoof${q}`].x - HV[q].x, dy: V[`hoof${q}`].y - HV[q].y, ds: V[`hoof${q}`].slant - restHoof(q).slant });
        const put = (q, o) => (out[`hoof${q}`] = { ...V[`hoof${q}`], x: HV[q].x + o.dx, y: HV[q].y + o.dy, slant: restHoof(q).slant + o.ds });
        const a = off(k);
        const b = off(f);
        if (mode === 'swap') {
          put(k, b);
          put(f, a);
        } else if (mode === 'nearToFar') put(f, a);
        else if (mode === 'farToNear') put(k, b);
        else {
          out[`hoof${k}`] = V[`hoof${k}`];
          out[`hoof${f}`] = V[`hoof${f}`];
        }
      }
      return out;
    },
    frameFor: (id, s, sol) => (id.startsWith('hoof') ? rootOf(sol) : sv.frameFor(id, s, sol)),
    place(sol, V) {
      const P = sv.place(sol, V);
      for (const k of keys) {
        const h = V[`hoof${k}`] ?? restHoof(k);
        P[`hoof${k}`] = { at: toFrame(rootOf(sol), [h.x, h.y]), r: 0, size: 0.06 * (sv.H ?? 30) };
      }
      return P;
    },
  };
}

export const BIPED = {
  id: 'biped',
  name: 'Two legs',
  hint: 'Rigify human and Advanced Skeleton biped: IK/FK arms and legs with snapping, an IK spine with FK circles, head and eye aim, fingers, foot roll',
  // the human-style bases (render/mobs/blankrigs.js): their r2 info carries what this rig reads (`ctrl`)
  fits: (info) => Boolean(info?.ctrl?.hang && info.J?.shN && info.J?.shF && info.J?.stern),
  layers: LAYERS,
  // the IK/FK limbs: their switch (an attribute of a master), the controls of each mode
  limbs(defs) {
    const out = [];
    for (const k of SIDES) {
      for (const [limb, sw] of [[`arm${k}`, `arm${k}`], [`leg${k}`, `leg${k}`]]) {
        const mine = defs.filter((d) => d.limb === limb);
        if (!mine.length) continue;
        out.push({ id: limb, name: `${k === 'N' ? 'Near' : 'Far'} ${limb.startsWith('arm') ? 'arm' : 'leg'}`, switch: sw, ik: mine.filter((d) => d.mode === 'ik').map((d) => d.id), fk: mine.filter((d) => d.mode === 'fk').map((d) => d.id) });
      }
    }
    return out;
  },
  sets: setsOf,
  make: (rig) => withHooves(make(rig), rig.info),
};
