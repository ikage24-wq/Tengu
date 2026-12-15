// Truffle Pup's base: a copy of the dog base (render/mobs/blankbeast.js), made 2026-12-15 by tools/studio/new-monster.mjs.
// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never
// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.
// The blank animal bases (2026-11-23, the player: "now we need animals, like a dog/wolf/fox base"):
// a cute chibi four-legged canine, one base with three presets (dog, wolf, fox), rigged and drawn
// live like the other blank bases (blankskin.js: one smooth shape over the bones, outlined only on
// its outer edge), game-ready with its own animal moves. Not monsters in the game: dev pages and new
// builds use them (BEAST_ARTS, BEAST_DEFS; blankrigs.js lists them with the other bases).
//
// The body, side on, facing right:
//   body    a round barrel skinned to two bones, the chest (front) and the hips (back), bending along
//           the spine (`spine`): it arches to spring, hunches to crouch; it pitches nose-up and
//           nose-down (`pitch`), sits (`sit`: the hips go down, the front up) and lies (`lie`)
//   legs    four, each reaching its paw's place on the ground from its socket on the body (two
//           bones and a paw: the forelegs bending at the wrist like a knee, the hind legs back at the
//           hock); stepping in turn at a walk, in diagonal pairs at a trot, gathered into a gallop
//           (hinds, then fores) running; tucked up jumping; the near forepaw can swipe (`fpX`, `fpY`)
//   neck    from the top of the chest up to the head (`neck`)
//   head    a big round chibi head with a snout (`head`), a jaw that opens (`jaw`), a nose, faint
//           guide line where the eyes go; ears on springs, perking up or flattening back (`ears`),
//           swinging as the head moves (floppy for a dog, pointed for a wolf, big for a fox)
//   tail    a chain from the rump, raised or lowered (`tailUp`), wagging (`wag`), swaying, trailing
//           as it runs (curled up over the back for a dog, bushy and low for a wolf, big and bushy
//           with a pale tip for a fox)
// Moves (BEAST_MOVES): bite, pounce, claw, howl, wag (a play bow), jump, dash, dodge, hurt,
// knockdown; poses (m.pose): sit, lie. In a fight a beast takes bite, pounce and claw in turn.

import { makeRig, clamp, TAU } from '../mobs/rig.js';
import { hold } from '../mobs/kidrig.js';
import { E } from '../mobs/kit.js';
import { sprite } from '../pixel.js';
import { drawHeadArt, drawEarArt, scarfPiece, shroomPiece, curls, FK } from './head.js';
import { drawPiece } from '../bossart/kit.js';
import { legDefs as legDefsOf, legPhase, stepAt, lowAngle, sinks, placeLeg, legDrawer } from '../mobs/blankquad.js';

const D2R = Math.PI / 180;
// (its curly cream coat; MUD the paws it digs with; INK its own warm outline)
const C = { lt: '#fff9ee', base: '#fbead2', sh: '#e9c6aa', deep: '#cfa08c', guide: '#e9c6aa', nose: '#4a3038' };
const MUD = { lt: '#a8785c', base: '#8a5c48', sh: '#6c4439' };
const INK = '#6f4b50';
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
function curveThrough(pts, n, closed = false) {
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : pts;
  const out = [];
  const from = closed ? 1 : 0;
  const to = closed ? pts.length + 1 : pts.length - 1;
  for (let i = from; i < to; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push(p1.map((_, k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
}

// ---------- The presets (units: game px at scale 1, about the body's middle; x forward, y down) ----------
// (Chibi: a big round head on a deep-chested little body, the legs a dog's, three bones each.)
// The body's outline, round from the neck: [x, y, how much it follows the near foreleg's upper arm,
// how much the near hind leg's thigh]: the bottom of the chest by the elbow moves with the foreleg
// and the haunch with the hind leg, so the legs grow out of the body as they swing.
const DOG_BODY = [
  [12.5, -8.5, 0, 0], [9, -9.6, 0, 0], [0, -9, 0, 0], [-8, -9.2, 0, 0], [-14, -8.6, 0, 0.1], [-18.6, -5, 0, 0.3], [-19.6, 0.4, 0, 0.55],
  [-17.4, 5.2, 0, 0.8], [-11.2, 7.4, 0, 0.85], [-6.4, 5.4, 0, 0.3], [0, 6.6, 0, 0], [5.6, 8.8, 0.35, 0], [9.2, 9, 0.85, 0], [13.6, 4.6, 0.55, 0],
  [16, 0, 0.15, 0], [15.4, -4.4, 0, 0],
];
// A leg: its top joint, inside the body (the shoulder; the hip), then each joint from the last (the
// elbow, the wrist, the paw; the knee, the hock, the paw), and its widths at each.
const DOG = {
  name: 'Dog',
  scale: 1,
  body: DOG_BODY,
  chest: [12, 2.6, 4.6, 4.2],
  fore: { top: [10, 1.2], bones: [[-1, 6.6], [1, 6], [1, 3.4]], w: [7.6, 5.4, 3.8, 3.3] },
  hind: { top: [-13.8, -1.2], bones: [[4.2, 7], [-6.6, 5.6], [0.2, 5.8]], w: [10, 6.6, 3.9, 3.3] },
  far: [-1.8, -0.6],
  paw: { w: 5.4, h: 3, up: 1.3 },
  neck: { base: [11.5, -5.2], len: 8, w: 7.6, ang: -58 },
  head: { rx: 9, ry: 8.5, snout: { at: [1.5, 1.4], len: 11, h: 6.6 }, nose: 1.9, cheek: false },
  ears: { kind: 'flop', near: [-2.4, -6.6], far: [-5.4, -6], size: 1 },
  tail: { root: [-17, -6.4], n: 5, seg: 3.3, w: [4.8, 2.6], start: -2.25, curl: 0.34, bush: 0, tip: 0 },
};
// (A variant: the body stretched or squeezed, the legs longer or shorter, thicker or slimmer.)
const variant = (base, { bx, by, lx, ls, lw }, extra) => {
  const leg = (G) => ({ top: [G.top[0] * bx, G.top[1] * by], bones: G.bones.map(([x, y]) => [x * lx, y * ls]), w: G.w.map((v) => v * lw) });
  return { ...base, ...extra, body: base.body.map(([x, y, f, h]) => [x * bx, y * by, f, h]), fore: leg(base.fore), hind: leg(base.hind), chest: [base.chest[0] * bx, base.chest[1] * by, base.chest[2], base.chest[3]] };
};
// The pup: the dog made a puppy, short in the body and the leg, big in the paw, its head painted (./head.js).
const PUP = variant(DOG, { bx: 0.74, by: 1.02, lx: 0.7, ls: 0.6, lw: 1.1 }, {
  name: 'Dog',
  scale: 0.86,
  paw: { w: 6.6, h: 3.9, up: 1.6 },
  neck: { base: [8.4, -5], len: 10.6, w: 9, ang: -60 },
  head: { rx: 10.4, ry: 9.8, snout: { at: [2.4, 3], len: 10.6, h: 6.6 }, nose: 1.9, cheek: false },
  tail: { root: [-12.6, -5.6], n: 4, seg: 2.7, w: [4.2, 4], start: -2.2, curl: 0.2, bush: 0, tip: 0 },
});
export const BEAST_PRESETS = { dog: PUP };
export const BEAST_KINDS = ['dog'];

// ---------- The animal moves (keys as blankmoves.js; units: x, lift, hop in body heights, fp in leg lengths) ----------
// Its energy: an excitable puppy. It trots where it goes, gallops when it chases, and never stands still.
//   digFling     digs like mad, then shovels the whole heap at you with both paws; one gold mushroom pops up out of it
//   earTrip      charges, steps on its own ear, and goes head over paws into you; sits up dizzy
//   truffleToss  roots up a truffle, tosses it at you, then sees it has lost its truffle
export const BEAST_MOVES = {
  // (the blow lands at 0, as the wind-up ends: the dig, the charge and the rooting are the wind-up, seen in full)
  digFling: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.46, { x: -0.08, dig: 1, pitch: -17, crouch: 0.35, neck: 16, head: 10, ears: 0.3, tailUp: 26, wag: 1, wiggle: 1 }, 'out'],
      [-0.07, { x: -0.1, dig: 1, pitch: -19, crouch: 0.4, neck: 18, head: 12, ears: 0.4, tailUp: 28, wag: 1, wiggle: 1 }],
      [0.05, { x: 0.2, dig: 0, hop: 0.12, pitch: 12, crouch: 0, shove: 1, neck: -14, head: -8, ears: -0.9, tailUp: 8, wag: 0.4, jaw: 0.8 }, 'out'],
      [0.2, { x: 0.2, hop: 0, pitch: 3, crouch: 0.3, shove: 0.75, neck: -6, head: -2, ears: 0.5, tailUp: 18, jaw: 0.7 }, 'in'],
      [0.42, { x: 0.12, crouch: 0.1, shove: 0, neck: -8, head: -4, tailUp: 24, wag: 1, jaw: 0.6 }],
      [0.75, {}],
    ],
    faces: (t) => (t < -0.04 ? 'set' : t < 0.26 ? 'squeeze' : 'happy'),
  },
  earTrip: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.46, { x: -0.16, crouch: 0.6, pitch: -9, wiggle: 1, neck: 4, head: -8, ears: 0.3, tailUp: 28, wag: 1 }, 'out'],
      [-0.32, { x: -0.18, crouch: 0.62, pitch: -9, wiggle: 1, neck: 4, head: -8, ears: 0.3, tailUp: 28, wag: 1 }],
      [-0.2, { x: 0.04, hop: 0.08, wiggle: 0, crouch: 0, pitch: 4, stretch: 0.7, neck: 6, head: 2, ears: -1, tailUp: 10, jaw: 0.7 }, 'out'],
      [-0.12, { x: 0.18, hop: 0.03, stretch: 0.1, pitch: -18, neck: 26, head: 18, ears: 1.5, tailUp: 16, jaw: 0.4 }, 'io'],
      [0.06, { x: 0.46, hop: 0.16, stretch: 0, pitch: -10, neck: 30, head: 26, ears: 0, tailUp: -10 }, 'io'],
      [0.22, { x: 0.66, hop: 0.02, sit: 0.5, pitch: 0, neck: 12, head: 10, ears: 0.4, tailUp: 0 }, 'in'],
      [0.32, { x: 0.68, hop: 0, sit: 1, neck: -4, head: 2, ears: 0.5, tailUp: -8, jaw: 0.35 }, 'out'],
      [0.82, { x: 0.68, hop: 0, sit: 1, neck: -4, head: 2, ears: 0.3, tailUp: -8, jaw: 0.3 }],
      [0.96, { x: 0.34, hop: 0.2, sit: 0, pitch: 6, neck: -8, head: -4, ears: -0.4, tailUp: 14 }, 'out'],
      [1.1, { x: 0, hop: 0, crouch: 0.25, ears: 0.3 }, 'in'],
      [1.26, {}],
    ],
    // (its whole body over, head first, once round)
    roll: [-0.1, 0.22],
    dizzy: [0.26, 0.86],
    faces: (t) => (t < -0.2 ? 'set' : t < -0.08 ? 'amazed' : t < 0.24 ? 'squeeze' : t < 0.86 ? 'dizzy' : 'bright'),
  },
  truffleToss: {
    anticT: 0.6,
    keys: [
      [-0.6, {}],
      [-0.44, { x: -0.04, crouch: 0.35, pitch: -16, neck: 36, head: 16, ears: 0.2, tailUp: 30, wag: 1, wiggle: 1 }, 'out'],
      [-0.18, { x: 0, crouch: 0.4, pitch: -18, neck: 40, head: 18, ears: 0.3, tailUp: 32, wag: 1, wiggle: 1, jaw: 0.3 }],
      [-0.02, { x: 0.12, hop: 0.08, crouch: 0, pitch: 11, neck: -28, head: -28, wiggle: 0, ears: -0.9, tailUp: 12, jaw: 1 }, 'out'],
      [0.18, { x: 0.08, hop: 0, pitch: 2, neck: -10, head: -8, ears: 0.5, tailUp: 22, wag: 1, jaw: 0.7 }],
      [0.48, { x: 0.04, pitch: -2, neck: 4, head: 2, ears: 0.3, tailUp: 6, wag: 0, jaw: 0.1 }],
      [0.7, { x: 0, crouch: 0.25, pitch: -5, neck: 9, head: 5, ears: 0.2, tailUp: -44, wag: 0, jaw: 0 }, 'out'],
      [1.15, { x: 0, crouch: 0.28, pitch: -5, neck: 11, head: 6, ears: 0.2, tailUp: -48, wag: 0, jaw: 0 }],
      [1.4, {}],
    ],
    faces: (t) => (t < -0.12 ? 'down' : t < 0.04 ? 'squeeze' : t < 0.36 ? 'happy' : t < 0.56 ? 'amazed' : 'sad'),
  },
  // (pleased with itself: a play bow, its rump wiggling)
  wag: {
    anticT: 0.12,
    keys: [
      [0, { bow: 1, pitch: -24, crouch: 0.3, wiggle: 1, neck: -14, head: -8, ears: 0.6, wag: 1, tailUp: 14 }],
      [0.16, { bow: 0, hop: 0.12, pitch: 3, wiggle: 0, ears: -0.6, wag: 1, tailUp: 30, jaw: 0.6 }, 'out'],
      [0.32, { bow: 1, pitch: -24, crouch: 0.3, hop: 0, wiggle: 1, neck: -14, head: -8, ears: 0.8, wag: 1, tailUp: 28, jaw: 0.6 }, 'in'],
      [0.48, { bow: 0, hop: 0.12, pitch: 3, wiggle: 0, ears: -0.6, wag: 1, tailUp: 30, jaw: 0.6 }, 'out'],
      [0.64, { pitch: -10, crouch: 0.3, hop: 0, wiggle: 1, ears: 0.8, wag: 1, tailUp: 26, jaw: 0.5 }, 'in'],
      [0.95, {}],
    ],
    faces: () => 'happy',
  },
  hurt: {
    anticT: 0,
    keys: [[0, {}], [0.05, { x: -0.05, pitch: -8, neck: 10, head: -12, ears: -1, crouch: 0.25, tailUp: -18, jaw: 0.3 }, 'out'], [0.2, { x: -0.05, pitch: -6, neck: 8, head: -9, ears: -1, crouch: 0.2, tailUp: -16, jaw: 0.2 }], [0.55, {}]],
  },
  knockdown: {
    anticT: 0,
    keys: [
      [0, {}],
      [0.1, { x: -0.06, pitch: -12, head: -14, ears: -1, tailUp: -16, jaw: 0.4 }, 'out'],
      [0.38, { lie: 1, x: -0.08, neck: 14, head: 16, ears: -1, tailUp: -24, jaw: 0.1 }, 'in'],
      [0.46, { lie: 0.94, x: -0.08, neck: 10, head: 10, ears: -1, tailUp: -24 }, 'out'],
      [1.05, { lie: 1, x: -0.08, neck: 16, head: 18, ears: -0.9, tailUp: -24 }],
      [1.32, { crouch: 0.4, x: -0.04, neck: 0, ears: 0.2 }],
      [1.6, {}],
    ],
    dust: [[0.38, 'body']],
  },
};
// ---------- Its life: quick puppy things, one after another, the moment it stops (world/mobs.js says how long it
// rests, m.restUntil, so only one it has time to finish starts) ----------
//   sniff    nose down, hoovering along the ground, its tail up; something! its head pops up
//   bow      a play bow, its rump wiggling, then two bouncy hops
//   earBat   sits and bats its own long ear with a forepaw; it swings back; bats it again
//   shake    a wet-dog shake from head to tail, its ears flying, crumbs of mud everywhere
//   bark     a bouncy yap, yap at whatever is over there, its head cocked after
const IDLE_LEN = { sniff: 1.9, bow: 1.5, earBat: 1.9, shake: 1.2, bark: 1.4 };
const IDLE_ORDER = ['sniff', 'bow', 'shake', 'bark', 'earBat'];
const ease = (u) => smoothstep(clamp(u, 0, 1));
const win = (u, a, b, c, d) => (u <= a || u >= d ? 0 : u < b ? ease((u - a) / (b - a)) : u <= c ? 1 : 1 - ease((u - c) / (d - c)));
const arc = (u, a, b) => (u <= a || u >= b ? 0 : Math.sin((Math.PI * (u - a)) / (b - a)));
// Its pose on top of its rest; returns its face.
function idleAct(name, u, o, a) {
  const add2 = (k, p) => { if (k > 0) for (const c of Object.keys(p)) o[c] += p[c] * k; };
  if (name === 'sniff') {
    const k = win(u, 0, 0.22, 1.25, 1.42);
    add2(k, { pitch: -9, crouch: 0.2, neck: 37 + Math.sin(u * 7) * 5, head: 14, tailUp: 18, wag: 0.6, x: Math.sin(u * 3.6) * 0.1 });
    a.bkShake = k * 0.035 * Math.sin(u * 46);
    add2(win(u, 1.35, 1.5, 1.7, 1.9), { neck: -14, head: -10, ears: 0.8, tailUp: 20, jaw: 0.3 });
    return u < 1.34 ? 'down' : u < 1.6 ? 'amazed' : 'bright';
  }
  if (name === 'bow') {
    add2(win(u, 0, 0.18, 0.72, 0.84), { bow: 1, pitch: -25, crouch: 0.3, wiggle: 1, neck: -16, head: -8, tailUp: 4, wag: 0.7, jaw: 0.4, ears: 0.4 });
    add2(arc(u, 0.82, 1.08) + arc(u, 1.1, 1.36), { hop: 0.13, pitch: 3, ears: -0.5, jaw: 0.5 });
    return u < 0.8 ? 'bright' : 'happy';
  }
  if (name === 'earBat') {
    const k = win(u, 0, 0.26, 1.42, 1.75);
    add2(k, { sit: 1, scratch: 1, neck: 2, head: 14, tailUp: -4, jaw: 0.4, wag: 0.3 });
    a.tpBat = win(u, 0.25, 0.35, 1.35, 1.5);
    return u > 0.2 && u < 1.45 ? 'down' : 'happy';
  }
  if (name === 'shake') {
    const k = win(u, 0.04, 0.22, 0.78, 1);
    add2(k, { crouch: 0.22, neck: 8, head: 4, wag: 1 });
    a.bkShake = k * 0.27 * Math.sin(u * 38);
    add2(win(u, 0.9, 1, 1.08, 1.2), { neck: -8, head: -4, tailUp: 14 });
    return u < 0.95 ? 'squeeze' : 'bright';
  }
  // bark
  for (const b of [0.08, 0.4]) add2(arc(u, b, b + 0.24), { hop: 0.07, pitch: 6, neck: -12, head: -12, jaw: 1, ears: -0.6 });
  add2(win(u, 0.72, 0.86, 1.2, 1.4), { neck: -6, head: 13, ears: 0.6, tailUp: 10 });
  return u < 0.68 ? 'set' : 'amazed';
}
export const BEAST_SHOW = ['digFling', 'earTrip', 'truffleToss', 'wag', 'hurt', 'knockdown'];
const POOL = ['digFling', 'earTrip', 'truffleToss'];
const lengthOf = (mv) => mv.keys[mv.keys.length - 1][0];
const EASE = { out: (u) => 1 - (1 - u) ** 3, in: (u) => u * u * u, io: smoothstep };
function poseAt(mv, t, antic, base) {
  const K = mv.keys;
  const out = { ...base };
  const chans = new Set();
  for (const [, p] of K) for (const k of Object.keys(p)) chans.add(k);
  if (t < K[0][0]) return out;
  if (t < 0 && K[0][0] >= 0) {
    for (const k of chans) out[k] = (base[k] ?? 0) + ((K[0][1][k] ?? base[k] ?? 0) - (base[k] ?? 0)) * antic;
    return out;
  }
  let i = 0;
  while (i < K.length - 1 && t >= K[i + 1][0]) i++;
  if (i >= K.length - 1) return out;
  const [t0, p0] = K[i];
  const [t1, p1, e = 'io'] = K[i + 1];
  const u = (EASE[e] ?? smoothstep)(Math.min(1, Math.max(0, (t - t0) / Math.max(1e-3, t1 - t0))));
  for (const k of chans) {
    const a = p0[k] ?? base[k] ?? 0;
    const b = p1[k] ?? base[k] ?? 0;
    out[k] = a + (b - a) * u;
  }
  return out;
}
const since = (moments, t, len) => {
  let best = -1;
  for (const m of moments ?? []) if (typeof m === 'number' && t >= m && t <= m + len) best = (t - m) / len;
  return best;
};

const CH = ['x', 'lift', 'hop', 'pitch', 'spine', 'crouch', 'sit', 'lie', 'stretch', 'neck', 'head', 'jaw', 'ears', 'tailUp', 'wag', 'fpX', 'fpY', 'dig', 'shove', 'scratch', 'wiggle', 'bow'];
const EMPTY = () => sprite('rig|blankempty', () => ({ w: 1, h: 1, shapes: [], res: 1, bare: true }));

// ---------- One rig for a preset ----------
function beastRig(kindName) {
  const P0 = BEAST_PRESETS[kindName];
  const s = P0.scale;
  const sc = (v) => v * s;
  const P = P0;
  // Its legs at rest (blankquad.js: three bones each, like a real dog's).
  const legDefs = legDefsOf(P, sc);
  const hb = sc((legDefs.foreN.rest[3][1] + legDefs.hindN.rest[3][1]) / 2 + P.paw.up);
  const bodyLen = sc(Math.max(...P.body.map((p) => p[0])) - Math.min(...P.body.map((p) => p[0])));
  const H = hb + sc(P.neck.len * 0.9 + P.head.ry * 1.6);
  const LF = legDefs.foreN.lens.reduce((x, y) => x + y, 0);
  const stride = LF * 1.15;
  // (a puppy trots everywhere: 34 a second is a quick, light trot of two strides; chasing, it gallops)
  const walkSpeed = 34;
  // (how far the body goes in one whole stride: its legs are short, so a trot or a gallop springs it along between steps)
  const cycle = (tr, rn) => stride * (1 + 0.68 * tr * (1 - rn) + 1.25 * rn);

  // (the beat of its paw at its ear)
  const batOf = (t) => 0.5 - 0.5 * Math.cos(t * TAU * 2.3);

  // The skeleton, worked out each frame from the channels (rig space: feet at 0, 0, y down).
  function skeleton(S, a) {
    const t = a.t;
    const w = a.walkW ?? 0;
    const st = a.mo.rig;
    const run = st.bkRun ?? 0;
    const trot = st.bkTrot ?? 0;
    const u = st.bkU ?? 0;
    const lie = clamp(S.lie, 0, 1);
    const sit = clamp(S.sit, 0, 1);
    // The step first: a planted paw ahead of its shoulder or hip, or behind it, holds that end of
    // the body lower (the leg slants), so the shoulders and the hips rise and dip in turn as each
    // leg passes under them and the body rocks and bobs with every step, of itself; in a gallop's
    // flight, no paw down, it floats; the spine flexes with the stride (most in the gallop).
    const steps = {};
    const spring = Math.max(run, trot * 0.5);
    for (const k of Object.keys(legDefs)) steps[k] = stepAt(u, legPhase(k, trot, run), spring, cycle(trot, run), LF);
    const { fS, hS, down } = sinks(legDefs, steps);
    const float = down ? 0 : LF * 0.07 * run;
    // (rocking over the legs as a long body does, the taurs' calm: the seesaw's lever taken as the
    // whole body's length, not just from shoulder to hip)
    const rock = Math.atan2((fS - hS) * w, bodyLen * 1.6);
    const pivot = [S.x, -(hb + S.lift - S.crouch * hb * 0.3 - lie * hb * 0.62 - sit * hb * 0.36) - S.hop + ((fS + hS) * 0.35 - float - LF * 0.15 * trot * (1 - run) * (0.5 - 0.5 * Math.cos(4 * Math.PI * u))) * w];
    const shk = a.bkShake ?? 0;
    const th = (-S.pitch - sit * 30) * D2R + rock + Math.sin(TAU * u + 0.8) * 0.1 * run * w + shk * 0.35;
    const spine = S.spine + Math.sin(4 * Math.PI * u + 0.5) * (0.6 + 0.8 * trot + 4 * run) * w;
    const thC = th - (spine * D2R) / 2;
    const thH = th + (spine * D2R) / 2 + S.wiggle * Math.sin(t * 24) * 0.09 - shk * 0.6;
    // (the head held steady, a small nod with the forefeet, steadier than the body)
    const nod = Math.sin(4 * Math.PI * u - 1) * (0.8 + 0.8 * trot + 2 * run) * w - (rock / D2R) * 0.8;
    const half = bodyLen * 0.5;
    // (a point of the body on the spine: between the chest's bone and the hips' by how far forward)
    const spinePt = (p) => {
      const q = [sc(p[0]), sc(p[1])];
      const k = smoothstep((q[0] + half * 0.3) / (half * 0.6));
      return add(pivot, add(rot(q, thC).map((v) => v * k), rot(q, thH).map((v) => v * (1 - k))));
    };
    // Each leg: where its paw goes (the step, or a pose: reaching, a leap, tucked up, lying, sitting),
    // how its lowest bone slants, then its upper two bones reaching the joint above the paw (the
    // elbow bending back, the knee forward).
    const tuck = clamp(S.hop / (hb * 0.5), 0, 1) * (1 - clamp(S.stretch, 0, 1));
    const ground = -sc(P.paw.up);
    const Lg = {};
    for (const [k, L] of Object.entries(legDefs)) {
      const g = steps[k];
      // (the shoulder blade slides along the ribs with the foreleg's swing; the hip is fixed in the pelvis)
      const T = spinePt(L.hind ? L.top : [L.top[0] + (g.dx / s) * 0.06 * w, L.top[1]]);
      let paw = [sc(L.rest[3][0]) + S.x * 0.35 * (1 - w) + g.dx * w, ground - g.lift * w - S.hop];
      let a3 = lerp(L.a3, lowAngle(L, g), w);
      const to = (q, ang, k2) => {
        paw = [lerp(paw[0], q[0], k2), lerp(paw[1], q[1], k2)];
        a3 = lerp(a3, ang, k2);
      };
      if (k === 'foreN' && (S.fpX || S.fpY)) {
        paw = add(paw, [S.fpX * LF, -S.fpY * LF]);
        a3 = lerp(a3, 0.6, clamp(S.fpY, 0, 1));
      }
      // (digging: the forepaws scrabbling by turns; shoving: both flung out ahead; batting: a forepaw up at its ear)
      if (S.dig > 0 && !L.hind) {
        const q = t * TAU * 5 + (k === 'foreF' ? Math.PI : 0);
        to([T[0] + LF * (0.42 + Math.cos(q) * 0.4), ground - Math.max(0, Math.sin(q)) * LF * 0.5], L.a3 + 0.5 * Math.cos(q), clamp(S.dig, 0, 1));
      }
      if (S.bow > 0 && !L.hind) to([T[0] + LF * (k === 'foreN' ? 0.72 : 0.62), ground], 1, clamp(S.bow, 0, 1));
      if (S.shove > 0 && !L.hind) to(add(T, [LF * (k === 'foreN' ? 0.86 : 0.72), LF * 0.2]), 1.1, clamp(S.shove, 0, 1));
      if (S.stretch > 0) to(add(T, L.hind ? [-LF * 0.9, LF * 0.34] : [LF * 0.88, LF * 0.32]), L.hind ? -1.25 : 0.75, clamp(S.stretch, 0, 1));
      if (tuck > 0) to(add(T, L.hind ? [LF * 0.12, LF * 0.5] : [LF * 0.14, LF * 0.52]), L.hind ? -0.95 : -1.95, tuck);
      if (lie > 0) to(L.hind ? [T[0] + LF * 0.42, ground] : [T[0] + LF * 0.9, ground], L.hind ? 1.4 : 1.45, lie);
      // (sitting: the hind legs folded flat under the rump, the forelegs straight down under the chest)
      if (sit > 0) to(L.hind ? [T[0] + LF * 0.36, ground] : [T[0] - LF * 0.2, ground], L.hind ? 1.32 : L.a3, sit);
      if (S.scratch > 0 && k === 'foreN') to(add(T, [LF * (0.62 + batOf(t) * 0.22), LF * (0.12 - batOf(t) * 0.42)]), 1.9, clamp(S.scratch, 0, 1));
      const bones = placeLeg(L, T, paw, a3);
      // (a planted paw lies flat; a lifted one tips with its bone)
      const flat = g.v < 0 && Math.max(lie, sit * (L.hind ? 1 : 0), tuck) < 0.5 ? 0.22 : 0.62;
      Lg[k] = { hind: L.hind, ...bones, rot: (a3 - L.a3) * flat, w: L.w };
    }
    // The body's outline points follow the spine, and near the near legs those legs' upper bones:
    // the chest's bottom by the elbow turns with the upper arm about the shoulder, the haunch with
    // the thigh about the hip.
    // (the bone's turn from its rest the short way round: a leg raised past straight up crossed the
    // angle's wrap and swung the chest a whole turn in one frame, 2026-11-26)
    const wrapT = (v) => Math.atan2(Math.sin(v), Math.cos(v));
    const dF = wrapT(Lg.foreN.up - (legDefs.foreN.up + thC)) * 0.55;
    const dH = wrapT(Lg.hindN.up - (legDefs.hindN.up + thH)) * 0.55;
    const turnAbout = (q, c, ang) => add(c, rot([q[0] - c[0], q[1] - c[1]], ang));
    const bodyPt = (p) => {
      let q = spinePt(p);
      if (p[2]) q = lerp2(q, turnAbout(q, Lg.foreN.T, dF), p[2]);
      if (p[3]) q = lerp2(q, turnAbout(q, Lg.hindN.T, dH), p[3]);
      return q;
    };
    const L = Lg;
    // The neck and the head, on the chest.
    const nb = bodyPt(P.neck.base);
    const na = thC + (P.neck.ang + S.neck + nod * 0.5 + sit * 12) * D2R;
    const hp = add(nb, [Math.cos(na) * sc(P.neck.len), Math.sin(na) * sc(P.neck.len)]);
    const ha = thC + (S.neck + S.head + nod + sit * 26) * D2R + shk;
    // The ears: each a spring trailing the head's swing.
    const earGoal = S.ears;
    const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
    const e = (st.bkEar ??= { x: 0, v: 0, last: ha });
    const spin = dt > 0 ? (ha - e.last) / dt : 0;
    e.last = ha;
    // (and bounce as the body rises and falls, the drop at each step flinging them)
    const vy = dt > 0 ? (pivot[1] - (st.bkPy ?? pivot[1])) / dt : 0;
    const ay = dt > 0 ? (vy - (st.bkVy ?? vy)) / dt : 0;
    st.bkPy = pivot[1];
    st.bkVy = vy;
    e.v += (-(e.x * 170) - e.v * 16 - spin * 3 + clamp(ay, -900, 900) * 0.004 - (a.bkShake ?? 0) * 420) * dt;
    e.x += e.v * dt;
    e.x = clamp(e.x, -0.75, 0.75);
    // The tail: from the rump, raised, wagging, trailing back as it runs; each piece a spring that
    // follows the one before it, a little looser toward the tip, so the body's rocks and turns and
    // a wag run down it as a wave, the tip trailing and whipping after.
    const tr = bodyPt(P.tail.root);
    const tail = [tr];
    const wagA = S.wag * Math.sin(t * 19) * 0.6;
    const ch = (st.bkTail ??= []);
    let prevA = null;
    for (let i = 1; i <= P.tail.n; i++) {
      const kf = i / P.tail.n;
      let goal;
      // (raised: turned up from its rest; running: streamed back toward level behind)
      if (i === 1) goal = thH + P.tail.start + S.tailUp * D2R + wagA;
      else goal = prevA + P.tail.curl + wagA * 0.2 + Math.sin(t * 1.6 - i * 0.7) * 0.015;
      goal += (w * 0.05 + run * 0.08) * (P.tail.start < 0 ? -1 : 1) * kf;
      const sp = (ch[i] ??= { x: goal, v: 0 });
      const kk = 300 - kf * 120;
      const cc = 22 - kf * 6;
      for (let n = 0; n < 2; n++) {
        sp.v += ((goal - sp.x) * kk - sp.v * cc) * (dt / 2);
        sp.x += sp.v * (dt / 2);
      }
      if (!(Math.abs(sp.x - goal) < 1.2)) sp.x = goal + clamp(sp.x - goal, -1.2, 1.2);
      prevA = sp.x;
      const next = add(tail[i - 1], [Math.cos(sp.x) * sc(P.tail.seg), Math.sin(sp.x) * sc(P.tail.seg)]);
      // (it lies along the ground, never through it)
      next[1] = Math.min(next[1], -sc(P.tail.w[1]) * 0.5);
      tail.push(next);
    }
    const roll = a.bkRoll ?? 0;
    if (roll) {
      const c = [pivot[0] + sc(3), pivot[1] - sc(3)];
      const R = (p) => add(c, rot([p[0] - c[0], p[1] - c[1]], roll));
      for (const g of Object.values(L)) { for (const q of ['T', 'J1', 'J2', 'P']) g[q] = R(g[q]); g.rot += roll; }
      // (kept off the ground: its lowest point as it goes round)
      const up = Math.sin(Math.min(Math.PI, roll / 2)) * -sc(11);
      const Ru = (p) => { const q = R(p); return [q[0], q[1] + up]; };
      for (const g of Object.values(L)) for (const q of ['T', 'J1', 'J2', 'P']) g[q] = [g[q][0], g[q][1] + up];
      return { pivot, th: th + roll, thC: thC + roll, thH: thH + roll, bodyPt: (p) => Ru(bodyPt(p)), spinePt: (p) => Ru(spinePt(p)), legs: L, nb: Ru(nb), hp: Ru(hp), ha: ha + roll, roll, jaw: clamp(S.jaw, 0, 1), ear: e.x, ears: earGoal, tail: tail.map(Ru), twitch: [0, 0] };
    }
    return { pivot, th, thC, thH, bodyPt, spinePt, legs: L, nb, hp, ha, roll: 0, jaw: clamp(S.jaw, 0, 1), ear: e.x, ears: earGoal, tail, twitch: a.bkTwitch ?? [0, 0] };
  }

  // ---------- Drawing ----------
  const colour = (a, c) => {
    const k = Math.min(0.85, (a.flash ?? 0) * 6);
    if (k <= 0) return c;
    const [r, g, b] = hexRgb(c);
    return `rgb(${Math.round(r + (255 - r) * k)},${Math.round(g + (255 - g) * k)},${Math.round(b + (255 - b) * k)})`;
  };
  const poly = (ctx, pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };
  const edge = (ctx) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const QD = legDrawer({ C, edge });
  const { tubePath, limb } = QD;
  // A leg (blankquad.js): the far ones under the body, the near ones over its side, grown out of it;
  // the paw a soft round, flat on the ground, tipping as it lifts.
  function drawLeg(ctx, a, mode, k) {
    const sk = a.bk;
    const Lg = sk.legs[k];
    const far = k.endsWith('F');
    const pw = sc(P.paw.w);
    const ph = sc(P.paw.h);
    const path = (c2, grow = 0) => {
      const [cx, cy] = add(Lg.P, rot([pw * 0.16, ph * 0.08], Lg.rot));
      c2.moveTo(cx + pw * 0.5 + grow, cy);
      c2.ellipse(cx, cy, pw * 0.5 + grow, ph * 0.5 + grow, Lg.rot, 0, TAU);
    };
    QD.drawLeg(ctx, mode, Lg, {
      far,
      colour: (c) => colour(a, c),
      tint: (c, al) => tint(a, c, al),
      bodyPts: far ? null : (sk.bodyPts ??= outline.map(sk.bodyPt)),
      foot: { path },
      unit: s,
    });
    if (mode === 'line') return;
    // (mud to the ankles, its edge uneven)
    ctx.save();
    tubePath(ctx, [Lg.J2, Lg.P], [Lg.w[2], Lg.w[3]]);
    path(ctx);
    ctx.clip('nonzero');
    ctx.translate(Lg.P[0], Lg.P[1]);
    ctx.rotate(Lg.rot);
    ctx.beginPath();
    ctx.moveTo(-pw, ph * 2);
    ctx.lineTo(-pw, -ph * 0.3);
    const e0 = [[-0.5, -0.55], [-0.28, -0.1], [-0.04, -0.5], [0.16, -0.95], [0.34, -0.2], [0.52, -0.32], [1, -0.1]];
    let q0 = [-pw, -ph * 0.3];
    for (const [ex, ey] of e0) {
      const q = [ex * pw, ey * ph];
      ctx.quadraticCurveTo(q0[0], q0[1], (q0[0] + q[0]) / 2, (q0[1] + q[1]) / 2);
      q0 = q;
    }
    ctx.lineTo(pw, ph * 2);
    ctx.closePath();
    ctx.fillStyle = colour(a, far ? MUD.sh : MUD.base);
    ctx.fill();
    ctx.restore();
    if (!far) {
      ctx.fillStyle = tint(a, MUD.lt, 0.9);
      ctx.beginPath();
      ctx.ellipse(Lg.P[0] + pw * 0.26, Lg.P[1] - ph * 0.12, pw * 0.24, ph * 0.17, Lg.rot, 0, TAU);
      ctx.fill();
    }
  }
  // A colour with see-through (and the hit flash).
  const tint = (a, c, al) => {
    const k = Math.min(0.85, Math.max(0, (a.flash ?? 0) * 6));
    const [r, g, b] = hexRgb(c);
    const f = (v) => Math.round(v + (255 - v) * k);
    return `rgba(${f(r)},${f(g)},${f(b)},${al})`;
  };
  // The body: its outline (skinned to the spine and the near legs), the back lit, the belly between
  // the legs in soft shade, the shoulder and the haunch lit round where the legs move them, a pale
  // chest.
  // (curly: the smooth outline pushed out in soft round lumps, so the coat reads woolly at every size)
  const outline = (() => {
    const O = curveThrough(P.body, 10, true);
    const n = O.length;
    let len = 0;
    const at = O.map((p, i) => { const q = O[(i + 1) % n]; const v = len; len += Math.hypot(q[0] - p[0], q[1] - p[1]); return v; });
    const lumps = Math.round(len / 5.6);
    return O.map((p, i) => {
      const a0 = O[(i + n - 2) % n];
      const b0 = O[(i + 2) % n];
      const d = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
      const k = 1.3 * Math.abs(Math.sin((at[i] / len) * lumps * Math.PI)) ** 0.8 - 0.4;
      return [p[0] - ((b0[1] - a0[1]) / d) * k, p[1] + ((b0[0] - a0[0]) / d) * k, p[2], p[3]];
    });
  })();
  // (the longest unbroken run of outline points that pass, wrapping round the end of the outline)
  const runOf = (ok) => {
    const n = outline.length;
    const start = outline.findIndex((p) => !ok(p));
    let best = [];
    let cur = [];
    for (let j = 1; j <= n; j++) {
      const i = (start + j) % n;
      if (ok(outline[i])) cur.push(i);
      else {
        if (cur.length > best.length) best = cur;
        cur = [];
      }
    }
    return cur.length > best.length ? cur : best;
  };
  const backIdx = runOf((p) => p[1] < -5.5);
  // (where the belly's shade fades out: just clear of the near legs' elbow and knee at rest)
  const bellyEnds = [legDefs.hindN.rest[1][0] + P.hind.w[1] / 2 + 0.5, legDefs.foreN.rest[1][0] - P.fore.w[1] / 2 - 0.5];
  const bellyIdx = runOf((p) => p[1] > 4.5 && p[0] > P.hind.top[0] + 1.5 && p[0] < P.fore.top[0] - 0.5);
  function drawBody(ctx, a, mode) {
    const sk = a.bk;
    const pts = (sk.bodyPts ??= outline.map(sk.bodyPt));
    poly(ctx, pts);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill();
    ctx.save();
    poly(ctx, pts);
    ctx.clip();
    const [sr, sg, sb] = hexRgb(C.sh);
    const [lr, lg, lb] = hexRgb(C.lt);
    const glow = (c, r, k, rgb) => {
      const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
      gr.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${k})`);
      gr.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
      ctx.fillStyle = gr;
      ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
    };
    // the back's light, a band in from the top
    const back = backIdx.map((i) => outline[i]);
    // (tapering to nothing at both ends, so it never ends in a sliver)
    const tb = (i) => 3.2 * smoothstep(Math.min(i, back.length - 1 - i) / 3);
    poly(ctx, [...back.map(sk.bodyPt), ...back.map(([x, y, f, h], i) => sk.bodyPt([x, y + tb(i), f, h])).reverse()]);
    ctx.fillStyle = `rgba(${lr},${lg},${lb},0.75)`;
    ctx.fill();
    // the belly's shade, between the legs, fading out before them (so where a leg comes out of the
    // body, the body there is the leg's own colour, no seam)
    const belly = bellyIdx.map((i) => outline[i]);
    if (belly.length > 1) {
      const tl = (i) => 3.6 * smoothstep(Math.min(i, belly.length - 1 - i) / 3);
      poly(ctx, [...belly.map(sk.bodyPt), ...belly.map(([x, y, f, h], i) => sk.bodyPt([x, y - tl(i), f, h])).reverse()]);
      const [g0, g1] = [sk.bodyPt([bellyEnds[0], 6]), sk.bodyPt([bellyEnds[1], 6])];
      const bg = ctx.createLinearGradient(g0[0], g0[1], g1[0], g1[1]);
      bg.addColorStop(0, `rgba(${sr},${sg},${sb},0)`);
      bg.addColorStop(0.3, `rgba(${sr},${sg},${sb},0.7)`);
      bg.addColorStop(0.7, `rgba(${sr},${sg},${sb},0.7)`);
      bg.addColorStop(1, `rgba(${sr},${sg},${sb},0)`);
      ctx.fillStyle = bg;
      ctx.fill();
    }
    glow(sk.bodyPt(P.chest), sc(P.chest[2]) * 1.2, 0.85, [lr, lg, lb]);
    // (the haunch and the shoulder lit round, soft, moving with the legs under them)
    const Lf = sk.legs.foreN;
    const Lh = sk.legs.hindN;
    glow(add(lerp2(Lh.T, Lh.J1, 0.25), [-sc(1.4), -sc(1.2)]), sc(6.5), 0.5, [lr, lg, lb]);
    glow(add(lerp2(Lf.T, Lf.J1, 0.3), [-sc(0.4), -sc(0.6)]), sc(4.4), 0.4, [lr, lg, lb]);
    // a few loose curls in the coat
    ctx.strokeStyle = tint(a, C.deep, 0.75);
    ctx.lineWidth = 0.45;
    ctx.lineCap = 'round';
    for (const [x, y, r0, q0] of [[-9.6, -4, 1.7, 2.6], [-4.4, -5.6, 1.6, 3], [0.6, -3.6, 1.7, 2.4], [-6.2, 0.2, 1.5, 2.2], [-11, 1.2, 1.5, 2.8]]) {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const q = q0 + i * 0.4;
        const k = r0 * (1 - i * 0.045);
        const p = sk.bodyPt([x + Math.cos(q) * k, y + Math.sin(q) * k, 0, x < -8 ? 0.3 : 0]);
        if (i) ctx.lineTo(...p);
        else ctx.moveTo(...p);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawNeck(ctx, a, mode) {
    const sk = a.bk;
    const pts = curveThrough([sk.nb, sk.hp], 5);
    const wl = pts.map(() => sc(P.neck.w));
    tubePath(ctx, pts, wl);
    if (mode === 'line') return edge(ctx);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
  }
  const flashOf = (a) => Math.min(0.85, (a.flash ?? 0) * 6);
  // (the ears hang: they turn back against the head's tilt, and swing on their spring)
  function drawEar(ctx, a, mode, k) {
    const sk = a.bk;
    const far = k === 'far';
    ctx.save();
    ctx.translate(sk.hp[0], sk.hp[1]);
    ctx.rotate(sk.ha);
    // (the far one, rooted at the front of the head, hangs less, or it would fall across the nose)
    drawEarArt(ctx, mode, flashOf(a), far, -(sk.ha - sk.roll) * (far ? 0.12 : 0.7) - sk.ears * (far ? 0.14 : 0.42) * (far ? -1 : 1) + sk.ear * (far ? 0.5 : 1.1) - sk.twitch[far ? 1 : 0] * 0.3 - (far ? 0 : (a.tpBat ?? 0) * batOf(a.t - 0.05) * 0.95));
    ctx.restore();
  }
  function drawHead(ctx, a, mode) {
    const sk = a.bk;
    ctx.save();
    ctx.translate(sk.hp[0], sk.hp[1]);
    ctx.rotate(sk.ha);
    drawHeadArt(ctx, mode, flashOf(a), { face: a.tpFace ?? 'calm', open: clamp((sk.jaw - 0.12) * 1.15, 0, 1) });
    ctx.restore();
  }
  function drawScarf(ctx, a, mode) {
    const sk = a.bk;
    const at = lerp2(sk.nb, sk.hp, 0.3);
    ctx.save();
    ctx.translate(at[0] + sc(1.6), at[1] + sc(1));
    ctx.rotate(sk.thC * 0.6 + sk.ear * 0.25);
    ctx.scale(FK, FK);
    drawPiece(ctx, scarfPiece(), mode, flashOf(a));
    ctx.restore();
  }
  function drawTail(ctx, a, mode) {
    const T = a.bk.tail;
    const n = T.length;
    const wl = T.map((_, i) => {
      const v = i / (n - 1);
      return sc(lerp(P.tail.w[0], P.tail.w[1], v) + P.tail.bush * Math.sin(Math.PI * Math.min(1, v * 1.1)));
    });
    const pts = curveThrough(T, 3);
    const W = pts.map((_, i) => {
      const f = (i / (pts.length - 1)) * (n - 1);
      const j = Math.min(n - 2, Math.floor(f));
      return lerp(wl[j], wl[j + 1], f - j);
    });
    tubePath(ctx, pts, W);
    // (a pompom of curls at its tip)
    const tip = T[n - 1];
    const an = Math.atan2(T[n - 1][1] - T[n - 2][1], T[n - 1][0] - T[n - 2][0]);
    const pom = curls(0, 0, sc(4.6), sc(4.4), 7, 0.2).map((q) => add([tip[0] + Math.cos(an) * sc(1.4), tip[1] + Math.sin(an) * sc(1.4)], rot(q, an)));
    if (mode === 'line') {
      edge(ctx);
      poly(ctx, pom);
      return edge(ctx);
    }
    ctx.fillStyle = colour(a, C.base);
    ctx.fill('nonzero');
    ctx.save();
    tubePath(ctx, pts, W);
    ctx.clip('nonzero');
    tubePath(ctx, pts.map(([x, y], i) => [x, y + W[i] * 0.3]), W.map((v) => v * 0.45));
    ctx.fillStyle = colour(a, C.sh);
    ctx.fill('nonzero');
    if (P.tail.tip > 0) {
      const k0 = Math.floor(pts.length * (1 - P.tail.tip));
      tubePath(ctx, pts.slice(k0), W.slice(k0).map((v) => v * 1.1));
      ctx.fillStyle = colour(a, C.lt);
      ctx.fill('nonzero');
    }
    ctx.restore();
    poly(ctx, pom);
    ctx.fillStyle = colour(a, C.base);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = tint(a, C.lt, 0.95);
    ctx.beginPath();
    ctx.arc(pom[0][0] * 0 + tip[0] + sc(0.8), tip[1] - sc(2.2), sc(2.8), 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // ---------- Effects: a swipe's trail, sparkles, dust, speed lines ----------
  const puff = (ctx, x, y, r, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f6e8d6';
    ctx.strokeStyle = '#dcc3a8';
    ctx.lineWidth = Math.max(0.4, r * 0.12);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
  };
  const rnd1 = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  // (a crumb of earth: round, rimmed in its own ink, a light on top)
  const crumb = (ctx, x, y, r, k = 1) => {
    ctx.globalAlpha = k;
    for (const [dr, dx, dy, c] of [[0.5, 0, 0, INK], [0, 0, 0, MUD.base], [-r * 0.55, r * 0.22, -r * 0.3, MUD.lt]]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, Math.max(0.1, r + dr), 0, TAU);
      ctx.fill();
    }
  };
  const gold = (ctx, x, y, r, k) => {
    ctx.globalAlpha = k * 0.35;
    ctx.fillStyle = '#ffd873';
    ctx.beginPath();
    ctx.arc(x, y, r * 2, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = k;
    ctx.fillStyle = '#fff0b4';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };
  // (the truffle: a knobbly dark ball, its bumps catching the light)
  const truffle = (ctx, x, y, q, k = 1) => {
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(x, y);
    ctx.rotate(q);
    const lump = curls(0, 0, 3.7, 3.4, 7, 0.14);
    poly(ctx, lump);
    ctx.fillStyle = '#5a3d42';
    ctx.fill();
    ctx.strokeStyle = '#3d272d';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = '#8b6560';
    for (const [bx, by, br] of [[-1.5, -1.3, 0.9], [1.2, -1.7, 0.75], [0.3, 0.6, 0.85], [-1.7, 1.4, 0.6], [2, 0.9, 0.6]]) {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };
  const noseOf = (sk) => add(sk.hp, rot([8.6, 3.4], sk.ha));
  const heap = (ctx, x, k, al) => {
    if (k <= 0.04) return;
    al *= Math.min(1, k * 5);
    for (const [dx, dy, rr] of [[-4, -1, 2], [3.8, -1, 2], [0, -1.6, 2.8], [-1.8, -3, 1.7], [2, -3.1, 1.6]]) crumb(ctx, x + dx * (0.25 + 0.75 * k), dy * k + (1 - k) * 1.5, rr * (0.4 + 0.6 * k), al);
  };
  function drawFx(ctx, m, a) {
    const sk = a.bk;
    const st = a.mo.rig;
    const mv = a.bkMove?.mv;
    const t = a.bkMove?.t ?? 0;
    const M = BEAST_MOVES;
    ctx.save();
    if (mv === M.digFling) {
      const x0 = sk.pivot[0] + bodyLen * 0.62;
      if (t < 0) {
        // (digging: the heap growing at its paws, crumbs hopping out of it)
        const q = 1 + t / mv.anticT;
        heap(ctx, x0 + 11, ease((q - 0.2) * 1.3) * 1.15, 1);
        for (let i = 0; i < 9; i++) {
          const n = a.t * 2.8 + i / 9;
          const f = n % 1;
          const e = rnd1(i, Math.floor(n));
          if (q < 0.24) continue;
          crumb(ctx, x0 + 12 + e * 15 * f, -2 - Math.sin(Math.PI * f) * (5 + rnd1(i, 9) * 9), 0.6 + e * 0.6, Math.min(1, (1 - f) * 4, f * 8));
        }
      } else {
        // (flung: the whole heap in a low wave, crumb by crumb, landing and rolling out)
        for (let i = 0; i < 22; i++) {
          const e = rnd1(i, 1);
          const e2 = rnd1(i, 2);
          const u = t - rnd1(i, 3) * 0.05 + 0.02;
          if (u < 0) continue;
          const vx = 50 + e * 85;
          const vy = -(38 + e2 * 66);
          const land = (-vy * 2) / 270;
          const T = Math.min(u, land);
          const x = x0 + 6 + vx * T + (u > land ? (1 - Math.exp(-(u - land) * 7)) * 4 : 0);
          crumb(ctx, x, -3 + vy * T + 135 * T * T, 0.8 + rnd1(i, 4) ** 2 * 2.3, clamp((0.75 - u) / 0.22, 0, 1));
        }
        for (let i = 0; i < 3; i++) puff(ctx, x0 + 4 + i * 6 + t * 18, -3 - i, 3.2 + t * 7 - i * 0.5, 0.6 * clamp(1 - t / 0.4, 0, 1));
        // (and out of it, one of her gold mushrooms, up with a pop)
        const p = clamp((t - 0.16) / 0.18, 0, 1);
        const al = clamp((0.78 - t) / 0.12, 0, 1);
        if (p > 0 && al > 0) {
          const g = p < 1 ? Math.sin((p * Math.PI) / 2) * 1.12 : 1 + 0.12 * Math.exp(-(t - 0.34) * 14) * Math.cos((t - 0.34) * 26);
          ctx.save();
          ctx.globalAlpha = al;
          ctx.translate(x0 + 21, -1.6);
          ctx.scale(FK * 0.95 * g, FK * 0.95 * g);
          drawPiece(ctx, shroomPiece(), 'line', 0);
          drawPiece(ctx, shroomPiece(), 'fill', 0);
          ctx.restore();
          for (const [dx, rr] of [[-3.4, 1.1], [3.3, 1.2], [-1.2, 1.4], [1.3, 1.3]]) crumb(ctx, x0 + 21 + dx, 0.4, rr, al);
          for (let i = 0; i < 5; i++) gold(ctx, x0 + 21 + Math.sin(i * 2.4) * (3 + 10 * (t - 0.16)), -8 - (t - 0.16) * (12 + i * 5), 0.55, al * clamp(1 - (t - 0.16) / 0.55, 0, 1));
        }
      }
    }
    if (mv === M.earTrip) {
      for (const [d0, x] of [[-0.3, sk.pivot[0] - 8], [0.22, sk.pivot[0]]]) {
        const dp = since([d0], t, 0.4);
        if (dp < 0) continue;
        st.tpDust ??= {};
        const gx = (st.tpDust[d0] ??= x);
        for (const q of [-1, 1]) for (let i = 0; i < 2; i++) puff(ctx, gx + q * (4 + i * 4) * (0.5 + dp), -2 - dp * 2, (2.6 - i * 0.6) * (0.6 + dp * 0.8), 0.75 * (1 - dp));
      }
      if (t < -0.4) st.tpDust = {};
      // (dizzy: little gold mushrooms and a star's light going round its head)
      if (t > mv.dizzy[0] && t < mv.dizzy[1]) {
        const k = win(t, mv.dizzy[0], mv.dizzy[0] + 0.1, mv.dizzy[1] - 0.12, mv.dizzy[1]);
        for (let i = 0; i < 3; i++) {
          const q = t * 6.5 + (i * TAU) / 3;
          const x = sk.hp[0] + Math.cos(q) * 11;
          const y = sk.hp[1] - 15 + Math.sin(q) * 3;
          ctx.save();
          ctx.globalAlpha = k;
          ctx.translate(x, y + 2);
          ctx.rotate(Math.cos(q) * 0.3);
          ctx.scale(0.27, 0.27);
          drawPiece(ctx, shroomPiece(), 'line', 0);
          drawPiece(ctx, shroomPiece(), 'fill', 0);
          ctx.restore();
        }
      }
    }
    if (mv === M.truffleToss) {
      const n = noseOf(sk);
      const q = 1 + t / mv.anticT;
      const OFF = -0.1;
      if (t < OFF) st.tpToss = null;
      // (the hole it roots in, crumbs hopping, the truffle coming up out of it on its nose)
      st.tpHole = t < -0.3 || st.tpHole == null ? n[0] + 2 : st.tpHole;
      heap(ctx, st.tpHole, 0.75 * ease((q - 0.2) * 2), clamp((0.5 - t) / 0.2, 0, 1));
      if (t < -0.14 && q > 0.3) for (let i = 0; i < 5; i++) {
        const nn = a.t * 2.6 + i / 5;
        const f = nn % 1;
        crumb(ctx, st.tpHole + 5 + rnd1(i, Math.floor(nn)) * 12 * f, -2 - Math.sin(Math.PI * f) * 8, 0.75, Math.min(1, (1 - f) * 4));
      }
      if (t < OFF) {
        if (q > 0.5) truffle(ctx, n[0] + 1.5, Math.min(-2.6, n[1] + 1.5 + (1 - ease((q - 0.5) / 0.2)) * 3), 0.2 * Math.sin(a.t * 20));
      } else {
        st.tpToss ??= [n[0] + 2, n[1]];
        const [x0, y0] = st.tpToss;
        const u = t - OFF;
        // (off its nose and onto you with a bonk, high up off your head, down, one more hop, and away into gold dust)
        const x = x0 + Math.min(u, 0.16) * 112 + clamp(u - 0.16, 0, 0.62) * 24;
        let y;
        if (u < 0.16) y = lerp(y0, -17, u / 0.16) - Math.sin((Math.PI * u) / 0.16) * 4;
        else if (u < 0.56) y = lerp(-17, -3.4, (u - 0.16) / 0.4) - Math.sin((Math.PI * (u - 0.16)) / 0.4) * 17;
        else y = -3.4 - (u < 0.78 ? Math.sin((Math.PI * (u - 0.56)) / 0.22) * 4.5 : 0);
        const gone = clamp((u - 0.84) / 0.14, 0, 1);
        if (gone < 1) truffle(ctx, x, y, Math.min(u, 0.78) * 12, 1 - gone);
        const bk = clamp((u - 0.16) / 0.3, 0, 1);
        if (u > 0.16 && bk < 1) for (let i = 0; i < 7; i++) gold(ctx, x0 + 18 + Math.cos(i * 0.9) * (3 + bk * 9), -17 + Math.sin(i * 0.9) * (3 + bk * 8), 0.8, 1 - bk);
        if (u > 0.84) for (let i = 0; i < 8; i++) gold(ctx, x + Math.sin(i * 2.2) * (2 + (u - 0.84) * 14), y - (u - 0.84) * (12 + i * 4) + (i % 3), 0.65, clamp(1 - (u - 0.84) / 0.55, 0, 1));
      }
    }
    // its idle acts: the crumbs a sniff and a shake send up, and a truffle's worth of gold on the air
    const id = a.tpIdle;
    if (id?.name === 'shake') {
      for (let i = 0; i < 12; i++) {
        const u = id.u - 0.16 - (i % 6) * 0.1;
        if (u < 0 || u > 0.5) continue;
        const q = -0.4 - (i / 12) * 2.4;
        crumb(ctx, sk.pivot[0] + Math.cos(q) * (10 + u * 46), sk.pivot[1] - 4 + Math.sin(q) * (6 + u * 40) + u * u * 130, 0.55 + (i % 3) * 0.2, clamp(1 - u / 0.5, 0, 1));
      }
    }
    if (id?.name === 'sniff') {
      const n = noseOf(sk);
      for (let i = 0; i < 3; i++) {
        const f = (id.u * 1.9 + i / 3) % 1;
        if (id.u > 0.2 && id.u < 1.3) gold(ctx, n[0] + 8 - f * 7 + i, -2 - i * 1.6 - f * 2, 0.5, Math.sin(Math.PI * f) * 0.9);
      }
    }
    if (id?.name === 'bark') {
      for (const b of [0.1, 0.42]) {
        const u = (id.u - b) / 0.28;
        if (u <= 0 || u >= 1) continue;
        const n = noseOf(sk);
        ctx.strokeStyle = '#fff6dc';
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.1;
        ctx.globalAlpha = 1 - u;
        for (const q of [-0.55, 0, 0.55]) {
          const d = 4 + u * 4;
          ctx.beginPath();
          ctx.moveTo(n[0] + Math.cos(q - 0.2) * d, n[1] + Math.sin(q - 0.2) * d);
          ctx.lineTo(n[0] + Math.cos(q - 0.2) * (d + 2.6), n[1] + Math.sin(q - 0.2) * (d + 2.6));
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // ---------- The rig ----------
  function moveNow(m, a, st) {
    if (m.act && BEAST_MOVES[m.act.name]) {
      const mv = BEAST_MOVES[m.act.name];
      const T = a.now - m.act.at;
      if (T >= 0 && T < mv.anticT + lengthOf(mv)) {
        const t = T - mv.anticT;
        return [mv, t, t < 0 ? (mv.anticT > 0 ? Math.min(1, T / mv.anticT) : 1) : 1];
      }
    }
    if (a.ph.antic > 0 || a.ph.since >= 0) {
      if (!st.bkAtk) {
        const pool = m.def.moves ?? POOL;
        st.bkN = (st.bkN ?? m.uid) + 1;
        st.bkPick = m.move ?? pool[st.bkN % pool.length];
      }
      st.bkAtk = true;
      const mv = BEAST_MOVES[st.bkPick];
      if (mv) return a.ph.since >= 0 ? [mv, a.ph.since, 1] : [mv, -(1 - a.ph.antic) * mv.anticT, a.ph.antic];
    } else st.bkAtk = false;
    if (m.hp > 0 && (a.hurtAgo ?? 9) < lengthOf(BEAST_MOVES.hurt)) return [BEAST_MOVES.hurt, a.hurtAgo, 1];
    const gl = a.now - (m.gloatAt ?? -9);
    if (m.hp > 0 && gl >= 0 && gl < lengthOf(BEAST_MOVES.wag)) return [BEAST_MOVES.wag, gl, 1];
    return [null, 0, 0];
  }
  const live = (name, draw) => ({ name, draw });
  const seq = [
    // (The far legs under the body; the near legs over its side, their thigh and shoulder grown out of
    // it with no line between, so the body and the legs are one.)
    live('hindF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'hindF')),
    live('foreF', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreF')),
    live('tail', drawTail),
    live('body', drawBody),
    live('hindN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'hindN')),
    live('foreN', (ctx, a, mode) => drawLeg(ctx, a, mode, 'foreN')),
    live('neck', drawNeck),
    live('scarf', drawScarf),
    live('earF', (ctx, a, mode) => drawEar(ctx, a, mode, 'far')),
    live('head', drawHead),
    live('earN', (ctx, a, mode) => drawEar(ctx, a, mode, 'near')),
  ];
  const parts = [...seq.map((p) => ({ name: p.name, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => p.draw(ctx, a, 'line') })), ...seq.map((p) => ({ name: `${p.name}~b`, parent: null, at: () => [0, 0], pivot: [0, 0], s: EMPTY, paint: (ctx, a) => p.draw(ctx, a, 'fill') }))];
  const rig = makeRig({
    w: Math.ceil(bodyLen * 2.2 + sc(30)),
    h: Math.ceil(H * 1.3),
    soft: true,
    stride,
    recover: 1.4,
    // (well damped, so a head or a body settling after a move eases in, never wobbles)
    springs: Object.fromEntries(CH.map((c) => [c, c === 'jaw' ? [400, 28] : c === 'wag' ? [60, 12] : c === 'neck' || c === 'head' || c === 'ears' ? [170, 23] : [170, 20]])),
    walkStiff: { x: [400, 36], lift: [900, 60], pitch: [400, 38], neck: [260, 28], head: [260, 28] },
    // (the head, ears and tail left on their softer springs in a move, so they trail the body a beat)
    fast: CH.filter((c) => !['neck', 'head', 'ears', 'tailUp', 'wag'].includes(c)),
    fastNow: (m, a) => Boolean(a.mo.rig?.bkActive),
    kick: { pitch: 50, head: -60 },
    turnKick: { pitch: -20 },
    pose(m, a) {
      const st = (a.mo.rig ??= {});
      const t = a.t + (m.uid % 7) * 1.1;
      // The gait: its phase from the distance walked; trotting and galloping as it speeds up.
      const dt = Math.max(1e-3, a.dt);
      const odo = m.odo ?? 0;
      const raw = Math.min(400, Math.abs(odo - (st.bkOdo ?? odo)) / dt);
      st.bkOdo = odo;
      st.bkV = (st.bkV ?? 0) + (raw - (st.bkV ?? 0)) * Math.min(1, dt * 5);
      const v = st.bkV;
      const trotGoal = a.moving ? clamp((v - 12) / 9, 0, 1) : 0;
      const runGoal = a.moving ? clamp((v - 38) / 6, 0, 1) : 0;
      st.bkTrot = (st.bkTrot ?? 0) + (trotGoal - (st.bkTrot ?? 0)) * Math.min(1, dt * 6);
      st.bkRun = (st.bkRun ?? 0) + (runGoal - (st.bkRun ?? 0)) * Math.min(1, dt * 5);
      const cyc = cycle(st.bkTrot, st.bkRun);
      st.bkU = ((st.bkU ?? 0) + (v / cyc) * dt) % 1;
      a.gait = { run: st.bkRun, v, walkSpeed: m.def?.speed ?? walkSpeed, k: 1, cadence: v / cyc };
      // Between its acts it still never stands still: quick puppy breaths, a new look every second or so, the tail going.
      const breath = Math.sin(t * 3.4);
      const pant = Math.sin(t * 13);
      const rnd = (n) => {
        const q = Math.sin(n * 12.9898 + (m.uid % 97) * 78.233) * 43758.5453;
        return q - Math.floor(q);
      };
      const blk = Math.floor(t / 1.3);
      const turn = smoothstep(((t / 1.3) % 1) / 0.2);
      const look = lerp(rnd(blk - 1), rnd(blk), turn) * 2 - 1;
      const lookUp = lerp(rnd(blk + 50), rnd(blk + 51), turn) * 2 - 1;
      a.bkTwitch = [hold(t % 2.9, 2, 2.05, 2.1, 2.32), hold(t % 3.7, 3.1, 3.15, 3.2, 3.42)];
      a.bkShake = 0;
      a.tpBat = 0;
      const idle = {
        x: Math.sin(t * 0.9) * 0.3, lift: breath * 0.28, hop: 0, pitch: 0, spine: breath * 0.9, crouch: 0.04 + 0.04 * breath, sit: 0, lie: 0, stretch: 0,
        neck: look * 8 + lookUp * 5, head: look * 8 - lookUp * 5, jaw: 0.34 + 0.07 * pant, ears: 0.2 + lookUp * 0.2, tailUp: 14, wag: 0.55, fpX: 0, fpY: 0, dig: 0, shove: 0, scratch: 0, wiggle: 0, bow: 0,
      };
      const r = st.bkRun;
      const tr = st.bkTrot;
      // Moving: head high and tongue out at a trot; at a gallop its nose ahead and its ears streaming.
      const walk = {
        ...idle,
        x: 0.4, lift: 0, pitch: -r * 2, spine: 0, neck: -7 + r * 10 + look * 3, head: 1 - r * 8 + look * 2,
        ears: 0.1 - tr * 0.25 - r * 0.8, tailUp: 18 - r * 12, wag: 0.5 - r * 0.25, jaw: 0.5 + 0.1 * pant,
      };
      const [mv, mt, anticW] = moveNow(m, a, st);
      const base = {};
      for (const c of CH) base[c] = idle[c] * (1 - a.walkW) + walk[c] * a.walkW;
      base.x /= H;
      base.hop /= H;
      if (mv) Object.assign(base, { neck: 0, head: 0, jaw: 0.2 });
      const out = mv ? poseAt(mv, mt, anticW, base) : { ...base };
      const now = a.now ?? t;
      const calmGoal = !mv && m.hp > 0 && !m.pose && !m.habit && !m.cine && !m.talking && !((m.aggroUntil ?? 0) > now) && (a.hurtAgo ?? 9) > 0.5 && a.walkW < 0.1 ? 1 : 0;
      st.tpCalm = lerp(st.tpCalm ?? 0, calmGoal, Math.min(1, dt * (calmGoal ? 8 : 12)));
      let PC = st.tpPiece ?? null;
      if (PC && st.tpCalm < 0.03 && !calmGoal) PC = null;
      if (PC?.name && now - PC.t0 > IDLE_LEN[PC.name]) PC = { name: null, until: now + 0.35 };
      if (PC && !PC.name && now >= PC.until) {
        const left = typeof m.restUntil === 'number' ? m.restUntil - now : Infinity;
        st.tpOrd ??= (m.uid ?? 0) % IDLE_ORDER.length;
        const nm = IDLE_ORDER[st.tpOrd % IDLE_ORDER.length];
        PC = calmGoal && IDLE_LEN[nm] + 0.1 <= left ? { name: nm, t0: now } : { name: null, until: now + 0.4 };
        if (PC.name) st.tpOrd++;
      }
      if (!PC && calmGoal) PC = { name: null, until: now + 0.25 };
      st.tpPiece = PC;
      a.tpIdle = null;
      let idleFace = null;
      if (PC?.name && st.tpCalm > 0.01) {
        const u = now - PC.t0;
        const was = { ...out };
        Object.assign(out, { x: 0, neck: 0, head: 0, ears: 0.15 });
        idleFace = idleAct(PC.name, u, out, a);
        const k = st.tpCalm * ease(u / 0.15) * (1 - ease((u - IDLE_LEN[PC.name] + 0.15) / 0.15));
        for (const c of CH) out[c] = lerp(was[c], out[c], c === 'hop' ? st.tpCalm : k);
        a.bkShake *= k;
        a.tpIdle = { name: PC.name, u, k };
      }
      a.bkRoll = mv?.roll && mt > mv.roll[0] && mt < mv.roll[1] ? TAU * smoothstep((mt - mv.roll[0]) / (mv.roll[1] - mv.roll[0])) : 0;
      const bl = (t + (m.uid ?? 0) * 0.7) % 2.9;
      const blink = bl < 0.12 || (bl > 0.24 && bl < 0.34);
      a.tpFace = m.hp <= 0 || (a.hurtAgo ?? 9) < 0.4 ? 'ouch' : mv ? mv.faces?.(mt) ?? 'set' : blink && idleFace !== 'happy' && idleFace !== 'squeeze' ? 'blink' : idleFace ?? (r > 0.5 ? 'set' : 'bright');
      if (m.pose === 'sit') Object.assign(out, { sit: 1, neck: -6, head: 4, ears: 0.4, tailUp: -6, wag: 0.3 });
      else if (m.pose === 'lie') Object.assign(out, { lie: 1, neck: 10, head: 10, ears: 0.1, tailUp: -18, wag: 0.1 });
      if (m.hp <= 0) Object.assign(out, { lie: 1, neck: 18, head: 22, ears: -1, tailUp: -24, wag: 0, jaw: 0.2 });
      st.bkActive = Boolean(mv) || Boolean(a.tpIdle);
      a.bkMove = mv ? { mv, t: mt } : null;
      const res = {};
      for (const c of CH) res[c] = out[c] ?? 0;
      res.x = out.x * H;
      res.hop = out.hop * H;
      a.mo.shadowDx = res.x * (a.flip ? -1 : 1);
      return res;
    },
    under: (ctx, m, a, S) => {
      a.bk = skeleton(S, a);
    },
    parts,
    fx: (ctx, m, a, S) => drawFx(ctx, m, a, S),
  });
  // (A still for the Monster Book: the body and the head at rest, plain.)
  const still = () => ({ w: Math.ceil(bodyLen * 2.2 + sc(30)), h: Math.ceil(H * 1.3), res: 3, shapes: [E(bodyLen * 1.1, H * 1.3 - hb, bodyLen * 0.55, sc(9.5), C.base), E(bodyLen * 1.1 + sc(16), H * 1.3 - hb - sc(16), sc(P.head.rx), sc(P.head.ry), C.base)] });
  return { rig, still, stride, speed: walkSpeed, H, w: Math.round(bodyLen * 1.4), h: Math.round(H * 1.1) };
}

export const BEAST_ARTS = {};
export const BEAST_DEFS = {};
for (const kind of BEAST_KINDS) {
  const r = beastRig(kind);
  BEAST_ARTS[`blank_${kind}`] = { pad: 10, walk: 8, idle: 8, attack: 5, stride: r.stride, atkMs: [110, 180, 340, 240], draw: r.still, rig: r.rig };
  BEAST_DEFS[kind] = { id: `blank_${kind}`, name: `Blank ${kind}`, art: `blank_${kind}`, w: r.w, h: r.h, speed: r.speed, hp: 100, fight: { windup: 0.5 }, bodyH: r.H, beast: true };
}
