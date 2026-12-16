// Lady Chanterelle on the new figure (render/figure/): her look as a dressed copy of the maiden build, a
// test of whether the new body can carry a finished character. The game's own Chanterelle
// (render/chanterelle/) is not touched by this.
//   - her colours: warm skin, a cream blouse with puffed sleeves and a lace collar, a rust bow;
//   - moss-green dungaree shorts, the bib with its pocket and a little mushroom, straps with brass buttons;
//   - charcoal badger legs, tall brown boots with a folded cuff;
//   - charcoal gardening gloves with ivory fluff cuffs;
//   - golden hair with charcoal side locks, round charcoal badger ears, moss-green eyes, a button nose;
//   - a bushy badger tail, charcoal to an ivory tip, on springs of its own (makeTail).
// Everything here lies on the body (bands, marks, lumps), so it turns with her through every view.

import { MAIDEN } from './build.js';
import { mm, mv, add, rotX, rotY, rotZ, clamp, D2R } from './vec.js';

const C = {
  skin: { base: '#fff0e4', sh: '#f4d0be' },
  blouse: { base: '#fcf4e4', sh: '#e8d6b8' },
  lace: { base: '#fffef8', sh: '#efe4cc' },
  moss: { base: '#94ae66', sh: '#6e8a48' },
  legs: { base: '#5a5466', sh: '#3e3948' },
  glove: { base: '#4a4456', sh: '#332e3c' },
  fluff: { base: '#f8f1e4', sh: '#e0d2bc' },
  boot: { base: '#c48a58', sh: '#9a6438' },
  cuff: { base: '#dcaa72', sh: '#b8804c' },
  hair: { base: '#fad27c', sh: '#e8a650' },
  lock: { base: '#4e4858', sh: '#36313e' },
  ear: { base: '#4e4858', sh: '#36313e' },
  tail0: { base: '#4e4858', sh: '#36313e' },
  tail1: { base: '#77708a', sh: '#5a5470' },
  tail2: { base: '#aaa4b8', sh: '#8c86a0' },
  tail3: { base: '#fffaf0', sh: '#e8dccc' },
};
// her own ink: a warm brown, never black
const SKIN = { ...C.skin, ink: '#86584a', line: '#b98473', guide: '#e8c8b8' };

// (a closed oval of points on a surface: [place along, angle round])
const oval = (at, deg, h, w, n = 12) => Array.from({ length: n }, (_, k) => [at + h * Math.sin((k / n) * Math.PI * 2), deg + w * Math.cos((k / n) * Math.PI * 2)]);
const mirror = (pts) => pts.map(([a, d]) => [a, 180 - d]);

const EYE_AT = 5.3;
const eye = (deg) => [
  { on: 'head', pts: oval(EYE_AT, deg, 1.3, 6.4), fill: '#6a8a40', line: '#4a3238', w: 0.26 },
  { on: 'head', pts: oval(EYE_AT + 0.35, deg, 0.85, 3.6), fill: '#2e3a1c' },
  { on: 'head', pts: [[EYE_AT + 0.75, deg - 2.4]], dot: 0.36, fill: '#ffffff' },
  { on: 'head', pts: [[EYE_AT - 0.55, deg + 2.2]], dot: 0.17, fill: '#e8f4c8' },
  // (the lash line along its top, a touch past its outer corner)
  { on: 'head', pts: [[EYE_AT + 0.6, deg - 6.8], [EYE_AT + 1.2, deg - 3.6], [EYE_AT + 1.38, deg], [EYE_AT + 1.2, deg + 3.6], [EYE_AT + 0.7, deg + 6.6]], open: true, line: '#4a3238', w: 0.5 },
];
const sideLock = [[11, 16], [5.2, 17], [1.6, 21], [-0.2, 27], [1.8, 31], [5.6, 33], [11, 34]];
const fringe = [[12, 30], [8.6, 32], [7.0, 40], [8.2, 50], [6.8, 60], [8.0, 70], [6.6, 82], [7.6, 90], [6.6, 98], [8.0, 110], [6.8, 120], [8.2, 130], [7.0, 140], [8.6, 148], [12, 150]];
// (its lower edge in round scallops)
const collar = [[35.9, 16], ...Array.from({ length: 33 }, (_, k) => [34.95 - 0.42 * Math.abs(Math.sin((k * Math.PI) / 4)), 20 + k * 4.375]), [35.9, 164]];

export const CHANTERELLE = {
  ...MAIDEN,
  name: 'chanterelle',
  rest: undefined,
  colours: SKIN,
  // (puffed sleeves on her upper arms; a full fluff cuff on each glove; the boots a little chunkier than
  // her legs, with a folded cuff; the shorts' legs a touch full)
  upperArm: [[0.0, 1.9, 1.95, 0.1, 0], [-1.2, 2.2, 2.2, 0.16, 0], [-2.6, 1.95, 1.95, 0.1, 0], [-3.4, 1.2, 1.26, 0.04, 0], [-4.8, 1.08, 1.12, 0, 0], [-6.2, 1.0, 1.05, 0, 0]],
  foreArm: [[0, 1.0, 1.05, 0, 0], [-1.5, 1.06, 1.12, 0, 0.08], [-3.3, 0.92, 0.96, 0, 0], [-3.65, 1.24, 1.26, 0, 0], [-4.35, 1.18, 1.2, 0, 0], [-4.7, 0.8, 0.95, 0, 0], [-6.0, 0.74, 0.92, 0, 0]],
  thigh: [[0.5, 1.85, 2.05, 0, -0.1], [-1.0, 2.25, 2.4, 0.1, -0.1], [-2.5, 2.2, 2.3, 0.08, -0.05], [-3.1, 1.86, 1.95, 0.05, 0], [-6.5, 1.65, 1.72, 0.02, 0], [-9.0, 1.42, 1.48, 0, 0.05], [-10.36, 1.36, 1.42, 0, 0.1]],
  shin: [[0, 1.36, 1.42, 0, 0.1], [-1.6, 1.36, 1.52, 0, -0.18], [-3.4, 1.3, 1.48, 0, -0.3], [-4.1, 1.26, 1.38, 0, -0.22], [-4.3, 1.56, 1.64, 0, -0.18], [-5.3, 1.5, 1.6, 0, -0.12], [-5.55, 1.2, 1.28, 0, -0.08], [-9.67, 1.1, 1.14, 0, 0]],
  // Her tail: rows down it ([distance from its root, half-width, half-depth, -, -]), on `bones` bones.
  tail: {
    length: 11.5,
    bones: 4,
    bias: -0.2,
    rows: [[0, 1.1, 1.1, 0, 0], [1.6, 2.1, 2.0, 0, 0], [4.2, 2.95, 2.75, 0, 0], [7.2, 3.3, 3.0, 0, 0], [9.6, 2.9, 2.7, 0, 0], [11.5, 1.7, 1.6, 0, 0]],
  },
  dress: {
    hide: ['earL', 'earR'],
    wear: {
      torso: { bands: [{ to: 26.0, paint: C.moss }, { to: 35.75, paint: C.blouse, hem: true }, { paint: C.skin }] },
      upper: { bands: [{ to: -3.25, paint: C.blouse, hem: true }, { paint: C.skin }] },
      fore: { bands: [{ to: -3.5, paint: C.skin, hem: true }, { to: -4.55, paint: C.fluff, hem: true }, { paint: C.glove }] },
      palm: { paint: C.glove },
      ...Object.fromEntries(['index', 'middle', 'ring', 'pinky', 'thumb'].flatMap((f) => [[`${f}1`, { paint: C.glove }], [`${f}2`, { paint: C.glove }]])),
      thigh: { bands: [{ to: -2.75, paint: C.moss, hem: true }, { paint: C.legs }] },
      shin: { bands: [{ to: -4.2, paint: C.legs, hem: true }, { to: -5.45, paint: C.cuff, hem: true }, { paint: C.boot }] },
      foot: { paint: C.boot },
      toes: { paint: C.boot },
      breast: { paint: C.blouse },
      slope: { paint: C.blouse },
      head: { bands: [{ to: 10.4, paint: C.skin }, { paint: C.hair }] },
      tail: { bands: [{ to: 3.4, paint: C.tail0 }, { to: 6.8, paint: C.tail1 }, { to: 9.3, paint: C.tail2 }, { paint: C.tail3 }] },
    },
    // (her mass of hair round and behind her head, a little lower at the back; her round badger ears
    // standing up out of it)
    balls: [
      { name: 'hair', on: 'head', at: [0, 7.6, -1.5], r: [8.25, 8.4, 8.2], paint: C.hair, bias: 0 },
      { name: 'badgerL', on: 'head', at: [5.5, 14.4, -1.9], r: [2.0, 2.0, 1.0], paint: C.ear, bias: -0.4 },
      { name: 'badgerR', on: 'head', at: [-5.5, 14.4, -1.9], r: [2.0, 2.0, 1.0], paint: C.ear, bias: -0.4 },
    ],
    marks: [
      // the hair on the back of her head, the charcoal side locks at her temples, then the fringe
      { on: 'head', pts: [[11, 196], [0.6, 196], [-0.4, 230], [-0.6, 270], [-0.4, 310], [0.6, 344], [11, 344]], fill: '#fad27c' },
      { on: 'head', pts: sideLock, fill: C.lock.base, line: '#2e2a36', w: 0.24 },
      { on: 'head', pts: mirror(sideLock), fill: C.lock.base, line: '#2e2a36', w: 0.24 },
      { on: 'head', pts: fringe, fill: C.hair.base, line: '#d08a48', w: 0.26 },
      // her face: moss-green eyes, a soft blush, a badger's button nose, a small smile
      ...eye(70),
      ...eye(110),
      { on: 'head', pts: [[3.3, 60]], dot: 0.85, fill: 'rgba(246,150,140,0.4)' },
      { on: 'head', pts: [[3.3, 120]], dot: 0.85, fill: 'rgba(246,150,140,0.4)' },
      { on: 'head', pts: oval(3.9, 90, 0.36, 3.2, 10), fill: '#4a3a44' },
      { on: 'head', pts: [[2.55, 84], [2.15, 87.5], [2.1, 90], [2.15, 92.5], [2.55, 96]], open: true, line: '#a0525a', w: 0.32 },
      // the dungarees' bib, its pocket and the little mushroom on it, the straps over her shoulders and
      // their brass buttons
      { on: 'torso', pts: [[25.6, 58], [30.4, 64], [30.4, 116], [25.6, 122]], fill: C.moss.base, line: true },
      { on: 'torso', pts: [[26.5, 74], [28.7, 75], [28.7, 105], [26.5, 106]], fill: '#86a05a', line: true },
      { on: 'torso', pts: [[28.25, 86], [28.75, 88], [28.75, 92], [28.25, 94]], fill: '#f4aa3e' },
      { on: 'torso', pts: [[27.5, 89], [28.25, 89], [28.25, 91], [27.5, 91]], fill: '#fff0d8' },
      { on: 'torso', pts: [[30.2, 66], [33.2, 63], [35.6, 58], [35.95, 20], [35.6, -40], [30.5, -54], [27, -58]], open: true, line: '#6e8a48', w: 0.75 },
      { on: 'torso', pts: [[30.2, 114], [33.2, 117], [35.6, 122], [35.95, 160], [35.6, 220], [30.5, 234], [27, 238]], open: true, line: '#6e8a48', w: 0.75 },
      { on: 'torso', pts: [[30.0, 66]], dot: 0.36, fill: '#f0c860', line: '#9a6a2a', w: 0.16 },
      { on: 'torso', pts: [[30.0, 114]], dot: 0.36, fill: '#f0c860', line: '#9a6a2a', w: 0.16 },
      // the lace collar and the rust bow at her throat
      { on: 'torso', pts: collar, fill: C.lace.base, line: true, w: 0.22 },
      { on: 'torso', pts: [[35.45, 79], [34.55, 79], [35.0, 90]], fill: '#cc5a40', line: '#8a3424', w: 0.2 },
      { on: 'torso', pts: [[35.45, 101], [34.55, 101], [35.0, 90]], fill: '#cc5a40', line: '#8a3424', w: 0.2 },
      { on: 'torso', pts: [[35.0, 88], [33.9, 84.5]], open: true, line: '#cc5a40', w: 0.4 },
      { on: 'torso', pts: [[35.0, 92], [33.9, 95.5]], open: true, line: '#cc5a40', w: 0.4 },
      { on: 'torso', pts: [[35.0, 90]], dot: 0.3, fill: '#b04a32' },
    ],
  },
};

// Her tail's bones each frame, on springs: each bone chases the way the one before it points, so a sway
// of her hips runs down it late (overlap), and it settles with a soft swing (never a snap). Deterministic:
// the same frames in give the same tail out.
export function makeTail(B) {
  const T = B.tail;
  const n = T.bones;
  const seg = T.length / n;
  // (how each bone bends from the one before: the first sweeps back from the small of her back, the rest
  // curl down along it)
  const PITCH = [58, -14, -12, -10];
  const ROOT = [0, 0.7, -3.0];
  const w = new Float64Array(n);
  const wv = new Float64Array(n);
  const k = (Math.PI * 2 * 1.9) ** 2;
  const c = 2 * 0.5 * Math.sqrt(k);
  let lift = 0;
  let liftV = 0;
  let lastX = null;
  let lastY = null;
  let ready = false;
  // (the side swing of each bone, in degrees, and how far the whole tail lifts)
  const side = new Float64Array(n);
  return {
    place(F, dt, speed = 0) {
      const P = F.pelvis;
      // the hips' turn about the up axis, and how fast they move sideways and up in her own space
      const yaw = Math.atan2(P.R[2], P.R[8]) / D2R;
      const vx = dt > 0 && lastX != null ? (P.p[0] - lastX) / dt : 0;
      const vy = dt > 0 && lastY != null ? (P.p[1] - lastY) / dt : 0;
      lastX = P.p[0];
      lastY = P.p[1];
      if (!ready) {
        for (let i = 0; i < n; i++) w[i] = yaw;
        ready = true;
      }
      if (dt > 0) {
        // (small steps, so the springs are steady at any frame rate)
        const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
        const h = dt / steps;
        for (let s = 0; s < steps; s++) {
          for (let i = 0; i < n; i++) {
            const goal = (i ? w[i - 1] : yaw) + (i ? 0 : clamp(vx * 1.6, -14, 14));
            wv[i] += (k * (goal - w[i]) - c * wv[i]) * h;
            w[i] += wv[i] * h;
          }
          const lg = clamp(10 * clamp(Math.abs(speed) / 32, 0, 1) - vy * 0.5, -6, 16);
          liftV += ((k * 0.6) * (lg - lift) - c * 0.8 * liftV) * h;
          lift += liftV * h;
        }
      }
      let R = P.R;
      let p = add(P.p, mv(P.R, ROOT));
      for (let i = 0; i < n; i++) {
        side[i] = clamp(w[i] - (i ? w[i - 1] : yaw), -28, 28);
        const pitch = PITCH[i] + (i === 0 ? lift : -lift * 0.25);
        // (the first swings about her hips' up; the rest about their own cross axis, never twisting)
        R = mm(R, mm(i ? rotZ(-side[i] * D2R) : rotY(side[i] * D2R), rotX(pitch * D2R)));
        F[`tail${i}`] = { R, p };
        p = add(p, mv(R, [0, -seg, 0]));
      }
      return F;
    },
  };
}
