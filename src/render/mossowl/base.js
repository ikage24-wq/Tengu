// Moss Owlet's base: a copy of the owl base (render/mobs/blankbird.js), made 2026-12-12 by tools/studio/new-monster.mjs.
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
// The Moss Owlet's own moves (OWLET_MOVES, 2026-12-12, the player: "Yes, go to moves"), none of the base's: Fledgling
// Pounce, Flusterflap, Hoo Lament; its flinch when hit and its brace (an owl's threat display). Poses (m.pose): perch
// (settled down, fluffed), sleep (head tucked), hover.

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { sprite } from '../pixel.js';
import { legDefs as legDefsOf, placeLeg, legDrawer } from '../mobs/blankquad.js';
import { FK, T as HT, drawHead as paintHead, drawTuft, drawSprout, eyeAt } from './head.js';
import { drawPiece } from '../bossart/kit.js';
import { shown, noLines, PARTVIEW } from '../partview.js';
import { bodyPiece, wingPiece, tailPiece, footPiece, drawLeg as drawLegLive } from './body.js';

// (the Moss Owlet's own soft ink, from its down's deepest blue-grey: never the base's dark plum)
const OUTLINE = HT.out;
const D2R = Math.PI / 180;
// its rain-cloud blue-grey down (lt, base, sh, deep), its peach beak, its pink toes
const C = { lt: HT.DOWN.lt, base: HT.DOWN.base, sh: HT.DOWN.sh1, deep: HT.DOWN.sh2, guide: HT.DOWN.sh1, beak: HT.BEAK.base, beakSh: HT.BEAK.sh, leg: '#f0b4a6' };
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
  scale: 1,
  gait: 'hop',
  body: [[8.6, -3.4], [6.6, -7.2], [2, -9], [-3.6, -8.4], [-8.4, -6], [-11.4, -2.6], [-11, 0.8], [-8.4, 4.2], [-3.8, 6.6], [1.8, 7.2], [6.6, 5.4], [9.4, 1.4]],
  breast: [6, 2.6, 4.6],
  neck: { base: [6.4, -5.4], len: 3.2, ang: -62 },
  head: { r: 8, rx: 8.4 },
  beak: { kind: 'cone', at: [7.6, 0.6], len: 4.4, h: 3.4 },
  wing: { root: [3, -4.4], far: [-1.4, -1.2], fold: [-220, 5.4, 18, 8.4], up: [-104, 5.6, 4, 9.6], w: [6, 6.8, 2.6], feathers: 4 },
  leg: { top: [0.4, 3], bones: [[2.2, 3.2], [-1.8, 3.6], [0.7, 3.8]], w: [5, 3, 1.5, 1.4] },
  far: [-1.6, -0.5],
  foot: { kind: 'toes', toe: 2.6, up: 0.7 },
  tail: { root: [-10.4, -1.6], ang: 194, len: 8.4, w: 3.4, n: 3, spread: 9 },
  flap: 5.2,
  flyH: 16,
  flyPitch: -6,
  moves: ['peck', 'wingSlap', 'call'],
  call: 'chirp',
};
const DUCK = {
  name: 'Duck',
  scale: 1.08,
  gait: 'waddle',
  body: [[9.6, -3], [7.6, -6.4], [2, -7.6], [-4.6, -7.4], [-10.2, -6.2], [-13.6, -4.6], [-13.4, -1.4], [-10.6, 2.8], [-4.4, 5.2], [2.6, 5.6], [8.2, 4.4], [10.8, 0.8]],
  breast: [7.2, 1.8, 5],
  neck: { base: [7.6, -5], len: 4.6, ang: -76 },
  head: { r: 7.6, rx: 8 },
  beak: { kind: 'bill', at: [7.2, 1.4], len: 6.8, h: 3.4 },
  wing: { root: [2.6, -3.8], far: [-1.4, -1.2], fold: [-210, 6.2, 14, 9.4], up: [-100, 6, 2, 10.4], w: [6.4, 7, 2.8], feathers: 4 },
  leg: { top: [-1.4, 2.4], bones: [[1.8, 2.6], [-1.4, 2.6], [0.5, 2.4]], w: [5.6, 3.4, 2, 1.8] },
  far: [-1.8, -0.5],
  foot: { kind: 'web', toe: 4, up: 0.7 },
  tail: { root: [-12.8, -3.6], ang: 196, len: 5.2, w: 3.6, n: 3, spread: 6 },
  flap: 4.2,
  flyH: 14,
  flyPitch: -4,
  moves: ['peck', 'wingSlap', 'call'],
  call: 'quack',
};
// (an owl stands upright: a round barrel, the big head right on top, the wings hanging down its
// sides, the tail drooping short behind)
// The Moss Owlet (2026-12-12): an owlet chick, not a grown owl. Its big round head (painted, head.js: about 16 px wide,
// 14 tall) sits straight on a round downy body with no neck to speak of, about as wide as the head; short fluffy
// feathered legs, big pink toes; stubby wings; a little stub of a tail. About 26 px standing.
const OWL = {
  name: 'Moss Owlet',
  scale: 1,
  gait: 'walk',
  body: [[6.4, -4.4], [3.6, -6.2], [0, -6.6], [-4, -6.2], [-7.2, -4.2], [-8.6, -0.8], [-8.2, 2.4], [-6, 4.8], [-1.8, 5.9], [3, 5.7], [6.6, 3.8], [8.3, 0.4]],
  breast: [3.6, 1.4, 5.4],
  neck: { base: [0.3, -5.4], len: 2.4, ang: -88 },
  head: { r: 18.8 * FK, rx: 21.6 * FK, disc: true },
  beak: { kind: 'hook', at: [2.4, 1.4], len: 1.4, h: 1.6 },
  wing: { root: [-1.6, -2.6], far: [-1, -0.8], fold: [-250, 3.6, 10, 4.2], up: [-102, 4.2, 4, 6.4], w: [5, 5.6, 2.6], feathers: 4 },
  leg: { top: [0.4, 2.8], bones: [[0.9, 1.8], [-0.7, 1.8], [0.3, 1.5]], w: [4.8, 4.2, 3.2, 2.6] },
  far: [-1.6, -0.5],
  foot: { kind: 'talons', toe: 2.4, up: 0.5 },
  tail: { root: [-6.4, 4], ang: 150, len: 2.4, w: 2.4, n: 3, spread: 6 },
  flap: 2.9,
  flyH: 10,
  flyPitch: 20,
  moves: ['swoop', 'wingSlap', 'call'],
  call: 'hoot',
};
export const BIRD_PRESETS = { songbird: SONGBIRD, duck: DUCK, owl: OWL };
// (only the owl is built in this copy: it's the Moss Owlet's own)
export const BIRD_KINDS = ['owl'];

// ---------- The Moss Owlet's moves (units: x, hop in body heights; lift in px; angles in degrees) ----------
// pitch: + nose down; reach: the head pushed forward (0..1); wingN/wingF: the wings opened (0 folded .. 1 raised, past
// halfway they come forward round it; - tucked in tight); flap: beating them; whirr: beating fast and small, a
// fluster; talon: its feet thrust out in front, an owl striking feet first; tailUp: + up; the rest as its acts' (the
// gaze gx gy, perk of its leaves, lid, shake, tilt). (Side on, a wing raised past straight up hides behind its big
// head: its flapping is drawn round the forward half, where it shows.) Each move is the owlet's own, a fledgling owl that has caught the
// woods' sadness: `face` its face through the wind-up, `faces` [from, face] after; `fx` its effects (drawFx);
// `windBob` an owl's peer-bob while it winds up (its head dipping side to side to judge how far you are).
export const OWLET_MOVES = {
  // Fledgling Pounce: an owl strikes feet first, and so does this one, as well as a chick can. It peers at you,
  // bobbing its head to judge the distance, crouched and its tail up; then a flapping leap, its feet thrown out in
  // front, talons first; it drops on you, lands in a heap, wobbles and shakes its down straight, puffs its chest out,
  // proud, and flutters back to its spot.
  pounce: {
    anticT: 0.45,
    face: 'cross',
    windBob: 7,
    keys: [
      [0, { crouch: 0.75, pitch: 12, head: -4, reach: 0.2, wingN: 0.3, wingF: 0.3, tailUp: 16, gx: 0.4, gy: 0.25, perk: 0.5, fluff: 0.15 }],
      [0.12, { x: 0.1, hop: 0.42, crouch: 0, pitch: -14, head: -6, wingN: 0.62, wingF: 0.38, flap: 0.85, talon: 0.4, tailUp: 8, gx: 0.3, gy: 0.3, perk: -0.6, fluff: 0.3 }, 'io'],
      [0.2, { x: 0.3, hop: 0.5, pitch: -26, head: -10, wingN: 0.66, wingF: 0.4, flap: 0.7, talon: 1, tailUp: 22, gx: 0.3, gy: 0.5, perk: -0.9, fluff: 0.3 }, 'io'],
      [0.29, { x: 0.42, hop: 0, crouch: 0.15, pitch: -12, head: -4, wingN: 0.6, wingF: 0.38, talon: 1, tailUp: 14, perk: 0.7, fluff: 0.4 }, 'in'],
      [0.38, { x: 0.42, crouch: 0.7, pitch: 16, head: 12, tilt: -8, wingN: 0.55, wingF: 0.5, talon: 0.2, tailUp: 20, perk: 1.1, fluff: 0.7 }, 'out'],
      [0.52, { x: 0.41, crouch: 0.45, pitch: 7, head: 6, tilt: 9, wingN: 0.3, wingF: 0.25, fluff: 0.45, shake: 0.6 }, 'io'],
      [0.68, { x: 0.4, crouch: 0.15, pitch: -5, head: -9, wingN: 0.15, wingF: 0.1, tailUp: 14, perk: 0.4, fluff: 0.35, lift: 0.6 }, 'io'],
      [0.86, { x: 0.3, hop: 0.2, pitch: -6, wingN: 0.58, wingF: 0.38, flap: 0.8, tailUp: 8, fluff: 0.2 }, 'out'],
      [1.02, { x: 0.03, hop: 0, crouch: 0.3, pitch: 4, wingN: 0.2, wingF: 0.2, tailUp: 10, fluff: 0.2 }, 'in'],
      [1.3, {}, 'io'],
    ],
    faces: [[0, 'wide'], [0.36, 'hurt'], [0.52, 'cross'], [0.64, 'happy'], [0.88, 'calm']],
    fx: { tufts: [[0.1, 'wings', 3], [0.36, 'feet', 4]], moss: [0.29, 1.02], trail: [0.08, 0.3] },
  },
  // Flusterflap: a chick's tantrum. It puffs right up, trembling, its wings tucked tight and its leaves down; then it
  // flaps at you as hard as it can, eyes squeezed shut, bouncing on its toes and rocking side to side, down flying
  // off it in tufts; runs out of puff, and stands there huffing, sniffly.
  fluster: {
    anticT: 0.4,
    face: 'cross',
    keys: [
      [0, { crouch: 0.4, fluff: 0.75, pitch: 6, head: 6, wingN: -0.35, wingF: -0.35, perk: -0.5, tailUp: 12, shake: 0.25, lid: 0.2 }],
      [0.1, { x: 0.06, hop: 0.1, crouch: 0, wingN: 0.6, wingF: 0.5, flap: 0.5, whirr: 0.5, pitch: -8, head: -6, fluff: 0.9, perk: 1 }, 'io'],
      [0.18, { x: 0.12, hop: 0.02, wingN: 0.56, wingF: 0.54, flap: 1, whirr: 1, pitch: 8, head: 8, tilt: 7, fluff: 0.9, perk: 0.6 }, 'io'],
      [0.3, { x: 0.16, hop: 0.09, wingN: 0.62, wingF: 0.54, flap: 1, whirr: 1, pitch: -6, head: -6, tilt: -7, fluff: 0.9, perk: 1 }, 'io'],
      [0.42, { x: 0.18, hop: 0.02, wingN: 0.56, wingF: 0.54, flap: 1, whirr: 1, pitch: 7, head: 7, tilt: 6, fluff: 0.85, perk: 0.6 }, 'io'],
      [0.54, { x: 0.16, hop: 0.06, wingN: 0.52, wingF: 0.52, flap: 0.8, whirr: 0.7, pitch: -2, tilt: -3, fluff: 0.8, perk: 0.8 }, 'io'],
      [0.66, { x: 0.12, crouch: 0.3, pitch: 8, head: 10, wingN: 0.35, wingF: 0.3, fluff: 0.6, perk: -0.8 }, 'io'],
      [0.82, { x: 0.08, crouch: 0.2, lift: -0.4, pitch: 4, head: 6, wingN: 0.1, wingF: 0.1, fluff: 0.7, perk: -1, lid: 0.45 }, 'io'],
      [0.96, { x: 0.06, crouch: 0.28, lift: 0.4, fluff: 0.55, perk: -0.9, lid: 0.4 }, 'io'],
      [1.25, {}, 'io'],
    ],
    faces: [[0, 'hurt'], [0.64, 'sniffle'], [1.1, 'calm']],
    fx: { tufts: [[0.08, 'wings', 3], [0.22, 'wings', 3], [0.36, 'wings', 3], [0.5, 'wings', 2]] },
  },
  // Hoo Lament: the woods' sadness all at once. It wells up, its head hung and its lip wobbling, quivering; then
  // throws its head back and wails, a long sad "hoooo" rolling out at you in soft drooping sighs, tears flicked off
  // its eyes; a gulp of breath, one more "hoo", and it sags, spent and sniffling.
  lament: {
    anticT: 0.5,
    face: 'sniffle',
    keys: [
      [0, { pitch: 5, head: 12, crouch: 0.25, fluff: 0.35, perk: -1, gy: 0.45, lid: 0.15, shake: 0.12, tailUp: -4 }],
      [0.12, { pitch: -12, head: -24, reach: 0.25, lift: 1.4, fluff: 1, tailUp: 18, perk: 0.6, wingN: 0.3, wingF: 0.3, gy: -0.3 }, 'out'],
      [0.46, { pitch: -13, head: -27, reach: 0.3, lift: 1.6, fluff: 1, tailUp: 20, perk: 0.4, wingN: 0.35, wingF: 0.35, gy: -0.3, shake: 0.3 }, 'io'],
      [0.58, { pitch: -4, head: -8, lift: 0.6, fluff: 0.7, perk: -0.2, wingN: 0.15, wingF: 0.15 }, 'io'],
      [0.68, { pitch: -12, head: -24, reach: 0.25, lift: 1.4, fluff: 0.95, tailUp: 16, perk: 0.5, wingN: 0.3, wingF: 0.3, gy: -0.3 }, 'out'],
      [0.84, { pitch: -10, head: -20, reach: 0.2, lift: 1.2, fluff: 0.9, tailUp: 12, perk: 0.3, wingN: 0.25, wingF: 0.25, gy: -0.2, shake: 0.2 }, 'io'],
      [1, { pitch: 6, head: 14, crouch: 0.2, fluff: 0.4, perk: -1.1, gy: 0.4, tailUp: -6 }, 'io'],
      [1.4, {}, 'io'],
    ],
    faces: [[0, 'wail'], [0.54, 'sniffle'], [0.66, 'wail'], [0.95, 'sniffle'], [1.3, 'calm']],
    fx: { sigh: [[0.12, 0.5], [0.68, 0.86]], dew: [0.14, 0.3, 0.7] },
  },
  // Hit: a jolt, its down puffed right out and its leaves flung up, a tuft knocked off it; it shakes itself, sniffles.
  hurt: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.09, { x: -0.05, crouch: 0.1, pitch: -12, head: -16, fluff: 1, wingN: 0.32, wingF: 0.28, tailUp: 20, perk: 1.3, gy: -0.2 }, 'out'],
      [0.16, { x: -0.06, pitch: -4, head: -6, fluff: 0.85, wingN: 0.2, wingF: 0.18, perk: 0.5 }, 'io'],
      [0.3, { x: -0.04, fluff: 0.4, shake: 0.4, perk: -0.3 }, 'io'],
      [0.5, {}, 'io'],
    ],
    faces: [[0, 'hurt'], [0.3, 'sniffle'], [0.48, 'calm']],
    fx: { tufts: [[0.03, 'back', 3]] },
  },
  // Bracing (a string of blows it won't give way to any more, world/mobs.js BRACE): an owl's threat display. Its
  // down puffed right up, its wings brought out and round in front like a cloak, its head low and glaring, swaying
  // slowly from side to side to look as big as it can; then it lets it go.
  brace: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.12, { crouch: 0.25, pitch: 8, head: 10, fluff: 1, wingN: 0.62, wingF: 0.62, tailUp: 22, perk: 1.2, gy: 0.1 }, 'out'],
      [0.42, { x: 0.02, crouch: 0.3, pitch: 6, head: 8, tilt: 9, fluff: 1, wingN: 0.58, wingF: 0.64, tailUp: 22, perk: 1.1, gy: 0.1 }, 'io'],
      [0.72, { x: -0.02, crouch: 0.25, pitch: 8, head: 10, tilt: -9, fluff: 1, wingN: 0.64, wingF: 0.58, tailUp: 22, perk: 1.2, gy: 0.1 }, 'io'],
      [1.02, { x: 0.02, crouch: 0.3, pitch: 6, head: 8, tilt: 7, fluff: 1, wingN: 0.58, wingF: 0.64, tailUp: 20, perk: 1.1, gy: 0.1 }, 'io'],
      [1.25, { crouch: 0.1, pitch: 2, fluff: 0.5, wingN: 0.25, wingF: 0.25, tailUp: 8, perk: 0.2 }, 'io'],
      [1.5, {}, 'io'],
    ],
    faces: [[0, 'cross'], [1.3, 'calm']],
  },
};
export const OWLET_SHOW = ['pounce', 'fluster', 'lament', 'hurt', 'brace'];
const POOL = ['pounce', 'fluster', 'lament'];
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

const CH = ['x', 'lift', 'hop', 'pitch', 'crouch', 'sit', 'sleep', 'fluff', 'reach', 'head', 'beak', 'wingN', 'wingF', 'flap', 'whirr', 'tailUp', 'spread', 'talon', 'hover', 'yaw', 'tilt', 'gx', 'gy', 'perk', 'lid', 'shake'];
// Its life (2026-12-12, the player: "make the monsters have more life they feel lifeless now"). A fledgling owl of the
// mossy woods, sad-eyed and soft, a seedling growing out of its cap, acting like one. Its own channels: yaw (its head
// turned from its body: 1 facing us, past 1 right round, looking behind it, drawn mirrored), tilt (a head cock, deg),
// gx/gy (its gaze, -1..1, + forward and down), perk (its sprout's leaves pricked up + or drooping -), lid (its lids heavy,
// 0..1), shake (a quick shimmy). Its own idle acts, one at a time with a rest between, keyed like a move's ([time,
// pose, ease]; pose: offsets on its standing pose), each with its blinks ([when, how slow]) and faces ([from, to, face]):
const ACT_REST = { yaw: 0, tilt: 0, gx: 0, gy: 0, perk: 0, lid: 0, shake: 0, pitch: 0, head: 0, crouch: 0, fluff: 0, wingN: 0, wingF: 0, tailUp: 0 };
const OWLET_ACTS = {
  // an owl's: a sound behind it, its tail flicking up and its eyes going first, its head swivelled right round to look
  // (its body hunched still and slim under it, as an owl on the alert goes), an owl's peer-bob, its head dipping one way and the other to judge how far off
  // it is, a slow blink, and back round with a little overshoot and its down settling
  lookBack: {
    keys: [
      [0, {}],
      [0.3, { gx: -0.55, gy: -0.05, tailUp: 14, perk: 0.3 }, 'io'],
      [0.85, { yaw: 1.8, gx: -0.2, tilt: 6, perk: 0.5, crouch: 0.14, tailUp: 18 }, 'io'],
      [1.15, { yaw: 1.8, gx: -0.25, gy: 0.15, tilt: -10, head: 7, perk: 0.4, crouch: 0.18, tailUp: 10 }, 'io'],
      [1.45, { yaw: 1.78, gx: -0.3, gy: -0.1, tilt: 9, head: -4, perk: 0.5, crouch: 0.12, tailUp: 10 }, 'io'],
      [1.8, { yaw: 1.75, gx: -0.35, gy: 0.1, tilt: -3, perk: 0.25, crouch: 0.14 }, 'io'],
      [2.25, { yaw: 1.8, gx: -0.1, tilt: 4, perk: 0.3, crouch: 0.1 }, 'io'],
      [2.8, { yaw: -0.06, gx: 0.15, tilt: 0, perk: 0, tailUp: 6, fluff: 0.2, shake: 0.35 }, 'io'],
      [3.05, { fluff: 0.05, shake: 0 }, 'io'],
      [3.4, {}, 'io'],
    ],
    blinks: [[1.95, 1.6]],
  },
  // something catches its eye: it cocks its head one way, then the other, its sprout's leaves pricking up
  tilt: {
    keys: [
      [0, {}],
      [0.25, { gx: 0.25, gy: -0.25, perk: 0.5 }, 'io'],
      [0.6, { yaw: 0.55, tilt: 20, gx: 0.15, gy: -0.2, perk: 1 }, 'out'],
      [1.25, { yaw: 0.55, tilt: 17, perk: 0.9 }],
      [1.65, { yaw: 0.6, tilt: -15, gx: -0.05, gy: -0.15, perk: 1 }, 'io'],
      [2.25, { yaw: 0.6, tilt: -13, perk: 0.8 }],
      [2.8, {}, 'io'],
    ],
    blinks: [[1.4, 1]],
  },
  // a night bird out in the daylight: its lids grow heavy, its head sinks, its leaves droop, it nods off... and starts
  // awake, wide-eyed, its leaves flicking up, and blinks it away
  doze: {
    keys: [
      [0, {}],
      [1.5, { lid: 0.5, pitch: 3, head: 8, perk: -0.7, crouch: 0.12, fluff: 0.3, gy: 0.2 }, 'io'],
      [2.7, { lid: 0.8, pitch: 6, head: 18, perk: -1, crouch: 0.25, fluff: 0.45, gy: 0.3 }, 'in'],
      [2.85, { lid: 0, pitch: -4, head: -8, perk: 1.2, fluff: 0.7, wingN: 0.18, wingF: 0.18, gy: -0.1 }, 'out'],
      [3.4, { lid: 0.05, pitch: -1, head: -2, perk: 0.4, fluff: 0.25, wingN: 0.03, wingF: 0.03 }, 'io'],
      [5, {}, 'io'],
    ],
    faces: [[2.8, 3.35, 'wide']],
    blinks: [[3.55, 1], [3.85, 1]],
  },
  // it fluffs its down right up, shimmies it out with its eyes squeezed, and settles, its leaves flopping
  fluff: {
    keys: [
      [0, {}],
      [0.35, { fluff: 1, perk: 0.3, lid: 0.35, wingN: 0.1, wingF: 0.1, pitch: -2 }, 'out'],
      [0.5, { fluff: 1, shake: 1, lid: 0.6, wingN: 0.1, wingF: 0.1 }],
      [1.1, { fluff: 0.95, shake: 1, lid: 0.6, wingN: 0.08, wingF: 0.08 }],
      [1.3, { fluff: 0.5, lid: 0.1, perk: -0.3 }, 'io'],
      [2.4, {}, 'io'],
    ],
  },
  // a leaf flops down over its eye: it peers up at it, then shakes its head to flick it back up
  sprout: {
    keys: [
      [0, {}],
      [0.45, { gy: -0.9, gx: -0.15, pitch: -3, head: -8 }, 'io'],
      [0.75, { gy: -0.9, gx: -0.2, perk: -1.6, pitch: -3, head: -8 }],
      [1.35, { gy: -0.7, gx: -0.1, perk: -1.6, head: -5 }],
      [1.5, { tilt: 12, head: -5, gy: -0.4 }, 'out'],
      [1.65, { tilt: -12, gy: -0.3 }, 'io'],
      [1.8, { tilt: 10, gy: -0.2 }, 'io'],
      [1.95, { tilt: -5, perk: 0.8 }, 'io'],
      [2.2, { perk: 0.4 }, 'io'],
      [3.4, {}, 'io'],
    ],
    blinks: [[2.35, 1]],
  },
  // it turns its head and looks straight at you a moment, a slow blink, a little tilt
  you: {
    keys: [
      [0, {}],
      [0.2, { gx: 0.2 }],
      [0.6, { yaw: 1, gy: 0.05, tilt: 3, perk: 0.3 }, 'io'],
      [1.9, { yaw: 1, tilt: 7, perk: 0.4 }, 'io'],
      [2.5, {}, 'io'],
    ],
    blinks: [[1.15, 2.2]],
  },
};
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
  return { dx: herm(-reach, reach, m, m, v), lift: liftH * Math.sin(Math.PI * v) ** 1.4, s: -1, v };
}

// ---------- One rig for a preset ----------
function birdRig(kind) {
  const P = BIRD_PRESETS[kind];
  const s = P.scale;
  const sc = (v) => v * s;
  // ---------- The Moss Owlet's own body and walk (2026-12-12) ----------
  // Units: the rig's px, its feet on the ground at y 0, facing right (x forward), y down. Its body is the painted egg
  // of down (body.js), its middle BH over the ground on short fluffy legs; its head (head.js) sits right on top.
  // Each place is given seen from the side and facing us, and brought round by a.turnF (0 side .. 1 facing us).
  const BH = 10.8;
  const H = BH + 8.4 + 7.9 + 4.4;
  // Its walk: a fledgling's careful steps along a branch. Short steps, each foot lifted clear and set down flat, the
  // weight rolled onto it (the body lowest just after it lands, riding up over it), the body tipping a touch forward
  // as it pushes off and settling back as the foot lands, the wings held a little out for balance and trimming with
  // each step, the head held steady (it lags the body a beat, never bobs on its own). A stride (two steps) covers
  // CYC px; both feet are down together at each change of foot (DUTY over a half), never both up.
  const CYC = 13;
  const DUTY = 0.6;
  const LIFT = 1.5;
  const stride = CYC;
  const walkSpeed = 26;
  const TOE_X = 7.4 * FK * 1.3;
  // (its places: [side view, facing us]; the near one comes round to our left, the far one to our right)
  const PL = {
    head: [[0.6, -8.4], [0, -8.4]],
    hipN: [[0.8, 2.6], [-2.6, 2.6]],
    hipF: [[-0.8, 2.2], [2.6, 2.6]],
    footN: [[0.6, 0], [-2.8, 0]],
    footF: [[-1, -0.5], [2.8, 0]],
    wingN: [[-1.8, -1.2], [-6.6, -1.6]],
    wingF: [[-4.0, -2.0], [6.6, -1.6]],
    tail: [[-6.6, 4.4], [0, 4]],
  };
  const placeOf = (k, f) => lerp2(PL[k][0], PL[k][1], f);
  // (the wings' angles, degrees, 90 pointing down: [side, facing us] folded, raised; the balance in a walk)
  const WA = {
    near: { fold: [124, 89], up: [-118, -150], walk: 16 },
    far: { fold: [132, 91], up: [-128, -30], walk: 12 },
  };
  const herm = (p0, p1, m0, m1, v) => {
    const v2 = v * v;
    const v3 = v2 * v;
    return (2 * v3 - 3 * v2 + 1) * p0 + (v3 - 2 * v2 + v) * m0 + (-2 * v3 + 3 * v2) * p1 + (v3 - v2) * m1;
  };
  // A foot at stride phase u: planted (moving back under it exactly as far as the body goes on, flat, the heel coming
  // up onto the toes at the end), then lifted, carried forward (the toes up a little) and set down flat ahead.
  function stepAt(u, ph) {
    const q = wrap(u - ph);
    const reach = (CYC * DUTY) / 2;
    if (q < DUTY) {
      const k = q / DUTY;
      return { dx: reach * (1 - 2 * k), lift: 0, roll: 12 * smoothstep((k - 0.74) / 0.26) };
    }
    const v = (q - DUTY) / (1 - DUTY);
    const m = (-2 * reach * (1 - DUTY)) / DUTY;
    const roll = v < 0.5 ? lerp(12, -8, smoothstep(v / 0.5)) : lerp(-8, 0, smoothstep((v - 0.5) / 0.5));
    return { dx: herm(-reach, reach, m, m, v), lift: LIFT * Math.sin(Math.PI * v) ** 1.2, roll };
  }

  function skeleton(S, a) {
    const st = a.mo.rig;
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    const f = clamp(a.turnF ?? 0, 0, 1);
    const w = a.walkW ?? 0;
    // (the walk's bounce goes on through a turn, its feet stepping all the way round; what sways one way (its rock,
    // sway, wings held out, tail flick) is a side view's, gone facing us, so the mirror's swap moves nothing)
    const gw = w;
    const gr = w * (1 - f ** 3);
    // (each foot's own place in its step: the two half a stride apart; the body's bounce keyed to the near foot's)
    const PH = (st.moPh ??= { N: st.moU ?? 0, F: wrap((st.moU ?? 0) + 0.5) });
    const du = st.moDu ?? 0;
    st.moDu = 0;
    const sxNow = a.turnSx ?? 1;
    if (st.moSx !== undefined && st.moSx !== sxNow) [PH.N, PH.F] = [PH.F, PH.N];
    PH.N = wrap(PH.N + du);
    PH.F = wrap(PH.F + du);
    // (the body's bounce on its own even beat, eased back into step with its feet after an early step: two bounces a
    // stride, so in step is within a half stride of the near foot)
    const near = wrap(PH.N - (st.moUb ?? PH.N) + 0.25) - 0.25;
    st.moUb = wrap((st.moUb ?? PH.N) + du + clamp(near, -du * 0.5, du * 0.5));
    const u = st.moUb;
    const sit = clamp(S.sit, 0, 1);
    const sleep = clamp(S.sleep, 0, 1);
    // (following a beat behind and settling, never snapping)
    const F = (st.bdF ??= {});
    const follow = (key, goal, k, c) => {
      const q = (F[key] ??= [goal, 0]);
      for (let n = 0; n < 2; n++) {
        q[1] += ((goal - q[0]) * k - q[1] * c) * (dt / 2);
        q[0] += q[1] * (dt / 2);
      }
      return q[0];
    };
    // the walk's own motion, all keyed to the stride (so it's in step, whatever the speed)
    const rise = 0.9 * (0.5 - 0.5 * Math.cos(TAU * 2 * (u - 0.1)));
    const rock = 2.4 * Math.sin(TAU * 2 * (u - 0.04));
    const sway = 0.3 * Math.sin(TAU * 2 * (u + 0.15));
    const trim = Math.sin(TAU * 2 * (u - 0.18));
    const tailKick = 7 * Math.sin(TAU * 2 * u - 1);
    // the body: on its legs, crouching, settling down over its feet to sit, hopping
    // (a quick shimmy, shaking its down out: its body a little from side to side, its head more)
    const wig = clamp(S.shake, 0, 1) * Math.sin((a.t ?? 0) * TAU * 8.5);
    let pH = BH - 0.5 + rise * gw + S.lift - clamp(S.crouch, 0, 1.2) * 2.6;
    pH = lerp(pH, 6.2, sit);
    const pivot = [S.x + sway * gr + wig * 0.35, -pH - S.hop];
    const th = (S.pitch * (1 - f) + rock * gr + wig * 1.6 * (1 - f)) * D2R;
    const at = (p) => add(pivot, rot(p, th));
    // the head: right on the body, held level as the body waddles under it (an owl's steady head) and a beat behind its
    // rise, cocked (tilt) and shimmying with a shake, reaching forward to peck, sunk into its down asleep
    const hy = follow('hy', rise * gw, 160, 16);
    const hp = add(at(placeOf('head', f)), [S.reach * 2.4 * (1 - f), (rise * gw - hy) * 0.8 + S.reach * 0.8 + sleep * 1.6]);
    const ha = follow('head', th * 0.05 + (S.head * (1 - f * 0.6) + sleep * 24 + (S.tilt + wig * 8) * (1 - f)) * D2R, 220, 23);
    const beakTip = add(hp, rot([3.2, 1.6], ha));
    // the legs and feet: stepping; planted while it sits (its feet hidden under its down)
    // A foot on the ground stays where it was set down: each frame it moves back under the body exactly as far as the
    // ground went by (pose: moStep, along the way it's drawn facing). Lifted, it's carried to a stride ahead the way
    // it's going, or back to its own place stepping round on the spot. Turning round mid-walk, it never walks
    // backwards: the game holds it where it is till its drawing faces us (world/mobs.js turnAndEase), and it steps
    // round meanwhile (the player 2026-12-12: "it did a moonwalk", then "now he just walks back"; tests/moonwalk.test.js).
    const FT = (st.moFt ??= {});
    const sx = sxNow;
    if (st.moSx !== undefined && st.moSx !== sx) {
      // (the mirror swaps facing us: the near foot is drawn where the far one was, so they trade places, each where
      // it stood on the ground, and their places in their steps with them, above)
      const n = FT.N;
      FT.N = FT.F && { ...FT.F, x: -FT.F.x, lx: -FT.F.lx };
      FT.F = n && { ...n, x: -n.x, lx: -n.lx };
    }
    st.moSx = sx;
    const ground = -(st.moStep ?? 0);
    st.moStep = 0;
    const dirS = (st.moDirS ??= 1);
    const amp = lerp(1, 0.55, f);
    const reach = ((CYC * DUTY) / 2) * amp * (st.moRk ?? 1) * clamp(w, 0, 1);
    const far = (CYC * DUTY) / 2 * 1.6;
    const legs = {};
    // (in a move it goes where its body goes (S.x): off the ground its feet go with it, thrust out in front striking
    // talons first; standing, they step after it)
    const airborne = S.hop > 0.6;
    for (const k of ['N', 'F']) {
      const base = add(placeOf(`foot${k}`, f), [S.x, 0]);
      const s = (FT[k] ??= { x: base[0], lx: base[0], down: true });
      // (a planted foot left too far behind, as one set down facing us when it turns back side on, steps now)
      if (w >= 0.02 && PH[k] < DUTY && (s.x - base[0]) * dirS < -((CYC * DUTY) / 2) * 1.15) PH[k] = DUTY;
      const q = PH[k];
      const g = stepAt(q, 0);
      let stepLift = 0;
      if (w < 0.02 && airborne) {
        // (off the ground in a move: carried with it, caught up quickly, no step to take)
        s.st = null;
        s.x += (base[0] - s.x) * Math.min(1, dt * 30);
        Object.assign(s, { down: true, lx: s.x });
      } else if (w < 0.02) {
        // Standing (or turning round where it stands): its feet stay where they are, never swivelling on the ground;
        // one left too far from its place takes a quick little step back under it, one foot at a time (the Gargoyle
        // Kid session's way, 2026-12-12)
        Object.assign(s, { down: true, lx: s.x });
        const other = FT[k === 'N' ? 'F' : 'N'];
        if (!s.st && Math.abs(s.x - base[0]) > ((CYC * DUTY) / 2) * 0.3 && !other?.st) s.st = { from: s.x, u: 0 };
        if (s.st) {
          s.st.u = Math.min(1, s.st.u + dt / 0.15);
          s.x = lerp(s.st.from, base[0], smoothstep(s.st.u));
          stepLift = LIFT * 0.8 * Math.sin(Math.PI * s.st.u);
          if (s.st.u >= 1) s.st = null;
        }
      } else if (q < DUTY) {
        s.st = null;
        s.down = true;
        s.x = clamp(s.x + ground, base[0] - far, base[0] + far);
      } else {
        s.st = null;
        if (s.down) Object.assign(s, { down: false, lx: s.x });
        const v = (q - DUTY) / (1 - DUTY);
        const tan = dirS * ((-2 * reach * (1 - DUTY)) / DUTY);
        s.x = herm(s.lx, base[0] + dirS * reach, tan, tan, v);
      }
      const roll = g.roll * dirS * w * (1 - f);
      const lift = (g.lift + Math.max(0, Math.sin(roll * D2R)) * TOE_X) * w;
      const tal = clamp(S.talon, 0, 1) * clamp(S.hop / 3, 0, 1);
      const foot = [s.x + tal * (k === 'N' ? 6.5 : 5.4) * (1 - f), base[1] - lift - stepLift - S.hop - tal * 2.4];
      const hip = at(placeOf(`hip${k}`, f));
      const ankle = add(foot, [0, -1.8]);
      legs[`leg${k}`] = { foot, ankle, hip, roll: roll * D2R, P: foot };
    }
    // (after an early step, the feet ease back to half a stride apart: only the one in the air hurries or waits)
    const gap = wrap(PH.F - PH.N) - 0.5;
    if (Math.abs(gap) > 1e-4 && du > 0) {
      const fix = clamp(gap, -du * 0.6, du * 0.6);
      if (PH.F >= DUTY) PH.F = wrap(PH.F - fix);
      else if (PH.N >= DUTY) PH.N = wrap(PH.N + fix);
    }
    // the wings: from the shoulders, folded down its sides, held a little out for balance walking (trimming with each
    // step), opening up and out (wingN, wingF), beating (flap)
    // (its wingbeat a phase carried on, never time x a changing rate: a fluster beats it near twice as fast, smaller)
    const whirr = clamp(S.whirr, 0, 1);
    const beat = (st.bdBeat = (st.bdBeat ?? 0) + dt * P.flap * (1 + 0.9 * whirr));
    const wings = {};
    for (const [side, k0, key] of [['near', S.wingN, 'wingN'], ['far', S.wingF, 'wingF']]) {
      const A = WA[side];
      const k = clamp(k0, -0.6, 1.2);
      const ko = smoothstep(clamp(k, 0, 1));
      const fold = lerp(A.fold[0], A.fold[1], f);
      const up = lerp(A.up[0], A.up[1], f);
      let ang = lerp(fold, up, ko) + (k < 0 ? k * 40 : 0);
      ang += (A.walk + trim * (side === 'near' ? 6 : 5)) * gr * (1 - ko);
      const fl = clamp(S.flap, 0, 1);
      if (fl > 0) ang += Math.sin(TAU * beat + (side === 'near' ? 0 : 0.5)) * 38 * (1 - 0.5 * whirr) * fl * (side === 'near' || f > 0.5 ? 1 : 0.9);
      const root = at(placeOf(key, f));
      const an = th + ang * D2R;
      const len = lerp(7.6, 10.3, ko);
      wings[side] = { root, ang: an, open: Math.max(ko, fl * 0.7), tip: add(root, [Math.cos(an) * len, Math.sin(an) * len]) };
    }
    // the tail: a little stub from its rump, flicking with its steps; behind it facing us
    const ta = follow('tail', th + (lerp(150, 90, f) + S.tailUp + tailKick * gr) * D2R, 160, 14);
    const tail = { root: at(placeOf('tail', f)), ang: ta };
    // its head turned on its own: leading a turn round (pose: moLead), or turned by itself (yaw), never while its body
    // faces us (where the mirror swaps); past facing us it's looking behind it, drawn mirrored
    const hv = Math.max(a.moLead ?? f, Math.max(0, S.yaw) * (1 - f));
    const hm = hv > 1;
    const hs = hm ? -1 : 1;
    // the sprout: its stem sways on its base, a stiff little spring, a beat behind its head's moves; its two leaves flop
    // on its tip like soft ears, swinging behind as it starts, stops, bobs and shakes, pricked up or drooping as it
    // feels (perk), drooping with sleep; all overshooting a little and settling
    const SP = (st.lfSp ??= { a: 0, w: 0, N: 0, Nw: 0, F: 0, Fw: 0 });
    if (st.lfSx !== undefined && st.lfSx !== sxNow) {
      // (the mirror swaps facing us: drawn the other way round, the stem leans the other way and the leaves trade)
      Object.assign(SP, { a: -SP.a, w: -SP.w, N: SP.F, Nw: SP.Fw, F: SP.N, Fw: SP.Nw });
    }
    st.lfSx = sxNow;
    if (dt > 0) {
      const vx = (hp[0] - (SP.px ?? hp[0])) / dt + (a.gait?.v ?? 0);
      const vy = (hp[1] - (SP.py ?? hp[1])) / dt;
      const ax = clamp((vx - (SP.vx ?? vx)) / dt, -900, 900);
      const ay = clamp((vy - (SP.vy ?? vy)) / dt, -900, 900);
      const hw = (ha - (SP.ha ?? ha)) / dt;
      const hal = clamp((hw - (SP.hw ?? hw)) / dt, -400, 400);
      const hvw = clamp((hv - (SP.hv ?? hv)) / dt, -8, 8);
      Object.assign(SP, { px: hp[0], py: hp[1], vx, vy, ha, hw, hv });
      const rest = -clamp(S.perk, -2, 2) * 0.45 + clamp(S.lid, 0, 1) * 0.3 + sleep * 0.45;
      for (let n = 0; n < 2; n++) {
        const h = dt / 2;
        const stemAcc = -140 * SP.a - 7 * SP.w - ax * 0.05 - hal * 0.9 - hvw * 6;
        SP.w += stemAcc * h;
        SP.a = clamp(SP.a + SP.w * h, -0.5, 0.5);
        const swing = ax * 0.035 - stemAcc * 0.09;
        const drop = -ay * 0.035;
        SP.Nw += (-90 * (SP.N - rest) - 5 * SP.Nw + drop - swing) * h;
        SP.Fw += (-90 * (SP.F - rest) - 5 * SP.Fw + drop + swing) * h;
        SP.N = clamp(SP.N + SP.Nw * h, -3, 3);
        SP.F = clamp(SP.F + SP.Fw * h, -3, 3);
      }
    }
    // (a leaf flopping right over, or flicking right up, eases into how far it can go instead of stopping dead there)
    const leaf = (v) => {
      const lim = v < 0 ? 0.9 : 0.95;
      const u = Math.abs(v);
      return u <= 0.6 ? v : Math.sign(v) * (0.6 + (lim - 0.6) * Math.tanh((u - 0.6) / (lim - 0.6)));
    };
    const sprout = { sway: SP.a * hs, droopN: leaf(hm ? SP.F : SP.N), droopF: leaf(hm ? SP.N : SP.F) };
    // its gaze (forward +, in its body's way round, as its eyes are drawn even with its head turned right round): its
    // own glances, and looking where it's going as it turns round
    const gaze = [S.gx * (1 - f) + (a.moTurnGaze ?? 0), S.gy];
    return { pivot, th, at, hp, ha, beakTip, legs, wings, tail, f, fluff: clamp(S.fluff, 0, 1), sit, sleep, hf: hm ? 2 - hv : hv, hm, sprout, gaze, lid: clamp(S.lid, 0, 0.9) };
  }

  // ---------- Drawing: its painted pieces (body.js, head.js) placed on the skeleton ----------
  const flashOf = (a) => Math.min(0.85, (a.flash ?? 0) * 6);
  // (its feet a size up on the rest of it: big soft toes read at a glance)
  const FOOT_K = 1.3;
  const pieceAt = (ctx, a, mode, pc, [x, y], ang, sx = 1, sy = sx) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(FK * sx, FK * sy);
    drawPiece(ctx, pc, mode, mode === 'fill' ? flashOf(a) : 0);
    ctx.restore();
  };
  function drawBody(ctx, a, mode) {
    const sk = a.bk;
    pieceAt(ctx, a, mode, bodyPiece(sk.f), sk.pivot, sk.th, 1 + sk.fluff * 0.06);
  }
  function drawLegOf(ctx, a, mode, k) {
    const sk = a.bk;
    if (sk.sit > 0.98) return;
    const L = sk.legs[`leg${k}`];
    drawLegLive(ctx, mode, L.hip, L.ankle, k === 'F' && sk.f < 0.5, mode === 'fill' ? flashOf(a) : 0);
  }
  function drawFoot(ctx, a, mode, k) {
    const sk = a.bk;
    if (sk.sit > 0.98) return;
    const L = sk.legs[`leg${k}`];
    pieceAt(ctx, a, mode, footPiece(k, sk.f), L.foot, L.roll, FOOT_K, FOOT_K);
  }
  function drawWing(ctx, a, mode, side) {
    const sk = a.bk;
    const wg = sk.wings[side];
    pieceAt(ctx, a, mode, wingPiece(side === 'near' ? 'N' : 'F', wg.open, sk.f), wg.root, wg.ang);
  }
  function drawTail(ctx, a, mode) {
    const sk = a.bk;
    pieceAt(ctx, a, mode, tailPiece(), sk.tail.root, sk.tail.ang);
  }
  // The Moss Owlet's head: painted (head.js), its face and eyes by its mood, turned round to face us by a.turnF; its
  // cap of moss with its sprout over it.
  const inHead = (ctx, a, fn, mirror = true) => {
    const sk = a.bk;
    ctx.save();
    ctx.translate(...sk.hp);
    ctx.rotate(sk.ha);
    // (its head turned right round, looking behind it: drawn the other way round; the head itself does that inside,
    // its eyes kept unmirrored, head.js drawHead)
    if (sk.hm && mirror) ctx.scale(-1, 1);
    fn();
    ctx.restore();
  };
  const tuftLayer = (which) => (ctx, a, mode) =>
    inHead(ctx, a, () => {
      drawTuft(ctx, a, mode, which, a.bk.hf);
      if (which === 'C' && mode === 'fill') drawSprout(ctx, a, a.bk.hf, a.bk.sprout);
    });
  function drawHead(ctx, a, mode) {
    inHead(ctx, a, () => paintHead(ctx, a, mode, a.moFace ?? 'calm', a.moBlink ?? 0, a.bk.hf, a.bk.gaze, a.bk.lid, a.bk.hm), false);
  }

  // ---------- Its effects (2026-12-12), all its own, in its own soft style: the down it sheds (round little tufts in its
  // rain-cloud greys), the moss of its woods (green crumbs and a soft green-grey puff), its tears (dewdrops), its sighs
  // (soft quavering crescents tipping down, a frown of sound) and the arc of its leap. Round and flowing,
  // never spiky (the player's effects rule); its own ink round the tufts so they read as down, not smoke. ----------
  const FXC = { down: C.lt, downSh: C.base, ink: OUTLINE, moss: HT.MOSS.base, mossSh: HT.MOSS.sh1, mossPuff: '#dfe9d4', dew: '#cfe7f7', dewSh: '#97c4e6', sigh: '#e2e8f7', sighCore: '#ffffff', air: '#f4f7ff' };
  const rnd1 = (n) => {
    const q = Math.sin(n * 91.345 + 17.17) * 43758.5453;
    return q - Math.floor(q);
  };
  // a tuft of down: three soft lobes round a middle, a fine ink edge
  const tuft = (ctx, x, y, r, an, alpha) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(an);
    ctx.globalAlpha = alpha;
    const lobe = (c) => {
      ctx.beginPath();
      ctx.arc(0, -r * 0.18, r * 0.62, 0, TAU);
      for (let i = 0; i < 3; i++) {
        const q = -Math.PI / 2 + (i - 1) * 1.05;
        ctx.moveTo(Math.cos(q) * r * 0.55 + r * 0.42, Math.sin(q) * r * 0.55 - r * 0.18);
        ctx.arc(Math.cos(q) * r * 0.55, Math.sin(q) * r * 0.55 - r * 0.18, r * 0.42, 0, TAU);
      }
      ctx.fillStyle = c;
      ctx.fill();
    };
    ctx.lineWidth = Math.max(0.35, r * 0.3);
    ctx.strokeStyle = FXC.ink;
    ctx.globalAlpha = alpha * 0.55;
    lobe(FXC.ink);
    ctx.globalAlpha = alpha;
    ctx.scale(0.86, 0.86);
    lobe(FXC.down);
    ctx.globalAlpha = alpha * 0.5;
    ctx.beginPath();
    ctx.arc(-r * 0.12, -r * 0.34, r * 0.3, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  };
  // a dewdrop tear: round below, drawn to a soft point the way it flies
  const dewdrop = (ctx, x, y, r, an, alpha) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(an);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(-r * 2.1, 0);
    ctx.bezierCurveTo(-r * 1.2, -r * 0.45, -r * 0.2, -r, r * 0.3, -r);
    ctx.arc(0, 0, r, -Math.PI / 2 + 0.3, Math.PI / 2 - 0.3);
    ctx.bezierCurveTo(-r * 0.2, r, -r * 1.2, r * 0.45, -r * 2.1, 0);
    ctx.fillStyle = FXC.dew;
    ctx.fill();
    ctx.lineWidth = Math.max(0.3, r * 0.28);
    ctx.strokeStyle = FXC.dewSh;
    ctx.stroke();
    ctx.globalAlpha = alpha * 0.9;
    ctx.beginPath();
    ctx.arc(r * 0.1, -r * 0.35, r * 0.3, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  };
  // its eyes, where its head draws them (head.js eyeAt, in its head's units)
  const eyesOf = (sk) => ['N', 'F'].map((w) => {
    const [ex, ey] = eyeAt(w, clamp(sk.hf, 0, 1));
    return add(sk.hp, rot([ex * FK * (sk.hm ? -1 : 1), ey * FK], sk.ha));
  });
  const spot = (sk, what) => {
    if (what === 'beak') return sk.beakTip;
    if (what === 'feet') return lerp2(sk.legs.legN.P, sk.legs.legF.P, 0.5);
    if (what === 'body') return add(sk.pivot, [0, -1]);
    if (what === 'back') return add(sk.pivot, rot([-6.5, -2.5], sk.th));
    return sk.hp;
  };
  function drawFx(ctx, m, a) {
    const sk = a.bk;
    const mv = a.bdMove?.mv;
    const t = a.bdMove?.t ?? 0;
    if (!mv?.fx || !sk) return;
    const X = mv.fx;
    // (where each tuft came off, kept from the frame it was born: once loose it's off the owlet, never riding its wing)
    const st = a.mo.rig;
    if (!st.fxFrom || st.fxMv !== mv || t < (st.fxT ?? 0)) st.fxFrom = {};
    st.fxMv = mv;
    st.fxT = t;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // the arc of its leap behind it: where it was a moment ago, from its own keys, fading off a soft ribbon
    if (X.trail && t > X.trail[0] && t < X.trail[1] + 0.2) {
      const fade = t < X.trail[1] ? 1 : 1 - (t - X.trail[1]) / 0.2;
      const now = poseAt(mv, t, 1, { x: 0, hop: 0 });
      const pts = [];
      for (let i = 0; i <= 7; i++) {
        const tp = Math.max(X.trail[0], t - i * 0.022);
        const p = poseAt(mv, tp, 1, { x: 0, hop: 0 });
        pts.push(add(sk.pivot, [((p.x ?? 0) - (now.x ?? 0)) * H, -((p.hop ?? 0) - (now.hop ?? 0)) * H + 2]));
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const k = 1 - i / (pts.length - 1);
        // (only where it's clear of its body: it's behind it, never over it)
        if (Math.hypot(pts[i][0] - sk.pivot[0], pts[i][1] - sk.pivot[1]) < 9) continue;
        ctx.globalAlpha = 0.5 * fade * k;
        ctx.strokeStyle = FXC.air;
        ctx.lineWidth = 5.5 * k + 0.6;
        ctx.beginPath();
        ctx.moveTo(...pts[i]);
        ctx.lineTo(...pts[i + 1]);
        ctx.stroke();
      }
    }
    // tufts of down knocked loose: out from where they came off, then floating down, rocking, as down does
    for (const [t0, where, n] of X.tufts ?? []) {
      const u = (t - t0) / 0.95;
      if (u < 0 || u >= 1) continue;
      const from = where === 'wings' ? [sk.wings.near.tip, sk.wings.far.tip] : [spot(sk, where)];
      for (let i = 0; i < n; i++) {
        const seed = t0 * 31 + i * 7.3 + (where.length ?? 0);
        const [ox, oy] = (st.fxFrom[`${t0}:${where}:${i}`] ??= [...from[i % from.length]]);
        // (off its back: up and back; off its wings, beating in front of it: forward, your way; off its feet: up and out)
        const dir = where === 'back' ? -Math.PI * 0.78 + (rnd1(seed) - 0.5) * 1.1 : where === 'wings' ? -0.55 + (rnd1(seed) - 0.5) * 1.3 : -Math.PI / 2 + (rnd1(seed) - 0.5) * 2.4;
        const sp = 9 + rnd1(seed + 1) * 7;
        const out = 1 - (1 - Math.min(1, u * 2.2)) ** 2;
        const x = ox + Math.cos(dir) * sp * out + Math.sin(u * 7 + seed) * 1.4 * u;
        const y = oy + Math.sin(dir) * sp * out + u * u * 9;
        // (each one swelling out of its down over its first frames, never popping in whole)
        const grow = Math.sin((Math.PI / 2) * Math.min(1, u / 0.09));
        tuft(ctx, x, y, (1.25 + rnd1(seed + 2) * 0.6) * (0.25 + 0.75 * grow), Math.sin(u * 5 + seed) * 0.6, (1 - u) ** 0.7 * grow);
      }
    }
    // the moss it lands in: a soft green-grey puff along the ground both ways, crumbs of moss hopping out
    if (X.moss) {
      for (const t0 of X.moss) {
        const u = (t - t0) / 0.55;
        if (u < 0 || u >= 1) continue;
        const [fx] = spot(sk, 'feet');
        const e = 1 - (1 - u) ** 2;
        for (let i = 0; i < 4; i++) {
          const side = i < 2 ? -1 : 1;
          const k = i % 2;
          ctx.globalAlpha = (1 - u) * 0.8;
          ctx.fillStyle = FXC.mossPuff;
          ctx.beginPath();
          ctx.arc(fx + side * (2.5 + k * 3.5) * (0.5 + e), -1.2 - k * 0.8 - e * 1.6, (1.4 + k * 0.7) * (0.6 + 0.6 * e), 0, TAU);
          ctx.fill();
        }
        for (let i = 0; i < 3; i++) {
          const side = i === 1 ? 1 : -1;
          const vx = side * (5 + i * 3);
          const x = fx + vx * u;
          const y = -(10 * u - 14 * u * u) * (0.8 + i * 0.15);
          ctx.globalAlpha = 1 - u;
          ctx.fillStyle = i === 2 ? FXC.mossSh : FXC.moss;
          ctx.beginPath();
          ctx.ellipse(x, Math.min(-0.4, y - 0.6), 0.95, 0.7, u * 4 * side, 0, TAU);
          ctx.fill();
        }
      }
    }
    // its wail: soft quavering crescents rolling out of its beak, widening, sinking and tipping down, a frown of sound
    for (const [s0, s1] of X.sigh ?? []) {
      for (let j = 0; j < 6; j++) {
        const born = s0 + j * 0.13;
        if (born > s1) break;
        const u = (t - born) / 0.62;
        if (u < 0 || u >= 1) continue;
        const [bx, by] = sk.beakTip;
        const x = bx + 3 + 22 * (1 - (1 - u) ** 1.6);
        const y = by - 2 + 5 * u * u;
        const r = 3 + 6 * u;
        const tip = 0.25 + 0.45 * u;
        for (const [c, lw, al] of [[FXC.sigh, 2.4, 0.75], [FXC.sighCore, 0.9, 0.9]]) {
          ctx.globalAlpha = (1 - u) ** 1.2 * al;
          ctx.strokeStyle = c;
          ctx.lineWidth = lw * (1 - u * 0.4);
          ctx.beginPath();
          for (let q = 0; q <= 16; q++) {
            const ph = -0.95 + (1.9 * q) / 16;
            const rr = r * (1 + 0.035 * Math.sin(ph * 3.5 + u * 9 + j));
            const px = x - r * 0.6 + Math.cos(ph + tip) * rr;
            const py = y + Math.sin(ph + tip) * rr;
            if (q === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }
    }
    // tears flicked off its eyes as it throws its head back: out over its shoulders, then falling
    for (const d0 of X.dew ?? []) {
      const u = (t - d0) / 0.7;
      if (u < 0 || u >= 1) continue;
      eyesOf(sk).forEach(([ex, ey], i) => {
        const side = i === 0 ? -1 : 1;
        const vx = side * (7 + rnd1(d0 * 13 + i) * 4) - 2;
        const vy = -11 - rnd1(d0 * 7 + i) * 4;
        const x = ex + vx * u;
        const y = ey + vy * u + 30 * u * u;
        const an = Math.atan2(vy + 60 * u, vx);
        dewdrop(ctx, x, y, 0.95, an, u < 0.8 ? 1 : (1 - u) / 0.2);
      });
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st) {
    if (m.act && OWLET_MOVES[m.act.name]) {
      const mv = OWLET_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lengthOf(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    // (its attacks in turn; a new one landing before the last has played out picks the next)
    if (a.ph.since >= 0 && a.ph.since < (st.bdSince ?? -1) - 0.05) st.bdAtk = false;
    st.bdSince = a.ph.since;
    if ((a.ph.antic > 0 || a.ph.since >= 0) && m.hp > 0) {
      if (!st.bdAtk) {
        const pool = m.def.moves ?? POOL;
        st.bdN = (st.bdN ?? m.uid) + 1;
        st.bdPick = m.move ?? pool[st.bdN % pool.length];
      }
      st.bdAtk = true;
      const mv = OWLET_MOVES[st.bdPick];
      if (mv && (a.ph.since < 0 || a.ph.since < lengthOf(mv))) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    } else st.bdAtk = false;
    // (bracing against a string of blows: its threat display, world/mobs.js BRACE; hit meanwhile, it doesn't flinch)
    const br = a.now - (m.braceAt ?? -9);
    if (m.hp > 0 && m.braceUntil > a.now && br >= 0 && br < lengthOf(OWLET_MOVES.brace)) return [OWLET_MOVES.brace, br, 1];
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lengthOf(OWLET_MOVES.hurt)) return [OWLET_MOVES.hurt, a.hurtAgo, 1];
    return [null, 0, 0];
  }
  // (`part`: its name for the part check, tools/partcheck.html, which draws parts alone, hides them, or leaves the
  // outlines out: render/partview.js; null when the layer names its own pieces)
  const live = (name, draw, part = name) => ({ name, draw, part });
  // (in front of the body, its near wing and near leg carry their own outline in the fill pass, so they keep their
  // edge over what's behind them; the head a soft one, its down running into the body's)
  const own = (draw) => (ctx, a, mode) => {
    if (mode !== 'fill') return;
    if (!noLines()) draw(ctx, a, 'line');
    draw(ctx, a, 'fill');
  };
  const seq = [
    live('tail', drawTail),
    live('wingF', (ctx, a, mode) => {
      // (facing us, the far wing is drawn in front of the body: the part check leaves it out of `under` then)
      if (PARTVIEW.front) PARTVIEW.front.wingF = a.bk.f > 0.5 ? 1 : 0;
      if (a.bk.f <= 0.5) drawWing(ctx, a, mode, 'far');
    }),
    live('legF', (ctx, a, mode) => drawLegOf(ctx, a, mode, 'F')),
    // (named apart from the far foot's joint, 'footF', which the walk and turn checks read: a layer of the same name
    // took its place in the rig's list and they read a blank)
    live('toesF', (ctx, a, mode) => drawFoot(ctx, a, mode, 'F'), 'footF'),
    live('legN', (ctx, a, mode) => {
      if (mode !== 'fill') return;
      const leg = shown('legN');
      const foot = shown('footN');
      if (!noLines()) {
        if (leg) drawLegOf(ctx, a, 'line', 'N');
        if (foot) drawFoot(ctx, a, 'line', 'N');
      }
      if (leg) drawLegOf(ctx, a, 'fill', 'N');
      if (foot) drawFoot(ctx, a, 'fill', 'N');
    }, null),
    live('body', drawBody),
    live('wingF2', own((ctx, a, mode) => a.bk.f > 0.5 && drawWing(ctx, a, mode, 'far')), 'wingF'),
    live('wingN', own((ctx, a, mode) => drawWing(ctx, a, mode, 'near'))),
    live('head', (ctx, a, mode) => {
      if (mode !== 'fill') return drawHead(ctx, a, mode);
      if (!noLines()) {
        ctx.save();
        ctx.globalAlpha *= 0.5;
        drawHead(ctx, a, 'line');
        ctx.restore();
      }
      drawHead(ctx, a, 'fill');
    }),
    live('cap', tuftLayer('C')),
  ];
  // (joints the checks follow: its body, its feet)
  const joints = [
    { name: 'torso', parent: null, at: (S, a) => a.bk?.pivot ?? [0, 0], rot: (S, a) => a.bk?.th ?? 0 },
    { name: 'footN', parent: null, at: (S, a) => a.bk?.legs.legN.foot ?? [0, 0], rot: (S, a) => a.bk?.legs.legN.roll ?? 0 },
    { name: 'footF', parent: null, at: (S, a) => a.bk?.legs.legF.foot ?? [0, 0], rot: (S, a) => a.bk?.legs.legF.roll ?? 0 },
  ];
  const layer = (p, mode) => ({
    name: mode === 'line' ? p.name : `${p.name}~b`,
    parent: null,
    at: () => [0, 0],
    pivot: [0, 0],
    s: EMPTY,
    paint: (ctx, a) => {
      if (p.part && !shown(p.part)) return;
      if (mode === 'line' && noLines()) return;
      p.draw(ctx, a, mode);
    },
  });
  const parts = [...joints, ...seq.map((p) => layer(p, 'line')), ...seq.map((p) => layer(p, 'fill'))];
  const rig = makeRig({
    w: 60,
    h: Math.ceil(H * 1.6),
    soft: true,
    turn: 0.5,
    stride,
    recover: 1.4,
    springs: Object.fromEntries(CH.map((c) => [c, c === 'beak' ? [420, 30] : c === 'head' || c === 'reach' ? [200, 24] : c === 'wingN' || c === 'wingF' ? [190, 22] : c === 'gx' || c === 'gy' ? [900, 55] : c === 'yaw' ? [130, 20] : c === 'tilt' ? [170, 19] : c === 'perk' ? [240, 20] : c === 'lid' ? [260, 30] : c === 'shake' ? [700, 50] : [170, 21]])),
    walkStiff: { x: [400, 36], lift: [900, 60], pitch: [400, 38], head: [260, 28] },
    // (its wings never snap: soft down wings swinging a beat behind its body, even in a strike)
    fast: CH.filter((c) => !['head', 'tailUp', 'spread', 'fluff', 'wingN', 'wingF'].includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.bdActive && a.mo.rig?.bdAtk),
    kick: { pitch: -40, head: 40, fluff: 4 },
    turnKick: { pitch: 14 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      const dt = Math.max(1e-3, a.dt);
      // its stride goes on exactly as far as it's walked (so its planted feet never slide); a fledgling, it never
      // takes off: hurried, it only steps quicker
      const odo = m.odo ?? 0;
      const d = Math.min(CYC * 0.5, Math.abs(odo - (st.bdOdo ?? odo)));
      st.bdOdo = odo;
      // (which way it's going along the way it's drawn facing: +1 forward, -1 backward, as in the first half of a
      // turn round before the mirror swaps; the skeleton moves its planted feet back by exactly this much)
      const sx = a.turnSx ?? 1;
      const dxw = m.x - (st.moPx ?? m.x);
      st.moPx = m.x;
      // (the mirror swapping, which way is forward swaps with it: the eased way it's going flips too, so a foot in the
      // air keeps heading for the same spot on the ground)
      if (st.moPsx !== undefined && st.moPsx !== sx) st.moDirS = -(st.moDirS ?? 1);
      st.moPsx = sx;
      if (Math.abs(dxw) > 1e-4) st.moDir = Math.sign(dxw) * sx;
      // (eased, so a foot already in the air turns back over a few frames, never in one)
      st.moDirS = clamp((st.moDirS ?? 1) + ((st.moDir ?? 1) - (st.moDirS ?? 1)) * Math.min(1, dt * 14), -1, 1);
      st.moStep = (st.moStep ?? 0) + d * (st.moDir ?? 1);
      // (facing us, shorter quicker steps: the same ground covered)
      const fAmp = lerp(1, 0.55, clamp(a.turnF ?? 0, 0, 1));
      // (turning round mid-walk it stands where it is till it faces us (world/mobs.js turnAndEase): meanwhile it
      // steps round on the spot, little steps that go nowhere, about two and a half a second)
      const duWalk = d / (CYC * fAmp);
      const duTurn = a.moving ? dt * 2.5 * smoothstep(clamp((a.turnF ?? 0) / 0.25, 0, 1)) : 0;
      const duOn = Math.max(duWalk, duTurn);
      // (how far its lifted foot reaches: a stride walking, its own place stepping round on the spot)
      st.moRk = (st.moRk ?? 1) + ((duOn > 1e-6 ? duWalk / duOn : 1) - (st.moRk ?? 1)) * Math.min(1, dt * 12);
      st.moU = ((st.moU ?? 0) + duOn) % 1;
      st.moDu = (st.moDu ?? 0) + duOn;
      st.bdV = (st.bdV ?? 0) + (Math.min(400, d / dt) - (st.bdV ?? 0)) * Math.min(1, dt * 5);
      const v = st.bdV;
      a.gait = { run: clamp((v - walkSpeed) / walkSpeed, 0, 1), v, walkSpeed, k: 1, cadence: v / CYC };
      // ---------- Its life (see OWLET_ACTS) ----------
      const breath = Math.sin(t * 3.4);
      const rnd = (n) => {
        const q = Math.sin(n * 12.9898 + (m.uid % 97) * 78.233) * 43758.5453;
        return q - Math.floor(q);
      };
      const calm = clamp(a.calm ?? 0, 0, 1);
      const [mv, mt, anticW] = moveNow(m, a, st);
      const L = (st.lf ??= { act: null, next: t + 0.6 + rnd(3) * 1.2, n: 0, last: '', sacN: 0, sacAt: t, sac: [0.15, 0.05], gl: t + 2.5 + rnd(5) * 3, glance: null, tb: -9 });
      // its own idle acts, one at a time with a rest between, as long as it stands calmly about
      if (L.act && (calm < 0.35 || mv || t - L.act.t0 > lengthOf(OWLET_ACTS[L.act.name]))) {
        L.act = null;
        L.next = t + 1 + rnd(L.n * 3 + 1) * 1.6;
      }
      if (!L.act && !mv && calm > 0.9 && t >= L.next) {
        const names = Object.keys(OWLET_ACTS).filter((k) => k !== L.last);
        const name = names[Math.floor(rnd(L.n * 5 + 2) * names.length) % names.length];
        L.act = { name, t0: t };
        L.last = name;
        L.n++;
      }
      const ACT = L.act ? OWLET_ACTS[L.act.name] : null;
      const at0 = L.act ? t - L.act.t0 : 0;
      const act = ACT ? poseAt(ACT, at0, 1, ACT_REST) : ACT_REST;
      // between them its eyes glance about in little jumps, holding each look a moment (now and then at you)
      if (t >= L.sacAt) {
        L.sacN++;
        L.sac = rnd(L.sacN * 7 + 3) < 0.3 ? [0, 0.05] : [(rnd(L.sacN * 3 + 1) * 2 - 1) * 0.4, (rnd(L.sacN * 5 + 2) * 2 - 1) * 0.22];
        L.sacAt = t + 0.6 + rnd(L.sacN * 11 + 5) * 1.8;
      }
      // walking, now and then it turns its head to look at you as it goes
      if (L.glance === null && (a.walkW ?? 0) > 0.7 && t >= L.gl) L.glance = t;
      let glance = 0;
      if (L.glance !== null) {
        const gu = (t - L.glance) / 1.5;
        if (gu > 1) {
          L.glance = null;
          L.gl = t + 3.5 + rnd(L.n + Math.floor(t)) * 4;
        } else glance = smoothstep(clamp(gu / 0.25, 0, 1)) * (1 - smoothstep(clamp((gu - 0.72) / 0.28, 0, 1)));
      }
      // turning round: its head leads (round to face us before its body, and on round to the new side first), its eyes
      // look where it's going, and it blinks as it starts
      const tf = clamp(a.turnF ?? 0, 0, 1);
      const tfPrev = st.lfTf ?? tf;
      st.lfTf = tf;
      if (tf > tfPrev + 1e-5) st.lfRise = true;
      else if (tf < tfPrev - 1e-5) st.lfRise = false;
      const leadGoal = st.lfRise === false ? tf ** 1.6 : Math.min(1, tf * 1.5);
      st.lfLead = (st.lfLead ?? leadGoal) + (leadGoal - (st.lfLead ?? leadGoal)) * Math.min(1, dt * 24);
      a.moLead = st.lfLead;
      a.moTurnGaze = (st.lfRise === false ? 1 : -1) * 0.7 * Math.sin(Math.PI * tf);
      if (st.lfFlip !== undefined && st.lfFlip !== a.flip) {
        L.tb = t;
        // (turning round ends what it was doing: it wakes, looks where it's going; its springs carry it back)
        if (L.act) {
          L.act = null;
          L.next = t + 1 + rnd(L.n * 3 + 1) * 1.6;
        }
      }
      st.lfFlip = a.flip;
      // its blinks: every few seconds (now and then twice), as it starts turning round, and its acts' own (an owl's slow
      // blink); the lids down in two steps, shut, up again, never faded
      const stageAt = (u) => (u < 0 ? 0 : u < 0.035 ? 1 : u < 0.07 ? 2 : u < 0.15 ? 3 : u < 0.185 ? 2 : u < 0.22 ? 1 : 0);
      const bt = t + (m.uid % 5) * 0.7;
      const bc = Math.floor(bt / 3.6);
      const bp = bt - bc * 3.6;
      // (a clock blink starting while it turns round is skipped: one blink a turn, then its eyes on where it's going;
      // one already under way finishes)
      const clock = (u) => (u >= 0 && t - u > (L.tb ?? -9) && t - u < (L.tb ?? -9) + 1.1 ? 0 : stageAt(u));
      let blink = Math.max(clock(bp), rnd(bc + 50) < 0.3 ? clock(bp - 0.3) : 0, stageAt(t - L.tb));
      // (no blinks of its own in the middle of a move: its faces there are the move's)
      if (mv) blink = 0;
      for (const [b, slow] of ACT?.blinks ?? []) blink = Math.max(blink, stageAt((at0 - b) / slow));
      a.moBlink = blink;
      a.moFace = 'calm';
      for (const [f0, f1, face] of ACT?.faces ?? []) if (at0 >= f0 && at0 < f1) a.moFace = face;
      // (a move's faces: its own through the wind-up, then one for each beat)
      if (mv) {
        a.moFace = mt < 0 ? mv.face ?? 'cross' : 'calm';
        if (mt >= 0) for (const [f0, face] of mv.faces ?? []) if (mt >= f0) a.moFace = face;
      }
      // standing: breathing, its tail flicking on its own beat, its acts on top as calm as it is
      const flick = hold(t % 5.3, 1, 1.06, 1.12, 1.3);
      const idle0 = {
        x: 0, lift: breath * 0.12, hop: 0, pitch: -2, crouch: 0, sit: 0, sleep: 0, fluff: 0.1 + breath * 0.05, reach: 0, head: 0, beak: 0,
        wingN: 0, wingF: 0, flap: 0, whirr: 0, tailUp: flick * 16, spread: 0, talon: 0, hover: 0,
        yaw: 0, tilt: 0, gx: L.act ? 0 : L.sac[0], gy: L.act ? 0 : L.sac[1], perk: 0, lid: 0, shake: 0,
      };
      const idle = { ...idle0 };
      for (const k of Object.keys(ACT_REST)) idle[k] += (act[k] - ACT_REST[k]) * calm;
      // walking: its head held level, looking ahead, its leaves pricked up a little; now and then a look at you
      const walk = { ...idle0, lift: 0, fluff: 0, tailUp: 0, yaw: glance * 0.9, tilt: glance * 5, gx: 0.25 * (1 - glance), gy: 0.05, perk: 0.2 };
      const base = {};
      for (const c of CH) base[c] = idle[c] * (1 - a.walkW) + walk[c] * a.walkW;
      base.x /= H;
      base.hop /= H;
      const out = mv ? poseAt(mv, mt, anticW, base) : { ...base };
      // (an owl's peer-bob as it winds up: its head dipping one way and the other, judging how far you are)
      if (mv?.windBob && mt < 0) {
        const wb = Math.sin(Math.PI * clamp(anticW, 0, 1)) ** 0.5;
        out.tilt += mv.windBob * Math.sin((mt + mv.anticT) * TAU * 3.2) * wb;
        out.gy += 0.15 * Math.sin((mt + mv.anticT) * TAU * 3.2 + 1.2) * wb;
      }
      if (m.pose === 'perch') Object.assign(out, { sit: 1, fluff: 0.5 + breath * 0.05, pitch: 0, head: 0, wingN: 0, wingF: 0 });
      else if (m.pose === 'sleep') Object.assign(out, { sit: 1, sleep: 1, fluff: 0.8 + breath * 0.08, pitch: 4, head: 0, wingN: 0, wingF: 0, tailUp: -4 });
      else if (m.pose === 'hover') Object.assign(out, { hover: 1, pitch: -6, spread: 0.9 });
      if (m.hp <= 0) Object.assign(out, { sit: 1, pitch: 12, head: 20, wingN: 0.4, wingF: 0.4, fluff: 0.4, beak: 0.2 });
      st.bdActive = Boolean(mv);
      a.bdMove = mv ? { mv, t: mt } : null;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = out.x * H;
      res.hop = out.hop * H;
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a);
    },
    parts,
    fx: (ctx, m, a) => drawFx(ctx, m, a),
  });
  const still = () => ({ w: 60, h: Math.ceil(H * 1.6), res: 3, shapes: [E(30, H * 1.6 - BH, 8.4, 6.6, C.base), E(30, H * 1.6 - BH - 8.4, 9, 7.9, C.base)] });
  return { rig, still, stride, speed: walkSpeed, H, w: 18, h: Math.round(H), moves: P.moves };
}

export const BIRD_ARTS = {};
export const BIRD_DEFS = {};
for (const kind of BIRD_KINDS) {
  const r = birdRig(kind);
  BIRD_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  BIRD_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true, moves: r.moves };
}
