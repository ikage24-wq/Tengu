// Gargoyle Kid's base: a copy of the lynx base (render/mobs/blankcat.js), made 2026-12-12 by tools/studio/new-monster.mjs.
// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never
// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.
// The Gargoyle Kid (2026-12-12, round 2, the player: "no goofy oversized parts if its a serious one but it still needs
// to fit the game"): a young roof sentinel of the Moon Temple, still on watch because nobody told it the war ended.
// What this copy changed from the lynx: a hunched body (its shoulders high, its back sloping to lean hips), stronger
// forelegs on clawed paws, folded wings of carved stone feathers along its back, a long tail ending in a carved spade,
// a painted head (head.js) on a neck held forward; its own prowl (not the cat's walk, below), and a real turn round
// through a front view (each part seen from its yaw: the legs and wings set across the body, each row of the body
// drawn round its own middle, the Loris's way), never a flip.
// The cat base (2026-11-23, the player: "NEVER reuse another base when making a new one, that
// defeats the purpose ... redo this to be perfect"): a blank chibi cat made for a cat from the
// start, nothing carried over from the dog base; only the engine is shared (rig.js's springs, and
// blankquad.js's three-bone leg joints, drawn so a leg never shows on the body it comes out of).
// Drawn live like the other blank bases: one smooth shape over its bones, outlined only on its
// outer edge.
//
// The body, side on, facing right:
//   spine   two bones from the middle of the back: the lumbar (to the hips) and the thoracic (to
//           the shoulders), each turning on its own, so it arches (`arch`: the middle up, as when
//           it hisses), flattens, lifts its rump (`hipLift`), and sits truly upright (`sit`: the
//           hips down on the haunches, the chest straight up, worked out for each cat so its
//           forepaws always reach the ground); the shoulder blades roll up on the topline as each
//           forepaw takes the weight
//   body    compact and supple: a round chest, a tucked waist, a full round haunch; the bottom of
//           the chest follows the forelegs' upper arms and the haunch the thighs; a soft bib, the
//           back lit, the belly shaded between the legs
//   legs    a cat's: slim straight forelegs on small round paws, the elbow tucked back; hind legs
//           with a long foot from a hock set well behind; a lateral walk (hind, then the fore on
//           the same side), each paw lifted high and set down neatly, the forepaw curling under as
//           it swings; galloping, the back flexes, gathered and stretched in turn
//   head    big and round: the skull, full cheeks (the ruff), a small muzzle and chin, a little
//           nose, a soft 'w' of a mouth, a few faint whiskers, a soft line where the eyes go;
//           held level as the body moves; upright triangular ears on springs (forward, up, flat
//           back), each twitching on its own; the jaw opens to hiss and bite
//   tail    a long even tail, a chain of springs: held up in a question mark (its tip hooked),
//           swaying slowly, the tip flicking now and then; streaming back as it runs; bottle-
//           brushed (`puff`) when it hisses
// Presets: a house cat; a tiger cub (chunky, big paws, small round ears, a thick tail hung low,
// its tip curling up); a lynx (long legs, big paws, tall tufted ears, a full ruff, a bobtail).
// Moves (CAT_MOVES): a double paw swipe (claw marks), a stalk (crouched flat, the hips shifting,
// then the pounce), a hiss (arched back, up on its toes, the tail bottle-brushed), a bite, jump,
// dash, dodge, hurt, knockdown; a big stretch and a yawn when pleased. Poses (m.pose): sit, loaf
// (every paw tucked under), lie (a sphinx), groom (sitting, licking a forepaw).

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { OUTLINE, sprite } from '../pixel.js';
import { legDefs as legDefsOf, placeLeg, legDrawer } from '../mobs/blankquad.js';
import { frontPose } from '../mobs/turnkit.js';
import { blinker, faceSwitch } from '../bossart/face.js';
import { PIECE_LOG } from '../bossart/kit.js';
import { shown, noLines } from '../partview.js';
import { drawHeadPart, FACE_YAW, FACE_TABLE, ST, HN, MOON } from './head.js';

const D2R = Math.PI / 180;
// (the Gargoyle Kid's rain-dark slate, its soft ink from the stone's own deep colour)
const C = { lt: ST.lt, base: ST.base, sh: ST.sh, deep: ST.deep, guide: ST.sh, nose: ST.deep, mouth: '#3a2840', ink: ST.ink };
const smoothstep = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
const lerp = (a, b, u) => a + (b - a) * u;
const rot = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const hexRgb = (c) => {
  const n = parseInt(c.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
// (a smooth closed curve through points, every number each point carries eased along with it)
function ring(pts, n) {
  const P = [pts[pts.length - 1], ...pts, pts[0], pts[1]];
  const out = [];
  for (let i = 1; i <= pts.length; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push(p1.map((_, k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  return out;
}

// ---------- The cats (units: game px at scale 1, about the middle of the back; x forward, y down) ----------
// body: its outline round from the top of the neck, back over the back and round the rump, along
// the belly and up the chest: [x, y, follows the near foreleg's upper arm, follows the near thigh,
// lifts with the shoulder blade].
const HOUSE = {
  name: 'Cat',
  scale: 1,
  body: [
    [9, -6.8, 0, 0, 0.5], [4.8, -8.2, 0, 0, 1], [0, -7.9, 0, 0, 0.3], [-4.8, -7.6, 0, 0, 0], [-9, -7.8, 0, 0.1, 0], [-12.2, -6, 0, 0.3, 0],
    [-13.8, -2.2, 0, 0.55, 0], [-13.4, 2.4, 0, 0.8, 0], [-11, 5.6, 0, 0.85, 0], [-7.2, 6, 0, 0.35, 0], [-3, 4.8, 0, 0, 0], [1.4, 5.6, 0, 0, 0],
    [5.4, 6.6, 0.45, 0, 0], [8.8, 5.4, 0.75, 0, 0], [11.2, 2.2, 0.3, 0, 0], [11.4, -1.8, 0, 0, 0], [10.4, -4.8, 0, 0, 0],
  ],
  bib: [9.2, 2.6, 4.2],
  fore: { top: [6.4, 0.4], bones: [[-1.3, 5.2], [0.4, 5.4], [0.6, 2.4]], w: [6.4, 4.4, 3.1, 2.9] },
  hind: { top: [-8.8, -1.2], bones: [[3.6, 5.6], [-4.6, 4.6], [0.6, 4.6]], w: [9.8, 5.8, 3.3, 2.9] },
  far: [-1.6, -0.6],
  paw: { w: 4.2, h: 2.5, up: 1, toes: true },
  neck: { base: [8.8, -4.4], len: 4.6, w: 6.2, ang: -64 },
  head: {
    skull: [0, 0, 9.6, 8.8],
    cheek: [-1.8, 3.6, 7.4, 5.4],
    muzzle: [7.4, 3, 3.3, 2.6],
    chin: [5.8, 5.4, 2.3, 1.5],
    nose: [9.9, 1.5, 1.2],
    whiskers: 3,
  },
  ears: { kind: 'tri', near: [0.4, -7.4], far: [-3.6, -6.9], w: 7.2, h: 8.4, tilt: 0.16 },
  tail: { root: [-12.8, -4.6], n: 8, seg: 2.9, w: [3.3, 2.6], base: -112, curl0: -2, curl1: 34, tip: 0 },
  sit: { lumbar: 22, chest: 66 },
  moves: ['swipe', 'stalk', 'bite'],
};
const TIGERCUB = {
  name: 'Tiger cub',
  scale: 1.04,
  body: [
    [9.2, -7.6, 0, 0, 0.5], [4.8, -9.2, 0, 0, 1], [0, -8.9, 0, 0, 0.3], [-4.8, -8.6, 0, 0, 0], [-9, -8.6, 0, 0.1, 0], [-12.6, -6.6, 0, 0.3, 0],
    [-14.4, -2.4, 0, 0.55, 0], [-14, 2.8, 0, 0.8, 0], [-11.4, 6.6, 0, 0.85, 0], [-7.2, 7.2, 0, 0.35, 0], [-3, 6.2, 0, 0, 0], [1.4, 6.8, 0, 0, 0],
    [5.6, 7.6, 0.45, 0, 0], [9.2, 6.2, 0.75, 0, 0], [11.8, 2.6, 0.3, 0, 0], [12, -2, 0, 0, 0], [10.8, -5.4, 0, 0, 0],
  ],
  bib: [9.6, 3, 4.8],
  fore: { top: [6.8, 0.6], bones: [[-1.4, 5.4], [0.4, 5.2], [0.6, 2.2]], w: [8.2, 5.8, 4.4, 4] },
  hind: { top: [-9.2, -1.2], bones: [[3.8, 5.8], [-4.8, 4.4], [0.6, 4.4]], w: [12, 7.2, 4.6, 4] },
  far: [-1.8, -0.6],
  paw: { w: 6, h: 3.3, up: 1.4, toes: true },
  neck: { base: [9.2, -4.8], len: 4.6, w: 7.6, ang: -62 },
  head: {
    skull: [0, 0, 10.6, 9.8],
    cheek: [-1.6, 4, 8.6, 6.2],
    muzzle: [8, 3.4, 4, 3.2],
    chin: [6.2, 6, 2.8, 1.8],
    nose: [11, 1.8, 1.6],
    whiskers: 3,
  },
  ears: { kind: 'round', near: [-0.6, -8.4], far: [-4.4, -7.8], w: 6.4, h: 5.4, tilt: 0 },
  tail: { root: [-13.4, -4.8], n: 6, seg: 3.4, w: [4.6, 3.8], base: 112, curl0: 4, curl1: 46, tip: 0.18 },
  sit: { lumbar: 24, chest: 62 },
  moves: ['swipe', 'stalk', 'bite'],
};
const LYNX = {
  name: 'Lynx',
  scale: 1,
  body: [
    [9, -7.2, 0, 0, 0.5], [4.6, -8.8, 0, 0, 1], [0, -8.4, 0, 0, 0.3], [-4.4, -8, 0, 0, 0], [-8.4, -8.2, 0, 0.1, 0], [-11.6, -6.4, 0, 0.3, 0],
    [-13, -2.4, 0, 0.55, 0], [-12.6, 2.4, 0, 0.8, 0], [-10.4, 5.8, 0, 0.85, 0], [-6.8, 6.2, 0, 0.35, 0], [-2.6, 5, 0, 0, 0], [1.6, 5.8, 0, 0, 0],
    [5.6, 7, 0.45, 0, 0], [9, 5.8, 0.75, 0, 0], [11.4, 2.4, 0.3, 0, 0], [11.6, -1.8, 0, 0, 0], [10.6, -5.2, 0, 0, 0],
  ],
  bib: [9.4, 3, 4.6],
  fore: { top: [6.6, 0.4], bones: [[-1.4, 6], [0.5, 6.6], [0.7, 2.8]], w: [7, 4.8, 3.4, 3.4] },
  hind: { top: [-8.4, -1.2], bones: [[3.8, 6.6], [-5.2, 5.4], [0.7, 5.6]], w: [10.4, 6.2, 3.6, 3.4] },
  far: [-1.6, -0.6],
  paw: { w: 5.6, h: 3, up: 1.2, toes: true },
  neck: { base: [8.8, -4.6], len: 5, w: 6.6, ang: -64 },
  head: {
    skull: [0, 0, 9.4, 8.6],
    cheek: [-1.8, 4.2, 8.4, 6.4],
    ruff: true,
    muzzle: [7.4, 3, 3.4, 2.7],
    chin: [5.8, 5.6, 2.4, 1.6],
    nose: [9.9, 1.6, 1.25],
    whiskers: 2,
  },
  ears: { kind: 'tuft', near: [0.2, -7.2], far: [-3.6, -6.8], w: 6.8, h: 10, tilt: 0.1 },
  tail: { root: [-12.2, -5], n: 2, seg: 2.6, w: [4.4, 3.8], base: -128, curl0: 10, curl1: 10, tip: 0.45 },
  sit: { lumbar: 26, chest: 70 },
  moves: ['swipe', 'stalk', 'bite'],
};
// The Gargoyle Kid: hunched (its shoulders high, its back sloping down to lean hips), a deep chest, stronger forelegs
// on clawed paws, a smaller painted head (head.js) on a neck held forward, folded stone wings along its back, a long
// thin tail held low, curling up to its carved spade.
const GARG = {
  ...LYNX,
  name: 'Gargoyle Kid',
  painted: true,
  body: [
    // (lean: a deep chest, its waist tucked up high behind it, its haunch muscle not a belly; a sentinel, not a pet)
    [9.4, -8, 0, 0, 0.5], [5, -10, 0, 0, 1], [0.4, -9.4, 0, 0, 0.35], [-4.4, -8.6, 0, 0, 0], [-8.4, -8, 0, 0.1, 0], [-11.2, -6.2, 0, 0.3, 0],
    [-12.2, -2.6, 0, 0.55, 0], [-11.8, 1.4, 0, 0.8, 0], [-9.8, 3.8, 0, 0.85, 0], [-6.8, 3.4, 0, 0.35, 0], [-3.2, 1.8, 0, 0, 0], [0.8, 3.6, 0, 0, 0],
    [5, 6.8, 0.45, 0, 0], [9, 6.2, 0.75, 0, 0], [11.8, 2.6, 0.3, 0, 0], [12, -2, 0, 0, 0], [11.2, -5.8, 0, 0, 0],
  ],
  bib: [10, 2.4, 4.2],
  fore: { top: [6.6, 0.4], bones: [[-1.6, 6.6], [0.6, 7], [0.9, 3]], w: [7, 4.5, 3.4, 3.4] },
  hind: { top: [-8.4, -1.2], bones: [[3.6, 6.4], [-5.2, 5.8], [0.7, 6]], w: [9.4, 5.2, 3.2, 3.1] },
  paw: { w: 5.8, h: 2.8, up: 1.2, toes: false, claws: true },
  neck: { base: [9.2, -5.2], len: 5.4, w: 5.8, ang: -44 },
  head: { skull: [0, 0, 7.4, 6.6], cheek: [0, 2, 5, 4], muzzle: [6.4, 2.2, 2.6, 2], chin: [5, 4, 2, 1.4], nose: [8.4, 1.2, 1] },
  ears: { kind: 'none', near: [0, 0], far: [0, 0], w: 0, h: 0, tilt: 0 },
  tail: { root: [-12.2, -5], n: 7, seg: 3, w: [2.8, 1.4], base: 168, curl0: 2, curl1: 46, tip: 0, spade: [4.2, 2.2] },
  moves: ['statuePounce', 'wingBuffet', 'hornButt'],
  // (seen from the front, each row of its body is this much as wide as it's long from the side: its back a narrow
  // ridge, its chest broad; each leg's joints, top to paw, this far across from its middle)
  kappa: [0.34, 0.64],
  across: { fore: [3.4, 3.9, 4.2, 4.4], hind: [3.6, 3.9, 4.2, 4.4] },
  // its folded wings: [x, y, across] on its back; the top edge from the wrist (its peak, over the shoulders) back to
  // the tip, the lower edge from the tip forward, its flight feathers' tips stepped; two rows of coverts, three long
  // flight feathers
  wing: {
    root: [4.4, -9, 3.6],
    top: [[6.4, -14.2, 9], [1, -14.4, 8.6], [-5, -12.8, 7.6], [-10.8, -10, 6], [-15, -7.2, 4], [-17, -5.6, 2.6]],
    low: [[-15.4, -4.6, 4.4], [-13.2, -4.4, 5.8], [-12.4, -5.2, 6.2], [-10.2, -4.6, 6.6], [-9.2, -5.6, 6.8], [-6.6, -5.2, 7], [-2.6, -6.4, 7], [1.6, -7.6, 6.4], [4, -8.2, 4.8]],
    cov: [[[5, -12.4, 8.6], [-6.4, -11.2, 7.4]], [[3.6, -10.2, 7.6], [-8.6, -8.8, 6.8]]],
    prim: [[[-1.4, -8.6, 7], [-5.6, -7.2, 7], [-9.2, -5.6, 6.8]], [[-3.6, -9.4, 7.2], [-8.6, -7.8, 6.8], [-12.4, -5.2, 6.2]], [[-6, -10.4, 7.2], [-10.6, -8.6, 6.2], [-14.6, -6.2, 4.6]]],
  },
};
export const CAT_PRESETS = { cat: HOUSE, tigercub: TIGERCUB, lynx: LYNX, gargkid: GARG };
export const CAT_KINDS = ['gargkid'];

// ---------- The cat moves (units: x, hop in body heights; lift in px; fp in foreleg lengths; angles in degrees) ----------
// pitch: + nose down; arch: + the middle of the back up; hipLift: + the rump up.
export const CAT_MOVES = {
  swipe: {
    anticT: 0.15,
    keys: [
      [0, { pitch: -9, crouch: 0.1, fpX: -0.15, fpY: 1.15, ears: -0.4, neck: -4, flick: 0.6 }],
      [0.06, { pitch: 4, x: 0.05, fpX: 0.85, fpY: 0.3, ears: -0.8, jaw: 0.35, flick: 0.6 }, 'out'],
      [0.15, { pitch: -7, x: 0.03, fpX: -0.1, fpY: 1.05, ears: -0.7, jaw: 0.15 }, 'io'],
      [0.22, { pitch: 5, x: 0.08, fpX: 0.95, fpY: 0.2, ears: -0.9, jaw: 0.5 }, 'out'],
      [0.42, { pitch: 2, x: 0.05, fpX: 0.5, fpY: 0.08, ears: -0.3 }],
      [0.64, {}],
    ],
    claws: [0.06, 0.22],
  },
  stalk: {
    anticT: 0.25,
    keys: [
      [0, { x: -0.04, crouch: 0.95, arch: -8, pitch: 4, neck: 18, head: -14, ears: 0.7, tailDrop: 0.45, flick: 1 }],
      [0.1, { x: -0.03, crouch: 0.95, arch: -8, hipLift: 9, pitch: 4, neck: 18, head: -14, ears: 0.7, tailDrop: 0.45, flick: 1 }, 'io'],
      [0.2, { x: -0.05, crouch: 0.95, arch: -8, hipLift: 2, pitch: 4, neck: 18, head: -14, ears: 0.7, tailDrop: 0.45, flick: 1 }, 'io'],
      [0.3, { x: -0.03, crouch: 0.95, arch: -8, hipLift: 9, pitch: 4, neck: 18, head: -14, ears: 0.7, tailDrop: 0.45, flick: 1 }, 'io'],
      [0.42, { x: -0.06, crouch: 1, arch: -6, hipLift: 3, pitch: 5, neck: 18, head: -14, ears: 0.8, tailDrop: 0.4, flick: 0.3 }, 'io'],
      [0.56, { x: 0.32, hop: 0.48, crouch: 0, arch: -16, pitch: -12, neck: -10, head: -4, ears: -0.4, tailDrop: 0.2, tailUp: -40, fly: 1, jaw: 0.5, flick: 0 }, 'out'],
      [0.74, { x: 0.46, hop: 0.12, arch: 4, pitch: 10, neck: -2, fly: 0.4, jaw: 0.3 }, 'in'],
      [0.84, { x: 0.48, hop: 0, crouch: 0.55, arch: 6, pitch: 5, neck: 6, ears: 0.3, jaw: 0 }, 'in'],
      [1.2, {}],
    ],
    spark: [0.83],
    sparkAt: 'paws',
    dust: [[0.56, 'feet'], [0.84, 'paws']],
  },
  hiss: {
    anticT: 0.14,
    keys: [
      [0, { x: -0.02, crouch: 0.25, arch: 8, ears: -0.6, tailRaise: 0.5, puff: 0.4 }],
      [0.14, { x: -0.05, lift: 1.4, arch: 44, neck: 18, head: -12, ears: -1, jaw: 0.95, tailRaise: 1, tailCurl: -30, puff: 1 }, 'out'],
      [0.74, { x: -0.05, lift: 1.4, arch: 44, neck: 18, head: -12, ears: -1, jaw: 0.8, tailRaise: 1, tailCurl: -30, puff: 1 }],
      [1.02, {}],
    ],
    spark: [0.16],
    sparkAt: 'mouth',
    hiss: [0.14, 0.74],
  },
  bite: {
    anticT: 0.2,
    keys: [
      [0, { x: -0.06, crouch: 0.35, pitch: 4, neck: 12, head: 6, ears: -0.3, jaw: 0.2 }],
      [0.07, { x: 0.11, crouch: 0, pitch: -3, neck: -12, head: -6, ears: -0.6, jaw: 1 }, 'out'],
      [0.13, { x: 0.12, pitch: -2, neck: -10, head: -2, ears: -0.5, jaw: 0 }, 'out'],
      [0.32, { x: 0.1, neck: -6, ears: 0, jaw: 0.05 }],
      [0.56, {}],
    ],
    spark: [0.13],
    sparkAt: 'mouth',
  },
  jump: {
    anticT: 0.16,
    keys: [
      [0, { crouch: 0.7, pitch: 3, arch: -4, ears: 0.5 }],
      [0.16, { hop: 0.62, crouch: 0, pitch: -10, arch: -10, ears: -0.3, tailUp: -30, fly: 0.5 }, 'out'],
      [0.32, { hop: 0.68, pitch: 0, arch: 8, ears: 0, tailUp: -20 }, 'out'],
      [0.5, { hop: 0.03, pitch: 8, arch: 4, ears: 0.2 }, 'in'],
      [0.56, { crouch: 0.5, pitch: 3 }, 'out'],
      [0.86, {}],
    ],
    dust: [[0, 'feet'], [0.54, 'paws']],
  },
  dash: {
    anticT: 0.06,
    keys: [
      [0, { crouch: 0.35, arch: -4 }],
      [0.08, { x: 0.2, crouch: 0.2, pitch: -4, arch: -12, neck: -8, ears: -1, tailUp: -45, fly: 0.7 }, 'out'],
      [0.3, { x: 0.24, crouch: 0.15, pitch: -3, arch: -8, neck: -8, ears: -1, tailUp: -45, fly: 0.5 }],
      [0.62, {}],
    ],
    lines: [0, 0.32],
    dust: [[0.02, 'feet']],
  },
  dodge: {
    anticT: 0.06,
    keys: [
      [0, { crouch: 0.35 }],
      [0.12, { hop: 0.26, x: -0.22, pitch: -12, arch: 22, neck: 4, head: -6, ears: -0.9, tailRaise: 0.7, puff: 0.5 }, 'out'],
      [0.3, { x: -0.26, crouch: 0.4, pitch: 2, arch: 6, ears: -0.4, puff: 0.2 }, 'in'],
      [0.64, {}],
    ],
    dust: [[0.3, 'feet']],
  },
  // ---- The Gargoyle Kid's own (2026-12-12): a statue that comes alive, its stone wings, its horns ----
  // Statue Pounce: winding up it goes still as stone (its eyes' light out, crouched, wings tight), then the moonlight
  // flares back into its eyes and it springs, wings half open to carry it, lands on the stone with a thud (dust and a
  // few chips), shakes its wings settled and hops back to its post.
  statuePounce: {
    anticT: 0.45,
    keys: [
      [0, { x: -0.03, crouch: 0.6, pitch: 3, neck: 8, head: -4, ears: -0.3, wing: -0.25, tailDrop: 0.5, tailRaise: 0, flick: 0 }],
      [0.08, { x: 0.1, hop: 0.36, crouch: 0, pitch: -10, arch: -12, neck: -8, head: -6, ears: -0.7, wing: 0, wingUp: 0.9, fly: 1, jaw: 0.45, tailUp: -30, tailDrop: 0 }, 'out'],
      [0.22, { x: 0.32, hop: 0.46, pitch: 1, arch: 2, neck: -6, ears: -0.6, wing: 0, wingUp: 1.1, fly: 0.7, jaw: 0.55, tailUp: -24 }, 'io'],
      [0.34, { x: 0.44, hop: 0.03, pitch: 9, arch: 6, neck: 2, ears: -0.5, wing: 0.3, wingUp: 0.2, fly: 0.15, jaw: 0.25, tailUp: -10 }, 'in'],
      [0.4, { x: 0.45, crouch: 0.65, pitch: 5, neck: 8, head: 2, ears: -0.3, wing: 0.05, jaw: 0, tailDrop: 0.3 }, 'out'],
      [0.6, { x: 0.45, crouch: 0.2, neck: -2, ears: 0.3, wing: 0, wingUp: 0.35, tailRaise: 0.3 }, 'io'],
      [0.68, { x: 0.45, crouch: 0.15, wing: 0.05, ears: 0.4 }, 'io'],
      [0.8, { x: 0.3, hop: 0.14, crouch: 0, pitch: -3, wing: 0, wingUp: 0.3, fly: 0.35, ears: 0.2 }, 'out'],
      [0.94, { x: 0.02, hop: 0, crouch: 0.3, pitch: 2, wing: 0, ears: 0.2 }, 'in'],
      [1.2, {}],
    ],
    face: [[-9, 'statue'], [-0.04, 'snarl'], [0.36, 'glare'], [0.62, 'idle']],
    moon: [[-0.02, 'eyes']],
    dust: [[0.02, 'feet'], [0.36, 'paws'], [0.93, 'paws']],
    chips: [[0.37, 'paws']],
  },
  // Wing Buffet: it rears back with both stone wings raised high, then beats them down hard, twice, rolling a soft
  // curling gust out in front of it.
  wingBuffet: {
    anticT: 0.42,
    keys: [
      [0, { x: -0.07, lift: 2.5, pitch: -20, crouch: 0.1, arch: -8, neck: -14, head: -6, ears: -0.5, wing: 0, wingUp: 1.3, tailRaise: 0.9, tailUp: -20, jaw: 0.2 }],
      [0.08, { x: 0.04, pitch: 9, crouch: 0.2, arch: 6, neck: 6, head: 3, ears: -0.9, wing: 1.3, wingUp: 0, tailRaise: 0.2, tailUp: 0, jaw: 0.75 }, 'out'],
      [0.18, { x: 0.05, pitch: 6, crouch: 0.18, neck: 4, ears: -0.8, wing: 1, jaw: 0.5 }, 'io'],
      [0.32, { x: 0.01, lift: 1.5, pitch: -12, crouch: 0.1, neck: -8, ears: -0.6, wing: 0, wingUp: 1.1, tailRaise: 0.6, jaw: 0.3 }, 'io'],
      [0.4, { x: 0.05, pitch: 7, crouch: 0.15, neck: 5, ears: -0.9, wing: 1.3, wingUp: 0, tailRaise: 0.2, jaw: 0.7 }, 'out'],
      [0.62, { x: 0.03, pitch: 1, crouch: 0.1, neck: 0, ears: -0.2, wing: 0.2, jaw: 0 }, 'io'],
      [0.9, {}],
    ],
    face: [[-9, 'glare'], [0.06, 'snarl'], [0.62, 'glare']],
    gust: [0.08, 0.4],
    dust: [[0.09, 'feet'], [0.41, 'feet']],
  },
  // Horn Butt: head down, it scrapes a forepaw on the stone (twice, winding up), then lunges a short way and butts
  // with its swept horns, a moon star where they meet, and lifts its head proudly.
  hornButt: {
    anticT: 0.45,
    scrape: [0.32, 2.2],
    keys: [
      [0, { x: -0.06, crouch: 0.35, pitch: 6, neck: 16, head: 14, ears: -0.6, fpX: -0.2, fpY: 0.18, tailRaise: 0.5, flick: 0.8 }],
      [0.07, { x: 0.18, crouch: 0.05, pitch: 11, neck: 22, head: 20, ears: -0.9, fpX: 0, fpY: 0, tailRaise: 0.2, flick: 0 }, 'out'],
      [0.13, { x: 0.15, crouch: 0.1, pitch: 7, neck: 14, head: 8, ears: -0.7 }, 'out'],
      [0.34, { x: 0.07, pitch: 0, neck: 0, head: -6, ears: 0.1, tailRaise: 0.5 }, 'io'],
      [0.48, { x: 0.05, pitch: -1, neck: -2, head: -8, ears: 0.3, tailRaise: 0.5 }, 'io'],
      [0.75, {}],
    ],
    face: [[-9, 'glare'], [0.04, 'snarl'], [0.14, 'glare'], [0.34, 'alert'], [0.6, 'glare']],
    moon: [[0.07, 'horns']],
    dust: [[0.08, 'paws']],
  },
  // Its flinch (monsters only flinch, 2026-12-12): it hunches, its wings snap tight, eyes squeezed, and a couple of
  // little round pebbles chip off it.
  hurt: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.05, { x: -0.05, pitch: -5, arch: 14, crouch: 0.3, neck: 10, head: -8, ears: -1, wing: -0.3, tailDrop: 0.7, jaw: 0.15 }, 'out'],
      [0.2, { x: -0.05, pitch: -3, arch: 10, crouch: 0.25, neck: 8, head: -6, ears: -0.9, wing: -0.2, tailDrop: 0.6, jaw: 0.05 }],
      [0.36, { x: -0.03, arch: 3, crouch: 0.1, ears: -0.3, wing: 0.25, tailDrop: 0.2 }, 'io'],
      [0.56, {}],
    ],
    chips: [[0.03, 'back']],
  },
  // Braced (the sixth blow in a row, world/mobs.js BRACE): it sets like the statue it is, low and square, wings
  // locked, glaring, a little stone dust shaken off its paws.
  brace: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.1, { x: -0.03, crouch: 0.4, pitch: 3, arch: 4, neck: 8, head: -2, ears: -0.7, wing: -0.28, tailDrop: 0.5 }, 'out'],
      [1.25, { x: -0.03, crouch: 0.38, pitch: 3, arch: 4, neck: 7, head: -2, ears: -0.6, wing: -0.25, tailDrop: 0.5 }],
      [1.45, {}, 'io'],
    ],
    face: [[-9, 'glare']],
    dust: [[0.08, 'paws']],
  },
  knockdown: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.1, { x: -0.06, pitch: -10, head: -12, ears: -1, tailDrop: 0.6, jaw: 0.4, puff: 0.4 }, 'out'],
      [0.38, { lie: 1, x: -0.08, neck: 12, head: 14, ears: -1, tailDrop: 0.9, jaw: 0.1 }, 'in'],
      [0.46, { lie: 0.94, x: -0.08, neck: 10, head: 10, ears: -1, tailDrop: 0.9 }, 'out'],
      [1.05, { lie: 1, x: -0.08, neck: 14, head: 16, ears: -0.9, tailDrop: 0.9 }],
      [1.32, { crouch: 0.4, x: -0.04, ears: 0.2 }],
      [1.6, {}],
    ],
    dust: [[0.38, 'body']],
  },
  // Pleased: a long stretch, the forepaws reaching out along the ground, the rump up, the tail up,
  // and a big yawn.
  stretch: {
    anticT: 0.2,
    keys: [
      [0, { crouch: 0.2, ears: 0.2 }],
      [0.3, { reach: 1, pitch: 10, hipLift: 12, arch: -10, neck: -6, head: -16, jaw: 0.95, ears: -0.5, tailRaise: 0.6 }, 'io'],
      [0.75, { reach: 1, pitch: 10, hipLift: 12, arch: -10, neck: -6, head: -16, jaw: 0.9, ears: -0.5, tailRaise: 0.6 }],
      [1.05, { jaw: 0 }, 'io'],
      [1.3, {}],
    ],
  },
};
export const CAT_SHOW = ['swipe', 'stalk', 'hiss', 'bite', 'jump', 'dash', 'dodge', 'hurt', 'knockdown', 'stretch'];
const POOL = ['swipe', 'stalk', 'bite'];
const lengthOf = (mv) => mv.keys[mv.keys.length - 1][0];
const EASE = { out: (u) => 1 - (1 - u) ** 3, in: (u) => u * u * u, io: smoothstep };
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
const since = (moments, t, len) => {
  let best = -1;
  for (const m of moments ?? []) if (typeof m === 'number' && t >= m && t <= m + len) best = (t - m) / len;
  return best;
};

const CH = ['x', 'lift', 'hop', 'pitch', 'arch', 'hipLift', 'crouch', 'sit', 'lie', 'loaf', 'groom', 'reach', 'fly', 'neck', 'head', 'jaw', 'ears', 'tailUp', 'tailRaise', 'tailDrop', 'tailCurl', 'puff', 'flick', 'fpX', 'fpY', 'wing', 'wingUp'];
const EMPTY = () => sprite('rig|blankempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));

// ---------- Its prowl (2026-12-12: made for it, not the cat's walk) ----------
// A gargoyle stalking its roof: a slow four-beat walk, each hind paw followed a quarter stride later by the forepaw
// on its side (hind, fore, the other hind, the other fore), three paws down most of the time. Each paw lifts low and
// sets down softly: the forepaw's wrist curls it under as it swings, then reaches it out to land; the hind foot flexes
// at the hock. Its soles stay flat on the stone, the heel peeling up only as a paw leaves, touching down heel first
// (a soft roll, under 20 degrees). The near shoulder blade rolls up over its planted foreleg, the head stays low and
// level, steady as the body goes on under it, and the body only settles a little over each slanting leg: no bob, no
// hop. Phased by the ground walked, never the clock, so its planted paws stay put on the stone.
const PROWL = { hindN: 0, foreN: 0.25, hindF: 0.5, foreF: 0.75 };
// cycle: how far it goes in one whole stride (rig units); duty: how much of it each paw is down; lift: how high a
// paw lifts, of its leg's length
const GAIT = { cycle: 22, duty: 0.7, liftF: 0.2, liftH: 0.15 };
const ease5 = (v) => v * v * v * (v * (v * 6 - 15) + 10);
// (a curve from p0 to p1 setting off at speed m0 and arriving at m1, per unit of t)
const herm = (p0, p1, m0, m1, t) => (2 * t ** 3 - 3 * t * t + 1) * p0 + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * p1 + (t ** 3 - t * t) * m1;
const wrap1 = (x) => ((x % 1) + 1) % 1;
// (standing, how long a little step back under itself takes, seconds)
const SHUFFLE = 0.15;
// Its idle moments (pose: its life): one each GK_SLOT s, 2.2 s into it, in shuffled rounds of four, never the same
// twice running. -> which (0 keeps watch, 1 rouses its wings, 2 hears something, 3 goes still as its statue) and the
// time into it, at its own clock t (a.t plus its own offset) for monster uid.
export const GK_SLOT = 8.5;
export function gkActAt(t, uid) {
  const rnd = (n) => {
    const q = Math.sin(n * 12.9898 + (uid % 97) * 78.233) * 43758.5453;
    return q - Math.floor(q);
  };
  const permOf = (c) => {
    const q = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(rnd(c * 5.1 + i * 1.7 + 40) * (i + 1));
      [q[i], q[j]] = [q[j], q[i]];
    }
    return q;
  };
  const sl = Math.floor(t / GK_SLOT);
  const cyc = Math.floor(sl / 4);
  const order = permOf(cyc);
  if (order[0] === permOf(cyc - 1)[3]) [order[0], order[1]] = [order[1], order[0]];
  return { act: order[sl - cyc * 4], ta: t - sl * GK_SLOT - 2.2, sl };
}
// A paw at stride phase u: { dx along the ground from its rest, lift, s (0..1 through its stance, or -1), v (0..1
// through its swing, or -1) }.
function prowlAt(u, ph, LF, hind) {
  const reach = (GAIT.cycle * GAIT.duty) / 2;
  const q = (((u - ph) % 1) + 1) % 1;
  if (q < GAIT.duty) {
    const s = q / GAIT.duty;
    return { dx: reach * (1 - 2 * s), lift: 0, s, v: -1 };
  }
  const v = (q - GAIT.duty) / (1 - GAIT.duty);
  return { dx: -reach + 2 * reach * ease5(v), lift: LF * (hind ? GAIT.liftH : GAIT.liftF) * Math.sin(Math.PI * v) ** 1.3, s: -1, v };
}
// The slant of a leg's lowest bone: planted, tipping back as the body goes over the paw; swinging, a forepaw's wrist
// curls it under, then reaches it out to land; a hind foot flexes at the hock.
function slantOf(L, g) {
  const r0 = L.a3;
  if (g.v < 0) return r0 + lerp(0.2, -0.42, smoothstep(g.s));
  const v = g.v;
  if (!L.hind) return v < 0.5 ? lerp(r0 - 0.42, -1.25, smoothstep(v / 0.5)) : lerp(-1.25, r0 + 0.2, smoothstep((v - 0.5) / 0.5));
  return v < 0.4 ? lerp(r0 - 0.42, -0.95, smoothstep(v / 0.4)) : lerp(-0.95, r0 + 0.2, smoothstep((v - 0.4) / 0.6));
}
// The paw's own roll (+ its toe down): flat while it's down, its heel peeling up as it leaves, curled a little as it
// swings, its toe up a little to land heel first.
function rollOf(L, g) {
  if (g.v < 0) return g.s < 0.15 ? lerp(-0.1, 0, smoothstep(g.s / 0.15)) : g.s > 0.72 ? 0.2 * smoothstep((g.s - 0.72) / 0.28) : 0;
  const top = L.hind ? 0.12 : 0.22;
  return g.v < 0.5 ? lerp(0.2, top, smoothstep(g.v / 0.5)) : lerp(top, -0.1, smoothstep((g.v - 0.5) / 0.5));
}

// ---------- One rig for a preset ----------
function catRig(kind) {
  const P = CAT_PRESETS[kind];
  const s = P.scale;
  const sc = (v) => v * s;
  const legDefs = legDefsOf(P, sc);
  const hb = sc((legDefs.foreN.rest[3][1] + legDefs.hindN.rest[3][1]) / 2 + P.paw.up);
  const xs = P.body.map((p) => p[0]);
  const bodyLen = sc(Math.max(...xs) - Math.min(...xs));
  const H = hb + sc(-Math.min(...P.body.map((p) => p[1])) + P.neck.len * 0.8 + P.head.skull[3] * 1.7);
  const LF = legDefs.foreN.lens.reduce((x, y) => x + y, 0);
  const LH = legDefs.hindN.lens.reduce((x, y) => x + y, 0);
  const stride = LF * 1.2;
  const walkSpeed = stride * 1.45;
  const cycle = (r) => stride * (1 + 0.8 * r);
  // (the spine: points behind the middle turn with the lumbar bone, ahead of it with the
  // thoracic, blended across the waist)
  const kOf = (x) => smoothstep((x + 4) / 8);
  const spineAt = (p, aL, aT) => {
    const k = kOf(p[0]);
    return add(rot(p, aL).map((v) => v * (1 - k)), rot(p, aT).map((v) => v * k));
  };
  // How it sits, worked out once: the lumbar tipped back so the haunch rests on the ground, the
  // chest as upright as the preset wants but never so high its forepaws can't reach the ground.
  const SIT = (() => {
    const aL = -P.sit.lumbar * D2R;
    let aT = -P.sit.chest * D2R;
    const back = P.body.filter((p) => p[0] < -3);
    const hM = Math.max(...back.map((p) => spineAt(p, aL, aT)[1])) + 0.15;
    const reach = (legDefs.foreN.reach / s) * 0.96 + P.paw.up;
    for (let i = 0; i < 60; i++) {
      const sh = spineAt(P.fore.top, aL, aT);
      if (hM - sh[1] <= reach) break;
      aT += 1.2 * D2R;
    }
    return { aL, aT, hM };
  })();
  // How low it lies: its belly on the ground.
  const LIE_H = Math.max(...P.body.map((p) => p[1])) * 0.92;

  function skeleton(S, a) {
    const t = a.t;
    const w = a.walkW ?? 0;
    const st = a.mo.rig;
    const u = st.ctU ?? 0;
    // (the stride's own weight: its paws planted for the pivot as it turns, turnkit.js frontPose)
    const sw = a.strideW ?? w;
    const sit = clamp(S.sit, 0, 1);
    const down = clamp(Math.max(S.lie, S.loaf), 0, 1);
    // Turning round (a.turnF: 0 side on, 1 facing us): a point x along it and z across it (+ toward us) drawn at
    // x cos - z sin, about its middle, where the drawing's mirror changes.
    const f = clamp(a.turnF ?? 0, 0, 1);
    const cY = Math.cos((f * Math.PI) / 2);
    const sY = Math.sin((f * Math.PI) / 2);
    const pr = (p, z = 0) => [p[0] * cY - z * sY, p[1]];
    // The step: each paw's place; how low each end is held by its legs slanting (a paw just lifted or about to land
    // still counting, fading out and in, so the body never drops in one frame); the near shoulder blade.
    // A paw on the ground stays where it was set down (the Moss Owlet's fix, 2026-12-12, tests/moonwalk.test.js: "it
    // did a moonwalk"): each frame a planted paw moves back under the body by exactly the ground gone by along the way
    // it's drawn facing (pose: st.gkStep, so the other way in a turn's first half, drawn facing the old way while it
    // goes the new). A lifted paw is carried to a stride ahead the way it's going: back in a turn's first half,
    // sideways in short quick steps facing us (never faded out while it travels). Each paw keeps its own place in its
    // step; one left too far from where it belongs steps at once, then only paws in the air hurry or wait till the
    // four are back in their prowl's order. Where the mirror swaps, facing us, near and far trade places, each where it
    // stood. Its places are as seen (x across the picture from its middle), so facing us its steps go sideways.
    const FT = (st.gkFt ??= {});
    const PH = (st.gkPh ??= {});
    const dtS = a.dt > 0 ? Math.min(0.05, a.dt) : 0;
    const sxNow = a.turnSx ?? 1;
    if (st.gkFsx !== undefined && st.gkFsx !== sxNow) {
      for (const [kn, kf] of [['hindN', 'hindF'], ['foreN', 'foreF']]) {
        const A = FT[kn];
        FT[kn] = FT[kf] && { ...FT[kf], x: -FT[kf].x, lx: -FT[kf].lx, vx: -(FT[kf].vx ?? 0), m0: -(FT[kf].m0 ?? 0) };
        FT[kf] = A && { ...A, x: -A.x, lx: -A.lx, vx: -(A.vx ?? 0), m0: -(A.m0 ?? 0) };
        [PH[kn], PH[kf]] = [PH[kf], PH[kn]];
      }
    }
    st.gkFsx = sxNow;
    const moved = -(st.gkStep ?? 0);
    st.gkStep = 0;
    const du = st.gkDu ?? 0;
    st.gkDu = 0;
    const dirS = st.gkDirS ?? 1;
    const R0 = (GAIT.cycle * GAIT.duty) / 2;
    const rch = R0 * lerp(1, 0.55, f);
    // (how much it's walking along: its walk, and whether it's going anywhere)
    const go = st.gkGo ?? 1;
    const wS = w * go;
    const snap = !!st.gkSnap && wS >= 0.02;
    st.gkSnap = false;
    // (held still mid-walk: a paw in the air goes on by time at its walking pace)
    const duT = du === 0 && wS >= 0.02 ? (dtS * (st.gkCad ?? 1.36)) / lerp(1, 0.55, f) : 0;
    const steps = {};
    const restX = {};
    let fS = 0;
    let hS = 0;
    for (const [k, L] of Object.entries(legDefs)) {
      const want = wrap1(u - PROWL[k]);
      PH[k] = PH[k] === undefined || wS < 0.02 || snap ? want : wrap1(PH[k] + du);
      if (duT > 0 && PH[k] >= GAIT.duty) PH[k] = wrap1(Math.min(PH[k] + duT, 1.001));
      // (where it stands under it, as seen; standing, one forepaw a little ahead of the other, as a sentinel stands,
      // so its far one shows beside the near)
      const stag = L.hind ? 0 : (k === 'foreF' ? -2.6 : 0.7) * (1 - w);
      const rx = sc(L.rest[3][0] + stag) + S.x * 0.35 * (1 - w);
      const bx = rx * cY - sc(P.across[L.hind ? 'hind' : 'fore'][3]) * (L.far ? -1 : 1) * sY;
      restX[k] = rx;
      const ft = (FT[k] ??= { x: bx, lx: bx, down: true, sv: -1 });
      // (put back in its place in the prowl: on the stone along its stance, or in the air from where it lifted)
      if (snap) {
        const sp0 = PH[k] < GAIT.duty ? PH[k] / GAIT.duty : 1;
        Object.assign(ft, PH[k] < GAIT.duty ? { x: bx + dirS * rch * (1 - 2 * sp0), down: true } : { lx: bx - dirS * rch, down: false }, { sv: -1 });
      }
      const x0 = ft.x;
      // (setting off from a square stance, a paw its stride wants well ahead of where it stands takes its first step at
      // once, so near and far part straight away)
      const off = st.gkWalking ? -R0 * 1.15 : -R0 * 0.5;
      const sp = PH[k] < GAIT.duty ? PH[k] / GAIT.duty : 0;
      ft.early = !snap && wS >= 0.02 && PH[k] < GAIT.duty && (ft.x - (bx + dirS * rch * (st.gkWalking ? 0 : 1 - 2 * sp))) * dirS < off;
      if (ft.early) PH[k] = GAIT.duty;
      const g = prowlAt(PH[k], 0, LF, L.hind);
      g.shuffle = 0;
      if (wS >= 0.02) {
        // (a little standing step still up as it sets off: put down where its walk has it, never dropped)
        if (ft.sv >= 0) {
          ft.sv = Math.min(1, ft.sv + dtS / SHUFFLE);
          g.shuffle = Math.sin(Math.PI * ft.sv);
          if (ft.sv >= 1) ft.sv = -1;
        }
        if (g.v < 0) {
          ft.down = true;
          // (held back from being carried out of reach by the ground, never pulled in: its base moves as it turns)
          if (!snap) ft.x = clamp(ft.x + moved, Math.min(ft.x, bx - R0 * 1.6), Math.max(ft.x, bx + R0 * 1.6));
        } else {
          // (lifting off: still on the stone this frame, then away)
          if (ft.down) Object.assign(ft, { down: false, lx: ft.x + moved });
          // (still on the stone as it leaves and as it lands, eased between in the world, so it never jerks: as seen
          // from the body, the ground going by under it (tan a unit of swing) plus that ease)
          // (held still, no ground goes by and it lands nearer where it stands)
          const tan = go * dirS * ((-2 * rch * (1 - GAIT.duty)) / GAIT.duty);
          ft.x = ft.lx + (bx + dirS * rch * go - ft.lx - tan) * ease5(g.v) + tan * g.v;
        }
      } else {
        // Standing (or turning round where it stands): its paws stay put too, each stepping back under it in a quick
        // little step when it's been left too far (as the body comes round over it, or as it stops), never sliding.
        // (a step still in the air as it stopped walking, already low as its walk eased out: carried on from there to
        // where it belongs)
        // (going on at the speed it had, so it never stops dead)
        if (!ft.down && ft.sv < 0) Object.assign(ft, { sv: 0, lx: ft.x, m0: (ft.vx ?? 0) * SHUFFLE });
        if (ft.sv >= 0) {
          ft.sv = Math.min(1, ft.sv + dtS / SHUFFLE);
          ft.x = herm(ft.lx, bx, ft.m0 ?? 0, 0, ft.sv);
          g.shuffle = Math.sin(Math.PI * ft.sv);
          if (ft.sv >= 1) Object.assign(ft, { sv: -1, down: true, x: bx });
        }
      }
      ft.bx = bx;
      if (dtS > 0) ft.vx = (ft.x - x0) / dtS;
      // (its paw from where it stands, as seen)
      g.dx = ft.x - bx;
      steps[k] = g;
      const wt = g.v < 0 ? 1 : Math.max(1 - smoothstep(g.v / 0.2), smoothstep((g.v - 0.8) / 0.2));
      // (the body settling over a slanting leg: by its stride's own reach at most, so a paw left behind in a turn
      // round, waiting for its step, never drops it)
      const dS = clamp(g.dx, -R0, R0);
      const sink = (L.reach - Math.sqrt(Math.max(0, L.reach * L.reach - dS * dS))) * wt;
      if (L.hind) hS = Math.max(hS, sink);
      else fS = Math.max(fS, sink);
    }
    st.gkWalking = wS >= 0.02;
    // (standing: in each pair, if neither paw is up, the one left farthest from where it belongs steps, once it's
    // more than a little way off)
    if (wS < 0.02 && dtS > 0) {
      for (const pair of [['hindN', 'hindF'], ['foreN', 'foreF']]) {
        if (pair.some((k) => FT[k].sv >= 0)) continue;
        const k = pair.reduce((b, k2) => (Math.abs(FT[k2].x - FT[k2].bx) > Math.abs(FT[b].x - FT[b].bx) ? k2 : b));
        if (Math.abs(FT[k].x - FT[k].bx) > R0 * 0.3) Object.assign(FT[k], { sv: 0, lx: FT[k].x, down: false, m0: 0 });
      }
    }
    // (after a paw stepped early, the paws in the air hurry or wait till the four are back in their prowl's order: only
    // ever in the air, going on at least at 0.4 of its pace, never pulled back down onto the stone)
    if (du > 0) {
      for (const k of Object.keys(legDefs)) {
        if (PH[k] < GAIT.duty || FT[k].early) continue;
        const gap = wrap1(PH[k] - wrap1(u - PROWL[k]) + 0.5) - 0.5;
        if (Math.abs(gap) > 1e-4) {
          const q = PH[k] - clamp(gap, -du * 0.6, du * 0.6);
          PH[k] = q >= 1 ? q - 1 : Math.max(GAIT.duty, q);
        }
      }
    }
    // (eased after its foreleg: a paw stepping early, mid-stance, as one left behind in a turn does, never drops it)
    const scapTo = steps.foreN.v < 0 ? Math.sin(Math.PI * steps.foreN.s) : 0;
    if (dtS > 0) st.gkScap = (st.gkScap ?? scapTo) + (scapTo - (st.gkScap ?? scapTo)) * Math.min(1, dtS * 16);
    const scap = st.gkScap ?? scapTo;
    const rock = Math.atan2((fS - hS) * sw, bodyLen * 1.5);
    // The spine's two bones: the body's tip, the arch, the rump lifted; then sitting and lying.
    let aL = (S.pitch - S.arch / 2 + S.hipLift) * D2R + rock;
    let aT = (S.pitch + S.arch / 2) * D2R + rock;
    aL = lerp(aL, SIT.aL, sit);
    aT = lerp(aT, SIT.aT, sit);
    aL = lerp(aL, 0, down);
    aT = lerp(aT, 0, down);
    let pH = hb + S.lift - clamp(S.crouch, 0, 1.2) * hb * 0.34;
    pH = lerp(pH, sc(SIT.hM), sit);
    pH = lerp(pH, sc(LIE_H), down);
    const settle = (fS + hS) * 0.35 * sw;
    const pivot = [S.x + (a.gkLife?.sway ?? 0), -pH - S.hop + settle];
    const at = (p) => add(pivot, spineAt([sc(p[0]), sc(p[1])], aL, aT));
    // The neck and the head, on the chest, held forward; the head steady as it prowls, riding out the body's settling.
    const nb = at(P.neck.base);
    const na = aT * 0.55 + (P.neck.ang + S.neck) * D2R;
    const hp = add(nb, [Math.cos(na) * sc(P.neck.len), Math.sin(na) * sc(P.neck.len) - settle * 0.7]);
    const ha = aT * 0.3 + (S.head + S.neck * 0.35) * D2R;
    const H0 = P.head;
    const mouth = add(hp, rot([sc(H0.muzzle[0]), sc(H0.muzzle[1] + H0.muzzle[3] * 0.8)], ha));
    // Each leg: its paw's place (the step, or a pose), its foot's slant and its sole's roll, then its upper bones;
    // set across the body by its yaw.
    const tuck = clamp(S.hop / (hb * 0.5), 0, 1) * (1 - clamp(S.fly, 0, 1));
    const ground = -sc(P.paw.up);
    const pw = sc(P.paw.w);
    const Lg = {};
    for (const [k, L] of Object.entries(legDefs)) {
      const g = steps[k];
      // (the shoulder blade slides along the ribs with the foreleg's swing)
      const T = at(L.hind ? L.top : [L.top[0] + (g.dx / s) * 0.05 * cY, L.top[1]]);
      // (its paw where its step has it: along its length side on, across it as it faces us (below), so seen it's
      // exactly where the step put it)
      // (its first steps lift clear at once, as its walk only eases in: a paw going forward is never dragged)
      let paw = [restX[k] + g.dx * cY, ground - g.lift * Math.min(1, wS * 3) - g.shuffle * LF * 0.13 - S.hop];
      let a3 = lerp(L.a3, slantOf(L, g), sw);
      const roll = rollOf(L, g) * sw;
      // (a paw peeling up turns about its toe, one landing about its heel: its sole never slides; carried on into the
      // swing's start and in before its end, so it never jumps as it leaves the stone or lands)
      const kRoll = g.v < 0 ? 1 : Math.max(1 - smoothstep(g.v / 0.3), smoothstep((g.v - 0.7) / 0.3));
      if (roll !== 0 && kRoll > 0) {
        const pv = add(paw, [roll > 0 ? pw * 0.42 : -pw * 0.36, 0]);
        paw = lerp2(paw, add(pv, rot([paw[0] - pv[0], paw[1] - pv[1]], roll)), kRoll);
      }
      let posed = 0;
      const to = (q, ang, k2) => {
        if (!(k2 > 0)) return;
        paw = lerp2(paw, q, k2);
        a3 = lerp(a3, ang, k2);
        posed = Math.max(posed, k2);
      };
      const near = k === 'foreN';
      if (near && (S.fpX || S.fpY)) {
        paw = add(paw, [S.fpX * LF, -S.fpY * LF]);
        a3 = lerp(a3, 0.7, clamp(S.fpY, 0, 1));
        posed = Math.max(posed, clamp(Math.abs(S.fpX) + Math.abs(S.fpY), 0, 1));
      }
      to(add(T, L.hind ? [-LH * 0.82, LH * 0.34] : [LF * 0.92, LF * 0.34]), L.hind ? -1.2 : 0.8, clamp(S.fly, 0, 1));
      to(add(T, L.hind ? [LH * 0.1, LH * 0.42] : [LF * 0.12, LF * 0.48]), L.hind ? -1.0 : -2.1, tuck);
      to([T[0] + LF * 0.95, ground], 1.45, L.hind ? 0 : clamp(S.reach, 0, 1));
      to(L.hind ? [T[0] + LH * 0.32, ground] : [T[0] + LF * 0.85, ground], L.hind ? 1.45 : 1.42, clamp(S.lie, 0, 1));
      to(L.hind ? [T[0] + LH * 0.3, ground] : [T[0] + LF * 0.1, ground], L.hind ? 1.45 : -2.2, clamp(S.loaf, 0, 1));
      to(L.hind ? [T[0] + LH * 0.42, ground] : [T[0] + LF * 0.04, ground], L.hind ? 1.35 : L.a3, sit);
      // (grooming: the near forepaw up to its mouth)
      if (near) to(add(mouth, [-sc(1.2), sc(1.4)]), -1.7, clamp(S.groom, 0, 1));
      // (off the stone in a leap, where each paw will come down is where it's drawn: so it lands planted under itself,
      // never reaching back to where it took off)
      const air = Math.max(clamp(S.fly, 0, 1), tuck);
      if (air > 0.02 && cY > 0.99 && FT[k]) FT[k].x = lerp(FT[k].x, paw[0], Math.min(1, air * 2));
      const b = placeLeg(L, T, paw, a3);
      const z = P.across[L.hind ? 'hind' : 'fore'].map((v) => sc(v) * (L.far ? -1 : 1));
      // (its step across it, as it faces us: the paw, and its lower bones leaning after it)
      const dz = -g.dx * sY * (1 - posed);
      Lg[k] = {
        hind: L.hind, far: L.far, w: L.w, up: b.up, side: b,
        T: pr(b.T, z[0]), J1: pr(b.J1, z[1] + dz * 0.45), J2: pr(b.J2, z[2] + dz * 0.85), P: pr(b.P, z[3] + dz),
        rot: lerp(roll, (a3 - L.a3) * 0.62, posed),
      };
    }
    // The outline side on: each point on the spine, near the near legs following their upper bones, the shoulder
    // blade rolling up on the topline as the near forepaw takes the weight.
    const dF = (Lg.foreN.up - (legDefs.foreN.up + aT)) * 0.5;
    const dH = (Lg.hindN.up - (legDefs.hindN.up + aL)) * 0.5;
    const turnAbout = (q, c, an) => add(c, rot([q[0] - c[0], q[1] - c[1]], an));
    const up = scap * sc(0.9) * sw;
    const sidePt = (p) => {
      let q = at(p);
      if (p[2]) q = lerp2(q, turnAbout(q, Lg.foreN.side.T, dF), p[2]);
      if (p[3]) q = lerp2(q, turnAbout(q, Lg.hindN.side.T, dH), p[3]);
      if (p[4]) q = add(q, rot([0, -up * p[4]], aT));
      return q;
    };
    // Seen from its yaw: each row of its body drawn round its own middle, its half width facing us kappa of its half
    // length side on, so it comes round as a body seen end on, alike from both sides. A point inside it (a light, a
    // crack) goes round the body's middle.
    const kOfY = (y) => {
      const k = lerp(P.kappa[0], P.kappa[1], smoothstep((y - pivot[1] + sc(9)) / sc(13)));
      return Math.sqrt(cY * cY + k * k * sY * sY);
    };
    const kW = kOfY(pivot[1]);
    const sm = outline.map(sidePt);
    const rowMid = (y) => {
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
    let pts = sm.map((p) => {
      const x0 = f > 0 ? rowMid(p[1]) ?? p[0] : p[0];
      return [x0 * cY + (p[0] - x0) * kOfY(p[1]), p[1]];
    });
    // (smoothed round its edge as it comes round, none side on: where its outline runs nearly level, under the belly,
    // a row's middle jumps and a point would stick out)
    for (let n = 0; n < 3 && f > 0; n++) {
      pts = pts.map((p, i) => {
        const q0 = pts[(i + pts.length - 1) % pts.length];
        const q1 = pts[(i + 1) % pts.length];
        return [lerp(p[0], (q0[0] + 2 * p[0] + q1[0]) / 4, f), lerp(p[1], (q0[1] + 2 * p[1] + q1[1]) / 4, f)];
      });
    }
    let xmin = Infinity;
    let xmax = -Infinity;
    for (const [x] of sm) {
      xmin = Math.min(xmin, x);
      xmax = Math.max(xmax, x);
    }
    const xc = (xmin + xmax) / 2;
    // (a point on it: on its middle (z 0: its back, its breast) or out on its side (z: its flank's lights, grooves))
    const bodyPt = (p, z = 0) => pr(sidePt(p), z);
    // The ears: a spring trailing the head's turn and bouncing with the body.
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    const e = (st.ctEar ??= { x: 0, v: 0, last: ha, py: pivot[1], vy: 0 });
    if (dt > 0) {
      const spin = (ha - e.last) / dt;
      const vy = (pivot[1] - e.py) / dt;
      const ay = (vy - e.vy) / dt;
      e.last = ha;
      e.py = pivot[1];
      e.vy = vy;
      e.v += (-(e.x * 200) - e.v * 18 - spin * 2.5 + clamp(ay, -900, 900) * 0.0014) * dt;
      e.x = clamp(e.x + e.v * dt, -0.3, 0.3);
    }
    // The tail: from the rump, a chain of springs (each following the one before, softer toward the tip): held low
    // and back, curling up to its spade, swaying slowly, the spade flicking now and then.
    const tr = sidePt(P.tail.root);
    const tail = [tr];
    const T0 = P.tail;
    const ch = (st.ctTail ??= []);
    let prev = null;
    for (let i = 1; i <= T0.n; i++) {
      const kf = i / T0.n;
      let goal;
      if (i === 1) {
        const b0 = T0.base;
        const upA = b0 < 0 ? -90 : 270;
        const downA = b0 < 0 ? -255 : 105;
        const b1 = lerp(lerp(b0, upA, clamp(S.tailRaise, 0, 1)), downA, clamp(S.tailDrop, 0, 1));
        goal = aL + (b1 + S.tailUp + w * 6 * Math.sign(b0) * (1 - clamp(S.tailDrop, 0, 1))) * D2R;
      }
      else {
        const curl = (T0.curl0 * (1 - kf) + (T0.curl1 + S.tailCurl) * kf * kf) * D2R * (1 - w * 0.2);
        // (its own slow sway; walking, a long lazy wave down it once a stride, behind the body's own beat; held still as
        // its statue)
        const lvT = a.gkLife ?? {};
        goal = prev + curl + Math.sin(t * 0.9 - i * 0.55) * 0.035 * (1 - (lvT.still ?? 0)) + w * Math.sin(TAU * u - i * 0.6) * 0.045 + S.flick * Math.sin(t * 15 - i) * 0.32 * smoothstep((kf - 0.5) / 0.5);
      }
      const sp = (ch[i] ??= { x: goal, v: 0 });
      const kk = 320 - kf * 140;
      const cc = 24 - kf * 7;
      for (let n = 0; n < 2; n++) {
        sp.v += ((goal - sp.x) * kk - sp.v * cc) * (dt / 2);
        sp.x += sp.v * (dt / 2);
      }
      if (!(Math.abs(sp.x - goal) < 1.2)) sp.x = goal + clamp(sp.x - goal, -1.2, 1.2);
      prev = sp.x;
      const next = add(tail[i - 1], [Math.cos(sp.x) * sc(T0.seg), Math.sin(sp.x) * sc(T0.seg)]);
      next[1] = Math.min(next[1], -sc(T0.w[1]) * 0.5);
      tail.push(next);
    }
    // The folded wings: on its shoulders, rising with the near shoulder blade, lifted about their roots (S.wing);
    // the far one a little up and back, its top edge showing over the near one's.
    const WG = P.wing;
    const wRoot = at(WG.root);
    // (walking, settling a little with each step, after it; shivered as it rouses them: quick shakes dying away)
    const lvW = a.gkLife ?? {};
    // (S.wingUp, in its moves only: the wings raised high over its back, tips up, opened out a little as they go)
    const wUp = clamp(S.wingUp ?? 0, 0, 1.4);
    const lift = clamp(S.wing, -0.3, 1.6) * 0.6 - wUp + w * 0.03 * Math.sin(TAU * 2 * u - 0.9) + (lvW.shiver ?? 0) * 0.07 * Math.sin(t * TAU * 9);
    const wingOf = (far) => {
      const o = far ? -1 : 1;
      const off = far ? [-sc(1.3), -sc(1)] : [0, 0];
      const map = ([x, y, z]) => {
        const q = at([x, y]);
        const r = add(add(wRoot, rot([(q[0] - wRoot[0]) * (1 + 0.18 * wUp), (q[1] - wRoot[1]) * (1 + 0.18 * wUp)], -lift)), rot([0, -up * 0.8], aT));
        return pr(add(r, off), sc(z) * o);
      };
      return { root: map(WG.root), top: WG.top.map(map), low: WG.low.map(map), cov: WG.cov.map((l) => l.map(map)), prim: WG.prim.map((l) => l.map(map)) };
    };
    return {
      f, cY, sY, kW, xc, pr, side: { pivot, at, hp }, pivot: pr(pivot), aL, aT, at: (p, z = 0) => pr(at(p), z), bodyPt, pts,
      legs: Lg, nb: pr(nb), hp: pr(hp), ha: ha * cY, mouth: pr(mouth), jaw: clamp(S.jaw, 0, 1), ears: S.ears, ear: e.x,
      twitch: a.ctTwitch ?? [0, 0], tail: tail.map((q) => pr(q)), puff: clamp(S.puff, 0, 1), wings: { N: wingOf(false), F: wingOf(true) },
    };
  }

  // ---------- Drawing ----------
  const colour = (a, c) => {
    const k = Math.min(0.85, (a.flash ?? 0) * 6);
    if (k <= 0) return c;
    const [r, g, b] = hexRgb(c);
    return `rgb(${Math.round(r + (255 - r) * k)},${Math.round(g + (255 - g) * k)},${Math.round(b + (255 - b) * k)})`;
  };
  const tint = (a, c, al) => {
    const k = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
    const [r, g, b] = hexRgb(c);
    const f = (v) => Math.round(v + (255 - v) * k);
    return `rgba(${f(r)},${f(g)},${f(b)},${al})`;
  };
  const edge = (ctx) => {
    ctx.strokeStyle = C.ink ?? OUTLINE;
    ctx.lineWidth = 1.45;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const QD = legDrawer({ C, edge });
  const { tubePath, poly } = QD;
  const outline = ring(P.body, 4);
  const bodyPtsOf = (sk) => sk.pts;
  // A leg: the far ones under the body, the near ones over its side, grown out of it; the paw a strong round, three
  // claws of pale horn at its front. Seen from the front (as it turns), the paw is seen end on: rounder, its claws
  // spread across its front.
  const CLAWS = [[0.08, 0.45, 1], [0.55, 0.62, 0.9], [1.0, 0.78, 0.75]];
  function clawsOf(sk, Lg, pw, ph) {
    const f = sk.f;
    const r = Lg.rot * sk.cY;
    const rx = pw * 0.5 * (sk.cY + 0.62 * sk.sY);
    const ry = ph * 0.5;
    const c = add(Lg.P, rot([pw * 0.14 * sk.cY, ph * 0.06], r));
    return CLAWS.map(([th, dth, k], i) => {
      // side on: round the front of the paw, pointing on and down; facing us: across its bottom, pointing down
      const sx = Math.cos(th) * rx;
      const sy = Math.sin(th) * ry;
      const fx = (i - 1) * rx * 0.48;
      const fy = ry * 0.72;
      const root = add(c, rot([lerp(sx, fx, f), lerp(sy, fy, f)], r));
      const d = lerp(th + dth, Math.PI / 2, f) + r;
      return { root, d, len: sc(1.25) * k, wd: sc(0.42) * k };
    });
  }
  const clawInto = (c2, cl, grow = 0) => {
    const [x, y] = cl.root;
    const ux = Math.cos(cl.d);
    const uy = Math.sin(cl.d);
    const wd = Math.max(0.05, cl.wd + grow);
    const L = Math.max(0.1, cl.len + grow);
    // (a hooked claw: wide at its root, curving down to its point)
    c2.moveTo(x - uy * wd, y + ux * wd);
    c2.quadraticCurveTo(x + ux * L * 0.7 - uy * wd * 0.6, y + uy * L * 0.7 + ux * wd * 0.6, x + ux * L + uy * L * 0.18, y + uy * L - ux * L * 0.18);
    c2.quadraticCurveTo(x + ux * L * 0.5 + uy * wd * 0.9, y + uy * L * 0.5 - ux * wd * 0.9, x + uy * wd, y - ux * wd);
    c2.closePath();
  };
  // (its far foreleg comes round beside the near one as it turns to face us: lightened as it comes, and past the
  // middle of the turn drawn as the near one is, so facing us the two are alike)
  const LIGHTER = { [C.deep]: C.sh, [C.sh]: C.base };
  const DARKER = { [C.sh]: C.deep, [C.base]: C.sh };
  const mixC = (c, d, k) => {
    if (!d || k <= 0) return c;
    const [r0, g0, b0] = hexRgb(c);
    const [r1, g1, b1] = hexRgb(d);
    const h = (v) => Math.round(v).toString(16).padStart(2, '0');
    return `#${h(r0 + (r1 - r0) * k)}${h(g0 + (g1 - g0) * k)}${h(b0 + (b1 - b0) * k)}`;
  };
  function drawLeg(ctx, a, mode, k, late = false) {
    const sk = a.bk;
    const Lg = sk.legs[k];
    const round = k === 'foreF' ? sk.f : 0;
    if (k === 'foreF' && late !== round > 0.5) return;
    const far = k.endsWith('F') && !late;
    const shade = (c) => (late ? mixC(c, DARKER[c], 1 - round) : far ? mixC(c, LIGHTER[c], round) : c);
    const pw = sc(P.paw.w);
    const ph = sc(P.paw.h);
    const claws = P.paw.claws ? clawsOf(sk, Lg, pw, ph) : [];
    const path = (c2, grow = 0) => {
      const r = Lg.rot * sk.cY;
      const [cx, cy] = add(Lg.P, rot([pw * 0.14 * sk.cY, ph * 0.06], r));
      const rx = pw * 0.5 * (sk.cY + 0.62 * sk.sY) + grow;
      c2.moveTo(cx + rx, cy);
      c2.ellipse(cx, cy, rx, ph * 0.5 + grow, r, 0, TAU);
      for (const cl of claws) clawInto(c2, cl, grow);
    };
    QD.drawLeg(ctx, mode, Lg, { far, colour: (c) => colour(a, shade(c)), tint: (c, al) => tint(a, c, al), bodyPts: far ? null : bodyPtsOf(sk), foot: { path }, unit: s });
    if (mode === 'line' || !claws.length) return;
    // the claws: pale horn, deeper at the root, a little light down each
    for (const cl of claws) {
      ctx.beginPath();
      clawInto(ctx, cl, -0.12);
      const [x, y] = cl.root;
      const g = ctx.createLinearGradient(x, y, x + Math.cos(cl.d) * cl.len, y + Math.sin(cl.d) * cl.len);
      g.addColorStop(0, colour(a, far ? HN.deep : HN.sh));
      g.addColorStop(0.55, colour(a, far ? HN.sh : HN.base));
      g.addColorStop(1, colour(a, far ? HN.base : HN.tip));
      ctx.fillStyle = g;
      ctx.fill();
    }
  }
  // The body: its outline over the spine; the back lit along the top, the belly shaded softly
  // between the legs (fading out before them, so where a leg comes out there's no seam), a pale
  // bib on the chest with a few soft tufts, the haunch and the shoulder lit round.
  const glow = (ctx, c, r, k, col) => {
    const [cr, cg, cb] = hexRgb(col);
    const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${k})`);
    gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = gr;
    ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
  };
  const topline = P.body.filter((p) => p[1] < -5.5);
  const hindJ1 = legDefs.hindN.rest[1][0];
  const foreJ1 = legDefs.foreN.rest[1][0];
  const bellyY = Math.max(...P.body.map((p) => p[1]));
  // The haunch's crack, with the moon's light in it (the brow has the other), and the carved grooves where the stone
  // was cut round its shoulder and its thigh.
  const CRACK = [[-6.8, -3.2], [-7.6, -1.8], [-7.2, -0.8], [-8.2, 0.6]];
  const GROOVES = [[[8.6, -6.8], [6.8, -3.6], [6.6, 0.6], [8, 3.6]], [[-4.6, -6.4], [-6.4, -2.8], [-6.2, 1.4], [-4.8, 4]]];
  function drawBody(ctx, a, mode) {
    const sk = a.bk;
    const pts = bodyPtsOf(sk);
    poly(ctx, pts);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill();
    ctx.save();
    poly(ctx, pts);
    ctx.clip();
    // (what's only on its side fades as it faces us)
    const fs = 1 - sk.f;
    // the back's light (the moon over it): soft along the topline, following the spine however it bends
    for (const p of topline) glow(ctx, sk.bodyPt([p[0], p[1] + 2.6, p[2], p[3], p[4]]), sc(4.4), 0.32, C.lt);
    // the belly's shade: a soft round between the legs, fading out before them
    {
      const c = sk.at([(hindJ1 + foreJ1) / 2, bellyY + 1.5]);
      const rx = sc((foreJ1 - hindJ1) / 2 - 2) * sk.kW;
      const ry = sc(5.5);
      ctx.save();
      ctx.translate(c[0], c[1]);
      ctx.rotate(((sk.aL + sk.aT) / 2) * sk.cY);
      ctx.scale(Math.max(0.2, rx / ry), 1);
      const [sr, sg, sb] = hexRgb(C.sh);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      gr.addColorStop(0, `rgba(${sr},${sg},${sb},0.8)`);
      gr.addColorStop(0.5, `rgba(${sr},${sg},${sb},0.45)`);
      gr.addColorStop(1, `rgba(${sr},${sg},${sb},0)`);
      ctx.fillStyle = gr;
      ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
      ctx.restore();
    }
    // the breast lit (facing us, its whole chest)
    glow(ctx, sk.at(P.bib), sc(P.bib[2]) * lerp(1.2, 1.9, sk.f), 0.55, C.lt);
    // the haunch and the shoulder lit round, moving with the legs under them
    const Lf = sk.legs.foreN;
    const Lh = sk.legs.hindN;
    glow(ctx, add(lerp2(Lh.T, Lh.J1, 0.25), [-sc(1.2), -sc(1)]), sc(6), 0.45 * fs, C.lt);
    glow(ctx, add(lerp2(Lf.T, Lf.J1, 0.3), [-sc(0.3), -sc(0.6)]), sc(4), 0.4 * fs, C.lt);
    if (fs > 0.02) {
      // the carved grooves: a soft cut round the shoulder and the thigh, lit along their lower lip
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const G of GROOVES) {
        const q = G.map((p) => sk.bodyPt(p, sc(5)));
        for (const [dy, col, al, lw] of [[sc(0.35), C.lt, 0.35, 0.7], [0, C.sh, 0.55, 0.55]]) {
          ctx.beginPath();
          ctx.moveTo(q[0][0], q[0][1] + dy);
          for (let i = 1; i < q.length - 1; i++) ctx.quadraticCurveTo(q[i][0], q[i][1] + dy, (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2 + dy);
          ctx.lineTo(q[q.length - 1][0], q[q.length - 1][1] + dy);
          ctx.strokeStyle = tint(a, col, al * fs);
          ctx.lineWidth = sc(lw);
          ctx.stroke();
        }
      }
      // the crack: dark, the moon's light faint along it
      const q = CRACK.map((p) => sk.bodyPt(p, sc(5)));
      for (const [col, al, lw] of [[MOON.base, 0.16, 1], [C.deep, 0.7, 0.4], [MOON.lt, 0.4, 0.16]]) {
        ctx.beginPath();
        q.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.strokeStyle = tint(a, col, al * fs);
        ctx.lineWidth = sc(lw);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // The neck: short, from the chest up into the head; only where it comes up out of the body.
  function drawNeck(ctx, a, mode) {
    const sk = a.bk;
    const pts = [sk.nb, lerp2(sk.nb, sk.hp, 0.5), sk.hp];
    const wl = pts.map(() => sc(P.neck.w));
    tubePath(ctx, pts, wl);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
  }
  // The head, in its own frame (about the middle of the skull, the face to the right): the skull,
  // the cheeks' ruff, the muzzle and the chin, one shape; the jaw opening under the muzzle.
  const E4 = (ctx, [x, y, rx, ry], g = 0) => {
    ctx.moveTo(sc(x + rx) + g, sc(y));
    ctx.ellipse(sc(x), sc(y), sc(rx) + g, sc(ry) + g, 0, 0, TAU);
  };
  function headPath(ctx, grow = 0) {
    const Hd = P.head;
    ctx.beginPath();
    E4(ctx, Hd.skull, grow);
    E4(ctx, Hd.cheek, grow);
    E4(ctx, Hd.muzzle, grow);
    E4(ctx, Hd.chin, grow);
    if (Hd.ruff) {
      // (a lynx's ruff: the cheeks drawn down to soft points)
      const [cx, cy, rx, ry] = Hd.cheek;
      for (const [px, py] of [[cx - rx * 0.55, cy + ry * 1.25], [cx + rx * 0.05, cy + ry * 1.35]]) {
        ctx.moveTo(sc(px) + grow, sc(py - 2.4));
        ctx.lineTo(sc(px + 1.4) + grow, sc(py - 2.6));
        ctx.lineTo(sc(px + 0.2), sc(py) + grow);
        ctx.lineTo(sc(px - 1.4) - grow, sc(py - 2.4));
        ctx.closePath();
      }
    }
  }
  function drawHead(ctx, a, mode) {
    const sk = a.bk;
    const Hd = P.head;
    ctx.save();
    ctx.translate(sk.hp[0], sk.hp[1]);
    ctx.rotate(sk.ha);
    // the jaw, hinged under the cheek, opening down
    const [mx, my, mrx, mry] = Hd.muzzle;
    const hinge = [sc(mx - mrx * 1.1), sc(my + mry * 0.6)];
    const jawShape = (c2, g = 0) => {
      const [jx, jy, jrx, jry] = [sc(mx - mrx * 0.2), sc(my + mry * 0.95), sc(mrx * 0.95) + g, sc(mry * 0.55) + g];
      c2.beginPath();
      c2.moveTo(jx + jrx, jy);
      c2.ellipse(jx, jy, jrx, jry, 0, 0, TAU);
    };
    ctx.save();
    ctx.translate(...hinge);
    ctx.rotate(sk.jaw * 0.55);
    ctx.translate(-hinge[0], -hinge[1]);
    jawShape(ctx);
    if (mode === 'line') edge(ctx);
    else {
      ctx.fillStyle = colour(a, C.sh);
      ctx.fill();
    }
    ctx.restore();
    headPath(ctx);
    if (mode === 'line') {
      edge(ctx);
      ctx.restore();
      return;
    }
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
    ctx.save();
    headPath(ctx);
    ctx.clip('nonzero');
    // the crown lit, the cheeks' ruff pale and full, the muzzle pale, a soft shade behind the cheek
    const [sx, sy, srx, sry] = Hd.skull;
    glow(ctx, [sc(sx - srx * 0.15), sc(sy - sry * 0.45)], sc(srx * 0.85), 0.95, C.lt);
    const [cx, cy, crx, cry] = Hd.cheek;
    glow(ctx, [sc(cx + crx * 0.15), sc(cy + cry * 0.1)], sc(crx * 0.8), 0.7, C.lt);
    glow(ctx, [sc(mx), sc(my)], sc(mrx * 1.3), 0.9, C.lt);
    glow(ctx, [sc(cx - crx * 0.75), sc(cy + cry * 0.1)], sc(cry * 1.1), 0.55, C.sh);
    ctx.restore();
    // the mouth open (hissing, biting): dark inside, a pale tongue
    if (sk.jaw > 0.15) {
      ctx.save();
      ctx.beginPath();
      const open = sk.jaw;
      ctx.ellipse(sc(mx - mrx * 0.1), sc(my + mry * 0.95), sc(mrx * 0.7), sc(mry * 0.45) * open, 0.25 * open, 0, TAU);
      ctx.fillStyle = colour(a, C.mouth);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(sc(mx - mrx * 0.15), sc(my + mry * 1.15), sc(mrx * 0.38), sc(mry * 0.22) * open, 0.2, 0, TAU);
      ctx.fillStyle = colour(a, '#d8b4cf');
      ctx.fill();
      ctx.restore();
    }
    // the nose, the 'w' of the mouth, the whiskers, the soft line where the eyes go
    const [nx, ny, nr] = Hd.nose;
    ctx.fillStyle = colour(a, C.nose);
    ctx.beginPath();
    ctx.moveTo(sc(nx - nr), sc(ny - nr * 0.5));
    ctx.quadraticCurveTo(sc(nx + nr * 0.2), sc(ny - nr * 0.9), sc(nx + nr * 0.6), sc(ny - nr * 0.3));
    ctx.quadraticCurveTo(sc(nx + nr * 0.2), sc(ny + nr * 0.8), sc(nx - nr * 0.4), sc(ny + nr * 0.5));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = colour(a, C.guide);
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(0.35, sc(0.45));
    if (sk.jaw <= 0.15) {
      ctx.beginPath();
      ctx.moveTo(sc(nx - nr * 0.2), sc(ny + nr * 0.5));
      ctx.lineTo(sc(nx - nr * 0.3), sc(ny + nr * 1.5));
      ctx.quadraticCurveTo(sc(nx - nr * 0.8), sc(ny + nr * 2.3), sc(nx - nr * 1.6), sc(ny + nr * 1.6));
      ctx.stroke();
    }
    ctx.globalAlpha *= 0.65;
    for (let i = 0; i < (Hd.whiskers ?? 0); i++) {
      const y0 = my + mry * (-0.1 + i * 0.32);
      ctx.beginPath();
      ctx.moveTo(sc(mx + mrx * 0.35), sc(y0));
      ctx.quadraticCurveTo(sc(mx + mrx * 1.6), sc(y0 - 0.6 + i * 0.5), sc(mx + mrx * 2.5), sc(y0 - 0.2 + i * 1.1));
      ctx.stroke();
    }
    ctx.globalAlpha /= 0.65;
    ctx.beginPath();
    ctx.moveTo(sc(srx * 0.05), sc(-sry * 0.08));
    ctx.quadraticCurveTo(sc(srx * 0.45), sc(-sry * 0.22), sc(srx * 0.8), sc(-sry * 0.02));
    ctx.stroke();
    ctx.restore();
  }
  // The ears, in the head's frame: a cat's triangles (a soft round tip, a wide base, a pale inner ear
  // with two little tufts), a tiger cub's small rounds, a lynx's tall ones with a soft tuft; on a
  // spring, perking forward, laid flat back, each twitching on its own.
  function earShape(kind, wd, ht) {
    if (kind === 'round') return [[-wd / 2, 0.6], [-wd * 0.52, -ht * 0.5], [-wd * 0.25, -ht * 0.95], [wd * 0.15, -ht], [wd * 0.46, -ht * 0.6], [wd * 0.5, 0.6]];
    return [[-wd / 2, 0.7], [-wd * 0.34, -ht * 0.48], [-wd * 0.1, -ht * 0.94], [wd * 0.06, -ht], [wd * 0.24, -ht * 0.52], [wd * 0.5, 0.7]];
  }
  function drawEar(ctx, a, mode, which) {
    const sk = a.bk;
    const E0 = P.ears;
    const far = which === 'far';
    const root = E0[far ? 'far' : 'near'].map(sc);
    const tw = sk.twitch[far ? 1 : 0];
    // (forward and up at +1, laid flat back at -1; the spring's bounce; a twitch back)
    const flat = Math.max(0, -sk.ears);
    const ang = E0.tilt + Math.max(0, sk.ears) * 0.12 - flat * 1.15 + sk.ear * 0.5 - tw * 0.35 - (far ? 0.14 : 0);
    const squash = 1 - flat * 0.22;
    const pts = ring(earShape(E0.kind, sc(E0.w), sc(E0.h) * squash), 3);
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    ctx.translate(...root);
    ctx.rotate(ang);
    poly(ctx, pts);
    if (E0.kind === 'tuft') {
      // (the tuft: a soft little flick off the tip, round-ended)
      const tip = [sc(E0.w) * 0.06, -sc(E0.h) * squash];
      const tp = [tip, add(tip, [sc(0.4), -sc(1.4)]), add(tip, [sc(1.1), -sc(2.6)]), add(tip, [sc(2), -sc(3.4)])];
      QD.tubeInto(ctx, tp, [sc(1.5), sc(1.1), sc(0.7), sc(0.3)]);
    }
    if (mode === 'line') {
      edge(ctx);
      ctx.restore();
      return;
    }
    ctx.fillStyle = colour(a, far ? C.sh : C.base);
    ctx.fill('nonzero');
    poly(ctx, pts.map(([x, y]) => [x * 0.55, y * 0.66 - sc(0.6)]));
    ctx.fillStyle = colour(a, far ? C.deep : C.sh);
    ctx.fill();
    if (E0.kind !== 'round') {
      // (two little tufts of fur in the ear)
      ctx.strokeStyle = colour(a, far ? C.sh : C.lt);
      ctx.lineWidth = Math.max(0.35, sc(0.4));
      ctx.lineCap = 'round';
      for (const dx of [-0.12, 0.08]) {
        ctx.beginPath();
        ctx.moveTo(sc(E0.w) * dx, -sc(0.6));
        ctx.lineTo(sc(E0.w) * (dx + 0.06), -sc(E0.h) * squash * 0.38);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // A smooth closed shape through points, its corners rounded (each side's middle to the next, round its corner).
  const roundedInto = (c2, q) => {
    const n = q.length;
    const mid = (i) => [(q[i % n][0] + q[(i + 1) % n][0]) / 2, (q[i % n][1] + q[(i + 1) % n][1]) / 2];
    c2.moveTo(...mid(n - 1));
    for (let i = 0; i < n; i++) c2.quadraticCurveTo(q[i][0], q[i][1], ...mid(i));
    c2.closePath();
  };
  // The tail: one even tube along the chain, round at its end, a soft shade down its underside; on its end a carved
  // stone spade, a groove down its middle.
  function spadeOf(T) {
    const n = T.length;
    const [x1, y1] = T[n - 1];
    const [x0, y0] = T[n - 2];
    const an = Math.atan2(y1 - y0, x1 - x0);
    const [L0, W0] = P.tail.spade.map(sc);
    const pts = [[0, -W0 * 0.25], [-L0 * 0.42, -W0 * 1.05], [L0 * 0.2, -W0 * 0.92], [L0, 0], [L0 * 0.2, W0 * 0.92], [-L0 * 0.42, W0 * 1.05], [0, W0 * 0.25]];
    return { an, at: [x1, y1], pts: pts.map((p) => add([x1, y1], rot(p, an))), tip: add([x1, y1], rot([L0, 0], an)) };
  }
  function drawTail(ctx, a, mode) {
    const sk = a.bk;
    const T = sk.tail;
    const n = T.length;
    const W = T.map((_, i) => sc(lerp(P.tail.w[0], P.tail.w[1], i / (n - 1))));
    const sp = P.tail.spade ? spadeOf(T) : null;
    const shape = (c2) => {
      tubePath(c2, T, W);
      if (sp) roundedInto(c2, sp.pts);
    };
    ctx.beginPath();
    shape(ctx);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
    ctx.save();
    ctx.beginPath();
    shape(ctx);
    ctx.clip('nonzero');
    tubePath(ctx, T.map(([x, y], i) => [x, y + W[i] * 0.32]), W.map((v) => v * 0.42));
    ctx.fillStyle = colour(a, C.sh);
    ctx.fill('nonzero');
    if (sp) {
      // the spade: lit along its top, its groove down the middle to its point
      const [L0, W0] = P.tail.spade.map(sc);
      ctx.save();
      ctx.translate(...sp.at);
      ctx.rotate(sp.an);
      const g = ctx.createLinearGradient(0, -W0, 0, W0);
      g.addColorStop(0, colour(a, C.lt));
      g.addColorStop(0.5, colour(a, C.base));
      g.addColorStop(1, colour(a, C.sh));
      ctx.fillStyle = g;
      ctx.fillRect(-L0 * 0.4, -W0 * 1.1, L0 * 1.5, W0 * 2.2);
      ctx.strokeStyle = tint(a, C.deep, 0.75);
      ctx.lineWidth = sc(0.4);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-L0 * 0.05, 0);
      ctx.lineTo(L0 * 0.8, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // The folded wings: stone feathers along its back, from its shoulders to over its rump. The far one behind the body,
  // only its top edge showing; the near one over the body, its own soft edge where it lies on it; each lit along its
  // top (the moon over it), deeper toward its lower edge, two rows of coverts and its long flight feathers carved in.
  const wingPts = (W) => [W.root, ...W.top, ...W.low];
  function drawWing(ctx, a, mode, far) {
    const sk = a.bk;
    const W = sk.wings[far ? 'F' : 'N'];
    const q = wingPts(W);
    const shape = (c2) => roundedInto(c2, q);
    ctx.beginPath();
    shape(ctx);
    if (mode === 'line') return edge(ctx);
    if (!far) {
      ctx.save();
      poly(ctx, bodyPtsOf(sk));
      ctx.clip();
      ctx.beginPath();
      shape(ctx);
      ctx.strokeStyle = tint(a, C.ink, 0.9);
      ctx.lineWidth = 1.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const [, y] of q) {
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, colour(a, far ? C.sh : C.lt));
    g.addColorStop(0.45, colour(a, far ? C.deep : C.base));
    g.addColorStop(1, colour(a, far ? C.deep : C.sh));
    ctx.beginPath();
    shape(ctx);
    ctx.fillStyle = g;
    ctx.fill();
    if (far) return;
    ctx.save();
    ctx.beginPath();
    shape(ctx);
    ctx.clip();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // the coverts: rows of short round-ended feathers, each lip a soft cut with light on its edge
    W.cov.forEach(([c0, c1], row) => {
      const N = 5;
      const d = [c1[0] - c0[0], c1[1] - c0[1]];
      const len = Math.hypot(...d) || 1;
      const ux = d[0] / len;
      const uy = d[1] / len;
      const hs = len / N / 2;
      for (let i = 0; i < N; i++) {
        const k = (i + 0.5 + (row ? 0.5 : 0)) / N;
        if (k > 1) continue;
        const m = [c0[0] + d[0] * k, c0[1] + d[1] * k];
        const a0 = [m[0] - ux * hs * 1.1, m[1] - uy * hs * 1.1];
        const a1 = [m[0] + ux * hs * 1.1, m[1] + uy * hs * 1.1];
        // (its lip bulging down, square to the row, and back along it)
        const b = [m[0] + uy * sc(1.3) + ux * sc(0.5), m[1] - ux * sc(1.3) + uy * sc(0.5)];
        for (const [dy, col, al, lw] of [[sc(0.3), C.lt, 0.45, 0.6], [0, C.deep, 0.6, 0.5]]) {
          ctx.beginPath();
          ctx.moveTo(a0[0], a0[1] + dy);
          ctx.quadraticCurveTo(b[0], b[1] + dy, a1[0], a1[1] + dy);
          ctx.strokeStyle = tint(a, col, al);
          ctx.lineWidth = sc(lw);
          ctx.stroke();
        }
      }
    });
    // the long flight feathers' edges, running back to their tips
    for (const L of W.prim) {
      for (const [dy, col, al, lw] of [[sc(0.3), C.lt, 0.35, 0.6], [0, C.deep, 0.6, 0.5]]) {
        ctx.beginPath();
        ctx.moveTo(L[0][0], L[0][1] + dy);
        ctx.quadraticCurveTo(L[1][0], L[1][1] + dy, L[2][0], L[2][1] + dy);
        ctx.strokeStyle = tint(a, col, al);
        ctx.lineWidth = sc(lw);
        ctx.stroke();
      }
    }
    // its leading edge lit
    ctx.beginPath();
    W.top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + sc(0.7)) : ctx.moveTo(x, y + sc(0.7))));
    ctx.strokeStyle = tint(a, ST.hi, 0.5);
    ctx.lineWidth = sc(0.9);
    ctx.stroke();
    ctx.restore();
  }

  // ---------- Effects: claw marks, sparkles, dust, a hiss's puffs, speed lines ----------
  const star = (ctx, x, y, r, an, fill) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rr = i % 2 ? r * 0.32 : r;
      const q = an + (i * Math.PI) / 4;
      ctx.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const puffAt = (ctx, x, y, r, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f3eefa';
    ctx.strokeStyle = '#d6cbe6';
    ctx.lineWidth = Math.max(0.4, r * 0.12);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
  };
  const spot = (sk, what) => {
    if (what === 'mouth') return sk.mouth;
    if (what === 'paws') return lerp2(sk.legs.foreN.P, sk.legs.foreF.P, 0.5);
    if (what === 'feet') return lerp2(sk.legs.hindN.P, sk.legs.foreN.P, 0.5);
    if (what === 'body') return add(sk.pivot, [0, sc(6)]);
    if (what === 'back') return add(sk.pivot, [sc(1), -sc(8)]);
    if (what === 'eyes') return add(sk.hp, [sc(3), -sc(0.5)]);
    if (what === 'horns') return add(sk.hp, [sc(4.5), -sc(2.5)]);
    if (what === 'chest') return add(sk.pivot, [sc(12), -sc(2)]);
    return sk.legs.foreN.P;
  };
  // (its own effects: the moon's light, pale blue and white, soft and round)
  const MOONFX = ['#ffffff', '#d4f0ff', '#94d4ff'];
  const CHIP_FROM = new WeakMap();
  const pebble = (ctx, x, y, r, al) => {
    ctx.globalAlpha = al;
    ctx.fillStyle = C.ink ?? OUTLINE;
    ctx.beginPath();
    ctx.arc(x, y, r + 0.45, 0, TAU);
    ctx.fill();
    ctx.fillStyle = ST.base;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = ST.hi;
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.4, 0, TAU);
    ctx.fill();
  };
  function drawFx(ctx, m, a) {
    const sk = a.bk;
    // (with no move playing it still draws: chips knocked off it land after its flinch is over)
    const mv = a.ctMove?.mv ?? {};
    const t = a.ctMove?.t ?? 0;
    ctx.save();
    // claw marks: three curved scratches where the paw swept, drawn on, then fading
    for (const c0 of mv.claws ?? []) {
      const k = since([c0], t, 0.26);
      if (k < 0) continue;
      const [px, py] = sk.legs.foreN.P;
      const draw = Math.min(1, k / 0.35);
      ctx.globalAlpha = 1 - smoothstep((k - 0.4) / 0.6);
      ctx.strokeStyle = '#ffffff';
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const oy = (i - 1) * sc(2.4);
        ctx.lineWidth = sc(1.1) * (1 - Math.abs(i - 1) * 0.25);
        ctx.beginPath();
        const x0 = px - sc(5);
        const y0 = py - sc(5) + oy;
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + sc(5) * draw, y0 + sc(3.5) * draw - sc(1), x0 + sc(9) * draw, y0 + sc(6) * draw);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ffc8de';
      ctx.globalAlpha *= 0.6;
      for (let i = 0; i < 3; i++) {
        const oy = (i - 1) * sc(2.4) + sc(0.5);
        ctx.lineWidth = sc(0.5);
        ctx.beginPath();
        const x0 = px - sc(5);
        const y0 = py - sc(5) + oy;
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + sc(5) * draw, y0 + sc(3.5) * draw - sc(1), x0 + sc(9) * draw, y0 + sc(6) * draw);
        ctx.stroke();
      }
    }
    // sparkles on a hit
    for (const s0 of mv.spark ?? []) {
      const sp = since([s0], t, 0.22);
      if (sp < 0) continue;
      const [sx, sy] = spot(sk, mv.sparkAt);
      const e = 1 - (1 - sp) ** 3;
      ctx.globalAlpha = 1 - sp;
      star(ctx, sx, sy, H * 0.11 * (0.5 + 0.7 * e), sp * 0.8, '#ffffff');
      star(ctx, sx, sy, H * 0.055 * (0.5 + 0.7 * e), sp * 0.8 + 0.4, '#fff2a8');
      for (let i = 0; i < 4; i++) {
        const q = (i * TAU) / 4 + 0.6;
        star(ctx, sx + Math.cos(q) * H * 0.15 * e, sy + Math.sin(q) * H * 0.15 * e, H * 0.028, q, i % 2 ? '#ffc8de' : '#fff6c8');
      }
    }
    // a hiss: little soft puffs of breath from the mouth
    if (mv.hiss) {
      const [h0, h1] = mv.hiss;
      if (t >= h0 && t <= h1 + 0.2) {
        for (let i = 0; i < 3; i++) {
          const ph = ((t - h0) * 2.4 + i / 3) % 1;
          const [mx, my] = sk.mouth;
          puffAt(ctx, mx + sc(2 + ph * 7), my + sc(-1 + (i - 1) * 1.6) * ph, sc(0.8 + ph * 1.3), (1 - ph) * 0.7 * (t > h1 ? 1 - (t - h1) / 0.2 : 1));
        }
      }
    }
    // dust where it lands or pushes off
    for (const [d0, where] of mv.dust ?? []) {
      const dp = since([d0], t, 0.4);
      if (dp < 0) continue;
      const [gx] = spot(sk, where);
      const e = 1 - (1 - dp) ** 2;
      for (let i = 0; i < 4; i++) {
        const dir = i < 2 ? -1 : 1;
        puffAt(ctx, gx + dir * sc(2 + (i % 2) * 3) * (0.4 + e), -sc(1 + (i % 2)) - e * sc(2.4), sc(1.4 + (i % 2) * 0.6) * (0.6 + 0.6 * e), (1 - dp) * 0.85);
      }
    }
    // the moon's light: a soft star where it flares (back into its eyes; where its horns meet), a ring of motes round it
    for (const [m0, where] of mv.moon ?? []) {
      const k = since([m0], t, 0.32);
      if (k < 0) continue;
      const [sx, sy] = spot(sk, where);
      const e = 1 - (1 - k) ** 3;
      ctx.globalAlpha = 1 - smoothstep((k - 0.3) / 0.7);
      star(ctx, sx, sy, H * 0.12 * (0.45 + 0.7 * e), k * 0.6, MOONFX[1]);
      star(ctx, sx, sy, H * 0.06 * (0.45 + 0.7 * e), k * 0.6 + 0.4, MOONFX[0]);
      for (let i = 0; i < 5; i++) {
        const q = (i * TAU) / 5 + 0.3;
        ctx.fillStyle = MOONFX[i % 3];
        ctx.beginPath();
        ctx.arc(sx + Math.cos(q) * H * 0.17 * e, sy + Math.sin(q) * H * 0.17 * e, H * 0.022 * (1 - k * 0.6), 0, TAU);
        ctx.fill();
      }
    }
    // a wing beat's gust: soft curls rolling out in front of it, each turning over on itself as it goes, fading
    if (mv.gust) {
      for (const g0 of mv.gust) {
        const k = since([g0], t, 0.5);
        if (k < 0) continue;
        const [fx, fy] = sk.legs.foreN.P;
        const cx0 = fx + sc(5);
        const cy0 = fy - sc(9);
        const e = 1 - (1 - k) ** 2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const r = sc(2.2 + i * 0.8) * (0.7 + 0.5 * e);
          const cx = cx0 + sc(3 + i * 2.5) + sc(22) * e;
          const cy = cy0 + sc((i - 1) * 4.2) - sc(1.5) * e;
          const a0 = Math.PI * (0.6 + 0.2 * i) + e * 2.2;
          for (const [col, lw, al] of [[MOONFX[2], 1.5, 0.45], [MOONFX[0], 0.8, 0.9]]) {
            ctx.globalAlpha = al * (1 - smoothstep((k - 0.35) / 0.65));
            ctx.strokeStyle = col;
            ctx.lineWidth = sc(lw) * (1 - 0.4 * k);
            ctx.beginPath();
            ctx.arc(cx, cy, r, a0, a0 + Math.PI * 1.25);
            ctx.stroke();
          }
        }
      }
    }
    // little round stone chips knocked off it: out and up, dropping onto the stone at its feet (the ground is y 0).
    // Knocked off where it was the moment they broke away, then on their own clock: never carried along by the body,
    // and a blow while some are still flying lets those land before any more break off.
    const now = a.now ?? a.t ?? 0;
    for (const [c0, where] of mv.chips ?? []) {
      const k = since([c0], t, 0.5);
      const fly = CHIP_FROM.get(m);
      if (k >= 0 && k < 0.2 && (!fly || now - fly.start > 0.5)) CHIP_FROM.set(m, { start: now - k * 0.5, at: spot(sk, where) });
    }
    const fly = CHIP_FROM.get(m);
    const kc = fly ? (now - fly.start) / 0.5 : -1;
    if (kc >= 0 && kc <= 1) {
      const [px, py] = fly.at;
      for (let i = 0; i < 3; i++) {
        // (eased out, so each settles softly on the stone instead of stopping dead)
        const k1 = 1 - (1 - Math.min(1, kc / 0.75)) ** 2;
        const gx = px + sc([-12, 9, 16][i]) * k1;
        const gy = py + (-sc(0.7) - py) * k1 * k1 - sc([6, 8, 5][i]) * 4 * k1 * (1 - k1);
        pebble(ctx, gx, gy, sc([0.85, 0.7, 0.6][i]), 1 - smoothstep((kc - 0.7) / 0.3));
      }
    }
    // speed lines on a dash
    if (mv.lines && t >= mv.lines[0] && t <= mv.lines[1]) {
      const k = (t - mv.lines[0]) / (mv.lines[1] - mv.lines[0]);
      ctx.globalAlpha = 0.7 * (1 - k);
      ctx.strokeStyle = '#ffffff';
      ctx.lineCap = 'round';
      ctx.lineWidth = sc(0.9);
      for (let i = 0; i < 3; i++) {
        const y = sk.pivot[1] + sc((i - 1) * 4);
        ctx.beginPath();
        ctx.moveTo(sk.pivot[0] - sc(14) - sc(6) * k, y);
        ctx.lineTo(sk.pivot[0] - sc(24) - sc(10) * k, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st) {
    if (m.act && CAT_MOVES[m.act.name]) {
      const mv = CAT_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lengthOf(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    if (a.ph.antic > 0 || a.ph.since >= 0) {
      if (!st.ctAtk) {
        const pool = m.def.moves ?? POOL;
        st.ctN = (st.ctN ?? m.uid) + 1;
        st.ctPick = m.move ?? pool[st.ctN % pool.length];
      }
      st.ctAtk = true;
      const mv = CAT_MOVES[st.ctPick];
      if (mv) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    } else st.ctAtk = false;
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lengthOf(CAT_MOVES.hurt)) return [CAT_MOVES.hurt, a.hurtAgo, 1];
    const br = a.now - (m.braceAt ?? -9);
    if (m.hp > 0 && m.braceUntil > a.now - 0.2 && br >= 0 && br < lengthOf(CAT_MOVES.brace)) return [CAT_MOVES.brace, br, 1];
    const gl = a.now - (m.gloatAt ?? -9);
    if (m.hp > 0 && gl >= 0 && gl < lengthOf(CAT_MOVES.stretch)) return [CAT_MOVES.stretch, gl, 1];
    return [null, 0, 0];
  }
  const live = (name, draw) => ({ name, draw });
  // (a painted head: its parts from head.js, in the head's frame)
  const headBit = (which) => (ctx, a, mode) => {
    const sk = a.bk;
    ctx.save();
    ctx.translate(sk.hp[0], sk.hp[1]);
    ctx.rotate(sk.ha);
    // (its ears: pricked forward or laid back from where they rest (S.ears 0.15), each twitching on its own beat)
    const perk = (sk.ears - 0.15) * (sk.ears > 0.15 ? 0.3 : 0.8);
    drawHeadPart(ctx, which, mode, { yaw: a.gkYaw ?? FACE_YAW, face: a.gkFace ?? 'idle', lid: a.gkLid ?? 0, flash: Math.min(0.85, (a.flash ?? 0) * 6), ear: sk.ear, perk, tw: a.gkLife?.tw ?? a.ctTwitch ?? [0, 0], look: a.gkLook });
    ctx.restore();
  };
  // (for the turn check, tests/turns.test.js: where each live-drawn part is and how wide, as a painted piece would tell
  // it. Its legs, tail and head are drawn as they're seen from each side, never squeezed (kx 1); its body and its
  // folded wings really are narrower seen from the front, and say by how much.)
  const mark = (ctx, key, x, y, kx = 1) => {
    if (!PIECE_LOG.on || typeof ctx.getTransform !== 'function') return;
    const T = ctx.getTransform();
    PIECE_LOG.list.push({ pc: { key, box: [x - 1, y - 1, x + 1, y + 1] }, m: { a: T.a * kx, b: T.b * kx, c: T.c, d: T.d, e: T.a * x * (1 - kx) + T.e, f: T.b * x * (1 - kx) + T.f }, a: 0 });
  };
  const wideOf = (q) => Math.max(...q.map((p) => p[0])) - Math.min(...q.map((p) => p[0]));
  const WING_W = wideOf([P.wing.root, ...P.wing.top, ...P.wing.low]) * s;
  const marked = (draw, by) => (ctx, a, mode) => {
    draw(ctx, a, mode);
    if (mode === 'fill') by(ctx, a);
  };
  const legLive = (k) => marked((ctx, a, mode) => drawLeg(ctx, a, mode, k), (ctx, a) => mark(ctx, `gk:${k.slice(0, 4)}:${k.slice(4)}`, ...a.bk.legs[k].P));
  const wingLive = (far) => marked((ctx, a, mode) => drawWing(ctx, a, mode, far), (ctx, a) => {
    const W = a.bk.wings[far ? 'F' : 'N'];
    mark(ctx, `gk:wing:${far ? 'F' : 'N'}`, ...W.root, Math.max(0.05, wideOf(wingPts(W)) / WING_W));
  });
  const seq = P.painted ? [
    live('hindF', legLive('hindF')),
    live('foreF', legLive('foreF')),
    live('wingF', wingLive(true)),
    live('tail', marked(drawTail, (ctx, a) => mark(ctx, 'gk:tail', ...a.bk.tail[0]))),
    live('body', marked(drawBody, (ctx, a) => mark(ctx, 'gk:body', ...a.bk.pivot, a.bk.kW))),
    live('hindN', legLive('hindN')),
    live('foreF2', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreF', true)),
    live('foreN', legLive('foreN')),
    live('neck', marked(drawNeck, (ctx, a) => mark(ctx, 'gk:neck', ...a.bk.nb))),
    live('wingN', wingLive(false)),
    live('headB', marked(headBit('back'), (ctx, a) => mark(ctx, 'gk:head', ...a.bk.hp))),
    live('head', headBit('skull')),
    live('headF', headBit('front')),
    live('face', headBit('face')),
  ] : [
    live('hindF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'hindF')),
    live('foreF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreF')),
    live('tail', drawTail),
    live('body', drawBody),
    live('hindN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'hindN')),
    live('foreN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreN')),
    live('neck', drawNeck),
    live('earF', (ctx, a, mode) => drawEar(ctx, a, mode, 'far')),
    live('head', drawHead),
    live('earN', (ctx, a, mode) => drawEar(ctx, a, mode, 'near')),
  ];
  // (bare joints for the checks and the studio: its body's middle, its near and far hind paws)
  const joints = [
    { name: 'torso', parent: null, at: (S, a) => a.bk?.pivot ?? [0, 0], rot: (S, a) => (((a.bk?.aL ?? 0) + (a.bk?.aT ?? 0)) / 2) * (a.bk?.cY ?? 1), pivot: [0, 0] },
    { name: 'footN', parent: null, at: (S, a) => a.bk?.legs.hindN.P ?? [0, 0], rot: (S, a) => (a.bk?.legs.hindN.rot ?? 0) * (a.bk?.cY ?? 1), pivot: [0, 0] },
    { name: 'footF', parent: null, at: (S, a) => a.bk?.legs.hindF.P ?? [0, 0], rot: (S, a) => (a.bk?.legs.hindF.rot ?? 0) * (a.bk?.cY ?? 1), pivot: [0, 0] },
  ];
  // (shown/noLines: the part check (tools/partcheck.html) draws parts alone, hides them, or leaves the lines out)
  const parts = [...joints, ...seq.map((p) => ({ name: p.name, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => shown(p.name) && !noLines() && p.draw(ctx, a, 'line') })), ...seq.map((p) => ({ name: `${p.name}~b`, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => shown(p.name) && p.draw(ctx, a, 'fill') }))];
  const rig = makeRig({
    w: Math.ceil(bodyLen * 2.4 + sc(34)),
    h: Math.ceil(H * 1.4),
    soft: true,
    stride,
    recover: 1.4,
    springs: Object.fromEntries(CH.map((c) => [c, c === 'jaw' ? [400, 30] : c === 'flick' ? [80, 14] : c === 'neck' || c === 'head' || c === 'ears' ? [170, 23] : [170, 21]])),
    walkStiff: { x: [400, 36], lift: [900, 60], pitch: [400, 38], neck: [260, 28], head: [260, 28] },
    fast: CH.filter((c) => !['neck', 'head', 'ears', 'tailUp', 'tailRaise', 'tailDrop', 'tailCurl', 'flick'].includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.ctActive),
    kick: { pitch: -40, head: 50 },
    turnKick: { pitch: 6 },
    // (turning round through a front view, rig.js `turn`; its pose answers a.turnF below, its parts in skeleton())
    turn: 0.55,
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      // Its prowl's phase from the ground walked (never the clock), so its paws stay put on the stone; a rig drawn
      // scaled tells its gait so (a.gaitScale).
      // (only as time passes: the same moment drawn again, as the part check does, comes out the same)
      const dt = a.dt > 0 ? a.dt : 0;
      const odo = (m.odo ?? 0) / (a.gaitScale ?? 1);
      // (which way it goes along the way it's drawn facing: +1 forward, -1 back, as in a turn's first half before the
      // mirror swaps; its planted paws go back under it by exactly that ground (skeleton). At the swap, forward swaps
      // too: the eased way flips with it, so a paw in the air keeps heading for the same spot on the stone.)
      const sxT = a.turnSx ?? 1;
      if (st.gkPsx !== undefined && st.gkPsx !== sxT) st.gkDirS = -(st.gkDirS ?? 1);
      st.gkPsx = sxT;
      if (dt > 0) {
        // (a jump paid out far faster than any walk, as when it's set somewhere new: its paws back in their prowl's own
        // order, skeleton(), rather than dragged by ground it never walked)
        const raw = Math.abs(odo - (st.ctOdo ?? odo));
        if (raw > GAIT.cycle * 0.12) st.gkSnap = true;
        // (held still in its walk, as the game holds it while its drawing turns round (world/mobs.js turnAndEase): a
        // paw in the air finishes its step by time, and after a moment it stands, stepping its paws back under it)
        st.gkStillT = raw > 1e-4 ? 0 : (st.gkStillT ?? 0) + dt;
        const goTo = st.gkStillT > 0.05 ? 0 : 1;
        st.gkGo = (st.gkGo ?? 1) + (goTo - (st.gkGo ?? 1)) * Math.min(1, dt * (goTo > (st.gkGo ?? 1) ? 30 : 12));
        if (raw > 1e-4) st.gkCad = Math.max(0.8, (st.ctV ?? 0) / GAIT.cycle);
        const d = Math.min(GAIT.cycle * 0.5, raw);
        const dxw = m.x - (st.gkPx ?? m.x);
        if (Math.abs(dxw) > 1e-4) st.gkDir = Math.sign(dxw) * sxT;
        st.gkDirS = clamp((st.gkDirS ?? 1) + ((st.gkDir ?? 1) - (st.gkDirS ?? 1)) * Math.min(1, dt * 14), -1, 1);
        st.gkStep = (st.gkStep ?? 0) + d * (st.gkDir ?? 1);
        // (facing us, shorter quicker steps: the same ground covered)
        const du = d / (GAIT.cycle * lerp(1, 0.55, clamp(a.turnF ?? 0, 0, 1)));
        st.ctU = ((st.ctU ?? 0) + du) % 1;
        st.gkDu = (st.gkDu ?? 0) + du;
        st.ctV = (st.ctV ?? 0) + (Math.min(400, d / dt) - (st.ctV ?? 0)) * Math.min(1, dt * 5);
      }
      st.ctOdo = odo;
      st.gkPx = m.x;
      const v = st.ctV ?? 0;
      // (the moment its drawing changes sides, facing us, its near and far legs change places: each takes the
      // other's step, so nothing jumps)
      if (st.ctSx !== undefined && st.ctSx !== a.turnSx) st.ctU = ((st.ctU ?? 0) + 0.5) % 1;
      st.ctSx = a.turnSx;
      a.gait = { run: 0, v, walkSpeed: (m.def?.speed ?? 0) / (a.gaitScale ?? 1), k: 1, cadence: v / GAIT.cycle };
      // Standing about: on watch, its head up; breathing, a slow look round now and then (held, then turning), its
      // wings settling with each breath, the tail swaying slowly, its spade flicking.
      const breath = Math.sin(t * 1.4);
      const rnd = (n) => {
        const q = Math.sin(n * 12.9898 + (m.uid % 97) * 78.233) * 43758.5453;
        return q - Math.floor(q);
      };
      const blk = Math.floor(t / 5);
      const turn = smoothstep(((t / 5) % 1) / 0.2);
      const look = lerp(rnd(blk - 1), rnd(blk), turn) * 2 - 1;
      a.ctTwitch = [hold(t % 4.7, 2, 2.05, 2.1, 2.3), hold(t % 6.3, 3.1, 3.15, 3.2, 3.4)];
      const idle = {
        x: 0, lift: breath * 0.15, hop: 0, pitch: 0, arch: breath * 0.8, hipLift: 0, crouch: 0, sit: 0, lie: 0, loaf: 0, groom: 0, reach: 0, fly: 0,
        neck: -10 + look * 4, head: 5 + look * 3 + breath * 0.4, jaw: 0, ears: 0.15, tailUp: 0, tailRaise: 0, tailDrop: 0, tailCurl: 0, puff: 0, flick: 0.6 * hold(t % 7.5, 2, 2.3, 3.4, 3.8), fpX: 0, fpY: 0,
        wing: 0.04 * (breath * 0.5 + 0.5),
      };
      // prowling: its shoulders and head low, the head level and still, the tail trailing low
      const walk = { ...idle, x: 0.3, pitch: 2, crouch: 0.12, neck: 8, head: -3, ears: 0.1, tailUp: -4, arch: 0, flick: 0, wing: 0 };
      const [mv, mt, anticW] = moveNow(m, a, st);
      // ---------- Its life (the player, 2026-12-12: "make the monsters have more life they feel lifeless now") ----------
      // A young sentinel of the Twilight Ruins' roofs: still and watchful, never fidgety; each part on its own beat.
      // a.gkLife carries what the drawing reads straight (skeleton(), under()): where its eyes look, its head turned
      // toward us (glance), its wings' shiver, a squint, the stillness of its statue moment, a face, its ears' twitches.
      const calm = (m.aggroUntil ?? 0) <= (a.now ?? 0) && m.hp > 0;
      // (its idle moments only standing about: not walking, not in a move, not while it turns round)
      const iw = (1 - a.walkW) * (mv ? 0 : 1) * (calm ? 1 : 0) * (1 - smoothstep(clamp(a.turnF ?? 0, 0, 1) / 0.25));
      const ww = a.walkW * (mv ? 0 : 1);
      const L = { look: [0, 0], glance: 0, shiver: 0, squint: 0, still: 0, want: null, tw: [...a.ctTwitch] };
      // (standing about: its weight shifting slowly between its fore and hind paws, its body only (skeleton: the
      // pivot), so its planted paws never move; the spade's curl breathing)
      L.sway = Math.sin(t * 0.41) * 0.45 * (1 - a.walkW);
      idle.tailCurl += Math.sin(t * 0.55 + 1) * 5;
      // Its own moments, one each 8.5 s (2.2 s in), in a shuffled round of four, never the same twice running:
      //   0 keeps watch: its head up high, gazing out over the roofs, ears pricked; then a long look at you over its
      //     shoulder; back to the dusk
      //   1 rouses its stone wings: a hunch, the folded wings lifted and shivered (quick shakes dying away, its eyes
      //     screwed up), snapped tight past where they rest, the spade flicking
      //   2 hears something behind it: the near ear flicks back first, its eyes go, then its head comes round after
      //     them; a held stare, the tail lashes once; a breath out as it lets it go
      //   3 goes still as its statue: settled low, its breath held, the moonlight in its eyes going out to stone
      //     (lids down, then the stone eyes: the swap rule); a moment; the light back, and a slow breath out
      const { act, ta } = gkActAt(t, m.uid);
      const H_ = (p, q, r, v) => hold(ta, p, q, r, v) * iw;
      if (act === 0) {
        const up = H_(0, 0.5, 2.4, 3);
        const out = H_(0.3, 0.6, 1.3, 1.6);
        const you = H_(1.4, 1.75, 2.3, 2.75);
        // (sat back on its haunches, drawn up tall like the statue on the cornice, its chin up: a sentinel looking out)
        Object.assign(idle, { sit: idle.sit + 0.42 * up, neck: idle.neck - 10 * up, head: idle.head - 8 * up, ears: idle.ears + 0.55 * up });
        L.look = [0.26 * out - 0.06 * you, -0.05 * up];
        L.glance = you;
      } else if (act === 1) {
        const hunch = H_(0, 0.3, 0.6, 0.9);
        const rise = H_(0.1, 0.4, 0.9, 1.2);
        const tight = H_(1, 1.15, 1.3, 1.65);
        Object.assign(idle, { crouch: idle.crouch + 0.18 * hunch, ears: idle.ears - 0.35 * hunch, wing: idle.wing + 0.42 * rise - 0.12 * tight, flick: idle.flick + 0.9 * H_(1.2, 1.3, 1.5, 1.85) });
        L.shiver = H_(0.35, 0.45, 0.8, 1.05);
        L.squint = 0.6 * H_(0.35, 0.45, 0.85, 1);
      } else if (act === 2) {
        const hear = H_(0.15, 0.35, 1.5, 2.1);
        const sigh = H_(1.8, 2.05, 2.15, 2.6);
        L.tw[0] = Math.max(L.tw[0], H_(0, 0.06, 0.16, 0.3));
        L.look = [-0.32 * H_(0.12, 0.22, 1.5, 1.8), -0.03 * hear];
        L.glance = 0.55 * H_(0.25, 0.5, 1.4, 1.9);
        Object.assign(idle, { neck: idle.neck - 8 * hear, head: idle.head - 3 * hear, ears: idle.ears + 0.45 * hear, tailRaise: idle.tailRaise + 0.2 * hear, flick: idle.flick + H_(1.4, 1.5, 1.7, 2), lift: idle.lift - 0.35 * sigh, arch: idle.arch - 1.2 * sigh });
      } else {
        const still = H_(0, 0.4, 2.2, 3);
        const sigh = H_(2.2, 2.5, 2.6, 3.1);
        L.still = still;
        if (ta > 0.5 && ta < 2.1 && iw > 0.5) L.want = 'statue';
        Object.assign(idle, {
          crouch: idle.crouch + 0.08 * still, neck: idle.neck - 4 * still, ears: idle.ears + 0.2 * still, flick: idle.flick * (1 - still),
          lift: idle.lift * (1 - still) - 0.3 * sigh, arch: idle.arch * (1 - still) - 1 * sigh, wing: idle.wing * (1 - still),
        });
      }
      // Walking: its head steady on purpose, a sentinel's level gaze; now and then (most turns of ~6 s) a glance round
      // at you, ears pricking with it.
      const GS = 6.3;
      const gsl = Math.floor((t + 2) / GS);
      const gl = rnd(gsl * 7.3 + 3) < 0.7 ? hold(t + 2 - gsl * GS, 0, 0.3, 0.9, 1.35) * ww : 0;
      L.glance = Math.max(L.glance, 0.6 * gl);
      L.look = [L.look[0] - 0.06 * gl, L.look[1]];
      walk.ears += 0.3 * gl;
      // Turning round: a blink as it starts (its head leads), its eyes going first toward the way it'll face, ears up;
      // the tail swinging after it and flicking as it settles; its wings eased out a touch. (Its idle moments fade out
      // as it turns: a wing roused high, seen head-on, reads as a dark flap on its chest.)
      const fT = clamp(a.turnF ?? 0, 0, 1);
      if (dt > 0) {
        if (fT > 0 && !(st.gkTf > 0)) {
          st.bkNext = a.now ?? a.t;
          st.gkTh = 1;
        }
        if (st.gkTh === 1 && st.gkTsx !== undefined && st.gkTsx !== sxT) st.gkTh = 2;
        if (fT === 0 && st.gkTh) {
          if (st.gkTh === 2) st.gkTend = a.now ?? a.t;
          st.gkTh = 0;
        }
        st.gkTf = fT;
        st.gkTsx = sxT;
      }
      L.look = [L.look[0] + (st.gkTh === 1 ? -0.3 * smoothstep(fT / 0.3) : st.gkTh === 2 ? 0.15 * fT : 0), L.look[1]];
      const after = (a.now ?? a.t) - (st.gkTend ?? -9);
      a.gkLife = L;
      const base = {};
      for (const c of CH) base[c] = (idle[c] ?? 0) * (1 - a.walkW) + (walk[c] ?? 0) * a.walkW;
      base.flick += 0.8 * hold(after, 0, 0.12, 0.3, 0.65);
      base.x /= H;
      base.hop /= H;
      const out = mv ? poseAt(mv, mt, anticW, base) : { ...base };
      // (a forepaw scraping the stone as it winds up: drawn back along it and set down, [how far, how many a second])
      if (mv?.scrape && mt < 0) {
        const [amp, hz] = mv.scrape;
        const sc0 = Math.sin(TAU * hz * mt);
        out.fpX -= amp * Math.max(0, sc0) * anticW;
        out.fpY += amp * 0.4 * Math.max(0, sc0) * anticW;
      }
      const wrap = { tailUp: 0, tailRaise: 0, tailDrop: 1, tailCurl: -78 };
      if (m.pose === 'sit') Object.assign(out, { sit: 1, neck: -24, head: 24, ears: 0.25, ...wrap });
      else if (m.pose === 'groom') Object.assign(out, { sit: 1, neck: -6, head: 30 + Math.sin(t * 9) * 5, ears: 0.1, ...wrap, groom: 1, jaw: 0.15 + 0.15 * Math.sin(t * 9) });
      else if (m.pose === 'loaf') Object.assign(out, { loaf: 1, neck: 4, head: 6, ears: 0.2, ...wrap });
      else if (m.pose === 'lie') Object.assign(out, { lie: 1, neck: -2, head: 4, ears: 0.25, tailUp: 0, tailRaise: 0, tailDrop: 0.85, tailCurl: -30 });
      // Turning round: brought square to us by a.turnF (level, its head up and straight on), its paws stepping on
      // till the middle of the turn, then planted for the pivot (turnkit.js).
      frontPose(out, a, { pitch: 0, arch: 0, hipLift: 0, crouch: 0, neck: -12, head: 4, tailUp: 0, tailRaise: 0.3, ears: 0.65, wing: 0.16 });
      if (m.hp <= 0) Object.assign(out, { lie: 1, neck: 14, head: 18, ears: -1, tailUp: 0, tailDrop: 1, tailCurl: -20, jaw: 0.2 });
      st.ctActive = Boolean(mv);
      a.ctMove = mv ? { mv, t: mt } : null;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = out.x * H;
      res.hop = out.hop * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a);
      // its face: the mood's face, blinking (the lids close, then the shut drawing swaps in: bossart/face.js); its head
      // turned toward us a little, all the way as it turns round (the studio may set both)
      const st = a.mo.rig;
      if (a.gkFace == null) {
        const lv = a.gkLife ?? {};
        // (a move of its own says its faces: the stone stare as it winds up its pounce, say)
        let mvFace = null;
        for (const [ft0, nm] of a.ctMove?.mv.face ?? []) if (a.ctMove.t >= ft0) mvFace = nm;
        const want = m.faceTest ?? (m.hp <= 0 ? 'dead' : (a.hurtAgo ?? 9) < 0.45 ? 'hurt' : mvFace ?? (a.ph?.atk ? 'snarl' : (m.aggroUntil ?? 0) > (a.now ?? 0) ? 'glare' : lv.want ?? 'idle'));
        const blink = !m.faceTest && ['idle', 'glare', 'alert'].includes(want) ? blinker(st, a) : 0;
        const fc = faceSwitch(st, want, a.dt ?? 0, FACE_TABLE, { blink, blinkFace: 'blink' });
        a.gkFace = fc.name;
        // (its eyes screwed up as it shakes its wings)
        a.gkLid = FACE_TABLE[fc.name]?.closed ? fc.lid : Math.max(fc.lid, (lv.squint ?? 0) * 0.75);
        if (!m.faceTest) a.gkLook = lv.look;
      }
      // (its head turned round toward us as it glances at you or toward a sound)
      if (a.gkYaw == null) a.gkYaw = FACE_YAW * (1 - a.bk.f) * (1 - 0.5 * clamp(a.gkLife?.glance ?? 0, 0, 1));
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, m, a),
  });
  // (a still for the Monster Book: the body and the head at rest, plain)
  const still = () => ({ w: Math.ceil(bodyLen * 2.4 + sc(34)), h: Math.ceil(H * 1.4), res: 3, shapes: [E(bodyLen * 1.2, H * 1.4 - hb, bodyLen * 0.5, sc(7.5), C.base), E(bodyLen * 1.2 + sc(14), H * 1.4 - hb - sc(15), sc(P.head.skull[2]), sc(P.head.skull[3]), C.base)] });
  return { rig, still, stride, speed: walkSpeed, H, w: Math.round(bodyLen * 1.4), h: Math.round(H * 1.1), moves: P.moves };
}

export const CAT_ARTS = {};
export const CAT_DEFS = {};
for (const kind of CAT_KINDS) {
  const r = catRig(kind);
  CAT_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  CAT_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves };
}
