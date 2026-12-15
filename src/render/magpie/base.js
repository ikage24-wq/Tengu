// Magpie Keykeeper's base: a copy of the songbird base (render/mobs/blankbird.js), made 2026-12-15 by tools/studio/new-monster.mjs.
// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never
// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.
// The bird base (2026-11-23, the player: "next base animals"): a blank chibi bird made for a bird
// from the start, nothing carried over from another base; only the engine is shared (rig.js's
// springs, and blankquad.js's leg joints, drawn so a leg never shows on the body it comes out of).
// Drawn live like the other blank bases: one smooth shape over its bones, outlined only on its outer
// edge.
//
// The body, side on, facing right:
//   body    a round egg, the breast full in front, the back sloping to the tail; it tips (`pitch`),
//           crouches, settles down over its feet to perch (`sit`), fluffs its feathers (`fluff`)
//   head    big and round on a short neck held steady as the body moves, reaching forward to peck
//           (`reach`); each its own beak: a songbird's little cone, a duck's flat bill, an owl's small
//           hook in a pale facial disc; the beak opens (`beak`); a soft line where the eyes go
//   wings   folded along its sides (the near one on top, its edge soft where it lies over the body,
//           melting in at the shoulder), opening out and up (`wingN`, `wingF`), flapping (`flap`:
//           raised over the back, toward us, down under the belly; the hand lagging, then folding)
//   legs    two, a bird's: the thigh inside the body, the drumstick back down to the ankle, the
//           thin shank down to the toes (three forward, one back; webbed for a duck; big talons for
//           an owl); hopping with both feet, waddling, or walking
//   tail    a fan of feathers from the rump, tipping up (`tailUp`), flicking on a spring, spreading
//           (`spread`)
//   flight  moving fast it takes off: up off the ground, the feet tucked back, the wings beating
//           (each bird its own beat), the tail spread; landing again as it slows
// Presets: a songbird (hops; quick wingbeats), a duck (a boat of a body, a flat bill, webbed feet,
// waddles), an owl (a round barrel, a facial disc, feathered legs, big talons, walks with a roll,
// tilts its head).
// Moves (BIRD_MOVES): peck (two quick jabs), wing slap, swoop (up and down on its target, feet
// first), call (chirp, quack or hoot), jump, dash, dodge, hurt, knockdown; a happy flutter when
// pleased. Poses (m.pose): perch (settled down, fluffed), sleep (head tucked), hover.

import { ribbon } from '../bossart/kit.js';
import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { T, SIZE, FK, KEYS, KK, SHUT, drawHeadArt, drawKey, drawCoin } from './head.js';
import { sprite } from '../pixel.js';
import { legDefs as legDefsOf, placeLeg, legDrawer } from '../mobs/blankquad.js';

const D2R = Math.PI / 180;
const C = { lt: T.F.lt, base: T.F.base, sh: T.F.sh, deep: T.F.deep, leg: '#eda550', legFar: '#b87440' };
const smoothstep = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
const lerp = (a, b, u) => a + (b - a) * u;
const rot = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const wrap = (x) => ((x % 1) + 1) % 1;
const hexRgb = (c) => {
  const n = parseInt(c.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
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

// ---------- The birds (units: game px at scale 1, about the middle of the body; x forward, y down) ----------
// body: its outline round from the top of the breast, over the back to the tail's root, under the
// belly and up the breast.
// wing: its root on the shoulder; folded and raised poses of its arm (shoulder to wrist) and hand
// (wrist to tip): [arm angle, arm length, hand angle (from the arm), hand length] in degrees and units;
// width at the shoulder, the wrist; how many feathers on its trailing edge.
const SONGBIRD = {
  name: 'Songbird',
  // (its own: a magpie's, the chest carried high, a big head close on a short neck, a very long tail)
  scale: SIZE,
  gait: 'strut',
  body: [[9, -3.6], [7, -7.4], [2, -9], [-3.6, -8.2], [-8.2, -5.8], [-10.8, -2.6], [-10.4, 0.8], [-7.8, 4.2], [-3.4, 6.6], [2, 7.2], [7, 5.4], [9.8, 1.2]],
  breast: [6, 2.6, 4.6],
  neck: { base: [5.2, -6], len: 5, ang: -74 },
  head: { r: 9.4, rx: 9.4 },
  beak: { kind: 'cone', at: [7.4, 2.8], len: 6.4, h: 3.4 },
  wing: { root: [1.4, -3.8], far: [-1.4, -1.2], fold: [-206, 5.6, 12, 8.6], up: [-104, 5.8, 4, 10], w: [6, 6.8, 2.8], feathers: 4 },
  leg: { top: [-0.2, 3.4], bones: [[2.2, 3.2], [-1.8, 3.6], [0.7, 4.4]], w: [5.4, 3.4, 2.2, 2] },
  far: [-2.6, -0.5],
  foot: { kind: 'toes', toe: 3.4, up: 0.8 },
  tail: { root: [-8.6, -2.8], ang: 201, len: 22, w: 4.2, n: 4, spread: 15 },
  flap: 4.4,
  flyH: 16,
  flyPitch: -6,
  moves: ['peck', 'clonk', 'snatch'],
  call: 'chirp',
};
export const BIRD_PRESETS = { songbird: SONGBIRD };
export const BIRD_KINDS = ['songbird'];

// ---------- The bird moves (units: x, hop in body heights; lift in px; angles in degrees) ----------
// pitch: + nose down; reach: the neck reaching forward (0..1); beak: open (0..1); wingN/wingF: the
// wings opened up (0 folded .. 1 raised); flap: beating them; tailUp: + up; spread: the tail fanned.
// Its own besides: grab (0 the keys on their ribbon .. 1 their ring in its beak), swing (the keys' turn round their ring,
// degrees, - forward and up), coin (a coin in its beak), crown (the ring on its head: up, units), tilt (degrees),
// slide (forward over its eye, units). Times below 0 are the wind-up: the blow lands at 0. face: [from, which].
export const BIRD_MOVES = {
  // Peck: rears back with its chest out, then two quick stabs, and a look as if you'd been told.
  peck: {
    anticT: 0.6,
    keys: [
      [-0.36, { x: -0.06, pitch: -13, reach: -0.3, head: -8, crouch: 0.3, fluff: 0.7, tailUp: -6, wingN: 0.16, wingF: 0.16 }, 'io'],
      [-0.08, { x: -0.1, pitch: -17, reach: -0.35, head: -8, crouch: 0.42, fluff: 0.8, tailUp: -8, wingN: 0.2, wingF: 0.2 }, 'io'],
      [0, { x: 0.22, pitch: 15, reach: 1, head: 8, beak: 0.3, tailUp: 24, wingN: 0.1, wingF: 0.1 }, 'in'],
      [0.08, { x: 0.15, pitch: 5, reach: 0.3, head: 2, tailUp: 12 }, 'out'],
      [0.17, { x: 0.25, pitch: 17, reach: 1, head: 9, beak: 0.3, tailUp: 27 }, 'in'],
      [0.34, { x: 0.15, pitch: 0, reach: 0.1, head: 0, tailUp: 8 }, 'io'],
      [0.52, { x: 0.05, pitch: -7, head: -4, fluff: 0.6, tailUp: 4 }, 'io'],
      [0.7, { x: 0.02, pitch: -6, head: -3, fluff: 0.5, tailUp: 2 }, 'io'],
      [0.95, {}, 'io'],
    ],
    face: [[-0.6, 'set'], [0.42, 'proud'], [0.84, 'calm']],
    spark: [0, 0.17],
    sparkAt: 'beak',
  },
  // Key Clonk: takes the ring of keys in its beak, swings them up over its head, and brings the whole bunch over on your head.
  clonk: {
    anticT: 0.6,
    keys: [
      [-0.44, { pitch: 8, head: 24, reach: -0.1, beak: 0.5, crouch: 0.2 }, 'io'],
      [-0.34, { pitch: 4, head: 14, beak: 0.12, grab: 1, crouch: 0.2 }, 'io'],
      [-0.06, { x: -0.1, pitch: -15, head: -12, beak: 0.12, grab: 1, swing: -186, crouch: 0.35, tailUp: -8, wingN: 0.34, wingF: 0.3 }, 'io'],
      [0.02, { x: 0.16, hop: 0.05, pitch: 13, head: 10, beak: 0.12, grab: 1, swing: -74, tailUp: 22, wingN: 0.5, wingF: 0.42 }, 'in'],
      [0.12, { x: 0.17, pitch: 10, head: 8, beak: 0.12, grab: 1, swing: -38, tailUp: 14, wingN: 0.3, wingF: 0.25 }, 'out'],
      [0.36, { x: 0.1, pitch: -2, head: 0, beak: 0.12, grab: 1, swing: 14, tailUp: 4, wingN: 0.05, wingF: 0.05 }, 'io'],
      [0.5, { x: 0.06, pitch: 3, head: 12, beak: 0.2, grab: 1, swing: -4 }, 'io'],
      [0.64, { x: 0.03, pitch: -4, head: 0, grab: 0, fluff: 0.5 }, 'io'],
      [0.95, {}, 'io'],
    ],
    face: [[-0.6, 'down'], [-0.3, 'set'], [0.2, 'calm'], [0.62, 'proud'], [0.86, 'calm']],
    spark: [0.02],
    sparkAt: 'keys',
    trail: [-0.05, 0.14],
  },
  // Snatch: up on its wings, feet first at you, and back with something of yours that shines.
  snatch: {
    anticT: 0.6,
    keys: [
      [-0.42, { crouch: 0.75, pitch: 7, head: -4, wingN: 0.25, wingF: 0.25, tailUp: 8 }, 'io'],
      [-0.2, { x: -0.04, hop: 0.46, pitch: -8, wingN: 1, wingF: 1, flap: 1, spread: 0.9, tailUp: 4, talon: 0.3 }, 'out'],
      [-0.08, { x: 0, hop: 0.5, pitch: -12, wingN: 1, wingF: 1, flap: 1, spread: 1, talon: 0.7 }, 'io'],
      [0, { x: 0.3, hop: 0.2, pitch: -14, wingN: 1, wingF: 0.9, flap: 0.3, spread: 1, talon: 1, tailUp: 12 }, 'in'],
      [0.12, { x: 0.24, hop: 0.26, pitch: -8, wingN: 1, wingF: 1, flap: 1, spread: 0.9, talon: 0.5 }, 'out'],
      [0.32, { x: 0.08, hop: 0.02, pitch: 2, wingN: 0.5, wingF: 0.5, flap: 0.3, spread: 0.4, coin: 0 }, 'in'],
      [0.4, { x: 0.06, crouch: 0.45, pitch: 3, wingN: 0.15, wingF: 0.15, coin: 1, beak: 0.16 }, 'out'],
      [0.54, { x: 0.05, pitch: -8, head: -5, fluff: 0.5, coin: 1, beak: 0.16, tailUp: 6 }, 'io'],
      [0.84, { x: 0.03, pitch: -8, head: -5, fluff: 0.6, coin: 1, beak: 0.16, tailUp: 10 }, 'io'],
      [0.94, { x: 0.02, pitch: 2, head: 6, coin: 0, beak: 0.1 }, 'io'],
      [1.14, {}, 'io'],
    ],
    face: [[-0.6, 'starry'], [-0.12, 'set'], [0.14, 'starry'], [0.92, 'happy'], [1.06, 'calm']],
    spark: [0],
    sparkAt: 'feet',
    glint: [0.42, 0.66],
    dust: [[-0.4, 'feet'], [0.36, 'feet']],
  },
  jump: {
    anticT: 0.15,
    keys: [
      [0, { crouch: 0.7, pitch: 6, wingN: 0.2, wingF: 0.2 }],
      [0.14, { hop: 0.75, crouch: 0, pitch: -8, wingN: 1, wingF: 1, flap: 1, spread: 1, tailUp: 10 }, 'out'],
      [0.32, { hop: 0.8, pitch: 0, wingN: 0.9, wingF: 0.9, flap: 0.6, spread: 0.8 }, 'out'],
      [0.52, { hop: 0.02, pitch: 8, wingN: 0.6, wingF: 0.6, flap: 0, spread: 0.6 }, 'in'],
      [0.58, { crouch: 0.5, pitch: 4, wingN: 0.2, wingF: 0.2, spread: 0.2 }, 'out'],
      [0.74, { crouch: 0.1, pitch: -1, wingN: 0, wingF: 0, tailUp: 14 }, 'io'],
      [1.05, {}],
    ],
    dust: [[0, 'feet'], [0.55, 'feet']],
  },
  dash: {
    anticT: 0.06,
    keys: [
      [0, { crouch: 0.4 }],
      [0.08, { x: 0.22, hop: 0.12, pitch: -10, wingN: 0.9, wingF: 0.9, flap: 1, spread: 0.8 }, 'out'],
      [0.3, { x: 0.26, hop: 0.06, pitch: -8, wingN: 0.8, wingF: 0.8, flap: 0.8, spread: 0.6 }],
      [0.46, { x: 0.25, crouch: 0.3, pitch: 6, wingN: 0.4, wingF: 0.4, flap: 0, tailUp: 18 }, 'io'],
      [0.82, {}],
    ],
    lines: [0, 0.32],
    dust: [[0.02, 'feet']],
  },
  dodge: {
    anticT: 0.06,
    keys: [
      [0, { crouch: 0.4 }],
      [0.12, { hop: 0.35, x: -0.26, pitch: -16, wingN: 1, wingF: 1, flap: 1, spread: 1, fluff: 0.5 }, 'out'],
      [0.32, { x: -0.3, hop: 0.02, crouch: 0.4, pitch: 4, wingN: 0.4, wingF: 0.4, flap: 0, fluff: 0.3 }, 'in'],
      [0.48, { x: -0.29, crouch: 0.1, pitch: -2, wingN: 0, wingF: 0, tailUp: 14 }, 'io'],
      [0.84, {}],
    ],
    dust: [[0.32, 'feet']],
  },
  // (its crown jumps off its head, and comes down again just in time)
  hurt: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.06, { x: -0.06, pitch: -10, head: -8, reach: -0.3, wingN: 0.5, wingF: 0.5, fluff: 1, tailUp: 18, beak: 0.5, crown: 7, tilt: -14 }, 'out'],
      [0.2, { x: -0.05, pitch: -6, head: -5, wingN: 0.3, wingF: 0.3, fluff: 0.8, beak: 0.2, crown: 11, tilt: 10 }, 'out'],
      [0.36, { x: -0.03, pitch: 1, head: 3, wingN: 0.08, wingF: 0.08, fluff: 0.4, crown: 0, tilt: 9 }, 'in'],
      [0.5, { x: -0.01, crown: 0, tilt: -4 }, 'io'],
      [0.76, {}, 'io'],
    ],
    face: [[0, 'ouch'], [0.34, 'panic'], [0.62, 'calm']],
    feathers: [0.05],
  },
  knockdown: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.1, { x: -0.06, pitch: -14, head: -14, wingN: 0.7, wingF: 0.7, fluff: 1, beak: 0.4 }, 'out'],
      [0.38, { sit: 1, x: -0.08, pitch: 10, head: 18, wingN: 0.5, wingF: 0.5, fluff: 0.6 }, 'in'],
      [0.46, { sit: 0.95, x: -0.08, pitch: 8, head: 14, wingN: 0.45, wingF: 0.45 }, 'out'],
      [1.05, { sit: 1, x: -0.08, pitch: 10, head: 18, wingN: 0.4, wingF: 0.4 }],
      [1.32, { crouch: 0.4, x: -0.04, wingN: 0.1, wingF: 0.1 }],
      [1.6, {}],
    ],
    feathers: [0.1],
    dust: [[0.38, 'body']],
  },
  // Pleased: a happy flutter, up on its toes, the wings beating, the tail fanned and flicking.
  flutter: {
    anticT: 0.1,
    keys: [
      [0, { crouch: 0.3, fluff: 0.3 }],
      [0.14, { hop: 0.2, pitch: -10, wingN: 1, wingF: 1, flap: 1, spread: 1, tailUp: 20, fluff: 0.5, beak: 0.5 }, 'out'],
      [0.6, { hop: 0.16, pitch: -8, wingN: 0.9, wingF: 0.9, flap: 1, spread: 1, tailUp: 18, fluff: 0.5, beak: 0.3 }],
      [0.74, { hop: 0, crouch: 0.3, pitch: 2, wingN: 0.2, wingF: 0.2, flap: 0, spread: 0.3 }, 'in'],
      [1.05, {}],
    ],
    face: [[-0.1, 'happy'], [0.92, 'calm']],
    sing: [0.2],
  },
};
// Its habits while it rests, one at a time with a pause between:
//   admire  looks down at its gold key, gives it a rub with its beak until it shines, and swells with pride
//   slip    the crown slides down over its eye; it waits; one toss of the head puts it back
//   drop    the silver key falls off the ring. Panic. Picks it up, threads it back, and nothing happened
//   puff    chest out, tail fanned, eyes shut: the keeper of the keys
export const IDLES = {
  admire: {
    keys: [[0, {}], [0.5, { pitch: 5, head: 22, reach: -0.15 }, 'io'], [0.8, { pitch: 6, head: 25, reach: -0.15, beak: 0.1 }, 'io'], [1, { pitch: 5, head: 21, reach: -0.15 }, 'io'], [1.2, { pitch: 6, head: 25, reach: -0.15, beak: 0.1 }, 'io'], [1.4, { pitch: 5, head: 21, reach: -0.15 }, 'io'], [1.75, { pitch: 5, head: 20, reach: -0.15 }, 'io'], [2.15, { pitch: -8, head: -3, fluff: 0.9, tailUp: 8 }, 'io'], [2.7, { pitch: -8, head: -3, fluff: 1, tailUp: 9 }, 'io'], [3.1, {}, 'io']],
    face: [[0.15, 'down'], [1.5, 'starry'], [2.05, 'proud'], [2.85, 'calm']],
    rub: [0.75, 1.45],
    keyGlint: [1.5],
  },
  slip: {
    keys: [[0, {}], [0.3, { slide: 1, tilt: 4 }, 'io'], [0.95, { slide: 8, crown: -6, tilt: 34, head: 2 }, 'in'], [1.5, { slide: 8, crown: -6, tilt: 34, head: 2 }, 'io'], [1.66, { slide: 8, crown: -6, tilt: 34, head: 10, pitch: 3 }, 'io'], [1.84, { slide: 2, crown: 9, tilt: -16, head: -12, pitch: -5 }, 'out'], [2.06, { slide: 0, crown: 0, tilt: 7, head: -2 }, 'in'], [2.2, { tilt: -3 }, 'io'], [2.5, {}, 'io']],
    face: [[0.3, 'calm'], [0.9, 'half'], [1.62, 'set'], [2.04, 'proud'], [2.4, 'calm']],
  },
  drop: {
    keys: [[0, {}], [0.34, {}], [0.48, { hop: 0.07, pitch: -6, fluff: 1, wingN: 0.5, wingF: 0.5, spread: 0.7, tailUp: 14, beak: 0.5, crown: 3 }, 'out'], [0.66, { hop: 0, pitch: -2, fluff: 0.9, wingN: 0.42, wingF: 0.42, spread: 0.6, tailUp: 10, beak: 0.4 }, 'in'], [1, { pitch: 4, head: 14, fluff: 0.6, wingN: 0.3, wingF: 0.3 }, 'io'], [1.2, { pitch: 4, head: 14, fluff: 0.5, wingN: 0.2, wingF: 0.2 }, 'io'], [1.5, { x: 0.04, pitch: 25, head: 22, reach: 0.75, crouch: 0.5, tailUp: 26, beak: 0.3 }, 'io'], [1.62, { x: 0.04, pitch: 25, head: 22, reach: 0.75, crouch: 0.5, tailUp: 26, beak: 0.05 }], [2, { pitch: 6, head: 22, reach: -0.15, beak: 0.1 }, 'io'], [2.25, { pitch: 6, head: 22, reach: -0.15 }, 'io'], [2.55, { pitch: -6, head: -2, fluff: 0.5, tailUp: 4 }, 'io'], [3.15, { pitch: -6, head: -2, fluff: 0.6, tailUp: 5 }, 'io'], [3.5, {}, 'io']],
    face: [[0.42, 'panic'], [0.95, 'down'], [2.5, 'side'], [3, 'proud'], [3.35, 'calm']],
    lose: 1,
  },
  puff: {
    keys: [[0, {}], [0.5, { pitch: -9, head: -3, fluff: 1, tailUp: 12, spread: 0.7, wingN: 0.1, wingF: 0.1 }, 'io'], [1.4, { pitch: -10, head: -4, fluff: 1.05, tailUp: 14, spread: 0.8, wingN: 0.12, wingF: 0.12 }, 'io'], [1.9, {}, 'io']],
    face: [[0.2, 'proud'], [1.65, 'calm']],
  },
};
const IDLE_ORDER = ['admire', 'drop', 'puff', 'slip'];
export const BIRD_SHOW = ['peck', 'clonk', 'snatch', 'jump', 'dash', 'dodge', 'hurt', 'knockdown', 'flutter'];
const POOL = ['peck', 'clonk', 'snatch'];
const lengthOf = (mv) => mv.keys[mv.keys.length - 1][0];
const EASE = { out: (u) => 1 - (1 - u) ** 3, in: (u) => u * u * u, io: smoothstep };
// (the pose at t, its keys' times from -anticT, the wind-up, on)
function poseAt(mv, t, base) {
  const keys = mv.keys;
  const first = keys[0][0];
  const start = [Math.min(first, -(mv.anticT ?? 0)), {}];
  let i = -1;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  if (i >= keys.length - 1) return { ...base, ...keys[keys.length - 1][1] };
  const [t0, p0] = i < 0 ? start : keys[i];
  const [t1, p1, ease] = keys[i + 1];
  const u = (EASE[ease] ?? smoothstep)(clamp((t - t0) / Math.max(1e-6, t1 - t0), 0, 1));
  const out = {};
  for (const k of Object.keys(base)) {
    const a0 = p0[k] ?? base[k];
    out[k] = a0 + ((p1[k] ?? base[k]) - a0) * u;
  }
  return out;
}
const faceAt = (mv, t) => {
  let f = null;
  for (const [from, name] of mv?.face ?? []) if (t >= from) f = name;
  return f;
};
// (its own channels, set straight from the pose, no springs on them)
const OWN = ['grab', 'swing', 'coin', 'crown', 'tilt', 'slide'];
const since = (moments, t, len) => {
  let best = -1;
  for (const m of moments ?? []) if (typeof m === 'number' && t >= m && t <= m + len) best = (t - m) / len;
  return best;
};

const CH = ['x', 'lift', 'hop', 'pitch', 'crouch', 'sit', 'sleep', 'fluff', 'reach', 'head', 'beak', 'wingN', 'wingF', 'flap', 'tailUp', 'spread', 'talon', 'hover'];
const EMPTY = () => sprite('rig|blankempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));
// (a smooth hump over [s, e] of a cycle)
const bump = (u, s0, e0) => {
  const f = wrap(u - s0);
  const len = e0 - s0;
  return f < len ? (1 - Math.cos((TAU * f) / len)) / 2 : 0;
};
const herm = (p0, p1, m0, m1, v) => {
  const v2 = v * v;
  const v3 = v2 * v;
  return (2 * v3 - 3 * v2 + 1) * p0 + (v3 - 2 * v2 + v) * m0 + (-2 * v3 + 3 * v2) * p1 + (v3 - v2) * m1;
};
// A foot at stride u: planted (sliding back under the body as it goes on), or lifted and carried
// forward, leaving and landing gently.
function footAt(u, start, duty, cyc, liftH) {
  const q = wrap(u - start);
  const reach = (cyc * duty) / 2;
  if (q < duty) {
    const t = q / duty;
    return { dx: reach - 2 * reach * t, lift: 0, s: t, v: -1 };
  }
  const v = (q - duty) / (1 - duty);
  const m = (-2 * reach * (1 - duty)) / duty;
  return { dx: herm(-reach, reach, m, m, v), lift: liftH * Math.sin(Math.PI * v ** 1.25) ** 1.2, s: -1, v };
}

// ---------- One rig for a preset ----------
function birdRig(kind) {
  const P = BIRD_PRESETS[kind];
  const s = P.scale;
  const sc = (v) => v * s;
  // (the two legs, near and far, both "hind" in the joints' sense: the knee forward inside the body,
  // the ankle back)
  const legSpec = { fore: P.leg, hind: P.leg, far: P.far };
  const defs = legDefsOf(legSpec, sc);
  const legDefs = { legN: defs.hindN, legF: defs.hindF };
  const hb = sc(legDefs.legN.rest[3][1] + P.foot.up);
  const LL = legDefs.legN.lens.reduce((x, y) => x + y, 0);
  const xs = P.body.map((p) => p[0]);
  const bodyLen = sc(Math.max(...xs) - Math.min(...xs));
  const H = hb + sc(-Math.min(...P.body.map((p) => p[1])) + P.neck.len + P.head.r * 1.7);
  const stride = LL * 1.75;
  const walkSpeed = stride * 1.5;
  const cycle = (r) => stride * (1 + 0.6 * r);
  const BELLY = Math.max(...P.body.map((p) => p[1]));

  function skeleton(S, a) {
    const t = a.t;
    const w = a.walkW ?? 0;
    const st = a.mo.rig;
    const fly = clamp(Math.max(st.bdFly ?? 0, S.hover), 0, 1);
    const u = st.bdU ?? 0;
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    const sit = clamp(S.sit, 0, 1);
    // (following a beat behind and settling, never snapping)
    const F = (st.bdF ??= {});
    const follow = (key, goal, k, c) => {
      const f = (F[key] ??= [goal, 0]);
      for (let n = 0; n < 2; n++) {
        f[1] += ((goal - f[0]) * k - f[1] * c) * (dt / 2);
        f[0] += f[1] * (dt / 2);
      }
      return f[0];
    };
    // On the ground: its own gait. A songbird hops with both feet together (a crouch, a spring, a
    // little flight, a landing that tips it nose down and flicks its tail up); a duck waddles (each
    // step rocking it, the body swaying over the planted foot); an owl walks with a slow roll.
    const gw = w * (1 - fly);
    const steps = {};
    let bob = 0;
    let rock = 0;
    let tailKick = 0;
    if (P.gait === 'hop') {
      const duty = 0.42;
      for (const [k, ph] of [['legN', 0], ['legF', 0.03]]) steps[k] = footAt(u, ph, duty, cycle(0), LL * 0.25);
      const fl = wrap(u - duty);
      const air = fl < 1 - duty ? Math.sin((Math.PI * fl) / (1 - duty)) : 0;
      bob = air * LL * 0.5 - bump(u, -0.06, 0.24) * LL * 0.12 + bump(u, duty - 0.16, duty + 0.04) * LL * 0.06;
      rock = bump(u, duty - 0.14, duty + 0.18) * -8 + bump(u, 0.9, 1.22) * 10;
      tailKick = bump(u, -0.02, 0.3) * 22;
    } else {
      // The strut: long steps, each foot picked up high, carried through and set down toes first. The body sinks as a
      // foot lands and rises tall over it, quicker up than down, its chest tipping back as it rises; everything loose
      // follows a beat behind.
      const duty = 0.56;
      for (const [k, ph] of [['legN', 0], ['legF', 0.5]]) steps[k] = footAt(u, ph, duty, cycle(0), LL * 0.34);
      const up = 0.5 - 0.5 * Math.cos(TAU * 2 * (u - 0.02) - 0.35 * Math.sin(TAU * 2 * u));
      bob = (up - 0.62) * LL * 0.26;
      rock = -5 - 4.2 * Math.sin(TAU * 2 * u + 0.5);
      tailKick = 9 + 15 * Math.sin(TAU * 2 * u - 1.7);
    }
    // In the air: the wings beat (each bird its own beat), the body lifting on each downstroke.
    const beat = (st.bdBeat = (st.bdBeat ?? 0) + dt * P.flap * (0.9 + 0.3 * fly));
    const flapAmt = clamp(Math.max(fly, S.flap), 0, 1);
    const flyBob = fly * (sc(P.flyH) + Math.sin(TAU * beat - 1.2) * sc(1.2));
    const bobS = follow('bob', bob * gw, 1400, 62);
    // (a songbird or a duck flies level; the upright owl leans well forward into its flight, and
    // stays upright hovering)
    const rockS = follow('rock', rock * gw + clamp(st.bdFly ?? 0, 0, 1) * P.flyPitch, 900, 48);
    let pH = hb + S.lift - clamp(S.crouch, 0, 1.2) * hb * 0.32;
    pH = lerp(pH, sc(BELLY) * 0.96 + sc(0.4), sit);
    const pivot = [S.x, -pH - S.hop - bobS - flyBob];
    const th = (S.pitch + rockS) * D2R;
    const at = (p) => add(pivot, rot([sc(p[0]), sc(p[1])], th));
    // The head: on its short neck, reaching forward to peck, held steadier than the body; tucked
    // back into the feathers asleep.
    const nb = at(P.neck.base);
    const sleep = clamp(S.sleep, 0, 1);
    const na = th * 0.5 + (P.neck.ang + 70 * clamp(S.reach, -1, 1.2) - sleep * 60) * D2R;
    const len = sc(P.neck.len) * (1 + Math.max(0, S.reach) * 0.7 - sleep * 0.5);
    // (a walking bird's head: it stays where it is while the body goes on under it, then pops ahead to the next spot)
    const nodU = wrap(2 * u + 0.1);
    const nod = (nodU < 0.62 ? 1 - 2 * (nodU / 0.62) : -1 + 2 * smoothstep((nodU - 0.62) / 0.38)) * gw * sc(0.7);
    const hp = add(nb, [Math.cos(na) * len + nod, Math.sin(na) * len + bobS * 0.6]);
    const ha = follow('head', (th - rockS * D2R * 0.85) * 0.4 + (S.head + sleep * 70) * D2R + (a.bdTilt ?? 0) * D2R, 220, 23);
    const beakTip = add(hp, rot([sc(P.beak.at[0] + P.beak.len), sc(P.beak.at[1])], ha));
    // The legs: stepping on the ground; tucked back under the tail in flight; talons forward to
    // strike; hidden under the body perched.
    const ground = -sc(P.foot.up);
    const Lg = {};
    for (const [k, L] of Object.entries(legDefs)) {
      const g = steps[k];
      const T = at(L.top);
      let foot = [sc(L.rest[3][0]) + S.x * 0.35 * (1 - w) + g.dx * gw, ground - g.lift * gw - S.hop - flyBob];
      let a3 = L.a3 + (g.v < 0 ? lerp(0.2, -0.5, g.s * g.s) * gw : lerp(-0.5, 0.2, smoothstep(g.v)) * gw - Math.sin(Math.PI * Math.min(1, g.v * 1.25)) * 0.6 * gw);
      const to = (q, an, k2) => {
        if (!(k2 > 0)) return;
        foot = lerp2(foot, q, k2);
        a3 = lerp(a3, an, k2);
      };
      to(add(T, [-LL * 0.5, LL * 0.42]), -1.2, Math.max(fly, clamp(S.hop / (hb * 0.6), 0, 1) * 0.6));
      to(add(T, [LL * 0.55, LL * 0.62]), 0.9, clamp(S.talon, 0, 1));
      to([T[0] + sc(0.6), ground], L.a3, sit);
      const bones = placeLeg(L, T, foot, a3);
      Lg[k] = { hind: true, ...bones, rot: (a3 - L.a3) * 0.6, w: L.w, grip: clamp(S.talon, 0, 1) };
    }
    // The wings: each from its shoulder, folded along the side, opening up and out; beating.
    // (Beating, seen from the side: each wing swings from raised over the back, through pointing
    // at us (short, only its width showing), to lowered under the belly; its width always runs
    // front to back, the feather tips behind; the hand lags the arm on the downstroke and folds in
    // on the upstroke. The downstroke a little quicker; a soft hold at the top and the bottom.)
    const W0 = P.wing;
    const wings = {};
    const DOWN = 0.45;
    const phiAt = (q) => {
      const r = wrap(q);
      return Math.PI * (r < DOWN ? smoothstep(r / DOWN) : 1 - smoothstep((r - DOWN) / (1 - DOWN)));
    };
    const phi = phiAt(beat);
    const dphi = (phiAt(beat + 0.01) - phiAt(beat - 0.01)) / 0.02;
    const phiH = clamp(phi - clamp(dphi * 0.06, -0.7, 0.55), -0.25, Math.PI + 0.35);
    const back = [-Math.cos(th), -Math.sin(th)];
    const shrug = follow('shrug', gw * (0.5 - 0.5 * Math.cos(TAU * 2 * u - 1.4)), 300, 16);
    for (const [side, open0] of [['near', S.wingN + shrug * 0.09], ['far', S.wingF + shrug * 0.14]]) {
      const open = clamp(open0, -0.6, 1.2);
      const root = side === 'near' ? at(W0.root) : at(add(W0.root, W0.far));
      const k = smoothstep(clamp(open, 0, 1));
      // (held still: folded, raised, or swung down by a negative `open`)
      const s1 = th + (lerp(W0.fold[0], W0.up[0], k) + (open < 0 ? open * 110 : 0)) * D2R;
      const s2 = s1 + (lerp(W0.fold[2], W0.up[2], k) - (side === 'far' ? 4 : 0)) * D2R;
      const l1 = sc(lerp(W0.fold[1], W0.up[1], k));
      const l2 = sc(lerp(W0.fold[3], W0.up[3], k));
      let wrist = add(root, [Math.cos(s1) * l1, Math.sin(s1) * l1]);
      let tip = add(wrist, [Math.cos(s2) * l2, Math.sin(s2) * l2]);
      // (beating: the span swings round the shoulder, seen from the side)
      const f = smoothstep(flapAmt);
      if (f > 0) {
        const L1 = sc(W0.up[1]) * 1.12;
        const L2 = sc(W0.up[3]) * 1.12;
        const wF = add(root, rot([-0.3 * L1, -Math.cos(phi) * L1], th));
        const tF = add(wF, rot([-0.55 * L2, -Math.cos(phiH) * L2], th));
        wrist = lerp2(wrist, wF, f);
        tip = lerp2(tip, tF, f);
      }
      const a1 = Math.atan2(wrist[1] - root[1], wrist[0] - root[0]);
      const a2 = Math.atan2(tip[1] - wrist[1], tip[0] - wrist[0]);
      // (which way its width runs: folded, across the arm; opened or beating, front to back)
      const kc = Math.max(k, f);
      const across = (an) => {
        const rel = (((((an - th) / D2R + 90) % 360) - 360) % 360);
        const ca = th + lerp(rel, -180, kc) * D2R;
        return [Math.cos(ca), Math.sin(ca)];
      };
      wings[side] = { root, wrist, tip, a1, a2, c1: across(s1), c2: across(s2), open: Math.max(k, f), phi: f > 0 ? phi : -1 };
    }
    // The tail: a fan from the rump, flicking on a spring, tipping with the step, fanned open.
    const tailGoal = th - rockS * D2R * 0.7 + (P.tail.ang + S.tailUp + tailKick * gw - fly * 8) * D2R;
    const ta = follow('tail', tailGoal, 230, 15);
    // (so long that its far end comes on a beat behind)
    const ta2 = follow('tail2', ta, 60, 8);
    const tail = { root: at(P.tail.root), ang: ta, ang2: ta + clamp((ta2 - ta) * 1.6, -0.8, 0.8), spread: clamp(Math.max(S.spread, fly * 0.8, shrug * 0.3), 0, 1) };
    return { pivot, th, at, bobS, gw, stepU: u, legs: Lg, nb, hp, ha, beakTip, beak: clamp(S.beak, 0, 1), wings, tail, fluff: clamp(S.fluff, 0, 1), sit, sleep };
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
    ctx.strokeStyle = T.out;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const QD = legDrawer({ C, edge });
  const { tubePath, tubeInto, poly } = QD;
  const outline = ring(P.body, 4);
  // (fluffed up, the whole body swells, the chest most)
  const bodyPtsOf = (sk) => (sk.pts ??= outline.map(([x, y]) => sk.at([x * (1 + sk.fluff * (x > 0 ? 0.13 : 0.05)), y * (1 + sk.fluff * 0.07)])));
  const glow = (ctx, c, r, k, col) => {
    const [cr, cg, cb] = hexRgb(col);
    const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${k})`);
    gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = gr;
    ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
  };
  // A leg: thin and scaly below the feathers (a duck's webbed foot, an owl's feathered drumstick and
  // big talons, a songbird's three toes forward and one back).
  function drawLeg(ctx, a, mode, k) {
    const sk = a.bk;
    const Lg = sk.legs[k];
    const far = k === 'legF';
    const F0 = P.foot;
    const toe = sc(F0.toe);
    const curl = Lg.grip * 0.9;
    const toes = (c2, grow = 0) => {
      const base = Lg.P;
      const r0 = Lg.rot;
      if (F0.kind === 'web') {
        // a webbed paddle, fanning forward
        const pts = [[0, -0.6], [toe * 0.5, -0.4], [toe * 1.05, 0.6], [toe * 0.9, 1.6], [toe * 0.35, 1.4], [-0.6, 0.9]].map((p) => add(base, rot(p.map((v) => v + Math.sign(v) * grow * 0.5), r0)));
        const sm = ring(pts, 2);
        c2.moveTo(...sm[0]);
        for (const p of sm.slice(1)) c2.lineTo(...p);
        c2.closePath();
        return;
      }
      const tw = sc(1.45) + grow;
      for (const [an, l] of [[-0.42, 0.9], [0.02, 1], [0.42, 0.85], [Math.PI + 0.2, 0.5]]) {
        const dir = r0 + an * (1 - curl * 0.5) + (an < 3 ? curl * 0.9 : -curl * 0.5);
        const p1 = add(base, [Math.cos(dir) * toe * l, Math.sin(dir) * toe * l * 0.45 + sc(0.6)]);
        tubeInto(c2, [base, p1], [tw * 1.1, tw * (F0.kind === 'talons' ? 0.55 : 0.8)]);
      }
    };
    const dark = (c2) => {
      if (F0.kind !== 'talons') tubeInto(c2, [lerp2(Lg.J2, Lg.P, 0.1), Lg.P], [Math.max(0.6, Lg.w[2] - 1), Math.max(0.6, Lg.w[3] - 1)]);
      toes(c2, -0.5);
    };
    QD.drawLeg(ctx, mode, Lg, { far, colour: (c) => colour(a, c), tint: (c, al) => tint(a, c, al), bodyPts: far ? null : bodyPtsOf(sk), foot: { path: toes, dark, darkColour: [C.leg, C.legFar] }, unit: s * 0.7 });
  }
  // The body: the egg; the back lit, the breast pale and full, the belly soft in shade, feathers
  // fluffed as a soft scalloped edge round its outline.
  function drawBody(ctx, a, mode) {
    const sk = a.bk;
    const pts = bodyPtsOf(sk);
    poly(ctx, pts);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
    ctx.save();
    poly(ctx, pts);
    ctx.clip();
    glow(ctx, sk.at([-3, -9]), sc(8), 0.8, T.SHEEN.teal);
    glow(ctx, sk.at([-9, -4]), sc(6), 0.5, T.SHEEN.violet);
    glow(ctx, sk.at([9, 1]), sc(5), 0.5, C.lt);
    // (its cream belly, the edge where it meets the dark bib in soft rounds of feathers)
    const b = ring([[10.4, 3.4], [8, 2.6], [6.6, 3.6], [4.8, 2], [3, 2.8], [1, 0.8], [-1.2, 1.4], [-3.4, -0.4], [-5.8, 0.6], [-8, -0.6], [-8.6, 2], [-9, 8], [0, 12], [10, 9]], 3).map(sk.at);
    poly(ctx, b);
    ctx.fillStyle = colour(a, T.CREAM.base);
    ctx.fill();
    ctx.clip();
    glow(ctx, sk.at([3, 4]), sc(6), 0.9, T.CREAM.hi);
    glow(ctx, sk.at([-5, BELLY + 1]), sc(7.5), 0.9, T.CREAM.sh);
    glow(ctx, sk.at([-8, 2]), sc(4), 0.7, T.CREAM.deep);
    ctx.restore();
  }
  // The head: round, on its short neck; the beak; the owl's facial disc; the soft eye line.
  function drawNeck(ctx, a, mode) {
    const sk = a.bk;
    const pts = [sk.nb, lerp2(sk.nb, sk.hp, 0.5), sk.hp];
    const wl = pts.map(() => sc(P.head.r) * 1.1);
    tubePath(ctx, pts, wl);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
  }
  // The ribbon round its neck, and the gate's keys on their ring, each key a small pendulum of its own.
  const BAND = [[-3, -4.4], [-0.8, -1.6], [3, 1], [7, 1.2], [10.2, -1.2]];
  const HANG = [7, 0.9];
  function drawRibbon(ctx, a, mode) {
    const sk = a.bk;
    const pts = BAND.map(sk.at);
    const line = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      for (let j2 = 0; j2 < 5; j2++) {
        const t = j2 / 5;
        line.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)));
      }
    }
    line.push(pts[pts.length - 1]);
    const run = (w, c, dy = 0) => {
      ctx.beginPath();
      line.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1] + dy) : ctx.moveTo(p[0], p[1] + dy)));
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    };
    if (mode === 'line') return;
    ctx.save();
    poly(ctx, bodyPtsOf(sk));
    ctx.clip();
    // (the head's soft shade over the bib)
    glow(ctx, add(sk.hp, [-sc(0.5), sc(2.4)]), sc(P.head.r) * 1.35, 0.95, C.deep);
    run(sc(3.6), colour(a, T.RIBBON.sh));
    run(sc(2.4), colour(a, T.RIBBON.base));
    run(sc(0.7), tint(a, T.RIBBON.lt, 0.9), -sc(0.5));
    ctx.restore();
  }
  function drawKeys(ctx, a, mode, inBeak) {
    const sk = a.bk;
    const Ks = sk.keys;
    if (!Ks || Ks.g > 0.5 !== inBeak) return;
    const [x, y] = Ks.at;
    const f = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
    const r = sc(1.8) * Ks.big;
    const c = [x - Math.sin(Ks.sw) * r, y + Math.cos(Ks.sw) * r];
    const loop = (w, col) => {
      ctx.beginPath();
      ctx.arc(c[0], c[1], r, 0, TAU);
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
    };
    if (mode !== 'line') {
      loop(sc(1.9), T.out);
      loop(sc(0.95), colour(a, T.GOLD.base));
    } else loop(sc(1) + 2, T.out);
    KEYS.forEach((K, i) => {
      if (i === 1 && a.mkLost) return;
      ctx.save();
      const q = Ks.q[i];
      ctx.translate(c[0] - Math.sin(q) * r * 0.75, c[1] + Math.cos(q) * r * 0.75);
      ctx.rotate(q);
      ctx.scale(Ks.big, Ks.big);
      drawKey(ctx, mode, f, i);
      ctx.restore();
    });
  }
  // (its painted head, beak and crown, ./head.js, in the head's frame)
  function drawHead(ctx, a, mode) {
    const sk = a.bk;
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    drawHeadArt(ctx, mode, Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6)), { face: a.mkFace ?? 'calm', open: sk.beak, crown: a.mkCrown ?? [0, 0] });
    ctx.restore();
  }
  // A wing: a soft leaf of feathers along its arm and hand, the leading edge smooth, the trailing
  // edge in rounded feather tips; pale coverts near the shoulder, the long flight feathers' lines.
  function wingPts(wg) {
    const W0 = P.wing;
    const [w0, w1, w2] = W0.w.map(sc);
    const n1 = wg.c1;
    const n2 = wg.c2;
    // (the leading edge on one side, the feathered trailing edge on the other)
    const lead = [add(wg.root, n1.map((v) => -v * w0 * 0.12)), add(wg.wrist, n1.map((v) => -v * w1 * 0.3)), add(lerp2(wg.wrist, wg.tip, 0.6), n2.map((v) => -v * w2 * 0.45)), wg.tip];
    const trail = [];
    const n = 3;
    const op = smoothstep(wg.open);
    const on = (u, k) => {
      const along = u < 0.5 ? lerp2(wg.tip, wg.wrist, u / 0.5) : lerp2(wg.wrist, wg.root, (u - 0.5) / 0.5);
      const ww = u < 0.5 ? lerp(w2, w1, u / 0.5) : lerp(w1, w0, (u - 0.5) / 0.5);
      const nn = u < 0.5 ? n2 : n1;
      trail.push(add(along, nn.map((v) => v * ww * k)));
    };
    for (let i = 0; i < n; i++) {
      // (folded, its back edge lies smooth along the body; opened, the feather tips part)
      on((i + 0.22) / n, i === 2 ? lerp(0.6, 0.66, op) : 0.72);
      on((i + 0.6) / n, i === 2 ? lerp(0.5, 0.56, op) : 0.76);
      if (i < n - 1) on((i + 1) / n, lerp(i ? 0.62 : 0.68, 0.56, op));
    }
    on(1, lerp(0.34, 0.16, op));
    return ring([...lead, ...trail], 4);
  }
  function drawWing(ctx, a, mode, side) {
    const sk = a.bk;
    const wg = sk.wings[side];
    const far = side === 'far';
    const pts = wingPts(wg);
    poly(ctx, pts);
    if (mode === 'line') return edge(ctx);
    if (!far) {
      // (the near wing lies over the body: where it does, its edge is a soft deeper line, faded out
      // at the shoulder where it grows from the body)
      ctx.save();
      poly(ctx, bodyPtsOf(sk));
      ctx.clip();
      ctx.beginPath();
      ctx.rect(-1e4, -1e4, 2e4, 2e4);
      ctx.moveTo(wg.root[0] + sc(3.4), wg.root[1]);
      ctx.arc(wg.root[0], wg.root[1], sc(3.4), 0, TAU);
      ctx.clip('evenodd');
      poly(ctx, pts);
      ctx.strokeStyle = colour(a, C.deep);
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
      // (and where it lies over the head, raised: a firmer line, the head being a separate shape)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(sk.hp[0], sk.hp[1], sc(P.head.rx), sc(P.head.r), sk.ha, 0, TAU);
      ctx.clip();
      poly(ctx, bodyPtsOf(sk));
      ctx.rect(-1e4, -1e4, 2e4, 2e4);
      ctx.clip('evenodd');
      poly(ctx, pts);
      ctx.strokeStyle = colour(a, C.deep);
      ctx.lineWidth = 1.9;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
    poly(ctx, pts);
    ctx.fillStyle = colour(a, far ? C.deep : C.sh);
    ctx.fill();
    ctx.save();
    poly(ctx, pts);
    ctx.clip();
    // (the sheen down its flight feathers; open, the cream in them shows)
    glow(ctx, lerp2(wg.wrist, wg.tip, 0.45), sc(6.4), far ? 0.45 : 0.85, T.SHEEN.teal);
    glow(ctx, wg.tip, sc(4.6), far ? 0.3 : 0.6, T.SHEEN.violet);
    const n2 = wg.c2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const p0 = add(lerp2(wg.wrist, wg.tip, 0.05 + i * 0.22), n2.map((v) => v * sc(P.wing.w[1]) * 0.1));
      const p1 = add(lerp2(wg.wrist, wg.tip, 0.4 + i * 0.22), n2.map((v) => v * sc(lerp(P.wing.w[1], P.wing.w[2], 0.2 + i * 0.3)) * 0.56));
      if (wg.open > 0.1) {
        ctx.strokeStyle = tint(a, far ? T.CREAM.sh : T.CREAM.base, 0.95 * smoothstep(wg.open));
        ctx.lineWidth = sc(1.5);
        ctx.beginPath();
        ctx.moveTo(...p0);
        ctx.lineTo(...p1);
        ctx.stroke();
      }
      ctx.strokeStyle = tint(a, C.deep, 0.7 * (1 - wg.open));
      ctx.lineWidth = sc(0.7);
      ctx.beginPath();
      ctx.moveTo(...p0);
      ctx.lineTo(...p1);
      ctx.stroke();
    }
    // (the magpie's cream shoulder, scalloped)
    if (!far) {
      const c = lerp2(wg.root, wg.wrist, 0.4);
      const q0 = Math.atan2(wg.wrist[1] - wg.root[1], wg.wrist[0] - wg.root[0]);
      const side = Math.sign(Math.cos(q0) * wg.c1[1] - Math.sin(q0) * wg.c1[0]) || 1;
      poly(ctx, ring([[-4.2, -0.4], [-2.6, -2], [0.6, -2.2], [4, -1.5], [6.8, -0.1], [4.4, 0.9], [3.4, 1.9], [1, 2], [-0.6, 2.9], [-3, 1.9]], 4).map(([x, y]) => add(c, rot([sc(x), sc(y) * side], q0))));
      ctx.fillStyle = colour(a, T.CREAM.base);
      ctx.fill('nonzero');
      ctx.clip();
      glow(ctx, add(c, [sc(1), -sc(2)]), sc(3), 0.9, T.CREAM.hi);
      glow(ctx, add(c, [-sc(2), sc(3)]), sc(3), 0.6, T.CREAM.sh);
    }
    ctx.restore();
  }
  // The tail: very long, its feathers graded, the middle ones the longest, bending as it swings; a ring it liked the look
  // of threaded on it.
  function drawTail(ctx, a, mode) {
    const sk = a.bk;
    const T0 = P.tail;
    const { root, ang, ang2, spread } = sk.tail;
    const n = T0.n;
    const fan = (T0.spread + spread * 24) * D2R;
    const feathers = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const L = sc(T0.len) * (0.62 + 0.38 * f);
      const q = (0.5 - f) * fan * -1;
      const p1 = add(root, [Math.cos(ang + q * 0.6) * L * 0.4, Math.sin(ang + q * 0.6) * L * 0.4]);
      const p2 = add(p1, [Math.cos(lerp(ang, ang2, 0.5) + q) * L * 0.35, Math.sin(lerp(ang, ang2, 0.5) + q) * L * 0.35]);
      const p3 = add(p2, [Math.cos(ang2 + q * 1.2) * L * 0.25, Math.sin(ang2 + q * 1.2) * L * 0.25]);
      feathers.push([root, p1, p2, p3]);
    }
    // (a feather: narrow at the rump, broad toward its end, the end round)
    const leaf = (f) => {
      ribbon(f, (u) => sc(T0.w) * (0.62 + 0.5 * smoothstep(u * 1.3)) * Math.sqrt(Math.max(0, 1 - (Math.max(0, u - 0.82) / 0.18) ** 2)), { n: 8, caps: false }).forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
      ctx.closePath();
    };
    if (mode === 'line') {
      ctx.beginPath();
      for (const f of feathers) leaf(f);
      return edge(ctx);
    }
    feathers.forEach((f, i) => {
      const g = ctx.createLinearGradient(...f[0], ...f[3]);
      const top = i === n - 1;
      g.addColorStop(0, colour(a, C.sh));
      g.addColorStop(0.45, colour(a, top ? '#3f8fa8' : '#3a6a90'));
      g.addColorStop(0.8, colour(a, top ? T.SHEEN.teal : '#4a7fae'));
      g.addColorStop(1, colour(a, T.SHEEN.violet));
      ctx.beginPath();
      leaf(f);
      ctx.fillStyle = g;
      ctx.fill('nonzero');
      ctx.strokeStyle = tint(a, C.deep, 0.75);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...lerp2(f[0], f[1], 0.6));
      ctx.quadraticCurveTo(...f[2], ...lerp2(f[2], f[3], 0.8));
      ctx.strokeStyle = tint(a, T.SHEEN.lt, top ? 0.75 : 0.3);
      ctx.lineWidth = sc(0.7);
      ctx.lineCap = 'round';
      ctx.stroke();
    });
    // (the ring on it)
    const c = lerp2(feathers[1][1], feathers[3][1], 0.5);
    const hw = Math.hypot(feathers[3][1][0] - feathers[0][1][0], feathers[3][1][1] - feathers[0][1][1]) / 2 + sc(T0.w) * 0.56;
    const q = ang + Math.PI / 2;
    for (const [w, col] of [[sc(3), T.out], [sc(1.9), colour(a, T.GOLD.base)], [sc(0.6), colour(a, T.GOLD.hi)]]) {
      ctx.beginPath();
      ctx.moveTo(c[0] - Math.cos(q) * hw, c[1] - Math.sin(q) * hw);
      ctx.quadraticCurveTo(c[0] + Math.cos(ang) * sc(1.6), c[1] + Math.sin(ang) * sc(1.6), c[0] + Math.cos(q) * hw, c[1] + Math.sin(q) * hw);
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  // ---------- Effects: sparkles, a gust, notes for a call, loose feathers, dust, speed lines ----------
  // (a plump little four-pointed star, its points round)
  const star = (ctx, x, y, r, an, fill) => {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const rr = i % 2 ? r * 0.46 : r;
      const q = an + (i * Math.PI) / 4;
      pts.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr]);
    }
    poly(ctx, ring(pts, 4));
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
  const note = (ctx, x, y, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.75, -0.4, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + r * 0.7, y - r * 3, r * 0.35, r * 3);
    ctx.beginPath();
    ctx.moveTo(x + r * 1.05, y - r * 3);
    ctx.quadraticCurveTo(x + r * 2.2, y - r * 2.4, x + r * 1.6, y - r * 1.4);
    ctx.lineWidth = r * 0.35;
    ctx.strokeStyle = fill;
    ctx.stroke();
  };
  const feather = (ctx, x, y, r, an, fill) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(an);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.38, 0, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#d6cbe6';
    ctx.lineWidth = Math.max(0.3, r * 0.12);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
    ctx.restore();
  };
  const spot = (sk, what) => {
    if (what === 'beak') return add(sk.beakTip, [sc(3), 0]);
    if (what === 'keys') return add(sk.keys.at, [-Math.sin(sk.keys.sw) * sc(12), Math.cos(sk.keys.sw) * sc(12)]);
    if (what === 'wing') return sk.wings.near.tip;
    if (what === 'feet') return lerp2(sk.legs.legN.P, sk.legs.legF.P, 0.5);
    if (what === 'body') return add(sk.pivot, [0, sc(6)]);
    return sk.hp;
  };
  function drawFx(ctx, m, a) {
    const sk = a.bk;
    const mv = a.bdMove?.mv;
    const t = a.bdMove?.t ?? 0;
    if (a.mkLost) {
      ctx.save();
      ctx.translate(...a.mkLost.p);
      ctx.rotate(a.mkLost.q);
      ctx.scale(1.35, 1.35);
      drawKey(ctx, 'fill', 0, 1);
      ctx.restore();
      const u = a.mkIdle.t;
      const tg = (u - 0.49) / 0.3;
      if (tg > 0 && tg < 1) {
        ctx.save();
        ctx.globalAlpha = 1 - tg;
        for (const [dx, dy] of [[-4, -4], [0, -7], [4, -4]]) star(ctx, sc(13) + sc(dx) * (0.6 + tg), sc(dy) * (0.6 + tg) - sc(1), sc(1.3), tg, '#fff6cf');
        ctx.restore();
      }
    }
    const twinkle = (x, y, g, r) => {
      ctx.save();
      ctx.globalAlpha = Math.sin(Math.PI * g) ** 0.6;
      star(ctx, x, y, r * (0.5 + 0.6 * Math.sin(Math.PI * g)), g * 1.2, '#ffffff');
      star(ctx, x + r * 1.2, y - r * 0.9, r * 0.42 * Math.sin(Math.PI * g), -g, '#ffe48a');
      ctx.restore();
    };
    const kg = a.mkIdle ? since(a.mkIdle.D.keyGlint, a.mkIdle.t, 0.6) : -1;
    if (kg >= 0) twinkle(sk.keys.at[0] + sc(0.5), sk.keys.at[1] + sc(5), kg, sc(3.5));
    const coin = a.mkOwn?.coin ?? 0;
    if (coin > 0.03) {
      const p = add(sk.beakTip, [sc(1), sc(0.6)]);
      ctx.save();
      ctx.translate(...p);
      drawCoin(ctx, 1.15 * coin);
      ctx.restore();
      const cg = since(mv?.glint, t, 0.36);
      if (cg >= 0) twinkle(p[0] + sc(2), p[1] - sc(2.4), cg, sc(3.8));
    }
    if (!mv) return;
    ctx.save();
    // (the keys' way over: a soft gold sweep, fading back along it)
    if (mv.trail && t > mv.trail[0] && t < mv.trail[1] + 0.12 && sk.keys.g > 0.5) {
      const e = sk.keys.sw + Math.PI / 2;
      const fade = clamp((mv.trail[1] + 0.12 - t) / 0.14, 0, 1);
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(sk.keys.at[0], sk.keys.at[1], sc(11), e - (i + 1) * 0.26, e - i * 0.26 + 0.02);
        ctx.strokeStyle = `rgba(255,${222 - i * 6},${140 + i * 10},${0.75 * (1 - i / 7) * fade})`;
        ctx.lineWidth = sc(5.4 * (1 - i / 8));
        ctx.lineCap = 'butt';
        ctx.stroke();
      }
    }
    for (const s0 of mv.spark ?? []) {
      const sp = since([s0], t, 0.22);
      if (sp < 0) continue;
      const [sx, sy] = spot(sk, mv.sparkAt);
      const e = 1 - (1 - sp) ** 3;
      ctx.globalAlpha = 1 - sp;
      star(ctx, sx, sy, H * 0.1 * (0.5 + 0.7 * e), sp * 0.8, '#ffffff');
      star(ctx, sx, sy, H * 0.05 * (0.5 + 0.7 * e), sp * 0.8 + 0.4, '#fff2a8');
      for (let i = 0; i < 4; i++) {
        const q = (i * TAU) / 4 + 0.6;
        star(ctx, sx + Math.cos(q) * H * 0.14 * e, sy + Math.sin(q) * H * 0.14 * e, H * 0.026, q, i % 2 ? '#ffc8de' : '#fff6c8');
      }
    }
    for (const g0 of mv.gust ?? []) {
      const gp = since([g0], t, 0.3);
      if (gp < 0) continue;
      const [gx, gy] = sk.wings.near.tip;
      ctx.globalAlpha = (1 - gp) * 0.8;
      ctx.strokeStyle = '#ffffff';
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.lineWidth = sc(0.9);
        ctx.beginPath();
        const y = gy + sc((i - 1) * 3);
        ctx.arc(gx + sc(4 + gp * 10), y, sc(3 + i), -0.9, 0.9);
        ctx.stroke();
      }
    }
    for (const n0 of mv.sing ?? []) {
      const np = since([n0], t, 0.7);
      if (np < 0) continue;
      const [nx, ny] = sk.beakTip;
      ctx.globalAlpha = 1 - np;
      if (P.call === 'hoot') {
        // a hoot: soft rings rolling out
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = sc(0.9);
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.arc(nx, ny, sc(3 + np * 9 + i * 3), -0.7, 0.7);
          ctx.stroke();
        }
      } else note(ctx, nx + sc(2 + np * 6), ny - sc(np * 9), sc(P.call === 'quack' ? 1.4 : 1.1), P.call === 'quack' ? '#fff2a8' : '#ffc8de');
    }
    for (const f0 of mv.feathers ?? []) {
      const fp = since([f0], t, 0.9);
      if (fp < 0) continue;
      ctx.globalAlpha = 1 - fp;
      const [cx, cy] = sk.pivot;
      for (let i = 0; i < 3; i++) {
        const dir = -2.2 + i * 1.1;
        feather(ctx, cx + Math.cos(dir) * sc(6 + fp * 8), cy - sc(4) + Math.sin(dir) * sc(4) + fp * sc(6), sc(1.8), Math.sin(fp * 6 + i) * 0.8, '#f3eefa');
      }
    }
    for (const [d0, where] of mv.dust ?? []) {
      const dp = since([d0], t, 0.4);
      if (dp < 0) continue;
      const [gx] = spot(sk, where);
      const e = 1 - (1 - dp) ** 2;
      for (let i = 0; i < 4; i++) {
        const dir = i < 2 ? -1 : 1;
        puffAt(ctx, gx + dir * sc(2 + (i % 2) * 3) * (0.4 + e), -sc(1 + (i % 2)) - e * sc(2.4), sc(1.3 + (i % 2) * 0.6) * (0.6 + 0.6 * e), (1 - dp) * 0.85);
      }
    }
    if (mv.lines && t >= mv.lines[0] && t <= mv.lines[1]) {
      const k = (t - mv.lines[0]) / (mv.lines[1] - mv.lines[0]);
      ctx.globalAlpha = 0.7 * (1 - k);
      ctx.strokeStyle = '#ffffff';
      ctx.lineCap = 'round';
      ctx.lineWidth = sc(0.9);
      for (let i = 0; i < 3; i++) {
        const y = sk.pivot[1] + sc((i - 1) * 4);
        ctx.beginPath();
        ctx.moveTo(sk.pivot[0] - sc(13) - sc(6) * k, y);
        ctx.lineTo(sk.pivot[0] - sc(23) - sc(10) * k, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st) {
    if (m.act && BIRD_MOVES[m.act.name]) {
      const mv = BIRD_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lengthOf(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    if (a.ph.antic > 0 || a.ph.since >= 0) {
      if (!st.bdAtk) {
        const pool = m.def.moves ?? POOL;
        st.bdN = (st.bdN ?? m.uid) + 1;
        st.bdPick = m.move ?? pool[st.bdN % pool.length];
      }
      st.bdAtk = true;
      const mv = BIRD_MOVES[st.bdPick];
      if (mv) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    } else st.bdAtk = false;
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lengthOf(BIRD_MOVES.hurt)) return [BIRD_MOVES.hurt, a.hurtAgo, 1];
    const gl = a.now - (m.gloatAt ?? -9);
    if (m.hp > 0 && gl >= 0 && gl < lengthOf(BIRD_MOVES.flutter)) return [BIRD_MOVES.flutter, gl, 1];
    return [null, 0, 0];
  }
  const live = (name, draw) => ({ name, draw });
  const seq = [
    live('wingF', (ctx, a, mode) => drawWing(ctx, a, mode, 'far')),
    live('tail', drawTail),
    live('legF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'legF')),
    live('body', drawBody),
    live('legN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'legN')),
    live('neck', drawNeck),
    live('ribbon', drawRibbon),
    live('keys', (ctx, a, mode) => drawKeys(ctx, a, mode, false)),
    live('head', drawHead),
    live('wingN', (ctx, a, mode) => drawWing(ctx, a, mode, 'near')),
    live('keysUp', (ctx, a, mode) => drawKeys(ctx, a, mode, true)),
  ];
  const parts = [...seq.map((p) => ({ name: p.name, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => p.draw(ctx, a, 'line') })), ...seq.map((p) => ({ name: `${p.name}~b`, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => p.draw(ctx, a, 'fill') }))];
  const rig = makeRig({
    w: Math.ceil(bodyLen * 3 + sc(40)),
    h: Math.ceil(H * 1.6 + sc(P.flyH)),
    soft: true,
    stride,
    recover: 1.4,
    springs: Object.fromEntries(CH.map((c) => [c, c === 'beak' ? [420, 30] : c === 'head' || c === 'reach' ? [200, 24] : c === 'wingN' || c === 'wingF' ? [190, 22] : [170, 21]])),
    walkStiff: { x: [400, 36], lift: [900, 60], pitch: [400, 38], head: [260, 28] },
    fast: CH.filter((c) => !['head', 'tailUp', 'spread', 'fluff'].includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.bdActive),
    kick: { pitch: -40, head: 40, fluff: 4 },
    turnKick: { pitch: 14 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      const dt = Math.max(1e-3, a.dt);
      const odo = m.odo ?? 0;
      const raw = Math.min(400, Math.abs(odo - (st.bdOdo ?? odo)) / dt);
      st.bdOdo = odo;
      st.bdV = (st.bdV ?? 0) + (raw - (st.bdV ?? 0)) * Math.min(1, dt * 5);
      const v = st.bdV;
      // (its real steps a second each foot, for the walk-pace check)
      a.gait = { run: 0, cadence: v / cycle(0), k: 1 };
      const flyGoal = 0; // (too proud to hurry: it struts everywhere; only its moves take wing)
      st.bdFly = (st.bdFly ?? 0) + (flyGoal - (st.bdFly ?? 0)) * Math.min(1, dt * 3);
      st.bdU = ((st.bdU ?? 0) + (v / cycle(0)) * dt * (1 - st.bdFly)) % 1;
      // Standing about: breathing, quick glances (birds look in little jerks, then hold), a tail
      // flick now and then, a fluff and settle; an owl tilts its head this way and that.
      const breath = Math.sin(t * 3);
      const rnd = (n) => {
        const q = Math.sin(n * 12.9898 + (m.uid % 97) * 78.233) * 43758.5453;
        return q - Math.floor(q);
      };
      const per = 3.6;
      const blk = Math.floor(t / per);
      const turn = smoothstep(((t / per) % 1) / 0.12);
      const look = lerp(rnd(blk - 1), rnd(blk), turn) * 2 - 1;
      a.bdTilt = P.head.disc ? lerp(rnd(blk + 40), rnd(blk + 41), smoothstep(((t / per) % 1) / 0.25)) * 36 - 18 : 0;
      const flick = hold(t % 4.3, 1, 1.06, 1.12, 1.3);
      const fluffUp = hold(t % 12, 5, 5.4, 5.9, 6.6);
      const idle = {
        x: 0, lift: breath * 0.12, hop: 0, pitch: -2, crouch: 0, sit: 0, sleep: 0, fluff: fluffUp * 0.7, reach: 0, head: look * 5 - 2, beak: 0,
        wingN: fluffUp * 0.15, wingF: fluffUp * 0.15, flap: 0, tailUp: flick * 18, spread: fluffUp * 0.4, talon: 0, hover: 0,
      };
      const walk = { ...idle, fluff: 0, head: -1, wingN: 0, wingF: 0, tailUp: 0, spread: 0 };
      const [mv, mt, anticW] = moveNow(m, a, st);
      const base = {};
      for (const c of CH) base[c] = idle[c] * (1 - a.walkW) + walk[c] * a.walkW;
      base.x /= H;
      base.hop /= H;
      for (const c of OWN) base[c] = 0;
      let out = mv ? poseAt(mv, mt, base) : { ...base };
      // The habits: one at a time, a pause between, only while it truly stands about, and only one its rest is long
      // enough for.
      const now = a.now ?? t;
      const free = !mv && m.hp > 0 && !m.pose && !m.habit && !m.cine && !m.talking && !((m.aggroUntil ?? 0) > now) && (a.hurtAgo ?? 9) > 0.5 && a.walkW < 0.08;
      st.mkCalm = lerp(st.mkCalm ?? 0, free ? 1 : 0, Math.min(1, dt * (free ? 7 : 11)));
      let I = st.mkIdle ?? null;
      if (I && st.mkCalm < 0.03 && !free) I = null;
      if (I?.name && now - I.t0 > lengthOf(IDLES[I.name])) I = { name: null, until: now + 1.5 };
      if (I && !I.name && now >= I.until) {
        const left = typeof m.restUntil === 'number' ? m.restUntil - now : Infinity;
        st.mkOrd ??= (m.uid ?? 0) % IDLE_ORDER.length;
        const n = IDLE_ORDER.findIndex((_, i) => lengthOf(IDLES[IDLE_ORDER[(st.mkOrd + i) % IDLE_ORDER.length]]) + 0.15 <= left);
        if (free && n >= 0) {
          I = { name: IDLE_ORDER[(st.mkOrd + n) % IDLE_ORDER.length], t0: now };
          st.mkOrd += n + 1;
        } else I = { name: null, until: now + 0.4 };
      }
      if (!I && free) I = { name: null, until: now + 0.8 };
      st.mkIdle = I;
      a.mkIdle = null;
      if (I?.name && st.mkCalm > 0.01) {
        const D = IDLES[I.name];
        const act = poseAt(D, now - I.t0, base);
        for (const c of Object.keys(out)) out[c] = lerp(out[c], act[c], st.mkCalm);
        a.mkIdle = { D, t: now - I.t0, k: st.mkCalm };
      }
      if (m.pose === 'perch') Object.assign(out, { sit: 1, fluff: 0.5 + breath * 0.05, pitch: 0, head: look * 6, wingN: 0, wingF: 0 });
      else if (m.pose === 'sleep') Object.assign(out, { sit: 1, sleep: 1, fluff: 0.8 + breath * 0.08, pitch: 4, head: 0, wingN: 0, wingF: 0, tailUp: -4 });
      else if (m.pose === 'hover') Object.assign(out, { hover: 1, pitch: -6, spread: 0.9 });
      if (m.hp <= 0) Object.assign(out, { sit: 1, pitch: 12, head: 20, wingN: 0.4, wingF: 0.4, fluff: 0.4, beak: 0.2, slide: 7, crown: -5, tilt: 30 });
      st.bdActive = Boolean(mv);
      a.bdMove = mv ? { mv, t: mt } : null;
      a.mkOwn = {};
      for (const c of OWN) a.mkOwn[c] = out[c] ?? 0;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = out.x * H;
      res.hop = out.hop * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a);
      const own = a.mkOwn ?? {};
      const trot = a.bk.gw * Math.sin(TAU * 2 * a.bk.stepU - 1);
      const bl = (a.t + (m.uid ?? 0) * 0.7) % 3.8;
      const want = m.hp <= 0 ? 'ouch' : a.bdMove ? faceAt(a.bdMove.mv, a.bdMove.t) ?? 'set' : (a.mkIdle?.k > 0.5 && faceAt(a.mkIdle.D, a.mkIdle.t)) || 'calm';
      const F = (a.mo.rig.mkFace ??= { name: want, via: 0 });
      // (to or from a shut eye by way of its lids half down)
      if (want !== F.name) {
        if (SHUT.includes(want) !== SHUT.includes(F.name) && want !== 'ouch') F.via = a.t + 0.06;
        F.name = want;
      }
      a.mkFace = a.t < F.via && F.via - a.t < 1 ? 'half' : want === 'calm' && bl < 0.24 ? (bl < 0.06 || bl > 0.17 ? 'half' : 'blink') : want;
      a.mkCrown = [(own.crown ?? 0) + Math.max(0, trot) * 1.3, (own.tilt ?? 0) * D2R + trot * 0.045, own.slide ?? 0];
      const st = a.mo.rig;
      const dt = clamp(a.dt ?? 0, 0, 0.05);
      const at = a.bk.at(HANG);
      const px = at[0] + (m.odo ?? 0);
      const K = (st.mkKeys ??= { x: px, y: at[1], vx: 0, vy: 0, w: KEYS.map(() => [0, 0]) });
      if (dt > 0) {
        const vx = clamp((px - K.x) / dt, -200, 200);
        const vy = clamp((at[1] - K.y) / dt, -200, 200);
        const ax = clamp((vx - K.vx) / dt, -700, 700);
        const ay = clamp((vy - K.vy) / dt, -700, 700);
        K.x = px;
        K.y = at[1];
        K.vx = vx;
        K.vy = vy;
        K.w.forEach((f, i) => {
          f[1] += (-f[0] * (90 + i * 16) - f[1] * 5 + ax * 0.03 + ay * 0.02 * (i - 1) + clamp(vx, 0, 30) * 0.2 + trot * (14 + i * 5)) * dt;
          f[0] = clamp(f[0] + f[1] * dt, -0.8, 0.8);
        });
      }
      // (in its beak, the bunch swings as one, close together, and looks as big as it feels)
      const g = clamp(own.grab ?? 0, 0, 1);
      const sw = (own.swing ?? 0) * D2R;
      const rub = a.mkIdle?.D.rub && a.mkIdle.t > a.mkIdle.D.rub[0] && a.mkIdle.t < a.mkIdle.D.rub[1] ? Math.sin(a.mkIdle.t * 15) * 0.16 : 0;
      const hold0 = lerp2(a.bk.hp, a.bk.beakTip, 0.84);
      a.bk.keys = { at: lerp2(at, hold0, smoothstep(g)), g, sw, big: 1 + 0.5 * g, q: KEYS.map((k, i) => k.q * (1 - 0.35 * g) + K.w[i][0] * (1 - 0.6 * g) + sw + rub) };
      // (the silver key off its ring: down, a bounce, flat on the floor; up in its beak, and back on)
      a.mkLost = null;
      if (a.mkIdle?.D.lose && a.mkIdle.k > 0.5) {
        const u = a.mkIdle.t;
        const from = add(at, [sc(2), sc(3)]);
        const lie = [sc(19), -sc(1.4)];
        if (u > 0.25 && u < 2.12) {
          const f = clamp((u - 0.25) / 0.24, 0, 1);
          const b = clamp((u - 0.49) / 0.34, 0, 1);
          let p = [lerp(from[0], sc(13), f) + sc(6) * b, lerp(from[1], lie[1], f * f) - Math.sin(Math.PI * b) * sc(5)];
          let q = -0.4 - (Math.PI / 2 - 0.4) * f - TAU * smoothstep(b);
          const up = smoothstep((u - 1.5) / 0.12);
          p = lerp2(p, a.bk.beakTip, up);
          q = lerp(q, -TAU, up);
          a.mkLost = { p: lerp2(p, from, smoothstep((u - 1.98) / 0.14)), q };
        }
      }
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, m, a),
  });
  const still = () => ({ w: Math.ceil(bodyLen * 3 + sc(40)), h: Math.ceil(H * 1.6 + sc(P.flyH)), res: 3, shapes: [E(bodyLen * 1.5, H * 1.6 + sc(P.flyH) - hb, bodyLen * 0.5, sc(7), C.base), E(bodyLen * 1.5 + sc(7), H * 1.6 + sc(P.flyH) - hb - sc(12), sc(P.head.rx), sc(P.head.r), C.base)] });
  return { rig, still, stride, speed: walkSpeed, H, w: Math.round(bodyLen * 1.5), h: Math.round(H * 1.1), moves: P.moves };
}

export const BIRD_ARTS = {};
export const BIRD_DEFS = {};
for (const kind of BIRD_KINDS) {
  const r = birdRig(kind);
  BIRD_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  BIRD_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves };
}
