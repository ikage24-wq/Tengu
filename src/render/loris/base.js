// Weeping Loris's base: a copy of the hamster base (render/mobs/blankrodent.js), made 2026-12-12 by tools/studio/new-monster.mjs.
// Only this copy is worked on: the base itself is never edited, so the bases stay clean for future monsters (the
// player's rule). Kept from the base: its engine (a spine that bends and tips, rig.js's springs, blankquad.js's
// three-bone leg joints, everything drawn live, outlined only on its outer edge). Drawn new for the loris (step 2,
// 2026-12-12): its body, its limbs and hands, its hanky, its walk and its turn; its head is head.js.
//
// The Weeping Loris, side on, facing right:
//   body    a round woolly body, a little longer than tall, the back softly tufted, a cream chest and belly, a soft
//           cocoa stripe down its spine from the crown, its fur hanging low round its belly in a soft fluffy hem
//   limbs   short chunky legs, hidden under the hem: only its round pale mitten paws peek out below, all four (its far
//           ones a little ahead and behind the near ones standing). Never long jointed legs: four visible bent legs
//           read as a spider (2026-12-12, the player: "so gross it has spider legs"; the Manticore Cub before it)
//   hanky   a pale-blue lace hanky knotted at its throat, the point hanging down its chest, swinging a beat behind
//   walk    its own creep, a slow loris's: one paw at a time, near hind, near hand, far hind, far hand, so three
//           always grip; short shuffling steps under the hem, each paw lifted a little and set down softly; the body
//           gliding level with only a soft dip as each paw leaves, its head held steady whatever the body does
//   turn    round through a front view (rig `turn`): its body and limbs seen from a yaw, every joint where it stands
//           across the body, its face turning with it (head.js), its drawing changing sides only facing us
// Units: game px, about the middle of its spine; x forward, y down, s across the body (+ its near side, toward us
// side on, which goes to the left as it turns to face us).

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { E } from '../mobs/kit.js';
import { sprite } from '../pixel.js';
import { legDefs as legDefsOf, placeLeg, legDrawer } from '../mobs/blankquad.js';
import { frontPose } from '../mobs/turnkit.js';
import { PIECE_LOG, mixHex } from '../bossart/kit.js';
import { T as LT, FK, drawFace, drawEar as paintEar, eyeSpot } from './head.js';
import { shown, noLines } from '../partview.js';

const D2R = Math.PI / 180;
// (the Weeping Loris's warm honey-fawn fur, its cream belly, its soft ink: head.js T)
const C = { hi: LT.FUR.hi, lt: LT.FUR.lt, base: LT.FUR.base, sh: LT.FUR.sh1, deep: LT.FUR.sh2, dark: LT.FUR.deep, cream: LT.CREAM.base, creamLt: LT.CREAM.lt, stripe: LT.MASK.lt, palm: '#e9a993', tip: '#f6cdb6' };
const INK = LT.out;
// (its hanky: pale-blue lawn, a white lace edge, its own soft blue ink)
const HK = { hi: '#f6fbff', lt: '#e4f0fc', base: '#c9def4', sh: '#a3c0e2', deep: '#86a6d0', lace: '#ffffff', ink: '#7392c0' };
const smoothstep = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
const lerp = (a, b, u) => a + (b - a) * u;
const rot = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const mul = (p, k) => [p[0] * k, p[1] * k];
const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const dir = (an) => [Math.cos(an), Math.sin(an)];
const wrap = (x) => ((x % 1) + 1) % 1;
const wrapPi = (x) => x - TAU * Math.round(x / TAU);
const hexRgb = (c) => {
  const n = parseInt(c.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
// (a smooth closed curve through the points, `n` steps between each two)
function smoothLoop(pts, n) {
  const out = [];
  const N = pts.length;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % N];
    const p3 = pts[(i + 2) % N];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)));
    }
  }
  return out;
}
// (eased from key to key: [at, value] pairs over 0..1, each stretch smoothstepped, so it never jerks)
function keyed(v, keys) {
  if (v <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (v <= t1) return lerp(v0, v1, smoothstep((v - t0) / Math.max(1e-6, t1 - t0)));
  }
  return keys[keys.length - 1][1];
}

// ---------- The Weeping Loris ----------
// body: its outline round from the front of the chest, over the back, round the rump, along the belly (before its
// fur's soft tufts); kappa: how wide it is seen from the front against how long side on (a woolly ball: nearly as
// wide); seat: the bottom of the rump it sits on. fore/hind: each limb's top joint, its bones (each joint from the
// last, standing: elbows back, knees forward, both well bent), its widths at each joint, and how far across the
// body each joint stands (`s`: the shoulder or hip inside the body, the elbow or knee bowed out, the hand or foot
// under it). far: where the far limbs' tops sit against the near ones'. neck: its base on the chest, length, width,
// angle (degrees). head: the painted head's skull (head.js units at FK) and its muzzle, in px. sitAng: how far the
// body tips back to sit up.
const P = {
  name: 'Weeping Loris',
  speed: 14,
  body: [[9.0, -0.6], [8.2, -4.6], [5.6, -7.4], [1.6, -8.6], [-2.8, -8.6], [-6.8, -7.4], [-9.6, -4.6], [-10.6, -0.6], [-10.2, 3.6], [-8.4, 6.6], [-5.2, 8.1], [-1.4, 8.3], [2.6, 8.2], [6.2, 7.2], [8.6, 3.6]],
  kappa: 0.88,
  seat: [-7.4, 7.8],
  fore: { top: [5.0, 5.0], bones: [[-0.4, 2.3], [0.4, 2.2], [1.2, 0.8]], w: [5.6, 4.8, 4.2, 4.0], s: [4.4, 5.2, 5.2, 5.2] },
  hind: { top: [-5.4, 5.0], bones: [[1.0, 2.4], [-1.0, 2.4], [2.0, 0.6]], w: [6.8, 5.4, 4.6, 4.2], s: [5.0, 6.0, 6.0, 6.0] },
  far: [-1.0, -0.5],
  neck: { base: [7.2, -4.4], len: 3.2, w: 8.6, ang: -42 },
  head: { skull: [19 * FK, 18.6 * FK], muzzle: [15.8 * FK, 5.2 * FK, 7.4 * FK, 5.6 * FK] },
  sitAng: -54,
};

// ---------- Its moves (units: x, hop in body heights; angles in degrees) ----------
// curl: the spine (+ bunched round, − stretched); sit: up on its haunches; ball: curled into a ball; free: the limbs
// off the ground, hanging from the body; flop: lying on its back; reach: the head reaching forward (−: pulled in);
// jaw: open; ears: + perked, − flat back; hold: its hands up (0.5 at the chest, 1 at its face); wash: dabbing its
// eyes; throwArm: −1 raised over its head, +1 swung out ahead; snap: its hanky's point flicked out ahead (− drawn
// back, ≥1 flung out long). `spin`: whole turns of the body, [from, to, turns]. Each move: `anticT` its wind-up's length, `face` its face
// winding up, `faces` [from seconds, face] (each change under a quick blink), `tremble` how much it shakes winding up,
// `fx` its effects by name (drawn in drawFx). The blow lands at 0: the first key is the wound-up pose, held a moment
// so it shows even with no wind-up (in the open, where a monster strikes as it touches you).
// (Monsters only flinch, never knocked down; its gloat comes once a blow's move is done.)
export const LORIS_MOVES = {
  // Sudden Nip: the slow loris's own surprise. It draws back low, very slowly, its eyes narrowing (trembling with
  // the effort of being so slow); then lunges like lightning, head shot forward, a little nip; freezes there, caught
  // in the act, as a loris freezes; and creeps back home ever so slowly, sighing.
  nip: {
    anticT: 0.6,
    face: 'determined',
    tremble: 0.6,
    keys: [
      [0, { x: -0.12, crouch: 0.5, pitch: 5, head: 8, reach: -0.5, ears: -0.5, curl: 0.35, lift: -0.5 }],
      [0.06, { x: -0.14, crouch: 0.55, pitch: 6, head: 9, reach: -0.6, ears: -0.6, curl: 0.4, lift: -0.6 }, 'out'],
      [0.13, { x: 0.24, crouch: 0.1, pitch: -3, head: -4, reach: 1.2, ears: -0.2, curl: -0.35 }, 'in'],
      [0.19, { x: 0.22, crouch: 0.12, pitch: -2, head: -2, reach: 1.05, ears: 0, curl: -0.3 }, 'out'],
      [0.46, { x: 0.21, crouch: 0.12, pitch: -2, head: -2, reach: 1.0, ears: 0.1, curl: -0.28 }, 'lin'],
      [1.2, { x: 0.02, pitch: 0, head: 4, reach: 0, ears: -0.15, curl: 0.05 }, 'io'],
      [1.45, {}, 'io'],
    ],
    faces: [[0, 'nip'], [0.24, 'surprised'], [0.62, 'sigh']],
    fx: { chomp: 0.13 },
  },
  // Hanky Flick: it draws its chest back, the lace hanky knotted at its throat swinging back, then tosses its chest
  // forward and the hanky whips out ahead, flung long like a towel snapped, lace swishing; it settles, a paw to its
  // heart, sighing.
  hankysnap: {
    anticT: 0.5,
    face: 'determined',
    tremble: 0.3,
    keys: [
      [0, { snap: -1, pitch: -7, x: -0.08, head: -6, ears: 0.3, curl: -0.2, sit: 0.2, lift: 0.4 }],
      [0.05, { snap: -1.1, pitch: -8, x: -0.09, head: -7, ears: 0.35, curl: -0.22, sit: 0.22, lift: 0.5 }, 'out'],
      [0.13, { snap: 1, pitch: 9, x: 0.14, head: 7, ears: -0.3, curl: 0.2, crouch: 0.15 }, 'io'],
      [0.2, { snap: 0.85, pitch: 7, x: 0.13, head: 5, ears: -0.2, curl: 0.15, crouch: 0.12 }, 'out'],
      [0.44, { snap: 0.2, pitch: 2, x: 0.06, head: 1, curl: 0.04 }, 'io'],
      [0.74, { snap: 0, sit: 0.3, hold: 0.5, head: 4, ears: -0.25 }, 'io'],
      [1.05, { sit: 0.3, hold: 0.5, head: 5, ears: -0.2 }, 'lin'],
      [1.3, {}, 'io'],
    ],
    faces: [[0, 'effort'], [0.24, 'determined'], [0.6, 'sigh']],
    fx: { lace: [0.1, 0.36] },
  },
  // Sob Burst: a big shuddering gulp of breath, chin up, paws clasped; then it bawls, leaning in, its tears bursting
  // out ahead in two arcs; it heaves twice more, then sits back, a paw to its heart, wet-eyed.
  sobburst: {
    anticT: 0.6,
    face: 'hope',
    tremble: 0.3,
    keys: [
      [0, { sit: 0.4, hold: 0.5, lift: 0.8, pitch: -5, head: -12, ears: 0.45, reach: 0.15, curl: -0.15 }],
      [0.04, { sit: 0.42, hold: 0.5, lift: 0.9, pitch: -6, head: -13, ears: 0.5, reach: 0.15, curl: -0.16 }, 'out'],
      [0.1, { sit: 0, pitch: 6, head: 8, ears: -0.7, reach: 0.4, x: 0.1, crouch: 0.2, curl: 0.2 }, 'in'],
      [0.22, { lift: 0.3, pitch: 4, head: 5, ears: -0.6, reach: 0.3, x: 0.1, crouch: 0.12, curl: 0.12 }, 'out'],
      [0.36, { pitch: 7, head: 9, ears: -0.7, reach: 0.4, x: 0.1, crouch: 0.24, curl: 0.22 }, 'io'],
      [0.5, { lift: 0.25, pitch: 4, head: 5, ears: -0.6, reach: 0.3, x: 0.09, crouch: 0.12, curl: 0.12 }, 'io'],
      [0.64, { pitch: 6, head: 8, ears: -0.6, reach: 0.3, x: 0.08, crouch: 0.2, curl: 0.18 }, 'io'],
      [0.9, { sit: 0.32, hold: 0.5, head: 5, ears: -0.3, x: 0.03, lift: 0.3 }, 'io'],
      [1.18, { sit: 0.3, hold: 0.5, head: 2, ears: -0.1, lift: 0.4 }, 'io'],
      [1.45, {}, 'io'],
    ],
    faces: [[0, 'sob'], [0.82, 'weep']],
    fx: { tears: [0.08, 0.7], burst: true },
  },
  // A flinch: it shrinks back, eyes squeezed shut, two tears popping out; then wet-eyed again.
  hurt: {
    anticT: 0,
    keys: [[0, {}], [0.06, { x: -0.04, curl: 0.5, pitch: -8, head: -10, ears: -1, jaw: 0.4, reach: -0.4 }, 'out'], [0.24, { x: -0.04, curl: 0.3, pitch: -3, head: -6, ears: -0.6, jaw: 0.1, reach: -0.2 }], [0.46, { x: -0.02, curl: 0.08, pitch: -1, ears: -0.2 }, 'io'], [0.9, {}]],
    faces: [[0, 'hurt'], [0.42, 'weep']],
    fx: { drops: 0.05 },
  },
  // Gloating, once its blow's move is done: it sits up, paws clasped at its chest, chin up, eyes shut, quite pleased.
  gloat: {
    anticT: 0,
    keys: [[0, {}], [0.3, { sit: 0.35, hold: 0.5, head: -9, ears: 0.4, lift: 0.3, curl: -0.08 }, 'out'], [0.85, { sit: 0.36, hold: 0.5, head: -10, ears: 0.45, lift: 0.35, curl: -0.08 }, 'lin'], [1.25, {}, 'io']],
    faces: [[0.12, 'happy'], [1.05, 'calm']],
  },
};
const POOL = ['nip', 'hankysnap', 'sobburst'];
// Its idle acts (the life pass, 2026-12-12, the player: "make the monsters have more life they feel lifeless now"),
// each its own, acted as a weepy little poet would: offsets on its standing pose keyed [seconds, pose, ease], so its
// breathing goes on through them, and its faces [from seconds, face], each change made under a blink.
const IDLE_ACTS = {
  // a long sigh: a slow breath in, chest up, nose lifting; held a moment; let out, shoulders sinking, head drooping,
  // ears going down; then slowly straightening
  sigh: {
    keys: [[0, {}], [0.9, { lift: 0.4, pitch: -2.5, head: -6, ears: 0.25, curl: -0.08 }, 'io'], [1.25, { lift: 0.42, pitch: -2.7, head: -7, ears: 0.3, curl: -0.08 }], [2.7, { lift: -0.3, crouch: 0.35, pitch: 1.5, head: 13, ears: -0.6, curl: 0.3, reach: -0.25 }, 'out'], [3.3, { lift: -0.25, crouch: 0.3, pitch: 1.2, head: 11, ears: -0.5, curl: 0.26, reach: -0.2 }], [4.2, {}, 'io']],
    faces: [[0.8, 'sigh'], [3.4, 'calm']],
  },
  // dabbing its eyes: it rocks back a little onto its haunches, brings both paws up to its face and dabs, eyes shut;
  // then puts them down, eyes still wet, with a sniff
  dab: {
    keys: [[0, {}], [0.6, { sit: 0.26, hold: 0.5, head: 3, ears: -0.15 }, 'io'], [1.0, { sit: 0.3, hold: 1, head: 6, ears: -0.3 }, 'out'], [1.25, { sit: 0.3, hold: 1, wash: 1, head: 8, ears: -0.35 }], [2.5, { sit: 0.3, hold: 1, wash: 1, head: 7, ears: -0.35 }], [2.9, { sit: 0.24, hold: 0.5, head: -3, ears: 0.1, reach: 0.1 }, 'io'], [3.6, {}, 'io']],
    faces: [[0.9, 'dab'], [2.7, 'weep'], [3.9, 'calm']],
  },
  // gazing up at the moon: its head lifting slowly, neck stretched, ears up, eyes shining; held, still; then down
  moon: {
    keys: [[0, {}], [1.3, { head: -24, reach: 0.3, pitch: -3, lift: 0.2, ears: 0.45, curl: -0.1 }, 'io'], [3.0, { head: -26, reach: 0.34, pitch: -3.4, lift: 0.22, ears: 0.5, curl: -0.12 }, 'lin'], [4.2, {}, 'io']],
    faces: [[0.9, 'moon'], [3.2, 'calm']],
  },
};
const ACT_ORDER = ['sigh', 'dab', 'moon'];
// (faces with its eyes shut: a change to or from one shows it under the closed lids)
const SHUT = new Set(['dab', 'sob', 'effort', 'hurt', 'happy', 'sleep', 'blink']);
// (an idle act's offsets at time t into it, each key eased in from the last)
function actAt(act, t) {
  const K = act.keys;
  let i = 0;
  while (i < K.length - 1 && t >= K[i + 1][0]) i++;
  if (i >= K.length - 1) return { ...K[K.length - 1][1] };
  const [t0, p0] = K[i];
  const [t1, p1, ease] = K[i + 1];
  const u = (EASE[ease] ?? smoothstep)(clamp((t - t0) / Math.max(1e-6, t1 - t0), 0, 1));
  const out = {};
  for (const k of new Set([...Object.keys(p0), ...Object.keys(p1)])) out[k] = (p0[k] ?? 0) + ((p1[k] ?? 0) - (p0[k] ?? 0)) * u;
  return out;
}
const faceOfAct = (act, t) => act.faces.reduce((f, [at, name]) => (t >= at ? name : f), 'calm');
const lengthOf = (mv) => mv.keys[mv.keys.length - 1][0];
const EASE = { out: (u) => 1 - (1 - u) ** 3, in: (u) => u * u * u, io: smoothstep, lin: (u) => u };
function poseAt(mv, t, antic, base) {
  const keys = mv.keys.map(([kt, pose, ease]) => [kt, { ...base, ...pose }, ease]);
  if (t < 0) {
    const out = {};
    for (const k of Object.keys(base)) out[k] = base[k] + (keys[0][1][k] - base[k]) * smoothstep(antic);
    return out;
  }
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  if (i >= keys.length - 1) return { ...keys[keys.length - 1][1] };
  const [t0, p0] = keys[i];
  const [t1, p1, ease] = keys[i + 1];
  const u = (EASE[ease] ?? smoothstep)(clamp((t - t0) / Math.max(1e-6, t1 - t0), 0, 1));
  const out = {};
  for (const k of Object.keys(p0)) out[k] = p0[k] + (p1[k] - p0[k]) * u;
  return out;
}
// (whole turns of the body at move time t: each [from, to, turns] eased in and out, added up)
const spinAt = (mv, t) => (mv?.spin ?? []).reduce((s, [a, b, n]) => s + n * smoothstep((t - a) / (b - a)), 0);

const CH = ['x', 'lift', 'hop', 'pitch', 'crouch', 'curl', 'sit', 'ball', 'free', 'flop', 'head', 'reach', 'jaw', 'ears', 'hold', 'wash', 'throwArm', 'snap'];
const EMPTY = () => sprite('rig|blankempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));
// (a curve from p0 to p1 leaving with slope m0, arriving with slope m1)
const herm = (p0, p1, m0, m1, v) => {
  const v2 = v * v;
  const v3 = v2 * v;
  return (2 * v3 - 3 * v2 + 1) * p0 + (v3 - 2 * v2 + v) * m0 + (-2 * v3 + 3 * v2) * p1 + (v3 - v2) * m1;
};
// (a bent spine: `curl` radians from one end of the body to the other, the body's outline carried round the arc)
function bendOf(curl, len) {
  const k = curl / Math.max(1, len);
  if (Math.abs(k) < 1e-5) return { pt: (p) => p, ang: () => 0 };
  const R = 1 / k;
  return {
    pt: ([x, y]) => {
      const ph = x / R;
      return [(R - y) * Math.sin(ph), R - (R - y) * Math.cos(ph)];
    },
    ang: (x) => x / R,
  };
}
// One limb at q in its stride: planted (q under its duty: s how far through), then lifted, carried and set down (v how
// far through): lifted quickly and set down slowly, as a loris places each paw as if testing the branch; a hand opens
// a little as it leaves and closes as it lands. (Where it is along the ground: the skeleton, which keeps a planted
// paw where it was set down.)
function stepOf(q, duty, liftH, fore) {
  if (q < duty) return { lift: 0, s: q / duty, v: -1, open: 0 };
  const v = (q - duty) / (1 - duty);
  const up = Math.sin(Math.PI * (1 - (1 - v) ** 1.6)) ** 2;
  const open = fore ? smoothstep(v / 0.3) * (1 - smoothstep((v - 0.78) / 0.22)) : 0.4 * Math.sin(Math.PI * v) ** 2;
  return { lift: liftH * up, s: -1, v, open };
}

// ---------- The rig ----------
function lorisRig() {
  const defs = legDefsOf({ fore: P.fore, hind: P.hind, far: P.far }, (v) => v);
  for (const L of Object.values(defs)) L.s = (L.hind ? P.hind : P.fore).s;
  const pawUp = P.fore.w[3] * 0.45;
  const hb = defs.foreN.rest[3][1] + pawUp;
  const LF = defs.foreN.reach;
  const xs = P.body.map((p) => p[0]);
  const bodyLen = Math.max(...xs) - Math.min(...xs);
  const topY = Math.min(...P.body.map((p) => p[1]));
  const botY = Math.max(...P.body.map((p) => p[1]));
  const neckTop = add(P.neck.base, mul(dir(P.neck.ang * D2R), P.neck.len));
  const headTop = neckTop[1] - P.head.skull[1] - 1.2;
  const H = hb - Math.min(topY, headTop);
  const outline0 = smoothLoop(P.body, 4);
  // (its fur: soft round tufts along the back and the rump, none along the chest and the belly; how much at each
  // point of the outline, read from where it is round the body's middle)
  const mid0 = [(Math.max(...xs) + Math.min(...xs)) / 2, (topY + botY) / 2];
  const fur0 = outline0.map(([x, y], i) => {
    const an = Math.atan2(y - mid0[1], x - mid0[0]);
    const back = smoothstep((-Math.sin(an) + 0.15) / 0.5) * (1 - 0.6 * smoothstep((Math.cos(an) - 0.3) / 0.4));
    const rump = smoothstep((-Math.cos(an) - 0.2) / 0.5) * smoothstep((0.75 - Math.sin(an)) / 0.4);
    // (and its hem: the belly's fur hanging in soft round tufts over its legs)
    const hem = smoothstep((Math.sin(an) - 0.5) / 0.3);
    return Math.max(Math.max(back, rump) * 0.34 * Math.sin(i * 0.5 * Math.PI * 0.6) ** 2, hem * 0.42 * Math.sin(i * 0.5 * Math.PI * 0.8) ** 2);
  });
  const CURL = [-bodyLen / (-topY * 1.15), bodyLen / (botY * 1.15)];
  // Its creep's length (px the body goes in one whole stride), longer and quicker as it hurries.
  const cycleOf = (r) => 9 + 2.5 * r;
  // (each limb's place in the stride, a quarter apart: near hind, near hand, far hind, far hand; and how long each is
  // planted, shorter as it hurries)
  const STEP_AT = { hindN: 0, foreN: 0.25, hindF: 0.5, foreF: 0.75 };
  const dutyOf = (r) => ({ hindN: 0.82 - 0.14 * r, foreN: 0.76 - 0.14 * r, hindF: 0.82 - 0.14 * r, foreF: 0.76 - 0.14 * r });
  // The creep, from each limb's place in its step and how much it hurries r: each limb's step, and how the body
  // answers each one leaving the branch (a soft dip, the front lifting a touch as a hand reaches out, the body
  // lengthening as it reaches and gathering as a foot comes up).
  function creep(PH, r) {
    const D = dutyOf(r);
    const steps = {};
    for (const k of Object.keys(STEP_AT)) {
      const fore = k.startsWith('fore');
      steps[k] = stepOf(PH[k], D[k], LF * (fore ? 0.32 + 0.06 * r : 0.22 + 0.05 * r), fore);
    }
    const sw = (k) => (steps[k].v >= 0 ? Math.sin(Math.PI * steps[k].v) ** 2 : 0);
    const fs = sw('foreN') + sw('foreF');
    const hs = sw('hindN') + sw('hindF');
    return { steps, D, rise: -(fs * 0.34 + hs * 0.22), pitch: -fs * 1.3 + hs * 0.8, curl: -fs * 0.05 + hs * 0.05 };
  }
  // A hand's tip through its stride (radians on its lowest bone): planted flat, the wrist rising as the body passes
  // over; peeled off the branch wrist first, hanging as it's carried, the fingers reaching out ahead, laid flat.
  const handTip = (g) => (g.v < 0 ? -0.3 * smoothstep((g.s - 0.55) / 0.45) : keyed(g.v, [[0, -0.3], [0.3, -1.05], [0.62, -0.25], [0.86, 0.28], [1, 0]]));
  // A foot's: flat, its heel lifting a little at the end; its toes trailing as it's carried, flat to land.
  const footTip = (g) => (g.v < 0 ? -0.14 * smoothstep((g.s - 0.6) / 0.4) : keyed(g.v, [[0, -0.14], [0.35, -0.24], [0.8, 0], [1, 0]]));
  const HD = P.head;

  function skeleton(S, a) {
    const st = a.mo.rig;
    const t = a.t;
    const w = a.walkW ?? 0;
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    // (following a beat behind and settling, never snapping)
    const F = (st.lrF ??= {});
    const follow = (key, goal, k, c) => {
      const f0 = (F[key] ??= [goal, 0]);
      for (let n = 0; n < 2; n++) {
        f0[1] += ((goal - f0[0]) * k - f0[1] * c) * (dt / 2);
        f0[0] += f0[1] * (dt / 2);
      }
      return f0[0];
    };
    const followA = (key, goal, k, c) => (F[key] ? follow(key, F[key][0] + wrapPi(goal - F[key][0]), k, c) : follow(key, goal, k, c));
    const r = st.lrRun ?? 0;
    const cyc = cycleOf(r);
    // Its stride: each limb its own place in its step, all going on by how far it really went (pose: lrDu). When the
    // drawing's mirror swaps, facing us, near and far trade places (each paw where it stood on the ground, mirrored)
    // and their places in their steps with them, so nothing jumps.
    const PH = (st.lrPh ??= { ...STEP_AT });
    const FT = (st.lrFt ??= {});
    const sxNow = a.turnSx ?? 1;
    if (st.lrSkSx !== undefined && st.lrSkSx !== sxNow) {
      for (const [n, fa] of [['hindN', 'hindF'], ['foreN', 'foreF']]) {
        [PH[n], PH[fa]] = [PH[fa], PH[n]];
        const A = FT[n];
        FT[n] = FT[fa] && { ...FT[fa], x: -FT[fa].x, lx: -FT[fa].lx, tgt: -FT[fa].tgt, off: -FT[fa].off, m0: -(FT[fa].m0 ?? 0) };
        FT[fa] = A && { ...A, x: -A.x, lx: -A.lx, tgt: -A.tgt, off: -A.off, m0: -(A.m0 ?? 0) };
      }
      st.lrU = wrap((st.lrU ?? 0) + 0.5);
    }
    st.lrSkSx = sxNow;
    const du = st.lrDu ?? 0;
    st.lrDu = 0;
    st.lrU = wrap((st.lrU ?? 0) + du);
    const D0 = dutyOf(r);
    // (a paw on a longer step than usual, as one stepping back after turning round, takes longer over it; and one in
    // the air when it stops, to turn round on the spot, still sets itself down, never left hovering)
    for (const k of Object.keys(PH)) {
      const air = PH[k] >= D0[k];
      PH[k] = wrap(PH[k] + (air ? Math.max(du * (FT[k]?.rate ?? 1), w >= 0.02 ? (dt * (1 - D0[k])) / 0.3 : 0) : du));
    }
    // (the ground it went by since the last frame, along the way it's drawn facing: backward in a turn's first half)
    const step = st.lrStep ?? 0;
    st.lrStep = 0;
    const dirS = st.lrDirS ?? 1;
    // (walking but held where it is, as the game holds it to turn round mid-walk: its paws do as they do standing, a
    // quick little step each when one's left behind; its creep goes on once it's round. Turned round on the move, it
    // creeps on through the turn.)
    const halt = w < 0.02 || (st.lrMov ?? 0) < 2;
    // (setting off again: its four paws start their creep in its proper order, a quarter of a stride apart, each from
    // where it stands, so near and far never step together)
    if (st.lrHalt && !halt) {
      for (const k of Object.keys(PH)) {
        PH[k] = wrap((st.lrU ?? 0) + STEP_AT[k]);
        // (one whose place is mid-step lifts from the start of its step, never already up)
        if (PH[k] >= D0[k]) PH[k] = D0[k];
        if (FT[k]) FT[k].down = true;
      }
    }
    st.lrHalt = halt;
    // (how far it's settled into standing: held to turn round, its far paws stand staggered as they do at rest)
    st.lrHW = (st.lrHW ?? 0) + ((halt ? 1 : 0) - (st.lrHW ?? 0)) * Math.min(1, dt * 8);
    // (a planted paw left too far behind, as one set down facing us when it turns back side on, steps now; and one too
    // far ahead, as a far paw whose place under the body swings back past it as it turns side on again, steps back:
    // never a short leg stretched long under its belly)
    for (const k of Object.keys(PH)) {
      const s0 = FT[k];
      const o0 = ((s0?.off ?? 0) - step) * dirS;
      if (!halt && s0 && PH[k] < D0[k] && (o0 < -((cyc * D0[k]) / 2) * 1.15 || o0 > ((cyc * D0[k]) / 2) * 1.6)) {
        PH[k] = D0[k];
        // (a new step from where it stands, even one just landing)
        s0.down = true;
      }
      // (setting off again with a paw down whose place in the stride is mid-step: its step starts from the start)
      if (!halt && s0?.down && s0.sv < 0 && PH[k] >= D0[k] && (PH[k] - D0[k]) / (1 - D0[k]) > 0.25) PH[k] = D0[k];
    }
    const G = creep(PH, r);
    // Turning round (a.turnF: 0 side on, 1 facing us): seen from a yaw, each point at x along the body and s across
    // it drawn at x cos + s sin about the middle (x 0, where the drawing's mirror changes); walking, its limbs keep
    // stepping till the middle of the turn, then plant (a.strideW, turnkit.js frontPose).
    const f = clamp(a.turnF ?? 0, 0, 1);
    // (its head leads the body round, a touch further on through the turn whichever way it goes; the same at both
    // ends, so the change of sides still comes with the body's)
    const fd = f - (st.lrF0 ?? f);
    st.lrF0 = f;
    const ldGoal = fd > 1e-4 ? 1 : fd < -1e-4 ? -1 : (st.lrLd ?? 0);
    st.lrLd = clamp((st.lrLd ?? 0) + (ldGoal - (st.lrLd ?? 0)) * Math.min(1, dt * 10), -1, 1);
    const fh = clamp(f + st.lrLd * 0.7 * f * (1 - f), 0, 1);
    const cY = Math.cos((f * Math.PI) / 2);
    const sY = Math.sin((f * Math.PI) / 2);
    const pr = (p, s = 0) => [p[0] * cY - s * sY, p[1]];
    const sit = clamp(S.sit, 0, 1);
    const ball = clamp(S.ball, 0, 1);
    const flop = clamp(S.flop, 0, 1);
    const free = clamp(S.free, 0, 1);
    const still = (1 - sit) * (1 - ball) * (1 - flop);
    // (its steps go on all through a turn round while it walks, never faded by it: faded, planted paws would skate
    // along with the body; facing us it takes shorter, quicker steps, the same ground covered)
    const gw = w * still;
    const amp = lerp(1, 0.7, f);
    // (the body's own walk motion, gone as it faces us)
    const bw = w * (1 - f) * still;
    // The body: its spine bent and tipped (sitting up), turned whole by a roll.
    const curl = clamp(S.curl + follow('curlG', G.curl * bw, 320, 26), CURL[0], CURL[1]);
    const bend = bendOf(curl, bodyLen);
    const spinA = (a.lrSpin ?? 0) * TAU;
    const posture = (S.pitch + follow('pitchG', G.pitch * bw, 300, 26) + sit * P.sitAng) * D2R;
    const th = posture + spinA;
    const bent = outline0.map((p) => bend.pt(p));
    let cen = [0, 0];
    if (ball > 0) {
      for (const p of bent) cen = add(cen, p);
      cen = mul(cen, ball / bent.length);
    }
    const local = (p) => rot(sub(bend.pt(p), cen), th);
    // (how high its spine rides: on its limbs, or resting on whatever is lowest of it; never sunk into the ground)
    let lowY = 0;
    for (const p of bent) lowY = Math.max(lowY, rot(sub(p, cen), th)[1]);
    const support = clamp(1 - Math.max(sit, ball, flop), 0, 1);
    const pLegs = hb + S.lift - clamp(S.crouch, 0, 1.2) * hb * 0.3;
    let pH = Math.max(lowY + 0.15, lerp(lowY + 0.15, pLegs, support));
    pH += S.hop + follow('rise', G.rise * bw, 300, 24);
    const seatNow = local(P.seat);
    const shiftX = (P.seat[0] - seatNow[0]) * sit;
    const pivot = [S.x + shiftX, -pH];
    const at = (p) => add(pivot, local(p));
    const tangent = (x) => th + bend.ang(x);
    const ground = -pawUp;
    // The head: on its short neck from the chest, held level whatever the body does (a loris's head stays steady as
    // it creeps); tucked in curled up.
    const nb = at(P.neck.base);
    const reach = clamp(S.reach, -1, 1.2);
    const na = tangent(P.neck.base[0]) + (P.neck.ang + 30 * Math.max(0, reach) - 26 * Math.max(0, -reach) + sit * 34 + ball * 110) * D2R;
    const nlen = P.neck.len * (1 + 0.5 * Math.max(0, reach) - 0.4 * Math.max(0, -reach) - ball * 0.4);
    const hp = add(nb, mul(dir(na), nlen));
    const ha = followA('head', spinA + (S.head + ball * 46 + (a.lrLook ?? 0)) * D2R, 230, 24);
    const headPt = (p) => add(hp, rot(p, ha));
    // Its hands held up: at its chest, at its face; dabbing its eyes; raised over its head, or swung out ahead.
    const chestPaw = add(nb, rot([3.6, 4.2], posture * 0.2));
    const facePaw = headPt([HD.muzzle[0] - 2.4, HD.muzzle[1] - 1.6]);
    const above = headPt([-1, -HD.skull[1] - 2.6]);
    const ahead = headPt([HD.muzzle[0] + 4.4, HD.muzzle[1] + 1.6]);
    const hk = clamp(Math.max(S.hold * 2, S.wash, Math.abs(S.throwArm)), 0, 1);
    const heldAt = (far) => {
      let p = lerp2(chestPaw, facePaw, clamp(S.hold * 2 - 1, 0, 1));
      const ta = S.throwArm;
      p = ta < 0 ? lerp2(p, above, -ta) : lerp2(p, ahead, ta);
      if (S.wash > 0) {
        const ph = t * 4 + (far ? Math.PI : 0);
        p = lerp2(p, headPt([HD.muzzle[0] - 3.4, -1.2 + Math.sin(ph) * 0.8]), clamp(S.wash, 0, 1));
      }
      return far ? add(p, [1.5, -1.6]) : p;
    };
    // The limbs: each worked out side on, then every joint seen from the yaw where it stands across the body.
    const Lg = {};
    for (const [k, L] of Object.entries(defs)) {
      const g = G.steps[k];
      const T = at(L.top);
      const fore = !L.hind;
      // (standing, its paws staggered as a loris holds a branch: the far hand a little ahead of the near one, the far foot a
      // little behind, so all four show side on; walking, the steps' own phases stagger them)
      const stag = L.far ? (fore ? 3.6 : -2.2) * (1 - gw * (1 - st.lrHW)) : 0;
      // A paw on the ground stays where it was set down: each frame it moves back under the body exactly as far as
      // the ground went by (pose: lrStep, along the way it's drawn facing, so backward in a turn's first half, before
      // the mirror swaps). Lifted, it's carried to a stride ahead the way it's going: forward walking, back in a
      // turn's first half, sideways in short steps facing us. So it never slides on the ground: no moonwalking (the
      // player 2026-12-12, "inform other sessions of this bug its in every remake"; tests/moonwalk.test.js).
      // (kept as where it is on the screen, not from its place under the body: that place swings across as the body
      // turns, and a paw kept from it would swivel along the ground with it)
      const duty = G.D[k];
      const reach0 = (cyc * duty) / 2;
      const reach = reach0 * amp;
      const baseX = L.rest[3][0] + stag + (S.x + shiftX) * 0.35 * (1 - w);
      const home = baseX * cY - (L.far ? -1 : 1) * L.s[3] * sY;
      const sp = (FT[k] ??= { x: home, lx: home, tgt: home, down: true, sv: -1 });
      // (where it would be if it stayed on the ground: how fast it goes over the ground is measured from it)
      const xg = sp.x - step;
      let liftNow = g.lift * gw;
      if (halt || sp.sv >= 0) {
        // Standing (or turning round where it stands): its paws stay put too, each taking a quick little step back
        // under it when it's been left too far (as the body comes round over it, or as it stops), never sliding;
        // which paw steps, below the limbs. (Sitting or curled up, its paws are elsewhere: back in their places.)
        // (each step from the spot it left, on the ground and going by with it, to its place under the body where it
        // lands, a little ahead if it's going on: that place still swings across as the body comes round, so it's
        // followed to the end, never a leg left stretched long under the belly)
        sp.x -= step;
        sp.rate = 1;
        liftNow = 0;
        if (still < 0.05) Object.assign(sp, { x: home, lx: home, tgt: home, down: true, sv: -1 });
        else {
          // (a step still in the air as it stopped walking: carried on from there, as high and as fast as it was going,
          // to where it belongs)
          if (!sp.down && sp.sv < 0) Object.assign(sp, { sv: 0, lx: sp.x, lead: dirS * (st.lrMov ?? 0) * 0.15, v0: sp.vr ?? 0, l0: sp.ly ?? 0 });
          if (sp.sv >= 0) {
            sp.lx -= step;
            sp.tgt = home + (sp.lead ?? 0);
            sp.sv = Math.min(1, sp.sv + dt / 0.15);
            const e = smoothstep(sp.sv);
            sp.x = lerp(sp.lx, sp.tgt, e) + (sp.v0 ?? 0) * 0.15 * sp.sv * (1 - sp.sv) ** 2;
            liftNow = (sp.l0 ?? 0) * (1 - e) + LF * 0.14 * Math.sin(Math.PI * sp.sv);
            if (sp.sv >= 1) Object.assign(sp, { sv: -1, down: true });
          }
        }
      } else if (g.v < 0) {
        Object.assign(sp, { down: true, rate: 1 });
        sp.x -= step;
      } else {
        // (lifted, it goes from the spot it left to a spot picked as it leaves, a stride ahead of where it'll stand:
        // both spots on the ground, going by with it, so it leaves and lands at rest on the ground whichever way the
        // body goes; turning round with a paw in the air, it lands where it meant to, never swept on to a new spot)
        if (sp.down) {
          const lx = sp.x - step;
          // (a step further than usual, along the way it goes, is taken slower, and aimed further on by the ground
          // the body covers meanwhile, so it still lands a stride ahead of where it'll stand)
          const far0 = Math.abs(home + dirS * reach - lx);
          const rate = far0 > 2 * reach ? Math.max(0.35, (2 * reach) / far0) : 1;
          const tgt = home + dirS * (reach + (cyc * amp * (1 - duty)) / rate);
          Object.assign(sp, { down: false, lx, tgt, rate });
        } else {
          sp.lx -= step;
          sp.tgt -= step;
        }
        // (reaching over in the first part of its step, then lowered straight down onto the branch, as a loris sets
        // each hand down)
        sp.x = lerp(sp.lx, sp.tgt, smoothstep(Math.min(1, g.v / 0.8)));
      }
      sp.off = sp.x - home;
      sp.home = home;
      sp.vr = dt > 0 ? (sp.x - xg) / dt : 0;
      sp.ly = liftNow;
      // (how far it is from its place, on the screen: side on through the limb's own joints; facing us, where those
      // can't show it, by leaning the paw and the leg's lower bones that way)
      // (never a short leg stretched long under its belly: walking, a paw left further than a little over half a
      // stride from its place, as turning round on the move can leave one, is drawn eased back in toward it; it can't
      // happen in a plain walk, whose paws step before that, nor standing, whose paws stay put)
      const R1 = reach0 * 1.25;
      const eo = Math.abs(sp.off) - R1;
      const offC = eo > 0 ? Math.sign(sp.off) * (R1 + eo / (1 + eo / (reach0 * 0.5))) : sp.off;
      const ox = lerp(offC, sp.off, st.lrHW ?? 0) * still;
      const kS = clamp((cY - 0.2) / 0.6, 0, 1);
      let shear = ox * (1 - kS);
      let keep = 1;
      let foot = [baseX + (ox * kS) / Math.max(cY, 1e-3), ground - liftNow];
      let a3 = L.a3 + gw * (fore ? handTip(g) : footTip(g));
      const to = (q, an, k2) => {
        if (!(k2 > 0)) return;
        foot = lerp2(foot, q, k2);
        a3 = lerp(a3, an, k2);
        shear *= 1 - k2;
        keep *= 1 - k2;
      };
      // (sitting up: the feet flat under the rump, the hands up)
      if (!fore) to([seatNow[0] + pivot[0] + 1.6 + (L.far ? -0.6 : 0), ground], L.a3, sit);
      else {
        // (raised or lowered, the paw swings round in front of its shoulder, never through it: its arm is so short
        // that a straight path runs over the shoulder joint, where the elbow would flip to the other side in a frame)
        to(heldAt(L.far), Math.PI - 0.6, hk);
        if (hk > 0) foot = add(foot, [3.4 * Math.sin(Math.PI * clamp(hk, 0, 1)), 0]);
      }
      // (off the ground: hanging from the body; curled up: tucked in)
      const hang = at([L.rest[3][0] + (fore ? 1.2 : -1.6), L.rest[3][1] - (fore ? 2.6 : 3)]);
      const paddle = flop * Math.sin(t * 6 + (fore ? 0 : 1.7) + (L.far ? 2.4 : 0)) * 1.1;
      to(add(hang, [paddle, paddle * 0.6]), L.a3 - th + (fore ? 0.4 : -0.6), free * (1 - hk));
      to(at([L.top[0] * 0.55, L.top[1] + 1]), L.a3 - th, ball);
      if (free < 0.5 && ball < 0.5) foot[1] = Math.min(foot[1], ground);
      const b = placeLeg(L, T, foot, a3);
      const sd = L.far ? -1 : 1;
      // (walking, a step further than its short leg reaches is made up by leaning it, so the paw lands just where it
      // was meant to, never stopped short and then snapped on)
      const sh = [shear + (foot[0] - b.P[0]) * cY * keep, (foot[1] - b.P[1]) * keep];
      Lg[k] = {
        hind: L.hind, far: L.far, w: L.w, l3: L.lens[2],
        T: pr(b.T, sd * L.s[0]), J1: add(pr(b.J1, sd * L.s[1]), mul(sh, 0.5)), J2: add(pr(b.J2, sd * L.s[2]), sh), P: add(pr(b.P, sd * L.s[3]), sh),
        open: fore ? Math.max(g.open * gw, hk * 0.6) : g.open * gw,
        // (the foot's slant side on, for the walk check)
        tip: Math.atan2(b.P[1] - b.J2[1], b.P[0] - b.J2[0]),
      };
    }
    // (standing: in each pair, if neither paw is up, the one left farthest from where it belongs steps, once it's
    // more than a little way off)
    if (halt && dt > 0 && still >= 0.05) {
      // (one paw of a pair at a time, the next lifting as the last comes down: a quick little shuffle, never a hop)
      for (const pair of [['hindN', 'hindF'], ['foreN', 'foreF']]) {
        if (pair.every((k) => FT[k].sv >= 0) || pair.some((k) => FT[k].sv >= 0 && FT[k].sv < 0.55)) continue;
        const k = pair.filter((k2) => FT[k2].sv < 0).reduce((b, k2) => (Math.abs(FT[k2].off) > Math.abs(FT[b].off) ? k2 : b));
        if (Math.abs(FT[k].off) > ((cyc * G.D[k]) / 2) * 0.3) Object.assign(FT[k], { sv: 0, lx: FT[k].x, lead: dirS * (st.lrMov ?? 0) * 0.15, down: false, v0: 0, l0: 0 });
      }
    }
    // (after an early step or a turn, each paw eases back into its place in the stride: mostly while it's planted,
    // where waiting a little longer or lifting a little sooner moves nothing, and only a touch in the air, so no
    // step is ever snatched)
    if (du > 0 && w >= 0.02) {
      for (const k of Object.keys(PH)) {
        if ((FT[k]?.rate ?? 1) < 0.99) continue;
        const gap = wrap(PH[k] - wrap(st.lrU + STEP_AT[k]) + 0.5) - 0.5;
        if (PH[k] < G.D[k]) PH[k] = clamp(PH[k] - clamp(gap, -du * 0.6, du * 0.6), 0, G.D[k]);
        else PH[k] = clamp(PH[k] - clamp(gap, -du * 0.15, du * 0.15), G.D[k], 0.9999);
      }
    }
    // The body seen from the yaw: each row of it an ellipse across (its middle and its half length side on, its
    // half width facing us kappa of that), so it comes round as a round woolly body and faces us the same both
    // sides; its fur's tufts settle as it faces us, and come back as it turns away.
    const sm = outline0.map(at);
    const kW = Math.sqrt(cY * cY + P.kappa * P.kappa * sY * sY);
    const rowOf = (y) => {
      let lo = Infinity;
      let hi = -Infinity;
      for (let i = 0, j = sm.length - 1; i < sm.length; j = i++) {
        const [x1, y1] = sm[i];
        const [x0, y0] = sm[j];
        if ((y1 > y) !== (y0 > y)) {
          const x = x0 + ((y - y0) / (y1 - y0)) * (x1 - x0);
          lo = Math.min(lo, x);
          hi = Math.max(hi, x);
        }
      }
      return lo <= hi ? (lo + hi) / 2 : null;
    };
    const tuft = (1 - f) ** 2;
    const pts = sm.map((p, i) => {
      const x0 = f > 0 ? rowOf(p[1]) ?? p[0] : p[0];
      const q = [x0 * cY + (p[0] - x0) * kW, p[1]];
      if (!fur0[i] || tuft <= 0) return q;
      const pa = sm[(i + sm.length - 1) % sm.length];
      const pb = sm[(i + 1) % sm.length];
      const d = sub(pb, pa);
      const len = Math.hypot(...d) || 1;
      return add(q, mul([d[1] / len, -d[0] / len], fur0[i] * tuft));
    });
    const xc = at(mid0)[0];
    // Its hanky, knotted at the front of its throat: its two corners round the sides of the neck, its point hanging
    // down the chest on a spring, a beat behind every move.
    const K = at([P.neck.base[0] + 1.5, P.neck.base[1] + 5.4]);
    const HS = (st.lrHk ??= { x: 0, v: 0, last: K });
    const acc = dt > 0 ? sub(K, HS.last) : [0, 0];
    HS.last = K;
    HS.v += (-HS.x * 150 - HS.v * 9 + (acc[0] * 22 - acc[1] * 6) / Math.max(dt, 1e-3) * 0.02) * dt;
    HS.x = clamp(HS.x + HS.v * dt, -0.6, 0.6);
    // (snapped out like a little towel: its point swung up ahead and drawn out a little longer)
    const snap = clamp(S.snap, -1, 1.2);
    const fling = Math.max(0, snap);
    // (flicked, its own swing gives way to the flick)
    const hang = HS.x * (1 - Math.min(1, Math.abs(snap))) + th * 0.35 * (1 - f) - snap * 1.6;
    const tipB = add(K, rot([0.8 + 2.4 * fling, 6.6 * (1 + 0.9 * fling)], hang));
    const corner = add(K, rot([-3.2, -1.6], th * 0.5));
    // (its chest turned toward us as its face is, head.js yawOf: so side on its hanky shows, a three-quarter view)
    const yH = 0.47 + f * (Math.PI / 2 - 0.47);
    const cH = Math.cos(yH);
    const sH = Math.sin(yH);
    const prH = (p, s = 0) => [K[0] * cY + (p[0] - K[0]) * cH - s * sH, p[1]];
    const hanky = {
      K: prH(K),
      cN: prH(corner, 4.8),
      cF: prH(corner, -4.8),
      tip: prH(tipB),
      ends: [prH(add(K, [0.9, -0.6]), 1.4), prH(add(K, [0.9, -0.6]), -1.4)],
      wide: (Math.max(0.05, 4.8 * sH + 3.4 * cH) / 4.8) * (1 + 0.35 * fling),
    };
    // The ears: each on a spring, swinging a little with the head's turn (small round ears half buried in fur).
    const E0 = (st.lrEar ??= { x: 0, v: 0, y: 0, u: 0, last: ha });
    const spin = dt > 0 ? wrapPi(ha - E0.last) / dt : 0;
    E0.last = ha;
    const earGoal = S.ears >= 0 ? S.ears * 16 : S.ears * 58;
    E0.v += ((earGoal - E0.x) * 200 - E0.v * 15 - spin * 30) * dt;
    E0.x = clamp(E0.x + E0.v * dt, -80, 40);
    E0.u += ((earGoal - E0.y) * 160 - E0.u * 13 - spin * 34) * dt;
    E0.y = clamp(E0.y + E0.u * dt, -80, 40);
    return {
      f, fh, cY, sY, pr, pivot, th, posture, at, local, legs: Lg, nb: pr(nb), hp: pr(hp), ha: ha * cY, headPt, earN: E0.x, earF: E0.y,
      jaw: clamp(S.jaw, 0, 1), sit, ball, flop, hk, pts, kW, xc: xc * cY, hanky, sideHp: hp, sideNb: nb,
    };
  }

  // ---------- Drawing ----------
  const flashOf = (a) => Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
  const colour = (a, c) => {
    const k = flashOf(a);
    if (k <= 0) return c;
    const [r, g, b] = hexRgb(c);
    return `rgb(${Math.round(r + (255 - r) * k)},${Math.round(g + (255 - g) * k)},${Math.round(b + (255 - b) * k)})`;
  };
  const tint = (a, c, al) => {
    const k = flashOf(a);
    const [r, g, b] = hexRgb(c);
    const f = (v) => Math.round(v + (255 - v) * k);
    return `rgba(${f(r)},${f(g)},${f(b)},${al})`;
  };
  const edge = (ctx, ink = INK) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const QD = legDrawer({ C, edge });
  const { tubePath, tubeInto, poly } = QD;
  const glow = (ctx, a, c, r, k, col) => {
    const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
    gr.addColorStop(0, tint(a, col, k));
    gr.addColorStop(1, tint(a, col, 0));
    ctx.fillStyle = gr;
    ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
  };
  // (for the turn check, tests/turns.test.js: where a part is drawn and how wide, as a painted piece would tell it)
  const mark = (ctx, key, x, y, kx = 1) => {
    if (!PIECE_LOG.on || typeof ctx.getTransform !== 'function') return;
    const T = ctx.getTransform();
    PIECE_LOG.list.push({ pc: { key, box: [x - 1, y - 1, x + 1, y + 1] }, m: { a: T.a * kx, b: T.b * kx, c: T.c, d: T.d, e: T.a * x * (1 - kx) + T.e, f: T.b * x * (1 - kx) + T.f }, a: 0 });
  };
  // A hand or a foot: a soft palm along its lowest bone, three round fingertips spread along its front (a loris's
  // first finger is a mere stub, left off), a wide-set thumb under it: the fingers spread and straightened as the
  // hand opens, curled in round the branch as it grips. Seen end on (pointing at us, facing us) it's rounder.
  const handPath = (Lg) => (c2, grow = 0) => {
    const d = sub(Lg.P, Lg.J2);
    const len = Math.hypot(...d) || 1;
    const an = Math.atan2(d[1], d[0]);
    const w3 = Lg.w[3];
    const op = clamp(Lg.open ?? 0, 0, 1);
    const fk = clamp(len / Math.max(0.5, Lg.l3), 0.55, 1);
    const c = add(Lg.P, rot([-w3 * 0.08, 0], an));
    const ry = w3 * 0.5 + grow;
    const rx = lerp(ry, w3 * 0.66 + grow, fk);
    c2.moveTo(c[0] + Math.cos(an) * rx, c[1] + Math.sin(an) * rx);
    c2.ellipse(c[0], c[1], rx, ry, an, 0, TAU);
    const fingers = Lg.hind ? [[-0.5, 0.86], [0.05, 0.92], [0.55, 0.84]] : [[-0.55, 0.84], [0, 0.92], [0.52, 0.86]];
    for (const [fa, fl] of fingers) {
      const sa = fa * (0.5 + 0.25 * op) + (1 - op) * 0.3;
      const rr = w3 * (0.36 + 0.1 * op) * fl * lerp(0.8, 1, fk);
      const q = add(c, rot([rr * Math.cos(sa), rr * Math.sin(sa) * 0.95], an));
      const fr = Math.max(0.2, w3 * 0.2 + grow);
      c2.moveTo(q[0] + fr, q[1]);
      c2.arc(q[0], q[1], fr, 0, TAU);
    }
    const ta = 1.95 + 0.25 * op;
    const tq = add(c, rot([w3 * 0.38 * Math.cos(ta), w3 * 0.38 * Math.sin(ta)], an));
    const tr = Math.max(0.2, w3 * 0.22 + grow);
    c2.moveTo(tq[0] + tr, tq[1]);
    c2.arc(tq[0], tq[1], tr, 0, TAU);
  };
  // (each bone a touch slimmer between its joints, so the elbow, knee and wrist read)
  const PINCH = [0, 0.02, 0.02];
  // A limb: all four drawn under the body, its hem hiding the leg, only the paw peeking out below; the far ones in
  // shade, coming into the light as it turns to face us, so facing us both sides look alike. Fur lit along its top, a
  // shade down the back of each bone; the paw a soft pale mitten, pinker at its toes.
  function drawLimb(ctx, a, mode, k) {
    const sk = a.bk;
    const Lg = sk.legs[k];
    const far = Lg.far;
    const [pts, wl] = QD.limb([Lg.T, Lg.J1, Lg.J2, Lg.P], Lg.w, 4, PINCH);
    const hand = handPath(Lg);
    const shape = (grow = 0) => {
      tubePath(ctx, pts, wl, grow);
      hand(ctx, grow);
    };
    if (mode === 'line') {
      shape();
      return edge(ctx);
    }
    const dk = far ? 1 - sk.f : 0;
    const base = mixHex(C.base, C.sh, dk * 0.7);
    const lt = mixHex(C.lt, C.base, dk * 0.8);
    const sh = mixHex(C.sh, C.deep, dk * 0.6);
    ctx.save();
    shape();
    ctx.fillStyle = colour(a, base);
    ctx.fill('nonzero');
    shape();
    ctx.clip('nonzero');
    // (the shade side of each bone faces down, and back side on)
    const sx = -0.8 * (1 - sk.f);
    for (const [p0, p1, w0, w1] of [[Lg.J1, Lg.J2, Lg.w[1], Lg.w[2]], [Lg.J2, Lg.P, Lg.w[2], Lg.w[3]]]) {
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const len = Math.hypot(dx, dy) || 1;
      let nx = -dy / len;
      let ny = dx / len;
      if (nx * sx + ny * 0.7 < 0) {
        nx = -nx;
        ny = -ny;
      }
      for (const [o, k, al] of [[0.3, 0.55, 0.32], [0.4, 0.34, 0.45]]) {
        tubePath(ctx, [[p0[0] + nx * w0 * o, p0[1] + ny * w0 * o], [p1[0] + nx * w1 * o, p1[1] + ny * w1 * o]], [w0 * k, w1 * k]);
        ctx.fillStyle = tint(a, sh, al);
        ctx.fill('nonzero');
      }
      for (const [o, k, al] of [[0.2, 0.5, 0.3], [0.3, 0.3, 0.45]]) {
        tubePath(ctx, [[p0[0] - nx * w0 * o, p0[1] - ny * w0 * o], [p1[0] - nx * w1 * o, p1[1] - ny * w1 * o]], [w0 * k, w1 * k]);
        ctx.fillStyle = tint(a, lt, al);
        ctx.fill('nonzero');
      }
    }
    // (the paw: a pale mitten, set off from the fur of its hem, its toes pinker, lit on its knuckles)
    ctx.beginPath();
    hand(ctx, 0);
    ctx.fillStyle = tint(a, mixHex(mixHex(C.creamLt, C.palm, 0.38), C.sh, dk * 0.45), 1);
    ctx.fill('nonzero');
    glow(ctx, a, Lg.P, Lg.w[3] * 0.9, 0.85, C.tip);
    glow(ctx, a, add(Lg.J2, [0.3, -Lg.w[2] * 0.3]), Lg.w[2] * 0.8, 0.5, lt);
    ctx.restore();
    mark(ctx, `lr:${Lg.hind ? 'hind' : 'fore'}:${far ? 'F' : 'N'}`, Lg.P[0], Lg.P[1]);
  }
  // The body: warm fawn fur lit from above and in front (a bright rim along its top, a soft light over its back), a
  // soft cocoa stripe down its spine, a cream chest and belly, a soft shade low on it; facing us, lit from above.
  function drawBody(ctx, a, mode) {
    const sk = a.bk;
    poly(ctx, sk.pts);
    if (mode === 'line') return edge(ctx);
    const f = sk.f;
    const fs = 1 - f;
    ctx.fillStyle = colour(a, C.base);
    ctx.fill();
    ctx.save();
    poly(ctx, sk.pts);
    ctx.clip();
    const ys = sk.pts.map((p) => p[1]);
    const y0 = Math.min(...ys);
    const y1 = Math.max(...ys);
    // (the rim light: the body lit, then itself again a touch down and back over it, leaving a bright edge on top)
    ctx.fillStyle = colour(a, C.lt);
    ctx.fillRect(-1e3, -1e3, 2e3, 2e3);
    ctx.save();
    ctx.translate(-0.5 * fs, 0.6);
    poly(ctx, sk.pts);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill();
    ctx.restore();
    // (a soft light over the back, the top of the haunch, the shoulder)
    glow(ctx, a, sk.pr(sk.at([1.2, -5.2])), 8.5, 0.75, C.lt);
    glow(ctx, a, sk.pr(sk.at([-6.2, -1.6]), 2.4), 5.2, 0.5 * fs, C.lt);
    glow(ctx, a, sk.pr(sk.at([5.4, -2.2]), 2.4), 4.2, 0.45 * fs, C.lt);
    // (the stripe down its spine, from the neck to the rump: soft, darker in its middle)
    const stripe = [];
    for (let i = 0; i <= 8; i++) {
      const x = lerp(6.2, -9.0, i / 8);
      let top = 0;
      for (const p of P.body) if (Math.abs(p[0] - x) < 3.2) top = Math.min(top, p[1]);
      stripe.push(sk.pr(sk.at([x, top + 1.1 + 0.3 * Math.sin((i / 8) * Math.PI)])));
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    stripe.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    for (const [lw, al] of [[4.6, 0.07], [3.6, 0.08], [2.6, 0.1], [1.6, 0.12]]) {
      ctx.strokeStyle = tint(a, C.stripe, al * (0.4 + 0.6 * (1 - f)));
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    // (the cream chest and belly: along its underside, and its chest facing us as it turns)
    for (const x of [-4.6, -0.6, 3.4]) glow(ctx, a, sk.pr(sk.at([x, 6.8])), 4.6, 0.75 * lerp(1, 0.55, f), C.creamLt);
    glow(ctx, a, sk.pr(sk.at([7.6, 2.2])), lerp(3.6, 6.6, f), 0.95, C.creamLt);
    glow(ctx, a, sk.pr(sk.at([5.6, 5.0])), lerp(3, 5.2, f), 0.7, C.cream);
    // (a soft shade low on it, and in under the haunch and the shoulder side on)
    const gr = ctx.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, tint(a, C.sh, 0));
    gr.addColorStop(0.62, tint(a, C.sh, 0));
    gr.addColorStop(1, tint(a, C.sh, 0.5));
    ctx.fillStyle = gr;
    ctx.fillRect(-1e3, y0, 2e3, y1 - y0 + 1);
    glow(ctx, a, sk.pr(sk.at([-2.2, 4.4]), 3), 3.4, 0.35 * fs, C.sh);
    // (the fur's soft clumps over its back and rump, short strokes of shade, side on)
    if (fs > 0.05) {
      ctx.lineWidth = 0.55;
      ctx.strokeStyle = tint(a, C.sh, 0.55 * fs);
      for (const [x, y, an, l] of [[-8.6, -2.4, 2.2, 1.6], [-9.2, 1.4, 1.7, 1.5], [-6.8, -5.2, 2.6, 1.4], [-3.2, -6.4, 2.9, 1.3], [-8.0, 4.0, 1.3, 1.2], [3.0, -6.0, 3.4, 1.2]]) {
        const p0 = sk.at([x, y]);
        const p1 = add(p0, rot([l, 0], an + sk.th));
        const mid = add(lerp2(p0, p1, 0.5), rot([0, 0.35], an + sk.th));
        ctx.beginPath();
        ctx.moveTo(...sk.pr(p0, 2));
        ctx.quadraticCurveTo(...sk.pr(mid, 2), ...sk.pr(p1, 2));
        ctx.stroke();
      }
    }
    ctx.restore();
    mark(ctx, 'lr:body', sk.xc, sk.pivot[1], sk.kW);
  }
  function drawNeck(ctx, a, mode) {
    const sk = a.bk;
    const pts = [sk.nb, lerp2(sk.nb, sk.hp, 0.55), sk.hp];
    tubePath(ctx, pts, pts.map(() => P.neck.w));
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
  }
  // Its hanky: a pale-blue triangle from the knot down its chest, its two lower edges a white lace scallop, the knot
  // and its two little ends at the throat; seen side on, edge on, its near half hanging down the front of its chest.
  function hankyPaths(sk) {
    const { K, cN, cF, tip } = sk.hanky;
    // (soft cloth edges: each side bowed a little, the scallops along the two lower edges)
    const edgePts = (p, q, bow, n) => {
      const out = [];
      const d = sub(q, p);
      const nrm = [-d[1], d[0]];
      for (let i = 0; i <= n; i++) {
        const v = i / n;
        out.push(add(lerp2(p, q, v), mul(nrm, bow * Math.sin(Math.PI * v))));
      }
      return out;
    };
    const left = edgePts(cN, tip, -0.06, 8);
    const right = edgePts(tip, cF, -0.06, 8);
    const top = edgePts(cF, cN, 0.05, 4);
    const outline = [...left, ...right.slice(1), ...top.slice(1, -1)];
    const mid0 = mul(add(add(cN, cF), tip), 1 / 3);
    const lace = [];
    for (const [p, q] of [[cN, tip], [tip, cF]]) {
      const len = Math.hypot(...sub(q, p));
      // (close-set, so the bumps run together into one wavy lace edge: spaced wider they read as a string of pearls)
      const n = Math.max(3, Math.round((len * 0.7) / 0.95));
      for (let i = 0; i <= n; i++) {
        const v = p === cN ? lerp(0.3, 1, i / n) : lerp(0, 0.7, i / n);
        if (p !== cN && i === 0) continue;
        const e = lerp2(p, q, v);
        const out = sub(e, mid0);
        const ol = Math.hypot(...out) || 1;
        lace.push(add(e, mul(out, 0.1 / ol)));
      }
    }
    // (the lawn: the hanky drawn in from its lace edge toward its middle)
    const mid = mul(add(add(cN, cF), mul(tip, 1.4)), 1 / 3.4);
    const lawn = outline.map((p) => lerp2(mid, p, 0.8));
    return { outline, lace, lawn, K };
  }
  function drawHanky(ctx, a, mode) {
    const sk = a.bk;
    const H0 = sk.hanky;
    const { outline, lace, lawn, K } = hankyPaths(sk);
    const scR = 0.66;
    const path = (grow = 0) => {
      ctx.beginPath();
      outline.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      for (const [x, y] of lace) {
        ctx.moveTo(x + scR + grow, y);
        ctx.arc(x, y, scR + grow, 0, TAU);
      }
      ctx.moveTo(K[0] + 1.25 + grow, K[1]);
      ctx.ellipse(K[0], K[1], 1.25 + grow, 1.05 + grow, 0, 0, TAU);
      for (const e of H0.ends) {
        ctx.moveTo(e[0] + 0.75 + grow, e[1]);
        ctx.ellipse(e[0], e[1], 0.75 + grow, 0.55 + grow, 0, 0, TAU);
      }
    };
    path();
    if (mode === 'line') return edge(ctx, HK.ink);
    ctx.fillStyle = colour(a, HK.lace);
    ctx.fill('nonzero');
    // (the lace: a faint shade along its inner edge, so it reads as a band of lace round the lawn)
    ctx.save();
    ctx.beginPath();
    outline.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.strokeStyle = tint(a, HK.sh, 0.35);
    ctx.lineWidth = 0.3;
    ctx.stroke();
    ctx.restore();
    // (the lawn inside the lace: pale blue, lit at the top, a fold of shade down its middle)
    ctx.save();
    ctx.beginPath();
    lawn.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    const yTop = Math.min(...outline.map((p) => p[1]));
    const yBot = Math.max(...outline.map((p) => p[1]));
    const gr = ctx.createLinearGradient(0, yTop, 0, yBot);
    gr.addColorStop(0, tint(a, HK.lt, 1));
    gr.addColorStop(0.55, tint(a, HK.base, 1));
    gr.addColorStop(1, tint(a, HK.sh, 1));
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = tint(a, HK.deep, 0.45);
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(...lerp2(K, H0.tip, 0.15));
    ctx.quadraticCurveTo(...add(lerp2(K, H0.tip, 0.55), [0.3, 0]), ...lerp2(K, H0.tip, 0.92));
    ctx.stroke();
    // (a tiny embroidered heart near its point, facing us)
    if (H0.wide > 0.5) {
      const hc = lerp2(K, H0.tip, 0.62);
      const s = 0.55 * H0.wide;
      ctx.fillStyle = tint(a, '#f3a6b8', smoothstep((H0.wide - 0.5) / 0.3));
      ctx.beginPath();
      ctx.moveTo(hc[0], hc[1] + s * 0.9);
      ctx.bezierCurveTo(hc[0] - s * 1.4, hc[1] - s * 0.1, hc[0] - s * 0.5, hc[1] - s * 1.1, hc[0], hc[1] - s * 0.35);
      ctx.bezierCurveTo(hc[0] + s * 0.5, hc[1] - s * 1.1, hc[0] + s * 1.4, hc[1] - s * 0.1, hc[0], hc[1] + s * 0.9);
      ctx.fill();
    }
    ctx.restore();
    // (the knot, round and lit, its two little ends)
    ctx.fillStyle = colour(a, HK.base);
    ctx.beginPath();
    for (const e of H0.ends) {
      ctx.moveTo(e[0] + 0.75, e[1]);
      ctx.ellipse(e[0], e[1], 0.75, 0.55, 0, 0, TAU);
    }
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(K[0], K[1], 1.25, 1.05, 0, 0, TAU);
    ctx.fillStyle = colour(a, HK.base);
    ctx.fill();
    glow(ctx, a, add(K, [0.3, -0.4]), 1.1, 0.9, HK.hi);
    mark(ctx, 'lr:hanky', K[0], K[1], H0.wide);
  }
  // The head: its own painted face (head.js), in the head's frame: its outline in the line pass, its fill, mask,
  // eyes and mouth in the fill pass; its expression, its turn toward us and its lids from the pose.
  function drawHead(ctx, a, mode) {
    const sk = a.bk;
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    drawFace(ctx, mode === 'line' ? 'line' : 'fill', flashOf(a), a.lrFace ?? 'calm', sk.fh, a.lrLid ?? 0);
    ctx.restore();
  }
  // An ear, at its place on the skull, swinging a little on its spring. The far ear sits behind the head side on;
  // as it turns to face us it comes round in front like the near one (drawn again over the head, coming in as the
  // head turns), so facing us both look alike.
  function drawEar(ctx, a, mode, side, front = false) {
    const sk = a.bk;
    const far = side === 'far';
    const k = front ? smoothstep((sk.fh - 0.3) / 0.45) : 1;
    if (k <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= k;
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    paintEar(ctx, mode === 'line' ? 'line' : 'fill', far, flashOf(a), sk.fh, (far ? sk.earF : sk.earN) * D2R * 0.4);
    ctx.restore();
  }
  // The near hand held up in front of it (at its chest, at its face, over its head): wherever it lies over the body
  // or the face, its own soft deeper edge, so it reads as one little hand.
  function headShape(c2) {
    const [rx, ry] = HD.skull;
    const [mx, my, mrx, mry] = HD.muzzle;
    c2.moveTo(rx, 0);
    c2.ellipse(0, 0, rx, ry, 0, 0, TAU);
    c2.moveTo(mx + mrx, my);
    c2.ellipse(mx, my, mrx, mry, 0, 0, TAU);
  }
  function drawHands(ctx, a, mode) {
    const sk = a.bk;
    if (mode === 'line') return;
    // Held up, its arms and paws come out from under its fur in front of its body, paw first: from the moment a paw
    // leaves the ground (below the fur's hem, so the change of layer never shows) more of the arm back from the paw
    // is drawn the higher it's held, its far end under the fur, so nothing pops and nothing fades. Both paws, the far
    // one shaded and a little above and ahead (skeleton heldAt).
    if (sk.hk < 0.16) return;
    const rv = 0.12 + 0.88 * smoothstep((sk.hk - 0.16) / 0.6);
    const paw = (k) => {
      const Lg = sk.legs[k];
      // (the arm back from the paw: J1, J2, P, as far back as rv of its length)
      const ch = [Lg.J1, Lg.J2, Lg.P];
      const cw = [Lg.w[1], Lg.w[2], Lg.w[3]];
      const segs = [Math.hypot(...sub(ch[1], ch[0])), Math.hypot(...sub(ch[2], ch[1]))];
      const left = (segs[0] + segs[1]) * rv;
      // (always three joints, so the tube's points never change in number as it's revealed)
      let jp;
      let jw;
      if (left > segs[1]) {
        const u = segs[0] > 1e-6 ? Math.min(1, (left - segs[1]) / segs[0]) : 1;
        jp = [lerp2(ch[1], ch[0], u), ch[1], ch[2]];
        jw = [lerp(cw[1], cw[0], u), cw[1], cw[2]];
      } else {
        // (its middle joint closing on its start as the start reaches the elbow, where the other way takes over)
        const u = segs[1] > 1e-6 ? left / segs[1] : 0;
        const s0 = lerp2(ch[2], ch[1], u);
        const w0 = lerp(cw[2], cw[1], u);
        jp = [s0, lerp2(s0, ch[2], 0.5 * (1 - u)), ch[2]];
        jw = [w0, lerp(w0, cw[2], 0.5 * (1 - u)), cw[2]];
      }
      const [lp, lw] = QD.limb(jp, jw, 4);
      const S0 = jp[0];
      const r0 = rv > 0.98 ? 0 : jw[0] * 0.8;
      const dk = k === 'foreF' ? 1 - sk.f : 0;
      const base = mixHex(C.base, C.sh, dk * 0.7);
      const sh = mixHex(C.sh, C.deep, dk * 0.6);
      const tip = mixHex(C.tip, C.palm, dk * 0.6);
      const hand = (grow) => {
        tubePath(ctx, lp, lw, grow);
        handPath(Lg)(ctx, grow);
      };
      ctx.save();
      // (its far end under the fur: no cap drawn there)
      if (r0 > 0) {
        ctx.beginPath();
        ctx.rect(-1e4, -1e4, 2e4, 2e4);
        ctx.moveTo(S0[0] + r0, S0[1]);
        ctx.arc(S0[0], S0[1], r0, 0, TAU);
        ctx.clip('evenodd');
      }
      // (its soft ink round the outer edge only, the fill laid over the inner half; the forearm's under side in
      // shade; its mitten solid and pale, the palm pinker)
      hand(0);
      ctx.strokeStyle = colour(a, INK);
      ctx.lineWidth = 1.7;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.fillStyle = colour(a, base);
      ctx.fill('nonzero');
      hand(0);
      ctx.clip('nonzero');
      glow(ctx, a, add(lerp2(Lg.J1, Lg.J2, 0.6), [0, Lg.w[2] * 0.55]), Lg.w[2] * 1.3, 0.6, sh);
      ctx.beginPath();
      handPath(Lg)(ctx, 0);
      ctx.fillStyle = colour(a, tip);
      ctx.fill('nonzero');
      glow(ctx, a, add(Lg.P, [0.4, Lg.w[3] * 0.35]), Lg.w[3] * 0.8, 0.5, C.palm);
      ctx.restore();
    };
    const paint = () => {
      paw('foreF');
      paw('foreN');
    };
    ctx.save();
    ctx.save();
    poly(ctx, sk.pts);
    ctx.clip();
    paint();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    headShape(ctx);
    ctx.restore();
    tubeInto(ctx, [sk.nb, sk.hp], [P.neck.w, P.neck.w]);
    ctx.clip('nonzero');
    poly(ctx, sk.pts);
    ctx.rect(-1e4, -1e4, 2e4, 2e4);
    ctx.clip('evenodd');
    paint();
    ctx.restore();
    ctx.restore();
  }

  // ---------- Effects (its own, soft and cute, never spiky: tears, puffs, a lace swish) ----------
  // (a tear: round below, a soft point above, the point trailing back along its flight)
  const tearDrop = (ctx, x, y, r, an, al) => {
    if (al <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(an);
    ctx.globalAlpha *= al;
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.1);
    ctx.bezierCurveTo(r * 0.7, -r * 1.1, r * 1.05, -r * 0.2, r, r * 0.25);
    ctx.arc(0, r * 0.25, r, 0, Math.PI);
    ctx.bezierCurveTo(-r * 1.05, -r * 0.2, -r * 0.7, -r * 1.1, 0, -r * 2.1);
    ctx.fillStyle = '#c4e4ff';
    ctx.fill();
    ctx.lineWidth = 0.45;
    ctx.strokeStyle = 'rgba(92,146,208,0.85)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.05, r * 0.34, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();
    ctx.restore();
  };
  const hash = (i) => {
    const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
    return v - Math.floor(v);
  };
  // (a tear in flight: from where it left, thrown out ahead and up, falling; `age` seconds since)
  const flying = (ctx, o, v0, age, life, r) => {
    if (age < 0 || age > life) return;
    const g = 150;
    const x = o[0] + v0[0] * age;
    const y = o[1] + v0[1] * age + 0.5 * g * age * age;
    const vx = v0[0];
    const vy = v0[1] + g * age;
    const al = 1 - smoothstep((age - life * 0.6) / (life * 0.4));
    tearDrop(ctx, x, y, r * (1 - 0.25 * (age / life)), Math.atan2(-vx, vy), al);
  };
  function drawFx(ctx, m, a) {
    const sk = a.bk;
    const mv = a.lrMove?.mv;
    const t = a.lrMove?.t ?? 0;
    const fx = mv?.fx;
    if (!fx || !sk) return;
    // (from its two eyes, where head.js stands them for the turn it's drawn at)
    const eyes = ['N', 'F'].map((w) => add(sk.hp, rot(eyeSpot(w, sk.fh), sk.ha)));
    ctx.save();
    // tears flung out ahead from both eyes, one after another
    if (fx.tears) {
      const [t0, t1] = fx.tears;
      const n = fx.burst ? 16 : 7;
      for (let i = 0; i < n; i++) {
        const ts = t0 + ((t1 - t0) * i) / n;
        const h = hash(i + (fx.burst ? 50 : 0));
        const up = fx.burst ? 26 + 22 * h : 18 + 16 * h;
        flying(ctx, eyes[i % 2], [(fx.burst ? 30 : 20) + 18 * hash(i + 9), -up], t - ts, 0.5, fx.burst ? 1.25 : 1.05);
      }
    }
    // a flinch: two tears popping out, one each way
    if (fx.drops !== undefined) {
      for (let i = 0; i < 2; i++) flying(ctx, eyes[i], [i ? 16 : -12, -34], t - fx.drops, 0.5, 1.1);
    }
    // soft round puffs where its paws come down
    if (fx.pat !== undefined) {
      const u = (t - fx.pat) / 0.42;
      if (u >= 0 && u <= 1) {
        for (const k of ['foreN', 'foreF']) {
          const P0 = sk.legs[k].P;
          for (let i = 0; i < 3; i++) {
            const q = Math.PI + (i - 1) * 0.9 + (k === 'foreF' ? 0.4 : 0);
            const d = 1.5 + u * 4.5;
            ctx.globalAlpha = 0.7 * (1 - u) ** 1.5;
            ctx.beginPath();
            ctx.arc(P0[0] + Math.cos(q) * d * 1.4 + 1.5, P0[1] + Math.sin(q) * d * 0.5 - 0.6, 1.4 + u * 1.6, 0, TAU);
            ctx.fillStyle = '#fff4e2';
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
    }
    // a nip: two soft white bite lines meeting at its snout, a ring popping out
    if (fx.chomp !== undefined) {
      const u = (t - fx.chomp) / 0.42;
      if (u >= 0 && u <= 1) {
        const [mx, my, mrx] = HD.muzzle;
        const c = add(sk.hp, rot([mx + mrx + 2.4, my + 0.4], sk.ha));
        const gap = 2.6 * (1 - smoothstep(Math.min(1, u / 0.22))) + 0.5;
        const al = 1 - smoothstep((u - 0.45) / 0.55);
        const jaws = () => {
          ctx.beginPath();
          ctx.arc(c[0], c[1] - gap + 1.9, 2.7, Math.PI + 0.55, TAU - 0.55);
          ctx.moveTo(c[0] + Math.cos(0.55) * 2.7, c[1] + gap - 1.9 + Math.sin(0.55) * 2.7);
          ctx.arc(c[0], c[1] + gap - 1.9, 2.7, 0.55, Math.PI - 0.55);
        };
        ctx.lineCap = 'round';
        const ja = al * (1 - smoothstep((u - 0.2) / 0.2));
        ctx.globalAlpha = ja * 0.55;
        jaws();
        ctx.lineWidth = 2.3;
        ctx.strokeStyle = '#6f84b8';
        ctx.stroke();
        ctx.globalAlpha = ja;
        jaws();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        if (u > 0.2) {
          const v = (u - 0.2) / 0.8;
          ctx.globalAlpha = al * (1 - v) * 0.85;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(c[0], c[1], 2.4 + v * 6.5, 0, TAU);
          ctx.stroke();
          ctx.fillStyle = '#fff6c8';
          for (let i = 0; i < 3; i++) {
            const q = -0.9 + i * 0.9;
            ctx.beginPath();
            ctx.arc(c[0] + Math.cos(q) * (4 + v * 6), c[1] + Math.sin(q) * (4 + v * 6), 0.7 * (1 - v * 0.5), 0, TAU);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
    }
    // the hanky's swish: a soft crescent swept along its point's path, lace dots along its edge
    if (fx.lace) {
      const [t0, t1] = fx.lace;
      const u = (t - t0) / (t1 - t0);
      if (u >= 0 && u <= 1) {
        const K = sk.hanky.K;
        const tip = sk.hanky.tip;
        // (its radius the hanky's flung length, fixed, so the trail's dots never creep)
        const R = 12.5;
        const aEnd = Math.atan2(tip[1] - K[1], tip[0] - K[0]);
        // (the trail it leaves where its point passed, from hanging down to as far up ahead as it's gone: it grows
        // with the swing, never slides; its lace dots stay where they were left)
        const A0 = 1.45;
        const st2 = (a.mo.rig.lrLace ??= { t: -1, far: A0 });
        if (t < st2.t || t - st2.t > 0.5) st2.far = A0;
        st2.t = t;
        st2.far = Math.min(st2.far, aEnd);
        const aStart = A0;
        const aTo = st2.far;
        const al = (1 - u) ** 1.2 * smoothstep((aStart - aTo) / 0.25);
        ctx.globalAlpha = 0.78 * al;
        ctx.beginPath();
        ctx.arc(K[0], K[1], R, aStart, aTo, true);
        ctx.arc(K[0], K[1], R * 0.6, aTo, aStart, false);
        ctx.closePath();
        ctx.fillStyle = '#d8ebff';
        ctx.fill();
        ctx.globalAlpha = 0.9 * al;
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i <= 8; i++) {
          const q = aStart - (i / 8) * 1.6;
          if (q < aTo) break;
          ctx.beginPath();
          ctx.arc(K[0] + Math.cos(q) * R, K[1] + Math.sin(q) * R, 0.75, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st) {
    if (m.act && LORIS_MOVES[m.act.name]) {
      const mv = LORIS_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lengthOf(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    // An attack: each the next of its moves in turn, chosen as its wind-up starts (or as it strikes, with none).
    const pool = m.def.moves?.length ? m.def.moves : POOL;
    const next = () => {
      st.lrN = (st.lrN ?? m.uid ?? 0) + 1;
      return m.move ?? pool[st.lrN % pool.length];
    };
    // (winding up: before the blow only; the rig's wind-up eases out over the blow's first frames, which is no new
    // attack)
    const winding = (m.windup ?? 0) > 0 || (a.ph.antic > 0 && a.ph.since < 0);
    if (winding && !st.lrWind) st.lrPick = next();
    if (winding) st.lrWound = a.now ?? 0;
    st.lrWind = winding;
    if (a.ph.since >= 0 && m.attackAt !== st.lrAt) {
      if ((a.now ?? 0) - (st.lrWound ?? -9) > 0.35) st.lrPick = next();
      st.lrAt = m.attackAt;
    }
    const mv = LORIS_MOVES[st.lrPick] ?? LORIS_MOVES[pool[0]];
    if (mv && winding) return [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    if (mv && a.ph.since >= 0 && a.ph.since < lengthOf(mv)) return [mv, a.ph.since, 1];
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lengthOf(LORIS_MOVES.hurt)) return [LORIS_MOVES.hurt, a.hurtAgo, 1];
    // (gloating once the blow that earned it is done: in the open its gloat starts as it strikes)
    const gl = (a.now ?? 0) - (m.gloatAt ?? -9) - (m.gloatAt === m.attackAt && mv ? lengthOf(mv) : 0);
    if (m.hp > 0 && gl >= 0 && gl < lengthOf(LORIS_MOVES.gloat)) return [LORIS_MOVES.gloat, gl, 1];
    return [null, 0, 0];
  }
  const live = (name, draw) => ({ name, draw });
  const seq = [
    live('earF', (ctx, a, mode) => drawEar(ctx, a, mode, 'far')),
    live('hindF', (ctx, a, mode) => drawLimb(ctx, a, mode, 'hindF')),
    live('foreF', (ctx, a, mode) => drawLimb(ctx, a, mode, 'foreF')),
    live('hindN', (ctx, a, mode) => drawLimb(ctx, a, mode, 'hindN')),
    live('foreN', (ctx, a, mode) => drawLimb(ctx, a, mode, 'foreN')),
    live('body', drawBody),
    live('neck', drawNeck),
    live('hanky', drawHanky),
    live('head', drawHead),
    live('earF2', (ctx, a, mode) => drawEar(ctx, a, mode, 'far', true)),
    live('earN', (ctx, a, mode) => drawEar(ctx, a, mode, 'near')),
    live('hands', drawHands),
  ];
  // (bare joints the checks read: its body, and its two feet, for tests/walk-pace.test.js's bob and hop checks)
  const joints = [
    { name: 'torso', parent: null, at: (S, a) => a.bk?.pivot ?? [0, 0], rot: (S, a) => a.bk?.th ?? 0 },
    { name: 'footN', parent: null, at: (S, a) => a.bk?.legs.hindN.P ?? [0, 0], rot: (S, a) => a.bk?.legs.hindN.tip ?? 0 },
    { name: 'footF', parent: null, at: (S, a) => a.bk?.legs.hindF.P ?? [0, 0], rot: (S, a) => a.bk?.legs.hindF.tip ?? 0 },
  ];
  const parts = [
    ...joints,
    // (each part drawn only when the part check shows it, its outline only when it asks for outlines: render/partview.js)
    ...seq.map((p) => ({ name: p.name, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => shown(p.name) && !noLines() && p.draw(ctx, a, 'line') })),
    ...seq.map((p) => ({ name: `${p.name}~b`, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => shown(p.name) && p.draw(ctx, a, 'fill') })),
  ];
  const RW = Math.ceil(bodyLen * 3 + 30);
  const RH = Math.ceil(H * 1.7);
  const FRONT = { x: 0, pitch: 0, curl: 0, head: 0, reach: 0, crouch: 0, sit: 0, hold: 0, wash: 0, throwArm: 0, snap: 0 };
  const NO_FEET = new Set();
  const rig = makeRig({
    w: RW,
    h: RH,
    soft: true,
    stride: cycleOf(0),
    recover: 1.4,
    turn: 0.7,
    springs: Object.fromEntries(CH.map((c) => [c, c === 'jaw' ? [520, 34] : c === 'ears' ? [200, 20] : c === 'head' || c === 'reach' ? [120, 20] : c === 'hold' || c === 'wash' || c === 'throwArm' ? [160, 22] : c === 'snap' ? [1100, 62] : [150, 21]])),
    walkStiff: { x: [400, 36], lift: [700, 52], pitch: [400, 38], curl: [400, 38], head: [200, 26] },
    fast: CH.filter((c) => !['head', 'ears'].includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.lrActive),
    kick: { pitch: -24, head: 30, curl: 1.5 },
    turnKick: { pitch: 5 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      const dt = Math.max(1e-3, a.dt);
      // (drawn again in the same moment, as the studio's checks and close-ups do, nothing eases on: it's the same
      // loris, not one slowing down)
      const k1 = (rate) => (a.dt > 0 ? Math.min(1, dt * rate) : 0);
      // its stride's phase, carried from the ground covered (never a clock times a speed)
      const odo = m.odo ?? 0;
      // (no more than three times its walking pace: past that it's been shoved or slid along, and it slides on its
      // paws with the body, never left standing a stride behind to catch up in one long reach)
      const dd = Math.min(P.speed * 3 * dt, Math.abs(odo - (st.lrOdo ?? odo)));
      const raw = Math.min(400, Math.abs(odo - (st.lrOdo ?? odo)) / dt);
      st.lrOdo = odo;
      st.lrV = (st.lrV ?? 0) + (raw - (st.lrV ?? 0)) * k1(5);
      const v = st.lrV;
      st.lrRun = clamp((v - P.speed * 1.15) / (P.speed * 0.9), 0, 1);
      const cyc = cycleOf(st.lrRun);
      // (which way it's going along the way it's drawn facing: +1 forward, -1 backward, as in the first half of a turn
      // round before the mirror swaps; the skeleton moves its planted paws back by exactly the ground it covered;
      // eased, so the steps turn back over a few frames, never in one. A paw in the air keeps to the spot on the
      // ground it picked as it left.)
      const sxD = a.turnSx ?? 1;
      const dxw = m.x - (st.lrPx ?? m.x);
      st.lrPx = m.x;
      // (turned round, it sets off forward: a paw lifted while it still stands heads that way)
      if (st.lrPsx !== undefined && st.lrPsx !== sxD) st.lrDir = st.lrDirS = 1;
      st.lrPsx = sxD;
      if (Math.abs(dxw) > 1e-4) st.lrDir = Math.sign(dxw) * sxD;
      st.lrDirS = clamp((st.lrDirS ?? 1) + ((st.lrDir ?? 1) - (st.lrDirS ?? 1)) * k1(14), -1, 1);
      st.lrStep = (st.lrStep ?? 0) + dd * (st.lrDir ?? 1);
      // (how fast it's really going, eased quickly: held on the spot to turn round mid-walk, it stands as it turns)
      st.lrMov = (st.lrMov ?? 0) + (Math.min(400, dd / dt) - (st.lrMov ?? 0)) * k1(20);
      // (its stride goes on by the ground covered; facing us in shorter steps, so quicker)
      st.lrDu = (st.lrDu ?? 0) + dd / (cyc * lerp(1, 0.7, clamp(a.turnF ?? 0, 0, 1)));
      a.gait = { run: st.lrRun, v, walkSpeed: P.speed, k: 1, cadence: v / cyc };
      // Its life (the life pass, 2026-12-12). Standing about: a weepy little poet's slow breathing, now and then
      // caught by a sniffle (two quick catches of breath, its nose lifting); its gaze drifting slowly round (a loris
      // moves its head and eyes slowly, never in glances); its ears flicking on their own beat; a slow blink now and
      // then; and after every quiet spell an act of its own, in turn (IDLE_ACTS).
      const [mv, mt, anticW] = moveNow(m, a, st);
      const breath = Math.sin(t * 1.8);
      const gaze = Math.sin(t * 0.37) * 0.6 + Math.sin(t * 0.23 + 1.3) * 0.4;
      const bump = (u) => (u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0);
      const sn = (t + (m.uid % 3) * 2.3) % 7.7;
      const sniff = bump(sn / 0.18) + 0.7 * bump((sn - 0.26) / 0.18);
      const ef = (t + (m.uid % 4) * 1.4) % 5.3;
      const flick = bump(ef / 0.14) + 0.6 * bump((ef - 2.9) / 0.12);
      // (its acts: one in the last 4.2 s of every 7.6, by the clock, only standing about, unhurt, not fighting; each
      // begun only at its start, after a still spell, never caught up halfway or as it turns round)
      const AC = 7.6;
      const tc = t + (m.uid % 5) * 2.9;
      const slot = Math.floor(tc / AC);
      const ta = (tc % AC) - (AC - 4.2);
      const canAct = m.state !== 'walk' && !m.pose && !mv && m.hp > 0 && (a.turnF ?? 0) < 0.01 && a.walkW < 0.05;
      st.lrStill = canAct ? (st.lrStill ?? 0) + (a.dt > 0 ? dt : 0) : 0;
      if (ta >= 0 && ta < 0.25 && st.lrStill >= 1.2 + ta) st.lrActSlot = slot;
      const act = ta >= 0 && canAct && st.lrActSlot === slot ? IDLE_ACTS[ACT_ORDER[slot % ACT_ORDER.length]] : null;
      const idle = {
        x: 0, lift: breath * 0.16 + sniff * 0.08, hop: 0, pitch: -0.4 + breath * 0.4, crouch: 0, curl: 0.03 + breath * 0.025, sit: 0, ball: 0, free: 0, flop: 0,
        head: gaze * 5 + breath * 0.6 - sniff * 3, reach: sniff * 0.08, jaw: 0, ears: 0.1 + sniff * 0.15 - flick * 0.7, hold: 0, wash: 0, throwArm: 0, snap: 0,
      };
      // walking: its own creep moves the body; its head held steady on purpose, looking ahead, and every few strides
      // a careful look down at where it puts its hands, then up again (by the ground covered, never the clock)
      const gl = bump((((st.lrU ?? 0) + (m.uid % 3) * 1.3) % 6) / 1.4);
      const walk = { ...idle, lift: 0, pitch: 0, curl: 0, head: gaze * 1.2 + gl * 11 - sniff * 2, reach: 0.12 * gl, ears: 0.1 - gl * 0.25 - flick * 0.5 };
      if (act) for (const [c, v] of Object.entries(actAt(act, ta))) idle[c] = (idle[c] ?? 0) + v;
      // Its face: its act's, else calm (asleep, its own). Each change goes through a blink: the lids close, the face
      // changes under them, they open again (never a fade, never a pop).
      const want = m.pose === 'sleep' ? 'sleep' : mv ? (mt < 0 ? (mv.face ?? 'calm') : mv.faces ? faceOfAct(mv, mt) : 'calm') : act ? faceOfAct(act, ta) : 'calm';
      const FS = (st.lrFS ??= { now: 'calm', next: null, ph: 0 });
      // (in a move, a quick blink: an attack's face can't wait)
      if (FS.next === null && want !== FS.now) Object.assign(FS, { next: want, ph: 0, q: mv ? 0.36 : 1 });
      let lid = 0;
      let face = FS.now;
      if (FS.next !== null) {
        FS.ph += a.dt > 0 ? dt : 0;
        const shutF = SHUT.has(FS.next) ? FS.next : SHUT.has(FS.now) ? FS.now : 'blink';
        const q = FS.q ?? 1;
        if (FS.ph < 0.16 * q) lid = smoothstep(FS.ph / (0.16 * q));
        else if (FS.ph < 0.24 * q) {
          if (FS.ph >= 0.2 * q) FS.now = FS.next;
          face = shutF;
          lid = 1;
        } else {
          FS.now = FS.next;
          face = FS.now;
          lid = 1 - smoothstep((FS.ph - 0.24 * q) / (0.26 * q));
          if (FS.ph >= 0.5 * q) FS.next = null;
        }
      } else if (FS.now === 'calm') {
        // (its slow blink now and then)
        const bt = (t + (m.uid % 5) * 1.7) % 5.6;
        const shut = bt > 4.84 && bt < 5.06;
        lid = bt < 4.84 ? smoothstep((bt - 4.6) / 0.22) : shut ? 1 : bt < 5.36 ? 1 - smoothstep((bt - 5.06) / 0.3) : 0;
        if (shut) face = 'blink';
      }
      // turning round, it blinks slowly as it faces us: the change of sides comes under its closed lids
      const lidT = smoothstep(((a.turnF ?? 0) - 0.7) / 0.22);
      if (lidT > lid) lid = lidT;
      if (lid >= 0.97 && !SHUT.has(face)) face = 'blink';
      a.lrFace = face;
      a.lrLid = SHUT.has(face) ? 0 : lid;
      a.lrLook = 0;
      const base = {};
      for (const c of CH) base[c] = idle[c] * (1 - a.walkW) + walk[c] * a.walkW;
      base.x /= H;
      base.hop /= H;
      const out = mv ? poseAt(mv, mt, anticW, base) : { ...base };
      // (winding up, it trembles with the effort, more as the blow nears)
      if (mv?.tremble && mt < 0) {
        const k = mv.tremble * anticW;
        out.throwArm += Math.sin(a.t * 38) * 0.05 * k;
        out.head += Math.sin(a.t * 33 + 1) * 1.6 * k;
        out.ears += Math.sin(a.t * 29) * 0.08 * k;
      }
      if (m.pose === 'sit') Object.assign(out, { sit: 1, hold: 0.5, pitch: 0, head: gaze * 5, ears: 0.3, curl: 0.1 });
      else if (m.pose === 'sleep') {
        // (asleep, curled up in a ball, its head tucked down, as a loris sleeps)
        Object.assign(out, { ball: 0.85, curl: 2.7 + breath * 0.04, pitch: 4, head: 34, reach: -0.9, ears: -0.7, sit: 0, hold: 0 });
      }
      if (m.hp <= 0) Object.assign(out, { ball: 0.5, curl: 1.4, pitch: 10, head: 20, reach: -0.5, ears: -0.8, jaw: 0.2, sit: 0, hold: 0 });
      st.lrActive = Boolean(mv);
      a.lrMove = mv ? { mv, t: mt } : null;
      const spinGoal = mv ? spinAt(mv, mt) * TAU : 0;
      st.lrSpinA = (st.lrSpinA ?? spinGoal) + wrapPi(spinGoal - (st.lrSpinA ?? spinGoal)) * k1(30);
      a.lrSpin = st.lrSpinA / TAU;
      out.x *= H;
      out.hop *= H;
      // Turning round: brought round to its front pose by a.turnF (level, square, its head straight on), its limbs
      // stepping on till the middle of the turn, then planted (a.strideW).
      frontPose(out, a, FRONT, { feet: NO_FEET });
      // (as it comes round: its ears laid back a little, its head dipping to peer over the branch at us)
      const fq = Math.sin(Math.PI * clamp(a.turnF ?? 0, 0, 1));
      out.ears -= 0.3 * fq;
      out.head += 6 * fq;
      // (at the side change its loose springs turn over with the drawing, so they swing straight on through)
      const sx = a.turnSx ?? 1;
      if (st.lrSx !== undefined && st.lrSx !== sx) {
        if (st.lrHk) (st.lrHk.x = -st.lrHk.x), (st.lrHk.v = -st.lrHk.v);
        if (st.lrEar) for (const q of ['x', 'v', 'y', 'u']) st.lrEar[q] = -st.lrEar[q];
      }
      st.lrSx = sx;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a);
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, m, a),
  });
  const still = () => ({ w: RW, h: RH, res: 3, shapes: [E(RW / 2, RH - hb - 4, bodyLen * 0.5, 7, C.base), E(RW / 2 + 9, RH - hb - 12, P.head.skull[0], P.head.skull[1], C.base)] });
  return { rig, still, stride: cycleOf(0), speed: P.speed, H, w: Math.round(bodyLen * 1.35), h: Math.round(H * 1.1) };
}

const R0 = lorisRig();
export const LORIS_RIG = { pad: 10, walk: 8, idle: 8, attack: 5, stride: R0.stride, atkMs: [110, 180, 340, 240], draw: R0.still, rig: R0.rig };
export const LORIS_DEF = { w: R0.w, h: R0.h, speed: R0.speed, bodyH: R0.H };
